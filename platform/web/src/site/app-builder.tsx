import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { Icon } from "@/components/icon";
import type { IconName } from "@/components/icon-names";
import { JsonLdScript } from "@/components/json-ld";
import { CheckList, MarketingPage, MoreLink, Section, SectionTitle } from "@/components/marketing";
import { currencyNote } from "@/components/plan-cards";
import { formatMessage, messagesFor, type Lang } from "@/i18n";
import { localePath } from "@/i18n/paths";
import { periodPrices } from "@/lib/billing/period-prices";
import { COMPETITORS } from "@/lib/compare";
import { solutionsFor } from "@/lib/marketing-lang";
import { lifetimeNoteOf, type PlanInfo } from "@/lib/plans";
import { faqLd } from "@/lib/seo";
import { seoPageMetadata } from "@/lib/seo-bot/overrides";
import { APP_BUILDER, LIFETIME, type QA } from "./app-builder-text";
import { pricingData } from "./pricing-sections";

/**
 * 288 /app-builder and /lifetime-app-builder, in every language: the pages
 * for people who search for an app builder ("app builder", "no-code app
 * builder", "lifetime app builder"). The first is the same for everyone;
 * the second shows each plan sold for life at its price in the visitor's
 * currency (as the pricing page does), so it is made per request.
 */

export const APP_BUILDER_PATH = "/app-builder";
export const LIFETIME_PATH = "/lifetime-app-builder";

export async function appBuilderMetadata(lang: Lang): Promise<Metadata> {
  const w = APP_BUILDER[lang];
  return seoPageMetadata(lang, { title: w.metaTitle, description: w.metaDescription, path: APP_BUILDER_PATH });
}

export async function lifetimeMetadata(lang: Lang): Promise<Metadata> {
  const w = LIFETIME[lang];
  return seoPageMetadata(lang, { title: w.metaTitle, description: w.metaDescription, path: LIFETIME_PATH });
}

const ld = (lang: Lang) => (lang === "en" ? undefined : lang);

/** The two ways on: a filled button and an outlined one. */
function Buttons({ main, second }: { main: { href: string; label: string; icon: IconName }; second?: { href: string; label: string } }) {
  return (
    <div className="flex flex-wrap gap-3">
      <Link href={main.href} className="flex h-[52px] items-center gap-2 rounded-xl bg-midnight px-6 font-bold text-white no-underline transition-colors hover:bg-ink-3 hover:text-white">
        <Icon name={main.icon} size={20} />
        {main.label}
      </Link>
      {second ? (
        <Link href={second.href} className="flex h-[52px] items-center gap-2 rounded-xl border border-midnight px-6 font-bold text-midnight no-underline transition-colors hover:bg-midnight hover:text-white">
          {second.label}
          <Icon name="arrow_forward" size={18} className="rtl:-scale-x-100" />
        </Link>
      ) : null}
    </div>
  );
}

/** A card with an icon, a title and a line. */
function Card({ icon, title, text, children }: { icon: IconName; title: string; text: string; children?: ReactNode }) {
  return (
    <div className="flex flex-col gap-3 rounded-[24px] border border-line bg-white p-6 transition-colors hover:border-midnight/40">
      <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-midnight text-white">
        <Icon name={icon} size={22} />
      </span>
      <h3 className="m-0 text-[20px] font-extrabold tracking-[-0.3px]">{title}</h3>
      <p className="m-0 text-[16px] leading-relaxed text-ink-4">{text}</p>
      {children}
    </div>
  );
}

