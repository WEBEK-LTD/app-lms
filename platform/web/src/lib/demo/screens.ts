import type { TabBarStyle } from "../pages/types";
import type { StudioScreens } from "../studio/screens";
import { ACADEMY_PROJECT } from "../studio/academy";
import { demoDesignBar, signatureDesign } from "../studio/demo-designs";
import { signatureScreensOf, type SignatureLook } from "../studio/demo-designs/signature";
import { MAJD_PROJECT } from "../studio/showroom-premium";
import { NASMA_PROJECT } from "../studio/realty-template";
import { DEMO_SIGN_IN, FLOWER_SHOP_DEMO, isStoreTemplateDemo, PREMIUM_ACADEMY_DEMO, REALTY_DEMO, SHOWROOM_DEMO, type ShopTypeDemo, type StudioDemoId } from "./constants";

/**
 * 118.3 Each Studio demo's sign-in screen and account menu, as an owner
 * would design them on Studio › Screens: a look that suits the business,
 * a photo that needs no credit on the screen (CC0 or public domain): one the
 * website's stories already use (public/stories), or one of its own
 * (public/demo-screens, CREDITS.json), and
 * a welcome in each of the demo's languages (the app's Arabic is formal).
 */
interface DemoScreens {
  /** 128 `premium`: the welcome large over the photo, the form on a card (Nakhla School, Rawaq Academy). */
  style: "photo" | "card" | "minimal" | "premium";
  /** Under public/, served by the platform. */
  photo?: string;
  title: Record<"en" | "ar" | "tr", string>;
  subtitle: Record<"en" | "ar" | "tr", string>;
  menu: "plain" | "card" | "cover" | "tiles" | "night" | "academy";
  /** `night`: the membership card's colour. */
  accent?: string;
}

/** 123 The premium academy's are its template's (lib/studio/academy.ts), as a project started from it has them. */
/** 131.20 Leqaa's are its looks' (lib/studio/demo-designs/leqaa-signature.ts), from the start. */
/** 278 Majd Motors' are its template Majd's (lib/studio/showroom-premium.ts), as the premium academy's are. */
export const DEMO_SCREENS: Record<Exclude<StudioDemoId, typeof PREMIUM_ACADEMY_DEMO | typeof FLOWER_SHOP_DEMO | ShopTypeDemo | typeof SHOWROOM_DEMO | typeof REALTY_DEMO>, DemoScreens> = {
  delivery: {
    style: "card",
    photo: "/stories/delivery/delivery-shop-owner.jpg",
    title: { en: "Your parcel, across town today", ar: "طردك يصل عبر المدينة اليوم", tr: "Paketiniz bugün şehrin öbür ucunda" },
    subtitle: {
      en: "Sign in to send your parcels and follow them.",
      ar: "سجّل الدخول لترسل طرودك وتتابعها.",
      tr: "Paketlerinizi göndermek ve takip etmek için giriş yapın.",
    },
    menu: "tiles",
  },
  // 128 The approved home's photo and words: tonight's table.
  food: {
    style: "photo",
    photo: "/demo-screens/sofra-mezze.jpg",
    title: { en: "Tonight’s table is set.", ar: "سفرة الليلة جاهزة.", tr: "Bu akşamın sofrası hazır." },
    subtitle: {
      en: "Sign in to order from the restaurants near you.",
      ar: "سجّل الدخول لتطلب من المطاعم القريبة منك.",
      tr: "Yakınınızdaki restoranlardan sipariş vermek için giriş yapın.",
    },
    menu: "cover",
  },
  // 128 The approved home's market photo, its green and amber.
  marketplace: {
    style: "photo",
    photo: "/demo-photos/cover-market.jpg",
    title: { en: "Your neighbourhood, in one app", ar: "حيّك كله في تطبيق واحد", tr: "Mahalleniz tek bir uygulamada" },
    subtitle: {
      en: "Fresh food and groceries from the places near you, at your door.",
      ar: "طعام طازج وبقالة من الأماكن القريبة منك حتى باب بيتك.",
      tr: "Yakınınızdaki yerlerden taze yemek ve market, kapınıza kadar.",
    },
    menu: "night",
    accent: "#F2A93B",
  },
  rides: {
    style: "card",
    photo: "/stories/rides/rides-driver.jpg",
    title: { en: "Where to today?", ar: "إلى أين اليوم؟", tr: "Bugün nereye?" },
    subtitle: {
      en: "Sign in to see the fare before you ride.",
      ar: "سجّل الدخول لترى الأجرة قبل أن تركب.",
      tr: "Binmeden önce ücreti görmek için giriş yapın.",
    },
    menu: "cover",
  },
  taxi: {
    style: "photo",
    photo: "/stories/rides/rides-night-city.jpg",
    title: { en: "A taxi, moments away", ar: "سيارة أجرة على بُعد لحظات", tr: "Taksiniz birkaç dakika uzakta" },
    subtitle: {
      en: "See the free taxis around you, live on the map.",
      ar: "شاهد سيارات الأجرة المتاحة حولك مباشرةً على الخريطة.",
      tr: "Etrafınızdaki boş taksileri haritada canlı görün.",
    },
    menu: "night",
    accent: "#F5B700",
  },
  school: {
    // 128 In the approved home's language: the welcome large over the school's photo.
    style: "premium",
    // The school's building: no photo of real children.
    photo: "/demo-screens/nakhla-school.jpg",
    title: { en: "Every school day, in one place", ar: "كل يوم دراسي في مكان واحد", tr: "Her okul günü tek bir yerde" },
    subtitle: {
      en: "Lessons, homework, grades and fees for students, parents and teachers.",
      ar: "الحصص والواجبات والدرجات والرسوم للطلاب وأولياء الأمور والمعلمين.",
      tr: "Öğrenciler, veliler ve öğretmenler için dersler, ödevler, notlar ve ücretler.",
    },
    menu: "cover",
  },
  // 126 Safra: the resort's pool at dusk, ink and gold.
  travel: {
    style: "photo",
    photo: "/demo-screens/safra-caldera.jpg",
    title: { en: "Where does the next story begin?", ar: "من أين تبدأ حكايتك القادمة؟", tr: "Sıradaki hikâye nerede başlıyor?" },
    subtitle: {
      en: "Sign in to book hotels and flights, together for one price.",
      ar: "سجّل الدخول لتحجز الفنادق والطيران معًا بسعر واحد.",
      tr: "Otelleri ve uçuşları tek fiyata birlikte ayırtmak için giriş yapın.",
    },
    menu: "night",
    accent: "#C9A063",
  },
  instructors: {
    // 128 In the approved home's language: the welcome large over the library, the student's card in the account.
    style: "premium",
    photo: "/demo-screens/rawaq-library.jpg",
    title: { en: "Learn from the best teachers", ar: "تعلّم من أفضل المدرّسين", tr: "En iyi öğretmenlerden öğrenin" },
    subtitle: {
      en: "Follow your teachers and pick up where you left off.",
      ar: "تابع مدرّسيك وأكمل من حيث توقفت.",
      tr: "Öğretmenlerinizi takip edin, kaldığınız yerden devam edin.",
    },
    menu: "academy",
  },
};

