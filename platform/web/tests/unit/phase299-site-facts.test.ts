import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { formatNumber } from "@/i18n/format";
import { KINDS, PUBLIC_KINDS } from "@/lib/app/kinds";
import { integrationMark, WORKS_WITH_BRANDS } from "@/lib/brands";
import { whatsappLines } from "@/lib/contact-lines";
import { contentPage, faqMarkdown } from "@/lib/content/site";
import { MemoryStore } from "@/lib/data/memory";
import { DEMO_SLUGS, DEMO_TYPES } from "@/lib/demo/constants";
import { ARABIC_FONT_COUNT, FREE_FONT_COUNT } from "@/lib/fonts/catalog";
import { LOCALES } from "@/lib/i18n/locales";
import { faqFor, featureGroupsFor, integrationGroupsFor, kindNameFor, stepsFor } from "@/lib/marketing-lang";
import { BLOCK_TYPES } from "@/lib/pages/types";
import { PLAN_INFO, type PlanFeature } from "@/lib/plans";
import { clearPlatformSettingsCache } from "@/lib/settings/platform";
import { STUDIO_ONLY_KINDS } from "@/lib/studio/section";

/**
 * 299.7 What the public pages say the product does, held to the product:
 * what can be counted is counted from the code, and what is typed (which
 * plans have what) fails here when the code changes, so the words follow.
 */

const store = new MemoryStore();
const demos = vi.hoisted(() => ({ ready: {} as Record<string, boolean> }));
vi.mock("@/lib/data", () => ({ getStore: async () => store }));
vi.mock("@/lib/demo/apps", async (original) => ({ ...(await original<object>()), downloadableDemos: async () => demos.ready }));
vi.mock("next/headers", () => ({
  cookies: async () => ({ get: () => undefined, set: () => undefined, delete: () => undefined, has: () => false, getAll: () => [] }),
  headers: async () => new Headers({ "x-country": "TR" }),
}));
vi.mock("next/navigation", async (original) => ({ ...(await original<object>()), useRouter: () => ({ refresh: () => undefined }), usePathname: () => "/", useParams: () => ({}) }));

const { FaqPage } = await import("@/site/contact");
const { DemoPage } = await import("@/site/demo");
const { FeaturesPage } = await import("@/site/features");
const { SolutionsPage } = await import("@/site/solutions");
const { renderToReadableStream } = await import("react-dom/server");

const LANGS = ["en", "ar", "tr"] as const;
type L = (typeof LANGS)[number];
const path = (lang: L, to: string) => (lang === "en" ? to : `/${lang}${to}`);

/** The page between its header and its footer. */
async function main(node: ReactNode): Promise<string> {
  let failure: unknown = null;
  const stream = await renderToReadableStream(node, { onError: (e) => void (failure ??= e) });
  await stream.allReady;
  const page = await new Response(stream).text();
  if (failure) throw failure;
  return page.slice(page.indexOf("<main"), page.indexOf("</main>"));
}

