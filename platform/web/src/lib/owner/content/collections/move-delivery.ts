import { addCourierAction, deleteCourierAction, deleteDeliveryServiceAction, moveDeliveryServiceAction, saveDeliveryServiceAction, saveDeliverySettingsAction, setCourierActiveAction, updateCourierAction } from "@/app/actions/delivery";
import { centsToDecimal } from "../../../catalog/money";
import { onYallappCourier } from "../../../courier-hub/access";
import { courierHubSetting } from "../../../courier-hub/review";
import type { Courier, DeliverySettings, Shipment } from "../../../data/types";
import { courierAppNameOf, workedInCustomersApp } from "../../../delivery/courier-app";
import { courierEarnings } from "../../../delivery/courier-pay";
import { serviceFormValues } from "../../../delivery/forms";
import { COURIER_ACTIVE, shipmentReference } from "../../../delivery/service";
import { DELIVERY_LIMITS } from "../../../delivery/settings";
import { appPlan } from "../../../entitlements";
import { DEFAULT_FOOD_TIMEZONE } from "../../../food/service";
import { hasFeature } from "../../../plans";
import { day, dayTime, fact, field, idOf, joined, pictures, price, saves, section } from "../build";
import type { Collection, Content, Field, Runs, Status } from "../types";
import { amountIn, bare, choice, currencies, emailOnly, filled, isDelivery, isFood, keepContact, onePhoto, onOff, place, plain, sampleAct, sampleAction, settingsOf, wordsIn, zones } from "./move-parts";
import { samplesIn, samplesOut } from "./papers";

/** 315 A delivery company's services, couriers and settings (a food company's couriers and settings too), as Dashboard › Couriers and Delivery settings have them. */

const zoneOf = (s: DeliverySettings) => s.timezone ?? DEFAULT_FOOD_TIMEZONE;

const services: Collection = {
  id: "delivery-services",
  icon: "local_shipping",
  group: "content",
  permission: "settings",
  // A food company's prices are its delivery fee only.
  has: (app) => app.connector?.kind === "deliveries",
  label: (c) => c.t("delivery.services"),
  addLabel: (c) => c.t("delivery.addService"),
  empty: (c) => c.t("delivery.noServices"),
  head: (c) => samplesIn(c, "delivery_services"),
  list: async (c) => {
    const [all, { currency }] = await Promise.all([c.store.listDeliveryServices(c.app.id), settingsOf(c)]);
    return all.map((s) => ({
      id: String(s.id),
      title: s.name,
      subtitle: joined(c, [s.extraCents > 0 ? `+${price(c, s.extraCents, currency)}` : null, s.eta]),
      image: c.asset(s.imageAssetId),
      status: s.active ? null : { label: c.t("delivery.hidden"), tone: "neutral" as const },
      meta: [s.sample && c.t("samples.badge"), s.description],
    }));
  },
  detail: async (c, id) => {
    const s = idOf(id) ? await c.store.getDeliveryService(c.app.id, idOf(id)!) : null;
    if (!s) return null;
    const { currency } = await settingsOf(c);
    return {
      title: s.name,
      subtitle: s.eta,
      images: [c.asset(s.imageAssetId)],
      status: s.active ? { label: c.t("phoneMove.shown"), tone: "good" } : { label: c.t("delivery.hidden"), tone: "neutral" },
      sections: [
        { title: bare(c.t("delivery.serviceDescription")), text: s.description },
        { title: null, facts: [fact(bare(c.t("delivery.extra", { currency })), s.extraCents > 0 ? `+${price(c, s.extraCents, currency)}` : null), fact(bare(c.t("delivery.eta")), s.eta), fact(c.t("phoneMove.addedOn"), day(c, s.createdAt))] },
      ],
      actions: sampleAction(c, s.sample),
      deleteText: c.t("delivery.deleteService", { name: s.name }),
    };
  },
  form: async (c, id) => {
    const s = id === null ? null : idOf(id) ? await c.store.getDeliveryService(c.app.id, idOf(id)!) : null;
    if (id !== null && !s) return null;
    const { currency } = await settingsOf(c);
    return {
      values: serviceFormValues(s),
      pictures: { image: pictures(c, s?.imageAssetId ? [s.imageAssetId] : []) },
      fields: [
        field.pictures("image", c.t("delivery.picture"), 1, { hint: c.t("delivery.pictureHint") }),
        field.text("name", c.t("delivery.serviceName"), { required: true, max: DELIVERY_LIMITS.serviceName }),
        field.money("extra", c.t("delivery.extra", { currency }), { hint: c.t("delivery.extraHint") }),
        field.text("eta", c.t("delivery.eta"), { max: DELIVERY_LIMITS.eta, hint: c.t("delivery.etaHint") }),
        field.text("description", c.t("delivery.serviceDescription"), { max: DELIVERY_LIMITS.serviceDescription }),
        field.switch("active", c.t("delivery.activeService")),
      ],
    };
  },
  save: { action: saves(saveDeliveryServiceAction), data: (_c, sent, _id, data) => onePhoto(sent, data, "image", "removeImage") },
  remove: { action: deleteDeliveryServiceAction },
  move: { action: moveDeliveryServiceAction },
  acts: { ...sampleAct("delivery_services"), ...samplesOut("delivery_services") },
};

