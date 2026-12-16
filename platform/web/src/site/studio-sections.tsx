import Link from "next/link";
import { AccountLink } from "@/components/account-link";
import { BrowserFrame, DASHBOARD_PATHS, DeviceFrame } from "@/components/device-frame";
import { Icon } from "@/components/icon";
import type { IconName } from "@/components/icon-names";
import { Chip, FeatureIcon, MoreLink, Section, SectionTitle } from "@/components/marketing";
import { StudioDifferences } from "@/components/studio-marketing";
import { StudioHeroVideo } from "@/components/studio-hero-video";
import { kindById } from "@/lib/app/kinds";
import { visitorPriceView } from "@/lib/billing/display";
import { getVisitorContact } from "@/lib/contact";
import { getStore } from "@/lib/data";
import { effectivePlans } from "@/lib/entitlements";
import { planFor, screenAltFor, solutionsFor } from "@/lib/marketing-lang";
import type { AppScreen } from "@/lib/marketing";
import { plansForSale } from "@/lib/plans";
import { messagesFor, type Lang } from "@/i18n";
import { type StudioDemoId } from "@/lib/demo/constants";
import { DEMO_BRANDS } from "@/lib/demo/content";
import { localePath } from "@/i18n/paths";
import { storyCopyFor } from "@/content/stories";
import { storyLinks } from "@/site/story/links";
import { lookCaption, lookScreen, type LookShotKey } from "@/site/studio-looks";
import { StudioPlansBand } from "@/site/studio-plans-band";
import { optionalText, PageTitleBand, type PageSection, type PageSectionProps } from "./marketing-frame";

/**
 * 281 Yallapp Studio's page's sections (103R /yallapp-studio), each on its
 * own: the page in code shows them in their order with their built-in
 * texts (src/site/studio.tsx), and the site editor's widgets are these same
 * sections, their texts changed where the team changed them
 * (lib/site-editor/products.ts). Studio's kinds, its demos' looks, its
 * stories and its plans stay where they are.
 */

const primary = "flex h-[50px] items-center gap-2.5 rounded-xl bg-midnight px-[22px] text-base font-bold text-white no-underline hover:bg-ink-3 hover:text-white";
const secondary = "flex h-[50px] items-center gap-2 rounded-xl border border-line-button bg-white px-[22px] text-base font-semibold text-midnight no-underline hover:border-midnight hover:text-midnight";

/** The buttons' look, for the Studio demo's page too. */
export const STUDIO_BUTTONS = { primary, secondary };

/** The Studio plans the team offers, in the page's language, and the visitor's price view. */
export async function studioPlans(lang: Lang) {
  const store = await getStore();
  const [all, view] = await Promise.all([effectivePlans(store), visitorPriceView(store)]);
  return { plans: plansForSale(all, "studio").map((plan) => planFor(lang, plan)), view };
}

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

export function StudioTitle({ lang, w, v }: PageSectionProps) {
  const m = messagesFor(lang).studio;
  return <PageTitleBand w={w} v={v} aside={<StudioHeroVideo {...studioVideo(lang)} label={m.videoLabel} soundOn={m.videoSoundOn} soundOff={m.videoSoundOff} play={m.videoPlay} />} />;
}

export function StudioEditor(props: PageSectionProps) {
  const { lang, w, v } = props;
  const alt = screenAltFor(lang);
  const lp = (path: string) => localePath(lang, path);
  const elements: { icon: IconName; text: string }[] = [
    { icon: "view_agenda", text: "el1" },
    { icon: "photo_library", text: "el2" },
    { icon: "view_carousel", text: "el3" },
    { icon: "widgets", text: "el4" },
    { icon: "dark_mode", text: "el5" },
    { icon: "touch_app", text: "el6" },
    { icon: "dashboard_customize", text: "el7" },
    { icon: "layers", text: "el8" },
  ];
  return (
    <Section>
      <div className="flex flex-wrap gap-3">
        <AccountLink href={lp("/sign-up")} signedInHref="/studio/new" signedIn={v("start")} className={primary}>
          <Icon name="dashboard_customize" size={20} />
          {w("start")}
        </AccountLink>
        <Link href={lp("/demo/studio")} className={secondary}>
          {w("seeDemo")}
          <Icon name="arrow_forward" size={20} />
        </Link>
      </div>
      <SectionTitle title={w("title")} text={optionalText(props, "text")} />
      <BrowserFrame screen="studio-editor" path={DASHBOARD_PATHS["studio-editor"]} alt={alt["studio-editor"]} />
      <div className="flex flex-col gap-5">
        <h3 className="m-0 text-xl font-bold">{w("elementsTitle")}</h3>
        <ul className="m-0 grid list-none gap-4 p-0 [grid-template-columns:repeat(auto-fit,minmax(min(250px,100%),1fr))]">
          {elements.map((el) => (
            <li key={`${el.text}:${v(el.text)}`} className="flex items-center gap-3.5 rounded-2xl border border-line bg-white p-4 text-[15px] font-semibold">
              <FeatureIcon name={el.icon} />
              {w(el.text)}
            </li>
          ))}
        </ul>
      </div>
    </Section>
  );
}

