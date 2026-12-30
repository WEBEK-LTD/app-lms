import { sha256Hex } from "../crypto/tokens";
import type { App, AssetKind } from "../data/types";
import { idFrom, savePicture, type PictureDeps } from "../demo/picture-assets";
import { readPublicFile } from "../demo/public-file";
import type { SampleLang } from "../samples/content";
import { samplePrice } from "../samples/money";
import { startingSettings } from "./settings";
import type { RealtyStore } from "./store";
import type { RealtyModel, RealtyModelData, RealtyPlan, RealtyProjectData, RealtyPurpose, RealtyUnit } from "./types";
import { EMPTY_UNIT, planUnits, type NewUnit } from "./units";

/**
 * 310 The real estate company's samples: a tower whose storeys are tapped, a
 * few villas and three properties by themselves, each marked `sample`, so a
 * new project's app opens on something. The pictures and the rooms seen all
 * around were made for Yallapp (public/realty-photos, CREDITS.md). Prices are
 * written in Saudi riyals and moved to the office's currency, as the other
 * samples are; the places and the projects are made up.
 */

type Tri = Record<SampleLang, string>;
const t3 = (en: string, ar: string, tr: string): Tri => ({ en, ar, tr });

export const REALTY_PHOTOS = ["tower", "compound", "storeys", "living", "sitting", "hall", "dining", "dining-wide", "kitchen", "bedroom", "guest-room", "bath", "balcony", "villa", "villa-front", "plan", "360-living", "360-dining", "360-kitchen", "360-bedroom", "360-guest-room"] as const;
export type RealtyPhoto = (typeof REALTY_PHOTOS)[number];

export interface SampleRoom {
  name: Tri;
  photo: RealtyPhoto;
}
const LIVING: SampleRoom = { name: t3("Living room", "غرفة المعيشة", "Salon"), photo: "360-living" };
const DINING: SampleRoom = { name: t3("Dining", "السفرة", "Yemek alanı"), photo: "360-dining" };
const KITCHEN: SampleRoom = { name: t3("Kitchen", "المطبخ", "Mutfak"), photo: "360-kitchen" };
const BEDROOM: SampleRoom = { name: t3("Main bedroom", "غرفة النوم الرئيسية", "Ana yatak odası"), photo: "360-bedroom" };
const GUEST: SampleRoom = { name: t3("Second bedroom", "غرفة النوم الثانية", "İkinci yatak odası"), photo: "360-guest-room" };

interface SampleModel {
  name: string;
  data: Pick<RealtyModelData, "area" | "bedrooms" | "bathrooms">;
  description: Tri;
  photos: RealtyPhoto[];
  plan: RealtyPhoto | null;
  rooms: SampleRoom[];
}

export interface SampleProject {
  name: Tri;
  city: Tri;
  address: Tri;
  description: Tri;
  features: Tri[];
  photos: RealtyPhoto[];
  picture: { photo: RealtyPhoto; bands: NonNullable<RealtyProjectData["bands"]> } | null;
  /** Months from now it is handed over; null: ready. */
  handoverIn: number | null;
  plan: RealtyPlan;
  /** A metre's price in riyals (whole), and what a storey adds. */
  perMetre: number;
  floorPercent: number;
  buildings: { name: Tri; floors: number }[];
  models: SampleModel[];
  /** What is on each storey, by its model's place. */
  slots: number[];
  /** Homes no longer free: put aside, never someone's, so no client is made up. */
  held: string[];
}

const CITY = t3("New Cairo", "القاهرة الجديدة", "Yeni Kahire");

