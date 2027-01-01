import { textsOf, teamWith, walk, type Team } from "./admin-content-kit";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { analyticsArea } from "@/lib/staff/content/collections/analytics";
import { NOW } from "./helpers";
import { seedBusiness, type Business } from "./phase300-business-data";
import { addSampleVisits } from "./site-visit-samples";

/** 326 Admin › Analytics in Yallapp Business: the website's visits and the business, drawn by the phone. */

interface Answer {
  title: string;
  picks: { name: string; value: string; options: { value: string; label: string }[] }[];
  sections: Part[];
}
interface Part {
  title: string | null;
  text: string | null;
  facts: { label: string; value: string; file?: string; to?: To }[];
  lines: { title: string; detail: string | null; amount: string | null; to?: To }[];
  tiles?: { label: string; value: string; change?: string; detail?: string }[];
  chart?: { kind: string; labels: string[]; series: { name: string; values: number[]; texts?: string[] }[] };
  table?: { columns: { label: string }[]; rows: { cells: string[]; to?: To }[] };
}
interface To {
  collection: string;
  as: string;
  item: string | null;
  parent: string | null;
  picks: Record<string, string>;
  filter: string | null;
}

let team: Team;
let business: Business;
beforeEach(async () => {
  vi.useFakeTimers({ toFake: ["Date"], now: NOW });
  team = await teamWith("viewer", NOW);
  business = await seedBusiness(team.store, { alone: true });
  await addSampleVisits(team.store, { now: NOW, days: 65, aDay: 12 });
});
afterEach(() => void vi.useRealTimers());

const queryOf = (picks: Record<string, string>) => Object.fromEntries(Object.entries(picks).map(([name, value]) => [`pick.${name}`, value]));
const page = async (id: string, picks: Record<string, string> = {}): Promise<Answer> => team.item(id, "page", queryOf(picks));
const part = (answer: Answer, title: string) => answer.sections.find((s) => s.title === title)!;
const tile = (answer: Answer, label: string) => answer.sections.flatMap((s) => s.tiles ?? []).find((t) => t.label === label)!;
const cellsOf = (s: Part) => s.table!.rows.map((r) => r.cells);
const filesOf = async (id: string, picks: Record<string, string> = {}) => {
  const path = id === "analytics-live" ? `content/${id}/files/csv` : `content/${id}/items/page/files/csv`;
  const answer = await team.call("GET", path, { query: queryOf(picks) });
  expect(answer.status).toBe(200);
  return { name: answer.file!.name, text: answer.file!.content.toString("utf8") };
};
/** Every place a touch on the page goes. */
const placesOf = (value: unknown): To[] =>
  Array.isArray(value) ? value.flatMap(placesOf) : value && typeof value === "object" ? [...("to" in value && value.to ? [value.to as To] : []), ...Object.values(value).flatMap(placesOf)] : [];
async function follow(to: To) {
  const query = { ...queryOf(to.picks), ...(to.parent ? { parent: to.parent } : {}), ...(to.filter ? { filter: to.filter } : {}) };
  const path = to.as === "single" ? "/form" : to.as === "item" ? `/items/${encodeURIComponent(to.item!)}` : "";
  const answer = await team.call("GET", `content/${to.collection}${path}`, { query });
  expect(answer.status, `${JSON.stringify(to)}: ${JSON.stringify(answer.body).slice(0, 200)}`).toBe(200);
  return answer.body as Answer;
}

const PAGES = analyticsArea.collections.filter((c) => c.page).map((c) => c.id);

