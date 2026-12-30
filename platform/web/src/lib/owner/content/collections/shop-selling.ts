import { addOccasionAction, changeOccasionAction, changeTemplateAction, saveAddonsAction, saveAreasAction, saveBouquetAction, saveCheckoutModeAction, saveDeliveryAction, saveFashionAction, saveGiftsAction, saveOccasionAction, saveTechAction, saveTemplateAction, saveTitlesAction } from "@/app/actions/selling";
import { centsToDecimal } from "../../../catalog/money";
import { catalogSettings } from "../../../catalog/settings";
import type { App } from "../../../data/types";
import { countryChoices } from "../../../selling/countries";
import { DEFAULT_DELIVERY, DELIVERY_LIMITS, deliveryOf } from "../../../selling/delivery";
import { chartText, fashionOf } from "../../../selling/fashion";
import { giftOccasionsOf, occasionName, seedGiftOccasions } from "../../../selling/gift-messages";
import { checkoutModeOf, GIFT_LIMITS, giftFormValues, giftsOf } from "../../../selling/gifts";
import { sameCity } from "../../../selling/shipping";
import { appLanguagesOf } from "../../../selling/store";
import { techFormValues, techOf } from "../../../selling/tech";
import { checkoutLookOf } from "../../../studio/checkout-look";
import { fact, field, options, saves, section } from "../build";
import type { Collection, Content, Field, Option } from "../types";
import { boxes, byId, currencyOf, isCatalog, isConnected, isHosted, isStore, languageName, on, platformOf, productsOf, saidAt, sendTicked, state, ticked } from "./shop-common";
import { weekdays, zones } from "./shop-settings";

/** 315 Store › Delivery & offers (131), for every store whatever its source: the checkout, when and where it delivers, gifts and their card messages, and what a kind of shop has of its own. */

const page = { icon: "settings", group: "settings", permission: "catalog", has: isHosted, single: true } as const;
/** Titles and card messages reach a WordPress site too. */
const isTitled = (app: App) => isHosted(app) || (isStore(app) && app.backend === "wordpress");
const languagesOf = async (c: Content) => {
  const { default: main, available } = await appLanguagesOf(c.store, c.app);
  return { main, all: available, others: available.filter((l) => l !== main) };
};
const modeOf = (c: Content) => checkoutModeOf(giftsOf(c.app), checkoutLookOf(c.app));

const checkout: Collection = {
  ...page,
  id: "checkout",
  icon: "shopping_cart",
  label: (c) => c.t("selling.checkoutTitle"),
  form: async (c) => ({
    values: { checkout: modeOf(c) },
    fields: [
      field.select("checkout", c.t("selling.checkoutTitle"), [{ value: "standard", label: c.t("selling.modeStandard") }, { value: "gift", label: c.t("selling.modeGift") }], {
        hint: [`${c.t("selling.modeStandard")}: ${c.t("selling.modeStandardHint")}`, `${c.t("selling.modeGift")}: ${c.t("selling.modeGiftHint")}`, checkoutLookOf(c.app)?.mode === "gift" ? c.t("selling.lookGift") : null].filter(Boolean).join("\n"),
      }),
    ],
  }),
  save: { action: saves(saveCheckoutModeAction) },
};

