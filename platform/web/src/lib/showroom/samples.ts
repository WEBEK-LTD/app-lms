import { sha256Hex } from "../crypto/tokens";
import type { App, AssetKind, ShowroomInspection, ShowroomSettings, ShowroomVehicleInput } from "../data/types";
import type { DataStore } from "../data/store";
import { idFrom, savePicture, type PictureDeps } from "../demo/picture-assets";
import { readPublicFile } from "../demo/public-file";
import type { SampleLang } from "../samples/content";
import { samplePrice } from "../samples/money";
import type { ShowroomPhoto } from "../studio/showroom-templates";
import { showroomSettingsOf } from "./settings";

/**
 * 260 B The car showroom's sample cars: eleven believable cars, new and used
 * for sale and two for rent, with their specs, photos (public/showroom-
 * photos, CC0 1.0, credited in its CREDITS.md and CREDITS.json), prices
 * (written in Saudi riyals and moved to the showroom's currency, as the
 * other samples are), a used car's inspection and the featured one first,
 * each marked `sample`. The showroom's settings, when it has none yet, get
 * the rental examples the templates show: a 20% deposit in the app and the
 * rest at pick-up, a 1,500 refundable security deposit paid with the
 * booking and given back within 7 days, insurance and delivery, and the
 * monthly estimate on (not a finance offer). Every figure is the owner's to
 * change; the showroom and its people are fictional.
 */

type Tri = Record<SampleLang, string>;
const t3 = (en: string, ar: string, tr: string): Tri => ({ en, ar, tr });

export interface SampleCar {
  car: Omit<ShowroomVehicleInput, "appId" | "photos" | "position" | "sample" | "description" | "colour" | "features" | "inspection" | "priceCents" | "dailyCents" | "weeklyCents">;
  /** In Saudi riyals (whole). */
  price?: number;
  daily?: number;
  weekly?: number;
  photos: ShowroomPhoto[];
  colour: Tri;
  description: Tri;
  features: Tri[];
  inspection?: { score: number; parts: [Tri, number][] };
}

const BODY = t3("Body and paint", "الهيكل والطلاء", "Kaporta ve boya");
const ENGINE = t3("Engine and gearbox", "المحرك وناقل الحركة", "Motor ve şanzıman");
const INSIDE = t3("Interior", "المقصورة", "İç mekân");
const TYRES = t3("Tyres and brakes", "الإطارات والمكابح", "Lastikler ve frenler");

const base = { negotiable: false, trim: null, drive: "rwd", seats: 4, doors: 2, reference: null, vin: null, warrantyMonths: null, status: "available", featured: false, active: true } as const;

