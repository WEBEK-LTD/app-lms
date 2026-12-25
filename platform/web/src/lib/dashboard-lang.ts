import "server-only";
import { cookies } from "next/headers";
import { cache } from "react";
import { isLang, LANG_COOKIE, preferredLang, type Lang } from "@/i18n/config";
import { currentBrand } from "./agencies/current";
import { getCurrentUser } from "./auth/session";
import { dashboardTextFor, type DashboardText } from "./dashboard-words";

/**
 * 56 The client dashboard's language on the server: the signed-in person's
 * choice (`users.language`; our team member managing a client's dashboard
 * sees it in their own), else the `yallapp_lang` cookie, else English.
 * Cached for one request, like the session.
 *
 *   const { t, k, lang } = await dashboardText();
 *   t("nav.overview")           // a text of the dashboard's catalogs (src/i18n/dashboard)
 *   k(notice.title)             // an English text from shared code (a notice, a label), translated when known
 */
/** A choice made in this request (the language switcher's action), ahead of the user read earlier in it. */
const chosenNow = cache((): { lang: Lang | null } => ({ lang: null }));

/** The language switcher saved `lang`: the page it renders again is in it. */
export function setLangForThisRequest(lang: Lang): void {
  chosenNow().lang = lang;
}

export const dashboardLang = cache(async (): Promise<Lang> => {
  const chosen = chosenNow().lang;
  if (chosen) return chosen;
  const user = await getCurrentUser();
  const cookie = (await cookies()).get(LANG_COOKIE)?.value;
  return preferredLang(user?.language, cookie);
});

/**
 * 299.8 The language a link of the website asks for (`?lang=ar` on
 * /designer/join, from /ar/templates), ahead of the cookie's; null without
 * one, or when the person signed in has chosen their own.
 */
export async function langOfLink(value: unknown): Promise<Lang | null> {
  if (!isLang(value) || chosenNow().lang) return null;
  return isLang((await getCurrentUser())?.language) ? null : value;
}

export { bellWords, brandHead, browserWords, dashboardTextFor, frameHead, pageHead, SHORT_DATE, type DashboardText } from "./dashboard-words";

/**
 * 92.14 Gives the same object twice only while React renders a page: there it
 * remembers a `cache`'s answer; in a server action or a route handler it
 * forgets it at once.
 */
const kept = cache(() => ({}));

/**
 * The words of a client's page, 92.14 in the name of the client's agency when
 * it is white-labelled (our team and the agency's people working in the
 * account read them as the client does). The account the page has already
 * loaded says whose client it is. In a server action or a download it would
 * be loaded a second time, so the words there are in our own name: the texts
 * they use don't say it, but for the bell's, which take the brand from the
 * account in hand (app/actions/updates.ts).
 */
export const dashboardText = cache(async (): Promise<DashboardText> => dashboardTextFor(await dashboardLang(), kept() === kept() ? await currentBrand() : null));

/** The same words in our own name on a page that isn't a client's: an agency's own panel, the designers', an invitation. */
export const unbrandedText = cache(async (): Promise<DashboardText> => dashboardTextFor(await dashboardLang()));
