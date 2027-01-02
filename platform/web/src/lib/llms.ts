import "server-only";
import { BLOG_POSTS, blogPath } from "@/content/blog";
import { DOCS } from "@/content/docs";
import { LOCALIZED } from "@/content/localized";
import { STUDIO_ONLY_LLMS } from "@/content/studio-only";
import type { Lang } from "@/i18n/config";
import { localePath } from "@/i18n/paths";
import { COMPANY, COMPANY_PLACE, companyNotice } from "./company";
import { STUDIO_SOLUTIONS } from "./marketing";
import { allSolutionsFor } from "./marketing-lang";
import { studioOnlyContent, textsFor } from "./studio-only";
import { storyCopyFor } from "@/content/stories";
import { STORY_IDS, storyPath } from "@/site/story/types";

/**
 * /llms.txt (and /ar/llms.txt): a plain Markdown summary of Yallapp for the
 * assistants' crawlers, after the llms.txt convention: a title, a one-line
 * summary, a few short paragraphs, then sections of links. Built from the
 * site's own lists (solutions, docs), so its links follow the pages.
 */

export type LlmsLang = Extract<Lang, "en" | "ar">;

/** The guides worth naming, in this order (only the ones that exist are listed). */
const KEY_DOCS = [
  "getting-started",
  "app-types",
  "content-sources",
  // 322.11 What people ask assistants by name: the platform their shop is on, the languages, and where the money goes.
  "wordpress-plugin",
  "shopify",
  "ikas",
  "ticimax",
  "ideasoft",
  "wix",
  "languages",
  "card-payments",
  "no-website",
  "yallapp-studio",
  "yallapp-courier",
  "push-notifications",
  "google-play",
  "app-store",
  "plans-and-billing",
];

interface Copy {
  summary: string;
  intro: string[];
  sections: {
    main: string;
    solutions: string;
    studio: string;
    docs: string;
    /** 322 The blog's articles: the questions people ask before they make an app. */
    blog: string;
    company: string;
    other: string;
  };
  pages: Record<string, [string, string]>;
  otherLanguage: [string, string];
}

const STORES = "Google Play, the App Store, Galaxy Store, AppGallery and GetApps";

