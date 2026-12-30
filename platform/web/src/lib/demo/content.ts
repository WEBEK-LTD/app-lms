import { MORE_LANGS } from "../i18n/more/languages";
import type { AppTemplate, BookingRules, CatalogCurrency, CatalogOptionGroup, FulfilmentSettings, IntakeField, ListingPurpose, ListingSettings, TimeRange } from "../data/types";
import type { DemoId } from "./constants";
import type { AppFont } from "../build-config/types";
import type { CardStyle, Corners, LanguageCode } from "../pages/types";
import type { PictureName } from "./pictures";
import type { ZadPhoto } from "./zad-photos";
import type { DesignDrawing } from "./picture-assets";
import type { AppScreen } from "../marketing";

/**
 * What the demo apps contain (roadmap 16): made-up businesses (21 five, 23 six, 26 seven, 27 eight, 28 nine) with
 * believable names, prices and texts. People, shops and addresses are
 * invented. Pictures are drawn in lib/demo/pictures.ts.
 */

export interface DemoBrand {
  appName: string;
  shortName: string;
  primaryColor: string;
  splashColor: string;
  secondaryColor: string;
  template: AppTemplate;
  font: AppFont;
  corners: Corners;
  cards: CardStyle;
  languages: LanguageCode[];
  /** 304 Languages the demo app itself also speaks; an app started from it, and its template on the market, have `languages`. */
  alsoIn?: LanguageCode[];
  icon: PictureName;
  banner: { picture: PictureName; heading: string; subheading: string };
  /** The app stores' listing. */
  androidPackage: string;
  storeTitle: string;
  shortDescription: string;
  fullDescription: string;
  /** A sentence about the business on the home page. */
  welcome: string;
}

export interface DemoCourse {
  title: string;
  instructor: string;
  level: string;
  category: string;
  priceCents: number;
  picture: PictureName;
  description: string;
  topics: { title: string; lessons: { title: string; minutes: number; text: string; preview?: boolean }[] }[];
}

export interface DemoProduct {
  sku: string;
  name: string;
  category: string;
  priceCents: number;
  salePriceCents: number | null;
  picture: PictureName;
  featured: boolean;
  description: string;
  /** 26 A dish's options. */
  optionGroups?: CatalogOptionGroup[];
}

export interface DemoService {
  name: string;
  category: string;
  minutes: number;
  priceCents: number;
  picture: PictureName;
  color: string;
  description: string;
}

export interface DemoStaff {
  name: string;
  title: string;
  picture: PictureName;
  /** Service names. */
  services: string[];
  /** 21 A profile, for the clinic's doctors. */
  specialties?: string[];
  languages?: string[];
  bio?: string;
}

export interface DemoListing {
  reference: string;
  title: string;
  purpose: ListingPurpose;
  type: string;
  priceCents: number;
  pricePeriod: "month" | "year" | null;
  negotiable: boolean;
  city: string;
  district: string;
  latitude: number;
  longitude: number;
  area: number;
  bedrooms: number | null;
  bathrooms: number | null;
  floor: number | null;
  yearBuilt: number | null;
  furnished: boolean | null;
  features: string[];
  pictures: PictureName[];
  featured: boolean;
  description: string;
}

/** What /demo says to try in each app (its name and icon come from lib/app/kinds.ts). */
export interface DemoGuide {
  summary: string;
  tryThis: string[];
  screens: AppScreen[];
}

/**
 * 112.3 In a Studio demo whose couriers or drivers have their own app, the
 * "what to try" step that opened Account › Courier or Driver mode, once
 * that app can be downloaded on /demo/studio: which step, in each language
 * ({app} is the second app's name).
 */
export const DEMO_SECOND_APP_STEP: Partial<Record<DemoId, { index: number; text: Record<"en" | "ar" | "tr", string> }>> = {
  delivery: {
    index: 2,
    text: {
      en: "Download {app} below, sign in with the same number, go on duty and deliver your own parcel: picked up, on the way, delivered",
      ar: "نزّل {app} من الأسفل، وسجّل الدخول بالرقم نفسه، وابدأ العمل ووصّل طردك: استُلم، في الطريق، تم التسليم",
      tr: "Aşağıdan {app} uygulamasını indirin, aynı numarayla giriş yapın, mesaiye başlayın ve kendi paketinizi teslim edin: alındı, yolda, teslim edildi",
    },
  },
  food: {
    index: 2,
    text: {
      en: "In {app}, downloaded below and signed in with the same number, take the job and deliver it, and see each stage in My orders",
      ar: "في {app}، بعد تنزيله من الأسفل والدخول بالرقم نفسه، خذ المهمة ووصّلها، وشاهد كل مرحلة في «طلباتي»",
      tr: "Aşağıdan indirip aynı numarayla girdiğiniz {app} uygulamasında işi alıp teslim edin ve her aşamayı Siparişlerim'de görün",
    },
  },
  // 124.7 Zad's couriers work in their own app too (112.3).
  marketplace: {
    index: 3,
    text: {
      en: "Download {app} below, sign in with the same number, take its job and deliver it, then see your complaints in Zad: one open, one waiting for you, one refunded to your wallet",
      ar: "نزّل {app} من الأسفل، وسجّل الدخول بالرقم نفسه، وخذ مهمته ووصّلها، ثم شاهد شكاواك في زاد: واحدة مفتوحة، وواحدة تنتظر ردك، وواحدة رُدّ مبلغها إلى محفظتك",
      tr: "Aşağıdan {app} uygulamasını indirin, aynı numarayla giriş yapın, onun işini alıp teslim edin, sonra Zad'da şikâyetlerinize bakın: biri açık, biri yanıtınızı bekliyor, biri cüzdanınıza iade edildi",
    },
  },
  rides: {
    index: 1,
    text: {
      en: "Download {app} below, sign in with the same number, go online and accept your ride before the time runs out",
      ar: "نزّل {app} من الأسفل، وسجّل الدخول بالرقم نفسه، واتصل واقبل رحلتك قبل انتهاء الوقت",
      tr: "Aşağıdan {app} uygulamasını indirin, aynı numarayla giriş yapın, çevrimiçi olun ve süre bitmeden yolculuğunuzu kabul edin",
    },
  },
  taxi: {
    index: 2,
    text: {
      en: "Download {app} below, sign in with the same number, go online and accept your ride before the countdown ends",
      ar: "نزّل {app} من الأسفل، وسجّل الدخول بالرقم نفسه، واتصل واقبل رحلتك قبل انتهاء العد التنازلي",
      tr: "Aşağıdan {app} uygulamasını indirin, aynı numarayla giriş yapın, çevrimiçi olun ve geri sayım bitmeden yolculuğunuzu kabul edin",
    },
  },
  // 116 The school's and the academy's staff app.
  school: {
    index: 2,
    text: {
      en: "Download {app} below and sign in with the same number as Ms. Mona: take Grade 5 A's attendance, give homework and enter scores, then see them on Lina's screens",
      ar: "نزّل {app} من الأسفل وسجّل الدخول بالرقم نفسه بصفتك الأستاذة منى: سجّل حضور الصف الخامس أ وأعطِ واجبًا وأدخل الدرجات، ثم شاهدها في شاشات لينا",
      tr: "Aşağıdan {app} uygulamasını indirin ve aynı numarayla Mona Hanım olarak giriş yapın: 5 A sınıfının yoklamasını alın, ödev verin ve notları girin, sonra bunları Lina'nın ekranlarında görün",
    },
  },
  instructors: {
    index: 2,
    text: {
      en: "Download {app} below, sign in with the same number as one of the academy's teachers, make a course with a lesson and send it to the academy for review",
      ar: "نزّل {app} من الأسفل، وسجّل الدخول بالرقم نفسه كأحد مدرّسي الأكاديمية، وأنشئ دورة فيها درس وأرسلها إلى الأكاديمية لمراجعتها",
      tr: "Aşağıdan {app} uygulamasını indirin, aynı numarayla akademinin öğretmenlerinden biri olarak giriş yapın, dersi olan bir kurs oluşturup inceleme için akademiye gönderin",
    },
  },
};

