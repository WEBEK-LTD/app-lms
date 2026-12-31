import { cache, type ReactNode } from "react";
import Link from "next/link";
import { AccountLink } from "@/components/account-link";
import { WhatsAppMark } from "@/components/brand-marks";
import { BrowserFrame, DASHBOARD_PATHS, DeviceFrame } from "@/components/device-frame";
import { Icon } from "@/components/icon";
import { CheckList, MoreLink, Section, SectionTitle } from "@/components/marketing";
import { QrCode } from "@/components/qr-code";
import { Notice } from "@/components/ui";
import { storyCopyFor } from "@/content/stories";
import { getContact } from "@/lib/contact";
import { WhatsAppLink } from "@/components/whatsapp-link";
import { getStore } from "@/lib/data";
import { downloadableDemos, downloadableSecondApps, listDemoApps } from "@/lib/demo/apps";
import { DEMO_RETENTION_HOURS, DEMO_SIGN_IN, DEMO_SLUGS, DEMO_TYPES, demoKind, FLOWER_SHOP_DEMO, isStoreTemplateDemo, isStudioDemo, STORE_TEMPLATE_DEMOS, STORE_TEMPLATE_LABELS, PREMIUM_ACADEMY_DEMO, STUDIO_DEMO_TYPES, type DemoId } from "@/lib/demo/constants";
import { DEMO_BRANDS, DEMO_SECOND_APP_STEP } from "@/lib/demo/content";
import { staffAppNameOf } from "@/lib/school/staff-app";
import { appUrl } from "@/lib/env";
import { screenFor, screensFor, solution as solutionPage } from "@/lib/marketing";
import { allSolutionsFor, demoGuideFor, kindNameFor, screenAltFor, solutionFor } from "@/lib/marketing-lang";
import { publishedSitePage } from "@/lib/site-editor/published";
import { fillItem } from "@/lib/site-editor/templates";
import { signatureLooksOf } from "@/lib/studio/demo-designs";
import { siteRegularOpen, siteTexts } from "@/lib/studio-only";
import { formatMessage, messagesFor, type Lang } from "@/i18n";
import { localePath } from "@/i18n/paths";
import { shownDemo } from "./demo-of-kind";
import { otherLookKeys, StudioLooks } from "./studio-looks";
import { optionalText, PageTitleBand, type PageSection, type PageSectionProps } from "./marketing-frame";
import { STORIES } from "./story/stories";
import { STORY_IDS, storyPath, type StoryId } from "./story/types";
import { STUDIO_BUTTONS } from "./studio-sections";
import { templatesText } from "./templates-text";

/**
 * 281 The demo pages' sections (/demo, roadmap 16, and 103R /demo/studio),
 * each on its own: the pages in code show them in their order with their
 * built-in texts (src/site/demo.tsx, src/site/studio.tsx), and the site
 * editor's widgets are these same sections, their texts changed where the
 * team changed them (lib/site-editor/products.ts). The demo apps, what to
 * try in each, their screens, looks and downloads stay where they are.
 */

/** 285.7 The demo apps, read once for a page. */
const demoApps = cache(async () => listDemoApps(await getStore()));

async function downloads(): Promise<Partial<Record<DemoId, boolean>>> {
  try {
    return await downloadableDemos(await getStore(), await demoApps());
  } catch {
    // Without the database (as during a build) every demo shows "Coming soon".
    return {};
  }
}

/** Which demo apps can be downloaded now (also for /demo/studio). */
export const demoDownloads = downloads;

/** 112.3 Which Studio demos' couriers' or drivers' apps can be downloaded now. */
export async function demoSecondDownloads(): Promise<Partial<Record<DemoId, boolean>>> {
  try {
    return await downloadableSecondApps(await getStore(), await demoApps());
  } catch {
    return {};
  }
}

/** 281 The sign-in box's words, from the site editor; the site's own when left out. */
export type SignInWords = { title: ReactNode; text: ReactNode; shared: ReactNode };

