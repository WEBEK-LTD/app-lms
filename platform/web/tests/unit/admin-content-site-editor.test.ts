import { teamWith, textsOf, walk, type Team } from "./admin-content-kit";
import { beforeEach, describe, expect, it } from "vitest";
import { builtInDocument, checkSiteDocument } from "@/lib/site-editor/document";
import { SITE_EDITOR_PAGES, SITE_PARTS } from "@/lib/site-editor/pages";
import type { SiteDocument, SiteSection } from "@/lib/site-editor/types";
import { WIDGETS, widgetsFor } from "@/lib/site-editor/widgets";
import { NOUNS, PAGE_NAMES, unsaid } from "@/lib/staff/content/collections/site-editor-kit";

/** 326 Admin › Site editor in Yallapp Business: every thing the website's editor changes, on the phone's own screens. */

let team: Team;
beforeEach(async () => {
  team = await teamWith();
});
const draft = async (key: string) => (await team.store.getSitePage(key))!.draft as SiteDocument;
/** A document with its empty texts left out: an empty one and a missing one show the same. */
const filled = (value: unknown): unknown => {
  if (!value || typeof value !== "object") return value === "" ? undefined : value;
  if (Array.isArray(value)) return value.map(filled);
  const kept = Object.entries(value).map(([key, v]) => [key, filled(v)] as const).filter(([, v]) => v !== undefined);
  return kept.length ? Object.fromEntries(kept) : undefined;
};
const section = async (key: string, id: string) => (await draft(key)).sections.find((s) => s.id === id) as SiteSection;
const add = async (key: string, type: string, place = "end") => {
  const made = await team.save("site-sections", { type, place }, { parent: key });
  expect(made.body, type).toMatchObject({ id: expect.any(String) });
  return made.body.id as string;
};
const ids = (list: { id: string }[]) => list.map((a) => a.id);
const actions = async (key: string) => ids((await team.item("site-editor", key)).actions);

