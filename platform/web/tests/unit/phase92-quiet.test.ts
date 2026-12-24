import { beforeEach, describe, expect, it, vi } from "vitest";
import { announcementRecipients, announcementsReaching, quietAgencyIds } from "@/lib/agencies/quiet";
import { addAgencyClient } from "@/lib/agencies/service";
import { registerClient } from "@/lib/auth/accounts";
import { MemoryStore } from "@/lib/data/memory";
import type { Agency, AgencyBrand, Announcement, Client } from "@/lib/data/types";
import type { Mail } from "@/lib/mail";
import { cleanAudience, resolveAudience } from "@/lib/mailing/audience";
import { emptyContent } from "@/lib/mailing/blocks";
import { runMailCampaigns, startMailCampaign } from "@/lib/mailing/campaigns";
import { contactOf } from "@/lib/mailing/contacts";
import type { MailCampaign } from "@/lib/mailing/types";
import { loadUpdates } from "@/lib/updates";
import { NOW } from "./helpers";

/**
 * 92.13 "Don't contact its clients" (Admin › Agencies): its clients and
 * their staff get no email campaign, and its clients no Offer or
 * Announcement of ours, in the dashboard, by email or on their phone. The
 * same where the clients see the agency's own brand, never Yallapp's.
 * Service news (an update, maintenance) still reaches them.
 */

const BRAND: AgencyBrand = { name: "Nile Apps", logoAssetId: null, colour: "#0A7C66", supportWhatsapp: "201001112222", supportEmail: null };
const BASE = "https://yallapp.test";

function announcement(id: string, kind: Announcement["kind"]): Announcement {
  return {
    id,
    title: `A ${kind}`,
    body: "Words.",
    audience: { kind: "all" },
    severity: "info",
    kind,
    showAsBanner: true,
    titleAr: null,
    bodyAr: null,
    titleTr: null,
    bodyTr: null,
    linkUrl: null,
    linkLabel: null,
    startsAt: NOW,
    endsAt: null,
    emailedAt: null,
    emailedCount: 0,
    pushedAt: null,
    createdAt: NOW,
    updatedAt: NOW,
    createdBy: "admin@yallapp.test",
  };
}

