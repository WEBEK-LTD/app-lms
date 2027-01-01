import { expect } from "vitest";
import { textsOf, world, type Phone } from "./owner-content-kit";
import { arabic } from "./owner-content-stay-checks";

/** 326 What the tests of the app's people share: pressing buttons, files, and opening everything in the three languages. */

/* eslint-disable @typescript-eslint/no-explicit-any */
export interface Hand {
  get: (path: string, query?: Record<string, string>) => Promise<any>;
  page: (collection: string, query?: Record<string, string>) => Promise<any>;
  form: (collection: string, query?: Record<string, string>) => Promise<any>;
  /** Saves a page of settings: the form's own values with these. */
  settle: (collection: string, values: Record<string, unknown>) => Promise<{ status: number; body: any }>;
  /** A button of an entry (`item`), or of the whole. */
  press: (collection: string, action: string, options?: { item?: string; parent?: string; values?: Record<string, unknown> }) => Promise<{ status: number; body: any }>;
  file: (collection: string, name: string, item?: string, query?: Record<string, string>) => Promise<{ name: string; type: string; text: string }>;
  upload: (name: string, content: string) => Promise<string>;
  ids: () => Promise<string[]>;
  /** The app as it is saved now. */
  app: () => Promise<NonNullable<Awaited<ReturnType<typeof world.store.getAppById>>>>;
}

export function handOf(phone: Phone): Hand {
  const at = `apps/${phone.app.id}/content`;
  const get: Hand["get"] = async (path, query = {}) => {
    const r = await phone.call("GET", `${at}/${path}`, { query });
    expect(r.status, `${path}: ${JSON.stringify(r.body)}`).toBe(200);
    return r.body;
  };
  return {
    get,
    page: (collection, query) => get(`${collection}/items/page`, query),
    form: (collection, query) => get(`${collection}/form`, query),
    settle: async (collection, values) => {
      const form = await get(`${collection}/form`);
      const names = form.fields.flatMap((f: any) => (f.type === "checks" ? f.options.map((o: any) => o.value) : [f.name]));
      for (const name of Object.keys(values)) expect(names, `${collection} has the field ${name}`).toContain(name);
      return phone.call("PUT", `${at}/${collection}`, { body: { values: { ...form.values, ...values } } });
    },
    press: (collection, action, { item, parent, values = {} } = {}) => phone.call("POST", `${at}/${collection}${item ? `/items/${item}` : ""}/actions/${action}`, { body: { values, ...(parent ? { parent } : {}) }, query: parent ? { parent } : {} }),
    file: async (collection, name, item, query = {}) => {
      const r = (await phone.call("GET", `${at}/${collection}${item ? `/items/${item}` : ""}/files/${name}`, { query })) as unknown as { status: number; file: { name: string; type: string; content: Buffer } };
      expect(r.status).toBe(200);
      expect(r.file.content.length).toBeGreaterThan(0);
      return { name: r.file.name, type: r.file.type, text: r.file.content.toString("utf8") };
    },
    upload: async (name, content) => (await phone.call("POST", `apps/${phone.app.id}/content-files`, { body: { name, content: Buffer.from(content).toString("base64") } })).body.id,
    ids: async () => (await phone.call("GET", at, { query: { v: "2" } })).body.items.map((i: any) => i.id),
    app: async () => (await world.store.getAppById(phone.app.id))!,
  };
}

/** Opens each collection (list, entries, forms, files) in English, Arabic and Turkish; Arabic screens speak Arabic, but for `names`. */
export async function openAll(phone: Phone, kinds: string[], { names = /^$/, parent = {}, items = {} }: { names?: RegExp; parent?: Record<string, string>; items?: Record<string, string[]> } = {}): Promise<void> {
  const at = `apps/${phone.app.id}/content`;
  for (const language of ["tr", "ar", "en"] as const) {
    await phone.call("PUT", "me/language", { body: { language } });
    const see = (where: string, body: unknown) => {
      expect(textsOf(body).filter((t) => /^(signin|notify|campaigns|inapp|analytics|chat|phone\w+|common|studioKit|samples|school|reports|events|courses)\.[a-zA-Z_.]+$/.test(t)), where).toEqual([]);
      if (language === "ar") arabic(body, names);
    };
    for (const kind of kinds) {
      const query: Record<string, string> = parent[kind] ? { parent: parent[kind] } : {};
      const list = await phone.call("GET", `${at}/${kind}`, { query });
      const one = async (id: string) => {
        const r = await phone.call("GET", `${at}/${kind}/items/${id}`, { query });
        expect(r.status, `${kind}/${id}`).toBe(200);
        see(`${kind}/${id}`, r.body);
        for (const f of r.body.sections.flatMap((s: any) => s.facts)) if (f.file) expect((await phone.call("GET", `${at}/${kind}/items/${id}/files/${f.file}`, { query })).status, `${kind}/${id} ${f.file}`).toBe(200);
        if (r.body.can_edit) see(`${kind}/${id} form`, (await phone.call("GET", `${at}/${kind}/form`, { query: { ...query, item: id } })).body);
      };
      if (list.status === 200) {
        see(kind, list.body);
        for (const f of (list.body.head ?? []).flatMap((s: any) => s.facts)) if (f.file) expect((await phone.call("GET", `${at}/${kind}/files/${f.file}`, { query })).status, `${kind} ${f.file}`).toBe(200);
        if (list.body.add_label) see(`${kind} new`, (await phone.call("GET", `${at}/${kind}/form`, { query })).body);
        for (const id of items[kind] ?? list.body.items.slice(0, 3).map((i: any) => i.id)) await one(id);
        continue;
      }
      const page = await phone.call("GET", `${at}/${kind}/items/page`, { query });
      if (page.status === 200) await one("page");
      else if (items[kind]) for (const id of items[kind]!) await one(id);
      else {
        const form = await phone.call("GET", `${at}/${kind}/form`, { query });
        expect(form.status, kind).toBe(200);
        see(`${kind} form`, form.body);
      }
    }
  }
}
/* eslint-enable @typescript-eslint/no-explicit-any */
