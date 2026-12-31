import type { IconName } from "@/components/icon-names";
import type { Lang } from "@/i18n/config";
import { demoSlugOfKind, kindById, PUBLIC_KINDS, publicKindName } from "./app/kinds";
import { LEGAL_COMPANY } from "./company";
import { ALL_STORES_TEXT, MORE_ANDROID_STORES_TEXT, PUBLISHED_STORES_TEXT } from "./stores";
import { STUDIO_ONLY_KINDS } from "./studio/section";

/** "a, b and c" (or "a, b or c"). */
export function listText(items: string[], last = "and"): string {
  return items.length > 1 ? `${items.slice(0, -1).join(", ")} ${last} ${items[items.length - 1]}` : (items[0] ?? "");
}

const NUMBER_WORDS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen"];

/** 32 "ten" for 10, so counts in sentences follow the registries; digits from 16 up. */
export function numberWord(n: number): string {
  return NUMBER_WORDS[n] ?? String(n);
}

/** 32 "20+" for 23: a count that stays true as more are added. */
export function countAtLeast(n: number): string {
  return n >= 10 ? `${Math.floor(n / 10) * 10}+` : String(n);
}

/**
 * Content of the public marketing pages: home, solutions, features,
 * integrations, how it works and the FAQ. Page titles and introductions are
 * edited in the admin (lib/content/site.ts); the lists here are the pages'
 * fixed parts. Only claim what the apps and the dashboard really do.
 */

/** Screenshots of the app in public/screens (1080 × 2340 PNG, plain screens). */
export const APP_SCREENS = [
  "academy-home",
  "academy-course",
  "academy-lesson",
  "academy-home-ar",
  "academy-home-dark",
  "store-home",
  "store-product",
  "store-cart",
  "store-home-bold",
  "store-home-minimal",
  "restaurant-menu",
  "restaurant-dish",
  "restaurant-order",
  "bookings-services",
  "bookings-slots",
  "clinic-doctor",
  "clinic-intake",
  "fitness-timetable",
  "fitness-membership",
  "realestate-search",
  "realestate-listing",
  "realestate-search-ar",
  "news-home",
  "news-article",
  "events-list",
  "events-ticket",
  "charity-home",
  "charity-campaign",
  // 103R Yallapp Studio: a home page designed in the editor, light and dark; 104 a delivery company's app.
  "studio-cafe-home",
  "studio-cafe-home-dark",
  "delivery-send",
  "delivery-shipment",
  "delivery-courier",
  // Yallapp Studio's demos: food delivery and rides.
  "food-restaurants",
  "food-menu",
  "food-order",
  "rides-where",
  "rides-ride",
  "rides-driver",
  // 110.5 And a live taxi app, a school and an academy with many teachers.
  "taxi-map",
  "taxi-ride",
  "taxi-driver",
  "school-today",
  "school-homework",
  "school-classroom",
  "teachers-list",
  "teachers-teacher",
  "teachers-desk",
  // The Studio story pages: Nakhla School's parent, bus, fees, payslip and library; Zad's home, a restaurant, the supermarket and an order on its way.
  "school-parent",
  "school-bus",
  "school-fees",
  "school-payslip",
  "school-library",
  "zad-home",
  "zad-grill",
  "zad-market",
  "zad-tracking",
  // The rides story: on board, and the driver's week (Lamha Taxi); the delivery story as Sahm Express.
  "taxi-on-ride",
  "taxi-earnings",
  "sahm-send",
  "sahm-shipment",
  "sahm-courier",
  // 123 The premium academy (Ufuq Academy, its demo on /demo/studio).
  "premium-home",
  "premium-explore",
  "premium-course",
  "premium-lesson",
  "premium-mine",
  "premium-account",
  "premium-cart",
  // 124.7 The other Studio demos as their apps are: each demo's Studio home and two of its screens (/demo/studio).
  "sahm-home",
  "sahm-tracking",
  "sahm-job",
  "sofra-home",
  "sofra-menu",
  "sofra-order",
  "masar-home",
  "masar-where",
  "masar-driver",
  "lamha-home",
  "lamha-ride",
  "lamha-driver",
  "nakhla-home",
  "nakhla-parent",
  "nakhla-classroom",
  "rawaq-home",
  "rawaq-teacher",
  "rawaq-desk",
  // 126 Safra, the travel demo.
  "safra-explore",
  "safra-hotel",
  "safra-trip",
  // 130 The Studio demos' second Signature looks (public/screens/<demo's address>-sig-b-home.png).
  "food-delivery-sig-b-home",
  "multi-vendor-sig-b-home",
  "delivery-sig-b-home",
  "rides-sig-b-home",
  "taxi-sig-b-home",
  "premium-academy-sig-b-home",
  "teachers-sig-b-home",
  "school-sig-b-home",
  "travel-sig-b-home",
  // 130.49 Each Studio demo's looks A and B by night (public/screens/<demo's address>-sig-<a|b>-home-dark.png), for /demo/studio, the Studio pages and Black Friday's shelf.
  "food-delivery-sig-a-home-dark",
  "food-delivery-sig-b-home-dark",
  "multi-vendor-sig-a-home-dark",
  "multi-vendor-sig-b-home-dark",
  "delivery-sig-a-home-dark",
  "delivery-sig-b-home-dark",
  "rides-sig-a-home-dark",
  "rides-sig-b-home-dark",
  "taxi-sig-a-home-dark",
  "taxi-sig-b-home-dark",
  "premium-academy-sig-a-home-dark",
  "premium-academy-sig-b-home-dark",
  "teachers-sig-a-home-dark",
  "teachers-sig-b-home-dark",
  "school-sig-a-home-dark",
  "school-sig-b-home-dark",
  "travel-sig-a-home-dark",
  "travel-sig-b-home-dark",
  // 131.20 Leqaa, the flower shop: its guide's screens (look A) and its looks' homes.
  "leqaa-home",
  "leqaa-product",
  "leqaa-checkout",
  "flowers-sig-b-home",
  "flowers-sig-a-home-dark",
  "flowers-sig-b-home-dark",
  // 313 The flower looks C to F.
  "flowers-sig-c-home",
  "flowers-sig-c-home-dark",
  "flowers-sig-d-home",
  "flowers-sig-d-home-dark",
  "flowers-sig-e-home",
  "flowers-sig-e-home-dark",
  "flowers-sig-f-home",
  "flowers-sig-f-home-dark",
  // 208 Lujain, the clothes shop: its guide's screens (look A) and its looks' homes.
  "lujain-home",
  "lujain-menu",
  "lujain-product",
  "clothes-sig-b-home",
  "clothes-sig-a-home-dark",
  "clothes-sig-b-home-dark",
  "clothes-sig-c-home",
  "clothes-sig-c-home-dark",
  "clothes-sig-d-home",
  "clothes-sig-d-home-dark",
  // 209 Cosmetics: Velours, its guide's screens (look A) and its looks' homes.
  "velours-home",
  "velours-menu",
  "velours-product",
  "beauty-sig-b-home",
  "beauty-sig-a-home-dark",
  "beauty-sig-b-home-dark",
  // 224 Templates C and D: the homes by day and by night, the category menu and a product.
  "beauty-sig-c-home",
  "beauty-sig-c-home-dark",
  "beauty-sig-c-menu",
  "beauty-sig-c-product",
  "beauty-sig-d-home",
  "beauty-sig-d-home-dark",
  "beauty-sig-d-menu",
  "beauty-sig-d-product",
  // 209 Kids' clothes: Toota, its guide's screens (look A) and its looks' homes.
  "toota-home",
  "toota-menu",
  "toota-product",
  "kids-sig-b-home",
  "kids-sig-a-home-dark",
  "kids-sig-b-home-dark",
  "kids-sig-c-home",
  "kids-sig-c-home-dark",
  "kids-sig-d-home",
  "kids-sig-d-home-dark",
  // 209 Toys
  // 209 Toot, the toy shop: its guide's screens (look A) and its looks' homes.
  "toot-home",
  "toot-menu",
  "toot-product",
  "toys-sig-b-home",
  "toys-sig-a-home-dark",
  "toys-sig-b-home-dark",
  // 226 Its looks C (the adventure map, now the demo) and D (Montessori).
  "toys-sig-c-home",
  "toys-sig-c-home-dark",
  "toys-sig-d-home",
  "toys-sig-d-home-dark",
  // 210 Sakan (home decor), Ghurza (crochet) and Rukn (furniture): their guides' screens (look A) and their looks' homes.
  "sakan-home",
  "sakan-menu",
  "sakan-product",
  "decor-sig-b-home",
  "decor-sig-a-home-dark",
  "decor-sig-b-home-dark",
  "ghurza-home",
  "ghurza-custom",
  "ghurza-product",
  "crochet-sig-b-home",
  "crochet-sig-a-home-dark",
  "crochet-sig-b-home-dark",
  // 224 Templates C and D: the homes by day and by night, the category menu and a product.
  "crochet-sig-c-home",
  "crochet-sig-c-home-dark",
  "crochet-sig-c-menu",
  "crochet-sig-c-product",
  "crochet-sig-d-home",
  "crochet-sig-d-home-dark",
  "crochet-sig-d-menu",
  "crochet-sig-d-product",
  "rukn-home",
  "rukn-menu",
  "rukn-product",
  "furniture-sig-b-home",
  "furniture-sig-a-home-dark",
  "furniture-sig-b-home-dark",
  // 225 Their looks C and D: Sakan's ATHAR and MAZAJ, Rukn's MIZAN and MANZIL.
  "decor-sig-c-home",
  "decor-sig-c-home-dark",
  "decor-sig-d-home",
  "decor-sig-d-home-dark",
  "furniture-sig-c-home",
  "furniture-sig-c-home-dark",
  "furniture-sig-d-home",
  "furniture-sig-d-home-dark",
  // 211 Nova, the mobiles shop: its guide's screens (look A) and its looks' homes.
  "nova-home",
  "nova-menu",
  "nova-product",
  "mobiles-sig-b-home",
  "mobiles-sig-a-home-dark",
  "mobiles-sig-b-home-dark",
  // 226 Its looks C (the keynote, now the demo) and D (the deals hub).
  "mobiles-sig-c-home",
  "mobiles-sig-c-home-dark",
  "mobiles-sig-d-home",
  "mobiles-sig-d-home-dark",
  // 211 Nawah, computers and gaming: its guide's screens (look A) and its looks' homes.
  "nawah-home",
  "nawah-menu",
  "nawah-product",
  "computers-sig-b-home",
  "computers-sig-a-home-dark",
  "computers-sig-b-home-dark",
  "computers-sig-c-home",
  "computers-sig-c-home-dark",
  "computers-sig-d-home",
  "computers-sig-d-home-dark",
  // 211 Madar, the electronics shop: its guide's screens (look A) and its looks' homes.
  "madar-home",
  "madar-menu",
  "madar-product",
  "electronics-sig-b-home",
  "electronics-sig-a-home-dark",
  "electronics-sig-b-home-dark",
  "electronics-sig-c-home",
  "electronics-sig-c-home-dark",
  "electronics-sig-d-home",
  "electronics-sig-d-home-dark",
  // 267 Nakhla School's third look, The crest: its homes and its screens (public/screens/school-sig-c-*.png, school-c-*.png).
  "school-sig-c-home",
  "school-sig-c-home-dark",
  // 312 Look D, the school as a model.
  "school-sig-d-home",
  "school-sig-d-home-dark",
  "school-c-home",
  "school-c-parent",
  "school-c-bus",
  "school-c-homework",
  "school-c-library",
  "school-c-fees",
  "school-c-news",
  "school-c-classroom",
  "school-c-payslip",
  // 260.8 The car showroom: Diwan's home, the cars, a car and renting one; Mizan's and Layan's homes (small WebP pictures, below).
  "showroom-diwan-home",
  "showroom-cars",
  "showroom-car",
  "showroom-rent",
  "showroom-mizan-home",
  "showroom-layan-home",
  // 266 The car showroom, premium: Majd's and Raya's homes (whole, and in Arabic), their own cars' pages, Majd's cars for rent and renting one in Raya.
  "showroom-majd-home",
  "showroom-majd-home-2",
  "showroom-majd-home-3",
  "showroom-majd-home-4",
  "showroom-majd-car",
  "showroom-majd-rent-cars",
  "showroom-majd-home-ar",
  "showroom-raya-home",
  "showroom-raya-home-2",
  "showroom-raya-home-3",
  "showroom-raya-car",
  "showroom-raya-rent",
  "showroom-raya-home-ar",
  // 310.7 Nasma, the real estate company: its home, the tower by floors and a home, in Arabic (mobile/test/screenshots/realty_screenshots_test.dart).
  "realty-nasma-home",
  "realty-nasma-project",
  "realty-nasma-unit",
  // 289 Maarad, the multi-vendor clothes store: its home (whole, by night and in Arabic), a boutique, a piece, a cart from three boutiques and the boutiques.
  "maarad-home",
  "maarad-home-2",
  "maarad-home-dark",
  "maarad-home-ar",
  "maarad-boutique",
  "maarad-product",
  "maarad-cart",
  "maarad-boutiques",
] as const;
export type AppScreen = (typeof APP_SCREENS)[number];

/**
 * 260.8 Screens kept as 540 × 1170 WebP pictures (public/screens/<name>.webp,
 * mobile/tool/showroom_screenshots.sh) instead of the 1080 × 2340 PNGs: the
 * frames show them at most 272 pixels wide.
 */
export const WEBP_SCREENS: ReadonlySet<string> = new Set<AppScreen>([
  "showroom-diwan-home",
  "showroom-cars",
  "showroom-car",
  "showroom-rent",
  "showroom-mizan-home",
  "showroom-layan-home",
  // 266 Majd's and Raya's.
  "showroom-majd-home",
  "showroom-majd-home-2",
  "showroom-majd-home-3",
  "showroom-majd-home-4",
  "showroom-majd-car",
  "showroom-majd-rent-cars",
  "showroom-majd-home-ar",
  "showroom-raya-home",
  "showroom-raya-home-2",
  "showroom-raya-home-3",
  "showroom-raya-car",
  "showroom-raya-rent",
  "showroom-raya-home-ar",
  // 310.7 Nasma's.
  "realty-nasma-home",
  "realty-nasma-project",
  "realty-nasma-unit",
  // 289 Maarad's.
  "maarad-home",
  "maarad-home-2",
  "maarad-home-dark",
  "maarad-home-ar",
  "maarad-boutique",
  "maarad-product",
  "maarad-cart",
  "maarad-boutiques",
]);

/** A screen's picture in public/screens. */
export function screenSrc(screen: string): string {
  return `/screens/${screen}.${WEBP_SCREENS.has(screen) ? "webp" : "png"}`;
}

/** 299.14 The screens that have a picture of the same app in Arabic. */
const ARABIC_SCREENS: Partial<Record<AppScreen, AppScreen>> = {
  "academy-home": "academy-home-ar",
  "realestate-search": "realestate-search-ar",
  "showroom-majd-home": "showroom-majd-home-ar",
  "showroom-raya-home": "showroom-raya-home-ar",
  "maarad-home": "maarad-home-ar",
};

/** 299.14 The screen a page in this language shows: on an Arabic page the app in Arabic, where there is a picture of it. */
export function screenFor(screen: AppScreen, lang: Lang): AppScreen {
  return (lang === "ar" && ARABIC_SCREENS[screen]) || screen;
}

/** 299.14 A list of screens as a page in this language shows it, each once. */
export function screensFor(screens: readonly AppScreen[], lang: Lang): AppScreen[] {
  return [...new Set(screens.map((screen) => screenFor(screen, lang)))];
}

/** Screenshots of the client dashboard and of Studio in public/screens, one in each of the site's languages (299.14 tests/screens/dashboard.screens.ts and studio.screens.ts). */
export const DASHBOARD_SCREENS = ["dashboard-pages", "dashboard-setup", "dashboard-builds", "studio-editor", "studio-home", "studio-project"] as const;
export type DashboardScreen = (typeof DASHBOARD_SCREENS)[number];

/** 299.14 A dashboard screen's picture in the page's language. */
export function dashboardSrc(screen: DashboardScreen, lang: Lang): string {
  return `/screens/${screen}${lang === "en" ? "" : `-${lang}`}.webp`;
}

