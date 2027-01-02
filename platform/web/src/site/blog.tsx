import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PhoneFrame } from "@/components/device-frame";
import { Icon } from "@/components/icon";
import { JsonLdScript } from "@/components/json-ld";
import { MarkdownBlocks } from "@/components/markdown";
import { MarketingPage, MoreLink, Section } from "@/components/marketing";
import { BLOG_POSTS, blogPath, blogPost, type BlogPost } from "@/content/blog";
import { DOCS } from "@/content/docs";
import { LOCALIZED } from "@/content/localized";
import { storyCopyFor } from "@/content/stories";
import { messagesFor, type Lang } from "@/i18n";
import { LANG_INFO } from "@/i18n/config";
import { formatDate } from "@/i18n/format";
import { localePath } from "@/i18n/paths";
import { headingId } from "@/lib/content/markdown";
import { parseGuide } from "@/lib/content/site";
import { screenFor, screenSrc, type AppScreen } from "@/lib/marketing";
import { screenAltFor, solutionFor } from "@/lib/marketing-lang";
import { faqLd, siteUrl, type JsonLd } from "@/lib/seo";
import { seoPageMetadata } from "@/lib/seo-bot/overrides";
import { redirectOrNotFound } from "@/lib/seo-bot/redirects";
import { APP_BUILDER } from "./app-builder-text";
import { BLOG_WORDS } from "./blog-text";
import { isStoryId } from "./story/types";

/**
 * 322 The blog: /blog and /blog/<slug>, in every language, for the people who
 * search for an answer before they look for a product ("how to turn a
 * WordPress site into an app"). Its articles are in src/content/blog; the
 * pages are made ahead of time, and need nothing from the database.
 */

export const BLOG_PATH = "/blog";

export function blogParams(): { slug: string }[] {
  return BLOG_POSTS.map((p) => ({ slug: p.slug }));
}

export async function blogMetadata(lang: Lang): Promise<Metadata> {
  const w = BLOG_WORDS[lang];
  return seoPageMetadata(lang, { title: w.metaTitle, description: w.metaDescription, path: BLOG_PATH });
}

export async function blogPostMetadata(lang: Lang, slug: string): Promise<Metadata> {
  const post = blogPost(slug);
  if (!post) return {};
  const t = post.text[lang];
  const metadata = await seoPageMetadata(lang, { title: t.metaTitle, description: t.description, path: blogPath(slug), image: `${blogPath(slug)}/opengraph-image` });
  return { ...metadata, openGraph: { ...metadata.openGraph, type: "article", publishedTime: post.published, modifiedTime: post.updated ?? post.published } as Metadata["openGraph"] };
}

const day = (value: string) => new Date(`${value}T00:00:00Z`);

/** About 200 words a minute, in any of the three languages. */
export function readingMinutes(post: BlogPost, lang: Lang): number {
  const t = post.text[lang];
  const words = [t.intro, t.body, ...t.faq.flatMap((f) => [f.q, f.a])].join(" ").split(/\s+/).length;
  return Math.max(3, Math.round(words / 200));
}

/** The article for search engines and answer engines: its heading, dates, language and who wrote it. */
export function blogPostingLd(post: BlogPost, lang: Lang, base: string): JsonLd {
  const t = post.text[lang];
  const url = `${base}${localePath(lang, blogPath(post.slug))}`;
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "@id": `${url}#article`,
    headline: t.title,
    description: t.description,
    inLanguage: lang,
    datePublished: post.published,
    dateModified: post.updated ?? post.published,
    image: `${base}${localePath(lang, blogPath(post.slug))}/opengraph-image`,
    mainEntityOfPage: url,
    keywords: t.keyword,
    author: { "@id": `${base}/#organization` },
    publisher: { "@id": `${base}/#organization` },
  };
}

