import { addDays, utcToLocal } from "../../bookings/time";
import type { App, HostedUser } from "../../data/types";
import type { DataStore } from "../../data/store";
import { hitRateLimit, type RateLimitRule } from "../../rate-limit";
import { configJson, contractJson, filtersJson, parseSearch, projectJson, projectSummaryJson, searchUnits, shownRealty, unitJson, unitSummaryJson, viewingJson, type Ctx, type Shown } from "../../realty/catalog";
import { signContract } from "../../realty/contract-flow";
import { addLead, type Deps } from "../../realty/leads";
import type { RealtyStore } from "../../realty/store";
import { REALTY_LIMITS, type RealtyLead, type RealtySettings, type RealtyUnit, type RealtyViewing } from "../../realty/types";
import { bookViewing, setViewing, slotsOf } from "../../realty/viewings";
import { error, intParam } from "./common";
import type { Connector, ConnectorRequest, ConnectorResult } from "./types";

export interface RealtyConnectorDeps {
  store: DataStore;
  app: App;
  /** 310.8 The real estate company is in the app's plan (default true). */
  on?: boolean;
  assetUrl: (assetId: string) => string;
  realty: () => Promise<RealtyStore>;
  settings: (app: App) => Promise<RealtySettings>;
  /** The team members who can follow clients now (`users.id`). */
  people: (app: App) => Promise<ReadonlySet<string>>;
  /** A client asked for something: the phone of whoever follows them. */
  onNews?: (lead: RealtyLead, news: { kind: "lead" | "asked"; text: string | null } | { kind: "viewing" | "viewing_cancelled"; viewing: RealtyViewing } | { kind: "signed"; number: string }) => Promise<void>;
}

/** Questions, visits and signatures a person may send, as the other hosted write routes. */
export const REALTY_LIMIT = { name: "hosted-realty:user", limit: 30, windowSeconds: 60 * 60 } satisfies RateLimitRule;

const signIn = () => error(401, "invalid_token", "Your session has ended. Please sign in again.");
const notFound = (what: string) => error(404, "not_found", `${what} not found.`);
const bad = (message: string) => error(400, "invalid_request", message);
const idOf = (value: unknown) => (typeof value === "number" && Number.isSafeInteger(value) && value > 0 ? value : typeof value === "string" && /^[1-9]\d{0,14}$/.test(value) ? Number(value) : null);
const bodyOf = (request: ConnectorRequest) => (request.body && typeof request.body === "object" && !Array.isArray(request.body) ? (request.body as Record<string, unknown>) : {});
const textOf = (value: unknown, max: number) => (typeof value === "string" ? value.trim().slice(0, max) : "");

/**
 * 310 Real estate company apps on the hosted API (docs/api/openapi.yaml, tag
 * Realty): the published projects with every home of their buildings, the
 * properties, searching them, asking for a visit in the office's hours,
 * questions, what a person saved, and their contracts with their payments.
 * Everyone who asks becomes a client in the office's CRM.
 */
export class RealtyConnector implements Connector {
  constructor(private readonly deps: RealtyConnectorDeps) {}

  async config() {
    return { realty: configJson(await this.deps.settings(this.deps.app)), features: { orders: false } };
  }

  async handle(request: ConnectorRequest): Promise<ConnectorResult | null> {
    const p = request.path;
    const mine = p[0] === "me" && p[1] === "realty";
    if (p[0] !== "realty" && !mine) return null;
    if (this.deps.on === false) return error(403, "feature_disabled", "This isn't available in this app.");
    const route = `${request.method} /${p.map((part, i) => (i >= 2 && /^\d+$/.test(part) ? ":id" : part)).join("/")}`;
    const id = idOf(p.find((part, i) => i >= 2 && /^\d+$/.test(part)));
    switch (route) {
      case "GET /realty/home":
        return this.home(request);
      case "GET /realty/projects/:id":
        return this.project(request, id!);
      case "GET /realty/units/:id":
        return this.unit(request, id!);
      case "GET /realty/search":
        return this.search(request);
      case "GET /realty/slots":
        return this.slots(request);
      case "GET /me/realty":
        return this.mine(request);
      case "GET /me/realty/saved":
        return this.saved(request);
      case "PUT /me/realty/saved/:id":
      case "DELETE /me/realty/saved/:id":
        return this.save(request, id!, request.method === "PUT");
      case "POST /me/realty/questions":
        return this.ask(request);
      case "POST /me/realty/viewings":
        return this.book(request);
      case "POST /me/realty/viewings/:id/cancel":
        return this.cancel(request, id!);
      case "POST /me/realty/contracts/:id/sign":
        return this.sign(request, id!);
    }
    return null;
  }

