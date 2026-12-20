import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { placeOf } from "@/app/admin/crumbs";
import { OTHER_SETTINGS, SETTINGS_GROUPS, SETTINGS_PAGES } from "@/app/admin/settings/pages";
import { buildsByDay, changePercent, mainCurrency, revenue, signUpsByWeek } from "@/lib/admin/overview";
import { ICON_NAMES } from "@/components/icon-names";

const now = new Date("2026-12-18T12:00:00Z");
const daysAgo = (n: number) => new Date(now.getTime() - n * 86_400_000);

describe("286 the admin's Overview numbers", () => {
  it("compares with the period before, and says nothing when there was nothing", () => {
    expect(changePercent(15, 10)).toBe(50);
    expect(changePercent(5, 10)).toBe(-50);
    expect(changePercent(10, 10)).toBe(0);
    expect(changePercent(4, 0)).toBeNull();
    expect(changePercent(2, 3)).toBe(-33.3);
  });

  it("counts builds by the day they were queued, by their status now", () => {
    const days = buildsByDay(
      [
        { status: "ready", createdAt: daysAgo(0) },
        { status: "failed", createdAt: daysAgo(0) },
        { status: "queued", createdAt: daysAgo(1) },
        { status: "ready", createdAt: daysAgo(13) },
        { status: "ready", createdAt: daysAgo(14) },
        { status: "ready", createdAt: new Date(now.getTime() + 3_600_000) },
      ],
      now,
      14,
    );
    expect(days).toHaveLength(14);
    expect(days.at(-1)).toEqual({ day: "2026-12-18", ready: 1, failed: 1, open: 0 });
    expect(days.at(-2)).toEqual({ day: "2026-12-17", ready: 0, failed: 0, open: 1 });
    expect(days[0]).toEqual({ day: "2026-12-05", ready: 1, failed: 0, open: 0 });
  });

  it("counts sign-ups in weeks of 7 days ending now, the latest week last", () => {
    const rows = [0, 1, 6, 7, 20, 83, 84].map((n) => ({ client: { createdAt: daysAgo(n) } })) as Parameters<typeof signUpsByWeek>[0];
    expect(signUpsByWeek(rows, now, 12)).toEqual([1, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 3]);
  });

  it("charts the currency with the most revenue", () => {
    const money = revenue(
      [
        { status: "paid", amountCents: 5_000, currency: "TRY", paidAt: daysAgo(3) },
        { status: "paid", amountCents: 9_000, currency: "USD", paidAt: daysAgo(40) },
        { status: "failed", amountCents: 90_000, currency: "TRY", paidAt: daysAgo(3) },
      ],
      [{ status: "completed", commissionCents: 2_000, currency: "TRY", paidAt: daysAgo(1) }],
      now,
    );
    expect(mainCurrency(money)).toBe("USD");
    expect(mainCurrency(revenue([], [], now))).toBeNull();
  });
});

describe("286 the admin's shell", () => {
  const groups = [
    { label: null, items: [{ href: "/admin", label: "Overview", icon: "space_dashboard" as const, exact: true }] },
    {
      label: "Studio Market",
      items: [
        { href: "/admin/market", label: "Review queue", icon: "fact_check" as const, exact: true },
        { href: "/admin/market/payouts", label: "Payouts", icon: "send" as const },
        { href: "/admin/market/payouts/checks", label: "Payout checks", icon: "verified_user" as const },
      ],
    },
  ];

  it("places a page under the menu item with the longest matching address", () => {
    expect(placeOf(groups, "/admin")).toEqual({ group: null, label: "Overview", href: "/admin" });
    expect(placeOf(groups, "/admin/market/payouts/checks/42")).toEqual({ group: "Studio Market", label: "Payout checks", href: "/admin/market/payouts/checks" });
    expect(placeOf(groups, "/admin/market/payouts")).toEqual({ group: "Studio Market", label: "Payouts", href: "/admin/market/payouts" });
    // Overview isn't every page's place.
    expect(placeOf(groups, "/admin/unknown")).toBeNull();
  });

  it("asks the menu's counts once a request, shared with the Overview", () => {
    const read = (file: string) => readFileSync(path.join(process.cwd(), file), "utf8");
    expect(read("src/lib/admin/menu-counts.ts")).toMatch(/export const adminWaiting = cache\(/);
    expect(read("src/app/admin/layout.tsx")).toContain("await adminWaiting()");
    expect(read("src/app/admin/page.tsx")).toContain("adminWaiting(),");
  });
});

describe("286 every setting in one place", () => {
  it("puts each settings page in a group with an icon of the set", () => {
    for (const page of SETTINGS_PAGES) {
      expect(SETTINGS_GROUPS).toContain(page.group);
      expect(ICON_NAMES).toContain(page.icon);
      expect(existsSync(path.join(process.cwd(), "src/app", page.href, "page.tsx"))).toBe(true);
    }
    expect(SETTINGS_PAGES).toHaveLength(15);
  });

  it("lists what is set on other pages of the admin, each a page that exists", () => {
    for (const page of OTHER_SETTINGS) {
      expect(ICON_NAMES).toContain(page.icon);
      expect(existsSync(path.join(process.cwd(), "src/app", page.href, "page.tsx"))).toBe(true);
    }
    expect(OTHER_SETTINGS.map((p) => p.href)).toEqual(["/admin/plans", "/admin/switches", "/admin/emails", "/admin/seo/settings", "/admin/live-activity", "/admin/team", "/admin/account"]);
  });
});
