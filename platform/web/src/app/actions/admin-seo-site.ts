"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { recordAudit } from "@/lib/admin/audit";
import { requireAdmin } from "@/lib/auth/session";
import { getStore } from "@/lib/data";
import type { DataStore } from "@/lib/data/store";
import { siteUrl } from "@/lib/seo";
import { cleanCompetitorUrl } from "@/lib/seo-bot/fetcher";
import { indexNowReachable, newIndexNowKey, submitIndexNow } from "@/lib/seo-bot/indexnow";
import { seoOverrides } from "@/lib/seo-bot/overrides";
import { MAX_COMPETITORS, MAX_LINK_PAGES, MAX_PAGE_BUDGET, saveSeoBotSetting, seoBotSetting } from "@/lib/seo-bot/settings";
import { clearSeoSiteSettingsCache, readSeoSiteSettings, SETTING_DEFAULTS } from "@/lib/seo-bot/site-cache";
import { formSection } from "@/lib/seo-bot/site-form";
import { buildSitemap } from "@/lib/seo-bot/site-sitemap";
import {
  diffSettings,
  IMPORTANT_KINDS,
  isSettingSection,
  parseImport,
  parseSection,
  SEO_SETTING_SECTIONS,
  type SeoSettingSection,
  type SeoSiteSettings,
  type SettingDiff,
} from "@/lib/seo-bot/site-settings";
import { MAX_SPEED_PAGES } from "@/lib/seo-bot/speed";

/**
 * 280 Admin › SEO › Settings: the public website's SEO settings, a section
 * at a time, checked here (never trusting the form), with the value before
 * kept for an undo; an import of all of them, shown before it's saved; and
 * IndexNow. Admin-only (`seo.manage`), each in the audit log.
 */

const field = (formData: FormData, name: string) => String(formData.get(name) ?? "").trim();

const SECTION_LABEL: Record<SeoSettingSection, string> = {
  titles: "Titles and descriptions",
  social: "Social sharing",
  schema: "Structured data",
  verification: "Webmaster verification",
  robots: "robots.txt",
  sitemap: "Sitemap",
  indexing: "Indexing",
  indexnow: "IndexNow",
  automation: "The bot's automation",
};

/** Back to the settings page the form was on, with a note (and what was wrong). */
function back(formData: FormData, note: string, why?: string): never {
  const from = field(formData, "from");
  const page = /^\/admin\/seo\/settings(\/[a-z-]+)?$/.test(from) ? from : "/admin/seo/settings";
  const params = new URLSearchParams({ note });
  if (why) params.set("why", why.slice(0, 300));
  redirect(`${page}?${params}`);
}

/** The public website's pages read the new settings: the caches cleared and every page made again. */
function rebuildSite() {
  clearSeoSiteSettingsCache();
  revalidatePath("/", "layout");
  revalidatePath("/sitemap.xml");
  revalidatePath("/robots.txt");
  revalidatePath("/admin/seo", "layout");
}

async function saveSection(store: DataStore, section: SeoSettingSection, value: unknown, before: unknown, by: string, now: Date): Promise<void> {
  await store.saveSeoSetting({ section, value, previous: before, updatedAt: now, updatedBy: by });
}

/** What changed in a section, for the audit log (a few lines). */
function auditDiff(section: SeoSettingSection, before: unknown, after: unknown): { before: Record<string, unknown>; after: Record<string, unknown>; lines: SettingDiff[] } {
  const lines = diffSettings({ [section]: before }, { [section]: after });
  return {
    before: Object.fromEntries(lines.slice(0, 40).map((d) => [d.key, d.before])),
    after: Object.fromEntries(lines.slice(0, 40).map((d) => [d.key, d.after])),
    lines,
  };
}

