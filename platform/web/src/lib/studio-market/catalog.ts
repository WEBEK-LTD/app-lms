import type { App, MarketDiscount, MarketTemplate, MarketTemplateCover, MarketTemplateVersion, TemplateApplication, TemplateDesigner, TemplateLicence } from "../data/types";
import type { DataStore } from "../data/store";
import type { LanguageCode, LayoutTab, StudioPage, TabBarStyle } from "../pages/types";
import type { StudioLook } from "@/components/studio/view";
import { quickAddOn } from "@/components/studio/quick-add";
import { kindById } from "../app/kinds";
import { demoKind } from "../demo/constants";
import { innerScreenName } from "../pages/inner-screens";
import { APP_WORDS } from "../studio/app-words";
import type { DesignFile } from "../studio/design-file";
import { onlyNight, pageColoursOf } from "../studio/page-colours";
import { plainScreen, shopScreen, type PlainScreen } from "../studio/plain-screens";
import { screenDrawing, type ScreenDrawing } from "../studio/screen-drawing";
import type { StudioScreens } from "../studio/screens";
import { designerInitials, designerTint } from "./designers";
import { pageOpen, ratingStats, type RatingStats } from "./designer-page";
import { designerPhotoUrl } from "./house-photo";
import { getsUpdates, mayMove, nextMoveAt } from "./apply";
import { templateText } from "./templates";
import { offeredPlans, type PriceTag } from "./plans";
import { marketPrice } from "./discounts";
import { getBlobStore, type BlobStore } from "../blobs";
import { houseAppName, houseContent, houseTemplateOf, houseTemplatesReady, houseVersions } from "./house";

/**
 * 106 What the market's pages show: the templates' cards (their cover page
 * drawn as the app draws it), the designers, a buyer's licences and a
 * designer's own templates. Buyers see only what the designs show and the
 * designers' public profiles; designers see only the app kind of a buyer's
 * app (never who bought it).
 */

const DAY = 24 * 60 * 60 * 1000;

export interface DesignerChip {
  id: string;
  name: string;
  slug: string;
  initials: string;
  bg: string;
  fg: string;
  country: string;
  /** 106.14 Their photo once the team approved it, else null (their initials show); 218 Yallapp's own, its logo when none was uploaded. */
  photoUrl: string | null;
  /** 106.14 Their public page /designers/<slug> is open (not locked by the team). */
  page: boolean;
}

export function designerChip(d: TemplateDesigner): DesignerChip {
  const tint = designerTint(d.slug);
  return { id: d.id, name: d.name, slug: d.slug, initials: designerInitials(d.name), bg: tint.bg, fg: tint.fg, country: d.country, photoUrl: designerPhotoUrl(d), page: pageOpen(d) };
}

/** 295.9 What a phone shows of the app's screen a page is drawn around: the canvas's drawing of it (lib/studio/screen-drawing.ts), else what it lists; `names`: the page's name in each language, for a screen that says it. */
export interface PhoneScreen {
  drawing?: ScreenDrawing;
  plain?: PlainScreen;
  names?: Partial<Record<string, string>>;
}

export interface CoverView {
  page: StudioPage;
  look: StudioLook;
  lang: LanguageCode;
  defaultLang: LanguageCode;
  /** 295.9 Whose content its lists show, one of its page's (phones.ts): a demo's (house.ts `houseContent`), or the shared samples. */
  content: string;
  screen?: PhoneScreen;
  /** 193 Add to cart under each product, as in the app. */
  quickAdd?: true;
}

/** 295.9 The shared samples' name among the contents (shared-samples.ts): a designer's template. */
export const SHARED_CONTENT = "samples";

/**
 * 295.7 What the app is called in a template's phones, where a page's bar writes no title of its own: one of Yallapp's
 * own, the app its design is made for ("Raya Auto", not "Raya Auto · The bold day"), as an app made from it is called
 * by its own name; a designer's, the template's title.
 */
export function phoneName(template: Pick<MarketTemplate, "id" | "texts" | "slug">, lang: string): string {
  const own = houseTemplateOf(template.id);
  return own ? houseAppName(own) : templateText(template, lang).title;
}

