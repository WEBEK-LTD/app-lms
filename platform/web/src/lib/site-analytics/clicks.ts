/**
 * 300 The clicks worth counting on the public pages: starting an account,
 * writing to us, going to a store, leaving for another website. Only the
 * kind is kept, and for another website its host: never a number or an email.
 */
export const CLICK_NAMES: Record<string, string> = {
  "sign-up": "Start an account",
  "sign-in": "Sign in",
  whatsapp: "WhatsApp",
  email: "Email us",
  phone: "Call us",
  "google-play": "Google Play",
  "app-store": "App Store",
  download: "Download a file",
  outbound: "Another website",
};

export interface SiteClick {
  name: string;
  target: string | null;
}

export function clickOf(href: string, here: { host: string; protocol?: string }): SiteClick | null {
  if (/^mailto:/i.test(href)) return { name: "email", target: null };
  if (/^(?:tel|sms):/i.test(href)) return { name: "phone", target: null };
  if (/^whatsapp:/i.test(href)) return { name: "whatsapp", target: null };
  let url: URL;
  try {
    url = new URL(href, `${here.protocol ?? "https:"}//${here.host}`);
  } catch {
    return null;
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") return null;
  if (url.host !== here.host) {
    const host = url.hostname.replace(/^www\./, "");
    if (host === "wa.me" || host === "whatsapp.com" || host.endsWith(".whatsapp.com")) return { name: "whatsapp", target: null };
    if (host === "play.google.com") return { name: "google-play", target: url.searchParams.get("id")?.slice(0, 100) ?? null };
    if (host === "apps.apple.com") return { name: "app-store", target: /\/id(\d+)/.exec(url.pathname)?.[0].slice(1) ?? null };
    return { name: "outbound", target: host.slice(0, 100) };
  }
  const path = url.pathname.replace(/^\/(?:ar|tr)(?=\/)/, "");
  if (path === "/sign-up") return { name: "sign-up", target: null };
  if (path === "/sign-in") return { name: "sign-in", target: null };
  if (/\.(?:apk|zip|pdf|vcf)$/i.test(path)) return { name: "download", target: path.slice(-100) };
  return null;
}
