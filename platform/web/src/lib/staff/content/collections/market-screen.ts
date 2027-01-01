import type { Action, StudioNode, StudioPage, Translations } from "../../../pages/types";
import type { DesignFilePage } from "../../../studio/design-file";

/** 326 What a Studio page says and shows, read from its design, for the phone's review of a template. */

/** The names a design's words are under, in its elements, its header and what they hold. */
const WORDS = new Set(["text", "title", "heading", "subheading", "subtitle", "caption", "label", "quote", "description", "placeholder", "question", "answer", "badge_text", "button", "note", "line", "detail", "value", "message"]);

export interface ScreenText {
  text: string;
  /** The design has other languages for its words, and not this one. */
  missing: boolean;
  /** Where its touch goes: a page's address, a screen, a link. */
  opens: string | null;
}

const opensOf = (action: unknown): string | null => {
  const a = action as Partial<Record<keyof Action | "page_slug" | "screen" | "url" | "type", unknown>> | null;
  if (!a || typeof a !== "object" || a.type === "none") return null;
  const to = a.page_slug ?? a.url ?? a.screen ?? a.type;
  return typeof to === "string" ? to : null;
};

/** Every word of the page in one language (`main`: the design's own), from top to bottom; the page's name first. */
export function screenTexts(page: DesignFilePage, lang: string, main: string): ScreenText[] {
  const out: ScreenText[] = [];
  const say = (value: unknown, own: unknown, others: boolean, opens: string | null) => {
    const text = typeof own === "string" && own.trim() ? own : typeof value === "string" ? value : "";
    if (text.trim()) out.push({ text: text.trim(), missing: others && !(typeof own === "string" && own.trim()), opens });
  };
  const walk = (value: unknown): void => {
    if (Array.isArray(value)) return value.forEach(walk);
    if (!value || typeof value !== "object") return;
    const one = value as Record<string, unknown> & { translations?: Translations };
    const other = one.translations?.[lang];
    const opens = opensOf(one.action);
    for (const [key, inside] of Object.entries(one)) {
      if (key === "translations" || key === "action") continue;
      if (typeof inside === "string") {
        if (WORDS.has(key)) say(inside, other?.[key], lang !== main && Object.keys(one.translations ?? {}).length > 0, opens);
      } else walk(inside);
    }
  };
  say(page.title, page.translations?.[lang]?.title, false, null);
  walk(page.studio.header);
  walk(page.studio.body);
  return out;
}

/** Every picture on the page, its slides' and galleries' too. */
export function screenPictures(page: StudioPage): string[] {
  const out = new Set<string>();
  const walk = (value: unknown): void => {
    if (Array.isArray(value)) return value.forEach(walk);
    if (!value || typeof value !== "object") return;
    for (const [key, inside] of Object.entries(value)) {
      if (typeof inside !== "string") walk(inside);
      else if (/^(image_url|image_background_url|logo_url|photo_url|poster_url|avatar_url)$/.test(key) && inside) out.add(inside);
    }
  };
  walk(page);
  return [...out];
}

export interface ElementColours {
  text: string;
  colour: string | null;
  background: string | null;
}

/** The colours its elements set themselves, by day or by night (a night colour that isn't set is the day's). */
export function coloursOf(page: StudioPage, dark: boolean): { background: string | null; elements: ElementColours[] } {
  const elements: ElementColours[] = [];
  const pick = (day: string | null | undefined, night: string | null | undefined) => (dark ? (night ?? day) : day) ?? null;
  const gradient = (n: StudioNode) => (n.gradient ? `${n.gradient.from} → ${n.gradient.to}` : null);
  const walk = (n: StudioNode, behind: string | null) => {
    const own = pick(n.background, n.dark_background) ?? gradient(n);
    const colour = pick(n.color, n.dark_color);
    const background = own ?? behind;
    if (colour || own) elements.push({ text: n.text?.slice(0, 60) || n.title?.slice(0, 60) || n.name || n.icon || n.type, colour, background });
    for (const child of n.children ?? []) walk(child, background);
    if (n.card) walk(n.card, background);
  };
  const background = pick(page.background, page.dark_background);
  if (page.header) elements.push({ text: page.header.title || page.header.type, colour: pick(page.header.color, page.header.dark_color), background: pick(page.header.background, page.header.dark_background) ?? background });
  walk(page.body, background);
  return { background, elements };
}
