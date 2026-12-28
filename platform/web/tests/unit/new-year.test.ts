import { beforeEach, describe, expect, it, vi } from "vitest";
import { ICON_NAMES } from "@/components/icon-names";
import { newYearCopyFor } from "@/content/occasions";
import { checkCoupon, couponClaimLimits, findCoupon } from "@/lib/billing/coupons";
import { MemoryStore } from "@/lib/data/memory";
import type { Coupon, CouponRedemption } from "@/lib/data/types";
import { emailTemplate } from "@/lib/email/templates";
import { icuArguments, parseIcu } from "@/lib/i18n/icu";
import {
  BUNDLE_LIFETIME_PRICE_ERROR,
  BUNDLE_ONE_USE_ERROR,
  bundleCouponRule,
  isBundleOccasion,
  lifetimeTeamPriced,
  newOccasion,
  occasionCoupon,
  occasionCoversPlan,
  occasionErrors,
  occasionLifetimeCoupon,
  occasionState,
  occasionWindow,
  studioBusinessPlan,
} from "@/lib/occasions";
import { createOccasion, defaultOccasionYear, readOccasionForm, runOccasionNextYear, setOccasionWebsiteStatus, updateOccasion, type OccasionFields } from "@/lib/occasions/admin";
import { occasionsOf } from "@/lib/occasions/store";
import { PLAN_INFO, planPriceOf, planSettingOf, plansWith, type Plan, type PlanInfo } from "@/lib/plans";
import { clearPlatformSettingsCache } from "@/lib/settings/platform";
import { siteSitemap } from "@/lib/sitemap";
import { PRICED_PAGES } from "@/lib/geo-vary";
import { LANGS } from "@/i18n/config";
import { isLocalizedPath } from "@/i18n/paths";
import { bundleCheckoutPath, bundlePrices, bundleSavings, FALLBACK_NEW_YEAR, newYearValues, PARTNER_YEAR_USD_CENTS, planPricingPath, shownChoices, teamPricedPeriod, WEBSITE_PAGES } from "@/site/occasions/new-year-offer";
import { NEW_YEAR_PATH, type NewYearText, type ShownChoices } from "@/site/occasions/new-year-types";

/**
 * 253 New Year 2027 on Yallapp Studio Business: the two codes (20% off a
 * year, 40% off for life) work only on that plan and on their own period,
 * once per account, to the last second of 1 January in Istanbul; the team
 * saves it in Admin › Occasions, sees the buyers owed a website and is
 * emailed at each; the page's words follow the same shape in every language.
 */

const store = new MemoryStore();
vi.mock("@/lib/data", () => ({ getStore: async () => store }));

const NOW = new Date("2026-12-05T09:00:00Z");
const TEAM = { id: "admin-1", email: "team@yallapp.test" };
const BUSINESS: Plan = "studio_3";

/** Studio's plans as the team named and priced them: Studio Business by the year, with lifetime switched on and priced. */
function teamPlans(lifetime: "priced" | "off" | "on-unpriced" | "unset" = "priced"): Record<Plan, PlanInfo> {
  // "unset": the team never set lifetime, so checkout offers it at its suggested price.
  const periods =
    lifetime === "priced"
      ? { lifetime: { on: true, egpCents: 6000000, usdCents: null } }
      : lifetime === "on-unpriced"
        ? { lifetime: { on: true, egpCents: null, usdCents: null } }
        : lifetime === "unset"
          ? {}
          : { lifetime: { on: false, egpCents: null, usdCents: null } };
  return plansWith({
    studio_1: { ...planSettingOf(PLAN_INFO.studio_1), name: "Starter", priceCents: 100000, usdCents: null, onRequest: false, billingMonths: 12, offered: true },
    studio_3: { ...planSettingOf(PLAN_INFO.studio_3), name: "Business", priceCents: 1200000, usdCents: null, onRequest: false, billingMonths: 12, offered: true, periods: periods as never },
  });
}

function fields(o = newOccasion("new_year", 2026, "", "", NOW, BUSINESS)): OccasionFields {
  const { name, startsOn, endsOn, percent, couponCode, plans, active, plan, lifetimePercent, lifetimeCouponCode } = o;
  return { name, startsOn, endsOn, percent, couponCode, plans, active, plan, lifetimePercent, lifetimeCouponCode };
}

const EGP = (cents: number) => ({ cents, currency: "EGP" as const });
const client = { id: "client-1", activatedAt: null };