export const SCREEN_ALT: Record<AppScreen | DashboardScreen, string> = {
  "academy-home": "An academy app's home screen with courses",
  "academy-course": "A course page with its lessons",
  "academy-lesson": "A lesson with video and text",
  "academy-home-ar": "An academy app's home screen in Arabic, right to left",
  "academy-home-dark": "An academy app's home screen in dark mode",
  "store-home": "A store app's home screen with products",
  "store-product": "A product page with price and options",
  "store-cart": "A store app's cart",
  "store-home-bold": "A store app in the Bold template",
  "store-home-minimal": "A store app in the Minimal template",
  "restaurant-menu": "A café's menu with its categories as tabs",
  "restaurant-dish": "A dish with its options: a size, a side and extras",
  "restaurant-order": "An order's steps, from received to ready",
  "bookings-services": "A bookings app's list of services",
  "bookings-slots": "Free times to book an appointment",
  "clinic-doctor": "A doctor's profile with specialties, languages and an introduction",
  "clinic-intake": "The intake form a patient fills in when booking a visit",
  "fitness-timetable": "A gym's class timetable with the spots left in each class",
  "fitness-membership": "A member's membership with the classes left, and the plans on sale",
  "realestate-search": "Property search with filters",
  "realestate-listing": "A property listing with photos and details",
  "realestate-search-ar": "Property search in Arabic, right to left",
  "news-home": "A news app's home screen with top stories and sections",
  "news-article": "An article with its picture, author and date",
  "events-list": "An events app's list of upcoming events with dates and prices",
  "events-ticket": "A ticket with its QR code, ready to show at the door",
  "charity-home": "A charity app's campaigns with how close each is to its goal",
  "charity-campaign": "A campaign with its story, progress and amounts to give",
  "dashboard-pages": "The pages editor in the Yallapp dashboard: a flower shop's blocks, and beside them the app itself with its products and prices",
  "dashboard-setup": "App setup in the Yallapp dashboard: its steps, a flower shop's name and icon, and the live preview",
  "dashboard-builds": "Builds and downloads in the Yallapp dashboard: a flower shop's first Android and iPhone build, ready",
  "studio-cafe-home": "A café's home page designed in Yallapp Studio, with its own cards for the dishes",
  "studio-cafe-home-dark": "The same Studio page in dark mode, with its dark colors",
  "delivery-send": "A delivery app's screen to send a parcel: the service, the pickup and the drop-off",
  "delivery-shipment": "A shipment on its way: the map from the pickup to the drop-off, and its courier",
  "delivery-courier": "A courier's jobs in the couriers' app, with the on-duty switch",
  "food-restaurants": "A food delivery app's restaurants, with their cuisines and delivery times",
  "food-menu": "A restaurant's menu in a food delivery app",
  "food-order": "Following a food order: the courier on the map to the door, and the restaurant",
  "rides-where": "Asking for a ride: each car type with its fare",
  "rides-ride": "A ride on its way: the driver, the car and the code to tell the driver",
  "rides-driver": "A driver online, with a ride offered and the seconds left to take it",
  "taxi-map": "A live taxi app opening on the map, with the free taxis around the rider",
  "taxi-ride": "The rider following their taxi on the map, with the driver, the car and the code",
  "taxi-driver": "A taxi driver online on the map, with a ride offered and its countdown",
  "school-today": "A school app's day: today's lessons, homework due and the school's news",
  "school-homework": "A student's homework, with what is due and the teacher's marks",
  "school-classroom": "A teacher taking a class's attendance in the school app",
  "teachers-list": "An academy's teachers, with their subjects and the featured ones first",
  "teachers-teacher": "A teacher's page with their profile, courses and followers",
  "teachers-desk": "A teacher's own tab: their courses with their stage, questions and earnings",
  "school-parent": "A parent's tab in a school app: a child's check-in at the gate, who picks her up today and her lessons",
  "school-bus": "The school bus on the map, with the stops it passed and how many minutes it is from the child's stop",
  "school-fees": "A child's school fees: a trip still due with a button to pay, and the term's fees paid",
  "school-payslip": "A teacher's payslip in the staff app: the salary, an allowance, a bonus, an advance taken back and the net pay",
  "school-library": "The school library in the app: books to search, those on the shelf, those out, and an e-book",
  "zad-home": "A multi-vendor app's home: the delivery address with the soonest time, this week's offers as green posters, the departments as arch photos and the places near you",
  "zad-grill": "A restaurant's page in a multi-vendor app: its delivery time and fee, its own delivery, an offer and its menu",
  "zad-market": "A supermarket's page in a multi-vendor app, with free delivery, an offer and its aisles",
  "zad-tracking": "An order on its way: the courier on the map and each step, from sent to on the way",
  "taxi-on-ride": "A taxi ride on board: the car on the map to the drop-off, the driver and the car, sharing the ride and the emergency button",
  "taxi-earnings": "A taxi driver's earnings for the week: rides, fares, cash, the company's share and each day",
  "sahm-send": "A courier company's app to send a parcel: its services with their prices, and the pickup",
  "sahm-shipment": "A parcel on its way: the courier on the map from the pickup to the drop-off, and who is bringing it",
  "sahm-courier": "A job waiting in the courier app: the cash to collect, the way on the map, and the button to take it",
  "premium-home": "The premium academy's home: the course the student is taking full screen, their streak with this week's days, their next live class and courses picked for them",
  "premium-explore": "Explore: the search with its filters, the subjects as icons, and the courses with their badges, rating and price",
  "premium-course": "A course's page: its subject and certificate on a tall cover, its teacher, the curriculum as chips and Join now in gold",
  "premium-lesson": "A lesson: the player in gold, the student's notes at their moment of the video, the files, the next lesson and the unit's quiz",
  "premium-mine": "My courses: this week's learning by day, the courses with a ring for how far the student is, and their certificates",
  "premium-account": "The account: the student's courses, certificates and hours of learning, and the night switch in gold",
  "premium-cart": "The cart: the courses, the academy's coupon, the card the student saved before and the total",
  "sahm-home": "A courier company's home designed in Yallapp Studio: the city set large, sending a parcel on a waybill with the services and prices, and the shipment on its way",
  "sahm-tracking": "A parcel on its way: the courier on the map between the pickup and the drop-off, and who is bringing it",
  "sahm-job": "A job waiting in the couriers' app: the cash to collect, the way on the map and the button to take it",
  "sofra-home": "A food delivery app's home designed in Yallapp Studio: tonight's dishes in a hero slider, the order on its way, the restaurants open nearby and dishes from the menus",
  "sofra-menu": "A restaurant's menu: its cuisines, delivery time and fee, and its dishes with their pictures and prices",
  "sofra-order": "A food order on its way: the courier on the map to the door, and the restaurant",
  "masar-home": "A ride app's home designed in Yallapp Studio: a living map of the city with the driver on the way, the car classes with their fares and where to",
  "masar-where": "Asking for a ride: now or later, and each car type with its fare and how many minutes away it is",
  "masar-driver": "The drivers' app: a driver online, with a ride offered and the seconds left to take it",
  "lamha-home": "A live taxi app's home on a map in two inks: the free taxis around the rider, the nearest one's minutes, where to, the classes and the airport's set price",
  "lamha-ride": "On board a taxi: the car on the map to the drop-off, the driver and the car, sharing the ride and the emergency button",
  "lamha-driver": "The taxi drivers' app: a driver online on the map, with a ride offered and its countdown",
  "nakhla-home": "A school app's home designed in Yallapp Studio: the family's greeting over the school gate with the children, the school's news and today at school",
  "nakhla-parent": "A parent's tab: a child's check-in at the gate, who picks her up today and her lessons",
  "nakhla-classroom": "A teacher taking her class's attendance in the Classroom tab",
  "rawaq-home": "An academy's home designed in Yallapp Studio: real teachers and real skills over the library's photo, its teachers as an index and the popular courses",
  "rawaq-teacher": "A teacher's page: their subjects, rating, students and followers, about them and their course",
  "rawaq-desk": "A teacher's own tab: their share, their courses with their stage, questions, grading and earnings",
  "safra-explore": "A travel app's home designed in Yallapp Studio: the resort's photo, the next trip as a boarding pass and the company's hotels with their price a night",
  "safra-hotel": "A hotel's page: its photos, the guests' scores by staff, cleanliness, location and value, its amenities and the price per night",
  "safra-trip": "The trip in one place: the flight with its gate and seats, the transfer, the hotel's check-in and the boarding passes",
  // 130 The Studio demos' second Signature looks (each demo's look A is its home above).
  "food-delivery-sig-b-home": "Sofra Eats in its second look, Bento table: the order on its way in a gold ring, the cuisines as a photo bento, a band of dishes and the restaurants near you",
  "multi-vendor-sig-b-home": "Zad in its second look, Night aisle: the order as a slim pill over the aisle's photo, the minutes to the door, the departments as stories and the places as a deck",
  "delivery-sig-b-home": "Sahm Express in its second look, Live route: the shipment drawn on a living map, its minutes and stages, and sending a parcel",
  "rides-sig-b-home": "Masar Rides in its second look, Horizon: the city tilted to the horizon, where to with the rider's name, the driver's minutes and the fares",
  "taxi-sig-b-home": "Lamha Taxi in its second look, Glance radar: the free taxis' count large, a radar of the taxis around, where to and the classes",
  "premium-academy-sig-b-home": "Ufuq Academy in its second look, Gold ring: the course the student is taking in a gold ring, their streak and their next live class",
  "teachers-sig-b-home": "Rawaq Academy in its second look, On air: a teacher's course in a full-screen slider, the teachers in rings and the popular courses",
  "school-sig-b-home": "Nakhla School in its second look, Family passes: the chosen child's day as a pass, the school bus, the forms to sign and the school's news",
  "travel-sig-b-home": "Safra in its second look, Bento atlas: the days to the next trip over its legs, the stays as a bento, a stay and a flight at one price, and the departures",
  // 130.49 The looks by night.
  "food-delivery-sig-a-home-dark": "Sofra Eats in its first look, Editorial menu, by night: tonight's dishes in a hero slider, the order on its way, the restaurants open nearby and dishes from the menus",
  "food-delivery-sig-b-home-dark": "Sofra Eats in its second look, Bento table, by night: the order on its way in a gold ring, the cuisines as a photo bento, a band of dishes and the restaurants near you",
  "multi-vendor-sig-a-home-dark": "Zad in its first look, Market arches, by night: the delivery address with the soonest time, this week's offers as posters, the departments as arch photos and the places near you",
  "multi-vendor-sig-b-home-dark": "Zad in its second look, Night aisle, by night: the order as a slim pill over the aisle's photo, the minutes to the door, the departments as stories and the places as a deck",
  "delivery-sig-a-home-dark": "Sahm Express in its first look, Waybill, by night: the city set large, sending a parcel on a waybill with the services and prices, and the shipment on its way",
  "delivery-sig-b-home-dark": "Sahm Express in its second look, Live route, by night: the shipment drawn on a living map, its minutes and stages, and sending a parcel",
  "rides-sig-a-home-dark": "Masar Rides in its first look, Living map, by night: a living map of the city with the driver on the way, the car classes with their fares and where to",
  "rides-sig-b-home-dark": "Masar Rides in its second look, Horizon, by night: the city tilted to the horizon, where to with the rider's name, the driver's minutes and the fares",
  "taxi-sig-a-home-dark": "Lamha Taxi in its first look, Two-ink cab, by night: the free taxis around the rider on a map in two inks, the nearest one's minutes, where to, the classes and the airport's set price",
  "taxi-sig-b-home-dark": "Lamha Taxi in its second look, Glance radar, by night: the free taxis' count large, a radar of the taxis around, where to and the classes",
  "premium-academy-sig-a-home-dark": "Ufuq Academy in its first look, Night cinema, by night: the course the student is taking full screen, their streak with this week's days and their next live class",
  "premium-academy-sig-b-home-dark": "Ufuq Academy in its second look, Gold ring, by night: the course the student is taking in a gold ring, their streak and their next live class",
  "teachers-sig-a-home-dark": "Rawaq Academy in its first look, Faculty index, by night: real teachers and real skills over the library's photo, the teachers as an index and the popular courses",
  "teachers-sig-b-home-dark": "Rawaq Academy in its second look, On air, by night: a teacher's course in a full-screen slider, the teachers in rings and the popular courses",
  "school-sig-a-home-dark": "Nakhla School in its first look, Morning edition, by night: the family's greeting over the school gate with the children, the school's news and today at school",
  "school-sig-b-home-dark": "Nakhla School in its second look, Family passes, by night: the chosen child's day as a pass, the school bus, the forms to sign and the school's news",
  "travel-sig-a-home-dark": "Safra in its first look, Cover story, by night: the next trip over the resort's photo, its flight as a boarding pass and the company's hotels with their price a night",
  "travel-sig-b-home-dark": "Safra in its second look, Bento atlas, by night: the days to the next trip over its legs, the stays as a bento, a stay and a flight at one price, and the departures",
  "leqaa-home": "Leqaa, a flower shop, in its first look, Rose hour: the occasions as full-screen stories, Send today, the flash sale and the collections",
  "leqaa-product": "A bouquet in Leqaa: its photos, its three sizes, what goes with it, when it arrives and the card",
  "leqaa-checkout": "Leqaa's gift checkout: who it's from, who it's for, the delivery day and time, the card's message and the order",
  "flowers-sig-b-home": "Leqaa in its second look, Botanical press: the petal header, who the flowers are for, the edit as cards and Send today as a ticket",
  "flowers-sig-a-home-dark": "Leqaa in its first look, Rose hour, by night: the occasions as full-screen stories, Send today, the flash sale and the collections",
  "flowers-sig-b-home-dark": "Leqaa in its second look, Botanical press, by night: the petal header, who the flowers are for, the edit as cards and Send today as a ticket",
  "flowers-sig-c-home": "The flower shop look Ruban: a sentence completed on ribbons, the best seller tied with a bow and the card beside it",
  "flowers-sig-c-home-dark": "The flower shop look Ruban: a sentence completed on ribbons, the best seller tied with a bow and the card beside it, in dark mode",
  "flowers-sig-d-home": "The flower shop look Majorelle: a big bouquet on a stage under a large word, with petals drifting",
  "flowers-sig-d-home-dark": "The flower shop look Majorelle: a big bouquet on a stage under a large word, with petals drifting, in dark mode",
  "flowers-sig-e-home": "The flower shop look Herbier: a flower to turn, every petal a bouquet in its own colour",
  "flowers-sig-e-home-dark": "The flower shop look Herbier: a flower to turn, every petal a bouquet in its own colour, in dark mode",
  "flowers-sig-f-home": "The flower shop look Atelier: a bouquet in an arch with a wax seal, and the occasions in small arches",
  "flowers-sig-f-home-dark": "The flower shop look Atelier: a bouquet in an arch with a wax seal, and the occasions in small arches, in dark mode",
  "lujain-home": "Lujain, a clothes shop, in its RUNWAY look: the season's looks edge to edge under a tiny wordmark, the categories as text tabs and new pieces tall and boxless",
  "lujain-menu": "Lujain's category menu: every category a row of cards that slides, its sub-categories after it, the account, orders, wishlist and language as lines at the foot",
  "lujain-product": "A dress in Lujain: its photos, its colours and sizes with the size guide, and what completes the look",
  "clothes-sig-b-home": "Lujain in its second look, NOUN's streetwear: the drop's hero, new this week, shop the look and the categories",
  "clothes-sig-a-home-dark": "Lujain in its first look, the boutique, by night: the search, the categories, the season's collections and what's new",
  "clothes-sig-b-home-dark": "Lujain in its second look, NOUN's streetwear, by night: the drop's hero, new this week, shop the look and the categories",
  "clothes-sig-d-home-dark": "Lujain in its outfit builder look, by night: the moods, build your outfit and a masonry of picks",
  "clothes-sig-d-home": "Lujain in its outfit builder look: the moods, build your outfit from a top, a bottom and shoes, and a masonry of picks",
  "clothes-sig-c-home-dark": "Lujain in its RUNWAY look, by night: the looks edge to edge on near black, the categories as text tabs",
  "clothes-sig-c-home": "Lujain in its RUNWAY look: the season's looks edge to edge under a tiny wordmark, the categories as text tabs",
  // 209 Cosmetics
  "velours-home": "Velours, a cosmetics shop, in its ritual clinic look: the 60-second skin test first, then the daily routine step by step, morning and evening",
  "velours-menu": "Velours's category menu: shop by skin type, then every category a row of cards that slides with its sub-categories",
  "velours-product": "A cushion foundation in Velours: its photos, its price and discount, genuine, not tested on animals and its best-before date",
  "beauty-sig-b-home": "Velours in its second look, NAQA LAB's clinic: the hero, shopping by skin and need, the skin quiz, the active ingredients and the routine",
  "beauty-sig-a-home-dark": "Velours in its first look, plum and gold, by night: the search, the categories, the week's edits, the flash deals and the shade finder",
  "beauty-sig-b-home-dark": "Velours in its second look, NAQA LAB's clinic, by night: the hero, shopping by skin and need, the skin quiz and the active ingredients",
  "beauty-sig-c-home": "Velours as the ritual clinic: the skin test on frosted glass, the numbered morning routine and the bar",
  "beauty-sig-c-home-dark": "Velours as the ritual clinic by night: the skin test, the daily routine and the lab",
  "beauty-sig-c-menu": "Velours's category menu in the clinic: the skin types, then each category with its sub-categories",
  "beauty-sig-c-product": "A serum's page in Velours's clinic, as a formula sheet with its price and what is in it",
  "beauty-sig-d-home": "Velours as the shade studio: the lip shades on a glossy plum card, the tutorial reels and the dock",
  "beauty-sig-d-home-dark": "Velours as the shade studio by night: the shade carousel and the tutorial reels",
  "beauty-sig-d-menu": "Velours's category menu in the shade studio: the shades, then each category with its sub-categories",
  "beauty-sig-d-product": "A product's page in Velours's shade studio",
  // 209 Kids' clothes
  "toota-home": "Toota, a kids' clothes shop, in its story world look: Tooti the mascot's greeting, the ages as big bubbles and new pieces on a mint band",
  "toota-menu": "Toota's category menu: baby and newborn, girls, boys, shoes and gifts, each a row of cards that slides, the account and orders as bubbles",
  "toota-product": "A child's dress in Toota: its photos, its sizes by age with the size guide, what it is made of and how to wash it",
  "kids-sig-b-home": "Toota in its second look, MINIMO's bright navy: the autumn hero, shopping by age, new this week and the look of the week",
  "kids-sig-a-home-dark": "Toota in its first look by night: the search, the categories, the season's collection, shopping by age and what's new",
  "kids-sig-b-home-dark": "Toota in its second look, MINIMO, by night: the autumn hero, shopping by age, new this week and the look of the week",
  "kids-sig-d-home-dark": "Toota in its nursery look, by night: large editorial type, the size ruler and the baby gift list on moss",
  "kids-sig-d-home": "Toota in its nursery look: large editorial type, a split editorial, the size by age as a ruler and the baby gift list",
  "kids-sig-c-home-dark": "Toota in its story world look, by night: Tooti the mascot and the ages as bubbles on deep violet",
  "kids-sig-c-home": "Toota in its story world look: Tooti the mascot, the ages as bubbles and new pieces on a mint band",
  // 209 Toys
  "toot-home": "Toot, a toy shop, in its adventure map look: the shop's categories as islands on a sea chart, the stickers and the bar's raised bag",
  "toot-menu": "Toot's category menu: every type of toy a row of cards that slides, its sub-categories after it",
  "toot-product": "A toy in Toot: its photos, its age, safety tested, its materials and gift wrapping",
  "toys-sig-b-home": "Toot in its second look, Mukaab, calm and educational: the child's age, the explorers' collection, the categories as tiles and the science lab",
  "toys-sig-a-home-dark": "Toot in its first look, playful and colourful, by night: the search, the categories in circles, the collections and shopping by age",
  "toys-sig-b-home-dark": "Toot in its second look, Mukaab, by night: the child's age, the explorers' collection, the categories as tiles and the science lab",
  "toys-sig-c-home": "Toot as an adventure map: the categories as islands on a sea chart, chunky pressed-out cards and buttons, the stickers and the treasure chest",
  "toys-sig-c-home-dark": "Toot's adventure map by night: the islands on a navy sea, the stickers, the treasure chest and the ages as a ladder of hero levels",
  "toys-sig-d-home": "Toot in its Montessori look: a sage opening with the toys by skill and by age, a calm photo and the parents' guide",
  "toys-sig-d-home-dark": "Toot's Montessori look by night: the toys by skill and by age on deep sage, walnut and cream",
  "sakan-home": "Sakan, a home decor shop, in its ATHAR look, the gallery: now showing in large type and one piece framed on the wall with its museum label",
  "sakan-menu": "Sakan's category menu, the gallery plan: the halls, each room's pieces as a row that slides",
  "sakan-product": "A vase in Sakan: its photos, its price, its dimensions in cm and its sizes",
  "decor-sig-b-home": "Sakan in its second look, Teen's warm earth tones: the hero, the curated collections, the best sellers and shop the look",
  "decor-sig-a-home-dark": "Sakan in its first look, the decor magazine, by night: the search, the categories, the season's collections and shop by room",
  "decor-sig-b-home-dark": "Sakan in its second look, Teen's warm earth tones, by night: the hero, the curated collections and the best sellers",
  "ghurza-home": "Ghurza, a crochet workshop, in its makers' market look: every piece starts with a yarn and a hand, then choose the yarn's colour",
  "ghurza-custom": "Ghurza's custom order: you order, we make it, we ship it, then the piece, its size and its yarn's colour, sent to the makers",
  "ghurza-product": "A crochet cardigan in Ghurza: its photos, its price, the days it takes to make and its sizes",
  "crochet-sig-b-home": "Ghurza in its second look, Habka's colours: the greeting, the hero, design your own piece, the yarn and the workshops",
  "crochet-sig-a-home-dark": "Ghurza in its first look, warm handmade, by night: the categories, the winter collection, the custom order and what's new",
  "crochet-sig-b-home-dark": "Ghurza in its second look, Habka's colours, by night: the greeting, the hero, design your own piece and the yarn",
  "crochet-sig-c-home": "Ghurza as the makers' market: the framed story on stitched paper and the yarn's colours",
  "crochet-sig-c-home-dark": "Ghurza as the makers' market by night: the framed story and the yarn's colours",
  "crochet-sig-c-menu": "Ghurza's category menu on stitched paper, each category numbered with its sub-categories",
  "crochet-sig-c-product": "A cardigan's page in Ghurza's makers' market",
  "crochet-sig-d-home": "Ghurza as the cozy studio: a soft photo card and ready pieces or kits to make",
  "crochet-sig-d-home-dark": "Ghurza as the cozy studio by night: the photo card and ready pieces or kits",
  "crochet-sig-d-menu": "Ghurza's category menu in dusty rose, each category with its sub-categories",
  "crochet-sig-d-product": "A teddy bear's page in Ghurza's cozy studio, ready or as a kit to make",
  "rukn-home": "Rukn, a furniture shop, in its MIZAN look, the architect: a room drawn as a sheet with numbered pieces and their sizes, then the index of rooms",
  "rukn-menu": "Rukn's category menu: the rooms numbered as a drawing's index, each one's pieces as a row that slides",
  "rukn-product": "A sofa in Rukn: its photos, its price, its dimensions in cm, installments coming soon and its colours",
  "furniture-sig-b-home": "Rukn in its second look, KANAF's quiet luxury: the hero, delivered in 48 hours, shop a whole space and build your sofa",
  "furniture-sig-a-home-dark": "Rukn in its first look, white and wood, by night: the rooms, the collection, the promises and shop by room",
  "furniture-sig-b-home-dark": "Rukn in its second look, KANAF's quiet luxury, by night: the hero, delivered in 48 hours and shop a whole space",
  "decor-sig-c-home": "Sakan in its main look, ATHAR the gallery: the exhibition now showing and a framed piece with its museum label",
  "decor-sig-c-home-dark": "Sakan's gallery look by night: the framed piece on a black wall with its museum label",
  "decor-sig-d-home": "Sakan in its moodboard look, MAZAJ: a collage of taped polaroids and shop by colour",
  "decor-sig-d-home-dark": "Sakan's moodboard look by night: the polaroid collage and the colours on cocoa",
  "furniture-sig-c-home": "Rukn in its main look, MIZAN the architect: a title block and a room scene with numbered pieces",
  "furniture-sig-c-home-dark": "Rukn's architect look by night: the room scene with its numbered pieces on black",
  "furniture-sig-d-home": "Rukn room by room, MANZIL: the pinned room switcher and the living room's card",
  "furniture-sig-d-home-dark": "Rukn room by room by night: the room switcher in ochre and the living room's card on navy",
  "nova-home": "Nova, a phone shop, in its keynote look: the new flagship alone on a black stage, its colours and the small dark dock",
  "nova-menu": "Nova's category menu: phones, certified used, tablets and smart watches, each a numbered row that slides",
  "nova-product": "A phone in Nova: its photos, its price, installments coming soon, Compare and its storage",
  "mobiles-sig-b-home": "Nova in its second look, deep green: the categories as tiles, trade-in in three steps, the best sellers and the certified used phones with their grades",
  "mobiles-sig-a-home-dark": "Nova in its first look, by night: the camera phone's hero, the latest phones, the trade-in estimate and the deal of the day",
  "mobiles-sig-b-home-dark": "Nova in its second look, by night: trade-in in three steps, the best sellers, the certified used phones and the bundle",
  "mobiles-sig-c-home": "Nova as a keynote: one phone alone on a black stage with its colours, two pill buttons and installments coming soon",
  "mobiles-sig-c-home-dark": "Nova's keynote by night: the black stage, the phone's colours and the specs revealed one per row",
  "mobiles-sig-d-home": "Nova as a deals hub: the categories as chips, today's deals on hot pink with their countdown and the best sellers three to a row",
  "mobiles-sig-d-home-dark": "Nova's deals hub by night: today's deals, the departments and the dense grid with installments coming soon",
  "nawah-home": "Nawah, a computers and gaming shop, in its battle station look: neon on black, Build the PC of your dreams step by step and the glowing bar",
  "nawah-menu": "Nawah's category menu: laptops, desktops and builds, monitors and PC parts, each a numbered row that slides",
  "nawah-product": "A laptop in Nawah: its photos, its price and discount, installments coming soon and Compare",
  "computers-sig-b-home": "Nawah in its second look, SILICA: numbered sections, let us suggest your device, the device of the week with its specs and ready builds side by side",
  "computers-sig-a-home-dark": "Nawah in its first look, NAWAH, by night: the search, the categories, the hero, Build your PC and the hour deals",
  "computers-sig-b-home-dark": "Nawah in its second look, SILICA, by night: numbered sections, let us suggest your device and the device of the week with its specs",
  "computers-sig-c-home": "Nawah as a battle station: neon on black, the gaming tabs, Build the PC of your dreams step by step and the glowing bar",
  "computers-sig-c-home-dark": "Nawah's battle station by night: the configurator, the graphics cards in neon green and the ready builds",
  "computers-sig-d-home": "Nawah as a workstation: three facts in a strip, the workstations as a spec sheet and the shop by processor",
  "computers-sig-d-home-dark": "Nawah's workstation by night: the spec sheet, the compare table and the business quote",
  "madar-home": "Madar, an electronics shop, in its MADAR GRID look: dark glass tiles of the smart home, the deal of the day, the best seller and the categories",
  "madar-menu": "Madar's category menu: phones, laptops, tablets and watches, each a row of cards that slides with its sub-categories",
  "madar-product": "A phone in Madar: its photos, its price, installments coming soon, Compare and its colours",
  "electronics-sig-b-home": "Madar in its second look, NABD: lime on near black, the top five, the creator's bundle and the trade-in card",
  "electronics-sig-a-home-dark": "Madar in its first look by night: the search, the categories, the launches and the services",
  "electronics-sig-b-home-dark": "Madar in its second look, NABD, by night: the launches, the categories as photos and the deal of the day",
  "electronics-sig-c-home": "Madar as a bento: frosted glass tiles of the smart home, the deal of the day beside the best seller and the categories as tiles",
  "electronics-sig-c-home-dark": "Madar's bento by night: dark glass tiles, the smart-home scene with its spec chips and the deal of the day",
  "electronics-sig-d-home": "Madar as a colour stage: story circles of the categories and big snapping cards, each device on its own colour",
  "electronics-sig-d-home-dark": "Madar's colour stage by night: the devices on coral, blue, gold and emerald, the lists on colour tiles",
  "school-sig-c-home": "Nakhla School in its third look, The crest: the family's greeting over the school in a serif, the children, today at school and the live school bus",
  "school-sig-c-home-dark": "Nakhla School's crest by night: the greeting over the school, today at school on deep green and the live school bus",
  "school-sig-d-home": "Nakhla School in its fourth look, The model: the school as a realistic 3D model with the child's bus on the road round it, what the child is doing now, and the homework, the fees and the news as a notebook, a card and a bell",
  "school-sig-d-home-dark": "Nakhla School's model by night: the school and its bus on deep petrol, the child on the bus and the minutes to their stop",
  "school-c-home": "Further down Nakhla School's crest: today at school, the live school bus, homework, fees, pick-up and the library, and the school's news",
  "school-c-parent": "A parent's tab in the crest look: the child's check-in at the gate, who picks her up today and her lessons under a serif title",
  "school-c-bus": "The school bus in the crest look: the morning trip on the map, the stops it passed and the minutes to the child's stop",
  "school-c-homework": "Homework in the crest look under a photo of crayons: what is due in each subject, and from which teacher",
  "school-c-library": "The school library in the crest look: books to search by title, author or ISBN, those on the shelf, those out and an e-book",
  "school-c-fees": "A child's school fees in the crest look: a trip still due with a button to pay, and the term's fees paid with a receipt",
  "school-c-news": "The school's news in the crest look under a graduation photo: the parents' evening and a note from the maths teacher",
  "school-c-classroom": "A teacher taking her class's attendance in the crest look: present, absent, late or excused for each child",
  "school-c-payslip": "A teacher's payslip in the crest look: the salary, the allowances, an advance taken back and the net pay",
  "showroom-diwan-home": "A car showroom's app in its Diwan template: the new, used and for-rent cars, this week's featured car with its price, and the search",
  "showroom-cars": "The showroom's cars, new, used and for rent, with the search, the filters and each car's year, kilometres and price",
  "showroom-car": "A used car's page: its photo, price and stock number, the monthly payments estimate, Ask and Book a test drive",
  "showroom-rent": "Renting a car for three days: the rent and insurance, the deposit paid in the app and the rest at pick-up, and the refundable security deposit",
  "showroom-mizan-home": "The same showroom in its Mizan template, by night: new, used and for rent as three cells, and the featured car with its specs",
  "showroom-layan-home": "The same showroom in its Layan template: a greeting, new, used and for rent as pills, and a car chosen for you",
  "showroom-majd-home": "Majd Motors, a car showroom's app in its Majd template, by night: a Porsche in the rain, the private showroom's headline and new, used and for rent",
  "showroom-majd-home-2": "Majd's collection, the rarest cars first, each with its make, year and price, and the makes running by",
  "showroom-majd-home-3": "Majd's newest cars as a list, and the cars for rent by the day with their daily price",
  "showroom-majd-home-4": "The end of Majd's home: sell your car for an offer, and visit the showroom by appointment with a test drive",
  "showroom-majd-car": "A 1955 Mercedes-Benz 300 SL Gullwing's page in Majd, by night: its photos, its price and Book a test drive",
  "showroom-majd-rent-cars": "Majd's cars for rent: each with its photo, its daily price and its specs",
  "showroom-majd-home-ar": "Majd Motors in Arabic, right to left, by night: the headline, Browse the cars and new, used and for rent",
  "showroom-raya-home": "Raya Auto, a car showroom's app in its Raya template, by day: a bold headline, new, used and for rent, and the cars sliding by",
  "showroom-raya-home-2": "Raya's newest cars as cards, and shop by make in six tiles",
  "showroom-raya-home-3": "The end of Raya's home: an offer on your car within 24 hours, and book a test drive",
  "showroom-raya-car": "A BMW M4's page in Raya: its photos, price and specs, Ask and Book a test drive",
  "showroom-raya-rent": "Renting a Mercedes-Benz E 300 for three days in Raya: the rent and insurance, the deposit paid in the app and the rest at pick-up",
  "showroom-raya-home-ar": "Raya Auto in Arabic, right to left: the headline, new, used and for rent, and the cars sliding by",
  "realty-nasma-home": "Nasma, a real estate company's app, in Arabic by daylight: a tower with terraces, its price from and Explore the project",
  "realty-nasma-project": "A tower in Nasma whose floors are tapped on its picture, with the homes still available on each",
  "realty-nasma-unit": "A home in Nasma: its living room, price, area, bedrooms and floor, and Book a visit",
  // 289 Maarad.
  "maarad-home": "A multi-vendor clothes app on the Maarad template: the offers running by on an ink band, the search, stories and the new season's covers",
  "maarad-home-2": "Further down Maarad's home: a numbered flash sale with its countdown and the stock going, then a 20% code to copy",
  "maarad-home-dark": "Maarad by night: an ivory band of offers, the search, stories and the season's covers on near-black",
  "maarad-home-ar": "Maarad in Arabic, right to left: the offers band, the search, stories and the new season's covers",
  "maarad-boutique": "A boutique's page in Maarad: its cover, logo, city and line, then its pieces with a sale price and the time left",
  "maarad-product": "A dress in Maarad: its photo, the boutique it comes from, its price and sizes, add to cart and buy now",
  "maarad-cart": "A Maarad cart with pieces from three boutiques, each boutique with its own logo and subtotal",
  "maarad-boutiques": "Maarad's boutiques: each with its cover, logo, city and number of pieces",
  "studio-editor": "The Yallapp Studio editor: elements and layers on the left, a flower shop's page on the phone, its settings on the right",
  "studio-home": "Yallapp Studio's home with an account's three projects: food delivery, furniture and flowers",
  "studio-project": "A Studio project's dashboard: its home on a phone, its plan and its finished steps before publishing",
};

