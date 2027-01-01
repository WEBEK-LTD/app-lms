import { teamWith, textsOf, walk, type Team } from "./admin-content-kit";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { agencyBilling } from "@/lib/agencies/billing";
import { loadAgencyTiers } from "@/lib/agencies/tiers";
import { newApp } from "@/lib/app/setup";
import { registerClient } from "@/lib/auth/accounts";
import { newId } from "@/lib/crypto/tokens";
import type { AgencyApplication } from "@/lib/data/types";

/** 326 Admin › Agencies in Yallapp Business: the agencies, their clients and balance, the applications and the tiers. */

let team: Team;
beforeEach(async () => {
  team = await teamWith();
  vi.stubEnv("AGENCY_ADDRESS_DOMAIN", "apps.yallapp.test");
});

async function account(name: string) {
  const now = new Date();
  const email = `${name.toLowerCase().replace(/\W+/g, "-")}@client.test`;
  const made = await registerClient(team.store, { name, email, whatsapp: "+201000002540", siteUrl: null, password: null } as never, now);
  await team.store.createApp({ ...newApp(made.client.id, null, now), appName: `${name} App` });
  return { ...made, email };
}

async function agency(name = "North Studio") {
  const owner = await account(name);
  const made = await team.save("agencies", { email: owner.email, name, tier: "tier_2" });
  expect(made.status, JSON.stringify(made.body)).toBe(201);
  return { ...owner, id: made.body.id as string, message: made.body.message as string };
}

const apply = async (patch: Partial<AgencyApplication> = {}) => {
  const application: AgencyApplication = { id: newId(), name: "Lina Haddad", agencyName: "South Studio", email: "south-studio@client.test", phone: "+201000000009", country: "EG", website: "https://south.test", clients: "6-20", message: "We build shops.", lang: "ar", status: "new", statusBy: null, statusAt: null, createdAt: new Date(), ...patch };
  await team.store.createAgencyApplication(application);
  return application.id;
};

