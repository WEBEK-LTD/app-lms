import { DOCS, type DocDefault } from "@/content/docs";
import { PRIVACY, REFUND, TERMS, type LegalDefault } from "@/content/legal";
import { ALL_SOLUTIONS, FAQ, INTEGRATION_COUNTS, numberWord, STEPS } from "../marketing";
import { HOME_STUDIO_KIND_COUNT } from "../studio/home-kinds";
import { inlineText, parseMarkdown, type Block, type Inline } from "./markdown";
import { hasUnplacedBlock } from "./legal-diff";

/**
 * yallapp.com.tr's texts the team edits in the admin (Website content). Each
 * page or section has its fields with defaults equal to the text in code, so
 * a page shows exactly what it did until someone saves an edit; an edit is
 * kept per page in `site_content` and "Back to the default text" removes it.
 */

/** "line": one line; "text": a short paragraph; "markdown": a long text in Markdown (lib/content/markdown.ts). */
export type ContentFieldKind = "line" | "text" | "markdown";

export interface ContentField {
  name: string;
  label: string;
  kind: ContentFieldKind;
  max: number;
  hint?: string;
}

/** The admin's groups. "Guides" holds the documentation's articles (/docs), which replaced the guides. */
export type ContentGroup = "Home page" | "Pages" | "Guides" | "Legal pages";

export interface ContentPage {
  key: string;
  group: ContentGroup;
  title: string;
  /** Where the text shows, for the preview link. */
  path: string;
  /** What a save rebuilds: one page, or with "layout" every page under the path. */
  revalidate: { path: string; type?: "page" | "layout" };
  fields: ContentField[];
  defaults: Record<string, string>;
}

const PAGE_HEADER: ContentField[] = [
  { name: "eyebrow", label: "Label above the title", kind: "line", max: 40 },
  { name: "title", label: "Title", kind: "line", max: 120 },
  { name: "intro", label: "Introduction", kind: "text", max: 400 },
];

const CONTACT_HINT =
  "{{contact_email}}, {{contact_whatsapp}} and {{contact_whatsapp_url}} (the international WhatsApp number), {{contact_whatsapp_turkiye}} and {{contact_whatsapp_turkiye_url}} (in Türkiye), {{contact_whatsapp_egypt}} and {{contact_whatsapp_egypt_url}} (in Egypt) show the contact details from Settings.";

const MARKDOWN_HINT =
  "Markdown: a blank line between paragraphs, ## for a heading, - for a list, **bold**, *italic*, `code` and [a link](https://…). HTML isn't allowed.";

export const FAQ_HINT =
  "## starts a group of questions, ### a question, and the text under it is the answer (Markdown). " + MARKDOWN_HINT.replace("Markdown: ", "");

export const GUIDE_HINT =
  "Text before the first ## heading is the introduction. A “## Before you start” section becomes the checklist box, every other ## section is a numbered step, > lines inside a step are its note, and text after a last --- line ends the guide. " +
  MARKDOWN_HINT.replace("Markdown: ", "");

export const DOC_HINT =
  "Text before the first ## heading is the introduction. A “## Before you start” section becomes the checklist box, every other ## section is a part of the article (numbered in step-by-step articles) and gets its own link, ### starts a smaller heading, > lines are notes, a line of ~~~ before and after shows code as it is, and text after a last --- line ends the article. " +
  MARKDOWN_HINT.replace("Markdown: ", "");

/** The FAQ in code, as the Markdown the admin edits. */
export function faqMarkdown(groups: { title: string; items: { q: string; a: string }[] }[]): string {
  return groups.map((g) => [`## ${g.title}`, ...g.items.map((item) => `### ${item.q}\n\n${item.a}`)].join("\n\n")).join("\n\n") + "\n";
}

