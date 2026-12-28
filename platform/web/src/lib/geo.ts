import { safeEqual } from "./crypto/tokens";
import { trustedProxySecret } from "./env";

/**
 * The visitor's country, from the request as it arrived (44 analytics, 52
 * Yallapp's prices, 72 its WhatsApp number on the signed-in pages).
 *
 * - Straight to Netlify: its `x-nf-geo` (JSON, base64 or plain) and
 *   `x-country`, then Cloudflare's `cf-ipcountry`.
 * - 294.8 Through our reverse proxy (yallapp.com.tr on host.webek.org, known
 *   by its shared secret): its `X-Yallapp-Client-Country`, when it sends one.
 *   Netlify's lookup only when it was about the visitor: it goes by the first
 *   `X-Forwarded-For` address (measured on the live site, 24 December 2026),
 *   so that has to be the address the proxy names as the visitor's. Else the
 *   country is unknown: a lookup of the proxy's own address would put every
 *   visitor in the proxy's country, and the other two headers say nothing
 *   there that a visitor couldn't have typed.
 *
 * The IP itself is never kept. "XX" and "T1" (unknown, Tor) count as no country.
 */

const COUNTRY = /^[A-Z]{2}$/;

function valid(value: string | null | undefined): string | null {
  const code = value?.trim().toUpperCase();
  return code && COUNTRY.test(code) && code !== "XX" && code !== "T1" ? code : null;
}

interface GeoHeader {
  city?: unknown;
  country?: { code?: string };
  subdivision?: { name?: unknown };
}

function readGeo(header: string): GeoHeader | null {
  for (const text of [Buffer.from(header, "base64").toString("utf8"), header]) {
    try {
      const parsed = JSON.parse(text) as GeoHeader | null;
      if (valid(parsed?.country?.code)) return parsed;
    } catch {
      // Not this encoding: try the next one.
    }
  }
  return null;
}

const geoCountry = (header: string): string | null => valid(readGeo(header)?.country?.code);

/** Whether our reverse proxy sent the request: it carries the secret only the two know. */
function fromOurProxy(list: Headers, proxySecret: string | undefined): boolean {
  const sent = list.get("x-yallapp-proxy-secret");
  return Boolean(proxySecret && sent && safeEqual(sent, proxySecret));
}

/** Whether Netlify looked up the visitor, not the proxy between them: the address it went by is the one the proxy names. */
function lookedUpTheVisitor(list: Headers): boolean {
  const visitor = list.get("x-yallapp-client-ip")?.trim();
  return Boolean(visitor) && list.get("x-forwarded-for")?.split(",")[0]?.trim() === visitor;
}

export function countryFromHeaders(list: Headers, proxySecret: string | undefined = trustedProxySecret()): string | null {
  const geo = list.get("x-nf-geo");
  if (fromOurProxy(list, proxySecret)) {
    return valid(list.get("x-yallapp-client-country")) ?? (geo && lookedUpTheVisitor(list) ? geoCountry(geo) : null);
  }
  return (geo ? geoCountry(geo) : null) ?? valid(list.get("x-country")) ?? valid(list.get("cf-ipcountry"));
}

/** 300 The visitor's region and city, as Netlify looked them up; null when it didn't, or looked up our proxy. Never kept with who they are. */
export function placeFromHeaders(list: Headers, proxySecret: string | undefined = trustedProxySecret()): { region: string | null; city: string | null } {
  const header = list.get("x-nf-geo");
  if (!header || (fromOurProxy(list, proxySecret) && !lookedUpTheVisitor(list))) return { region: null, city: null };
  const geo = readGeo(header);
  const word = (value: unknown) => (typeof value === "string" && value.trim() ? value.trim().slice(0, 80) : null);
  return { region: word(geo?.subdivision?.name), city: word(geo?.city) };
}

/**
 * The region of the browser's preferred language that has one, highest
 * weight first: "ar-EG,ar;q=0.9" is EG. Only a hint, for when the host
 * sends no country.
 */
export function acceptLanguageRegion(header: string | null | undefined): string | null {
  if (!header) return null;
  const tags = header
    .split(",")
    .slice(0, 20)
    .map((part, index) => {
      const [tag, ...params] = part.trim().split(";");
      const q = params.map((p) => p.trim()).find((p) => p.startsWith("q="));
      const weight = q ? Number(q.slice(2)) : 1;
      return { tag: tag!.trim(), weight: Number.isFinite(weight) ? weight : 0, index };
    })
    .filter((t) => t.weight > 0)
    .sort((a, b) => b.weight - a.weight || a.index - b.index);
  for (const { tag } of tags) {
    // language[-script]-REGION; a numeric region (419) isn't a country.
    const region = tag.split("-").slice(1).find((part) => /^[A-Za-z]{2}$/.test(part));
    const code = valid(region);
    if (code) return code;
  }
  return null;
}

/** 72 The country for what the server picks itself: the host's (or our proxy's), else the browser's language region; null when neither says. */
export function visitorCountry(list: Headers, proxySecret: string | undefined = trustedProxySecret()): string | null {
  const country = countryFromHeaders(list, proxySecret);
  if (country) return country;
  // 268 On Netlify (its geolocation header there), 294.8 and through our proxy, a country nobody
  // knows stays unknown: a browser's language says "en-US" in most of the world.
  if (list.has("x-nf-geo") || fromOurProxy(list, proxySecret)) return null;
  return acceptLanguageRegion(list.get("accept-language"));
}
