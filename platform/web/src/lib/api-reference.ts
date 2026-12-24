/**
 * The endpoint list on /developers, made from the app contract
 * (docs/api/openapi.yaml). The page reads src/content/api-reference.json,
 * which tests/unit/api-reference.test.ts keeps equal to what this function
 * makes from the contract: after a contract change, run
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

/** A phase of the team's plan, as the contract's texts name it: "roadmap 118", "roadmap 100.7", or its number alone ("113.6"). */
const PHASE = String.raw`(?:roadmap \d{2,3}(?:\.\d{1,2})?|\d{2,3}\.\d{1,2})`;
const START = String.raw`(^|[.!?)\x60] |\n\n)`;
const capital = (text: string): string => text.charAt(0).toUpperCase() + text.slice(1);

/**
 * 293.7 The contract says which phase of the team's plan each part came
 * with ("Roadmap 118.", "(roadmap 68)", "113.6 In a school…"). The website
 * leaves them out: they mean nothing to the developers who read it.
 */
export function withoutPhases(text: string): string {
  return text
    .replace(new RegExp(String.raw` ?\(${PHASE}\)`, "gi"), "")
    .replace(new RegExp(String.raw`,? ${PHASE}(?=\))`, "gi"), "")
    .replace(new RegExp(String.raw`\(${PHASE}, `, "gi"), "(")
    .replace(new RegExp(String.raw`\b${PHASE}'s `, "gi"), "")
    .replace(new RegExp(String.raw`${START}${PHASE} \(([^()]+)\)\. `, "gi"), (_, start: string, inside: string) => `${start}${capital(inside)}. `)
    .replace(new RegExp(String.raw`${START}${PHASE}[.:,]? (.)`, "gi"), (_, start: string, next: string) => `${start}${next.toUpperCase()}`)
    .replace(new RegExp(String.raw`, ${PHASE} `, "gi"), ", ");
}

function access(operation: Obj, defaultSecurity: unknown): ApiEndpoint["access"] {
  const security = Array.isArray(operation.security) ? operation.security : Array.isArray(defaultSecurity) ? defaultSecurity : [];
  if (security.length === 0) return "public";
  const anonymous = security.some((s) => Object.keys(obj(s)).length === 0);
  return anonymous ? "optional" : "signed-in";
}

export function buildApiReference(contract: unknown): ApiReference {
  const root = obj(contract);
  const info = obj(root.info);
  const tags: ApiTag[] = (Array.isArray(root.tags) ? root.tags : []).map((t) => ({
    name: str(obj(t).name),
    description: withoutPhases(tidy(str(obj(t).description))),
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
      const description = withoutPhases(tidy(str(operation.description)));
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
      const description = withoutPhases(tidy(str(operation.description)));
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
