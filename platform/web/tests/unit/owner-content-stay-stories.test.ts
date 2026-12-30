import { phoneWith, world, type Phone } from "./owner-content-kit";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";
import type { AppStory } from "@/lib/data/types";
import { handleMediaRequest, MediaDisk } from "@/lib/media/disk";
import { arabic, factOf, noKeys, sectionOf } from "./owner-content-stay-checks";
import { NOW } from "./helpers";

/** 315 The stories of any app in Yallapp Business: their photo from the phone, words, button and dates. */

const SECRET = "test-signing-secret-0123456789abcdef0123456789";
const dir = mkdtempSync(path.join(tmpdir(), "yallapp-stories-"));
vi.stubEnv("APP_URL", "https://yallapp.test");
vi.stubEnv("YALLAPP_MEDIA_DIR", dir);
let gateUp = true;
vi.stubGlobal("fetch", async (url: string, init?: RequestInit) => {
  if (!url.startsWith("https://yallapp.test/media/") || !gateUp) throw new Error(`No network in tests: ${url}`);
  // The length a real request carries.
  const headers = new Headers(init?.headers);
  if (init?.body instanceof ArrayBuffer) headers.set("content-length", String(init.body.byteLength));
  return handleMediaRequest(new MediaDisk(dir), new Request(url, { ...init, headers }), new URL(url).pathname.slice("/media".length), SECRET);
});
afterAll(() => rmSync(dir, { recursive: true, force: true }));

const SHOP = { appType: "store", connector: { kind: "catalog" }, timeZone: "Africa/Cairo" } as const;
let phone: Phone;
let at: string;
beforeEach(async () => {
  gateUp = true;
  phone = await phoneWith(SHOP);
  at = `apps/${phone.app.id}/content/stories`;
});
const get = async (path = "", query: Record<string, string> = {}) => (await phone.call("GET", `${at}${path}`, { query })).body;
const act = (id: string, action: string) => phone.call("POST", `${at}/items/${id}/actions/${action}`, { body: {} });
const story = (appId: string, position: number, extra: Partial<Omit<AppStory, "id">> = {}): Omit<AppStory, "id"> => ({ appId, position, enabled: true, startsAt: null, endsAt: null, media: { kind: "image", imageUrl: `https://files.test/${position}.jpg`, videoUrl: null }, texts: { en: { title: `Story ${position}` } }, icon: null, action: null, categoryId: null, importKey: null, createdAt: NOW, updatedAt: NOW, ...extra });
const WORDS = { "text.en.title": "Spring bouquets", "text.en.kicker": "New", "text.en.line": "Fresh every morning", "text.en.ring": "Spring", "text.en.button": "See them", "text.ar.title": "باقات الربيع", icon: "favorite" };

