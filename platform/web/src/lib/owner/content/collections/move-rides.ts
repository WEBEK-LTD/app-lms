import { deleteDriverAction, deleteVehicleTypeAction, moveVehicleTypeAction, saveDriverAction, saveRideSettingsAction, saveVehicleTypeAction, setDriverActiveAction } from "@/app/actions/rides";
import { removeGoogleKeyAction, saveTaxiSettingsAction, testLiveDatabaseAction, testTaxiMapAction } from "@/app/actions/taxi";
import { localToUtc, utcToLocal } from "../../../bookings/time";
import { centsToDecimal, formatCents } from "../../../catalog/money";
import type { Courier, DeliverySettings, Ride, RideStatementRow } from "../../../data/types";
import { courierAppNameOf, workedInCustomersApp } from "../../../delivery/courier-app";
import { DELIVERY_LIMITS } from "../../../delivery/settings";
import { appPlan } from "../../../entitlements";
import { hasFeature } from "../../../plans";
import { driverFormValues, rideSettingsFormValues, shareText, VEHICLE_ICONS, vehicleTypeFormValues } from "../../../rides/forms";
import { sampleWords } from "../../../rides/sample";
import { DRIVER_ACTIVE, ratingOf, rideReference } from "../../../rides/service";
import { DEFAULT_RIDES_TIMEZONE, driverOf, offeredTypes, RIDES_LIMITS, ridesSettingsOf } from "../../../rides/settings";
import { platformSetting } from "../../../settings/platform";
import { LIVE_RULES } from "../../../taxi/live";
import { isTaxiApp, TAXI_LIMITS, taxiSettingsOf } from "../../../taxi/settings";
import { count, day, dayTime, fact, field, idOf, joined, pictures, saves, section } from "../build";
import type { Collection, Content, Field, Row, Runs, Section, Status } from "../types";
import { secondAppFields } from "./move-delivery";
import { amountIn, bare, choice, currencies, emailOnly, filled, isRides, keepContact, monthName, months, onePhoto, onOff, pageOf, place, plain, sampleAct, sampleAction, settingsOf, wordsIn, zones } from "./move-parts";
import { paperFact, paperFiles, samplesIn, samplesOut } from "./papers";

/** 315 A ride or taxi company's drivers, vehicle types, settings and statements, as Dashboard › Drivers, Vehicle types, Ride settings, Statements and Maps & live have them. */

const money = (c: Content, cents: number, currency: string, exact = false) => formatCents(cents, currency as Parameters<typeof formatCents>[1], c.lang, exact ? { exact: true } : {});
const zoneOf = (s: DeliverySettings) => s.timezone ?? DEFAULT_RIDES_TIMEZONE;

