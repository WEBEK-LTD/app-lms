import { discardLayoutDraftAction, publishLayoutAction, saveLayoutDraftAction, undoDesignAction, type LayoutSaveResult } from "@/app/actions/pages";
import { appZone } from "../../../analytics/zone";
import { getBlobStore } from "../../../blobs";
import type { App, AppLayoutRecord } from "../../../data/types";
import { appUrl, encryptionKey } from "../../../env";
import { assetUrl } from "../../../assets";
import type { FormState } from "../../../forms";
import { pickableContent, type Pickable } from "../../../hosted/pages/pickable";
import { loadLayout, ownFontNames, withoutStrings } from "../../../pages/layout";
import { allowedSources, BASIC_BLOCK_TYPES } from "../../../pages/plan";
import { layoutProblem, splitProblem } from "../../../pages/problem";
import { blockTypesFor, categorySourcesFor, itemSourcesFor, screenOptionsFor, type ScreenOption } from "../../../pages/sources";
import type { BlockType, ItemSource, LayoutContent } from "../../../pages/types";
import { parseLayoutContent } from "../../../pages/validate";
import { pageEditorLevel, type PlanInfo } from "../../../plans";
import { isStudioProject } from "../../../studio/section";
import { invalid, notFound, OwnerError, type OwnerContext } from "../../http";
import type { Content, Runs, Sent } from "../types";
import { standingOf } from "./your-parts";

/**
 * 326 What the pages of the app's look share in Yallapp Business: the draft
 * of Pages & look, changed a piece at a time. The dashboard's editor keeps
 * the whole draft in the browser and sends it after every change; here each
 * form sends its piece, which is put in the draft and saved by the editor's
 * own action, with its checks.
 */

/** Pages & look is a regular app's; a Studio project has its own editor. */
export const isRegular = (app: App): boolean => !isStudioProject(app);

/** What a change needs of `Content`, also where only the action runs. */
export type Ctx = Pick<Content, "store" | "app" | "now" | "lang" | "t" | "k" | "asset"> & { owner: OwnerContext };

export const lookPage = { group: "app", permission: "settings", modern: true } as const;

export interface EditorPlan {
  info: PlanInfo | null;
  /** The pages are the owner's to change (every plan but one with ready-made pages only). */
  editor: boolean;
  /** The simple page editor: the template's pages, basic blocks, no styling. */
  basic: boolean;
}

export async function editorPlan(c: Content): Promise<EditorPlan> {
  const { info } = await standingOf(c);
  const level = info ? pageEditorLevel(info) : "full";
  return { info, editor: level !== null, basic: level === "basic" };
}

export interface Design {
  record: AppLayoutRecord;
  draft: LayoutContent;
  plan: EditorPlan;
  sources: ItemSource[];
  categorySources: ItemSource[];
  screens: ScreenOption[];
  /** The blocks that can be added. */
  blockTypes: BlockType[];
  zone: string;
}

/** The draft, and what the app and its plan let its pages have (app/dashboard/pages/page.tsx). */
export async function designOf(c: Content): Promise<Design> {
  const [record, plan, zone] = await Promise.all([loadLayout(c.store, c.app, c.now), editorPlan(c), appZone(c.store, c.app)]);
  const sources = plan.info ? allowedSources(c.app, plan.info) : itemSourcesFor(c.app);
  const types = blockTypesFor(c.app);
  return {
    record,
    draft: withoutStrings(record.draft),
    plan,
    sources,
    categorySources: categorySourcesFor(c.app).filter((s) => sources.includes(s)),
    screens: screenOptionsFor(c.app),
    blockTypes: plan.basic ? types.filter((b) => BASIC_BLOCK_TYPES.includes(b)) : types,
    zone,
  };
}

/** The app's entries and categories a list block can show. */
export const entriesOf = (c: Pick<Content, "store" | "app" | "now">): Promise<Pickable> => pickableContent(c.app, { store: c.store, key: encryptionKey(), assetUrl, platformUrl: appUrl() }, c.now);

// ——— A change to the draft ———

/** When the draft was last saved: a form left open while it changed is refused. */
export const draftMark = async (c: Content): Promise<string> => (await loadLayout(c.store, c.app, c.now)).draftUpdatedAt.toISOString();

export interface Typed {
  values: Record<string, string>;
  rows: Record<string, Record<string, string>[]>;
  many: Record<string, string[]>;
}

