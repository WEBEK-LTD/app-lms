import { applyDesignLookAction, saveSystemLookAction } from "@/app/actions/studio-screens";
import { appLanguageName } from "../../../i18n/language-names";
import { pageScreenOptionsFor } from "../../../pages/sources";
import { iconLabel } from "../../../pages/icon-labels";
import { moreLabel } from "../../../pages/tab-bar";
import { uniqueSlug } from "../../../pages/model";
import * as P from "../../../pages/types";
import type { Action as Tap, Appearance, LayoutContent, LayoutPage, LayoutTab, StudioFont, StudioHeader, StudioPage, StudioTextStyle, TabBarStyle } from "../../../pages/types";
import { forPaste } from "../../../studio/clipboard";
import { formatList } from "@/i18n/format";
import { newNodeId } from "../../../studio/elements";
import { PAGE_COLOUR_KEYS, pageColoursOf, withPageColour, APP_PAGE } from "../../../studio/page-colours";
import { PAGE_TEMPLATES } from "../../../studio/page-templates";
import { atPageLimit, PAGE_TITLE_MAX, renamedPage } from "../../../studio/page-titles";
import { SYSTEM_LOOKS } from "../../../studio/premium-chrome";
import { TEMPLATES, templatesFor } from "../../../studio/sections";
import { draftScreensOf, studioScreensOn } from "../../../studio/screens";
import { applyTextStyle, DEFAULT_TEXT_STYLES, textStylesOf, textStyleUse } from "../../../studio/text-styles";
import { studioPageOpeners } from "../../../studio/tree";
import { newBlockId } from "../../../pages/defaults";
import { field } from "../build";
import type { Action, Collection, Content, Option } from "../types";
import { blocksParent } from "./your-studio-blocks";
import { Answers, applied, controlsOf, formOf, put, shownUrl, titled, when, type Control } from "./your-studio-controls";
import { changes, doing, draftActs, draftOf, draftState, draftTools, gone, looksOf, moves, onPage, pageOf, Refused, removes, savesDraft, studioOnly, toWrite, wrong, type Ask } from "./your-studio-draft";
import { fontControls, fontFixed } from "./your-studio-element";
import { designWords, fitOf, kitOf, languagePick, opensName, pageTitle, tapControl, type Kit } from "./your-studio-kit";
import { designFile } from "./your-studio-export";
import { countOf, pictureOf, summaryOf } from "./your-studio-names";

/** 326 A Studio project's pages, its bottom tabs and the look of the whole project, as the editor sets them. */

// A page's templates: the project type's and the general ones (the editor's Templates), and the account's own

const templates = (k: Kit) => {
  const own = templatesFor(k.kind, { site: k.c.app.siteUrl });
  return [...own.filter((x) => x.id !== "blank"), ...PAGE_TEMPLATES, ...own.filter((x) => x.id === "blank")];
};

async function templateOptions(k: Kit): Promise<Option[]> {
  const mine = await k.c.store.listStudioTemplates(k.c.app.clientId);
  return [{ value: "blank", label: k.c.tk("studio.tpl_blank") }, ...templates(k).filter((x) => x.id !== "blank").map((x) => ({ value: x.id, label: k.c.tk(`studio.tpl_${x.id}`) })), ...mine.map((x) => ({ value: `mine:${x.id}`, label: `${x.name} · ${k.c.t("studio.myTemplates")}` }))];
}

/** A page made from a template: the same screen under it and tabs beside it as before. */
export async function pageFrom(k: Kit, id: string, was?: StudioPage | null): Promise<StudioPage> {
  const { c } = k;
  let made: StudioPage | undefined;
  if (id.startsWith("mine:")) {
    const mine = (await c.store.listStudioTemplates(c.app.clientId)).find((x) => x.id === id.slice(5));
    if (mine) made = { ...structuredClone(mine.page), body: forPaste(mine.page.body, fitOf(k, newNodeId)) };
  } else made = (templates(k).find((x) => x.id === id) ?? TEMPLATES.find((x) => x.id === id && id === "blank"))?.make(designWords(k));
  if (!made) throw wrong("template", c.t("phoneStudio.choose"));
  return { ...made, ...(was?.screen ? { screen: was.screen } : {}), ...(was?.show_tabs !== undefined ? { show_tabs: was.show_tabs } : {}) };
}

// Pages

const isHome = (layout: LayoutContent, page: LayoutPage) => page.slug === "home" || page === layout.pages[0];

/** What keeps a page: the tabs, the menu's entries and the pages that open it. */
function openersOf(c: Content, layout: LayoutContent, page: LayoutPage): string | null {
  const openers = studioPageOpeners(layout, page.slug);
  if (!openers.length) return null;
  const links = formatList(c.lang, openers.map((o) => c.t(o.kind === "tab" ? "studio.openerTab" : o.kind === "menu" ? "studio.openerMenu" : "studio.openerPage", { name: o.name })));
  return c.t("studio.cantDeletePage", { page: page.title || page.slug, links });
}

