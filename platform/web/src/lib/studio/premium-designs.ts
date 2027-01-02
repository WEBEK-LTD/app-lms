import { appOpensScreen, sortFor } from "../pages/sources";
import type { Action, ItemSource, ScreenName, StudioEntry, StudioHeader, StudioHeaderButton, StudioHeaderStyle, StudioHeaderType, StudioNode, StudioPage, StudioStory, TabBarStyle, Translations } from "../pages/types";
import type { StudioScreens } from "./screens";
import { appWord, type AppWord } from "./app-words";
import { newNodeId } from "./elements";
import { yallappPhoto } from "./photo-food";
import type { ProjectKind, SectionContext } from "./sections";
import { DESIGN_VOICES, VOICE_FIELDS } from "./words/design-voices";

/**
 * 130.30–130.39 Studio's whole designs, premium (the owner, 14 November:
 * "Whole designs for your project (whatever the project): the templates
 * must ALL be premium"). Each of the six looks (warm, fresh, evening,
 * ocean, classic, rose: the ids projects already saved) is a complete look
 * for every kind of project: a home composed of the premium library's
 * elements (a photo cover, a hero slider with its story lines, stories,
 * a bento, glass cards, a gallery, a ticker, testimonials, the kind's live
 * card), its own colours by day and a designed night (never inverted), a
 * premium header on every page, a floating bar (a pill, the dock or glass)
 * and the system screens' premium look. The photos are the platform's own
 * free ones (CC0 or public domain, credited beside them under public/), the
 * words the app's (lib/studio/app-words.ts: Modern Standard Arabic), the
 * facts the owner's: no number, price, rating or quote is invented (250 the
 * designs show no customers' quotes; where the kind's words are the owner's
 * [brackets], a design says words/design-voices.ts DESIGN_SAMPLES), and the
 * live cards read the person's own order, ride, parcel, course or child,
 * hidden when there is none.
 */

/** 130.60 `mono` (Monochrome luxe) after the six, offered as new: ids are kept for good, the list only grows at its end. */
export const PREMIUM_DESIGN_IDS = ["warm", "fresh", "evening", "ocean", "classic", "rose", "mono"] as const;
export type PremiumDesignId = (typeof PREMIUM_DESIGN_IDS)[number];

/** A look's colours by day and by night (designed for the night, not inverted). */
export interface PremiumPalette {
  /** The main colour (buttons, highlights) and its night form. */
  brand: string;
  darkBrand: string;
  /** The second colour (rings, gradients, kickers). */
  accent: string;
  /** Deep surfaces in the brand (the brand header, a gradient's dark end) by night. */
  deep: string;
  page: string;
  darkPage: string;
  surface: string;
  darkSurface: string;
  ink: string;
  darkInk: string;
  muted: string;
  darkMuted: string;
  line: string;
  darkLine: string;
  /** The shade over photos. */
  shade: string;
  /** 130.60 Where a gradient from the main colour ends when not at the second colour (a look whose second colour is too light for white words on it). */
  gradTo?: string;
}

export const PREMIUM_PALETTES: Record<PremiumDesignId, PremiumPalette> = {
  // Golden hour: terracotta and amber on cream; by night, espresso.
  warm: { brand: "#C2410C", darkBrand: "#FB8B4B", accent: "#F59E0B", deep: "#3A1A0B", page: "#FFF7ED", darkPage: "#17100B", surface: "#FFFFFF", darkSurface: "#251A13", ink: "#2B1A10", darkInk: "#FBEFE6", muted: "#7A5F4E", darkMuted: "#C9AE9C", line: "#F1E2D3", darkLine: "#3A2A20", shade: "#1A0D05" },
  // Garden: leaf green and lime on mint; by night, a deep forest.
  fresh: { brand: "#15803D", darkBrand: "#4ADE80", accent: "#84CC16", deep: "#0E3B22", page: "#F3FAF4", darkPage: "#0A1610", surface: "#FFFFFF", darkSurface: "#11241A", ink: "#10291A", darkInk: "#E6F5EA", muted: "#557263", darkMuted: "#9DBBA8", line: "#DCEFE1", darkLine: "#1F3A2A", shade: "#06140C" },
  // After dark: violet and gold; by night, an ink sky.
  evening: { brand: "#6D28D9", darkBrand: "#A78BFA", accent: "#F5C451", deep: "#241552", page: "#F6F3FF", darkPage: "#0C0A1D", surface: "#FFFFFF", darkSurface: "#18132F", ink: "#1C1238", darkInk: "#EEEAFE", muted: "#6B6390", darkMuted: "#A9A1D0", line: "#E6E0FA", darkLine: "#2C2550", shade: "#0B0720" },
  // Clear water: sea blue and aqua; by night, the deep sea.
  ocean: { brand: "#0369A1", darkBrand: "#38BDF8", accent: "#22D3EE", deep: "#0A3350", page: "#F0F8FF", darkPage: "#06131D", surface: "#FFFFFF", darkSurface: "#0D2232", ink: "#0B2537", darkInk: "#E3F2FB", muted: "#4F6B80", darkMuted: "#93B3C8", line: "#D8EAF5", darkLine: "#1A3549", shade: "#021019" },
  // Editorial: ink and gold on paper; by night, gold on ink.
  classic: { brand: "#0E0D24", darkBrand: "#E3C77A", accent: "#C8A24A", deep: "#1B1A2E", page: "#FBF8F2", darkPage: "#0F0E17", surface: "#FFFFFF", darkSurface: "#1B1A26", ink: "#0E0D24", darkInk: "#F4EFE6", muted: "#6A6658", darkMuted: "#B4AE9E", line: "#E7DFCF", darkLine: "#2D2B3A", shade: "#07060F" },
  // Bloom: rose and coral on blush; by night, plum.
  rose: { brand: "#BE185D", darkBrand: "#F472B6", accent: "#FB7185", deep: "#4A1030", page: "#FFF5F7", darkPage: "#1A0B13", surface: "#FFFFFF", darkSurface: "#29121F", ink: "#3B0A24", darkInk: "#FCE7EF", muted: "#8A5A70", darkMuted: "#D4A5BA", line: "#F8DCE6", darkLine: "#45213A", shade: "#1F0612" },
  // 130.60 Monochrome luxe: ink and bone with one accent, an electric citron; by night, bone and citron on true black.
  mono: { brand: "#111111", darkBrand: "#E2FF3D", accent: "#E2FF3D", deep: "#050505", page: "#F2EEE6", darkPage: "#0A0A0A", surface: "#FBF9F4", darkSurface: "#161616", ink: "#111111", darkInk: "#F2EEE6", muted: "#6B675F", darkMuted: "#9C978D", line: "#DCD6CA", darkLine: "#2A2A2A", shade: "#050505", gradTo: "#3A3A3A" },
};

/** Each look's floating bar: a pill, the dock or glass, in its own colours by day and by night. */
export const PREMIUM_BARS: Record<PremiumDesignId, TabBarStyle> = {
  warm: { design: "float", background: "#2B1A10", dark_background: "#F6E7DA", active: "#E8622A", dark_active: "#C2410C", inactive: "#E9D6C6", dark_inactive: "#6B5446", radius: 24, margin: 14, labels: "active" },
  fresh: { design: "glass", background: "#FFFFFF", dark_background: "#11241A", active: "#15803D", dark_active: "#4ADE80", inactive: "#557263", dark_inactive: "#9DBBA8", radius: 26, margin: 12, labels: "always" },
  evening: { design: "dock", background: "#1C1238", dark_background: "#241C48", active: "#F5C451", dark_active: "#F5C451", inactive: "#B9B0E0", dark_inactive: "#8E86B8", margin: 14 },
  ocean: { design: "glass", background: "#FFFFFF", dark_background: "#0D2232", active: "#0369A1", dark_active: "#38BDF8", inactive: "#4F6B80", dark_inactive: "#93B3C8", radius: 28, margin: 12, labels: "active" },
  classic: { design: "dock", background: "#0E0D24", dark_background: "#F4EFE6", active: "#C8A24A", dark_active: "#0E0D24", inactive: "#B4AE9E", dark_inactive: "#6A6658", margin: 14 },
  rose: { design: "float", background: "#FFFFFF", dark_background: "#29121F", active: "#BE185D", dark_active: "#F472B6", inactive: "#8A5A70", dark_inactive: "#D4A5BA", radius: 24, margin: 14, labels: "active" },
  // 130.60 The ink dock with the open tab in citron; by night graphite.
  mono: { design: "dock", background: "#111111", dark_background: "#1E1E1E", active: "#E2FF3D", dark_active: "#E2FF3D", inactive: "#8F8B82", dark_inactive: "#8F8B82", margin: 16 },
};

/** Each look's home header (its other pages take the look's page header, THEME_CHROME). */
export const PREMIUM_HOME_HEADERS: Record<PremiumDesignId, StudioHeaderStyle> = { warm: "photo", fresh: "large", evening: "glass", ocean: "search", classic: "large", rose: "brand", mono: "brand" };

/** 130.60 The designs Studio marks as new in its list of whole designs. */
export const NEW_PREMIUM_DESIGNS: readonly PremiumDesignId[] = ["mono"];

/**
 * 130.60 What a design sets for an academy's course screens (Config.screens: the courses' card in the lists and a
 * course's page), applied with the whole project; the six before it keep the project's own.
 */
export const PREMIUM_COURSE_SCREENS: Partial<Record<PremiumDesignId, Pick<StudioScreens, "course_card" | "course_page">>> = {
  // Each course a full photo with its name over it, nearly square; its page a tall photo with the facts on it and the purchase on glass.
  mono: { course_card: { style: "cover", radius: 6, hide: [] }, course_page: { cover: "full", bar: "glass", first_tab: "overview", hide: [] } },
};

export function isPremiumDesign(id: string): id is PremiumDesignId {
  return (PREMIUM_DESIGN_IDS as readonly string[]).includes(id);
}

/** 130.60 The display face (bundled in the app) and the mono face of figures and small print. */
export const DISPLAY_FONT = "Bricolage Grotesque";
export const MONO_FONT = "JetBrains Mono";

// ——— Each kind's photos, words, links and live card ———

