import { DOCS, docBySlug } from "../../../../content/docs";
import { getContact } from "../../../contact";
import { getSiteContent, getSiteContents } from "../../../content/get";
import { fillValues } from "../../../content/markdown";
import { docSectionName } from "@/components/docs-shell";
import { messagesFor } from "@/i18n";
import type { Collection, Content } from "../types";

/** 326 The help centre and the legal pages, read in the app: the website's own texts (Admin › Website content). */

async function filled(body: string): Promise<string> {
  const contact = await getContact();
  return fillValues(body, {
    contact_email: contact.email,
    contact_whatsapp: contact.lines.international.display,
    contact_whatsapp_url: contact.lines.international.url,
    contact_whatsapp_egypt: contact.lines.egypt.display,
    contact_whatsapp_egypt_url: contact.lines.egypt.url,
    contact_whatsapp_turkiye: contact.lines.turkiye.display,
    contact_whatsapp_turkiye_url: contact.lines.turkiye.url,
  });
}

const help: Collection = {
  id: "help",
  icon: "help",
  group: "account",
  permission: "dashboard",
  modern: true,
  label: (c) => messagesFor(c.lang).docs.menu,
  filters: (c) => [...new Set(DOCS.map((d) => d.section))].map((section) => ({ value: section, label: docSectionName(c.lang, section) })),
  list: async (c) => {
    const texts = await getSiteContents(DOCS.map((d) => d.key), c.lang);
    return DOCS.map((d, i) => ({ id: d.slug, title: texts[i]!.title ?? d.title, subtitle: texts[i]!.description ?? null, filters: [d.section], words: [texts[i]!.body] }));
  },
  detail: async (c, id) => {
    const doc = docBySlug(id);
    if (!doc) return null;
    const text = await getSiteContent(doc.key, c.lang);
    return { title: text.title ?? doc.title, subtitle: text.description, sections: [{ title: null, markdown: await filled(text.body ?? "") }] };
  },
};

const legal = (id: "terms" | "privacy" | "refund", label: (c: Content) => string): Collection => ({
  id,
  icon: id === "privacy" ? "shield" : "gavel",
  group: "account",
  permission: "dashboard",
  listed: false,
  page: true,
  label,
  detail: async (c) => {
    const text = await getSiteContent(id, c.lang);
    return { title: text.title ?? "", subtitle: text.updated, sections: [{ title: null, markdown: await filled(text.body ?? "") }] };
  },
});

export const YOUR_HELP: readonly Collection[] = [help, legal("terms", (c) => messagesFor(c.lang).footer.terms), legal("privacy", (c) => messagesFor(c.lang).footer.privacy), legal("refund", (c) => messagesFor(c.lang).footer.refund)];
