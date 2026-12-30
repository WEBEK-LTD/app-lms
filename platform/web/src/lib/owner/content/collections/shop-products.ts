import { bulkProductsAction, deleteProductAction, saveProductAction, setProductFeaturedAction } from "@/app/actions/catalog";
import { importAction } from "@/app/actions/import";
import { removeSamplesAction } from "@/app/actions/samples";
import type { DashKey } from "@/i18n/dashboard";
import { detailsFormText, productDetails } from "../../../catalog/details";
import { parsePrice, priceInput } from "../../../catalog/money";
import { OPTIONS_PER_GROUP_MAX, optionGroupsOf } from "../../../catalog/options";
import { dimensionsLine, makeDaysLine } from "../../../catalog/product-details";
import { PRODUCT_LANGS, productWords } from "../../../catalog/product-langs";
import { allCombinations, servedPrice, VARIANT_LIMITS } from "../../../catalog/variants";
import { getStore } from "../../../data";
import type { CatalogProduct, CatalogVariant, CatalogVariants } from "../../../data/types";
import { PRODUCT_BADGES, PRODUCT_INFO_KINDS } from "../../../data/types";
import { productUrl } from "../../../hosted/connectors/catalog";
import { offeredMoreLangs } from "../../../i18n/offered";
import { isMoreLang } from "../../../i18n/more/languages";
import { productRatingSummary, stockAlertCounts } from "../../../selling/shop-features";
import { specsText } from "../../../selling/specs";
import { count, dayTime, fact, field, idOf, joined, options, pictures, saves, section } from "../build";
import type { Collection, Content, Field, Option, Runs, Sent } from "../types";
import { actingApp, boutiquesOf, boxes, byId, currencyOf, isCatalog, isRestaurant, isShop, kindOf, languageName, money, on, pictureOf, priceOf, productsOf, saidAt, sendTicked, state, ticked } from "./shop-common";

/** 315 Products, a restaurant's Menu (26): each with all it has, its options and variations as entries of its own, and what is done to many at once. */

const PHOTOS_MAX = 6;
const labelled = (c: Content, key: DashKey) => c.t(key, kindOf(c));
const productIn = async (c: Content, id: string | null | undefined) => (idOf(id) ? c.store.getCatalogProduct(c.app.id, idOf(id)!) : null);
const newest = (a: CatalogProduct, b: CatalogProduct) => b.createdAt.getTime() - a.createdAt.getTime() || b.id - a.id;

/** "Large, Red", as its size is named. */
const comboName = (values: readonly string[]) => values.join(", ");
const same = (a: readonly string[], b: readonly string[]) => a.join("\u0000") === b.join("\u0000");
/** A typed price in the shop's currency; one that can't be read goes on as typed, for the action to refuse. */
const typedCents = (text: string | undefined, currency: string): number | string | null => ((text ?? "").trim() === "" ? null : (parsePrice(text!, currency) ?? text!));
const typedWhole = (text: string | undefined): number | string | null => ((text ?? "").trim() === "" ? null : /^\d{1,7}$/.test(text!.trim()) ? Number(text!.trim()) : text!);

/** The option groups as the dashboard's editor sends them. */
const groupsJson = (p: CatalogProduct | null, currency: string) =>
  optionGroupsOf(p ?? {}).map((g) => ({
    id: g.id,
    name: g.name,
    min: String(g.min),
    max: String(g.max),
    options: g.options.map((o) => ({ id: o.id, name: o.name, price: o.priceDeltaCents ? priceInput(o.priceDeltaCents, currency) : "", weight: o.weightGrams ? String(o.weightGrams / 1000) : "" })),
  }));

/** The words of its choices to translate, then those only its translations still have. */
function wordsOf(p: CatalogProduct | null): { shown: string[]; all: string[] } {
  const shown = p ? productWords(p) : [];
  const more = Object.values(p?.translations ?? {}).flatMap((t) => Object.entries(t?.words ?? {}).flatMap(([word, text]) => (text.length <= 60 ? [word] : [])));
  return { shown, all: [...new Set([...shown, ...more])] };
}

/** A product's own values, as its form has them. */
export function productValues(p: CatalogProduct | null, currency: string): Record<string, string> {
  const d = p?.dimensions;
  const text = detailsFormText(p ? productDetails(p) : null);
  const values: Record<string, string> = {
    name: p?.name ?? "",
    description: p?.description ?? "",
    price: priceInput(p?.priceCents, currency),
    salePrice: priceInput(p?.salePriceCents, currency),
    stock: p?.stock != null ? String(p.stock) : "",
    sku: p?.sku ?? "",
    brand: p?.brand ?? "",
    weight: p?.weightGrams ? String(p.weightGrams / 1000) : "",
    width: d?.width != null ? String(d.width) : "",
    depth: d?.depth != null ? String(d.depth) : "",
    height: d?.height != null ? String(d.height) : "",
    makeMin: p?.makeDays ? String(p.makeDays.min) : "",
    makeMax: p?.makeDays && p.makeDays.max !== p.makeDays.min ? String(p.makeDays.max) : "",
    specs: specsText(p?.specs ?? null),
    digital: on(p?.digital),
    featured: on(p?.featured),
    active: on(p ? p.active : true),
    addon: on(p?.addon),
    detailFacts: text.facts,
    detailExpiry: text.expiry,
    detailAgeMin: text.ageMin,
    detailAgeMax: text.ageMax,
    detailSwatches: text.swatches,
  };
  for (const kind of PRODUCT_INFO_KINDS) values[`detailInfo_${kind}`] = text.info[kind] ?? "";
  for (const b of PRODUCT_BADGES) values[`detailBadge_${b}`] = on(text.badges.has(b));
  for (const lang of PRODUCT_LANGS) {
    const own = p?.translations?.[lang];
    values[`name_${lang}`] = own?.name ?? "";
    values[`description_${lang}`] = own?.description ?? "";
    wordsOf(p).all.forEach((word, i) => (values[`word_${lang}_${i}`] = own?.words?.[word] ?? ""));
  }
  return values;
}

