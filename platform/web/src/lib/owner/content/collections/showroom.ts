import { deleteShowroomVehicleAction, moveShowroomVehicleAction, saveShowroomSettingsAction, saveShowroomVehicleAction, setShowroomVehicleStatusAction, showroomInquiryAction, showroomRentalAction, showroomSellAction, showroomTestDriveAction } from "@/app/actions/showroom";
import { utcToLocal } from "../../../bookings/time";
import { CATALOG_CURRENCIES, priceInput } from "../../../catalog/money";
import type { App, ShowroomInquiryStatus, ShowroomRentalStatus, ShowroomSellStatus, ShowroomTestDriveStatus, ShowroomVehicle } from "../../../data/types";
import { SHOWROOM_BODIES, SHOWROOM_CONDITIONS, SHOWROOM_DEPOSIT_KINDS, SHOWROOM_DRIVES, SHOWROOM_FUELS, SHOWROOM_LISTINGS, SHOWROOM_PAYMENT_MODES, SHOWROOM_SECURITY_MODES, SHOWROOM_SELL_STATUSES, SHOWROOM_TRANSMISSIONS, SHOWROOM_VEHICLE_STATUSES } from "../../../data/types";
import { mediaLink } from "../../../media/files";
import { showroomSettingsFormValues, vehicleFormValues } from "../../../showroom/forms";
import { owedAtPickup } from "../../../showroom/pricing";
import { refreshRental, rentalSteps } from "../../../showroom/rentals";
import { SHOWROOM_LIMITS, showroomSettingsOf } from "../../../showroom/settings";
import { count, day, dayTime, fact, field, idOf, joined, options, person, pictures, price, removedPhotos, saves, section } from "../build";
import type { Collection, Content, PageQuery, Tone } from "../types";
import { samplesIn, samplesOut } from "./papers";

/** 315 The car showroom (260): its cars, and what customers ask for, as Dashboard › Showroom has them. */

const has = (app: App) => app.connector?.kind === "showroom";
const carName = (v: { make: string; model: string; year: number }) => `${v.make} ${v.model} ${v.year}`;
const settingsOf = async (c: Content) => showroomSettingsOf(await c.store.getShowroomSettings(c.app.id), c.app);

const VEHICLE: Record<ShowroomVehicle["status"], Tone> = { available: "good", reserved: "warn", sold: "neutral", rented: "info" };
const RENTAL: Record<ShowroomRentalStatus, Tone> = { awaiting_payment: "warn", confirmed: "good", picked_up: "info", returned: "neutral", cancelled: "neutral" };
const DRIVE: Record<ShowroomTestDriveStatus, Tone> = { requested: "warn", confirmed: "good", completed: "neutral", cancelled: "neutral" };
const SELL: Record<ShowroomSellStatus, Tone> = { new: "warn", contacted: "info", offer_made: "info", bought: "good", declined: "neutral" };
const INQUIRY: Record<ShowroomInquiryStatus, Tone> = { new: "warn", answered: "good", closed: "neutral" };

const carPrice = (c: Content, v: ShowroomVehicle, currency: string) => (v.listing === "rent" ? (v.dailyCents === null ? null : c.t("showroom.perDay", { price: price(c, v.dailyCents, currency)! })) : price(c, v.priceCents, currency));

