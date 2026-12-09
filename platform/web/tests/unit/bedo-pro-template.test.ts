import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { screenLookSection, screenDrawing } from "@/lib/studio/screen-drawing";
import { describe, expect, it } from "vitest";
import { newApp } from "@/lib/app/setup";
import type { App } from "@/lib/data/types";
import { appUrl } from "@/lib/env";
import { pageFontFamilies, servedAppearance } from "@/lib/fonts/look";
import { BUILT_IN_APP_DEFAULTS, defaultLayout } from "@/lib/pages/defaults";
import { itemSourcesFor } from "@/lib/pages/sources";
import { parseLayoutContent } from "@/lib/pages/validate";
import { ar as appAr, en as appEn } from "@/lib/studio/app-words";
import { BEDO_COLORS, BEDO_PROJECT, BEDO_SITE } from "@/lib/studio/bedo-pro";
import { projectTemplatePicture } from "@/lib/studio/project-templates";
import { parseStudioScreens } from "@/lib/studio/screens";
import { TEMPLATES, templatesFor, type SectionContext, type SectionWord } from "@/lib/studio/sections";
import { startLayout } from "@/lib/studio/start";

/**
 * 258 Bedo Pro as a Studio template: the Australian Dental Academy's app
 * (custom-apps/bedo-pro) made of Studio's own pages, tabs, bar, look and
 * screens, so every page, section, text and colour is the owner's to change
 * in Studio. With YALLAPP_WRITE_BEDO_PRO=1 it writes the project the app's
 * pictures draw (mobile/test/support/bedo_pro.json).
 */

const NOW = new Date("2026-12-08T10:00:00Z");

const app: App = { ...newApp("client", null, NOW, "lms", null), section: "studio", backend: "wordpress", appName: "Bedo Pro", primaryColor: BEDO_PROJECT.primary };

const ctx: SectionContext = {
  brand: app.primaryColor,
  source: itemSourcesFor(app)[0] ?? null,
  app: "Bedo Pro",
  lang: "en",
  w: (word: SectionWord) => String(appEn[word]).replaceAll("{app}", "Bedo Pro"),
  picture: (f) => `${appUrl()}/design-pictures/${f}`,
};

const template = TEMPLATES.find((t) => t.id === "bedo_pro")!;
const project = startLayout(app, template, defaultLayout(app, BUILT_IN_APP_DEFAULTS, NOW), NOW, ctx, BEDO_SITE);

/** Every link in the project: a page's url actions and the tabs' targets. */
function urls(value: unknown, out: string[] = []): string[] {
  if (Array.isArray(value)) for (const v of value) urls(v, out);
  else if (value && typeof value === "object") {
    for (const [k, v] of Object.entries(value)) {
      if (k === "url" && typeof v === "string") out.push(v);
      else urls(v, out);
    }
  }
  return out;
}

