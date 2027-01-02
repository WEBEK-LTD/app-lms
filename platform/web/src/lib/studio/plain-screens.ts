import type { IconName } from "@/components/icon-names";
import type { ShopLookName, StudioScreens } from "./screens";
import type { AppType } from "../data/types";
import type { ScreenRows } from "../hosted/pages/pickable";
import type { ItemSource } from "../pages/types";

/**
 * 295.9 What a design's page around one of the app's screens shows outside
 * the editor where the canvas has no drawing of it (screen-drawing.ts): in
 * the phones of Studio Market and /templates, and in Studio's own small
 * pictures. What the screen lists, from the content the phone shows: the
 * shop's products under its search, the dishes in the cart, a hotel and its
 * rooms. A screen that holds only the person's own (their grades, their
 * wallet) shows a sample of it where the content has one (295.13,
 * screen-sample.ts), else says so. Never grey rows, and never the screen's
 * name in the code.
 */

export type PlainRows = ItemSource | ScreenRows;

export type PlainScreen =
  /** Two by two, as the app lists products and cars, a row each, or each large across the screen, as it shows a company's projects (310); `search`: under the app's search field; 313 `shop`: a shop in a flower look. */
  | { look: "cards" | "rows" | "large"; from: PlainRows; most: number; search?: true; shop?: ShopLookName }
  /** One entry large, then what it holds. */
  | { look: "one"; from: PlainRows; rows?: PlainRows; most?: number }
  | { look: "chat" }
  /** The person's own, after what it is about where there is one (a flight over its boarding pass); `id`: by which its sample is found (295.13). */
  | { look: "own"; id?: string; icon: IconName; from?: PlainRows };

/** The list an app's search and saved entries are of. */
const LISTS: Partial<Record<AppType, ItemSource>> = {
  store: "products",
  lms: "courses",
  booking: "services",
  real_estate: "listings",
  news: "articles",
  events: "events",
  donations: "campaigns",
  food: "restaurants",
  travel: "hotels",
  car_showroom: "showroom_cars",
  realty: "realty_projects",
  home_services: "home_services",
};

const rows = (from: PlainRows, most = 6): PlainScreen => ({ look: "rows", from, most });
const cards = (from: PlainRows, most = 6): PlainScreen => ({ look: "cards", from, most });
const large = (from: PlainRows, most = 4, search = false): PlainScreen => ({ look: "large", from, most, ...(search ? { search } : {}) });
const one = (from: PlainRows, held?: PlainRows, most = 4): PlainScreen => ({ look: "one", from, ...(held ? { rows: held, most } : {}) });
const own = (icon: IconName, from?: PlainRows): PlainScreen => ({ look: "own", icon, ...(from ? { from } : {}) });

const SCREENS: Record<string, PlainScreen> = {
  chat_conversation: { look: "chat" },
  messages: own("chat"),
  orders: own("receipt_long"),
  notifications: own("notifications"),
  settings: own("settings"),
  devices: own("devices"),
  change_password: own("lock"),
  // A store.
  product: one("products"),
  // Academies.
  courses: rows("courses"),
  course: one("courses"),
  bundle: rows("courses", 3),
  my_courses: rows("courses", 3),
  learning_paths: rows("courses", 4),
  learning_path: rows("courses", 4),
  downloads: rows("courses", 2),
  teachers: rows("teachers"),
  teacher_profile: one("teachers", "courses", 3),
  certificates: own("workspace_premium"),
  achievements: own("emoji_events"),
  leaderboard: own("leaderboard"),
  assignment: own("assignment"),
  course_notes: own("edit_note"),
  lesson_discussion: own("forum"),
  question: own("forum"),
  live: own("videocam"),
  live_classes: own("videocam"),
  quiz: own("quiz"),
  quiz_results: own("quiz"),
  teach_apply: own("co_present"),
  // Food delivery, and a food app with its market.
  restaurants: rows("restaurants"),
  market_list: rows("restaurants"),
  restaurant_menu: one("restaurants", "dishes"),
  market_vendor: one("restaurants", "dishes"),
  food_cart: rows("dishes", 3),
  market_checkout: rows("dishes", 3),
  food_order: rows("dishes", 2),
  market_order: rows("dishes", 2),
  food_orders: own("receipt_long"),
  market_orders: own("receipt_long"),
  market_wallet: own("credit_card"),
  market_complain: own("support_agent"),
  market_complaint: own("support_agent"),
  club: own("card_membership"),
  // Delivery and rides.
  send_parcel: rows("delivery_services"),
  shipment: own("local_shipping"),
  shipments: own("package_2"),
  ride: rows("vehicle_types"),
  ride_follow: own("route"),
  my_rides: own("history"),
  // A school.
  school: rows("parts"),
  parent: rows("parts"),
  school_news: rows("school_news"),
  parent_slips: own("signature"),
  parent_excuses: own("event_busy"),
  parent_excuse_new: own("event_busy"),
  parent_pickup: own("family_restroom"),
  school_checkin: own("how_to_reg"),
  school_attendance: own("fact_check"),
  school_behaviour: own("star"),
  school_bus: own("directions_bus"),
  school_calendar: own("calendar_month"),
  school_exams: own("quiz"),
  school_fees: own("payments"),
  school_grades: own("workspace_premium"),
  school_homework: own("assignment"),
  school_library: own("menu_book"),
  school_library_book: own("menu_book"),
  school_library_loans: own("menu_book"),
  school_messages: own("chat"),
  school_report_card: own("description"),
  school_reports: own("monitoring"),
  school_timetable: own("schedule"),
  uni_plan: own("list_alt"),
  uni_registration: own("edit_note"),
  uni_results: own("workspace_premium"),
  uni_timetable: own("schedule"),
  uni_transcript: own("description"),
  // Travel.
  explore: cards("hotels"),
  stays: cards("hotels"),
  saved: cards("hotels", 4),
  hotel_results: cards("hotels"),
  hotel_map: rows("hotels", 4),
  travel_hotel: one("hotels", "rooms"),
  hotel_rooms: rows("rooms"),
  hotel_checkout: one("hotels"),
  review_stay: one("hotels"),
  flights: rows("flights"),
  flight_results: rows("flights"),
  price_alerts: rows("flights", 2),
  flight_fares: own("airline_seat_recline_normal", "flights"),
  flight_extras: own("luggage", "flights"),
  seat_map: own("airline_seat_recline_extra", "flights"),
  price_calendar: own("calendar_month", "flights"),
  boarding_pass: own("qr_code_2", "flights"),
  manage_booking: own("edit_note", "flights"),
  travel_trip: one("hotels", "flights", 1),
  trip_bundle: one("hotels", "flights", 1),
  trip_checkout: one("hotels", "flights", 1),
  trips: own("luggage"),
  // A car showroom.
  showroom_cars: cards("showroom_cars"),
  showroom_rent: cards("showroom_cars", 4),
  showroom_saved: cards("showroom_cars"),
  showroom_car: one("showroom_cars"),
  showroom_test_drive: one("showroom_cars"),
  showroom_rental: one("showroom_cars"),
  showroom_sell: own("directions_car"),
  my_showroom: own("directions_car"),
  // 310 A real estate company.
  realty_home: large("realty_projects"),
  realty_search: large("realty_projects", 4, true),
  realty_saved: large("realty_projects", 2),
  realty_project: one("realty_projects"),
  realty_unit: one("realty_projects"),
  realty_tour: one("realty_projects"),
  realty_visit: one("realty_projects"),
  realty_compare: cards("realty_projects", 2),
  realty_contract: own("description"),
  my_realty: own("key"),
  // 331 Home services.
  hs_home: cards("home_services"),
  hs_orders: own("receipt_long"),
  hs_work: own("build"),
  // The other kinds a designer's template can be for.
  services: rows("services"),
  classes: rows("services"),
  appointments: own("event"),
  memberships: own("card_membership"),
  articles: rows("articles"),
  bookmarks: rows("articles", 3),
  events: rows("events"),
  tickets: own("confirmation_number"),
  campaigns: rows("campaigns"),
  my_donations: own("volunteer_activism"),
};

