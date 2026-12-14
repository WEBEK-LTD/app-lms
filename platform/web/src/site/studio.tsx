import type { Metadata } from "next";
import Link from "next/link";
import { AccountLink } from "@/components/account-link";
import { WhatsAppMark } from "@/components/brand-marks";
import { BrowserFrame, DASHBOARD_PATHS, DeviceFrame } from "@/components/device-frame";
import { Icon } from "@/components/icon";
import type { IconName } from "@/components/icon-names";
import { Chip, FeatureIcon, MarketingPage, MoreLink, Section, SectionTitle } from "@/components/marketing";
import { StudioDifferences } from "@/components/studio-marketing";
import { StudioHeroVideo } from "@/components/studio-hero-video";
import { WhatsAppLink } from "@/components/whatsapp-link";
import { kindById } from "@/lib/app/kinds";
import { visitorPriceView } from "@/lib/billing/display";
import { getVisitorContact } from "@/lib/contact";
import { getStore } from "@/lib/data";
import { effectivePlans } from "@/lib/entitlements";
import { planFor, screenAltFor, solutionsFor } from "@/lib/marketing-lang";
import type { AppScreen } from "@/lib/marketing";
import { plansForSale } from "@/lib/plans";
import { messagesFor, type Lang } from "@/i18n";
import { Notice } from "@/components/ui";
import { STUDIO_DEMO_TYPES, type StudioDemoId } from "@/lib/demo/constants";
import { DEMO_BRANDS } from "@/lib/demo/content";
import { DemoAppSection, DemoSignIn, demoDownloads, demoSecondDownloads } from "@/site/demo";
import { localePath } from "@/i18n/paths";
import { storyCopyFor } from "@/content/stories";
import { storyLinks } from "@/site/story/links";
import { lookCaption, lookScreen, type LookShotKey } from "@/site/studio-looks";
import { StudioPlansBand } from "@/site/studio-plans-band";
import { templatesText } from "./templates-text";
import { seoPageMetadata } from "@/lib/seo-bot/overrides";

/** 268 The page's title in search results: what it is, not only its name. */
const STUDIO_SEO_TITLE: Record<Lang, string> = {
  en: "Yallapp Studio: design your own mobile app",
  ar: "Yallapp Studio: صمّم تطبيق جوال خاصًا بك",
  tr: "Yallapp Studio: kendi mobil uygulamanızı tasarlayın",
};

export async function studioMetadata(lang: Lang): Promise<Metadata> {
  const m = messagesFor(lang).studio;
  return seoPageMetadata(lang, { title: STUDIO_SEO_TITLE[lang], description: m.metaDescription, path: "/yallapp-studio", image: "/yallapp-studio/opengraph-image" });
}

export async function studioDemoMetadata(lang: Lang): Promise<Metadata> {
  const m = messagesFor(lang).studio;
  return seoPageMetadata(lang, { title: m.demoMetaTitle, description: m.demoMetaDescription, path: "/demo/studio" });
}

const primary = "flex h-[50px] items-center gap-2.5 rounded-xl bg-midnight px-[22px] text-base font-bold text-white no-underline hover:bg-ink-3 hover:text-white";
const secondary = "flex h-[50px] items-center gap-2 rounded-xl border border-line-button bg-white px-[22px] text-base font-semibold text-midnight no-underline hover:border-midnight hover:text-midnight";

/** The Studio plans the team offers, in the page's language, and the visitor's price view. */
export async function studioPlans(lang: Lang) {
  const store = await getStore();
  const [all, view] = await Promise.all([effectivePlans(store), visitorPriceView(store)]);
  return { plans: plansForSale(all, "studio").map((plan) => planFor(lang, plan)), view };
}

/**
 * 103R /yallapp-studio: Yallapp Studio, the space in a client's account for
 * projects designed freely in the Studio editor, with project types only
 * Studio makes (104 delivery companies; 105 food delivery, rides, live taxis, academies
 * with many teachers, schools and universities),
 * how it differs from regular apps, and its own plans.
 */