export const SHOWROOM_SAMPLE_CARS: readonly SampleCar[] = [
  {
    car: { ...base, listing: "sale", condition: "used", make: "Porsche", model: "911 Carrera 2", year: 1991, trim: "964", body: "classic", fuel: "petrol", transmission: "manual", mileageKm: 86_000, engine: "3.6L flat-six", horsepower: 250, reference: "D-1991", featured: true },
    price: 465_000,
    photos: ["porsche-964"],
    colour: t3("Guards red", "أحمر", "Kırmızı"),
    description: t3(
      "A 964 kept as it left the factory: the original engine, the service book stamped since 1991 and a recent full service.",
      "سيارة 964 محفوظة كما خرجت من المصنع: المحرك الأصلي، وسجل الصيانة مختوم منذ 1991، وصيانة كاملة حديثة.",
      "Fabrikadan çıktığı gibi korunmuş bir 964: orijinal motor, 1991'den beri damgalı servis defteri ve yakın zamanda yapılmış tam bakım.",
    ),
    features: [t3("Service book", "سجل الصيانة", "Servis defteri"), t3("Sunroof", "فتحة سقف", "Sunroof"), t3("Leather seats", "مقاعد جلدية", "Deri koltuklar")],
    inspection: { score: 92, parts: [[BODY, 90], [ENGINE, 94], [INSIDE, 91], [TYRES, 93]] },
  },
  {
    car: { ...base, listing: "sale", condition: "used", make: "Mercedes-Benz", model: "CLS 400", year: 2018, body: "sedan", fuel: "petrol", transmission: "automatic", mileageKm: 61_000, engine: "3.0L V6 turbo", horsepower: 333, seats: 5, doors: 4, reference: "D-2291", negotiable: true },
    price: 168_000,
    photos: ["mercedes-silhouette", "mercedes-interior"],
    colour: t3("Obsidian black", "أسود", "Siyah"),
    description: t3(
      "One owner, serviced at the dealer, with the night package and a camera all round.",
      "مالك واحد، وصيانة لدى الوكيل، مع باقة الإضاءة الليلية وكاميرا محيطية.",
      "Tek sahibinden, yetkili serviste bakımlı; gece paketi ve çevre kamerası var.",
    ),
    features: [t3("360° camera", "كاميرا 360°", "360° kamera"), t3("Heated seats", "مقاعد مُدفّأة", "Isıtmalı koltuklar"), t3("Apple CarPlay", "Apple CarPlay", "Apple CarPlay")],
    inspection: { score: 95, parts: [[BODY, 96], [ENGINE, 95], [INSIDE, 94], [TYRES, 92]] },
  },
  {
    car: { ...base, listing: "sale", condition: "new", make: "Chevrolet", model: "Camaro ZL1", year: 2024, body: "coupe", fuel: "petrol", transmission: "automatic", mileageKm: 0, engine: "6.2L V8 supercharged", horsepower: 650, reference: "N-0412", warrantyMonths: 36 },
    price: 335_000,
    photos: ["camaro"],
    colour: t3("Summit white", "أبيض", "Beyaz"),
    description: t3("New, with the ten-speed automatic and the maker's three-year warranty.", "جديدة، بناقل حركة أوتوماتيكي من عشر سرعات وضمان المصنع لثلاث سنوات.", "Sıfır, on vitesli otomatik şanzıman ve üç yıllık üretici garantisiyle."),
    features: [t3("Magnetic ride", "تعليق مغناطيسي", "Manyetik süspansiyon"), t3("Head-up display", "شاشة عرض أمامية", "Head-up ekran"), t3("Recaro seats", "مقاعد Recaro", "Recaro koltuklar")],
  },
  {
    car: { ...base, listing: "sale", condition: "used", make: "Porsche", model: "911 Carrera S", year: 2019, body: "coupe", fuel: "petrol", transmission: "automatic", mileageKm: 38_400, engine: "3.0L flat-six twin-turbo", horsepower: 450, reference: "D-2310", trim: "PDK" },
    price: 429_000,
    photos: ["porsche-rain"],
    colour: t3("Agate grey", "رمادي", "Gri"),
    description: t3("The PDK gearbox, the sport exhaust and the dealer's service history.", "ناقل الحركة PDK، وعادم رياضي، وسجل صيانة لدى الوكيل.", "PDK şanzıman, sportif egzoz ve yetkili servis geçmişi."),
    features: [t3("Sport Chrono", "Sport Chrono", "Sport Chrono"), t3("Sport exhaust", "عادم رياضي", "Sportif egzoz"), t3("Bose sound", "نظام صوت Bose", "Bose ses sistemi")],
  },
  {
    car: { ...base, listing: "sale", condition: "used", make: "Porsche", model: "911 Carrera Cabriolet", year: 2011, body: "convertible", fuel: "petrol", transmission: "automatic", mileageKm: 74_000, engine: "3.6L flat-six", horsepower: 345, reference: "D-2207" },
    price: 219_000,
    photos: ["porsche-yellow"],
    colour: t3("Speed yellow", "أصفر", "Sarı"),
    description: t3("A soft top in good order and new tyres all round.", "سقف قماشي بحالة جيدة وإطارات جديدة.", "Bakımlı kumaş tavan ve dört yeni lastik."),
    features: [t3("Soft top", "سقف قماشي", "Kumaş tavan"), t3("Parking sensors", "حساسات ركن", "Park sensörleri")],
  },
  {
    car: { ...base, listing: "sale", condition: "used", make: "BMW", model: "M4 Coupe", year: 2021, body: "coupe", fuel: "petrol", transmission: "automatic", mileageKm: 24_000, engine: "3.0L inline-six twin-turbo", horsepower: 503, reference: "D-2342", trim: "Competition" },
    price: 289_000,
    photos: ["bmw-m4"],
    colour: t3("Alpine white", "أبيض", "Beyaz"),
    description: t3("Competition, carbon seats, and the rest of the maker's warranty.", "فئة Competition، ومقاعد كربونية، وما تبقى من ضمان المصنع.", "Competition donanım, karbon koltuklar ve kalan üretici garantisi."),
    features: [t3("Carbon seats", "مقاعد كربونية", "Karbon koltuklar"), t3("Laser lights", "مصابيح ليزر", "Lazer farlar")],
  },
  {
    car: { ...base, listing: "sale", condition: "used", make: "Land Rover", model: "Defender 110", year: 2015, body: "suv", fuel: "diesel", transmission: "manual", drive: "awd", mileageKm: 92_000, engine: "2.2L diesel", horsepower: 122, seats: 7, doors: 5, reference: "D-2015", negotiable: true },
    price: 189_000,
    photos: ["defender"],
    colour: t3("Fuji white", "أبيض", "Beyaz"),
    description: t3("The last of the classic Defenders, with a snorkel, a roof rack and seven seats.", "من آخر سيارات ديفندر الكلاسيكية، مع أنبوب سحب هواء مرتفع وحامل سقف وسبعة مقاعد.", "Son klasik Defender'lardan; şnorkel, tavan rafı ve yedi koltukla."),
    features: [t3("Roof rack", "حامل سقف", "Tavan rafı"), t3("Snorkel", "أنبوب سحب هواء", "Şnorkel"), t3("Seven seats", "سبعة مقاعد", "Yedi koltuk")],
    inspection: { score: 88, parts: [[BODY, 84], [ENGINE, 90], [INSIDE, 86], [TYRES, 92]] },
  },
  {
    car: { ...base, listing: "sale", condition: "used", make: "Mercedes-Benz", model: "300 SL Gullwing", year: 1955, body: "classic", fuel: "petrol", transmission: "manual", mileageKm: 0, engine: "3.0L inline-six", horsepower: 215, seats: 2, reference: "C-1955" },
    price: 5_650_000,
    photos: ["gullwing", "showroom-hall"],
    colour: t3("Silver", "فضي", "Gümüş"),
    description: t3("A collector's car, shown by appointment only.", "سيارة للمقتنين، تُعرض بموعد مسبق فقط.", "Koleksiyonluk bir araç; yalnızca randevuyla gösterilir."),
    features: [t3("Matching numbers", "أرقام مطابقة", "Orijinal numaralar")],
  },
  {
    car: { ...base, listing: "sale", condition: "used", make: "Mercedes-Benz", model: "280 SE", year: 1971, trim: "W108", body: "classic", fuel: "petrol", transmission: "automatic", mileageKm: 0, engine: "2.8L inline-six", horsepower: 160, seats: 5, doors: 4, reference: "C-1971" },
    price: 245_000,
    photos: ["mercedes-w108"],
    colour: t3("Ivory", "عاجي", "Fildişi"),
    description: t3("Restored inside and out, with its original radio.", "مُجدّدة من الداخل والخارج، مع جهاز الراديو الأصلي.", "İçi ve dışı yenilenmiş, orijinal radyosuyla."),
    features: [t3("Restored", "مُجدّدة", "Restore edilmiş")],
  },
  {
    car: { ...base, listing: "rent", condition: "new", make: "Audi", model: "A4 allroad quattro", year: 2024, body: "wagon", fuel: "petrol", transmission: "automatic", drive: "awd", mileageKm: 0, engine: "2.0L TFSI", horsepower: 265, seats: 5, doors: 5, reference: "R-0204" },
    daily: 520,
    weekly: 3_200,
    photos: ["audi-allroad", "interior-day"],
    colour: t3("Glacier white", "أبيض", "Beyaz"),
    description: t3("Comfortable on long roads, with room for the luggage of four.", "مريحة في الطرق الطويلة، وتتسع لأمتعة أربعة أشخاص.", "Uzun yolda rahat, dört kişinin bagajına yer var."),
    features: [t3("Apple CarPlay", "Apple CarPlay", "Apple CarPlay"), t3("Cruise control", "مثبت سرعة", "Hız sabitleyici")],
  },
  {
    car: { ...base, listing: "rent", condition: "new", make: "Mercedes-Benz", model: "E 300", year: 2025, body: "sedan", fuel: "petrol", transmission: "automatic", mileageKm: 0, engine: "2.0L turbo", horsepower: 258, seats: 5, doors: 4, reference: "R-0300" },
    daily: 650,
    weekly: 4_000,
    photos: ["mercedes-e", "mercedes-interior"],
    colour: t3("Obsidian black", "أسود", "Siyah"),
    description: t3("For business trips and the airport: quiet, with a driver's assistance package.", "لرحلات العمل والمطار: هادئة، مع باقة مساعدة السائق.", "İş seyahatleri ve havalimanı için: sessiz, sürüş destek paketiyle."),
    features: [t3("Driver assistance", "مساعدة السائق", "Sürüş desteği"), t3("Burmester sound", "نظام صوت Burmester", "Burmester ses sistemi")],
  },
];

