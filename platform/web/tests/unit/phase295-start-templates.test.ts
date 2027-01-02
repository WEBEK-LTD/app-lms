import { existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";
import type { RealtyStore } from "@/lib/realty/store";
import { MemoryRealtyStore } from "@/lib/realty/store/memory";
import { getDashT, type DashKey } from "@/i18n/dashboard";
import { KINDS } from "@/lib/app/kinds";
import { MemoryStore } from "@/lib/data/memory";
import { DEMO_TYPES, demoKind, STUDIO_DEMO_TYPES } from "@/lib/demo/constants";
import { DEMO_BRANDS } from "@/lib/demo/content";
import { demoFacts, lookColour, slugOf, startLooks, studioDemoTemplate } from "@/lib/demo/picker";
import { makeFromDemo, startedFromDemo, startedFromName } from "@/lib/demo/start";
import {
  isDemoItself,
  offeredOnStart,
  SHELF_GROUPS,
  startTemplateOf,
  startTemplates,
  templateColour,
  templateInfo,
  templateNightShot,
  templateItems,
  templatePages,
  templatePath,
  templateScreens,
  templateShelves,
  templateShot,
} from "@/lib/demo/start-templates";
import { screenSrc } from "@/lib/marketing";
import { listBoutiques } from "@/lib/catalog/boutiques";
import { countList, sampleTotal } from "@/lib/samples/lists";
import { TEMPLATES } from "@/lib/studio/sections";
import { allNodes } from "@/lib/studio/tree";
import { STORE_LOOK_IDS } from "@/lib/studio/store-looks";
import { STORE_LOOKS_OPEN } from "@/lib/studio/store-looks-open";

/** 311 The seven store looks, once they are open. */
const LOOKS: readonly string[] = STORE_LOOKS_OPEN ? STORE_LOOK_IDS : [];

const state = vi.hoisted(() => ({}) as { realty: RealtyStore });
vi.mock("@/lib/realty/store/get", () => ({ getRealtyStore: async () => state.realty }));
beforeEach(() => {
  state.realty = new MemoryRealtyStore();
});

/**
 * 295 Yallapp Studio's templates on /start: every template for a whole app
 * is on the page, once, with its own picture and words, and an app can be
 * made from each. A template added to the registry without its picture, its
 * words or a demo to stand with fails here, so none goes missing again.
 */

const BLOBS = mkdtempSync(join(tmpdir(), "start-templates-"));
process.env.YALLAPP_BLOBS_DIR = BLOBS;
afterAll(() => rmSync(BLOBS, { recursive: true, force: true }));

const NOW = new Date("2026-12-24T16:00:00Z");
const ROOT = join(__dirname, "../..");
const shelves = templateShelves();
const every = shelves.flatMap((s) => s.templates);

describe("the templates the page shows", () => {
  it("are every template for a whole app that any account may take, each once", () => {
    // 331 One of a kind still being built waits with it.
    const building = new Set<string>(KINDS.filter((k) => k.building).map((k) => k.engine));
    const whole = TEMPLATES.filter((t) => t.project && !t.sites && !t.fits?.types?.some((type) => building.has(type))).map((t) => t.id);
    const shown = every.map((t) => t.id);
    expect(new Set(shown).size).toBe(shown.length);
    // All but the premium academy's first template: its demo's look A draws the same home, with the newer headers.
    expect([...shown, "academy_premium"].sort()).toEqual([...whole].sort());
    expect(shown).toContain("clothes_maarad");
    for (const id of ["diwan", "mizan", "layan", "majd", "raya"]) expect(shown).toContain(`showroom_${id}`);
    // A client's own template is theirs alone.
    expect(TEMPLATES.filter((t) => t.sites).map((t) => t.id)).toContain("bedo_pro");
    expect(TEMPLATES.filter((t) => t.sites).some(offeredOnStart)).toBe(false);
  });

  it("stand with every Studio demo, the demo itself first, and with none of the App editor's", () => {
    expect(shelves.map((s) => s.demo).sort()).toEqual([...STUDIO_DEMO_TYPES].sort());
    for (const { demo, templates } of shelves) {
      // 310.8 Nasma is the real estate company's one template.
      expect(templates.length, demo).toBeGreaterThan(demo === "realty" ? 0 : 1);
      expect(templates).toEqual(startTemplates(demo));
      expect(templates[0]!.id, demo).toBe(studioDemoTemplate(demo, startLooks(demo)[0]).id);
      // 312 The school's model is offered before the demo itself, its look A.
      expect(templates.map(isDemoItself), demo).toEqual(templates.map((_, i) => i === (demo === "school" ? 1 : 0)));
      // Its looks in the order /start has had (223 the main one first), then its other templates.
      expect(templates.flatMap((t) => t.look ?? []), demo).toEqual(startLooks(demo));
    }
    for (const id of DEMO_TYPES) expect(startTemplates(id), id).toEqual([]);
    expect(startTemplates("car_showroom").map((t) => t.id)).toEqual(["showroom_majd", "showroom_diwan", "showroom_mizan", "showroom_layan", "showroom_raya"]);
    expect(startTemplates("clothes").filter((t) => !t.look).map((t) => t.id)).toEqual(["clothes_maarad", ...LOOKS]);
  });

  it("are each in a group of what a business does, every group with templates, a type of two sections in both", () => {
    for (const s of shelves) expect(s.groups.length, s.demo).toBeGreaterThan(0);
    for (const g of SHELF_GROUPS) expect(shelves.filter((s) => s.groups.includes(g)).length, g).toBeGreaterThan(0);
    expect(shelves.find((s) => s.demo === "kids")!.groups).toEqual(["fashion", "kids"]);
    expect(shelves.find((s) => s.demo === "marketplace")!.groups).toEqual(["food", "shopping"]);
    expect(shelves.find((s) => s.demo === "flowers")!.groups).toEqual(["shopping"]);
    // By group, in the buttons' order.
    const order = shelves.map((s) => SHELF_GROUPS.indexOf(s.groups[0]!));
    expect(order).toEqual([...order].sort((a, b) => a - b));
  });

  it("each have their own picture, a look's by night too, and a name and a description in English, Arabic and Turkish", () => {
    const pictures = every.map(templateShot);
    expect(new Set(pictures).size).toBe(pictures.length);
    for (const t of every) {
      for (const src of [templateShot(t), templateNightShot(t), ...templateScreens(t).map(screenSrc)]) if (src) expect(existsSync(join(ROOT, "public", src)), src).toBe(true);
      expect(Boolean(templateNightShot(t)), t.id).toBe(t.look !== null);
      for (const lang of ["en", "ar", "tr"] as const) {
        for (const key of [`studio.tpl_${t.id}`, `studio.tplText_${t.id}`]) {
          const words = getDashT(lang)(key as DashKey);
          expect(words, `${lang} ${key}`).toBeTruthy();
          expect(words, `${lang} ${key}`).not.toBe(key);
        }
      }
    }
  });

  it("are counted in each language", () => {
    expect(getDashT("en")("start.templates", { count: every.length })).toBe(`${every.length} templates`);
    expect(getDashT("ar")("start.templates", { count: 5 })).toBe("5 تمبلتات");
    expect(getDashT("ar")("start.templates", { count: 67 })).toBe("67 تمبلت");
    expect(getDashT("tr")("start.templates", { count: 4 })).toBe("4 şablon");
  });
});

describe("choosing a template", () => {
  it("opens its demo's page with it chosen: a look by its letter, another by its name, the demo itself by nothing", () => {
    for (const t of every) {
      const query = Object.fromEntries(new URLSearchParams(templatePath(t).split("?")[1] ?? ""));
      expect(templatePath(t, { make: true, adding: true }), t.id).toMatch(new RegExp(`^/start/${slugOf(t.demo)}/make\\?new=1`));
      expect(startTemplateOf(t.demo, query), t.id).toEqual(t);
    }
    const [raya, maarad] = ["showroom_raya", "clothes_maarad"].map((id) => every.find((t) => t.id === id)!);
    expect(templatePath(raya!)).toBe("/start/car-showroom?template=showroom_raya");
    expect(templatePath(maarad!, { adding: true })).toBe("/start/clothes?new=1&template=clothes_maarad");
    expect(templatePath(every.find((t) => t.id === "clothes_signature_b")!)).toBe("/start/clothes?look=b");
    expect(templatePath(every.find((t) => t.id === "showroom_majd")!)).toBe("/start/car-showroom");
  });

  it("takes only what the demo offers, else the demo itself", () => {
    const own = startTemplates("clothes")[0]!;
    for (const asked of [{}, { look: "z" }, { template: "nothing" }, { template: "showroom_raya" }, { template: "bedo_pro" }, { template: ["clothes_maarad"] }, { look: null, template: null }]) expect(startTemplateOf("clothes", asked)).toEqual(own);
    expect(startTemplateOf("premium_academy", { template: "academy_premium" })!.id).toBe("premium_academy_signature_a");
    expect(startTemplateOf("lms", { look: "a" })).toBeNull();
  });

  it("starts in the template's own colour", () => {
    for (const t of every) {
      expect(templateColour(t), t.id).toMatch(/^#[0-9A-F]{6}$/i);
      if (t.look) expect(templateColour(t), t.id).toBe(lookColour(t.demo, t.look));
      else expect(templateColour(t), t.id).toBe(templateInfo(t).project!.primary);
    }
  });
});

describe("starting from a template", () => {
  const make = async (t: (typeof every)[number], store = new MemoryStore()) => {
    const { app } = await makeFromDemo(
      store,
      { clientId: "client-1", plan: null },
      { demo: t.demo, name: "Selin's", colour: "#B4235A", logoAssetId: null, iconAssetId: null, ...(t.look ? { look: t.look } : { template: t.id }) },
      NOW,
    );
    return { store, app: (await store.getAppById(app.id))! };
  };

  it.each(every.map((t) => [t.id, t] as const))("%s makes a Studio project of it, complete", { timeout: 60_000 }, async (_id, t) => {
    const { store, app } = await make(t);
    expect(app).toMatchObject({ section: "studio", backend: "hosted", design: t.id, appName: "Selin's", primaryColor: "#B4235A", appType: demoKind(t.demo).engine, vertical: demoKind(t.demo).vertical });
    expect(app.hostedSettings?.studioScreens).toBeTruthy();
    const draft = (await store.getAppLayout(app.id))!.draft;
    // The pages the page says come with it.
    expect(draft.pages.length).toBe(templatePages(t));
    // Nothing left in brackets for the owner to fill.
    for (const page of draft.pages) {
      if (!page.studio) continue;
      for (const node of allNodes(page.studio)) {
        for (const value of [node.text, node.title, ...Object.values(node.translations ?? {}).flatMap((x) => Object.values(x ?? {}))]) {
          if (typeof value === "string") expect(value, `${t.id} ${page.slug}`).not.toMatch(/^\[|\[(Your|Number)/);
        }
      }
    }
    // The entries the page counts.
    const items = templateItems(t);
    expect(await sampleTotal(store, app)).toBeGreaterThan(0);
    if (t.demo !== "school") expect((await countList(store, app, items.list)).samples).toBeGreaterThanOrEqual(items.count);
    expect(startedFromDemo(app)).toBe(t.demo);
  });

  it("says the template's own name when it isn't the demo's, the demo's app for its looks", async () => {
    const t = getDashT("en");
    for (const id of ["showroom_raya", "clothes_maarad"]) {
      const { app } = await make(every.find((x) => x.id === id)!);
      expect(app.hostedSettings!.firstSteps).toMatchObject({ template: id });
      expect(startedFromName(app, t)).toBe(t(`studio.tpl_${id}` as DashKey));
      expect(startedFromName(app, getDashT("ar"))).toBe(getDashT("ar")(`studio.tpl_${id}` as DashKey));
    }
    for (const id of ["showroom_majd", "clothes_signature_b", "clothes_signature_c"]) {
      const chosen = every.find((x) => x.id === id)!;
      const { app } = await make(chosen);
      expect(app.hostedSettings!.firstSteps!.template).toBeUndefined();
      expect(startedFromName(app, t)).toBe(DEMO_BRANDS[chosen.demo].appName);
    }
    expect(startedFromName({ hostedSettings: null }, t)).toBeNull();
  });

  it("gives Maarad its own shop, boutiques and all, not the clothes demo's", async () => {
    const { store, app } = await make(every.find((t) => t.id === "clothes_maarad")!);
    expect((await listBoutiques(store, app.id)).length).toBeGreaterThan(3);
    const lujain = await make(startTemplates("clothes")[0]!);
    expect((await listBoutiques(lujain.store, lujain.app.id)).length).toBe(0);
  });

  it("counts the demo's own pages as its facts do", () => {
    for (const s of shelves) expect(templatePages(s.templates[0]!), s.demo).toBe(demoFacts(s.demo).pages);
  });
});