function docPage(article: DocDefault): ContentPage {
  return {
    key: article.key,
    group: "Guides",
    title: article.title,
    path: `/docs/${article.slug}`,
    // Article titles are in every documentation page's menu and in its index.
    revalidate: { path: "/docs", type: "layout" },
    fields: [
      { name: "title", label: "Title", kind: "line", max: 120 },
      { name: "description", label: "Description", kind: "text", max: 300, hint: "Shown in the documentation's index, to search engines and in link previews." },
      { name: "body", label: "Article", kind: "markdown", max: 40_000, hint: DOC_HINT },
    ],
    defaults: { title: article.title, description: article.description, body: article.body },
  };
}

function legalPage(page: LegalDefault): ContentPage {
  return {
    key: page.key,
    group: "Legal pages",
    title: page.title,
    path: page.path,
    revalidate: { path: page.path },
    fields: [
      { name: "title", label: "Title", kind: "line", max: 120 },
      { name: "updated", label: "Last updated", kind: "line", max: 40, hint: "Shown under the title, like 12 October 2026." },
      { name: "body", label: "Text", kind: "markdown", max: 50_000, hint: `${MARKDOWN_HINT} ${CONTACT_HINT}` },
    ],
    defaults: { title: page.title, updated: page.updated, body: page.body },
  };
}

