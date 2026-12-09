import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";
import { kindById } from "@/lib/app/kinds";
import { registerClient } from "@/lib/auth/accounts";
import { MemoryStore } from "@/lib/data/memory";
import type { App } from "@/lib/data/types";
import { appUrl } from "@/lib/env";
import { discardDraft, loadLayout, publishLayout, saveDraft } from "@/lib/pages/layout";
import { en as appEn } from "@/lib/studio/app-words";
import { BEDO_PROJECT } from "@/lib/studio/bedo-pro";
import { makeStudioProject } from "@/lib/studio/new-project";
import { applyProjectTemplate, leaveProjectTemplate, projectTemplateOf, projectTemplatesFor } from "@/lib/studio/project-templates";
import { draftScreensOf, menuWithAllItems, screensConfig } from "@/lib/studio/screens";
import { siteHost, templateAllowed, templatesFor, TEMPLATES, type SectionWord } from "@/lib/studio/sections";

/**
 * 258 Review fixes on the Studio work: Bedo Pro only for the academy's own
 * app; a template's screens wait for the publish; leaving a template drops
 * its colours and screens; older account menus keep their entries.
 */

const BLOBS = mkdtempSync(join(tmpdir(), "review-258-"));
process.env.YALLAPP_BLOBS_DIR = BLOBS;
afterAll(() => rmSync(BLOBS, { recursive: true, force: true }));

const NOW = new Date("2026-12-09T10:00:00Z");
const BLANK = TEMPLATES.find((t) => t.id === "blank")!;
const BEDO = TEMPLATES.find((t) => t.id === "bedo_pro")!;
const ACADEMY = TEMPLATES.find((t) => t.id === "academy_premium")!;
const words = (name: string) => ({ w: (word: SectionWord) => String(appEn[word]).replaceAll("{app}", name), lang: "en" as const });

let store: MemoryStore;
let n = 0;
beforeEach(() => {
  store = new MemoryStore();
  vi.spyOn(console, "error").mockImplementation(() => undefined);
});

async function academy(siteUrl: string, template = BLANK): Promise<App> {
  n += 1;
  const { client } = await registerClient(store, { name: "Academy", email: `a-${n}@academy.test`, whatsapp: "+905446731942", siteUrl, password: null }, NOW);
  const app = await makeStudioProject(store, { clientId: client.id, name: "Academy", kind: kindById("academy")!, source: "catalog", template, words: words("Academy").w, lang: "en" }, NOW);
  await store.updateApp(app.id, { siteUrl }, NOW);
  return (await store.getAppById(app.id))!;
}

