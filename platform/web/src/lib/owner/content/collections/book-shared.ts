import { LANG_INFO } from "@/i18n/config";
import { formatDate } from "@/i18n/format";
import type { DashKey } from "@/i18n/dashboard";
import { bookingSetup } from "../../../bookings/setup";
import { utcToLocal } from "../../../bookings/time";
import type { App } from "../../../data/types";
import type { FormState } from "../../../forms";
import { signLast } from "../../../i18n/sums";
import { linkFor, yallappLinkBase, type LinkKind } from "../../../links/table";
import { currencyOptions } from "../../../money/currencies";
import { plainText } from "../../../news/html";
import { zoneOptions } from "../../../time/zones";
import type { OwnerContext } from "../../http";
import { wordsOnly } from "../build";
import { redirectedTo } from "../run";
import type { Content, Fact, Field, Option, Runs, Sent } from "../types";

/** 315 What the collections of bookings, events and campaigns share. */

/** The word the dashboard's texts choose by: a gym's, a clinic's or anyone else's. */
export const kindOf = (app: App) => (app.vertical === "fitness" ? "fitness" : app.vertical === "clinic" ? "clinic" : "other");
export const kind = (c: Content) => ({ kind: kindOf(c.app) });
export const setupOf = (c: Content) => bookingSetup(c.app);

/** A dashboard text without the parts only its page draws (words for screen readers, links, bold). */
export const plain = (text: string): string => wordsOnly(text.split(/<sr>.*?<\/sr>/).join("")).replace(/\s+/g, " ").trim();
export const words = (c: Content, key: DashKey, values?: Record<string, string | number>): string => plain(c.t(key, values));

/** Simple HTML as the business wrote it, as paragraphs to read. */
export const paragraphs = (html: string): string =>
  html
    .split(/<\/(?:p|li|h[1-6]|blockquote|div)>|<br\s*\/?>|\n{2,}/i)
    .map(plainText)
    .filter(Boolean)
    .join("\n\n");

/** Sunday (0) to Saturday: 1 January 2023 was a Sunday. */
export const weekday = (c: Content, d: number, length: "long" | "short" = "long") => formatDate(c.lang, new Date(Date.UTC(2023, 0, 1 + d)), { weekday: length, timeZone: "UTC" });
/** Weekdays from Monday, as the timetable has them. */
export const WEEK = [1, 2, 3, 4, 5, 6, 0];

/** "Mon 19 Oct, 18:00" on the business's clock. */
export function when(c: Content, at: Date, timeZone: string): string {
  const local = utcToLocal(at, timeZone);
  return `${formatDate(c.lang, new Date(`${local.date}T12:00:00Z`), { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" })}${c.lang === "ar" ? "،" : ","} ${local.time}`;
}

/** Every time zone and every currency, the usual ones first, as the dashboard's pickers write them. */
export const zones = (c: Content, current: string): Option[] => zoneOptions(LANG_INFO[c.lang].intl, current, c.now).map((z) => ({ value: z.value, label: z.label }));
export const currencies = (c: Content): Option[] =>
  currencyOptions(c.lang).map((o) => {
    const code = `${o.name} · ${o.code}`;
    return { value: o.code, label: !o.symbol || o.symbol === o.code ? code : c.lang === "ar" ? `${code}\u200f · ${signLast(o.symbol)}` : `${code} · ${o.symbol}` };
  });

export const webLink = (c: Content, what: LinkKind, id: number) => linkFor(yallappLinkBase(c.owner.deps.baseUrl, c.app.id), what, id);
export const sampleBadge = (c: Content, entry: { sample?: boolean }): string | null => (entry.sample === true ? c.t("samples.badge") : null);
export const sampleFact = (c: Content, entry: { sample?: boolean }): Fact | null => (entry.sample === true ? { label: c.t("samples.badge"), value: "✓" } : null);
export const onlyIf = (name: string, ...is: string[]): Field["when"] => ({ field: name, is });

/** An action that answers by the page it goes to (one under `page`): what it would say there is said on the phone. */
export const landing =
  (page: string, action: Runs, says: (query: URLSearchParams, owner: OwnerContext) => FormState): Runs =>
  async (data, owner) => {
    try {
      return await action(data, owner);
    } catch (error) {
      const to = redirectedTo(error);
      if (!to?.startsWith(page)) throw error;
      return says(new URL(to, "https://phone.invalid").searchParams, owner);
    }
  };

/** Pictures for the actions that take the removed ones' IDs (`removeImage`), new ones under `images`. */
export function removedImages(sent: Sent, data: FormData, before: readonly string[]): void {
  const p = sent.pictures.images ?? { kept: [], added: [] };
  for (const id of before) if (!p.kept.includes(id)) data.append("removeImage", id);
  for (const file of p.added) data.append("images", file);
}
