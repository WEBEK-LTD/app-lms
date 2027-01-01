import { describe, expect, it, vi } from "vitest";
import { openedFile, uploadedFile, world } from "./owner-content-kit";
import { buttonsOf, expectWords, LANGS, studioWith, type Studio } from "./owner-content-your-studio-kit";
import { BEDO_PRO_SEED } from "@/lib/custom-apps/seed";
import { NOW } from "./helpers";

vi.mock("next/headers", () => ({ headers: async () => new Headers(), cookies: async () => ({ get: () => undefined, has: () => false }) }));

/** 326 Studio › Screens, the whole designs, importing and a project's overview from the phone, over the website's real actions. */

const SCREENS = "studio-screens/items/page";
const screensOf = async (s: Studio) => (await s.now()).hostedSettings?.studioScreens ?? null;
async function good(s: Studio, path: string, action: string, values: Record<string, unknown> = {}, more = {}) {
  const r = await s.press(path, action, values, more);
  expect(r.status, `${path} ${action}: ${JSON.stringify(r.body).slice(0, 500)}`).toBe(200);
  return r.body;
}

describe("Studio › Screens", () => {
  it("designs the launch screen, the system look, the checkout, sign-in and the account menu", async () => {
    const s = await studioWith({ appType: "store" });
    await good(s, SCREENS, "launch", { look: "aurora", "background.type": "gradient", "background.from": "#112233", "title.en": "Gulizar", "background_dark.type": "color", "background_dark.color": "#000011" });
    expect((await screensOf(s))!.launch).toMatchObject({ look: "aurora", loader: "dots", background: { type: "gradient", from: "#112233" }, background_dark: { type: "color", color: "#000011" }, title: { en: "Gulizar" } });
    await good(s, SCREENS, "system", { look: "glass", "screen.help": "classic" });
    expect((await screensOf(s))!.system).toMatchObject({ look: "glass", screens: { help: "classic" } });
    await good(s, SCREENS, "checkout", { look: "gift", accent: "#C2185B", "card_title.en": "Your words" });
    expect((await screensOf(s))!.checkout).toMatchObject({ look: "gift", mode: "gift", accent: "#C2185B", card_title: { en: "Your words" } });
    await good(s, SCREENS, "sign_in", { style: "minimal", "title.en": "Hello" });
    expect(await screensOf(s)).toMatchObject({ sign_in: { style: "minimal", title: { en: "Hello" } }, system: { screens: { sign_in: "classic", code: "classic" } } });
    await good(s, SCREENS, "sign_in", { style: "system" });
    expect((await screensOf(s))!.system!.screens).not.toHaveProperty("sign_in");
    await good(s, SCREENS, "menu", { header: "night", accent: "#8FD1B8" });
    expect((await screensOf(s))!.account_menu).toMatchObject({ header: "night", accent: "#8FD1B8" });
    await good(s, SCREENS, "more", { cards: "on", grouped: "on" });
    expect(await screensOf(s)).toMatchObject({ settings: { look: "cards" }, looks: { notifications: "grouped" }, launch: { look: "aurora" } });
    expect((await s.press(SCREENS, "launch", { main_color: "red" })).status).toBe(400);

    const made = await s.save("studio-menu", { "label.en": "Our story", goes: "url", url: "https://gulizar.test/story" });
    expect(made.status, JSON.stringify(made.body)).toBe(201);
    expect(made.body.id).toBe("link:1");
    expect((await screensOf(s))!.account_menu!.items.at(-1)).toMatchObject({ key: "link", label: { en: "Our story" }, url: "https://gulizar.test/story" });
    expect((await s.call("POST", `${s.at}/studio-menu/items/link:1/move`, { body: { step: "up" } })).status).toBe(204);
    await good(s, "studio-menu/items/wishlist", "hide");
    await good(s, "studio-menu", "hide", {}, { items: ["points", "privacy"] });
    const items = (await screensOf(s))!.account_menu!.items;
    expect(items.filter((e) => e.hidden).map((e) => e.key)).toEqual(expect.arrayContaining(["wishlist", "points"]));
    expect(items.find((e) => e.key === "privacy")!.hidden).toBe(false);
    expect((await s.save("studio-menu", { "label.en": "My orders", icon: "star" }, { item: "orders" })).status).toBe(200);
    expect((await s.call("DELETE", `${s.at}/studio-menu/items/link:1`)).status).toBe(204);
    await good(s, SCREENS, "back_to_own");
    expect(await screensOf(s)).toBeNull();
  });

  it("designs an academy's courses, alerts and search; a form sent back as shown changes nothing", async () => {
    const s = await studioWith({ appType: "lms" });
    await good(s, SCREENS, "courses", { look: "cinema", accent: "#D9B36C", buttons: "on" });
    await good(s, SCREENS, "courses_card", { "card.layout": "glass", "card.hide.price": "" });
    await good(s, SCREENS, "courses_page", { "page.cta.en": "Join" });
    await good(s, SCREENS, "courses_lesson", { "lesson.player": "framed" });
    await good(s, SCREENS, "courses_my_courses", { "my_courses.headline.en": "Keep going" });
    await good(s, SCREENS, "courses_words", { "words.about.en": "About it" });
    expect((await screensOf(s))!.courses).toMatchObject({ look: "cinema", accent: "#D9B36C", buttons: "flat", card: { layout: "glass", hide: ["price"] }, page: { cta: { en: "Join" } }, lesson: { player: "framed" }, my_courses: { headline: { en: "Keep going" } }, words: { about: { en: "About it" } } });
    await good(s, SCREENS, "looks", { catalog: "sheet", cart: "on" });
    await good(s, SCREENS, "course_card", { style: "cover", radius: "20" });
    await good(s, SCREENS, "course_page", { cover: "full", bar: "glass" });
    await good(s, SCREENS, "more", { cards: "on", search: "on" }, { rows: { words: [{ en: "Physics" }, { en: "" }] } });
    expect(await screensOf(s)).toMatchObject({ looks: { catalog: "sheet", cart: "premium" }, course_card: { style: "cover", radius: 20 }, course_page: { cover: "full", bar: "glass" }, search: { suggestions: [{ en: "Physics" }] } });
    expect((await s.save("studio-alerts", { "title.en": "New videos" }, { item: "new_lessons" })).status).toBe(200);
    await good(s, "studio-alerts/items/announcements", "hide");
    expect((await s.call("POST", `${s.at}/studio-alerts/items/new_lessons/move`, { body: { step: "down" } })).status).toBe(204);
    expect((await screensOf(s))!.settings!.alerts.map((a) => [a.key, a.hidden])).toEqual([["announcements", true], ["new_lessons", false], ["daily_reminder", false]]);

    await good(s, SCREENS, "launch");
    await good(s, SCREENS, "sign_in");
    await good(s, SCREENS, "menu");
    const before = JSON.stringify(await screensOf(s));
    const wrong: string[] = [];
    for (const b of buttonsOf(await s.get(SCREENS)).filter((x) => x.fields.length)) {
      await good(s, SCREENS, b.id);
      const after = JSON.stringify(await screensOf(s));
      if (after !== before) wrong.push(`${b.id}: ${before} => ${after}`);
    }
    expect(wrong).toEqual([]);
  });
});

