import type { DataStore } from "../data/store";
import { applyMergeTags, exampleMergeValues } from "./merge";
import { forceDark, renderContent } from "./render";
import { MAIL_TEMPLATES, templateContent } from "./templates";
import type { MailContent, MailLang } from "./types";

/**
 * 114 An email as it's shown before it goes, filled in with the example
 * person: for the gallery's preview (app/admin/email-campaigns/templates/preview)
 * and, 326, the same on the team's phone.
 */
export function previewMail(content: MailContent, lang: MailLang, assetBase: string, dark = false): string {
  const html = applyMergeTags(renderContent(content, { lang, assetBase }).html, exampleMergeValues(), { html: true });
  return dark ? forceDark(html) : html;
}

/** A ready-made template (`ready:<id>`), one of the team's (`saved:<id>`) or a campaign's main email (`campaign:<id>`). */
export async function mailSource(store: DataStore, source: string, assetBase: string): Promise<{ content: MailContent; lang: MailLang } | null> {
  if (source.startsWith("ready:")) {
    const def = MAIL_TEMPLATES.find((t) => t.id === source.slice(6));
    if (!def) return null;
    const shown = def.id.startsWith("new_year") ? await (await import("@/site/occasions/new-year-load")).newYearMailChoices() : undefined;
    return { content: templateContent(def, assetBase, shown), lang: "en" };
  }
  if (source.startsWith("saved:")) {
    const template = await store.getMailTemplate(source.slice(6));
    const lang = template ? (["en", "ar", "tr"] as const).find((l) => template.contents[l]) : undefined;
    return template && lang ? { content: template.contents[lang]!, lang } : null;
  }
  if (source.startsWith("campaign:")) {
    const campaign = await store.getMailCampaign(source.slice(9));
    const content = campaign?.contents[campaign.defaultLang];
    return campaign && content ? { content, lang: campaign.defaultLang } : null;
  }
  return null;
}
