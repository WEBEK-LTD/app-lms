import { clientsReport, clientsTables, readClients } from "@/lib/admin/business/clients";
import { requireAdmin } from "@/lib/auth/session";
import { getStore } from "@/lib/data";
import { periodFrom } from "@/lib/site-analytics/period";
import { csvAnswer } from "../../business";

/** 300 GET /admin/analytics/clients/csv: every table of Admin › Analytics › Clients, for the same days. */
export const dynamic = "force-dynamic";

export async function GET(request: Request): Promise<Response> {
  await requireAdmin("view");
  const now = new Date();
  const period = periodFrom(Object.fromEntries(new URL(request.url).searchParams), now);
  const facts = await readClients({ store: await getStore(), period, now });
  return csvAnswer("clients", "Clients", period, clientsTables(clientsReport(facts, period, now)));
}
