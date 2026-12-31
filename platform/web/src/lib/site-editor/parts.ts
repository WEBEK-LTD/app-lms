import { COMPARE_TEXT } from "@/lib/compare";
import { PRODUCT_LINKS, SITE_NAV, STORY_LINKS, siteNavFor, storyLinksFor, type SiteGroup, type SiteLink, type SiteNavEntry, type SitePage } from "@/lib/site-nav";
import { LANGS, type Lang } from "@/i18n/config";
import { messagesFor } from "@/i18n";
import { localePath } from "@/i18n/paths";
import type { IconName } from "@/components/icon-names";
import { ICON_NAMES } from "@/components/icon-names";
import { httpsUrl, isSitePath, newSection, ownText, shownText } from "./document";
import type { LangText, SectionItem, SiteDocument, SiteSection } from "./types";

/**
 * 281 The header and the footer as documents of the site editor, shared by
 * every public page (components/site-chrome.tsx). Server code: their texts
 * in code come from the catalogs (src/i18n). "As it is in code" is the
 * header and footer the site's code draws; these documents are the same,
 * text for text and link for link, so publishing one unchanged changes
 * nothing a visitor sees.
 */

const ID_CHARS = /[^a-z0-9]/g;
/** A fixed id from a page's id ("story-school" is "storyschool"), at least 4 characters. */
const fixedId = (prefix: string, id: string) => `${prefix}${id.replace(ID_CHARS, "")}`.padEnd(4, "x").slice(0, 24);

function part(type: string, id: string, content: LangText, items: SectionItem[] = []): SiteSection {
  return { ...newSection(type), id, content, items };
}

/** One text per language (empty ones left out). */
function perLang(make: (lang: Lang) => Record<string, string | undefined>, english: Record<string, string> = {}): LangText {
  const out: LangText = {};
  for (const lang of LANGS) {
    const values = Object.fromEntries(Object.entries({ ...make(lang), ...(lang === "en" ? english : {}) }).filter((e): e is [string, string] => Boolean(e[1])));
    if (Object.keys(values).length) out[lang] = values;
  }
  return out;
}

/** The header as it is in code: its menu (lib/site-nav.ts) and its two buttons, in every language. */
export function builtInHeader(): SiteDocument {
  const navs = Object.fromEntries(LANGS.map((lang) => [lang, siteNavFor(lang, messagesFor(lang).nav)])) as Record<Lang, SiteNavEntry[]>;
  const sections = SITE_NAV.map((entry, index): SiteSection => {
    const at = (lang: Lang) => navs[lang][index]!;
    if (entry.kind === "link") {
      const bar = entry.widestOnly ? "widest" : entry.wideOnly ? "wide" : "";
      return part("navLink", fixedId("", entry.id), perLang((lang) => ({ label: at(lang).label, badge: (at(lang) as SiteLink).badge }), { link: entry.href, ...(bar ? { bar } : {}) }));
    }
    const items = entry.items.map((item, i) => ({
      id: fixedId("i", item.id),
      ...(item.icon ? { icon: item.icon } : {}),
      content: perLang(
        (lang) => {
          const local = (at(lang) as SiteGroup).items[i]!;
          return { label: local.label, description: local.description, heading: local.heading };
        },
        { link: item.href },
      ),
    }));
    return part("navGroup", fixedId("", entry.id), perLang((lang) => ({ label: at(lang).label, badge: (at(lang) as SiteGroup).badge })), items);
  });
  sections.push(part("headerButtons", "buttons", perLang((lang) => ({ signIn: messagesFor(lang).nav.signIn, getStarted: messagesFor(lang).nav.getStarted }), { signInLink: "/sign-in", getStartedLink: "/sign-up" })));
  return { version: 1, sections };
}

/** The footer's Product links in English (as components/site-chrome.tsx lists them). */
function productPaths(): { id: string; href: string }[] {
  return [{ id: "home", href: "/" }, ...PRODUCT_LINKS.map((l) => ({ id: l.id, href: l.href })), { id: "pricing", href: "/pricing" }, { id: "demo", href: "/demo" }, { id: "studio-demo", href: "/demo/studio" }, { id: "templates", href: "/templates" }, { id: "community", href: "/yallapp-community" }];
}

function column(id: string, heading: (lang: Lang) => string, name: (lang: Lang) => string, links: { id: string; href: string; label: (lang: Lang) => string }[], offers = false): SiteSection {
  const items = links.map((l) => ({ id: fixedId("i", l.id), content: perLang((lang) => ({ label: l.label(lang) }), { link: l.href }) }));
  return part("footerColumn", id, perLang((lang) => ({ heading: heading(lang), name: name(lang) }), offers ? { offers: "yes" } : {}), items);
}

