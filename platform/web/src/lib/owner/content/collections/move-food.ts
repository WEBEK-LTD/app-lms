import {
  addClosedDatesAction,
  addSectionAction,
  addStaffAction,
  deleteDishAction,
  deleteRestaurantAction,
  deleteSectionAction,
  deleteStaffAction,
  endDelayAction,
  keepPlaceChangeAction,
  moveMenuItemAction,
  openRestaurantAction,
  removeClosedDatesAction,
  renameSectionAction,
  saveDishAction,
  saveHoursAction,
  saveRestaurantAction,
  setDishAvailableAction,
  setRestaurantActiveAction,
  setStaffActiveAction,
  undoPlaceChangeAction,
} from "@/app/actions/food";
import { utcToLocal } from "../../../bookings/time";
import { centsToDecimal } from "../../../catalog/money";
import type { DeliverySettings, DishChoiceGroup, MarketProduct, MenuSection, Restaurant, RestaurantMenu, RestaurantStaff } from "../../../data/types";
import { FOOD_LIMITS, WEEK_DAYS } from "../../../food/forms";
import { EMPTY_MENU } from "../../../food/menu";
import { DEFAULT_FOOD_TIMEZONE, restaurantRating, restaurantState } from "../../../food/service";
import { LEGACY_VENDOR_KM, serviceAreasOf, vendorAreaFormValues, vendorAreaOf, vendorAreaWarning } from "../../../market/areas";
import { PANEL_WORDS } from "../../../market/panel-words";
import { isMarketplaceApp } from "../../../market/plan";
import { marketCurrency } from "../../../market/settings";
import { activeDelay, upcomingClosedDates } from "../../../market/vendor-controls";
import { count, day, dayTime, fact, field, idOf, joined, pictures, price, saves, section } from "../build";
import type { Action, Collection, Content, Field, Runs, Section, Sent, Status } from "../types";
import { amountIn, bare, emailOnly, filled, hoursFacts, isFood, may, minor, numbersOf, onePhoto, onOff, place, sampleAct, sampleAction, settingsOf, wordsIn, yes } from "./move-parts";
import { samplesIn, samplesOut } from "./papers";

/** 315 A food company's restaurants or a marketplace's vendors, as Dashboard › Restaurants has them: details, hours, days off, menu and staff. */

const market = (c: Content) => isMarketplaceApp(c.app);
const zoneOf = (s: DeliverySettings) => s.timezone ?? DEFAULT_FOOD_TIMEZONE;
const percentText = (bp: number) => String(Math.round(bp) / 100);
const restaurantOf = async (c: Content, id: string | number | null | undefined): Promise<Restaurant | null> => {
  const n = idOf(id === null || id === undefined ? null : String(id));
  return n ? c.store.getRestaurant(c.app.id, n) : null;
};
const menuOf = async (c: Content, id: number): Promise<RestaurantMenu> => (await c.store.getRestaurantMenu(c.app.id, id)) ?? EMPTY_MENU;

type State = "open" | "busy" | "closed" | "paused";
const STATE: Record<State, { key: "food.openNow" | "food.busyNow" | "food.closedNow" | "food.paused"; tone: Status["tone"] }> = {
  open: { key: "food.openNow", tone: "good" },
  busy: { key: "food.busyNow", tone: "warn" },
  closed: { key: "food.closedNow", tone: "neutral" },
  paused: { key: "food.paused", tone: "warn" },
};
const stateOf = (r: Restaurant, s: DeliverySettings, now: Date): State => {
  const state = restaurantState(r, zoneOf(s), now);
  return !r.active ? "paused" : state.busy ? "busy" : state.inHours ? "open" : "closed";
};
const statusOf = (c: Content, state: State): Status => ({ label: c.t(STATE[state].key), tone: STATE[state].tone });

const productsKept = (r: Restaurant) => r.kind === "grocery" || r.kind === "shop";
const dishesIn = (menu: RestaurantMenu) => menu.sections.reduce((n, s) => n + s.dishes.length, 0);
const daysText = (c: Content, d: { from: string; to: string }) => (d.from === d.to ? day(c, d.from)! : `${day(c, d.from)} – ${day(c, d.to)}`);

/** Where it delivers: the fields every place of a marketplace sets, here and on accepting an application. */
export const areaFields = (c: Content, settings: DeliverySettings, hint?: string): Field[] => {
  const areas = serviceAreasOf(settings);
  return [
    field.select("area_kind", c.t("food.areaTitle"), [{ value: "km", label: c.t("food.areaByKm") }, ...(areas.length ? [{ value: "areas", label: c.t("food.areaByAreas") }] : [])], {
      required: true,
      hint: [hint, areas.length ? null : c.t("food.areaNoAreas")].filter(Boolean).join("\n") || undefined,
    }),
    field.decimal("area_km", c.t("phoneMove.areaKm"), { required: true, unit: c.t("food.areaKm"), when: { field: "area_kind", is: ["km"] } }),
    ...(areas.length ? [field.checks("areas", c.t("food.areaByAreas"), areas.map((a) => ({ value: `area-${a.id}`, label: a.name })), { when: { field: "area_kind", is: ["areas"] } })] : []),
  ];
};