/** 20 The editable header of each solution page, by kind (lib/app/kinds.ts); its key, title and address come from the kind. */
/** 322 A page that sells: its heading says what people search for, and its slogan opens the line under it. */
const SOLUTION_HEADERS: Record<string, { eyebrow: string; title: string; intro: string }> = {
  // SEO: Studio's kinds of business.
  food: {
    eyebrow: "Food delivery apps",
    title: "Every restaurant you deliver for, in one app",
    intro:
      "Customers order from your restaurants and follow the courier on the map; each restaurant runs its orders from its own tab, all managed in Yallapp Studio.",
  },
  "multi-vendor": {
    eyebrow: "Multi-vendor apps",
    title: "Restaurants, supermarkets and shops, in one app of yours",
    intro:
      "Customers order from every place and follow their order live; each place runs its orders, menu and stock from its own panel, and support stays with you, all managed in Yallapp Studio.",
  },
  rides: {
    eyebrow: "Ride hailing and taxi apps",
    title: "A white-label taxi app for your riders and drivers",
    intro:
      "Your rides and taxis, on your riders' map: riders ask for a ride and follow the driver live, and your drivers take rides in their own app, all managed in Yallapp Studio.",
  },
  school: {
    eyebrow: "School apps",
    title: "A school app for parents, students and staff",
    intro:
      "Your school's day, in every family's pocket: students and parents in your school's app, teachers and staff in its staff app, with the timetable, homework, check-in at the gate, the bus, the library and the parents' area, all managed in Yallapp Studio.",
  },
  university: {
    eyebrow: "University apps",
    title: "Your university, from registration to results",
    intro:
      "Faculties and programs, course registration with advisors, lectures, attendance and results by term with the GPA and transcript, all managed in Yallapp Studio.",
  },
  instructors: {
    eyebrow: "Apps for academies with many teachers",
    title: "Many teachers, one academy app",
    intro:
      "Each teacher with their page, courses and students; teachers build courses in their own staff app and you review them, with shares and statements, all managed in Yallapp Studio.",
  },
  // 260.8
  car_showroom: {
    eyebrow: "Car showroom apps",
    title: "Your showroom, open on every customer's phone",
    intro: "New and used cars for sale, cars for rent paid in the app, test drives and cars people offer you, all managed in Yallapp Studio.",
  },
  // 310.8
  realty: {
    eyebrow: "Real estate company apps",
    title: "Your projects in people's hands, every client followed to the contract",
    intro: "Projects floor by floor, homes in 360° photos, instalments, visits and contracts in your own app, with a CRM for your sales team, all managed in Yallapp Studio.",
  },
  // SEO: Studio's delivery companies.
  delivery: {
    eyebrow: "Delivery apps",
    title: "A delivery app for your courier company",
    intro:
      "Your delivery company, in your customers' pockets: customers send parcels and follow them live on the map, and your couriers take jobs and collect cash in Yallapp Courier or an app under your name, all run from Yallapp Studio.",
  },
  academy: {
    eyebrow: "Academy apps",
    title: "A mobile app for your academy and online courses",
    intro:
      "Your academy, in your students' pockets: courses, protected lessons, quizzes and progress in your own app, from your WordPress LMS, Teachable, Thinkific, your own API, or courses you add in the dashboard.",
  },
  store: {
    eyebrow: "Store apps",
    title: "Turn your online store into a mobile app",
    intro:
      "Your shop, one tap away: products, a cart and your own checkout in a branded mobile app, from WooCommerce, Shopify, ikas, Ticimax, IdeaSoft, Wix, Salla, Zid, your own API, or products you add in the dashboard with card payments.",
  },
  restaurant: {
    eyebrow: "Restaurant & café apps",
    title: "Your own restaurant ordering app",
    intro:
      "Your menu, ordered from your customers' phones: dishes with their options, pickup or delivery, now or for later, card payments and a kitchen screen that tells customers where their order is, in a branded app with your restaurant's name.",
  },
  bookings: {
    eyebrow: "Bookings apps",
    title: "Appointments, booked in your own app",
    intro:
      "Services, your team and real free times, from Amelia, BookingPress, LatePoint, SimplyBook.me, your own API, or a setup in the dashboard. Customers book in seconds and pay at your business.",
  },
  clinic: {
    eyebrow: "Clinic apps",
    title: "Your clinic, booked from your patients' phones",
    intro:
      "Patients choose a doctor and a free time, answer your intake questions and see their visits, in an app with your clinic's name. Only your clinic sees the answers.",
  },
  fitness: {
    eyebrow: "Gym & fitness apps",
    title: "Your classes, booked from your members' phones",
    intro:
      "Members see your weekly timetable, book a spot until a class is full and buy their membership by card, in an app with your gym's name.",
  },
  // 84.1
  services: {
    eyebrow: "Services & company apps",
    title: "Your company, booked from your customers' phones",
    intro:
      "Your services, your team and your offers in an app with your name: customers read about you, see what's on offer and book a time, from your booking system or a setup in the dashboard.",
  },
  real_estate: {
    eyebrow: "Real estate apps",
    title: "Your listings, with search, favorites and messages",
    intro: "Add your properties in the dashboard. People search them with filters, save favorites and message your office, in an app with your name on it.",
  },
  events: {
    eyebrow: "Events & tickets apps",
    title: "Your events, with tickets in every pocket",
    intro:
      "Publish your programme in your own app. People get free tickets or buy paid ones, keep them with a QR code on their phone, and you check them at the door.",
  },
  news: {
    eyebrow: "News & blog apps",
    title: "Your stories, on your readers' home screens",
    intro:
      "Articles, sections and breaking-news alerts in your own app, from your WordPress site, any site with an RSS feed, your own API, or articles you write in the dashboard.",
  },
  charity: {
    eyebrow: "Charity & donation apps",
    title: "Your campaigns, one tap from a donation",
    intro:
      "Campaigns with their story and progress, donations paid into your own iyzico, Kashier, Fawaterk, Stripe or PayPal account and a receipt for every donor, in an app with your name on it.",
  },
};

/** A page whose editable part is its header: the label, the title and the introduction. */
function headerPage(key: string, title: string, path: string, defaults: { eyebrow: string; title: string; intro: string }): ContentPage {
  return { key, group: "Pages", title, path, revalidate: { path }, fields: PAGE_HEADER, defaults };
}

