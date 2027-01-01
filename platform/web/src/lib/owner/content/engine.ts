import { bodyObject, invalid, notAllowed, notFound, type OwnerRequest, type OwnerResult } from "../http";
import { parseMarkdown, type Block, type Inline } from "../../content/markdown";
import type { Ran } from "./run";
import type { Act, Action, Base, Collection, Detail, Field, Form, Pick, Row, Runs, Section, Sent, To } from "./types";

/**
 * 315 The collections as the phone reads and changes them; 326 the same for
 * the owner's (service.ts) and the team's (lib/staff/content/service.ts):
 * each gives who asks (`Host`), and what is allowed is asked of it.
 */

const PER_PAGE = 30;
/** A list, or a page of settings, acted on as a whole. */
export const WHOLE = "page";

export interface Host<C extends Base, P, W> {
  who: W;
  req: OwnerRequest;
  c: C;
  collections: Collection<C, P, W>[];
  may: (permission: P) => boolean;
  /** An app from before 326: a field it can't draw would be an empty box for text. */
  old?: boolean;
  /** Nothing can be changed there (an app that moved to another account). */
  closed: boolean;
  run: (action: Runs<W>, data: FormData) => Promise<Ran>;
  /** What the phone sent before the form, by its IDs (pictures.ts). */
  waiting: (ids: readonly string[]) => Promise<File[]>;
  forget: (ids: readonly string[]) => Promise<void>;
  /** Read again after a change. */
  fresh: (c: C) => Promise<C>;
}

interface Opened<C extends Base, P, W> {
  h: Host<C, P, W>;
  c: C;
  x: Collection<C, P, W>;
  picks: Pick[];
  /** 326 Where what it changes stands now (`mark`), for what is read. */
  mark: string | null;
}

async function open<C extends Base, P, W>(h: Host<C, P, W>, id: string | undefined, item?: string): Promise<Opened<C, P, W>> {
  const x = h.collections.find((one) => one.id === id);
  if (!x) throw notFound();
  if (!h.may(x.permission)) throw notAllowed();
  // A page is the only one of its kind.
  if (x.page && item !== undefined && item !== WHOLE) throw notFound();
  const body = h.req.body && typeof h.req.body === "object" && !Array.isArray(h.req.body) ? (h.req.body as Record<string, unknown>) : {};
  const parent = h.req.query.get("parent") ?? (typeof body.parent === "string" ? body.parent : null);
  const sent = bodyObject(body.picks);
  const raw: Record<string, string> = {};
  for (const [name, value] of h.req.query) if (name.startsWith("pick.")) raw[name.slice(5)] = value.slice(0, 200);
  for (const [name, value] of Object.entries(sent)) if (typeof value === "string") raw[name] = value.slice(0, 200);
  const c: C = { ...h.c, parent, picked: raw };
  // A choice that isn't there any more starts where the page does.
  const picks = ((await x.picks?.(c)) ?? []).map((p) => {
    const value = raw[p.name];
    const good = value !== undefined && (p.type === "date" ? value === "" || /^\d{4}-\d{2}-\d{2}$/.test(value) : p.options?.some((o) => o.value === value));
    return good ? { ...p, value } : p;
  });
  const chosen = { ...c, picked: Object.fromEntries(picks.map((p) => [p.name, p.value])) };
  return { h, x, picks, c: chosen, mark: h.req.method === "GET" ? ((await x.mark?.(chosen)) ?? null) : null };
}

const mayChange = <C extends Base, P, W>({ h, x }: { h: Host<C, P, W>; x: Collection<C, P, W> }, act?: Act<C, P, W>) => !h.closed && h.may(act?.permission ?? x.change ?? x.permission);

/** The phone's menu: what the person reaches, in the collections' order. */
export async function menuOf<C extends Base, P, W>(h: Host<C, P, W>, collections: Collection<C, P, W>[]): Promise<Record<string, unknown>[]> {
  // 326 An app from before pages asks without `v`: it opens those on the website.
  const modern = Number(h.req.query.get("v") ?? 1) >= 2;
  const theirs = collections.filter((x) => !x.parent && x.listed !== false && h.may(x.permission) && (modern || !(x.page || x.modern)));
  const shown = await Promise.all(theirs.map((x) => x.shown?.(h.c) ?? true));
  const listed = theirs.filter((_, i) => shown[i]);
  const waits = modern ? await Promise.all(listed.map((x) => x.waits?.(h.c) ?? 0)) : [];
  return listed.map((x, i) => ({
    id: x.id,
    label: x.label(h.c),
    icon: x.icon,
    group: x.group,
    single: Boolean(x.single),
    can_add: mayChange({ h, x }) && Boolean(x.save && x.addLabel),
    ...some({ count: waits[i] || null, read_only: (!h.closed && x.change !== undefined && !h.may(x.change)) || null, page: x.page || null }),
  }));
}

