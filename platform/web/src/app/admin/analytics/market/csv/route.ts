import { marketReport, marketTables, readMarket } from "@/lib/admin/business/market";
import { requireAdmin } from "@/lib/auth/session";
import { getStore } from "@/lib/data";
import { periodFrom } from "@/lib/site-analytics/period";
import { csvAnswer } from "../../business";

/** 300 GET /admin/analytics/market/csv: every table of Admin › Analytics › Market, for the same days. */
export const dynamic = "force-dynamic";

export async function GET(request: Request): Promise<Response> {
  await requireAdmin("view");
  const now = new Date();
  const period = periodFrom(Object.fromEntries(new URL(request.url).searchParams), now);
  const facts = await readMarket({ store: await getStore(), period, now });
  return csvAnswer("market", "Studio Market", period, marketTables(marketReport(facts, period, now)));
}
