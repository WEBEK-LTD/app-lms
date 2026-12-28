import { describe, expect, it } from "vitest";
import { appCountLabel, clientHealth, filterClients, groupClients, initials, lastPlanPayments, renewalDays, revenueByMonth } from "@/lib/admin/command-centre";
import { maskKey, searchClients } from "@/lib/admin/client-search";
import { kindOf } from "@/lib/app/kinds";
import { LIFETIME_END } from "@/lib/billing/periods";
import type { ClientRow } from "@/lib/data/store";
import type { App, Build, License, PlanPayment } from "@/lib/data/types";
import { MemoryStore } from "@/lib/data/memory";
import { registerClient } from "@/lib/auth/accounts";
import { activateClient } from "@/lib/admin/clients";
import { KEY, NOW, days } from "./helpers";

let n = 0;
function license(over: Partial<License> = {}): License {
  n += 1;
  return { id: `lic-${n}`, clientId: "c", appId: null, keyHash: "h", keyEncrypted: "x", keyLast4: "7Q2K", plan: "pro", expiresAt: days(200), createdAt: days(-165), updatedAt: days(-165), ...over } as License;
}

function app(over: Partial<App> = {}): App {
  n += 1;
  return { id: `app-${n}`, appName: `App ${n}`, appType: "lms", section: "regular", siteUrl: null, createdAt: days(-100), ...over } as unknown as App;
}

function row(over: { name?: string; status?: "active" | "pending" | "suspended"; created?: Date; seen?: Date | null; country?: string; apps?: { app?: App | null; license?: License | null; build?: Partial<Build> | null }[] } = {}): ClientRow {
  n += 1;
  const id = `client-${n}`;
  return {
    client: { id, userId: `u-${n}`, whatsapp: "+90 544 673 19 42", siteUrl: "https://www.ufuq-academy.com", status: over.status ?? "active", paymentNote: null, activatedAt: null, country: over.country ?? "TR", createdAt: over.created ?? days(-10), updatedAt: NOW },
    user: { id: `u-${n}`, name: over.name ?? `Client ${n}`, email: `client${n}@example.test`, lastSignInAt: over.seen === undefined ? days(-3) : over.seen } as ClientRow["user"],
    license: null,
    apps: (over.apps ?? []).map((e) => ({
      app: e.app === undefined ? app() : e.app,
      license: e.license ? { ...e.license, clientId: id } : null,
      activation: null,
      latestBuild: e.build ? ({ status: "ready", versionName: "1.0.0", createdAt: days(-1), ...e.build } as Build) : null,
    })),
  };
}