// ---------------------------------------------------------------------------
// Solutions: one page per app type.

/** What a solution page says; its address, name and icon come from its kind (lib/app/kinds.ts). */
interface SolutionCopy {
  /** The kind (KINDS) the page is about. */
  kind: string;
  /** One line for cards. */
  summary: string;
  /** Who it's for. */
  audience: string;
  screens: AppScreen[];
  /** Where the content can come from. */
  sources: string[];
  highlights: { icon: IconName; title: string; text: string }[];
  /** What the app user can do, as short lines. */
  inTheApp: string[];
  /** What the business does in the dashboard or on its website. */
  forYou: string[];
  docs: { href: string; label: string }[];
  /** SEO: questions and answers shown on the page (and as FAQPage data). */
  faq?: { q: string; a: string }[];
  /** SEO: the page's own short name ("Delivery") when the kind's ("Delivery & couriers") reads badly in its titles. */
  pageName?: string;
  /** SEO: the page's address and key when it isn't the kind's ("university", a School project in university mode). */
  slug?: string;
}

export interface Solution extends SolutionCopy {
  /** /solutions/<id>: the kind's marketing slug. */
  id: string;
  /** The content key of the page's editable header (lib/content/site.ts). */
  contentKey: string;
  /** SEO: its translations' and header's key: the page's own slug, else the kind. */
  key: string;
  /** SEO: its demo's anchor on /demo or /demo/studio (the kind's demo, else the page's id). */
  demoSlug: string;
  /** 260.8 Whether there is a demo app to try (the car showroom had none: its page showed its templates instead; 278 it has, Majd Motors). */
  hasDemo: boolean;
  name: string;
  icon: IconName;
}

