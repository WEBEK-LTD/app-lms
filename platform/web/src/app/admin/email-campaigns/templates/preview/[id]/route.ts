import { requireAdmin } from "@/lib/auth/session";
import { getStore } from "@/lib/data";
import { appUrl } from "@/lib/env";
import { applyMergeTags, exampleMergeValues } from "@/lib/mailing/merge";
import { renderContent } from "@/lib/mailing/render";
import { MAIL_TEMPLATES, templateContent } from "@/lib/mailing/templates";
import type { MailContent, MailLang } from "@/lib/mailing/types";

/** 114 A template as the email it makes (`ready:<id>`, `saved:<id>`, or a campaign's main email, `campaign:<id>`), with the example person, for the gallery's preview. */
export const dynamic = "force-dynamic";

export async function GET(_request: Request, { params }: RouteContext<"/admin/email-campaigns/templates/preview/[id]">): Promise<Response> {
  await requireAdmin();
  const { id } = await params;
  const source = decodeURIComponent(id);
  let content: MailContent | null = null;
  let lang: MailLang = "en";
  if (source.startsWith("ready:")) {
    const def = MAIL_TEMPLATES.find((t) => t.id === source.slice(6));
    const shown = def?.id.startsWith("new_year") ? await (await import("@/site/occasions/new-year-load")).newYearMailChoices() : undefined;
    if (def) content = templateContent(def, appUrl(), shown);
  } else if (source.startsWith("saved:")) {
    const template = await (await getStore()).getMailTemplate(source.slice(6));
    const first = template ? (["en", "ar", "tr"] as const).find((l) => template.contents[l]) : undefined;
    if (template && first) {
      content = template.contents[first]!;
      lang = first;
    }
  } else if (source.startsWith("campaign:")) {
    const campaign = await (await getStore()).getMailCampaign(source.slice(9));
    if (campaign?.contents[campaign.defaultLang]) {
      content = campaign.contents[campaign.defaultLang]!;
      lang = campaign.defaultLang;
    }
  }
  if (!content) return new Response("Not found.", { status: 404 });
  const html = applyMergeTags(renderContent(content, { lang, assetBase: appUrl() }).html, exampleMergeValues(), { html: true });
  return new Response(html, {
    headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store", "content-security-policy": "default-src 'none'; img-src * data:; style-src 'unsafe-inline'; sandbox", "x-robots-tag": "noindex" },
  });
}
