import { mainScreenOfApp } from "../../../app/kinds";
import { assetUrl } from "../../../assets";
import { appUrl, encryptionKey } from "../../../env";
import { pickableContent, type Pickable } from "../../../hosted/pages/pickable";
import { appLanguageName } from "../../../i18n/language-names";
import { allowedSources } from "../../../pages/plan";
import { categorySourcesFor, itemSourcesFor, screenOptionsFor, type ScreenOption } from "../../../pages/sources";
import type { Action, ItemSource, LayoutContent, LayoutPage, WebPageLook } from "../../../pages/types";
import { studioStoriesFor } from "../../../stories/studio";
import { appWords, premiumAppWords } from "../../../studio/app-words";
import { designContext } from "../../../studio/design-language";
import { nameIn } from "../../../studio/layer-names";
import type { ProjectKind, SectionContext } from "../../../studio/sections";
import { field } from "../build";
import type { Content, Field, Option, Pick } from "../types";
import { controlsOf, inside, when, type Answers, type Control, type WordsPlace } from "./your-studio-controls";
import { draftOf, planOf, wrong, type Draft } from "./your-studio-draft";

/** 326 What the editor knows beside the element: the app's languages, lists, screens, pages and entries to choose from. */

export interface Kit {
  c: Content;
  draft: Draft;
  layout: LayoutContent;
  place: WordsPlace;
  /** Sizes, spacing and text on tablets only. */
  tablet: boolean;
  sources: readonly ItemSource[];
  source: ItemSource | null;
  categorySources: readonly ItemSource[];
  screens: readonly ScreenOption[];
  pages: readonly Option[];
  kind: ProjectKind;
  pickable: Pickable;
}

const kits = new WeakMap<Draft, Promise<Pickable>>();

async function choices(c: Content): Promise<Pickable> {
  const [content, stories] = await Promise.all([
    pickableContent(c.app, { store: c.store, key: encryptionKey(), assetUrl, platformUrl: appUrl() }, c.now).catch((): Pickable => ({ items: {}, categories: {} })),
    c.app.movedAt ? { storiesSaved: false } : studioStoriesFor(c.store, c.app, c.now).catch(() => ({ storiesSaved: false })),
  ]);
  return { ...content, ...stories };
}

/** A page's name as the editor's menus have it: in the person's language where the page has it, else as written. */
export function pageTitle(c: Content, page: LayoutPage, main: string): string {
  const own = c.lang !== main ? page.translations?.[c.lang]?.title : undefined;
  return own || nameIn(c.lang, page.title || page.slug, c.app.appName ?? "");
}

export async function kitOf(c: Content): Promise<Kit> {
  const draft = await draftOf(c);
  let read = kits.get(draft);
  if (!read) kits.set(draft, (read = choices(c)));
  const [pickable, plan] = await Promise.all([read, planOf(c)]);
  const sources = plan ? allowedSources(c.app, plan) : itemSourcesFor(c.app);
  const lang = draft.languages.includes(c.picked.lang ?? "") ? c.picked.lang! : draft.main;
  return {
    c,
    draft,
    layout: draft.layout,
    place: { lang, main: draft.main, languages: draft.languages },
    tablet: c.picked.device === "tablet",
    sources,
    source: sources[0] ?? null,
    categorySources: categorySourcesFor(c.app).filter((s) => sources.includes(s)),
    screens: screenOptionsFor(c.app),
    pages: draft.layout.pages.map((p) => ({ value: p.slug, label: pageTitle(c, p, draft.main) })),
    kind: { type: c.app.appType, vertical: c.app.vertical ?? null },
    pickable,
  };
}

/** The language whose texts are changed (the editor's switch in its bar). */
export async function languagePick(c: Content): Promise<Pick[]> {
  const { main, languages } = await draftOf(c);
  if (languages.length < 2) return [];
  return [{ name: "lang", label: c.t("studio.language"), options: languages.map((l) => ({ value: l, label: l === main ? c.t("studio.mainLanguage", { lang: appLanguageName(l, c.lang) }) : appLanguageName(l, c.lang) })), value: main }];
}

