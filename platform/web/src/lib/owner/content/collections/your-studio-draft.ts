import { discardLayoutDraftAction, publishLayoutAction, saveLayoutDraftAction, type LayoutSaveResult } from "@/app/actions/pages";
import { shareMediaAction } from "@/app/actions/media";
import { uploadDesignPictureAction } from "@/app/actions/studio";
import { applyDesignLookAction } from "@/app/actions/studio-screens";
import type { App, AppLayoutRecord } from "../../../data/types";
import { appPlan } from "../../../entitlements";
import { appUrl } from "../../../env";
import type { FormState } from "../../../forms";
import { mediaLink } from "../../../media/files";
import { hasUnpublishedChanges, loadLayout, storeFactsOf, withoutStaleDraftTranslations, withoutStrings } from "../../../pages/layout";
import { editedTranslations, placeholdersIn, type PlaceholderSpot } from "../../../pages/template-translations";
import type { LayoutContent, LayoutPage, StudioPage } from "../../../pages/types";
import { hasFeature } from "../../../plans";
import { describeStep, type HistoryStep } from "../../../studio/history-labels";
import { draftScreensOf, type StudioScreens } from "../../../studio/screens";
import { isStudioProject } from "../../../studio/section";
import type { OwnerContext } from "../../http";
import { dayTime, joined } from "../build";
import type { Act, Action, Collection, Content, Section, Sent } from "../types";
import { keep as keepHere, kept } from "./your-look-kit";
import { elementName } from "./your-studio-names";

/**
 * 326 A Studio project's draft as the phone changes it: read and saved as
 * the editor does (its own action, with the draft it was read from, so a
 * change made elsewhere meanwhile is never written over), and the last
 * steps kept to undo and redo, as the editor keeps them while it is open.
 */

export const studioOnly = (app: App): boolean => isStudioProject(app);

export interface Draft {
  app: App;
  record: AppLayoutRecord;
  layout: LayoutContent;
  /** The app's main language: an element's own texts are in it. */
  main: string;
  languages: readonly string[];
  savedAt: string;
}

// Read once for each request; a change forgets it.
const drafts = new WeakMap<OwnerContext, Promise<Draft>>();
export const forgetDraft = (c: Content) => void drafts.delete(c.owner);

/** When the draft was last saved: a form left open while it changed is refused. */
export const draftMark = async (c: Content): Promise<string> => (await draftOf(c)).savedAt;

async function readDraft(c: Pick<Content, "store" | "now">, app: App): Promise<Draft> {
  const record = await loadLayout(c.store, app, c.now);
  const layout = withoutStaleDraftTranslations(withoutStrings(record.draft), app);
  return { app, record, layout, main: layout.languages.default, languages: layout.languages.available, savedAt: record.draftUpdatedAt.toISOString() };
}

export function draftOf(c: Content): Promise<Draft> {
  let draft = drafts.get(c.owner);
  if (!draft) drafts.set(c.owner, (draft = readDraft(c, c.app)));
  return draft;
}

// What a change can't be

/** A change that isn't made: what is wrong, beside its field when it has one. */
export class Refused extends Error {
  constructor(
    message: string,
    readonly errors?: Record<string, string>,
  ) {
    super(message);
  }
}
export const wrong = (field: string, message: string) => new Refused(message, { [field]: message });
const gone = (c: Content) => new Refused(c.t("phoneStudio.gone"));
export const pageOf = (layout: LayoutContent, slug: string | null | undefined): LayoutPage | null => layout.pages.find((p) => p.slug === slug) ?? null;

// Saving

/** What the phone sent, for the work a button does. */
export interface Ask {
  c: Content;
  id: string;
  sent: Sent;
  items: string[];
  step: "up" | "down" | null;
}

