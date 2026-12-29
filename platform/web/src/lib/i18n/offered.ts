import type { DataStore } from "../data/store";
import { MORE_LANGS, type MoreLang } from "./more/languages";

/**
 * 307 Of the languages after French, those the app offers (its draft's or
 * its published languages): the dashboard's forms show a field for each,
 * beside the four they always show, and for one that already has a text.
 */
export async function offeredMoreLangs(store: Pick<DataStore, "getAppLayout">, appId: string): Promise<MoreLang[]> {
  const layout = await store.getAppLayout(appId);
  const offered = new Set([...(layout?.draft?.languages.available ?? []), ...(layout?.published?.languages.available ?? [])]);
  return MORE_LANGS.filter((l) => offered.has(l));
}
