import type { FLORA_WORDS } from "./words/flora";
import type { AppType, AppVertical } from "../data/types";
import type { Action, ItemSource, LayoutBlock, StudioMarket, StudioNode, StudioPage } from "../pages/types";
import type { StudioDemoId } from "../demo/constants";
import { ACADEMY_PROJECT, academyHome, type TemplateProject } from "./academy";
import { BEDO_PROJECT, BEDO_SITE, bedoHome } from "./bedo-pro";
import { showroomTemplates } from "./showroom-templates";
import { showroomPremiumTemplates } from "./showroom-premium";
import { homeServicesTemplates } from "./home-services-template";
import { realtyTemplates } from "./realty-template";
import { maaradTemplates } from "./maarad";
import { storeLookTemplates } from "./store-looks";
import { STORE_LOOKS_OPEN } from "./store-looks-open";
import { DEMO_HOME_TEMPLATES, DEMO_ICONS, demoTemplateId, studioDemoOf, studioNoteOf, translating } from "./demo-templates";
import { newNodeId } from "./elements";
import { SLIDER_SECTIONS, STORE_SECTIONS } from "./store-sections";
import { demoDesignTemplate, mainTemplateOf, signatureLooksOf, signatureTemplates } from "./demo-designs";
// 130 The Signature looks: which look, and the words they write into the app.
import type { SignatureLook } from "./demo-designs/signature";
import type { SignatureWord } from "./demo-designs/signature-words";
import type { AppWord } from "./app-words";
import { peopleRow, photoHero, photoOf, photoTiles } from "./photo-sections";
// 130.62 The new premium landings.
import { LANDING_SECTIONS } from "./premium-landings";
// 131.26 Leqaa's sections.
import { LEQAA_SECTIONS } from "./demo-designs/leqaa-signature";
// 208 Lujain's sections, and the installments tag.
import { CLOTHES_SECTIONS } from "./demo-designs/clothes-signature";
// 209 Cosmetics: Velours's sections.
import { BEAUTY_SECTIONS } from "./demo-designs/beauty-signature";
// 209 Kids' clothes
import { KIDS_SECTIONS } from "./demo-designs/kids-signature";
// 209 Toys
import { TOYS_SECTIONS } from "./demo-designs/toys-signature";
// 226 Toot's looks C (the adventure map) and D (Montessori), Nova's C (the keynote) and D (the deals hub).
import { TOYS_C_SECTIONS } from "./demo-designs/toys-c-signature";
import { TOYS_D_SECTIONS } from "./demo-designs/toys-d-signature";
import { MOBILES_C_SECTIONS } from "./demo-designs/mobiles-c-signature";
import { MOBILES_D_SECTIONS } from "./demo-designs/mobiles-d-signature";
// 211 Nova's sections.
import { MOBILES_SECTIONS } from "./demo-designs/mobiles-signature";
import { INSTALLMENTS_SECTION } from "./installments";
// 210 The shop types' shared parts (shop the look, rooms, the custom order, delivery and assembly, the maker's story…) and each type's own.
import { SHOP_KIT_SECTIONS } from "./demo-designs/shop-kit-parts";
import { DECOR_SECTIONS } from "./demo-designs/decor-signature";
import { CROCHET_SECTIONS } from "./demo-designs/crochet-signature";
import { BEAUTY_CD_SECTIONS } from "./demo-designs/beauty-cd-signature";
import { CROCHET_CD_SECTIONS } from "./demo-designs/crochet-cd-signature";
import { FURNITURE_SECTIONS } from "./demo-designs/furniture-signature";
// 211 Nawah's sections (Build your PC, the spec filters, ready builds, the device of the week).
import { COMPUTERS_SECTIONS } from "./demo-designs/computers-signature";
// 211 Madar's sections.
import { ELECTRONICS_SECTIONS } from "./demo-designs/electronics-signature";

/**
 * 103R Ready sections (dropped onto a page whole) and page templates (a
 * whole page to start from), in the editor's left panel. Their texts are
 * the owner's to change; `w` gives them in the language being edited.
 */