/** The settings' rental and finance examples (riyals), where the showroom has set none. */
function sampleSettings(current: ShowroomSettings, saved: boolean): ShowroomSettings {
  const money = (sar: number) => samplePrice(sar * 100, "SAR", current.currency);
  if (saved) return { ...current, samplesAdded: true };
  return {
    ...current,
    rentals: {
      ...current.rentals,
      on: true,
      paymentMode: "deposit",
      depositKind: "percent",
      depositPercent: 20,
      securityMode: "online",
      securityCents: money(1_500),
      securityReturnDays: 7,
      insurancePerDayCents: money(60),
      deliveryCents: money(75),
    },
    finance: { on: true, ratePercent: 3.95, downPercent: 20, months: [24, 36, 48, 60] },
    samplesAdded: true,
  };
}

const files = new Map<string, Buffer>();

/** The asset of one of the showroom photos, saved the first time; a drawing where the photo can't be read. */
export async function saveShowroomPhoto(deps: PictureDeps, owner: { clientId: string; appId?: string }, name: ShowroomPhoto, kind: AssetKind): Promise<string> {
  const data = files.get(name) ?? (await readPublicFile(`showroom-photos/${name}.jpg`).catch(() => null));
  if (!data) return savePicture(deps, owner, "banner-travel", "home", kind);
  files.set(name, data);
  const id = idFrom(JSON.stringify({ v: 1, ...owner, showroom: name, sha: sha256Hex(data.toString("base64")) }));
  if (await deps.store.getAsset(id)) return id;
  const blobKey = `assets/${owner.clientId}/${id}.jpg`;
  await deps.putBlob(blobKey, data, "image/jpeg");
  await deps.store.createAsset({ id, clientId: owner.clientId, kind, blobKey, contentType: "image/jpeg", size: data.length, createdAt: deps.now });
  return id;
}

