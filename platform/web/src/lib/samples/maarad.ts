import { sha256Hex } from "../crypto/tokens";
import { BOUTIQUE_MENU, newBoutiqueInput } from "../catalog/boutiques";
import { catalogSettings } from "../catalog/settings";
import type { DataStore } from "../data/store";
import type { App, AssetKind } from "../data/types";
import { CLOTHES_CURRENCY, CLOTHES_PRODUCTS } from "../demo/clothes";
import { clothesPartsForSamples, demoClothesProducts } from "../demo/clothes-entries";
import type { EntryDeps } from "../demo/entries";
import { idFrom, type PictureDeps } from "../demo/picture-assets";
import { readPublicFile } from "../demo/public-file";
import { MAARAD_COUPON_CODE, MAARAD_TEMPLATE_ID } from "../studio/maarad";
import type { SampleLang } from "./content";
import { samplePrice } from "./money";

/**
 * 289 Maarad's samples (lib/studio/maarad.ts, the clothes marketplace): a
 * project started from it gets seven boutiques (their names in the app's
 * main language, a wordmark each, public/maarad, and a cover from the
 * platform's clothes photos), Lujain's pieces with their sizes and colours
 * (lib/demo/clothes.ts) each sold by one of them, sale prices on some, a
 * flash sale across four boutiques ending in a day, and the shop's public
 * code. Everything is marked `sample` (the code is the shop's while it has
 * been used), so "Remove all samples" takes it away (lib/samples/remove.ts).
 */

type Texts = Record<SampleLang, string>;

export interface MaaradBoutique {
  key: string;
  name: Texts;
  area: Texts;
  description: Texts;
  /** Its cover, one of the platform's clothes photos (public/clothes-photos). */
  cover: string;
  /** The sub-categories of Lujain's pieces it sells (lib/demo/clothes.ts). */
  subs: readonly string[];
}

export const MAARAD_BOUTIQUES: readonly MaaradBoutique[] = [
  {
    key: "nawar",
    name: { en: "Nawar Atelier", ar: "أتيليه نوار", tr: "Nawar Atelier" },
    area: { en: "Jeddah", ar: "جدة", tr: "Cidde" },
    description: { en: "Midi and maxi dresses cut for the evening.", ar: "فساتين ميدي وماكسي بقصّات للسهرة.", tr: "Akşam için kesilmiş midi ve maksi elbiseler." },
    cover: "black-dress",
    subs: ["Midi dresses", "Maxi dresses"],
  },
  {
    key: "lina",
    name: { en: "Lina Abayas", ar: "عبايات لينا", tr: "Lina Abaya" },
    area: { en: "Riyadh", ar: "الرياض", tr: "Riyad" },
    description: { en: "Flowing abayas in light crepe, classic and kimono.", ar: "عبايات منسدلة من الكريب الخفيف، كلاسيكية وكيمونو.", tr: "Hafif krepten dökümlü abayalar, klasik ve kimono." },
    cover: "abaya-road",
    subs: ["Classic abayas", "Kimono abayas"],
  },
  {
    key: "ward",
    name: { en: "Dar Ward", ar: "دار ورد", tr: "Dar Ward" },
    area: { en: "Dammam", ar: "الدمام", tr: "Dammam" },
    description: { en: "Short dresses and prints for every day.", ar: "فساتين قصيرة ونقشات لكل يوم.", tr: "Her gün için kısa elbiseler ve desenler." },
    cover: "floral-romper",
    subs: ["Mini dresses"],
  },
  {
    key: "rimal",
    name: { en: "Rimal Coats", ar: "معاطف رمال", tr: "Rimal Kaban" },
    area: { en: "Riyadh", ar: "الرياض", tr: "Riyad" },
    description: { en: "Coats, jackets and knits that last more than a season.", ar: "معاطف وجاكيتات وتريكو تدوم أكثر من موسم.", tr: "Bir sezondan uzun ömürlü kabanlar, ceketler ve trikolar." },
    cover: "brown-coat",
    subs: ["Trench coats", "Wool coats", "Jackets", "Knitwear"],
  },
  {
    key: "sada",
    name: { en: "Sada Denim", ar: "سدى دنيم", tr: "Sada Denim" },
    area: { en: "Khobar", ar: "الخبر", tr: "Hubar" },
    description: { en: "Jeans and easy tops, washed and worn in.", ar: "جينز وبلوزات مريحة بغسلات ناعمة.", tr: "Yıkanmış kotlar ve rahat üstler." },
    cover: "fence-jeans",
    subs: ["Jeans", "Tops"],
  },
  {
    key: "kohl",
    name: { en: "Kohl Studio", ar: "استوديو كحل", tr: "Kohl Studio" },
    area: { en: "Jeddah", ar: "جدة", tr: "Cidde" },
    description: { en: "Heels, sneakers and bags in leather.", ar: "أحذية كعب وسنيكرز وحقائب من الجلد.", tr: "Deri topuklular, spor ayakkabılar ve çantalar." },
    cover: "red-pumps",
    subs: ["Heels", "Sneakers", "Handbags", "Backpacks"],
  },
  {
    key: "lulu",
    name: { en: "Lulu Jewels", ar: "لؤلؤ للمجوهرات", tr: "Lulu Takı" },
    area: { en: "Madinah", ar: "المدينة المنورة", tr: "Medine" },
    description: { en: "Fine jewellery and sunglasses, small and gold.", ar: "مجوهرات ناعمة ونظارات شمسية بلمسة ذهبية.", tr: "İnce takılar ve güneş gözlükleri." },
    cover: "necklace",
    subs: ["Sunglasses", "Jewellery"],
  },
];