describe("client health and groups", () => {
  it("puts a client without a plan in Waiting to activate, with Activate", () => {
    const h = clientHealth(row({ apps: [{ license: null }], created: days(-2) }), NOW);
    expect(h.group).toBe("waiting");
    expect(h.action).toBe("Activate");
    expect(h.due).toBe("Asked 2 days ago");
    expect(h.signal.kind).toBe("waiting");
  });

  it("puts a plan ending within 30 days in Renew soon", () => {
    const h = clientHealth(row({ apps: [{ license: license({ expiresAt: days(3) }) }] }), NOW);
    expect(h.group).toBe("renew");
    expect(h.action).toBe("Renew");
    expect(h.due).toBe("3 days left");
    expect(h.used).toBeGreaterThan(0.9);
  });

  it("treats one ended app of an active account as Renew soon, and all ended as Expired", () => {
    expect(clientHealth(row({ apps: [{ license: license({ expiresAt: days(-5) }) }, { license: license({ expiresAt: days(300) }) }] }), NOW).group).toBe("renew");
    const expired = clientHealth(row({ apps: [{ license: license({ expiresAt: days(-13) }) }] }), NOW);
    expect(expired.group).toBe("expired");
    expect(expired.due).toBe("Ended 13 days ago");
    expect(expired.used).toBe(1);
  });

  it("keeps suspended accounts as their own group and plans for life as live", () => {
    expect(clientHealth(row({ status: "suspended", apps: [{ license: license() }] }), NOW).group).toBe("suspended");
    const life = clientHealth(row({ apps: [{ license: license({ expiresAt: LIFETIME_END }) }] }), NOW);
    expect(life.group).toBe("live");
    expect(life.due).toBe("For life");
  });

  it("shows one signal: a failed build first", () => {
    expect(clientHealth(row({ apps: [{ license: license(), build: { status: "failed" } }] }), NOW).signal).toMatchObject({ kind: "build-failed", tone: "bad" });
    expect(clientHealth(row({ apps: [{ license: license(), build: { status: "building", versionName: "2.1.0" } }] }), NOW).signal.text).toBe("Building 2.1.0");
    expect(clientHealth(row({ apps: [{ license: license({ expiresAt: days(-40) }) }], seen: days(-9) }), NOW).signal.text).toBe("Last seen 9 days ago");
  });

  it("groups most urgent first, each sorted by urgency, empty groups left out", () => {
    const late = row({ name: "Late", apps: [{ license: license({ expiresAt: days(20) }) }] });
    const soon = row({ name: "Soon", apps: [{ license: license({ expiresAt: days(2) }) }] });
    const waitingNew = row({ name: "New", created: days(-1), apps: [{ license: null }] });
    const waitingOld = row({ name: "Old", created: days(-5), apps: [{ license: null }] });
    const ok = row({ name: "Fine", apps: [{ license: license() }] });
    const broken = row({ name: "Broken", apps: [{ license: license({ expiresAt: days(300) }), build: { status: "failed" } }] });
    const groups = groupClients([late, ok, soon, waitingNew, broken, waitingOld], NOW);
    expect(groups.map((g) => g.id)).toEqual(["waiting", "renew", "live"]);
    expect(groups[0]!.items.map((i) => i.row.user.name)).toEqual(["Old", "New"]);
    expect(groups[1]!.items.map((i) => i.row.user.name)).toEqual(["Soon", "Late"]);
    expect(groups[2]!.items[0]!.row.user.name).toBe("Broken");
  });

  it("counts apps without naming them, and makes initials", () => {
    expect(appCountLabel(3)).toBe("3 apps");
    expect(appCountLabel(1)).toBe("1 app");
    expect(initials("Hana Mostafa")).toBe("HM");
    expect(initials("Ömer")).toBe("ÖM");
  });

  it("filters by plan, app type, country and Studio", () => {
    const studio = row({ country: "EG", apps: [{ app: app({ section: "studio", appType: "store" } as Partial<App>), license: license({ plan: "studio_1" as License["plan"] }) }] });
    const regular = row({ country: "TR", apps: [{ license: license({ plan: "growth" }) }] });
    expect(filterClients([studio, regular], { family: "studio" })).toEqual([studio]);
    expect(filterClients([studio, regular], { country: "tr" })).toEqual([regular]);
    expect(filterClients([studio, regular], { plan: "growth" })).toEqual([regular]);
    expect(filterClients([studio, regular], { type: kindOf({ appType: "lms" }).id })).toEqual([regular]);
  });
});