function headerControls(k: Kit, header: StudioHeader | null): Control<StudioHeader>[] {
  const { c } = k;
  const { t } = c;
  const f = controlsOf<StudioHeader>(c, k.place);
  const style = header?.style;
  return [
    ...titled<StudioHeader>(t("studio.header"), [
      f.choose("type", t("studio.headerTypeLabel").replace(/:$/, ""), P.STUDIO_HEADER_TYPES.map((value) => ({ value, label: c.tk(`studio.headerStyle_${value}`) })), { start: "title", keepStart: true }),
      f.words("title", t("phoneStudio.headerTitle"), { max: 80, hint: t("phoneStudio.headerTitleHint") }),
      f.photo("logo_url", t("phoneStudio.headerLogo"), { hint: t("phoneStudio.headerLogoHint") }),
      {
        fields: () => [field.checks("buttons", t("phoneStudio.headerButtons"), P.STUDIO_HEADER_BUTTONS.map((b) => ({ value: `btn.${b}`, label: c.tk(`studio.btn_${b}`) })), { hint: t("phoneStudio.headerButtonsHint") })],
        values: (h) => Object.fromEntries(P.STUDIO_HEADER_BUTTONS.map((b) => [`btn.${b}`, h.buttons?.includes(b) ? "on" : ""])),
        apply: (h, v) => {
          const on = P.STUDIO_HEADER_BUTTONS.filter((b) => v.on(`btn.${b}`));
          const was = (h.buttons ?? []) as readonly string[];
          if (on.length === was.length && on.every((b) => was.includes(b))) return h;
          if (on.length > 4) throw wrong(v.name("buttons"), t("phoneStudio.headerButtonsHint"));
          // The ones it had keep their order.
          return { ...h, buttons: [...on.filter((b) => was.includes(b)).sort((a, b) => was.indexOf(a) - was.indexOf(b)), ...on.filter((b) => !was.includes(b))] };
        },
      },
      f.choose("menu_page", t("studio.menuOpens"), [{ value: "", label: t("studio.menuOpensSide") }, ...k.pages]),
    ]),
    ...titled<StudioHeader>(t("studio.chromeStyleLabel"), [
      f.choose("style", t("studio.chromeStyleLabel"), [{ value: "", label: t("studio.chromeStyleNone") }, ...P.STUDIO_HEADER_STYLES.map((value) => ({ value, label: c.tk(`studio.chromeStyle_${value}`) }))], { hint: t("studio.chromeStyleHint") }),
      ...when<StudioHeader>("style", ["large", "photo", "brand", "petal", "band"], [f.words("subtitle", t("studio.chromeSubtitle"), { max: 80 })]),
      ...when<StudioHeader>("style", ["photo", "petal"], [f.photo("image_url", t("studio.chromePhoto"), { hint: t("studio.chromePhotoHint") })]),
      ...when<StudioHeader>("style", ["masthead", "band"], [f.colour("accent", t(style === "band" ? "studio.bandLine" : "studio.mastheadDate"), { hint: t(style === "band" ? "studio.bandHeaderHint" : "studio.mastheadHint") }), f.colour("dark_accent", t(style === "band" ? "studio.bandLineDark" : "studio.mastheadDateDark"))]),
      ...when<StudioHeader>("style", ["large", "photo", "search", "petal", "masthead", "band"], [f.flag("collapse", t("studio.chromeCollapse"), { on: undefined, off: false, start: true })]),
    ]),
    ...titled<StudioHeader>(t("studio.colors"), [f.colour("background", t("studio.background")), f.colour("color", t("studio.textColor"))]),
    ...titled<StudioHeader>(t("studio.inDark"), [f.colour("dark_background", t("studio.background")), f.colour("dark_color", t("studio.textColor"))]),
  ];
}
const startHeader = (k: Kit): StudioHeader => ({ type: "title", buttons: (["menu", "notifications", "cart", "account"] as const).filter((b) => b !== "cart" || k.source === "products") });

function pageControls(k: Kit): Control<StudioPage>[] {
  const { c } = k;
  const { t } = c;
  const f = controlsOf<StudioPage>(c, k.place);
  const around = pageScreenOptionsFor(c.app).map((s) => ({ value: s.value, label: c.k(s.label) }));
  return [
    f.colour("background", t("studio.pageBackground")),
    f.colour("dark_background", `${t("studio.pageBackground")} · ${t("studio.inDark")}`),
    f.flag("show_tabs", t("studio.showTabs"), { on: undefined, off: false, start: true }),
    {
      fields: (p) => [field.select("screen", t("studio.pageScreen"), [{ value: "", label: t("studio.pageScreenNone") }, ...(p.screen && !around.some((s) => s.value === p.screen) ? [{ value: p.screen, label: p.screen }] : []), ...around], { hint: t("studio.pageScreenHint") })],
      values: (p) => ({ screen: p.screen ?? "" }),
      apply: (p, v) => {
        const screen = v.text("screen");
        if (screen === (p.screen ?? "")) return p;
        const next = put(p, "screen", screen || undefined);
        // The header lying over the page can't lie over a screen; the product page is the page alone.
        return screen && screen !== "product" && p.header?.type === "transparent" ? { ...next, header: { ...p.header, type: "title_search" } } : next;
      },
    },
  ];
}

