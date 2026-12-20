import { CARD_KINDS, CARD_LIMITS, SOCIAL_HOSTS, SOCIAL_NETWORKS, type BusinessCard, type CardKind, type CardSocial, type CardText, type CardWork, type SocialNetwork } from "./types";

/**
 * 290 What a business card may hold, checked when the team saves one
 * (Admin › Settings › Business cards), and the saved list read back with
 * care. No imports beyond ./types: the editor reads the slug rules in the
 * browser too.
 */

/** The built-in card's id and first address: only Yallapp's own card may use it. */
export const YALLAPP_CARD_ID = "yallapp";

/** Small Latin letters and digits, with single dashes between them. */
export const CARD_SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** Addresses a card can't have: the hub's own, the files under a card's address and words kept for later. */
export const RESERVED_CARD_SLUGS: ReadonlySet<string> = new Set([
  "card",
  "cards",
  "new",
  "add",
  "edit",
  "delete",
  "admin",
  "api",
  "settings",
  "en",
  "ar",
  "tr",
  "all",
  "index",
  "contact",
  "contact-vcf",
  "vcf",
  "vcard",
  "qr",
  "share",
  "preview",
  "opengraph-image",
  "twitter-image",
  "icon",
  "apple-icon",
  "login",
  "sign-in",
  "www",
  "null",
  "undefined",
]);

/** What's wrong with a field, for the editor to say in the admin's language (src/i18n/dashboard/cards.ts `errors`). */
export type CardError =
  | "required"
  | "englishFirst"
  | "tooLong"
  | "slugFormat"
  | "slugReserved"
  | "slugTaken"
  | "https"
  | "socialHost"
  | "duplicateNetwork"
  | "phone"
  | "email"
  | "image"
  | "tooMany";

/** A slug's problem among the other cards (their addresses and old addresses), or null when it can be used. */
export function slugProblem(slug: string, cardId: string, others: readonly Pick<BusinessCard, "id" | "slug" | "oldSlugs">[]): "slugFormat" | "slugReserved" | "slugTaken" | null {
  if (slug.length < CARD_LIMITS.slugMin || slug.length > CARD_LIMITS.slugMax || !CARD_SLUG.test(slug)) return "slugFormat";
  if (RESERVED_CARD_SLUGS.has(slug)) return "slugReserved";
  if (slug === YALLAPP_CARD_ID && cardId !== YALLAPP_CARD_ID) return "slugReserved";
  if (others.some((c) => c.id !== cardId && (c.slug === slug || c.oldSlugs.includes(slug)))) return "slugTaken";
  return null;
}

/** A slug made from a name: "Jane Doe" → "jane-doe" (Latin letters only; empty when there are none). */
export function slugFrom(name: string): string {
  return name
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/ı/g, "i")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, CARD_LIMITS.slugMax)
    .replace(/-+$/, "");
}

/** An https address as the browser would open it, or null: no other scheme, no user name or password, a host with a dot. */
export function httpsUrl(value: string): string | null {
  const raw = value.trim();
  if (!raw || raw.length > CARD_LIMITS.url || /\s/.test(raw)) return null;
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    return null;
  }
  if (url.protocol !== "https:" || url.username || url.password || !url.hostname.includes(".") || url.hostname.endsWith(".")) return null;
  return url.href;
}

/** Whether an https address is on one of a network's hosts. */
export function onNetwork(network: SocialNetwork, url: string): boolean {
  const host = new URL(url).hostname.toLowerCase();
  return SOCIAL_HOSTS[network].some((h) => host === h || host.endsWith(`.${h}`));
}

/** Images of the site's own: uploaded in the admin (/api/site-images/…) or a file of public/ (the built-in card's). */
const SITE_IMAGE = /^\/api\/site-images\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(png|jpg|webp)$/;
const PUBLIC_IMAGE = /^\/[a-z0-9][a-z0-9/_.-]*\.(png|jpe?g|webp)$/i;

/** An image a card may show: one of the site's, or an https address. */
export function cardImage(value: string): string | null {
  const raw = value.trim();
  if (SITE_IMAGE.test(raw)) return raw;
  if (PUBLIC_IMAGE.test(raw) && !raw.split("/").includes("..") && !raw.startsWith("/api/")) return raw;
  return httpsUrl(raw);
}

/** A phone number with its country code, as typed ("+90 544 673 19 42"), or null. */
export function cardPhone(value: string): string | null {
  const raw = value.trim().replace(/\s+/g, " ");
  if (!raw.startsWith("+") || !/^\+[\d\s().-]+$/.test(raw)) return null;
  const digits = raw.replace(/\D/g, "");
  return digits.length >= 8 && digits.length <= 15 && !digits.startsWith("0") ? raw : null;
}

/** The number's digits with its +, for tel: links and the saved contact. */
export function phoneDigits(phone: string): string {
  return `+${phone.replace(/\D/g, "")}`;
}

export function cardEmail(value: string): string | null {
  const raw = value.trim();
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(raw) && raw.length <= CARD_LIMITS.email ? raw : null;
}

// ---------------------------------------------------------------------------
// Checking a card the team saves.