const types: Collection = {
  id: "vehicle-types",
  icon: "category",
  group: "content",
  permission: "settings",
  has: isRides,
  label: (c) => c.t("rides.vehicleTypes"),
  addLabel: (c) => c.t("rides.addVehicleType"),
  empty: (c) => c.t("rides.noVehicleTypes"),
  head: (c) => samplesIn(c, "vehicle_types"),
  list: async (c) => {
    const [all, { currency }] = await Promise.all([c.store.listVehicleTypes(c.app.id), settingsOf(c)]);
    const offered = new Set(offeredTypes(all).map((v) => v.id));
    const m = (cents: number) => money(c, cents, currency);
    return all.map((v) => ({
      id: String(v.id),
      title: v.name,
      subtitle: c.t("rides.fareLine", { base: m(v.baseCents), perKm: m(v.perKmCents), perMinute: m(v.perMinuteCents), min: m(v.minCents) }),
      image: c.asset(v.imageAssetId),
      status: offered.has(v.id) ? null : { label: c.t("rides.hidden"), tone: "neutral" as const },
      meta: [v.sample && c.t("samples.badge"), `${c.t("rides.seats")}: ${count(c, v.seats)}`],
      words: [v.description],
    }));
  },
  detail: async (c, id) => {
    const v = idOf(id) ? await c.store.getVehicleType(c.app.id, idOf(id)!) : null;
    if (!v) return null;
    const [{ currency }, drivers] = await Promise.all([settingsOf(c), c.store.listCouriers(c.app.id)]);
    const fare = (label: string, cents: number) => fact(bare(label), money(c, cents, currency));
    return {
      title: v.name,
      subtitle: v.description,
      images: [c.asset(v.imageAssetId)],
      status: offeredTypes([v]).length ? { label: c.t("rides.shownInApp"), tone: "good" } : { label: c.t("rides.hidden"), tone: "neutral" },
      sections: [
        {
          title: c.t("rides.fares"),
          facts: [
            fare(c.t("rides.base", { currency }), v.baseCents),
            fare(c.t("rides.perKm", { currency }), v.perKmCents),
            fare(c.t("rides.perMinute", { currency }), v.perMinuteCents),
            fare(c.t("rides.min", { currency }), v.minCents),
            fare(c.t("rides.waitPerMinute", { currency }), v.waitPerMinuteCents),
          ],
        },
        { title: null, facts: [fact(c.t("rides.seats"), count(c, v.seats)), fact(c.t("rides.icon"), iconName(c, v.icon)), fact(c.t("rides.drivers"), count(c, drivers.filter((d) => driverOf(d).vehicleTypeId === v.id).length)), fact(c.t("phoneMove.addedOn"), day(c, v.createdAt))] },
      ],
      actions: sampleAction(c, v.sample),
      deleteText: c.t("rides.deleteType", { name: v.name }),
    };
  },
  form: async (c, id) => {
    const v = id === null ? null : idOf(id) ? await c.store.getVehicleType(c.app.id, idOf(id)!) : null;
    if (id !== null && !v) return null;
    const { currency } = await settingsOf(c);
    return {
      values: vehicleTypeFormValues(v),
      pictures: { image: pictures(c, v?.imageAssetId ? [v.imageAssetId] : []) },
      fields: [
        field.pictures("image", c.t("rides.picture"), 1),
        field.text("name", c.t("rides.typeName"), { required: true, max: RIDES_LIMITS.vehicleTypeName }),
        field.text("description", c.t("rides.typeDescription"), { max: RIDES_LIMITS.vehicleTypeDescription }),
        field.whole("seats", c.t("rides.seats"), { required: true }),
        field.select("icon", c.t("rides.icon"), VEHICLE_ICONS.map((value) => ({ value, label: iconName(c, value) }))),
        field.switch("active", c.t("rides.shownInApp")),
        ...section(c.t("rides.fares"), [
          field.money("base", c.t("rides.base", { currency })),
          field.money("perKm", c.t("rides.perKm", { currency })),
          field.money("perMinute", c.t("rides.perMinute", { currency })),
          field.money("min", c.t("rides.min", { currency })),
          field.money("waitPerMinute", c.t("rides.waitPerMinute", { currency }), { hint: c.t("rides.waitHint") }),
        ]),
      ],
    };
  },
  save: { action: saves(saveVehicleTypeAction), data: (_c, sent, _id, data) => onePhoto(sent, data, "image", "removeImage") },
  remove: { action: deleteVehicleTypeAction },
  move: { action: moveVehicleTypeAction },
  acts: { ...sampleAct("vehicle_types"), ...samplesOut("vehicle_types") },
};

const iconName = (c: Content, icon: string) => ((VEHICLE_ICONS as readonly string[]).includes(icon) ? c.tk(`phoneMove.icon_${icon}`) : icon);

const driverStatus = (c: Content, x: Courier, onRide: boolean): Status =>
  !x.active ? { label: c.t("rides.suspended"), tone: "warn" } : onRide ? { label: c.t("rides.onRide"), tone: "info" } : { label: c.t(x.onDuty ? "rides.online" : "rides.offline"), tone: x.onDuty ? "good" : "neutral" };
const ridesNow = async (c: Content): Promise<Ride[]> => (await c.store.listRides({ appId: c.app.id, statuses: DRIVER_ACTIVE, order: "oldest", offset: 0, limit: 2000 })).items;