export function StudioApps(props: PageSectionProps) {
  const { lang, w } = props;
  const alt = screenAltFor(lang);
  const lp = (path: string) => localePath(lang, path);
  return (
    <Section tinted id="apps">
      <SectionTitle title={w("title")} text={optionalText(props, "text")} />
      <div className="flex flex-wrap justify-center gap-x-5 gap-y-8">
        {STUDIO_SHOWCASE.map(({ demo, key }) => {
          const screen = lookScreen(demo, key)!;
          return <DeviceFrame key={screen} screen={screen} size="sm" caption={`${DEMO_BRANDS[demo].appName} · ${lookCaption(lang, key)}`} alt={alt[screen]} />;
        })}
      </div>
      <MoreLink href={lp("/demo/studio")}>{w("link")}</MoreLink>
    </Section>
  );
}

/**
 * 103R Project types only Studio makes (104 delivery companies; 105 food delivery, rides, live taxis, academies
 * with many teachers, schools and universities), and every kind of app.
 */
export function StudioKinds(props: PageSectionProps) {
  const { lang, w } = props;
  const m = messagesFor(lang).studio;
  const alt = screenAltFor(lang);
  const lp = (path: string) => localePath(lang, path);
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
    <Section id="kinds">
      <SectionTitle title={w("title")} text={optionalText(props, "text")} />
      <div className="grid gap-5 [grid-template-columns:repeat(auto-fit,minmax(min(340px,100%),1fr))]">
        {onlyStudio.map((kind) => (
          <div key={kind.title} className="flex flex-wrap gap-6 rounded-[20px] border border-line bg-white p-6 sm:p-7" data-studio-only="">
            <div className="flex min-w-0 flex-[1_1_240px] flex-col gap-3">
              <span className="flex items-center gap-1.5 self-start rounded-full bg-midnight px-3 py-1 text-xs font-bold text-white">
                <Icon name="star" size={14} filled className="text-ember" />
                {w("badge")}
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
        <h3 className="m-0 text-lg font-bold">{w("everyKind")}</h3>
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
  );
}

/** The Studio story pages: a day with each bundle. */
export function StudioStories(props: PageSectionProps) {
  const { lang, w } = props;
  return (
    <Section tinted id="stories">
      <SectionTitle title={w("title")} text={optionalText(props, "text")} />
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
                {w("read")}
                <Icon name="arrow_forward" size={18} className="icon-flip" />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </Section>
  );
}

export function StudioDifferencesSection(props: PageSectionProps) {
  const { lang, w } = props;
  return (
    <Section id="differences">
      <SectionTitle title={w("title")} text={optionalText(props, "text")} />
      <StudioDifferences lang={lang} />
    </Section>
  );
}

/** 217 The home page's night band, the same on every page that shows Studio's plans. */
export async function StudioPlansSection({ lang, w }: PageSectionProps) {
  const [contact, { plans, view }] = await Promise.all([getVisitorContact(), studioPlans(lang)]);
  return <StudioPlansBand lang={lang} plans={plans} view={view} contact={contact} id="plans" head={{ title: w("title"), text: w("text") }} link={{ href: localePath(lang, "/pricing"), label: w("link") }} />;
}

/** 281 The page's sections by the editor's widget (lib/site-editor/products.ts). */
export const STUDIO_SECTION_COMPONENTS: Record<string, PageSection> = {
  studioTitle: StudioTitle,
  studioEditor: StudioEditor,
  studioApps: StudioApps,
  studioKinds: StudioKinds,
  studioStories: StudioStories,
  studioDifferences: StudioDifferencesSection,
  studioPlans: StudioPlansSection,
};

/** The page's built-in texts in a language, by widget and field: the site's own words. */
export async function studioWords(lang: Lang): Promise<Record<string, Record<string, string>>> {
  const m = messagesFor(lang).studio;
  const ui = storyCopyFor(lang).ui;
  return {
    studioTitle: { eyebrow: m.eyebrow, title: m.title, intro: m.intro },
    studioEditor: { start: m.start, seeDemo: m.seeDemo, title: m.editorTitle, text: m.editorText, elementsTitle: m.elementsTitle, el1: m.el1, el2: m.el2, el3: m.el3, el4: m.el4, el5: m.el5, el6: m.el6, el7: m.el7, el8: m.el8 },
    studioApps: { title: m.appsTitle, text: m.appsText, link: m.seeDemo },
    studioKinds: { title: m.kindsTitle, text: m.kindsText, badge: m.onlyStudio, everyKind: m.everyKind },
    studioStories: { title: ui.fromStudioTitle, text: ui.fromStudioText, read: ui.readStory },
    studioDifferences: { title: m.diffTitle, text: m.diffText },
    studioPlans: { title: m.plansTitle, text: m.plansText, link: m.allPlans },
  };
}
