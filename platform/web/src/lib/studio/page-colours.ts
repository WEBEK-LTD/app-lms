import type { Appearance } from "@/lib/pages/types";

/**
 * 258 The app's pages by day and by night (`light_background`,
 * `light_surface`, `light_link`, `dark_background`, `dark_surface`): what
 * the look editor sets for the whole project and the canvas draws. A colour
 * left out is the app's own.
 */
export type PageColours = Partial<Pick<Appearance, "light_background" | "light_surface" | "light_link" | "dark_background" | "dark_surface">>;

export const PAGE_COLOUR_KEYS = ["light_background", "light_surface", "light_link", "dark_background", "dark_surface"] as const satisfies readonly (keyof PageColours)[];

/** The app's own page colours, where the look sets none (the canvas's, as the app draws them). */
export const APP_PAGE = { light: "#FBF8F2", dark: "#14121F" } as const;

/** The page behind the elements on the canvas: the look's colour by day or by night, else the app's own. */
export function canvasPage(dark: boolean, colours?: PageColours | null): string {
  return (dark ? colours?.dark_background : colours?.light_background) ?? (dark ? APP_PAGE.dark : APP_PAGE.light);
}

/** The colours of an appearance the look sets, without those left out. */
export function pageColoursOf(appearance: PageColours): PageColours {
  return Object.fromEntries(PAGE_COLOUR_KEYS.filter((key) => appearance[key]).map((key) => [key, appearance[key]])) as PageColours;
}

/** 311 Whether the app only ever opens in its dark mode: its look says so and leaves nobody the choice. */
export function onlyNight(appearance: Partial<Pick<Appearance, "theme_mode" | "user_can_change_mode">>): boolean {
  return appearance.theme_mode === "dark" && appearance.user_can_change_mode === false;
}

/**
 * One colour set or cleared (null). By day, the cards and links need the
 * day's background (the validator refuses them alone): clearing it clears
 * them too, and setting one of them without it sets it to the app's own.
 */
export function withPageColour<T extends PageColours>(appearance: T, key: keyof PageColours, value: string | null): T {
  const next: T = { ...appearance };
  if (value) next[key] = value.toUpperCase();
  else delete next[key];
  if (key === "light_background" && !value) {
    delete next.light_surface;
    delete next.light_link;
  }
  if ((key === "light_surface" || key === "light_link") && value && !next.light_background) next.light_background = APP_PAGE.light;
  return next;
}
