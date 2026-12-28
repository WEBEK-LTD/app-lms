import { createElement, type ReactElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryStore } from "@/lib/data/memory";
import { clearPlatformSettingsCache } from "@/lib/settings/platform";
import type { TeamPermission } from "@/lib/team/permissions";
import { NOW } from "./helpers";
import { seedBusiness } from "./phase300-business-data";

/** 300 Admin › Analytics, the business: every page drawn with a small Yallapp's data and with none, its CSV, and who may open them. */
const state = vi.hoisted(() => ({ store: null as unknown as MemoryStore, asked: [] as string[], refuse: false }));

vi.mock("@/lib/data", () => ({ getStore: async () => state.store }));
vi.mock("next/navigation", () => ({
  redirect: (url: string) => {
    throw new Error(`REDIRECT:${url}`);
  },
  usePathname: () => "/admin/analytics/sales",
  useSearchParams: () => new URLSearchParams(),
  useRouter: () => ({ push: () => undefined, replace: () => undefined, refresh: () => undefined }),
}));
vi.mock("@/lib/auth/session", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/auth/session")>()),
  requireAdmin: async (permission: TeamPermission) => {
    state.asked.push(permission);
    if (state.refuse) throw new Error("REFUSED");
    return { id: "admin-1", email: "deniz@yallapp.test", name: "Deniz", role: "admin" };
  },
}));

type PageModule = { default: (props: { params: Promise<Record<string, never>>; searchParams: Promise<Record<string, string>> }) => Promise<ReactElement> };
type RouteModule = { GET: (request: Request) => Promise<Response> };
const PAGES: { name: string; page: () => Promise<unknown>; csv: () => Promise<unknown>; shows: string[]; empty: string[]; rows: string[] }[] = [
  {
    name: "sales",
    page: () => import("@/app/admin/analytics/sales/page"),
    csv: () => import("@/app/admin/analytics/sales/csv/route"),
    shows: ["$30", "Monthly recurring revenue, now", "Nile Shop", "instagram", "never added", "Rosa"],
    empty: ["No payments in these days or the ones before.", "No client opened a payment page in these days.", "No coupon was used in these days."],
    rows: ["USD,30.00,1,30.00,1,30.00,1", "Plan renewed on its own,30.00,USD,1"],
  },
  {
    name: "clients",
    page: () => import("@/app/admin/analytics/clients/page"),
    csv: () => import("@/app/admin/analytics/clients/csv/route"),
    shows: ["october", "Egypt", "Plan running, paid for", "Delta Agency", "Days to each step"],
    empty: ["Nobody signed up in these days.", "There are no agencies yet.", "It takes two daily snapshots to compare."],
    rows: ["New accounts,2,1", "instagram,1,1,1"],
  },
  {
    name: "apps",
    page: () => import("@/app/admin/analytics/apps/page"),
    csv: () => import("@/app/admin/analytics/apps/csv/route"),
    shows: ["WordPress site", "50%", "20 minutes", "No Apple certificate or profile", "Yallapp Studio"],
    empty: ["There are no apps yet.", "Nothing was built in these days.", "Our team isn&#x27;t publishing any app yet."],
    rows: ["New apps,2,1", "Worked,1,1", "Google Play,0,0,0,0,1,0"],
  },
  {
    name: "app-users",
    page: () => import("@/app/admin/analytics/app-users/page"),
    csv: () => import("@/app/admin/analytics/app-users/csv/route"),
    shows: ["229", "92.5%", "Lale Academy", "Cart left", "An app counts phones, not people"],
    empty: ["Nobody opened an app in these days.", "No run was counted in these days.", "Nothing was counted in these days."],
    rows: ["App opens,229,6", "Nile Shop,Nile Shop,220,16,3,100,91"],
  },
  {
    name: "market",
    page: () => import("@/app/admin/analytics/market/page"),
    csv: () => import("@/app/admin/analytics/market/csv/route"),
    shows: ["Rose Atelier", "$24", "$6", "Studio Delta", "Nour Academy"],
    empty: ["Nobody got a template yet.", "There are no reviews yet.", "No template was sold in these days or the ones before."],
    rows: ["Templates people got,2,0", '"Our part, USD",6.00,0.00'],
  },
  {
    name: "emails",
    page: () => import("@/app/admin/analytics/emails/page"),
    csv: () => import("@/app/admin/analytics/emails/csv/route"),
    shows: ["October news", "66.7%", "Plan ends in 7 days", "leave no record"],
    empty: ["No campaign started in these days or the ones before.", "No notice was emailed in these days.", "There are none."],
    rows: ["Email campaigns,3,0", "Total,4,0"],
  },
];

