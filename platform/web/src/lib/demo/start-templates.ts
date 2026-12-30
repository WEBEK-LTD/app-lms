import type { AppScreen } from "../marketing";
import { projectTemplatePicture } from "../studio/project-templates";
import { TEMPLATES, type TemplateInfo } from "../studio/sections";
import { SECTION_DEMOS, SHOP_SECTIONS, SHOP_TYPES, shopTypeOfDemo } from "../studio/shop-types";
import { mainLookOf } from "../studio/demo-designs";
import type { SignatureLook } from "../studio/demo-designs/signature";
import { demoKind, isStudioDemo, PREMIUM_ACADEMY_TEMPLATE, STUDIO_DEMO_TYPES, type DemoId, type StudioDemoId } from "./constants";
import { isStoreLook, LOOK_PIECES } from "../samples/looks";
import { demoItems, demoPageCount, lookColour, lookShotName, pickerPath, pickerSections, startLooks, studioDemoTemplate, type DemoItems } from "./picker";

/**
 * 295 Every template of Yallapp Studio on /start. The page showed each demo
 * once, in its main look, and the shop types as rows without a picture: a
 * template that isn't a demo's look (the showroom's five, Maarad) was
 * nowhere on it, and the other looks only on their demo's page. Here is
 * every template for a whole app (lib/studio/sections.ts TEMPLATES with a
 * `project`), read from the registry, each under the demo it is shown with:
 * a template added there is on the page by itself
 * (tests/unit/phase295-start-templates.test.ts).
 */

export interface StartTemplate {
  /** The registry's id (TEMPLATES). */
  id: string;
  /** The demo it is shown with, whose page (/start/<demo>) it opens. */
  demo: StudioDemoId;
  /** The demo's Signature look it is; null for a template of its own (Raya, Maarad). */
  look: SignatureLook | null;
}

/** Drawn as another on the page: the premium academy's first template is its demo's look A, without that look's newer headers. */
const SAME_AS_A_LOOK: ReadonlySet<string> = new Set([PREMIUM_ACADEMY_TEMPLATE]);

/** Whether /start offers it: a whole app's, that any account may take (a client's own, `sites`, is theirs alone). */
export function offeredOnStart(t: TemplateInfo): boolean {
  return Boolean(t.project) && !t.sites && !SAME_AS_A_LOOK.has(t.id);
}

/** The demo a template is shown with: its own; its shop type's (Maarad, with the clothes shop); else the demo of its kind (the showrooms, with Majd Motors). */
function demoOf(t: TemplateInfo): StudioDemoId | null {
  if (t.demo) return t.demo;
  const type = SHOP_TYPES.find((s) => s.templates?.includes(t.id));
  if (type?.demo) return type.demo;
  return STUDIO_DEMO_TYPES.find((id) => !demoKind(id).vertical && t.fits?.types?.includes(demoKind(id).engine)) ?? null;
}

let made: ReadonlyMap<StudioDemoId, readonly StartTemplate[]> | null = null;

function byDemo(): ReadonlyMap<StudioDemoId, readonly StartTemplate[]> {
  if (made) return made;
  const map = new Map<StudioDemoId, StartTemplate[]>(STUDIO_DEMO_TYPES.map((id) => [id, []]));
  for (const t of TEMPLATES) {
    const demo = offeredOnStart(t) ? demoOf(t) : null;
    if (demo) map.get(demo)!.push({ id: t.id, demo, look: t.look ?? null });
  }
  // The demo itself first (its main look; the showroom's own, Majd; 312 the school's model before it), the others in Studio's order.
  for (const [demo, list] of map) {
    const own = studioDemoTemplate(demo, startLooks(demo)[0]).id;
    list.sort((a, b) => Number(b.id === own) - Number(a.id === own));
  }
  made = map;
  return map;
}

/** The templates an app of this demo's kind starts from, the demo's own first; none for an App editor demo. */
export function startTemplates(id: DemoId): readonly StartTemplate[] {
  return isStudioDemo(id) ? (byDemo().get(id) ?? []) : [];
}

/** The template a page's `look` or `template` asks for, else the demo's own; null for an App editor demo. */
export function startTemplateOf(id: DemoId, asked: { look?: unknown; template?: unknown } = {}): StartTemplate | null {
  const list = startTemplates(id);
  return list.find((t) => t.id === asked.template) ?? list.find((t) => t.look !== null && t.look === asked.look) ?? list[0] ?? null;
}

/** Whether it is the demo itself: what the demo app (its live preview, its screens) shows. */
export function isDemoItself(t: StartTemplate): boolean {
  // 312 A look, when it is the demo's main one: the school's list opens with a newer look, the demo app stays look A.
  return t.look ? t.look === mainLookOf(t.demo) : isFirst(t);
}