function deliveryTerms(c: Content, r: Restaurant, currency: string): Section[] {
  const d = r.delivery;
  if (!d) return [];
  const w = PANEL_WORDS[c.lang];
  const own = d.by === "vendor";
  return [
    {
      title: w.deliveryTitle,
      facts: [
        fact(w.whoDelivers, own ? c.t("market.byVendor") : w.byApp),
        own && fact(w.feeKind, d.feeKind === "per_km" ? w.perKm : w.fixed),
        own && fact(w.fee, minor(c, d.fee, currency)),
        own && d.feeKind === "per_km" && fact(w.perKmFee, minor(c, d.perKm, currency)),
        fact(w.freeOver, minor(c, d.freeOver, currency)),
        fact(w.minItems, d.minItems),
        fact(w.maxItems, d.maxItems),
        yes(c, w.allowPickup, d.pickup),
        yes(c, w.allowLater, d.scheduling),
      ],
    },
  ];
}

const HOUR_NAMES = WEEK_DAYS.flatMap((d) => ["", "2"].flatMap((n) => [`${d}-opens${n}`, `${d}-closes${n}`]));

/** The week's hours, two periods a day, as one button of the place's page. */
function hoursAction(c: Content, r: Restaurant, s: DeliverySettings): Action {
  const values = Object.fromEntries(HOUR_NAMES.map((name) => [name, ""]));
  for (const d of WEEK_DAYS) {
    r.hours
      .filter((h) => h.day === d)
      .slice(0, 2)
      .forEach((h, i) => {
        values[`${d}-opens${i ? "2" : ""}`] = h.opens;
        values[`${d}-closes${i ? "2" : ""}`] = h.closes;
      });
  }
  return {
    id: "hours",
    label: c.t("food.hours"),
    values,
    fields: WEEK_DAYS.flatMap((d, i) =>
      section(c.tk(`food.day_${d}`), [
        field.time(`${d}-opens`, c.t("food.opens"), i === 0 ? { hint: c.t("food.hoursIntro", { zone: zoneOf(s) }) } : {}),
        field.time(`${d}-closes`, c.t("food.closes")),
        field.time(`${d}-opens2`, `${c.t("food.secondPeriod")} · ${c.t("food.opens")}`),
        field.time(`${d}-closes2`, `${c.t("food.secondPeriod")} · ${c.t("food.closes")}`),
      ]),
    ),
  };
}

const withRestaurant = (_c: Content, id: string, _v: Record<string, string>, data: FormData) => data.set("restaurant", id);

