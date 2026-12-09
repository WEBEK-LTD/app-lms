import { readFileSync } from "node:fs";
import { join } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { CourseScreenDrawing } from "@/components/studio/course-screens";
import { newApp } from "@/lib/app/setup";
import type { App } from "@/lib/data/types";
import { BUILT_IN_APP_DEFAULTS, defaultLayout } from "@/lib/pages/defaults";
import type { LayoutContent, StudioPage } from "@/lib/pages/types";
import { parseLayoutContent, parseStudioPage } from "@/lib/pages/validate";
import { resolveCourseScreens } from "@/lib/studio/course-screens";
import { designPages, type DesignFile } from "@/lib/studio/design-file";
import { applyWholeDesign } from "@/lib/studio/designs";
import { mayDeleteOwn } from "@/lib/studio/own-designs";
import { sampleEntries } from "@/lib/studio/sample-entries";
import { houseDesign, houseLooks } from "@/lib/studio-market/house";
import { NOW } from "./helpers";

/** 259 The Studio review's leftovers, checked here (the editor's own in studio-editor-259.test.ts). */

const app: App = { ...newApp("client", null, NOW, "store", null), section: "studio", backend: "hosted" };
const base = (): LayoutContent => defaultLayout(app, BUILT_IN_APP_DEFAULTS, NOW);
const studioPage = (menu?: string): StudioPage => ({ header: { type: "logo_actions", buttons: ["menu"], ...(menu ? { menu_page: menu } : {}) }, body: { id: "root", type: "column", children: [] } });
const withHome = (layout: LayoutContent, studio: StudioPage): LayoutContent => ({ ...layout, pages: layout.pages.map((p, i) => (i === 0 ? { ...p, blocks: [], studio } : p)) });

