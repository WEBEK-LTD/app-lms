import { STUDIO_DEMO_TYPES } from "@/lib/demo/constants";
import { hasFeature, type PlanFeature, type PlanInfo } from "@/lib/plans";
import type { StoryShape } from "./stories";

/**
 * 299.10 Which Studio plan a story's app needs, counted from the plans as
 * the team sells them (Admin › Plans), never written by hand: a change there
 * changes the sentence over a story's plans, and the card it marks.
 */
export interface StoryPlan {
  /** The lowest plan with what the app itself needs: its kind and its second app (./stories.ts `needs`). */
  needs: PlanInfo;
  /** Every plan on offer has that. */
  any: boolean;
  /** The lowest that also has room for the pages of the design the story shows: its card is marked. */
  plan: PlanInfo;
  /** And it has more languages, where the lowest has only one. */
  languages: boolean;
}

/**
 * The plan for an app that needs these features and has this many Studio
 * pages, among the plans on offer in their order (the lowest first). None
 * when no plan has it all: then the page says nothing of it.
 */
export function storyPlan(plans: readonly PlanInfo[], needs: readonly PlanFeature[], pages: number): StoryPlan | null {
  const works = (plan: PlanInfo) => needs.every((feature) => hasFeature(plan, feature));
  const lowest = plans.find(works);
  const plan = plans.find((p) => works(p) && pages <= (p.limits.studioPages ?? Infinity));
  if (!lowest || !plan) return null;
  return { needs: lowest, any: plans.every(works), plan, languages: lowest.limits.languages === 1 && plan.limits.languages !== 1 };
}

/** The Studio pages an app gets from the story's own design: its demos' (the most, where it has two), or its template's. */
export async function storyPages(shape: Pick<StoryShape, "demos" | "template">): Promise<number> {
  // 281.46 Studio's designs are loaded only where a story's plans are drawn.
  const { startTemplates, templatePages } = await import("@/lib/demo/start-templates");
  const own = shape.template
    ? STUDIO_DEMO_TYPES.flatMap((demo) => startTemplates(demo)).filter((t) => t.id === shape.template!.id)
    : shape.demos.flatMap((demo) => startTemplates(demo).slice(0, 1));
  return Math.max(0, ...own.map(templatePages));
}
