import "server-only";
import { after } from "next/server";
import { getStore } from "../data";
import { siteUrl } from "../seo";
import { submitIndexNow } from "./indexnow";

/**
 * 280 IndexNow told of pages the team (or the bot) changed, after the answer
 * has gone (Next's `after`): it never holds the request, and does nothing
 * while IndexNow is off. `paths` are the pages' addresses in their language.
 */
export function queueIndexNow(paths: readonly string[], by: string): void {
  if (!paths.length) return;
  after(async () => {
    try {
      await submitIndexNow({ store: await getStore(), base: siteUrl() }, paths, by);
    } catch (error) {
      console.error("[seo] indexnow", error instanceof Error ? error.message : String(error));
    }
  });
}
