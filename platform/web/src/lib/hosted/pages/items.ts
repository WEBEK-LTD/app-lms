import type { DataStore } from "../../data/store";
import type { Action, ItemSource, ItemsQuery } from "../../pages/types";

/** One card in a list block (`Item` in docs/api/openapi.yaml), the same shape for every source. */
export interface Item {
  source: ItemSource;
  id: string;
  title: string;
  subtitle?: string | null;
  image_url?: string | null;
  price_label?: string | null;
  /**
   * 161 The price as amounts and a currency (`ItemPrice`: `amount`,
   * `currency`, `formatted`, a range's `max_amount`), with the same in the
   * customer's currency (`display`, and its words as `display.label`);
   * missing without one. `price_label` stays, for older apps.
   */
  price?: Record<string, unknown>;
  badge?: string | null;
  /** 128.8 A course's average rating, 0 to 5; null without reviews. */
  rating?: number | null;
  /** 131 A product's sale (`ProductSale`): was and now, the share off, when it ends and what's left. */
  sale?: Record<string, unknown> | null;
  /** 289.14 A product's "Buy X, get Y" offer (`ProductOffer`), for a card's `offer` element. */
  offer?: Record<string, unknown> | null;
  /** 289.16 A product's group deal (`ProductGroupDeal`), for a card's `group_price` element. */
  group_deal?: Record<string, unknown> | null;
  favorited?: boolean;
  /** 258 B A course's first category (a card's `tag`), whether the student is enrolled (`enrolled`) and its short line (`line`), as the WordPress plugin sends them. */
  tag?: string | null;
  enrolled?: boolean;
  line?: string | null;
  action?: Action;
}

export interface ItemSourceContext {
  appId: string;
  /** The signed-in customer, as a string, or null. */
  userId: string | null;
  /** The language the app asked for (already one the app has turned on). */
  lang: string;
  /** The request's data store. */
  store: DataStore;
  /** 110 The request's time (a restaurant open now comes first); now when left out. */
  now?: Date;
}

export type ItemResolver = (ctx: ItemSourceContext, query: ItemsQuery) => Promise<Item[]>;

/**
 * Lists the hosted API fills from the platform's own data, by source (for
 * example `listings` for Real estate apps). Courses and products come from
 * the app's connector instead. A list block whose source has no resolver is
 * left out of the page.
 */
const resolvers = new Map<ItemSource, ItemResolver>();

export function registerItemSource(source: ItemSource, resolver: ItemResolver): void {
  resolvers.set(source, resolver);
}

export function itemResolver(source: ItemSource): ItemResolver | null {
  return resolvers.get(source) ?? null;
}

/** For tests. */
export function unregisterItemSource(source: ItemSource): void {
  resolvers.delete(source);
}
