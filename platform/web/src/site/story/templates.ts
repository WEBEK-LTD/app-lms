import { demoKind, DEMO_SLUGS, type StudioDemoId } from "@/lib/demo/constants";
import { STUDIO_ONLY_KINDS } from "@/lib/studio/section";
import { formatMessage, type Lang } from "@/i18n";
import { localePath } from "@/i18n/paths";
import type { StoryShape } from "./stories";
import type { StoryUi } from "./types";

/**
 * 299.10 The way on from a story: its demo, its own designs on Studio Market
 * and, where a regular app could do too, how the two differ. Every design on
 * the market starts with its app's name, in every language, so the market's
 * own search finds them: tests/unit/phase299-story-templates.test.ts runs
 * each link's search over the real templates.
 */

/** The stories' demo apps. `q`: what finds only its own designs, where the name alone finds another app's too (Toot, Toota). */
const APPS: Partial<Record<StudioDemoId, { name: string; q?: string }>> = {
  school: { name: "Nakhla School" },
  taxi: { name: "Lamha Taxi" },
  rides: { name: "Masar Rides" },
  delivery: { name: "Sahm Express" },
  marketplace: { name: "Zad" },
  premium_academy: { name: "Ufuq Academy" },
  flowers: { name: "Leqaa" },
  clothes: { name: "Lujain" },
  beauty: { name: "Velours" },
  kids: { name: "Toota" },
  toys: { name: "Toot", q: "Toot ·" },
  decor: { name: "Sakan" },
  crochet: { name: "Ghurza" },
  furniture: { name: "Rukn" },
  electronics: { name: "Madar" },
  mobiles: { name: "Nova" },
  computers: { name: "Nawah" },
};

/** A demo app's name, the same in every language. */
export function demoAppName(demo: StudioDemoId): string {
  return APPS[demo]?.name ?? "";
}

export function demoHref(lang: Lang, demo: StudioDemoId): string {
  return `${localePath(lang, "/demo/studio")}#${DEMO_SLUGS[demo]}`;
}

/** Where "Try the demo" goes: the story's demo app, or its template's demo, opened in the browser. */
export function storyDemoHref(lang: Lang, shape: StoryShape): string | null {
  if (shape.template) return `${localePath(lang, `/templates/${shape.template.slug}`)}?demo=1`;
  return shape.demos[0] ? demoHref(lang, shape.demos[0]) : null;
}

/** The story's own designs on Studio Market, each link with its words. */
export function storyTemplates(lang: Lang, shape: StoryShape, ui: Pick<StoryUi, "templateOf" | "templatesOf" | "templatesOfKind">): { href: string; label: string }[] {
  const market = localePath(lang, "/templates");
  if (shape.template) return [{ href: `${market}/${shape.template.slug}`, label: ui.templateOf }];
  return shape.demos.flatMap((demo) => {
    const app = APPS[demo];
    if (app) return [{ href: `${market}?q=${encodeURIComponent(app.q ?? app.name)}`, label: formatMessage(lang, ui.templatesOf, { brand: app.name }) }];
    // The showrooms are five apps of one kind: the kind finds them all.
    return demo === "car_showroom" ? [{ href: `${market}?kind=${demoKind(demo).id}`, label: ui.templatesOfKind }] : [];
  });
}

/** Whether a regular app makes the story's kind too (a shop, an academy): its page links to how the two differ. */
export function alsoRegular(shape: StoryShape): boolean {
  return shape.demos.length > 0 && shape.demos.every((demo) => !STUDIO_ONLY_KINDS.has(demoKind(demo).id));
}