/** A new picture of the phone, or one of the app's files chosen, as the address a page keeps. */
export const keep = {
  async picture(c: Content, file: File): Promise<string> {
    const data = new FormData();
    data.set("file", file);
    const r = await uploadDesignPictureAction(data);
    if (r.ok) return r.url;
    throw new Refused("error" in r ? c.t(`phoneStudio.picture_${r.error}`) : c.k(r.errors[0] ?? ""));
  },
  /** `m:<id>` one of the app's files (opened to everyone with the app, as the editor's picker does), `u:<address>` one that is public. */
  async chosen(value: string): Promise<string | null> {
    if (value.startsWith("u:")) return value.slice(2);
    if (!value.startsWith("m:")) return null;
    const id = value.slice(2);
    const r = await shareMediaAction({ id });
    return r.ok ? mediaLink(appUrl(), id) : null;
  },
};

const asks = new WeakMap<FormData, Ask>();
const NOTHING: Sent = { values: {}, rows: {}, pictures: {}, files: {}, many: {}, mark: null };

/** One of the phone's buttons, with what it was given; a `Refused` is its answer. */
export function doing(run: (ask: Ask, owner: OwnerContext) => Promise<FormState | void>): Pick<Act, "action" | "data"> {
  return {
    action: async (data, owner) => {
      const ask = asks.get(data)!;
      try {
        return await run(ask, owner);
      } catch (error) {
        if (error instanceof Refused) return { ...(error.errors ? { errors: error.errors } : {}), message: error.message };
        throw error;
      }
    },
    data: (c, id, _values, form, more) => void asks.set(form, { c, id, sent: more.sent, items: more.items, step: null }),
  };
}

type Made = LayoutContent | { layout: LayoutContent; message?: string; after?: () => Promise<string | void>; looks?: Looks };
/** A change of the draft. */
export type Change = (ask: Ask, layout: LayoutContent, draft: Draft) => Made | Promise<Made>;

const madeOf = (made: Made) => ("layout" in made ? made : { layout: made });

export async function saved(ask: Ask, change: Change): Promise<FormState> {
  const { c } = ask;
  drafts.delete(c.owner);
  const draft = await draftOf(c);
  const made = madeOf(await change(ask, draft.layout, draft));
  if (made.layout === draft.layout) return { ok: true, message: made.message ?? c.t("phoneStudio.saved") };
  // A translation the owner wrote is theirs; the template's of a text they changed go, as in the editor.
  const next = editedTranslations(draft.layout, made.layout, { appName: c.app.appName });
  const r = await saveLayoutDraftAction(JSON.stringify(next), { appId: c.app.id, savedAt: ask.sent.mark ?? draft.savedAt });
  drafts.delete(c.owner);
  if (!r.ok) return refusal(c, r);
  await addStep(c, draft, r.savedAt, describeStep(draft.layout, next), made.looks);
  // What goes with it (the app's colour, its screens): the draft is saved already, so a part that failed is only said.
  const other = await made.after?.();
  const left = r.incomplete?.length ? c.k(r.incomplete[0]!.errors[0] ?? "") : null;
  return { ok: true, message: [made.message ?? c.t("phoneStudio.saved"), other, left].filter(Boolean).join("\n") };
}

export function refusal(c: Content, r: Extract<LayoutSaveResult, { ok: false }>): FormState {
  return { message: r.conflict ? c.t("phoneStudio.conflict") : r.planRefused ? c.t("studio.planRefusedNotice", { problem: c.k(r.errors[0] ?? "") }) : c.k(r.errors[0] ?? "") };
}

