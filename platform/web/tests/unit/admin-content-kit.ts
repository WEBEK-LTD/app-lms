import { expect, vi } from "vitest";

/**
 * 326 The team's phone for the tests of the admin inside Yallapp Business
 * (lib/staff/content): one person of the team with a role, the whole answer
 * of each page, and a walk that opens everything a collection has in three
 * languages.
 */

const holder = vi.hoisted(() => ({ store: null as unknown, staff: null as unknown, blobs: new Map<string, { data: Buffer; contentType: string }>(), after: [] as (() => unknown)[] }));
vi.mock("@/lib/data", () => ({ getStore: async () => holder.store, storeNow: () => holder.store }));
vi.mock("@/lib/staff/store/server", () => ({ getStaffStore: async () => holder.staff }));
vi.mock("@/lib/blobs", () => ({
  getBlobStore: () => ({
    put: async (key: string, data: Buffer, contentType: string) => void holder.blobs.set(key, { data, contentType }),
    get: async (key: string) => holder.blobs.get(key) ?? null,
    delete: async (key: string) => void holder.blobs.delete(key),
    list: async (prefix: string) => [...holder.blobs.keys()].filter((key) => key.startsWith(prefix)),
  }),
}));
vi.mock("next/cache", () => ({ revalidatePath: () => undefined, revalidateTag: () => undefined, updateTag: () => undefined, refresh: () => undefined, unstable_cache: (run: unknown) => run }));
vi.mock("next/server", async (original) => ({ ...(await original<object>()), after: (run: () => unknown) => void holder.after.push(run) }));
vi.mock("next/headers", () => ({
  headers: async () => new Headers({ "x-forwarded-for": "198.51.100.7", host: "yallapp.test" }),
  cookies: async () => ({ get: () => undefined, getAll: () => [], has: () => false, set: () => undefined, delete: () => undefined }),
}));
vi.mock("react", async (original) => ({ ...(await original<object>()), cache: (run: unknown) => run }));

import type { AdminRole } from "@/lib/admin/permissions";
import { newId } from "@/lib/crypto/tokens";
import { MemoryStore } from "@/lib/data/memory";
import type { User } from "@/lib/data/types";
import type { OwnerDeps } from "@/lib/owner/http";
import { handleOwner } from "@/lib/owner/service";
import { clearPlatformSettingsCache } from "@/lib/settings/platform";
import { createStaffAccess } from "@/lib/staff/tokens";
import { MemoryStaffStore } from "@/lib/staff/store/memory";
import { dumpPage } from "./content-dump";
import { KEY } from "./helpers";
import { expectOwnerContract } from "./owner-contract";
// The collections are read when first asked for: here before the tests, not on the first one's time.
import "@/lib/staff/content/service";

const SECRET = "test-signing-secret-0123456789abcdef0123456789";
type Lang = "en" | "ar" | "tr" | "de";
/* eslint-disable @typescript-eslint/no-explicit-any */

export interface Team {
  store: MemoryStore;
  staff: MemoryStaffStore;
  user: User;
  /** Everything an action left for after the answer. */
  settle: () => Promise<void>;
  /** The phone's language from here. */
  speak: (lang: Lang) => void;
  call: (method: string, path: string, options?: { body?: unknown; query?: Record<string, string> }) => Promise<{ status: number; body: any; file?: { name: string; type: string; content: Buffer } }>;
  menu: () => Promise<{ groups: { id: string; label: string }[]; items: any[] }>;
  list: (kind: string, query?: Record<string, string>) => Promise<any>;
  item: (kind: string, id?: string, query?: Record<string, string>) => Promise<any>;
  form: (kind: string, query?: Record<string, string>) => Promise<any>;
  /** The form as it is with these changed: a new entry, `item`, or a page of settings. */
  save: (kind: string, values: Record<string, unknown>, options?: { item?: string; single?: boolean; parent?: string; rows?: Record<string, unknown>; pictures?: Record<string, { kept?: string[]; added?: string[] }>; picks?: Record<string, string> }) => Promise<{ status: number; body: any }>;
  remove: (kind: string, id: string, query?: Record<string, string>) => Promise<{ status: number; body: any }>;
  /** A button: of an entry (`id`), or of the list or the form. */
  act: (kind: string, action: string, options?: { id?: string; values?: Record<string, unknown>; rows?: unknown; items?: string[]; of?: string; parent?: string; picks?: Record<string, string>; pictures?: unknown }) => Promise<{ status: number; body: any }>;
  /** A file sent for a `file` field: its ID is the field's value. */
  upload: (name: string, content: string | Buffer) => Promise<string>;
  picture: () => Promise<string>;
}

const PNG = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==", "base64");

