import { messagesFor } from "@/i18n";
import { LANGS, type Lang } from "@/i18n/config";
import { DEFAULT_DESCRIPTION, DEFAULT_TITLE } from "@/lib/seo";
import { kindOfPath, SEO_KINDS, type SeoKind } from "@/lib/seo-bot/site-settings";
import type { TitleSample } from "@/lib/seo-bot/site-template";
import type { SeoRun } from "@/lib/seo-bot/types";

/** 280 What the preview of Titles and descriptions shows: a page of each kind, and the home page's own texts. */

/** An example page of each kind when the bot hasn't read the pages yet. */
const FALLBACK: Record<SeoKind, string> = {
  home: "Yallapp",
  page: "Pricing",
  solution: "Academy app",
  doc: "Publish your app on Google Play",
  template: "Bloom · Templates",
  designer: "Studio Nour",
  compare: "Yallapp vs AppMySite",
  story: "Your delivery company's apps",
  demo: "Try the apps",
  legal: "Terms of service",
};

export function titleSamples(run: Pick<SeoRun, "facts"> | null): TitleSample[] {
  const samples: TitleSample[] = [];
  for (const fact of run?.facts ?? []) {
    const kind = kindOfPath(fact.path);
    if (samples.some((s) => s.kind === kind && s.lang === fact.lang)) continue;
    // The page's own title: the built-in one without " · Yallapp" (what the templates fill %title% with).
    const own = /^(.*\S)\s+·\s+Yallapp$/.exec(fact.builtInTitle)?.[1];
    if (own) samples.push({ kind, lang: fact.lang, title: own, description: fact.builtInDescription });
  }
  for (const kind of SEO_KINDS) if (!samples.some((s) => s.kind === kind)) samples.push({ kind, lang: "en", title: FALLBACK[kind], description: "" });
  return samples;
}

/** The home page's own title and description in each language. */
export function homeTexts(): Record<Lang, { title: string; description: string }> {
  return Object.fromEntries(
    LANGS.map((l) => [l, l === "en" ? { title: DEFAULT_TITLE, description: DEFAULT_DESCRIPTION } : { title: messagesFor(l).meta.defaultTitle, description: messagesFor(l).meta.defaultDescription }]),
  ) as Record<Lang, { title: string; description: string }>;
}
