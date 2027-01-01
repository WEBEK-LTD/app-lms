import { replyInquiryAction, saveListingAction, saveOfficeAction, setInquiryStatusAction, setListingFeaturedAction, setListingStatusAction } from "@/app/actions/listings";
import { centsToDecimal } from "../../../catalog/money";
import type { App, Listing, ListingInquiryRow, ListingStatus } from "../../../data/types";
import { linkFor, yallappLinkBase } from "../../../links/table";
import { listingDescriptionHtml } from "../../../listings/html";
import { LISTING_IMAGES_MAX, OFFICE_REPLY_MAX } from "../../../listings/forms";
import { htmlToText } from "../../../mailing/sanitize";
import { AREA_UNITS, areaSymbol, isPropertyType, LISTING_CURRENCIES, listingSettingsFor, PROPERTY_TYPES } from "../../../listings/types";
import { count, dayTime, fact, field, idOf, joined, orderedPhotos, person, pictures, price, saves, section } from "../build";
import type { Collection, Content, Tone } from "../types";
import { samplesIn, samplesOut } from "./papers";

/** 315 Real estate (10.7): the homes, the inquiries about them and the office's settings, as Dashboard › Listings and Inquiries have them. */

const has = (app: App) => app.connector?.kind === "listings";
const officeOf = async (c: Content) => listingSettingsFor(c.app, await c.store.getListingSettings(c.app.id));
const typeName = (c: Content, key: string) => (isPropertyType(key) ? c.t(`listings.types.${key}`) : key);
const utc = (c: Content, at: Date) => c.t("listings.utc", { time: dayTime(c, at)! });

const STATUS: Record<ListingStatus, Tone> = { draft: "neutral", published: "good", archived: "warn" };
const statusOf = (c: Content, l: Listing) => ({ label: c.t(`listings.${l.status}`), tone: STATUS[l.status] });
/** What can be done from each status, the dashboard's words for it. */
const STEPS = {
  draft: [
    ["published", "listings.publish"],
    ["archived", "listings.archive"],
  ],
  published: [
    ["draft", "listings.unpublish"],
    ["archived", "listings.archive"],
  ],
  archived: [
    ["published", "listings.publishAgain"],
    ["draft", "listings.toDrafts"],
  ],
} as const;
const STATUS_TEXT = { draft: "listings.isDraft", published: "listings.isPublished", archived: "listings.isArchived" } as const;

const listingPrice = (c: Content, l: Listing) => {
  const amount = price(c, l.priceCents, l.currency)!;
  return l.purpose === "rent" && l.pricePeriod ? c.t("listings.pricePer", { price: amount, period: l.pricePeriod }) : amount;
};
/** The description as people read it: its simple formatting as plain lines. */
const wordsOf = (description: string) => (/<[a-z]/i.test(description) ? htmlToText(listingDescriptionHtml(description)).trim() : description);
const text = (value: number | null | undefined) => (value === null || value === undefined ? "" : String(value));

