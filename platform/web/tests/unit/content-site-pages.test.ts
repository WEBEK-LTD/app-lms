import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { COLLECTIONS } from "@/lib/owner/content/collections";

/** 326 The screens Yallapp Business opens for the dashboard's addresses (business/lib/core/services/site_pages.dart) are ones this side has, of that shape. */
describe("326 the dashboard's addresses on the phone", () => {
  it("names pages, settings and lists that are there", () => {
    const text = readFileSync(new URL("../../../../business/lib/core/services/site_pages.dart", import.meta.url), "utf8");
    const named = [...text.matchAll(/\b(one|single|contentList)\(\s*'([a-z-]+)'/g)].map(([, shape, id]) => ({ shape, id }));
    expect(named.length).toBeGreaterThan(30);
    for (const { shape, id } of named) {
      const found = COLLECTIONS.find((c) => c.id === id);
      expect(found, id).toBeDefined();
      expect(found!.page ? "one" : found!.single ? "single" : "contentList", id).toBe(shape);
    }
  });
});
