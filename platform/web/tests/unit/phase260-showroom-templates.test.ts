import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { newApp } from "@/lib/app/setup";
import { ENGINES } from "@/lib/app/kinds";
import type { App } from "@/lib/data/types";
import { appUrl } from "@/lib/env";
import { BUILT_IN_APP_DEFAULTS, defaultLayout } from "@/lib/pages/defaults";
import { itemSourcesFor } from "@/lib/pages/sources";
import type { StudioNode } from "@/lib/pages/types";
import { parseLayoutContent } from "@/lib/pages/validate";
import { MemoryStore } from "@/lib/data/memory";
import { showroomPageItems } from "@/lib/showroom/page-items";
import { makeShowroomSamples, SHOWROOM_SAMPLE_CARS } from "@/lib/showroom/samples";
import { showroomSettingsOf } from "@/lib/showroom/settings";
import { ar as appAr, en as appEn, tr as appTr } from "@/lib/studio/app-words";
import { parseStudioScreens } from "@/lib/studio/screens";
import { TEMPLATES, templatesFor, type SectionContext, type SectionWord } from "@/lib/studio/sections";
import { DIWAN_PROJECT, LAYAN_PROJECT, MIZAN_PROJECT, SHOWROOM_MARKS, SHOWROOM_PHOTOS, SHOWROOM_TEMPLATE_IDS } from "@/lib/studio/showroom-templates";
import { startLayout } from "@/lib/studio/start";
import { SHOWROOM_WORDS } from "@/lib/studio/words/showroom";

/**
 * 260 B The car showroom's three templates (lib/studio/showroom-templates.ts):
 * Diwan, Mizan and Layan as the board approved them, each the whole project,
 * their lists the showroom's own cars, their words in English, Arabic and
 * Turkish, their photos CC0 and credited, their icons the app's; and the
 * sample cars a project from them starts with.
 */

const NOW = new Date("2026-12-11T10:00:00Z");
const web = path.resolve(__dirname, "../..");
const photos = path.join(web, "public/showroom-photos");

const app: App = { ...newApp("client", null, NOW, "car_showroom", null), section: "studio", backend: "hosted", appName: "Diwan Motors", connector: { kind: "showroom" } };

function ctxIn(lang: "en" | "ar" | "tr"): SectionContext {
  const words = { en: appEn, ar: appAr, tr: appTr }[lang];
  return {
    brand: app.primaryColor,
    source: itemSourcesFor(app)[0] ?? null,
    app: "Diwan Motors",
    lang,
    w: (word: SectionWord) => String(words[word]).replaceAll("{app}", "Diwan Motors"),
    picture: (f) => `${appUrl()}/design-pictures/${f}`,
  };
}

/** Every node of a tree (an items element's card too). */
function nodes(node: StudioNode, out: StudioNode[] = []): StudioNode[] {
  out.push(node);
  for (const c of node.children ?? []) nodes(c, out);
  if (node.card) nodes(node.card, out);
  return out;
}

/** The Material Symbols the app ships (mobile/lib/core/theme/symbol_names.dart). */
const SHIPPED = new Set([...readFileSync(path.resolve(web, "../../mobile/lib/core/theme/symbol_names.dart"), "utf8").matchAll(/^\s*'([a-z0-9_]+)':/gm)].map((m) => m[1]!));

