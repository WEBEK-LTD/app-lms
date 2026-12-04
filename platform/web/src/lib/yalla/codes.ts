import { randomInt } from "node:crypto";
import { decrypt, encrypt } from "../crypto/encryption";
import { newId, sha256Hex } from "../crypto/tokens";
import type { DataStore } from "../data/store";
import { hashLicenseKey, KEY_ALPHABET } from "../license/key";
import type { YallaCode, YallaCodeSite, YallaProduct } from "./types";

/**
 * 238 An account's standalone code looks like an app's Yalla LMS code
 * (`YLMS-7K2D-9QWE-4MNB`, about 59 bits): random, never derived from a
 * licence key, and never one an app's licence key would give.
 */
const CODE_PATTERN = /^YLMS-[23456789ABCDEFGHJKMNPQRSTUVWXYZ]{4}-[23456789ABCDEFGHJKMNPQRSTUVWXYZ]{4}-[23456789ABCDEFGHJKMNPQRSTUVWXYZ]{4}$/;

/** At most this many site releases in RELEASE_WINDOW_DAYS, so one code can't move between many sites. */
export const RELEASES_PER_WINDOW = 3;
export const RELEASE_WINDOW_DAYS = 30;
const DAY_MS = 24 * 60 * 60 * 1000;

export function generateYallaCode(): string {
  const groups: string[] = [];
  for (let g = 0; g < 3; g += 1) {
    let group = "";
    for (let i = 0; i < 4; i += 1) group += KEY_ALPHABET[randomInt(KEY_ALPHABET.length)];
    groups.push(group);
  }
  return `YLMS-${groups.join("-")}`;
}

/** Uppercases and trims, and turns spaces or underscores into dashes. */
export function normalizeYallaCode(input: string): string {
  return input.trim().toUpperCase().replace(/[\s_]+/g, "-");
}

export function isWellFormedYallaCode(input: string): boolean {
  return CODE_PATTERN.test(normalizeYallaCode(input));
}

/** The lookup hash: never the same as a licence key's (another prefix in the hashed text). */
export function hashYallaCode(code: string): string {
  return sha256Hex(`yallapp-yalla-code:${normalizeYallaCode(code)}`);
}

export function yallaCodeContext(id: string): string {
  return `yalla-code:${id}`;
}

/** The code as shown to anyone but its owner: YLMS-••••-••••-AB12 (251 an app's code too, by its key's last four). */
export function maskYallaCode(last4: string): string {
  return `YLMS-••••-••••-${last4}`;
}

/** The code in full, for its owner only. */
export function revealYallaCode(code: Pick<YallaCode, "id" | "codeEncrypted">, key: Buffer): string {
  return decrypt(code.codeEncrypted, key, yallaCodeContext(code.id));
}

/**
 * The account's code, made the first time it buys (or the team grants) a
 * product. A new code is checked against the licence keys (an app's
 * `YLMS-` code is its key renamed) and the other codes; two requests at
 * once make one code (the store keeps one per account).
 */
export async function ensureYallaCode(store: DataStore, clientId: string, key: Buffer, now: Date): Promise<YallaCode> {
  const existing = await store.getYallaCodeOfClient(clientId);
  if (existing) return existing;
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const plain = generateYallaCode();
    if (await store.getLicenseByHash(hashLicenseKey(plain.replace(/^YLMS-/, "YALL-")))) continue;
    const id = newId();
    const code: YallaCode = {
      id,
      clientId,
      codeHash: hashYallaCode(plain),
      codeEncrypted: encrypt(plain, key, yallaCodeContext(id)),
      codeLast4: plain.slice(-4),
      siteUrl: null,
      siteBoundAt: null,
      releases: [],
      status: "active",
      createdAt: now,
      updatedAt: now,
    };
    if (await store.createYallaCode(code)) return code;
    const made = await store.getYallaCodeOfClient(clientId);
    if (made) return made;
  }
  throw new Error("Couldn't make a Yalla LMS code");
}

/** Releases of the code's site in the last RELEASE_WINDOW_DAYS. */
export function releasesInWindow(code: Pick<YallaCode, "releases">, now: Date): Date[] {
  return code.releases.filter((d) => now.getTime() - d.getTime() < RELEASE_WINDOW_DAYS * DAY_MS);
}

/** How many more releases the code has in the window, and when the next one comes back when none is left. */
export function releaseAllowance(code: Pick<YallaCode, "releases">, now: Date): { left: number; nextAt: Date | null } {
  const recent = releasesInWindow(code, now).sort((a, b) => a.getTime() - b.getTime());
  const left = Math.max(0, RELEASES_PER_WINDOW - recent.length);
  return { left, nextAt: left > 0 ? null : new Date(recent[0]!.getTime() + RELEASE_WINDOW_DAYS * DAY_MS) };
}

export type ReleaseOutcome = { ok: true } | { ok: false; reason: "no_site" | "limit"; nextAt?: Date | null };

/**
 * Frees one of the code's sites, for every product (from the dashboard, or
 * the site deactivating itself), at most RELEASES_PER_WINDOW times in
 * RELEASE_WINDOW_DAYS. `site`: that site (251 a code may be on several);
 * without it, the code's first site.
 */
export async function releaseYallaSite(store: DataStore, code: YallaCode, now: Date, site?: string): Promise<ReleaseOutcome> {
  const target = site ?? code.siteUrl;
  if (!target || !(await store.listYallaCodeSites(code.id)).some((s) => s.siteUrl === target)) return { ok: false, reason: "no_site" };
  const allowance = releaseAllowance(code, now);
  if (allowance.left <= 0) return { ok: false, reason: "limit", nextAt: allowance.nextAt };
  const releases = [now, ...releasesInWindow(code, now)].slice(0, RELEASES_PER_WINDOW + 2);
  const done = await store.releaseYallaCodeSite(code.id, target, { releases, now });
  return done ? { ok: true } : { ok: false, reason: "no_site" };
}

/** 251 A code's sites, one entry per site with the products it holds, the oldest first. */
export function sitesOfCode(rows: readonly YallaCodeSite[]): { siteUrl: string; boundAt: Date; products: YallaProduct[] }[] {
  const out = new Map<string, { siteUrl: string; boundAt: Date; products: YallaProduct[] }>();
  for (const r of rows) {
    const had = out.get(r.siteUrl);
    if (had) {
      if (!had.products.includes(r.product)) had.products.push(r.product);
      if (r.boundAt < had.boundAt) had.boundAt = r.boundAt;
    } else out.set(r.siteUrl, { siteUrl: r.siteUrl, boundAt: r.boundAt, products: [r.product] });
  }
  return [...out.values()].sort((a, b) => a.boundAt.getTime() - b.boundAt.getTime() || a.siteUrl.localeCompare(b.siteUrl));
}
