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
import { remindContracts } from "@/lib/contracts/remind";
import { ownerPushDeps } from "@/lib/owner/push-env";
import { contractDeps } from "@/lib/contracts/auto-env";
import { runAppPurges } from "@/lib/apps/deletion";
import { accountPurgeDeps, filesRemover, purgeDeps } from "@/lib/apps/purge-env";
import { runBuildRetention } from "@/lib/builds/retention";
import { runChatRetention } from "@/lib/chat/retention";
import { recordMilestonesFrom } from "@/lib/milestones/record";
import { remindRealtyPayments } from "@/lib/realty/reminders";
import { getRealtyStore } from "@/lib/realty/store/server";
import { recordProductDay } from "@/lib/admin/product-days";
import { purgeWaitingPictures } from "@/lib/owner/content/pictures";
import { runStaffDaily } from "@/lib/staff/job";
import { getStaffStore } from "@/lib/staff/store/server";
import { recordJobRun } from "@/lib/watch/runs";
import { runWatch } from "@/lib/watch/watch";
import { dispatchSet, teamMail } from "@/lib/watch/env";
import type { DataStore } from "@/lib/data/store";
import { APP_ERROR_DAYS } from "@/lib/watch/app-errors";
import { MAIL_HISTORY_MONTHS } from "@/lib/mailing/types";
import { pruneDemoVisits } from "@/lib/live-activity/demo";
import { pruneSiteVisits } from "@/lib/site-analytics/prune";
import { refreshRates } from "@/lib/money/rates";
import { runStudioMarketDaily } from "@/lib/studio-market/daily";
import { payoutNow } from "@/lib/studio-market/payout-clock";
import { getBlobStore } from "@/lib/blobs";
import { appPlan } from "@/lib/entitlements";
import { communityDeps } from "@/lib/community/deps";
import { runCommunityTrustDaily } from "@/lib/community/trust/daily";
import { DAILY_BUDGET_MS, isScheduledCall } from "@/lib/jobs/budget";
import { finished, progressOn, runDailySteps, type DailyStep } from "@/lib/jobs/daily-steps";
import { platformSetting } from "@/lib/settings/platform";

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
 *
 * 274 In steps (lib/jobs/daily-steps.ts): each call works through the day's
 * steps not done yet for at most DAILY_BUDGET_MS and answers `more` while
 * some are left; the scheduled function calls every 5 minutes from 06:10 to
 * 06:55 UTC (with `x-yallapp-job: scheduled`), and its calls after the day's
 * last step answer at once (not recorded as runs), as does one while another
 * works. A call without that header (the team by hand, the tests) runs every
 * step from the first, as before.
 */
export async function POST(request: Request): Promise<Response> {
  if (!hasBearerToken(request, internalJobSecret())) {
    return errorResponse(401, "unauthorized", "A valid job token is required.", { "www-authenticate": 'Bearer realm="yallapp-internal"' });
  }
  const started = Date.now();
  const scheduled = isScheduledCall(request);
  const store = await getStore();
  const now = new Date();
  const steps = dailySteps(store, now);
  if (scheduled) {
    // 274 Nothing left today, or another call working: answered at once, not recorded as a run.
    const progress = progressOn((await platformSetting(store, "dailyJob", { fresh: true }))?.value ?? null, now);
    const left = steps.map((s) => s.name).filter((name) => !progress.done.includes(name));
    if (left.length === 0) return json({ day: progress.day, more: false, left: [], failed: [] });
    if (progress.busyUntil && Date.parse(progress.busyUntil) > now.getTime()) return json({ day: progress.day, more: true, left, failed: [], busy: true });
  }
  // 78.3 Recorded as a run (lib/watch/runs.ts); a step that failed fails the run's record (the other steps went on).
  // 274 A scheduled call works for DAILY_BUDGET_MS from the day's saved steps; any other call runs every step, from the first.
  return json(
    await recordJobRun(store, "daily", () => new Date(), async () => {
      const report = await runDailySteps({ store, steps, now, budgetMs: scheduled ? DAILY_BUDGET_MS - (Date.now() - started) : Number.POSITIVE_INFINITY, fresh: !scheduled });
      if (report.failed.length) throw new Error(`Daily steps failed: ${report.failed.join(", ")} (the others went on; see the log).`);
      return { day: report.day, more: report.more, left: report.left, failed: report.failed, ...dailyReport(report.ran) };
    }),
  );
}

/**
 * 274 The answer as it was before the steps: the notices' counts at the top,
 * then each part under its own name (only the steps this call ran).
 */