/** The footer as it is in code: Yallapp's column, the link columns and the contact column, in every language. */
export function builtInFooter(): SiteDocument {
  const m = (lang: Lang) => messagesFor(lang);
  const f = (lang: Lang) => m(lang).footer;
  const nav = (lang: Lang) => m(lang).nav;
  const productLabel = (id: string) => (lang: Lang) => {
    const n = nav(lang);
    const labels: Record<string, string> = { home: n.home, studio: n.studio, solutions: n.solutions, features: n.features, integrations: n.integrations, how: n.how, pricing: n.pricing, demo: n.demo, "studio-demo": f(lang).studioDemo, templates: n.market, community: n.community };
    return labels[id]!;
  };
  const brand = part(
    "footerBrand",
    "brand",
    perLang((lang) => ({ about: f(lang).about, whatsapp: f(lang).whatsapp, businessHeading: m(lang).businessApp.footerHeading, businessText: m(lang).businessApp.footerText, courier: m(lang).businessApp.courierLink, trademarks: f(lang).trademarks, whatsappLine: f(lang).whatsappLine })),
  );
  const product = column("product", (lang) => f(lang).product, (lang) => nav(lang).product, productPaths().map((p) => ({ ...p, label: productLabel(p.id) })), true);
  const stories = column(
    "studioapps",
    (lang) => f(lang).studioApps,
    (lang) => nav(lang).studioApps,
    STORY_LINKS.map((link, i) => ({ id: link.id, href: link.href, label: (lang: Lang) => storyLinksFor(lang, nav(lang))[i]!.label })),
  );
  const resources = column("resources", (lang) => f(lang).resources, (lang) => nav(lang).resources, [
    { id: "docs", href: "/docs", label: (lang) => f(lang).documentation },
    { id: "google-play", href: "/docs/google-play", label: (lang) => f(lang).googlePlay },
    { id: "app-store", href: "/docs/app-store", label: (lang) => f(lang).appStore },
    { id: "galaxy-store", href: "/docs/galaxy-store", label: (lang) => f(lang).galaxyStore },
    { id: "huawei", href: "/docs/huawei-appgallery", label: (lang) => f(lang).appGallery },
    { id: "xiaomi", href: "/docs/xiaomi-getapps", label: (lang) => f(lang).getApps },
    { id: "developers", href: "/developers", label: (lang) => nav(lang).developers },
    { id: "faq", href: "/faq", label: (lang) => nav(lang).faq },
    { id: "blog", href: "/blog", label: (lang) => nav(lang).blog },
    { id: "compare", href: "/compare", label: (lang) => COMPARE_TEXT[lang].nav },
    { id: "duo", href: "/compare/regular-vs-studio", label: (lang) => nav(lang).duo },
  ]);
  const account = column("account", (lang) => f(lang).account, (lang) => (lang === "en" ? "Account" : f(lang).account), [
    { id: "sign-in", href: "/sign-in", label: (lang) => nav(lang).signIn },
    { id: "sign-up", href: "/sign-up", label: (lang) => f(lang).createAccount },
    { id: "contact", href: "/contact", label: (lang) => nav(lang).contact },
    // 92.11 The resellers page, for agencies.
    { id: "resellers", href: "/resellers", label: (lang) => f(lang).resellers },
  ]);
  const legal = column("legal", (lang) => f(lang).legal, (lang) => (lang === "en" ? "Legal" : f(lang).legal), [
    { id: "terms", href: "/terms", label: (lang) => f(lang).terms },
    { id: "privacy", href: "/privacy", label: (lang) => f(lang).privacy },
    { id: "refund", href: "/refund", label: (lang) => f(lang).refund },
    { id: "delete-account", href: "/delete-account", label: (lang) => f(lang).deleteAccount },
  ]);
  const contact = part("footerContact", "contact", perLang((lang) => ({ heading: f(lang).contact })));
  // 299.6 Studio's 18 apps last, where the footer draws them.
  return { version: 1, sections: [brand, product, resources, account, legal, contact, stories] };
}

/** The header or the footer as it is in code. */
export function builtInPart(key: "header" | "footer"): SiteDocument {
  return key === "header" ? builtInHeader() : builtInFooter();
}

// ---- From a document to what the header and footer draw ----

