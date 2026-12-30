import { blockActions, mapBlockActions } from "./block-actions";
import { newBlockId } from "./defaults";
import type { ScreenOption } from "./sources";
import { withTypedTranslation } from "./template-translations";
import { withMainOptions } from "./translate";
import {
  ENTRY_LISTS,
  TRANSLATABLE,
  TRANSLATABLE_ENTRIES,
  type BlockType,
  type Card,
  type FormField,
  type GalleryImage,
  type ItemSource,
  type LanguageCode,
  type LayoutBlock,
  type LayoutContent,
  type LayoutPage,
  type Person,
  type QuickLink,
  type Quote,
  type ScreenName,
  type Slide,
  type Stat,
  type Translations,
} from "./types";

/** Changes the page and look editor makes to a layout; pure, so the dashboard and tests share them. */

type WithTexts = { translations?: Translations } & object;

/** A text in `lang`: the default text, or its translation (empty when there's none yet). */
export function textIn(value: WithTexts, field: string, lang: LanguageCode, def: LanguageCode): string {
  if (lang === def) return String((value as Record<string, unknown>)[field] ?? "");
  return value.translations?.[lang]?.[field] ?? "";
}

/**
 * Sets a text in `lang`: the default text, or its translation (removed when
 * empty). 156 `own`: written by the owner in an editor, marked as theirs so
 * it stays even when it is one of the template's words
 * (lib/pages/template-translations.ts).
 */
export function withText<T extends WithTexts>(value: T, field: string, text: string, lang: LanguageCode, def: LanguageCode, own = false): T {
  if (lang === def) return { ...value, [field]: text };
  if (own) return withTypedTranslation(withText(value, field, text, lang, def), lang, field);
  const translations: Translations = { ...value.translations };
  const texts = { ...translations[lang] };
  if (text) texts[field] = text;
  else delete texts[field];
  if (Object.keys(texts).length) translations[lang] = texts;
  else delete translations[lang];
  if (Object.keys(translations).length) return { ...value, translations };
  const { translations: _none, ...rest } = value;
  void _none;
  return rest as T;
}

function swapTexts<T extends WithTexts>(value: T, fields: readonly string[], from: LanguageCode, to: LanguageCode): T {
  const record = value as Record<string, unknown>;
  let out: T = { ...value };
  for (const field of fields) {
    const base = record[field];
    if (typeof base !== "string") continue;
    const translatedText = value.translations?.[to]?.[field];
    out = withText(out, field, base, from, to);
    out = { ...out, [field]: translatedText ?? base };
  }
  if (out.translations?.[to]) {
    const { [to]: _gone, ...rest } = out.translations;
    void _gone;
    out = { ...out, translations: rest };
    if (!Object.keys(rest).length) delete out.translations;
  }
  return out;
}

/**
 * 132.40 A Studio page's texts swapped the same way: each element's, its
 * header's and its lists' entries', at any depth; every field with a
 * translation in some language is one of its texts. 318.5 And a form's
 * choices.
 */
function swapStudio<T>(value: T, from: LanguageCode, to: LanguageCode): T {
  if (Array.isArray(value)) return value.map((v) => swapStudio(v, from, to)) as T;
  if (!value || typeof value !== "object") return value;
  const record = value as Record<string, unknown>;
  let out: Record<string, unknown> = {};
  for (const [key, v] of Object.entries(record)) out[key] = key === "translations" || key === "option_translations" ? v : swapStudio(v, from, to);
  if (out.option_translations) out = { ...withMainOptions(out as unknown as FormField, from, to) };
  const translations = record.translations as Translations | undefined;
  if (!translations || typeof translations !== "object") return out as T;
  const fields = [...new Set(Object.values(translations).flatMap((texts) => (texts && typeof texts === "object" ? Object.keys(texts) : [])))];
  return swapTexts(out as WithTexts, fields, from, to) as T;
}

/**
 * A new default language: its translations become the main texts and the
 * old main texts become translations, so nothing is lost (132.40 Studio's
 * pages too).
 */