/**
 * 295.7 A page's name on its template's page, in the reader's language: its own in it, else Studio's for the two kinds
 * of page a design names in its main language alone, the home and a page around a screen whose top is its own ("A car's
 * page"), while nobody renamed them.
 */
export function pageName(page: DesignFile["pages"][number], lang: string): string {
  const own = page.translations?.[lang as LanguageCode]?.title as string | undefined;
  if (own || (lang !== "ar" && lang !== "tr")) return own || page.title;
  const screen = page.studio.screen;
  if (screen && page.title === innerScreenName(screen)) return innerScreenName(screen, lang)!;
  return page.slug === "home" && page.title === APP_WORDS.en.tabHome ? APP_WORDS[lang].tabHome : page.title;
}

/** 295.9 What the app's screen under a page's elements shows in a phone; none under a product page made of its elements, all there is of it. */
export function phoneScreen(page: StudioPage, engine: string, screens: StudioScreens | null | undefined, nameIn?: (lang: string) => string, languages: readonly string[] = []): PhoneScreen | undefined {
  if (!page.screen || (page.screen === "product" && page.body.children?.length)) return undefined;
  const drawing = screenDrawing(page.screen, engine, screens);
  if (drawing) return { drawing };
  const plain = shopScreen(page.screen, engine, screens) ?? plainScreen(page.screen, engine);
  return { plain, ...(plain.look === "own" && nameIn ? { names: Object.fromEntries(languages.map((l) => [l, nameIn(l)])) } : {}) };
}

type PhoneTemplate = Pick<MarketTemplate, "id" | "slug" | "texts" | "kinds">;
type PhoneVersion = Pick<MarketTemplateVersion, "cover" | "languages">;

/** 295.9 What runs the apps a template is for: its lists' content and its screens' drawings follow it. */
function engineOf(template: PhoneTemplate): string {
  const own = houseTemplateOf(template.id);
  return own ? demoKind(own.demo).engine : (kindById(template.kinds[0] ?? "")?.engine ?? "store");
}

/** A page of a version as a phone draws it, in the reader's language when the template has it. */
function viewOf(template: PhoneTemplate, cover: MarketTemplateCover, languages: readonly string[], lang: string): Omit<CoverView, "screen"> {
  const tabs = (cover.tabs ?? []) as LayoutTab[];
  const own = houseTemplateOf(template.id);
  // 295.9 What the cover doesn't carry of one of Yallapp's designs: its page colours, and Add to cart under its products.
  const design = own ? houseVersions().find((v) => v.templateId === template.id) : undefined;
  const pageColours = pageColoursOf(design?.appearance ?? {});
  return {
    page: cover.page as StudioPage,
    lang: (languages.includes(lang) ? lang : cover.lang) as LanguageCode,
    defaultLang: cover.lang as LanguageCode,
    look: {
      name: phoneName(template, lang),
      logoUrl: null,
      brand: cover.brand,
      font: cover.font,
      tabs,
      activeTab: tabs[0]?.id ?? null,
      ...(cover.tabBar ? { tabBar: cover.tabBar as TabBarStyle } : {}),
      accent: cover.accent,
      ...(Object.keys(pageColours).length ? { pageColours } : {}),
      ...(onlyNight(design?.appearance ?? {}) ? { nightOnly: true } : {}),
    },
    content: own ? houseContent(own) : SHARED_CONTENT,
    ...(design && quickAddOn(engineOf(template), design.file.look?.screens?.checkout) ? { quickAdd: true as const } : {}),
  };
}

/**
 * 295.11 A page as a card's phone draws it, by day and in one language: without its texts in the others, its night
 * colours and what the editor calls its elements. A list of the market sends one for every template it shows.
 */
function cardPage(page: StudioPage, lang: string): StudioPage {
  const cut = (value: unknown, element = false): unknown => {
    if (Array.isArray(value)) return value.map((v) => cut(v, element));
    if (!value || typeof value !== "object") return value;
    return Object.fromEntries(
      Object.entries(value).flatMap(([key, v]) => {
        if (key.startsWith("dark_") || (element && key === "name")) return [];
        if (key !== "translations") return [[key, cut(v, key === "body" || key === "children")]];
        const own = (v as Record<string, unknown> | null)?.[lang];
        return own ? [[key, { [lang]: own }]] : [];
      }),
    );
  };
  return cut(page) as StudioPage;
}

