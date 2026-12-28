import type { App } from "../data/types";
import type { StudioScreens } from "../studio/screens";
import type { Layout, StudioNode } from "./types";

/**
 * 304 A language button in the home page's header of the flower shop's apps
 * (Leqaa and the shops started from its two looks), and on their sign-in
 * screen (`Config.screens.language_switch`). Added when the pages are
 * served, so a shop made before has it with no page rebuilt: look A's top
 * row gets a disc like its bag's, look B's header one more button. It opens
 * the app's languages; an app built before it knows how opens Settings,
 * where they are. Nothing in an app with one language.
 */

/** The flower shop's looks (`App.design`). */
const FLOWER_LOOKS = /^flowers_signature_/;

export function hasLanguageSwitch(app: Pick<App, "appType"> & Partial<Pick<App, "design" | "section">>): boolean {
  return app.appType === "store" && FLOWER_LOOKS.test(app.design ?? "");
}

/** 304 The languages Yallapp translates this app into besides its three: French in the flower shop's apps, so far. */
export function alsoByYallapp(app: Parameters<typeof hasLanguageSwitch>[0]): readonly string[] {
  return hasLanguageSwitch(app) ? ["fr"] : [];
}

/**
 * 304 The app's own strings to list and count in a language: in the flower
 * shop's French, the ones a shop shows. The rest (a school's, a trip's) have
 * no French yet and never show there, and counting them said a third was
 * translated. One the owner translated stays.
 */
export function ownStrings<T extends { value: string; builtin: string | null }>(app: Parameters<typeof hasLanguageSwitch>[0], lang: string, rows: T[]): T[] {
  return alsoByYallapp(app).includes(lang) ? rows.filter((r) => r.builtin !== null || r.value.trim() !== "") : rows;
}

/** `Config.screens` with the sign-in screen's button, in the flower shop's apps. */
export function withLanguageButton(config: { screens?: StudioScreens }, app: Parameters<typeof hasLanguageSwitch>[0]): { screens?: StudioScreens } {
  return hasLanguageSwitch(app) ? { screens: { ...config.screens, language_switch: true } } : config;
}

const opens = (node: StudioNode, screen: string) => node.action?.type === "screen" && node.action.screen === screen && !node.action.category_id;

/** The bag's disc with a globe in it: the look, the size and the colours the shop gave its header. */
function languageDisc(bag: StudioNode): StudioNode {
  // One on the page: the same id each time it is served.
  const id = "language-switch";
  const action = { type: "screen", screen: "settings", flow: "language" } as const;
  if (bag.type === "icon") return { ...bag, id, icon: "language", action };
  return { ...bag, id, action, children: (bag.children ?? []).map((c, i) => (c.type === "icon" ? { ...c, id: `${id}-${i}`, icon: "language" } : { ...c, id: `${id}-${i}` })) };
}

/** The first row of the page with the search, the shop's name and the bag side by side, with the language's disc before the bag. */
function inTopRow(node: StudioNode): StudioNode | null {
  const children = node.children;
  if (!children) return null;
  if (node.type === "row") {
    const bag = children.findIndex((c) => (c.type === "row" || c.type === "icon") && opens(c, "cart"));
    if (bag >= 0 && children.some((c) => opens(c, "search"))) return { ...node, children: [...children.slice(0, bag), languageDisc(children[bag]!), ...children.slice(bag)] };
  }
  for (const [i, child] of children.entries()) {
    const next = inTopRow(child);
    if (next) return { ...node, children: children.map((c, n) => (n === i ? next : c)) };
  }
  return null;
}

/** The layout with the button on the app's first page; the same one for any other app, or with one language. */
export function withLanguageSwitch<T extends Layout>(layout: T, app: Pick<App, "appType"> & Partial<Pick<App, "design">>): T {
  if (!hasLanguageSwitch(app) || layout.languages.available.length < 2) return layout;
  const home = layout.pages.findIndex((p) => p.slug === "home" && p.studio);
  const studio = home >= 0 ? layout.pages[home]!.studio! : null;
  if (!studio) return layout;
  const header = studio.header;
  let next = null;
  if (header?.style) {
    const buttons = header.buttons ?? [];
    const bag = buttons.indexOf("cart");
    const at = bag < 0 ? buttons.length : bag;
    next = { ...studio, header: { ...header, buttons: [...buttons.slice(0, at), "language" as const, ...buttons.slice(at)] } };
  } else {
    const body = inTopRow(studio.body);
    if (body) next = { ...studio, body };
  }
  if (!next) return layout;
  return { ...layout, pages: layout.pages.map((p, i) => (i === home ? { ...p, studio: next } : p)), version: `${layout.version}~l1` };
}