/** A text of a part in a language: its own, else the English one. */
export const partText = (content: LangText, lang: Lang, field: string) => shownText(content, lang, field).text;

/** A choice or a link: kept in English, the same in every language (a language's own link wins). */
export const partValue = (content: LangText, lang: Lang, field: string) => ownText(content, lang, field) || ownText(content, "en", field);

/** A link of the site in the page's language (/pricing is /ar/pricing on an Arabic page); an https address as it is. */
export function partHref(lang: Lang, link: string): string {
  // A page of the site, rebuilt behind a fixed "/" (isSitePath allows no "//"), so it can never start with a scheme.
  if (isSitePath(link)) return localePath(lang, `/${link.slice(1)}`);
  // Only an https address leaves the site: anything else (checked when saved, but never trusted here) goes home.
  // Rebuilt behind a fixed "https://", so the address can never start with another scheme.
  return link.startsWith("https://") && httpsUrl(link) ? `https://${link.slice("https://".length)}` : localePath(lang, "/");
}

/** Every page's id in the menu by its English address, to mark the page the visitor is on. */
const PAGE_IDS: ReadonlyMap<string, SitePage> = new Map(
  SITE_NAV.flatMap((entry) => (entry.kind === "link" ? [[entry.href, entry.id] as const] : entry.items.map((item) => [item.href, item.id] as const))).reverse(),
);

const iconOf = (name: string | undefined): IconName | undefined => ((ICON_NAMES as readonly string[]).includes(name ?? "") ? (name as IconName) : undefined);

/**
 * The menu from a header document, as lib/site-nav.ts `siteNavFor` makes it
 * from the code: a link to one of the site's pages takes that page's id, so
 * the page the visitor is on is marked as before. `editing`: each entry
 * marked for the editor's canvas.
 */
export function navFromDoc(doc: SiteDocument, lang: Lang, editing = false): SiteNavEntry[] {
  // An id once a list (React's keys): a second link to the same page in one list takes its own.
  const idFor = (link: string, fallback: string, used: Set<string>): SitePage => {
    const page = isSitePath(link) ? PAGE_IDS.get(link) : undefined;
    const id = page && !used.has(page) ? page : fallback;
    used.add(id);
    return id as SitePage;
  };
  const top = new Set<string>();
  const marks = (section: SiteSection) => (editing ? { seId: section.id, seType: section.type } : {});
  const entries: SiteNavEntry[] = [];
  for (const section of doc.sections) {
    const c = section.content;
    const badge = partText(c, lang, "badge");
    if (section.type === "navLink") {
      const link = partValue(c, lang, "link");
      const bar = partValue(c, "en", "bar");
      entries.push({
        kind: "link",
        id: idFor(link, `x-${section.id}`, top),
        href: partHref(lang, link),
        label: partText(c, lang, "label"),
        ...(bar === "widest" ? { widestOnly: true } : bar === "wide" ? { wideOnly: true } : {}),
        ...(badge ? { badge } : {}),
        ...marks(section),
      });
    } else if (section.type === "navGroup") {
      const inList = new Set<string>();
      const items: SiteLink[] = section.items.map((item) => {
        const link = partValue(item.content, lang, "link");
        const description = partText(item.content, lang, "description");
        const heading = partText(item.content, lang, "heading");
        const icon = iconOf(item.icon);
        return {
          id: idFor(link, `x-${item.id}`, inList),
          href: partHref(lang, link),
          label: partText(item.content, lang, "label"),
          ...(description ? { description } : {}),
          ...(icon ? { icon } : {}),
          ...(heading ? { heading } : {}),
        };
      });
      entries.push({ kind: "group", id: section.id as SiteGroup["id"], label: partText(c, lang, "label"), items, ...(badge ? { badge } : {}), ...marks(section) });
    }
  }
  return entries;
}

export interface HeaderButtons {
  id: string;
  signIn: string;
  signInHref: string;
  getStarted: string;
  getStartedHref: string;
}

/** The header's two buttons from its document; null when the document has none (they don't show then). */
export function headerButtonsFromDoc(doc: SiteDocument, lang: Lang): HeaderButtons | null {
  const section = doc.sections.find((s) => s.type === "headerButtons");
  if (!section) return null;
  const c = section.content;
  return {
    id: section.id,
    signIn: partText(c, lang, "signIn"),
    signInHref: partHref(lang, partValue(c, lang, "signInLink") || "/sign-in"),
    getStarted: partText(c, lang, "getStarted"),
    getStartedHref: partHref(lang, partValue(c, lang, "getStartedLink") || "/sign-up"),
  };
}
