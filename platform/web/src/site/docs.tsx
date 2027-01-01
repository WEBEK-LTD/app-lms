import type { Metadata } from "next";
import Link from "next/link";
import { DocsShell, docSectionName } from "@/components/docs-shell";
import { Icon } from "@/components/icon";
import { WhatsAppMark } from "@/components/brand-marks";
import { DOCS, docBySlug } from "@/content/docs";
import { getContact } from "@/lib/contact";
import { WhatsAppLink } from "@/components/whatsapp-link";
import { getSiteContent, getSiteContents } from "@/lib/content/get";
import { SEARCH_MAX_QUERY, searchDocs } from "@/lib/docs/search";
import { formatMessage, messagesFor, type Lang } from "@/i18n";
import { localePath } from "@/i18n/paths";
import { richText } from "@/i18n/rich";
import { seoPageMetadata } from "@/lib/seo-bot/overrides";
import { redirectOrNotFound } from "@/lib/seo-bot/redirects";
import { BlogAbout } from "./blog";
import { DocFrame, DocsFrame } from "./docs-sections";
import { TemplateBody } from "./page-templates";
import { ProductPageView } from "./product-frame";

/** 55 The documentation (index, articles) and the API reference, in any language. */

export async function docsMetadata(lang: Lang): Promise<Metadata> {
  const text = await getSiteContent("docs", lang);
  return seoPageMetadata(lang, { title: messagesFor(lang).meta.docsTitle, description: text.intro!, path: "/docs" });
}

export async function DocsIndexPage({ lang }: { lang: Lang }) {
  // 281 part 5: its sections (src/site/docs-sections.tsx), as published in the site editor or as in code.
  return (
    <DocsFrame lang={lang}>
      <TemplateBody page="docs" lang={lang} flow />
    </DocsFrame>
  );
}

/** 93.2 Search the documentation: every word of the query in the articles' text, in this language (with the team's edits). */
export async function docsSearchMetadata(lang: Lang): Promise<Metadata> {
  return seoPageMetadata(lang, { title: messagesFor(lang).docs.search, description: messagesFor(lang).docs.searchPrompt, path: "/docs/search" });
}

export async function DocsSearchPage({ lang, query }: { lang: Lang; query: string }) {
  const m = messagesFor(lang).docs;
  const q = query.trim().slice(0, SEARCH_MAX_QUERY);
  // 195 All the articles' texts in one query (one or two each held the database connection past its queue).
  const [all, contact] = await Promise.all([getSiteContents(DOCS.map((d) => d.key), lang), getContact()]);
  const texts = DOCS.map((doc, i) => ({ doc, text: all[i]! }));
  const hits = q
    ? searchDocs(
        texts.map(({ doc, text }) => ({ slug: doc.slug, section: doc.section, title: text.title!, description: text.description ?? "", body: text.body ?? "" })),
        q,
      )
    : [];
  return (
    <DocsShell current="/docs/search" lang={lang}>
      <div className="flex flex-col gap-4">
        <h1 className="m-0 text-[32px] leading-[1.1] font-extrabold tracking-[-0.5px]">{m.search}</h1>
        <form role="search" action={localePath(lang, "/docs/search")} className="flex flex-wrap gap-2">
          <label className="min-w-0 flex-[1_1_260px]">
            <span className="sr-only">{m.search}</span>
            <input type="search" name="q" defaultValue={q} maxLength={SEARCH_MAX_QUERY} placeholder={m.searchPrompt} className="input w-full" />
          </label>
          <button type="submit" className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-xl border-0 bg-midnight px-5 font-semibold text-white">
            <Icon name="search" size={20} />
            {m.searchButton}
          </button>
        </form>
        {q ? (
          <p role="status" className="m-0 text-[15px] text-ink-4">
            {hits.length ? formatMessage(lang, m.searchFound, { count: hits.length, query: q }) : formatMessage(lang, m.searchNone, { query: q })}
          </p>
        ) : null}
      </div>
      {hits.length ? (
        <ol className="m-0 flex list-none flex-col gap-3 p-0" aria-label={m.search}>
          {hits.map((hit) => (
            <li key={hit.slug} data-doc-hit={hit.slug} className="flex flex-col gap-1 rounded-2xl border border-line bg-white p-5">
              <span className="text-xs font-bold tracking-[1px] text-muted uppercase">{docSectionName(lang, hit.section)}</span>
              <Link href={localePath(lang, `/docs/${hit.slug}`)} className="text-lg font-bold">
                {hit.title}
              </Link>
              <span className="text-[15px] leading-snug text-ink-4">{hit.snippet || hit.description}</span>
            </li>
          ))}
        </ol>
      ) : null}
      <p className="m-0 flex flex-wrap items-center gap-2 text-[15px] text-ink-4">
        <WhatsAppMark size={20} />
        {richText(m.cantFind, {
          whatsapp: (chunk) => <WhatsAppLink lines={contact.lines}>{chunk}</WhatsAppLink>,
          faq: (chunk) => <Link href={localePath(lang, "/faq")}>{chunk}</Link>,
        })}
      </p>
    </DocsShell>
  );
}

export function docParams(): { slug: string }[] {
  return DOCS.map((d) => ({ slug: d.slug }));
}

export async function docMetadata(lang: Lang, slug: string): Promise<Metadata> {
  const article = docBySlug(slug);
  if (!article) return {};
  const text = await getSiteContent(article.key, lang);
  // 268 A short summary gets what the page is, so it reads fully in a search result.
  const tail = { en: "A step-by-step Yallapp guide for your app on Android and iOS.", ar: "دليل Yallapp خطوة بخطوة لتطبيقك على أندرويد وiOS.", tr: "Android ve iOS uygulamanız için adım adım Yallapp rehberi." }[lang];
  const description = text.description!.length < 100 ? `${text.description!} ${tail}` : text.description!;
  return seoPageMetadata(lang, { title: text.title!, description, path: `/docs/${article.slug}`, image: `/docs/${article.slug}/opengraph-image` });
}

export async function DocPage({ lang, slug }: { lang: Lang; slug: string }) {
  const article = docBySlug(slug);
  // 277 An old address: its redirect (Admin › SEO › Redirects), else not found.
  if (!article) return redirectOrNotFound(lang, `/docs/${slug}`, { kept: true });
  // 281 part 5: the articles' template (src/site/docs-sections.tsx), as published in the site editor or as in code.
  return (
    <DocFrame lang={lang} item={article.slug}>
      <TemplateBody page="doc" lang={lang} item={article.slug} flow />
      <BlogAbout lang={lang} path={`/docs/${article.slug}`} inside />
    </DocFrame>
  );
}

// ---------------------------------------------------------------------------
// The API reference: its page around the reference, which stays in English (the OpenAPI file's words).
// 281 Its sections are src/site/developers-sections.tsx's: once the team publishes the page in the site
// editor (Admin › Site editor), they're the published document's; until then (or while the database
// can't be read), the page as it is in code. Its title and description stay the SEO system's.

export async function developersMetadata(lang: Lang): Promise<Metadata> {
  const text = await getSiteContent("developers", lang);
  return seoPageMetadata(lang, { title: messagesFor(lang).meta.developersTitle, description: text.intro!, path: "/developers" });
}

export async function DevelopersPage({ lang }: { lang: Lang }) {
  return <ProductPageView page="developers" lang={lang} />;
}
