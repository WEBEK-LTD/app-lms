import { cancelMyTransferAction } from "@/app/actions/agency-sales";
import { cancelScheduledPlanAction } from "@/app/actions/billing";
import { releaseSiteAction } from "@/app/actions/dashboard";
import { resumeRenewingAction, stopRenewingAction } from "@/app/actions/subscriptions";
import { salePeriodText } from "@/app/dashboard/license/sale-period";
import { messagesFor } from "@/i18n";
import type { DashKey } from "@/i18n/dashboard";
import { formatMessage } from "@/i18n/format";
import { addonsOf, addonText } from "../../../addons/catalog";
import { addonTotals } from "../../../addons/effects";
import { addonRetired, addonRunning } from "../../../addons/rules";
import type { AppAddon } from "../../../addons/types";
import { revealLicenseKey } from "../../../admin/clients";
import { salesOf, saleState, saleTitles } from "../../../agencies/sales";
import { clientSeesPayment } from "../../../agencies/seen";
import { appLabel, licensePageName, usesPlugin } from "../../../app/label";
import { wordsOf } from "../../../app/kinds";
import { usesRestRoute } from "../../../app/rest-base";
import { siteMatch, siteRunsLine } from "../../../app/site-match";
import { isLifetimeEnd, periodOfMonths, periodUnit } from "../../../billing/periods";
import { currentPlanId, lifetimeLocked, scheduledIsPaid, scheduledPlan } from "../../../billing/plan-change";
import { appRenewals } from "../../../billing/plan-standing";
import { formatAmount } from "../../../billing/prices";
import { paymentWhat, planReceiptRows, receiptNumber } from "../../../billing/receipt";
import { addonRenewal, planRunsUntil, renewalRows, type RenewalRow, type RenewalState } from "../../../billing/renewal-rows";
import { nextChargeOf, shownSubscriptions } from "../../../billing/subscriptions";
import { appTrial, trialDaysLeft } from "../../../billing/trial";
import { planUsage, usageLevel, type UsageRow } from "../../../billing/usage";
import { formatCents } from "../../../catalog/money";
import type { App, PlanPayment } from "../../../data/types";
import { sumFor } from "../../../i18n/sums";
import { ACCOUNT_STATE_LABEL, appState } from "../../../license/status";
import { formatBytes } from "../../../media/quota";
import { appStorage } from "../../../media/usage";
import { PROVIDER_NAME } from "../../../payments/provider";
import { formatAnalyticsKeep, formatStorage, hasFeature, planFeaturesFor, planName, STUDIO_ONLY_FEATURES } from "../../../plans";
import { planReceiptPdf } from "../../../receipts/service";
import { planFamilyFor } from "../../../regular-editor";
import { platformSetting } from "../../../settings/platform";
import { count, day, dayTime, fact, joined } from "../build";
import type { Action, Collection, Content, Fact, Line, Section, Status, Tile } from "../types";
import { appName, inQuery, line, note, pill, planWithAddons, says, standingOf, toneOf, type Standing } from "./your-parts";

/**
 * 326 The app's plan, its renewals, invoices and add-ons
 * (app/dashboard/license, invoices, addons). What the account has is shown
 * and a renewal stopped or brought back; nothing is offered or sold here.
 */

const STATE_TONE = { active: "success", expired: "danger", pending: "warn", suspended: "warn" } as const;
const plainSum = (c: Content, cents: number, currency: string) => sumFor(c.lang, formatAmount(cents, currency as Parameters<typeof formatAmount>[1]));
const until = (c: Content, date: Date) => (isLifetimeEnd(date) ? c.t("license.forLife") : day(c, date)!);
const nameOfApp = (c: Content, app: App) => (appLabel(app) === "Untitled app" ? c.k("Untitled app") : appLabel(app));

// The renewals

interface Renewals {
  rows: RenewalRow[];
  /** Those that can be brought back: now, or once they are stopped. */
  back: ReadonlySet<string>;
  standing: Awaited<ReturnType<typeof appRenewals>>["standing"];
  /** A plan paid before the account's first regular app, waiting for it. */
  waiting: { plan: string; until: Date } | null;
  item: (row: RenewalRow) => string;
}