describe("259 deleting own templates and designs", () => {
  it("the owner (also our team on the account) and whoever saved it may; another team member may not", () => {
    expect(mayDeleteOwn("someone@shop.test", { member: null })).toBe(true);
    expect(mayDeleteOwn(null, { member: null })).toBe(true);
    expect(mayDeleteOwn("Sara@Shop.test", { member: { email: "sara@shop.test" } })).toBe(true);
    expect(mayDeleteOwn("owner@shop.test", { member: { email: "sara@shop.test" } })).toBe(false);
    expect(mayDeleteOwn(null, { member: { email: "sara@shop.test" } })).toBe(false);
  });

  it("the actions check it before deleting, and record the team member who saved one", () => {
    const source = readFileSync(join(process.cwd(), "src/app/actions/studio.ts"), "utf8");
    expect(source.match(/mayDeleteOwn\(/g)).toHaveLength(2);
    expect(source).toContain('error: "not_yours"');
    expect(source.match(/\(staff \?\? member \?\? user\)\.email/g)).toHaveLength(2);
  });
});

describe("259 the header's menu button opens one of the draft's pages", () => {
  it("is checked against the draft's page addresses", () => {
    const layout = base();
    const other = layout.pages[0]!.slug;
    const fine = parseLayoutContent(withHome(layout, studioPage(other)), { app, now: NOW });
    expect(fine.ok ? [] : fine.errors).toEqual([]);
    const missing = parseLayoutContent(withHome(layout, studioPage("nowhere")), { app, now: NOW });
    expect(missing.ok).toBe(false);
    expect(!missing.ok && missing.errors.join(" ")).toContain("the menu button opens a page the app doesn't have");
    expect(parseStudioPage(studioPage("menu"), app, layout.languages, ["home", "menu"]).ok).toBe(true);
    expect(parseStudioPage(studioPage("menu"), app, layout.languages, ["home"]).ok).toBe(false);
  });

  it("follows its page when a design's pages get new addresses, and goes when the page isn't there", () => {
    const languages = base().languages;
    const file: DesignFile = {
      format: "yallapp-design",
      version: 1,
      kind: "project",
      name: "Shop",
      made_at: NOW.toISOString(),
      languages,
      pages: [
        { slug: "home", title: "Home", studio: studioPage("menu") },
        { slug: "menu", title: "Category menu", studio: studioPage() },
      ],
    } as unknown as DesignFile;
    const fit = { sources: [], categorySources: [], screens: [], newId: () => "n", pages: base().pages, languages, pictures: new Map<string, string>(), now: NOW.toISOString() };
    const fitted = designPages(file, fit);
    const menu = fitted.find((p) => p.title === "Category menu")!;
    expect(fitted[0]!.studio!.header?.menu_page).toBe(menu.slug);
    // A file whose menu page isn't in it: none (the checker would refuse it).
    const alone = designPages({ ...file, pages: [file.pages[0]!] }, fit);
    expect(alone[0]!.studio!.header?.menu_page).toBeUndefined();
    // Applied over the project's pages: the menu button follows the page to where it now is.
    const draft = base();
    const applied = applyWholeDesign(draft, fitted, undefined, { mode: "project", openSlug: draft.pages[0]!.slug, pageIndex: 0, keep: false, now: NOW.toISOString() });
    const slugs = new Set(applied.pages.map((p) => p.slug));
    for (const p of applied.pages) if (p.studio?.header?.menu_page) expect(slugs).toContain(p.studio.header.menu_page);
  });

  it("every house design passes the checker with it, its menu page among its pages", () => {
    let menus = 0;
    for (const { demo, look } of houseLooks()) {
      const made = houseDesign(demo, look, "https://yallapp.test");
      expect(made, `${demo} ${look}`).not.toBeNull();
      const slugs = new Set(made!.file.pages.map((p) => p.slug));
      for (const p of made!.file.pages) {
        const menu = p.studio.header?.menu_page;
        if (!menu) continue;
        menus += 1;
        expect(slugs, `${demo} ${look} ${p.slug}`).toContain(menu);
      }
    }
    expect(menus).toBeGreaterThanOrEqual(29);
  });
});

describe("259 the colours by day", () => {
  const look = (extra: Record<string, string>) => {
    const layout = base();
    return parseLayoutContent({ ...layout, appearance: { ...layout.appearance, ...extra } }, { app, now: NOW });
  };

  it("cards and links by day only with a background by day", () => {
    expect(look({ light_surface: "#FFFFFF" }).ok).toBe(false);
    expect(look({ light_link: "#2F6DB5" }).ok).toBe(false);
    const refused = look({ light_surface: "#FFFFFF", light_link: "#2F6DB5" });
    expect(!refused.ok && refused.errors.join(" ")).toContain("choose the background by day too");
    expect(look({ light_background: "#F4F7FA", light_surface: "#FFFFFF", light_link: "#2F6DB5" }).ok).toBe(true);
    expect(look({ light_background: "#F4F7FA" }).ok).toBe(true);
    expect(look({}).ok).toBe(true);
  });

  it("is said in both copies of the contract", () => {
    for (const file of ["../../docs/api/openapi.yaml", "public/developers/openapi.yaml"]) {
      const text = readFileSync(join(process.cwd(), file), "utf8");
      for (const key of ["light_surface", "light_link"]) {
        const line = text.split("\n").find((l) => l.trim().startsWith(`${key}:`))!;
        expect(line, `${file} ${key}`).toContain("Only with `light_background`");
      }
    }
  });
});

describe("259 the ledger lesson on the canvas", () => {
  const courses = sampleEntries(NOW).en!.courses!;
  const draw = (lang: string, words?: Record<string, Record<string, string>>) =>
    renderToStaticMarkup(createElement(CourseScreenDrawing, { part: "lesson", design: resolveCourseScreens({ look: "index", lesson: { layout: "ledger" }, buttons: "flat", ...(words ? { words } : {}) } as never), dark: false, lang, brand: "#1D2B4F", accent: "#E5484D", courses }));

  it("draws its close bar, kicker, Mark as done and the steps at the foot, in the language", () => {
    const en = draw("en");
    expect(en).toContain('data-course-lesson="ledger"');
    expect(en).toContain("data-course-ledger-bar");
    expect(en).toContain("IN THIS LESSON");
    expect(en).toContain("Mark as done");
    expect(en).toContain("data-course-ledger-steps");
    expect(draw("ar")).toContain("في هذا الدرس");
    expect(draw("tr")).toContain("Tamamlandı olarak işaretle");
    // The look's own words win.
    expect(draw("en", { mark_done: { en: "I've watched it" } })).toContain("I&#x27;ve watched it");
  });

  it("other lessons are drawn as before", () => {
    const plain = renderToStaticMarkup(createElement(CourseScreenDrawing, { part: "lesson", design: resolveCourseScreens({ look: "index" }), dark: false, lang: "en", brand: "#1D2B4F", accent: "#E5484D", courses }));
    expect(plain).not.toContain("data-course-lesson");
  });
});
