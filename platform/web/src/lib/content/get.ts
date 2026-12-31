import "server-only";
import { cache } from "react";
import type { Lang } from "@/i18n/config";
import { getStore } from "../data";
import { sitePaypal, withPaypal } from "../site-payments";
import { saysPaying, siteTrial, withTrial } from "../site-trial";
import { siteRegularOpen, studioOnlyContent } from "../studio-only";
import { contentPage, contentWith } from "./site";
import { contentInLang, langContentKey } from "./site-lang";

/** 320 How plans are paid today: with PayPal or not (lib/site-payments.ts), and the free trial while there is one (lib/site-trial.ts). */
const paying = async () => {
  const [paypal, trial] = await Promise.all([sitePaypal(), siteTrial()]);
  return { paypal, trial };
};

/** 320 The FAQ's and the plans' guide's texts with that said. */
function asPaid(key: string, lang: Lang, fields: Record<string, string>, { paypal, trial }: Awaited<ReturnType<typeof paying>>): Record<string, string> {
  const said = Object.fromEntries(Object.entries(fields).map(([name, text]) => [name, withPaypal(lang, text, paypal)]));
  return withTrial(key, lang, said, trial);
}

/**
 * A page's texts for this render: the team's edit, or the defaults when there
 * is none or the database can't be read (as while the pages are built). Pages
 * made ahead of time read it once; saving in the admin rebuilds them.
 * 55 In Arabic and Turkish: the team's edit in that language, the built-in
 * translation, then the English text (lib/content/site-lang.ts).
 * 320 Where a page explains how plans are paid, as they are today (`asPaid`).
 * 323 While the regular editor is closed to new customers, without it
 * (lib/studio-only.ts): the passages the team hasn't rewritten.
 */
export const getSiteContent = cache(async (key: string, lang: Lang = "en"): Promise<Record<string, string>> => {
  const page = contentPage(key);
  if (!page) throw new Error(`Unknown website content: ${key}`);
  let english: Record<string, string>;
  let saved: Record<string, string> | null = null;
  try {
    const store = await getStore();
    english = contentWith(page, (await store.getSiteContent(key))?.fields);
    if (lang !== "en") saved = (await store.getSiteContent(langContentKey(key, lang)))?.fields ?? null;
  } catch {
    english = { ...page.defaults };
  }
  const written = lang === "en" ? english : contentInLang(page, lang, english, saved);
  const text = (await siteRegularOpen()) ? written : studioOnlyContent(key, lang, written);
  return saysPaying(key) ? asPaid(key, lang, text, await paying()) : text;
});

/** 195 Every saved page's fields, read in one query for this render. */
const savedSiteContent = cache(async (): Promise<Map<string, Record<string, string>>> => {
  const store = await getStore();
  return new Map((await store.listSiteContent()).map((record) => [record.key, record.fields]));
});

/**
 * 195 Several pages' texts at once, as `getSiteContent` gives each (the
 * documentation's search reads all its articles): one query for them all,
 * not one or two per page. Those held the site's one database connection
 * with more queries waiting than it takes ("Queue limit reached"), failing
 * the page and the session read beside it.
 */
export async function getSiteContents(keys: readonly string[], lang: Lang = "en"): Promise<Record<string, string>[]> {
  const pages = keys.map((key) => {
    const page = contentPage(key);
    if (!page) throw new Error(`Unknown website content: ${key}`);
    return page;
  });
  let saved: Map<string, Record<string, string>> | null;
  try {
    saved = await savedSiteContent();
  } catch {
    saved = null;
  }
  const today = keys.some(saysPaying) ? await paying() : null;
  const regular = await siteRegularOpen();
  const texts = pages.map((page, i) => {
    // The database can't be read (as while the pages are built): the defaults, in the page's language as getSiteContent gives them.
    if (!saved) return lang === "en" ? { ...page.defaults } : contentInLang(page, lang, { ...page.defaults }, null);
    const key = keys[i]!;
    const english = contentWith(page, saved.get(key));
    return lang === "en" ? english : contentInLang(page, lang, english, saved.get(langContentKey(key, lang)) ?? null);
  });
  return texts.map((written, i) => {
    const key = keys[i]!;
    const text = regular ? written : studioOnlyContent(key, lang, written);
    return today && saysPaying(key) ? asPaid(key, lang, text, today) : text;
  });
}
