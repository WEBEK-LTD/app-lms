// Netlify scheduled function (roadmap 13.4): it asks the site to run its
// daily job, POST /api/internal/daily, which applies downgrades whose date
// came and sends the owner notices (plan ending in 7 days, tomorrow and
// today; app users at 80% and 100%), each only once. The work itself lives
// in src/lib/notices.ts (runDailyNotices) and the route's steps, so it is
// tested without Netlify.
//
// 274 The job works in steps (src/lib/jobs/daily-steps.ts): each call works
// for about 10 seconds and the next carries on, so this runs every 5 minutes
// from 06:10 to 06:55 UTC; once the day's steps are done the site answers at
// once. Netlify's scheduler calls a function again when it hasn't answered
// within about 15 seconds (three runs of the job at once before 274), so
// this stops waiting at 13 seconds: the site keeps working on its call.
//
// Needs INTERNAL_JOB_SECRET (32+ characters) in the site's environment
// variables; the route refuses every request without it. Netlify runs
// scheduled functions on published deploys only.

export default async function dailyNotices(): Promise<Response> {
  const base = (process.env.URL ?? process.env.APP_URL ?? "").replace(/\/+$/, "");
  const secret = process.env.INTERNAL_JOB_SECRET;
  if (!base || !secret) {
    console.error("[daily-notices] URL or INTERNAL_JOB_SECRET is not set.");
    return new Response("Not configured", { status: 500 });
  }
  let response: Response;
  try {
    response = await fetch(`${base}/api/internal/daily`, {
      method: "POST",
      // 274 A scheduled call: the site keeps to its budget (and the daily job carries on from its saved steps).
      headers: { authorization: `Bearer ${secret}`, "user-agent": "yallapp-daily-notices", "x-yallapp-job": "scheduled" },
      signal: AbortSignal.timeout(13_000),
    });
  } catch (error) {
    // The site keeps working on its call; the next call carries on from the steps it saved.
    console.error("[daily-notices] no answer in 13 seconds; the next call carries on:", error instanceof Error ? error.message : String(error));
    return new Response(null, { status: 504 });
  }
  const text = await response.text();
  if (!response.ok) console.error(`[daily-notices] ${response.status}: ${text.slice(0, 500)}`);
  else console.log(`[daily-notices] ${text.slice(0, 500)}`);
  return new Response(null, { status: response.ok ? 204 : 502 });
}

// 274 Every 5 minutes from 06:10 to 06:55 UTC (09:10 to 09:55 in Türkiye): the first call starts the day, the others carry on.
export const config = { schedule: "10,15,20,25,30,35,40,45,50,55 6 * * *" };
