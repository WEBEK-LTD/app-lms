import { randomUUID } from "node:crypto";
import { newApp } from "@/lib/app/setup";
import type { DataStore } from "@/lib/data/store";
import { designerPageDefaults, type App, type Build, type ClientMilestone, type License, type MarketTemplate, type PlanPayment, type TemplateDesigner, type TemplateLicence, type TemplateOrder } from "@/lib/data/types";
import type { AnalyticsDailyRow } from "@/lib/analytics/types";
import type { MailCampaign, MailRecipientStatus } from "@/lib/mailing/types";
import type { Plan } from "@/lib/plans";
import { newPublishingRequest } from "@/lib/publishing/steps";
import { clearPlatformSettingsCache } from "@/lib/settings/platform";
import { days, NOW } from "./helpers";

/**
 * 300 A small Yallapp for the tests of Admin › Analytics: made-up accounts
 * whose numbers are added up by hand in the tests, on any store. `alone`: the
 * store has nothing else in it, so what is the platform's own (the demo
 * account, the daily snapshots) is made too.
 */
export interface Business {
  store: DataStore;
  nile: { id: string; app: App; clinic: App };
  lale: { id: string; app: App };
  rosa: { id: string };
  demo: { id: string; app: App } | null;
  agencyId: string;
  template: MarketTemplate;
  designer: TemplateDesigner;
  campaign: MailCampaign;
}

/** Hours before (or after) midday-ish NOW. */
export const hours = (n: number, from: Date = NOW) => new Date(from.getTime() + n * 3_600_000);

export function paymentOf(clientId: string, over: Partial<PlanPayment> = {}): PlanPayment {
  const id = over.id ?? randomUUID();
  return { id, clientId, appId: null, plan: "growth", months: 12, amountCents: 12_000, currency: "USD", status: "paid", tokenHash: id.replace(/-/g, "").padEnd(64, "0"), paymentId: `ref-${id}`, createdAt: days(-3), paidAt: days(-3), ...over };
}

export function buildOf(app: Pick<App, "id" | "clientId">, over: Partial<Build> = {}): Omit<Build, "number" | "versionCode"> {
  return {
    id: randomUUID(),
    clientId: app.clientId,
    appId: app.id,
    versionName: "1.0.0",
    status: "ready",
    stages: { queued: "done", android: "done", ios: "done", upload_play: "skipped", upload_testflight: "skipped" },
    config: {} as Build["config"],
    storeListing: { storeTitle: "", shortDescription: "", fullDescription: "", supportEmail: "", privacyUrl: "" },
    autoPublish: false,
    artifacts: [],
    message: null,
    logUrl: null,
    createdAt: days(-2),
    startedAt: new Date(days(-2).getTime() + 2 * 60_000),
    finishedAt: new Date(days(-2).getTime() + 22 * 60_000),
    updatedAt: days(-2),
    ...over,
  };
}

