import { addDays } from "../bookings/time";
import type { RealtyStore } from "./store";
import type { RealtyInstalmentInput, RealtyPlanMonths } from "./types";

/** 310 "C-0007". */
export const contractNumber = (n: number) => `C-${String(n).padStart(4, "0")}`;

/** The same day so many months later; the month's last when it has no such day (31 January → 28 February). */
export function monthsAfter(day: string, months: number): string {
  const [y, m, d] = day.split("-").map(Number) as [number, number, number];
  const last = new Date(Date.UTC(y, m - 1 + months + 1, 0));
  return new Date(Date.UTC(last.getUTCFullYear(), last.getUTCMonth(), Math.min(d, last.getUTCDate()))).toISOString().slice(0, 10);
}

/**
 * 310 A contract's payments: the down payment on its day, then equal
 * instalments every so many months, in whole units of money; the last takes
 * what rounding left, so that they always add up to the price.
 */
export function paymentsOf(contract: { priceCents: number; downCents: number; years: number; every: RealtyPlanMonths; startsOn: string }): RealtyInstalmentInput[] {
  const { priceCents, startsOn, every } = contract;
  const downCents = Math.min(contract.downCents, priceCents);
  const count = Math.floor((contract.years * 12) / every);
  const rest = priceCents - downCents;
  if (count === 0 || rest === 0) return [{ seq: 0, dueOn: startsOn, amountCents: priceCents }];
  const each = Math.floor(rest / count / 100) * 100;
  const parts = Array.from({ length: count }, (_, i) => ({ seq: i + 1, dueOn: monthsAfter(startsOn, every * (i + 1)), amountCents: i === count - 1 ? rest - each * (count - 1) : each })).filter((p) => p.amountCents > 0);
  return downCents > 0 ? [{ seq: 0, dueOn: startsOn, amountCents: downCents }, ...parts] : parts;
}

/** In whole units of money, as the payments are. */
export const commissionOf = (priceCents: number, percent: number) => Math.round((priceCents * percent) / 10_000) * 100;

export interface PaymentsState {
  paidCents: number;
  leftCents: number;
  /** Past their day and unpaid. */
  lateCents: number;
  late: number;
  next: { dueOn: string; amountCents: number } | null;
}

/** Where a contract's payments stand on a day (of the office's clock). */
export function paymentsState(payments: { dueOn: string; amountCents: number; paidAt: Date | null }[], today: string): PaymentsState {
  const open = payments.filter((p) => p.paidAt === null).sort((a, b) => a.dueOn.localeCompare(b.dueOn));
  const sum = (list: { amountCents: number }[]) => list.reduce((n, p) => n + p.amountCents, 0);
  const late = open.filter((p) => p.dueOn < today);
  return { paidCents: sum(payments.filter((p) => p.paidAt !== null)), leftCents: sum(open), lateCents: sum(late), late: late.length, next: open[0] ? { dueOn: open[0].dueOn, amountCents: open[0].amountCents } : null };
}

/** Payments shown: late ones, and those of the next days. */
export const AHEAD_DAYS = 30;

/** Contracts (one team member's, or everyone's) and the money due on them. Someone who sees only their own hears only of theirs. */
export async function readContracts(store: RealtyStore, appId: string, agentId: string | undefined, today: string) {
  const [all, due] = await Promise.all([store.listContracts({ appId, agentId }), store.listInstalments({ appId, open: true, dueBy: addDays(today, AHEAD_DAYS), limit: 500 })]);
  const of = new Map(all.map((c) => [c.id, c]));
  const payments = due.filter((p) => of.has(p.contractId));
  const sum = (list: { amountCents: number }[]) => list.reduce((n, p) => n + p.amountCents, 0);
  const lateCents = sum(payments.filter((p) => p.dueOn < today));
  return { all, of, payments, lateCents, soonCents: sum(payments) - lateCents };
}