const deliveryDays: Collection = {
  ...page,
  id: "delivery-times",
  icon: "schedule",
  label: (c) => c.t("selling.deliveryTitle"),
  form: async (c) => {
    const gift = modeOf(c) === "gift";
    // What customers get: the gift checkout always asks a day and a time.
    const d = (gift ? deliveryOf(c.app, true) : null) ?? catalogSettings(c.app).delivery ?? DEFAULT_DELIVERY;
    const currency = currencyOf(c);
    const chosen = { field: "enabled", is: ["on"] };
    return {
      values: { enabled: on(d.enabled), required: on(d.required), sameDay: on(d.sameDay), cutoff: d.cutoff ?? "", nextDay: on(d.nextDay), maxDays: String(d.maxDays), timezone: d.timezone, ...Object.fromEntries(d.closedWeekdays.map((x) => [`closed${x}`, "on"])) },
      rows: { slots: d.slots.map((s) => ({ id: s.id, start: s.start, end: s.end, capacity: s.capacity !== null ? String(s.capacity) : "", fee: s.feeCents ? centsToDecimal(s.feeCents) : "" })) },
      fields: [
        field.switch("enabled", c.t("selling.deliveryOn"), { hint: gift ? c.t("selling.giftForces") : c.t("selling.deliveryIntro") }),
        field.switch("required", c.t("selling.deliveryRequired"), { when: chosen }),
        field.switch("sameDay", c.t("selling.sameDay"), { when: chosen }),
        field.time("cutoff", c.t("selling.cutoff"), { hint: c.t("selling.cutoffHint"), when: { field: "sameDay", is: ["on"] } }),
        field.switch("nextDay", c.t("selling.nextDay"), { hint: c.t("selling.nextDayHint"), when: chosen }),
        field.whole("maxDays", c.t("selling.maxDays"), { required: true, hint: c.t("selling.maxDaysHint") }),
        field.select("timezone", c.t("selling.timezone"), zones(d.timezone)),
        field.checks("closed", c.t("selling.closedDays"), weekdays(c).map((label, x) => ({ value: `closed${x}`, label }))),
        ...section(c.t("selling.slots"), [
          field.rows(
            "slots",
            c.t("selling.slots"),
            [field.time("start", c.t("selling.slotFrom"), { required: true }), field.time("end", c.t("selling.slotTo"), { required: true }), field.whole("capacity", c.t("selling.slotCapacity"), { hint: c.t("phoneShop.slotCapacityHint") }), field.money("fee", c.t("selling.slotFee", { currency }), { unit: currency })],
            DELIVERY_LIMITS.slots,
            { hint: `${isConnected(c.app) ? c.t("selling.feesPlatform", { platform: platformOf(c.app) }) : c.t("selling.slotFull")} ${c.t("selling.slotsBreak")}` },
          ),
        ]),
      ],
    };
  },
  save: {
    action: saidAt(saves(saveDeliveryAction), [[/^slot/, "slots"]]),
    data: (_c, sent, _id, data) =>
      (sent.rows.slots ?? []).forEach((s, i) => {
        data.set(`slotId${i}`, s.id ?? "");
        data.set(`slotStart${i}`, s.start ?? "");
        data.set(`slotEnd${i}`, s.end ?? "");
        data.set(`slotCapacity${i}`, s.capacity ?? "");
        data.set(`slotFee${i}`, s.fee ?? "");
      }),
  },
};

const cityLine = (city: string, cents: number | null | undefined) => (cents === null || cents === undefined ? city : `${city}: ${centsToDecimal(cents)}`);
const COUNTRIES_MAX = 50;

/** Where it delivers, as the dashboard's editor starts: each country with its cities, a price beside the ones that have their own. */
function areasOf(c: Content): { rows: Record<string, string>[]; anywhere: string[] } {
  const s = catalogSettings(c.app);
  const prices = [...(s.cityPrices ?? [])];
  const take = (country: string, city: string) => {
    const at = prices.findIndex((p) => (p.country === country || p.country === "") && sameCity(p.city, city));
    return at < 0 ? null : prices.splice(at, 1)[0]!.cents;
  };
  const rows = (s.areas ?? []).map((a) => {
    const lines = (a.cities ?? []).map((city) => cityLine(city, take(a.country, city)));
    for (const p of prices.filter((x) => x.country === a.country)) lines.push(cityLine(p.city, take(a.country, p.city)));
    return { country: a.country, which: a.cities === null ? "all" : "some", cities: lines.join("\n") };
  });
  const rest = prices.map((p) => cityLine(p.city, p.cents));
  if (rows.length && rest.length) rows[0]!.cities = [rows[0]!.cities, ...rest].filter(Boolean).join("\n");
  return { rows, anywhere: rows.length ? [] : rest };
}