export type SectionWord =
  // 313 The flower shop's looks C to F.
  | keyof (typeof FLORA_WORDS)["en"]
  // 311 The seven store looks (./words/store-looks.ts).
  | keyof typeof import("./words/store-looks").STORE_LOOK_WORDS.en
  | "heroTitle"
  | "tabBlog"
  | "acHeadline"
  | "acContinue"
  | "acStreakAndLive"
  | "acForYou"
  | "acSeeAll"
  | "acTabExplore"
  | "bpContinue"
  | "bpLive"
  | "bpProgram"
  | "bpOneProgram"
  | "bpPart1"
  | "bpPart2"
  | "bpPart1Kind"
  | "bpPart2Kind"
  | "bpPart1Line"
  | "bpResume"
  | "bpWelcome"
  | "bpTimed"
  | "bpResultsLine"
  | "bpVerify"
  | "bpVerifyLine"
  | "bpLecturesLine"
  | "bpWhy4"
  | "bpWhy4Line"
  | "bpRecommend"
  | "bpReviews"
  | "bpQuote1"
  | "bpQuote1Where"
  | "bpQuote2"
  | "bpQuote2Where"
  | "bpAcademyLine"
  | "bpPart2Line"
  | "bpExams"
  | "bpExamsLine"
  | "bpMock"
  | "bpMockLine"
  | "bpResults"
  | "bpLectures"
  | "bpCourses"
  | "bpCoursesLine"
  | "bpSeeAll"
  | "bpWhy"
  | "bpWhyLine"
  | "bpWhy1"
  | "bpWhy1Line"
  | "bpWhy2"
  | "bpWhy2Line"
  | "bpWhy3"
  | "bpWhy3Line"
  | "bpChampions"
  | "bpChampionsLine"
  | "bpVisionA"
  | "bpVisionB"
  | "bpAcademy"
  | "bpSignIn"
  | "bpSignInLine"
  | "bpCoursesTitle"
  | "bpCoursesSub"
  | "bpMyLearning"
  | "bpLearningSub"
  | "bpExamsSub"
  | "bpMockBody"
  | "bpStartMock"
  | "bpMockKicker"
  | "bpAccountTitle"
  | "bpSettingsTitle"
  | "bpNotificationsTitle"
  | "bpWebSignedIn"
  | "bpSeeCourses"
  | "bpSeeCoursesLine"
  | "bpSignInButton"
  | "bpTabLearning"
  | "bpTabExams"
  | "travTabStays"
  | "travTabFlights"
  | "travTabTrips"
  | "travTabSaved"
  | "travTabBookings"
  | "travTabMessages"
  | "travTabAlerts"
  | "travTabHelp"
  | "acTabMine"
  | "acHeroTitle"
  | "acHeroButton"
  | "seeAll"
  | "uniTitle"
  | "uniText"
  | "uniButton"
  | "uniUpdates"
  | "uniStepOne"
  | "uniStepTwo"
  | "uniStepThree"
  | "heroText"
  | "heroButton"
  | "offerKicker"
  | "offerTitle"
  | "cta"
  | "featureFast"
  | "featureFastText"
  | "featureSafe"
  | "featureSafeText"
  | "featureSupport"
  | "featureSupportText"
  | "reviewText"
  | "reviewName"
  | "contactTitle"
  | "contactText"
  | "formTitle"
  | "formName"
  | "formPhone"
  | "formMessage"
  | "statsOne"
  | "statsTwo"
  | "statsThree"
  | "listTitle"
  // 103R.7 Words of the templates made for each project type.
  | "ctaLearn"
  | "ctaBook"
  | "ctaDonate"
  | "ctaEvents"
  | "ctaListings"
  | "ctaRead"
  | "sendTitle"
  | "sendText"
  | "sendButton"
  | "trackButton"
  | "stepsTitle"
  | "stepOne"
  | "stepTwo"
  | "stepThree"
  // 105.1.6 Food delivery from many restaurants.
  | "foodTitle"
  | "foodText"
  | "foodButton"
  | "foodOrders"
  | "foodStepOne"
  | "foodStepTwo"
  | "foodStepThree"
  | "ctaFood"
  // 105.2 Ride hailing.
  | "rideTitle"
  | "rideText"
  | "rideButton"
  | "rideMyRides"
  | "rideStepOne"
  | "rideStepTwo"
  | "rideStepThree"
  | "ctaRide"
  // 105.3 Academies with many teachers.
  | "teachersTitle"
  | "teachersText"
  | "teachersButton"
  | "teachersCourses"
  | "teachersStepOne"
  | "teachersStepTwo"
  | "teachersStepThree"
  | "ctaTeachers"
  | "schoolTitle"
  | "schoolText"
  | "schoolButton"
  | "schoolUpdates"
  | "schoolStepOne"
  | "schoolStepTwo"
  | "schoolStepThree"
  | "ctaSchool"
  // 126 A travel app's welcome and its stays.
  | "travelTitle"
  | "travelText"
  | "travelStays"
  | "travelFlights"
  | "travelFeatured"
  // 107.3 Questions and answers, and an offer counting down.
  | "faqTitle"
  | "faqOneQ"
  | "faqOneA"
  | "faqTwoQ"
  | "faqTwoA"
  | "faqThreeQ"
  | "faqThreeA"
  | "saleTitle"
  | "saleText"
  | "saleEnded"
  // 112.4 A store's sections and the sliders.
  | "slideNewTitle"
  | "slideNewText"
  | "slideOfferTitle"
  | "slideOfferText"
  | "bannerOne"
  | "bannerOneText"
  | "bannerTwo"
  | "bannerTwoText"
  | "bannerThree"
  | "bannerThreeText"
  | "flashKicker"
  | "flashTitle"
  | "flashEnded"
  | "categoriesTitle"
  | "newTitle"
  | "bestTitle"
  | "onSaleTitle"
  | "dealTitle"
  | "lookTitle"
  | "lookText"
  | "brandsTitle"
  | "trustShip"
  | "trustShipText"
  | "trustReturn"
  | "trustReturnText"
  | "trustPay"
  | "trustPayText"
  | "trustHelp"
  | "trustHelpText"
  | "couponKicker"
  | "couponTitle"
  | "recentTitle"
  // 115.14 The marketplace's sections.
  | "mSearch"
  | "mKinds"
  | "mOffers"
  | "mOffersText"
  | "mCuisines"
  | "mDepartments"
  | "mClub"
  | "mNear"
  | "mRated"
  | "mFast"
  | "mFastText"
  | "mGrocery"
  | "mFree"
  | "mReorder"
  | "mHungry"
  | "mFastNear"
  | "mFastNearText"
  | "mMood"
  | "mClubFree"
  | "mClubFreeText"
  | "mShops"
  | "mShopsText"
  | "mAll"
  // 120 The Studio demos' pages after the home: their tabs' names and a word over each screen.
  | "tabHome"
  | "tabSend"
  | "tabShipments"
  | "tabRestaurants"
  | "tabMyOrders"
  | "tabOrders"
  | "tabSearch"
  | "tabClub"
  | "tabRide"
  | "tabMyRides"
  | "tabSchool"
  | "tabCourses"
  | "tabMyCourses"
  | "tabAccount"
  | "tipSend"
  | "tipShipments"
  | "tipRestaurants"
  | "tipFoodOrders"
  | "tipMyRides"
  | "tipSchool"
  | "tipCourses"
  | "tipMyCourses"
  // 167 The account page's Sign out element.
  | "signOut"
  // 128 The photo-first templates (Sofra Eats's and Zad's homes) and Zad's tabs.
  | "fpDeliverTo"
  | "fpArea"
  | "fpHeadline"
  | "fpSearch"
  | "fpGrill"
  | "fpPizza"
  | "fpKofta"
  | "fpTawook"
  | "fpSweets"
  | "fpLoved"
  | "fpTasteTitle"
  | "fpTasteText"
  | "mpSearch"
  | "mpKicker"
  | "mpOffer"
  | "mpShopNow"
  | "mpFruit"
  | "mpFruitText"
  | "mpVeg"
  | "mpVegText"
  | "mpBakery"
  | "mpBakeryText"
  | "mpDairy"
  | "mpDairyText"
  | "mpNear"
  | "mpShopsTitle"
  | "tabShops"
  | "tabShop"
  | "tabCart"
  // 128 The premium delivery, ride and taxi demos' words (lib/studio/demo-designs).
  | "brandName"
  | "deliveryHeadline"
  | "deliveryPickup"
  | "deliveryFrom"
  | "deliveryWhereTo"
  | "deliverySend"
  | "deliverySameDay"
  | "deliverySameDayText"
  | "deliveryExpress"
  | "deliveryExpressText"
  | "deliverySendBanner"
  | "deliverySendBannerText"
  | "deliveryShipmentsBanner"
  | "deliveryShipmentsBannerText"
  | "rideHeadline"
  | "rideSearch"
  | "rideNow"
  | "rideHome"
  | "rideOffice"
  | "rideAirport"
  | "rideEconomy"
  | "rideEconomyText"
  | "rideComfort"
  | "rideComfortText"
  | "rideVan"
  | "rideVanText"
  | "rideRidesBanner"
  | "rideRidesBannerText"
  | "taxiHeadline"
  | "taxiWhereTo"
  | "taxiAirportTitle"
  | "taxiBook"
  | "taxiRidesBanner"
  // 128 The approved Studio demos' homes: the school's (Nakhla School) and the teachers' (Rawaq Academy), and their pages.
  | "sdWelcome"
  | "sdWeek"
  | "sdAllNews"
  | "sdFair"
  | "sdParents"
  | "rqKicker"
  | "rqTitle"
  | "rqMeet"
  | "rqAllTeachers"
  | "rqPopular"
  | "rqP1"
  | "rqP1i"
  | "rqP2"
  | "rqP2i"
  | "rqP3"
  | "rqP3i"
  | "rqP4"
  | "rqP4i"
  | "tabTeachers"
  | "tipTeachers"
  // 130 The Signature looks (lib/studio/demo-designs/signature-words.ts).
  | SignatureWord
  // 131.20 Leqaa's looks, pages and sections (lib/studio/demo-designs/leqaa-signature.ts).
  | Extract<AppWord, `lq${string}`>
  // 208 Lujain's looks, pages and sections (lib/studio/demo-designs/clothes-signature.ts), and the installments tag.
  | Extract<AppWord, `cl${string}`>
  // 209 Cosmetics: Velours's looks, pages and sections (lib/studio/demo-designs/beauty-signature.ts).
  | Extract<AppWord, `bt${string}`>
  // 209 Kids' clothes: Toota's looks, pages and sections (lib/studio/demo-designs/kids-signature.ts).
  | Extract<AppWord, `kd${string}`>
  // 209 Toys
  // 209 Toot's looks, pages and sections (lib/studio/demo-designs/toys-signature.ts).
  | Extract<AppWord, `ty${string}`>
  | "installmentsSoon"
  // 210 The shop types' shared parts (lib/studio/demo-designs/shop-kit-parts.ts), home decor's, crochet's and furniture's looks.
  | Extract<AppWord, `sk${string}` | `dc${string}` | `cr${string}` | `fu${string}`>
  // 211 Nova's looks, pages and sections (lib/studio/demo-designs/mobiles-signature.ts).
  | Extract<AppWord, `mb${string}`>
  // 211 Nawah's looks, pages and sections (lib/studio/demo-designs/computers-signature.ts).
  | Extract<AppWord, `pc${string}`>
  // 211 Madar's looks, pages and sections (lib/studio/demo-designs/electronics-signature.ts).
  | Extract<AppWord, `el${string}`>
  // 225 Furniture's looks C and D (MIZAN, MANZIL) and home decor's (ATHAR, MAZAJ): lib/studio/demo-designs/*-c-signature.ts, *-d-signature.ts.
  | Extract<AppWord, `mz${string}` | `mn${string}` | `at${string}` | `mj${string}`>
  // 223 Lujain's templates C and D (RUNWAY, the outfit builder); Toota's (the story world, the nursery).
  | Extract<AppWord, `rwy${string}` | `obd${string}` | `stw${string}` | `nrs${string}`>
  // 224 Velours's templates C and D, Ghurza's templates C and D (lib/studio/demo-designs/beauty-cd-signature.ts, crochet-cd-signature.ts).
  | Extract<AppWord, `vc${string}` | `vd${string}` | `gc${string}` | `gd${string}`>
  // 227 Madar's and Nawah's looks C and D (lib/studio/words/electronics-cd.ts and computers-cd.ts).
  | Extract<AppWord, `eb${string}` | `es${string}` | `pb${string}` | `pw${string}`>
  // 260 The car showroom templates (lib/studio/words/showroom.ts).
  | Extract<AppWord, `sr${string}`>
  // 289 Maarad, the clothes marketplace (lib/studio/words/maarad.ts).
  | Extract<AppWord, `mrd${string}`>
  // 310 The real estate company's own tab (lib/studio/words/realty.ts).
  | Extract<AppWord, `rn${string}`>;

