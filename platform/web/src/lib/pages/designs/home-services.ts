import { accountTab, button, contact, days, faq, homeTab, hours, link, list, question, quickLinks, quote, screen, screenTab, slide, slider, stat, stats, testimonials, WEEKDAYS_ONLY, type Design } from "./build";
import { aboutPage, contactPage, questionsPage, who } from "./pages";

// 331 A company that sends professionals to people's homes: the app's own
// screens show the services, who is nearest, their prices and the way to
// the door; these pages say who the company is and answer questions. Three
// looks: blue on white, a tool-room green and brick. Flat, no gradients.

const tabs = [homeTab, screenTab("services", "Services", "category", "hs_home"), screenTab("requests", "Requests", "receipt_long", "hs_orders"), screenTab("messages", "Messages", "chat", "messages"), accountTab];

const PRICE = question("How do I know the price?", "Choose a service and say what is wrong. The professionals near you send their prices, and you choose one before anyone comes.");
const PAY = question("How do I pay?", "When the work is done, in cash or by card in the app.");
const KNOW = question("Who comes to my home?", "People we have checked ourselves. You see their photo, their earlier work and what other customers said before you choose.");
// Said as the services' designs say them (./bookings.ts), so they are in every language already.
const AREAS = question("Which areas do you cover?", "The whole city and the towns nearby. Enter your address when you book to check.");
const TOOLS = question("Do you bring your own equipment?", "Yes. Our team brings everything, from cleaning products to ladders: you only need to let us in.");
const AGAIN = question("What if I'm not happy with the job?", "Tell us within 24 hours and we come back to put it right, at no cost.");

const QUOTES = [
  quote("The handyman fixed three things in an hour and cleaned up after.", "Gül S.", "Customer"),
  quote("They cleaned our flat before we moved in. It looked brand new.", "Lina A.", "Customer"),
  quote("Same two people every Thursday, always on time. I trust them with my keys.", "Hakan D.", "Weekly customer"),
];

const NUMBERS = [stat("10+", "Years of work"), stat("2,000+", "Jobs done"), stat("4.9", "Average rating")];

const STORY =
  "<p>{app} began with one van, two people and a list of neighbours who needed a hand. Today our team cleans and fixes homes all over the city, but we work the same way: on time, careful with your things, and happy to explain what we did. Every team member is trained, insured and someone we know well. If anything isn't right, tell us within a day and we'll come back to fix it.</p>";

const slides = () =>
  slider(
    [
      slide("What needs fixing?", "Prices from the professionals near you", screen("hs_home")),
      slide("See who is coming", "Follow them on the map to your door", screen("hs_orders")),
      slide("Your home, taken care of", "Every job has a warranty", screen("hs_home")),
    ],
    false,
  );

const pages = () => [
  aboutPage({
    story: STORY,
    people: { title: "Our team", list: [who("yusuf", "Team lead"), who("tarek", "Technician"), who("mariam", "Cleaning team"), who("nadia", "Bookings")] },
    numbers: NUMBERS,
    photos: { title: "Before and after", files: [["art-room-before.png", "Before"], ["art-room-living.png", "After"], "art-room-kitchen.png", "art-room-bedroom.png", "art-home-maadi.png", "art-home-garden-city.png"] },
  }),
  contactPage("<p>A question about a service or your booking? Call us, write, or send us a message here: we answer the same day.</p>", hours("Working hours", [...days(WEEKDAYS_ONLY, "08:00", "19:00"), ...days(["sat"], "09:00", "15:00")])),
  questionsPage("<p>How booking works, and what to expect when we come.</p>", [PRICE, KNOW, AREAS, TOOLS, PAY, AGAIN]),
];

const ways = () =>
  quickLinks([
    link("category", "Our services", screen("hs_home")),
    link("receipt_long", "My requests", screen("hs_orders")),
    link("chat", "Messages", screen("messages")),
    link("person", "Account", screen("account")),
  ]);

const home = (blocks: Design["pages"][number]["blocks"]): Design["pages"][number] => ({ slug: "home", title: "Home", show_title: false, blocks });
const services = (title: string, layout: "carousel" | "list" | "grid", limit = 9) => list("services", title, "home_services", layout, { limit, seeAll: screen("hs_home") });

export const HOME_SERVICES_DESIGNS: Design[] = [
  {
    id: "home-services-clear",
    kind: "home_services",
    name: "Clear",
    description: "Black and one blue on white: every service at once, then how it works and what people ask.",
    look: { template: "minimal", corners: "round", cards: "flat", font: "Manrope", secondary_color: "#0071E3", theme_mode: "light" },
    tabs,
    pages: [
      home([
        slides(),
        services("Our services", "grid"),
        ways(),
        button("requests", "My requests", screen("hs_orders"), "outlined", "receipt_long"),
        stats(NUMBERS),
        faq("Questions", [PRICE, AREAS, PAY, AGAIN]),
        testimonials("What customers say", QUOTES),
        contact(),
      ]),
      ...pages(),
    ],
  },
  {
    id: "home-services-workshop",
    kind: "home_services",
    name: "Workshop",
    description: "Deep green and paper: the services side by side, and what customers say.",
    look: { template: "classic", corners: "soft", cards: "elevated", font: "Plus Jakarta Sans", secondary_color: "#8A6D3B", theme_mode: "light" },
    tabs,
    pages: [
      home([
        slides(),
        button("ask", "Our services", screen("hs_home"), "filled", "category"),
        services("Our services", "carousel"),
        testimonials("What customers say", QUOTES),
        stats(NUMBERS),
        ways(),
        faq("Questions", [KNOW, PRICE, AGAIN, TOOLS]),
        contact(),
      ]),
      ...pages(),
    ],
  },
  {
    id: "home-services-brick",
    kind: "home_services",
    name: "Brick",
    description: "Warm brick on white with thin lines: the services as a list, for a company with many of them.",
    look: { template: "minimal", corners: "sharp", cards: "outlined", font: "DM Sans", secondary_color: "#B5532F", theme_mode: "light" },
    tabs,
    pages: [
      home([
        ways(),
        services("Our services", "list", 12),
        button("requests", "My requests", screen("hs_orders"), "outlined", "receipt_long"),
        stats(NUMBERS),
        slides(),
        testimonials("What customers say", QUOTES),
        faq("Questions", [PRICE, KNOW, PAY, AREAS]),
        contact(),
      ]),
      ...pages(),
    ],
  },
];
