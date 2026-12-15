import "server-only";
import { revalidatePath } from "next/cache";
import { after } from "next/server";
import { can } from "../admin/permissions";
import { listTeam } from "../admin/team";
import type { DataStore } from "../data/store";
import { sendTemplate } from "../email/send";
import { appUrl, encryptionKey } from "../env";
import { siteUrl } from "../seo";
import { RUN_EVERY_MS, type SeoBotDeps } from "./bot";
import { pageFacts, sitemapPages } from "./pages";

/** 277 The team members the weekly report is for: those who may manage SEO and have signed in (not only invited). */
export async function reportRecipients(store: DataStore): Promise<string[]> {
  return (await listTeam(store)).filter((row) => can(row.role, "seo.manage") && !row.invited).map((row) => row.email.toLowerCase());
}

/**
 * 269 The SEO bot as the app runs it: the site's own pages, the real fetchers, and the changed pages rebuilt.
 * 277 And its later steps: our own pages read for their links, PageSpeed Insights (after the call has answered),
 * and the weekly report emailed with the `seo_weekly_report` template.
 */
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
    siteFetch: (url, init) => fetch(url, init),
    speedFetch: (url, init) => fetch(url, init),
    background: (work) => after(work),
    recipients: () => reportRecipients(store),
    sendReport: async (to, values) => {
      await sendTemplate("seo_weekly_report", to, values);
    },
    adminUrl: appUrl(),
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
