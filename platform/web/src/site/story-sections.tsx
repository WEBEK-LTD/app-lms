import { cache, type CSSProperties, type ReactNode } from "react";
import Link from "next/link";
import { JsonLdScript } from "@/components/json-ld";
import { periodUnitFor, planAmounts, planPriceFor, Price, withPrice } from "@/components/plan-cards";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import { storyCopyFor } from "@/content/stories";
import { DUO_PATH } from "@/lib/compare";
import { getContact } from "@/lib/contact";
import { planPrice, plansForNeeds, type PriceView } from "@/lib/plans";
import { breadcrumbLd, siteUrl } from "@/lib/seo";
import { siteTexts } from "@/lib/studio-only";
import { formatMessage, messagesFor, type Lang } from "@/i18n";
import { localePath } from "@/i18n/paths";
import { StoryEffects } from "@/site/story/effects";
import { Bundle, Chapters, Compare, Credits, DemoBand, Finale, Hero, Interlude, Stats, Systems, type StoryUiShown } from "@/site/story/page";
import { storyPages, storyPlan, type StoryPlan } from "@/site/story/plan";
import { STORIES } from "@/site/story/stories";
import { alsoRegular, storyDemoHref } from "@/site/story/templates";
import { isStoryId, storyPath, type StoryUi } from "@/site/story/types";
import { studioPlans } from "@/site/studio";
import { BandNote, StudioPlansBand } from "@/site/studio-plans-band";
import { FrameMain, FramePart, type FrameProps } from "./frame-parts";
import { optionalText, type PageSection, type PageSectionProps } from "./marketing-frame";

/**
 * 281 part 5: a Yallapp Studio story's page (src/site/story/page.tsx) in
 * sections: the page in code shows them in their order with their built-in
 * texts, and the site editor's widgets are these same sections
 * (lib/site-editor/templates.ts), the words every story shares changed
 * where the team changed them. A story's own scenes, photos, screens and
 * words stay its own, so one template draws every story's page.
 */

/** What a story's page shows of it, read once per render. */
export const storyData = cache(async (lang: Lang, id: string) => {
  if (!isStoryId(id)) return null;
  const shape = STORIES[id];
  const [contact, { plans, view, trial }, { open: regular, say }] = await Promise.all([getContact(), studioPlans(lang), siteTexts(lang)]);
  const copy = storyCopyFor(lang);
  const published = plans.some((plan) => planPriceFor(lang, plan, view).period !== null);
  return { id, shape, t: say(copy.stories[id]), ui: say(copy.ui), contact, plans, view, trial, regular, published, demo: storyDemoHref(lang, shape) };
});

/** The section's story, or none (the page itself says "not found"). */
function storyOf(props: PageSectionProps) {
  return props.item ? storyData(props.lang, props.item) : null;
}

/** The story's shared words with the section's own, as the editor's texts show them. */
function shown(ui: StoryUiShown, own: Partial<StoryUiShown>): StoryUiShown {
  return { ...ui, ...own };
}

export async function StoryHero(props: PageSectionProps) {
  const data = await storyOf(props);
  if (!data) return null;
  return <Hero shape={data.shape} t={data.t} ui={shown(data.ui, { seePlans: props.w("seePlans"), designFirst: optionalText(props, "note") })} lang={props.lang} demoHref={data.demo} />;
}

export async function StoryChapters(props: PageSectionProps) {
  const data = await storyOf(props);
  return data ? <Chapters shape={data.shape} t={data.t} ui={data.ui} lang={props.lang} /> : null;
}

export async function StoryInterlude(props: PageSectionProps) {
  const data = await storyOf(props);
  return data ? <Interlude shape={data.shape} t={data.t} /> : null;
}

export async function StoryStats(props: PageSectionProps) {
  const data = await storyOf(props);
  return data ? <Stats shape={data.shape} t={data.t} ui={data.ui} lang={props.lang} /> : null;
}

export async function StorySystems(props: PageSectionProps) {
  const data = await storyOf(props);
  if (!data) return null;
  return <Systems shape={data.shape} t={data.t} ui={shown(data.ui, { everything: props.w("eyebrow") })} lang={props.lang} />;
}

export async function StoryBundle(props: PageSectionProps) {
  const data = await storyOf(props);
  return data ? <Bundle shape={data.shape} t={data.t} /> : null;
}

export async function StoryCompare(props: PageSectionProps) {
  const data = await storyOf(props);
  if (!data) return null;
  const ui = shown(data.ui, { compareChecked: props.w("checked"), compareSources: props.w("sources") });
  return <Compare id={data.id} t={data.t} ui={ui} lang={props.lang} published={data.published} />;
}

/** 299.10 "This app needs Studio App Business: $2,699 a year.", and the plan for the whole design where that is a higher one. */
function planSentences(lang: Lang, ui: StoryUi, { needs, any, plan, languages }: StoryPlan, view: PriceView): ReactNode {
  const amounts = planAmounts(needs, view);
  const unit = amounts ? planPrice(needs, view).period : null;
  const needed = any ? ui.planAny : formatMessage(lang, ui.planNeeds, { plan: needs.name, unit: unit ?? "none", period: unit ? periodUnitFor(lang, unit) : "" });
  return (
    <>
      {amounts ? withPrice(needed, <Price money={amounts.price} lang={lang} />) : needed}
      {plan.id === needs.id ? null : ` ${formatMessage(lang, ui.planWhole, { plan: plan.name, more: languages ? "yes" : "no" })}`}
    </>
  );
}