export type Pack = "Ac" | "In" | "St" | "Re" | "Bo" | "Cl" | "Fi" | "Se" | "Es" | "Ne" | "Ev" | "Ch" | "De" | "Fo" | "Ma" | "Ri" | "Ta" | "Sc" | "Tr" | "Cs" | "Rc" | "Ge";
export type Field = "Kicker" | "Headline" | "Line" | "Cta" | "S1" | "S2" | "S3" | "S4" | "List" | "Ticker";
type Live = "learning" | "school" | "food_order" | "market_order" | "shipment" | "ride" | "recent";

interface KindPack {
  pack: Pack;
  /** The cover, then a photo for each of the four stories and tiles: the platform's own, CC0 or public domain (public/stories, demo-photos, demo-screens, travel-photos; 247.8 clinic-photos, fitness-photos, rides-photos; 260 B showroom-photos). */
  photos: readonly [string, string, string, string, string];
  /** 243 More of the kind's photos (CC0 or public domain), so each design opens on its own cover: a design takes five of `photos` and these, from its own place in the list. */
  more?: readonly string[];
  /** 243 The design's own words, by the pack's app word (made by designedPack). */
  voice?: ReadonlyMap<AppWord, Record<Lang, string>>;
  /** The main button's screen, the first the app opens. */
  main: readonly ScreenName[];
  /** What each story and tile opens. */
  opens: readonly [ScreenName | null, ScreenName | null, ScreenName | null, ScreenName | null];
  icons: readonly [string, string, string, string];
  /** Words borrowed from another kind's. */
  from?: Partial<Record<Field, Pack>>;
  steps?: readonly [AppWord, AppWord, AppWord];
  live?: Live;
}

const S = "/stories";
const PACKS: Record<Pack, KindPack> = {
  Ac: { pack: "Ac", photos: ["/demo-screens/rawaq-library.jpg", `${S}/academy/academy-live.jpg`, "/stories/school/school-teacher.jpg", `${S}/multi-vendor/zad-cafe.jpg`, `${S}/academy/academy-graduation.jpg`], more: ["/stories/computers/computers-desk.jpg", "/stories/decor/decor-reading.jpg"], main: ["courses"], opens: ["courses", "my_courses", "my_courses", "my_courses"], icons: ["menu_book", "play_circle", "quiz", "workspace_premium"], live: "learning" },
  In: { pack: "In", photos: [`${S}/school/school-teacher.jpg`, `${S}/academy/academy-live.jpg`, "/demo-screens/rawaq-library.jpg", `${S}/multi-vendor/zad-cafe.jpg`, `${S}/academy/academy-graduation.jpg`], more: ["/stories/computers/computers-desk.jpg", `${S}/school/school-graduation-1.jpg`], main: ["teachers", "courses"], opens: ["teachers", "courses", "my_courses", "favorites"], icons: ["groups", "menu_book", "play_circle", "favorite"], live: "learning" },
  St: { pack: "St", photos: [`${S}/delivery/delivery-shop-owner.jpg`, `${S}/multi-vendor/zad-market-aisle.jpg`, "/demo-photos/home.jpg", "/demo-photos/drinks.jpg", "/demo-photos/croissants.jpg"], more: ["/stories/clothes/clothes-rack.jpg", "/stories/flowers/flowers-shop.jpg", "/stories/decor/decor-vases.jpg"], main: ["search", "cart"], opens: ["search", "favorites", "search", "search"], icons: ["shopping_bag", "favorite", "redeem", "bolt"], live: "recent" },
  Re: { pack: "Re", photos: [`${S}/multi-vendor/zad-cafe.jpg`, "/demo-screens/sofra-mezze.jpg", "/demo-photos/kofta.jpg", "/demo-photos/croissants.jpg", "/demo-photos/drinks.jpg"], more: ["/demo-photos/shish-tawook.jpg", "/demo-photos/baba-ghanoush.jpg", "/demo-photos/penne-arrabbiata.jpg"], main: ["search", "cart"], opens: ["search", "favorites", "orders", "orders"], icons: ["restaurant_menu", "favorite", "storefront", "local_shipping"], live: "recent" },
  Bo: { pack: "Bo", photos: [`${S}/multi-vendor/zad-cafe.jpg`, `${S}/academy/academy-live.jpg`, "/travel-photos/suite.jpg", "/travel-photos/city.jpg", "/travel-photos/room.jpg"], more: ["/stories/beauty/beauty-bath.jpg", "/stories/beauty/beauty-candle.jpg"], main: ["services"], opens: ["services", "services", "appointments", "messages"], icons: ["event_available", "calendar_month", "schedule", "chat"] },
  Cl: { pack: "Cl", photos: ["/clinic-photos/dental-chair.jpg", "/clinic-photos/stethoscope.jpg", "/clinic-photos/consultation.jpg", "/clinic-photos/dental-tools.jpg", "/clinic-photos/dental-model.jpg"], main: ["services"], opens: ["services", "services", "appointments", null], icons: ["stethoscope", "event_available", "calendar_month", "info"] },
  Fi: { pack: "Fi", photos: ["/fitness-photos/strength.jpg", "/fitness-photos/dumbbells.jpg", "/fitness-photos/lockers.jpg", "/fitness-photos/pull-ups.jpg", "/fitness-photos/boxing.jpg"], main: ["classes", "services"], opens: ["classes", "memberships", "classes", null], icons: ["fitness_center", "card_membership", "calendar_month", "emoji_events"] },
  Se: { pack: "Se", photos: [`${S}/academy/academy-live.jpg`, "/demo-photos/home.jpg", `${S}/delivery/delivery-shop-owner.jpg`, `${S}/multi-vendor/zad-cafe.jpg`, "/travel-photos/city.jpg"], more: ["/stories/computers/computers-desk.jpg", "/stories/electronics/electronics-desk.jpg", "/travel-photos/skyline.jpg"], main: ["services"], opens: ["services", "services", "appointments", "messages"], icons: ["category", "calendar_month", "schedule", "chat"] },
  Es: { pack: "Es", photos: ["/travel-photos/suite.jpg", "/travel-photos/room.jpg", "/travel-photos/skyline.jpg", "/travel-photos/city.jpg", "/travel-photos/oia.jpg"], more: ["/stories/furniture/furniture-home.jpg", "/stories/furniture/furniture-terrace.jpg", "/stories/decor/decor-room.jpg", "/stories/furniture/furniture-hero.jpg"], main: ["favorites", "search"], opens: ["search", "favorites", "search", "messages"], icons: ["home_work", "bookmark", "location_on", "call"] },
  Ne: { pack: "Ne", photos: ["/travel-photos/city.jpg", `${S}/rides/rides-night-city.jpg`, "/travel-photos/skyline.jpg", `${S}/multi-vendor/zad-market-aisle.jpg`, "/demo-screens/nakhla-school.jpg"], more: ["/stories/decor/decor-reading.jpg", "/stories/electronics/electronics-phone.jpg"], main: ["articles"], opens: ["articles", "articles", "bookmarks", "search"], icons: ["newspaper", "trending_up", "bookmark", "category"] },
  Ev: { pack: "Ev", photos: [`${S}/school/school-graduation-1.jpg`, `${S}/multi-vendor/zad-cafe.jpg`, "/travel-photos/beach.jpg", `${S}/rides/rides-night-city.jpg`, `${S}/academy/academy-graduation.jpg`], more: ["/stories/kids/kids-party.jpg", "/stories/flowers/flowers-table.jpg"], main: ["events"], opens: ["events", "tickets", "favorites", "events"], icons: ["event", "confirmation_number", "bookmark", "calendar_month"] },
  Ch: { pack: "Ch", photos: [`${S}/multi-vendor/zad-market-aisle.jpg`, `${S}/delivery/delivery-boxes.jpg`, `${S}/school/school-teacher.jpg`, "/demo-photos/toast-bread.jpg", "/demo-photos/tomatoes.jpg"], more: ["/stories/kids/kids-school.jpg", "/demo-photos/yellow-lentils.jpg"], main: ["campaigns"], opens: ["campaigns", "campaigns", "my_donations", "notifications"], icons: ["volunteer_activism", "favorite", "receipt_long", "campaign"] },
  De: { pack: "De", photos: [`${S}/delivery/delivery-boxes.jpg`, `${S}/delivery/delivery-shop-owner.jpg`, `${S}/rides/rides-night-city.jpg`, "/travel-photos/city.jpg", "/demo-photos/home.jpg"], more: ["/stories/rides/rides-driver.jpg", "/travel-photos/skyline.jpg"], main: ["send_parcel"], opens: ["send_parcel", "shipments", "send_parcel", "messages"], icons: ["send", "local_shipping", "package_2", "help"], from: {}, steps: ["stepOne", "stepTwo", "stepThree"], live: "shipment" },
  Fo: { pack: "Fo", photos: ["/demo-screens/sofra-mezze.jpg", "/demo-photos/kofta.jpg", "/demo-photos/penne-arrabbiata.jpg", "/demo-photos/croissants.jpg", "/demo-photos/drinks.jpg"], more: ["/demo-photos/shish-tawook.jpg", "/demo-photos/baba-ghanoush.jpg", `${S}/multi-vendor/zad-cafe.jpg`], main: ["restaurants"], opens: ["restaurants", "restaurants", "restaurants", "restaurants"], icons: ["restaurant", "restaurant_menu", "storefront", "local_offer"], steps: ["foodStepOne", "foodStepTwo", "foodStepThree"], live: "food_order" },
  Ma: { pack: "Ma", photos: [`${S}/multi-vendor/zad-market-aisle.jpg`, "/demo-photos/oranges.jpg", "/demo-photos/croissants.jpg", "/demo-photos/dairy.jpg", "/demo-photos/pantry.jpg"], more: ["/demo-photos/bananas.jpg", "/demo-photos/eggs.jpg", "/demo-photos/tomatoes.jpg"], main: ["restaurants"], opens: ["restaurants", "restaurants", "restaurants", "restaurants"], icons: ["grocery", "storefront", "shopping_cart", "inventory_2"], live: "market_order" },
  Ri: { pack: "Ri", photos: [`${S}/rides/rides-night-city.jpg`, `${S}/rides/rides-backseat.jpg`, `${S}/rides/rides-driver.jpg`, "/travel-photos/city.jpg", "/travel-photos/skyline.jpg"], more: [`${S}/rides/rides-waiting.jpg`, "/rides-photos/night-ride.jpg"], main: ["ride"], opens: ["ride", "my_rides", "ride", "messages"], icons: ["directions_car", "route", "location_on", "help"], live: "ride" },
  Ta: { pack: "Ta", photos: [`${S}/rides/rides-backseat.jpg`, `${S}/rides/rides-driver.jpg`, `${S}/rides/rides-night-city.jpg`, `${S}/rides/rides-waiting.jpg`, "/travel-photos/city.jpg"], more: ["/travel-photos/skyline.jpg", "/rides-photos/yellow-cab.jpg"], main: ["ride"], opens: ["ride", "my_rides", "ride", "messages"], icons: ["local_taxi", "route", "location_on", "help"], from: { S1: "Ri", S2: "Ri", S3: "Ri", S4: "Ri", List: "Ri" }, steps: ["pdRiStep1", "pdRiStep2", "pdRiStep3"], live: "ride" },
  Sc: { pack: "Sc", photos: ["/demo-screens/nakhla-school.jpg", `${S}/school/school-teacher.jpg`, `${S}/school/school-graduation-1.jpg`, `${S}/academy/academy-graduation.jpg`, "/demo-screens/rawaq-library.jpg"], more: ["/stories/kids/kids-school.jpg", `${S}/academy/academy-live.jpg`], main: ["school"], opens: ["school", "school", "school", "school"], icons: ["newspaper", "schedule", "task_alt", "photo_library"], live: "school" },
  Tr: { pack: "Tr", photos: ["/demo-screens/safra-caldera.jpg", "/travel-photos/oia.jpg", "/travel-photos/beach.jpg", "/travel-photos/suite.jpg", "/travel-photos/skyline.jpg"], more: ["/travel-photos/room.jpg", "/travel-photos/city.jpg"], main: ["stays", "explore"], opens: ["stays", "flights", "trips", "saved"], icons: ["bed", "flight", "luggage", "bookmark"] },
  // 260 B A car showroom: its cars on the platform's CC0 photos (public/showroom-photos), the cars, the cars for rent, selling your car and the saved cars.
  Cs: { pack: "Cs", photos: ["/showroom-photos/porsche-rain.jpg", "/showroom-photos/mercedes-silhouette.jpg", "/showroom-photos/audi-allroad.jpg", "/showroom-photos/defender.jpg", "/showroom-photos/bmw-m4.jpg"], more: ["/showroom-photos/camaro.jpg", "/showroom-photos/porsche-964.jpg", "/showroom-photos/showroom-hall.jpg"], main: ["showroom_cars"], opens: ["showroom_cars", "showroom_rent", "showroom_sell", "showroom_saved"], icons: ["directions_car", "key", "sell", "favorite"] },
  // 310 A real estate company: its projects on the pictures made for Yallapp (public/realty-photos), the projects, the search, the homes kept and the person's own.
  Rc: { pack: "Rc", photos: ["/realty-photos/tower.jpg", "/realty-photos/compound.jpg", "/realty-photos/living.jpg", "/realty-photos/villa.jpg", "/realty-photos/balcony.jpg"], more: ["/realty-photos/villa-front.jpg", "/realty-photos/kitchen.jpg", "/realty-photos/bedroom.jpg"], main: ["realty_home"], opens: ["realty_home", "realty_search", "realty_saved", "my_realty"], icons: ["apartment", "search", "favorite", "key"] },
  Ge: { pack: "Ge", photos: ["/travel-photos/city.jpg", `${S}/multi-vendor/zad-cafe.jpg`, "/travel-photos/skyline.jpg", "/travel-photos/beach.jpg", "/travel-photos/oia.jpg"], main: [], opens: [null, null, null, null], icons: ["info", "category", "photo_library", "call"] },
};

