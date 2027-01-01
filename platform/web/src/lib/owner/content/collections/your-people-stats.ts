import { saveAnalyticsZoneAction, setWeeklySummaryAction } from "@/app/actions/analytics";
import { percent } from "@/components/analytics-report";
import { analyticsEventsKeepText, analyticsKeepText } from "@/components/plan-cards";
import type { DashKey } from "@/i18n/dashboard";
import { reportCsv } from "../../../analytics/csv";
import { csvWords, localizedReport, relabel } from "../../../analytics/localize";
import { loadReport, MIN_SEARCH_COUNT, RANGE_PRESETS, rangeFrom, type Kpis, type Share } from "../../../analytics/report";
import { analyticsKeep } from "../../../analytics/retention";
import { loadSales } from "../../../analytics/sales";
import { salesTiles } from "../../../analytics/sales-tiles";
import { CAMPAIGN_NAME, shareLinks } from "../../../analytics/share-links";
import { funnelWords, itemWord, pushTypeWord } from "../../../analytics/words";
import { zoneLabel, zoneOf } from "../../../analytics/zone";
import { wordsOf } from "../../../app/kinds";
import { addDays } from "../../../bookings/time";
import { effectivePlans } from "../../../entitlements";
import type { AutoKind } from "../../../hosted/auto-notifications";
import { encodeQr } from "../../../qr";
import { qrPng } from "../../../qr-png";
import { count, day, fact, field, price, saves } from "../build";
import type { Chart, Collection, Content, Pick, Section, Table, Tile } from "../types";
import { zones } from "./move-parts";
import { csvFile, fileLine, filled, guide, note, planOf, textOf } from "./your-people-kit";

/** 326 The whole of Dashboard › Analytics: the phone's own Numbers show the first of it. */

const today = (c: Content) => rangeFrom({ range: "7" }, c.now, zoneOf(c.app, c.owner.client)).to;

/** The days chosen above the page, and the first ones the plan keeps. */
async function rangeOf(c: Content) {
  const zone = zoneOf(c.app, c.owner.client);
  const plan = await planOf(c);
  const plans = await effectivePlans(c.store);
  const kept = analyticsKeep(plan, c.now, zone, plans);
  const { range, from, to } = c.picked;
  return { zone, plan, plans, kept, range: rangeFrom({ range: range ?? null, from: from ?? null, to: to ?? null }, c.now, zone, kept.from) };
}
const reportOf = async (c: Content) => {
  const r = await rangeOf(c);
  return { ...r, report: await loadReport(c.store, c.app.id, r.range, c.now, r.zone) };
};

const KPIS: readonly { key: keyof Kpis; label: DashKey; hint: DashKey; digits: number }[] = [
  { key: "installs", label: "analytics.kpiInstalls", hint: "analytics.kpiInstallsHint", digits: 0 },
  { key: "activeAvg", label: "analytics.kpiActive", hint: "analytics.kpiActiveHint", digits: 1 },
  { key: "weekly", label: "analytics.kpiWeekly", hint: "analytics.kpiWeeklyHint", digits: 0 },
  { key: "monthly", label: "analytics.kpiMonthly", hint: "analytics.kpiMonthlyHint", digits: 0 },
  { key: "sessions", label: "analytics.kpiSessions", hint: "analytics.kpiSessionsHint", digits: 0 },
  { key: "sessionsPerUser", label: "analytics.kpiPerUser", hint: "analytics.kpiPerUserHint", digits: 1 },
];

/** How a number moved against the period before, as the dashboard says it. */
function moved(c: Content, compare: { now: number; before: number } | null, days: number): { change?: string; tone?: Tile["tone"] } {
  if (!compare) return {};
  const { now, before } = compare;
  if (before === 0) return { change: c.t(now === 0 ? "analytics.noChange" : "analytics.newVs", { count: days }), tone: "neutral" };
  const by = (now - before) / before;
  if (Math.abs(by) < 0.005) return { change: c.t("analytics.noChange", { count: days }), tone: "neutral" };
  return { change: filled(c.t(by > 0 ? "analytics.up" : "analytics.down", { count: days, change: percent(Math.abs(by), 0, c.lang) })), tone: by > 0 ? "good" : "bad" };
}

