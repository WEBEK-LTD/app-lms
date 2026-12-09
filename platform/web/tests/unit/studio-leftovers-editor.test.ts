import { describe, expect, it } from "vitest";
import { newApp } from "@/lib/app/setup";
import { MemoryStore } from "@/lib/data/memory";
import { discardDraft, loadLayout, publishLayout, saveDraft } from "@/lib/pages/layout";
import { editorAccess, EDITOR_REFUSAL_TEXT, isEditorRefused, isRedirectThrow, refusedSave } from "@/lib/pages/editor-access";
import { LAYOUT_LIMITS, type LayoutPage } from "@/lib/pages/types";
import { PLAN_INFO, type PlanInfo } from "@/lib/plans";
import { APP_PAGE, canvasPage, pageColoursOf, withPageColour } from "@/lib/studio/page-colours";
import { atPageLimit, newPageTitle, pageTitles, renamedPage } from "@/lib/studio/page-titles";
import { LOOK_COLOURS, readDesignFile, writeDesignFile, DESIGN_FILE_FORMAT, DESIGN_FILE_VERSION, type DesignFile } from "@/lib/studio/design-file";
import { en, ar, tr } from "@/i18n/dashboard/studio";
import { NOW } from "./helpers";

/** 258 The Studio editor's leftovers from the review: the pages menu, saves and the page colours. */

const later = (minutes: number) => new Date(NOW.getTime() + minutes * 60_000);

async function hostedApp() {
  const store = new MemoryStore();
  const app = { ...newApp("client-1", null, NOW, "store"), backend: "hosted" as const, connector: { kind: "catalog" as const } };
  await store.createApp(app);
  return { store, app };
}

const page = (slug: string, extra: Partial<LayoutPage> = {}): LayoutPage => ({ slug, title: slug, show_title: false, updated_at: NOW.toISOString(), blocks: [], ...extra });

describe("258 discarding the draft (item 2)", () => {
  it("goes back to what's published, and to the starting pages before any publish", async () => {
    const { store, app } = await hostedApp();
    const start = (await loadLayout(store, app, NOW)).draft;
    const named = (label: string) => ({ ...start, tabs: start.tabs.map((t, i) => (i === 0 ? { ...t, label } : t)) });

    await saveDraft(store, app, named("Draft only"), later(1));
    const fresh = await discardDraft(store, app, later(2));
    expect(fresh.published).toBeNull();
    expect(fresh.draft.tabs[0]!.label).toBe(start.tabs[0]!.label);

    expect((await publishLayout(store, app, named("Spring"), "owner@shop.test", later(3))).ok).toBe(true);
    await saveDraft(store, app, named("Summer"), later(4));
    const back = await discardDraft(store, app, later(5));
    expect(back.draft.tabs[0]!.label).toBe("Spring");
    expect(back.draftUpdatedAt).toEqual(later(5));
  });
});

describe("258 a publish the plan refuses (item 4)", () => {
  it("saves the draft and says the plan refused it, apart from a draft that isn't right", async () => {
    const { store, app } = await hostedApp();
    const start = (await loadLayout(store, app, NOW)).draft;
    const oneLanguage: PlanInfo = { ...PLAN_INFO.growth, limits: { ...PLAN_INFO.growth.limits, languages: 1 } };
    const twoLanguages = { ...start, languages: { default: "en" as const, available: ["en" as const, "ar" as const] } };
    const published = await publishLayout(store, app, twoLanguages, "owner@shop.test", later(1), oneLanguage);
    expect(published.ok).toBe(false);
    if (published.ok) return;
    expect("planRefused" in published && published.planRefused.draft.languages.available).toEqual(["en", "ar"]);
    expect(published.errors[0]).toMatch(/plan includes 1 app language/);
    // The draft was saved all the same; nothing was published.
    const record = (await store.getAppLayout(app.id))!;
    expect(record.draft.languages.available).toEqual(["en", "ar"]);
    expect(record.published).toBeNull();

    // A draft that isn't right is refused as before, without `planRefused`.
    const wrong = await publishLayout(store, app, { ...start, pages: "nope" }, "owner@shop.test", later(2), oneLanguage);
    expect(wrong.ok).toBe(false);
    expect("planRefused" in wrong).toBe(false);
  });
});

describe("258 a save that finds the owner signed out answers instead of redirecting (item 6)", () => {
  type Context = { active: boolean; app?: unknown };
  const may = (c: Context) => c.active;
  it("says why, and only a signed-out answer asks to sign in again", () => {
    expect(editorAccess<Context>(null, may)).toEqual({ ok: false, refusal: "signed_out" });
    expect(editorAccess({ active: false, app: {} }, may)).toEqual({ ok: false, refusal: "pending" });
    expect(editorAccess({ active: true, app: null }, may)).toEqual({ ok: false, refusal: "no_app" });
    const context = { active: true, app: { id: "a" } };
    expect(editorAccess(context, may)).toEqual({ ok: true, context });

    expect(refusedSave("signed_out")).toEqual({ ok: false, refusal: "signed_out", errors: [EDITOR_REFUSAL_TEXT.signed_out], signedOut: true });
    expect(refusedSave("pending")).toEqual({ ok: false, refusal: "pending", errors: [EDITOR_REFUSAL_TEXT.pending] });
    expect(isEditorRefused(refusedSave("no_app"))).toBe(true);
    expect(isEditorRefused({ ok: false, error: "busy" })).toBe(false);
    expect(refusedSave("denied")).not.toHaveProperty("signedOut");
  });

  it("tells Next.js's redirects from other errors", () => {
    expect(isRedirectThrow(Object.assign(new Error("NEXT_REDIRECT"), { digest: "NEXT_REDIRECT;replace;/sign-in;307;" }))).toBe(true);
    expect(isRedirectThrow(new Error("boom"))).toBe(false);
    expect(isRedirectThrow(null)).toBe(false);
  });

  it("the refusals are known to the dashboard's Arabic and Turkish", () => {
    const keys = { signed_out: "editorSignedOut", pending: "editorPending", no_app: "editorNoApp", denied: "editorDenied" } as const;
    for (const [refusal, key] of Object.entries(keys)) {
      expect(en.known[key]).toBe(EDITOR_REFUSAL_TEXT[refusal as keyof typeof keys]);
      expect(ar.known[key]).toBeTruthy();
      expect(tr.known[key]).toBeTruthy();
    }
  });
});

