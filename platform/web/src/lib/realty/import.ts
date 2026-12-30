import { latinDigits, parsePrice } from "../catalog/money";
import type { CatalogCurrency } from "../data/types";
import { callingCodeOf, countryOfCurrency } from "../hosted/country-code";
import { parsePhone } from "../hosted/phone";
import { EMPTY_UNIT, type NewBuilding } from "./units";
import { REALTY_LIMITS, type RealtyBuilding, type RealtyModel, type RealtyPurpose, type RealtySettings, type RealtySource, type RealtyUnit, type RealtyUnitInput, type RealtyUnitStatus } from "./types";

/**
 * 310 Units and clients from the office's own Excel or CSV files: the columns
 * are known by their headings, in Arabic, English or Turkish, in any order,
 * and every line that can't be read is told with its number and why.
 */

/** Letters as they are compared: no marks, one kind of alef, ya and ta marbuta, no signs. */
export function plain(text: string): string {
  return latinDigits(text)
    .normalize("NFKD")
    .replace(/[\u0300-\u036f\u064b-\u065f\u0670\u0640]/g, "")
    .toLowerCase()
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/ı/g, "i")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

const UNIT_HEADS = {
  code: ["رقم الوحده", "الوحده", "كود الوحده", "كود", "الكود", "رقم الشقه", "الشقه", "رقم", "unit", "unit no", "unit number", "unit code", "unit id", "code", "number", "no", "apartment", "daire", "daire no", "daire numarasi", "kod", "no su"],
  building: ["العماره", "عماره", "المبني", "مبني", "البرج", "برج", "رقم العماره", "building", "block", "tower", "bina", "blok", "kule"],
  floor: ["الدور", "دور", "الطابق", "طابق", "floor", "level", "storey", "kat"],
  model: ["النموذج", "نموذج", "الموديل", "model", "type", "unit type", "tip", "daire tipi"],
  area: ["المساحه", "مساحه", "المساحه م2", "المساحه متر", "المساحه بالمتر", "area", "area m2", "size", "sqm", "bua", "alan", "metrekare", "m2", "brut m2"],
  bedrooms: ["الغرف", "غرف", "غرف النوم", "عدد الغرف", "عدد غرف النوم", "bedrooms", "bedroom", "beds", "rooms", "oda", "yatak odasi", "oda sayisi"],
  bathrooms: ["الحمامات", "حمامات", "حمام", "عدد الحمامات", "bathrooms", "bathroom", "baths", "banyo", "banyo sayisi"],
  price: ["السعر", "سعر", "السعر الاجمالي", "اجمالي السعر", "سعر الوحده", "price", "total price", "unit price", "fiyat", "satis fiyati"],
  status: ["الحاله", "حاله", "حاله الوحده", "status", "availability", "durum"],
} as const;
const LEAD_HEADS = {
  name: ["الاسم", "اسم", "اسم العميل", "العميل", "name", "full name", "client", "client name", "customer", "ad", "ad soyad", "isim", "musteri"],
  phone: ["التليفون", "تليفون", "رقم التليفون", "الموبايل", "موبايل", "رقم الموبايل", "الهاتف", "هاتف", "رقم الهاتف", "الجوال", "واتساب", "phone", "phone number", "mobile", "mobile number", "tel", "whatsapp", "telefon", "cep", "cep telefonu"],
  email: ["البريد", "الايميل", "ايميل", "البريد الالكتروني", "email", "e mail", "eposta", "e posta"],
  source: ["المصدر", "مصدر", "جه منين", "source", "kaynak"],
  budget: ["الميزانيه", "ميزانيه", "budget", "max budget", "butce"],
  note: ["ملاحظات", "ملاحظه", "الملاحظات", "note", "notes", "comment", "comments", "not", "notlar", "aciklama"],
} as const;

