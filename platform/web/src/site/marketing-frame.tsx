import type { ReactNode } from "react";
import { JsonLdScript } from "@/components/json-ld";
import { pageTrail } from "@/components/marketing";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import type { Lang } from "@/i18n";
import { breadcrumbLd, siteUrl } from "@/lib/seo";
import { PAGE_FRAMES, type MarketingPage } from "@/lib/site-editor/marketing";
import type { HomeSectionProps } from "./home-sections";

/**
 * 281 The marketing pages in the site editor (part 3): the frame around
 * their sections, as `MarketingPage` (components/marketing.tsx) draws it
 * (their place for search results, the header and the full footer), and
 * the title band their sections start with. The sections are the page's
 * as it is in code (src/site/*-sections.tsx), or its published document.
 */

/** A section's props: a home section's, and the page's own request (the pricing page's `?period=`). */
export type PageSectionProps = HomeSectionProps & {
  params?: Readonly<Record<string, string>>;
  /** 281 part 5: a page template's item (the solution, template, story, article or occasion its page shows), and the page's time. */
  item?: string;
  now?: Date;
};

export type PageSection = (props: PageSectionProps) => ReactNode | Promise<ReactNode>;

/** A section's text when it has one, else none (as the page in code leaves out an empty one). */
export const optionalText = (props: Pick<HomeSectionProps, "v" | "w">, field: string) => (props.v(field) ? props.w(field) : undefined);

export function MarketingFrame({ page, lang, children }: { page: MarketingPage; lang: Lang; children: ReactNode }) {
  const frame = PAGE_FRAMES[page];
  const steps = pageTrail(lang, frame.current, undefined);
  return (
    <div className="bg-white">
      {steps ? <JsonLdScript data={breadcrumbLd(siteUrl(), steps, lang === "en" ? undefined : lang)} /> : null}
      <SiteHeader current={frame.current} lang={lang} night={Boolean(frame.night)} />
      <main>{children}</main>
      <SiteFooter full lang={lang} />
    </div>
  );
}

/** A page's title band, as `MarketingPage` draws it: its texts are Admin › Website content's until the site editor changes them. */
export function PageTitleBand(props: Pick<HomeSectionProps, "v" | "w"> & { aside?: ReactNode; links?: ReactNode }) {
  const { w, aside, links } = props;
  const eyebrow = optionalText(props, "eyebrow");
  return (
    <section className="bg-ivory">
      <div className="mx-auto flex max-w-[1160px] flex-wrap items-center gap-10 px-4 py-14 sm:px-6 sm:py-20">
        <div className="flex min-w-0 flex-[1_1_480px] flex-col gap-5">
          {eyebrow ? <span className="flex h-[30px] items-center self-start rounded-full border border-line bg-white px-3.5 text-[13px] font-bold">{eyebrow}</span> : null}
          <h1 className="m-0 max-w-[780px] text-[36px] leading-[1.06] font-extrabold tracking-[-1.2px] text-balance sm:text-[50px] sm:tracking-[-1.6px]">{w("title")}</h1>
          <p className="m-0 max-w-[640px] text-lg leading-relaxed text-ink-4 sm:text-[19px]">{w("intro")}</p>
          {links ? <div className="flex flex-wrap gap-x-8 gap-y-3">{links}</div> : null}
        </div>
        {aside ? <div className="flex min-w-0 flex-[1_1_300px] justify-center">{aside}</div> : null}
      </div>
    </section>
  );
}

/** A title band's built-in texts: the page's in Admin › Website content (in the page's language). */
export const titleWords = (text: Record<string, string>) => ({ eyebrow: text.eyebrow ?? "", title: text.title ?? "", intro: text.intro ?? "" });
