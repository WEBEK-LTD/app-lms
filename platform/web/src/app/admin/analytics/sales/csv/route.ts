import { readSales, salesReport, salesTables } from "@/lib/admin/business/sales";
import { requireAdmin } from "@/lib/auth/session";
import { getStore } from "@/lib/data";
import { periodFrom } from "@/lib/site-analytics/period";
import { csvAnswer } from "../../business";

/** 300 GET /admin/analytics/sales/csv: every table of Admin › Analytics › Sales, for the same days and currency. */
export const dynamic = "force-dynamic";

export async function GET(request: Request): Promise<Response> {
  await requireAdmin("view");
  const params = Object.fromEntries(new URL(request.url).searchParams);
  const now = new Date();
  const period = periodFrom(params, now);
  const facts = await readSales({ store: await getStore(), period, now });
  return csvAnswer("sales", "Sales", period, salesTables(salesReport(facts, period, now, params.cur)));
}
