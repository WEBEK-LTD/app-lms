import { existsSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { ar, en, tr } from "@/i18n/dashboard/yalla";
import { ar as addonsAr, tr as addonsTr } from "@/i18n/dashboard/addons";
import { licensePageName } from "@/lib/app/label";
import { PLUGIN_PRODUCTS } from "@/lib/data/types";
import { megabytes, SHELF } from "@/lib/yalla/shelf";
import { YALLA_PAGE } from "@/lib/yalla/notify";

describe("321 Plugins & themes", () => {
  it("has a card for every product we release, once, with its words in every language and its picture", () => {
    expect(SHELF.map((s) => s.product).sort()).toEqual([...PLUGIN_PRODUCTS].sort());
    for (const s of SHELF) {
      for (const key of [s.name, s.text, s.enterCode]) for (const words of [en, ar, tr]) expect((words as Record<string, string>)[key.replace("yalla.", "")], key).toBeTruthy();
      if (s.picture) expect(existsSync(path.join("public", s.picture)), s.picture).toBe(true);
    }
  });

  it("keeps the page's address, and tells it apart by name from the plan and from what tops it up", () => {
    expect(YALLA_PAGE).toBe("/dashboard/yalla");
    expect(licensePageName({ backend: "wordpress" })).toBe("License & plan");
    expect(licensePageName({ backend: "hosted" })).toBe("Plan");
    expect(addonsAr.title).not.toContain("إضاف");
    expect(addonsTr.title).not.toMatch(/eklenti/i);
  });

  it("writes a zip's size in megabytes", () => {
    expect([0, 507_566, 10_903_895].map(megabytes)).toEqual(["0.1", "0.5", "10.4"]);
  });
});