describe("326 agencies from the phone", () => {
  it("makes an account an agency, and says beside the field why it can't", async () => {
    const a = await agency();
    expect(a.message).toBe("It's an agency now. Its owner and managers see the Agency panel in their dashboard.");
    expect(await team.store.getAgency(a.id)).toMatchObject({ name: "North Studio", tier: "tier_2", status: "active", clientId: a.client.id });
    expect((await team.save("agencies", { email: "nobody@client.test", name: "X" })).body.errors.email).toMatch(/^There's no client account/);
    expect((await team.save("agencies", { email: a.email, name: "" })).body.errors).toEqual({ name: "Enter the agency's name." });
    team.speak("ar");
    expect((await team.save("agencies", { email: a.email, name: "X" })).body.errors).toEqual({ email: "هذا الحساب وكالة بالفعل." });
  });

  it("changes all its settings, and gives the file for its own domain", async () => {
    const a = await agency();
    await team.store.setAgencyAddress(a.id, { subdomain: "north", domain: "app.north.test" }, new Date());
    const page = await team.item("agencies", a.id);
    expect(textsOf(page)).toEqual(expect.arrayContaining(["north.apps.yallapp.test", "Not set up yet"]));
    const file = await team.call("GET", `content/agencies/items/${a.id}/files/proxy`);
    expect(file.file!.content.toString()).toContain('X-Yallapp-Host "app.north.test"');

    expect((await team.save("agencies", { discount: "95" }, { item: a.id })).body.errors.discount).toMatch(/from 0 to 90/);
    const saved = await team.save("agencies", { name: "North", tier: "tier_1", discount: "25", status: "suspended", noContact: "on", whiteLabelOn: "on", domainLive: "on" }, { item: a.id });
    expect(saved.body.message).toBe("Saved.");
    expect(await team.store.getAgency(a.id)).toMatchObject({ name: "North", tier: "tier_1", discountBp: 2500, status: "suspended", noContact: true, whiteLabelOn: true, domainLive: true });
    await team.save("agencies", { discount: "", noContact: "", whiteLabelOn: "", domainLive: "", status: "active" }, { item: a.id });
    expect(await team.store.getAgency(a.id)).toMatchObject({ discountBp: null, status: "active", noContact: false, whiteLabelOn: false, domainLive: false });
  });

  it("records a transfer and corrects the balance, never below zero", async () => {
    const a = await agency();
    expect((await team.act("agencies", "topup", { id: a.id, values: { amount: "5", reference: "TR-1" } })).body.errors).toEqual({ amount: "Enter the amount transferred, from EGP 1,000." });
    expect((await team.act("agencies", "topup", { id: a.id, values: { amount: "2000" } })).body.errors).toHaveProperty("reference");
    expect((await team.act("agencies", "topup", { id: a.id, values: { amount: "2000", reference: "TR-1" } })).body.message).toBe("The top-up is on the agency's balance.");
    expect((await team.act("agencies", "adjust", { id: a.id, values: { amount: "-3000", reason: "Mistake" } })).body.errors).toEqual({ amount: "That would take the balance below zero." });
    const page = (await team.act("agencies", "adjust", { id: a.id, values: { amount: "-250", reason: "Mistake" } })).body.item;
    expect((await team.store.agencyBalances(a.id)).EGP).toBe(175_000);
    expect(textsOf(page.sections)).toEqual(expect.arrayContaining(["Correction · Mistake", "Top-up · Bank transfer TR-1"]));
  });

  it("moves a client under it and out of it, and ends it", async () => {
    const a = await agency();
    const one = await account("Rose");
    const up = { parent: a.id };
    expect((await team.save("agency-clients", { email: a.email }, { parent: a.id })).body.errors.email).toBe("This account is an agency itself.");
    const moved = await team.save("agency-clients", { email: one.email }, { parent: a.id });
    expect(moved.body).toEqual({ id: one.client.id, message: `${one.email} is under this agency now.` });
    expect((await team.store.getClientById(one.client.id))!.agencyId).toBe(a.id);
    expect((await team.item("agency-clients", one.client.id, up)).sections[1].lines[0].title).toBe("Rose App");
    expect((await team.act("agency-clients", "take-out", { id: one.client.id, parent: a.id })).body).toMatchObject({ message: expect.stringContaining("left the agency"), item: null });
    await team.save("agency-clients", { email: one.email }, { parent: a.id });

    expect((await team.act("agencies", "end", { id: a.id, values: { confirm: "north" } })).body.errors).toEqual({ confirm: "Type the agency's name exactly to end it." });
    const ended = await team.act("agencies", "end", { id: a.id, values: { confirm: "North Studio" } });
    expect(ended.body).toMatchObject({ message: "The agency ended. Its client is Yallapp's own now and told by email.", item: { status: { label: "Ended" }, can_edit: false } });
    expect((await team.store.getClientById(one.client.id))!.agencyId ?? null).toBeNull();
    expect((await team.save("agency-clients", { email: one.email }, { parent: a.id })).body.errors.email).toBe("This agency ended: it takes no clients.");
  });

  it("answers an application, and makes it an agency", async () => {
    const id = await apply();
    expect(textsOf((await team.list("agencies")).head)).toContain("1 new");
    expect((await team.list("agency-applications", { filter: "new" })).items).toMatchObject([{ id, title: "South Studio", waiting: true }]);
    expect((await team.act("agency-applications", "status", { id, values: { status: "contacted" } })).body).toMatchObject({ message: "Saved: contacted.", item: { status: { label: "Contacted" } } });
    const button = (await team.item("agency-applications", id)).actions.find((x: { id: string }) => x.id === "make");
    expect(button).toMatchObject({ values: { email: "south-studio@client.test", name: "South Studio" }, confirm: expect.stringContaining("must exist first") });
    expect((await team.act("agency-applications", "make", { id, values: button.values })).body.errors.email).toMatch(/^There's no client account/);
    await account("South Studio");
    const made = await team.act("agency-applications", "make", { id, values: button.values });
    expect(made.body).toMatchObject({ message: expect.stringContaining("It's an agency now"), item: { status: { label: "Accepted" } } });
    expect(made.body.item.actions.map((x: { id: string }) => x.id)).toEqual(["status"]);
    expect((await team.store.listAgencies())[0]).toMatchObject({ name: "South Studio" });
  });

  it("keeps each tier's own key when one before it goes, and how agencies pay", async () => {
    const page = await team.item("agency-tiers");
    const tiers = page.sections.flatMap((s: { actions?: { id: string; rows: { tiers: Record<string, string>[] } }[] }) => s.actions ?? []).find((x: { id: string }) => x.id === "tiers").rows.tiers;
    expect(tiers.map((t: { id: string }) => t.id)).toEqual(["tier_1", "tier_2", "tier_3"]);
    const saved = await team.act("agency-tiers", "tiers", { id: "page", rows: { tiers: [{ ...tiers[1], discount: "35" }, tiers[2], { name: "Diamond", discount: "50", white_label: "included" }] } });
    expect(saved.body.message).toBe("Saved.");
    expect((await loadAgencyTiers(team.store)).map((t) => [t.key, t.name, t.discountBp])).toEqual([["tier_2", "Gold", 3500], ["tier_3", "Platinum", 4000], ["tier_4", "Diamond", 5000]]);
    team.speak("ar");
    expect((await team.act("agency-tiers", "tiers", { id: "page", rows: { tiers: [{ name: "Gold", discount: "99" }] } })).body.message).toBe("اكتب خصم Gold كنسبة من 0 إلى 90.");
    team.speak("en");
    expect((await team.act("agency-tiers", "tiers", { id: "page", rows: { tiers: [] } })).body.message).toBe("Keep at least one tier.");
    await team.act("agency-tiers", "billing", { id: "page", values: { perApp: "on", balance: "" } });
    expect(await agencyBilling(team.store)).toEqual({ perApp: true, balance: false });
  });

  it("is read by every role, and changed by who may", async () => {
    team = await teamWith("support");
    expect((await team.menu()).items.find((i) => i.id === "agencies")).toMatchObject({ read_only: true, can_add: false });
    expect((await team.item("agency-tiers")).sections.every((s: { actions?: unknown[] }) => !s.actions?.length)).toBe(true);
    expect((await team.save("agencies", { email: "x@client.test", name: "X" })).status).toBe(403);
  });

  it("opens in three languages", async () => {
    const a = await agency();
    await team.store.setAgencyAddress(a.id, { subdomain: "north", domain: "app.north.test" }, new Date());
    const one = await account("Rose");
    await team.save("agency-clients", { email: one.email }, { parent: a.id });
    await team.act("agencies", "topup", { id: a.id, values: { amount: "2000", reference: "TR-1" } });
    await apply();
    await walk(team, ["agencies", "agency-clients", "agency-applications", "agency-tiers"], { parent: { "agency-clients": a.id }, items: { "agency-tiers": ["page"] } });
  });
});