export function switchDefaultLanguage(layout: LayoutContent, to: LanguageCode): LayoutContent {
  const from = layout.languages.default;
  if (from === to) return layout;
  return {
    ...layout,
    // 43 The owner's order stays; a language that wasn't offered yet comes first.
    languages: { default: to, available: layout.languages.available.includes(to) ? layout.languages.available : [to, ...layout.languages.available] },
    tabs: layout.tabs.map((t) => swapTexts(t, TRANSLATABLE.tab, from, to)),
    ...(layout.menu ? { menu: layout.menu.map((t) => swapTexts(t, TRANSLATABLE.tab, from, to)) } : {}),
    pages: layout.pages.map((p) => ({
      ...swapTexts(p, TRANSLATABLE.page, from, to),
      ...(p.studio ? { studio: swapStudio(p.studio, from, to) } : {}),
      blocks: p.blocks.map((b) => {
        const block = swapTexts(b, TRANSLATABLE.block, from, to);
        // 33 The entries of its lists too.
        for (const list of ENTRY_LISTS) {
          const entries = block[list] as ({ translations?: Translations } & object)[] | undefined;
          if (entries) (block as unknown as Record<string, unknown>)[list] = entries.map((e) => swapTexts(list === "fields" ? withMainOptions(e as FormField, from, to) : e, TRANSLATABLE_ENTRIES[list], from, to));
        }
        return block;
      }),
    })),
  };
}

/** A page address from a title: lowercase letters, digits and dashes, unique in the layout. */
export function uniqueSlug(title: string, taken: string[]): string {
  const base =
    title
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[̀-ͯ]/g, "")
      .replace(/ı/g, "i")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 32)
      .replace(/-+$/, "") || "page";
  let slug = base;
  for (let n = 2; taken.includes(slug); n += 1) slug = `${base}-${n}`;
  return slug;
}

/**
 * The sample pictures a new block starts with: Yallapp's picture library
 * (public/design-pictures) at the platform's address `base`.
 */
export function samplePictures(base: string): string[] {
  const root = base.replace(/\/+$/, "");
  return ["ocean-waves", "sand-circles", "forest-blocks"].map((name) => `${root}/design-pictures/${name}.jpg`);
}

/**
 * A block of `type` with sensible starting settings. 1.1 With `pictures`
 * (samplePictures), it starts with sample texts and pictures the owner
 * replaces, so it shows in the app as it is; without them, as an empty
 * block to fill in.
 */
export function newBlock(type: BlockType, sources: ItemSource[], screens: readonly ScreenOption[] = [], pictures?: readonly string[]): LayoutBlock {
  if (pictures?.length) {
    const sample = sampleBlock(type, sources, screens, pictures);
    if (sample) return sample;
  }
  return emptyBlock(type, sources, screens);
}

/** 1.1 A new block with sample texts and pictures, or null for the blocks that need the owner's own (a video, a web page, a map). */
function sampleBlock(type: BlockType, sources: ItemSource[], screens: readonly ScreenOption[], pictures: readonly string[]): LayoutBlock | null {
  const empty = emptyBlock(type, sources, screens);
  const picture = (n: number) => pictures[n % pictures.length]!;
  switch (type) {
    case "banner":
      return { ...empty, image_url: picture(0), heading: "Welcome", subheading: "Tap here to see what's new" };
    case "text":
      return { ...empty, html: "<h2>About us</h2><p>Write a few lines here about what you offer and why people choose you.</p>" };
    case "image":
      return { ...empty, image_url: picture(1) };
    case "button":
      return { ...empty, label: "Get started" };
    case "items":
    case "categories":
      return { ...empty, title: "Popular now" };
    case "slider":
      return {
        ...empty,
        slides: [
          { image_url: picture(0), heading: "Welcome", subheading: "Tap here to see what's new", action: null },
          { image_url: picture(1), heading: "Something new every week", subheading: null, action: null },
        ],
      };
    case "testimonials":
      return { ...empty, title: "What people say", quotes: [{ text: "Easy to use, and the team answers fast.", name: "A happy customer", role: null, photo_url: null, rating: 5 }] };
    case "faq":
      return { ...empty, title: "Questions and answers", questions: [{ question: "How do I get in touch?", answer: "Send us a message from the Contact page and we'll answer within a working day." }] };
    case "countdown":
      return { ...empty, heading: "Our next offer starts soon" };
    case "contact":
      return { ...empty, title: "Contact us" };
    case "hours":
      return { ...empty, title: "Opening hours" };
    case "team":
      return { ...empty, title: "Our team", people: [{ name: "Your name", role: "Founder", bio: null, photo_url: null, action: null }] };
    case "stats":
      return {
        ...empty,
        stats: [
          { value: "10+", label: "Years" },
          { value: "500+", label: "Customers" },
          { value: "24/7", label: "Online" },
        ],
      };
    case "notice":
      return { ...empty, text: "Free delivery this week" };
    case "cards":
      return {
        ...empty,
        cards: [
          { title: "What we do", text: "A line about it.", image_url: picture(0), action: null },
          { title: "How it works", text: "A line about it.", image_url: picture(2), action: null },
        ],
      };
    case "gallery":
      return { ...empty, images: [0, 1, 2].map((n) => ({ image_url: picture(n), caption: null })) };
    default:
      return null;
  }
}