const nameFields = (c: Content, main: string, languages: readonly string[]) => languages.map((l) => field.text(`name.${l}`, c.t(l === main ? "studio.renameMain" : "studio.renameIn", { lang: appLanguageName(l, c.lang) }), { max: PAGE_TITLE_MAX, required: l === main }));
const namesIn = (sent: Ask["sent"], languages: readonly string[]) => Object.fromEntries(languages.map((l) => [l, sent.values[`name.${l}`] ?? ""]));

export const pages: Collection = {
  id: "studio-pages",
  icon: "draw",
  group: "app",
  permission: "settings",
  modern: true,
  has: studioOnly,
  shown: async (c) => designedHere(c),
  label: (c) => c.t("phoneStudio.pages"),
  addLabel: (c) => c.t("studio.addPage"),
  filters: async (c) => ((await draftOf(c)).layout.pages.some((p) => p.studio?.screen) ? [{ value: "own", label: c.t("studio.pagesOwn") }, { value: "around", label: c.t("studio.pagesAroundScreens") }] : []),
  head: async (c) => {
    const draft = await draftOf(c);
    const state = await draftState(c);
    return [
      ...state,
      ...(c.app.appType && atPageLimit(draft.layout.pages) ? [{ title: null, text: c.t("studio.pageLimit", { count: P.LAYOUT_LIMITS.maxPages }) }] : []),
      {
        title: c.t("phoneStudio.wholeProject"),
        facts: [
          { label: c.t("studio.bottomTabs"), value: c.t("phoneStudio.numberOf", { count: draft.layout.tabs.length }), to: { collection: "studio-tabs" } },
          { label: c.t("phoneStudio.look"), value: c.t("phoneStudio.lookLine"), to: { collection: "studio-look" } },
        ],
      },
    ];
  },
  tools: draftTools,
  list: async (c) => {
    const { layout, main } = await draftOf(c);
    const missing = new Set(toWrite(c, await draftOf(c)).map((w) => w.slug));
    return layout.pages.map((p) => ({
      id: p.slug,
      title: pageTitle(c, p, main),
      subtitle: p.studio ? summaryOf(p.studio.body) || null : c.t("phoneStudio.notDesigned"),
      image: p.studio ? shownUrl(c, pictureOf(p.studio.body)) : null,
      status: missing.has(p.slug) ? { label: c.t("studio.placeholdersMissing"), tone: "warn" } : null,
      meta: [p.studio ? c.t("phoneStudio.insideCount", { count: countOf(p.studio.body) }) : null, p.studio?.screen ? c.k(pageScreenOptionsFor(c.app).find((s) => s.value === p.studio!.screen)?.label ?? p.studio.screen) : null],
      filters: [p.studio?.screen ? "around" : "own"],
      words: Object.values(p.translations ?? {}).map((x) => x.title),
    }));
  },
  detail: async (c, slug) => {
    const draft = await draftOf(c);
    const page = pageOf(draft.layout, slug);
    if (!page) return null;
    const k = await kitOf(c);
    const { t } = c;
    const { studio } = page;
    const write = toWrite(c, draft).filter((w) => w.slug === slug);
    const template: Action = { id: "template", label: t(studio ? "phoneStudio.startAgain" : "phoneStudio.startPage"), ...(studio ? { confirm: t("studio.templatesIntro") } : { tone: "primary" }), fields: [field.select("template", t("studio.templates"), await templateOptions(k), { required: true })], values: { template: "blank" } };
    const header = studio?.header ?? null;
    const headerForm = studio ? formOf<StudioHeader>(header ?? startHeader(k), headerControls(k, header)) : null;
    return {
      title: pageTitle(c, page, draft.main),
      subtitle: studio?.screen ? c.k(pageScreenOptionsFor(c.app).find((s) => s.value === studio.screen)?.label ?? studio.screen) : null,
      images: [studio ? shownUrl(c, pictureOf(studio.body)) : null],
      sections: studio
        ? [
            write.length ? { title: null, tone: "warn" as const, text: t("studio.toWriteHint", { count: write.length }), facts: write.slice(0, 20).map((w) => ({ label: t("phoneStudio.toWriteText"), value: w.id === "header" || !w.id ? t("studio.header") : summaryOf({ id: "x", type: "text", text: textAt(draft.layout, w) }), ...(w.id && w.id !== "header" ? { to: { collection: "studio-blocks", item: w.id, parent: slug } } : {}) })) } : { title: null },
            {
              title: t("studio.header"),
              facts: [{ label: t("phoneStudio.kind"), value: header ? c.tk(`studio.headerStyle_${header.type}`) : t("studio.noHeader") }, header?.style ? { label: t("studio.chromeStyleLabel"), value: c.tk(`studio.chromeStyle_${header.style}`) } : null, header?.buttons?.length ? { label: t("phoneStudio.headerButtons"), value: formatList(c.lang, header.buttons.map((b) => c.tk(`studio.btn_${b}`))) } : null],
              actions: [{ id: "header", label: t(header ? "phoneStudio.changeHeader" : "phoneStudio.addHeader"), ...headerForm! }, header ? { id: "no_header", label: t("studio.noHeader"), confirm: t("phoneStudio.noHeaderAsk") } : null],
            },
            {
              title: t("phoneStudio.pageLook"),
              facts: [studio.background ? { label: t("studio.pageBackground"), value: studio.background } : null, { label: t("studio.showTabs"), value: t(studio.show_tabs === false ? "phoneStudio.no" : "phoneStudio.yes") }],
              actions: [{ id: "page", label: t("phoneStudio.changePage"), ...formOf<StudioPage>(studio, pageControls(k)) }],
            },
            { title: null, facts: [{ label: t("studio.exportPage"), value: t("phoneStudio.designFile"), file: "design" }] },
          ]
        : [{ title: null, text: t("studio.startTitle", { page: page.title }) }, ...(page.blocks.length ? [{ title: null, tone: "warn" as const, text: t("studio.blocksPage", { page: page.title }) }] : [])],
      actions: [template, ...(studio ? [{ id: "save_template", label: t("studio.saveAsTemplate"), fields: [field.text("name", t("studio.templateName"), { required: true, max: 60 })], values: { name: page.title.slice(0, 60) } }] : [])],
      children: studio ? [{ collection: "studio-blocks", label: t("phoneStudio.elements"), count: studio.body.children?.length ?? 0 }, { collection: "studio-blocks", label: t("phoneStudio.wholePage"), to: { collection: "studio-blocks", item: studio.body.id, parent: blocksParent(slug) } }] : [],
      canDelete: !isHome(draft.layout, page),
      deleteText: t("studio.deletePageConfirm", { page: page.title }),
    };
  },
  files: {
    design: async (c, slug) => {
      const { layout, main } = await draftOf(c);
      const page = pageOf(layout, slug);
      return page ? designFile(c, "page", pageTitle(c, page, main), { page }) : null;
    },
  },
  picks: languagePick,
  form: async (c, slug) => {
    const draft = await draftOf(c);
    if (slug) {
      const page = pageOf(draft.layout, slug);
      if (!page) return null;
      return { fields: nameFields(c, draft.main, draft.languages), values: Object.fromEntries(draft.languages.map((l) => [`name.${l}`, l === draft.main ? page.title : (page.translations?.[l]?.title ?? "")])) };
    }
    if (atPageLimit(draft.layout.pages)) return { fields: [field.info("full", c.t("studio.pageLimit", { count: P.LAYOUT_LIMITS.maxPages }))], values: {} };
    return { fields: [...nameFields(c, draft.main, draft.languages), field.select("template", c.t("studio.templates"), await templateOptions(await kitOf(c)), { hint: c.t("studio.startIntro") })], values: { template: "blank" } };
  },
  save: savesDraft(async ({ c, id, sent }, layout, draft) => {
    const names = namesIn(sent, draft.languages);
    const now = new Date().toISOString();
    if (id) {
      const page = pageOf(layout, id);
      if (!page) throw gone(c);
      const named = renamedPage(page, names, draft.languages, draft.main);
      if (!named) throw wrong(`name.${draft.main}`, c.t("studio.renameNeedMain", { lang: appLanguageName(draft.main, c.lang) }));
      return JSON.stringify(named) === JSON.stringify(page) ? layout : { ...layout, pages: layout.pages.map((p) => (p.slug === id ? { ...named, updated_at: now } : p)) };
    }
    if (atPageLimit(layout.pages)) throw new Refused(c.t("studio.pageLimit", { count: P.LAYOUT_LIMITS.maxPages }));
    const title = (names[draft.main] ?? "").trim();
    if (!title) throw wrong(`name.${draft.main}`, c.t("studio.renameNeedMain", { lang: appLanguageName(draft.main, c.lang) }));
    const k = await kitOf(c);
    const fresh: LayoutPage = { slug: uniqueSlug(title, layout.pages.map((p) => p.slug)), title, show_title: false, updated_at: now, blocks: [], studio: await pageFrom(k, sent.values.template || "blank") };
    return { ...layout, pages: [...layout.pages, renamedPage(fresh, names, draft.languages, draft.main)!] };
  }),
  remove: removes(({ c, id }, layout) => {
    const page = pageOf(layout, id);
    if (!page || isHome(layout, page)) throw gone(c);
    const openers = openersOf(c, layout, page);
    if (openers) throw new Refused(openers);
    return { ...layout, pages: layout.pages.filter((p) => p.slug !== id) };
  }),
  acts: {
    ...draftActs,
    template: changes(async ({ c, id, sent }, layout) => {
      const page = pageOf(layout, id);
      if (!page) throw gone(c);
      const studio = await pageFrom(await kitOf(c), sent.values.template ?? "", page.studio);
      return { ...layout, pages: layout.pages.map((p) => (p.slug === id ? { ...p, studio, updated_at: new Date().toISOString() } : p)) };
    }),
    header: changes(async ({ c, id, sent }, layout) => {
      const k = await kitOf(c);
      const header = pageOf(layout, id)?.studio?.header ?? null;
      const next = await applied<StudioHeader>(header ?? startHeader(k), headerControls(k, header), new Answers(c, sent));
      return onPage(layout, id, c, (p) => (next === header ? p : { ...p, header: next }));
    }),
    no_header: changes(({ c, id }, layout) => onPage(layout, id, c, (p) => ({ ...p, header: null }))),
    page: changes(async ({ c, id, sent }, layout) => {
      const studio = pageOf(layout, id)?.studio;
      if (!studio) throw gone(c);
      const next = await applied<StudioPage>(studio, pageControls(await kitOf(c)), new Answers(c, sent));
      return onPage(layout, id, c, () => next);
    }),
    save_template: doing(async ({ c, id, sent }) => {
      const { saveStudioTemplateAction } = await import("@/app/actions/studio");
      const studio = pageOf((await draftOf(c)).layout, id)?.studio;
      if (!studio) throw gone(c);
      const r = await saveStudioTemplateAction(sent.values.name ?? "", JSON.stringify(studio));
      if (r.ok) return { ok: true, message: c.t("studio.templateSaved") };
      const message = c.k("error" in r ? r.error : (r.errors[0] ?? ""));
      return { message, errors: { name: message } };
    }),
  },
};