/** What a form holds beside its plain values goes to the action as one field. */
export function send(c: Content, data: FormData, sent?: Sent): void {
  data.set("app", c.app.id);
  data.set("item_parent", c.parent ?? "");
  if (sent?.mark) data.set("draft_mark", sent.mark);
  if (sent) data.set("typed", JSON.stringify({ values: sent.values, rows: sent.rows, many: sent.many } satisfies Typed));
}
export const sends = { data: (c: Content, id: string, _values: unknown, data: FormData, more: { sent: Sent; items: string[] }) => (send(c, data, more.sent), data.set("items", JSON.stringify(more.items)), void (id && data.set("id", id))) };

export interface Change {
  c: Ctx;
  data: FormData;
  /** The entry (a page's address, a block's ID), and what it belongs to. */
  id: string;
  parent: string;
  typed: Typed;
  items: string[];
  app: App;
}

async function changeOf(data: FormData, who: OwnerContext): Promise<Change> {
  const app = await who.deps.store.getAppById(String(data.get("app") ?? ""));
  if (!app || !who.apps.some((a) => a.id === app.id)) throw notFound();
  const read = <T>(name: string, none: T): T => (data.get(name) ? (JSON.parse(String(data.get(name))) as T) : none);
  return {
    c: { owner: who, store: who.deps.store, app, now: who.deps.now, lang: who.lang, t: who.t, k: who.k, asset: () => null },
    data,
    id: String(data.get("id") ?? ""),
    parent: String(data.get("item_parent") ?? ""),
    typed: read<Typed>("typed", { values: {}, rows: {}, many: {} }),
    items: read<string[]>("items", []),
    app,
  };
}

/** An action of this area given what `send` put in its form. */
export const runs =
  (run: (x: Change) => Promise<FormState | void>): Runs =>
  async (data, who) =>
    run(await changeOf(data, who));

const capital = (text: string): string => text.charAt(0).toUpperCase() + text.slice(1);

/** Says what the layout's check found: beside its field where `fieldOf` knows it, else where it is. */
export function refuse(c: Ctx, problems: readonly string[], fieldOf?: (where: string, what: string) => string | null): OwnerError {
  const errors: Record<string, string> = {};
  const rest: string[] = [];
  for (const problem of problems) {
    const { where, what } = splitProblem(problem, c.k);
    const name = fieldOf?.(where, what) ?? null;
    if (name && !errors[name]) errors[name] = capital(c.k(what));
    else if (!name) rest.push(layoutProblem(problem, c.t, c.k));
  }
  if (!Object.keys(errors).length) return new OwnerError(409, "refused", rest.join("\n") || c.t("pages.cantSave"));
  return invalid(rest.length ? { ...errors, layout: rest.join("\n") } : errors, Object.values(errors)[0]);
}

/**
 * The draft with one thing changed, saved. All of it is checked first: the
 * editor's own save leaves out a block that still needs something and keeps
 * it in the browser; here nothing would.
 */
export async function saveChanged(x: Change, change: (draft: LayoutContent) => LayoutContent | Promise<LayoutContent>, fieldOf?: (where: string, what: string) => string | null, said = "phoneLook.saved" as Parameters<Content["t"]>[0]): Promise<FormState> {
  const { c, app } = x;
  const record = await loadLayout(c.store, app, c.now);
  const next = await change(withoutStrings(record.draft));
  const parsed = parseLayoutContent(next, { app, now: c.now, ownFonts: await ownFontNames(c.store, app.id) });
  if (!parsed.ok) throw refuse(c, parsed.errors, fieldOf);
  return withUndo(x, async () => ended(c, await saveLayoutDraftAction(JSON.stringify(next), { appId: app.id, savedAt: String(x.data.get("draft_mark") ?? "") || record.draftUpdatedAt.toISOString() }), said));
}

/** One of the editor's answers, as a form's. */
export function ended(c: Ctx, result: LayoutSaveResult, said?: Parameters<Content["t"]>[0]): FormState {
  if (!result.ok) return { ok: false, message: result.errors.map((e) => layoutProblem(e, c.t, c.k)).join("\n") };
  return { ok: true, message: result.message ?? (said ? c.t(said) : undefined) };
}

/** A change to the draft by this area's own form. */
export const edits = (change: (draft: LayoutContent, x: Change) => LayoutContent | Promise<LayoutContent>, fieldOf?: (x: Change) => (where: string, what: string) => string | null): Runs => runs((x) => saveChanged(x, (draft) => change(draft, x), fieldOf?.(x)));

