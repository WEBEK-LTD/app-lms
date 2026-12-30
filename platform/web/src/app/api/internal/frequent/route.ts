import { pipelineRuns, startPipeline, startScreenshots } from "@/lib/builds/dispatch";
import { preflightDeps } from "@/lib/builds/preflight-env";
import { getBlobStore } from "@/lib/blobs";
import { getStore } from "@/lib/data";
import { appMailDelivered, sendAppMail, sendTemplate } from "@/lib/email/send";
import { appUrl, encryptionKey, integrationChecksOn, internalJobSecret, licenseRefreshTestUrl, paymentApiUrls, signingSecret } from "@/lib/env";
import { openMailer } from "@/lib/mail";
import { getPlans } from "@/lib/settings/platform";
import { runIntegrationChecks } from "@/lib/integrations/schedule";
import { checkPendingPayments } from "@/lib/payments/pending";
import { checkDueSubscriptions, remindRenewalsSoon, remindTrialsEnding, stopLeftRenewals } from "@/lib/billing/subscriptions";
import { renewalDelivery, sendRenewalSoonMail, subscriptionDeps } from "@/lib/billing/subscription-env";
import { sendTrialEndingMail } from "@/lib/billing/plan-mail";
import { finishUndelivered } from "@/lib/billing/undelivered";
import { fetchWaitingPhotos } from "@/lib/market/photos";
import { safeFetcher } from "@/lib/net/safe-fetch";
import { errorResponse, hasBearerToken, json } from "@/lib/http";
import { runFrequentJobs } from "@/lib/jobs/frequent";
import { runDueContractSyncs } from "@/lib/contracts/auto";
import { contractDeps } from "@/lib/contracts/auto-env";
import { communityDeps } from "@/lib/community/deps";
import { runEventReminders } from "@/lib/community/engage/events";
import { runRekey } from "@/lib/jobs/rekey";
import { FREQUENT_BUDGET_MS, isScheduledCall, jobBudget, partTimes, rotated } from "@/lib/jobs/budget";
import { ownerPushDeps } from "@/lib/owner/push-env";
import { recordJobRun } from "@/lib/watch/runs";
import { alertFailedScheduledPushes, runWatch } from "@/lib/watch/watch";
import { dispatchSet, teamMail } from "@/lib/watch/env";
import { poolParent, yallappFirebase } from "@/lib/firebase/env";

/**
 * POST /api/internal/frequent (roadmap 61): the frequent job. Netlify's
 * scheduled function `netlify/functions/frequent-jobs.mts` calls it every 5
 * minutes with `Authorization: Bearer $INTERNAL_JOB_SECRET`. It sends the
 * notifications to apps' users whose time came (Send later) and pushes the
 * announcements that started to the owners' phones (Yallapp Business), each
 * once, and 68 asks the WordPress sites of plans that just ended to check
 * their license (lib/jobs/frequent.ts). 78.3 Each run is recorded, then the
 * watch looks at builds, the other jobs, crashes and failed pushes
 * (lib/watch). 79.2 Then, when there are any, it moves encrypted values to the
 * current key for a few seconds (lib/jobs/rekey.ts). 80.2 Then a few apps'
 * connections are checked again, each app once a day (lib/integrations/schedule.ts).
 * 80.3 And payments left pending are asked about at their provider (lib/payments/pending.ts), 291.12 Studio
 * Market templates, Community courses and what clients pay their agency too;
 * 291.4 subscriptions past their period's end, at Stripe or PayPal (lib/billing/subscriptions.ts),
 * where renewals that were to stop and still go on are stopped again; 291.12 and what was
 * paid but not all given is given (lib/billing/undelivered.ts).
 * 115 Then a few picture links from marketplace imports become products' photos (lib/market/photos.ts).
 * 274 In a scheduled call (`x-yallapp-job: scheduled`) those last parts share what is left
 * of the run's 10 seconds (lib/jobs/budget.ts): one that no longer fits waits for the
 * next run, and the log says so.
 * Safe to call again, also at the same time.
 */
