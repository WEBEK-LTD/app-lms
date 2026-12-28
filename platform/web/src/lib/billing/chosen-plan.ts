import { localePath } from "@/i18n/paths";
import type { Lang } from "@/i18n/config";
import type { DataStore } from "../data/store";
import type { SignupSource } from "../data/types";
import { isPlan, type Plan } from "../plans";
import { isPeriodKey, type PeriodKey } from "./periods";

/**
 * 299.18 The plan a visitor pressed on the website, with the period and an
 * offer's code: carried to the sign-up page in its address
 * (components/campaign.tsx keeps it in the form), saved with the sign-up
 * (`SignupSource`), and chosen already on the Plan page until the account
 * has a plan. Before, every "Start with Pro" led to an empty sign-up and the
 * choice was made a second time.
 */
export interface ChosenPlan {
  plan: Plan;
  period: PeriodKey | null;
  coupon: string | null;
}

/** The sign-up page's address with the plan chosen. */
export function signUpWithPlan(lang: Lang, chosen: { plan: string; period?: string | null; coupon?: string | null }): string {
  const query = new URLSearchParams({ plan: chosen.plan });
  if (chosen.period) query.set("period", chosen.period);
  if (chosen.coupon) query.set("coupon", chosen.coupon);
  return `${localePath(lang, "/sign-up")}?${query}`;
}

/** What a saved sign-up says about the plan, checked again; null when it says none. */
export function chosenOf(source: SignupSource | null | undefined): ChosenPlan | null {
  if (!source || !isPlan(source.plan)) return null;
  return { plan: source.plan, period: isPeriodKey(source.period) ? source.period : null, coupon: source.coupon ?? null };
}

/** The plan a client chose on the website before signing up; without the offer's code once that has ended, so the Plan page never opens on "expired". */
export async function chosenPlan(store: Pick<DataStore, "listClientMilestones" | "getCouponByCode">, clientId: string, now: Date): Promise<ChosenPlan | null> {
  const rows = await store.listClientMilestones(clientId);
  const chosen = chosenOf(rows.find((row) => row.kind === "signed_up")?.source);
  if (!chosen?.coupon) return chosen;
  const coupon = await store.getCouponByCode(chosen.coupon);
  const ended = !coupon?.active || (coupon.validUntil !== null && coupon.validUntil.getTime() < now.getTime());
  return ended ? { ...chosen, coupon: null } : chosen;
}
