/**
 * What a link the owner sets may never open in the app: a page to buy, pay,
 * order or call (App Store 3.1.1, Google Play payments). Used by a custom
 * app's links (lib/custom-apps/editor.ts) and the sign-in screen's Create
 * account (lib/studio/screens.ts); the WordPress plugin checks the same
 * (Studio_Screens::selling_url).
 */

/** English words, whole: `/my-cart/` and `/cart` but not `/cartography/`. */
const SELLING_EN =
  /(^|[^a-z])(checkout|cart|basket|payment|payments|pay|price|prices|pricing|buy|purchase|order|orders|subscribe|subscription|plans?|membership|shop|store|product|products|donate|tel|call|whatsapp)([^a-z]|$)/;

/** Turkish words at the start of a word, with their endings (`sepetim`, `ödemeler`, `satın-al`). */
const TR_LETTER = "a-zçğıöşüâîû";
const SELLING_TR = new RegExp(
  `(^|[^${TR_LETTER}])(sepet|ödeme|odeme|satın|satin|mağaza|magaza|abone|sipariş|siparis|fiyat|ürün|urun|bağış|bagis|kasa)([${TR_LETTER}]*)([^${TR_LETTER}]|$)`,
);

/** Arabic words, whole, with a leading "the", "and", "with" or "for" (`السلة`, `للدفع`). */
const SELLING_AR =
  /(^|[^؀-ۿ])(?:و|ف|ب|ل)?(?:ال|لل)?(سلة|سله|عربة|عربه|دفع|ادفع|الدفع|شراء|اشتر|اشتري|اشترِ|متجر|اشتراك|اشتراكات|طلب|طلبات|سعر|أسعار|اسعار|منتج|منتجات|تبرع|اتصل|واتساب|باقات|سداد)([^؀-ۿ]|$)/;

/**
 * Query keys that open a post, a product or a cart by its number or name on a
 * WordPress site (`?page_id=12`, `?p=12`, `?add-to-cart=12`): the page can't
 * be told from its address, so it is never one the app opens.
 */
const OPAQUE_KEYS = new Set(["p", "page_id", "post", "post_id", "attachment_id", "preview_id", "post_type", "name", "pagename", "product", "product_id", "product_cat", "add-to-cart", "add_to_cart", "wc-ajax", "wc-api", "edd_action", "download_id", "level", "plan", "pmpro_level", "membership"]);

/**
 * `%XX` escapes decoded where they can be, never throwing on a bad one
 * (`%zz`, a broken UTF-8 sequence): each run of escapes is decoded on its
 * own, and a run that isn't valid stays as it is. Twice, for an address
 * escaped twice.
 */
export function safeDecode(value: string): string {
  let out = value;
  for (let i = 0; i < 2; i++) {
    const next = out.replace(/(?:%[0-9a-f]{2})+/gi, (run) => {
      try {
        return decodeURIComponent(run);
      } catch {
        return run;
      }
    });
    if (next === out) break;
    out = next;
  }
  return out;
}

/** Whether an address's path, query or fragment names a page to buy, pay, order or call, in English, Arabic or Turkish, or opens a page by its number. */
export function isSellingUrl(url: URL): boolean {
  for (const key of url.searchParams.keys()) {
    if (OPAQUE_KEYS.has(safeDecode(key).trim().toLowerCase())) return true;
  }
  const text = safeDecode(`${url.pathname}${url.search.replace(/\+/g, " ")}${url.hash}`)
    .normalize("NFC")
    .toLocaleLowerCase("tr")
    .replace(/i̇/g, "i");
  const latin = text.replace(/ı/g, "i");
  return SELLING_EN.test(text) || SELLING_EN.test(latin) || SELLING_TR.test(text) || SELLING_AR.test(text.replace(/[ً-ْـ]/g, ""));
}

const bareHost = (h: string) => h.toLowerCase().replace(/^www\./, "");

/** Whether `url` is on the same site as `siteUrl` (`www.` or not). */
export function sameSite(url: URL, siteUrl: string): boolean {
  try {
    return bareHost(url.hostname) === bareHost(new URL(siteUrl).hostname);
  } catch {
    return false;
  }
}

/**
 * A link the app may open: an https address on the app's own site (a path
 * on it too, when `paths` is on); never a page that sells, pays or calls.
 * `site`: not on the site, not https, or not an address at all.
 */
export function siteLinkProblem(value: string, siteUrl: string | null | undefined, options: { paths?: boolean } = {}): "site" | "selling" | null {
  if (!value) return null;
  if (!siteUrl) return "site";
  let url: URL;
  try {
    const site = new URL(siteUrl);
    if (options.paths && value.startsWith("/") && !value.startsWith("//") && !value.startsWith("/\\")) url = new URL(value, site);
    else url = new URL(value);
  } catch {
    return "site";
  }
  if (url.protocol !== "https:" || !sameSite(url, siteUrl) || url.username || url.password || (url.port && url.port !== "443")) return "site";
  if (isSellingUrl(url)) return "selling";
  return null;
}