/** 291.6, 298 What renews on its own for this app, and for a plan that waits for the first app. */
async function renewalsOf(c: Content, s: Standing): Promise<Renewals> {
  const { client } = c.owner;
  const { rows, standing, back } = await appRenewals(c.store, { clientId: client.id, app: c.app, state: s.state, license: s.license, plan: s.plan, now: c.now });
  const early = (await c.store.listLicensesByClient(client.id)).find((l) => l.appId === null) ?? null;
  const active = early !== null && appState(client, early, c.now) === "active";
  const plan = active ? currentPlanId(early, c.now) : null;
  const more = early ? await appRenewals(c.store, { clientId: client.id, app: null, state: appState(client, early, c.now), license: early, plan, now: c.now }) : null;
  // Not one that a newer subscription or payment took over from: nothing of it is left to do.
  const all = [...rows, ...(more?.rows ?? [])].filter((r) => !(r.state.kind === "stopped" && r.state.replaced));
  const names = new Map(
    await Promise.all(
      all.map(async ({ subscription: x }) => {
        if (x.purpose === "plan") return [x.id, c.t(x.appId ? "license.subscriptionPlan" : "license.subscriptionWaiting", { plan: planName(x.plan, s.plans) })] as const;
        const first = (await c.store.listPlanPayments({ id: x.firstPaymentId, deleted: "with", limit: 1 }))[0];
        return [x.id, first?.addon?.name ?? c.t("addons.title")] as const;
      }),
    ),
  );
  return { rows: all, standing, back: new Set([...back, ...(more?.back ?? [])]), waiting: early && plan ? { plan: planName(plan, s.plans), until: early.expiresAt } : null, item: (r) => names.get(r.subscription.id) ?? "" };
}

/** 291.12 A renewal's line: when it is charged again, or until when the app keeps what it paid for. */
function renewalLine(c: Content, { state, subscription: x, until: end }: RenewalRow, cents = x.amountCents): string {
  const amount = plainSum(c, cents, x.currency);
  const provider = PROVIDER_NAME[x.provider];
  if (state.kind === "renews") return state.on ? c.t("license.renewsOn", { date: day(c, state.on)!, amount, provider }) : c.t("license.renewsEach", { amount, provider });
  if (state.kind === "failed") return end ? c.t("phoneAccount.renewalFailed", { date: until(c, end) }) : c.t("phoneAccount.renewalFailedNow");
  if (state.kind === "stopping") return c.t("license.stopping", { provider });
  if (!state.until) return c.t("license.stoppedNoDate");
  return isLifetimeEnd(state.until) ? c.t("license.stoppedForLife") : c.t("license.stoppedUntil", { date: day(c, state.until)! });
}

const renewalStatus = (c: Content, state: RenewalState): Status =>
  state.kind === "renews" ? pill(c.t("common.on"), "success") : state.kind === "failed" ? pill(c.t("phoneAccount.renewalFailedNow"), "danger") : pill(c.t("common.off"), "neutral");

/** Stop it, or bring it back: neither charges anything. The card and a failed payment are the website's. */
function renewalActions(c: Content, r: Renewals, row: RenewalRow, trial = false): Action[] {
  const x = row.subscription;
  if (row.state.kind === "stopping") return [];
  if (row.state.kind === "stopped") {
    // A charge is the client's to ask for: the action refuses our team working in their account.
    if (!r.back.has(x.id) || c.owner.staff) return [];
    const amount = plainSum(c, x.amountCents, x.currency);
    return [{ id: "resume", label: c.t("license.bringBack"), tone: "primary", confirm: c.t(trial ? "trial.bringBackText" : "license.bringBackText", { date: day(c, x.currentPeriodEnd) ?? "", amount }) }];
  }
  const keeps = row.until ? c.t(trial ? "trial.cancelText" : "license.cancelText", { item: r.item(row), date: until(c, row.until) }) : c.t("license.cancelTextNow", { item: r.item(row) });
  const after = r.back.has(x.id) && x.currentPeriodEnd ? c.t("license.cancelBack", { date: day(c, x.currentPeriodEnd)! }) : c.t("phoneAccount.cancelAfter");
  return [{ id: "stop", label: c.t("license.cancelSubscription"), tone: "danger", confirm: `${keeps} ${after}`.trim() }];
}

const RENEWED: Record<string, { ok: boolean; text: DashKey }> = {
  stopped: { ok: true, text: "license.renewalStopped" },
  asked: { ok: true, text: "license.renewalAsked" },
  resumed: { ok: true, text: "license.renewalResumed" },
  over: { ok: false, text: "phoneAccount.renewalOver" },
  busy: { ok: false, text: "license.renewalBusy" },
};
const renewed = (action: Parameters<typeof says>[0]) =>
  says(action, (to, who) => {
    const said = RENEWED[inQuery(to, "renewal") ?? ""];
    // Back to the page with nothing said: it wasn't done.
    return said ? { ...(said.ok ? { ok: true } : {}), message: who.t(said.text) } : { message: who.t("license.changedMeanwhile") };
  });

