"use server";

import { randomUUID } from "node:crypto";
import type { ReactNode } from "react";
import { revalidatePath } from "next/cache";
import { recordAudit } from "@/lib/admin/audit";
import { requireAdmin } from "@/lib/auth/session";
import { getBlobStore } from "@/lib/blobs";
import { getStore } from "@/lib/data";
import { isLang } from "@/lib/reviews/reviews";
import { checkSiteDocument, fieldProblem, META_FIELDS } from "@/lib/site-editor/document";
import { addressProblem, customPagePath, isPageLayout, newPageDocument, slugify } from "@/lib/site-editor/custom-pages";
import { checkSiteImage, SITE_IMAGE_PREFIX } from "@/lib/site-editor/images";
import { isCustomPageKey, pageNoun } from "@/lib/site-editor/pages";
import { isPageTemplate, TEMPLATE_ROUTES } from "@/lib/site-editor/templates";
import { clearPublishedSitePages } from "@/lib/site-editor/published";
import { addressCheck, builtInFor, editorPage, type EditorPage } from "@/lib/site-editor/registry";
import type { SiteDocument, SitePageRecord } from "@/lib/site-editor/types";
import { LANGS } from "@/i18n/config";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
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

async function readInput(page: unknown, doc: unknown): Promise<{ ok: true; page: EditorPage; doc: SiteDocument } | { ok: false; error: string }> {
  const known = await editorPage(page);
  if (!known) return { ok: false, error: isCustomPageKey(page) ? "This page isn't there any more. It may have been deleted." : "This page can't be edited yet." };
  const check = checkSiteDocument(doc, known.key);
  if (!check.ok) return { ok: false, error: check.error };
  // 281 A page made from scratch: its address is still free (another page, a redirect, one of the site's own).
  if (known.kind === "custom") {
    const problem = addressProblem(check.doc.meta!.slug, known.key, await addressCheck(await getStore()));
    if (problem) return { ok: false, error: problem };
  }
  return { ok: true, page: known, doc: check.doc };
}

/**
 * The page on the site and in Netlify's cache made again, in every language. 281 The header and footer: every page;
 * a page made from scratch: its address now and the one it had (`before`).
 */
