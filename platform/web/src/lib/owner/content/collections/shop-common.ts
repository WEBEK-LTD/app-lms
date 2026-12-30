import { actingNow } from "../../../auth/acting";
import { listBoutiques } from "../../../catalog/boutiques";
import { formatCents } from "../../../catalog/money";
import { catalogSettings } from "../../../catalog/settings";
import { servedPrice } from "../../../catalog/variants";
import type { App, CatalogProduct } from "../../../data/types";
import { platformDefinition } from "../../../hosted/connectors/platforms";
import { appLanguageName } from "../../../i18n/language-names";
import { sumFor } from "../../../i18n/sums";
import { price } from "../build";
import type { Content, Line, Option, Runs, Status, Tone } from "../types";

/** 315 What the shop's collections share: whose app it is, its money, its products by their ID and the boxes that choose them. */

/** Its products are kept in Yallapp. */
export const isCatalog = (app: App) => app.connector?.kind === "catalog";
export const isRestaurant = (app: App) => app.vertical === "restaurant";
export const isShop = (app: App) => isCatalog(app) && !isRestaurant(app);
export const isStore = (app: App) => app.appType === "store";
/** A store whose products come from a platform (Shopify, Salla, Wix…). */
export const isConnected = (app: App) => isStore(app) && (app.connector?.kind === "shopify" || app.connector?.kind === "platform");
/** A store Yallapp serves itself: its own products, or a platform's. */
export const isHosted = (app: App) => isStore(app) && (isCatalog(app) || isConnected(app));

export const kindOf = (c: Content) => ({ kind: isRestaurant(c.app) ? "restaurant" : "shop" });
export const platformOf = (app: App): string => (app.connector?.kind === "shopify" ? "Shopify" : app.connector?.kind === "platform" ? (platformDefinition(app.connector.platform)?.name ?? app.connector.platform) : "");

export const currencyOf = (c: Content) => catalogSettings(c.app).currency;
export const money = (c: Content, cents: number | null | undefined) => price(c, cents, currencyOf(c));
export const languageName = (c: Content, code: string) => appLanguageName(code, c.lang);

/** What the app sells it for: from its cheapest size to its dearest. */
export function priceOf(c: Content, p: CatalogProduct): string {
  const { low, high } = servedPrice(p);
  return low === high ? money(c, low)! : `${money(c, low)} – ${money(c, high)}`;
}

export const pictureOf = (c: Content, p: Pick<CatalogProduct, "imageAssetIds"> | null | undefined) => c.asset(p?.imageAssetIds[0]);
export const productsOf = (c: Content) => c.store.listCatalogProducts(c.app.id);
export const productLine = (c: Content, p: CatalogProduct | undefined, id: number): Line => (p ? { title: p.name, amount: priceOf(c, p), image: pictureOf(c, p) } : { title: `#${id}` });

export const boutiquesOf = (c: Content) => (isShop(c.app) ? listBoutiques(c.store, c.app.id) : Promise.resolve([]));

/** Boxes of entries by their ID: each is `<name>_<id>` in the phone's form. */
export const boxes = (name: string, list: readonly { id: number; name: string }[]): Option[] => list.map((x) => ({ value: `${name}_${x.id}`, label: x.name }));
export const ticked = (name: string, ids: readonly number[] | null | undefined): Record<string, string> => Object.fromEntries((ids ?? []).map((id) => [`${name}_${id}`, "on"]));
/** The ones ticked, sent as the dashboard's boxes are: `name` once for each. */
export function sendTicked(data: FormData, values: Record<string, string>, name: string, as = name): void {
  data.delete(as);
  for (const [key, value] of Object.entries(values)) {
    if (!key.startsWith(`${name}_`)) continue;
    data.delete(key);
    if (value === "on") data.append(as, key.slice(name.length + 1));
  }
}

export const byId = (list: readonly { id: number; name: string }[]): Option[] => list.map((x) => ({ value: String(x.id), label: x.name }));
export const on = (yes: boolean | null | undefined) => (yes ? "on" : "");
export const dayValue = (d: Date | null | undefined) => (d ? d.toISOString().slice(0, 10) : "");
export const state = (label: string, tone: Tone): Status => ({ label, tone });

/** The app an action runs for, inside it. */
export const actingApp = (): App => {
  const acting = actingNow();
  if (acting?.kind !== "client" || !acting.context.app) throw new Error("No app is acting.");
  return acting.context.app;
};

/** An amount beside a name in a list of choices. */
export const priced = (c: Content, name: string, cents: number) => `${name} · ${sumFor(c.lang, formatCents(cents, currencyOf(c), c.lang))}`;

/** What an action says of a row or a box by the dashboard's own name (`slot2`), said at the phone's field that has it. */
export const saidAt = (run: Runs, names: readonly (readonly [RegExp, string])[]): Runs => async (data, owner) => {
  const said = await run(data, owner);
  if (!said?.errors) return said;
  const errors: Record<string, string> = {};
  for (const [key, text] of Object.entries(said.errors)) errors[names.find(([name]) => name.test(key))?.[1] ?? key] ??= text;
  return { ...said, errors };
};