/** The whole product as the dashboard's editor sends it again, for what changes one part of it. */
function wholeProduct(data: FormData, p: CatalogProduct, currency: string): void {
  for (const key of [...data.keys()]) data.delete(key);
  data.set("id", String(p.id));
  const switches = /^(digital|featured|active|addon|detailBadge_.*)$/;
  for (const [name, value] of Object.entries(productValues(p, currency))) if (value === "on" || !switches.test(name)) data.set(name, value);
  carried(data, p, currency);
  for (const id of p.categoryIds) data.append("categoryIds", String(id));
  data.set("addonOfferWith", p.addonFor?.offerWith ?? "all");
  for (const id of p.addonFor?.categoryIds ?? []) data.append("addonCategoryIds", String(id));
  for (const id of p.addonFor?.productIds ?? []) data.append("addonProductIds", String(id));
  data.set("imageOrder", p.imageAssetIds.join(","));
}

/** What the forms here never hold: its options, its variations and the words to translate. */
function carried(data: FormData, p: CatalogProduct | null, currency: string): void {
  data.set("optionGroups", JSON.stringify(groupsJson(p, currency)));
  data.set("variants", p?.variants ? JSON.stringify(p.variants) : "");
  data.set("langWords", JSON.stringify(wordsOf(p).all));
}

/** The product's attributes with their values, and its combinations that still fit them (with the ones missing, when asked). */
function variantsFrom(sent: Sent, p: CatalogProduct | null): CatalogVariants | null {
  const attributes = (sent.rows.variants ?? []).map((r) => ({ name: (r.name ?? "").trim(), values: [...new Set((r.values ?? "").split(/[,،]/).map((v) => v.replace(/\s+/g, " ").trim()).filter(Boolean))] })).filter((a) => a.name || a.values.length);
  if (!attributes.length) return null;
  const combos = allCombinations(attributes);
  const kept: Partial<CatalogVariant>[] = (p?.variants?.items ?? []).filter((i) => combos.some((v) => same(v, i.values)));
  const missing = sent.values.variantsMissing === "on" ? combos.filter((v) => !kept.some((i) => same(i.values!, v))) : [];
  return { attributes, items: [...kept, ...missing.map((values) => ({ values, priceCents: null, salePriceCents: null, stock: null, sku: null, active: true }))] as CatalogVariant[] };
}

const stockText = (c: Content, stock: number | null) => (stock === null ? c.t("manage.stockNotCounted") : stock === 0 ? c.t("shop.outOfStock") : c.t("shop.inStock", { count: stock }));

