import "server-only";
import { revalidatePath } from "next/cache";
import type { DataStore } from "../data/store";
import { encryptionKey } from "../env";
import { siteUrl } from "../seo";
import { RUN_EVERY_MS, type SeoBotDeps } from "./bot";
import { pageFacts, sitemapPages } from "./pages";

/** 269 The SEO bot as the app runs it: the site's own pages, the real fetchers, and the changed pages rebuilt. */
export function seoBotDeps(store: DataStore): SeoBotDeps {
  return {
    store,
    base: siteUrl(),
    pages: sitemapPages,
    facts: pageFacts,
    encryptionKey,
    revalidate: (paths) => {
      for (const path of paths) revalidatePath(path);
      revalidatePath("/admin/seo", "layout");
    },
  };
}

/** Whether the schedule has work: a run left halfway, or none for a day. */
export async function seoBotDue(store: DataStore, now: Date): Promise<boolean> {
  const last = await store.listSeoRuns(1);
  const run = last[0];
  if (!run) return true;
  if (run.status === "running") return true;
  return now.getTime() - run.startedAt.getTime() >= RUN_EVERY_MS;
}
