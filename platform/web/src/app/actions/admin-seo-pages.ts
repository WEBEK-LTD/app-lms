"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { LANGS, type Lang } from "@/i18n/config";
import { localePath } from "@/i18n/paths";
import { recordAudit } from "@/lib/admin/audit";
import { requireAdmin } from "@/lib/auth/session";
import { getStore } from "@/lib/data";
import { siteUrl } from "@/lib/seo";
import { changeSummary } from "@/lib/seo-bot/bot";
import { queueIndexNow } from "@/lib/seo-bot/indexnow-queue";
import { pageTextProblem, releasePageTexts, setPageLock, setPageSwitch, setPageTexts } from "@/lib/seo-bot/manual";
import { clearSeoOverrideCache } from "@/lib/seo-bot/overrides";
import { isBotPath, pageFacts, sitemapPages } from "@/lib/seo-bot/pages";
import { seoBotSetting } from "@/lib/seo-bot/settings";
import { checkSpeedOf, speedCheckable, speedDue, SPEED_TIMEOUT_MS } from "@/lib/seo-bot/speed";

/**
 * 277 Admin › SEO › Pages: a page's own title, description and share image,
 * its lock, hidden from search engines and out of the sitemap, and a speed
 * check now. Each change is in Changes (with an undo) and the audit log.
 */

const field = (formData: FormData, name: string) => String(formData.get(name) ?? "").trim();
const isLang = (value: string): value is Lang => (LANGS as readonly string[]).includes(value);

