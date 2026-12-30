import { sha256Hex } from "../crypto/tokens";
import { catalogSettings } from "../catalog/settings";
import type { DataStore } from "../data/store";
import type { App, AssetKind } from "../data/types";
import { idFrom, type PictureDeps } from "../demo/picture-assets";
import { readPublicFile } from "../demo/public-file";
import { STORE_LOOK_IDS } from "../studio/store-looks";
import type { SampleLang } from "./content";
import { samplePrice } from "./money";

/**
 * 311 The store looks' samples (lib/studio/store-looks.ts): their scenes
 * draw a garment cut out of its background and change its colour, so a
 * project started from one gets five such pieces (public/looks-photos): the
 * ribbed polo in eight colours, each with its photo and swatch, and four
 * more, every one with its sizes and the weight each size is for. All
 * marked `sample`, so "Remove all samples" takes them away.
 */

type Texts = Record<SampleLang, string>;

/** The pieces' prices are in this currency (lib/samples/money.ts turns them into the app's). */
export const LOOK_CURRENCY = "EGP";
export const LOOK_SIZES = ["S", "M", "L", "XL", "2XL", "3XL"] as const;
/** The weight each size is for, in kg. */
export const LOOK_SIZE_WEIGHTS: Record<(typeof LOOK_SIZES)[number], [number, number]> = { S: [58, 66], M: [66, 75], L: [75, 85], XL: [85, 95], "2XL": [95, 105], "3XL": [105, 115] };
const SIZE: Texts = { en: "Size", ar: "المقاس", tr: "Beden" };
const COLOUR: Texts = { en: "Colour", ar: "اللون", tr: "Renk" };

export interface LookColour {
  key: string;
  hex: string;
  name: Texts;
}

export const LOOK_COLOURS: readonly LookColour[] = [
  { key: "burgundy", hex: "#5B1622", name: { en: "Burgundy", ar: "نبيتي", tr: "Bordo" } },
  { key: "forest", hex: "#1C4032", name: { en: "Forest", ar: "أخضر", tr: "Yeşil" } },
  { key: "navy", hex: "#1C2747", name: { en: "Navy", ar: "كحلي", tr: "Lacivert" } },
  { key: "black", hex: "#17171A", name: { en: "Black", ar: "أسود", tr: "Siyah" } },
  { key: "sand", hex: "#C4A986", name: { en: "Sand", ar: "رملي", tr: "Kum" } },
  { key: "camel", hex: "#A9743A", name: { en: "Camel", ar: "جملي", tr: "Deve tüyü" } },
  { key: "espresso", hex: "#3B281E", name: { en: "Espresso", ar: "إسبريسو", tr: "Espresso" } },
  { key: "white", hex: "#F2F0EC", name: { en: "White", ar: "أبيض", tr: "Beyaz" } },
];

export interface LookPieceSeed {
  /** Its photos are public/looks-photos/<garment>-<colour>.webp, one for each colour. */
  garment: string;
  colours: readonly string[];
  name: Texts;
  category: Texts;
  description: Texts;
  priceCents: number;
  salePriceCents: number | null;
}

/** The first is the one the looks' scenes open with. */
export const LOOK_PIECES: readonly LookPieceSeed[] = [
  {
    garment: "polo",
    colours: LOOK_COLOURS.map((c) => c.key),
    name: { en: "Ribbed polo", ar: "بولو مضلّع", tr: "Fitilli polo" },
    category: { en: "Polos", ar: "بولو", tr: "Polo" },
    description: { en: "Ribbed knit cotton with an open collar.", ar: "قطن محبوك مضلّع بياقة مفتوحة.", tr: "Açık yakalı, fitilli örme pamuk." },
    priceCents: 890_00,
    salePriceCents: null,
  },
  {
    garment: "tee",
    colours: ["white"],
    name: { en: "Heavy T-shirt", ar: "تيشيرت ثقيل", tr: "Kalın tişört" },
    category: { en: "T-shirts", ar: "تيشيرتات", tr: "Tişörtler" },
    description: { en: "Thick cotton that keeps its shape.", ar: "قطن سميك يحافظ على شكله.", tr: "Formunu koruyan kalın pamuk." },
    priceCents: 520_00,
    salePriceCents: null,
  },
  {
    garment: "longsleeve",
    colours: ["forest"],
    name: { en: "Long-sleeve polo", ar: "بولو بكم طويل", tr: "Uzun kollu polo" },
    category: { en: "Long sleeves", ar: "كم طويل", tr: "Uzun kollu" },
    description: { en: "The ribbed polo with long sleeves for cooler evenings.", ar: "البولو المضلّع بكم طويل لليالي الأبرد.", tr: "Serin akşamlar için uzun kollu fitilli polo." },
    priceCents: 1050_00,
    salePriceCents: null,
  },
  {
    garment: "trousers",
    colours: ["sand"],
    name: { en: "Straight trousers", ar: "بنطلون مستقيم", tr: "Düz pantolon" },
    category: { en: "Trousers", ar: "بناطيل", tr: "Pantolonlar" },
    description: { en: "A straight leg with a clean front.", ar: "قصّة مستقيمة بواجهة ناعمة.", tr: "Sade ön yüzlü düz paça." },
    priceCents: 980_00,
    salePriceCents: null,
  },
  {
    garment: "overshirt",
    colours: ["camel"],
    name: { en: "Overshirt", ar: "أوفرشيرت", tr: "Gömlek ceket" },
    category: { en: "Overshirts", ar: "أوفرشيرت", tr: "Gömlek ceketler" },
    description: { en: "Worn open over a T-shirt or closed on its own.", ar: "يُلبس مفتوحًا فوق التيشيرت أو مغلقًا وحده.", tr: "Tişört üzerine açık ya da tek başına kapalı giyilir." },
    priceCents: 1490_00,
    salePriceCents: 1266_00,
  },
];

