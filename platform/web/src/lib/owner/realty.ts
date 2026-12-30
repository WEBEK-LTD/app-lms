import type { DashKey } from "@/i18n/dashboard";
import { dashboardTextFor, type DashboardText } from "../dashboard-words";
import type { App } from "../data/types";
import { leadSchema } from "../realty/forms";
import { codeOf, readPhone } from "../realty/import";
import { addLead, assignLead, chooseUnit, isLate, isOpenStage, logContact, moveLead, type LeadResult } from "../realty/leads";
import { hasWish, matchUnits } from "../realty/match";
import { peopleOf } from "../realty/people";
import { realtyMoney } from "../realty/pricing";
import { REALTY_CALL_RESULTS, REALTY_OPEN_STAGES, REALTY_OPEN_VIEWINGS, REALTY_STAGES, type RealtyLead, type RealtyStage, type RealtyUnit, type RealtyViewing, type RealtyViewingStatus } from "../realty/types";
import { answerVisit, writeVisit, type VisitDeps } from "../realty/visits";
import { ago, dayAndTime, eventLine, leadWhen, unitLine, visitPlaces, wishLine } from "../realty/words";
import { bodyObject, intParam, invalid, iso, notAllowed, notFound, OwnerError, pageJson, paging, type OwnerContext, type OwnerResult } from "./http";
import { mine, officeDay, phoneDesk, type PhoneDesk } from "./realty-desk";
import { appScope } from "./sales";
import { idFrom } from "./studio";

/**
 * 310.5 A real estate company's agents in Yallapp Business: their day (who
 * nobody has called, today's visits, who to talk to next), their clients,
 * and what was said right after a call. Everything done here is what the
 * dashboard's Clients does (lib/realty/leads.ts, visits.ts), by the same rules.
 */

export interface Work extends PhoneDesk {
  text: DashboardText;
  now: Date;
  nameOf: ReadonlyMap<string, string>;
}

export async function workOf(ctx: OwnerContext, params: Record<string, string>): Promise<Work> {
  const { app } = appScope(ctx, params.app_id, "realty");
  const [desk, people] = await Promise.all([phoneDesk(ctx, app), teamOf(ctx, app)]);
  return { ...desk, text: { ...dashboardTextFor(ctx.lang), t: ctx.t, k: ctx.k }, now: ctx.deps.now, nameOf: new Map(people.map((p) => [p.id, p.name])) };
}

async function teamOf(ctx: OwnerContext, app: App) {
  const owner = ctx.client.userId === ctx.user.id ? ctx.user : await ctx.deps.store.getUserById(ctx.client.userId);
  return peopleOf(ctx.deps.store, app, owner ?? ctx.user);
}

const depsOf = (w: Work) => ({ store: w.realty, now: w.now, by: w.me });
const visitDeps = (ctx: OwnerContext, w: Work): VisitDeps => ({ ...depsOf(w), app: w.app, data: ctx.deps.store, settings: w.settings });

/** A sentence of the dashboard's, already in the person's language. */
const refuse = (w: Work, why: string) => new OwnerError(409, "conflict", w.text.t(`realty.why_${why}` as DashKey));
const wrong = (w: Work, errors: Record<string, string>) => invalid(Object.fromEntries(Object.entries(errors).map(([field, e]) => [field, w.text.t(`realty.e_${e}` as DashKey)])), w.text.t("realty.why_check"));

async function clientOf(w: Work, params: Record<string, string>): Promise<RealtyLead> {
  const lead = await w.realty.getLead(w.app.id, intParam(params.lead_id));
  if (!lead || !mine(w, lead)) throw notFound();
  return lead;
}

// What the phone shows

async function unitsOf(w: Work, leads: RealtyLead[]): Promise<Map<number, RealtyUnit>> {
  const ids = [...new Set(leads.flatMap((l) => (l.unitId === null ? [] : [l.unitId])))];
  return new Map((await Promise.all(ids.map((id) => w.realty.getUnit(w.app.id, id)))).flatMap((u) => (u ? [[u.id, u] as const] : [])));
}

