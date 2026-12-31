import type { CSSProperties, ReactNode } from "react";
import { cache } from "react";
import Link from "next/link";
import { plansForSale } from "@/lib/plans";
import { StudioPlansBand } from "./studio-plans-band";
import { cardTrial, TrialNote } from "./trial";
import { BrowserFrame, DASHBOARD_PATHS, DeviceFrame } from "@/components/device-frame";
import { Icon } from "@/components/icon";
import { brandCaps } from "@/components/brand-caps";
import { StoreMarks, WhatsAppMark, WorksWithStrip } from "@/components/brand-marks";
import { Chip, Comparison, ContactBand, FeatureIcon, MoreLink, Section, SectionTitle } from "@/components/marketing";
import { CurrencyNote, PlanCards } from "@/components/plan-cards";
import { HomeReviews } from "@/components/home-reviews";
import { APP_STORES } from "@/lib/stores";
import { getStore } from "@/lib/data";
import { effectivePlans } from "@/lib/entitlements";
import { visitorPriceView } from "@/lib/billing/display";
import { siteTrial } from "@/lib/site-trial";
import { siteTexts } from "@/lib/studio-only";
import { getContact } from "@/lib/contact";
import { WhatsAppLink } from "@/components/whatsapp-link";
import { getSiteContent } from "@/lib/content/get";
import { contentPage, titleWithWords } from "@/lib/content/site";
import { translatedDefaults } from "@/lib/content/site-lang";
import { DEMO_BRANDS } from "@/lib/demo/content";
import { DEMO_SLUGS } from "@/lib/demo/constants";
import { HOME_STUDIO_KINDS, HOME_STUDIO_PAGES } from "@/lib/studio/home-kinds";
import { storyCopyFor } from "@/content/stories";
import { lookScreen } from "./look-shots";
import { screenFor, type AppScreen } from "@/lib/marketing";
import { allSolutionsFor, comparisonFor, featureGroupsFor, integrationGroupsFor, planFor, screenAltFor, solutionFor, solutionsFor, stepsFor } from "@/lib/marketing-lang";
import { formatMessage, messagesFor, type Lang } from "@/i18n";
import { LANG_INFO } from "@/i18n/config";
import { localePath } from "@/i18n/paths";
import { richText } from "@/i18n/rich";
import { HeroStage, RotatingWord, type HeroNotice } from "./home-motion";
import { BusinessAppSection } from "./business-app";

/**
 * The home page's sections (32, 41, 52, 54, 55), each on its own: the page
 * in code shows them in this order with their built-in texts
 * (src/site/home.tsx), and 281 the site editor's widgets are these same
 * sections (src/site/editor), their texts changed where the team changed
 * them. `w` gives a field's text as it shows (in the editor, marked for
 * editing in place), `v` the plain text.
 *
 * 323 While the regular editor is closed to new customers
 * (lib/studio-only.ts): Yallapp Studio's plans alone, and its apps' screens
 * in place of the regular apps'.
 */

export interface HomeSectionProps {
  lang: Lang;
  /** A field's text as it shows: the text itself, or in the editor's canvas the text marked for editing in place. */
  w: (field: string) => ReactNode;
  /** A field's plain text. */
  v: (field: string) => string;
  /** In the editor's canvas: the title shows still, to be edited. */
  editing?: boolean;
}

/**
 * The hero's fan of real screens, from the start side to the end side: where
 * each phone sits (px, for a 236 px phone: the fan scales with its phones'
 * size, globals.css) and leans (deg).
 */
const FAN_PHONE = 236;
const fanUnit = (px: number) => Number((px / FAN_PHONE).toFixed(4));
const FAN: { screen: AppScreen; x: number; y: number; z: number; r: number }[] = [
  // 130.49 The Studio demos as they are now, their Signature looks A.
  { screen: "lamha-home", x: -230, y: 40, z: -160, r: -11 },
  { screen: "nakhla-home", x: -115, y: 10, z: -60, r: -5 },
  { screen: "zad-home", x: 0, y: -14, z: 60, r: 0 },
  { screen: "store-home", x: 115, y: 10, z: -60, r: 5 },
  { screen: "academy-home", x: 230, y: 40, z: -160, r: 11 },
];
/** 323 The fan's regular demos, each with a Studio demo of its kind in its place. */
const STUDIO_FAN: Partial<Record<AppScreen, AppScreen>> = { "store-home": "clothes-sig-c-home", "academy-home": "rawaq-home" };

