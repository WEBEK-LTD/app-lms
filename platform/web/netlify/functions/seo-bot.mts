// Netlify scheduled function (roadmap 269): every 10 minutes it asks the site
// for the SEO bot's next step, POST /api/internal/seo. Each call works for at
// most 10 seconds and saves where it got to; a new run starts once a day, so
// most calls answer at once that there's nothing to do. The work lives in
// src/lib/seo-bot/bot.ts (stepSeoBot), tested without Netlify.
//
// 276 It called once an hour, and a run's 13 seconds an hour didn't get
// through the site's pages before the run was given up after 3 hours: the
// run stayed "running" until the next day's. Now every 10 minutes, one call
// each, and it stops waiting at 13 seconds: Netlify's scheduler calls a
// function again when it hasn't answered within about 15 seconds, which would
// work on the same run twice at once.
//
// Needs INTERNAL_JOB_SECRET (32+ characters), like the other jobs.

export default async function seoBot(): Promise<Response> {
  const base = (process.env.URL ?? process.env.APP_URL ?? "").replace(/\/+$/, "");
  const secret = process.env.INTERNAL_JOB_SECRET;
  if (!base || !secret) {
    console.error("[seo-bot] URL or INTERNAL_JOB_SECRET is not set.");
    return new Response("Not configured", { status: 500 });
  }
  let response: Response;
  try {
    response = await fetch(`${base}/api/internal/seo`, {
      method: "POST",
      headers: { authorization: `Bearer ${secret}`, "user-agent": "yallapp-seo-bot" },
      signal: AbortSignal.timeout(13_000),
    });
  } catch (error) {
    // The site keeps working on its call; the next call carries on from where it saved.
    console.error("[seo-bot] no answer in 13 seconds:", error instanceof Error ? error.message : String(error));
    return new Response(null, { status: 504 });
  }
  const text = await response.text();
  if (!response.ok) console.error(`[seo-bot] ${response.status}: ${text.slice(0, 500)}`);
  return new Response(null, { status: response.ok ? 204 : 502 });
}

// Every 10 minutes, from 7 past.
export const config = { schedule: "7-59/10 * * * *" };