const renewals: Collection = {
  id: "plan-renewals",
  icon: "sync",
  group: "account",
  permission: "billing",
  modern: true,
  listed: false,
  label: (c) => c.t("license.renewalsTitle"),
  empty: (c) => c.t("phoneAccount.notRenewing"),
  head: async (c) => [{ title: null, text: c.t("license.renewalsHelp") }],
  list: async (c) => {
    const r = await renewalsOf(c, await standingOf(c));
    return r.rows.map((row) => ({ id: row.subscription.id, title: r.item(row), subtitle: renewalLine(c, row), status: renewalStatus(c, row.state) }));
  },
  detail: async (c, id) => {
    const r = await renewalsOf(c, await standingOf(c));
    const row = r.rows.find((x) => x.subscription.id === id);
    if (!row) return null;
    const x = row.subscription;
    return {
      title: r.item(row),
      status: renewalStatus(c, row.state),
      actions: renewalActions(c, r, row),
      sections: [
        note(renewalLine(c, row), row.state.kind === "failed" ? "warn" : row.state.kind === "renews" ? "good" : "info"),
        {
          title: c.t("phoneAccount.theRenewal"),
          facts: [
            fact(c.t("phoneAccount.amount"), c.t("license.perPeriod", { price: plainSum(c, x.amountCents, x.currency), period: c.k(periodUnit(periodOfMonths(x.months) ?? "1")) })),
            fact(c.t("phoneAccount.through"), PROVIDER_NAME[x.provider]),
            row.state.kind === "renews" ? fact(c.t("license.renewsOnDay"), day(c, row.state.on)) : null,
            fact(c.t("license.activeUntil"), row.until ? until(c, row.until) : null),
          ],
        },
      ],
    };
  },
  acts: {
    stop: { action: renewed(stopRenewingAction), data: (_c, id, _values, form) => form.set("subscription", id) },
    resume: { action: renewed(resumeRenewingAction), data: (_c, id, _values, form) => form.set("subscription", id) },
  },
};

// The plan

const USAGE = { app_users: "license.usageAppUsers", languages: "license.usageLanguages", storage: "license.usageStorage", pages: "license.usagePages" } as const satisfies Record<UsageRow["key"], DashKey>;

async function usageTiles(c: Content, s: Standing, withAddons: Standing["info"]): Promise<Tile[]> {
  const { app, store } = c;
  const hosted = app.backend === "hosted";
  const [users, layout, storage] = await Promise.all([hosted ? store.countHostedUsers(app.id) : 0, store.getAppLayout(app.id), appStorage(store, app, s.plans, c.now)]);
  const content = layout?.published ?? layout?.draft;
  const studio = app.section === "studio";
  const pages = { used: content ? (studio ? content.pages.filter((p) => p.studio).length : content.pages.length) : 0, studio };
  const rows = planUsage({ plan: withAddons, hosted, appUsers: users, languages: content?.languages.available.length ?? 1, storage, pages });
  const amount = (row: UsageRow, value: number) => (row.key === "storage" ? (c.lang === "ar" ? `\u2066${formatBytes(value)}\u2069` : formatBytes(value)) : count(c, value));
  return [
    ...rows.map((row): Tile => {
      const level = usageLevel(row);
      return {
        label: c.t(USAGE[row.key]),
        value: amount(row, row.used),
        detail: row.limit === null ? c.t("license.usageNoLimit", { used: amount(row, row.used) }) : c.t("license.usageOf", { used: amount(row, row.used), limit: amount(row, row.limit) }),
        ...(level === "ok" ? {} : { change: c.t(level === "full" ? "license.usageFull" : "license.usageNear"), tone: level === "full" ? ("bad" as const) : ("warn" as const) }),
      };
    }),
    ...(withAddons ? [{ label: c.t("license.usageAnalytics"), value: analyticsKept(c, withAddons.limits.analyticsMonths) }] : []),
  ];
}

/** How long analytics are kept, as the plans say it. */
function analyticsKept(c: Content, months: number | null): string {
  if (c.lang === "en") return formatAnalyticsKeep(months);
  const words = messagesFor(c.lang).plans;
  if (months === null) return words.keepForever;
  return months % 12 === 0 ? formatMessage(c.lang, words.keepYears, { count: months / 12 }) : formatMessage(c.lang, words.keepMonths, { count: months });
}