describe("326 a page of the website from the phone", () => {
  it("lists every page with where it is", async () => {
    const list = await team.list("site-editor");
    expect(list.total).toBe(SITE_EDITOR_PAGES.length + SITE_PARTS.length);
    expect(list.items[0]).toMatchObject({ id: "home", title: "Home", status: { label: "As it is in code" } });
    const home = await team.item("site-editor", "home");
    expect(home.link).toBe("https://yallapp.test/");
    expect(home.sections.at(-1).html).toContain("<section");
    expect(home.children.map((x: { collection: string; to?: { item: string } }) => x.to?.item ?? x.collection)).toEqual(["site-sections", "site-versions", "header", "footer"]);
  });

  it("changes a section's texts in each language, its look and where it shows", async () => {
    const form = await team.form("site-sections", { parent: "home", item: "homehero" });
    expect(form.fields.find((f: { name: string }) => f.name === "en.title").hint).toContain("Empty: “");
    const saved = await team.save("site-sections", { "en.title": "Apps for all", "ar.title": "تطبيقات للجميع", background: "midnight", "top.phone": "40", "show.tablet": "", motion: "fade", anchor: "Start", from: "2026-11-01", to: "2026-11-30", className: "se-wide" }, { item: "homehero", parent: "home" });
    expect(saved.body.message).toBe("Saved in the draft. The site changes when you publish.");
    expect(await section("home", "homehero")).toMatchObject({
      content: { en: { title: "Apps for all" }, ar: { title: "تطبيقات للجميع" } },
      style: { background: "midnight", paddingTop: { desktop: 0, tablet: 0, phone: 40 } },
      advanced: { show: { desktop: true, tablet: false, phone: true }, motion: "fade", anchor: "start", from: "2026-11-01", to: "2026-11-30", className: "se-wide" },
    });
    expect((await team.store.getSitePage("home"))!.published).toBeNull();
    const page = await team.item("site-sections", "homehero", { parent: "home", "pick.lang": "ar" });
    expect(textsOf(page.sections)).toContain("تطبيقات للجميع");

    const wrong = await team.save("site-sections", { "en.title": "<b>x</b>", "top.phone": "999" }, { item: "homehero", parent: "home" });
    expect(wrong.body.errors).toEqual({ "en.title": "Text only, without HTML tags.", "top.phone": "From 0 to 240." });
    expect((await team.save("site-sections", { anchor: "9x" }, { item: "homehero", parent: "home" })).body.errors.anchor).toContain("starts with a letter");
    team.speak("ar");
    expect((await team.save("site-sections", { from: "2026-12-01", to: "2026-11-01" }, { item: "homehero", parent: "home" })).body.errors.from).toBe("اليوم الأول بعد اليوم الأخير.");
  });

  it("adds, moves, copies, hides and deletes sections, undoes and redoes", async () => {
    const order = async (key: string) => (await draft(key)).sections.map((s) => s.type);
    const text = await add("contact", "text", "start");
    expect((await order("contact"))[0]).toBe("text");
    await team.call("POST", `content/site-sections/items/${text}/move`, { body: { step: "down", parent: "contact" } });
    expect((await order("contact"))[1]).toBe("text");
    await team.act("site-sections", "duplicate", { id: text, parent: "contact" });
    expect((await order("contact")).filter((t) => t === "text")).toHaveLength(2);
    expect(ids((await team.item("site-sections", "contacttitle", { parent: "contact" })).actions)).not.toContain("duplicate");
    await team.act("site-sections", "show-phone", { id: text, parent: "contact" });
    expect((await section("contact", text)).advanced.show).toEqual({ desktop: true, tablet: true, phone: false });
    expect((await team.list("site-sections", { parent: "contact" })).items.find((i: { id: string }) => i.id === text).status.label).toBe("Only on: Desktop, Tablet");

    expect((await team.remove("site-sections", text, { parent: "contact" })).status).toBe(204);
    expect((await draft("contact")).sections.some((s) => s.id === text)).toBe(false);
    expect(await actions("contact")).toContain("undo");
    await team.act("site-editor", "undo", { id: "contact" });
    expect((await draft("contact")).sections.some((s) => s.id === text)).toBe(true);
    await team.act("site-editor", "redo", { id: "contact" });
    expect((await draft("contact")).sections.some((s) => s.id === text)).toBe(false);
    // Already there once: it isn't offered.
    expect((await team.form("site-sections", { parent: "contact" })).fields[0].options.map((o: { value: string }) => o.value)).not.toContain("contactTitle");
  });

  it("has every widget of every page: each opens, and saved as it is stays as it was", async () => {
    const pages = [...SITE_EDITOR_PAGES, ...SITE_PARTS].map((p) => p.key as string);
    const custom = (await team.save("site-editor", { title: "All", slug: "all-widgets", layout: "empty" })).body.id as string;
    const seen = new Set<string>();
    for (const key of [...pages, custom]) {
      for (const w of widgetsFor(key)) {
        if (seen.has(w.type)) continue;
        seen.add(w.type);
        const there = (await team.item("site-editor", key)).sections.find((s: { lines: unknown[] }) => s.lines.length)?.lines.find((l: { to: { item: string } }) => l.to.item === w.type.toLowerCase().slice(0, 24));
        const id = there ? there.to.item : w.single && (await team.form("site-sections", { parent: key })).fields[0].options.every((o: { value: string }) => o.value !== w.type) ? null : await add(key, w.type);
        if (!id) continue;
        const before = await team.store.getSitePage(key);
        const saved = await team.save("site-sections", {}, { item: id, parent: key });
        expect(saved.body.message, `${key} ${w.type} ${JSON.stringify(saved.body)}`).toBe("Saved in the draft. The site changes when you publish.");
        expect(filled((await team.store.getSitePage(key))?.draft ?? builtInDocument(key)), `${key} ${w.type}`).toEqual(filled(before?.draft ?? builtInDocument(key)));
      }
    }
    expect([...seen].sort()).toEqual(WIDGETS.map((w) => w.type).sort());
  }, 120_000);

  it("changes lists, links, choices and pictures", async () => {
    const columns = await add("home", "columns");
    const before = await section("home", columns);
    await team.save("site-sections", {}, { item: columns, parent: "home", rows: { items: [{ id: before.items[1]!.id, icon: "bolt", "en.title": "Second first", "ar.title": "الثاني أولًا", "en.text": "Text" }, { "en.title": "New one" }] } });
    const after = await section("home", columns);
    expect(after.items).toHaveLength(2);
    expect(after.items[0]).toMatchObject({ id: before.items[1]!.id, icon: "bolt", content: { en: { title: "Second first" }, ar: { title: "الثاني أولًا" } } });
    expect(after.items[1]).toMatchObject({ icon: "star", content: { en: { title: "New one" } } });
    await team.act("site-sections", "copy-item", { id: columns, parent: "home", values: { item: after.items[1]!.id } });
    expect((await section("home", columns)).items.map((i) => i.content.en!.title)).toEqual(["Second first", "New one", "New one"]);
    expect((await team.save("site-sections", {}, { item: columns, parent: "home", rows: { items: [{ "en.title": "a\nb" }] } })).body.errors).toEqual({ "items.0.en.title": "One line only." });

    const image = await add("home", "image");
    await team.save("site-sections", { "en.alt": "Our team" }, { item: image, parent: "home", pictures: { "en.src": { added: [await team.picture()] } } });
    expect((await section("home", image)).content.en).toMatchObject({ alt: "Our team", src: expect.stringMatching(/^\/api\/site-images\/[0-9a-f-]+\.png$/) });
    expect((await team.form("site-sections", { parent: "home", item: image })).pictures["en.src"][0].url).toContain("https://yallapp.test/api/site-images/");
    expect((await team.save("site-sections", { "en.src.address": "http://x" }, { item: image, parent: "home" })).body.errors).toEqual({ "en.src.address": "An uploaded image or an https address." });

    // The header: a menu link with its choice, kept in English.
    const link = await add("header", "navLink");
    await team.save("site-sections", { "en.label": "Blog", "en.link": "/blog", "en.bar": "wide", "tr.label": "Blog" }, { item: link, parent: "header" });
    expect((await section("header", link)).content).toMatchObject({ en: { label: "Blog", link: "/blog", bar: "wide" }, tr: { label: "Blog" } });
    expect((await team.save("site-sections", { "en.link": "javascript:x" }, { item: link, parent: "header" })).body.errors["en.link"]).toBe("A page of the site (like /pricing) or an https address.");
    expect((await team.form("site-sections", { parent: "header", item: link })).fields.some((f: { name: string }) => f.name === "background")).toBe(false);
  });

  it("doesn't save over someone else's change unless asked", async () => {
    await team.save("site-sections", { "en.title": "Mine" }, { item: "homehero", parent: "home" });
    const form = await team.form("site-sections", { parent: "home", item: "homehero" });
    const page = (await team.store.getSitePage("home"))!;
    const theirs = structuredClone(page.draft!);
    theirs.sections[0]!.content.en = { title: "Theirs" };
    await team.store.saveSitePageDraft({ key: "home", document: theirs, rev: page.rev, by: "other@example.com", now: new Date() });
    const put = (values: Record<string, string>) => team.call("PUT", "content/site-sections/items/homehero", { body: { parent: "home", values: { ...form.values, "en.title": "Mine again", ...values }, rows: {}, pictures: {} } });
    const refused = await put({});
    expect(refused.status).toBe(409);
    expect(textsOf(refused.body).join()).toContain("Someone else changed this section");
    expect((await section("home", "homehero")).content.en!.title).toBe("Theirs");
    expect((await put({ over: "on" })).status).toBe(200);
    expect((await section("home", "homehero")).content.en!.title).toBe("Mine again");
  });

  it("checks, publishes, brings a version back, and goes back to the page in code", async () => {
    await team.save("site-sections", { "en.title": "First" }, { item: "homehero", parent: "home" });
    expect((await team.act("site-editor", "check", { id: "home" })).body.message).toBe("Nothing is wrong with the draft: it can be published.");
    const published = await team.act("site-editor", "publish", { id: "home", values: { note: "New title" } });
    expect(published.body).toMatchObject({ message: "Published. Visitors see it now, in English, Arabic and Turkish.", item: { status: { label: "Published, version 1" } } });
    expect((await team.store.getSitePage("home"))!.published!.sections[0]!.content.en!.title).toBe("First");

    await team.save("site-sections", { "en.title": "Second" }, { item: "homehero", parent: "home" });
    expect((await team.list("site-editor", { filter: "draft" })).items[0].status.label).toBe("Draft, not published");
    await team.act("site-editor", "publish", { id: "home" });
    const versions = await team.list("site-versions", { parent: "home" });
    expect(versions.items.map((v: { id: string; subtitle: string }) => [v.id, v.subtitle])).toEqual([["2", null], ["1", "New title"], ["0", expect.any(String)]]);
    await team.act("site-versions", "restore", { id: "1", parent: "home" });
    expect((await section("home", "homehero")).content.en!.title).toBe("First");

    await team.act("site-versions", "restore", { id: "0", parent: "home" });
    expect(await draft("home")).toEqual(builtInDocument("home"));
    await team.act("site-editor", "publish", { id: "home" });
    expect(await team.store.getSitePage("home")).toMatchObject({ published: null, version: 3 });
  });

  it("makes a page, sets its address and what search engines show, unpublishes and deletes it", async () => {
    expect((await team.save("site-editor", { title: "", layout: "landing" })).body.errors).toEqual({ title: "Give the page a title." });
    expect((await team.save("site-editor", { title: "Prices", slug: "pricing", layout: "landing" })).body.errors.slug).toContain("one of the site's own addresses");
    const made = await team.save("site-editor", { title: "Summer offer", slug: "", layout: "campaign" });
    const key = made.body.id as string;
    expect((await draft(key)).meta).toMatchObject({ slug: "summer-offer", text: { en: { title: "Summer offer" } } });

    const saved = await team.save("site-editor", { "title.ar": "عرض الصيف", "description.en": "Half price", slug: "Summer Sale" }, { item: key, pictures: { image: { added: [await team.picture()] } } });
    expect(saved.body.message).toBe("Saved in the draft. The site changes when you publish.");
    expect((await draft(key)).meta).toMatchObject({ slug: "summer-sale", text: { en: { title: "Summer offer", description: "Half price" }, ar: { title: "عرض الصيف" } }, image: expect.stringContaining("/api/site-images/") });
    expect((await team.save("site-editor", { "title.en": "" }, { item: key })).body.errors).toEqual({ "title.en": "The page needs a title in English." });
    expect((await team.save("site-editor", { slug: "docs" }, { item: key })).body.errors.slug).toContain("/docs");

    expect(await actions(key)).not.toContain("unpublish");
    await team.act("site-editor", "publish", { id: key });
    expect((await team.item("site-editor", key, { "pick.lang": "tr" })).link).toBe("https://yallapp.test/tr/summer-sale");
    const off = await team.act("site-editor", "unpublish", { id: key });
    expect(off.body.item.link).toBeNull();
    expect(await team.store.getSitePage(key)).toMatchObject({ published: null, draft: { meta: { slug: "summer-sale" } } });
    expect((await team.item("site-versions", "2", { parent: key })).actions).toEqual([]);

    expect((await team.item("site-editor", "home")).can_delete).toBe(false);
    expect((await team.remove("site-editor", key)).status).toBe(204);
    expect(await team.store.getSitePage(key)).toBeNull();
  });

  it("is read by every role and changed by who may", async () => {
    team = await teamWith("viewer");
    const page = await team.item("site-editor", "home");
    expect(ids(page.actions)).toEqual(["check"]);
    expect((await team.save("site-sections", { "en.title": "X" }, { item: "homehero", parent: "home" })).status).toBe(403);
  });
});