export async function POST(request: Request): Promise<Response> {
  if (!hasBearerToken(request, internalJobSecret())) {
    return errorResponse(401, "unauthorized", "A valid job token is required.", { "www-authenticate": 'Bearer realm="yallapp-internal"' });
  }
  // 274 A scheduled run within FREQUENT_BUDGET_MS (lib/jobs/budget.ts), counted from the start; a call by hand or a test does everything.
  const budget = jobBudget("frequent", isScheduledCall(request) ? FREQUENT_BUDGET_MS : Number.POSITIVE_INFINITY);
  // 274.8 How long each part takes, logged when the run is slow.
  const times = partTimes();
  const store = await getStore();
  const now = new Date();
  // 78.3 Recorded as a run; then the watch: builds, the other jobs, crashes and failed pushes.
  const report = await recordJobRun(store, "frequent", () => new Date(), async () => {
    const jobs = await runFrequentJobs({
      store,
      key: encryptionKey(),
      now,
      ownerPush: await ownerPushDeps(now, store),
      refresh: { testSiteUrl: licenseRefreshTestUrl() },
      // 87.4 Automatic builds: the checks before them, and the pipeline started at once.
      preflight: preflightDeps(store),
      startPipeline,
      teamMail,
      // 140 A build waiting 10 minutes with no run going: the pipeline asked again.
      pipelineRuns,
      // 139 The store screenshots' workflow, started once when a run was queued.
      startScreenshots,
      // 114 Email campaigns due start; netlify/functions/mail-campaigns.mts sends the rest every minute.
      mail: await mailDeps(store),
      // 136 Yallapp's Firebase, when it's set up here.
      firebase: await firebaseJobDeps(store),
      // 239 Release uploads left unfinished for an hour: their parts removed.
      releaseUploads: getBlobStore(),
      times,
      // 212 "It's back" emailed too, when the app's email goes out.
      stockMail: async (app, to, mail) => {
        if (app.demo || !(await appMailDelivered(store, app))) return;
        await sendAppMail(store, app, { to, subject: mail.subject, text: mail.text });
      },
    });
    await alertFailedScheduledPushes(store, jobs.notifications.failed, now, teamMail);
    times.done("failed notifications");
    const watch = await runWatch({ store, now, mail: teamMail, jobs: ["daily", "webhooks", "pipeline"], dispatch: dispatchSet(), crashes: true });
    times.done("watch");
    // 274 The parts below share what is left of the run's budget: one that no longer fits waits for the next run (logged).
    // Each run starts with the next of them, so none waits behind the others for good.
    const tail = {
      // 79.2 A few seconds of moving encrypted values to the current key, when there is any to move.
      rekey: () => budget.part("rekey", (budgetMs) => runRekey(store, encryptionKey(), { budgetMs }), { budgetMs: 5000 }),
      // 80.2 A few apps' connections checked again, once a day each.
      integrations: () =>
        integrationChecksOn()
          ? budget.part("integrations", (budgetMs) => runIntegrationChecks({ store, encryptionKey: encryptionKey(), now, baseUrl: appUrl(), mail: sendTemplate, teamMail, paymentUrls: paymentApiUrls(), budgetMs, limit: 10 }), { budgetMs: 5000 })
          : Promise.resolve(null),
      // 80.3 Payments whose provider never called back, asked about.
      pendingPayments: () => budget.part("pending payments", (budgetMs) => checkPendingPayments({ store, now, budgetMs, limit: 20 }), { budgetMs: 5000 }),
      // 291.12 Payments taken whose delivery stopped half way: what was left is given, and the client told, once.
      undelivered: () => budget.part("undelivered payments", (budgetMs) => finishUndelivered({ store, now, budgetMs, limit: 10, renewal: renewalDelivery(store, now) }), { budgetMs: 5000 }),
      // 291.4 Renewals whose webhook never came: subscriptions past their period's end, asked about once an hour.
      subscriptions: () => budget.part("subscriptions", (budgetMs) => checkDueSubscriptions({ store, now, budgetMs, limit: 5, depsFor: (s) => subscriptionDeps(store, s) }), { budgetMs: 5000 }),
      // 291 Renewals left going though they were to stop (a deleted app or account, or 291.12 one the gateway didn't stop when asked), tried again.
      renewalsToStop: () => budget.part("renewals to stop", (budgetMs) => stopLeftRenewals({ store, now, budgetMs, encryptionKey: encryptionKey(), urls: paymentApiUrls() }), { budgetMs: 5000 }),
      // 291 A renewal of a year or more, told 7 days before it's charged (once).
      renewalsSoon: () => budget.part("renewal reminders", () => remindRenewalsSoon({ store, now, baseUrl: appUrl(), mail: (s) => sendRenewalSoonMail(store, s) })),
      // 320 A free trial's first charge, told 2 days before it (once).
      trialsEnding: () => budget.part("trial reminders", () => remindTrialsEnding({ store, now, baseUrl: appUrl(), mail: (s) => sendTrialEndingMail(store, s) })),
      // 115 Picture links from marketplace imports fetched into products' photos, a few each run.
      productPhotos: () => budget.part("product photos", (budgetMs) => fetchWaitingPhotos({ store, now: () => new Date(), fetcher: safeFetcher(), budgetMs, limit: 30 }), { budgetMs: 5000 }),
      // 234 Yallapp Community's events: the day-before and hour-before reminders to those going (push and email).
      communityEvents: () => budget.part("community event reminders", () => communityEventReminders(now)),
      // 254 Automatic contracts due (their wait after a payment is over, or a failed one tried again).
      contracts: () => budget.part("automatic contracts", () => runDueContractSyncs(contractDeps(store, now))),
    };
    const done: { [K in keyof typeof tail]?: Awaited<ReturnType<(typeof tail)[K]>> } = {};
    for (const name of rotated(Object.keys(tail) as (keyof typeof tail)[], Math.floor(now.getTime() / 300_000))) {
      (done as Record<string, unknown>)[name] = await tail[name]();
      times.done(name);
    }
    const { rekey = null, integrations = null, pendingPayments = null, undelivered = null, subscriptions = null, renewalsToStop = null, renewalsSoon = null, trialsEnding = null, productPhotos = null, communityEvents = null, contracts = null } = done;
    budget.report();
    const slow = times.line("frequent");
    if (slow) console.log(slow);
    return { ...jobs, watch, rekey: rekey && { moved: rekey.moved, failed: rekey.failed, done: rekey.done }, integrations, pendingPayments, undelivered, subscriptions, renewalsToStop, renewalsSoon, trialsEnding, productPhotos, communityEvents, contracts, later: budget.later };
  });
  return json(report);
}

/** 136 Yallapp's Firebase for the frequent job: null when it isn't set up here (nothing calls Google then). */
async function firebaseJobDeps(store: Awaited<ReturnType<typeof getStore>>) {
  const firebase = yallappFirebase(store);
  return firebase ? { registrations: firebase.registrations(), projects: firebase.projects(await poolParent(store), teamMail), mail: teamMail } : null;
}

/** 114 How the frequent job sends email campaigns; without SIGNING_SECRET they wait (their links couldn't be signed). */
async function mailDeps(store: Awaited<ReturnType<typeof getStore>>) {
  let secret: string;
  try {
    secret = signingSecret();
  } catch {
    return undefined;
  }
  return { now: () => new Date(), baseUrl: appUrl(), secret, mailer: () => openMailer(store), plans: await getPlans(store) };
}

/** 234 The Community's event reminders, on its own store. */
async function communityEventReminders(now: Date) {
  const deps = await communityDeps({ ip: "frequent-job", now });
  return runEventReminders({ deps, store: deps.store, now });
}
