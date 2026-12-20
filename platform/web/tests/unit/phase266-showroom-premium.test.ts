import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { ar as dashAr, en as dashEn, tr as dashTr } from "@/i18n/dashboard/studio";
import { newApp } from "@/lib/app/setup";
import { ENGINES } from "@/lib/app/kinds";
import type { App } from "@/lib/data/types";
import { appUrl } from "@/lib/env";
import { MemoryStore } from "@/lib/data/memory";
import { BUILT_IN_APP_DEFAULTS, defaultLayout } from "@/lib/pages/defaults";
import { itemSourcesFor } from "@/lib/pages/sources";
import type { StudioNode } from "@/lib/pages/types";
import { parseLayoutContent } from "@/lib/pages/validate";
import { showroomPageItems } from "@/lib/showroom/page-items";
import { makeShowroomSamples } from "@/lib/showroom/samples";
import { ar as appAr, en as appEn, tr as appTr } from "@/lib/studio/app-words";
import { parseStudioScreens } from "@/lib/studio/screens";
import { TEMPLATES, templatesFor, type SectionContext, type SectionWord } from "@/lib/studio/sections";
import { MAJD_PROJECT, RAYA_PROJECT, SHOWROOM_PREMIUM_IDS, SHOWROOM_PREMIUM_MARKS } from "@/lib/studio/showroom-premium";
import { SHOWROOM_PHOTOS, SHOWROOM_TEMPLATE_IDS } from "@/lib/studio/showroom-templates";
import { startLayout } from "@/lib/studio/start";
import { SHOWROOM_PREMIUM_WORDS } from "@/lib/studio/words/showroom-premium";
import { SHOWROOM_WORDS } from "@/lib/studio/words/showroom";

/**
 * 266 The car showroom, premium (lib/studio/showroom-premium.ts): Majd the
 * night gallery and Raya the bold day, offered after Diwan, Mizan and Layan
 * (unchanged) and marked new, each the whole project, each opening on its
 * own car, with the premium entrance and the covers' and tickers' motion,
 * only the platform's CC0 photos and the app's icons, no gradient.
 */

const NOW = new Date("2026-12-14T10:00:00Z");
const web = path.resolve(__dirname, "../..");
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

function nodes(node: StudioNode, out: StudioNode[] = []): StudioNode[] {
  out.push(node);
  for (const c of node.children ?? []) nodes(c, out);
  if (node.card) nodes(node.card, out);
  return out;
}

const SHIPPED = new Set([...readFileSync(path.resolve(web, "../../mobile/lib/core/theme/symbol_names.dart"), "utf8").matchAll(/^\s*'([a-z0-9_]+)':/gm)].map((m) => m[1]!));

function homeOf(id: string, lang: "en" | "ar" | "tr" = "en") {
  const template = TEMPLATES.find((t) => t.id === id)!;
  const project = startLayout(app, template, defaultLayout(app, BUILT_IN_APP_DEFAULTS, NOW), NOW, ctxIn(lang), null);
  return { project, home: project.pages[0]!.studio!, all: nodes(project.pages[0]!.studio!.body) };
}