const drivers: Collection = {
  id: "drivers",
  icon: "directions_car",
  group: "content",
  permission: "orders",
  has: isRides,
  label: (c) => c.t("rides.drivers"),
  addLabel: (c) => c.t("rides.addDriver"),
  empty: (c) => c.t("rides.noDriversYet"),
  filters: (c) => [
    { value: "online", label: c.t("rides.online") },
    { value: "offline", label: c.t("rides.offline") },
    { value: "suspended", label: c.t("rides.suspended") },
  ],
  list: async (c) => {
    const [all, kinds, now] = await Promise.all([c.store.listCouriers(c.app.id), c.store.listVehicleTypes(c.app.id), ridesNow(c)]);
    return all.map((x) => {
      const d = driverOf(x);
      const rating = ratingOf(x);
      return {
        id: String(x.id),
        title: x.name,
        subtitle: joined(c, [x.phone ?? x.email, kinds.find((v) => v.id === d.vehicleTypeId)?.name]),
        image: c.asset(d.photoAssetId),
        status: driverStatus(c, x, now.some((r) => r.driverId === x.id)),
        meta: [joined(c, [d.carColor, sampleWords(d.carModel, c.k), d.plate]), rating !== null && c.t("rides.ratingLine", { rating: String(rating), count: d.ratingCount })],
        filters: [!x.active ? "suspended" : x.onDuty ? "online" : "offline"],
        words: [x.email],
      };
    });
  },
  detail: async (c, id) => {
    const x = idOf(id) ? await c.store.getCourier(c.app.id, idOf(id)!) : null;
    if (!x) return null;
    const d = driverOf(x);
    const [settings, kinds, now] = await Promise.all([settingsOf(c), c.store.listVehicleTypes(c.app.id), ridesNow(c)]);
    const mine = now.filter((r) => r.driverId === x.id);
    const rating = ratingOf(x);
    const zone = zoneOf(settings);
    return {
      title: x.name,
      subtitle: rating !== null ? c.t("rides.ratingLine", { rating: String(rating), count: d.ratingCount }) : null,
      images: [c.asset(d.photoAssetId)],
      status: driverStatus(c, x, mine.length > 0),
      sections: [
        { title: null, facts: [fact(c.t("rides.phone"), x.phone, "phone"), fact(c.t("rides.email"), x.email, "email"), fact(c.t("phoneMove.addedOn"), day(c, x.createdAt))] },
        {
          title: c.t("phoneMove.vehicle"),
          facts: [
            fact(c.t("rides.vehicleTypeOf"), kinds.find((v) => v.id === d.vehicleTypeId)?.name ?? c.t("rides.noType")),
            fact(bare(c.t("rides.carModel")), sampleWords(d.carModel, c.k)),
            fact(c.t("rides.carColor"), d.carColor),
            fact(c.t("rides.plate"), d.plate, "code"),
            fact(bare(c.t("rides.driverShare")), `${shareText(d.commissionBp ?? ridesSettingsOf(settings).commissionBp) || "0"}%`),
          ],
        },
        { title: c.t("rides.documents"), text: c.t("rides.documentsHint"), facts: await Promise.all(d.documents.map((doc, i) => paperFact(c, doc.label, doc.assetId, `document${i}`))) },
        ...(x.onDuty && x.lat !== null && x.locatedAt ? [{ title: c.t("rides.lastSeen", { time: dayTime(c, x.locatedAt, zone)! }), facts: [place(c.t("food.map"), x)] }] : []),
        {
          title: c.t("taxi.ridesNow"),
          lines: mine.map((r) => ({ title: `${rideReference(r)} · ${c.tk(`rides.status_${r.status}`)}`, detail: `${sampleWords(r.riderName, c.k)} · ${c.t("taxi.fromTo", { from: sampleWords(r.pickup.address, c.k), to: sampleWords(r.dropoff.address, c.k) })}` })),
        },
        { title: c.t("rides.howDrivers"), text: c.t("rides.howDriversText") },
      ],
      actions: [x.active ? { id: "suspend", label: c.t("rides.suspend"), tone: "danger" } : { id: "approve", label: c.t("rides.approve"), tone: "primary" }],
      deleteText: c.t("rides.deleteConfirm"),
    };
  },
  form: async (c, id) => {
    const x = id === null ? null : idOf(id) ? await c.store.getCourier(c.app.id, idOf(id)!) : null;
    if (id !== null && !x) return null;
    const [settings, kinds] = await Promise.all([settingsOf(c), c.store.listVehicleTypes(c.app.id)]);
    const d = x ? driverOf(x) : null;
    const byEmail = emailOnly(c.app);
    const { phone, email, ...values } = driverFormValues(x);
    return {
      values: { ...values, ...(byEmail ? { email: email! } : { phone: phone! }), documentLabel: "" },
      pictures: { photo: pictures(c, d?.photoAssetId ? [d.photoAssetId] : []), document: [] },
      fields: [
        field.pictures("photo", c.t("rides.photo"), 1, { hint: c.t("rides.photoHint") }),
        field.text("name", c.t("rides.name"), { required: true, max: DELIVERY_LIMITS.courierName }),
        byEmail ? field.email("email", c.t("rides.email"), { required: true, hint: c.t("rides.emailHint") }) : field.phone("phone", c.t("rides.phone"), { required: true, hint: c.t("rides.phoneHint") }),
        ...section(c.t("phoneMove.vehicle"), [
          field.select("vehicleTypeId", c.t("rides.vehicleTypeOf"), [{ value: "", label: c.t("rides.noType") }, ...kinds.map((v) => ({ value: String(v.id), label: v.name }))]),
          field.text("carModel", c.t("rides.carModel"), { max: RIDES_LIMITS.carField }),
          field.text("carColor", c.t("rides.carColor"), { max: RIDES_LIMITS.carField }),
          field.text("plate", c.t("rides.plate"), { max: RIDES_LIMITS.plate }),
          field.decimal("share", c.t("rides.driverShare"), { hint: c.t("rides.driverShareHint", { percent: shareText(ridesSettingsOf(settings).commissionBp) || "0" }) }),
        ]),
        ...section(c.t("rides.documents"), [
          d?.documents.length ? field.checks("removeDocuments", c.t("phoneMove.removeDocuments"), d.documents.map((doc) => ({ value: `removeDocument-${doc.assetId}`, label: c.t("rides.removeDocument", { label: doc.label }) }))) : null,
          field.text("documentLabel", c.t("phoneMove.newDocument"), { max: RIDES_LIMITS.documentLabel, hint: c.t("rides.documentLabelPlaceholder") }),
          field.pictures("document", c.t("phoneMove.documentPhoto"), 1, { hint: c.t("phoneMove.documentPhotoHint") }),
          field.file("documentFile", c.t("phoneMove.documentPdf"), { accept: [".pdf"], max: 5 }),
        ]),
      ],
    };
  },
  save: {
    action: saves(saveDriverAction),
    data: async (c, sent, id, data) => {
      const x = idOf(id) ? await c.store.getCourier(c.app.id, idOf(id)!) : null;
      if (x) keepContact(c, x, data);
      onePhoto(sent, data, "photo", "removePhoto");
      const paper = sent.pictures.document?.added[0] ?? sent.files.documentFile;
      data.delete("documentFile");
      if (paper) data.set("document", paper);
    },
  },
  remove: { action: deleteDriverAction },
  files: paperFiles("document", RIDES_LIMITS.documents, "driver_document", async (c, id) => {
    const x = idOf(id) ? await c.store.getCourier(c.app.id, idOf(id)!) : null;
    return x ? driverOf(x).documents : [];
  }),
  acts: onOff(setDriverActiveAction, "approve", "suspend", (_c, _id, data, active) => data.set("active", String(active))),
};

