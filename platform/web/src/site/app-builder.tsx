import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import "./app-builder.css";
import { brandCaps } from "@/components/brand-caps";
import { BrandChip, StoreMark, StoreMarks } from "@/components/brand-marks";
import { PhoneFrame } from "@/components/device-frame";
import { Icon } from "@/components/icon";
import type { IconName } from "@/components/icon-names";
import { JsonLdScript } from "@/components/json-ld";
import { MarketingPage, MoreLink, Section, SectionTitle } from "@/components/marketing";
import { CurrencyNote, Price } from "@/components/plan-cards";
import { formatMessage, messagesFor, type Lang } from "@/i18n";
import { localePath } from "@/i18n/paths";
import { periodPrices } from "@/lib/billing/period-prices";
import { WORKS_WITH_BRANDS } from "@/lib/brands";
import { COMPETITORS } from "@/lib/compare";
import { dashboardSrc, screenFor, screenSrc, type AppScreen } from "@/lib/marketing";
import { screenAltFor } from "@/lib/marketing-lang";
import { STORY_LINKS } from "@/lib/site-nav";
import { lifetimeNoteOf, planPriceOf, type PlanInfo } from "@/lib/plans";
import type { Money } from "@/lib/billing/prices";
import { faqLd } from "@/lib/seo";
import { seoPageMetadata } from "@/lib/seo-bot/overrides";
import { APP_STORES } from "@/lib/stores";
import { siteTexts } from "@/lib/studio-only";
import { APP_BUILDER, LIFETIME, type QA } from "./app-builder-text";
import { pricingData } from "./pricing-sections";
import { shownScreen, STORIES } from "./story/stories";
import { STORY_IDS, storyPath } from "./story/types";
import { storyCopyFor } from "@/content/stories";

/**
 * 288 /app-builder and /lifetime-app-builder, in every language: the pages
 * for people who search for an app builder ("app builder", "no-code app
 * builder", "lifetime app builder"). Each opens on a night hero with real
 * app screens (app-builder.css draws it and every motion). The first page
 * is the same for everyone; the second shows each plan sold for life at its
 * price in the visitor's currency (as the pricing page does), so it is
 * made per request. 323 While the regular editor is closed to new customers
 * (lib/studio-only.ts), Yallapp Studio's plans alone.
 */

export const APP_BUILDER_PATH = "/app-builder";
export const LIFETIME_PATH = "/lifetime-app-builder";

export async function appBuilderMetadata(lang: Lang): Promise<Metadata> {
  const { say } = await siteTexts(lang);
  const w = say(APP_BUILDER[lang]);
  return seoPageMetadata(lang, { title: w.metaTitle, description: w.metaDescription, path: APP_BUILDER_PATH });
}

export async function lifetimeMetadata(lang: Lang): Promise<Metadata> {
  const { say } = await siteTexts(lang);
  const w = say(LIFETIME[lang]);
  return seoPageMetadata(lang, { title: w.metaTitle, description: w.metaDescription, path: LIFETIME_PATH });
}

const ld = (lang: Lang) => (lang === "en" ? undefined : lang);

/** A real app screen in the phone frame. */
function Phone({ screen, lang, className = "", sizes = "220px", priority = false }: { screen: AppScreen; lang: Lang; className?: string; sizes?: string; priority?: boolean }) {
  const own = screenFor(screen, lang);
  return (
    <PhoneFrame className={className} data-screen={screen}>
      <Image src={screenSrc(own)} alt={screenAltFor(lang)[own]} fill sizes={sizes} priority={priority} className="object-cover" />
    </PhoneFrame>
  );
}

/** The night hero: the words on one side, the stage on the other. */
function Hero({ eyebrow, title, intro, actions, below, stage }: { eyebrow: ReactNode; title: string; intro: string; actions: ReactNode; below?: ReactNode; stage: ReactNode }) {
  return (
    <section className="ab-night" data-builder-hero="">
      <div className="ab-wrap ab-hero">
        <div className="ab-hero-text flex min-w-0 flex-col gap-6">
          <span className="ab-eyebrow">{eyebrow}</span>
          <h1 className="ab-title">{title}</h1>
          <p className="ab-lead">{intro}</p>
          <div className="flex flex-wrap gap-3">{actions}</div>
          {below ? <div>{below}</div> : null}
        </div>
        <div className="min-w-0">{stage}</div>
      </div>
    </section>
  );
}