/** And the screen whose sizes are changed. */
export const devicePick = (c: Content): Pick => ({ name: "device", label: c.t("phoneStudio.device"), options: [{ value: "phone", label: c.t("phoneStudio.devicePhone") }, { value: "tablet", label: c.t("studio.tablet") }], value: "phone" });

/** What the editor makes a template, a section or a whole design with. */
export function sectionContext(k: Kit): SectionContext {
  const { c } = k;
  const brand = c.app.primaryColor;
  return {
    brand,
    source: k.source,
    kind: k.kind,
    main: mainScreenOfApp({ appType: k.kind.type, vertical: k.kind.vertical }),
    w: appWords(c.lang, c.app.appName ?? ""),
    app: c.app.appName ?? c.t("setup.yourApp"),
    lang: c.lang,
    picture: (file: string) => `${appUrl()}/design-pictures/${file}`,
    entries: k.source === "products" ? (k.pickable.items.products ?? []).slice(0, 3) : undefined,
  } as SectionContext;
}
/** The same with its words in the app's main language, for what goes on a page at once. */
export const designWords = (k: Kit): SectionContext => designContext(sectionContext(k), k.draft.main, k.c.app.appName ?? "");
export const premiumWords = (k: Kit) => premiumAppWords(k.draft.main, k.c.app.appName ?? "");

/** What a pasted element or a design has to fit. */
export const fitOf = (k: Kit, newId: () => string) => ({ sources: k.sources, categorySources: k.categorySources, pageSlugs: k.layout.pages.map((p) => p.slug), screens: k.screens.map((s) => s.value), newId });

// What a tap opens

/** The app's main screen, which a button with nothing chosen opens, by its tab's name. */
export function mainScreenLabel(k: Kit): string {
  const main = mainScreenOfApp({ appType: k.kind.type, vertical: k.kind.vertical });
  const tab = k.layout.tabs.find((x) => x.target.type === main.type && x.target.screen === main.screen && x.target.page_slug === main.page_slug);
  return tab ? k.c.k(tab.label) : opensName(k, main);
}

const entrySources = (k: Kit) => k.sources.filter((s) => s !== "courses" && s !== "posts");

/** The name of what an action opens: "Opens: Cart". */
export function opensName(k: Kit, action: Action | null | undefined): string {
  const { c } = k;
  const name = (options: readonly Option[], value: string | null | undefined) => options.find((o) => o.value === value)?.label ?? value ?? "";
  if (!action) return c.t("studio.opensNothing");
  switch (action.type) {
    case "page":
      return name(k.pages, action.page_slug);
    case "screen":
      if (action.flow === "bouquet") return c.t("studio.tapBouquet");
      if (action.category_id) return k.pickable.categories.products?.find((x) => x.id === action.category_id)?.name ?? c.t("studio.tapCategory");
      return c.k(k.screens.find((s) => s.value === action.screen && !s.alias)?.label ?? k.screens.find((s) => s.value === action.screen)?.label ?? action.screen ?? "");
    case "url":
      return action.url ?? "";
    case "course":
      return k.pickable.items.courses?.find((x) => x.id === String(action.course_id))?.title ?? c.t("studio.tapCourse");
    case "item":
      return k.pickable.items[action.item!.source]?.find((x) => x.id === action.item!.id)?.title ?? action.item?.id ?? "";
    case "sign_out":
      return c.t("studio.tapSignOut");
  }
}

type WithAction<K extends string> = { [P in K]?: Action | null };

/**
 * What a tap opens: one of the app's screens or pages, a web address (and
 * how the page shows in the app), an entry, a category, a course, or Sign
 * out. `needed`: it always opens something (a tab).
 */
