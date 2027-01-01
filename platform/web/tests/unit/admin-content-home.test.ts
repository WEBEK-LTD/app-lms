import { textsOf, teamWith, walk, type Team } from "./admin-content-kit";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { recordAudit } from "@/lib/admin/audit";
import { AUDIT_ACTIONS, AUDIT_TARGETS } from "@/lib/admin/audit-actions";
import { raiseAlert } from "@/lib/watch/alerts";
import { recordJobRun } from "@/lib/watch/runs";
import { days, NOW } from "./helpers";
import { buildOf, seedBusiness, type Business } from "./phase300-business-data";

/** 326 Admin › Overview, Product, Watching and the Audit log in Yallapp Business. */

interface To {
  collection: string;
  as: string;
  item: string | null;
  parent: string | null;
  picks: Record<string, string>;
  filter: string | null;
}
interface Part {
  title: string | null;
  text: string | null;
  facts: { label: string; value: string; to?: To }[];
  lines: { title: string; detail: string | null; amount: string | null; status?: { label: string; tone: string }; to?: To }[];
  tiles?: { label: string; value: string; change?: string; detail?: string; to?: To }[];
  chart?: { kind: string; labels: string[]; series: { name: string; values: number[]; texts?: string[] }[] };
  table?: { columns: { label: string }[]; rows: { cells: string[] }[] };
}

