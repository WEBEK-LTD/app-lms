import { requireAdmin } from "@/lib/auth/session";
import { getStore } from "@/lib/data";
import { periodFrom, type Params } from "@/lib/site-analytics/period";
import { countedSince, filterOf, filterValues } from "@/lib/site-analytics/report";

/** 300 What each of the website's pages starts from: who may see it, the period, the filters, and since when visits are counted. */
export async function siteReport(searchParams: Promise<Params>) {
  await requireAdmin("view");
  const params = await searchParams;
  const now = new Date();
  const store = await getStore();
  const period = periodFrom(params, now);
  const filters = filterValues(params);
  return { store, now, params, period, filters, filter: filterOf(filters), since: await countedSince(store, period) };
}