  private get appId() {
    return this.deps.app.id;
  }

  private async load(request: ConnectorRequest): Promise<{ store: RealtyStore; settings: RealtySettings; shown: Shown; ctx: Ctx }> {
    const store = await this.deps.realty();
    const [settings, shown, saved] = await Promise.all([this.deps.settings(this.deps.app), shownRealty(store, this.appId), request.user ? store.listSaved(this.appId, request.user.id) : []]);
    return { store, settings, shown, ctx: { assetUrl: this.deps.assetUrl, settings, saved: new Set(saved) } };
  }

  private async home(request: ConnectorRequest): Promise<ConnectorResult> {
    const { shown, ctx } = await this.load(request);
    const alone = searchUnits(shown, { ...parseSearch(new URLSearchParams())! }).filter((u) => u.projectId === null);
    return { status: 200, body: { projects: shown.projects.map((p) => projectSummaryJson(p, shown, ctx)), properties: alone.slice(0, 12).map((u) => unitSummaryJson(u, shown, ctx)), filters: filtersJson(shown) } };
  }

  private async project(request: ConnectorRequest, id: number): Promise<ConnectorResult> {
    const { store, shown, ctx } = await this.load(request);
    const project = shown.projectOf.get(id);
    return project ? { status: 200, body: projectJson(project, await store.listBuildings(this.appId, id), shown, ctx) } : notFound("Project");
  }

  private async unit(request: ConnectorRequest, id: number): Promise<ConnectorResult> {
    const { shown, ctx } = await this.load(request);
    const unit = shown.units.find((u) => u.id === id);
    return unit ? { status: 200, body: unitJson(unit, shown, ctx) } : notFound("Home");
  }

  private async search(request: ConnectorRequest): Promise<ConnectorResult> {
    const search = parseSearch(request.query);
    if (!search) return bad("Unknown purpose or sort.");
    const { shown, ctx } = await this.load(request);
    const [page, perPage] = [intParam(request.query, "page", 1, 10_000), intParam(request.query, "per_page", 20, 50)];
    const found = searchUnits(shown, search);
    return { status: 200, body: { items: found.slice((page - 1) * perPage, page * perPage).map((u) => unitSummaryJson(u, shown, ctx)), page, per_page: perPage, total: found.length, total_pages: Math.max(1, Math.ceil(found.length / perPage)) } };
  }

  /** Every day a visit can be asked for, with its slots. */
  private async slots(request: ConnectorRequest): Promise<ConnectorResult> {
    const settings = await this.deps.settings(this.deps.app);
    const today = utcToLocal(request.now, settings.timeZone).date;
    if (!settings.viewings.on) return { status: 200, body: { minutes: settings.viewings.minutes, days: [] } };
    const booked = await (await this.deps.realty()).listViewings({ appId: this.appId, statuses: ["requested", "confirmed"], from: request.now, limit: 5000 });
    const days = Array.from({ length: settings.viewings.daysAhead + 1 }, (_, i) => addDays(today, i))
      .map((date) => ({ date, slots: slotsOf(settings, date, booked, request.now).map((s) => ({ time: s.time, at: s.at.toISOString(), free: s.free })) }))
      .filter((d) => d.slots.length > 0);
    return { status: 200, body: { minutes: settings.viewings.minutes, days } };
  }

  // The person's own

  private async limited(user: HostedUser, now: Date): Promise<ConnectorResult | null> {
    return (await hitRateLimit(this.deps.store, REALTY_LIMIT, `${this.appId}:${user.id}`, now)).allowed ? null : error(429, "too_many_requests", "You've sent a lot in a short time. Please try again in an hour.");
  }

  /** Their clients' rows, found by the phone they signed in with. */
  private async claim(store: RealtyStore, user: HostedUser) {
    if (user.phone) await store.claimLeads(this.appId, user.id, user.phone);
  }