function clientJson(w: Work, l: RealtyLead, units: ReadonlyMap<number, RealtyUnit>) {
  const { t, lang } = w.text;
  const unit = l.unitId === null ? null : units.get(l.unitId);
  const cents = unit?.priceCents ?? l.wish.budgetMaxCents;
  const { when, late } = leadWhen(w.text, l, w.settings, w.now);
  return {
    id: l.id,
    name: l.name,
    phone: l.phone,
    stage: l.stage,
    stage_label: t(`realty.stage_${l.stage}` as DashKey),
    source_label: t(`realty.source_${l.source}` as DashKey),
    when,
    late,
    line: unit ? t("realty.unitN", { code: unit.title ?? unit.code }) : wishLine(w.text, l),
    money: cents === null || cents === undefined ? null : realtyMoney(cents, w.settings.currency, lang, true),
    // Only for whoever sees everyone's clients.
    agent: w.all ? (l.agentId ? (w.nameOf.get(l.agentId) ?? null) : t("realty.nobody")) : null,
  };
}

const answersOf = (v: Pick<RealtyViewing, "at" | "status">, now: Date): RealtyViewingStatus[] => (!(REALTY_OPEN_VIEWINGS as readonly string[]).includes(v.status) ? [] : v.at <= now ? ["done", "missed"] : v.status === "requested" ? ["confirmed", "cancelled"] : ["cancelled"]);

function visitJson(w: Work, v: RealtyViewing, lead: RealtyLead | null) {
  return {
    id: v.id,
    lead_id: v.leadId,
    client: lead?.name ?? "",
    phone: lead?.phone ?? null,
    what: v.what,
    at: v.at.toISOString(),
    when: dayAndTime(w.text, v.at, w.now, w.settings.timeZone),
    status: v.status,
    status_label: w.text.t(`realty.visit_${v.status}` as DashKey),
    note: v.note,
    answers: answersOf(v, w.now),
  };
}

/** A person's day: what is late first, the visits asked for and today's, then who to talk to. */
export async function day(ctx: OwnerContext, params: Record<string, string>): Promise<OwnerResult> {
  const w = await workOf(ctx, params);
  const { realty, app, agentId, now, settings } = w;
  const { end } = officeDay(settings, now);
  const [stages, lateCount, fresh, dueLeads, open] = await Promise.all([
    realty.countLeads(app.id, agentId),
    realty.countLate(app.id, new Date(now.getTime() - settings.leads.lateMinutes * 60_000), agentId),
    realty.listLeads({ appId: app.id, agentId, stages: ["new"], perPage: 200 }),
    realty.listLeads({ appId: app.id, agentId, stages: REALTY_OPEN_STAGES, dueBy: end, perPage: 50 }),
    realty.listViewings({ appId: app.id, agentId, statuses: REALTY_OPEN_VIEWINGS }),
  ]);
  const visits = open.filter((v) => v.at < end || v.status === "requested").slice(0, 50);
  const visiting = new Set(visits.map((v) => v.leadId));
  const late = fresh.items.filter((l) => isLate(l, settings.leads.lateMinutes, now)).sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
  // One place each: whoever comes today is under the visits, whoever is late under the late.
  const due = dueLeads.items.filter((l) => !visiting.has(l.id) && !late.some((x) => x.id === l.id));
  const units = await unitsOf(w, [...late, ...due]);
  const known = new Map([...fresh.items, ...dueLeads.items].map((l) => [l.id, l]));
  const people = await Promise.all(visits.map((v) => known.get(v.leadId) ?? realty.getLead(app.id, v.leadId)));
  return {
    status: 200,
    body: {
      everyone: w.all,
      counts: { late: lateCount, visits: visits.length, due: due.length, open: REALTY_OPEN_STAGES.reduce((n, s) => n + stages[s], 0) },
      late: late.slice(0, 50).map((l) => clientJson(w, l, units)),
      visits: visits.map((v, i) => visitJson(w, v, people[i] ?? null)),
      due: due.map((l) => clientJson(w, l, units)),
    },
  };
}

