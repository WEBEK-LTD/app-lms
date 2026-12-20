// Netlify scheduled function (roadmap 61): every 5 minutes it asks the site to
// run its frequent job, POST /api/internal/frequent, which sends the
// notifications to apps' users whose time came (Dashboard › App notifications
// › Send later, and Yallapp Business) and pushes the announcements that
// started to the owners' phones, each once. The work lives in
// src/lib/jobs/frequent.ts (runFrequentJobs), so it is tested without Netlify.
//
// 274 The site's run keeps to about 10 seconds (src/lib/jobs/budget.ts), and
// this stops waiting at 13: Netlify's scheduler calls a function again when it
// hasn't answered within about 15 seconds, which ran the job twice at once.
//
// Needs INTERNAL_JOB_SECRET (32+ characters), like the daily job.

export default async function frequentJobs(): Promise<Response> {
  const base = (process.env.URL ?? process.env.APP_URL ?? "").replace(/\/+$/, "");
  const secret = process.env.INTERNAL_JOB_SECRET;
  if (!base || !secret) {
    console.error("[frequent-jobs] URL or INTERNAL_JOB_SECRET is not set.");
    return new Response("Not configured", { status: 500 });
  }
  let response: Response;
  try {
    response = await fetch(`${base}/api/internal/frequent`, {
      method: "POST",
      // 274 A scheduled call: the site keeps to its budget (and the daily job carries on from its saved steps).
      headers: { authorization: `Bearer ${secret}`, "user-agent": "yallapp-frequent-jobs", "x-yallapp-job": "scheduled" },
      signal: AbortSignal.timeout(13_000),
    });
  } catch (error) {
    // The site keeps working on its call; what it didn't reach waits for the next run.
    console.error("[frequent-jobs] no answer in 13 seconds:", error instanceof Error ? error.message : String(error));
    return new Response(null, { status: 504 });
  }
  const text = await response.text();
  if (!response.ok) console.error(`[frequent-jobs] ${response.status}: ${text.slice(0, 500)}`);
  return new Response(null, { status: response.ok ? 204 : 502 });
}

// Every 5 minutes.
export const config = { schedule: "*/5 * * * *" };