export const DEMO_GUIDES: Record<DemoId, DemoGuide> = {
  lms: {
    summary: "An online academy with courses in design, business, languages and programming.",
    tryThis: [
      "Open a course and watch a free preview lesson",
      "Enroll in the free Excel course and mark lessons complete",
      "On Android, buy a paid course: the demo checkout takes no card",
      "Switch the app to Arabic or Turkish in Settings",
    ],
    screens: ["academy-home", "academy-course", "academy-lesson"],
  },
  store: {
    summary: "A flower and gift shop with categories, sale prices and free delivery over an amount.",
    tryThis: [
      "Browse the categories and open a product",
      "Add flowers and a gift box to the cart",
      "Check out: the demo checkout places the order without a card",
      "Find the order under Account › Orders",
    ],
    screens: ["store-home", "store-product", "store-cart"],
  },
  restaurant: {
    summary: "A neighbourhood café with breakfast, mains, desserts and drinks, for pickup or delivery.",
    tryThis: [
      "Open the menu and pick a dish with options: a size, a side, extras",
      "Choose pickup or delivery and a time, then check out: the demo checkout takes no card",
      "Follow the order's steps under Account › Orders",
    ],
    screens: ["restaurant-menu", "restaurant-dish", "restaurant-order"],
  },
  booking: {
    summary: "A hair and beauty studio with services, a team of three and their working hours.",
    tryThis: [
      "Pick a service and see the free times",
      "Choose who you'd like and book a time",
      "Find the appointment under Appointments and cancel it",
    ],
    screens: ["bookings-services", "bookings-slots"],
  },
  clinic: {
    summary: "A family clinic with a family doctor, a dentist and a physiotherapist, and a short intake form.",
    tryThis: [
      "Open a doctor's profile: specialties, languages and a few lines about them",
      "Book a visit and fill in the intake form (use made-up answers: everyone shares this account)",
      "Find the visit under Visits, with your answers, and cancel it",
    ],
    screens: ["clinic-intake", "clinic-doctor"],
  },
  fitness: {
    summary: "A yoga, spin and strength studio with a week of classes, three coaches and two membership plans.",
    tryThis: [
      "Open Classes and pick a day: each class shows its coach and the spots left",
      "Buy a membership on the demo payment page: no card is asked for",
      "Book a spot in a class, see your classes left go down, and cancel to get it back",
    ],
    screens: ["fitness-timetable", "fitness-membership"],
  },
  real_estate: {
    summary: "An estate agency with homes for sale and for rent, with filters, favorites and messages.",
    tryThis: [
      "Search with filters: for rent, 2+ bedrooms, a price range",
      "Save a home to your favorites",
      "Message the office about a home and see the reply arrive",
    ],
    screens: ["realestate-search", "realestate-listing"],
  },
  news: {
    summary: "A local news site with top stories, sections for the city, business, culture, sport and food, and breaking news.",
    tryThis: [
      "Open a top story and share it",
      "Browse a section, or search for \"ferry\"",
      "Save an article and find it under Saved",
      "Switch the app to Turkish in Settings",
    ],
    screens: ["news-home", "news-article"],
  },
  events: {
    summary: "A city culture centre with concerts, a film club, a ceramics workshop and online talks: free sign-ups and paid tickets.",
    tryThis: [
      "Get free tickets for the film club and find them, with their QR code, under My tickets",
      "Buy a concert ticket: the demo checkout takes no card",
      "Switch to the calendar and pick a day",
      "On an iPhone, open the online masterclass: paid online events show no buy button there",
    ],
    screens: ["events-list", "events-ticket"],
  },
  donations: {
    summary: "A local food bank with two campaigns, their progress and the donations people made.",
    tryThis: [
      "Open a campaign and read its story",
      "Pick an amount and donate: the demo donation page charges nothing",
      "Find your donation and its receipt under My donations",
      "On an iPhone, see how the donation page opens in the browser",
    ],
    screens: ["charity-home", "charity-campaign"],
  },
  // Yallapp Studio's demos (/demo/studio). The demo account is also the company's test courier, restaurant staff and driver.
  delivery: {
    summary: "A parcel company in Cairo: send a parcel across town, pay in cash and follow it, then deliver it yourself as the company's courier.",
    tryThis: [
      "Tap Send: choose a service, set the pickup and the drop-off (your location or a maps link) and see the price",
      "Send it in cash and follow its stages under My shipments",
      "The couriers have their own app, Sahm Express Courier. Once it can be downloaded here, sign in with the same number, go on duty and deliver your own parcel: picked up, on the way, delivered",
    ],
    // 124.7 Each Studio demo's pictures are its app as it is: its Studio home, its bar and look, and two of its screens.
    screens: ["sahm-home", "sahm-tracking", "sahm-job"],
  },
  food: {
    summary: "Food delivery from three restaurants: order, follow your order, then take it as the restaurant's staff and deliver it as the courier.",
    tryThis: [
      "Open a restaurant, pick a dish with its size and extras and check out in cash",
      "In the Restaurant tab, accept your order with the minutes it needs, then mark it ready",
      "The couriers have their own app, Sofra Eats Courier. Once it can be downloaded here, sign in with the same number, take the job and deliver it, and see each stage in My orders",
    ],
    screens: ["sofra-home", "sofra-menu", "sofra-order"],
  },
  // 115.15 Restaurants and a supermarket in one app; the demo number is a customer, the supermarket's staff and a courier.
  marketplace: {
    summary: "Two restaurants and a supermarket in one app: order from each, use the offers, the club and the wallet, then take the supermarket's orders as its staff and deliver them as the courier.",
    tryThis: [
      "Open My orders: one is on its way with its courier on the map, one is for tomorrow and one waits at the counter for pick-up",
      "Fill a basket at Zad Market, some of it by the kilo, take the market's own offer or the code ZAD20, and pay from your wallet",
      "In the My store tab, accept your order with the minutes it needs, pick and weigh each item, then mark it ready",
      "Zad's couriers have their own app, Zad Courier. Once it can be downloaded here, sign in with the same number, take its job and deliver it, then see your complaints in Zad: one open, one waiting for you, one refunded to your wallet",
    ],
    // 124 The owner: the screens designed for Zad in Studio, not the basic ones.
    screens: ["zad-home", "zad-market", "zad-tracking"],
  },
  rides: {
    summary: "A ride service in Cairo: ask for a ride and see each car type's fare first, then take your own ride as the company's driver.",
    tryThis: [
      "Set the pickup and the drop-off, compare Economy, Comfort and Van, and request a ride in cash",
      "The drivers have their own app, Masar Rides Driver. Once it can be downloaded here, sign in with the same number, go online and accept your ride before the time runs out",
      "Tap I've arrived, start the ride with the code your ride shows, end it and rate your driver",
    ],
    screens: ["masar-home", "masar-where", "masar-driver"],
  },
  // 110.5 More of Studio's: the demo account is also a test driver, a student, her parent and her class teacher, and the academy's demo teacher.
  taxi: {
    summary: "A taxi company in Cairo, live on the map: watch the free taxis move around you, ask for one and follow it, then drive your own ride as the company's driver.",
    tryThis: [
      "Open the app on the map and see the free taxis moving around you",
      "Set the pickup and where to, compare Taxi, Comfort and XL, and ask for a taxi in cash",
      "The drivers have their own app, Lamha Taxi Driver. Once it can be downloaded here, sign in with the same number, go online and accept your ride before the countdown ends",
      "Tap I've arrived, start the ride with the code your ride shows, end it and rate your driver",
    ],
    screens: ["lamha-home", "lamha-ride", "lamha-driver"],
  },
  school: {
    summary: "A school in Cairo seen from all three sides: the demo number is Lina, a student, her mother Rania, who also has a son, and Ms. Mona, Lina's class teacher.",
    tryThis: [
      "See today's lessons and the week's timetable, then hand in Lina's homework",
      "Switch to her brother Adam: his grades, his attendance and a fee to pay, with no card in the demo",
      "In the Classroom tab, take Grade 5 A's attendance, give homework and enter scores, then see them on Lina's screens",
    ],
    screens: ["nakhla-home", "nakhla-parent", "nakhla-classroom"],
  },
  instructors: {
    summary: "An academy where seven teachers publish their own courses: browse the teachers, follow one, then make a course of your own as one of the academy's teachers.",
    tryThis: [
      "Open Teachers and read a teacher's page: about them, their courses and their followers",
      "Follow a teacher, then enroll in the free Excel course or buy one on Android: the demo checkout takes no card",
      "In the Teacher tab, make a course with a lesson and send it to the academy for review",
    ],
    screens: ["rawaq-home", "rawaq-teacher", "rawaq-desk"],
  },
  // 278 Majd Motors, the car showroom (lib/demo/showroom.ts): the project Majd, its lead template, starts, with the showroom's sample cars.
  car_showroom: {
    summary: "A car showroom in Riyadh at night: new and used cars for sale, asked about and seen on a test drive, cars for rent paid in the app with a deposit and a refundable security deposit, and your own car offered with its photos. Its photos are CC0.",
    tryThis: [
      "Open the collection, the dearest first, then a car: its photos, specs, the inspection of a used car and the monthly estimate",
      "Book a test drive in one of the showroom's free slots, or ask about a car and see the showroom's answer in Bookings",
      "Rent the Audi or the E 300 for a few days: see the quote with insurance, pay the deposit and the security deposit on the demo payment page, which takes no card",
      "Offer your own car with its photos in Sell your car, and switch the app to Arabic or to light mode in the account",
    ],
    screens: ["showroom-majd-home", "showroom-majd-car", "showroom-majd-rent-cars"],
  },
  // 310.7 Nasma, the real estate company (lib/demo/realty.ts): the project its template starts, with the sample projects.
  realty: {
    summary: "A real estate company in Cairo by daylight: a tower whose floors you tap, villas and single homes, 360° rooms, instalments worked out for you, visits booked in the app and your own contract with its payments.",
    tryThis: [
      "Open Rawda Tower and tap a floor on its picture to see its homes and their prices",
      "Open a home: walk its rooms in 360°, then change the first payment and the years to see each instalment",
      "Book a visit in one of the office's free hours, and keep two homes to compare them",
      "In My home, see the apartment you are paying for, then read a new contract and sign it: it buys nothing",
    ],
    screens: ["realty-nasma-home", "realty-nasma-project", "realty-nasma-unit"],
  },
  // 123 The premium academy (lib/studio/academy.ts), as its template starts a project.
  premium_academy: {
    summary: "The premium academy in navy and gold: the student's own day on the home, with the course they're taking on its photo, Explore, a course and its lessons with notes, and their week of learning.",
    tryThis: [
      "Start a course, then see your own day on the home: the course you're taking on its photo, how far you are and your streak",
      "Open Explore, sort by the best rated and open a course: its curriculum, about it and its reviews",
      "Enroll in the free Excel course, open a lesson and keep a note of it",
      "Switch the app to Arabic or to dark mode in the account",
    ],
    screens: ["premium-home", "premium-course", "premium-lesson"],
  },  // 126 Safra: a travel company's hotels and charter flights, stay and flight as one trip.
  travel: {
    summary: "A travel company's app: its hotels and its own flights, a stay and a flight booked together for one price, and the whole trip in one place. Its hotel photos are CC0, from Wikimedia Commons.",
    tryThis: [
      "On the home, open a featured stay, or tap Find a stay and choose a room with breakfast and free cancellation",
      "Open Flights, see the month's prices, choose a fare and your seats, and book: the demo checkout takes no card",
      "Open Trips: the flight with its gate, the transfer, the hotel and your boarding pass",
      "In the flights found, turn on Track to watch the route's price, and switch the app to Arabic or to dark mode in the account",
    ],
    screens: ["safra-explore", "safra-hotel", "safra-trip"],
  },
  // 131.20 Leqaa, the flower shop: a store in Studio, its two Signature looks, the gift checkout.
  flowers: {
    summary: "A flower shop in Cairo: bouquets for every occasion in three sizes, a vase, chocolates or a card with them, delivered today or on the day you pick. Its photos are CC0 or public domain, from Wikimedia Commons.",
    tryThis: [
      "Tap an occasion on the home, open a bouquet and choose its size and what goes with it",
      "In the cart, check out as a gift: who it's from, who it's for, the day and time, and the card's message",
      "Follow your order in Orders, and switch the app to Arabic or to dark mode in the account",
    ],
    screens: ["leqaa-home", "leqaa-product", "leqaa-checkout"],
  },
  // 208 Lujain, the clothes shop: a store in Studio, its two Signature looks, the category menu, sizes and colours.
  clothes: {
    summary: "A women's fashion house in Riyadh: dresses, abayas, coats, shoes, bags and accessories in their sizes and colours, with the stock of each, a size chart and what completes the look. Its photos are CC0, from StockSnap.",
    tryThis: [
      "Tap the menu at the top and slide through the categories, each with its own sub-categories",
      "Open a dress, choose its size and colour (a size that's gone says so), and look at the size guide and what completes the look",
      "Check out with the shop's code, follow your order in Orders, and switch the app to Arabic or to dark mode in the account",
    ],
    screens: ["lujain-home", "lujain-menu", "lujain-product"],
  },
  // 209 Cosmetics: Velours, a store in Studio, its two Signature looks, shades, the skin quiz and routines.
  beauty: {
    summary: "A beauty house in Dubai: skincare, makeup, fragrance, body and bath, hair and ready-made routines by six brands of its own, every product genuine with its ingredients, how to use it and its expiry. Its photos are CC0, from StockSnap.",
    tryThis: [
      "Tap the menu at the top and slide through the categories, then by skin type and by brand",
      "On the home, find your shade, take the skin quiz and open the products for your skin type",
      "Open the cushion foundation, choose a shade (one that's gone says so), read its ingredients and expiry, and add a ready-made routine to the cart",
      "Check out with the shop's code, follow your order in Orders, and switch the app to Arabic or to dark mode in the account",
    ],
    screens: ["velours-home", "velours-menu", "velours-product"],
  },
  // 209 Kids' clothes: Toota, a store in Studio, its two Signature looks, sizes by age, newborn gifts and ready sets.
  kids: {
    summary: "A children's clothes shop in Cairo, from birth to 12: baby and newborn, girls, boys, shoes and accessories in sizes by age, newborn gift boxes with gift wrapping and a card, and ready-made sets. Its photos are CC0, from StockSnap.",
    tryThis: [
      "In the size finder on the home, pick your child's age and see the size that fits, with the height, weight and chest",
      "Tap the menu at the top and slide through Girls, Boys and Baby & newborn, each with its own sub-categories",
      "Open the first newborn gift box, add gift wrapping and a card, and write the card's message at checkout",
    ],
    screens: ["toota-home", "toota-menu", "toota-product"],
  },
  // 209 Toys
  // 209 Toot, the toy shop: a store in Studio, its two Signature looks, shopping by age, the gift finder and the birthday card.
  toys: {
    summary: "A toy shop in Dubai: wooden toys, plush, building sets, puzzles, science kits and outdoor toys, each with its age, safety and materials, shopped by age or by type, with gift wrapping and a birthday card. Its photos are CC0, from StockSnap.",
    tryThis: [
      "Tap an age on the home, or the menu at the top, and slide through the categories: by type of toy, by age and the birthday gifts",
      "Answer the gift finder's three questions, open a toy and read its age, safety and materials",
      "Add a gift wrap and a card in the cart, write the card's message at checkout with the shop's code, then follow your order in Orders",
    ],
    screens: ["toot-home", "toot-menu", "toot-product"],
  },
  // 210 Sakan (سكن), home decor: a store in Studio, its two Signature looks, shop the look, by room and by style, gifts and the seasons.
  decor: {
    summary: "A home decor house in Riyadh: vases and ceramics, lighting, textiles, wall decor and a few pieces of furniture, shopped by room, by style or straight from a styled room, wrapped as a gift with a card. Its photos are CC0, from StockSnap.",
    tryThis: [
      "Tap a spot on the styled room in Shop the look to open that piece, then shop by room or by style",
      "Open a vase or a lamp, see its size in cm and its colours, and add gift wrapping with a card in the cart",
      "Check out with the shop's code, follow your order in Orders, and switch the app to Arabic or to dark mode in the account",
    ],
    screens: ["sakan-home", "sakan-menu", "sakan-product"],
  },
  // 210 Ghurza (غُرزة), crochet and handmade: custom orders, days to make, the maker's story, yarn and tools, workshops.
  crochet: {
    summary: "A crochet workshop in Cairo: blankets, cardigans, toys and bags made by hand, each with the days it takes to make, yarn and tools to make your own, workshops with its makers, and custom orders in your size and colour. Its photos are CC0, from StockSnap.",
    tryThis: [
      "Start a custom order from the home: what you'd like made, its size and colour, and send it (it reaches the shop's dashboard and Yallapp Business)",
      "Open a piece to see how many days it takes to make, then browse the yarn and tools",
      "Read the maker's story, look at the workshops, and switch the app to Arabic or to dark mode in the account",
    ],
    screens: ["ghurza-home", "ghurza-custom", "ghurza-product"],
  },
  // 210 Rukn (رُكن), furniture: materials and colours, dimensions in cm, delivery and assembly on your day, shop by room, made to order.
  furniture: {
    summary: "A furniture house in Riyadh: sofas, beds, dining tables, chairs and storage in their materials and colours, with dimensions in cm, delivery and assembly on the day you pick, shop by room and pieces made to order. Installments are coming soon. Its photos are CC0, from StockSnap.",
    tryThis: [
      "Shop by room, open a sofa and choose its fabric and colour; its width, depth and height are in cm",
      "Book the delivery and assembly from the home: pick the day and the time, and the cart keeps it for checkout",
      "Ask for a piece made to your size from the custom order, then switch the app to Arabic or to dark mode in the account",
    ],
    screens: ["rukn-home", "rukn-menu", "rukn-product"],
  },
  // 211 Madar, the electronics shop: a store in Studio, its two Signature looks, specs, compare, trade-in and the warranty.
  electronics: {
    summary: "An all-in-one electronics store in Riyadh: phones, laptops, tablets and watches, TVs, audio, cameras and drones, gaming and home appliances, each with its specifications, its colours and storages, its warranty and more cover to add. Its photos are CC0, from StockSnap.",
    tryThis: [
      "Open a phone, choose its colour and storage (each storage its own price), read its specifications and add a year more of warranty",
      "Compare two phones side by side, spec by spec, and see what your old phone is worth on the trade-in page",
      "Check out with the shop's code, follow your order in Orders, and switch the app to Arabic or to dark mode in the account",
    ],
    screens: ["madar-home", "madar-menu", "madar-product"],
  },
  // 211 Nova, the mobiles shop: a store in Studio, its two Signature looks, specs, compare, certified used and trade-in.
  mobiles: {
    summary: "A phone shop in Cairo: new phones in every storage and colour with a local or an international warranty, certified used phones with their grade and battery health, tablets, watches, earbuds and accessories, every device with its specs. Its photos are CC0, from StockSnap.",
    tryThis: [
      "Find out what your old phone is worth on the home page, choose its storage and condition, and send the trade-in to the shop",
      "Open a phone, choose its storage, colour and warranty, read its specs and add it to Compare beside another one",
      "Look through the certified used phones and their grades, then switch the app to Arabic or to dark mode in the account",
    ],
    screens: ["nova-home", "nova-menu", "nova-product"],
  },
  // 211 Nawah, computers and gaming: a store in Studio, its two Signature looks, Build your PC, the filters by spec and the compare sheet.
  computers: {
    summary: "A computers and gaming shop in Jeddah: laptops, ready builds, monitors, the parts to build a PC, keyboards, headsets and controllers, each with its specifications. Build a PC part by part and the app checks that the parts fit; filter laptops by processor, memory and graphics, and compare them side by side. Its photos are CC0, from StockSnap.",
    tryThis: [
      "Tap Build your PC: choose a processor, then a motherboard, memory and a power supply, and see a part that doesn't fit say why",
      "Filter by graphics card or memory, open a laptop, read its specifications and configure its memory and storage",
      "Compare two builds side by side, check out with the shop's code, and switch the app to Arabic or to dark mode in the account",
    ],
    screens: ["nawah-home", "nawah-menu", "nawah-product"],
  },
};

const PRIVACY_NOTE = "This is a demo app made by Yallapp to show what an app built with Yallapp can do. Everything in it is sample content.";

/** 304 French, and 307 the languages after it: every demo app speaks them. */
const SERVED_ALSO: LanguageCode[] = ["fr", ...MORE_LANGS];

