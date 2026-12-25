import { YALLAPP_CARD_ID } from "./rules";
import { YALLAPP_SITE, type BusinessCard, type CardText } from "./types";

/**
 * 290 Yallapp's own card, built in, so /card and /card/yallapp work before
 * anyone edits anything. Everything on it is the website's own already:
 *
 * - the title and the line under it are the site's share texts (messages
 *   `og.siteTitle` and `og.siteText`);
 * - its work is four of Yallapp Studio's story pages, each with the menu's
 *   name and line for it (`nav.story…`) and the story's first photo (all
 *   four CC0, public/stories);
 * - its profiles are the official ones the site gives search engines;
 * - its WhatsApp number and email are left empty here: the page shows the
 *   ones in Admin › Settings › Contact details (lib/contact.ts), always the
 *   current ones, until the team types others on the card.
 *
 * tests/unit/phase290-cards.test.ts checks the texts are still the site's.
 * A card the team saves with this id replaces it (lib/cards/store.ts).
 */

const TITLE: CardText = {
  en: "Your business, as your own mobile app.",
  ar: "نشاطك التجاري، في تطبيق جوّال خاص بك.",
  tr: "İşletmeniz, kendi mobil uygulamanız olarak.",
};

const BIO: CardText = {
  en: "Branded Android and iOS apps on all five app stores, from the website you already run, from Shopify and other platforms, or with no website at all.",
  ar: "تطبيقات Android وiOS بعلامتك التجارية على متاجر التطبيقات الخمسة، من موقعك الحالي أو من Shopify ومنصات أخرى، أو من دون موقع على الإطلاق.",
  tr: "Beş uygulama mağazasının hepsinde markanızı taşıyan Android ve iOS uygulamaları; mevcut web sitenizden, Shopify ve diğer platformlardan ya da hiç web sitesi olmadan.",
};

/** The story pages it shows, by their id (src/site/story/types.ts), with the menu's words (src/i18n/messages `nav`) and their first photo. */
export const YALLAPP_WORK = [
  {
    story: "clothes",
    nav: "storyClothes",
    image: "/stories/clothes/clothes-hero.jpg",
    title: { en: "Clothes shop app", ar: "تطبيق متجر الملابس", tr: "Giyim mağazası uygulaması" },
    line: { en: "Sizes and colours, a category menu and complete the look", ar: "المقاسات والألوان وقائمة الأقسام وأكمل الإطلالة", tr: "Beden ve renkler, kategori menüsü ve görünümü tamamla" },
  },
  {
    story: "flowers",
    nav: "storyFlowers",
    image: "/stories/flowers/flowers-hero.jpg",
    title: { en: "Flower shop app", ar: "تطبيق محل الزهور", tr: "Çiçekçi uygulaması" },
    line: { en: "Delivery slots, card messages and flash sales", ar: "مواعيد التوصيل ورسائل البطاقات والتخفيضات السريعة", tr: "Teslimat saatleri, kart mesajları ve flaş indirimler" },
  },
  {
    story: "rides",
    nav: "storyRides",
    image: "/stories/rides/rides-waiting.jpg",
    title: { en: "Rides and taxis app", ar: "تطبيق توصيل الركاب وسيارات الأجرة", tr: "Yolcu taşıma ve taksi uygulaması" },
    line: { en: "Riders, drivers and the live map", ar: "الراكب والسائق والخريطة المباشرة", tr: "Yolcular, sürücüler ve canlı harita" },
  },
  {
    story: "car-showroom",
    nav: "storyCarShowroom",
    image: "/stories/car-showroom/showroom-rain.jpg",
    title: { en: "Car showroom app", ar: "تطبيق معرض سيارات", tr: "Otomobil galerisi uygulaması" },
    line: { en: "Cars for sale, rentals paid in the app and test drives", ar: "سيارات للبيع وإيجار يُدفع في التطبيق وتجارب قيادة", tr: "Satılık araçlar, uygulamada ödenen kiralama ve test sürüşleri" },
  },
] as const;

/** Yallapp's official profiles, as the site gives them to search engines (Organization `sameAs`). */
export const YALLAPP_PROFILES = [
  { network: "facebook", url: "https://www.facebook.com/profile.php?id=61595642630978" },
  { network: "instagram", url: "https://www.instagram.com/ya.ll.app/" },
  { network: "linkedin", url: "https://www.linkedin.com/company/yallapp/" },
] as const;

/** The built-in card, as a new copy each time (the editor starts from it). */
export function builtInYallappCard(): BusinessCard {
  return {
    id: YALLAPP_CARD_ID,
    slug: "yallapp",
    oldSlugs: [],
    kind: "company",
    published: true,
    position: 0,
    name: { en: "Yallapp" },
    title: { ...TITLE },
    bio: { ...BIO },
    location: { en: "" },
    // The app icon (brand/favicon), square and opaque: it reads on the page, in the share image and in a phone's contacts.
    photo: "/android-chrome-512x512.png",
    phone: null,
    whatsapp: null,
    email: null,
    website: YALLAPP_SITE,
    bookingUrl: null,
    socials: YALLAPP_PROFILES.map((p) => ({ ...p })),
    portfolio: YALLAPP_WORK.map((w) => ({
      id: `story-${w.story}`,
      title: { ...w.title },
      line: { ...w.line },
      image: w.image,
      url: `${YALLAPP_SITE}/yallapp-studio/${w.story}`,
    })),
  };
}
