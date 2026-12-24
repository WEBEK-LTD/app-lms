import type { Metadata } from "next";
import { LANG_INFO, LANGS, type Lang } from "@/i18n/config";
import { messagesFor } from "@/i18n";
import { languageAlternates, localePath } from "@/i18n/paths";
import { COMPANY, LEGAL_COMPANY } from "./company";
import type { WhatsAppLines } from "./contact-lines";
import { inlineText, type Block } from "./content/markdown";
import { planShownPrice, POUNDS_VIEW, type PlanInfo, type PriceView } from "./plans";
import { searchTitle } from "./search-titles";

/**
 * 32 What search engines and link previews read: canonical addresses, Open
 * Graph and Twitter cards and structured data (JSON-LD). The sitemap and
 * robots.txt are in lib/sitemap.ts.
 */

export const SITE_NAME = COMPANY.name;
// 285 At most 60 characters, the length search results show.
export const DEFAULT_TITLE = "Yallapp: an app for your shop, school or delivery company";
/**
 * What Yallapp is, in the words people search for (the competitors' terms
 * too): the product's keywords and what it does, for the Organization and
 * SoftwareApplication structured data. Real features only.
 */
export const BRAND_KEYWORDS = [
  "Yallapp",
  "mobile app builder",
  "app maker",
  "no-code app builder",
  "WordPress to app",
  "WooCommerce mobile app",
  "LMS mobile app",
  "Tutor LMS app",
  "Shopify mobile app",
  "white-label app",
  "white-label delivery app",
  "food delivery app builder",
  "taxi app builder",
  "school app with bus tracking",
  "university app",
  "Huawei AppGallery publishing",
  "Arabic app builder",
] as const;

/** 115 What Yallapp's apps do, for SoftwareApplication's featureList. */
export const BRAND_FEATURES = [
  "Branded Android and iOS apps",
  "Publishing on Google Play, the App Store, Galaxy Store, AppGallery and GetApps",
  "WordPress plugin for Tutor LMS, LearnPress, LifterLMS, LearnDash, WooCommerce and bookings",
  "Shopify, ikas, Ticimax, IdeaSoft, Wix, Salla, Zid, Teachable and Thinkific",
  "Apps without a website, managed in the dashboard",
  "English, Arabic (right to left) and Turkish",
  "Push notifications, chat, analytics and card payments",
  "Yallapp Studio: delivery with a courier app, food delivery from many restaurants, taxis, schools, universities and academies",
] as const;

export const DEFAULT_DESCRIPTION =
  "Branded apps for shops, schools, academies, restaurants, clinics, delivery and taxis, on Google Play, the App Store, Galaxy Store, AppGallery and GetApps.";

/**
 * 67 Netlify's own addresses (yallapp.netlify.app, deploy previews). Visitors
 * reach the site through the proxy on host.webek.org (deploy/apache-proxy.conf),
 * so these are never the public address. Netlify sets `URL` to one of them,
 * since the domain isn't added in Netlify.
 */
export function isNetlifyAddress(url: string): boolean {
  try {
    return /\.netlify\.(app|com)$/i.test(new URL(url).hostname);
  } catch {
    return true;
  }
}

/**
 * The public site's address without a trailing slash, for canonical
 * addresses, hreflang, the sitemap, robots.txt and structured data: APP_URL,
 * else the host's URL, else yallapp.com.tr. 67 Never a Netlify address (nor
 * one that isn't a URL): static pages take it when they are built, so a build
 * without APP_URL would otherwise name yallapp.netlify.app on every page.
 */
export function siteUrl(): string {
  for (const raw of [process.env.APP_URL, process.env.URL]) {
    const url = raw?.trim().replace(/\/+$/, "");
    if (url && !isNetlifyAddress(url)) return url;
  }
  return COMPANY.website;
}

