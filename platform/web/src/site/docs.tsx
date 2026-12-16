import type { Metadata } from "next";
import Link from "next/link";
import reference from "@/content/api-reference.json";
import referenceAr from "@/content/api-reference.i18n/ar.json";
import referenceTr from "@/content/api-reference.i18n/tr.json";
import { DocArticle, DocsShell, docSectionName } from "@/components/docs-shell";
import { Icon } from "@/components/icon";
import { JsonLdScript } from "@/components/json-ld";
import { WhatsAppMark } from "@/components/brand-marks";
import { DOCS, docBySlug } from "@/content/docs";
import { apiTagName, localizeApiReference, type ApiEndpoint, type ApiReference, type ApiTranslation } from "@/lib/api-reference";
import { getContact } from "@/lib/contact";
import { WhatsAppLink } from "@/components/whatsapp-link";
import { getSiteContent, getSiteContents } from "@/lib/content/get";
import { headingId } from "@/lib/content/markdown";
import { breadcrumbLd, siteUrl } from "@/lib/seo";
import { SEARCH_MAX_QUERY, searchDocs } from "@/lib/docs/search";
import { formatMessage, messagesFor, type Lang } from "@/i18n";
import { localePath } from "@/i18n/paths";
import { richText } from "@/i18n/rich";
import { seoPageMetadata } from "@/lib/seo-bot/overrides";
import { redirectOrNotFound } from "@/lib/seo-bot/redirects";
import { DocFrame, DocsFrame } from "./docs-sections";
import { TemplateBody } from "./page-templates";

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
  if (!article) return redirectOrNotFound(lang, `/docs/${slug}`);
  // 281 part 5: the articles' template (src/site/docs-sections.tsx), as published in the site editor or as in code.
  return (
    <DocFrame lang={lang} item={article.slug}>
      <TemplateBody page="doc" lang={lang} item={article.slug} flow />
    </DocFrame>
  );
}

// ---------------------------------------------------------------------------
// The API reference: its page around the reference, which stays in English (the OpenAPI file's words).

const API = reference as ApiReference;
/** 231 The reference's summaries and descriptions in Arabic and Turkish (src/content/api-reference.i18n). */
const API_TRANSLATIONS: Partial<Record<Lang, ApiTranslation>> = { ar: referenceAr as ApiTranslation, tr: referenceTr as ApiTranslation };

const METHOD_STYLE: Record<string, string> = {
  GET: "bg-success-bg text-success",
  POST: "bg-peach text-accent",
  PUT: "bg-tile-3 text-ink-2",
  PATCH: "bg-tile-3 text-ink-2",
  DELETE: "bg-danger-bg text-danger",
};

export async function developersMetadata(lang: Lang): Promise<Metadata> {
  const text = await getSiteContent("developers", lang);
  return seoPageMetadata(lang, { title: messagesFor(lang).meta.developersTitle, description: text.intro!, path: "/developers" });
}