const SOLUTION_COPY: SolutionCopy[] = [
  {
    kind: "academy",
    summary: "Courses, lessons, quizzes, progress and certificates.",
    audience: "Online academies, training centres, coaches and schools that want a course app in their own name.",
    screens: ["academy-home", "academy-course", "academy-lesson"],
    sources: [
      "WordPress with Tutor LMS, LearnPress, LifterLMS, MasterStudy LMS, Sensei LMS, Masteriyo or LearnDash",
      "Teachable",
      "Thinkific",
      "Your own API",
      "No website: courses managed in the Yallapp dashboard",
    ],
    highlights: [
      {
        icon: "smart_display",
        title: "Protected video",
        text: "Uploaded videos play from links that expire, with a watermark of the student's number. Screenshots and screen recording are blocked on Android; on iOS the video hides while the screen is recorded.",
      },
      {
        icon: "code",
        title: "Lessons that look right",
        text: "Text, images, YouTube, Vimeo, embedded tools and code blocks are sized for the phone. Pages a phone can't show natively open exactly like your website, with the student signed in.",
      },
      {
        icon: "workspace_premium",
        title: "Quizzes, progress and certificates",
        text: "With a WordPress LMS, quizzes are graded by your LMS, progress syncs with your website, and certificates, reviews and questions to instructors appear when your LMS has them.",
      },
      {
        icon: "payments",
        title: "Selling courses the right way",
        text: "Free courses: one tap to enroll on Android and iOS. Turn on in-app purchases (Growth and up) and people buy your paid courses through Google Play and the App Store. Without them, paid courses are bought on Android and the iOS app shows no purchase buttons, as Apple's rules require.",
      },
    ],
    inTheApp: [
      "Browse and search courses by category",
      "Continue learning from where they stopped",
      "Watch lessons, open attachments and mark lessons complete",
      "Take quizzes and see results (WordPress LMS)",
      "Save courses to a wishlist, review courses and ask questions (WordPress LMS)",
      "Get notifications about new lessons and announcements",
    ],
    forYou: [
      "Keep managing courses where you do today, or add them in the dashboard",
      "Limit how many devices each student can use",
      "Add a student by phone number (courses managed in Yallapp)",
      "Send push notifications to your students",
    ],
    docs: [
      { href: "/docs/wordpress-plugin", label: "Install the WordPress plugin" },
      { href: "/docs/teachable", label: "Connect Teachable" },
      { href: "/docs/thinkific", label: "Connect Thinkific" },
      { href: "/docs/courses", label: "Courses without a website" },
    ],
    faq: [
      {
        q: "How do I turn my online courses into a mobile app?",
        a: "Choose the Academy type and connect what you use: the Yallapp plugin for Tutor LMS, LearnDash, LearnPress and the other course plugins on WordPress, or an API key for Teachable or Thinkific. Your courses, lessons and students' progress show in an app with your academy's name.",
      },
      {
        q: "Can I have a course app without a website?",
        a: "Yes. Add your courses, sections, lessons and quizzes on the dashboard's Courses page. A lesson's video comes from your Media library, YouTube, Vimeo or a video file's address, and students who finish a course get a certificate when you turn it on.",
      },
      {
        q: "Are my video lessons protected?",
        a: "Uploaded videos play from links that expire, with a watermark of the student's number. Screenshots and screen recording are blocked on Android; on iPhone the video hides while the screen is recorded.",
      },
      {
        q: "Can students buy courses in the app?",
        a: "Yes. With in-app purchases, on the plans that include them (see the Pricing page), they buy your paid courses through Google Play and the App Store. Without them, paid courses are bought on Android only, as Apple's rules require. Free courses take one tap on both.",
      },
    ],
  },
  {
    kind: "store",
    summary: "Products, cart, checkout and orders.",
    audience: "Online shops, florists, boutiques and brands that want their own mobile app for physical or digital products.",
    screens: ["store-home", "store-product", "store-cart"],
    sources: [
      "WordPress with WooCommerce",
      "Shopify",
      "ikas",
      "Ticimax",
      "IdeaSoft",
      "Wix",
      "Salla",
      "Zid",
      "Your own API",
      "No website: products managed in the Yallapp dashboard",
    ],
    highlights: [
      {
        icon: "shopping_cart",
        title: "A cart that stays honest",
        text: "The cart lives in the app and is priced against your shop each time, with current prices, stock and quantity limits.",
      },
      {
        icon: "payments",
        title: "Checkout you already trust",
        text: "Customers pay on your own checkout: WooCommerce, Shopify, ikas, Ticimax, IdeaSoft, Wix, Salla or Zid. Without a website, they pay by card on a secure iyzico, Kashier, Fawaterk, Stripe or PayPal page.",
      },
      {
        icon: "local_offer",
        title: "Built for gifts and flowers",
        text: "With WooCommerce, customers can pick a delivery date and add a gift message, with closed days and how far ahead set by you. Every store app can also have same-day delivery until your cut-off, delivery times, a gift checkout, card messages by occasion, flash sales and gift add-ons.",
      },
      {
        icon: "phone_iphone",
        title: "iOS-safe by design",
        text: "Physical goods sell on Android and iOS. Digital products sell only on Android, so your iPhone app follows Apple's rules.",
      },
    ],
    inTheApp: [
      "Browse categories, featured products, sale and new products",
      "Choose options and add to the cart",
      "Check out signed in, or as a guest when your shop allows it",
      "See their orders",
      "Get notifications about offers and new arrivals",
      "Choose the delivery day and time, send a gift with a card, and add a little more",
    ],
    forYou: [
      "Keep running your shop where you do today, or add products in the dashboard",
      "No website: set shipping fees, free shipping from an amount, stock and sale prices",
      "No website: see orders, mark them completed or refunded, get an email for each paid order",
      "Customers pay straight into your own payment account",
      "Delivery days and times, where you deliver and what it costs, card messages, flash sales and gift add-ons, whatever your shop is on",
    ],
    docs: [
      { href: "/docs/shopify", label: "Connect Shopify" },
      { href: "/docs/ikas", label: "Connect ikas" },
      { href: "/docs/wix", label: "Connect your Wix store" },
      { href: "/docs/salla", label: "Connect your Salla store" },
      { href: "/docs/zid", label: "Connect your Zid store" },
      { href: "/docs/store-orders", label: "Products, orders and shipping" },
      { href: "/docs/delivery-and-offers", label: "Delivery days, gifts and flash sales" },
      { href: "/docs/card-payments", label: "Card payments with iyzico, Kashier, Fawaterk, Stripe or PayPal" },
    ],
    faq: [
      {
        q: "How do I make a mobile app for my online store?",
        a: "Create your account, start a Store project and connect your shop as its content source: WooCommerce with the Yallapp plugin, or Shopify, ikas, Ticimax, IdeaSoft, Wix, Salla or Zid. Add your name, icon and colors, then build your app. On every plan we publish it for you on Google Play, and on the App Store when your plan includes the iPhone app.",
      },
      {
        q: "Does my WooCommerce or Shopify store stay as it is?",
        a: "Yes. You keep running it where you do today, and the app reads its products, prices and stock live. Customers pay on your store's own checkout.",
      },
      {
        q: "Can I have a store app without a website?",
        a: "Yes. Start your project without a website, then add your products, photos, prices and stock in its dashboard. Customers pay by card on a secure page of your provider: iyzico, Kashier, Fawaterk, Stripe or PayPal. Each paid order reaches you by email and on the Orders page.",
      },
      {
        q: "Can customers follow their orders in the app?",
        a: "They see their orders in the app. With WooCommerce, or products managed in Yallapp, they also get a notification when an order is completed or cancelled, and when its tracking is added.",
      },
    ],
  },
  {
    kind: "restaurant",
    summary: "A menu with options, pickup or delivery, and order tracking.",
    audience: "Restaurants, cafés, bakeries and kitchens that want their own branded ordering app, for pickup or delivery.",
    screens: ["restaurant-menu", "restaurant-dish", "restaurant-order"],
    sources: [
      "No website: the menu, opening hours, pickup and delivery managed in the Yallapp dashboard",
      "WordPress with WooCommerce (variations as options; pickup, delivery and the kitchen are in the dashboard only for now)",
    ],
    highlights: [
      {
        icon: "restaurant_menu",
        title: "A menu that reads like one",
        text: "Your categories as tabs at the top and every dish below them, with its photo, price and description.",
      },
      {
        icon: "tune",
        title: "Dishes the way people like them",
        text: "Sizes, sides, sauces and extras, each with its own price. You choose which ones must be picked and how many. Prices are always worked out by our server, never by the phone.",
      },
      {
        icon: "delivery_dining",
        title: "Pickup or delivery, now or later",
        text: "Your opening hours, preparation time, delivery fee, minimum order and the districts you deliver to. When you're closed, the app says when you open and takes orders for later.",
      },
      {
        icon: "skillet",
        title: "A kitchen screen",
        text: "New orders on your Kitchen page with what was chosen. Mark them preparing, ready, out for delivery and completed: each step reaches the customer's phone.",
      },
    ],
    inTheApp: [
      "Browse the menu by category",
      "Choose a dish's options and see the price change",
      "Order for pickup or delivery, as soon as possible or for a time later",
      "Pay by card on a secure iyzico, Kashier, Fawaterk, Stripe or PayPal page, on Android and iPhone",
      "Follow the order's steps and get a notification at each one",
    ],
    forYou: [
      "Your dishes, their options and prices, photos and categories",
      "Opening hours, preparation time, pickup address, delivery fee, minimum order and delivery areas",
      "The Kitchen page: new orders with their options, and a button for each next step",
      "An email for each paid order",
      "Customers pay straight into your own payment account",
    ],
    docs: [
      { href: "/docs/restaurants", label: "Restaurants and cafés: menu, delivery, kitchen" },
      { href: "/docs/card-payments", label: "Card payments with iyzico, Kashier, Fawaterk, Stripe or PayPal" },
    ],
    faq: [
      {
        q: "How do I get an ordering app for my restaurant?",
        a: "Create your account and start a Restaurant & café project; you don't need a website. Add your dishes with their options and prices, set your opening hours, pickup and delivery, and build your app. On every plan we publish it for you on Google Play, and on the App Store when your plan includes the iPhone app.",
      },
      {
        q: "Can customers order pickup and delivery from the same app?",
        a: "Yes, as you set them: pickup with your address, and delivery with its fee, a minimum order and the districts or postcodes you deliver to. When you're closed, the app says when you open, and can take orders for later.",
      },
      {
        q: "How do orders reach the kitchen?",
        a: "Paid orders appear on the Kitchen page with what was chosen, pickup or delivery, the time and the address, and you get an email for each one. One button moves an order on: preparing, ready, out for delivery, completed. The customer gets a notification at each step.",
      },
      {
        q: "How do customers pay, and where does the money go?",
        a: "By card, on a secure page of your provider: iyzico, Kashier, Fawaterk, Stripe or PayPal, on Android and iPhone. The money goes straight into your own payment account.",
      },
    ],
  },
  {
    kind: "bookings",
    summary: "Services, staff, free times and appointments.",
    audience: "Salons, clinics, studios, consultants and anyone who takes appointments.",
    screens: ["bookings-services", "bookings-slots"],
    sources: [
      "WordPress with Amelia, BookingPress or LatePoint",
      "SimplyBook.me",
      "Your own API",
      "No website: services and team managed in the Yallapp dashboard",
    ],
    highlights: [
      {
        icon: "schedule",
        title: "Real free times",
        text: "Free times come from your booking system, in your business's time zone, with working hours, days off and existing appointments taken into account.",
      },
      {
        icon: "event",
        title: "Your rules apply",
        text: "Bookings go through your booking system, so its emails, approvals and calendar sync work as usual. Without a website, you set the rules in the dashboard.",
      },
      {
        icon: "person",
        title: "Pick a person or anyone",
        text: "Customers choose who they'd like to see, or the first person free.",
      },
      {
        icon: "notifications",
        title: "Fewer no-shows",
        text: "Customers see their appointments in the app and can cancel up to the time you allow.",
      },
    ],
    inTheApp: [
      "Browse services by category, with prices and durations",
      "Pick a day and a free time",
      "Book with an optional note",
      "See, and cancel when allowed, their appointments",
    ],
    forYou: [
      "Keep your booking plugin or SimplyBook.me, or set everything up in the dashboard",
      "No website: your team, the services each person provides, working hours and days off",
      "No website: approve, reject, cancel, mark done or no-show, and get an email for each booking",
      "Payment happens at your business; the app never takes payment for an appointment",
    ],
    docs: [
      { href: "/docs/wordpress-plugin", label: "Install the WordPress plugin" },
      { href: "/docs/simplybook", label: "Connect SimplyBook.me" },
      { href: "/docs/bookings", label: "Services, team and appointments" },
    ],
  },
  {
    kind: "clinic",
    summary: "Doctors, visits, an intake form and doctor profiles.",
    audience: "Family practices, dentists, physiotherapists, therapists and other clinics that see patients by appointment.",
    screens: ["clinic-doctor", "clinic-intake"],
    sources: [
      "No website: doctors, services and the intake form managed in the Yallapp dashboard",
      "WordPress with Amelia, BookingPress or LatePoint (without the intake form for now)",
      "SimplyBook.me (without the intake form for now)",
      "Your own API",
    ],
    highlights: [
      {
        icon: "assignment",
        title: "An intake form before the visit",
        text: "Ask what you need to know before a visit: short or long answers, a date, or a choice from a list. Patients answer when they book, and you choose which questions must be answered.",
      },
      {
        icon: "lock",
        title: "Answers only your clinic sees",
        text: "Intake answers are visible only to the patient, in their visits, and to your clinic, on your dashboard. They're never put in emails or notifications.",
      },
      {
        icon: "stethoscope",
        title: "Doctor profiles",
        text: "Each doctor's role, specialties, the languages they speak and a few lines about them, so patients can choose who they'd like to see.",
      },
      {
        icon: "schedule",
        title: "Real free times",
        text: "Each doctor's working hours, days off and visits decide the free times, in your clinic's time zone. Two visits never overlap.",
      },
    ],
    inTheApp: [
      "Browse services and doctors, with prices and durations",
      "Read a doctor's profile: specialties, languages and an introduction",
      "Pick a day and a free time with a chosen doctor, or the first one free",
      "Answer the intake questions when booking",
      "See their visits with their answers, and cancel when allowed",
    ],
    forYou: [
      "Your doctors, the services each one provides, working hours and days off",
      "Your intake questions, in the order you choose",
      "Each visit with the patient's answers on the Visits page: approve, cancel, mark done or no-show",
      "An email for each new visit, without the answers in it",
      "Payment happens at your clinic; the app never takes payment for a visit",
    ],
    docs: [
      { href: "/docs/clinics", label: "Clinics: doctors, visits and the intake form" },
      { href: "/docs/bookings", label: "Services, team and appointments" },
    ],
  },
  {
    kind: "fitness",
    summary: "Class timetables, booking a spot, and memberships.",
    audience: "Gyms, yoga and pilates studios, spin and boxing clubs, and coaches who run group classes.",
    screens: ["fitness-timetable", "fitness-membership"],
    sources: [
      "No website: classes, coaches, the weekly timetable and membership plans managed in the Yallapp dashboard",
      "WordPress with Amelia, BookingPress or LatePoint, for personal sessions (classes and memberships are for gyms without a website for now)",
    ],
    highlights: [
      {
        icon: "schedule",
        title: "A weekly timetable",
        text: "Set each class once: the day, the time, the coach and how many spots. The app shows the next eight weeks, and you see who's coming to each class.",
      },
      {
        icon: "groups",
        title: "Never overbooked",
        text: "A spot is booked only while one is left, even when many members book at the same moment. Members give their spot back up to the time you choose.",
      },
      {
        icon: "card_membership",
        title: "Memberships and class packs",
        text: "Monthly, three-month or yearly plans with unlimited classes or a number of them, and class packs. Members pay by card on your payment page, on Android and iPhone.",
      },
      {
        icon: "notifications",
        title: "Members told at once",
        text: "Call a class off and everyone who booked it gets a notification in the app, with their spot and class credit back.",
      },
    ],
    inTheApp: [
      "See the week's classes day by day, with the coach and the spots left",
      "Book a spot in a tap, and cancel it when allowed",
      "Buy a membership or a class pack, and see the classes left",
      "Book a personal session with a coach at a free time",
    ],
    forYou: [
      "Your classes and coaches, and personal sessions with each coach's hours",
      "Your weekly timetable, with who's coming to each class",
      "Your membership plans, and whether classes need one",
      "Who has which membership, adding classes or a membership paid at your desk",
      "Card payments through iyzico, Kashier, Fawaterk, Stripe or PayPal, into your own account",
    ],
    docs: [
      { href: "/docs/fitness", label: "Gyms and studios: timetable, classes and memberships" },
      { href: "/docs/bookings", label: "Services, team and appointments" },
      { href: "/docs/card-payments", label: "Card payments with iyzico, Kashier, Fawaterk, Stripe or PayPal" },
    ],
  },
  {
    // 84.1 Services and companies.
    kind: "services",
    summary: "Your services, your team and your offers, booked in the app.",
    audience: "Cleaning and repair companies, home and beauty services, consultancies, agencies and other service businesses.",
    screens: ["bookings-services", "bookings-slots"],
    sources: [
      "WordPress with Amelia, BookingPress or LatePoint",
      "SimplyBook.me",
      "Your own API",
      "No website: services and team managed in the Yallapp dashboard",
    ],
    highlights: [
      {
        icon: "info",
        title: "Pages about your company",
        text: "The ready-made designs come with an About us page and an Offers page as well as the home page, so people see who you are and what's on offer before they book.",
      },
      {
        icon: "schedule",
        title: "Real free times",
        text: "Free times come from your booking system, or from your team's hours in the dashboard, in your business's time zone. Two bookings never overlap.",
      },
      {
        icon: "groups",
        title: "The people behind your work",
        text: "Show your team, and let customers pick who they'd like or the first person free.",
      },
      {
        icon: "notifications",
        title: "Offers that reach people",
        text: "Put your offers on their own page, and send one as a notification to everyone using your app.",
      },
    ],
    inTheApp: [
      "Read about your company and your offers",
      "Browse your services with prices and durations",
      "Pick a day and a free time, with an optional note",
      "See, and cancel when allowed, their bookings",
    ],
    forYou: [
      "Start from one of three designs for service companies, then edit every page",
      "Keep your booking plugin or SimplyBook.me, or set everything up in the dashboard",
      "Approve, cancel or mark bookings done in the dashboard, with an email for each booking",
      "Payment happens at your business; the app never takes payment for a booking",
    ],
    docs: [
      { href: "/docs/bookings", label: "Services, team and appointments" },
      { href: "/docs/simplybook", label: "Connect SimplyBook.me" },
    ],
  },
  {
    kind: "real_estate",
    summary: "Listings with search, filters, favorites and messages.",
    audience: "Real estate offices and agents who sell or rent properties.",
    screens: ["realestate-search", "realestate-listing", "realestate-search-ar"],
    sources: ["No website needed: listings managed in the Yallapp dashboard"],
    highlights: [
      {
        icon: "search",
        title: "Search that finds the right home",
        text: "Filters for buying or renting, property type, price, rooms, area and place, with sorting and pages of results.",
      },
      {
        icon: "image",
        title: "Listings that sell",
        text: "Ordered photos, a video link, features, a map position and similar listings on every property.",
      },
      {
        icon: "favorite",
        title: "Favorites",
        text: "People save the homes they like and come back to them.",
      },
      {
        icon: "chat",
        title: "Messages to your office",
        text: "People message your office about a listing. You answer on the Inquiries page and your reply reaches their phone as a notification.",
      },
    ],
    inTheApp: [
      "Search with filters and sort the results",
      "See photos, details, features and the map position",
      "Save favorites",
      "Message your office and read your answers",
    ],
    forYou: [
      "Add properties as drafts, publish, feature or archive them",
      "Set your contact details, currency and area unit",
      "Turn messages on or off",
      "Get an email for each new message",
    ],
    docs: [{ href: "/docs/real-estate", label: "Listings and inquiries" }],
  },
  {
    kind: "news",
    summary: "Articles, sections, search and breaking-news alerts.",
    audience: "News sites, local papers, magazines and blogs.",
    screens: ["news-home", "news-article"],
    sources: [
      "WordPress posts, with the Yallapp plugin",
      "Any website's RSS or Atom feed",
      "Your own API",
      "No website: articles written in the Yallapp dashboard",
    ],
    highlights: [
      {
        icon: "newspaper",
        title: "A front page in your pocket",
        text: "Top stories, the latest articles and a row per section, with search across everything you've published.",
      },
      {
        icon: "notifications",
        title: "Breaking news",
        text: "Push the stories that matter to your readers' phones: automatically for new WordPress posts, or with one tick when you publish in the dashboard.",
      },
      {
        icon: "smart_display",
        title: "Articles that look right",
        text: "Pictures, YouTube and Vimeo videos and embeds are sized for the phone, the same way lessons are in academy apps.",
      },
      {
        icon: "bookmark",
        title: "Saved for later",
        text: "Readers save articles on their phone and share any of them in a tap.",
      },
    ],
    inTheApp: [
      "Read the top stories and the latest articles",
      "Browse sections and search every article",
      "Save articles to read later and share them",
      "Get breaking news as notifications",
    ],
    forYou: [
      "Keep publishing on WordPress or any site with a feed, or write in the dashboard",
      "No website: drafts, pictures, sections, publish and unpublish",
      "Choose whether articles show their author and date",
      "Reading is free: no paywalls or in-app purchases to set up",
    ],
    docs: [{ href: "/docs/news", label: "News and blog apps" }],
  },
  {
    kind: "events",
    summary: "Event listings, free sign-ups and paid tickets with QR codes.",
    audience: "Culture centres, venues, theatres, clubs, festivals and organisers of workshops and talks.",
    screens: ["events-list", "events-ticket"],
    sources: ["No website: events and tickets managed in the Yallapp dashboard"],
    highlights: [
      {
        icon: "calendar_month",
        title: "Your programme in a list and a calendar",
        text: "Upcoming events with their pictures, dates, venue and prices, filters by category and a calendar to pick a day.",
      },
      {
        icon: "confirmation_number",
        title: "Free sign-ups and paid tickets",
        text: "Free tickets in a tap. Paid tickets are paid by card on a secure page and issued once the payment is confirmed. Places never sell twice.",
      },
      {
        icon: "qr_code_scanner",
        title: "Check-in at the door",
        text: "Every ticket has a QR code that works without a connection. Scan it with a phone's camera on the Check-in page, or type its code: each ticket gets in once.",
      },
      {
        icon: "notifications",
        title: "Ticket holders hear about changes",
        text: "Move an event or cancel it, and everyone holding a ticket gets a notification.",
      },
    ],
    inTheApp: [
      "Browse upcoming events, by category or on a calendar",
      "Get free tickets or buy paid ones",
      "Keep every ticket and its QR code in My tickets, also offline",
      "Add an event to their calendar and find the venue on a map",
    ],
    forYou: [
      "Events with pictures, a venue or an online link, and ticket types with their own prices and limits",
      "Sales and attendees per event, with a CSV export",
      "Check tickets at the door with a phone, no app to install",
      "Card payments into your own iyzico, Kashier, Fawaterk, Stripe or PayPal account",
    ],
    docs: [{ href: "/docs/events", label: "Events and tickets" }],
  },
  {
    kind: "charity",
    summary: "Campaigns with progress, donations and receipts.",
    audience: "Charities, food banks, foundations, mosques and community groups.",
    screens: ["charity-home", "charity-campaign"],
    sources: ["No website: campaigns written in the Yallapp dashboard", "Donations paid into your own iyzico, Kashier, Fawaterk, Stripe or PayPal account"],
    highlights: [
      {
        icon: "campaign",
        title: "Campaigns people follow",
        text: "Each campaign has its story, pictures, a goal and a progress bar that moves as donations are confirmed.",
      },
      {
        icon: "payments",
        title: "Every gift goes to you",
        text: "Donations are paid on a secure page into your own iyzico, Kashier, Fawaterk, Stripe or PayPal account. Yallapp never touches the money.",
      },
      {
        icon: "receipt_long",
        title: "Receipts without paperwork",
        text: "Each donor gets a receipt by email and finds every donation under My donations in the app.",
      },
      {
        icon: "notifications",
        title: "Tell donors what happened",
        text: "Send an update to the people who gave to a campaign: it lands in their app and, if they allow it, on their phone.",
      },
    ],
    inTheApp: [
      "Browse campaigns and see how close each is to its goal",
      "Choose an amount, give anonymously and leave a message",
      "Donate on your secure donation page (on iPhone, in the browser)",
      "See past donations and their receipts",
    ],
    forYou: [
      "Write campaigns with a goal, suggested amounts and an end date",
      "Publish, close and feature campaigns",
      "See every donation and export them as a spreadsheet",
      "A donor list with what each person gave",
    ],
    docs: [{ href: "/docs/donations", label: "Charity and donation apps" }],
  },
];