const products: Collection = {
  id: "products",
  icon: "inventory_2",
  group: "content",
  permission: "catalog",
  has: isCatalog,
  label: (c) => labelled(c, "shop.page"),
  addLabel: (c) => labelled(c, "shop.add"),
  empty: (c) => labelled(c, "shop.noneText"),
  filters: async (c) => {
    const [categories, boutiques] = await Promise.all([c.store.listCatalogCategories(c.app.id), boutiquesOf(c)]);
    return [
      { value: "shown", label: c.t("shop.statShown") },
      { value: "hidden", label: c.t("common.hidden") },
      { value: "sale", label: c.t("manage.onSale") },
      { value: "out", label: c.t("shop.outOfStock") },
      { value: "featured", label: c.t("shop.featured") },
      ...(isRestaurant(c.app) ? [] : [{ value: "addon", label: c.t("manage.addons") }]),
      ...categories.map((x) => ({ value: `category-${x.id}`, label: x.name })),
      { value: "no-category", label: c.t("manage.noCategory") },
      ...(boutiques.length ? [{ value: "own", label: c.t("boutiques.storeOwn") }, ...boutiques.map((b) => ({ value: `boutique-${b.id}`, label: b.name }))] : []),
    ];
  },
  list: async (c) => {
    const [all, categories, boutiques] = await Promise.all([productsOf(c), c.store.listCatalogCategories(c.app.id), boutiquesOf(c)]);
    const names = new Map(categories.map((x) => [x.id, x.name]));
    const sellers = new Map(boutiques.map((b) => [b.id, b.name]));
    return [...all].sort(newest).map((p) => {
      const { regular, onSale } = servedPrice(p);
      return {
        id: String(p.id),
        title: p.name,
        subtitle: joined(c, [priceOf(c, p), ...p.categoryIds.map((id) => names.get(id))]),
        image: pictureOf(c, p),
        status: !p.active ? state(c.t("common.hidden"), "neutral") : p.stock === 0 ? state(c.t("shop.outOfStock"), "warn") : state(c.t("manage.shown"), "good"),
        meta: [
          onSale && regular ? c.t("manage.percentOff", { percent: Math.round((1 - servedPrice(p).low / regular) * 100) }) : onSale && c.t("manage.onSale"),
          p.stock ? c.t("shop.inStock", { count: p.stock }) : null,
          p.sku,
          p.featured && c.t("shop.featured"),
          p.addon && c.t("shop.addonBadge"),
          p.vendorId != null && sellers.get(p.vendorId),
          p.sample && c.t("samples.badge"),
        ],
        filters: [
          p.active ? "shown" : "hidden",
          ...(onSale ? ["sale"] : []),
          ...(p.stock === 0 ? ["out"] : []),
          ...(p.featured ? ["featured"] : []),
          ...(p.addon ? ["addon"] : []),
          ...(p.categoryIds.length ? p.categoryIds.map((id) => `category-${id}`) : ["no-category"]),
          p.vendorId != null && sellers.has(p.vendorId) ? `boutique-${p.vendorId}` : "own",
        ],
        words: [p.brand, p.description, ...Object.values(p.translations ?? {}).map((t) => t?.name), ...(p.variants?.items ?? []).map((v) => v.sku)],
      };
    });
  },
  detail: async (c, id) => {
    const p = await productIn(c, id);
    if (!p) return null;
    const [categories, boutiques, ratings, saved, waiting, all] = await Promise.all([c.store.listCatalogCategories(c.app.id), boutiquesOf(c), c.store.countProductRatings(c.app.id, [p.id]), c.store.countShopWishlist(c.app.id), stockAlertCounts(c.store, c.app.id), p.addonFor?.productIds?.length ? productsOf(c) : []]);
    const names = new Map(categories.map((x) => [x.id, x.name]));
    const others = new Map(all.map((x) => [x.id, x.name]));
    const d = productDetails(p);
    const { regular } = servedPrice(p);
    const rating = productRatingSummary(ratings, p.id);
    const waits = waiting.filter((w) => w.productId === p.id).reduce((n, w) => n + w.count, 0);
    const hearts = saved.find((s) => s.productId === p.id)?.count ?? 0;
    const goesWith = p.addonFor?.offerWith === "categories" ? p.addonFor.categoryIds?.map((x) => names.get(x)) : p.addonFor?.offerWith === "products" ? p.addonFor.productIds?.map((x) => others.get(x)) : [c.t("shop.addonWithAll")];
    const list = (items: (string | undefined)[] | undefined) => (items ?? []).filter((x): x is string => Boolean(x)).join(" · ");
    return {
      title: p.name,
      subtitle: priceOf(c, p),
      images: p.imageAssetIds.map(c.asset),
      status: !p.active ? state(c.t("common.hidden"), "neutral") : p.stock === 0 ? state(c.t("shop.outOfStock"), "warn") : state(c.t("manage.shown"), "good"),
      link: p.active ? productUrl(c.owner.deps.baseUrl, c.app.id, p.id) : null,
      sections: [
        {
          title: c.t("common.details"),
          facts: [
            fact(c.t("common.price"), money(c, p.priceCents)),
            fact(c.t("phoneShop.salePrice"), money(c, p.salePriceCents)),
            p.variants && regular !== null ? fact(c.t("phoneShop.before"), money(c, regular)) : null,
            fact(c.t("shop.categories"), list(p.categoryIds.map((x) => names.get(x))) || c.t("manage.noCategory")),
            fact(c.t("shopFeatures.brand"), p.brand),
            boutiques.length > 0 && fact(c.t("boutiques.productBoutique"), boutiques.find((b) => b.id === p.vendorId)?.name ?? c.t("boutiques.storeOwn")),
            fact(c.t("shop.stock"), stockText(c, p.stock)),
            fact(c.t("shop.sku"), p.sku, "code"),
            fact(c.t("shop.featured"), p.featured ? c.t("common.yes") : c.t("common.no")),
            p.digital && fact(c.t("shop.digital"), c.t("common.yes")),
            p.sample && fact(c.t("samples.badge"), c.t("common.yes")),
          ],
        },
        { title: c.t("common.description"), text: p.description },
        { title: c.t("tech.specs"), facts: (p.specs ?? []).map((s) => fact(s.label, s.value)) },
        {
          title: c.t("shop.variants"),
          lines: (p.variants?.items ?? []).map((v) => ({
            title: comboName(v.values),
            detail: joined(c, [stockText(c, v.stock), v.sku, v.salePriceCents !== null && v.priceCents !== null && `${c.t("phoneShop.before")} ${money(c, v.priceCents)}`, !v.active && c.t("phoneShop.notSold")]),
            amount: money(c, v.priceCents !== null ? (v.salePriceCents ?? v.priceCents) : (p.salePriceCents ?? p.priceCents)),
          })),
        },
        ...optionGroupsOf(p).map((g) => ({
          title: `${g.name} (${c.t("phoneShop.choose", { min: g.min, max: g.max })})`,
          lines: g.options.map((o) => ({ title: o.name, detail: o.weightGrams ? c.t("phoneShop.kg", { kg: o.weightGrams / 1000 }) : null, amount: o.priceDeltaCents ? `+${money(c, o.priceDeltaCents)}` : null })),
        })),
        {
          title: c.t("manage.secDelivery"),
          facts: [
            fact(c.t("shop.weight"), p.weightGrams ? count(c, p.weightGrams / 1000) : null),
            fact(c.t("phoneShop.size"), dimensionsLine(p.dimensions, c.lang)),
            fact(c.t("phoneShop.makeDays"), makeDaysLine(p.makeDays, c.lang)),
          ],
        },
        { title: c.t("shop.addonBadge"), facts: [p.addon && fact(c.t("shop.addonOfferWith"), list(goesWith) || c.t("shop.addonWithAll"))] },
        {
          title: c.t("shopTypes.detailsTab"),
          facts: [
            ...(d?.facts ?? []).map((f) => fact(f.name, f.value)),
            ...(d?.info ?? []).map((i) => fact(c.tk(`shopTypes.detailsInfo_${i.kind}`), i.text)),
            fact(c.t("shopTypes.detailsBadges"), list(d?.badges?.map((b) => c.tk(`shopTypes.detailsBadge_${b}`)))),
            fact(c.t("shopTypes.detailsExpiry"), d?.expiry),
            fact(c.t("shopTypes.detailsAgeMin"), d?.ageMonths?.min),
            fact(c.t("shopTypes.detailsAgeMax"), d?.ageMonths?.max),
          ],
          lines: Object.entries(d?.swatches ?? {}).map(([title, colour]) => ({ title, detail: colour })),
        },
        ...Object.entries(p.translations ?? {}).flatMap(([lang, own]) =>
          own ? [{ title: languageName(c, lang), facts: [fact(c.t("common.name"), own.name), fact(c.t("common.description"), own.description), ...Object.entries(own.words ?? {}).map(([word, text]) => fact(word, text))] }] : [],
        ),
        {
          title: c.t("phoneShop.numbers"),
          facts: [
            fact(c.t("phoneShop.sold"), count(c, p.salesCount)),
            fact(c.t("shopFeatures.reviews"), rating.rating === null ? c.t("shopFeatures.noRating") : c.t("shopFeatures.average", { rating: count(c, rating.rating), count: rating.rating_count })),
            fact(c.t("shopFeatures.saved"), hearts ? count(c, hearts) : null),
            fact(c.t("shopFeatures.waiting"), waits ? count(c, waits) : null),
            fact(c.t("phoneShop.added"), dayTime(c, p.createdAt)),
            fact(c.t("phoneShop.changed"), dayTime(c, p.updatedAt)),
          ],
        },
      ],
      actions: [
        p.active ? { id: "hide", label: c.t("manage.bulkHide") } : { id: "show", label: c.t("shop.show"), tone: "primary" as const },
        p.featured ? { id: "unfeature", label: c.t("phoneShop.unfeature") } : { id: "feature", label: c.t("phoneShop.feature") },
        { id: "price", label: c.t("manage.bulkPrice"), fields: [field.text("value", c.t("manage.bulkPricePercent"), { required: true, hint: c.t("manage.bulkPriceHint") })] },
        ...(p.sample ? [{ id: "samples", label: c.t("samples.removeAll"), tone: "danger" as const, confirm: c.t("samples.bannerText") }] : []),
      ],
      children: [
        { collection: "product-options", label: c.t("shop.options"), count: optionGroupsOf(p).length },
        ...(isRestaurant(c.app) ? [] : [{ collection: "product-variants", label: c.t("shop.variants"), count: p.variants?.items.length ?? 0 }]),
      ],
      deleteText: `${c.t("manage.bulkDeleteConfirm", { ...kindOf(c), count: 1 })} ${labelled(c, "shop.deleteNote")}`,
    };
  },
  form: async (c, id) => {
    const p = await productIn(c, id);
    if (id !== null && !p) return null;
    const currency = currencyOf(c);
    const restaurant = isRestaurant(c.app);
    const [categories, boutiques, all, offered] = await Promise.all([c.store.listCatalogCategories(c.app.id), boutiquesOf(c), restaurant ? [] : productsOf(c), offeredMoreLangs(c.store, c.app.id)]);
    const others = all.filter((x) => !x.addon && x.id !== p?.id);
    const { shown: words } = wordsOf(p);
    const added = { field: "addon", is: ["on"] };
    const shop = (fields: Field[]) => (restaurant ? [] : fields);
    return {
      values: {
        ...productValues(p, currency),
        ...ticked("categoryIds", p?.categoryIds),
        ...ticked("addonCategoryIds", p?.addonFor?.categoryIds),
        ...ticked("addonProductIds", p?.addonFor?.productIds),
        addonFor: p?.addonFor?.offerWith ?? "all",
        vendorId: p?.vendorId != null ? String(p.vendorId) : "",
        variantsMissing: on(!p?.variants),
      },
      rows: { variants: (p?.variants?.attributes ?? []).map((a) => ({ name: a.name, values: a.values.join(", ") })) },
      pictures: { images: pictures(c, p?.imageAssetIds) },
      fields: [
        ...section(c.t("common.details"), [field.text("name", c.t("common.name"), { required: true, max: 120 }), field.long("description", c.t("common.description"), { max: 5000, hint: c.t("shop.descriptionHint") })]),
        ...section(c.t("shop.photos"), [field.pictures("images", c.t("shop.photos"), PHOTOS_MAX, { ordered: true, hint: c.t("shop.photosHint") })]),
        ...section(c.t("manage.secPrice"), [field.money("price", c.t("common.price"), { unit: currency, required: true }), field.money("salePrice", c.t("phoneShop.salePrice"), { unit: currency, hint: c.t("shop.saleHint") })]),
        ...section(c.t("shop.sideStatus"), [
          field.switch("active", c.t("shop.show"), { hint: c.t("shop.showHint") }),
          field.switch("featured", c.t("shop.featured"), { hint: c.t("shop.featuredHint") }),
          ...(boutiques.length ? [field.select("vendorId", c.t("boutiques.productBoutique"), [{ value: "", label: c.t("boutiques.storeOwn") }, ...byId(boutiques)], { hint: c.t("boutiques.productBoutiqueHint") })] : []),
          ...(categories.length ? [field.checks("categoryIds", c.t("shop.categories"), boxes("categoryIds", categories))] : []),
        ]),
        ...section(
          c.t("shop.variants"),
          shop([
            field.rows("variants", c.t("shop.variants"), [field.text("name", c.t("common.name"), { max: VARIANT_LIMITS.name, hint: c.t("shop.variantNamePlaceholder") }), field.text("values", c.t("phoneShop.values"), { hint: c.t("shop.variantValuesPlaceholder") })], VARIANT_LIMITS.attributes, { hint: c.t("shop.variantsHint") }),
            field.switch("variantsMissing", c.t("phoneShop.allCombinations"), { hint: c.t("phoneShop.allCombinationsHint") }),
          ]),
        ),
        ...section(c.t("shop.stock"), [field.whole("stock", c.t("shop.stock"), { hint: c.t("shop.stockHint") }), field.text("sku", c.t("shop.sku"), { max: 64, hint: c.t("shop.skuHint") }), field.text("brand", c.t("shopFeatures.brand"), { max: 80, hint: c.t("shopFeatures.brandHint") })]),
        ...section(c.t("tech.specs"), shop([field.long("specs", c.t("tech.specs"), { hint: c.t("tech.specsHint") })])),
        ...section(c.t("manage.secDelivery"), [
          field.decimal("weight", c.t("shop.weight"), { hint: c.t("shop.weightHint") }),
          ...shop([
            field.decimal("width", c.t("shop.width"), { hint: c.t("shop.sizeHint") }),
            field.decimal("depth", c.t("shop.depth")),
            field.decimal("height", c.t("shop.height")),
            field.whole("makeMin", c.t("shop.makeMin"), { hint: c.t("shop.makeHint") }),
            field.whole("makeMax", c.t("shop.makeMax")),
            field.switch("digital", c.t("shop.digital"), { hint: c.t("shop.digitalHint") }),
          ]),
        ]),
        ...section(
          c.t("manage.secAddon"),
          shop([
            field.switch("addon", c.t("shop.addon"), { hint: c.t("shop.addonHint") }),
            field.select("addonFor", c.t("shop.addonOfferWith"), [{ value: "all", label: c.t("shop.addonWithAll") }, { value: "categories", label: c.t("shop.addonWithCategories") }, { value: "products", label: c.t("shop.addonWithProducts") }], { when: added }),
            field.checks("addonCategoryIds", c.t("shop.categories"), boxes("addonCategoryIds", categories), { when: { field: "addonFor", is: ["categories"] } }),
            field.checks("addonProductIds", c.t("shop.addonWithProducts"), boxes("addonProductIds", others), { when: { field: "addonFor", is: ["products"] } }),
          ]),
        ),
        ...section(
          c.t("shopTypes.detailsTab"),
          shop([
            field.long("detailFacts", c.t("shopTypes.detailsFacts"), { hint: c.t("shopTypes.detailsFactsHint") }),
            ...PRODUCT_INFO_KINDS.map((k) => field.long(`detailInfo_${k}`, c.tk(`shopTypes.detailsInfo_${k}`), { max: 2000 })),
            field.checks("detailBadges", c.t("shopTypes.detailsBadges"), options(c, "shopTypes.detailsBadge_", PRODUCT_BADGES).map((o) => ({ ...o, value: `detailBadge_${o.value}` }))),
            field.text("detailExpiry", c.t("shopTypes.detailsExpiry"), { hint: c.t("shopTypes.detailsExpiryHint") }),
            field.whole("detailAgeMin", c.t("shopTypes.detailsAgeMin"), { hint: c.t("shopTypes.detailsAgeHint") }),
            field.whole("detailAgeMax", c.t("shopTypes.detailsAgeMax")),
            field.long("detailSwatches", c.t("shopTypes.detailsSwatches"), { hint: c.t("shopTypes.detailsSwatchesHint") }),
          ]),
        ),
        ...PRODUCT_LANGS.filter((l) => !isMoreLang(l) || offered.includes(l) || p?.translations?.[l]).flatMap((l) => {
          const lang = languageName(c, l);
          return section(`${c.t("shopFeatures.langs")}: ${lang}`, [
            field.text(`name_${l}`, `${c.t("common.name")} (${lang})`, { max: 120 }),
            field.long(`description_${l}`, `${c.t("common.description")} (${lang})`, { max: 5000 }),
            ...words.map((word, i) => field.text(`word_${l}_${i}`, `${word} (${lang})`, { max: 60 })),
          ]);
        }),
      ],
    };
  },
  save: {
    action: saidAt(saves(saveProductAction), [[/^detailAge$/, "detailAgeMin"]]),
    data: async (c, sent, id, data) => {
      const p = await productIn(c, id);
      const currency = currencyOf(c);
      const restaurant = isRestaurant(c.app);
      carried(data, p, currency);
      // A dish's form hasn't what only a shop's product has; what it has stays.
      const whole = productValues(p, currency);
      for (const [name, value] of Object.entries(whole)) {
        const hidden = restaurant ? /^(digital|width|depth|height|makeMin|makeMax)$/.test(name) : false;
        if ((hidden || /^(name|description|word)_/.test(name)) && !(name in sent.values) && value) data.set(name, value);
      }
      sendTicked(data, sent.values, "categoryIds");
      if (!restaurant) {
        sendTicked(data, sent.values, "addonCategoryIds");
        sendTicked(data, sent.values, "addonProductIds");
        data.set("addonOfferWith", sent.values.addonFor ?? "all");
        const variants = variantsFrom(sent, p);
        data.set("variants", variants ? JSON.stringify(variants) : "");
      }
      const photos = sent.pictures.images ?? { kept: [], added: [] };
      data.set("imageOrder", photos.kept.join(","));
      for (const x of p?.imageAssetIds ?? []) if (!photos.kept.includes(x)) data.append("removeImage", x);
      for (const file of photos.added) data.append("images", file);
    },
  },
  remove: { action: deleteProductAction },
  acts: {
    show: { action: (data, owner) => bulk(data, owner), data: (_c, id, _v, data) => bulkOf(data, "publish", [id]) },
    hide: { action: (data, owner) => bulk(data, owner), data: (_c, id, _v, data) => bulkOf(data, "hide", [id]) },
    price: { action: (data, owner) => bulk(data, owner), data: (_c, id, _v, data) => bulkOf(data, "price", [id]) },
    feature: { action: saves(setProductFeaturedAction), data: (_c, _id, _v, data) => data.set("featured", "1") },
    unfeature: { action: saves(setProductFeaturedAction), data: (_c, _id, _v, data) => data.set("featured", "0") },
    samples: { action: removeSamplesAction, permission: "settings", data: (_c, _id, _v, data) => data.set("list", "products") },
  },
};