describe("260 B the car showroom's templates", () => {
  it("are offered first to a car showroom, recommended, each for the whole project", () => {
    const offered = templatesFor({ type: "car_showroom", vertical: null }).map((t) => t.id);
    expect(offered.slice(0, 3)).toEqual([...SHOWROOM_TEMPLATE_IDS]);
    for (const id of SHOWROOM_TEMPLATE_IDS) {
      const t = TEMPLATES.find((x) => x.id === id)!;
      expect(t.recommended, id).toBe(true);
      expect(t.project, id).toBeTruthy();
      // Offered to no other kind.
      expect(templatesFor({ type: "store", vertical: null }).map((x) => x.id)).not.toContain(id);
    }
  });

  it("start a project the platform accepts, in each language, lists from the showroom's cars, no gradient", () => {
    for (const lang of ["en", "ar", "tr"] as const) {
      for (const id of SHOWROOM_TEMPLATE_IDS) {
        const template = TEMPLATES.find((t) => t.id === id)!;
        const project = startLayout(app, template, defaultLayout(app, BUILT_IN_APP_DEFAULTS, NOW), NOW, ctxIn(lang), null);
        const checked = parseLayoutContent(project, { app, now: NOW });
        expect(checked.ok ? [] : checked.errors, `${id} ${lang}`).toEqual([]);
        const home = project.pages[0]!.studio!;
        const all = nodes(home.body);
        // The home's lists are the showroom's cars; it opens the cars, the cars for rent and selling your car.
        const lists = all.filter((n) => n.type === "items");
        expect(lists.length, id).toBeGreaterThanOrEqual(2);
        expect(lists.every((n) => n.source === "showroom_cars"), id).toBe(true);
        const screens = new Set(all.map((n) => n.action?.screen).filter(Boolean));
        expect([...screens].sort(), id).toEqual(["showroom_cars", "showroom_rent", "showroom_sell"]);
        for (const s of screens) expect(ENGINES.car_showroom.pages.screens as readonly string[]).toContain(s);
        expect(JSON.stringify(project.pages), id).not.toMatch(/"gradient"/);
        // Its words translated into Studio's other two languages (the makes and index numbers are the same in each).
        const words = new Set(Object.keys(SHOWROOM_WORDS.en).map((k) => ctxIn(lang).w(k as SectionWord)));
        const texts = all.filter((n) => (n.type === "text" || n.type === "button") && n.text && words.has(n.text));
        expect(texts.length, id).toBeGreaterThan(8);
        for (const n of texts) expect(Object.keys(n.translations ?? {}).sort(), `${id} ${lang} ${n.text}`).toEqual(["ar", "en", "tr"].filter((l) => l !== lang));
        // Only icons the app ships.
        for (const n of all.filter((x) => x.type === "icon" || x.icon)) expect(SHIPPED.has(n.icon!), `${id} ${n.icon}`).toBe(true);
        for (const tab of project.tabs) expect(SHIPPED.has(tab.icon), `${id} tab ${tab.icon}`).toBe(true);
        // Home, Cars, Saved, Bookings, Account.
        expect(project.tabs.map((t) => t.id), id).toEqual(["home", "cars", "saved", "bookings", "account"]);
      }
    }
  });

  it("each in its own look: Diwan ink and claret, Mizan graphite opening at night, Layan sand with a floating bar", () => {
    expect(DIWAN_PROJECT.appearance).toMatchObject({ corners: "sharp", font_family: "IBM Plex Sans", arabic_font: "IBM Plex Sans Arabic", secondary_color: "#7B1E2C" });
    expect(DIWAN_PROJECT.tab_bar).toMatchObject({ design: "ledger", indicator: "#7B1E2C" });
    expect(MIZAN_PROJECT.appearance).toMatchObject({ theme_mode: "dark", dark_background: "#0C0D0F", font_family: "IBM Plex Sans Condensed" });
    expect(MIZAN_PROJECT.tab_bar).toMatchObject({ design: "line", active: "#E1251B" });
    expect(LAYAN_PROJECT.appearance).toMatchObject({ corners: "round", font_family: "Alexandria", arabic_font: "Alexandria", light_background: "#F1ECE5" });
    expect(LAYAN_PROJECT.tab_bar).toMatchObject({ design: "float", margin: 14 });
  });

  it("have their sign-in and launch screens, the mark only until the app has its icon", () => {
    for (const project of [DIWAN_PROJECT, MIZAN_PROJECT, LAYAN_PROJECT]) {
      const screens = project.screens(appUrl());
      const parsed = parseStudioScreens(JSON.parse(JSON.stringify(screens)));
      expect(parsed.problems).toEqual([]);
      expect(screens.launch).toMatchObject({ logo: "icon" });
      expect(screens.launch!.logo_url).toMatch(/\/showroom-photos\/mark-(diwan|mizan|layan)\.png$/);
      expect(screens.sign_in!.image_url).toMatch(/\/showroom-photos\/[a-z0-9-]+\.jpg$/);
      for (const l of ["en", "ar", "tr"] as const) expect(screens.sign_in!.title[l], l).toBeTruthy();
    }
  });

  it("have every word in English, Arabic and Turkish, the Arabic in Arabic letters", () => {
    for (const [key, en] of Object.entries(SHOWROOM_WORDS.en)) {
      expect(en.length, key).toBeGreaterThan(0);
      expect(SHOWROOM_WORDS.ar[key as keyof typeof SHOWROOM_WORDS.ar], key).toMatch(/[؀-ۿ]/);
      expect(SHOWROOM_WORDS.tr[key as keyof typeof SHOWROOM_WORDS.tr].length, key).toBeGreaterThan(0);
    }
  });
});