/** The flash sale across four boutiques: a few pieces 30% off, ending in a little over a day. */
export const MAARAD_FLASH_SALE = { title: "Flash sale", titles: { ar: "تخفيضات سريعة", tr: "Flaş indirim" }, percent: 30, hours: 30, limit: 20, sold: 13, skus: ["CL-602", "CL-801", "CL-108", "CL-304", "CL-203", "CL-101"] } as const;
/** The shop's public code: 20% off a first order over 200 (in the samples' currency). */
export const MAARAD_COUPON = { code: MAARAD_COUPON_CODE, percent: 20, minOrderCents: 200_00 } as const;

/** The boutique that sells a piece, by its sub-category. */
export function maaradBoutiqueOf(sub: string): MaaradBoutique {
  return MAARAD_BOUTIQUES.find((b) => b.subs.includes(sub)) ?? MAARAD_BOUTIQUES[0]!;
}

/** Whether the app started from Maarad (its samples are the marketplace's). */
export function isMaarad(app: Pick<App, "design">): boolean {
  return app.design === MAARAD_TEMPLATE_ID;
}

export interface MaaradSampleDeps {
  store: DataStore;
  now: Date;
  lang: SampleLang;
  /** One of the platform's clothes photos (`cl-<name>`) as the app's asset. */
  picture: EntryDeps["picture"];
  /** A boutique's wordmark (public/maarad/boutique-<key>.png) as the app's asset. */
  logo: (key: string) => Promise<string>;
}

/**
 * Makes Maarad's samples in an app whose products list is empty: the
 * boutiques, the pieces sold by them, the flash sale and the code. Returns
 * whether any was made.
 */
