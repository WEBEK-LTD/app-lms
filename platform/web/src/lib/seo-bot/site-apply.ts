import type { Metadata, MetadataRoute } from "next";
import type { Lang } from "@/i18n/config";
import { localePath } from "@/i18n/paths";
import { COMPANY } from "../company";
import { fitDescription, type JsonLd } from "../seo";
import { fillTemplate } from "./site-template";
import { FILTERED_PATHS, PRIVATE_PATHS, robotsRules } from "../sitemap";
import {
  DEFAULT_BRAND,
  DEFAULT_SEPARATOR,
  DEFAULT_TITLE_TEMPLATE,
  isDefaultSection,
  KIND_NAMES,
  kindOfPath,
  pathMatches,
  RUN_EVERY,
  VERIFICATION_ENGINES,
  VERIFICATION_META,
  type SeoAutomationSetting,
  type SeoRobotsSetting,
  type SeoSiteSettings,
} from "./site-settings";

/**
 * 280 Admin › SEO › Settings applied to the public website: a page's
 * metadata (titles and descriptions by template, share cards, verification
 * codes, kinds hidden from search), its structured data, robots.txt and the
 * sitemap; and the bot's automation rules. Pure functions: with the default
 * settings each returns what it was given (or what the site made before),
 * unchanged.
 */

type PageInput = { title?: string; description: string; path: string; image?: string };

/**
 * A public page's metadata (lib/seo.ts `siteMetadata`) with the settings:
 * its whole title from the templates (the home page's own when set), its
 * description (the home page's, the default for a page without one, or its
 * kind's template), the share image and cards, the verification codes, and
 * `noindex, follow` for a kind hidden from search. The same object when
 * nothing applies.
 */
export function applySiteMetadata(metadata: Metadata, lang: Lang, page: PageInput, site: SeoSiteSettings): Metadata {
  const kind = kindOfPath(page.path);
  const own = site.titles.langs[lang];
  const vars = { sep: own.separator ?? DEFAULT_SEPARATOR, brand: own.brand ?? DEFAULT_BRAND, kind: KIND_NAMES[kind][lang] };

  let title: string | null = null;
  if (page.path === "/") title = own.homeTitle;
  else if (page.title) {
    const template = site.titles.kinds[kind]?.title ?? own.template ?? (own.separator || own.brand ? DEFAULT_TITLE_TEMPLATE : null);
    if (template) title = fillTemplate(template, { ...vars, title: page.title }) || null;
  }

  const shown = typeof metadata.description === "string" ? metadata.description : "";
  let description: string | null = null;
  if (page.path === "/" && own.homeDescription) description = own.homeDescription;
  else if (!shown.trim() && own.defaultDescription) description = own.defaultDescription;
  const kindDescription = page.path === "/" ? null : (site.titles.kinds[kind]?.description ?? null);
  if (kindDescription) description = fillTemplate(kindDescription, { ...vars, title: page.title ?? "", description: description ?? shown }) || null;
  if (description !== null) description = fitDescription(description);

  const social = site.social;
  const image = social.image && !page.image ? social.image : null;
  const codes = VERIFICATION_ENGINES.filter((e) => site.verification[e]);
  const hidden = site.indexing.noindexKinds.includes(kind);
  if (!title && !description && !own.brand && !image && !social.twitterCard && !social.twitterHandle && !social.facebookAppId && !codes.length && !hidden) return metadata;

  const out: Metadata = { ...metadata };
  const og: Record<string, unknown> | null = metadata.openGraph ? { ...metadata.openGraph } : null;
  const tw: Record<string, unknown> | null = metadata.twitter ? { ...metadata.twitter } : null;
  if (title) {
    out.title = { absolute: title };
    if (og) og.title = title;
    if (tw) tw.title = title;
  }
  if (description) {
    out.description = description;
    if (og) og.description = description;
    if (tw) tw.description = description;
  }
  if (own.brand && og) og.siteName = own.brand;
  if (image) {
    const alt = (og?.title as string | undefined) ?? title ?? undefined;
    const images = [{ url: image, ...(alt ? { alt } : {}) }];
    if (og) og.images = images;
    if (tw) tw.images = images;
  }
  if (tw) {
    if (social.twitterCard) tw.card = social.twitterCard;
    if (social.twitterHandle) {
      tw.site = social.twitterHandle;
      tw.creator = social.twitterHandle;
    }
  }
  if (og) out.openGraph = og as Metadata["openGraph"];
  if (tw) out.twitter = tw as Metadata["twitter"];
  if (social.facebookAppId) out.facebook = { appId: social.facebookAppId };
  if (codes.length) {
    const v = site.verification;
    const other: Record<string, string> = {};
    for (const engine of ["bing", "baidu", "pinterest"] as const) if (v[engine]) other[VERIFICATION_META[engine]] = v[engine]!;
    out.verification = { ...(v.google ? { google: v.google } : {}), ...(v.yandex ? { yandex: v.yandex } : {}), ...(Object.keys(other).length ? { other } : {}) };
  }
  if (hidden) out.robots = { index: false, follow: true };
  return out;
}

