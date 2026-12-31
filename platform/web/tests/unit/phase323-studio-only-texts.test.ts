import { describe, expect, it } from "vitest";
import { STUDIO_ONLY_CONTENT, STUDIO_ONLY_TEXTS } from "@/content/studio-only";
import { blackFridayCopyFor, newYearCopyFor } from "@/content/occasions";
import { storyCopyFor } from "@/content/stories";
import { messagesFor, type Lang } from "@/i18n";
import { contentPage } from "@/lib/content/site";
import { contentInLang } from "@/lib/content/site-lang";
import { allSolutionsFor, comparisonFor, featureGroupsFor, stepsFor } from "@/lib/marketing-lang";
import { studioOnlyContent, studioOnlyMessages, studioOnlyText } from "@/lib/studio-only";
import { APP_BUILDER, LIFETIME } from "@/site/app-builder-text";

/**
 * 323 The closed wordings (content/studio-only.ts) while the regular editor
 * is closed to new customers: every passage they replace is still in the
 * site's own text, and what they leave names neither the regular editor nor
 * its plans.
 */

const LANGS: Lang[] = ["en", "ar", "tr"];

/** Every text in a value. */
function texts(value: unknown): string[] {
  if (typeof value === "string") return [value];
  if (Array.isArray(value)) return value.flatMap(texts);
  if (value && typeof value === "object") return Object.values(value).flatMap(texts);
  return [];
}

const NEW_YEAR_CHOICES = ["12", "lifetime"] as const;

const inCode = (lang: Lang) => ({
  catalog: messagesFor(lang) as unknown,
  lists: [allSolutionsFor(lang), featureGroupsFor(lang), stepsFor(lang), comparisonFor(lang)] as unknown,
  appBuilder: [APP_BUILDER[lang], LIFETIME[lang]] as unknown,
  occasions: [blackFridayCopyFor(lang), newYearCopyFor(lang), ...NEW_YEAR_CHOICES.map((c) => newYearCopyFor(lang, c))] as unknown,
  stories: storyCopyFor(lang) as unknown,
});

const content = (key: string, lang: Lang): Record<string, string> => {
  const page = contentPage(key)!;
  return lang === "en" ? { ...page.defaults } : contentInLang(page, lang, { ...page.defaults }, null);
};

/** Texts that are said only where the regular editor is offered: their sections and their links aren't on the closed site. */
const NOT_SHOWN: Record<string, readonly string[]> = {
  nav: ["duo", "duoText"],
  pricing: ["basicEditor", "appIntro", "appGet3"],
  studio: ["diffTitle", "diffText", "regular", "rowPagesRegular", "rowPlansRegular", "pricingRegular", "pricingRegularText"],
};

/** Black Friday's words for a sale of the regular plans, and the story pages' link to "Regular or Studio?". */
const NOT_SHOWN_TEXTS = (lang: Lang) => {
  const { hero, plans, kinds, terms, faq } = blackFridayCopyFor(lang);
  return new Set([hero.offAll, hero.offRegular, plans.regular, plans.regularText, kinds.regularApp, terms.plansAll, terms.plansRegular, faq.plansAll, faq.plansRegular, storyCopyFor(lang).ui.compareKinds]);
};

/** Not the plans: WABEK's Business plan, a phone called Pro, a shop's starter kit, a WordPress plugin, Teachable's own plan and a field of the API. */
const OTHERS = /WABEK|ZENRA|starter kit|starter list|scarf starter|Paid Memberships Pro|Teachable (school on the|بباقة) \*\*Growth|\*\*Growth\*\* veya üzeri pakette bir Teachable|"pro": false/i;

/** The regular plans' names as plans, and the regular editor's in each language. */
const NAMES: Record<Lang, RegExp> = {
  en: /\bStarter\b|\bGrowth\b|\bPro\b(?! ?(quiz|tools))|Business plan|regular (app|plan|editor)|page editor|pages editor|Pages & look|app editor/i,
  ar: /\bStarter\b|\bGrowth\b|\bPro\b|باقة Business|العادية|العادي\b|محرر الصفحات|محرّر الصفحات|محرر التطبيقات/,
  tr: /\bStarter\b|\bGrowth\b|\bPro\b|Business paket|normal uygulama|normal paket|sayfa düzenleyici|uygulama düzenleyici/i,
};

describe("the closed wordings", () => {
  it.each(LANGS)("each replace a passage that is in the site's own text (%s)", (lang) => {
    const all = texts(Object.values(inCode(lang))).join("\n");
    const lost = STUDIO_ONLY_TEXTS[lang].filter(([open]) => !all.includes(open)).map(([open]) => open);
    expect(lost).toEqual([]);
    const gone = Object.entries(STUDIO_ONLY_CONTENT).flatMap(([key, own]) => {
      const text = Object.values(content(key, lang)).join("\n");
      return own[lang].filter(([open]) => !text.includes(open)).map(([open]) => `${key}: ${open}`);
    });
    expect(gone).toEqual([]);
  });

  it("are written in the three languages, passage by passage", () => {
    for (const [key, own] of Object.entries(STUDIO_ONLY_CONTENT)) for (const lang of LANGS) expect(own[lang].length, `${key} ${lang}`).toBe(own.en.length);
    for (const lang of LANGS) for (const [, closed] of [...STUDIO_ONLY_TEXTS[lang], ...Object.values(STUDIO_ONLY_CONTENT).flatMap((own) => own[lang])]) expect(closed).not.toMatch(/—|\bAI\b|marketplace/i);
  });

  it.each(LANGS)("leave no regular editor or plan in the site's texts (%s)", (lang) => {
    const { catalog, ...lists } = inCode(lang);
    expect(texts(catalog).some((t) => NAMES[lang].test(t))).toBe(true);
    const m = studioOnlyMessages(lang);
    const hidden = NOT_SHOWN_TEXTS(lang);
    const named = Object.entries(lists).flatMap(([where, value]) =>
      texts(value)
        .filter((t) => !hidden.has(t) && !OTHERS.test(t) && NAMES[lang].test(studioOnlyText(lang, t)))
        .map((t) => `${where}: ${t}`),
    );
    expect(named).toEqual([]);
    const say = Object.entries(m).flatMap(([part, value]) => Object.entries(value as Record<string, unknown>).filter(([key]) => !NOT_SHOWN[part]?.includes(key)).flatMap(([key, v]) => texts(v).filter((t) => NAMES[lang].test(t)).map((t) => `${part}.${key}: ${t.slice(0, 160)}`)));
    expect(say).toEqual([]);
  });

  it.each(LANGS)("leave none in the answers and the guides, but in the regular editor's own guide (%s)", (lang) => {
    const named = Object.keys(STUDIO_ONLY_CONTENT)
      .filter((key) => key !== "doc-pages-and-look")
      .flatMap((key) => Object.values(studioOnlyContent(key, lang, content(key, lang))).flatMap((text) => text.split("\n").filter((line) => NAMES[lang].test(line) && !OTHERS.test(line)).map((line) => `${key}: ${line}`)));
    expect(named).toEqual([]);
  });
});
