import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { demoStart, startGroups } from "@/lib/admin/app-starts";
import { KINDS } from "@/lib/app/kinds";
import { MemoryStore } from "@/lib/data/memory";
import { DEMO_TYPES, demoKind, STUDIO_DEMO_TYPES } from "@/lib/demo/constants";
import { DEMO_BRANDS } from "@/lib/demo/content";
import { firstStepsOf, makeFromDemo } from "@/lib/demo/start";
import { templateColour, templateShelves } from "@/lib/demo/start-templates";

/**
 * 295.8 "Create an app for this client" (Admin › Clients) offers every
 * Yallapp Studio template /start does, by its name, and starts the app in
 * the template's own colour.
 */

const BLOBS = mkdtempSync(join(tmpdir(), "admin-starts-"));
process.env.YALLAPP_BLOBS_DIR = BLOBS;
afterAll(() => rmSync(BLOBS, { recursive: true, force: true }));

const NOW = new Date("2026-12-24T18:30:00Z");
const groups = startGroups(() => true);
const values = groups.flatMap((g) => g.options.map((o) => o.value));

describe("what our team starts a client's app from", () => {
  it("has every template of /start once, under its demo, by its name", () => {
    const templates = templateShelves().flatMap((s) => s.templates.map((t) => t.id));
    expect(templates.length).toBeGreaterThanOrEqual(67);
    expect(values.filter((v) => v.startsWith("template:"))).toEqual(templates.map((id) => `template:${id}`));
    expect(new Set(values).size).toBe(values.length);
    const studio = groups.filter((g) => g.label.startsWith("Yallapp Studio: "));
    expect(studio).toHaveLength(STUDIO_DEMO_TYPES.length);
    expect(new Set(studio.map((g) => g.label)).size).toBe(studio.length);
    const lujain = studio.find((g) => g.label === "Yallapp Studio: Lujain (Clothes)");
    expect(lujain?.options.map((o) => o.label)).toContain("Maarad");
    expect(studio.find((g) => g.label.startsWith("Yallapp Studio: Majd Motors"))?.options.map((o) => o.label)).toEqual(["Majd", "Diwan", "Mizan", "Layan", "Raya"]);
    // No name is a key without its words.
    for (const g of groups) for (const o of g.options) expect(o.label, o.value).not.toMatch(/^(studio|shopTypes)\./);
    for (const g of studio) expect(g.label).not.toContain("shopTypes.");
  });

  it("has the App editor's demos, an empty app and an empty Studio project of each kind as before", () => {
    expect(groups[0]).toMatchObject({ label: "App editor demos" });
    expect(groups[0]!.options.map((o) => o.value)).toEqual(DEMO_TYPES.map((d) => `demo:${d}`));
    expect(groups.at(-2)).toMatchObject({ label: "Empty app" });
    expect(values).toContain("kind:store");
    expect(groups.at(-1)).toMatchObject({ label: "Empty Studio project" });
    expect(groups.at(-1)!.options).toHaveLength(KINDS.length);
  });

  it("leaves out what is switched off for new apps", () => {
    const engine = demoKind("car_showroom").engine;
    const left = startGroups((e) => e !== engine);
    expect(left.some((g) => g.label.includes("Majd Motors"))).toBe(false);
    expect(left.some((g) => g.label.includes("Lujain"))).toBe(true);
    expect(startGroups(() => false)).toEqual([]);
  });

  it("starts each in the colour /start gives it, a Studio demo asked for by its id too", () => {
    for (const { demo, templates } of templateShelves()) {
      for (const t of templates) {
        expect(demoStart(`template:${t.id}`), t.id).toEqual({ demo, colour: templateColour(t), ...(t.look ? { look: t.look } : { template: t.id }) });
      }
      expect(demoStart(`demo:${demo}`), demo).toEqual(demoStart(`template:${templates[0]!.id}`));
    }
    // Rukn's main look is black; the brand's brown is its look A's.
    expect(DEMO_BRANDS.furniture.primaryColor).toBe("#4A3426");
    expect(demoStart("demo:furniture")).toEqual({ demo: "furniture", colour: "#111111", look: "c" });
    for (const id of DEMO_TYPES) expect(demoStart(`demo:${id}`), id).toEqual({ demo: id, colour: DEMO_BRANDS[id].primaryColor });
    for (const other of ["", "demo:", "demo:nothing", "template:blank", "template:bedo_pro", "template:nothing", "kind:store", "studio:store"]) expect(demoStart(other), other).toBeNull();
  });

  it("makes the app from the template chosen, in the client's account", async () => {
    const store = new MemoryStore();
    const start = demoStart("template:clothes_maarad")!;
    const { app, open } = await makeFromDemo(store, { clientId: "client", plan: null, lang: "en" }, { ...start, name: "Nile Boutiques", logoAssetId: null, iconAssetId: null }, NOW);
    expect(open).toBe("/studio/editor?from=demo");
    expect(app).toMatchObject({ clientId: "client", appName: "Nile Boutiques", section: "studio", primaryColor: "#111113" });
    expect(firstStepsOf(app)).toMatchObject({ demo: "clothes", template: "clothes_maarad" });
  });
});
