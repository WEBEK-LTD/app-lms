import type { ReactNode } from "react";
import Link from "next/link";
import { Icon } from "@/components/icon";
import { ICON_NAMES, type IconName } from "@/components/icon-names";
import { ContactBand, FeatureIcon, Section, SectionTitle } from "@/components/marketing";
import { getSiteContent } from "@/lib/content/get";
import type { Lang } from "@/i18n/config";
import { isSitePath, SITE_IMAGE_PATH } from "@/lib/site-editor/document";
import { siteHref, type BasicWidgetProps } from "./basic";

/**
 * 281 The site's sections for pages made from scratch in the site editor
 * (lib/site-editor/widgets.ts, group "section"), in the site's own look:
 * hero, features, numbers, questions and answers, call to action and the
 * contact band. Server components, for visitors and the editor's canvas
 * alike; texts are plain (React writes them as text, never as HTML).
 */

const iconOf = (name: string | undefined, fallback: IconName): IconName => ((ICON_NAMES as readonly string[]).includes(name ?? "") ? (name as IconName) : fallback);

/** A link of the site in the page's language, or an https address. */
function SiteLink({ lang, link, className, children }: { lang: Lang; link: string; className: string; children: ReactNode }) {
  const href = link ? siteHref(lang, link) : "#";
  if (!link || isSitePath(link)) {
    return (
      <Link href={href} className={className}>
        {children}
      </Link>
    );
  }
  return (
    <a href={href} className={className} rel="noopener">
      {children}
    </a>
  );
}

/** A text shown when it has words (always in the canvas, to be typed in). */
const shown = (props: BasicWidgetProps, field: string) => Boolean(props.text.v(field)) || props.editing;

