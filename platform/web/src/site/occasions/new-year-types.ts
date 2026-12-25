/**
 * 253 New Year's page (Admin › Occasions, the `new_year` kind) at
 * /new-year in every language: one bundle on Yallapp Studio's plan the team
 * named Business, its yearly price with one code and its lifetime price
 * with another, and a website built with webek.org. The words are in
 * src/content/occasions/new-year-<lang>.ts; the numbers come from the saved
 * occasion and the plan's prices, through these placeholders:
 *
 *   {plan} Business (after "Yallapp Studio"), {planName} its whole name · {yearly} 20 · {lifetime} 40 · {codeYearly} NEWYEAR20 ·
 *   {codeLifetime} NEWYEAR40 · {end} 1 January 2027 · {from} 5 December 2026 ·
 *   {year} 2027 · {pages} 12 (the website's pages, new-year-offer.ts `WEBSITE_PAGES`)
 */

/** The address of New Year's page, in English (lib/occasions `OCCASION_TEMPLATES.new_year.slug`). */
export const NEW_YEAR_PATH = "/new-year";

/** 299.8 What the page's words speak of: both choices, or the one it shows alone (new-year-offer.ts `shownChoices`). */
export type ShownChoices = "both" | "12" | "lifetime";

/** 299.8 A text for both choices, for a year alone, and for lifetime alone (the year's words when they are the same). */
export type ByChoices = (both: string, year: string, lifetime?: string) => string;

/** 299.8 The words for the choices shown (the page's, and its emails'). */
export const byChoices =
  (shown: ShownChoices): ByChoices =>
  (both, year, lifetime = year) =>
    shown === "both" ? both : shown === "12" ? year : lifetime;

export interface NewYearText {
  /** Its name in links, the breadcrumb and the footer ("New Year"). */
  navName: string;
  meta: { title: string; description: string; titleOver: string; descriptionOver: string };
  og: { eyebrow: string; title: string; text: string; titleOver: string; textOver: string };
  hero: {
    eyebrow: string;
    title: string;
    lead: string;
    /** Under the title once it's over, or before the team turns it on. */
    overTitle: string;
    overText: string;
    offTitle: string;
    offText: string;
    /** 253 The six services the title counts, one line each. */
    services: string[];
    seeChoices: string;
    seePricing: string;
    /** The calendar page: the offer's last day. */
    lastDay: string;
    endsAt: string;
    screensNote: string;
  };
  countdown: { endsIn: string; days: string; hours: string; minutes: string; seconds: string; label: string };
  bundle: {
    eyebrow: string;
    title: string;
    text: string;
    app: { title: string; text: string; ios: string; android: string };
    yalla: { title: string; text: string; lms: string; theme: string; exams: string };
    care: { title: string; text: string; publish: string; updates: string; support: string };
    /** 253 WABEK Business (waabek.com): the app's WhatsApp sign-in codes, for as long as the Yallapp plan. */
    otp: { badge: string; title: string; text: string; items: string[]; period: string; more: string };
    website: { badge: string; title: string; text: string; more: string };
  };
  /** 253 The website by webek.org (its Premium Design plan): four groups of what it includes, then delivery, contact and renewal. {pages} is its page count. */
  website: {
    eyebrow: string;
    title: string;
    text: string;
    groups: { title: string; items: string[] }[];
    delivery: string;
    contact: string;
    renewal: string;
  };
  /** 253 WABEK Business (waabek.com): its WhatsApp platform, in groups (campaigns, team inbox, automation, sign-in codes, platform), and how long it is included. */
  wabek: {
    eyebrow: string;
    title: string;
    text: string;
    groups: { title: string; items: string[] }[];
    period: string;
  };
  /** 253 What the bundle saves, per choice: the code's discount, a year of WABEK Business and a year of the website, and the total. */
  savings: {
    eyebrow: string;
    title: string;
    text: string;
    discount: string;
    otp: string;
    website: string;
    total: string;
    note: string;
    noteRate: string;
  };
  choices: {
    eyebrow: string;
    title: string;
    text: string;
    yearly: string;
    yearlyNote: string;
    lifetime: string;
    lifetimeNote: string;
    off: string;
    was: string;
    now: string;
    perYear: string;
    once: string;
    save: string;
    code: string;
    copy: string;
    copied: string;
    get: string;
    signUp: string;
    /** No Studio plan named Business is for sale, or neither period has a price. */
    none: string;
    noneLink: string;
    signedOutNote: string;
  };
  steps: { title: string; items: { title: string; text: string }[] };
  terms: { title: string; items: string[] };
  faq: { title: string; items: { q: string; a: string }[] };
  final: { title: string; text: string; titleOver: string; textOver: string };
}
