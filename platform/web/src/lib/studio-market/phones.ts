import { appUrl } from "../env";
import type { CoverView } from "./catalog";
import { SHARED_CONTENT } from "./catalog";
import { demoContent } from "./demo-contents";
import { contentFor, type PhoneContent, type PhonePage } from "./phone-contents";
import { phoneWords, type PhoneWords } from "./phone-words";
import { sharedSamples } from "./shared-samples";

/**
 * 295.9 What the phones of one of the market's pages show and say, given
 * once for the page (components/studio-market/phone.tsx `MarketPhones`):
 * each content its templates show (`CoverView.content`), and the canvas's
 * words, in the languages its phones are in, and only what they draw.
 */
export interface PhonesData {
  /** By whose content, then by language. */
  contents: Partial<Record<string, Partial<Record<string, PhoneContent>>>>;
  /** By language. */
  words: Partial<Record<string, PhoneWords>>;
  /** 295.11 The site's address, which its own pictures' begin with in a design (phone-pictures.ts). */
  site: string;
}

/** A page's phones: each in its own language; `langs`: in any of these, as a template's page shows its app. */
export interface PhonesShown {
  views: readonly (CoverView | null | undefined)[];
  langs?: readonly string[];
}

async function contentOf(key: string, lang: string, pages: readonly PhonePage[], now: Date): Promise<PhoneContent | null> {
  const known = lang === "ar" || lang === "tr" ? lang : "en";
  const content = await (key === SHARED_CONTENT ? sharedSamples(known, now) : demoContent(key, known));
  if (!content) return null;
  // 295.13 Loaded for a page that shows one alone: the app's words come with them (lib/i18n/app-strings.json).
  const own = pages.flatMap(({ plain }) => (plain?.look === "own" && plain.id ? [plain.id] : []));
  const screens = own.length ? (await import("./screen-samples")).screenSamples(own, key, known, now) : undefined;
  return { ...contentFor(content, pages), ...(screens ? { screens } : {}) };
}

export async function phonesFor(shown: readonly PhonesShown[], now: Date): Promise<PhonesData> {
  const pages = new Map<string, Map<string, PhonePage[]>>();
  for (const { views, langs = [] } of shown)
    for (const view of views) {
      if (!view) continue;
      for (const lang of new Set<string>([view.lang, ...langs])) {
        const byContent = pages.get(lang) ?? new Map<string, PhonePage[]>();
        pages.set(lang, byContent);
        byContent.set(view.content, [...(byContent.get(view.content) ?? []), { page: view.page, drawn: Boolean(view.screen?.drawing), plain: view.screen?.plain ?? null }]);
      }
    }
  const out: PhonesData = { contents: {}, words: {}, site: appUrl() };
  for (const [lang, byContent] of pages) {
    out.words[lang] = phoneWords(lang, [...byContent.values()].flat().map((p) => p.page));
    for (const [key, drawn] of byContent) {
      const content = await contentOf(key, lang, drawn, now);
      if (content) (out.contents[key] ??= {})[lang] = content;
    }
  }
  return out;
}
