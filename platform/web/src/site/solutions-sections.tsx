import Image from "next/image";
import Link from "next/link";
import { cache } from "react";
import { DeviceFrame } from "@/components/device-frame";
import { Icon } from "@/components/icon";
import { CheckList, Comparison, MoreLink, Section, SectionTitle } from "@/components/marketing";
import { getSiteContent } from "@/lib/content/get";
import { capitalise } from "@/lib/seo-bot/text";
import { screenFor, screensFor, STUDIO_SOLUTIONS } from "@/lib/marketing";
import { allSolutionsFor, comparisonFor, screenAltFor, solutionFor, solutionsFor, studioOnlyText } from "@/lib/marketing-lang";
import { fillApp, fillItem } from "@/lib/site-editor/templates";
import { siteTexts } from "@/lib/studio-only";
import { formatMessage, messagesFor, type Lang } from "@/i18n";
import { localePath } from "@/i18n/paths";
import { storyCopyFor } from "@/content/stories";
import { storyOfSolution } from "@/site/story/links";
import { STORIES } from "@/site/story/stories";
import { storyPath } from "@/site/story/types";
import { StudioLooks, studioDemoOfSlug } from "@/site/studio-looks";
import { shownDemoSlug } from "./demo-of-kind";
import { PageTitleBand, titleWords, type PageSection, type PageSectionProps } from "./marketing-frame";

/**
 * 281 part 5: the Solutions page's sections and a solution's page's, each
 * on its own (moved word for word from src/site/solutions.tsx): the pages
 * in code show them in their order with their built-in texts, and the site
 * editor's widgets are these same sections (lib/site-editor/templates.ts),
 * their shared texts changed where the team changed them. A solution's own
 * words, lists, screens and questions stay the site's solutions list's, so
 * one template draws every solution's page.
 */

/* ===== The Solutions page ===== */

export function SolutionsTitle({ w, v }: PageSectionProps) {
  return <PageTitleBand w={w} v={v} />;
}

/** The app editor's kinds, a section each. */
export async function SolutionsKinds({ lang, w, v }: PageSectionProps) {
  const alt = screenAltFor(lang);
  const { say } = await siteTexts(lang);
  return say(solutionsFor(lang)).map((s, index) => (
    <Section key={s.id} tinted={index % 2 === 1}>
      <div className="flex flex-wrap items-center gap-10">
        <div className="flex min-w-0 flex-[1_1_420px] flex-col gap-5">
          <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-peach">
            <Icon name={s.icon} size={26} />
          </span>
          <SectionTitle title={s.appsTitle} text={`${s.summary} ${s.audience}`} />
          <CheckList items={s.inTheApp} />
          <p className="m-0 text-[15px] text-ink-4">
            <b className="text-midnight">{w("contentFrom")}</b> {s.sources.join(" · ")}
          </p>
          <Link
            href={localePath(lang, `/solutions/${s.id}`)}
            className="flex min-h-[50px] items-center py-2 leading-snug gap-2 self-start rounded-xl bg-midnight px-5 font-bold text-white no-underline hover:bg-ink-3 hover:text-white"
          >
            {/* 299.8 Turkish starts with the apps' name, which is in lower case. */}
            {capitalise(fillItem(v("more"), { apps: s.apps }), lang)}
            <Icon name="arrow_forward" size={20} />
          </Link>
        </div>
        <div className="flex min-w-0 flex-[1_1_300px] flex-wrap justify-center gap-5">
          {screensFor(s.screens, lang).slice(0, 2).map((screen) => (
            <DeviceFrame key={screen} screen={screen} size="sm" alt={alt[screen]} />
          ))}
        </div>
      </div>
    </Section>
  ));
}

