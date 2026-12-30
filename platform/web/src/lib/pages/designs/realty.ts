import {
  accountTab,
  button,
  contact,
  days,
  faq,
  homeTab,
  hours,
  link,
  list,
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
import { aboutPage, contactPage, questionsPage, who } from "./pages";

// 310 A real estate company: the app's own screens show the projects and
// their homes, the rooms all around, the instalments, the visit and the
// contract; these pages say who the company is and answer questions. Three
// looks, all of them by day: calm (green on mist), sand and sea. Flat, no
// gradients.

const realtyTabs = [homeTab, screenTab("search", "Search", "search", "realty_search"), screenTab("saved", "Saved", "favorite", "realty_saved"), screenTab("mine", "My home", "key", "my_realty"), accountTab];

const VISIT = question("How do I see a home?", "Open it in the app, choose Book a visit, then a day and a time. We confirm it with you and meet you there.");
const PLAN = question("How do instalments work?", "A project's page shows its down payment and how long it is paid over. Move the numbers in the app to see what each instalment would be.");
const RESERVE = question("Can I reserve a home?", "Yes. Tell us which one and we'll put it aside while you decide, for a time we agree on together.");
const CONTRACT = question("Where is my contract?", "In the app, under My home: read it, agree to it, and follow what is paid and what is due next.");
const HANDOVER = question("When will I get my key?", "Each project's page says its handover date. Homes that are ready can be yours as soon as the contract is signed.");
const RENT = question("Do you have homes for rent?", "Yes. Open Search and choose For rent to see them all with their monthly price.");

const QUOTES = [
  quote("I walked through the rooms on my phone first, so the visit was only to be sure. We signed that week.", "Hana M.", "Bought a three-bedroom home"),
  quote("I always know what I paid and what is next. No calls, no papers to look for.", "Karim S.", "Paying in instalments"),
  quote("They listened to what we needed and showed us three homes, not thirty.", "Fatma Y.", "Moved in last spring"),
];

const NUMBERS = [stat("12", "Years"), stat("6", "Projects"), stat("900+", "Homes delivered")];

const STAFF = [who("nadia", "Sales"), who("karim", "Sales"), who("zeynep", "Contracts"), who("tarek", "Handover")];

const STORY =
  "<p>{app} started with one building and a promise: say what the home is, what it costs and when it will be ready, and keep to it. Twelve years later we work on several projects at a time, and we still meet every buyer ourselves. You can see each home in the app from the inside, work out its instalments and choose the time of your visit. When you find yours, the contract and every payment are there too.</p>";

const PHOTOS = [
  ["art-place-office.png", "Our office"],
  ["art-home-zayed.png", "Ready homes"],
  ["art-room-living.png", "Family homes"],
  ["art-home-garden-city.png", "Villas"],
  ["art-home-maadi.png", "Ready homes"],
  ["art-room-kitchen.png", "Family homes"],
] as [string, string][];

const pages = () => [
  aboutPage({ story: STORY, people: { title: "Who you'll meet", list: STAFF }, numbers: NUMBERS, photos: { title: "Where we work", files: PHOTOS } }),
  contactPage("<p>Come and have a coffee with us, or ask us anything here. We answer messages the same day.</p>", hours("Our office", days([...WEEKDAYS_ONLY, "sat"], "10:00", "18:00"))),
  questionsPage("<p>What people ask us before they choose.</p>", [VISIT, PLAN, RESERVE, CONTRACT, HANDOVER, RENT]),
];

const ways = () =>
  quickLinks([
    link("apartment", "Projects", screen("realty_home")),
    link("search", "Search homes", screen("realty_search")),
    link("favorite", "Saved homes", screen("realty_saved")),
    link("key", "My home", screen("my_realty")),
  ]);

const home = (blocks: Design["pages"][number]["blocks"]): Design["pages"][number] => ({ slug: "home", title: "Home", show_title: false, blocks });
const projects = (title: string, layout: "carousel" | "list" | "grid", limit = 6) => list("projects", title, "realty_projects", layout, { limit, seeAll: screen("realty_home") });

export const REALTY_DESIGNS: Design[] = [
  {
    id: "realty-calm",
    kind: "realty",
    name: "Calm",
    description: "One quiet green on mist: the projects first, then how to search, visit and follow your contract.",
    look: { template: "minimal", corners: "round", cards: "flat", font: "DM Sans", secondary_color: "#7D9A92", theme_mode: "light" },
    tabs: realtyTabs,
    pages: [
      home([
        slider(
          [
            slide("Find the home that suits you", "New projects and homes ready to live in", screen("realty_home")),
            slide("Walk through it from here", "The rooms all around, on your phone", screen("realty_home")),
            slide("Choose the time of your visit", "We confirm it and meet you there", screen("realty_search")),
          ],
          false,
        ),
        projects("Our projects", "list"),
        ways(),
        button("search", "Search every home", screen("realty_search"), "outlined", "search"),
        stats(NUMBERS),
        testimonials("What our buyers say", QUOTES),
        faq("Questions", [VISIT, PLAN, CONTRACT, HANDOVER]),
        contact(),
      ]),
      ...pages(),
    ],
  },
  {
    id: "realty-sand",
    kind: "realty",
    name: "Sand",
    description: "Warm sand and clay: a few words of welcome, the projects side by side and what buyers say.",
    look: { template: "classic", corners: "round", cards: "elevated", font: "Plus Jakarta Sans", secondary_color: "#B07A52", theme_mode: "light" },
    tabs: realtyTabs,
    pages: [
      home([
        text("welcome", "<h2>A home you'll want to come back to</h2><p>See {app}'s projects, look inside each home and work out its instalments.</p>"),
        slider(
          [
            slide("Now selling", "Homes in our newest project", screen("realty_home")),
            slide("Pay over the years", "A down payment, then equal instalments", screen("realty_home")),
            slide("Ready to move in", "Homes with their keys waiting", screen("realty_search")),
          ],
          false,
        ),
        projects("Projects", "carousel"),
        button("search", "Search every home", screen("realty_search"), "filled", "search"),
        testimonials("What our buyers say", QUOTES),
        ways(),
        faq("Questions", [PLAN, RESERVE, HANDOVER, RENT]),
        contact(),
      ]),
      ...pages(),
    ],
  },
  {
    id: "realty-sea",
    kind: "realty",
    name: "Sea",
    description: "Deep blue on white, thin lines: the search and the projects two by two, for a company with many homes.",
    look: { template: "minimal", corners: "soft", cards: "outlined", font: "DM Sans", secondary_color: "#3F8FA8", theme_mode: "light" },
    tabs: realtyTabs,
    pages: [
      home([
        slider(
          [
            slide("Where would you like to live?", "Search by place, rooms and price", screen("realty_search")),
            slide("Every storey, every home", "Tap the building to see what is free", screen("realty_home")),
            slide("Your contract in your pocket", "What is paid and what comes next", screen("my_realty")),
          ],
          false,
        ),
        ways(),
        projects("Our projects", "grid", 4),
        button("visit", "Book a visit", screen("realty_search"), "filled", "event_available"),
        stats(NUMBERS),
        faq("Questions", [VISIT, RESERVE, RENT, CONTRACT]),
        testimonials("What our buyers say", QUOTES),
        contact(),
      ]),
      ...pages(),
    ],
  },
];