const settings: Collection = {
  id: "ride-settings",
  icon: "settings",
  group: "settings",
  permission: "settings",
  has: isRides,
  single: true,
  label: (c) => c.t("rides.settings"),
  form: async (c) => {
    const s = await settingsOf(c);
    const rides = ridesSettingsOf(s);
    const t = c.t;
    const { currency } = s;
    const [plan, builds] = await Promise.all([appPlan(c.store, c.owner.licenses.find((l) => l.appId === c.app.id) ?? null, c.now), c.store.listBuildsByApp(c.app.id, 1)]);
    const name = courierAppNameOf(c.app, s);
    const values = rideSettingsFormValues(s);
    // Areas and codes are rows here, not lines of text.
    delete values.areas;
    delete values.promos;
    return {
      values,
      rows: {
        areas: rides.areas.map((a) => ({ name: a.name, "at.lat": String(a.lat), "at.lng": String(a.lng), radius: String(a.radiusKm) })),
        promos: rides.promos.filter((p) => p.active).map((p) => ({ code: p.code, percent: String(p.percentOff), most: p.maxOffCents === null ? "" : centsToDecimal(p.maxOffCents), ends: p.endsAt?.slice(0, 10) ?? "", rides: p.maxRides === null ? "" : String(p.maxRides) })),
      },
      pictures: { driverIcon: pictures(c, s.courierIconAssetId ? [s.courierIconAssetId] : []) },
      fields: [
        ...section(t("rides.fares"), [
          field.select("currency", t("rides.currency"), currencies(c), { required: true }),
          field.select("timezone", t("rides.timezone"), zones(c, values.timezone!), { required: true, hint: t("rides.timezoneHint") }),
          choice("fareMode", t("rides.fareMode"), [
            { value: "upfront", label: t("rides.fareUpfront"), hint: t("rides.fareUpfrontHint") },
            { value: "metered", label: t("rides.fareMetered"), hint: t("rides.fareMeteredHint") },
          ]),
          field.decimal("share", t("rides.yourShareSetting"), { hint: t("rides.yourShareHint") }),
          field.whole("speedKmh", t("rides.speed"), { required: true, hint: t("rides.speedHint") }),
        ]),
        ...section(t("rides.payWays"), [field.switch("cash", t("rides.payCash")), field.switch("card", t("rides.payCard"), { hint: t("phoneMove.payCardHint") })]),
        ...section(t("rides.matching"), [
          choice("matching", t("rides.matching"), [
            { value: "nearest", label: t("rides.matchNearest"), hint: t("rides.matchNearestHint") },
            { value: "dispatch", label: t("rides.matchDispatch"), hint: t("rides.matchDispatchHint") },
          ]),
          field.decimal("matchRadiusKm", t("rides.matchRadius"), { required: true }),
          field.whole("offerSeconds", t("rides.offerSeconds"), { required: true }),
          field.switch("scheduling", t("rides.scheduling")),
        ]),
        ...section(t("rides.cancelling"), [
          field.whole("cancelFreeMinutes", t("rides.cancelFreeMinutes"), { required: true }),
          field.money("cancelFee", t("rides.cancelFee", { currency }), { hint: t("rides.cancelFeeHint") }),
          field.whole("noShowMinutes", t("rides.noShowMinutes"), { required: true }),
          field.whole("freeWaitMinutes", t("rides.freeWaitMinutes"), { required: true }),
        ]),
        ...section(t("rides.safety"), [field.switch("pin", t("rides.pin")), field.phone("emergencyPhone", t("rides.emergencyPhone"), { hint: t("rides.emergencyHint") })]),
        ...section(bare(t("rides.areas")), [
          field.rows("areas", t("rides.areas"), [field.text("name", t("market.aName"), { required: true, max: RIDES_LIMITS.areaName }), field.place("at", t("market.aMap"), { required: true }), field.decimal("radius", t("market.aRadius"), { required: true })], RIDES_LIMITS.areas),
        ]),
        ...section(bare(t("rides.promos")), [
          field.rows(
            "promos",
            t("rides.promos"),
            [
              field.text("code", t("phoneMove.promoCode"), { required: true, max: RIDES_LIMITS.promoCode }),
              field.whole("percent", t("phoneMove.promoPercent"), { required: true }),
              field.money("most", t("phoneMove.promoMost"), { unit: currency }),
              field.date("ends", t("phoneMove.promoEnds")),
              field.whole("rides", t("phoneMove.promoRides")),
            ],
            RIDES_LIMITS.promos,
          ),
        ]),
        ...section(
          t("rides.driverApp"),
          secondAppFields(c, {
            name: "driverAppName",
            label: t("rides.driverAppName"),
            hint: t("rides.driverAppNameHint", { name: courierAppNameOf(c.app, { courierAppName: null }) }),
            intro: t("rides.driverAppText", { name }),
            off: hasFeature(plan, "courier_app") ? null : plain(t("rides.driverAppBundleOff")),
            before: workedInCustomersApp(s, builds.length > 0) ? t("rides.driverAppBefore", { name }) : null,
            icon: "driverIcon",
            iconLabel: t("rides.driverIcon"),
            iconHint: t("rides.driverIconHint"),
          }),
        ),
      ],
    };
  },
  save: {
    action: saves(saveRideSettingsAction),
    data: (_c, sent, _id, data) => {
      const line = (parts: string[]) => parts.join(", ");
      data.set("areas", filled(sent, "areas").map((a) => line([wordsIn(a.name ?? ""), a["at.lat"] ?? "", a["at.lng"] ?? "", amountIn(a.radius ?? "")])).join("\n"));
      data.set("promos", filled(sent, "promos").map((p) => line([(p.code ?? "").trim(), (p.percent ?? "").trim(), amountIn(p.most ?? "") || "-", p.ends || "-", (p.rides ?? "").trim() || "-"])).join("\n"));
      onePhoto(sent, data, "driverIcon", "removeDriverIcon");
    },
  },
};

