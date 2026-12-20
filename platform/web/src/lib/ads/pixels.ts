import type { AdPixelsSetting } from "@/lib/data/types";

/**
 * 287 The ad pixels of Yallapp's own website (admin Settings › Ads & pixels): Meta, Google (Ads or
 * Analytics, through gtag) and TikTok. None loads until the visitor allows them in the cookie
 * banner, and the banner shows only once one is set. The IDs are public (every page that loads a
 * pixel shows its ID), so they're stored as they are and sent to the browser.
 */

/** The visitor's choice: every cookie, or only the ones the site needs. Kept 180 days. */
export const CONSENT_COOKIE = "yallapp_consent";
export const CONSENT_MAX_AGE = 180 * 24 * 60 * 60;
export type Consent = "all" | "necessary";

/** Set by the sign-up for the page it lands on, which reports it to the pixels once (10 minutes, readable by the page). */
export const SIGNED_UP_COOKIE = "yallapp_signed_up";
export const SIGNED_UP_MAX_AGE = 10 * 60;

/** What the browser gets: the IDs set, or null. */
export interface PublicPixels {
  meta: string | null;
  google: string | null;
  /** The Google Ads conversion for a sign-up, "AW-…/label". */
  googleSignUp: string | null;
  tiktok: string | null;
}

export const NO_PIXELS: PublicPixels = { meta: null, google: null, googleSignUp: null, tiktok: null };

export function publicPixels(setting: AdPixelsSetting | null | undefined): PublicPixels {
  if (!setting) return NO_PIXELS;
  const google = setting.googleTagId;
  return {
    meta: setting.metaPixelId,
    google,
    googleSignUp: google && google.startsWith("AW-") && setting.googleSignUpLabel ? `${google}/${setting.googleSignUpLabel}` : null,
    tiktok: setting.tiktokPixelId,
  };
}

export function hasPixels(pixels: PublicPixels): boolean {
  return Boolean(pixels.meta || pixels.google || pixels.tiktok);
}

/** The pixels set, by name, for the admin. */
export function pixelNames(pixels: PublicPixels): string[] {
  return [pixels.meta ? "Meta" : null, pixels.google ? (pixels.google.startsWith("AW-") ? "Google Ads" : "Google Analytics") : null, pixels.tiktok ? "TikTok" : null].filter((n): n is string => n !== null);
}

const META = /^\d{10,20}$/;
const GOOGLE = /^(AW|G)-[A-Z0-9]{4,20}$/;
const GOOGLE_LABEL = /^[\w-]{4,40}$/;
const TIKTOK = /^[A-Z0-9]{15,25}$/;

export type AdPixelsInput = { metaPixelId: string; googleTagId: string; googleSignUpLabel: string; tiktokPixelId: string };

/** The form's values checked: each one empty (off) or in its network's form. A Google Ads label pasted with its ID keeps only the label. */
export function parseAdPixels(input: AdPixelsInput): { ok: true; value: AdPixelsSetting } | { ok: false; errors: Record<string, string> } {
  const meta = input.metaPixelId.trim();
  const google = input.googleTagId.trim().toUpperCase();
  let label = input.googleSignUpLabel.trim();
  if (label.includes("/")) label = label.slice(label.lastIndexOf("/") + 1);
  const tiktok = input.tiktokPixelId.trim().toUpperCase();
  const errors: Record<string, string> = {};
  if (meta && !META.test(meta)) errors.metaPixelId = "A Meta pixel ID is a number of 10 to 20 digits, as Events Manager shows it.";
  if (google && !GOOGLE.test(google)) errors.googleTagId = "Paste the tag ID as Google shows it: AW-… for Google Ads, G-… for Google Analytics.";
  if (label && !GOOGLE_LABEL.test(label)) errors.googleSignUpLabel = "Paste the conversion label (the part after the slash in AW-…/label).";
  else if (label && !google.startsWith("AW-")) errors.googleSignUpLabel = "A conversion label needs a Google Ads tag ID (AW-…).";
  if (tiktok && !TIKTOK.test(tiktok)) errors.tiktokPixelId = "A TikTok pixel ID is 15 to 25 capital letters and digits, as TikTok Events Manager shows it.";
  if (Object.keys(errors).length) return { ok: false, errors };
  return { ok: true, value: { metaPixelId: meta || null, googleTagId: google || null, googleSignUpLabel: label || null, tiktokPixelId: tiktok || null } };
}

/**
 * Where the pixels and the banner may run: Yallapp's public pages, the sign-in and sign-up pages
 * and /start after a sign-up. Never the admin, a client's dashboard, the designer's area, the
 * payment page, a page of a client's (their shop, donations, app download, community, invites),
 * the editor's canvas, a link sent by email or 290 the business cards (/card).
 */
const PRIVATE = [
  "/admin",
  "/dashboard",
  "/designer",
  "/pay",
  "/site-editor-canvas",
  "/preview-app",
  "/oauth",
  "/connect",
  "/link-community",
  "/shop",
  "/give",
  "/get",
  "/join",
  "/team",
  "/partner",
  "/community",
  "/pending",
  "/a/",
  "/m/",
  "/r/",
  "/unsubscribe",
  "/delete-account",
  "/confirm-email",
  "/receipts",
  "/fee-receipts",
  "/contracts",
  "/media",
  "/api",
  // 290 The business cards an NFC card opens: a calm page for the person who tapped, no banner.
  "/card",
  "/ar/card",
  "/tr/card",
];

export function pixelsOnPath(pathname: string): boolean {
  return !PRIVATE.some((p) => (p.endsWith("/") ? pathname.startsWith(p) : pathname === p || pathname.startsWith(`${p}/`)));
}

/** The consent cookie's value read from document.cookie, or null when the visitor hasn't chosen. */
export function consentOf(cookie: string): Consent | null {
  const match = cookie.match(new RegExp(`(?:^|;\\s*)${CONSENT_COOKIE}=(all|necessary)(?:;|$)`));
  return match ? (match[1] as Consent) : null;
}