const courierStatus = (c: Content, x: Courier): Status => (x.active ? { label: c.t(x.onDuty ? "delivery.activeNow" : "delivery.offNow"), tone: x.onDuty ? "good" : "neutral" } : { label: c.t("delivery.paused"), tone: "warn" });
const working = async (c: Content): Promise<Shipment[]> => (await c.store.listShipments({ appId: c.app.id, statuses: COURIER_ACTIVE, order: "oldest", offset: 0, limit: 1000 })).items;
/** What each courier earned in 30 days, where the company says what it pays. */
const earnings = async (c: Content, s: DeliverySettings) => (onYallappCourier(c.app, s) && (s.courierPay?.kind ?? "none") !== "none" ? courierEarnings(c.store, c.app.id, s.currency, c.now) : null);

const saveCourier: Runs = (data) => (data.get("id") ? updateCourierAction({}, data) : addCourierAction({}, data));

const couriers: Collection = {
  id: "couriers",
  icon: "two_wheeler",
  group: "content",
  permission: "orders",
  has: isDelivery,
  label: (c) => c.t("delivery.couriers"),
  addLabel: (c) => c.t("delivery.addCourier"),
  empty: (c) => c.t("delivery.noCouriersYet"),
  filters: (c) => [
    { value: "on", label: c.t("delivery.activeNow") },
    { value: "off", label: c.t("delivery.offNow") },
    { value: "paused", label: c.t("delivery.paused") },
  ],
  list: async (c) => {
    const settings = await settingsOf(c);
    const [all, jobs, earned] = await Promise.all([c.store.listCouriers(c.app.id), working(c), earnings(c, settings)]);
    return all.map((x) => ({
      id: String(x.id),
      title: x.name,
      subtitle: joined(c, [x.phone ?? x.email, x.vehicle]),
      status: courierStatus(c, x),
      meta: [c.t("delivery.jobsNow", { count: jobs.filter((s) => s.courierId === x.id).length }), earned && c.t("delivery.courierEarned", { amount: price(c, earned.get(x.id) ?? 0, settings.currency)! })],
      filters: [!x.active ? "paused" : x.onDuty ? "on" : "off"],
      words: [x.email],
    }));
  },
  detail: async (c, id) => {
    const x = idOf(id) ? await c.store.getCourier(c.app.id, idOf(id)!) : null;
    if (!x) return null;
    const settings = await settingsOf(c);
    const zone = zoneOf(settings);
    const [jobs, earned] = await Promise.all([working(c), earnings(c, settings)]);
    const hub = onYallappCourier(c.app, settings);
    return {
      title: x.name,
      subtitle: x.vehicle,
      status: courierStatus(c, x),
      sections: [
        {
          title: null,
          facts: [
            fact(c.t("delivery.phone"), x.phone, "phone"),
            fact(c.t("delivery.email"), x.email, "email"),
            fact(bare(c.t("delivery.vehicle")), x.vehicle),
            fact(c.t("phoneMove.earned30"), earned ? price(c, earned.get(x.id) ?? 0, settings.currency) : null),
            fact(c.t("phoneMove.addedOn"), day(c, x.createdAt)),
          ],
          text: hub ? (x.hubSignedInAt ? c.t("delivery.hubLastSignIn", { time: dayTime(c, x.hubSignedInAt, zone)! }) : c.t("delivery.hubNever")) : null,
        },
        ...(x.lat !== null && x.locatedAt ? [{ title: c.t("delivery.lastSeen", { time: dayTime(c, x.locatedAt, zone)! }), facts: [place(c.t("food.map"), x)] }] : []),
        {
          title: c.t("delivery.jobsNowTitle"),
          lines: jobs
            .filter((s) => s.courierId === x.id)
            .map((s) => ({ title: `${shipmentReference(s)} · ${c.tk(`delivery.status_${s.status}`)}`, detail: `${s.pickup.address} → ${s.dropoff.address}`, amount: price(c, s.priceCents, s.currency) })),
        },
        { title: c.t("delivery.howCouriers"), text: c.t(hub ? "delivery.howCouriersHub" : "delivery.howCouriersText") },
      ],
      actions: [x.active ? { id: "pause", label: c.t("delivery.pause") } : { id: "resume", label: c.t("delivery.resume"), tone: "primary" }],
      deleteText: c.t("delivery.deleteConfirm"),
    };
  },
  form: async (c, id) => {
    const x = id === null ? null : idOf(id) ? await c.store.getCourier(c.app.id, idOf(id)!) : null;
    if (id !== null && !x) return null;
    const byEmail = emailOnly(c.app);
    return {
      values: { name: x?.name ?? "", ...(byEmail ? { email: x?.email ?? "" } : { phone: x?.phone ?? "" }), vehicle: x?.vehicle ?? "" },
      fields: [
        field.text("name", c.t("delivery.name"), { required: true, max: DELIVERY_LIMITS.courierName }),
        byEmail ? field.email("email", c.t("delivery.email"), { required: true, hint: c.t("delivery.emailHint") }) : field.phone("phone", c.t("delivery.phone"), { required: true, hint: c.t("delivery.phoneHint") }),
        field.text("vehicle", c.t("delivery.vehicle"), { max: DELIVERY_LIMITS.vehicle, hint: c.t("delivery.vehicleHint") }),
      ],
    };
  },
  save: {
    action: saveCourier,
    data: async (c, _sent, id, data) => {
      const x = idOf(id) ? await c.store.getCourier(c.app.id, idOf(id)!) : null;
      if (x) keepContact(c, x, data);
    },
  },
  remove: { action: deleteCourierAction },
  acts: onOff(setCourierActiveAction, "resume", "pause", (_c, _id, data, active) => data.set("active", String(active))),
};

