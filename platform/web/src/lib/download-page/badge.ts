import { readableOn as textOn } from "../app/setup";
import { STORES } from "../brands";
import type { DownloadPageLang } from "../data/types";
import type { StoreLinksView } from "./page";
import { DOWNLOAD_WORDS } from "./words";

/**
 * 262 The badge an owner puts on their own website, linking to the app's
 * download page: an SVG in the app's colour with "Get the app" over the
 * app's name, and the marks of the stores the app is live on (docs/BRAND.md,
 * "Third-party brand marks"). Drawn as an image (an <img> on their site),
 * so it uses the visitor's system font and nothing from elsewhere; its size
 * is worked out here, so the embed code can give it.
 */

export const BADGE_HEIGHT = 56;
const PAD = 16;
const MARK = 20;
const MARK_GAP = 8;
const TEXT_GAP = 12;
const NAME_SIZE = 17;
const LINE_SIZE = 11.5;
/** The longest name on a badge, in characters (longer names end in "…"). */
export const BADGE_NAME_MAX = 26;

/** A text's width in a system sans-serif, a little over rather than under. */
export function textWidth(text: string, size: number, bold = false): number {
  let em = 0;
  for (const char of text) {
    if (/[؀-ۿ]/.test(char)) em += 0.52;
    else if (char === " ") em += 0.28;
    else if (/[iljtfrI.,:;'!|]/.test(char)) em += 0.32;
    else if (/[mwMW@]/.test(char)) em += 0.88;
    else if (/[A-Z]/.test(char)) em += 0.68;
    else if (/[0-9]/.test(char)) em += 0.58;
    else em += 0.57;
  }
  return Math.ceil(em * size * (bold ? 1.07 : 1));
}

export function badgeName(name: string): string {
  const chars = [...name.trim()];
  return chars.length > BADGE_NAME_MAX ? `${chars.slice(0, BADGE_NAME_MAX - 1).join("").trim()}…` : chars.join("");
}

const escapeXml = (text: string) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** The stores whose marks the badge shows: those the app is live on. */
function marksOf(links: StoreLinksView): ("app_store" | "google_play")[] {
  return [...(links.appStore ? (["app_store"] as const) : []), ...(links.googlePlay ? (["google_play"] as const) : [])];
}

export function badgeSize(name: string, lang: DownloadPageLang, links: StoreLinksView): { width: number; height: number } {
  const words = DOWNLOAD_WORDS[lang];
  const marks = marksOf(links).length;
  const marksWidth = marks ? marks * MARK + (marks - 1) * MARK_GAP + TEXT_GAP : 0;
  const text = Math.max(textWidth(badgeName(name), NAME_SIZE, true), textWidth(words.badgeLine, LINE_SIZE));
  return { width: PAD + marksWidth + text + PAD + 2, height: BADGE_HEIGHT };
}

/** The badge's SVG file. */
export function badgeSvg(input: { name: string; colour: string; lang: DownloadPageLang; links: StoreLinksView }): string {
  const { lang, links } = input;
  const words = DOWNLOAD_WORDS[lang];
  const name = badgeName(input.name);
  const { width, height } = badgeSize(input.name, lang, links);
  const fill = /^#[0-9a-f]{6}$/i.test(input.colour) ? input.colour : "#0E0D24";
  const ink = textOn(fill);
  const rtl = lang === "ar";
  const marks = marksOf(links);
  const marksWidth = marks.length ? marks.length * MARK + (marks.length - 1) * MARK_GAP : 0;
  const markStart = rtl ? width - PAD - marksWidth : PAD;
  const drawn = marks
    .map((store, i) => {
      const mark = STORES[store].mark!;
      const [, , w = "24", h = "24"] = mark.viewBox.split(/\s+/);
      const x = markStart + i * (MARK + MARK_GAP);
      const scale = MARK / Math.max(Number(w), Number(h));
      return `<g transform="translate(${x} ${(height - MARK) / 2}) scale(${scale.toFixed(4)})"><path d="${mark.path}"/></g>`;
    })
    .join("");
  const textX = rtl ? width - PAD - (marks.length ? marksWidth + TEXT_GAP : 0) : PAD + (marks.length ? marksWidth + TEXT_GAP : 0);
  const font = rtl ? "'Segoe UI', Tahoma, 'Geeza Pro', 'Noto Sans Arabic', Arial, sans-serif" : "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";
  const label = escapeXml(words.badgeAlt(input.name.trim()));
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${label}">`,
    `<title>${label}</title>`,
    `<rect width="${width}" height="${height}" rx="14" fill="${fill}"/>`,
    `<g fill="${ink}">${drawn}</g>`,
    // A right-to-left line starts at its right: both ways the text starts at textX, and "end" would send the Arabic one out of the badge.
    `<g fill="${ink}" font-family="${font}" text-anchor="start"${rtl ? ' direction="rtl"' : ""}>`,
    `<text x="${textX}" y="23" font-size="${LINE_SIZE}" font-weight="500" opacity="0.82">${escapeXml(words.badgeLine)}</text>`,
    `<text x="${textX}" y="42" font-size="${NAME_SIZE}" font-weight="700">${escapeXml(name)}</text>`,
    `</g>`,
    `</svg>`,
  ].join("");
}

/** The HTML an owner pastes into their own website: the badge, linking to the page. */
export function embedSnippet(input: { pageUrl: string; badgeUrl: string; name: string; lang: DownloadPageLang; links: StoreLinksView }): string {
  const { width, height } = badgeSize(input.name, input.lang, input.links);
  const alt = escapeXml(DOWNLOAD_WORDS[input.lang].badgeAlt(input.name.trim()));
  const lang = input.lang === "en" ? "" : `?lang=${input.lang}`;
  return `<a href="${escapeXml(input.pageUrl)}${lang}" target="_blank" rel="noopener"><img src="${escapeXml(input.badgeUrl)}${lang}" alt="${alt}" width="${width}" height="${height}" style="border:0"></a>`;
}