const COPY: Record<LlmsLang, Copy> = {
  en: {
    summary: `${COMPANY.name} makes branded Android and iOS apps for businesses, with or without a website, and publishes them on ${STORES}.`,
    intro: [
      `A business picks its kind of app, adds its brand and its content, and ${COMPANY.name} builds the app and publishes it on ${STORES}, under the business's own name or for it. Apps come in English, Arabic and Turkish.`,
      "The content comes from where the business already keeps it: a WordPress site (with Yallapp's plugin), a platform such as Shopify, its own API, or no website at all, managed in the Yallapp dashboard.",
      "Yallapp Studio is for projects that need more: delivery companies, with Yallapp Courier for their couriers (on Google Play, and coming to the App Store), food delivery from many restaurants, rides and taxis on a live map, academies with many teachers, schools and universities.",
      `The ${COMPANY.name} team is in ${COMPANY_PLACE}. ${companyNotice("en")}`,
    ],
    sections: { main: "Main pages", solutions: "Apps by kind of business", studio: "Yallapp Studio projects", docs: "Guides", blog: "Articles", company: "Company and policies", other: "Other languages" },
    pages: {
      "/": ["Home", "what Yallapp is and how it works"],
      "/features": ["Features", "what every app includes"],
      "/how-it-works": ["How it works", "the steps from sign-up to the stores"],
      "/integrations": ["Integrations", "the website plugins and platforms an app can use"],
      "/yallapp-studio": ["Yallapp Studio", "design the app freely, and the Studio project kinds"],
      "/pricing": ["Pricing", "the plans"],
      "/app-builder": ["App builder", "the no-code app builder for Android and iOS apps: content sources, kinds of apps, features and steps"],
      "/lifetime-app-builder": ["Lifetime app builder", "the plans sold for life, paid once, and what lifetime covers"],
      "/black-friday": ["Black Friday", "Yallapp's yearly Black Friday offer on the plans, with its days and terms"],
      "/new-year": ["New Year", "Yallapp's New Year offer on Yallapp Studio, with its days and terms"],
      "/compare": ["Compare", "Yallapp next to other app builders, feature by feature, and regular apps next to Yallapp Studio"],
      "/demo": ["Demo apps", "sample apps to try on an Android phone"],
      "/demo/studio": ["Studio demo apps", "sample Yallapp Studio apps"],
      "/faq": ["FAQ", "common questions and answers"],
      "/docs": ["Guides", "every guide"],
      "/contact": ["Contact", "how to reach Yallapp"],
      "/resellers": ["Resellers", "for agencies: resell Yallapp to their clients at their own prices, and apply"],
      "/terms": ["Terms", "terms of use"],
      "/privacy": ["Privacy", "privacy policy"],
      "/refund": ["Refunds", "refund policy"],
      "/delete-account": ["Delete an account", "how owners and couriers delete their account"],
    },
    otherLanguage: ["العربية", "this summary in Arabic"],
  },
  ar: {
    summary: `يصنع ${COMPANY.name} تطبيقات Android وiOS بعلامة النشاط التجاري، بموقع إلكتروني أو من دونه، وينشرها على Google Play وApp Store وGalaxy Store وAppGallery وGetApps.`,
    intro: [
      `يختار النشاط التجاري نوع تطبيقه، ويضيف علامته ومحتواه، ثم يبني ${COMPANY.name} التطبيق وينشره على Google Play وApp Store وGalaxy Store وAppGallery وGetApps، باسم النشاط نفسه أو نيابة عنه. والتطبيقات بالعربية والإنجليزية والتركية.`,
      "ويأتي المحتوى من حيث يحفظه النشاط أصلًا: موقع WordPress (بإضافة Yallapp)، أو منصة مثل Shopify، أو واجهته البرمجية الخاصة، أو من دون موقع إطلاقًا عبر لوحة تحكم Yallapp.",
      "أما Yallapp Studio فللمشاريع التي تحتاج إلى أكثر: شركات التوصيل مع تطبيق Yallapp Courier لمناديبها (متاح على Google Play، وقريبًا على App Store)، وتوصيل الطعام من مطاعم كثيرة، والمشاوير وسيارات الأجرة على خريطة حيّة، والأكاديميات متعددة المدرسين، والمدارس، والجامعات.",
      `فريق ${COMPANY.name} في القاهرة، مصر. ${companyNotice("ar")}`,
    ],
    sections: { main: "الصفحات الرئيسية", solutions: "التطبيقات حسب نوع النشاط", studio: "مشاريع Yallapp Studio", docs: "الأدلة", blog: "المقالات", company: "الشركة والسياسات", other: "لغات أخرى" },
    pages: {
      "/": ["الرئيسية", "ما هو Yallapp وكيف يعمل"],
      "/features": ["المزايا", "ما يتضمنه كل تطبيق"],
      "/how-it-works": ["كيف يعمل", "الخطوات من التسجيل حتى المتاجر"],
      "/integrations": ["التكاملات", "إضافات المواقع والمنصات التي يعمل معها التطبيق"],
      "/yallapp-studio": ["Yallapp Studio", "صمّم تطبيقك بحرية، وأنواع مشاريع Studio"],
      "/pricing": ["الأسعار", "الباقات"],
      "/app-builder": ["منشئ التطبيقات", "منشئ تطبيقات Android وiOS بدون برمجة: مصادر المحتوى وأنواع التطبيقات والمزايا والخطوات"],
      "/lifetime-app-builder": ["منشئ التطبيقات مدى الحياة", "الباقات التي تُباع مدى الحياة بدفعة واحدة، وما تشمله"],
      "/black-friday": ["الجمعة البيضاء", "عرض الجمعة البيضاء السنوي من Yallapp على الباقات، بمدته وشروطه"],
      "/new-year": ["رأس السنة", "عرض رأس السنة من Yallapp على Yallapp Studio، بمدته وشروطه"],
      "/compare": ["المقارنة", "Yallapp بجانب منشئي التطبيقات الآخرين ميزةً بميزة، والتطبيقات العادية بجانب Yallapp Studio"],
      "/demo": ["التطبيقات التجريبية", "تطبيقات تجريبية تُجرَّب على هاتف Android"],
      "/demo/studio": ["تطبيقات Studio التجريبية", "تطبيقات تجريبية من Yallapp Studio"],
      "/faq": ["الأسئلة الشائعة", "الأسئلة المتكررة وإجاباتها"],
      "/docs": ["الأدلة", "كل الأدلة"],
      "/contact": ["تواصل معنا", "كيف تتواصل مع Yallapp"],
      "/resellers": ["الموزعون", "للوكالات: إعادة بيع Yallapp لعملائها بأسعارها، وتقديم الطلب"],
      "/terms": ["الشروط", "شروط الاستخدام"],
      "/privacy": ["الخصوصية", "سياسة الخصوصية"],
      "/refund": ["الاسترداد", "سياسة الاسترداد"],
      "/delete-account": ["حذف الحساب", "كيف يحذف أصحاب التطبيقات والمناديب حساباتهم"],
    },
    otherLanguage: ["English", "this summary in English"],
  },
};

