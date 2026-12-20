/**
 * 290 Business cards: the pages a physical NFC card opens. The card itself
 * holds one link, https://yallapp.com.tr/card; that page lists every
 * published card, and each card has its own page at /card/{slug}. Cards are
 * a platform setting (`cards`, a JSON list: no table of their own), edited in
 * Admin › Settings › Business cards. Yallapp's own card is built in
 * (lib/cards/yallapp.ts) until the team saves its own version of it.
 * No imports: the admin's editor reads these in the browser too.
 */

/** A text in English (required where the field is) and, optionally, Arabic and Turkish, which show the English when empty. */
export interface CardText {
  en: string;
  ar?: string;
  tr?: string;
}

export const CARD_KINDS = ["person", "company"] as const;
export type CardKind = (typeof CARD_KINDS)[number];

export const SOCIAL_NETWORKS = ["instagram", "facebook", "linkedin", "x", "tiktok", "youtube", "behance", "dribbble", "github"] as const;
export type SocialNetwork = (typeof SOCIAL_NETWORKS)[number];

/** Each network's name, the same in every language. */
export const SOCIAL_NAMES: Record<SocialNetwork, string> = {
  instagram: "Instagram",
  facebook: "Facebook",
  linkedin: "LinkedIn",
  x: "X",
  tiktok: "TikTok",
  youtube: "YouTube",
  behance: "Behance",
  dribbble: "Dribbble",
  github: "GitHub",
};

/** The hosts a network's links are on (and their subdomains, like www. and m.). */
export const SOCIAL_HOSTS: Record<SocialNetwork, readonly string[]> = {
  instagram: ["instagram.com"],
  facebook: ["facebook.com", "fb.com", "fb.me"],
  linkedin: ["linkedin.com"],
  x: ["x.com", "twitter.com"],
  tiktok: ["tiktok.com"],
  youtube: ["youtube.com", "youtu.be"],
  behance: ["behance.net"],
  dribbble: ["dribbble.com"],
  github: ["github.com"],
};

export interface CardSocial {
  network: SocialNetwork;
  /** An https address on the network's site. */
  url: string;
}

/** One piece of work: a picture, a title, a short line and where it is. */
export interface CardWork {
  id: string;
  title: CardText;
  line: CardText;
  /** An image of the site (/api/site-images/…, /stories/…) or an https address. */
  image: string;
  /** An https address, or null for none. */
  url: string | null;
}

export interface BusinessCard {
  /** Stable: "yallapp" for Yallapp's own card, a random id for the others. */
  id: string;
  /** /card/{slug}. */
  slug: string;
  /** Addresses the card had before: they still open it (printed cards can't change). */
  oldSlugs: string[];
  kind: CardKind;
  published: boolean;
  /** Its place on /card, smallest first. */
  position: number;
  name: CardText;
  title: CardText;
  bio: CardText;
  location: CardText;
  /** A photo (a person) or a logo (a company): an image of the site or an https address. */
  photo: string | null;
  phone: string | null;
  whatsapp: string | null;
  email: string | null;
  website: string | null;
  /** A booking page (a calendar link); without one, "Book a call" opens WhatsApp with a short message. */
  bookingUrl: string | null;
  socials: CardSocial[];
  portfolio: CardWork[];
}

/** The `cards` platform setting. */
export interface CardsSetting {
  cards: BusinessCard[];
}

export const CARD_LIMITS = {
  slugMin: 2,
  slugMax: 40,
  name: 80,
  title: 120,
  bio: 600,
  location: 120,
  workTitle: 80,
  workLine: 160,
  url: 500,
  email: 191,
  portfolio: 12,
  socials: SOCIAL_NETWORKS.length,
  cards: 60,
  oldSlugs: 20,
} as const;

/** The site's own address: Yallapp's website on its card, and where "Made with Yallapp" goes. */
export const YALLAPP_SITE = "https://yallapp.com.tr";