/** 266 Yallapp Studio's kinds, each with its own page, after the app editor's; 299.7 and Studio's own page. */
export function SolutionsStudio({ lang, w }: PageSectionProps) {
  const classic = new Set(solutionsFor(lang).map((s) => s.id));
  const studioKinds = allSolutionsFor(lang).filter((s) => !classic.has(s.id));
  return (
    <Section id="studio-kinds">
      <SectionTitle title={w("title")} text={w("text")} />
      <ul className="m-0 flex list-none flex-wrap gap-3 p-0" data-studio-solutions="">
        {studioKinds.map((s) => (
          <li key={s.id}>
            <Link
              href={localePath(lang, `/solutions/${s.id}`)}
              className="flex h-12 items-center gap-2.5 rounded-xl border border-line bg-white px-4 text-[15px] font-bold text-midnight no-underline hover:border-midnight hover:text-midnight"
            >
              <Icon name={s.icon} size={20} />
              {s.name}
            </Link>
          </li>
        ))}
      </ul>
      <MoreLink href={localePath(lang, "/yallapp-studio")}>{messagesFor(lang).solutions.studioButton}</MoreLink>
    </Section>
  );
}

export function SolutionsEvery({ lang, w }: PageSectionProps) {
  return (
    <Section>
      <SectionTitle title={w("title")} text={w("text")} />
      <Comparison rows={comparisonFor(lang)} lang={lang} />
    </Section>
  );
}

/* ===== A solution's page ===== */

/** What a solution's page shows of it, read once per render. */
export const solutionData = cache(async (lang: Lang, id: string) => {
  const found = solutionFor(lang, id);
  if (!found) return null;
  const [text, { open, say }] = await Promise.all([getSiteContent(found.contentKey, lang), siteTexts(lang)]);
  const s = say(found);
  // SEO: Studio's kinds are tried in Studio's demo apps and made in Yallapp Studio.
  const studio = STUDIO_SOLUTIONS.some((o) => o.id === s.id);
  return { s, text, studio, open };
});

/** The section's solution, or none (the page itself says "not found"). */
async function solutionOf(props: PageSectionProps) {
  return props.item ? solutionData(props.lang, props.item) : null;
}

/** The title band with the solution's own words, and its first screen beside it. */
export async function SolutionTitle(props: PageSectionProps) {
  const data = await solutionOf(props);
  if (!data) return null;
  const { s, text } = data;
  const alt = screenAltFor(props.lang);
  const words: Record<string, string> = titleWords(text);
  const word = (field: string) => words[field] ?? "";
  const screen = screenFor(s.screens[0]!, props.lang);
  return <PageTitleBand w={word} v={word} aside={<DeviceFrame screen={screen} size="lg" alt={alt[screen]} priority />} />;
}

/** The Studio story page that tells this kind's day, if there is one. */
export async function SolutionStory(props: PageSectionProps) {
  const data = await solutionOf(props);
  const storyId = data ? storyOfSolution(data.s.id) : null;
  if (!storyId) return null;
  const { lang, w } = props;
  const story = storyCopyFor(lang);
  const lp = (path: string) => localePath(lang, path);
  return (
    <section className="on-dark bg-midnight text-white" aria-labelledby="h-story">
      <div className="mx-auto flex max-w-[1160px] flex-wrap items-center justify-between gap-6 px-4 py-10 sm:px-6">
        <div className="flex max-w-[680px] items-start gap-4">
          <span className="flex h-12 w-12 flex-none items-center justify-center rounded-xl bg-white/10">
            <Icon name={STORIES[storyId].icon} size={26} className="text-ember" />
          </span>
          <span className="flex flex-col gap-1">
            <span className="text-[13px] font-bold tracking-[0.8px] text-white/70 uppercase">{w("label")}</span>
            <span id="h-story" className="text-[22px] leading-tight font-extrabold">
              {story.stories[storyId].title}
            </span>
            <span className="text-[15px] text-white/75">{story.stories[storyId].summary}</span>
          </span>
        </div>
        <Link
          href={lp(storyPath(storyId))}
          className="flex min-h-[50px] items-center py-2 leading-snug gap-2 rounded-xl bg-ivory px-[22px] text-base font-bold text-midnight no-underline hover:bg-white hover:text-midnight"
        >
          {w("button")}
          <Icon name="arrow_forward" size={20} className="icon-flip" />
        </Link>
      </div>
    </section>
  );
}

