/**
 * 231 Behind our own reverse proxy (deploy/apache-proxy-*.conf) the platform
 * sees Netlify's host, not the visitor's: the proxy names it in
 * X-Yallapp-Host, believed only with the proxy's shared secret
 * (TRUSTED_PROXY_SECRET, as for the visitor's IP). 92.9 An agency's domain
 * and ready address come the same way.
 */
export const FORWARDED_HOST = "x-yallapp-host";
export const PROXY_SECRET = "x-yallapp-proxy-secret";

/** Constant time for equal lengths, so a guessed secret learns nothing from the timing. */
export function sameSecret(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

/** A host name without its port, in lower case. */
export function bareHost(host: string | null | undefined): string {
  return (host ?? "").trim().toLowerCase().split(":")[0]?.replace(/\.$/, "") ?? "";
}

/** The host our proxy names, with the shared secret; null when there is none or the secret is wrong. */
export function trustedForwardedHost(headers: Headers, secret: string | undefined = process.env.TRUSTED_PROXY_SECRET): string | null {
  const named = headers.get(FORWARDED_HOST);
  const sent = headers.get(PROXY_SECRET);
  if (!named || !secret || secret.length < 32 || !sent || !sameSecret(sent, secret)) return null;
  return bareHost(named) || null;
}
