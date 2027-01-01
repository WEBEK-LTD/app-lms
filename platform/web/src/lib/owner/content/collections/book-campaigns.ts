import { deleteCampaignAction, saveCampaignAction, saveDonationSettingsAction, sendCampaignUpdateAction, setCampaignFeaturedAction, setCampaignStatusAction } from "@/app/actions/donations";
import { centsToDecimal } from "../../../catalog/money";
import type { App, Campaign, Donation, DonationStatus } from "../../../data/types";
import { CAMPAIGN_IMAGES_MAX, CAMPAIGN_STORY_MAX, CAMPAIGN_SUMMARY_MAX, CAMPAIGN_TITLE_MAX, donationsCsv, donorsOf, endDateValue } from "../../../donations/forms";
import { raisedLine } from "../../../donations/page-items";
import { donationReference, donationSettingsOf, progressOf, publicStatus, receiptUrl } from "../../../donations/service";
import { NOTIFICATION_BODY_MAX, NOTIFICATION_TITLE_MAX, pushConfigured } from "../../../hosted/notify";
import { itemWords } from "../../../hosted/pages/item-words";
import { count, day, dayTime, fact, field, idOf, joined, person, pictures, price, saves, section } from "../build";
import type { Collection, Content, Runs, Status } from "../types";
import { currencies, landing, paragraphs, removedImages, sampleBadge, sampleFact, webLink } from "./book-shared";
import { csvFile, samplesIn, samplesOut, sheetFact } from "./papers";

/** 315 Charity & donations (29): campaigns, the people who gave and how the app takes donations, as Dashboard › Campaigns and Donors have them. */

const has = (app: App) => app.connector?.kind === "campaigns";
const settingsOf = async (c: Content) => donationSettingsOf(await c.store.getDonationSettings(c.app.id));

function statusOf(c: Content, campaign: Campaign): Status {
  const status = publicStatus(campaign, c.now);
  if (status === null) return { label: c.t("donations.draft"), tone: "warn" };
  return status === "open" ? { label: c.t("donations.open"), tone: "good" } : { label: c.t("donations.ended"), tone: "neutral" };
}
/** Its last day, in Istanbul as the form has it. */
const lastDay = (c: Content, campaign: Campaign) => (campaign.endsAt ? day(c, `${endDateValue(campaign.endsAt)}T12:00:00Z`) : null);
const raised = (c: Content, campaign: Campaign, currency: Awaited<ReturnType<typeof settingsOf>>["currency"]) => raisedLine(campaign, currency, itemWords(c.lang), c.lang);

const DONATION: Record<DonationStatus, "donations.known.paid" | "donations.known.notPaid" | "donations.known.failed" | "donations.known.refunded"> = {
  paid: "donations.known.paid",
  pending: "donations.known.notPaid",
  failed: "donations.known.failed",
  refunded: "donations.known.refunded",
};
const donationLine = (c: Content, d: Donation, title: string) => ({
  title,
  detail: joined(c, [donationReference(d), dayTime(c, d.paidAt ?? d.createdAt), c.t(DONATION[d.status]), d.message && `“${d.message}”`]),
  amount: price(c, d.amountCents, d.currency),
});

const answered = (action: Runs): Runs =>
  landing("/dashboard/campaigns", action, (query, owner) => {
    if (query.get("cannotDelete")) return { ok: false, message: owner.t("donations.cannotDelete") };
    if (query.get("saved")) return { ok: true, message: owner.t(query.get("published") ? "donations.published" : "donations.saved", { title: query.get("saved")! }) };
    return { ok: true };
  });

const short = (cents: number | null) => (cents === null ? "" : centsToDecimal(cents).replace(/\.00$/, ""));