// ——— Undo ———

interface Step {
  layout: LayoutContent;
  primaryColor: string;
  design: string | null;
}
interface Steps {
  /** When the draft was saved by the last of them: changed elsewhere since, they are of no use. */
  at: string;
  past: Step[];
  future: Step[];
}
const STEPS = 10;

/**
 * What the editor keeps in the browser while it is open waits a day among
 * the phone's uploads (../pictures.ts deletes them): the steps to undo and
 * the Figma file that was read.
 */
const keptKeys = (c: Ctx, app: App, name: string) => [c.now, new Date(c.now.getTime() - 86_400_000)].map((d) => `owner-pictures/${d.toISOString().slice(0, 10).replace(/-/g, "")}/${app.clientId}/${name}-${app.id}`);

export async function keep(c: Ctx, app: App, name: string, value: unknown): Promise<void> {
  const [today, before] = keptKeys(c, app, name);
  const blobs = getBlobStore();
  if (value === null) await blobs.delete(today!).catch(() => undefined);
  else await blobs.put(today!, Buffer.from(JSON.stringify(value)), "application/json");
  await blobs.delete(before!).catch(() => undefined);
}
export async function kept<T>(c: Ctx, app: App, name: string): Promise<T | null> {
  for (const key of keptKeys(c, app, name)) {
    const found = await getBlobStore().get(key).catch(() => null);
    if (found) return JSON.parse(Buffer.from(found.data).toString("utf8")) as T;
  }
  return null;
}

const stepNow = (app: App, record: AppLayoutRecord): Step => ({ layout: withoutStrings(record.draft), primaryColor: app.primaryColor, design: app.design ?? null });

/** The steps that can be undone and done again now. */
export async function stepsOf(c: Ctx, app: App, record: AppLayoutRecord): Promise<Steps> {
  const steps = await kept<Steps>(c, app, "undo");
  return steps?.at === record.draftUpdatedAt.toISOString() ? steps : { at: record.draftUpdatedAt.toISOString(), past: [], future: [] };
}

/** Runs a change of the draft and keeps the one before it. */
export async function withUndo<T extends FormState>({ c, app }: Change, run: () => Promise<T>): Promise<T> {
  const before = await loadLayout(c.store, app, c.now);
  const steps = await stepsOf(c, app, before);
  const state = await run();
  if (state.ok !== true) return state;
  const after = await loadLayout(c.store, app, c.now);
  await keep(c, app, "undo", { at: after.draftUpdatedAt.toISOString(), past: [...steps.past, stepNow(app, before)].slice(-STEPS), future: [] } satisfies Steps);
  return state;
}

const stepped = (back: boolean): Runs =>
  runs(async (x) => {
    const { c, app } = x;
    const record = await loadLayout(c.store, app, c.now);
    const steps = await stepsOf(c, app, record);
    const from = back ? steps.past : steps.future;
    const target = from.at(-1);
    if (!target) return { ok: false, message: "This change can't be undone anymore." };
    const now = stepNow(app, record);
    const json = JSON.stringify(target.layout);
    // A design may have changed the app's main colour and the design it starts from too.
    const same = target.primaryColor.toUpperCase() === now.primaryColor.toUpperCase() && target.design === now.design;
    const state = ended(c, same ? await saveLayoutDraftAction(json, { appId: app.id, savedAt: steps.at }) : await undoDesignAction(json, target.primaryColor, target.design), back ? "phoneLook.undone" : "phoneLook.redone");
    if (!state.ok) return state;
    const after = await loadLayout(c.store, app, c.now);
    await keep(c, app, "undo", { at: after.draftUpdatedAt.toISOString(), ...(back ? { past: steps.past.slice(0, -1), future: [...steps.future, now] } : { past: [...steps.past, now], future: steps.future.slice(0, -1) }) } satisfies Steps);
    return same ? state : { ok: true, message: c.t(back ? "phoneLook.undone" : "phoneLook.redone") };
  });

export const draftActs = {
  publish: {
    action: runs(async ({ c, app }) => ended(c, await publishLayoutAction(JSON.stringify(withoutStrings((await loadLayout(c.store, app, c.now)).draft)), { appId: app.id }))),
    ...sends,
  },
  discard: { action: runs((x) => withUndo(x, async () => ended(x.c, await discardLayoutDraftAction({ appId: x.app.id })))), ...sends },
  undo: { action: stepped(true), ...sends },
  redo: { action: stepped(false), ...sends },
};