/** How to sign in to every demo app: the shared number and code (also on /demo/studio). */
export function DemoSignIn({ lang, words }: { lang: Lang; words?: SignInWords }) {
  const m = messagesFor(lang).demo;
  return (
    <div className="flex flex-wrap items-start gap-8 rounded-[20px] border border-line bg-sand p-6 sm:p-8">
      <div className="flex min-w-0 flex-[1_1_320px] flex-col gap-3">
        <h2 className="m-0 text-[26px] font-extrabold tracking-[-0.5px]">{words ? words.title : m.signInTitle}</h2>
        <p className="m-0 text-[16px] leading-relaxed text-ink-4">{words ? words.text : m.signInText}</p>
        <p className="m-0 text-[15px] leading-relaxed text-ink-4">{words ? words.shared : formatMessage(lang, m.sharedText, { hours: DEMO_RETENTION_HOURS })}</p>
      </div>
      <dl className="m-0 grid flex-[1_1_260px] gap-3">
        <div className="flex flex-col gap-1 rounded-2xl bg-white p-5">
          <dt className="text-sm font-semibold text-muted">{m.phone}</dt>
          <dd className="m-0 text-[24px] font-extrabold tracking-[0.5px]" data-testid="demo-phone" dir="ltr">
            {DEMO_SIGN_IN.display}
          </dd>
        </div>
        <div className="flex flex-col gap-1 rounded-2xl bg-white p-5">
          <dt className="text-sm font-semibold text-muted">{m.code}</dt>
          <dd className="m-0 text-[24px] font-extrabold tracking-[2px]" data-testid="demo-code" dir="ltr">
            {DEMO_SIGN_IN.code}
          </dd>
        </div>
      </dl>
    </div>
  );
}

/** What a demo app is, as its part calls it and the list of them does. */
function demoLabel(type: DemoId): string {
  const kind = demoKind(type);
  // 115.15 A kind whose own name stays off public pages has its demo's name.
  // 123 The premium academy is a template's demo: its own name.
  // 131.20 Leqaa too: a flower shop.
  return type === PREMIUM_ACADEMY_DEMO ? "Premium academy" : type === FLOWER_SHOP_DEMO ? "Flower shop" : isStoreTemplateDemo(type) ? STORE_TEMPLATE_LABELS[type] : (kind.demo?.name ?? kind.name);
}

/** 299.11 The story told with a demo (site/story/stories.ts), if there is one. */
const demoStory = (type: DemoId): StoryId | null => STORY_IDS.find((id) => (STORIES[id].demos as readonly DemoId[]).includes(type)) ?? null;

/** A demo's icon: its kind's; 299.11 each of the shops, all of one kind, its story's own. */
function demoIcon(type: DemoId) {
  const story = isStoreTemplateDemo(type) ? demoStory(type) : null;
  return story ? STORIES[story].icon : demoKind(type).marketing.icon;
}

/** 281 A demo app's section's words, from the site editor; the site's own when left out. 299.11 `install` stands for `scan` on a phone, which has no code to scan. */
export type DemoAppWords = { whatToTry: ReactNode; download: ReactNode; scan: ReactNode; install: ReactNode; comingSoon: ReactNode; onItsWay: ReactNode };

/** 299.11 What only a part of /demo/studio says: the button that opens the app's looks ("{count}") and the link to its story; `iphone` when the page has its part for an iPhone. */
export type StudioDemoWords = { looks: string; story: ReactNode; iphone: boolean };