export const DEMO_BRANDS: Record<DemoId, DemoBrand> = {
  lms: {
    appName: "Nour Academy",
    shortName: "Nour",
    primaryColor: "#24476B",
    splashColor: "#F4EFE6",
    secondaryColor: "#F2B544",
    template: "classic",
    font: "Plus Jakarta Sans",
    corners: "soft",
    cards: "outlined",
    languages: ["en", "ar", "tr"],
    alsoIn: SERVED_ALSO,
    icon: "icon-academy",
    banner: { picture: "banner-academy", heading: "Learn something new this week", subheading: "Short lessons from people who do it every day." },
    androidPackage: "com.yallapp.demo.academy",
    storeTitle: "Nour Academy",
    shortDescription: "Short courses in design, business, languages and programming.",
    fullDescription: `Nour Academy brings short, practical courses to your phone: design, business, languages, photography and programming.\n\nWatch lessons, pick up where you stopped and track your progress.\n\n${PRIVACY_NOTE}`,
    welcome: "Practical courses you can finish. Start with a free preview lesson.",
  },
  store: {
    appName: "Lale Flowers",
    shortName: "Lale",
    primaryColor: "#B03A5B",
    splashColor: "#FBE3E8",
    secondaryColor: "#3E7A4A",
    template: "bold",
    font: "Outfit",
    corners: "round",
    cards: "elevated",
    languages: ["en", "tr"],
    alsoIn: SERVED_ALSO,
    icon: "icon-store",
    banner: { picture: "banner-store", heading: "Fresh flowers, delivered today", subheading: "Free delivery on orders over ₺1,500." },
    androidPackage: "com.yallapp.demo.store",
    storeTitle: "Lale Flowers",
    shortDescription: "Fresh flowers, gift boxes and sweets, delivered in Istanbul.",
    fullDescription: `Lale Flowers is a flower and gift shop: bouquets, potted plants, gift boxes, Turkish delight and candles.\n\nOrder in a few taps and follow your orders in the app.\n\n${PRIVACY_NOTE}`,
    welcome: "Bouquets made this morning, gift boxes and little treats.",
  },
  restaurant: {
    appName: "Defne Café",
    shortName: "Defne",
    primaryColor: "#B5552A",
    splashColor: "#FBEADB",
    secondaryColor: "#3E7A4A",
    template: "bold",
    font: "Outfit",
    corners: "round",
    cards: "elevated",
    languages: ["en", "tr"],
    alsoIn: SERVED_ALSO,
    icon: "icon-restaurant",
    banner: { picture: "banner-restaurant", heading: "Breakfast all day, coffee all night", subheading: "Order ahead for pickup, or have it delivered in Moda." },
    androidPackage: "com.yallapp.demo.restaurant",
    storeTitle: "Defne Café",
    shortDescription: "Order breakfast, lunch and coffee from Defne Café, for pickup or delivery.",
    fullDescription: `Defne Café is a neighbourhood café: Turkish breakfast, wraps and burgers, soup, desserts and coffee.\n\nChoose your dish the way you like it, order for pickup or delivery, now or for later, and follow your order in the app.\n\n${PRIVACY_NOTE}`,
    welcome: "Open every day from 08:00 to 23:00. Pickup in Moda, delivery in Kadıköy.",
  },
  booking: {
    appName: "Studio Nur",
    shortName: "Studio Nur",
    primaryColor: "#2F6F62",
    splashColor: "#E7F2EF",
    secondaryColor: "#C0566B",
    template: "minimal",
    font: "DM Sans",
    corners: "round",
    cards: "flat",
    languages: ["en", "tr"],
    alsoIn: SERVED_ALSO,
    icon: "icon-bookings",
    banner: { picture: "banner-bookings", heading: "Book your next visit", subheading: "Hair, spa, nails and brows. Pick a time that suits you." },
    androidPackage: "com.yallapp.demo.bookings",
    storeTitle: "Studio Nur",
    shortDescription: "Book hair, spa, nails and brows at Studio Nur.",
    fullDescription: `Studio Nur is a hair and beauty studio. See every service with its price and length, choose who you'd like, and book a free time.\n\nYour appointments are in the app, where you can cancel up to a day before.\n\n${PRIVACY_NOTE}`,
    welcome: "Open Monday to Saturday, 10:00 to 19:00.",
  },
  clinic: {
    appName: "Kardelen Clinic",
    shortName: "Kardelen",
    primaryColor: "#2C6A8A",
    splashColor: "#E6F0F5",
    secondaryColor: "#E39B2E",
    template: "classic",
    font: "Lexend",
    corners: "soft",
    cards: "outlined",
    languages: ["en", "ar", "tr"],
    alsoIn: SERVED_ALSO,
    icon: "icon-clinic",
    banner: { picture: "banner-clinic", heading: "Book your visit in a minute", subheading: "Choose your doctor and a time. Answer a few questions before you come." },
    androidPackage: "com.yallapp.demo.clinic",
    storeTitle: "Kardelen Clinic",
    shortDescription: "Book visits with our family doctor, dentist and physiotherapist.",
    fullDescription: `Kardelen Clinic is a family clinic. See our doctors and what they do, choose a free time and answer a short intake form before your visit.\n\nYour visits are in the app, where you can cancel up to a day before. Payment is at the clinic.\n\n${PRIVACY_NOTE}`,
    welcome: "Open Monday to Friday, 09:00 to 18:00, and Saturday mornings.",
  },
  fitness: {
    appName: "Pulse Studio",
    shortName: "Pulse",
    primaryColor: "#4338A8",
    splashColor: "#ECEBFA",
    secondaryColor: "#2E7D5B",
    template: "bold",
    font: "Outfit",
    corners: "round",
    cards: "elevated",
    languages: ["en", "tr"],
    alsoIn: SERVED_ALSO,
    icon: "icon-fitness",
    banner: { picture: "banner-fitness", heading: "Your week of classes", subheading: "Yoga, spin, HIIT and pilates. Book a spot, come and move." },
    androidPackage: "com.yallapp.demo.fitness",
    storeTitle: "Pulse Studio",
    shortDescription: "Book yoga, spin, HIIT and pilates classes at Pulse Studio.",
    fullDescription: `Pulse Studio is a yoga, spin and strength studio. See the week's classes with the spots left, book a spot in a tap and cancel up to two hours before.\n\nBuy a monthly membership or a class pack, and see the classes you have left.\n\n${PRIVACY_NOTE}`,
    welcome: "Classes every day of the week. Personal training on request.",
  },
  real_estate: {
    appName: "Nile Homes",
    shortName: "Nile Homes",
    primaryColor: "#9C5B2E",
    splashColor: "#F4EFE6",
    secondaryColor: "#2F6F62",
    template: "classic",
    font: "Manrope",
    corners: "round",
    cards: "elevated",
    languages: ["en", "ar"],
    alsoIn: SERVED_ALSO,
    icon: "icon-realestate",
    banner: { picture: "banner-realestate", heading: "Find your next home in Cairo", subheading: "Apartments, villas and offices for sale and for rent." },
    androidPackage: "com.yallapp.demo.realestate",
    storeTitle: "Nile Homes",
    shortDescription: "Homes for sale and for rent in Cairo and Giza.",
    fullDescription: `Nile Homes lists apartments, villas and offices in Cairo and Giza.\n\nSearch with filters, save homes to your favorites and message the office about any of them.\n\n${PRIVACY_NOTE}`,
    welcome: "Homes we know well, in the neighbourhoods we know best.",
  },
  news: {
    appName: "The Harbour Post",
    shortName: "Harbour Post",
    primaryColor: "#1F4E5F",
    splashColor: "#F4EFE6",
    secondaryColor: "#B03A5B",
    template: "minimal",
    font: "Lexend",
    corners: "soft",
    cards: "flat",
    languages: ["en", "tr"],
    alsoIn: SERVED_ALSO,
    icon: "icon-news",
    banner: { picture: "banner-news", heading: "News from your side of the water", subheading: "The city, its people and what's on, every day." },
    androidPackage: "com.yallapp.demo.news",
    storeTitle: "The Harbour Post",
    shortDescription: "Local news: the city, business, culture, sport and food.",
    fullDescription: `The Harbour Post brings local news to your phone: the city, business, culture, sport and food.\n\nRead the top stories, browse sections, save articles for later and get breaking news.\n\n${PRIVACY_NOTE}`,
    welcome: "Local news, written by people who live here.",
  },
  events: {
    appName: "Kuzey Culture Centre",
    shortName: "Kuzey",
    primaryColor: "#5B2A86",
    splashColor: "#F1EAF7",
    secondaryColor: "#F2B544",
    template: "bold",
    font: "Outfit",
    corners: "round",
    cards: "elevated",
    languages: ["en", "ar", "tr"],
    alsoIn: SERVED_ALSO,
    icon: "icon-events",
    banner: { picture: "banner-events", heading: "Something on every week", subheading: "Concerts, films, workshops and talks at the centre and online." },
    androidPackage: "com.yallapp.demo.events",
    storeTitle: "Kuzey Culture Centre",
    shortDescription: "Concerts, films, workshops and talks: tickets in your pocket.",
    fullDescription: `Kuzey Culture Centre puts its programme on your phone: concerts, a film club, workshops and online talks.\n\nGet free tickets, buy paid ones and show the QR code at the door, even without a connection.\n\n${PRIVACY_NOTE}`,
    welcome: "Concerts, films, workshops and talks. Get your tickets here and show them at the door.",
  },
  donations: {
    appName: "Bereket Food Bank",
    shortName: "Bereket",
    primaryColor: "#2F6B3A",
    splashColor: "#EEF5EC",
    secondaryColor: "#E39B2E",
    template: "bold",
    font: "Manrope",
    corners: "round",
    cards: "outlined",
    languages: ["en", "ar", "tr"],
    alsoIn: SERVED_ALSO,
    icon: "icon-charity",
    banner: { picture: "banner-charity", heading: "No family in our city goes hungry", subheading: "Food parcels, hot meals and school lunches, given by neighbours." },
    androidPackage: "com.yallapp.demo.charity",
    storeTitle: "Bereket Food Bank",
    shortDescription: "Support the food bank's campaigns and see where your gift goes.",
    fullDescription: `Bereket Food Bank collects and shares food with families in need in our city.\n\nFollow our campaigns, see how close each one is to its goal and give in a few taps. Every donation gets a receipt.\n\n${PRIVACY_NOTE}`,
    welcome: "Every parcel is packed by volunteers and given out at our three centres.",
  },
  delivery: {
    appName: "Sahm Express",
    shortName: "Sahm",
    primaryColor: "#1F6FB2",
    splashColor: "#E4EEF8",
    secondaryColor: "#F2B544",
    template: "bold",
    font: "Plus Jakarta Sans",
    corners: "round",
    cards: "elevated",
    languages: ["en", "ar", "tr"],
    alsoIn: SERVED_ALSO,
    icon: "icon-delivery",
    banner: { picture: "banner-delivery", heading: "Across Cairo, the same day", subheading: "Picked up from your door, delivered to theirs. Follow it all the way." },
    androidPackage: "com.yallapp.demo.delivery",
    storeTitle: "Sahm Express",
    shortDescription: "Send parcels across Cairo and follow them to the door.",
    fullDescription: `Sahm Express picks up your parcel and brings it across Cairo the same day.\n\nChoose a service, set the pickup and the drop-off, see the price before you send and follow every stage in the app.\n\n${PRIVACY_NOTE}`,
    welcome: "Same-day, express and documents, anywhere in Cairo and Giza.",
  },
  food: {
    appName: "Sofra Eats",
    shortName: "Sofra",
    primaryColor: "#D2552B",
    splashColor: "#FCE9DE",
    secondaryColor: "#FF9A6B",
    template: "bold",
    // 128 The approved boards' font, one of the app's own.
    font: "DM Sans",
    corners: "round",
    cards: "elevated",
    languages: ["en", "ar", "tr"],
    alsoIn: SERVED_ALSO,
    icon: "icon-food",
    banner: { picture: "banner-food", heading: "Tonight’s table is set.", subheading: "Grills, pizza and koshary from the restaurants near you." },
    androidPackage: "com.yallapp.demo.food",
    storeTitle: "Sofra Eats",
    shortDescription: "Order from the restaurants near you and follow your food to the door.",
    fullDescription: `Sofra Eats brings food from the restaurants near you: grills, pizza, koshary and desserts.\n\nPick your dishes the way you like them, pay in cash and follow your order from the kitchen to your door.\n\n${PRIVACY_NOTE}`,
    welcome: "Three kitchens, one app. Order in a few taps.",
  },
  // 115.15 No photos in this demo (requirePhotos is off for it): the food demo's icon and banner.
  marketplace: {
    appName: "Zad",
    shortName: "Zad",
    primaryColor: "#1E6B52",
    splashColor: "#E5F2EC",
    secondaryColor: "#F2A93B",
    template: "bold",
    // 128 The approved boards' font, one of the app's own.
    font: "Plus Jakarta Sans",
    corners: "round",
    cards: "elevated",
    languages: ["en", "ar", "tr"],
    alsoIn: SERVED_ALSO,
    icon: "icon-food",
    banner: { picture: "banner-food", heading: "Dinner and groceries, one app", subheading: "Grills, pizza and a supermarket near you, delivered or ready for pick-up." },
    androidPackage: "com.yallapp.demo.multivendor",
    storeTitle: "Zad: food & groceries",
    shortDescription: "Order from restaurants and a supermarket near you, with offers, a club and a wallet.",
    fullDescription: `Zad brings restaurants and a supermarket near you into one app.\n\nOrder a dinner or a week's groceries, some of them by the kilo, use the offers and your club's free delivery, pay in cash or from your wallet and follow your courier on the map. Order for later, or pick it up yourself.\n\n${PRIVACY_NOTE}`,
    welcome: "Two kitchens and a supermarket, one basket at a time.",
  },
  rides: {
    appName: "Masar Rides",
    shortName: "Masar",
    primaryColor: "#14857A",
    splashColor: "#E0F3EF",
    secondaryColor: "#F2B544",
    template: "bold",
    font: "Manrope",
    corners: "round",
    cards: "elevated",
    languages: ["en", "ar", "tr"],
    alsoIn: SERVED_ALSO,
    icon: "icon-rides",
    banner: { picture: "banner-rides", heading: "Where to?", subheading: "See the fare first, follow your driver and share your ride." },
    androidPackage: "com.yallapp.demo.rides",
    storeTitle: "Masar Rides",
    shortDescription: "Rides across Cairo: see the fare first and follow your driver.",
    fullDescription: `Masar Rides takes you across Cairo: Economy, Comfort or a Van for the family.\n\nSee each fare before you ask, follow your driver on the way, share your ride and rate your driver at the end.\n\n${PRIVACY_NOTE}`,
    welcome: "Economy, Comfort and Van, day and night.",
  },
  taxi: {
    appName: "Lamha Taxi",
    shortName: "Lamha",
    primaryColor: "#1C2541",
    splashColor: "#FFF4D1",
    secondaryColor: "#F5B700",
    template: "bold",
    font: "Manrope",
    corners: "round",
    cards: "elevated",
    languages: ["en", "ar", "tr"],
    alsoIn: SERVED_ALSO,
    icon: "icon-taxi",
    banner: { picture: "banner-taxi", heading: "Your taxi, live on the map", subheading: "See the free taxis around you and follow yours to the door." },
    androidPackage: "com.yallapp.demo.taxi",
    storeTitle: "Lamha Taxi",
    shortDescription: "Taxis across Cairo, live on the map: see them around you and follow yours.",
    fullDescription: `Lamha Taxi shows the free taxis around you moving on the map, second by second.\n\nSet where you are going, see each fare before you ask, follow your driver all the way to you and pay the driver in cash.\n\n${PRIVACY_NOTE}`,
    welcome: "Taxi, Comfort and XL across Cairo, day and night.",
  },
  school: {
    appName: "Nakhla School",
    shortName: "Nakhla",
    primaryColor: "#1F4E79",
    splashColor: "#E6EEF6",
    secondaryColor: "#F2B544",
    template: "classic",
    // 128 The approved board's Manrope, bundled with the app.
    font: "Plus Jakarta Sans",
    corners: "soft",
    cards: "outlined",
    languages: ["en", "ar", "tr"],
    alsoIn: SERVED_ALSO,
    icon: "icon-school",
    banner: { picture: "banner-school", heading: "The school day in one app", subheading: "Timetable, homework, grades and news for students, parents and teachers." },
    androidPackage: "com.yallapp.demo.school",
    storeTitle: "Nakhla School",
    shortDescription: "Timetable, homework, grades and news for Nakhla School's families.",
    fullDescription: `Nakhla School's app brings the school day to students, parents and teachers.\n\nStudents see their timetable, homework and grades. Parents follow each of their children, see their attendance and pay fees. Teachers take attendance, give homework and enter scores.\n\n${PRIVACY_NOTE}`,
    welcome: "A primary school in Heliopolis, from Grade 1 to Grade 6.",
  },
  instructors: {
    appName: "Rawaq Academy",
    shortName: "Rawaq",
    primaryColor: "#2E5E4E",
    splashColor: "#E7F1EC",
    secondaryColor: "#F2B544",
    template: "classic",
    // 128 The approved board's Manrope, bundled with the app.
    font: "DM Sans",
    corners: "soft",
    cards: "outlined",
    languages: ["en", "ar", "tr"],
    alsoIn: SERVED_ALSO,
    icon: "icon-teachers",
    banner: { picture: "banner-teachers", heading: "Learn from people who do it every day", subheading: "Seven teachers and their courses in design, business, languages and code." },
    androidPackage: "com.yallapp.demo.teachers",
    storeTitle: "Rawaq Academy",
    shortDescription: "Courses from seven teachers: design, business, languages and code.",
    fullDescription: `Rawaq Academy brings together teachers who each publish their own courses.\n\nBrowse the teachers, read about them, follow the ones you like and learn at your own pace. Every course is reviewed by the academy before it is published.\n\n${PRIVACY_NOTE}`,
    welcome: "Seven teachers, each with their own courses. Start with a free one.",
  },
  // 278 Majd Motors (مجد), the car showroom: its template Majd's bronze and champagne on near black.
  car_showroom: {
    appName: "Majd Motors",
    shortName: "Majd",
    primaryColor: "#8C6A32",
    splashColor: "#0B0A09",
    secondaryColor: "#C8A96A",
    template: "minimal",
    font: "Manrope",
    corners: "soft",
    cards: "flat",
    languages: ["en", "ar", "tr"],
    alsoIn: SERVED_ALSO,
    icon: "icon-showroom",
    banner: { picture: "banner-showroom", heading: "The collection, by appointment", subheading: "New and used cars for sale, cars by the day, and an offer for your own." },
    androidPackage: "com.yallapp.demo.showroom",
    storeTitle: "Majd Motors",
    shortDescription: "A showroom's cars for sale and for rent: test drives, quotes and rentals in the app.",
    fullDescription: `Majd Motors brings its showroom in Riyadh to your phone: new and used cars for sale, classics by appointment and cars for rent by the day.\n\nSee each car's photos, specs and inspection, ask about it or for a quote, and book a test drive in a free slot. Rent a car for a few days and pay the deposit in the app, the rest at pick-up. Offer your own car with its photos and get the showroom's offer.\n\n${PRIVACY_NOTE}`,
    welcome: "New, used and classic cars, and cars by the day, in Riyadh.",
  },
  // 310.7 Nasma (نسمة), the real estate company: its template's quiet green by daylight.
  realty: {
    appName: "Nasma",
    shortName: "Nasma",
    primaryColor: "#35504B",
    splashColor: "#F3F6F5",
    secondaryColor: "#35504B",
    template: "minimal",
    font: "DM Sans",
    corners: "round",
    cards: "flat",
    languages: ["en", "ar", "tr"],
    alsoIn: SERVED_ALSO,
    icon: "icon-realty",
    banner: { picture: "banner-realty", heading: "Find the home that suits you", subheading: "Projects, homes and visits in one place." },
    androidPackage: "com.yallapp.demo.realty",
    storeTitle: "Nasma Homes and Projects",
    shortDescription: "Explore projects floor by floor, work out instalments and book a visit.",
    fullDescription: `Nasma brings a real estate company's projects to your phone: a tower you explore floor by floor, villas and single homes for sale and for rent.\n\nSee each home's photos and walk its rooms in 360°, work out the instalments with the first payment and the years that suit you, keep the homes you like and compare them. Book a visit in the office's hours, then follow your contract and its payments in the app.\n\n${PRIVACY_NOTE}`,
    welcome: "Projects and homes in Cairo, floor by floor.",
  },
  // 123 The premium academy: the template's navy and gold, and Alexandria.
  premium_academy: {
    appName: "Ufuq Academy",
    shortName: "Ufuq",
    primaryColor: "#1D2B4F",
    splashColor: "#F7F3EC",
    secondaryColor: "#B8893A",
    template: "classic",
    // The app's own font field; its pages are in Alexandria (the template's appearance).
    font: "Lexend",
    corners: "soft",
    cards: "outlined",
    languages: ["en", "ar", "tr"],
    alsoIn: SERVED_ALSO,
    icon: "icon-academy",
    banner: { picture: "banner-academy", heading: "Learn what changes your path", subheading: "Courses with the best teachers, wherever you are." },
    androidPackage: "com.yallapp.demo.ufuq",
    storeTitle: "Ufuq Academy",
    shortDescription: "Courses with the best teachers: design, business, languages and code.",
    fullDescription: `Ufuq Academy brings its courses to your phone: design, business, languages, photography and programming.\n\nPick up the course you're taking where you stopped, keep your learning streak, see this week's learning, write notes at any moment of a lesson and follow the teachers you like.\n\n${PRIVACY_NOTE}`,
    welcome: "Courses with the best teachers, wherever you are.",
  },  // 126 Safra: ink and gold, as the travel designs were approved.
  travel: {
    appName: "Safra",
    shortName: "Safra",
    primaryColor: "#0E1424",
    splashColor: "#F7F3EC",
    secondaryColor: "#C9A063",
    template: "classic",
    font: "Manrope",
    corners: "round",
    cards: "outlined",
    languages: ["en", "ar", "tr"],
    alsoIn: SERVED_ALSO,
    icon: "icon-travel",
    banner: { picture: "banner-travel", heading: "Your next trip, in one app", subheading: "Hotels and flights, together for one price." },
    androidPackage: "com.yallapp.demo.travel",
    storeTitle: "Safra Travel",
    shortDescription: "Hotels and flights, booked together for one price.",
    fullDescription: `Safra brings its hotels and its own flights to your phone.\n\nSearch a stay by place and dates, on a list or the map, choose a room with breakfast and free cancellation, and pay now or at the hotel. Find a flight on the month's price calendar, choose your fare and your seat, and keep your boarding pass in the app. Book a stay and a flight together for one price, follow the whole trip in one place and watch a route's price.\n\n${PRIVACY_NOTE}`,
    welcome: "Hotels and flights, together for one price.",
  },
  // 131.20 Leqaa (لقاء, "a meeting"), the flower shop: its look A's garnet rose and champagne.
  flowers: {
    appName: "Leqaa",
    shortName: "Leqaa",
    primaryColor: "#8E2445",
    splashColor: "#FBF3F0",
    secondaryColor: "#C89B6D",
    template: "classic",
    font: "DM Sans",
    corners: "round",
    cards: "outlined",
    languages: ["en", "ar", "tr"],
    alsoIn: SERVED_ALSO,
    icon: "icon-store",
    banner: { picture: "banner-store", heading: "Flowers for every moment", subheading: "Bouquets for every occasion, delivered across Cairo today or on the day you pick." },
    androidPackage: "com.yallapp.demo.flowers",
    storeTitle: "Leqaa Flowers",
    shortDescription: "Bouquets for every occasion, delivered across Cairo with a card in your words.",
    fullDescription: `Leqaa makes bouquets for every occasion: love, birthdays, a new baby, congratulations and sympathy.\n\nChoose a bouquet and its size, add a vase, chocolates or a card, and send it today or on the day you pick, with a message in your own words.\n\n${PRIVACY_NOTE}`,
    welcome: "Bouquets for every occasion, made on the day they are delivered.",
  },
  // 208 Lujain (لجين, "silver"), the clothes shop: its look A's black and white.
  clothes: {
    appName: "Lujain",
    shortName: "Lujain",
    primaryColor: "#121212",
    splashColor: "#F8F6F1",
    secondaryColor: "#9B2C2C",
    template: "minimal",
    font: "DM Sans",
    corners: "round",
    cards: "outlined",
    languages: ["en", "ar", "tr"],
    alsoIn: SERVED_ALSO,
    icon: "icon-clothes",
    banner: { picture: "banner-store", heading: "A house of women's fashion", subheading: "Dresses, abayas, coats and shoes in every size, delivered across Riyadh." },
    androidPackage: "com.yallapp.demo.clothes",
    storeTitle: "Lujain Fashion",
    shortDescription: "Dresses, abayas, coats, shoes and bags in your size, delivered across Riyadh.",
    fullDescription: `Lujain is a house of women's fashion: dresses, abayas, coats and jackets, tops, denim, shoes, bags and accessories.\n\nBrowse every category from the menu, choose your size and colour with the size guide at hand, and complete the look in a few taps. Exchanges are free within 14 days.\n\n${PRIVACY_NOTE}`,
    welcome: "Dresses, abayas and coats in your size, with the size guide at hand.",
  },
  // 209 Cosmetics: Velours (فيلور, "velvet"), the beauty house: its look A's plum and gold.
  beauty: {
    appName: "Velours",
    shortName: "Velours",
    primaryColor: "#6D1B3B",
    splashColor: "#FBF7F5",
    secondaryColor: "#B9853F",
    template: "classic",
    font: "Lexend",
    corners: "round",
    cards: "outlined",
    languages: ["en", "ar", "tr"],
    alsoIn: SERVED_ALSO,
    icon: "icon-beauty",
    banner: { picture: "banner-store", heading: "Your beauty house", subheading: "Skincare, makeup and fragrance, genuine and delivered across Dubai." },
    androidPackage: "com.yallapp.demo.beauty",
    storeTitle: "Velours Beauty",
    shortDescription: "Genuine skincare, makeup and fragrance, with your shade and your skin type a tap away.",
    fullDescription: `Velours is a beauty house: skincare, makeup, fragrance, body and bath, hair, gifts and ready-made routines.\n\nFind your foundation's shade, take the skin quiz and see what suits your skin, and read every product's ingredients, how to use it and its expiry before you buy. Every product is genuine.\n\n${PRIVACY_NOTE}`,
    welcome: "Genuine skincare and makeup, with your shade and your skin type a tap away.",
  },
  // 209 Kids' clothes: Toota (توتة, "mulberry"), its look A's soft pastels and terracotta.
  kids: {
    appName: "Toota",
    shortName: "Toota",
    primaryColor: "#B35C4B",
    splashColor: "#F7F2EC",
    secondaryColor: "#3A2B26",
    template: "minimal",
    font: "Outfit",
    corners: "round",
    cards: "outlined",
    languages: ["en", "ar", "tr"],
    alsoIn: SERVED_ALSO,
    icon: "icon-kids",
    banner: { picture: "banner-store", heading: "Soft clothes for little ones", subheading: "From birth to 12, in sizes by age, delivered across Cairo." },
    androidPackage: "com.yallapp.demo.kids",
    storeTitle: "Toota Kids",
    shortDescription: "Baby, girls' and boys' clothes in sizes by age, newborn gifts and ready sets.",
    fullDescription: `Toota dresses children from birth to 12: baby and newborn sets, girls' and boys' clothes, shoes and accessories, newborn gift boxes and ready-made sets.\n\nFind the size that fits by your child's age, browse every category from the menu, and send a newborn gift wrapped, with a card in your words. Exchanges are free within 30 days.\n\n${PRIVACY_NOTE}`,
    welcome: "Soft clothes from birth to 12, in the size that fits.",
  },
  // 209 Toys
  // 209 Toot (تُوت, "mulberry"), the toy shop; 226 its main look C's tomato red, royal blue and sand (look A keeps its plum, toys-signature.ts).
  toys: {
    appName: "Toot",
    shortName: "Toot",
    primaryColor: "#E5352C",
    splashColor: "#FFF6E3",
    secondaryColor: "#3D5AFE",
    template: "classic",
    font: "Lexend",
    corners: "round",
    cards: "outlined",
    languages: ["en", "ar", "tr"],
    alsoIn: SERVED_ALSO,
    icon: "icon-toys",
    banner: { picture: "banner-store", heading: "Toys that grow with them", subheading: "Wooden toys, plush, building sets and science kits for every age, gift-wrapped across Dubai." },
    androidPackage: "com.yallapp.demo.toys",
    storeTitle: "Toot Toys",
    shortDescription: "Safe, beautiful toys for every age, gift-wrapped with a card and delivered across Dubai.",
    fullDescription: `Toot is a toy shop for every age: wooden toys, plush friends, building sets, puzzles and games, science kits, arts and music, and toys for outdoors.\n\nShop by your child's age or by the type of toy, read each toy's age, safety and materials, and let the gift finder suggest a birthday present. Add gift wrapping and a card in your words; returns are free within 30 days.\n\n${PRIVACY_NOTE}`,
    welcome: "Safe, beautiful toys for every age, wrapped with a card.",
  },
  // 210 Sakan (سكن, "a home to rest in"), home decor: its look A's olive on warm paper.
  decor: {
    appName: "Sakan",
    shortName: "Sakan",
    primaryColor: "#4F5D2F",
    splashColor: "#F4F1EA",
    secondaryColor: "#B5835A",
    template: "minimal",
    font: "DM Sans",
    corners: "round",
    cards: "outlined",
    languages: ["en", "ar", "tr"],
    alsoIn: SERVED_ALSO,
    icon: "icon-decor",
    banner: { picture: "banner-store", heading: "Calm, warm homes", subheading: "Vases, lighting and textiles, shopped by room and delivered across Riyadh." },
    androidPackage: "com.yallapp.demo.decor",
    storeTitle: "Sakan Home Decor",
    shortDescription: "Vases, lighting and textiles for every room, shopped straight from a styled room.",
    fullDescription: `Sakan is a home decor house: vases and ceramics, lighting, textiles, wall decor and a few pieces of furniture.\n\nShop a styled room piece by piece, browse by room or by style, and send any piece as a gift, wrapped by hand with a card in your words.\n\n${PRIVACY_NOTE}`,
    welcome: "Vases, lighting and textiles for every room, shopped straight from a styled room.",
  },
  // 210 Ghurza (غُرزة, "a stitch"), crochet and handmade: its look A's terracotta on cream.
  crochet: {
    appName: "Ghurza",
    shortName: "Ghurza",
    primaryColor: "#B5532F",
    splashColor: "#F8F1E9",
    secondaryColor: "#E7B8A9",
    template: "minimal",
    font: "DM Sans",
    corners: "round",
    cards: "outlined",
    languages: ["en", "ar", "tr"],
    alsoIn: SERVED_ALSO,
    icon: "icon-crochet",
    banner: { picture: "banner-store", heading: "Made by hand, stitch by stitch", subheading: "Blankets, cardigans and toys, yarn and tools, and pieces made to your order." },
    androidPackage: "com.yallapp.demo.crochet",
    storeTitle: "Ghurza Crochet",
    shortDescription: "Handmade crochet, yarn and tools, workshops, and pieces made to your order.",
    fullDescription: `Ghurza is a crochet workshop: blankets, cardigans, scarves, toys and bags made by hand, each with the days it takes to make.\n\nOrder a piece in your size and colour, buy the yarn and tools to make your own, and learn in our workshops.\n\n${PRIVACY_NOTE}`,
    welcome: "Handmade crochet, and pieces made just for you.",
  },
  // 210 Rukn (رُكن, "a corner"), furniture: its look A's walnut brown on white and wood.
  furniture: {
    appName: "Rukn",
    shortName: "Rukn",
    primaryColor: "#4A3426",
    splashColor: "#F6F2EC",
    secondaryColor: "#A8743F",
    template: "minimal",
    font: "DM Sans",
    corners: "round",
    cards: "outlined",
    languages: ["en", "ar", "tr"],
    alsoIn: SERVED_ALSO,
    icon: "icon-furniture",
    banner: { picture: "banner-store", heading: "Furniture that lasts", subheading: "Sofas, beds and dining tables, delivered and assembled on the day you pick." },
    androidPackage: "com.yallapp.demo.furniture",
    storeTitle: "Rukn Furniture",
    shortDescription: "Sofas, beds and dining tables with their dimensions, delivered and assembled on your day.",
    fullDescription: `Rukn is a furniture house: sofas, beds, dining tables, chairs and storage in their materials and colours, each with its dimensions in cm.\n\nShop by room, book the delivery and assembly on the day you pick, and ask for a piece made to your size. Installments are coming soon.\n\n${PRIVACY_NOTE}`,
    welcome: "Sofas, beds and dining tables, delivered and assembled on your day.",
  },
  // 211 Madar (مدار, "orbit"), the electronics shop: its look A's white and deep blue.
  electronics: {
    appName: "Madar",
    shortName: "Madar",
    primaryColor: "#2F5BEA",
    splashColor: "#F4F5F7",
    secondaryColor: "#0E1116",
    template: "minimal",
    font: "DM Sans",
    corners: "round",
    cards: "outlined",
    languages: ["en", "ar", "tr"],
    alsoIn: SERVED_ALSO,
    icon: "icon-electronics",
    banner: { picture: "banner-store", heading: "Electronics, all in one place", subheading: "Phones, laptops, screens and appliances with their warranty, delivered across Riyadh." },
    androidPackage: "com.yallapp.demo.electronics",
    storeTitle: "Madar Electronics",
    shortDescription: "Phones, laptops, TVs, audio and appliances with their specs and warranty, delivered across Riyadh.",
    fullDescription: `Madar is an all-in-one electronics store: phones, laptops, tablets and watches, TVs, audio, cameras and drones, gaming and home appliances.\n\nRead every product's specifications, compare two side by side, choose its colour and storage, add a year more of warranty, and see what your old phone is worth on trade-in. Returns within 14 days.\n\n${PRIVACY_NOTE}`,
    welcome: "Phones, laptops and screens with their specs and warranty, delivered across Riyadh.",
  },
  // 211 Nova (نوفا), the mobiles shop: its look A's ink and cobalt.
  mobiles: {
    appName: "Nova",
    shortName: "Nova",
    primaryColor: "#0E1014",
    splashColor: "#F4F5F7",
    secondaryColor: "#2A55E5",
    template: "minimal",
    font: "Lexend",
    corners: "round",
    cards: "outlined",
    languages: ["en", "ar", "tr"],
    alsoIn: SERVED_ALSO,
    icon: "icon-mobiles",
    banner: { picture: "banner-store", heading: "Phones and what goes with them", subheading: "New and certified used phones, watches and earbuds, delivered across Cairo." },
    androidPackage: "com.yallapp.demo.mobiles",
    storeTitle: "Nova Phones",
    shortDescription: "New and certified used phones, trade-in, watches and earbuds, delivered across Cairo.",
    fullDescription: `Nova sells phones and everything that goes with them: new phones in every storage and colour, certified used phones with their grade and battery health, tablets, smart watches, earbuds and headphones, chargers and cases.\n\nCompare two phones spec by spec, choose a local or an international warranty, and find out what your old phone is worth: send it as a trade-in and the shop calls you. Returns within 14 days.\n\n${PRIVACY_NOTE}`,
    welcome: "New and certified used phones, with trade-in for your old one.",
  },
  // 211 Nawah (نواة, "core"), computers and gaming: its look A's white and blue.
  computers: {
    appName: "Nawah",
    shortName: "Nawah",
    primaryColor: "#2A52D8",
    splashColor: "#F2F3F5",
    secondaryColor: "#10131A",
    template: "minimal",
    font: "Manrope",
    corners: "round",
    cards: "outlined",
    languages: ["en", "ar", "tr"],
    alsoIn: SERVED_ALSO,
    icon: "icon-computers",
    banner: { picture: "banner-store", heading: "Computers, parts and gaming", subheading: "Laptops, ready builds and every part to build your own, delivered across Jeddah." },
    androidPackage: "com.yallapp.demo.computers",
    storeTitle: "Nawah Computers",
    shortDescription: "Laptops, gaming builds, monitors and PC parts, with Build your PC and filters by spec.",
    fullDescription: `Nawah sells computers and gaming gear: laptops, ready gaming builds and workstations, monitors, processors, motherboards, memory, graphics cards and every other part, keyboards, headsets and controllers.\n\nBuild your PC part by part and the app checks that every part fits the others: the socket, the memory type, the power and the size. Filter by processor, memory, storage and graphics card, read every product's specifications and compare them side by side. Returns within 14 days, and up to 3 years of warranty.\n\n${PRIVACY_NOTE}`,
    welcome: "Laptops, builds and parts, with Build your PC at hand.",
  },
};