// Statements: "<month>.<place in it>", read only.

/** The month's start and the next month's, in the company's time zone. */
function monthRange(month: string, zone: string): { since: Date; until: Date } {
  const [y, m] = month.split("-").map(Number) as [number, number];
  const next = m === 12 ? `${y + 1}-01` : `${y}-${String(m + 1).padStart(2, "0")}`;
  return { since: localToUtc(`${month}-01`, "00:00", zone), until: localToUtc(`${next}-01`, "00:00", zone) };
}

const KEYS = ["rides", "faresCents", "commissionCents", "cashCents", "cardCents", "feesCents"] as const;
type Sums = Pick<RideStatementRow, (typeof KEYS)[number]>;
const totalOf = (rows: RideStatementRow[]): Sums => Object.fromEntries(KEYS.map((key) => [key, rows.reduce((n, r) => n + r[key], 0)])) as unknown as Sums;
/** What the driver keeps is the fares less the company's share; they collected the cash. */
const balanceOf = (r: Sums) => r.cashCents - (r.faresCents - r.commissionCents);
const rowId = (month: string, r: RideStatementRow, i: number) => `${month}.${r.driverId === null ? `x${i}` : r.driverId}`;

const statements: Collection = {
  id: "ride-statements",
  icon: "receipt_long",
  group: "content",
  permission: "orders",
  has: isRides,
  label: (c) => c.t("rides.statements"),
  empty: (c) => c.t("rides.noStatement"),
  filters: (c) => months(new Date(`${utcToLocal(c.now, DEFAULT_RIDES_TIMEZONE).date}T00:00:00Z`)).map((value) => ({ value, label: monthName(c, value) })),
  pages: async (c, q) => {
    const s = await settingsOf(c);
    const zone = zoneOf(s);
    const month = q.filter ?? utcToLocal(c.now, zone).date.slice(0, 7);
    const range = monthRange(month, zone);
    const rows = await c.store.rideStatement(c.app.id, range.since, range.until);
    const line = (id: string, title: string, r: Sums): Row => {
      const balance = balanceOf(r);
      return {
        id,
        title,
        subtitle: `${c.t("rides.fares")}: ${money(c, r.faresCents, s.currency, true)}`,
        status: { label: balanceText(c, balance, s.currency), tone: balance > 0 ? "warn" : balance < 0 ? "info" : "good" },
        meta: [`${c.t("rides.ridesCount")}: ${count(c, r.rides)}`, `${c.t("rides.yourShare")}: ${money(c, r.commissionCents, s.currency, true)}`],
      };
    };
    const all = rows.map((r, i) => line(rowId(month, r, i), r.driverName, r));
    if (rows.length) all.unshift({ ...line(`${month}.all`, `${c.t("rides.total")} · ${monthName(c, month)}`, totalOf(rows)) });
    return { total: all.length, rows: pageOf(all, q) };
  },
  detail: async (c, id) => {
    const at = /^(\d{4}-(?:0[1-9]|1[0-2]))\.(all|x?\d{1,15})$/.exec(id);
    if (!at) return null;
    const s = await settingsOf(c);
    const range = monthRange(at[1]!, zoneOf(s));
    const rows = await c.store.rideStatement(c.app.id, range.since, range.until);
    const all = at[2] === "all";
    const found = all ? null : (rows.find((r, i) => rowId(at[1]!, r, i) === id) ?? null);
    if (all ? !rows.length : !found) return null;
    const r: Sums = found ?? totalOf(rows);
    const m = (cents: number) => money(c, cents, s.currency, true);
    return {
      title: found?.driverName ?? c.t("rides.total"),
      subtitle: monthName(c, at[1]!),
      sections: [
        {
          title: null,
          facts: [
            fact(c.t("rides.ridesCount"), count(c, r.rides)),
            fact(c.t("rides.fares"), m(r.faresCents)),
            fact(c.t("rides.yourShare"), m(r.commissionCents)),
            fact(c.t("rides.cashCollected"), m(r.cashCents)),
            fact(c.t("rides.byCard"), m(r.cardCents)),
            fact(c.t("rides.fees"), m(r.feesCents)),
            fact(c.t("rides.balance"), balanceText(c, balanceOf(r), s.currency)),
          ],
          text: c.t("rides.statementHint"),
        },
        ...(all ? [{ title: c.t("rides.drivers"), lines: rows.map((x) => ({ title: x.driverName, detail: `${c.t("rides.ridesCount")}: ${count(c, x.rides)} · ${c.t("rides.fares")}: ${m(x.faresCents)}`, amount: balanceText(c, balanceOf(x), s.currency) })) }] : []),
      ],
    };
  },
};