/** The questions, open one at a time, with their structured data for search results. */
function Faq({ lang, title, items }: { lang: Lang; title: string; items: QA[] }) {
  return (
    <Section narrow>
      <JsonLdScript data={faqLd(items.map((f) => ({ question: f.q, answer: f.a })), ld(lang))} />
      <div className="ab-rise">
        <SectionTitle title={title} />
      </div>
      <div className="ab-rise flex flex-col gap-3" data-builder-faq="">
        {items.map((f) => (
          <details key={f.q} className="group rounded-2xl border border-line bg-white px-5 py-4 transition-colors open:border-midnight/40">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[17px] font-bold text-midnight [&::-webkit-details-marker]:hidden">
              {f.q}
              <Icon name="expand_more" size={22} className="flex-none transition-transform group-open:rotate-180" />
            </summary>
            <p className="m-0 mt-3 text-[16px] leading-relaxed text-ink-4">{f.a}</p>
          </details>
        ))}
      </div>
    </Section>
  );
}

/** Brands by id, for the source cards' pictures. */
function brands(ids: string[]) {
  return ids.flatMap((id) => WORKS_WITH_BRANDS.filter((b) => b.id === id));
}

const SWATCHES = ["#ff5a1f", "#1f4fb5", "#1f8a5b", "#0e0d24"];
const FEATURE_ICONS: IconName[] = ["palette", "edit_note", "language", "notifications", "payments", "verified", "rocket_launch"];

/** The apps made in Studio, as the site's Studio menu lists them: each story's name in the page's language, its icon and its first screen. */
function studioApps(lang: Lang) {
  const words = storyCopyFor(lang).stories;
  return STORY_LINKS.map((link, i) => {
    const id = STORY_IDS[i]!;
    return { id, href: storyPath(id), title: words[id].navName, icon: link.icon ?? "widgets", screen: shownScreen(STORIES[id], lang, STORIES[id].hero.screens[0]) };
  });
}

