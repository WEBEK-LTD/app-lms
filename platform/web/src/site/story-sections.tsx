import { cache, type CSSProperties } from "react";
import { JsonLdScript } from "@/components/json-ld";
import { planPriceFor } from "@/components/plan-cards";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import { storyCopyFor } from "@/content/stories";
import { getVisitorContact } from "@/lib/contact";
import { breadcrumbLd, siteUrl } from "@/lib/seo";
import { messagesFor, type Lang } from "@/i18n";
import { localePath } from "@/i18n/paths";
import { StoryEffects } from "@/site/story/effects";
import { Bundle, Chapters, Compare, Credits, DemoBand, demoHref, Finale, Hero, Interlude, Stats, Systems, type StoryUiShown } from "@/site/story/page";
import { STORIES } from "@/site/story/stories";
import { isStoryId, storyPath } from "@/site/story/types";
import { studioPlans } from "@/site/studio";
import { StudioPlansBand } from "@/site/studio-plans-band";
import { FrameMain, FramePart, type FrameProps } from "./frame-parts";
import type { PageSection, PageSectionProps } from "./marketing-frame";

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
  const copy = storyCopyFor(lang);
  const [contact, { plans, view }] = await Promise.all([getVisitorContact(), studioPlans(lang)]);
  const published = plans.some((plan) => planPriceFor(lang, plan, view).period !== null);
  const demo = shape.demos[0] ? demoHref(lang, shape.demos[0]) : null;
  return { id, shape, t: copy.stories[id], ui: copy.ui, contact, plans, view, published, demo };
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
  return <Hero shape={data.shape} t={data.t} ui={shown(data.ui, { seePlans: props.w("seePlans") })} lang={props.lang} demoHref={data.demo} />;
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
  return data ? <Stats shape={data.shape} t={data.t} /> : null;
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

/** The Studio plans (Admin › Plans), with the story pages' own heading and link. */
export async function StoryPlans(props: PageSectionProps) {
  const data = await storyOf(props);
  if (!data) return null;
  const { lang, w } = props;
  return (
    <StudioPlansBand
      lang={lang}
      plans={data.plans}
      view={data.view}
      contact={data.contact}
      id="plans"
      head={{ title: w("title"), text: w("text") }}
      link={{ href: localePath(lang, "/pricing"), label: w("link") }}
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
  const ui = storyCopyFor(lang).ui;
  return {
    storyHero: { seePlans: ui.seePlans },
    storySystems: { eyebrow: ui.everything },
    storyCompare: { checked: ui.compareChecked, sources: ui.compareSources },
    storyPlans: { title: ui.plansTitle, text: ui.plansText, link: ui.allPlans },
    storyDemo: { title: ui.demoTitle, text: ui.demoText, startTitle: ui.startTitle, startText: ui.startText },
    storyFinale: { more: ui.otherStories, solutions: ui.solutionLink },
    storyCredits: { title: ui.creditsTitle, text: ui.creditsText, none: ui.creditsNone },
  };
}