/** Every photo the designs use, for the gallery and the licence check (each CC0 or public domain, credited under public/). */
export const PREMIUM_DESIGN_PHOTOS: readonly string[] = [...new Set(Object.values(PACKS).flatMap((p) => [...p.photos, ...(p.more ?? [])]))];

/**
 * 243 The kinds whose seven designs each have their own photos, words and
 * pages (the Studio audit's #4 and #5): each design opens on its own cover
 * from the kind's photos and speaks in its own voice (words/design-voices.ts),
 * and its pages after the home are the app's own screens in its look
 * (lib/studio/designs.ts). A clinic and a gym aren't here: they have their
 * own photos (247.8) but not yet their designs' own words and pages.
 */
export const DESIGNED_PACKS: ReadonlySet<Pack> = new Set<Pack>(["Ac", "In", "Sc", "St", "Re", "Bo", "Se", "Es", "Ne", "Ev", "Ch", "De", "Fo", "Ma", "Ri", "Ta", "Tr"]);

/** 243 Whether the kind's designs each have their own photos, words and pages. */
export function isDesignedKind(kind: ProjectKind | null): boolean {
  return !!kind && DESIGNED_PACKS.has(packOf(kind).pack);
}

/** 243 The kind's pack as `design` draws it: five photos from its own place in the kind's photos, and its own words. */
export function designedPack(p: KindPack, design: PremiumDesignId): KindPack {
  if (!DESIGNED_PACKS.has(p.pack)) return p;
  const pool = [...p.photos, ...(p.more ?? [])];
  const at = PREMIUM_DESIGN_IDS.indexOf(design);
  const photos = [0, 1, 2, 3, 4].map((i) => pool[(at + i) % pool.length]!) as unknown as KindPack["photos"];
  const said = design === "warm" ? undefined : DESIGN_VOICES[p.pack]?.[design];
  if (!said) return { ...p, photos };
  const voice = new Map<AppWord, Record<Lang, string>>();
  VOICE_FIELDS.forEach((field, i) => voice.set(packWord(p, field), { en: said.en[i]!, ar: said.ar[i]!, tr: said.tr[i]! }));
  return { ...p, photos, voice };
}

/** 331 A home services company: the words and the photos of services (this gallery's are CC0 alone; its template Osta has its own), on its own screens. */
const HOME_SERVICES: KindPack = { ...PACKS.Se, main: ["hs_home"], opens: ["hs_home", "hs_home", "hs_orders", "messages"], icons: ["category", "receipt_long", "schedule", "chat"] };

/** The kind's words, photos, links and live card; a project without a kind gets the general ones. */
export function packOf(kind: ProjectKind | null): KindPack {
  if (!kind) return PACKS.Ge;
  switch (kind.type) {
    case "lms":
      return kind.vertical === "instructors" ? PACKS.In : PACKS.Ac;
    case "store":
      return kind.vertical === "restaurant" ? PACKS.Re : PACKS.St;
    case "booking":
      return kind.vertical === "clinic" ? PACKS.Cl : kind.vertical === "fitness" ? PACKS.Fi : kind.vertical === "services" ? PACKS.Se : PACKS.Bo;
    case "real_estate":
      return PACKS.Es;
    case "news":
      return PACKS.Ne;
    case "events":
      return PACKS.Ev;
    case "donations":
      return PACKS.Ch;
    case "delivery":
      return PACKS.De;
    case "food":
      return kind.vertical === "marketplace" ? PACKS.Ma : PACKS.Fo;
    case "rides":
      return kind.vertical === "taxi" ? PACKS.Ta : PACKS.Ri;
    case "school":
      return PACKS.Sc;
    case "travel":
      return PACKS.Tr;
    case "car_showroom":
      return PACKS.Cs;
    case "realty":
      return PACKS.Rc;
    case "home_services":
      return HOME_SERVICES;
    default:
      return PACKS.Ge;
  }
}

/** The pack's app word for a field (some kinds borrow another's). */
export function packWord(p: KindPack, field: Field): AppWord {
  return `pd${p.from?.[field] ?? p.pack}${field}` as AppWord;
}

export function packSteps(p: KindPack): readonly [AppWord, AppWord, AppWord] {
  return p.steps ?? ([`pd${p.pack}Step1`, `pd${p.pack}Step2`, `pd${p.pack}Step3`] as unknown as readonly [AppWord, AppWord, AppWord]);
}

/** The first photo of the kind (the system screens' photo look and the gallery's cover); 243 of the design's own photos. */
export function premiumCoverPath(kind: ProjectKind | null, design?: PremiumDesignId): string {
  const p = packOf(kind);
  return (design ? designedPack(p, design) : p).photos[0];
}

// ——— The parts ———

export const LANGS = ["en", "ar", "tr"] as const;
export type Lang = (typeof LANGS)[number];
export const pad = (top: number, end: number, bottom = top, start = end) => ({ top, end, bottom, start });

/** What a design writes with: the kind, the look's colours and the app's words in the dashboard's language with the others as translations. */
export interface Maker {
  ctx: SectionContext;
  kind: ProjectKind | null;
  p: KindPack;
  c: PremiumPalette;
  id: () => string;
  lang: Lang;
  /** An app word in the language written, with its translations under `field`. */
  say: (word: AppWord, field?: string) => { value: string; translations: Translations };
  photo: (i: number) => string | null;
  /** What a story or tile opens; the main button's. */
  opens: (i: number) => Action | null;
  main: Action | null;
  /** The chat with the owner, where the app has it. */
  contact: Action | null;
}

function maker(ctx: SectionContext, kind: ProjectKind | null, design: PremiumDesignId): Maker {
  return makerOf(ctx, kind, PREMIUM_PALETTES[design], design);
}

/** 130.62 What a page is written with in any palette (a landing template's, in the project's own colour); 243 a design's own photos and words. */
export function makerOf(ctx: SectionContext, kind: ProjectKind | null, palette: PremiumPalette, design?: PremiumDesignId): Maker {
  const p = design ? designedPack(packOf(kind), design) : packOf(kind);
  const lang: Lang = ctx.lang ?? "en";
  const app = ctx.app ?? "";
  const word = (l: Lang, w: AppWord) => {
    const own = p.voice?.get(w)?.[l];
    return own !== undefined ? own.replaceAll("{app}", app || appWord(l, "pdGeKicker", "")) : appWord(l, w, app || appWord(l, "pdGeKicker", ""));
  };
  const say = (w: AppWord, field = "text") => {
    const translations: Translations = {};
    for (const l of LANGS) if (l !== lang) translations[l] = { [field]: word(l, w) };
    return { value: word(lang, w), translations };
  };
  const screenAction = (screen: ScreenName | null | undefined): Action | null => {
    if (!screen) return null;
    if (kind && !appOpensScreen({ appType: kind.type, vertical: kind.vertical }, screen)) return null;
    return { type: "screen", screen };
  };
  // Screens only, never another page: a page stands on its own (kept as a template, applied alone).
  const main = p.main.map(screenAction).find(Boolean) ?? null;
  return {
    ctx,
    kind,
    p,
    c: palette,
    id: () => (ctx.newId ?? newNodeId)(),
    lang,
    say,
    photo: (i) => yallappPhoto(ctx, p.photos[i]!),
    opens: (i) => screenAction(p.opens[i]),
    contact: screenAction("messages"),
    main,
  };
}

