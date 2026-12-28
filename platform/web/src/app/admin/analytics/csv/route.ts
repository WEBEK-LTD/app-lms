import type { CsvTable } from "@/lib/admin/business/common";
import { requireAdmin } from "@/lib/auth/session";
import { getStore } from "@/lib/data";
import { demoClientId } from "@/lib/demo/apps";
import { FILTER_LABEL, type FilterParam } from "@/lib/site-analytics/filters";
import { accountSteps, journeysBySource, signUpsIn } from "@/lib/site-analytics/journey";
import { periodFrom } from "@/lib/site-analytics/period";
import { byDay, byHour, clickName, countryName, filterName, filterOf, filterValues, hourName, nameOf, speedOf, WEEKDAYS } from "@/lib/site-analytics/report";
import { CHANNEL_NAMES, type SpeedRow, type VisitGroup, type VisitKey } from "@/lib/site-analytics/types";
import { csvAnswer } from "../business";

/**
 * 300 GET /admin/analytics/csv?kind=…: every table of one of the website's
 * pages, for the same days and filters, with all its rows.
 */
export const dynamic = "force-dynamic";

const TITLES = { days: "Visitors by day", visits: "Every visit", hours: "Days and hours", places: "Countries and cities", sources: "Sources and campaigns", pages: "Pages", devices: "Devices", speed: "Speed", funnel: "From visit to payment" } as const;
type Kind = keyof typeof TITLES;

const GROUP_HEAD = ["Visitors", "Visits", "Pages", "Seconds", "Left after one page", "Accounts", "Clicks"];
const groupRow = (g: Omit<VisitGroup, "key" | "key2">) => [g.visitors, g.visits, g.views, g.seconds, g.bounces, g.signUps, g.clicks];
/** Visits one by one: the latest of the period. */
const MOST_VISITS = 10_000;