export function tapControl<K extends string, T extends WithAction<K>>(k: Kit, key: K, label: string, { needed, nothing, more = {} }: { needed?: boolean; nothing?: string; more?: Partial<Field> } = {}): Control<T> {
  const { c, pickable } = k;
  const sources = entrySources(k);
  const categories = k.sources.includes("products") ? (pickable.categories.products ?? []) : [];
  const courses = pickable.items.courses ?? [];
  const at = (name: string) => `${key}.${name}`;
  const read = (t: T): Action | null => (t[key] as Action | null | undefined) ?? null;
  const web = inside<Action, "web">("web", [
    controlsOf<WebPageLook>(c, k.place).flag("hide_header", c.t("studio.webHideHeader")),
    controlsOf<WebPageLook>(c, k.place).flag("hide_footer", c.t("studio.webHideFooter")),
    controlsOf<WebPageLook>(c, k.place).flag("links_inside", c.t("studio.webLinksInside")),
    controlsOf<WebPageLook>(c, k.place).plain("hide", c.t("studio.webHideMore"), { max: 300 }),
  ]);
  const kindOf = (a: Action | null): string => {
    if (!a) return "";
    if (a.type === "screen") return a.flow === "bouquet" ? "flow:bouquet" : a.screen === "search" && a.category_id ? "category" : `screen:${a.screen ?? ""}`;
    if (a.type === "page") return `page:${a.page_slug ?? ""}`;
    if (a.type === "item") return `item:${a.item?.source ?? ""}`;
    return a.type;
  };
  const kinds = (a: Action | null): Option[] => {
    const opens = (target: string) => c.t("studio.opens", { target });
    const now = kindOf(a);
    const list: Option[] = [
      ...(needed ? [] : [{ value: "", label: opens(nothing ?? c.t("studio.opensNothing")) }]),
      ...k.screens.filter((s) => !s.alias || now === `screen:${s.value}`).map((s) => ({ value: `screen:${s.value}`, label: opens(c.k(s.label)) })),
      ...((pickable.commerce !== undefined && k.screens.some((s) => s.value === "search")) || now === "flow:bouquet" ? [{ value: "flow:bouquet", label: opens(c.t("studio.tapBouquet")) }] : []),
      ...k.pages.map((p) => ({ value: `page:${p.value}`, label: opens(p.label) })),
      { value: "url", label: opens(c.t("studio.tapLink")) },
      ...(categories.length || now === "category" ? [{ value: "category", label: opens(c.t("studio.tapCategory")) }] : []),
      ...sources.map((s) => ({ value: `item:${s}`, label: opens(s === "products" ? c.t("studio.tapProduct") : c.tk(`studio.el_items_${s}`)) })),
      ...(courses.length || now === "course" ? [{ value: "course", label: opens(c.t("studio.tapCourse")) }] : []),
      { value: "sign_out", label: c.t("studio.tapSignOut") },
    ];
    return now && !list.some((o) => o.value === now) ? [{ value: now, label: opens(opensName(k, a)) }, ...list] : list;
  };
  /** The choices, with the one saved when it is gone from the list. */
  const withSaved = (options: Option[], saved: string | null | undefined, name: (id: string) => string = (id) => id): Option[] => (saved && !options.some((o) => o.value === saved) ? [{ value: saved, label: name(saved) }, ...options] : options);
  const entry = (s: ItemSource, a: Action | null): Field => {
    const entries = (pickable.items[s] ?? []).map((e) => ({ value: e.id, label: e.title }));
    const on = { when: { field: key, is: [`item:${s}`] } };
    const saved = a?.item?.source === s ? a.item.id : null;
    return entries.length ? field.select(at(s), c.t(s === "products" ? "studio.tapProduct" : "studio.tapItem"), withSaved(entries, saved, (id) => c.t("studio.productNotListed", { id })), { ...on, ...(s === "products" ? { hint: c.t("studio.productLinkHint") } : {}) }) : field.text(at(s), c.t("studio.entryId"), on);
  };
  const urlOnly = <X>(x: Control<X>) => when<X>(key, ["url"], [x])[0]!;
  return {
    fields: (t) => {
      const a = read(t);
      return [
        field.select(key, label, kinds(a), { ...more, ...(nothing && !a ? { hint: c.t("studio.mainScreenHint") } : pickable.commerce && !pickable.commerce.bouquet && kindOf(a) === "flow:bouquet" ? { hint: c.t("studio.bouquetNotSet") } : {}) }),
        field.url(at("url"), c.t("studio.tapLink"), { when: { field: key, is: ["url"] } }),
        field.switch(at("browser"), c.t("studio.inBrowser"), { when: { field: key, is: ["url"] } }),
        field.info(at("about"), c.t("studio.webHint"), { when: { field: key, is: ["url"] } }),
        ...urlOnly(web).fields(a ?? { type: "url" }).map((f) => ({ ...f, name: at(f.name), when: { field: key, is: ["url"] } })),
        ...sources.map((s) => entry(s, a)),
        ...(a?.type === "item" && a.item && !(sources as readonly ItemSource[]).includes(a.item.source) ? [entry(a.item.source, a)] : []),
        field.select(at("category"), c.t("studio.tapCategory"), withSaved(categories.map((x) => ({ value: x.id, label: x.name })), a?.category_id), { when: { field: key, is: ["category"] } }),
        ...(courses.length || a?.type === "course" ? [field.select(at("course"), c.t("studio.tapCourse"), withSaved(courses.map((x) => ({ value: x.id, label: x.title })), a?.course_id ? String(a.course_id) : null), { when: { field: key, is: ["course"] } })] : []),
      ];
    },
    values: (t) => {
      const a = read(t);
      const look = web.values!(a ?? { type: "url" });
      return {
        [key]: kindOf(a),
        [at("url")]: a?.type === "url" ? (a.url ?? "") : "",
        [at("browser")]: a?.open_in === "browser" ? "on" : "",
        ...Object.fromEntries(Object.entries(look).map(([name, value]) => [at(name), value])),
        ...Object.fromEntries(sources.map((s) => [at(s), a?.item?.source === s ? a.item.id : ""])),
        ...(a?.type === "item" && a.item ? { [at(a.item.source)]: a.item.id } : {}),
        [at("category")]: a?.category_id ?? "",
        [at("course")]: a?.course_id ? String(a.course_id) : "",
      };
    },
    apply: async (t, v) => {
      const before = read(t);
      const next = await actionFrom(v.text(key), v.under(key), before);
      if (JSON.stringify(next) === JSON.stringify(before)) return t;
      return { ...t, [key]: next ?? undefined };
    },
  };

  async function actionFrom(kind: string, v: Answers, before: Action | null): Promise<Action | null> {
    // Nothing of it was changed: kept as it was, what this form has no field for too.
    if (kind === "flow:bouquet") return { type: "screen", screen: "search", flow: "bouquet" };
    if (kind.startsWith("screen:")) return before?.type === "screen" && kindOf(before) === kind ? before : { type: "screen", screen: kind.slice(7) as Action["screen"] };
    if (kind.startsWith("page:")) return before?.type === "page" && kindOf(before) === kind ? before : { type: "page", page_slug: kind.slice(5) };
    if (kind === "sign_out") return { type: "sign_out" };
    if (kind === "url") {
      const url = v.text("url");
      if (!url) throw wrong(v.name("url"), c.t("phoneStudio.needsAddress"));
      const browser = v.on("browser");
      const was: Action = before?.type === "url" ? before : { type: "url" };
      const { web: _web, ...rest } = browser ? was : await web.apply!(was, v);
      return { ...rest, type: "url", url, open_in: browser ? "browser" : "in_app", ...(!browser && _web ? { web: _web } : {}) };
    }
    if (kind === "category") {
      if (!v.text("category")) throw wrong(v.name("category"), c.t("phoneStudio.choose"));
      return before?.category_id === v.text("category") ? before : { type: "screen", screen: "search", category_id: v.text("category") };
    }
    if (kind === "course") {
      if (!v.text("course")) throw wrong(v.name("course"), c.t("phoneStudio.choose"));
      return { type: "course", course_id: Number(v.text("course")) };
    }
    if (kind.startsWith("item:")) {
      const source = kind.slice(5) as ItemSource;
      // A product not chosen yet opens the shop, as in the editor.
      return { type: "item", item: { source, id: v.text(source) } };
    }
    if (needed) throw wrong(v.name("").slice(0, -1), c.t("phoneStudio.choose"));
    return null;
  }
}

