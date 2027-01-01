import { cancelTicketAction, deleteEventAction, deleteTicketTypeAction, saveEventAction, saveEventSettingsAction, saveTicketTypeAction, setEventStatusAction } from "@/app/actions/events";
import { centsToDecimal } from "../../../catalog/money";
import type { App, EventRecord } from "../../../data/types";
import { attendeesCsv, attendeesOf, type AttendeeRow } from "../../../events/attendees";
import { EVENT_ADDRESS_MAX, EVENT_CATEGORY_MAX, EVENT_DESCRIPTION_MAX, EVENT_IMAGES_MAX, EVENT_ORGANISER_MAX, EVENT_TITLE_MAX, EVENT_VENUE_MAX, localDateTimeValue, TICKET_TYPE_NAME_MAX } from "../../../events/forms";
import { eventSettingsOf, loadEvents, onlineOnly, phaseOf, placesLeft, type EventsData } from "../../../events/service";
import { count, dayTime, fact, field, idOf, joined, person, pictures, price, saves, section } from "../build";
import type { Collection, Content, Runs, Status, Tone } from "../types";
import { currencies, landing, onlyIf, paragraphs, removedImages, sampleBadge, sampleFact, webLink, when, zones } from "./book-shared";
import { csvFile, samplesIn, samplesOut, sheetFact, slug } from "./papers";

/** 315 Events & tickets (28): events with their ticket types and attendees, and the event settings, as Dashboard › Events has them. */

const has = (app: App) => app.connector?.kind === "events";

const load = (c: Content) => loadEvents(c.store, c.app, c.now);
const eventOf = (data: EventsData, id: string | null) => data.events.find((e) => e.id === idOf(id)) ?? null;

function statusOf(c: Content, e: EventRecord): Status {
  if (e.status === "cancelled") return { label: c.t("events.cancelled"), tone: "bad" };
  if (e.status === "draft") return { label: c.t("events.draft"), tone: "warn" };
  return phaseOf(e, c.now) === "ended" ? { label: c.t("events.ended"), tone: "neutral" } : { label: c.t("events.published"), tone: "good" };
}

const groupOf = (e: EventRecord, now: Date): keyof typeof ORDER => (e.status === "draft" ? "draft" : e.endAt.getTime() <= now.getTime() ? "past" : "upcoming");
const ORDER = { upcoming: 0, draft: 1, past: 2 } as const;

const answered = (action: Runs): Runs =>
  landing("/dashboard/events", action, (query, owner) => {
    if (query.get("error")) return { ok: false, message: query.get("error")! };
    if (query.get("cancelled") !== null) return { ok: true, message: owner.t("events.cancelledTold", { count: Number(query.get("cancelled")) }) };
    if (query.get("saved")) return { ok: true, message: query.get("told") ? owner.t("events.savedTold", { count: Number(query.get("told")) }) : owner.t("events.saved") };
    return { ok: true };
  });

/** The map position is one field on the phone and two in the dashboard's form. */
const saveEvent: Runs = answered(async (data) => {
  const state = await saveEventAction({}, data);
  const place = state.errors?.latitude ?? state.errors?.longitude;
  return place ? { ...state, errors: { ...state.errors, place } } : state;
});

