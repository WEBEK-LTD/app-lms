import type { DataStore } from "../data/store";
import type { Agency } from "../data/types";
import { bareHost, trustedForwardedHost } from "../forwarded-host";
import { appBrand, clientBrandOf, publicBase, whiteLabelOn, type ClientBrand } from "./brand";
import { loadAgencyTiers } from "./tiers";

/**
 * 92.9 White label, the address: an agency's clients sign in and work at its
 * own domain (set up by our team on the proxy at host.webek.org, with its
 * certificate) or at its ready address of ours (a name under the agencies'
 * domain). The proxy names the host it was asked for; the platform finds the
 * agency from it and shows its brand from the sign-in page on.
 */

/** Where an agency points its domain (a CNAME): our proxy, which serves it with its own certificate (AutoSSL). */
export const AGENCY_DOMAIN_TARGET = "host.webek.org";

const LABEL = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/;
/** Our own domains and the hosts behind them: never an agency's. */
const OURS = ["yallapp.com.tr", "yallapp.com", "yallapp.app", "webek.org", "waabek.com", "netlify.app", "localhost"];
/** Ready addresses kept for us. */
const RESERVED = new Set(["www", "mail", "smtp", "imap", "pop", "api", "admin", "app", "apps", "yallapp", "community", "ftp", "cpanel", "webmail", "whm", "host", "ns1", "ns2", "test", "demo", "support", "help", "status", "docs", "blog", "agency", "agencies", "dashboard", "studio", "login", "sign-in", "billing", "pay"]);

export type DomainError = "domain" | "ours";

/** The domain an agency typed (a link or a bare host), checked: e.g. "apps.nile.studio". */
export function readAgencyDomain(raw: string, readyBase: string | null): { ok: true; domain: string } | { ok: false; error: DomainError } {
  const domain = bareHost(
    raw
      .trim()
      .replace(/^[a-z]+:\/\//i, "")
      .replace(/[/?#].*$/, ""),
  );
  const labels = domain.split(".");
  if (domain.length > 191 || labels.length < 2 || !labels.every((l) => LABEL.test(l)) || !/^[a-z]{2,63}$/.test(labels.at(-1)!)) return { ok: false, error: "domain" };
  if ([...OURS, ...(readyBase ? [readyBase] : [])].some((ours) => domain === ours || domain.endsWith(`.${ours}`))) return { ok: false, error: "ours" };
  return { ok: true, domain };
}

/** The name of a ready address: 3 to 30 letters, digits and hyphens, not one kept for us. */
export function readAgencySubdomain(raw: string): { ok: true; subdomain: string } | { ok: false } {
  const subdomain = raw.trim().toLowerCase();
  if (subdomain.length < 3 || subdomain.length > 30 || !LABEL.test(subdomain) || subdomain.includes("--") || RESERVED.has(subdomain)) return { ok: false };
  return { ok: true, subdomain };
}

/** A suggested ready address from the agency's name ("Nile Studio" → "nile-studio"). */
export function suggestSubdomain(name: string): string {
  const slug = name
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 30)
    .replace(/-+$/g, "");
  return readAgencySubdomain(slug).ok ? slug : "";
}

/** The agency's addresses its clients can use now: its ready address (when we have the agencies' domain) and its domain once live. */
export function agencyAddresses(agency: Pick<Agency, "domain" | "domainLive" | "subdomain">, readyBase: string | null): string[] {
  return [agency.domain && agency.domainLive ? agency.domain : null, agency.subdomain && readyBase ? `${agency.subdomain}.${readyBase}` : null].filter((h): h is string => Boolean(h));
}

/** The agency served at this host (its live domain, or a ready address under the agencies' domain), while it works. */
export async function agencyForHost(store: DataStore, host: string | null, readyBase: string | null): Promise<Agency | null> {
  const name = bareHost(host);
  if (!name) return null;
  let agency: Agency | null = null;
  if (readyBase && name.endsWith(`.${readyBase}`)) {
    const sub = name.slice(0, -readyBase.length - 1);
    agency = !sub.includes(".") && readAgencySubdomain(sub).ok ? await store.getAgencyBySubdomain(sub) : null;
  } else {
    const found = await store.getAgencyByDomain(name);
    agency = found?.domainLive ? found : null;
  }
  return agency && agency.status !== "ended" ? agency : null;
}

/** The agency whose address this request came to, through our proxy; null on our own hosts. */
export async function agencyOfRequest(store: DataStore, headers: Headers, readyBase: string | null): Promise<Agency | null> {
  return agencyForHost(store, trustedForwardedHost(headers), readyBase);
}

/** The brand to show at this request's address: its agency's, when white label is on and the brand is set. */
export async function brandOfRequest(store: DataStore, headers: Headers, readyBase: string | null): Promise<ClientBrand | null> {
  const agency = await agencyOfRequest(store, headers, readyBase);
  if (!agency || !whiteLabelOn(agency, await loadAgencyTiers(store))) return null;
  return clientBrandOf(agency);
}

/**
 * 92.9b An app's download page as asked: in its agency's name and at its
 * address when the app's owner is a white-labelled agency's client (`base`
 * is where its links point), else ours. Null when it's asked at another
 * agency's address: an agency's address shows only its clients' apps.
 */
export async function downloadPageBrand(store: DataStore, app: { clientId: string }, headers: Headers, readyBase: string | null, ours: string): Promise<{ brand: ClientBrand | null; base: string } | null> {
  const brand = await appBrand(store, app);
  const atAgency = await agencyOfRequest(store, headers, readyBase);
  if (atAgency && atAgency.id !== brand?.agencyId) return null;
  return { brand, base: publicBase(brand, ours) };
}
