import Link from "next/link";
import { BrowserFrame, DASHBOARD_PATHS, DeviceFrame } from "@/components/device-frame";
import { brandColors, MarkSvg, StoreMarks, WorksWithStrip } from "@/components/brand-marks";
import { Icon } from "@/components/icon";
import { CheckList, Chip, Comparison, FeatureIcon, MoreLink, Section, SectionTitle } from "@/components/marketing";
import { integrationMark, TRADEMARK_NOTE } from "@/lib/brands";
import { getSiteContent } from "@/lib/content/get";
import { LOCALES } from "@/lib/i18n/locales";
import { DASHBOARD_SCREENS, type AppScreen, type DashboardScreen, type FeatureGroup } from "@/lib/marketing";
import { comparisonFor, featureGroupsFor, integrationGroupsFor, requirementsFor, screenAltFor, stepsFor } from "@/lib/marketing-lang";
import { BLOCK_TYPES } from "@/lib/pages/types";
import { APP_STORES } from "@/lib/stores";
import { FEATURE_GROUP_WIDGETS, INTEGRATION_GROUP_WIDGETS } from "@/lib/site-editor/marketing";
import { siteTexts } from "@/lib/studio-only";
import { formatList, formatMessage, type Lang } from "@/i18n";
import { localePath } from "@/i18n/paths";
import { optionalText, PageTitleBand, titleWords, type PageSection, type PageSectionProps } from "./marketing-frame";

/**
 * 281 The Features, How it works and Integrations pages' sections (55, in
 * any language), each on its own: the pages in code show them in their
 * order with their built-in texts (src/site/features.tsx), and the site
 * editor's widgets are these same sections, their texts changed where the
 * team changed them (lib/site-editor/marketing.ts). The features and
 * integrations themselves stay the site's lists.
 */

const isDashboard = (screen: AppScreen | DashboardScreen): screen is DashboardScreen => (DASHBOARD_SCREENS as readonly string[]).includes(screen);

/* ===== Features ===== */

/** 299.7 What the groups' texts count. */
const COUNTS = { blocks: BLOCK_TYPES.length, languages: LOCALES.length };

/** A group with its fonts counted too: a large list, and every page reaches this file, so only a group's own section loads it. */
async function countedGroup(lang: Lang, id: string): Promise<FeatureGroup | undefined> {
  const { ARABIC_FONT_COUNT, FREE_FONT_COUNT } = await import("@/lib/fonts/catalog");
  const { open, say } = await siteTexts(lang);
  const group = featureGroupsFor(lang, { ...COUNTS, fonts: FREE_FONT_COUNT, arabicFonts: ARABIC_FONT_COUNT }).find((g) => g.id === id);
  return group && !open ? { ...say(group), screens: STUDIO_SCREENS[id] ?? group.screens } : group;
}

/** 323 The screens of the groups that show the regular apps' own looks and page editor, as Studio has them: for while the regular editor isn't offered. */
const STUDIO_SCREENS: Record<string, FeatureGroup["screens"]> = {
  brand: ["clothes-sig-c-home", "furniture-sig-c-home", "premium-home"],
  pages: ["studio-editor"],
  builds: ["studio-project"],
};

export function FeaturesTitle({ lang, w, v }: PageSectionProps) {
  const alt = screenAltFor(lang);
  return <PageTitleBand w={w} v={v} aside={<DeviceFrame screen="store-product" size="md" alt={alt["store-product"]} priority />} />;
}

/** The feature groups at a glance, each a link to its section. */
export async function FeaturesNav({ lang }: PageSectionProps) {
  const { m: all, say } = await siteTexts(lang);
  const m = all.features;
  const groups = say(featureGroupsFor(lang, COUNTS));
  return (
    <section aria-label={m.atGlance} className="bg-white">
      <div className="mx-auto max-w-[1160px] px-4 pt-12 sm:px-6">
        <nav aria-label={m.onThisPage} className="flex flex-wrap gap-2.5">
          {groups.map((group) => (
            <a
              key={group.id}
              href={`#${group.id}`}
              className="rounded-full border border-line bg-white px-4 py-2 text-[15px] font-semibold text-midnight no-underline transition-colors hover:border-midnight hover:text-midnight"
            >
              {group.title}
            </a>
          ))}
        </nav>
      </div>
    </section>
  );
}