/** A version's cover, its home, as a card's phone draws it: by day, in the reader's language. */
export function coverView(template: PhoneTemplate, version: PhoneVersion, lang: string): CoverView | null {
  const { cover, languages } = version;
  if (!cover || !cover.page) return null;
  const view = viewOf(template, cover, languages, lang);
  const screen = phoneScreen(view.page, engineOf(template), null);
  return { ...view, page: cardPage(view.page, view.lang), ...(screen ? { screen } : {}) };
}

export interface PageView {
  slug: string;
  title: string;
  view: CoverView;
}

/** 295.9 Every page of a version's design as its phones draw it: its template's page, its demo, the team's review. */
export function pageViews(template: PhoneTemplate, version: PhoneVersion, file: DesignFile, lang: string): PageView[] {
  const engine = engineOf(template);
  const look = file.look;
  const cover: MarketTemplateCover = version.cover ?? { page: null, lang: file.languages.default, font: look?.font ?? "Cairo", brand: look?.primary_color ?? "#0E0D24", accent: look?.secondary_color ?? null, tabs: look?.tabs ?? [] };
  const quickAdd = quickAddOn(engine, look?.screens?.checkout);
  return file.pages.map((p) => {
    const view = viewOf(template, { ...cover, page: p.studio }, version.languages, lang);
    const tab = view.look.tabs.find((t) => t.target.type === "page" && t.target.page_slug === p.slug);
    const screen = phoneScreen(p.studio, engine, look?.screens, (l) => pageName(p, l), version.languages);
    return { slug: p.slug, title: pageName(p, lang), view: { ...view, look: { ...view.look, activeTab: tab?.id ?? null }, ...(screen ? { screen } : {}), ...(quickAdd ? { quickAdd: true as const } : {}) } };
  });
}

export interface TemplateCard {
  id: string;
  slug: string;
  title: string;
  short: string;
  kinds: { id: string; name: string; icon: string }[];
  /** Free (no plan to buy), as its price tag says. */
  free: boolean;
  /** 106.2 "Free", "From $X/mo" (the lowest per month) or "$X once" (lifetime only); 106.12 at the automatic discounts' prices. */
  price: PriceTag;
  /** 106.12 The price before the discounts, struck through (per month, or once); null when nothing lowers it. */
  wasCents: number | null;
  /** 106.12 When the flash sale that gives one of its plans its price now ends (ISO), for the countdown and the flash strip; null without one. */
  flashEndsAt: string | null;
  designer: DesignerChip;
  cover: CoverView | null;
  /** Apps that took it, and in the last 30 days. */
  applies: number;
  recent: number;
  publishedAt: string | null;
  updatedAt: string;
  /** 299.11 When it came to the market: published, or for Yallapp's own, which nobody reviews or publishes, added. */
  since: string;
  /** 299.11 One of the few newest (`newestTemplates`): it wears the "New" mark. */
  isNew: boolean;
  tags: string[];
  /** 106.14 Its buyers' visible ratings: the average (one decimal) and how many. */
  rating: RatingStats;
}

function kindsOf(template: Pick<MarketTemplate, "kinds">): TemplateCard["kinds"] {
  return template.kinds.flatMap((id) => {
    const kind = kindById(id);
    return kind ? [{ id: kind.id, name: kind.name, icon: kind.icon }] : [];
  });
}

/** 299.11 "New" is for the templates of the last days, and only while they are a handful. */
export const NEW_DAYS = 30;
export const NEW_MOST = 6;

/** 299.11 When a template came to the market (`TemplateCard.since`). */
export function marketSince(template: Pick<MarketTemplate, "publishedAt" | "createdAt">): Date {
  return template.publishedAt ?? template.createdAt;
}

/**
 * 299.11 The ids of the templates that are new: at most six, of the last 30 days. Those that came together are new
 * together or not at all, so a whole shelf filled at once has no new ones.
 */