/** Whether the app started from one of the store looks. */
export function isStoreLook(app: Pick<App, "design">): boolean {
  return (STORE_LOOK_IDS as readonly (string | null | undefined)[]).includes(app.design);
}

/** A piece's sizes and colours, as the catalogue keeps them, and what its page tells of each. */
export function lookPieceChoices(piece: LookPieceSeed, lang: SampleLang) {
  const colours = piece.colours.map((key) => LOOK_COLOURS.find((c) => c.key === key)!);
  const names = colours.map((c) => c.name[lang]);
  return {
    variants: {
      attributes: [
        { name: SIZE[lang], values: [...LOOK_SIZES] },
        { name: COLOUR[lang], values: names },
      ],
      items: names.flatMap((colour, c) => LOOK_SIZES.map((size, s) => ({ id: c * 10 + s + 1, values: [size, colour], priceCents: null, salePriceCents: null, stock: 12, sku: null, active: true }))),
    },
    details: {
      swatches: Object.fromEntries(colours.map((c) => [c.name[lang], c.hex])),
      valuePhotos: Object.fromEntries(names.map((n, i) => [n, i + 1])),
      sizeWeights: Object.fromEntries(LOOK_SIZES.map((s): [string, [number, number]] => [s, [...LOOK_SIZE_WEIGHTS[s]]])),
    },
  };
}

export interface LookSampleDeps {
  store: DataStore;
  now: Date;
  lang: SampleLang;
  /** One of public/looks-photos (`polo-navy`) as the app's asset. */
  photo: (name: string) => Promise<string>;
}

/** Makes the looks' pieces in an app whose products list is empty; returns whether any was made. */
export async function makeLookSamples(deps: LookSampleDeps, app: App): Promise<boolean> {
  const { store, now, lang } = deps;
  if ((await store.listCatalogProducts(app.id)).length) return false;
  const currency = catalogSettings(app).currency;
  const money = (cents: number) => samplePrice(cents, LOOK_CURRENCY, currency);
  const existing = await store.listCatalogCategories(app.id);
  const categoryIds: number[] = [];
  for (const piece of LOOK_PIECES) {
    const name = piece.category[lang];
    categoryIds.push(existing.find((c) => c.name === name)?.id ?? (await store.createCatalogCategory({ appId: app.id, name, now, sample: true })).id);
  }
  // Created last to first, so the newest-first lists show them in order.
  for (const [i, piece] of [...LOOK_PIECES.entries()].reverse()) {
    const priceCents = money(piece.priceCents);
    const sale = piece.salePriceCents === null ? null : money(piece.salePriceCents);
    const imageAssetIds: string[] = [];
    for (const colour of piece.colours) imageAssetIds.push(await deps.photo(`${piece.garment}-${colour}`));
    await store.createCatalogProduct(
      {
        appId: app.id,
        name: piece.name[lang],
        description: piece.description[lang],
        priceCents,
        salePriceCents: sale !== null && sale < priceCents ? sale : null,
        categoryIds: [categoryIds[i]!],
        imageAssetIds,
        stock: null,
        digital: false,
        featured: true,
        active: true,
        sku: null,
        optionGroups: null,
        ...lookPieceChoices(piece, lang),
        sample: true,
      },
      new Date(now.getTime() - i * 60_000),
    );
  }
  return true;
}

const files = new Map<string, Buffer>();

/** One of the looks' garments (public/looks-photos/<name>.webp, cut out of its background) saved as the app's asset, once. */
export async function saveLookPhoto(deps: PictureDeps, owner: { clientId: string; appId?: string }, name: string, kind: AssetKind): Promise<string> {
  const data = files.get(name) ?? (await readPublicFile(`looks-photos/${name}.webp`));
  files.set(name, data);
  const id = idFrom(JSON.stringify({ v: 1, ...owner, look: name, sha: sha256Hex(data.toString("base64")) }));
  if (await deps.store.getAsset(id)) return id;
  const blobKey = `assets/${owner.clientId}/${id}.webp`;
  await deps.putBlob(blobKey, data, "image/webp");
  await deps.store.createAsset({ id, clientId: owner.clientId, kind, blobKey, contentType: "image/webp", size: data.length, createdAt: deps.now });
  return id;
}