const areas: Collection = {
  ...page,
  id: "delivery-areas",
  icon: "map",
  label: (c) => c.t("selling.areasTitle"),
  form: async (c) => {
    const s = catalogSettings(c.app);
    const currency = currencyOf(c);
    const start = areasOf(c);
    const some = { field: "areasScope", is: ["some"] };
    const far = { field: "shippingMode", is: ["distance"] };
    const heavy = { field: "byWeight", is: ["on"] };
    const noWeight = isCatalog(c.app) && s.weightPricing ? (await productsOf(c)).filter((p) => p.active && !p.digital && !p.weightGrams).length : 0;
    const countries: Option[] = countryChoices(c.lang).map((x) => ({ value: x.code, label: x.name }));
    return {
      values: {
        areasScope: start.rows.length ? "some" : "all",
        cityPrices: start.anywhere.join("\n"),
        shippingMode: s.shippingMode ?? "flat",
        otherCity: s.otherCityCents != null ? centsToDecimal(s.otherCityCents) : "",
        "origin.lat": s.distancePricing ? String(s.distancePricing.origin.lat) : "",
        "origin.lng": s.distancePricing ? String(s.distancePricing.origin.lng) : "",
        baseFee: s.distancePricing?.baseCents ? centsToDecimal(s.distancePricing.baseCents) : "",
        perKm: s.distancePricing ? centsToDecimal(s.distancePricing.perKmCents) : "",
        maxKm: s.distancePricing?.maxKm != null ? String(s.distancePricing.maxKm) : "",
        byWeight: on(Boolean(s.weightPricing)),
        perKg: s.weightPricing ? centsToDecimal(s.weightPricing.perKgCents) : "",
        includedKg: s.weightPricing ? String(s.weightPricing.includedKg) : "",
        minFee: s.shippingMinCents != null ? centsToDecimal(s.shippingMinCents) : "",
      },
      rows: { areas: start.rows },
      fields: [
        ...section(c.t("phoneShop.whereDelivers"), [
          field.select("areasScope", c.t("phoneShop.whereDelivers"), [{ value: "all", label: c.t("selling.scopeAll") }, { value: "some", label: c.t("selling.scopeSome") }], { hint: isConnected(c.app) ? c.t("selling.shippingPlatform", { platform: platformOf(c.app) }) : c.t("selling.areasIntro") }),
          field.rows(
            "areas",
            c.t("phoneShop.countries"),
            [
              field.select("country", c.t("selling.country"), countries, { required: true }),
              field.select("which", c.t("selling.cities"), [{ value: "all", label: c.t("selling.allCities") }, { value: "some", label: c.t("selling.citiesSome") }]),
              field.long("cities", c.t("selling.cities"), { hint: c.t("phoneShop.citiesHint") }),
            ],
            Math.max(COUNTRIES_MAX, start.rows.length),
            { when: some },
          ),
          field.long("cityPrices", c.t("selling.cityPrices"), { hint: c.t("selling.cityPricesHint"), when: { field: "areasScope", is: ["all"] } }),
        ]),
        ...section(c.t("selling.pricing"), [
          field.select("shippingMode", c.t("selling.pricing"), [{ value: "flat", label: c.t("selling.modeFlat") }, { value: "city", label: c.t("selling.modeCity") }, { value: "distance", label: c.t("selling.modeDistance") }], {
            hint: [`${c.t("selling.modeFlat")}: ${c.t("selling.modeFlatHint")}`, `${c.t("selling.modeCity")}: ${c.t("selling.modeCityHint")}`, `${c.t("selling.modeDistance")}: ${c.t("selling.modeDistanceHint")}`, s.freeShippingOverCents !== null ? c.t("selling.freeOver", { amount: `${centsToDecimal(s.freeShippingOverCents)} ${currency}` }) : null].filter(Boolean).join("\n"),
          }),
          field.money("otherCity", c.t("selling.otherCity", { currency }), { unit: currency, hint: c.t("selling.otherCityHint"), when: { field: "shippingMode", is: ["city"] } }),
          field.place("origin", c.t("phoneShop.shopPlace"), { required: true, when: far }),
          field.money("baseFee", c.t("selling.baseFee", { currency }), { unit: currency, when: far }),
          field.money("perKm", c.t("selling.perKm", { currency }), { unit: currency, required: true, when: far }),
          field.decimal("maxKm", c.t("selling.maxKm"), { hint: c.t("selling.maxKmHint"), when: far }),
          field.switch("byWeight", c.t("selling.byWeight"), { hint: noWeight ? c.t("selling.needsWeights", { count: noWeight }) : c.t("selling.byWeightHint") }),
          field.money("perKg", c.t("selling.perKg", { currency }), { unit: currency, required: true, when: heavy }),
          field.decimal("includedKg", c.t("selling.includedKg"), { when: heavy }),
          field.money("minFee", c.t("selling.minFee", { currency }), { unit: currency, hint: c.t("selling.minFeeHint") }),
        ]),
      ],
    };
  },
  save: {
    action: saidAt(saves(saveAreasAction), [[/^(country|cities|cityPrices)\d+$/, "areas"]]),
    data: (_c, sent, _id, data) => {
      const v = sent.values;
      data.set("originLat", v["origin.lat"] ?? "");
      data.set("originLng", v["origin.lng"] ?? "");
      // The other way's own boxes stay out, as in the dashboard's form.
      if (v.areasScope !== "all") data.delete("cityPrices");
      if (v.areasScope !== "some") return;
      (sent.rows.areas ?? []).forEach((a, i) => {
        const lines = (a.cities ?? "").split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
        const all = a.which !== "some";
        data.set(`country${i}`, a.country ?? "");
        if (all) data.set(`allCities${i}`, "on");
        data.set(`cities${i}`, all ? "" : lines.map((l) => l.split(":")[0]!.trim()).join("\n"));
        data.set(`cityPrices${i}`, lines.filter((l) => l.includes(":")).join("\n"));
      });
    },
  },
};