/** One demo app: what it is, what to try, its download (or "coming soon") and its screens (also on /demo/studio); 130.49 a Studio demo's other looks, light and dark, under them, 299.11 folded under one button. */
export function DemoAppSection({ type, lang, ready, tinted, secondReady = false, words, studio }: { type: DemoId; lang: Lang; ready: boolean; tinted: boolean; secondReady?: boolean; words?: DemoAppWords; studio?: StudioDemoWords }) {
  const base = appUrl().replace(/\/+$/, "");
  const m = messagesFor(lang).demo;
  const t = words ?? demoAppWords(lang);
  const alt = screenAltFor(lang);
  const own = demoGuideFor(lang, type);
  // 112.3 A Studio demo's couriers' or drivers' own app (116 or its staff app), once it can be downloaded: its step and its download.
  const step = DEMO_SECOND_APP_STEP[type];
  const staff = type === "school" || type === "instructors";
  const secondName = step ? (staff ? staffAppNameOf({ appName: DEMO_BRANDS[type].appName }) : `${DEMO_BRANDS[type].appName} ${type === "rides" || type === "taxi" ? "Driver" : "Courier"}`) : null;
  const second = step && secondName && secondReady && ready ? secondName : null;
  const guide = second && step ? { ...own, tryThis: own.tryThis.map((line, i) => (i === step.index ? formatMessage(lang, step.text[lang], { app: second }) : line)) } : own;
  const brand = DEMO_BRANDS[type];
  const slug = DEMO_SLUGS[type];
  const kind = demoKind(type);
  const href = `${base}/demo/download/${slug}`;
  const label = demoLabel(type);
  // 115.15 Its solution page by the demo's slug, for a kind whose own name stays off public pages.
  const solution = allSolutionsFor(lang).find((s) => s.demoSlug === slug && s.kind === kind.id) ?? solutionFor(lang, kind.marketing.slug);
  const page = solution && solutionPage(solution.id) ? solution.id : solutionPage(kind.marketing.slug) ? kind.marketing.slug : null;
  const story = studio ? demoStory(type) : null;
  const more = "flex items-center gap-1.5 self-start font-bold text-midnight no-underline hover:underline";
  // 278 A demo with no Signature looks (Majd Motors) has none to open.
  const looks = studio && isStudioDemo(type) && signatureLooksOf(type).length ? otherLookKeys(type) : [];
  return (
    <Section id={slug} tinted={tinted}>
      <div className="flex flex-wrap items-start gap-10" aria-labelledby={`h-${slug}`} role="group">
        <div className="flex min-w-0 flex-[1_1_420px] flex-col gap-6">
          <div className="flex flex-col gap-2.5">
            <span className="flex items-center gap-2 text-[13px] font-bold tracking-[1px] text-accent uppercase">
              <Icon name={demoIcon(type)} size={20} />
              {kindNameFor(lang, label)}
            </span>
            <h2 id={`h-${slug}`} className="m-0 text-[28px] font-extrabold tracking-[-0.5px] sm:text-[34px]">
              {brand.appName}
            </h2>
            <p className="m-0 text-[17px] leading-relaxed text-ink-4">{guide.summary}</p>
          </div>
          <div className="flex flex-col gap-3">
            <h3 className="m-0 text-lg font-bold">{t.whatToTry}</h3>
            <CheckList items={guide.tryThis} />
          </div>
          {ready ? (
            <div className="flex flex-wrap items-center gap-5">
              {/* 299.11 Not on a phone, which can't scan its own screen: the button beside it is the same address. */}
              <span className="max-sm:hidden">
                <QrCode value={href} label={formatMessage(lang, m.qrLabel, { app: brand.appName })} />
              </span>
              <div className="flex flex-col gap-2.5">
                <a
                  href={`/demo/download/${slug}`}
                  className="flex min-h-[50px] items-center py-2 leading-snug gap-2.5 self-start rounded-xl bg-midnight px-[22px] text-base font-bold text-white no-underline hover:bg-ink-3 hover:text-white"
                >
                  <Icon name="android" size={22} />
                  {t.download}
                </a>
                <span className="max-w-[300px] text-sm text-muted max-sm:hidden">{t.scan}</span>
                <span className="max-w-[300px] text-sm text-muted sm:hidden">{t.install}</span>
                {/* 299.11 What the app asks for, here too: the list of the apps leads past the page's box about signing in. */}
                {studio ? (
                  <div className="flex flex-col gap-1 text-sm text-muted" data-demo-account="">
                    <span>{m.signInTitle}</span>
                    <dl className="m-0 flex flex-wrap gap-x-5 gap-y-1">
                      {[
                        [m.phone, DEMO_SIGN_IN.display],
                        [m.code, DEMO_SIGN_IN.code],
                      ].map(([name, value]) => (
                        <div key={name} className="flex gap-1.5">
                          <dt>{name}</dt>
                          <dd className="m-0 font-bold text-midnight" dir="ltr">
                            {value}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                ) : null}
                {second ? (
                  <a href={`/demo/download/${slug}?app=second`} className="flex items-center gap-2 self-start font-bold text-midnight" data-second-download="">
                    <Icon name={staff ? "groups" : type === "rides" || type === "taxi" ? "local_taxi" : "two_wheeler"} size={20} />
                    {formatMessage(lang, m.downloadSecond, { app: second })}
                  </a>
                ) : null}
                {studio?.iphone ? (
                  <a href="#iphone" className="flex items-center gap-2 self-start font-bold text-midnight">
                    <Icon name="phone_iphone" size={20} />
                    {m.iphoneTitle}
                  </a>
                ) : null}
              </div>
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-3">
              <span
                className="flex min-h-[50px] items-center py-2 leading-snug gap-2.5 self-start rounded-xl border border-line-strong bg-white px-[22px] text-base font-bold text-muted"
                aria-disabled="true"
              >
                <Icon name="hourglass_top" size={22} />
                <span>{t.comingSoon}</span>
              </span>
              <span className="text-sm text-muted">{t.onItsWay}</span>
            </div>
          )}
          {/* Its story (299.11) and its solution page, when it has one. */}
          {story ? (
            <Link href={localePath(lang, storyPath(story))} className={more} data-demo-story={story}>
              {studio?.story}
              <Icon name="arrow_forward" size={20} />
            </Link>
          ) : null}
          {page ? (
            <Link href={localePath(lang, `/solutions/${page}`)} className={more}>
              {lang === "en" ? `About ${label.toLowerCase()} apps` : formatMessage(lang, m.about, { apps: solution?.apps ?? label })}
              <Icon name="arrow_forward" size={20} />
            </Link>
          ) : null}
        </div>
        <div className="flex min-w-0 flex-[1_1_320px] flex-wrap justify-center gap-5">
          {screensFor(guide.screens, lang).map((screen) => (
            <DeviceFrame key={screen} screen={screen} size="sm" alt={alt[screen]} />
          ))}
        </div>
      </div>
      {/* 130.49 The demo's own look by day is above, its home first: its night and the other looks by day and by night. 299.11 Folded: their pictures (lazy) load once opened. */}
      {studio && looks.length && isStudioDemo(type) ? (
        <details className="group" data-more-looks={slug}>
          <summary className={`${STUDIO_BUTTONS.secondary} w-fit cursor-pointer list-none [&::-webkit-details-marker]:hidden`}>
            <Icon name="palette" size={22} className="text-accent" />
            {fillItem(studio.looks, { count: String(looks.length) })}
            <Icon name="expand_more" size={22} className="transition-transform group-open:rotate-180" />
          </summary>
          <StudioLooks id={type} lang={lang} keys={looks} className="mt-5" />
        </details>
      ) : null}
    </Section>
  );
}

/* ===== /demo ===== */

export async function DemoTitle({ lang, w, v }: PageSectionProps) {
  const m = messagesFor(lang).demo;
  const alt = screenAltFor(lang);
  // 323 Studio's own academy while the regular editor isn't offered.
  const screen = screenFor((await siteRegularOpen()) ? "academy-home" : "premium-home", lang);
  // 299.7 Near the top: what a visitor with an iPhone does, and Studio's demos.
  const links = (
    <>
      <MoreLink href="#iphone">{m.iphoneTitle}</MoreLink>
      <MoreLink href={localePath(lang, "/demo/studio")}>{m.studioLink}</MoreLink>
    </>
  );
  return <PageTitleBand w={w} v={v} links={links} aside={<DeviceFrame screen={screen} size="md" alt={alt[screen]} priority />} />;
}

/** The note after a download that isn't there (`?download=unavailable`), and how to sign in. */
function signIn({ lang, w, params }: PageSectionProps) {
  return (
    <Section>
      {params?.download === "unavailable" ? (
        <Notice tone="warn" icon="info" role="status">
          {messagesFor(lang).demo.unavailable}
        </Notice>
      ) : null}
      <DemoSignIn lang={lang} words={{ title: w("title"), text: w("text"), shared: w("shared") }} />
    </Section>
  );
}

export const DemoSignInSection = signIn;

const appWords = (w: PageSectionProps["w"]): DemoAppWords => ({ whatToTry: w("whatToTry"), download: w("download"), scan: w("scan"), install: w("install"), comingSoon: w("comingSoon"), onItsWay: w("onItsWay") });

/**
 * The regular apps' demos, each with its download (Admin › Demo apps); 299.7 those that can be downloaded first.
 * 323 While the regular editor isn't offered, one of each kind: Studio's own where it has one (./demo-of-kind.ts).
 */
export async function DemoApps({ lang, w }: PageSectionProps) {
  const [ready, regular] = await Promise.all([downloads(), siteRegularOpen()]);
  const types = (regular ? [...DEMO_TYPES] : DEMO_TYPES.map(shownDemo)).sort((a, b) => Number(ready[b] ?? false) - Number(ready[a] ?? false));
  return types.map((type, index) => <DemoAppSection key={type} type={type} lang={lang} ready={ready[type] ?? false} tinted={index % 2 === 0} words={appWords(w)} />);
}

/** What a visitor with an iPhone does (299.11 also on /demo/studio, where each app's part leads to it). */
export async function DemoIphone(props: PageSectionProps) {
  const { w } = props;
  const contact = await getContact();
  return (
    <Section id="iphone">
      <SectionTitle title={w("title")} text={optionalText(props, "text")} />
      <WhatsAppLink
        lines={contact.lines}
        className="flex min-h-[50px] items-center py-2 leading-snug gap-2.5 self-start rounded-xl bg-midnight px-[22px] text-base font-bold text-white no-underline hover:bg-ink-3 hover:text-white"
      >
        <Icon name="phone_iphone" size={20} />
        {w("button")}
      </WhatsAppLink>
    </Section>
  );
}

/* ===== /demo/studio ===== */

export function DemoStudioTitle({ lang, w, v }: PageSectionProps) {
  const alt = screenAltFor(lang);
  return <PageTitleBand w={w} v={v} aside={<DeviceFrame screen="food-delivery-sig-a-home-dark" size="md" alt={alt["food-delivery-sig-a-home-dark"]} priority />} />;
}

/** 299.11 Every app of the page by its name and what it is, each leading to its own part. */
export function DemoStudioList(props: PageSectionProps) {
  const { lang, w } = props;
  return (
    <Section>
      <SectionTitle title={w("title")} text={optionalText(props, "text")} />
      <ul className="m-0 grid list-none grid-cols-2 gap-2 p-0 sm:grid-cols-3 sm:gap-3 lg:grid-cols-4" data-demo-list="">
        {STUDIO_DEMO_TYPES.map((type) => (
          <li key={type} className="flex min-w-0">
            <a href={`#${DEMO_SLUGS[type]}`} className="flex min-w-0 flex-1 items-center gap-2.5 rounded-xl border border-line bg-white px-3 py-2.5 text-midnight no-underline transition-colors hover:border-midnight/40 hover:text-midnight sm:px-4 sm:py-3">
              <Icon name={demoIcon(type)} size={22} className="flex-none text-accent" />
              <span className="flex min-w-0 flex-col">
                <span className="text-[15px] leading-snug font-bold">{DEMO_BRANDS[type].appName}</span>
                <span className="text-[13px] leading-snug text-muted">{kindNameFor(lang, demoLabel(type))}</span>
              </span>
            </a>
          </li>
        ))}
      </ul>
    </Section>
  );
}

/** Studio's own project types, as apps to install and try with the demo number. */
export async function DemoStudioApps({ lang, w, v }: PageSectionProps) {
  const [ready, second, doc] = await Promise.all([downloads(), demoSecondDownloads(), publishedSitePage("demo-studio")]);
  // 299.11 A page published in the site editor before it had the part for an iPhone has nothing to lead to.
  const iphone = !doc || doc.sections.some((section) => section.type === "demoIphone");
  const studio = { looks: v("looks"), story: w("story"), iphone };
  return STUDIO_DEMO_TYPES.map((type, index) => (
    <DemoAppSection key={type} type={type} lang={lang} ready={ready[type] ?? false} secondReady={second[type] ?? false} tinted={index % 2 === 0} words={appWords(w)} studio={studio} />
  ));
}

export async function DemoStudioEditor(props: PageSectionProps) {
  const { lang, w } = props;
  const { open } = await siteTexts(lang);
  const alt = screenAltFor(lang);
  return (
    <Section tinted id="editor">
      <SectionTitle title={w("title")} text={optionalText(props, "text")} />
      <BrowserFrame screen="studio-editor" lang={lang} path={DASHBOARD_PATHS["studio-editor"]} alt={alt["studio-editor"]} />
      <div className="grid gap-5 [grid-template-columns:repeat(auto-fit,minmax(min(320px,100%),1fr))]">
        {/* 323 In its picture Studio's home stands beside the regular apps, with a line on their plans. */}
        {open ? <BrowserFrame screen="studio-home" lang={lang} path={DASHBOARD_PATHS["studio-home"]} alt={alt["studio-home"]} /> : null}
        <BrowserFrame screen="studio-project" lang={lang} path={DASHBOARD_PATHS["studio-project"]} alt={alt["studio-project"]} />
      </div>
    </Section>
  );
}

/** Start a project, or ask on WhatsApp (the number follows the visitor's country). */
export async function DemoStudioTry(props: PageSectionProps) {
  const { lang, w, v } = props;
  const contact = await getContact();
  const lp = (path: string) => localePath(lang, path);
  return (
    <Section>
      <SectionTitle title={w("title")} text={optionalText(props, "text")} />
      <div className="flex flex-wrap gap-3">
        <AccountLink href={lp("/sign-up")} signedInHref="/studio/new" signedIn={v("start")} className={STUDIO_BUTTONS.primary}>
          <Icon name="dashboard_customize" size={20} />
          {w("start")}
        </AccountLink>
        <WhatsAppLink lines={contact.lines} className={STUDIO_BUTTONS.secondary}>
          <WhatsAppMark size={20} />
          {w("whatsapp")}
        </WhatsAppLink>
      </div>
      <div className="flex flex-wrap gap-x-8 gap-y-3">
        <MoreLink href={lp("/yallapp-studio")}>{w("studioLink")}</MoreLink>
        <MoreLink href={lp("/demo")}>{w("demosLink")}</MoreLink>
        {/* 106.13 Whole designs by designers, on Studio Market. */}
        <MoreLink href={lp("/templates")}>{w("templatesLink")}</MoreLink>
      </div>
    </Section>
  );
}

/* ===== The editor's widgets ===== */

/** 281 The two pages' sections by the editor's widget (lib/site-editor/products.ts). */
export const DEMO_SECTION_COMPONENTS: Record<string, PageSection> = {
  demoTitle: DemoTitle,
  demoSignIn: DemoSignInSection,
  demoApps: DemoApps,
  demoIphone: DemoIphone,
  demoStudioTitle: DemoStudioTitle,
  demoStudioList: DemoStudioList,
  demoStudioSignIn: DemoSignInSection,
  demoStudioApps: DemoStudioApps,
  demoStudioEditor: DemoStudioEditor,
  demoStudioTry: DemoStudioTry,
};

function signInWords(lang: Lang) {
  const m = messagesFor(lang).demo;
  return { title: m.signInTitle, text: m.signInText, shared: formatMessage(lang, m.sharedText, { hours: DEMO_RETENTION_HOURS }) };
}

function demoAppWords(lang: Lang) {
  const m = messagesFor(lang).demo;
  return { whatToTry: m.whatToTry, download: m.download, scan: m.scan, install: m.install, comingSoon: m.comingSoon, onItsWay: m.onItsWay };
}

function iphoneWords(lang: Lang) {
  const m = messagesFor(lang).demo;
  return { title: m.iphoneTitle, text: m.iphoneText, button: m.iphoneButton };
}

/** /demo's built-in texts in a language, by widget and field: the site's own words. */
export async function demoWords(lang: Lang): Promise<Record<string, Record<string, string>>> {
  const m = (await siteTexts(lang)).m.demo;
  return {
    demoTitle: { eyebrow: m.eyebrow, title: m.title, intro: formatMessage(lang, m.intro, { studio: STUDIO_DEMO_TYPES.length }) },
    demoSignIn: signInWords(lang),
    demoApps: demoAppWords(lang),
    demoIphone: iphoneWords(lang),
  };
}

/** /demo/studio's built-in texts in a language, by widget and field: the site's own words. */
export async function demoStudioWords(lang: Lang): Promise<Record<string, Record<string, string>>> {
  const { m: all } = await siteTexts(lang);
  const m = all.studio;
  // 299.11 Counted, so another demo needs no new words.
  const count = STUDIO_DEMO_TYPES.length;
  const shops = Object.keys(STORE_TEMPLATE_DEMOS).length;
  return {
    demoStudioTitle: { eyebrow: m.demoEyebrow, title: m.demoTitle, intro: formatMessage(lang, m.demoIntro, { count, shops }) },
    demoStudioList: { title: formatMessage(lang, m.demoListTitle, { count }), text: m.demoListText },
    demoStudioSignIn: signInWords(lang),
    demoIphone: iphoneWords(lang),
    demoStudioApps: { ...demoAppWords(lang), looks: m.demoLooks, story: storyCopyFor(lang).ui.readStory },
    demoStudioEditor: { title: m.demoEditorTitle, text: m.demoEditorText },
    demoStudioTry: { title: m.demoTryTitle, text: m.demoTryText, start: m.start, whatsapp: all.common.talkWhatsApp, studioLink: m.homeLink, demosLink: m.regularDemos, templatesLink: templatesText(lang).demoLink },
  };
}