const vehicles: Collection = {
  id: "vehicles",
  icon: "car",
  group: "content",
  permission: "catalog",
  has,
  label: (c) => c.t("showroom.vehicles"),
  addLabel: (c) => c.t("showroom.addVehicle"),
  empty: (c) => c.t("showroom.noVehiclesText"),
  head: (c) => samplesIn(c, "showroom_cars"),
  filters: (c) => [
    { value: "sale", label: c.t("showroom.filterSale") },
    { value: "rent", label: c.t("showroom.filterRent") },
    { value: "sold", label: c.t("showroom.status_sold") },
    { value: "hidden", label: c.t("showroom.hidden") },
  ],
  list: async (c) => {
    const [all, settings] = await Promise.all([c.store.listShowroomVehicles(c.app.id), settingsOf(c)]);
    return all.map((v) => ({
      id: String(v.id),
      title: joined(c, [carName(v), v.trim]),
      subtitle: joined(c, [carPrice(c, v, settings.currency), `${count(c, v.mileageKm)} km`]),
      image: c.asset(v.photos[0]),
      status: v.active ? { label: c.tk(`showroom.status_${v.status}`), tone: VEHICLE[v.status] } : { label: c.t("showroom.hidden"), tone: "neutral" as const },
      meta: [c.tk(`showroom.listing_${v.listing}`), v.reference, v.featured && c.t("showroom.featuredBadge")],
      filters: [v.listing, ...(v.status === "sold" ? ["sold"] : []), ...(v.active ? [] : ["hidden"])],
      words: [v.vin, v.colour, v.engine, c.tk(`showroom.body_${v.body}`)],
    }));
  },
  detail: async (c, id) => {
    const v = idOf(id) ? await c.store.getShowroomVehicle(c.app.id, idOf(id)!) : null;
    if (!v) return null;
    const { currency } = await settingsOf(c);
    const marks = (v.listing === "rent" ? (["available", "rented"] as const) : (["available", "reserved", "sold"] as const)).filter((s) => s !== v.status);
    const markKey = { available: "showroom.markAvailable", reserved: "showroom.markReserved", sold: "showroom.markSold", rented: "showroom.markRented" } as const;
    return {
      title: joined(c, [carName(v), v.trim]),
      subtitle: carPrice(c, v, currency),
      images: v.photos.map(c.asset),
      status: v.active ? { label: c.tk(`showroom.status_${v.status}`), tone: VEHICLE[v.status] } : { label: c.t("showroom.hidden"), tone: "neutral" },
      sections: [
        {
          title: c.t("showroom.sectionListing"),
          facts: [
            fact(c.t("showroom.listing"), c.tk(`showroom.listing_${v.listing}`)),
            fact(c.t("showroom.condition"), c.tk(`showroom.condition_${v.condition}`)),
            fact(c.t("showroom.price"), v.listing === "sale" ? price(c, v.priceCents, currency) : null),
            v.negotiable && fact(c.t("showroom.negotiable"), "✓"),
            fact(c.t("showroom.daily"), price(c, v.dailyCents, currency)),
            fact(c.t("showroom.weekly"), price(c, v.weeklyCents, currency)),
            fact(c.t("showroom.warranty"), v.warrantyMonths),
          ],
        },
        {
          title: c.t("showroom.sectionCar"),
          facts: [
            fact(c.t("showroom.body"), c.tk(`showroom.body_${v.body}`)),
            fact(c.t("showroom.fuel"), c.tk(`showroom.fuel_${v.fuel}`)),
            fact(c.t("showroom.transmission"), c.tk(`showroom.tr_${v.transmission}`)),
            v.drive && fact(c.t("showroom.drive"), c.tk(`showroom.drive_${v.drive}`)),
            fact(c.t("showroom.mileage"), count(c, v.mileageKm)),
            fact(c.t("showroom.colour"), v.colour),
            fact(c.t("showroom.engine"), v.engine),
            fact(c.t("showroom.horsepower"), v.horsepower),
            fact(c.t("showroom.seats"), v.seats),
            fact(c.t("showroom.doors"), v.doors),
            fact(c.t("showroom.reference"), v.reference, "code"),
            fact(c.t("showroom.vin"), v.vin, "code"),
          ],
        },
        { title: c.t("showroom.description"), text: v.description },
        { title: c.t("showroom.features"), lines: v.features.map((title) => ({ title })) },
        ...(v.inspection
          ? [
              {
                title: c.t("showroom.sectionInspection"),
                facts: [fact(c.t("showroom.inspectionScore"), v.inspection.score), fact(c.t("showroom.inspectionDate"), day(c, v.inspection.date)), fact(c.t("showroom.inspectionNotes"), v.inspection.notes)],
                lines: v.inspection.parts.map((p) => ({ title: p.name, amount: String(p.score) })),
              },
            ]
          : []),
      ],
      actions: marks.map((s) => ({ id: s, label: c.t(markKey[s]) })),
      deleteText: c.t("showroom.deleteConfirm", { name: carName(v) }),
    };
  },
  form: async (c, id) => {
    const v = id === null ? null : idOf(id) ? await c.store.getShowroomVehicle(c.app.id, idOf(id)!) : null;
    if (id !== null && !v) return null;
    const { currency } = await settingsOf(c);
    const o = (prefix: string, values: readonly string[]) => options(c, `showroom.${prefix}`, values);
    const sale = { field: "listing", is: ["sale"] };
    const rent = { field: "listing", is: ["rent"] };
    const used = { field: "condition", is: ["used"] };
    const seen = { field: "inspected", is: ["on"] };
    return {
      values: vehicleFormValues(v, currency),
      pictures: { photos: pictures(c, v?.photos) },
      fields: [
        ...section(c.t("showroom.photos"), [field.pictures("photos", c.t("showroom.photos"), SHOWROOM_LIMITS.photos, { hint: c.t("showroom.photosHint") })]),
        ...section(c.t("showroom.sectionListing"), [
          field.select("listing", c.t("showroom.listing"), o("listing_", SHOWROOM_LISTINGS)),
          field.select("condition", c.t("showroom.condition"), o("condition_", SHOWROOM_CONDITIONS)),
          field.select("status", c.t("showroom.status"), o("status_", SHOWROOM_VEHICLE_STATUSES)),
          field.switch("active", c.t("showroom.active")),
          field.switch("featured", c.t("showroom.featured"), { hint: c.t("showroom.featuredHint") }),
        ]),
        ...section(c.t("showroom.sectionCar"), [
          field.text("make", c.t("showroom.make"), { required: true, max: 60 }),
          field.text("model", c.t("showroom.model"), { required: true, max: 80 }),
          field.whole("year", c.t("showroom.year"), { required: true }),
          field.text("trim", c.t("showroom.trim"), { max: 80, hint: c.t("showroom.trimHint") }),
          field.select("body", c.t("showroom.body"), o("body_", SHOWROOM_BODIES)),
          field.select("fuel", c.t("showroom.fuel"), o("fuel_", SHOWROOM_FUELS)),
          field.select("transmission", c.t("showroom.transmission"), o("tr_", SHOWROOM_TRANSMISSIONS)),
          field.select("drive", c.t("showroom.drive"), [{ value: "", label: c.t("showroom.driveNone") }, ...o("drive_", SHOWROOM_DRIVES)]),
          field.whole("mileage", c.t("showroom.mileage")),
          field.text("colour", c.t("showroom.colour"), { max: 40 }),
          field.text("engine", c.t("showroom.engine"), { max: 60, hint: c.t("showroom.engineHint") }),
          field.whole("horsepower", c.t("showroom.horsepower")),
          field.whole("seats", c.t("showroom.seats")),
          field.whole("doors", c.t("showroom.doors")),
          field.text("reference", c.t("showroom.reference"), { max: 30, hint: c.t("showroom.referenceHint") }),
          field.text("vin", c.t("showroom.vin"), { max: 40, hint: c.t("showroom.vinHint") }),
        ]),
        ...section(c.t("showroom.sectionPrice"), [
          field.money("price", c.t("showroom.price"), { unit: currency, required: true, when: sale }),
          field.switch("negotiable", c.t("showroom.negotiable"), { when: sale }),
          field.money("daily", c.t("showroom.daily"), { unit: currency, required: true, when: rent }),
          field.money("weekly", c.t("showroom.weekly"), { unit: currency, when: rent, hint: c.t("showroom.weeklyHint") }),
          field.whole("warranty", c.t("showroom.warranty")),
        ]),
        ...section(c.t("showroom.sectionAbout"), [field.long("description", c.t("showroom.description"), { max: 4000 }), field.long("features", c.t("showroom.features"), { hint: c.t("showroom.featuresHint") })]),
        ...section(c.t("showroom.sectionInspection"), [
          field.switch("inspected", c.t("showroom.inspected"), { when: used }),
          field.whole("inspectionScore", c.t("showroom.inspectionScore"), { when: seen }),
          field.date("inspectionDate", c.t("showroom.inspectionDate"), { when: seen }),
          field.long("inspectionParts", c.t("showroom.inspectionParts"), { when: seen, hint: c.t("showroom.inspectionPartsHint") }),
          field.long("inspectionNotes", c.t("showroom.inspectionNotes"), { when: seen, max: 500 }),
        ]),
      ],
    };
  },
  save: {
    action: saves(saveShowroomVehicleAction),
    data: async (c, sent, id, data) => {
      const v = idOf(id) ? await c.store.getShowroomVehicle(c.app.id, idOf(id)!) : null;
      removedPhotos(sent, data, v?.photos ?? []);
    },
  },
  remove: { action: deleteShowroomVehicleAction },
  move: { action: moveShowroomVehicleAction },
  acts: { ...samplesOut("showroom_cars"), ...Object.fromEntries(SHOWROOM_VEHICLE_STATUSES.map((status) => [status, { action: setShowroomVehicleStatusAction, data: (_c: Content, _id: string, _v: unknown, data: FormData) => data.set("status", status) }])) },
};