export const campaigns: Collection = {
  id: "campaigns",
  icon: "favorite",
  group: "content",
  permission: "donations",
  has,
  label: (c) => c.t("donations.campaigns"),
  addLabel: (c) => c.t("donations.addCampaign"),
  empty: (c) => c.t("donations.noCampaigns"),
  head: (c) => samplesIn(c, "campaigns"),
  filters: (c) => [
    { value: "open", label: c.t("donations.open") },
    { value: "draft", label: c.t("donations.draft") },
    { value: "closed", label: c.t("donations.ended") },
  ],
  list: async (c) => {
    const [all, { currency }] = await Promise.all([c.store.listCampaigns(c.app.id), settingsOf(c)]);
    return all.map((x) => ({
      id: String(x.id),
      title: x.title,
      subtitle: raised(c, x, currency),
      image: c.asset(x.imageAssetIds[0]),
      status: statusOf(c, x),
      meta: [c.t("donations.donors", { count: x.donorCount }), x.endsAt && c.t("donations.ends", { date: lastDay(c, x)! }), x.featured && c.t("donations.featured"), sampleBadge(c, x)],
      filters: [publicStatus(x, c.now) ?? "draft"],
      words: [x.summary],
    }));
  },
  detail: async (c, id) => {
    const x = idOf(id) ? await c.store.getCampaign(c.app.id, idOf(id)!) : null;
    if (!x) return null;
    const [{ currency }, given] = await Promise.all([settingsOf(c), c.store.listDonations({ appId: c.app.id, campaignId: x.id, statuses: ["paid", "refunded"], offset: 0, limit: 100 })]);
    const status = publicStatus(x, c.now);
    const progress = progressOf(x);
    return {
      title: x.title,
      subtitle: raised(c, x, currency),
      images: x.imageAssetIds.map(c.asset),
      status: statusOf(c, x),
      link: x.status === "draft" ? null : webLink(c, "campaign", x.id),
      sections: [
        {
          title: c.t("events.status"),
          text: c.t(status === null ? "donations.isDraft" : status === "open" ? "donations.isOpen" : "donations.isEnded"),
          facts: [
            fact(c.t("donations.statRaised"), price(c, x.raisedCents, currency)),
            fact(c.t("phoneBook.goalLabel"), price(c, x.goalCents, currency)),
            progress !== null && fact(c.t("phoneBook.progress"), `${Math.floor(progress * 100)}%`),
            fact(c.t("donations.donorsTitle"), count(c, x.donorCount)),
            x.featured && fact(c.t("donations.featured"), "✓"),
            fact(c.t("donations.endsOn"), lastDay(c, x)),
            fact(c.t("phoneBook.publishedOn"), day(c, x.publishedAt)),
            sampleFact(c, x),
          ],
        },
        {
          title: c.t("donations.goalAmounts"),
          facts: [
            fact(c.t("phoneBook.suggested"), x.presetCents.length ? joined(c, x.presetCents.map((p) => price(c, p, currency))) : null),
            fact(c.t("phoneBook.smallest"), price(c, x.minCents, currency)),
            fact(c.t("phoneBook.ownAmount"), c.t(x.allowCustomAmount ? "common.yes" : "common.no")),
          ],
        },
        { title: c.t("articles.summary"), text: x.summary },
        { title: c.t("donations.story"), text: paragraphs(x.story) },
        ...(given.total ? [{ title: null, facts: [sheetFact(c, `donations-${x.id}-${today(c)}.csv`, "donations")] }] : []),
        { title: c.t("phoneBook.latestDonations"), lines: given.items.map((d) => donationLine(c, d, d.anonymous ? `${d.donorName ?? c.t("donations.notGiven")} (${c.t("donations.anonymous")})` : (d.donorName ?? c.t("donations.notGiven")))) },
      ],
      actions: [
        ...(x.status === "draft" ? [{ id: "open", label: c.t("donations.publish"), tone: "primary" as const }] : []),
        ...(x.status !== "draft"
          ? [
              {
                id: "update",
                label: c.t("donations.sendUpdate"),
                tone: "primary" as const,
                fields: [
                  field.text("title", c.t("common.title"), { required: true, max: NOTIFICATION_TITLE_MAX, hint: c.t("donations.sendUpdateText") }),
                  field.long("body", c.t("donations.update"), { required: true, max: NOTIFICATION_BODY_MAX, hint: c.t(pushConfigured(c.app) ? "donations.updateHintPush" : "donations.updateHintInbox") }),
                ],
              },
            ]
          : []),
        ...(x.status === "open" ? [{ id: "closed", label: c.t("donations.close") }] : []),
        ...(x.status === "closed" ? [{ id: "open", label: c.t("donations.reopen"), tone: "primary" as const }] : []),
        ...(x.status !== "draft" ? [{ id: "draft", label: c.t("donations.backToDraft") }] : []),
        x.featured ? { id: "unfeature", label: c.t("donations.unfeature") } : { id: "feature", label: c.t("donations.feature") },
      ],
      canDelete: given.total === 0,
      deleteText: c.t("phoneBook.deleteNamed", { name: x.title }),
    };
  },
  files: {
    donations: async (c, id) => (idOf(id) && (await c.store.getCampaign(c.app.id, idOf(id)!)) ? exported(c, { campaignId: idOf(id)!, statuses: ["paid"] }, `donations-${id}-${today(c)}.csv`) : null),
  },
  form: async (c, id) => {
    const x = id === null ? null : idOf(id) ? ((await c.store.getCampaign(c.app.id, idOf(id)!)) ?? undefined) : undefined;
    if (x === undefined) return null;
    const { currency } = await settingsOf(c);
    return {
      values: {
        title: x?.title ?? "",
        story: x?.story ?? "",
        summary: x?.summary ?? "",
        goal: x ? short(x.goalCents) : "",
        min: x ? short(x.minCents) : "20",
        presets: (x?.presetCents ?? []).map(short).join(", "),
        allowCustom: !x || x.allowCustomAmount ? "on" : "",
        endsAt: endDateValue(x?.endsAt ?? null),
        publish: "",
      },
      pictures: { images: pictures(c, x?.imageAssetIds) },
      fields: [
        ...section(c.t("donations.campaign"), [
          field.text("title", c.t("common.title"), { required: true, max: CAMPAIGN_TITLE_MAX }),
          field.long("story", c.t("donations.story"), { required: true, max: CAMPAIGN_STORY_MAX, hint: c.t("donations.storyHint") }),
          field.long("summary", c.t("articles.summary"), { max: CAMPAIGN_SUMMARY_MAX, hint: c.t("donations.summaryHint") }),
        ]),
        ...section(c.t("donations.goalAmounts"), [
          field.money("goal", c.t("phoneBook.goalLabel"), { unit: currency, hint: c.t("donations.goalHint") }),
          field.money("min", c.t("phoneBook.smallest"), { unit: currency }),
          field.text("presets", c.t("phoneBook.suggested"), { unit: currency, hint: c.t("donations.presetsHint") }),
          field.switch("allowCustom", c.t("donations.allowCustom")),
          field.date("endsAt", c.t("donations.endsOn"), { hint: c.t("donations.endsOnHint") }),
        ]),
        ...section(c.t("events.pictures"), [field.pictures("images", c.t("events.pictures"), CAMPAIGN_IMAGES_MAX)]),
        ...(!x || x.status === "draft" ? section(c.t("events.status"), [field.switch("publish", c.t("donations.publish"), { hint: c.t("donations.isDraft") })]) : []),
      ],
    };
  },
  save: {
    action: answered((data) => saveCampaignAction({}, data)),
    data: async (c, sent, id, data) => {
      if (sent.values.publish === "on") data.set("intent", "publish");
      const x = idOf(id) ? await c.store.getCampaign(c.app.id, idOf(id)!) : null;
      removedImages(sent, data, x?.imageAssetIds ?? []);
    },
  },
  remove: { action: answered(deleteCampaignAction) },
  acts: {
    ...samplesOut("campaigns"),
    ...Object.fromEntries(["open", "closed", "draft"].map((status) => [status, { action: answered(setCampaignStatusAction), data: (_c: Content, _id: string, _v: unknown, data: FormData) => data.set("status", status) }])),
    feature: { action: answered(setCampaignFeaturedAction), data: (_c, _id, _v, data) => data.set("featured", "on") },
    unfeature: { action: answered(setCampaignFeaturedAction), data: (_c, _id, _v, data) => data.set("featured", "off") },
    update: { action: saves(sendCampaignUpdateAction) },
  },
};

