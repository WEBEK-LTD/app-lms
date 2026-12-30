import { addCouponAction, addOfferAction, deleteCouponAction, deleteOfferAction, setCouponActiveAction, setOfferActiveAction, updateCouponAction, updateOfferAction } from "@/app/actions/catalog";
import { addGroupDealAction, setGroupDealActiveAction, updateGroupDealAction } from "@/app/actions/groups";
import { changeFlashSaleAction, saveFlashSaleAction } from "@/app/actions/selling";
import { saveWheelAction } from "@/app/actions/wheel";
import { groupDealFormValues } from "../../../catalog/group-deal-forms";
import { dealLineName, dealOn, dealTarget, groupOpen } from "../../../catalog/group-deals";
import { priceInput } from "../../../catalog/money";
import { offerFormValues, offerLabel, offerOn } from "../../../catalog/offers";
import { orderNumber } from "../../../catalog/settings";
import { variantsOf } from "../../../catalog/variants";
import { defaultWheel, wheelClosed, wheelFormValues } from "../../../catalog/wheel";
import { sliceChances, WHEEL_LIMITS } from "../../../catalog/wheel-limits";
import type { CatalogCoupon, CatalogProduct, StoreFlashSale, StoreGroup, StoreGroupDeal, StoreGroupMember, StoreOffer, StoreWheel } from "../../../data/types";
import { saleOn, unitsLeft } from "../../../selling/flash-sales";
import { appLanguagesOf, groupDealsOffBy } from "../../../selling/store";
import { localInput, shopZone } from "../../../selling/zone";
import { count, day, dayTime, fact, field, idOf, joined, options, person, saves, section } from "../build";
import type { Collection, Content, Option, Runs, Status } from "../types";
import { boxes, byId, currencyOf, dayValue, isCatalog, isConnected, isHosted, isShop, languageName, money, on, pictureOf, platformOf, priced, productLine, productsOf, saidAt, sendTicked, state, ticked } from "./shop-common";

/** 315 What brings customers to the shop: coupons, offers, flash sales, group deals and the spin wheel, each as its page in the dashboard. */

/** One form for a new entry and one there, two actions in the dashboard. */
const addOr = (add: Parameters<typeof saves>[0], update: Parameters<typeof saves>[0]): Runs => (data) => (data.get("id") ? update({}, data) : add({}, data));
/** A switch's action: `active` is sent only to turn it on. */
const turning = (action: Runs) => ({
  on: { action, data: (_c: Content, _id: string, _v: unknown, data: FormData) => data.set("active", "on") },
  off: { action, data: (_c: Content, _id: string, _v: unknown, data: FormData) => data.delete("active") },
});

// Coupons

const couponTerms = (c: Content, x: CatalogCoupon) => (x.kind === "percent" ? c.t("shop.couponPercentOff", { value: x.value }) : c.t("shop.couponAmountOff", { amount: money(c, x.value)! }));
const couponUses = (c: Content, x: CatalogCoupon) => (x.maxUses !== null ? c.t("shop.couponUsesOf", { used: x.usedCount, max: x.maxUses }) : c.t("shop.couponUses", { used: x.usedCount }));
const couponState = (c: Content, x: CatalogCoupon): Status => (!x.active ? state(c.t("shop.couponOff"), "neutral") : x.endsAt && x.endsAt < c.now ? state(c.t("offers.ended"), "neutral") : x.startsAt && x.startsAt > c.now ? state(c.t("offers.scheduled", { date: day(c, x.startsAt)! }), "info") : state(c.t("offers.live"), "good"));