export const REALTY_SAMPLE_PROJECTS: readonly SampleProject[] = [
  {
    name: t3("Rawda Tower", "برج الروضة", "Ravza Kule"),
    city: CITY,
    address: t3("Garden Street, in front of the park", "شارع الحديقة، أمام المتنزّه", "Bahçe Caddesi, parkın karşısı"),
    description: t3(
      "Eleven storeys over a garden and a pool, with terraces all around every home and daylight from four sides. Two homes a storey, and nobody above your ceiling but the sky on the last.",
      "أحد عشر دوراً تطل على حديقة ومسبح، وشرفات تحيط بكل بيت، وضوء النهار يدخل من الجهات الأربع. بيتان فقط في كل دور.",
      "Bahçeye ve havuza bakan on bir kat; her evi çevreleyen teraslar ve dört yandan gün ışığı. Her katta yalnızca iki ev.",
    ),
    features: [t3("Pool", "مسبح", "Havuz"), t3("Garden", "حديقة", "Bahçe"), t3("Underground parking", "موقف سيارات تحت الأرض", "Kapalı otopark"), t3("Security day and night", "حراسة ليلاً ونهاراً", "7/24 güvenlik"), t3("Gym", "صالة رياضية", "Spor salonu")],
    photos: ["tower", "compound", "balcony"],
    picture: { photo: "storeys", bands: { top: 19.2, bottom: 73.6, left: 20, right: 78 } },
    handoverIn: 14,
    plan: { downPercent: 10, years: 8, every: 3 },
    perMetre: 8_500,
    floorPercent: 1.5,
    buildings: [{ name: t3("Rawda Tower", "برج الروضة", "Ravza Kule"), floors: 11 }],
    models: [
      {
        name: "A",
        data: { area: 215, bedrooms: 3, bathrooms: 3 },
        description: t3("Three bedrooms around one long room of glass, with the kitchen to its side.", "ثلاث غرف نوم حول صالة واحدة طويلة واجهتها زجاج، والمطبخ إلى جانبها.", "Boydan boya camlı tek bir salonun çevresinde üç yatak odası, yanında mutfak."),
        photos: ["living", "dining", "kitchen", "bedroom", "bath"],
        plan: "plan",
        rooms: [LIVING, DINING, KITCHEN, BEDROOM, GUEST],
      },
      {
        name: "B",
        data: { area: 148, bedrooms: 2, bathrooms: 2 },
        description: t3("Two bedrooms and an open living room, for a small family.", "غرفتا نوم وصالة مفتوحة، تناسب الأسرة الصغيرة.", "Küçük bir aile için iki yatak odası ve açık salon."),
        photos: ["sitting", "dining-wide", "guest-room"],
        plan: null,
        rooms: [LIVING, GUEST],
      },
    ],
    slots: [0, 1],
    held: ["1102", "902", "801", "501", "402", "301"],
  },
  {
    name: t3("Waha Villas", "فلل الواحة", "Vaha Villaları"),
    city: t3("Sheikh Zayed", "الشيخ زايد", "Şeyh Zayid"),
    address: t3("The west gate", "البوابة الغربية", "Batı kapısı"),
    description: t3("Six villas among old palms, each with its own pool and garden, ready to move in.", "ست فلل بين نخيل قديم، لكل منها مسبح وحديقة، جاهزة للسكن.", "Yaşlı palmiyeler arasında altı villa; her birinin kendi havuzu ve bahçesi var, taşınmaya hazır."),
    features: [t3("Private pool", "مسبح خاص", "Özel havuz"), t3("Garden", "حديقة", "Bahçe"), t3("Two parking spaces", "موقفان للسيارات", "İki araçlık otopark"), t3("Guest room", "غرفة ضيوف", "Misafir odası")],
    photos: ["villa", "villa-front"],
    picture: null,
    handoverIn: null,
    plan: { downPercent: 20, years: 5, every: 3 },
    perMetre: 11_000,
    floorPercent: 0,
    buildings: ["1", "2", "3", "4", "5", "6"].map((n) => ({ name: t3(`Villa ${n}`, `فيلا ${n}`, `Villa ${n}`), floors: 1 })),
    models: [
      {
        name: "V",
        data: { area: 380, bedrooms: 5, bathrooms: 5 },
        description: t3("Five bedrooms on two floors, the living room open to the pool.", "خمس غرف نوم في دورين، والصالة مفتوحة على المسبح.", "İki katta beş yatak odası, salon havuza açılıyor."),
        photos: ["villa", "villa-front", "hall", "bedroom"],
        plan: null,
        rooms: [LIVING, DINING, KITCHEN, BEDROOM],
      },
    ],
    slots: [0],
    held: ["V2", "V5"],
  },
];

export interface SampleProperty {
  code: string;
  title: Tri;
  type: Tri;
  city: Tri;
  address: Tri;
  description: Tri;
  features: Tri[];
  purpose: RealtyPurpose;
  /** In riyals (whole); a rent's by the month. */
  price: number;
  area: number;
  bedrooms: number;
  bathrooms: number;
  floor: number | null;
  photos: RealtyPhoto[];
  rooms: SampleRoom[];
}

