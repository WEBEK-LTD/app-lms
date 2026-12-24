import type { Pickable, PickableEntry } from "../hosted/pages/pickable";
import type { ItemSource } from "../pages/types";

/**
 * 127 What an app's own screen lists, for a page drawn around one: in
 * Studio's editor and, 295.7, wherever else a design's page is drawn (the
 * phones of Studio Market and /templates, an earlier version's preview).
 */

/** The list an app's own screen shows: its item source's entries. */
const SCREEN_SOURCES: Partial<Record<string, ItemSource>> = {
  courses: "courses",
  services: "services",
  classes: "services",
  articles: "articles",
  events: "events",
  campaigns: "campaigns",
  send_parcel: "delivery_services",
  restaurants: "restaurants",
  ride: "vehicle_types",
  // 295.7 A car showroom's cars, and the ones a person saved of them.
  showroom_cars: "showroom_cars",
  showroom_saved: "showroom_cars",
};

/** The entries the app's screen lists: the project's, else the samples in the language shown; none for a screen that lists none. */
export function screenEntries(screen: string, pickable: Pickable, lang: string): PickableEntry[] {
  const source = SCREEN_SOURCES[screen];
  if (!source) return [];
  const own = pickable.items[source] ?? [];
  return own.length ? own : ((pickable.samples?.[lang] ?? pickable.samples?.en)?.[source] ?? []);
}
