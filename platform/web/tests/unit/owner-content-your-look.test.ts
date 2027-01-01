import { phoneWith, textsOf, world, type Phone } from "./owner-content-kit";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { App } from "@/lib/data/types";
import type { LayoutBlock, LayoutContent } from "@/lib/pages/types";
import { COLLECTIONS } from "@/lib/owner/content/collections";
import { YOUR_LOOK } from "@/lib/owner/content/collections/your-look";
import { DEFAULT_HOSTED_SETTINGS } from "@/lib/data/types";
import { loadLayout } from "@/lib/pages/layout";
import { knowsContentIcon } from "./content-icons";
import { NOW } from "./helpers";

/** 326 Pages & look in Yallapp Business: the draft, publishing and undoing, pages, blocks, tabs, the side menu, the look, designs and the history. */

const KEY = /^[a-z][A-Za-z]*\.[a-zA-Z_.]+$/;
type Json = any; // eslint-disable-line @typescript-eslint/no-explicit-any
let phone: Phone;
let at: string;
const open = async (language: "en" | "ar" | "tr" = "en", app: Partial<App> & Pick<App, "appType"> = { appType: "store", connector: { kind: "catalog" } as never }) => {
  phone = await phoneWith({ appName: "Rose House", shortName: "Roses", ...app }, language);
  at = `apps/${phone.app.id}/content`;
  // The first draft is made when the page is opened, as on the website.
  await loadLayout(world.store, phone.app, NOW);
};
beforeEach(() => {
  vi.stubEnv("APP_URL", "https://yallapp.test");
  return open();
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

const get = async (path: string, query: Record<string, string> = {}): Promise<Json> => {
  const r = await phone.call("GET", `${at}/${path}`, { query });
  expect(r.status, `${path}: ${JSON.stringify(r.body)}`).toBe(200);
  return r.body;
};
const item = (collection: string, id = "page", parent?: string) => get(`${collection}/items/${id}`, parent ? { parent } : {});
const act = (collection: string, action: string, { id, values = {}, parent, items, pictures }: { id?: string; values?: Record<string, unknown>; parent?: string; items?: string[]; pictures?: unknown } = {}) =>
  phone.call("POST", `${at}/${collection}${id ? `/items/${id}` : ""}/actions/${action}`, { body: { values, ...(items ? { items } : {}), ...(pictures ? { pictures } : {}), ...(parent ? { parent } : {}) } });
const good = async (sent: Promise<{ status: number; body: Json }>) => {
  const r = await sent;
  expect([200, 201, 204], JSON.stringify(r.body)).toContain(r.status);
  return r.body;
};
const draft = async (): Promise<LayoutContent> => (await world.store.getAppLayout(phone.app.id))!.draft;
const home = async () => (await draft()).pages[0]!;
const blockOf = async (id: string): Promise<LayoutBlock> => (await home()).blocks.find((b) => b.id === id)!;
const addBlock = async (type: string, values: Record<string, unknown> = {}) => (await good(phone.save("design-blocks", { type, ...values }, { parent: (await home()).slug }))).id as string;
const saveBlock = (id: string, values: Record<string, unknown>, rows?: Record<string, unknown[]>, slug?: string) => phone.save("design-blocks", values, { item: id, parent: slug ?? "home", ...(rows ? { rows } : {}) });

describe("326 Pages & look on the phone", () => {
  it("is the app's menu, for an owner and a manager only, with icons the phone knows", async () => {
    const menu = (await get("", { v: "2" }).catch(async () => (await phone.call("GET", at, { query: { v: "2" } })).body)) as Json;
    const mine = menu.items.filter((i: Json) => i.group === "app").map((i: Json) => i.id);
    expect(mine).toEqual(expect.arrayContaining(["app-source", "app-identity", "app-design", "app-languages", "app-protection", "app-integrations", "app-media"]));
    for (const id of ["design-pages", "design-blocks", "app-texts", "app-fonts", "design-pictures"]) expect(mine).not.toContain(id);
    for (const x of YOUR_LOOK) {
      expect(knowsContentIcon(x.icon), `${x.id}: ${x.icon}`).toBe(true);
      expect(x.modern, x.id).toBe(true);
      expect(COLLECTIONS.filter((one) => one.id === x.id)).toHaveLength(1);
    }
    // A Studio project has its own editor.
    await open("en", { appType: "store", connector: { kind: "catalog" } as never, section: "studio" });
    const studio = (await phone.call("GET", at, { query: { v: "2" } })).body.items.map((i: Json) => i.id);
    expect(studio).not.toContain("app-design");
    expect(studio).toEqual(expect.arrayContaining(["app-source", "app-identity", "app-languages"]));
  });

  it("publishes the draft, undoes and brings back a change, and goes back to an earlier publish", async () => {
    const page = await item("app-design");
    expect(page.status.label).toBe("Not published yet");
    expect(page.children.map((x: Json) => x.collection)).toEqual(expect.arrayContaining(["design-pages", "design-tabs", "design-menu", "design-look", "design-figma", "design-fonts", "design-designs", "app-languages", "app-identity"]));
    const buttons = (x: Json) => x.sections.flatMap((s: Json) => (s.actions ?? []).map((a: Json) => a.id));
    expect(buttons(page)).toEqual(expect.arrayContaining(["publish", "discard"]));
    expect(buttons(page)).not.toContain("undo");
    const published = await good(act("app-design", "publish", { id: "page" }));
    expect(published.message).toMatch(/^Published\./);
    expect(published.item.status.label).toBe("Published");

    await good(act("design-pages", "add", { values: { title: "About us" } }));
    expect((await draft()).pages.map((p) => p.slug)).toContain("about-us");
    expect(buttons(await item("app-design"))).toEqual(expect.arrayContaining(["undo", "discard"]));
    expect((await good(act("app-design", "undo", { id: "page" }))).message).toBe("The last change is undone.");
    expect((await draft()).pages.map((p) => p.slug)).not.toContain("about-us");
    await good(act("app-design", "redo", { id: "page" }));
    expect((await draft()).pages.map((p) => p.slug)).toContain("about-us");
    await good(act("app-design", "publish", { id: "page" }));

    const history = await get("design-versions");
    expect(history.items).toHaveLength(2);
    expect(history.items[0].status.label).toBe("In the app now");
    const first = await item("design-versions", "1");
    expect(first.actions[0]).toMatchObject({ id: "restore", confirm: expect.stringContaining("Replace your draft") });
    await good(act("design-versions", "restore", { id: "1" }));
    expect((await draft()).pages.map((p) => p.slug)).not.toContain("about-us");
    await good(act("app-design", "discard", { id: "page" }));
    expect((await draft()).pages.map((p) => p.slug)).toContain("about-us");
  });

  it("doesn't undo over what was changed on the website meanwhile", async () => {
    await good(act("design-pages", "add", { values: { title: "About us" } }));
    const record = (await world.store.getAppLayout(phone.app.id))!;
    await world.store.saveAppLayout({ ...record, draftUpdatedAt: new Date(record.draftUpdatedAt.getTime() + 60_000) });
    expect((await act("app-design", "undo", { id: "page" })).status).toBe(404);
  });

  it("adds, changes, copies, renames and deletes a page", async () => {
    await good(act("design-pages", "add", { values: { title: "About us" } }));
    expect((await act("design-pages", "add", { values: { title: " " } })).body.errors).toMatchObject({ title: expect.any(String) });
    await good(phone.save("design-pages", { title: "Our story", show_title: "", background: "tint", header_image_url: "https://pictures.test/top.jpg", side_menu: "on" }, { item: "about-us" }));
    let about = (await draft()).pages.find((p) => p.slug === "about-us")!;
    expect(about).toMatchObject({ title: "Our story", show_title: false, background: "tint", header_image_url: "https://pictures.test/top.jpg" });
    expect((await draft()).menu).toMatchObject([{ label: "Our story", target: { type: "page", page_slug: "about-us" } }]);
    const wrong = await phone.save("design-pages", { title: "", header_image_url: "http://x" }, { item: "about-us" });
    expect(wrong.status).toBe(400);
    expect(wrong.body.errors).toMatchObject({ title: "Add a title.", header_image_url: expect.stringContaining("full https address") });
    // What opens it is said, and it stays.
    expect((await item("design-pages", "about-us")).delete_text).toContain("Our story");
    expect((await phone.call("DELETE", `${at}/design-pages/items/about-us`)).status).toBe(409);
    await good(act("design-pages", "address", { id: "about-us", values: { slug: "Our Story" } }));
    expect((await draft()).menu![0]!.target.page_slug).toBe("our-story");
    await good(act("design-pages", "duplicate", { id: "our-story" }));
    expect((await draft()).pages.map((p) => p.slug)).toContain("our-story-copy");
    await good(phone.save("design-pages", { background: "none", header_image_url: "", side_menu: "" }, { item: "our-story" }));
    about = (await draft()).pages.find((p) => p.slug === "our-story")!;
    expect([about.background, about.header_image_url, (await draft()).menu]).toEqual([undefined, undefined, undefined]);
    await good(phone.call("DELETE", `${at}/design-pages/items/our-story`));
    expect((await draft()).pages.map((p) => p.slug)).not.toContain("our-story");
  });

  it("moves, copies, keeps and deletes blocks", async () => {
    await good(act("design-pages", "add", { values: { title: "About us" } }));
    const slug = (await home()).slug;
    const text = await addBlock("text");
    const notice = await addBlock("notice", { before: text });
    let ids = (await home()).blocks.map((b) => b.id);
    expect(ids.indexOf(notice)).toBe(ids.indexOf(text) - 1);
    await good(phone.call("POST", `${at}/design-blocks/items/${notice}/move`, { body: { step: "down", parent: slug } }));
    ids = (await home()).blocks.map((b) => b.id);
    expect(ids.indexOf(notice)).toBe(ids.indexOf(text) + 1);
    const list = await get("design-blocks", { parent: slug });
    expect(list.can_move).toBe(true);
    expect(list.bulk.map((b: Json) => b.id)).toEqual(["keep", "copy-to"]);
    expect((await good(act("design-blocks", "copy", { id: text, parent: slug, values: { page: "about-us" } }))).message).toBe("Copied to About us.");
    await good(act("design-blocks", "copy-to", { items: [text, notice], parent: slug, values: { page: "about-us" } }));
    const copies = (await draft()).pages.find((p) => p.slug === "about-us")!.blocks;
    expect(copies.map((b) => b.type)).toEqual(["text", "text", "notice"]);
    expect(copies.map((b) => b.id)).not.toContain(text);

    expect((await act("design-blocks", "keep", { items: [text], parent: slug, values: { name: "" } })).body.errors).toMatchObject({ name: expect.any(String) });
    await good(act("design-blocks", "keep", { items: [text, notice], parent: slug, values: { name: "Our offer" } }));
    const saved = (await get("design-sections")).items[0];
    expect(saved).toMatchObject({ title: "Our offer", subtitle: "2 blocks" });
    await good(act("design-sections", "add", { id: saved.id, values: { page: "about-us" } }));
    expect((await draft()).pages.find((p) => p.slug === "about-us")!.blocks).toHaveLength(5);
    await good(phone.call("DELETE", `${at}/design-sections/items/${saved.id}`));
    expect((await get("design-sections")).items).toEqual([]);

    await good(phone.call("DELETE", `${at}/design-blocks/items/${text}`, { query: { parent: slug } }));
    expect(await blockOf(text)).toBeUndefined();
  });

  it("says beside the field what a block still needs, and keeps the block as it was", async () => {
    const id = await addBlock("slider");
    const before = await blockOf(id);
    const wrong = await saveBlock(id, { "show_from": "2030-01-02T10:00", "show_until": "2030-01-01T10:00" }, { slides: [{ id: "0", image_url: "", heading: "" }, { heading: "Two", image_url: "ftp://x", action_type: "url", action_url: "nowhere" }] });
    expect(wrong.status).toBe(400);
    expect(wrong.body.errors).toMatchObject({ "slides.0.image_url": "Add an image or a heading.", "slides.1.image_url": expect.stringContaining("full https address"), "slides.1.action_url": "Enter a full web address starting with https://.", "show_until": "The end must come after the start." });
    expect(await blockOf(id)).toEqual(before);
    for (const language of ["ar", "tr"] as const) {
      await open(language);
      const again = await addBlock("slider");
      const said = await saveBlock(again, {}, { slides: [{ image_url: "", heading: "", action_type: "page", action_page: "" }] });
      expect(Object.keys(said.body.errors)).toEqual(expect.arrayContaining(["slides.0.image_url", "slides.0.action_page"]));
      for (const text of Object.values(said.body.errors) as string[]) expect(text, language).not.toMatch(/\b(add|choose|image|page that)\b/i);
    }
  });

  it("writes a block's texts in the app's other languages", async () => {
    await good(act("app-languages", "add", { values: { language: "ar" } }));
    const id = await addBlock("faq");
    const slug = (await home()).slug;
    const page = await item("design-blocks", id, slug);
    const button = page.actions.find((a: Json) => a.id === "texts-ar");
    expect(button.fields.map((f: Json) => f.label)).toEqual(expect.arrayContaining(["Title", "Question 1 question", "Question 1 answer"]));
    await good(act("design-blocks", "texts-ar", { id, parent: slug, values: { [`entry|${slug}|${id}|questions|0|question`]: "كيف نراسلكم؟" } }));
    expect((await blockOf(id)).questions![0]!.translations!.ar).toMatchObject({ question: "كيف نراسلكم؟" });
    // Another question before it doesn't take its words, and changing its answer keeps them.
    const rows = (await get("design-blocks/form", { item: id, parent: slug })).rows.questions;
    await good(saveBlock(id, {}, { questions: [{ question: "New?", answer: "Yes." }, { ...rows[0], answer: "Call us." }] }));
    const saved = (await blockOf(id)).questions!;
    expect(saved[0]!.translations).toBeUndefined();
    expect(saved[1]).toMatchObject({ answer: "Call us.", translations: { ar: { question: "كيف نراسلكم؟" } } });
  });

  it("keeps the tabs and the side menu", async () => {
    const made = await good(phone.save("design-tabs", { label: "Offers", icon: "sell", icon_url: "https://pictures.test/i.png", target_type: "screen", target_screen: "cart" }));
    const tabs = async () => (await draft()).tabs;
    expect((await tabs()).at(-1)).toMatchObject({ label: "Offers", icon: "sell", icon_url: "https://pictures.test/i.png", target: { type: "screen", screen: "cart" } });
    await good(phone.call("POST", `${at}/design-tabs/items/${made.id}/move`, { body: { step: "up" } }));
    expect((await tabs()).at(-2)!.label).toBe("Offers");
    await good(phone.save("design-tabs", { icon_url: "", target_type: "url", target_url: "https://shop.test/", target_browser: "on" }, { item: made.id }));
    expect((await tabs()).at(-2)).toEqual({ id: made.id, label: "Offers", icon: "sell", target: { type: "url", url: "https://shop.test/", open_in: "browser" } });
    const wrong = await phone.save("design-tabs", { label: "", target_type: "url", target_url: "x" }, { item: made.id });
    expect(wrong.body.errors).toMatchObject({ label: "Add a label.", target_url: expect.stringContaining("https://") });
    await good(phone.call("DELETE", `${at}/design-tabs/items/${made.id}`));
    while ((await tabs()).length > 2) await good(phone.call("DELETE", `${at}/design-tabs/items/${(await tabs())[0]!.id}`));
    expect((await item("design-tabs", (await tabs())[0]!.id)).can_delete).toBe(false);

    const entry = await good(phone.save("design-menu", { label: "Call us", icon: "call", target_type: "page", target_page: (await home()).slug }));
    expect((await draft()).menu).toMatchObject([{ id: entry.id, label: "Call us", icon: "call" }]);
    expect((await get("design-menu")).items[0]).toMatchObject({ title: "Call us", subtitle: expect.stringContaining("Opens a page") });
    await good(phone.call("DELETE", `${at}/design-menu/items/${entry.id}`));
    expect((await draft()).menu).toBeUndefined();
  });

  it("sets the look, with any free font", async () => {
    const form = await get("design-look/form");
    expect(form.single).toBe(true);
    await good(phone.save("design-look", { template: "bold", header: "logo", header_icons: JSON.stringify(["cart", "search"]), theme_mode: "dark", user_can_change_mode: "", corners: "round", cards: "elevated", font: "Lobster", arabic_font: "Cairo", secondary: "on", secondary_color: "#aa3300" }));
    expect((await draft()).appearance).toMatchObject({ template: "bold", header: { layout: "logo", icons: ["search", "cart"] }, theme_mode: "dark", user_can_change_mode: false, corners: "round", cards: "elevated", font_family: "Lobster", arabic_font: "Cairo", secondary_color: "#AA3300" });
    await good(phone.save("design-look", { font: "DM Sans", arabic_font: "Readex Pro", secondary: "" }));
    const look = (await draft()).appearance;
    expect([look.font, look.font_family, look.arabic_font, look.secondary_color]).toEqual(["DM Sans", undefined, undefined, null]);
    const wrong = await phone.save("design-look", { font: "No such font", header_icons: JSON.stringify(["search", "cart", "notifications", "chat", "account"]) });
    expect(wrong.body.errors).toMatchObject({ font: "Choose a font from the list.", header_icons: "Keep at most 4 buttons in the header." });
    const fonts = await get("app-fonts", { q: "cair", filter: "arabic" });
    expect(fonts.items.map((f: Json) => f.id)).toContain("Cairo");
  });

  it("takes a ready-made design, whole or its look only, and undoes it", async () => {
    await good(act("design-pages", "add", { values: { title: "Our people" } }));
    const before = await draft();
    const list = await get("design-designs");
    expect(list.items.length).toBeGreaterThan(1);
    const chosen = list.items[1].id;
    const page = await item("design-designs", chosen);
    const use = page.actions[0];
    expect(use).toMatchObject({ id: "use", confirm: expect.any(String) });
    await good(act("design-designs", "use", { id: chosen, values: { ...use.values, mode: "look" } }));
    expect((await draft()).pages).toEqual(before.pages);
    await good(act("app-design", "undo", { id: "page" }));
    await good(act("design-designs", "use", { id: chosen, values: { ...use.values, mode: "all", keep: "on" } }));
    expect((await draft()).pages.map((p) => p.slug)).toContain("our-people");
    expect((await world.store.getAppById(phone.app.id))!.design).toBe(chosen);
    await good(act("app-design", "undo", { id: "page" }));
    expect((await draft()).pages.map((p) => p.slug)).toEqual(before.pages.map((p) => p.slug));
    expect((await world.store.getAppById(phone.app.id))!.design ?? null).toBeNull();
  });

  it("offers pictures, videos and the app's entries to the forms", async () => {
    await good(phone.save("products", { name: "Red roses", price: "450" }, { pictures: { images: { added: [await phone.picture()] } } }));
    const pictures = await get("design-pictures", { filter: "products" });
    expect(pictures.items).toMatchObject([{ title: "Red roses", id: expect.stringMatching(/^https:\/\/yallapp\.test\/api\/v1\/assets\//) }]);
    expect((await get("design-pictures", { filter: "library" })).total).toBeGreaterThan(10);
    await world.store.createMediaFile({ id: "0a1b2c3d-0000-4000-8000-000000000001", appId: phone.app.id, clientId: phone.client.id, name: "Shop tour", kind: "video", contentType: "video/mp4", extension: "mp4", sizeBytes: 1000, status: "ready", source: "library", public: false, createdAt: new Date(), updatedAt: new Date() } as never);
    const video = (await get("design-videos")).items[0];
    const id = await addBlock("video", { new_video_media: video.id });
    expect((await blockOf(id)).url).toBe(video.id);
    expect((await world.store.getMediaFile(phone.app.id, "0a1b2c3d-0000-4000-8000-000000000001"))!.public).toBe(true);
    const entries = await get("design-entries", { filter: "products" });
    expect(entries.items[0]).toMatchObject({ title: "Red roses", id: "products:1" });
    const button = await addBlock("button");
    await good(saveBlock(button, { action_type: "item", action_entry: "products:1", icon: "sell", style: "outlined" }));
    expect(await blockOf(button)).toMatchObject({ action: { type: "item", item: { source: "products", id: "1" } }, icon: "sell", style: "outlined" });
    expect(textsOf((await item("design-blocks", button, "home")).sections)).toEqual(expect.arrayContaining(["Red roses"]));
  });

  it("keeps the app's first steps, and removes the demo's entries", async () => {
    vi.stubEnv("ENCRYPTION_KEY", "07".repeat(32));
    await open("en", { appType: "store", connector: { kind: "catalog" } as never, hostedSettings: { ...DEFAULT_HOSTED_SETTINGS, firstSteps: { demo: "store", startedAt: NOW.toISOString(), done: [], hiddenAt: null } } as never });
    const sample = (await good(phone.save("products", { name: "Demo roses", price: "20" }))).id as string;
    await world.store.updateCatalogProduct(phone.app.id, Number(sample), { sample: true }, NOW);
    const steps = async () => (await item("app-design")).sections.find((s: Json) => s.title === "Your first steps");
    const before = await steps();
    expect(before.lines.map((l: Json) => l.to?.collection)).toEqual(["app-identity", "products", "design-pages", "store-listing"]);
    expect(before.actions.map((a: Json) => a.id)).toEqual(["photos-done", "remove-samples", "hide-steps"]);
    await good(act("app-design", "photos-done", { id: "page" }));
    const after = await steps();
    expect(after.lines[2].status).toMatchObject({ tone: "good" });
    expect(after.actions.map((a: Json) => a.id)).not.toContain("photos-done");
    expect((await good(act("app-design", "remove-samples", { id: "page" }))).message).toContain("1");
    expect(await world.store.getCatalogProduct(phone.app.id, Number(sample))).toBeNull();
    expect((await steps()).actions.map((a: Json) => a.id)).not.toContain("remove-samples");
    await good(act("app-design", "hide-steps", { id: "page" }));
    expect(await steps()).toBeUndefined();
  });

  it("is said whole in Arabic and Turkish, with no key and no English left", async () => {
    for (const language of ["ar", "tr"] as const) {
      await open(language);
      await good(act("app-languages", "add", { values: { language: "de" } }));
      await good(act("app-design", "publish", { id: "page" }));
      const see = (where: string, body: Json) => {
        expect(textsOf(body).filter((x) => KEY.test(x) && !x.includes("http")), where).toEqual([]);
        if (language !== "ar") return;
        const said = (fields: Json[]) => {
          for (const f of fields ?? []) {
            for (const text of [f.label, f.section]) if (text && !/^(Yallapp|MP4)/.test(text)) expect(text, `${where}.${f.name}`).toMatch(/[\u0600-\u06ff]/);
            said(f.fields);
          }
        };
        said(body.fields);
        for (const a of [...(body.actions ?? []), ...(body.tools ?? []), ...(body.bulk ?? []), ...(body.sections ?? []).flatMap((s: Json) => s.actions ?? [])]) {
          expect(a.label, `${where} ${a.id}`).toMatch(/[\u0600-\u06ff]/);
          if (!a.id.startsWith("texts-")) said(a.fields);
        }
      };
      for (const x of YOUR_LOOK.filter((one) => one.has?.(phone.app) ?? true)) {
        const parent = x.id === "design-blocks" ? "home" : x.id === "app-texts" ? "de" : undefined;
        const query: Record<string, string> = parent ? { parent } : {};
        if (x.page) see(x.id, await item(x.id));
        else if (x.single) see(x.id, await get(`${x.id}/form`));
        else {
          const list = await get(x.id, query);
          see(x.id, list);
          if (list.add_label) see(`${x.id} new`, await get(`${x.id}/form`, query));
          if (!x.detail) continue;
          for (const row of list.items.slice(0, 12)) {
            const one = await item(x.id, row.id, parent);
            see(`${x.id}/${row.id}`, one);
            if (one.can_edit) see(`${x.id}/${row.id} form`, await get(`${x.id}/form`, { item: row.id, ...query }));
          }
        }
      }
    }
  });
});