export interface SectionContext {
  brand: string;
  /** The app's main list, for products, courses, services and the rest. */
  source: ItemSource | null;
  w: (word: SectionWord) => string;
  newId?: () => string;
  /** 103R.7 What the main buttons say and open, as a template for the project type sets them. */
  button?: { word: SectionWord; action: Action | null };
  /** 105.1.6 The three steps' words, as a template for the project type sets them. */
  steps?: readonly [SectionWord, SectionWord, SectionWord];
  /** 112.4 One of Yallapp's pictures (public/design-pictures) at the platform's address; missing, none. */
  picture?: (file: string) => string | null;
  /** 112.4 The first entries of the app's main list (a look's spots open them). */
  entries?: readonly { id: string }[];
  /** The app's name, for a demo's template that writes it. */
  app?: string;
  /** The language `w` writes in (the dashboard's): a demo's template writes its own texts in it, with the others as translations. */
  lang?: "en" | "ar" | "tr";
  /** 128 The Studio demo whose pages these are (the demo app, a project its template starts, its whole design): its own pages after the home, in its own look (lib/studio/demo-designs); missing, none. */
  demo?: StudioDemoId;
  /** 130 The Signature look of the demo these pages are in (lib/studio/demo-designs/signature.ts); missing, the demo's look A (the demo itself). */
  look?: SignatureLook;
  /** 130.62 The project's kind, for a landing template's photos, words, screens and live card (lib/studio/premium-landings.ts); missing, the general ones. */
  kind?: ProjectKind | null;
  /** 183 The project's main screen (lib/app/kinds.ts `mainScreenOf`): what `brand`'s "Start now" opens; missing, nothing until the app is served. */
  main?: Action;
  /** 208 False when a look's home is made alone (another project's template, a ready section): its taps then open none of the look's own pages (the category menu, the size guide), which that project hasn't; missing, they are made with it. */
  ownPages?: boolean;
}

/** 103R.7 The project types a section or template is made for; none: every type. */
export interface Fits {
  types?: readonly AppType[];
  verticals?: readonly AppVertical[];
  /** 131.20 Only the type's own kind, without a vertical (a store, not a restaurant). */
  plain?: boolean;
}

export interface SectionInfo {
  id: string;
  icon: string;
  make: (ctx: SectionContext) => StudioNode;
  fits?: Fits;
  /** Shown only to projects with categories to list. */
  needsCategories?: boolean;
  /** 130.62 Marked new in Studio's list. */
  isNew?: boolean;
}