const STATUS_WORDS: Record<RealtyUnitStatus, string[]> = {
  available: ["متاح", "متاحه", "فاضي", "فاضيه", "available", "free", "open", "musait", "satilik", "bos"],
  held: ["موقوف", "موقوفه", "معلق", "معلقه", "hold", "on hold", "held", "blocked", "beklemede"],
  reserved: ["محجوز", "محجوزه", "حجز", "reserved", "booked", "rezerve", "kapora"],
  sold: ["مباع", "مباعه", "اتباع", "اتباعت", "تم البيع", "بيع", "مؤجر", "مؤجره", "sold", "rented", "satildi", "kiralandi"],
};
const SOURCE_WORDS: Record<RealtySource, string[]> = {
  app: ["التطبيق", "app", "uygulama"],
  whatsapp: ["واتساب", "واتس", "whatsapp"],
  phone: ["تليفون", "مكالمه", "اتصال", "phone", "call", "telefon"],
  walk_in: ["زياره", "المكتب", "walk in", "office", "ofis"],
  website: ["الموقع", "موقع", "website", "web", "site"],
  ad: ["اعلان", "فيسبوك", "انستجرام", "تيك توك", "ad", "ads", "facebook", "instagram", "tiktok", "google", "reklam"],
  referral: ["ترشيح", "معرفه", "صديق", "referral", "friend", "tavsiye"],
  import: [],
  other: [],
};
const wordOf = <K extends string>(words: Record<K, string[]>, text: string): K | null => (Object.keys(words) as K[]).find((k) => words[k].some((w) => plain(w) === plain(text))) ?? null;

/** Where the headings are, within the first lines (a title often comes before them), and which column is what. */
function findHeads<K extends string>(rows: string[][], heads: Record<K, readonly string[]>, needed: NoInfer<K>): { at: number; columns: Partial<Record<K, number>> } | null {
  for (let at = 0; at < Math.min(rows.length, 15); at += 1) {
    const cells = rows[at]!.map(plain);
    const columns: Partial<Record<K, number>> = {};
    for (const key of Object.keys(heads) as K[]) {
      // The first name a column answers to, in the list's order: "unit number" before "number".
      for (const name of heads[key]) {
        const found = cells.findIndex((c, i) => c === plain(name) && !Object.values(columns).includes(i));
        if (found >= 0) {
          columns[key] = found;
          break;
        }
      }
    }
    if (columns[needed] !== undefined && Object.keys(columns).length >= 2) return { at, columns };
  }
  return null;
}

export type ImportProblem = "code" | "twice" | "floor" | "area" | "rooms" | "price" | "status" | "name" | "phone";
export interface ImportError {
  /** The line in the file, counted as Excel does among the lines with something in them. */
  line: number;
  problem: ImportProblem;
  value: string;
}
export type ImportFailure = "headings" | "empty" | "many";

const numberIn = (text: string, max: number): number | null => {
  const m = /^-?\d+(?:\.\d+)?/.exec(latinDigits(text).replace(/,(?=\d{3}\b)/g, "").replace(",", ".").trim());
  const n = m ? Number(m[0]) : NaN;
  return Number.isFinite(n) && n >= 0 && n <= max ? n : null;
};
const TIMES: [RegExp, number][] = [
  [/^(مليون|ملايين|million|mn|mln|m|milyon)$/, 1_000_000],
  [/^(الف|الاف|thousand|k|bin)$/, 1000],
];
/** An amount as an office writes it: "4,500,000 EGP", the same in Arabic digits, "4.5 مليون", "850k". Cents, or null when it can't be sure. */
export function readAmount(text: string, currency: CatalogCurrency): number | null {
  const words = (text.match(/\p{L}+/gu) ?? []).map(plain);
  const times = TIMES.filter(([word]) => words.some((w) => word.test(w)));
  const amount = text.replace(/[\p{L}\p{M}.]*\p{L}[\p{L}\p{M}.]*/gu, " ").trim();
  if (times.length === 0) return parsePrice(amount, currency);
  const n = Number(latinDigits(amount).replace(",", "."));
  const cents = Math.round(n * times[0]![1] * 100);
  return times.length === 1 && amount !== "" && Number.isFinite(n) && n >= 0 && cents <= 100_000_000_00 ? cents : null;
}
const GROUND = ["ارضي", "الارضي", "الدور الارضي", "ground", "g", "zemin", "giris"];

