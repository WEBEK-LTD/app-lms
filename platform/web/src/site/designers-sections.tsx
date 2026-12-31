import type { ReactNode } from "react";
import { cache } from "react";
import Link from "next/link";
import { brandCaps } from "@/components/brand-caps";
import { DashboardI18n } from "@/components/dashboard-i18n";
import { Icon } from "@/components/icon";
import { DesignerAvatar, RatingLine, TemplateCardView } from "@/components/studio-market/parts";
import { MarketPhones } from "@/components/studio-market/phone";
import { safePhotoUrl } from "@/lib/studio-market/photo-url";
import { RatingList, type RatingWords } from "@/components/studio-market/ratings";
import { formatDate, formatMessage, type Lang } from "@/i18n";
import { localePath } from "@/i18n/paths";
import { countryName } from "@/lib/account/country";
import { getStore } from "@/lib/data";
import { kindNameFor } from "@/lib/marketing-lang";
import { filterCards, readMarketQuery, type TemplateCard } from "@/lib/studio-market/catalog";
import { designersBase } from "@/lib/studio-market/designer-page";
import { publicDesigner, publicDesignerSlugs } from "@/lib/studio-market/designer-public";
import { phonesFor } from "@/lib/studio-market/phones";
import { MARKET_PATH, templatePath } from "@/lib/studio-market/public";
import { designersText } from "./designers-text";
import { templatesText } from "./templates-text";
import { marketCatalogFor } from "./templates-words";
import type { PageSection, PageSectionProps } from "./marketing-frame";

/**
 * 106.14 A designer's public page's sections (/designers/<handle>), each on
 * its own: the page in code shows them in their order with their built-in
 * texts (src/site/designers.tsx), and the site editor's widgets are these
 * same sections, their texts changed where the team changed them
 * (lib/site-editor/products.ts); one document draws every designer's page.
 * The designer's profile, templates and ratings stay theirs (Studio Market).
 */

const fmt = (lang: Lang, message: string, values?: Record<string, string | number>) => formatMessage(lang, message, values);

export function ratingWords(lang: Lang): RatingWords {
  const x = designersText(lang);
  return {
    someone: marketCatalogFor(lang).marketPage.someone,
    replyFrom: (name) => fmt(lang, x.replyFrom, { name }),
    onTemplate: (title) => fmt(lang, x.onTemplate, { title }),
    date: (date) => formatDate(lang, date),
    edited: x.edited,
  };
}

/** A designer's page as visitors see it, read once per render. */
export const designerPage = cache(async (lang: Lang, slug: string) => publicDesigner(await getStore(), slug, lang, new Date()));

/**
 * The designer the sections show: the page's own (`/designers/<handle>`), or in the site editor's
 * canvas, which has no address of a designer, the first designer whose page is open.
 */
const sampleDesigner = cache(async () => (await publicDesignerSlugs(await getStore(), new Date()).catch(() => []))[0]?.slug ?? null);

async function shownDesigner(lang: Lang, params: PageSectionProps["params"]) {
  const slug = params?.slug ?? (await sampleDesigner());
  return slug ? designerPage(lang, slug) : null;
}

/** In the editor's canvas, with no designer to show yet, a note where the section's data would be. */
function noDesigner(editing: boolean | undefined) {
  return editing ? <p className="mk-muted mk-in m-0 py-10 text-[15px]">No designer has a published template yet; their page shows here once one does.</p> : null;
}

/** 299.11 A list of the market's cards, on its own pages too: two side by side on a phone (market.css `.mk-cards-two`). */
export const CARDS_LIST = "mk-cards-two grid grid-cols-2 gap-x-3.5 gap-y-8 sm:gap-6 lg:grid-cols-4";

/** 299.11 The templates the page itself shows, in the market's order: a dozen, the others one link away on the market, where they are a list. */
export function firstTemplates(cards: readonly TemplateCard[]): TemplateCard[] {
  return filterCards(cards, readMarketQuery({})).slice(0, 12);
}

/** Studio Market's look around the sections: its words, what the phones of the designer's templates show (295.9) and its two looks with the website's light and dark. */
export async function MarketWrap({ lang, now, params, children }: { lang: Lang; now: Date; params?: PageSectionProps["params"]; children: ReactNode }) {
  const page = await shownDesigner(lang, params);
  const phones = await phonesFor([{ views: firstTemplates(page?.cards ?? []).map((c) => c.cover) }], now);
  return (
    <DashboardI18n lang={lang} messages={marketCatalogFor(lang)} knownEnglish={{}}>
      <MarketPhones phones={phones}>{children}</MarketPhones>
    </DashboardI18n>
  );
}