const bars = (name: string, rows: Share[], text: (s: Share) => string): Chart => ({ kind: "bars", labels: rows.map((r) => r.label), series: [{ name, values: rows.map((r) => r.value), texts: rows.map(text) }] });
const table = (columns: [string, ...string[]], rows: string[][]): Table => ({ columns: columns.map((label, i) => ({ label, number: i > 0 })), rows: rows.map((cells) => ({ cells })) });

const analytics: Collection = {
  id: "app-analytics",
  icon: "monitoring",
  group: "people",
  permission: "analytics",
  modern: true,
  page: true,
  label: (c) => c.t("analytics.title"),
  picks: (c): Pick[] => {
    const last = today(c);
    return [
      { name: "range", label: c.t("analytics.dateRange"), options: [...RANGE_PRESETS.map((n) => ({ value: String(n), label: c.t("analytics.lastDays", { count: n }) })), { value: "custom", label: c.t("analytics.customRange") }], value: "30" },
      // Used once the range is a custom one.
      ...(c.picked.range === "custom" ? [{ name: "from", label: c.t("analytics.from"), type: "date" as const, value: addDays(last, -29) }, { name: "to", label: c.t("analytics.to"), type: "date" as const, value: last }] : []),
    ];
  },
  detail: async (c) => {
    const { app } = c;
    const text = textOf(c);
    const { report, range, zone, plan, plans, kept } = await reportOf(c);
    const sales = await loadSales(c.store, app, range, zone, report.funnel[0]?.value ?? 0);
    const items = wordsOf(app).items;
    const funnel = funnelWords(app.appType);
    const num = (n: number) => count(c, n);
    const shared = (s: Share) => `${num(s.value)} · ${percent(s.share, 0, c.lang)}`;
    const rate = (r: number | null) => percent(r, 1, c.lang);
    const days = report.daily.map((d) => day(c, `${d.day}T00:00:00Z`)!);
    const from = day(c, `${range.from}T00:00:00Z`)!;
    const to = day(c, `${range.to}T00:00:00Z`)!;
    const planName = plan?.name ?? plans.starter.name;
    const events = analyticsEventsKeepText(c.lang);
    const keeps =
      kept.from === null
        ? c.t(plan ? "analytics.keptNoteForever" : "studioKit.keptNoteForeverNoPlan", { plan: planName, days: events })
        : c.t(plan ? "analytics.keptNote" : "studioKit.keptNoteNoPlan", { plan: planName, kept: analyticsKeepText(c.lang, kept.months), days: events, from: day(c, `${kept.from}T00:00:00Z`)! });
    const nothing = c.t("analytics.nothingYet");
    const split = (title: DashKey, rows: Share[], kind: Parameters<typeof relabel>[2], more: { text?: DashKey; of?: (s: Share) => string } = {}): Section => ({
      title: c.t(title),
      text: [more.text && c.t(more.text), !rows.length && nothing].filter(Boolean).join("\n"),
      chart: bars(c.t(title), relabel(rows, text, kind), more.of ?? shared),
    });
    const tile = (k: (typeof KPIS)[number]): Tile => ({
      label: c.t(k.label),
      value: text.num(report.kpis[k.key], { maximumFractionDigits: k.key === "activeAvg" && report.kpis.activeAvg >= 10 ? 0 : k.digits }),
      detail: c.t(k.hint),
      ...moved(c, { now: report.kpis[k.key], before: report.previous[k.key] }, range.days),
    });
    const names = (title: DashKey, head: DashKey, rows: { name: string; opens: number }[]): Section => ({ title: c.t(title), table: table([c.t(head), c.t("analytics.linkOpens")], rows.map((r) => [r.name, num(r.opens)])) });
    const anySource = report.sources.installs.length > 0 || report.sources.opens.length > 0;
    const anyPush = report.push.length > 0 || report.pushFromSite.length > 0 || report.auto.length > 0;
    return {
      title: c.t("analytics.title"),
      subtitle: `${from} – ${to}`,
      sections: [
        note(filled(c.t("analytics.intro", { from, to }), { zone: zoneLabel(zone, c.now) })),
        ...(report.hasData ? [] : [{ title: c.t("analytics.noData"), text: app.appName ? c.t("analytics.noDataText", { app: app.appName }) : c.t("analytics.noDataTextNoName"), tone: "info" as const }]),
        { title: c.t("analytics.summary"), tiles: KPIS.map(tile) },
        ...(Object.values(sales.shows).some(Boolean) ? [{ title: c.t("analytics.sales"), text: c.t(app.backend === "wordpress" ? "analytics.salesTextSite" : "analytics.salesText"), tiles: salesTiles(sales, text).map((x) => ({ label: x.label, value: x.value, detail: x.hint, ...moved(c, x.compare, range.days) })) }] : []),
        {
          title: c.t("analytics.dau"),
          text: c.t("analytics.dauText"),
          chart: {
            kind: "line",
            labels: days,
            series: [
              { name: c.t("analytics.lastDays", { count: range.days }), values: report.daily.map((d) => d.active) },
              ...(report.daily.some((d) => d.previousActive !== null) ? [{ name: c.t("analytics.previousDays", { count: range.days }), values: report.daily.map((d) => d.previousActive ?? 0) }] : []),
            ],
          },
        },
        { title: c.t("analytics.installs"), text: c.t("analytics.installsText"), chart: { kind: "columns", labels: days, series: [{ name: c.t("analytics.installs"), values: report.daily.map((d) => d.installs) }] } },
        { title: c.t("analytics.dailyCaption"), table: table([c.t("analytics.day"), c.t("analytics.activeUsers"), c.t("analytics.installs"), c.t("analytics.sessions")], report.daily.map((d, i) => [days[i]!, num(d.active), num(d.installs), num(d.sessions)])) },
        {
          title: c.t("analytics.retention"),
          text: c.t("analytics.retentionText"),
          tiles: report.retention.map((p) => ({ label: c.t("analytics.dayN", { days: p.days }), value: percent(p.rate, 0, c.lang), detail: p.cohort === 0 ? c.t("analytics.noCohort", { days: p.days }) : c.t("analytics.cameBack", { returned: num(p.returned), cohort: num(p.cohort), days: p.days }) })),
        },
        split("analytics.platforms", report.platforms, "other", { text: "analytics.platformsText" }),
        split("analytics.systems", report.systems, "other"),
        split("analytics.versions", report.versions, "other"),
        split("analytics.countries", report.countries, "country", { text: "analytics.countriesText" }),
        split("analytics.languages", report.languages, "language", { text: "analytics.languagesText" }),
        split("analytics.screens", report.screens, "screen", { text: "analytics.screensText", of: (s) => num(s.value) }),
        note([c.t("analytics.sourcesText"), anySource ? null : c.t("analytics.noSources")].filter(Boolean).join("\n\n")),
        ...(anySource
          ? [
              split("analytics.installStores", report.sources.installs, "other"),
              { title: c.t("analytics.opensBy"), chart: bars(c.t("analytics.opensBy"), report.sources.opens.map((s) => ({ ...s, label: c.t(`analytics.source.${s.key}`) })), shared) },
              ...(report.sources.campaigns.length ? [names("analytics.campaigns", "analytics.campaign", report.sources.campaigns)] : [{ title: c.t("analytics.campaigns"), text: c.t("analytics.noCampaigns") }]),
              names("analytics.referrers", "analytics.referrer", report.sources.referrers),
            ]
          : []),
        {
          title: c.t("analytics.shareTitle"),
          text: c.t("analytics.shareText"),
          facts: [{ label: c.t("analytics.appLink"), value: shareLinks(app, c.owner.deps.baseUrl, null).link, to: { collection: "share-links", item: PLAIN } }],
          actions: [{ id: "link", label: c.t("analytics.makeLink"), fields: [field.text("campaign", c.t("analytics.campaignName"), { required: true, max: 40, hint: c.t("analytics.campaignNameHint") })] }],
        },
        {
          title: c.t("analytics.topItems", { items }),
          text: c.t(report.items.length ? "analytics.topItemsText" : "analytics.noItems", { items }),
          table: table([c.t("analytics.name"), c.t("analytics.kind"), c.t("analytics.views")], report.items.map((x) => [x.title, c.k(itemWord(x.kind)), num(x.views)])),
        },
        ...(funnel
          ? [
              {
                title: c.t("analytics.conversions"),
                text: [c.t("analytics.conversionsText"), report.checkoutValue.length > 0 && c.t("analytics.checkoutValue", { values: report.checkoutValue.map((v) => price(c, v.cents, v.currency)).join(", ") })].filter(Boolean).join("\n\n"),
                chart: bars(
                  c.t("analytics.conversions"),
                  report.funnel.map((s) => ({ key: s.step, label: s.step === "view" ? c.t("analytics.viewed") : c.k(s.step === "intent" ? funnel.intent : funnel.checkout), value: s.value, share: s.rate ?? 1 })),
                  (s) => (s.key === "view" ? num(s.value) : c.t("analytics.ofViews", { value: num(s.value), percent: rate(s.share) })),
                ),
              },
            ]
          : []),
        ...(app.appType === "lms"
          ? [
              {
                title: c.t("analytics.screenshots"),
                text: [c.t("analytics.screenshotsText"), report.screenshots.length ? null : c.t("analytics.noScreenshots")].filter(Boolean).join("\n\n"),
                table: table([c.t("analytics.lesson"), c.t("analytics.screenshotsCount")], report.screenshots.map((s) => [s.kind === "other" ? c.t("analytics.otherProtected") : s.title, num(s.count)])),
              },
            ]
          : []),
        { title: c.t("analytics.notifications"), text: c.t(anyPush ? "analytics.notificationsText" : "analytics.noNotifications") },
        { title: c.t("analytics.sentCaption"), table: table([c.t("analytics.notification"), c.t("analytics.sent"), c.t("analytics.phones"), c.t("analytics.opened"), c.t("analytics.openRate")], report.push.map((p) => [p.title, day(c, `${p.sentDay}T00:00:00Z`)!, num(p.pushed), num(p.opened), rate(p.rate)])) },
        { title: c.t("analytics.autoCaption"), table: table([c.t("analytics.autoKind"), c.t("analytics.autoPeople"), c.t("analytics.phones"), c.t("analytics.opened"), c.t("analytics.openRate")], report.auto.map((a) => [c.t(`campaigns.auto_${a.kind as AutoKind}`), num(a.people), num(a.pushed), num(a.opened), rate(a.rate)])) },
        { title: c.t("analytics.siteCaption"), table: table([c.t("analytics.fromSite"), c.t("analytics.opened")], report.pushFromSite.map((p) => [c.k(pushTypeWord(p.type)), num(p.opened)])) },
        {
          title: c.t("analytics.searches"),
          text: [c.t("analytics.searchesText", { count: MIN_SEARCH_COUNT }), report.searches.length ? null : c.t("analytics.noSearches")].filter(Boolean).join("\n\n"),
          table: table([c.t("analytics.search"), c.t("analytics.times")], report.searches.map((s) => [s.query, num(s.count)])),
        },
        { title: c.t("analytics.exportCsv"), facts: [fileLine(c.t("analytics.exportCsv"), csvName(range), "csv")] },
        {
          title: c.t("analytics.zone"),
          text: [filled(c.t(app.timeZone ? "analytics.zoneSummary" : "analytics.zoneSummaryCountry", { zone: zoneLabel(zone, c.now) })).replace(/ · [^·]*$/, ""), c.t("analytics.zoneHint")].join("\n\n"),
          actions: [{ id: "zone", label: c.t("analytics.saveZone"), fields: [field.select("zone", c.t("analytics.zone"), zones(c, zone), { required: true, hint: c.t("analytics.zoneHint") })], values: { zone } }],
        },
        {
          title: c.t("analytics.weeklyTitle"),
          text: c.t(app.weeklySummary !== false ? "analytics.weeklyOnText" : "analytics.weeklyOffText"),
          actions: [app.weeklySummary !== false ? { id: "weekly_off", label: c.t("analytics.weeklyTurnOff") } : { id: "weekly_on", label: c.t("analytics.weeklyTurnOn"), tone: "primary" }],
        },
        note([keeps, range.limited && kept.from ? c.t("analytics.keptLimited", { from: day(c, `${kept.from}T00:00:00Z`)! }) : null, c.t("analytics.installsNote")].filter(Boolean).join("\n\n")),
        { title: null, facts: [await guide(c, filled(c.t("analytics.guide")), "analytics")] },
      ],
    };
  },
  files: {
    csv: async (c) => {
      const { report, range } = await reportOf(c);
      const text = textOf(c);
      return csvFile(csvName(range), reportCsv(localizedReport(report, text), itemWord, csvWords(text)));
    },
  },
  acts: {
    zone: { action: saves(saveAnalyticsZoneAction) },
    weekly_on: { action: saves(setWeeklySummaryAction), data: (_c, _id, _v, data) => data.set("weekly", "on") },
    weekly_off: { action: saves(setWeeklySummaryAction), data: (_c, _id, _v, data) => data.set("weekly", "off") },
    link: {
      action: async (data, owner) => {
        const name = String(data.get("campaign") ?? "").trim().toLowerCase();
        return CAMPAIGN_NAME.test(name) ? { ok: true, values: { campaign: name } } : { errors: { campaign: owner.t("analytics.campaignNameInvalid") } };
      },
      shows: (c, made) => {
        const name = made?.values?.campaign ?? "";
        const { link, qr } = shareLinks(c.app, c.owner.deps.baseUrl, name);
        return [{ title: name, facts: [fact(c.t("analytics.appLink"), link, "link"), fact(c.t("analytics.qrLink"), qr, "link"), { label: c.t("analytics.downloadQr"), value: `qr-${name}.png`, to: { collection: "share-links", item: name } }] }];
      },
    },
  },
};
const csvName = (range: { from: string; to: string }) => `analytics-${range.from}-to-${range.to}.csv`;

