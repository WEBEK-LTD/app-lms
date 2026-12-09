/**
 * 258 A link the app opens inside itself: a page on the app's own site that
 * never buys, pays or calls (App Store 3.1.1, Google Play payments). Used by
 * the custom app's editor (lib/custom-apps/editor.ts) and Studio's sign-in
 * Create account page (lib/studio/screens.ts).
 */

// What a link may never open, in the app's languages (English, Arabic, Turkish).
const SELLING =
  /(^|[^a-z])(checkout|cart|basket|payment|payments|pay|price|prices|pricing|buy|purchase|order|orders|subscribe|subscription|plans?|membership|shop|store|product|products|donate|tel|call|whatsapp|wc-api|wc-ajax|add-to-cart|odeme|sepet|satin-al|satinal|abonelik|abone-ol|magaza|fiyat|fiyatlar|siparis|urun|urunler|bagis)([^a-z]|$)|(الدفع|ادفع|شراء|اشتر|السلة|سلة التسوق|سلة-التسوق|اشتراك|متجر|اسعار|أسعار|الطلبات|المنتجات|تبرع|ödeme|satın|mağaza|sipariş|ürün|bağış)/;

// Queries that name a WordPress post or product by number: which page they open can't be read from the link.
const BY_NUMBER = new Set(["p", "page_id", "post", "product", "add-to-cart", "post_type", "attachment_id", "wc-api", "wc-ajax"]);

const host = (h: string) => h.toLowerCase().replace(/^www\./, "");

/** A part of the link as read, or null when its escapes are broken. */
function decoded(part: string): string | null {
  try {
    return decodeURIComponent(part.replace(/\+/g, " "));
  } catch {
    return null;
  }
}

/** A path on the app's site or a full https address on it; never a page that sells, pays or calls. */
export function siteLinkProblem(value: string, siteUrl: string): "site" | "selling" | null {
  if (!value) return null;
  let url: URL;
  let site: URL;
  try {
    site = new URL(siteUrl);
    if (value.startsWith("/") && !value.startsWith("//")) url = new URL(value, site);
    else url = new URL(value);
  } catch {
    return "site";
  }
  if (url.protocol !== "https:" || host(url.hostname) !== host(site.hostname) || url.username || url.password || url.port) return "site";
  for (const key of url.searchParams.keys()) if (BY_NUMBER.has(key.toLowerCase())) return "selling";
  const read = decoded(`${url.pathname}${url.search}${url.hash}`);
  if (read === null) return "site";
  if (SELLING.test(read.toLowerCase())) return "selling";
  return null;
}