/** `stage`: one of them, `open` (still worked on) or `all`. */
export async function listClients(ctx: OwnerContext, params: Record<string, string>): Promise<OwnerResult> {
  const w = await workOf(ctx, params);
  const page = paging(ctx.req.query);
  const asked = ctx.req.query.get("stage") || "open";
  const stage = REALTY_STAGES.find((s) => s === asked);
  if (!stage && asked !== "open" && asked !== "all") throw invalid({ stage: "The request isn't valid." });
  const q = ctx.req.query.get("q")?.trim().slice(0, 80) || undefined;
  const [found, counts] = await Promise.all([
    w.realty.listLeads({ appId: w.app.id, agentId: w.agentId, stages: stage ? [stage] : asked === "open" ? REALTY_OPEN_STAGES : undefined, search: q, page: page.page, perPage: page.perPage }),
    w.realty.countLeads(w.app.id, w.agentId),
  ]);
  const units = await unitsOf(w, found.items);
  return { status: 200, body: { ...pageJson(page, found.total), items: found.items.map((l) => clientJson(w, l, units)), counts } };
}

async function detail(ctx: OwnerContext, w: Work, id: number): Promise<OwnerResult> {
  const { realty, app, now, settings, text } = w;
  const { t, lang } = text;
  const lead = await realty.getLead(app.id, id);
  if (!lead) throw notFound();
  const [events, projects, unit, free, visits, contracts] = await Promise.all([
    realty.listEvents(app.id, id),
    realty.listProjects(app.id),
    lead.unitId === null ? null : realty.getUnit(app.id, lead.unitId),
    isOpenStage(lead.stage) && hasWish(lead.wish) ? realty.listUnits({ appId: app.id, status: "available", active: true }) : [],
    realty.listViewings({ appId: app.id, leadId: id }),
    realty.listContracts({ appId: app.id, leadId: id }),
  ]);
  const models = await realty.listModels(app.id);
  const about = { projectOf: new Map(projects.map((p) => [p.id, p.name])), models, areaUnit: settings.areaUnit };
  const price = (cents: number | null) => (cents === null ? null : realtyMoney(cents, settings.currency, lang));
  const unitJson = (u: RealtyUnit) => ({ id: u.id, code: u.code, title: t("realty.unitN", { code: u.title ?? u.code }), line: unitLine(text, u, about), price: price(u.priceCents), status: u.status });
  const { budgetMinCents: low, budgetMaxCents: high, note } = lead.wish;
  const wish = [wishLine(text, { wish: { ...lead.wish, note: null } }), low !== null && high !== null ? `${price(low)} – ${price(high)}` : price(high ?? low), ...lead.wish.projectIds.map((p) => about.projectOf.get(p)), note].filter((line): line is string => !!line);
  return {
    status: 200,
    body: {
      ...clientJson(w, lead, new Map(unit ? [[unit.id, unit]] : [])),
      email: lead.email,
      next_at: iso(lead.nextAt),
      lost_reason: lead.lostReason,
      wish,
      unit: unit ? { ...unitJson(unit), says: t(unit.leadId === lead.id ? (`realty.held_${unit.status}` as DashKey) : unit.leadId !== null || unit.status === "sold" ? "realty.takenByOther" : "realty.heldLater") } : null,
      suits: matchUnits(lead.wish, free, projects, models)
        .filter((m) => m.unit.id !== lead.unitId)
        .map((m) => ({ ...unitJson(m.unit), over_budget: m.over })),
      visits: visits.filter((v) => answersOf(v, now).length > 0).map((v) => visitJson(w, v, lead)),
      places: visitPlaces(text, unit, projects).map((p) => ({ unit_id: p.unitId, project_id: p.projectId, label: p.label })),
      contracts: contracts.map((c) => ({
        // Null when someone else of the team wrote it: only its line is theirs to see.
        id: mine(w, c) ? c.id : null,
        number: c.number, unit: c.unit, status: c.status, status_label: t(`realty.contract_${c.status}` as DashKey), price: price(c.priceCents)!,
      })),
      history: events.slice(0, 100).map((e) => ({
        id: e.id,
        kind: e.kind,
        line: eventLine(text, e, { nameOf: w.nameOf, now, timeZone: settings.timeZone }),
        text: e.text,
        next: e.data.nextAt ? t("realty.nextIs", { when: dayAndTime(text, new Date(e.data.nextAt), now, settings.timeZone) }) : null,
        by: e.by ? (w.nameOf.get(e.by) ?? null) : null,
        when: ago(text, e.createdAt, now),
        at: e.createdAt.toISOString(),
      })),
      // Who it can be given to, for whoever gives clients out.
      agents: w.all ? [...w.nameOf].map(([agentId, name]) => ({ id: agentId, name, current: agentId === lead.agentId })) : [],
    },
  };
}