describe("whole designs", () => {
  it("puts Yallapp's and the account's own on the project or a page, and undoes them", async () => {
    const s = await studioWith({ appType: "store" });
    const list = await s.get("studio-designs");
    expect(list.items.length).toBeGreaterThan(5);
    const before = await s.draft();
    const id = list.items.find((x: { id: string }) => x.id.startsWith("y:demo"))?.id ?? list.items[0].id;
    await good(s, `studio-designs/items/${id}`, "replace", { keep: "" });
    expect(JSON.stringify(await s.draft())).not.toBe(JSON.stringify(before));
    await good(s, "studio-designs", "undo");
    expect((await s.draft()).pages.map((p) => p.slug)).toEqual(before.pages.map((p) => p.slug));
    expect((await s.now()).primaryColor).toBe("#8A1538");
    const other = list.items.find((x: { id: string }) => x.id.startsWith("y:yallapp"))!.id;
    await good(s, `studio-designs/items/${other}`, "replace");
    const slug = (await s.draft()).pages.find((p) => p.studio)!.slug;
    await good(s, `studio-designs/items/${id}`, "one_page", { slug, page: "0" });
    await good(s, "studio-designs", "save_mine", { name: "Spring" });
    const own = (await world.store.listStudioDesigns(s.client.id))[0]!;
    expect(own).toMatchObject({ name: "Spring", source: "saved" });
    await good(s, `studio-designs/items/o:${own.id}`, "replace");
    expect((await s.call("DELETE", `${s.at}/studio-designs/items/o:${own.id}`)).status).toBe(204);
    expect(await world.store.listStudioDesigns(s.client.id)).toEqual([]);
    const file = await openedFile(s, "studio-designs/files/project");
    expect(JSON.parse(file.text)).toMatchObject({ kind: "project", look: { primary_color: expect.any(String) } });
    expect((await s.get("studio-owned")).items).toEqual([]);

    // The same file brought into another project.
    await good(s, "studio-import/items/page", "read", { file: await uploadedFile(s, "spring.yallapp", file.text) });
    const count = (await s.draft()).pages.length;
    await good(s, "studio-import/items/page", "bring", { place: "new_pages", pages: '["0"]' });
    expect((await s.draft()).pages).toHaveLength(count + 1);
    await good(s, "studio-import/items/page", "read", { file: await uploadedFile(s, "spring.yallapp", file.text) });
    await good(s, "studio-import/items/page", "bring", { place: "keep_mine" });
    expect(await world.store.listStudioDesigns(s.client.id)).toMatchObject([{ source: "imported" }]);
    const broken = await s.press("studio-import/items/page", "read", { file: await uploadedFile(s, "x.yallapp", "{}") });
    expect(broken.status).toBe(400);
  });

  it("reads an SVG", async () => {
    const s = await studioWith({ appType: "store" });
    const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="360" height="640" viewBox="0 0 360 640"><rect width="360" height="640" fill="#FFF8F0"/><text x="20" y="60" font-size="24" fill="#112233">Roses</text><path d="M20 100 L60 180 L100 100 Z" fill="#C2185B"/></svg>';
    await good(s, "studio-import/items/page", "read", { file: await uploadedFile(s, "home.svg", svg) });
    await good(s, "studio-import/items/page", "bring", { place: "new_pages" });
    expect(JSON.stringify((await s.draft()).pages.at(-1)!.studio)).toContain("Roses");
    // Its drawing is kept as a picture.
    expect(JSON.stringify((await s.draft()).pages.at(-1)!.studio)).toMatch(/"image_url":"[^"]+\/api\/v1\/assets\//);
  });
});

