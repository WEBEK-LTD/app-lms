"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { recordAudit } from "@/lib/admin/audit";
import { requireAdmin } from "@/lib/auth/session";
import { getStore } from "@/lib/data";
import { encryptionKey } from "@/lib/env";
import { decryptSetting } from "@/lib/settings/platform";
import { changeSummary, pathsToRebuild, stepSeoBot, undoSeoChange } from "@/lib/seo-bot/bot";
import { cleanCompetitorUrl, defaultCompetitors } from "@/lib/seo-bot/fetcher";
import { revokeToken } from "@/lib/seo-bot/gsc";
import { queueIndexNow } from "@/lib/seo-bot/indexnow-queue";
import { clearSeoOverrideCache } from "@/lib/seo-bot/overrides";
import { seoBotDeps } from "@/lib/seo-bot/run";
import { gscSetting, MAX_COMPETITORS, MAX_LINK_PAGES, MAX_PAGE_BUDGET, saveGscSetting, saveSeoBotSetting, seoBotSetting } from "@/lib/seo-bot/settings";
import { MAX_SPEED_PAGES } from "@/lib/seo-bot/speed";

/** 269 Admin › SEO: Run now, pause, undo, the competitors, the settings and Search Console. Every change is in the audit log. */

const field = (formData: FormData, name: string) => String(formData.get(name) ?? "").trim();

function refresh() {
  revalidatePath("/admin/seo", "layout");
}