function dailyReport(ran: Record<string, unknown>): Record<string, unknown> {
  const has = (name: string) => Object.prototype.hasOwnProperty.call(ran, name);
  const out: Record<string, unknown> = { ...((ran["notices"] as Record<string, unknown> | null) ?? {}) };
  const named: [string, string][] = [
    ["rates", "rates"],
    ["mail history", "mailHistory"],
    ["marketplace", "marketplace"],
    ["studio market", "studioMarket"],
    ["media", "media"],
    ["add-on reminders", "addonReminders"],
    ["chat", "chat"],
    ["milestones", "milestones"],
    ["community badges", "community"],
    ["product day", "productDay"],
    ["owner devices", "ownerDevicesPurged"],
    ["sessions", "sessionsPurged"],
    ["contract checks", "contractChecks"],
    ["build files", "buildFiles"],
    ["job runs", "jobRunsPurged"],
    ["app errors", "appErrorsPurged"],
    ["bot phrases", "botUnmatchedPurged"],
    ["demo visits", "demoVisitsPurged"],
    ["watch", "watch"],
  ];
  for (const [step, key] of named) if (has(step)) out[key] = ran[step];
  if (has("analytics") || has("analytics history") || has("weekly summaries")) {
    out.analytics = {
      ...((ran["analytics"] as Record<string, unknown> | null) ?? {}),
      ...(has("analytics history") ? { history: ran["analytics history"] } : {}),
      ...(has("weekly summaries") ? { weekly: ran["weekly summaries"] } : {}),
    };
  }
  if (has("deleted apps") || has("deleted accounts") || has("contracts")) {
    out.deleted = { apps: ran["deleted apps"], accounts: ran["deleted accounts"], contracts: ran["contracts"] };
  }
  return out;
}

/** 274 A step's work that may fail without stopping the day: logged, its report null. */
function logged<T>(name: string, work: Promise<T>): Promise<T | null> {
  return work.catch((e: unknown) => {
    console.error(`[daily] ${name}: ${e instanceof Error ? e.message : String(e)}`);
    return null;
  });
}