/** Their photo, name and line, their country and links if they chose to show them, and their numbers. */
export async function DesignerHero({ lang, w, v, params, editing }: PageSectionProps) {
  const page = await shownDesigner(lang, params);
  if (!page) return noDesigner(editing);
  const x = designersText(lang);
  const lp = (path: string) => localePath(lang, path);
  const { designer, chip, overall } = page;
  const number = (n: number) => n.toLocaleString(lang === "tr" ? "tr" : "en");

  const stat = (value: React.ReactNode, label: ReactNode, key: string) => (
    <div key={key} className="flex min-w-0 flex-col gap-1">
      <span className="mk-kpi text-[30px] md:text-[36px]">{value}</span>
      <span className="mk-small">{label}</span>
    </div>
  );

  return (
    <section className="mk-wall mk-sec relative overflow-hidden pt-6 pb-10 md:pt-10 md:pb-14" aria-labelledby="h-designer">
      <div className="mk-atmos" aria-hidden="true">
        <span className="mk-stars" />
        <span className="mk-g2 -end-[260px] -top-[260px]" />
        <span className="mk-g1 -start-[300px] top-[220px]" />
        <span className="mk-floor" />
      </div>
      <div className="mk-in relative z-[3] flex flex-col gap-8">
        <nav aria-label={v("back")} className="text-sm">
          <Link href={lp(MARKET_PATH)} className="inline-flex items-center gap-1.5 font-semibold text-[var(--mk-ink)] no-underline opacity-80 hover:text-[var(--mk-ink)] hover:opacity-100">
            <Icon name="arrow_back" size={18} />
            {w("back")}
          </Link>
        </nav>
        <div className="grid items-start gap-8 md:grid-cols-[auto_minmax(0,1fr)] md:gap-10">
          <div className="flex justify-center md:block">
            {safePhotoUrl(page.photoUrl) ? (
              // eslint-disable-next-line @next/next/no-img-element -- The designer's approved photo, served by the platform's own asset route.
              <img src={safePhotoUrl(page.photoUrl)!} alt={designer.name} width={168} height={168} className="h-[132px] w-[132px] rounded-full object-cover shadow-[0_0_0_8px_rgba(255,255,255,0.35),0_20px_40px_-14px_rgba(14,13,36,0.6)] md:h-[168px] md:w-[168px]" data-designer-photo="" />
            ) : (
              <span className="flex h-[132px] w-[132px] items-center justify-center rounded-full text-[48px] font-extrabold tracking-[-0.04em] shadow-[0_0_0_8px_rgba(255,255,255,0.35),0_20px_40px_-14px_rgba(14,13,36,0.6)] md:h-[168px] md:w-[168px] md:text-[60px]" style={{ background: chip.bg, color: chip.fg }} aria-hidden="true">
                {chip.initials}
              </span>
            )}
          </div>
          <div className="flex min-w-0 flex-col gap-4">
            <span className="mk-eyebrow">{brandCaps(lang, w("eyebrow"))}</span>
            <h1 id="h-designer" dir="auto" className="mk-display mk-gradtext m-0 text-[40px] break-words md:text-[64px]">
              {designer.name}
            </h1>
            <p className="mk-muted m-0 flex flex-wrap items-center gap-x-3 gap-y-1 text-[15px]">
              {page.country ? (
                <span className="inline-flex items-center gap-1.5" data-designer-country={page.country}>
                  <Icon name="location_on" size={18} />
                  {fmt(lang, x.from, { country: countryName(page.country, lang) })}
                </span>
              ) : null}
              <span>{fmt(lang, x.since, { year: String(designer.createdAt.getUTCFullYear()) })}</span>
            </p>
            {page.bio ? (
              <p dir="auto" className="mk-lead m-0 max-w-[640px] md:text-[18px]" data-designer-bio="">
                {page.bio}
              </p>
            ) : null}
            {page.links.length ? (
              <ul aria-label={x.links} className="m-0 flex list-none flex-wrap gap-2 p-0" data-designer-links="">
                {page.links.map((link) => (
                  <li key={link.url}>
                    <a href={link.url} target="_blank" rel="noopener noreferrer nofollow ugc" aria-label={fmt(lang, x.externalLink, { label: link.label })} className="mk-chip text-[var(--mk-ink)] no-underline hover:text-[var(--mk-ink)]">
                      <Icon name="link" size={18} />
                      <span dir="ltr">{link.label}</span>
                      <Icon name="open_in_new" size={15} className="opacity-60" />
                    </a>
                  </li>
                ))}
              </ul>
            ) : null}
            <div className="mk-panel mt-2 grid grid-cols-2 gap-5 rounded-[22px] px-5 py-4 sm:grid-cols-4 md:px-7 md:py-5" data-designer-stats="">
              {stat(overall.average === null ? "—" : overall.average.toLocaleString(lang === "tr" ? "tr" : "en", { minimumFractionDigits: 1, maximumFractionDigits: 1 }), w("overall"), "overall")}
              {stat(number(overall.count), w("ratings"), "count")}
              {stat(number(page.buyers), fmt(lang, x.buyers, { count: page.buyers }), "buyers")}
              {stat(number(page.cards.length), w("templates"), "templates")}
            </div>
            {overall.average !== null ? <RatingLine rating={overall} size={20} className="text-[15px]" /> : null}
          </div>
        </div>
      </div>
    </section>
  );
}