const RENTAL_FILTERS: { value: string; key: string; statuses?: ShowroomRentalStatus[]; refundDue?: boolean }[] = [
  { value: "confirmed", key: "showroom.filterConfirmed", statuses: ["confirmed"] },
  { value: "awaiting", key: "showroom.filterAwaiting", statuses: ["awaiting_payment"] },
  { value: "out", key: "showroom.filterOut", statuses: ["picked_up"] },
  { value: "returned", key: "showroom.filterReturned", statuses: ["returned"] },
  { value: "cancelled", key: "showroom.filterCancelled", statuses: ["cancelled"] },
];

const statusesOf = <T,>(filters: { value: string; statuses?: T[] }[], q: PageQuery) => filters.find((f) => f.value === q.filter)?.statuses;

const rentals: Collection = {
  id: "rentals",
  icon: "key",
  group: "requests",
  permission: "orders",
  has,
  label: (c) => c.t("showroom.rentals"),
  empty: (c) => c.t("showroom.noRentalsText"),
  filters: (c) => RENTAL_FILTERS.map((f) => ({ value: f.value, label: c.tk(f.key) })),
  searches: true,
  pages: async (c, q) => {
    const found = await c.store.listShowroomRentals({ appId: c.app.id, statuses: statusesOf(RENTAL_FILTERS, q), ...(q.search ? { search: q.search } : {}), page: q.page, perPage: q.perPage });
    return {
      total: found.total,
      rows: found.items.map((r) => ({
        id: String(r.id),
        title: carName(r.vehicle),
        subtitle: joined(c, [r.contact.name, r.reference]),
        image: c.asset(r.vehicle.photo),
        status: { label: c.tk(`showroom.rs_${r.status}`), tone: RENTAL[r.status] },
        meta: [`${day(c, r.pickupDate)} – ${day(c, r.returnDate)}`, price(c, r.price.totalCents, r.currency), r.refundCents > 0 && c.t("showroom.ps_refund_due")],
        waiting: r.paymentStatus === "refund_due" || r.securityStatus === "return_due",
      })),
    };
  },
  detail: async (c, id) => {
    const found = idOf(id) ? await c.store.getShowroomRental(c.app.id, idOf(id)!) : null;
    if (!found) return null;
    const r = await refreshRental(c.store, found, c.now);
    const { timeZone } = await settingsOf(c);
    const money = (cents: number) => price(c, cents, r.currency)!;
    const p = r.price;
    const owed = owedAtPickup(r);
    return {
      title: carName(r.vehicle),
      subtitle: c.t("showroom.rental", { reference: r.reference }),
      images: [c.asset(r.vehicle.photo)],
      status: { label: c.tk(`showroom.rs_${r.status}`), tone: RENTAL[r.status] },
      sections: [
        { title: c.t("showroom.contact"), facts: person(c, r.contact, c.k("Name")) },
        {
          title: c.t("showroom.dates"),
          facts: [
            fact(c.t("showroom.reference"), r.reference, "code"),
            fact(c.t("showroom.dates"), `${day(c, r.pickupDate)} – ${day(c, r.returnDate)} · ${c.t("showroom.days", { count: p.days })}`),
            fact(c.t("showroom.pickup"), `${r.pickupTime} · ${r.delivery ? c.t("showroom.deliveryTo", { address: r.delivery.address }) : c.t("showroom.pickupAtShowroom")}`),
            r.insurance && fact(c.t("showroom.insuranceLine"), c.t("showroom.insuranceIncluded")),
            fact(c.t("showroom.note"), r.note),
            r.cancellation && fact(c.t("showroom.rs_cancelled"), joined(c, [c.t("showroom.cancelledBy", { by: c.tk(`showroom.by_${r.cancellation.by}`) }), r.cancellation.reason])),
            r.status === "awaiting_payment" && r.holdUntil && fact(c.t("showroom.rs_awaiting_payment"), c.t("showroom.holdUntil", { time: utcToLocal(r.holdUntil, timeZone).time })),
          ],
        },
        {
          title: c.t("showroom.priceSection"),
          facts: [
            fact(`${c.t("showroom.rentLine")} · ${c.t("showroom.days", { count: p.days })}`, money(p.rentCents)),
            p.insuranceCents ? fact(c.t("showroom.insuranceLine"), money(p.insuranceCents)) : null,
            p.deliveryCents ? fact(c.t("showroom.deliveryLine"), money(p.deliveryCents)) : null,
            fact(c.t("showroom.total"), money(p.totalCents)),
            fact(c.t("showroom.payNow"), money(p.payNowCents)),
            p.atPickupCents ? fact(c.t("showroom.atPickup"), money(p.atPickupCents)) : null,
            p.securityMode !== "none" && p.securityCents ? fact(`${c.t("showroom.security")} · ${c.tk(`showroom.sm_${p.securityMode}`)}`, money(p.securityCents)) : null,
            fact(c.t("showroom.dueNow"), money(p.dueNowCents)),
          ],
        },
        {
          title: c.t("showroom.payment"),
          facts: [
            fact(c.t("showroom.status"), c.tk(`showroom.ps_${r.paymentStatus}`)),
            r.securityStatus !== "none" && fact(c.t("showroom.security"), c.tk(`showroom.ss_${r.securityStatus}`)),
            fact(c.t("showroom.paid"), money(r.paidCents)),
            owed > 0 && (r.status === "awaiting_payment" || r.status === "confirmed") && fact(c.t("showroom.owed"), money(owed)),
            r.refundCents > 0 && fact(c.t("showroom.refundDue"), money(r.refundCents)),
          ],
        },
        { title: c.t("showroom.history"), lines: r.changes.map((h) => ({ title: h.what, detail: dayTime(c, h.at, timeZone) })) },
      ],
      actions: rentalSteps(r).map((s) =>
        s === "cancel"
          ? { id: s, label: c.t("showroom.step_cancel"), tone: "danger" as const, confirm: c.t("showroom.cancelConfirm", { reference: r.reference }), fields: [field.text("reason", c.t("showroom.cancelReason"), { max: 300 })] }
          : { id: s, label: c.tk(`showroom.step_${s}`), tone: "primary" as const },
      ),
    };
  },
  acts: Object.fromEntries(["mark_paid", "picked_up", "returned", "security_returned", "refunded", "cancel"].map((step) => [step, { action: showroomRentalAction, data: (_c: Content, _id: string, _v: unknown, data: FormData) => data.set("step", step) }])),
};

