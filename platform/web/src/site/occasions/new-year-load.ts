import "server-only";
import { newYearCopyFor } from "@/content/occasions";
import { visitorPriceView } from "@/lib/billing/display";
import { getStore } from "@/lib/data";
import type { OccasionRecord } from "@/lib/data/types";
import { effectivePlans } from "@/lib/entitlements";
import { currentOccasion, studioBusinessPlan } from "@/lib/occasions";
import { occasionsOf } from "@/lib/occasions/store";
import { getPlans, yallappBilling } from "@/lib/settings/platform";
import { siteTexts } from "@/lib/studio-only";
import { planOffered, type Plan, type PlanInfo, type PriceView } from "@/lib/plans";
import { localePath } from "@/i18n/paths";
import type { Lang } from "@/i18n/config";
import { formatMessage } from "@/i18n/format";
import { occasionView } from "./offer";
import { bundlePrices, FALLBACK_NEW_YEAR, newYearValues, shownChoices, type BundlePrice } from "./new-year-offer";
import { NEW_YEAR_PATH, type ShownChoices } from "./new-year-types";

/**
 * 253 New Year as the team saved it (Admin › Occasions): the one on now,
 * else the next, else the last; until the team saves one, or when the
 * database can't be read (a build), New Year 2027 turned off
 * (`FALLBACK_NEW_YEAR`). Its plan is the one it was saved with, else
 * Studio's plan the team named Business.
 */
export async function newYearOccasion(now: Date): Promise<{ occasion: OccasionRecord; plan: Plan | null; planName: string }> {
  try {
    const store = await getStore();
    const [items, plans] = await Promise.all([occasionsOf(store), getPlans(store)]);
    const occasion = currentOccasion(items, "new_year", now) ?? FALLBACK_NEW_YEAR;
    const plan = occasion.plan ?? studioBusinessPlan(plans);
    return { occasion, plan, planName: plan ? plans[plan].name : "Business" };
  } catch {
    return { occasion: FALLBACK_NEW_YEAR, plan: null, planName: "Business" };
  }
}

/** The offer's plan (only while it is for sale) and its choices at the prices the payment form charges, as the page shows them. */
export async function newYearPrices(occasion: OccasionRecord, planId: Plan | null): Promise<{ plan: PlanInfo | null; prices: BundlePrice[]; priceView: PriceView }> {
  const store = await getStore();
  const [all, priceView, billing] = await Promise.all([effectivePlans(store), visitorPriceView(store), yallappBilling(store)]);
  const plan = planId && planOffered(all[planId]) ? all[planId] : null;
  return { plan, prices: bundlePrices(plan, occasion, priceView, billing.planProvider), priceView };
}

/** 299.8 The choices the page shows, for its title and share image; not read while the offer isn't on, when neither names a choice. */
export async function newYearShown(occasion: OccasionRecord, planId: Plan | null, on: boolean): Promise<ShownChoices> {
  return on ? shownChoices((await newYearPrices(occasion, planId)).prices) : "both";
}

/** 299.8 The choices New Year's emails speak of (lib/mailing/templates.ts): those the page shows, or will once the offer starts. */
export async function newYearMailChoices(now: Date = new Date()): Promise<ShownChoices> {
  const { occasion, plan } = await newYearOccasion(now);
  return newYearShown(occasion, plan, true);
}

/** The footer's link to New Year's page while the offer is on or about to start; null otherwise. */
export async function newYearLink(lang: Lang, now: Date = new Date()): Promise<{ href: string; label: string } | null> {
  const { occasion } = await newYearOccasion(now);
  return occasionView(occasion, now).on ? { href: localePath(lang, NEW_YEAR_PATH), label: newYearCopyFor(lang).navName } : null;
}

/** The share image's words, in the page's language and the offer's state. */
export async function newYearOgText(lang: Lang, now: Date = new Date()): Promise<{ eyebrow: string; title: string; text: string }> {
  const { occasion, plan, planName } = await newYearOccasion(now);
  const on = occasionView(occasion, now).on;
  const { say } = await siteTexts(lang);
  const t = say(newYearCopyFor(lang, await newYearShown(occasion, plan, on)).og);
  const values = newYearValues(lang, occasion, planName);
  const fill = (text: string) => formatMessage(lang, text, values);
  return { eyebrow: fill(t.eyebrow), title: fill(on ? t.title : t.titleOver), text: fill(on ? t.text : t.textOver) };
}