function refreshSite(page: EditorPage, before: readonly (string | null | undefined)[] = []) {
  clearPublishedSitePages();
  if (page.kind === "part") {
    revalidatePath("/", "layout");
    return;
  }
  if (page.kind === "custom") {
    const slugs = new Set([page.path.slice(1), ...before.filter((s): s is string => Boolean(s))]);
    for (const slug of slugs) for (const lang of LANGS) revalidatePath(customPagePath(slug, lang));
    revalidatePath("/sitemap.xml");
    return;
  }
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
  const read = await readInput(input.page, input.doc);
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
  const read = await readInput(input.page, input.doc);
  if (!read.ok) return read;
  // A page made from scratch has no page in code: taking it off the site is "Unpublish".
  const inCode = input.inCode === true && read.page.kind !== "custom";
  const note = String(input.note ?? "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 200);
  const store = await getStore();
  const now = new Date();
  const before = read.page.kind === "custom" ? (await store.getSitePage(read.page.key))?.published?.meta?.slug : null;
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
  refreshSite(read.page, [before, read.doc.meta?.slug]);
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
  const known = await editorPage(page);
  if (!known) return [];
  const versions = await (await getStore()).listSitePageVersions(known.key, 50);
  return versions.map((v) => ({ version: v.version, note: v.note, at: v.publishedAt.toISOString(), by: v.publishedBy, builtIn: v.document === null }));
}

/** A published version (0: the page as it is in code) back as the draft; the page on the site doesn't change until it's published. */
export async function restoreSiteVersionAction(input: { page: string; version: number; rev: number }): Promise<(SiteSaveResult & { ok: true; doc: SiteDocument }) | (SiteSaveResult & { ok: false })> {
  const admin = await requireAdmin("site.edit");
  const known = await editorPage(input.page);
  if (!known) return { ok: false, error: "This page can't be edited yet." };
  const store = await getStore();
  let doc: SiteDocument | null;
  if (input.version === 0) doc = builtInFor(known.key);
  else {
    const version = await store.getSitePageVersion(known.key, input.version);
    if (!version) return { ok: false, error: "That version isn't there any more." };
    doc = version.document ?? builtInFor(known.key);
  }
  // 281 A page made from scratch has no page in code; a version of it taken off the site has nothing to bring back.
  if (!doc) return { ok: false, error: "That version is the page taken off the site: there's nothing in it to bring back." };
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
  const read = await readInput(input.page, input.doc);
  if (!read.ok) return read;
  if (!isLang(input.lang)) return { ok: false, error: "Unknown language." };
  // 281 The header and footer are drawn whole, their parts marked for the editor.
  if (read.page.key === "header") return { ok: true, node: <SiteHeader lang={input.lang} doc={read.doc} /> };
  if (read.page.key === "footer") return { ok: true, node: <SiteFooter full lang={input.lang} doc={read.doc} /> };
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

// ---- 281 Pages made from scratch ----

export type SitePageCreateResult = { ok: true; key: string } | { ok: false; error: string; field?: "title" | "slug" };

/** "+ New page": its title, its address and the layout it starts from, saved as its first draft (nothing shows on the site until it's published). */
export async function createSitePageAction(input: { title: unknown; slug: unknown; layout: unknown }): Promise<SitePageCreateResult> {
  const admin = await requireAdmin("site.edit");
  const title = String(input.title ?? "").replace(/\s+/g, " ").trim();
  const titleProblem = title ? fieldProblem(META_FIELDS[0]!, title) : "Give the page a title.";
  if (titleProblem) return { ok: false, error: titleProblem, field: "title" };
  const slug = slugify(String(input.slug ?? "")) || slugify(title);
  if (!isPageLayout(input.layout)) return { ok: false, error: "Choose how the page starts." };
  const store = await getStore();
  const problem = addressProblem(slug, null, await addressCheck(store));
  if (problem) return { ok: false, error: problem, field: "slug" };
  const key = `page-${randomUUID().replace(/-/g, "").slice(0, 12)}`;
  const check = checkSiteDocument(newPageDocument(input.layout, slug, title), key);
  if (!check.ok) return { ok: false, error: check.error };
  const saved = await store.saveSitePageDraft({ key, document: check.doc, rev: 0, by: admin.email, now: new Date() });
  if (!saved.ok) return { ok: false, error: "The page couldn't be made. Try again." };
  await recordAudit({
    actor: admin,
    action: "site.create",
    target: { type: "site_page", id: key },
    summary: `Made a new page in the site editor: ${title} (/${slug}), not published yet`,
    after: { slug, layout: input.layout },
  });
  return { ok: true, key };
}

/** Takes a page made from scratch off the site (it answers "page not found" then); what it had stays as the draft, to publish again. */
export async function unpublishSitePageAction(input: { page: string; doc: unknown; rev: number }): Promise<SiteSaveResult> {
  const admin = await requireAdmin("site.edit");
  const known = await editorPage(input.page);
  if (!known || known.kind !== "custom") return { ok: false, error: "Only a page made in the editor can be taken off the site." };
  const check = checkSiteDocument(input.doc, known.key);
  if (!check.ok) return { ok: false, error: check.error };
  const store = await getStore();
  const now = new Date();
  const before = await store.getSitePage(known.key);
  if (!before?.published) return { ok: false, error: "The page isn't on the site." };
  const off = await store.publishSitePage({ key: known.key, document: null, rev: input.rev, by: admin.email, note: "Taken off the site", now });
  if (!off.ok) {
    const conflict = conflictOf(off.page);
    return { ok: false, error: conflictMessage(conflict), conflict, rev: off.page?.rev };
  }
  const kept = await store.saveSitePageDraft({ key: known.key, document: check.doc, rev: off.page.rev, by: admin.email, now });
  await recordAudit({
    actor: admin,
    action: "site.unpublish",
    target: { type: "site_page", id: known.key },
    summary: `Took the page ${known.label} (${before.published.meta?.slug ? `/${before.published.meta.slug}` : known.path}) off the site; it answers "page not found" now (version ${off.page.version})`,
  });
  refreshSite(known, [before.published.meta?.slug]);
  const page = kept.ok ? kept.page : off.page;
  return { ok: true, rev: page.rev, at: now.toISOString(), version: page.version };
}

/**
 * Deletes a page made from scratch: it leaves the site and the editor's list. Its published versions are kept in
 * the database (for the audit log's sake), not shown anywhere.
 */
export async function deleteSitePageAction(input: { page: string; rev: number }): Promise<{ ok: true } | { ok: false; error: string; conflict?: SiteConflict; rev?: number }> {
  const admin = await requireAdmin("site.edit");
  const known = await editorPage(input.page);
  if (!known || known.kind !== "custom") return { ok: false, error: "Only a page made in the editor can be deleted." };
  const store = await getStore();
  const before = await store.getSitePage(known.key);
  if (!(await store.deleteSitePage(known.key, input.rev))) {
    const page = await store.getSitePage(known.key);
    const conflict = conflictOf(page);
    return { ok: false, error: conflictMessage(conflict).replace("your change wasn't saved", "the page wasn't deleted"), conflict, rev: page?.rev };
  }
  await recordAudit({
    actor: admin,
    action: "site.delete",
    target: { type: "site_page", id: known.key },
    summary: `Deleted the page ${known.label} (${known.path}) made in the site editor${before?.published ? "; it was on the site and answers \"page not found\" now" : ""}`,
    before: { slug: before?.draft?.meta?.slug ?? before?.published?.meta?.slug ?? null, version: before?.version ?? 0 },
  });
  if (before?.published) refreshSite(known, [before.published.meta?.slug]);
  return { ok: true };
}