export function newestTemplates(templates: readonly Pick<MarketTemplate, "id" | "publishedAt" | "createdAt">[], now: Date): Set<string> {
  const seventh = templates.map((t) => marketSince(t).getTime()).sort((a, b) => b - a)[NEW_MOST] ?? 0;
  const after = Math.max(seventh, now.getTime() - NEW_DAYS * DAY);
  return new Set(templates.filter((t) => marketSince(t).getTime() > after).map((t) => t.id));
}

/** A template's card; `discounts`: its automatic discounts (106.12), for the prices now; `isNew`: 299.11 one of the market's newest. */
export function templateCard(
  template: MarketTemplate,
  designer: TemplateDesigner,
  version: MarketTemplateVersion | null,
  lang: string,
  counts: { all: number; recent: number },
  now: Date,
  discounts: readonly MarketDiscount[] = [],
  rating: RatingStats = { average: null, count: 0 },
  isNew = false,
): TemplateCard {
  const text = templateText(template, lang);
  const { tag: price, wasCents, flashEndsAt } = marketPrice(template, discounts, now);
  return {
    id: template.id,
    slug: template.slug,
    title: text.title,
    short: text.short,
    kinds: kindsOf(template),
    free: price.kind === "free",
    price,
    wasCents,
    flashEndsAt: flashEndsAt?.toISOString() ?? null,
    designer: designerChip(designer),
    cover: version ? coverView(template, version, lang) : null,
    applies: counts.all,
    recent: counts.recent,
    publishedAt: template.publishedAt?.toISOString() ?? null,
    updatedAt: template.updatedAt.toISOString(),
    since: marketSince(template).toISOString(),
    isNew,
    tags: template.tags,
    rating,
  };
}

export interface DesignerCard extends DesignerChip {
  templates: number;
  applies: number;
  covers: CoverView[];
}

export interface MarketCatalog {
  cards: TemplateCard[];
  designers: DesignerCard[];
}

/**
 * Every published template's card, with its designer, its cover and how
 * many apps took it. 190 Yallapp's own Studio demos among them, free, as
 * this code makes them (lib/studio-market/house.ts; `blobs` keeps their
 * designs).
 */
export async function marketCatalog(store: DataStore, lang: string, now: Date, blobs: BlobStore = getBlobStore()): Promise<MarketCatalog> {
  await houseTemplatesReady(store, blobs, now);
  const templates = (await store.listMarketTemplates({ statuses: ["published"] })).filter((t) => t.currentVersionId);
  const [designers, versions, all, recent, discounts, ratings] = await Promise.all([
    store.listTemplateDesigners([...new Set(templates.map((t) => t.designerId))]),
    store.listMarketTemplateVersions(templates.map((t) => t.currentVersionId!)),
    store.countTemplateLicences(),
    store.countTemplateLicences(new Date(now.getTime() - 30 * DAY)),
    // 106.12 The price drops and flash sales not ended yet.
    automaticDiscounts(store, templates.map((t) => t.id), now),
    // 106.14 The buyers' ratings on each card.
    store.marketRatingSummaries(templates.map((t) => t.id)),
  ]);
  const designerOf = new Map(designers.filter((d) => d.status === "active").map((d) => [d.id, d]));
  const versionOf = new Map(versions.map((v) => [v.id, v]));
  const fresh = newestTemplates(templates.filter((t) => designerOf.has(t.designerId)), now);
  const cards = templates.flatMap((t) => {
    const designer = designerOf.get(t.designerId);
    return designer ? [templateCard(t, designer, versionOf.get(t.currentVersionId!) ?? null, lang, { all: all[t.id] ?? 0, recent: recent[t.id] ?? 0 }, now, discounts.get(t.id) ?? [], ratingStats(ratings, [t.id]), fresh.has(t.id))] : [];
  });
  const byDesigner = new Map<string, TemplateCard[]>();
  for (const card of cards) byDesigner.set(card.designer.id, [...(byDesigner.get(card.designer.id) ?? []), card]);
  const designerCards: DesignerCard[] = [...byDesigner.entries()]
    .map(([id, own]) => ({
      ...designerChip(designerOf.get(id)!),
      templates: own.length,
      applies: own.reduce((n, c) => n + c.applies, 0),
      covers: own.flatMap((c) => (c.cover ? [c.cover] : [])).slice(0, 3),
    }))
    .sort((a, b) => b.applies - a.applies || b.templates - a.templates || a.name.localeCompare(b.name));
  return { cards, designers: designerCards };
}

