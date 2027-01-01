import { formatNumber } from "@/i18n/format";
import { clientBrand } from "../../../agencies/brand";
import { docBySlug } from "../../../../content/docs";
import { getSiteContent } from "../../../content/get";
import { appPlan } from "../../../entitlements";
import type { PlanInfo } from "../../../plans";
import { teamCan, type TeamPermission } from "../../../team/permissions";
import type { Content, Fact, FileOut, Section, Status, To, Tone } from "../types";

/** 326 What the pages of the app's people share. */

export const on = (yes: unknown): string => (yes ? "on" : "");
export const state = (label: string, tone: Tone): Status => ({ label, tone });
export const may = (c: Content, permission: TeamPermission) => teamCan(c.owner.access, permission, c.app.id);
export const planOf = (c: Content): Promise<PlanInfo | null> => appPlan(c.store, c.owner.licenses.find((l) => l.appId === c.app.id) ?? null, c.now);

/** A text of the dashboard with what its page draws inside it (a code, an address) as words. */
export const filled = (text: string, tags: Record<string, string> = {}): string => text.replace(/<(\w+)>([\s\S]*?)<\/\1>/g, (_all, tag: string, inner: string) => tags[tag] ?? inner);

/** A note over the page. */
export const note = (text: string, tone?: Tone): Section => ({ title: null, text, ...(tone ? { tone } : {}) });

/** A page of our guides, read in the app; none for a white-labelled agency's client. */
export async function guide(c: Content, label: string, doc: string): Promise<Fact | null> {
  const page = docBySlug(doc);
  if (!page || (await clientBrand(c.store, c.owner.client)) !== null) return null;
  return { label, value: (await getSiteContent(page.key, c.lang)).title ?? page.title, to: { collection: "help", item: doc } };
}

/** A spreadsheet's file; the mark at its start makes names in any language read well. */
export const csvFile = (name: string, text: string): FileOut => ({ name, type: "text/csv", content: Buffer.from(text.startsWith("\uFEFF") ? text : `\uFEFF${text}`, "utf8") });
/** "Spring course" in a file's name. */
export const slug = (text: string, otherwise: string): string =>
  text
    .normalize("NFKD")
    .replace(/[^A-Za-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60)
    .toLowerCase() || otherwise;

/** The one file of a list or an entry: its name opens it. */
export const fileLine = (label: string, name: string, file: string): Fact => ({ label, value: name, file });

/** A page reached from another, with its state beside it. */
export const child = (label: string, to: To, detail?: string | null) => ({ collection: to.collection, label, detail: detail ?? null, to });

/** The person's words and numbers, for what the dashboard's pages share. */
export const textOf = (c: Content) => ({ lang: c.lang, t: c.t, k: c.k, num: (value: number, options?: Intl.NumberFormatOptions) => formatNumber(c.lang, value, options) });