/** A button, a form, a deletion or a move that changes the draft. */
export const changes = (change: Change): Pick<Act, "action" | "data"> => doing((ask) => saved(ask, change));
export const savesDraft = (change: Change): NonNullable<Collection["save"]> => ({ action: changes(change).action, data: (c, sent, id, form) => void asks.set(form, { c, id: id ?? "", sent, items: [], step: null }) });
export const removes = (change: Change): NonNullable<Collection["remove"]> => ({ action: changes(change).action, data: (c, id, form) => void asks.set(form, { c, id, sent: NOTHING, items: [], step: null }) });
export const moves = (change: Change): NonNullable<Collection["move"]> => ({ action: changes(change).action, data: (c, id, step, form) => void asks.set(form, { c, id, sent: NOTHING, items: [], step }) });
/** The same for what isn't the draft. */
export const savesBy = (run: (ask: Ask, owner: OwnerContext) => Promise<FormState | void>): NonNullable<Collection["save"]> => ({ action: doing(run).action, data: (c, sent, id, form) => void asks.set(form, { c, id: id ?? "", sent, items: [], step: null }) });
export const removesBy = (run: (ask: Ask, owner: OwnerContext) => Promise<FormState | void>): NonNullable<Collection["remove"]> => ({ action: doing(run).action, data: (c, id, form) => void asks.set(form, { c, id, sent: NOTHING, items: [], step: null }) });
export const movesBy = (run: (ask: Ask, owner: OwnerContext) => Promise<FormState | void>): NonNullable<Collection["move"]> => ({ action: doing(run).action, data: (c, id, step, form) => void asks.set(form, { c, id, sent: NOTHING, items: [], step }) });

/** A change of one Studio page. */
export function onPage(layout: LayoutContent, slug: string, c: Content, change: (page: StudioPage) => StudioPage): LayoutContent {
  const page = pageOf(layout, slug);
  if (!page?.studio) throw gone(c);
  const next = change(page.studio);
  return next === page.studio ? layout : { ...layout, pages: layout.pages.map((p) => (p.slug === slug ? { ...p, studio: next, updated_at: new Date().toISOString() } : p)) };
}
export { gone };

// Undo and redo

/** The app's own colour and screens, which a whole design changes besides the draft. */
export interface Looks {
  primary: string | null;
  screens: StudioScreens | null;
}
export const looksOf = (app: App): Looks => ({ primary: app.primaryColor, screens: draftScreensOf(app) });

interface Step {
  /** The draft to go back to, and the app's looks when the step changed them. */
  draft: LayoutContent;
  looks?: Looks;
  at: string;
  what: What;
}
type What = HistoryStep | { kind: "restored"; at: string };
interface Steps {
  /** The draft these steps lead to: one saved elsewhere since has none of them. */
  savedAt: string;
  undo: Step[];
  redo: Step[];
}
const STEPS_KEPT = 15;
const STEPS = "studio-steps";

export async function stepsOf(c: Content, draft: Draft): Promise<Steps> {
  const steps = await kept<Steps>(c, c.app, STEPS).catch(() => null);
  return steps?.savedAt === draft.savedAt ? steps : { savedAt: draft.savedAt, undo: [], redo: [] };
}
const keepSteps = (c: Content, steps: Steps | null) => keepHere(c, c.app, STEPS, steps);

export async function addStep(c: Content, before: Draft, savedAt: string, what: What, looks?: Looks): Promise<void> {
  const steps = await stepsOf(c, before);
  // The draft is saved by now: without its steps, only Undo is missing.
  await keepSteps(c, { savedAt, undo: [...steps.undo, { draft: before.layout, ...(looks ? { looks } : {}), at: new Date().toISOString(), what }].slice(-STEPS_KEPT), redo: [] }).catch((error) => console.error("studio steps: not kept", error));
}

/** As the editor names a step: "Changed Text". */
export function stepName(c: Content, what: What): string {
  switch (what.kind) {
    case "restored":
      return c.t("studioKit.hist_restored", { date: dayTime(c, what.at)! });
    case "added":
    case "deleted":
    case "moved":
    case "changed":
      return c.t(`studioKit.hist_${what.kind}`, { name: elementName(c, what.node) });
    case "header":
    case "page":
    case "replaced":
    case "page_added":
    case "page_deleted":
      return c.t(`studioKit.hist_${what.kind}`, { page: what.page });
    default:
      return c.t(`studioKit.hist_${what.kind}`);
  }
}

