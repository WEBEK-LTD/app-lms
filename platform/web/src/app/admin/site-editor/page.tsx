import type { Metadata } from "next";
import { LANGS, type Lang } from "@/i18n/config";
import { can } from "@/lib/admin/permissions";
import { requireAdmin } from "@/lib/auth/session";
import { getStore } from "@/lib/data";
import { builtInDocument } from "@/lib/site-editor/document";
import { SITE_EDITOR_PAGES, SITE_PARTS } from "@/lib/site-editor/pages";
import { editorDocument, editorPage, listCustomPages } from "@/lib/site-editor/registry";
import { sharedSectionWords } from "@/site/editor/sections";
import { sectionWords } from "@/site/page-sections";
import { isPageTemplate, TEMPLATE_ITEM_NOUN } from "@/lib/site-editor/templates";
import { templateItems } from "@/site/template-items";
import { SiteEditor, type EditorDefaults, type TemplateItems } from "./editor";
import "./editor.css";

export const metadata: Metadata = { title: "Site editor" };
export const dynamic = "force-dynamic";

/**
 * 281 Admin › Site editor: the public website's pages, edited on the page
 * itself (the canvas, app/site-editor-canvas): widgets dragged in,
 * sections reordered, texts typed in place in English, Arabic and
 * Turkish, each section's style and advanced settings per device, a draft
 * saved as you go, and publish with every version kept. Part 1: the home
 * page; part 2: the header and footer shared by every page, and pages made
 * from scratch. Team members without `site.edit` see it read-only.
 */
export default async function SiteEditorPage({ searchParams }: PageProps<"/admin/site-editor">) {
  const { adminRole } = await requireAdmin();
  const edit = can(adminRole, "site.edit");
  const params = await searchParams;
  const store = await getStore();
  const page = (await editorPage(params.page, store)) ?? (await editorPage("home", store))!;
  const [record, custom] = await Promise.all([store.getSitePage(page.key), listCustomPages(store)]);
  const doc = editorDocument(page.key, record) ?? builtInDocument(page.key);
  // Every site section's built-in texts in each language: the fields' placeholders, and what an empty field shows.
  // 281 The page's own sections' (and those it can use from other pages'), and part 2's sections for pages made from scratch.
  const words = await Promise.all(LANGS.map(async (lang) => [lang, { ...(await sectionWords(page.key, lang)), ...(await sharedSectionWords(lang)) }] as const));
  const defaults: EditorDefaults = {};
  for (const [lang, byType] of words)
    for (const [type, fields] of Object.entries(byType)) {
      defaults[type] ??= {};
      defaults[type][lang as Lang] = fields;
    }
  // 281 part 5: a page template's items, for the canvas's picker (`?item=` picks the one it starts with).
  const items: TemplateItems | undefined = isPageTemplate(page.key)
    ? { noun: TEMPLATE_ITEM_NOUN[page.key], list: await templateItems(page.key), first: typeof params.item === "string" ? params.item : undefined }
    : undefined;
  return (
    // 281 A page of its own each: switching pages in the picker starts the editor afresh on the new page's document.
    <SiteEditor
      key={page.key}
      page={page.key}
      pages={[
        ...SITE_EDITOR_PAGES.map((p) => ({ key: p.key, label: p.label, path: p.path, editable: p.editable, kind: "page" as const, template: p.template })),
        ...SITE_PARTS.map((p) => ({ key: p.key, label: p.label, path: p.path, editable: true, kind: "part" as const })),
        ...custom.map((p) => ({ key: p.key, label: p.title, path: `/${p.slug}`, editable: true, kind: "custom" as const, live: p.live !== null })),
      ]}
      doc={doc}
      rev={record?.rev ?? 0}
      saved={{
        draftAt: record?.draft ? (record.draftAt?.toISOString() ?? null) : null,
        draftBy: record?.draft ? record.draftBy : null,
        version: record?.version ?? 0,
        publishedAt: record?.publishedAt?.toISOString() ?? null,
        publishedBy: record?.publishedBy ?? null,
        live: Boolean(record?.published),
      }}
      defaults={defaults}
      edit={edit}
      items={items}
    />
  );
}