/** The text of a placeholder still to write. */
function textAt(layout: LayoutContent, w: { slug: string; id: string | null }): string {
  const studio = pageOf(layout, w.slug)?.studio;
  const node = studio && w.id ? findIn(studio, w.id) : null;
  return node ? summaryOf(node) : "";
}
const findIn = (page: StudioPage, id: string) => {
  const walk = (n: P.StudioNode): P.StudioNode | null => (n.id === id ? n : ([...(n.children ?? []), ...(n.card ? [n.card] : [])].map(walk).find(Boolean) ?? null));
  return walk(page.body);
};

/** An app built from a custom app has that app's own editor instead (your-studio-project.ts). */
export async function designedHere(c: Content): Promise<boolean> {
  const { customAppOf } = await import("../../../custom-apps");
  return !(await customAppOf(c.store, c.app));
}

// The bottom tabs

function tabControls(k: Kit): Control<LayoutTab>[] {
  const { c } = k;
  const f = controlsOf<LayoutTab>(c, k.place);
  return [
    f.words("label", c.t("studio.tabName"), { max: 20, required: k.place.lang === k.place.main }),
    f.icon("icon", c.t("studio.tabIcon"), { optional: false }),
    { ...f.photo("icon_url", c.t("phoneStudio.ownIcon"), { hint: c.t("phoneStudio.ownIconHint") }), apply: async (tab, v) => {
      const next = await f.photo("icon_url", "").apply!(tab, v);
      return next.icon_url ? next : put(next, "icon_url", undefined);
    } },
    tapControl<"target", LayoutTab>(k, "target", c.t("phoneStudio.tabOpens"), { needed: true }),
  ];
}
const newTab = (k: Kit, n: number): LayoutTab => ({ id: newBlockId("t"), label: k.c.t("studio.tabN", { n }), icon: "star", target: k.layout.pages[0] ? { type: "page", page_slug: k.layout.pages[0].slug } : { type: "screen", screen: (k.screens[0]?.value ?? "account") as Tap["screen"] } });