const coupons: Collection = {
  id: "coupons",
  icon: "local_offer",
  group: "content",
  permission: "catalog",
  has: isHosted,
  label: (c) => c.t("shop.coupons"),
  addLabel: (c) => c.t("shop.addCoupon"),
  empty: (c) => (isConnected(c.app) ? c.t("selling.couponsPlatform", { platform: platformOf(c.app) }) : c.t("shop.couponsIntro")),
  list: async (c) =>
    (await c.store.listCatalogCoupons(c.app.id)).map((x) => ({
      id: String(x.id),
      title: x.code,
      subtitle: joined(c, [couponTerms(c, x), x.minOrderCents !== null && c.t("shop.couponFrom", { amount: money(c, x.minOrderCents)! })]),
      status: couponState(c, x),
      meta: [x.startsAt && c.t("shop.couponFromDate", { date: day(c, x.startsAt)! }), x.endsAt && c.t("shop.couponUntil", { date: day(c, x.endsAt)! }), couponUses(c, x), x.public && c.t("shop.couponShown")],
    })),
  detail: async (c, id) => {
    const x = (await c.store.listCatalogCoupons(c.app.id)).find((y) => y.id === idOf(id));
    if (!x) return null;
    return {
      title: x.code,
      subtitle: couponTerms(c, x),
      status: couponState(c, x),
      sections: [
        {
          title: null,
          facts: [
            fact(c.t("shop.couponCode"), x.code, "code"),
            fact(c.t("shop.couponKind"), couponTerms(c, x)),
            fact(c.t("selling.minOrder"), money(c, x.minOrderCents)),
            fact(c.t("shop.couponStartsOn"), day(c, x.startsAt)),
            fact(c.t("shop.couponEndsOn"), day(c, x.endsAt)),
            fact(c.t("shop.couponMaxUses"), couponUses(c, x)),
            fact(c.t("shop.couponShowInApp"), x.public ? c.t("common.yes") : c.t("common.no")),
            fact(c.t("phoneShop.added"), dayTime(c, x.createdAt)),
          ],
        },
      ],
      actions: [x.active ? { id: "off", label: c.t("shop.couponTurnOff") } : { id: "on", label: c.t("shop.couponTurnOn"), tone: "primary" }],
      deleteText: c.t("phoneShop.deleteNamed", { name: x.code }),
    };
  },
  form: async (c, id) => {
    const x = id === null ? null : (await c.store.listCatalogCoupons(c.app.id)).find((y) => y.id === idOf(id));
    if (x === undefined) return null;
    const currency = currencyOf(c);
    return {
      values: {
        code: x?.code ?? "",
        kind: x?.kind ?? "percent",
        value: x ? (x.kind === "percent" ? String(x.value) : priceInput(x.value, currency)) : "",
        minOrder: priceInput(x?.minOrderCents, currency),
        maxUses: x?.maxUses != null ? String(x.maxUses) : "",
        startsOn: dayValue(x?.startsAt),
        endsOn: dayValue(x?.endsAt),
        public: on(x?.public),
      },
      fields: [
        field.text("code", c.t("shop.couponCode"), { required: true, max: 50, hint: c.t("shop.couponHint") }),
        field.select("kind", c.t("shop.couponKind"), [{ value: "percent", label: c.t("shop.couponPercent") }, { value: "amount", label: c.t("shop.couponAmount", { currency }) }]),
        field.decimal("value", c.t("shop.couponValue"), { required: true }),
        field.money("minOrder", c.t("selling.minOrder"), { unit: currency, hint: c.t("shop.optional") }),
        field.whole("maxUses", c.t("shop.couponMaxUses"), { hint: c.t("shop.couponMaxUsesHint") }),
        field.date("startsOn", c.t("shop.couponStartsOn"), { hint: c.t("shop.couponStartsHint") }),
        field.date("endsOn", c.t("shop.couponEndsOn"), { hint: c.t("shop.optional") }),
        field.switch("public", c.t("shop.couponShowInApp"), { hint: c.t("shop.couponShowInAppHint") }),
      ],
    };
  },
  save: { action: addOr(addCouponAction, updateCouponAction) },
  remove: { action: deleteCouponAction },
  acts: turning(setCouponActiveAction),
};

// "Buy X, get Y"

const offerState = (c: Content, o: StoreOffer): Status | null =>
  !o.active ? state(c.t("offers.off"), "neutral") : o.endsAt && o.endsAt <= c.now ? state(c.t("offers.ended"), "neutral") : o.startsAt && o.startsAt > c.now ? state(c.t("offers.scheduled", { date: day(c, o.startsAt)! }), "info") : offerOn(o, c.now) ? state(c.t("offers.live"), "good") : null;
const offerOf = (c: Content, o: StoreOffer, names: Map<number, string>) => (o.scope === "all" ? c.t("offers.onAll") : o.scope === "category" ? (o.categoryId !== null && names.has(o.categoryId) ? c.t("offers.onCategory", { name: names.get(o.categoryId)! }) : c.t("offers.onCategoryGone")) : c.t("offers.onProducts", { count: o.productIds.length }));
const categoryNames = async (c: Content) => new Map((await c.store.listCatalogCategories(c.app.id)).map((x) => [x.id, x.name]));
/** Products to choose from: never a gift add-on. */
const choices = (all: readonly CatalogProduct[], chosen: readonly number[] = []) => all.filter((p) => !p.addon || chosen.includes(p.id));