/** 32 Counts in the default texts follow the registries (lib/app/kinds.ts, lib/marketing.ts). */
/** Every kind with a solutions page, the app editor's and Studio's (the home's badge). */
const ALL_KIND_COUNT = numberWord(ALL_SOLUTIONS.length);
/** The home's Studio kinds (lib/studio/home-kinds.ts). */
const STUDIO_KIND_COUNT = numberWord(HOME_STUDIO_KIND_COUNT);
const STEPS_TITLE = `From sign-up to the app stores in ${numberWord(STEPS.length)} steps`;

export const CONTENT_PAGES: ContentPage[] = [
  {
    key: "home",
    group: "Home page",
    title: "Home page",
    path: "/",
    revalidate: { path: "/" },
    fields: [
      { name: "badge", label: "Label above the title", kind: "line", max: 60 },
      { name: "title", label: "Title", kind: "line", max: 120 },
      {
        name: "titleWords",
        label: "Title: words that take turns",
        kind: "line",
        max: 200,
        hint: "Separated by commas. Shown in colour one after another, after the title's first part (up to its first comma). They turn only with the title they were written for: the default title, or a title you edit together with these words. Screen readers and search engines read the title as it is.",
      },
      { name: "intro", label: "Introduction", kind: "text", max: 400 },
      { name: "primaryCta", label: "WhatsApp button", kind: "line", max: 40 },
      { name: "secondaryCta", label: "Second button", kind: "line", max: 40, hint: "Opens How it works." },
      { name: "solutionsTitle", label: "App types: title", kind: "line", max: 120 },
      { name: "solutionsText", label: "App types: text", kind: "text", max: 300 },
      { name: "featuresTitle", label: "Features: title", kind: "line", max: 120 },
      { name: "featuresText", label: "Features: text", kind: "text", max: 300 },
      { name: "integrationsTitle", label: "Integrations: title", kind: "line", max: 120 },
      { name: "integrationsText", label: "Integrations: text", kind: "text", max: 300 },
      { name: "dashboardTitle", label: "Dashboard: title", kind: "line", max: 120 },
      { name: "dashboardText", label: "Dashboard: text", kind: "text", max: 300 },
      { name: "compareTitle", label: "Comparison: title", kind: "line", max: 120 },
      { name: "compareText", label: "Comparison: text", kind: "text", max: 300 },
      { name: "stepsTitle", label: "Steps: title", kind: "line", max: 120 },
      { name: "plansTitle", label: "Plans: title", kind: "line", max: 120 },
      { name: "plansText", label: "Plans: text", kind: "text", max: 300 },
    ],
    defaults: {
      badge: `Android and iOS apps for ${ALL_KIND_COUNT} kinds of business`,
      title: "Your business, as your own mobile app.",
      titleWords: "your store, your school, your restaurant, your taxi company, your deliveries, your academy",
      intro:
        "Yallapp builds branded Android and iOS apps from the website you already run, from Shopify and other platforms, or with no website at all. Your name, your colors, your pages, published under your own store accounts.",
      primaryCta: "Get started on WhatsApp",
      secondaryCta: "See how it works",
      solutionsTitle: `One platform, ${STUDIO_KIND_COUNT} kinds of Studio apps`,
      solutionsText: "Made in Yallapp Studio: shops, delivery, rides, schools and more, each with its own premium screens in light and dark.",
      featuresTitle: "Everything your app needs",
      featuresText: "Your brand, your pages and your languages, with sign-in, notifications and payments that follow the store rules.",
      integrationsTitle: "Works with what you already use",
      integrationsText: "Your content stays where it is. The app reads it live from your website or platform, or from the Yallapp dashboard.",
      dashboardTitle: "Run your app from one dashboard",
      dashboardText:
        "Set up your app step by step, build its pages with drag and drop, and download every build. No code, and no new store release for every change.",
      compareTitle: "A typical app builder, and Yallapp",
      compareText: "What you often get elsewhere, next to what every Yallapp app does.",
      stepsTitle: STEPS_TITLE,
      plansTitle: "A plan for every app",
      plansText: "Start with Android and add iOS when you're ready. On every plan we publish your app for you, in your own name.",
    },
  },
  {
    key: "contact-band",
    group: "Home page",
    title: "Closing band on every page",
    path: "/",
    revalidate: { path: "/", type: "layout" },
    fields: [
      { name: "title", label: "Title", kind: "line", max: 120 },
      { name: "text", label: "Text", kind: "text", max: 300 },
    ],
    defaults: {
      title: "Ready to put your business in your customers' pockets?",
      text: "Tell us about your business on WhatsApp, or create your account and start the setup today.",
    },
  },
  headerPage("solutions", "Solutions", "/solutions", {
    eyebrow: "Solutions",
    title: "An app for the way your business works",
    intro: "Academies, shops, restaurants, clinics, gyms, events, charities and more each get their own screens, built on the same platform, with or without a website.",
  }),
  ...ALL_SOLUTIONS.map((solution) =>
    headerPage(solution.contentKey, `Solutions: ${solution.name}`, `/solutions/${solution.id}`, SOLUTION_HEADERS[solution.key] ?? { eyebrow: `${solution.name} apps`, title: solution.name, intro: solution.summary }),
  ),
  headerPage("features", "Features", "/features", {
    eyebrow: "Features",
    title: "Everything your app needs, built in",
    intro:
      "Your brand and pages, your customers' languages, sign-in with a code, push notifications, payments and publishing. One app for Android and iOS, changed from your dashboard without a new release.",
  }),
  headerPage("integrations", "Integrations", "/integrations", {
    eyebrow: "Integrations",
    title: "Turn your WordPress, Shopify or Wix site into an app",
    intro:
      `Your content, from wherever it lives: WordPress with ${INTEGRATION_COUNTS.plugins} supported plugins, ${INTEGRATION_COUNTS.platforms} online platforms, RSS feeds, your own API, or no website at all. Your content stays where it is, and your app reads it live.`,
  }),
  headerPage("how-it-works", "How it works", "/how-it-works", {
    eyebrow: "How it works",
    title: STEPS_TITLE,
    intro: "You keep running your business as you do today. Yallapp turns it into your own Android and iOS apps.",
  }),
  headerPage("pricing", "Pricing", "/pricing", {
    eyebrow: "Pricing",
    title: "What your mobile app costs, plan by plan",
    intro: "Start with Android, grow into iOS, and we publish your app for you on every plan. Each app has its own plan. Pay by card in your dashboard, or arrange it with our team on WhatsApp.",
  }),
  {
    key: "faq",
    group: "Pages",
    title: "FAQ",
    path: "/faq",
    revalidate: { path: "/faq" },
    fields: [...PAGE_HEADER, { name: "entries", label: "Questions and answers", kind: "markdown", max: 30_000, hint: `${FAQ_HINT} ${CONTACT_HINT} The free trial's question comes after “How do I pay?” on its own, while Admin › Plans gives one; and the built-in answers name PayPal only while plans can be paid with it (Admin › Settings).` }],
    defaults: {
      eyebrow: "FAQ",
      title: "Questions, answered",
      intro: "Can't find what you're looking for? Read the documentation, or message us on WhatsApp and we'll answer you directly.",
      entries: faqMarkdown(FAQ),
    },
  },
  headerPage("contact", "Contact", "/contact", {
    eyebrow: "Contact",
    title: "Talk to us",
    intro: "Questions about Yallapp, a plan for your business, or help with your apps: we're here.",
  }),
  {
    ...headerPage("docs", "Documentation", "/docs", {
      eyebrow: "Documentation",
      title: "Yallapp documentation",
      intro: "Everything you need to set up, publish and run your app, step by step and in plain words.",
    }),
    // The index's title is in every article's menu.
    revalidate: { path: "/docs", type: "layout" },
  },
  headerPage("developers", "API reference", "/developers", {
    eyebrow: "For developers",
    title: "The Yallapp API reference",
    intro:
      "Every endpoint your app calls, for developers who serve the Yallapp API from their own website. Start with the step-by-step guide, then use this reference.",
  }),
  ...DOCS.map(docPage),
  ...[PRIVACY, TERMS, REFUND].map(legalPage),
];