export async function GET(request: Request): Promise<Response> {
  await requireAdmin("view");
  const params = Object.fromEntries(new URL(request.url).searchParams);
  const kind: Kind = params.kind && Object.hasOwn(TITLES, params.kind) ? (params.kind as Kind) : "days";
  const store = await getStore();
  const period = periodFrom(params, new Date());
  const filters = filterValues(params);
  const filter = filterOf(filters);
  const group = async (title: string, name: string, key: VisitKey): Promise<CsvTable> => ({
    title,
    head: [name, ...GROUP_HEAD],
    rows: (await store.siteGroups(period, [key], filter, { limit: 5000 })).map((g) => [nameOf(key, g.key), ...groupRow(g)]),
  });
  const pair = async (title: string, names: [string, string], keys: [VisitKey, VisitKey]): Promise<CsvTable> => ({
    title,
    head: [...names, ...GROUP_HEAD],
    rows: (await store.siteGroups(period, keys, filter, { limit: 5000 })).filter((g) => g.key !== null).map((g) => [nameOf(keys[0], g.key), nameOf(keys[1], g.key2), ...groupRow(g)]),
  });

  const tables: CsvTable[] = [];
  const narrowed = Object.entries(filters) as [FilterParam, string][];
  if (narrowed.length) tables.push({ title: "Narrowed to", head: ["Filter", "Value"], rows: narrowed.map(([name, value]) => [FILTER_LABEL[name], filterName(name, value)]) });

  if (kind === "days" || kind === "hours") tables.push({ title: "By day", head: ["Day", ...GROUP_HEAD], rows: (await byDay(store, period, filter)).map((d) => [d.day, ...groupRow(d)]) });
  if (kind === "hours") {
    const { hours, cells } = await byHour(store, period, filter);
    tables.push({ title: "By hour", head: ["Hour", "Visitors"], rows: hours.map((n, h) => [hourName(h), n]) });
    const at = new Map(cells.map((c) => [c.weekday * 24 + c.hour, c.visitors]));
    tables.push({ title: "The hours of the week", head: ["Weekday", ...hours.map((_, h) => hourName(h))], rows: WEEKDAYS.map((w, d) => [w, ...hours.map((_, h) => at.get(d * 24 + h) ?? 0)]) });
  }
  if (kind === "visits") {
    const visits = await store.listSiteVisits({ days: period, filter, limit: MOST_VISITS });
    tables.push({
      title: "Every visit",
      head: ["Began (UTC)", "Last page (UTC)", "Day", "Hour", "Country", "Region", "City", "Channel", "Source", "Medium", "Campaign", "Ad", "Words", "Website", "Device", "System", "Browser", "Language", "Screen", "First page", "Last page", "Pages", "Seconds", "Clicks", "Made an account", "Signed in"],
      rows: visits.map((v) => [v.startedAt.toISOString(), v.lastAt.toISOString(), v.day, hourName(v.hour), countryName(v.country), v.region, v.city, CHANNEL_NAMES[v.channel], v.source, v.medium, v.campaign, v.content, v.term, v.referrer, v.device, v.os, v.browser, v.language, v.screen, v.entryPath, v.exitPath, v.views, v.seconds, v.clicks, v.signedUp ? "yes" : "no", v.signedIn ? "yes" : "no"]),
    });
  }
  if (kind === "places") tables.push(await group("Countries", "Country", "country"), await pair("Cities", ["City", "Country"], ["city", "country"]), await group("Browser's language", "Language", "language"));
  if (kind === "sources") {
    tables.push(await group("Channels", "Channel", "channel"), await pair("Sources", ["Source", "Channel"], ["source", "channel"]), await pair("Campaigns", ["Campaign", "Source"], ["campaign", "source"]), await pair("Ads and links", ["Ad or link", "Campaign"], ["content", "campaign"]));
    tables.push(await group("Search words of the ads", "Words", "term"), await group("Kind of link", "Medium", "medium"), await group("Websites with a link to us", "Website", "referrer"), await group("First page", "Page", "entryPath"));
  }
  if (kind === "pages") {
    const pages = await store.siteTopPages(period, filter, 5000);
    tables.push({ title: "All pages", head: ["Page", "Views", "Visitors", "Seconds", "Read to %", "Not found"], rows: pages.map((p) => [p.path, p.views, p.visitors, p.seconds, Math.round(p.scroll), p.missing]) });
    tables.push(await group("First page", "Page", "entryPath"), await group("Last page", "Page", "exitPath"));
    tables.push({ title: "Clicks by target", head: ["On", "To", "Clicks", "Visitors"], rows: (await store.siteClicks(period, filter, "target")).map((c) => [clickName(c.name), c.target, c.clicks, c.visitors]) });
    tables.push({ title: "Clicks by page", head: ["On", "Page", "Clicks", "Visitors"], rows: (await store.siteClicks(period, filter, "path")).map((c) => [clickName(c.name), c.path, c.clicks, c.visitors]) });
  }
  if (kind === "devices") tables.push(await group("Devices", "Device", "device"), await group("Systems", "System", "os"), await group("Browsers", "Browser", "browser"), await group("Screen's width", "Width", "screen"), await group("With an account or without", "Visitor", "signedIn"));
  if (kind === "speed") {
    const rows = await store.siteSpeed(period, filter, 20_000);
    const by = new Map<string, SpeedRow[]>();
    for (const r of rows) by.set(r.path, [...(by.get(r.path) ?? []), r]);
    tables.push({ title: "Speed by page (three views in four are under it; milliseconds, CLS in thousandths)", head: ["Page", "Views measured", "LCP", "INP", "CLS", "TTFB"], rows: [...by].map(([path, list]) => ({ path, ...speedOf(list) })).sort((a, b) => b.views - a.views).map((p) => [p.path, p.views, p.lcp, p.inp, p.cls, p.ttfb]) });
  }
  if (kind === "funnel") {
    const signUps = signUpsIn(await store.listMilestones({}), period, await demoClientId(store));
    const totals = await store.siteTotals(period, { ...filter, path: undefined });
    tables.push({ title: "On the website", head: ["Step", "Visitors"], rows: [["Visited the site", totals.visitors], ["Saw the prices", (await store.siteTotals(period, { ...filter, path: "/pricing" })).visitors], ["Opened the sign-up form", (await store.siteTotals(period, { ...filter, path: "/sign-up" })).visitors], ["Made an account", totals.signUps]] });
    tables.push({ title: "With an account", head: ["Step", "Clients", "Median days from the account"], rows: accountSteps(signUps).map((s) => [s.label, s.count, s.days]) });
    const head = ["Accounts", "Set up", "In a store", "Paid"];
    tables.push({ title: "By source", head: ["Source", ...head], rows: journeysBySource(signUps).map((r) => [r.source, r.signUps, r.setUp, r.live, r.paid]) });
    tables.push({ title: "By campaign", head: ["Campaign", ...head], rows: journeysBySource(signUps, (s) => s.campaign).map((r) => [r.source, r.signUps, r.setUp, r.live, r.paid]) });
  }
  return csvAnswer(kind === "days" ? "visitors" : kind, TITLES[kind], period, tables);
}