// Academy

export const COURSE_CURRENCY: CatalogCurrency = "TRY";
export const COURSE_CATEGORIES = ["Design", "Business", "Languages", "Photography", "Programming"];

export const DEMO_COURSES: DemoCourse[] = [
  {
    title: "UX Design Fundamentals",
    instructor: "Deniz Kaya",
    level: "Beginner",
    category: "Design",
    priceCents: 1450_00,
    picture: "course-ux",
    description:
      "Learn how designers turn a messy problem into a simple screen. You'll interview people, sketch ideas, build a clickable prototype and test it with real users.\n\nNo design software needed to start: paper and a pen will do.",
    topics: [
      {
        title: "Thinking like a designer",
        lessons: [
          { title: "What UX design is (and isn't)", minutes: 8, preview: true, text: "UX design is about how something works for the person using it, not only how it looks. In this lesson we look at three everyday apps and ask what makes them easy, or hard, to use." },
          { title: "Talking to the people you design for", minutes: 12, text: "Five good questions are worth more than fifty survey answers. You'll learn how to plan a short interview, what to ask, and how to listen without leading." },
        ],
      },
      {
        title: "From sketches to wireframes",
        lessons: [
          { title: "Sketching ten ideas in ten minutes", minutes: 10, text: "Quantity first, quality later. Fold a sheet of paper into eight and sketch a different idea in each box. The point is to get past the first, obvious idea." },
          { title: "Wireframes that answer questions", minutes: 14, text: "A wireframe is a question in the shape of a screen. We'll turn the best sketch into a wireframe and write down what we want to learn from it." },
          { title: "Testing with five people", minutes: 11, text: "Five people find most of the problems in a design. You'll run a short test, take notes and decide what to change first." },
        ],
      },
    ],
  },
  {
    title: "Excel for Small Business Owners",
    instructor: "Omar Farouk",
    level: "Beginner",
    category: "Business",
    priceCents: 0,
    picture: "course-excel",
    description: "A free course for anyone who runs a small business: keep your sales, costs and stock in one tidy workbook, and see at a glance how the month is going.",
    topics: [
      {
        title: "A workbook that works",
        lessons: [
          { title: "Setting up your sales sheet", minutes: 9, preview: true, text: "One row per sale, one column per detail: date, customer, product, quantity, price. We'll format it as a table so it grows by itself." },
          { title: "Totals with SUMIFS", minutes: 12, text: "How much did you sell last month, of which product, to whom? One formula answers all three. We'll build it step by step." },
        ],
      },
      {
        title: "Seeing the month at a glance",
        lessons: [
          { title: "A chart in two clicks", minutes: 7, text: "Select the totals and insert a column chart. Then we'll remove everything that doesn't help you read it." },
          { title: "Keeping an eye on stock", minutes: 10, text: "Conditional formatting turns low stock red. You'll set a minimum for each product and see what to reorder every Monday." },
        ],
      },
    ],
  },
  {
    title: "Product Photography with Your Phone",
    instructor: "Emre Aydın",
    level: "Beginner",
    category: "Photography",
    priceCents: 890_00,
    picture: "course-photo",
    description: "Take product photos that sell, with the phone in your pocket, a window and a sheet of white card. Light, angles, backgrounds and quick edits.",
    topics: [
      {
        title: "Light and background",
        lessons: [
          { title: "Window light is all you need", minutes: 8, preview: true, text: "Soft light from a window, a sheet of white card to bounce it back, and your product halfway between. That's the whole studio." },
          { title: "Backgrounds that don't distract", minutes: 9, text: "Plain, light and a little away from the wall. We'll try three backgrounds and see which one makes the product stand out." },
        ],
      },
      {
        title: "Shooting and editing",
        lessons: [
          { title: "Five angles every product needs", minutes: 11, text: "Front, three-quarter, detail, in use and in scale. We'll shoot all five for a mug and a bag." },
          { title: "Quick edits on the phone", minutes: 10, text: "Straighten, crop to a square, lift the shadows a little. Ten seconds per photo, the same edit for every photo in a set." },
        ],
      },
    ],
  },
  {
    title: "Social Media Marketing That Sells",
    instructor: "Yasmin Adel",
    level: "Intermediate",
    category: "Business",
    priceCents: 1100_00,
    picture: "course-marketing",
    description: "Plan a month of posts in an afternoon, write captions people read to the end, and know which posts bring customers, not only likes.",
    topics: [
      {
        title: "A plan you can keep",
        lessons: [
          { title: "Three kinds of posts", minutes: 9, preview: true, text: "Show the product, show the people, answer a question. A simple mix that keeps your page interesting without daily brainstorming." },
          { title: "A month in one afternoon", minutes: 13, text: "We'll fill a calendar with twelve posts, write the captions in one go and schedule them." },
        ],
      },
      {
        title: "What works",
        lessons: [{ title: "Reading the numbers", minutes: 12, text: "Reach, saves and messages tell you more than likes. We'll look at a real month of numbers and decide what to post more of." }],
      },
    ],
  },
  {
    title: "Everyday English Conversation",
    instructor: "Hannah Clarke",
    level: "Intermediate",
    category: "Languages",
    priceCents: 650_00,
    picture: "course-english",
    description: "Speak with more confidence at work and when you travel: small talk, phone calls, meetings and polite ways to disagree.",
    topics: [
      {
        title: "Small talk",
        lessons: [
          { title: "Starting a conversation", minutes: 7, preview: true, text: "\"How's your week going?\" is a better start than \"How are you?\". We'll practise openers that lead somewhere." },
          { title: "Keeping it going", minutes: 9, text: "Follow-up questions, short stories and how to end a chat politely when you need to go." },
        ],
      },
      {
        title: "At work",
        lessons: [
          { title: "Phone calls without stress", minutes: 10, text: "A simple structure for every call: who you are, why you're calling, what you need, what happens next." },
          { title: "Disagreeing politely", minutes: 8, text: "\"I see your point, but…\" and other phrases that keep a meeting friendly." },
        ],
      },
    ],
  },
  {
    title: "Python for Data Analysis",
    instructor: "Mert Şahin",
    level: "Advanced",
    category: "Programming",
    priceCents: 1600_00,
    picture: "course-python",
    description: "Load a spreadsheet into Python, clean it, answer questions with a few lines of pandas and draw charts you can share. For people who've written a little code before.",
    topics: [
      {
        title: "Getting the data in",
        lessons: [
          { title: "Your first notebook", minutes: 10, preview: true, text: "Open a notebook, load a CSV file with pandas and look at the first rows. Everything else in this course starts here." },
          { title: "Cleaning messy columns", minutes: 14, text: "Dates as text, prices with currency signs, empty cells. We'll fix each one with a single line." },
        ],
      },
      {
        title: "Answers and charts",
        lessons: [
          { title: "Group, sum, sort", minutes: 12, text: "Sales by month, best products, top customers: three questions, three lines of code." },
          { title: "Charts worth sharing", minutes: 11, text: "A clear title, labelled axes and one colour that stands out. We'll turn a default chart into one you'd put in a report." },
        ],
      },
    ],
  },
];