/**
 * The sample cars in the app's main language and the showroom's currency
 * (its settings' examples too, where it has none). None when the showroom
 * has a car already. Returns how many cars were made.
 */
export async function makeShowroomSamples(options: { store: DataStore; app: App; now: Date; lang: SampleLang; sample: boolean; photo: (name: ShowroomPhoto) => Promise<string> }): Promise<number> {
  const { store, app, now, lang } = options;
  if ((await store.listShowroomVehicles(app.id)).length) return 0;
  const saved = await store.getShowroomSettings(app.id);
  const settings = showroomSettingsOf(saved, app);
  const money = (sar: number | undefined) => (sar === undefined ? null : samplePrice(sar * 100, "SAR", settings.currency));
  let made = 0;
  for (const [i, s] of SHOWROOM_SAMPLE_CARS.entries()) {
    const photos: string[] = [];
    for (const name of s.photos) photos.push(await options.photo(name));
    await store.createShowroomVehicle(
      sampleCarInput(s, { appId: app.id, lang, position: i + 1, sample: options.sample, photos, money }),
      // Seconds apart, the first the newest.
      new Date(now.getTime() - i * 60_000),
    );
    made += 1;
  }
  await store.saveShowroomSettings(app.id, sampleSettings(settings, !!saved), now);
  return made;
}

/**
 * 278 One sample car as the showroom's car in `lang`, its prices moved by
 * `money` (riyals to the showroom's currency): the samples' and Majd
 * Motors' (the car showroom's demo, lib/demo/showroom.ts) the same.
 */
export function sampleCarInput(
  s: SampleCar,
  options: { appId: string; lang: SampleLang; position: number; sample: boolean; photos: string[]; money: (sar: number | undefined) => number | null },
): ShowroomVehicleInput {
  const { lang, money } = options;
  const inspection: ShowroomInspection | null = s.inspection ? { score: s.inspection.score, date: null, notes: null, parts: s.inspection.parts.map(([name, score]) => ({ name: name[lang], score })) } : null;
  return {
    ...s.car,
    appId: options.appId,
    priceCents: money(s.price),
    dailyCents: money(s.daily),
    weeklyCents: money(s.weekly),
    colour: s.colour[lang],
    description: s.description[lang],
    features: s.features.map((f) => f[lang]),
    inspection,
    photos: options.photos,
    position: options.position,
    sample: options.sample,
  };
}