const listings: Collection = {
  id: "listings",
  icon: "home_work",
  group: "content",
  permission: "catalog",
  has,
  label: (c) => c.t("listings.title"),
  addLabel: (c) => c.t("listings.add"),
  empty: (c) => c.t("phoneStay.noListings"),
  head: (c) => samplesIn(c, "listings"),
  filters: (c) => [
    { value: "published", label: c.t("listings.filterPublished") },
    { value: "draft", label: c.t("listings.filterDrafts") },
    { value: "archived", label: c.t("listings.filterArchived") },
    { value: "sale", label: c.t("listings.forSale") },
    { value: "rent", label: c.t("listings.forRent") },
  ],
  list: async (c) => {
    const [all, office] = await Promise.all([c.store.listListings(c.app.id), officeOf(c)]);
    return all.map((l) => ({
      id: String(l.id),
      title: l.title,
      subtitle: joined(c, [listingPrice(c, l), typeName(c, l.type), [l.district, l.city].filter(Boolean).join(", ")]),
      image: c.asset(l.imageAssetIds[0]),
      status: statusOf(c, l),
      meta: [c.t(l.purpose === "rent" ? "listings.forRent" : "listings.forSale"), l.area !== null && `${count(c, l.area)} ${areaSymbol(office.areaUnit)}`, l.reference, l.featured && c.t("listings.featured"), l.sample && c.t("samples.badge")],
      filters: [l.status, l.purpose],
      words: [l.address, ...l.features],
    }));
  },
  detail: async (c, id) => {
    const l = idOf(id) ? await c.store.getListing(c.app.id, idOf(id)!) : null;
    if (!l) return null;
    const office = await officeOf(c);
    return {
      title: l.title,
      subtitle: listingPrice(c, l),
      images: l.imageAssetIds.map(c.asset),
      status: statusOf(c, l),
      // A draft or an archived one isn't in the app: its link would open nothing.
      link: l.status === "published" ? linkFor(yallappLinkBase(c.owner.deps.baseUrl, c.app.id), "listing", l.id) : null,
      sections: [
        {
          title: c.t("listings.basics"),
          facts: [
            fact(c.t("common.status"), c.t(STATUS_TEXT[l.status])),
            fact(c.t("listings.purpose"), c.t(l.purpose === "rent" ? "listings.forRent" : "listings.forSale")),
            fact(c.t("listings.propertyType"), typeName(c, l.type)),
            fact(c.t("listings.reference"), l.reference, "code"),
            l.featured && fact(c.t("listings.featured"), "✓"),
          ],
        },
        { title: c.t("listings.formPrice"), facts: [fact(c.t("listings.price"), listingPrice(c, l)), l.negotiable && fact(c.t("listings.negotiable"), "✓")] },
        { title: c.t("common.description"), text: wordsOf(l.description) },
        {
          title: c.t("listings.location"),
          facts: [
            fact(c.t("listings.city"), l.city),
            fact(c.t("listings.district"), l.district),
            fact(c.t("listings.address"), l.address, "map"),
            l.latitude !== null && l.longitude !== null && fact(c.t("phoneStay.onMap"), `${l.latitude}, ${l.longitude}`, "map"),
          ],
        },
        {
          title: c.t("listings.details"),
          facts: [
            fact(c.t("listings.area", { unit: areaSymbol(office.areaUnit) }), l.area === null ? null : count(c, l.area)),
            fact(c.t("listings.bedrooms"), l.bedrooms),
            fact(c.t("listings.bathrooms"), l.bathrooms),
            fact(c.t("listings.floor"), l.floor),
            fact(c.t("listings.yearBuilt"), l.yearBuilt),
            l.furnished !== null && fact(c.t("listings.furnished"), c.t(l.furnished ? "common.yes" : "common.no")),
            fact(c.t("listings.video"), l.videoUrl, "link"),
          ],
        },
        { title: c.t("listings.features"), lines: l.features.map((title) => ({ title })) },
        { title: c.t("phoneStay.when"), facts: [fact(c.t("listings.published"), l.publishedAt && utc(c, l.publishedAt)), fact(c.t("phoneStay.addedOn"), utc(c, l.createdAt)), fact(c.t("phoneStay.changedOn"), utc(c, l.updatedAt))] },
      ],
      actions: [
        ...STEPS[l.status].map(([status, key]) => ({ id: status, label: c.t(key), tone: status === "published" ? ("primary" as const) : ("plain" as const) })),
        l.featured ? { id: "unfeature", label: c.t("listings.unfeature") } : { id: "feature", label: c.t("listings.markFeatured") },
      ],
    };
  },
  form: async (c, id) => {
    const l = id === null ? null : idOf(id) ? await c.store.getListing(c.app.id, idOf(id)!) : null;
    if (id !== null && !l) return null;
    const [office, media] = await Promise.all([officeOf(c), c.store.listMediaFiles(c.app.id, { kind: "image", status: "ready", limit: 300 })]);
    const currency = l?.currency ?? office.currency;
    return {
      values: {
        ...(l ? {} : { intent: "publish" }),
        title: l?.title ?? "",
        purpose: l?.purpose ?? "sale",
        type: l?.type ?? "",
        reference: l?.reference ?? "",
        description: l?.description ?? "",
        price: l ? centsToDecimal(l.priceCents).replace(/\.00$/, "") : "",
        currency,
        period: l?.pricePeriod ?? "month",
        negotiable: l?.negotiable ? "on" : "",
        city: l?.city ?? "",
        district: l?.district ?? "",
        address: l?.address ?? "",
        "place.lat": text(l?.latitude),
        "place.lng": text(l?.longitude),
        area: text(l?.area),
        bedrooms: text(l?.bedrooms),
        bathrooms: text(l?.bathrooms),
        floor: text(l?.floor),
        yearBuilt: text(l?.yearBuilt),
        furnished: l?.furnished === null || l?.furnished === undefined ? "" : l.furnished ? "yes" : "no",
        features: (l?.features ?? []).join("\n"),
        videoUrl: l?.videoUrl ?? "",
      },
      pictures: { images: pictures(c, l?.imageAssetIds) },
      fields: [
        ...section(c.t("listings.photos"), [
          field.pictures("images", c.t("listings.photos"), LISTING_IMAGES_MAX, { ordered: true, hint: c.t("phoneStay.photosHint") }),
          // The photos already in the app's Media, added after the others.
          media.length > 0 && field.checks("media", c.t("media.chooseFrom"), media.map((m) => ({ value: `media_${m.id}`, label: m.name }))),
        ]),
        ...section(c.t("listings.basics"), [
          // The dashboard's two buttons for a new one.
          l === null &&
            field.select("intent", c.t("common.status"), [
              { value: "publish", label: c.t("listings.published") },
              { value: "draft", label: c.t("listings.draft") },
            ]),
          field.text("title", c.t("common.title"), { required: true, max: 150 }),
          field.select("purpose", c.t("listings.purpose"), [
            { value: "sale", label: c.t("listings.forSale") },
            { value: "rent", label: c.t("listings.forRent") },
          ]),
          field.select("type", c.t("listings.propertyType"), [{ value: "", label: c.t("listings.chooseType") }, ...PROPERTY_TYPES.map((x) => ({ value: x.key, label: typeName(c, x.key) }))], { required: true }),
          field.text("reference", c.t("listings.reference"), { max: 40, hint: c.t("listings.referenceHint") }),
          field.long("description", c.t("common.description"), { max: 10_000, hint: c.t("listings.descriptionHint") }),
        ]),
        ...section(c.t("listings.formPrice"), [
          field.money("price", c.t("listings.price"), { required: true }),
          field.select("currency", c.t("shop.currency"), LISTING_CURRENCIES.map((v) => ({ value: v, label: v }))),
          field.select(
            "period",
            c.t("listings.rentPer"),
            [
              { value: "month", label: c.t("listings.month") },
              { value: "year", label: c.t("listings.year") },
            ],
            { when: { field: "purpose", is: ["rent"] } },
          ),
          field.switch("negotiable", c.t("listings.negotiable"), { hint: c.t("listings.negotiableHint") }),
        ]),
        ...section(c.t("listings.location"), [
          field.text("city", c.t("listings.city"), { required: true, max: 80 }),
          field.text("district", c.t("listings.district"), { max: 80, hint: c.t("listings.districtHint") }),
          field.text("address", c.t("listings.address"), { max: 200, hint: c.t("listings.addressHint") }),
          field.place("place", c.t("phoneStay.onMap"), { hint: c.t("listings.latitudeHint") }),
        ]),
        ...section(c.t("listings.details"), [
          field.decimal("area", c.t("listings.area", { unit: areaSymbol(office.areaUnit) })),
          field.whole("bedrooms", c.t("listings.bedrooms")),
          field.whole("bathrooms", c.t("listings.bathrooms")),
          // Text, not a whole number: a basement is below 0.
          field.text("floor", c.t("listings.floor"), { hint: c.t("listings.floorHint") }),
          field.whole("yearBuilt", c.t("listings.yearBuilt")),
          field.select("furnished", c.t("listings.furnished"), [
            { value: "", label: c.t("listings.notSet") },
            { value: "yes", label: c.t("common.yes") },
            { value: "no", label: c.t("common.no") },
          ]),
          field.long("features", c.t("listings.features"), { hint: c.t("listings.featuresHint") }),
          field.url("videoUrl", c.t("listings.video"), { hint: c.t("listings.videoHint") }),
        ]),
      ],
    };
  },
  save: {
    // The place's two numbers are one field here.
    action: async (data) => {
      const state = await saveListingAction({}, data);
      const names: Record<string, string> = { latitude: "place.lat", longitude: "place.lng" };
      return state.errors ? { ...state, errors: Object.fromEntries(Object.entries(state.errors).map(([name, said]) => [names[name] ?? name, said])) } : state;
    },
    data: (_c, sent, _id, data) => {
      data.set("latitude", sent.values["place.lat"] ?? "");
      data.set("longitude", sent.values["place.lng"] ?? "");
      orderedPhotos(sent, data);
      for (const [name, value] of Object.entries(sent.values)) if (name.startsWith("media_") && value === "on") data.append("mediaImage", name.slice("media_".length));
    },
  },
  acts: {
    ...samplesOut("listings"),
    ...Object.fromEntries((["draft", "published", "archived"] as const).map((status) => [status, { action: setListingStatusAction, data: (_c: Content, _id: string, _v: unknown, data: FormData) => data.set("status", status) }])),
    feature: { action: setListingFeaturedAction, data: (_c, _id, _v, data) => data.set("featured", "on") },
    unfeature: { action: setListingFeaturedAction, data: (_c, _id, _v, data) => data.set("featured", "off") },
  },
};