function check(coupon: Coupon, plan: PlanInfo, months: 0 | 1 | 6 | 12 | 24 | 36, now = NOW, redemptions: CouponRedemption[] = []) {
  return checkCoupon({ coupon, plan, months, charged: EGP(1200000), client, redemptions, now });
}

function asCoupon(settings: ReturnType<typeof occasionCoupon>, id = "c1"): Coupon {
  return { id, ...settings, addons: null, createdAt: NOW, updatedAt: NOW, createdBy: "t" } as Coupon;
}

describe("253 New Year: the template", () => {
  it("starts on the day the team makes it, ends at the end of 1 January 2027 in Istanbul, and is named for 2027", () => {
    const o = newOccasion("new_year", 2026, "x", "t", NOW, BUSINESS);
    expect(o).toMatchObject({ name: "New Year 2027", startsOn: "2026-12-05", endsOn: "2027-01-01", percent: 20, couponCode: "NEWYEAR20", lifetimePercent: 40, lifetimeCouponCode: "NEWYEAR40", plan: BUSINESS, plans: "studio" });
    expect(isBundleOccasion(o)).toBe(true);
    // 23:59:59.999 on 1 January in Istanbul (UTC+3) is 20:59:59.999 UTC.
    expect(occasionWindow(o).end.toISOString()).toBe("2027-01-01T20:59:59.999Z");
    expect(occasionState(o, new Date("2027-01-01T20:59:59.999Z"))).toBe("live");
    expect(occasionState(o, new Date("2027-01-01T21:00:00.000Z"))).toBe("ended");
    // Made in November it starts on its usual first day.
    expect(newOccasion("new_year", 2026, "x", "t", new Date("2026-11-20T09:00:00Z"), BUSINESS).startsOn).toBe("2026-12-01");
    // Black Friday's own days are unchanged.
    expect(newOccasion("black_friday", 2026, "x", "t", NOW)).toMatchObject({ name: "Black Friday 2026", startsOn: "2026-11-01", endsOn: "2026-11-30" });
  });

  it("defaults to the year it starts in, last year's on 1 January", () => {
    expect(defaultOccasionYear("new_year", NOW)).toBe(2026);
    expect(defaultOccasionYear("new_year", new Date("2027-01-01T20:00:00Z"))).toBe(2026);
    expect(defaultOccasionYear("new_year", new Date("2027-01-01T21:00:00Z"))).toBe(2027);
    expect(defaultOccasionYear("black_friday", NOW)).toBe(2027);
  });

  it("finds Studio's plan the team named Business, and only a Studio plan", () => {
    expect(studioBusinessPlan(teamPlans())).toBe("studio_3");
    // The regular Business isn't it.
    expect(studioBusinessPlan(plansWith({}))).toBeNull();
    expect(occasionErrors({ ...newOccasion("new_year", 2026, "x", "t", NOW, "business") })).toHaveProperty("plan");
    expect(occasionErrors({ ...newOccasion("new_year", 2026, "x", "t", NOW, null) })).toHaveProperty("plan");
    expect(occasionErrors(newOccasion("new_year", 2026, "x", "t", NOW, BUSINESS))).toEqual({});
    expect(occasionErrors({ ...newOccasion("new_year", 2026, "x", "t", NOW, BUSINESS), lifetimeCouponCode: "NEWYEAR20" })).toHaveProperty("lifetimeCouponCode");
  });
});