/** One section of the settings, from its form. */
export async function saveSeoSiteSectionAction(formData: FormData): Promise<void> {
  const admin = await requireAdmin("seo.manage");
  const section = field(formData, "section");
  if (!isSettingSection(section)) back(formData, "site_invalid", "That isn't a section of these settings.");
  const store = await getStore();
  const current = await readSeoSiteSettings(store);
  const parsed = parseSection(section, formSection(formData), SETTING_DEFAULTS);
  if (parsed.errors.length) back(formData, "site_invalid", parsed.errors.join(" "));
  let value: SeoSiteSettings[SeoSettingSection] = parsed.value;
  // Keeping crawlers out of the whole site, or hiding the site's main kinds, only with a ticked confirmation.
  if (section === "robots") {
    const robots = parsed.value as SeoSiteSettings["robots"];
    if (robots.blockAll && !current.robots.blockAll && field(formData, "confirm") !== "block-all") back(formData, "site_confirm", "Tick the confirmation to keep every crawler out of the whole site.");
  }
  if (section === "indexing") {
    const indexing = parsed.value as SeoSiteSettings["indexing"];
    const added = indexing.noindexKinds.filter((k) => IMPORTANT_KINDS.includes(k) && !current.indexing.noindexKinds.includes(k));
    if (added.length && field(formData, "confirm") !== "important") back(formData, "site_confirm", `Tick the confirmation to hide ${added.join(", ")} pages from search engines.`);
  }
  if (section === "indexnow") {
    const indexnow = parsed.value as SeoSiteSettings["indexnow"];
    // The key stays the same once made (search engines remember it); a new one only with its own button.
    value = { enabled: indexnow.enabled, key: current.indexnow.key ?? (indexnow.enabled ? newIndexNowKey() : null) };
  }
  const before = current[section];
  const diff = auditDiff(section, before, value);
  if (!diff.lines.length) back(formData, "site_unchanged");
  const now = new Date();
  await saveSection(store, section, value, before, admin.email, now);
  await recordAudit({
    actor: admin,
    action: "seo.site_settings",
    target: { type: "seo", id: `settings:${section}` },
    summary: `${SECTION_LABEL[section]} changed: ${diff.lines.map((d) => d.key).slice(0, 8).join(", ")}${diff.lines.length > 8 ? "…" : ""}`,
    before: diff.before,
    after: diff.after,
  });
  rebuildSite();
  back(formData, "site_saved");
}

/** The section as it was before its last save (and the undo can be undone the same way). */
export async function undoSeoSiteSectionAction(formData: FormData): Promise<void> {
  const admin = await requireAdmin("seo.manage");
  const section = field(formData, "section");
  if (!isSettingSection(section)) back(formData, "site_invalid", "That isn't a section of these settings.");
  const store = await getStore();
  const row = (await store.listSeoSettings()).find((r) => r.section === section);
  if (!row || row.previous === null || row.previous === undefined) back(formData, "site_no_undo");
  const current = (await readSeoSiteSettings(store))[section];
  const restored = parseSection(section, row.previous, SETTING_DEFAULTS).value;
  const diff = auditDiff(section, current, restored);
  await saveSection(store, section, restored, current, admin.email, new Date());
  await recordAudit({
    actor: admin,
    action: "seo.site_settings_undo",
    target: { type: "seo", id: `settings:${section}` },
    summary: `${SECTION_LABEL[section]}: last change undone`,
    before: diff.before,
    after: diff.after,
  });
  rebuildSite();
  back(formData, "site_undone");
}

/** A new IndexNow key (the old file stops answering). */
export async function newIndexNowKeyAction(formData: FormData): Promise<void> {
  const admin = await requireAdmin("seo.manage");
  const store = await getStore();
  const current = await readSeoSiteSettings(store);
  const value = { ...current.indexnow, key: newIndexNowKey() };
  await saveSection(store, "indexnow", value, current.indexnow, admin.email, new Date());
  await recordAudit({ actor: admin, action: "seo.site_settings", target: { type: "seo", id: "settings:indexnow" }, summary: "IndexNow: a new key made" });
  rebuildSite();
  back(formData, "indexnow_key");
}

/** Tells IndexNow about every page of the sitemap now, after the answer. */
export async function submitIndexNowAllAction(formData: FormData): Promise<void> {
  const admin = await requireAdmin("seo.manage");
  const store = await getStore();
  const base = siteUrl();
  const site = await readSeoSiteSettings(store);
  if (!site.indexnow.enabled || !site.indexnow.key) back(formData, "indexnow_off");
  if (!indexNowReachable(base)) back(formData, "indexnow_local");
  const entries = await buildSitemap(store, base, await seoOverrides(), site, new Date());
  const urls = entries.map((e) => e.url);
  after(async () => {
    try {
      await submitIndexNow({ store, base }, urls, admin.email);
    } catch (error) {
      console.error("[seo] indexnow", error instanceof Error ? error.message : String(error));
    }
    revalidatePath("/admin/seo/settings/indexnow");
  });
  await recordAudit({ actor: admin, action: "seo.indexnow", target: { type: "seo", id: "indexnow" }, summary: `IndexNow told of the sitemap's ${urls.length} pages` });
  back(formData, "indexnow_sent");
}