/** A person of the team with a role, on their phone. `SUPER_ADMIN_EMAILS` makes the owner. */
export async function teamWith(role: AdminRole = "owner", now = new Date()): Promise<Team> {
  const store = new MemoryStore();
  const staff = new MemoryStaffStore();
  holder.store = store;
  holder.staff = staff;
  holder.blobs.clear();
  holder.after.length = 0;
  clearPlatformSettingsCache();
  vi.stubEnv("SUPER_ADMIN_EMAILS", "boss@yallapp.test");
  vi.stubEnv("APP_URL", "https://yallapp.test");
  vi.stubEnv("ENCRYPTION_KEY", KEY.toString("base64"));
  vi.stubEnv("SIGNING_SECRET", SECRET);
  const user = await store.createUser({ email: role === "owner" ? "boss@yallapp.test" : `${role}@yallapp.test`, name: "Mona Team", passwordHash: "x", now });
  if (role !== "owner") await store.saveAdminMember({ userId: user.id, role, addedBy: null, addedAt: now } as never);
  const id = newId();
  await staff.createDevice({ id, userId: user.id, name: "Phone", platform: "ios", appVersion: "1.1.0", language: null, refreshHash: "r", refreshExpiresAt: new Date(now.getTime() + 86_400_000), sessionVersion: user.sessionVersion, pushToken: null, pushProvider: "none" as never, push: null, createdAt: now, lastSeenAt: now });
  let lang: Lang = "en";
  const deps = (): OwnerDeps => ({ store, staff, now, ip: "198.51.100.7", signingSecret: SECRET, encryptionKey: KEY, baseUrl: "https://yallapp.test", paymentUrls: {}, media: null, mail: async () => undefined });
  const call: Team["call"] = async (method, path, { body, query = {} } = {}) => {
    const token = createStaffAccess(id, SECRET, now);
    const result = await handleOwner(deps(), { method, path: `staff/${path}`.split("/").map(decodeURIComponent), query: new URLSearchParams(query), body: body === undefined ? undefined : JSON.parse(JSON.stringify(body)), token: token.token, acceptLanguage: lang });
    // A client's app has the same paths under its own address.
    const inApp = /^apps\/[^/]+\/(content.*)$/.exec(path)?.[1];
    const parts = (inApp ?? path).split("/").map((p, i, all) => (all[0] !== "content" ? p : i === 1 ? "{collection}" : i === 3 ? (all[2] === "items" ? "{item}" : all[2] === "actions" ? "{action}" : "{file}") : i === 5 ? (all[4] === "actions" ? "{action}" : "{file}") : p));
    if (parts[0]!.startsWith("content") && !result.file) expectOwnerContract(method, `/staff/${inApp ? "apps/{app_id}/" : ""}${parts.join("/")}`, result);
    dumpPage("team", lang, method, path, query, result);
    return { status: result.status, body: result.body as any, file: result.file };
  };
  const good = async (path: string, query?: Record<string, string>) => {
    const r = await call("GET", path, { query });
    expect(r.status, `GET ${path} ${JSON.stringify(query ?? {})}: ${JSON.stringify(r.body)}`).toBe(200);
    return r.body;
  };
  const at = (kind: string, item?: string) => `content/${kind}${item === undefined ? "" : `/items/${encodeURIComponent(item)}`}`;
  const form: Team["form"] = (kind, query) => good(`${at(kind)}/form`, query);
  return {
    store,
    staff,
    user,
    settle: async () => {
      while (holder.after.length) await holder.after.shift()!();
    },
    speak: (to) => void (lang = to),
    call,
    menu: () => good("content", { v: "2" }),
    list: (kind, query) => good(at(kind), query),
    item: (kind, item = "page", query) => good(at(kind, item), query),
    form,
    save: async (kind, values, { item, single, parent, rows, pictures, picks } = {}) => {
      const f = await form(kind, { ...(item ? { item } : {}), ...(parent ? { parent } : {}), ...Object.fromEntries(Object.entries(picks ?? {}).map(([k, v]) => [`pick.${k}`, v])) });
      const keep = Object.fromEntries(Object.entries(f.pictures as Record<string, { id: string }[]>).map(([name, list]) => [name, { kept: list.map((p) => p.id), added: [] }]));
      return call(item || single ? "PUT" : "POST", at(kind, item), { body: { values: { ...f.values, ...values }, rows: { ...f.rows, ...rows }, pictures: { ...keep, ...pictures }, parent, picks } });
    },
    remove: (kind, item, query) => call("DELETE", at(kind, item), { query }),
    act: (kind, action, { id: item, ...body } = {}) => call("POST", `${at(kind, item)}/actions/${action}`, { body, ...(body.parent ? { query: { parent: body.parent } } : {}) }),
    upload: async (name, content) => {
      const r = await call("POST", "content-files", { body: { name, content: Buffer.from(content as string).toString("base64") } });
      expect(r.status, JSON.stringify(r.body)).toBe(201);
      return r.body.id;
    },
    picture: async () => (await call("POST", "content-pictures", { body: { content: PNG.toString("base64") } })).body.id,
  };
}

