import Link from "next/link";
import reference from "@/content/api-reference.json";
import referenceAr from "@/content/api-reference.i18n/ar.json";
import referenceTr from "@/content/api-reference.i18n/tr.json";
import { Icon } from "@/components/icon";
import { apiTagName, localizeApiReference, type ApiEndpoint, type ApiReference, type ApiTranslation } from "@/lib/api-reference";
import { getSiteContent } from "@/lib/content/get";
import { headingId } from "@/lib/content/markdown";
import { formatMessage, messagesFor, type Lang } from "@/i18n";
import { localePath } from "@/i18n/paths";
import { richText } from "@/i18n/rich";
import { titleWords, type PageSection, type PageSectionProps } from "./marketing-frame";

/**
 * 55 The API reference (/developers), in any language. 281 Its sections,
 * each on its own: the page in code shows them in their order with their
 * built-in texts (src/site/docs.tsx), and the site editor's widgets are
 * these same sections, their texts changed where the team changed them
 * (lib/site-editor/products.ts). The endpoints stay the API reference's.
 */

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

/** 281 The sections' parts sit in the article card as the page's own do, each part on its own line (src/site/docs.tsx). */
export const DEVELOPERS_SECTIONS_CLASS = "contents [&>.se-sec]:flex [&>.se-sec]:min-w-0 [&>.se-sec]:flex-col [&>.se-sec]:gap-4";

/** Where it is among the docs, its title (Admin › Website content › API reference), the guide and the file, and how the API answers. */
export function DevelopersIntro({ lang, w, v }: PageSectionProps) {
  const count = API.tags.reduce((n, t) => n + t.endpoints.length, 0);
  const m = messagesFor(lang);
  const d = m.developers;
  const code = (value: string) => {
    const Code = () => <code dir="ltr">{value}</code>;
    return Code;
  };
  return (
    <>
      <nav aria-label={m.docs.breadcrumb} className="text-sm text-muted">
        <Link href={localePath(lang, "/docs")} className="text-muted">
          {m.docs.docs}
        </Link>{" "}
        › {d.forDevelopers}
      </nav>
      {v("eyebrow") ? <span className="flex h-[30px] items-center self-start rounded-[15px] bg-peach px-3 text-[13px] font-bold">{w("eyebrow")}</span> : null}
      <h1 className="m-0 text-[30px] leading-[1.15] font-extrabold tracking-[-0.5px] text-midnight sm:text-4xl">{w("title")}</h1>
      <p>{w("intro")}</p>
      <div className="flex flex-wrap gap-3">
        <Link
          href={localePath(lang, "/docs/my-own-api")}
          className="flex h-11 items-center gap-2 rounded-[10px] bg-midnight px-4 font-bold text-white no-underline hover:bg-ink-3 hover:text-white"
        >
          <Icon name="menu_book" size={20} />
          {w("guide")}
        </Link>
        <a
          href="/developers/openapi.yaml"
          download
          className="flex h-11 items-center gap-2 rounded-[10px] border border-line-strong px-4 font-semibold text-midnight no-underline hover:border-midnight hover:text-midnight"
        >
          <Icon name="download" size={20} />
          {w("download")}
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
    </>
  );
}

/** The endpoints, group by group (the API reference, with its Arabic and Turkish words). */
export function DevelopersReference({ lang }: PageSectionProps) {
  const translation = API_TRANSLATIONS[lang] ?? null;
  const api = localizeApiReference(API, translation);
  const d = messagesFor(lang).developers;
  const access: Record<ApiEndpoint["access"], string> = { public: d.noSignIn, "signed-in": d.signedIn, optional: d.optional };
  // The anchors keep the groups' English names, the same in every language.
  return (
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
  );
}

/* ===== The editor's widgets ===== */

/** 281 The page's sections by the editor's widget (lib/site-editor/products.ts). */
export const DEVELOPERS_SECTION_COMPONENTS: Record<string, PageSection> = {
  developersIntro: DevelopersIntro,
  developersReference: DevelopersReference,
};

/** The page's built-in texts in a language, by widget and field: Admin › Website content's (with its translations) and the site's own words. */
export async function developersWords(lang: Lang): Promise<Record<string, Record<string, string>>> {
  const text = await getSiteContent("developers", lang);
  const d = messagesFor(lang).developers;
  return { developersIntro: { ...titleWords(text), guide: d.guide, download: d.download } };
}
