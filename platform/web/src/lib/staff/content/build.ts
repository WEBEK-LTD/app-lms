import { formatCents } from "../../catalog/money";
import type { Action, Option, Status, Tone } from "../../owner/content/types";
import type { AdminContent } from "./types";

/** 326 Short ways to describe the admin's pages (collections/), beside the owner's (lib/owner/content/build.ts: fields, facts, dates). */

/** The website's badge tones (components/ui.tsx). */
const TONES: Record<string, Tone> = { success: "good", good: "good", warn: "warn", warning: "warn", error: "bad", danger: "bad", bad: "bad", info: "info" };
export const toneOf = (badge: string | null | undefined): Tone => TONES[badge ?? ""] ?? "neutral";
export const status = (label: string, badge?: string | null): Status => ({ label, tone: toneOf(badge) });

/** Words in the three languages by their value; English for the rest. */
export type Words = Record<string, readonly [english: string, arabic: string, turkish: string]>;
export const word = (c: AdminContent, words: Words, value: string): string => (words[value] ? c.w(words[value][0], words[value][1], words[value][2]) : value);
export const choices = (c: AdminContent, words: Words, values: readonly string[] = Object.keys(words)): Option[] => values.map((value) => ({ value, label: word(c, words, value) }));

/** A JSON list, as a `many` field's value. */
export const many = (ids: readonly (string | number)[] | null | undefined): string => JSON.stringify((ids ?? []).map(String));
export const on = (value: unknown): string => (value ? "on" : "");

export const money = (c: AdminContent, cents: number | null | undefined, currency: string): string => (cents === null || cents === undefined ? "" : formatCents(cents, currency as Parameters<typeof formatCents>[1], c.lang));

/** "+12%": how a number moved since before; null when there was nothing before. */
export function moved(now: number, before: number): { change: string; tone: Tone } | null {
  if (!before) return null;
  const share = Math.round(((now - before) / before) * 100);
  return { change: `${share > 0 ? "+" : ""}${share}%`, tone: share > 0 ? "good" : share < 0 ? "bad" : "neutral" };
}

/** A yes to ask before a button's work. */
export const button = (id: string, label: string, more: Omit<Action, "id" | "label"> = {}): Action => ({ id, label, ...more });