/** /app-builder: what the app builder makes, from what, how, and the way to the lifetime page and the comparisons. */
export async function AppBuilderPage({ lang }: { lang: Lang }) {
  const { say } = await siteTexts(lang);
  const w = say(APP_BUILDER[lang]);
  const lp = (path: string) => localePath(lang, path);
  const kinds = studioApps(lang);
  const thisYear = new Date().getFullYear();
  const sourcePics: ReactNode[] = [
    <div key="wp" className="ab-chips">
      {brands(["wordpress", "woocommerce", "tutor-lms", "learndash"]).map((b) => (
        <BrandChip key={b.id} brand={b} />
      ))}
    </div>,
    <div key="pl" className="ab-chips">
      {brands(["shopify", "wix", "salla", "zid", "ikas", "teachable"]).map((b) => (
        <BrandChip key={b.id} brand={b} />
      ))}
    </div>,
    <div key="none" className="ab-shot">
      <Image src={dashboardSrc("studio-editor", lang)} alt={screenAltFor(lang)["studio-editor"]} fill sizes="360px" className="object-cover object-top" />
    </div>,
  ];
  const hero = (
    <Hero
      eyebrow={
        <>
          <Icon name="widgets" size={16} />
          {w.eyebrow}
        </>
      }
      title={w.title}
      intro={w.intro}
      actions={
        <>
          <Link href={lp("/sign-up")} className="ab-btn">
            <Icon name="rocket_launch" size={20} />
            {w.start}
          </Link>
          <Link href={lp("/demo")} className="ab-btn-line">
            {w.demo}
            <Icon name="arrow_forward" size={18} />
          </Link>
        </>
      }
      below={<StoreMarks stores={[...APP_STORES]} label={w.storesLabel} tone="dark" size={18} />}
      stage={
        <div className="ab-stage" data-builder-stage="">
          <Phone screen="lujain-home" lang={lang} className="ab-ph ab-ph-1" />
          <Phone screen="premium-home" lang={lang} className="ab-ph ab-ph-2" priority />
          <Phone screen="sofra-home" lang={lang} className="ab-ph ab-ph-3" />
          <div className="ab-note ab-note-a" aria-hidden="true">
            <span className="ab-note-icon">
              <StoreMark store="google_play" size={18} />
            </span>
            <span>
              {w.stageLive}
              <small>{w.stageLiveSub}</small>
            </span>
            <span className="ab-check">
              <Icon name="check" size={14} />
            </span>
          </div>
          <div className="ab-note ab-note-b" aria-hidden="true">
            <span>
              {w.stageBrand}
              <small>{w.stageBrandSub}</small>
            </span>
            <span className="ab-swatches">
              {SWATCHES.map((c) => (
                <i key={c} style={{ background: c } as CSSProperties} />
              ))}
            </span>
          </div>
        </div>
      }
    />
  );
  return (
    <MarketingPage hero={hero} title={w.title} intro={w.intro} trail={[{ name: w.eyebrow, path: APP_BUILDER_PATH }]} lang={lang}>
      <section className="overflow-hidden py-16 sm:py-24" aria-labelledby="builder-kinds">
        <div className="mx-auto flex max-w-[1160px] flex-col gap-4 px-4 sm:px-6">
          <div className="ab-rise flex flex-wrap items-end justify-between gap-4">
            <div className="flex max-w-[680px] flex-col gap-2.5">
              <h2 id="builder-kinds" className="m-0 text-[28px] leading-[1.12] font-extrabold tracking-[-0.6px] text-balance sm:text-[38px] sm:tracking-[-1px]">
                {w.kindsTitle}
              </h2>
              <p className="m-0 text-[17px] leading-relaxed text-ink-4 sm:text-lg">{w.kindsText}</p>
            </div>
            <MoreLink href={lp("/yallapp-studio")}>{w.kindsMore}</MoreLink>
          </div>
        </div>
        <div className="marquee ab-apps mt-10" style={{ "--marquee-duration": `${kinds.length * 5}s` } as CSSProperties} data-builder-kinds="">
          <div className="marquee-track">
            {[false, true].map((copy) => (
              <ul key={String(copy)} className="marquee-list" aria-hidden={copy ? "true" : undefined} aria-label={copy ? undefined : w.kindsTitle}>
                {kinds.map((k) => (
                  <li key={k.id}>
                    <Link href={lp(k.href)} className="ab-app" tabIndex={copy ? -1 : undefined}>
                      <Phone screen={k.screen} lang={lang} className="w-[150px]" sizes="150px" />
                      <span>
                        <Icon name={k.icon} size={15} />
                        {k.title}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            ))}
          </div>
        </div>
      </section>
      <Section tinted>
        <div className="ab-rise">
          <SectionTitle title={w.sourcesTitle} text={w.sourcesText} />
        </div>
        <div className="grid gap-4 [grid-template-columns:repeat(auto-fit,minmax(min(300px,100%),1fr))]" data-builder-sources="">
          {w.sources.map((s, i) => (
            <div key={s.title} className="ab-card ab-rise">
              <div className="ab-pic">{sourcePics[i]}</div>
              <div className="flex flex-col gap-2 p-6">
                <h3 className="m-0 text-[20px] font-extrabold tracking-[-0.3px]">{s.title}</h3>
                <p className="m-0 text-[16px] leading-relaxed text-ink-4">{s.text}</p>
              </div>
            </div>
          ))}
        </div>
        <MoreLink href={lp("/integrations")}>{w.sourcesMore}</MoreLink>
      </Section>
      <Section>
        <div className="grid items-center gap-12 [grid-template-columns:repeat(auto-fit,minmax(min(380px,100%),1fr))]">
          <div className="ab-rise ab-duo">
            <div className="overflow-hidden rounded-[18px] border border-line bg-white shadow-[0_12px_40px_rgba(14,13,36,0.08)]">
              <div className="flex h-9 items-center gap-1.5 border-b border-line px-4" aria-hidden="true">
                <i className="block h-2.5 w-2.5 rounded-full bg-line" />
                <i className="block h-2.5 w-2.5 rounded-full bg-line" />
                <i className="block h-2.5 w-2.5 rounded-full bg-line" />
              </div>
              <div className="relative aspect-[1920/1200]">
                <Image src={dashboardSrc("studio-editor", lang)} alt={screenAltFor(lang)["studio-editor"]} fill sizes="(min-width: 1024px) 560px, 100vw" className="object-cover object-top" />
              </div>
            </div>
            <Phone screen="rawaq-home" lang={lang} className="ab-duo-phone" sizes="190px" />
          </div>
          <div className="flex flex-col gap-6">
            <div className="ab-rise">
              <SectionTitle title={w.featuresTitle} text={w.featuresText} />
            </div>
            <ul className="ab-rise m-0 list-none p-0" data-builder-features="">
              {w.features.map((f, i) => (
                <li key={f} className="ab-feat">
                  <span className="ab-feat-icon">
                    <Icon name={FEATURE_ICONS[i] ?? "check"} size={20} />
                  </span>
                  <span className="pt-2 text-[16px] font-semibold text-ink-2">{f}</span>
                </li>
              ))}
            </ul>
            <MoreLink href={lp("/features")}>{w.featuresMore}</MoreLink>
          </div>
        </div>
      </Section>
      <Section tinted>
        <div className="ab-rise">
          <SectionTitle title={w.stepsTitle} />
        </div>
        <ol className="ab-steps ab-rise" data-builder-steps="">
          {w.steps.map((s, i) => (
            <li key={s.title} className="flex flex-col items-start gap-4 rounded-[24px] border border-line bg-white p-6 min-[900px]:border-0 min-[900px]:bg-transparent min-[900px]:p-0">
              <span className="ab-num" dir="ltr">
                {i + 1}
              </span>
              <h3 className="m-0 text-[21px] font-extrabold tracking-[-0.3px]">{s.title}</h3>
              <p className="m-0 max-w-[320px] text-[16px] leading-relaxed text-ink-4">{s.text}</p>
            </li>
          ))}
        </ol>
        <MoreLink href={lp("/how-it-works")}>{w.stepsMore}</MoreLink>
      </Section>
      <Section>
        <div className="grid gap-5 [grid-template-columns:repeat(auto-fit,minmax(min(360px,100%),1fr))]">
          <div className="ab-card ab-rise" data-builder-studio="">
            <div className="ab-pic ab-pic-fan h-[240px]">
              <Phone screen="food-delivery-sig-a-home-dark" lang={lang} className="ab-fan-1" sizes="150px" />
              <Phone screen="lamha-home" lang={lang} className="ab-fan-2" sizes="150px" />
              <Phone screen="clothes-sig-b-home" lang={lang} className="ab-fan-3" sizes="150px" />
            </div>
            <div className="flex flex-col gap-3 p-6 sm:p-8">
              <h2 className="m-0 text-[26px] leading-tight font-extrabold tracking-[-0.5px]">{w.studioTitle}</h2>
              <p className="m-0 text-[17px] leading-relaxed text-ink-4">{w.studioText}</p>
              <MoreLink href={lp("/yallapp-studio")}>{w.studioMore}</MoreLink>
            </div>
          </div>
          <div className="ab-night ab-rise flex flex-col justify-between gap-8 rounded-[24px] p-6 sm:p-8" data-builder-lifetime="">
            <div className="relative flex flex-col gap-4">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-ember text-white">
                <Icon name="diamond" size={24} filled />
              </span>
              <h2 className="m-0 text-[30px] leading-tight font-extrabold tracking-[-0.6px]">{w.lifetimeTitle}</h2>
              <p className="m-0 max-w-[460px] text-[17px] leading-relaxed text-night-text">{w.lifetimeText}</p>
            </div>
            <ol className="ab-years relative m-0 list-none p-0" aria-hidden="true">
              {[0, 1, 2].map((n) => (
                <li key={n} className={n === 0 ? "is-paid" : undefined}>
                  <b dir="ltr">{thisYear + n}</b>
                  <span>{n === 0 ? LIFETIME[lang].stagePaid : LIFETIME[lang].stageNone}</span>
                </li>
              ))}
            </ol>
            <Link href={lp(LIFETIME_PATH)} className="ab-btn relative self-start">
              {w.lifetimeMore}
              <Icon name="arrow_forward" size={18} />
            </Link>
          </div>
        </div>
      </Section>
      <Section tinted>
        <div className="ab-rise">
          <SectionTitle title={w.compareTitle} text={w.compareText} />
        </div>
        <ul className="ab-rise m-0 flex list-none flex-wrap gap-2 p-0" data-builder-compare="">
          {COMPETITORS.map((c) => (
            <li key={c.id}>
              <Link href={lp(`/compare/${c.id}`)} className="flex h-11 items-center gap-1.5 rounded-full border border-line bg-white px-4 text-sm font-bold text-midnight no-underline transition-colors hover:border-midnight">
                <Icon name="compare_arrows" size={16} />
                {formatMessage(lang, w.compareOne, { name: c.name })}
              </Link>
            </li>
          ))}
        </ul>
        <MoreLink href={lp("/compare")}>{w.compareAll}</MoreLink>
      </Section>
      <Faq lang={lang} title={w.faqTitle} items={w.faq} />
    </MarketingPage>
  );
}

/** One plan sold for life, with its one-time price. */
interface LifetimePlan {
  id: string;
  name: string;
  tagline: string;
  price: string;
  /** 291.2 The amount, with the team's pounds for it, for the visitor's currency. */
  money: Money;
  egp: number | null;
}

function forLife(plans: PlanInfo[], view: Parameters<typeof periodPrices>[1]): LifetimePlan[] {
  return plans.flatMap((plan) => {
    const life = periodPrices(plan, view).find((p) => p.key === "lifetime");
    return life ? [{ id: plan.id, name: plan.name, tagline: plan.tagline, price: life.price, money: life.shown, egp: planPriceOf(plan, "lifetime")?.egpCents ?? null }] : [];
  });
}

const WHY_ICONS: IconName[] = ["payments", "smartphone", "verified", "dashboard_customize"];

/** /lifetime-app-builder: each plan sold for life at its price, what lifetime covers, and the questions. */
export async function LifetimePage({ lang }: { lang: Lang }) {
  const { say } = await siteTexts(lang);
  const w = say(LIFETIME[lang]);
  const lp = (path: string) => localePath(lang, path);
  const { plans, studioPlans, view, extras, names } = await pricingData(lang, "lifetime");
  // Studio first: the owner's rule for every page with prices.
  const groups = [
    { product: "studio", name: names.studio, plans: forLife(studioPlans, view) },
    { product: "regular", name: names.regular, plans: forLife(plans, view) },
  ].filter((g) => g.plans.length > 0);
  const covers = lifetimeNoteOf(extras?.value, lang) ?? messagesFor(lang).plans.lifetimeNote;
  const pricing = `${lp("/pricing")}?period=lifetime#plans`;
  const year = new Date().getFullYear();
  const hero = (
    <Hero
      eyebrow={
        <>
          <Icon name="diamond" size={16} filled />
          {w.eyebrow}
        </>
      }
      title={w.title}
      intro={w.intro}
      actions={
        <>
          <a href="#prices" className="ab-btn">
            <Icon name="diamond" size={20} filled />
            {w.pricesTitle}
          </a>
          <Link href={lp(APP_BUILDER_PATH)} className="ab-btn-line">
            {w.builderMore}
            <Icon name="arrow_forward" size={18} />
          </Link>
        </>
      }
      stage={
        <div className="relative py-6" data-lifetime-stage="">
          <Phone screen="clothes-sig-c-home" lang={lang} className="ab-plan-phone" priority />
          <div className="ab-plan" aria-hidden="true">
            <div className="ab-plan-head">
              <span className="text-[17px] font-extrabold">{w.stagePlan}</span>
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-ember text-white">
                <Icon name="diamond" size={18} filled />
              </span>
            </div>
            <div>
              {[0, 1, 2, 3, 4].map((n) => (
                <div key={n} className="ab-year">
                  <b dir="ltr">{year + n}</b>
                  {n === 0 ? (
                    <span className="is-paid">
                      <span className="ab-check">
                        <Icon name="check" size={14} />
                      </span>
                      {w.stagePaid}
                    </span>
                  ) : (
                    <span className="is-none">{w.stageNone}</span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      }
    />
  );
  return (
    <MarketingPage hero={hero} title={w.title} intro={w.intro} trail={[{ name: w.eyebrow, path: LIFETIME_PATH }]} lang={lang}>
      <Section id="prices">
        <div className="ab-rise">
          <SectionTitle title={w.pricesTitle} text={groups.length ? w.pricesText : undefined} />
        </div>
        {groups.length ? (
          <div className="flex flex-col gap-10" data-lifetime-prices="">
            {groups.map((g) => (
              <div key={g.product} className="ab-rise flex flex-col gap-4" data-lifetime-product={g.product}>
                <h3 className="m-0 text-xs font-bold tracking-[0.8px] text-muted uppercase">{brandCaps(lang, g.name)}</h3>
                <ul className="m-0 grid list-none gap-4 p-0 [grid-template-columns:repeat(auto-fit,minmax(min(260px,100%),1fr))]">
                  {g.plans.map((p) => (
                    <li key={p.id} className={`flex flex-col gap-5 rounded-[24px] p-6 transition-transform hover:-translate-y-1 ${g.product === "studio" ? "ab-night" : "border border-line bg-white"}`} data-lifetime-plan={p.id}>
                      <div className="relative flex items-start justify-between gap-3">
                        <div className="flex flex-col gap-1">
                          <span className="text-[20px] font-extrabold">{p.name}</span>
                          {p.tagline ? <span className={`text-[15px] ${g.product === "studio" ? "text-night-text" : "text-ink-4"}`}>{p.tagline}</span> : null}
                        </div>
                        <span className={`flex h-9 w-9 flex-none items-center justify-center rounded-xl ${g.product === "studio" ? "bg-ember text-white" : "bg-peach text-ember"}`}>
                          <Icon name="diamond" size={18} filled />
                        </span>
                      </div>
                      <div className="relative flex flex-col gap-1">
                        <b className="text-[36px] leading-none font-extrabold tracking-[-1px]">
                          <Price money={p.money} lang={lang} />
                        </b>
                        <span className={`text-[14px] font-semibold ${g.product === "studio" ? "text-night-text" : "text-ink-4"}`}>{w.payOnce}</span>
                      </div>
                      <Link
                        href={pricing}
                        className={`relative mt-auto flex h-12 items-center justify-center gap-2 rounded-xl px-5 font-bold no-underline transition-colors ${g.product === "studio" ? "bg-ember text-white hover:bg-[#ff6f3c] hover:text-white" : "bg-midnight text-white hover:bg-ink-3 hover:text-white"}`}
                      >
                        {formatMessage(lang, w.choose, { plan: p.name })}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
            <div className="text-muted">
              <CurrencyNote lang={lang} />
            </div>
          </div>
        ) : (
          <div className="ab-rise flex flex-col items-start gap-4 rounded-[24px] border border-line bg-ivory p-6 sm:p-8" data-lifetime-none="">
            <h3 className="m-0 text-[20px] font-extrabold">{w.noneTitle}</h3>
            <p className="m-0 text-[16px] text-ink-4">{w.noneText}</p>
            <MoreLink href={lp("/pricing")}>{w.seePricing}</MoreLink>
          </div>
        )}
      </Section>
      <Section tinted>
        <div className="ab-rise">
          <SectionTitle title={w.whyTitle} />
        </div>
        <ul className="m-0 grid list-none gap-4 p-0 [grid-template-columns:repeat(auto-fit,minmax(min(240px,100%),1fr))]" data-lifetime-why="">
          {w.why.map((item, i) => (
            <li key={item} className="ab-card ab-rise gap-4 p-6">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-midnight text-white">
                <Icon name={WHY_ICONS[i] ?? "check"} size={22} />
              </span>
              <span className="text-[17px] leading-snug font-bold text-ink-2">{item}</span>
            </li>
          ))}
        </ul>
        <div className="ab-rise flex flex-col gap-3 rounded-[24px] border border-line bg-white p-6 sm:p-8" data-lifetime-covers="">
          <h2 className="m-0 text-[24px] font-extrabold tracking-[-0.4px]">{w.coversTitle}</h2>
          <p className="m-0 max-w-[760px] text-[17px] leading-relaxed text-ink-4">{covers}</p>
        </div>
      </Section>
      <Section>
        <div className="ab-rise grid items-center gap-10 overflow-hidden rounded-[28px] border border-line bg-ivory p-6 [grid-template-columns:repeat(auto-fit,minmax(min(320px,100%),1fr))] sm:p-10" data-lifetime-builder="">
          <div className="flex flex-col gap-4">
            <h2 className="m-0 text-[28px] font-extrabold tracking-[-0.6px]">{w.builderTitle}</h2>
            <p className="m-0 max-w-[520px] text-[17px] leading-relaxed text-ink-4">{w.builderText}</p>
            <MoreLink href={lp(APP_BUILDER_PATH)}>{w.builderMore}</MoreLink>
          </div>
          <div className="flex items-end justify-center gap-3" aria-hidden="true">
            <Phone screen="sofra-menu" lang={lang} className="w-[120px] translate-y-4 sm:w-[140px]" sizes="140px" />
            <Phone screen="premium-home" lang={lang} className="w-[140px] sm:w-[164px]" sizes="164px" />
            <Phone screen="leqaa-home" lang={lang} className="w-[120px] translate-y-4 sm:w-[140px]" sizes="140px" />
          </div>
        </div>
      </Section>
      <Faq lang={lang} title={w.faqTitle} items={[{ q: w.faqCovers, a: covers }, ...w.faq]} />
    </MarketingPage>
  );
}