// Store

export const STORE_CURRENCY: CatalogCurrency = "TRY";
export const STORE_SHIPPING_CENTS = 79_90;
export const STORE_FREE_SHIPPING_OVER_CENTS = 1500_00;
export const PRODUCT_CATEGORIES = ["Flowers", "Gift boxes", "Sweets", "Home"];

export const DEMO_PRODUCTS: DemoProduct[] = [
  { sku: "LALE-101", name: "Blush Rose Bouquet", category: "Flowers", priceCents: 1290_00, salePriceCents: null, picture: "product-roses", featured: true, description: "Twelve blush pink roses with eucalyptus, wrapped in cream paper and tied with a silk ribbon.\n\nMade the morning it's delivered." },
  { sku: "LALE-102", name: "White Orchid in Ceramic Pot", category: "Flowers", priceCents: 1850_00, salePriceCents: null, picture: "product-orchid", featured: true, description: "A two-stem white orchid in a handmade ceramic pot. Flowers for weeks with a little water once a week." },
  { sku: "LALE-103", name: "Spring Tulip Bunch", category: "Flowers", priceCents: 690_00, salePriceCents: 590_00, picture: "product-tulips", featured: false, description: "Fifteen tulips in red, yellow and pink. They keep opening for days in a vase." },
  { sku: "LALE-201", name: "Birthday Surprise Box", category: "Gift boxes", priceCents: 1450_00, salePriceCents: null, picture: "product-gift", featured: true, description: "A small bouquet, a scented candle and a box of Turkish delight, with a handwritten card." },
  { sku: "LALE-202", name: "Turkish Coffee Gift Set", category: "Gift boxes", priceCents: 940_00, salePriceCents: null, picture: "product-coffee", featured: false, description: "A copper cezve, two porcelain cups and 250 g of freshly ground Turkish coffee." },
  { sku: "LALE-301", name: "Rose Turkish Delight Box", category: "Sweets", priceCents: 520_00, salePriceCents: 420_00, picture: "product-delight", featured: false, description: "Soft rose and pistachio Turkish delight, dusted with powdered sugar. 500 g." },
  { sku: "LALE-302", name: "Linden Tea Tin", category: "Sweets", priceCents: 280_00, salePriceCents: null, picture: "product-tea", featured: false, description: "Dried linden flowers in a tin you'll want to keep. Calming, lightly sweet. 80 g." },
  { sku: "LALE-401", name: "Fig & Cedar Candle", category: "Home", priceCents: 560_00, salePriceCents: null, picture: "product-candle", featured: false, description: "A soy wax candle with notes of ripe fig and cedar wood. Burns for about 40 hours." },
];

// Restaurant (26)

const one = (id: string, name: string, options: [string, string, number][]): CatalogOptionGroup => ({
  id,
  name,
  min: 1,
  max: 1,
  options: options.map(([oid, oname, delta]) => ({ id: oid, name: oname, priceDeltaCents: delta })),
});
const some = (id: string, name: string, max: number, options: [string, string, number][]): CatalogOptionGroup => ({ ...one(id, name, options), min: 0, max });

export const MENU_CATEGORIES = ["Breakfast", "Mains", "Desserts", "Drinks"];

/** The café's kitchen: open every day, pickup in Moda, delivery in Kadıköy with a fee and a minimum. */
export const RESTAURANT_FULFILMENT: FulfilmentSettings = {
  pickup: true,
  delivery: true,
  pickupAddress: "Moda Caddesi 41, Kadıköy",
  minOrderCents: 250_00,
  deliveryFeeCents: 35_00,
  deliveryAreas: ["Moda", "Caferağa", "Osmanağa", "Rasimpaşa", "Fenerbahçe"],
  deliveryNote: "We deliver in Kadıköy, within about 3 km of the café.",
  prepMinutes: 20,
  timezone: "Europe/Istanbul",
  hours: Array.from({ length: 7 }, () => [{ start: "08:00", end: "23:00" }]),
  asap: true,
  scheduled: true,
  slotStepMinutes: 15,
  maxDaysAhead: 2,
};

