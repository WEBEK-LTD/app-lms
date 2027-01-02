import { ENGINES } from "../app/kinds";
import { newApp } from "../app/setup";
import type { App, AppType } from "../data/types";
import { appUrl } from "../env";
import { appWords } from "../studio/app-words";
import type { AppScreen } from "../marketing";
import { BUILT_IN_APP_DEFAULTS, defaultLayout } from "../pages/defaults";
import { itemSourcesFor } from "../pages/sources";
import type { LanguageCode } from "../pages/types";
import type { SampleList } from "../samples/lists";
import { TEMPLATES, type TemplateInfo } from "../studio/sections";
import { startLayout } from "../studio/start";
import { mainLookOf, signatureDesign, signatureLooksOf } from "../studio/demo-designs";
import type { SignatureLook } from "../studio/demo-designs/signature";
import { REALTY_SAMPLE_PROJECTS, REALTY_SAMPLE_PROPERTIES } from "../realty/samples";
import { REALTY_TEMPLATE_ID } from "../studio/realty-template";
import { DEMO_SLUGS, DEMO_TYPES, demoIdOf, demoKind, demoTypeOfSlug, isStoreTemplateDemo, isStudioDemo, PREMIUM_ACADEMY_DEMO, PREMIUM_ACADEMY_TEMPLATE, REALTY_DEMO, SHOWROOM_DEMO, SHOWROOM_DEMO_TEMPLATE, STUDIO_DEMO_TYPES, type DemoId, type StudioDemoId } from "./constants";
import { CLINIC_SERVICES, DEMO_ARTICLES, DEMO_BRANDS, DEMO_CAMPAIGNS, DEMO_DELIVERY_SERVICES, DEMO_DISHES, DEMO_EVENTS, DEMO_GUIDES, DEMO_LISTINGS, DEMO_PRODUCTS, DEMO_RESTAURANTS, DEMO_SERVICES, FITNESS_SERVICES, RIDES_DEMO_TYPES, TAXI_DEMO_TYPES } from "./content";
import { demoCourseSeeds } from "./entries";
import { demoDesign } from "./look";
import { MARKET_VENDORS } from "./marketplace";
import { FLOWER_PRODUCTS } from "./flowers";
import { CLOTHES_PRODUCTS } from "./clothes";
// 209 Cosmetics
import { BEAUTY_PRODUCTS } from "./beauty";
// 209 Kids' clothes
import { KIDS_PRODUCTS } from "./kids";
// 209 Toys
import { TOYS_ADDONS, TOYS_PRODUCTS } from "./toys";
import { CROCHET_KIT } from "./kits/crochet";
import { DECOR_KIT } from "./kits/decor";
import { FURNITURE_KIT } from "./kits/furniture";
import { MOBILES_PRODUCTS } from "./mobiles";
import { COMPUTERS_PRODUCTS } from "./computers";
import { ELECTRONICS_PRODUCTS } from "./electronics";
import { SCHOOL_CLASSES } from "./school";
import { TRAVEL_HOTELS } from "@/lib/travel/samples";
import { SHOWROOM_SAMPLE_CARS } from "@/lib/showroom/samples";

/**
 * 127 Choosing an app from our real demos (/start): every demo we have, the
 * App editor's (DEMO_TYPES) and Yallapp Studio's (STUDIO_DEMO_TYPES), each
 * once, in its own product's section, with its real screens (DEMO_GUIDES)
 * and facts counted from the demo itself: its pages, the entries it brings
 * and its languages, never numbers written by hand. A demo added to the
 * registry shows here by itself (tests/unit/start-picker.test.ts).
 */

/** Which product a demo opens in: the App editor (the dashboard's editor) or Yallapp Studio. Never both. */
export type PickerProduct = "editor" | "studio";

export function productOf(id: DemoId): PickerProduct {
  return isStudioDemo(id) ? "studio" : "editor";
}