/** A block of `type` with empty texts to fill in. */
function emptyBlock(type: BlockType, sources: ItemSource[], screens: readonly ScreenOption[]): LayoutBlock {
  const id = newBlockId();
  const source = sources[0] ?? "courses";
  const base: LayoutBlock = { id, type, visibility: "everyone", title: null };
  switch (type) {
    case "banner":
      return { ...base, image_url: "", heading: "", subheading: null, action: null };
    case "text":
      return { ...base, html: "" };
    case "image":
      return { ...base, image_url: "", aspect_ratio: null, action: null };
    case "video":
      return { ...base, url: "", poster_url: null };
    case "button":
      return { ...base, label: "", icon: null, style: "filled", action: { type: "screen", screen: "account" } };
    case "items":
      return {
        ...base,
        title: "",
        source,
        layout: "carousel",
        see_all: null,
        query: { category_id: null, featured: false, sort: "newest", limit: 10, ids: [] },
      };
    case "categories":
      // Listings and (28) events have no category lists.
      return { ...base, title: "", source: sources.find((s) => s !== "listings" && s !== "events") ?? source, style: "chips" };
    case "search":
      return { ...base, source, placeholder: "Search" };
    case "continue_learning":
      return { ...base, title: "Continue learning", visibility: "signed_in" };
    case "embed":
      return { ...base, url: "", height: null };
    case "spacer":
      return { ...base, size: "medium" };
    // 33 The new blocks start with empty texts to fill in, like the others; lists start with entries to fill.
    case "slider":
      return { ...base, auto_advance: true, slides: [emptySlide(), emptySlide()] };
    case "quick_links":
      return { ...base, style: "grid", links: quickLinksFor(screens) };
    case "testimonials":
      return { ...base, title: "", quotes: [emptyQuote()] };
    case "faq":
      return { ...base, title: "", questions: [{ question: "", answer: "" }] };
    case "countdown": {
      // A week from now, on the hour.
      const ends = new Date(Date.now() + 7 * 86_400_000);
      ends.setUTCMinutes(0, 0, 0);
      return { ...base, heading: "", subheading: null, ends_at: ends.toISOString().replace(/\.000Z$/, "Z"), ended_text: null, action: null };
    }
    case "contact":
      return { ...base, title: "", phone: null, whatsapp: null, email: null, website: null, address: null, latitude: null, longitude: null };
    case "hours":
      return {
        ...base,
        title: "",
        hours: (["mon", "tue", "wed", "thu", "fri"] as const).map((day) => ({ day, opens: "09:00", closes: "17:00" })),
        closed_dates: [],
        note: null,
      };
    case "social":
      return { ...base, profiles: [{ network: "instagram", url: "" }] };
    case "team":
      return { ...base, title: "", layout: "carousel", people: [emptyPerson()] };
    case "stats":
      return { ...base, stats: [emptyStat(), emptyStat(), emptyStat()] };
    case "notice":
      return { ...base, tone: "info", text: "", action: null };
    // 99.4
    case "cards":
      return { ...base, columns: 2, cards: [emptyCard(), emptyCard()] };
    case "gallery":
      return { ...base, columns: 3, images: [emptyImage()] };
    case "map":
      return { ...base, latitude: 0, longitude: 0, name: null, address: null };
    case "divider":
      return { ...base, style: "line" };
    case "form":
      return {
        ...base,
        title: "",
        fields: [
          { id: "name", kind: "text", label: "Name", required: true, options: null },
          { id: "email", kind: "email", label: "Email", required: true, options: null },
          { id: "message", kind: "long_text", label: "Message", required: false, options: null },
        ],
        submit_label: null,
        success_text: null,
        send_to: "email",
      };
  }
}

// 33 Empty entries the editor adds to a block's list.
export const emptySlide = (): Slide => ({ image_url: null, heading: "", subheading: null, action: null });
export const emptyQuote = (): Quote => ({ text: "", name: "", role: null, photo_url: null, rating: 5 });
export const emptyPerson = (): Person => ({ name: "", role: null, bio: null, photo_url: null, action: null });
export const emptyStat = (): Stat => ({ value: "", label: "" });
export const emptyCard = (): Card => ({ title: "", text: null, image_url: null, action: null });
export const emptyImage = (): GalleryImage => ({ image_url: "", caption: null });
/** 99.4 A new form field, with an ID the form doesn't have yet. */
export function emptyField(taken: readonly string[]): FormField {
  let n = taken.length + 1;
  while (taken.includes(`field-${n}`)) n += 1;
  return { id: `field-${n}`, kind: "text", label: "", required: false, options: null };
}