let team: Team;
let business: Business;
const start = async (role: Parameters<typeof teamWith>[0] = "owner") => {
  team = await teamWith(role, NOW);
  business = await seedBusiness(team.store, { alone: true });
};
beforeEach(async () => {
  vi.useFakeTimers({ toFake: ["Date"], now: NOW });
  vi.stubGlobal("fetch", async () => new Response("Yallapp media gate 3", { status: 200 }));
  await start();
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

const part = (answer: { sections: Part[] }, title: string | RegExp) => answer.sections.find((s) => (typeof title === "string" ? s.title === title : title.test(s.title ?? "")))!;
const tile = (answer: { sections: Part[] }, label: string) => answer.sections.flatMap((s) => s.tiles ?? []).find((t) => t.label === label)!;
const placesOf = (value: unknown): To[] =>
  Array.isArray(value) ? value.flatMap(placesOf) : value && typeof value === "object" ? [...("to" in value && value.to ? [value.to as To] : []), ...Object.values(value).flatMap(placesOf)] : [];
async function follow(to: To) {
  const query = { ...Object.fromEntries(Object.entries(to.picks).map(([name, value]) => [`pick.${name}`, value])), ...(to.parent ? { parent: to.parent } : {}), ...(to.filter ? { filter: to.filter } : {}) };
  const path = to.as === "single" ? "/form" : to.as === "item" ? `/items/${encodeURIComponent(to.item!)}` : "";
  const answer = await team.call("GET", `content/${to.collection}${path}`, { query });
  expect(answer.status, `${JSON.stringify(to)}: ${JSON.stringify(answer.body).slice(0, 200)}`).toBe(200);
  return answer.body;
}
const alert = (over: Partial<Parameters<typeof raiseAlert>[1]> = {}) => raiseAlert(team.store, { kind: "build_stalled", key: "build_stalled:1", title: "Build Nile Shop #4 stopped", detail: "It has been waiting with no report.", link: "/admin/builds", ...over }, days(-1));
const logged = (over: Partial<Parameters<typeof recordAudit>[0]> = {}, at = days(-1)) =>
  recordAudit({ actor: { id: team.user.id, email: "mona@example.com" }, action: "client.suspend", target: { type: "client", id: business.nile.id }, clientId: business.nile.id, summary: "Suspended Nile Shop", before: { status: "active" }, after: { status: "suspended", reasons: ["unpaid"] }, ...over }, { store: team.store, now: at });

describe("326 the Overview on the phone", () => {
  it("shows what waits, the business's numbers and the platform's health", async () => {
    await alert();
    await logged();
    await recordJobRun(team.store, "daily", () => days(-3), async () => ({ done: 1 }));
    await recordJobRun(team.store, "frequent", () => new Date(NOW.getTime() - 60_000), async () => ({}));
    const page = await team.item("overview");
    expect(page.subtitle).toBe("Monday, 12 Oct 2026\nGood afternoon, Mona. Counted from the data now; amounts are per currency, nothing is converted.");
    // Two accounts pay or ended, Rosa and the agency never had a plan; the demo account is in none.
    expect(tile(page, "Active clients")).toMatchObject({ value: "2", detail: expect.stringContaining("4 accounts") });
    expect(part(page, /^Needs attention: \d+$/).lines).toEqual(expect.arrayContaining([expect.objectContaining({ title: "Open alerts", amount: "1" }), expect.objectContaining({ title: "Failed builds this week", amount: "1" }), expect.objectContaining({ title: "Clients waiting for activation", amount: "2" })]));
    const revenue = part(page, "Revenue");
    expect(revenue.tiles!.map((t) => [t.label, t.value])).toEqual(expect.arrayContaining([["Last 12 months, USD", expect.stringMatching(/^\$/)], ["Last 12 months, EGP", expect.stringContaining("5,000")]]));
    expect(revenue.chart).toMatchObject({ kind: "columns", series: [{ name: "Plans" }, { name: "Commission on shop sales" }] });
    expect(revenue.chart!.labels).toHaveLength(12);
    const months = await follow(revenue.facts.find((f) => f.label === "Every month, every currency")!.to!);
    expect(months.sections[0].table.rows).toHaveLength(12);
    expect(months.sections[0].table.columns).toHaveLength(5);
    // Lale's plan ends in ten days.
    expect(part(page, "Renewals").lines).toEqual([expect.objectContaining({ title: "Thu, 22 Oct", detail: "Lale Studio" })]);
    expect(part(page, "Renewals").chart!.labels).toHaveLength(14);
    expect(part(page, "Builds in the last 7 days").tiles!.map((t) => t.label)).toEqual(["Queued", "Building", "Failed", "Ready", "Success rate"]);
    expect(part(page, "Latest changes").lines[0]).toMatchObject({ title: "Client suspended", detail: expect.stringContaining("Suspended Nile Shop\nmona@example.com"), to: { collection: "audit" } });
    const health = part(page, "Platform health").lines;
    expect(health[0]).toMatchObject({ title: "Build Nile Shop #4 stopped", to: { collection: "watching" } });
    expect(health.find((l) => l.title === "Daily job")!.status).toEqual({ label: "Late", tone: "bad" });
    expect(health.find((l) => l.title.startsWith("Frequent job"))!.status!.tone).toBe("good");
    expect(tile(page, "Yallapp Studio projects").value).toBe("1");
    expect(part(page, "Apps by type").chart!.labels).toEqual(expect.arrayContaining(["Store", "Academy"]));
    expect(textsOf(page).join(" ")).not.toMatch(/NaN|undefined/);
  });

  it("opens every place a touch goes", async () => {
    await alert();
    await logged();
    const places = new Map(placesOf([await team.item("overview"), (await team.item("overview")).children]).map((to) => [JSON.stringify(to), to]));
    for (const to of places.values()) await follow(to);
    expect([...places.values()].map((to) => to.collection)).toEqual(expect.arrayContaining(["audit", "watching"]));
  });

  it("says so when there is nothing yet", async () => {
    team = await teamWith("viewer", NOW);
    const page = await team.item("overview");
    expect(textsOf(page)).toEqual(expect.arrayContaining(["Nothing is waiting for the team.", "No plan payments or commission in the last 12 months.", "No apps yet.", "No changes recorded yet."]));
  });
});

describe("326 Product on the phone", () => {
  it("counts each month's sign-ups, the builds and the plans kept", async () => {
    await team.store.createBuild(buildOf(business.nile.app, { createdAt: days(-40), startedAt: days(-40), finishedAt: days(-40) }));
    const page = await team.item("product");
    const months = part(page, "From sign-up to paid").table!;
    expect(months.columns.map((x) => x.label)).toEqual(["Signed up", "Sign-ups", "Setup done", "First build", "A build worked", "Live in a store", "Paid", "Renewed"]);
    expect(months.rows.map((r) => r.cells[0])).toHaveLength(12);
    expect(months.rows[1]!.cells.slice(0, 2)).toEqual(["Sept 2026", "1"]);
    expect(tile(page, "To the first payment")).toMatchObject({ value: "4 days", detail: "1 client" });
    expect(part(page, "Where sign-ups come from").table!.rows).toContainEqual(expect.objectContaining({ cells: ["instagram", "1", "1 (100%)"] }));
    expect(part(page, "Builds").table!.rows[0]!.cells).toEqual(["Oct 2026", "2", "1 (50%)", "20 min", "2 worked, 0 failed", "1 worked, 1 failed", "iOS build (1)"]);
    expect(part(page, "Clients with a plan running").table!.rows.length).toBeGreaterThan(0);
  });
});

describe("326 Watching on the phone", () => {
  it("lists the alerts, opens where each is looked at, and closes one", async () => {
    await alert();
    await alert();
    await team.store.raiseTeamAlert({ kind: "job_missing", key: "job_missing:daily", title: "Daily job hasn't run", detail: "Its last good run was 2026-10-09 06:10 UTC.", link: "/admin/watching" }, NOW);
    expect((await team.menu()).items.find((i) => i.id === "watching")).toMatchObject({ count: 2 });
    const list = await team.list("watching");
    expect(list.items.map((i: { title: string }) => i.title)).toEqual(expect.arrayContaining(["Build Nile Shop #4 stopped", "Daily job hasn't run"]));
    const one = list.items.find((i: { title: string }) => i.title.startsWith("Build"));
    expect(one).toMatchObject({ waiting: true, status: { label: "Open", tone: "bad" }, meta: expect.arrayContaining(["Seen 2 times"]) });
    expect((await team.item("watching", one.id)).actions).toMatchObject([{ id: "done", label: "Done" }]);

    const closed = await team.act("watching", "done", { id: one.id });
    expect(closed.body.item).toMatchObject({ status: { label: "Closed" }, actions: [] });
    expect(textsOf(closed.body.shows)).toContain("Closed. It opens again if the problem comes back.");
    expect(await team.store.listTeamAlerts({ open: true, limit: 10 })).toHaveLength(1);
    expect((await team.store.listAuditEntries({ offset: 0, limit: 1 })).items[0]).toMatchObject({ action: "alert.resolve", actorEmail: "boss@yallapp.test" });
    expect((await team.act("watching", "done", { id: one.id })).status).toBe(404);
    expect((await team.list("watching", { filter: "closed" })).items).toHaveLength(1);
  });

  it("is read by who can't close an alert", async () => {
    await start("viewer");
    await alert();
    expect((await team.menu()).items.find((i) => i.id === "watching")).toMatchObject({ read_only: true });
    const [one] = (await team.list("watching")).items;
    expect((await team.item("watching", one.id)).actions).toEqual([]);
    expect((await team.act("watching", "done", { id: one.id })).status).toBe(403);
    expect(await team.store.listTeamAlerts({ open: true, limit: 10 })).toHaveLength(1);
  });

  it("checks the platform's health, and shows the jobs' runs", async () => {
    await recordJobRun(team.store, "daily", () => days(-1), async () => ({}));
    await recordJobRun(team.store, "frequent", () => NOW, async () => Promise.reject(new Error("no answer"))).catch(() => undefined);
    const health = await team.item("watching-health");
    expect(health.sections[0].lines.find((l: { title: string }) => l.title === "Database")).toMatchObject({ detail: "Answers.", status: { label: "Fine" } });
    expect(health.status.tone).toBe("bad");
    const runs = (await team.item("watching-runs")).sections[0].table.rows as { cells: string[] }[];
    expect(runs.map((r) => r.cells.at(-1))).toEqual(["Failed: no answer", "Done"]);
    team.speak("ar");
    const said = (await team.item("watching-health")).sections[0].lines as { title: string; detail: string }[];
    for (const line of said) expect(`${line.title} ${line.detail}`, line.detail).toMatch(/[\u0600-\u06ff].*[\u0600-\u06ff]/);
  });
});

describe("326 the Audit log on the phone", () => {
  it("is searched, narrowed, and read entry by entry", async () => {
    await logged();
    await logged({ action: "coupon.create", target: { type: "coupon", id: "c-1" }, clientId: null, summary: "Created WELCOME20", before: undefined, after: undefined, actor: { id: team.user.id, email: "deniz@example.com" } }, days(-5));
    const list = await team.list("audit");
    expect(list.items.map((i: { title: string }) => i.title)).toEqual(["Client suspended", "Coupon created"]);
    expect((await team.list("audit", { q: "deniz" })).items).toHaveLength(1);
    expect((await team.list("audit", { q: "c-1" })).items).toMatchObject([{ title: "Coupon created" }]);
    expect((await team.list("audit", { "pick.action": "client.suspend" })).total).toBe(1);
    expect((await team.list("audit", { "pick.target": "coupon" })).total).toBe(1);
    expect((await team.list("audit", { "pick.from": "2026-10-11", "pick.to": "2026-10-11" })).items).toMatchObject([{ title: "Client suspended" }]);
    expect(list.picks.find((p: { name: string }) => p.name === "action").options).toHaveLength(Object.keys(AUDIT_ACTIONS).length + 1);
    expect(list.picks.find((p: { name: string }) => p.name === "target").options).toHaveLength(Object.keys(AUDIT_TARGETS).length + 1);

    const entry = await team.item("audit", list.items[0].id);
    expect(part(entry, "Changed fields").table!.rows.map((r) => r.cells)).toEqual([["status", "active", "suspended"], ["reasons", "—", '["unpaid"]']]);
    const again = part(entry, "In the log").facts;
    const client = await follow(again.find((f) => f.label === "The same client")!.to!);
    expect(client.total).toBe(1);
    expect(client.picks[0]).toMatchObject({ name: "client", options: [{ value: "" }, { label: "Nile Shop" }] });
    expect((await follow(again.find((f) => f.label === "The same target")!.to!)).total).toBe(1);
    expect((await team.call("GET", "content/audit/items/99.1")).status).toBe(404);
    expect((await team.call("GET", "content/audit/items/nothing")).status).toBe(404);
  });
});

describe("326 in three languages", () => {
  it("opens all of it", async () => {
    await alert();
    await logged();
    await recordJobRun(team.store, "daily", () => days(-1), async () => ({}));
    await walk(team, ["overview", "overview-revenue", "product", "watching", "watching-health", "watching-runs", "audit"], {
      names: [/^(Android|iOS)$/],
      items: { "overview-revenue": ["page"], "watching-health": ["page"], "watching-runs": ["page"] },
    });
  });
});