function bulkOf(data: FormData, op: string, ids: string[]): void {
  data.set("op", op);
  data.delete("ids");
  for (const id of ids) data.append("ids", id);
}

/** The Products list's bulk action, with what it did in the person's words. */
const bulk: Runs = async (data, owner) => {
  const done = await bulkProductsAction({}, data);
  return done.ok ? { ok: true, message: owner.t("manage.bulkDone", { op: done.values?.done ?? "", count: Number(done.values?.count ?? 0) }) } : done;
};

const optionGroups: Collection = {
  id: "product-options",
  icon: "tune",
  group: "content",
  permission: "catalog",
  parent: "products",
  has: isCatalog,
  label: (c) => c.t("shop.options"),
  addLabel: (c) => c.t("shop.addGroup"),
  empty: (c) => c.t(isRestaurant(c.app) ? "shop.optionsHintRestaurant" : "shop.optionsHintShop"),
  list: async (c) => {
    const p = await productIn(c, c.parent);
    return optionGroupsOf(p ?? {}).map((g) => ({ id: g.id, title: g.name, subtitle: g.options.map((o) => o.name).join(" · "), meta: [c.t("phoneShop.choose", { min: g.min, max: g.max })] }));
  },
  detail: async (c, id) => {
    const p = await productIn(c, c.parent);
    const g = p && optionGroupsOf(p).find((x) => x.id === id);
    if (!g) return null;
    return {
      title: g.name,
      subtitle: p.name,
      sections: [
        { title: null, facts: [fact(c.t("shop.atLeast"), g.min), fact(c.t("shop.atMost"), g.max)] },
        { title: c.t("shop.options"), lines: g.options.map((o) => ({ title: o.name, detail: o.weightGrams ? c.t("phoneShop.kg", { kg: o.weightGrams / 1000 }) : null, amount: o.priceDeltaCents ? `+${money(c, o.priceDeltaCents)}` : null })) },
      ],
    };
  },
  form: async (c, id) => {
    const p = await productIn(c, c.parent);
    if (!p) return null;
    const currency = currencyOf(c);
    const g = id === null ? null : groupsJson(p, currency).find((x) => x.id === id);
    if (g === undefined) return null;
    return {
      values: { name: g?.name ?? "", min: g?.min ?? "1", max: g?.max ?? "1" },
      rows: { optionGroups: (g?.options ?? []).map((o) => ({ ...o })) },
      fields: [
        field.text("name", c.t("shop.groupName"), { required: true, max: 60, hint: c.t("shop.groupNamePlaceholder") }),
        field.whole("min", c.t("shop.atLeast"), { required: true }),
        field.whole("max", c.t("shop.atMost"), { required: true }),
        field.rows("optionGroups", c.t("shop.options"), [field.text("name", c.t("common.name"), { required: true, max: 60 }), field.money("price", c.t("phoneShop.extraPrice"), { unit: currency }), field.decimal("weight", c.t("shop.weight"))], OPTIONS_PER_GROUP_MAX, { hint: c.t(isRestaurant(c.app) ? "shop.optionsHintRestaurant" : "shop.optionsHintShop") }),
      ],
    };
  },
  save: {
    action: saves(saveProductAction),
    data: async (c, sent, id, data) => {
      const p = (await productIn(c, c.parent))!;
      const currency = currencyOf(c);
      const groups: object[] = groupsJson(p, currency);
      const group = { ...(id ? { id } : {}), name: sent.values.name, min: sent.values.min, max: sent.values.max, options: sent.rows.optionGroups };
      const at = groupsJson(p, currency).findIndex((g) => g.id === id);
      if (at >= 0) groups[at] = group;
      else groups.push(group);
      wholeProduct(data, p, currency);
      data.set("optionGroups", JSON.stringify(groups));
    },
  },
  remove: {
    action: async (data) => {
      const { p, currency, child } = await parentOf(data);
      wholeProduct(data, p, currency);
      data.set("optionGroups", JSON.stringify(groupsJson(p, currency).filter((g) => g.id !== child)));
      return saveProductAction({}, data);
    },
  },
};