export async function getClient(ctx: OwnerContext, params: Record<string, string>): Promise<OwnerResult> {
  const w = await workOf(ctx, params);
  return detail(ctx, w, (await clientOf(w, params)).id);
}

/** Someone who called or walked in. A phone already followed is the same client: theirs is opened, with this added to it. */
export async function addClient(ctx: OwnerContext, params: Record<string, string>): Promise<OwnerResult> {
  const w = await workOf(ctx, params);
  const body = bodyObject(ctx.req.body);
  const parsed = leadSchema.safeParse({ name: body.name, phone: body.phone ?? "", email: body.email ?? "", source: body.source ?? "phone" });
  if (!parsed.success) throw wrong(w, Object.fromEntries(parsed.error.issues.map((i) => [String(i.path[0]), ["required", "long", "email"].includes(i.message) ? i.message : "required"])));
  const phone = parsed.data.phone ? readPhone(parsed.data.phone, codeOf(w.settings)) : null;
  if (parsed.data.phone && !phone) throw wrong(w, { phone: "phone" });
  if (!phone && !parsed.data.email) throw wrong(w, { phone: "required" });
  const note = typeof body.note === "string" ? body.note.slice(0, 2000) : null;
  const { lead, existed } = await addLead(depsOf(w), { ...parsed.data, appId: w.app.id, phone, note, ...(w.all ? {} : { agentId: w.me }) }, w.settings, new Set(w.nameOf.keys()));
  if (!mine(w, lead)) throw refuse(w, "anotherAgent");
  const made = await detail(ctx, w, lead.id);
  return { status: existed ? 200 : 201, body: made.body };
}

/** What was said, and when to talk next (`next_at` null: nothing planned; left out: as it was). */
export async function contact(ctx: OwnerContext, params: Record<string, string>): Promise<OwnerResult> {
  const w = await workOf(ctx, params);
  const lead = await clientOf(w, params);
  const body = bodyObject(ctx.req.body);
  const kind = (["call", "whatsapp", "note"] as const).find((k) => k === body.kind);
  if (!kind) throw invalid({ kind: "The request isn't valid." });
  const text = typeof body.text === "string" ? body.text.trim().slice(0, 4000) : "";
  const result = kind === "note" ? null : (REALTY_CALL_RESULTS.find((r) => r === body.result) ?? null);
  if (kind === "note" && !text && body.next_at === undefined) throw wrong(w, { text: "required" });
  let nextAt: Date | null | undefined;
  if (body.next_at !== undefined) {
    nextAt = body.next_at === null ? null : new Date(String(body.next_at));
    if (nextAt && Number.isNaN(nextAt.getTime())) throw wrong(w, { next_at: "date" });
  }
  return answered(ctx, w, await logContact(depsOf(w), w.app.id, lead.id, { kind, result, text, nextAt }));
}

