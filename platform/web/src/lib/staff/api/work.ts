import { appsOf, clientHealth, GROUP_ORDER, groupClients, lastPlanPayments, revenueByMonth, type ClientGroupId, type GroupedRow } from "../../admin/command-centre";
import { callRows } from "../../admin/calls";
import { searchClients } from "../../admin/client-search";
import { waitingIn } from "../../admin/menu-counts";
import { buildStats } from "../../admin/overview";
import { alertDone, answerCall, closeStoppedBuild, hideReview, savePublishingNotes, TEAM_NOTES_MAX, type CallStep } from "../../admin/quick-steps";
import { buildTimeline } from "../../admin/timeline";
import { appLabel } from "../../app/label";
import { isLifetimeEnd } from "../../billing/periods";
import { paymentWhat, receiptNumber } from "../../billing/receipt";
import { failureReason, isStalled } from "../../builds/view";
import type { DataStore } from "../../data/store";
import type { App, Build, PlanPayment, PlanPaymentStatus, PublishingRequest } from "../../data/types";
import { demoClientId } from "../../demo/apps";
import { appState } from "../../license/status";
import { bodyObject, invalid, iso, notFound, OwnerError, pageJson, paging, type OwnerResult } from "../../owner/http";
import { planName } from "../../plans";
import { isLiveEverywhere, requestStores, trackOf } from "../../publishing/steps";
import { getPlans } from "../../settings/platform";
import { done, ok, type StaffContext } from "./http";

/**
 * 301 What the team follows from the phone, with the admin's own counts and
 * rules: today's numbers and what waits, clients, payments, builds,
 * publishing, alerts, calls and reviews. States and groups go as codes (the
 * app says them in its language); amounts in cents with their currency.
 */

const DAY = 86_400_000;
const UUID = /^[0-9a-f-]{36}$/i;

/** The start of the team's day: it works in Türkiye and Egypt, about UTC+3 (as the admin's Overview). */
export function teamDay(now: Date): Date {
  const shift = 3 * 3_600_000;
  return new Date(Math.floor((now.getTime() + shift) / DAY) * DAY - shift);
}

const money = (cents: Record<string, number>) => Object.entries(cents).filter(([, c]) => c !== 0).map(([currency, amount_cents]) => ({ currency, amount_cents }));

function sumPaid(payments: PlanPayment[], since: Date): { count: number; amounts: ReturnType<typeof money> } {
  const paid = payments.filter((p) => p.status === "paid" && p.paidAt && p.paidAt >= since);
  const cents: Record<string, number> = {};
  for (const p of paid) cents[p.currency] = (cents[p.currency] ?? 0) + p.amountCents;
  return { count: paid.length, amounts: money(cents) };
}

/** Names asked once each, one after the other (a function has one connection to the database). */
class Names {
  private clients = new Map<string, string>();
  private apps = new Map<string, App | null>();
  constructor(private store: DataStore) {}
  async client(id: string): Promise<string> {
    if (!this.clients.has(id)) {
      const client = await this.store.getClientById(id);
      this.clients.set(id, (client ? await this.store.getUserById(client.userId) : null)?.name ?? "");
    }
    return this.clients.get(id)!;
  }
  async app(id: string | null | undefined): Promise<string | null> {
    if (!id) return null;
    if (!this.apps.has(id)) this.apps.set(id, await this.store.getAppById(id));
    const app = this.apps.get(id)!;
    return app ? appLabel(app) : null;
  }
}