const offers: Collection = {
  id: "offers",
  icon: "redeem",
  group: "content",
  permission: "catalog",
  has: isShop,
  label: (c) => c.t("offers.tab"),
  addLabel: (c) => c.t("offers.add"),
  empty: (c) => c.t("offers.noneText"),
  list: async (c) => {
    const [all, names] = await Promise.all([c.store.listStoreOffers(c.app.id), categoryNames(c)]);
    return all.map((o) => ({ id: String(o.id), title: offerLabel(o, c.lang), subtitle: offerOf(c, o, names), status: offerState(c, o), meta: [o.endsAt && c.t("offers.until", { date: day(c, o.endsAt)! })] }));
  },
  detail: async (c, id) => {
    const o = idOf(id) ? await c.store.getStoreOffer(c.app.id, idOf(id)!) : null;
    if (!o) return null;
    const [names, all] = await Promise.all([categoryNames(c), productsOf(c)]);
    const of = new Map(all.map((p) => [p.id, p]));
    return {
      title: offerLabel(o, c.lang),
      subtitle: offerOf(c, o, names),
      status: offerState(c, o),
      sections: [
        {
          title: null,
          facts: [
            fact(c.t("offers.buy"), o.buy),
            fact(c.t("offers.get"), o.get),
            fact(c.t("offers.kind"), o.percent >= 100 ? c.t("offers.kindFree") : c.t("manage.percentOff", { percent: o.percent })),
            fact(c.t("offers.scope"), offerOf(c, o, names)),
            fact(c.t("offers.startsOn"), day(c, o.startsAt)),
            fact(c.t("offers.endsOn"), day(c, o.endsAt)),
            fact(c.t("phoneShop.added"), dayTime(c, o.createdAt)),
          ],
        },
        { title: c.t("offers.products"), lines: o.scope === "products" ? o.productIds.map((x) => productLine(c, of.get(x), x)) : [] },
        { title: c.t("offers.rulesTitle"), text: [c.t("offers.ruleCheapest"), c.t("offers.ruleBest"), c.t("offers.ruleCoupon")].join("\n") },
      ],
      actions: [o.active ? { id: "off", label: c.t("offers.turnOff") } : { id: "on", label: c.t("offers.turnOn"), tone: "primary" }],
      deleteText: c.t("phoneShop.deleteNamed", { name: offerLabel(o, c.lang) }),
    };
  },
  form: async (c, id) => {
    const o = id === null ? null : idOf(id) ? await c.store.getStoreOffer(c.app.id, idOf(id)!) : null;
    if (id !== null && !o) return null;
    const [all, categories] = await Promise.all([productsOf(c), c.store.listCatalogCategories(c.app.id)]);
    return {
      values: { buy: "2", get: "1", kind: "free", percent: "", scope: "all", categoryId: "", startsOn: "", endsOn: "", ...(o ? offerFormValues(o) : {}), ...ticked("productIds", o?.productIds) },
      fields: [
        field.whole("buy", c.t("offers.buy"), { required: true, hint: c.t("offers.buyHint") }),
        field.whole("get", c.t("offers.get"), { required: true, hint: c.t("offers.getHint") }),
        field.select("kind", c.t("offers.kind"), [{ value: "free", label: c.t("offers.kindFree") }, { value: "percent", label: c.t("offers.kindPercent") }]),
        field.whole("percent", c.t("offers.percent"), { required: true, unit: "%", when: { field: "kind", is: ["percent"] } }),
        field.select("scope", c.t("offers.scope"), [{ value: "all", label: c.t("offers.scopeAll") }, { value: "category", label: c.t("offers.scopeCategory") }, { value: "products", label: c.t("offers.scopeProducts") }]),
        field.select("categoryId", c.t("offers.category"), [{ value: "", label: c.t("offers.categoryChoose") }, ...byId(categories)], { when: { field: "scope", is: ["category"] } }),
        field.checks("productIds", c.t("offers.products"), boxes("productIds", choices(all, o?.productIds)), { when: { field: "scope", is: ["products"] } }),
        field.date("startsOn", c.t("offers.startsOn"), { hint: c.t("offers.startsHint") }),
        field.date("endsOn", c.t("offers.endsOn"), { hint: c.t("offers.optional") }),
      ],
    };
  },
  save: { action: addOr(addOfferAction, updateOfferAction), data: (_c, sent, _id, data) => sendTicked(data, sent.values, "productIds", "product") },
  remove: { action: deleteOfferAction },
  acts: turning(setOfferActiveAction),
};

// Flash sales

const saleState = (c: Content, s: StoreFlashSale): Status =>
  !s.active ? state(c.t("common.off"), "neutral") : unitsLeft(s) === 0 ? state(c.t("selling.soldOut"), "warn") : saleOn(s, c.now) ? state(c.t("selling.live"), "good") : s.endsAt <= c.now ? state(c.t("selling.ended"), "neutral") : state(c.t("selling.scheduled", { date: day(c, s.startsAt)! }), "info");
const saleOff = (c: Content, s: StoreFlashSale) => (s.discount.kind === "percent" ? c.t("manage.percentOff", { percent: s.discount.percent }) : c.t("selling.salePrice", { price: money(c, s.discount.cents)! }));
const saleSold = (c: Content, s: StoreFlashSale) => (s.limit !== null ? c.t("selling.soldOf", { sold: count(c, s.sold), limit: count(c, s.limit) }) : c.t("selling.soldCount", { sold: count(c, s.sold) }));