/** The blog's own page for them: its name and its articles, in the page's order. */
export function blogLd(lang: Lang, base: string): JsonLd {
  const w = BLOG_WORDS[lang];
  const url = `${base}${localePath(lang, BLOG_PATH)}`;
  return {
    "@context": "https://schema.org",
    "@type": "Blog",
    "@id": `${url}#blog`,
    name: w.title,
    description: w.metaDescription,
    inLanguage: lang,
    url,
    publisher: { "@id": `${base}/#organization` },
    blogPost: BLOG_POSTS.map((post) => {
      const at = `${base}${localePath(lang, blogPath(post.slug))}`;
      return { "@type": "BlogPosting", "@id": `${at}#article`, headline: post.text[lang].title, url: at, datePublished: post.published, dateModified: post.updated ?? post.published };
    }),
  };
}

/** A page of the site named in an article's list: its name in the reader's language, by its English address. */
export function relatedLabel(lang: Lang, path: string): string | null {
  const m = messagesFor(lang);
  const [first, second] = path.slice(1).split("/");
  if (first === "solutions" && second) return solutionFor(lang, second)?.appsTitle ?? null;
  if (first === "docs" && second) {
    const doc = DOCS.find((d) => d.slug === second);
    if (!doc) return null;
    return (lang === "en" ? null : LOCALIZED[lang].docs[doc.slug]?.title) ?? doc.title;
  }
  if (first === "yallapp-studio" && second) return isStoryId(second) ? storyCopyFor(lang).stories[second].navName : null;
  if (first === "blog" && second) return blogPost(second)?.text[lang].title ?? null;
  const pages: Record<string, string> = {
    "/pricing": m.nav.pricing,
    "/demo": m.nav.demo,
    "/demo/studio": m.nav.studioDemo,
    "/features": m.nav.features,
    "/integrations": m.nav.integrations,
    "/how-it-works": m.nav.how,
    "/yallapp-studio": m.nav.studio,
    "/templates": m.nav.market,
    "/compare": m.nav.compare,
    "/faq": m.nav.faq,
    "/app-builder": APP_BUILDER[lang].metaTitle,
  };
  return pages[path] ?? null;
}

function Phone({ screen, lang }: { screen: AppScreen; lang: Lang }) {
  const own = screenFor(screen, lang);
  return (
    <PhoneFrame className="w-[210px] sm:w-[230px]" data-screen={screen}>
      <Image src={screenSrc(own)} alt={screenAltFor(lang)[own]} fill sizes="230px" priority className="object-cover" />
    </PhoneFrame>
  );
}

function Facts({ post, lang }: { post: BlogPost; lang: Lang }) {
  const w = BLOG_WORDS[lang];
  const date = post.updated ?? post.published;
  return (
    <p className="m-0 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted">
      <span>{w.by}</span>
      <time dateTime={date}>{(post.updated ? w.updated : w.published).replace("{date}", formatDate(lang, day(date)))}</time>
      <span>{w.minutes.replace("{minutes}", new Intl.NumberFormat(LANG_INFO[lang].intl).format(readingMinutes(post, lang)))}</span>
    </p>
  );
}

function PostCard({ post, lang, level = "h2" }: { post: BlogPost; lang: Lang; level?: "h2" | "h3" }) {
  const t = post.text[lang];
  const Heading = level;
  return (
    <li className="flex flex-col gap-3 rounded-[24px] border border-line bg-white p-6" data-blog-card={post.slug}>
      <Heading className="m-0 text-xl leading-snug font-extrabold text-balance">
        <Link href={localePath(lang, blogPath(post.slug))} className="text-midnight no-underline hover:text-midnight hover:underline">
          {t.title}
        </Link>
      </Heading>
      <p className="m-0 text-[15px] leading-relaxed text-ink-4">{t.description}</p>
      <div className="mt-auto pt-1">
        <Facts post={post} lang={lang} />
      </div>
    </li>
  );
}

const GRID = "m-0 grid list-none gap-5 p-0 [grid-template-columns:repeat(auto-fit,minmax(min(320px,100%),1fr))]";

