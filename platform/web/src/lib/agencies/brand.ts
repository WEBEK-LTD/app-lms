import type { Lang } from "@/i18n/config";
import { assetUrl } from "../assets";
import { agencyAddressDomain } from "../env";
import { agencyPage } from "./host-pages";
import type { DataStore } from "../data/store";
import type { Agency, AgencyBrand, AgencyTier, Client } from "../data/types";
import { escapeHtml } from "../email/app-email-shell";
import type { MailBrand } from "../email/premium-mail";
import { loadAgencyTiers, tierOf } from "./tiers";

/**
 * 92.8 White label: an agency's clients see the agency's name, logo and
 * colour instead of Yallapp's, in their dashboard and in the emails they
 * get, and ask the agency for help. It is part of some tiers ("included")
 * and paid for on the others: there the team turns it on for the agency
 * (the owner's decision, 19 December 2026: white label by tier).
 */

const COLOUR = /^#[0-9a-f]{6}$/i;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Whether white label is on for the agency now: active, and part of its tier or turned on by the team. */
export function whiteLabelOn(agency: Pick<Agency, "status" | "tier" | "whiteLabelOn">, tiers: readonly AgencyTier[]): boolean {
  if (agency.status !== "active") return false;
  return tierOf(agency, tiers).whiteLabel === "included" || agency.whiteLabelOn === true;
}

/** What is wrong in the brand's form, by its field: the page words each one in the agency's language. */
export type BrandError = "name" | "colour" | "whatsapp" | "email" | "contact";
export type ReadBrand = { ok: true; brand: AgencyBrand } | { ok: false; errors: Partial<Record<"name" | "colour" | "supportWhatsapp" | "supportEmail", BrandError>> };

/**
 * The agency's brand from its form: a name (2 to 40 characters), a colour,
 * and how its clients reach it (a WhatsApp number with its country code, an
 * email; one at least); the logo is the caller's (an upload, or the one saved).
 */
export function readAgencyBrand(field: (name: string) => string, logoAssetId: string | null): ReadBrand {
  const errors: Extract<ReadBrand, { ok: false }>["errors"] = {};
  const name = field("name").trim().replace(/\s+/g, " ");
  if (name.length < 2 || name.length > 40) errors.name = "name";
  const colour = field("colour").trim();
  if (!COLOUR.test(colour)) errors.colour = "colour";
  const phone = field("supportWhatsapp").trim().replace(/[\s().-]/g, "");
  if (phone && !/^\+?[1-9]\d{7,14}$/.test(phone)) errors.supportWhatsapp = "whatsapp";
  const email = field("supportEmail").trim().toLowerCase();
  if (email && (email.length > 191 || !EMAIL.test(email))) errors.supportEmail = "email";
  if (!phone && !email) errors.supportWhatsapp = "contact";
  if (Object.keys(errors).length) return { ok: false, errors };
  return { ok: true, brand: { name, logoAssetId, colour: colour.toUpperCase(), supportWhatsapp: phone ? phone.replace(/^\+/, "") : null, supportEmail: email || null } };
}

/** What a client sees instead of Yallapp: its agency's brand, where to ask for help. */
export interface ClientBrand {
  agencyId: string;
  name: string;
  logoUrl: string | null;
  colour: string;
  /** A wa.me link, else a mailto: link. */
  supportUrl: string;
  supportEmail: string | null;
  supportWhatsapp: string | null;
  /** 92.9b Where its clients work, as a host: its live domain, else its ready address; null without either. */
  address: string | null;
}

/** 92.9b The agency's address for links: its own domain once live, else its ready address of ours (when that domain is set up). */
export function agencyAddressOf(agency: Partial<Pick<Agency, "domain" | "domainLive" | "subdomain">>, readyBase: string | null = agencyAddressDomain()): string | null {
  if (agency.domain && agency.domainLive) return agency.domain;
  return agency.subdomain && readyBase ? `${agency.subdomain}.${readyBase}` : null;
}