const flashSales: Collection = {
  id: "flash-sales",
  icon: "bolt",
  group: "content",
  permission: "catalog",
  has: isHosted,
  label: (c) => c.t("selling.flashTitle"),
  addLabel: (c) => c.t("selling.addFlash"),
  empty: (c) => c.t("selling.flashIntro"),
  list: async (c) => {
    const [sales, all, names] = await Promise.all([c.store.listFlashSales(c.app.id), isCatalog(c.app) ? productsOf(c) : [], categoryNames(c)]);
    const of = new Map(all.map((p) => [p.id, p]));
    return sales.map((s) => ({
      id: String(s.id),
      title: s.title,
      subtitle: joined(c, [saleOff(c, s), s.productIds.length ? c.t("selling.productsCount", { count: s.productIds.length }) : s.categoryId !== null && c.t("selling.categoryNamed", { name: names.get(s.categoryId) ?? String(s.categoryId) })]),
      image: s.productIds.map((id) => pictureOf(c, of.get(id))).find(Boolean),
      status: saleState(c, s),
      meta: [`${day(c, s.startsAt)} – ${day(c, s.endsAt)}`, saleSold(c, s)],
    }));
  },
  detail: async (c, id) => {
    const s = idOf(id) ? await c.store.getFlashSale(c.app.id, idOf(id)!) : null;
    if (!s) return null;
    const [all, names] = await Promise.all([isCatalog(c.app) ? productsOf(c) : [], categoryNames(c)]);
    const of = new Map(all.map((p) => [p.id, p]));
    const zone = shopZone(c.app);
    const platform = platformOf(c.app);
    return {
      title: s.title,
      subtitle: saleOff(c, s),
      images: s.productIds.map((x) => pictureOf(c, of.get(x))).filter(Boolean),
      status: saleState(c, s),
      sections: [
        {
          title: null,
          facts: [
            fact(c.t("selling.flashKind"), saleOff(c, s)),
            fact(c.t("selling.flashStarts"), dayTime(c, s.startsAt, zone)),
            fact(c.t("selling.flashEnds"), dayTime(c, s.endsAt, zone)),
            fact(c.t("selling.timezone"), zone),
            fact(c.t("selling.flashLimit"), saleSold(c, s)),
            fact(c.t("manage.filterCategory"), s.categoryId !== null ? (names.get(s.categoryId) ?? String(s.categoryId)) : null),
            platform !== "" && fact(c.t("selling.platformCode", { platform }), s.platformCode ?? c.t("common.none"), s.platformCode ? "code" : undefined),
          ],
        },
        { title: c.t("selling.flashProducts"), lines: s.productIds.map((x) => productLine(c, of.get(x), x)) },
        { title: c.t("shopFeatures.langs"), facts: Object.entries(s.titles ?? {}).map(([lang, text]) => fact(languageName(c, lang), text)) },
        { title: null, text: platform && !s.platformCode ? c.t("selling.platformNoCode", { platform }) : null },
      ],
      actions: [s.active ? { id: "off", label: c.t("selling.turnOff") } : { id: "on", label: c.t("selling.turnOn"), tone: "primary" }],
      deleteText: c.t("phoneShop.deleteNamed", { name: s.title }),
    };
  },
  form: async (c, id) => {
    const s = id === null ? null : idOf(id) ? await c.store.getFlashSale(c.app.id, idOf(id)!) : null;
    if (id !== null && !s) return null;
    const own = isCatalog(c.app);
    const [all, categories, languages] = await Promise.all([own ? productsOf(c) : [], own ? c.store.listCatalogCategories(c.app.id) : [], appLanguagesOf(c.store, c.app)]);
    const zone = shopZone(c.app);
    const currency = currencyOf(c);
    const platform = platformOf(c.app);
    const others = languages.available.filter((l) => l !== languages.default);
    const listed = all.filter((p) => (p.active && !p.addon) || s?.productIds.includes(p.id));
    return {
      values: {
        title: s?.title ?? "",
        ...Object.fromEntries(others.map((l) => [`title_${l}`, s?.titles?.[l] ?? ""])),
        ...(own ? ticked("productIds", s?.productIds) : { productIds: s?.productIds.join(", ") ?? "" }),
        categoryId: s?.categoryId != null ? String(s.categoryId) : "",
        kind: s?.discount.kind ?? "percent",
        value: s ? (s.discount.kind === "percent" ? String(s.discount.percent) : priceInput(s.discount.cents)) : "",
        startsAt: s ? localInput(s.startsAt, zone) : "",
        endsAt: s ? localInput(s.endsAt, zone) : "",
        limit: s?.limit != null ? String(s.limit) : "",
        platformCode: s?.platformCode ?? "",
      },
      fields: [
        field.text("title", c.t("selling.flashName"), { required: true, max: 80, hint: c.t("selling.flashNameHint") }),
        ...others.map((l) => field.text(`title_${l}`, c.t("selling.flashNameIn", { language: languageName(c, l) }), { max: 40 })),
        field.select("kind", c.t("selling.flashKind"), [{ value: "percent", label: c.t("selling.flashPercent") }, { value: "price", label: c.t("selling.flashPrice", { currency }) }]),
        field.decimal("value", c.t("selling.flashValue"), { required: true }),
        field.datetime("startsAt", c.t("selling.flashStarts"), { required: true, hint: c.t("selling.flashTimezone", { zone }) }),
        field.datetime("endsAt", c.t("selling.flashEnds"), { required: true, hint: c.t("selling.flashTimezone", { zone }) }),
        field.whole("limit", c.t("selling.flashLimit"), { hint: c.t("selling.flashLimitHint") }),
        ...(categories.length ? [field.select("categoryId", c.t("selling.flashCategory"), [{ value: "", label: c.t("common.none") }, ...byId(categories)])] : []),
        own ? field.checks("productIds", c.t("selling.flashProducts"), boxes("productIds", listed)) : field.text("productIds", c.t("selling.flashProductIds"), { hint: c.t("selling.flashProductIdsHint") }),
        ...(platform ? [field.text("platformCode", c.t("selling.platformCode", { platform }), { hint: c.t("selling.platformCodeHint", { platform }) })] : []),
      ],
    };
  },
  save: {
    action: saves(saveFlashSaleAction),
    data: async (c, sent, id, data) => {
      const s = idOf(id) ? await c.store.getFlashSale(c.app.id, idOf(id)!) : null;
      if (isCatalog(c.app)) sendTicked(data, sent.values, "productIds", "product");
      // A category deleted since stays chosen until another is.
      if (!("categoryId" in sent.values) && s?.categoryId) data.set("categoryId", String(s.categoryId));
      for (const [lang, text] of Object.entries(s?.titles ?? {})) if (!data.has(`title_${lang}`)) data.set(`title_${lang}`, text);
    },
  },
  remove: { action: changeFlashSaleAction, data: (_c, _id, data) => data.set("change", "delete") },
  acts: {
    on: { action: changeFlashSaleAction, data: (_c, _id, _v, data) => data.set("change", "on") },
    off: { action: changeFlashSaleAction, data: (_c, _id, _v, data) => data.set("change", "off") },
  },
};

