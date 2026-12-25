import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { Icon } from "@/components/icon";
import { CheckList, FeatureIcon, MarketingPage, Section, SectionTitle } from "@/components/marketing";
import { btn } from "@/components/ui";
import type { Lang } from "@/i18n";
import { localePath } from "@/i18n/paths";
import { countryOptions } from "@/lib/account/country";
import { seoPageMetadata } from "@/lib/seo-bot/overrides";
import { ResellersForm } from "./resellers-form";
import { RESELLERS_WORDS } from "./resellers-text";

/**
 * 92.11 /resellers (/ar/resellers, /tr/resellers): what an agency gets when
 * it resells Yallapp, how it starts, and the form to apply (kept for our team
 * in Admin › Agencies › Applications). Only what is in Yallapp today, and no
 * percentage or price: the team sets each agency's tier.
 */

export async function resellersMetadata(lang: Lang): Promise<Metadata> {
  const w = RESELLERS_WORDS[lang];
  return seoPageMetadata(lang, { title: w.seoTitle, description: w.description, path: "/resellers" });
}

export async function ResellersPage({ lang }: { lang: Lang }) {
  const w = RESELLERS_WORDS[lang];
  const delay = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;

  const glance = (
    <div className="dl-rise flex w-full max-w-[400px] flex-col gap-5 rounded-2xl border border-line bg-white p-6 sm:p-7" style={delay(120)} data-resellers-glance="">
      <p className="m-0 text-lg font-extrabold">{w.glanceTitle}</p>
      <CheckList items={w.glance} />
      <a href="#apply" className={`${btn.main} h-12`}>
        {w.apply}
        <Icon name="arrow_downward" size={20} />
      </a>
      <p className="m-0 text-[13px] leading-relaxed text-muted">{w.glanceNote}</p>
    </div>
  );

  return (
    <MarketingPage lang={lang} eyebrow={w.eyebrow} title={w.title} intro={w.intro} aside={glance} trail={[{ name: w.trailName, path: "/resellers" }]} closingWords={w.closing}>
      <Section>
        <SectionTitle title={w.benefitsTitle} text={w.benefitsText} />
        <ul className="m-0 grid list-none gap-5 p-0 [grid-template-columns:repeat(auto-fit,minmax(min(300px,100%),1fr))]" data-resellers-benefits="">
          {w.benefits.map((b) => (
            <li key={b.title} className="se-motion-rise flex flex-col gap-3 rounded-2xl border border-line bg-white p-6 transition-colors duration-200 hover:border-line-strong sm:p-7">
              <FeatureIcon name={b.icon} />
              <h3 className="m-0 text-xl font-bold">{b.title}</h3>
              <p className="m-0 text-[15px] leading-relaxed text-ink-4">{b.text}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section tinted>
        <SectionTitle title={w.stepsTitle} />
        <ol className="m-0 grid list-none gap-8 p-0 sm:grid-cols-2 lg:grid-cols-4" data-resellers-steps="">
          {w.steps.map((step, index) => (
            <li key={step.title} className="se-motion-rise flex flex-col gap-2.5 border-t-2 border-midnight pt-5">
              <span className="text-[15px] font-extrabold tracking-[1px] text-accent" aria-hidden="true">
                {String(index + 1).padStart(2, "0")}
              </span>
              <h3 className="m-0 text-xl font-bold">{step.title}</h3>
              <p className="m-0 text-[15px] leading-relaxed text-ink-4">{step.text}</p>
            </li>
          ))}
        </ol>
      </Section>

      <Section id="apply">
        <div className="flex flex-wrap items-start gap-10 lg:gap-14">
          <div className="flex min-w-0 flex-[1_1_320px] flex-col gap-8 lg:sticky lg:top-8">
            <SectionTitle title={w.form.title} text={w.form.text} />
            <div className="flex flex-col gap-4 rounded-2xl bg-ivory p-6 sm:p-7">
              <h3 className="m-0 flex items-center gap-2 text-lg font-bold">
                <Icon name="info" size={22} className="text-accent" />
                {w.notesTitle}
              </h3>
              <ul className="m-0 flex list-none flex-col gap-3 p-0 text-[15px] leading-relaxed text-ink-3">
                {w.notes.map((note) => (
                  <li key={note} className="flex gap-2.5">
                    <span className="mt-[9px] h-1.5 w-1.5 flex-none rounded-full bg-midnight" aria-hidden="true" />
                    <span>{note}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <div className="min-w-0 flex-[1_1_480px] rounded-2xl border border-line bg-white p-6 sm:p-8">
            <ResellersForm lang={lang} words={w.form} countries={countryOptions(lang)} privacyHref={localePath(lang, "/privacy")} />
          </div>
        </div>
      </Section>
    </MarketingPage>
  );
}