/** The templates they published, as Studio Market's cards; past a dozen, the link to them all. */
export async function DesignerTemplates({ lang, v, params, editing }: PageSectionProps) {
  const page = await shownDesigner(lang, params);
  if (!page) return noDesigner(editing);
  const lp = (path: string) => localePath(lang, path);
  const { designer } = page;
  const cards = firstTemplates(page.cards).map((card) => ({ ...card, kinds: card.kinds.map((kind) => ({ ...kind, name: kindNameFor(lang, kind.name) })) }));
  return (
    <section aria-labelledby="h-templates" className="mk-sec pt-14 md:pt-20">
      <div className="mk-in flex flex-col gap-6">
        <h2 id="h-templates" dir="auto" className="mk-h2">
          {fmt(lang, v("title"), { name: designer.name })}
        </h2>
        <div className={CARDS_LIST} data-designer-templates="">
          {cards.map((card) => (
            <TemplateCardView key={card.id} card={card} base={lp(MARKET_PATH)} designerBase={designersBase(lang)} />
          ))}
        </div>
        {cards.length < page.cards.length ? (
          <Link href={`${lp(MARKET_PATH)}?designer=${designer.slug}`} rel="nofollow" className="mk-btn mk-btn-ink mt-2 self-center" data-see-all="">
            {fmt(lang, templatesText(lang).seeDesigner, { count: page.cards.length })}
            <Icon name="arrow_forward" size={20} />
          </Link>
        ) : null}
      </div>
    </section>
  );
}

/** The buyers' ratings with the designer's answer under each. */
export async function DesignerRatings({ lang, w, v, params, editing }: PageSectionProps) {
  const page = await shownDesigner(lang, params);
  if (!page) return noDesigner(editing);
  const lp = (path: string) => localePath(lang, path);
  const { designer, chip, overall } = page;
  const avatar = { ...chip, photoUrl: page.photoUrl };
  return (
    <section aria-labelledby="h-ratings" className="mk-sec pt-14 md:pt-20">
      <div className="mk-in grid gap-8 lg:grid-cols-[320px_minmax(0,1fr)] lg:gap-14">
        <div className="flex flex-col gap-3">
          <h2 id="h-ratings" className="mk-h2 text-[28px] md:text-[38px]">
            {w("title")}
          </h2>
          <p className="mk-muted m-0 text-[15px] leading-relaxed">{w("hint")}</p>
          <div className="flex items-center gap-3">
            <DesignerAvatar designer={avatar} size="md" />
            <RatingLine rating={overall} />
          </div>
        </div>
        <RatingList ratings={page.ratings} words={ratingWords(lang)} designerName={designer.name} templateHref={(s) => lp(templatePath(s))} empty={v("empty")} />
      </div>
    </section>
  );
}

/* ===== The editor's widgets ===== */

/** 281 The page's sections by the editor's widget (lib/site-editor/products.ts). */
export const DESIGNERS_SECTION_COMPONENTS: Record<string, PageSection> = {
  designerHero: DesignerHero,
  designerTemplates: DesignerTemplates,
  designerRatings: DesignerRatings,
};

/** The page's built-in texts in a language, by widget and field: its own words. */
export async function designersWords(lang: Lang): Promise<Record<string, Record<string, string>>> {
  const x = designersText(lang);
  return {
    designerHero: { back: x.back, eyebrow: x.eyebrow, overall: x.overall, ratings: x.ratingsLabel, templates: x.templatesLabel },
    designerTemplates: { title: x.templatesTitle },
    designerRatings: { title: x.ratingsTitle, hint: x.ratingsHint, empty: x.noRatings },
  };
}
