import type { Metadata } from "next";
import { LANG_INFO, type Lang } from "@/i18n/config";
import { formatDate, formatNumber } from "@/i18n/format";
import { dashboardMessages, getDashT, knownEnglishFor, knownTranslator, type DashT } from "@/i18n/dashboard";
import type { DashBrand } from "./agencies/words";
import type { BellWords } from "./updates-view";

/**
 * 56 The client dashboard's words in a language, without the request: the
 * dashboard's pages get them through `dashboardText()` (lib/dashboard-lang.ts),
 * 58 the Owner API and the pushes to the owner's phone for the person's language.
 */
export interface DashboardText {
  lang: Lang;
  dir: "ltr" | "rtl";
  t: DashT;
  /** An English text from shared code (lib labels, notices, server action messages), in the dashboard's language when known. */
  k: (english: string) => string;
  /** "19 Oct 2026" in the language. */
  date: (date: Date, options?: Intl.DateTimeFormatOptions) => string;
  /** "1,234", Turkish "1.234": Latin digits in every language. */
  num: (value: number, options?: Intl.NumberFormatOptions) => string;
  /** 92.14 The white-labelled agency whose client reads this: `t` and `k` say its name in place of ours. Null for everyone else. */
  brand: DashBrand | null;
}

export const SHORT_DATE: Intl.DateTimeFormatOptions = { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" };

export function dashboardTextFor(lang: Lang, brand: DashBrand | null = null): DashboardText {
  return {
    lang,
    dir: LANG_INFO[lang].dir,
    t: getDashT(lang, brand),
    k: knownTranslator(lang, brand),
    date: (date, options = SHORT_DATE) => formatDate(lang, date, options),
    num: (value, options) => formatNumber(lang, value, options),
    brand,
  };
}

/**
 * 92.14 What a client's page says of itself to the browser: for a
 * white-labelled agency's client its agency's name, and nothing of our
 * website (its description, its link preview, the app it installs as).
 * Everyone else's page says the website's own (app/layout.tsx).
 */
export function brandHead({ brand }: Pick<DashboardText, "brand">): Metadata {
  return brand ? { applicationName: brand.name, description: null, openGraph: null, twitter: null, manifest: null } : {};
}

/**
 * The same with its title, for a page beside the dashboard's and Studio's
 * layouts, which name the agency on the tab themselves: "Choose your app ·
 * Nile Apps"; for everyone else the website's own template adds our name.
 */
export function pageHead(title: string, text: Pick<DashboardText, "brand">): Metadata {
  return { ...brandHead(text), title: text.brand ? { absolute: `${title} · ${text.brand.name}` } : title };
}

/** What `DashboardI18n` gives the browser of these words (components/dashboard-i18n.tsx), and no more of the brand than its frame shows. */
export function browserWords({ lang, brand }: Pick<DashboardText, "lang" | "brand">) {
  return {
    lang,
    messages: dashboardMessages(lang, brand),
    knownEnglish: knownEnglishFor(lang, brand),
    brand: brand ? { name: brand.name, supportWhatsapp: brand.supportWhatsapp, logoUrl: brand.logoUrl, colour: brand.colour } : null,
  };
}

const KIND_KEY = {
  update: "nav.kindUpdate",
  announcement: "nav.kindAnnouncement",
  maintenance: "nav.kindMaintenance",
  offer: "nav.kindOffer",
  account: "nav.kindAccount",
} as const;

/** 57 The bell's words in the dashboard's language. */
export function bellWords(text: DashboardText): BellWords {
  return { lang: text.lang, k: text.k, date: (at) => text.date(at), kind: (kind) => text.t(KIND_KEY[kind]), brand: text.brand };
}

