/**
 * 248 The editor's zoom: 50, 75, 100 or 125 percent, or "fit", the zoom at
 * which the whole phone shows in the board's space (never above 100), which
 * is where the editor starts. At 1280×720 the phone at 100 percent showed
 * only its top two-thirds.
 */

export const ZOOM_STEPS = [50, 75, 100, 125] as const;

export type ZoomChoice = (typeof ZOOM_STEPS)[number] | "fit";

/** The smallest zoom "fit" goes down to, so a tiny window still shows a phone one can work on. */
export const FIT_MIN = 30;

/**
 * The zoom, in whole percent, at which a phone `phone` big fits in `space`:
 * 100 when it fits as it is, else as much as fits, at least `FIT_MIN`.
 */
export function fitZoom(phone: { width: number; height: number }, space: { width: number; height: number }): number {
  if (!(phone.width > 0 && phone.height > 0) || !(space.width > 0 && space.height > 0)) return 100;
  const scale = Math.min(space.width / phone.width, space.height / phone.height, 1);
  return Math.max(FIT_MIN, Math.floor(scale * 100));
}

/** The zoom a choice draws at, `fit` being the zoom that fits now. */
export function zoomOf(choice: ZoomChoice, fit: number): number {
  return choice === "fit" ? fit : choice;
}
