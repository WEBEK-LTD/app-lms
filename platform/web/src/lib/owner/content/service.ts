import { teamCan } from "../../team/permissions";
import type { App } from "../../data/types";
import { assetLink } from "../catalog";
import { bodyObject, invalid, notAllowed, notFound, type OwnerContext, type OwnerResult } from "../http";
import { appScope } from "../sales";
import { COLLECTIONS } from "./collections";
import { collectionsOf } from "./has";
import { forgetPictures, waitingPictures } from "./pictures";
import { runAction } from "./run";
import type { Action, Collection, Content, Detail, Field, Form, Row, Section, Sent } from "./types";

/**
 * 315 `/apps/{app_id}/content…` (docs/api/owner.yaml): what the app holds and
 * what its people send, by collection (collections/), for a phone that draws
 * any of them. The person's permission is the dashboard page's; the changes
 * run the dashboard's own actions, which check it once more.
 */

const PER_PAGE = 30;

function contentOf(owner: OwnerContext, app: App, parent: string | null = null): Content {
  return {
    owner,
    app,
    store: owner.deps.store,
    now: owner.deps.now,
    lang: owner.lang,
    t: owner.t,
    tk: (key) => owner.t(key as Parameters<typeof owner.t>[0]),
    k: owner.k,
    parent,
    asset: (id) => assetLink(owner.deps.baseUrl, id),
  };
}

function open(ctx: OwnerContext, params: Record<string, string>): { c: Content; collection: Collection } {
  const { app } = appScope(ctx, params.app_id);
  const collection = COLLECTIONS.find((x) => x.id === params.collection && x.has(app));
  if (!collection) throw notFound();
  if (!teamCan(ctx.access, collection.permission, app.id)) throw notAllowed();
  const parent = ctx.req.query.get("parent") ?? (typeof (ctx.req.body as { parent?: unknown } | null)?.parent === "string" ? (ctx.req.body as { parent: string }).parent : null);
  return { c: contentOf(ctx, app, parent), collection };
}

/** The app read again: an action may have changed its row (courses and services live there). */
async function fresh(c: Content): Promise<Content> {
  return { ...c, app: (await c.store.getAppById(c.app.id)) ?? c.app };
}

const canWrite = (c: Content) => c.app.movedAt === null || c.app.movedAt === undefined;

/** What the app has, for the person: the phone's menu. */
export async function listCollections(ctx: OwnerContext, params: Record<string, string>): Promise<OwnerResult> {
  const { app } = appScope(ctx, params.app_id);
  const c = contentOf(ctx, app);
  const theirs = COLLECTIONS.filter((x) => !x.parent && x.has(app) && teamCan(ctx.access, x.permission, app.id));
  const shown = await Promise.all(theirs.map((x) => x.shown?.(c) ?? true));
  const items = theirs.filter((_, i) => shown[i]).map((x) => ({ id: x.id, label: x.label(c), icon: x.icon, group: x.group, single: Boolean(x.single), can_add: canWrite(c) && Boolean(x.save && x.addLabel) }));
  return { status: 200, body: { items } };
}

const rowJson = (r: Row) => ({
  id: r.id,
  title: r.title,
  subtitle: r.subtitle || null,
  image_url: r.image ?? null,
  status: r.status ?? null,
  meta: (r.meta ?? []).filter((m): m is string => Boolean(m)),
  waiting: Boolean(r.waiting),
});

const fold = (s: string) => s.normalize("NFKD").replace(/[\u0300-\u036f\u064b-\u0652]/g, "").replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي").toLowerCase();

