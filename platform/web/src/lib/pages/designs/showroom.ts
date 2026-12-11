import {
  accountTab,
  button,
  card,
  cards,
  contact,
  days,
  faq,
  field,
  form,
  homeTab,
  hours,
  link,
  list,
  notice,
  page,
  question,
  quickLinks,
  quote,
  screen,
  screenTab,
  slide,
  slider,
  stat,
  stats,
  testimonials,
  text,
  WEEKDAYS_ONLY,
  type Design,
} from "./build";
import { aboutPage, contactPage, otherPage, questionsPage, who } from "./pages";

// 260 B A car showroom: the app's own screens show the cars (for sale and
// for rent), book a test drive, rent a car and take an offer on the
// person's own car; these pages say who the showroom is, how selling your
// car to it works, and answer questions. Three looks after the approved
// board: the gazette (ink and claret), the telemetry (graphite and signal
// red) and the salon (sand, espresso and slate blue). Flat, no gradients.

const showroomTabs = [
  homeTab,
  screenTab("cars", "Cars", "directions_car", "showroom_cars"),
  screenTab("saved", "Saved", "favorite", "showroom_saved"),
  screenTab("bookings", "Bookings", "calendar_month", "my_showroom"),
  accountTab,
];

const DRIVE = question("Can I take a car for a test drive?", "Yes. Open the car in the app, choose Book a test drive and pick a time; it takes about thirty minutes. Bring your driving licence.");
const RENT = question("How does renting work?", "Choose a car for rent, your days and whether you want insurance or delivery. You pay a deposit in the app and the rest when you pick the car up.");
const SECURITY = question("Is there a security deposit?", "Yes, for rentals. It's shown before you book and given back within seven days of returning the car, unless something needs repairing.");
const SELL = question("Will you buy my car?", "Tell us about it in the app with a few photos. We answer with an offer within a day and check the car at the showroom before we agree.");
const INSPECT = question("Are your used cars checked?", "Every used car is inspected at the showroom: the body, the engine and gearbox, the inside, the tyres and brakes. Its report is on its page.");
const PRICE = question("Is the price final?", "The price shown is the car's. Some used cars say the price is negotiable: ask us about them in the app.");
const FINANCE = question("Can I pay in instalments?", "A car for sale may show a monthly estimate. It's only an estimate, not a finance offer: we'll tell you the real terms at the showroom.");
const CANCEL = question("Can I cancel a rental?", "Yes, from My bookings in the app, until the time shown when you booked. A rental cancelled in time is refunded.");

const QUOTES = [
  quote("I booked a test drive on Thursday night and drove the car home on Saturday. Clear prices, no pressure.", "Faisal A.", "Bought a used Porsche"),
  quote("They answered my offer within the day, checked the car in an hour and paid what they said.", "Noura K.", "Sold her car to the showroom"),
  quote("Rented a car for the weekend, paid the deposit in the app and the car was ready when I arrived.", "Mehmet T.", "Weekend rental"),
];

const NUMBERS = [stat("15", "Years"), stat("120+", "Cars in stock"), stat("150", "Point inspection")];

const STAFF = [who("karim", "Sales"), who("nadia", "Rentals"), who("tarek", "Inspection"), who("zeynep", "Customer care")];

const STORY =
  "<p>{app} started as a small showroom with a handful of cars we would have driven ourselves. Fifteen years later we sell new and used cars, rent cars by the day and buy cars from people who want a fair offer without the trouble. Every used car is inspected before it goes on sale, every price is shown in full, and you can book a test drive or a rental in a minute. Come and see us, or browse our cars in the app first.</p>";

const PHOTOS = [
  ["art-car-dark.png", "In the showroom"],
  ["art-car-teal.png", "Just arrived"],
  ["art-car-yellow.png", "For the weekend"],
  ["art-place-shop.png", "Our showroom"],
  ["art-place-office.png", "Sales office"],
  ["art-banner-rides.png", "Out on the road"],
] as [string, string][];

const sellPage = () =>
  otherPage("sell", "Sell your car", [
    text("sell-intro", "<p>Selling your car to {app} takes three steps, and you decide at the end.</p>"),
    cards("sell-steps", "How it works", [
      card("1. Tell us about it", "The make, model, year, kilometres and a few photos, in the app."),
      card("2. Get an offer", "We answer within a day with what we would pay."),
      card("3. Bring it in", "A short inspection at the showroom, then the offer is yours to accept."),
    ]),
    button("sell-now", "Get an offer", screen("showroom_sell"), "filled", "sell"),
    faq("Selling questions", [SELL, INSPECT, PRICE, FINANCE], "sell-questions"),
    form(
      "sell-form",
      "Rather talk to us?",
      [field("name", "text", "Your name", true), field("phone", "phone", "Phone number", true), field("car", "text", "Your car (make, model, year)", true), field("message", "long_text", "Anything we should know")],
      "Send",
      "Thank you. We'll call you within a working day.",
    ),
  ]);