export const events: Collection = {
  id: "events",
  icon: "event",
  group: "content",
  permission: "events",
  has,
  label: (c) => c.t("events.title"),
  addLabel: (c) => c.t("events.add"),
  empty: (c) => c.t("events.noEvents"),
  head: (c) => samplesIn(c, "events"),
  filters: (c) => [
    { value: "upcoming", label: c.t("events.comingUp") },
    { value: "draft", label: c.t("events.drafts") },
    { value: "past", label: c.t("events.past") },
  ],
  list: async (c) => {
    const data = await load(c);
    // Coming up soonest first, then drafts, then past ones newest first.
    const sorted = [...data.events].sort((a, b) => {
      const [x, y] = [groupOf(a, c.now), groupOf(b, c.now)];
      return ORDER[x] - ORDER[y] || (x === "past" ? b.startAt.getTime() - a.startAt.getTime() : a.startAt.getTime() - b.startAt.getTime());
    });
    return sorted.map((e) => {
      const left = placesLeft(data, e).event;
      const sold = data.types.filter((t) => t.eventId === e.id).reduce((sum, t) => sum + (data.taken.get(t.id) ?? 0), 0);
      return {
        id: String(e.id),
        title: e.title,
        subtitle: joined(c, [when(c, e.startAt, data.settings.timeZone), e.venueName ?? c.t("events.online")]),
        image: c.asset(e.imageAssetIds[0]),
        status: statusOf(c, e),
        meta: [c.t("events.tickets", { count: sold }), left !== null && c.t("events.left", { count: count(c, left) }), e.category, sampleBadge(c, e)],
        filters: [groupOf(e, c.now)],
        words: [e.organiser, e.venueAddress],
      };
    });
  },
  detail: async (c, id) => {
    const data = await load(c);
    const e = eventOf(data, id);
    if (!e) return null;
    const { timeZone, currency } = data.settings;
    const types = data.types.filter((t) => t.eventId === e.id);
    const left = placesLeft(data, e);
    const attendees = await attendeesOf(c.store, c.app, e);
    const counted = attendees.filter((a) => a.status !== "Cancelled");
    const revenue = counted.reduce((sum, a) => sum + a.ticket.priceCents, 0);
    const over = phaseOf(e, c.now) === "ended";
    return {
      title: e.title,
      subtitle: joined(c, [when(c, e.startAt, timeZone), e.venueName ?? c.t("events.online")]),
      images: e.imageAssetIds.map(c.asset),
      status: statusOf(c, e),
      link: e.status === "draft" ? null : webLink(c, "event", e.id),
      sections: [
        {
          title: c.t("events.status"),
          text: c.t(e.status === "published" ? "events.isPublished" : e.status === "cancelled" ? "events.isCancelled" : "events.isDraft"),
          facts: [
            fact(c.t("events.statTickets"), count(c, counted.length)),
            fact(c.t("events.statCheckedIn"), count(c, attendees.filter((a) => a.status === "Used").length)),
            fact(c.t("events.statLeft"), left.event === null ? c.t("events.noLimit") : count(c, left.event)),
            fact(c.t("events.statSales"), revenue ? price(c, revenue, currency) : c.t("common.free")),
            sampleFact(c, e),
            attendees.length > 0 && sheetFact(c, `attendees-${slug(e.title, "event")}.csv`, "attendees"),
          ],
        },
        { title: c.t("events.when"), facts: [fact(c.t("events.starts"), dayTime(c, e.startAt, timeZone)), fact(c.t("events.ends"), dayTime(c, e.endAt, timeZone)), fact(c.t("phoneBook.timeZone"), timeZone)] },
        {
          title: c.t("events.where"),
          facts: [
            fact(c.t("events.venue"), e.venueName ?? c.t("events.online")),
            fact(c.t("events.address"), e.venueAddress, "map"),
            e.latitude !== null && e.longitude !== null && fact(c.t("phoneBook.mapPosition"), `${e.latitude}, ${e.longitude}`, "map"),
            fact(c.t("events.onlineLink"), e.onlineUrl, "link"),
          ],
        },
        {
          title: c.t("events.event"),
          facts: [
            fact(c.t("events.category"), e.category),
            fact(c.t("events.organiser"), e.organiser),
            fact(c.t("events.placesTotal"), e.capacity === null ? c.t("events.noLimit") : count(c, e.capacity)),
            fact(c.t("phoneBook.publishedOn"), dayTime(c, e.publishedAt, timeZone)),
          ],
        },
        { title: c.t("common.description"), text: paragraphs(e.description) },
        {
          title: c.t("events.ticketTypes"),
          text: types.length === 0 ? c.t("events.noTypes") : onlineOnly(e) && types.some((t) => t.priceCents > 0) ? c.t("events.onlineIphone") : null,
          lines: types.map((t) => typeLine(c, data, e, t.id)),
        },
      ],
      children: [
        { collection: "ticket-types", label: c.t("events.ticketTypes"), count: types.length },
        { collection: "attendees", label: c.t("events.attendees"), count: counted.length },
      ],
      actions: [
        ...(e.status === "draft" ? [{ id: "published", label: c.t("events.publish"), tone: "primary" as const }] : []),
        ...(e.status === "published" && counted.length === 0 ? [{ id: "draft", label: c.t("events.unpublish") }] : []),
        ...(e.status === "published" && !over ? [{ id: "cancelled", label: c.t("events.cancelEvent"), tone: "danger" as const, confirm: c.t("events.cancelNote") }] : []),
      ],
      // As the dashboard: not while people hold tickets, nor once any were paid for.
      canDelete: e.status !== "cancelled" && counted.length === 0 && !attendees.some((a) => a.ticket.orderId !== null),
      deleteText: c.t("phoneBook.deleteNamed", { name: e.title }),
    };
  },
  files: {
    attendees: async (c, id) => {
      const e = eventOf(await load(c), id);
      return e && csvFile(`attendees-${slug(e.title, "event")}.csv`, await attendeesCsv(c.store, c.app, e, c.k));
    },
  },
  form: async (c, id) => {
    const data = await load(c);
    const e = id === null ? null : (eventOf(data, id) ?? undefined);
    if (e === undefined) return null;
    const { timeZone } = data.settings;
    const used = [...new Set(data.events.map((x) => x.category).filter((x): x is string => Boolean(x)))].sort();
    return {
      values: {
        title: e?.title ?? "",
        category: e?.category ?? "",
        description: e?.description ?? "",
        organiser: e ? (e.organiser ?? "") : (c.app.appName ?? ""),
        startAt: localDateTimeValue(e?.startAt ?? null, timeZone),
        endAt: localDateTimeValue(e?.endAt ?? null, timeZone),
        venueName: e?.venueName ?? "",
        venueAddress: e?.venueAddress ?? "",
        "place.lat": e?.latitude == null ? "" : String(e.latitude),
        "place.lng": e?.longitude == null ? "" : String(e.longitude),
        onlineUrl: e?.onlineUrl ?? "",
        capacity: e?.capacity == null ? "" : String(e.capacity),
        publish: "",
      },
      pictures: { images: pictures(c, e?.imageAssetIds) },
      fields: [
        ...section(c.t("events.event"), [
          field.text("title", c.t("common.title"), { required: true, max: EVENT_TITLE_MAX }),
          field.text("category", c.t("events.category"), { max: EVENT_CATEGORY_MAX, hint: used.length ? c.t("phoneBook.usedCategories", { names: used.join(", ") }) : c.t("events.categoryHint") }),
          field.long("description", c.t("common.description"), { required: true, max: EVENT_DESCRIPTION_MAX, hint: c.t("events.descriptionHint") }),
          field.text("organiser", c.t("events.organiser"), { max: EVENT_ORGANISER_MAX, hint: c.t("events.organiserHint") }),
        ]),
        ...section(c.t("events.when"), [
          field.datetime("startAt", c.t("events.starts"), { required: true, hint: c.t("events.whenHint").replace(/<zone>.*?<\/zone>/, timeZone) }),
          field.datetime("endAt", c.t("events.ends"), { required: true }),
        ]),
        ...section(c.t("events.where"), [
          field.text("venueName", c.t("events.venue"), { max: EVENT_VENUE_MAX, hint: c.t("events.whereHint") }),
          field.text("venueAddress", c.t("events.address"), { max: EVENT_ADDRESS_MAX }),
          field.place("place", c.t("phoneBook.mapPosition")),
          field.url("onlineUrl", c.t("events.onlineLink"), { hint: c.t("events.onlineLinkHint") }),
        ]),
        ...section(c.t("events.places"), [field.whole("capacity", c.t("events.placesTotal"), { hint: c.t("events.placesHint") })]),
        ...section(c.t("events.pictures"), [field.pictures("images", c.t("events.pictures"), EVENT_IMAGES_MAX)]),
        ...(!e || e.status === "draft" ? section(c.t("events.status"), [field.switch("publish", c.t("events.publish"), { hint: c.t("events.isDraft") })]) : []),
      ],
    };
  },
  save: {
    action: saveEvent,
    data: async (c, sent, id, data) => {
      data.set("latitude", sent.values["place.lat"] ?? "");
      data.set("longitude", sent.values["place.lng"] ?? "");
      if (sent.values.publish === "on") data.set("intent", "publish");
      const e = idOf(id) ? await c.store.getEvent(c.app.id, idOf(id)!) : null;
      removedImages(sent, data, e?.imageAssetIds ?? []);
    },
  },
  remove: { action: answered(deleteEventAction) },
  acts: { ...samplesOut("events"), ...Object.fromEntries(["published", "draft", "cancelled"].map((status) => [status, { action: answered(setEventStatusAction), data: (_c: Content, _id: string, _v: unknown, data: FormData) => data.set("status", status) }])) },
};

