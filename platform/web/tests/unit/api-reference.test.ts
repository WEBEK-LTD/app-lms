import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { parse } from "yaml";
import ar from "@/content/api-reference.i18n/ar.json";
import tr from "@/content/api-reference.i18n/tr.json";
import { DOCS } from "@/content/docs";
import { LOCALIZED } from "@/content/localized";
import { buildApiReference, forDevelopers, localizeApiReference, withoutPaths, withoutPhases, type ApiReference, type ApiTranslation } from "@/lib/api-reference";
import { publicContract } from "@/lib/public-contract";

const CONTRACT = path.resolve(__dirname, "../../../../docs/api/openapi.yaml");
const REFERENCE = path.resolve(__dirname, "../../src/content/api-reference.json");
const PUBLIC = path.resolve(__dirname, "../../public");
const DOWNLOAD = path.join(PUBLIC, "developers/openapi.yaml");

/** After a contract change: UPDATE_API_REFERENCE=1 npx vitest run tests/unit/api-reference.test.ts */
const UPDATE = process.env.UPDATE_API_REFERENCE === "1";
const contract = readFileSync(CONTRACT, "utf8");
const parsed: unknown = parse(contract);

/** What only the team writes for itself in a text: a phase of its plan, or a file of its own. */
function internal(text: string): string[] {
  const words = text.replace(/https?:\/\/\S+/g, "").replace(/`[^`]*`/g, "`…`");
  return [
    ...text.matchAll(/\broadmap\b.{0,12}|\bphase \d+|خارطة الطريق|yol haritası/gi),
    // "113.6", then a whole phase where a sentence starts ("131 The delivery day…"; not a size, and an HTTP code is 400 or more).
    ...words.matchAll(/(?<![\w.,:+×-])\d{2,3}(?:\.\d{1,3}){1,2}[a-z]?(?![\w.%°])/g),
    ...words.matchAll(/(?:^|[.!?)`] |\n)(?:[1-9]\d|[1-3]\d\d)(?: [BC])? (?![KMG]B\b)(?=[A-Z`"“])/g),
    ...text.matchAll(/\b(?:docs|src|mobile|platform|public|scripts|tests|wp-plugin)\/[\w[(].{0,20}|\b(?:platform|owner|community|pipeline)\.yaml\b|\b[\w-]+\.(?:dart|tsx?|mjs)\b/g),
  ].map((m) => m[0].trim());
}

describe("the API reference on /developers", () => {
  it("lists every endpoint of the contract", () => {
    const made = buildApiReference(parsed);
    const json = `${JSON.stringify(made, null, 2)}\n`;
    if (UPDATE) writeFileSync(REFERENCE, json);
    expect(readFileSync(REFERENCE, "utf8"), "src/content/api-reference.json is out of date: see src/lib/api-reference.ts").toBe(json);

    const paths = made.tags.flatMap((t) => t.endpoints.map((e) => `${e.method} ${e.path}`));
    expect(paths).toContain("GET /config");
    expect(paths).toContain("POST /auth/otp/request");
    expect(paths).toContain("POST /bookings/appointments");
    expect(made.tags.flatMap((t) => t.endpoints).find((e) => e.path === "/config")?.access).toBe("public");
    expect(made.tags.flatMap((t) => t.endpoints).find((e) => e.path === "/me" && e.method === "GET")?.access).toBe("signed-in");
    expect(made.tags.flatMap((t) => t.endpoints).find((e) => e.path === "/courses" && e.method === "GET")?.access).toBe("optional");
  });

  it("297.3 leaves none out: every tag an endpoint uses is declared, and each is in its group", () => {
    type Operation = { operationId?: string; tags?: string[] };
    const { tags, paths, webhooks } = parsed as { tags: { name: string; description?: string }[]; paths: Record<string, object>; webhooks: Record<string, object> };
    const operations = [...Object.entries(paths), ...Object.entries(webhooks)].flatMap(([at, item]) =>
      Object.entries(item).filter(([method]) => /^(?:get|put|post|delete|options|head|patch|trace)$/.test(method)).map(([method, operation]) => ({ at: `${method.toUpperCase()} ${at}`, ...(operation as Operation) })),
    );
    expect(operations.length).toBeGreaterThan(450);

    const declared = tags.map((t) => t.name);
    expect(new Set(declared).size, "a tag declared twice").toBe(declared.length);
    const undeclared = operations.flatMap((o) => (o.tags?.length ? o.tags : ["no tag"]).filter((t) => !declared.includes(t)).map((t) => `${o.at}: ${t}`));
    expect(undeclared, "declare the tag, with its description, under `tags` in docs/api/openapi.yaml: the page shows only those").toEqual([]);
    expect(tags.filter((t) => !t.description?.trim()).map((t) => t.name), "tags without a description").toEqual([]);

    const shown = buildApiReference(parsed).tags.flatMap((t) => t.endpoints.map((e) => `${t.name}: ${e.id}`));
    // 310 The tag of a kind of app still being built waits (`x-building`).
    const waiting = new Set((tags as { name: string; "x-building"?: boolean }[]).filter((t) => t["x-building"]).map((t) => t.name));
    expect(shown.sort()).toEqual(operations.filter((o) => !waiting.has(o.tags![0]!)).map((o) => `${o.tags![0]}: ${o.operationId}`).sort());
  });

  it("293.7 leaves out the phases of the team's plan the contract names, in each language", () => {
    expect(withoutPhases("Roadmap 99.4. For a `form` block.\n\nRoadmap 68: it keeps working.")).toBe("For a `form` block.\n\nIt keeps working.");
    expect(withoutPhases("Roadmap 118 (apps with `Config.auth`). After a code. 113.6 In a school, (`Action.web`, roadmap 122) opens it.")).toBe("Apps with `Config.auth`. After a code. In a school, (`Action.web`) opens it.");
    expect(withoutPhases("`already_graded` (409), roadmap 113.7 unless it allows another try (roadmap 64). At most 60 a minute, else `429`.")).toBe("`already_graded` (409), unless it allows another try. At most 60 a minute, else `429`.");

    const english = JSON.parse(readFileSync(REFERENCE, "utf8")) as ApiReference;
    for (const [lang, translation] of [["en", null], ["ar", ar], ["tr", tr]] as [string, ApiTranslation | null][]) {
      const texts = localizeApiReference(english, translation).tags.flatMap((t) => [t.description, ...t.endpoints.flatMap((e) => [e.summary, e.description ?? ""])]);
      expect(texts.flatMap(internal), `${lang}: write it without the phase or the file (src/content/api-reference.i18n/${lang}.json)`).toEqual([]);
    }
  });

  it("293.9 in every way the contract names one, and never a quantity or an HTTP code", () => {
    const said: [string, string][] = [
      ["131 The delivery day, once chosen. 258 B `band`: the logo. 212 \"Notify me\" too. 105.4.7b The review account.", "The delivery day, once chosen. `band`: the logo. \"Notify me\" too. The review account."],
      ["129.11–129.20 The list an element draws. 129.4 and 129.7 For `video_hero`: a panel. 132.187 What the steps follow.", "The list an element draws. For `video_hero`: a panel. What the steps follow."],
      ["Since 112.3 only the courier app shows them. Always null since roadmap 242; never opened. `status` and roadmap 259's `/auth/review`.", "Only the courier app shows them. Always null; never opened. `status` and `/auth/review`."],
      ["A coupon's (113.1 or a bundle's) price; 105.1 `restaurants` are a food app's; 104 `services` a company's, or 97.2 a font.", "A coupon's (or a bundle's) price; `restaurants` are a food app's; `services` a company's, or a font."],
      ["Its map (roadmap 105.9; ride apps too since roadmap 112.1), `use_password` (roadmap 160: also for a code), a cover (128.10; elsewhere not).", "Its map (ride apps too), `use_password` (also for a code), a cover (elsewhere not)."],
      // Wrapped, as the file has it.
      ["A paused app (roadmap\n    68): when its plan ends. Roadmap\n    112.1. Every ride app has it.", "A paused app: when its plan ends. Every ride app has it."],
      ["Roadmap 113.7.", ""],
    ];
    for (const [text, without] of said) expect(withoutPhases(text)).toBe(without);
    for (const text of [
      "At most 60 messages a minute. 20 joins an hour. 200 MB at most. 409 `taken` when it is; 404 otherwise. 201 `created`, or 200 `same`.",
      "3 to 30 letters, 12.5 km or 37.5 °C (99.9 % of them, 24 to 64, 36.5), 0 to 100, `131 The`. A place (31.2, 29.9) and 45.5 metres; 80.5 kg.",
    ])
      expect(withoutPhases(text)).toBe(text);
    expect(withoutPaths("Follow this table (`docs/api/app-links.json`). Status (`LicenseStatus.app_links` in `docs/api/platform.yaml`), (`sendSiteOrders`, platform.yaml), `POST /campaigns/report` (docs/api/platform.yaml).")).toBe(
      "Follow this table. Status (`LicenseStatus.app_links`), (`sendSiteOrders`), `POST /campaigns/report`.",
    );
    expect(internal("Roadmap 7. 113.6 In a school. 131 The day, `docs/api/platform.yaml`")).toHaveLength(4);
  });
});

describe("293.9 the contract developers download", () => {
  const texts = new Set(["description", "summary"]);
  const data = new Set(["example", "examples", "default", "enum", "const"]);
  const oneLine = (text: string) => text.replace(/\s+/g, " ").trim();
  type Obj = Record<string, unknown>;

  it("is docs/api/openapi.yaml without what only the team has", () => {
    const made = publicContract(contract);
    if (UPDATE) writeFileSync(DOWNLOAD, made);
    // Not `toBe`: the difference of two files of 26,000 lines says nothing.
    expect(readFileSync(DOWNLOAD, "utf8") === made, "public/developers/openapi.yaml is out of date: UPDATE_API_REFERENCE=1 npx vitest run tests/unit/api-reference.test.ts").toBe(true);
    // Nothing internal anywhere in it, its comments too.
    const left = made.split("\n").flatMap((line, i) => [...line.matchAll(/\broadmap\b|^\s*# \d.*|\bdocs\/|\b(?:platform|owner|community)\.yaml/gi)].map((m) => `${i + 1}: ${m[0]}`));
    expect(left).toEqual([]);
  }, 60_000);

  it("changes only the texts: every path, field, value and example is the contract's", () => {
    let changed = 0;
    const wrong: string[] = [];
    const named: string[] = [];
    const compare = (before: unknown, after: unknown, at: string, key: string, fields: boolean): void => {
      if (data.has(key) && !fields) {
        if (JSON.stringify(before) !== JSON.stringify(after)) wrong.push(`${at}: an example or a value changed`);
      } else if (typeof before === "string" && texts.has(key)) {
        const text = oneLine(forDevelopers(before));
        // A text with nothing left is gone with its field.
        if (text !== oneLine(String(after ?? ""))) wrong.push(`${at}: ${String(after)}`);
        if (after !== undefined) named.push(...internal(oneLine(String(after))).map((note) => `${at}: ${note}`));
        if (before !== after) changed++;
      } else if (Array.isArray(before) || (typeof before === "object" && before !== null)) {
        const [was, is] = [before as Obj, (after ?? {}) as Obj];
        for (const name of Object.keys(was)) compare(was[name], is[name], `${at}/${name}`, name, key === "properties");
        for (const name of Object.keys(is)) if (!(name in was)) wrong.push(`${at}/${name}: new`);
      } else if (before !== after) wrong.push(`${at}: ${String(before)} became ${String(after)}`);
    };
    compare(parsed, parse(readFileSync(DOWNLOAD, "utf8")), "", "", false);
    expect(wrong).toEqual([]);
    expect(named, "a phase or a file of the team's: name it one of the ways `withoutPhases` and `withoutPaths` know (src/lib/api-reference.ts)").toEqual([]);
    expect(changed).toBeGreaterThan(700);
  }, 60_000);

  it("stays valid YAML whatever a text starts with once its note is gone, and says which has nothing left", () => {
    const file = (text: string) => `paths:\n  /a:\n    get:\n      operationId: a\n      description: ${text}\n      parameters: [{ name: b, schema: { type: string, default: 'Roadmap 5' } }]\n`;
    const made = (text: string) => (parse(publicContract(file(text))) as { paths: { "/a": { get: Obj } } }).paths["/a"].get;
    expect(made('131 `gift`, the "gift" checkout').description).toBe('`gift`, the "gift" checkout');
    expect(made("'113.6 `it''s`: a school''s'").description).toBe("`it's`: a school's");
    expect(made('"212 \\"Notify me\\", a button"').description).toBe('"Notify me", a button');
    expect(made("|\n        Roadmap 112.1. Every ride\n        app (roadmap\n        68).\n\n        129.7 For it.").description).toBe("Every ride\napp.\n\nFor it.\n");
    expect(made("Roadmap 113.7.")).toEqual({ operationId: "a", parameters: [{ name: "b", schema: { type: "string", default: "Roadmap 5" } }] });
    // A field called "default" or "description" keeps its own text's rules; an example's words are its own.
    const fields = "properties:\n  default: { type: string, description: 131 The first one. }\n  description: { type: string, description: 131 Its text., example: 131 Main Street }\nexample: { description: 131 Main Street }\n";
    expect(parse(publicContract(fields))).toEqual({
      properties: { default: { type: "string", description: "The first one." }, description: { type: "string", description: "Its text.", example: "131 Main Street" } },
      example: { description: "131 Main Street" },
    });
    expect(() => publicContract("info: { description: Roadmap 113.7. }\n")).toThrow("line 1");
  });
});

describe("293.9 the other files and pages anyone can read", () => {
  it("name no phase of the team's plan and no file of its own", () => {
    // The built apps (previews) aren't written by hand.
    const files = readdirSync(PUBLIC, { recursive: true, encoding: "utf8" }).filter((f) => /\.(?:md|txt|json|ya?ml|webmanifest|html|css)$/.test(f) && !/^(?:preview-app|custom-apps|developers)\//.test(f));
    expect(files.length).toBeGreaterThan(30);
    expect(files.flatMap((f) => internal(readFileSync(path.join(PUBLIC, f), "utf8")).map((note) => `public/${f}: ${note}`))).toEqual([]);
  });

  it("nor does the developers' guide, in each language", () => {
    const guides = [DOCS.find((d) => d.slug === "my-own-api")!.body, ...(["ar", "tr"] as const).map((lang) => LOCALIZED[lang].docs["my-own-api"]!.body)];
    for (const body of guides) {
      expect(body.length).toBeGreaterThan(5000);
      expect(body).not.toMatch(/roadmap|\bphase \d|\bdocs\/api|\b(?:platform|owner)\.yaml/i);
    }
  });
});
