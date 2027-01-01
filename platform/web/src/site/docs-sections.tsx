import Link from "next/link";
import { cache, type ReactNode } from "react";
import { WhatsAppMark } from "@/components/brand-marks";
import { BusinessAppButtons } from "@/components/business-app";
import { BrowserFrame, DASHBOARD_PATHS, DeviceFrame } from "@/components/device-frame";
import { DocArticle, DocsShell, docSectionName, docsNavGroups } from "@/components/docs-shell";
import { Icon } from "@/components/icon";
import type { IconName } from "@/components/icon-names";
import { JsonLdScript } from "@/components/json-ld";
import { InlineNodes, MarkdownBlocks } from "@/components/markdown";
import { WhatsAppLink } from "@/components/whatsapp-link";
import { docBySlug, type DocSection } from "@/content/docs";
import { getContact } from "@/lib/contact";
import { getSiteContent } from "@/lib/content/get";
import { headingId } from "@/lib/content/markdown";
import { parseGuide } from "@/lib/content/site";
import { DASHBOARD_SCREENS, type AppScreen, type DashboardScreen } from "@/lib/marketing";
import { screenAltFor } from "@/lib/marketing-lang";
import { breadcrumbLd, siteUrl } from "@/lib/seo";
import { fillItem } from "@/lib/site-editor/templates";
import { siteRegularOpen } from "@/lib/studio-only";
import { messagesFor, type Lang } from "@/i18n";
import { localePath } from "@/i18n/paths";
import { richText } from "@/i18n/rich";
import type { FrameProps } from "./frame-parts";
import { optionalText, titleWords, type PageSection, type PageSectionProps } from "./marketing-frame";

/**
 * 281 part 5: the documentation's index and an article's page in sections
 * (moved word for word from src/site/docs.tsx): the pages in code show them
 * in their order with their built-in texts, and the site editor's widgets
 * are these same sections (lib/site-editor/templates.ts), their shared
 * texts changed where the team changed them. An article's own words,
 * steps and screens stay its own (Admin › Website content), so one
 * template draws every article's page.
 */

/* ===== The documentation's index ===== */

const SECTION_ICONS: Record<DocSection, IconName> = {
  "Getting started": "explore",
  "Your content": "link",
  "Your app": "smartphone",
  Publishing: "upload",
  "Selling and bookings": "storefront",
  "Account and billing": "account_circle",
  Troubleshooting: "help",
  "For developers": "code",
};

export function DocsTitle(props: PageSectionProps) {
  const { w } = props;
  const eyebrow = optionalText(props, "eyebrow");
  return (
    <div className="flex flex-col gap-3">
      {eyebrow ? <span className="flex h-[30px] items-center self-start rounded-[15px] bg-peach px-3 text-[13px] font-bold">{eyebrow}</span> : null}
      <h1 className="m-0 text-[32px] leading-[1.1] font-extrabold tracking-[-0.5px] sm:text-[42px]">{w("title")}</h1>
      <p className="m-0 max-w-[640px] text-lg leading-relaxed text-ink-4">{w("intro")}</p>
    </div>
  );
}