/** Studio's demos in the approved order (13 November 2026): the teaching ones first; one not named here comes after them. */
const STUDIO_ORDER: readonly DemoId[] = [PREMIUM_ACADEMY_DEMO, "instructors", "food", "marketplace", "delivery", "rides", "taxi", "school"];
// 131.20 Leqaa, the newest, comes after them (with Safra), as STUDIO_DEMO_TYPES has it.

const ordered = (ids: readonly DemoId[], order: readonly DemoId[]) =>
  ids
    .map((id, i) => ({ id, at: order.includes(id) ? order.indexOf(id) : order.length + i }))
    .sort((a, b) => a.at - b.at)
    .map((x) => x.id);

/** The demos each section shows: every App editor demo (the registry's order) and every Studio demo. */
export function pickerSections(): Record<PickerProduct, readonly DemoId[]> {
  return { editor: DEMO_TYPES, studio: ordered(STUDIO_DEMO_TYPES, STUDIO_ORDER) };
}

/**
 * The kind of business a demo is for, which groups it with the other demos
 * of that business on its page ("Teaching apps in Studio"). A demo without
 * one here is a business of its own (its kind's).
 */
const DEMO_BUSINESS: Partial<Record<DemoId, string>> = {
  lms: "teaching",
  premium_academy: "teaching",
  instructors: "teaching",
  store: "shop",
  marketplace: "shop",
  restaurant: "food",
  food: "food",
  booking: "bookings",
  clinic: "clinic",
  fitness: "fitness",
  real_estate: "real_estate",
  news: "news",
  events: "events",
  donations: "charity",
  delivery: "delivery",
  rides: "rides",
  taxi: "rides",
  school: "school",
  travel: "travel",
  // 278 Majd Motors, a business of its own (the car showroom's).
  car_showroom: "car_showroom",
  // 310.8 Nasma, a real estate company.
  realty: "real_estate",
  // 131.20 Leqaa is a shop, with the store's own demo and Zad.
  flowers: "shop",
  // 208 Lujain, the clothes shop, too.
  clothes: "shop",
  // 209 Velours, the cosmetics shop, too.
  beauty: "shop",
  // 209 Kids' clothes: Toota, too.
  kids: "shop",
  // 209 Toys
  // 209 Toot, the toy shop, too.
  toys: "shop",
  // 210 Sakan, Ghurza and Rukn, shops too.
  decor: "shop",
  crochet: "shop",
  furniture: "shop",
  // 211 Nova, the mobiles shop, too.
  mobiles: "shop",
  // 211 Nawah, computers and gaming, too.
  computers: "shop",
  // 211 Madar, the electronics shop, too.
  electronics: "shop",
};

export function businessOf(id: DemoId): string {
  return DEMO_BUSINESS[id] ?? demoKind(id).id;
}

/** The other demos of the same business, the App editor's first, each in its product. */
export function sameBusiness(id: DemoId): DemoId[] {
  const business = businessOf(id);
  const { editor, studio } = pickerSections();
  return [...editor, ...studio].filter((other) => other !== id && businessOf(other) === business);
}

/** A demo by its address (/start/<slug>): the /demo page's slug. */
export function demoOfSlug(slug: string): DemoId | null {
  return demoTypeOfSlug(slug);
}

export function slugOf(id: DemoId): string {
  return DEMO_SLUGS[id];
}

/** The demo's own screens (the /demo page's), the first on its card. */
export function screensOf(id: DemoId): AppScreen[] {
  return DEMO_GUIDES[id].screens;
}

/** What the entries a demo brings are called. */
export type ItemNoun =
  // 310
  | "projects"
  | "courses"
  | "products"
  | "dishes"
  | "services"
  | "classes"
  | "homes"
  | "articles"
  | "events"
  | "campaigns"
  | "deliveryServices"
  | "restaurants"
  | "places"
  | "carTypes"
  | "schoolClasses"
  | "hotels"
  // 278 Majd Motors' cars, for sale and for rent.
  | "cars";