const inquiries: Collection = {
  id: "listing-inquiries",
  icon: "chat",
  group: "requests",
  permission: "messages",
  has,
  label: (c) => c.t("listings.inquiries"),
  empty: (c) => c.t("listings.noOpen"),
  filters: (c) => [
    { value: "open", label: c.t("listings.open") },
    { value: "closed", label: c.t("listings.closed") },
  ],
  searches: true,
  pages: async (c, q) => {
    const search = q.search?.toLowerCase() ?? null;
    const [found, all] = await Promise.all([
      // The store doesn't search them: the names, homes and last messages of the latest thousand are looked through here.
      c.store.listListingInquiries({ appId: c.app.id, ...(q.filter ? { status: q.filter as "open" | "closed" } : {}), offset: search ? 0 : (q.page - 1) * q.perPage, limit: search ? 1000 : q.perPage }),
      c.store.listListings(c.app.id),
    ]);
    const homes = new Map(all.map((l) => [l.id, l]));
    const users = new Map((await Promise.all([...new Set(found.items.map((i) => i.userId))].map((id) => c.store.getHostedUser(c.app.id, id)))).flatMap((u) => (u ? [[u.id, u] as const] : [])));
    const name = (i: ListingInquiryRow) => users.get(i.userId)?.name ?? c.t("listings.appUser");
    const home = (i: ListingInquiryRow) => homes.get(i.listingId)?.title ?? c.t("listings.listingRemoved");
    const items = search ? found.items.filter((i) => [name(i), users.get(i.userId)?.phone, home(i), i.lastMessage?.text].some((x) => x?.toLowerCase().includes(search))) : found.items;
    return {
      total: search ? items.length : found.total,
      rows: (search ? items.slice((q.page - 1) * q.perPage, q.page * q.perPage) : items).map((i) => ({
        id: String(i.id),
        title: name(i),
        subtitle: i.lastMessage ? (i.lastMessage.from === "office" ? c.t("listings.youWrote", { text: i.lastMessage.text }) : i.lastMessage.text) : null,
        image: c.asset(homes.get(i.listingId)?.imageAssetIds[0]),
        status: i.status === "open" ? { label: c.t("listings.open"), tone: "good" as const } : { label: c.t("listings.closed"), tone: "neutral" as const },
        meta: [home(i), utc(c, i.updatedAt), i.unreadByOffice > 0 && c.t("listings.newCount", { count: i.unreadByOffice })],
        waiting: i.unreadByOffice > 0,
      })),
    };
  },
  detail: async (c, id) => {
    const i = idOf(id) ? await c.store.getListingInquiry(c.app.id, idOf(id)!) : null;
    if (!i) return null;
    // Opening it marks the person's messages as read, as its page does.
    if (!c.app.movedAt) await c.store.markListingInquiryRead(c.app.id, i.id, "user", c.now);
    const [messages, home, user, office] = await Promise.all([c.store.listListingInquiryMessages(c.app.id, i.id), c.store.getListing(c.app.id, i.listingId), c.store.getHostedUser(c.app.id, i.userId), officeOf(c)]);
    const name = user?.name ?? c.t("listings.appUser");
    return {
      title: name,
      subtitle: home?.title ?? c.t("listings.aboutRemoved"),
      images: [c.asset(home?.imageAssetIds[0])],
      status: i.status === "open" ? { label: c.t("listings.open"), tone: "good" } : { label: c.t("listings.closed"), tone: "neutral" },
      sections: [
        {
          title: c.t("listings.messagesTitle"),
          lines: messages.map((m) => ({ title: joined(c, [m.from === "office" ? office.contactName : name, utc(c, m.createdAt), m.from === "office" && m.readAt && c.t("listings.seen")]), detail: m.text })),
        },
        { title: c.t("phoneStay.contact"), facts: person(c, user, c.k("Name")) },
        {
          title: c.t("listings.listing"),
          facts: home
            ? [
                fact(c.t("common.title"), home.title),
                fact(c.t("listings.price"), listingPrice(c, home)),
                fact(c.t("listings.reference"), home.reference, "code"),
                fact(c.t("common.status"), c.t(`listings.${home.status}`)),
              ]
            : [],
        },
        { title: null, text: c.t(i.status === "open" ? "listings.closeText" : "listings.reopenText") },
      ],
      actions: [
        { id: "reply", label: c.t("listings.sendReply"), tone: "primary", fields: [field.long("message", c.t("listings.yourReply"), { required: true, max: OFFICE_REPLY_MAX, hint: c.t("listings.replyHint") })] },
        i.status === "open" ? { id: "close", label: c.t("listings.closeConversation") } : { id: "reopen", label: c.t("listings.reopenConversation") },
      ],
    };
  },
  acts: {
    reply: { action: saves(replyInquiryAction) },
    close: { action: setInquiryStatusAction, data: (_c, _id, _v, data) => data.set("status", "closed") },
    reopen: { action: setInquiryStatusAction, data: (_c, _id, _v, data) => data.set("status", "open") },
  },
};

