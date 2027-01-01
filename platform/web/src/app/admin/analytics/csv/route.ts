import { requireAdmin } from "@/lib/auth/session";
import { getStore } from "@/lib/data";
import { periodFrom } from "@/lib/site-analytics/period";
import { filterValues } from "@/lib/site-analytics/report";
import { SITE_TABLES, siteTables, siteTablesName, type SiteTables } from "@/lib/site-analytics/tables";
import { csvAnswer } from "../business";

/**
 * 300 GET /admin/analytics/csv?kind=…: every table of one of the website's
 * pages, for the same days and filters, with all its rows.
 */
export const dynamic = "force-dynamic";

export async function GET(request: Request): Promise<Response> {
  await requireAdmin("view");
  const params = Object.fromEntries(new URL(request.url).searchParams);
  const kind: SiteTables = params.kind && Object.hasOwn(SITE_TABLES, params.kind) ? (params.kind as SiteTables) : "days";
  const period = periodFrom(params, new Date());
  return csvAnswer(siteTablesName(kind), SITE_TABLES[kind], period, await siteTables(await getStore(), kind, period, filterValues(params)));
}