/** 41 The brands Yallapp works with, in place of the numbers strip. */
export function FeaturesWorksWith({ lang, w }: PageSectionProps) {
  return (
    <section aria-labelledby="works-with-title" className="bg-white py-14 sm:py-16">
      <div className="mx-auto max-w-[1280px]">
        <WorksWithStrip lang={lang} words={{ eyebrow: w("eyebrow"), title: w("title") }} />
      </div>
    </section>
  );
}

/** A feature group's section (lib/marketing.ts FEATURE_GROUPS): its title and text from the editor, its features and screens from the list. */
function featureGroup(id: string, index: number): PageSection {
  async function FeatureGroupSection(props: PageSectionProps) {
    const { lang, w } = props;
    const alt = screenAltFor(lang);
    const group = await countedGroup(lang, id);
    if (!group) return null;
    return (
      <Section id={group.id} tinted={index % 2 === 0}>
        <SectionTitle title={w("title")} text={optionalText(props, "text")} />
        {group.screens.length ? (
          group.screens.every(isDashboard) ? (
            <div className="flex flex-col gap-5">
              {group.screens.filter(isDashboard).map((screen) => (
                <BrowserFrame key={screen} screen={screen} lang={lang} path={DASHBOARD_PATHS[screen]} alt={alt[screen]} />
              ))}
            </div>
          ) : (
            <div className="flex flex-wrap justify-center gap-6 sm:justify-start">
              {group.screens
                .filter((s): s is AppScreen => !isDashboard(s))
                .map((screen) => (
                  <DeviceFrame key={screen} screen={screen} size="sm" alt={alt[screen]} />
                ))}
            </div>
          )
        ) : null}
        <div className="grid gap-5 [grid-template-columns:repeat(auto-fit,minmax(min(320px,100%),1fr))]">
          {group.features.map((feature) => (
            <article key={feature.title} className="flex flex-col gap-3 rounded-2xl border border-line bg-white p-6 transition-colors duration-200 hover:border-line-strong sm:p-7">
              <FeatureIcon name={feature.icon} />
              <h3 className="m-0 text-xl font-bold">{feature.title}</h3>
              <p className="m-0 text-[15px] leading-relaxed text-ink-4">{feature.text}</p>
              <CheckList items={feature.details} />
            </article>
          ))}
        </div>
      </Section>
    );
  }
  return FeatureGroupSection;
}

export function FeaturesCompare(props: PageSectionProps) {
  const { lang, w } = props;
  return (
    <Section>
      <SectionTitle title={w("title")} text={optionalText(props, "text")} />
      <Comparison rows={comparisonFor(lang)} lang={lang} />
      <MoreLink href={localePath(lang, "/integrations")}>{w("more")}</MoreLink>
    </Section>
  );
}

/* ===== How it works ===== */

export function HowTitle({ w, v }: PageSectionProps) {
  return <PageTitleBand w={w} v={v} />;
}

/** The steps, one by one (the site's list), and 103R the note on Studio projects. */
export async function HowSteps({ lang, w }: PageSectionProps) {
  const { m, say } = await siteTexts(lang);
  const steps = say(stepsFor(lang));
  return (
    <Section>
      <ol className="m-0 flex list-none flex-col gap-5 p-0">
        {steps.map((step, index) => (
          <li key={step.title} className="flex flex-wrap gap-5 rounded-2xl border border-line bg-white p-6 transition-colors duration-200 hover:border-line-strong sm:p-7">
            <span className="flex h-12 w-12 flex-none items-center justify-center rounded-full bg-midnight text-lg font-extrabold text-white">{index + 1}</span>
            <div className="flex min-w-0 flex-[1_1_280px] flex-col gap-2.5">
              <h2 className="m-0 text-xl font-bold">{step.title}</h2>
              <p className="m-0 text-[15px] leading-relaxed text-ink-4">{step.text}</p>
              <CheckList items={step.details} />
              {/* 41 The last step ends on the stores. */}
              {index === steps.length - 1 ? <StoreMarks stores={[...APP_STORES]} label={m.footer.storesLabel} size={18} className="pt-1" /> : null}
            </div>
          </li>
        ))}
      </ol>
      {/* 103R Studio projects are made in Yallapp Studio; the rest of the way is the same. */}
      <div className="flex flex-wrap items-start gap-5 rounded-2xl bg-peach-soft p-6 sm:p-7" data-how-studio="">
        <FeatureIcon name="dashboard_customize" />
        <div className="flex min-w-0 flex-[1_1_280px] flex-col gap-2.5">
          <h2 className="m-0 text-xl font-bold">{w("studioTitle")}</h2>
          <p className="m-0 text-[15px] leading-relaxed text-ink-4">{w("studioText")}</p>
          <MoreLink href={localePath(lang, "/yallapp-studio")}>{w("studioLink")}</MoreLink>
        </div>
      </div>
    </Section>
  );
}