describe("253 New Year: the codes, on the server", () => {
  const plans = teamPlans();
  const o = newOccasion("new_year", 2026, "x", "t", NOW, BUSINESS);
  const yearly = asCoupon(occasionCoupon(o), "y");
  const lifetime = asCoupon(occasionLifetimeCoupon(o)!, "l");

  it("NEWYEAR20 takes 20% off Studio Business for a year, and nothing else", () => {
    expect(yearly).toMatchObject({ code: "NEWYEAR20", discount: { kind: "percent", percent: 20 }, plans: [BUSINESS], periods: [12], maxPerClient: 1, active: true });
    expect(check(yearly, plans[BUSINESS], 12)).toMatchObject({ ok: true, amountCents: 960000, discountCents: 240000 });
    // Monthly, 6 months, 2 and 3 years and lifetime are refused.
    for (const months of [1, 6, 24, 36, 0] as const) expect(check(yearly, plans[BUSINESS], months).ok, `months ${months}`).toBe(false);
    expect(check(yearly, plans[BUSINESS], 1)).toEqual({ ok: false, error: "This coupon doesn't apply to monthly billing." });
  });

  it("NEWYEAR40 takes 40% off Studio Business for life, and nothing else", () => {
    expect(lifetime).toMatchObject({ code: "NEWYEAR40", discount: { kind: "percent", percent: 40 }, plans: [BUSINESS], periods: [0], maxPerClient: 1 });
    expect(check(lifetime, plans[BUSINESS], 0)).toMatchObject({ ok: true, amountCents: 720000 });
    for (const months of [1, 6, 12, 24, 36] as const) expect(check(lifetime, plans[BUSINESS], months).ok, `months ${months}`).toBe(false);
  });

  it("neither works on the regular apps' plans or Studio's other plans", () => {
    for (const plan of ["starter", "growth", "pro", "business", "studio_1", "studio_2"] as const) {
      expect(check(yearly, plans[plan], 12).ok, plan).toBe(false);
      expect(check(lifetime, plans[plan], 0).ok, plan).toBe(false);
      expect(occasionCoversPlan(o, plan)).toBe(false);
    }
    expect(occasionCoversPlan(o, BUSINESS)).toBe(true);
    // Without a plan the codes work on none.
    const none = asCoupon(occasionCoupon({ ...o, plan: null }));
    expect(none.plans).toEqual([]);
    expect(check(none, plans[BUSINESS], 12).ok).toBe(false);
  });

  it("stops at the end of 1 January in Istanbul, and doesn't start before its first day", () => {
    expect(check(yearly, plans[BUSINESS], 12, new Date("2027-01-01T20:59:59.999Z")).ok).toBe(true);
    expect(check(yearly, plans[BUSINESS], 12, new Date("2027-01-01T21:00:00.000Z"))).toEqual({ ok: false, error: "This coupon has expired." });
    expect(check(lifetime, plans[BUSINESS], 0, new Date("2027-01-02T09:00:00Z"))).toEqual({ ok: false, error: "This coupon has expired." });
    expect(check(yearly, plans[BUSINESS], 12, new Date("2026-12-04T20:59:59Z"))).toEqual({ ok: false, error: "This coupon isn't valid yet." });
  });

  it("each code once per account", () => {
    const used: CouponRedemption = { couponId: "y", paymentId: "p1", clientId: client.id, code: "NEWYEAR20", plan: BUSINESS, fullCents: 1200000, discountCents: 240000, currency: "EGP", status: "redeemed", createdAt: NOW, redeemedAt: NOW };
    expect(check(yearly, plans[BUSINESS], 12, NOW, [used])).toEqual({ ok: false, error: "You've already used this coupon." });
    expect(check(yearly, plans[BUSINESS], 12, NOW, [{ ...used, clientId: "someone-else" }]).ok).toBe(true);
  });

  it("is off when the team turns the occasion off", () => {
    expect(check(asCoupon(occasionCoupon({ ...o, active: false })), plans[BUSINESS], 12)).toEqual({ ok: false, error: "This coupon code isn't valid." });
  });
});