const DRIVE_FILTERS: { value: string; key: string; statuses: ShowroomTestDriveStatus[] }[] = [
  { value: "open", key: "showroom.filterOpen", statuses: ["requested", "confirmed"] },
  { value: "requested", key: "showroom.filterRequested", statuses: ["requested"] },
  { value: "confirmed", key: "showroom.filterConfirmed", statuses: ["confirmed"] },
  { value: "completed", key: "showroom.filterCompleted", statuses: ["completed"] },
  { value: "cancelled", key: "showroom.filterCancelled", statuses: ["cancelled"] },
];

const testDrives: Collection = {
  id: "test-drives",
  icon: "event",
  group: "requests",
  permission: "orders",
  has,
  label: (c) => c.t("showroom.testDrives"),
  empty: (c) => c.t("showroom.noTestDrivesText"),
  filters: (c) => DRIVE_FILTERS.map((f) => ({ value: f.value, label: c.tk(f.key) })),
  pages: async (c, q) => {
    const [found, { timeZone }] = await Promise.all([c.store.listShowroomTestDrives({ appId: c.app.id, statuses: statusesOf(DRIVE_FILTERS, q), page: q.page, perPage: q.perPage }), settingsOf(c)]);
    return {
      total: found.total,
      rows: found.items.map((d) => ({
        id: String(d.id),
        title: carName(d.vehicle),
        subtitle: dayTime(c, d.startsAt, timeZone),
        image: c.asset(d.vehicle.photo),
        status: { label: c.tk(`showroom.tds_${d.status}`), tone: DRIVE[d.status] },
        meta: [d.contact.name, d.contact.phone],
        waiting: d.status === "requested",
      })),
    };
  },
  detail: async (c, id) => {
    const d = idOf(id) ? await c.store.getShowroomTestDrive(c.app.id, idOf(id)!) : null;
    if (!d) return null;
    const { timeZone } = await settingsOf(c);
    const reply = field.long("reply", c.t("showroom.reply"), { max: 500, hint: c.t("showroom.replyHint") });
    return {
      title: carName(d.vehicle),
      subtitle: dayTime(c, d.startsAt, timeZone),
      images: [c.asset(d.vehicle.photo)],
      status: { label: c.tk(`showroom.tds_${d.status}`), tone: DRIVE[d.status] },
      sections: [
        { title: c.t("showroom.contact"), facts: person(c, d.contact, c.k("Name")) },
        { title: null, facts: [fact(c.t("showroom.dates"), `${dayTime(c, d.startsAt, timeZone)} · ${c.t("showroom.minutes", { minutes: d.minutes })}`), fact(c.t("showroom.note"), d.note), fact(c.t("showroom.reply"), d.reply)] },
      ],
      actions: [
        ...(d.status === "requested" ? [{ id: "confirm", label: c.t("showroom.confirm"), tone: "primary" as const, fields: [reply] }] : []),
        ...(d.status === "confirmed" ? [{ id: "complete", label: c.t("showroom.complete"), tone: "primary" as const }] : []),
        ...(d.status === "requested" || d.status === "confirmed" ? [{ id: "cancel", label: c.t("showroom.cancelDrive"), tone: "danger" as const, confirm: c.t("showroom.cancelDriveConfirm"), fields: [reply] }] : []),
      ],
    };
  },
  acts: Object.fromEntries(["confirm", "complete", "cancel"].map((op) => [op, { action: showroomTestDriveAction, data: (_c: Content, _id: string, _v: unknown, data: FormData) => data.set("op", op) }])),
};

