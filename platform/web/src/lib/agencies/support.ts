import type { Lang } from "@/i18n/config";
import { localePath } from "@/i18n/paths";
import { agencyPage } from "./host-pages";

/**
 * 92.14 White label inside the dashboard: whom a client asks for help, and
 * which pages of our own website it may be sent to. A client of a
 * white-labelled agency asks its agency, and never meets our guides, prices
 * or terms; everyone else is as before. Free of server imports; current.ts
 * reads both for the page being shown.
 */
export interface SupportContact {
  /** Where "message us" leads: a wa.me link, or the mailto: link of an agency that gave only its email. */
  url: string;
  /** How: the link's icon follows, and its words (ask-words.ts). */
  by: "whatsapp" | "email";
  /** The email to write to; null for an agency that gave only its WhatsApp number. */
  email: string | null;
}

/** Our own team, for everyone who isn't a white-labelled agency's client. */
export function yallappSupport(contact: { whatsappUrl: string; email: string }): SupportContact {
  return { url: contact.whatsappUrl, by: "whatsapp", email: contact.email };
}

/** The client's agency (its brand has a WhatsApp number, or else an email: brand.ts). */
export function agencySupport(brand: { supportUrl: string; supportWhatsapp: string | null; supportEmail: string | null }): SupportContact {
  return { url: brand.supportUrl, by: brand.supportWhatsapp ? "whatsapp" : "email", email: brand.supportEmail };
}

/** The link with the message already written: on WhatsApp its text, in an email its subject and text; an address of any other kind as it is. */
export function askWith(support: Pick<SupportContact, "url">, message: string, subject: string): string {
  if (/^https:\/\/wa\.me\/[^?]*$/.test(support.url)) return `${support.url}?text=${encodeURIComponent(message)}`;
  if (/^mailto:[^?]+$/.test(support.url)) return `${support.url}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`;
  return support.url;
}

/**
 * A page of our own website, for a link inside the dashboard: its address in
 * the dashboard's language, or null for a white-labelled agency's client.
 * Every link of the client's pages to our guides, prices or terms is made
 * with it (tests/unit/phase92-client-links.test.ts), so none is left behind.
 */
export type OurPages = (path: string) => string | null;

export function ourPagesFor(lang: Lang, whiteLabel: boolean): OurPages {
  return (path) => (whiteLabel ? null : localePath(lang, path));
}

/**
 * Where a link our team wrote (an announcement) takes a white-labelled
 * agency's client: another site stays, and so does a page it works on, as a
 * path, so it opens at the address the client is at. Null for our website
 * and for writing to us. `ours` is the platform's address.
 */
export function linkForClient(href: string, ours: string): string | null {
  if (href.startsWith("#")) return href;
  let url: URL;
  try {
    url = new URL(href, ours);
  } catch {
    return null;
  }
  if (!/^https?:$/.test(url.protocol) || /(^|\.)(wa\.me|whatsapp\.com)$/.test(url.hostname)) return null;
  const at = (site: string) => url.hostname === site || url.hostname.endsWith(`.${site}`);
  if (!at(new URL(ours).hostname) && !at("yallapp.com.tr")) return href;
  return agencyPage(url.pathname) ? `${url.pathname}${url.search}${url.hash}` : null;
}

/** The end of a sentence in the dashboard's languages, before a space or the end of the text. */
const SENTENCE_END = /[.!?؟](?=\s|$)/g;

/** A text without the sentence that holds `<tag>…</tag>` (a link that ends a longer sentence, or is one); "" when it is the only one. */
export function withoutSentence(text: string, tag: string): string {
  const from = text.indexOf(`<${tag}>`);
  if (from < 0) return text;
  const to = text.indexOf(`</${tag}>`, from) + tag.length + 3;
  const ends = [...text.matchAll(SENTENCE_END)].map((m) => m.index + 1);
  const start = ends.filter((end) => end <= from).at(-1) ?? 0;
  const end = ends.find((e) => e > to) ?? text.length;
  return `${text.slice(0, start)}${text.slice(end)}`.trim();
}
