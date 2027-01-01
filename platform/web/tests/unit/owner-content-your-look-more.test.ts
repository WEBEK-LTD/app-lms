import { textsOf, world, type Phone } from "./owner-content-kit";
import { buttonOf, factOf, lineOf, readyShop, saysOf, type Handed } from "./owner-content-your-kit";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { activateClient } from "@/lib/admin/clients";
import { newId } from "@/lib/crypto/tokens";
import type { LayoutContent } from "@/lib/pages/types";
import { loadLayout } from "@/lib/pages/layout";
import { solidPng } from "../e2e/png";
import { days, KEY, NOW } from "./helpers";

/** 326 Languages and translations, screen protection, integrations, media names and links, fonts and the look from Figma, on the phone. */

type Json = any; // eslint-disable-line @typescript-eslint/no-explicit-any
let phone: Phone;
let hand: Handed;
let media: string;
const shop = async (more: Parameters<typeof readyShop>[0] = {}, language: "en" | "ar" | "tr" = "en") => {
  ({ phone, hand } = await readyShop(more, language));
  await loadLayout(world.store, phone.app, NOW);
};
const app = async () => (await world.store.getAppById(phone.app.id))!;
const draft = async (): Promise<LayoutContent> => (await world.store.getAppLayout(phone.app.id))!.draft;
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });
const ok = async (sent: Promise<{ status: number; body: Json }>) => {
  const r = await sent;
  expect([200, 201, 204], JSON.stringify(r.body)).toContain(r.status);
  return r.body;
};
const change = (collection: string, id: string, values: Record<string, unknown>, parent?: string) => phone.save(collection, values, { item: id, ...(parent ? { parent } : {}) });
const move = (collection: string, id: string, step: "up" | "down") => phone.call("POST", `${hand.at}/${collection}/items/${id}/move`, { body: { step } });
const remove = (collection: string, id: string) => phone.call("DELETE", `${hand.at}/${collection}/items/${id}`);