/** 274 The daily job's steps, in their order (each was a part of the one long run before). */
function dailySteps(store: DataStore, now: Date): DailyStep[] {
  const deps = { store, baseUrl: appUrl(), mail: sendTemplate, now };
  return [
    // 135.6 The day's exchange rates, read once a day (the last good ones stay when it fails); never more than 8 seconds of waiting.
    {
      name: "rates",
      run: async ({ budgetMs }) =>
        finished(await logged("exchange rates", refreshRates({ store, now, fetcher: (url, init) => fetch(url, { ...init, signal: AbortSignal.timeout(Math.max(1000, Math.min(8000, budgetMs - 500))) }) }))),
    },
    // 13.4 Downgrades due, the plan-ending reminders and the app users notices.
    { name: "notices", minMs: 4000, run: async () => finished(await runDailyNotices(deps)) },
    // 47 Each app's days in its time zone, within the time left; the rest in the next call.
    {
      name: "analytics",
      run: async ({ budgetMs }) => {
        const analytics = await runAnalyticsNightly(store, now, budgetMs, async (appId) => {
          const app = await store.getAppById(appId);
          return app ? appZone(store, app) : "UTC";
        });
        return { report: analytics, more: !analytics.finished };
      },
    },
    // 86.4 The weekly summaries due (Mondays, by each app's time zone), once the days before are counted.
    { name: "weekly summaries", run: async () => finished(await logged("weekly summaries", runWeeklySummaries(deps))) },
    // 72 Daily totals kept as long as each app's plan says.
    {
      name: "analytics history",
      run: async ({ budgetMs }) => {
        const history = await purgeAnalyticsHistory(store, await effectivePlans(store), now, { budgetMs });
        return { report: history, more: !history.finished };
      },
    },
    {
      name: "media",
      run: async () =>
        finished({
          storageNotices: (await noticeEndedPacks(deps, await effectivePlans(store))).length,
          uploadsCancelled: await cancelStaleUploads({ store, storage: getMediaStorage(), now }),
          folders: await logged("media folders", sweepMediaFolders({ store, storage: getMediaStorage(), now })),
        }),
    },
    // 133 Add-ons ending in 7 days: a notice and an email to renew them.
    { name: "add-on reminders", run: async () => finished(await logged("add-ons", remindEndingAddons(deps).then((made) => made.length))) },
    // 238 Yalla LMS & theme ending in 7 days (still renewing): an email to renew them.
    { name: "Yalla reminders", run: async () => finished(await logged("Yalla LMS & theme", remindEndingYalla(deps))) },
    // 77 Chat messages kept a year, with a notice 30 days before.
    { name: "chat", run: async () => finished(await logged("chat", runChatRetention({ ...deps, storage: getMediaStorage() }))) },
    // 58 Yallapp Business devices whose refresh token ended are forgotten.
    { name: "owner devices", run: async () => finished(await store.purgeOwnerDevices(now)) },
    // 301 The team's: phones whose session ended, email past the 90 days we keep, personal mailboxes of people who left.
    // 315 Photos sent from Yallapp Business that no entry took.
    { name: "phone photos", run: async () => finished(await logged("phone photos", purgeWaitingPictures(now))) },
    { name: "team phones and mailboxes", run: async () => finished(await logged("team", getStaffStore().then((staff) => runStaffDaily({ store, staff, now, account: null })))) },
    // 70 Website sessions whose 14 days are over.
    { name: "sessions", run: async () => finished(await store.deleteExpiredUserSessions(now)) },
    // 78 Milestones, from what the data shows, while deleted apps still have their builds; account by account, carried on in the next call.
    {
      name: "milestones",
      run: async ({ deadline, cursor }) => {
        const m = await recordMilestonesFrom(store, now, { after: cursor, deadline });
        return { report: { clients: m.clients, added: m.added }, more: m.next !== null, cursor: m.next };
      },
    },
    // 231 Yallapp Community: the automatic badges follow their rules (Blue, Green).
    { name: "community badges", run: async () => finished(await logged("community badges", communityTrustDaily(now))) },
    // 78.2 Who has a plan running today.
    {
      name: "product day",
      run: async () => finished(await logged("product day", recordProductDay(store, now).then((d) => ({ day: d.day, clients: d.clients, withPlan: d.activeClientIds.length })))),
    },
    // 73 Deleted apps past their 7 days, then accounts whose deletion is due.
    { name: "deleted apps", run: async () => finished(await runAppPurges(purgeDeps(store, now))) },
    { name: "deleted accounts", run: async () => finished(await runAccountDeletions(accountPurgeDeps(store, now))) },
    // 254 Every automatic contract checked against its account's services (a plan that changed or ended, an add-on gone).
    { name: "contract checks", run: async () => finished(await logged("contract checks", requestDailyContractChecks(contractDeps(store, now)))) },
    // 315 The contract's week in Yallapp Business is about to end, or just did.
    { name: "contract reminders", run: async () => finished(await logged("contract reminders", ownerPushDeps(now, store).then(remindContracts))) },
    // 252 Contracts of accounts deleted more than 90 days ago.
    { name: "contracts", run: async () => finished(await logged("contracts", purgeContractsOfDeletedAccounts(store, now))) },
    // 202 Old build files leave the files host: each app keeps its latest build's, until the store has it and the app is live there.
    {
      name: "build files",
      run: async ({ deadline, cursor }) => {
        const files = await logged("build files", runBuildRetention({ store, now, removeBuildFolder: filesRemover() }, undefined, { after: cursor, deadline }));
        return { report: files, more: !!files?.next, cursor: files?.next ?? null };
      },
    },
    // 78.3 Job runs kept 30 days.
    { name: "job runs", run: async () => finished(await store.deleteJobRunsBefore(new Date(now.getTime() - 30 * 86_400_000))) },
    // 78.4 Apps' errors not seen for 90 days.
    { name: "app errors", run: async () => finished(await store.deleteAppErrorsBefore(new Date(now.getTime() - APP_ERROR_DAYS * 86_400_000))) },
    // 114 Email campaigns' opens, clicks and per-person rows kept 12 months (the privacy policy).
    {
      name: "mail history",
      run: async () => {
        const before = new Date(now);
        before.setUTCMonth(before.getUTCMonth() - MAIL_HISTORY_MONTHS);
        return finished(await logged("mail history", store.pruneMailHistory(before)));
      },
    },
    // The app-builder bot: what it didn't understand, kept BOT_UNMATCHED_DAYS.
    { name: "bot phrases", run: async () => finished(await logged("bot phrases", store.deleteBotUnmatchedBefore(new Date(now.getTime() - BOT_UNMATCHED_DAYS * 86_400_000)))) },
    // 300 The website's own statistics: a day's salt goes two days later, visits after KEPT_MONTHS.
    { name: "site visits", run: async () => finished(await logged("site visits", pruneSiteVisits(store, now))) },
    // The website's live activity card: demo sign-ins kept 7 days.
    { name: "demo visits", run: async () => finished(await logged("demo visits", pruneDemoVisits(store, now))) },
    // 115 Marketplaces: the club's memberships that ended or renew, the vendors' old web sign-ins, orders for later due.
    // 310 Whoever has an instalment of a home due in three days hears of it.
    { name: "realty payments", run: async () => finished(await logged("realty payments", getRealtyStore().then((realty) => remindRealtyPayments({ store, realty, now })))) },
    { name: "marketplace", run: async () => finished(await logged("marketplace", runMarketDaily(store, now))) },
    // 106.2 Studio Market: reminders before a template's plan ends, and its end (lib/studio-market/daily.ts).
    {
      name: "studio market",
      run: async () =>
        finished(
          await logged(
            "studio market",
            runStudioMarketDaily({
              store,
              blobs: getBlobStore(),
              now,
              baseUrl: appUrl(),
              mail: (key, to, values, options) => sendTemplate(key, to, values, options),
              planOf: async (clientId, appId) => appPlan(store, await store.getLicenseForApp(clientId, appId), now),
              // 106.11 On the 1st, the team is told the month's payouts are ready to prepare.
              alertMail: teamMail,
              payoutNow: payoutNow(),
            }),
          ),
        ),
    },
    // 78.3 The frequent job checked (it checks the others).
    { name: "watch", run: async () => finished(await runWatch({ store, now, mail: teamMail, jobs: ["frequent"], dispatch: dispatchSet() })) },
  ];
}

/** 231 The Community's daily trust run, on its own store. */
async function communityTrustDaily(now: Date) {
  const deps = await communityDeps({ ip: "daily-job", now });
  return runCommunityTrustDaily({ deps, store: deps.store, now });
}