describe("253 New Year: the page's prices", () => {
  const o = newOccasion("new_year", 2026, "x", "t", NOW, BUSINESS);
  const view = { display: "EGP" as const, egpPerUsd: null };

  it("shows a year and lifetime at the prices the payment form charges", () => {
    const prices = bundlePrices(teamPlans()[BUSINESS], o, view, "kashier");
    expect(prices.map((p) => [p.key, p.code, p.full.cents, p.offer.cents, p.chargedWithCode])).toEqual([
      ["12", "NEWYEAR20", 1200000, 960000, 960000],
      ["lifetime", "NEWYEAR40", 6000000, 3600000, 3600000],
    ]);
  });

  it("hides lifetime until the team switches it on and prices it", () => {
    for (const state of ["off", "on-unpriced"] as const) {
      const plan = teamPlans(state)[BUSINESS];
      expect(teamPricedPeriod(plan, "lifetime"), state).toBeNull();
      expect(bundlePrices(plan, o, view, "kashier").map((p) => p.key), state).toEqual(["12"]);
    }
    expect(bundlePrices(null, o, view, "kashier")).toEqual([]);
  });

  it("299.8 its words speak of both choices only when both are shown", () => {
    const shown = (plan: PlanInfo | null) => shownChoices(bundlePrices(plan, o, view, "kashier"));
    expect(shown(teamPlans()[BUSINESS])).toBe("both");
    for (const state of ["off", "on-unpriced", "unset"] as const) expect(shown(teamPlans(state)[BUSINESS]), state).toBe("12");
    expect(shown(null)).toBe("12");
    expect(shownChoices([{ key: "lifetime" }])).toBe("lifetime");
  });

  it("253 saves the code's discount, a year of WABEK Business and a year of the website, in the page's currency", () => {
    const [yearly, lifetime] = bundlePrices(teamPlans()[BUSINESS], o, view, "kashier");
    // Pounds at 50 a dollar: $1,908 is EGP 95,400 and $300 is EGP 15,000.
    const egp = { display: "EGP" as const, egpPerUsd: 50 };
    expect(bundleSavings(yearly!, egp)).toMatchObject({ discount: { cents: 240000, currency: "EGP" }, otp: { cents: 9540000, currency: "EGP" }, website: { cents: 1500000, currency: "EGP" }, total: { cents: 11280000, currency: "EGP" }, converted: true });
    expect(bundleSavings(lifetime!, egp).total).toEqual({ cents: 2400000 + 9540000 + 1500000, currency: "EGP" });
    // Without a rate the dollars stay dollars, and there's no total in one currency.
    expect(bundleSavings(yearly!, view)).toMatchObject({ otp: { cents: 190800, currency: "USD" }, total: null });
    expect(PARTNER_YEAR_USD_CENTS).toEqual({ otp: 190800, website: 30000 });
  });

  it("goes to the Studio project's checkout with the plan, the period and the code", () => {
    expect(bundleCheckoutPath(BUSINESS, "12", "NEWYEAR20")).toBe("/studio/project/license?plan=studio_3&period=12&coupon=NEWYEAR20#renew");
    expect(bundleCheckoutPath(BUSINESS, "lifetime", "NEWYEAR40")).toBe("/studio/project/license?plan=studio_3&period=lifetime&coupon=NEWYEAR40#renew");
  });

  it("253 sends to the one plan's card on the pricing page, at its yearly price, never to all the plans", () => {
    expect(planPricingPath("en", BUSINESS)).toBe("/pricing?period=12#plan-studio_3");
    expect(planPricingPath("ar", BUSINESS)).toBe("/ar/pricing?period=12#plan-studio_3");
    expect(planPricingPath("tr", BUSINESS)).toBe("/tr/pricing?period=12#plan-studio_3");
    expect(planPricingPath("en", null)).toBeNull();
  });

  it("is off until the team saves and turns it on", () => {
    expect(FALLBACK_NEW_YEAR.active).toBe(false);
    expect(occasionState(FALLBACK_NEW_YEAR, NOW)).toBe("off");
  });

  it("is listed, priced per visitor and in every language", () => {
    expect(isLocalizedPath(NEW_YEAR_PATH)).toBe(true);
    expect(PRICED_PAGES).toEqual(expect.arrayContaining(["/new-year", "/ar/new-year", "/tr/new-year"]));
    expect(siteSitemap("https://yallapp.com.tr").map((e) => e.url)).toEqual(expect.arrayContaining([expect.stringMatching(/\/new-year$/)]));
  });
});

