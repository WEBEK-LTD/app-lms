import { expect, vi } from "vitest";

/**
 * 315 The Owner API over the dashboard's real server actions, for the tests
 * of what each app type holds (lib/owner/content). Import it first: the
 * actions' store, files and cache are the test's.
 */
export const world: { store: import("@/lib/data/memory").MemoryStore; blobs: Map<string, { data: Buffer; contentType: string }> } = { store: null as never, blobs: new Map() };

vi.mock("@/lib/data", async (real) => ({ ...(await real<object>()), getStore: async () => world.store }));
vi.mock("@/lib/blobs", () => ({
  getBlobStore: () => ({
    put: async (key: string, data: Buffer, contentType: string) => void world.blobs.set(key, { data, contentType }),
    get: async (key: string) => world.blobs.get(key) ?? null,
    delete: async (key: string) => void world.blobs.delete(key),
    list: async (prefix: string) => [...world.blobs.keys()].filter((k) => k.startsWith(prefix)),
  }),
}));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn(), revalidateTag: vi.fn(), updateTag: vi.fn(), unstable_cache: (run: unknown) => run }));
vi.mock("next/server", async (real) => ({ ...(await real<object>()), after: (run: (() => unknown) | Promise<unknown>) => void (typeof run === "function" ? Promise.resolve(run()).catch(() => undefined) : run) }));

import { activateClient } from "@/lib/admin/clients";
import { newApp } from "@/lib/app/setup";
import { registerClient } from "@/lib/auth/accounts";
import { hashPassword } from "@/lib/auth/password";
import { MemoryStore } from "@/lib/data/memory";
import type { App, Client, User } from "@/lib/data/types";
import { handleOwner } from "@/lib/owner/service";
import { expectOwnerContract } from "./owner-contract";
import { dumpPage } from "./content-dump";
import { KEY, NOW, days } from "./helpers";

const SECRET = "test-signing-secret-0123456789abcdef0123456789";
export const PASSWORD = "a-long-owner-password";
/** The smallest PNG there is. */
export const PNG = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==";

export interface Phone {
  user: User;
  client: Client;
  app: App;
  token: string;
  call: (method: string, path: string, options?: { body?: unknown; query?: Record<string, string>; token?: string }) => Promise<{ status: number; body: any }>; // eslint-disable-line @typescript-eslint/no-explicit-any
  /** The form of a new entry (or `item`'s), its values changed, sent back as the phone does. */
  save: (collection: string, values: Record<string, unknown>, options?: { item?: string; parent?: string; rows?: Record<string, unknown[]>; pictures?: Record<string, { kept?: string[]; added?: string[] }> }) => Promise<{ status: number; body: any }>; // eslint-disable-line @typescript-eslint/no-explicit-any
  picture: () => Promise<string>;
}