/** English titles that read badly as "<kind> apps". */
const EN_TITLES: Record<string, string> = { instructors: "Apps for academies with many teachers" };

const MAIN_PAGES = ["/", "/features", "/how-it-works", "/integrations", "/yallapp-studio", "/pricing", "/app-builder", "/lifetime-app-builder", "/black-friday", "/new-year", "/compare", "/demo", "/demo/studio", "/faq", "/docs"];
const COMPANY_PAGES = ["/contact", "/resellers", "/terms", "/privacy", "/refund", "/delete-account"];

/** One line of a link list; Markdown brackets and line breaks in a title are kept out. */
function item(title: string, url: string, note: string): string {
  const clean = (text: string) => text.replace(/[[\]\n]/g, " ").replace(/\s+/g, " ").trim();
  return `- [${clean(title)}](${url})${note ? `: ${clean(note)}` : ""}`;
}

/** 323 The file's words while the regular editor is closed to new customers: Studio is what makes every app. */
function studioOnlyCopy(lang: LlmsLang): Copy {
  const copy = COPY[lang];
  const said = STUDIO_ONLY_LLMS[lang];
  const [what, content, , team] = copy.intro;
  return { ...copy, intro: [what!, content!, said.studio, team!], pages: { ...copy.pages, "/compare": [copy.pages["/compare"]![0], said.compare] } };
}

/** /llms.txt's text in English or Arabic, with every link on `base` (siteUrl()). 323 `regular`: whether the regular editor is offered (lib/studio-only.ts). */
export function llmsText(lang: LlmsLang, base: string, regular = true): string {
  const copy = regular ? COPY[lang] : studioOnlyCopy(lang);
  const { say } = textsFor(lang, regular);
  const url = (path: string) => `${base}${localePath(lang, path) === "/" ? "/" : localePath(lang, path)}`;
  const page = (path: string) => item(copy.pages[path]![0], url(path), copy.pages[path]![1]);
  const studioIds = new Set(STUDIO_SOLUTIONS.map((s) => s.id));
  const solutions = say(allSolutionsFor(lang));
  const docTitle = (slug: string) => {
    const doc = DOCS.find((d) => d.slug === slug)!;
    const t = lang === "en" ? null : LOCALIZED[lang].docs[doc.slug];
    const said = { title: t?.title ?? doc.title, description: t?.description ?? doc.description };
    return regular ? said : { ...said, ...studioOnlyContent(doc.key, t ? lang : "en", said) };
  };
  const other: LlmsLang = lang === "en" ? "ar" : "en";
  const solutionItem = (s: (typeof solutions)[number]) => item((lang === "en" && EN_TITLES[s.id]) || s.appsTitle, url(`/solutions/${s.id}`), s.summary);

  return [
    `# ${COMPANY.name}`,
    "",
    `> ${copy.summary}`,
    "",
    ...copy.intro.flatMap((p) => [p, ""]),
    `## ${copy.sections.main}`,
    "",
    ...MAIN_PAGES.map(page),
    "",
    `## ${copy.sections.solutions}`,
    "",
    ...solutions.filter((s) => !studioIds.has(s.id)).map(solutionItem),
    "",
    `## ${copy.sections.studio}`,
    "",
    ...solutions.filter((s) => studioIds.has(s.id)).map(solutionItem),
    // The Studio story pages: a day with each bundle, every part explained.
    ...STORY_IDS.map((id) => {
      const story = say(storyCopyFor(lang).stories[id]);
      return item(`${story.navName}: ${story.title}`, url(storyPath(id)), story.summary);
    }),
    "",
    `## ${copy.sections.docs}`,
    "",
    ...KEY_DOCS.filter((slug) => DOCS.some((d) => d.slug === slug)).map((slug) => {
      const d = docTitle(slug);
      return item(d.title, url(`/docs/${slug}`), d.description);
    }),
    "",
    ...(BLOG_POSTS.length ? [`## ${copy.sections.blog}`, "", ...BLOG_POSTS.map((p) => item(p.text[lang].title, url(blogPath(p.slug)), p.text[lang].description)), ""] : []),
    `## ${copy.sections.company}`,
    "",
    ...COMPANY_PAGES.map(page),
    "",
    `## ${copy.sections.other}`,
    "",
    item(copy.otherLanguage[0], `${base}${other === "en" ? "" : `/${other}`}/llms.txt`, copy.otherLanguage[1]),
    "",
  ].join("\n");
}

/** The response for a /llms.txt route: plain text, kept for a day. */
export function llmsResponse(lang: LlmsLang, base: string, regular = true): Response {
  return new Response(llmsText(lang, base, regular), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=86400",
    },
  });
}