/** The articles that lead to a page of the site, at that page's end; nothing where there are none. */
export function BlogAbout({ lang, path, inside = false }: { lang: Lang; path: string; /** In a page's own column (a guide), not a band of its own. */ inside?: boolean }) {
  const posts = BLOG_POSTS.filter((p) => p.related.includes(path)).slice(0, 3);
  if (!posts.length) return null;
  const list = (
    <>
      <h2 className={`m-0 font-extrabold tracking-[-0.6px] ${inside ? "text-2xl" : "text-[28px]"}`}>{BLOG_WORDS[lang].about}</h2>
      <ul className={GRID} data-blog-about="">
        {posts.map((post) => (
          <PostCard key={post.slug} post={post} lang={lang} level="h3" />
        ))}
      </ul>
    </>
  );
  return inside ? <section className="mt-12 flex flex-col gap-5">{list}</section> : <Section>{list}</Section>;
}

/** /blog: every article, newest first. */
export function BlogIndexPage({ lang }: { lang: Lang }) {
  const w = BLOG_WORDS[lang];
  return (
    <MarketingPage current="blog" eyebrow={w.nav} title={w.title} intro={w.intro} lang={lang}>
      <JsonLdScript data={blogLd(lang, siteUrl())} />
      <Section>
        <ul className={GRID} data-blog-list="">
          {BLOG_POSTS.map((post) => (
            <PostCard key={post.slug} post={post} lang={lang} />
          ))}
        </ul>
      </Section>
    </MarketingPage>
  );
}

const PROSE =
  "flex min-w-0 flex-col gap-4 text-[17px] leading-[1.75] text-ink-2 [overflow-wrap:anywhere] [&_h2]:m-0 [&_h2]:scroll-mt-6 [&_h2]:text-[25px] [&_h2]:leading-snug [&_h2]:font-extrabold [&_h2]:tracking-[-0.4px] [&_h2]:text-midnight [&_h3]:mt-2 [&_h3]:mb-0 [&_h3]:text-[19px] [&_h3]:font-bold [&_h3]:text-midnight [&_li]:my-1.5 [&_ol]:m-0 [&_ol]:ps-6 [&_ol]:list-decimal [&_p]:m-0 [&_ul]:m-0 [&_ul]:ps-6 [&_ul]:list-disc";