/** 112.3 The couriers' or drivers' own app: its name and icon; its iPhone Firebase file is a file of a computer. */
export function secondAppFields(c: Content, words: { name: string; label: string; hint: string; intro: string; before: string | null; off: string | null; icon: string; iconLabel: string; iconHint: string }, when?: Field["when"]): Field[] {
  return [
    field.text(words.name, words.label, { max: DELIVERY_LIMITS.courierAppName, hint: [words.intro, words.off, words.before, words.hint].filter(Boolean).join("\n"), ...(when ? { when } : {}) }),
    field.pictures(words.icon, words.iconLabel, 1, { hint: words.iconHint, ...(when ? { when } : {}) }),
  ];
}

const settings: Collection = {
  id: "delivery-settings",
  icon: "local_shipping",
  group: "settings",
  permission: "settings",
  has: isDelivery,
  single: true,
  label: (c) => c.t("delivery.settings"),
  form: async (c) => {
    const s = await settingsOf(c);
    const t = c.t;
    const { currency } = s;
    const food = isFood(c.app);
    const hub = c.app.appType === "delivery";
    const [plan, builds, links] = await Promise.all([appPlan(c.store, c.owner.licenses.find((l) => l.appId === c.app.id) ?? null, c.now), c.store.listBuildsByApp(c.app.id, 1), hub ? courierHubSetting(c.store) : null]);
    const money = (cents: number | undefined) => (cents && cents > 0 ? centsToDecimal(cents) : "");
    const pay = s.courierPay;
    const own = courierAppNameOf(c.app, { courierAppName: null });
    const name = courierAppNameOf(c.app, s);
    const pricing = (is: string) => ({ field: "pricing", is: [is] });
    const paid = (is: string) => ({ field: "courierPay", is: [is] });
    const company = (c.app.appName ?? "").trim() || t("emails.yourAppName");
    const hubText = links ? [t("delivery.hubSteps", { company }), ...(links.playUrl || links.appStoreUrl ? [[t("delivery.hubGet"), links.playUrl, links.appStoreUrl].filter(Boolean).join(" ")] : [])].join("\n") : "";
    return {
      values: {
        currency,
        pricing: s.pricing,
        fixed: money(s.fixedCents),
        base: money(s.baseCents),
        perKm: money(s.perKmCents),
        min: money(s.minCents),
        maxKm: s.maxKm === null ? "" : String(s.maxKm),
        cash: s.cash ? "on" : "",
        card: s.card ? "on" : "",
        tracking: s.tracking,
        assignment: s.assignment,
        courierAppName: s.courierAppName ?? "",
        ...(hub
          ? {
              couriersWork: s.courierApp === "yallapp_courier" ? "yallapp_courier" : "own",
              courierPay: pay?.kind ?? "none",
              courierPayFixed: pay?.kind === "fixed" ? money(pay.cents) : "",
              courierPayPercent: pay?.kind === "percent" ? String(pay.percent) : "",
              courierPayBase: pay?.kind === "distance" ? money(pay.cents) : "",
              courierPayPerKm: pay?.kind === "distance" ? money(pay.perKmCents) : "",
            }
          : {}),
        ...(food ? { cuisines: (s.cuisines ?? []).map((x) => x.name).join("\n"), foodCourierJob: s.foodCourierJob ?? "accepted", timezone: zoneOf(s) } : {}),
      },
      rows: { zones: s.zones.map((z) => ({ name: z.name, price: centsToDecimal(z.cents) })) },
      pictures: { courierIcon: pictures(c, s.courierIconAssetId ? [s.courierIconAssetId] : []) },
      fields: [
        ...section(t("delivery.pricing"), [
          field.select("currency", t("delivery.currency"), currencies(c), { required: true, hint: t("delivery.pricingHint") }),
          choice("pricing", t("delivery.pricingMode"), [
            { value: "fixed", label: t("delivery.modeFixed"), hint: t("delivery.modeFixedHint") },
            { value: "distance", label: t("delivery.modeDistance"), hint: t("delivery.modeDistanceHint") },
            { value: "zone", label: t("delivery.modeZone"), hint: t("delivery.modeZoneHint") },
          ]),
          field.money("fixed", t("delivery.fixed", { currency }), { required: true, when: pricing("fixed") }),
          field.money("base", t("delivery.base", { currency }), { when: pricing("distance") }),
          field.money("perKm", t("delivery.perKm", { currency }), { required: true, when: pricing("distance") }),
          field.money("min", t("delivery.min", { currency }), { when: pricing("distance"), hint: t("delivery.minHint") }),
          field.decimal("maxKm", t("delivery.maxKm"), { when: pricing("distance"), hint: t("delivery.maxKmHint") }),
          field.rows("zones", t("delivery.zones"), [field.text("name", t("delivery.zone"), { required: true, max: DELIVERY_LIMITS.zoneName }), field.money("price", t("delivery.price"), { required: true, unit: currency })], DELIVERY_LIMITS.zones, { when: pricing("zone") }),
        ]),
        ...section(t("delivery.paying"), [field.switch("cash", t("delivery.payCash"), { hint: t("delivery.payCashHint") }), field.switch("card", t("delivery.payCard"), { hint: t("phoneMove.payCardHint") })]),
        ...section(t("delivery.formJobs"), [
          choice("tracking", t("delivery.tracking"), [
            { value: "stages", label: t("delivery.trackStages"), hint: t("delivery.trackStagesHint") },
            { value: "live", label: t("delivery.trackLive"), hint: t("delivery.trackLiveHint") },
          ]),
          choice("assignment", t("delivery.assignment"), [
            { value: "dispatch", label: t("delivery.assignDispatch"), hint: t("delivery.assignDispatchHint") },
            { value: "open", label: t("delivery.assignOpen"), hint: t("delivery.assignOpenHint") },
          ]),
        ]),
        ...(hub
          ? [
              ...section(t("delivery.couriersWork"), [
                choice("couriersWork", t("delivery.couriersWork"), [
                  { value: "own", label: t("delivery.workOwn", { name }), hint: t("delivery.workOwnHint") },
                  { value: "yallapp_courier", label: t("delivery.workHub"), hint: `${t("delivery.workHubHint")}\n${hubText}` },
                ]),
                choice(
                  "courierPay",
                  t("delivery.courierPay"),
                  [
                    { value: "none", label: t("delivery.courierPayNone"), hint: t("delivery.courierPayNoneHint") },
                    { value: "fixed", label: t("delivery.courierPayFixed"), hint: t("delivery.courierPayFixedHint") },
                    { value: "percent", label: t("delivery.courierPayPercent"), hint: t("delivery.courierPayPercentHint") },
                    { value: "distance", label: t("delivery.courierPayDistance"), hint: t("delivery.courierPayDistanceHint") },
                  ],
                  { hint: t("delivery.courierPayHint"), when: { field: "couriersWork", is: ["yallapp_courier"] } },
                ),
                field.money("courierPayFixed", t("delivery.courierPayAmount", { currency }), { required: true, when: paid("fixed") }),
                field.decimal("courierPayPercent", t("delivery.courierPayShare"), { required: true, when: paid("percent") }),
                field.money("courierPayBase", t("delivery.courierPayBase", { currency }), { when: paid("distance"), hint: t("delivery.courierPayDistanceNote") }),
                field.money("courierPayPerKm", t("delivery.courierPayPerKm", { currency }), { required: true, when: paid("distance") }),
              ]),
            ]
          : []),
        ...section(
          t("delivery.courierApp"),
          secondAppFields(
            c,
            {
              name: "courierAppName",
              label: t("delivery.courierAppName"),
              hint: t("delivery.courierAppNameHint", { name: own }),
              intro: t("delivery.courierAppText", { name }),
              off: hasFeature(plan, "courier_app") ? null : plain(t("delivery.courierBundleOff")),
              before: workedInCustomersApp(s, builds.length > 0) ? t("delivery.courierAppBefore", { name }) : null,
              icon: "courierIcon",
              iconLabel: t("delivery.courierIcon"),
              iconHint: t("delivery.courierIconHint"),
            },
            hub ? { field: "couriersWork", is: ["own"] } : undefined,
          ),
        ),
        ...(food
          ? section(t("food.foodSettings"), [
              field.long("cuisines", t("food.cuisinesText"), { max: 2000, hint: t("food.cuisinesTextHint") }),
              choice("foodCourierJob", t("food.courierJob_legend"), [
                { value: "accepted", label: t("food.courierJob_accepted"), hint: t("food.courierJob_acceptedHint") },
                { value: "ready", label: t("food.courierJob_ready"), hint: t("food.courierJob_readyHint") },
              ]),
              field.select("timezone", t("food.timezone"), zones(c, zoneOf(s)), { required: true }),
            ])
          : []),
      ],
    };
  },
  save: {
    action: saves(saveDeliverySettingsAction),
    data: (_c, sent, _id, data) => {
      data.set(
        "zones",
        filled(sent, "zones")
          .map((z) => `${wordsIn(z.name ?? "")}, ${amountIn(z.price ?? "")}`)
          .join("\n"),
      );
      onePhoto(sent, data, "courierIcon", "removeCourierIcon");
    },
  },
};

export const DELIVERY: readonly Collection[] = [services, couriers, settings];