/** The questions, open one at a time, with their structured data for search results. */
function Faq({ lang, title, items }: { lang: Lang; title: string; items: QA[] }) {
  return (
    <Section narrow>
      <JsonLdScript data={faqLd(items.map((f) => ({ question: f.q, answer: f.a })), ld(lang))} />
      <SectionTitle title={title} />
      <div className="flex flex-col gap-3" data-builder-faq="">
        {items.map((f) => (
          <details key={f.q} className="group rounded-2xl border border-line bg-white px-5 py-4 open:border-midnight/40">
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

const SOURCE_ICONS: IconName[] = ["web", "storefront", "edit_note"];
const STEP_ICONS: IconName[] = ["person_add", "palette", "rocket_launch"];

/** /app-builder: what the app builder makes, from what, how, and the way to the lifetime page and the comparisons. */
export function AppBuilderPage({ lang }: { lang: Lang }) {
  const w = APP_BUILDER[lang];
  const lp = (path: string) => localePath(lang, path);
  const kinds = solutionsFor(lang);
  return (
    <MarketingPage current="features" trail={[{ name: w.eyebrow, path: APP_BUILDER_PATH }]} eyebrow={w.eyebrow} title={w.title} intro={w.intro} lang={lang}>
      <Section label={w.start}>
        <Buttons main={{ href: lp("/sign-up"), label: w.start, icon: "rocket_launch" }} second={{ href: lp("/demo"), label: w.demo }} />
      </Section>
      <Section tinted>
        <SectionTitle title={w.sourcesTitle} text={w.sourcesText} />
        <div className="grid gap-4 [grid-template-columns:repeat(auto-fit,minmax(min(280px,100%),1fr))]" data-builder-sources="">
          {w.sources.map((s, i) => (
            <Card key={s.title} icon={SOURCE_ICONS[i] ?? "web"} title={s.title} text={s.text} />
          ))}
        </div>
        <MoreLink href={lp("/integrations")}>{w.sourcesMore}</MoreLink>
      </Section>
      <Section>
        <SectionTitle title={w.kindsTitle} text={w.kindsText} />
        <ul className="m-0 grid list-none gap-3 p-0 [grid-template-columns:repeat(auto-fit,minmax(min(240px,100%),1fr))]" data-builder-kinds="">
          {kinds.map((k) => (
            <li key={k.id}>
              <Link href={lp(`/solutions/${k.id}`)} className="flex h-full items-start gap-3 rounded-2xl border border-line bg-white p-4 text-midnight no-underline transition-colors hover:border-midnight">
                <span className="flex h-10 w-10 flex-none items-center justify-center rounded-xl bg-ivory text-midnight">
                  <Icon name={k.icon} size={20} />
                </span>
                <span className="flex flex-col gap-1">
                  <span className="text-[16px] font-extrabold">{k.appsTitle}</span>
                  <span className="text-[14px] leading-snug text-ink-4">{k.summary}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <MoreLink href={lp("/solutions")}>{w.kindsMore}</MoreLink>
      </Section>
      <Section tinted>
        <div className="grid items-start gap-10 [grid-template-columns:repeat(auto-fit,minmax(min(340px,100%),1fr))]">
          <div className="flex flex-col gap-6">
            <SectionTitle title={w.featuresTitle} text={w.featuresText} />
            <MoreLink href={lp("/features")}>{w.featuresMore}</MoreLink>
          </div>
          <div className="rounded-[24px] border border-line bg-white p-6 sm:p-8" data-builder-features="">
            <CheckList items={w.features} />
          </div>
        </div>
      </Section>
      <Section>
        <SectionTitle title={w.stepsTitle} />
        <ol className="m-0 grid list-none gap-4 p-0 [grid-template-columns:repeat(auto-fit,minmax(min(260px,100%),1fr))]" data-builder-steps="">
          {w.steps.map((s, i) => (
            <li key={s.title} className="flex flex-col gap-3 rounded-[24px] border border-line bg-white p-6">
              <span className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-ivory text-midnight">
                  <Icon name={STEP_ICONS[i] ?? "check"} size={22} />
                </span>
                <span className="text-[13px] font-bold tracking-[1px] text-muted" dir="ltr">
                  0{i + 1}
                </span>
              </span>
              <h3 className="m-0 text-[20px] font-extrabold tracking-[-0.3px]">{s.title}</h3>
              <p className="m-0 text-[16px] leading-relaxed text-ink-4">{s.text}</p>
            </li>
          ))}
        </ol>
        <MoreLink href={lp("/how-it-works")}>{w.stepsMore}</MoreLink>
      </Section>
      <Section tinted>
        <div className="grid gap-4 [grid-template-columns:repeat(auto-fit,minmax(min(340px,100%),1fr))]">
          <div className="flex flex-col gap-4 rounded-[28px] border border-line bg-white p-6 sm:p-8" data-builder-studio="">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-midnight text-white">
              <Icon name="dashboard_customize" size={24} />
            </span>
            <h2 className="m-0 text-[26px] leading-tight font-extrabold tracking-[-0.5px]">{w.studioTitle}</h2>
            <p className="m-0 text-[17px] leading-relaxed text-ink-4">{w.studioText}</p>
            <MoreLink href={lp("/yallapp-studio")}>{w.studioMore}</MoreLink>
          </div>
          <div className="on-dark flex flex-col gap-4 rounded-[28px] bg-night-2 p-6 text-white sm:p-8" data-builder-lifetime="">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-ember text-white">
              <Icon name="diamond" size={24} filled />
            </span>
            <h2 className="m-0 text-[26px] leading-tight font-extrabold tracking-[-0.5px]">{w.lifetimeTitle}</h2>
            <p className="m-0 text-[17px] leading-relaxed text-night-text">{w.lifetimeText}</p>
            <Link href={lp(LIFETIME_PATH)} className="flex items-center gap-1.5 self-start text-base font-bold text-white no-underline hover:underline">
              {w.lifetimeMore}
              <Icon name="arrow_forward" size={20} className="rtl:-scale-x-100" />
            </Link>
          </div>
        </div>
      </Section>
      <Section>
        <SectionTitle title={w.compareTitle} text={w.compareText} />
        <ul className="m-0 flex list-none flex-wrap gap-2 p-0" data-builder-compare="">
          {COMPETITORS.map((c) => (
            <li key={c.id}>
              <Link href={lp(`/compare/${c.id}`)} className="flex h-10 items-center gap-1.5 rounded-full border border-line bg-white px-4 text-sm font-bold text-midnight no-underline transition-colors hover:border-midnight">
                {formatMessage(lang, w.compareOne, { name: c.name })}
                <Icon name="arrow_forward" size={16} className="rtl:-scale-x-100" />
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
}

function forLife(plans: PlanInfo[], view: Parameters<typeof periodPrices>[1]): LifetimePlan[] {
  return plans.flatMap((plan) => {
    const life = periodPrices(plan, view).find((p) => p.key === "lifetime");
    return life ? [{ id: plan.id, name: plan.name, tagline: plan.tagline, price: life.price }] : [];
  });
}

/** /lifetime-app-builder: each plan sold for life at its price, what lifetime covers, and the questions. */
export async function LifetimePage({ lang }: { lang: Lang }) {
  const w = LIFETIME[lang];
  const lp = (path: string) => localePath(lang, path);
  const { plans, studioPlans, view, extras, names } = await pricingData(lang, "lifetime");
  // Studio first: the owner's rule for every page with prices.
  const groups = [
    { product: "studio", name: names.studio, plans: forLife(studioPlans, view) },
    { product: "regular", name: names.regular, plans: forLife(plans, view) },
  ].filter((g) => g.plans.length > 0);
  const covers = lifetimeNoteOf(extras?.value, lang) ?? null;
  const pricing = `${lp("/pricing")}?period=lifetime#plans`;
  return (
    <MarketingPage current="pricing" trail={[{ name: w.eyebrow, path: LIFETIME_PATH }]} eyebrow={w.eyebrow} title={w.title} intro={w.intro} lang={lang}>
      <Section id="prices">
        <SectionTitle title={w.pricesTitle} text={groups.length ? w.pricesText : undefined} />
        {groups.length ? (
          <div className="flex flex-col gap-8" data-lifetime-prices="">
            {groups.map((g) => (
              <div key={g.product} className="flex flex-col gap-4" data-lifetime-product={g.product}>
                <h3 className="m-0 text-xs font-bold tracking-[0.8px] text-muted uppercase">{g.name}</h3>
                <ul className="m-0 grid list-none gap-4 p-0 [grid-template-columns:repeat(auto-fit,minmax(min(260px,100%),1fr))]">
                  {g.plans.map((p) => (
                    <li key={p.id} className={`flex flex-col gap-4 rounded-[24px] p-6 ${g.product === "studio" ? "on-dark bg-night-2 text-white" : "border border-line bg-white"}`} data-lifetime-plan={p.id}>
                      <div className="flex flex-col gap-1">
                        <span className="text-[20px] font-extrabold">{p.name}</span>
                        {p.tagline ? <span className={`text-[15px] ${g.product === "studio" ? "text-night-text" : "text-ink-4"}`}>{p.tagline}</span> : null}
                      </div>
                      <div className="flex items-baseline gap-2">
                        <b className="text-[32px] leading-none font-extrabold tracking-[-0.8px]" dir="ltr">
                          {p.price}
                        </b>
                        <span className={`text-[14px] font-semibold ${g.product === "studio" ? "text-night-text" : "text-ink-4"}`}>{w.payOnce}</span>
                      </div>
                      <Link
                        href={pricing}
                        className={`mt-auto flex h-12 items-center justify-center gap-2 rounded-xl px-5 font-bold no-underline transition-colors ${g.product === "studio" ? "bg-ember text-white hover:bg-ember/90 hover:text-white" : "bg-midnight text-white hover:bg-ink-3 hover:text-white"}`}
                      >
                        <Icon name="diamond" size={18} filled />
                        {formatMessage(lang, w.choose, { plan: p.name })}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
            <p className="m-0 text-[14px] text-muted">{currencyNote(view, lang)}</p>
          </div>
        ) : (
          <div className="flex flex-col items-start gap-4 rounded-[24px] border border-line bg-ivory p-6" data-lifetime-none="">
            <h3 className="m-0 text-[20px] font-extrabold">{w.noneTitle}</h3>
            <p className="m-0 text-[16px] text-ink-4">{w.noneText}</p>
            <MoreLink href={lp("/pricing")}>{w.seePricing}</MoreLink>
          </div>
        )}
      </Section>
      <Section tinted>
        <div className="grid items-start gap-6 [grid-template-columns:repeat(auto-fit,minmax(min(340px,100%),1fr))]">
          <div className="flex flex-col gap-4 rounded-[24px] border border-line bg-white p-6 sm:p-8" data-lifetime-why="">
            <h2 className="m-0 text-[26px] font-extrabold tracking-[-0.5px]">{w.whyTitle}</h2>
            <CheckList items={w.why} />
          </div>
          <div className="flex flex-col gap-4 rounded-[24px] border border-line bg-white p-6 sm:p-8" data-lifetime-covers="">
            <h2 className="m-0 text-[26px] font-extrabold tracking-[-0.5px]">{w.coversTitle}</h2>
            <p className="m-0 text-[17px] leading-relaxed text-ink-4">{covers ?? coversDefault(lang)}</p>
          </div>
        </div>
      </Section>
      <Section>
        <div className="flex flex-col gap-4 rounded-[28px] border border-line bg-ivory p-6 sm:p-8" data-lifetime-builder="">
          <h2 className="m-0 text-[26px] font-extrabold tracking-[-0.5px]">{w.builderTitle}</h2>
          <p className="m-0 max-w-[680px] text-[17px] leading-relaxed text-ink-4">{w.builderText}</p>
          <MoreLink href={lp(APP_BUILDER_PATH)}>{w.builderMore}</MoreLink>
        </div>
      </Section>
      <Faq lang={lang} title={w.faqTitle} items={[{ q: w.faqCovers, a: covers ?? coversDefault(lang) }, ...w.faq]} />
    </MarketingPage>
  );
}

/** What lifetime covers, as the pricing page says it when the team has written no note of its own. */
function coversDefault(lang: Lang): string {
  return messagesFor(lang).plans.lifetimeNote;
}
