import { removeSamplesAction } from "@/app/actions/samples";
import { LANG_INFO } from "@/i18n/config";
import { latinDigits } from "../../../catalog/money";
import type { App, DeliverySettings, OpeningPeriod } from "../../../data/types";
import { deliverySettingsOf } from "../../../delivery/settings";
import { WEEK_DAYS } from "../../../food/forms";
import { hostedSignInMethods } from "../../../hosted/sign-in-methods";
import { formatMinor } from "../../../market/currency";
import { currencyOptions } from "../../../money/currencies";
import type { SampleList } from "../../../samples/lists";
import { teamCan, type TeamPermission } from "../../../team/permissions";
import { zoneOptions } from "../../../time/zones";
import { fact, field } from "../build";
import type { Action, Collection, Content, Fact, Field, Option, Runs, Sent } from "../types";

/** 315 What the food, marketplace, delivery and ride collections share. */

export const isFood = (app: App) => app.connector?.kind === "restaurants";
export const isRides = (app: App) => app.connector?.kind === "rides";
/** Food companies have couriers and delivery settings too. */
export const isDelivery = (app: App) => app.connector?.kind === "deliveries" || isFood(app);

export const settingsOf = async (c: Content): Promise<DeliverySettings> => deliverySettingsOf(await c.store.getDeliverySettings(c.app.id));

/** "Phone (optional)", "Price (EGP)" as the label of a fact: "Phone", "Price". */
export const bare = (label: string) => label.replace(/\s*[(（][^()（）]*[)）]\s*$/, "");

/** A dashboard text with a link in it, as plain words. */
export const plain = (text: string) => text.replace(/<\/?\w+>|[<>]/g, "");

/** Marketplace amounts: whole minor units of any currency, as its pages write them. */
export const minor = (c: Content, amount: number | null | undefined, currency: string, exact = false): string | null => (amount === null || amount === undefined ? null : formatMinor(amount, currency, LANG_INFO[c.lang].intl, exact ? { exact: true } : {}));

export const yes = (c: Content, label: string, on: boolean | null | undefined): Fact | null => (on ? fact(label, c.t("common.yes")) : null);

/** Its place on the map, which a touch opens. */
export const place = (label: string, at: { lat: number | null; lng: number | null } | null | undefined): Fact | null => (at && at.lat !== null && at.lng !== null ? fact(label, `${at.lat}, ${at.lng}`, "map") : null);

export const may = (c: Content, permission: TeamPermission) => teamCan(c.owner.access, permission, c.app.id);

/** The parts of an entry's ID made of several numbers ("12-3-7"), or null. */
export function numbersOf(id: string | null | undefined, count: number): number[] | null {
  const parts = (id ?? "").split("-");
  if (parts.length !== count || !parts.every((p) => /^\d{1,15}$/.test(p) && Number(p) > 0)) return null;
  return parts.map(Number);
}

/** People of this app sign in by email only: their staff are added by email. */
export function emailOnly(app: App): boolean {
  const methods = hostedSignInMethods(app);
  return methods.length === 1 && methods[0] === "email";
}

/** The form has the way they sign in; the other one stays as it is. */
export function keepContact(c: Content, who: { phone: string | null; email: string | null }, data: FormData): void {
  const other = emailOnly(c.app) ? "phone" : "email";
  if (!data.has(other)) data.set(other, who[other] ?? "");
}

export const currencies = (c: Content): Option[] => currencyOptions(c.lang).map((o) => ({ value: o.code, label: o.symbol === o.code ? `${o.name} · ${o.code}` : `${o.name} · ${o.code} · ${o.symbol}` }));
export const zones = (c: Content, current: string): Option[] => zoneOptions(LANG_INFO[c.lang].intl, current, c.now).map((z) => ({ value: z.value, label: z.label }));

/** A choice whose options each say what they do, under the field. */
export const choice = (name: string, label: string, options: (Option & { hint?: string })[], more: Partial<Field> = {}): Field =>
  field.select(name, label, options.map(({ value, label: words }) => ({ value, label: words })), { ...more, hint: [more.hint, ...options.map((o) => (o.hint ? `${o.label}: ${o.hint}` : null))].filter(Boolean).join("\n") || undefined });

/** The dashboard's one-picture inputs: a new file, or the box that takes the present one off. */
export function onePhoto(sent: Sent, data: FormData, name: string, remove: string): void {
  const p = sent.pictures[name];
  if (!p) return;
  if (p.added[0]) data.set(name, p.added[0]);
  else if (!p.kept.length) data.set(remove, "on");
}

/** Rows with something in them. */
export const filled = (sent: Sent, name: string) => (sent.rows[name] ?? []).filter((r) => Object.entries(r).some(([key, value]) => key !== "id" && value.trim() && value !== "on"));

/** An amount inside a line whose parts are kept apart by commas: "12,5" and "1.250,50" with a point. */
export function amountIn(text: string): string {
  const value = latinDigits(text).replace(/٫/g, ".").replace(/[٬\s]/g, "");
  return /^[\d.]+,\d{1,2}$/.test(value) ? value.replace(/\./g, "").replace(",", ".") : value.replace(/,/g, "");
}

/** Its words on one line, without the comma that ends them. */
export const wordsIn = (text: string) => text.replace(/\s+/g, " ").replace(/[,،]\s*$/, "").trim();

/** Each day's opening hours; a day without any is closed. */
export const hoursFacts = (c: Content, hours: readonly OpeningPeriod[]): (Fact | null)[] =>
  WEEK_DAYS.map((d) =>
    fact(
      c.tk(`food.day_${d}`),
      hours
        .filter((h) => h.day === d)
        .map((h) => `${h.opens} – ${h.closes}`)
        .join(" · ") || c.t("phoneMove.closed"),
    ),
  );

/** Months to look at, newest first. */
export function months(now: Date, count = 12): string[] {
  return Array.from({ length: count }, (_, i) => new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - i, 1)).toISOString().slice(0, 7));
}
export const monthName = (c: Content, month: string) => new Intl.DateTimeFormat(LANG_INFO[c.lang].intl, { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${month}-01T00:00:00Z`));

/** 110.2 A sample entry's page offers to take all of its list's samples out, as the notice over the dashboard's list does. */
export const sampleAction = (c: Content, sample: boolean | undefined): Action[] => (sample && may(c, "settings") ? [{ id: "remove_samples", label: c.t("samples.removeAll"), tone: "danger", confirm: c.t("samples.bannerText") }] : []);
export const sampleAct = (list: SampleList): NonNullable<Collection["acts"]> => ({ remove_samples: { action: removeSamplesAction, permission: "settings", data: (_c, _id, _v, data) => data.set("list", list) } });

/** The page of a list kept whole. */
export const pageOf = <T>(all: T[], q: { page: number; perPage: number }) => all.slice((q.page - 1) * q.perPage, q.page * q.perPage);

/** The buttons that turn something on and off with one action. */
export const onOff = (action: Runs, on: string, off: string, set: (c: Content, id: string, data: FormData, active: boolean) => void, permission?: TeamPermission): NonNullable<Collection["acts"]> => ({
  [on]: { action, permission, data: (c, id, _v, data) => set(c, id, data, true) },
  [off]: { action, permission, data: (c, id, _v, data) => set(c, id, data, false) },
});
