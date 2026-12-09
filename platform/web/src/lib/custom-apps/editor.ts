import { siteLinkProblem } from "../links/selling";
import { EDITORS } from "./editors.generated";

/**
 * 257 A custom app's editor in Studio: the fields its editor.json declares
 * (custom-apps/<slug>/editor.json, copied by scripts/custom-app-editors.mjs),
 * so each custom app brings its own fields with no platform change. A client
 * changes them in Studio; only what differs from the defaults is saved, and
 * the app reads it live (GET /api/v1/custom-apps/<app>/look). Every default
 * is the app as designed: nothing changed, nothing sent.
 */

export type EditorLang = "en" | "ar" | "tr";
export type Localized = Partial<Record<EditorLang, string>>;

interface FieldBase {
  id: string;
  label: Localized;
  /** "publish": the change shows in the app at once, and on its icon or store listing with the next Publish. */
  note?: "publish";
}

export type EditorField =
  | (FieldBase & { type: "color"; default: string })
  | (FieldBase & { type: "image"; default: string | null })
  | (FieldBase & { type: "text"; localized: true; maxLength: number; long?: boolean; default: Partial<Record<"en" | "ar", string>> })
  | (FieldBase & { type: "toggle"; default: boolean })
  | (FieldBase & { type: "link"; default: string })
  | (FieldBase & { type: "sections"; items: { id: string; label: Localized }[]; default: { id: string; visible: boolean }[] })
  | (FieldBase & { type: "toggles"; items: { id: string; label: Localized }[]; default: Record<string, boolean> })
  | (FieldBase & { type: "links"; items: { id: string; label: Localized; default: string }[] });

export interface EditorGroup {
  id: string;
  title: Localized;
  fields: EditorField[];
}

export interface EditorSchema {
  version: number;
  about?: string;
  groups: EditorGroup[];
}

/** The app languages a text field holds. */
export const TEXT_LANGS = ["en", "ar"] as const;

/** A custom app's editor, or an empty one: every custom app still gets the banner and the live preview. */
export function editorOf(slug: string): EditorSchema {
  return EDITORS[slug] ?? { version: 1, groups: [] };
}

export function editorFields(schema: EditorSchema): EditorField[] {
  return schema.groups.flatMap((g) => g.fields);
}

/** The label in the dashboard's language, else English. */
export function localized(value: Localized, lang: string): string {
  return value[lang as EditorLang] ?? value.en ?? "";
}

/** Every field's default: the app as designed. */
export function editorDefaults(schema: EditorSchema): Record<string, unknown> {
  return Object.fromEntries(editorFields(schema).map((f) => [f.id, f.type === "links" ? Object.fromEntries(f.items.map((i) => [i.id, i.default])) : f.default]));
}

/** The defaults with the client's changes: what Studio shows and the preview draws. */
export function effectiveValues(schema: EditorSchema, changes: Record<string, unknown> | null | undefined): Record<string, unknown> {
  const out = editorDefaults(schema);
  for (const field of editorFields(schema)) {
    const v = changes?.[field.id];
    if (v === undefined) continue;
    if ((field.type === "links" || field.type === "toggles" || field.type === "text") && v && typeof v === "object" && !Array.isArray(v)) {
      out[field.id] = { ...(out[field.id] as object), ...(v as object) };
    } else out[field.id] = v;
  }
  return out;
}

/**
 * A link the app may open: a path on the app's own site, or a full https
 * address on it; never a page that sells, pays or calls (lib/links/selling.ts:
 * in English, Arabic and Turkish, and never a page opened by its number such
 * as `?page_id=` or `?p=`). A bad `%` escape is a problem, never a crash.
 */
export function linkProblem(value: string, siteUrl: string): "site" | "selling" | null {
  return siteLinkProblem(value, siteUrl, { paths: true });
}

/**
 * An uploaded logo: the platform's own address of it (POST in Studio,
 * /api/custom-apps/look/<name>). Its name starts with its app's ID
 * (`<app>_<file>.png`, kept under `custom-app-look/<app>/`), so an app
 * only ever shows its own and its old ones can be found and removed; a
 * name without one is from before (`custom-app-look/<file>.png`).
 */