const gifts: Collection = {
  ...page,
  id: "gifts",
  icon: "redeem",
  label: (c) => c.t("selling.giftsTitle"),
  form: async (c) => {
    const { others } = await languagesOf(c);
    const card = { field: "message", is: ["on"] };
    return {
      values: giftFormValues(giftsOf(c.app), others),
      fields: [
        field.switch("message", c.t("selling.giftMessage"), { hint: c.t("selling.giftsIntro") }),
        field.whole("maxLength", c.t("selling.giftLength"), { required: true, when: card }),
        field.long("starters", c.t("selling.starters"), { hint: c.t("selling.startersHint"), when: card, max: GIFT_LIMITS.starters * (GIFT_LIMITS.starter + 1) }),
        ...others.map((l) => field.long(`starters_${l}`, c.t("selling.startersIn", { language: languageName(c, l) }), { hint: c.t("selling.startersInHint"), when: card })),
        field.switch("recipient", c.t("selling.recipient")),
        field.switch("anonymous", c.t("selling.anonymous")),
      ],
    };
  },
  save: { action: saves(saveGiftsAction) },
};

const titles: Collection = {
  ...page,
  id: "app-titles",
  icon: "title",
  has: isTitled,
  label: (c) => c.t("selling.titlesTitle"),
  form: async (c) => {
    const { all } = await languagesOf(c);
    const saved = catalogSettings(c.app).titles ?? {};
    const parts = [["addons", "selling.titleAddons"], ["card", "selling.titleCard"], ["delivery", "selling.titleDelivery"]] as const;
    return {
      values: Object.fromEntries(parts.flatMap(([key]) => all.map((l) => [`${key}_${l}`, (saved[key] as Record<string, string> | undefined)?.[l] ?? ""]))),
      fields: parts.flatMap(([key, label]) => section(c.t(label), all.map((l) => field.text(`${key}_${l}`, languageName(c, l), { max: 40, hint: c.t("selling.titlesIntro") })))),
    };
  },
  save: { action: saves(saveTitlesAction) },
};

// Card messages: occasions, each with its ready messages

/** Copied from the starting ones the first time, as the dashboard's page does. */
const occasionsOf = (c: Content) => (c.app.movedAt ? giftOccasionsOf(c.store, c.app, c.now) : seedGiftOccasions(c.store, c.app, c.now));