/** An owner signed in to Yallapp Business with one app of this kind. */
export async function phoneWith(app: Partial<App> & Pick<App, "appType">, language: "en" | "ar" | "tr" = "en", version = "1.1.0"): Promise<Phone> {
  world.store = new MemoryStore();
  world.blobs = new Map();
  const store = world.store;
  const { user, client } = await registerClient(store, { name: "Leyla Kaya", email: "leyla@shop.test", whatsapp: "+905446731942", siteUrl: "", password: null }, NOW);
  await store.updateUser(user.id, { passwordHash: await hashPassword(PASSWORD) }, NOW);
  await activateClient(store, { clientId: client.id, plan: "pro", activeUntil: days(365), paymentNote: "" }, KEY, NOW);
  const full: App = { ...newApp(client.id, null, NOW, app.appType, app.vertical ?? null), backend: "hosted", websiteDoneAt: NOW, ...app };
  await store.createApp(full);
  await activateClient(store, { clientId: client.id, appId: full.id, plan: "pro", activeUntil: days(365), paymentNote: "" }, KEY, NOW);
  const call: Phone["call"] = async (method, path, { body, query = {}, token } = {}) => {
    const result = await handleOwner(
      { store, now: NOW, ip: "198.51.100.7", signingSecret: SECRET, encryptionKey: KEY, baseUrl: "https://yallapp.test", paymentUrls: {}, media: null, mail: async () => undefined },
      { method, path: path.split("/"), query: new URLSearchParams(query), body, token: token ?? auth, acceptLanguage: language },
    );
    const at = /^apps\/[^/]+\/(content.*)$/.exec(path)?.[1];
    // 326 A file isn't JSON.
    if (at && !result.file) {
      const parts = at.split("/");
      const route = `/apps/{app_id}/${parts.map((p, i) => (parts[0] !== "content" ? p : i === 1 ? "{collection}" : i === 3 || i === 5 ? { items: "{item}", actions: "{action}", files: "{file}" }[parts[i - 1]!] : p)).join("/")}`;
      expectOwnerContract(method.toLowerCase(), route, result);
    }
    if (at) dumpPage("owner", language, method, at, query, result);
    return result as { status: number; body: never };
  };
  let auth = "";
  auth = (await call("POST", "auth/sign-in", { body: { email: "leyla@shop.test", password: PASSWORD, device: { name: "Pixel 8", platform: "android", app_version: version } } })).body.access_token;
  expect(auth).toBeTruthy();
  const at = `apps/${full.id}/content`;
  return {
    user,
    client,
    app: full,
    token: auth,
    call,
    save: async (collection, values, { item, parent, rows, pictures } = {}) => {
      const form = await call("GET", `${at}/${collection}/form`, { query: { ...(item ? { item } : {}), ...(parent ? { parent } : {}) } });
      if (form.status !== 200) return form;
      const names = new Set(form.body.fields.flatMap((f: { name: string; type: string; options?: { value: string }[] }) => (f.type === "checks" ? f.options!.map((o) => o.value) : f.type === "place" ? ["lat", "lng"].map((n) => (f.name ? `${f.name}.${n}` : n)) : [f.name])));
      // A value for a field the form doesn't have would be dropped in silence.
      for (const name of Object.keys(values)) expect(names, `${collection} has the field ${name}`).toContain(name);
      const kept = Object.fromEntries(Object.entries(form.body.pictures as Record<string, { id: string }[]>).map(([name, list]) => [name, { kept: list.map((p) => p.id), added: [] as string[] }]));
      const body = { ...(form.body.mark ? { mark: form.body.mark } : {}), values: { ...form.body.values, ...values }, rows: { ...form.body.rows, ...rows }, pictures: { ...kept, ...pictures }, ...(parent ? { parent } : {}) };
      return item ? call("PUT", `${at}/${collection}/items/${item}`, { body }) : call(form.body.single ? "PUT" : "POST", `${at}/${collection}`, { body });
    },
    picture: async () => (await call("POST", `apps/${full.id}/content-pictures`, { body: { content: PNG } })).body.id,
  };
}

/** 326 A file the phone opens (`path` under the app's content, to its name), as text, and the name it is given. */
export async function openedFile(phone: Phone, path: string, query: Record<string, string> = {}): Promise<{ status: number; name: string; type: string; text: string }> {
  const r = (await phone.call("GET", `apps/${phone.app.id}/content/${path}`, { query })) as unknown as { status: number; file?: { name: string; type: string; content: Buffer } };
  return { status: r.status, name: r.file?.name ?? "", type: r.file?.type ?? "", text: r.file?.content.toString("utf8") ?? "" };
}
/** 326 A file chosen on the phone: its ID, for a `file` field. */
export const uploadedFile = async (phone: Phone, name: string, content: string): Promise<string> => (await phone.call("POST", `apps/${phone.app.id}/content-files`, { body: { name, content: Buffer.from(content).toString("base64") } })).body.id;

/** Every text a screen would show, to look for keys of the dictionary that aren't there or words left in English. */
export const textsOf = (body: unknown): string[] => (typeof body === "string" ? [body] : Array.isArray(body) ? body.flatMap(textsOf) : body && typeof body === "object" ? Object.values(body).flatMap(textsOf) : []);