const restaurants: Collection = {
  id: "restaurants",
  icon: "storefront",
  group: "content",
  permission: "catalog",
  has: isFood,
  label: (c) => c.t(market(c) ? "food.vendors" : "food.restaurants"),
  addLabel: (c) => c.t(market(c) ? "food.addVendor" : "food.addRestaurant"),
  empty: (c) => c.t(market(c) ? "food.noVendors" : "food.noRestaurants"),
  head: (c) => samplesIn(c, "restaurants"),
  filters: (c) => (Object.keys(STATE) as State[]).map((value) => ({ value, label: c.t(STATE[value].key) })),
  list: async (c) => {
    const [all, staff, settings] = await Promise.all([c.store.listRestaurants(c.app.id), c.store.listRestaurantStaff(c.app.id), settingsOf(c)]);
    const menus = await Promise.all(all.map((r) => menuOf(c, r.id)));
    const names = new Map((settings.cuisines ?? []).map((x) => [x.id, x.name]));
    return all
      .map((r, i) => ({ r, menu: menus[i]! }))
      .sort((a, b) => a.r.position - b.r.position || a.r.id - b.r.id)
      .map(({ r, menu }) => {
        const state = stateOf(r, settings, c.now);
        const kinds = r.cuisines.map((id) => names.get(id)).filter(Boolean).join(", ");
        const people = staff.filter((p) => p.restaurantId === r.id).length;
        return {
          id: String(r.id),
          title: r.name,
          subtitle: joined(c, [market(c) && r.kind ? c.tk(`market.vk_${r.kind}`) : null, kinds, r.address.address]),
          image: c.asset(r.logoAssetId ?? r.coverAssetId),
          status: statusOf(c, state),
          meta: [
            r.sample && c.t("samples.badge"),
            activeDelay(r, c.now) && c.t("food.runningLateBadge"),
            r.vendorEdit && c.t("food.placeChangedBadge"),
            !productsKept(r) && c.t("food.dishCount", { count: dishesIn(menu) }),
            c.t("food.staffCount", { count: people }),
            r.commissionFixed ? `${c.t("food.yourShare")}: ${price(c, r.commissionFixed, settings.currency)}` : c.t("food.shareLine", { percent: percentText(r.commissionBp) }),
          ],
          waiting: Boolean(r.vendorEdit),
          filters: [state],
          words: [r.phone, r.description],
        };
      });
  },
  detail: async (c, id) => {
    const r = await restaurantOf(c, id);
    if (!r) return null;
    const settings = await settingsOf(c);
    const [menu, staff] = await Promise.all([menuOf(c, r.id), c.store.listRestaurantStaff(c.app.id, r.id)]);
    const { currency } = settings;
    const zone = zoneOf(settings);
    const state = stateOf(r, settings, c.now);
    const delay = activeDelay(r, c.now);
    const daysOff = upcomingClosedDates(r.closedDates, utcToLocal(c.now, zone).date);
    const rating = restaurantRating(r);
    const names = new Map((settings.cuisines ?? []).map((x) => [x.id, x.name]));
    const areas = serviceAreasOf(settings);
    const area = vendorAreaOf(r, areas);
    const warning = vendorAreaWarning(r, areas);
    const edit = r.vendorEdit ?? null;
    const products = productsKept(r) ? (await c.store.listMarketProducts({ appId: c.app.id, vendorId: r.id, page: 1, perPage: 1 })).total : 0;
    return {
      title: r.name,
      subtitle: joined(c, [market(c) && r.kind ? c.tk(`market.vk_${r.kind}`) : null, rating !== null ? c.t("food.rating", { rating: String(rating), count: r.ratingCount }) : null]),
      images: [c.asset(r.coverAssetId), c.asset(r.logoAssetId)],
      status: statusOf(c, state),
      sections: [
        ...(edit
          ? [
              {
                title: c.t("food.placeChangedBadge"),
                text: joined(c, [edit.by ? c.t("food.placeChangedBy", { name: edit.by, date: dayTime(c, edit.at, zone)! }) : c.t("food.placeChanged", { date: dayTime(c, edit.at, zone)! })]) + `\n${c.t("food.placeChangedHint")}`,
                lines: [
                  edit.fields.includes("hours") ? { title: c.t("food.changedHours") } : null,
                  edit.fields.includes("closed_dates") ? { title: c.t("food.changedClosedDates") } : null,
                  edit.fields.includes("prep_minutes") ? { title: c.t("food.changedPrep", { before: edit.previous.prepMinutes, after: r.prepMinutes }) } : null,
                ].filter((l) => l !== null),
              },
            ]
          : []),
        {
          title: c.t("food.inAppTitle"),
          text: [
            c.t(r.active ? "food.inApp" : "food.hiddenNow"),
            state === "busy" && r.busyUntil ? c.t("food.busyUntil", { time: dayTime(c, r.busyUntil, zone)! }) : null,
            delay ? c.t("food.runningLate", { minutes: delay.minutes, reason: delay.reason === "other" ? (delay.note ?? "") : c.tk(`food.delay_${delay.reason}`) }) : null,
            delay ? (delay.until ? c.t("food.runningLateUntil", { time: dayTime(c, delay.until, zone)! }) : c.t("food.runningLateOpen")) : null,
            r.paused ? PANEL_WORDS[c.lang].notAccepting : null,
          ]
            .filter(Boolean)
            .join("\n"),
        },
        { title: c.t("food.formAbout"), text: r.description },
        {
          title: c.t("food.formWhere"),
          facts: [
            fact(bare(c.t("food.phone")), r.phone, "phone"),
            fact(c.t("food.address"), r.address.address),
            fact(bare(c.t("food.addressDetails")), r.address.details),
            fact(c.t("phoneMove.district"), r.area),
            place(c.t("food.map"), r.address),
            fact(c.t("food.cuisines"), r.cuisines.map((x) => names.get(x)).filter(Boolean).join(", ")),
          ],
        },
        ...(market(c)
          ? [
              {
                title: c.t("food.formArea"),
                text: warning === "set_area" ? c.t("food.areaSetIt", { km: LEGACY_VENDOR_KM }) : warning === "no_position" ? c.t("food.areaNoPosition") : null,
                facts: [area.kind === "km" ? fact(c.t("food.areaByKm"), `${area.km} ${c.t("food.areaKm")}`) : fact(c.t("food.areaByAreas"), area.areas.map((a) => a.name).join(", "))],
              },
            ]
          : []),
        {
          title: c.t("food.formOrders"),
          facts: [
            fact(c.t("food.prepMinutes"), r.prepMinutes),
            fact(bare(c.t("food.minOrder", { currency })), r.minOrderCents > 0 ? price(c, r.minOrderCents, currency) : null),
            !market(c) && fact(bare(c.t("food.maxKm")), r.maxKm),
            fact(bare(c.t("food.commission")), r.commissionFixed ? null : `${percentText(r.commissionBp)}%`),
            fact(bare(c.t("food.commissionFixed", { currency })), r.commissionFixed ? price(c, r.commissionFixed, currency) : null),
            fact(bare(c.t("food.taxRate")), r.taxRateBp === null || r.taxRateBp === undefined ? null : `${percentText(r.taxRateBp)}%`),
          ],
        },
        ...deliveryTerms(c, r, marketCurrency(settings)),
        { title: c.t("food.hours"), text: r.hours.length ? null : c.t("food.noHours"), facts: r.hours.length ? hoursFacts(c, r.hours) : [] },
        { title: c.t("food.daysOff"), lines: daysOff.map((d) => ({ title: daysText(c, d) })) },
      ],
      children: [
        ...(productsKept(r) ? [{ collection: "vendor-products", label: c.t("phoneMove.products"), count: products }] : []),
        ...(!productsKept(r) || menu.sections.length ? [{ collection: "menu-sections", label: c.t("food.menu"), count: menu.sections.length }] : []),
        { collection: "days-off", label: c.t("food.daysOff"), count: daysOff.length },
        ...(may(c, "catalog") ? [{ collection: "restaurant-staff", label: c.t("food.staff"), count: staff.length }] : []),
      ],
      actions: [
        ...(edit ? [{ id: "undo_change", label: c.t("food.undoPlaceChange"), tone: "primary" as const }, { id: "keep_change", label: c.t("food.keepPlaceChange") }] : []),
        ...(state === "busy" ? [{ id: "reopen", label: c.t("food.openAgain"), tone: "primary" as const }] : []),
        ...(delay ? [{ id: "end_delay", label: `${c.t("food.runningLateBadge")} · ${c.t("food.endDelay")}` }] : []),
        hoursAction(c, r, settings),
        r.active ? { id: "pause", label: c.t("food.pauseRestaurant") } : { id: "show", label: c.t("food.showRestaurant"), tone: "primary" as const },
        ...sampleAction(c, r.sample),
      ],
      deleteText: c.t("food.deleteRestaurantConfirm", { name: r.name }),
    };
  },
  form: async (c, id) => {
    const r = id === null ? null : await restaurantOf(c, id);
    if (id !== null && !r) return null;
    const settings = await settingsOf(c);
    const { currency } = settings;
    const t = c.t;
    const areas = serviceAreasOf(settings);
    const warning = r ? vendorAreaWarning(r, areas) : null;
    const cuisines = settings.cuisines ?? [];
    return {
      values: {
        name: r?.name ?? "",
        phone: r?.phone ?? "",
        description: r?.description ?? "",
        address: r?.address.address ?? "",
        details: r?.address.details ?? "",
        "map.lat": r?.address.lat === null || !r ? "" : String(r.address.lat),
        "map.lng": r?.address.lng === null || !r ? "" : String(r.address.lng),
        ...Object.fromEntries(cuisines.map((x) => [`cuisine-${x.id}`, r?.cuisines.includes(x.id) ? "on" : ""])),
        ...(market(c) ? (r ? vendorAreaFormValues(r, areas) : { area_kind: "km", area_km: "" }) : { maxKm: r?.maxKm === null || !r ? "" : String(r.maxKm) }),
        prepMinutes: String(r?.prepMinutes ?? 20),
        minOrder: r && r.minOrderCents > 0 ? centsToDecimal(r.minOrderCents) : "",
        commission: r ? percentText(r.commissionBp) : "",
        commissionFixed: r?.commissionFixed ? centsToDecimal(r.commissionFixed) : "",
        taxRate: r?.taxRateBp === null || r?.taxRateBp === undefined ? "" : percentText(r.taxRateBp),
      },
      pictures: { logo: pictures(c, r?.logoAssetId ? [r.logoAssetId] : []), cover: pictures(c, r?.coverAssetId ? [r.coverAssetId] : []) },
      fields: [
        ...section(t("food.formAbout"), [
          field.text("name", t("food.name"), { required: true, max: FOOD_LIMITS.restaurantName }),
          field.phone("phone", t("food.phone"), { hint: t("food.phoneHint") }),
          field.long("description", t("food.about"), { max: FOOD_LIMITS.description }),
        ]),
        ...section(t("food.formWhere"), [
          field.text("address", t("food.address"), { required: true, max: 300, hint: t("food.formWhereHint") }),
          field.text("details", t("food.addressDetails"), { max: 200 }),
          field.place("map", t("food.map"), { required: true }),
          cuisines.length ? field.checks("cuisines", t("food.cuisines"), cuisines.map((x) => ({ value: `cuisine-${x.id}`, label: x.name }))) : null,
        ]),
        ...(market(c)
          ? section(t("food.formArea"), areaFields(c, settings, warning === "set_area" ? t("food.areaSetIt", { km: LEGACY_VENDOR_KM }) : warning === "no_position" ? t("food.areaNoPosition") : t("food.formAreaHint")))
          : []),
        ...section(t("food.formOrders"), [
          field.whole("prepMinutes", t("food.prepMinutes"), { required: true }),
          field.money("minOrder", t("food.minOrder", { currency })),
          market(c) ? null : field.decimal("maxKm", t("food.maxKm"), { hint: t("food.maxKmHint") }),
          field.decimal("commission", t("food.commission"), { hint: t("food.commissionHint") }),
          field.money("commissionFixed", t("food.commissionFixed", { currency }), { hint: t("food.commissionFixedHint") }),
          field.decimal("taxRate", t("food.taxRate"), { hint: t("food.taxRateHint") }),
        ]),
        ...section(t("food.formPictures"), [field.pictures("logo", t("food.logo"), 1, { hint: t("food.pictureHint") }), field.pictures("cover", t("food.cover"), 1, { hint: t("food.pictureHint") })]),
      ],
    };
  },
  save: {
    action: saves(saveRestaurantAction),
    data: (_c, sent, id, data) => {
      if (id) data.set("restaurant", id);
      const { "map.lat": lat, "map.lng": lng } = sent.values;
      data.set("map", lat && lng ? `${lat}, ${lng}` : "");
      onePhoto(sent, data, "logo", "removeLogo");
      onePhoto(sent, data, "cover", "removeCover");
    },
  },
  remove: { action: deleteRestaurantAction, data: (_c, id, data) => data.set("restaurant", id) },
  acts: {
    ...samplesOut("restaurants"),
    undo_change: { action: undoPlaceChangeAction, data: withRestaurant },
    keep_change: { action: keepPlaceChangeAction, data: withRestaurant },
    reopen: { action: openRestaurantAction, permission: "orders", data: withRestaurant },
    end_delay: { action: endDelayAction, permission: "orders", data: withRestaurant },
    hours: { action: saves(saveHoursAction), data: withRestaurant },
    ...onOff(setRestaurantActiveAction, "show", "pause", (_c, id, data, active) => {
      data.set("restaurant", id);
      data.set("active", String(active));
    }),
    ...sampleAct("restaurants"),
  },
};