describe("P2 Bedo Pro for the Australian Dental Academy alone", () => {
  it("reads a site's host without www", () => {
    expect(siteHost("https://www.australiandentalacademy.com/")).toBe("australiandentalacademy.com");
    expect(siteHost("australiandentalacademy.com")).toBe("australiandentalacademy.com");
    expect(siteHost("")).toBeNull();
  });

  it("is offered to the academy's app, with or without www", async () => {
    for (const site of ["https://australiandentalacademy.com", "https://www.australiandentalacademy.com/"]) {
      const app = await academy(site);
      expect(projectTemplatesFor(app).map((t) => t.id)).toContain("bedo_pro");
      expect(projectTemplateOf(app, "studio-bedo_pro")?.id).toBe("bedo_pro");
      expect(templatesFor({ type: "lms", vertical: null }, { site }).map((t) => t.id)).toContain("bedo_pro");
    }
  });

  it("is never offered to another academy, a look-alike host or a new project", async () => {
    for (const site of ["https://nour.academy", "https://australiandentalacademy.com.evil.test", "https://notaustraliandentalacademy.com"]) {
      const app = await academy(site);
      expect(projectTemplatesFor(app).map((t) => t.id)).not.toContain("bedo_pro");
      expect(projectTemplateOf(app, "studio-bedo_pro")).toBeNull();
    }
    expect(templatesFor({ type: "lms", vertical: null }).map((t) => t.id)).not.toContain("bedo_pro");
    expect(templateAllowed(BEDO, null)).toBe(false);
    expect(templateAllowed(ACADEMY, null)).toBe(true);
  });

  it("every template has its own id", () => {
    const ids = TEMPLATES.map((t) => t.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe("P3 a template's screens wait for the publish", () => {
  it("the app is served its screens as before until Publish; discarding drops them", async () => {
    const app = await academy("https://nour.academy");
    const live = screensConfig(app);
    await applyProjectTemplate(store, app, ACADEMY, NOW, words("Academy"));
    let after = (await store.getAppById(app.id))!;
    expect(screensConfig(after)).toEqual(live);
    expect(draftScreensOf(after)).toEqual(ACADEMY.project!.screens(appUrl()));
    // Discarded with the draft.
    await discardDraft(store, after, NOW);
    after = (await store.getAppById(app.id))!;
    expect(after.hostedSettings?.studioScreensPending ?? null).toBeNull();
    expect(screensConfig(after)).toEqual(live);
    // Published, they go live.
    await applyProjectTemplate(store, after, ACADEMY, NOW, words("Academy"));
    after = (await store.getAppById(app.id))!;
    const published = await publishLayout(store, after, undefined, "owner@academy.test", NOW);
    expect(published.ok ? [] : published.errors).toEqual([]);
    after = (await store.getAppById(app.id))!;
    expect(after.hostedSettings?.studioScreens).toEqual(ACADEMY.project!.screens(appUrl()));
    expect(after.hostedSettings?.studioScreensPending ?? null).toBeNull();
  });
});

describe("P5 leaving a template for a regular design", () => {
  it("drops Bedo Pro's day and night colours, its Arabic font, and its screens at the next publish", async () => {
    const app = await academy("https://australiandentalacademy.com");
    await applyProjectTemplate(store, app, BEDO, NOW, words("Academy"));
    let after = (await store.getAppById(app.id))!;
    let draft = (await loadLayout(store, after, NOW)).draft;
    expect(draft.appearance.light_background).toBe(BEDO_PROJECT.appearance.light_background);
    expect(draft.appearance.arabic_font).toBe(BEDO_PROJECT.appearance.arabic_font);
    await leaveProjectTemplate(store, after, NOW, "all");
    after = (await store.getAppById(app.id))!;
    draft = (await loadLayout(store, after, NOW)).draft;
    for (const key of ["light_background", "light_surface", "light_link", "dark_background", "dark_surface", "arabic_font"] as const) expect(draft.appearance[key]).toBeUndefined();
    expect(draftScreensOf(after)).toEqual({});
  });

  it("does nothing for an app that didn't start from one", async () => {
    const app = await academy("https://nour.academy");
    const before = (await loadLayout(store, app, NOW)).draft;
    await leaveProjectTemplate(store, app, NOW);
    expect((await loadLayout(store, app, NOW)).draft.appearance).toEqual(before.appearance);
    expect((await store.getAppById(app.id))!.hostedSettings?.studioScreensPending ?? null).toBeNull();
  });
});

describe("P1 the account menu's new entries", () => {
  it("a menu saved before them gets them off; a new menu, on", () => {
    const saved = menuWithAllItems([{ key: "my_courses", hidden: false, label: {}, icon: null }]);
    for (const key of ["edit_profile", "password", "devices", "language", "appearance"]) expect(saved.find((e) => e.key === key)?.hidden).toBe(true);
    // An older entry the menu didn't list is shown, as before.
    expect(saved.find((e) => e.key === "notifications")?.hidden).toBe(false);
    for (const e of menuWithAllItems(undefined)) expect(e.hidden).toBe(false);
  });
});

it("P7 a draft saved again keeps its time apart from the one loaded", async () => {
  const app = await academy("https://nour.academy");
  const first = await loadLayout(store, app, NOW);
  const later = new Date(NOW.getTime() + 60_000);
  const saved = await saveDraft(store, app, first.draft, later);
  expect(saved.ok && saved.value.draftUpdatedAt.toISOString()).not.toBe(first.draftUpdatedAt.toISOString());
});

describe("phase 2 review fixes", () => {
  it("a paste drops the taps of its entries, photos and stories to pages this project hasn't", async () => {
    const { forPaste } = await import("@/lib/studio/clipboard");
    let n = 0;
    const node = forPaste(
      {
        id: "a",
        type: "column",
        entries: [{ title: "Here", action: { type: "page", page_slug: "here" } }, { title: "Gone", action: { type: "page", page_slug: "gone" } }],
        slides: [{ image_url: "https://x.test/a.png", action: { type: "page", page_slug: "gone" } }],
      } as never,
      { sources: [], categorySources: [], pageSlugs: ["here"], screens: [], newId: () => `n${++n}` },
    ) as unknown as { entries: { action?: unknown }[]; slides: { action?: unknown }[] };
    expect(node.entries[0]!.action).toEqual({ type: "page", page_slug: "here" });
    expect(node.entries[1]!.action).toBeUndefined();
    expect(node.slides[0]!.action).toBeUndefined();
  });

  it("Delete page finds the page opened from an entry or the header's menu button", async () => {
    const { studioPageOpeners } = await import("@/lib/studio/tree");
    const page = (slug: string, studio: unknown) => ({ slug, title: slug, studio: studio as never });
    const layout = {
      tabs: [],
      pages: [page("home", { header: { type: "logo_center", menu_page: "menu" }, body: { id: "r", type: "column", children: [] } }), page("about", { body: { id: "r", type: "column", entries: [{ title: "x", action: { type: "page", page_slug: "faq" } }] } }), page("menu", null), page("faq", null)],
    };
    expect(studioPageOpeners(layout, "menu").map((o) => o.name)).toEqual(["home"]);
    expect(studioPageOpeners(layout, "faq").map((o) => o.name)).toEqual(["about"]);
  });

  it("the canvas keeps the course looks' flat buttons, muted words, ledger lesson and own words", async () => {
    const { resolveCourseScreens } = await import("@/lib/studio/course-screens");
    const r = resolveCourseScreens({ look: "index", buttons: "flat", words: { about: { en: "Overview" } }, page: { text: "muted" }, lesson: { layout: "ledger" } } as never);
    expect(r.buttons).toBe("flat");
    expect(r.words?.about).toEqual({ en: "Overview" });
    expect(r.page.text).toBe("muted");
    expect(r.lesson.layout).toBe("ledger");
  });
});

describe("258 phase 3: links the app opens", () => {
  it("a site link refuses other hosts, broken escapes, posts by number and selling pages in every language", async () => {
    const { siteLinkProblem } = await import("@/lib/site-link");
    const site = "https://academy.example";
    expect(siteLinkProblem("/about/", site)).toBeNull();
    expect(siteLinkProblem("https://www.academy.example/series/", site)).toBeNull();
    expect(siteLinkProblem("/سلسلة-الدروس/", site)).toBeNull();
    expect(siteLinkProblem("https://other.example/", site)).toBe("site");
    expect(siteLinkProblem("/bad-%E0%A4%A/", site)).toBe("site");
    expect(siteLinkProblem("/?page_id=7", site)).toBe("selling");
    expect(siteLinkProblem("/?p=7", site)).toBe("selling");
    expect(siteLinkProblem("/?add-to-cart=7", site)).toBe("selling");
    expect(siteLinkProblem(`/${encodeURIComponent("الدفع")}/`, site)).toBe("selling");
    expect(siteLinkProblem("/sepet/", site)).toBe("selling");
    expect(siteLinkProblem("/ödeme/", site)).toBe("selling");
  });

  it("the sign-in's Create account page is a page on the app's site that doesn't sell", async () => {
    const { parseStudioScreens } = await import("@/lib/studio/screens");
    const look = (url: string) => ({ sign_in: { style: "band", title: {}, subtitle: {}, show_logo: true, register_url: url } });
    const site = "https://academy.example";
    expect(parseStudioScreens(look("https://academy.example/join/"), { site }).screens.sign_in?.register_url).toBe("https://academy.example/join/");
    expect(parseStudioScreens(look("https://other.example/join/"), { site }).problems).toContain("The Create account page must be on your own site.");
    expect(parseStudioScreens(look("https://academy.example/checkout/"), { site }).problems).toContain("The Create account page can't be one that sells or takes payments.");
    // A design from another site: left out, nothing refused.
    const dropped = parseStudioScreens(look("https://other.example/join/"), { site, foreign: "drop" });
    expect(dropped.problems).toEqual([]);
    expect(dropped.screens.sign_in?.register_url).toBeUndefined();
  });
});

describe("258 phase 3: one template for the whole project to another", () => {
  for (const nextId of ["academy_premium", "premium_academy_signature_a"]) {
    it(`Bedo Pro to ${nextId}: the next template's look and screens, none of Bedo Pro's left`, async () => {
      const next = TEMPLATES.find((t) => t.id === nextId)!;
      const app = await academy("https://www.australiandentalacademy.com");
      await applyProjectTemplate(store, app, BEDO, NOW, words("Academy"));
      let after = (await store.getAppById(app.id))!;
      await applyProjectTemplate(store, after, next, NOW, words("Academy"));
      after = (await store.getAppById(app.id))!;
      const draft = (await loadLayout(store, after, NOW)).draft;
      // Bedo Pro's day and night page colours go: only the next template's own (or none) are left.
      const own = next.project!.appearance as Record<string, unknown>;
      for (const key of ["light_background", "light_surface", "light_link", "dark_background", "dark_surface"] as const) {
        expect(draft.appearance[key], key).toBe(own[key]);
      }
      expect(draftScreensOf(after)).toEqual(next.project!.screens(appUrl()));
      expect(after.design).toBe(nextId);
    });
  }
});