/** Every text in an answer, wherever it is. */
export const textsOf = (value: unknown): string[] => (typeof value === "string" ? [value] : Array.isArray(value) ? value.flatMap(textsOf) : value && typeof value === "object" ? Object.values(value).flatMap(textsOf) : []);

const ARABIC = /[\u0600-\u06ff]/;
/** What may stand in Latin letters on an Arabic screen: names, codes, addresses, numbers. */
const latin = (text: string, allowed: readonly (string | RegExp)[]) => !/[a-z]{3,}/i.test(text) || allowed.some((a) => (typeof a === "string" ? a === text : a.test(text)));

/**
 * Opens all a collection has (its list with every filter, its first entries,
 * the forms, each file) in three languages: nothing fails, and the words the
 * screen itself says (names of fields, sections, buttons, columns) are
 * Arabic in Arabic. `names`: what rightly stays Latin there (WhatsApp, SEO).
 */
export async function walk(team: Team, kinds: string[], { names = [], parent = {}, items = {} }: { names?: (string | RegExp)[]; parent?: Record<string, string>; items?: Record<string, string[]> } = {}): Promise<void> {
  const wrong: string[] = [];
  const labelled = (where: string, x: any): void => {
    const check = (what: string, text: unknown) => {
      if (typeof text === "string" && text && !ARABIC.test(text) && !latin(text, names)) wrong.push(`${where} ${what}: ${text}`);
    };
    const form = (fields: any[]) => {
      for (const f of fields) {
        for (const part of ["label", "section", "hint"]) check(`field ${f.name} ${part}`, f[part]);
        for (const option of f.options ?? []) check(`option ${f.name}=${option.value}`, option.label);
        if (f.fields) form(f.fields);
      }
    };
    const actions = (list: any[]) => {
      for (const a of list ?? []) {
        check(`button ${a.id}`, a.label);
        check(`question ${a.id}`, a.confirm);
        form(a.fields ?? []);
      }
    };
    const sections = (list: any[]) => {
      for (const s of list ?? []) {
        check("section", s.title);
        for (const f of s.facts ?? []) check("fact", f.label);
        for (const t of s.tiles ?? []) check("tile", t.label);
        for (const col of s.table?.columns ?? []) check("column", col.label);
        for (const one of s.chart?.series ?? []) check("series", one.name);
        actions(s.actions);
      }
    };
    for (const part of ["label", "add_label", "empty"]) check(part, x[part]);
    for (const f of x.filters ?? []) check(`filter ${f.value}`, f.label);
    for (const p of x.picks ?? []) {
      check(`pick ${p.name}`, p.label);
      for (const option of p.options) check(`pick ${p.name}=${option.value}`, option.label);
    }
    for (const c of x.children ?? []) check("child", c.label);
    if (x.fields) form(x.fields);
    sections(x.sections);
    sections(x.head);
    actions(x.actions);
    actions(x.tools);
    actions(x.bulk);
  };
  for (const lang of ["en", "ar", "tr"] as const) {
    team.speak(lang);
    const see = (where: string, x: any) => void (lang === "ar" && labelled(where, x));
    const { items: menu } = await team.menu();
    for (const kind of kinds) {
      const up: Record<string, string> = parent[kind] ? { parent: parent[kind] } : {};
      const entry = menu.find((i) => i.id === kind);
      if (entry) see(`${kind} menu`, entry);
      if (entry?.single) {
        see(`${kind} form`, await team.form(kind, up));
        continue;
      }
      if (entry?.page) {
        see(`${kind} page`, await team.item(kind, "page", up));
        continue;
      }
      const opened = await team.call("GET", `content/${kind}`, { query: up });
      if (opened.status === 200) {
        see(`${kind} list`, opened.body);
        for (const f of opened.body.filters) await team.list(kind, { ...up, filter: f.value });
        if (opened.body.can_search) await team.list(kind, { ...up, q: "zz" });
        if (opened.body.add_label) see(`${kind} new`, await team.form(kind, up));
      } else if (opened.status !== 404) wrong.push(`${kind}: the list answers ${opened.status}`);
      const ids = items[kind] ?? (opened.status === 200 ? opened.body.items.filter((i: any) => !i.to).slice(0, 3).map((i: any) => i.id) : []);
      for (const id of ids) {
        const x = await team.item(kind, id, up);
        see(`${kind}/${id}`, x);
        if (x.can_edit) see(`${kind}/${id} form`, await team.form(kind, { ...up, item: id }));
        for (const f of x.sections.flatMap((s: any) => s.facts)) {
          if (!f.file) continue;
          const file = await team.call("GET", `content/${kind}/items/${encodeURIComponent(id)}/files/${f.file}`, { query: up });
          if (file.status !== 200 || !file.file?.content.length) wrong.push(`${kind}/${id} file ${f.file}: ${file.status}`);
        }
      }
    }
  }
  team.speak("en");
  expect(wrong).toEqual([]);
}