const str = (value: unknown): string => (typeof value === "string" ? value : "");
const record = (value: unknown): Record<string, unknown> => (value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, unknown>) : {});

/** A text in three languages: English required when `required`, and before the others. */
function textField(raw: unknown, max: number, required: boolean, path: string, errors: Record<string, CardError>): CardText {
  const input = record(raw);
  const clean = (v: unknown) => str(v).replace(/\r\n?/g, "\n").trim();
  const out: CardText = { en: clean(input.en) };
  for (const lang of ["ar", "tr"] as const) {
    const value = clean(input[lang]);
    if (value) out[lang] = value;
  }
  for (const lang of ["en", "ar", "tr"] as const) {
    if ((out[lang]?.length ?? 0) > max) errors[`${path}.${lang}`] = "tooLong";
  }
  if (!out.en && (out.ar || out.tr)) errors[`${path}.en`] = "englishFirst";
  else if (!out.en && required) errors[`${path}.en`] = "required";
  return out;
}

function optional(raw: unknown, parse: (value: string) => string | null, error: CardError, path: string, errors: Record<string, CardError>): string | null {
  const value = str(raw).trim();
  if (!value) return null;
  const parsed = parse(value);
  if (!parsed) errors[path] = error;
  return parsed;
}

const randomId = () => (globalThis.crypto?.randomUUID?.() ?? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`).replace(/[^a-z0-9-]/g, "");
const ID = /^[a-z0-9][a-z0-9-]{2,39}$/;

export type CardCheck = { ok: true; card: BusinessCard } | { ok: false; errors: Record<string, CardError> };

/**
 * The card as the team saved it, checked against the other cards: every
 * error by its field ("slug", "name.en", "socials.1.url", "portfolio.0.image").
 * `previous` is the card before (null for a new one): when its address
 * changes, the old one is kept as an old address, so a printed card still
 * opens it. Old addresses can only be dropped, never added by hand.
 */
export function checkCard(raw: unknown, others: readonly BusinessCard[], previous: BusinessCard | null): CardCheck {
  const input = record(raw);
  const errors: Record<string, CardError> = {};
  const id = previous?.id ?? randomId();

  const kind: CardKind = (CARD_KINDS as readonly string[]).includes(str(input.kind)) ? (str(input.kind) as CardKind) : "person";
  const slug = str(input.slug).trim().toLowerCase();
  const problem = slugProblem(slug, id, others);
  if (problem) errors.slug = problem;

  // Old addresses: the ones it had and the team kept, plus the address it had until now.
  const kept = Array.isArray(input.oldSlugs) ? input.oldSlugs.map(str) : (previous?.oldSlugs ?? []);
  const allowed = new Set([...(previous?.oldSlugs ?? []), ...(previous ? [previous.slug] : [])]);
  const oldSlugs = [...new Set([...kept.filter((s) => allowed.has(s)), ...(previous && previous.slug !== slug ? [previous.slug] : [])])].filter((s) => s !== slug).slice(-CARD_LIMITS.oldSlugs);

  const name = textField(input.name, CARD_LIMITS.name, true, "name", errors);
  const title = textField(input.title, CARD_LIMITS.title, false, "title", errors);
  const bio = textField(input.bio, CARD_LIMITS.bio, false, "bio", errors);
  const location = textField(input.location, CARD_LIMITS.location, false, "location", errors);

  const photo = optional(input.photo, cardImage, "image", "photo", errors);
  const phone = optional(input.phone, cardPhone, "phone", "phone", errors);
  const whatsapp = optional(input.whatsapp, cardPhone, "phone", "whatsapp", errors);
  const email = optional(input.email, cardEmail, "email", "email", errors);
  const website = optional(input.website, httpsUrl, "https", "website", errors);
  const bookingUrl = optional(input.bookingUrl, httpsUrl, "https", "bookingUrl", errors);

  const socials: CardSocial[] = [];
  const networks = new Set<string>();
  const rawSocials = Array.isArray(input.socials) ? input.socials : [];
  if (rawSocials.length > CARD_LIMITS.socials) errors.socials = "tooMany";
  rawSocials.slice(0, CARD_LIMITS.socials).forEach((item, i) => {
    const row = record(item);
    const network = str(row.network) as SocialNetwork;
    const value = str(row.url).trim();
    if (!(SOCIAL_NETWORKS as readonly string[]).includes(network)) {
      errors[`socials.${i}.network`] = "required";
      return;
    }
    if (networks.has(network)) errors[`socials.${i}.network`] = "duplicateNetwork";
    networks.add(network);
    if (!value) {
      errors[`socials.${i}.url`] = "required";
      return;
    }
    const url = httpsUrl(value);
    if (!url) errors[`socials.${i}.url`] = "https";
    else if (!onNetwork(network, url)) errors[`socials.${i}.url`] = "socialHost";
    else socials.push({ network, url });
  });

  const portfolio: CardWork[] = [];
  const rawWork = Array.isArray(input.portfolio) ? input.portfolio : [];
  if (rawWork.length > CARD_LIMITS.portfolio) errors.portfolio = "tooMany";
  rawWork.slice(0, CARD_LIMITS.portfolio).forEach((item, i) => {
    const row = record(item);
    const workTitle = textField(row.title, CARD_LIMITS.workTitle, true, `portfolio.${i}.title`, errors);
    const line = textField(row.line, CARD_LIMITS.workLine, false, `portfolio.${i}.line`, errors);
    const imageValue = str(row.image).trim();
    const image = imageValue ? cardImage(imageValue) : null;
    if (!image) errors[`portfolio.${i}.image`] = "image";
    const url = optional(row.url, httpsUrl, "https", `portfolio.${i}.url`, errors);
    const workId = ID.test(str(row.id)) && !portfolio.some((w) => w.id === str(row.id)) ? str(row.id) : randomId();
    portfolio.push({ id: workId, title: workTitle, line, image: image ?? "", url });
  });

  if (Object.keys(errors).length) return { ok: false, errors };
  return {
    ok: true,
    card: {
      id,
      slug,
      oldSlugs,
      kind,
      published: input.published === true,
      position: previous?.position ?? others.reduce((max, c) => Math.max(max, c.position + 1), 0),
      name,
      title,
      bio,
      location,
      photo,
      phone,
      whatsapp,
      email,
      website,
      bookingUrl,
      socials,
      portfolio,
    },
  };
}

// ---------------------------------------------------------------------------
// The saved list, read back.

function storedText(raw: unknown): CardText {
  const input = record(raw);
  const out: CardText = { en: str(input.en) };
  if (str(input.ar)) out.ar = str(input.ar);
  if (str(input.tr)) out.tr = str(input.tr);
  return out;
}

const orNull = (value: unknown) => (typeof value === "string" && value ? value : null);

/** One saved card, or null when it can't be one (no id, slug or English name): each field kept only in its shape. */
export function storedCard(raw: unknown): BusinessCard | null {
  const input = record(raw);
  const id = str(input.id);
  const slug = str(input.slug);
  const name = storedText(input.name);
  if (!id || !CARD_SLUG.test(slug) || !name.en) return null;
  return {
    id,
    slug,
    oldSlugs: Array.isArray(input.oldSlugs) ? input.oldSlugs.filter((s): s is string => typeof s === "string" && CARD_SLUG.test(s)) : [],
    kind: input.kind === "company" ? "company" : "person",
    published: input.published === true,
    position: typeof input.position === "number" && Number.isFinite(input.position) ? input.position : 0,
    name,
    title: storedText(input.title),
    bio: storedText(input.bio),
    location: storedText(input.location),
    photo: orNull(input.photo),
    phone: orNull(input.phone),
    whatsapp: orNull(input.whatsapp),
    email: orNull(input.email),
    website: orNull(input.website),
    bookingUrl: orNull(input.bookingUrl),
    socials: (Array.isArray(input.socials) ? input.socials : [])
      .map(record)
      .filter((s) => (SOCIAL_NETWORKS as readonly string[]).includes(str(s.network)) && str(s.url).startsWith("https://"))
      .map((s) => ({ network: str(s.network) as SocialNetwork, url: str(s.url) })),
    portfolio: (Array.isArray(input.portfolio) ? input.portfolio : [])
      .map(record)
      .filter((w) => str(w.id) && str(w.image) && storedText(w.title).en)
      .map((w) => ({ id: str(w.id), title: storedText(w.title), line: storedText(w.line), image: str(w.image), url: orNull(w.url) })),
  };
}

/** The saved list: each card that can be read, the first of any repeated id or address. */
export function storedCards(value: unknown): BusinessCard[] {
  const list = Array.isArray(record(value).cards) ? (record(value).cards as unknown[]) : [];
  const out: BusinessCard[] = [];
  for (const raw of list) {
    const card = storedCard(raw);
    if (card && !out.some((c) => c.id === card.id || c.slug === card.slug)) out.push(card);
  }
  return out;
}

/** In their order on /card: by position, then by name. */
export function inOrder(cards: readonly BusinessCard[]): BusinessCard[] {
  return [...cards].sort((a, b) => a.position - b.position || a.name.en.localeCompare(b.name.en));
}

/** The list with one card moved a place up or down, every position numbered again from 0. */
export function moved(cards: readonly BusinessCard[], id: string, direction: "up" | "down"): BusinessCard[] {
  const list = inOrder(cards);
  const at = list.findIndex((c) => c.id === id);
  const to = direction === "up" ? at - 1 : at + 1;
  if (at >= 0 && to >= 0 && to < list.length) [list[at], list[to]] = [list[to]!, list[at]!];
  return list.map((c, i) => ({ ...c, position: i }));
}

/** The card a slug opens: the card with that address, or the one that had it before (its page redirects), or none. */
export function cardAt(cards: readonly BusinessCard[], slug: string): { card: BusinessCard; moved: boolean } | null {
  const now = cards.find((c) => c.slug === slug);
  if (now) return { card: now, moved: false };
  const before = cards.find((c) => c.oldSlugs.includes(slug));
  return before ? { card: before, moved: true } : null;
}