const balanceText = (c: Content, cents: number, currency: string) =>
  cents > 0 ? c.t("rides.owesYou", { amount: money(c, cents, currency, true) }) : cents < 0 ? c.t("rides.youOwe", { amount: money(c, -cents, currency, true) }) : c.t("rides.settled");

// Maps & live: the map and the live database, each with its test. The dashboard keeps both in one form.

const PARTS = { tiles: "taxi.part_tiles", search: "taxi.part_search", routes: "taxi.part_routes" } as const;

/** The dashboard's test, its parts said in one message. */
const testMap: Runs = async (_data, owner) => {
  const { checks, message } = await testTaxiMapAction();
  if (!checks) return { message };
  const text = checks.map((x) => `${owner.t(PARTS[x.part])}: ${x.ok ? owner.t("taxi.works") : owner.k(x.problem ?? "It didn't answer.")}`).join("\n");
  return { ok: checks.every((x) => x.ok), message: text };
};

const taxiOf = async (c: Content) => taxiSettingsOf(await settingsOf(c));
/** Whether the saved map can be kept as it is (the form refuses one that lacks its key or tiles). */
const mapReady = (c: Content, taxi: Awaited<ReturnType<typeof taxiOf>>) => (taxi.provider === "google" ? Boolean(taxi.googleKeyEncrypted) : Boolean(taxi.tilesUrl) || !isTaxiApp(c.app));