/** 92.6 A client of an agency: its transfer on the way, with the bank's details and taking it back. */
async function agencyOf(c: Content): Promise<{ name: string; sections: Section[]; transfer: string | null } | null> {
  const { client } = c.owner;
  const agency = client.agencyId ? await c.store.getAgency(client.agencyId) : null;
  if (agency?.status !== "active") return null;
  const sales = (await c.store.listAgencySales({ clientId: client.id, limit: 30 })).filter((x) => x.agencyId === agency.id);
  const transfer = sales.find((x) => x.method === "bank" && x.status === "pending") ?? null;
  // Paid to the agency, and not given by it yet.
  const paid = sales.some((x) => (x.appId === null || x.appId === c.app.id) && saleState(x) === "waiting");
  const title = transfer ? ((await saleTitles(c.store, [transfer], c.lang)).get(transfer.id) ?? "") : "";
  return {
    name: agency.name,
    transfer: transfer?.id ?? null,
    sections: [
      note(c.t("phoneAccount.agencyPlan", { agency: agency.name })),
      ...(paid ? [note(c.t("agency.clientPaidWaiting", { agency: agency.name }))] : []),
      ...(transfer
        ? [
            {
              title: c.t("phoneAccount.transfer"),
              text: c.t("agency.clientWaitingTransfer", { amount: formatCents(transfer.amountCents, transfer.currency, c.lang, { exact: true }), plan: `${title} · ${salePeriodText(transfer.kind, transfer.period, c)}`, agency: agency.name }),
              facts: [fact(c.t("phoneAccount.bank"), salesOf(agency)?.bank, "code")],
              actions: c.owner.staff ? [] : [{ id: "transfer-back", label: c.t("agency.clientTakeBack"), tone: "danger" as const }],
            },
          ]
        : []),
    ],
  };
}