export async function SolutionHighlights(props: PageSectionProps) {
  const data = await solutionOf(props);
  if (!data) return null;
  const { s } = data;
  return (
    <Section>
      <SectionTitle title={fillItem(props.v("title"), { app: s.app, name: s.name.toLowerCase() })} text={s.audience} />
      <div className="grid gap-5 [grid-template-columns:repeat(auto-fit,minmax(min(260px,100%),1fr))]">
        {s.highlights.map((h) => (
          <article key={h.title} className="flex flex-col gap-3 rounded-2xl border border-line p-6">
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-ivory">
              <Icon name={h.icon} size={26} />
            </span>
            <h3 className="m-0 text-lg font-bold">{h.title}</h3>
            <p className="m-0 text-[15px] leading-relaxed text-ink-4">{h.text}</p>
          </article>
        ))}
      </div>
    </Section>
  );
}

/** 260.8 The car showroom's photos (public/showroom-photos, CC0 1.0, credited in its CREDITS.md), one per kind of car. */
const SHOWROOM_KINDS = [
  { photo: "camaro", width: 760, height: 449, icon: "new_releases", title: "showroomNew", text: "showroomNewText" },
  { photo: "porsche-964", width: 760, height: 506, icon: "directions_car", title: "showroomUsed", text: "showroomUsedText" },
  { photo: "audi-allroad", width: 760, height: 425, icon: "key", title: "showroomRent", text: "showroomRentText" },
] as const;

/** 260.8 The car showroom's own parts: its kinds of car with photos (new, used and for rent: a photo and a line for each). */
export async function SolutionShowroomKinds(props: PageSectionProps) {
  const data = await solutionOf(props);
  if (data?.s.kind !== "car_showroom") return null;
  const t = messagesFor(props.lang).solutions;
  return (
    <Section>
      <SectionTitle title={t.showroomKindsTitle} text={t.showroomKindsText} />
      <div className="grid gap-5 [grid-template-columns:repeat(auto-fit,minmax(min(280px,100%),1fr))]">
        {SHOWROOM_KINDS.map((k) => (
          <article key={k.photo} className="flex flex-col overflow-hidden rounded-2xl border border-line bg-white">
            <div className="relative aspect-[3/2] w-full bg-sand">
              <Image src={`/showroom-photos/${k.photo}.jpg`} alt="" fill sizes="(max-width: 640px) 100vw, 380px" className="object-cover" />
            </div>
            <div className="flex flex-col gap-2 p-6">
              <h3 className="m-0 flex items-center gap-2.5 text-lg font-bold">
                <Icon name={k.icon} size={24} />
                {t[k.title]}
              </h3>
              <p className="m-0 text-[15px] leading-relaxed text-ink-4">{t[k.text]}</p>
            </div>
          </article>
        ))}
      </div>
      <p className="m-0 text-[13px] text-ink-4">{t.showroomPhotos}</p>
    </Section>
  );
}

export async function SolutionInApp(props: PageSectionProps) {
  const data = await solutionOf(props);
  if (!data) return null;
  const { s } = data;
  const { w } = props;
  const alt = screenAltFor(props.lang);
  return (
    <Section tinted>
      <div className="flex flex-wrap items-start gap-10">
        <div className="flex min-w-0 flex-[1_1_420px] flex-col gap-8">
          <div className="flex flex-col gap-4">
            <h2 className="m-0 text-[26px] font-extrabold tracking-[-0.5px]">{w("inApp")}</h2>
            <CheckList items={s.inTheApp} />
          </div>
          <div className="flex flex-col gap-4">
            <h2 className="m-0 text-[26px] font-extrabold tracking-[-0.5px]">{w("forYou")}</h2>
            <CheckList items={s.forYou} />
          </div>
        </div>
        <div className="flex min-w-0 flex-[1_1_300px] flex-wrap justify-center gap-5">
          {screensFor(s.screens, props.lang).slice(1).map((screen) => (
            <DeviceFrame key={screen} screen={screen} size="sm" alt={alt[screen]} />
          ))}
        </div>
      </div>
    </Section>
  );
}

