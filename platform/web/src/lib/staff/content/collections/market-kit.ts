import { LANG_INFO } from "@/i18n/config";
import type { FormState } from "../../../forms";
import { dayTime } from "../../../owner/content/build";
import { redirectedTo } from "../../../owner/content/run";
import type { FileOut } from "../../../owner/content/types";
import { word, type Words } from "../build";
import type { AdminAct, AdminContent } from "../types";

/** 326 What the Studio Market's and the Content pages' collections share. */

/** "19 Nov 2026, 10:00 UTC", as the admin's pages write a moment. */
export const moment = (c: AdminContent, at: Date | string | null | undefined): string | null => {
  const text = dayTime(c, at);
  return text ? `${text} UTC` : null;
};

/** "2 days", "5 hours" with the language's own plural. */
export const long = (c: AdminContent, n: number, unit: "day" | "hour"): string => new Intl.NumberFormat(LANG_INFO[c.lang].intl, { style: "unit", unit, unitDisplay: "long" }).format(n);

/** "1 payout", "3 payouts" in English; `label: n` in the others, which needs no plural. */
export const counted = (c: AdminContent, n: number, one: string, many: string, arabic: string, turkish: string): string => c.w(`${n} ${n === 1 ? one : many}`, `${arabic}: ${n}`, `${turkish}: ${n}`);

/**
 * An action that ends by going back to its page (`?done=…`, `?error=…`),
 * answering what that page would say there.
 */
export function noted(action: (data: FormData) => Promise<FormState | void>, done: (query: URLSearchParams) => string | undefined, errors: Record<string, string> = {}): (data: FormData) => Promise<FormState | void> {
  return async (data) => {
    try {
      return await action(data);
    } catch (error) {
      const to = redirectedTo(error);
      const query = new URLSearchParams(to?.split("#")[0]?.split("?")[1] ?? "");
      const wrong = query.get("error");
      const message = to === null ? undefined : wrong ? (errors[wrong] ?? errors[""]) : done(query);
      if (!message) throw error;
      return wrong ? { message } : { ok: true, message };
    }
  };
}

/** The entry's ID under the name the page's form gives it, with its other hidden fields. */
export const given = (name: string, more: Record<string, string> = {}): NonNullable<AdminAct["data"]> => (_c, id, _values, form) => {
  form.set(name, id);
  for (const [key, value] of Object.entries(more)) form.set(key, value);
};

/** A file route's answer, for the phone: the route itself checks who asks and writes the audit log. */
export async function fileFrom(response: Response, name: string): Promise<FileOut | null> {
  if (!response.ok) return null;
  return { name, type: response.headers.get("content-type")?.split(";")[0] ?? "application/octet-stream", content: Buffer.from(await response.arrayBuffer()) };
}

export const LANGUAGES: Words = { en: ["English", "الإنجليزية", "İngilizce"], ar: ["Arabic", "العربية", "Arapça"], tr: ["Turkish", "التركية", "Türkçe"] };

export const MARKET_PLANS: Words = {
  "1m": ["1 month", "شهر", "1 ay"],
  "3m": ["3 months", "3 أشهر", "3 ay"],
  "6m": ["6 months", "6 أشهر", "6 ay"],
  "1y": ["1 year", "سنة", "1 yıl"],
  "2y": ["2 years", "سنتان", "2 yıl"],
  life: ["Lifetime", "مدى الحياة", "Ömür boyu"],
};

/** Any language's name, in the reader's. */
export const languageName = (c: AdminContent, code: string): string => (LANGUAGES[code] ? word(c, LANGUAGES, code) : (new Intl.DisplayNames([LANG_INFO[c.lang].intl], { type: "language" }).of(code) ?? code));
