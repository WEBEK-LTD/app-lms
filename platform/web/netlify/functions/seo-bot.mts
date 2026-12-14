// Netlify scheduled function (roadmap 269): every hour it asks the site for
// the SEO bot's next step, POST /api/internal/seo, and asks again (up to
// three times in all, while a whole call still fits in its 30 seconds) while the answer says the run has
// more to do. Each call works for at most 15 seconds; a new run starts once
// a day, so most hours the site answers at once that there's nothing to do.
// The work lives in src/lib/seo-bot/bot.ts (stepSeoBot), tested without
// Netlify.
//
// Needs INTERNAL_JOB_SECRET (32+ characters), like the other jobs.

export default async function seoBot(): Promise<Response> {
  const base = (process.env.URL ?? process.env.APP_URL ?? "").replace(/\/+$/, "");
  const secret = process.env.INTERNAL_JOB_SECRET;
  if (!base || !secret) {
    console.error("[seo-bot] URL or INTERNAL_JOB_SECRET is not set.");
    return new Response("Not configured", { status: 500 });
  }
  const started = Date.now();
  for (let call = 0; call < 3; call += 1) {
    // Another call only when a whole one (15 seconds of work) still fits in the function's 30.
    if (call > 0 && Date.now() - started > 12_000) break;
    let response: Response;
    try {
      response = await fetch(`${base}/api/internal/seo`, {
        method: "POST",
        headers: { authorization: `Bearer ${secret}`, "user-agent": "yallapp-seo-bot" },
        signal: AbortSignal.timeout(Math.max(1_000, 28_000 - (Date.now() - started))),
      });
    } catch (error) {
      // The site keeps working on its call; the next hour carries on from where it saved.
      console.error("[seo-bot]", error instanceof Error ? error.message : String(error));
      return new Response(null, { status: 504 });
    }
    const text = await response.text();
    if (!response.ok) {
      console.error(`[seo-bot] ${response.status}: ${text.slice(0, 500)}`);
      return new Response(null, { status: 502 });
    }
    let more = false;
    try {
      more = (JSON.parse(text) as { more?: boolean }).more === true;
    } catch {
      more = false;
    }
    if (!more) break;
  }
  return new Response(null, { status: 204 });
}

// Every hour, at 17 past.
export const config = { schedule: "17 * * * *" };
