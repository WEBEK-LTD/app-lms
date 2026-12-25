import { cache, type ReactNode } from "react";
import Link from "next/link";
import { AccountLink } from "@/components/account-link";
import { WhatsAppMark } from "@/components/brand-marks";
import { BrowserFrame, DASHBOARD_PATHS, DeviceFrame } from "@/components/device-frame";
import { Icon } from "@/components/icon";
import { CheckList, MoreLink, Section, SectionTitle } from "@/components/marketing";
import { QrCode } from "@/components/qr-code";
import { Notice } from "@/components/ui";
import { getContact } from "@/lib/contact";
import { WhatsAppLink } from "@/components/whatsapp-link";
import { getStore } from "@/lib/data";
import { downloadableDemos, downloadableSecondApps, listDemoApps } from "@/lib/demo/apps";
import { DEMO_RETENTION_HOURS, DEMO_SIGN_IN, DEMO_SLUGS, DEMO_TYPES, demoKind, FLOWER_SHOP_DEMO, isStoreTemplateDemo, isStudioDemo, STORE_TEMPLATE_LABELS, PREMIUM_ACADEMY_DEMO, STUDIO_DEMO_TYPES, type DemoId } from "@/lib/demo/constants";
import { DEMO_BRANDS, DEMO_SECOND_APP_STEP } from "@/lib/demo/content";
import { staffAppNameOf } from "@/lib/school/staff-app";
import { appUrl } from "@/lib/env";
import { solution as solutionPage } from "@/lib/marketing";
import { allSolutionsFor, demoGuideFor, kindNameFor, screenAltFor, solutionFor } from "@/lib/marketing-lang";
import { formatMessage, messagesFor, type Lang } from "@/i18n";
import { localePath } from "@/i18n/paths";
import { otherLookKeys, StudioLooks } from "./studio-looks";
import { optionalText, PageTitleBand, type PageSection, type PageSectionProps } from "./marketing-frame";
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

/** 281 A demo app's section's words, from the site editor; the site's own when left out. */
export type DemoAppWords = { whatToTry: ReactNode; download: ReactNode; scan: ReactNode; comingSoon: ReactNode; onItsWay: ReactNode };

/** One demo app: what it is, what to try, its download (or "coming soon") and its screens (also on /demo/studio); 130.49 a Studio demo's two looks, light and dark, under them. */
export function DemoAppSection({ type, lang, ready, tinted, secondReady = false, words }: { type: DemoId; lang: Lang; ready: boolean; tinted: boolean; secondReady?: boolean; words?: DemoAppWords }) {
  const base = appUrl().replace(/\/+$/, "");
  const m = messagesFor(lang).demo;
  const t = words ?? { whatToTry: m.whatToTry, download: m.download, scan: m.scan, comingSoon: m.comingSoon, onItsWay: m.onItsWay };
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
  // 115.15 A kind whose own name stays off public pages has its demo's name, and its solution page by the demo's slug.
  // 123 The premium academy is a template's demo: its own name.
  // 131.20 Leqaa too: a flower shop.
  const label = type === PREMIUM_ACADEMY_DEMO ? "Premium academy" : type === FLOWER_SHOP_DEMO ? "Flower shop" : isStoreTemplateDemo(type) ? STORE_TEMPLATE_LABELS[type] : (kind.demo?.name ?? kind.name);
  const solution = allSolutionsFor(lang).find((s) => s.demoSlug === slug && s.kind === kind.id) ?? solutionFor(lang, kind.marketing.slug);
  const page = solution && solutionPage(solution.id) ? solution.id : solutionPage(kind.marketing.slug) ? kind.marketing.slug : null;
  return (
    <Section id={slug} tinted={tinted}>
      <div className="flex flex-wrap items-start gap-10" aria-labelledby={`h-${slug}`} role="group">
        <div className="flex min-w-0 flex-[1_1_420px] flex-col gap-6">
          <div className="flex flex-col gap-2.5">
            <span className="flex items-center gap-2 text-[13px] font-bold tracking-[1px] text-accent uppercase">
              <Icon name={kind.marketing.icon} size={20} />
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
              <QrCode value={href} label={formatMessage(lang, m.qrLabel, { app: brand.appName })} />
              <div className="flex flex-col gap-2.5">
                <a
                  href={`/demo/download/${slug}`}
                  className="flex h-[50px] items-center gap-2.5 self-start rounded-xl bg-midnight px-[22px] text-base font-bold text-white no-underline hover:bg-ink-3 hover:text-white"
                >
                  <Icon name="android" size={22} />
                  {t.download}
                </a>
                <span className="max-w-[300px] text-sm text-muted">{t.scan}</span>
                {second ? (
                  <a href={`/demo/download/${slug}?app=second`} className="flex items-center gap-2 self-start font-bold text-midnight" data-second-download="">
                    <Icon name={staff ? "groups" : type === "rides" || type === "taxi" ? "local_taxi" : "two_wheeler"} size={20} />
                    {formatMessage(lang, m.downloadSecond, { app: second })}
                  </a>
                ) : null}
              </div>
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-3">
              <span
                className="flex h-[50px] items-center gap-2.5 self-start rounded-xl border border-line-strong bg-white px-[22px] text-base font-bold text-muted"
                aria-disabled="true"
              >
                <Icon name="hourglass_top" size={22} />
                <span>{t.comingSoon}</span>
              </span>
              <span className="text-sm text-muted">{t.onItsWay}</span>
            </div>
          )}
          {/* Its solution page, when it has one. */}
          {page ? (
            <Link href={localePath(lang, `/solutions/${page}`)} className="flex items-center gap-1.5 self-start font-bold text-midnight no-underline hover:underline">
              {lang === "en" ? `About ${label.toLowerCase()} apps` : formatMessage(lang, m.about, { apps: solution?.apps ?? label })}
              <Icon name="arrow_forward" size={20} />
            </Link>
          ) : null}
        </div>
        <div className="flex min-w-0 flex-[1_1_320px] flex-wrap justify-center gap-5">
          {guide.screens.map((screen) => (
            <DeviceFrame key={screen} screen={screen} size="sm" alt={alt[screen]} />
          ))}
        </div>
      </div>
      {/* 130.49 Look A is the demo above, its home first; its night, and look B by day and by night. */}
      {isStudioDemo(type) ? <StudioLooks id={type} lang={lang} keys={otherLookKeys(type)} /> : null}
    </Section>
  );
}