const LIMITS = { maxChanges: 100, pageBudget: MAX_PAGE_BUDGET, linkPages: MAX_LINK_PAGES, speedPages: MAX_SPEED_PAGES, competitors: MAX_COMPETITORS, cleanCompetitorUrl };

export type ImportPreview = { ok: true; changes: SettingDiff[] } | { ok: false; errors: string[] };

/** What an import would change, without saving it. */
async function importPlan(text: string): Promise<{ preview: ImportPreview; settings: Partial<SeoSiteSettings>; bot: Record<string, unknown> | null; current: SeoSiteSettings }> {
  const store = await getStore();
  const current = await readSeoSiteSettings(store);
  const parsed = parseImport(text.slice(0, 500_000), LIMITS, SETTING_DEFAULTS);
  if (!parsed.ok) return { preview: { ok: false, errors: parsed.errors.slice(0, 30) }, settings: {}, bot: null, current };
  const bot = await seoBotSetting(store);
  const { reportOptOut: _optOut, paused: _paused, ...botNow } = bot;
  void _optOut;
  void _paused;
  const changes = [
    ...diffSettings(current as unknown as Record<string, unknown>, parsed.settings as Record<string, unknown>),
    ...(parsed.bot ? diffSettings({ bot: botNow }, { bot: { ...botNow, ...parsed.bot } }) : []),
  ];
  return { preview: { ok: true, changes }, settings: parsed.settings, bot: parsed.bot, current };
}

/** An export read and checked: what it would change (nothing is saved). */
export async function previewSeoImportAction(text: string): Promise<ImportPreview> {
  await requireAdmin("seo.manage");
  return (await importPlan(String(text ?? ""))).preview;
}

/**
 * Saves an import: checked again, each section it changes saved (with the
 * value before it for an undo), and the bot's own settings. Keeping every
 * crawler out of the whole site, or hiding the site's main kinds, needs
 * `confirm` as in their forms.
 */
export async function applySeoImportAction(text: string, confirm: boolean): Promise<ImportPreview & { saved?: number }> {
  const admin = await requireAdmin("seo.manage");
  const plan = await importPlan(String(text ?? ""));
  if (!plan.preview.ok) return plan.preview;
  const { settings, current } = plan;
  const risky =
    (settings.robots?.blockAll && !current.robots.blockAll) ||
    (settings.indexing?.noindexKinds ?? []).some((k) => IMPORTANT_KINDS.includes(k) && !current.indexing.noindexKinds.includes(k));
  if (risky && !confirm) return { ok: false, errors: ["This import keeps crawlers out of the whole site or hides main pages from search engines: tick the confirmation to save it."] };
  const store = await getStore();
  const now = new Date();
  let saved = 0;
  for (const section of SEO_SETTING_SECTIONS) {
    const value = settings[section];
    if (value === undefined) continue;
    const diff = auditDiff(section, current[section], value);
    if (!diff.lines.length) continue;
    await saveSection(store, section, value, current[section], admin.email, now);
    saved += 1;
  }
  if (plan.bot && Object.keys(plan.bot).length) {
    const bot = await seoBotSetting(store);
    const next = { ...bot, ...plan.bot };
    if (JSON.stringify(next) !== JSON.stringify(bot)) {
      await saveSeoBotSetting(store, next, admin.email, now);
      saved += 1;
    }
  }
  await recordAudit({
    actor: admin,
    action: "seo.settings_import",
    target: { type: "seo", id: "settings" },
    summary: `SEO settings imported: ${plan.preview.changes.length} change${plan.preview.changes.length === 1 ? "" : "s"}`,
    after: Object.fromEntries(plan.preview.changes.slice(0, 40).map((d) => [`${d.section}.${d.key}`, d.after])),
  });
  rebuildSite();
  return { ...plan.preview, saved };
}
