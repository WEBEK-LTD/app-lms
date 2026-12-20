import { beforeEach, describe, expect, it } from "vitest";
import { activateClient } from "@/lib/admin/clients";
import { addAgencyClient, agencyBusinessFor, agencyOverview, agencyRunBy, endAgency, runsAgency, searchAgencyClients, setClientAgency } from "@/lib/agencies/service";
import { agencyDiscountBp, agencyWhiteLabel, DEFAULT_AGENCY_TIERS, parseOwnDiscount, parseTiersForm, percentOf, tierOf, tiersOf, wholesaleCents } from "@/lib/agencies/tiers";
import { newApp } from "@/lib/app/setup";
import { registerClient } from "@/lib/auth/accounts";
import { MemoryStore } from "@/lib/data/memory";
import type { Agency, Client, User } from "@/lib/data/types";
import { KEY, NOW, days } from "./helpers";

/** 92 Agencies: tiers and wholesale maths, who runs an agency, its panel, opening a client's account, moving accounts and an agency that ends. */

describe("92 agency tiers", () => {
  it("ships Silver, Gold and Platinum, and falls back to them without a saved setting", () => {
    expect(tiersOf(null).map((t) => [t.name, t.discountBp, t.whiteLabel])).toEqual([
      ["Silver", 2000, "paid"],
      ["Gold", 3000, "included"],
      ["Platinum", 4000, "included"],
    ]);
    expect(tiersOf({ tiers: [] })).toEqual([...DEFAULT_AGENCY_TIERS]);
  });

  it("uses the agency's own discount over its tier's, and the first tier for a removed one", () => {
    const tiers = tiersOf(null);
    expect(agencyDiscountBp({ tier: "tier_2", discountBp: null }, tiers)).toBe(3000);
    expect(agencyDiscountBp({ tier: "tier_2", discountBp: 2500 }, tiers)).toBe(2500);
    expect(agencyDiscountBp({ tier: "tier_2", discountBp: 0 }, tiers)).toBe(0);
    expect(tierOf({ tier: "tier_6" }, tiers).name).toBe("Silver");
    expect(agencyWhiteLabel({ tier: "tier_1" }, tiers)).toBe("paid");
    expect(agencyWhiteLabel({ tier: "tier_3" }, tiers)).toBe("included");
  });

  it("works out wholesale prices to the cent", () => {
    expect(wholesaleCents(19900, 2000)).toBe(15920);
    expect(wholesaleCents(999, 3333)).toBe(666);
    expect(wholesaleCents(10000, 0)).toBe(10000);
    expect(wholesaleCents(10000, 12000)).toBe(0);
    expect(percentOf(2000)).toBe("20%");
    expect(percentOf(1250)).toBe("12.5%");
  });

  it("reads the tiers form: empty names are removed, discounts within 0–90%", () => {
    const parsed = parseTiersForm({
      name_tier_1: " Bronze ",
      discount_tier_1: "15,5",
      white_label_tier_1: "paid",
      name_tier_2: "",
      discount_tier_2: "99",
      name_tier_3: "Diamond",
      discount_tier_3: "50%",
      white_label_tier_3: "included",
    });
    expect(parsed).toEqual({
      ok: true,
      tiers: [
        { key: "tier_1", name: "Bronze", discountBp: 1550, whiteLabel: "paid" },
        { key: "tier_3", name: "Diamond", discountBp: 5000, whiteLabel: "included" },
      ],
    });
    expect(parseTiersForm({ name_tier_1: "Bronze", discount_tier_1: "91" }).ok).toBe(false);
    expect(parseTiersForm({ name_tier_1: "Bronze", discount_tier_1: "" }).ok).toBe(false);
    expect(parseTiersForm({ name_tier_1: "Bronze", discount_tier_1: "-1" }).ok).toBe(false);
    expect(parseTiersForm({})).toEqual({ ok: false, error: "Keep at least one tier." });
  });

  it("reads an agency's own discount: empty for the tier's", () => {
    expect(parseOwnDiscount("")).toEqual({ ok: true, discountBp: null });
    expect(parseOwnDiscount("22.5")).toEqual({ ok: true, discountBp: 2250 });
    expect(parseOwnDiscount("abc").ok).toBe(false);
    expect(parseOwnDiscount("95").ok).toBe(false);
  });
});