/**
 * 67 The favicons every page links (the root layout). Google Search shows the
 * home page's favicon next to its results: a square of at least 48 px (a
 * multiple of 48), at an address it may crawl that answers 200 with an image
 * type. `/favicon.ico` (16, 32 and 48 px) stays at the root for browsers and
 * crawlers that ask for it without reading the page. The files are
 * brand/favicon's, in public/.
 */
export const SITE_ICONS: {
  icon: { url: string; sizes?: string; type: string }[];
  apple: { url: string; sizes: string; type: string }[];
} = {
  icon: [
    { url: "/favicon.ico", sizes: "16x16 32x32 48x48", type: "image/x-icon" },
    { url: "/favicon-48x48.png", sizes: "48x48", type: "image/png" },
    { url: "/favicon-96x96.png", sizes: "96x96", type: "image/png" },
    { url: "/android-chrome-192x192.png", sizes: "192x192", type: "image/png" },
    { url: "/favicon.svg", type: "image/svg+xml" },
  ],
  apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
};

/** 67 Yallapp's logo for Google (Organization's `logo`): square, 512 px, on the brand's Midnight. */
export const LOGO_PATH = "/android-chrome-512x512.png";

/**
 * The site's share image (app/opengraph-image.tsx). A page's own `openGraph`
 * replaces its layout's, image included, so pages name their image: this one,
 * or their section's opengraph-image (pricing, solutions, docs).
 */
export const DEFAULT_SHARE_IMAGE = { url: "/opengraph-image", width: 1200, height: 630, alt: DEFAULT_TITLE };

/**
 * 268 A meta description that fits a search result (about 160 characters):
 * a longer one ends at its last full sentence, clause or word that fits,
 * never in the middle of a word or a name, with an ellipsis only when cut
 * inside a sentence. Spaces are folded.
 */
export const DESCRIPTION_MAX = 160;

export function fitDescription(text: string, max = DESCRIPTION_MAX): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  const head = clean.slice(0, max);
  const sentence = Math.max(head.lastIndexOf(". "), head.lastIndexOf("。"), head.lastIndexOf("؟ "), head.lastIndexOf("! "));
  if (sentence >= max * 0.55) return clean.slice(0, sentence + 1);
  const clause = Math.max(head.lastIndexOf("; "), head.lastIndexOf("، "), head.lastIndexOf("؛ "), head.lastIndexOf(", "), head.lastIndexOf(": "));
  if (clause >= max * 0.6) return `${clean.slice(0, clause).replace(/[,،:;؛]$/, "")}…`;
  const word = head.slice(0, max - 1).lastIndexOf(" ");
  return `${clean.slice(0, word > 0 ? word : max - 1).replace(/[,،:;؛.]$/, "")}…`;
}

/** A public page's metadata: its title and description, its canonical address, and the Open Graph and Twitter cards. */
export function pageMetadata({ title, description, path, image }: { title?: string; description: string; path: string; image?: string }): Metadata {
  description = fitDescription(description);
  const shared = title ? `${title} · ${SITE_NAME}` : DEFAULT_TITLE;
  const images = [image ? { ...DEFAULT_SHARE_IMAGE, url: image, alt: shared } : DEFAULT_SHARE_IMAGE];
  return {
    title: title ?? { absolute: DEFAULT_TITLE },
    description,
    alternates: { canonical: path },
    openGraph: { type: "website", siteName: SITE_NAME, locale: "en_US", url: path, title: shared, description, images },
    twitter: { card: "summary_large_image", title: shared, description, images },
  };
}

/**
 * 55 A public page's metadata in a language: its title and description, the
 * canonical address of this language's version, hreflang alternates for
 * English, Arabic and Turkish (English as x-default), and the Open Graph
 * card with `og:locale` and the other languages as `og:locale:alternate`.
 * `path` and `image` are the English addresses; the share image of an
 * Arabic or Turkish page is its own, with the translated text.
 */
