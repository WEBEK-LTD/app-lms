import { assetUrl as publicAssetUrl } from "../assets";
import { centsToDecimal, formatCents } from "../catalog/money";
import type { DataStore } from "../data/store";
import type { CatalogCurrency, ShowroomVehicle } from "../data/types";
import type { Item } from "../hosted/pages/items";
import type { ItemsQuery } from "../pages/types";
import { CUSTOMER_LANGS, type CustomerLang } from "../i18n/customer-lang";
import { everyLang, everyLangIn } from "../i18n/every-lang";
import { customerLocale } from "../i18n/more/languages";
import { shownVehicles, vehicleTitle } from "./catalog";
import { showroomSettingsOf } from "./settings";

const MAX_ITEMS = 30;

/** The badge words a car's card shows (its listing, or sold), in the app's language. */
const BADGES: Record<"new" | "used" | "rent" | "sold", Record<CustomerLang, string>> = everyLangIn({
  new: { en: "New", ar: "جديدة", tr: "Sıfır", fr: "Neuf" },
  used: { en: "Used", ar: "مستعملة", tr: "İkinci el", fr: "Occasion" },
  rent: { en: "For rent", ar: "للإيجار", tr: "Kiralık", fr: "À louer" },
  sold: { en: "Sold", ar: "مُباعة", tr: "Satıldı", fr: "Vendu" },
});

/** " / day" after a car for rent's daily price. */
const PER_DAY: Record<CustomerLang, string> = everyLang({ en: " / day", ar: " / يوم", tr: " / gün", fr: " / jour" });

const KM = everyLang({ en: "km", ar: "كم", tr: "km", fr: "km" });
const HP = everyLang({ en: "hp", ar: "حصان", tr: "hp", fr: "ch" });
const GEARBOX = everyLangIn({ automatic: { en: "Automatic", ar: "أوتوماتيك", tr: "Otomatik", fr: "Automatique" }, manual: { en: "Manual", ar: "عادي", tr: "Manuel", fr: "Manuelle" } });

const langOf = (lang: string): CustomerLang => CUSTOMER_LANGS.find((l) => l === lang) ?? "en";

/** What of a car its card shows. */
type CardCar = Pick<ShowroomVehicle, "make" | "model" | "year" | "trim" | "listing" | "condition" | "status" | "mileageKm" | "engine" | "horsepower" | "transmission" | "priceCents" | "dailyCents">;

/** The car's line under its name: the year, the kilometres of a used car, the trim. */
function lineOf(v: CardCar, lang: CustomerLang): string {
  const parts = [String(v.year)];
  if (v.condition === "used" && v.mileageKm > 0) parts.push(`${new Intl.NumberFormat(lang === "ar" || lang === "tr" ? "en-US" : customerLocale(lang)).format(v.mileageKm)} ${KM[lang]}`);
  if (v.trim) parts.push(v.trim);
  return parts.join(" · ");
}

/** The car's specs in a line (a card's `line`): the engine, its horsepower, the gearbox. */
function specsOf(v: CardCar, lang: CustomerLang): string | null {
  const parts = [v.engine?.trim() || null, v.horsepower ? `${v.horsepower} ${HP[lang]}` : null, GEARBOX[v.transmission][lang]].filter((p): p is string => !!p);
  return parts.length ? parts.join(" · ") : null;
}

/** What the car costs: its price, or a car for rent's by the day. */
const priceOf = (v: Pick<ShowroomVehicle, "listing" | "priceCents" | "dailyCents">): number | null => (v.listing === "sale" ? v.priceCents : v.dailyCents);

/** The words of a car's card in the app's language: the lists' below, and 295.7 the samples' on Studio's phones (lib/studio/sample-entries.ts). */
export function carCard(v: CardCar, currency: CatalogCurrency, lang: string): { title: string; subtitle: string; price: string | null; badge: string; tag: string; line: string | null } {
  const l = langOf(lang);
  const cents = priceOf(v);
  return {
    title: vehicleTitle(v),
    subtitle: lineOf(v, l),
    price: cents === null ? null : `${formatCents(cents, currency, l)}${v.listing === "rent" ? PER_DAY[l] : ""}`,
    badge: BADGES[v.status === "sold" ? "sold" : v.listing === "rent" ? "rent" : v.condition][l],
    tag: v.make,
    line: specsOf(v, l),
  };
}

/**
 * 260 A car showroom's cars in a list block (`showroom_cars`), as `Item`
 * cards: the cars shown in the app (a sold one for 14 days), featured first
 * (only the featured with `featured`), in the showroom's order or by price,
 * with the year and kilometres under the name, the price (a car for rent's
 * by the day) and its listing as the badge, its make as the `tag` and its
 * engine, horsepower and gearbox as the `line`. Tapping one opens the car's page.
 */
export async function showroomPageItems(appId: string, query: ItemsQuery, deps: { store: DataStore; lang?: string; now?: Date; assetUrl?: (assetId: string) => string }): Promise<Item[]> {
  const assetUrl = deps.assetUrl ?? publicAssetUrl;
  const lang = langOf(deps.lang ?? "en");
  const [saved, all] = await Promise.all([deps.store.getShowroomSettings(appId), deps.store.listShowroomVehicles(appId)]);
  const currency = showroomSettingsOf(saved).currency;
  const shown = shownVehicles(all, deps.now ?? new Date()).sort((a, b) => Number(b.featured) - Number(a.featured) || a.position - b.position || b.id - a.id);
  if (query.sort === "price_asc" || query.sort === "price_desc") {
    const dir = query.sort === "price_asc" ? 1 : -1;
    shown.sort((a, b) => ((priceOf(a) ?? Number.MAX_SAFE_INTEGER) - (priceOf(b) ?? Number.MAX_SAFE_INTEGER)) * dir);
  }
  const byId = new Map(shown.map((v) => [String(v.id), v]));
  const list = query.ids.length > 0 ? query.ids.map((id) => byId.get(id)).filter((v) => v !== undefined) : shown.filter((v) => !query.featured || v.featured);
  const limit = Math.max(0, Math.min(MAX_ITEMS, Math.floor(query.limit)));
  return list.slice(0, limit).map((v) => {
    const id = String(v.id);
    const cents = priceOf(v);
    const card = carCard(v, currency, lang);
    return {
      source: "showroom_cars",
      id,
      title: card.title,
      subtitle: card.subtitle,
      image_url: v.photos[0] ? assetUrl(v.photos[0]) : null,
      price_label: card.price,
      // 161 As an amount and a currency: the hosted API adds it in the customer's.
      ...(cents === null || card.price === null ? {} : { price: { amount: centsToDecimal(cents, currency), currency, formatted: card.price } }),
      badge: card.badge,
      tag: card.tag,
      line: card.line,
      action: { type: "item", item: { source: "showroom_cars", id } },
    };
  });
}
