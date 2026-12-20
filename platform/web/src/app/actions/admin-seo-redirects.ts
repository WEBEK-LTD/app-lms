"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { localePath } from "@/i18n/paths";
import { recordAudit } from "@/lib/admin/audit";
import { requireAdmin } from "@/lib/auth/session";
import { getStore } from "@/lib/data";
import type { DataStore } from "@/lib/data/store";
import { siteUrl } from "@/lib/seo";
import { isBotPath, sitemapPages } from "@/lib/seo-bot/pages";
import { followRedirect, langAddress, langsOf, redirectFromInput, redirectRefusal, type RedirectFields } from "@/lib/seo-bot/redirect-rules";
import { clearSeoRedirectCache } from "@/lib/seo-bot/redirects";
import type { SeoRedirect } from "@/lib/seo-bot/types";

/**
 * 277 Admin › SEO › Redirects: add, change, remove and straighten the
 * website's redirects. Each is checked against the others (never to itself,
 * never round in a circle, never from a live page) and is in the audit log.
 */

const field = (formData: FormData, name: string) => String(formData.get(name) ?? "").trim();

function back(note: string): never {
  redirect(`/admin/seo/redirects?note=${encodeURIComponent(note)}`);
}

const label = (r: Pick<SeoRedirect, "fromPath" | "toPath" | "lang" | "code">) =>
  `${langAddress(r.lang, r.fromPath)} → ${r.lang === "all" ? r.toPath : localePath(r.lang, r.toPath)} (${r.code}${r.lang === "all" ? ", every language" : ""})`;

/** The pages of the site in each language, as `lang:path`. */
async function livePages(store: DataStore): Promise<Set<string>> {
  const pages = await sitemapPages(store, siteUrl(), new Date()).catch(() => []);
  return new Set(pages.map((p) => `${p.lang}:${p.path}`));
}

function changed(r: Pick<SeoRedirect, "fromPath" | "lang">) {
  clearSeoRedirectCache();
  for (const lang of langsOf(r)) revalidatePath(langAddress(lang, r.fromPath));
  revalidatePath("/admin/seo", "layout");
}

async function checked(store: DataStore, id: number, fields: RedirectFields | null): Promise<RedirectFields> {
  if (!fields) back("redirect_invalid");
  const [list, live] = await Promise.all([store.listSeoRedirects(), livePages(store)]);
  const refusal = redirectRefusal(list, { ...fields, id }, { allowed: isBotPath, live: (lang, path) => live.has(`${lang}:${path}`) });
  if (refusal) back(`redirect_${refusal}`);
  return fields;
}

const inputOf = (formData: FormData) => ({ from: field(formData, "from"), to: field(formData, "to"), lang: field(formData, "lang"), code: field(formData, "code"), note: field(formData, "note") });

/** Adds a redirect (also from a suggestion of the link check, with one click). */
export async function addRedirectAction(formData: FormData): Promise<void> {
  const admin = await requireAdmin("seo.manage");
  const store = await getStore();
  const fields = await checked(store, 0, redirectFromInput(inputOf(formData), siteUrl()));
  const now = new Date();
  const saved = await store.saveSeoRedirect({ id: 0, ...fields, hits: 0, lastHitAt: null, createdAt: now, createdBy: admin.email, updatedAt: now, updatedBy: admin.email });
  if (!saved) back("redirect_taken");
  await recordAudit({ actor: admin, action: "seo.redirect_add", target: { type: "seo_redirect", id: String(saved.id) }, summary: `Redirect added: ${label(saved)}`, after: { ...fields } });
  changed(saved);
  back("redirect_added");
}

/** Changes a redirect's addresses, language, kind or note (its hits stay). */
export async function saveRedirectAction(formData: FormData): Promise<void> {
  const admin = await requireAdmin("seo.manage");
  const id = Number(field(formData, "id"));
  const store = await getStore();
  const current = Number.isInteger(id) && id > 0 ? await store.getSeoRedirect(id) : null;
  if (!current) back("redirect_invalid");
  const fields = await checked(store, id, redirectFromInput(inputOf(formData), siteUrl()));
  const saved = await store.saveSeoRedirect({ ...current, ...fields, updatedAt: new Date(), updatedBy: admin.email });
  if (!saved) back("redirect_taken");
  await recordAudit({
    actor: admin,
    action: "seo.redirect_edit",
    target: { type: "seo_redirect", id: String(id) },
    summary: `Redirect changed: ${label(saved)}`,
    before: { fromPath: current.fromPath, toPath: current.toPath, lang: current.lang, code: current.code, note: current.note },
    after: { ...fields },
  });
  changed(current);
  changed(saved);
  back("redirect_saved");
}

export async function deleteRedirectAction(formData: FormData): Promise<void> {
  const admin = await requireAdmin("seo.manage");
  const id = Number(field(formData, "id"));
  const store = await getStore();
  const current = Number.isInteger(id) && id > 0 ? await store.getSeoRedirect(id) : null;
  if (!current) back("redirect_removed");
  await store.deleteSeoRedirect(id);
  await recordAudit({ actor: admin, action: "seo.redirect_delete", target: { type: "seo_redirect", id: String(id) }, summary: `Redirect removed: ${label(current)}`, before: { fromPath: current.fromPath, toPath: current.toPath, lang: current.lang, code: current.code } });
  changed(current);
  back("redirect_removed");
}

/** Points a redirect that leads to another one straight to where the chain ends. */
export async function straightenRedirectAction(formData: FormData): Promise<void> {
  const admin = await requireAdmin("seo.manage");
  const id = Number(field(formData, "id"));
  const store = await getStore();
  const list = await store.listSeoRedirects();
  const current = list.find((r) => r.id === id);
  if (!current) back("redirect_invalid");
  const path = followRedirect(list, current);
  if (path.loop) back("redirect_loop");
  if (path.end === current.toPath) back("redirect_saved");
  const saved = await store.saveSeoRedirect({ ...current, toPath: path.end, updatedAt: new Date(), updatedBy: admin.email });
  if (!saved) back("redirect_taken");
  await recordAudit({
    actor: admin,
    action: "seo.redirect_edit",
    target: { type: "seo_redirect", id: String(id) },
    summary: `Redirect straightened: ${label(saved)}`,
    before: { toPath: current.toPath },
    after: { toPath: path.end },
  });
  changed(saved);
  back("redirect_fixed");
}