const variants: Collection = {
  id: "product-variants",
  icon: "tune",
  group: "content",
  permission: "catalog",
  parent: "products",
  has: isShop,
  label: (c) => c.t("shop.variants"),
  addLabel: (c) => c.t("phoneShop.addCombination"),
  empty: (c) => c.t("phoneShop.noCombinations"),
  list: async (c) => {
    const p = await productIn(c, c.parent);
    return (p?.variants?.items ?? []).map((v) => ({
      id: String(v.id),
      title: comboName(v.values),
      subtitle: v.priceCents === null ? `${money(c, p!.salePriceCents ?? p!.priceCents)} (${c.t("shop.variantSamePrice")})` : money(c, v.salePriceCents ?? v.priceCents),
      status: !v.active ? state(c.t("common.off"), "neutral") : v.stock === 0 ? state(c.t("shop.outOfStock"), "warn") : state(c.t("shop.variantOn"), "good"),
      meta: [stockText(c, v.stock), v.sku],
    }));
  },
  detail: async (c, id) => {
    const p = await productIn(c, c.parent);
    const v = p?.variants?.items.find((x) => String(x.id) === id);
    if (!p || !v) return null;
    return {
      title: comboName(v.values),
      subtitle: p.name,
      status: v.active ? state(c.t("shop.variantOn"), "good") : state(c.t("common.off"), "neutral"),
      sections: [
        {
          title: null,
          facts: [
            ...p.variants!.attributes.map((a, i) => fact(a.name, v.values[i])),
            fact(c.t("common.price"), v.priceCents === null ? `${money(c, p.priceCents)} (${c.t("shop.variantSamePrice")})` : money(c, v.priceCents)),
            fact(c.t("phoneShop.salePrice"), money(c, v.salePriceCents)),
            fact(c.t("shop.stock"), stockText(c, v.stock)),
            fact(c.t("shop.sku"), v.sku, "code"),
          ],
        },
      ],
    };
  },
  form: async (c, id) => {
    const p = await productIn(c, c.parent);
    if (!p) return null;
    const currency = currencyOf(c);
    const v = id === null ? null : p.variants?.items.find((x) => String(x.id) === id);
    if (v === undefined) return null;
    const free: Option[] = p.variants ? allCombinations(p.variants.attributes).filter((x) => same(x, v?.values ?? []) || !p.variants!.items.some((i) => same(i.values, x))).map((x) => ({ value: x.join("\u001f"), label: comboName(x) })) : [];
    return {
      values: {
        variants: v ? v.values.join("\u001f") : (free[0]?.value ?? ""),
        price: priceInput(v?.priceCents, currency),
        sale: priceInput(v?.salePriceCents, currency),
        stock: v?.stock != null ? String(v.stock) : "",
        sku: v?.sku ?? "",
        active: on(v ? v.active : true),
      },
      fields: [
        field.select("variants", c.t("shop.variantCombination"), free, { required: true, ...(free.length ? {} : { hint: c.t("phoneShop.noFreeCombination") }) }),
        field.money("price", c.t("common.price"), { unit: currency, hint: c.t("shop.variantSamePrice") }),
        field.money("sale", c.t("phoneShop.salePrice"), { unit: currency }),
        field.whole("stock", c.t("shop.stock"), { hint: c.t("shop.stockHint") }),
        field.text("sku", c.t("shop.sku"), { max: VARIANT_LIMITS.sku }),
        field.switch("active", c.t("shop.variantOn")),
      ],
    };
  },
  save: {
    action: async (data, owner) => (data.get("variants") === "none" ? { errors: { variants: owner.t("phoneShop.noFreeCombination") } } : saveProductAction({}, data)),
    data: async (c, sent, id, data) => {
      const p = (await productIn(c, c.parent))!;
      const currency = currencyOf(c);
      const s = sent.values;
      const values = (s.variants ?? "").split("\u001f");
      const items: object[] = [...(p.variants?.items ?? [])];
      const at = (p.variants?.items ?? []).findIndex((x) => String(x.id) === id);
      const item = { ...(at >= 0 ? { id: Number(id) } : {}), values, priceCents: typedCents(s.price, currency), salePriceCents: typedCents(s.sale, currency), stock: typedWhole(s.stock), sku: s.sku ?? "", active: s.active === "on" };
      if (at >= 0) items[at] = item;
      else items.push(item);
      wholeProduct(data, p, currency);
      const taken = !p.variants || p.variants.items.some((x, i) => i !== at && same(x.values, values)) || !allCombinations(p.variants.attributes).some((x) => same(x, values));
      data.set("variants", taken ? "none" : JSON.stringify({ attributes: p.variants!.attributes, items }));
    },
  },
  remove: {
    action: async (data) => {
      const { p, currency, child } = await parentOf(data);
      wholeProduct(data, p, currency);
      const items = (p.variants?.items ?? []).filter((v) => String(v.id) !== child);
      // Without a combination left it has no variations: its own price and stock again.
      data.set("variants", items.length ? JSON.stringify({ ...p.variants, items }) : "");
      return saveProductAction({}, data);
    },
  },
};