/** The notices the hero's cards take turns showing: the demos' own apps (their names and colours), and "your store". */
function heroNotices(lang: Lang): HeroNotice[] {
  const n = messagesFor(lang).home.notices;
  const { marketplace: zad, school, taxi, instructors: rawaq } = DEMO_BRANDS;
  return [
    { app: zad.appName, text: n.zad, color: "var(--color-peach)", ink: "var(--color-accent)", mark: zad.appName.charAt(0) },
    { app: school.appName, text: n.school, color: "var(--color-peach)", ink: "var(--color-accent)", mark: school.appName.charAt(0) },
    { app: taxi.appName, text: n.taxi, color: "var(--color-peach)", ink: "var(--color-accent)", mark: taxi.appName.charAt(0) },
    { app: n.yourStore, text: n.store, color: "var(--color-peach)", ink: "var(--color-accent)", mark: { icon: "storefront" } },
    { app: rawaq.appName, text: n.academy, color: "var(--color-peach)", ink: "var(--color-accent)", mark: rawaq.appName.charAt(0) },
  ];
}

/** What the home page's sections read: the contact details, and the plans with their prices in the visitor's currency (52). Once per render. */
export const homeData = cache(async (lang: Lang) => {
  const contact = await getContact();
  // 32 The same plans as the pricing page.
  const store = await getStore();
  // 52 Prices in the visitor's currency: 291.2 dollars as rendered, converted in the browser.
  const [all, view, trial, { open }] = await Promise.all([effectivePlans(store), visitorPriceView(store), siteTrial(), siteTexts(lang)]);
  // 133 The plans for sale, in the team's order; 323 none while they aren't offered.
  const plans = open ? plansForSale(all, "regular").map((plan) => planFor(lang, plan)) : [];
  // 103R Yallapp Studio's own plans under the regular ones: the ones the team offers.
  const studioPlans = plansForSale(all, "studio").map((plan) => planFor(lang, plan));
  return { open, contact, view, plans, studioPlans, trial };
});

/**
 * 281 Every home section's built-in texts in a language, by the editor's
 * widget and field (lib/site-editor/widgets.ts): Admin › Website content's
 * (with its translations) and the site's own words.
 */
export const homeWords = cache(async (lang: Lang): Promise<Record<string, Record<string, string>>> => {
  const [text, band, { m }] = await Promise.all([getSiteContent("home", lang), getSiteContent("contact-band", lang), siteTexts(lang)]);
  const h = m.home;
  const s = m.studio;
  const b = m.businessApp;
  return {
    homeHero: { badge: text.badge!, title: text.title!, titleWords: text.titleWords ?? "", intro: text.intro!, primaryCta: text.primaryCta!, secondaryCta: text.secondaryCta! },
    homeWorksWith: { eyebrow: m.worksWith.eyebrow, title: m.worksWith.title },
    homeSolutions: { title: text.solutionsTitle!, text: text.solutionsText ?? "", also: h.alsoClassic },
    homeStudio: { badge: s.homeBadge, title: s.homeTitle, text: s.homeText, link: s.homeLink, demo: s.seeDemo },
    homeFeatures: { title: text.featuresTitle!, text: text.featuresText ?? "", looks: h.looksTitle, more: h.seeAllFeatures },
    homeIntegrations: { title: text.integrationsTitle!, text: text.integrationsText ?? "", more: m.common.allIntegrations },
    homeDashboard: { title: text.dashboardTitle!, text: text.dashboardText ?? "" },
    homeBusinessApp: { badge: b.badge, title: b.title, text: b.text, note: b.note },
    homeCompare: { title: text.compareTitle!, text: text.compareText ?? "" },
    homeSteps: { title: text.stepsTitle!, more: h.howInDetail },
    homeStudioPlans: { title: s.plansTitle, text: s.plansText, link: s.homeLink },
    homePlans: { title: text.plansTitle!, text: text.plansText ?? "", more: h.compareFeatures },
    homeReviews: { eyebrow: m.reviews.eyebrow, title: m.reviews.title, text: m.reviews.text },
    homeContact: { title: band.title ?? "", text: band.text ?? "" },
  };
});

/** A section's text props when it has text, else none (as the page in code leaves out an empty one). */
const optional = (props: HomeSectionProps, field: string) => (props.v(field) ? props.w(field) : undefined);