export interface DemoItems {
  /** The dashboard's list they are in (lib/samples/lists.ts), which "Put in your own" opens. */
  list: SampleList;
  noun: ItemNoun;
  count: number;
}

/** The entries each demo brings to its main list, counted from the demo's own definitions (lib/samples/demo.ts makes them). */
const DEMO_ITEMS: Record<DemoId, () => DemoItems> = {
  lms: () => ({ list: "courses", noun: "courses", count: demoCourseSeeds(false).courses.length }),
  premium_academy: () => ({ list: "courses", noun: "courses", count: demoCourseSeeds(false, true).courses.length }),
  instructors: () => ({ list: "courses", noun: "courses", count: demoCourseSeeds(true).courses.length }),
  store: () => ({ list: "products", noun: "products", count: DEMO_PRODUCTS.length }),
  restaurant: () => ({ list: "products", noun: "dishes", count: DEMO_DISHES.length }),
  booking: () => ({ list: "services", noun: "services", count: DEMO_SERVICES.length }),
  clinic: () => ({ list: "services", noun: "services", count: CLINIC_SERVICES.length }),
  fitness: () => ({ list: "services", noun: "classes", count: FITNESS_SERVICES.length }),
  real_estate: () => ({ list: "listings", noun: "homes", count: DEMO_LISTINGS.length }),
  news: () => ({ list: "articles", noun: "articles", count: DEMO_ARTICLES.length }),
  events: () => ({ list: "events", noun: "events", count: DEMO_EVENTS.length }),
  donations: () => ({ list: "campaigns", noun: "campaigns", count: DEMO_CAMPAIGNS.length }),
  delivery: () => ({ list: "delivery_services", noun: "deliveryServices", count: DEMO_DELIVERY_SERVICES.length }),
  food: () => ({ list: "restaurants", noun: "restaurants", count: DEMO_RESTAURANTS.length }),
  marketplace: () => ({ list: "restaurants", noun: "places", count: MARKET_VENDORS.length }),
  rides: () => ({ list: "vehicle_types", noun: "carTypes", count: RIDES_DEMO_TYPES.length }),
  taxi: () => ({ list: "vehicle_types", noun: "carTypes", count: TAXI_DEMO_TYPES.length }),
  school: () => ({ list: "school", noun: "schoolClasses", count: SCHOOL_CLASSES.length }),
  // 126 Safra: its hotels (each with its rooms; its flights come with them).
  travel: () => ({ list: "hotels", noun: "hotels", count: TRAVEL_HOTELS.length }),
  // 278 Majd Motors: the showroom's cars, new and used for sale and for rent (the sample cars).
  car_showroom: () => ({ list: "showroom_cars", noun: "cars", count: SHOWROOM_SAMPLE_CARS.length }),
  // 310.7 Nasma's projects and properties (the samples).
  realty: () => ({ list: "realty_projects", noun: "projects", count: REALTY_SAMPLE_PROJECTS.length + REALTY_SAMPLE_PROPERTIES.length }),
  // 131.20 Leqaa: its bouquets and add-ons.
  flowers: () => ({ list: "products", noun: "products", count: FLOWER_PRODUCTS.length }),
  // 208 Lujain: its clothes, shoes, bags and accessories.
  clothes: () => ({ list: "products", noun: "products", count: CLOTHES_PRODUCTS.length }),
  // 209 Velours: its skincare, makeup, fragrance, body, hair and routines.
  beauty: () => ({ list: "products", noun: "products", count: BEAUTY_PRODUCTS.length }),
  // 209 Kids' clothes: Toota's pieces, gift boxes, sets and gift add-ons.
  kids: () => ({ list: "products", noun: "products", count: KIDS_PRODUCTS.length }),
  // 209 Toys
  // 209 Toot: its toys and gift boxes, the wraps and the card.
  toys: () => ({ list: "products", noun: "products", count: TOYS_PRODUCTS.length + TOYS_ADDONS.length }),
  // 210 The kits' products (decor, crochet and handmade, furniture) and their add-ons, as Leqaa's: what an app started from them gets.
  decor: () => ({ list: "products", noun: "products", count: DECOR_KIT.products.length }),
  crochet: () => ({ list: "products", noun: "products", count: CROCHET_KIT.products.length }),
  furniture: () => ({ list: "products", noun: "products", count: FURNITURE_KIT.products.length }),
  // 211 Nova: its phones, tablets, watches, audio and accessories.
  mobiles: () => ({ list: "products", noun: "products", count: MOBILES_PRODUCTS.length }),
  // 211 Nawah: its laptops, builds, monitors, parts and gaming gear.
  computers: () => ({ list: "products", noun: "products", count: COMPUTERS_PRODUCTS.length }),
  // 211 Madar: its phones, laptops, screens, audio, cameras and appliances.
  electronics: () => ({ list: "products", noun: "products", count: ELECTRONICS_PRODUCTS.length }),
};