describe("revenue and renewals", () => {
  const pay = (over: Partial<PlanPayment>): PlanPayment => ({ id: `p-${(n += 1)}`, clientId: "c", appId: "a", plan: "pro", months: 12, amountCents: 10000, currency: "USD", status: "paid", tokenHash: "t", paymentId: "x", createdAt: NOW, paidAt: NOW, ...over }) as PlanPayment;

  it("adds paid plan, add-on and Yalla payments of the last 12 months by month, never mixing currencies", () => {
    const r = revenueByMonth(
      [
        pay({ amountCents: 5000 }),
        pay({ amountCents: 2500, purpose: "addon" }),
        pay({ amountCents: 900, purpose: "yalla", plan: null }),
        pay({ amountCents: 99999, status: "failed" }),
        // 300.7 Out of an agency's balance: its top-up was the money.
        pay({ amountCents: 4400, method: "agency_balance" }),
        pay({ amountCents: 7000, paidAt: days(-400) }),
        pay({ amountCents: 300000, currency: "EGP", paidAt: days(-40) }),
      ],
      NOW,
    );
    expect(r.months).toHaveLength(12);
    expect(r.months[11]!.key).toBe("2026-10");
    expect(r.months[11]!.cents.USD).toBe(8400);
    expect(r.totals).toEqual({ USD: 8400, EGP: 300000 });
    expect(r.main).toBe("USD");
  });

  it("lists the next 14 days with the clients renewing and what they paid last time", () => {
    const a = app();
    const r = row({ name: "Sofra Kitchen", apps: [{ app: a, license: license({ appId: a.id, expiresAt: days(2) }) }] });
    const last = lastPlanPayments([pay({ clientId: r.client.id, appId: a.id, amountCents: 119000, paidAt: days(-363) })]);
    const strip = renewalDays([r], NOW, last);
    expect(strip).toHaveLength(14);
    expect(strip[2]!.names).toEqual(["Sofra Kitchen"]);
    expect(strip[2]!.cents).toEqual({ USD: 119000 });
    expect(strip[0]!.names).toEqual([]);
  });
});

describe("search", () => {
  it("finds by name, phone digits, email, website and app name, with what matched", () => {
    const a = app({ appName: "Kech Flora" } as Partial<App>);
    const r = row({ name: "Leila Aksoy", apps: [{ app: a, license: license({ appId: a.id }) }] });
    const keyOf = () => "YALL-7K2D-9QWE-7Q2K";
    expect(searchClients([r], "leila", "all", keyOf)[0]!.matched).toBe("Name: Leila Aksoy");
    expect(searchClients([r], "6731942", "all", keyOf)[0]!.field).toBe("phone");
    expect(searchClients([r], "ufuq-academy", "all", keyOf)[0]!.matched).toBe("Website: ufuq-academy.com");
    expect(searchClients([r], "flora", "all", keyOf)[0]!.matched).toBe("App: Kech Flora");
    expect(searchClients([r], "flora", "name", keyOf)).toEqual([]);
  });

  it("finds a key fragment but never gives the key back", () => {
    const r = row({ apps: [{ license: license({ keyLast4: "7Q2K" }) }] });
    const hits = searchClients([r], "9qwe", "key", () => "YALL-7K2D-9QWE-7Q2K");
    expect(hits[0]!.matched).toBe(`License key: ${maskKey("7Q2K")}`);
    expect(JSON.stringify(hits[0]!.matched)).not.toContain("9QWE");
    // Too short a fragment is not looked for.
    expect(searchClients([r], "9qw", "key", () => "YALL-7K2D-9QWE-7Q2K")).toEqual([]);
  });

  it("ranks an exact name above a partial match", () => {
    const one = row({ name: "Omar" });
    const two = row({ name: "Omar Haddad" });
    expect(searchClients([two, one], "omar", "all", () => null).map((h) => h.row.user.name)).toEqual(["Omar", "Omar Haddad"]);
  });

  it("works on the store's own rows", async () => {
    const store = new MemoryStore();
    const { client } = await registerClient(store, { name: "Sara Demir", email: "sara@lamha.test", whatsapp: "+905000000001", siteUrl: "https://lamha.travel", password: null }, NOW);
    const outcome = await activateClient(store, { clientId: client.id, plan: "growth", activeUntil: days(10), paymentNote: "" }, KEY, NOW);
    const rows = await store.listClients({ filter: "all", now: NOW });
    const key = outcome.licenseKey as string;
    const hits = searchClients(rows, key.slice(5, 14), "all", () => key);
    expect(hits).toHaveLength(1);
    expect(hits[0]!.field).toBe("key");
    expect(groupClients(rows, NOW)[0]!.id).toBe("renew");
  });
});
