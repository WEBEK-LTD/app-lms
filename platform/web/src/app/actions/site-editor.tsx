"use server";

import { randomUUID } from "node:crypto";
import type { ReactNode } from "react";
import { revalidatePath } from "next/cache";
import { recordAudit } from "@/lib/admin/audit";
import { requireAdmin } from "@/lib/auth/session";
import { getBlobStore } from "@/lib/blobs";
import { getStore } from "@/lib/data";
import { isLang } from "@/lib/reviews/reviews";
import { builtInDocument, checkSiteDocument } from "@/lib/site-editor/document";
import { checkSiteImage, SITE_IMAGE_PREFIX } from "@/lib/site-editor/images";
import { editablePage, pageNoun, type SiteEditorPage } from "@/lib/site-editor/pages";
import { isPageTemplate, TEMPLATE_ROUTES } from "@/lib/site-editor/templates";
import { clearPublishedSitePages } from "@/lib/site-editor/published";
import type { SiteDocument, SitePageRecord } from "@/lib/site-editor/types";
import { SiteSections } from "@/site/editor/render";
import { ITEM_ID } from "@/site/template-items";

/**
 * 281 The site editor's saves: the draft (by hand, or a few seconds after a
 * change), publish, restore a version, and images. Each checks the team
 * member's role (`site.edit`) and the document (never trusting the
 * editor), refuses a save that started before someone else's (no silent
 * overwrite), and goes in the audit log. Publishing refreshes the page on
 * the site and in Netlify's cache (revalidatePath purges it, Phase 270).
 */

/** Who changed the page last and when, for a refused save. */
export interface SiteConflict {
  by: string;
  at: string;
  published: boolean;
}

export type SiteSaveResult = { ok: true; rev: number; at: string; version: number } | { ok: false; error: string; conflict?: SiteConflict; rev?: number };

const time = (at: Date | null) => (at ?? new Date()).toISOString();

function conflictOf(page: SitePageRecord | null): SiteConflict | undefined {
  if (!page) return undefined;
  const published = Boolean(page.publishedAt && (!page.draftAt || page.publishedAt >= page.draftAt));
  return { by: (published ? page.publishedBy : page.draftBy) ?? "Someone", at: time(published ? page.publishedAt : page.draftAt ?? page.updatedAt), published };
}

function conflictMessage(conflict: SiteConflict | undefined): string {
  if (!conflict) return "Someone else changed this page since you opened it, so your change wasn't saved.";
  return `${conflict.by} ${conflict.published ? "published" : "saved a draft of"} this page since you opened it, so your change wasn't saved.`;
}

function readInput(page: unknown, doc: unknown): { ok: true; page: SiteEditorPage; doc: SiteDocument } | { ok: false; error: string } {
  const known = editablePage(page);
  if (!known) return { ok: false, error: "This page can't be edited yet." };
  const check = checkSiteDocument(doc, known.key);
  return check.ok ? { ok: true, page: known, doc: check.doc } : { ok: false, error: check.error };
}

/** The page on the site and in Netlify's cache made again, in every language. */
function refreshSite(page: SiteEditorPage) {
  clearPublishedSitePages();
  if (isPageTemplate(page.key)) {
    // 281 part 5: a page template's every page at once, by its route (not one by one), in every language.
    for (const route of TEMPLATE_ROUTES[page.key]) revalidatePath(route, "page");
  } else {
    // 281 Part 4: a page drawn for many addresses (every designer's, /designers/[slug]) is made again at each of them.
    if (page.path.includes("[")) revalidatePath(page.path, "page");
    else revalidatePath(page.path);
    revalidatePath(page.path === "/" ? "/[lang]" : `/[lang]${page.path}`, "page");
  }
  revalidatePath("/admin/content", "layout");
}

/** An autosave goes in the audit log when it's the first of a sitting: the draft was someone else's, or left for a quarter of an hour. */
const SITTING_MS = 15 * 60_000;

export async function saveSiteDraftAction(input: { page: string; doc: unknown; rev: number; auto?: boolean }): Promise<SiteSaveResult> {
  const admin = await requireAdmin("site.edit");
  const read = readInput(input.page, input.doc);
  if (!read.ok) return read;
  if (!Number.isInteger(input.rev) || input.rev < 0) return { ok: false, error: "Reload the editor and try again." };
  const store = await getStore();
  const before = await store.getSitePage(read.page.key);
  const now = new Date();
  const saved = await store.saveSitePageDraft({ key: read.page.key, document: read.doc, rev: input.rev, by: admin.email, now });
  if (!saved.ok) {
    const conflict = conflictOf(saved.page);
    return { ok: false, error: conflictMessage(conflict), conflict, rev: saved.page?.rev };
  }
  const sitting = !before?.draftAt || before.draftBy !== admin.email || now.getTime() - before.draftAt.getTime() > SITTING_MS;
  if (!input.auto || sitting) {
    await recordAudit({
      actor: admin,
      action: "site.draft",
      target: { type: "site_page", id: read.page.key },
      summary: `Saved a draft of ${pageNoun(read.page)} in the site editor${input.auto ? " (saved by itself while editing)" : ""}`,
      after: { sections: read.doc.sections.length },
    });
  }
  return { ok: true, rev: saved.page.rev, at: now.toISOString(), version: saved.page.version };
}

