import { describe, expect, it } from "vitest";
import { LANGS } from "@/i18n/config";
import { localePath } from "@/i18n/paths";
import { CACHED_PAGES, PRICED_PAGES } from "@/lib/geo-vary";
import { llmsText } from "@/lib/llms";
import { DESC_MAX, DESC_MIN, shownTitle, textLength, TITLE_MAX, TITLE_MIN } from "@/lib/seo-bot/text";
import { RESERVED_SLUGS } from "@/lib/site-editor/addresses";
import { sitemapEntries } from "@/lib/sitemap";
import { APP_BUILDER, LIFETIME } from "@/site/app-builder-text";

/** 288 /app-builder and /lifetime-app-builder: the pages for people searching for an app builder. */

const PATHS = ["/app-builder", "/lifetime-app-builder"];

describe("288 the app builder pages", () => {
  it.each(LANGS)("have titles and descriptions within the SEO rules, with the search they're for in the title (%s)", (lang) => {
    for (const w of [APP_BUILDER[lang], LIFETIME[lang]]) {
      const title = textLength(shownTitle(w.metaTitle));
      expect(title).toBeGreaterThanOrEqual(TITLE_MIN);
      expect(title).toBeLessThanOrEqual(TITLE_MAX);
      const description = textLength(w.metaDescription);
      expect(description).toBeGreaterThanOrEqual(DESC_MIN);
      expect(description).toBeLessThanOrEqual(DESC_MAX);
      expect(w.metaTitle.toLocaleLowerCase(lang)).toContain(w.keyword.toLocaleLowerCase(lang));
      expect(w.title.toLocaleLowerCase(lang)).toContain(w.keyword.toLocaleLowerCase(lang).split(" ").at(-1)!);
    }
  });

  it("say the same in every language: as many sources, features, steps and questions", () => {
    for (const lang of LANGS) {
      expect(APP_BUILDER[lang].sources).toHaveLength(APP_BUILDER.en.sources.length);
      expect(APP_BUILDER[lang].features).toHaveLength(APP_BUILDER.en.features.length);
      expect(APP_BUILDER[lang].steps).toHaveLength(APP_BUILDER.en.steps.length);
      expect(APP_BUILDER[lang].faq).toHaveLength(APP_BUILDER.en.faq.length);
      expect(LIFETIME[lang].why).toHaveLength(LIFETIME.en.why.length);
      expect(LIFETIME[lang].faq).toHaveLength(LIFETIME.en.faq.length);
      expect(APP_BUILDER[lang].compareOne).toContain("{name}");
      expect(LIFETIME[lang].choose).toContain("{plan}");
    }
  });

  it("are in the sitemap, in every language, and in llms.txt", () => {
    const urls = sitemapEntries("https://x.test").map((e) => e.url);
    for (const path of PATHS) {
      expect(urls).toContain(`https://x.test${path}`);
      expect(localePath("ar", path)).toBe(`/ar${path}`);
      expect(localePath("tr", path)).toBe(`/tr${path}`);
      expect(llmsText("en", "https://x.test")).toContain(`https://x.test${path}`);
    }
  });

  it("keep their addresses from the site editor's pages", () => {
    expect(RESERVED_SLUGS.has("app-builder")).toBe(true);
    expect(RESERVED_SLUGS.has("lifetime-app-builder")).toBe(true);
  });

  it("show the lifetime prices in the visitor's currency, kept in Netlify's cache like the pricing page", () => {
    for (const lang of ["", "/ar", "/tr"]) {
      expect(PRICED_PAGES).toContain(`${lang}/lifetime-app-builder` as (typeof PRICED_PAGES)[number]);
      expect(CACHED_PAGES).toContain(`${lang}/lifetime-app-builder`);
    }
    // The app builder's page has no prices: made ahead of time, the same for everyone.
    expect(PRICED_PAGES).not.toContain("/app-builder" as (typeof PRICED_PAGES)[number]);
  });
});