export function siteMetadata(
  lang: Lang,
  { title, description, path, image }: { title?: string; description: string; path: string; image?: string },
): Metadata {
  description = fitDescription(description);
  // 285 A page whose own title is too short for search results says more there (src/lib/search-titles.ts).
  title = (title && searchTitle(lang, path)) || title;
  const base = pageMetadata({ title, description, path, image });
  if (lang === "en") return { ...base, alternates: { canonical: path, languages: languageAlternates(path) } };
  const m = messagesFor(lang).meta;
  const shared = title ? `${title} · ${SITE_NAME}` : m.defaultTitle;
  const url = localePath(lang, path);
  const imageUrl = `/${lang}${(image ?? DEFAULT_SHARE_IMAGE.url).replace(/^\/(ar|tr)(?=\/)/, "")}`;
  const images = [{ ...DEFAULT_SHARE_IMAGE, url: imageUrl, alt: shared }];
  return {
    title: title ?? { absolute: m.defaultTitle },
    description,
    alternates: { canonical: url, languages: languageAlternates(path) },
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      locale: LANG_INFO[lang].ogLocale,
      alternateLocale: LANGS.filter((l) => l !== lang).map((l) => LANG_INFO[l].ogLocale),
      url,
      title: shared,
      description,
      images,
    },
    twitter: { card: "summary_large_image", title: shared, description, images },
  };
}

/** Metadata for pages search engines must leave out (dashboard, sign-in, payment pages). */
export const NO_INDEX: Metadata["robots"] = { index: false, follow: false };

// ---------------------------------------------------------------------------
// Structured data (schema.org JSON-LD)

export type JsonLd = Record<string, unknown>;

const CONTEXT = "https://schema.org";

/** JSON for a <script type="application/ld+json">: "<", ">" and "&" are escaped so the text can't close the script. */
export function jsonLdText(data: JsonLd | JsonLd[]): string {
  return JSON.stringify(data)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}

/**
 * Yallapp, with the contact details from the admin's Settings: 72, 294 its
 * support numbers, Egypt's and Türkiye's with their country, and the one for
 * everywhere (no area: any). 292.14 Its `address` is the registered office of
 * the company that runs it, in London; no registration or tax number is given
 * here (280.3).
 */
export function organizationLd(base: string, contact: { email: string; lines: WhatsAppLines }): JsonLd {
  return {
    "@context": CONTEXT,
    "@type": "Organization",
    "@id": `${base}/#organization`,
    name: SITE_NAME,
    alternateName: [...COMPANY.alternateNames],
    url: `${base}/`,
    logo: `${base}${LOGO_PATH}`,
    description: DEFAULT_DESCRIPTION,
    slogan: "Your business, as your own mobile app.",
    knowsAbout: [...BRAND_KEYWORDS],
    sameAs: [...COMPANY.profiles],
    legalName: LEGAL_COMPANY.name,
    address: {
      "@type": "PostalAddress",
      streetAddress: LEGAL_COMPANY.address.street,
      addressLocality: LEGAL_COMPANY.address.city,
      postalCode: LEGAL_COMPANY.address.postcode,
      addressCountry: LEGAL_COMPANY.address.countryCode,
    },
    contactPoint: [
      {
        "@type": "ContactPoint",
        contactType: "customer support",
        email: contact.email,
        telephone: contact.lines.egypt.display,
        url: `${base}/contact`,
        areaServed: "EG",
        availableLanguage: ["English", "Arabic"],
      },
      {
        "@type": "ContactPoint",
        contactType: "customer support",
        email: contact.email,
        telephone: contact.lines.turkiye.display,
        url: `${base}/contact`,
        areaServed: "TR",
      },
      {
        "@type": "ContactPoint",
        contactType: "customer support",
        email: contact.email,
        telephone: contact.lines.international.display,
        url: `${base}/contact`,
        availableLanguage: ["English"],
      },
    ],
  };
}