export async function listItems(ctx: OwnerContext, params: Record<string, string>): Promise<OwnerResult> {
  const { c, collection } = open(ctx, params);
  if (!collection.list && !collection.pages) throw notFound();
  const query = ctx.req.query;
  const filters = (await collection.filters?.(c)) ?? [];
  const filter = query.get("filter");
  if (filter && !filters.some((f) => f.value === filter)) throw invalid({ filter: "The request isn't valid." });
  const page = Math.max(1, Math.min(10_000, Number(query.get("page") ?? 1) || 1));
  const head = {
    page,
    per_page: PER_PAGE,
    label: collection.label(c),
    add_label: canWrite(c) && collection.save && collection.addLabel ? collection.addLabel(c) : null,
    empty: collection.empty?.(c) ?? null,
  };
  if (collection.pages) {
    const search = collection.searches ? (query.get("q") ?? "").trim().slice(0, 100) || null : null;
    const { rows, total } = await collection.pages(c, { filter, search, page, perPage: PER_PAGE });
    return { status: 200, body: { ...head, total, total_pages: Math.max(1, Math.ceil(total / PER_PAGE)), filters: filters.map((f) => ({ ...f, count: null })), can_search: Boolean(collection.searches), can_move: false, items: rows.map(rowJson) } };
  }
  const all = await collection.list!(c);
  const words = fold((query.get("q") ?? "").trim().slice(0, 100)).split(/\s+/).filter(Boolean);
  const found = all.filter((r) => {
    if (filter && !r.filters?.includes(filter)) return false;
    if (!words.length) return true;
    const text = fold([r.title, r.subtitle, ...(r.meta ?? []), ...(r.words ?? [])].filter(Boolean).join(" "));
    return words.every((w) => text.includes(w));
  });
  const items = found.slice((page - 1) * PER_PAGE, page * PER_PAGE);
  return {
    status: 200,
    body: {
      ...head,
      total: found.length,
      total_pages: Math.max(1, Math.ceil(found.length / PER_PAGE)),
      filters: filters.map((f) => ({ ...f, count: all.filter((r) => r.filters?.includes(f.value)).length })),
      can_search: true,
      can_move: canWrite(c) && Boolean(collection.move) && !words.length && !filter,
      items: items.map(rowJson),
    },
  };
}

const sectionJson = (s: Section) => ({
  title: s.title,
  text: s.text || null,
  facts: (s.facts ?? []).flatMap((f) => (f && f.value.trim() ? [{ label: f.label, value: f.value, kind: f.kind ?? "text" }] : [])),
  lines: (s.lines ?? []).map((l) => ({ title: l.title, detail: l.detail || null, amount: l.amount || null, image_url: l.image ?? null })),
});

const actionJson = (a: Action) => ({ id: a.id, label: a.label, tone: a.tone ?? "plain", confirm: a.confirm ?? null, fields: (a.fields ?? []).map(fieldJson), values: a.values ?? {} });

export function fieldJson(f: Field): Record<string, unknown> {
  return {
    name: f.name,
    type: f.type,
    label: f.label,
    hint: f.hint ?? null,
    required: Boolean(f.required),
    section: f.section ?? null,
    options: f.options ?? null,
    max: f.max ?? null,
    unit: f.unit ?? null,
    when: f.when ?? null,
    ordered: Boolean(f.ordered),
    fields: f.fields ? f.fields.map(fieldJson) : null,
  };
}

async function detailJson(c: Content, collection: Collection, id: string) {
  const found = (await collection.detail?.(c, id)) as Detail | null | undefined;
  if (!found) throw notFound();
  const write = canWrite(c);
  const sections = found.sections.map(sectionJson).filter((s) => s.text || s.facts.length || s.lines.length);
  return {
    id,
    title: found.title,
    subtitle: found.subtitle || null,
    image_urls: (found.images ?? []).filter((i): i is string => Boolean(i)),
    status: found.status ?? null,
    link: found.link || null,
    sections,
    actions: write ? (found.actions ?? []).filter((a) => collection.acts?.[a.id] && teamCan(c.owner.access, collection.acts[a.id]!.permission ?? collection.permission, c.app.id)).map(actionJson) : [],
    children: found.children ?? [],
    can_edit: write && Boolean(collection.save && collection.form) && found.canEdit !== false,
    can_delete: write && Boolean(collection.remove) && found.canDelete !== false,
    delete_text: found.deleteText ?? null,
  };
}