/** 130.49 A Studio kind's demo in its two Signature looks, light and dark. */
export async function SolutionLooks(props: PageSectionProps) {
  const data = await solutionOf(props);
  const looksOf = data?.studio ? studioDemoOfSlug(STUDIO_SOLUTIONS.find((o) => o.id === data.s.id)!.demoSlug) : null;
  if (!looksOf) return null;
  return (
    <Section id="looks">
      <StudioLooks id={looksOf} lang={props.lang} />
    </Section>
  );
}

/** 260.8 Each of its templates' homes as the app draws it with the sample cars (295.7 Majd's and Raya's too), in the start page's order. */
const SHOWROOM_TEMPLATES = [
  { screen: "showroom-majd-home", name: "showroomMajd", text: "showroomMajdText" },
  { screen: "showroom-diwan-home", name: "showroomDiwan", text: "showroomDiwanText" },
  { screen: "showroom-mizan-home", name: "showroomMizan", text: "showroomMizanText" },
  { screen: "showroom-layan-home", name: "showroomLayan", text: "showroomLayanText" },
  { screen: "showroom-raya-home", name: "showroomRaya", text: "showroomRayaText" },
] as const;

export async function SolutionShowroomTemplates(props: PageSectionProps) {
  const data = await solutionOf(props);
  if (data?.s.kind !== "car_showroom") return null;
  const t = messagesFor(props.lang).solutions;
  const alt = screenAltFor(props.lang);
  return (
    <Section id="templates">
      <SectionTitle title={t.showroomLooksTitle} text={t.showroomLooksText} />
      {/* The five in one row on a computer. */}
      <div className="grid gap-8 [grid-template-columns:repeat(auto-fit,minmax(min(190px,100%),1fr))]">
        {SHOWROOM_TEMPLATES.map((tpl) => ({ ...tpl, screen: screenFor(tpl.screen, props.lang) })).map((tpl) => (
          <div key={tpl.screen} className="flex flex-col items-center gap-4 text-center">
            <DeviceFrame screen={tpl.screen} size="sm" alt={alt[tpl.screen]} />
            <div className="flex max-w-[260px] flex-col gap-1">
              <h3 className="m-0 text-lg font-bold">{t[tpl.name]}</h3>
              <p className="m-0 text-[15px] leading-relaxed text-ink-4">{t[tpl.text]}</p>
            </div>
          </div>
        ))}
      </div>
    </Section>
  );
}