/** What a page around `screen` shows, in an app of `engine` (without one, a store); a screen this list doesn't know is the person's own. */
export function plainScreen(screen: string, engine?: string | null): PlainScreen {
  const list = LISTS[(engine ?? "store") as AppType] ?? "products";
  // A shop's products and a showroom's cars two by two, the rest a row each.
  const grid = list === "products" || list === "showroom_cars" || list === "hotels";
  const look = list === "realty_projects" ? "large" : grid ? "cards" : "rows";
  if (screen === "search") return { look, from: list, most: 6, search: true };
  if (screen === "favorites") return { look, from: list, most: grid ? 4 : 3 };
  if (screen === "cart") return rows(engine === "food" ? "dishes" : "products", 3);
  const drawn = SCREENS[screen] ?? own("person");
  return drawn.look === "own" ? { ...drawn, id: screen } : drawn;
}

/** 313 The shop's own screen in the project's flower look, where it has one (Studio's `screens.shop`); null for every other screen. */
export function shopScreen(screen: string | null | undefined, engine: string | null | undefined, screens: Pick<StudioScreens, "shop"> | null | undefined): PlainScreen | null {
  if (screen !== "search" || engine !== "store" || !screens?.shop) return null;
  return { look: "cards", from: "products", most: 6, search: true, shop: screens.shop.look };
}

const ICONS: Partial<Record<PlainRows, IconName>> = {
  products: "shopping_bag",
  courses: "school",
  bundles: "school",
  teachers: "co_present",
  parts: "school",
  services: "event",
  listings: "home_work",
  articles: "newspaper",
  school_news: "newspaper",
  events: "event",
  campaigns: "volunteer_activism",
  delivery_services: "local_shipping",
  restaurants: "restaurant",
  dishes: "restaurant_menu",
  vehicle_types: "directions_car",
  showroom_cars: "directions_car",
  realty_projects: "apartment",
  home_services: "build",
  hotels: "hotel",
  rooms: "bed",
  flights: "flight_takeoff",
};

/** The icon of a row without a picture, and of a screen whose rows the content hasn't. */
export function rowsIcon(from: PlainRows): IconName {
  return ICONS[from] ?? "list";
}

/** The rows a screen takes from the content, with the most it shows of each. */
export function plainScreenTakes(screen: PlainScreen): { from: PlainRows; most: number }[] {
  switch (screen.look) {
    case "chat":
      return [];
    case "own":
      return screen.from ? [{ from: screen.from, most: 1 }] : [];
    case "one":
      return [{ from: screen.from, most: 1 }, ...(screen.rows ? [{ from: screen.rows, most: screen.most ?? 4 }] : [])];
    default:
      return [{ from: screen.from, most: screen.most }];
  }
}