export function contentPage(key: string): ContentPage | undefined {
  return CONTENT_PAGES.find((p) => p.key === key);
}

/** A page's texts: the saved edit over the defaults (fields the edit lacks keep their default). */
export function contentWith(page: ContentPage, saved: Record<string, string> | null | undefined): Record<string, string> {
  const fields: Record<string, string> = { ...page.defaults };
  for (const field of page.fields) {
    const value = saved?.[field.name];
    if (typeof value === "string" && value.trim() !== "") fields[field.name] = value;
  }
  return fields;
}

/**
 * The home page's title with its words that take turns: the title up to its
 * first comma (Arabic "،" too), the words, and the rest. Null when the title
 * has no comma or there are no words: the title then shows still, as it is.
 */
export function titleWithWords(title: string, words: string): { lead: string; words: string[]; rest: string } | null {
  const list = words
    .split(/[,،]/)
    .map((w) => w.trim())
    .filter(Boolean);
  const at = title.search(/[,،]/);
  if (at < 0 || list.length === 0) return null;
  const lead = title.slice(0, at + 1).trim();
  const rest = title.slice(at + 1).trim();
  return lead && rest ? { lead, words: list, rest } : null;
}

export interface FaqEntry {
  question: string;
  answer: Block[];
}

export interface FaqSection {
  title: string;
  items: FaqEntry[];
}