/** 20 One page per kind that has copy, named and addressed by the registry. */
export const SOLUTIONS: Solution[] = SOLUTION_COPY.map((copy) => {
  const kind = kindById(copy.kind);
  if (!kind) throw new Error(`Unknown kind ${copy.kind}`);
  return { ...copy, id: kind.marketing.slug, contentKey: `solution-${kind.marketing.slug}`, key: copy.kind, demoSlug: kind.marketing.slug, hasDemo: true, name: kind.name, icon: kind.marketing.icon };
});

/**
 * SEO: pages for Yallapp Studio's own kinds of business, in the same design as the others.
 * They aren't counted with the regular kinds (home, solutions list) while those kinds are
 * Studio's only; each has its own address under /solutions.
 */
const STUDIO_SOLUTION_COPY: SolutionCopy[] = [
  {
    kind: "delivery",
    pageName: "Delivery",
    summary: "Parcels sent, tracked live and delivered, with an app for your couriers.",
    audience: "Courier, shipping and delivery companies, and shops that deliver their own orders.",
    // 130.49 Sahm Express as it is now, its Signature look A: the home, the parcel on its way and the courier's job.
    screens: ["sahm-home", "sahm-tracking", "sahm-job"],
    sources: ["No website: services, prices, couriers and shipments managed in Yallapp Studio"],
    highlights: [
      {
        icon: "local_shipping",
        title: "Yallapp Courier for your couriers",
        text: "Your couriers work in Yallapp Courier, one app for every company that added them, or in a courier app under your own name. Yallapp Courier is on Google Play, and it's coming to the App Store.",
      },
      {
        icon: "map",
        title: "Live tracking on the map",
        text: "While a parcel is on the way and the courier has the job open, the customer sees where it is on the map. Nothing is shared when the courier's app is closed.",
      },
      {
        icon: "payments",
        title: "The cash to collect",
        text: "Customers pay by card through your own payment page, or in cash. The courier sees the amount to collect on the job.",
      },
      {
        icon: "my_location",
        title: "Places found in seconds",
        text: "Customers search for a place by name, or tap My location and the address is filled in. A pasted maps link works too.",
      },
      {
        icon: "notifications",
        title: "Notifications at every step",
        text: "Customers hear when their parcel is picked up, on the way and delivered. Couriers hear about new jobs and changes to theirs.",
      },
    ],
    inTheApp: [
      "Send a parcel: the service, the pickup, the drop-off, the recipient and the parcel",
      "Find a place by name, with My location or with a maps link",
      "See the price as they type, then pay by card or in cash",
      "Follow each shipment's stages, and the courier on the map",
      "Pay for or cancel a shipment from My shipments",
      "Get a notification at every step",
    ],
    forYou: [
      "Shipments: give one to a courier, move it on or cancel it",
      "Couriers: add them by mobile number or email, and see who is on duty",
      "Prices by distance, by area or fixed, and the ways customers pay",
      "Jobs you give, or taken by the first courier who accepts",
      "Where your couriers work: Yallapp Courier or a courier app under your name",
    ],
    docs: [
      { href: "/docs/yallapp-courier", label: "Yallapp Courier for your couriers" },
      { href: "/docs/yallapp-studio", label: "Yallapp Studio" },
    ],
    faq: [
      {
        q: "How does a courier tracking app work?",
        a: "The customer sends a parcel in your app, and a courier takes the job in theirs. While the parcel is on the way and the courier has the job open, the customer follows it on the map, with a notification at every step. You run the shipments, couriers and prices from one dashboard. It comes on the plans that include delivery: see the Pricing page.",
      },
      {
        q: "Do my couriers need an app of their own?",
        a: "No. They can use Yallapp Courier, Yallapp's app for the couriers of every company on Yallapp, or a courier app built under your company's name. You choose in Delivery settings, under Where couriers work.",
      },
      {
        q: "When can couriers download Yallapp Courier?",
        a: "Yallapp Courier is on Google Play now, and it's coming to the App Store. Until then, couriers with an iPhone can use a courier app built under your company's name.",
      },
      {
        q: "Does the customer see the courier all the time?",
        a: "Only while their parcel is on the way and the courier has the job open. The last position is shown for 10 minutes, and nothing is shared when the courier's app is closed.",
      },
      {
        q: "How do customers pay?",
        a: "By card through your own payment page, or in cash to the courier, as you choose in Delivery settings.",
      },
      {
        q: "Is a delivery app a Yallapp Studio project?",
        a: "Yes. Delivery apps are made in Yallapp Studio and have Studio's own plans.",
      },
    ],
  },
  {
    kind: "food",
    pageName: "Food delivery",
    summary: "Restaurants, their menus, orders and couriers, in one food delivery app.",
    audience: "Food delivery companies, and groups of restaurants that deliver.",
    // 130.49 Sofra Eats as it is now, its Signature look A.
    screens: ["sofra-home", "sofra-menu", "sofra-order"],
    sources: ["No website: restaurants, menus, couriers and orders managed in Yallapp Studio"],
    highlights: [
      {
        icon: "restaurant",
        title: "Many restaurants, one app",
        text: "Each restaurant with its hours, its menu and the choices on its dishes. Customers filter the restaurants and order from one at a time.",
      },
      {
        icon: "storefront",
        title: "A tab for each restaurant",
        text: "The restaurant's staff get new orders with a sound, accept them with a time, turn them down, mark them ready, and set the restaurant open or busy.",
      },
      {
        icon: "map",
        title: "The courier on the map",
        text: "While an order is on its way, the customer follows the courier on the map with the pickup, the drop-off, the route and the time left.",
      },
      {
        icon: "payments",
        title: "Cash or card, and statements",
        text: "Customers pay by card or in cash. You set each restaurant's commission and see its statement.",
      },
      {
        icon: "my_location",
        title: "The address in a tap",
        text: "Customers tap My location and the address is filled in, or search for a place by name.",
      },
    ],
    inTheApp: [
      "Browse and filter the restaurants",
      "Open a restaurant's menu and choose each dish's options",
      "Fill the cart and check out, by card or in cash",
      "Fill the address with My location or a place's name",
      "Follow the order's stages, and the courier on the map",
      "Rate the order",
    ],
    forYou: [
      "Restaurants: their details, hours, menu, staff and commission",
      "Food orders, and a statement for each restaurant",
      "Couriers and the delivery settings, shared with delivery apps",
      "A separate app for your couriers, under your name",
    ],
    docs: [
      { href: "/docs/yallapp-studio", label: "Yallapp Studio" },
    ],
    faq: [
      {
        q: "Can each restaurant handle its own orders?",
        a: "Yes. The restaurant's staff have a Restaurant tab: new orders arrive with a sound, and they accept with a time, turn down, mark ready, or set the restaurant open or busy.",
      },
      {
        q: "Who delivers the orders?",
        a: "Your couriers, in their own app under your company's name. They get the job, the route and the cash to collect.",
      },
      {
        q: "Does the customer see the courier?",
        a: "Yes, while the order is on its way: the courier on the map with the pickup, the drop-off, the route and the time left.",
      },
      {
        q: "How do customers pay?",
        a: "By card or in cash, as you choose for your app.",
      },
      {
        q: "Is a food delivery app a Yallapp Studio project?",
        a: "Yes. Food delivery apps are made in Yallapp Studio and have Studio's own plans.",
      },
    ],
  },
  {
    // 115.13 The multi-vendor project (the marketplace kind). Public pages never call it a marketplace (phase 72).
    kind: "marketplace",
    slug: "multi-vendor",
    pageName: "Multi-vendor",
    summary: "Restaurants, supermarkets and shops in one delivery app, each with its own panel, under your name.",
    audience: "Companies that run a delivery app for many restaurants, supermarkets and shops, in any country and currency.",
    // 130.49 Zad as it is now, its Signature look A.
    screens: ["zad-home", "zad-market", "zad-tracking"],
    sources: ["No website: places, menus, catalogs, couriers and orders managed in Yallapp Studio and the places' own panel"],
    highlights: [
      {
        icon: "storefront",
        title: "Restaurants, supermarkets and shops",
        text: "Each place with its hours, its menu or catalog, and its delivery. Supermarkets sell by the piece or by weight, with departments, aisles and substitutes.",
      },
      {
        icon: "inventory_2",
        title: "A panel for every place",
        text: "Each place signs in to its own panel on the web: live orders with a sound, the menu and stock, imports from Excel or CSV, photos, staff, statements and its own offers.",
      },
      {
        icon: "two_wheeler",
        title: "Your couriers or the place's own",
        text: "Each place chooses: your couriers, followed live on the map, or its own delivery with its own fee, fixed or by the kilometre. Pick-up and orders for later too.",
      },
      {
        icon: "support_agent",
        title: "Support and complaints are yours",
        text: "Places never get the customers' contact details. Customers talk to your support in the app and can complain about an order until 48 hours after it arrives. Your team decides each case.",
      },
      {
        icon: "receipt_long",
        title: "Every place's account, worked out",
        text: "Sales before and after discounts, who paid each discount, each place's commission and tax, delivery and refunds, in statements you export as Excel, CSV or PDF.",
      },
      {
        icon: "local_offer",
        title: "Coupons, a wallet and a delivery club",
        text: "Your coupons and the places' own, credit in the customer's wallet, and a club with free or cheaper delivery, at the prices you set.",
      },
    ],
    inTheApp: [
      "Browse restaurants, supermarkets and shops, with offers and filters",
      "Order dishes with their options, or groceries by the piece or by weight",
      "Choose delivery or pick-up, now or for later",
      "Pay in cash, by card, or with Apple Pay or Google Pay where your payment provider offers them",
      "Follow the order on the map or by its steps",
      "Use coupons, the wallet and the delivery club",
      "Talk to your support and complain about an order",
    ],
    forYou: [
      "Places: approve them from your joining form, then set each one's commission and tax",
      "All orders across your places, and every place's statement",
      "The complaints queue, with refunds to the card, the wallet or a coupon",
      "Coupons, automatic offers and the delivery club's plans",
      "Couriers, delivery fees and how customers pay",
      "Whether every product needs a photo before customers see it",
    ],
    docs: [
      { href: "/docs/multi-vendor", label: "Multi-vendor apps" },
      { href: "/docs/yallapp-studio", label: "Yallapp Studio" },
    ],
    faq: [
      {
        q: "Can each restaurant or shop manage its own orders?",
        a: "Yes. Each place has its own panel on the web: new orders arrive with a sound, it accepts them with a time, prepares them and marks them ready, and keeps its menu, stock and offers up to date.",
      },
      {
        q: "Can customers contact a restaurant directly?",
        a: "No. Places never see the customers' phone numbers or emails. Customers reach your support in the app, and your team handles every complaint.",
      },
      {
        q: "Who delivers the orders?",
        a: "Each place chooses: your couriers, whom the customer follows on the map, or its own delivery with its own fee. Customers can also pick up.",
      },
      {
        q: "How do restaurants and shops join?",
        a: "You build a joining form and send its link. Places fill it in with their details and logo, and you approve or decline each one.",
      },
      {
        q: "Who receives the customers' payments?",
        a: "You do, in your own payment account or as cash to the courier. How you settle with each place is between you. The statements work out each place's share for you.",
      },
      {
        q: "Is a multi-vendor app a Yallapp Studio project?",
        a: "Yes. It is made in Yallapp Studio and has Studio's own plans.",
      },
    ],
  },
  {
    kind: "rides",
    pageName: "Ride and taxi",
    summary: "Riders ask for a ride on the map, drivers take it, and both follow it live.",
    audience: "Taxi and ride hailing companies that want an app in their own name.",
    // 130.49 Masar Rides and Lamha Taxi as they are now, their Signature looks A.
    screens: ["masar-home", "lamha-home", "lamha-ride"],
    sources: ["No website: vehicle types, fares, drivers and rides managed in Yallapp Studio"],
    highlights: [
      {
        icon: "map",
        title: "The map is home",
        text: "Riders start from \"Where to?\", move the pickup on the map, and see the route with each vehicle type's fare before they ask.",
      },
      {
        icon: "local_taxi",
        title: "Taxis around, live",
        text: "For a taxi company, riders see the taxis around them on the map, and follow the driver coming and then the trip.",
      },
      {
        icon: "directions_car",
        title: "An app for your drivers",
        text: "Drivers go online, get one offer at a time with the seconds left, accept or decline, follow each stage with the rider's code, see the cash to collect and their earnings.",
      },
      {
        icon: "my_location",
        title: "Places found in seconds",
        text: "Riders search for a place by name, or tap My location and the pickup's address is filled in.",
      },
      {
        icon: "verified_user",
        title: "Safer rides",
        text: "The driver's car and a code to check, sharing the ride, and an emergency button during the trip.",
      },
    ],
    inTheApp: [
      "Choose where to: by name, with My location, a maps link or on the map",
      "Ride now or later",
      "Pick a vehicle type, with its fare and how soon",
      "Follow the driver coming, with the car and the code",
      "Pay a card ride, or pay the driver in cash, then rate",
      "See my rides, share a ride, and use the emergency button",
    ],
    forYou: [
      "Rides: the drivers online now, give a ride to a driver, cancel",
      "Drivers: their documents, approve, suspend",
      "Vehicle types and their fares, areas and promo codes",
      "Statements and the company's share",
      "A separate app for your drivers, under your name",
    ],
    docs: [
      { href: "/docs/yallapp-studio", label: "Yallapp Studio" },
    ],
    faq: [
      {
        q: "How do I get a white-label taxi app for my company?",
        a: "You make it in Yallapp Studio, with your company's name, icon and colors: one app for your riders and a separate one for your drivers. Set your vehicle types, fares and areas, approve your drivers, then build both apps. It comes on the plans that include rides: see the Pricing page.",
      },
      {
        q: "Do drivers use a separate app?",
        a: "Yes. Your drivers have their own app under your company's name, with their offers, rides and earnings.",
      },
      {
        q: "Is the driver's position shared all the time?",
        a: "No. A driver's position is sent while they are online with the app's screen open.",
      },
      {
        q: "How are fares set?",
        a: "You set each vehicle type's fare in Vehicle types and fares, with your areas and promo codes. Riders see the fare before they ask.",
      },
      {
        q: "How do riders pay?",
        a: "By card or in cash to the driver, as you choose.",
      },
      {
        q: "Is a rides or taxi app a Yallapp Studio project?",
        a: "Yes. Ride hailing and taxi apps are made in Yallapp Studio and have Studio's own plans.",
      },
    ],
  },
  {
    kind: "school",
    summary: "The timetable, homework, attendance, parents and teachers, in your school's app.",
    audience: "Schools, with their students, parents, teachers and staff.",
    // 130.49 Nakhla School as it is now, its Signature look A.
    screens: ["nakhla-home", "nakhla-parent", "nakhla-classroom"],
    sources: ["No website: classes, people and the school day managed in Yallapp Studio"],
    highlights: [
      {
        icon: "groups",
        title: "An app for families, an app for staff",
        text: "Students and parents use your school's app; teachers, office staff and bus crews work in its staff app, in the same bundle, signing in with the number you added. Parents switch between their children with one account.",
      },
      {
        icon: "qr_code_2",
        title: "Check in at the gate",
        text: "Students, teachers and staff check in and out with the gate's code, which changes every 30 seconds, so an old photo of it doesn't work.",
      },
      {
        icon: "child_care",
        title: "The parents' area",
        text: "Each child's day at a glance: check-in times, lessons, homework due, the latest grades, the bus and library books, and messages with teachers when the school allows them.",
      },
      {
        icon: "directions_bus",
        title: "The bus and the library",
        text: "Parents follow the school bus on the map and are told when it's near. Books are reserved from the app and read as e-books.",
      },
      {
        icon: "payments",
        title: "Fees and salaries, recorded by hand",
        text: "Fees and receipts in the app. Salaries are recorded as paid in cash or by bank transfer, never through a payment gateway.",
      },
    ],
    inTheApp: [
      "The timetable, announcements and the school's calendar",
      "Homework, and handing it in",
      "Grades, attendance and the exams' timetable",
      "Check in and out with the gate's code",
      "Library books and the school bus",
      "Messages with teachers, when the school allows them",
    ],
    forYou: [
      "The school's structure and people, imported from a sheet",
      "Timetable, attendance, homework and grades",
      "Fees and receipts",
      "The calendar, exams and behaviour",
      "Staff, leave requests and salaries recorded by hand",
      "Bus routes and the library",
    ],
    docs: [
      { href: "/docs/yallapp-studio", label: "Yallapp Studio" },
    ],
    faq: [
      {
        q: "Can my school have its own app for parents?",
        a: "Yes, in your school's name. Parents follow each child's timetable, homework, grades, attendance, fees and bus, students see their own day, and teachers and staff work in a staff app. It comes on the plans that include schools: see the Pricing page.",
      },
      {
        q: "Can parents with several children use one account?",
        a: "Yes. A parent switches between their children in the app and sees each child's day.",
      },
      {
        q: "How does checking in at the gate work?",
        a: "The gate shows a code that changes every 30 seconds. Students, teachers and staff scan it or type it in the app; an old code doesn't work.",
      },
      {
        q: "Can parents message teachers?",
        a: "When the school allows it: a parent only with their children's teachers, and a student only with their own.",
      },
      {
        q: "Are salaries paid through the app?",
        a: "No. Salaries are recorded by hand as paid in cash or by bank transfer, never through a payment gateway.",
      },
      {
        q: "Is a school app a Yallapp Studio project?",
        a: "Yes. School apps are made in Yallapp Studio and have Studio's own plans.",
      },
    ],
  },
  {
    kind: "school",
    slug: "university",
    pageName: "University",
    summary: "Faculties, programs, course registration and results by term, in your university's app.",
    audience: "Universities, colleges and institutes.",
    // 130.49 Nakhla School as it is now, its looks A and B.
    screens: ["nakhla-home", "school-sig-b-home", "nakhla-classroom"],
    sources: ["No website: faculties, programs, courses and terms managed in Yallapp Studio"],
    highlights: [
      {
        icon: "apartment",
        title: "Faculties, departments and programs",
        text: "Each program with its degree, the credits to graduate, its years, the credits allowed each term and its study plan.",
      },
      {
        icon: "event_available",
        title: "Registration in the app",
        text: "Students register for sections with the seats left, lectures that don't clash, prerequisites passed and their program's credits, with a waiting list for full sections.",
      },
      {
        icon: "task_alt",
        title: "Advisors who approve",
        text: "Each registration goes to the student's advisor, who approves it or sends it back with a note. Students drop courses until the term's date.",
      },
      {
        icon: "workspace_premium",
        title: "Results by term",
        text: "Results by term with the term and cumulative GPA, the transcript in the app and as a PDF, and the study plan done, in progress and left.",
      },
      {
        icon: "groups",
        title: "Lecturers, staff and parents",
        text: "Lecturers take each lecture's attendance and enter grades. Parents see their child's results, read only.",
      },
    ],
    inTheApp: [
      "Register for courses in the term's window",
      "See the seats left and join a waiting list",
      "The week's lectures as a timetable",
      "Results by term, with the GPA",
      "The transcript, and the study plan done and left",
      "The university's news and fees",
    ],
    forYou: [
      "Faculties, departments and programs, with their study plans",
      "Courses and their prerequisites, imported from a sheet",
      "Terms, sections, lecturers and seats",
      "Each student's program and advisor",
      "Published results and transcripts",
    ],
    docs: [
      { href: "/docs/yallapp-studio", label: "Yallapp Studio" },
    ],
    faq: [
      {
        q: "Can students register for courses in the app?",
        a: "Yes, in the term's registration window: with the seats left, no clashing lectures, the prerequisites passed and their program's credits.",
      },
      {
        q: "What happens when a section is full?",
        a: "Students join a waiting list, and the first one who fits takes a freed seat.",
      },
      {
        q: "Who approves a registration?",
        a: "The student's advisor, who approves it or sends it back with a note. The office can also add and drop courses.",
      },
      {
        q: "Can students get their transcript?",
        a: "Yes, in the app and as a PDF, with the term and cumulative GPA.",
      },
      {
        q: "Is a university app a Yallapp Studio project?",
        a: "Yes. It's a School project in university mode, made in Yallapp Studio, with Studio's own plans.",
      },
    ],
  },
  {
    kind: "instructors",
    pageName: "Academy with many teachers",
    summary: "Many teachers, their courses and their students, in one academy app.",
    audience: "Academies and training centres that work with many teachers.",
    // 130.49 Rawaq Academy as it is now, its Signature look A.
    screens: ["rawaq-home", "rawaq-teacher", "rawaq-desk"],
    sources: ["No website: teachers, courses and their shares managed in Yallapp Studio"],
    highlights: [
      {
        icon: "person",
        title: "A page for each teacher",
        text: "About the teacher, their courses, students, followers and reviews. Students follow teachers and rate them in one of their courses.",
      },
      {
        icon: "edit",
        title: "A teachers' app",
        text: "Teachers build their courses in their own staff app, in the same bundle: sections and lessons with a video link, an uploaded video or PDF, or text. They send them for review and answer students' questions.",
      },
      {
        icon: "assignment",
        title: "Courses reviewed first",
        text: "A teacher's course goes live once you publish it, or comes back to them with your note.",
      },
      {
        icon: "payments",
        title: "Shares and statements",
        text: "Each teacher's share is a percent you set, and their statement comes from paid orders after coupons and refunds, for any period.",
      },
      {
        icon: "school",
        title: "A real course builder",
        text: "Quizzes, assignments handed in from the app, live classes, course bundles, learning paths with points and badges, and certificates.",
      },
    ],
    inTheApp: [
      "Find teachers by name and subject",
      "A teacher's page, with their courses and reviews",
      "Follow teachers and rate them",
      "Take courses with quizzes, assignments and live classes",
      "Buy a bundle of courses",
      "Apply to teach",
    ],
    forYou: [
      "Teachers: add them, set their share, feature or suspend them",
      "Applications to teach, and whether people may apply",
      "Courses to review: publish, or return with a note",
      "Teacher statements for any period",
      "Bundles, coupons and learning paths",
    ],
    docs: [
      { href: "/docs/yallapp-studio", label: "Yallapp Studio" },
      { href: "/docs/courses", label: "Courses without a website" },
    ],
    faq: [
      {
        q: "Can anyone apply to teach?",
        a: "Only if you allow applications. You see each application and answer it in Yallapp Studio.",
      },
      {
        q: "Do teachers' courses go live at once?",
        a: "No. A course is sent for review, and you publish it or return it with a note.",
      },
      {
        q: "How are teachers' shares worked out?",
        a: "Each teacher's share is a percent you set. Their statement comes from paid orders after coupons and refunds, for any period.",
      },
      {
        q: "Can teachers upload videos?",
        a: "Yes. A lesson can have a video link, an uploaded video or PDF, or text.",
      },
      {
        q: "Is an academy with many teachers a Yallapp Studio project?",
        a: "Yes. These academies are made in Yallapp Studio and have Studio's own plans.",
      },
    ],
  },
  {
    // 260.8 The car showroom: its pictures are the real app with the sample cars, in its Diwan template (public/screens/showroom-*.webp).
    kind: "car_showroom",
    summary: "New and used cars for sale, cars for rent paid in the app, test drives and cars people offer you.",
    audience: "Car showrooms and dealers, used car lots and car rental offices.",
    screens: ["showroom-diwan-home", "showroom-cars", "showroom-car", "showroom-rent"],
    sources: ["No website: cars, rentals and the showroom's settings managed in Yallapp Studio"],
    highlights: [
      {
        icon: "directions_car",
        title: "New, used and for rent",
        text: "Every car with its photos, specs, price and stock number, and a used car with its kilometres and inspection. People filter by make, body, fuel, gearbox, year and price, and save the cars they like.",
      },
      {
        icon: "payments",
        title: "Rentals paid in the app",
        text: "People choose their days and see the price at once: the weekly rate when it's cheaper, insurance and delivery. They pay all of it in the app or a deposit with the rest at pick-up, as you choose, on your own payment page.",
      },
      {
        icon: "verified_user",
        title: "A security deposit, your way",
        text: "A refundable security deposit paid in the app with the booking, paid at the showroom at pick-up, or none. Your rentals show what is owed back and when.",
      },
      {
        icon: "event_available",
        title: "Test drives in your hours",
        text: "People book a test drive at a free time in the showroom's hours, at least an hour ahead, and a car is never booked for two at once.",
      },
      {
        icon: "photo_camera",
        title: "Sell your car",
        text: "People offer you their own car with its details and up to 12 photos. You answer with your offer, and they see it in the app.",
      },
      {
        icon: "forum",
        title: "Inquiries and call-backs",
        text: "A question about a car, a quote or a call-back, asked from the car's page. Cars for sale are bought by contact: nothing is paid for them in the app.",
      },
    ],
    inTheApp: [
      "New, used and for-rent cars, with filters and search",
      "Each car's photos, specs and price, and a used car's inspection",
      "An estimate of the monthly payments",
      "Rent a car for some days and pay in the app",
      "Book a test drive at a free time",
      "Offer your own car, with photos",
      "Ask about a car or ask for a call-back",
      "Saved cars, and every booking in one tab",
    ],
    forYou: [
      "Cars with their specs, photos, features and a used car's inspection",
      "How rentals are paid: all in the app, or a deposit as a percent or an amount",
      "The security deposit: in the app, at the showroom, or none",
      "Each rental's steps: picked up, returned, deposit given back, refunded",
      "Test drives, cars offered and inquiries, each answered here",
      "The showroom's address, hours and rental rules",
    ],
    docs: [{ href: "/docs/yallapp-studio", label: "Yallapp Studio" }],
    faq: [
      {
        q: "Can people buy a car in the app?",
        a: "Cars for sale are bought by contact: people ask about a car, ask for a quote or a call-back, or book a test drive, and you take it from there. Only rentals are paid in the app.",
      },
      {
        q: "How are rentals paid?",
        a: "On your own payment page. You choose how: all of it in the app, or a deposit in the app, a percent of the rental or a fixed amount, with the rest at pick-up.",
      },
      {
        q: "How does the security deposit work?",
        a: "You choose whether it is paid in the app with the booking, at the showroom at pick-up, or not at all. It is refundable: each rental shows when it is owed back, and you give it back from your own payment account.",
      },
      {
        q: "Can a car be rented twice for the same days?",
        a: "No. A car is never rented twice on the same day, and its return day stays free for the next pick-up. A booking not yet paid holds the car for 30 minutes.",
      },
      {
        q: "Can customers cancel a rental?",
        a: "Yes, up to the number of hours before pick-up you set, and everything they paid is owed back to them.",
      },
      {
        q: "Is a car showroom app a Yallapp Studio project?",
        a: "Yes. It is made in Yallapp Studio, starts from one of five ready templates, Majd, Diwan, Mizan, Layan or Raya, and has Studio's own plans.",
      },
    ],
  },
  {
    // 310.8 The real estate company: its pictures are the real app with the sample projects (public/screens/realty-nasma-*.webp).
    kind: "realty",
    summary: "Your projects and properties in your own app, visits, contracts and instalments, and a CRM your team follows clients in.",
    audience: "Real estate developers, sales companies and brokers with a team of agents.",
    screens: ["realty-nasma-home", "realty-nasma-project", "realty-nasma-unit"],
    sources: ["No website: projects, units, clients and contracts managed in Yallapp Studio"],
    highlights: [
      {
        icon: "location_city",
        title: "Projects, floor by floor",
        text: "Say how many buildings, floors and homes there are and every unit is made with its number and price. People tap a floor on the building's picture and see what is available on it.",
      },
      {
        icon: "home_work",
        title: "Inside the home",
        text: "Photos, the floor plan and rooms in 360° photos people look around in, for a unit in a project or a property you sell or rent by itself.",
      },
      {
        icon: "payments",
        title: "Instalments worked out",
        text: "People move the down payment and the years, and see what they pay each time. The contract's payments are worked out the same way.",
      },
      {
        icon: "groups",
        title: "A CRM of its own",
        text: "Everyone who asks in the app becomes a client, given to one of your agents in turn. Each client has a stage, a history and the next time to talk, and a new one nobody has called stands out.",
      },
      {
        icon: "event_available",
        title: "Visits in your hours",
        text: "People ask for a visit at a free time in your office's hours, your team confirms it, and they are told in the app.",
      },
      {
        icon: "description",
        title: "Contracts to the last instalment",
        text: "Write a contract from the client's page. They read it and agree in the app, or sign on paper, and your office marks each payment it receives, sees what is late, and each agent's commission.",
      },
    ],
    inTheApp: [
      "Projects with their buildings, floors and available units",
      "Properties for sale and for rent, with search and filters",
      "Photos, floor plans and 360° rooms",
      "An instalment calculator",
      "Ask about a home, or ask for a visit at a free time",
      "Saved homes",
      "Contracts to read and agree to, with every payment and its day",
    ],
    forYou: [
      "Projects, units and prices, with units brought from an Excel file",
      "Clients by stage, each with their history and the units that suit them",
      "New clients shared among your agents, who see only their own",
      "Visits, contracts, payments due and commissions",
      "Reports: where clients come from, and what each agent sold",
      "All of it on the phone too, in Yallapp Business",
    ],
    docs: [{ href: "/docs/yallapp-studio", label: "Yallapp Studio" }],
    faq: [
      {
        q: "How is this different from the real estate app?",
        a: "The real estate app shows listings, one by one. This one is for a company: projects with their units, instalments, visits and contracts, and a CRM for the sales team.",
      },
      {
        q: "Do buyers pay in the app?",
        a: "No. They see their contract's payments and which are paid. Your office receives the money its usual way and marks each payment.",
      },
      {
        q: "Can each agent see only their own clients?",
        a: "Yes. An agent sees the clients given to them. The owner, and whoever may change the settings, sees them all.",
      },
      {
        q: "Can I bring my units and clients from Excel?",
        a: "Yes, your sheet as it is, with its headings. A unit you already have is updated, and a client you already follow isn't added twice.",
      },
      {
        q: "Is a real estate company app a Yallapp Studio project?",
        a: "Yes. It is made in Yallapp Studio and has a Studio plan of its own.",
      },
    ],
  },
];