/** A text node with its translations. */
export function text(m: Maker, word: AppWord, look: Partial<StudioNode>): StudioNode {
  const s = m.say(word);
  return { id: m.id(), type: "text", text: s.value, translations: s.translations, ...look };
}

export const inkOf = (m: Maker) => ({ color: m.c.ink, dark_color: m.c.darkInk });
export const mutedOf = (m: Maker) => ({ color: m.c.muted, dark_color: m.c.darkMuted });
export const surfaceOf = (m: Maker) => ({ background: m.c.surface, dark_background: m.c.darkSurface });
export const rise = (delay = 0): StudioNode["motion"] => ({ enter: "slide_up", duration_ms: 520, ...(delay ? { delay_ms: delay } : {}) });

/** A section's title, with "See all" opening `action`. */
export function head(m: Maker, word: AppWord, action: Action | null, look: { size?: number; top?: number; serif?: boolean } = {}): StudioNode {
  const children: StudioNode[] = [text(m, word, { width: "fill", max_lines: 1, font: { size: look.size ?? 20, weight: 800, letter_spacing: -0.3 }, ...inkOf(m) })];
  if (action) children.push(text(m, "seeAll", { font: { size: 13, weight: 700 }, color: m.c.brand, dark_color: m.c.darkBrand, action }));
  const name = m.say(word).value;
  return { id: m.id(), type: "row", name, cross: "end", gap: 10, padding: pad(look.top ?? 24, 20, 12, 20), children };
}

/** A button: filled in `background` or outlined. */
export function button(m: Maker, word: AppWord, action: Action | null, look: { background?: string; darkBackground?: string; color?: string; darkColor?: string; outline?: string; height?: number; icon?: string } = {}): StudioNode {
  const s = m.say(word);
  return {
    id: m.id(),
    type: "button",
    text: s.value,
    translations: s.translations,
    width: "hug",
    height: look.height ?? 46,
    radius: (look.height ?? 46) / 2,
    background: look.outline ? m.c.page : (look.background ?? "#FFFFFF"),
    ...(look.outline ? { dark_background: m.c.darkPage } : {}),
    ...(look.darkBackground ? { dark_background: look.darkBackground } : {}),
    color: look.color ?? m.c.ink,
    ...(look.darkColor ? { dark_color: look.darkColor } : {}),
    ...(look.outline ? { border_color: look.outline, border_width: 1.5 } : {}),
    ...(look.icon ? { icon: look.icon, icon_position: "end" as const, icon_size: 18 } : {}),
    font: { size: 14, weight: 800 },
    padding: pad(0, 22),
    ...(action ? { action } : {}),
  };
}

/** The kind's live card: the person's own order, ride, parcel, course or child; nothing without one, or signed out. */
export function liveCard(m: Maker, margin = pad(14, 16, 0, 16)): StudioNode[] {
  const { c } = m;
  const signedIn = { visibility: "signed_in" as const, margin };
  switch (m.p.live) {
    case "learning":
      return [{ id: m.id(), type: "learning", learning: { section: "continue", style: "photo" }, ...signedIn, height: 220, radius: 26, background: c.brand, dark_background: c.deep, color: "#FFFFFF" }];
    case "school":
      return [
        { id: m.id(), type: "school", school: { section: "children" }, ...signedIn },
        { id: m.id(), type: "school", school: { section: "today" }, ...signedIn, radius: 24, ...surfaceOf(m), shadow: "light" },
      ];
    case "food_order":
    case "market_order":
      return [{ id: m.id(), type: "live_status", live_status: { source: m.p.live }, ...signedIn, radius: 22, background: c.brand, dark_background: c.deep, color: "#FFFFFF", padding: pad(12, 14) }];
    case "shipment":
      return [{ id: m.id(), type: "tracking", tracking: { kind: "shipment" }, ...signedIn, radius: 22, ...surfaceOf(m), ...inkOf(m), shadow: "light", padding: pad(14, 14) }];
    case "ride":
      return [{ id: m.id(), type: "tracking", tracking: { kind: "ride", style: "driver" }, ...signedIn, image_url: yallappPhoto(m.ctx, "/stories/rides/rides-driver.jpg"), radius: 22, background: c.deep, dark_background: c.deep, color: "#FFFFFF", padding: pad(12, 12) }];
    case "recent":
      // The products this person opened lately, kept on their phone (none: nothing).
      return m.ctx.source === "products" ? items(m, "row", { recent: true, limit: 4, title: null }) : [];
    default:
      return [];
  }
}

/** 130.60 `poster`: a tall photo in black and white with the title in capitals under it. */
export type CardLook = "photo" | "tall" | "grid" | "row" | "editorial" | "round" | "poster";

/** The app's main list in the look's cards; none when the project has no list. */
export function items(m: Maker, look: CardLook, o: { title?: AppWord | null; limit?: number; recent?: boolean } = {}): StudioNode[] {
  const source = m.ctx.source;
  if (!source) return [];
  const { c } = m;
  const title = (size: number, lines = 1): StudioNode => ({ id: m.id(), type: "text", bind: "title", max_lines: lines, font: { size, weight: 800 }, ...inkOf(m) });
  const sub: StudioNode = { id: m.id(), type: "text", bind: "subtitle", max_lines: 1, font: { size: 12.5 }, ...mutedOf(m) };
  const image = (height: number, radius: number, extra: Partial<StudioNode> = {}): StudioNode => ({ id: m.id(), type: "image", bind: "image", width: "fill", height, radius, fit: "cover", ...extra });
  let card: StudioNode;
  let layout: "carousel" | "grid" | "list" = "carousel";
  let columns: number | undefined;
  switch (look) {
    case "photo":
      card = { id: m.id(), type: "column", width: 220, radius: 24, ...surfaceOf(m), shadow: "light", children: [image(146, 0), { id: m.id(), type: "column", gap: 3, padding: pad(12, 14), children: [title(15), sub] }] };
      break;
    case "tall":
      card = { id: m.id(), type: "column", width: 200, gap: 10, children: [image(250, 26), { id: m.id(), type: "column", gap: 2, padding: pad(0, 4), children: [title(16), sub] }] };
      break;
    case "poster":
      card = {
        id: m.id(),
        type: "column",
        width: 228,
        gap: 10,
        children: [
          image(304, 4, { tone: "mono" }),
          {
            id: m.id(),
            type: "column",
            gap: 3,
            children: [
              { id: m.id(), type: "text", bind: "title", max_lines: 1, font: { size: 14, weight: 800, letter_spacing: 0.8, uppercase: true }, ...inkOf(m) },
              { id: m.id(), type: "text", bind: "subtitle", max_lines: 1, font: { size: 12, family: MONO_FONT }, ...mutedOf(m) },
            ],
          },
        ],
      };
      break;
    case "round":
      card = { id: m.id(), type: "column", width: 190, gap: 10, padding: pad(10, 10), radius: 30, ...surfaceOf(m), children: [image(170, 22), { id: m.id(), type: "column", gap: 2, padding: pad(0, 6, 6, 6), children: [title(15), sub] }] };
      break;
    case "grid":
      layout = "grid";
      columns = 2;
      card = { id: m.id(), type: "column", radius: 22, ...surfaceOf(m), border_color: c.line, dark_border_color: c.darkLine, border_width: 1, children: [image(124, 0), { id: m.id(), type: "column", gap: 2, padding: pad(10, 12), children: [title(14), sub] }] };
      break;
    case "editorial":
      layout = "list";
      card = {
        id: m.id(),
        type: "row",
        gap: 14,
        cross: "center",
        padding: pad(14, 0),
        border_color: c.line,
        dark_border_color: c.darkLine,
        children: [
          { id: m.id(), type: "column", width: "fill", gap: 4, children: [title(18, 2), sub] },
          { id: m.id(), type: "image", bind: "image", width: 92, height: 92, radius: 6, fit: "cover" },
        ],
      };
      break;
    case "row":
      layout = "list";
      card = {
        id: m.id(),
        type: "row",
        gap: 12,
        cross: "center",
        radius: 20,
        padding: pad(10, 10),
        ...surfaceOf(m),
        children: [
          { id: m.id(), type: "image", bind: "image", width: 68, height: 68, radius: 16, fit: "cover" },
          { id: m.id(), type: "column", width: "fill", gap: 3, children: [title(15), sub] },
          { id: m.id(), type: "icon", icon: "chevron_right", icon_size: 22, color: c.muted, dark_color: c.darkMuted },
        ],
      };
      break;
  }
  const list: StudioNode = {
    id: m.id(),
    type: "items",
    source: source as ItemSource,
    layout,
    ...(columns ? { columns } : {}),
    gap: layout === "list" ? (look === "editorial" ? 0 : 10) : 14,
    padding: pad(0, 16, 4, 16),
    query: { limit: o.limit ?? 6, category_id: null, featured: false, sort: sortFor(source as ItemSource, "popular"), ids: [] },
    ...(o.recent ? { recent: true } : {}),
    card,
    motion: rise(),
  };
  const word = o.title === undefined ? packWord(m.p, "List") : o.title;
  return word ? [head(m, word, m.main), list] : [list];
}

/** The four stories: the kind's photos in rings, each opening its screen. */
export function stories(m: Maker, ring: StudioStory["ring"] = "auto", size = 70): StudioNode {
  const slides: StudioStory[] = [1, 2, 3, 4].map((i) => {
    const s = m.say(packWord(m.p, `S${i}` as Field), "heading");
    const action = m.opens(i - 1);
    return { image_url: m.photo(i), heading: s.value, subheading: null, action, translations: s.translations, ring, ...(ring === "highlight" ? { ring_color: m.c.accent } : {}), ...(m.photo(i) ? {} : { icon: m.p.icons[i - 1], color: m.c.brand }) };
  });
  return { id: m.id(), type: "stories", interval_ms: 5000, stories: { size }, color: m.c.ink, dark_color: m.c.darkInk, padding: pad(16, 16, 6, 16), slides };
}