const sellRequests: Collection = {
  id: "cars-offered",
  icon: "sell",
  group: "requests",
  permission: "messages",
  has,
  label: (c) => c.t("showroom.sellRequests"),
  empty: (c) => c.t("showroom.noSellText"),
  filters: (c) => options(c, "showroom.sls_", SHOWROOM_SELL_STATUSES),
  pages: async (c, q) => {
    const found = await c.store.listShowroomSellRequests({ appId: c.app.id, ...(q.filter ? { statuses: [q.filter as ShowroomSellStatus] } : {}), page: q.page, perPage: q.perPage });
    return {
      total: found.total,
      rows: found.items.map((r) => ({
        id: String(r.id),
        title: carName(r),
        subtitle: joined(c, [r.contact.name, r.askingCents !== null ? `${c.t("showroom.asking")}: ${price(c, r.askingCents, r.currency)}` : c.t("showroom.noAsking")]),
        image: r.photos[0] ? mediaLink(c.owner.deps.baseUrl, r.photos[0]) : null,
        status: { label: c.tk(`showroom.sls_${r.status}`), tone: SELL[r.status] },
        meta: [`${count(c, r.mileageKm)} km`, day(c, r.createdAt)],
        waiting: r.status === "new",
      })),
    };
  },
  detail: async (c, id) => {
    const r = idOf(id) ? await c.store.getShowroomSellRequest(c.app.id, idOf(id)!) : null;
    if (!r) return null;
    return {
      title: carName(r),
      subtitle: day(c, r.createdAt),
      images: r.photos.map((p) => mediaLink(c.owner.deps.baseUrl, p)),
      status: { label: c.tk(`showroom.sls_${r.status}`), tone: SELL[r.status] },
      sections: [
        { title: c.t("showroom.contact"), facts: person(c, r.contact, c.k("Name")) },
        {
          title: c.t("showroom.sellCar"),
          facts: [
            fact(c.t("showroom.make"), [r.make, r.model, r.trim].filter(Boolean).join(" ")),
            fact(c.t("showroom.year"), r.year),
            fact(c.t("showroom.mileage"), count(c, r.mileageKm)),
            r.fuel && fact(c.t("showroom.fuel"), c.tk(`showroom.fuel_${r.fuel}`)),
            r.transmission && fact(c.t("showroom.transmission"), c.tk(`showroom.tr_${r.transmission}`)),
            fact(c.t("showroom.colour"), r.colour),
            fact(c.t("showroom.asking"), r.askingCents !== null ? price(c, r.askingCents, r.currency) : c.t("showroom.noAsking")),
            fact(c.t("showroom.sellNotes"), r.notes),
          ],
        },
        { title: c.t("showroom.answer"), facts: [fact(c.t("showroom.offer"), price(c, r.offerCents, r.currency)), fact(c.t("showroom.reply"), r.reply)] },
      ],
      actions: [
        {
          id: "answer",
          label: c.t("showroom.answer"),
          tone: "primary",
          fields: [
            field.select("status", c.t("showroom.status"), options(c, "showroom.sls_", SHOWROOM_SELL_STATUSES)),
            field.money("offer", c.t("showroom.offer"), { unit: r.currency, hint: c.t("showroom.offerHint") }),
            field.long("reply", c.t("showroom.reply"), { max: 1000 }),
          ],
          values: { status: r.status, offer: r.offerCents !== null ? priceInput(r.offerCents, r.currency) : "", reply: r.reply ?? "" },
        },
      ],
    };
  },
  acts: { answer: { action: saves(showroomSellAction) } },
};

