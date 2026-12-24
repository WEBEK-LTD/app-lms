import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { ICON_NAMES } from "@/components/icon-names";
import { drawnIcon, ICONS_DRAWN_AS_ANOTHER } from "@/components/studio/drawn-icon";
import { houseVersions } from "@/lib/studio-market/house";

// 247 An icon name missing from the self-hosted subset draws as its name in capitals ("NO_ACCOUNTS"): every
// icon Studio names in its sources (the editor, its screens and the templates' designs) is in the subset.

const ROOTS = ["src/app/studio", "src/components/studio", "src/lib/studio"];
const ROOT = path.resolve(__dirname, "../..");

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = path.join(dir, name);
    if (statSync(full).isDirectory()) return files(full);
    return /\.(ts|tsx)$/.test(name) ? [full] : [];
  });
}

/** Icon names in a source: `icon: "x"`, `icon="x"`, `<Icon name="x"`, and the strings of `icon={a ? "x" : "y"}`. */
export function iconNamesIn(source: string): string[] {
  const found: string[] = [];
  for (const m of source.matchAll(/\b(?:icon|iconName)\s*[:=]\s*["']([a-z][a-z0-9_]*)["']/g)) found.push(m[1]!);
  for (const m of source.matchAll(/<Icon\b[^>]*?\bname=["']([a-z][a-z0-9_]*)["']/g)) found.push(m[1]!);
  for (const m of source.matchAll(/\bicon=\{([^{}]*\?[^{}]*)\}/g)) {
    for (const s of m[1]!.matchAll(/[?:]\s*["']([a-z][a-z0-9_]*)["']/g)) found.push(s[1]!);
  }
  return found;
}

describe("247 Studio's icons are in the self-hosted subset", () => {
  it("reads the three ways Studio names an icon", () => {
    expect(iconNamesIn(`<Chip icon={signedIn ? "account_circle" : "no_accounts"} />`)).toEqual(["account_circle", "no_accounts"]);
    expect(iconNamesIn(`{ id: "night", icon: "nightlife" }`)).toEqual(["nightlife"]);
    expect(iconNamesIn(`<Icon size={18} name="hotel" />`)).toEqual(["hotel"]);
  });

  it("names nothing the font can't draw", () => {
    const subset = new Set<string>(ICON_NAMES);
    const missing: string[] = [];
    for (const root of ROOTS) {
      for (const file of files(path.join(ROOT, root))) {
        for (const name of iconNamesIn(readFileSync(file, "utf8"))) {
          if (!subset.has(name)) missing.push(`${path.relative(ROOT, file)}: ${name}`);
        }
      }
    }
    expect(missing).toEqual([]);
  });

  it("295.7 nor do the whole-app templates' pages and tabs, read from the designs themselves, but for the ones the canvas draws as another", () => {
    const subset = new Set<string>(ICON_NAMES);
    const named = new Set<string>();
    const walk = (value: unknown): void => {
      if (Array.isArray(value)) return value.forEach(walk);
      if (!value || typeof value !== "object") return;
      for (const [key, x] of Object.entries(value)) {
        if (key === "icon" && typeof x === "string") named.add(x);
        else walk(x);
      }
    };
    for (const v of houseVersions("https://yallapp.test")) walk(v.file);
    expect(named.size).toBeGreaterThan(50);
    expect([...named].filter((name) => !subset.has(drawnIcon(name)))).toEqual([]);
    // Once the font has one, its line in components/studio/drawn-icon.ts goes.
    expect(ICONS_DRAWN_AS_ANOTHER.filter((name) => subset.has(name) || !named.has(name))).toEqual([]);
  });
});