/**
 * 118.3 A Studio demo's `hostedSettings.studioScreens`; its photo on the
 * platform's own address. 130 In one of its Signature looks (missing, its
 * main look, the demo itself: 223 C where it has one, else A): that look's sign-in screen, account menu and 130.23
 * premium system screens (lib/studio/demo-designs/signature.ts).
 */
export function demoStudioScreens(id: StudioDemoId, platformUrl: string, look?: SignatureLook): StudioScreens {
  const sig = signatureDesign(id, look);
  return sig ? signatureScreensOf(sig, platformUrl) : demoOwnScreens(id, platformUrl);
}

/** 118.3 The screens 128 gave a demo, before its Signature looks. */
function demoOwnScreens(id: StudioDemoId, platformUrl: string): StudioScreens {
  if (id === PREMIUM_ACADEMY_DEMO) return ACADEMY_PROJECT.screens(platformUrl);
  // 278 Majd Motors: Majd's sign-in over the Gullwing, its account menu and its launch screen.
  // 310.7 Nasma's, over a terrace by day; its home is the app's own screen, so the number and the code are here.
  if (id === REALTY_DEMO) {
    const own = NASMA_PROJECT.screens(platformUrl);
    const phone = `\u2066${DEMO_SIGN_IN.display.replaceAll(" ", "\u00A0")}\u2069`;
    const subtitle = { en: `This is a demo app: sign in with ${phone} and the code ${DEMO_SIGN_IN.code}.`, ar: `هذا تطبيق تجريبي: سجّل الدخول بالرقم ${phone} والرمز ${DEMO_SIGN_IN.code}.`, tr: `Bu bir demo uygulamasıdır: ${phone} numarası ve ${DEMO_SIGN_IN.code} koduyla giriş yapın.` };
    return { ...own, sign_in: { ...own.sign_in!, subtitle } };
  }
  if (id === SHOWROOM_DEMO) return MAJD_PROJECT.screens(platformUrl);
  if (isStoreTemplateDemo(id)) return signatureScreensOf(signatureDesign(id)!, platformUrl);
  const d = DEMO_SCREENS[id];
  return {
    sign_in: {
      style: d.style,
      image_url: d.photo ? `${platformUrl.replace(/\/+$/, "")}${d.photo}` : null,
      title: { ...d.title },
      subtitle: { ...d.subtitle },
      show_logo: true,
    },
    account_menu: { header: d.menu, ...(d.accent ? { accent: d.accent } : {}), items: [] },
    // 128 Rawaq Academy's courses, lessons and cart in the premium screens' looks, in its own green and gold.
    ...(id === "instructors"
      ? {
          course_card: { style: "premium" as const, radius: 18, hide: [] },
          course_page: { cover: "full" as const, bar: "glass" as const, hide: [], look: "premium" as const },
          looks: { catalog: "explore" as const, my_courses: "premium" as const, lesson: "premium" as const, code: "premium" as const, cart: "premium" as const },
        }
      : {}),
  };
}

