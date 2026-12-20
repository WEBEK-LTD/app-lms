/**
 * 277 How Google shows a page in its results, near enough to judge a title
 * and description before saving: Google cuts by width, not by letters. The
 * widths are the usual ones (Arial, as Google's results use): a desktop
 * title of about 600 pixels at 20px, a description of about 920 pixels at
 * 14px (two lines); on phones a title of two lines (about 660 pixels at 16px)
 * and a description of about 680 pixels. The admin measures with the
 * browser's own font metrics; without them (on the server) an average letter
 * width is used.
 */

export type SerpDevice = "desktop" | "mobile";

export interface SerpLimits {
  titleFont: string;
  titlePx: number;
  descriptionFont: string;
  descriptionPx: number;
}

export const SERP_LIMITS: Record<SerpDevice, SerpLimits> = {
  desktop: { titleFont: "20px Arial", titlePx: 600, descriptionFont: "14px Arial", descriptionPx: 920 },
  mobile: { titleFont: "16px Arial", titlePx: 660, descriptionFont: "14px Arial", descriptionPx: 680 },
};

export type Measure = (text: string, font: string) => number;

/** An average Arial letter is a little over half its size wide. */
export const estimateWidth: Measure = (text, font) => {
  const size = Number(/(\d+)px/.exec(font)?.[1] ?? 14);
  let width = 0;
  for (const ch of text) width += /[A-ZÇĞİÖŞÜ]/.test(ch) ? 0.66 : /[ilI.,'|:;!·]/.test(ch) ? 0.28 : ch === " " ? 0.28 : /[؀-ۿ]/.test(ch) ? 0.5 : 0.53;
  return width * size;
};

/** The text as Google would show it within `limit` pixels: whole words, then "…" when cut. */
export function fitWidth(text: string, font: string, limit: number, measure: Measure = estimateWidth): { text: string; cut: boolean; width: number } {
  const clean = text.replace(/\s+/g, " ").trim();
  const width = measure(clean, font);
  if (width <= limit) return { text: clean, cut: false, width };
  const ellipsis = measure(" …", font);
  const words = clean.split(" ");
  let shown = "";
  for (const word of words) {
    const next = shown ? `${shown} ${word}` : word;
    if (measure(next, font) + ellipsis > limit) break;
    shown = next;
  }
  if (!shown) {
    // One long word: cut it by letters.
    for (const ch of clean) {
      if (measure(shown + ch, font) + ellipsis > limit) break;
      shown += ch;
    }
  }
  return { text: `${shown.replace(/[\s,;:–-]+$/, "")} …`, cut: true, width };
}

/** The address line Google shows above the title: the site, then the path's parts. */
export function breadcrumbOf(url: string): { site: string; trail: string[] } {
  try {
    const u = new URL(url);
    return { site: u.hostname.replace(/^www\./, ""), trail: u.pathname.split("/").filter(Boolean).map((p) => decodeURIComponent(p)) };
  } catch {
    return { site: url, trail: [] };
  }
}