describe("92.13 an agency whose clients we don't contact", () => {
  let store: MemoryStore;
  let agency: Agency;
  let cafe: Client;
  let direct: Client;

  const account = async (email: string) => (await registerClient(store, { name: email.split("@")[0]!, email, whatsapp: "+201001234567", siteUrl: "", password: null }, NOW)).client;
  const agencyOf = async (email: string, patch: Parameters<MemoryStore["updateAgency"]>[1], tier = "tier_1") => {
    const own = await account(email);
    const made = (await store.createAgency({ clientId: own.id, name: email, status: "active", tier, discountBp: null, noContact: false }, NOW))!;
    await store.updateAgency(made.id, patch, NOW);
    return (await store.getAgency(made.id))!;
  };
  const clientOf = async (of: Agency, email: string) => (await addAgencyClient(store, of, { name: email.split("@")[0]!, email, whatsapp: "+201001234567", siteUrl: "" }, NOW)).client;
  const reach = async (audience: unknown) => {
    const { people, agencies } = await resolveAudience(store, cleanAudience(audience), { now: NOW, baseUrl: BASE });
    return { emails: people.map((p) => p.email).sort(), agencies };
  };
  /** Someone on the client's team, with an account of their own or not. */
  const staffOf = async (client: Client, email: string) => {
    const user = (await store.getUserByEmail(email)) ?? (await store.createUser({ email, name: email.split("@")[0]!, passwordHash: null, now: NOW }));
    await store.saveTeamMember({ clientId: client.id, userId: user.id, role: "staff", areas: [], appIds: null, addedBy: "owner@a.test", createdAt: NOW, updatedAt: NOW });
  };
  /** One of the team's contacts (Admin › Email campaigns › Contacts). */
  const contact = (email: string) => contactOf({ email, name: "", company: null, lang: "en", country: null, tags: [] }, { source: "customer", sourceNote: null, addedBy: "admin@yallapp.test", now: NOW });

  beforeEach(async () => {
    store = new MemoryStore();
    direct = await account("direct@a.test");
    agency = await agencyOf("nile@a.test", { noContact: true });
    cafe = await clientOf(agency, "cafe@a.test");
  });

  it("is the option, on an agency at work or paused, or white label with a brand set", async () => {
    // Silver: white label is paid for there; Gold and Platinum have it.
    const paused = await agencyOf("paused@a.test", { noContact: true, status: "suspended" });
    const branded = await agencyOf("branded@a.test", { brand: BRAND }, "tier_2");
    const others = [
      await agencyOf("plain@a.test", {}),
      await agencyOf("no-brand@a.test", {}, "tier_2"),
      await agencyOf("not-paid@a.test", { brand: BRAND }),
      await agencyOf("ended@a.test", { noContact: true, status: "ended" }),
    ];
    const quiet = await quietAgencyIds(store);
    expect([...quiet].sort()).toEqual([agency.id, paused.id, branded.id].sort());
    for (const other of others) expect(quiet.has(other.id), other.name).toBe(false);
    expect(await quietAgencyIds(new MemoryStore())).toEqual(new Set());
  });

  it("keeps its clients out of email campaigns, as accounts and as contacts, and says how many", async () => {
    const plain = await agencyOf("plain@a.test", {});
    await clientOf(plain, "reached@a.test");
    const accounts = ["direct@a.test", "nile@a.test", "plain@a.test", "reached@a.test"];
    expect(await reach({})).toEqual({ emails: accounts, agencies: 1 });
    // A contact of the team's with a client's address isn't a way around it.
    await store.addMailContacts([contact("cafe@a.test"), contact("lead@x.test")]);
    expect(await reach({ people: "contacts" })).toEqual({ emails: ["lead@x.test"], agencies: 1 });
    expect(await reach({ people: "both" })).toEqual({ emails: [...accounts, "lead@x.test"].sort(), agencies: 1 });
    // Only the ones the filters match are counted, and a test group can't name one either.
    expect(await reach({ emails: ["direct@a.test"] })).toEqual({ emails: ["direct@a.test"], agencies: 0 });
    expect(await reach({ emails: ["cafe@a.test"] })).toEqual({ emails: [], agencies: 1 });
    // Turned off, they get it again.
    await store.updateAgency(agency.id, { noContact: false }, NOW);
    expect(await reach({})).toEqual({ emails: [...accounts, "cafe@a.test"].sort(), agencies: 0 });
  });

  it("leaves out a client whose account isn't among the newest ones, too", async () => {
    // MySQL's list of accounts stops at the newest 500 (DataStore.listClients): here at the newest two.
    const all = store.listClients.bind(store);
    vi.spyOn(store, "listClients").mockImplementation(async (input) => (await all(input)).slice(0, 2));
    for (const [i, email] of ["new1@a.test", "new2@a.test"].entries()) await registerClient(store, { name: email, email, whatsapp: "+201001234567", siteUrl: "", password: null }, new Date(NOW.getTime() + (i + 1) * 60_000));
    expect((await store.listClients({ filter: "all", now: NOW })).map((row) => row.user.email)).toEqual(["new2@a.test", "new1@a.test"]);
    await store.addMailContacts([contact("cafe@a.test"), contact("lead@x.test")]);
    expect(await reach({ people: "contacts" })).toEqual({ emails: ["lead@x.test"], agencies: 1 });
    expect(await reach({ people: "both" })).toEqual({ emails: ["lead@x.test", "new1@a.test", "new2@a.test"], agencies: 1 });
  });

  it("leaves out its clients' staff as contacts too; one with an account of their own elsewhere still gets campaigns", async () => {
    const other = await agencyOf("other@a.test", { noContact: true });
    await clientOf(other, "bakery@a.test");
    await account("chef@a.test");
    // The bakery's owner helps at the cafe: their own account is with such an agency too.
    for (const email of ["waiter@a.test", "chef@a.test", "bakery@a.test"]) await staffOf(cafe, email);
    await staffOf(direct, "cashier@a.test");
    await staffOf(direct, "waiter@a.test");
    await store.addMailContacts(["waiter@a.test", "chef@a.test", "bakery@a.test", "cashier@a.test", "lead@x.test"].map(contact));

    expect(await reach({ people: "contacts" })).toEqual({ emails: ["cashier@a.test", "chef@a.test", "lead@x.test"], agencies: 2 });
    const owners = ["chef@a.test", "direct@a.test", "nile@a.test", "other@a.test"];
    expect(await reach({})).toEqual({ emails: owners, agencies: 2 });
    expect(await reach({ people: "both" })).toEqual({ emails: [...owners, "cashier@a.test", "lead@x.test"].sort(), agencies: 3 });
    // With the accounts' teams: the waiter works for a client of ours too, and gets it as theirs.
    const { people } = await resolveAudience(store, cleanAudience({ people: "both", includeTeam: true }), { now: NOW, baseUrl: BASE });
    expect(people.map((p) => p.email).sort()).toEqual([...owners, "cashier@a.test", "lead@x.test", "waiter@a.test"].sort());
    expect(people.find((p) => p.email === "waiter@a.test")).toMatchObject({ clientId: direct.id, team: true });
    expect(people.find((p) => p.email === "chef@a.test")).toMatchObject({ team: false });
  });

  it("turned on while a campaign is going out, skips its clients and their staff from the next round, with the reason", async () => {
    await store.updateAgency(agency.id, { noContact: false }, NOW);
    await staffOf(cafe, "waiter@a.test");
    await store.addMailContacts([contact("waiter@a.test"), contact("lead@x.test")]);
    const campaign: MailCampaign = {
      id: "c0000000-0000-4000-8000-000000009213",
      name: "News",
      status: "draft",
      archived: false,
      audience: cleanAudience({ people: "both" }),
      segmentId: null,
      fromName: null,
      replyTo: null,
      contents: { en: { ...emptyContent("en"), subject: "News", mode: "html", doc: null, html: '<p>Hello {{first_name|there}}, <a href="{{sign_in_link}}">open Yallapp</a></p>' } },
      defaultLang: "en",
      track: false,
      perMinute: 1,
      scheduledAt: null,
      timeZone: null,
      recipients: 0,
      createdBy: "admin@yallapp.test",
      createdAt: NOW,
      updatedAt: NOW,
      startedAt: null,
      finishedAt: null,
    };
    await store.saveMailCampaign(campaign);
    await startMailCampaign(store, campaign, NOW);
    const sent: Mail[] = [];
    let minutes = 0;
    const aMinuteOfIt = async () => {
      const now = new Date(NOW.getTime() + minutes * 61_000);
      minutes += 1;
      return runMailCampaigns({ store, now: () => now, baseUrl: BASE, secret: "test-signing-secret-0123456789abcdef0123456789", budgetMs: 10_000, mailer: async () => ({ send: async (mail) => void sent.push(mail), close() {} }) });
    };
    const rows = async () => (await store.listMailRecipients(campaign.id, { offset: 0, limit: 20 })).items.map((r) => [r.email, r.status, r.error]).sort();

    // Everyone was listed; the first one got it before the team turned the option on.
    await aMinuteOfIt();
    expect(sent.map((m) => m.to)).toEqual(["direct@a.test"]);
    expect((await rows()).map(([email]) => email)).toEqual(["cafe@a.test", "direct@a.test", "lead@x.test", "nile@a.test", "waiter@a.test"]);
    await store.updateAgency(agency.id, { noContact: true }, NOW);

    const reports = [await aMinuteOfIt(), await aMinuteOfIt(), await aMinuteOfIt(), await aMinuteOfIt()];
    expect(reports.reduce((sum, r) => sum + r.skipped, 0)).toBe(2);
    const reason = "under an agency whose clients we don't contact";
    expect(await rows()).toEqual([
      ["cafe@a.test", "skipped", reason],
      ["direct@a.test", "sent", null],
      ["lead@x.test", "sent", null],
      ["nile@a.test", "sent", null],
      ["waiter@a.test", "skipped", reason],
    ]);
    expect(sent.map((m) => m.to).sort()).toEqual(["direct@a.test", "lead@x.test", "nile@a.test"]);
    for (const mail of sent) expect(mail.html, mail.to).toMatch(/href="https:\/\/yallapp\.test\/sign-(in|up)">open Yallapp/);
    expect((await store.getMailCampaign(campaign.id))!.status).toBe("sent");
  });

  it("keeps our offers and announcements from its clients, by email, on their phones and in the dashboard; service news reaches them", async () => {
    const offer = announcement("a-offer", "offer");
    const news = announcement("a-news", "announcement");
    const update = announcement("a-update", "update");
    const maintenance = announcement("a-maintenance", "maintenance");
    const to = async (a: Announcement) => (await announcementRecipients(store, a, NOW)).map((r) => r.email).sort();
    for (const a of [offer, news]) expect(await to(a), a.kind).toEqual(["direct@a.test", "nile@a.test"]);
    for (const a of [update, maintenance]) expect(await to(a), a.kind).toEqual(["cafe@a.test", "direct@a.test", "nile@a.test"]);

    const all = [offer, news, update, maintenance];
    expect((await announcementsReaching(store, cafe, all)).map((a) => a.id)).toEqual(["a-update", "a-maintenance"]);
    // Each kind on its own, as the first one read may be the only one.
    expect(await announcementsReaching(store, cafe, [news])).toEqual([]);
    expect(await announcementsReaching(store, cafe, [offer])).toEqual([]);
    expect(await announcementsReaching(store, direct, all)).toEqual(all);

    // The bell and the phone's list of updates.
    for (const a of all) await store.createAnnouncement(a);
    const bell = async (client: Client) => {
      const reader = { userId: client.userId, clientId: client.id, agencyId: client.agencyId, apps: [], subject: { state: "active" as const, license: null, app: null }, lang: "en" };
      return (await loadUpdates(store, reader, NOW)).all.map((item) => item.key).sort();
    };
    expect(await bell(cafe)).toEqual(["announcement:a-maintenance", "announcement:a-update"]);
    expect(await bell(direct)).toEqual(["announcement:a-maintenance", "announcement:a-news", "announcement:a-offer", "announcement:a-update"]);
    await store.updateAgency(agency.id, { noContact: false }, NOW);
    expect(await bell(cafe)).toEqual(["announcement:a-maintenance", "announcement:a-news", "announcement:a-offer", "announcement:a-update"]);
  });

  it("92.14 leaves our own links out of the service news of a white-labelled agency's clients, and keeps its words", async () => {
    const branded = await agencyOf("branded@a.test", { brand: BRAND }, "tier_2");
    const shop = await clientOf(branded, "shop@a.test");
    const news = {
      ...announcement("a-update", "update"),
      body: "New orders page. Read [how it works](/docs/orders) or [ask us](https://wa.me/15550001111). It is on [your orders](https://yallapp.com.tr/dashboard/orders?tab=new), as [Google asks](https://support.google.com/a(1)).",
      bodyAr: "صفحة طلبات جديدة: [الدليل](/ar/docs/orders).",
      linkUrl: "/pricing",
      linkLabel: "See the plans",
    };
    const plain = announcement("a-plain", "maintenance");
    const [seen, same] = await announcementsReaching(store, shop, [news, plain]);
    expect(seen).toEqual({
      ...news,
      body: "New orders page. Read how it works or ask us. It is on [your orders](/dashboard/orders?tab=new), as [Google asks](https://support.google.com/a(1)).",
      bodyAr: "صفحة طلبات جديدة: الدليل.",
      linkUrl: null,
      linkLabel: null,
    });
    // Nothing of ours in it: the same announcement.
    expect(same).toBe(plain);
    // Its button to the dashboard or another site stays, with its words.
    for (const [linkUrl, kept] of [["/dashboard/orders", "/dashboard/orders"], ["https://www.yallapp.com.tr/studio", "/studio"], ["https://support.google.com/x", "https://support.google.com/x"]] as const)
      expect((await announcementsReaching(store, shop, [{ ...news, linkUrl }]))[0]).toMatchObject({ linkUrl: kept, linkLabel: "See the plans" });
    for (const linkUrl of ["mailto:team@yallapp.test", "tel:+15550001111", "https://yallapp.com.tr/business", "https://community.yallapp.com.tr/"]) expect((await announcementsReaching(store, shop, [{ ...news, linkUrl }]))[0]!.linkUrl).toBeNull();
    // An agency we don't contact without white label, and a client of ours: our news as it is.
    expect(await announcementsReaching(store, cafe, [news])).toEqual([news]);
    expect(await announcementsReaching(store, direct, [news])).toEqual([news]);
  });
});