export async function getHome(ctx: StaffContext): Promise<OwnerResult> {
  const { store, now } = ctx.deps;
  const day = teamDay(now);
  const [waiting, rows, payments, builds, alerts, demo] = await Promise.all([
    waitingIn(store),
    store.listClients({ filter: "all", now }),
    store.listPaidPlanPaymentsSince(new Date(now.getTime() - 400 * DAY)),
    store.listBuildsSince(new Date(now.getTime() - 7 * DAY)),
    store.listTeamAlerts({ open: true, limit: 3 }),
    demoClientId(store),
  ]);
  const real = rows.filter((r) => r.client.id !== demo);
  const newest = [...real].sort((a, b) => b.client.createdAt.getTime() - a.client.createdAt.getTime());
  const since = (from: Date) => newest.filter((r) => r.client.createdAt >= from).length;
  const revenue = revenueByMonth(payments, now);
  const groups = groupClients(real, now);
  const count = (id: ClientGroupId) => groups.find((g) => g.id === id)?.items.length ?? 0;
  const week = buildStats(builds, now, 7);
  const names = new Names(store);
  const paid = payments.filter((p) => p.status === "paid" && p.paidAt).sort((a, b) => b.paidAt!.getTime() - a.paidAt!.getTime());
  const feed = [
    ...newest.slice(0, 6).map((r) => ({ kind: "client" as const, id: r.client.id, at: r.client.createdAt, title: r.user.name, detail: null as string | null, amount_cents: null as number | null, currency: null as string | null })),
    ...(await inTurn(paid.slice(0, 6), async (p) => ({ kind: "payment" as const, id: p.clientId, at: p.paidAt!, title: await names.client(p.clientId), detail: await names.app(p.appId), amount_cents: p.amountCents as number | null, currency: p.currency as string | null }))),
    ...(await inTurn(builds.filter((b) => b.finishedAt).sort((a, b) => b.finishedAt!.getTime() - a.finishedAt!.getTime()).slice(0, 6), async (b) => ({ kind: b.status === "failed" ? ("build_failed" as const) : ("build_ready" as const), id: b.id, at: b.finishedAt!, title: (await names.app(b.appId)) ?? "", detail: b.versionName, amount_cents: null, currency: null }))),
  ]
    .sort((a, b) => b.at.getTime() - a.at.getTime())
    .slice(0, 10);
  return ok({
    today: { clients: since(day), payments: sumPaid(payments, day), builds: builds.filter((b) => b.createdAt >= day).length },
    week: { clients: since(new Date(now.getTime() - 7 * DAY)), builds_ready: week.ready, builds_failed: week.failed, builds_running: week.queued + week.running },
    month: { payments: { count: sumPaid(payments, new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1))).count, amounts: money(revenue.months.at(-1)!.cents) } },
    // The last 12 months in the currency most payments are in, for the small chart.
    trend: revenue.main ? { currency: revenue.main, months: revenue.months.map((m) => ({ month: m.key, amount_cents: m.cents[revenue.main!] ?? 0 })) } : null,
    clients: { total: real.length, waiting: count("waiting"), renew: count("renew"), expired: count("expired"), live: count("live"), suspended: count("suspended") },
    waiting: {
      clients: count("waiting"),
      alerts: waiting.alerts,
      publishing: waiting.publishing,
      calls: waiting.calls,
      failed_builds: week.failed,
      deletions: waiting.deletions,
      deleted_apps: waiting.deletedApps,
      market_reviews: waiting.marketReviews,
      addon_tasks: waiting.addonTasks,
      contracts: waiting.unsignedContracts,
      payouts: waiting.payouts + waiting.payoutChecks,
    },
    alerts: alerts.map(alertJson),
    feed: feed.map((f) => ({ ...f, at: f.at.toISOString() })),
  });
}

async function inTurn<T, R>(items: T[], run: (item: T) => Promise<R>): Promise<R[]> {
  const out: R[] = [];
  for (const item of items) out.push(await run(item));
  return out;
}

/* ------------------------------------------------------------ clients */

const clientJson = ({ row, health }: GroupedRow) => ({
  id: row.client.id,
  name: row.user.name,
  email: row.user.email,
  whatsapp: row.client.whatsapp,
  country: row.client.country ?? null,
  group: health.group,
  state: health.state,
  ends_at: health.lifetime ? null : iso(health.end),
  lifetime: health.lifetime,
  days_left: health.daysLeft,
  used: Math.round(health.used * 100) / 100,
  signal: health.signal.kind,
  apps: health.apps,
  created_at: row.client.createdAt.toISOString(),
  last_seen_at: iso(row.user.lastSignInAt),
});