export async function HowDashboard(props: PageSectionProps) {
  const { lang, w } = props;
  const screen = (await siteTexts(lang)).open ? "dashboard-setup" : "studio-project";
  return (
    <Section tinted>
      <SectionTitle title={w("title")} text={optionalText(props, "text")} />
      <BrowserFrame screen={screen} lang={lang} path={DASHBOARD_PATHS[screen]} alt={screenAltFor(lang)[screen]} />
      <MoreLink href={localePath(lang, "/docs/setup-steps")}>{w("link")}</MoreLink>
    </Section>
  );
}

export function HowNeed(props: PageSectionProps) {
  const { lang, w } = props;
  return (
    <Section>
      <SectionTitle title={w("title")} text={optionalText(props, "text")} />
      <ul className="m-0 grid list-none gap-4 p-0 [grid-template-columns:repeat(auto-fit,minmax(min(260px,100%),1fr))]">
        {requirementsFor(lang).map((item) => (
          <li key={item} className="flex gap-3 rounded-2xl border border-line bg-white p-5 text-[15px]">
            <Icon name="check_circle" size={22} className="text-success" />
            {item}
          </li>
        ))}
      </ul>
      <MoreLink href={localePath(lang, "/docs")}>{w("link")}</MoreLink>
    </Section>
  );
}

/* ===== Integrations ===== */

export function IntegrationsTitle({ w, v }: PageSectionProps) {
  return <PageTitleBand w={w} v={v} />;
}

/** An integration group's section (lib/marketing.ts INTEGRATION_GROUPS): its title and text from the editor, its integrations from the list. */
function integrationGroup(id: string, index: number): PageSection {
  async function IntegrationGroupSection(props: PageSectionProps) {
    const { lang, w } = props;
    const { m, say } = await siteTexts(lang);
    const t = m.integrations;
    const group = say(integrationGroupsFor(lang)).find((g) => g.id === id);
    if (!group) return null;
    return (
      <Section id={group.id} tinted={index % 2 === 1}>
        <div className="flex items-start gap-4">
          <FeatureIcon name={group.icon} />
          <SectionTitle title={w("title")} text={optionalText(props, "text")} />
        </div>
        <ul className="m-0 grid list-none gap-4 p-0 [grid-template-columns:repeat(auto-fit,minmax(min(260px,100%),1fr))]">
          {group.items.map((item) => {
            const mark = integrationMark(item.name);
            return (
              <li
                key={item.name}
                className="flex flex-col gap-2.5 rounded-2xl border border-line bg-white p-5 transition-[border-color,box-shadow] duration-200 hover:border-line-strong hover:shadow-[0_20px_36px_-28px_rgba(14,13,36,0.4)]"
              >
                <h3 className="m-0 flex items-center gap-2.5 text-lg font-bold">
                  {/* 41 The brand's mark, when simple-icons has it (docs/BRAND.md). */}
                  {mark ? (
                    <span className="store-mark flex text-ink-3" style={brandColors(mark)} data-integration-mark="">
                      <MarkSvg mark={mark} height={22} />
                    </span>
                  ) : null}
                  {item.label}
                </h3>
                <span className="flex flex-wrap gap-1.5" aria-label={formatMessage(lang, t.forTypes, { types: lang === "en" ? item.types.join(", ") : formatList(lang, item.types) })}>
                  {item.types.map((type) => (
                    <Chip key={type}>{type}</Chip>
                  ))}
                </span>
                <p className="m-0 text-[15px] leading-relaxed text-ink-4">{item.text}</p>
                {item.docs ? (
                  <Link href={localePath(lang, item.docs)} className="mt-auto flex items-center gap-1 text-[15px] font-semibold">
                    {t.howToConnect}
                    <span className="sr-only"> {item.label}</span>
                    <Icon name="arrow_forward" size={18} />
                  </Link>
                ) : null}
              </li>
            );
          })}
        </ul>
      </Section>
    );
  }
  return IntegrationGroupSection;
}