/**
 * `inCode`: the draft is the page as it is in code, brought back from Versions and not changed since. It's published
 * as no document at all, so the site shows the page from its code again (and keeps up with later changes to it).
 */
export async function publishSitePageAction(input: { page: string; doc: unknown; rev: number; note?: string; inCode?: boolean }): Promise<SiteSaveResult> {
  const admin = await requireAdmin("site.edit");
  const read = readInput(input.page, input.doc);
  if (!read.ok) return read;
  const inCode = input.inCode === true;
  const note = String(input.note ?? "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 200);
  const store = await getStore();
  const now = new Date();
  const saved = await store.publishSitePage({ key: read.page.key, document: inCode ? null : read.doc, rev: input.rev, by: admin.email, note, now });
  if (!saved.ok) {
    const conflict = conflictOf(saved.page);
    return { ok: false, error: conflictMessage(conflict), conflict, rev: saved.page?.rev };
  }
  await recordAudit({
    actor: admin,
    action: "site.publish",
    target: { type: "site_page", id: read.page.key },
    summary: inCode
      ? `Put ${pageNoun(read.page)} back as it is in code (version ${saved.page.version})${note ? `: ${note}` : ""}`
      : `Published ${pageNoun(read.page)} from the site editor (version ${saved.page.version})${note ? `: ${note}` : ""}`,
    after: { version: saved.page.version, sections: inCode ? "as it is in code" : read.doc.sections.map((s) => s.type).join(", ") },
  });
  refreshSite(read.page);
  return { ok: true, rev: saved.page.rev, at: now.toISOString(), version: saved.page.version };
}

export interface SiteVersionRow {
  version: number;
  note: string;
  at: string;
  by: string;
  builtIn: boolean;
}

export async function listSiteVersionsAction(page: string): Promise<SiteVersionRow[]> {
  await requireAdmin();
  const known = editablePage(page);
  if (!known) return [];
  const versions = await (await getStore()).listSitePageVersions(known.key, 50);
  return versions.map((v) => ({ version: v.version, note: v.note, at: v.publishedAt.toISOString(), by: v.publishedBy, builtIn: v.document === null }));
}

/** A published version (0: the page as it is in code) back as the draft; the page on the site doesn't change until it's published. */
export async function restoreSiteVersionAction(input: { page: string; version: number; rev: number }): Promise<(SiteSaveResult & { ok: true; doc: SiteDocument }) | (SiteSaveResult & { ok: false })> {
  const admin = await requireAdmin("site.edit");
  const known = editablePage(input.page);
  if (!known) return { ok: false, error: "This page can't be edited yet." };
  const store = await getStore();
  let doc: SiteDocument;
  if (input.version === 0) doc = builtInDocument(known.key);
  else {
    const version = await store.getSitePageVersion(known.key, input.version);
    if (!version) return { ok: false, error: "That version isn't there any more." };
    doc = version.document ?? builtInDocument(known.key);
  }
  const check = checkSiteDocument(doc, known.key);
  if (!check.ok) return { ok: false, error: `That version can't be used now: ${check.error}` };
  const now = new Date();
  const saved = await store.saveSitePageDraft({ key: known.key, document: check.doc, rev: input.rev, by: admin.email, now });
  if (!saved.ok) {
    const conflict = conflictOf(saved.page);
    return { ok: false, error: conflictMessage(conflict), conflict, rev: saved.page?.rev };
  }
  await recordAudit({
    actor: admin,
    action: "site.restore",
    target: { type: "site_page", id: known.key },
    summary: input.version === 0 ? `Brought back ${pageNoun(known)} as it is in code, as the draft` : `Brought back version ${input.version} of ${pageNoun(known)} as the draft`,
  });
  return { ok: true, rev: saved.page.rev, at: now.toISOString(), version: saved.page.version, doc: check.doc };
}

/** The canvas's page: the editor's working copy, drawn by the same widgets as the site, marked for editing. */
export async function renderSiteCanvasAction(input: { page: string; doc: unknown; lang: string; item?: string }): Promise<{ ok: true; node: ReactNode } | { ok: false; error: string }> {
  await requireAdmin();
  const read = readInput(input.page, input.doc);
  if (!read.ok) return read;
  if (!isLang(input.lang)) return { ok: false, error: "Unknown language." };
  // 281 part 5: a page template's sections show the item the canvas shows.
  const item = isPageTemplate(read.page.key) && typeof input.item === "string" && ITEM_ID.test(input.item) ? input.item : undefined;
  return { ok: true, node: <SiteSections doc={read.doc} lang={input.lang} page={read.page.key} item={item} editing /> };
}

export async function uploadSiteImageAction(formData: FormData): Promise<{ ok: true; src: string } | { ok: false; error: string }> {
  const admin = await requireAdmin("site.edit");
  const file = formData.get("image");
  if (!(file instanceof File)) return { ok: false, error: "Choose an image." };
  const data = Buffer.from(await file.arrayBuffer());
  const checked = checkSiteImage(file.size, data);
  if (!checked.ok) return checked;
  const name = `${randomUUID()}.${checked.type.extension}`;
  await getBlobStore().put(`${SITE_IMAGE_PREFIX}${name}`, data, checked.type.contentType);
  await recordAudit({ actor: admin, action: "site.image", target: { type: "site_page", id: name }, summary: `Added an image for the website (${Math.round(file.size / 1024)} KB)` });
  return { ok: true, src: `/api/site-images/${name}` };
}