export async function listClients(ctx: StaffContext): Promise<OwnerResult> {
  const { store, now } = ctx.deps;
  const page = paging(ctx.req.query);
  const group = ctx.req.query.get("group");
  const q = (ctx.req.query.get("q") ?? "").trim().slice(0, 100);
  if (group && !(GROUP_ORDER as readonly string[]).includes(group)) throw invalid({ group: "The request isn't valid." });
  const [all, payments, demo] = await Promise.all([store.listClients({ filter: "all", now }), store.listPlanPayments({ status: "paid", limit: 20_000 }), demoClientId(store)]);
  const last = lastPlanPayments(payments);
  let rows = all.filter((r) => r.client.id !== demo);
  // A license key is never looked for from the phone: names, phones, emails, sites and apps are.
  if (q) rows = searchClients(rows, q, "all", () => null, 500).map((h) => h.row);
  const groups = groupClients(rows, now, (clientId, appId) => {
    const p = last.get(`${clientId}:${appId ?? ""}`);
    return p ? (p.paidAt ?? p.createdAt) : null;
  });
  const items = groups.filter((g) => !group || g.id === group).flatMap((g) => g.items);
  return ok({
    ...pageJson(page, items.length),
    counts: Object.fromEntries(GROUP_ORDER.map((id) => [id, groups.find((g) => g.id === id)?.items.length ?? 0])),
    items: items.slice(page.offset, page.offset + page.perPage).map(clientJson),
  });
}

export async function getClient(ctx: StaffContext, params: Record<string, string>): Promise<OwnerResult> {
  const { store, now } = ctx.deps;
  const id = params.client_id!;
  const [row] = UUID.test(id) ? await store.listClients({ filter: "all", ids: [id], now }) : [];
  if (!row) throw notFound();
  const [plans, payments, builds, audit] = await Promise.all([
    getPlans(store),
    store.listPlanPayments({ clientId: id, limit: 30 }),
    Promise.all(appsOf(row).map((e) => store.listBuildsByApp(e.app!.id, 5, "all"))),
    store.listAuditEntries({ clientId: id, offset: 0, limit: 20 }),
  ]);
  const apps = appsOf(row).map((e) => {
    const license = e.license;
    return {
      id: e.app!.id,
      name: appLabel(e.app!),
      type: e.app!.appType,
      vertical: e.app!.vertical ?? null,
      studio: e.app!.section === "studio",
      state: appState(row.client, license, now),
      plan: license ? planName(license.plan, plans) : null,
      ends_at: license && !isLifetimeEnd(license.expiresAt) ? license.expiresAt.toISOString() : null,
      lifetime: Boolean(license && isLifetimeEnd(license.expiresAt)),
      icon_url: e.app!.iconAssetId ? `${ctx.deps.baseUrl}/api/v1/assets/${e.app!.iconAssetId}` : null,
      build: e.latestBuild ? { id: e.latestBuild.id, version: e.latestBuild.versionName, status: e.latestBuild.status, at: (e.latestBuild.finishedAt ?? e.latestBuild.createdAt).toISOString() } : null,
    };
  });
  const names = new Map(appsOf(row).map((e) => [e.app!.id, appLabel(e.app!)]));
  const timeline = buildTimeline({ appNames: names, builds: builds.flat(), errors: [], notices: [], payments, milestones: [], publishing: [], audit: audit.items }, 30);
  return ok({
    ...clientJson({ row, health: clientHealth(row, now) }),
    site: row.client.siteUrl || null,
    team_note: row.client.teamNote ?? null,
    apps_list: apps,
    payments: payments.map((p) => paymentJson(p, row.user.name, names.get(p.appId ?? "") ?? null, paymentWhat(p, p.plan ? planName(p.plan, plans) : ""))),
    timeline: timeline.map((t) => ({ kind: t.kind, title: t.title, detail: t.detail, app: t.app, tone: t.tone, at: t.at.toISOString() })),
    website: `${ctx.deps.baseUrl}/admin/clients/${id}`,
  });
}

/* ------------------------------------------------------------ payments */

function paymentJson(p: PlanPayment, client: string, app: string | null, what: string) {
  return {
    id: p.id,
    number: receiptNumber(p),
    client_id: p.clientId,
    client,
    app,
    what,
    status: p.status,
    amount_cents: p.amountCents,
    currency: p.currency,
    provider: p.method === "bank_transfer" ? "bank_transfer" : (p.paymentProvider ?? "iyzico"),
    renewal: Boolean(p.renewalOf),
    created_at: p.createdAt.toISOString(),
    paid_at: iso(p.paidAt),
  };
}

const PAYMENT_STATUSES: readonly PlanPaymentStatus[] = ["paid", "pending", "failed"];

