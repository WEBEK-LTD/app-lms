import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { beforeAll, describe, expect, it } from "vitest";
import { clearPlatformSettingsCache } from "@/lib/settings/platform";
import { DEMO_CONTENTS } from "@/lib/studio-market/demo-contents";
import { houseContent, houseTemplates } from "@/lib/studio-market/house";
import { demoContentsNow, PHONE_LANGS, type PhoneContents } from "./market-phones-helpers";

/**
 * 295.9 The contents Yallapp's own templates show in the market's phones
 * (src/lib/studio-market/demo-contents/) are the demo apps' own, as
 * market-phones-helpers.ts reads them. After a change to a demo or to a
 * template's pages:
 * UPDATE_PHONE_CONTENTS=1 npx vitest run tests/unit/phase295-phone-contents.test.ts
 */
const UPDATE = process.env.UPDATE_PHONE_CONTENTS === "1";
const FOLDER = join(process.cwd(), "src/lib/studio-market/demo-contents");
const AGAIN = "UPDATE_PHONE_CONTENTS=1 npx vitest run tests/unit/phase295-phone-contents.test.ts";

/** An entry a line, so a change reads as the entry it is. */
function written(value: unknown, indent = ""): string {
  const line = JSON.stringify(value);
  if (!value || typeof value !== "object" || line.length <= 120) return line;
  const inner = `${indent} `;
  const deep = Array.isArray(value) ? value.map((v) => (indent.length > 2 ? JSON.stringify(v) : written(v, inner))) : Object.entries(value).map(([k, v]) => `${JSON.stringify(k)}: ${written(v, inner)}`);
  const [open, close] = Array.isArray(value) ? ["[", "]"] : ["{", "}"];
  return `${open}\n${deep.map((d) => inner + d).join(",\n")}\n${indent}${close}`;
}

let now: PhoneContents;
beforeAll(async () => {
  clearPlatformSettingsCache();
  now = await demoContentsNow();
}, 120_000);

describe("295.9 What the market's phones show of Yallapp's own templates", () => {
  it("is recorded for each demo and each template with a content of its own", () => {
    expect([...DEMO_CONTENTS].sort()).toEqual([...new Set(houseTemplates().map(houseContent))].sort());
    expect(Object.keys(now).sort()).toEqual([...DEMO_CONTENTS].sort());
  });

  it.each([...DEMO_CONTENTS])("%s: as its app lists it today, in three languages", (key) => {
    const file = join(FOLDER, `${key}.json`);
    const made = `${written(now[key])}\n`;
    if (UPDATE) {
      mkdirSync(FOLDER, { recursive: true });
      writeFileSync(file, made);
    }
    expect(Object.keys(now[key]!)).toEqual([...PHONE_LANGS]);
    expect(readFileSync(file, "utf8") === made, `${key}.json is out of date: ${AGAIN}`).toBe(true);
  });
});
