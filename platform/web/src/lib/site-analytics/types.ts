/**
 * 300 The website's own statistics (Admin › Analytics): who visits
 * yallapp.com.tr, when, from where, through what and what they do there.
 * Counted by ourselves, without a cookie and without keeping an IP address:
 * a visitor is a hash that only lasts a day (./visitor.ts).
 */

/** Which of our sites: the public website, Yallapp Community, or the signed-in dashboard. */
export const SITE_AREAS = ["website", "community", "dashboard"] as const;
export type SiteArea = (typeof SITE_AREAS)[number];

export const AREA_NAMES: Record<SiteArea, string> = { website: "The website", community: "Yallapp Community", dashboard: "The clients' dashboard" };

/** How a visit reached us. */
export const CHANNELS = ["direct", "search", "social", "ads", "email", "message", "assistant", "referral", "app"] as const;
export type Channel = (typeof CHANNELS)[number];

export const CHANNEL_NAMES: Record<Channel, string> = {
  direct: "Direct (typed, saved, or not said)",
  search: "Search engines",
  social: "Social networks",
  ads: "Ads",
  email: "Email",
  message: "Messages (WhatsApp, Telegram)",
  assistant: "Chat assistants",
  referral: "Other websites",
  app: "Our apps",
};

export const DEVICES = ["phone", "tablet", "computer"] as const;
export type Device = (typeof DEVICES)[number];
export const DEVICE_NAMES: Record<Device, string> = { phone: "Phones", tablet: "Tablets", computer: "Computers" };

/** One visit: a person's pages with less than half an hour between two of them. */
export interface SiteVisit {
  id: string;
  /** The day's hash of the visitor: the same person has another one tomorrow. */
  visitor: string;
  area: SiteArea;
  startedAt: Date;
  lastAt: Date;
  /** Cairo's day (YYYY-MM-DD) and hour (0–23) of its start. */
  day: string;
  hour: number;
  /** ISO country, or null when nobody says. */
  country: string | null;
  region: string | null;
  city: string | null;
  channel: Channel;
  /** "Google", "Facebook", a website's host, or a campaign's utm_source. */
  source: string;
  medium: string | null;
  campaign: string | null;
  /** The ad's or link's utm_content and utm_term. */
  content: string | null;
  term: string | null;
  referrer: string | null;
  device: Device;
  os: string;
  browser: string;
  /** The browser's language ("ar", "en"). */
  language: string | null;
  /** The window's width when it began, in steps ("390–429 px"). */
  screen: string | null;
  entryPath: string;
  exitPath: string;
  views: number;
  /** Seconds the pages were really in front of the visitor. */
  seconds: number;
  /** Clicks on what matters (./clicks.ts). */
  clicks: number;
  signedUp: boolean;
  /** Someone signed in to an account when it began. */
  signedIn: boolean;
}

/** A page seen in a visit, or a click on something that matters. */
export interface SiteHit {
  id: string;
  visitId: string;
  kind: "view" | "click";
  at: Date;
  day: string;
  hour: number;
  area: SiteArea;
  /** Without its language: /ar/pricing is /pricing. */
  path: string;
  lang: string;
  /** A click: what on ("sign-up", "whatsapp"…) and where it led. */
  name: string | null;
  target: string | null;
  /** The page doesn't exist (its address answered 404). */
  missing: boolean;
  seconds: number;
  /** How far down it was read, in percent. */
  scroll: number;
  /** Google's page speed measures, in milliseconds (`cls` × 1000). */
  lcp: number | null;
  inp: number | null;
  cls: number | null;
  ttfb: number | null;
}

/** What visits can be grouped by. */
export const VISIT_KEYS = ["day", "hour", "country", "region", "city", "channel", "source", "medium", "campaign", "content", "term", "referrer", "device", "os", "browser", "language", "screen", "entryPath", "exitPath", "area", "signedIn"] as const;
export type VisitKey = (typeof VISIT_KEYS)[number];

/** What a report can be narrowed to, each from the address. */
export interface VisitFilter {
  area?: SiteArea;
  country?: string;
  city?: string;
  channel?: Channel;
  source?: string;
  campaign?: string;
  device?: Device;
  browser?: string;
  os?: string;
  language?: string;
  /** Visits that saw this page. */
  path?: string;
}

export interface DayRange {
  from: string;
  to: string;
}

/** Visits added up. */
export interface VisitTotals {
  visitors: number;
  visits: number;
  views: number;
  /** Visits of one page and no click. */
  bounces: number;
  seconds: number;
  signUps: number;
  clicks: number;
}

export interface VisitGroup extends VisitTotals {
  /** The value, or null where it isn't known; two keys give `key2`. */
  key: string | null;
  key2: string | null;
}

export interface PageGroup {
  path: string;
  views: number;
  visitors: number;
  /** All its views' seconds together. */
  seconds: number;
  /** How far down it was read, in percent, on average of the views that said. */
  scroll: number;
  /** Views that answered "page not found". */
  missing: number;
}

export interface ClickGroup {
  name: string;
  /** By what it led to, or by the page it was on (`by`). */
  target: string | null;
  path: string | null;
  clicks: number;
  visitors: number;
}

/** What a page says when it is left (or put in the background): added to its view. */
export interface HitEnd {
  seconds: number;
  scroll: number;
  lcp: number | null;
  inp: number | null;
  cls: number | null;
  ttfb: number | null;
}

export interface SpeedRow {
  path: string;
  device: Device;
  lcp: number | null;
  inp: number | null;
  cls: number | null;
  ttfb: number | null;
}

/** Visits and their pages are kept this long, so a year can be compared with the one before. */
export const KEPT_MONTHS = 25;
/** Half an hour without a page ends a visit. */
export const VISIT_GAP_MS = 30 * 60_000;
/** On the site now: a page opened or read in the last five minutes. */
export const LIVE_MS = 5 * 60_000;
/** A visit counts at most this many pages and clicks: more is a script. */
export const MAX_HITS = 400;
