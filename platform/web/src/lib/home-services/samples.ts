import type { App } from "../data/types";
import type { SampleLang } from "../samples/content";
import { startingHsSettings } from "./settings";
import type { HomeServicesStore } from "./store";
import type { HsText } from "./types";

/**
 * 331 A home services company's samples: nine trades with what people usually
 * ask of each, and twelve professionals around the company's town, each with
 * a face, their earlier work and, but for the newcomers, their stars. All
 * invented; the photos are public/home-services-photos (CREDITS.md).
 */

type Tri = Record<SampleLang, string>;
const t3 = (en: string, ar: string, tr: string): Tri => ({ en, ar, tr });
const PHOTOS = "/home-services-photos";
const photo = (name: string) => ({ path: `${PHOTOS}/${name}.webp` });

export const HS_SAMPLE_SERVICES: readonly { key: string; name: Tri; job: Tri; problems: Tri[] }[] = [
  { key: "plumbing", name: t3("Plumbing", "سباكة", "Tesisat"), job: t3("Plumber", "سبّاك", "Tesisatçı"), problems: [t3("A leak", "تسريب ماء", "Su kaçağı"), t3("A blocked drain", "انسداد", "Tıkanıklık"), t3("Fit a mixer tap", "تركيب خلّاط", "Batarya takma"), t3("Water heater", "سخّان", "Şofben")] },
  { key: "electricity", name: t3("Electricity", "كهرباء", "Elektrik"), job: t3("Electrician", "كهربائي", "Elektrikçi"), problems: [t3("No power", "انقطاع الكهرباء", "Elektrik yok"), t3("A broken switch", "مفتاح تالف", "Bozuk anahtar"), t3("Fit a light", "تركيب إضاءة", "Aydınlatma takma"), t3("The fuse box", "لوحة الكهرباء", "Sigorta kutusu")] },
  { key: "carpentry", name: t3("Carpentry", "نجارة", "Marangozluk"), job: t3("Carpenter", "نجّار", "Marangoz"), problems: [t3("A door that won't close", "باب لا يُغلق", "Kapanmayan kapı"), t3("Mend a cupboard", "إصلاح خزانة", "Dolap onarımı"), t3("Put furniture together", "تركيب أثاث", "Mobilya montajı"), t3("Hinges", "مفصلات", "Menteşe")] },
  { key: "appliances", name: t3("Appliances", "أجهزة", "Beyaz eşya"), job: t3("Appliance technician", "فنّي أجهزة", "Beyaz eşya teknisyeni"), problems: [t3("It won't start", "لا تعمل", "Çalışmıyor"), t3("It doesn't spin", "لا تعصر", "Sıkma yapmıyor"), t3("It leaks", "تسرّب ماء", "Su sızdırıyor"), t3("It's loud", "صوت مرتفع", "Gürültülü")] },
  { key: "painting", name: t3("Painting", "دهانات", "Boya"), job: t3("Painter", "دهّان", "Boyacı"), problems: [t3("A room", "غرفة", "Bir oda"), t3("A whole flat", "شقة كاملة", "Tüm daire"), t3("Cracks", "إصلاح شروخ", "Çatlaklar"), t3("A door or a window", "باب أو شبّاك", "Kapı veya pencere")] },
  { key: "cleaning", name: t3("Cleaning", "تنظيف", "Temizlik"), job: t3("Cleaner", "عامل تنظيف", "Temizlikçi"), problems: [t3("A whole flat", "شقة كاملة", "Tüm daire"), t3("Kitchen and bathroom", "مطبخ وحمّام", "Mutfak ve banyo"), t3("Carpets", "سجاد", "Halı"), t3("After building work", "بعد التشطيب", "İnşaat sonrası")] },
  { key: "fitting", name: t3("Fitting", "تركيب", "Montaj"), job: t3("Fitter", "فنّي تركيب", "Montajcı"), problems: [t3("Curtains", "ستائر", "Perde"), t3("A TV", "شاشة تلفاز", "Televizyon"), t3("Shelves", "رفوف", "Raf"), t3("A mirror", "مرآة", "Ayna")] },
  { key: "metalwork", name: t3("Metalwork", "حدادة", "Demir işleri"), job: t3("Metalworker", "حدّاد", "Demirci"), problems: [t3("An iron door", "باب حديد", "Demir kapı"), t3("A window", "شبّاك", "Pencere"), t3("A lock", "قفل", "Kilit"), t3("A fence", "سور", "Çit")] },
  { key: "kitchens", name: t3("Kitchens", "مطابخ", "Mutfak"), job: t3("Kitchen fitter", "فنّي مطابخ", "Mutfak ustası"), problems: [t3("A cupboard door", "باب خزانة", "Dolap kapağı"), t3("The sink", "حوض", "Evye"), t3("The worktop", "رخامة", "Tezgâh"), t3("A whole kitchen", "تركيب كامل", "Komple montaj")] },
];