describe("92 agencies", () => {
  let store: MemoryStore;
  let boss: User;
  let agencyAccount: Client;
  let agency: Agency;

  async function account(email: string, name = "Someone") {
    return registerClient(store, { name, email, whatsapp: "+905446731942", siteUrl: "", password: null }, NOW);
  }

  beforeEach(async () => {
    store = new MemoryStore();
    ({ user: boss, client: agencyAccount } = await account("boss@studio.test", "Nile Studio"));
    agency = (await store.createAgency({ clientId: agencyAccount.id, name: "Nile Studio", status: "active", tier: "tier_2", discountBp: null, noContact: false }, NOW))!;
  });

  it("makes an account an agency once", async () => {
    expect(agency).toMatchObject({ clientId: agencyAccount.id, status: "active", tier: "tier_2", endedAt: null });
    expect(await store.createAgency({ clientId: agencyAccount.id, name: "Again", status: "active", tier: "tier_1", discountBp: null, noContact: false }, NOW)).toBeNull();
    expect(await store.getAgencyByClient(agencyAccount.id)).toEqual(agency);
    expect(await store.listAgencies()).toEqual([agency]);
  });

  it("knows who runs it: the owner and managers, not staff or strangers", async () => {
    const manager = await store.createUser({ email: "m@studio.test", name: "M", passwordHash: "x", now: NOW });
    const staff = await store.createUser({ email: "s@studio.test", name: "S", passwordHash: "x", now: NOW });
    const stranger = await store.createUser({ email: "x@else.test", name: "X", passwordHash: "x", now: NOW });
    await store.saveTeamMember({ clientId: agencyAccount.id, userId: manager.id, role: "manager", areas: [], appIds: null, addedBy: boss.email, createdAt: NOW, updatedAt: NOW });
    await store.saveTeamMember({ clientId: agencyAccount.id, userId: staff.id, role: "staff", areas: ["orders"], appIds: null, addedBy: boss.email, createdAt: NOW, updatedAt: NOW });
    expect(await runsAgency(store, boss, agency)).toBe(true);
    expect(await runsAgency(store, manager, agency)).toBe(true);
    expect(await runsAgency(store, staff, agency)).toBe(false);
    expect(await runsAgency(store, stranger, agency)).toBe(false);
    expect((await agencyRunBy(store, boss))?.agency.id).toBe(agency.id);
    expect((await agencyRunBy(store, manager))?.agency.id).toBe(agency.id);
    expect(await agencyRunBy(store, staff)).toBeNull();
    await store.updateAgency(agency.id, { status: "ended", endedAt: NOW }, NOW);
    expect(await agencyRunBy(store, boss)).toBeNull();
  });

  it("adds a client under the agency, with no password, and opens its account as a manager on all apps", async () => {
    const { user, client } = await addAgencyClient(store, agency, { name: "Cairo Café", email: "cafe@cairo.test", whatsapp: "+201001234567", siteUrl: "" }, NOW);
    expect(user.passwordHash).toBeNull();
    expect((await store.getClientById(client.id))?.agencyId).toBe(agency.id);
    expect((await store.listAgencyClients(agency.id)).map((c) => c.id)).toEqual([client.id]);

    const opened = await agencyBusinessFor(store, boss, client.id);
    expect(opened).toMatchObject({ client: { id: client.id }, owner: { id: user.id }, access: { role: "manager", appIds: null }, member: null, agency: { id: agency.id } });

    const stranger = await store.createUser({ email: "x@else.test", name: "X", passwordHash: "x", now: NOW });
    expect(await agencyBusinessFor(store, stranger, client.id)).toBeNull();
    expect(await agencyBusinessFor(store, boss, "not-an-id")).toBeNull();
    // The agency's own account isn't one of its clients.
    expect(await agencyBusinessFor(store, boss, agencyAccount.id)).toBeNull();

    // A paused agency opens nothing and adds no one.
    await store.updateAgency(agency.id, { status: "suspended" }, NOW);
    expect(await agencyBusinessFor(store, boss, client.id)).toBeNull();
    await expect(addAgencyClient(store, { ...agency, status: "suspended" }, { name: "B", email: "b@b.test", whatsapp: "+201001234568", siteUrl: "" }, NOW)).rejects.toThrow();
  });

  it("shows its clients' apps with alerts for ended plans, plans ending within 14 days and apps without a plan", async () => {
    const { client: ending } = await addAgencyClient(store, agency, { name: "Ending Shop", email: "end@shop.test", whatsapp: "+201001234567", siteUrl: "" }, NOW);
    const shop = { ...newApp(ending.id, null, NOW, "store"), appName: "Ending Shop" };
    await store.createApp(shop);
    await activateClient(store, { clientId: ending.id, appId: shop.id, plan: "growth", activeUntil: days(5), paymentNote: "" }, KEY, NOW);
    const { client: fine } = await addAgencyClient(store, agency, { name: "Fine Academy", email: "fine@academy.test", whatsapp: "+201001234569", siteUrl: "" }, NOW);
    const academy = { ...newApp(fine.id, null, NOW, "lms"), appName: "Fine Academy" };
    await store.createApp(academy);
    await activateClient(store, { clientId: fine.id, appId: academy.id, plan: "pro", activeUntil: days(200), paymentNote: "" }, KEY, NOW);
    const { client: fresh } = await addAgencyClient(store, agency, { name: "Fresh Gym", email: "gym@fresh.test", whatsapp: "+201001234570", siteUrl: "" }, NOW);
    await store.createApp({ ...newApp(fresh.id, null, NOW, "store"), appName: "Gym Store" });

    const now = NOW;
    const overview = await agencyOverview(store, agency, now);
    expect(overview.counts).toEqual({ clients: 3, apps: 3, active: 2, ending: 1, noPlan: 1, expired: 0 });
    expect(overview.alerts.map((a) => [a.kind, a.client.owner.email])).toEqual([
      ["ending", "end@shop.test"],
      ["no_plan", "gym@fresh.test"],
    ]);
    expect(overview.renewals.map((r) => r.client.owner.email)).toEqual(["end@shop.test"]);

    const later = await agencyOverview(store, agency, days(10));
    expect(later.alerts[0]).toMatchObject({ kind: "expired", client: { owner: { email: "end@shop.test" } } });

    expect(searchAgencyClients(overview.clients, "gym store").map((r) => r.owner.email)).toEqual(["gym@fresh.test"]);
    expect(searchAgencyClients(overview.clients, "FINE").map((r) => r.owner.email)).toEqual(["fine@academy.test"]);
    expect(searchAgencyClients(overview.clients, "1234567").map((r) => r.owner.email)).toEqual(["end@shop.test"]);
    expect(searchAgencyClients(overview.clients, " ")).toHaveLength(3);
  });

  it("moves accounts in and out, never the agency's own and never into an ended one", async () => {
    const { client } = await account("solo@shop.test");
    expect(await setClientAgency(store, client.id, agency.id, NOW)).toBe("ok");
    expect((await store.getClientById(client.id))?.agencyId).toBe(agency.id);
    expect(await setClientAgency(store, agencyAccount.id, agency.id, NOW)).toBe("own_account");
    expect(await setClientAgency(store, "00000000-0000-4000-8000-000000000000", agency.id, NOW)).toBe("not_found");
    expect(await setClientAgency(store, client.id, null, NOW)).toBe("ok");
    expect((await store.getClientById(client.id))?.agencyId).toBeNull();
    await store.updateAgency(agency.id, { status: "ended", endedAt: NOW }, NOW);
    expect(await setClientAgency(store, client.id, agency.id, NOW)).toBe("ended");
  });

  it("ends an agency: its clients become Yallapp's own and it opens nothing any more", async () => {
    const { client: a } = await addAgencyClient(store, agency, { name: "A", email: "a@a.test", whatsapp: "+201001234567", siteUrl: "" }, NOW);
    const { client: b } = await addAgencyClient(store, agency, { name: "B", email: "b@b.test", whatsapp: "+201001234568", siteUrl: "" }, NOW);
    const ended = await endAgency(store, agency, days(1));
    expect(ended.map((c) => c.id).sort()).toEqual([a.id, b.id].sort());
    expect(await store.listAgencyClients(agency.id)).toEqual([]);
    expect((await store.getClientById(a.id))?.agencyId).toBeNull();
    expect(await store.getAgency(agency.id)).toMatchObject({ status: "ended", endedAt: days(1) });
    expect(await agencyBusinessFor(store, boss, a.id)).toBeNull();
  });
});
