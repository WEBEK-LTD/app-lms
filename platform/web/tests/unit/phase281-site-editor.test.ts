import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import type { ReactNode } from "react";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryStore } from "@/lib/data/memory";
import type { DataStore } from "@/lib/data/store";
import { builtInDocument, checkSiteDocument, fieldProblem, istanbulDay, newSection, shownText, untranslated, withinDays } from "@/lib/site-editor/document";
import { addWidget, canAdd, duplicate, moveSection, removeSection, setImage, setText, stepSection, updateSection } from "@/lib/site-editor/edit";
import { editablePage, SITE_EDITOR_PAGES } from "@/lib/site-editor/pages";
import { CHANNEL, readToCanvas, readToEditor } from "@/lib/site-editor/protocol";
import type { SiteDocument, SiteSection } from "@/lib/site-editor/types";
import { HOME_SECTIONS, WIDGETS, widgetsFor } from "@/lib/site-editor/widgets";
import { can } from "@/lib/admin/permissions";

/**
 * 281 The site editor (part 1): the document's checks, the editor's
 * changes, what the editor and its canvas say to each other, the widgets
 * drawn on the public page and in the editor, and the home page: exactly
 * as it was with nothing published, and from the document once one is.
 */

const store = new MemoryStore();
vi.mock("@/lib/data", () => ({ getStore: async () => store }));
vi.mock("next/headers", () => ({
  cookies: async () => ({ get: () => undefined, set: () => undefined, delete: () => undefined, has: () => false, getAll: () => [] }),
  headers: async () => new Headers({ "x-country": "TR" }),
}));
vi.mock("next/navigation", async (original) => ({ ...(await original<object>()), useRouter: () => ({ refresh: () => undefined }), usePathname: () => "/", useParams: () => ({}) }));

const { HomePage } = await import("@/site/home");
const { SiteSections } = await import("@/site/editor/render");
const { clearPublishedSitePages, publishedSitePages } = await import("@/lib/site-editor/published");
const { renderToReadableStream } = await import("react-dom/server");

async function html(node: ReactNode): Promise<string> {
  let failure: unknown = null;
  const stream = await renderToReadableStream(node, { onError: (e) => void (failure ??= e) });
  await stream.allReady;
  const text = await new Response(stream).text();
  if (failure) throw failure;
  return text;
}

const section = (type: string, patch: Partial<SiteSection> = {}): SiteSection => ({ ...newSection(type), ...patch });
const doc = (...sections: SiteSection[]): SiteDocument => ({ version: 1, sections });
const heading = (text: string, patch: Partial<SiteSection> = {}) => section("heading", { content: { en: { text } }, ...patch });
const error = (d: unknown, page = "home") => {
  const check = checkSiteDocument(d, page);
  return check.ok ? null : check.error;
};