// ---------------------------------------------------------------------------
// Structured data

/** The brand's profiles for `sameAs`: the team's (with the Facebook page), or null to keep the code's. */
function profilesOf(site: SeoSiteSettings): string[] | null {
  const { profiles, facebookPage } = site.social;
  if (profiles === null && !facebookPage) return null;
  const list = [...(profiles ?? COMPANY.profiles)];
  if (facebookPage && !list.includes(facebookPage)) list.push(facebookPage);
  return list;
}

const absolute = (base: string, url: string) => (url.startsWith("/") ? `${base}${url}` : url);

/**
 * Structured data with the settings: the Organization's name, logo, contact
 * and profiles; the WebSite's search box (the documentation's search);
 * SoftwareApplication's offers; breadcrumbs and FAQ on or off. What is given,
 * as it is, when the settings change none of it; null when nothing is left.
 */
export function applySchema(data: JsonLd | JsonLd[], site: SeoSiteSettings, base: string): JsonLd | JsonLd[] | null {
  const profiles = profilesOf(site);
  if (isDefaultSection("schema", site.schema) && !profiles) return data;
  const s = site.schema;
  const one = (item: JsonLd): JsonLd | null => {
    switch (item["@type"]) {
      case "BreadcrumbList":
        return s.breadcrumbs ? item : null;
      case "FAQPage":
        return s.faq ? item : null;
      case "Organization": {
        const out: JsonLd = { ...item };
        if (s.name) out.name = s.name;
        if (s.logo) out.logo = absolute(base, s.logo);
        if (profiles) out.sameAs = profiles;
        if (s.phone) {
          out.contactPoint = [
            {
              "@type": "ContactPoint",
              contactType: "customer support",
              ...(s.email ? { email: s.email } : {}),
              telephone: s.phone,
              url: `${base}/contact`,
              availableLanguage: ["English", "Arabic", "Turkish"],
            },
          ];
        } else if (s.email && Array.isArray(item.contactPoint)) {
          out.contactPoint = (item.contactPoint as JsonLd[]).map((c) => ({ ...c, email: s.email }));
        }
        return out;
      }
      case "WebSite": {
        if (!s.searchAction && !s.name) return item;
        const out: JsonLd = { ...item };
        if (s.name) out.name = s.name;
        if (s.searchAction) {
          const lang = (typeof item.inLanguage === "string" ? item.inLanguage : "en") as Lang;
          out.potentialAction = {
            "@type": "SearchAction",
            target: { "@type": "EntryPoint", urlTemplate: `${base}${localePath(lang, "/docs/search")}?q={search_term_string}` },
            "query-input": "required name=search_term_string",
          };
        }
        return out;
      }
      case "SoftwareApplication": {
        const out: JsonLd = { ...item };
        if (!s.offers) delete out.offers;
        if (profiles) out.sameAs = profiles;
        return out;
      }
      default:
        return item;
    }
  };
  if (Array.isArray(data)) {
    const kept = data.map(one).filter((x): x is JsonLd => x !== null);
    return kept.length ? kept : null;
  }
  return one(data);
}

// ---------------------------------------------------------------------------
// robots.txt and the sitemap

/**
 * robots.txt with the settings: the team's Allow and Disallow lines for every
 * crawler (the private areas stay closed whatever is added), the training
 * crawlers kept out, or every crawler kept out of the whole site. As before
 * when nothing is set.
 */