const plan: Collection = {
  id: "your-plan",
  icon: "workspace_premium",
  group: "account",
  permission: "billing",
  modern: true,
  page: true,
  label: (c) => c.k(licensePageName(c.app)),
  detail: async (c) => {
    const { app, store } = c;
    const { client, apps } = c.owner;
    const s = await standingOf(c);
    const { license } = s;
    const [withAddons, r, agency, family, trial, licenses] = await Promise.all([planWithAddons(c, s), renewalsOf(c, s), agencyOf(c), planFamilyFor(store, { client, app, apps }), appTrial(store, { id: app.id, clientId: client.id }), store.listLicensesByClient(client.id)]);
    const plugin = usesPlugin(app);
    const activation = license ? await store.getActivation(license.id) : null;
    const site = activation ? siteMatch(app, activation) : null;
    const scheduled = scheduledPlan(license, c.now);
    const nextPaid = license && scheduled && scheduledIsPaid(license, scheduled) ? scheduled : null;
    const { standing } = r;
    const row = "row" in standing ? standing.row : null;
    const freeTrial = s.state === "active" && trial !== null;
    const inTrial = freeTrial && row !== null && row.subscription.firstPaymentId === trial.payment.id;
    const current = s.plan ? planName(s.plan, s.plans) : c.t("overview.noPlan");
    const features = planFeaturesFor(wordsOf(app).cardPayments).filter((f) => family === "studio" || !STUDIO_ONLY_FEATURES.includes(f.id));
    const included = withAddons ? features.filter((f) => hasFeature(withAddons, f.id)) : [];
    const missing = withAddons ? features.filter((f) => !hasFeature(withAddons, f.id)) : [];
    const others = r.rows.filter((x) => x !== row);

    const how: Section[] = [];
    if (row && standing.kind !== "none") {
      const cents = inTrial ? await nextChargeOf(store, row.subscription) : row.subscription.amountCents;
      const amount = plainSum(c, cents, row.subscription.currency);
      const provider = PROVIDER_NAME[row.subscription.provider];
      const text =
        standing.kind === "stopped"
          ? c.t(inTrial ? "trial.cancelled" : "license.cancelled", { date: until(c, standing.until) })
          : inTrial && row.state.kind === "renews" && row.state.on
            ? c.t("trial.left", { days: trialDaysLeft(trial, c.now), amount, date: day(c, row.state.on)!, provider })
            : `${r.item(row)}: ${renewalLine(c, row, cents)}`;
      how.push(
        note(text, standing.kind === "failed" || standing.kind === "stopped" ? "warn" : "info", c.t("phoneAccount.theRenewal")),
        ...(inTrial && s.held ? [{ title: null, text: c.t("trial.held") }] : []),
        ...(renewalActions(c, r, row, inTrial).length ? [{ title: null, actions: renewalActions(c, r, row, inTrial) }] : []),
      );
    } else if (standing.kind === "once" && !agency && !scheduled) how.push(note(standing.soon ? c.t("phoneAccount.endsSoon", { date: day(c, standing.until)! }) : c.t("license.notRenewing"), standing.soon ? "warn" : "info"));

    return {
      title: current,
      subtitle: appName(c),
      status: freeTrial ? pill(c.t("trial.pill"), "info") : pill(c.k(ACCOUNT_STATE_LABEL[s.state]), STATE_TONE[s.state]),
      sections: [
        ...(s.state === "expired" ? [note(c.t(trial ? "phoneAccount.trialEnded" : "phoneAccount.planEnded", { date: day(c, license?.expiresAt)! }), "warn")] : s.state === "pending" ? [note(c.t("phoneAccount.noPlan"), "warn")] : []),
        ...(agency?.sections ?? []),
        {
          title: c.t("license.plan"),
          facts: [
            fact(c.t("license.plan"), current),
            row?.state.kind === "renews" && standing.kind === "renews" && row.subscription.plan === s.plan && row.state.on ? fact(c.t(inTrial ? "trial.firstCharge" : "license.renewsOnDay"), day(c, row.state.on)) : fact(c.t("license.activeUntil"), license ? until(c, license.expiresAt) : null),
            scheduled ? fact(c.t("license.plan"), c.t("license.movesTo", { plan: s.plans[scheduled.plan].name, date: day(c, scheduled.at)! })) : null,
          ],
        },
        ...how,
        ...(nextPaid
          ? [note(`${c.t("phoneAccount.moving", { plan: s.plans[nextPaid.plan].name, date: day(c, nextPaid.at)! })} ${isLifetimeEnd(license?.expiresAt) ? c.t("license.movingToPaidLife") : c.t("license.movingToPaid", { date: day(c, license?.expiresAt)! })}`)]
          : scheduled
            ? [
                {
                  title: null,
                  text: `${c.t("phoneAccount.moving", { plan: s.plans[scheduled.plan].name, date: day(c, scheduled.at)! })} ${c.t("phoneAccount.movingUnpaid", { plan: s.plans[scheduled.plan].name })}`,
                  actions: client.status === "suspended" ? [] : [{ id: "keep", label: c.t("license.keep", { plan: current }) }],
                },
              ]
            : []),
        ...(r.waiting ? [note(isLifetimeEnd(r.waiting.until) ? c.t("phoneAccount.waitingLife", { plan: r.waiting.plan }) : c.t("phoneAccount.waiting", { plan: r.waiting.plan, date: day(c, r.waiting.until)! }))] : []),
        ...(lifetimeLocked(license) ? [note(c.t("phoneAccount.lifeLocked"))] : []),
        ...(s.plan ? [{ title: c.t("license.usageTitle"), text: c.t("license.usageIntroNoPrice", { plan: current, app: appName(c) }), tiles: await usageTiles(c, s, withAddons) }] : []),
        ...(others.length ? [{ title: c.t("license.renewalsTitle"), lines: others.map((x) => line(r.item(x), renewalLine(c, x), { status: renewalStatus(c, x.state), to: { collection: "plan-renewals", item: x.subscription.id } })) }] : []),
        ...(plugin || activation
          ? [
              {
                title: c.t("license.license"),
                facts: [
                  plugin && license ? fact(c.t("license.licenseKey"), revealLicenseKey(license, c.owner.deps.encryptionKey), "code") : null,
                  fact(c.t("license.activatedOn"), activation ? activation.siteUrl : c.t("license.notActivatedSite")),
                  activation ? fact("WordPress", c.t("license.pluginCheck", { version: activation.pluginVersion ?? "", date: dayTime(c, activation.lastCheckedAt)! })) : null,
                  site?.reported ? fact(c.t("license.activatedOn"), c.k(siteRunsLine(site))) : null,
                ],
                text: activation && usesRestRoute(app) ? c.t("license.restRouteHint") : null,
                actions: activation ? [{ id: "release", label: c.t("license.release"), tone: "danger" as const, confirm: c.t("license.releaseText") }] : [],
              },
            ]
          : []),
        ...(included.length ? [{ title: `${c.t("license.usageFeatures")} · ${count(c, included.length)}`, lines: included.map((f) => line(c.k(f.label))) }] : []),
        ...(missing.length ? [{ title: `${c.t("phoneAccount.notInPlan")} · ${count(c, missing.length)}`, lines: missing.map((f) => line(c.k(f.label))) }] : []),
        ...(apps.length > 1
          ? [
              {
                title: c.t("license.usageAppsTitle"),
                text: c.t("license.usageAppsIntro"),
                table: {
                  columns: [{ label: c.t("license.usageColApp") }, { label: c.t("license.usageColPlan") }, { label: c.t("license.usageColUntil") }],
                  rows: apps.map((a) => {
                    const l = licenses.find((x) => x.appId === a.id) ?? null;
                    const id = l ? currentPlanId(l, c.now) : null;
                    return { cells: [a.id === app.id ? `${nameOfApp(c, a)} (${c.t("license.usageThisApp")})` : nameOfApp(c, a), id ? planName(id, s.plans) : c.t("overview.noPlan"), l ? until(c, planRunsUntil(l, id, c.now) ?? l.expiresAt) : "–"] };
                  }),
                },
              },
            ]
          : []),
        {
          title: null,
          lines: [
            line(c.t("studio.invoicesTitle"), null, { to: { collection: "your-invoices" } }),
            line(c.t("addons.title"), null, { to: { collection: "your-addons" } }),
            ...(plugin ? [line(c.t("yalla.title"), c.t("license.pluginMoved"), { to: { collection: "your-yalla" } })] : []),
          ],
        },
      ],
    };
  },
  acts: {
    stop: { action: renewed(stopRenewingAction), data: async (c, _id, _values, form) => form.set("subscription", (await ownSubscription(c)) ?? "") },
    resume: { action: renewed(resumeRenewingAction), data: async (c, _id, _values, form) => form.set("subscription", (await ownSubscription(c)) ?? "") },
    keep: {
      action: says(cancelScheduledPlanAction, (to, who) => {
        const end = inQuery(to, "plan_change");
        return end === "kept" ? { ok: true, message: who.t("phoneAccount.marketingSaved") } : end ? { message: who.t(end === "switched" ? "license.switched" : "license.changedMeanwhile") } : null;
      }),
      data: (c, _id, _values, form) => form.set("appId", c.app.id),
    },
    release: { action: says(releaseSiteAction, (to, who) => (to.includes("released=1") ? { ok: true, message: who.t("license.released") } : null)) },
    "transfer-back": { action: says(cancelMyTransferAction, () => ({ ok: true })), data: async (c, _id, _values, form) => form.set("saleId", (await agencyOf(c))?.transfer ?? "") },
  },
};