/** Where a touch goes, and as what it opens there; null when the person may not open it. */
type Finds = (to: To | undefined) => Record<string, unknown> | null;
const finds = <C extends Base, P, W>(h: Host<C, P, W>): Finds => (to) => {
  const there = to && h.collections.find((one) => one.id === to.collection);
  if (!there || !h.may(there.permission)) return null;
  return { collection: to.collection, as: there.single ? "single" : there.page || to.item ? "item" : "list", item: to.item ?? (there.page ? WHOLE : null), parent: to.parent ?? null, picks: to.picks ?? {}, filter: to.filter ?? null };
};

/** What an app from before 326 doesn't know is only sent when there is some. */
const some = <T extends Record<string, unknown>>(extra: T): Partial<T> => Object.fromEntries(Object.entries(extra).filter(([, v]) => v !== null && v !== undefined && !(Array.isArray(v) && !v.length))) as Partial<T>;

const rowJson = (toJson: Finds) => (r: Row) => ({
  id: r.id,
  title: r.title,
  subtitle: r.subtitle || null,
  image_url: r.image ?? null,
  status: r.status ?? null,
  meta: (r.meta ?? []).filter((m): m is string => Boolean(m)),
  waiting: Boolean(r.waiting),
  ...some({ to: toJson(r.to), icon: r.icon }),
});

const kept = <T>(list: (T | null | undefined | false)[] | undefined): T[] => (list ?? []).filter((x): x is T => Boolean(x));