/** 106.12 The templates' price drops and flash sales not ended at `now`, by template. */
export async function automaticDiscounts(store: DataStore, templateIds: readonly string[], now: Date): Promise<Map<string, MarketDiscount[]>> {
  const out = new Map<string, MarketDiscount[]>();
  if (!templateIds.length) return out;
  for (const d of await store.listMarketDiscounts({ templateIds, kinds: ["drop", "flash"], notEndedAt: now })) out.set(d.templateId, [...(out.get(d.templateId) ?? []), d]);
  return out;
}

/** 106.12 The market's flash strip: the templates on a flash sale now (one gives a plan its price), the soonest to end first. */
export function flashStrip(cards: readonly TemplateCard[], now: Date): TemplateCard[] {
  return cards
    .filter((c) => c.flashEndsAt && Date.parse(c.flashEndsAt) > now.getTime())
    .sort((a, b) => Date.parse(a.flashEndsAt!) - Date.parse(b.flashEndsAt!) || a.title.localeCompare(b.title));
}

export type MarketSort = "popular" | "newest" | "name";
export type MarketPrice = "all" | "free" | "paid";

export interface MarketQuery {
  q: string;
  kind: string | null;
  price: MarketPrice;
  sort: MarketSort;
}

export function readMarketQuery(params: Record<string, string | string[] | undefined>): MarketQuery {
  const one = (key: string) => (typeof params[key] === "string" ? (params[key] as string) : "");
  const sort = one("sort");
  const price = one("price");
  return {
    q: one("q").trim().slice(0, 80),
    kind: kindById(one("kind")) ? one("kind") : null,
    price: price === "free" || price === "paid" ? price : "all",
    sort: sort === "newest" || sort === "name" ? sort : "popular",
  };
}

/** The cards a search, a kind, a price and an order leave. */
export function filterCards(cards: readonly TemplateCard[], query: MarketQuery): TemplateCard[] {
  const q = query.q.toLowerCase();
  const shown = cards.filter(
    (c) =>
      (!query.kind || c.kinds.some((k) => k.id === query.kind)) &&
      (query.price === "all" || (query.price === "free") === c.free) &&
      (!q || [c.title, c.short, c.designer.name, ...c.tags, ...c.kinds.map((k) => k.name)].some((text) => text.toLowerCase().includes(q))),
  );
  const newest = (c: TemplateCard) => Date.parse(c.since);
  return shown.sort((a, b) => (query.sort === "newest" ? newest(b) - newest(a) : query.sort === "name" ? a.title.localeCompare(b.title) : b.applies - a.applies || newest(b) - newest(a)));
}

/** 299.11 Why a template is the featured one: applied the most in the last 30 days; nobody applied any then, on the most apps; on none, one of the newest. */
export type FeaturedReason = "recent" | "applies" | "newest";

export function featuredTemplate(cards: readonly TemplateCard[]): { card: TemplateCard; why: FeaturedReason } | null {
  const [card] = [...cards].sort((a, b) => b.recent - a.recent || b.applies - a.applies || Date.parse(b.since) - Date.parse(a.since));
  return card ? { card, why: card.recent ? "recent" : card.applies ? "applies" : "newest" } : null;
}

// ——— A buyer's templates ———

export type LicenceState = "active" | "ending" | "not_applied" | "replaced" | "ended";

/** 106.2 A plan ending within these days shows as ending soon (the first reminder goes out then too). */
export const ENDING_SOON_DAYS = 14;

export interface LicenceRow {
  licence: TemplateLicence;
  template: MarketTemplate;
  card: TemplateCard;
  application: TemplateApplication | null;
  app: App | null;
  state: LicenceState;
  /** The application this licence's last one replaced it on, or when it was replaced (Replaced by …). */
  replacedBy: { title: string; at: Date } | null;
  update: boolean;
  mayMove: boolean;
  nextMove: Date | null;
  /** 106.2 A plan for a time (not free, not lifetime): it can be renewed, or bought again once ended. */
  renewable: boolean;
}