/** The FAQ Markdown as groups of questions: ## a group, ### a question, the blocks under it its answer. */
export function parseFaq(source: string): FaqSection[] {
  const groups: FaqSection[] = [];
  for (const block of parseMarkdown(source)) {
    if (block.t === "h" && block.level === 2) {
      groups.push({ title: inlineText(block.c), items: [] });
      continue;
    }
    if (block.t === "h" && block.level >= 3) {
      if (!groups.length) groups.push({ title: "Questions", items: [] });
      groups[groups.length - 1]!.items.push({ question: inlineText(block.c), answer: [] });
      continue;
    }
    const items = groups[groups.length - 1]?.items;
    items?.[items.length - 1]?.answer.push(block);
  }
  return groups.filter((g) => g.items.length > 0);
}

export interface GuideStepDoc {
  title: string;
  /** 55 Its anchor when the heading gives one ("{#id}"), else one is made from the title. */
  id?: string;
  body: Block[];
  notice: Block[] | null;
}

export interface GuideDoc {
  intro: Block[];
  /** The "Before you start" checklist. */
  before: { title: string; items: Inline[][] } | null;
  steps: GuideStepDoc[];
  outro: Block[];
}

/** A guide's Markdown as the guide page's parts (see GUIDE_HINT). */
export function parseGuide(source: string): GuideDoc {
  const blocks = parseMarkdown(source);
  const doc: GuideDoc = { intro: [], before: null, steps: [], outro: [] };
  // Text after the last rule, once there are steps, closes the guide.
  const lastRule = blocks.map((b) => b.t).lastIndexOf("hr");
  let section: "intro" | "before" | "step" | "outro" = "intro";
  blocks.forEach((block, index) => {
    if (index === lastRule && doc.steps.length) {
      section = "outro";
      return;
    }
    if (block.t === "h" && block.level === 2 && section !== "outro") {
      const title = inlineText(block.c).trim();
      // 55 "Before you start" in English, Arabic or Turkish.
      if (/^(before you start|قبل أن تبدأ|başlamadan önce)$/i.test(title) && !doc.before) {
        doc.before = { title, items: [] };
        section = "before";
      } else {
        doc.steps.push(block.id ? { title, id: block.id, body: [], notice: null } : { title, body: [], notice: null });
        section = "step";
      }
      return;
    }
    if (section === "intro") doc.intro.push(block);
    else if (section === "outro") doc.outro.push(block);
    else if (section === "before") {
      if (block.t === "ul" || block.t === "ol") doc.before!.items.push(...block.items);
      else if (block.t === "p") doc.before!.items.push(block.c);
    } else {
      const step = doc.steps[doc.steps.length - 1]!;
      if (block.t === "quote") step.notice = [...(step.notice ?? []), ...block.blocks];
      else step.body.push(block);
    }
  });
  return doc;
}