function solutionFromCopy(copy: SolutionCopy): Solution {
  const kind = kindById(copy.kind);
  if (!kind) throw new Error(`Unknown kind ${copy.kind}`);
  const id = copy.slug ?? kind.marketing.slug;
  return {
    ...copy,
    id,
    contentKey: `solution-${id}`,
    key: copy.slug ?? copy.kind,
    demoSlug: demoSlugOfKind(kind) ?? id,
    hasDemo: demoSlugOfKind(kind) !== null,
    name: copy.pageName ?? kind.name,
    icon: kind.marketing.icon,
  };
}

/** SEO: Studio's kinds with a page of their own. */
export const STUDIO_SOLUTIONS: Solution[] = STUDIO_SOLUTION_COPY.map(solutionFromCopy);

/** Every page under /solutions: the regular kinds, then Studio's. */
export const ALL_SOLUTIONS: Solution[] = [...SOLUTIONS, ...STUDIO_SOLUTIONS];

export function solution(id: string): Solution | undefined {
  return ALL_SOLUTIONS.find((s) => s.id === id);
}

// ---------------------------------------------------------------------------
// Integrations: every place an app's content can come from.

export interface Integration {
  name: string;
  /** App types it serves. */
  types: string[];
  text: string;
  docs?: string;
}

export interface IntegrationGroup {
  id: string;
  title: string;
  text: string;
  icon: IconName;
  items: Integration[];
}

export const INTEGRATION_GROUPS: IntegrationGroup[] = [
  {
    id: "wordpress",
    title: "WordPress, with the Yallapp plugin",
    text: "Install our plugin on your WordPress site. It finds the plugins below and serves your courses, products or services to your app, live. Your data stays on your website.",
    icon: "web",
    items: [
      { name: "Tutor LMS", types: ["Academy"], text: "Free and Pro: courses, lessons, quizzes, certificates, reviews and Q&A.", docs: "/docs/wordpress-plugin" },
      { name: "LearnPress", types: ["Academy"], text: "Courses, lessons, quizzes and progress.", docs: "/docs/wordpress-plugin" },
      { name: "LifterLMS", types: ["Academy"], text: "Courses, lessons, quizzes and progress.", docs: "/docs/wordpress-plugin" },
      { name: "MasterStudy LMS", types: ["Academy"], text: "Courses, lessons, quizzes and progress.", docs: "/docs/wordpress-plugin" },
      { name: "Sensei LMS", types: ["Academy"], text: "Courses, lessons, quizzes and progress.", docs: "/docs/wordpress-plugin" },
      { name: "Masteriyo", types: ["Academy"], text: "Courses, lessons, quizzes and progress.", docs: "/docs/wordpress-plugin" },
      { name: "LearnDash", types: ["Academy"], text: "Courses, lessons, quizzes and progress.", docs: "/docs/wordpress-plugin" },
      {
        name: "WooCommerce",
        types: ["Store", "Academy"],
        text: "Products, categories, reviews, cart pricing and checkout, with delivery dates, same-day delivery times, a gift checkout with messages and add-ons, and a flash sale. Also the checkout for paid courses.",
        docs: "/docs/wordpress-plugin",
      },
      { name: "Amelia", types: ["Bookings"], text: "Services, staff, free times and appointments.", docs: "/docs/wordpress-plugin" },
      { name: "BookingPress", types: ["Bookings"], text: "Services, free times and appointments.", docs: "/docs/wordpress-plugin" },
      { name: "LatePoint", types: ["Bookings"], text: "Services, staff, free times and appointments.", docs: "/docs/wordpress-plugin" },
      { name: "WordPress posts", types: ["News & blog"], text: "Published posts with their pictures, categories and authors, and a notification for each new post.", docs: "/docs/news" },
    ],
  },
  {
    id: "platforms",
    title: "Online platforms, connected with your keys",
    text: "Paste the keys from your platform's admin on the Website step. We check them with the platform before saving and keep them encrypted. Your customers sign in to the app with a code sent on WhatsApp.",
    icon: "link",
    items: [
      {
        name: "Shopify",
        types: ["Store"],
        text: "Products, collections, cart pricing and Shopify's own checkout. Order history with an optional Admin API token.",
        docs: "/docs/shopify",
      },
      { name: "ikas", types: ["Store"], text: "Products, prices and stock, with checkout on your ikas store.", docs: "/docs/ikas" },
      { name: "Ticimax", types: ["Store"], text: "Products, prices and stock; customers finish their order on your shop.", docs: "/docs/ticimax" },
      { name: "IdeaSoft", types: ["Store"], text: "Products, prices, stock and orders; customers pay on your store's checkout.", docs: "/docs/ideasoft" },
      {
        name: "Wix",
        types: ["Store"],
        text: "Wix Stores products, categories, cart pricing and Wix's own checkout. Order history with an optional API key.",
        docs: "/docs/wix",
      },
      {
        name: "Salla",
        types: ["Store"],
        text: "Products, categories, prices and orders, connected in a few clicks; customers finish their order on your Salla store.",
        docs: "/docs/salla",
      },
      {
        name: "Zid",
        types: ["Store"],
        text: "Products, categories, prices and orders, connected in a few clicks; customers finish their order on your Zid store.",
        docs: "/docs/zid",
      },
      { name: "Teachable", types: ["Academy"], text: "Your school's courses, lessons and student progress.", docs: "/docs/teachable" },
      { name: "Thinkific", types: ["Academy"], text: "Courses, lessons and progress, with free enrollment in the app.", docs: "/docs/thinkific" },
      {
        name: "SimplyBook.me",
        types: ["Bookings"],
        text: "Services, team and free times; customers book, see and cancel appointments in the app.",
        docs: "/docs/simplybook",
      },
      { name: "RSS and Atom feeds", types: ["News & blog"], text: "The articles of any website's feed: Ghost, Blogger, Substack, Medium and most news systems.", docs: "/docs/news" },
    ],
  },
  {
    id: "own",
    title: "Your own API, or no website at all",
    text: "Have a developer? Serve our documented API from any website. No website? Add everything in the Yallapp dashboard.",
    icon: "code",
    items: [
      {
        name: "Your own API",
        types: ["Academy", "Store", "Bookings", "News & blog"],
        text: "Your website serves the Yallapp API. A live check on the Website step tells you what's missing.",
        docs: "/docs/my-own-api",
      },
      {
        name: "Products in Yallapp",
        types: ["Store"],
        text: "Products, categories, stock and shipping, with card payments through iyzico, Kashier, Fawaterk, Stripe or PayPal and orders in the dashboard.",
        docs: "/docs/store-orders",
      },
      { name: "Courses in Yallapp", types: ["Academy"], text: "Courses, sections and lessons with video and text; free and paid courses.", docs: "/docs/courses" },
      { name: "Services in Yallapp", types: ["Bookings", "Clinic"], text: "Services, team, working hours, days off and booking rules. Clinics add doctor profiles and an intake form.", docs: "/docs/bookings" },
      { name: "Listings in Yallapp", types: ["Real estate"], text: "Properties with photos, features, a map position and messages.", docs: "/docs/real-estate" },
      { name: "Articles in Yallapp", types: ["News & blog"], text: "Articles with pictures and sections, published when you're ready, with breaking news.", docs: "/docs/news" },
      { name: "Events in Yallapp", types: ["Events & tickets"], text: "Events with ticket types, free sign-ups, paid tickets, attendees and check-in at the door.", docs: "/docs/events" },
      { name: "Campaigns in Yallapp", types: ["Charity & donations"], text: "Campaigns with a goal and progress, donations into your own iyzico, Kashier, Fawaterk, Stripe or PayPal account, receipts and a donor list.", docs: "/docs/donations" },
    ],
  },
  {
    id: "services",
    title: "Accounts you bring",
    text: "Your apps run on your own accounts, so your customers, payments and store listings stay yours.",
    icon: "key",
    items: [
      { name: "Google Play Console", types: ["Academy", "Store", "Bookings", "Real estate", "News & blog", "Events & tickets", "Charity & donations"], text: "Your Android app, published under your own developer account.", docs: "/docs/google-play" },
      { name: "App Store Connect", types: ["Academy", "Store", "Bookings", "Real estate", "News & blog", "Events & tickets", "Charity & donations"], text: "Your iOS app, published under your own Apple Developer account.", docs: "/docs/app-store" },
      // 41 The other Android stores (Phases 35, 36 and 42).
      { name: "Samsung Galaxy Store", types: ["Academy", "Store", "Bookings", "Real estate", "News & blog", "Events & tickets", "Charity & donations"], text: "Your Android app on every Samsung Galaxy phone, under your own seller account.", docs: "/docs/galaxy-store" },
      { name: "Huawei AppGallery", types: ["Academy", "Store", "Bookings", "Real estate", "News & blog", "Events & tickets", "Charity & donations"], text: "Your Android app for Huawei phones, with push notifications through Huawei Push Kit.", docs: "/docs/huawei-appgallery" },
      { name: "Xiaomi GetApps", types: ["Academy", "Store", "Bookings", "Real estate", "News & blog", "Events & tickets", "Charity & donations"], text: "Your Android app on Xiaomi, Redmi and POCO phones, under your own developer account.", docs: "/docs/xiaomi-getapps" },
      { name: "Firebase", types: ["Academy", "Store", "Bookings", "Real estate", "News & blog", "Events & tickets", "Charity & donations"], text: "Push notifications through your own Firebase project, free for this use. Or let Yallapp set them up, with no project to create. Apps on your own API need their own project.", docs: "/docs/push-notifications" },
      { name: "iyzico", types: ["Store", "Academy", "Events & tickets", "Charity & donations"], text: "Card payments in apps without a website, into your own iyzico merchant account.", docs: "/docs/card-payments" },
      { name: "Kashier", types: ["Store", "Academy", "Events & tickets", "Charity & donations"], text: "Card payments in Egyptian pounds in apps without a website, into your own Kashier account.", docs: "/docs/card-payments" },
      { name: "Fawaterk", types: ["Store", "Academy", "Events & tickets", "Charity & donations"], text: "Card payments in Egyptian pounds in apps without a website, into your own Fawaterk account.", docs: "/docs/card-payments" },
      { name: "Stripe", types: ["Store", "Academy", "Events & tickets", "Charity & donations"], text: "Card payments, Apple Pay and Google Pay in apps without a website, into your own Stripe account.", docs: "/docs/card-payments" },
      { name: "PayPal", types: ["Store", "Academy", "Events & tickets", "Charity & donations"], text: "Payments with PayPal in apps without a website, into your own PayPal account.", docs: "/docs/card-payments" },
    ],
  },
];