const maps: Collection = {
  id: "maps-live",
  icon: "map",
  group: "settings",
  permission: "settings",
  has: isRides,
  label: (c) => c.t("taxi.settings"),
  list: async (c) => {
    const taxi = await taxiOf(c);
    const set = (on: boolean) => ({ label: c.t(on ? "phoneMove.set" : "phoneMove.notSet"), tone: on ? ("good" as const) : ("neutral" as const) });
    return [
      { id: "map", title: c.t("taxi.map"), subtitle: c.t(taxi.provider === "google" ? "taxi.google" : "taxi.osm"), status: set(taxi.provider === "google" ? Boolean(taxi.googleKeyEncrypted) : Boolean(taxi.tilesUrl)) },
      { id: "live", title: c.t("taxi.live"), subtitle: taxi.databaseUrl, status: set(Boolean(taxi.databaseUrl)) },
    ];
  },
  detail: async (c, id) => {
    if (id !== "map" && id !== "live") return null;
    const taxi = await taxiOf(c);
    if (id === "live") {
      return {
        title: c.t("taxi.live"),
        sections: [
          { title: null, text: c.t("taxi.liveIntro"), facts: [fact(c.t("taxi.databaseUrl"), taxi.databaseUrl ?? c.t("phoneMove.notSet"), taxi.databaseUrl ? "code" : undefined)] },
          { title: c.t("taxi.rules"), text: c.t("taxi.rulesIntro"), facts: [fact(c.t("taxi.rules"), LIVE_RULES, "code")] },
        ],
        actions: [{ id: "test_live", label: c.t("taxi.testLive"), tone: "primary" }],
      };
    }
    const google = taxi.provider === "google";
    const ours = isTaxiApp(c.app) || google || taxi.tilesUrl ? null : c.t((await platformSetting(c.store, "maps"))?.value.tilesUrl ? "taxi.yallappMap" : "taxi.yallappMapOff");
    const parts: Section[] = [
      {
        title: null,
        text: ours ?? c.t("taxi.mapIntro"),
        facts: [
          fact(c.t("taxi.provider"), c.t(google ? "taxi.google" : "taxi.osm")),
          // Whether there is a key, never the key.
          (google || Boolean(taxi.googleKeyEncrypted)) && fact(c.t("taxi.googleKey"), c.t(taxi.googleKeyEncrypted ? "phoneMove.set" : "phoneMove.notSet")),
          !google && fact(c.t("taxi.tilesUrl"), taxi.tilesUrl ?? c.t("phoneMove.notSet"), taxi.tilesUrl ? "code" : undefined),
          !google && fact(c.t("taxi.attribution"), taxi.attribution),
          !google && fact(bare(c.t("taxi.searchUrl")), taxi.searchUrl, "code"),
          !google && fact(bare(c.t("taxi.routingUrl")), taxi.routingUrl, "code"),
        ],
      },
    ];
    return {
      title: c.t("taxi.map"),
      sections: parts,
      actions: [{ id: "test_map", label: c.t("taxi.testMap"), tone: "primary" }, ...(taxi.googleKeyEncrypted ? [{ id: "remove_key", label: c.t("taxi.removeKey"), tone: "danger" as const, confirm: c.t("phoneMove.removeKeyConfirm") }] : [])],
    };
  },
  form: async (c, id) => {
    if (id !== "map" && id !== "live") return null;
    const taxi = await taxiOf(c);
    const values: Record<string, string> = {};
    const fields: Field[] = [];
    if (id === "map" || !mapReady(c, taxi)) {
      const google = { field: "provider", is: ["google"] };
      const osm = { field: "provider", is: ["osm"] };
      const example = "https://tiles.example.com/{z}/{x}/{y}.png";
      Object.assign(values, { provider: taxi.provider, googleKey: "", tilesUrl: taxi.tilesUrl ?? "", attribution: taxi.attribution ?? "", searchUrl: taxi.searchUrl ?? "", routingUrl: taxi.routingUrl ?? "" });
      fields.push(
        ...section(c.t("taxi.map"), [
          choice("provider", c.t("taxi.provider"), [
            { value: "google", label: c.t("taxi.google"), hint: c.t("taxi.googleHint") },
            { value: "osm", label: c.t("taxi.osm"), hint: c.t("taxi.osmHint") },
          ]),
          field.text("googleKey", c.t("taxi.googleKey"), { max: TAXI_LIMITS.googleKey, required: !taxi.googleKeyEncrypted, hint: c.t(taxi.googleKeyEncrypted ? "phoneMove.keyKept" : "taxi.googleKeyHint"), when: google }),
          field.text("tilesUrl", c.t("taxi.tilesUrl"), { max: TAXI_LIMITS.url, required: isTaxiApp(c.app), hint: c.t("taxi.tilesUrlHint", { example }), when: osm }),
          field.text("attribution", c.t("taxi.attribution"), { max: TAXI_LIMITS.attribution, hint: c.t("taxi.attributionHint"), when: osm }),
          field.url("searchUrl", c.t("taxi.searchUrl"), { max: TAXI_LIMITS.url, hint: c.t("taxi.searchUrlHint"), when: osm }),
          field.url("routingUrl", c.t("taxi.routingUrl"), { max: TAXI_LIMITS.url, hint: c.t("taxi.routingUrlHint"), when: osm }),
        ]),
      );
    }
    if (id === "live") {
      values.databaseUrl = taxi.databaseUrl ?? "";
      fields.push(...section(c.t("taxi.live"), [field.url("databaseUrl", c.t("taxi.databaseUrl"), { max: TAXI_LIMITS.url, hint: c.t("taxi.databaseUrlHint") })]));
    }
    return { values, fields };
  },
  save: {
    action: saves(saveTaxiSettingsAction),
    // What this half of the form doesn't have stays as saved; an empty key keeps the saved one.
    data: async (c, sent, _id, data) => {
      const taxi = await taxiOf(c);
      for (const name of ["provider", "tilesUrl", "attribution", "searchUrl", "routingUrl", "databaseUrl"] as const) if (!(name in sent.values)) data.set(name, taxi[name] ?? "");
    },
  },
  acts: { test_map: { action: testMap }, remove_key: { action: removeGoogleKeyAction }, test_live: { action: testLiveDatabaseAction } },
};

export const RIDES: readonly Collection[] = [drivers, types, statements, settings, maps];