const FLAT = t3("Apartment", "شقة", "Daire");
const FURNISHED = t3("Furnished", "مفروشة", "Eşyalı");
const LIFT = t3("Lift", "مصعد", "Asansör");

export const REALTY_SAMPLE_PROPERTIES: readonly SampleProperty[] = [
  {
    code: "R-101",
    title: t3("A bright apartment by the park", "شقة مضيئة بجوار المتنزّه", "Park yanında aydınlık daire"),
    type: FLAT,
    city: CITY,
    address: t3("Fifth district", "الحي الخامس", "Beşinci bölge"),
    description: t3("Lived in for two years, kept like new, with the afternoon sun in the living room.", "سُكنت عامين فقط وحالتها كالجديدة، وشمس العصر تملأ صالتها.", "Yalnızca iki yıl oturuldu, yeni gibi; öğleden sonra güneşi salonda."),
    features: [LIFT, t3("Balcony", "شرفة", "Balkon"), t3("Fitted kitchen", "مطبخ مجهّز", "Ankastre mutfak")],
    purpose: "sale",
    price: 1_150_000,
    area: 160,
    bedrooms: 3,
    bathrooms: 2,
    floor: 4,
    photos: ["hall", "kitchen", "guest-room"],
    rooms: [],
  },
  {
    code: "R-102",
    title: t3("A furnished home for rent", "بيت مفروش للإيجار", "Kiralık eşyalı ev"),
    type: FLAT,
    city: t3("Maadi", "المعادي", "Maadi"),
    address: t3("Near the river walk", "قرب ممشى النيل", "Nehir yürüyüş yoluna yakın"),
    description: t3("Everything is there: come with your bag. A year at least.", "كل شيء جاهز: تعال بحقيبتك فقط. سنة على الأقل.", "Her şey hazır: yalnızca valizinle gel. En az bir yıl."),
    features: [FURNISHED, LIFT, t3("Internet", "إنترنت", "İnternet")],
    purpose: "rent",
    price: 7_500,
    area: 130,
    bedrooms: 2,
    bathrooms: 2,
    floor: 6,
    photos: ["dining-wide", "bedroom", "bath"],
    rooms: [DINING, BEDROOM],
  },
  {
    code: "R-103",
    title: t3("A home with a terrace over the garden", "بيت بتراس على الحديقة", "Bahçeye bakan teraslı ev"),
    type: t3("Penthouse", "بنتهاوس", "Çatı dubleks"),
    city: t3("Sheikh Zayed", "الشيخ زايد", "Şeyh Zayid"),
    address: t3("Lake district", "حي البحيرة", "Göl bölgesi"),
    description: t3("The whole last storey, with a terrace as long as the home.", "الدور الأخير كاملاً، بتراس بطول البيت.", "Evin boyunca uzanan terasıyla son katın tamamı."),
    features: [t3("Terrace", "تراس", "Teras"), LIFT, t3("Two parking spaces", "موقفان للسيارات", "İki araçlık otopark")],
    purpose: "sale",
    price: 2_900_000,
    area: 260,
    bedrooms: 4,
    bathrooms: 3,
    floor: 9,
    photos: ["balcony", "sitting", "dining"],
    rooms: [LIVING],
  },
];

/** The files read once per process. */
const files = new Map<RealtyPhoto, Buffer>();

/** One of the pictures as the app's own (once, whatever asks for it again). */
export async function saveRealtyPhoto(deps: PictureDeps, owner: { clientId: string; appId?: string }, name: RealtyPhoto, kind: AssetKind): Promise<string> {
  const data = files.get(name) ?? (await readPublicFile(`realty-photos/${name}.jpg`).catch(() => null));
  if (!data) return savePicture(deps, owner, "banner-travel", "home", kind);
  files.set(name, data);
  const id = idFrom(JSON.stringify({ v: 1, ...owner, realty: name, sha: sha256Hex(data.toString("base64")) }));
  if (await deps.store.getAsset(id)) return id;
  const blobKey = `assets/${owner.clientId}/${id}.jpg`;
  await deps.putBlob(blobKey, data, "image/jpeg");
  await deps.store.createAsset({ id, clientId: owner.clientId, kind, blobKey, contentType: "image/jpeg", size: data.length, createdAt: deps.now });
  return id;
}

/** "2028-06", `months` from now. */
function monthIn(now: Date, months: number): string {
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + months, 1)).toISOString().slice(0, 7);
}

