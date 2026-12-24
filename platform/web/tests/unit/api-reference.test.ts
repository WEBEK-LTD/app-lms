import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { parse } from "yaml";
import ar from "@/content/api-reference.i18n/ar.json";
import tr from "@/content/api-reference.i18n/tr.json";
import { buildApiReference, localizeApiReference, withoutPhases, type ApiReference, type ApiTranslation } from "@/lib/api-reference";

const CONTRACT = path.resolve(__dirname, "../../../../docs/api/openapi.yaml");
const REFERENCE = path.resolve(__dirname, "../../src/content/api-reference.json");

describe("the API reference on /developers", () => {
  it("lists every endpoint of the contract", () => {
    const made = buildApiReference(parse(readFileSync(CONTRACT, "utf8")));
    const json = `${JSON.stringify(made, null, 2)}\n`;
    // After a contract change: UPDATE_API_REFERENCE=1 npx vitest run tests/unit/api-reference.test.ts
    if (process.env.UPDATE_API_REFERENCE === "1") writeFileSync(REFERENCE, json);
    expect(readFileSync(REFERENCE, "utf8"), "src/content/api-reference.json is out of date: see src/lib/api-reference.ts").toBe(json);

    const paths = made.tags.flatMap((t) => t.endpoints.map((e) => `${e.method} ${e.path}`));
    expect(paths).toContain("GET /config");
    expect(paths).toContain("POST /auth/otp/request");
    expect(paths).toContain("POST /bookings/appointments");
    expect(made.tags.flatMap((t) => t.endpoints).find((e) => e.path === "/config")?.access).toBe("public");
    expect(made.tags.flatMap((t) => t.endpoints).find((e) => e.path === "/me" && e.method === "GET")?.access).toBe("signed-in");
    expect(made.tags.flatMap((t) => t.endpoints).find((e) => e.path === "/courses" && e.method === "GET")?.access).toBe("optional");
  });

  it("293.7 leaves out the phases of the team's plan the contract names, in each language", () => {
    expect(withoutPhases("Roadmap 99.4. For a `form` block.\n\nRoadmap 68: it keeps working.")).toBe("For a `form` block.\n\nIt keeps working.");
    expect(withoutPhases("Roadmap 118 (apps with `Config.auth`). After a code. 113.6 In a school, (`Action.web`, roadmap 122) opens it.")).toBe("Apps with `Config.auth`. After a code. In a school, (`Action.web`) opens it.");
    expect(withoutPhases("`already_graded` (409), roadmap 113.7 unless it allows another try (roadmap 64). At most 60 a minute, else `429`.")).toBe("`already_graded` (409), unless it allows another try. At most 60 a minute, else `429`.");

    const english = JSON.parse(readFileSync(REFERENCE, "utf8")) as ApiReference;
    for (const [lang, translation] of [["en", null], ["ar", ar], ["tr", tr]] as [string, ApiTranslation | null][]) {
      const texts = localizeApiReference(english, translation).tags.flatMap((t) => [t.description, ...t.endpoints.flatMap((e) => [e.summary, e.description ?? ""])]);
      const named = texts.filter((text) => /roadmap|خارطة الطريق|yol haritası|(?<![\d.])\d{2,3}\.\d{1,2}(?![\d.])/i.test(text.replace(/`[^`]*`/g, "")));
      expect(named, `${lang}: write it without the phase (src/content/api-reference.i18n/${lang}.json)`).toEqual([]);
    }
  });
});