/**
 * 119 Each Studio demo's bottom bar in its own design (light and dark mode
 * alike): a line, a bubble, frosted glass, the open tab lifted, the taxi's
 * dark island lit in taxi yellow at night, the classic one with the person's
 * photo, a segmented track.
 */
export const DEMO_TAB_BARS: Record<StudioDemoId, TabBarStyle> = {
  // 128 The approved bars (lib/studio/demo-designs): Sahm Express's and Masar Rides's across the bottom with the open tab's icon in a soft pill, Sofra Eats's floating pill, Zad's five named tabs.
  delivery: demoDesignBar("delivery"),
  food: demoDesignBar("food"),
  marketplace: demoDesignBar("marketplace"),
  // 130.7 Masar Rides's is its look A's (lib/studio/demo-designs/masar-signature.ts).
  rides: demoDesignBar("rides"),
  // 130.9 Lamha Taxi's is its look A's (lib/studio/demo-designs/lamha-signature.ts).
  taxi: demoDesignBar("taxi"),
  // 128 Nakhla School's and Rawaq Academy's: the open tab's icon in a soft pill over its name, on the board's surface.
  school: demoDesignBar("school"),
  instructors: demoDesignBar("instructors"),
  // 126 Safra's: the dot under the open tab, as the travel designs have it (128 from its design, lib/studio/demo-designs).
  travel: demoDesignBar("travel"),
  // 130.17 The premium academy's is its look A's (lib/studio/demo-designs/ufuq-signature.ts).
  premium_academy: demoDesignBar("premium_academy"),
  // 131.22 Leqaa's is its look A's petal bar (lib/studio/demo-designs/leqaa-signature.ts).
  flowers: demoDesignBar("flowers"),
  // 208 Lujain's is its look A's floating bar (lib/studio/demo-designs/clothes-signature.ts).
  clothes: demoDesignBar("clothes"),
  // 209 Velours's is its look A's floating bar (lib/studio/demo-designs/beauty-signature.ts).
  beauty: demoDesignBar("beauty"),
  // 209 Kids' clothes: Toota's is its look A's floating bar (lib/studio/demo-designs/kids-signature.ts).
  kids: demoDesignBar("kids"),
  // 209 Toys
  // 209 Toot's is its look A's floating bar (lib/studio/demo-designs/toys-signature.ts).
  toys: demoDesignBar("toys"),
  // 210 Sakan's, Ghurza's and Rukn's: their look A's floating bar.
  decor: demoDesignBar("decor"),
  crochet: demoDesignBar("crochet"),
  furniture: demoDesignBar("furniture"),
  // 211 Nova's is its look A's floating bar (lib/studio/demo-designs/mobiles-signature.ts).
  mobiles: demoDesignBar("mobiles"),
  // 211 Nawah's is its look A's floating bar (lib/studio/demo-designs/computers-signature.ts).
  computers: demoDesignBar("computers"),
  // 211 Madar's is its look A's floating bar (lib/studio/demo-designs/electronics-signature.ts).
  electronics: demoDesignBar("electronics"),
  // 278 Majd Motors' is its template Majd's floating capsule, the open tab in champagne (lib/studio/showroom-premium.ts).
  car_showroom: MAJD_PROJECT.tab_bar,
  realty: NASMA_PROJECT.tab_bar,
};

/** 130 A demo's bar in one of its Signature looks (its look's premium bar); without a look, the demo's own (DEMO_TAB_BARS). */
export function demoTabBar(id: StudioDemoId, look?: SignatureLook): TabBarStyle {
  return look && signatureDesign(id, look) ? demoDesignBar(id, look) : DEMO_TAB_BARS[id];
}