export const DEMO_DISHES: DemoProduct[] = [
  {
    sku: "DEFNE-101",
    name: "Turkish Breakfast Plate",
    category: "Breakfast",
    priceCents: 420_00,
    salePriceCents: null,
    picture: "dish-breakfast",
    featured: true,
    description: "White cheese, kaşar, olives, tomato, cucumber, honey and kaymak, with bread from the bakery next door.",
    optionGroups: [
      one("eggs", "Eggs", [["fried", "Fried", 0], ["boiled", "Boiled", 0], ["menemen", "Menemen", 40_00]]),
      some("extras", "Extras", 3, [["sucuk", "Sucuk", 60_00], ["avocado", "Avocado", 55_00], ["cheese", "More cheese", 45_00]]),
    ],
  },
  {
    sku: "DEFNE-102",
    name: "Simit with Cheese",
    category: "Breakfast",
    priceCents: 120_00,
    salePriceCents: null,
    picture: "dish-simit",
    featured: false,
    description: "A warm sesame simit with white cheese and a few slices of tomato.",
    optionGroups: [some("add", "Add", 2, [["honey", "Honey & kaymak", 50_00], ["olives", "Olives", 20_00]])],
  },
  {
    sku: "DEFNE-201",
    name: "Grilled Chicken Wrap",
    category: "Mains",
    priceCents: 340_00,
    salePriceCents: null,
    picture: "dish-wrap",
    featured: true,
    description: "Grilled chicken thigh, peppers, onion and garlic yoghurt in a warm lavaş.",
    optionGroups: [
      one("side", "Side", [["fries", "Fries", 0], ["salad", "Salad", 0], ["rice", "Rice", 0]]),
      some("sauce", "Sauces", 2, [["garlic", "Garlic yoghurt", 0], ["spicy", "Spicy", 0], ["smoky", "Smoky", 0]]),
    ],
  },
  {
    sku: "DEFNE-202",
    name: "Defne Burger",
    category: "Mains",
    priceCents: 460_00,
    salePriceCents: null,
    picture: "dish-burger",
    featured: true,
    description: "A beef patty, lettuce, tomato and our house sauce in a brioche bun.",
    optionGroups: [
      one("size", "Size", [["single", "Single", 0], ["double", "Double", 150_00]]),
      some("extras", "Extras", 3, [["cheddar", "Cheddar", 40_00], ["onion", "Caramelised onion", 30_00], ["pickles", "Pickles", 0]]),
      one("side", "Side", [["fries2", "Fries", 0], ["salad2", "Salad", 0]]),
    ],
  },
  {
    sku: "DEFNE-203",
    name: "Lentil Soup",
    category: "Mains",
    priceCents: 160_00,
    salePriceCents: 140_00,
    picture: "dish-soup",
    featured: false,
    description: "Red lentil soup with a squeeze of lemon and a little chilli butter.",
  },
  {
    sku: "DEFNE-301",
    name: "San Sebastian Cheesecake",
    category: "Desserts",
    priceCents: 220_00,
    salePriceCents: null,
    picture: "dish-cheesecake",
    featured: false,
    description: "Burnt on top, soft in the middle.",
    optionGroups: [some("topping", "Topping", 1, [["chocolate", "Chocolate sauce", 25_00], ["berries", "Berries", 35_00]])],
  },
  {
    sku: "DEFNE-302",
    name: "Baklava (4 pieces)",
    category: "Desserts",
    priceCents: 260_00,
    salePriceCents: null,
    picture: "dish-baklava",
    featured: false,
    description: "Pistachio baklava from Gaziantep, with a spoon of kaymak on the side.",
  },
  {
    sku: "DEFNE-401",
    name: "Turkish Coffee",
    category: "Drinks",
    priceCents: 90_00,
    salePriceCents: null,
    picture: "drink-coffee",
    featured: false,
    description: "Made in a copper cezve and served with a piece of Turkish delight.",
    optionGroups: [one("sugar", "Sugar", [["none", "No sugar", 0], ["little", "A little", 0], ["medium", "Medium", 0], ["sweet", "Sweet", 0]])],
  },
  {
    sku: "DEFNE-402",
    name: "Fresh Orange Juice",
    category: "Drinks",
    priceCents: 120_00,
    salePriceCents: null,
    picture: "drink-juice",
    featured: false,
    description: "Squeezed when you order.",
    optionGroups: [one("size", "Size", [["small", "Small", 0], ["large", "Large", 40_00]])],
  },
  {
    sku: "DEFNE-403",
    name: "Iced Latte",
    category: "Drinks",
    priceCents: 140_00,
    salePriceCents: null,
    picture: "drink-latte",
    featured: false,
    description: "A double shot over ice with cold milk.",
    optionGroups: [
      one("milk", "Milk", [["regular", "Regular", 0], ["oat", "Oat", 20_00], ["almond", "Almond", 20_00]]),
      some("shot", "Extra shot", 1, [["shot", "Extra shot", 30_00]]),
    ],
  },
];

// Bookings

const day = (start: string, end: string): TimeRange[] => [{ start, end }];
/** Sunday first: closed on Sundays. */
export const STUDIO_HOURS: TimeRange[][] = [[], day("10:00", "19:00"), day("10:00", "19:00"), day("10:00", "19:00"), day("10:00", "19:00"), day("10:00", "19:00"), day("10:00", "17:00")];

export const BOOKING_RULES: BookingRules = {
  timezone: "Europe/Istanbul",
  currency: "TRY",
  maxDaysAhead: 30,
  minMinutesAhead: 60,
  cancelBeforeMinutes: 24 * 60,
  slotStepMinutes: 30,
  notes: true,
  autoApprove: true,
};

export const SERVICE_CATEGORIES = ["Hair", "Spa", "Nails & brows"];

export const DEMO_SERVICES: DemoService[] = [
  { name: "Haircut & blow-dry", category: "Hair", minutes: 60, priceCents: 850_00, picture: "service-cut", color: "#2F6F62", description: "A wash, a cut that suits you and a blow-dry. Tell us what you'd like or ask for advice." },
  { name: "Colour & gloss", category: "Hair", minutes: 120, priceCents: 1900_00, picture: "service-colour", color: "#C0566B", description: "All-over colour or roots, with a gloss for shine. Includes a blow-dry." },
  { name: "Relaxing massage", category: "Spa", minutes: 60, priceCents: 1200_00, picture: "service-massage", color: "#5D6B66", description: "A full-body massage with warm oil, to slow down for an hour." },
  { name: "Hydrating facial", category: "Spa", minutes: 45, priceCents: 950_00, picture: "service-facial", color: "#C98F7A", description: "Cleansing, a gentle peel and a hydrating mask, for skin that feels fresh." },
  { name: "Gel manicure", category: "Nails & brows", minutes: 45, priceCents: 600_00, picture: "service-nails", color: "#C0566B", description: "Shaping, cuticle care and a gel colour that lasts up to three weeks." },
  { name: "Brow shaping", category: "Nails & brows", minutes: 30, priceCents: 350_00, picture: "service-brows", color: "#3B2A1E", description: "Shaping with thread or wax, finished with a tint if you'd like." },
];

export const DEMO_STAFF: DemoStaff[] = [
  { name: "Elif Arslan", title: "Hair stylist", picture: "staff-elif", services: ["Haircut & blow-dry", "Colour & gloss"] },
  { name: "Selin Koç", title: "Beauty therapist", picture: "staff-selin", services: ["Hydrating facial", "Gel manicure", "Brow shaping"] },
  { name: "Deniz Yıldız", title: "Massage therapist", picture: "staff-deniz", services: ["Relaxing massage", "Hydrating facial"] },
];

// Clinic (21)

/** Sunday first: Saturday mornings only, closed on Sundays. */
export const CLINIC_HOURS: TimeRange[][] = [[], day("09:00", "18:00"), day("09:00", "18:00"), day("09:00", "18:00"), day("09:00", "18:00"), day("09:00", "18:00"), day("09:00", "13:00")];

export const CLINIC_RULES: BookingRules = { ...BOOKING_RULES, notes: false, slotStepMinutes: 15 };

export const CLINIC_CATEGORIES = ["Family doctor", "Dentist", "Physiotherapy"];

export const CLINIC_SERVICES: DemoService[] = [
  { name: "General visit", category: "Family doctor", minutes: 30, priceCents: 1200_00, picture: "visit-checkup", color: "#2C6A8A", description: "A visit with our family doctor to talk about how you feel and any questions you have." },
  { name: "Follow-up visit", category: "Family doctor", minutes: 15, priceCents: 600_00, picture: "visit-followup", color: "#3F7F5B", description: "A short visit after an earlier one, to see how things are going." },
  { name: "Dental check-up", category: "Dentist", minutes: 45, priceCents: 1500_00, picture: "visit-dental", color: "#4A7FB0", description: "A check of your teeth and gums, with a cleaning." },
  { name: "Children's dental visit", category: "Dentist", minutes: 30, priceCents: 900_00, picture: "visit-children", color: "#E39B2E", description: "A calm first visit for children, with time to get to know the dentist." },
  { name: "Physiotherapy session", category: "Physiotherapy", minutes: 45, priceCents: 1400_00, picture: "visit-physio", color: "#6A4C93", description: "A session with our physiotherapist, with exercises to take home." },
];

export const CLINIC_DOCTORS: DemoStaff[] = [
  {
    name: "Dr. Ayşe Demir",
    title: "Family doctor",
    picture: "doctor-ayse",
    services: ["General visit", "Follow-up visit"],
    specialties: ["Family medicine", "Visits for children and adults"],
    languages: ["Turkish", "English"],
    bio: "Ayşe has been a family doctor in Istanbul for twelve years. She sees adults and children, and likes to take the time to answer every question.",
  },
  {
    name: "Dr. Kerem Aksoy",
    title: "Dentist",
    picture: "doctor-kerem",
    services: ["Dental check-up", "Children's dental visit"],
    specialties: ["General dentistry", "Children's dentistry"],
    languages: ["Turkish", "English", "German"],
    bio: "Kerem studied in Istanbul and Berlin. Children like his visits because he shows them every tool before he uses it.",
  },
  {
    name: "Leyla Haddad",
    title: "Physiotherapist",
    picture: "doctor-leyla",
    services: ["Physiotherapy session"],
    specialties: ["Back and neck", "Sports"],
    languages: ["Arabic", "English", "Turkish"],
    bio: "Leyla works with people of every age who want to move with more ease, from office workers to weekend runners.",
  },
];

/** The demo's intake form. Visitors share one account, so the guide asks for made-up answers. */
export const CLINIC_INTAKE: IntakeField[] = [
  { id: "reason", label: "Reason for your visit", type: "textarea", options: [], required: true },
  { id: "first_visit", label: "Is this your first visit to us?", type: "choice", options: ["Yes", "No"], required: true },
  { id: "date_of_birth", label: "Date of birth", type: "date", options: [], required: false },
  { id: "allergies", label: "Allergies we should know about", type: "text", options: [], required: false },
];

// Gym & fitness (27)

export const FITNESS_RULES: BookingRules = { ...BOOKING_RULES, cancelBeforeMinutes: 120, minMinutesAhead: 0, maxDaysAhead: 14 };

export const FITNESS_HOURS: TimeRange[][] = [day("08:00", "14:00"), day("07:00", "21:00"), day("07:00", "21:00"), day("07:00", "21:00"), day("07:00", "21:00"), day("07:00", "21:00"), day("08:00", "14:00")];

export const FITNESS_CATEGORIES = ["Classes", "Personal training"];

/** The classes, and personal training booked as an appointment. */
export const FITNESS_SERVICES: DemoService[] = [
  { name: "Yoga flow", category: "Classes", minutes: 60, priceCents: 0, picture: "class-yoga", color: "#2E7D5B", description: "A steady flow for every level, with time to breathe and stretch at the end." },
  { name: "Spin", category: "Classes", minutes: 45, priceCents: 0, picture: "class-spin", color: "#B5471B", description: "Music, hills and sprints on the bike. Bring water and a towel." },
  { name: "HIIT", category: "Classes", minutes: 30, priceCents: 0, picture: "class-hiit", color: "#C98A16", description: "Short bursts of work and rest, with kettlebells and your own body weight." },
  { name: "Mat pilates", category: "Classes", minutes: 50, priceCents: 0, picture: "class-pilates", color: "#5B4A9E", description: "Core strength, balance and posture on the mat." },
  { name: "Personal training", category: "Personal training", minutes: 60, priceCents: 1200_00, picture: "class-pt", color: "#2B3A4A", description: "An hour with a coach on what you'd like to work on. Paid at the studio." },
];

export const FITNESS_COACHES: DemoStaff[] = [
  { name: "Selin Aydın", title: "Yoga and pilates coach", picture: "coach-selin", services: ["Yoga flow", "Mat pilates", "Personal training"] },
  { name: "Can Yılmaz", title: "Spin and HIIT coach", picture: "coach-can", services: ["Spin", "HIIT", "Personal training"] },
  { name: "Mira Haddad", title: "Strength coach", picture: "coach-mira", services: ["HIIT", "Mat pilates"] },
];

/** A week of classes: [class, coach, weekday (0 Sunday), start, spots]. */
export const FITNESS_TIMETABLE: [string, string, number, string, number][] = [
  ["Yoga flow", "Selin Aydın", 1, "07:30", 14],
  ["Spin", "Can Yılmaz", 1, "18:30", 12],
  ["HIIT", "Mira Haddad", 2, "07:00", 10],
  ["Mat pilates", "Selin Aydın", 2, "19:00", 12],
  ["Yoga flow", "Selin Aydın", 3, "07:30", 14],
  ["Spin", "Can Yılmaz", 3, "18:30", 12],
  ["HIIT", "Can Yılmaz", 4, "18:00", 10],
  ["Mat pilates", "Mira Haddad", 4, "19:00", 12],
  ["Spin", "Can Yılmaz", 5, "07:00", 12],
  ["Yoga flow", "Selin Aydın", 5, "18:30", 14],
  ["HIIT", "Mira Haddad", 6, "10:00", 10],
  ["Yoga flow", "Selin Aydın", 0, "10:00", 14],
];

export const FITNESS_PLANS: { name: string; priceCents: number; period: "month" | "pack"; credits: number | null; description: string }[] = [
  { name: "Monthly unlimited", priceCents: 1800_00, period: "month", credits: null, description: "Every class, every day, for a month." },
  { name: "10-class pack", priceCents: 1500_00, period: "pack", credits: 10, description: "Ten classes, no end date. Share your week as you like." },
];

// Real estate

export const LISTING_SETTINGS: Omit<ListingSettings, "contactName"> = {
  currency: "EGP",
  areaUnit: "m2",
  contactPhone: null,
  contactWhatsapp: null,
  contactEmail: null,
  messages: true,
};