/** Back `count` steps, or forward one. */
async function travel(c: Content, way: "undo" | "redo", count = 1): Promise<FormState> {
  drafts.delete(c.owner);
  const draft = await draftOf(c);
  const steps = await stepsOf(c, draft);
  if (steps[way].length < count) return { message: c.t("phoneStudio.noSteps") };
  const other = way === "undo" ? "redo" : "undo";
  let here: { draft: LayoutContent; looks: Looks } = { draft: draft.layout, looks: looksOf(c.app) };
  let looks: Looks | undefined;
  for (let i = 0; i < count; i += 1) {
    const step = steps[way].pop()!;
    steps[other].push({ draft: here.draft, ...(step.looks ? { looks: here.looks } : {}), at: step.at, what: step.what });
    here = { draft: step.draft, looks: step.looks ?? here.looks };
    looks = step.looks ?? looks;
  }
  const r = await saveLayoutDraftAction(JSON.stringify(here.draft), { appId: c.app.id, savedAt: draft.savedAt });
  drafts.delete(c.owner);
  if (!r.ok) return refusal(c, r);
  await keepSteps(c, { ...steps, savedAt: r.savedAt }).catch((error) => console.error("studio steps: not kept", error));
  // The app's colour and screens follow a whole design back and forth.
  const back = looks ? await applyDesignLookAction({ primary: looks.primary, screens: looks.screens ?? {}, replace: true }) : null;
  return { ok: true, message: back && !back.ok ? c.t("studio.appLookFailed") : c.t(way === "undo" ? "phoneStudio.undone" : "phoneStudio.redone") };
}

// The tools every list of the draft has

/** The template's [placeholders] still to be written. */
export const toWrite = (c: Content, draft: Draft): PlaceholderSpot[] => placeholdersIn(draft.layout, storeFactsOf(c.app), { appName: c.app.appName ?? undefined });

export async function planOf(c: Content) {
  const license = c.owner.licenses.find((l) => l.appId === c.app.id) ?? null;
  return appPlan(c.store, license, c.now);
}

/** Saved when, whether the app shows it, and what is still to write. */
export async function draftState(c: Content): Promise<Section[]> {
  const draft = await draftOf(c);
  const [steps, plan] = await Promise.all([stepsOf(c, draft), planOf(c)]);
  const changed = hasUnpublishedChanges(draft.record);
  const write = toWrite(c, draft);
  const first = write[0];
  return [
    {
      title: null,
      tone: changed ? "warn" : "good",
      text: changed ? joined(c, [c.t("studio.notInApp"), c.t("studio.notInAppHint")]) : joined(c, [c.t("studio.inApp"), c.t("studio.inAppHint")]),
      facts: [
        { label: c.t("phoneStudio.lastSaved"), value: dayTime(c, draft.record.draftUpdatedAt)! },
        draft.record.publishedAt ? { label: c.t("phoneStudio.lastPublished"), value: dayTime(c, draft.record.publishedAt)!, to: { collection: "studio-versions" } } : null,
        steps.undo.length ? { label: c.t("studioKit.histTitle"), value: stepName(c, steps.undo[steps.undo.length - 1]!.what), to: { collection: "studio-steps" } } : null,
        first ? { label: c.t("studio.toWrite", { count: write.length }), value: c.t("phoneStudio.toWriteFirst"), tone: "warn", to: first.id && first.id !== "header" ? { collection: "studio-blocks", item: first.id, parent: first.slug } : { collection: "studio-pages", item: first.slug } } : null,
      ],
    },
    ...(plan && !hasFeature(plan, "studio") ? [{ title: null, tone: "info" as const, text: c.t("phoneStudio.notOnPlan") }] : []),
  ];
}

