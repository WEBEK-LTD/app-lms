import { runAnalyticsNightly } from "@/lib/analytics/aggregate";
import { BOT_UNMATCHED_DAYS } from "@/lib/bot/types";
import { runMarketDaily } from "@/lib/market/daily";
import { runWeeklySummaries } from "@/lib/analytics/weekly";
import { purgeAnalyticsHistory } from "@/lib/analytics/retention";
import { appZone } from "@/lib/analytics/zone";
import { getStore } from "@/lib/data";
import { sendTemplate } from "@/lib/email/send";
import { appUrl, internalJobSecret } from "@/lib/env";
import { errorResponse, hasBearerToken, json } from "@/lib/http";
import { runDailyNotices } from "@/lib/notices";
import { remindEndingAddons } from "@/lib/addons/notify";
import { remindEndingYalla } from "@/lib/yalla/notify";
import { effectivePlans } from "@/lib/entitlements";
import { cancelStaleUploads } from "@/lib/media/files";
import { getMediaStorage } from "@/lib/media/storage";
import { sweepMediaFolders } from "@/lib/media/sweep";
import { noticeEndedPacks } from "@/lib/media/usage";
import { runAccountDeletions } from "@/lib/account/purge";
import { purgeContractsOfDeletedAccounts } from "@/lib/contracts/service";
import { requestDailyContractChecks } from "@/lib/contracts/auto";
import { contractDeps } from "@/lib/contracts/auto-env";
import { runAppPurges } from "@/lib/apps/deletion";
import { accountPurgeDeps, filesRemover, purgeDeps } from "@/lib/apps/purge-env";
import { runBuildRetention } from "@/lib/builds/retention";
import { runChatRetention } from "@/lib/chat/retention";
import { recordAllMilestones } from "@/lib/milestones/record";
import { recordProductDay } from "@/lib/admin/product-days";
import { recordJobRun } from "@/lib/watch/runs";
import { runWatch } from "@/lib/watch/watch";
import { dispatchSet, teamMail } from "@/lib/watch/env";
import type { DataStore } from "@/lib/data/store";
import { APP_ERROR_DAYS } from "@/lib/watch/app-errors";
import { MAIL_HISTORY_MONTHS } from "@/lib/mailing/types";
import { pruneDemoVisits } from "@/lib/live-activity/demo";
import { refreshRates } from "@/lib/money/rates";
import { runStudioMarketDaily } from "@/lib/studio-market/daily";
import { payoutNow } from "@/lib/studio-market/payout-clock";
import { getBlobStore } from "@/lib/blobs";
import { appPlan } from "@/lib/entitlements";
import { communityDeps } from "@/lib/community/deps";
import { runCommunityTrustDaily } from "@/lib/community/trust/daily";

/**
 * POST /api/internal/daily (roadmap 13.4): the daily job. Netlify's scheduled
 * function `netlify/functions/daily-notices.mts` calls it once a day with
 * `Authorization: Bearer $INTERNAL_JOB_SECRET`. It applies downgrades whose
 * date came, sends the plan-ending reminders (7 days, 1 day, the day) and
 * the app users notices, each once. 44 Then it counts each app's usage
 * statistics for the finished days and deletes raw events older than 90
 * days (72: 40 before), then each app's daily totals older than its plan
 * keeps them (72, lib/analytics/retention.ts), in batches. 51 Then storage packs that ended are looked at (a notice and an
 * email when the files are over the storage left) and uploads left unfinished
 * for two days are cancelled. 58 Devices signed out of Yallapp Business by
 * time (their refresh token ended) are deleted. 62 The media server's
 * folders of apps that no longer exist are removed after a week. 73 Apps
 * deleted by their owner more than 7 days ago are purged (their files and
 * rows), and the accounts whose deletion was asked for more than 7 days ago
 * are deleted, keeping their billing records (lib/account/purge.ts). 77 Chat
 * messages over a year old go unless kept, and the business hears 30 days
 * before (lib/chat/retention.ts). 78 Every account's milestones are
 * recorded, before deleted apps are purged (lib/milestones), then the day's
 * snapshot for Admin › Product (lib/admin/product-days.ts). 86.4 On Mondays
 * (to Wednesday), each active app's weekly summary goes to its owner. 78.3 Each run is
 * recorded; job runs older than 30 days go, and the watch checks that the
 * frequent job runs (lib/watch). Demo sign-ins kept for the website's live
 * activity card go after 7 days (lib/live-activity/demo.ts). 202 Old builds'
 * folders leave the files host (lib/builds/retention.ts). 135.6 First, the
 * day's exchange rates are read (lib/money/rates.ts). Safe to call again.
 */