/** /blog/<slug>: one article, its questions, the site's pages about it and the other articles. */
export async function BlogPostPage({ lang, slug }: { lang: Lang; slug: string }) {
  const post = blogPost(slug);
  // 277 An old address: its redirect (Admin › SEO › Redirects), else not found.
  if (!post) return redirectOrNotFound(lang, blogPath(slug), { kept: true });
  const w = BLOG_WORDS[lang];
  const t = post.text[lang];
  const doc = parseGuide(t.body);
  const ids = doc.steps.map((step) => step.id ?? headingId(step.title));
  const lp = (path: string) => localePath(lang, path);
  const others = BLOG_POSTS.filter((p) => p.slug !== post.slug).slice(0, 3);
  return (
    <MarketingPage
      current="blog"
      trail={[
        { name: w.nav, path: BLOG_PATH },
        { name: t.title, path: blogPath(post.slug) },
      ]}
      eyebrow={w.nav}
      title={t.title}
      intro={t.intro}
      aside={<Phone screen={post.screen} lang={lang} />}
      lang={lang}
    >
      <JsonLdScript data={blogPostingLd(post, lang, siteUrl())} />
      <JsonLdScript data={faqLd(t.faq.map((f) => ({ question: f.q, answer: f.a })), lang === "en" ? undefined : lang)} />
      <Section narrow>
        <article className="flex flex-col gap-10" data-blog-post={post.slug}>
          <Facts post={post} lang={lang} />
          <nav aria-label={w.contents} className="flex flex-col gap-2 rounded-[20px] border border-line bg-ivory px-6 py-5 text-[15px]">
            <span className="text-xs font-bold tracking-[1px] text-muted uppercase">{w.contents}</span>
            <ol className="m-0 flex list-none flex-col gap-1.5 p-0">
              {doc.steps.map((step, i) => (
                <li key={ids[i]}>
                  <a href={`#${ids[i]}`}>{step.title}</a>
                </li>
              ))}
            </ol>
          </nav>
          {doc.intro.length ? (
            <div className={PROSE}>
              <MarkdownBlocks blocks={doc.intro} anchors lang={lang} />
            </div>
          ) : null}
          {doc.steps.map((step, i) => (
            <section key={ids[i]} aria-labelledby={ids[i]} className={PROSE}>
              <h2 id={ids[i]}>{step.title}</h2>
              <MarkdownBlocks blocks={step.body} anchors lang={lang} />
              {step.notice ? (
                <div className="flex gap-2.5 rounded-xl bg-peach px-4 py-3.5 text-base">
                  <Icon name="info" size={22} className="mt-0.5 flex-none text-accent" />
                  <div className="flex min-w-0 flex-col gap-2">
                    <MarkdownBlocks blocks={step.notice} lang={lang} />
                  </div>
                </div>
              ) : null}
            </section>
          ))}
          <aside className="flex flex-col gap-4 rounded-[24px] bg-midnight p-7 text-white on-dark" data-blog-cta="">
            <h2 className="m-0 text-2xl leading-snug font-extrabold text-white">{w.ctaTitle}</h2>
            <p className="m-0 text-base leading-relaxed text-white/80">{w.ctaText}</p>
            <div className="flex flex-wrap gap-3">
              <Link href={lp("/sign-up")} className="inline-flex h-12 items-center rounded-full bg-white px-6 font-bold text-midnight no-underline hover:text-midnight">
                {w.start}
              </Link>
              <Link href={lp("/pricing")} className="inline-flex h-12 items-center rounded-full border border-white/40 px-6 font-bold text-white no-underline hover:text-white">
                {w.prices}
              </Link>
            </div>
          </aside>
          <section aria-labelledby="blog-questions" className="flex flex-col gap-4">
            <h2 id="blog-questions" className="m-0 text-[25px] font-extrabold tracking-[-0.4px]">
              {w.faq}
            </h2>
            {/* Open on the page, not folded: what people read here is what a search shows. */}
            <dl className="m-0 flex flex-col gap-5" data-blog-faq="">
              {t.faq.map((f) => (
                <div key={f.q} className="flex flex-col gap-1.5">
                  <dt className="text-[17px] font-bold text-midnight">{f.q}</dt>
                  <dd className="m-0 text-[17px] leading-relaxed text-ink-4">{f.a}</dd>
                </div>
              ))}
            </dl>
          </section>
          <nav aria-label={w.related} className="flex flex-col gap-3">
            <h2 className="m-0 text-[25px] font-extrabold tracking-[-0.4px]">{w.related}</h2>
            <ul className="m-0 flex list-none flex-wrap gap-2.5 p-0" data-blog-related="">
              {post.related.map((path) => (
                <li key={path}>
                  <Link href={lp(path)} className="inline-flex min-h-11 items-center rounded-full border border-line bg-white px-4 py-2 text-[15px] font-semibold text-midnight no-underline hover:border-midnight hover:text-midnight">
                    {relatedLabel(lang, path)}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </article>
      </Section>
      {others.length ? (
        <Section tinted>
          <h2 className="m-0 text-[28px] font-extrabold tracking-[-0.6px]">{w.more}</h2>
          <ul className={GRID}>
            {others.map((other) => (
              <PostCard key={other.slug} post={other} lang={lang} level="h3" />
            ))}
          </ul>
          <MoreLink href={lp(BLOG_PATH)}>{w.nav}</MoreLink>
        </Section>
      ) : null}
    </MarketingPage>
  );
}
