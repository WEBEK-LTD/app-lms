import { FRESH_SCRIPT } from "../components/fresh-page-script";
import { THEME_SCRIPT } from "../components/theme-script";
import { PAGE_CSP } from "./csp";

let hashes: Promise<string> | null = null;

const hashOf = async (script: string) => `'sha256-${btoa(String.fromCharCode(...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(script)))))}'`;

/** The hashes of our two inline scripts: the theme's (components/theme-script.tsx) and 270.8 the one for a page from before an update (components/fresh-page-script.tsx). */
export function inlineScriptHashes(): Promise<string> {
  hashes ??= Promise.all([THEME_SCRIPT, FRESH_SCRIPT].map(hashOf)).then((all) => all.join(" "));
  return hashes;
}

/** A fresh nonce for one page: 16 random bytes, base64. */
export function newNonce(): string {
  return btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(16))));
}

/**
 * 69.12 The policy of a page rendered for each request (src/proxy.ts): scripts
 * only with this request's nonce (Next.js gives it to its own) or our own
 * inline scripts' hashes, and what those load ('strict-dynamic'). Development also
 * needs 'unsafe-eval' (React's debugging).
 */
export function noncePolicy(nonce: string, hashes: string, dev = false): string {
  return `${PAGE_CSP}; script-src 'self' 'nonce-${nonce}' 'strict-dynamic' ${hashes}${dev ? " 'unsafe-eval'" : ""}`;
}

/** 281 The same policy for a page framed by this origin only: the site editor's canvas (app/site-editor-canvas). */
export function framedBySelf(policy: string): string {
  return policy.replace("frame-ancestors 'none'", "frame-ancestors 'self'");
}
