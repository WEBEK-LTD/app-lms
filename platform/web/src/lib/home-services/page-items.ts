import { assetUrl as publicAssetUrl } from "../assets";
import { appUrl } from "../env";
import type { Item } from "../hosted/pages/items";
import type { ItemsQuery } from "../pages/types";
import type { HomeServicesStore } from "./store";
import { pictureUrl, textIn } from "./views";

const MAX_ITEMS = 60;

/** 331 A home services company's services in a list block (`home_services`), as `Item` cards: what it is and who does it. Tapping one asks for it. */
export async function homeServicesPageItems(appId: string, query: ItemsQuery, deps: { hs: HomeServicesStore; lang?: string; assetUrl?: (assetId: string) => string; baseUrl?: string }): Promise<Item[]> {
  const shown = (await deps.hs.listServices(appId)).filter((s) => s.active);
  const byId = new Map(shown.map((s) => [String(s.id), s]));
  const list = query.ids.length > 0 ? query.ids.flatMap((id) => byId.get(id) ?? []) : shown;
  const where = { assetUrl: deps.assetUrl ?? publicAssetUrl, baseUrl: deps.baseUrl ?? appUrl() };
  return list.slice(0, Math.max(0, Math.min(MAX_ITEMS, Math.floor(query.limit)))).map((s) => ({
    source: "home_services",
    id: String(s.id),
    title: textIn(s.name, deps.lang ?? null),
    subtitle: textIn(s.job, deps.lang ?? null),
    image_url: pictureUrl(where, s.image),
    price_label: null,
    badge: null,
    action: { type: "item", item: { source: "home_services", id: String(s.id) } },
  }));
}