describe("the project", () => {
  it("shows what is left, and opens everything in the three languages", async () => {
    for (const lang of LANGS) {
      for (const appType of ["store", "lms", "delivery"] as const) {
        const s = await studioWith({ appType }, lang);
        for (const path of ["studio-project/items/page", SCREENS, "studio-menu", "studio-menu/form", "studio-menu/items/settings", "studio-designs", "studio-import/items/page", "studio-owned"]) expectWords(await s.get(path), `${lang} ${appType} ${path}`);
        for (const d of (await s.get("studio-designs")).items.slice(0, 2)) expectWords(await s.get(`studio-designs/items/${d.id}`), `${lang} ${d.id}`);
        if (appType === "lms") for (const path of ["studio-alerts", "studio-alerts/items/new_lessons"]) expectWords(await s.get(path), `${lang} ${path}`);
      }
    }
  }, 120_000);

  it("asks a shop's owner to accept its notice, once", async () => {
    const s = await studioWith({ appType: "store", design: "clothes_signature_a" });
    await good(s, "studio-project/items/page", "accept_liability");
    expect((await s.now()).liabilityAccepted).toBeTruthy();
    expect(buttonsOf(await s.get("studio-project/items/page")).map((b) => b.id)).not.toContain("accept_liability");
  });

  it("edits an app built from its own design: its fields, and the order of its sections", async () => {
    const s = await studioWith({ appType: "lms" });
    await world.store.createCustomApp({ ...BEDO_PRO_SEED }).catch(() => undefined);
    await world.store.createCustomAppAssignment({ id: "as-1", customAppId: BEDO_PRO_SEED.id, clientId: s.client.id, appId: s.app.id, createdAt: NOW, createdBy: "team@yallapp.test" });
    const menu = (await s.call("GET", s.at, { query: { v: "2" } })).body.items.map((x: { id: string }) => x.id);
    expect(menu).toContain("studio-custom");
    expect(menu).not.toContain("studio-pages");
    const form = await s.get("studio-custom/form");
    expectWords(form, "the custom app");
    const same = await s.save("studio-custom", {});
    expect(same.status, JSON.stringify(same.body)).toBe(200);
    expect(await world.store.getCustomAppLook(s.app.id)).toBeNull();
    const colour = form.fields.find((f: { type: string }) => f.type === "colour").name as string;
    expect((await s.save("studio-custom", { [colour]: "#123456" })).status).toBe(200);
    expect((await world.store.getCustomAppLook(s.app.id))!.values).toEqual({ [colour]: "#123456" });
    const parent = form.head.flatMap((x: { facts: { to?: { parent: string } }[] }) => x.facts).find((f: { to?: unknown }) => f.to).to.parent as string;
    const rows = (await s.get("studio-custom-order", { parent })).items as { id: string }[];
    expect((await s.call("POST", `${s.at}/studio-custom-order/items/${rows[1]!.id}/move`, { body: { step: "up", parent } })).status).toBe(204);
    await good(s, `studio-custom-order/items/${rows[0]!.id}`, "hide", {}, { parent });
    expect(((await world.store.getCustomAppLook(s.app.id))!.values[parent] as { id: string; visible: boolean }[]).slice(0, 2)).toEqual([{ id: rows[1]!.id, visible: true }, { id: rows[0]!.id, visible: false }]);
  });

  it("has nothing of a custom app's editor for another app", async () => {
    const s = await studioWith({ appType: "lms" });
    expect((await s.call("GET", s.at, { query: { v: "2" } })).body.items.some((x: { id: string }) => x.id === "studio-custom")).toBe(false);
  });
});