// Group deals

const dealName = (c: Content, p: CatalogProduct | undefined, variantId: number | null) => (p ? dealLineName({ product: p, variant: variantsOf(p)?.items.find((v) => v.id === variantId) ?? null }) : c.t("groups.productGone"));
const dealState = (c: Content, d: StoreGroupDeal): Status | null =>
  !d.active ? state(c.t("groups.off"), "neutral") : d.endsAt && d.endsAt <= c.now ? state(c.t("groups.ended"), "neutral") : d.startsAt && d.startsAt > c.now ? state(c.t("groups.scheduled", { date: day(c, d.startsAt)! }), "info") : dealOn(d, c.now) ? state(c.t("groups.live"), "good") : null;
const dealTerms = (c: Content, d: StoreGroupDeal, p: CatalogProduct | undefined) => {
  const regular = (p ? dealTarget({ ...p, active: true }, d.variantId)?.priceCents : null) ?? p?.priceCents ?? null;
  return regular !== null ? c.t("groups.terms", { price: money(c, d.priceCents)!, regular: money(c, regular)!, size: d.size }) : money(c, d.priceCents);
};
const dealLength = (c: Content, d: StoreGroupDeal) => (d.hours % 24 === 0 ? c.t("groups.days", { count: d.hours / 24 }) : c.t("groups.hours", { count: d.hours }));

const groupDeals: Collection = {
  id: "group-deals",
  icon: "groups",
  group: "content",
  permission: "catalog",
  has: isShop,
  label: (c) => c.t("groups.tab"),
  addLabel: (c) => c.t("groups.add"),
  empty: (c) => c.t("groups.noneText"),
  list: async (c) => {
    const [deals, all, open] = await Promise.all([c.store.listStoreGroupDeals(c.app.id), productsOf(c), c.store.listStoreGroups(c.app.id, { statuses: ["open"], limit: 200 })]);
    const of = new Map(all.map((p) => [p.id, p]));
    return deals.map((d) => {
      const group = open.find((g) => g.dealId === d.id && groupOpen(g, c.now));
      return { id: String(d.id), title: dealName(c, of.get(d.productId), d.variantId), subtitle: dealTerms(c, d, of.get(d.productId)), image: pictureOf(c, of.get(d.productId)), status: dealState(c, d), meta: [dealLength(c, d), d.endsAt && c.t("groups.until", { date: day(c, d.endsAt)! }), group && c.t("groups.openGroup", { members: group.memberCount, size: group.size })] };
    });
  },
  detail: async (c, id) => {
    const d = idOf(id) ? await c.store.getStoreGroupDeal(c.app.id, idOf(id)!) : null;
    if (!d) return null;
    const [p, groups] = await Promise.all([c.store.getCatalogProduct(c.app.id, d.productId), c.store.listStoreGroups(c.app.id, { dealIds: [d.id], limit: 200 })]);
    const open = groups.find((g) => groupOpen(g, c.now));
    const name = dealName(c, p ?? undefined, d.variantId);
    return {
      title: name,
      subtitle: dealTerms(c, d, p ?? undefined),
      images: [pictureOf(c, p)],
      status: dealState(c, d),
      sections: [
        {
          title: null,
          facts: [
            fact(c.t("groups.price"), money(c, d.priceCents)),
            fact(c.t("groups.size"), d.size),
            fact(c.t("groups.duration"), dealLength(c, d)),
            fact(c.t("groups.startsOn"), day(c, d.startsAt)),
            fact(c.t("groups.endsOn"), day(c, d.endsAt)),
            open && fact(c.t("groups.statusOpen"), `${c.t("groups.openGroup", { members: open.memberCount, size: open.size })} · ${c.t("groups.openEnds", { date: dayTime(c, open.endsAt)! })}`),
          ],
        },
        { title: null, text: groupDealsOffBy(c.app) === "gift" ? c.t("groups.giftCheckout") : null },
        { title: c.t("groups.rulesTitle"), text: [c.t("groups.ruleJoin"), c.t("groups.rulePay"), c.t("groups.ruleFail"), c.t("groups.rulePrice"), c.t("groups.turnOffHint")].join("\n") },
      ],
      actions: [d.active ? { id: "off", label: c.t("groups.turnOff"), confirm: c.t("groups.turnOffHint") } : { id: "on", label: c.t("groups.turnOn"), tone: "primary" }],
      children: [{ collection: "deal-groups", label: c.t("groups.groups"), count: groups.length }],
    };
  },
  form: async (c, id) => {
    const d = id === null ? null : idOf(id) ? await c.store.getStoreGroupDeal(c.app.id, idOf(id)!) : null;
    if (id !== null && !d) return null;
    const [all, deals] = await Promise.all([productsOf(c), c.store.listStoreGroupDeals(c.app.id)]);
    const taken = new Set(deals.map((x) => x.productId));
    const products: Option[] = all.flatMap((p) => {
      if (taken.has(p.id) && p.id !== d?.productId) return [];
      const ids = variantsOf(p)?.items.map((v) => v.id) ?? [null];
      return ids.flatMap((v) => {
        const target = dealTarget({ ...p, active: true }, v);
        return target ? [{ value: v === null ? String(p.id) : `${p.id}:${v}`, label: priced(c, dealLineName(target), target.priceCents) }] : [];
      });
    });
    return {
      values: { product: "", price: "", size: "3", duration: "2", unit: "days", startsOn: "", endsOn: "", ...(d ? groupDealFormValues(d, currencyOf(c)) : {}) },
      fields: [
        field.select("product", c.t("groups.product"), [{ value: "", label: c.t("groups.productChoose") }, ...products], { required: true, hint: c.t("groups.productHint") }),
        field.money("price", c.t("groups.price"), { required: true, unit: currencyOf(c), hint: c.t("groups.priceHint") }),
        field.whole("size", c.t("groups.size"), { required: true, hint: c.t("groups.sizeHint") }),
        field.whole("duration", c.t("groups.duration"), { required: true, hint: c.t("groups.durationHint") }),
        field.select("unit", c.t("groups.unit"), [{ value: "days", label: c.t("groups.unitDays") }, { value: "hours", label: c.t("groups.unitHours") }]),
        field.date("startsOn", c.t("groups.startsOn"), { hint: c.t("groups.startsHint") }),
        field.date("endsOn", c.t("groups.endsOn"), { hint: c.t("groups.optional") }),
      ],
    };
  },
  save: { action: addOr(addGroupDealAction, updateGroupDealAction) },
  acts: turning(setGroupDealActiveAction),
};