/** The subscription the plan's own buttons are about. */
async function ownSubscription(c: Content): Promise<string | null> {
  const { standing } = await renewalsOf(c, await standingOf(c));
  return "row" in standing ? standing.row.subscription.id : null;
}

// Invoices

/** Every paid invoice of the account's apps of this kind (a Studio project sees Studio's), and the account's own. */
async function paidOf(c: Content): Promise<{ paid: PlanPayment[]; ours: Map<string, App> }> {
  const studio = c.app.section === "studio";
  const ours = new Map(c.owner.apps.filter((a) => (a.section === "studio") === studio).map((a) => [a.id, a]));
  return { ours, paid: (await c.store.listPlanPayments({ clientId: c.owner.client.id, limit: 200 })).filter((p) => p.status === "paid" && clientSeesPayment(p) && (p.appId === null || ours.has(p.appId))) };
}
const paidAt = (c: Content, p: PlanPayment) => day(c, p.paidAt ?? p.createdAt)!;

const invoices: Collection = {
  id: "your-invoices",
  icon: "receipt_long",
  group: "account",
  permission: "billing",
  modern: true,
  label: (c) => c.t("studio.invoicesTitle"),
  empty: (c) => c.t("studio.invoicesNone"),
  filters: async (c) => {
    const { paid, ours } = await paidOf(c);
    const projects = [...new Set(paid.flatMap((p) => (p.appId ? [p.appId] : [])))];
    return projects.length > 1 ? projects.map((id) => ({ value: id, label: nameOfApp(c, ours.get(id)!) })) : [];
  },
  head: async (c) => {
    const { paid } = await paidOf(c);
    const latest = paid[0];
    if (!latest) return [{ title: null, text: c.t("studio.invoicesIntro") }];
    const same = paid.every((p) => p.currency === latest.currency);
    return [
      {
        title: null,
        tiles: [
          { label: c.t("studio.invoicesLatest"), value: plainSum(c, latest.amountCents, latest.currency), detail: paidAt(c, latest) },
          { label: c.t("studio.invoicesPaidLabel"), value: count(c, paid.length), tone: "good" },
          ...(same ? [{ label: c.t("studio.invoicesTotal"), value: plainSum(c, paid.reduce((sum, p) => sum + p.amountCents, 0), latest.currency) }] : []),
        ],
      },
    ];
  },
  list: async (c) => {
    const [{ paid, ours }, s] = await Promise.all([paidOf(c), standingOf(c)]);
    return paid.map((p) => ({
      id: p.id,
      title: c.k(paymentWhat(p, planName(p.plan, s.plans))),
      subtitle: joined(c, [paidAt(c, p), p.appId ? nameOfApp(c, ours.get(p.appId)!) : null]),
      meta: [plainSum(c, p.amountCents, p.currency), receiptNumber(p)],
      status: pill(c.t("studio.invoicesStatusPaid"), "success"),
      ...(p.appId ? { filters: [p.appId] } : {}),
    }));
  },
  detail: async (c, id) => {
    const [{ paid }, s] = await Promise.all([paidOf(c), standingOf(c)]);
    const p = paid.find((x) => x.id === id);
    if (!p) return null;
    const { user } = s.context;
    const [app, redemptions] = await Promise.all([p.appId ? c.store.getAppById(p.appId) : null, c.store.listCouponRedemptions({ clientId: c.owner.client.id })]);
    const rows = planReceiptRows({
      payment: p,
      planName: planName(p.plan, s.plans),
      appName: app && app.clientId === c.owner.client.id ? nameOfApp(c, app) : c.t("license.yourApp"),
      billedTo: { name: user.name, email: user.email },
      paidOn: paidAt(c, p),
      coupon: redemptions.find((x) => x.paymentId === p.id && x.status === "redeemed") ?? null,
    });
    return {
      title: c.t("license.receiptTitle", { number: receiptNumber(p) }),
      subtitle: c.t(p.purpose === "storage" ? "license.storagePayment" : p.purpose === "addon" ? "addons.payment" : p.purpose === "yalla" ? "yalla.payment" : "license.planPayment"),
      status: pill(c.t("studio.invoicesStatusPaid"), "success"),
      sections: [{ title: null, facts: [{ label: c.t("phoneAccount.pdf"), value: `${receiptNumber(p)}.pdf`, file: "pdf" } satisfies Fact, ...rows.map(([label, value]) => fact(c.k(label), c.k(value)))] }],
    };
  },
  files: {
    pdf: async (c, id) => {
      const p = (await paidOf(c)).paid.find((x) => x.id === id);
      const receipt = p ? await planReceiptPdf(c.store, p, c.lang) : null;
      return receipt && { name: receipt.filename, type: "application/pdf", content: receipt.pdf };
    },
  },
};