describe("326 the site editor in three languages", () => {
  it("has every section, field and note in Arabic and Turkish", () => {
    const words = new Set<string>();
    for (const w of WIDGETS) {
      for (const text of [w.name, w.data, ...[...w.fields, ...(w.items?.fields ?? [])].flatMap((f) => [f.label, f.hint, ...(f.options ?? []).map((o) => o[1])])]) if (text) words.add(text);
      if (w.items) expect(NOUNS, w.type).toHaveProperty(w.items.noun);
    }
    expect([...words].flatMap(unsaid)).toEqual([]);
    expect([...SITE_EDITOR_PAGES, ...SITE_PARTS].filter((p) => !PAGE_NAMES[p.key]).map((p) => p.key)).toEqual([]);
  });

  it("opens every page and its sections", async () => {
    const key = (await team.save("site-editor", { title: "Offer", slug: "offer", layout: "landing" })).body.id as string;
    await team.act("site-editor", "publish", { id: key, values: { note: "ملاحظة" } });
    const names = [/^(\d+\. )?(Yallapp|Studio|WhatsApp)/, "h1", /\+?px$/];
    const pages = [...SITE_EDITOR_PAGES, ...SITE_PARTS].map((p) => p.key as string);
    await walk(team, ["site-editor"], { names, items: { "site-editor": [...pages, key] } });
    for (const parent of ["home", "header", "footer", "pricing", "designers", "occasion", key]) {
      const sections = ids((await team.item("site-editor", parent)).sections.flatMap((s: { lines: { to?: { item: string } }[] }) => s.lines).filter((l: { to?: unknown }) => l.to).map((l: { to: { item: string } }) => ({ id: l.to.item })));
      await walk(team, ["site-sections", "site-versions"], { names, parent: { "site-sections": parent, "site-versions": parent }, items: { "site-sections": sections } });
    }
    for (const parent of ["solution", "story", "doc", "occasion"]) await walk(team, ["site-template-pages"], { names, parent: { "site-template-pages": parent } });
    expect(checkSiteDocument((await team.store.getSitePage(key))!.published, key)).toMatchObject({ ok: true });
  }, 120_000);
});