export function demoItems(id: DemoId): DemoItems {
  return DEMO_ITEMS[id]();
}

/** An app's own main list: a type without a demo app (310, 331) names its own. */
export function mainItems(app: App): Pick<DemoItems, "list" | "noun"> {
  if (app.appType === "realty") return { list: "realty_projects", noun: "projects" };
  if (app.appType === "home_services") return { list: "home_services", noun: "services" };
  return demoItems(demoIdOf(app));
}

/**
 * The Studio template a Studio demo starts a project from: the demo's own
 * (templates = demos, the demo being its main Signature look: 223 C where
 * it has one, else A); 130 with
 * `look`, the demo's Signature look of that name (the whole app in that
 * look). The premium academy, with no template of the demo's own, starts
 * from its main look.
 */
export function studioDemoTemplate(id: StudioDemoId, look?: SignatureLook): TemplateInfo {
  // 131.20 Leqaa too (a template's demo, as the premium academy): its main look (223 C where it has one).
  // 278 Majd Motors is its template Majd's project, as the premium academy is its own.
  if (id === SHOWROOM_DEMO) return TEMPLATES.find((t) => t.id === SHOWROOM_DEMO_TEMPLATE)!;
  // 310.7 And Nasma its template's.
  if (id === REALTY_DEMO) return TEMPLATES.find((t) => t.id === REALTY_TEMPLATE_ID)!;
  const own = TEMPLATES.find((t) => t.demo === id && t.look === (look ?? (id === PREMIUM_ACADEMY_DEMO || isStoreTemplateDemo(id) ? mainLookOf(id) : undefined)));
  if (own) return own;
  return TEMPLATES.find((t) => t.demo === id && !t.look) ?? TEMPLATES.find((t) => t.id === PREMIUM_ACADEMY_TEMPLATE)!;
}

const MADE_AT = new Date("2026-01-01T00:00:00Z");

/** A regular app's pages and the built-in screens of its engine, each once. */
export function regularPageCount(engine: AppType, slugs: readonly string[]): number {
  return new Set([...slugs, ...ENGINES[engine].pages.screens]).size;
}

/**
 * The pages an app started from the demo gets, ready: its design's pages
 * and the app's own screens its engine opens (the App editor), or its
 * template's whole project, a page around each screen (Studio); 295 or
 * another of its templates' (./start-templates.ts).
 */
export function demoPageCount(id: DemoId, template?: TemplateInfo): number {
  if (!isStudioDemo(id)) return regularPageCount(demoKind(id).engine, demoDesign(id).pages.map((p) => p.slug));
  const kind = demoKind(id);
  const name = DEMO_BRANDS[id].appName;
  const app: App = { ...newApp("demo", null, MADE_AT, kind.engine, kind.vertical), section: "studio", backend: "hosted", appName: name };
  const ready = defaultLayout(app, BUILT_IN_APP_DEFAULTS, MADE_AT);
  const layout = startLayout(app, template ?? studioDemoTemplate(id), ready, MADE_AT, {
    brand: DEMO_BRANDS[id].primaryColor,
    source: itemSourcesFor(app)[0] ?? null,
    app: name,
    lang: "en",
    w: appWords("en", name),
    picture: (file: string) => `${appUrl()}/design-pictures/${file}`,
  });
  return layout.pages.length;
}