/** The most donations read, as the Donors page. */
const DONATIONS_READ = 10_000;
const gifts = async (c: Content) => (await c.store.listDonations({ appId: c.app.id, statuses: ["paid"], offset: 0, limit: DONATIONS_READ })).items;
/** An email address as the ID of its page. */
const donorId = (email: string) => Buffer.from(email).toString("base64url");

/** Donations as a spreadsheet, as the Donations page exports them. */
const today = (c: Content) => c.now.toISOString().slice(0, 10);
const DONATIONS_EXPORTED = 50_000;
const exported = async (c: Content, which: { campaignId?: number; statuses?: DonationStatus[] }, name: string) =>
  csvFile(name, donationsCsv((await c.store.listDonations({ appId: c.app.id, ...which, offset: 0, limit: DONATIONS_EXPORTED })).items, c.k));

export const donors: Collection = {
  id: "donors",
  icon: "groups",
  group: "requests",
  permission: "donations",
  has,
  label: (c) => c.t("donations.donorsTitle"),
  empty: (c) => c.t("donations.noDonors"),
  head: async (c) => {
    const { total } = await c.store.listDonations({ appId: c.app.id, offset: 0, limit: 1 });
    return total ? [{ title: null, facts: [sheetFact(c, `donations-${today(c)}.csv`, "paid", `${c.t("school.downloadCsv")}: ${c.t("donations.known.paid")}`), sheetFact(c, `donations-all-${today(c)}.csv`, "all", `${c.t("school.downloadCsv")}: ${c.t("common.all")}`)] }] : [];
  },
  files: {
    paid: (c) => exported(c, { statuses: ["paid"] }, `donations-${today(c)}.csv`),
    all: (c) => exported(c, {}, `donations-all-${today(c)}.csv`),
  },
  list: async (c) => {
    const [all, { currency }] = await Promise.all([gifts(c), settingsOf(c)]);
    return donorsOf(all).map((d) => ({
      id: donorId(d.email),
      title: d.name ?? d.email,
      subtitle: c.t("donations.givenTotal", { count: d.donations, amount: price(c, d.totalCents, currency)! }),
      meta: [d.campaigns.join(", "), day(c, d.lastAt)],
      words: [d.email, d.phone],
    }));
  },
  detail: async (c, id) => {
    const [all, { currency }] = await Promise.all([gifts(c), settingsOf(c)]);
    const d = donorsOf(all).find((x) => donorId(x.email) === id);
    if (!d) return null;
    const own = all.filter((x) => x.donorEmail === d.email);
    return {
      title: d.name ?? d.email,
      subtitle: c.t("donations.givenTotal", { count: d.donations, amount: price(c, d.totalCents, currency)! }),
      sections: [
        { title: null, facts: person(c, d, c.t("common.name")) },
        {
          title: c.t("donations.given"),
          facts: [
            fact(c.t("donations.given"), price(c, d.totalCents, currency)),
            fact(c.t("donations.donations"), count(c, d.donations)),
            fact(c.t("phoneBook.firstDonation"), dayTime(c, d.firstAt)),
            fact(c.t("donations.lastDonation"), dayTime(c, d.lastAt)),
            fact(c.t("donations.campaigns"), d.campaigns.join(", ")),
          ],
        },
        { title: c.t("donations.donations"), lines: own.map((x) => donationLine(c, x, x.anonymous ? `${x.campaignTitle} (${c.t("donations.anonymous")})` : x.campaignTitle)), facts: own.map((x) => fact(c.t("phoneBook.receipt", { reference: donationReference(x) }), receiptUrl(c.owner.deps.baseUrl, x.receiptCode), "link")) },
      ],
    };
  },
};