const occasions: Collection = {
  id: "card-messages",
  icon: "edit_note",
  group: "content",
  permission: "catalog",
  has: isStore,
  label: (c) => c.t("selling.messagesTitle"),
  addLabel: (c) => c.t("selling.addOccasion"),
  empty: (c) => c.t("selling.messagesIntro"),
  list: async (c) => {
    const { main } = await languagesOf(c);
    return (await occasionsOf(c)).map((o) => ({ id: String(o.id), title: occasionName(o, c.lang, main), status: o.hidden ? state(c.t("selling.hidden"), "neutral") : state(c.t("selling.shownState"), "good"), meta: [c.t("selling.messageCount", { count: o.templates.length })], words: [...Object.values(o.names), ...o.templates.flatMap((t) => Object.values(t.texts))] }));
  },
  detail: async (c, id) => {
    const { main, all } = await languagesOf(c);
    const o = (await occasionsOf(c)).find((x) => String(x.id) === id);
    if (!o) return null;
    const name = occasionName(o, c.lang, main);
    return {
      title: name,
      subtitle: c.t("selling.messageCount", { count: o.templates.length }),
      status: o.hidden ? state(c.t("selling.hidden"), "neutral") : state(c.t("selling.shownState"), "good"),
      sections: [
        { title: c.t("phoneShop.names"), facts: all.map((l) => fact(languageName(c, l), occasionName(o, l, main))) },
        { title: c.t("selling.messagesTitle"), lines: o.templates.map((t) => ({ title: t.texts[c.lang] ?? t.texts[main] ?? Object.values(t.texts)[0] ?? "", detail: t.hidden ? c.t("selling.hidden") : null })) },
        { title: null, text: c.app.backend === "custom_api" ? c.t("phoneShop.messagesOwnApi") : null },
      ],
      actions: [o.hidden ? { id: "show", label: c.t("selling.show"), tone: "primary" } : { id: "hide", label: c.t("selling.hide") }],
      children: [{ collection: "card-message-texts", label: c.t("selling.messagesTitle"), count: o.templates.length }],
      deleteText: c.t("phoneShop.deleteNamed", { name }),
    };
  },
  form: async (c, id) => {
    const { main, all } = await languagesOf(c);
    const o = id === null ? null : (await occasionsOf(c)).find((x) => String(x.id) === id);
    if (o === undefined) return null;
    return {
      values: Object.fromEntries(all.map((l) => [`name_${l}`, o ? (o.names[l] ?? (o.key ? occasionName(o, l, main) : "")) : ""])),
      fields: all.map((l) => field.text(`name_${l}`, `${c.t("common.name")} (${languageName(c, l)})`, { max: 40 })),
    };
  },
  save: { action: (data) => (data.get("id") ? saveOccasionAction({}, data) : addOccasionAction({}, data)) },
  remove: { action: changeOccasionAction, data: (_c, _id, data) => data.set("change", "delete") },
  acts: {
    hide: { action: changeOccasionAction, data: (_c, _id, _v, data) => data.set("change", "hide") },
    show: { action: changeOccasionAction, data: (_c, _id, _v, data) => data.set("change", "show") },
  },
  move: { action: changeOccasionAction, data: (_c, _id, step, data) => data.set("change", step) },
};

const templatesOf = async (c: Content) => (await occasionsOf(c)).find((x) => String(x.id) === c.parent)?.templates ?? [];
const ofOccasion = (c: Content, id: string | null, data: FormData, change?: string) => {
  data.set("occasionId", c.parent ?? "");
  if (id) data.set("templateId", id);
  if (change) data.set("change", change);
};