const inquiries: Collection = {
  id: "showroom-inquiries",
  icon: "chat",
  group: "requests",
  permission: "messages",
  has,
  label: (c) => c.t("showroom.inquiries"),
  empty: (c) => c.t("showroom.noInquiriesText"),
  filters: (c) => [
    { value: "new", label: c.t("showroom.filterNew") },
    { value: "answered", label: c.t("showroom.filterAnswered") },
    { value: "closed", label: c.t("showroom.filterClosed") },
  ],
  pages: async (c, q) => {
    const found = await c.store.listShowroomInquiries({ appId: c.app.id, ...(q.filter ? { statuses: [q.filter as ShowroomInquiryStatus] } : {}), page: q.page, perPage: q.perPage });
    return {
      total: found.total,
      rows: found.items.map((i) => ({
        id: String(i.id),
        title: i.contact.name,
        subtitle: i.message || c.t("showroom.noMessage"),
        image: c.asset(i.vehicle?.photo),
        status: { label: c.tk(`showroom.is_${i.status}`), tone: INQUIRY[i.status] },
        meta: [c.tk(`showroom.iq_${i.kind}`), i.vehicle ? carName(i.vehicle) : c.t("showroom.aboutShowroom"), day(c, i.createdAt)],
        waiting: i.status === "new",
      })),
    };
  },
  detail: async (c, id) => {
    const i = idOf(id) ? await c.store.getShowroomInquiry(c.app.id, idOf(id)!) : null;
    if (!i) return null;
    return {
      title: i.contact.name,
      subtitle: joined(c, [c.tk(`showroom.iq_${i.kind}`), day(c, i.createdAt)]),
      images: [c.asset(i.vehicle?.photo)],
      status: { label: c.tk(`showroom.is_${i.status}`), tone: INQUIRY[i.status] },
      sections: [
        { title: c.t("showroom.message"), text: i.message || c.t("showroom.noMessage") },
        { title: c.t("showroom.contact"), facts: [...person(c, i.contact, c.k("Name")), fact(c.t("showroom.aboutCar"), i.vehicle ? carName(i.vehicle) : c.t("showroom.aboutShowroom"))] },
        { title: i.repliedAt ? c.t("showroom.answeredOn", { date: day(c, i.repliedAt)! }) : c.t("showroom.answer"), text: i.reply },
      ],
      actions: [
        { id: "answer", label: c.t("showroom.sendAnswer"), tone: "primary", fields: [field.long("reply", c.t("showroom.answer"), { required: true, max: 2000 })], values: { reply: i.reply ?? "" } },
        i.status === "closed" ? { id: "reopen", label: c.t("showroom.reopen") } : { id: "close", label: c.t("showroom.closeInquiry") },
      ],
    };
  },
  acts: {
    answer: { action: saves(showroomInquiryAction) },
    close: { action: saves(showroomInquiryAction), data: (_c, _id, _v, data) => data.set("op", "close") },
    reopen: { action: saves(showroomInquiryAction), data: (_c, _id, _v, data) => data.set("op", "reopen") },
  },
};

