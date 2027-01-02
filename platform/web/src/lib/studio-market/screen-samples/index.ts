import type { ScreenSample } from "../../studio/screen-sample";
import { ACADEMY } from "./academy";
import { ACCOUNT } from "./account";
import { COMMON, DELIVERY, HOME_SERVICES, MARKET, REALTY, RIDES, SHOWROOM } from "./orders";
import { OTHERS } from "./others";
import { SCHOOL } from "./school";
import { TRAVEL } from "./travel";
import { UNIVERSITY } from "./university";
import { sayIn, type SampleLang, type Samples } from "./words";

/**
 * 295.13 The screens of an app that hold only the person's own, in the
 * market's phones: a school's homework and fees, a quiz, a boarding pass, a
 * wallet. The template's pages around them said only that the app fills
 * them; each has a sample now, in the app's own words. On the server alone
 * (phones.ts), and only the screens and languages a page's phones show.
 */
// (Of the messages, those of any app: the last.)
export const SAMPLES: Samples = { ...ACCOUNT, ...SCHOOL, ...UNIVERSITY, ...ACADEMY, ...TRAVEL, ...MARKET, ...SHOWROOM, ...REALTY, ...HOME_SERVICES, ...RIDES, ...DELIVERY, ...OTHERS, ...COMMON };
/** Where an app's own differs from another's: by whose content the phone shows. */
export const OWN_SAMPLES: Partial<Record<string, Samples>> = { travel: TRAVEL, car_showroom: SHOWROOM, realty: REALTY, home_services: HOME_SERVICES };

/** The screens there is a sample of. */
export const SAMPLED_SCREENS: readonly string[] = Object.keys(SAMPLES);

/** The samples of `screens` in an app showing `content` (`CoverView.content`); undefined when there is none. */
export function screenSamples(screens: Iterable<string>, content: string, lang: SampleLang, now: Date): Partial<Record<string, ScreenSample>> | undefined {
  const say = sayIn(lang, now);
  const out: Partial<Record<string, ScreenSample>> = {};
  for (const screen of new Set(screens)) {
    const sample = OWN_SAMPLES[content]?.[screen] ?? SAMPLES[screen];
    if (sample) out[screen] = sample(say);
  }
  return Object.keys(out).length ? out : undefined;
}