export function IntegrationsMore(props: PageSectionProps) {
  const { lang, w } = props;
  return (
    <Section>
      <SectionTitle title={w("title")} text={optionalText(props, "text")} />
      <div className="flex flex-wrap gap-x-8 gap-y-3">
        <MoreLink href={localePath(lang, "/docs/my-own-api")}>{w("ownApi")}</MoreLink>
        <MoreLink href={localePath(lang, "/docs/no-website")}>{w("noWebsite")}</MoreLink>
      </div>
      <p className="m-0 text-xs text-muted">{w("note")}</p>
    </Section>
  );
}

/* ===== The editor's widgets ===== */

/** 281 The three pages' sections by the editor's widget (lib/site-editor/marketing.ts). */
export const FEATURES_SECTION_COMPONENTS: Record<string, PageSection> = {
  featuresTitle: FeaturesTitle,
  featuresNav: FeaturesNav,
  featuresWorksWith: FeaturesWorksWith,
  ...Object.fromEntries(FEATURE_GROUP_WIDGETS.map((g, index) => [g.type, featureGroup(g.id, index)])),
  featuresCompare: FeaturesCompare,
  howTitle: HowTitle,
  howSteps: HowSteps,
  howDashboard: HowDashboard,
  howNeed: HowNeed,
  integrationsTitle: IntegrationsTitle,
  ...Object.fromEntries(INTEGRATION_GROUP_WIDGETS.map((g, index) => [g.type, integrationGroup(g.id, index)])),
  integrationsMore: IntegrationsMore,
};

/** The Features page's built-in texts in a language, by widget and field: Admin › Website content's (with its translations) and the site's own words. */
export async function featuresWords(lang: Lang): Promise<Record<string, Record<string, string>>> {
  const [text, { m, say }] = await Promise.all([getSiteContent("features", lang), siteTexts(lang)]);
  const groups = say(featureGroupsFor(lang, COUNTS));
  return {
    featuresTitle: titleWords(text),
    featuresWorksWith: { eyebrow: m.worksWith.eyebrow, title: m.worksWith.title },
    ...Object.fromEntries(
      FEATURE_GROUP_WIDGETS.map((g) => {
        const group = groups.find((x) => x.id === g.id);
        return [g.type, { title: group?.title ?? "", text: group?.text ?? "" }];
      }),
    ),
    featuresCompare: { title: m.features.compareTitle, text: m.features.compareText, more: m.features.seeSources },
  };
}

export async function howWords(lang: Lang): Promise<Record<string, Record<string, string>>> {
  const [text, { m }] = await Promise.all([getSiteContent("how-it-works", lang), siteTexts(lang)]);
  return {
    howTitle: titleWords(text),
    howSteps: { studioTitle: m.studio.howTitle, studioText: m.studio.howText, studioLink: m.studio.homeLink },
    howDashboard: { title: m.how.dashboardTitle, text: m.how.dashboardText, link: m.how.setupSteps },
    howNeed: { title: m.how.needTitle, text: m.how.needText, link: m.common.readDocs },
  };
}

export async function integrationsWords(lang: Lang): Promise<Record<string, Record<string, string>>> {
  const [text, { m, say }] = await Promise.all([getSiteContent("integrations", lang), siteTexts(lang)]);
  const t = m.integrations;
  const groups = say(integrationGroupsFor(lang));
  return {
    integrationsTitle: titleWords(text),
    ...Object.fromEntries(
      INTEGRATION_GROUP_WIDGETS.map((g) => {
        const group = groups.find((x) => x.id === g.id);
        return [g.type, { title: group?.title ?? "", text: group?.text ?? "" }];
      }),
    ),
    integrationsMore: { title: t.notListedTitle, text: t.notListedText, ownApi: t.ownApi, noWebsite: t.noWebsite, note: lang === "en" ? TRADEMARK_NOTE : m.worksWith.trademarks },
  };
}