const templates: Collection = {
  id: "card-message-texts",
  icon: "edit_note",
  group: "content",
  permission: "catalog",
  parent: "card-messages",
  has: isStore,
  label: (c) => c.t("selling.messagesTitle"),
  addLabel: (c) => c.t("selling.addMessage"),
  empty: (c) => c.t("selling.noMessages"),
  list: async (c) => {
    const { main } = await languagesOf(c);
    return (await templatesOf(c)).map((t) => ({ id: t.id, title: t.texts[c.lang] ?? t.texts[main] ?? Object.values(t.texts)[0] ?? "", status: t.hidden ? state(c.t("selling.hidden"), "neutral") : null, words: Object.values(t.texts) }));
  },
  detail: async (c, id) => {
    const t = (await templatesOf(c)).find((x) => x.id === id);
    if (!t) return null;
    const { main } = await languagesOf(c);
    return {
      title: t.texts[c.lang] ?? t.texts[main] ?? Object.values(t.texts)[0] ?? "",
      status: t.hidden ? state(c.t("selling.hidden"), "neutral") : state(c.t("selling.shownState"), "good"),
      sections: Object.entries(t.texts).map(([l, text]) => ({ title: languageName(c, l), text })),
      actions: [t.hidden ? { id: "show", label: c.t("selling.show"), tone: "primary" } : { id: "hide", label: c.t("selling.hide") }],
      deleteText: c.t("phoneShop.deleteMessage"),
    };
  },
  form: async (c, id) => {
    const occasion = (await occasionsOf(c)).find((x) => String(x.id) === c.parent);
    const t = id === null ? null : occasion?.templates.find((x) => x.id === id);
    if (!occasion || t === undefined) return null;
    const { main, all } = await languagesOf(c);
    return { values: Object.fromEntries(all.map((l) => [`text_${l}`, t?.texts[l] ?? ""])), fields: all.map((l) => field.long(`text_${l}`, `${c.t("phoneShop.messageText")} (${languageName(c, l)})`, { max: 500, required: l === main, ...(l === main ? { hint: c.t("selling.messageHint") } : {}) })) };
  },
  save: { action: saves(saveTemplateAction), data: (c, _sent, id, data) => ofOccasion(c, id, data) },
  remove: { action: changeTemplateAction, data: (c, id, data) => ofOccasion(c, id, data, "delete") },
  acts: {
    hide: { action: changeTemplateAction, data: (c, id, _v, data) => ofOccasion(c, id, data, "hide") },
    show: { action: changeTemplateAction, data: (c, id, _v, data) => ofOccasion(c, id, data, "show") },
  },
  move: { action: changeTemplateAction, data: (c, id, step, data) => ofOccasion(c, id, data, step) },
};

// What a kind of shop has of its own

/** A category of the shop's own; a platform's by its number there. */
const category = (name: string, label: string, list: { id: number; name: string }[] | null, more: Partial<Field> & { none: string }): Field => {
  const { none, ...rest } = more;
  return list ? field.select(name, label, [{ value: "", label: none }, ...byId(list)], rest) : field.whole(name, label, rest);
};