export async function DevelopersPage({ lang }: { lang: Lang }) {
  const text = await getSiteContent("developers", lang);
  const count = API.tags.reduce((n, t) => n + t.endpoints.length, 0);
  const translation = API_TRANSLATIONS[lang] ?? null;
  const api = localizeApiReference(API, translation);
  const m = messagesFor(lang);
  const d = m.developers;
  const access: Record<ApiEndpoint["access"], string> = { public: d.noSignIn, "signed-in": d.signedIn, optional: d.optional };
  const code = (value: string) => {
    const Code = () => <code dir="ltr">{value}</code>;
    return Code;
  };
  return (
    <DocsShell current="/developers" lang={lang}>
      {/* 268 Its place below the home page for search results. */}
      <JsonLdScript data={breadcrumbLd(siteUrl(), [{ name: m.nav.developers, path: "/developers" }], lang === "en" ? undefined : lang)} />
      <DocArticle>
        <nav aria-label={m.docs.breadcrumb} className="text-sm text-muted">
          <Link href={localePath(lang, "/docs")} className="text-muted">
            {m.docs.docs}
          </Link>{" "}
          › {d.forDevelopers}
        </nav>
        {text.eyebrow ? <span className="flex h-[30px] items-center self-start rounded-[15px] bg-peach px-3 text-[13px] font-bold">{text.eyebrow}</span> : null}
        <h1 className="m-0 text-[30px] leading-[1.15] font-extrabold tracking-[-0.5px] text-midnight sm:text-4xl">{text.title}</h1>
        <p>{text.intro}</p>
        <div className="flex flex-wrap gap-3">
          <Link
            href={localePath(lang, "/docs/my-own-api")}
            className="flex h-11 items-center gap-2 rounded-[10px] bg-midnight px-4 font-bold text-white no-underline hover:bg-ink-3 hover:text-white"
          >
            <Icon name="menu_book" size={20} />
            {d.guide}
          </Link>
          <a
            href="/developers/openapi.yaml"
            download
            className="flex h-11 items-center gap-2 rounded-[10px] border border-line-strong px-4 font-semibold text-midnight no-underline hover:border-midnight hover:text-midnight"
          >
            <Icon name="download" size={20} />
            {d.download}
          </a>
        </div>
        <ul>
          <li>{formatMessage(lang, d.count, { count: String(count), groups: String(API.tags.length), version: API.version })}</li>
          <li>{richText(d.json, { error: code("{ code, message }"), page: code("page"), perPage: code("per_page") })}</li>
          <li>
            {richText(d.auth, {
              header: code("Authorization: Bearer"),
              link: (chunk) => <Link href={lang === "en" ? "/docs/my-own-api#the-sign-in-flow-simply" : localePath(lang, "/docs/my-own-api")}>{chunk}</Link>,
            })}
          </li>
        </ul>
        {lang !== "en" ? <p className="!m-0 rounded-xl bg-sand px-4 py-3 text-[15px]">{d.englishNote}</p> : null}

        {/* The anchors keep the groups' English names, the same in every language. */}
        <div lang={translation ? lang : "en"} dir={translation ? undefined : "ltr"} className="flex min-w-0 flex-col gap-4">
          <nav aria-label={lang === "en" ? "Endpoint groups" : d.groups} className="flex flex-wrap gap-2">
            {api.tags.map((tag) => (
              <a key={tag.name} href={`#${headingId(tag.name)}`} className="rounded-full border border-line px-3 py-1 text-sm font-semibold text-midnight no-underline hover:border-midnight">
                {apiTagName(translation, tag.name)}
              </a>
            ))}
          </nav>

          {api.tags.map((tag) => (
            <section key={tag.name} aria-labelledby={headingId(tag.name)} className="flex min-w-0 flex-col gap-3 pt-3">
              <h2 id={headingId(tag.name)} className="scroll-mt-6">
                {apiTagName(translation, tag.name)}
              </h2>
              {tag.description ? <p className="text-ink-4">{tag.description}</p> : null}
              <ul className="!m-0 flex list-none flex-col !p-0">
                {tag.endpoints.map((e) => (
                  <li key={`${e.method} ${e.path}`} className="!my-0 flex flex-col gap-1 border-t border-line-soft py-3">
                    <span className="flex flex-wrap items-center gap-2">
                      <span className={`rounded px-1.5 py-0.5 font-mono text-xs font-bold ${METHOD_STYLE[e.method] ?? "bg-sand"}`}>{e.method}</span>
                      <code dir="ltr" className="!bg-transparent !p-0 font-mono text-[14px] font-semibold break-all text-midnight">{e.path}</code>
                      <span lang={lang} className="text-xs font-semibold text-muted">
                        {access[e.access]}
                      </span>
                    </span>
                    <span className="font-semibold text-midnight">{e.summary}</span>
                    {e.description ? <span className="text-[15px] leading-relaxed whitespace-pre-line text-ink-4">{e.description}</span> : null}
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </DocArticle>
    </DocsShell>
  );
}