/** The host of a site address, without www (`australiandentalacademy.com`), or null. */
export function siteHost(site: string | null | undefined): string | null {
  if (!site) return null;
  try {
    return new URL(/^https?:\/\//i.test(site) ? site : `https://${site}`).hostname.toLowerCase().replace(/^www\./, "");
  } catch {
    return null;
  }
}

/** Whether an app on this site may take the template: every template, but a client's own only on its site. */
export function templateAllowed(template: Pick<TemplateInfo, "sites">, site: string | null | undefined): boolean {
  if (!template.sites) return true;
  const host = siteHost(site);
  return !!host && template.sites.includes(host);
}

/** The project's type and vertical (`App.appType`, `App.vertical`). */
export interface ProjectKind {
  type: AppType;
  vertical: AppVertical | null;
}

const screen = (name: NonNullable<Action["screen"]>): Action => ({ type: "screen", screen: name });

const pad = (v: number, h: number) => ({ top: v, end: h, bottom: v, start: h });

function text(ctx: SectionContext, value: string, extra: Partial<StudioNode> = {}): StudioNode {
  return { id: (ctx.newId ?? newNodeId)(), type: "text", text: value, ...extra };
}

/** 115.14 A marketplace section: a `market` element with its own title and text, for marketplace projects. */
const MARKETPLACE: Fits = { types: ["food"], verticals: ["marketplace"] };
function marketSection(
  id: string,
  icon: string,
  section: StudioMarket["section"],
  title: SectionWord | null,
  textWord: SectionWord | null = null,
  extra: { market?: Omit<StudioMarket, "section">; top?: number } = {},
): SectionInfo {
  return {
    id,
    icon,
    fits: MARKETPLACE,
    make: (ctx) => ({
      id: (ctx.newId ?? newNodeId)(),
      type: "market",
      market: { section, ...(extra.market ?? {}) },
      ...(title ? { title: ctx.w(title) } : {}),
      ...(textWord ? { text: ctx.w(textWord) } : {}),
      margin: pad(extra.top ?? 10, 0),
    }),
  };
}

/** 105.4 A school's welcome in its words: a button to the school and one to what's new. */
/**
 * 124.7 A school's news, which never has pictures: each entry a card of
 * words (its date on a chip, its title and a line or two of it) instead of
 * a picture tile, under "What's new".
 */
function schoolNewsList(ctx: SectionContext): StudioNode {
  const id = () => (ctx.newId ?? newNodeId)();
  return {
    id: id(),
    type: "column",
    name: ctx.w("schoolUpdates"),
    gap: 8,
    padding: pad(6, 10),
    children: [
      text(ctx, ctx.w("schoolUpdates"), { font: { size: 17, weight: 800 } }),
      {
        id: id(),
        type: "items",
        source: "school_news",
        layout: "list",
        gap: 10,
        query: { limit: 4, category_id: null, featured: false, sort: "newest", ids: [] },
        card: {
          id: id(),
          type: "column",
          gap: 6,
          padding: pad(14, 14),
          radius: 16,
          background: "#FFFFFF",
          dark_background: "#22203A",
          shadow: "light",
          children: [
            { id: id(), type: "row", children: [{ id: id(), type: "text", bind: "badge", font: { size: 11, weight: 800 }, padding: pad(3, 9), radius: 9, background: ctx.brand, color: "#FFFFFF" }] },
            { id: id(), type: "text", bind: "title", max_lines: 2, font: { size: 15, weight: 700 } },
            { id: id(), type: "text", bind: "subtitle", max_lines: 2, font: { size: 13 }, opacity: 0.75 },
          ],
        },
      },
    ],
  };
}

function schoolWelcome(ctx: SectionContext, words: { title: SectionWord; text: SectionWord; button: SectionWord; updates: SectionWord }, icon: string): StudioNode {
  return {
    id: (ctx.newId ?? newNodeId)(),
    type: "column",
    name: ctx.w(words.title),
    gap: 10,
    padding: pad(22, 18),
    margin: pad(12, 10),
    radius: 18,
    background: ctx.brand,
    color: "#FFFFFF",
    children: [
      { id: (ctx.newId ?? newNodeId)(), type: "icon", icon, icon_size: 34, color: "#FFFFFF" },
      text(ctx, ctx.w(words.title), { font: { size: 24, weight: 800, line_height: 1.25 } }),
      text(ctx, ctx.w(words.text), { font: { size: 14 }, opacity: 0.9 }),
      {
        id: (ctx.newId ?? newNodeId)(),
        type: "row",
        gap: 8,
        children: [
          {
            id: (ctx.newId ?? newNodeId)(),
            type: "button",
            text: ctx.w(words.button),
            width: "hug",
            height: 42,
            radius: 12,
            background: "#FFFFFF",
            color: ctx.brand,
            font: { weight: 800, size: 14 },
            padding: pad(0, 18),
            action: screen("school"),
            motion: { press: "shrink" },
          },
          // As before the welcome was shared (the border as the other sections draw it).
          {
            id: (ctx.newId ?? newNodeId)(),
            type: "button",
            text: ctx.w(words.updates),
            width: "hug",
            height: 42,
            radius: 12,
            border: { width: 1.5, color: "#FFFFFF" },
            color: "#FFFFFF",
            font: { weight: 700, size: 14 },
            padding: pad(0, 16),
            action: screen("notifications"),
          } as StudioNode,
        ],
      },
    ],
  };
}

export const SECTIONS: readonly SectionInfo[] = [
  {
    id: "hero",
    icon: "web_asset",
    make: (ctx) => ({
      id: (ctx.newId ?? newNodeId)(),
      type: "column",
      name: ctx.w("heroTitle"),
      gap: 10,
      padding: pad(22, 18),
      margin: pad(12, 10),
      radius: 18,
      background: ctx.brand,
      color: "#FFFFFF",
      children: [
        text(ctx, ctx.w("heroTitle"), { font: { size: 24, weight: 800, line_height: 1.25 } }),
        text(ctx, ctx.w("heroText"), { font: { size: 14 }, opacity: 0.9 }),
        {
          id: (ctx.newId ?? newNodeId)(),
          type: "button",
          text: ctx.w(ctx.button?.word ?? "heroButton"),
          width: "hug",
          height: 42,
          radius: 12,
          background: "#FFFFFF",
          color: ctx.brand,
          font: { weight: 800, size: 14 },
          padding: pad(0, 18),
          action: ctx.button?.action ?? null,
        },
      ],
    }),
  },
  {
    id: "offer",
    icon: "view_carousel",
    make: (ctx) => ({
      id: (ctx.newId ?? newNodeId)(),
      type: "stack",
      name: ctx.w("offerKicker"),
      height: 150,
      radius: 18,
      margin: pad(12, 10),
      background: "#E8B04B",
      children: [
        {
          id: (ctx.newId ?? newNodeId)(),
          type: "column",
          // 124.6 As tall as the offer, so its words sit at its foot in the app too.
          height: 150,
          align: "end",
          padding: pad(14, 14),
          color: "#14361F",
          children: [text(ctx, ctx.w("offerKicker"), { font: { size: 12, weight: 700 } }), text(ctx, ctx.w("offerTitle"), { font: { size: 20, weight: 800, line_height: 1.3 } })],
        },
      ],
    }),
  },
  {
    id: "categories",
    icon: "label",
    needsCategories: true,
    make: (ctx) => ({ id: (ctx.newId ?? newNodeId)(), type: "categories", source: ctx.source ?? undefined, padding: pad(8, 10) }),
  },
  {
    id: "products",
    icon: "grid_view",
    make: (ctx) => (ctx.source === "school_news" ? schoolNewsList(ctx) : {
      id: (ctx.newId ?? newNodeId)(),
      type: "column",
      name: ctx.w("listTitle"),
      gap: 8,
      padding: pad(6, 10),
      children: [
        text(ctx, ctx.w("listTitle"), { font: { size: 17, weight: 800 } }),
        { id: (ctx.newId ?? newNodeId)(), type: "items", source: ctx.source ?? undefined, layout: "grid", columns: 2, gap: 10, query: { limit: 4, category_id: null, featured: false, sort: "newest", ids: [] } },
      ],
    }),
  },
  {
    id: "cta",
    icon: "smart_button",
    make: (ctx) => ({
      id: (ctx.newId ?? newNodeId)(),
      type: "button",
      text: ctx.w(ctx.button?.word ?? "cta"),
      action: ctx.button?.action ?? null,
      width: "fill",
      height: 46,
      radius: 14,
      background: ctx.brand,
      color: "#FFFFFF",
      font: { weight: 800, size: 15 },
      text_align: "center",
      icon: "arrow_forward",
      margin: pad(10, 18),
      shadow: "medium",
      motion: { press: "shrink" },
    }),
  },
  {
    id: "features",
    icon: "view_column",
    make: (ctx) => {
      const feature = (icon: string, title: SectionWord, body: SectionWord): StudioNode => ({
        id: (ctx.newId ?? newNodeId)(),
        type: "column",
        width: "fill",
        gap: 4,
        padding: pad(12, 10),
        radius: 14,
        background: "#FFFFFF",
        dark_background: "#22203A",
        shadow: "light",
        cross: "center",
        text_align: "center",
        children: [
          { id: (ctx.newId ?? newNodeId)(), type: "icon", icon, icon_size: 26, color: ctx.brand },
          text(ctx, ctx.w(title), { font: { size: 13, weight: 800 }, text_align: "center" }),
          text(ctx, ctx.w(body), { font: { size: 11 }, opacity: 0.75, text_align: "center" }),
        ],
      });
      return {
        id: (ctx.newId ?? newNodeId)(),
        type: "row",
        gap: 8,
        padding: pad(8, 10),
        children: [feature("bolt", "featureFast", "featureFastText"), feature("verified_user", "featureSafe", "featureSafeText"), feature("support_agent", "featureSupport", "featureSupportText")],
      };
    },
  },
  {
    id: "stats",
    icon: "monitoring",
    make: (ctx) => ({
      id: (ctx.newId ?? newNodeId)(),
      type: "row",
      align: "around",
      padding: pad(14, 10),
      margin: pad(8, 10),
      radius: 16,
      background: "#0E0D24",
      color: "#F4EFE6",
      children: (["statsOne", "statsTwo", "statsThree"] as const).map((w) => text(ctx, ctx.w(w), { font: { size: 13, weight: 700 }, text_align: "center" })),
    }),
  },
  {
    id: "review",
    icon: "star",
    make: (ctx) => ({
      id: (ctx.newId ?? newNodeId)(),
      type: "column",
      gap: 6,
      padding: pad(14, 14),
      margin: pad(8, 10),
      radius: 16,
      background: "#FFFFFF",
      dark_background: "#22203A",
      shadow: "light",
      children: [
        { id: (ctx.newId ?? newNodeId)(), type: "ratings", rating: 5, text: "" },
        text(ctx, ctx.w("reviewText"), { font: { size: 14, italic: true } }),
        text(ctx, ctx.w("reviewName"), { font: { size: 12, weight: 700 }, opacity: 0.75 }),
      ],
    }),
  },
  {
    id: "contact",
    icon: "map",
    make: (ctx) => ({
      id: (ctx.newId ?? newNodeId)(),
      type: "column",
      gap: 8,
      padding: pad(8, 10),
      children: [
        text(ctx, ctx.w("contactTitle"), { font: { size: 17, weight: 800 } }),
        text(ctx, ctx.w("contactText"), { font: { size: 13 }, opacity: 0.8 }),
        { id: (ctx.newId ?? newNodeId)(), type: "map", map: { lat: 30.0444, lng: 31.2357 }, height: 170, radius: 14 },
      ],
    }),
  },
  {
    id: "form",
    icon: "list_alt",
    make: (ctx) => ({
      id: (ctx.newId ?? newNodeId)(),
      type: "column",
      gap: 8,
      padding: pad(8, 14),
      children: [
        text(ctx, ctx.w("formTitle"), { font: { size: 17, weight: 800 } }),
        {
          id: (ctx.newId ?? newNodeId)(),
          type: "form",
          form: {
            send_to: "email",
            submit_label: null,
            success_text: null,
            fields: [
              { id: "name", kind: "text", label: ctx.w("formName"), required: true, options: null },
              { id: "phone", kind: "phone", label: ctx.w("formPhone"), required: true, options: null },
              { id: "message", kind: "long_text", label: ctx.w("formMessage"), required: false, options: null },
            ],
          },
        },
      ],
    }),
  },
  {
    // 107.3 Questions people ask, each answer opening under its question.
    id: "faq",
    icon: "unfold_more",
    make: (ctx) => {
      const id = () => (ctx.newId ?? newNodeId)();
      const qa = (q: SectionWord, a: SectionWord): StudioNode => ({ id: id(), type: "column", title: ctx.w(q), padding: { top: 0, end: 0, bottom: 8, start: 0 }, children: [text(ctx, ctx.w(a), { font: { size: 14 }, opacity: 0.85 })] });
      return {
        id: id(),
        type: "column",
        gap: 6,
        padding: pad(8, 14),
        children: [
          text(ctx, ctx.w("faqTitle"), { font: { size: 17, weight: 800 } }),
          { id: id(), type: "accordion", gap: 4, children: [qa("faqOneQ", "faqOneA"), qa("faqTwoQ", "faqTwoA"), qa("faqThreeQ", "faqThreeA")] },
        ],
      };
    },
  },
  {
    // 107.3 An offer counting down to its end, a week from when it's added.
    id: "sale",
    icon: "timer",
    make: (ctx) => {
      const ends = new Date(Date.now() + 7 * 86_400_000);
      ends.setUTCMinutes(0, 0, 0);
      return {
        id: (ctx.newId ?? newNodeId)(),
        type: "column",
        gap: 10,
        padding: pad(16, 16),
        margin: pad(8, 10),
        radius: 18,
        background: ctx.brand,
        color: "#FFFFFF",
        children: [
          text(ctx, ctx.w("saleTitle"), { font: { size: 20, weight: 800 }, text_align: "center" }),
          text(ctx, ctx.w("saleText"), { font: { size: 13 }, opacity: 0.9, text_align: "center" }),
          { id: (ctx.newId ?? newNodeId)(), type: "countdown", ends_at: ends.toISOString(), text: ctx.w("saleEnded"), text_align: "center" },
        ],
      };
    },
  },
  {
    id: "search",
    icon: "search",
    make: (ctx) => ({ id: (ctx.newId ?? newNodeId)(), type: "search", text: "", radius: 12, margin: pad(8, 10), background: "#FFFFFF", dark_background: "#22203A" }),
  },
  {
    // 103R.7 How it works, in three numbered steps.
    id: "steps",
    icon: "route",
    make: (ctx) => {
      const step = (n: number, word: SectionWord): StudioNode => ({
        id: (ctx.newId ?? newNodeId)(),
        type: "row",
        gap: 10,
        cross: "center",
        children: [
          {
            id: (ctx.newId ?? newNodeId)(),
            type: "text",
            text: String(n),
            width: 30,
            height: 30,
            radius: 15,
            background: ctx.brand,
            color: "#FFFFFF",
            text_align: "center",
            font: { size: 14, weight: 800, line_height: 2.1 },
          },
          text(ctx, ctx.w(word), { font: { size: 14, weight: 600 }, width: "fill" }),
        ],
      });
      return {
        id: (ctx.newId ?? newNodeId)(),
        type: "column",
        name: ctx.w("stepsTitle"),
        gap: 10,
        padding: pad(14, 14),
        margin: pad(8, 10),
        radius: 16,
        background: "#FFFFFF",
        dark_background: "#22203A",
        shadow: "light",
        children: [text(ctx, ctx.w("stepsTitle"), { font: { size: 17, weight: 800 } }), ...(ctx.steps ?? (["stepOne", "stepTwo", "stepThree"] as const)).map((word, i) => step(i + 1, word))],
      };
    },
  },
  {
    // 104 A delivery company's welcome: send a parcel, or follow one.
    id: "send",
    icon: "local_shipping",
    fits: { types: ["delivery"] },
    make: (ctx) => ({
      id: (ctx.newId ?? newNodeId)(),
      type: "column",
      name: ctx.w("sendTitle"),
      gap: 10,
      padding: pad(22, 18),
      margin: pad(12, 10),
      radius: 18,
      background: ctx.brand,
      color: "#FFFFFF",
      children: [
        { id: (ctx.newId ?? newNodeId)(), type: "icon", icon: "local_shipping", icon_size: 34, color: "#FFFFFF" },
        text(ctx, ctx.w("sendTitle"), { font: { size: 24, weight: 800, line_height: 1.25 } }),
        text(ctx, ctx.w("sendText"), { font: { size: 14 }, opacity: 0.9 }),
        {
          id: (ctx.newId ?? newNodeId)(),
          type: "row",
          gap: 8,
          children: [
            {
              id: (ctx.newId ?? newNodeId)(),
              type: "button",
              text: ctx.w("sendButton"),
              width: "hug",
              height: 42,
              radius: 12,
              background: "#FFFFFF",
              color: ctx.brand,
              font: { weight: 800, size: 14 },
              padding: pad(0, 18),
              action: screen("send_parcel"),
              motion: { press: "shrink" },
            },
            {
              id: (ctx.newId ?? newNodeId)(),
              type: "button",
              text: ctx.w("trackButton"),
              width: "hug",
              height: 42,
              radius: 12,
              border: { width: 1.5, color: "#FFFFFF" },
              color: "#FFFFFF",
              font: { weight: 700, size: 14 },
              padding: pad(0, 16),
              action: screen("shipments"),
            },
          ],
        },
      ],
    }),
  },
  // 115.14 The marketplace's sections: one `market` element each, drawn by the app from the marketplace's data.
  marketSection("m_address", "location_on", "address", null, "mSearch", { top: 8 }),
  marketSection("m_kinds", "category", "kinds", "mKinds"),
  marketSection("m_offers", "local_offer", "offers", "mOffers", "mOffersText", { market: { style: "spotlight" } }),
  marketSection("m_cuisines", "restaurant_menu", "cuisines", "mCuisines"),
  marketSection("m_departments", "grocery", "cuisines", "mDepartments", null, { market: { kind: "grocery" } }),
  marketSection("m_club", "workspace_premium", "club", "mClub"),
  marketSection("m_near", "near_me", "vendors", "mNear", null, { market: { sort: "nearest" } }),
  marketSection("m_rated", "star", "vendors", "mRated", null, { market: { sort: "rating", style: "tiles" } }),
  marketSection("m_fast", "bolt", "vendors", "mFast", "mFastText", { market: { sort: "fastest", style: "list", limit: 6 } }),
  marketSection("m_grocery", "shopping_cart", "vendors", "mGrocery", null, { market: { kind: "grocery", style: "spotlight" } }),
  marketSection("m_free", "two_wheeler", "vendors", "mFree", null, { market: { free_delivery: true } }),
  marketSection("m_reorder", "refresh", "reorder", "mReorder"),
  {
    // 105.1.6 A food delivery company's welcome: order from the restaurants near you, or follow an order.
    id: "food",
    icon: "delivery_dining",
    fits: { types: ["food"] },
    make: (ctx) => ({
      id: (ctx.newId ?? newNodeId)(),
      type: "column",
      name: ctx.w("foodTitle"),
      gap: 10,
      padding: pad(22, 18),
      margin: pad(12, 10),
      radius: 18,
      background: ctx.brand,
      color: "#FFFFFF",
      children: [
        { id: (ctx.newId ?? newNodeId)(), type: "icon", icon: "restaurant", icon_size: 34, color: "#FFFFFF" },
        text(ctx, ctx.w("foodTitle"), { font: { size: 24, weight: 800, line_height: 1.25 } }),
        text(ctx, ctx.w("foodText"), { font: { size: 14 }, opacity: 0.9 }),
        {
          id: (ctx.newId ?? newNodeId)(),
          type: "row",
          gap: 8,
          children: [
            {
              id: (ctx.newId ?? newNodeId)(),
              type: "button",
              text: ctx.w("foodButton"),
              width: "hug",
              height: 42,
              radius: 12,
              background: "#FFFFFF",
              color: ctx.brand,
              font: { weight: 800, size: 14 },
              padding: pad(0, 18),
              action: screen("restaurants"),
              motion: { press: "shrink" },
            },
            {
              id: (ctx.newId ?? newNodeId)(),
              type: "button",
              text: ctx.w("foodOrders"),
              width: "hug",
              height: 42,
              radius: 12,
              border: { width: 1.5, color: "#FFFFFF" },
              color: "#FFFFFF",
              font: { weight: 700, size: 14 },
              padding: pad(0, 16),
              action: screen("food_orders"),
            },
          ],
        },
      ],
    }),
  },
  {
    // 105.2 A ride company's welcome: ask for a ride, or see my rides.
    id: "ride",
    icon: "local_taxi",
    fits: { types: ["rides"] },
    make: (ctx) => ({
      id: (ctx.newId ?? newNodeId)(),
      type: "column",
      name: ctx.w("rideTitle"),
      gap: 10,
      padding: pad(22, 18),
      margin: pad(12, 10),
      radius: 18,
      background: ctx.brand,
      color: "#FFFFFF",
      children: [
        { id: (ctx.newId ?? newNodeId)(), type: "icon", icon: "local_taxi", icon_size: 34, color: "#FFFFFF" },
        text(ctx, ctx.w("rideTitle"), { font: { size: 24, weight: 800, line_height: 1.25 } }),
        text(ctx, ctx.w("rideText"), { font: { size: 14 }, opacity: 0.9 }),
        {
          id: (ctx.newId ?? newNodeId)(),
          type: "row",
          gap: 8,
          children: [
            {
              id: (ctx.newId ?? newNodeId)(),
              type: "button",
              text: ctx.w("rideButton"),
              width: "hug",
              height: 42,
              radius: 12,
              background: "#FFFFFF",
              color: ctx.brand,
              font: { weight: 800, size: 14 },
              padding: pad(0, 18),
              action: screen("ride"),
              motion: { press: "shrink" },
            },
            {
              id: (ctx.newId ?? newNodeId)(),
              type: "button",
              text: ctx.w("rideMyRides"),
              width: "hug",
              height: 42,
              radius: 12,
              border: { width: 1.5, color: "#FFFFFF" },
              color: "#FFFFFF",
              font: { weight: 700, size: 14 },
              padding: pad(0, 16),
              action: screen("my_rides"),
            },
          ],
        },
      ],
    }),
  },
  {
    // 105.3 An academy's welcome: meet its teachers, or browse the courses.
    id: "teachers",
    icon: "groups",
    fits: { types: ["lms"], verticals: ["instructors"] },
    make: (ctx) => ({
      id: (ctx.newId ?? newNodeId)(),
      type: "column",
      name: ctx.w("teachersTitle"),
      gap: 10,
      padding: pad(22, 18),
      margin: pad(12, 10),
      radius: 18,
      background: ctx.brand,
      color: "#FFFFFF",
      children: [
        { id: (ctx.newId ?? newNodeId)(), type: "icon", icon: "groups", icon_size: 34, color: "#FFFFFF" },
        text(ctx, ctx.w("teachersTitle"), { font: { size: 24, weight: 800, line_height: 1.25 } }),
        text(ctx, ctx.w("teachersText"), { font: { size: 14 }, opacity: 0.9 }),
        {
          id: (ctx.newId ?? newNodeId)(),
          type: "row",
          gap: 8,
          children: [
            {
              id: (ctx.newId ?? newNodeId)(),
              type: "button",
              text: ctx.w("teachersButton"),
              width: "hug",
              height: 42,
              radius: 12,
              background: "#FFFFFF",
              color: ctx.brand,
              font: { weight: 800, size: 14 },
              padding: pad(0, 18),
              action: screen("teachers"),
              motion: { press: "shrink" },
            },
            {
              id: (ctx.newId ?? newNodeId)(),
              type: "button",
              text: ctx.w("teachersCourses"),
              width: "hug",
              height: 42,
              radius: 12,
              border: { width: 1.5, color: "#FFFFFF" },
              color: "#FFFFFF",
              font: { weight: 700, size: 14 },
              padding: pad(0, 16),
              action: screen("courses"),
            },
          ],
        },
      ],
    }),
  },
  {
    // 105.4 A school's welcome: the school (timetable, homework, grades), or what's new.
    id: "school",
    icon: "school",
    fits: { types: ["school"] },
    make: (ctx) => schoolWelcome(ctx, { title: "schoolTitle", text: "schoolText", button: "schoolButton", updates: "schoolUpdates" }, "school"),
  },
  // A school in university mode: the same welcome in a university's words.
  {
    id: "university",
    icon: "apartment",
    fits: { types: ["school"] },
    make: (ctx) => schoolWelcome(ctx, { title: "uniTitle", text: "uniText", button: "uniButton", updates: "uniUpdates" }, "apartment"),
  },
  // 112.4 A store's own sections, then the sliders.
  ...STORE_SECTIONS,
  ...SLIDER_SECTIONS,
  // 128 Photo sections for every project (lib/studio/photo-sections.ts): a photo with words over a scrim, photo tiles with captions, people in circles.
  {
    id: "photo_hero",
    icon: "panorama",
    make: (ctx) =>
      photoHero(
        ctx,
        {
          photo: photoOf(ctx, "/stories/school/school-gate.jpg"),
          height: 240,
          shade: "#101828",
          radius: 24,
          margin: pad(10, 16),
          words: [
            text(ctx, ctx.w("heroTitle"), { color: "#FFFFFF", font: { size: 26, weight: 800, line_height: 1.1 } }),
            text(ctx, ctx.w("heroText"), { color: "#FFFFFF", opacity: 0.9, font: { size: 14 } }),
          ],
        },
        ctx.w("heroTitle"),
      ),
  },
  {
    id: "photo_tiles",
    icon: "photo_library",
    make: (ctx) =>
      photoTiles(
        ctx,
        [
          { photo: photoOf(ctx, "/stories/academy/academy-desk.jpg"), caption: "bannerOne" },
          { photo: photoOf(ctx, "/stories/academy/academy-breakfast.jpg"), caption: "bannerTwo" },
        ],
        ctx.w("bannerOne"),
      ),
  },
  {
    id: "people_row",
    icon: "groups",
    make: (ctx) =>
      peopleRow(
        ctx,
        [
          { initials: "rqP1i", name: "rqP1", color: "#2E5E4E" },
          { initials: "rqP2i", name: "rqP2", color: "#B8893A" },
          { initials: "rqP3i", name: "rqP3", color: "#34336B" },
          { initials: "rqP4i", name: "rqP4", color: "#B4235A" },
        ],
        ctx.w("rqMeet"),
      ),
  },
  // 131.26 Every slider and section of Leqaa's two looks, for every store (lib/studio/demo-designs/leqaa-signature.ts).
  ...LEQAA_SECTIONS,
  // 208 The clothes type's parts (the category menu, the peeking hero, the deal, shop the look, the size card and chart) and the installments tag.
  ...CLOTHES_SECTIONS,
  // 209 Cosmetics: the shade finder, the skin quiz, the routine, the rituals, the brands, the trust strip and B's clinic parts.
  ...BEAUTY_SECTIONS,
  // 209 Kids' clothes: Toota's parts (the category menu, the peeking heroes, shopping by age, the size finder and chart, the worlds, the gifts, the occasions, the deal, the best loved and the promises).
  ...KIDS_SECTIONS,
  // 209 Toys
  // 209 The toys type's parts (the category menu, shopping by age, safety first, the gift finder and wraps, gifts under a price, the lab, the ready box).
  ...TOYS_SECTIONS,
  ...TOYS_C_SECTIONS,
  ...TOYS_D_SECTIONS,
  // 211 The electronics type's parts (trade-in, compare, specs, the services, the star, the brands, the top five, the bundle).
  ...ELECTRONICS_SECTIONS,
  INSTALLMENTS_SECTION,
  // 210 The shop types' shared parts, then home decor's, crochet's and furniture's.
  ...SHOP_KIT_SECTIONS,
  ...DECOR_SECTIONS,
  ...CROCHET_SECTIONS,
  // 224 Velours's and Ghurza's templates C and D: their own parts.
  ...BEAUTY_CD_SECTIONS,
  ...CROCHET_CD_SECTIONS,
  ...FURNITURE_SECTIONS,
  // 211 The mobiles type's parts (trade-in, compare, by storage, certified used, accessories, brands, bundle, numbers).
  ...MOBILES_SECTIONS,
  ...MOBILES_C_SECTIONS,
  ...MOBILES_D_SECTIONS,
  // 211 The computers type's parts: Build your PC, the spec filters, ready builds compared, the device of the week, the services.
  ...COMPUTERS_SECTIONS,
  // 212 The listing filters (sizes, colours, price, brand), for every store and shop type.
  {
    id: "listing_filters",
    icon: "tune",
    isNew: true,
    fits: { types: ["store"] },
    make: (ctx) => ({ id: (ctx.newId ?? newNodeId)(), type: "listing_filters", padding: pad(8, 16) }),
  },
  // 130.62 The new premium landings' openings, for every project (lib/studio/premium-landings.ts), at the end.
  ...LANDING_SECTIONS,
];

/** 103R.7 Whether a section or template is made for this project (or for every project). */
export function fitsKind(fits: Fits | undefined, kind: ProjectKind | null): boolean {
  if (!fits || !kind) return !fits;
  if (fits.types && !fits.types.includes(kind.type)) return false;
  if (fits.verticals && (kind.vertical === null || !fits.verticals.includes(kind.vertical))) return false;
  if (fits.plain && kind.vertical) return false;
  return true;
}

/** The ready sections for a project: its type's own first, then the general ones; no categories where it has none. */
export function sectionsFor(kind: ProjectKind | null, options: { categories?: boolean } = {}): SectionInfo[] {
  const shown = SECTIONS.filter((s) => options.categories !== false || !s.needsCategories);
  return [...shown.filter((s) => s.fits && fitsKind(s.fits, kind)), ...shown.filter((s) => !s.fits)];
}

export interface TemplateInfo {
  id: string;
  icon: string;
  make: (ctx: SectionContext) => StudioPage;
  fits?: Fits;
  /** Templates = demos: the Studio demo whose first page this is (lib/studio/demo-templates.ts), shown first for its kind. */
  demo?: StudioDemoId;
  /** 130 The demo's Signature look this template makes, the whole app in it (`<demo>_signature_<look>`). */
  look?: SignatureLook;
  /** Shown as the recommended start. */
  recommended?: boolean;
  /** 123 What the template sets for the whole project besides its home: its bar, tabs, screens and colours (lib/studio/academy.ts). */
  project?: TemplateProject;
  /** 130.62 Marked new in Studio's list. */
  isNew?: boolean;
  /** 258 Offered only to the apps on these sites (their host, without www): a client's own template. */
  sites?: readonly string[];
}

function pageOf(ctx: SectionContext, sections: string[], header: StudioPage["header"]): StudioPage {
  return {
    header,
    body: { id: (ctx.newId ?? newNodeId)(), type: "column", gap: 4, padding: { bottom: 16 }, children: sections.map((id) => SECTIONS.find((s) => s.id === id)!.make(ctx)) },
  };
}

/** 132.40 A page of sections in the project's language, with Studio's other languages as translations, as a demo's home has them. */
function translatedPageOf(ctx: SectionContext, sections: string[], header: StudioPage["header"]): StudioPage {
  const { ctx: words, page } = translating(ctx);
  return page(pageOf(words, sections, header));
}

/** A template for one kind of project: its sections, with its main buttons saying and opening `button`. */
function typed(id: string, icon: string, fits: Fits, sections: string[], header: StudioPage["header"], button?: SectionContext["button"], steps?: SectionContext["steps"]): TemplateInfo {
  return { id, icon, fits, make: (ctx) => translatedPageOf({ ...ctx, ...(button ? { button } : {}), ...(steps ? { steps } : {}) }, sections, header) };
}

// 105.1.6 Food delivery: the main buttons open the restaurants; the steps say how an order reaches the door.
const FOOD: Fits = { types: ["food"] };
const FOOD_BUTTON: SectionContext["button"] = { word: "ctaFood", action: screen("restaurants") };
const FOOD_STEPS: SectionContext["steps"] = ["foodStepOne", "foodStepTwo", "foodStepThree"];

// 105.2 Ride hailing: the main buttons ask for a ride; the steps say how a ride comes.
const RIDES: Fits = { types: ["rides"] };
const RIDE_BUTTON: SectionContext["button"] = { word: "ctaRide", action: screen("ride") };
const RIDE_STEPS: SectionContext["steps"] = ["rideStepOne", "rideStepTwo", "rideStepThree"];

// 105.3 Academies with many teachers: the main buttons open the teachers; the steps say how students learn from them.
const TEACHERS: Fits = { types: ["lms"], verticals: ["instructors"] };
const TEACHERS_BUTTON: SectionContext["button"] = { word: "ctaTeachers", action: screen("teachers") };
const TEACHERS_STEPS: SectionContext["steps"] = ["teachersStepOne", "teachersStepTwo", "teachersStepThree"];

// 105.4 Schools: the main buttons open the school; the steps say how a family follows it.
const SCHOOL: Fits = { types: ["school"] };
const SCHOOL_BUTTON: SectionContext["button"] = { word: "ctaSchool", action: screen("school") };
const SCHOOL_STEPS: SectionContext["steps"] = ["schoolStepOne", "schoolStepTwo", "schoolStepThree"];

const STORE: Fits = { types: ["store"] };
const SHOP_HEADER: StudioPage["header"] = { type: "logo_actions", buttons: ["menu", "notifications", "cart", "account"] };

/**
 * Templates = demos: a Studio demo's home, made from its kind's own designed
 * page (lib/studio/demo-templates.ts DEMO_HOME_TEMPLATES; 128 the premium
 * ones lib/studio/demo-designs'), with its texts in Studio's other languages too. The
 * demo app adds how to sign in at its end (`atEnd`), 128 after the approved design.
 */
export function demoStudioPage(id: StudioDemoId, ctx: SectionContext, atEnd: readonly LayoutBlock[] = []): StudioPage {
  const { ctx: words, translate } = translating(ctx);
  // 223 A demo with Signature looks is its main look (C where it has one).
  const own = signatureLooksOf(id).length ? mainTemplateOf(id) : DEMO_HOME_TEMPLATES[id];
  const page = TEMPLATES.find((t) => t.id === own)!.make({ ...words, demo: id });
  // 128 The demo's notes (how to sign in) last, a quiet card in its colours: the approved home stays whole above them.
  const inset = (page.body.padding?.start ?? 0) > 0 ? 0 : 16;
  const notes = atEnd.map((b) => studioNoteOf(ctx, id, b, inset)).filter((n): n is StudioNode => n !== null);
  return { ...page, body: { ...page.body, children: [...(translate(page.body).children ?? []), ...notes] } };
}

/** Each Studio demo's home as a template, offered first and recommended for its kind. */
const DEMO_TEMPLATES: readonly TemplateInfo[] = (Object.keys(DEMO_ICONS) as (keyof typeof DEMO_ICONS)[]).map((id) => ({
  id: demoTemplateId(id),
  icon: DEMO_ICONS[id],
  demo: id,
  recommended: true,
  make: (ctx: SectionContext) => demoStudioPage(id, ctx),
}));

export const TEMPLATES: readonly TemplateInfo[] = [
  // Templates = demos: each Studio demo's home, offered first for its kind.
  ...DEMO_TEMPLATES,
  // 130 The Signature looks, two for each Studio demo (lib/studio/demo-designs/signature.ts): each the whole app in that look, offered first for its kind with its demo (look A is the demo itself).
  ...signatureTemplates(),
  // 103R.7 Each project type's own templates come first in the lists.
  // 112.4 Three for a store: a full shop, one for offers and one for looks and brands.
  typed("shop", "storefront", STORE, ["search", "hero_slider", "category_circles", "flash_sale", "new_arrivals", "coupon", "best_sellers", "brands", "trust", "recent"], SHOP_HEADER, { word: "cta", action: screen("cart") }),
  typed("shop_deals", "local_offer", STORE, ["banner_slider", "flash_sale", "deal", "category_pictures", "on_sale", "coupon", "trust"], SHOP_HEADER, { word: "cta", action: screen("cart") }),
  typed("shop_looks", "checkroom", STORE, ["peek_slider", "new_arrivals", "shop_look", "brands", "split_slider", "best_sellers", "recent"], { type: "logo_center", buttons: ["menu", "search", "cart"] }, { word: "cta", action: screen("cart") }),
  typed("menu", "restaurant_menu", { types: ["store"], verticals: ["restaurant"] }, ["hero", "categories", "products", "cta"], SHOP_HEADER, { word: "cta", action: screen("cart") }),
  // 126 A travel app's home: Explore as approved (the welcome, a stay or a flight, the featured stays), drawn by the app; the owner adds to it. 128 Safra's home, in the demos' registry (lib/studio/demo-designs/safra-travel.ts).
  demoDesignTemplate("travel"),
  // 123 The premium academy: the whole project, its home, bar, tabs, screens and colours.
  {
    id: "academy_premium",
    icon: "workspace_premium",
    fits: { types: ["lms"] },
    recommended: true,
    project: ACADEMY_PROJECT,
    make: (ctx: SectionContext) => {
      const { ctx: words, page } = translating(ctx);
      return page(academyHome(words));
    },
  },
  // 258 Bedo Pro, the Australian Dental Academy's app: the whole project in its navy, red and sky (lib/studio/bedo-pro.ts).
  {
    id: "bedo_pro",
    icon: "school",
    fits: { types: ["lms"] },
    // The academy's own: offered to its app alone.
    sites: [siteHost(BEDO_SITE)!],
    recommended: true,
    project: BEDO_PROJECT,
    make: (ctx: SectionContext) => {
      const { ctx: words, page } = translating(ctx);
      return page(bedoHome(words));
    },
  },
  // 260 The car showroom: Diwan the gazette, Mizan the telemetry, Layan the salon, each the whole project (lib/studio/showroom-templates.ts).
  ...showroomTemplates(),
  // 266 The car showroom, premium: Majd the night gallery and Raya the bold day, after the three (lib/studio/showroom-premium.ts).
  ...showroomPremiumTemplates(),
  // 310 The real estate company: Nasma, daylight and calm (lib/studio/realty-template.ts).
  ...realtyTemplates(),
  // 331 Home services: Osta (lib/studio/home-services-template.ts).
  ...homeServicesTemplates(),
  // 289 Maarad, the clothes marketplace: the whole project, its boutiques, sale and codes (lib/studio/maarad.ts).
  ...maaradTemplates(),
  // 311 The seven store looks with living scenes, once they open.
  ...(STORE_LOOKS_OPEN ? storeLookTemplates() : []),
  typed("courses", "school", { types: ["lms"] }, ["hero", "stats", "products", "review"], { type: "logo_actions", buttons: ["menu", "notifications", "account"] }, { word: "ctaLearn", action: screen("courses") }),
  typed("services", "event_available", { types: ["booking"] }, ["hero", "features", "products", "review"], { type: "logo_center", buttons: ["menu", "notifications"] }, { word: "ctaBook", action: screen("services") }),
  typed("listings", "home_work", { types: ["real_estate"] }, ["search", "hero", "products", "contact"], { type: "logo_actions", buttons: ["menu", "notifications", "account"] }, { word: "ctaListings", action: screen("favorites") }),
  typed("news", "newspaper", { types: ["news"] }, ["search", "categories", "products"], { type: "logo_center", buttons: ["menu", "notifications"] }, { word: "ctaRead", action: screen("articles") }),
  typed("events", "confirmation_number", { types: ["events"] }, ["hero", "products", "cta"], { type: "logo_actions", buttons: ["menu", "notifications", "account"] }, { word: "ctaEvents", action: screen("events") }),
  typed("charity", "volunteer_activism", { types: ["donations"] }, ["hero", "stats", "products", "review"], { type: "logo_center", buttons: ["menu", "notifications"] }, { word: "ctaDonate", action: screen("campaigns") }),
  typed("delivery", "local_shipping", { types: ["delivery"] }, ["send", "steps", "products", "contact"], { type: "logo_actions", buttons: ["menu", "notifications", "account"] }),
  // 105.1.6 Three ready-made designs for a food delivery company.
  typed("food", "delivery_dining", FOOD, ["food", "products", "steps", "cta"], { type: "logo_actions", buttons: ["menu", "notifications", "account"] }, FOOD_BUTTON, FOOD_STEPS),
  typed("food_offers", "local_offer", FOOD, ["offer", "products", "review", "cta"], { type: "logo_center", buttons: ["menu", "notifications"] }, FOOD_BUTTON),
  typed("food_brand", "restaurant", FOOD, ["hero", "stats", "products", "steps", "contact"], { type: "transparent", buttons: ["menu", "account"] }, FOOD_BUTTON, FOOD_STEPS),
  // 128 Food, photo first: Sofra Eats's approved home, for every food delivery project.
  demoDesignTemplate("food"),
  // 105.2 Three ready-made designs for a ride company.
  typed("ride", "local_taxi", RIDES, ["ride", "products", "steps", "cta"], { type: "logo_actions", buttons: ["menu", "notifications", "account"] }, RIDE_BUTTON, RIDE_STEPS),
  typed("ride_offers", "local_offer", RIDES, ["offer", "products", "review", "cta"], { type: "logo_center", buttons: ["menu", "notifications"] }, RIDE_BUTTON),
  typed("ride_brand", "directions_car", RIDES, ["hero", "stats", "features", "steps", "contact"], { type: "transparent", buttons: ["menu", "account"] }, RIDE_BUTTON, RIDE_STEPS),
  // 105.3 Three ready-made designs for an academy with many teachers.
  typed("teachers", "groups", TEACHERS, ["teachers", "products", "steps", "cta"], { type: "logo_actions", buttons: ["menu", "notifications", "account"] }, TEACHERS_BUTTON, TEACHERS_STEPS),
  typed("teachers_offers", "local_offer", TEACHERS, ["offer", "products", "review", "cta"], { type: "logo_center", buttons: ["menu", "notifications"] }, { word: "ctaLearn", action: screen("courses") }),
  typed("teachers_brand", "school", TEACHERS, ["hero", "stats", "features", "steps", "contact"], { type: "transparent", buttons: ["menu", "account"] }, TEACHERS_BUTTON, TEACHERS_STEPS),
  // 128 The teachers' home approved for Rawaq Academy: the library's photo, the teachers in circles, this month's popular courses.
  demoDesignTemplate("instructors"),
  // 105.4 Three ready-made designs for a school.
  typed("school", "school", SCHOOL, ["school", "products", "steps", "cta"], { type: "logo_actions", buttons: ["menu", "notifications", "account"] }, SCHOOL_BUTTON, SCHOOL_STEPS),
  typed("school_news", "campaign", SCHOOL, ["hero", "products", "review", "contact"], { type: "logo_center", buttons: ["menu", "notifications"] }, SCHOOL_BUTTON),
  typed("school_brand", "workspace_premium", SCHOOL, ["hero", "stats", "features", "steps", "contact"], { type: "transparent", buttons: ["menu", "account"] }, SCHOOL_BUTTON, SCHOOL_STEPS),
  // 128 The school's home approved for Nakhla School: the photo, the family's greeting, the children, today's card, this week in photos.
  demoDesignTemplate("school"),
  // A university's own: its welcome, its news and how students follow it.
  typed("university", "apartment", SCHOOL, ["university", "products", "steps", "contact"], { type: "logo_actions", buttons: ["menu", "notifications", "account"] }, SCHOOL_BUTTON, ["uniStepOne", "uniStepTwo", "uniStepThree"]),
  // 115.14 Three ready-made designs for a marketplace: the search on top, the kinds, offers, the club and the places.
  typed("market", "storefront", MARKETPLACE, ["m_address", "m_kinds", "m_offers", "m_cuisines", "m_club", "m_near", "m_rated", "m_fast", "m_departments", "m_reorder"], { type: "logo_actions", buttons: ["menu", "notifications", "account"] }),
  typed("market_offers", "local_offer", MARKETPLACE, ["m_address", "m_offers", "m_free", "m_club", "m_kinds", "m_rated", "m_reorder"], { type: "logo_center", buttons: ["menu", "notifications"] }),
  typed("market_grocery", "shopping_cart", MARKETPLACE, ["m_address", "m_kinds", "m_grocery", "m_departments", "m_fast", "m_offers", "m_reorder"], { type: "title_search", buttons: ["notifications", "account"] }),
  // 128 A marketplace, photo tiles: Zad's approved home, for every marketplace.
  demoDesignTemplate("marketplace"),
  // 128 The premium demos' homes as their kinds' templates: the courier in the city, the ride at night, the taxi map.
  demoDesignTemplate("delivery"),
  demoDesignTemplate("rides"),
  demoDesignTemplate("taxi"),
  // For every project.
  // 183 Its "Start now" opens the project's main screen: the shop, the courses, the ride (lib/app/kinds.ts `mainScreenOf`).
  { id: "brand", icon: "auto_awesome", make: (ctx) => translatedPageOf(ctx.main ? { ...ctx, button: { word: "heroButton", action: ctx.main } } : ctx, ["hero", "stats", "features", "review", "contact"], { type: "transparent", buttons: ["menu", "account"] }) },
  { id: "contact", icon: "call", make: (ctx) => translatedPageOf(ctx, ["contact", "form"], { type: "title_search", buttons: [] }) },
  { id: "blank", icon: "note_add", make: (ctx) => ({ header: { type: "logo_actions", buttons: ["notifications", "account"] }, body: { id: (ctx.newId ?? newNodeId)(), type: "column", gap: 8, children: [] } }) },
];

/**
 * 103R.7 The templates for a project: its type's own first, then the ones
 * for every project. A restaurant gets its menu, not the shop's.
 */
export function templatesFor(kind: ProjectKind | null, options: { site?: string | null } = {}): TemplateInfo[] {
  // Templates = demos: the kind's demo first, recommended; then its own templates as before.
  const demo = studioDemoOf(kind);
  // 258 A client's own template only for the app on its site.
  const others = TEMPLATES.filter((tpl) => !tpl.demo && templateAllowed(tpl, options.site));
  const own = others.filter((tpl) => tpl.fits && fitsKind(tpl.fits, kind));
  const best = own.some((tpl) => tpl.fits?.verticals) ? own.filter((tpl) => tpl.fits?.verticals) : own;
  // 130 A kind with no demo of its own (an academy: the premium academy's) gets the Signature looks made for its type alone, first.
  const looks = demo ? [] : TEMPLATES.filter((tpl) => tpl.look && tpl.fits && !tpl.fits.verticals && fitsKind(tpl.fits, kind));
  return [...TEMPLATES.filter((tpl) => tpl.demo && tpl.demo === demo), ...looks, ...best, ...others.filter((tpl) => !tpl.fits)];
}