function Hero(props: BasicWidgetProps) {
  const { lang, text } = props;
  const image = text.v("image");
  const usable = SITE_IMAGE_PATH.test(image) || image.startsWith("https://");
  return (
    <section className="bg-ivory">
      <div className="mx-auto flex max-w-[1160px] flex-wrap items-center gap-10 px-4 py-14 sm:px-6 sm:py-20">
        <div className="flex min-w-0 flex-[1_1_480px] flex-col gap-5">
          {shown(props, "badge") ? <span className="flex h-[30px] items-center self-start rounded-full border border-line bg-white px-3.5 text-[13px] font-bold">{text.w("badge")}</span> : null}
          <h1 className="m-0 max-w-[780px] text-[36px] leading-[1.06] font-extrabold tracking-[-1.2px] text-balance sm:text-[50px] sm:tracking-[-1.6px]">{text.w("title")}</h1>
          {shown(props, "text") ? <p className="m-0 max-w-[640px] text-lg leading-relaxed whitespace-pre-line text-ink-4 sm:text-[19px]">{text.w("text")}</p> : null}
          <div className="flex flex-wrap gap-3">
            {shown(props, "primary") ? (
              <SiteLink lang={lang} link={text.v("primaryLink")} className="flex min-h-[50px] items-center py-2 leading-snug gap-2 rounded-xl bg-midnight px-[22px] text-base font-bold text-white no-underline hover:bg-ink-3 hover:text-white">
                {text.w("primary")}
                <Icon name="arrow_forward" size={20} />
              </SiteLink>
            ) : null}
            {shown(props, "secondary") ? (
              <SiteLink lang={lang} link={text.v("secondaryLink")} className="flex min-h-[50px] items-center py-2 leading-snug rounded-xl border border-line-button bg-white px-[22px] text-base font-semibold text-midnight no-underline hover:border-midnight hover:text-midnight">
                {text.w("secondary")}
              </SiteLink>
            ) : null}
          </div>
        </div>
        {usable ? (
          <div className="flex min-w-0 flex-[1_1_300px] justify-center">
            <span className="se-media">
              {/* An uploaded image or an https address the team chose; its size isn't known ahead. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={image} alt="" decoding="async" />
            </span>
          </div>
        ) : null}
      </div>
    </section>
  );
}

function Features(props: BasicWidgetProps) {
  const { section, text, item } = props;
  return (
    <Section>
      <SectionTitle title={text.w("title")} text={shown(props, "text") ? text.w("text") : undefined} />
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {section.items.map((it, index) => {
          const t = item(index);
          return (
            <div key={it.id} className="flex flex-col gap-3 rounded-2xl border border-line bg-white p-6">
              <FeatureIcon name={iconOf(it.icon, "star")} />
              <h3 className="m-0 text-lg font-bold">{t.w("title")}</h3>
              {t.v("text") || props.editing ? <p className="m-0 leading-relaxed whitespace-pre-line text-ink-4">{t.w("text")}</p> : null}
            </div>
          );
        })}
      </div>
    </Section>
  );
}

function Numbers(props: BasicWidgetProps) {
  const { section, text, item } = props;
  return (
    <Section tinted>
      {shown(props, "title") || shown(props, "text") ? <SectionTitle title={text.w("title")} text={shown(props, "text") ? text.w("text") : undefined} /> : null}
      <dl className="m-0 grid gap-6 sm:grid-cols-3">
        {section.items.map((it, index) => {
          const t = item(index);
          return (
            <div key={it.id} className="flex flex-col gap-1">
              <dt className="order-2 text-base text-ink-4">{t.w("label")}</dt>
              <dd className="order-1 m-0 text-[44px] leading-none font-extrabold tracking-[-1px] text-midnight">
                <bdi>{t.w("value")}</bdi>
              </dd>
            </div>
          );
        })}
      </dl>
    </Section>
  );
}

function Faq(props: BasicWidgetProps) {
  const { section, text, item, editing } = props;
  return (
    <Section narrow>
      <SectionTitle title={text.w("title")} text={shown(props, "text") ? text.w("text") : undefined} />
      <div className="flex flex-col gap-3">
        {section.items.map((it, index) => {
          const t = item(index);
          return (
            <details key={it.id} className="rounded-2xl border border-line bg-white px-5 py-4" open={editing || undefined}>
              <summary className="cursor-pointer text-lg font-bold">{t.w("question")}</summary>
              <p className="m-0 mt-3 leading-relaxed whitespace-pre-line text-ink-4">{t.w("answer")}</p>
            </details>
          );
        })}
      </div>
    </Section>
  );
}

function CallToAction(props: BasicWidgetProps) {
  const { lang, text } = props;
  return (
    <section className="on-dark bg-night-2 text-white">
      <div className="mx-auto flex max-w-[1160px] flex-wrap items-center justify-between gap-8 px-4 py-14 sm:px-6 sm:py-16">
        <div className="flex max-w-[620px] flex-col gap-2.5">
          <h2 className="m-0 text-[28px] leading-tight font-extrabold tracking-[-0.6px] text-balance sm:text-[32px]">{text.w("title")}</h2>
          {shown(props, "text") ? <p className="m-0 text-base whitespace-pre-line text-night-text">{text.w("text")}</p> : null}
        </div>
        {shown(props, "label") ? (
          <SiteLink lang={lang} link={text.v("link")} className="flex min-h-[50px] items-center py-2 leading-snug gap-2 rounded-xl bg-ivory px-[22px] text-base font-bold text-midnight no-underline hover:bg-white hover:text-midnight">
            {text.w("label")}
            <Icon name="arrow_forward" size={20} />
          </SiteLink>
        ) : null}
      </div>
    </section>
  );
}

function Contact({ lang, text }: BasicWidgetProps) {
  return <ContactBand lang={lang} words={{ title: text.w("title"), text: text.w("text") }} />;
}

export const SECTION_WIDGETS: Record<string, (props: BasicWidgetProps) => ReactNode> = {
  sectionHero: Hero,
  sectionFeatures: Features,
  sectionNumbers: Numbers,
  sectionFaq: Faq,
  sectionCta: CallToAction,
  sectionContact: Contact,
};

/** The texts the sections show where the page has none of its own: the contact band's, from Admin › Website content. (A page's own sections' words are src/site/page-sections.tsx `sectionWords`.) */
export async function sharedSectionWords(lang: Lang): Promise<Record<string, Record<string, string>>> {
  const band = await getSiteContent("contact-band", lang);
  return { sectionContact: { title: band.title ?? "", text: band.text ?? "" } };
}