export async function POST(request: Request): Promise<Response> {
  if (!hasBearerToken(request, internalJobSecret())) {
    return errorResponse(401, "unauthorized", "A valid job token is required.", { "www-authenticate": 'Bearer realm="yallapp-internal"' });
  }
  const store = await getStore();
  const now = new Date();
  // 78.3 Recorded as a run (lib/watch/runs.ts).
  return json(await recordJobRun(store, "daily", () => new Date(), () => runDaily(store, now)));
}

async function runDaily(store: DataStore, now: Date) {
  const deps = { store, baseUrl: appUrl(), mail: sendTemplate, now };
  // 135.6 The day's exchange rates, read once a day (the last good ones stay when it fails).
  const rates = await refreshRates({ store, now }).catch((e: unknown) => {
    console.error(`[daily] exchange rates: ${e instanceof Error ? e.message : String(e)}`);
    return null;
  });
  const report = await runDailyNotices(deps);
  // 47 Each app's days in its time zone.
  const analytics = await runAnalyticsNightly(store, now, undefined, async (appId) => {
    const app = await store.getAppById(appId);
    return app ? appZone(store, app) : "UTC";
  });
  // 86.4 The weekly summaries due (Mondays, by each app's time zone), once the days before are counted.
  const weekly = await runWeeklySummaries(deps).catch((e: unknown) => {
    console.error(`[daily] weekly summaries: ${e instanceof Error ? e.message : String(e)}`);
    return null;
  });
  // 72 Daily totals kept as long as each app's plan says.
  const analyticsHistory = await purgeAnalyticsHistory(store, await effectivePlans(store), now);
  const media = {
    storageNotices: (await noticeEndedPacks(deps, await effectivePlans(store))).length,
    uploadsCancelled: await cancelStaleUploads({ store, storage: getMediaStorage(), now }),
    folders: await sweepMediaFolders({ store, storage: getMediaStorage(), now }).catch((e: unknown) => {
      console.error(`[daily] media folders: ${e instanceof Error ? e.message : String(e)}`);
      return null;
    }),
  };
  // 133 Add-ons ending in 7 days: a notice and an email to renew them.
  const addonReminders = await remindEndingAddons(deps).then((made) => made.length).catch((e: unknown) => {
    console.error(`[daily] add-ons: ${e instanceof Error ? e.message : String(e)}`);
    return null;
  });
  // 238 Yalla LMS & theme ending in 7 days (still renewing): an email to renew them.
  await remindEndingYalla(deps).catch((e: unknown) => {
    console.error(`[daily] Yalla LMS & theme: ${e instanceof Error ? e.message : String(e)}`);
  });
  // 77 Chat messages kept a year, with a notice 30 days before.
  const chat = await runChatRetention({ ...deps, storage: getMediaStorage() }).catch((e: unknown) => {
    console.error(`[daily] chat: ${e instanceof Error ? e.message : String(e)}`);
    return null;
  });
  // 58 Yallapp Business devices whose refresh token ended are forgotten.
  const ownerDevicesPurged = await store.purgeOwnerDevices(now);
  // 70 Website sessions whose 14 days are over.
  const sessionsPurged = await store.deleteExpiredUserSessions(now);
  // 78 Milestones, from what the data shows, while deleted apps still have their builds.
  const milestones = await recordAllMilestones(store, now).catch((e: unknown) => {
    console.error(`[daily] milestones: ${e instanceof Error ? e.message : String(e)}`);
    return null;
  });
  // 78.2 Who has a plan running today.
  // 231 Yallapp Community: the automatic badges follow their rules (Blue, Green).
  const community = await communityTrustDaily(now).catch((e: unknown) => {
    console.error("[daily] community badges", e);
    return null;
  });
  const productDay = await recordProductDay(store, now)
    .then((d) => ({ day: d.day, clients: d.clients, withPlan: d.activeClientIds.length }))
    .catch((e: unknown) => {
      console.error(`[daily] product day: ${e instanceof Error ? e.message : String(e)}`);
      return null;
    });
  // 73 Deleted apps past their 7 days, then accounts whose deletion is due.
  const apps = await runAppPurges(purgeDeps(store, now));
  const accounts = await runAccountDeletions(accountPurgeDeps(store, now));
  // 254 Every automatic contract checked against its account's services (a plan that changed or ended, an add-on gone).
  const contractChecks = await requestDailyContractChecks(contractDeps(store, now)).catch((e: unknown) => {
    console.error(`[daily] contract checks: ${e instanceof Error ? e.message : String(e)}`);
    return null;
  });
  // 252 Contracts of accounts deleted more than 90 days ago.
  const contractsPurged = await purgeContractsOfDeletedAccounts(store, now).catch((e: unknown) => {
    console.error(`[daily] contracts: ${e instanceof Error ? e.message : String(e)}`);
    return null;
  });
  // 202 Old build files leave the files host: each app keeps its latest build's, until the store has it and the app is live there.
  const buildFiles = await runBuildRetention({ store, now, removeBuildFolder: filesRemover() }).catch((e: unknown) => {
    console.error(`[daily] build files: ${e instanceof Error ? e.message : String(e)}`);
    return null;
  });
  // 78.3 Job runs kept 30 days; the frequent job checked (it checks the others).
  const jobRunsPurged = await store.deleteJobRunsBefore(new Date(now.getTime() - 30 * 86_400_000));
  // 78.4 Apps' errors not seen for 90 days.
  const appErrorsPurged = await store.deleteAppErrorsBefore(new Date(now.getTime() - APP_ERROR_DAYS * 86_400_000));
  // 114 Email campaigns' opens, clicks and per-person rows kept 12 months (the privacy policy).
  const before = new Date(now);
  before.setUTCMonth(before.getUTCMonth() - MAIL_HISTORY_MONTHS);
  const mailHistory = await store.pruneMailHistory(before).catch((e: unknown) => {
    console.error(`[daily] mail history: ${e instanceof Error ? e.message : String(e)}`);
    return null;
  });
  // The app-builder bot: what it didn't understand, kept BOT_UNMATCHED_DAYS.
  const botUnmatchedPurged = await store.deleteBotUnmatchedBefore(new Date(now.getTime() - BOT_UNMATCHED_DAYS * 86_400_000)).catch((e: unknown) => {
    console.error(`[daily] bot phrases: ${e instanceof Error ? e.message : String(e)}`);
    return null;
  });
  // The website's live activity card: demo sign-ins kept 7 days.
  const demoVisitsPurged = await pruneDemoVisits(store, now).catch((e: unknown) => {
    console.error(`[daily] demo visits: ${e instanceof Error ? e.message : String(e)}`);
    return null;
  });
  // 115 Marketplaces: the club's memberships that ended or renew, the vendors' old web sign-ins, orders for later due.
  const marketplace = await runMarketDaily(store, now).catch((e: unknown) => {
    console.error(`[daily] marketplace: ${e instanceof Error ? e.message : String(e)}`);
    return null;
  });
  // 106.2 Studio Market: reminders before a template's plan ends, and its end (lib/studio-market/daily.ts).
  const studioMarket = await runStudioMarketDaily({
    store,
    blobs: getBlobStore(),
    now,
    baseUrl: appUrl(),
    mail: (key, to, values, options) => sendTemplate(key, to, values, options),
    planOf: async (clientId, appId) => appPlan(store, await store.getLicenseForApp(clientId, appId), now),
    // 106.11 On the 1st, the team is told the month's payouts are ready to prepare.
    alertMail: teamMail,
    payoutNow: payoutNow(),
  }).catch((e: unknown) => {
    console.error(`[daily] studio market: ${e instanceof Error ? e.message : String(e)}`);
    return null;
  });
  const watch = await runWatch({ store, now, mail: teamMail, jobs: ["frequent"], dispatch: dispatchSet() });
  return { ...report, rates, mailHistory, marketplace, studioMarket, analytics: { ...analytics, history: analyticsHistory, weekly }, media, addonReminders, chat, milestones, community, productDay, ownerDevicesPurged, sessionsPurged, deleted: { apps, accounts, contracts: contractsPurged }, contractChecks, buildFiles, jobRunsPurged, appErrorsPurged, botUnmatchedPurged, demoVisitsPurged, watch };
}

/** 231 The Community's daily trust run, on its own store. */
async function communityTrustDaily(now: Date) {
  const deps = await communityDeps({ ip: "daily-job", now });
  return runCommunityTrustDaily({ deps, store: deps.store, now });
}