export async function getItem(ctx: OwnerContext, params: Record<string, string>): Promise<OwnerResult> {
  const { c, collection } = open(ctx, params);
  return { status: 200, body: await detailJson(c, collection, params.item!) };
}

async function formOf(c: Content, collection: Collection, id: string | null): Promise<Form> {
  const form = collection.save ? await collection.form?.(c, id) : null;
  if (!form) throw notFound();
  return form;
}

/** The form of a new entry, of one there (`item`), or a page of settings, with what is saved in it. */
export async function getForm(ctx: OwnerContext, params: Record<string, string>): Promise<OwnerResult> {
  const { c, collection } = open(ctx, params);
  const id = collection.single ? null : ctx.req.query.get("item");
  if (!id && !collection.single && !collection.addLabel) throw notFound();
  const form = await formOf(c, collection, id);
  return {
    status: 200,
    body: {
      single: Boolean(collection.single),
      title: collection.single ? collection.label(c) : id ? null : (collection.addLabel?.(c) ?? null),
      fields: form.fields.map(fieldJson),
      values: form.values,
      rows: form.rows ?? {},
      pictures: form.pictures ?? {},
    },
  };
}

const strings = (value: unknown, max: number) => (Array.isArray(value) ? value.filter((v): v is string => typeof v === "string").slice(0, max) : []);

/** Only the fields of the form are read, each as text the dashboard's parser checks. */
async function sentOf(ctx: OwnerContext, form: Form): Promise<{ sent: Sent; uploads: string[] }> {
  const body = bodyObject(ctx.req.body);
  const values = bodyObject(body.values);
  const rows = bodyObject(body.rows);
  const pictures = bodyObject(body.pictures);
  const read = (fields: Field[], from: Record<string, unknown>) => {
    const out: Record<string, string> = {};
    for (const f of fields) {
      if (f.type === "rows" || f.type === "pictures") continue;
      const names = f.type === "checks" ? (f.options ?? []).map((o) => o.value) : f.type === "place" ? ["lat", "lng"].map((n) => (f.name ? `${f.name}.${n}` : n)) : [f.name];
      for (const name of names) {
        const value = from[name];
        const text = value === true ? "on" : typeof value === "string" ? value : typeof value === "number" ? String(value) : "";
        if (text.length > 200_000) throw invalid({ [name]: "The request is too large." });
        out[name] = text;
      }
    }
    return out;
  };
  const sent: Sent = { values: read(form.fields, values), rows: {}, pictures: {} };
  const uploads: string[] = [];
  for (const f of form.fields) {
    if (f.type === "rows") sent.rows[f.name] = (Array.isArray(rows[f.name]) ? (rows[f.name] as unknown[]) : []).slice(0, f.max ?? 200).map((r) => ({ ...(typeof (r as { id?: unknown })?.id === "string" ? { id: (r as { id: string }).id } : {}), ...read(f.fields ?? [], bodyObject(r)) }));
    if (f.type === "pictures") {
      const p = bodyObject(pictures[f.name]);
      const added = strings(p.added, f.max ?? 30);
      const there = new Set((form.pictures?.[f.name] ?? []).map((x) => x.id));
      sent.pictures[f.name] = { kept: strings(p.kept, 200).filter((id) => there.has(id)), added: await waitingPictures(ctx, added) };
      uploads.push(...added);
    }
  }
  return { sent, uploads };
}

function dataOf(sent: Sent, id: string | null, parent: string | null): FormData {
  const data = new FormData();
  if (id) data.set("id", id);
  if (parent) data.set("parent", parent);
  // An unticked box isn't in a browser's form.
  for (const [name, value] of Object.entries(sent.values)) data.set(name, value);
  return data;
}

