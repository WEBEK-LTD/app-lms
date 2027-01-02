// Apart from lists.ts, which reads the database: the editor asks this in the browser.

/**
 * Every item source named in a layout, its pages' blocks and Studio pages
 * alike (`source` anywhere in it). 115.14 A marketplace's `market` element
 * shows its places: the restaurants' list (Zad's places and Zad Market).
 */
/** 128 The list the app's screens of delivery and rides show, which a page drawn around them needs filled; 295 and travel's, whose second look lists its hotels nowhere else; 310.8 and the real estate company's, whose home is its own screen. */
const SCREEN_LISTS: Partial<Record<string, string>> = { send_parcel: "delivery_services", ride: "vehicle_types", stays: "hotels", hotel_results: "hotels", realty_home: "realty_projects", hs_home: "home_services" };

export function sourcesIn(value: unknown, found = new Set<string>()): Set<string> {
  if (Array.isArray(value)) {
    for (const item of value) sourcesIn(item, found);
  } else if (value && typeof value === "object") {
    if ((value as { type?: unknown }).type === "market") found.add("restaurants");
    // 128 A Studio page drawn around a screen that lists entries (sending a parcel lists the services, the ride the car types).
    const screen = (value as { screen?: unknown; body?: unknown }).body ? (value as { screen?: unknown }).screen : null;
    if (typeof screen === "string" && SCREEN_LISTS[screen]) found.add(SCREEN_LISTS[screen]);
    // 311 A store look's scene draws the shop's garments, whichever scene it is.
    if ((value as { type?: unknown }).type === "look_scene") found.add("products");
    // 128 A school's `school` element shows its classes' day and news: the school's lists.
    if ((value as { type?: unknown }).type === "school") found.add("school_news");
    for (const [key, item] of Object.entries(value)) {
      if (key === "source" && typeof item === "string") found.add(item);
      else sourcesIn(item, found);
    }
  }
  return found;
}