describe("315 stories from the phone", () => {
  it("are in every app type's menu, last of what it holds, and say all of it in Arabic", async () => {
    for (const app of [SHOP, { appType: "travel", connector: { kind: "travel" } }, { appType: "news", connector: { kind: "articles" } }, { appType: "school", connector: { kind: "school" } }] as const) {
      phone = await phoneWith(app);
      const items = (await phone.call("GET", `apps/${phone.app.id}/content`)).body.items;
      expect(items.at(-1), app.appType).toMatchObject({ id: "stories", label: "Stories", can_add: true });
    }
    phone = await phoneWith(SHOP, "ar");
    at = `apps/${phone.app.id}/content/stories`;
    await world.store.createAppStory(story(phone.app.id, 0, { texts: { en: { title: "وردة", ring: "حب" } }, action: { type: "url", url: "https://shop.test" }, endsAt: new Date("2030-01-01T00:00:00Z") }));
    const id = (await get()).items[0].id;
    for (const body of [await get(), await get("/form"), await get(`/items/${id}`), await get("/form", { item: id })]) arabic(body, /^Home$/); // The app's own page, by the title the owner gives it.
  });

  it("adds one with a photo of the phone, which goes to the app's Media", async () => {
    const made = await phone.save("stories", { ...WORDS, opens: "url", url: "https://shop.test/spring", browser: "on", startsAt: "2026-10-12T09:00", endsAt: "2026-10-20T21:30" }, { pictures: { photo: { added: [await phone.picture()] } } });
    expect(made).toMatchObject({ status: 201, body: { message: "Saved" } });
    const [saved] = await world.store.listAppStories(phone.app.id);
    const [file] = await world.store.listMediaFiles(phone.app.id);
    expect(file).toMatchObject({ kind: "image", status: "ready", name: "Spring bouquets.png" });
    expect(saved).toMatchObject({
      enabled: true,
      media: { kind: "image", imageUrl: `https://yallapp.test/m/${file!.id}`, videoUrl: null },
      texts: { en: { title: "Spring bouquets", kicker: "New", line: "Fresh every morning", ring: "Spring", button: "See them" }, ar: { title: "باقات الربيع" } },
      icon: "favorite",
      action: { type: "url", url: "https://shop.test/spring", open_in: "browser" },
    });
    // Typed in the app's own time (Cairo, UTC+3 in October).
    expect(saved!.startsAt!.toISOString()).toBe("2026-10-12T06:00:00.000Z");
    expect(saved!.endsAt!.toISOString()).toBe("2026-10-20T18:30:00.000Z");

    const item = await get(`/items/${made.body.id}`);
    noKeys(item);
    expect(item).toMatchObject({ title: "Spring bouquets", status: { label: "Shown" }, image_urls: [saved!.media.imageUrl], can_edit: true, can_delete: true });
    expect(sectionOf(item, "Arabic")!.facts).toEqual([{ label: "Title", value: "باقات الربيع", kind: "text" }]);
    expect(factOf(item, "Opens a web address")).toBe("https://shop.test/spring");

    // Changed without touching the photo or the dates.
    const form = await get("/form", { item: made.body.id });
    expect(form.values).toMatchObject({ startsAt: "2026-10-12T09:00", endsAt: "2026-10-20T21:30", opens: "url" });
    expect((await phone.save("stories", { "text.en.title": "Autumn", opens: "shop" }, { item: made.body.id })).status).toBe(200);
    const after = (await world.store.listAppStories(phone.app.id))[0]!;
    expect(after).toMatchObject({ media: saved!.media, action: null, startsAt: saved!.startsAt, endsAt: saved!.endsAt, texts: { en: { title: "Autumn", line: "Fresh every morning" } } });
  });

  it("says the dashboard's message, and leaves no photo behind for a story that wasn't saved", async () => {
    const refused = await phone.save("stories", { ...WORDS, "text.en.title": "", "text.en.ring": "", startsAt: "2026-10-20T10:00", endsAt: "2026-10-12T10:00" }, { pictures: { photo: { added: [await phone.picture()] } } });
    expect(refused.status).toBe(400);
    expect(refused.body.errors).toEqual({ "text.en.title": "Write the story's title (or its ring name) in your main language.", endsAt: "The end must be after the start." });
    expect((await phone.save("stories", WORDS)).body.errors).toEqual({ photo: "Choose a photo for the story." });
    gateUp = false;
    expect((await phone.save("stories", WORDS, { pictures: { photo: { added: [await phone.picture()] } } })).body.errors).toEqual({ photo: "Uploads aren't available right now." });
    expect(await world.store.listAppStories(phone.app.id)).toEqual([]);
    expect(await world.store.listMediaFiles(phone.app.id)).toEqual([]);
  });

  it("adds a video chosen from Media, which then opens for everyone", async () => {
    const id = "aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee";
    await world.store.createMediaFile({ id, appId: phone.app.id, kind: "video", name: "Shop tour", contentType: "video/mp4", extension: "mp4", sizeBytes: 100, status: "ready", public: false, createdAt: NOW, updatedAt: NOW } as never);
    const form = await get("/form");
    expect(form.fields.find((f: { name: string }) => f.name === "videoFile").options).toEqual([{ value: "", label: "None" }, { value: id, label: "Shop tour" }]);
    expect((await phone.save("stories", { ...WORDS, kind: "video", videoFile: id })).status).toBe(201);
    expect((await world.store.listAppStories(phone.app.id))[0]!.media).toEqual({ kind: "video", imageUrl: null, videoUrl: `https://yallapp.test/m/${id}` });
    expect((await world.store.getMediaFile(phone.app.id, id))!.public).toBe(true);
  });

  it("turns one off and on, moves and removes it", async () => {
    for (const n of [0, 1, 2]) await world.store.createAppStory(story(phone.app.id, n));
    const [a, b, c] = (await get()).items.map((i: { id: string }) => i.id);
    expect((await act(a, "hide")).body.item).toMatchObject({ status: { label: "Off" }, actions: [{ id: "show" }] });
    expect((await world.store.getAppStory(phone.app.id, Number(a)))!.enabled).toBe(false);
    expect((await act(a, "show")).body.item.status.label).toBe("Shown");
    expect((await phone.call("POST", `${at}/items/${c}/move`, { body: { step: "up" } })).status).toBe(204);
    expect((await phone.call("POST", `${at}/items/${c}/move`, { body: { step: "up" } })).status).toBe(204);
    expect((await phone.call("POST", `${at}/items/${c}/move`, { body: { step: "up" } })).status).toBe(204);
    expect((await get()).items.map((i: { id: string }) => i.id)).toEqual([c, a, b]);
    expect((await phone.call("DELETE", `${at}/items/${a}`)).status).toBe(204);
    expect((await get()).items.map((i: { id: string }) => i.id)).toEqual([c, b]);
  });

  it("keeps a button this form has no choice for, and a category of the shop", async () => {
    const category = await world.store.createCatalogCategory({ appId: phone.app.id, name: "Roses" } as never);
    const id = String((category as { id: number }).id);
    const kept = (await world.store.createAppStory(story(phone.app.id, 0, { action: { type: "screen", screen: "courses", category_id: id }, categoryId: id })))!;
    expect(factOf(await get(`/items/${kept.id}`), "A category or collection")).toBe("Roses");
    expect((await phone.save("stories", { icon: "spa" }, { item: String(kept.id) })).status).toBe(200);
    expect(await world.store.getAppStory(phone.app.id, kept.id)).toMatchObject({ icon: "spa", action: { type: "screen", screen: "courses", category_id: id }, categoryId: id });

    phone = await phoneWith({ appType: "lms", connector: { kind: "courses" } });
    at = `apps/${phone.app.id}/content/stories`;
    const course = (await world.store.createAppStory(story(phone.app.id, 0, { action: { type: "course", course_id: 7 } })))!;
    const form = await get("/form", { item: String(course.id) });
    expect(form.values.opens).toBe("same");
    expect(form.fields.map((f: { name: string }) => f.name)).not.toContain("categoryId");
    expect((await phone.save("stories", { icon: "cake" }, { item: String(course.id) })).status).toBe(200);
    expect(await world.store.getAppStory(phone.app.id, course.id)).toMatchObject({ icon: "cake", action: { type: "course", course_id: 7 } });
    expect((await phone.save("stories", { opens: "screen", screen: "courses" }, { item: String(course.id) })).status).toBe(200);
    expect((await world.store.getAppStory(phone.app.id, course.id))!.action).toEqual({ type: "screen", screen: "courses" });
  });

  it("never shows or changes another app's", async () => {
    const other = (await world.store.createAppStory(story("00000000-0000-4000-8000-000000000001", 0)))!;
    const id = String(other.id);
    expect((await phone.call("GET", `${at}/items/${id}`)).status).toBe(404);
    expect((await phone.call("GET", `${at}/form`, { query: { item: id } })).status).toBe(404);
    expect((await act(id, "hide")).status).toBe(404);
    expect((await phone.call("DELETE", `${at}/items/${id}`)).status).toBe(404);
    expect(await world.store.getAppStory(other.appId, other.id)).toMatchObject({ enabled: true });
  });
});