/** Back to the admin page the form was on (its filters kept), with a note. */
function back(formData: FormData, note: string): never {
  const from = field(formData, "from");
  const safe = /^\/admin\/seo(\/[a-z-]+)*(\?[^#\s]*)?$/.test(from) ? from : "/admin/seo/pages";
  const url = new URL(safe, "http://admin.local");
  url.searchParams.set("note", note);
  redirect(`${url.pathname}${url.search}`);
}

/** The page the form is about, when it's one the bot looks after. */
function pageOf(formData: FormData): { path: string; lang: Lang } | null {
  const path = field(formData, "path");
  const lang = field(formData, "lang");
  if (!isLang(lang) || !isBotPath(path) || path.length > 255) return null;
  return { path, lang };
}

function rebuilt(page: { path: string; lang: Lang }, sitemap = false, by?: string) {
  clearSeoOverrideCache();
  revalidatePath(localePath(page.lang, page.path));
  if (sitemap) revalidatePath("/sitemap.xml");
  revalidatePath("/admin/seo", "layout");
  // 280 IndexNow told of the change, after the answer (when it's switched on).
  if (by) queueIndexNow([localePath(page.lang, page.path)], by);
}

/** The page's own title, description and share image; an empty field goes back to the page's built-in text. */
export async function savePageTextsAction(formData: FormData): Promise<void> {
  const admin = await requireAdmin("seo.manage");
  const page = pageOf(formData);
  if (!page) back(formData, "page_missing");
  const input = { title: field(formData, "title"), description: field(formData, "description"), image: field(formData, "image"), ...(formData.has("focus") ? { focus: field(formData, "focus") } : {}) };
  const problem = pageTextProblem(input);
  if (problem) back(formData, `page_${problem}`);
  const store = await getStore();
  const now = new Date();
  const built = await pageFacts(store, { ...page, url: `${siteUrl()}${localePath(page.lang, page.path) === "/" ? "" : localePath(page.lang, page.path)}`, priority: 0.5 }, now).catch(() => null);
  const current = await store.getSeoOverride(page.path, page.lang);
  const shown = { title: current?.source === "bot" && current.title ? current.title : (built?.builtInTitle ?? ""), description: current?.source === "bot" && current.description ? current.description : (built?.builtInDescription ?? ""), image: null };
  const changes = await setPageTexts(store, { ...page, by: admin.email, now }, input, shown);
  if (!changes.length) back(formData, "page_unchanged");
  for (const change of changes) {
    await recordAudit({
      actor: admin,
      action: change.field === "focus" ? "seo.page_focus" : "seo.page_edit",
      target: { type: "seo_page", id: `${page.lang}:${page.path}` },
      summary: changeSummary(change),
      before: { [change.field]: change.beforeText },
      after: { [change.field]: change.afterText },
    });
  }
  // A focus keyword alone changes nothing on the page: IndexNow only for the texts.
  rebuilt(page, false, changes.some((c) => c.field !== "focus") ? admin.email : undefined);
  back(formData, "page_saved");
}

/** Hidden from search engines or shown again, out of the sitemap or back in. The home page is hidden only with `confirm`. */
export async function pageSwitchAction(formData: FormData): Promise<void> {
  const admin = await requireAdmin("seo.manage");
  const page = pageOf(formData);
  if (!page) back(formData, "page_missing");
  const which = field(formData, "field");
  if (which !== "noindex" && which !== "sitemap") back(formData, "page_missing");
  const on = field(formData, "on") === "1";
  if (on && page.path === "/" && field(formData, "confirm") !== "home") back(formData, "page_home_confirm");
  const store = await getStore();
  const change = await setPageSwitch(store, { ...page, by: admin.email, now: new Date() }, which, on);
  if (change) {
    await recordAudit({
      actor: admin,
      action: which === "noindex" ? "seo.page_index" : "seo.page_sitemap",
      target: { type: "seo_page", id: `${page.lang}:${page.path}` },
      summary: `${localePath(page.lang, page.path)}: ${change.afterText}`,
      before: { [which]: change.beforeText },
      after: { [which]: change.afterText },
    });
  }
  rebuilt(page, true, change ? admin.email : undefined);
  back(formData, which === "noindex" ? (on ? "page_hidden" : "page_shown") : on ? "page_unlisted" : "page_listed");
}

/** Locks the page (the bot never changes it) or unlocks it. */
export async function pageLockAction(formData: FormData): Promise<void> {
  const admin = await requireAdmin("seo.manage");
  const page = pageOf(formData);
  if (!page) back(formData, "page_missing");
  const locked = field(formData, "locked") === "1";
  const store = await getStore();
  if (await setPageLock(store, { ...page, by: admin.email, now: new Date() }, locked)) {
    await recordAudit({
      actor: admin,
      action: "seo.page_lock",
      target: { type: "seo_page", id: `${page.lang}:${page.path}` },
      summary: `${localePath(page.lang, page.path)} ${locked ? "locked: the SEO bot never changes it" : "unlocked"}`,
      before: { locked: !locked },
      after: { locked },
    });
  }
  rebuilt(page);
  back(formData, locked ? "page_locked" : "page_unlocked");
}

/** Gives the page's texts back to the bot: they stay, and the bot may improve them on its next run. */
export async function releasePageAction(formData: FormData): Promise<void> {
  const admin = await requireAdmin("seo.manage");
  const page = pageOf(formData);
  if (!page) back(formData, "page_missing");
  const store = await getStore();
  if (await releasePageTexts(store, { ...page, by: admin.email, now: new Date() })) {
    await recordAudit({ actor: admin, action: "seo.page_release", target: { type: "seo_page", id: `${page.lang}:${page.path}` }, summary: `${localePath(page.lang, page.path)}: the SEO bot may change its texts again` });
  }
  rebuilt(page);
  back(formData, "page_released");
}

/**
 * Checks speed now: one page (with `path` and `lang`), or the next pages due
 * (as many as a run checks). PageSpeed Insights takes 10 to 30 seconds a
 * page, so the checks go on after this answers; the Speed page shows them as
 * they come.
 */
export async function checkSpeedNowAction(formData: FormData): Promise<void> {
  const admin = await requireAdmin("seo.manage");
  const base = siteUrl();
  if (!speedCheckable(base)) back(formData, "speed_local");
  const store = await getStore();
  const now = new Date();
  const one = pageOf(formData);
  let pages: { path: string; lang: Lang; url: string }[];
  if (one) {
    pages = [{ ...one, url: `${base}${localePath(one.lang, one.path) === "/" ? "" : localePath(one.lang, one.path)}` }];
  } else {
    const [all, checked, setting] = await Promise.all([sitemapPages(store, base, now), store.listSeoSpeed(), seoBotSetting(store)]);
    pages = speedDue(all, checked, now, Math.max(1, Math.min(setting.speedPages || 4, 10)));
  }
  if (!pages.length) back(formData, "speed_none");
  const key = process.env.PAGESPEED_API_KEY?.trim() || null;
  after(async () => {
    try {
      await checkSpeedOf(store, (url, init) => fetch(url, init), pages, { key, timeoutMs: SPEED_TIMEOUT_MS, now: () => new Date() });
    } catch (error) {
      console.error("[seo] speed now", error instanceof Error ? error.message : String(error));
    }
    revalidatePath("/admin/seo", "layout");
  });
  await recordAudit({ actor: admin, action: "seo.speed_check", target: { type: "seo", id: "speed" }, summary: `Speed check started: ${pages.map((p) => localePath(p.lang, p.path)).join(", ")}`.slice(0, 500) });
  back(formData, "speed_started");
}