/** A bento of the kind's four photos (or its icons on the look's gradients), each opening its screen. */
export function bento(m: Maker, o: { caption?: "plain" | "glass"; photos?: boolean; row?: number } = {}): StudioNode {
  const sizes = ["large", "small", "small", "wide"] as const;
  const to = m.c.gradTo ?? m.c.accent;
  const grads = [
    { from: m.c.brand, to, angle: 135 },
    { from: m.c.deep, to: m.c.brand, angle: 160 },
    { from: to, to: m.c.brand, angle: 200 },
    { from: m.c.ink, to: m.c.deep, angle: 120 },
  ];
  const entries: StudioEntry[] = [1, 2, 3, 4].map((i) => {
    const s = m.say(packWord(m.p, `S${i}` as Field), "title");
    const photo = o.photos !== false ? m.photo(i) : null;
    const action = m.opens(i - 1);
    return { title: s.value, translations: s.translations, size: sizes[i - 1], icon: m.p.icons[i - 1], ...(photo ? { image_url: photo } : { gradient: grads[i - 1] }), ...(action ? { action } : {}) };
  });
  return { id: m.id(), type: "bento", columns: 2, gap: 10, radius: 24, bento: { caption: o.caption ?? "glass", row: o.row ?? 108 }, margin: pad(0, 16, 4, 16), entries, motion: rise() };
}

/** Quotes from customers: the owner's to write, in [brackets], no stars made up. */
export function testimonials(m: Maker, style: "carousel" | "stacked" = "carousel"): StudioNode[] {
  const quote = (t: AppWord): StudioEntry => {
    const a = m.say(t, "text");
    const name = m.say("reviewName", "title");
    const role = m.say("pdQuoteRole", "subtitle");
    const translations: Translations = {};
    for (const l of Object.keys(a.translations)) translations[l] = { ...a.translations[l], ...name.translations[l], ...role.translations[l] };
    return { text: a.value, title: name.value, subtitle: role.value, translations };
  };
  return [
    head(m, "pdSay", null),
    {
      id: m.id(),
      type: "testimonials",
      testimonials: { style },
      gap: 12,
      radius: 24,
      ...surfaceOf(m),
      ...inkOf(m),
      padding: pad(0, 16),
      margin: pad(0, 0, 8, 0),
      entries: [quote("reviewText"), quote("pdQuoteTwo")],
      motion: rise(),
    },
  ];
}

/** The kind's ticker, a band of its three lines. */
export function ticker(m: Maker, look: Partial<StudioNode> & { tilt?: number; chips?: boolean }): StudioNode {
  const s = m.say(packWord(m.p, "Ticker"));
  const { tilt, chips, ...rest } = look;
  return {
    id: m.id(),
    type: "marquee",
    text: s.value,
    translations: s.translations,
    ...(chips ? {} : { icon: "star", icon_size: 14 }),
    gap: 18,
    font: { size: 14, weight: 800 },
    padding: pad(12, 0),
    margin: pad(16, 0, 8, 0),
    marquee: { speed: 36, ...(tilt ? { tilt } : {}), ...(chips ? { chips: true } : {}) },
    ...rest,
  };
}

/** The kind's steps (the timeline of how it works). */
export function steps(m: Maker, style: "vertical" | "horizontal" = "vertical"): StudioNode[] {
  const entries: StudioEntry[] = packSteps(m.p).map((w, i) => {
    const s = m.say(w, "title");
    return { title: s.value, subtitle: `0${i + 1}`, translations: s.translations };
  });
  return [head(m, "stepsTitle", null), { id: m.id(), type: "timeline", timeline: { style, mono: true }, ...inkOf(m), margin: pad(0, 20, 8, 20), entries, motion: rise() }];
}

/** A gallery of the kind's photos with their captions, each opening its screen. */
export function gallery(m: Maker, layout: "masonry" | "bento" | "filmstrip", withCover = false): StudioNode[] {
  const shown = (withCover ? [0, 1, 2, 3, 4] : [1, 2, 3, 4]).filter((i) => m.photo(i));
  if (shown.length < 3) return [];
  return [
    {
      id: m.id(),
      type: "gallery",
      gallery: { layout, radius: 22, captions: true },
      caption_style: "pill",
      gap: 10,
      padding: pad(0, 16, 4, 16),
      images: shown.map((i) => {
        const s = m.say(i === 0 ? packWord(m.p, "Kicker") : packWord(m.p, `S${i}` as Field), "caption");
        const action = i === 0 ? m.main : m.opens(i - 1);
        return { image_url: m.photo(i)!, caption: s.value, translations: s.translations, ...(action ? { action } : {}) };
      }),
      motion: rise(),
    },
  ];
}

/** A badge with an app word. */
export function badge(m: Maker, word: AppWord, style: "pill" | "outline" | "gradient" | "glass" | "text", look: Partial<StudioNode> = {}): StudioNode {
  const s = m.say(word);
  return { id: m.id(), type: "badge_text", text: s.value, translations: s.translations, badge: { style }, ...look };
}

/** The header of a design's page: its premium style in the look's colours by day and by night. */
export function premiumHeader(design: PremiumDesignId, type: StudioHeaderType, style: StudioHeaderStyle, extra: Partial<StudioHeader> = {}): StudioHeader {
  const c = PREMIUM_PALETTES[design];
  const colours =
    style === "brand"
      ? { background: c.brand, dark_background: c.deep, color: "#FFFFFF", dark_color: "#FFFFFF" }
      : style === "photo"
        ? { background: c.shade, dark_background: c.shade, color: "#FFFFFF", dark_color: "#FFFFFF" }
        : { background: c.page, dark_background: c.darkPage, color: c.ink, dark_color: c.darkInk };
  return { type, buttons: ["notifications", "account"], ...colours, ...extra, style };
}

/** The home's header: the app's name (else the kind's kicker) with the kind's line under it. */
function homeHeader(m: Maker, design: PremiumDesignId, type: StudioHeaderType, buttons: StudioHeaderButton[], o: { image?: boolean; subtitle?: AppWord | null } = {}): StudioHeader {
  const style = PREMIUM_HOME_HEADERS[design];
  const kicker = m.say(packWord(m.p, "Kicker"), "title");
  const sub = o.subtitle === null ? null : m.say(o.subtitle ?? packWord(m.p, "Line"), "subtitle");
  const title = m.ctx.app ? { title: m.ctx.app } : { title: kicker.value };
  const translations: Translations = {};
  for (const l of LANGS) {
    if (l === m.lang) continue;
    const t = { ...(m.ctx.app ? {} : kicker.translations[l]), ...(sub ? sub.translations[l] : {}) };
    if (Object.keys(t).length) translations[l] = t;
  }
  return premiumHeader(design, type, style, {
    ...title,
    ...(sub ? { subtitle: sub.value } : {}),
    ...(o.image && m.photo(0) ? { image_url: m.photo(0) } : {}),
    buttons,
    ...(Object.keys(translations).length ? { translations } : {}),
  });
}

/** A page in the look's colours. */
export function page(m: Maker, header: StudioHeader, children: StudioNode[]): StudioPage {
  return {
    header,
    background: m.c.page,
    dark_background: m.c.darkPage,
    // The app ends the page above its floating bar itself.
    body: { id: m.id(), type: "column", padding: pad(0, 0, 28, 0), children },
  };
}

/** A photo slide: the kicker, a headline and the main button, over the photo under the look's shade. */
export function slide(m: Maker, i: number, o: { height: number; radius: number; kicker: AppWord | null; title: AppWord; button: boolean; gold?: string; size?: number }): StudioNode {
  const { c } = m;
  const children: StudioNode[] = [];
  if (o.kicker) children.push(text(m, o.kicker, { color: o.gold ?? c.accent, font: { size: 12, weight: 800, letter_spacing: 1.8, uppercase: true } }));
  children.push(text(m, o.title, { color: "#FFFFFF", font: { size: o.size ?? 30, weight: 800, line_height: 1.08, letter_spacing: -0.6 } }));
  if (o.button) children.push({ ...button(m, packWord(m.p, "Cta"), m.main, { background: o.gold ?? "#FFFFFF", color: o.gold ? c.ink : c.ink, icon: "arrow_forward" }), margin: pad(8, 0, 0, 0) });
  return {
    id: m.id(),
    type: "photo_hero",
    image_url: m.photo(i),
    height: o.height,
    ...(o.radius ? { radius: o.radius } : {}),
    background: c.deep,
    scrim: { color: c.shade, from: 0.35, middle: 0.05, at: 42, to: 0.86 },
    align: "end",
    gap: 8,
    padding: pad(20, 22, o.radius ? 36 : 34, 22),
    children,
  };
}

// ——— The six homes ———

/** Golden hour: the cover photo folding into the bar, stories, the live card, a gradient card, the list in photo cards, a bento and the kind's lines. */
function warmHome(m: Maker, type: StudioHeaderType): StudioPage {
  const { c } = m;
  const promo: StudioNode = {
    id: m.id(),
    type: "row",
    gap: 14,
    cross: "center",
    radius: 26,
    gradient: { from: c.brand, to: c.accent, angle: 120 },
    padding: pad(18, 18),
    margin: pad(16, 16, 0, 16),
    shadow: "medium",
    ...(m.main ? { action: m.main } : {}),
    children: [
      { id: m.id(), type: "column", width: "fill", gap: 4, children: [text(m, packWord(m.p, "Headline"), { color: "#FFFFFF", font: { size: 21, weight: 800, line_height: 1.1 } })] },
      { id: m.id(), type: "row", width: 46, height: 46, radius: 23, align: "center", cross: "center", background: "#FFFFFF", children: [{ id: m.id(), type: "icon", icon: "arrow_forward", icon_size: 22, color: c.brand }] },
    ],
    motion: rise(),
  };
  return page(m, homeHeader(m, "warm", type, ["notifications", "account"], { image: true, subtitle: packWord(m.p, "Kicker") }), [
    stories(m, "auto", 70),
    ...liveCard(m),
    promo,
    ...items(m, "photo"),
    head(m, "pdExplore", null),
    bento(m, { caption: "glass" }),
    // 250 #16 The kind's three lines to close, where the quotes were.
    ticker(m, { chips: true, background: c.page, dark_background: c.darkPage, color: c.brand, dark_color: c.darkBrand, margin: pad(18, 0, 8, 0) }),
  ]);
}

