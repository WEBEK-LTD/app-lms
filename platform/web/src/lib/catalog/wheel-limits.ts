import type { StoreWheelSlice } from "../data/types";

/**
 * 289.15 The spin wheel's limits and each slice's chance, for the server
 * (lib/catalog/wheel.ts) and the dashboard's form in the browser alike.
 */
export const WHEEL_LIMITS = { minSlices: 4, maxSlices: 8, labelChars: 24, minWeight: 1, maxWeight: 1000, minDays: 1, maxDays: 90 } as const;

/** Each slice's chance in percent (one decimal), for the owner. */
export function sliceChances(slices: readonly Pick<StoreWheelSlice, "weight">[]): number[] {
  const weights = slices.map((s) => (Number.isFinite(s.weight) ? Math.max(0, s.weight) : 0));
  const total = weights.reduce((sum, w) => sum + w, 0);
  return weights.map((w) => (total > 0 ? Math.round((w * 1000) / total) / 10 : 0));
}
