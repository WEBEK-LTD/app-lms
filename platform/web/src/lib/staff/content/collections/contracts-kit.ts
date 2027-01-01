import { isLifetimeEnd } from "../../../billing/periods";
import type { App, Client, User } from "../../../data/types";
import type { FormState } from "../../../forms";
import { day, dayTime } from "../../../owner/content/build";
import { redirectedTo } from "../../../owner/content/run";
import type { PageQuery, Row } from "../../../owner/content/types";
import type { AdminContent } from "../types";

/** 326 What the pages of contracts, builds, publishing, custom apps and agencies share on the phone. */

/** How an action that ends by going to a page went: what that page's address says (`?done=sent`, `?error=name`). */
export type Ends = (to: URLSearchParams) => FormState | undefined;

/** An action that says how it went in the address it goes to: the page's words for it. Left as it is where there are none. */
export const told =
  (action: (data: FormData) => Promise<FormState | void>, ends: Ends) =>
  async (data: FormData): Promise<FormState | void> => {
    try {
      return await action(data);
    } catch (error) {
      const to = redirectedTo(error);
      // Not for this person: run.ts says so.
      if (to === null || /[?&](denied|required)=/.test(to) || to.startsWith("/sign-in")) throw error;
      const found = ends(new URL(to, "https://yallapp.invalid").searchParams);
      if (!found) throw error;
      return found;
    }
  };

export const good = (message: string): FormState => ({ ok: true, message });
/** What is wrong, beside its field when there is one. */
export const wrong = (message: string, field?: string): FormState => (field ? { errors: { [field]: message } } : { message });
/** The page's words for one value of its address. */
export const said = (words: Record<string, string>, value: string | null): FormState | undefined => (value !== null && words[value] !== undefined ? good(words[value]) : undefined);

export const appName = (c: AdminContent, app: Pick<App, "appName"> | null | undefined): string => app?.appName?.trim() || c.w("Untitled app", "تطبيق بلا اسم", "Adsız uygulama");
export const unknownClient = (c: AdminContent): string => c.w("Unknown client", "عميل غير معروف", "Bilinmeyen müşteri");
export const yes = (c: AdminContent): string => c.w("Yes", "نعم", "Evet");
/** A time of a record the team checks: always the world's clock, and it says so. */
export const utc = (c: AdminContent, at: Date | string | null | undefined): string => (at ? `${dayTime(c, at)} UTC` : "");

/** "until 5 Jan 2028", or "for life". */
export const planEnd = (c: AdminContent, end: Date | null | undefined): string =>
  !end ? "" : isLifetimeEnd(end) ? c.w("for life", "مدى الحياة", "ömür boyu") : c.w(`until ${day(c, end)}`, `حتى ${day(c, end)}`, `${day(c, end)} tarihine kadar`);

export async function ownerOf(c: AdminContent, clientId: string): Promise<{ client: Client | null; user: User | null }> {
  const client = await c.store.getClientById(clientId);
  return { client, user: client ? await c.store.getUserById(client.userId) : null };
}

/** Each ID's record, a few at a time: a long list never holds every connection to the database (195). */
export async function lookUp<T>(ids: readonly string[], get: (id: string) => Promise<T>): Promise<Map<string, T>> {
  const all = [...new Set(ids)];
  const found = new Map<string, T>();
  for (let i = 0; i < all.length; i += 10) {
    const some = all.slice(i, i + 10);
    const values = await Promise.all(some.map(get));
    some.forEach((id, j) => found.set(id, values[j]!));
  }
  return found;
}

/** A page of the lines read for it, searched here. */
export function paged(rows: Row[], { search, page, perPage }: PageQuery): { rows: Row[]; total: number } {
  const words = (search ?? "").toLowerCase().split(/\s+/).filter(Boolean);
  const found = words.length
    ? rows.filter((r) => {
        const text = [r.title, r.subtitle, ...(r.meta ?? []), ...(r.words ?? [])].filter(Boolean).join(" ").toLowerCase();
        return words.every((w) => text.includes(w));
      })
    : rows;
  return { rows: found.slice((page - 1) * perPage, page * perPage), total: found.length };
}