/** The tab in the middle of the bar, which can be a raised round button: of three or five. */
function middleOf(tabs: readonly LayoutTab[]): LayoutTab | undefined {
  const shown = Math.min(tabs.length, P.LAYOUT_LIMITS.shownTabs);
  return shown % 2 === 1 && shown >= 3 ? tabs[(shown - 1) / 2] : undefined;
}

function barControls(k: Kit): Control<TabBarStyle>[] {
  const { c } = k;
  const { t } = c;
  const f = controlsOf<TabBarStyle>(c, k.place);
  const middle = middleOf(k.layout.tabs);
  return [
    ...titled<TabBarStyle>(t("studio.tabBarLook"), [
      f.choose("design", t("studio.tabBarDesign"), [{ value: "", label: t("studio.tabDesign_template") }, ...P.TAB_BAR_DESIGNS.map((value) => ({ value, label: c.tk(`studio.tabDesign_${value}`) }))]),
      f.number("radius", t("studio.tabBarRadius"), { min: 0, max: 32, fallback: 0, drop: true, whole: true, unit: "px" }),
      f.number("margin", t("studio.tabBarMargin"), { min: 0, max: 24, fallback: 0, drop: true, whole: true, unit: "px" }),
      f.font("font", t("studio.tabBarFont")),
      f.choose("labels", t("studio.tabLabels"), P.TAB_LABELS.map((value) => ({ value, label: c.tk(`studio.tabLabels_${value}`) })), { start: "always" }),
      middle
        ? {
            fields: () => [field.switch("center", t("studio.tabCenter"), { hint: t("studio.tabCenterHint") })],
            values: (s) => ({ center: s.center === middle.id ? "on" : "" }),
            apply: (s, v) => (v.on("center") === (s.center === middle.id) ? s : put(s, "center", v.on("center") ? middle.id : undefined)),
          }
        : null,
      f.flag("avatar", t("studio.tabAvatar")),
    ]),
    ...titled<TabBarStyle>(t("studio.colors"), [f.colour("background", t("studio.background")), f.colour("active", t("studio.tabActive")), f.colour("inactive", t("studio.tabInactive")), ...when<TabBarStyle>("design", ["ledger"], [f.colour("indicator", t("studio.tabIndicator"))])]),
    ...titled<TabBarStyle>(t("studio.inDark"), [f.colour("dark_background", t("studio.background")), f.colour("dark_active", t("studio.tabActive")), f.colour("dark_inactive", t("studio.tabInactive"), { hint: t("studio.tabBarDarkHint") }), ...when<TabBarStyle>("design", ["ledger"], [f.colour("dark_indicator", t("studio.tabIndicator"))])]),
  ];
}
async function withBar({ c, sent }: Ask, layout: LayoutContent): Promise<LayoutContent> {
  const k = await kitOf(c);
  const was = layout.tab_bar ?? {};
  const next = await applied<TabBarStyle>(was, barControls(k), new Answers(c, sent));
  if (next === was) return layout;
  return put(layout, "tab_bar", Object.values(next).some((x) => x !== undefined && x !== null) ? next : undefined);
}