/** The blocks of a Markdown text, its links made for the phone: `content:<collection>/<item>` stays in the app. */
function richOf(source: string, toJson: Finds, link: (path: string) => string): Block[] {
  const at = (href: string): string | null => {
    if (href.startsWith("#")) return null;
    if (!href.startsWith("/")) return href;
    const [, doc] = /^\/(?:ar\/|tr\/)?docs\/([a-z0-9-]+)/.exec(href) ?? [];
    const page = doc ? "help" : /^\/(?:ar\/|tr\/)?(terms|privacy|refund)(?:[?#]|$)/.exec(href)?.[1];
    return page && toJson({ collection: page }) ? `content:${page}/${doc ?? WHOLE}` : link(href);
  };
  const inline = (list: Inline[]): Inline[] =>
    list.flatMap((n): Inline[] => {
      if (n.t === "link") {
        const href = at(n.href);
        return href ? [{ ...n, href, c: inline(n.c) }] : inline(n.c);
      }
      return ["c" in n ? { ...n, c: inline(n.c) } : n];
    });
  const block = (b: Block): Block => (b.t === "p" || b.t === "h" ? { ...b, c: inline(b.c) } : b.t === "ul" || b.t === "ol" ? { ...b, items: b.items.map(inline) } : b.t === "quote" ? { ...b, blocks: b.blocks.map(block) } : b);
  return parseMarkdown(source).map(block);
}

const sectionJson = (s: Section, toJson: Finds, link: (path: string) => string, actions: (list: Action[]) => unknown[]) => ({
  title: s.title,
  text: s.text || null,
  facts: kept(s.facts).flatMap((f) => (f.value.trim() ? [{ label: f.label, value: f.value, kind: f.file ? "file" : (f.kind ?? "text"), ...some({ to: toJson(f.to), file: f.file, shown: f.shown, tone: f.tone }) }] : [])),
  lines: (s.lines ?? []).map((l) => ({ title: l.title, detail: l.detail || null, amount: l.amount || null, image_url: l.image ?? null, ...some({ status: l.status, to: toJson(l.to) }) })),
  ...some({
    tone: s.tone,
    tiles: (s.tiles ?? []).map((t) => ({ label: t.label, value: t.value, ...some({ detail: t.detail || null, change: t.change || null, tone: t.tone, to: toJson(t.to) }) })),
    chart: s.chart && s.chart.labels.length ? { kind: s.chart.kind, labels: s.chart.labels, series: s.chart.series.map((x) => ({ name: x.name, values: x.values, ...some({ texts: x.texts }) })) } : null,
    table: s.table && s.table.rows.length ? { columns: s.table.columns.map((x) => ({ label: x.label, number: Boolean(x.number) })), rows: s.table.rows.map((r) => ({ cells: r.cells.map((cell) => cell ?? ""), ...some({ tone: r.tone, to: toJson(r.to) }) })) } : null,
    rich: s.markdown ? richOf(s.markdown, toJson, link) : null,
    html: s.html || null,
    image_urls: kept(s.images),
    actions: actions(kept(s.actions)),
  }),
});

const says = (s: ReturnType<typeof sectionJson>) => Boolean(s.text || s.facts.length || s.lines.length || s.tiles || s.chart || s.table || s.rich || s.html || s.image_urls || s.actions);

/** What a form starts with, whatever a collection put there: a secret is typed, never shown again. */
const startsWith = (fields: readonly Field[], values: Record<string, string>) => {
  const secret = fields.filter((f) => f.type === "secret" && values[f.name]);
  return secret.length ? { ...values, ...Object.fromEntries(secret.map((f) => [f.name, ""])) } : values;
};
const actionJson = <C extends Base, P, W>({ h, mark }: Opened<C, P, W>, toJson: Finds = finds(h)) => (a: Action) => ({ id: a.id, label: a.label, tone: a.tone ?? "plain", confirm: a.confirm ?? null, fields: (a.fields ?? []).map(fieldJson(toJson)), values: startsWith(a.fields ?? [], a.values ?? {}), ...some({ rows: a.rows, pictures: a.pictures, with_form: a.withForm || null, mark: a.fields?.length ? mark : null }) });

const pickJson = (p: Pick) => ({ name: p.name, label: p.label, type: p.type ?? "select", options: p.options ?? [], value: p.value });

const fieldJson = (toJson: Finds) => (f: Field): Record<string, unknown> => ({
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
  fields: f.fields ? f.fields.map(fieldJson(toJson)) : null,
  ...some({ from: toJson(f.from), accept: f.accept }),
});

/** The buttons there is work behind, and that the person may press. */
const allowed = <C extends Base, P, W>(o: Opened<C, P, W>, list: Action[]) => list.filter((a) => o.x.acts?.[a.id] && mayChange(o, o.x.acts[a.id]));
const toolsOf = async <C extends Base, P, W>(o: Opened<C, P, W>) => allowed(o, kept(await o.x.tools?.(o.c)));
const drawn = <C extends Base, P, W>(o: Opened<C, P, W>, sections: Section[]) => sections.map((s) => sectionJson(s, finds(o.h), o.c.link, (list) => allowed(o, list).map(actionJson(o)))).filter(says);

const fold = (s: string) => s.normalize("NFKD").replace(/[\u0300-\u036f\u064b-\u0652]/g, "").replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي").toLowerCase();

export async function listItems<C extends Base, P, W>(h: Host<C, P, W>, params: Record<string, string>): Promise<OwnerResult> {
  const o = await open(h, params.collection, params.item);
  const { c, x } = o;
  if (!x.list && !x.pages) throw notFound();
  const query = h.req.query;
  const filters = (await x.filters?.(c)) ?? [];
  const filter = query.get("filter");
  if (filter && !filters.some((f) => f.value === filter)) throw invalid({ filter: "The request isn't valid." });
  const page = Math.max(1, Math.min(10_000, Number(query.get("page") ?? 1) || 1));
  const write = mayChange(o);
  const head = {
    page,
    per_page: PER_PAGE,
    label: x.label(c),
    icon: x.icon,
    add_label: write && x.save && x.addLabel ? x.addLabel(c) : null,
    empty: x.empty?.(c) ?? null,
    ...some({
      picks: o.picks.map(pickJson),
      head: page === 1 && x.head ? drawn(o, await x.head(c)) : [],
      // What works on a form's words belongs to the form.
      tools: page === 1 ? (await toolsOf(o)).filter((a) => !a.withForm).map(actionJson(o)) : [],
      bulk: allowed(o, x.bulk?.(c) ?? []).map(actionJson(o)),
    }),
  };
  if (x.pages) {
    const search = x.searches ? (query.get("q") ?? "").trim().slice(0, 100) || null : null;
    const { rows, total } = await x.pages(c, { filter, search, page, perPage: PER_PAGE });
    return { status: 200, body: { ...head, total, total_pages: Math.max(1, Math.ceil(total / PER_PAGE)), filters: filters.map((f) => ({ ...f, count: null })), can_search: Boolean(x.searches), can_move: false, items: rows.map(rowJson(finds(h))) } };
  }
  const all = await x.list!(c);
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
      can_move: write && Boolean(x.move) && !words.length && !filter,
      items: items.map(rowJson(finds(h))),
    },
  };
}