/** 130.49 "Apps made in Studio": the demos in their Signature looks, A and B, light and dark (public/screens). */
const STUDIO_SHOWCASE: { demo: StudioDemoId; key: LookShotKey }[] = [
  { demo: "food", key: "a" },
  { demo: "taxi", key: "a-dark" },
  { demo: "school", key: "b" },
  { demo: "premium_academy", key: "a-dark" },
  { demo: "rides", key: "b" },
  // 131.20 Leqaa, the flower shop, in its look B by night.
  { demo: "flowers", key: "b-dark" },
];

/** The team's film at the top of the Studio page: the Arabic one on the Arabic page, the English one in English and Turkish. */
const STUDIO_VIDEOS: Record<Lang, string> = { en: "studio-hero-en", tr: "studio-hero-en", ar: "studio-hero-ar" };

function studioVideo(lang: Lang): { src: string; poster: string } {
  const name = STUDIO_VIDEOS[lang];
  return { src: `/videos/${name}.mp4`, poster: `/videos/${name}.jpg` };
}

export async function StudioPage({ lang }: { lang: Lang }) {
  const [contact, { plans, view }] = await Promise.all([getVisitorContact(), studioPlans(lang)]);
  const m = messagesFor(lang).studio;
  const alt = screenAltFor(lang);
  const lp = (path: string) => localePath(lang, path);
  const elements: { icon: IconName; text: string }[] = [
    { icon: "view_agenda", text: m.el1 },
    { icon: "photo_library", text: m.el2 },
    { icon: "view_carousel", text: m.el3 },
    { icon: "widgets", text: m.el4 },
    { icon: "dark_mode", text: m.el5 },
    { icon: "touch_app", text: m.el6 },
    { icon: "dashboard_customize", text: m.el7 },
    { icon: "layers", text: m.el8 },
  ];
  const onlyStudio: { icon: IconName; title: string; text: string; screen?: AppScreen }[] = [
    // 130.49 Each kind's demo as it is now, its Signature look A (Sahm Express's courier job, Lamha Taxi's, Rawaq Academy's and Nakhla School's homes).
    { icon: "local_shipping", title: m.deliveryTitle, text: m.deliveryText, screen: "sahm-job" },
    // 105 Food delivery, once the kind is there.
    ...(kindById("food") ? [{ icon: "restaurant" as IconName, title: m.foodTitle, text: m.foodText, screen: "sofra-home" as AppScreen }] : []),
    // 105.2, 105.9 Rides and live taxis; 105.3 academies with many teachers; 105.4, 113 schools and universities.
    { icon: "local_taxi", title: m.ridesTitle, text: m.ridesText, screen: "lamha-home" },
    { icon: "groups", title: m.academyTitle, text: m.academyText, screen: "rawaq-home" },
    { icon: "school", title: m.schoolTitle, text: m.schoolText, screen: "nakhla-home" },
    { icon: "workspace_premium", title: m.universityTitle, text: m.universityText, screen: "school-sig-b-home" },
  ];
  return (
    <MarketingPage
      current="studio"
      eyebrow={m.eyebrow}
      title={m.title}
      intro={m.intro}
      aside={<StudioHeroVideo {...studioVideo(lang)} label={m.videoLabel} soundOn={m.videoSoundOn} soundOff={m.videoSoundOff} play={m.videoPlay} />}
      lang={lang}
    >
      <Section>
        <div className="flex flex-wrap gap-3">
          <AccountLink href={lp("/sign-up")} signedInHref="/studio/new" signedIn={m.start} className={primary}>
            <Icon name="dashboard_customize" size={20} />
            {m.start}
          </AccountLink>
          <Link href={lp("/demo/studio")} className={secondary}>
            {m.seeDemo}
            <Icon name="arrow_forward" size={20} />
          </Link>
        </div>
        <SectionTitle title={m.editorTitle} text={m.editorText} />
        <BrowserFrame screen="studio-editor" path={DASHBOARD_PATHS["studio-editor"]} alt={alt["studio-editor"]} />
        <div className="flex flex-col gap-5">
          <h3 className="m-0 text-xl font-bold">{m.elementsTitle}</h3>
          <ul className="m-0 grid list-none gap-4 p-0 [grid-template-columns:repeat(auto-fit,minmax(min(250px,100%),1fr))]">
            {elements.map((el) => (
              <li key={el.text} className="flex items-center gap-3.5 rounded-2xl border border-line bg-white p-4 text-[15px] font-semibold">
                <FeatureIcon name={el.icon} />
                {el.text}
              </li>
            ))}
          </ul>
        </div>
      </Section>

      <Section tinted id="apps">
        <SectionTitle title={m.appsTitle} text={m.appsText} />
        <div className="flex flex-wrap justify-center gap-x-5 gap-y-8">
          {STUDIO_SHOWCASE.map(({ demo, key }) => {
            const screen = lookScreen(demo, key)!;
            return <DeviceFrame key={screen} screen={screen} size="sm" caption={`${DEMO_BRANDS[demo].appName} · ${lookCaption(lang, key)}`} alt={alt[screen]} />;
          })}
        </div>
        <MoreLink href={lp("/demo/studio")}>{m.seeDemo}</MoreLink>
      </Section>

      <Section id="kinds">
        <SectionTitle title={m.kindsTitle} text={m.kindsText} />
        <div className="grid gap-5 [grid-template-columns:repeat(auto-fit,minmax(min(340px,100%),1fr))]">
          {onlyStudio.map((kind) => (
            <div key={kind.title} className="flex flex-wrap gap-6 rounded-[20px] border border-line bg-white p-6 sm:p-7" data-studio-only="">
              <div className="flex min-w-0 flex-[1_1_240px] flex-col gap-3">
                <span className="flex items-center gap-1.5 self-start rounded-full bg-midnight px-3 py-1 text-xs font-bold text-white">
                  <Icon name="star" size={14} filled className="text-ember" />
                  {m.onlyStudio}
                </span>
                <span className="flex items-center gap-3">
                  <FeatureIcon name={kind.icon} />
                  <h3 className="m-0 text-xl font-bold">{kind.title}</h3>
                </span>
                <p className="m-0 text-[15px] leading-relaxed text-ink-4">{kind.text}</p>
              </div>
              {kind.screen ? <DeviceFrame screen={kind.screen} size="xs" alt={alt[kind.screen]} className="mx-auto" /> : null}
            </div>
          ))}
        </div>
        <div className="flex flex-col gap-3">
          <h3 className="m-0 text-lg font-bold">{m.everyKind}</h3>
          <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
            {solutionsFor(lang).map((s) => (
              <li key={s.id}>
                <Link href={lp(`/solutions/${s.id}`)} className="no-underline">
                  <Chip>
                    <Icon name={s.icon} size={16} className="me-1.5" />
                    {s.name}
                  </Chip>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </Section>

      {/* The Studio story pages: a day with each bundle. */}
      <Section tinted id="stories">
        <SectionTitle title={storyCopyFor(lang).ui.fromStudioTitle} text={storyCopyFor(lang).ui.fromStudioText} />
        <ul className="m-0 grid list-none gap-4 p-0 [grid-template-columns:repeat(auto-fit,minmax(min(250px,100%),1fr))]">
          {storyLinks(lang).map((story) => (
            <li key={story.id}>
              <Link
                href={story.href}
                className="group flex h-full flex-col gap-3 rounded-[22px] bg-midnight p-6 text-white no-underline hover:bg-ink-3 hover:text-white"
                data-story-link={story.id}
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10">
                  <Icon name={story.icon} size={24} className="text-ember" />
                </span>
                <span className="text-[13px] font-bold tracking-[0.8px] text-white/70 uppercase">{story.name}</span>
                <span className="text-xl leading-tight font-extrabold">{story.title}</span>
                <span className="text-[15px] text-white/75">{story.summary}</span>
                <span className="mt-auto flex items-center gap-1.5 pt-2 text-[15px] font-bold">
                  {storyCopyFor(lang).ui.readStory}
                  <Icon name="arrow_forward" size={18} className="icon-flip" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="differences">
        <SectionTitle title={m.diffTitle} text={m.diffText} />
        <StudioDifferences lang={lang} />
      </Section>

      {/* 217 The home page's night band, the same on every page that shows Studio's plans. */}
      <StudioPlansBand lang={lang} plans={plans} view={view} contact={contact} id="plans" link={{ href: lp("/pricing"), label: m.allPlans }} />
    </MarketingPage>
  );
}

/**
 * 103R /demo/studio: what a Studio project looks like, apart from the regular
 * demo apps on /demo: Studio's own project types as demo apps to install
 * and try with the demo number (a parcel company, food delivery, rides;
 * 110.5 a live taxi app, a school and an academy with many teachers), 130.49
 * each in its two Signature looks, light and dark (site/studio-looks.tsx),
 * then the editor.
 */
export async function StudioDemoPage({ lang, download }: { lang: Lang; download?: string | string[] }) {
  const [contact, ready, second] = await Promise.all([getVisitorContact(), demoDownloads(), demoSecondDownloads()]);
  const demo = messagesFor(lang).demo;
  const m = messagesFor(lang).studio;
  const alt = screenAltFor(lang);
  const lp = (path: string) => localePath(lang, path);
  return (
    <MarketingPage
      current="demo"
      trail={[
        { name: m.metaTitle, path: "/yallapp-studio" },
        { name: m.demoMetaTitle, path: "/demo/studio" },
      ]}
      eyebrow={m.demoEyebrow}
      title={m.demoTitle}
      intro={m.demoIntro}
      aside={<DeviceFrame screen="food-delivery-sig-a-home-dark" size="md" alt={alt["food-delivery-sig-a-home-dark"]} priority />}
      lang={lang}
    >
      {/* Studio's own project types, as apps to install and try with the demo number. */}
      <Section>
        {download === "unavailable" ? (
          <Notice tone="warn" icon="info" role="status">
            {demo.unavailable}
          </Notice>
        ) : null}
        <DemoSignIn lang={lang} />
      </Section>
      {STUDIO_DEMO_TYPES.map((type, index) => (
        <DemoAppSection key={type} type={type} lang={lang} ready={ready[type] ?? false} secondReady={second[type] ?? false} tinted={index % 2 === 0} />
      ))}

      <Section tinted id="editor">
        <SectionTitle title={m.demoEditorTitle} text={m.demoEditorText} />
        <BrowserFrame screen="studio-editor" path={DASHBOARD_PATHS["studio-editor"]} alt={alt["studio-editor"]} />
        <div className="grid gap-5 [grid-template-columns:repeat(auto-fit,minmax(min(320px,100%),1fr))]">
          <BrowserFrame screen="studio-home" path={DASHBOARD_PATHS["studio-home"]} alt={alt["studio-home"]} />
          <BrowserFrame screen="studio-project" path={DASHBOARD_PATHS["studio-project"]} alt={alt["studio-project"]} />
        </div>
      </Section>

      <Section>
        <SectionTitle title={m.demoTryTitle} text={m.demoTryText} />
        <div className="flex flex-wrap gap-3">
          <AccountLink href={lp("/sign-up")} signedInHref="/studio/new" signedIn={m.start} className={primary}>
            <Icon name="dashboard_customize" size={20} />
            {m.start}
          </AccountLink>
          <WhatsAppLink lines={contact.lines} country={contact.country} className={secondary}>
            <WhatsAppMark size={20} />
            {messagesFor(lang).common.talkWhatsApp}
          </WhatsAppLink>
        </div>
        <div className="flex flex-wrap gap-x-8 gap-y-3">
          <MoreLink href={lp("/yallapp-studio")}>{m.homeLink}</MoreLink>
          <MoreLink href={lp("/demo")}>{m.regularDemos}</MoreLink>
          {/* 106.13 Whole designs by designers, on Studio Market. */}
          <MoreLink href={lp("/templates")}>{templatesText(lang).demoLink}</MoreLink>
        </div>
      </Section>
    </MarketingPage>
  );
}