/**
 * 32 What the integrations add up to: the WordPress plugins the Yallapp plugin
 * reads (WordPress posts are the site itself) and the online platforms
 * (RSS feeds aren't one).
 */
export const INTEGRATION_COUNTS = {
  plugins: INTEGRATION_GROUPS.find((g) => g.id === "wordpress")!.items.filter((i) => i.docs === "/docs/wordpress-plugin").length,
  platforms: INTEGRATION_GROUPS.find((g) => g.id === "platforms")!.items.filter((i) => i.docs !== "/docs/news").length,
};

// ---------------------------------------------------------------------------
// Features.

export interface Feature {
  icon: IconName;
  title: string;
  text: string;
  details: string[];
}

export interface FeatureGroup {
  id: string;
  title: string;
  text: string;
  /** Screens shown next to the group on the features page. */
  screens: (AppScreen | DashboardScreen)[];
  features: Feature[];
}

export const FEATURE_GROUPS: FeatureGroup[] = [
  {
    id: "brand",
    title: "Your brand, your look",
    text: "Your app carries your name, your logo and your colors, and is published under your own developer accounts.",
    screens: ["store-home", "store-home-bold", "store-home-minimal"],
    features: [
      {
        icon: "palette",
        title: "Three templates",
        text: "Classic, Bold and Minimal, each with its own layout and default font.",
        details: [
          "Your app icon, logo, primary color and splash screen color",
          "{fonts} free fonts, {arabicFonts} of them with Arabic letters, or your own font",
          "Sharp, soft or round corners, and flat, outlined or elevated cards",
          "A secondary color for highlights and progress",
        ],
      },
      {
        icon: "visibility",
        title: "Light and dark",
        text: "Open in light, dark or the phone's own setting, and let people switch in the app's settings if you want.",
        details: ["Light, dark or follow the phone", "People can switch, if you allow it", "Every template supports both modes"],
      },
      {
        icon: "smartphone",
        title: "Published as your own app",
        text: `Your Android and iOS apps are published under your own accounts on ${ALL_STORES_TEXT}.`,
        details: [
          "Your package name and bundle ID",
          "Your store title, descriptions and screenshots",
          "Your own Android signing key, kept safe for every update",
        ],
      },
    ],
  },
  {
    id: "pages",
    title: "Pages and look, without a new build",
    text: "Build your app's screens in the dashboard like a site builder. Publish, and the app follows the next time it opens.",
    screens: ["dashboard-pages"],
    features: [
      {
        icon: "view_carousel",
        title: "Drag-and-drop pages",
        text: "Stack blocks, drag them into order and see a live preview.",
        details: [
          "{blocks} blocks: banners, lists, sliders, cards, gallery, video, map, opening hours, team, reviews, questions, countdown, form, continue learning for academies and more",
          "Lists filled with your own courses, products, services, posts or listings",
          "Show a block to everyone, or only to signed-in or signed-out people",
          "Your bottom tabs: labels, icons and what each one opens",
        ],
      },
      {
        icon: "edit",
        title: "Drafts and publishing",
        text: "Your changes are saved as a draft while you work. Publish when you're ready, or discard the draft.",
        details: ["A draft is saved as you edit", "One click to publish", "Go back to the published pages at any time"],
      },
    ],
  },
  {
    id: "languages",
    title: "{languages} languages, including right to left",
    text: "English, Arabic and Turkish come translated. Add others, such as French or Urdu, and translate them yourself. Your plan sets how many your app can have.",
    screens: ["academy-home-ar", "realestate-search-ar", "academy-home-dark"],
    features: [
      {
        icon: "language",
        title: "In your customers' language",
        text: "People pick their language in the app's settings. Arabic, Persian, Hebrew and Urdu show right to left.",
        details: [
          "Buttons and messages ready in English, Arabic and Turkish; any other language starts in English until you translate it",
          "Your page texts translated per language, falling back to your default",
          "Choose the default language and which ones people can pick",
        ],
      },
    ],
  },
  {
    id: "sign-in",
    title: "Sign-in, notifications and chat",
    text: "People sign in with their phone number or email address and a one-time code. Nothing to remember, nothing to reset.",
    screens: [],
    features: [
      {
        icon: "lock",
        title: "One-time codes",
        text: "We send the code on WhatsApp through waabek.com, or by email, with your app's name, also for WordPress sites. No SMS gateway or extra plugin to set up; a WordPress site can use Digits instead.",
        details: [
          "Phone, email or both, as you choose (apps connected to a shop or booking platform sign in by phone)",
          "Sign-up from the app, with the details you ask for",
          "A limit on devices per person, set by you",
          "A review phone number and fixed code for Apple and Google reviewers",
          "People can delete their account from the app, as the stores require",
        ],
      },
      {
        icon: "notifications",
        title: "Push notifications",
        text: "Reach people's phones, and keep every message in the app's inbox. Yallapp sets them up for you, or you use your own Firebase project.",
        details: [
          "Send to everyone from the dashboard (apps connected to a platform, or without a website)",
          "Automatic messages from WordPress for new lessons, announcements and answers",
          "A notifications inbox in the app",
          "People choose which notifications they get",
        ],
      },
      {
        icon: "chat",
        title: "Chat with your customers",
        text: "On the Pro and Business plans and every Studio plan, people write to you in the app and you answer from the dashboard or from Yallapp Business.",
        details: [
          "One conversation with your business for each person",
          "A group for each course in academies, if you turn it on",
          "Text, photos, videos, voice messages and documents",
          "Reports, and stopping someone from sending",
        ],
      },
      {
        icon: "download_for_offline",
        title: "Works offline",
        text: "From the Growth plan up, the app shows what people last saw, even without a connection.",
        details: ["Lesson videos from your Media library, downloaded to watch offline", "On by itself with the plan; lesson downloads can be turned off"],
      },
      {
        icon: "monitoring",
        title: "Statistics",
        text: "On every plan, see how people use your app: installs, active users, what they open and what they buy.",
        details: ["Each number beside the period before", "A CSV file for your spreadsheet", "A weekly summary by email", "No other company's analytics tools in your app"],
      },
    ],
  },
  {
    id: "commerce",
    title: "Selling that follows the store rules",
    text: "Sell on your own checkout, or without a website by card, bank transfer or your own method. Purchase buttons follow Apple's and Google's rules automatically.",
    screens: ["store-cart", "store-product"],
    features: [
      {
        icon: "payments",
        title: "Card payments with iyzico, Kashier, Fawaterk, Stripe or PayPal",
        text: "From the Growth plan up, shops and academies without a website take card payments on a secure iyzico, Kashier, Fawaterk, Stripe or PayPal page, into their own merchant account.",
        details: [
          "Your own iyzico, Kashier, Fawaterk, Stripe or PayPal keys, with test keys for trying it out",
          "Apple Pay and Google Pay with your own Stripe account",
          "Bank transfer, or your own method like cash on delivery",
          "Customers pay straight into your own payment account",
          "Orders in the dashboard, with an email for each paid order",
          "A shareable web page for every product",
        ],
      },
      {
        icon: "phone_iphone",
        title: "iOS rules built in",
        text: "Sell courses and memberships on iPhone through Apple's in-app purchase (Growth and up). Without it, the iPhone app shows no purchase buttons for digital content, as Apple asks.",
        details: [
          "Without in-app purchases, paid courses are bought on Android",
          "Physical products sell on Android and iOS",
          "Free courses: enroll in one tap on both",
        ],
      },
      {
        icon: "local_shipping",
        title: "Delivery days, gifts and flash sales",
        text: "Every store app can sell for a day and a time: same-day delivery until your cut-off, a gift checkout with the card, and flash sales with a countdown.",
        details: [
          "Up to 8 delivery times a day, each with how many orders it takes and an extra fee",
          "Where you deliver, and for products in Yallapp a price that's flat, by city, by distance or by weight",
          "Card messages by occasion, in each of your app's languages",
          "Gift add-ons offered as “Add a little more”, and codes shown in the app",
        ],
      },
      {
        icon: "redeem",
        title: "Loyalty points",
        text: "From the Growth plan up, customers of a shop without a website earn points on their orders and use them on the next ones.",
        details: ["You set how much to spend for a point, and what a point is worth", "Each customer sees their points in the app"],
      },
    ],
  },
  {
    id: "builds",
    title: "Builds, signing and publishing",
    text: `We build, sign and package your apps for ${ALL_STORES_TEXT}. Download them and follow our guides, or let us publish them for you on ${PUBLISHED_STORES_TEXT}.`,
    screens: ["dashboard-builds"],
    features: [
      {
        icon: "download",
        title: "Every file you need",
        text: "Android APK and App Bundle, the iPhone app sent to TestFlight, and your store assets.",
        details: [
          "APK to install on a phone and test, and for Galaxy Store, AppGallery and GetApps",
          "App Bundle (AAB) for Google Play",
          "iOS build (Growth and up), uploaded to TestFlight and sent to App Review for you",
          "Store icon, feature graphic, your screenshots and listing text",
        ],
      },
      {
        icon: "shield",
        title: "Keys kept safe",
        text: "Your store keys and signing keys are stored encrypted, and a saved Android signing key is never replaced, so you can always update your app.",
        details: ["Download links that expire after a few minutes", "Store keys never shown again after saving", "The same signing key for every update"],
      },
    ],
  },
  // 104, 105.1, 105.2, 105.9 Yallapp Studio's delivery, food delivery and ride projects.
  {
    id: "maps",
    title: "Live maps, couriers and drivers",
    text: "In Yallapp Studio's delivery, food delivery, ride and taxi projects, customers follow what's on its way, and your couriers and drivers work from their phones.",
    screens: ["sahm-tracking", "sahm-job", "lamha-home"],
    features: [
      {
        icon: "map",
        title: "Live tracking",
        text: "Customers follow their parcel, their food or their driver stage by stage, and on a live map while it's on the way.",
        details: [
          "The pickup and the drop-off on the map",
          "The courier's or driver's position while the job or the ride is open on their screen",
          "A notification at each stage",
        ],
      },
      {
        icon: "two_wheeler",
        title: "Yallapp Courier",
        text: "Yallapp's own app for couriers: a delivery company chooses it in Delivery settings and has no couriers' app of its own to build or publish.",
        details: [
          "One sign-in for every company a courier delivers for",
          "On and off duty, the jobs waiting and each job's steps",
          "The cash to collect, calls and directions",
          "Notifications for new jobs",
        ],
      },
      {
        icon: "local_taxi",
        title: "Drivers and rides",
        text: "Drivers go online, take one offer at a time and follow each ride's stages; riders choose a vehicle type with its fare and follow the driver coming to them.",
        details: [
          "The drivers' app in your company's name",
          "Cash or card, with the company's share and statements",
          "Sharing the ride and an emergency button for riders",
        ],
      },
    ],
  },
  // 105.3, 105.4, 113 Yallapp Studio's academies with many teachers, schools and universities.
  {
    id: "schools",
    title: "Schools, universities and academies",
    text: "In Yallapp Studio's school, university and academy projects, everyone has the part of the app that is theirs: students, parents, teachers and staff.",
    screens: ["nakhla-home", "nakhla-parent", "rawaq-home"],
    features: [
      {
        icon: "school",
        title: "Students, parents and teachers",
        text: "The timetable, homework, grades, attendance, exams, the calendar and announcements, with a Parent tab only parents see, for each of their children.",
        details: [
          "Messages between teachers and families, when the school allows them",
          "Reports between the administration and the teachers",
          "Universities: faculties, programs, course registration, results and the GPA",
        ],
      },
      {
        icon: "directions_bus",
        title: "The school's day",
        text: "Students, teachers and staff check in at the gate with a code that changes every 30 seconds, and the school runs its bus and its library in the app.",
        details: [
          "Bus routes with their stops, and parents following the bus on the map",
          "The library's books, copies and loans",
          "Leave requests from teachers and staff",
        ],
      },
      {
        icon: "payments",
        title: "Fees and salaries",
        text: "Parents see the fees and their receipts; each salary is written down as paid in cash or by bank transfer, never through a payment gateway.",
        details: ["The month's payslip for each teacher and staff member", "Allowances, bonuses, deductions and advances", "The month locked once the payslips are final"],
      },
      {
        icon: "groups",
        title: "Academies with many teachers",
        text: "Teachers publish their own courses once you've reviewed them, and you set each one's share, with statements for any period.",
        details: ["Students follow and rate teachers", "Applying to teach, and your answer", "Several courses sold together as a bundle"],
      },
    ],
  },
];

/** "A typical app builder" next to Yallapp. No names: only what is often true elsewhere and always true here. */
export const COMPARISON: { icon: IconName; topic: string; typical: string; yallapp: string }[] = [
  {
    icon: "link",
    topic: "Your content",
    typical: "Often copied into the builder by hand, then kept up to date in two places",
    yallapp: "Read live from your website or platform, or managed once in the dashboard",
  },
  {
    icon: "smartphone",
    topic: "The screens",
    typical: "Often your website wrapped in a web view",
    yallapp: "Native screens for courses, products, bookings and listings; complex lessons shown like your website",
  },
  {
    icon: "workspace_premium",
    topic: "Whose app it is",
    typical: "Sometimes published under the builder's account",
    yallapp: "Published under your own accounts on all five app stores, with a signing key of your own",
  },
  {
    icon: "tune",
    topic: "Changing the app",
    typical: "Layout changes often need a new store release",
    yallapp: "Pages, look and languages change from the dashboard without a new build",
  },
  {
    icon: "language",
    topic: "Languages",
    typical: "One language, left to right",
    yallapp: "English, Arabic (right to left), Turkish and any other language you add, with your own translations",
  },
  {
    icon: "lock",
    topic: "Sign-in",
    typical: "Email and password",
    yallapp: "Phone number or email and a one-time code, with device limits and a review number for the stores",
  },
  {
    icon: "shield",
    topic: "Store rules",
    typical: "Left to you to get right",
    yallapp: "No purchase buttons for digital content on iOS unless you turn on in-app purchases, account deletion in the app, review access built in",
  },
  {
    icon: "payments",
    topic: "Payments",
    typical: "Often only through the builder's own payment provider",
    yallapp: "Your own checkout, or card payments into your own iyzico, Kashier, Fawaterk, Stripe or PayPal account",
  },
];

// ---------------------------------------------------------------------------
// How it works.

export interface Step {
  title: string;
  /** 32 One short sentence, for the home page's timeline. */
  short: string;
  icon: IconName;
  text: string;
  details: string[];
}

export const STEPS: Step[] = [
  {
    title: "Create your account",
    short: "Sign up in a minute; choose a plan when you're ready.",
    icon: "account_circle",
    text: "Sign up in a minute: your account opens at once. Design and try your app first, and choose a plan when you're ready to build it.",
    details: ["Sign up on yallapp.com.tr, with or without a website", "A plan for each app: Starter, Growth, Pro or Business, or a Studio plan for a Studio project", "Pay by card, or talk to us on WhatsApp"],
  },
  {
    title: "Connect your content",
    short: "Your website, a platform you use, or no website at all.",
    icon: "link",
    text: "Choose your app type and where its content comes from: your website, an online platform, your own API, or nothing at all.",
    details: [
      listText(PUBLIC_KINDS.map(publicKindName), "or"),
      "WordPress plugin, Shopify, ikas, Ticimax, IdeaSoft, Wix, Salla, Zid, Teachable, Thinkific or SimplyBook.me",
      "No website? Add products, courses, services or listings in the dashboard",
    ],
  },
  {
    title: "Brand it and build your pages",
    short: "Your logo, colors, pages and languages.",
    icon: "palette",
    text: "Upload your icon and logo, pick your colors and template, then build your pages and turn on languages.",
    details: ["App name, icon, logo and colors", "Pages, tabs and look in the editor", "English, Arabic, Turkish and other languages you translate"],
  },
  {
    title: "Add your store details",
    short: "Store texts, screenshots and notifications.",
    icon: "storefront",
    text: "Package name, bundle ID, store texts and screenshots. Then push notifications: let Yallapp set them up, or use your own Firebase project.",
    details: ["Store title and descriptions", "Phone and iPhone screenshots", "Push notifications, set up by Yallapp or with your own Firebase project"],
  },
  {
    title: "Build and publish",
    short: "Download your apps, or we publish them for you.",
    icon: "publish",
    text: "Your apps are built once the app has its plan and the setup is complete, usually in 15 to 45 minutes. Download them and publish with our guides, or let us publish them for you.",
    details: [
      "Every plan: we publish every new version for you, on Google Play and, with an iOS app, on the App Store",
      `${MORE_ANDROID_STORES_TEXT}: connect your account once and every new version goes there by itself, or download your files and follow the step-by-step guides`,
    ],
  },
];

export const REQUIREMENTS = [
  "Your content: a website on a supported platform, your own API, or nothing at all",
  "A Google Play developer account (one-time fee to Google). A new personal account must first run a closed test, with at least 12 people for 14 days",
  "An Apple Developer Program membership for iOS (yearly fee to Apple)",
  `Seller accounts on ${MORE_ANDROID_STORES_TEXT}, if you want your app there too (free)`,
  "A free Firebase project for push notifications, unless Yallapp sets them up for you",
  "An iyzico, Kashier, Fawaterk, Stripe or PayPal merchant account, to take card payments without a website (optional)",
];

// ---------------------------------------------------------------------------
// FAQ (the default; the team edits it in the admin).

export interface FaqGroup {
  title: string;
  items: { q: string; a: string }[];
}