/** Back to the page the form was on, with a note for it. */
function back(formData: FormData, note: string): never {
  const from = field(formData, "from");
  // 277 Nested pages and their filters too (a page's editor: /admin/seo/pages/edit?path=…).
  const page = /^\/admin\/seo(\/[a-z-]+)*(\?[^#\s]*)?$/.test(from) ? from : "/admin/seo";
  const url = new URL(page, "http://admin.local");
  url.searchParams.set("note", note);
  redirect(`${url.pathname}${url.search}`);
}

/** Run now: the bot's work for up to 20 seconds; a run that needs longer goes on within the hour, or with Run now again. */
export async function runSeoBotAction(formData: FormData): Promise<void> {
  const admin = await requireAdmin("seo.manage");
  const store = await getStore();
  const before = await store.listSeoRuns(1);
  let note: string;
  try {
    const step = await stepSeoBot(seoBotDeps(store), { trigger: "manual", actor: admin.email, budgetMs: 20_000 });
    if (step.run && step.run.id !== before[0]?.id) {
      await recordAudit({ actor: admin, action: "seo.run", target: { type: "seo", id: step.run.id }, summary: "SEO bot run started from Admin › SEO" });
    }
    note = step.more ? "running" : "ran";
  } catch (error) {
    console.error("[seo] run now", error instanceof Error ? error.message : String(error));
    note = "failed";
  }
  refresh();
  back(formData, note);
}

/** Pauses the bot (it keeps checking and changes nothing), or lets it work again. */
export async function pauseSeoBotAction(formData: FormData): Promise<void> {
  const admin = await requireAdmin("seo.manage");
  const store = await getStore();
  const setting = await seoBotSetting(store);
  const paused = field(formData, "paused") === "1";
  if (paused !== setting.paused) {
    await saveSeoBotSetting(store, { ...setting, paused }, admin.email, new Date());
    await recordAudit({ actor: admin, action: "seo.pause", target: { type: "seo", id: "bot" }, summary: paused ? "SEO bot paused" : "SEO bot resumed", before: { paused: setting.paused }, after: { paused } });
  }
  refresh();
  back(formData, paused ? "paused" : "resumed");
}

/** Undoes one of the bot's changes: the text goes back, and the bot leaves that field alone from then on. */
export async function undoSeoChangeAction(formData: FormData): Promise<void> {
  const admin = await requireAdmin("seo.manage");
  const id = Number(field(formData, "id"));
  if (!Number.isInteger(id) || id <= 0) back(formData, "undo_missing");
  const store = await getStore();
  const result = await undoSeoChange(store, id, admin.email, new Date());
  if (!result.ok) back(formData, result.error.startsWith("The text changed") ? "undo_newer" : "undo_missing");
  const change = result.change;
  await recordAudit({
    actor: admin,
    action: "seo.undo",
    target: { type: "seo_page", id: `${change.lang}:${change.path}` },
    summary: `Undone: ${changeSummary(change)}`,
    before: { [change.field]: change.afterText },
    after: { [change.field]: change.beforeValue ?? "(the page's own text)" },
  });
  for (const path of pathsToRebuild([change])) revalidatePath(path);
  clearSeoOverrideCache();
  // 280 IndexNow told of the page's change, after the answer (when it's switched on).
  if (change.field !== "focus") queueIndexNow(pathsToRebuild([change]), admin.email);
  if (change.field === "noindex" || change.field === "sitemap") revalidatePath("/sitemap.xml");
  refresh();
  back(formData, "undone");
}

/** A competitor (a name and one public page), or another page of one already listed. */
export async function addCompetitorAction(formData: FormData): Promise<void> {
  const admin = await requireAdmin("seo.manage");
  const name = field(formData, "name").slice(0, 60);
  const url = cleanCompetitorUrl(field(formData, "url"));
  if (!name || !url) back(formData, "competitor_invalid");
  const store = await getStore();
  const setting = await seoBotSetting(store);
  const competitors = setting.competitors.map((c) => ({ ...c, urls: [...c.urls] }));
  const existing = competitors.find((c) => c.name.toLowerCase() === name.toLowerCase());
  if (existing) {
    if (existing.urls.includes(url)) back(formData, "competitor_known");
    if (existing.urls.length >= 6) back(formData, "competitor_full");
    existing.urls.push(url);
  } else {
    if (competitors.length >= MAX_COMPETITORS) back(formData, "competitor_full");
    competitors.push({ name, urls: [url] });
  }
  await saveSeoBotSetting(store, { ...setting, competitors }, admin.email, new Date());
  await recordAudit({ actor: admin, action: "seo.competitors", target: { type: "seo", id: "competitors" }, summary: `Competitor page added: ${name} (${url})`, after: { name, url } });
  refresh();
  back(formData, "competitor_added");
}

/** Removes a competitor's page; a competitor without pages goes. */
export async function removeCompetitorAction(formData: FormData): Promise<void> {
  const admin = await requireAdmin("seo.manage");
  const name = field(formData, "name");
  const url = field(formData, "url");
  const store = await getStore();
  const setting = await seoBotSetting(store);
  const competitors = setting.competitors
    .map((c) => (c.name === name ? { ...c, urls: url ? c.urls.filter((u) => u !== url) : [] } : c))
    .filter((c) => c.urls.length > 0);
  await saveSeoBotSetting(store, { ...setting, competitors }, admin.email, new Date());
  await recordAudit({ actor: admin, action: "seo.competitors", target: { type: "seo", id: "competitors" }, summary: url ? `Competitor page removed: ${name} (${url})` : `Competitor removed: ${name}`, before: { name, url: url || null } });
  refresh();
  back(formData, "competitor_removed");
}

/** The competitors the /compare pages name, again. */
export async function resetCompetitorsAction(formData: FormData): Promise<void> {
  const admin = await requireAdmin("seo.manage");
  const store = await getStore();
  const setting = await seoBotSetting(store);
  await saveSeoBotSetting(store, { ...setting, competitors: defaultCompetitors() }, admin.email, new Date());
  await recordAudit({ actor: admin, action: "seo.competitors", target: { type: "seo", id: "competitors" }, summary: "Competitors set back to those the compare pages name" });
  refresh();
  back(formData, "competitor_reset");
}

/**
 * How many changes a run may make, how many competitor pages it reads, and
 * Google's suggestions on or off; 277 how many of our pages the link check
 * reads and how many pages' speed a run checks, and the weekly email.
 */
export async function saveSeoSettingsAction(formData: FormData): Promise<void> {
  const admin = await requireAdmin("seo.manage");
  const store = await getStore();
  const setting = await seoBotSetting(store);
  const whole = (name: string, fallback: number) => (formData.has(name) ? Math.round(Number(field(formData, name))) : fallback);
  const maxChanges = whole("maxChanges", setting.maxChanges);
  const pageBudget = whole("pageBudget", setting.pageBudget);
  const linkPages = whole("linkPages", setting.linkPages);
  const speedPages = whole("speedPages", setting.speedPages);
  const within = (n: number, max: number) => Number.isFinite(n) && n >= 0 && n <= max;
  if (!within(maxChanges, 100) || !within(pageBudget, MAX_PAGE_BUDGET) || !within(linkPages, MAX_LINK_PAGES) || !within(speedPages, MAX_SPEED_PAGES)) back(formData, "settings_invalid");
  const next = { ...setting, maxChanges, pageBudget, linkPages, speedPages, suggestions: field(formData, "suggestions") === "1", weeklyEmail: formData.has("weeklyEmailShown") ? field(formData, "weeklyEmail") === "1" : setting.weeklyEmail };
  await saveSeoBotSetting(store, next, admin.email, new Date());
  const keys = ["maxChanges", "pageBudget", "linkPages", "speedPages", "suggestions", "weeklyEmail"] as const;
  await recordAudit({
    actor: admin,
    action: "seo.settings",
    target: { type: "seo", id: "settings" },
    summary: "SEO bot settings changed",
    before: Object.fromEntries(keys.map((k) => [k, setting[k]])),
    after: Object.fromEntries(keys.map((k) => [k, next[k]])),
  });
  refresh();
  back(formData, "settings_saved");
}

/** 277 The weekly SEO report by email, for the signed-in team member: on or off. */
export async function weeklyReportEmailAction(formData: FormData): Promise<void> {
  const admin = await requireAdmin("seo.manage");
  const store = await getStore();
  const setting = await seoBotSetting(store);
  const email = admin.email.toLowerCase();
  const on = field(formData, "on") === "1";
  const optOut = setting.reportOptOut.filter((e) => e.toLowerCase() !== email);
  if (!on) optOut.push(email);
  await saveSeoBotSetting(store, { ...setting, reportOptOut: optOut }, admin.email, new Date());
  await recordAudit({ actor: admin, action: "seo.settings", target: { type: "seo", id: "settings" }, summary: on ? "Weekly SEO report email switched on for themselves" : "Weekly SEO report email switched off for themselves" });
  refresh();
  back(formData, on ? "report_on" : "report_off");
}

/** Disconnects Search Console: Google's access is revoked and the token removed. */
export async function disconnectGscAction(formData: FormData): Promise<void> {
  const admin = await requireAdmin("seo.manage");
  const store = await getStore();
  const connection = await gscSetting(store);
  if (connection) {
    try {
      await revokeToken(decryptSetting("seoGsc", connection.refreshTokenEncrypted, encryptionKey()));
    } catch {
      // The token couldn't be opened: it is removed all the same.
    }
    await saveGscSetting(store, null, admin.email, new Date());
    await recordAudit({ actor: admin, action: "seo.gsc_disconnect", target: { type: "seo", id: "gsc" }, summary: "Search Console disconnected", before: { property: connection.property } });
  }
  refresh();
  back(formData, "gsc_disconnected");
}