/* ===== /demo ===== */

export function DemoTitle({ lang, w, v }: PageSectionProps) {
  const m = messagesFor(lang).demo;
  const alt = screenAltFor(lang);
  // 299.7 Near the top: what a visitor with an iPhone does, and Studio's demos.
  const links = (
    <>
      <MoreLink href="#iphone">{m.iphoneTitle}</MoreLink>
      <MoreLink href={localePath(lang, "/demo/studio")}>{m.studioLink}</MoreLink>
    </>
  );
  return <PageTitleBand w={w} v={v} links={links} aside={<DeviceFrame screen="academy-home" size="md" alt={alt["academy-home"]} priority />} />;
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

const appWords = (w: PageSectionProps["w"]): DemoAppWords => ({ whatToTry: w("whatToTry"), download: w("download"), scan: w("scan"), comingSoon: w("comingSoon"), onItsWay: w("onItsWay") });

/** The regular apps' demos, each with its download (Admin › Demo apps); 299.7 those that can be downloaded first. */
export async function DemoApps({ lang, w }: PageSectionProps) {
  const ready = await downloads();
  const types = [...DEMO_TYPES].sort((a, b) => Number(ready[b] ?? false) - Number(ready[a] ?? false));
  return types.map((type, index) => <DemoAppSection key={type} type={type} lang={lang} ready={ready[type] ?? false} tinted={index % 2 === 0} words={appWords(w)} />);
}

export async function DemoIphone(props: PageSectionProps) {
  const { w } = props;
  const contact = await getContact();
  return (
    <Section id="iphone">
      <SectionTitle title={w("title")} text={optionalText(props, "text")} />
      <WhatsAppLink
        lines={contact.lines}
        className="flex h-[50px] items-center gap-2.5 self-start rounded-xl bg-midnight px-[22px] text-base font-bold text-white no-underline hover:bg-ink-3 hover:text-white"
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

/** Studio's own project types, as apps to install and try with the demo number. */
export async function DemoStudioApps({ lang, w }: PageSectionProps) {
  const [ready, second] = await Promise.all([downloads(), demoSecondDownloads()]);
  return STUDIO_DEMO_TYPES.map((type, index) => (
    <DemoAppSection key={type} type={type} lang={lang} ready={ready[type] ?? false} secondReady={second[type] ?? false} tinted={index % 2 === 0} words={appWords(w)} />
  ));
}

export function DemoStudioEditor(props: PageSectionProps) {
  const { lang, w } = props;
  const alt = screenAltFor(lang);
  return (
    <Section tinted id="editor">
      <SectionTitle title={w("title")} text={optionalText(props, "text")} />
      <BrowserFrame screen="studio-editor" path={DASHBOARD_PATHS["studio-editor"]} alt={alt["studio-editor"]} />
      <div className="grid gap-5 [grid-template-columns:repeat(auto-fit,minmax(min(320px,100%),1fr))]">
        <BrowserFrame screen="studio-home" path={DASHBOARD_PATHS["studio-home"]} alt={alt["studio-home"]} />
        <BrowserFrame screen="studio-project" path={DASHBOARD_PATHS["studio-project"]} alt={alt["studio-project"]} />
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
  return { whatToTry: m.whatToTry, download: m.download, scan: m.scan, comingSoon: m.comingSoon, onItsWay: m.onItsWay };
}

/** /demo's built-in texts in a language, by widget and field: the site's own words. */
export async function demoWords(lang: Lang): Promise<Record<string, Record<string, string>>> {
  const m = messagesFor(lang).demo;
  return {
    demoTitle: { eyebrow: m.eyebrow, title: m.title, intro: formatMessage(lang, m.intro, { studio: STUDIO_DEMO_TYPES.length }) },
    demoSignIn: signInWords(lang),
    demoApps: demoAppWords(lang),
    demoIphone: { title: m.iphoneTitle, text: m.iphoneText, button: m.iphoneButton },
  };
}

/** /demo/studio's built-in texts in a language, by widget and field: the site's own words. */
export async function demoStudioWords(lang: Lang): Promise<Record<string, Record<string, string>>> {
  const all = messagesFor(lang);
  const m = all.studio;
  return {
    demoStudioTitle: { eyebrow: m.demoEyebrow, title: m.demoTitle, intro: m.demoIntro },
    demoStudioSignIn: signInWords(lang),
    demoStudioApps: demoAppWords(lang),
    demoStudioEditor: { title: m.demoEditorTitle, text: m.demoEditorText },
    demoStudioTry: { title: m.demoTryTitle, text: m.demoTryText, start: m.start, whatsapp: all.common.talkWhatsApp, studioLink: m.homeLink, demosLink: m.regularDemos, templatesLink: templatesText(lang).demoLink },
  };
}