export const DEMO_LISTINGS: DemoListing[] = [
  {
    reference: "NH-1001",
    title: "Bright 3-bedroom apartment with Nile view",
    purpose: "sale",
    type: "apartment",
    priceCents: 14_500_000_00,
    pricePeriod: null,
    negotiable: true,
    city: "Cairo",
    district: "Zamalek",
    latitude: 30.0626,
    longitude: 31.2197,
    area: 185,
    bedrooms: 3,
    bathrooms: 2,
    floor: 7,
    yearBuilt: 2012,
    furnished: false,
    features: ["Nile view", "Elevator", "Balcony", "Doorman", "Parking"],
    pictures: ["home-zamalek", "room-living", "room-kitchen"],
    featured: true,
    description: "A bright corner apartment on the seventh floor with a wide view of the Nile.\n\nThree bedrooms, two bathrooms, a large living room opening onto the balcony and a separate kitchen. Covered parking and a doorman around the clock.",
  },
  {
    reference: "NH-1002",
    title: "Family villa with garden in Maadi",
    purpose: "sale",
    type: "villa",
    priceCents: 32_000_000_00,
    pricePeriod: null,
    negotiable: false,
    city: "Cairo",
    district: "Maadi",
    latitude: 29.9602,
    longitude: 31.2569,
    area: 360,
    bedrooms: 5,
    bathrooms: 4,
    floor: null,
    yearBuilt: 2005,
    furnished: false,
    features: ["Garden", "Private parking", "Maid's room", "Storage", "Quiet street"],
    pictures: ["home-maadi", "room-bedroom", "room-living"],
    featured: true,
    description: "A two-storey villa on a quiet, green street, a short walk from Road 9.\n\nFive bedrooms, a family room, a garden with mature trees and parking for two cars.",
  },
  {
    reference: "NH-1003",
    title: "Modern 2-bedroom apartment for rent in New Cairo",
    purpose: "rent",
    type: "apartment",
    priceCents: 32_000_00,
    pricePeriod: "month",
    negotiable: false,
    city: "Cairo",
    district: "New Cairo",
    latitude: 30.0074,
    longitude: 31.4913,
    area: 120,
    bedrooms: 2,
    bathrooms: 2,
    floor: 3,
    yearBuilt: 2021,
    furnished: true,
    features: ["Furnished", "Air conditioning", "Gym", "Pool", "Security"],
    pictures: ["home-newcairo", "room-living", "room-bedroom"],
    featured: false,
    description: "A furnished apartment in a gated compound with a pool, a gym and security.\n\nTwo bedrooms, an open kitchen and a balcony over the garden. Available from next month.",
  },
  {
    reference: "NH-1004",
    title: "Studio near the university, Sheikh Zayed",
    purpose: "rent",
    type: "studio",
    priceCents: 14_500_00,
    pricePeriod: "month",
    negotiable: true,
    city: "Giza",
    district: "Sheikh Zayed",
    latitude: 30.0392,
    longitude: 30.9874,
    area: 55,
    bedrooms: 1,
    bathrooms: 1,
    floor: 2,
    yearBuilt: 2019,
    furnished: true,
    features: ["Furnished", "Elevator", "Internet"],
    pictures: ["home-zayed", "room-bedroom"],
    featured: false,
    description: "A compact, furnished studio close to the university and the shops. Ideal for a student or a young professional.",
  },
  {
    reference: "NH-1005",
    title: "Penthouse with roof terrace in Heliopolis",
    purpose: "sale",
    type: "penthouse",
    priceCents: 21_750_000_00,
    pricePeriod: null,
    negotiable: true,
    city: "Cairo",
    district: "Heliopolis",
    latitude: 30.0911,
    longitude: 31.3225,
    area: 240,
    bedrooms: 4,
    bathrooms: 3,
    floor: 9,
    yearBuilt: 2016,
    furnished: false,
    features: ["Roof terrace", "Elevator", "City view", "Parking", "Storage"],
    pictures: ["home-heliopolis", "room-living", "room-kitchen"],
    featured: true,
    description: "The top floor of a well-kept building, with a private roof terrace looking over Heliopolis.\n\nFour bedrooms, a double living room and a kitchen with room for a table.",
  },
  {
    reference: "NH-1006",
    title: "Classic apartment in Garden City",
    purpose: "sale",
    type: "apartment",
    priceCents: 11_900_000_00,
    pricePeriod: null,
    negotiable: true,
    city: "Cairo",
    district: "Garden City",
    latitude: 30.0367,
    longitude: 31.2311,
    area: 210,
    bedrooms: 3,
    bathrooms: 2,
    floor: 4,
    yearBuilt: 1952,
    furnished: false,
    features: ["High ceilings", "Balcony", "Elevator", "Doorman"],
    pictures: ["home-garden-city", "room-living"],
    featured: false,
    description: "High ceilings, tall windows and wooden floors in a classic building on a tree-lined street. Needs some updating; priced to match.",
  },
  {
    reference: "NH-1007",
    title: "Office floor for rent in Zamalek",
    purpose: "rent",
    type: "office",
    priceCents: 780_000_00,
    pricePeriod: "year",
    negotiable: true,
    city: "Cairo",
    district: "Zamalek",
    latitude: 30.0596,
    longitude: 31.2234,
    area: 160,
    bedrooms: null,
    bathrooms: 2,
    floor: 2,
    yearBuilt: 2008,
    furnished: false,
    features: ["Elevator", "Air conditioning", "Meeting room", "Parking"],
    pictures: ["home-zamalek", "room-kitchen"],
    featured: false,
    description: "An open-plan office floor with a meeting room and a kitchenette, in a quiet street close to the main roads.",
  },
];


// 23 News & blog

export interface DemoArticle {
  /** Unique in the demo: articles are matched by title when the demo is refreshed. */
  title: string;
  excerpt: string;
  author: string;
  category: string;
  picture: PictureName;
  featured: boolean;
  /** How long before the demo was set up it was published. */
  hoursAgo: number;
  /** Simple HTML, as editors write it on the Articles page. */
  body: string;
}

export const ARTICLE_CATEGORIES = ["City", "Business", "Culture", "Sport", "Food"];

export const DEMO_ARTICLES: DemoArticle[] = [
  {
    title: "Night ferries return to the harbour from Monday",
    excerpt: "Boats will run every 40 minutes until 1:00 on weekdays and until 2:30 at weekends, the city's ferry company said.",
    author: "Ayla Demir",
    category: "City",
    picture: "article-harbour",
    featured: true,
    hoursAgo: 2,
    body: "<p>Late ferries across the harbour return on Monday after a two-year break, the city's ferry company announced on Tuesday.</p><p>Boats will leave every 40 minutes until 1:00 on weekdays and until 2:30 on Friday and Saturday nights. Fares stay the same as during the day.</p><h3>Why now</h3><p>Two new boats joined the fleet this summer, which frees the crews needed for the night timetable. The company says it will review the service after three months.</p><blockquote>People asked for this every week. Now we have the boats to do it properly.</blockquote><p>The full timetable is on the company's website and at every pier.</p>",
  },
  {
    title: "Old market hall reopens with forty stalls",
    excerpt: "After eighteen months of repairs, the covered market is back with fruit, fish, spices and a row of small kitchens.",
    author: "Kerem Aydın",
    category: "Food",
    picture: "article-market",
    featured: true,
    hoursAgo: 6,
    body: "<p>The covered market hall on the old square opened its doors again on Saturday, after eighteen months of repairs to its roof and floors.</p><p>Forty stalls sell fruit, vegetables, fish, cheese and spices, and a new row of six small kitchens serves breakfast and lunch.</p><ul><li>Open Tuesday to Sunday, 8:00 to 19:00</li><li>Kitchens open until 21:00 on Fridays</li><li>Bicycle parking at both entrances</li></ul><p>Most of the traders are the families who ran the stalls before the hall closed.</p>",
  },
  {
    title: "Harbour United sign a new coach before the derby",
    excerpt: "The club named its former captain as head coach on a two-year contract, five days before the season's first derby.",
    author: "Murat Şen",
    category: "Sport",
    picture: "article-stadium",
    featured: true,
    hoursAgo: 9,
    body: "<p>Harbour United have appointed their former captain as head coach on a two-year contract, the club said on Wednesday.</p><p>He takes charge of his first training session on Thursday, five days before the derby at home.</p><p>“I know this club and these supporters. We'll work hard and we'll be ready on Tuesday,” he told reporters.</p>",
  },
  {
    title: "Tram line 3 extends to the university next spring",
    excerpt: "Four new stops will link the seafront to the campus. Work on the tracks starts in November.",
    author: "Ayla Demir",
    category: "City",
    picture: "article-tram",
    featured: false,
    hoursAgo: 20,
    body: "<p>Tram line 3 will run to the university campus from next spring, with four new stops between the seafront and the main gate.</p><p>Work on the tracks starts in November. Buses will replace trams on the last two stops of the line at weekends while the work goes on.</p><h3>The new stops</h3><ol><li>Lighthouse Street</li><li>Fishermen's Square</li><li>Science Park</li><li>University</li></ol>",
  },
  {
    title: "Small shops hire more people this autumn",
    excerpt: "A survey of 300 local businesses finds most plan to hire before the end of the year, mainly in food and repairs.",
    author: "Selin Kaya",
    category: "Business",
    picture: "article-bridge",
    featured: false,
    hoursAgo: 28,
    body: "<p>Six in ten small businesses in the city plan to hire at least one person before the end of the year, a survey by the chamber of commerce found.</p><p>Cafés, bakeries and repair shops were the most likely to be hiring. Rents and energy prices remain owners' biggest worries.</p><p>The chamber will hold a free job fair at the old customs building on the first Saturday of November.</p>",
  },
  {
    title: "Five books to read on the ferry this month",
    excerpt: "Short novels, a book of essays about the sea and a cookbook you'll want to read cover to cover.",
    author: "Deniz Arslan",
    category: "Culture",
    picture: "article-books",
    featured: false,
    hoursAgo: 40,
    body: "<p>The crossing takes twenty minutes: long enough for a chapter, short enough to want to come back to it. Here are this month's picks from our editors.</p><ul><li><strong>A summer novel</strong> set on three islands, told by the people who stay when the visitors leave</li><li><strong>Essays about the sea</strong>, one for every crossing</li><li><strong>A cookbook</strong> from the market's oldest fish stall</li><li><strong>A short mystery</strong> that starts on the last ferry of the night</li><li><strong>Poems</strong> about the city's old streets</li></ul>",
  },
  {
    title: "Jazz on the pier every Thursday in October",
    excerpt: "Free evening concerts by local bands, from 19:30 on the old pier. Bring a jacket.",
    author: "Deniz Arslan",
    category: "Culture",
    picture: "article-harbour",
    featured: false,
    hoursAgo: 55,
    body: "<p>Local jazz bands play free concerts on the old pier every Thursday evening in October, starting at 19:30.</p><p>There are a few benches, but most people bring a blanket. The café at the end of the pier stays open until the last song.</p>",
  },
  {
    title: "Harbour United win at home with a late goal",
    excerpt: "A header in the 89th minute gave the home side their third win in a row.",
    author: "Murat Şen",
    category: "Sport",
    picture: "article-stadium",
    featured: false,
    hoursAgo: 72,
    body: "<p>Harbour United beat their visitors 2–1 on Sunday with a header in the 89th minute, their third win in a row.</p><p>The visitors had equalised just after half time. The home side's young striker scored the winner from a corner.</p>",
  },
];

// 28 Events & tickets

export interface DemoTicketType {
  name: string;
  priceCents: number;
  capacity: number | null;
  maxPerOrder: number;
}

export interface DemoEvent {
  /** Unique in the demo: events are matched by title when the demo is refreshed. */
  title: string;
  category: string;
  picture: PictureName;
  /** How many days after the refresh it starts, and at what local time (Europe/Istanbul). */
  daysAhead: number;
  start: string;
  minutes: number;
  /** Null for an online-only event. */
  venue: { name: string; address: string; latitude: number; longitude: number } | null;
  onlineUrl: string | null;
  capacity: number | null;
  description: string;
  ticketTypes: DemoTicketType[];
}

export const EVENT_SETTINGS = { currency: "TRY" as CatalogCurrency, timeZone: "Europe/Istanbul", showMap: true, allowCancelHours: 24 };

const CENTRE = { name: "Kuzey Culture Centre, Main Hall", address: "Moda Cd. 120, Kadıköy, İstanbul", latitude: 40.9837, longitude: 29.0262 };
const STUDIO = { name: "Kuzey Culture Centre, Studio 2", address: "Moda Cd. 120, Kadıköy, İstanbul", latitude: 40.9837, longitude: 29.0262 };

export const DEMO_EVENTS: DemoEvent[] = [
  {
    title: "Autumn Jazz Night",
    category: "Concerts",
    picture: "event-jazz",
    daysAhead: 6,
    start: "20:30",
    minutes: 120,
    venue: CENTRE,
    onlineUrl: null,
    capacity: 180,
    description:
      "<p>A quartet from the city's jazz scene plays standards and their own tunes in the Main Hall, with a short break halfway.</p><ul><li>Doors open at 20:00</li><li>The café is open before the concert and in the break</li><li>Seats are not numbered, except in the front rows</li></ul>",
    ticketTypes: [
      { name: "Standard", priceCents: 35000, capacity: 150, maxPerOrder: 6 },
      { name: "Front rows", priceCents: 55000, capacity: 30, maxPerOrder: 4 },
    ],
  },
  {
    // 38 Its day changes with the demo's dates: no weekday in the name.
    title: "Film Club: harbour classics",
    category: "Film",
    picture: "event-film",
    daysAhead: 3,
    start: "15:00",
    minutes: 150,
    venue: STUDIO,
    onlineUrl: null,
    capacity: 60,
    description:
      "<p>An old black-and-white film set on the waterfront, with a short talk before it and tea after. Free for everyone; take a ticket so we keep you a seat.</p>",
    ticketTypes: [{ name: "Free seat", priceCents: 0, capacity: null, maxPerOrder: 4 }],
  },
  {
    title: "Ceramics for beginners",
    category: "Workshops",
    picture: "event-ceramics",
    daysAhead: 10,
    start: "11:00",
    minutes: 180,
    venue: STUDIO,
    onlineUrl: null,
    capacity: 12,
    description:
      "<p>Make your first bowl on the wheel with a potter from the neighbourhood. Clay, tools and an apron are included; we fire your bowl and you collect it a week later.</p><p>Wear clothes that can get a little dusty.</p>",
    ticketTypes: [{ name: "Workshop place", priceCents: 45000, capacity: null, maxPerOrder: 2 }],
  },
  {
    title: "Online talk: writing about your city",
    category: "Talks",
    picture: "event-talk",
    daysAhead: 8,
    start: "19:00",
    minutes: 60,
    venue: null,
    onlineUrl: "https://meet.example.com/kuzey-writing-talk",
    capacity: null,
    description:
      "<p>Two local writers talk about turning streets, ferries and neighbours into stories, and answer your questions. The link to join is on your ticket.</p>",
    ticketTypes: [{ name: "Free online seat", priceCents: 0, capacity: null, maxPerOrder: 1 }],
  },
  {
    title: "Online masterclass: the city at night",
    category: "Talks",
    picture: "event-photo",
    daysAhead: 14,
    start: "20:00",
    minutes: 90,
    venue: null,
    onlineUrl: "https://meet.example.com/kuzey-night-photography",
    capacity: 100,
    description:
      "<p>A photographer shows how she takes pictures of the city after dark with a phone or a small camera, then looks at pictures people send in.</p>",
    ticketTypes: [{ name: "Online place", priceCents: 15000, capacity: null, maxPerOrder: 1 }],
  },
];

// 29 Charity & donations

export const DONATION_CURRENCY: CatalogCurrency = "TRY";