describe("258 Bedo Pro, a Studio template", () => {
  it("is offered to an academy, recommended, for the whole project", () => {
    // 258 Only to the Australian Dental Academy's own app (review-258-fixes.test.ts).
    const offered = templatesFor({ type: "lms", vertical: null }, { site: "https://australiandentalacademy.com" }).map((t) => t.id);
    expect(offered).toContain("bedo_pro");
    expect(templatesFor({ type: "lms", vertical: null }).map((t) => t.id)).not.toContain("bedo_pro");
    expect(template.recommended).toBe(true);
    expect(template.project).toBe(BEDO_PROJECT);
    expect(templatesFor({ type: "store", vertical: null }, { site: "https://australiandentalacademy.com" }).map((t) => t.id)).not.toContain("bedo_pro");
    // Its real picture, as the app draws its home (App setup's Branding).
    const picture = projectTemplatePicture(template)!;
    expect(existsSync(join(process.cwd(), "public", picture))).toBe(true);
  });

  it("starts a project the platform accepts, in the academy's navy, red and fonts", () => {
    const checked = parseLayoutContent(project, { app, now: NOW });
    expect(checked.ok ? [] : checked.errors).toEqual([]);
    expect(project.appearance).toMatchObject({ secondary_color: BEDO_COLORS.red, font: "Plus Jakarta Sans", arabic_font: "Cairo" });
    // 258 B Its own day: the paper page, white cards and sky links, kept when saved; a colour that isn't one refused.
    expect(checked.ok && checked.value.appearance).toMatchObject({ light_background: BEDO_COLORS.paper, light_surface: "#FFFFFF", light_link: BEDO_COLORS.skyText });
    expect(parseLayoutContent({ ...project, appearance: { ...project.appearance, light_background: "paper" } }, { app, now: NOW }).ok).toBe(false);
    // 258 A day surface or link without the day background it goes with is refused.
    const noDay = { ...project.appearance, light_background: undefined };
    expect(parseLayoutContent({ ...project, appearance: noDay }, { app, now: NOW }).ok).toBe(false);
    expect(parseLayoutContent({ ...project, appearance: { ...noDay, light_surface: undefined, light_link: undefined } }, { app, now: NOW }).ok).toBe(true);
    expect(project.tab_bar).toMatchObject({ design: "ledger", active: BEDO_COLORS.navy, indicator: BEDO_COLORS.red });
    // Home, Courses, My learning, Exams, Account.
    expect(project.tabs.map((t) => t.icon)).toHaveLength(5);
    // 258 B Exams opens the Exam centre, a page of the template's own; Courses and Learning under their title bands.
    expect(project.tabs.find((t) => t.id === "exams")?.target).toEqual({ type: "page", page_slug: "exams" });
    const exams = project.pages.find((p) => p.slug === "exams")!.studio!;
    expect(exams.header).toMatchObject({ style: "band", title: "Exam centre", subtitle: "Mock exams, your results, free lectures and ID verification.", translations: { ar: { title: "مركز الاختبارات" } } });
    expect(JSON.stringify(exams.body)).toContain("mock_exam");
    for (const [slug, title] of [["courses", "Courses"], ["learning", "My learning"]] as const) {
      const page = project.pages.find((p) => p.slug === slug)!.studio!;
      expect(page.header, slug).toMatchObject({ style: "band", title, background: BEDO_COLORS.band });
      expect(page.screen, slug).toBeTruthy();
    }
    const home = project.pages[0]!.studio!;
    expect(home.body.children!.length).toBeGreaterThan(6);
  });

  it("has its screens: the crest launch on navy, the band sign-in, the account card", () => {
    const screens = BEDO_PROJECT.screens(appUrl());
    const parsed = parseStudioScreens(JSON.parse(JSON.stringify(screens)));
    expect(parsed.problems).toEqual([]);
    expect(screens.launch).toMatchObject({ look: "crest" });
    // 258 B The catalog as a contact sheet, kept when saved and drawn on the canvas.
    expect(screens.looks).toEqual({ catalog: "sheet", my_courses: "sheet", notifications: "grouped" });
    expect(parsed.screens.looks).toEqual({ catalog: "sheet", my_courses: "sheet", notifications: "grouped" });
    expect(screenDrawing("my_courses", "lms", parsed.screens)).toMatchObject({ screen: "my_courses", look: "sheet" });
    expect(screenDrawing("courses", "lms", parsed.screens)).toMatchObject({ screen: "catalog", look: "sheet" });
    expect(parseStudioScreens({ looks: { catalog: "neon" } }).screens.looks).toBeUndefined();
    expect(screens.sign_in).toMatchObject({ style: "band", email_label: { en: "Email or username", ar: "البريد الإلكتروني أو اسم المستخدم" }, register_url: `${BEDO_SITE}/student-registration/` });
    expect(parsed.screens.sign_in).toMatchObject({ email_label: { en: "Email or username" }, register_url: `${BEDO_SITE}/student-registration/` });
    expect(screens.account_menu).toMatchObject({ header: "ledger", list: "tiles" });
    // 258 C The academy's groups, its settings cards and its search page, all kept as they are by the screens' check.
    expect(parsed.screens.account_menu).toEqual(screens.account_menu);
    expect(screens.account_menu!.items.filter((e) => e.section).map((e) => e.section!.en)).toEqual(["Learning", "Account", "App", "The academy"]);
    expect(screens.account_menu!.items.filter((e) => !e.hidden).map((e) => e.key)).toEqual(["my_courses", "certificates", "link", "notifications", "edit_profile", "password", "devices", "language", "appearance", "settings", "help", "privacy", "terms"]);
    expect(parsed.screens.settings).toEqual(screens.settings);
    expect(screens.settings!.alerts.filter((a) => !a.hidden).map((a) => a.title.en)).toEqual(["Study reminders", "Live session alerts"]);
    // 258 C Drawn on the canvas as the app draws them.
    expect(screenDrawing("settings", "lms", parsed.screens)).toMatchObject({ screen: "system", key: "settings", look: "band", settings: { look: "cards" } });
    expect(screenDrawing("notifications", "lms", parsed.screens)).toMatchObject({ screen: "system", key: "notifications", grouped: true });
    expect(screenDrawing("settings", "lms", { settings: parsed.screens.settings })).toMatchObject({ screen: "system", look: "large" });
    expect(screenLookSection("settings", "lms", parsed.screens)).toBe("h-more-screens");
    expect(parsed.screens.search).toEqual({ suggestions: [{ en: "OSCE", ar: "OSCE", tr: "OSCE" }, { en: "Technical", ar: "تقني", tr: "Teknik" }, { en: "Endodontics", ar: "علاج الجذور", tr: "Endodonti" }] });
  });

  it("opens only the academy's own pages, and none to buy, pay or call (store rules)", () => {
    const links = [...urls(project.pages), ...urls(project.tabs), ...urls(BEDO_PROJECT.screens(appUrl()))].filter((u) => /^https?:/.test(u) && !u.startsWith(appUrl()));
    expect(links.length).toBeGreaterThan(0);
    // The academy's site, and its ID verification portal (as custom-apps/bedo-pro opens it).
    for (const link of links) expect(link.startsWith(BEDO_SITE) || link === "https://verificationacademy.com.tr/", link).toBe(true);
    const all = JSON.stringify({ pages: project.pages, tabs: project.tabs, screens: BEDO_PROJECT.screens(appUrl()) });
    // 258 B The `enrolled` tick is no way to enrol: an enrol button or link is.
    expect(all).not.toMatch(/tel:|cart|checkout|\/shop|\/buy|price_label|enroll(?!ed)/i);
    // The courses' cards show no price.
    expect(BEDO_PROJECT.screens(appUrl()).course_card).toMatchObject({ hide: ["price"] });
  });

  it("is the project the app's pictures draw (mobile/test/support/bedo_pro.json)", () => {
    // The pages' elements numbered in order (a new element's id is random), so the file is the same each time.
    let n = 0;
    const numbered = (v: unknown): unknown =>
      Array.isArray(v) ? v.map(numbered) : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, k === "id" && typeof x === "string" ? `bp-${++n}` : numbered(x)])) : v;
    const pages = project.pages.map((p) => (p.studio ? { ...p, studio: numbered(p.studio) as typeof p.studio } : p));
    const served = { ...project, pages, appearance: servedAppearance(project.appearance, appUrl(), [], pageFontFamilies(pages, project.appearance)) };
    const data = `${JSON.stringify({ screens: BEDO_PROJECT.screens(appUrl()), layout: served }, null, 1)}\n`;
    const file = join(process.cwd(), "..", "..", "mobile", "test", "support", "bedo_pro.json");
    if (process.env.YALLAPP_WRITE_BEDO_PRO) writeFileSync(file, data);
    expect(readFileSync(file, "utf8")).toBe(data);
  });
});

describe("258 page templates in the project's language", () => {
  it("every page template made in Arabic carries none of the English words it uses in English", () => {
    const made = (lang: "en" | "ar") => ({ ...ctx, lang, w: (word: SectionWord) => String((lang === "ar" ? appAr : appEn)[word]).replaceAll("{app}", "Bedo Pro") });
    const words = Object.keys(appEn) as SectionWord[];
    for (const template of TEMPLATES) {
      if (!template.make || template.id === "blank") continue;
      // The texts as written, without the other languages a template keeps as translations.
      const own = (value: unknown) => JSON.stringify(value, (key, v) => (key === "translations" ? undefined : v));
      const english = own(template.make(made("en")));
      const arabic = own(template.make(made("ar")));
      for (const word of words) {
        const en = String(appEn[word]).replaceAll("{app}", "Bedo Pro");
        if (en.length < 14 || en === String(appAr[word]).replaceAll("{app}", "Bedo Pro") || !english.includes(JSON.stringify(en).slice(1, -1))) continue;
        expect(arabic.includes(JSON.stringify(en).slice(1, -1)), `${template.id}: ${word}`).toBe(false);
      }
    }
  });
});