/** The tabs changed: a round button in the middle only for a tab that's still there. */
function withTabs(layout: LayoutContent, tabs: LayoutTab[]): LayoutContent {
  const center = layout.tab_bar?.center;
  if (!center || tabs.some((x) => x.id === center)) return { ...layout, tabs };
  const style = put(layout.tab_bar!, "center", undefined);
  return put({ ...layout, tabs }, "tab_bar", Object.keys(style).length ? style : undefined);
}

export const tabs: Collection = {
  id: "studio-tabs",
  icon: "tab",
  group: "app",
  permission: "settings",
  listed: false,
  modern: true,
  has: studioOnly,
  label: (c) => c.t("studio.bottomTabs"),
  addLabel: (c) => c.t("studio.addTab"),
  picks: languagePick,
  head: async (c) => {
    const { layout } = await draftOf(c);
    return [{ title: null, text: `${c.t("studio.tabBarHint")}\n${c.t("studio.tabBarApp")}`, ...(layout.tabs.length > P.LAYOUT_LIMITS.shownTabs ? { facts: [{ label: moreLabel(c.lang), value: c.t("studio.tabInMore") }] } : {}) }];
  },
  tools: async (c) => {
    const k = await kitOf(c);
    return [{ id: "bar", label: c.t("studio.tabBarLook"), ...formOf<TabBarStyle>(k.layout.tab_bar ?? {}, barControls(k)) }, ...(await draftTools(c))];
  },
  list: async (c) => {
    const k = await kitOf(c);
    const many = k.layout.tabs.length > P.LAYOUT_LIMITS.shownTabs;
    return k.layout.tabs.map((tab, i) => ({ id: tab.id, title: tab.translations?.[k.place.lang]?.label || tab.label, subtitle: c.t("studio.opens", { target: opensName(k, tab.target) }), image: shownUrl(c, tab.icon_url), icon: tab.icon, meta: [many && i >= P.LAYOUT_LIMITS.shownTabs - 1 ? c.t("studio.tabInMore") : null, k.layout.tab_bar?.center === tab.id ? c.t("studio.tabCenter") : null] }));
  },
  detail: async (c, id) => {
    const k = await kitOf(c);
    const tab = k.layout.tabs.find((x) => x.id === id);
    if (!tab) return null;
    return {
      title: tab.translations?.[k.place.lang]?.label || tab.label,
      images: [shownUrl(c, tab.icon_url)],
      sections: [{ title: null, facts: [{ label: c.t("phoneStudio.tabOpens"), value: opensName(k, tab.target) }, { label: c.t("studio.tabIcon"), value: iconLabel(tab.icon, (key) => c.t(key)) }], actions: [{ id: "change", label: c.t("phoneStudio.change"), tone: "primary", ...formOf<LayoutTab>(tab, tabControls(k)) }] }],
      canEdit: false,
      canDelete: k.layout.tabs.length > P.LAYOUT_LIMITS.minTabs,
    };
  },
  form: async (c, id) => {
    const k = await kitOf(c);
    if (id || k.layout.tabs.length >= P.LAYOUT_LIMITS.maxTabs) return null;
    return formOf<LayoutTab>(newTab(k, k.layout.tabs.length + 1), tabControls(k));
  },
  save: savesDraft(async ({ c, sent }, layout) => {
    if (layout.tabs.length >= P.LAYOUT_LIMITS.maxTabs) throw new Refused(c.t("phoneStudio.fullList", { max: P.LAYOUT_LIMITS.maxTabs }));
    const k = await kitOf(c);
    return withTabs(layout, [...layout.tabs, await applied<LayoutTab>(newTab(k, layout.tabs.length + 1), tabControls(k), new Answers(c, sent))]);
  }),
  remove: removes(({ c, id }, layout) => {
    if (layout.tabs.length <= P.LAYOUT_LIMITS.minTabs) throw new Refused(c.t("phoneStudio.fewestList", { min: P.LAYOUT_LIMITS.minTabs }));
    return withTabs(layout, layout.tabs.filter((x) => x.id !== id));
  }),
  move: moves(({ id, step }, layout) => {
    const i = layout.tabs.findIndex((x) => x.id === id);
    const to = i + (step === "up" ? -1 : 1);
    if (i < 0 || to < 0 || to >= layout.tabs.length) return layout;
    const next = [...layout.tabs];
    [next[i], next[to]] = [next[to]!, next[i]!];
    return withTabs(layout, next);
  }),
  acts: {
    ...draftActs,
    bar: changes(withBar),
    change: changes(async ({ c, id, sent }, layout) => {
      const k = await kitOf(c);
      const tab = layout.tabs.find((x) => x.id === id);
      if (!tab) throw gone(c);
      const next = await applied<LayoutTab>(tab, tabControls(k), new Answers(c, sent));
      return next === tab ? layout : withTabs(layout, layout.tabs.map((x) => (x.id === id ? next : x)));
    }),
  },
};