/** 312 Whether it is the one its demo's page opens with, so its address needs no name. */
export function isFirst(t: StartTemplate): boolean {
  return startTemplates(t.demo)[0]?.id === t.id;
}

/** Where a template goes on /start: its demo's page, or "Make it yours", with it chosen (the demo itself needs no naming there, unless it is a look). */
export function templatePath(t: StartTemplate, step: { make?: boolean; adding?: boolean } = {}): string {
  return pickerPath({ ...step, demo: t.demo, look: t.look, template: t.look || isDemoItself(t) ? null : t.id });
}

/** Its entry in Studio's registry. */
export function templateInfo(t: Pick<StartTemplate, "id">): TemplateInfo {
  return TEMPLATES.find((x) => x.id === t.id)!;
}

/** The colour an app from it starts in: the look's own, or the template's. */
export function templateColour(t: StartTemplate): string {
  return t.look ? lookColour(t.demo, t.look) : (templateInfo(t).project?.primary ?? lookColour(t.demo, null));
}

const pagesMade = new Map<string, number>();

/** The pages an app from it gets, counted as the demo's are (./picker.ts). */
export function templatePages(t: StartTemplate): number {
  const pages = pagesMade.get(t.id) ?? demoPageCount(t.demo, templateInfo(t));
  pagesMade.set(t.id, pages);
  return pages;
}

/** The sample entries an app from it gets: its demo's, or 311 a store look's own garments (lib/samples/looks.ts). */
export function templateItems(t: StartTemplate): DemoItems {
  return isStoreLook({ design: t.id }) ? { list: "products", noun: "products", count: LOOK_PIECES.length } : demoItems(t.demo);
}

/** Its home as the app draws it, by day. */
export function templateShot(t: StartTemplate): string {
  return projectTemplatePicture(t)!;
}

/** Its home by night, where there is a picture of it: every look's. */
export function templateNightShot(t: StartTemplate): string | null {
  return t.look ? `/screens/${lookShotName(t.demo, t.look, true)}.png` : null;
}

/**
 * The other screens of a template that has a page of its own on /start (one
 * that isn't a look of its demo): the app's own pictures of them, in
 * public/screens. The rest have their home's.
 */
const OWN_SCREENS: Readonly<Record<string, readonly AppScreen[]>> = {
  clothes_maarad: ["maarad-product", "maarad-boutiques"],
  showroom_diwan: ["showroom-cars", "showroom-car"],
  showroom_raya: ["showroom-raya-car", "showroom-raya-rent"],
};

export function templateScreens(t: StartTemplate): readonly AppScreen[] {
  return OWN_SCREENS[t.id] ?? [];
}

// ——— The page's sections ———

/** What a business does, as the buttons over the templates say it: Studio's own kinds, then its shops' sections. */
export const SHELF_GROUPS = ["teaching", "food", "rides", "cars", "property", ...SHOP_SECTIONS] as const;
export type ShelfGroup = (typeof SHELF_GROUPS)[number];

/** The group of a demo that isn't a shop type. */
const DEMO_GROUP: Partial<Record<StudioDemoId, ShelfGroup>> = {
  premium_academy: "teaching",
  instructors: "teaching",
  school: "teaching",
  food: "food",
  marketplace: "food",
  delivery: "rides",
  rides: "rides",
  taxi: "rides",
  travel: "rides",
  car_showroom: "cars",
  realty: "property",
};

/** The groups a demo's templates are in, the first its own: a type in two sections (kids' clothes) shows in both. */
export function shelfGroups(id: StudioDemoId): readonly ShelfGroup[] {
  const type = shopTypeOfDemo(id);
  if (type) return type.sections;
  const own = DEMO_GROUP[id];
  return [...(own ? [own] : []), ...SHOP_SECTIONS.filter((s) => SECTION_DEMOS[s]?.includes(id))];
}

export interface TemplateShelf {
  demo: StudioDemoId;
  groups: readonly ShelfGroup[];
  templates: readonly StartTemplate[];
}

/** Every Studio demo once, by group, with all its templates. */
export function templateShelves(): TemplateShelf[] {
  const at = (s: TemplateShelf) => (s.groups.length ? SHELF_GROUPS.indexOf(s.groups[0]!) : SHELF_GROUPS.length);
  return pickerSections()
    .studio.filter(isStudioDemo)
    .map((demo) => ({ demo, groups: shelfGroups(demo), templates: startTemplates(demo) }))
    .sort((a, b) => at(a) - at(b));
}
