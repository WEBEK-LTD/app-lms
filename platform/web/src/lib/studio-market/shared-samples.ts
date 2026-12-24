import type { Pickable, PickableEntry } from "../hosted/pages/pickable";
import { formatCents } from "../catalog/money";
import type { CatalogCurrency } from "../data/types";
import { DESIGN_ART } from "../demo/design-art";
import type { PictureName } from "../demo/pictures";
import { innerScreenName } from "../pages/inner-screens";
import { SAMPLE_ARTICLES, SAMPLE_CAMPAIGNS, SAMPLE_COURSES, SAMPLE_EVENTS, SAMPLE_LISTINGS, SAMPLE_MENU, SAMPLE_SERVICES, SAMPLE_TEACHERS, type SampleLang, type Tri } from "../samples/content";
import { specLabel, type SpecKey } from "../selling/specs";
import { appWords } from "../studio/app-words";
import { sampleEntries } from "../studio/sample-entries";
import { demoContent } from "./demo-contents";
import type { PhoneContent, PhoneEntry } from "./phone-contents";

/**
 * 295.9 What the lists and screens of a designer's template show in the
 * market's phones, whose content nobody has: the samples Studio's canvas
 * shows for its kind (lib/studio/sample-entries.ts), and what that has none
 * for: a small shop that could be any (a shirt, a bag, a phone), and the
 * other kinds' samples (lib/samples/content.ts). Travel's are Safra's
 * hotels and flights, made up as every demo's content is.
 */

const picture = (name: PictureName | null | undefined): string | null => (name && DESIGN_ART[`art-${name}.png`] ? `/design-pictures/art-${name}.png` : null);
const drawn = (file: string) => `/design-pictures/art-item-${file}.png`;
const t3 = (en: string, ar: string, tr: string): Tri => ({ en, ar, tr });

/** The parts of a school's screen, as its app names them. */
export const SCHOOL_PARTS = [
  ["school_timetable", "schedule"],
  ["school_homework", "assignment"],
  ["school_grades", "workspace_premium"],
  ["school_attendance", "fact_check"],
  ["school_exams", "quiz"],
  ["school_fees", "payments"],
] as const;

export function schoolParts(lang: SampleLang): PhoneEntry[] {
  return SCHOOL_PARTS.map(([id, icon], i) => ({ id: `part-${i + 1}`, title: innerScreenName(id, lang)!, icon }));
}

// ——— The shop ———

const SHOP: { name: Tri; picture: string; cents: number; off?: number; specs?: Partial<Record<SpecKey, string>> }[] = [
  { name: t3("Cotton shirt", "قميص قطني", "Pamuklu gömlek"), picture: "shirt", cents: 1_100_00, off: 20 },
  { name: t3("Leather bag", "حقيبة جلدية", "Deri çanta"), picture: "bag", cents: 2_400_00 },
  { name: t3("Wireless headphones", "سماعات لاسلكية", "Kablosuz kulaklık"), picture: "headphones", cents: 2_250_00, off: 20 },
  { name: t3("Everyday shoes", "حذاء لكل يوم", "Günlük ayakkabı"), picture: "shoes", cents: 1_850_00 },
  { name: t3("Summer dress", "فستان صيفي", "Yazlık elbise"), picture: "dress", cents: 1_500_00, off: 20 },
  { name: t3("Classic watch", "ساعة كلاسيكية", "Klasik saat"), picture: "watch", cents: 3_400_00 },
  { name: t3("Phone, 256 GB", "هاتف بسعة 256 GB", "Telefon, 256 GB"), picture: "phone", cents: 21_900_00, specs: { screen: "6.3″ OLED", ram: "8 GB", storage: "256 GB", battery: "4,800 mAh" } },
  { name: t3("Laptop, 14 inch", "حاسوب محمول 14 بوصة", "Dizüstü bilgisayar, 14 inç"), picture: "laptop", cents: 36_500_00, specs: { screen: "14″ IPS", ram: "16 GB", storage: "512 GB", battery: "60 Wh" } },
];

/** Its main categories, each with those inside it and a picture. */
const CATEGORIES: { name: Tri; picture: string; holds: Tri[] }[] = [
  { name: t3("Clothes", "الملابس", "Giyim"), picture: "dress", holds: [t3("Shirts", "قمصان", "Gömlekler"), t3("Dresses", "فساتين", "Elbiseler")] },
  { name: t3("Shoes and bags", "الأحذية والحقائب", "Ayakkabı ve çanta"), picture: "bag", holds: [t3("Shoes", "أحذية", "Ayakkabılar"), t3("Bags", "حقائب", "Çantalar")] },
  { name: t3("Electronics", "الإلكترونيات", "Elektronik"), picture: "phone", holds: [t3("Phones", "هواتف", "Telefonlar"), t3("Laptops", "حواسيب محمولة", "Dizüstü bilgisayarlar")] },
  { name: t3("Watches", "الساعات", "Saatler"), picture: "watch", holds: [] },
];

