import { DEMO_SLUGS, demoKind, demoTypeOfSlug, isStudioDemo, STUDIO_DEMO_TYPES, type DemoId } from "@/lib/demo/constants";

/**
 * 323 The demo that stands for a kind of app while the regular editor is
 * closed to new customers (lib/studio-only.ts): Studio's own demo of the
 * same kind where it has one (the shop: Leqaa; the academy: Ufuq), else the
 * kind's demo as it is, an example of what the app does.
 */
export function shownDemo(type: DemoId): DemoId {
  if (isStudioDemo(type)) return type;
  const kind = demoKind(type).id;
  return STUDIO_DEMO_TYPES.find((id) => demoKind(id).id === kind) ?? type;
}

/** The part of the demo page that shows a kind's demo, by the demo's address. */
export function shownDemoSlug(slug: string): string {
  const type = demoTypeOfSlug(slug);
  return type ? DEMO_SLUGS[shownDemo(type)] : slug;
}