// Add-ons

const BILLING = { once: "license.periodOnce", "1": "license.period1", "6": "license.period6", "12": "license.period12", "24": "license.period24", "36": "license.period36", lifetime: "license.periodLifetime" } as const;
const TASK = { new: ["addons.taskNew", "warn"], in_progress: ["addons.taskInProgress", "warn"], done: ["addons.taskDone", "success"] } as const;

async function addonsOfApp(c: Content) {
  const s = await standingOf(c);
  const [owned, subscriptions, setting] = await Promise.all([c.store.listAppAddons({ appId: c.app.id }), c.store.listYallappSubscriptions({ clientId: c.owner.client.id, appId: c.app.id, limit: 50 }), platformSetting(c.store, "addons")]);
  const rows = renewalRows(shownSubscriptions(subscriptions, c.now), { license: s.license, addons: owned }, c.now);
  const defs = addonsOf(setting?.value);
  return { s, owned, rows, def: (o: AppAddon) => defs.find((d) => d.id === o.addonId) ?? null };
}

const addons: Collection = {
  id: "your-addons",
  icon: "widgets",
  group: "account",
  permission: "billing",
  modern: true,
  label: (c) => c.t("addons.yours"),
  empty: (c) => c.t("phoneAccount.noAddons"),
  // Only for an app that has some: none are offered here.
  shown: async (c) => (await c.store.listAppAddons({ appId: c.app.id })).length > 0,
  head: async (c) => {
    const { s, owned } = await addonsOfApp(c);
    const info = await planWithAddons(c, s);
    if (!info) return [];
    const extra = addonTotals(owned, c.now);
    const tile = (key: string, label: string, value: number | null, size = false): Tile => {
      const more = extra.get(key) ?? 0;
      return { label, value: value === null ? c.t("license.unlimited") : size ? formatStorage(value) : count(c, value), ...(more ? { detail: c.t("addons.withAddons", { amount: `\u2066+${size ? formatStorage(more) : count(c, more)}\u2069` }), tone: "good" as const } : {}) };
    };
    return [
      {
        title: c.t("phoneAccount.limits"),
        tiles: [
          { label: c.t("addons.yours"), value: count(c, owned.filter((o) => addonRunning(o, c.now)).length) },
          ...(c.app.backend === "hosted" ? [tile("appUsers", c.t("license.usageAppUsers"), info.limits.appUsers)] : []),
          tile("storageGb", c.t("license.usageStorage"), info.limits.storageGb, true),
          tile("languages", c.t("license.usageLanguages"), info.limits.languages),
          ...(c.app.section === "studio" && info.limits.studioPages != null ? [tile("pages", c.t("license.usagePages"), info.limits.studioPages)] : []),
        ],
      },
    ];
  },
  list: async (c) => {
    const { owned, rows, def } = await addonsOfApp(c);
    return owned.map((o) => {
      const running = addonRunning(o, c.now);
      const d = def(o);
      return {
        id: o.id,
        title: d ? addonText(d, c.lang).name : o.name,
        subtitle: joined(c, [c.t(BILLING[o.billing]), ...addonEnd(c, o, addonRenewal(rows, o, c.now))]),
        status: pill(c.t(running ? "addons.active" : "addons.inactive"), running ? "success" : "neutral"),
      };
    });
  },
  detail: async (c, id) => {
    const { owned, rows, def } = await addonsOfApp(c);
    const o = owned.find((x) => x.id === id);
    if (!o) return null;
    const d = def(o);
    const words = d ? addonText(d, c.lang) : null;
    const running = addonRunning(o, c.now);
    const renewal = addonRenewal(rows, o, c.now);
    const row = rows.find((x) => x.subscription.purpose === "addon" && x.subscription.appAddonId === o.id && !(x.state.kind === "stopped" && x.state.replaced));
    const more: Line[] = row ? [line(c.t("addons.manageRenewal"), renewalLine(c, row), { to: { collection: "plan-renewals", item: row.subscription.id } })] : [];
    return {
      title: words?.name ?? o.name,
      subtitle: words?.description || null,
      status: pill(c.t(running ? "addons.active" : "addons.inactive"), running ? "success" : "neutral"),
      sections: [
        {
          title: null,
          facts: [
            fact(c.t("phoneAccount.theRenewal"), c.t(BILLING[o.billing])),
            fact(c.t("license.activeUntil"), addonEnd(c, o, renewal)[0]),
            o.taskStatus ? { label: c.t("yalla.status"), value: c.t(TASK[o.taskStatus][0]), tone: toneOf(TASK[o.taskStatus][1]) } : null,
            o.grantedBy ? fact(c.t("yalla.source"), c.t("addons.given")) : null,
          ],
        },
        ...(renewal?.kind === "failed" ? [note(c.t("addons.renewFailed"), "warn")] : []),
        ...(addonRetired(o) ? [note(c.t("addons.includedNow"))] : []),
        ...(more.length ? [{ title: null, lines: more }] : []),
      ],
    };
  },
};

/** When an add-on renews, or until when the app has it. */
function addonEnd(c: Content, o: AppAddon, renewal: RenewalState | null): string[] {
  const end =
    renewal?.kind === "renews"
      ? renewal.on
        ? c.t("addons.renewsOn", { date: day(c, renewal.on)! })
        : c.t("addons.renewsOwn")
      : o.activeUntil === null
        ? c.t("addons.noEnd")
        : isLifetimeEnd(o.activeUntil)
          ? c.t("license.forLife")
          : c.t(addonRunning(o, c.now) ? "addons.until" : "addons.ended", { date: day(c, o.activeUntil)! });
  return [end, ...(renewal?.kind === "failed" ? [c.t("addons.renewFailed")] : []), ...(o.grantedBy ? [c.t("addons.given")] : [])];
}

export const PLAN: Collection[] = [plan, invoices, addons, renewals];