/** The product an option group or a combination being deleted belongs to, inside the action. */
async function parentOf(data: FormData): Promise<{ p: CatalogProduct; currency: string; child: string }> {
  const app = actingApp();
  const p = await (await getStore()).getCatalogProduct(app.id, Number(data.get("parent")));
  if (!p) throw new Error("The product is gone.");
  return { p, currency: app.catalogSettings?.currency ?? "TRY", child: String(data.get("id")) };
}

const many: Collection = {
  id: "products-many",
  icon: "checklist",
  group: "content",
  permission: "catalog",
  has: isCatalog,
  shown: async (c) => (await productsOf(c)).length > 1,
  single: true,
  label: (c) => c.t("phoneShop.many"),
  form: async (c) => {
    const [all, categories] = await Promise.all([productsOf(c), c.store.listCatalogCategories(c.app.id)]);
    return {
      values: { op: "publish", category: "none", value: "" },
      fields: [
        field.select("op", c.t("phoneShop.manyWhat"), [
          { value: "publish", label: c.t("manage.bulkShow") },
          { value: "hide", label: c.t("manage.bulkHide") },
          { value: "category", label: c.t("manage.bulkCategory") },
          { value: "price", label: c.t("manage.bulkPrice") },
          { value: "delete", label: c.t("common.delete") },
        ]),
        field.select("category", c.t("manage.bulkCategory"), [...byId(categories), { value: "none", label: c.t("manage.noCategory") }], { hint: c.t("manage.bulkCategoryHint"), when: { field: "op", is: ["category"] } }),
        field.text("value", c.t("manage.bulkPricePercent"), { hint: c.t("manage.bulkPriceHint"), when: { field: "op", is: ["price"] } }),
        field.checks("ids", labelled(c, "shop.statItems"), boxes("ids", [...all].sort(newest))),
      ],
    };
  },
  save: {
    action: bulk,
    data: (_c, sent, _id, data) => {
      sendTicked(data, sent.values, "ids");
      if (sent.values.op === "category") data.set("value", sent.values.category ?? "");
    },
  },
};