export async function draftTools(c: Content): Promise<(Action | null)[]> {
  const draft = await draftOf(c);
  const steps = await stepsOf(c, draft);
  const undo = steps.undo[steps.undo.length - 1];
  const redo = steps.redo[steps.redo.length - 1];
  const changed = hasUnpublishedChanges(draft.record);
  const write = toWrite(c, draft).length;
  return [
    changed ? { id: "publish", label: c.t("studio.publish"), tone: "primary", confirm: joined(c, [c.t("phoneStudio.publishAsk"), write ? c.t("studio.publishedToWrite", { count: write }) : null]) } : null,
    undo ? { id: "undo", label: c.t("studio.undo"), confirm: stepName(c, undo.what) } : null,
    redo ? { id: "redo", label: c.t("studio.redo"), confirm: stepName(c, redo.what) } : null,
    changed ? { id: "discard", label: c.t("studio.discardDraft"), tone: "danger", confirm: c.t(draft.record.published ? "studio.discardDraftConfirm" : "studio.discardDraftConfirmNew") } : null,
  ];
}

export const draftActs = {
  publish: doing(async ({ c }) => {
    drafts.delete(c.owner);
    const draft = await draftOf(c);
    const r = await publishLayoutAction(JSON.stringify(draft.layout), { appId: c.app.id });
    drafts.delete(c.owner);
    if (!r.ok) return refusal(c, r);
    // Publishing saves the draft once more: its steps stay.
    const steps = await stepsOf(c, draft);
    if (steps.undo.length || steps.redo.length) await keepSteps(c, { ...steps, savedAt: r.savedAt }).catch(() => undefined);
    const plan = await planOf(c);
    const write = toWrite(c, draft).length;
    return { ok: true, message: plan && !hasFeature(plan, "studio") ? c.t("studio.publishedOff") : joined(c, [c.t("studio.published"), write ? c.t("studio.publishedToWrite", { count: write }) : null]) };
  }),
  undo: doing(({ c }) => travel(c, "undo")),
  redo: doing(({ c }) => travel(c, "redo")),
  discard: doing(async ({ c }) => {
    const r = await discardLayoutDraftAction({ appId: c.app.id });
    drafts.delete(c.owner);
    if (!r.ok) return refusal(c, r);
    await keepSteps(c, null).catch(() => undefined);
    return { ok: true, message: c.k(r.message ?? "") };
  }),
} satisfies Record<string, Act>;

/** The last changes, to go back before one of them (the editor's history). */
export const steps: Collection = {
  id: "studio-steps",
  icon: "schedule",
  group: "app",
  permission: "settings",
  listed: false,
  modern: true,
  has: studioOnly,
  label: (c) => c.t("studioKit.histTitle"),
  empty: (c) => c.t("phoneStudio.noSteps"),
  head: async (c) => [{ title: null, text: c.t("studioKit.histHint") }],
  tools: draftTools,
  list: async (c) => {
    const { undo } = await stepsOf(c, await draftOf(c));
    return undo.map((s, i) => ({ id: String(i + 1), title: stepName(c, s.what), subtitle: dayTime(c, s.at) })).reverse();
  },
  detail: async (c, id) => {
    const { undo } = await stepsOf(c, await draftOf(c));
    const step = undo[Number(id) - 1];
    if (!step) return null;
    return {
      title: stepName(c, step.what),
      subtitle: dayTime(c, step.at),
      sections: [{ title: null, text: c.t("phoneStudio.stepText", { count: undo.length - Number(id) + 1 }) }],
      actions: [{ id: "back", label: c.t("phoneStudio.stepBack"), tone: "primary", confirm: c.t("phoneStudio.stepAsk") }],
    };
  },
  acts: {
    ...draftActs,
    back: doing(async ({ c, id }) => {
      const { undo } = await stepsOf(c, await draftOf(c));
      return travel(c, "undo", Math.max(1, undo.length - Number(id) + 1));
    }),
  },
};