describe("326 the website's analytics on the phone", () => {
  it("has one entry in the menu, for every role, and its pages behind it", async () => {
    const { items } = await team.menu();
    expect(items.filter((i) => i.id.startsWith("analytics")).map((i) => i.id)).toEqual(["analytics"]);
    const home = await page("analytics");
    const there = new Set(placesOf(home).map((t) => t.collection));
    for (const id of Object.values(analyticsArea.pages)) if (id !== "analytics") expect(there, id).toContain(id);
  });

  it("shows the visitors of a period beside the ones before, and narrows to what is touched", async () => {
    const all = await page("analytics", { p: "7" });
    const { visitors, visits } = await team.store.siteTotals({ from: "2026-10-06", to: "2026-10-12" }, { area: "website" });
    expect(tile(all, "Visitors").value).toBe(visitors.toLocaleString("en-US"));
    expect(tile(all, "Visits")).toMatchObject({ value: visits.toLocaleString("en-US"), change: expect.stringMatching(/^[+-]?\d+% vs the 7 days before$/) });
    expect(part(all, "Visitors by day").chart).toMatchObject({ kind: "line", labels: expect.arrayContaining(["6 Oct", "12 Oct"]), series: [{ name: "This period" }, { name: "The period before" }] });
    expect(all.sections[0]!.text).toContain("6 Oct 2026 to 12 Oct 2026, compared with 29 Sept 2026 to 5 Oct 2026");

    const egypt = part(all, "Countries").table!.rows.find((r) => r.cells[0] === "Egypt")!;
    const only = await follow(egypt.to!);
    expect(only.picks.find((p) => p.name === "country")).toMatchObject({ value: "EG", options: [{ value: "" }, { value: "EG", label: "Egypt" }] });
    expect(tile(only, "Visitors").value).toBe(egypt.cells[1]);
    // The same on another page, and two filters come off together.
    const phones = await page("analytics-sources", { p: "7", country: "EG", device: "phone" });
    const clear = phones.sections.flatMap((s) => s.facts).find((f) => f.value === "Clear all")!;
    expect((await follow(clear.to!)).picks.map((p) => p.name)).toEqual(["p", "area"]);
  });

  it("takes two days, and starts again from what isn't one of its choices", async () => {
    const chosen = await page("analytics-visitors", { p: "custom", from: "2026-10-01", to: "2026-10-03" });
    expect(chosen.picks.map((p) => p.name)).toEqual(["p", "from", "to", "area"]);
    expect(chosen.sections[0]!.text).toContain("1 Oct 2026 to 3 Oct 2026");
    const wrong = await page("analytics-visitors", { p: "century", area: "moon", country: "Egypt", device: "fridge" });
    expect(wrong.picks.map((p) => [p.name, p.value])).toEqual([["p", "30"], ["area", "website"]]);
    expect((await page("analytics", { p: "today" })).sections.find((s) => s.title === "Visitors by hour")!.chart!.labels).toHaveLength(24);
  });

  it("gives a chart's numbers as a table of their own", async () => {
    const days = await page("analytics-visitors", { p: "7" });
    const each = await follow(part(days, "Each day").facts[0]!.to!);
    expect(each.title).toBe("Each day");
    expect(each.sections.flatMap((s) => s.table?.rows ?? [])).toHaveLength(7);
    const week = await follow(part(days, "The hours of the week").facts.find((f) => f.to)!.to!);
    expect(week.sections.filter((s) => s.chart).map((s) => s.title)).toEqual(["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]);
    expect((await team.call("GET", "content/analytics-numbers/items/analytics-sales.nothing")).status).toBe(404);
    expect((await team.call("GET", "content/analytics-numbers/items/clients.hours")).status).toBe(404);
  });

  it("reads the speed, the pages and the way to a payment", async () => {
    const speed = await page("analytics-speed");
    expect(textsOf(speed)).toEqual(expect.arrayContaining(["The page shows", "By device", "Page by page"]));
    const pages = await page("analytics-pages");
    expect(part(pages, "All pages").table!.columns.map((x) => x.label)).toEqual(["Page", "Views", "Share", "Visitors", "Time", "Read to", "Change"]);
    const funnel = await page("analytics-funnel");
    expect(part(funnel, "With an account").lines[0]).toMatchObject({ title: "Made an account", amount: "2" });
    expect(part(funnel, "On the website").lines.map((l) => l.title)).toEqual(["Visited the site", "Saw the prices", "Opened the sign-up form", "Made an account"]);
  });

  it("follows who is on the site now, and lists each visit with its pages", async () => {
    const list = await team.list("analytics-live", { "pick.p": "7" });
    expect(list.total).toBe((await team.store.siteTotals({ from: "2026-10-06", to: "2026-10-12" }, { area: "website" })).visits);
    expect(list.items).toHaveLength(30);
    expect((await team.list("analytics-live", { "pick.p": "7", page: "2" })).items[0].id).not.toBe(list.items[0].id);
    const visit = (await team.item("analytics-live", list.items[0].id)) as Answer;
    expect(part(visit, "Its pages and clicks, in order").lines.length).toBeGreaterThan(0);
    expect((await team.call("GET", "content/analytics-live/items/none~2026-10-10~website")).status).toBe(404);
    expect((await team.call("GET", "content/analytics-live/items/none")).status).toBe(404);

    const [one] = await team.store.listSiteVisits({ days: { from: "2026-10-12", to: "2026-10-12" }, filter: { area: "website" }, limit: 1 });
    await team.store.addSiteHits(one!.id, [{ ...(await team.store.listSiteHits([one!.id]))[0]!, id: "now", at: NOW, path: "/pricing" }]);
    const now = (await team.list("analytics-live")).head as Part[];
    expect(now.flatMap((s) => s.tiles ?? []).find((t) => t.label === "On the site now")!.value).not.toBe("0");
    expect((await follow(now.find((s) => s.title === "On the site now")!.lines[0]!.to!)).title).toBeTruthy();
  });
});

describe("326 the business's analytics on the phone", () => {
  it("counts the sales in each currency, with what each choice is made of", async () => {
    const sales = await page("analytics-sales");
    expect(tile(sales, "Money taken, USD").value).toBe("$30");
    expect(sales.picks.find((p) => p.name === "cur")).toMatchObject({ value: "USD", options: [{ value: "USD" }, { value: "EGP" }] });
    expect(cellsOf(part(sales, "New, renewed or changed"))[0]).toEqual(["Plan renewed on its own", "$30", "100%", "1", "$30"]);
    expect(part(sales, "Biggest clients").table!.rows[0]).toMatchObject({ cells: ["Nile Shop", "$30", "100%", "1", "$60"], to: { collection: "clients", item: business.nile.id } });
    // Random IDs can have any digits in them.
    expect(textsOf(sales).join(" ").replace(/[0-9a-f]{8}-[0-9a-f-]{27}/g, "")).not.toMatch(/777|NaN|undefined/);
    const pounds = await page("analytics-sales", { cur: "EGP" });
    expect(pounds.picks.find((p) => p.name === "cur")!.value).toBe("EGP");
    expect(part(pounds, "By how it was paid").table!.rows[0]!.cells[0]).toBe("Bank transfer");
    const byDay = await follow(part(pounds, "Money by day").facts[0]!.to!);
    expect(byDay.sections.flatMap((s) => s.table?.rows ?? []).at(-1)!.cells[0]).toBe("Total");
    const left = await follow(part(sales, "Checkouts started and not finished").facts[0]!.to!);
    expect(left.sections.flatMap((s) => s.table?.rows ?? [])[0]!.cells).toEqual(["Rosa", "Starter plan", "$19", expect.any(String), "Left"]);
  });

  it("shows the clients, their apps, the apps' users, the market and the emails", async () => {
    const clients = await page("analytics-clients");
    expect(tile(clients, "New accounts").value).toBe("2");
    expect(textsOf(clients)).toEqual(expect.arrayContaining(["october", "Egypt", "Plan running, paid for · Paid at least once", "Delta Agency"]));
    const apps = await page("analytics-apps");
    expect(tile(apps, "Builds that worked").value).toBe("50%");
    expect(textsOf(apps)).toEqual(expect.arrayContaining(["No Apple certificate or profile", "20 minutes", "WordPress site"]));
    const users = await page("analytics-app-users");
    expect(tile(users, "App opens").value).toBe("229");
    expect(part(users, "Busiest apps").table!.rows[0]!.cells[0]).toBe("Nile Shop · Nile Shop");
    const market = await page("analytics-market");
    expect(tile(market, "Our part").value).toBe("$6");
    expect(part(market, "Designers").table!.rows[0]!.cells[0]).toBe("Studio Delta");
    const emails = await page("analytics-emails");
    expect(part(emails, "Each campaign").table!.rows[0]!.cells.slice(0, 5)).toEqual(["October news", "Sent", expect.any(String), "4", "3"]);
  });

  it("gives the website's own file of each page, for the same days", async () => {
    const sales = await filesOf("analytics-sales", { p: "30", cur: "USD" });
    expect(sales.name).toBe("yallapp-analytics-sales-2026-09-13-to-2026-10-12.csv");
    expect(sales.text.split("\r\n")).toContain("Plan renewed on its own,30.00,USD,1");
    for (const id of [...PAGES, "analytics-live"]) expect((await filesOf(id, { p: "7" })).text, id).toContain("From,2026-10-06");
    expect((await filesOf("analytics", { p: "7", country: "EG" })).text).toContain("Country,Egypt");
  });

  it("opens every place a touch goes, in each of its pages", async () => {
    const seen = new Set<string>();
    for (const id of [...PAGES, "analytics-live"]) {
      const answer = id === "analytics-live" ? await team.list(id) : await page(id);
      // A few of a long list say as much as all of it.
      const some = new Map<string, number>();
      for (const to of placesOf(answer)) {
        const key = JSON.stringify(to);
        const kind = `${to.collection} ${Object.keys(to.picks).join()}`;
        if (seen.has(key) || (to.collection !== "analytics-numbers" && (some.get(kind) ?? 0) >= 2)) continue;
        seen.add(key);
        some.set(kind, (some.get(kind) ?? 0) + 1);
        await follow(to);
      }
    }
  }, 60_000);

  it("says so when there is nothing, and draws a long period by month", async () => {
    for (const id of PAGES) expect(textsOf(await page(id, { p: "365" })).join(" "), id).not.toMatch(/NaN|undefined|Infinity|\[object/);
    expect((await page("analytics-clients", { p: "365" })).sections.find((s) => s.title === "New accounts by month")!.chart!.kind).toBe("columns");
    team = await teamWith("viewer", NOW);
    for (const id of PAGES) expect(textsOf(await page(id)).join(" "), id).not.toMatch(/NaN|undefined|Infinity|\[object/);
    expect(textsOf(await page("analytics-sales")).join(" ")).toContain("No payments in these days or the ones before.");
    expect((await team.list("analytics-live")).empty).toBe("No visit in this period.");
  });

  it("opens in three languages", async () => {
    const names = [/^Yallapp/, /^(iOS|Android|Telegram|WhatsApp|Starter|Growth|Pro)$/, /^[A-Z]{3}( \(\d+\))?$/];
    await walk(team, ["analytics", "analytics-live"], { names });
    const numbers = new Set<string>();
    for (const id of PAGES) for (const to of placesOf(await page(id))) if (to.collection === "analytics-numbers") numbers.add(to.item!);
    await walk(team, ["analytics-numbers"], { names, items: { "analytics-numbers": [...numbers] } });
    await walk(team, PAGES.slice(1), { names, items: Object.fromEntries(PAGES.map((id) => [id, ["page"]])) });
  }, 60_000);
});