const groupState = (c: Content, g: StoreGroup): Status =>
  groupOpen(g, c.now) ? state(c.t("groups.statusOpen"), "info") : g.status === "complete" ? state(c.t("groups.statusComplete"), "good") : g.status === "failed" && g.closedAt && g.closedAt < g.endsAt ? state(c.t("groups.statusEnded"), "neutral") : state(c.t("groups.statusFailed"), "warn");

async function memberLine(c: Content, m: StoreGroupMember) {
  const [user, order] = await Promise.all([c.store.getHostedUser(c.app.id, m.userId), m.orderId !== null ? c.store.getCatalogOrder(c.app.id, m.orderId) : null]);
  const number = order ? orderNumber(order) : "";
  const said =
    m.outcome === "out_of_stock"
      ? c.t("groups.soldOut")
      : m.outcome === "unavailable"
        ? c.t("groups.unavailable")
        : !order
          ? c.t("groups.waiting")
          : order.status === "pending"
            ? c.t("groups.orderPending", { number })
            : order.status === "processing" || order.status === "completed"
              ? c.t("groups.orderPaid", { number })
              : order.status === "cancelled"
                ? c.t("groups.orderCancelled", { number })
                : order.status === "refunded"
                  ? c.t("groups.orderRefunded", { number })
                  : c.t("groups.orderOther", { number });
  return { title: c.t("groups.member", { name: user?.name ?? c.t("groups.customerGone"), quantity: m.quantity }), detail: joined(c, [said, dayTime(c, m.joinedAt)]), amount: order ? money(c, order.totalCents) : null };
}

/** Every group of the shop, or of one deal reached through it. */
const groupsOf = (id: string, parent?: string): Collection => ({
  id,
  icon: "groups",
  group: "requests",
  permission: "catalog",
  ...(parent ? { parent } : {}),
  has: isShop,
  label: (c) => c.t("phoneShop.dealGroups"),
  empty: (c) => c.t("groups.groupsNoneText"),
  filters: (c) => [
    { value: "open", label: c.t("groups.statusOpen") },
    { value: "complete", label: c.t("groups.statusComplete") },
    { value: "failed", label: c.t("groups.statusFailed") },
  ],
  list: async (c) => {
    const [groups, all] = await Promise.all([c.store.listStoreGroups(c.app.id, { ...(parent ? { dealIds: [idOf(c.parent) ?? 0] } : {}), limit: 500 }), productsOf(c)]);
    const of = new Map(all.map((p) => [p.id, p]));
    return groups.map((g) => ({ id: String(g.id), title: dealName(c, of.get(g.productId), g.variantId), subtitle: c.t("groups.groupMeta", { members: g.memberCount, size: g.size, price: money(c, g.priceCents)! }), image: pictureOf(c, of.get(g.productId)), status: groupState(c, g), meta: [c.t("groups.startedOn", { date: dayTime(c, g.startedAt)! })], filters: [groupOpen(g, c.now) ? "open" : g.status === "complete" ? "complete" : "failed"] }));
  },
  detail: async (c, id_) => {
    const g = idOf(id_) ? await c.store.getStoreGroup(c.app.id, idOf(id_)!) : null;
    if (!g) return null;
    const [p, members] = await Promise.all([c.store.getCatalogProduct(c.app.id, g.productId), c.store.listStoreGroupMembers(c.app.id, [g.id])]);
    return {
      title: dealName(c, p ?? undefined, g.variantId),
      subtitle: c.t("groups.groupMeta", { members: g.memberCount, size: g.size, price: money(c, g.priceCents)! }),
      images: [pictureOf(c, p)],
      status: groupState(c, g),
      sections: [
        {
          title: null,
          facts: [
            fact(c.t("groups.price"), money(c, g.priceCents)),
            fact(c.t("groups.size"), g.size),
            fact(c.t("phoneShop.started"), dayTime(c, g.startedAt)),
            groupOpen(g, c.now) ? fact(c.t("phoneShop.ends"), dayTime(c, g.endsAt)) : fact(c.t("phoneShop.closed"), dayTime(c, g.closedAt ?? g.endsAt)),
          ],
        },
        { title: c.t("phoneShop.members"), lines: await Promise.all(members.map((m) => memberLine(c, m))) },
      ],
    };
  },
});

