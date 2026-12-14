import { getStore } from "@/lib/data";
import { internalJobSecret } from "@/lib/env";
import { errorResponse, hasBearerToken, json } from "@/lib/http";
import { BOT_ACTOR, stepSeoBot } from "@/lib/seo-bot/bot";
import { seoBotDeps, seoBotDue } from "@/lib/seo-bot/run";
import { recordJobRun } from "@/lib/watch/runs";

/**
 * 269 POST /api/internal/seo: the SEO bot's next step (lib/seo-bot/bot.ts)
 * for a few seconds. `netlify/functions/seo-bot.mts` calls it every hour
 * with `Authorization: Bearer $INTERNAL_JOB_SECRET`, again while `more` says
 * the run has more to do. A run starts once a day; a call with nothing to do
 * answers at once and isn't recorded. Safe to call again.
 */
export const dynamic = "force-dynamic";

/** Well under a function's time limit, with room for saving and the answer; the scheduled function calls again while there's more. */
const BUDGET_MS = 15_000;

export async function POST(request: Request): Promise<Response> {
  if (!hasBearerToken(request, internalJobSecret())) {
    return errorResponse(401, "unauthorized", "A valid job token is required.", { "www-authenticate": 'Bearer realm="yallapp-internal"' });
  }
  const store = await getStore();
  if (!(await seoBotDue(store, new Date()))) return json({ more: false, idle: true });
  const step = await recordJobRun(store, "seo", () => new Date(), async () => {
    const result = await stepSeoBot(seoBotDeps(store), { trigger: "schedule", actor: BOT_ACTOR, budgetMs: BUDGET_MS });
    return { more: result.more, run: result.run?.id ?? null, stage: result.run?.stage ?? null, changes: result.run?.summary.changes ?? 0, idle: result.idle ?? null };
  });
  return json(step);
}
