import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { TRIAL_WORDS, type TrialWords } from "@/content/trial-words";
import { REFUND, TERMS } from "@/content/legal";
import { AR_LEGAL } from "@/content/ar/legal";
import { TR_LEGAL } from "@/content/tr/legal";
import { DEFAULT_TRIAL } from "@/lib/billing/trial";
import { MemoryStore } from "@/lib/data/memory";
import type { PlanTrialSetting } from "@/lib/data/types";
import { icuArguments, parseIcu } from "@/lib/i18n/icu";
import { faqMarkdown, parseFaq } from "@/lib/content/site";
import { FAQ } from "@/lib/marketing";
import { newOccasion } from "@/lib/occasions";
import { PLAN_INFO, planSettingOf, plansWith, type PlanSetting } from "@/lib/plans";
import { clearPlatformSettingsCache } from "@/lib/settings/platform";
import { faqFor } from "@/lib/marketing-lang";
import { faqWithTrial, guideWithTrial, PAY_QUESTION, siteTrialOf, trialNote, trialPeriod, trialQuestion } from "@/lib/site-trial";
import { LANGS, type Lang } from "@/i18n/config";
import { richTags } from "@/i18n/rich";

/**
 * 320 The website says the free trial of an account's first plan wherever a
 * plan's card shows, under the plans, in the questions, the plans' guide and
 * the legal pages, while the team's setting has days and plans are paid by
 * card through Stripe; at 0 days, or without Stripe, it says nothing of it.
 */

const state = vi.hoisted(() => ({ store: null as unknown }));
vi.mock("@/lib/data", () => ({ getStore: async () => state.store }));
vi.mock("next/headers", () => ({
  cookies: async () => ({ get: () => undefined, set: () => undefined, delete: () => undefined, has: () => false }),
  headers: async () => new Headers({ "x-country": "US" }),
}));
vi.mock("next/navigation", async (original) => ({ ...(await original<object>()), useRouter: () => ({ refresh: () => undefined, push: () => undefined }), usePathname: () => "/", useSearchParams: () => new URLSearchParams() }));

const { getSiteContent, getSiteContents } = await import("@/lib/content/get");
const { PricingPage } = await import("@/site/pricing");
const { HomePlans, HomeStudioPlans } = await import("@/site/home-sections");
const { BlackFridayPage } = await import("@/site/occasions/black-friday");
const { NewYearPage } = await import("@/site/occasions/new-year");
const { SignUpPage } = await import("@/site/auth");
const { renderToReadableStream } = await import("react-dom/server");

const NOW = new Date("2026-12-31T10:00:00Z");
let store: MemoryStore;

async function render(element: ReactNode): Promise<string> {
  let failure: unknown = null;
  const stream = await renderToReadableStream(element, { onError: (error) => void (failure ??= error) });
  await stream.allReady;
  const html = await new Response(stream).text();
  if (failure) throw failure;
  return html;
}

