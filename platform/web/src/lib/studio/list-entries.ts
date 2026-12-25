import type { Pickable, PickableEntry } from "../hosted/pages/pickable";
import type { ItemSource, ItemsQuery } from "../pages/types";

/**
 * What a list shows on Studio's canvas and in the market's phones: the
 * project's own entries; while it has none, the samples its kind gets, in
 * the order a list by price asks for. 295.9 A template of Yallapp's on
 * Studio Market shows its demo's content, where each list's answer is known
 * (`Pickable.lists`): the featured ones, a category's, those on sale, as the
 * demo's own app lists them.
 */

/** What a list asks for, whatever its length: `products|featured`, `products|c12|price_asc`. */
export function listKey(source: ItemSource, query: Partial<ItemsQuery> | null | undefined): string {
  const q = query ?? {};
  return [
    source,
    q.ids?.length ? `ids${q.ids.join(",")}` : "",
    q.category_id ? `c${q.category_id}` : "",
    q.featured ? "featured" : "",
    q.on_sale ? "sale" : "",
    q.max_price ? `max${q.max_price}` : "",
    q.sort && q.sort !== "newest" ? q.sort : "",
  ]
    .filter(Boolean)
    .join("|");
}

/** The most entries a list shows on the canvas. */
export const LIST_SHOWS = 6;

/** How many entries a list shows on the canvas. */
export function listCount(query: Partial<ItemsQuery> | null | undefined): number {
  return Math.max(1, Math.min(query?.limit ?? 4, LIST_SHOWS));
}

/** The entries a list shows, before it is cut to its length; none when there is neither an entry nor a sample. */
export function listEntries(pickable: Pickable, source: ItemSource | null | undefined, query: Partial<ItemsQuery> | null | undefined, lang: string): PickableEntry[] {
  if (!source) return [];
  const own = entriesOf(pickable, source);
  const known = pickable.lists?.[listKey(source, query)];
  if (known) return known.flatMap((id) => own.find((e) => e.id === id) ?? []);
  return own.length ? own : samplesInOrder((pickable.samples?.[lang] ?? pickable.samples?.en)?.[source] ?? [], query?.sort);
}

/** A source's own entries, without those only an element names. */
export function entriesOf(pickable: Pickable, source: ItemSource): PickableEntry[] {
  const own = pickable.items[source] ?? [];
  return own.some((e) => e.aside) ? own.filter((e) => !e.aside) : own;
}

/** 295.7 The entries in the order a list by price asks for, as the app's list has them (a showroom's cars by the day under Rent); without `amount`, as they are. */
export function samplesInOrder<T extends PickableEntry>(samples: T[], sort: string | undefined): T[] {
  if ((sort !== "price_asc" && sort !== "price_desc") || samples.some((s) => typeof s.amount !== "number")) return samples;
  const dir = sort === "price_asc" ? 1 : -1;
  return [...samples].sort((a, b) => (a.amount! - b.amount!) * dir);
}

/** 211 How many of the products have each value of a spec, the most first (the spec filter's chips). */
export function specCounts(products: readonly Pick<PickableEntry, "specs">[], key: string): [value: string, count: number][] {
  const counts = new Map<string, number>();
  for (const e of products) {
    const v = e.specs?.find((s) => s.key === key)?.value;
    if (v) counts.set(v, (counts.get(v) ?? 0) + 1);
  }
  return [...counts.entries()].sort((a, b) => b[1] - a[1]);
}