/** The app's link with no campaign: no campaign can be named so. */
const PLAIN = "-";

/** 86.2 One link to share with its QR code to print; the links whose campaign brought people are in Analytics. */
const links: Collection = {
  id: "share-links",
  icon: "qr_code_2",
  group: "people",
  permission: "analytics",
  modern: true,
  listed: false,
  label: (c) => c.t("analytics.shareTitle"),
  detail: async (c, id) => {
    const campaign = id === PLAIN ? null : CAMPAIGN_NAME.test(id) ? id : undefined;
    if (campaign === undefined) return null;
    const { link, qr } = shareLinks(c.app, c.owner.deps.baseUrl, campaign);
    return {
      title: campaign ?? c.t("analytics.shareTitle"),
      link,
      sections: [note(c.t("analytics.shareText")), { title: null, facts: [fact(c.t("analytics.appLink"), link, "link"), fact(c.t("analytics.qrLink"), qr, "link"), fileLine(c.t("analytics.downloadQr"), `qr-${campaign ?? "app"}.png`, "qr")] }],
    };
  },
  files: {
    qr: async (c, id) => {
      const campaign = id === PLAIN ? null : id;
      if (campaign !== null && !CAMPAIGN_NAME.test(campaign)) return null;
      return { name: `qr-${campaign ?? "app"}.png`, type: "image/png", content: qrPng(encodeQr(shareLinks(c.app, c.owner.deps.baseUrl, campaign).qr)) };
    },
  },
};

export const STATS: readonly Collection[] = [analytics, links];