export interface SampleOptions {
  realty: RealtyStore;
  app: Pick<App, "id" | "catalogSettings">;
  now: Date;
  lang: SampleLang;
  /** False for the demo, whose content it is. */
  sample: boolean;
  photo: (name: RealtyPhoto) => Promise<string>;
}

/**
 * The sample projects and properties in the app's main language and the
 * office's currency. None when the office has any already. Returns how many
 * projects and properties were made.
 */
export async function makeRealtySamples({ realty, app, now, lang, sample, photo }: SampleOptions): Promise<number> {
  if ((await realty.listProjects(app.id)).length || (await realty.listUnits({ appId: app.id, projectId: null })).length) return 0;
  const { currency } = (await realty.getSettings(app.id)) ?? startingSettings(app, "UTC");
  const money = (sar: number) => samplePrice(sar * 100, "SAR", currency);
  const photos = async (names: readonly RealtyPhoto[]) => {
    const out: string[] = [];
    for (const name of names) out.push(await photo(name));
    return out;
  };
  const rooms = async (list: readonly SampleRoom[]) => {
    const out = [];
    for (const r of list) out.push({ name: r.name[lang], picture: await photo(r.photo) });
    return out;
  };
  let made = 0;
  // The last first: the newest is shown first.
  for (const [i, p] of [...REALTY_SAMPLE_PROJECTS.entries()].reverse()) {
    const perMetreCents = money(p.perMetre);
    const project = await realty.createProject(
      {
        appId: app.id,
        name: p.name[lang],
        status: "published",
        position: i,
        sample,
        city: p.city[lang],
        address: p.address[lang],
        lat: null,
        lng: null,
        handover: p.handoverIn === null ? null : monthIn(now, p.handoverIn),
        description: p.description[lang],
        features: p.features.map((f) => f[lang]),
        photos: await photos(p.photos),
        video: null,
        plan: p.plan,
        view: p.picture ? "picture" : "photos",
        picture: p.picture ? await photo(p.picture.photo) : null,
        bands: p.picture?.bands ?? null,
        price: { perMetreCents, floorPercent: p.floorPercent },
      },
      new Date(now.getTime() - i * 60_000),
    );
    const models: RealtyModel[] = [];
    for (const [position, m] of p.models.entries()) {
      models.push(await realty.createModel({ appId: app.id, projectId: project.id, name: m.name, position, ...m.data, description: m.description[lang], photos: await photos(m.photos), floorPlan: m.plan ? await photo(m.plan) : null, rooms: await rooms(m.rooms) }));
    }
    const plan = planUnits({ buildings: p.buildings.map((b) => ({ name: b.name[lang], floors: b.floors })), slots: p.slots.map((s) => models[s]!), firstFloor: 1, perMetreCents, floorPercent: p.floorPercent, purpose: "sale" })!;
    // A villa is its building: its number is the villa's, and it stands on no storey.
    const villas = p.buildings.length > 1 && p.buildings.every((b) => b.floors === 1);
    const units: NewUnit[] = plan.units.map((u) => {
      const code = villas ? `V${u.building! + 1}` : u.code;
      return { ...u, code, floor: villas ? null : u.floor, sample, status: p.held.includes(code) ? "held" : "available" };
    });
    await realty.replaceUnits(app.id, project.id, plan.buildings, units, now);
    made += 1;
  }
  for (const [i, p] of [...REALTY_SAMPLE_PROPERTIES.entries()].reverse()) {
    const unit: Omit<RealtyUnit, "id" | "createdAt" | "updatedAt"> = {
      ...EMPTY_UNIT,
      appId: app.id,
      projectId: null,
      buildingId: null,
      modelId: null,
      code: p.code,
      floor: p.floor,
      purpose: p.purpose,
      status: "available",
      priceCents: money(p.price),
      leadId: null,
      active: true,
      position: i,
      sample,
      area: p.area,
      bedrooms: p.bedrooms,
      bathrooms: p.bathrooms,
      title: p.title[lang],
      type: p.type[lang],
      city: p.city[lang],
      address: p.address[lang],
      description: p.description[lang],
      features: p.features.map((f) => f[lang]),
      photos: await photos(p.photos),
      rooms: await rooms(p.rooms),
    };
    if (await realty.createUnit(unit, new Date(now.getTime() - i * 60_000))) made += 1;
  }
  return made;
}