export async function listPayments(ctx: StaffContext): Promise<OwnerResult> {
  const { store } = ctx.deps;
  const page = paging(ctx.req.query);
  const status = ctx.req.query.get("status") as PlanPaymentStatus | null;
  if (status && !PAYMENT_STATUSES.includes(status)) throw invalid({ status: "The request isn't valid." });
  const filter = status ? { status } : {};
  const [rows, total, plans] = await Promise.all([store.listPlanPayments({ ...filter, limit: page.offset + page.perPage }), store.countPlanPayments(filter), getPlans(store)]);
  const names = new Names(store);
  const items = await inTurn(rows.slice(page.offset), async (p) => paymentJson(p, await names.client(p.clientId), await names.app(p.appId), paymentWhat(p, p.plan ? planName(p.plan, plans) : "")));
  return ok({ ...pageJson(page, total), items });
}

/* ------------------------------------------------------------ builds */

function buildJson(b: Build, client: string, app: string | null, now: Date) {
  return {
    id: b.id,
    number: b.number,
    version: b.versionName,
    client_id: b.clientId,
    client,
    app: app ?? "",
    status: b.status,
    stages: b.stages,
    stopped: isStalled(b, now),
    reason: b.status === "failed" ? failureReason(b) : null,
    created_at: b.createdAt.toISOString(),
    finished_at: iso(b.finishedAt),
  };
}

export async function listBuilds(ctx: StaffContext): Promise<OwnerResult> {
  const { store, now } = ctx.deps;
  const status = ctx.req.query.get("status");
  if (status && !["queued", "building", "ready", "failed"].includes(status)) throw invalid({ status: "The request isn't valid." });
  const builds = await store.listBuilds({ ...(status ? { status: status as Build["status"] } : {}), limit: 60, newestFirst: true });
  const names = new Names(store);
  return ok({ items: await inTurn(builds, async (b) => buildJson(b, await names.client(b.clientId), await names.app(b.appId), now)) });
}

export async function closeBuild(ctx: StaffContext, params: Record<string, string>): Promise<OwnerResult> {
  const { store, now } = ctx.deps;
  const build = await store.getBuild(UUID.test(params.build_id!) ? params.build_id! : "");
  if (!build) throw notFound();
  // From the phone only one that stopped: a build still going is left alone.
  if (!isStalled(build, now)) throw new OwnerError(409, "still_running", "This build is still going. It can be closed once it has stopped.");
  const closed = await closeStoppedBuild(store, ctx.user, build.id, now);
  if (!closed) throw notFound();
  const names = new Names(store);
  return ok(buildJson(closed, await names.client(closed.clientId), await names.app(closed.appId), now));
}

/* ------------------------------------------------------------ publishing */

async function publishingJson(names: Names, r: PublishingRequest) {
  return {
    app_id: r.appId,
    app: (await names.app(r.appId)) ?? "",
    client_id: r.clientId,
    client: await names.client(r.clientId),
    stores: requestStores(r).map((store) => {
      const t = trackOf(r, store);
      return { store, status: t.status, note: t.note, url: t.storeUrl, updated_at: iso(t.updatedAt) };
    }),
    requested_at: iso(r.requestedAt),
    ready_at: iso(r.readyAt),
    live: isLiveEverywhere(r),
    team_notes: r.teamNotes,
  };
}

export async function listPublishing(ctx: StaffContext): Promise<OwnerResult> {
  const show = ctx.req.query.get("show") ?? "open";
  if (show !== "open" && show !== "live") throw invalid({ show: "The request isn't valid." });
  const all = await ctx.deps.store.listManagedPublishingRequests();
  const names = new Names(ctx.deps.store);
  return ok({ items: await inTurn(all.filter((r) => isLiveEverywhere(r) === (show === "live")).slice(0, 100), (r) => publishingJson(names, r)) });
}

async function requestOf(ctx: StaffContext, params: Record<string, string>): Promise<PublishingRequest> {
  const request = UUID.test(params.app_id!) ? await ctx.deps.store.getPublishingRequest(params.app_id!) : null;
  if (!request || request.mode !== "managed") throw notFound();
  return request;
}

