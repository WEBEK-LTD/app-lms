import { appsReport, appsTables, readApps } from "@/lib/admin/business/apps";
import { requireAdmin } from "@/lib/auth/session";
import { getStore } from "@/lib/data";
import { PUBLISHING_STATUS_LABEL } from "@/lib/publishing/steps";
import { periodFrom } from "@/lib/site-analytics/period";
import { csvAnswer } from "../../business";

/** 300 GET /admin/analytics/apps/csv: every table of Admin › Analytics › Apps, for the same days. */
export const dynamic = "force-dynamic";

export async function GET(request: Request): Promise<Response> {
  await requireAdmin("view");
  const now = new Date();
  const period = periodFrom(Object.fromEntries(new URL(request.url).searchParams), now);
  const facts = await readApps({ store: await getStore(), period, now });
  return csvAnswer("apps", "Apps", period, appsTables(appsReport(facts, period, now), PUBLISHING_STATUS_LABEL));
}