describe("253 New Year: its words", () => {
  const SHOWN: ShownChoices[] = ["both", "12", "lifetime"];
  const COPIES = LANGS.flatMap((lang) => SHOWN.map((shown) => ({ lang, shown, name: `${lang} ${shown}`, t: newYearCopyFor(lang, shown) })));
  const en = newYearCopyFor("en");
  const shape = (t: NewYearText) => [t.steps.items.length, t.terms.items.length, t.faq.items.length];
  const strings = (value: unknown): string[] => (typeof value === "string" ? [value] : Array.isArray(value) ? value.flatMap(strings) : value && typeof value === "object" ? Object.values(value).flatMap(strings) : []);

  it("has the same shape and placeholders in Arabic and Turkish, whichever choices are shown", () => {
    for (const { shown, name, t } of COPIES) {
      expect(shape(t), name).toEqual(shape(en));
      const a = strings(t);
      const b = strings(newYearCopyFor("en", shown));
      expect(a.length, name).toBe(b.length);
      const args = (text: string) => [...icuArguments(parseIcu(text)).keys()].sort();
      a.forEach((text, i) => expect(args(text), `${name}: ${text}`).toEqual(args(b[i]!)));
    }
  });

  it("299.8 promises one choice, and names one code, when one is shown", () => {
    const TWO = /two (choices|codes)|a year, or for life|خيار|الرمزين|سنة، أو مدى|İki (seçene|kod)|iki kod|ya da ömür boyu/;
    for (const { shown, name, t } of COPIES) {
      // Each card's own line stays: a choice that isn't shown has no card.
      const all = strings({ ...t, choices: { ...t.choices, yearlyNote: "", lifetimeNote: "" } }).join("\n");
      expect(all.includes("{yearly}") && all.includes("{codeYearly}"), name).toBe(shown !== "lifetime");
      expect(all.includes("{lifetime}") && all.includes("{codeLifetime}"), name).toBe(shown !== "12");
      if (shown === "both") expect(all, name).toMatch(TWO);
      else {
        expect(all, name).not.toMatch(TWO);
        expect(all, name).not.toMatch(shown === "12" ? /\{(lifetime|codeLifetime)\}/ : /\{(yearly|codeYearly)\}/);
      }
    }
    expect(newYearCopyFor("en", "12").hero.seeChoices).toBe("See the offer");
    expect(newYearCopyFor("en").terms.items[3]).toContain("One of the two codes, once per account");
  });

  it("299.8 is a New Year's gift in every language, from Yallapp", () => {
    for (const { name, t } of COPIES) {
      expect(strings(t).join("\n"), name).not.toMatch(/christmas|كريسماس|noel|يلا\s?آب|واتساب|دومين/i);
      expect(t.hero.title, name).toMatch(/Yallapp/);
    }
  });

  it("lists the website's terms the owner set, in four groups, with its delivery, contact and renewal, and no webek.org prices", () => {
    for (const { name: lang, t } of COPIES) {
      expect(t.website.groups.map((g) => g.items.length), lang).toEqual([4, 3, 3, 1]);
      // The partners' prices only in the savings' note, which says where they come from.
      const all = strings({ ...t, savings: { ...t.savings, note: "" } }).join("\n");
      expect(all, lang).toContain("webek.org");
      expect(all, lang).toContain("{pages}");
      expect(all, lang).toMatch(/50/);
      expect(all, lang).not.toMatch(/(\$|€|£|EGP|USD|TL|₺)\s?\d|\d+\s?(EGP|USD|TL|₺)|\bai\b/i);
      expect(t.savings.note, lang).toContain("$1,908");
      expect(t.savings.note, lang).toContain("$300");
      expect(t.bundle.otp.items, lang).toHaveLength(5);
      // 253 WABEK Business as its own section: five groups, the same in every language.
      expect(t.wabek.groups.map((g) => g.items.length), lang).toEqual([3, 4, 3, 2, 5]);
    }
    expect(en.website.delivery).toBe("Delivered in 3 days to 1 week, depending on the kind of business.");
    expect(en.website.renewal).toContain("50% off for as long as you stay subscribed to Yallapp");
    expect(newYearValues("en", FALLBACK_NEW_YEAR, "Business").pages).toBe(String(WEBSITE_PAGES));
    expect(WEBSITE_PAGES).toBe(12);
  });

  it("253 speaks of Studio {plan} only, never of all the plans", () => {
    for (const { name: lang, t } of COPIES) {
      for (const text of [t.bundle.care.text, t.hero.seePricing, t.hero.offText, t.hero.overText, t.final.textOver, t.choices.noneLink, t.meta.descriptionOver]) {
        expect(text, `${lang}: ${text}`).toContain("{plan}");
      }
      const all = strings(t).join("\n");
      expect(all, lang).not.toMatch(/every Yallapp Studio plan|Yallapp Studio's plans|See the plans|كل باقات|باقات Yallapp Studio بأسعارها|اطّلع على الباقات|Her Yallapp Studio paketi|Yallapp Studio paketleri|Paketleri görün/);
    }
    expect(newYearCopyFor("en").bundle.care.text).toBe("What Yallapp Studio {plan} does for you:");
    expect(newYearCopyFor("ar").bundle.care.text).toBe("ما تفعله لك باقة Yallapp Studio {plan}:");
  });

  it("uses Material Symbols the site has", () => {
    const src = ["campaign", "inbox", "label", "forum", "groups", "send", "verified_user", "key", "hub", "apps", "monitoring", "link", "smartphone", "public", "devices", "lock", "bolt", "search", "translate", "history", "shield", "language", "chat", "sell", "schedule", "account_circle", "dashboard_customize", "payments", "web", "verified", "confirmation_number", "event_busy", "celebration", "school", "palette", "quiz", "sync", "support_agent", "rocket_launch", "storefront", "content_copy"];
    for (const name of src) expect(ICON_NAMES as readonly string[]).toContain(name);
  });
});

describe("253 New Year: Admin › Occasions", () => {
  beforeEach(async () => {
    clearPlatformSettingsCache();
    for (const key of ["occasions", "plans"]) await store.setPlatformSetting(key as never, (key === "plans" ? {} : { items: [] }) as never, "t", NOW);
    clearPlatformSettingsCache();
  });

  async function created() {
    const result = await createOccasion(store, { template: "new_year", fields: fields() }, TEAM, NOW);
    if (!result.ok) throw new Error(JSON.stringify(result.errors));
    return result.occasion;
  }

  it("reads the bundle's form: its plan and lifetime code", () => {
    const read = readOccasionForm({ name: "New Year 2027", startsOn: "2026-12-05", endsOn: "2027-01-01", percent: "20", couponCode: "newyear20", bundle: "on", plan: BUSINESS, lifetimePercent: "40", lifetimeCouponCode: " newyear40 ", active: "on" });
    expect(read).toMatchObject({ plans: "studio", plan: BUSINESS, percent: 20, couponCode: "NEWYEAR20", lifetimePercent: 40, lifetimeCouponCode: "NEWYEAR40", active: true });
  });

  it("creating it makes its two coupons, each for Studio Business and its own period", async () => {
    const ny = await created();
    const yearly = await store.getCoupon(ny.couponId!);
    const lifetime = await store.getCoupon(ny.lifetimeCouponId!);
    expect(yearly).toMatchObject({ code: "NEWYEAR20", plans: [BUSINESS], periods: [12], maxPerClient: 1 });
    expect(lifetime).toMatchObject({ code: "NEWYEAR40", plans: [BUSINESS], periods: [0], maxPerClient: 1, discount: { kind: "percent", percent: 40 } });
    expect(yearly!.validUntil!.toISOString()).toBe("2027-01-01T20:59:59.999Z");
    expect(lifetime!.validUntil!.toISOString()).toBe("2027-01-01T20:59:59.999Z");
    // Saving again updates both, never adds more.
    expect((await updateOccasion(store, ny.id, { ...fields(), lifetimePercent: 35, active: false }, TEAM, NOW)).ok).toBe(true);
    expect((await store.getCoupon(ny.lifetimeCouponId!))).toMatchObject({ discount: { kind: "percent", percent: 35 }, active: false });
    expect((await store.listCoupons()).length).toBe(2);
  });

  it("refuses a code another occasion has", async () => {
    await created();
    const bf = newOccasion("black_friday", 2027, "", "", NOW);
    const result = await createOccasion(store, { template: "black_friday", fields: { ...bf, couponCode: "NEWYEAR40" } }, TEAM, NOW);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.errors.couponCode).toMatch(/NEWYEAR40 is the coupon of New Year 2027/);
  });

  it("run again next year keeps this year's two coupons under their year", async () => {
    const ny = await created();
    const after = new Date("2027-01-02T09:00:00Z");
    const result = await runOccasionNextYear(store, ny.id, TEAM, after);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.occasion).toMatchObject({ name: "New Year 2028", endsOn: "2028-01-01", couponCode: "NEWYEAR20", lifetimeCouponCode: "NEWYEAR40", websites: {} });
    expect(await store.getCoupon(ny.couponId!)).toMatchObject({ code: "NEWYEAR20-2026", active: false });
    expect(await store.getCoupon(ny.lifetimeCouponId!)).toMatchObject({ code: "NEWYEAR40-2026", active: false });
  });

  it("253 one offer use per account: whichever code was used, the other is refused, on the server", async () => {
    const ny = await created();
    const plans = teamPlans();
    const user = await store.createUser({ email: "one@studio.test", name: "One Use", passwordHash: null, now: NOW });
    const buyer = await store.createClient({ userId: user.id, whatsapp: "+905000000001", siteUrl: "", now: NOW });
    const other = { id: "someone-else", activatedAt: null };
    const find = (code: string, months: 0 | 12, who: { id: string; activatedAt: Date | null } = buyer) =>
      findCoupon(store, { code, plan: plans[BUSINESS], months, charged: EGP(months ? 1200000 : 6000000), client: who, now: NOW });
    expect((await find("NEWYEAR40", 0)).ok).toBe(true);
    await store.claimCouponRedemption(
      { couponId: ny.couponId!, paymentId: "pay-y", clientId: buyer.id, code: "NEWYEAR20", plan: BUSINESS, fullCents: 1200000, discountCents: 240000, currency: "EGP", status: "redeemed", createdAt: NOW, redeemedAt: NOW },
      { maxRedemptions: null, maxPerClient: 1, pendingSince: NOW },
    );
    expect(await find("NEWYEAR40", 0)).toEqual({ ok: false, error: BUNDLE_ONE_USE_ERROR });
    // The plain words come before the period's own refusal.
    expect(await find("NEWYEAR40", 12)).toEqual({ ok: false, error: BUNDLE_ONE_USE_ERROR });
    expect(await find("NEWYEAR20", 12)).toEqual({ ok: false, error: "You've already used this coupon." });
    // Another account still can.
    expect((await find("NEWYEAR40", 0, other)).ok).toBe(true);
    // And the other way round: a pending lifetime payment holds its place too.
    await store.claimCouponRedemption(
      { couponId: ny.lifetimeCouponId!, paymentId: "pay-l", clientId: other.id, code: "NEWYEAR40", plan: BUSINESS, fullCents: 6000000, discountCents: 2400000, currency: "EGP", status: "pending", createdAt: NOW, redeemedAt: null },
      { maxRedemptions: null, maxPerClient: 1, pendingSince: NOW },
    );
    expect(await find("NEWYEAR20", 12, other)).toEqual({ ok: false, error: BUNDLE_ONE_USE_ERROR });
  });

  it("253 two payments at the same instant with NEWYEAR20 and NEWYEAR40: exactly one passes", async () => {
    const ny = await created();
    const plans = teamPlans();
    const user = await store.createUser({ email: "race@studio.test", name: "Race", passwordHash: null, now: NOW });
    const buyer = await store.createClient({ userId: user.id, whatsapp: "+905000000002", siteUrl: "", now: NOW });
    // Both codes check out before either is used, as two tabs would see them.
    const yearly = await findCoupon(store, { code: "NEWYEAR20", plan: plans[BUSINESS], months: 12, charged: EGP(1200000), client: buyer, now: NOW });
    const lifetime = await findCoupon(store, { code: "NEWYEAR40", plan: plans[BUSINESS], months: 0, charged: EGP(6000000), client: buyer, now: NOW });
    if (!yearly.ok || !lifetime.ok) throw new Error("both codes should check out");
    expect(yearly.oneOfCoupons?.sort()).toEqual([ny.couponId!, ny.lifetimeCouponId!].sort());
    expect(lifetime.oneOfCoupons?.sort()).toEqual([ny.couponId!, ny.lifetimeCouponId!].sort());
    const claim = (check: typeof yearly, paymentId: string, months: 0 | 12) =>
      store.claimCouponRedemption(
        { couponId: check.coupon.id, paymentId, clientId: buyer.id, code: check.coupon.code, plan: BUSINESS, fullCents: check.fullCents, discountCents: check.discountCents, currency: "EGP", status: "pending", createdAt: NOW, redeemedAt: null },
        couponClaimLimits(check.coupon, NOW, check.oneOfCoupons),
        { id: paymentId, clientId: buyer.id, appId: null, plan: BUSINESS, months, amountCents: check.amountCents, currency: "EGP", status: "pending", tokenHash: paymentId.padEnd(64, "0"), paymentId: null, createdAt: NOW, paidAt: null } as never,
      );
    const results = await Promise.all([claim(yearly, "race-y", 12), claim(lifetime, "race-l", 0)]);
    expect(results.filter(Boolean)).toHaveLength(1);
    const uses = (await store.listCouponRedemptions({ clientId: buyer.id })).filter((r) => r.couponId === ny.couponId || r.couponId === ny.lifetimeCouponId);
    expect(uses).toHaveLength(1);
  });

  it("253 NEWYEAR40 only on a lifetime price the team set itself, never on a suggested one", async () => {
    await created();
    const client2 = { id: "client-lifetime", activatedAt: null };
    const find = (plans: Record<Plan, PlanInfo>) => findCoupon(store, { code: "NEWYEAR40", plan: plans[BUSINESS], months: 0, charged: EGP(6000000), client: client2, now: NOW });
    expect((await find(teamPlans("priced"))).ok).toBe(true);
    // Left to its suggested price: checkout offers lifetime, the code is refused.
    expect(planPriceOf(teamPlans("unset")[BUSINESS], "lifetime")).not.toBeNull();
    expect(lifetimeTeamPriced(teamPlans("unset")[BUSINESS])).toBe(false);
    expect(await find(teamPlans("unset"))).toEqual({ ok: false, error: BUNDLE_LIFETIME_PRICE_ERROR });
    expect(await find(teamPlans("on-unpriced"))).toEqual({ ok: false, error: BUNDLE_LIFETIME_PRICE_ERROR });
    // The page hides it the same way.
    expect(teamPricedPeriod(teamPlans("unset")[BUSINESS], "lifetime")).toBeNull();
    // Black Friday's coupons aren't touched by these rules.
    expect(bundleCouponRule([newOccasion("black_friday", 2026, "bf", "t", NOW)], "anything")).toBeNull();
  });

  it("lists the buyers owed a website, sets where each is, and emails the team at each payment", async () => {
    const ny = await created();
    const user = await store.createUser({ email: "buyer@studio.test", name: "Nour Buyer", passwordHash: null, now: NOW });
    const buyer = await store.createClient({ userId: user.id, whatsapp: "+905000000000", siteUrl: "", now: NOW });
    await store.claimCouponRedemption(
      { couponId: ny.lifetimeCouponId!, paymentId: "pay-1", clientId: buyer.id, code: "NEWYEAR40", plan: BUSINESS, fullCents: 6000000, discountCents: 2400000, currency: "EGP", status: "redeemed", createdAt: NOW, redeemedAt: NOW },
      { maxRedemptions: null, maxPerClient: 1, pendingSince: NOW },
    );
    const { occasionWebsiteBuyers, notifyWebsiteOwed } = await import("@/lib/occasions/websites");
    const saved = (await occasionsOf(store, { fresh: true })).find((o) => o.id === ny.id)!;
    // The coupons are shared by this file's tests: this one's own payment.
    expect((await occasionWebsiteBuyers(store, saved)).filter((b) => b.paymentId === "pay-1")).toMatchObject([{ paymentId: "pay-1", name: "Nour Buyer", email: "buyer@studio.test", period: "Lifetime", code: "NEWYEAR40", status: "to_start" }]);

    expect(await setOccasionWebsiteStatus(store, { id: ny.id, paymentId: "pay-1", status: "in_progress" }, TEAM, NOW)).toEqual({ ok: true, status: "in_progress" });
    expect(await setOccasionWebsiteStatus(store, { id: ny.id, paymentId: "pay-2", status: "delivered" }, TEAM, NOW)).toMatchObject({ ok: false });
    expect(await setOccasionWebsiteStatus(store, { id: ny.id, paymentId: "pay-1", status: "done" }, TEAM, NOW)).toMatchObject({ ok: false });
    const now = (await occasionsOf(store, { fresh: true })).find((o) => o.id === ny.id)!;
    expect((await occasionWebsiteBuyers(store, now)).find((b) => b.paymentId === "pay-1")!.status).toBe("in_progress");

    // The team's email: once a payment with one of its codes is confirmed; none for another payment.
    const send = vi.spyOn(await import("@/lib/email/send"), "sendTemplate").mockResolvedValue({} as never);
    vi.stubEnv("SUPER_ADMIN_EMAILS", "owner@yallapp.test");
    expect(await notifyWebsiteOwed(store, buyer, { id: "pay-1", plan: BUSINESS, months: 0 })).toBe(true);
    expect(send).toHaveBeenCalledWith("occasion_website_team", "owner@yallapp.test", expect.objectContaining({ client_name: "Nour Buyer", code: "NEWYEAR40", period: "lifetime" }));
    expect(await notifyWebsiteOwed(store, buyer, { id: "pay-other", plan: BUSINESS, months: 12 })).toBe(false);
    vi.unstubAllEnvs();
    send.mockRestore();
    expect(emailTemplate("occasion_website_team")?.body).toContain("webek.org");

    // 291.12 Its payment deleted from our team's lists: the website is still owed.
    await store.createPlanPayment({ id: "pay-1", clientId: buyer.id, appId: null, plan: BUSINESS, months: 0, amountCents: 3600000, currency: "EGP", status: "paid", tokenHash: "a".repeat(64), paymentId: "in_1", createdAt: NOW, paidAt: NOW });
    await store.setPlanPaymentsDeleted({ ids: ["pay-1"], deleted: { at: NOW, by: "team@yallapp.test" } });
    expect(await store.listCouponRedemptions({ clientId: buyer.id })).toEqual([]);
    expect((await occasionWebsiteBuyers(store, now)).find((b) => b.paymentId === "pay-1")).toMatchObject({ name: "Nour Buyer", status: "in_progress" });
  });
});