async function detailJson<C extends Base, P, W>(o: Opened<C, P, W>, id: string) {
  const { c, x } = o;
  const found = (await x.detail?.(c, id)) as Detail | null | undefined;
  if (!found) throw notFound();
  const write = mayChange(o);
  return {
    id,
    label: x.label(c),
    title: found.title,
    subtitle: found.subtitle || null,
    image_urls: kept(found.images),
    status: found.status ?? null,
    link: found.link || null,
    ...some({ picks: x.picksOn === "list" ? [] : o.picks.map(pickJson) }),
    sections: drawn(o, found.sections),
    actions: allowed(o, found.actions ?? []).map(actionJson(o)),
    children: (found.children ?? []).flatMap((child) => {
      const to = finds(o.h)(child.to ?? { collection: child.collection, parent: id });
      if (!to) return [];
      // Its own list under this entry goes without saying.
      const more = child.to || to.as !== "list" ? { to } : {};
      const icon = o.h.collections.find((one) => one.id === child.collection)?.icon;
      return [{ collection: child.collection, label: child.label, count: child.count ?? null, ...some({ detail: child.detail, icon, ...more }) }];
    }),
    can_edit: write && Boolean(x.save && x.form) && !x.page && found.canEdit !== false,
    can_delete: write && Boolean(x.remove) && found.canDelete !== false,
    delete_text: found.deleteText ?? null,
  };
}

export async function getItem<C extends Base, P, W>(h: Host<C, P, W>, params: Record<string, string>): Promise<OwnerResult> {
  const o = await open(h, params.collection, params.item);
  return { status: 200, body: await detailJson(o, params.item!) };
}

const MODERN_FIELDS = new Set<Field["type"]>(["file", "find", "many", "info"]);

async function formOf<C extends Base, P, W>({ c, x }: Opened<C, P, W>, id: string | null): Promise<Form> {
  const form = x.save ? await x.form?.(c, id) : null;
  if (!form) throw notFound();
  return form;
}

/** The form of a new entry, of one there (`item`), or a page of settings, with what is saved in it. */
export async function getForm<C extends Base, P, W>(h: Host<C, P, W>, params: Record<string, string>): Promise<OwnerResult> {
  const o = await open(h, params.collection, params.item);
  const { c, x } = o;
  const id = x.single ? null : h.req.query.get("item");
  if (!id && !x.single && !x.addLabel) throw notFound();
  const form = await formOf(o, id);
  // What is said above it, and the buttons under it.
  const head = x.single && x.head ? drawn(o, await x.head(c)) : [];
  return {
    status: 200,
    body: {
      single: Boolean(x.single),
      title: x.single ? x.label(c) : id ? null : (x.addLabel?.(c) ?? null),
      can_save: mayChange(o),
      ...some({ picks: x.single ? o.picks.map(pickJson) : [], head, tools: x.single || x.tools ? (await toolsOf(o)).filter((a) => x.single || a.withForm).map(actionJson(o)) : [] }),
      ...some({ mark: o.mark }),
      fields: form.fields.filter((f) => !h.old || !MODERN_FIELDS.has(f.type)).map(fieldJson(finds(h))),
      values: startsWith(form.fields, form.values),
      rows: form.rows ?? {},
      pictures: form.pictures ?? {},
    },
  };
}

const strings = (value: unknown, max: number) => (Array.isArray(value) ? value.filter((v): v is string => typeof v === "string").slice(0, max) : []);

/** The chosen of a `many` field: a JSON list. */
function manyOf(text: string): string[] {
  try {
    return strings(JSON.parse(text || "[]"), 5000);
  } catch {
    return [];
  }
}