// The menu: sections ("<restaurant>-<section>"), then each one's dishes ("<restaurant>-<section>-<dish>").

async function sectionOf(c: Content, id: string | null): Promise<{ r: Restaurant; s: MenuSection } | null> {
  const [rid, sid] = numbersOf(id, 2) ?? [];
  const r = rid ? await restaurantOf(c, rid) : null;
  const s = r ? (await menuOf(c, r.id)).sections.find((x) => x.id === sid) : null;
  return r && s ? { r, s } : null;
}

const menuData = (id: string, data: FormData) => {
  const [rid, sid, dish] = id.split("-");
  data.set("restaurant", rid ?? "");
  data.set("section", sid ?? "");
  if (dish) data.set("dish", dish);
};

const saveSection: Runs = (data) => (data.get("section") ? renameSectionAction({}, data) : addSectionAction({}, data));

const dishLines = (c: Content, s: MenuSection, currency: string) =>
  s.dishes.map((d) => ({ title: d.name, detail: joined(c, [d.available ? null : c.t("food.soldOut"), d.popular && c.t("food.popular")]), amount: price(c, d.priceCents, currency), image: c.asset(d.imageAssetId) }));

const sections: Collection = {
  id: "menu-sections",
  icon: "restaurant_menu",
  group: "content",
  permission: "catalog",
  parent: "restaurants",
  has: isFood,
  label: (c) => c.t("food.menu"),
  addLabel: (c) => c.t("food.addSection"),
  empty: (c) => c.t("food.noSections"),
  list: async (c) => {
    const r = await restaurantOf(c, c.parent);
    return r ? (await menuOf(c, r.id)).sections.map((s) => ({ id: `${r.id}-${s.id}`, title: s.name, subtitle: c.t("food.dishCount", { count: s.dishes.length }), words: s.dishes.map((d) => d.name) })) : [];
  },
  detail: async (c, id) => {
    const found = await sectionOf(c, id);
    if (!found) return null;
    const { currency } = await settingsOf(c);
    return {
      title: found.s.name,
      subtitle: found.r.name,
      sections: [{ title: c.t("food.dishes"), text: found.s.dishes.length ? null : c.t("food.noDishes"), lines: dishLines(c, found.s, currency) }],
      children: [{ collection: "menu-dishes", label: c.t("food.dishes"), count: found.s.dishes.length }],
      deleteText: c.t("food.deleteSectionConfirm", { name: found.s.name }),
    };
  },
  form: async (c, id) => {
    const found = id === null ? null : await sectionOf(c, id);
    if (id !== null ? !found : !(await restaurantOf(c, c.parent))) return null;
    return { values: { name: found?.s.name ?? "" }, fields: [field.text("name", c.t("food.sectionName"), { required: true, max: FOOD_LIMITS.sectionName, hint: c.t("food.sectionPlaceholder") })] };
  },
  save: { action: saveSection, data: (c, _sent, id, data) => (id ? menuData(id, data) : data.set("restaurant", c.parent ?? "")) },
  remove: { action: deleteSectionAction, data: (_c, id, data) => menuData(id, data) },
  move: { action: moveMenuItemAction, data: (_c, id, _step, data) => menuData(id, data) },
};

