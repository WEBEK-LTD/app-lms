import { LANGS, type Lang } from "@/i18n/config";
import { localePath } from "@/i18n/paths";
import type { SeoRedirect } from "./types";

/**
 * 277 Admin › SEO › Redirects' rules: an exact address of the public site
 * (one language's, or every language's), to one of its pages in the same
 * language. A redirect that would come back to where it started is refused;
 * one that leads to another redirect (a chain) is shown with a fix that
 * points it straight to the end. Addresses are kept as English addresses
 * with their language apart: `/ar/old` is `/old` in Arabic.
 */

export const MAX_PATH = 255;

/** An address as typed (a path, or a full address of our site) as a clean path: no query, no #, no trailing slash. Null when it isn't one. */
export function cleanSitePath(raw: string, base?: string): string | null {
  let text = raw.trim();
  if (!text) return null;
  if (/^https?:\/\//i.test(text)) {
    try {
      const u = new URL(text);
      if (base && u.hostname.replace(/^www\./, "") !== new URL(base).hostname.replace(/^www\./, "")) return null;
      text = u.pathname;
    } catch {
      return null;
    }
  }
  if (!text.startsWith("/")) text = `/${text}`;
  text = text.replace(/[?#].*$/, "").replace(/\/{2,}/g, "/").replace(/\/+$/, "") || "/";
  try {
    text = decodeURI(text);
  } catch {
    return null;
  }
  if (text.length > MAX_PATH || /[\s<>"\\]/.test(text) || text.includes("/../") || text.endsWith("/..")) return null;
  return text;
}

/** A path with its language prefix split off: `/ar/old` is `/old` in Arabic. */
export function splitLang(path: string): { lang: Lang; path: string } {
  const first = path.split("/")[1] ?? "";
  if ((LANGS as readonly string[]).includes(first) && first !== "en") return { lang: first as Lang, path: path.slice(first.length + 1) || "/" };
  return { lang: "en", path };
}

/** The redirect for an address in a language: one for that language first, else one for every language. */
export function findRedirect(redirects: readonly SeoRedirect[], lang: Lang, path: string): SeoRedirect | null {
  return redirects.find((r) => r.fromPath === path && r.lang === lang) ?? redirects.find((r) => r.fromPath === path && r.lang === "all") ?? null;
}

/** Where a redirect sends a visitor of that language. */
export function redirectTarget(redirect: Pick<SeoRedirect, "toPath">, lang: Lang): string {
  return localePath(lang, redirect.toPath);
}

/** The languages a redirect is for. */
export const langsOf = (redirect: Pick<SeoRedirect, "lang">): Lang[] => (redirect.lang === "all" ? [...LANGS] : [redirect.lang]);

export interface RedirectPath {
  /** The addresses a visitor goes through, the first one included (in the redirect's first language). */
  steps: string[];
  /** It comes back to an address it already went through. */
  loop: boolean;
  /** Where it ends (its last address), when it doesn't loop. */
  end: string;
}

/** Follows a redirect through any others it leads to, in each of its languages; the longest way is kept. */
export function followRedirect(redirects: readonly SeoRedirect[], redirect: Pick<SeoRedirect, "fromPath" | "toPath" | "lang">): RedirectPath {
  let worst: RedirectPath | null = null;
  for (const lang of langsOf(redirect)) {
    const steps = [redirect.fromPath];
    const seen = new Set([redirect.fromPath]);
    let next = redirect.toPath;
    let loop = false;
    for (let hop = 0; hop < 20; hop++) {
      steps.push(next);
      if (seen.has(next)) {
        loop = true;
        break;
      }
      seen.add(next);
      const more = findRedirect(redirects, lang, next);
      if (!more) break;
      next = more.toPath;
    }
    const path: RedirectPath = { steps: steps.map((s) => localePath(lang, s)), loop, end: next };
    if (!worst || (path.loop && !worst.loop) || path.steps.length > worst.steps.length) worst = path;
  }
  return worst!;
}

/** What's wrong with a redirect among the others: it goes to itself, it loops, or it chains through another one. */
export function redirectProblem(redirects: readonly SeoRedirect[], redirect: Pick<SeoRedirect, "id" | "fromPath" | "toPath" | "lang">): { kind: "self" | "loop" | "chain"; path: RedirectPath } | null {
  const others = redirects.filter((r) => r.id !== redirect.id);
  const path = followRedirect([...others, redirect as SeoRedirect], redirect);
  if (redirect.fromPath === redirect.toPath) return { kind: "self", path };
  if (path.loop) return { kind: "loop", path };
  if (path.steps.length > 2) return { kind: "chain", path };
  return null;
}

/**
 * The redirect already there from the same address for the same language
 * choice. One for a language and one for every language may both be there:
 * the language's own wins for that language.
 */
export function clashes(redirects: readonly SeoRedirect[], candidate: Pick<SeoRedirect, "id" | "fromPath" | "lang">): SeoRedirect | null {
  return redirects.find((r) => r.id !== candidate.id && r.fromPath === candidate.fromPath && r.lang === candidate.lang) ?? null;
}
