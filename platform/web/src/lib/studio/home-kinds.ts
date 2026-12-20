import type { StudioDemoId } from "@/lib/demo/constants";
import type { AppScreen } from "@/lib/marketing";

/**
 * The home's "kinds of apps": Yallapp Studio's, each shown with its demo's
 * main Signature look (light and dark, site/look-shots.ts). A shop type's
 * main look is C, the other demos' A. The heading's count follows this list
 * (lib/content/site.ts, lib/content/site-lang.ts). The app editor's kinds
 * are a quiet line below them.
 */
export const HOME_STUDIO_KINDS: readonly { id: StudioDemoId; look: "a" | "c" }[] = [
  { id: "clothes", look: "c" },
  { id: "food", look: "a" },
  { id: "marketplace", look: "a" },
  { id: "delivery", look: "a" },
  { id: "rides", look: "a" },
  { id: "school", look: "a" },
  { id: "premium_academy", look: "a" },
  { id: "travel", look: "a" },
  { id: "flowers", look: "a" },
];

/**
 * 266 Studio's kinds with no demo app to try, after them: each with its
 * story page and its main templates' pictures (light, and dark when the
 * site is). The car showroom, in Raya by day and Majd by night.
 */
export const HOME_STUDIO_PAGES: readonly { id: "car_showroom" | "fashion_boutiques"; solution?: string; nav: "storyCarShowroom" | "storyFashionBoutiques"; story: string; light: AppScreen; dark: AppScreen }[] = [
  // 289 The multi-boutique fashion app first, the newest: Maarad by day and by night (no solution page: its name is the menu's).
  { id: "fashion_boutiques", nav: "storyFashionBoutiques", story: "/yallapp-studio/fashion-boutiques", light: "maarad-home", dark: "maarad-home-dark" },
  { id: "car_showroom", solution: "car-showroom", nav: "storyCarShowroom", story: "/yallapp-studio/car-showroom", light: "showroom-raya-home", dark: "showroom-majd-home" },
];

/** How many kinds the home shows: the heading's count. */
export const HOME_STUDIO_KIND_COUNT = HOME_STUDIO_KINDS.length + HOME_STUDIO_PAGES.length;
