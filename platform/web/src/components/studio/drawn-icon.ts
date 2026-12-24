import type { IconName } from "../icon-names";

/**
 * 295.7 The icons Studio's templates name that the site's own font doesn't
 * have (icon-names.ts): the font wrote their names over the page instead
 * ("SPEED" on Raya's bar). The app has `speed`: the canvas draws the nearest
 * one it has until the font does too (the name added to icon-names.ts, then
 * `node scripts/fetch-icons.mjs`; a test then asks for its line here to go).
 * The app hasn't `gesture` and draws `apps`, as for any name it doesn't know.
 */
const DRAWN: Partial<Record<string, IconName>> = { speed: "timer", gesture: "apps" };

export function drawnIcon(name: string): string {
  return DRAWN[name] ?? name;
}

/** The names drawn as another (for the tests). */
export const ICONS_DRAWN_AS_ANOTHER: readonly string[] = Object.keys(DRAWN);
