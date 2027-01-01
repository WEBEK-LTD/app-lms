import { requireAdmin } from "@/lib/auth/session";
import { getStore } from "@/lib/data";
import { exportMailContacts } from "@/lib/mailing/contacts-export";

/**
 * 114 GET /admin/email-campaigns/contacts/export: the contacts as a CSV file
 * (the list's search and tag, when given), with whether each gets campaigns.
 * Only for the team members who write campaigns (marketing.edit); in the audit log.
 */
export const dynamic = "force-dynamic";

export async function GET(request: Request): Promise<Response> {
  const admin = await requireAdmin("marketing.edit");
  const url = new URL(request.url);
  const { name, csv } = await exportMailContacts(await getStore(), admin, { query: url.searchParams.get("q"), tag: url.searchParams.get("tag") }, new Date());
  return new Response(csv, {
    headers: {
      "content-type": "text/csv; charset=utf-8",
      "content-disposition": `attachment; filename="${name}"`,
      "cache-control": "no-store",
      "x-robots-tag": "noindex",
    },
  });
}