export const donationSettings: Collection = {
  id: "donation-settings",
  icon: "settings",
  group: "settings",
  permission: "donations",
  has,
  single: true,
  label: (c) => c.t("donations.inApp"),
  form: async (c) => {
    const [s, given] = await Promise.all([settingsOf(c), c.store.listDonations({ appId: c.app.id, statuses: ["paid", "refunded"], offset: 0, limit: 1 })]);
    // Once donations came in the currency stays.
    const locked = given.total > 0;
    const all = currencies(c);
    return {
      values: { currency: s.currency, iosMode: s.iosMode },
      fields: [
        field.select("currency", c.t("shop.currency"), locked ? all.filter((o) => o.value === s.currency) : all, { required: true, hint: c.t(locked ? "donations.currencyLocked" : "donations.currencyHint") }),
        field.select(
          "iosMode",
          c.t("donations.onIphone"),
          [
            { value: "browser", label: c.t("donations.iosBrowser") },
            { value: "off", label: c.t("donations.iosOff") },
          ],
          { required: true, hint: `${c.t("donations.iosBrowser")}: ${c.t("donations.iosBrowserHint")}\n${c.t("donations.iosOff")}: ${c.t("donations.iosOffHint")}` },
        ),
      ],
    };
  },
  save: { action: saves(saveDonationSettingsAction) },
};