describe("281 the document's checks", () => {
  it("takes the home page as it is in code, and every widget as it starts", () => {
    const home = builtInDocument("home");
    expect(home.sections.map((s) => s.type)).toEqual(HOME_SECTIONS);
    expect(error(home)).toBeNull();
    expect(error(doc(...WIDGETS.filter((w) => w.group === "basic").map((w) => newSection(w.type))))).toBeNull();
    expect(error(builtInDocument("pricing"), "pricing")).toBeNull();
  });

  it("refuses unknown widgets, unknown keys and the home page's sections elsewhere", () => {
    expect(error(doc(section("heading", { type: "script" })))).toMatch(/can't be used/);
    expect(error({ ...doc(), extra: 1 })).toMatch(/couldn't be read/);
    expect(error(doc({ ...heading("Hi"), html: "<b>" } as SiteSection))).toMatch(/couldn't be read/);
    expect(error(doc(section("homeHero")), "pricing")).toMatch(/can't be used on this page/);
    expect(error({ version: 2, sections: [] })).toMatch(/couldn't be read/);
    expect(error("nope")).toMatch(/couldn't be read/);
  });

  it("keeps each site section once and each id unique", () => {
    expect(error(doc(section("homeHero"), section("homeHero")))).toMatch(/only be on the page once/);
    const one = heading("A");
    expect(error(doc(one, { ...heading("B"), id: one.id }))).toMatch(/same id/);
  });

  it("takes text only: no HTML, no control characters, one line where it's one line, within the limits", () => {
    expect(error(doc(heading("<script>alert(1)</script>")))).toMatch(/without HTML/);
    expect(error(doc(heading("<img src=x onerror=alert(1)>")))).toMatch(/without HTML/);
    expect(error(doc(heading("Fish & chips < 5 > 3")))).toBeNull();
    expect(error(doc(heading("two\nlines")))).toMatch(/one line/);
    expect(error(doc(heading("bell\u0007")))).toMatch(/can't be shown/);
    expect(error(doc(heading("x".repeat(201))))).toMatch(/at most 200/);
    expect(error(doc(section("text", { content: { en: { text: "one\n\ntwo" } } })))).toBeNull();
    expect(error(doc(section("text", { content: { en: { nope: "x" } } })))).toMatch(/isn't one of its fields/);
  });

  it("links only to the site's own pages or https addresses", () => {
    const button = (link: string) => doc(section("button", { content: { en: { label: "Go", link } } }));
    for (const ok of ["/pricing", "/", "/features#more", "https://example.com/a?b=1"]) expect(error(button(ok)), ok).toBeNull();
    for (const bad of ["javascript:alert(1)", "http://example.com", "//evil.example", "data:text/html,x", "pricing", "/\\evil.example", "https://"]) expect(error(button(bad)), bad).not.toBeNull();
    const image = (src: string) => doc(section("image", { content: { en: { src } } }));
    expect(error(image("/api/site-images/0f8fad5b-d9cb-469f-a165-70867728950e.png"))).toBeNull();
    expect(error(image("https://cdn.example.com/a.jpg"))).toBeNull();
    expect(error(image("/api/site-images/../secret.png"))).not.toBeNull();
    const video = (url: string) => doc(section("video", { content: { en: { url } } }));
    expect(error(video("https://www.youtube.com/watch?v=dQw4w9WgXcQ"))).toBeNull();
    expect(error(video("https://youtu.be/dQw4w9WgXcQ"))).toBeNull();
    expect(error(video("https://cdn.example.com/clip.mp4"))).toBeNull();
    expect(error(video("https://example.com/page"))).not.toBeNull();
  });

  it("takes safe anchors and classes, the site's icons and real days", () => {
    const adv = (patch: Partial<SiteSection["advanced"]>) => doc(heading("A", { advanced: { ...newSection("heading").advanced, ...patch } }));
    expect(error(adv({ anchor: "offer-2027" }))).toBeNull();
    expect(error(adv({ anchor: "Offer" }))).toMatch(/anchor/);
    expect(error(adv({ anchor: "a\"onload" }))).toMatch(/anchor/);
    expect(error(doc(heading("A", { advanced: { ...newSection("heading").advanced, anchor: "x" } }), heading("B", { advanced: { ...newSection("heading").advanced, anchor: "x" } })))).toMatch(/another section/);
    expect(error(adv({ className: "one two-2 three_3" }))).toBeNull();
    expect(error(adv({ className: "a b c d e f" }))).toMatch(/up to 5/);
    expect(error(adv({ className: "a}b" }))).toMatch(/up to 5/);
    expect(error(adv({ from: "2027-02-01", to: "2027-02-28" }))).toBeNull();
    expect(error(adv({ from: "2027-02-30" }))).toMatch(/isn't a date/);
    expect(error(adv({ to: "2027-13-01" }))).toMatch(/isn't a date/);
    expect(error(adv({ from: "2027-03-01", to: "2027-02-01" }))).toMatch(/after the last day/);
    const list = section("iconList");
    expect(error(doc({ ...list, items: [{ ...list.items[0]!, icon: "not_an_icon" }] }))).toMatch(/site's icons/);
    expect(error(doc({ ...list, items: Array.from({ length: 13 }, (_, i) => ({ ...list.items[0]!, id: `item${i}a` })) }))).toMatch(/at most 12/);
    expect(error(doc({ ...heading("A"), items: list.items }))).toMatch(/has no list/);
  });

  it("refuses spacing out of range and documents too large", () => {
    const s = heading("A");
    expect(error(doc({ ...s, style: { ...s.style, paddingTop: { ...s.style.paddingTop, phone: 241 } } }))).toMatch(/couldn't be read/);
    expect(error(doc({ ...s, style: { ...s.style, paddingTop: { ...s.style.paddingTop, phone: 1.5 } } }))).toMatch(/couldn't be read/);
    expect(error(doc(...Array.from({ length: 61 }, () => heading("A"))))).toMatch(/couldn't be read/);
    const big = Array.from({ length: 50 }, () => section("text", { content: { en: { text: "x".repeat(1200) }, ar: { text: "x".repeat(1200) }, tr: { text: "x".repeat(1200) } } }));
    expect(error(doc(...big))).toMatch(/too large/);
  });

  it("says what's wrong with a field as it's typed", () => {
    expect(fieldProblem({ kind: "link", max: 500, label: "Link" }, "javascript:x")).toMatch(/a page of the site/);
    expect(fieldProblem({ kind: "line", max: 10, label: "Title" }, "")).toBeNull();
  });
});

describe("281 the texts in each language", () => {
  it("shows a field's own text, then the built-in one, then the English one (marked)", () => {
    const content = { en: { text: "Hello" }, tr: { text: "Merhaba" } };
    expect(shownText(content, "tr", "text")).toEqual({ text: "Merhaba", english: false });
    expect(shownText(content, "ar", "text")).toEqual({ text: "Hello", english: true });
    expect(shownText({}, "ar", "title", "مرحبا")).toEqual({ text: "مرحبا", english: false });
    expect(untranslated(heading("Hello"), "ar")).toBe(true);
    expect(untranslated(heading("Hello"), "en")).toBe(false);
    expect(untranslated(section("homeHero"), "ar")).toBe(false);
  });

  it("shows a section only between its days, Istanbul time", () => {
    // 21:30 UTC on the 31st is already the 1st in Istanbul.
    expect(istanbulDay(new Date("2027-01-31T21:30:00Z"))).toBe("2027-02-01");
    expect(withinDays({ from: "2027-02-01", to: "" }, new Date("2027-01-31T21:30:00Z"))).toBe(true);
    expect(withinDays({ from: "2027-02-01", to: "" }, new Date("2027-01-31T20:30:00Z"))).toBe(false);
    expect(withinDays({ from: "", to: "2027-02-01" }, new Date("2027-02-01T20:59:00Z"))).toBe(true);
    expect(withinDays({ from: "", to: "2027-02-01" }, new Date("2027-02-01T21:01:00Z"))).toBe(false);
  });
});

describe("281 the editor's changes", () => {
  const [a, b, c] = [heading("A"), heading("B"), heading("C")];
  const order = (d: SiteDocument) => d.sections.map((s) => s.content.en?.text);
  const start = doc(a, b, c);

  it("moves a section to a drop line, and a step up or down", () => {
    expect(order(moveSection(start, a.id, 2))).toEqual(["B", "A", "C"]);
    expect(order(moveSection(start, a.id, 3))).toEqual(["B", "C", "A"]);
    expect(order(moveSection(start, c.id, 0))).toEqual(["C", "A", "B"]);
    expect(moveSection(start, a.id, 1)).toBe(start);
    expect(moveSection(start, "nothere", 0)).toBe(start);
    expect(order(stepSection(start, b.id, -1))).toEqual(["B", "A", "C"]);
    expect(order(stepSection(start, b.id, 1))).toEqual(["A", "C", "B"]);
    expect(stepSection(start, a.id, -1)).toBe(start);
    expect(order(start)).toEqual(["A", "B", "C"]);
  });

  it("adds widgets where they're dropped, the site's sections once", () => {
    const added = addWidget(start, "divider", 1)!;
    expect(added.doc.sections.map((s) => s.type)).toEqual(["heading", "divider", "heading", "heading"]);
    expect(added.doc.sections[1]!.id).toBe(added.id);
    const hero = addWidget(start, "homeHero", 0)!;
    expect(canAdd(hero.doc, "homeHero")).toBe(false);
    expect(addWidget(hero.doc, "homeHero", 0)).toBeNull();
    expect(duplicate(hero.doc, hero.id)).toBeNull();
    const copy = duplicate(start, b.id)!;
    expect(order(copy.doc)).toEqual(["A", "B", "B", "C"]);
    expect(copy.id).not.toBe(b.id);
    expect(order(removeSection(start, b.id))).toEqual(["A", "C"]);
  });

  it("sets a text in a language; empty brings back the built-in or English text", () => {
    const tr = setText(start, a.id, "text", "tr", "Merhaba");
    expect(tr.sections[0]!.content).toEqual({ en: { text: "A" }, tr: { text: "Merhaba" } });
    expect(setText(tr, a.id, "text", "tr", "").sections[0]!.content).toEqual({ en: { text: "A" } });
    const list = doc(section("iconList"));
    const id = list.sections[0]!.id;
    const changed = setText(list, id, "items.1.text", "ar", "سطر");
    expect(changed.sections[0]!.items[1]!.content.ar?.text).toBe("سطر");
    expect(setText(list, id, "items.9.text", "ar", "x")).toEqual(list);
    expect(start.sections[0]!.content).toEqual({ en: { text: "A" } });
  });

  it("puts an image in every language unless one has its own", () => {
    const pic = doc(section("image"));
    const id = pic.sections[0]!.id;
    const src = "/api/site-images/0f8fad5b-d9cb-469f-a165-70867728950e.png";
    expect(setImage(pic, id, "ar", src).sections[0]!.content.en?.src).toBe(src);
    const own = setText(pic, id, "src", "ar", "https://example.com/ar.png");
    expect(setImage(own, id, "ar", src).sections[0]!.content.ar?.src).toBe(src);
  });

  it("changes one section and leaves the others as they were", () => {
    const next = updateSection(start, b.id, (s) => ({ ...s, style: { ...s.style, background: "midnight" } }));
    expect(next.sections[1]!.style.background).toBe("midnight");
    expect(next.sections[0]).toBe(start.sections[0]);
    expect(start.sections[1]!.style.background).toBe("default");
  });
});

describe("281 what the editor and its canvas say to each other", () => {
  it("reads only its own shapes", () => {
    expect(readToEditor({ ns: CHANNEL, type: "ready" })).not.toBeNull();
    expect(readToEditor({ ns: "other", type: "ready" })).toBeNull();
    expect(readToEditor({ ns: CHANNEL, type: "select", id: "abcd1234" })).not.toBeNull();
    expect(readToEditor({ ns: CHANNEL, type: "select", id: "<img>" })).toBeNull();
    expect(readToEditor({ ns: CHANNEL, type: "text", id: "abcd1234", path: "items.2.title", value: "Hi" })).not.toBeNull();
    expect(readToEditor({ ns: CHANNEL, type: "text", id: "abcd1234", path: "__proto__.x", value: "Hi" })).toBeNull();
    expect(readToEditor({ ns: CHANNEL, type: "text", id: "abcd1234", path: "title", value: "x".repeat(5001) })).toBeNull();
    expect(readToEditor({ ns: CHANNEL, type: "action", id: "abcd1234", action: "delete" })).not.toBeNull();
    expect(readToEditor({ ns: CHANNEL, type: "action", id: "abcd1234", action: "publish" })).toBeNull();
    expect(readToEditor({ ns: CHANNEL, type: "drop", payload: "new:heading", index: 2 })).not.toBeNull();
    expect(readToEditor({ ns: CHANNEL, type: "drop", payload: "new:heading", index: -1 })).toBeNull();
    expect(readToEditor({ ns: CHANNEL, type: "drop", payload: "javascript:x", index: 0 })).toBeNull();
    expect(readToEditor({ ns: CHANNEL, type: "part", part: "body" })).toBeNull();
    expect(readToEditor(null)).toBeNull();
    expect(readToCanvas({ ns: CHANNEL, type: "state", selected: null, device: "phone", preview: false, editable: true, langName: "Arabic" })).not.toBeNull();
    expect(readToCanvas({ ns: CHANNEL, type: "state", selected: null, device: "watch", preview: false, editable: true, langName: "Arabic" })).toBeNull();
    expect(readToCanvas({ ns: CHANNEL, type: "render", doc: { version: 1, sections: [] }, seq: 1 })).not.toBeNull();
    expect(readToCanvas({ ns: CHANNEL, type: "render", doc: "x", seq: 1 })).toBeNull();
  });
});

describe("281 the pages and the permission", () => {
  it("edits the pages it knows (part 1 the home page), and only with site.edit", () => {
    expect(editablePage("home")?.path).toBe("/");
    expect(editablePage("terms")).toBeNull();
    expect(editablePage("../home")).toBeNull();
    expect(SITE_EDITOR_PAGES.filter((p) => p.editable).map((p) => p.key)).toContain("home");
    expect(widgetsFor("terms").some((w) => w.group === "site")).toBe(false);
    expect(can("owner", "site.edit")).toBe(true);
    expect(can("viewer", "site.edit")).toBe(false);
  });
});

describe("281 the widgets on the page", () => {
  const now = new Date("2027-02-10T10:00:00Z");

  it("draws the basic widgets as plain text, with their links on the site and in the visitor's language", async () => {
    const out = await html(
      await SiteSections({
        doc: doc(
          heading("Hello <world>", { style: { ...newSection("heading").style, level: "h1", align: "center" }, advanced: { ...newSection("heading").advanced, anchor: "hello", className: "one two" } }),
          section("text", { content: { en: { text: "First\n\nSecond" } } }),
          section("button", { content: { en: { label: "See prices", link: "/pricing" } } }),
          section("video", { content: { en: { url: "https://youtu.be/dQw4w9WgXcQ", title: "Tour" } } }),
        ),
        lang: "tr",
        page: "home",
        now,
      }),
    );
    expect(out).toContain("Hello &lt;world&gt;");
    expect(out).toMatch(/<h1[^>]*>Hello/);
    expect(out).toMatch(/<div id="hello" class="se-sec se-center se-motion-rise one two"/);
    expect(out).toMatch(/<p[^>]*>First<\/p><p[^>]*>Second<\/p>/);
    expect(out).toContain('href="/tr/pricing"');
    expect(out).toContain("https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ");
    expect(out).not.toContain("data-se-");
    expect(out).not.toContain("contenteditable");
  });

  it("leaves out a section outside its days or hidden everywhere, and hides one per device by CSS", async () => {
    const adv = newSection("heading").advanced;
    const out = await html(
      await SiteSections({
        doc: doc(
          heading("Later", { advanced: { ...adv, from: "2027-03-01" } }),
          heading("Nowhere", { advanced: { ...adv, show: { desktop: false, tablet: false, phone: false } } }),
          heading("Not on phones", { advanced: { ...adv, show: { desktop: true, tablet: true, phone: false } } }),
          heading("Now", { advanced: { ...adv, from: "2027-02-01", to: "2027-02-28" } }),
        ),
        lang: "en",
        page: "home",
        now,
      }),
    );
    expect(out).not.toContain("Later");
    expect(out).not.toContain("Nowhere");
    expect(out).toMatch(/se-hide-phone[^>]*>.*Not on phones/);
    expect(out).toContain("Now");
  });

  it("marks every section and text in the editor, and what isn't translated yet", async () => {
    const adv = newSection("heading").advanced;
    const out = await html(
      await SiteSections({
        doc: doc(heading("Only English"), heading("Later", { advanced: { ...adv, from: "2027-03-01" } }), section("homeHero")),
        lang: "ar",
        page: "home",
        editing: true,
        now,
      }),
    );
    expect(out).toMatch(/data-se-type="heading"[^>]*data-se-untranslated=""/);
    expect(out).toContain('data-se-field="text" data-se-english=""');
    expect(out).toContain("data-se-outside");
    expect(out).toContain('data-se-type="homeHero"');
    expect(out).toMatch(/data-se-field="title"/);
  });
});

describe("281 the home page", () => {
  // The home page's HTML with nothing published, as it was before Phase 281 (the same mocks and day).
  // A later change to the home page's own content changes these on purpose: print the new ones then.
  // 292 Taken again on 24 December 2026: the company under the footer and (292.12) the team's place in its structured data.
  // 320 And on 30 December 2026: only React's ids, after the free trial's place under the plans.
  const BEFORE: Record<string, string> = {
    en: "4581af280de4b89f0aec747eba05ca862b073af8622031d3690163fb7b6bbb4e",
    ar: "5f2c9e6c53b1da4acff93ab2e75f6b25f8a1b614bc2b461fcf4c318f3653727f",
    tr: "9a6efb8fb9118971e5c94645c33fb78e0f8ecf3a3a7a228de80636d261327e11",
  };
  beforeAll(() => {
    vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-12-16T09:00:00Z") });
  });
  afterAll(() => {
    vi.useRealTimers();
  });
  beforeEach(() => clearPublishedSitePages());

  it("is exactly as it was with nothing published", async () => {
    for (const lang of ["en", "ar", "tr"] as const) {
      const page = await html(await HomePage({ lang }));
      expect(page).not.toContain("se-sec");
      expect(createHash("sha256").update(page).digest("hex"), lang).toBe(BEFORE[lang]);
    }
  }, 120_000);

  it("draws the published document, in its order, and the page in code again when it's taken back", async () => {
    const home = builtInDocument("home");
    const [hero, ...rest] = home.sections;
    const news = heading("Something new on the home page");
    const published = doc(news, ...rest.slice(0, 2), { ...hero!, content: { en: { title: "A title of our own" } } });
    const first = await store.publishSitePage({ key: "home", document: published, rev: 0, by: "team@yallapp.test", note: "test", now: new Date() });
    expect(first.ok).toBe(true);
    clearPublishedSitePages();
    const page = await html(await HomePage({ lang: "en" }));
    expect(page).toContain("Something new on the home page");
    expect(page).toContain("A title of our own");
    expect(page.indexOf("Something new on the home page")).toBeLessThan(page.indexOf("A title of our own"));
    expect(page).not.toContain('data-se-id');
    // Turkish has no own title: the built-in Turkish one shows.
    const tr = await html(await HomePage({ lang: "tr" }));
    expect(tr).not.toContain("A title of our own");
    expect(tr).toContain("Something new on the home page");

    await store.publishSitePage({ key: "home", document: null, rev: first.ok ? first.page.rev : 0, by: "team@yallapp.test", note: "", now: new Date() });
    clearPublishedSitePages();
    const back = await html(await HomePage({ lang: "en" }));
    expect(createHash("sha256").update(back).digest("hex")).toBe(BEFORE.en);
  }, 120_000);
});

describe("281 the published documents for the public pages", () => {
  const fake = (list: () => Promise<{ key: string; version: number; document: SiteDocument }[]>) => async () => ({ listPublishedSitePages: list }) as unknown as DataStore;
  beforeEach(() => clearPublishedSitePages());

  it("never shows a document that doesn't pass the checks", async () => {
    const bad = doc(heading("<script>x</script>"));
    const error = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const map = await publishedSitePages({ store: fake(async () => [{ key: "home", version: 3, document: bad }]), now: 1 });
    expect(map.has("home")).toBe(false);
    expect(error).toHaveBeenCalled();
    error.mockRestore();
  });

  it("shows the page in code when the database fails or is slow, and the last copy once it has one", async () => {
    expect((await publishedSitePages({ store: fake(async () => Promise.reject(new Error("down"))), now: 1 })).size).toBe(0);
    clearPublishedSitePages();
    const good = doc(heading("Kept"));
    const map = await publishedSitePages({ store: fake(async () => [{ key: "home", version: 1, document: good }]), now: 1_000 });
    expect(map.get("home")?.sections[0]?.content.en?.text).toBe("Kept");
    // Within a few seconds: the same copy, without asking the database.
    const never = vi.fn(async () => [] as { key: string; version: number; document: SiteDocument }[]);
    expect((await publishedSitePages({ store: fake(never), now: 3_000 })).has("home")).toBe(true);
    expect(never).not.toHaveBeenCalled();
    // Later, with a database that doesn't answer in time: the last copy.
    const slow = await publishedSitePages({ store: fake(() => new Promise(() => undefined)), now: 60_000, waitMs: 20 });
    expect(slow.get("home")?.sections[0]?.content.en?.text).toBe("Kept");
  });
});

describe("281 visitors never load the editor", () => {
  const read = (file: string) => readFileSync(new URL(`../../${file}`, import.meta.url), "utf8");
  it("keeps the editor's code out of the public pages", () => {
    for (const file of ["src/site/home.tsx", "src/site/editor/render.tsx", "src/site/editor/basic.tsx", "src/site/home-sections.tsx"]) {
      const code = read(file);
      expect(code, file).not.toMatch(/"use client"/);
      const imports = code.split("\n").filter((line) => /^import |^} from /.test(line)).join("\n");
      expect(imports, file).not.toMatch(/site-editor-canvas|admin\/site-editor|site-editor\/edit|site-editor\/protocol|actions\/site-editor/);
    }
    const css = read("src/app/globals.css");
    expect(css).toMatch(/@media \(prefers-reduced-motion: no-preference\)[\s\S]*se-motion-rise/);
  });
});
