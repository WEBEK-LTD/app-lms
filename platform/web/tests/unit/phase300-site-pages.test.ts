import { createElement, type ReactElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeAll, describe, expect, it, vi } from "vitest";
import { MemoryStore } from "@/lib/data/memory";
import type { DataStore } from "@/lib/data/store";
import type { ClientMilestone, MilestoneKind } from "@/lib/data/types";
import { filterOf, filterValues, hourName, nameOf, speedRating, speedText } from "@/lib/site-analytics/report";
import { addSampleVisits } from "./site-visit-samples";

/**
 * 300 The website's pages of Admin › Analytics drawn as the server draws
 * them, with visits and without one, narrowed by a click, and their CSV.
 */
const NOW = new Date("2026-12-28T16:20:00Z");
const state: { store: DataStore } = { store: new MemoryStore() };
let query = "";

vi.mock("@/lib/data", () => ({ getStore: async () => state.store }));
vi.mock("@/lib/auth/session", async (importOriginal) => ({ ...(await importOriginal<typeof import("@/lib/auth/session")>()), requireAdmin: async () => ({ id: "staff", email: "owner@yallapp.test", name: "Owner", adminRole: "owner" }) }));
vi.mock("next/navigation", async (importOriginal) => ({ ...(await importOriginal<typeof import("next/navigation")>()), usePathname: () => "/admin/analytics", useSearchParams: () => new URLSearchParams(query), useRouter: () => ({ refresh: () => undefined, push: () => undefined, prefetch: () => undefined }) }));

const PAGES = {
  "": () => import("@/app/admin/analytics/page"),
  "/live": () => import("@/app/admin/analytics/live/page"),
  "/visitors": () => import("@/app/admin/analytics/visitors/page"),
  "/places": () => import("@/app/admin/analytics/places/page"),
  "/sources": () => import("@/app/admin/analytics/sources/page"),
  "/pages": () => import("@/app/admin/analytics/pages/page"),
  "/devices": () => import("@/app/admin/analytics/devices/page"),
  "/speed": () => import("@/app/admin/analytics/speed/page"),
  "/funnel": () => import("@/app/admin/analytics/funnel/page"),
} as const;
type Path = keyof typeof PAGES;

