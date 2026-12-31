import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { LANGS } from "@/i18n/config";
import { faqAnswer } from "@/lib/marketing-lang";
import { PLAN_INFO, planSettingOf, plansForSale, plansWith, REALTY_PLAN, POUNDS_VIEW, STUDIO_DEFAULT_FEATURES, type PlanFeature, type PlanSetting } from "@/lib/plans";
import { StudioPlanCards } from "@/site/pricing-cards";
import { studioPlanLine } from "@/site/studio-plan-line";

/**
 * 299.18 The pricing page says which kinds of app each Studio plan is for,
 * from the plan's own ticks, and answers what people ask before they pay:
 * how to pay, what happens when a plan ends and how to cancel.
 */

const BASE = STUDIO_DEFAULT_FEATURES;
const EVERY: PlanFeature[] = ["delivery", "food", "rides", "taxi", "instructors", "school", "university", "travel", "car_showroom"];
const setting = (id: "studio_1" | "studio_2" | "studio_3", features: PlanFeature[], tagline = ""): PlanSetting => ({
  ...planSettingOf(PLAN_INFO[id]),
  name: { studio_1: "Small", studio_2: "Middle", studio_3: "Large" }[id],
  tagline,
  offered: true,
  onRequest: false,
  billingMonths: 12,
  priceCents: 500_000,
  usdCents: 10_100,
  features: [...BASE, ...features],
});
const sale = (one: PlanFeature[], two: PlanFeature[], three: PlanFeature[], tagline = "") =>
  plansForSale(plansWith({ studio_1: setting("studio_1", one, tagline), studio_2: setting("studio_2", two), studio_3: setting("studio_3", three) }), "studio").filter((p) => p.id !== REALTY_PLAN);
const lines = (lang: "en" | "ar" | "tr", plans: ReturnType<typeof sale>) => plans.map((plan, at) => studioPlanLine(lang, plan, plans[at - 1] ?? null));

describe("299.18 a Studio plan's line: the kinds of app it is for", () => {
  const plans = sale(["market"], ["market", "rides", "taxi", "instructors"], ["market", ...EVERY]);

  it("names what each plan adds to the one before it, in three languages", () => {
    expect(lines("en", plans)).toEqual([
      "For shops, restaurants, academies, bookings and multi-vendor apps",
      "Adds ride hailing and academies with many teachers",
      "Every kind of app, with delivery companies, food delivery, schools, universities, travel, and car showrooms too",
    ]);
    expect(lines("ar", plans)).toEqual([
      "للمتاجر والمطاعم والأكاديميات والحجوزات والتطبيقات متعددة المتاجر",
      "تضيف توصيل الركاب والأكاديميات متعددة المدرسين",
      "كل أنواع التطبيقات، ومنها شركات التوصيل وتوصيل الطعام والمدارس والجامعات والسفر ومعارض السيارات",
    ]);
    expect(lines("tr", plans)[1]).toBe("Ek olarak yolcu taşıma ve çok öğretmenli akademiler");
    expect(lines("tr", plans)[2]).toContain("teslimat şirketleri, yemek teslimatı, okullar");
  });

  it("follows the ticks when the team changes them, and never says a kind the plan hasn't", () => {
    // Without multi-vendor apps; a first plan with a kind of its own; a plan with nothing more than the one before.
    expect(lines("en", sale([], ["school"], ["school"]))).toEqual(["For shops, restaurants, academies and bookings", "Adds schools", "With schools too"]);
    expect(lines("en", sale(["school"], ["school", "travel"], ["market"]))).toEqual(["With schools too", "Adds travel", "For shops, restaurants, academies, bookings and multi-vendor apps"]);
  });

  it("stands under the name on the card, and the team's own line instead where it wrote one", () => {
    const card = (list: ReturnType<typeof sale>) =>
      renderToStaticMarkup(createElement(StudioPlanCards, { plans: list, view: POUNDS_VIEW, lang: "en", period: null, contact: { lines: [], country: null } as never }));
    const said = (html: string) => [...html.matchAll(/class="pr-plan-tag">([^<]*)</g)].map((m) => m[1]);
    expect(said(card(plans))).toEqual(lines("en", plans));
    expect(said(card(sale(["market"], ["market", "rides"], ["market", ...EVERY], "Our words")))[0]).toBe("Our words");
  });
});

describe("299.18 the money questions on the pricing page", () => {
  it("are the FAQ's own answers in every language: how to pay, what happens at the end, how to cancel", () => {
    for (const lang of LANGS) {
      // 320 PayPal's words come with it (tests/unit/site-paypal.test.ts).
      expect(faqAnswer(lang, "How do I pay?"), lang).toContain("Stripe");
      expect(faqAnswer(lang, "What happens when my plan ends?"), lang).not.toContain("PayPal");
      expect(faqAnswer(lang, "Can I cancel?"), lang).toContain("](/refund)");
    }
    expect(faqAnswer("en", "What happens when my plan ends?")).toContain("your app is paused");
    expect(faqAnswer("ar", "Can I cancel?")).toMatch(/[؀-ۿ]/);
    expect(faqAnswer("en", "A question nobody asks?")).toBeNull();
  });
});
