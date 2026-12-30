/**
 * The endpoint list on /developers, made from the app contract
 * (docs/api/openapi.yaml). The page reads src/content/api-reference.json,
 * which tests/unit/api-reference.test.ts keeps equal to what this function
 * makes from the contract, with the copy of the contract developers download
 * (lib/public-contract.ts): after a contract change, run
 * `UPDATE_API_REFERENCE=1 npx vitest run tests/unit/api-reference.test.ts`.
 */

export interface ApiEndpoint {
  /** The contract's operationId: the key of the endpoint's translations. */
  id: string;
  method: string;
  path: string;
  summary: string;
  description: string | null;
  /** "public": no token; "signed-in": a token is required; "optional": works both ways. */
  access: "public" | "signed-in" | "optional";
}

export interface ApiTag {
  name: string;
  description: string;
  endpoints: ApiEndpoint[];
}

export interface ApiReference {
  title: string;
  version: string;
  tags: ApiTag[];
}

const METHODS = ["get", "post", "put", "patch", "delete"] as const;

type Obj = Record<string, unknown>;
const obj = (value: unknown): Obj => (typeof value === "object" && value !== null && !Array.isArray(value) ? (value as Obj) : {});
const str = (value: unknown): string => (typeof value === "string" ? value : "");
/** One paragraph of text: line breaks inside YAML blocks become spaces. */
const tidy = (value: string): string =>
  value
    .split(/\n\s*\n/)
    .map((p) => p.replace(/\s+/g, " ").trim())
    .filter(Boolean)
    .join("\n\n");

/**
 * A phase of the team's plan as the contract's texts name it, by its word
 * ("roadmap 118", "roadmap 105.1.6") or its number alone ("113.6",
 * "105.4.7b"; a whole one, "131 The delivery day…" or "258 B The main…",
 * only where a sentence starts). A number alone is a phase only before what
 * a note is about, so "12.5 km", "200 MB" and "409 `taken`" stay. A space
 * may be a line break: the contract's file wraps its texts
 * (lib/public-contract.ts), and writes a quote as \".
 */
const WORD = String.raw`[Rr]oadmap\s+\d{2,3}(?:\.\d{1,3}){0,2}(?:[a-z]\b)?`;
const PART = String.raw`(?:[3-9]\d|[1-3]\d\d)(?:\.\d{1,3}){1,2}(?:[a-z]\b)?`;
/** One, or two of them: "129.11–129.20", "129.4 and 129.7". */
const PHASE = String.raw`(?:${WORD}|${PART})(?:(?:–|\s+and\s+)(?:${WORD}|${PART}))?`;
/** Below 400 and none of 2xx's and 3xx's: an HTTP code isn't a phase. */
const WHOLE = String.raw`(?:[1-9]\d|1\d\d|20[7-9]|2[1-9]\d|309|3[1-9]\d)(?:\s+[BC])?`;
/** The start of a text, a sentence or a paragraph, and what a note starts with there. */
const START = String.raw`(^|[.!?)\x60]\s+|\n\s*\n\s*)`;
const NOTE = String.raw`(?=\\?["\x60A-Z])(?![KMG]B\b)`;
/** What follows a number alone inside a sentence: "; 105.1 `restaurants` are …", "or 113.6 a school's rule", "; 129.5 for a masonry `gallery`". */
const INSIDE = String.raw`(?=\x60|(?:an?|the|for|with|and\s+the|or\s+an?)\s)`;
const capital = (text: string): string => text.charAt(0).toUpperCase() + text.slice(1);

const PHASES: [RegExp, string | ((...found: string[]) => string)][] = [
  // "always null since roadmap 242;", "… it keeps working (roadmap 68).", "(`Action.web`, roadmap 122)".
  [new RegExp(String.raw`\s+since\s+${PHASE}(?=[;,.)])`, "g"), ""],
  [new RegExp(String.raw`\s*\(${PHASE}\)`, "g"), ""],
  [new RegExp(String.raw`,?\s+${WORD}(?=\))`, "g"), ""],
  // "(roadmap 160: also for …)", "(128.10; elsewhere …)", "(113.1 or a bundle's)", "and roadmap 259's `/auth/review`".
  [new RegExp(String.raw`\((?:${PHASE}[,;:]\s+(?!\d)|${WORD}\s+|${PART}\s+${INSIDE})`, "g"), "("],
  [new RegExp(String.raw`\b${PHASE}'{1,2}s\s+`, "g"), ""],
  // "Roadmap 118 (apps with …). After a code…", "Roadmap 118.", "113.6 In a school…", "131 The delivery day…", "Since 112.3 only …".
  [new RegExp(String.raw`${START}${WORD}\s+\(([^()]+)\)\.\s+`, "g"), (_, start, inside) => `${start}${capital(inside!)}. `],
  [new RegExp(String.raw`${START}${WORD}\.?\s*$`, "g"), "$1"],
  [new RegExp(String.raw`${START}(?:${WORD}[.:,]?\s+|(?:${PHASE}|${WHOLE})[.:,]?\s+${NOTE}|Since\s+${PHASE},?\s+)+(.)`, "g"), (_, start, next) => `${start}${next!.toUpperCase()}`],
  // "(409), roadmap 113.7 unless it allows …", "or 113.6 a school's rule", "; 104 `delivery_services` are …".
  [new RegExp(String.raw`(\b(?:and|or)\s+|[;,]\s+)(?:${WORD}\s+|${PART}\s+${INSIDE}|${WHOLE}\s+(?=\x60))`, "g"), "$1"],
];