const typePrice = (c: Content, data: EventsData, cents: number) => (cents ? price(c, cents, data.settings.currency)! : c.t("common.free"));

function typeLine(c: Content, data: EventsData, e: EventRecord, typeId: number) {
  const t = data.types.find((x) => x.id === typeId)!;
  const left = placesLeft(data, e).types.get(typeId) ?? null;
  const values = { price: typePrice(c, data, t.priceCents), taken: count(c, data.taken.get(typeId) ?? 0) };
  return { title: t.name, detail: left !== null ? c.t("events.typeLineLeft", { ...values, left: count(c, left) }) : c.t("events.typeLine", values) };
}

export const ticketTypes: Collection = {
  id: "ticket-types",
  icon: "ticket",
  group: "content",
  permission: "events",
  parent: "events",
  has,
  label: (c) => c.t("events.ticketTypes"),
  addLabel: (c) => c.t("events.addType"),
  empty: (c) => c.t("events.noTypes"),
  list: async (c) => {
    const data = await load(c);
    const e = eventOf(data, c.parent);
    return e ? data.types.filter((t) => t.eventId === e.id).map((t) => ({ id: String(t.id), title: t.name, subtitle: typeLine(c, data, e, t.id).detail })) : [];
  },
  detail: async (c, id) => {
    const data = await load(c);
    const e = eventOf(data, c.parent);
    const t = e && data.types.find((x) => x.eventId === e.id && x.id === idOf(id));
    if (!t) return null;
    const left = placesLeft(data, e).types.get(t.id) ?? null;
    return {
      title: t.name,
      subtitle: joined(c, [e.title, typePrice(c, data, t.priceCents)]),
      sections: [
        {
          title: null,
          facts: [
            fact(c.t("common.price"), typePrice(c, data, t.priceCents)),
            fact(c.t("events.howMany"), t.capacity === null ? c.t("events.noLimit") : count(c, t.capacity)),
            fact(c.t("phoneBook.taken"), count(c, data.taken.get(t.id) ?? 0)),
            fact(c.t("events.statLeft"), left === null ? c.t("events.noLimit") : count(c, left)),
            fact(c.t("events.mostPerPerson"), count(c, t.maxPerOrder)),
            fact(c.t("events.salesEnd"), t.saleEndsAt ? dayTime(c, t.saleEndsAt, data.settings.timeZone) : dayTime(c, e.startAt, data.settings.timeZone)),
          ],
        },
      ],
      deleteText: c.t("phoneBook.deleteNamed", { name: t.name }),
    };
  },
  form: async (c, id) => {
    const data = await load(c);
    const e = eventOf(data, c.parent);
    const t = id === null ? null : (data.types.find((x) => x.eventId === e?.id && x.id === idOf(id)) ?? undefined);
    if (!e || t === undefined) return null;
    return {
      values: { name: t?.name ?? "", price: t ? centsToDecimal(t.priceCents) : "", capacity: t?.capacity == null ? "" : String(t.capacity), maxPerOrder: String(t?.maxPerOrder ?? 10), saleEndsAt: localDateTimeValue(t?.saleEndsAt ?? null, data.settings.timeZone) },
      fields: [
        field.text("name", c.t("events.ticketName"), { required: true, max: TICKET_TYPE_NAME_MAX }),
        field.money("price", c.t("common.price"), { unit: data.settings.currency, hint: c.t("events.ticketTypesText") }),
        field.whole("capacity", c.t("events.howMany"), { hint: c.k("Enter a whole number, or leave it empty for no limit.") }),
        field.whole("maxPerOrder", c.t("events.mostPerPerson")),
        field.datetime("saleEndsAt", c.t("events.salesEnd"), { hint: c.t("events.salesEndHint") }),
      ],
    };
  },
  save: { action: saves(saveTicketTypeAction), data: (c, _sent, _id, data) => data.set("eventId", c.parent ?? "") },
  remove: { action: answered(deleteTicketTypeAction), data: (c, _id, data) => data.set("eventId", c.parent ?? "") },
};