describe("258 the page limit and page names (items 1 and 3)", () => {
  it("Add page is off at the limit; pages around screens don't count", () => {
    const own = Array.from({ length: LAYOUT_LIMITS.maxPages - 1 }, (_, i) => page(`p${i}`));
    expect(atPageLimit(own)).toBe(false);
    const around = page("around", { studio: { screen: "home", body: { id: "b", type: "column", children: [] } } as LayoutPage["studio"] });
    expect(atPageLimit([...own, around])).toBe(false);
    expect(atPageLimit([...own, page("last")])).toBe(true);
  });

  it("a new page is named in the language being edited", () => {
    expect(newPageTitle(" Menu ", "en", "en")).toEqual({ title: "Menu" });
    expect(newPageTitle("القائمة", "ar", "en")).toEqual({ title: "القائمة", translations: { ar: { title: "القائمة" } } });
  });

  it("renames a page in each language, the main language's needed", () => {
    const p = page("about", { title: "About", translations: { ar: { title: "عنا", subtitle: "x" }, tr: { title: "Hakkında" } } as LayoutPage["translations"] });
    expect(pageTitles(p, ["en", "ar", "tr"], "en")).toEqual({ en: "About", ar: "عنا", tr: "Hakkında" });
    const renamed = renamedPage(p, { en: "Our story", ar: "حكايتنا", tr: "" }, ["en", "ar", "tr"], "en")!;
    expect(renamed.title).toBe("Our story");
    expect(renamed.slug).toBe("about");
    expect(renamed.translations).toEqual({ ar: { title: "حكايتنا", subtitle: "x" } });
    expect(renamedPage(p, { en: "  ", ar: "حكايتنا" }, ["en", "ar"], "en")).toBeNull();
  });
});

describe("258 the page colours by day and by night (item 9)", () => {
  it("the canvas draws the look's background, else the app's own", () => {
    expect(canvasPage(false)).toBe(APP_PAGE.light);
    expect(canvasPage(true)).toBe(APP_PAGE.dark);
    expect(canvasPage(false, { light_background: "#F0F0F0", dark_background: "#101010" })).toBe("#F0F0F0");
    expect(canvasPage(true, { light_background: "#F0F0F0", dark_background: "#101010" })).toBe("#101010");
  });

  it("each colour is set and cleared; the day's cards and links keep the day's background", () => {
    const base = { font: "Cairo" } as { font: string; light_background?: string; light_surface?: string; light_link?: string; dark_surface?: string };
    expect(withPageColour(base, "dark_surface", "#222233")).toEqual({ font: "Cairo", dark_surface: "#222233" });
    const surface = withPageColour(base, "light_surface", "#fafafa");
    expect(surface).toEqual({ font: "Cairo", light_surface: "#FAFAFA", light_background: APP_PAGE.light });
    const linked = withPageColour(surface, "light_link", "#0055AA");
    expect(withPageColour(linked, "light_link", null)).toEqual(surface);
    expect(withPageColour(linked, "light_background", null)).toEqual({ font: "Cairo" });
    expect(pageColoursOf({ ...linked, dark_background: "" })).toEqual({ light_surface: "#FAFAFA", light_background: APP_PAGE.light, light_link: "#0055AA" });
  });

  it("a project's design file carries them both ways", () => {
    const colours = { light_background: "#F7F3EA", light_surface: "#FFFFFF", light_link: "#245A8C", dark_background: "#101418", dark_surface: "#1A2026" };
    const file: DesignFile = { format: DESIGN_FILE_FORMAT, version: DESIGN_FILE_VERSION, kind: "project", name: "Mine", made_at: NOW.toISOString(), languages: { default: "en", available: ["en"] }, pages: [{ slug: "home", title: "Home", studio: { body: { id: "b", type: "column", children: [] } } } as DesignFile["pages"][number]], look: { font: "Cairo", ...colours }, pictures: {}, fonts: [] };
    const read = readDesignFile(writeDesignFile(file));
    expect(read.ok).toBe(true);
    if (!read.ok) return;
    for (const key of LOOK_COLOURS) expect(read.file.look?.[key]).toBe(colours[key]);
  });

  it("every label is in English, Arabic and Turkish", () => {
    for (const key of ["pageColours", "pageColoursHint", ...LOOK_COLOURS.map((k) => `pageColour_${k}`), "renamePage", "discardDraft", "discardDraftConfirm", "pageLimit", "planRefused", "signInAgain"] as const) {
      for (const lang of [en, ar, tr]) expect((lang as Record<string, unknown>)[key], key).toBeTruthy();
    }
  });
});