const PLACEHOLDER_IN_TEXT = /\{\{([^{}]*)\}\}/g;

/** The text without its code blocks (between ``` or ~~~ lines) and `code`, where any character is shown as it is. */
function withoutCode(value: string): string {
  return value.replace(/^[ \t]*(```|~~~)[^\n]*\n[\s\S]*?(^[ \t]*\1[ \t]*$|(?![\s\S]))/gm, "").replace(/`[^`\n]*`/g, "");
}
const CONTACT_VALUES = ["contact_email", "contact_whatsapp", "contact_whatsapp_url", "contact_whatsapp_turkiye", "contact_whatsapp_turkiye_url", "contact_whatsapp_egypt", "contact_whatsapp_egypt_url"];

/** Checks the admin's form for a page; the fields to save, or an error per field. */
export function readContentForm(
  page: ContentPage,
  input: Record<string, string>,
  /** 55 An Arabic or Turkish version: a field left empty is left out (the page shows the built-in translation, else the English text). */
  options: { translation?: boolean } = {},
): { ok: true; fields: Record<string, string> } | { ok: false; errors: Record<string, string> } {
  const fields: Record<string, string> = {};
  const errors: Record<string, string> = {};
  for (const field of page.fields) {
    const raw = (input[field.name] ?? "").replace(/\r\n?/g, "\n");
    const value = field.kind === "markdown" ? raw.trim() + "\n" : raw.replace(/\s+/g, " ").trim();
    if (!value.trim() && options.translation) continue;
    if (!value.trim()) errors[field.name] = `Enter the ${field.label.toLowerCase()}.`;
    else if (value.length > field.max) errors[field.name] = `Use at most ${field.max.toLocaleString("en-US")} characters.`;
    // Tags in `code` and in code blocks are shown as they are.
    else if (/<\/?[a-z][^>]*>/i.test(withoutCode(value))) errors[field.name] = "HTML isn't allowed. Use Markdown for bold text and links.";
    else {
      // The pages that fill them in: the legal pages, and 299.7 the FAQ's answers.
      const filled = page.group === "Legal pages" || (page.key === "faq" && field.name === "entries");
      const unknown = [...value.matchAll(PLACEHOLDER_IN_TEXT)].map((m) => m[1]!).find((name) => !filled || !CONTACT_VALUES.includes(name));
      if (unknown !== undefined) errors[field.name] = `{{${unknown}}} isn't a value this page can show.`;
    }
    fields[field.name] = value;
  }
  if (!errors.entries && page.key === "faq" && fields.entries !== undefined && parseFaq(fields.entries).length === 0) {
    errors.entries = "Add at least one ## group with a ### question.";
  }
  // 172 New text from the default that "Add the new text" couldn't place is between two ==== lines until the team moves it.
  if (!errors.body && page.group === "Legal pages" && fields.body !== undefined && hasUnplacedBlock(fields.body)) {
    errors.body = "Move the new text between the ==== lines to its place, then delete the two ==== lines.";
  }
  if (!errors.body && page.group === "Guides" && fields.body !== undefined && parseGuide(fields.body).steps.length === 0) {
    errors.body = "Add at least one ## section.";
  }
  return Object.keys(errors).length ? { ok: false, errors } : { ok: true, fields };
}