export function DocsStart({ lang, w }: PageSectionProps) {
  const startHere = [
    { href: "/docs/getting-started", label: w("welcome"), icon: "explore" },
    { href: "/docs/content-sources", label: w("sources"), icon: "link" },
    { href: "/docs/setup-steps", label: w("setup"), icon: "list" },
    { href: "/docs/google-play", label: w("googlePlay"), icon: "android" },
  ] as const;
  return (
    <section aria-labelledby="start-here" className="flex flex-col gap-3">
      <h2 id="start-here" className="m-0 text-xl font-bold">
        {w("title")}
      </h2>
      <ul className="m-0 grid list-none gap-3 p-0 [grid-template-columns:repeat(auto-fit,minmax(min(200px,100%),1fr))]">
        {startHere.map((item) => (
          <li key={item.href}>
            <Link
              href={localePath(lang, item.href)}
              className="flex h-full items-center gap-3 rounded-2xl border border-line bg-white p-4 font-bold text-midnight no-underline hover:border-midnight hover:text-midnight"
            >
              <Icon name={item.icon} size={24} />
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** The regular editor's own guide. */
const REGULAR_GUIDE = "/docs/pages-and-look";

/**
 * Every article by its group, with the titles as edited in the admin. 323 While the regular editor isn't offered,
 * without its own guide: its customers find it in the menu, the search and their dashboard.
 */
export async function DocsGroups({ lang }: PageSectionProps) {
  const [all, regular] = await Promise.all([docsNavGroups(lang), siteRegularOpen()]);
  const groups = regular ? all : all.map((group) => ({ ...group, links: group.links.filter((link) => link.href !== localePath(lang, REGULAR_GUIDE)) }));
  return groups.map((group) => (
    <section key={group.section} aria-labelledby={`docs-${group.section}`} className="flex flex-col gap-3 rounded-[20px] border border-line bg-white p-5 sm:p-7">
      <h2 id={`docs-${group.section}`} className="m-0 flex items-center gap-2.5 text-xl font-bold">
        <Icon name={SECTION_ICONS[group.section]} size={24} />
        {group.title}
      </h2>
      <ul className="m-0 grid list-none gap-x-6 gap-y-4 p-0 [grid-template-columns:repeat(auto-fit,minmax(min(280px,100%),1fr))]">
        {group.links.map((link) => (
          <li key={link.href} className="flex flex-col gap-0.5">
            <Link href={link.href} className="font-bold">
              {link.label}
            </Link>
            {link.description ? <span className="text-[15px] leading-snug text-ink-4">{link.description}</span> : null}
          </li>
        ))}
      </ul>
    </section>
  ));
}

/** "Can't find it?": WhatsApp (Admin › Settings) and the questions page. */
export async function DocsHelp({ lang }: PageSectionProps) {
  const contact = await getContact();
  const m = messagesFor(lang).docs;
  return (
    <p className="m-0 flex flex-wrap items-center gap-2 text-[15px] text-ink-4">
      <WhatsAppMark size={20} />
      {richText(m.cantFind, {
        whatsapp: (chunk) => <WhatsAppLink lines={contact.lines}>{chunk}</WhatsAppLink>,
        faq: (chunk) => <Link href={localePath(lang, "/faq")}>{chunk}</Link>,
      })}
    </p>
  );
}

/** The documentation index's frame: the documentation's menu around it, and its place for search results. */
export function DocsFrame({ lang, canvas, children }: FrameProps) {
  return (
    <DocsShell current="/docs" lang={lang} canvas={canvas}>
      {/* 268 Its place below the home page for search results. */}
      {canvas ? null : <JsonLdScript data={breadcrumbLd(siteUrl(), [{ name: messagesFor(lang).nav.docs, path: "/docs" }], lang === "en" ? undefined : lang)} />}
      {children}
    </DocsShell>
  );
}

/* ===== An article's page ===== */

/** What an article's page shows of it, read once per render. */
export const docData = cache(async (lang: Lang, slug: string) => {
  const article = docBySlug(slug);
  if (!article) return null;
  const [text, groups] = await Promise.all([getSiteContent(article.key, lang), docsNavGroups(lang)]);
  const doc = parseGuide(text.body!);
  const here = localePath(lang, `/docs/${article.slug}`);
  // 299.9 The language's own "/ar/docs/…": localePath leaves a path that ends with a slash as it is.
  const links = groups.flatMap((g) => g.links).filter((l) => l.href.startsWith(`${localePath(lang, "/docs")}/`));
  const index = links.findIndex((l) => l.href === here);
  const previous = index > 0 ? links[index - 1] : null;
  const next = index >= 0 && index < links.length - 1 ? links[index + 1] : null;
  const ids = doc.steps.map((step) => step.id ?? headingId(step.title));
  return { article, text, doc, previous, next, ids };
});

/** The section's article, or none (the page itself says "not found"). */
function docOf(props: PageSectionProps) {
  return props.item ? docData(props.lang, props.item) : null;
}

function Notice({ children }: { children: ReactNode }) {
  return (
    <div className="flex gap-2.5 rounded-xl bg-peach px-4 py-3.5 text-ink-2">
      <Icon name="info" size={22} className="mt-0.5 text-accent" />
      <div className="flex min-w-0 flex-col gap-2">{children}</div>
    </div>
  );
}

/** 103R An article's screenshots: the dashboard's in a browser frame, the app's in phones side by side. */
function DocFigures({ screens, lang }: { screens: (AppScreen | DashboardScreen)[]; lang: Lang }) {
  const alt = screenAltFor(lang);
  const isDashboard = (screen: string): screen is DashboardScreen => (DASHBOARD_SCREENS as readonly string[]).includes(screen);
  const pages = screens.filter(isDashboard);
  const phones = screens.filter((screen): screen is AppScreen => !isDashboard(screen));
  return (
    <div className="flex flex-col gap-5 rounded-[18px] bg-sand p-4 sm:p-6" data-doc-figures="">
      {pages.map((screen) => (
        <BrowserFrame key={screen} screen={screen} lang={lang} path={DASHBOARD_PATHS[screen]} alt={alt[screen]} />
      ))}
      {phones.length ? (
        <div className="flex flex-wrap justify-center gap-4">
          {phones.map((screen) => (
            <DeviceFrame key={screen} screen={screen} size="xs" alt={alt[screen]} />
          ))}
        </div>
      ) : null}
    </div>
  );
}

/** 203 "Get the app": Yallapp Business on the App Store and Google Play (lib/business-app.ts). */
function BusinessAppDownload({ lang }: { lang: Lang }) {
  const b = messagesFor(lang).businessApp;
  return (
    <div className="flex flex-col gap-3 rounded-[14px] border border-line bg-sand px-5 py-[18px]" data-doc-business-app="">
      <span className="font-bold text-midnight">{b.docsTitle}</span>
      <BusinessAppButtons labels={b} label={b.storesLabel} size="sm" />
    </div>
  );
}

/** Where the article sits in the documentation, and its title. */
export async function DocTitle(props: PageSectionProps) {
  const data = await docOf(props);
  if (!data) return null;
  const { lang } = props;
  const m = messagesFor(lang).docs;
  return (
    <>
      <nav aria-label={m.breadcrumb} className="text-sm text-muted">
        <Link href={localePath(lang, "/docs")} className="text-muted">
          {m.docs}
        </Link>{" "}
        › {docSectionName(lang, data.article.section)}
      </nav>
      <h1 className="m-0 text-[30px] leading-[1.15] font-extrabold tracking-[-0.5px] text-midnight sm:text-4xl">{data.text.title}</h1>
    </>
  );
}

/** The article itself: its introduction, screens, steps' links, steps and closing words. */
export async function DocBody(props: PageSectionProps) {
  const data = await docOf(props);
  if (!data) return null;
  const { lang, w, v } = props;
  const { article, doc, ids } = data;
  return (
    <>
      <MarkdownBlocks blocks={doc.intro} anchors lang={lang} />
      {article.figures?.length ? <DocFigures screens={article.figures} lang={lang} /> : null}
      {/* 203 The article about Yallapp Business: its two store buttons under the introduction. */}
      {article.slug === "yallapp-business" ? <BusinessAppDownload lang={lang} /> : null}

      {doc.steps.length >= 3 ? (
        <nav aria-label={v("contents")} className="flex flex-col gap-1.5 rounded-[14px] border border-line-soft px-5 py-4 text-[15px]">
          <span className="text-xs font-bold tracking-[1px] text-muted uppercase">{w("contents")}</span>
          <ol className="m-0 flex list-none flex-col gap-1 p-0">
            {doc.steps.map((step, i) => (
              <li key={i}>
                <a href={`#${ids[i]}`}>{step.title}</a>
              </li>
            ))}
          </ol>
        </nav>
      ) : null}

      {doc.before ? (
        <div className="flex flex-col gap-2 rounded-[14px] border border-line bg-sand px-5 py-[18px]">
          <span className="font-bold text-midnight">{doc.before.title}</span>
          <ul>
            {doc.before.items.map((item, i) => (
              <li key={i}>
                <InlineNodes nodes={item} lang={lang} />
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {article.steps ? (
        <ol className="m-0 flex list-none flex-col gap-[26px] p-0">
          {doc.steps.map((step, i) => (
            <li key={i} className="flex gap-4">
              <span className="flex h-[34px] w-[34px] flex-none items-center justify-center rounded-full bg-midnight font-extrabold text-white">{i + 1}</span>
              <div className="flex min-w-0 flex-1 flex-col gap-2.5">
                <h2 id={ids[i]} className="scroll-mt-6 pt-0.5">
                  {step.title}
                </h2>
                <MarkdownBlocks blocks={step.body} anchors lang={lang} />
                {step.notice ? (
                  <Notice>
                    <MarkdownBlocks blocks={step.notice} lang={lang} />
                  </Notice>
                ) : null}
              </div>
            </li>
          ))}
        </ol>
      ) : (
        doc.steps.map((step, i) => (
          <section key={i} aria-labelledby={ids[i]} className="flex min-w-0 flex-col gap-3 pt-2">
            <h2 id={ids[i]} className="scroll-mt-6">
              {step.title}
            </h2>
            <MarkdownBlocks blocks={step.body} anchors lang={lang} />
            {step.notice ? (
              <Notice>
                <MarkdownBlocks blocks={step.notice} lang={lang} />
              </Notice>
            ) : null}
          </section>
        ))
      )}

      {doc.outro.length ? (
        <div className="flex flex-col gap-3 border-t border-line-soft pt-5">
          <MarkdownBlocks blocks={doc.outro} anchors lang={lang} />
        </div>
      ) : null}
    </>
  );
}

/** WhatsApp for help (Admin › Settings), and the articles before and after this one. */
export async function DocNext(props: PageSectionProps) {
  const data = await docOf(props);
  if (!data) return null;
  const { w, v } = props;
  const { previous, next } = data;
  const contact = await getContact();
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line-soft pt-5">
      <WhatsAppLink lines={contact.lines} className="flex items-center gap-1.5 font-semibold no-underline">
        <WhatsAppMark size={20} />
        {w("help")}
      </WhatsAppLink>
      <span className="flex flex-wrap gap-x-5 gap-y-2">
        {previous ? (
          <Link href={previous.href} className="flex items-center gap-1 font-semibold no-underline">
            <Icon name="arrow_back" size={20} />
            <span>
              <span className="sr-only">{w("previous")}</span>
              {previous.label}
            </span>
          </Link>
        ) : null}
        {next ? (
          <Link href={next.href} className="flex items-center gap-1 font-bold no-underline">
            <span>{fillItem(v("next"), { title: next.label })}</span>
            <Icon name="arrow_forward" size={20} />
          </Link>
        ) : null}
      </span>
    </div>
  );
}

/** An article's frame: the documentation's menu, its place for search results and its card (in the canvas, the canvas's own). */
export async function DocFrame({ lang, item, canvas, children }: FrameProps) {
  const data = item ? await docData(lang, item) : null;
  if (!data) return null;
  const m = messagesFor(lang).docs;
  const { article, text } = data;
  return (
    <DocsShell current={`/docs/${article.slug}`} lang={lang} canvas={canvas}>
      {canvas ? null : (
        <JsonLdScript
          data={breadcrumbLd(
            siteUrl(),
            [
              { name: m.docs, path: "/docs" },
              { name: text.title!, path: `/docs/${article.slug}` },
            ],
            lang === "en" ? undefined : lang,
          )}
        />
      )}
      {canvas ? children : <DocArticle>{children}</DocArticle>}
    </DocsShell>
  );
}

/* ===== The editor's widgets ===== */

export const DOCS_SECTION_COMPONENTS: Record<string, PageSection> = {
  docsTitle: DocsTitle,
  docsStart: DocsStart,
  docsGroups: DocsGroups,
  docsHelp: DocsHelp,
  docTitle: DocTitle,
  docBody: DocBody,
  docNext: DocNext,
};

export async function docsWords(lang: Lang): Promise<Record<string, Record<string, string>>> {
  const text = await getSiteContent("docs", lang);
  const m = messagesFor(lang).docs;
  return {
    docsTitle: titleWords(text),
    docsStart: { title: m.startHere, welcome: m.startWelcome, sources: m.startSources, setup: m.startSetup, googlePlay: m.startGooglePlay },
  };
}

/** An article's page's shared texts, the next article's title in braces (filled in on each page). */
export async function docWords(lang: Lang): Promise<Record<string, Record<string, string>>> {
  const m = messagesFor(lang).docs;
  return {
    docBody: { contents: m.onThisPage },
    docNext: { help: m.needHelp, previous: m.previous, next: m.next },
  };
}
