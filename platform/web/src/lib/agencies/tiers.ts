import type { DataStore } from "../data/store";
import type { Agency, AgencyTier, AgencyTiersSetting, AgencyWhiteLabel } from "../data/types";
import { platformSetting } from "../settings/platform";

/**
 * 92 Agencies' tiers: each one's name, its discount off the plans' prices
 * and whether white label is part of it or paid for. The team sets them in
 * Admin › Agencies › Tiers (the owner's decision, 19 December 2026: 20%,
 * 30% and 40% to start, changed later as it likes); unset, these.
 */
export const DEFAULT_AGENCY_TIERS: readonly AgencyTier[] = [
  { key: "tier_1", name: "Silver", discountBp: 2000, whiteLabel: "paid" },
  { key: "tier_2", name: "Gold", discountBp: 3000, whiteLabel: "included" },
  { key: "tier_3", name: "Platinum", discountBp: 4000, whiteLabel: "included" },
];

/** The most tiers the team keeps. */
export const MAX_AGENCY_TIERS = 6;
/** A discount is at most 90% of a plan's price. */
export const MAX_DISCOUNT_BP = 9000;

export const TIER_KEYS = Array.from({ length: MAX_AGENCY_TIERS }, (_, i) => `tier_${i + 1}`);

/** The tiers saved, or the defaults; a saved list that isn't usable is the defaults. */
export function tiersOf(setting: AgencyTiersSetting | null | undefined): AgencyTier[] {
  const saved = (setting?.tiers ?? []).filter((t) => TIER_KEYS.includes(t.key) && t.name.trim() && Number.isInteger(t.discountBp) && t.discountBp >= 0 && t.discountBp <= MAX_DISCOUNT_BP);
  return (saved.length ? saved : DEFAULT_AGENCY_TIERS).map((t) => ({ ...t }));
}

export async function loadAgencyTiers(store: DataStore): Promise<AgencyTier[]> {
  return tiersOf((await platformSetting(store, "agencyTiers"))?.value);
}

/** The agency's tier; one the team removed since is the first tier. */
export function tierOf(agency: Pick<Agency, "tier">, tiers: readonly AgencyTier[]): AgencyTier {
  return tiers.find((t) => t.key === agency.tier) ?? tiers[0] ?? DEFAULT_AGENCY_TIERS[0]!;
}

/** The discount the agency buys at: its own when the team gave it one, else its tier's. */
export function agencyDiscountBp(agency: Pick<Agency, "tier" | "discountBp">, tiers: readonly AgencyTier[]): number {
  return agency.discountBp ?? tierOf(agency, tiers).discountBp;
}

/** Whether white label is part of the agency's tier or paid for. */
export function agencyWhiteLabel(agency: Pick<Agency, "tier">, tiers: readonly AgencyTier[]): AgencyWhiteLabel {
  return tierOf(agency, tiers).whiteLabel;
}

/** A price less a discount, rounded to the cent (never below 0). */
export function wholesaleCents(priceCents: number, discountBp: number): number {
  return Math.max(0, Math.round((priceCents * (10000 - discountBp)) / 10000));
}

/** "20%" from 2000, "12.5%" from 1250. */
export function percentOf(bp: number): string {
  return `${Number((bp / 100).toFixed(2))}%`;
}

export type TiersParsed = { ok: true; tiers: AgencyTier[] } | { ok: false; error: string };

/**
 * The tiers form: `name_<key>`, `discount_<key>` (a percentage) and
 * `white_label_<key>` ("included" or "paid") for each tier kept; a tier
 * without a name is removed (at least one stays).
 */
export function parseTiersForm(form: Record<string, unknown>): TiersParsed {
  const tiers: AgencyTier[] = [];
  for (const key of TIER_KEYS) {
    const name = typeof form[`name_${key}`] === "string" ? (form[`name_${key}`] as string).trim().slice(0, 40) : "";
    if (!name) continue;
    const raw = typeof form[`discount_${key}`] === "string" ? (form[`discount_${key}`] as string).trim().replace(",", ".").replace(/%$/, "") : "";
    const percent = Number(raw);
    if (!raw || !Number.isFinite(percent) || percent < 0 || percent > MAX_DISCOUNT_BP / 100) return { ok: false, error: `Enter ${name}'s discount as a percentage from 0 to ${MAX_DISCOUNT_BP / 100}.` };
    const whiteLabel = form[`white_label_${key}`] === "included" ? "included" : "paid";
    tiers.push({ key, name, discountBp: Math.round(percent * 100), whiteLabel });
  }
  if (!tiers.length) return { ok: false, error: "Keep at least one tier." };
  return { ok: true, tiers };
}

/** An agency's own discount from the admin's form: empty for its tier's. */
export function parseOwnDiscount(raw: unknown): { ok: true; discountBp: number | null } | { ok: false; error: string } {
  const text = typeof raw === "string" ? raw.trim().replace(",", ".").replace(/%$/, "") : "";
  if (!text) return { ok: true, discountBp: null };
  const percent = Number(text);
  if (!Number.isFinite(percent) || percent < 0 || percent > MAX_DISCOUNT_BP / 100) return { ok: false, error: `Enter the discount as a percentage from 0 to ${MAX_DISCOUNT_BP / 100}, or leave it empty for the tier's.` };
  return { ok: true, discountBp: Math.round(percent * 100) };
}