export interface UnitRow {
  code: string;
  building: string | null;
  floor?: number;
  model?: string;
  area?: number;
  bedrooms?: number;
  bathrooms?: number;
  priceCents?: number;
  status?: RealtyUnitStatus;
}

export function readUnitRows(rows: string[][], currency: CatalogCurrency): { ok: true; rows: UnitRow[]; errors: ImportError[] } | { ok: false; reason: ImportFailure } {
  const heads = findHeads(rows, UNIT_HEADS, "code");
  if (!heads) return { ok: false, reason: rows.length ? "headings" : "empty" };
  const lines = rows.slice(heads.at + 1);
  if (lines.length === 0) return { ok: false, reason: "empty" };
  if (lines.length > REALTY_LIMITS.units) return { ok: false, reason: "many" };
  const out: UnitRow[] = [];
  const errors: ImportError[] = [];
  const seen = new Set<string>();
  // The same number in two buildings ("101" in A and in B) is two units.
  const { columns } = heads;
  const numbers = lines.map((cells) => cells[columns.code!] ?? "").filter(Boolean);
  const repeats = columns.building !== undefined && new Set(numbers.map((n) => n.toLowerCase())).size < numbers.length;
  lines.forEach((cells, i) => {
    const line = heads.at + i + 2;
    const cell = (key: keyof typeof UNIT_HEADS) => (columns[key] === undefined ? "" : (cells[columns[key]!] ?? "").trim());
    const number = latinDigits(cell("code"));
    const building = cell("building") || null;
    const code = repeats && building ? `${building}-${number}` : number;
    const wrong = (problem: ImportProblem, value: string) => void errors.push({ line, problem, value: value.slice(0, 60) });
    if (!number || code.length > 40) return wrong("code", number);
    if (seen.has(code.toLowerCase())) return wrong("twice", code);
    const row: UnitRow = { code, building: building?.slice(0, 60) ?? null };
    const floor = cell("floor");
    if (floor) {
      const n = GROUND.includes(plain(floor)) ? 0 : numberIn(floor, REALTY_LIMITS.floors);
      if (n === null || !Number.isInteger(n)) return wrong("floor", floor);
      row.floor = n;
    }
    if (cell("area")) {
      const n = numberIn(cell("area"), 1_000_000);
      if (!n) return wrong("area", cell("area"));
      row.area = n;
    }
    for (const key of ["bedrooms", "bathrooms"] as const) {
      if (!cell(key)) continue;
      const n = numberIn(cell(key), 50);
      if (n === null) return wrong("rooms", cell(key));
      row[key] = Math.floor(n);
    }
    if (cell("price")) {
      // "4,500,000 EGP", the same in Arabic digits: the amount without its words.
      const cents = readAmount(cell("price"), currency);
      if (cents === null) return wrong("price", cell("price"));
      row.priceCents = cents;
    }
    if (cell("status")) {
      const status = wordOf(STATUS_WORDS, cell("status"));
      if (!status) return wrong("status", cell("status"));
      row.status = status;
    }
    if (cell("model")) row.model = cell("model").slice(0, 60);
    seen.add(code.toLowerCase());
    out.push(row);
  });
  return { ok: true, rows: out, errors };
}

type MergeUnit = Omit<RealtyUnitInput, "appId" | "projectId"> & { building: number | null };