describe("260 B the showroom's photos and marks", () => {
  it("are the files in public/showroom-photos, each a JPEG and small", () => {
    const files = readdirSync(photos).filter((f) => f.endsWith(".jpg")).map((f) => f.slice(0, -4)).sort();
    expect(files).toEqual([...SHOWROOM_PHOTOS].sort());
    let total = 0;
    for (const name of SHOWROOM_PHOTOS) {
      const data = readFileSync(path.join(photos, `${name}.jpg`));
      expect(data.subarray(0, 3).toString("hex"), name).toBe("ffd8ff");
      expect(data.length, name).toBeLessThan(110_000);
      total += data.length;
    }
    expect(total).toBeLessThan(800_000);
    for (const mark of Object.values(SHOWROOM_MARKS)) {
      const data = readFileSync(path.join(web, "public", mark));
      expect(data.subarray(1, 4).toString(), mark).toBe("PNG");
    }
  });

  it("are each dedicated to the public domain, with their author and page in the credits", () => {
    const credits = JSON.parse(readFileSync(path.join(photos, "CREDITS.json"), "utf8")) as { file: string; author: string; license: string; page: string }[];
    const notes = readFileSync(path.join(photos, "CREDITS.md"), "utf8");
    for (const name of SHOWROOM_PHOTOS) {
      const c = credits.find((x) => x.file === `${name}.jpg`);
      expect(c, name).toBeDefined();
      expect(c!.author.length, name).toBeGreaterThan(0);
      expect(c!.license, name).toBe("CC0 1.0");
      expect(c!.page, name).toMatch(/^https:\/\/commons\.wikimedia\.org\/wiki\/File:/);
      expect(notes, name).toContain(`**${name}.jpg**`);
    }
    for (const mark of ["mark-diwan.png", "mark-mizan.png", "mark-layan.png"]) expect(notes).toContain(`**${mark}**`);
  });
});

describe("260 B the sample cars", () => {
  it("are new, used and for rent, in the app's language and the showroom's currency, the featured one first on the home", async () => {
    const store = new MemoryStore();
    const owner: App = { ...app, id: "app-sr" };
    await store.createApp(owner);
    let n = 0;
    const made = await makeShowroomSamples({ store, app: owner, now: NOW, lang: "ar", sample: true, photo: async () => `asset-${++n}` });
    expect(made).toBe(SHOWROOM_SAMPLE_CARS.length);
    const cars = await store.listShowroomVehicles(owner.id);
    expect(new Set(cars.map((c) => (c.listing === "rent" ? "rent" : c.condition)))).toEqual(new Set(["new", "used", "rent"]));
    expect(cars.every((c) => c.sample && c.photos.length > 0 && /[؀-ۿ]/.test(c.description ?? ""))).toBe(true);
    expect(cars.filter((c) => c.listing === "rent").every((c) => (c.dailyCents ?? 0) > 0 && c.priceCents === null)).toBe(true);
    expect(cars.filter((c) => c.listing === "sale").every((c) => (c.priceCents ?? 0) > 0)).toBe(true);
    // The settings' rental examples: a 20% deposit now, a refundable security deposit paid with the booking, back within 7 days.
    const settings = showroomSettingsOf(await store.getShowroomSettings(owner.id));
    expect(settings.rentals).toMatchObject({ paymentMode: "deposit", depositPercent: 20, securityMode: "online", securityReturnDays: 7 });
    expect(settings.samplesAdded).toBe(true);
    // Not again: the showroom has cars.
    expect(await makeShowroomSamples({ store, app: owner, now: NOW, lang: "en", sample: true, photo: async () => "x" })).toBe(0);
    // On the home: the featured car first, its specs on its card's line, the price by the day for a car for rent.
    const featured = await showroomPageItems(owner.id, { limit: 1, featured: true, sort: "newest", ids: [], category_id: null }, { store, lang: "en", now: NOW, assetUrl: (id) => `https://x.test/${id}` });
    expect(featured).toHaveLength(1);
    expect(featured[0]).toMatchObject({ title: expect.stringContaining("Porsche"), tag: "Porsche", badge: "Used", line: "3.6L flat-six · 250 hp · Manual" });
    const all = await showroomPageItems(owner.id, { limit: 30, featured: false, sort: "price_asc", ids: [], category_id: null }, { store, lang: "tr", now: NOW, assetUrl: (id) => `https://x.test/${id}` });
    expect(all).toHaveLength(SHOWROOM_SAMPLE_CARS.length);
    expect(all.filter((i) => i.badge === "Kiralık").every((i) => i.price_label?.endsWith(" / gün"))).toBe(true);
  });
});
