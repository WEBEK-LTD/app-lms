import type { StoreBillingItem, StoreProduct, StoreProductSync } from "../data/types";
import type { PlatformCourse } from "./items";

/** 100.7 What In-app purchases shows, in the dashboard and in Yallapp Business: the list of what is sold, and each product's state in a store. */

/** 100.7 What a listed course or plan holds, for its forms. */
export interface ItemValues {
  kind: "course" | "membership";
  itemId: string;
  title: string;
  price: string;
  currency: string;
  period: "month" | "year" | null;
  courseIds: number[];
}

/** 100.7 One line of the app's list: a school's course (with the owner's change, if any) or a course or plan the owner listed. */
export interface ListedRow {
  values: ItemValues;
  /** The price on the site, null when the school gives none. */
  sitePrice: string | null;
  fromSchool: boolean;
  state: "sold" | "stopped" | "no_price";
  /** The owner listed it (a change of a school's course too). */
  listed: boolean;
}

const priced = (price: string | null | undefined) => Boolean(price && Number(price) > 0);

export function listedRows(items: StoreBillingItem[], school: PlatformCourse[] | null, defaultCurrency: string): ListedRow[] {
  const valuesOf = (i: StoreBillingItem): ItemValues => ({ kind: i.kind, itemId: i.itemId, title: i.title, price: priced(i.price) ? i.price : "", currency: i.currency, period: i.period, courseIds: i.courseIds });
  const rows: ListedRow[] = [];
  const seen = new Set<string>();
  for (const course of school ?? []) {
    const item = items.find((i) => i.kind === "course" && i.itemId === String(course.id)) ?? null;
    seen.add(`course:${course.id}`);
    const own = item && priced(item.price) ? item : null;
    const sitePrice = own ? own.price : course.price;
    rows.push({
      values: own ? valuesOf(own) : { kind: "course", itemId: String(course.id), title: course.title, price: course.price ?? "", currency: course.currency ?? item?.currency ?? defaultCurrency, period: null, courseIds: [course.id] },
      sitePrice,
      fromSchool: true,
      state: item && !item.active ? "stopped" : priced(sitePrice) ? "sold" : "no_price",
      listed: Boolean(item),
    });
  }
  for (const item of items) {
    if (seen.has(`${item.kind}:${item.itemId}`)) continue;
    rows.push({ values: valuesOf(item), sitePrice: priced(item.price) ? item.price : null, fromSchool: false, state: item.active ? "sold" : "stopped", listed: true });
  }
  return rows;
}

/** A product in a store: on sale, waiting to be sent there, refused, stopped, or no key to that store. */
export type StoreState = "waiting" | "synced" | "failed" | "stopped" | "no_key";

export function storeStateOf(product: StoreProduct, sync: StoreProductSync | null, hasKey: boolean): StoreState {
  if (!hasKey) return "no_key";
  if (!product.active) return sync?.status === "stopped" || !sync ? "stopped" : "waiting";
  if (!sync) return "waiting";
  if (sync.status === "failed") return "failed";
  return product.updatedAt.getTime() > Date.parse(sync.at) ? "waiting" : "synced";
}

const ERROR_CODES = ["google_key", "google_refused", "google_not_found", "google_failed", "google_invalid", "apple_refused", "apple_not_found", "apple_no_app", "apple_failed", "apple_invalid", "unreadable"] as const;

/** A store error code as a key of its text; an unknown one reads as the store not answering. */
export function storeErrorKey(code: string, which: "google" | "apple") {
  const known = (ERROR_CODES as readonly string[]).includes(code) ? (code as (typeof ERROR_CODES)[number]) : which === "google" ? "google_failed" : "apple_failed";
  return `inapp.known.errors.${known}` as const;
}
