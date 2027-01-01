import { beforeEach, describe, expect, it } from "vitest";
import { openedFile, textsOf, uploadedFile, world } from "./owner-content-kit";
import { buttonsOf, expectWords, LANGS, saveLayout, studioWith, type Studio } from "./owner-content-your-studio-kit";

/** 326 A Studio project's pages, elements, tabs, look, steps and publishing from the phone, over the editor's real actions. */

const row = (body: { items: { id: string; title: string }[] }, title: string | RegExp) => body.items.find((x) => (typeof title === "string" ? x.title === title : title.test(x.title)))!;
const findNode = (node: { id: string; children?: never[] }, id: string): Record<string, unknown> | null => (node.id === id ? (node as never) : (node.children ?? []).map((n) => findNode(n, id)).find(Boolean) ?? null);

describe("a Studio project on the phone", () => {
  let s: Studio;
  const studioPage = async (slug: string) => (await s.draft()).pages.find((p) => p.slug === slug)!.studio!;
  const node = async (slug: string, id: string) => findNode((await studioPage(slug)).body as never, id)!;
  /** A page of its own with a few elements. */
  async function page(title = "Offers"): Promise<string> {
    const made = await s.save("studio-pages", { "name.en": title, template: "blank" });
    expect(made.status, JSON.stringify(made.body)).toBe(201);
    return made.body.id as string;
  }
  async function add(slug: string, kind: string, at = "end", pictures: string[] = []): Promise<string> {
    const made = await s.save("studio-blocks", { kind, at }, { parent: slug, ...(pictures.length ? { pictures: { picture: { kept: [], added: pictures } } } : {}) });
    expect(made.status, JSON.stringify(made.body)).toBe(201);
    return made.body.id as string;
  }

  beforeEach(async () => {
    s = await studioWith({ appType: "store" });
  });

  it("lists the project's collections in the app's group", async () => {
    const menu = (await s.call("GET", s.at, { query: { v: "2" } })).body.items as { id: string; group: string; label: string }[];
    expect(menu.filter((x) => x.id.startsWith("studio-")).map((x) => x.id)).toEqual(["studio-project", "studio-pages", "studio-look", "studio-screens", "studio-designs", "studio-versions"]);
  });

  it("adds, renames, designs and deletes a page", async () => {
    const slug = await page();
    expect((await s.draft()).pages.at(-1)).toMatchObject({ slug, title: "Offers", studio: { body: { type: "column" } } });
    expect((await s.save("studio-pages", { "name.en": "" }, { item: slug })).body.errors).toHaveProperty(["name.en"]);
    expect((await s.save("studio-pages", { "name.en": "Deals" }, { item: slug })).status).toBe(200);
    expect((await s.draft()).pages.at(-1)).toMatchObject({ slug, title: "Deals" });

    const made = await s.press(`studio-pages/items/${slug}`, "template", { template: "blank" });
    expect(made.status, JSON.stringify(made.body)).toBe(200);
    const header = await s.press(`studio-pages/items/${slug}`, "header", { type: "title", title: "This week", "btn.search": "on", background: "#112233" });
    expect(header.status, JSON.stringify(header.body)).toBe(200);
    expect((await studioPage(slug)).header).toMatchObject({ type: "title", title: "This week", background: "#112233", buttons: expect.arrayContaining(["search"]) });
    const look = await s.press(`studio-pages/items/${slug}`, "page", { background: "#FFF8F0", show_tabs: "" });
    expect(look.status, JSON.stringify(look.body)).toBe(200);
    expect(await studioPage(slug)).toMatchObject({ background: "#FFF8F0", show_tabs: false });
    expect((await s.press(`studio-pages/items/${slug}`, "no_header")).status).toBe(200);
    expect((await studioPage(slug)).header ?? null).toBeNull();

    const saved = await s.press(`studio-pages/items/${slug}`, "save_template", { name: "Weekly" });
    expect(saved.status, JSON.stringify(saved.body)).toBe(200);
    expect(await world.store.listStudioTemplates(s.client.id)).toMatchObject([{ name: "Weekly" }]);
    const file = await openedFile(s, `studio-pages/items/${slug}/files/design`);
    expect(file.name).toBe("Deals.yallapp");
    expect(JSON.parse(file.text)).toMatchObject({ kind: "page", pages: [{ slug, title: "Deals" }] });

    expect((await s.call("DELETE", `${s.at}/studio-pages/items/${slug}`)).status).toBe(204);
    expect((await s.draft()).pages.some((p) => p.slug === slug)).toBe(false);
    expect((await s.call("DELETE", `${s.at}/studio-pages/items/home`)).status).not.toBe(204);
  });

  it("adds elements in order, nests, moves, copies, hides and deletes them", async () => {
    const slug = await page();
    const title = await add(slug, "new:text");
    const box = await add(slug, "new:row");
    const button = await add(slug, "new:button", "start");
    expect((await studioPage(slug)).body.children!.map((n) => n.id)).toEqual([button, title, box]);

    const content = await s.press(`studio-blocks/items/${title}`, "content", { text: "Spring bouquets" }, { parent: slug });
    expect(content.status, JSON.stringify(content.body)).toBe(200);
    expect(await node(slug, title)).toMatchObject({ text: "Spring bouquets" });
    expect(row(await s.get("studio-blocks", { parent: slug }), /Spring|Text/)).toBeTruthy();

    expect((await s.call("POST", `${s.at}/studio-blocks/items/${title}/move`, { body: { step: "down", parent: slug } })).status).toBe(204);
    expect((await studioPage(slug)).body.children!.map((n) => n.id)).toEqual([button, box, title]);
    const into = await s.press(`studio-blocks/items/${title}`, "move_to", { into: box, at: "end" }, { parent: slug });
    expect(into.status, JSON.stringify(into.body)).toBe(200);
    expect(((await node(slug, box)).children as { id: string }[]).map((n) => n.id)).toEqual([title]);

    expect((await s.press(`studio-blocks/items/${button}`, "duplicate", {}, { parent: slug })).status).toBe(200);
    expect((await studioPage(slug)).body.children).toHaveLength(3);
    expect((await s.press(`studio-blocks/items/${button}`, "hide", {}, { parent: slug })).status).toBe(200);
    expect(await node(slug, button)).toMatchObject({ hidden: true });
    expect((await s.press(`studio-blocks/items/${button}`, "show", {}, { parent: slug })).status).toBe(200);
    expect((await node(slug, button)).hidden).toBeFalsy();
    expect((await s.press(`studio-blocks/items/${button}`, "wrap", { type: "stack" }, { parent: slug })).status).toBe(200);
    expect((await studioPage(slug)).body.children![0]).toMatchObject({ type: "stack", children: [{ id: button }] });

    expect((await s.press(`studio-blocks/items/${title}`, "copy", {}, { parent: slug })).status).toBe(200);
    const pasted = await s.press("studio-blocks", "paste", { at: "start" }, { parent: slug });
    expect(pasted.status, JSON.stringify(pasted.body)).toBe(200);
    expect((await studioPage(slug)).body.children![0]).toMatchObject({ type: "text", text: "Spring bouquets" });

    const style = await s.press(`studio-blocks/items/${title}`, "copy_style", {}, { parent: slug });
    expect(style.status, JSON.stringify(style.body)).toBe(200);
    expect((await s.press(`studio-blocks/items/${button}`, "paste_style", {}, { parent: slug })).status).toBe(200);

    const list = await s.get("studio-blocks", { parent: slug });
    const ids = list.items.slice(0, 2).map((x: { id: string }) => x.id);
    expect((await s.press("studio-blocks", "delete", {}, { parent: slug, items: ids })).status).toBe(200);
    expect((await studioPage(slug)).body.children!.map((n) => n.id)).not.toEqual(expect.arrayContaining(ids));
    expect((await s.call("DELETE", `${s.at}/studio-blocks/items/${box}`, { query: { parent: slug } })).status).toBe(204);
  });

  it("sets what the inspector sets: size, place, colours, font, shape, tap, motion, who sees it", async () => {
    const slug = await page();
    const refused = await s.save("studio-blocks", { kind: "new:image" }, { parent: slug });
    expect(refused.status).toBe(400);
    const id = await add(slug, "new:image", "end", [await s.picture()]);
    const path = `studio-blocks/items/${id}`;
    const at = { parent: slug };
    const picture = await s.picture();
    const done = async (action: string, values: Record<string, unknown>, more = {}) => {
      const r = await s.press(path, action, values, { ...at, ...more });
      expect(r.status, `${action}: ${JSON.stringify(r.body)}`).toBe(200);
    };
    await done("content", {}, { pictures: { image_url: { kept: [], added: [picture] } } });
    expect((await node(slug, id)).image_url).toMatch(/\/api\/v1\/assets\//);
    const actions = buttonsOf(await s.get(path, { parent: slug })).map((a) => [a.id, (a.fields ?? []).map((f) => f.name)] as const);
    expect(Object.fromEntries(actions)).toMatchObject({ size: expect.arrayContaining(["width"]), colours: expect.arrayContaining(["background"]), shape: expect.arrayContaining(["radius"]) });
    await done("shape", { radius: "18" });
    expect(await node(slug, id)).toMatchObject({ radius: 18 });
    await done("colours", { background: "#FFEEDD" });
    expect(await node(slug, id)).toMatchObject({ background: "#FFEEDD" });
    await done("tap", { action: "url", "action.url": "https://gulizar.test/about" });
    expect(await node(slug, id)).toMatchObject({ action: { type: "url", url: "https://gulizar.test/about" } });
    const wrong = await s.press(path, "shape", { radius: "9000" }, at);
    expect(wrong.status).toBe(400);
    expect(wrong.body.errors).toHaveProperty("radius");
    expect((await s.press(path, "colours", { background: "blue" }, at)).body.errors).toHaveProperty("background");
  });

  it("writes another language's words as a translation", async () => {
    const { languages } = await s.draft();
    await saveLayout(s, (d) => ({ ...d, languages: { ...languages, available: ["en", "ar"] } }));
    const slug = await page();
    const id = await add(slug, "new:text");
    await s.press(`studio-blocks/items/${id}`, "content", { text: "Roses" }, { parent: slug });
    const r = await s.press(`studio-blocks/items/${id}`, "content", { text: "ورد" }, { parent: slug, picks: { lang: "ar" } });
    expect(r.status, JSON.stringify(r.body)).toBe(200);
    expect(await node(slug, id)).toMatchObject({ text: "Roses", translations: { ar: { text: "ورد" } } });
  });

  it("undoes, does again, goes back several steps, publishes, discards and restores", async () => {
    const slug = await page();
    const id = await add(slug, "new:text");
    await s.press(`studio-blocks/items/${id}`, "content", { text: "One" }, { parent: slug });
    await s.press(`studio-blocks/items/${id}`, "content", { text: "Two" }, { parent: slug });
    expect((await s.press("studio-pages", "undo")).status).toBe(200);
    expect(await node(slug, id)).toMatchObject({ text: "One" });
    expect((await s.press("studio-pages", "redo")).status).toBe(200);
    expect(await node(slug, id)).toMatchObject({ text: "Two" });
    const steps = await s.get("studio-steps");
    expect(steps.items).toHaveLength(4);
    expect((await s.press(`studio-steps/items/${steps.items[1].id}`, "back")).status).toBe(200);
    expect((await node(slug, id)).text).not.toBe("One");

    const published = await s.press("studio-pages", "publish");
    expect(published.status, JSON.stringify(published.body)).toBe(200);
    expect((await world.store.getAppLayout(s.app.id))!.published!.pages.some((p) => p.slug === slug)).toBe(true);
    expect(buttonsOf(await s.get("studio-pages")).map((a) => a.id)).not.toContain("publish");

    await s.press(`studio-blocks/items/${id}`, "content", { text: "Three" }, { parent: slug });
    await s.press("studio-pages", "publish");
    const versions = await s.get("studio-versions");
    expect(versions.items).toHaveLength(2);
    const restored = await s.press(`studio-versions/items/${versions.items[1].id}`, "restore");
    expect(restored.status, JSON.stringify(restored.body)).toBe(200);
    expect((await node(slug, id)).text).not.toBe("Three");
    expect((await s.press("studio-versions", "undo")).status).toBe(200);
    expect((await node(slug, id)).text).toBe("Three");

    await s.press(`studio-blocks/items/${id}`, "content", { text: "Four" }, { parent: slug });
    const discarded = await s.press("studio-look/items/page", "discard");
    expect(discarded.status, JSON.stringify(discarded.body)).toBe(200);
    expect((await node(slug, id)).text).toBe("Three");
  });

  it("never writes over a change made elsewhere meanwhile", async () => {
    const slug = await page();
    const id = await add(slug, "new:text");
    await saveLayout(s, (d) => ({ ...d, pages: d.pages.map((p) => (p.slug === slug ? { ...p, title: "From the website" } : p)) }));
    // What was done here before it can't be undone over it.
    expect(buttonsOf(await s.get("studio-pages")).map((a) => a.id)).not.toContain("undo");
    expect((await s.press(`studio-blocks/items/${id}`, "content", { text: "Mine" }, { parent: slug })).status).toBe(200);
    expect((await s.draft()).pages.find((p) => p.slug === slug)).toMatchObject({ title: "From the website" });
  });

  it("changes the tabs and their bar", async () => {
    const before = (await s.draft()).tabs;
    const made = await s.save("studio-tabs", { label: "Offers", icon: "star", target: "page:home" });
    expect(made.status, JSON.stringify(made.body)).toBe(201);
    expect((await s.draft()).tabs).toHaveLength(before.length + 1);
    const id = made.body.id as string;
    expect((await s.press(`studio-tabs/items/${id}`, "change", { label: "Gifts" })).status).toBe(200);
    expect((await s.draft()).tabs.at(-1)).toMatchObject({ id, label: "Gifts", target: { type: "page", page_slug: "home" } });
    expect((await s.call("POST", `${s.at}/studio-tabs/items/${id}/move`, { body: { step: "up" } })).status).toBe(204);
    expect((await s.draft()).tabs.at(-2)).toMatchObject({ id });
    expect((await s.press("studio-tabs", "bar", { design: "pill", radius: "24", active: "#8A1538" })).status).toBe(200);
    expect((await s.draft()).tab_bar).toMatchObject({ design: "pill", radius: 24, active: "#8A1538" });
    expect((await s.call("DELETE", `${s.at}/studio-tabs/items/${id}`)).status).toBe(204);
    expect((await s.draft()).tabs).toHaveLength(before.length);
  });

  it("changes the project's colours, font, text styles and system look", async () => {
    const page_ = "studio-look/items/page";
    const colours = await s.press(page_, "colours", { primary: "#0B5FFF", secondary_color: "#FF5A1F", light_background: "#FFFDF8" });
    expect(colours.status, JSON.stringify(colours.body)).toBe(200);
    expect((await s.now()).primaryColor).toBe("#0B5FFF");
    expect((await s.draft()).appearance).toMatchObject({ secondary_color: "#FF5A1F", light_background: "#FFFDF8" });
    expect((await s.press(page_, "undo")).status).toBe(200);
    expect((await s.now()).primaryColor).toBe("#8A1538");

    const theme = await s.press(page_, "theme", { font_family: "Lora", theme_mode: "dark", corners: "round" });
    expect(theme.status, JSON.stringify(theme.body)).toBe(200);
    expect((await s.draft()).appearance).toMatchObject({ font_family: "Lora", theme_mode: "dark", corners: "round" });
    expect((await s.press(page_, "style_heading", { size: "34" })).status).toBe(200);
    expect((await s.draft()).text_styles?.heading).toMatchObject({ size: 34 });
    expect((await s.press(page_, "style_heading_reset")).status).toBe(200);
    expect((await s.press(page_, "system", { look: "glass" })).status).toBe(200);
    expect((await s.now()).hostedSettings?.studioScreens?.system?.look).toBe("glass");
  });

  it("keeps fonts of the owner's own", async () => {
    const refused = await s.save("studio-fonts", { family: "Lora", file1: await uploadedFile(s, "brand.ttf", "not a font"), licence: "on" });
    expect(refused.status).toBe(400);
    expect((await s.get("app-fonts", { q: "Cairo" })).items[0].title).toBe("Cairo");
    expect((await s.get("studio-pictures")).items.length).toBeGreaterThan(0);
  });

  it("is for who may change the app's settings", async () => {
    const regular = await studioWith({ appType: "store", section: null } as never);
    expect((await regular.call("GET", regular.at, { query: { v: "2" } })).body.items.some((x: { id: string }) => x.id.startsWith("studio-"))).toBe(false);
    expect((await regular.call("GET", `${regular.at}/studio-pages`)).status).toBe(404);
  });

  it("speaks the three languages", async () => {
    for (const lang of LANGS) {
      s = await studioWith({ appType: "store" }, lang);
      const slug = await page();
      await add(slug, "new:text");
      for (const path of ["studio-project/items/page", "studio-pages", "studio-pages/form", `studio-pages/items/${slug}`, "studio-tabs", "studio-tabs/form", "studio-look/items/page", "studio-versions", "studio-steps", "studio-fonts", "studio-fonts/form", "studio-pictures"]) expectWords(await s.get(path), `${lang} ${path}`);
      const menu = textsOf((await s.call("GET", s.at, { query: { v: "2" } })).body.items.filter((x: { id: string }) => x.id.startsWith("studio-")).map((x: { label: string }) => x.label));
      if (lang === "ar") for (const label of menu) expect(label).toMatch(/[\u0600-\u06ff]/);
    }
  });
});