export const LOOK_IMAGE_NAME = /^(?:[0-9a-f-]{36}_)?[0-9a-f-]{36}\.(png|jpg)$/;
export const LOOK_IMAGE_PREFIX = "custom-app-look/";
export const lookImagePath = (name: string) => `/api/custom-apps/look/${name}`;

/** The app a logo's name ties it to; null for one from before. */
export function lookImageApp(name: string): string | null {
  const at = name.indexOf("_");
  return at > 0 && LOOK_IMAGE_NAME.test(name) ? name.slice(0, at) : null;
}

/** Where a logo is kept: under its app's folder, or (from before) at the top. */
export function lookImageKey(name: string): string {
  const app = lookImageApp(name);
  return app ? `${LOOK_IMAGE_PREFIX}${app}/${name.slice(app.length + 1)}` : `${LOOK_IMAGE_PREFIX}${name}`;
}

/** The folder of an app's logos. */
export const lookImageFolder = (appId: string) => `${LOOK_IMAGE_PREFIX}${appId}/`;

/** The logos (names) the saved changes show. */
export function lookImageNames(schema: EditorSchema, changes: Record<string, unknown> | null | undefined): string[] {
  const names: string[] = [];
  for (const field of editorFields(schema)) {
    const v = changes?.[field.id];
    if (field.type !== "image" || typeof v !== "string") continue;
    const name = v.replace(/^\/api\/custom-apps\/look\//, "");
    if (LOOK_IMAGE_NAME.test(name)) names.push(name);
  }
  return names;
}

/** The app's kept logos (keys under its folder) that its saved changes no longer show. */
export function staleLookImageKeys(appId: string, keys: readonly string[], shown: readonly string[]): string[] {
  const kept = new Set(shown.map(lookImageKey));
  return keys.filter((key) => key.startsWith(lookImageFolder(appId)) && !kept.has(key));
}

export interface LookCheck {
  /** Only what differs from the defaults. */
  changes: Record<string, unknown>;
  /** Field id (or "field.item" / "field.lang") → the problem. */
  errors: Record<string, "invalid" | "tooLong" | "site" | "selling">;
}

const sameJson = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const clean = (s: string) => s.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").trim();

/**
 * Checks a client's values against the editor and keeps only the changes.
 * With `owner`, a logo must be one uploaded for that app (or, from before,
 * the one it already shows).
 */
export function checkLook(schema: EditorSchema, input: Record<string, unknown>, siteUrl: string, owner?: { appId: string; saved?: Record<string, unknown> | null }): LookCheck {
  const changes: Record<string, unknown> = {};
  const errors: LookCheck["errors"] = {};
  for (const field of editorFields(schema)) {
    if (!(field.id in input)) continue;
    const v = input[field.id];
    switch (field.type) {
      case "color": {
        if (typeof v !== "string" || !/^#[0-9a-fA-F]{6}$/.test(v)) errors[field.id] = "invalid";
        else if (v.toUpperCase() !== field.default.toUpperCase()) changes[field.id] = v.toUpperCase();
        break;
      }
      case "image": {
        if (v === null || v === "") break;
        const name = typeof v === "string" ? v.replace(/^\/api\/custom-apps\/look\//, "") : "";
        const ownedBefore = owner && !lookImageApp(name) && owner.saved?.[field.id] === lookImagePath(name);
        if (!LOOK_IMAGE_NAME.test(name) || (owner && lookImageApp(name) !== owner.appId && !ownedBefore)) errors[field.id] = "invalid";
        else changes[field.id] = lookImagePath(name);
        break;
      }
      case "text": {
        if (!v || typeof v !== "object") {
          errors[field.id] = "invalid";
          break;
        }
        const out: Record<string, string> = {};
        for (const lang of TEXT_LANGS) {
          const raw = (v as Record<string, unknown>)[lang];
          if (raw === undefined) continue;
          if (typeof raw !== "string") {
            errors[`${field.id}.${lang}`] = "invalid";
            continue;
          }
          const text = clean(raw);
          if (text.length > field.maxLength) errors[`${field.id}.${lang}`] = "tooLong";
          else if (text !== (field.default[lang] ?? "")) out[lang] = text;
        }
        if (Object.keys(out).length) changes[field.id] = out;
        break;
      }
      case "toggle": {
        if (typeof v !== "boolean") errors[field.id] = "invalid";
        else if (v !== field.default) changes[field.id] = v;
        break;
      }
      case "link": {
        const value = typeof v === "string" ? v.trim() : null;
        if (value === null || value.length > 500) errors[field.id] = "invalid";
        else {
          const problem = linkProblem(value, siteUrl);
          if (problem) errors[field.id] = problem;
          else if (value !== field.default) changes[field.id] = value;
        }
        break;
      }
      case "sections": {
        const ids = field.items.map((i) => i.id);
        if (!Array.isArray(v) || v.length !== ids.length) {
          errors[field.id] = "invalid";
          break;
        }
        const seen = new Set<string>();
        const list = v.map((item) => {
          const row = item as { id?: unknown; visible?: unknown };
          return { id: String(row?.id ?? ""), visible: row?.visible !== false };
        });
        if (list.some((r) => !ids.includes(r.id) || seen.size === seen.add(r.id).size)) errors[field.id] = "invalid";
        else if (!sameJson(list, field.default)) changes[field.id] = list;
        break;
      }
      case "toggles": {
        if (!v || typeof v !== "object" || Array.isArray(v)) {
          errors[field.id] = "invalid";
          break;
        }
        const out: Record<string, boolean> = {};
        for (const item of field.items) {
          const on = (v as Record<string, unknown>)[item.id];
          if (on === undefined) continue;
          if (typeof on !== "boolean") errors[`${field.id}.${item.id}`] = "invalid";
          else if (on !== (field.default[item.id] ?? true)) out[item.id] = on;
        }
        if (Object.keys(out).length) changes[field.id] = out;
        break;
      }
      case "links": {
        if (!v || typeof v !== "object" || Array.isArray(v)) {
          errors[field.id] = "invalid";
          break;
        }
        const out: Record<string, string> = {};
        for (const item of field.items) {
          const raw = (v as Record<string, unknown>)[item.id];
          if (raw === undefined) continue;
          const value = typeof raw === "string" ? raw.trim() : null;
          if (value === null || value.length > 500) {
            errors[`${field.id}.${item.id}`] = "invalid";
            continue;
          }
          // Empty: the page as designed.
          if (!value || value === item.default) continue;
          const problem = linkProblem(value, siteUrl);
          if (problem) errors[`${field.id}.${item.id}`] = problem;
          else out[item.id] = value;
        }
        if (Object.keys(out).length) changes[field.id] = out;
        break;
      }
    }
  }
  return { changes, errors };
}

/**
 * How long the app and the CDN keep the look (GET /api/v1/custom-apps/<app>/look):
 * a saved change is in the app within about a minute and a half, the CDN
 * serving the old one only briefly while it refreshes.
 */
export const LOOK_CACHE = "public, max-age=30, s-maxage=30, stale-while-revalidate=60";

/** The look as the app reads it: the changes, with an uploaded logo's full address. */
export function lookForApp(changes: Record<string, unknown>, platformUrl: string): Record<string, unknown> {
  const out = { ...changes };
  for (const [key, value] of Object.entries(out)) {
    if (typeof value === "string" && value.startsWith("/api/custom-apps/look/")) out[key] = `${platformUrl.replace(/\/+$/, "")}${value}`;
  }
  return out;
}

/** Fields whose change also needs a Publish to show outside the app (its icon, the stores). */
export function needsPublish(schema: EditorSchema, changes: Record<string, unknown>): boolean {
  return editorFields(schema).some((f) => f.note === "publish" && f.id in changes);
}