const settings: Collection = {
  id: "showroom-settings",
  icon: "settings",
  group: "settings",
  permission: "settings",
  has,
  single: true,
  label: (c) => c.t("showroom.settings"),
  form: async (c) => {
    const s = await settingsOf(c);
    const t = (key: string) => c.tk(`showroom.${key}`);
    const o = (prefix: string, values: readonly string[]) => options(c, `showroom.${prefix}`, values);
    const on = (name: string) => ({ field: name, is: ["on"] });
    return {
      values: showroomSettingsFormValues(s),
      fields: [
        ...section(t("sectionPlace"), [
          field.text("name", t("name"), { max: 120 }),
          field.text("city", t("city"), { max: 80 }),
          field.long("address", t("address"), { max: 300 }),
          field.place("", `${t("lat")} · ${t("lng")}`, { hint: t("latHint") }),
          field.phone("phone", t("phone")),
          field.phone("whatsapp", t("whatsapp")),
          field.email("email", t("email")),
          field.select("currency", t("currency"), CATALOG_CURRENCIES.map((v) => ({ value: v, label: v }))),
          field.text("timeZone", t("timeZone")),
        ]),
        ...section(t("sectionHours"), [field.time("opens", t("opens")), field.time("closes", t("closes")), field.checks("closedDays", t("closedOn"), [1, 2, 3, 4, 5, 6, 0].map((d) => ({ value: `closed_${d}`, label: t(`day_${d}`) })))]),
        ...section(t("sectionAsk"), [field.switch("inquiries", t("inquiriesOn")), field.switch("sellOn", t("sellOn")), field.text("sellNote", t("sellNote"), { max: 300, hint: t("sellNoteHint"), when: on("sellOn") })]),
        ...section(t("sectionTest"), [
          field.switch("testDrivesOn", t("testDrivesOn")),
          field.whole("testMinutes", t("testMinutes"), { when: on("testDrivesOn") }),
          field.whole("testDaysAhead", t("testDaysAhead"), { when: on("testDrivesOn") }),
          field.text("testNote", t("testNote"), { max: 300, hint: t("testNoteHint"), when: on("testDrivesOn") }),
        ]),
        ...section(t("sectionRent"), [
          field.switch("rentalsOn", t("rentalsOn")),
          field.select("paymentMode", t("paymentMode"), o("pm_", SHOWROOM_PAYMENT_MODES), { when: on("rentalsOn") }),
          field.select("depositKind", t("depositKind"), o("dk_", SHOWROOM_DEPOSIT_KINDS), { when: { field: "paymentMode", is: ["deposit"] } }),
          field.whole("depositPercent", t("depositPercent"), { when: { field: "depositKind", is: ["percent"] } }),
          field.money("depositAmount", t("depositAmount"), { unit: s.currency, hint: t("depositHint"), when: { field: "depositKind", is: ["fixed"] } }),
          field.whole("minDays", t("minDays"), { when: on("rentalsOn") }),
          field.whole("maxDays", t("maxDays"), { when: on("rentalsOn") }),
          field.whole("daysAhead", t("daysAhead"), { when: on("rentalsOn") }),
          field.money("insurance", t("insurance"), { unit: s.currency, hint: t("insuranceHint"), when: on("rentalsOn") }),
          field.whole("cancelHours", t("cancelHours"), { hint: t("cancelHoursHint"), when: on("rentalsOn") }),
          field.switch("deliveryOn", t("deliveryOn"), { when: on("rentalsOn") }),
          field.money("delivery", t("delivery"), { unit: s.currency, when: on("deliveryOn") }),
          field.long("terms", t("terms"), { max: 4000, hint: t("termsHint"), when: on("rentalsOn") }),
        ]),
        ...section(t("sectionSecurity"), [
          field.select("securityMode", t("securityMode"), o("sm_", SHOWROOM_SECURITY_MODES), { hint: t("securityHint") }),
          field.money("securityAmount", t("securityAmount"), { unit: s.currency, when: { field: "securityMode", is: ["online", "showroom"] } }),
          field.whole("securityReturnDays", t("securityReturnDays"), { when: { field: "securityMode", is: ["online", "showroom"] } }),
        ]),
        ...section(t("sectionFinance"), [
          field.switch("financeOn", t("financeOn"), { hint: t("financeHint") }),
          field.decimal("financeRate", t("financeRate"), { when: on("financeOn") }),
          field.whole("financeDown", t("financeDown"), { when: on("financeOn") }),
          field.text("financeMonths", t("financeMonths"), { hint: t("financeMonthsHint"), when: on("financeOn") }),
        ]),
      ],
    };
  },
  save: { action: saves(saveShowroomSettingsAction) },
};

export const SHOWROOM: Collection[] = [vehicles, rentals, testDrives, sellRequests, inquiries, settings];