/** The icon a quick link to a screen starts with. */
export const SCREEN_ICONS: Partial<Record<ScreenName, string>> = {
  courses: "school",
  my_courses: "menu_book",
  search: "search",
  favorites: "favorite",
  messages: "chat",
  account: "person",
  settings: "settings",
  notifications: "notifications",
  cart: "shopping_cart",
  orders: "receipt_long",
  services: "calendar_month",
  appointments: "event_available",
  articles: "newspaper",
  bookmarks: "bookmark",
  classes: "fitness_center",
  memberships: "card_membership",
  events: "event",
  tickets: "confirmation_number",
  campaigns: "volunteer_activism",
  my_donations: "receipt_long",
  send_parcel: "local_shipping",
  shipments: "package_2",
  courier: "two_wheeler",
  club: "workspace_premium",
  teachers: "groups",
  school: "school",
};

/** Four quick links to the app's first screens, named as the editor names them. */
export function quickLinksFor(screens: readonly ScreenOption[]): QuickLink[] {
  return screens
    .filter((s) => !s.alias && s.value !== "settings")
    .slice(0, 4)
    .map((s) => ({ icon: SCREEN_ICONS[s.value] ?? "apps", label: s.label.slice(0, 24), action: { type: "screen", screen: s.value } }));
}

export function moveItem<T>(list: T[], from: number, to: number): T[] {
  if (from === to || from < 0 || from >= list.length || to < 0 || to >= list.length) return list;
  const out = [...list];
  const [moved] = out.splice(from, 1);
  out.splice(to, 0, moved!);
  return out;
}

/** 82.4 The entry with this ID moved `by` places (up is -1), in the list as it is now. */
export function moveById<T extends { id: string }>(list: T[], id: string, by: number): T[] {
  const at = list.findIndex((x) => x.id === id);
  return at < 0 ? list : moveItem(list, at, at + by);
}

/**
 * 82.4 A change a form made from `shown` (`next`), on `current`, the same
 * thing as the draft has it now: the fields the form changed take its values,
 * the others keep the draft's (a change made since stays).
 */
export function rebased<T extends object>(shown: T, next: T, current: T): T {
  if (shown === current) return next;
  const before = shown as Record<string, unknown>;
  const after = next as Record<string, unknown>;
  const out = { ...current } as Record<string, unknown>;
  for (const key of new Set([...Object.keys(before), ...Object.keys(after)])) {
    if (before[key] === after[key] && (key in before) === (key in after)) continue;
    if (key in after) out[key] = after[key];
    else delete out[key];
  }
  return out as T;
}

/** A copy of a page under a new address, with new block IDs. */
export function duplicatePage(page: LayoutPage, taken: string[], now: Date): LayoutPage {
  const slug = uniqueSlug(`${page.slug}-copy`, taken);
  return {
    ...structuredClone(page),
    slug,
    title: `${page.title} (copy)`.slice(0, 60),
    updated_at: now.toISOString(),
    blocks: page.blocks.map((b) => ({ ...structuredClone(b), id: newBlockId() })),
  };
}

/** Points tabs, buttons and banners that opened `from` to `to` (a renamed page address). */
export function renamePageLinks(layout: LayoutContent, from: string, to: string): LayoutContent {
  const fix = <A extends { type: string; page_slug?: string | null }>(action: A): A => (action.type === "page" && action.page_slug === from ? { ...action, page_slug: to } : action);
  return {
    ...layout,
    tabs: layout.tabs.map((t) => ({ ...t, target: fix(t.target) })),
    ...(layout.menu ? { menu: layout.menu.map((t) => ({ ...t, target: fix(t.target) })) } : {}),
    pages: layout.pages.map((p) => ({
      ...p,
      slug: p.slug === from ? to : p.slug,
      // 33 The actions of slides, quick links and people too.
      blocks: p.blocks.map((b) => mapBlockActions(b, fix)),
    })),
  };
}

/** What opens the page: tab labels, and blocks on other pages. */
export function pageLinks(layout: LayoutContent, slug: string): string[] {
  const opens = (a: { type: string; page_slug?: string | null } | null | undefined) => a?.type === "page" && a.page_slug === slug;
  const links = layout.tabs.filter((t) => opens(t.target)).map((t) => `the ${t.label || "untitled"} tab`);
  for (const entry of layout.menu ?? []) if (opens(entry.target)) links.push(`the ${entry.label || "untitled"} entry of the side menu`);
  for (const page of layout.pages) {
    if (page.slug === slug) continue;
    if (page.blocks.some((b) => blockActions(b).some(opens))) links.push(`a block on ${page.title || page.slug}`);
  }
  return links;
}
