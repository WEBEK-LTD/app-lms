import type { DataStore } from "../data/store";
import type { App, AppLayoutRecord } from "../data/types";
import { DEFAULT_HOSTED_SETTINGS } from "../data/types";
import { appUrl } from "../env";
import { withLook, withProjectLook } from "../fonts/look";
import { defaultLayout } from "../pages/defaults";
import { appDefaults, loadLayout, saveDraft, type DesignMode } from "../pages/layout";
import { itemSourcesFor } from "../pages/sources";
import type { Appearance, LayoutContent } from "../pages/types";
import type { ParseResult } from "../pages/validate";
import { seedForDesign } from "../samples/server";
import { siteAddress } from "./academy";
import { isStudioProject } from "./section";
import { DEMO_SLUGS, STUDIO_DEMO_TYPES, type StudioDemoId } from "../demo/constants";
import { TEMPLATES, templateAllowed, templatesFor, type SectionContext, type SectionWord, type TemplateInfo } from "./sections";
import { startLayout } from "./start";

/**
 * 124.6 The Studio templates for a whole project (lib/studio/academy.ts:
 * the premium academy) in App setup's Branding step, beside the page
 * designs: offered to a Studio project of a kind that has them, first and
 * recommended. Taken, the project becomes what a new project from the
 * template is (lib/studio/new-project.ts): its pages, tabs, bar and look,
 * its sign-in screen and account menu, and sample entries for its lists;
 * or, for an app with pages of its own, only its look.
 */

const PREFIX = "studio-";

/** The template's real picture, as the app draws its home (public/screens). */
const PICTURES: Record<string, string> = {
  academy_premium: "/screens/premium-home.png",
  // 258 Bedo Pro's home as the app draws it (mobile/test/screenshots/bedo_pro_screenshots_test.dart).
  bedo_pro: "/screens/bedo-pro-home.png",
  // 289 Maarad's home as the app draws it (mobile/test/screenshots/maarad_screenshots_test.dart).
  clothes_maarad: "/screens/maarad-home.webp",
  // 311 The store looks', as the app draws them.
  clothes_sabgha: "/screens/look-sabgha-home.webp",
  clothes_asli: "/screens/look-asli-home.webp",
  clothes_bayt: "/screens/look-bayt-home.webp",
  clothes_dolab: "/screens/look-dolab-home.webp",
  clothes_koshk: "/screens/look-koshk-home.webp",
  clothes_malaab: "/screens/look-malaab-home.webp",
  clothes_tarzi: "/screens/look-tarzi-home.webp",
  // 295 The five showrooms' (mobile/test/screenshots/showroom_*_test.dart), as their public page has them.
  showroom_diwan: "/screens/showroom-diwan-home.webp",
  showroom_mizan: "/screens/showroom-mizan-home.webp",
  showroom_layan: "/screens/showroom-layan-home.webp",
  showroom_majd: "/screens/showroom-majd-home.webp",
  showroom_raya: "/screens/showroom-raya-home.webp",
};

/** 130 A Signature look's picture: `<demo's address>-sig-<look>-home.png` (lib/demo/picker.ts LOOK_SHOTS), the eighteen alike. */
function lookPicture(id: string): string | null {
  const m = /^(.+)_signature_([a-d])$/.exec(id);
  const demo = m && (STUDIO_DEMO_TYPES as readonly string[]).includes(m[1]!) ? (m[1] as StudioDemoId) : null;
  return demo ? `/screens/${DEMO_SLUGS[demo]}-sig-${m![2]}-home.png` : null;
}

/** The Branding step's id for a template (`studio-academy_premium`). */
export function projectDesignId(templateId: string): string {
  return `${PREFIX}${templateId}`;
}

/**
 * The templates for the whole project this app may take: a Studio project's,
 * of a kind that has them; and a client's own template (Bedo Pro) for the app
 * on its site, a Studio project or not (the academy's WordPress app), of any
 * vertical of its type.
 */
export function projectTemplatesFor(app: Pick<App, "section" | "appType"> & { vertical?: App["vertical"]; siteUrl?: App["siteUrl"] }): TemplateInfo[] {
  // 258 A client's own template only for the app on its site.
  const own = TEMPLATES.filter((t) => t.project && t.sites && templateAllowed(t, app.siteUrl) && (!t.fits?.types || (!!app.appType && t.fits.types.includes(app.appType))));
  if (!isStudioProject(app)) return own;
  const kind = templatesFor({ type: app.appType, vertical: app.vertical ?? null }, { site: app.siteUrl }).filter((t) => t.project);
  return [...own, ...kind.filter((t) => !own.includes(t))];
}