const TICKET: Record<AttendeeRow["status"], Tone> = { Valid: "good", Used: "info", Cancelled: "neutral" };

async function peopleOf(c: Content): Promise<{ event: EventRecord; rows: AttendeeRow[] } | null> {
  const event = idOf(c.parent) ? await c.store.getEvent(c.app.id, idOf(c.parent)!) : null;
  return event && { event, rows: await attendeesOf(c.store, c.app, event) };
}

/** One line a ticket; its code is its ID. */
export const attendees: Collection = {
  id: "attendees",
  icon: "groups",
  group: "requests",
  permission: "events",
  parent: "events",
  has,
  label: (c) => c.t("events.attendees"),
  empty: (c) => c.t("events.noAttendees"),
  filters: (c) => (["Valid", "Used", "Cancelled"] as const).map((value) => ({ value, label: c.k(value) })),
  list: async (c) => {
    const { currency } = await eventSettingsOf(c.store, c.app.id);
    return ((await peopleOf(c))?.rows ?? []).map((a) => ({
      id: a.ticket.code,
      title: a.holder,
      subtitle: joined(c, [c.k(a.type), a.ticket.priceCents ? price(c, a.ticket.priceCents, currency) : c.t("common.free")]),
      status: { label: c.k(a.status), tone: TICKET[a.status] },
      meta: [a.code, a.buyer !== a.holder && c.k(a.buyer)],
      filters: [a.status],
      words: [a.contact, a.order, a.ticket.code],
    }));
  },
  detail: async (c, id) => {
    const found = await peopleOf(c);
    const a = found?.rows.find((x) => x.ticket.code === id);
    if (!found || !a) return null;
    const { currency, timeZone } = await eventSettingsOf(c.store, c.app.id);
    const user = a.ticket.userId !== null ? await c.store.getHostedUser(c.app.id, a.ticket.userId) : null;
    return {
      title: a.holder,
      subtitle: joined(c, [found.event.title, c.k(a.type)]),
      status: { label: c.k(a.status), tone: TICKET[a.status] },
      sections: [
        {
          title: c.t("events.ticket"),
          facts: [
            fact(c.t("events.nameOnTicket"), a.holder),
            fact(c.t("events.ticket"), c.k(a.type)),
            fact(c.t("events.code"), a.code, "code"),
            fact(c.t("common.price"), a.ticket.priceCents ? price(c, a.ticket.priceCents, currency) : c.t("common.free")),
            a.order !== null && fact(c.t("events.statSales"), c.t("events.orderN", { number: a.order })),
            fact(c.t("phoneBook.gotOn"), dayTime(c, a.ticket.createdAt, timeZone)),
            fact(c.t("phoneBook.checkedInAt"), dayTime(c, a.ticket.usedAt, timeZone)),
            fact(c.t("events.cancelled"), dayTime(c, a.ticket.cancelledAt, timeZone)),
            fact(c.t("phoneBook.refundedOn"), dayTime(c, a.ticket.refundedAt, timeZone)),
          ],
        },
        { title: c.t("events.gotBy"), facts: person(c, { name: user?.name ?? c.k("Deleted account"), phone: user?.phone, email: user?.email }, c.t("common.name")) },
      ],
      actions: a.status === "Valid" ? [{ id: "cancel", label: c.t("events.cancelTicket"), tone: "danger", confirm: c.t("phoneBook.cancelTicketText", { name: a.holder }) }] : [],
    };
  },
  acts: { cancel: { action: answered(cancelTicketAction), data: (_c, id, _v, data) => data.set("code", id) } },
};

export const eventSettings: Collection = {
  id: "event-settings",
  icon: "settings",
  group: "settings",
  permission: "events",
  has,
  single: true,
  label: (c) => c.t("events.settings"),
  form: async (c) => {
    const s = await eventSettingsOf(c.store, c.app.id);
    return {
      values: { currency: s.currency, timeZone: s.timeZone, showMap: s.showMap ? "on" : "", allowCancel: s.allowCancelHours !== null ? "on" : "", allowCancelHours: String(s.allowCancelHours ?? 24) },
      fields: [
        field.select("currency", c.t("shop.currency"), currencies(c), { required: true }),
        field.select("timeZone", c.t("shop.timeZone"), zones(c, s.timeZone), { required: true }),
        field.switch("showMap", c.t("events.openInMaps")),
        field.switch("allowCancel", c.t("events.allowCancel"), { hint: c.t("events.allowCancelHint") }),
        field.whole("allowCancelHours", c.t("events.cancelHours"), { when: onlyIf("allowCancel", "on") }),
      ],
    };
  },
  save: { action: saves(saveEventSettingsAction) },
};