async function draw(path: Path, search = ""): Promise<string> {
  query = search;
  const { default: Page } = await PAGES[path]();
  const props = { params: Promise.resolve({}), searchParams: Promise.resolve(Object.fromEntries(new URLSearchParams(search))) };
  const element = (await (Page as (props: unknown) => Promise<ReactElement>)(props)) as ReactElement;
  return renderToStaticMarkup(createElement("div", null, element));
}
const text = (html: string) => html.replace(/<style[\s\S]*?<\/style>/g, "").replace(/<[^>]+>/g, " ").replace(/&#x27;/g, "'").replace(/&amp;/g, "&").replace(/\s+/g, " ");

const milestone = (clientId: string, kind: MilestoneKind, day: string, source: ClientMilestone["source"] = null): ClientMilestone => ({ clientId, kind, ref: "", appId: null, at: new Date(`${day}T10:00:00Z`), source });

beforeAll(async () => {
  vi.useFakeTimers({ now: NOW, toFake: ["Date"] });
  const store = new MemoryStore();
  await addSampleVisits(store, { now: NOW, days: 60, aDay: 60 });
  const client = async (email: string) => {
    const user = await store.createUser({ email, name: email, passwordHash: "x", now: NOW });
    return (await store.createClient({ userId: user.id, whatsapp: "", siteUrl: "", now: NOW })).id;
  };
  const [a, b, c] = [await client("a@example.com"), await client("b@example.com"), await client("c@example.com")];
  const facebook = { utmSource: "facebook", utmMedium: "cpc", utmCampaign: "new-year", referrer: null, from: null };
  await store.addClientMilestones([
    milestone(a, "signed_up", "2026-12-20", facebook),
    milestone(a, "step_app_type", "2026-12-20"),
    milestone(a, "setup_done", "2026-12-21"),
    milestone(a, "build_ready", "2026-12-22"),
    milestone(a, "paid", "2026-12-24"),
    milestone(b, "signed_up", "2026-12-23"),
    milestone(c, "signed_up", "2026-10-02"),
    milestone(c, "paid", "2026-12-02"),
  ]);
  state.store = store;
  return () => vi.useRealTimers();
});

describe("300 the website's pages of Admin › Analytics", () => {
  it.each(Object.keys(PAGES) as Path[])("draws %s with visits, and with none", async (path) => {
    const full = text(await draw(path));
    expect(full).toContain("Analytics");
    expect(full).not.toMatch(/NaN|undefined|\[object|Infinity/);
    const kept = state.store;
    state.store = new MemoryStore();
    try {
      const empty = text(await draw(path));
      expect(empty).not.toMatch(/NaN|undefined|\[object|Infinity/);
    } finally {
      state.store = kept;
    }
  });

  it("shows the period's visitors, their countries, sources, pages and devices at a glance", async () => {
    const html = await draw("", "p=7");
    const page = text(html);
    for (const word of ["Visitors", "Egypt", "Saudi Arabia", "Google", "Facebook", "/pricing", "Phones", "WhatsApp"]) expect(page, word).toContain(word);
    // A click narrows the page and keeps the period.
    expect(html).toContain("/admin/analytics?p=7&amp;country=EG");
  });

  it("narrows to a click's value, says so, and gives a way back", async () => {
    const all = await state.store.siteTotals({ from: "2026-12-22", to: "2026-12-28" }, { area: "website" });
    const egypt = await state.store.siteTotals({ from: "2026-12-22", to: "2026-12-28" }, { area: "website", country: "EG" });
    expect(egypt.visitors).toBeGreaterThan(0);
    expect(egypt.visitors).toBeLessThan(all.visitors);
    const html = await draw("/places", "p=7&country=EG&city=Cairo");
    expect(text(html)).toContain("Country: Egypt");
    expect(text(html)).toContain("City: Cairo");
    expect(text(html)).not.toContain("Istanbul");
    expect(html).toMatch(/href="\/admin\/analytics\/places\?p=7&amp;city=Cairo"/);
  });

  it("follows each visit page by page", async () => {
    const page = text(await draw("/live", "p=today"));
    expect(page).toContain("On the site now");
    expect(page).toMatch(/read to \d+%/);
    expect(page).toContain("Came through");
  });

  it("follows an account from the visit to the payment", async () => {
    const page = text(await draw("/funnel"));
    expect(page).toMatch(/Made an account Signed up in this period 2/);
    expect(page).toContain("facebook / cpc");
    expect(page).toContain("new-year");
    // a set up a day after; a and c paid for the first time since the period began.
    expect(page).toContain("usually 1 day after the account");
    expect(page).toContain("2 clients made their first payment");
  });

  it("says that days before the counting aren't zero", async () => {
    expect(text(await draw("", "p=90"))).toContain("Visits are counted since 30 Oct 2026");
    expect(text(await draw("", "p=7"))).not.toContain("Visits are counted since");
  });

  it("gives every page's numbers as a CSV, narrowed as the page is", async () => {
    const { GET } = await import("@/app/admin/analytics/csv/route");
    for (const kind of ["days", "visits", "hours", "places", "sources", "pages", "devices", "speed", "funnel"]) {
      const answer = await GET(new Request(`https://yallapp.test/admin/analytics/csv?kind=${kind}&p=7&country=EG`));
      expect(answer.headers.get("content-type")).toContain("text/csv");
      const csv = await answer.text();
      expect(csv, kind).toContain("Country,Egypt");
      expect(csv, kind).not.toMatch(/undefined|NaN|\[object/);
      expect(csv.split("\r\n").length, kind).toBeGreaterThan(8);
    }
  });
});

describe("300 the filters and the words of the report", () => {
  it("drops from the address what isn't a filter's value", () => {
    expect(filterValues({ area: "admin", country: "egypt", channel: "magic", device: "fridge", city: ["Cairo", "Giza"] })).toEqual({ city: "Cairo" });
    expect(filterValues({ area: "website" })).toEqual({});
    expect(filterOf({ area: "community", country: "-", page: "/pricing" })).toMatchObject({ area: "community", country: "-", path: "/pricing" });
  });

  it("writes values as a person reads them", () => {
    expect(nameOf("country", "EG")).toBe("Egypt");
    expect(nameOf("country", null)).toBe("Not known");
    expect(nameOf("language", "ar")).toBe("Arabic");
    expect(hourName(0)).toBe("00:00");
    expect(hourName(13)).toBe("13:00");
    expect(speedText("lcp", 2140)).toBe("2.1 s");
    expect(speedText("cls", 45)).toBe("0.04");
    expect(speedRating("lcp", 2500)).toBe("good");
    expect(speedRating("inp", 300)).toBe("middling");
    expect(speedRating("cls", 400)).toBe("poor");
  });
});
