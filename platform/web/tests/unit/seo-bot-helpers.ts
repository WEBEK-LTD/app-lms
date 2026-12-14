import type { SeoPageFacts } from "@/lib/seo-bot/types";

/** A page's facts with good texts and everything in place; each test changes what it looks at. */
export function seoPage(patch: Partial<SeoPageFacts> & Pick<SeoPageFacts, "path">): SeoPageFacts {
  const title = patch.title ?? `Mobile app builder for ${patch.path.split("/").pop() || "stores"} · Yallapp`;
  const description = patch.description ?? `Build a mobile app for ${patch.path} without code and publish it to Google Play and the App Store in days.`;
  return {
    lang: "en",
    url: `https://yallapp.com.tr${patch.path}`,
    priority: 0.5,
    kind: "page",
    canonical: true,
    hreflang: true,
    jsonLd: true,
    summary: null,
    distinguish: [],
    primaryKeyword: null,
    langMissing: false,
    ...patch,
    title,
    description,
    builtInTitle: patch.builtInTitle ?? title,
    builtInDescription: patch.builtInDescription ?? description,
  };
}