// The look of the whole project

const styleActs = P.STUDIO_TEXT_STYLES.map((style) => [style, `style_${style}`] as const);

function themeControls(k: Kit): Control<Appearance>[] {
  const { c } = k;
  const { t } = c;
  const f = controlsOf<Appearance>(c, k.place);
  return [
    f.font("font_family", t("phoneStudio.appFont"), { hint: t("phoneStudio.appFontHint") }),
    f.font("arabic_font", t("phoneStudio.arabicFont"), { hint: t("phoneStudio.arabicFontHint"), from: { collection: "app-fonts", filter: "arabic" } }),
    f.choose("theme_mode", t("phoneStudio.themeMode"), P.THEME_MODES.map((value) => ({ value, label: t(`phoneStudio.theme_${value}`) })), { start: "system", keepStart: true }),
    f.flag("user_can_change_mode", t("phoneStudio.themeByUser"), { on: true, off: false }),
    f.choose("corners", t("studio.corners"), P.CORNERS.map((value) => ({ value, label: t(`phoneStudio.corners_${value}`) })), { start: "soft", keepStart: true }),
    f.choose("cards", t("phoneStudio.cards"), P.CARD_STYLES.map((value) => ({ value, label: t(`phoneStudio.cards_${value}`) })), { start: "flat", keepStart: true, hint: t("phoneStudio.themeHint") }),
  ];
}

function colourFields(c: Content, look: Appearance) {
  const value = pageColoursOf(look);
  return {
    fields: [
      field.colour("primary", c.t("phoneStudio.mainColour"), { required: true, hint: c.t("phoneStudio.mainColourHint") }),
      field.colour("secondary_color", c.t("phoneStudio.secondColour")),
      ...PAGE_COLOUR_KEYS.map((key, i) => field.colour(key, c.t(`studio.pageColour_${key}`), { ...(i === 0 ? { section: c.t("studio.pageColours"), hint: c.t("studio.pageColoursHint") } : {}), ...(key === "dark_background" ? { hint: c.t("phoneStudio.ownColour", { colour: APP_PAGE.dark }) } : {}) })),
    ],
    values: { primary: c.app.primaryColor, secondary_color: look.secondary_color ?? "", ...Object.fromEntries(PAGE_COLOUR_KEYS.map((key) => [key, value[key] ?? ""])) },
  };
}

const fontLine = (k: Kit, font: StudioFont) => [font.family ?? k.c.t("studio.appFont"), font.size ? `${font.size} px` : null, font.weight ? k.c.tk(`studio.w${font.weight}`) : null].filter(Boolean).join(" · ");