async function saved(ctx: OwnerContext, params: Record<string, string>, id: string | null): Promise<OwnerResult> {
  const { c, collection } = open(ctx, params);
  if (!collection.save) throw notFound();
  const form = await formOf(c, collection, id);
  const { sent, uploads } = await sentOf(ctx, form);
  const switches = new Set(form.fields.flatMap((f) => (f.type === "switch" ? [f.name] : f.type === "checks" ? (f.options ?? []).map((o) => o.value) : [])));
  for (const name of switches) if (sent.values[name] !== "on") delete sent.values[name];
  const data = dataOf(sent, id, c.parent);
  await collection.save.data?.(c, sent, id, data);
  const before = id || collection.single ? null : new Set(((await collection.list?.(c)) ?? []).map((r) => r.id));
  const ran = await runAction(ctx, c.app, collection.save.action, data);
  await forgetPictures(ctx, uploads);
  if (collection.single) return { status: 200, body: { id: null, message: ran.message ? ctx.k(ran.message) : null } };
  // A new entry's own ID, for the phone to open it.
  let made = id;
  if (!made) made = ((await collection.list?.(await fresh(c))) ?? []).find((r) => !before!.has(r.id))?.id ?? null;
  return { status: id ? 200 : 201, body: { id: made, message: ran.message ? ctx.k(ran.message) : null } };
}

export const createItem = (ctx: OwnerContext, params: Record<string, string>) => saved(ctx, params, null);
export const updateItem = (ctx: OwnerContext, params: Record<string, string>) => saved(ctx, params, params.item!);
/** A page of settings. */
export const saveSingle = (ctx: OwnerContext, params: Record<string, string>) => {
  if (!open(ctx, params).collection.single) throw notFound();
  return saved(ctx, params, null);
};

export async function deleteItem(ctx: OwnerContext, params: Record<string, string>): Promise<OwnerResult> {
  const { c, collection } = open(ctx, params);
  if (!collection.remove) throw notFound();
  const data = new FormData();
  data.set("id", params.item!);
  if (c.parent) data.set("parent", c.parent);
  // Only what is there can be deleted: the action says nothing when it isn't.
  if (collection.detail) {
    const there = await collection.detail(c, params.item!);
    if (!there) throw notFound();
    // Nor what the dashboard's page doesn't offer to delete.
    if (there.canDelete === false) throw notAllowed();
  }
  collection.remove.data?.(c, params.item!, data);
  await runAction(ctx, c.app, collection.remove.action, data);
  return { status: 204 };
}

export async function actOnItem(ctx: OwnerContext, params: Record<string, string>): Promise<OwnerResult> {
  const { c, collection } = open(ctx, params);
  const act = collection.acts?.[params.action!];
  const detail = act ? await collection.detail?.(c, params.item!) : null;
  // Only a button its page shows now.
  const shown = detail?.actions?.find((a) => a.id === params.action);
  if (!act || !shown) throw notFound();
  if (act.permission && !teamCan(ctx.access, act.permission, c.app.id)) throw notAllowed();
  const { sent } = await sentOf(ctx, { fields: shown.fields ?? [], values: {} });
  const data = dataOf(sent, params.item!, c.parent);
  for (const f of shown.fields ?? []) if (f.type === "switch" && sent.values[f.name] !== "on") data.delete(f.name);
  act.data?.(c, params.item!, sent.values, data);
  const ran = await runAction(ctx, c.app, act.action, data);
  const after = await fresh(c);
  const still = await collection.detail?.(after, params.item!);
  return { status: 200, body: { message: ran.message ? ctx.k(ran.message) : null, item: still ? await detailJson(after, collection, params.item!) : null } };
}

export async function moveItem(ctx: OwnerContext, params: Record<string, string>): Promise<OwnerResult> {
  const { c, collection } = open(ctx, params);
  const step = bodyObject(ctx.req.body).step;
  if (!collection.move) throw notFound();
  if (step !== "up" && step !== "down") throw invalid({ step: "The request isn't valid." });
  const data = new FormData();
  data.set("id", params.item!);
  data.set("step", step);
  if (c.parent) data.set("parent", c.parent);
  collection.move.data?.(c, params.item!, step, data);
  await runAction(ctx, c.app, collection.move.action, data);
  return { status: 204 };
}