export async function getPublishing(ctx: StaffContext, params: Record<string, string>): Promise<OwnerResult> {
  const request = await requestOf(ctx, params);
  const events = await ctx.deps.store.listPublishingEvents(request.appId);
  return ok({
    ...(await publishingJson(new Names(ctx.deps.store), request)),
    events: events.slice(0, 40).map((e) => ({ store: e.store, status: e.status, note: e.note, by: e.actorEmail, at: e.at.toISOString() })),
    website: `${ctx.deps.baseUrl}/admin/publishing?app=${request.appId}`,
  });
}

export async function setPublishingNotes(ctx: StaffContext, params: Record<string, string>): Promise<OwnerResult> {
  const request = await requestOf(ctx, params);
  const notes = bodyObject(ctx.req.body).notes;
  if (typeof notes !== "string" || notes.length > TEAM_NOTES_MAX) throw invalid({ notes: "Keep the notes under 5,000 characters." });
  await savePublishingNotes(ctx.deps.store, ctx.user, request, notes.trim(), ctx.deps.now);
  return getPublishing(ctx, params);
}

/* ------------------------------------------------------------ alerts, calls, reviews */

function alertJson(a: { id: string; kind: string; title: string; detail: string; count: number; createdAt: Date; lastSeenAt: Date; resolvedAt: Date | null; resolvedBy: string | null }) {
  return { id: a.id, kind: a.kind, title: a.title, detail: a.detail, count: a.count, created_at: a.createdAt.toISOString(), last_seen_at: a.lastSeenAt.toISOString(), resolved_at: iso(a.resolvedAt), resolved_by: a.resolvedBy };
}

export async function listAlerts(ctx: StaffContext): Promise<OwnerResult> {
  const [open, closed] = await Promise.all([ctx.deps.store.listTeamAlerts({ open: true, limit: 100 }), ctx.deps.store.listTeamAlerts({ open: false, limit: 20 })]);
  return ok({ open: open.map(alertJson), closed: closed.map(alertJson) });
}

export async function closeAlert(ctx: StaffContext, params: Record<string, string>): Promise<OwnerResult> {
  if (!(await alertDone(ctx.deps.store, ctx.user, params.alert_id!, ctx.deps.now))) throw notFound();
  return done;
}

export async function listCalls(ctx: StaffContext): Promise<OwnerResult> {
  const { store, now } = ctx.deps;
  const rows = await callRows(store, await store.listAccountManagerCalls({ fromDate: now.toISOString().slice(0, 10), statuses: ["requested", "confirmed", "moved"], limit: 100 }));
  return ok({
    items: rows.map((r) => ({ id: r.call.id, client_id: r.call.clientId, client: r.clientName, manager: r.managerName, requester: r.call.requesterName, date: r.call.date, time: r.call.time, time_zone: r.timezone, note: r.call.note, status: r.call.status })),
  });
}

export async function stepCall(ctx: StaffContext, params: Record<string, string>): Promise<OwnerResult> {
  const body = bodyObject(ctx.req.body);
  const op = body.op;
  if (op !== "confirm" && op !== "cancel" && op !== "move") throw invalid({ op: "Choose what to do with the call." });
  const step: CallStep = op === "move" ? { op, date: String(body.date ?? ""), time: String(body.time ?? "") } : { op };
  const result = await answerCall(ctx.deps.store, ctx.user, Number(params.call_id), step, ctx.deps.now);
  if (!result.ok) throw new OwnerError(409, "call_not_changed", result.error);
  return listCalls(ctx);
}

export async function listReviews(ctx: StaffContext): Promise<OwnerResult> {
  const items = await ctx.deps.store.listSiteReviews();
  return ok({ items: items.map((r) => ({ id: r.id, name: r.name, role: r.role, rating: r.rating, text: r.text, lang: r.lang, hidden: r.hidden, reviewed_on: r.reviewedAt.toISOString().slice(0, 10) })) });
}

export async function setReview(ctx: StaffContext, params: Record<string, string>): Promise<OwnerResult> {
  const hidden = bodyObject(ctx.req.body).hidden;
  if (typeof hidden !== "boolean") throw invalid({ hidden: "The request isn't valid." });
  if (!(await ctx.deps.store.getSiteReview(params.review_id!))) throw notFound();
  await hideReview(ctx.deps.store, ctx.user, params.review_id!, hidden, ctx.deps.now);
  return listReviews(ctx);
}