export const look: Collection = {
  id: "studio-look",
  icon: "palette",
  group: "app",
  permission: "settings",
  page: true,
  modern: true,
  has: studioOnly,
  shown: async (c) => designedHere(c),
  label: (c) => c.t("phoneStudio.look"),
  detail: async (c) => {
    const k = await kitOf(c);
    const { t } = c;
    const { appearance } = k.layout;
    const styles = textStylesOf(k.layout);
    const use = textStyleUse(k.layout);
    const fonts = (await c.store.listOwnFonts(c.app.id)).length;
    const system = draftScreensOf(c.app)?.system?.look ?? null;
    const styled = styleActs.map(([style, id]) => {
      const controls = fontControls(k);
      const isOwn = Boolean(k.layout.text_styles?.[style]);
      return {
        title: c.tk(`studio.ts_${style}`),
        facts: [{ label: t("studio.font"), value: fontLine(k, styles[style]) }, { label: t("phoneStudio.usedBy"), value: t("studio.textStyleUse", { count: use[style] }) }],
        actions: [{ id, label: t("phoneStudio.change"), ...formOf<StudioFont>(styles[style], controls) }, isOwn ? { id: `${id}_reset`, label: t("studio.textStyleReset") } : null],
      };
    });
    return {
      title: t("phoneStudio.look"),
      sections: [
        ...(await draftState(c)),
        { title: t("studio.colors"), facts: [{ label: t("phoneStudio.mainColour"), value: c.app.primaryColor }, appearance.secondary_color ? { label: t("phoneStudio.secondColour"), value: appearance.secondary_color } : null, ...PAGE_COLOUR_KEYS.map((key) => (appearance[key] ? { label: t(`studio.pageColour_${key}`), value: appearance[key]! } : null))], actions: [{ id: "colours", label: t("phoneStudio.changeColours"), ...colourFields(c, appearance) }] },
        { title: t("phoneStudio.theme"), facts: [{ label: t("phoneStudio.appFont"), value: appearance.font_family ?? appearance.font }, { label: t("phoneStudio.themeMode"), value: t(`phoneStudio.theme_${appearance.theme_mode}`) }, { label: t("phoneStudio.ownFonts"), value: t("phoneStudio.numberOf", { count: fonts }), to: { collection: "studio-fonts" } }], actions: [{ id: "theme", label: t("phoneStudio.changeTheme"), ...formOf<Appearance>(appearance, themeControls(k)) }] },
        { title: t("studio.textStyles"), text: t("studio.textStylesHint") },
        ...styled,
        { title: t("studio.bottomTabs"), facts: [{ label: t("studio.tabBarDesign"), value: c.tk(`studio.tabDesign_${k.layout.tab_bar?.design ?? "template"}`), to: { collection: "studio-tabs" } }], actions: [{ id: "bar", label: t("studio.tabBarLook"), ...formOf<TabBarStyle>(k.layout.tab_bar ?? {}, barControls(k)) }] },
        ...(studioScreensOn(c.app) ? [{ title: t("studio.chromeSystemLook"), text: t("studio.chromeSystemLookHint"), facts: [{ label: t("studio.chromeSystemLook"), value: system ? c.tk(`studio.chromeLook_${system}`) : t("studio.chromeLookClassic"), to: { collection: "studio-screens" } }], actions: [{ id: "system", label: t("phoneStudio.change"), fields: [field.select("look", t("studio.chromeSystemLook"), [{ value: "", label: t("studio.chromeLookClassic") }, ...SYSTEM_LOOKS.map((value) => ({ value, label: c.tk(`studio.chromeLook_${value}`) }))], { hint: t("phoneStudio.liveAtOnce") })], values: { look: system ?? "" } }] }] : []),
      ],
      actions: (await draftTools(c)).filter((a): a is Action => Boolean(a)),
    };
  },
  acts: {
    ...draftActs,
    colours: changes(async ({ c, sent }, layout) => {
      const v = new Answers(c, sent);
      const colour = (name: string) => {
        const value = v.text(name).toUpperCase();
        if (value && !/^#[0-9A-F]{6}$/.test(value)) throw wrong(name, c.t("phoneStudio.colour"));
        return value;
      };
      const primary = colour("primary");
      if (!primary) throw wrong("primary", c.t("phoneStudio.colour"));
      const second = colour("secondary_color");
      let appearance = layout.appearance;
      if (second !== (appearance.secondary_color ?? "").toUpperCase()) appearance = { ...appearance, secondary_color: second || null };
      for (const key of PAGE_COLOUR_KEYS) {
        const value = colour(key);
        if (value !== (layout.appearance[key] ?? "").toUpperCase()) appearance = withPageColour(appearance, key, value || null);
      }
      const main = primary !== c.app.primaryColor.toUpperCase();
      // The main colour is the app's, not the draft's: it goes with the step that changed it.
      if (main && appearance === layout.appearance) appearance = { ...appearance };
      if (!main && appearance === layout.appearance) return layout;
      return {
        layout: { ...layout, appearance },
        ...(main
          ? {
              looks: looksOf(c.app),
              after: async () => {
                const r = await applyDesignLookAction({ primary });
                if (!r.ok) return c.t("studio.appLookFailed");
              },
            }
          : {}),
      };
    }),
    theme: changes(async ({ c, sent }, layout) => {
      const next = await applied<Appearance>(layout.appearance, themeControls(await kitOf(c)), new Answers(c, sent));
      return next === layout.appearance ? layout : { ...layout, appearance: next };
    }),
    bar: changes(withBar),
    system: doing(async ({ c, sent }) => {
      const r = await saveSystemLookAction({ look: sent.values.look || null });
      return r.ok ? { ok: true, message: c.t("phoneStudio.savedLive") } : { message: "errors" in r ? c.k(r.errors[0] ?? "") : c.t("studio.appLookFailed") };
    }),
    ...Object.fromEntries(styleActs.map(([style, id]) => [id, changes(async ({ c, sent }, layout) => withStyle(c, layout, style, sent))])),
    ...Object.fromEntries(styleActs.map(([style, id]) => [`${id}_reset`, changes((_ask, layout) => applyTextStyle(layout, style, DEFAULT_TEXT_STYLES[style]))])),
  },
};

async function withStyle(c: Content, layout: LayoutContent, style: StudioTextStyle, sent: Ask["sent"]): Promise<LayoutContent> {
  const k = await kitOf(c);
  return applyTextStyle(layout, style, fontFixed(await applied<StudioFont>(textStylesOf(layout)[style], fontControls(k), new Answers(c, sent))));
}