// The spin wheel

const wheelOf = async (c: Content): Promise<{ wheel: StoreWheel; saved: boolean }> => {
  const saved = await c.store.getStoreWheel(c.app.id);
  if (saved) return { wheel: saved, saved: true };
  const start = defaultWheel(c.app.id, c.now);
  return { wheel: { ...start, slices: start.slices.map((s) => ({ ...s, label: s.kind === "none" ? c.t("wheel.defaultNone") : c.t("wheel.defaultPercent", { percent: s.value }) })) }, saved: false };
};
const wheelState = (c: Content, w: { wheel: StoreWheel; saved: boolean }): Status => {
  const closed = w.saved ? wheelClosed(w.wheel, c.now) : "off";
  return closed === null ? state(c.t("wheel.statusOn"), "good") : closed === "not_started" ? state(c.t("wheel.statusNotStarted"), "info") : closed === "ended" ? state(c.t("wheel.statusEnded"), "warn") : state(c.t("wheel.statusOff"), "neutral");
};
const FREQUENCIES = ["once", "day", "week"] as const;

const wheel: Collection = {
  id: "spin-wheel",
  icon: "donut_large",
  group: "content",
  permission: "catalog",
  has: isCatalog,
  label: (c) => c.t("wheel.tab"),
  list: async (c) => {
    const [w, counts] = await Promise.all([wheelOf(c), c.store.countStoreWheelSpins(c.app.id)]);
    return [{ id: "wheel", title: c.t("wheel.tab"), subtitle: w.wheel.slices.map((s) => s.label).join(" · "), status: wheelState(c, w), meta: [`${c.t("wheel.statSpins")}: ${count(c, counts.spins)}`, `${c.t("wheel.statWins")}: ${count(c, counts.wins)}`] }];
  },
  detail: async (c, id) => {
    if (id !== "wheel") return null;
    const [w, counts, won, all] = await Promise.all([wheelOf(c), c.store.countStoreWheelSpins(c.app.id), c.store.listStoreWheelCouponIds(c.app.id), c.store.listCatalogCoupons(c.app.id)]);
    const used = new Set(all.filter((x) => x.usedCount > 0).map((x) => x.id));
    const chances = sliceChances(w.wheel.slices);
    return {
      title: c.t("wheel.tab"),
      status: wheelState(c, w),
      sections: [
        { title: null, facts: [fact(c.t("wheel.statSpins"), count(c, counts.spins)), fact(c.t("wheel.statWins"), count(c, counts.wins)), fact(c.t("wheel.statUsed"), count(c, won.filter((x) => used.has(x)).length))] },
        {
          title: c.t("wheel.formSlices"),
          lines: w.wheel.slices.map((s, i) => ({
            title: s.label,
            detail: joined(c, [s.kind === "percent" ? c.t("manage.percentOff", { percent: s.value }) : s.kind === "amount" ? c.t("shop.couponAmountOff", { amount: money(c, s.value)! }) : c.t("wheel.kind_none"), s.minOrderCents !== null && c.t("shop.couponFrom", { amount: money(c, s.minOrderCents)! })]),
            amount: c.t("wheel.chance", { percent: chances[i] ?? 0 }),
          })),
        },
        {
          title: c.t("wheel.formRules"),
          facts: [fact(c.t("wheel.frequency"), c.t(`wheel.frequency_${w.wheel.frequency}`)), fact(c.t("wheel.codeDays"), w.wheel.codeDays), fact(c.t("wheel.startsOn"), day(c, w.wheel.startsOn)), fact(c.t("wheel.endsOn"), day(c, w.wheel.endsOn))],
          text: c.t("wheel.studioHint"),
        },
      ],
    };
  },
  form: async (c, id) => {
    if (id !== "wheel") return null;
    const { wheel: w } = await wheelOf(c);
    const currency = currencyOf(c);
    const v = wheelFormValues(w, currency);
    const prize = { field: "Kind", is: ["percent", "amount"] };
    return {
      values: { enabled: v.enabled!, frequency: v.frequency!, codeDays: v.codeDays!, startsOn: v.startsOn!, endsOn: v.endsOn! },
      rows: { slices: w.slices.map((_, n) => Object.fromEntries(["Label", "Kind", "Value", "MinOrder", "Weight"].map((k) => [k, v[`slice${n}${k}`] ?? ""]))) },
      fields: [
        field.switch("enabled", c.t("wheel.enabled"), { hint: c.t("wheel.enabledHint") }),
        ...section(c.t("wheel.formSlices"), [
          field.rows(
            "slices",
            c.t("wheel.formSlices"),
            [
              field.text("Label", c.t("wheel.label"), { required: true, max: WHEEL_LIMITS.labelChars, hint: c.t("wheel.labelHint") }),
              field.select("Kind", c.t("wheel.kind"), options(c, "wheel.kind_", ["percent", "amount", "none"])),
              field.decimal("Value", c.t("phoneShop.prizeValue", { currency }), { when: prize }),
              field.money("MinOrder", c.t("wheel.minOrder", { currency }), { when: prize, hint: c.t("wheel.minOrderHint") }),
              field.whole("Weight", c.t("wheel.weight"), { required: true }),
            ],
            WHEEL_LIMITS.maxSlices,
            { hint: c.t("wheel.formSlicesHint") },
          ),
        ]),
        ...section(c.t("wheel.formRules"), [field.select("frequency", c.t("wheel.frequency"), options(c, "wheel.frequency_", FREQUENCIES), { hint: c.t("wheel.frequencyHint") }), field.whole("codeDays", c.t("wheel.codeDays"), { required: true, hint: c.t("wheel.codeDaysHint") })]),
        ...section(c.t("wheel.formDays"), [field.date("startsOn", c.t("wheel.startsOn"), { hint: c.t("wheel.formDaysHint") }), field.date("endsOn", c.t("wheel.endsOn"))]),
      ],
    };
  },
  save: {
    action: saidAt(saves(saveWheelAction), [[/^slice/, "slices"]]),
    data: (_c, sent, _id, data) => {
      const slices = sent.rows.slices ?? [];
      data.set("sliceCount", String(slices.length));
      slices.forEach((s, n) => Object.entries(s).forEach(([key, value]) => key !== "id" && data.set(`slice${n}${key}`, value)));
    },
  },
};