export interface DemoFacts {
  pages: number;
  items: DemoItems;
  languages: LanguageCode[];
}

const factsMade = new Map<DemoId, DemoFacts>();

/** A demo's facts, as its Pick page and "Comes with your app" show them. */
export function demoFacts(id: DemoId): DemoFacts {
  const known = factsMade.get(id);
  if (known) return known;
  const facts = { pages: demoPageCount(id), items: demoItems(id), languages: [...DEMO_BRANDS[id].languages] };
  factsMade.set(id, facts);
  return facts;
}

// ——— 130 The Studio demos' two Signature looks on /start ———

/** The looks every Studio demo offers on /start in Studio's order, its main look (the demo itself) first: 223 C, D, A, B where it has them; none for an App editor demo. */
export function startLooks(id: DemoId): readonly SignatureLook[] {
  return isStudioDemo(id) ? signatureLooksOf(id) : [];
}

/** A look's picture of its home (public/screens/`<demo>-sig-<look>-home.png`, `-dark` by night), by the demo's address. */
export function lookShotName(id: DemoId, look: SignatureLook, dark = false): string {
  return `${slugOf(id)}-sig-${look}-home${dark ? "-dark" : ""}`;
}

/**
 * The looks' pictures in public/screens, by name: every Studio demo's looks
 * (223 C, D, A and B where it has them) by day and by night, named by the demo's address (`lookShotName`:
 * `school-sig-a-home.png`, `food-delivery-sig-b-home-dark.png`), made by
 * the app (mobile/test/screenshots/signature_screenshots_test.dart);
 * tests/unit/start-picker.test.ts keeps the list and the files the same.
 */
export const LOOK_SHOTS: ReadonlySet<string> = new Set(STUDIO_DEMO_TYPES.flatMap((demo) => signatureLooksOf(demo).flatMap((look) => [lookShotName(demo, look), lookShotName(demo, look, true)])));

/** Whether a look's picture is in public/screens. */
export function hasLookShot(name: string): boolean {
  return LOOK_SHOTS.has(name);
}

/** 223 The colour a project from a demo's look starts in: the look's own main colour (RUNWAY's black, the nursery's sage), else the demo's. */
export function lookColour(id: DemoId, look: SignatureLook | null | undefined): string {
  const own = isStudioDemo(id) ? signatureDesign(id, look ?? undefined)?.project.primary : undefined;
  return own ?? DEMO_BRANDS[id].primaryColor;
}

/** The look a page's `look` asks for, when the demo offers it; null otherwise. */
export function lookOf(id: DemoId, value: unknown): SignatureLook | null {
  return typeof value === "string" && (startLooks(id) as readonly string[]).includes(value) ? (value as SignatureLook) : null;
}
// ——— end 130 ———

/**
 * Where the picker goes: the first step, a demo's page, its "Make it yours". `adding` keeps an account that has apps on the picker;
 * 130 `look` a Studio demo's chosen look, 295 `template` a template that isn't one (Raya, Maarad: ./start-templates.ts).
 */
export function pickerPath(step: { demo?: DemoId; make?: boolean; adding?: boolean; product?: PickerProduct | null; look?: SignatureLook | null; template?: string | null } = {}): string {
  const base = step.demo ? `/start/${slugOf(step.demo)}${step.make ? "/make" : ""}` : "/start";
  const query = new URLSearchParams();
  if (step.adding) query.set("new", "1");
  if (step.product && !step.demo) query.set("for", step.product);
  if (step.look && step.demo) query.set("look", step.look);
  if (step.template && step.demo) query.set("template", step.template);
  const text = query.toString();
  return text ? `${base}?${text}` : base;
}