/** Garden: a large title, photo cards to swipe, the kind's chips, the live card, the list in a grid and how it works. */
function freshHome(m: Maker, type: StudioHeaderType): StudioPage {
  const { c } = m;
  const slider: StudioNode = {
    id: m.id(),
    type: "slider",
    height: 250,
    per_view: 1.12,
    gap: 12,
    autoplay: true,
    interval_ms: 5000,
    indicator: "pill",
    padding: pad(0, 0, 0, 16),
    margin: pad(6, 0, 4, 0),
    children: [
      slide(m, 0, { height: 250, radius: 28, kicker: packWord(m.p, "Kicker"), title: packWord(m.p, "Headline"), button: true, size: 26 }),
      slide(m, 1, { height: 250, radius: 28, kicker: null, title: packWord(m.p, "S1"), button: false, size: 26 }),
      slide(m, 2, { height: 250, radius: 28, kicker: null, title: packWord(m.p, "S2"), button: false, size: 26 }),
    ],
  };
  const chips: StudioNode = {
    id: m.id(),
    type: "row",
    scroll: true,
    gap: 8,
    padding: pad(14, 16, 2, 16),
    children: [1, 2, 3, 4].map((i) => badge(m, packWord(m.p, `S${i}` as Field), i === 1 ? "gradient" : "outline", { icon: m.p.icons[i - 1], ...(i === 1 ? { gradient: { from: c.brand, to: c.accent, angle: 90 } } : { color: c.brand, dark_color: c.darkBrand }), ...(m.opens(i - 1) ? { action: m.opens(i - 1) } : {}) })),
  };
  return page(m, homeHeader(m, "fresh", type, ["search", "notifications", "account"], { subtitle: packWord(m.p, "Kicker") }), [slider, chips, ...liveCard(m), ...items(m, "grid", { limit: 4 }), ...steps(m)]);
}

/** After dark: a full-screen hero slider with its story lines in gold, a tilted ticker, the live card, tall cards and a filmstrip. */
function eveningHome(m: Maker, type: StudioHeaderType): StudioPage {
  const { c } = m;
  const slider: StudioNode = {
    id: m.id(),
    type: "slider",
    height: 460,
    per_view: 1,
    autoplay: true,
    interval_ms: 5500,
    indicator: "progress",
    indicator_look: { at: "top", inset: 16, color: c.accent, count: "padded" },
    ken_burns: true,
    children: [
      slide(m, 0, { height: 460, radius: 0, kicker: packWord(m.p, "Kicker"), title: packWord(m.p, "Headline"), button: true, gold: c.accent, size: 34 }),
      slide(m, 1, { height: 460, radius: 0, kicker: packWord(m.p, "Kicker"), title: packWord(m.p, "S1"), button: false, gold: c.accent, size: 34 }),
      slide(m, 2, { height: 460, radius: 0, kicker: packWord(m.p, "Kicker"), title: packWord(m.p, "S2"), button: false, gold: c.accent, size: 34 }),
    ],
  };
  return page(m, homeHeader(m, "evening", type, ["search", "notifications", "account"], { subtitle: null }), [
    slider,
    ticker(m, { tilt: -2, background: c.accent, color: c.ink, dark_background: c.accent, dark_color: "#0C0A1D" }),
    ...liveCard(m),
    ...items(m, "tall"),
    head(m, "pdLook", null),
    ...gallery(m, "filmstrip"),
  ]);
}

/** Clear water: a parallax photo with its words on glass, stories, the live card, the list in soft rows, how it works on glass over a photo and a bento. */
function oceanHome(m: Maker, type: StudioHeaderType): StudioPage {
  const { c } = m;
  const banner: StudioNode = {
    id: m.id(),
    type: "parallax_banner",
    image_url: m.photo(0),
    parallax: { speed: 0.5 },
    glass: true,
    height: 340,
    radius: 30,
    margin: pad(6, 16, 0, 16),
    background: c.deep,
    scrim: { color: c.shade, from: 0.05, to: 0.5 },
    align: "end",
    gap: 8,
    padding: pad(20, 20),
    children: [
      badge(m, packWord(m.p, "Kicker"), "glass", { icon: "star", color: "#FFFFFF", self_align: "start" }),
      text(m, packWord(m.p, "Headline"), { color: "#FFFFFF", font: { size: 27, weight: 800, line_height: 1.1, letter_spacing: -0.4 } }),
      text(m, packWord(m.p, "Line"), { color: "#FFFFFF", opacity: 0.9, font: { size: 14, line_height: 1.35 } }),
      { ...button(m, packWord(m.p, "Cta"), m.main, { background: "#FFFFFF", color: c.brand, icon: "arrow_forward" }), margin: pad(6, 0, 0, 0) },
    ],
  };
  const how: StudioNode = {
    id: m.id(),
    type: "photo_hero",
    image_url: m.photo(3),
    height: 300,
    radius: 30,
    background: c.deep,
    scrim: { color: c.shade, from: 0.1, to: 0.55 },
    align: "end",
    padding: pad(16, 16),
    margin: pad(24, 16, 0, 16),
    children: [
      {
        id: m.id(),
        type: "column",
        gap: 10,
        radius: 24,
        padding: pad(16, 16),
        surface: { glass: 18, tint: 0.2, border: { from: "#FFFFFF", to: c.accent } },
        color: "#FFFFFF",
        children: [
          text(m, "stepsTitle", { color: "#FFFFFF", font: { size: 18, weight: 800 } }),
          ...packSteps(m.p).map((w, i) => ({
            id: m.id(),
            type: "row" as const,
            gap: 10,
            cross: "center" as const,
            children: [
              { id: m.id(), type: "row" as const, width: 26, height: 26, radius: 13, align: "center" as const, cross: "center" as const, background: c.accent, dark_background: c.accent, children: [{ id: m.id(), type: "text" as const, text: `${i + 1}`, color: c.ink, font: { size: 13, weight: 800 as const } }] },
              text(m, w, { width: "fill", color: "#FFFFFF", font: { size: 14, weight: 600 } }),
            ],
          })),
        ],
      },
    ],
    motion: rise(),
  };
  return page(m, homeHeader(m, "ocean", type, ["search", "notifications", "account"], { subtitle: packWord(m.p, "Kicker") }), [banner, stories(m, "highlight", 66), ...liveCard(m), ...items(m, "row", { limit: 4 }), how, head(m, "pdExplore", null), bento(m, { caption: "plain", photos: false, row: 96 })]);
}

/** Editorial: words in the look's gradient, a photo story, a ticker of outlined words, the live card, the list as an index and the place's card. */
function classicHome(m: Maker, type: StudioHeaderType): StudioPage {
  const { c } = m;
  const intro: StudioNode = {
    id: m.id(),
    type: "column",
    gap: 10,
    padding: pad(6, 20, 4, 20),
    children: [
      badge(m, packWord(m.p, "Headline"), "text", { font: { size: 38, weight: 800, line_height: 1.02, letter_spacing: -1 }, gradient: { from: c.accent, to: "#8C5A1C", angle: 90 } }),
      text(m, packWord(m.p, "Line"), { font: { size: 15, line_height: 1.45 }, ...mutedOf(m) }),
      { id: m.id(), type: "row", height: 1, background: c.line, dark_background: c.darkLine, margin: pad(8, 0, 0, 0), children: [] },
    ],
  };
  const story: StudioNode = { ...slide(m, 0, { height: 320, radius: 8, kicker: packWord(m.p, "Kicker"), title: packWord(m.p, "S1"), button: true, gold: c.accent, size: 28 }), ken_burns: true, margin: pad(16, 16, 0, 16), motion: rise() };
  const kicker = m.say(packWord(m.p, "Kicker"), "title");
  const line = m.say("pdAboutLine");
  const about: StudioNode = {
    id: m.id(),
    type: "profile_card",
    title: m.ctx.app ?? kicker.value,
    text: line.value,
    translations: Object.fromEntries(LANGS.filter((l) => l !== m.lang).map((l) => [l, { ...(m.ctx.app ? {} : kicker.translations[l]), text: line.translations[l]!.text! }])),
    profile: { cover_url: m.photo(2), shape: "square" },
    radius: 10,
    gap: 12,
    ...surfaceOf(m),
    ...inkOf(m),
    border_color: c.line,
    dark_border_color: c.darkLine,
    border_width: 1,
    margin: pad(24, 16, 0, 16),
    padding: pad(0, 16, 18, 16),
    cross: "center",
    children: [
      { id: m.id(), type: "row", gap: 8, align: "center", children: [badge(m, packWord(m.p, "S2"), "outline", { color: c.ink, dark_color: c.darkInk }), badge(m, packWord(m.p, "S3"), "outline", { color: c.ink, dark_color: c.darkInk })] },
      {
        id: m.id(),
        type: "row",
        gap: 10,
        children: [
          { ...button(m, packWord(m.p, "Cta"), m.main, { background: c.brand, darkBackground: c.darkBrand, color: "#FFFFFF", darkColor: c.darkPage }), width: "fill", radius: 8 },
          ...(m.contact ? [{ ...button(m, "formTitle", m.contact, { outline: c.ink, color: c.ink, darkColor: c.darkInk }), width: "fill" as const, radius: 8, dark_border_color: c.darkInk }] : []),
        ],
      },
    ],
    motion: rise(),
  };
  return page(m, homeHeader(m, "classic", type, ["search", "notifications", "account"], { subtitle: packWord(m.p, "Kicker") }), [
    intro,
    story,
    ticker(m, { chips: true, background: c.page, dark_background: c.darkPage, color: c.ink, dark_color: c.darkInk, margin: pad(18, 0, 0, 0) }),
    ...liveCard(m),
    ...items(m, "editorial", { limit: 4 }),
    about,
  ]);
}