beforeEach(async () => {
  media = mkdtempSync(path.join(tmpdir(), "yallapp-look-"));
  vi.stubEnv("APP_URL", "https://yallapp.test");
  vi.stubEnv("ENCRYPTION_KEY", KEY.toString("hex"));
  vi.stubEnv("SIGNING_SECRET", "test-signing-secret-0123456789abcdef0123456789");
  vi.stubEnv("YALLAPP_MEDIA", "fs");
  vi.stubEnv("YALLAPP_MEDIA_DIR", media);
  await shop();
});
afterEach(() => {
  rmSync(media, { recursive: true, force: true });
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("326 Languages on the phone", () => {
  it("adds, orders, makes the default, removes and publishes languages", async () => {
    const before = (await draft()).languages;
    await ok(hand.press("app-languages", "add", { values: { language: "de" } }));
    await ok(hand.press("app-languages", "add", { values: { language: "tr" } }));
    expect((await draft()).languages.available).toEqual([...before.available, "de", "tr"]);
    await ok(move("app-languages", "tr", "up"));
    expect((await draft()).languages.available).toEqual([...before.available, "tr", "de"]);
    await ok(hand.press("app-languages", "default", { item: "tr" }));
    expect((await draft()).languages.default).toBe("tr");
    const list = (await hand.list("app-languages")) as Json;
    expect(list.items.find((r: Json) => r.id === "tr").status.tone).toBe("info");
    expect((await hand.item("app-languages", "tr")).body).toMatchObject({ can_delete: false });
    await ok(hand.press("app-languages", "default", { item: before.default }));
    await ok(remove("app-languages", "de"));
    expect((await draft()).languages.available).not.toContain("de");
    await ok(hand.press("app-languages", "publish"));
    expect((await world.store.getAppLayout(phone.app.id))!.published!.languages.available).toContain("tr");
  });

  it("offers the owner's language as the main one", async () => {
    await shop({}, "ar");
    expect((await draft()).languages.default).not.toBe("ar");
    await ok(hand.press("app-languages", "make-main"));
    expect((await draft()).languages.default).toBe("ar");
    expect(buttonOf(await hand.list("app-languages"), "make-main")).toBeUndefined();
  });

  it("translates every text, its placeholders checked, and takes it back", async () => {
    await ok(hand.press("app-languages", "add", { values: { language: "sw" } }));
    const list = (await hand.list("app-texts", { parent: "sw", filter: "missing" })) as Json;
    expect(list.items.length).toBeGreaterThan(0);
    const own = ((await hand.list("app-texts", { parent: "sw", group: "content" })) as Json).items[0];
    await ok(change("app-texts", own.id, { text: "Nyumbani" }, "sw"));
    const row = async (id: string) => (await phone.call("GET", `${hand.at}/app-texts/items/${id}`, { query: { parent: "sw" } })).body;
    expect((await row(own.id)).status.tone).toBe("good");
    expect(JSON.stringify(await draft())).toContain("Nyumbani");
    await ok(hand.press("app-texts", "clear", { item: own.id, parent: "sw" }));
    expect(JSON.stringify(await draft())).not.toContain("Nyumbani");
    await ok(hand.press("app-texts", "copy", { item: own.id, parent: "sw" }));
    expect((await row(own.id)).status.tone).toBe("good");
    const all = ((await hand.list("app-texts", { parent: "sw", group: "interface", q: "{" })) as Json).items;
    const holder = all.find((r: Json) => /\{[a-z]+\}/.test(r.title));
    if (!holder) expect.fail("no text with a placeholder");
    const wrong = await change("app-texts", holder.id, { text: "Bila {nothing}" }, "sw");
    expect([wrong.status, Object.keys(wrong.body.errors)]).toEqual([400, ["text"]]);
  });

  it("exports in three formats and imports what came back", async () => {
    await ok(hand.press("app-languages", "add", { values: { language: "de" } }));
    const csv = await hand.file("app-languages", "csv", "de");
    expect(csv.name).toBe("translations-de.csv");
    expect(JSON.parse((await hand.file("app-languages", "json", "de")).text)).toBeTruthy();
    expect((await hand.file("app-languages", "xliff", "de")).text).toContain("<xliff");
    const row = ((await hand.list("app-texts", { parent: "de", group: "content" })) as Json).items[0];
    const back = `id,source,translation\n${row.id},x,Hallo\nnothing|here,x,Y\n`;
    const said = await ok(hand.press("app-languages", "import", { item: "de", values: { file: await hand.upload("de.csv", back) } }));
    expect(said.message).toMatch(/1[^]*1/);
    expect(JSON.stringify(await draft())).toContain("Hallo");
    const bad = await hand.press("app-languages", "import", { item: "de", values: { file: await hand.upload("de.json", "{") } });
    expect([bad.status, Object.keys(bad.body.errors ?? {})]).toEqual([400, ["file"]]);
  });
});

describe("326 Screen protection and integrations on the phone", () => {
  it("saves what is protected and how videos show, each on its own", async () => {
    await shop({ appType: "lms", connector: { kind: "courses" } as never });
    const form = await hand.form("app-protection");
    expect(form.fields.find((f: Json) => f.name === "protection").options.map((o: Json) => o.value)).toEqual(["off", "content", "app"]);
    await ok(hand.settle("app-protection", { protection: "app" }));
    expect((await hand.form("app-protection")).values.protection).toBe("app");
    const now = (await hand.form("app-protection")).values.hideVideoBranding;
    await ok(hand.settle("app-protection", { hideVideoBranding: now === "on" ? "" : "on" }));
    expect((await hand.form("app-protection")).values).toMatchObject({ protection: "app", hideVideoBranding: now === "on" ? "" : "on" });
  });

  it("lists every connection with its state, and tests one", async () => {
    await shop({ backend: "custom_api", connector: null, apiBaseUrl: "https://10.0.0.1/v1", siteUrl: "https://atlas.test" });
    const list = (await hand.list("app-integrations")) as Json;
    expect(list.items.map((r: Json) => r.id).sort()).toEqual(expect.arrayContaining(["app_store", "google_play", "website"]));
    const page = (await hand.item("app-integrations", "website")).body;
    expect(buttonOf(page, "test")).toMatchObject({ tone: "primary" });
    expect(factOf(page, /./).to).toEqual(expect.objectContaining({ collection: "app-source" }));
    const tested = await ok(hand.press("app-integrations", "test", { item: "website" }));
    expect(tested.message).toBeTruthy();
    expect((await app()).integrationChecks?.website).toMatchObject({ ok: false });
    expect(tested.item.status.tone).toBe("bad");
    expect(((await hand.list("app-integrations")) as Json).items[0].id).toBe("website");
    // An app served by Yallapp has its payments, messages and push too, each opening its own page.
    await shop();
    for (const row of ((await hand.list("app-integrations")) as Json).items) {
      const own = (await hand.item("app-integrations", row.id)).body;
      const to = factOf(own, /./).to;
      expect(to, row.id).toBeTruthy();
      const opened = await Promise.all((to.id ? [`/items/${to.id}`] : ["", "/form", "/items/page"]).map(async (at) => (await phone.call("GET", `${hand.at}/${to.collection}${at}`)).status));
      expect(opened, `${row.id}: ${to.collection}`).toContain(200);
    }
  });
});

describe("326 Media names, links and who may open a file", () => {
  it("renames, shares, makes private again and deletes a file", async () => {
    const id = newId();
    await world.store.createMediaFile({ id, appId: phone.app.id, name: "Lamp tour.mp4", kind: "video", contentType: "video/mp4", sizeBytes: 2_000_000, storageKey: `${phone.app.id}/${id}.mp4`, status: "ready", public: false, source: "library", createdAt: NOW, updatedAt: NOW });
    const list = (await hand.list("app-media", { filter: "video" })) as Json;
    expect(list.items.map((r: Json) => r.title)).toEqual(["Lamp tour.mp4"]);
    const page = (await hand.item("app-media", id)).body;
    expect(page.link).toBe(`https://yallapp.test/m/${id}`);
    await ok(hand.press("app-media", "rename", { item: id, values: { name: "Tour" } }));
    await ok(hand.press("app-media", "public", { item: id }));
    expect(await world.store.getMediaFile(phone.app.id, id)).toMatchObject({ name: "Tour", public: true });
    await ok(hand.press("app-media", "private", { item: id }));
    expect(await world.store.getMediaFile(phone.app.id, id)).toMatchObject({ public: false });
    await ok(remove("app-media", id));
    expect(await world.store.getMediaFile(phone.app.id, id)).toBeNull();
    // Nothing of it sells storage.
    expect(JSON.stringify(await hand.list("app-media"))).not.toMatch(/buy|\/dashboard/i);
  });
});

describe("326 Fonts and the look from Figma on the phone", () => {
  const FONT = readFileSync(path.resolve(__dirname, "../../src/app/fonts/og/BricolageGrotesque-Medium.ttf"));
  it("uploads a font of the owner's, uses it, and deletes it", async () => {
    const file = await hand.send("Medium.ttf", FONT);
    const unsure = await phone.save("design-fonts", { family: "Atlas Sans", file1: file });
    expect(Object.keys(unsure.body.errors)).toEqual(["licence"]);
    const wrong = await phone.save("design-fonts", { family: "Atlas Sans", licence: "on", file1: await hand.send("no.ttf", Buffer.from("not a font")) });
    expect(Object.keys(wrong.body.errors)).toEqual(["file1"]);
    const made = await ok(phone.save("design-fonts", { family: "Atlas Sans", licence: "on", file1: file }));
    expect((await world.store.listOwnFonts(phone.app.id)).map((f) => f.family)).toEqual(["Atlas Sans"]);
    expect(((await hand.list("app-fonts", { filter: "mine" })) as Json).items.map((r: Json) => r.id)).toEqual(["Atlas Sans"]);
    await ok(hand.settle("design-look", { font: "Atlas Sans" }));
    expect((await draft()).appearance.font_family).toBe("Atlas Sans");
    await ok(remove("design-fonts", made.id));
    expect(await world.store.listOwnFonts(phone.app.id)).toEqual([]);
  });

  const TOKEN = "figd_0123456789abcdefghijklmnop";
  const LINK = "https://www.figma.com/design/AbCdEf0123456789xyz/Harbour";
  const box = (y: number, height: number) => ({ x: 0, y, width: 390, height });
  /** One file: two styles, one frame with a title and a text. */
  const figma = (status = 200) => {
    vi.stubEnv("FIGMA_API_TEST_URL", "https://figma.test");
    vi.stubGlobal("fetch", async (input: string) => {
      const url = new URL(String(input));
      if (status !== 200) return json({ status }, status);
      if (url.pathname.includes("/images/")) return json({ err: null, images: Object.fromEntries(url.searchParams.get("ids")!.split(",").map((id) => [id, `https://figma.test/picture/${id}`])) });
      if (url.pathname.startsWith("/picture/")) return new Response(new Uint8Array(solidPng(8, 8, [31, 78, 95])), { headers: { "content-type": "image/png" } });
      if (url.pathname.endsWith("/nodes")) {
        const text = (id: string, characters: string, y: number, fontSize: number) => ({ id, type: "TEXT", name: characters, characters, style: { fontSize, fontWeight: 700 }, absoluteBoundingBox: box(y, 30) });
        const all: Record<string, unknown> = {
          "10:1": { id: "10:1", fills: [{ type: "SOLID", color: { r: 0.1216, g: 0.3059, b: 0.3725, a: 1 } }] },
          "10:2": { id: "10:2", fills: [{ type: "SOLID", color: { r: 1, g: 0.353, b: 0.122, a: 1 } }] },
          "1:2": { id: "1:2", type: "FRAME", name: "Our story", absoluteBoundingBox: box(0, 844), children: [text("2:1", "Made by hand", 100, 28), text("2:2", "Every lamp takes two days.", 200, 14)] },
        };
        return json({ nodes: Object.fromEntries(url.searchParams.get("ids")!.split(",").filter((id) => all[id]).map((id) => [id, { document: all[id] }])) });
      }
      if (url.pathname.endsWith("/variables/local")) return json({ status: 403 }, 403);
      return json({
        name: "Harbour app",
        document: { children: [{ type: "CANVAS", name: "Screens", children: [{ id: "1:2", type: "FRAME", name: "Our story", absoluteBoundingBox: { width: 390, height: 844 } }] }] },
        styles: { "10:1": { key: "a", name: "Brand/Primary", styleType: "FILL" }, "10:2": { key: "b", name: "Brand/Accent", styleType: "FILL" } },
      });
    });
  };
  const figmaPage = async () => (await hand.page("design-figma")) as Json;

  it("reads a Figma link, saves the look from it, and adds its frames as pages", async () => {
    figma();
    const bad = await hand.onPage("design-figma", "read-link", { link: "https://figma.test/x", token: TOKEN });
    expect(Object.keys(bad.body.errors)).toEqual(["link"]);
    await ok(hand.onPage("design-figma", "read-link", { link: LINK, token: TOKEN }));
    const page = await figmaPage();
    // The token isn't kept anywhere.
    expect(textsOf(page).join(" ")).not.toContain(TOKEN);
    expect([...world.blobs.values()].some((b) => b.data.toString("utf8").includes(TOKEN))).toBe(false);
    expect(lineOf(page, "Our story")).toBeTruthy();
    const form = buttonOf(page, "save-look");
    expect(form.values).toMatchObject({ primary: "#1F4E5F" });
    const pages = (await draft()).pages.length;
    await ok(hand.onPage("design-figma", "add-pages", { page_frames: JSON.stringify(["1:2"]), use_tabs: "", token: TOKEN }));
    const added = (await draft()).pages;
    expect(added).toHaveLength(pages + 1);
    expect(JSON.stringify(added.at(-1))).toContain("Made by hand");
    await ok(hand.onPage("design-figma", "save-look", { ...form.values, secondary: "#FF5A1F", corners: "sharp", picture_frames: JSON.stringify(["1:2"]), token: TOKEN }));
    const look = await draft();
    expect(look).toMatchObject({ look_mode: "figma", figma_look: { primary_color: "#1F4E5F", secondary_color: "#FF5A1F", corners: "sharp", source: { kind: "link", name: "Harbour app" } } });
    expect(look.figma_look!.pictures).toHaveLength(1);
    await ok(hand.onPage("design-figma", "show-standard"));
    expect((await draft()).look_mode).toBeUndefined();
    await ok(hand.onPage("design-figma", "show-figma"));
    expect((await draft()).look_mode).toBe("figma");
    await ok(hand.onPage("design-figma", "remove-look"));
    expect(await draft()).not.toHaveProperty("figma_look");
  });

  it("says why Figma didn't answer, and reads a file of design tokens", async () => {
    figma(403);
    const refused = await hand.onPage("design-figma", "read-link", { link: LINK, token: TOKEN });
    expect(Object.keys(refused.body.errors ?? {})).toEqual(["token"]);
    const broken = await hand.onPage("design-figma", "read-file", { tokens: await hand.upload("t.json", "{") });
    expect(Object.keys(broken.body.errors)).toEqual(["tokens"]);
    await ok(hand.onPage("design-figma", "read-file", { tokens: await hand.upload("t.json", JSON.stringify({ brand: { primary: { $type: "color", $value: "#0A7D4F" } } })) }));
    const form = buttonOf(await figmaPage(), "save-look");
    expect(form.values.primary).toBe("#0A7D4F");
    expect(buttonOf(await figmaPage(), "add-pages")).toBeUndefined();
    await ok(hand.onPage("design-figma", "save-look", form.values));
    expect((await draft()).figma_look).toMatchObject({ primary_color: "#0A7D4F", source: { kind: "files", name: "t.json" } });
  });
});

describe("326 The look on other plans", () => {
  it("leaves the page editor out where the plan doesn't have it, and never sells one", async () => {
    await activateClient(world.store, { clientId: phone.client.id, appId: phone.app.id, plan: "starter", activeUntil: days(365), paymentNote: "" }, KEY, NOW);
    const page = (await hand.page("app-design")) as Json;
    const text = `${saysOf(page)} ${JSON.stringify(page)}`;
    expect(text).not.toMatch(/upgrade|\/pricing|\/dashboard\/plan/i);
    // Whatever the plan has, every page of the phone it links to opens.
    for (const child of page.children as Json[]) expect((await phone.call("GET", `${hand.at}/${child.collection}${["design-look", "design-figma", "app-identity"].includes(child.collection) ? (child.collection === "design-figma" ? "/items/page" : "/form") : ""}`)).status, child.collection).toBe(200);
  });

  it("is said whole in Arabic and Turkish for an academy on WordPress and a Studio project", async () => {
    for (const language of ["ar", "tr"] as const) {
      for (const more of [{ appType: "lms", backend: "wordpress", connector: null, siteUrl: "https://atlas.test" }, { appType: "school", section: "studio" }] as never[]) {
        await shop(more, language);
        for (const body of [await hand.list("app-languages"), (await hand.item("app-languages", "en")).body, await hand.form("app-protection"), await hand.list("app-integrations"), (await hand.item("app-integrations", "website")).body, await hand.list("app-media")]) {
          expect(textsOf(body).filter((x) => /^(languages|health|integrations|media|phoneLook|common|pages|phoneShop)\.[\w.]+$/.test(x))).toEqual([]);
          if (language === "ar") for (const s of [...(body.head ?? []), ...(body.sections ?? [])]) for (const x of [s.title, s.text]) if (x) expect(x).toMatch(/[\u0600-\u06ff]/);
        }
      }
    }
  });
});