const bouquet: Collection = {
  ...page,
  id: "bouquet",
  icon: "local_florist",
  label: (c) => c.t("selling.bouquetTitle"),
  form: async (c) => {
    const own = isCatalog(c.app);
    const platform = platformOf(c.app);
    const b = catalogSettings(c.app).bouquet ?? null;
    const [categories, all] = await Promise.all([own ? c.store.listCatalogCategories(c.app.id) : null, own ? productsOf(c) : []]);
    const addons = all.filter((p) => p.addon);
    const started = { field: "bouquet", is: ["on"] };
    const byAddons = { field: "wrapsFrom", is: ["addons"] };
    const wraps = b?.wraps.from === "addons" ? b.wraps.productIds : [];
    const list = (name: "wrapIds" | "cardIds", label: string, more: Partial<Field>) => (own ? field.checks(name, label, boxes(name, addons), { ...more, ...(addons.length ? {} : { hint: c.t("selling.bouquetNoAddons") }) }) : field.text(`${name}Text`, label, more));
    return {
      values: {
        bouquet: on(Boolean(b)),
        flowersCategoryId: b ? String(b.flowersCategoryId) : "",
        wrapsFrom: b?.wraps.from ?? "addons",
        wrapsCategoryId: b?.wraps.from === "category" ? String(b.wraps.categoryId) : "",
        ...(own ? { ...ticked("wrapIds", wraps), ...ticked("cardIds", b?.cardProductIds) } : { wrapIdsText: wraps.join(", "), cardIdsText: b?.cardProductIds.join(", ") ?? "" }),
        wrapOptional: on(b?.wrapOptional),
        cardOptional: on(b?.cardOptional),
        minStems: b?.minStems != null ? String(b.minStems) : "",
        maxStems: b?.maxStems != null ? String(b.maxStems) : "",
      },
      fields: [
        field.switch("bouquet", c.t("selling.bouquetOn"), { hint: `${c.t("selling.bouquetIntro")} ${c.t("selling.bouquetOnHint")}` }),
        category("flowersCategoryId", own ? c.t("selling.bouquetFlowers") : c.t("selling.bouquetFlowersPlatform", { platform }), categories, { none: c.t("selling.bouquetChoose"), required: true, hint: c.t("selling.bouquetFlowersHint"), when: started }),
        field.select("wrapsFrom", c.t("selling.bouquetWraps"), [{ value: "addons", label: c.t("selling.bouquetWrapsAddons") }, { value: "category", label: c.t("selling.bouquetWrapsCategory") }], { when: started }),
        list("wrapIds", own ? c.t("selling.bouquetWraps") : c.t("selling.bouquetWrapsPlatform", { platform }), { when: byAddons }),
        category("wrapsCategoryId", own ? c.t("selling.bouquetWrapsCategoryField") : c.t("selling.bouquetWrapsCategoryPlatform", { platform }), categories, { none: c.t("selling.bouquetChoose"), when: { field: "wrapsFrom", is: ["category"] } }),
        list("cardIds", own ? c.t("selling.bouquetCards") : c.t("selling.bouquetCardsPlatform", { platform }), { hint: c.t("selling.bouquetCardsHint"), when: started }),
        field.switch("wrapOptional", c.t("selling.bouquetWrapOptional"), { hint: c.t("selling.bouquetWrapOptionalHint"), when: started }),
        field.switch("cardOptional", c.t("selling.bouquetCardOptional"), { hint: c.t("selling.bouquetCardOptionalHint"), when: started }),
        field.whole("minStems", c.t("selling.bouquetMinStems"), { hint: c.t("selling.bouquetStemsHint"), when: started }),
        field.whole("maxStems", c.t("selling.bouquetMaxStems"), { when: started }),
      ],
    };
  },
  save: {
    action: saves(saveBouquetAction),
    data: (_c, sent, _id, data) => {
      sendTicked(data, sent.values, "wrapIds");
      sendTicked(data, sent.values, "cardIds");
    },
  },
};

const fashion: Collection = {
  ...page,
  id: "size-chart",
  icon: "straighten",
  has: isCatalog,
  label: (c) => c.t("phoneShop.sizeChart"),
  form: async (c) => {
    const { others } = await languagesOf(c);
    const f = fashionOf(c.app);
    return {
      values: { fashionChart: chartText(f?.sizeChart ?? null), fashionUnit: f?.sizeChart?.unit ?? "cm", completeLook: on(f?.completeLook), ...Object.fromEntries(others.map((l) => [`fashionTitles_${l}`, f?.sizeChart?.translations?.[l]?.join(" | ") ?? ""])) },
      fields: [
        field.long("fashionChart", c.t("shopTypes.fashionChart"), { hint: c.t("shopTypes.fashionChartHint") }),
        field.select("fashionUnit", c.t("shopTypes.fashionUnit"), [{ value: "cm", label: c.t("shopTypes.fashionCm") }, { value: "in", label: c.t("shopTypes.fashionIn") }]),
        ...others.map((l) => field.text(`fashionTitles_${l}`, c.t("shopTypes.fashionTitlesIn", { language: languageName(c, l) }), { hint: c.t("shopTypes.fashionTitlesHint") })),
        field.switch("completeLook", c.t("shopTypes.fashionLook"), { hint: c.t("shopTypes.fashionLookHint") }),
      ],
    };
  },
  save: { action: saves(saveFashionAction) },
};