/** The file's units over the project's: what the file doesn't say stays as it is. */
export function mergeRows(rows: UnitRow[], had: { units: RealtyUnit[]; buildings: RealtyBuilding[]; models: RealtyModel[] }, purpose: RealtyPurpose): { buildings: NewBuilding[]; units: MergeUnit[] } {
  const units = new Map(had.units.map((u) => [u.code.toLowerCase(), u]));
  const known = new Map(had.buildings.map((b) => [plain(b.name), b.id]));
  const models = new Map(had.models.map((m) => [plain(m.name), m.id]));
  const added = new Map<string, number>();
  const buildings: NewBuilding[] = [];
  const merged = rows.map((row, i): MergeUnit => {
    const old = units.get(row.code.toLowerCase());
    const base: Omit<RealtyUnitInput, "appId" | "projectId"> = old ?? { ...EMPTY_UNIT, buildingId: null, modelId: null, code: row.code, floor: null, purpose, status: "available", priceCents: null, leadId: null, active: true, position: had.units.length + i, sample: false };
    let building: number | null = null;
    let buildingId = base.buildingId;
    if (row.building) {
      const key = plain(row.building);
      buildingId = known.get(key) ?? null;
      if (buildingId === null) {
        if (!added.has(key)) {
          added.set(key, buildings.length);
          buildings.push({ name: row.building, floors: 0, position: had.buildings.length + buildings.length });
        }
        building = added.get(key)!;
        buildings[building]!.floors = Math.max(buildings[building]!.floors, row.floor ?? 0);
      }
    }
    return {
      building,
      buildingId,
      modelId: (row.model && models.get(plain(row.model))) || base.modelId,
      code: base.code,
      floor: row.floor ?? base.floor,
      purpose: base.purpose,
      status: row.status ?? base.status,
      priceCents: row.priceCents ?? base.priceCents,
      leadId: null,
      active: base.active,
      position: base.position,
      sample: base.sample,
      area: row.area ?? base.area,
      bedrooms: row.bedrooms ?? base.bedrooms,
      bathrooms: row.bathrooms ?? base.bathrooms,
      title: base.title,
      type: base.type,
      city: base.city,
      address: base.address,
      lat: base.lat,
      lng: base.lng,
      description: base.description,
      features: base.features,
      photos: base.photos,
      rooms: base.rooms,
      video: base.video,
      note: base.note,
    };
  });
  for (const b of buildings) b.floors = Math.max(1, b.floors);
  return { buildings, units: merged };
}

export interface LeadRow {
  name: string;
  phone: string | null;
  email: string | null;
  source: RealtySource;
  budgetCents: number | null;
  note: string | null;
}

/** The office's clients. A number without its country's code is read as one of `countryCode`'s. */
export function readLeadRows(rows: string[][], currency: CatalogCurrency, countryCode: string): { ok: true; rows: LeadRow[]; errors: ImportError[] } | { ok: false; reason: ImportFailure } {
  const heads = findHeads(rows, LEAD_HEADS, "phone");
  if (!heads) return { ok: false, reason: rows.length ? "headings" : "empty" };
  const lines = rows.slice(heads.at + 1);
  if (lines.length === 0) return { ok: false, reason: "empty" };
  if (lines.length > REALTY_LIMITS.importLeads) return { ok: false, reason: "many" };
  const out: LeadRow[] = [];
  const errors: ImportError[] = [];
  lines.forEach((cells, i) => {
    const line = heads.at + i + 2;
    const cell = (key: keyof typeof LEAD_HEADS) => (heads.columns[key] === undefined ? "" : (cells[heads.columns[key]!] ?? "").trim());
    const phone = readPhone(cell("phone"), countryCode);
    if (!phone) return void errors.push({ line, problem: "phone", value: cell("phone").slice(0, 60) });
    const email = cell("email").toLowerCase();
    out.push({
      name: cell("name").slice(0, 120) || phone,
      phone,
      email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 190 ? email : null,
      source: wordOf(SOURCE_WORDS, cell("source")) ?? "import",
      budgetCents: cell("budget") ? readAmount(cell("budget"), currency) : null,
      note: cell("note").slice(0, 2000) || null,
    });
  });
  return { ok: true, rows: out, errors };
}

/** The country code a phone without one is read with: the country of the office's currency. */
export const codeOf = (settings: Pick<RealtySettings, "currency">) => (callingCodeOf(countryOfCurrency(settings.currency)) ?? "").replace("+", "");

/** A phone as people write it: with its country's code ("+20 10…", "0020…") or without ("010…", and "10…" once Excel took the zero). E.164. */
export function readPhone(text: string, countryCode: string): string | null {
  const value = latinDigits(text).trim();
  const digits = value.replace(/\D/g, "");
  if (value.startsWith("+") || digits.startsWith("00")) {
    const bare = digits.replace(/^00/, "");
    for (const length of [1, 2, 3]) {
      const phone = parsePhone(bare.slice(0, length), bare.slice(length));
      if (phone) return phone.e164;
    }
    return null;
  }
  return parsePhone(countryCode, digits)?.e164 ?? null;
}
