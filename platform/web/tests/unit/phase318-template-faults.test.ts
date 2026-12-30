import { describe, expect, it } from "vitest";
import type { StudioNode } from "@/lib/pages/types";
import { contrast } from "@/lib/studio/launch";
import { allNodes } from "@/lib/studio/tree";
import { houseProject, houseTemplates } from "@/lib/studio-market/house";

/**
 * 318.5 What was wrong in templates as the app draws them, though right on
 * the canvas.
 */

const PLATFORM = "https://yallapp.example";
const TEMPLATES = houseTemplates().map((t) => [t.id, t] as const);

/** The words of a box, but not those in a box or a label of their own colour in it. */
function wordsOn(box: StudioNode): StudioNode[] {
  return (box.children ?? []).flatMap((n) => (n.background ? [] : n.type === "text" ? [n] : wordsOn(n)));
}

describe("318.5 frosted glass", () => {
  // The canvas draws the glass in place of a box's colour, the app under it: with a colour of its own, the words are on that colour in one and on white in the other.
  it.each(TEMPLATES)("%s: the words on a glass box read on its own colour too, by day and by night", (_, t) => {
    const { layout } = houseProject(t, PLATFORM);
    for (const page of layout.pages) {
      if (!page.studio) continue;
      for (const box of allNodes(page.studio)) {
        if (box.surface?.glass === undefined || !/^#[0-9a-f]{6}$/i.test(box.background ?? "")) continue;
        for (const w of wordsOn(box)) {
          const said = `${page.slug}: ${box.name ?? box.id} / ${w.text ?? w.bind}`;
          if (w.color) expect(contrast(w.color, box.background!), `${said} by day`).toBeGreaterThanOrEqual(4.5);
          const night = w.dark_color ?? w.color;
          if (night) expect(contrast(night, box.dark_background ?? box.background!), `${said} by night`).toBeGreaterThanOrEqual(4.5);
        }
      }
    }
  });

  it("Madar's best seller: its name and price at the very foot of the photo, on clear glass in the page's ink", () => {
    const t = houseTemplates().find((x) => x.id === "electronics_signature_c")!;
    const home = houseProject(t, PLATFORM).layout.pages[0]!.studio!;
    const strips = allNodes(home).filter((n) => n.surface?.glass !== undefined);
    expect(strips).toHaveLength(1);
    const [strip] = strips;
    expect(strip!.place).toEqual({ x: 0, y: 100 });
    expect(strip!.background).toBeUndefined();
    expect(strip!.dark_background).toBeUndefined();
    // Over the darkest photo by day, over the lightest by night.
    const over = (glass: number[], tint: number, under: number) => `#${glass.map((c) => Math.round(c * tint + under * (1 - tint)).toString(16).padStart(2, "0")).join("")}`;
    const tint = strip!.surface!.tint!;
    for (const w of wordsOn(strip!)) {
      expect(contrast(w.color!, over([255, 255, 255], tint, 0))).toBeGreaterThanOrEqual(4.5);
      expect(contrast(w.dark_color!, over([18, 16, 30], tint + 0.25, 255))).toBeGreaterThanOrEqual(4.5);
    }
  });
});
