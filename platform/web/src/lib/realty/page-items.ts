import { assetUrl as publicAssetUrl } from "../assets";
import { centsToDecimal } from "../catalog/money";
import type { App, CatalogCurrency } from "../data/types";
import type { Item } from "../hosted/pages/items";
import { CUSTOMER_LANGS, type CustomerLang } from "../i18n/customer-lang";
import { everyLang } from "../i18n/every-lang";
import type { ItemsQuery } from "../pages/types";
import { projectSummaryJson, shownRealty } from "./catalog";
import { realtyMoney } from "./pricing";
import { startingSettings } from "./settings";
import type { RealtyStore } from "./store";

const MAX_ITEMS = 30;

const FROM: Record<CustomerLang, string> = everyLang({ en: "From {price}", ar: "تبدأ من {price}", tr: "{price} itibarıyla", fr: "À partir de {price}" });
const READY: Record<CustomerLang, string> = everyLang({ en: "Ready to move in", ar: "جاهز للسكن", tr: "Taşınmaya hazır", fr: "Prêt à habiter" });

const langOf = (lang: string): CustomerLang => CUSTOMER_LANGS.find((l) => l === lang) ?? "en";

/** The words of a project's card in the app's language: the lists' below, and the samples' on Studio's phones (lib/studio/sample-entries.ts). */
export function projectCard(p: { name: string; city: string | null; handover: string | null; fromCents: number | null }, currency: CatalogCurrency, lang: string): { title: string; subtitle: string | null; price: string | null; badge: string | null } {
  const l = langOf(lang);
  return {
    title: p.name,
    subtitle: p.city,
    price: p.fromCents === null ? null : FROM[l].replace("{price}", realtyMoney(p.fromCents, currency, l)),
    badge: p.handover ? null : READY[l],
  };
}

/**
 * 310 A real estate company's published projects in a list block
 * (`realty_projects`), as `Item` cards: the city under the name, what a free
 * home in it starts from, and whether it is ready. Tapping one opens it.
 */
export async function realtyPageItems(appId: string, query: ItemsQuery, deps: { realty: RealtyStore; app: Pick<App, "catalogSettings"> | null; lang?: string; assetUrl?: (assetId: string) => string }): Promise<Item[]> {
  const settings = (await deps.realty.getSettings(appId)) ?? startingSettings(deps.app ?? { catalogSettings: null }, "UTC");
  const shown = await shownRealty(deps.realty, appId);
  const ctx = { assetUrl: deps.assetUrl ?? publicAssetUrl, settings, saved: new Set<number>() };
  const all = shown.projects.map((p) => projectSummaryJson(p, shown, ctx));
  if (query.sort === "price_asc" || query.sort === "price_desc") {
    const dir = query.sort === "price_asc" ? 1 : -1;
    // One with no free home says no price: last, whichever way.
    all.sort((a, b) => (a.price_from_cents === null || b.price_from_cents === null ? Number(a.price_from_cents === null) - Number(b.price_from_cents === null) : (a.price_from_cents - b.price_from_cents) * dir));
  }
  const byId = new Map(all.map((p) => [String(p.id), p]));
  const list = query.ids.length > 0 ? query.ids.map((id) => byId.get(id)).filter((p) => p !== undefined) : all;
  return list.slice(0, Math.max(0, Math.min(MAX_ITEMS, Math.floor(query.limit)))).map((p) => {
    const card = projectCard({ name: p.name, city: p.city, handover: p.handover, fromCents: p.price_from_cents }, settings.currency, deps.lang ?? "en");
    return {
      source: "realty_projects",
      id: String(p.id),
      title: card.title,
      subtitle: card.subtitle,
      image_url: p.cover,
      price_label: card.price,
      ...(p.price_from_cents === null || card.price === null ? {} : { price: { amount: centsToDecimal(p.price_from_cents, settings.currency), currency: settings.currency, formatted: card.price } }),
      badge: card.badge,
      action: { type: "item", item: { source: "realty_projects", id: String(p.id) } },
    };
  });
}