  private async mine(request: ConnectorRequest): Promise<ConnectorResult> {
    const { user, now } = request;
    if (!user) return signIn();
    const store = await this.deps.realty();
    const settings = await this.deps.settings(this.deps.app);
    await this.claim(store, user);
    const leads = await store.listLeads({ appId: this.appId, userId: user.id, perPage: 50 });
    const [viewings, contracts] = await Promise.all([store.listViewings({ appId: this.appId, userId: user.id }), Promise.all(leads.items.map((l) => store.listContracts({ appId: this.appId, leadId: l.id })))]);
    const today = utcToLocal(now, settings.timeZone).date;
    const theirs = contracts.flat().filter((c) => c.status === "sent" || c.status === "signed");
    return {
      status: 200,
      body: {
        // What is ahead first, then what was, latest first.
        viewings: [...viewings.filter((v) => v.at > now), ...viewings.filter((v) => v.at <= now).reverse()].map((v) => viewingJson(v, now)),
        contracts: await Promise.all(theirs.map(async (c) => contractJson(c, await store.listInstalments({ appId: this.appId, contractId: c.id }), today))),
      },
    };
  }

  private async saved(request: ConnectorRequest): Promise<ConnectorResult> {
    if (!request.user) return signIn();
    const { store, shown, ctx } = await this.load(request);
    const of = new Map(shown.units.map((u) => [u.id, u]));
    const ids = await store.listSaved(this.appId, request.user.id);
    return { status: 200, body: { items: ids.flatMap((id) => of.get(id) ?? []).map((u) => unitSummaryJson(u, shown, ctx)) } };
  }

  private async save(request: ConnectorRequest, id: number, saved: boolean): Promise<ConnectorResult> {
    if (!request.user) return signIn();
    const { store, shown, ctx } = await this.load(request);
    if (saved && !shown.units.some((u) => u.id === id)) return notFound("Home");
    if (saved && ctx.saved.size >= REALTY_LIMITS.savedPerPerson) return error(409, "too_many", "You have saved as many homes as you can. Remove one first.");
    await store.setSaved(this.appId, request.user.id, id, saved, request.now);
    return { status: 204 };
  }

  /** What they ask about: a home, a project, or the office. */
  private about(body: Record<string, unknown>, shown: Shown): { unit: RealtyUnit | null; projectId: number | null; what: string } | null {
    const unit = body.unit_id == null ? null : (shown.units.find((u) => u.id === idOf(body.unit_id)) ?? undefined);
    const project = body.project_id == null ? null : (shown.projectOf.get(idOf(body.project_id) ?? 0) ?? undefined);
    if (unit === undefined || project === undefined) return null;
    const of = unit?.projectId != null ? shown.projectOf.get(unit.projectId)! : project;
    return { unit, projectId: of?.id ?? null, what: [unit ? (unit.title ?? unit.code) : null, of?.name].filter(Boolean).join(" · ") };
  }

  private async client(request: ConnectorRequest, user: HostedUser, store: RealtyStore, settings: RealtySettings, about: { unit: RealtyUnit | null; projectId: number | null }, note: string | null): Promise<{ deps: Deps; lead: RealtyLead; existed: boolean }> {
    const deps: Deps = { store, now: request.now, by: null };
    await this.claim(store, user);
    const { lead, existed } = await addLead(
      deps,
      { appId: this.appId, userId: user.id, name: user.name || user.phone || user.email || "—", phone: user.phone, email: user.email, source: "app", unitId: about.unit?.id ?? null, note, wish: { projectIds: about.projectId ? [about.projectId] : [] } },
      settings,
      await this.deps.people(this.deps.app),
    );
    return { deps, lead, existed };
  }

  private news(...args: Parameters<NonNullable<RealtyConnectorDeps["onNews"]>>) {
    return this.deps.onNews?.(...args).catch((e: unknown) => console.error("[realty] news", e));
  }

  private async ask(request: ConnectorRequest): Promise<ConnectorResult> {
    const { user } = request;
    if (!user) return signIn();
    const body = bodyOf(request);
    const message = textOf(body.message, 2000);
    if (!message) return bad("Write your question.");
    const { store, settings, shown } = await this.load(request);
    const about = this.about(body, shown);
    if (!about) return notFound("Home");
    const wait = await this.limited(user, request.now);
    if (wait) return wait;
    const note = [about.what, message].filter(Boolean).join("\n");
    const { lead, existed } = await this.client(request, user, store, settings, about, note);
    await this.news(lead, { kind: existed ? "asked" : "lead", text: note });
    return { status: 201, body: { ok: true } };
  }

