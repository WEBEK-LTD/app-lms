import { describe, expect, it } from "vitest";
import type { StudioNode } from "@/lib/pages/types";
import { DELIVERY_BLOCKS } from "@/lib/studio/demo-designs/leqaa-signature";
import { nodeNameIn, parentName } from "@/lib/studio/layer-names";

/**
 * 295.19 The layers of a template in the dashboard's language: Studio's own
 * words, and a block named after the heading inside it ("From our kitchen")
 * by that heading's words, in place of English in an Arabic editor.
 */
const text = (id: string, words: Partial<StudioNode>): StudioNode => ({ id, type: "text", ...words }) as unknown as StudioNode;
const box = (name: string, children: StudioNode[]): StudioNode => ({ id: "box", type: "container", name, children }) as unknown as StudioNode;

describe("295.19 a layer's name in the dashboard's language", () => {
  const heading = text("t1", { text: "From our kitchen", translations: { ar: { text: "من مطبخنا" }, tr: { text: "Mutfağımızdan" } } });

  it("is the words of the heading it was named after", () => {
    const block = box("From our kitchen", [text("t0", { text: "Menu" }), box("Row", [heading])]);
    expect(nodeNameIn("ar", block)).toBe("من مطبخنا");
    expect(nodeNameIn("tr", block)).toBe("Mutfağımızdan");
    expect(nodeNameIn("en", block)).toBe("From our kitchen");
    // A design written in Arabic: its own text is the Arabic one.
    const arabic = box("From our kitchen", [text("t1", { text: "من مطبخنا", translations: { en: { text: "From our kitchen" } } })]);
    expect(nodeNameIn("ar", arabic)).toBe("من مطبخنا");
    expect(nodeNameIn("tr", arabic)).toBe("From our kitchen");
  });

  it("is ours for the blocks our designs name on their own", () => {
    for (const name of [...Object.values(DELIVERY_BLOCKS), "Floral rule"]) {
      expect(nodeNameIn("ar", box(name, [])), name).toMatch(/^[\u0600-\u06ff]/);
      expect(nodeNameIn("tr", box(name, [])), name).not.toBe(name);
      expect(nodeNameIn("en", box(name, []))).toBe(name);
    }
    expect(nodeNameIn("ar", box("Home", []))).toBe("الرئيسية");
  });

  it("stays as the owner wrote it", () => {
    expect(nodeNameIn("ar", box("Ramadan banner", [heading]))).toBe("Ramadan banner");
    expect(parentName(box("Ramadan banner", [heading]), heading, "box", "ar")).toBe("Ramadan banner");
  });
});