async function dishOf(c: Content, id: string | null) {
  const parts = numbersOf(id, 3);
  const found = parts ? await sectionOf(c, `${parts[0]}-${parts[1]}`) : null;
  const d = found?.s.dishes.find((x) => x.id === parts![2]);
  return found && d ? { ...found, d } : null;
}

/** The mark of a choice that is out, in each language (the dashboard's form reads all three). */
const SOLD_OUT = { en: "(sold out)", ar: "(نفد)", tr: "(tükendi)" } as const;

const choiceRows = (c: Content, groups: DishChoiceGroup[]) =>
  groups.map((g) => ({
    group: g.name,
    min: String(g.min),
    max: String(g.max),
    choices: g.choices.map((x) => `${x.name}${x.extraCents > 0 ? ` +${centsToDecimal(x.extraCents)}` : ""}${x.available ? "" : ` ${SOLD_OUT[c.lang]}`}`).join("\n"),
  }));

/** The groups as the dashboard's text area holds them, one a line. */
export const choiceLines = (sent: Sent): string =>
  filled(sent, "choices")
    .map((r) => {
      const list = (r.choices ?? "")
        .split(/[\r\n]+/)
        .map((x) => wordsIn(x).replace(/\+\s*([\d.,\u0660-\u0669\u066b\u066c]+)(?=\s*(?:\(|$))/, (_m, amount: string) => `+${amountIn(amount)}`))
        .filter(Boolean);
      return `${wordsIn(r.group ?? "")} (${(r.min ?? "").trim() || "0"}-${(r.max ?? "").trim() || "1"}): ${list.join(", ")}`;
    })
    .join("\n");

const dishes: Collection = {
  id: "menu-dishes",
  icon: "restaurant",
  group: "content",
  permission: "catalog",
  parent: "menu-sections",
  has: isFood,
  label: (c) => c.t("food.dishes"),
  addLabel: (c) => c.t("food.addDish"),
  empty: (c) => c.t("food.noDishes"),
  list: async (c) => {
    const found = await sectionOf(c, c.parent);
    if (!found) return [];
    const { currency } = await settingsOf(c);
    return found.s.dishes.map((d) => ({
      id: `${found.r.id}-${found.s.id}-${d.id}`,
      title: d.name,
      subtitle: price(c, d.priceCents, currency),
      image: c.asset(d.imageAssetId),
      status: d.available ? null : { label: c.t("food.soldOut"), tone: "warn" as const },
      meta: [d.popular && c.t("food.popular"), ...d.choiceGroups.map((g) => g.name)],
      words: [d.description],
    }));
  },
  detail: async (c, id) => {
    const found = await dishOf(c, id);
    if (!found) return null;
    const { r, s, d } = found;
    const { currency } = await settingsOf(c);
    return {
      title: d.name,
      subtitle: price(c, d.priceCents, currency),
      images: [c.asset(d.imageAssetId)],
      status: d.available ? { label: c.t("food.available"), tone: "good" } : { label: c.t("food.soldOut"), tone: "warn" },
      sections: [
        { title: bare(c.t("food.dishDescription")), text: d.description },
        { title: null, facts: [fact(c.t(market(c) ? "phoneMove.vendor" : "food.restaurant"), r.name), fact(c.t("food.sectionName"), s.name), fact(bare(c.t("food.price", { currency })), price(c, d.priceCents, currency)), yes(c, c.t("food.popular"), d.popular)] },
        ...d.choiceGroups.map((g) => ({
          title: `${g.name} · ${c.t("phoneMove.chooseRange", { min: g.min, max: g.max })}`,
          lines: g.choices.map((x) => ({ title: x.name, detail: x.available ? null : c.t("food.soldOut"), amount: x.extraCents > 0 ? `+${price(c, x.extraCents, currency)}` : null })),
        })),
      ],
      actions: [d.available ? { id: "sold_out", label: c.t("food.markSoldOut") } : { id: "available", label: c.t("food.markAvailable"), tone: "primary" }],
      deleteText: c.t("food.deleteDishConfirm", { name: d.name }),
    };
  },
  form: async (c, id) => {
    const found = id === null ? null : await dishOf(c, id);
    if (id !== null ? !found : !(await sectionOf(c, c.parent))) return null;
    const { currency } = await settingsOf(c);
    const d = found?.d;
    return {
      values: { name: d?.name ?? "", description: d?.description ?? "", price: d ? centsToDecimal(d.priceCents) : "", available: !d || d.available ? "on" : "", popular: d?.popular ? "on" : "" },
      rows: { choices: choiceRows(c, d?.choiceGroups ?? []) },
      pictures: { image: pictures(c, d?.imageAssetId ? [d.imageAssetId] : []) },
      fields: [
        field.pictures("image", c.t("food.picture"), 1, { hint: c.t("food.pictureHint") }),
        field.text("name", c.t("food.dishName"), { required: true, max: FOOD_LIMITS.dishName }),
        field.money("price", c.t("food.price", { currency }), { required: true }),
        field.long("description", c.t("food.dishDescription"), { max: FOOD_LIMITS.description }),
        field.switch("available", c.t("food.available")),
        field.switch("popular", c.t("food.popular"), { hint: c.t("food.popularHint") }),
        field.rows(
          "choices",
          c.t("food.choices"),
          [
            field.text("group", c.t("phoneMove.groupName"), { required: true, max: 60, hint: c.t("phoneMove.groupHint") }),
            field.whole("min", c.t("phoneMove.groupMin"), { hint: c.t("phoneMove.groupMinHint") }),
            field.whole("max", c.t("phoneMove.groupMax")),
            field.long("choices", c.t("phoneMove.groupChoices"), { required: true, hint: c.t("phoneMove.groupChoicesHint", { mark: SOLD_OUT[c.lang] }) }),
          ],
          FOOD_LIMITS.groups,
        ),
      ],
    };
  },
  save: {
    action: saves(saveDishAction),
    data: (c, sent, id, data) => {
      menuData(id ?? c.parent ?? "", data);
      data.set("choices", choiceLines(sent));
      onePhoto(sent, data, "image", "removeImage");
    },
  },
  remove: { action: deleteDishAction, data: (_c, id, data) => menuData(id, data) },
  move: { action: moveMenuItemAction, data: (_c, id, _step, data) => menuData(id, data) },
  acts: onOff(setDishAvailableAction, "available", "sold_out", (_c, id, data, active) => {
    menuData(id, data);
    data.set("available", String(active));
  }),
};

// Days off: "<restaurant>_<from>_<to>".

const daysOffOf = async (c: Content, r: Restaurant) => upcomingClosedDates(r.closedDates, utcToLocal(c.now, zoneOf(await settingsOf(c))).date);

const daysOff: Collection = {
  id: "days-off",
  icon: "event_busy",
  group: "content",
  permission: "catalog",
  parent: "restaurants",
  has: isFood,
  label: (c) => c.t("food.daysOff"),
  addLabel: (c) => c.t("food.addDaysOff"),
  empty: (c) => c.t("food.noDaysOff"),
  list: async (c) => {
    const r = await restaurantOf(c, c.parent);
    return r ? (await daysOffOf(c, r)).map((d) => ({ id: `${r.id}_${d.from}_${d.to}`, title: daysText(c, d) })) : [];
  },
  detail: async (c, id) => {
    const [rid, from, to] = id.split("_");
    const r = await restaurantOf(c, rid);
    const d = r ? (await daysOffOf(c, r)).find((x) => x.from === from && x.to === to) : null;
    return r && d ? { title: daysText(c, d), subtitle: r.name, sections: [{ title: null, text: c.t("food.daysOffIntro") }], canEdit: false } : null;
  },
  form: async (c, id) => (id !== null || !(await restaurantOf(c, c.parent)) ? null : { values: { from: "", to: "" }, fields: [field.date("from", c.t("food.dayOffFrom"), { required: true, hint: c.t("food.daysOffIntro") }), field.date("to", c.t("food.dayOffTo"))] }),
  save: { action: saves(addClosedDatesAction), data: (c, _sent, _id, data) => data.set("restaurant", c.parent ?? "") },
  remove: {
    action: removeClosedDatesAction,
    data: (_c, id, data) => {
      const [rid, from, to] = id.split("_");
      data.set("restaurant", rid ?? "");
      data.set("from", from ?? "");
      data.set("to", to ?? "");
    },
  },
};

const roleOf = (c: Content, p: RestaurantStaff) => PANEL_WORDS[c.lang][`role_${p.role ?? "manager"}`];

const staff: Collection = {
  id: "restaurant-staff",
  icon: "groups",
  group: "content",
  // Read where the restaurant is (Catalog & content), changed by who has the orders.
  permission: "catalog",
  change: "orders",
  parent: "restaurants",
  has: isFood,
  label: (c) => c.t("food.staff"),
  addLabel: (c) => c.t("phoneMove.addStaff"),
  empty: (c) => c.t("food.noStaff"),
  list: async (c) => {
    const r = await restaurantOf(c, c.parent);
    return r
      ? (await c.store.listRestaurantStaff(c.app.id, r.id)).map((p) => ({ id: String(p.id), title: p.name, subtitle: p.phone ?? p.email, status: p.active ? null : { label: c.t("food.paused"), tone: "warn" as const }, meta: [market(c) && roleOf(c, p)] }))
      : [];
  },
  detail: async (c, id) => {
    const p = idOf(id) ? (await c.store.listRestaurantStaff(c.app.id)).find((x) => x.id === idOf(id)) : null;
    if (!p) return null;
    const r = await restaurantOf(c, p.restaurantId);
    return {
      title: p.name,
      subtitle: r?.name,
      status: p.active ? { label: PANEL_WORDS[c.lang].active, tone: "good" } : { label: c.t("food.paused"), tone: "warn" },
      sections: [
        {
          title: null,
          facts: [fact(c.t("food.staffPhone"), p.phone, "phone"), fact(c.t("food.staffEmail"), p.email, "email"), market(c) && fact(PANEL_WORDS[c.lang].role, roleOf(c, p)), fact(c.t("phoneMove.addedOn"), day(c, p.createdAt))],
        },
      ],
      actions: [p.active ? { id: "pause", label: c.t("food.pause") } : { id: "resume", label: c.t("food.resume"), tone: "primary" }],
      canEdit: false,
      deleteText: c.t("food.removeStaffConfirm", { name: p.name }),
    };
  },
  form: async (c, id) =>
    id !== null || !(await restaurantOf(c, c.parent))
      ? null
      : {
          values: { name: "", ...(emailOnly(c.app) ? { email: "" } : { phone: "" }) },
          fields: [
            field.text("name", c.t("food.staffName"), { required: true, max: 80 }),
            emailOnly(c.app) ? field.email("email", c.t("food.staffEmail"), { required: true, hint: c.t("food.staffEmailHint") }) : field.phone("phone", c.t("food.staffPhone"), { required: true, hint: c.t("food.staffPhoneHint") }),
          ],
        },
  save: { action: saves(addStaffAction), data: (c, _sent, _id, data) => data.set("restaurant", c.parent ?? "") },
  remove: { action: deleteStaffAction },
  acts: onOff(setStaffActiveAction, "resume", "pause", (_c, _id, data, active) => data.set("active", String(active))),
};

/** A supermarket's or shop's catalog, which it keeps itself in its panel: read here in full. */
const products: Collection = {
  id: "vendor-products",
  icon: "inventory_2",
  group: "content",
  permission: "catalog",
  parent: "restaurants",
  has: isFood,
  label: (c) => c.t("phoneMove.products"),
  empty: (c) => c.t("phoneMove.noProducts"),
  filters: (c) => [
    { value: "out", label: PANEL_WORDS[c.lang].outOfStock },
    { value: "no_photo", label: PANEL_WORDS[c.lang].noPhoto },
  ],
  searches: true,
  pages: async (c, q) => {
    const r = await restaurantOf(c, c.parent);
    if (!r) return { rows: [], total: 0 };
    const [found, settings, departments] = await Promise.all([
      c.store.listMarketProducts({ appId: c.app.id, vendorId: r.id, ...(q.search ? { q: q.search } : {}), ...(q.filter === "out" ? { outOfStock: true } : {}), ...(q.filter === "no_photo" ? { withoutPhoto: true } : {}), page: q.page, perPage: q.perPage }),
      settingsOf(c),
      c.store.listMarketDepartments(c.app.id, r.id),
    ]);
    const currency = marketCurrency(settings);
    return {
      total: found.total,
      rows: found.items.map((p) => ({
        id: String(p.id),
        title: p.name,
        subtitle: joined(c, [productPrice(c, p, currency), p.brand]),
        image: c.asset(p.imageAssetId),
        status: p.inStock ? null : { label: PANEL_WORDS[c.lang].outOfStock, tone: "warn" as const },
        meta: [departments.find((d) => d.id === p.departmentId)?.name, p.sku],
      })),
    };
  },
  detail: async (c, id) => {
    const p = idOf(id) ? await c.store.getMarketProduct(c.app.id, idOf(id)!) : null;
    const r = p ? await restaurantOf(c, p.vendorId) : null;
    if (!p || !r) return null;
    const w = PANEL_WORDS[c.lang];
    const [settings, departments, aisles] = await Promise.all([settingsOf(c), c.store.listMarketDepartments(c.app.id, r.id), c.store.listMarketAisles(c.app.id, r.id)]);
    const currency = marketCurrency(settings);
    return {
      title: p.name,
      subtitle: productPrice(c, p, currency),
      images: [p.imageAssetId, ...(p.galleryAssetIds ?? [])].map(c.asset),
      status: p.inStock ? { label: w.inStock, tone: "good" } : { label: w.outOfStock, tone: "warn" },
      sections: [
        { title: bare(c.t("food.dishDescription")), text: p.description },
        {
          title: null,
          facts: [
            fact(c.t("phoneMove.vendor"), r.name),
            fact(c.t("phoneMove.department"), departments.find((d) => d.id === p.departmentId)?.name),
            fact(c.t("phoneMove.aisle"), aisles.find((a) => a.id === p.aisleId)?.name),
            fact(c.t("owner.productBrand"), p.brand),
            fact(c.t("owner.productPriceNow"), productPrice(c, p, currency)),
            fact(c.t("owner.productPriceBefore"), minor(c, p.wasPrice, currency)),
            fact(c.t("phoneMove.step"), p.step === 1 && p.unit === "item" ? null : `${p.step} ${c.tk(`phoneMove.unit_${p.unit}`)}`),
            fact(c.t("phoneMove.maxQuantity"), p.maxQuantity),
            fact(c.t("owner.productStock"), p.stock === null ? null : count(c, p.stock)),
            fact(c.t("owner.productSku"), p.sku, "code"),
            fact(c.t("owner.productBarcode"), p.barcode, "code"),
            fact(c.t("phoneMove.tags"), p.tags.join(", ")),
          ],
        },
        { title: null, text: c.t("phoneMove.productsKept") },
      ],
    };
  },
};

const productPrice = (c: Content, p: MarketProduct, currency: string) => (p.unit === "item" ? minor(c, p.price, currency)! : `${minor(c, p.price, currency)} / ${c.tk(`phoneMove.unit_${p.unit}`)}`);

export const FOOD: readonly Collection[] = [restaurants, sections, dishes, daysOff, staff, products];