/** Bloom: the brand's bar, stories in lit rings, words in a gradient chip, the live card, a masonry of photos and rounded cards. */
function roseHome(m: Maker, type: StudioHeaderType): StudioPage {
  const { c } = m;
  const intro: StudioNode = {
    id: m.id(),
    type: "column",
    gap: 10,
    padding: pad(14, 20, 4, 20),
    children: [
      badge(m, packWord(m.p, "Kicker"), "gradient", { icon: "favorite", gradient: { from: c.brand, to: c.accent, angle: 90 }, self_align: "start" }),
      text(m, packWord(m.p, "Headline"), { font: { size: 32, weight: 800, line_height: 1.08, letter_spacing: -0.6 }, ...inkOf(m) }),
      text(m, packWord(m.p, "Line"), { font: { size: 15, line_height: 1.4 }, ...mutedOf(m) }),
      {
        id: m.id(),
        type: "row",
        gap: 10,
        margin: pad(6, 0, 0, 0),
        children: [
          { ...button(m, packWord(m.p, "Cta"), m.main, { background: c.brand, darkBackground: c.darkBrand, color: "#FFFFFF", darkColor: c.darkPage }), width: "fill" as const, padding: pad(0, 12) },
          ...(m.opens(1) && m.opens(1)?.screen !== m.main?.screen ? [{ ...button(m, packWord(m.p, "S2"), m.opens(1), { outline: c.brand, color: c.brand, darkColor: c.darkBrand }), dark_border_color: c.darkBrand, width: "fill" as const, padding: pad(0, 12) }] : []),
        ],
      },
    ],
    motion: rise(),
  };
  return page(m, homeHeader(m, "rose", type, ["notifications", "account"], { subtitle: null }), [
    stories(m, "highlight", 64),
    intro,
    ...liveCard(m),
    head(m, "pdLook", null),
    ...gallery(m, "masonry", true),
    ...items(m, "round"),
  ]);
}

/** The bone of Monochrome luxe's words on photos, and its ink. */
const BONE = "#F2EEE6";
const INK = "#0B0B0B";

/** 130.60 A solid citron tag with its word in capitals in the mono face, at the start. */
export function monoTag(m: Maker, word: AppWord, colours: { background?: string; color?: string } = {}): StudioNode {
  const bg = colours.background ?? m.c.accent;
  const ink = colours.color ?? INK;
  // Held in a row of its own, so it is as wide as its word.
  const chip: StudioNode = {
    id: m.id(),
    type: "row",
    width: "hug",
    radius: 2,
    background: bg,
    dark_background: bg,
    padding: pad(5, 9),
    children: [text(m, word, { color: ink, dark_color: ink, max_lines: 1, font: { size: 11, weight: 800, letter_spacing: 1.6, uppercase: true, family: MONO_FONT } })],
  };
  return { id: m.id(), type: "row", self_align: "start", children: [chip] };
}

/** 130.60 Monochrome luxe's index: the kind's four places in oversized type, numbered in mono, a hairline between them, each opening its screen. */
function monoIndex(m: Maker): StudioNode[] {
  const { c } = m;
  const rule = (): StudioNode => ({ id: m.id(), type: "row", height: 1, background: c.line, dark_background: c.darkLine, children: [] });
  const rows: StudioNode[] = [rule()];
  for (const i of [1, 2, 3, 4]) {
    const action = m.opens(i - 1);
    const s = m.say(packWord(m.p, `S${i}` as Field));
    rows.push({
      id: m.id(),
      type: "row",
      name: s.value,
      gap: 14,
      cross: "center",
      padding: pad(16, 0),
      ...(action ? { action } : {}),
      children: [
        { id: m.id(), type: "text", text: `0${i}`, color: c.muted, dark_color: c.accent, font: { size: 12, weight: 700, family: MONO_FONT } },
        text(m, packWord(m.p, `S${i}` as Field), { width: "fill", max_lines: 1, font: { size: 30, weight: 700, letter_spacing: -1.2, line_height: 1.05, family: DISPLAY_FONT }, ...inkOf(m) }),
        { id: m.id(), type: "icon", icon: action ? "north_east" : m.p.icons[i - 1], icon_size: 22, color: c.ink, dark_color: c.accent },
      ],
    });
    rows.push(rule());
  }
  const kicker = m.say("pdMoIndex");
  return [
    { id: m.id(), type: "row", name: kicker.value, cross: "end", gap: 10, padding: pad(28, 20, 6, 20), children: [text(m, "pdMoIndex", { width: "fill", font: { size: 12, weight: 700, letter_spacing: 2.4, uppercase: true, family: MONO_FONT }, ...mutedOf(m) })] },
    { id: m.id(), type: "column", padding: pad(0, 20), children: rows, motion: rise() },
  ];
}

/**
 * 130.60 Monochrome luxe: ink and bone with one electric citron, an oversized display face and every photo in black
 * and white. The kind's cover full-bleed under an ink shade with its kicker on a citron tag and the headline set huge,
 * a ticker of the kind's lines in capitals on an ink band, the live card, the kind's four places as an index in
 * oversized type, the list as black-and-white posters, two photo panels side by side, a parallax banner with its words
 * on glass and a statement set large on ink to close (250 without customers' quotes).
 */
function monoHome(m: Maker, type: StudioHeaderType): StudioPage {
  const { c } = m;
  const tag = (word: AppWord) => monoTag(m, word);
  const cover: StudioNode = {
    id: m.id(),
    type: "photo_hero",
    image_url: m.photo(0),
    tone: "mono",
    ken_burns: true,
    height: 540,
    background: c.deep,
    scrim: { color: c.shade, from: 0.2, middle: 0.08, at: 40, to: 0.92 },
    align: "end",
    cross: "start",
    gap: 12,
    padding: pad(24, 22, 30, 22),
    children: [
      tag(packWord(m.p, "Kicker")),
      text(m, packWord(m.p, "Headline"), { color: BONE, font: { size: 50, weight: 800, line_height: 0.98, letter_spacing: -2, family: DISPLAY_FONT } }),
      text(m, packWord(m.p, "Line"), { color: BONE, opacity: 0.78, font: { size: 15, line_height: 1.4 } }),
      {
        id: m.id(),
        type: "row",
        gap: 10,
        margin: pad(6, 0, 0, 0),
        children: [
          button(m, packWord(m.p, "Cta"), m.main, { background: c.accent, darkBackground: c.accent, color: INK, darkColor: INK, icon: "north_east", height: 50 }),
          ...(m.opens(1) && m.opens(1)?.screen !== m.main?.screen
            ? [{ ...button(m, packWord(m.p, "S2"), m.opens(1), { background: c.shade, darkBackground: c.shade, color: BONE, darkColor: BONE, height: 50 }), border_color: BONE, dark_border_color: BONE, border_width: 1 }]
            : []),
        ],
      },
    ],
  };
  const band = ticker(m, { background: INK, dark_background: c.accent, color: c.accent, dark_color: INK, font: { size: 20, weight: 800, letter_spacing: -0.4, uppercase: true, family: DISPLAY_FONT }, padding: pad(16, 0), margin: pad(0, 0, 4, 0) });
  // Two photo panels side by side, each a place of the kind.
  const panel = (i: number): StudioNode => {
    const action = m.opens(i - 1);
    return {
      id: m.id(),
      type: "photo_hero",
      image_url: m.photo(i),
      tone: "mono",
      width: "fill",
      height: 236,
      radius: 4,
      background: c.deep,
      scrim: { color: c.shade, from: 0, to: 0.8 },
      align: "end",
      padding: pad(14, 14),
      ...(action ? { action } : {}),
      children: [
        { id: m.id(), type: "text", text: `0${i}`, color: c.accent, font: { size: 11, weight: 700, family: MONO_FONT } },
        text(m, packWord(m.p, `S${i}` as Field), { color: BONE, max_lines: 2, font: { size: 19, weight: 800, line_height: 1.05, letter_spacing: -0.5, family: DISPLAY_FONT } }),
      ],
    };
  };
  const duo: StudioNode | null = m.photo(2) && m.photo(3) ? { id: m.id(), type: "row", gap: 10, padding: pad(0, 16), margin: pad(24, 0, 0, 0), children: [panel(3), panel(4)], motion: rise() } : null;
  const banner: StudioNode = {
    id: m.id(),
    type: "parallax_banner",
    image_url: m.photo(1),
    tone: "mono",
    parallax: { speed: 0.4 },
    glass: true,
    height: 380,
    margin: pad(28, 0, 0, 0),
    background: c.deep,
    scrim: { color: c.shade, from: 0.15, to: 0.6 },
    align: "end",
    cross: "start",
    gap: 10,
    padding: pad(20, 20),
    children: [
      tag(packWord(m.p, "S1")),
      text(m, packWord(m.p, "Line"), { color: BONE, font: { size: 24, weight: 800, line_height: 1.12, letter_spacing: -0.6, family: DISPLAY_FONT } }),
      { ...button(m, packWord(m.p, "Cta"), m.main, { background: BONE, darkBackground: BONE, color: INK, darkColor: INK, icon: "north_east" }), margin: pad(4, 0, 0, 0) },
    ],
  };
  // The statement, set large on ink (250 a design's sample words, DESIGN_SAMPLES; the owner writes their own).
  const statement: StudioNode = {
    id: m.id(),
    type: "column",
    gap: 14,
    background: INK,
    dark_background: c.darkSurface,
    radius: 4,
    padding: pad(28, 22),
    margin: pad(24, 16, 0, 16),
    children: [
      { id: m.id(), type: "text", text: "“", color: c.accent, dark_color: c.accent, font: { size: 64, weight: 800, line_height: 0.8, family: DISPLAY_FONT } },
      text(m, "pdMoNote", { color: BONE, dark_color: c.darkInk, font: { size: 30, weight: 700, line_height: 1.1, letter_spacing: -0.8, family: DISPLAY_FONT } }),
      { id: m.id(), type: "row", height: 2, width: 48, background: c.accent, dark_background: c.accent, children: [] },
      text(m, "pdMoSign", { color: BONE, dark_color: c.darkMuted, opacity: 0.8, font: { size: 12, weight: 700, letter_spacing: 2, uppercase: true, family: MONO_FONT } }),
    ],
    motion: rise(),
  };
  return page(m, homeHeader(m, "mono", type, ["search", "notifications", "account"], { subtitle: null }), [
    cover,
    band,
    ...liveCard(m),
    ...monoIndex(m),
    ...items(m, "poster"),
    ...(duo ? [duo] : []),
    banner,
    statement,
  ]);
}

const HOMES: Record<PremiumDesignId, (m: Maker, type: StudioHeaderType) => StudioPage> = { warm: warmHome, fresh: freshHome, evening: eveningHome, ocean: oceanHome, classic: classicHome, rose: roseHome, mono: monoHome };

/** 130.30 A design's premium home for the project's kind. */
export function premiumHome(design: PremiumDesignId, kind: ProjectKind | null, ctx: SectionContext, type: StudioHeaderType): StudioPage {
  return HOMES[design](maker(ctx, kind, design), type);
}

/**
 * 130.31 A design's about page (its `brand` page): the place's card on the
 * kind's photo with its two buttons, why choose it (250 the kind's three
 * lines, its ticker's) and a look inside, in the look's page header; no
 * customers' quotes (the Studio audit's #16).
 */