const PARTS = ["cpu", "board", "ram", "gpu", "storage", "cooler", "psu", "case"] as const;
const GRADES = ["like_new", "good", "fair", "broken"] as const;

const tech: Collection = {
  ...page,
  id: "electronics",
  icon: "devices",
  has: isCatalog,
  label: (c) => c.t("tech.tab"),
  form: async (c) => {
    const categories = await c.store.listCatalogCategories(c.app.id);
    const choose: Option[] = [{ value: "", label: c.t("tech.none") }, ...byId(categories)];
    return {
      values: { ...Object.fromEntries(PARTS.flatMap((p) => [[`part_${p}`, ""], [`optional_${p}`, ""]])), ...techFormValues(techOf(c.app)) },
      fields: [
        field.select("accessoriesCategory", c.t("tech.accessories"), choose, { hint: c.t("tech.accessoriesHint") }),
        ...section(c.t("tech.tradeIn"), [field.long("tradeInModels", `${c.t("tech.tradeInModels")} (${currencyOf(c)})`, { hint: c.t("tech.tradeInModelsHint") }), ...options(c, "tech.grade_", GRADES).map((g, i) => field.whole(`grade_${g.value}`, g.label, { unit: "%", required: true, ...(i === 0 ? { hint: c.t("tech.grades") } : {}) }))]),
        ...section(c.t("tech.pcBuilder"), PARTS.flatMap((p, i) => [field.select(`part_${p}`, c.t(`tech.part_${p}`), choose, i === 0 ? { hint: c.t("tech.pcBuilderHint") } : {}), field.switch(`optional_${p}`, `${c.t(`tech.part_${p}`)}: ${c.t("tech.optional")}`)])),
      ],
    };
  },
  save: { action: saves(saveTechAction) },
};

const addons: Collection = {
  ...page,
  id: "gift-addons",
  icon: "redeem",
  // The shop's own are marked on each product.
  has: isConnected,
  label: (c) => c.t("selling.addonsTitle"),
  form: async (c) => {
    const platform = platformOf(c.app);
    const a = catalogSettings(c.app).addons;
    return {
      values: { addonProductIds: (a?.productIds ?? []).join(", "), addonCategoryId: a?.categoryId != null ? String(a.categoryId) : "", addonTag: a?.tag ?? "", addonFor: a?.offerWith.offerWith ?? "all", offerCategoryIds: (a?.offerWith.categoryIds ?? []).join(", "), offerProductIds: (a?.offerWith.productIds ?? []).join(", ") },
      fields: [
        field.text("addonProductIds", c.t("selling.addonIds", { platform }), { hint: `${c.t("selling.addonIdsHint")} ${c.t("selling.addonsPlatform", { platform })}` }),
        field.whole("addonCategoryId", c.t("selling.addonCategory", { platform }), { hint: c.t("selling.addonCategoryHint") }),
        ...(c.app.connector?.kind === "shopify" ? [field.text("addonTag", c.t("selling.addonTag", { platform }), { max: 40, hint: c.t("selling.addonTagHint", { platform }) })] : []),
        field.select("addonFor", c.t("shop.addonOfferWith"), [{ value: "all", label: c.t("shop.addonWithAll") }, { value: "categories", label: c.t("shop.addonWithCategories") }, { value: "products", label: c.t("shop.addonWithProducts") }]),
        field.text("offerCategoryIds", c.t("selling.addonOfferCategories", { platform }), { when: { field: "addonFor", is: ["categories"] } }),
        field.text("offerProductIds", c.t("selling.addonOfferProducts", { platform }), { when: { field: "addonFor", is: ["products"] } }),
      ],
    };
  },
  save: {
    action: saves(saveAddonsAction),
    data: (c, sent, _id, data) => {
      data.set("offerWith", sent.values.addonFor ?? "all");
      if (!("addonTag" in sent.values)) data.set("addonTag", catalogSettings(c.app).addons?.tag ?? "");
    },
  },
};

export const CARD_MESSAGES: Collection[] = [occasions, templates];
export const SELLING: Collection[] = [checkout, deliveryDays, areas, gifts, titles, bouquet, fashion, tech, addons];