/** Only the fields of the form are read, each as text the dashboard's parser checks. */
async function sentOf<C extends Base, P, W>(h: Host<C, P, W>, form: Form): Promise<{ sent: Sent; uploads: string[] }> {
  const body = bodyObject(h.req.body);
  const values = bodyObject(body.values);
  const rows = bodyObject(body.rows);
  const pictures = bodyObject(body.pictures);
  const read = (fields: Field[], from: Record<string, unknown>) => {
    const out: Record<string, string> = {};
    for (const f of fields) {
      if (f.type === "rows" || f.type === "pictures" || f.type === "file" || f.type === "info") continue;
      const names = f.type === "checks" ? (f.options ?? []).map((one) => one.value) : f.type === "place" ? ["lat", "lng"].map((n) => (f.name ? `${f.name}.${n}` : n)) : [f.name];
      for (const name of names) {
        const value = from[name];
        const text = value === true ? "on" : typeof value === "string" ? value : typeof value === "number" ? String(value) : "";
        if (text.length > 400_000) throw invalid({ [name]: "The request is too large." });
        out[name] = text;
      }
    }
    return out;
  };
  const sent: Sent = { values: read(form.fields, values), rows: {}, pictures: {}, files: {}, many: {}, mark: typeof body.mark === "string" && body.mark ? body.mark.slice(0, 60) : null };
  const uploads: string[] = [];
  for (const f of form.fields) {
    if (f.type === "rows") sent.rows[f.name] = (Array.isArray(rows[f.name]) ? (rows[f.name] as unknown[]) : []).slice(0, f.max ?? 200).map((r) => ({ ...(typeof (r as { id?: unknown })?.id === "string" ? { id: (r as { id: string }).id } : {}), ...read(f.fields ?? [], bodyObject(r)) }));
    if (f.type === "pictures") {
      const p = bodyObject(pictures[f.name]);
      const added = strings(p.added, f.max ?? 30);
      const there = new Set((form.pictures?.[f.name] ?? []).map((one) => one.id));
      sent.pictures[f.name] = { kept: strings(p.kept, 200).filter((id) => there.has(id)), added: await h.waiting(added) };
      uploads.push(...added);
    }
    if (f.type === "file") {
      const id = values[f.name];
      if (typeof id === "string" && id) {
        sent.files[f.name] = (await h.waiting([id]))[0]!;
        uploads.push(id);
      }
    }
    if (f.type === "many") {
      const options = f.from ? null : new Set((f.options ?? []).map((one) => one.value));
      sent.many[f.name] = manyOf(sent.values[f.name] ?? "").filter((id) => !options || options.has(id));
      delete sent.values[f.name];
    }
  }
  return { sent, uploads };
}

/** As a browser's form sends it: an unticked box isn't in it, a file is under its name, and so is each one chosen. */
function dataOf(form: Form, sent: Sent, id: string | null, parent: string | null): FormData {
  const data = new FormData();
  if (id) data.set("id", id);
  if (parent) data.set("parent", parent);
  const boxes = form.fields.flatMap((f) => (f.type === "switch" ? [f.name] : f.type === "checks" ? (f.options ?? []).map((one) => one.value) : []));
  for (const name of boxes) if (sent.values[name] !== "on") delete sent.values[name];
  for (const [name, value] of Object.entries(sent.values)) data.set(name, value);
  for (const [name, file] of Object.entries(sent.files)) data.set(name, file);
  for (const [name, ids] of Object.entries(sent.many)) for (const one of ids) data.append(name, one);
  return data;
}

const said = (c: Base, ran: Ran) => (ran.message ? c.k(ran.message) : null);