export async function SolutionSources(props: PageSectionProps) {
  const data = await solutionOf(props);
  if (!data) return null;
  const { s, studio } = data;
  const { lang, w } = props;
  const lp = (path: string) => localePath(lang, path);
  return (
    <Section>
      {/* SEO: Studio's kinds keep their content in Studio, so there's no source to choose. */}
      {studio ? null : (
        <>
          <SectionTitle title={w("title")} text={w("text")} />
          <ul className="m-0 grid list-none gap-3 p-0 [grid-template-columns:repeat(auto-fit,minmax(min(300px,100%),1fr))]">
            {s.sources.map((source) => (
              <li key={source} className="flex gap-3 rounded-2xl border border-line p-5 text-[15px]">
                <Icon name="link" size={22} />
                {source}
              </li>
            ))}
          </ul>
        </>
      )}
      <div className="flex flex-col gap-3">
        <h3 className="m-0 text-lg font-bold">{w("guides")}</h3>
        <ul className="m-0 flex list-none flex-wrap gap-x-6 gap-y-2 p-0">
          {s.docs.map((d) => (
            <li key={d.href}>
              <Link href={lp(d.href)} className="font-semibold">
                {d.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
      {studio ? null : <MoreLink href={lp("/integrations")}>{w("more")}</MoreLink>}
    </Section>
  );
}

/** 260.8 Only where there is a demo app to try (278 the car showroom's too: Majd Motors). */
export async function SolutionDemo(props: PageSectionProps) {
  const data = await solutionOf(props);
  if (!data?.s.hasDemo) return null;
  const { s, studio, open } = data;
  const { lang, v } = props;
  const lp = (path: string) => localePath(lang, path);
  // 323 The demo page's part for this kind: Studio's own demo of it where there is one, while the regular editor isn't offered.
  const slug = open ? s.demoSlug : shownDemoSlug(s.demoSlug);
  return (
    <Section>
      <div className="flex flex-wrap items-center justify-between gap-6 rounded-[20px] bg-peach-soft p-6 sm:p-8">
        <div className="flex max-w-[620px] flex-col gap-2">
          <h2 className="m-0 text-[26px] font-extrabold tracking-[-0.5px]">{fillApp(lang, v("title"), s.app)}</h2>
          <p className="m-0 text-[16px] leading-relaxed text-ink-4">{fillItem(v("text"), { demoApp: s.demoApp })}</p>
        </div>
        <Link
          href={studio ? `${lp("/demo/studio")}#${s.demoSlug}` : `${lp("/demo")}#${slug}`}
          className="flex min-h-[50px] items-center py-2 leading-snug gap-2.5 rounded-xl bg-midnight px-[22px] text-base font-bold text-white no-underline hover:bg-ink-3 hover:text-white"
        >
          <Icon name="smartphone" size={20} />
          {capitalise(fillItem(v("button"), { demo: s.demo }), lang)}
        </Link>
      </div>
    </Section>
  );
}

export async function SolutionFaq(props: PageSectionProps) {
  const data = await solutionOf(props);
  if (!data?.s.faq) return null;
  const { s } = data;
  return (
    <Section>
      <SectionTitle title={props.w("title")} />
      <div className="flex flex-col gap-3">
        {s.faq!.map((f) => (
          <details
            key={f.q}
            className="group rounded-2xl border border-line bg-white transition-colors duration-200 open:border-line-strong hover:border-line-strong"
          >
            <summary className="flex items-center justify-between gap-4 rounded-2xl px-5 py-[18px] text-[17px] leading-snug font-bold sm:px-6">
              {f.q}
              <span className="flex h-8 w-8 flex-none items-center justify-center rounded-full bg-sand transition-colors group-open:bg-midnight group-open:text-white">
                <Icon name="expand_more" size={22} className="transition-transform duration-200 group-open:rotate-180" />
              </span>
            </summary>
            <p className="m-0 px-5 pb-5 text-[15px] leading-relaxed text-ink-4 sm:px-6">{f.a}</p>
          </details>
        ))}
      </div>
    </Section>
  );
}

export async function SolutionStudio(props: PageSectionProps) {
  const data = await solutionOf(props);
  if (!data?.studio) return null;
  const { lang, w } = props;
  return (
    <Section>
      <div className="flex flex-wrap items-center justify-between gap-6 rounded-[20px] border border-line p-6 sm:p-8">
        <div className="flex max-w-[620px] flex-col gap-2">
          <h2 className="m-0 text-[26px] font-extrabold tracking-[-0.5px]">{w("title")}</h2>
          <p className="m-0 text-[16px] leading-relaxed text-ink-4">{w("text")}</p>
        </div>
        <Link
          href={localePath(lang, "/yallapp-studio")}
          className="flex min-h-[50px] items-center py-2 leading-snug gap-2.5 rounded-xl bg-midnight px-[22px] text-base font-bold text-white no-underline hover:bg-ink-3 hover:text-white"
        >
          {w("button")}
          <Icon name="arrow_forward" size={20} />
        </Link>
      </div>
    </Section>
  );
}

export async function SolutionOthers(props: PageSectionProps) {
  const data = await solutionOf(props);
  if (!data) return null;
  const { lang, w } = props;
  const { say } = await siteTexts(lang);
  const others = say(solutionsFor(lang)).filter((o) => o.id !== data.s.id);
  return (
    <Section tinted>
      <SectionTitle title={w("title")} />
      <div className="grid gap-5 [grid-template-columns:repeat(auto-fit,minmax(min(240px,100%),1fr))]">
        {others.map((o) => (
          <Link
            key={o.id}
            href={localePath(lang, `/solutions/${o.id}`)}
            className="flex items-start gap-4 rounded-2xl border border-line bg-white p-5 text-midnight no-underline hover:border-midnight hover:text-midnight"
          >
            <Icon name={o.icon} size={26} />
            <span className="flex flex-col gap-1">
              <span className="text-lg font-bold">{o.name}</span>
              <span className="text-[15px] text-ink-4">{o.summary}</span>
            </span>
          </Link>
        ))}
      </div>
    </Section>
  );
}

/* ===== The editor's widgets ===== */

export const SOLUTIONS_SECTION_COMPONENTS: Record<string, PageSection> = {
  solutionsTitle: SolutionsTitle,
  solutionsKinds: SolutionsKinds,
  solutionsStudio: SolutionsStudio,
  solutionsEvery: SolutionsEvery,
  solutionTitle: SolutionTitle,
  solutionStory: SolutionStory,
  solutionHighlights: SolutionHighlights,
  solutionShowroomKinds: SolutionShowroomKinds,
  solutionInApp: SolutionInApp,
  solutionLooks: SolutionLooks,
  solutionShowroomTemplates: SolutionShowroomTemplates,
  solutionSources: SolutionSources,
  solutionDemo: SolutionDemo,
  solutionFaq: SolutionFaq,
  solutionStudio: SolutionStudio,
  solutionOthers: SolutionOthers,
};

export async function solutionsWords(lang: Lang): Promise<Record<string, Record<string, string>>> {
  const [text, { m }] = await Promise.all([getSiteContent("solutions", lang), siteTexts(lang)]);
  return {
    solutionsTitle: titleWords(text),
    solutionsKinds: { contentFrom: m.solutions.contentFrom, more: m.common.moreAbout },
    solutionsStudio: { title: m.solutions.studioKindsTitle, text: formatMessage(lang, m.solutions.studioKindsText, { kinds: studioOnlyText(lang) }) },
    solutionsEvery: { title: m.solutions.everyTitle, text: m.solutions.everyText },
  };
}

/** A solution's page's shared texts, the solution's own words in braces (filled in on each page). */
export async function solutionWords(lang: Lang): Promise<Record<string, Record<string, string>>> {
  const { m, say } = await siteTexts(lang);
  const t = m.solutions;
  const story = say(storyCopyFor(lang).ui);
  return {
    solutionStory: { label: story.storyOfThis, button: story.readStory },
    // The English one says the kind's name; the others the kind of app (`great`).
    solutionHighlights: { title: lang === "en" ? "What makes a great {name} app" : t.great },
    solutionInApp: { inApp: t.inTheApp, forYou: t.forYou },
    solutionSources: { title: t.sourcesTitle, text: t.sourcesText, guides: t.guides, more: m.common.allIntegrations },
    solutionDemo: { title: t.tryTitle, text: t.tryText, button: t.tryButton },
    solutionFaq: { title: t.faqTitle },
    solutionStudio: { title: t.studioTitle, text: t.studioText, button: t.studioButton },
    solutionOthers: { title: t.others },
  };
}