  private async book(request: ConnectorRequest): Promise<ConnectorResult> {
    const { user, now } = request;
    if (!user) return signIn();
    const body = bodyOf(request);
    const { store, settings, shown } = await this.load(request);
    if (!settings.viewings.on) return error(403, "feature_disabled", "Visits aren't booked in the app right now. Please call the office.");
    const about = this.about(body, shown);
    if (!about) return notFound("Home");
    const [date, time] = [textOf(body.date, 10), textOf(body.time, 5)];
    const slot = slotsOf(settings, date, [], now).find((s) => s.time === time);
    if (!slot) return error(409, "slot_unavailable", "That time isn't open for visits. Please choose another.");
    const wait = await this.limited(user, now);
    if (wait) return wait;
    const note = textOf(body.note, 1000) || null;
    // Full before anything is written: nobody becomes a client by a visit that wasn't booked.
    const booked = await store.listViewings({ appId: this.appId, statuses: ["requested", "confirmed"], from: now, limit: 5000 });
    if (!slotsOf(settings, date, booked, now).find((s) => s.time === time)?.free) return error(409, "slot_taken", "Someone took that time a moment ago. Please choose another.");
    if (booked.filter((v) => v.userId === user.id).length >= REALTY_LIMITS.openViewingsPerPerson) return error(409, "too_many", "You have several visits waiting. Please cancel one first.");
    const { deps, lead } = await this.client(request, user, store, settings, about, null);
    const made = await bookViewing(deps, lead, { unitId: about.unit?.id ?? null, projectId: about.projectId, what: about.what || (settings.name ?? ""), at: slot.at, note, userId: user.id, lang: request.lang ?? null }, settings);
    if (made === "full") return error(409, "slot_taken", "Someone took that time a moment ago. Please choose another.");
    if (made === "many") return error(409, "too_many", "You have several visits waiting. Please cancel one first.");
    await this.news(lead, { kind: "viewing", viewing: made });
    return { status: 201, body: viewingJson(made, now) };
  }

  private async cancel(request: ConnectorRequest, id: number): Promise<ConnectorResult> {
    if (!request.user) return signIn();
    const store = await this.deps.realty();
    const viewing = await store.getViewing(this.appId, id);
    if (!viewing || viewing.userId !== request.user.id) return notFound("Visit");
    if (viewing.at <= request.now) return error(409, "not_cancellable", "This visit can't be cancelled anymore.");
    const next = await setViewing({ store, now: request.now, by: null }, this.appId, id, "cancelled");
    if (!next) return error(409, "not_cancellable", "This visit can't be cancelled anymore.");
    const lead = await store.getLead(this.appId, viewing.leadId);
    if (lead) await this.news(lead, { kind: "viewing_cancelled", viewing: next });
    return { status: 200, body: viewingJson(next, request.now) };
  }

  /** The client agrees to the contract they read, by writing their name. */
  private async sign(request: ConnectorRequest, id: number): Promise<ConnectorResult> {
    const { user, now } = request;
    if (!user) return signIn();
    const store = await this.deps.realty();
    await this.claim(store, user);
    const contract = await store.getContract(this.appId, id);
    const lead = contract?.leadId ? await store.getLead(this.appId, contract.leadId) : null;
    if (!contract || !lead || lead.userId !== user.id || (contract.status !== "sent" && contract.status !== "signed")) return notFound("Contract");
    const body = bodyOf(request);
    const name = textOf(body.name, 120);
    if (body.agree !== true || name.length < 3) return bad("Write your full name to agree to the contract.");
    if (contract.status === "sent") {
      const signed = await signContract({ store, now, by: null }, contract, { by: "app", name });
      if (signed !== "ok") return error(409, "not_available", "This contract was changed by the office. Please open it again.");
      await this.news(lead, { kind: "signed", number: contract.number });
    }
    const settings = await this.deps.settings(this.deps.app);
    const fresh = (await store.getContract(this.appId, id))!;
    return { status: 200, body: contractJson(fresh, await store.listInstalments({ appId: this.appId, contractId: id }), utcToLocal(now, settings.timeZone).date) };
  }
}