export function siteRobots(base: string, robots: SeoRobotsSetting): MetadataRoute.Robots {
  const plain = robotsRules(base);
  if (isDefaultSection("robots", robots)) return plain;
  if (robots.blockAll) return { ...plain, rules: [{ userAgent: "*", disallow: "/" }] };
  const rules: MetadataRoute.Robots["rules"] = [
    {
      userAgent: "*",
      allow: robots.allow.length ? ["/", ...robots.allow] : "/",
      disallow: [...new Set([...PRIVATE_PATHS, ...FILTERED_PATHS, ...robots.disallow])],
    },
  ];
  if (robots.blockCrawlers.length) rules.push({ userAgent: [...robots.blockCrawlers], disallow: "/" });
  return { ...plain, rules };
}

const asArray = <T,>(value: T | T[] | undefined): T[] => (value === undefined ? [] : Array.isArray(value) ? value : [value]);

/** robots.txt's text, as Next.js writes it (for the admin's view of it). */
export function robotsText(data: MetadataRoute.Robots): string {
  let out = "";
  for (const rule of asArray(data.rules)) {
    for (const agent of asArray(rule.userAgent ?? "*")) out += `User-Agent: ${agent}\n`;
    for (const item of asArray(rule.allow)) out += `Allow: ${item}\n`;
    for (const item of asArray(rule.disallow)) out += `Disallow: ${item}\n`;
    if (rule.crawlDelay) out += `Crawl-delay: ${rule.crawlDelay}\n`;
    out += "\n";
  }
  if (data.host) out += `Host: ${data.host}\n`;
  for (const item of asArray(data.sitemap)) out += `Sitemap: ${item}\n`;
  return out;
}

/** A sitemap address as its language and English path. */
export function sitemapPathOf(url: string, base: string): { lang: Lang; path: string } {
  const pathname = url.startsWith(base) ? url.slice(base.length) || "/" : url;
  const first = pathname.split("/")[1] ?? "";
  const lang: Lang = first === "ar" || first === "tr" ? first : "en";
  return { lang, path: lang === "en" ? pathname : pathname.slice(lang.length + 1) || "/" };
}

/**
 * The sitemap with the settings: kinds left out or hidden from search, paths
 * left out, and a kind's priority and change frequency. The same entries
 * when nothing is set.
 */
export function applySitemap(entries: MetadataRoute.Sitemap, base: string, site: SeoSiteSettings): MetadataRoute.Sitemap {
  const { kinds, exclude } = site.sitemap;
  const hidden = site.indexing.noindexKinds;
  if (!Object.keys(kinds).length && !exclude.length && !hidden.length) return entries;
  const out: MetadataRoute.Sitemap = [];
  for (const entry of entries) {
    const { path } = sitemapPathOf(entry.url, base);
    const kind = kindOfPath(path);
    const setting = kinds[kind];
    if (setting?.include === false || hidden.includes(kind) || exclude.some((rule) => pathMatches(rule, path))) continue;
    if (setting?.priority !== null && setting?.priority !== undefined) out.push({ ...entry, priority: setting.priority, ...(setting.changeFrequency ? { changeFrequency: setting.changeFrequency } : {}) });
    else if (setting?.changeFrequency) out.push({ ...entry, changeFrequency: setting.changeFrequency });
    else out.push(entry);
  }
  return out;
}

// ---------------------------------------------------------------------------
// The bot's automation

/** Whether a text keeps every protected word it had (the same letters, any case). */
export function keepsProtectedWords(before: string, after: string, words: readonly string[], lang: Lang): boolean {
  const low = (t: string) => t.toLocaleLowerCase(lang);
  return words.every((word) => !low(before).includes(low(word)) || low(after).includes(low(word)));
}

/**
 * Whether the bot may make a change on its own: the field is one it may
 * change, the language one it works on, the page not one it must never
 * touch, and no protected word cut or changed.
 */
export function automationAllows(change: { path: string; lang: Lang; field: "title" | "description"; before: string; value: string }, automation: SeoAutomationSetting): boolean {
  if (change.field === "title" && !automation.titles) return false;
  if (change.field === "description" && !automation.descriptions) return false;
  if (!automation.langs.includes(change.lang)) return false;
  if (automation.neverPaths.some((rule) => pathMatches(rule, change.path))) return false;
  return keepsProtectedWords(change.before, change.value, automation.protectedWords, change.lang);
}

/** How long after a run's start the next one starts, in milliseconds. */
export function runEveryMs(automation: Pick<SeoAutomationSetting, "runEvery">): number {
  return (RUN_EVERY[automation.runEvery] ?? RUN_EVERY.day) * 3_600_000;
}