/** The buyer's licences with their templates and the app each one is on. */
export async function buyerLicences(store: DataStore, clientId: string, apps: readonly App[], lang: string, now: Date): Promise<LicenceRow[]> {
  const licences = await store.listTemplateLicences({ clientId });
  if (!licences.length) return [];
  const templates = await store.listMarketTemplates({ ids: [...new Set(licences.map((l) => l.templateId))] });
  const templateOf = new Map(templates.map((t) => [t.id, t]));
  const [designers, versions] = await Promise.all([
    store.listTemplateDesigners([...new Set(templates.map((t) => t.designerId))]),
    store.listMarketTemplateVersions([...new Set(licences.map((l) => l.versionId).filter((v): v is string => Boolean(v)))]),
  ]);
  const designerOf = new Map(designers.map((d) => [d.id, d]));
  const versionOf = new Map(versions.map((v) => [v.id, v]));
  const rows: LicenceRow[] = [];
  for (const licence of licences) {
    const template = templateOf.get(licence.templateId);
    const designer = template ? designerOf.get(template.designerId) : undefined;
    if (!template || !designer) continue;
    const applications = await store.listTemplateApplications({ licenceId: licence.id });
    const open = applications.find((a) => !a.endedAt) ?? null;
    const app = licence.appId ? (apps.find((a) => a.id === licence.appId) ?? null) : null;
    const last = applications[0] ?? null;
    let replacedBy: LicenceRow["replacedBy"] = null;
    if (!open && last?.endReason === "replaced" && last.endedAt) {
      const next = (await store.listTemplateApplications({ appId: last.appId })).find((a) => a.replacedId === last.id);
      const nextTemplate = next ? (templateOf.get(next.templateId) ?? (await store.getMarketTemplate(next.templateId))) : null;
      replacedBy = { title: nextTemplate ? templateText(nextTemplate, lang).title : "", at: last.endedAt };
    }
    const ending = licence.endsAt !== null && licence.endsAt.getTime() - now.getTime() <= ENDING_SOON_DAYS * DAY;
    const state: LicenceState = licence.status === "ended" ? "ended" : open && app ? (ending ? "ending" : "active") : replacedBy ? "replaced" : "not_applied";
    rows.push({
      licence,
      template,
      card: templateCard(template, designer, versionOf.get(licence.versionId ?? "") ?? null, lang, { all: 0, recent: 0 }, now),
      application: open,
      app: open ? app : null,
      state,
      replacedBy,
      update: Boolean(open && template.currentVersionId && template.currentVersionId !== open.versionId && getsUpdates(licence, now)),
      mayMove: mayMove(licence, now),
      nextMove: nextMoveAt(licence),
      renewable: licence.plan !== "free" && licence.plan !== "life" && offeredPlans(template).length > 0 && template.status === "published",
    });
  }
  return rows;
}

// ——— A designer's templates ———

export interface SellerRow {
  template: MarketTemplate;
  title: string;
  kinds: TemplateCard["kinds"];
  cover: CoverView | null;
  applies: number;
}

export async function sellerTemplates(store: DataStore, designer: TemplateDesigner, lang: string): Promise<SellerRow[]> {
  const templates = await store.listMarketTemplates({ designerId: designer.id });
  const versionIds = templates.map((t) => t.currentVersionId ?? t.reviewVersionId).filter((v): v is string => Boolean(v));
  const [versions, counts] = await Promise.all([store.listMarketTemplateVersions(versionIds), store.countTemplateLicences()]);
  const versionOf = new Map(versions.map((v) => [v.id, v]));
  return templates.map((template) => {
    const text = templateText(template, lang);
    const version = versionOf.get(template.currentVersionId ?? template.reviewVersionId ?? "");
    return { template, title: text.title, kinds: kindsOf(template), cover: version ? coverView(template, version, lang) : null, applies: counts[template.id] ?? 0 };
  });
}