export async function makeMaaradSamples(deps: MaaradSampleDeps, app: App): Promise<boolean> {
  const { store, now } = deps;
  if ((await store.listCatalogProducts(app.id)).length) return false;
  const entries: EntryDeps = { store, now, picture: deps.picture, sample: true };
  await demoClothesProducts(entries, app);
  await clothesPartsForSamples(entries, app);
  // The boutiques after the store's own, in this order.
  const had = await store.listRestaurants(app.id);
  const vendors = new Map<string, number>();
  for (const [i, b] of MAARAD_BOUTIQUES.entries()) {
    const pictures = { logoAssetId: await deps.logo(b.key), coverAssetId: await deps.picture(`cl-${b.cover}` as Parameters<EntryDeps["picture"]>[0], "product") };
    const fields = { name: b.name[deps.lang], description: b.description[deps.lang], phone: null, area: b.area[deps.lang], commissionBp: 1500, commissionFixed: null, active: true, paused: false, position: had.length + i };
    const made = await store.createRestaurant({ ...newBoutiqueInput(app.id, fields, had.length + i, pictures), sample: true }, BOUTIQUE_MENU, now);
    vendors.set(b.key, made.id);
  }
  // Each piece sold by its boutique (the samples carry no SKU: found by their name).
  const products = (await store.listCatalogProducts(app.id)).filter((p) => p.sample);
  const bySku = new Map<string, number>();
  for (const seed of CLOTHES_PRODUCTS) {
    const product = products.find((p) => p.name === seed.name);
    if (!product) continue;
    bySku.set(seed.sku, product.id);
    await store.updateCatalogProduct(app.id, product.id, { vendorId: vendors.get(maaradBoutiqueOf(seed.sub).key)! }, now);
  }
  const ids = MAARAD_FLASH_SALE.skus.map((sku) => bySku.get(sku)).filter((id): id is number => id !== undefined);
  if (ids.length) {
    const sale = await store.createFlashSale({
      appId: app.id,
      title: MAARAD_FLASH_SALE.title,
      titles: { ...MAARAD_FLASH_SALE.titles },
      productIds: ids,
      categoryId: null,
      discount: { kind: "percent", percent: MAARAD_FLASH_SALE.percent },
      startsAt: now,
      endsAt: new Date(now.getTime() + MAARAD_FLASH_SALE.hours * 3_600_000),
      limit: MAARAD_FLASH_SALE.limit,
      platformCode: null,
      active: true,
      createdAt: now,
      updatedAt: now,
    });
    await store.updateFlashSale(app.id, sale.id, { sold: MAARAD_FLASH_SALE.sold, updatedAt: now });
  }
  if (!(await store.getCatalogCouponByCode(app.id, MAARAD_COUPON.code))) {
    const currency = catalogSettings(app).currency;
    await store.createCatalogCoupon({ appId: app.id, code: MAARAD_COUPON.code, kind: "percent", value: MAARAD_COUPON.percent, minOrderCents: samplePrice(MAARAD_COUPON.minOrderCents, CLOTHES_CURRENCY, currency), endsAt: null, maxUses: null, active: true, createdAt: now, startsAt: null, public: true });
  }
  return true;
}

const logos = new Map<string, Buffer>();

/** A boutique's wordmark (public/maarad/boutique-<key>.png) saved as the app's asset, once. */
export async function saveMaaradLogo(deps: PictureDeps, owner: { clientId: string; appId?: string }, key: string, kind: AssetKind): Promise<string> {
  const data = logos.get(key) ?? (await readPublicFile(`maarad/boutique-${key}.png`));
  logos.set(key, data);
  const id = idFrom(JSON.stringify({ v: 1, ...owner, maarad: key, sha: sha256Hex(data.toString("base64")) }));
  if (await deps.store.getAsset(id)) return id;
  const blobKey = `assets/${owner.clientId}/${id}.png`;
  await deps.putBlob(blobKey, data, "image/png");
  await deps.store.createAsset({ id, clientId: owner.clientId, kind, blobKey, contentType: "image/png", size: data.length, createdAt: deps.now });
  return id;
}

/**
 * What "Remove all samples" takes with the sample products of a Maarad
 * project: its sample boutiques (and their pictures), the flash sales of
 * sample pieces only, and the code while nobody used it.
 */
export async function removeMaaradSamples(store: DataStore, app: App, removedProductIds: ReadonlySet<number>): Promise<{ removed: number; assets: string[] }> {
  const assets: string[] = [];
  let removed = 0;
  for (const r of await store.listRestaurants(app.id)) {
    if (r.kind !== "boutique" || !r.sample) continue;
    // A boutique still selling a piece the owner kept stays.
    if ((await store.listCatalogProducts(app.id)).some((p) => p.vendorId === r.id)) continue;
    if (r.logoAssetId) assets.push(r.logoAssetId);
    if (r.coverAssetId) assets.push(r.coverAssetId);
    await store.deleteRestaurant(app.id, r.id);
    removed++;
  }
  for (const sale of await store.listFlashSales(app.id)) {
    if (sale.productIds.length && sale.productIds.every((id) => removedProductIds.has(id))) await store.deleteFlashSale(app.id, sale.id);
  }
  if (isMaarad(app)) {
    const coupon = await store.getCatalogCouponByCode(app.id, MAARAD_COUPON.code);
    if (coupon && coupon.usedCount === 0) await store.deleteCatalogCoupon(app.id, coupon.id);
  }
  return { removed, assets };
}
