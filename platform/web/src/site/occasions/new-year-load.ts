import "server-only";
import { newYearCopyFor } from "@/content/occasions";
import { getStore } from "@/lib/data";
import type { OccasionRecord } from "@/lib/data/types";
import { currentOccasion, studioBusinessPlan } from "@/lib/occasions";
import { occasionsOf } from "@/lib/occasions/store";
import { getPlans } from "@/lib/settings/platform";
import type { Plan } from "@/lib/plans";
import { localePath } from "@/i18n/paths";
import type { Lang } from "@/i18n/config";
import { formatMessage } from "@/i18n/format";
import { occasionView } from "./offer";
import { FALLBACK_NEW_YEAR, newYearValues } from "./new-year-offer";
import { NEW_YEAR_PATH } from "./new-year-types";

/**
 * 252 New Year as the team saved it (Admin › Occasions): the one on now,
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

/** The footer's link to New Year's page while the offer is on or about to start; null otherwise. */
export async function newYearLink(lang: Lang, now: Date = new Date()): Promise<{ href: string; label: string } | null> {
  const { occasion } = await newYearOccasion(now);
  return occasionView(occasion, now).on ? { href: localePath(lang, NEW_YEAR_PATH), label: newYearCopyFor(lang).navName } : null;
}

/** The share image's words, in the page's language and the offer's state. */
export async function newYearOgText(lang: Lang, now: Date = new Date()): Promise<{ eyebrow: string; title: string; text: string }> {
  const { occasion, planName } = await newYearOccasion(now);
  const on = occasionView(occasion, now).on;
  const t = newYearCopyFor(lang).og;
  const values = newYearValues(lang, occasion, planName);
  const fill = (text: string) => formatMessage(lang, text, values);
  return { eyebrow: fill(t.eyebrow), title: fill(on ? t.title : t.titleOver), text: fill(on ? t.text : t.textOver) };
}