export function premiumAbout(design: PremiumDesignId, kind: ProjectKind | null, ctx: SectionContext, type: StudioHeaderType, style: StudioHeaderStyle): StudioPage {
  const m = maker(ctx, kind, design);
  const { c } = m;
  const kicker = m.say(packWord(m.p, "Kicker"), "title");
  const line = m.say("pdAboutLine");
  const card: StudioNode = {
    id: m.id(),
    type: "profile_card",
    title: ctx.app ?? kicker.value,
    text: line.value,
    translations: Object.fromEntries(LANGS.filter((l) => l !== m.lang).map((l) => [l, { ...(ctx.app ? {} : kicker.translations[l]), text: line.translations[l]!.text! }])),
    profile: { cover_url: m.photo(0), shape: "square" },
    radius: 28,
    gap: 12,
    ...surfaceOf(m),
    ...inkOf(m),
    shadow: "light",
    margin: pad(12, 16, 0, 16),
    padding: pad(0, 16, 18, 16),
    cross: "center",
    children: [
      { id: m.id(), type: "row", gap: 8, align: "center", children: [badge(m, packWord(m.p, "S1"), "gradient", { icon: m.p.icons[0], gradient: { from: c.brand, to: c.gradTo ?? c.accent, angle: 90 } }), badge(m, packWord(m.p, "S2"), "outline", { color: c.brand, dark_color: c.darkBrand })] },
      {
        id: m.id(),
        type: "row",
        gap: 10,
        children: [
          { ...button(m, packWord(m.p, "Cta"), m.main, { background: c.brand, darkBackground: c.darkBrand, color: "#FFFFFF", darkColor: c.darkPage }), width: "fill", radius: 16 },
          ...(m.contact ? [{ ...button(m, "formTitle", m.contact, { outline: c.brand, color: c.brand, darkColor: c.darkBrand }), width: "fill" as const, radius: 16, dark_border_color: c.darkBrand }] : []),
        ],
      },
    ],
  };
  // 250 #16 The kind's three lines (its ticker's) as the promises, never a line in brackets under each.
  const lines = m.say(packWord(m.p, "Ticker"), "title");
  const promise = (at: number, icon: string, size: StudioEntry["size"], gradient?: StudioEntry["gradient"]): StudioEntry => {
    const translations: Translations = {};
    for (const [l, t] of Object.entries(lines.translations)) translations[l] = { title: (t.title ?? "").split("\n")[at] ?? "" };
    return { title: lines.value.split("\n")[at] ?? "", icon, size, translations, ...(gradient ? { gradient } : {}) };
  };
  const why: StudioNode = {
    id: m.id(),
    type: "bento",
    columns: 2,
    gap: 10,
    radius: 24,
    bento: { caption: "plain", row: 112 },
    margin: pad(0, 16, 4, 16),
    ...inkOf(m),
    entries: [promise(0, "workspace_premium", "wide", { from: c.brand, to: c.gradTo ?? c.accent, angle: 120 }), promise(1, "favorite", "small"), promise(2, "bolt", "small")],
    motion: rise(),
  };
  return {
    header: premiumHeader(design, type, style, { buttons: ["menu", "account"] }),
    background: c.page,
    dark_background: c.darkPage,
    body: { id: m.id(), type: "column", padding: pad(0, 0, 28, 0), children: [card, head(m, "pdWhy", null), why, head(m, "pdLook", null), ...gallery(m, "bento")] },
  };
}

/**
 * 243 What each design puts over the app's own screens on its pages after the
 * home (the Studio audit's #5: they were the kind's templates in other
 * colours): the screen's name in the design's own way, with the design's
 * words for the kind under it. Flat colours only, the design's photos.
 * - Golden hour: the screen's name on one of the design's photos;
 * - Garden: the kind's places as chips, the line under them;
 * - After dark: a night band, the kicker in gold;
 * - Clear water: a clear card, the screen's icon beside its name;
 * - Editorial: a kicker, a large title and a hairline;
 * - Bloom: a soft card with a round photo;
 * - Monochrome luxe: the citron tag, oversized type and an ink rule.
 */
export type InnerBand = "photo" | "chips" | "night" | "note" | "editorial" | "thumb" | "index";
export const INNER_BANDS: Record<PremiumDesignId, InnerBand> = { warm: "photo", fresh: "chips", evening: "night", ocean: "note", classic: "editorial", rose: "thumb", mono: "index" };

export interface BandInput {
  /** The screen's name (the page's title), or the app's on the account. */
  title: { value: string; translations: Translations };
  /** Which of the design's pages it is, so each takes another photo. */
  at: number;
  /** The screen's icon (its tab's). */
  icon: string;
}

/** 243 The design's band over a screen of the kind's app. */
export function premiumBand(design: PremiumDesignId, kind: ProjectKind | null, ctx: SectionContext, o: BandInput): StudioNode[] {
  const m = maker(ctx, kind, design);
  const { c } = m;
  const named = (look: Partial<StudioNode>): StudioNode => ({ id: m.id(), type: "text", text: o.title.value, translations: o.title.translations, max_lines: 2, ...look });
  const kicker = packWord(m.p, "Kicker");
  const line = packWord(m.p, "Line");
  const photo = m.photo((o.at % 4) + 1);
  const box = pad(12, 16, 4, 16);
  switch (INNER_BANDS[design]) {
    case "photo":
      return [
        {
          id: m.id(),
          type: "photo_hero",
          name: o.title.value,
          ...(photo ? { image_url: photo } : {}),
          height: 150,
          radius: 24,
          margin: box,
          background: c.deep,
          // One even shade over the photo, for the words.
          scrim: { color: c.shade, from: 0.5, middle: 0.5, at: 50, to: 0.5 },
          align: "end",
          gap: 4,
          padding: pad(16, 18),
          children: [text(m, kicker, { color: c.accent, dark_color: c.accent, font: { size: 11, weight: 800, letter_spacing: 1.6, uppercase: true } }), named({ color: "#FFFFFF", dark_color: "#FFFFFF", font: { size: 24, weight: 800, line_height: 1.1 } })],
        },
      ];
    case "chips":
      return [
        {
          id: m.id(),
          type: "row",
          name: o.title.value,
          scroll: true,
          gap: 8,
          padding: pad(12, 16, 2, 16),
          children: [1, 2, 3, 4].map((i) => badge(m, packWord(m.p, `S${i}` as Field), "outline", { icon: m.p.icons[i - 1], color: c.brand, dark_color: c.darkBrand, ...(m.opens(i - 1) ? { action: m.opens(i - 1) } : {}) })),
        },
        text(m, line, { ...mutedOf(m), font: { size: 14, line_height: 1.4 }, padding: pad(8, 20, 4, 20) }),
      ];
    case "night":
      return [
        {
          id: m.id(),
          type: "column",
          name: o.title.value,
          gap: 6,
          radius: 24,
          background: c.deep,
          dark_background: c.darkSurface,
          margin: box,
          padding: pad(18, 18),
          children: [
            text(m, kicker, { color: c.accent, dark_color: c.accent, font: { size: 11, weight: 800, letter_spacing: 1.8, uppercase: true } }),
            named({ color: "#FFFFFF", dark_color: c.darkInk, font: { size: 24, weight: 800, line_height: 1.1 } }),
            text(m, line, { color: c.darkMuted, dark_color: c.darkMuted, font: { size: 13.5, line_height: 1.4 } }),
          ],
        },
      ];
    case "note":
      return [
        {
          id: m.id(),
          type: "row",
          name: o.title.value,
          gap: 12,
          cross: "center",
          radius: 18,
          ...surfaceOf(m),
          border_color: c.line,
          dark_border_color: c.darkLine,
          border_width: 1,
          margin: box,
          padding: pad(14, 14),
          children: [
            { id: m.id(), type: "row", width: 44, height: 44, radius: 22, align: "center", cross: "center", background: c.page, dark_background: c.darkPage, children: [{ id: m.id(), type: "icon", icon: o.icon, icon_size: 22, color: c.brand, dark_color: c.darkBrand }] },
            { id: m.id(), type: "column", width: "fill", gap: 2, children: [named({ ...inkOf(m), max_lines: 1, font: { size: 17, weight: 800 } }), text(m, line, { ...mutedOf(m), max_lines: 2, font: { size: 13, line_height: 1.35 } })] },
          ],
        },
      ];
    case "editorial":
      return [
        {
          id: m.id(),
          type: "column",
          name: o.title.value,
          gap: 8,
          padding: pad(16, 20, 6, 20),
          children: [
            text(m, kicker, { color: c.accent, dark_color: c.accent, font: { size: 11, weight: 700, letter_spacing: 2.2, uppercase: true } }),
            named({ ...inkOf(m), font: { size: 32, weight: 700, line_height: 1.05, letter_spacing: -0.4 } }),
            { id: m.id(), type: "row", height: 1, background: c.ink, dark_background: c.darkInk, margin: pad(6, 0, 2, 0), children: [] },
            text(m, line, { ...mutedOf(m), font: { size: 14, line_height: 1.45 } }),
          ],
        },
      ];
    case "thumb":
      return [
        {
          id: m.id(),
          type: "row",
          name: o.title.value,
          gap: 12,
          cross: "center",
          radius: 26,
          ...surfaceOf(m),
          shadow: "light",
          margin: box,
          padding: pad(10, 14, 10, 10),
          children: [
            ...(photo ? [{ id: m.id(), type: "image" as const, image_url: photo, width: 64, height: 64, radius: 32, fit: "cover" as const }] : []),
            { id: m.id(), type: "column", width: "fill", gap: 3, children: [named({ ...inkOf(m), max_lines: 1, font: { size: 17, weight: 800 } }), text(m, line, { ...mutedOf(m), max_lines: 2, font: { size: 13, line_height: 1.35 } })] },
          ],
        },
      ];
    case "index":
      return [
        {
          id: m.id(),
          type: "column",
          name: o.title.value,
          gap: 10,
          padding: pad(16, 20, 6, 20),
          children: [
            monoTag(m, kicker),
            named({ ...inkOf(m), font: { size: 36, weight: 800, line_height: 1, letter_spacing: -1.2, family: DISPLAY_FONT } }),
            { id: m.id(), type: "row", height: 2, background: c.ink, dark_background: c.darkInk, children: [] },
          ],
        },
      ];
  }
}