function shop(lang: SampleLang): Pick<PhoneContent, "items" | "categories" | "sales" | "coupons" | "tradeIn" | "listingFilter"> {
  const money = (cents: number) => formatCents(cents, "TRY");
  const products = SHOP.map((p, i): PhoneEntry => {
    const now = p.off ? Math.round((p.cents * (100 - p.off)) / 100) : p.cents;
    return {
      id: String(i + 1),
      title: p.name[lang],
      imageUrl: drawn(p.picture),
      price: money(now),
      ...(p.off ? { sale: { was: money(p.cents), now: money(now), percentOff: p.off } } : {}),
      ...(p.specs ? { specs: Object.entries(p.specs).map(([key, value]) => ({ key, label: specLabel({ key: key as SpecKey, label: key }, lang), value })) } : {}),
    };
  });
  return {
    items: { products },
    categories: {
      products: CATEGORIES.flatMap((c, i) => [
        { id: `c${i + 1}`, name: c.name[lang], image_url: drawn(c.picture) },
        ...c.holds.map((h, j) => ({ id: `c${i + 1}-${j + 1}`, name: h[lang], parent_id: `c${i + 1}` })),
      ]),
    },
    sales: [{ id: 1, title: appWords(lang, "")("newFlash"), percentOff: 20, remaining: null, total: null, productIds: SHOP.flatMap((p, i) => (p.off ? [i + 1] : [])) }],
    coupons: [{ code: "WELCOME10", percentOff: 10, amountOff: null }],
    listingFilter: { name: appWords(lang, "")("pSize"), values: ["S", "M", "L", "XL"].map((label) => ({ label, swatch: null })) },
    tradeIn: { models: [{ name: SHOP[6]!.name[lang], storages: [{ label: "256 GB", cents: 9_500_00 }] }], grades: { like_new: 100, good: 85, fair: 65, broken: 25 } },
  };
}

// ——— The other kinds ———

const entries = <T>(list: readonly T[], entry: (of: T) => Omit<PickableEntry, "id" | "sale">): PhoneEntry[] => list.map((of, i) => ({ id: `sample-${i + 1}`, ...entry(of) }));
const money = (cents: number, currency: string) => formatCents(cents, currency as CatalogCurrency);

export async function sharedSamples(lang: SampleLang, now: Date): Promise<PhoneContent> {
  const canvas = (sampleEntries(now)[lang] ?? {}) as Pickable["items"] as PhoneContent["items"];
  const { items, categories, ...sold } = shop(lang);
  const travel = await demoContent("travel", lang);
  return {
    items: {
      ...canvas,
      ...items,
      services: entries(SAMPLE_SERVICES.services, (s) => ({ title: s.name[lang], subtitle: SAMPLE_SERVICES.categories[s.category]?.[lang] ?? null, imageUrl: picture(s.picture), price: money(s.priceCents, SAMPLE_SERVICES.currency) })),
      listings: entries(SAMPLE_LISTINGS.listings, (l) => ({ title: l.title[lang], subtitle: `${l.district[lang]} · ${l.city[lang]}`, imageUrl: picture(l.pictures[0]) })),
      articles: entries(SAMPLE_ARTICLES.articles, (a) => ({ title: a.title[lang], subtitle: a.excerpt[lang], imageUrl: picture(a.picture), badge: SAMPLE_ARTICLES.categories[a.category]?.[lang] ?? null })),
      events: entries(SAMPLE_EVENTS.events, (e) => ({ title: e.title[lang], subtitle: e.venue?.name[lang] ?? null, imageUrl: picture(e.picture), badge: new Date(now.getTime() + e.daysAhead * 86_400_000).toISOString().slice(0, 10) })),
      campaigns: entries(SAMPLE_CAMPAIGNS.campaigns, (c) => ({ title: c.title[lang], subtitle: c.summary[lang], imageUrl: picture(c.pictures[0]) })),
      ...(travel?.items.hotels ? { hotels: travel.items.hotels } : {}),
    },
    categories: { ...categories, courses: Object.values(SAMPLE_COURSES.categories).map((name, i) => ({ id: `t${i + 1}`, name: name[lang] })) },
    ...sold,
    rows: {
      dishes: entries(SAMPLE_MENU.products, (d) => ({ title: d.name[lang], imageUrl: picture(d.picture), price: money(d.priceCents, SAMPLE_MENU.currency) })),
      teachers: entries(SAMPLE_TEACHERS, (t) => ({ title: t.name[lang], subtitle: t.subjects[lang].join(" · "), imageUrl: picture(t.picture) })),
      parts: schoolParts(lang),
      ...(travel?.rows?.rooms ? { rooms: travel.rows.rooms } : {}),
      ...(travel?.rows?.flights ? { flights: travel.rows.flights } : {}),
    },
  };
}