const spins: Collection = {
  id: "wheel-spins",
  icon: "donut_large",
  group: "requests",
  permission: "catalog",
  has: isCatalog,
  shown: async (c) => (await c.store.countStoreWheelSpins(c.app.id)).spins > 0,
  label: (c) => c.t("phoneShop.spins"),
  empty: (c) => c.t("wheel.noneText"),
  filters: (c) => [
    { value: "won", label: c.t("wheel.statWins") },
    { value: "none", label: c.t("wheel.noPrize") },
  ],
  list: async (c) => {
    const [all, coupons_] = await Promise.all([c.store.listStoreWheelSpins(c.app.id, { limit: 500 }), c.store.listCatalogCoupons(c.app.id)]);
    const people = new Map(await Promise.all([...new Set(all.map((s) => s.userId))].map(async (id) => [id, (await c.store.getHostedUser(c.app.id, id))?.name] as const)));
    return all.map((s) => ({ id: String(s.id), title: people.get(s.userId) ?? c.t("wheel.customerGone"), subtitle: s.prize.label, status: codeState(c, s, coupons_), meta: [dayTime(c, s.createdAt), s.code], filters: [s.code ? "won" : "none"] }));
  },
  detail: async (c, id) => {
    const s = (await c.store.listStoreWheelSpins(c.app.id, { limit: 500 })).find((x) => x.id === idOf(id));
    if (!s) return null;
    const [user, all] = await Promise.all([c.store.getHostedUser(c.app.id, s.userId), c.store.listCatalogCoupons(c.app.id)]);
    return {
      title: user?.name ?? c.t("wheel.customerGone"),
      subtitle: s.prize.label,
      status: codeState(c, s, all),
      sections: [
        { title: c.t("tech.customer"), facts: person(c, user, c.k("Name")) },
        { title: c.t("wheel.kind"), facts: [fact(c.t("wheel.label"), s.prize.label), fact(c.t("shop.couponCode"), s.code, "code"), fact(c.t("selling.minOrder"), money(c, s.prize.minOrderCents)), fact(c.t("phoneShop.validUntil"), day(c, s.expiresAt)), fact(c.t("common.date"), dayTime(c, s.createdAt))] },
      ],
    };
  },
};

function codeState(c: Content, s: { code: string | null; couponId: number | null; expiresAt: Date | null }, all: readonly CatalogCoupon[]): Status {
  if (s.code === null) return state(c.t("wheel.noPrize"), "neutral");
  const x = all.find((y) => y.id === s.couponId);
  if (!x) return state(c.t("wheel.codeDeleted"), "neutral");
  if (x.usedCount > 0) return state(c.t("wheel.codeUsed"), "good");
  const ends = x.endsAt ?? s.expiresAt;
  return ends && ends < c.now ? state(c.t("wheel.codeExpired"), "warn") : state(c.t("wheel.codeOpen"), "info");
}

export const OFFERS: Collection[] = [coupons, offers, flashSales, groupDeals, groupsOf("deal-groups", "group-deals"), wheel];
export const OFFER_REQUESTS: Collection[] = [{ ...groupsOf("groups-joined"), shown: async (c) => (await c.store.listStoreGroups(c.app.id, { limit: 1 })).length > 0 }, spins];