describe("266 the car showroom's premium templates", () => {
  it("come after Diwan, Mizan and Layan (first, unchanged), recommended, new, for the car showroom only", () => {
    const offered = templatesFor({ type: "car_showroom", vertical: null }).map((t) => t.id);
    expect(offered.slice(0, 5)).toEqual([...SHOWROOM_TEMPLATE_IDS, ...SHOWROOM_PREMIUM_IDS]);
    for (const id of SHOWROOM_PREMIUM_IDS) {
      const t = TEMPLATES.find((x) => x.id === id)!;
      expect(t).toMatchObject({ recommended: true, isNew: true });
      expect(t.project, id).toBeTruthy();
      expect(templatesFor({ type: "store", vertical: null }).map((x) => x.id)).not.toContain(id);
      // Their names and lines in the dashboard's three languages.
      for (const dict of [dashEn, dashAr, dashTr] as Record<string, unknown>[]) {
        expect(typeof dict[`tpl_${id}`], id).toBe("string");
        expect(typeof dict[`tplText_${id}`], id).toBe("string");
      }
    }
  });

  it("start a project the platform accepts, in each language: the showroom's cars, its screens, translated words, shipped icons, no gradient", () => {
    for (const lang of ["en", "ar", "tr"] as const) {
      for (const id of SHOWROOM_PREMIUM_IDS) {
        const { project, all } = homeOf(id, lang);
        const checked = parseLayoutContent(project, { app, now: NOW });
        expect(checked.ok ? [] : checked.errors, `${id} ${lang}`).toEqual([]);
        const lists = all.filter((n) => n.type === "items");
        expect(lists.length, id).toBeGreaterThanOrEqual(2);
        expect(lists.every((n) => n.source === "showroom_cars"), id).toBe(true);
        const screens = new Set(all.map((n) => n.action?.screen).filter(Boolean));
        expect([...screens].sort(), id).toEqual(["showroom_cars", "showroom_rent", "showroom_sell"]);
        for (const s of screens) expect(ENGINES.car_showroom.pages.screens as readonly string[]).toContain(s);
        expect(JSON.stringify(project.pages), id).not.toMatch(/"gradient"|"glow"/);
        const words = new Set([...Object.keys(SHOWROOM_WORDS.en), ...Object.keys(SHOWROOM_PREMIUM_WORDS.en)].map((k) => ctxIn(lang).w(k as SectionWord)));
        const texts = all.filter((n) => (n.type === "text" || n.type === "button" || n.type === "marquee") && n.text && words.has(n.text));
        expect(texts.length, id).toBeGreaterThan(10);
        for (const n of texts) expect(Object.keys(n.translations ?? {}).sort(), `${id} ${lang} ${n.text}`).toEqual(["ar", "en", "tr"].filter((l) => l !== lang));
        for (const n of all.filter((x) => x.type === "icon" || x.icon)) expect(SHIPPED.has(n.icon!), `${id} ${n.icon}`).toBe(true);
        for (const tab of project.tabs) expect(SHIPPED.has(tab.icon), `${id} tab ${tab.icon}`).toBe(true);
        expect(project.tabs.map((t) => t.id), id).toEqual(["home", "cars", "saved", "bookings", "account"]);
      }
    }
  });

  it("each opens on its own car and photos, none the Porsche 964 every other screen shows, only the platform's CC0 photos", () => {
    const photosOf = (all: StudioNode[]) => all.map((n) => n.image_url).filter((u): u is string => !!u);
    const majd = homeOf("showroom_majd").all;
    const raya = homeOf("showroom_raya").all;
    // Majd's cover the 911 in the rain, under the status bar; Raya's first cover the M4.
    expect(majd[1]).toMatchObject({ type: "photo_hero", ken_burns: true });
    expect(majd[1]!.image_url).toMatch(/\/showroom-photos\/porsche-rain\.jpg$/);
    const slider = raya.find((n) => n.type === "slider")!;
    expect(slider).toMatchObject({ autoplay: true, ken_burns: true });
    expect(slider.children![0]!.image_url).toMatch(/\/showroom-photos\/bmw-m4\.jpg$/);
    for (const all of [majd, raya]) {
      const photos = photosOf(all);
      expect(photos.length).toBeGreaterThanOrEqual(2);
      expect(new Set(photos).size, "no photo twice").toBe(photos.length);
      for (const url of photos) expect(SHOWROOM_PHOTOS as readonly string[]).toContain(url.match(/\/showroom-photos\/([a-z0-9-]+)\.jpg$/)![1]);
      expect(photos.some((u) => u.includes("porsche-964"))).toBe(false);
    }
    expect(photosOf(majd).filter((u) => photosOf(raya).includes(u))).toEqual([]);
    // Majd's collection the dearest first; both the cars by the day cheapest first (the rentals).
    expect(majd.filter((n) => n.type === "items").map((n) => n.query!.sort)).toEqual(["price_desc", "newest", "price_asc"]);
    expect(raya.filter((n) => n.type === "items").map((n) => n.query!.sort)).toEqual(["newest", "price_asc"]);
  });

  it("move with care: the sections rise into view, the covers grow, a ticker runs, the buttons shrink when pressed", () => {
    for (const id of SHOWROOM_PREMIUM_IDS) {
      const { all } = homeOf(id);
      const enter = all.filter((n) => n.motion?.enter === "slide_up");
      expect(enter.length, id).toBeGreaterThanOrEqual(8);
      expect(enter.every((n) => (n.motion!.duration_ms ?? 0) <= 700), id).toBe(true);
      expect(all.some((n) => n.ken_burns), id).toBe(true);
      expect(all.filter((n) => n.type === "marquee"), id).toHaveLength(1);
      expect(all.some((n) => n.motion?.press === "shrink"), id).toBe(true);
    }
  });

  it("in their own looks: Majd opening at night in champagne, Raya by day in signal orange", () => {
    expect(MAJD_PROJECT.appearance).toMatchObject({ theme_mode: "dark", dark_background: "#0B0A09", font_family: "Manrope" });
    expect(MAJD_PROJECT.tab_bar).toMatchObject({ design: "float", dark_active: "#C8A96A" });
    expect(RAYA_PROJECT.appearance).toMatchObject({ corners: "round", font_family: "Archivo", arabic_font: "Readex Pro" });
    expect(RAYA_PROJECT.appearance.theme_mode).toBeUndefined();
    expect(RAYA_PROJECT.tab_bar).toMatchObject({ design: "island", active: "#FF5A1F" });
  });

  it("have their sign-in and launch screens, their marks drawn and credited", () => {
    const notes = readFileSync(path.join(web, "public/showroom-photos/CREDITS.md"), "utf8");
    for (const [id, project] of [["showroom_majd", MAJD_PROJECT], ["showroom_raya", RAYA_PROJECT]] as const) {
      const screens = project.screens(appUrl());
      expect(parseStudioScreens(JSON.parse(JSON.stringify(screens))).problems).toEqual([]);
      expect(screens.launch!.logo_url).toBe(`${appUrl()}${SHOWROOM_PREMIUM_MARKS[id]}`);
      expect(screens.sign_in!.image_url).toMatch(/\/showroom-photos\/(gullwing|bmw-m4)\.jpg$/);
      const mark = readFileSync(path.join(web, "public", SHOWROOM_PREMIUM_MARKS[id]));
      expect(mark.subarray(1, 4).toString(), id).toBe("PNG");
      expect(mark.length, id).toBeLessThan(40_000);
      expect(notes).toContain(`**${SHOWROOM_PREMIUM_MARKS[id].split("/").pop()}**`);
    }
  });

  it("have every word in English, Arabic and Turkish, the Arabic in Arabic letters", () => {
    for (const [key, en] of Object.entries(SHOWROOM_PREMIUM_WORDS.en)) {
      expect(en.length, key).toBeGreaterThan(0);
      const ar = SHOWROOM_PREMIUM_WORDS.ar[key as keyof typeof SHOWROOM_PREMIUM_WORDS.ar];
      if (en !== "{app}") expect(ar, key).toMatch(/[؀-ۿ]/);
      expect(SHOWROOM_PREMIUM_WORDS.tr[key as keyof typeof SHOWROOM_PREMIUM_WORDS.tr].length, key).toBeGreaterThan(0);
      expect(`${en} ${ar}`, key).not.toMatch(/\bAI\b|ذكاء اصطناعي/);
    }
  });

  it("show the sample cars as the hosted API fills their lists: the Gullwing first in Majd's collection, the rentals by the day", async () => {
    const store = new MemoryStore();
    const owner: App = { ...app, id: "app-266" };
    await store.createApp(owner);
    await makeShowroomSamples({ store, app: owner, now: NOW, lang: "en", sample: true, photo: async (name) => name });
    const fill = (node: StudioNode) => showroomPageItems(owner.id, node.query!, { store, lang: "en", now: NOW, assetUrl: (a) => `https://x.test/${a}.jpg` });
    const majd = homeOf("showroom_majd").all.filter((n) => n.type === "items");
    const collection = await fill(majd[0]!);
    expect(collection[0]).toMatchObject({ title: expect.stringContaining("Gullwing"), image_url: "https://x.test/gullwing.jpg" });
    const rent = await fill(majd[2]!);
    expect(rent).toHaveLength(2);
    expect(rent.every((i) => i.badge === "For rent" && i.price_label?.endsWith(" / day"))).toBe(true);
    const raya = homeOf("showroom_raya").all.filter((n) => n.type === "items");
    expect((await fill(raya[1]!)).every((i) => i.badge === "For rent")).toBe(true);
  });
});