/** [name, services by their place above, stars' sum, how many, jobs, kilometres east and north of the town's middle, works] */
export const HS_SAMPLE_PROS: readonly { name: Tri; does: number[]; stars: [sum: number, count: number]; jobs: number; east: number; north: number; works: string[] }[] = [
  { name: t3("Mahmoud El Sayed", "محمود السيد", "Mahmut Sever"), does: [0, 8, 6], stars: [296, 63], jobs: 71, east: 0.5, north: 0.6, works: ["work-bath", "plumbing", "work-tap"] },
  { name: t3("Hassan Abdullah", "حسن عبد الله", "Hasan Aydın"), does: [0, 3], stars: [1039, 212], jobs: 240, east: -1.1, north: -0.7, works: ["work-pipes", "work-bath2", "work-tap"] },
  { name: t3("Karim Fouad", "كريم فؤاد", "Kerim Fidan"), does: [0, 6], stars: [466, 97], jobs: 110, east: 1.4, north: -1.2, works: ["work-tap", "fitting", "work-bath2"] },
  { name: t3("Samy Kamal", "سامي كمال", "Sami Kaya"), does: [1, 3], stars: [686, 140], jobs: 151, east: 0.9, north: -0.4, works: ["work-panel", "electricity", "appliances"] },
  { name: t3("Yasser Ali", "ياسر علي", "Yaser Alkan"), does: [1, 6, 3], stars: [175, 38], jobs: 44, east: -0.4, north: 0.9, works: ["electricity", "fitting", "work-tools"] },
  { name: t3("Rabie Mohamed", "ربيع محمد", "Rıza Mert"), does: [2, 8], stars: [566, 118], jobs: 131, east: -1.7, north: 0.3, works: ["work-saw", "carpentry", "kitchens"] },
  { name: t3("Omar Shawky", "عمر شوقي", "Ömer Şahin"), does: [2, 6, 7], stars: [0, 0], jobs: 0, east: 1.6, north: 1.5, works: ["carpentry", "work-tools"] },
  { name: t3("Fawzy Gaber", "فوزي جابر", "Fevzi Güler"), does: [4, 6], stars: [365, 76], jobs: 83, east: 0.2, north: -1.3, works: ["painting", "work-saw", "work-bath2"] },
  { name: t3("Hany Lotfy", "هاني لطفي", "Hakan Lale"), does: [4, 7, 2], stars: [235, 51], jobs: 57, east: 1.9, north: 0.2, works: ["work-tools", "metalwork", "painting"] },
  { name: t3("Amin Sabry", "أمين صبري", "Emin Sarı"), does: [5, 8], stars: [804, 164], jobs: 190, east: -0.8, north: -1.8, works: ["kitchens", "cleaning", "work-bath2"] },
  { name: t3("Nabil Ramzy", "نبيل رمزي", "Nebil Rüzgar"), does: [5, 4], stars: [418, 89], jobs: 102, east: 0.4, north: -0.3, works: ["cleaning", "work-bath", "kitchens"] },
  { name: t3("Walid Mansour", "وليد منصور", "Velid Mansur"), does: [7, 1, 5], stars: [0, 0], jobs: 0, east: -2.2, north: 1.4, works: ["metalwork", "electricity"] },
];

/** Where the samples are until the company says where it works: by the app's language. */
const TOWN: Record<SampleLang, { lat: number; lng: number; name: Tri }> = {
  en: { lat: 25.1972, lng: 55.2744, name: t3("Dubai", "دبي", "Dubai") },
  ar: { lat: 30.0561, lng: 31.3301, name: t3("Nasr City", "مدينة نصر", "Nasr City") },
  tr: { lat: 40.9909, lng: 29.0303, name: t3("Kadıköy", "كاديكوي", "Kadıköy") },
};
const KM = 1 / 111.32;

const words = (text: Tri, lang: SampleLang): HsText => ({ text: text[lang], in: text });

/** The middle of a town to start a map from, before the company has anyone. */
export const townOf = (lang: string) => TOWN[lang === "ar" || lang === "tr" ? lang : "en"];

export interface HsSampleOptions {
  hs: HomeServicesStore;
  app: Pick<App, "id" | "catalogSettings">;
  now: Date;
  lang: SampleLang;
  /** False for the demo, whose content it is. */
  sample: boolean;
  /** The middle of the company's town. */
  town?: { lat: number; lng: number };
}

/** The sample services and professionals. None when the company has any already. Returns how many were made. */
export async function makeHomeServicesSamples({ hs, app, now, lang, sample, town }: HsSampleOptions): Promise<number> {
  if ((await hs.listServices(app.id)).length > 0 || (await hs.listPros(app.id)).length > 0) return 0;
  const settings = (await hs.getSettings(app.id)) ?? startingHsSettings(app, "UTC");
  const middle = town ?? settings.areas[0] ?? TOWN[lang];
  const ids: number[] = [];
  for (const [position, s] of HS_SAMPLE_SERVICES.entries()) {
    const made = await hs.createService({ appId: app.id, active: true, position, sample, name: words(s.name, lang), job: words(s.job, lang), image: photo(s.key), problems: s.problems.map((p) => words(p, lang)) });
    ids.push(made.id);
  }
  let pros = 0;
  for (const [i, p] of HS_SAMPLE_PROS.entries()) {
    const made = await hs.createPro(
      {
        appId: app.id,
        userId: null,
        name: p.name[lang],
        phone: null,
        status: "active",
        online: true,
        services: p.does.map((d) => ids[d]!),
        lat: middle.lat + p.north * KM,
        lng: middle.lng + (p.east * KM) / Math.cos((middle.lat * Math.PI) / 180),
        radiusKm: 15,
        starsSum: p.stars[0],
        starsCount: p.stars[1],
        jobs: p.jobs,
        sample,
        bio: null,
        photo: photo(`pro-${i + 1}`),
        works: p.works.map(photo),
        documents: [],
        address: null,
        commissionPercent: null,
        reason: null,
      },
      now,
    );
    if (made) pros += 1;
  }
  return ids.length + pros;
}

/** The samples go, but the ones a request names. */
export async function removeHomeServicesSamples(hs: HomeServicesStore, appId: string): Promise<number> {
  let removed = 0;
  for (const p of (await hs.listPros(appId)).filter((p) => p.sample)) if (await hs.deletePro(appId, p.id)) removed += 1;
  for (const s of (await hs.listServices(appId)).filter((s) => s.sample)) if (await hs.deleteService(appId, s.id)) removed += 1;
  return removed;
}
