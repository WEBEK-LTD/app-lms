import { hasCourierJobs } from "../delivery/courier-app";
import { reviewNotes } from "../delivery/review";
import { deliverySettingsOf } from "../delivery/settings";
import type { DataStore } from "../data/store";
import type { App, Build, PublishingRequest } from "../data/types";
import { reachesTeam } from "../publishing/service";
import { isLiveEverywhere } from "../publishing/steps";
import { teamSendsPlay, versionsWaiting, type PlayWait } from "../publishing/play-uploads";
import { schoolReviewNotes } from "../school/review";
import { loadUniSettings } from "../university/settings";

/** What Admin › Publishing works on, for its page and for Yallapp Business (326). */

export interface WaitingVersion {
  app: App;
  build: Build;
  wait: PlayWait;
}

export type QueueTab = "open" | "live" | "unpaid";

export interface PublishingQueue {
  /** Every request to publish for a client, the oldest first. */
  all: PublishingRequest[];
  tabOf: (request: PublishingRequest) => QueueTab;
  /** 283.11 The versions that need the team's hands on Google Play, the longest waiting first. */
  byHand: WaitingVersion[];
}

export async function publishingQueue(store: DataStore, apps: readonly App[], now: Date): Promise<PublishingQueue> {
  const all = await store.listManagedPublishingRequests();
  // 187 Which requests' apps have a paid plan running now; the others wait for it, apart from the queue (320 so do those in a free trial).
  const paid = new Set((await Promise.all(all.map(async (r) => ((await reachesTeam(store, { id: r.appId, clientId: r.clientId }, now)) ? r.appId : null)))).filter((id): id is string => id !== null));
  const appOf = new Map(apps.map((app) => [app.id, app]));
  const byHand = (
    await Promise.all(
      all.map(async (request): Promise<WaitingVersion[]> => {
        const app = appOf.get(request.appId);
        if (!app || !paid.has(app.id) || !teamSendsPlay(app, request)) return [];
        return versionsWaiting(await store.listBuildsByApp(app.id, 20, "all")).map(({ build, wait }) => ({ app, build, wait }));
      }),
    )
  )
    .flat()
    .sort((a, b) => (a.build.finishedAt ?? a.build.createdAt).getTime() - (b.build.finishedAt ?? b.build.createdAt).getTime());
  return { all, tabOf: (r) => (isLiveEverywhere(r) ? "live" : paid.has(r.appId) ? "open" : "unpaid"), byHand };
}

/** 104.7 A delivery app's notes for the reviewers of both its apps; 105.4.7b a school's: one sign-in, each role. */
export async function appReviewNotes(store: DataStore, app: App | null): Promise<{ customer: string; courier: string | null } | null> {
  if (!app) return null;
  if (hasCourierJobs(app)) return reviewNotes(app, deliverySettingsOf(await store.getDeliverySettings(app.id)));
  const school = app.connector?.kind === "school" ? schoolReviewNotes(app, { university: (await loadUniSettings(store, app.id)).enabled }) : null;
  return school ? { customer: school, courier: null } : null;
}