/** Its words, without the marks and the data for search engines. */
const words = (markup: string) =>
  markup
    .replace(/<(script|svg)[\s\S]*?<\/\1>/g, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/&#x27;/g, "'")
    .replace(/&amp;/g, "&");

beforeEach(() => {
  demos.ready = {};
});

describe("299.7 the features page counts what the app has", () => {
  it.each(LANGS)("the blocks, the fonts and the languages (%s)", async (lang) => {
    const page = words(await main(await FeaturesPage({ lang })));
    const say = { en: ["blocks:", "languages,"], ar: ["كتلة:", "لغة،"], tr: ["blok:", "dil"] }[lang];
    expect(page).toContain(`${formatNumber(lang, BLOCK_TYPES.length)} ${say[0]}`);
    expect(page).toContain(`${formatNumber(lang, LOCALES.length)} ${say[1]}`);
    for (const n of [FREE_FONT_COUNT, ARABIC_FONT_COUNT]) expect(page).toContain(formatNumber(lang, n));
    expect(page).not.toMatch(/\{\w+\}/);
  });

  it("only its own page has those counts: a feature's title and text need none anywhere else (the home page)", () => {
    for (const lang of LANGS) for (const f of featureGroupsFor(lang).flatMap((g) => g.features)) expect(`${f.title} ${f.text}`, lang).not.toMatch(/[{}]/);
  });

  it("“more than 80 languages” stays true", () => {
    expect(LOCALES.length).toBeGreaterThan(80);
  });
});

describe("299.7 the kinds come from the registry, in every language", () => {
  it("each kind in how it works, those only Studio makes in the FAQ and on the Solutions page", async () => {
    const studioOnly = PUBLIC_KINDS.filter((kind) => STUDIO_ONLY_KINDS.has(kind.id));
    // 331 But for one still being built, which the site says nothing of.
    expect(studioOnly).toHaveLength([...STUDIO_ONLY_KINDS].filter((id) => !KINDS.find((kind) => kind.id === id)?.building).length);
    for (const lang of LANGS) {
      const line = stepsFor(lang)[1]!.details[0]!;
      for (const kind of PUBLIC_KINDS) expect(line, lang).toContain(kindNameFor(lang, kind.name));
      const answers = faqFor(lang)[1]!.items.map((item) => item.a);
      const solutions = await main(await SolutionsPage({ lang }));
      for (const kind of studioOnly) {
        expect(answers.some((a) => a.includes(kindNameFor(lang, kind.name))), `${lang} ${kind.id}`).toBe(true);
        expect(words(solutions), lang).toContain(kindNameFor(lang, kind.name));
      }
      const part = solutions.slice(solutions.indexOf('id="studio-kinds"'));
      expect(part.slice(0, part.indexOf("</section>")), lang).toContain(`href="${path(lang, "/yallapp-studio")}"`);
    }
  });
});

describe("299.7 the FAQ", () => {
  it("leaves nothing to fill, names no plan's storage and fits its field, in every language", () => {
    const max = contentPage("faq")!.fields.find((f) => f.name === "entries")!.max;
    for (const lang of LANGS) {
      const text = faqMarkdown(faqFor(lang));
      expect(text.replace(/\{\{contact_\w+\}\}/g, ""), lang).not.toMatch(/[{}]/);
      // Admin › Plans sets how much each plan has: the pricing page says it.
      expect(text, lang).not.toMatch(/\d\s?GB/);
      expect(text.length, lang).toBeLessThan(max);
    }
  });

  it.each(LANGS)("shows the numbers and the email of Settings, never typed (%s)", async (lang) => {
    const contact = { whatsapp: "+44 20 7946 0958", whatsappEgypt: "+20 100 000 0001", whatsappTurkiye: "+90 530 000 00 01", email: "help@yallapp.test" };
    await store.setPlatformSetting("contact", contact, "test", new Date());
    clearPlatformSettingsCache();
    try {
      const page = await main(await FaqPage({ lang }));
      for (const line of Object.values(whatsappLines(contact))) {
        expect(page).toContain(`href="${line.url}"`);
        // In Arabic a mark nobody sees keeps the "+" before the number.
        expect(page).toContain(`>${lang === "ar" ? "\u200e" : ""}${line.display}<`);
      }
      expect(page).toContain('href="mailto:help@yallapp.test"');
      expect(page).not.toContain("{{");
    } finally {
      await store.setPlatformSetting("contact", null, "test", new Date());
      clearPlatformSettingsCache();
    }
  });
});

describe("299.7 what the pages say of the plans", () => {
  it("is what the code gives them: change the FAQ, the features page and how it works with it", () => {
    const having = (feature: PlanFeature) => (["starter", "growth", "pro", "business"] as const).filter((id) => PLAN_INFO[id].features.includes(feature));
    // "We publish your app for you on every plan", "Are push notifications included? Yes, on every plan".
    for (const feature of ["auto_publish", "push"] as const) expect(having(feature), feature).toEqual(["starter", "growth", "pro", "business"]);
    // "Growth adds…", "from the Growth plan up", "on every plan but Starter".
    for (const feature of ["ios", "card_payments", "store_billing", "offline_downloads", "loyalty"] as const) expect(having(feature), feature).toEqual(["growth", "pro", "business"]);
    // "On the Pro and Business plans".
    expect(having("chat")).toEqual(["pro", "business"]);
    // "Pro adds unlimited app users, every app language … and priority support. Business adds a dedicated account manager."
    const { growth, pro, business } = PLAN_INFO;
    expect([growth.limits.appUsers, growth.limits.languages].every((n) => n !== null)).toBe(true);
    expect(pro.limits).toMatchObject({ appUsers: null, languages: null, support: "priority", accountManager: false });
    expect(business.limits.accountManager).toBe(true);
    // Studio's: "Every Studio plan has … push notifications, card payments, chat and loyalty points, and we publish every new version for you."
    for (const feature of ["push", "card_payments", "chat", "loyalty", "auto_publish"] as const) expect(PLAN_INFO.studio_1.features, feature).toContain(feature);
  });
});

describe("299.7 Stripe and PayPal", () => {
  it("are in the strip and on the integrations page, with their marks", () => {
    for (const name of ["Stripe", "PayPal"]) {
      expect(WORKS_WITH_BRANDS.find((b) => b.name === name)?.mark, name).toBeDefined();
      expect(integrationMark(name), name).toBeDefined();
      for (const lang of LANGS) expect(integrationGroupsFor(lang).flatMap((g) => g.items.map((i) => i.name)), lang).toContain(name);
    }
  });
});

describe("299.7 the demo page", () => {
  it.each(LANGS)("has the demos to download before those coming soon, and leads to Studio's and the iPhone's from its title (%s)", async (lang) => {
    const ready = [DEMO_TYPES[3]!, DEMO_TYPES.at(-1)!];
    demos.ready = Object.fromEntries(ready.map((id) => [id, true]));
    const page = await main(await DemoPage({ lang }));
    const slugs = DEMO_TYPES.map((id) => DEMO_SLUGS[id]);
    const shown = [...page.matchAll(/<section id="([\w-]+)"/g)].map((m) => m[1]!).filter((id) => slugs.includes(id));
    expect(shown).toEqual([...ready, ...DEMO_TYPES.filter((id) => !ready.includes(id))].map((id) => DEMO_SLUGS[id]));
    const title = page.slice(0, page.indexOf("</section>"));
    expect(title).toContain(`href="${path(lang, "/demo/studio")}"`);
    expect(title).toContain('href="#iphone"');
    expect(page).toContain('<section id="iphone"');
    expect(words(title)).not.toMatch(/\{\w+/);
  });
});