export function clientBrandOf(agency: Pick<Agency, "id" | "brand"> & Partial<Pick<Agency, "domain" | "domainLive" | "subdomain">>): ClientBrand | null {
  const brand = agency.brand;
  if (!brand?.name) return null;
  const supportUrl = brand.supportWhatsapp ? `https://wa.me/${brand.supportWhatsapp}` : brand.supportEmail ? `mailto:${brand.supportEmail}` : null;
  if (!supportUrl) return null;
  return {
    agencyId: agency.id,
    name: brand.name,
    logoUrl: brand.logoAssetId ? assetUrl(brand.logoAssetId) : null,
    colour: COLOUR.test(brand.colour) ? brand.colour : "#5B3FD6",
    supportUrl,
    supportEmail: brand.supportEmail,
    supportWhatsapp: brand.supportWhatsapp,
    address: agencyAddressOf(agency),
  };
}

/** The brand a client sees: its active agency's, when white label is on and the agency set its brand; else null (Yallapp's). */
export async function clientBrand(store: DataStore, client: Pick<Client, "agencyId"> | null | undefined): Promise<ClientBrand | null> {
  if (!client?.agencyId) return null;
  const agency = await store.getAgency(client.agencyId);
  if (!agency || !whiteLabelOn(agency, await loadAgencyTiers(store))) return null;
  return clientBrandOf(agency);
}

/** 92.9b The brand of an app's owner: its agency's, white label on and the brand set; else null (Yallapp's). */
export async function appBrand(store: DataStore, app: { clientId: string }): Promise<ClientBrand | null> {
  return clientBrand(store, await store.getClientById(app.clientId));
}

/** 92.9b Where an app's public pages (its download page, its QR code) live: its agency's address, else ours. */
export function publicBase(brand: ClientBrand | null, ours: string): string {
  return brand?.address ? `https://${brand.address}` : ours.replace(/\/+$/, "");
}

/** The account whose owner an email goes to; null for anyone else, and for more than one address. */
export async function clientOfRecipient(store: DataStore, to: string): Promise<Client | null> {
  const email = to.trim().toLowerCase();
  if (!email || email.includes(",")) return null;
  const user = await store.getUserByEmail(email);
  return user ? store.getClientByUserId(user.id) : null;
}

/**
 * The brand of an email's recipient: the owner of an account under a
 * white-labelled agency, 297.4 or someone without one who works on the teams
 * of such an agency's clients only; null otherwise (on a team of ours too,
 * they know Yallapp). `owned` is their own account, once looked for.
 */
export async function brandForRecipient(store: DataStore, to: string, owned?: Client | null): Promise<ClientBrand | null> {
  const client = owned === undefined ? await clientOfRecipient(store, to) : owned;
  if (client) return clientBrand(store, client);
  const user = await store.getUserByEmail(to.trim().toLowerCase());
  const teams = user ? await store.listTeamsOfUser(user.id) : [];
  const first = teams[0]?.client;
  return first && teams.every((team) => team.client.agencyId === first.agencyId) ? clientBrand(store, first) : null;
}

/** Our signature as the templates end with it, before its values are in: our name, our website and numbers, and one line more (292 the company that runs Yallapp; its city before). */
const OUR_SIGNATURE = /Yallapp\nhttps:\/\/yallapp\.com\.tr · WhatsApp \{\{yallapp_whatsapp\}\}(?:\n[^\n]+)?/;

