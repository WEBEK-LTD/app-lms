import type { Lang } from "@/i18n/config";
import type { AppScreen } from "@/lib/marketing";

/**
 * 322 The blog's articles (/blog/<slug>), each in English, Arabic and
 * Turkish: the answer to one thing people search for ("turn a WordPress site
 * into an app"), in plain words. One file per article in this folder, listed
 * in index.ts. A text says only what Yallapp does as the site's own pages and
 * guides say it: never a customer, a number or a price that isn't there.
 */

export interface BlogText {
  /** The page's heading. */
  title: string;
  /** The title in search results, without " · Yallapp": 20 to 50 characters. */
  metaTitle: string;
  /** 70 to 160 characters. */
  description: string;
  /** What people type to find it, in this language. */
  keyword: string;
  /** Two or three sentences that already answer the question: what an answer engine quotes. */
  intro: string;
  /** Markdown (lib/content/markdown.ts), every part under a `##` heading. */
  body: string;
  faq: { q: string; a: string }[];
}

export interface BlogPost {
  slug: string;
  /** The day it was published and, once its text changed, the day it did (YYYY-MM-DD). */
  published: string;
  updated?: string;
  /** The app's screen beside the title. */
  screen: AppScreen;
  /** The site's own pages about it, by their English address: a solution, a guide, a story or a page of the menus. */
  related: string[];
  text: Record<Lang, BlogText>;
}