export interface DemoCampaign {
  /** Unique in the demo: campaigns are matched by title when the demo is refreshed. */
  title: string;
  summary: string;
  pictures: PictureName[];
  goalCents: number;
  /** What the demo shows as already given (set by the demo; visitors' demo donations never change it). */
  raisedCents: number;
  donorCount: number;
  presetCents: number[];
  minCents: number;
  /** Days from the demo's setup until it ends. */
  endsInDays: number;
  featured: boolean;
  /** Simple HTML, as charities write it on the Campaigns page. */
  story: string;
}

export const DEMO_CAMPAIGNS: DemoCampaign[] = [
  {
    title: "Winter food parcels",
    summary: "A parcel of rice, lentils, oil, flour and tea feeds a family of four for two weeks. Help us pack 1,000 before the cold comes.",
    pictures: ["campaign-parcels", "campaign-volunteers"],
    goalCents: 250_000_00,
    raisedCents: 168_450_00,
    donorCount: 412,
    presetCents: [150_00, 300_00, 600_00, 1200_00],
    minCents: 50_00,
    endsInDays: 40,
    featured: true,
    story:
      "<p>Every winter, more families in our city come to our centres than in the rest of the year together. Heating bills go up, seasonal work stops, and the first thing families cut is food.</p><h3>What a parcel holds</h3><ul><li>5 kg of rice and 3 kg of lentils</li><li>2 litres of sunflower oil and 5 kg of flour</li><li>Tea, sugar, pasta and tomato paste</li></ul><p>A parcel costs us ₺600 and feeds a family of four for about two weeks. Our volunteers pack them every Saturday and give them out at our three centres.</p><blockquote>Last winter we gave out 820 parcels. This year we want to reach 1,000 families.</blockquote>",
  },
  {
    title: "School lunches for 200 children",
    summary: "A hot lunch every school day for children whose families can't pack one. ₺75 feeds a child for a day.",
    pictures: ["campaign-lunch"],
    goalCents: 120_000_00,
    raisedCents: 37_800_00,
    donorCount: 96,
    presetCents: [75_00, 375_00, 1500_00],
    minCents: 25_00,
    endsInDays: 75,
    featured: false,
    story:
      "<p>Teachers at two primary schools near our Karşıyaka centre told us the same thing: some children come to school without breakfast and have nothing for lunch.</p><p>With the schools' kitchens, we serve a hot lunch every school day to 200 children: soup, a main dish with bread and fruit. A day's lunch costs ₺75; a week costs ₺375.</p><p>Your donation keeps the kitchens cooking until the end of the school year.</p>",
  },
];

// Yallapp Studio's demos (/demo/studio): made-up companies in Cairo. Every
// price is the demo company's own, as a real company would set it.

/** Sahm Express: prices by distance, live tracking, its couriers in the same app. */
export const DELIVERY_DEMO_SETTINGS = {
  currency: "EGP" as CatalogCurrency,
  pricing: "distance" as const,
  fixedCents: 0,
  baseCents: 30_00,
  perKmCents: 6_00,
  minCents: 40_00,
  maxKm: 60,
};

export const DEMO_DELIVERY_SERVICES: { name: string; description: string; eta: string; extraCents: number; picture: PictureName }[] = [
  { name: "Same day", description: "Picked up within the hour, delivered before 10 pm.", eta: "2 to 4 hours", extraCents: 0, picture: "service-sameday" },
  { name: "Express", description: "Straight from the pickup to the drop-off, no other stops.", eta: "Within the hour", extraCents: 45_00, picture: "service-express" },
  { name: "Documents", description: "Papers and envelopes, signed for at the door.", eta: "Within 4 hours", extraCents: 15_00, picture: "service-documents" },
];

/** Sofra Eats: one delivery price, three restaurants open all day. */
export const FOOD_DEMO_SETTINGS = {
  currency: "EGP" as CatalogCurrency,
  pricing: "fixed" as const,
  fixedCents: 25_00,
};

export const FOOD_CUISINES = [
  { id: "egyptian", name: "Egyptian" },
  { id: "grill", name: "Grill" },
  { id: "pizza", name: "Pizza" },
  { id: "desserts", name: "Desserts" },
];

export interface DemoDish {
  name: string;
  description: string;
  priceCents: number;
  /** 128 One of the demos' real photos (lib/demo/zad-photos.ts), else its drawing. */
  picture: PictureName | ZadPhoto;
  popular?: boolean;
  /** A group of choices: name, min, max, then each choice with its extra. */
  choices?: { name: string; min: number; max: number; options: [string, number][] };
}

export interface DemoRestaurant {
  name: string;
  description: string;
  cuisines: string[];
  address: string;
  prepMinutes: number;
  minOrderCents: number;
  logo: PictureName | ZadPhoto;
  /** 128 Its cover photo, as the app's lists and its page show it. */
  cover?: ZadPhoto;
  /** 128 What its customers gave it so far (the demo's; an app's samples start with none). */
  rating?: { average: number; count: number };
  sections: { name: string; dishes: DemoDish[] }[];
}

export const DEMO_RESTAURANTS: DemoRestaurant[] = [
  // 128 Sofra Eats's kitchens in their real photos (public/demo-photos, credited in its CREDITS.json); the grill and the pizza first, as its approved home shows them.
  {
    name: "Sahara Grill",
    description: "Kofta, shish tawook and mixed grills over charcoal, with tahini and salads.",
    cuisines: ["grill"],
    address: "52 Mosaddak Street, Dokki",
    prepMinutes: 25,
    minOrderCents: 100_00,
    logo: "mixed-grill",
    cover: "cover-grill",
    rating: { average: 4.6, count: 1240 },
    sections: [
      {
        name: "Grills",
        dishes: [
          { name: "Mixed grill", description: "Kofta, shish tawook and lamb chops, with rice and salads.", priceCents: 240_00, picture: "mixed-grill", popular: true, choices: { name: "Sides", min: 0, max: 2, options: [["Extra tahini", 10_00], ["Grilled vegetables", 25_00], ["Fries", 20_00]] } },
          { name: "Kofta", description: "Half a kilo of charcoal kofta with grilled tomatoes and onions.", priceCents: 190_00, picture: "kofta", popular: true, choices: { name: "Weight", min: 1, max: 1, options: [["Half a kilo", 0], ["A kilo", 170_00]] } },
          { name: "Shish tawook", description: "Marinated chicken skewers with garlic sauce.", priceCents: 150_00, picture: "shish-tawook" },
        ],
      },
      {
        name: "Sides",
        dishes: [
          { name: "Baba ghanoush", description: "Smoked aubergine with olive oil.", priceCents: 35_00, picture: "baba-ghanoush" },
          { name: "Tahini", description: "With lemon and cumin.", priceCents: 25_00, picture: "tahini" },
        ],
      },
    ],
  },
  {
    name: "Forno Zamalek",
    description: "Stone-baked pizza, pasta and a warm brownie to finish.",
    cuisines: ["pizza", "desserts"],
    address: "9 Brazil Street, Zamalek",
    prepMinutes: 20,
    minOrderCents: 80_00,
    logo: "margherita",
    cover: "cover-pizza",
    rating: { average: 4.8, count: 860 },
    sections: [
      {
        name: "Pizza",
        dishes: [
          { name: "Margherita", description: "Tomato, mozzarella and basil.", priceCents: 140_00, picture: "margherita", popular: true, choices: { name: "Size", min: 1, max: 1, options: [["Medium", 0], ["Large", 40_00]] } },
          { name: "Pepperoni", description: "Beef pepperoni and mozzarella.", priceCents: 170_00, picture: "pepperoni-pizza" },
          { name: "Garden vegetables", description: "Peppers, olives, mushrooms and onions.", priceCents: 155_00, picture: "vegetable-pizza" },
        ],
      },
      { name: "Pasta", dishes: [{ name: "Penne arrabbiata", description: "Spicy tomato sauce and parmesan.", priceCents: 110_00, picture: "penne-arrabbiata" }] },
      { name: "Desserts", dishes: [{ name: "Chocolate brownie", description: "Warm, with a scoop of vanilla.", priceCents: 60_00, picture: "chocolate-brownie" }] },
    ],
  },
  {
    name: "Bayt El Koshary",
    description: "Koshary, liver sandwiches and lentil soup, the way they are made at home.",
    cuisines: ["egyptian", "desserts"],
    address: "14 Sherif Street, Downtown Cairo",
    prepMinutes: 15,
    minOrderCents: 50_00,
    logo: "baladi-bread",
    cover: "alexandrian-liver",
    rating: { average: 4.7, count: 2310 },
    sections: [
      {
        name: "Mains",
        dishes: [
          { name: "Koshary", description: "Rice, lentils, pasta, chickpeas, crispy onions and spicy tomato sauce.", priceCents: 55_00, picture: "dish-soup", popular: true, choices: { name: "Size", min: 1, max: 1, options: [["Regular", 0], ["Large", 20_00]] } },
          { name: "Liver sandwich", description: "Alexandrian liver with chili and garlic, in a baladi bread.", priceCents: 35_00, picture: "alexandrian-liver" },
          { name: "Lentil soup", description: "With lemon and crispy bread.", priceCents: 30_00, picture: "yellow-lentils" },
        ],
      },
      { name: "Drinks", dishes: [{ name: "Laban rayeb", description: "Cold and tangy, as it is in the countryside.", priceCents: 25_00, picture: "laban-rayeb" }] },
    ],
  },
];

/** 110.5 Lamha Taxi: three vehicle types with their fares, the rider's code to start; 124.7 the cars in the designs' drawings (none of a six-seat car, so XL has none). */
export const TAXI_DEMO_TYPES: typeof RIDES_DEMO_TYPES = [
  { name: "Taxi", description: "Everyday taxis with four seats", icon: "local_taxi", seats: 4, baseCents: 15_00, perKmCents: 7_50, perMinuteCents: 1_00, minCents: 35_00, waitPerMinuteCents: 1_00, picture: "car-yellow" },
  { name: "Comfort", description: "Newer cars with more room", icon: "directions_car", seats: 4, baseCents: 22_00, perKmCents: 10_00, perMinuteCents: 1_50, minCents: 55_00, waitPerMinuteCents: 1_50, picture: "car-dark" },
  { name: "XL", description: "Six seats for the family and the luggage", icon: "airport_shuttle", seats: 6, baseCents: 32_00, perKmCents: 13_00, perMinuteCents: 2_00, minCents: 85_00, waitPerMinuteCents: 2_00 },
];

export interface DemoTaxiDriver {
  name: string;
  /** Fictional 555-01XX numbers: nobody's, and demo apps only sign in with the demo number. */
  phone: string;
  type: string;
  carModel: string;
  carColor: string;
  plate: string;
  rating: number;
  rides: number;
}

/**
 * Lamha Taxi's drivers. The demo moves them on the map around wherever the
 * rider is (lib/demo/taxi.ts); they are never offered a ride: the demo
 * account's rides go to its own test driver.
 */
export const TAXI_DEMO_DRIVERS: DemoTaxiDriver[] = [
  { name: "Hany Saeed", phone: "+12025550131", type: "Taxi", carModel: "Compact sedan", carColor: "White", plate: "TX 4821", rating: 4.9, rides: 212 },
  { name: "Mahmoud Fathy", phone: "+12025550132", type: "Taxi", carModel: "Compact sedan", carColor: "Silver", plate: "TX 3175", rating: 4.8, rides: 164 },
  { name: "Sherif Nabil", phone: "+12025550133", type: "Comfort", carModel: "Family sedan", carColor: "Black", plate: "TX 9032", rating: 4.9, rides: 301 },
  { name: "Ahmed Ramadan", phone: "+12025550134", type: "Taxi", carModel: "Hatchback", carColor: "Yellow", plate: "TX 5568", rating: 4.7, rides: 98 },
  { name: "Waleed Hassan", phone: "+12025550135", type: "XL", carModel: "Seven-seat van", carColor: "Grey", plate: "TX 7740", rating: 4.8, rides: 143 },
  { name: "Karim Lotfy", phone: "+12025550136", type: "Comfort", carModel: "Family sedan", carColor: "Blue", plate: "TX 2219", rating: 5, rides: 57 },
  { name: "Mostafa Adel", phone: "+12025550137", type: "Taxi", carModel: "Compact sedan", carColor: "White", plate: "TX 6604", rating: 4.8, rides: 189 },
  { name: "Tamer Galal", phone: "+12025550138", type: "XL", carModel: "Seven-seat van", carColor: "White", plate: "TX 8351", rating: 4.9, rides: 76 },
];

/**
 * 112.1 Masar Rides' drivers with their cars: drawn around the rider on the
 * map like Lamha Taxi's (lib/demo/taxi.ts), never offered a ride.
 */
export const RIDES_DEMO_DRIVERS: DemoTaxiDriver[] = [
  { name: "Youssef Kamal", phone: "+12025550151", type: "Economy", carModel: "Compact sedan", carColor: "Silver", plate: "MS 2147", rating: 4.9, rides: 233 },
  { name: "Omar Tarek", phone: "+12025550152", type: "Economy", carModel: "Hatchback", carColor: "White", plate: "MS 8820", rating: 4.8, rides: 151 },
  { name: "Hossam Ali", phone: "+12025550153", type: "Comfort", carModel: "Family sedan", carColor: "Black", plate: "MS 3391", rating: 4.9, rides: 278 },
  { name: "Mina Samir", phone: "+12025550154", type: "Economy", carModel: "Compact sedan", carColor: "Blue", plate: "MS 6012", rating: 4.7, rides: 89 },
  { name: "Ali Mansour", phone: "+12025550155", type: "Van", carModel: "Seven-seat van", carColor: "Grey", plate: "MS 7405", rating: 4.8, rides: 132 },
  { name: "Ramy Fouad", phone: "+12025550156", type: "Comfort", carModel: "Family sedan", carColor: "White", plate: "MS 1958", rating: 5, rides: 64 },
  { name: "Sameh Wagdy", phone: "+12025550157", type: "Economy", carModel: "Compact sedan", carColor: "Red", plate: "MS 4476", rating: 4.8, rides: 177 },
  { name: "Adel Fekry", phone: "+12025550158", type: "Van", carModel: "Seven-seat van", carColor: "White", plate: "MS 9033", rating: 4.9, rides: 81 },
];

/** Masar Rides: upfront fares, three vehicle types, the rider's code to start; 124.7 the cars in the designs' drawings (none of a van, so the Van has none). */
export const RIDES_DEMO_TYPES: { name: string; description: string; icon: string; seats: number; baseCents: number; perKmCents: number; perMinuteCents: number; minCents: number; waitPerMinuteCents: number; picture?: DesignDrawing }[] = [
  { name: "Economy", description: "Everyday cars", icon: "directions_car", seats: 4, baseCents: 15_00, perKmCents: 7_00, perMinuteCents: 1_00, minCents: 35_00, waitPerMinuteCents: 1_00, picture: "car-teal" },
  { name: "Comfort", description: "Newer cars with more room", icon: "local_taxi", seats: 4, baseCents: 20_00, perKmCents: 9_50, perMinuteCents: 1_50, minCents: 50_00, waitPerMinuteCents: 1_50, picture: "car-dark" },
  { name: "Van", description: "For the family and the luggage", icon: "airport_shuttle", seats: 7, baseCents: 30_00, perKmCents: 12_00, perMinuteCents: 2_00, minCents: 80_00, waitPerMinuteCents: 2_00 },
];