/** A page's visible words, with plain spaces. */
const words = (html: string) =>
  html.replace(/<script[\s\S]*?<\/script>/g, "").replace(/<[^>]+>/g, " ").replace(/&#x27;/g, "'").replace(/&amp;/g, "&").replace(/[\s\u00a0\u2066\u2069]+/g, " ");
const between = (html: string, pattern: RegExp) => [...html.matchAll(pattern)].map((m) => words(m[1]!).trim());
const cardLines = (html: string) => between(html, /data-plan-trial="[^"]*"[^>]*>([\s\S]*?)<\/p>/g);
const notes = (html: string) => between(html, /data-trial-note=""[^>]*>([\s\S]*?)<\/p>/g);

const regular: PlanSetting = {
  ...planSettingOf(PLAN_INFO.growth),
  name: "Growth",
  priceCents: 480000,
  usdCents: 9900,
  onRequest: false,
  billingMonths: 12,
  periods: { "1": { on: true, egpCents: 50000, usdCents: 1200 }, lifetime: { on: true, egpCents: 1500000, usdCents: 29900 } },
};
const studio: PlanSetting = { ...planSettingOf(PLAN_INFO.studio_1), name: "Studio Start", offered: true, priceCents: 960000, usdCents: 19900, onRequest: false, billingMonths: 12 };

/** Yallapp's settings: plans with prices, and Stripe with live keys unless told otherwise. */
async function setUp({ trial, methods = ["stripe", "paypal"], stripe = "live" }: { trial?: PlanTrialSetting; methods?: ("stripe" | "paypal")[]; stripe?: "live" | "test" | null } = {}) {
  store = new MemoryStore();
  state.store = store;
  await store.setPlatformSetting("plans", { growth: regular, studio_1: studio }, "test", NOW);
  await store.setPlatformSetting("billing", { planProvider: "kashier", egpPerUsd: 50, methods }, "test", NOW);
  if (stripe) await store.setPlatformSetting("stripe", { secretKeyEncrypted: "sealed", webhookSecretEncrypted: "sealed", sandbox: stripe === "test" }, "test", NOW);
  if (trial) await store.setPlatformSetting("planTrial", trial, "test", NOW);
  clearPlatformSettingsCache();
}

beforeEach(() => setUp());

/** What only the trial's texts say, in each language. */
const SAYS: Record<Lang, RegExp> = { en: /\btrial\b|\d+ days? free|\bfree:/i, ar: /الفترة التجريبية|مجانًا، ثم|أيام مجانًا/, tr: /ücretsiz deneme|gün ücretsiz/i };

describe("320 the pricing page", () => {
  it("says the trial on each card, how it works under the plans, and answers the question", async () => {
    const html = await render(await PricingPage({ lang: "en" }));
    expect(cardLines(html)).toEqual(expect.arrayContaining(["7 days free, then $199 a year", "7 days free, then $99 a year"]));
    // Near each product's plans.
    expect(notes(html)).toHaveLength(2);
    expect(notes(html)[0]).toBe(
      "7 days free, once per account: add a card, and pay nothing if you cancel before the trial ends. Until the first charge, you get only the Android APK, to try the app. If the plan isn't paid then, the app stops until it is.",
    );
    expect(words(html)).toContain("Try Studio Start free");
    expect(html).toMatch(/data-faq="pay"[\s\S]*data-faq="trial"[\s\S]*data-faq="ends"/);
    expect(words(html)).toContain("How does the free trial work?");
  });

  it("says it in Arabic and Turkish", async () => {
    const ar = await render(await PricingPage({ lang: "ar" }));
    expect(cardLines(ar)).toContain("7 أيام مجانًا، ثم $199 سنويًا");
    expect(notes(ar)[0]).toMatch(/^7 أيام مجانًا، مرة واحدة لكل حساب: .*APK لنظام Android.*يتوقف التطبيق حتى تُدفع\.$/);
    expect(words(ar)).toContain("جرّب Studio Start مجانًا");
    const tr = await render(await PricingPage({ lang: "tr" }));
    expect(cardLines(tr)).toContain("7 gün ücretsiz, ardından yılda $199");
    expect(notes(tr)[0]).toMatch(/^7 gün ücretsiz, her hesap için bir kez: .*yalnızca Android APK'sı verilir\. .*ödenene kadar durur\.$/);
  });

  it("follows the period chosen, and says nothing for the plans for life", async () => {
    const monthly = await render(await PricingPage({ lang: "en", period: "1" }));
    expect(cardLines(monthly)).toContain("7 days free, then $12 a month");
    const life = await render(await PricingPage({ lang: "en", period: "lifetime" }));
    expect(cardLines(life)).toEqual([]);
    expect(notes(life)).toEqual([]);
    expect(words(life)).toContain("Start with Growth");
  });

  it("follows the team's days, and leaves out the APK and the stores once they're open during it, not that the app stops", async () => {
    await setUp({ trial: { days: 14, publishing: true } });
    const html = await render(await PricingPage({ lang: "en" }));
    expect(cardLines(html)).toContain("14 days free, then $199 a year");
    expect(notes(html)[0]).toBe("14 days free, once per account: add a card, and pay nothing if you cancel before the trial ends. If the plan isn't paid then, the app stops until it is.");
    expect(words(html)).not.toMatch(/7 days free|you get only the Android APK|its only file|opens with the first charge|TestFlight, publishing/);
    expect(words(html)).toContain("the app stops working and shows that a plan has to be chosen and paid for");
  });

  it("says nothing at 0 days, in any language", async () => {
    await setUp({ trial: { days: 0, publishing: false } });
    for (const lang of LANGS) {
      const html = await render(await PricingPage({ lang }));
      expect(cardLines(html), lang).toEqual([]);
      expect(notes(html), lang).toEqual([]);
      expect(html, lang).not.toContain('data-faq="trial"');
      expect(words(html), lang).not.toMatch(SAYS[lang]);
    }
  });

  it("says nothing unless visitors can pay by card through Stripe", async () => {
    for (const setting of [{ methods: ["paypal"] as "paypal"[] }, { stripe: null }, { stripe: "test" as const }]) {
      await setUp(setting);
      expect(await siteTrialOf(store), JSON.stringify(setting)).toBeNull();
      expect(words(await render(await PricingPage({ lang: "en" }))), JSON.stringify(setting)).not.toMatch(SAYS.en);
    }
  });

  it("leaves out a plan the team takes no card for", async () => {
    await store.setPlatformSetting("switches", { off: [], offByPlan: { growth: ["feature:plan_card_payments"] } }, "test", NOW);
    clearPlatformSettingsCache();
    const trial = await siteTrialOf(store);
    const plans = plansWith({ growth: regular, studio_1: studio });
    const view = { display: "USD" as const, egpPerUsd: 50 };
    expect(trialPeriod(trial, plans.studio_1, view, null)).toBe("12");
    expect(trialPeriod(trial, plans.growth, view, null)).toBeNull();
    const said = cardLines(await render(await PricingPage({ lang: "en" })));
    expect(said).toContain("7 days free, then $199 a year");
    expect(said).not.toContain("7 days free, then $99 a year");
  });
});

describe("320 the other pages with plans", () => {
  const props = { lang: "en" as const, w: (name: string) => name, v: (name: string) => name, optional: () => null } as never;

  it("the home page's cards, Studio's and the regular ones", async () => {
    const html = (await render(await HomePlans(props))) + (await render(await HomeStudioPlans(props)));
    expect(cardLines(html)).toEqual(expect.arrayContaining(["7 days free, then $99 a year", "7 days free, then $199 a year"]));
    expect(notes(html)).toHaveLength(2);
    await setUp({ trial: { days: 0, publishing: false } });
    const none = (await render(await HomePlans(props))) + (await render(await HomeStudioPlans(props)));
    expect(words(none)).not.toMatch(SAYS.en);
  });

  it("Black Friday: the code's price is the first one charged", async () => {
    const at = new Date("2026-11-12T10:00:00Z");
    await store.setPlatformSetting("occasions", { items: [{ ...newOccasion("black_friday", 2026, "o1", "team@yallapp.test", at), percent: 40, couponCode: "BF2026" }] }, "test", at);
    clearPlatformSettingsCache();
    const html = await render(await BlackFridayPage({ lang: "en", now: at }));
    expect(cardLines(html)).toContain("7 days free, then $59.40 for the first year");
    expect(notes(html)).toHaveLength(1);
  });

  it("New Year: only the year's choice, never the one for life", async () => {
    const at = new Date("2026-12-31T10:00:00Z");
    const plan: PlanSetting = { ...studio, name: "Business", periods: { lifetime: { on: true, egpCents: 3000000, usdCents: 59900 } } };
    await store.setPlatformSetting("plans", { studio_3: plan }, "test", at);
    await store.setPlatformSetting("occasions", { items: [{ ...newOccasion("new_year", 2027, "o2", "team@yallapp.test", at), enabled: true, plan: "studio_3" }] } as never, "test", at);
    clearPlatformSettingsCache();
    const html = await render(await NewYearPage({ lang: "en", now: at }));
    const said = cardLines(html);
    expect(said).toHaveLength(1);
    expect(said[0]).toMatch(/^7 days free, then \$[\d.,]+ for the first year$/);
    expect(notes(html)).toHaveLength(1);
  });

  it("the sign-up page's step about the plan", async () => {
    expect(words(await render(await SignUpPage({ lang: "en" })))).toContain("The first plan you pay for by card starts with 7 days free.");
    await setUp({ trial: { days: 0, publishing: false } });
    expect(words(await render(await SignUpPage({ lang: "en" })))).not.toMatch(SAYS.en);
  });
});

describe("320 the FAQ and the plans' guide", () => {
  it("have the trial after paying, in every language, and nothing of it at 0 days", async () => {
    for (const lang of LANGS) {
      const trial = (await siteTrialOf(store))!;
      const [faq] = await getSiteContents(["faq"], lang);
      const billing = parseFaq(faq!.entries!).find((g) => g.items.some((i) => i.question === trialQuestion(lang, trial).q))!;
      const pay = faqFor(lang).flatMap((g) => g.items)[FAQ.flatMap((g) => g.items).findIndex((i) => i.q === PAY_QUESTION)]!.q;
      const asked = billing.items.map((i) => i.question);
      expect(asked[asked.indexOf(pay) + 1], lang).toBe(TRIAL_WORDS[lang].question);
      expect((await getSiteContent("faq", lang)).entries, lang).toBe(faq!.entries);
      const guide = (await getSiteContent("doc-plans-and-billing", lang)).body!;
      expect(guide, lang).toMatch(/\n## [^\n]+ \{#free-trial\}\n/);
      // In its place, not added at the end.
      expect(guide.indexOf("{#free-trial}"), lang).toBeLessThan(guide.indexOf(lang === "en" ? "## Coupons" : lang === "ar" ? "## القسائم" : "## Kuponlar"));
    }
    await setUp({ trial: { days: 0, publishing: false } });
    for (const lang of LANGS) {
      expect((await getSiteContent("faq", lang)).entries, lang).not.toMatch(SAYS[lang]);
      expect((await getSiteContent("doc-plans-and-billing", lang)).body, lang).not.toMatch(SAYS[lang]);
    }
  });

  it("say the one app file until the first charge, and that the app stops when the plan isn't paid and works again once it is", async () => {
    const said: Record<Lang, { file: RegExp; stops: RegExp }> = {
      en: { file: /its only file is the Android (\*\*)?APK/, stops: /your app never stops\.[\s\S]*you cancelled or the card was declined, the app stops working[\s\S]*the same app works again/ },
      ar: { file: /وملفه الوحيد هو (\*\*)?APK/, stops: /فلن يتوقف تطبيقك أبدًا\.[\s\S]*لأنك ألغيت أو لأن البطاقة رُفضت، يتوقف التطبيق عن العمل[\s\S]*يعود التطبيق نفسه إلى العمل/ },
      tr: { file: /tek dosyası, bir telefonda denemeniz için Android (\*\*)?APK/, stops: /uygulamanız hiç durmaz\.[\s\S]*kart reddedildiği için[\s\S]*uygulama çalışmayı durdurur[\s\S]*aynı uygulama/ },
    };
    const texts = async (lang: Lang) => [trialQuestion(lang, (await siteTrialOf(store))!).a, (await getSiteContent("doc-plans-and-billing", lang)).body!];
    for (const lang of LANGS) {
      for (const text of await texts(lang)) {
        expect(text, lang).toMatch(said[lang].file);
        expect(text, lang).toMatch(said[lang].stops);
      }
    }
    // The stores open during the trial too: only the first fact goes.
    await setUp({ trial: { days: 7, publishing: true } });
    for (const lang of LANGS) {
      for (const text of await texts(lang)) {
        expect(text, lang).not.toMatch(said[lang].file);
        expect(text, lang).toMatch(said[lang].stops);
      }
    }
  });

  it("are added once to a text the team saved, at the end when it has no question about paying", () => {
    const trial = { days: 7, publishing: false, withoutCard: [] };
    const own = "## Billing\n\n### What does it cost?\n\nSee the plans.\n";
    const added = faqWithTrial("en", own, trial);
    expect(parseFaq(added)[0]!.items.map((i) => i.question)).toEqual(["What does it cost?", "How does the free trial work?"]);
    expect(faqWithTrial("en", added, trial)).toBe(added);
    const count = (text: string) => parseFaq(text).flatMap((g) => g.items).length;
    expect(count(faqWithTrial("en", faqMarkdown(FAQ), trial))).toBe(count(faqMarkdown(FAQ)) + 1);
    expect(guideWithTrial("en", "Our own guide.", trial)).toMatch(/^Our own guide\.\n\n## The free trial \{#free-trial\}\n/);
  });
});

describe("320 the trial's words", () => {
  it("take the same values and marks in every language", () => {
    for (const field of Object.keys(TRIAL_WORDS.en) as (keyof TrialWords)[]) {
      const args = (text: string) => [...icuArguments(parseIcu(text)).keys()].sort();
      for (const lang of LANGS) {
        expect(args(TRIAL_WORDS[lang][field]), `${lang} ${field}`).toEqual(args(TRIAL_WORDS.en[field]));
        expect(richTags(TRIAL_WORDS[lang][field]), `${lang} ${field}`).toEqual(richTags(TRIAL_WORDS.en[field]));
      }
    }
  });

  it("count the days in each language", () => {
    const said = (lang: Lang, days: number) => trialNote(lang, { days, publishing: true, withoutCard: [] });
    expect(said("en", 1)).toContain("<b>1 day free, once per account:</b>");
    expect(said("ar", 1)).toContain("<b>يوم واحد مجانًا، مرة واحدة لكل حساب:</b>");
    expect(said("ar", 2)).toContain("<b>يومين مجانًا، مرة واحدة لكل حساب:</b>");
    expect(said("ar", 14)).toContain("<b>14 يومًا مجانًا، مرة واحدة لكل حساب:</b>");
    expect(said("tr", 14)).toContain("<b>14 gün ücretsiz, her hesap için bir kez:</b>");
  });

  it("the terms say the APK, and that the app stops unless the plan is paid", () => {
    for (const [body, stops] of [
      [TERMS.body, "the app stops working"],
      [AR_LEGAL.terms!.body, "يتوقف التطبيق عن العمل"],
      [TR_LEGAL.terms!.body, "uygulama çalışmayı durdurur"],
    ] as const) {
      expect(body).toContain("APK");
      expect(body).toContain(stops);
    }
  });

  it("the terms and the refund policy say the days the trial has unless the team changes them", () => {
    const days: Record<Lang, string> = { en: `free trial of ${DEFAULT_TRIAL.days} days`, ar: `فترة تجريبية مجانية مدتها ${DEFAULT_TRIAL.days} أيام`, tr: `${DEFAULT_TRIAL.days} günlük ücretsiz` };
    const texts: Record<Lang, string[]> = { en: [TERMS.body, REFUND.body], ar: [AR_LEGAL.terms!.body, AR_LEGAL.refund!.body], tr: [TR_LEGAL.terms!.body, TR_LEGAL.refund!.body] };
    for (const lang of LANGS) for (const body of texts[lang]) expect(body, lang).toContain(days[lang]);
  });
});