export async function seedBusiness(store: DataStore, options: { alone?: boolean } = {}): Promise<Business> {
  const tag = randomUUID().slice(0, 8);
  const account = async (name: string, country: string, at: Date, language: "en" | "ar" | "tr" = "en") => {
    const user = await store.createUser({ email: `${name.toLowerCase().replace(/\W+/g, "-")}-${tag}@business.test`, name, passwordHash: null, now: at });
    await store.updateUser(user.id, { language, lastSignInAt: days(-1) }, at);
    const client = await store.createClient({ userId: user.id, whatsapp: "+905321234567", siteUrl: "https://shop.test", country, now: at });
    await store.updateClient(client.id, { status: "active" }, at);
    return client.id;
  };
  const licence = async (clientId: string, appId: string, plan: Plan, expiresAt: Date) => {
    const row: License = { id: randomUUID(), clientId, appId, keyHash: randomUUID().replace(/-/g, "").padEnd(64, "0"), keyEncrypted: "x", keyLast4: "7Q2K", plan, expiresAt, createdAt: days(-40), updatedAt: days(-40) };
    await store.createLicense(row);
  };
  const appOf = async (clientId: string, over: Partial<App>, at: Date) => {
    const app: App = { ...newApp(clientId, "https://shop.test", at, over.appType ?? "store"), ...over };
    await store.createApp(app);
    return app;
  };

  // Nile: signed up in the period from a campaign, pays, has two apps. Lale: an agency's client from before. Rosa: signed up and left.
  const nileId = await account("Nile Shop", "EG", days(-20), "ar");
  const laleId = await account("Lale Studio", "TR", days(-45), "tr");
  const rosaId = await account("Rosa", "TR", days(-5));
  const agencyAccount = await account("Delta Agency", "EG", days(-200));
  const agency = (await store.createAgency({ clientId: agencyAccount, name: "Delta Agency", status: "active", tier: "tier_1", discountBp: null, noContact: false }, days(-200)))!;
  await store.updateClient(laleId, { agencyId: agency.id }, days(-45));
  const shop = await appOf(nileId, { appName: "Nile Shop", appType: "store", publishingMode: "managed" }, days(-19));
  const clinic = await appOf(nileId, { appName: "Nile Clinic", appType: "booking", vertical: "clinic", section: "studio" }, days(-10));
  const lale = await appOf(laleId, { appName: "Lale Academy", appType: "lms", publishingMode: "self" }, days(-44));
  await licence(nileId, shop.id, "growth", days(300));
  await licence(laleId, lale.id, "starter", days(10));

  const step = (clientId: string, kind: ClientMilestone["kind"], at: Date, ref = "", source: Partial<NonNullable<ClientMilestone["source"]>> | null = null): ClientMilestone => ({
    clientId,
    kind,
    ref,
    appId: ref || null,
    at,
    source: source && { utmSource: null, utmMedium: null, utmCampaign: null, referrer: null, from: null, ...source },
  });
  await store.addClientMilestones([
    step(nileId, "signed_up", days(-20), "", { utmSource: "instagram", utmCampaign: "october" }),
    step(nileId, "build_ready", days(-18), shop.id),
    step(nileId, "paid", days(-16)),
    step(laleId, "signed_up", days(-45)),
    step(laleId, "store_live", days(-6), lale.id),
    step(rosaId, "signed_up", days(-5)),
  ]);

  // Money: a new plan, its renewal on its own, a bank transfer in pounds, one paid from the agency's balance and one left.
  await store.createPlanPayment(paymentOf(nileId, { appId: shop.id, plan: "growth", months: 1, amountCents: 3_000, createdAt: days(-46), paidAt: days(-46) }));
  await store.createPlanPayment(paymentOf(nileId, { appId: shop.id, plan: "growth", months: 1, amountCents: 3_000, createdAt: days(-16), paidAt: days(-16), renewalOf: "sub-1", paymentProvider: "stripe" }));
  await store.createPlanPayment(paymentOf(nileId, { appId: clinic.id, plan: "starter", months: 12, amountCents: 500_000, currency: "EGP", method: "bank_transfer", createdAt: days(-4), paidAt: days(-4) }));
  await store.createPlanPayment(paymentOf(laleId, { appId: lale.id, agencyId: agency.id, plan: "starter", months: 1, amountCents: 1_900, method: "agency_balance", createdAt: days(-7), paidAt: days(-7) }));
  await store.createPlanPayment(paymentOf(rosaId, { plan: "starter", months: 1, amountCents: 1_900, status: "pending", paymentId: null, paidAt: null, createdAt: days(-2) }));
  await store.createPlanPayment(paymentOf(rosaId, { plan: "pro", months: 1, amountCents: 9_900, deletedAt: days(-1), createdAt: days(-2), paidAt: days(-2) }));

  // Builds: one that worked, one that failed on the iPhone, one still going, and one from before the period.
  await store.createBuild(buildOf(shop));
  await store.createBuild(buildOf(shop, { status: "failed", stages: { queued: "done", android: "done", ios: "failed", upload_play: "skipped", upload_testflight: "skipped" }, failure: { code: "ios_signing", stage: "ios" }, createdAt: days(-3), startedAt: days(-3), finishedAt: days(-3), rebuildOf: 1 }));
  await store.createBuild(buildOf(clinic, { status: "building", stages: { queued: "done", android: "running" } as Build["stages"], createdAt: hours(-1), startedAt: hours(-1), finishedAt: null }));
  await store.createBuild(buildOf(lale, { createdAt: days(-35), startedAt: days(-35), finishedAt: days(-35) }));
  const track = { note: null, storeUrl: null, updatedAt: days(-3) };
  await store.savePublishingRequest({ ...newPublishingRequest(shop, "managed", days(-5)), android: { ...track, status: "live" }, ios: { ...track, status: "in_review" } });

  // The daily totals of two apps, on two days of the period and one before it.
  const day = (n: number) => days(n).toISOString().slice(0, 10);
  const row = (metric: AnalyticsDailyRow["metric"], value: number, key = "", label: string | null = null): AnalyticsDailyRow => ({ metric, key, label, value });
  await store.saveAnalyticsDaily(shop.id, day(-3), [row("installs", 10), row("active", 40), row("sessions", 100), row("active_30", 200), row("platform", 30, "android"), row("platform", 10, "ios"), row("screen", 70, "home"), row("country", 40, "EG"), row("event", 5, "purchase_click"), row("checkout_value", 25_000, "EGP"), row("push_sent", 50, "9", "Sale"), row("push_open", 20, "id:9", "announcement"), row("ret_d1", 4)]);
  await store.saveAnalyticsDaily(shop.id, day(-2), [row("installs", 6), row("active", 50), row("sessions", 120), row("active_30", 210), row("platform", 50, "android"), row("screen", 30, "home"), row("auto_sent", 7, "cart_left", "cart_left"), row("auto_pushed", 5, "cart_left", "cart_left"), row("push_open", 2, "type:cart_left", "cart_left")]);
  await store.saveAnalyticsDaily(lale.id, day(-2), [row("installs", 1), row("active", 8), row("sessions", 9), row("active_30", 30), row("platform", 8, "ios"), row("screen", 12, "home"), row("country", 8, "TR")]);
  await store.saveAnalyticsDaily(lale.id, day(-40), [row("installs", 2), row("active", 5), row("sessions", 6), row("active_30", 9), row("event", 1, "purchase_click")]);
  await store.recordCrashReports(shop.id, [], { day: day(-3), sessions: 90, crashed: 9 });
  await store.recordCrashReports(shop.id, [], { day: day(-2), sessions: 10, crashed: 0 });
  await store.recordCrashReports(lale.id, [], { day: day(-2), sessions: 20, crashed: 0 });

  // Studio Market: one paid template, got twice (one bought and paid, one free of the time it was free).
  const seller = agencyAccount;
  const designer = (await store.createTemplateDesigner({ id: randomUUID(), clientId: seller, name: "Studio Delta", slug: `delta-${tag}`, country: "EG", bio: null, status: "active", termsAcceptedAt: days(-60), createdAt: days(-60), updatedAt: days(-60), ...designerPageDefaults() }))!;
  const template = (await store.createMarketTemplate({
    id: randomUUID(),
    designerId: designer.id,
    clientId: seller,
    sourceAppId: null,
    slug: `rose-${tag}`,
    status: "published",
    texts: { en: { title: "Rose Atelier", short: "A soft flower shop.", description: "Photos first." } },
    kinds: ["store"],
    tags: [],
    free: false,
    plans: [{ period: "3m", cents: 2_400 }],
    afterEnd: "keep",
    screens: [],
    rightsConfirmedAt: null,
    noteToTeam: null,
    currentVersionId: null,
    reviewVersionId: null,
    submittedAt: days(-12),
    publishedAt: days(-11),
    views: 0,
    createdAt: days(-20),
    updatedAt: days(-11),
  }))!;
  const licenceOf = (clientId: string, over: Partial<TemplateLicence>): TemplateLicence => ({ id: randomUUID(), templateId: template.id, clientId, plan: "free", status: "active", appId: null, versionId: null, startsAt: days(-6), endsAt: null, movedAt: null, afterEnd: null, remindedEarlyFor: null, remindedLastFor: null, endedAt: null, createdAt: days(-6), updatedAt: days(-6), ...over });
  await store.createTemplateLicence(licenceOf(nileId, { plan: "3m", appId: clinic.id, endsAt: days(84), afterEnd: "keep" }));
  await store.createTemplateLicence(licenceOf(rosaId, { createdAt: days(-4), startsAt: days(-4) }));
  const orderOf = (over: Partial<TemplateOrder>): TemplateOrder => ({ id: randomUUID(), templateId: template.id, designerId: designer.id, clientId: nileId, kind: "buy", licenceId: null, plan: "3m", appId: null, grossCents: 2_400, designerCents: 1_800, yallappCents: 600, amountCents: 120_000, currency: "EGP", egpPerUsd: 50, status: "paid", tokenHash: randomUUID().replace(/-/g, "").padEnd(64, "0"), paymentProvider: "kashier", providerRef: null, paymentId: "p-1", consentAt: days(-6), startsAt: days(-6), endsAt: days(84), appliedAt: null, applyError: null, createdAt: days(-6), paidAt: days(-6), ...over });
  await store.createTemplateOrder(orderOf({}));
  await store.createTemplateOrder(orderOf({ clientId: rosaId, status: "pending", paymentId: null, paidAt: null, startsAt: null, endsAt: null, createdAt: days(-4) }));
  await store.saveMarketRating({ id: randomUUID(), templateId: template.id, designerId: designer.id, clientId: nileId, stars: 4, comment: null, authorName: "Nile S.", createdAt: days(-5), updatedAt: days(-5), reply: null, repliedAt: null, hiddenAt: null, hiddenBy: null, hiddenReason: null });

  // Emails: a campaign to four people, one notice and one address never to be mailed.
  const campaign: MailCampaign = { id: randomUUID(), name: "October news", status: "sent", archived: false, audience: { people: "contacts" } as MailCampaign["audience"], segmentId: null, fromName: null, replyTo: null, contents: {}, defaultLang: "en", track: true, perMinute: 60, scheduledAt: null, timeZone: null, recipients: 4, createdBy: "team@yallapp.test", createdAt: days(-4), updatedAt: days(-4), startedAt: days(-4), finishedAt: days(-4) };
  await store.saveMailCampaign(campaign);
  const person = (n: number, status: MailRecipientStatus) => ({ campaignId: campaign.id, email: `p${n}-${tag}@people.test`, userId: null, clientId: null, name: `P${n}`, lang: "en" as const, status, attempts: 1, error: null, nextAttemptAt: null, claim: null, leaseUntil: null, sentAt: status === "sent" ? hours(n % 2, days(-4)) : null, team: false, contactId: null });
  await store.addMailRecipients([person(1, "sent"), person(2, "sent"), person(3, "sent"), person(4, "failed")]);
  const event = (n: number, kind: "open" | "click" | "unsubscribe") => store.addMailEvent({ campaignId: campaign.id, email: `p${n}-${tag}@people.test`, kind, url: null, at: days(-3) });
  for (const [n, kind] of [[1, "open"], [1, "open"], [2, "open"], [1, "click"], [2, "unsubscribe"]] as const) await event(n, kind);
  await store.suppressMail({ email: `p2-${tag}@people.test`, reason: "unsubscribed", campaignId: campaign.id, createdAt: days(-3) });
  await store.createOwnerNotice({ clientId: laleId, appId: lale.id, kind: "plan_ends_7", dedupeKey: `plan_ends_7:${tag}`, title: "Your plan ends in 7 days", body: "Renew it.", linkUrl: null, linkLabel: null, tone: "warn", createdAt: days(-1), emailedAt: days(-1), dismissedAt: null, resolvedAt: null });

  let demo: Business["demo"] = null;
  if (options.alone) {
    // Everything the demo account does is ours: none of it may show in a number.
    const demoId = await account("Yallapp Demo", "TR", days(-3));
    await store.setPlatformSetting("demo", { clientId: demoId }, "team@yallapp.test", NOW);
    clearPlatformSettingsCache();
    const app = await appOf(demoId, { appName: "Demo", appType: "lms" }, days(-3));
    demo = { id: demoId, app };
    await store.createPlanPayment(paymentOf(demoId, { appId: app.id, amountCents: 77_700 }));
    await store.createBuild(buildOf(app));
    await store.saveAnalyticsDaily(app.id, day(-2), [row("installs", 500), row("active", 500), row("sessions", 500), row("active_30", 500)]);
    await store.createTemplateLicence(licenceOf(demoId, {}));
    const snapshot = (at: number, ids: string[]) => store.saveProductDay({ day: day(at), clients: 4, pending: 1, active: ids.length, expired: 1, suspended: 0, apps: 3, appsLive: 1, activeClientIds: ids }, NOW);
    await snapshot(-31, [laleId, rosaId]);
    await snapshot(-15, [laleId, nileId, rosaId]);
    await snapshot(-1, [laleId, nileId]);
    await store.addDemoVisit({ demo: "lms", country: "EG", at: days(-1) });
  }
  return { store, nile: { id: nileId, app: shop, clinic }, lale: { id: laleId, app: lale }, rosa: { id: rosaId }, demo, agencyId: agency.id, template, designer, campaign };
}