/** The template a Branding step's design id names, when this app may take it. */
export function projectTemplateOf(app: Pick<App, "section" | "appType"> & { vertical?: App["vertical"]; siteUrl?: App["siteUrl"] }, designId: string): TemplateInfo | null {
  if (!designId.startsWith(PREFIX)) return null;
  return projectTemplatesFor(app).find((t) => projectDesignId(t.id) === designId) ?? null;
}

/** The Branding step's id of the template the app last started from (its `design`), or null. */
export function chosenProjectDesign(app: Pick<App, "section" | "appType" | "design"> & { vertical?: App["vertical"]; siteUrl?: App["siteUrl"] }): string | null {
  const template = projectTemplatesFor(app).find((t) => t.id === app.design);
  return template ? projectDesignId(template.id) : null;
}

/** The template's real picture, or null. */
export function projectTemplatePicture(template: Pick<TemplateInfo, "id">): string | null {
  return PICTURES[template.id] ?? lookPicture(template.id);
}

/** What the template's words are written with: the app's words (lib/studio/app-words.ts) in the dashboard's language. */
export interface ProjectTemplateWords {
  w: (word: SectionWord) => string;
  lang: "en" | "ar" | "tr";
}

/** The draft the template makes for the app, as a new project from it starts (lib/studio/new-project.ts); `look` the Branding step's template and font, last. */
export async function projectTemplateLayout(
  store: DataStore,
  app: App,
  template: TemplateInfo,
  now: Date,
  words: ProjectTemplateWords,
  look: Partial<Appearance> = {},
): Promise<LayoutContent> {
  const record = await loadLayout(store, app, now);
  const ready = { ...defaultLayout(app, await appDefaults(store), now), languages: record.draft.languages };
  // The owner's website, for a Blog tab: the app's own, else the one from sign-up.
  const site = siteAddress(app.siteUrl) ?? siteAddress((await store.getClientById(app.clientId))?.siteUrl);
  const ctx: SectionContext = {
    brand: app.primaryColor,
    source: itemSourcesFor(app)[0] ?? null,
    app: app.appName ?? "",
    w: words.w,
    lang: words.lang,
    picture: (file: string) => `${appUrl()}/design-pictures/${file}`,
  };
  const layout = startLayout(app, template, ready, now, ctx, site);
  return { ...layout, appearance: withLook(layout.appearance, look) };
}

/**
 * Takes the template: everything (its draft, its screens, the app's design
 * and sample entries for its lists), or (`mode` "look") only its look, the
 * pages, screens and the design the app started from staying. What's
 * published stays either way.
 */
export async function applyProjectTemplate(
  store: DataStore,
  app: App,
  template: TemplateInfo,
  now: Date,
  words: ProjectTemplateWords,
  options: { mode?: DesignMode; look?: Partial<Appearance> } = {},
): Promise<ParseResult<AppLayoutRecord>> {
  const project = template.project;
  if (!project) return { ok: false, errors: ["This template isn't one for the whole project."] };
  const look = options.look ?? {};
  if (options.mode === "look") {
    const record = await loadLayout(store, app, now);
    return saveDraft(store, app, { ...record.draft, appearance: withLook(withProjectLook(record.draft.appearance, project.appearance), look) }, now);
  }
  const saved = await saveDraft(store, app, await projectTemplateLayout(store, app, template, now, words, look), now);
  if (!saved.ok) return saved;
  // 258 Its screens wait for the next publish, as its pages do: the app is served what's published till then.
  const screens = project.screens(appUrl(), app.siteUrl);
  await store.updateApp(app.id, { design: template.id, hostedSettings: { ...DEFAULT_HOSTED_SETTINGS, ...(app.hostedSettings ?? {}), studioScreensPending: screens } }, now);
  // Content kept in Yallapp: the empty lists its pages show get sample entries.
  await seedForDesign(store, app.id, saved.value.draft.pages, now);
  return saved;
}

/**
 * 258 An app leaving its template for the whole project for a regular
 * design: the draft drops the template's day and night page colours and its
 * Arabic font, and (`mode` "all") its screens go back to the app's own at
 * the next publish. Nothing for an app that didn't start from one.
 */
export async function leaveProjectTemplate(store: DataStore, app: App, now: Date, mode: DesignMode = "all"): Promise<void> {
  if (!TEMPLATES.some((t) => t.project && t.id === app.design)) return;
  const record = await loadLayout(store, app, now);
  const { arabic_font: _arabic, ...appearance } = withProjectLook(record.draft.appearance, {});
  void _arabic;
  await saveDraft(store, app, { ...record.draft, appearance }, now);
  if (mode === "all") await store.updateApp(app.id, { hostedSettings: { ...DEFAULT_HOSTED_SETTINGS, ...(app.hostedSettings ?? {}), studioScreensPending: {} } }, now);
}