async function saved<C extends Base, P, W>(h: Host<C, P, W>, params: Record<string, string>, id: string | null, single = false): Promise<OwnerResult> {
  const o = await open(h, params.collection, params.item);
  const { c, x } = o;
  if (!x.save || (single && !x.single)) throw notFound();
  if (!h.closed && !mayChange(o)) throw notAllowed();
  const form = await formOf(o, id);
  const { sent, uploads } = await sentOf(h, form);
  const data = dataOf(form, sent, id, c.parent);
  await x.save.data?.(c, sent, id, data);
  const before = id || x.single ? null : new Set(((await x.list?.(c)) ?? []).map((r) => r.id));
  const ran = await h.run(x.save.action, data);
  await h.forget(uploads);
  if (x.single) return { status: 200, body: { id: null, message: said(c, ran) } };
  // A new entry's own ID, for the phone to open it: the page the dashboard went to, or the one that wasn't there.
  let made = id;
  if (!made && x.list) made = (await x.list(await h.fresh(c))).find((r) => !before!.has(r.id))?.id ?? null;
  else if (!made) made = /\/([0-9a-f]{8}-[0-9a-f-]{27}|\d+)(?:[?#]|$)/i.exec(ran.to ?? "")?.[1] ?? null;
  return { status: id ? 200 : 201, body: { id: made, message: said(c, ran) } };
}

export const createItem = <C extends Base, P, W>(h: Host<C, P, W>, params: Record<string, string>) => saved(h, params, null);
export const updateItem = <C extends Base, P, W>(h: Host<C, P, W>, params: Record<string, string>) => saved(h, params, params.item!);
/** A page of settings. */
export const saveSingle = <C extends Base, P, W>(h: Host<C, P, W>, params: Record<string, string>) => saved(h, params, null, true);

export async function deleteItem<C extends Base, P, W>(h: Host<C, P, W>, params: Record<string, string>): Promise<OwnerResult> {
  const o = await open(h, params.collection, params.item);
  const { c, x } = o;
  if (!x.remove) throw notFound();
  if (!h.closed && !mayChange(o)) throw notAllowed();
  const data = new FormData();
  data.set("id", params.item!);
  if (c.parent) data.set("parent", c.parent);
  // Only what is there can be deleted: the action says nothing when it isn't.
  if (x.detail && !(await x.detail(c, params.item!))) throw notFound();
  x.remove.data?.(c, params.item!, data);
  await h.run(x.remove.action, data);
  return { status: 204 };
}

/** One of an entry's buttons, of a list's or a form's (`item` left out), or of lines chosen in a list (`items`). */
export async function act<C extends Base, P, W>(h: Host<C, P, W>, params: Record<string, string>): Promise<OwnerResult> {
  const o = await open(h, params.collection, params.item);
  const { c, x } = o;
  const body = bodyObject(h.req.body);
  const one = x.acts?.[params.action!];
  const items = params.item ? [] : strings(body.items, 500);
  const detail = one && params.item ? await x.detail?.(c, params.item) : null;
  // Only a button its page shows now.
  const buttons = !one ? [] : params.item ? [...(detail?.actions ?? []), ...(detail?.sections ?? []).flatMap((s) => kept(s.actions))] : items.length ? (x.bulk?.(c) ?? []) : [...kept(await x.tools?.(c)), ...(x.head ? (await x.head(c)).flatMap((s) => kept(s.actions)) : [])];
  const shown = buttons.find((a) => a.id === params.action);
  if (!one || !shown) throw notFound();
  if (!h.closed && !mayChange(o, one)) throw notAllowed();
  const whole = shown.withForm ? await formOf(o, typeof body.of === "string" ? body.of : null) : null;
  const form: Form = { fields: [...(whole?.fields ?? []), ...(shown.fields ?? [])], values: {}, pictures: { ...whole?.pictures, ...shown.pictures } };
  const { sent, uploads } = await sentOf(h, form);
  const data = dataOf(form, sent, params.item ?? (shown.withForm && typeof body.of === "string" ? body.of : null), c.parent);
  await one.data?.(c, params.item ?? "", sent.values, data, { sent, items });
  const ran = await h.run(one.action, data);
  // A test or a count keeps what the form still has to send.
  if (!shown.withForm) await h.forget(uploads);
  const fresh = await h.fresh(c);
  const after = { ...o, c: fresh, mark: (await x.mark?.(fresh)) ?? null };
  const still = params.item ? await x.detail?.(after.c, params.item) : null;
  const shows = one.shows ? drawn(after, await one.shows(after.c, ran.state, params.item ?? "")) : [];
  return { status: 200, body: { message: said(c, ran), ...some({ shows }), item: still ? await detailJson(after, params.item!) : null } };
}

export async function moveItem<C extends Base, P, W>(h: Host<C, P, W>, params: Record<string, string>): Promise<OwnerResult> {
  const o = await open(h, params.collection, params.item);
  const { c, x } = o;
  const step = bodyObject(h.req.body).step;
  if (!x.move) throw notFound();
  if (!h.closed && !mayChange(o)) throw notAllowed();
  if (step !== "up" && step !== "down") throw invalid({ step: "The request isn't valid." });
  const data = new FormData();
  data.set("id", params.item!);
  data.set("step", step);
  if (c.parent) data.set("parent", c.parent);
  x.move.data?.(c, params.item!, step, data);
  await h.run(x.move.action, data);
  return { status: 204 };
}

/** 326 A file of an entry, or of the whole (`item` left out): an export, a paper. */
export async function getFile<C extends Base, P, W>(h: Host<C, P, W>, params: Record<string, string>): Promise<OwnerResult> {
  const { c, x } = await open(h, params.collection, params.item);
  const read = x.files && Object.hasOwn(x.files, params.file!) ? x.files[params.file!] : null;
  const file = await read?.(c, params.item ?? "");
  if (!file) throw notFound();
  return { status: 200, file };
}