const imported: Collection = {
  id: "products-import",
  icon: "upload",
  group: "content",
  permission: "catalog",
  has: isCatalog,
  single: true,
  label: (c) => c.t(isRestaurant(c.app) ? "imports.titleMenu" : "imports.titleProducts"),
  form: async (c) => ({
    values: { intent: "check", link: "", table: "" },
    fields: [
      field.select("intent", c.t("phoneShop.importWhat"), [{ value: "check", label: c.t("imports.check") }, { value: "import", label: c.t("phoneShop.importNow") }], { hint: `${c.t("imports.columnsProducts")} ${c.t("imports.columnsLanguages")}` }),
      field.url("link", c.t("phoneShop.importLink")),
      field.long("table", c.t("phoneShop.importTable"), { hint: c.t("phoneShop.importTableHint") }),
    ],
  }),
  save: {
    action: async (data, owner) => {
      const { t } = owner;
      const done = await importAction({ step: "start" }, data);
      if (done.step === "start") return { message: done.error };
      if (done.step === "done") {
        const { added, updated, skipped, pictures: p } = done.report;
        return { ok: true, message: [t("imports.done", { added, updated }), skipped ? t("imports.skipped", { count: skipped }) : null, p.missed ? t("imports.picturesMissed", { count: p.missed }) : null].filter(Boolean).join("\n") };
      }
      const { ready, total, missing, problems, sample } = done.preview;
      const lines = [
        t("imports.ready", { ready, total }),
        missing.length ? t("imports.missing", { fields: missing.map((f) => t(`imports.fields.${f}` as DashKey)).join(", ") }) : null,
        ...sample.map((r) => [r.name, r.price, r.category].filter(Boolean).join(" · ")),
        ...(problems.length ? [t("imports.problems"), ...problems.map((r) => `${t("imports.row", { row: r.row })} ${r.name}: ${r.errors.map(owner.k).join(" ")}`)] : []),
      ];
      return { ok: true, message: lines.filter(Boolean).join("\n") };
    },
    data: (_c, sent, _id, data) => {
      data.delete("table");
      const table = sent.values.table?.trim();
      if (table) data.set("file", new File([table], "products.csv", { type: "text/csv" }));
    },
  },
};

export const PRODUCTS: Collection[] = [products, optionGroups, variants, many, imported];