/**
 * 293.7 The contract says which phase of the team's plan each part came
 * with. What developers read leaves them out: they mean nothing to them. A
 * phase named in another way fails api-reference.test.ts: write it like one
 * of these.
 */
export function withoutPhases(text: string): string {
  return PHASES.reduce((done, [found, instead]) => (typeof instead === "string" ? done.replace(found, instead) : done.replace(found, instead)), text);
}

/** A file of the team's own, as the contract's texts point to it: "docs/api/platform.yaml", "platform.yaml". */
const OUR_FILE = String.raw`\x60?(?:docs/[\w./-]+\w|(?:platform|owner|community|pipeline)\.yaml)\x60?`;

/** 293.9 The same text without the files only the team has: "(docs/api/platform.yaml)", "(`LicenseStatus.app_links` in `docs/api/platform.yaml`)". */
export function withoutPaths(text: string): string {
  return text.replace(new RegExp(String.raw`\s*\(${OUR_FILE}\)`, "g"), "").replace(new RegExp(String.raw`(?:,\s+|\s+in\s+)${OUR_FILE}(?=\))`, "g"), "");
}

/** A text of the contract as developers read it, on /developers and in the file they download. */
export const forDevelopers = (text: string): string => withoutPaths(withoutPhases(text));

function access(operation: Obj, defaultSecurity: unknown): ApiEndpoint["access"] {
  const security = Array.isArray(operation.security) ? operation.security : Array.isArray(defaultSecurity) ? defaultSecurity : [];
  if (security.length === 0) return "public";
  const anonymous = security.some((s) => Object.keys(obj(s)).length === 0);
  return anonymous ? "optional" : "signed-in";
}

/** A tag marked `x-building` waits: its kind of app isn't offered yet (310). */
export function buildApiReference(contract: unknown): ApiReference {
  const root = obj(contract);
  const info = obj(root.info);
  const tags: ApiTag[] = (Array.isArray(root.tags) ? root.tags : []).filter((t) => obj(t)["x-building"] !== true).map((t) => ({
    name: str(obj(t).name),
    description: forDevelopers(tidy(str(obj(t).description))),
    endpoints: [],
  }));
  const byName = new Map(tags.map((t) => [t.name, t]));
  for (const [path, item] of Object.entries(obj(root.paths))) {
    for (const method of METHODS) {
      const operation = obj(obj(item)[method]);
      if (!Object.keys(operation).length) continue;
      const tagName = str((Array.isArray(operation.tags) ? operation.tags : [])[0]);
      const tag = byName.get(tagName);
      if (!tag) continue;
      const description = forDevelopers(tidy(str(operation.description)));
      tag.endpoints.push({
        id: str(operation.operationId),
        method: method.toUpperCase(),
        path,
        summary: str(operation.summary),
        description: description || null,
        access: access(operation, root.security),
      });
    }
  }
  // 49 Webhooks: calls Yallapp makes to the client's API, at the path their `x-path` names.
  for (const [name, item] of Object.entries(obj(root.webhooks))) {
    for (const method of METHODS) {
      const operation = obj(obj(item)[method]);
      if (!Object.keys(operation).length) continue;
      const tag = byName.get(str((Array.isArray(operation.tags) ? operation.tags : [])[0]));
      if (!tag) continue;
      const description = forDevelopers(tidy(str(operation.description)));
      tag.endpoints.push({
        id: str(operation.operationId),
        method: method.toUpperCase(),
        path: str(operation["x-path"]) || name,
        summary: str(operation.summary),
        description: description || null,
        access: "public",
      });
    }
  }
  return { title: str(info.title), version: str(info.version), tags: tags.filter((t) => t.endpoints.length > 0) };
}

// ------------------------------------------------------------ translations

/**
 * The reference in Arabic and Turkish: src/content/api-reference.i18n/{ar,tr}.json,
 * a group's name and description by its English name, an endpoint's
 * summary and description by its operationId. Each keeps `source`, a hash
 * of the English it was translated from, so a changed English text is
 * translated again (tests/unit/api-reference-i18n.test.ts fails until it is).
 * Paths, methods, code and field names stay as they are.
 */
export interface ApiTranslation {
  tags: Record<string, { name: string; description: string; source: string }>;
  endpoints: Record<string, { summary: string; description: string | null; source: string }>;
}

/** FNV-1a of the English text, 8 hex digits: enough to notice it changed. */
export function apiSourceHash(...parts: (string | null)[]): string {
  let h = 0x811c9dc5;
  for (const ch of parts.map((p) => p ?? "").join("\u0000")) {
    h ^= ch.codePointAt(0)!;
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(16).padStart(8, "0");
}

/** The reference with a language's texts where they are translated (English otherwise). */
export function localizeApiReference(reference: ApiReference, translation: ApiTranslation | null): ApiReference {
  if (!translation) return reference;
  return {
    ...reference,
    tags: reference.tags.map((tag) => {
      const t = translation.tags[tag.name];
      return {
        ...tag,
        description: t?.description ?? tag.description,
        endpoints: tag.endpoints.map((e) => {
          const x = translation.endpoints[e.id];
          return x ? { ...e, summary: x.summary, description: x.description } : e;
        }),
      };
    }),
  };
}

/** A group's name in the language (its English name otherwise; anchors keep the English). */
export function apiTagName(translation: ApiTranslation | null, name: string): string {
  return translation?.tags[name]?.name ?? name;
}