/** Studio's kinds with their own solutions page (beyond the app editor's), named in the FAQ. */
const STUDIO_KIND_NAMES = ALL_SOLUTIONS.filter((s) => !SOLUTIONS.some((t) => t.id === s.id)).map((s) => s.name);
/** 299.7 Every kind only Studio makes, those without a page of their own too. */
export const STUDIO_ONLY_NAMES = PUBLIC_KINDS.filter((kind) => STUDIO_ONLY_KINDS.has(kind.id)).map(publicKindName);

export const FAQ: FaqGroup[] = [
  {
    title: "Getting started",
    items: [
      {
        q: "What does Yallapp do?",
        a: `Yallapp builds branded Android and iOS apps for academies, shops, restaurants, clinics, gyms, real estate offices, news sites, events, charities and more. Your app gets its content from your website, an online platform you already use, your own API, or from the Yallapp dashboard if you have no website. We build the apps and publish them for you on ${PUBLISHED_STORES_TEXT}, under your own name; you can put them on ${MORE_ANDROID_STORES_TEXT} too.`,
      },
      {
        q: "Do I need a website?",
        a: "No. You can add your products, courses, services or property listings in the Yallapp dashboard, and your app shows them. If you have a website on a supported platform, your app reads it live instead.",
      },
      {
        q: "Which kinds of apps can I build?",
        // 32 Counted and named from the kinds registry.
        a: `${numberWord(SOLUTIONS.length).replace(/^./, (c) => c.toUpperCase())}, each with its own screens: ${listText(SOLUTIONS.map((s) => s.name))}. In Yallapp Studio, ${numberWord(STUDIO_KIND_NAMES.length)} more: ${listText(STUDIO_KIND_NAMES)}, and shops by type (clothes, cosmetics, furniture, electronics and more). See [Solutions](/solutions) for what each one does.`,
      },
      {
        q: "How long until my apps are ready?",
        a: "Your apps are built once the app has its plan and you've finished the setup steps in your dashboard; a build usually takes 15 to 45 minutes. Open your Google and Apple developer accounts early, as their checks can take days. A personal Google Play account made after 13 November 2023 must first run a closed test, with at least 12 people for 14 days in a row; a company account doesn't need it. Google's and Apple's reviews usually take a few days after you submit.",
      },
      {
        q: "Do I need to know how to code?",
        a: "No. Everything is done in the dashboard, with step-by-step guides for the stores. Only the “My own API” option needs a developer.",
      },
      {
        q: "Can I try my app before it's built?",
        a: "Yes. Preview your app in the dashboard runs your real app in your browser, with your current setup, content, pages and languages, in light and dark. Scan its QR code to open it on your phone. It works before the setup is complete and never sends sign-in codes or takes payments.",
      },
    ],
  },
  {
    // 103R Yallapp Studio, apart from the regular apps.
    title: "Yallapp Studio",
    items: [
      {
        q: "What is Yallapp Studio?",
        a: "A space of its own in your Yallapp account for projects you design freely in a visual editor: rows, columns, layers, pictures, buttons and lists in cards you design, with colors for light and dark mode and motion, drawn natively in your Android and iOS app. Studio also makes project types only it offers, like a delivery company's app with its couriers. See [Yallapp Studio](/yallapp-studio).",
      },
      {
        q: "How are Studio plans different from the regular plans?",
        a: "They're separate. A Studio project is paid on one of Studio's own plans, and a regular app on a regular plan (Starter, Growth, Pro or Business). Every Studio plan has the Studio editor, push notifications, card payments, chat and loyalty points, and we publish every new version for you. The iOS app, delivery and couriers, motion, templates and the number of Studio pages depend on the plan. See [Pricing](/pricing).",
      },
      {
        q: "Do I still need Studio for a regular app?",
        a: "No. Regular apps keep their page editor and ready-made designs, and stay in your dashboard. Your Studio projects are kept apart, in Studio, each with its own dashboard. See [Regular or Studio?](/compare/regular-vs-studio).",
      },
      {
        q: "Can I see a Studio project before I start?",
        a: "Yes. The [Studio demo](/demo/studio) shows screens from real Studio projects, drawn by the app itself: a café's home page designed in the editor, in light and dark mode, a delivery company's customer and courier screens, and the editor. It also has demo apps to install on an Android phone; the regular apps' are on the [Demo](/demo) page.",
      },
      {
        q: "Which kinds of projects does Studio make?",
        // 299.7 Named from the kinds registry.
        a: `Every kind of app Yallapp makes, and the kinds only Studio offers: ${listText(STUDIO_ONLY_NAMES)}. A school project can be a university's too, and a school's or academy's teachers and staff get a staff app of their own in the same bundle. See [Yallapp Studio](/yallapp-studio).`,
      },
      {
        q: "What is Yallapp Courier?",
        a: "Yallapp's own app for couriers. A delivery company made in Studio chooses on **Delivery settings** whether its couriers work in its own couriers' app or in Yallapp Courier. In Yallapp Courier a courier signs in with the mobile number or email the company added and the code they get, chooses the company and works on its jobs: on and off duty, each job's steps, the cash to collect, calls and directions. Someone who delivers for several companies switches between them in the app. See [Yallapp Courier for your couriers](/docs/yallapp-courier).",
      },
    ],
  },
  // 106.13 Studio Market, for owners and designers.
  {
    title: "Studio Market",
    items: [
      {
        q: "What is Studio Market?",
        a: "Whole app designs for Yallapp Studio, made or reviewed by our team. Try each one in its demo on [Studio Market](/templates), then apply it to your Studio app, free or for a time. Yallapp's own designs are free.",
      },
      {
        q: "Does a template renew by itself?",
        a: "No. We remind you 14 days before the end and on the last day, and you renew by paying again. When a plan ends, the design stays without updates or your app goes back to its previous design, as the template's page says. See [Studio Market](/docs/studio-market).",
      },
      {
        q: "Can I get a refund for a template?",
        a: "No. Templates are digital content applied at once, so purchases on Studio Market can't be refunded. Try the demo and preview it on your app before you buy.",
      },
      {
        q: "How are designers paid?",
        a: "Yallapp takes 25% of each sale and the designer always gets exactly 75%, paid on the 1st of every month once their balance is USD 250 or more and their details have been reviewed.",
      },
    ],
  },
  {
    title: "Content sources",
    items: [
      {
        q: "Where can my app's content come from?",
        a: "A WordPress site with the Yallapp plugin (Tutor LMS, LearnPress, LifterLMS, MasterStudy LMS, Sensei LMS, Masteriyo, LearnDash, WooCommerce, Amelia, BookingPress or LatePoint), Shopify, ikas, Ticimax, IdeaSoft, Wix, Salla, Zid, Teachable, Thinkific, SimplyBook.me, your own API, or the Yallapp dashboard. See [Integrations](/integrations).",
      },
      {
        q: "Do I have to move my content anywhere?",
        a: "No. With a website or platform, your content stays where it is and the app reads it live. You add it to Yallapp only when you have no website.",
      },
      {
        q: "I use WordPress. What do I install?",
        a: "The Yallapp plugin, from your dashboard's **License & plugin** page. It finds your LMS, WooCommerce or booking plugin and connects them to your app. We send the sign-in codes on WhatsApp, with your app's name. See [Install the WordPress plugin](/docs/wordpress-plugin).",
      },
      {
        q: "Can people sign in with their email address?",
        a: "Yes. On your dashboard's **App sign-in** page, choose phone, email or both. Without a website, or on Teachable and Thinkific, we send a code by email in your app's name. On WordPress, you choose: a code by email, or the email and password of their account on your website. Apps connected to a shop platform or SimplyBook.me sign in by phone. See [App users and sign-in](/docs/app-users).",
      },
      {
        q: "Can the codes come from my own WhatsApp number?",
        a: "Yes, with a WABEK account (waabek.com): add its API key and your number's instance ID on **App sign-in** and send a test code. Otherwise the codes come from our WhatsApp number, with your app's name.",
      },
      {
        q: "Do I need Digits?",
        a: "No. Digits is optional. We send your app's sign-in codes on WhatsApp, so you need no SMS gateway and no extra plugin. If your website already uses Digits, people sign in to the app with the same number and keep their accounts. You can also choose Digits to send the codes when its REST API add-on is installed. See [Install the WordPress plugin](/docs/wordpress-plugin#sign-in-codes).",
      },
      {
        q: "I use Shopify or another store platform. How do I connect it?",
        a: "On the Website step, choose your platform and paste the keys from its admin. We check them with the platform before saving and keep them encrypted. Each platform has a step-by-step guide in the [documentation](/docs/content-sources).",
      },
      {
        q: "My website isn't on any of these platforms.",
        a: "A developer can serve our documented API from your website: see [Connect your own API](/docs/my-own-api). Or choose “I don't have a website” and manage your content in the dashboard.",
      },
      {
        q: "Can I change where the content comes from later?",
        a: "Yes. Open the Website step again and choose another source. Your next build uses it.",
      },
    ],
  },
  {
    title: "Publishing on the app stores",
    items: [
      {
        q: "Which app stores can my app be on?",
        a: `${ALL_STORES_TEXT}. Every plan builds the Android app for Google Play, Galaxy Store, AppGallery and GetApps; the iOS app for the App Store comes with Growth and up.`,
      },
      {
        q: "Do I need my own Apple and Google developer accounts?",
        a: "Yes. Your apps are published under your own name. Google charges a one-time fee and Apple a yearly fee, paid directly to them. Companies need a D-U-N-S number for both. Samsung, Huawei and Xiaomi accounts are free, and only needed if you want your app in their stores. See [Developer accounts](/docs/developer-accounts).",
      },
      {
        q: "Who publishes the apps?",
        a: `On every plan we publish your app and every new version for you, under your own developer accounts: on Google Play and, when your plan has the iOS app, on the App Store. On ${MORE_ANDROID_STORES_TEXT} you publish yourself: connect your account once and every new version goes there by itself, or download the files and follow our step-by-step guides.`,
      },
      {
        q: "Will Apple accept my app?",
        a: "Apps that show real content and follow the rules usually pass. Yallapp handles the common problems for you: no purchase buttons for digital content on iOS unless you turn on in-app purchases, account deletion in the app, and a review phone number with a fixed code so reviewers can sign in. See [If the store rejects your app](/docs/store-rejections).",
      },
      {
        q: "Do I need a new version for every change?",
        a: "No. Content, pages, look, languages and sign-in settings change without a new build. You only build again for a new name, icon or logo, or for new app features.",
      },
      {
        q: "Can I sell paid courses in the iPhone app?",
        a: "Yes, on every plan but Starter. Turn on [In-app purchases](/docs/in-app-purchases) and people buy your courses and memberships through the App Store and Google Play, which pay you directly and keep their fee (15% to 30%). Without it, the iPhone app shows no buy buttons for paid courses, as Apple's rules require. Physical products sell on both.",
      },
    ],
  },
  {
    title: "Push notifications and Firebase",
    items: [
      {
        q: "Are push notifications included?",
        a: "Yes, on every plan. Choose “Yallapp sets up notifications” on the Publishing step and you need no Firebase project; on WordPress, this needs an up-to-date Yallapp plugin. You can also use your own Firebase project, which is free for this use; apps on your own API need one.",
      },
      {
        q: "What do I need from Firebase?",
        a: "Nothing, when Yallapp sets up notifications: for iPhones, you only add an APNs key from Apple in your dashboard. With your own Firebase project, you need an Android app and an iOS app in it, their two files (google-services.json and GoogleService-Info.plist), a service account key to send messages, and the APNs key. [Push notifications with Firebase](/docs/push-notifications) shows each step.",
      },
      {
        q: "How do I send a notification?",
        a: "Apps connected to a platform, or without a website: from the dashboard's **App notifications** page. WordPress sites: automatically for new lessons, announcements and answers, or by hand from the Yallapp plugin's settings.",
      },
      {
        q: "Why don't notifications reach iPhones?",
        a: "Usually the APNs key from Apple is missing. When Yallapp sets up notifications, add it in your dashboard; with your own Firebase project, upload it in the project's Cloud Messaging settings. Then try again.",
      },
    ],
  },
  {
    title: "Payments in your app",
    items: [
      {
        q: "How do customers pay?",
        a: "On your own checkout when your shop runs on WooCommerce, Shopify, ikas, Ticimax, IdeaSoft, Wix, Salla or Zid. Without a website, they pay by card on a secure iyzico, Kashier, Fawaterk, Stripe or PayPal page, into your own merchant account, or by bank transfer or your own method, like cash on delivery.",
      },
      {
        q: "I don't have a payment account. Can I still sell?",
        a: "Yes, on every plan but Starter. Take bank transfers or your own method, like cash on delivery or a mobile wallet: write your details on your dashboard's Payments page and mark each order as paid when the money arrives. For card payments, open an account with iyzico (Türkiye), Kashier or Fawaterk (Egypt), Stripe or PayPal and paste its keys there.",
      },
      {
        q: "Does Yallapp take a cut of my sales?",
        a: "No. Your customers pay you through your own checkout or your own payment account, and Yallapp isn't a party to those sales. You pay Yallapp only for your plan.",
      },
      {
        q: "Can customers pay for appointments in the app?",
        a: "No. Bookings apps book the time; payment, when there is one, happens at your business.",
      },
    ],
  },
  {
    title: "Languages",
    items: [
      {
        q: "Which languages do the apps support?",
        a: "More than 80 languages. Yallapp translates the app into English, Arabic and Turkish for you; you add others, such as French or Urdu, and translate them yourself. How many your app can have depends on your plan: see [Pricing](/pricing).",
      },
      {
        q: "Does Arabic show right to left?",
        a: "Yes. The whole app switches to right to left when someone picks Arabic. Persian, Hebrew and Urdu do the same.",
      },
      {
        q: "Can I translate my own texts?",
        a: "Yes. In the pages editor you can write your page texts in each language. Texts without a translation show in your default language.",
      },
    ],
  },
  {
    title: "Plans and billing",
    items: [
      {
        q: "What's the difference between the plans?",
        a: "Starter is the Android app. Growth adds the iOS app, card payments, in-app purchases, offline mode, loyalty points, and more app users and languages. Pro adds unlimited app users, every app language, chat with your customers and priority support. Business adds a dedicated account manager. We publish your app for you on every plan. See the [pricing page](/pricing) for the full comparison.",
      },
      {
        q: "Do I get an iPhone app?",
        a: "Yes, from the Growth plan up. Starter is the Android app only. For a Studio project, the [pricing page](/pricing) says which plans include it.",
      },
      {
        q: "How do I pay?",
        a: "When a price is shown, in your dashboard: by card through Stripe, in US dollars. You can also arrange payment with our team on WhatsApp. Your plan starts as soon as the payment is confirmed; your account is open from the day you sign up.",
      },
      {
        q: "Who do I pay?",
        a: `${LEGAL_COMPANY.name}, registered in England and Wales, which runs Yallapp.`,
      },
      {
        q: "Can I pay once?",
        a: "Yes, for the plans that have a lifetime price: one payment and nothing to renew. See [Lifetime app builder](/lifetime-app-builder).",
      },
      {
        q: "What do I pay besides the plan?",
        a: "Google's one-time US$25 and Apple's US$99 a year for your developer accounts, your payment provider's fee on card payments, and the stores' 15% to 30% if you turn on in-app purchases. Samsung, Huawei and Xiaomi accounts are free, and Yallapp takes no cut of your sales.",
      },
      {
        q: "Which currency are the prices in?",
        a: "US dollars. You can choose another currency on the pricing page to see an approximate price at today's rate; the charge is still in US dollars, and Stripe can show the amount in your currency at checkout.",
      },
      {
        q: "Do you have coupons?",
        a: "Sometimes. Enter the code under the plans in your dashboard, and their prices update before you pay.",
      },
      {
        q: "What happens when my plan ends?",
        a: "A plan paid by card renews on its own each period until you cancel it in your dashboard; once cancelled, it runs to the end of what you paid for. Any other plan you renew from your dashboard: a payment adds its period to the end of your current plan, so no days are lost. If the plan isn't renewed, your app is paused: people who open it see that it's paused and how to reach you, and new builds stop. It comes back when you renew.",
      },
      {
        q: "Can I leave Yallapp and keep my app?",
        a: "You can stop using Yallapp at any time. Your app is published under your own store accounts, and you keep the files and signing keys already delivered. But without an active plan your app is paused, and the plugin connection and new builds stop. See our [Terms](/terms).",
      },
      {
        q: "Can I upload my own videos and pictures?",
        a: "Yes. Each plan includes storage for videos, pictures and PDFs on our servers; the [pricing page](/pricing) says how much. Your lesson videos then play in your app's own player, with nothing showing where they're hosted, and only for the people who may watch them. Need more room? Buy a storage pack from your dashboard's Media page. It runs until your plan's current period ends; then renew it with your plan or buy it again. If a pack ends while your files take more than your storage, nothing is deleted: new uploads wait until you make room or add storage.",
      },
      {
        q: "Can I cancel?",
        a: "You can stop a plan from renewing at any time in your dashboard, and it runs to the end of what you paid for. You can cancel within 3 days of your first plan charge for a full refund. Depending on your bank, refunds take 5 to 14 business days. See our [Refund policy](/refund).",
      },
    ],
  },
  {
    title: "Several apps in one account",
    items: [
      {
        q: "Can I have more than one app?",
        a: "Yes. One account can hold several apps, for example an academy and a store. You manage them all from the same dashboard.",
      },
      {
        q: "How are several apps billed?",
        a: "Each app has its own plan and its own price, and is renewed on its own. See [Several apps in one account](/docs/several-apps).",
      },
      {
        q: "Do my apps share anything?",
        a: "Your sign-in and your contact details. Each app has its own type, content source, branding, store listing, builds and settings.",
      },
    ],
  },
  {
    title: "Security and data",
    items: [
      {
        q: "Where is my data stored?",
        a: "With a website, your customers' data stays on your website or platform; the app talks to it directly. For apps without a website, Yallapp keeps it on servers hosted by webek.org.",
      },
      {
        q: "How are my keys protected?",
        a: "Store keys, platform keys, payment keys and signing keys are encrypted before they're saved and never shown again. Download links expire after a few minutes.",
      },
      {
        q: "How are sign-in codes sent?",
        a: "On WhatsApp through waabek.com, or by email when you choose email sign-in, with your app's name: for WordPress sites, apps connected to a platform and apps without a website. A WordPress site can choose Digits and its own gateway instead. With your own API, your own system sends them. Codes are short-lived and limited in attempts.",
      },
      {
        q: "Can people delete their account?",
        a: "Yes, from the app's account screen, as the app stores require.",
      },
    ],
  },
  {
    title: "Support",
    items: [
      {
        q: "How do I get help?",
        a: "Message us on WhatsApp: [{{contact_whatsapp}}]({{contact_whatsapp_url}}) (international), [{{contact_whatsapp_turkiye}}]({{contact_whatsapp_turkiye_url}}) (in Türkiye) or [{{contact_whatsapp_egypt}}]({{contact_whatsapp_egypt_url}}) (in Egypt). Or email us at [{{contact_email}}](mailto:{{contact_email}}). Our [documentation](/docs) answers most questions step by step.",
      },
      {
        q: "Can you set up WordPress for me?",
        a: "Yes. On the Website step, choose “Set up WordPress for me” and tell us about your content. Our team messages you with the price and the next steps.",
      },
      {
        q: "The store rejected my app. What now?",
        a: "Send us the rejection message on WhatsApp and we'll help you reply. Most rejections have a quick fix: see [If the store rejects your app](/docs/store-rejections).",
      },
    ],
  },
];