const draw = async (page: () => Promise<unknown>, params: Record<string, string> = {}) => renderToStaticMarkup(await ((await page()) as PageModule).default({ params: Promise.resolve({}), searchParams: Promise.resolve(params) }));

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"], now: NOW });
  state.store = new MemoryStore();
  state.asked = [];
  state.refuse = false;
  clearPlatformSettingsCache();
});
afterEach(() => {
  vi.useRealTimers();
});

describe.each(PAGES)("300 Admin › Analytics › $name", ({ name, page, csv, shows, empty, rows }) => {
  it("shows the numbers, with every chart's in a table, and the demo account in none", async () => {
    await seedBusiness(state.store, { alone: true });
    const html = await draw(page);
    expect(state.asked).toEqual(["view"]);
    for (const text of shows) expect(html).toContain(text);
    expect(html).toContain(`/admin/analytics/${name}/csv`);
    expect(html).toContain("See the numbers in a table");
    // $777 is what the demo account paid.
    expect(html).not.toMatch(/NaN|undefined|Infinity|\[object|Yallapp Demo|\$777/);
  });

  it("says so when there is nothing, without a number made up", async () => {
    const html = await draw(page);
    for (const text of empty) expect(html).toContain(text);
    expect(html).not.toMatch(/NaN|undefined|Infinity|\[object/);
  });

  it("draws every period, short and long", async () => {
    await seedBusiness(state.store, { alone: true });
    const periods: Record<string, string>[] = [{ p: "today" }, { p: "7" }, { p: "365" }, { from: "2025-01-01", to: "2026-10-12" }, { p: "nonsense" }];
    for (const params of periods) {
      expect(await draw(page, params)).not.toMatch(/NaN|undefined|Infinity|\[object/);
    }
  });

  it("gives the same numbers in a CSV, for the same days, after the same check", async () => {
    await seedBusiness(state.store, { alone: true });
    const { GET } = (await csv()) as RouteModule;
    const answer = await GET(new Request(`https://yallapp.test/admin/analytics/${name}/csv?p=30`));
    expect(state.asked).toEqual(["view"]);
    expect(answer.headers.get("content-type")).toBe("text/csv; charset=utf-8");
    expect(answer.headers.get("content-disposition")).toMatch(new RegExp(`^attachment; filename="yallapp-analytics-${name}-2026-09-13-to-2026-10-12\\.csv"$`));
    const text = await answer.text();
    for (const row of rows) expect(text.split("\r\n")).toContain(row);
    expect(text).not.toMatch(/NaN|undefined|Infinity|\[object|Yallapp Demo|777\.00/);
    state.refuse = true;
    await expect(GET(new Request("https://yallapp.test/"))).rejects.toThrow("REFUSED");
    await expect(draw(page)).rejects.toThrow("REFUSED");
  });
});

describe("300 What a page leaves out, it says", () => {
  it("says when a table shows only the first of its rows, and nothing when it shows them all", async () => {
    const { Cut } = await import("@/app/admin/analytics/business");
    expect(renderToStaticMarkup(createElement(Cut, { shown: 50, all: 1234 }))).toContain("The first 50 of 1,234. The CSV has them all.");
    expect(renderToStaticMarkup(createElement(Cut, { shown: 50, all: 50 }))).toBe("");
  });

  it("shows – for a share of nothing, never a 0% nobody measured", async () => {
    await seedBusiness(state.store, { alone: true });
    const html = await draw(() => import("@/app/admin/analytics/emails/page"));
    expect(html).toContain("Before: –");
    expect(html).not.toContain("Before: 0%");
  });
});

describe("300 Sales in another currency", () => {
  it("keeps the currency chosen, in the CSV too", async () => {
    await seedBusiness(state.store, { alone: true });
    const html = await draw(() => import("@/app/admin/analytics/sales/page"), { cur: "EGP" });
    expect(html).toContain("in EGP only");
    expect(html).toContain("Bank transfer");
    const { GET } = (await import("@/app/admin/analytics/sales/csv/route")) as unknown as RouteModule;
    expect(await (await GET(new Request("https://yallapp.test/admin/analytics/sales/csv?cur=EGP"))).text()).toContain("Bank transfer,5000.00,EGP,1");
  });
});
