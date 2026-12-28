import { appUsersReport, appUsersTables, readAppUsers } from "@/lib/admin/business/app-users";
import { requireAdmin } from "@/lib/auth/session";
import { getStore } from "@/lib/data";
import { periodFrom } from "@/lib/site-analytics/period";
import { csvAnswer } from "../../business";

/** 300 GET /admin/analytics/app-users/csv: every table of Admin › Analytics › App users, for the same days. */
export const dynamic = "force-dynamic";

export async function GET(request: Request): Promise<Response> {
  await requireAdmin("view");
  const now = new Date();
  const period = periodFrom(Object.fromEntries(new URL(request.url).searchParams), now);
  const facts = await readAppUsers({ store: await getStore(), period, now });
  return csvAnswer("app-users", "App users", period, appUsersTables(appUsersReport(facts, period, now)));
}