export function websiteLd(base: string, lang: Lang = "en"): JsonLd {
  return {
    "@context": CONTEXT,
    "@type": "WebSite",
    "@id": `${base}/#website`,
    name: SITE_NAME,
    alternateName: [...COMPANY.alternateNames],
    url: `${base}${lang === "en" ? "/" : localePath(lang, "/")}`,
    inLanguage: lang,
    publisher: { "@id": `${base}/#organization` },
  };
}

/**
 * Yallapp as a product, with an offer for each plan that has a price (plans
 * "On request" have none). 52 In the currency the page shows: pounds in
 * Egypt, dollars elsewhere.
 */
export function softwareLd(base: string, plans: PlanInfo[], view: PriceView = POUNDS_VIEW, lang?: Lang): JsonLd {
  const offers = plans.flatMap((plan) => {
    const shown = planShownPrice(plan, view);
    if (!shown) return [];
    const price = (shown.cents / 100).toFixed(2);
    return [
      {
        "@type": "Offer",
        name: plan.name,
        description: plan.tagline,
        price,
        priceCurrency: shown.currency,
        url: `${base}${localePath(lang ?? "en", "/pricing")}`,
        category: "subscription",
        priceSpecification: {
          "@type": "UnitPriceSpecification",
          price,
          priceCurrency: shown.currency,
          // 133 Any period; a lifetime price has no billing duration.
          ...(plan.billingMonths ? { billingDuration: plan.billingMonths % 12 === 0 ? `P${plan.billingMonths / 12}Y` : `P${plan.billingMonths}M` } : {}),
        },
      },
    ];
  });
  return {
    "@context": CONTEXT,
    "@type": "SoftwareApplication",
    name: SITE_NAME,
    alternateName: [...COMPANY.alternateNames],
    url: `${base}${localePath(lang ?? "en", "/")}`,
    description: lang ? messagesFor(lang).meta.defaultDescription : DEFAULT_DESCRIPTION,
    ...(lang ? { inLanguage: lang } : {}),
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web, Android, iOS",
    keywords: BRAND_KEYWORDS.join(", "),
    featureList: [...BRAND_FEATURES],
    sameAs: [...COMPANY.profiles],
    publisher: { "@id": `${base}/#organization` },
    ...(offers.length ? { offers } : {}),
  };
}

/** Markdown blocks as plain text, for answers in structured data. */
export function blocksText(blocks: Block[]): string {
  const text = (block: Block): string => {
    switch (block.t) {
      case "p":
      case "h":
        return inlineText(block.c);
      case "ul":
      case "ol":
        return block.items.map((item) => inlineText(item)).join("\n");
      case "quote":
        return block.blocks.map(text).join("\n\n");
      case "pre":
        return block.v;
      default:
        return "";
    }
  };
  return blocks.map(text).filter(Boolean).join("\n\n");
}

export function faqLd(items: { question: string; answer: string }[], lang?: Lang): JsonLd {
  return {
    "@context": CONTEXT,
    "@type": "FAQPage",
    ...(lang ? { inLanguage: lang } : {}),
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  };
}

/** The trail to a page, home first: [{ name: "Solutions", path: "/solutions" }, …]. */
export function breadcrumbLd(base: string, trail: { name: string; path: string }[], lang?: Lang): JsonLd {
  // 55 In Arabic and Turkish the trail's names and addresses are that language's (the paths given are English).
  const home = lang ? messagesFor(lang).nav.home : "Home";
  return {
    "@context": CONTEXT,
    "@type": "BreadcrumbList",
    ...(lang ? { inLanguage: lang } : {}),
    itemListElement: [{ name: home, path: "/" }, ...trail].map((item, index) => {
      const path = lang ? localePath(lang, item.path) : item.path;
      return { "@type": "ListItem", position: index + 1, name: item.name, item: `${base}${path === "/" ? "/" : path}` };
    }),
  };
}