/** 297.4 Our website named in a sentence ("signing in to yallapp.com.tr"), with what Turkish joins to it; not a link's address, nor an email's. */
const OUR_WEBSITE = /(?<![\w./@-])yallapp\.com\.tr(?:['’]ye)?(?![\w/-])/g;
/** What an agency's client reads there: where it signs in, the agency's address, else the dashboard. */
const THEIR_WEBSITE: Record<Lang, (address: string | null) => string> = {
  en: (address) => address ?? "the dashboard",
  ar: (address) => address ?? "لوحة التحكم",
  tr: (address) => (address ? `${address} adresine` : "panele"),
};

/**
 * 292.9 A template's words for a client of this agency: the agency's own
 * signature (its name, its address, where it helps) in place of ours, its
 * email or number wherever the words give Yallapp's, and 297.4 its address
 * where they name our website.
 */
export function agencyMailWords(body: string, brand: ClientBrand, lang: Lang = "en"): { body: string; values: Record<string, string> } {
  const number = brand.supportWhatsapp ? `+${brand.supportWhatsapp}` : null;
  const whatsapp = number ?? brand.supportEmail ?? "";
  const help = [brand.address ? `https://${brand.address}` : null, number ? `WhatsApp ${number}` : null, brand.supportEmail].filter(Boolean).join(" · ");
  return {
    body: body.replace(OUR_SIGNATURE, "{{agency_signature}}").replace(OUR_WEBSITE, () => THEIR_WEBSITE[lang](brand.address)),
    values: {
      agency_signature: `${brand.name}\n${help}`,
      yallapp_whatsapp: whatsapp,
      yallapp_whatsapp_egypt: whatsapp,
      yallapp_whatsapp_turkiye: whatsapp,
      yallapp_whatsapp_international: whatsapp,
      yallapp_email: brand.supportEmail ?? whatsapp,
    },
  };
}

/** The brand as an email's header: its logo (or name) and colour. */
export function mailBrandOf(brand: ClientBrand): MailBrand {
  return { name: brand.name, logoUrl: brand.logoUrl, colour: brand.colour };
}

/**
 * 92.9b Our links to a page the agency's address serves (its clients' sign-in,
 * dashboard, Studio, apps' download pages), moved to that address; other
 * links (our site, pictures) stay. A full stop or comma after a link stays
 * outside it.
 */
export function movedLinks(baseUrl: string, address: string | null): (value: string) => string {
  if (!address) return (value) => value;
  const base = baseUrl.replace(/\/+$/, "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const pattern = new RegExp(`${base}(/[^\\s"'<>()]*?)(?=[.,;:!?]?(?:[\\s"'<>()]|$))`, "g");
  return (value) => value.replace(pattern, (url: string, path: string) => (agencyPage(path.split(/[?#]/)[0]!) ? `https://${address}${path}` : url));
}

/** Our name in an email's words. 297.4 Our apps keep theirs, the one they have in the phones' stores, as in the dashboard (words.ts KEPT). */
const OUR_NAME = /\bYallapp\b(?! (?:Business|Courier)\b)/g;

/**
 * An email to a white-labelled client in its agency's name: "Yallapp" in
 * its words becomes the agency's name (addresses are lower case and stay),
 * Yallapp's logo in a designed email becomes the agency's (or goes), and
 * 92.9b links to its clients' pages go to the agency's address.
 */
export function rebrandMail<M extends { subject: string; text: string; html?: string }>(mail: M, brand: ClientBrand, baseUrl: string): M {
  const base = baseUrl.replace(/\/+$/, "");
  const links = movedLinks(base, brand.address);
  const words = (value: string) => links(value).replace(OUR_NAME, () => brand.name);
  const logos = [`${base}/email/yallapp-logo.png`, `${base}/email/yallapp-logo-reversed.png`];
  let html = mail.html !== undefined ? links(mail.html) : undefined;
  if (html) {
    // Yallapp's logo (light and dark) becomes the agency's, or its name in the brand's colour.
    const name = `<span style="font-weight:700;font-size:20px;color:${brand.colour}">${escapeHtml(brand.name)}</span>`;
    html = html.replace(/<img\b[^>]*\bsrc="([^"]+)"[^>]*>/gi, (tag: string, src: string) => (logos.includes(src) ? (brand.logoUrl ? tag.replace(src, brand.logoUrl) : name) : tag));
    // Text outside the tags only: an attribute's address keeps its own words.
    html = html.replace(/>([^<]*)</g, (_, inner: string) => `>${inner.replace(OUR_NAME, () => escapeHtml(brand.name))}<`);
  }
  return { ...mail, subject: words(mail.subject), text: words(mail.text), ...(html !== undefined ? { html } : {}) };
}