/** The hero: a stage in the site's theme (Ivory light, Midnight dark), the title with its turning word, and a fan of real app screens (home-motion.tsx, globals.css). */
export async function HomeHero({ lang, w, v, editing }: HomeSectionProps) {
  const { contact, open } = await homeData(lang);
  const fan = open ? FAN : FAN.map((phone) => ({ ...phone, screen: STUDIO_FAN[phone.screen] ?? phone.screen }));
  // The words take turns only in the title they were written for: the default title, or one edited with its words.
  const page = contentPage("home")!;
  const defaults = lang === "en" ? page.defaults : { ...page.defaults, ...translatedDefaults(page, lang) };
  const title = v("title");
  const titleWords = v("titleWords");
  const titleParts = !editing && (title === defaults.title || titleWords !== defaults.titleWords) ? titleWithWords(title, titleWords) : null;
  const notices = heroNotices(lang);
  const kinds = allSolutionsFor(lang).map((kind) => kind.name);
  const side = LANG_INFO[lang].dir === "rtl" ? -1 : 1;
  const m = messagesFor(lang);
  const h = m.home;
  const lp = (path: string) => localePath(lang, path);
  const alt = screenAltFor(lang);
  return (
    <section aria-labelledby="hero-title" className="hero relative isolate overflow-clip bg-ivory text-midnight" data-hero="">
      <span aria-hidden="true" className="hero-glow" />
      <span aria-hidden="true" className="hero-grid" />
      <span aria-hidden="true" className="hero-grain" />
      <div className="mx-auto grid max-w-[1200px] items-center gap-x-10 gap-y-6 px-4 pt-14 sm:px-6 sm:pt-[88px] min-[900px]:grid-cols-[1.02fr_1fr]">
        <div className="hero-copy flex min-w-0 flex-col gap-[22px]">
          <span className="flex min-h-[34px] items-center gap-2.5 self-start rounded-full border border-line bg-white py-1.5 ps-1.5 pe-3.5 text-[13px] font-semibold text-midnight">
            <span aria-hidden="true" className="hero-ping relative h-[22px] w-[22px] flex-none rounded-full bg-ember" />
            {w("badge")}
          </span>
          {titleParts ? (
            <>
              {/* 322 One sentence for screen readers and search engines, with the words people search for (the team's own title as it is); the title with its turning word is drawn beside it, for the eye only. */}
              <h1 id="hero-title" className="sr-only">
                {title === defaults.title ? h.heroHeading : title}
              </h1>
              <div
                aria-hidden="true"
                className="hero-title m-0 font-extrabold text-balance text-midnight"
                style={{ "--hero-chars": Math.max(...titleParts.words.map((word) => word.length), 10) } as CSSProperties}
              >
                {titleParts.lead} <RotatingWord words={titleParts.words} />
                <span className="block">{titleParts.rest}</span>
              </div>
            </>
          ) : (
            <h1 id="hero-title" className="hero-title m-0 font-extrabold text-balance text-midnight">
              {w("title")}
            </h1>
          )}
          <p className="m-0 max-w-[34em] text-[17px] leading-[1.7] text-ink-4 sm:text-[19px]">{w("intro")}</p>
          <div className="flex flex-wrap gap-3">
            <WhatsAppLink
              lines={contact.lines}
              className="hero-cta flex min-h-[54px] items-center py-2 leading-snug gap-2.5 rounded-[14px] bg-ember px-6 text-base font-bold text-midnight no-underline shadow-[0_18px_40px_-16px_rgba(255,90,31,0.8)] transition-transform hover:-translate-y-px hover:text-midnight"
            >
              <WhatsAppMark size={20} />
              {w("primaryCta")}
            </WhatsAppLink>
            <Link
              href={lp("/how-it-works")}
              className="flex min-h-[54px] items-center py-2 leading-snug gap-2 rounded-[14px] border border-line-button bg-white px-6 text-base font-semibold text-midnight no-underline transition-[translate,border-color] hover:-translate-y-px hover:border-midnight hover:text-midnight"
            >
              {w("secondaryCta")}
              <Icon name="arrow_forward" size={20} />
            </Link>
          </div>
          {/* 41 The five stores, as marks. */}
          <div className="flex flex-wrap items-center gap-x-3.5 gap-y-2.5 pt-1">
            <span className="text-sm font-semibold text-muted">{h.publishTo}</span>
            <StoreMarks stores={[...APP_STORES]} label={m.footer.storesLabel} size={18} />
          </div>
        </div>
        <HeroStage notices={notices} label={h.appsGroup}>
          {fan.map((phone) => ({ ...phone, screen: screenFor(phone.screen, lang) })).map((phone, index) => (
            <div
              key={phone.screen}
              className="hero-phone"
              data-centre={phone.x === 0 ? "" : undefined}
              style={{ "--x": fanUnit(phone.x * side), "--y": fanUnit(phone.y), "--z": fanUnit(phone.z), "--r": `${phone.r * side}deg`, "--i": index } as CSSProperties}
            >
              <DeviceFrame screen={phone.screen} alt={alt[phone.screen]} priority={phone.x === 0} />
            </div>
          ))}
        </HeroStage>
      </div>
      {/* The kinds of apps, running under the hero (55 the other way in Arabic; still and wrapped with less motion). */}
      <div className="hero-ticker marquee mt-10 sm:mt-14" style={{ "--marquee-duration": `${kinds.length * 3}s` } as CSSProperties}>
        <div className="marquee-track">
          <ul aria-label={h.kindsLabel} className="marquee-list hero-kinds">
            {kinds.map((kind) => (
              <li key={kind}>{kind}</li>
            ))}
          </ul>
          <ul aria-hidden="true" className="marquee-list hero-kinds">
            {kinds.map((kind) => (
              <li key={kind}>{kind}</li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

/** 41 The brands Yallapp works with, in place of the numbers strip. */
export function HomeWorksWith({ lang, w }: HomeSectionProps) {
  return (
    <section aria-labelledby="works-with-title" className="border-b border-line-soft bg-white py-14 sm:py-16">
      <div className="mx-auto max-w-[1280px]">
        <WorksWithStrip lang={lang} words={{ eyebrow: w("eyebrow"), title: w("title") }} />
      </div>
    </section>
  );
}

export async function HomeSolutions(props: HomeSectionProps) {
  const { lang, w } = props;
  const { m, say } = await siteTexts(lang);
  const s = m.studio;
  const lp = (path: string) => localePath(lang, path);
  const alt = screenAltFor(lang);
  const solutions = say(solutionsFor(lang));
  // The home's Studio kinds (lib/studio/home-kinds.ts), each with its main look's pictures.
  const cards: Partial<Record<string, { name: string; line: string }>> = m.home.studioCards;
  const studioKinds = HOME_STUDIO_KINDS.flatMap(({ id, look }) => {
    const light = lookScreen(id, look);
    const words = cards[id];
    return light && words ? [{ id, light, dark: lookScreen(id, `${look}-dark`), ...words }] : [];
  });
  // 266 Studio's kinds with no demo (the car showroom): each opens its story page.
  const studioPages = HOME_STUDIO_PAGES.flatMap((page) => {
    // 289 A kind with no solution page is named as the menu names it.
    const solution = page.solution ? solutionFor(lang, page.solution) : undefined;
    if (page.solution && !solution) return [];
    return [{ ...page, light: screenFor(page.light, lang), dark: screenFor(page.dark, lang), name: solution?.name ?? m.nav[page.nav], line: m.nav[`${page.nav}Text`] }];
  });
  const readStory = storyCopyFor(lang).ui.readStory;
  return (
    <Section tinted id="solutions">
      <SectionTitle title={w("title")} text={optional(props, "text")} />
      {/* Yallapp Studio's kinds, each in its demo's main look: light, and dark when the site is. */}
      <div className="grid gap-5 [grid-template-columns:repeat(auto-fit,minmax(min(280px,100%),1fr))]" data-reveal-group="" data-studio-kinds="">
        {studioKinds.map((k) => (
          <Link
            key={k.id}
            href={lp(`/demo/studio#${DEMO_SLUGS[k.id]}`)}
            data-studio-kind={k.id}
            className="group flex flex-col gap-4 overflow-hidden rounded-2xl border border-line bg-white p-6 text-midnight no-underline transition-[border-color,box-shadow,translate] duration-200 hover:-translate-y-0.5 hover:border-midnight hover:text-midnight hover:shadow-[0_24px_40px_-28px_rgba(14,13,36,0.4)]"
          >
            <span className="flex items-center gap-2 self-start rounded-full bg-ember px-2.5 py-0.5 text-[11px] font-bold tracking-[0.5px] text-midnight uppercase">
              <Icon name="dashboard_customize" size={14} />
              {brandCaps(lang, "Studio")}
            </span>
            <span className="flex flex-col gap-1.5">
              <span className="text-xl font-bold">{k.name}</span>
              <span className="text-[15px] leading-relaxed text-ink-4">{k.line}</span>
            </span>
            <span className="mt-auto self-center">
              <DeviceFrame screen={k.light} size="sm" alt={alt[k.light]} className="theme-light-only" />
              {k.dark ? <DeviceFrame screen={k.dark} size="sm" alt={alt[k.dark]} className="theme-dark-only" /> : null}
            </span>
            <span className="flex items-center gap-1.5 font-bold group-hover:underline">
              {s.seeDemo}
              <Icon name="arrow_forward" size={20} />
            </span>
          </Link>
        ))}
        {studioPages.map((k) => (
          <Link
            key={k.id}
            href={lp(k.story)}
            data-studio-kind={k.id}
            className="group flex flex-col gap-4 overflow-hidden rounded-2xl border border-line bg-white p-6 text-midnight no-underline transition-[border-color,box-shadow,translate] duration-200 hover:-translate-y-0.5 hover:border-midnight hover:text-midnight hover:shadow-[0_24px_40px_-28px_rgba(14,13,36,0.4)]"
          >
            <span className="flex items-center gap-2 self-start rounded-full bg-ember px-2.5 py-0.5 text-[11px] font-bold tracking-[0.5px] text-midnight uppercase">
              <Icon name="dashboard_customize" size={14} />
              {brandCaps(lang, "Studio")}
            </span>
            <span className="flex flex-col gap-1.5">
              <span className="text-xl font-bold">{k.name}</span>
              <span className="text-[15px] leading-relaxed text-ink-4">{k.line}</span>
            </span>
            <span className="mt-auto self-center">
              <DeviceFrame screen={k.light} size="sm" alt={alt[k.light]} className="theme-light-only" />
              <DeviceFrame screen={k.dark} size="sm" alt={alt[k.dark]} className="theme-dark-only" />
            </span>
            <span className="flex items-center gap-1.5 font-bold group-hover:underline">
              {readStory}
              <Icon name="arrow_forward" size={20} />
            </span>
          </Link>
        ))}
        {/* 299.8 The grid's twelfth place, so its last row is full: Studio's own page. */}
        <Link
          href={lp("/yallapp-studio")}
          data-studio-all=""
          className="group flex flex-col items-center justify-center overflow-hidden rounded-2xl border border-line bg-white p-6 text-center text-midnight no-underline transition-[border-color,box-shadow,translate] duration-200 hover:-translate-y-0.5 hover:border-midnight hover:text-midnight hover:shadow-[0_24px_40px_-28px_rgba(14,13,36,0.4)]"
        >
          <span className="flex items-center gap-1.5 text-xl font-bold group-hover:underline">
            {m.home.seeAllStudio}
            <Icon name="arrow_forward" size={24} />
          </span>
        </Link>
      </div>
      {/* The app editor's kinds: one quiet line. */}
      <p className="m-0 text-[15px] leading-relaxed text-ink-4" data-classic-kinds="">
        <span className="font-semibold">{w("also")}</span>{" "}
        {solutions.map((sol, i) => (
          <span key={sol.id}>
            {i ? " · " : ""}
            <Link href={lp(`/solutions/${sol.id}`)} className="text-ink-4 underline-offset-2 hover:underline">
              {sol.name}
            </Link>
          </span>
        ))}
      </p>
    </Section>
  );
}

/** 103R Yallapp Studio, apart from the regular apps, with its own page, demo and plans. */
export function HomeStudio({ lang, w }: HomeSectionProps) {
  const lp = (path: string) => localePath(lang, path);
  const alt = screenAltFor(lang);
  return (
    <section aria-labelledby="studio-title" className="on-dark overflow-clip bg-night-2 text-white" data-home-studio="">
      <div className="mx-auto flex max-w-[1160px] flex-wrap items-center gap-x-12 gap-y-12 px-4 py-16 sm:px-6 sm:py-24">
        <div className="flex min-w-0 flex-[1_1_400px] flex-col gap-5">
          <span className="flex items-center gap-2 self-start rounded-full bg-ember px-3 py-1 text-[12px] font-bold tracking-[0.5px] text-white uppercase">
            <Icon name="dashboard_customize" size={16} />
            {brandCaps(lang, w("badge"))}
          </span>
          <h2 id="studio-title" className="m-0 text-[30px] leading-[1.1] font-extrabold tracking-[-0.8px] text-balance sm:text-[40px] sm:tracking-[-1px]">
            {w("title")}
          </h2>
          <p className="m-0 text-[17px] leading-relaxed text-night-text sm:text-lg">{w("text")}</p>
          <div className="flex flex-wrap gap-3 pt-1">
            <Link href={lp("/yallapp-studio")} className="flex min-h-[50px] items-center py-2 leading-snug gap-2 rounded-xl bg-ivory px-[22px] text-base font-bold text-midnight no-underline hover:bg-white hover:text-midnight">
              {w("link")}
              <Icon name="arrow_forward" size={20} />
            </Link>
            <Link href={lp("/demo/studio")} className="flex min-h-[50px] items-center py-2 leading-snug rounded-xl border border-night-muted/70 px-[22px] text-base font-semibold text-white no-underline hover:border-ivory hover:text-white">
              {w("demo")}
            </Link>
          </div>
        </div>
        <div className="relative flex min-w-0 flex-[1_1_520px] items-end justify-center">
          <div className="w-full" data-parallax="0.025" style={{ translate: "0 var(--py, 0px)" }}>
            <BrowserFrame screen="studio-editor" lang={lang} path={DASHBOARD_PATHS["studio-editor"]} alt={alt["studio-editor"]} className="w-full" />
          </div>
          <div className="absolute -bottom-6 end-[-8px] hidden sm:flex" data-parallax="-0.05" style={{ translate: "0 var(--py, 0px)" }}>
            {/* 130.49 A Studio demo in its Signature look A, by night. */}
            <DeviceFrame screen="food-delivery-sig-a-home-dark" size="xs" alt={alt["food-delivery-sig-a-home-dark"]} className="story-float" />
          </div>
        </div>
      </div>
    </section>
  );
}

export async function HomeFeatures(props: HomeSectionProps) {
  const { lang, w } = props;
  const { open, m, say } = await siteTexts(lang);
  const h = m.home;
  const lp = (path: string) => localePath(lang, path);
  const alt = screenAltFor(lang);
  const features = say(featureGroupsFor(lang))
    .flatMap((g) => g.features)
    .slice(0, 6);
  /** The looks a client can pick, shown side by side. */
  const regularLooks = [
    { screen: "store-home", caption: h.lookClassic },
    { screen: "store-home-bold", caption: h.lookBold },
    { screen: "store-home-minimal", caption: h.lookMinimal },
    { screen: "academy-home-dark", caption: h.lookDark },
    { screen: "academy-home-ar", caption: h.lookArabic },
  ] as const;
  /** 323 Studio's own, each a kind of app in one of its designs. */
  const studioLooks = [
    { screen: "clothes-sig-c-home", caption: m.nav.storyClothes },
    { screen: "premium-home", caption: m.nav.storyAcademy },
    { screen: "furniture-sig-c-home", caption: m.nav.storyFurniture },
    { screen: "school-sig-a-home-dark", caption: h.lookDark },
    { screen: "showroom-raya-home-ar", caption: h.lookArabic },
  ] as const;
  const looks = open ? regularLooks : studioLooks;
  return (
    <Section>
      <SectionTitle title={w("title")} text={optional(props, "text")} />
      <div className="grid gap-5 [grid-template-columns:repeat(auto-fit,minmax(min(300px,100%),1fr))]" data-reveal-group="">
        {features.map((feature) => (
          <div key={feature.title} className="flex flex-col gap-3 rounded-2xl border border-line bg-white p-6 transition-colors duration-200 hover:border-line-strong">
            <FeatureIcon name={feature.icon} />
            <h3 className="m-0 text-lg font-bold">{feature.title}</h3>
            <p className="m-0 text-[15px] leading-relaxed text-ink-4">{feature.text}</p>
          </div>
        ))}
      </div>
      <div className="flex flex-col gap-5 rounded-[20px] bg-sand p-4 sm:p-8">
        <h3 className="m-0 text-xl font-bold">{w("looks")}</h3>
        <div className="home-looks flex flex-wrap justify-center gap-x-5 gap-y-8">
          {looks.map((look) => (
            <DeviceFrame key={look.screen} screen={look.screen} size="xs" caption={look.caption} alt={alt[look.screen]} className="story-float" />
          ))}
        </div>
      </div>
      <MoreLink href={lp("/features")}>{w("more")}</MoreLink>
    </Section>
  );
}

export function HomeIntegrations(props: HomeSectionProps) {
  const { lang, w } = props;
  const lp = (path: string) => localePath(lang, path);
  return (
    <Section tinted>
      <SectionTitle title={w("title")} text={optional(props, "text")} />
      <div className="grid gap-5 [grid-template-columns:repeat(auto-fit,minmax(min(320px,100%),1fr))]" data-reveal-group="">
        {integrationGroupsFor(lang)
          .slice(0, 3)
          .map((group) => (
            <div key={group.id} className="flex flex-col gap-4 rounded-2xl border border-line bg-white p-6">
              <span className="flex items-center gap-3">
                <FeatureIcon name={group.icon} />
                <h3 className="m-0 text-lg font-bold">{group.title}</h3>
              </span>
              <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
                {group.items.map((item) => (
                  <li key={item.name}>
                    <Chip>{item.label}</Chip>
                  </li>
                ))}
              </ul>
            </div>
          ))}
      </div>
      <MoreLink href={lp("/integrations")}>{w("more")}</MoreLink>
    </Section>
  );
}

export async function HomeDashboard(props: HomeSectionProps) {
  const { lang, w } = props;
  const { open, m } = await siteTexts(lang);
  const h = m.home;
  const alt = screenAltFor(lang);
  // 323 A Studio project's own dashboard while the regular editor isn't offered.
  const screen = open ? "dashboard-pages" : "studio-project";
  const bold = { b: (chunk: string) => <b className="text-midnight">{chunk}</b> };
  return (
    <Section>
      <SectionTitle title={w("title")} text={optional(props, "text")} />
      <BrowserFrame screen={screen} lang={lang} path={DASHBOARD_PATHS[screen]} alt={alt[screen]} />
      <div className="grid gap-5 [grid-template-columns:repeat(auto-fit,minmax(min(320px,100%),1fr))]" data-reveal-group="">
        <div className="flex flex-col gap-3">
          {/* 323 These two pictures are of the regular apps' dashboard, its menu and plan in sight. */}
          {open ? <BrowserFrame screen="dashboard-setup" lang={lang} path={DASHBOARD_PATHS["dashboard-setup"]} alt={alt["dashboard-setup"]} /> : null}
          <p className="m-0 text-[15px] text-ink-4">{richText(h.setup, bold)}</p>
        </div>
        <div className="flex flex-col gap-3">
          {open ? <BrowserFrame screen="dashboard-builds" lang={lang} path={DASHBOARD_PATHS["dashboard-builds"]} alt={alt["dashboard-builds"]} /> : null}
          <p className="m-0 text-[15px] text-ink-4">{richText(h.builds, bold)}</p>
        </div>
      </div>
    </Section>
  );
}

/** 203 Yallapp Business, the dashboard on the owner's phone, with its two store buttons. */
export function HomeBusinessApp({ lang, w }: HomeSectionProps) {
  return <BusinessAppSection lang={lang} words={{ badge: w("badge"), title: w("title"), text: w("text"), note: w("note") }} />;
}

export function HomeCompare(props: HomeSectionProps) {
  const { lang, w } = props;
  return (
    <Section tinted>
      <SectionTitle title={w("title")} text={optional(props, "text")} />
      <Comparison rows={comparisonFor(lang)} lang={lang} />
    </Section>
  );
}

export async function HomeSteps({ lang, w }: HomeSectionProps) {
  const { m, say } = await siteTexts(lang);
  const lp = (path: string) => localePath(lang, path);
  const steps = say(stepsFor(lang));
  return (
    <Section>
      <SectionTitle title={w("title")} />
      {/* 32 A timeline: numbered nodes joined by a line, across on wide screens and down on phones (55 from the right in Arabic). */}
      <ol className="m-0 grid list-none gap-0 p-0 lg:grid-cols-5" data-steps-timeline="">
        {steps.map((step, index) => (
          <li key={step.title} className="relative flex gap-5 pb-9 last:pb-0 lg:flex-col lg:items-center lg:gap-5 lg:px-3 lg:pb-0 lg:text-center">
            {index < steps.length - 1 ? (
              <span
                aria-hidden="true"
                className="absolute start-[31px] top-16 bottom-1 w-0.5 rounded-full bg-line-strong lg:start-[calc(50%+40px)] lg:end-[calc(-50%+40px)] lg:top-[31px] lg:bottom-auto lg:h-0.5 lg:w-auto"
              />
            ) : null}
            <span className="relative flex h-16 w-16 flex-none items-center justify-center rounded-full bg-midnight text-white">
              <Icon name={step.icon} size={28} />
              <span className="absolute -end-1 -top-1 flex h-7 w-7 items-center justify-center rounded-full bg-ember text-sm font-extrabold text-[#0e0d24] ring-[3px] ring-white">
                {index + 1}
              </span>
            </span>
            <div className="flex min-w-0 flex-col gap-1.5 pt-1.5 lg:pt-0">
              <h3 className="m-0 text-lg font-bold">
                <span className="sr-only">{formatMessage(lang, m.common.step, { n: index + 1 })}</span>
                {step.title}
              </h3>
              <p className="m-0 text-[15px] leading-relaxed text-ink-4">{step.short}</p>
            </div>
          </li>
        ))}
      </ol>
      <MoreLink href={lp("/how-it-works")}>{w("more")}</MoreLink>
    </Section>
  );
}

/** 205 Studio's own plans as on the pricing page: compact cards on its night band; Studio's first, the owner's rule for every page with prices. */
export async function HomeStudioPlans({ lang, w }: HomeSectionProps) {
  const { studioPlans, view, contact, trial } = await homeData(lang);
  return <StudioPlansBand lang={lang} plans={studioPlans} view={view} contact={contact} trial={trial} label={(await siteTexts(lang)).m.studio.plansTitle} head={{ title: w("title"), text: w("text") }} link={{ href: localePath(lang, "/yallapp-studio"), label: w("link") }} />;
}

/** The regular apps' plans; 323 nothing while they aren't offered: Studio's band says its own (HomeStudioPlans). */
export async function HomePlans(props: HomeSectionProps) {
  const { lang, w } = props;
  const { open, plans, view, trial } = await homeData(lang);
  if (!open) return null;
  const lp = (path: string) => localePath(lang, path);
  return (
    <Section tinted id="plans">
      <SectionTitle title={w("title")} text={optional(props, "text")} />
      {/* The plans' limits count up as they come into view (StoryEffects). */}
      <div data-reveal="">
        <PlanCards plans={plans} view={view} headingLevel={3} lang={lang} trialOf={cardTrial(trial, view, lang, "m-0 -mt-3 text-[14px] leading-snug font-semibold text-ink-2")} />
      </div>
      <TrialNote trial={trial} plans={plans} view={view} lang={lang} className="m-0 max-w-[860px] text-[15px] leading-relaxed text-ink-4" />
      <div data-currency-note="" className="text-ink-4">
        <CurrencyNote lang={lang} />
      </div>
      <MoreLink href={lp("/pricing")}>{w("more")}</MoreLink>
    </Section>
  );
}

/** Customer reviews, only real ones from Admin › Reviews; nothing without any. Its texts are plain (the title marks its words in colour), so they're edited in the panel. */
export function HomeReviewsSection({ lang, v }: HomeSectionProps) {
  return <HomeReviews lang={lang} words={{ eyebrow: v("eyebrow"), title: v("title"), text: v("text") }} />;
}

export function HomeContact({ lang, w }: HomeSectionProps) {
  return <ContactBand lang={lang} words={{ title: w("title"), text: w("text") }} />;
}

/** 281 The home's sections by the editor's widget (lib/site-editor/widgets.ts HOME_SECTIONS), in today's order. */
export const HOME_SECTION_COMPONENTS: Record<string, (props: HomeSectionProps) => ReactNode | Promise<ReactNode>> = {
  homeHero: HomeHero,
  homeWorksWith: HomeWorksWith,
  homeSolutions: HomeSolutions,
  homeStudio: HomeStudio,
  homeFeatures: HomeFeatures,
  homeIntegrations: HomeIntegrations,
  homeDashboard: HomeDashboard,
  homeBusinessApp: HomeBusinessApp,
  homeCompare: HomeCompare,
  homeSteps: HomeSteps,
  homeStudioPlans: HomeStudioPlans,
  homePlans: HomePlans,
  homeReviews: HomeReviewsSection,
  homeContact: HomeContact,
};