const showroomPages = () => [
  sellPage(),
  aboutPage({ story: STORY, people: { title: "The team", list: STAFF }, numbers: NUMBERS, photos: { title: "At the showroom", files: PHOTOS } }),
  contactPage("<p>Come and see the cars, or ask us anything here. We answer messages the same day.</p>", hours("Showroom", days([...WEEKDAYS_ONLY, "sat"], "09:00", "21:00"), "Test drives until an hour before closing.")),
  questionsPage("<p>What our customers ask us most.</p>", [DRIVE, RENT, SECURITY, SELL, INSPECT, PRICE, FINANCE, CANCEL]),
];

const RENT_NOTICE = () => notice("info", "Rent by the day: pay a deposit in the app and the rest at pick-up.", "Cars for rent", screen("showroom_rent"), "rent");

const ways = () =>
  quickLinks([
    link("directions_car", "Cars for sale", screen("showroom_cars")),
    link("key", "Cars for rent", screen("showroom_rent")),
    link("sell", "Sell your car", screen("showroom_sell")),
    link("calendar_month", "My bookings", screen("my_showroom")),
  ]);

export const SHOWROOM_DESIGNS: Design[] = [
  {
    id: "car-showroom-gazette",
    kind: "car_showroom",
    name: "Gazette",
    description: "Ink and claret on white: the week's cars, the arrivals and selling your car, set like a magazine.",
    look: { template: "minimal", corners: "sharp", cards: "outlined", font: "DM Sans", secondary_color: "#7B1E2C", theme_mode: "light" },
    tabs: showroomTabs,
    pages: [
      {
        slug: "home",
        title: "Home",
        show_title: false,
        blocks: [
          slider(
            [
              slide("This week's picks", "Chosen from our new and used cars", screen("showroom_cars")),
              slide("Rent by the day", "A deposit now, the rest at pick-up", screen("showroom_rent")),
              slide("An offer on your car", "Within a day, after a short inspection", screen("showroom_sell")),
            ],
            false,
          ),
          ways(),
          list("cars", "Just arrived", "showroom_cars", "list", { limit: 6, seeAll: screen("showroom_cars") }),
          RENT_NOTICE(),
          button("sell", "Sell your car", page("sell"), "outlined", "sell"),
          stats(NUMBERS),
          testimonials("What customers say", QUOTES),
          faq("Questions", [DRIVE, RENT, SELL, INSPECT]),
          contact(),
        ],
      },
      ...showroomPages(),
    ],
  },
  {
    id: "car-showroom-telemetry",
    kind: "car_showroom",
    name: "Telemetry",
    description: "Graphite and one signal red: the featured cars and their specs, then renting and selling.",
    look: { template: "minimal", corners: "soft", cards: "outlined", font: "DM Sans", secondary_color: "#E1251B", theme_mode: "dark" },
    tabs: showroomTabs,
    pages: [
      {
        slug: "home",
        title: "Home",
        show_title: false,
        blocks: [
          slider(
            [
              slide("Featured this week", "Every car with its specs and inspection", screen("showroom_cars")),
              slide("Book a test drive", "Thirty minutes, at a time that suits you", screen("showroom_cars")),
              slide("Cars for rent", "Daily and weekly prices, shown in full", screen("showroom_rent")),
            ],
            false,
          ),
          list("featured", "Featured", "showroom_cars", "carousel", { featured: true, seeAll: screen("showroom_cars") }),
          ways(),
          list("cars", "In stock now", "showroom_cars", "grid", { limit: 4, seeAll: screen("showroom_cars") }),
          RENT_NOTICE(),
          stats(NUMBERS),
          testimonials("What customers say", QUOTES),
          faq("Questions", [INSPECT, DRIVE, RENT, FINANCE]),
          contact(),
        ],
      },
      ...showroomPages(),
    ],
  },
  {
    id: "car-showroom-salon",
    kind: "car_showroom",
    name: "Salon",
    description: "Warm sand and soft corners: cars chosen for you, the arrivals, renting and selling, calmly.",
    look: { template: "classic", corners: "round", cards: "elevated", font: "Plus Jakarta Sans", secondary_color: "#3B5563", theme_mode: "light" },
    tabs: showroomTabs,
    pages: [
      {
        slug: "home",
        title: "Home",
        show_title: false,
        blocks: [
          text("welcome", "<h2>A car that suits you, without the rush</h2><p>Browse {app}'s cars, book a test drive or rent one for the weekend.</p>"),
          slider(
            [
              slide("Chosen for you", "New and used cars we would drive ourselves", screen("showroom_cars")),
              slide("A car for the weekend", "Choose your days and pay a deposit in the app", screen("showroom_rent")),
              slide("Selling your car?", "We come back to you within a day", screen("showroom_sell")),
            ],
            false,
          ),
          list("cars", "Newly arrived", "showroom_cars", "carousel", { seeAll: screen("showroom_cars") }),
          ways(),
          button("drive", "Book a test drive", screen("showroom_cars"), "filled", "directions_car"),
          testimonials("What customers say", QUOTES),
          faq("Questions", [DRIVE, SECURITY, SELL, CANCEL]),
          contact(),
        ],
      },
      ...showroomPages(),
    ],
  },
];