/** The Studio plans (Admin › Plans), with the story pages' own heading and link. 299.10 Over them, the plan this story's app needs, its card marked. */
export async function StoryPlans(props: PageSectionProps) {
  const data = await storyOf(props);
  if (!data) return null;
  const { lang, w } = props;
  const { shape, ui, view } = data;
  const plans = plansForNeeds(data.plans, shape.needs);
  const needed = plans.length ? storyPlan(plans, shape.needs, await storyPages(shape)) : null;
  const note = optionalText(props, "note");
  return (
    <StudioPlansBand
      lang={lang}
      plans={plans}
      view={view}
      contact={data.contact}
      trial={data.trial}
      id="plans"
      label={(await siteTexts(lang)).m.studio.plansTitle}
      head={{ title: w("title"), text: w("text") }}
      link={{ href: localePath(lang, "/pricing"), label: w("link") }}
      mark={needed ? { plan: needed.plan.id, label: ui.planMark } : undefined}
      notes={
        <>
          {needed ? (
            <BandNote icon="workspace_premium" strong>
              {planSentences(lang, ui, needed, view)}
            </BandNote>
          ) : null}
          {note ? <BandNote icon="dashboard_customize">{note}</BandNote> : null}
          {data.regular && alsoRegular(shape) ? (
            <BandNote icon="compare">
              <Link href={localePath(lang, DUO_PATH)}>{ui.compareKinds}</Link>
            </BandNote>
          ) : null}
        </>
      }
    />
  );
}

export async function StoryDemo(props: PageSectionProps) {
  const data = await storyOf(props);
  if (!data) return null;
  const { w } = props;
  const ui = shown(data.ui, { demoTitle: w("title"), demoText: w("text"), startTitle: w("startTitle"), startText: w("startText") });
  return <DemoBand shape={data.shape} ui={ui} lang={props.lang} />;
}

export async function StoryFinale(props: PageSectionProps) {
  const data = await storyOf(props);
  if (!data) return null;
  const ui = shown(data.ui, { otherStories: props.w("more"), solutionLink: props.w("solutions") });
  return <Finale shape={data.shape} t={data.t} ui={ui} lang={props.lang} />;
}

export async function StoryCredits(props: PageSectionProps) {
  const data = await storyOf(props);
  if (!data) return null;
  const { w } = props;
  const ui = shown(data.ui, { creditsTitle: w("title"), creditsText: w("text"), creditsNone: w("none") });
  return <Credits id={data.id} t={data.t} ui={ui} lang={props.lang} />;
}

/** A story's frame: its colour, its structured data, its motion, the website's header and footer. */
export function StoryFrame({ lang, item, canvas, children }: FrameProps) {
  if (!item || !isStoryId(item)) return null;
  const t = storyCopyFor(lang).stories[item];
  const studioName = messagesFor(lang).studio.metaTitle;
  return (
    <div className="bg-white" data-story={item} style={{ "--accent": STORIES[item].accent } as CSSProperties}>
      {canvas ? null : (
        <JsonLdScript
          data={breadcrumbLd(
            siteUrl(),
            [
              { name: studioName, path: "/yallapp-studio" },
              { name: t.navName, path: storyPath(item) },
            ],
            lang === "en" ? undefined : lang,
          )}
        />
      )}
      {/* The motion's script stays out of the canvas: there every part is simply shown. */}
      {canvas ? null : <StoryEffects />}
      <FramePart canvas={canvas} part="header">
        <SiteHeader current={`story-${item}`} lang={lang} />
      </FramePart>
      <FrameMain canvas={canvas}>{children}</FrameMain>
      <FramePart canvas={canvas} part="footer">
        <SiteFooter full lang={lang} />
      </FramePart>
    </div>
  );
}

/* ===== The editor's widgets ===== */

export const STORY_SECTION_COMPONENTS: Record<string, PageSection> = {
  storyHero: StoryHero,
  storyChapters: StoryChapters,
  storyInterlude: StoryInterlude,
  storyStats: StoryStats,
  storySystems: StorySystems,
  storyBundle: StoryBundle,
  storyCompare: StoryCompare,
  storyPlans: StoryPlans,
  storyDemo: StoryDemo,
  storyFinale: StoryFinale,
  storyCredits: StoryCredits,
};

/** The words every story's page shares, by widget and field. */
export async function storyWords(lang: Lang): Promise<Record<string, Record<string, string>>> {
  const { say } = await siteTexts(lang);
  const ui = say(storyCopyFor(lang).ui);
  return {
    storyHero: { seePlans: ui.seePlans, note: ui.designFirst },
    storySystems: { eyebrow: ui.everything },
    storyCompare: { checked: ui.compareChecked, sources: ui.compareSources },
    storyPlans: { title: ui.plansTitle, text: ui.plansText, link: ui.allPlans, note: ui.designFirst },
    storyDemo: { title: ui.demoTitle, text: ui.demoText, startTitle: ui.startTitle, startText: ui.startText },
    storyFinale: { more: ui.otherStories, solutions: ui.solutionLink },
    storyCredits: { title: ui.creditsTitle, text: ui.creditsText, none: ui.creditsNone },
  };
}
