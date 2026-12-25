import { returnDays } from "../../catalog/returns";
import { catalogSettings } from "../../catalog/settings";
import type { App } from "../../data/types";
import { plainText } from "../../news/html";
import { shopTypeOfDesign } from "../../studio/shop-types";

/**
 * 295.10 What the app's page of a product says of it beside its name: its
 * photos, choices, description, measures and what goes with it. For the
 * product page's elements on Studio's canvas and in the market's phones
 * (components/studio/product-page.tsx), which showed any product with a
 * linen dress's sizes and words.
 */
export interface ProductPage {
  /** Its entry in the products' list. */
  id: string;
  /** Its price when the page opens (the variation's the shop chose for it), and the one before a sale. */
  price: string;
  was?: string;
  /** The lowest of its prices, while no choice is made when the page opens ("From …"). */
  from?: string;
  images: string[];
  /** `gone`: sold out with the other choices as they are; `chosen`: the option the page opens with. */
  choices: { name: string; options: { label: string; swatch?: string; gone?: true }[]; chosen?: number }[];
  /** Its description, a paragraph each. */
  text: string[];
  /** "W 220 × D 95 × H 82 cm". */
  size?: string;
  /** "Made in 7–10 days". */
  made?: string;
  /** Its specifications, then its facts. */
  details: { label: string; value: string }[];
  /** The entries it goes with: the app's "You may also like" and "Complete the look". */
  related: string[];
  look: string[];
  /** What the shop says under any of its products: within how many days it takes one back, and that installments are coming. */
  returnDays?: number;
  installmentsSoon?: true;
}

type Json = Record<string, unknown>;
const list = (v: unknown): Json[] => (Array.isArray(v) ? (v as Json[]).filter((x) => x && typeof x === "object") : []);
const words = (v: unknown): string => (typeof v === "string" ? v.trim() : "");

interface Variation {
  attributes: Record<string, string>;
  price: { amount: number; formatted: string; was: string };
  gone: boolean;
}

function priceOf(v: unknown): Variation["price"] {
  const p = (v && typeof v === "object" ? v : {}) as Json;
  return { amount: Number(p.amount), formatted: words(p.formatted), was: p.on_sale === true ? words(p.regular_formatted) : "" };
}

/** As the app matches a variation with what is chosen (`ProductVariation.matches`): one without a value for a choice goes with any. */
const matches = (v: Variation, chosen: Record<string, string>) => Object.entries(v.attributes).every(([slug, value]) => !value || chosen[slug] === value);

/** The app API's own answer for a product (`GET /store/products/{id}`) as its page opens on it; null for anything else. */
export function productPageOf(body: unknown, app: App): ProductPage | null {
  if (!body || typeof body !== "object" || (body as Json).id === undefined) return null;
  const x = body as Json;
  const attributes = list(x.attributes).map((a) => ({
    slug: words(a.slug),
    name: words(a.name),
    choice: a.variation === true,
    options: list(a.options).map((o) => ({ value: words(o.value), label: words(o.label) || words(o.value), swatch: words(o.swatch) })),
  }));
  const choices = attributes.filter((a) => a.choice && a.options.length > 0);
  const variations = list(x.variations).map((v): Variation => ({
    attributes: Object.fromEntries(Object.entries((v.attributes ?? {}) as Json).map(([slug, value]) => [slug, words(value)])),
    price: priceOf(v.price),
    gone: v.stock_status === "out_of_stock",
  }));
  const defaults = (x.default_attributes ?? {}) as Json;
  const chosen = Object.fromEntries(choices.flatMap((a) => (a.options.some((o) => o.value === defaults[a.slug]) ? [[a.slug, words(defaults[a.slug])]] : [])));
  const open = choices.every((a) => chosen[a.slug]) ? variations.find((v) => matches(v, chosen)) : undefined;
  const soldOut = (slug: string, value: string) => {
    const those = variations.filter((v) => matches(v, { ...chosen, [slug]: value }));
    return those.length > 0 && those.every((v) => v.gone);
  };
  const price = open?.price ?? priceOf(x.price);
  const lowest = open || !variations.length ? null : [...variations].sort((a, b) => a.price.amount - b.price.amount)[0]!.price.formatted;
  const images = list(x.images).flatMap((i) => (words(i.url) ? [words(i.url)] : []));
  const text = [x.short_description_html, x.description_html].flatMap((html) => (typeof html === "string" ? html.split(/<\/p>/i) : [])).map(plainText).filter(Boolean);
  const size = words((x.dimensions as Json | null | undefined)?.text);
  const made = words((x.make_days as Json | null | undefined)?.text);
  const days = returnDays(catalogSettings(app));
  return {
    id: String(x.id),
    price: price.formatted,
    ...(price.was ? { was: price.was } : {}),
    ...(lowest ? { from: lowest } : {}),
    images: images.length ? images : words(x.image_url) ? [words(x.image_url)] : [],
    choices: choices.map((a) => {
      const at = a.options.findIndex((o) => o.value === chosen[a.slug]);
      return {
        name: a.name,
        options: a.options.map((o) => ({ label: o.label, ...(o.swatch ? { swatch: o.swatch } : {}), ...(soldOut(a.slug, o.value) ? { gone: true as const } : {}) })),
        ...(at < 0 ? {} : { chosen: at }),
      };
    }),
    text,
    ...(size ? { size } : {}),
    ...(made ? { made } : {}),
    details: [...list(x.specs).map((s) => ({ label: words(s.label), value: words(s.value) })), ...attributes.filter((a) => !a.choice && a.options.length > 0).map((a) => ({ label: a.name, value: a.options.map((o) => o.label).join(", ") }))],
    related: list(x.related).map((r) => String(r.id)),
    look: list(x.complete_look).map((r) => String(r.id)),
    ...(days ? { returnDays: days } : {}),
    ...(shopTypeOfDesign(app.design)?.installmentsSoon ? { installmentsSoon: true as const } : {}),
  };
}