function answered(ctx: OwnerContext, w: Work, done: LeadResult): Promise<OwnerResult> {
  if (done.ok) return detail(ctx, w, done.lead.id);
  throw done.reason === "taken" ? refuse(w, "unitGone") : notFound();
}

export async function moveStage(ctx: OwnerContext, params: Record<string, string>): Promise<OwnerResult> {
  const w = await workOf(ctx, params);
  const lead = await clientOf(w, params);
  const body = bodyObject(ctx.req.body);
  const stage = REALTY_STAGES.find((s): s is RealtyStage => s === body.stage);
  if (!stage) throw invalid({ stage: "The request isn't valid." });
  return answered(ctx, w, await moveLead(depsOf(w), w.app.id, lead.id, stage, { lostReason: typeof body.reason === "string" ? body.reason.slice(0, 500) : null }));
}

export async function takeUnit(ctx: OwnerContext, params: Record<string, string>): Promise<OwnerResult> {
  const w = await workOf(ctx, params);
  const lead = await clientOf(w, params);
  const { unit_id } = bodyObject(ctx.req.body);
  const unitId = unit_id === null ? null : idFrom(unit_id);
  if (unit_id !== null && unitId === null) throw invalid({ unit_id: "The request isn't valid." });
  return answered(ctx, w, await chooseUnit(depsOf(w), w.app.id, lead.id, unitId));
}

export async function giveTo(ctx: OwnerContext, params: Record<string, string>): Promise<OwnerResult> {
  const w = await workOf(ctx, params);
  const lead = await clientOf(w, params);
  if (!w.all) throw notAllowed();
  const { agent_id } = bodyObject(ctx.req.body);
  if (typeof agent_id !== "string" || !w.nameOf.has(agent_id)) throw invalid({ agent_id: "The request isn't valid." });
  return answered(ctx, w, await assignLead(depsOf(w), w.app.id, lead.id, agent_id));
}

/** A visit agreed on the phone: confirmed already, and the client told in the app. */
export async function addVisit(ctx: OwnerContext, params: Record<string, string>): Promise<OwnerResult> {
  const w = await workOf(ctx, params);
  const lead = await clientOf(w, params);
  const body = bodyObject(ctx.req.body);
  const made = await writeVisit(visitDeps(ctx, w), lead, { at: typeof body.at === "string" ? body.at : "", unitId: body.unit_id == null ? null : (idFrom(body.unit_id) ?? 0), projectId: idFrom(body.project_id), note: typeof body.note === "string" ? body.note : "" });
  if (made === "date") throw wrong(w, { at: "date" });
  if (made === "gone") throw notFound();
  if (made !== "ok") throw refuse(w, made);
  return detail(ctx, w, lead.id);
}

export async function answerOneVisit(ctx: OwnerContext, params: Record<string, string>): Promise<OwnerResult> {
  const w = await workOf(ctx, params);
  const viewing = await w.realty.getViewing(w.app.id, intParam(params.visit_id));
  const lead = viewing && (await w.realty.getLead(w.app.id, viewing.leadId));
  if (!viewing || !lead || !mine(w, lead)) throw notFound();
  const status = (["confirmed", "done", "missed", "cancelled"] as const).find((s) => s === bodyObject(ctx.req.body).status);
  if (!status) throw invalid({ status: "The request isn't valid." });
  const done = await answerVisit(visitDeps(ctx, w), viewing, lead, status);
  // Answered from another phone meanwhile: what it is now.
  if (done === "visitAhead") throw refuse(w, "visitAhead");
  const now = (await w.realty.getViewing(w.app.id, viewing.id)) ?? viewing;
  return { status: 200, body: visitJson(w, now, (await w.realty.getLead(w.app.id, lead.id)) ?? lead) };
}
