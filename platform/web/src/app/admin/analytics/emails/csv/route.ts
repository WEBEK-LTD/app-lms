import { emailsReport, emailsTables, readEmails } from "@/lib/admin/business/emails";
import { requireAdmin } from "@/lib/auth/session";
import { getStore } from "@/lib/data";
import { periodFrom } from "@/lib/site-analytics/period";
import { csvAnswer } from "../../business";

/** 300 GET /admin/analytics/emails/csv: every table of Admin › Analytics › Emails, for the same days. */
export const dynamic = "force-dynamic";

export async function GET(request: Request): Promise<Response> {
  await requireAdmin("view");
  const now = new Date();
  const period = periodFrom(Object.fromEntries(new URL(request.url).searchParams), now);
  const facts = await readEmails({ store: await getStore(), period, now });
  return csvAnswer("emails", "Emails", period, emailsTables(emailsReport(facts, period)));
}
