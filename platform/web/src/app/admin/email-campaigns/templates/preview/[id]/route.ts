import { requireAdmin } from "@/lib/auth/session";
import { getStore } from "@/lib/data";
import { appUrl } from "@/lib/env";
import { mailSource, previewMail } from "@/lib/mailing/preview";

/** 114 A template as the email it makes (`ready:<id>`, `saved:<id>`, or a campaign's main email, `campaign:<id>`), with the example person, for the gallery's preview. */
export const dynamic = "force-dynamic";

export async function GET(_request: Request, { params }: RouteContext<"/admin/email-campaigns/templates/preview/[id]">): Promise<Response> {
  await requireAdmin();
  const { id } = await params;
  const found = await mailSource(await getStore(), decodeURIComponent(id), appUrl());
  if (!found) return new Response("Not found.", { status: 404 });
  return new Response(previewMail(found.content, found.lang, appUrl()), {
    headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store", "content-security-policy": "default-src 'none'; img-src * data:; style-src 'unsafe-inline'; sandbox", "x-robots-tag": "noindex" },
  });
}