const office: Collection = {
  id: "listing-office",
  icon: "settings",
  group: "settings",
  permission: "catalog",
  has,
  single: true,
  label: (c) => c.t("listings.office"),
  form: async (c) => {
    const s = await officeOf(c);
    return {
      values: {
        contactName: s.contactName,
        contactPhone: s.contactPhone ?? "",
        contactWhatsapp: s.contactWhatsapp ?? "",
        contactEmail: s.contactEmail ?? "",
        currency: s.currency,
        areaUnit: s.areaUnit,
        messages: s.messages ? "on" : "",
      },
      fields: [
        field.text("contactName", c.t("listings.officeName"), { required: true, max: 120 }),
        field.phone("contactPhone", c.t("common.phone")),
        field.phone("contactWhatsapp", "WhatsApp"),
        field.email("contactEmail", c.t("listings.officeEmail"), { max: 191 }),
        field.select("currency", c.t("listings.defaultCurrency"), LISTING_CURRENCIES.map((v) => ({ value: v, label: v }))),
        field.select("areaUnit", c.t("listings.areaUnit"), AREA_UNITS.map((u) => ({ value: u.key, label: c.t(`listings.units.${u.key}`) }))),
        field.switch("messages", c.t("listings.messages"), { hint: c.t("listings.messagesHint") }),
      ],
    };
  },
  save: { action: saves(saveOfficeAction) },
};

export const LISTINGS: Collection[] = [listings, inquiries, office];
