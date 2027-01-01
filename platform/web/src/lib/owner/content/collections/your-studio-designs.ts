import { seedSamplesAction } from "@/app/actions/samples";
import { deleteStudioDesignAction, deleteStudioTemplateAction, saveStudioDesignAction } from "@/app/actions/studio";
import { applyLicenceAction, moveTemplateAction, restoreTemplateAction, updateTemplateAction } from "@/app/actions/studio-market";
import { applyDemoScreensAction, applyDesignLookAction } from "@/app/actions/studio-screens";
import { en as marketWords } from "@/i18n/dashboard/studio-market";
import { formatList } from "@/i18n/format";
import { appLabel } from "../../../app/label";
import { kindOf } from "../../../app/kinds";
import { getBlobStore } from "../../../blobs";
import type { App } from "../../../data/types";
import { demoDesign } from "../../../demo/look";
import type { FormState } from "../../../forms";
import { isEditorRefused, type EditorRefused } from "../../../pages/editor-access";
import { designLayout } from "../../../pages/layout";
import type { LayoutContent, LayoutTab } from "../../../pages/types";
import { sourcesIn } from "../../../samples/sources";
import { buyerLicences, type LicenceRow, type LicenceState } from "../../../studio-market/catalog";
import { appKindId, templateFits } from "../../../studio-market/kinds";
import { picturesIn, readDesignFile, writeDesignFile, designPages, type DesignFile } from "../../../studio/design-file";
import { studioDemoOf } from "../../../studio/demo-templates";
import { applyWholeDesign, demoProjectLook, designName, designPageCount, designsFor, isNewDesign, makeDesign, projectDemoOf, type DesignWords, type WholeDesign } from "../../../studio/designs";
import { newNodeId } from "../../../studio/elements";
import { loadOwnDesign } from "../../../studio/own-designs";
import { shopDemoOf } from "../../../studio/shop-types";
import { teamCan } from "../../../team/permissions";
import { redirectedTo } from "../run";
import { day, fact, field } from "../build";
import type { Collection, Content, Detail, Row, Status } from "../types";
import { changes, doing, draftActs, draftOf, draftState, draftTools, gone, looksOf, pageOf, removesBy, studioOnly, type Ask, type Draft } from "./your-studio-draft";
import { designedHere } from "./your-studio-pages";
import { designFile, filePages, projectLook } from "./your-studio-export";
import { shownUrl } from "./your-studio-controls";
import { designWords, fitOf, kitOf, pageTitle, type Kit } from "./your-studio-kit";
import { pictureOf, summaryOf } from "./your-studio-names";

/**
 * 326 The editor's whole designs: the project type's, the account's own
 * (saved or imported), its saved page templates, and the templates it has
 * from Studio Market, put on the project or on one page.
 */

// The designs there are

const demoOf = (app: App) => shopDemoOf(app) ?? projectDemoOf(app);
const words = (c: Content): DesignWords => ({ home: c.t("studio.designHome"), template: (id) => c.tk(`studio.tpl_${id}`), theme: (id) => c.tk(`studio.design_${id}`), demo: (name) => c.t("studio.design_demo", { name }) });

/** The tabs the kind's demo has, which "Like our demo" sets. */
function demoTabs(c: Content, draft: Draft): LayoutTab[] | null {
  const demo = demoOf(c.app) ?? studioDemoOf({ type: c.app.appType, vertical: c.app.vertical ?? null });
  return demo ? designLayout(c.app, demoDesign(demo), draft.record.draft, c.now).tabs : null;
}
const yallapps = (k: Kit): WholeDesign[] => designsFor(k.kind, demoOf(k.c.app));

/** The design itself: Yallapp's made for the project, the account's own read where it is kept. */
async function fileOf(k: Kit, id: string): Promise<DesignFile | null> {
  const { c, draft } = k;
  if (id.startsWith("y:")) {
    const design = yallapps(k).find((d) => d.id === id.slice(2));
    return design ? makeDesign(design, designWords(k), words(c), draft.layout.languages, design.demo ? demoTabs(c, draft) : null) : null;
  }
  const text = id.startsWith("o:") ? await loadOwnDesign({ store: c.store, blobs: getBlobStore() }, c.app.clientId, id.slice(2)) : null;
  const read = text ? readDesignFile(text) : null;
  return read?.ok ? read.file : null;
}

// Applying one

export const refusedText = (c: Content, r: EditorRefused): string => c.k(r.errors[0] ?? "");

/** A whole design on the draft; for the whole project, its colour, its screens and sample entries for its empty lists too. */
export function applyFile(k: Kit, layout: LayoutContent, file: DesignFile, how: { mode: "project" | "page"; slug: string; page: number; keep: boolean }) {
  const { c, draft } = k;
  const now = new Date().toISOString();
  const pictures = new Map(file.pages.flatMap((p) => picturesIn(p.studio)).filter((url) => /^https?:\/\//.test(url)).map((url) => [url, url]));
  const fitted = designPages(file, { ...fitOf(k, newNodeId), pages: layout.pages, languages: layout.languages, pictures, now });
  const whole = how.mode === "project";
  const tabs = whole && file.demo ? demoTabs(c, draft) : null;
  const demo = file.demo && tabs ? demoProjectLook(file.demo, tabs, designWords(k).lang, file.demo_look) : undefined;
  const next = applyWholeDesign(layout, fitted, whole ? file.look : undefined, { mode: how.mode, openSlug: how.slug, pageIndex: how.page, keep: how.keep, now, demo, designSlugs: file.pages.map((p) => p.slug) });
  const message = c.t("studio.designsApplied");
  if (!whole) return { layout: next, message };
  return {
    layout: next,
    message,
    looks: looksOf(c.app),
    after: async () => {
      let ok = true;
      if (demo && file.demo) ok = (await applyDemoScreensAction(file.demo, file.demo_look)).ok;
      else if (file.look?.primary_color || file.look?.screens) ok = (await applyDesignLookAction({ primary: file.look.primary_color ?? null, screens: file.look.screens ?? null })).ok;
      await seedSamplesAction([...sourcesIn(fitted)], file.demo ?? null);
      if (!ok) return c.t("studio.appLookFailed");
    },
  };
}

/** Kept with the account's own designs. */
export async function keepDesign(c: Content, source: "saved" | "imported", name: string, file: Omit<DesignFile, "format" | "version">): Promise<FormState> {
  const r = await saveStudioDesignAction(name, source, writeDesignFile(file));
  if (r.ok) return { ok: true, message: c.t(source === "saved" ? "studio.designsSaved" : "studio.importKept") };
  if (isEditorRefused(r)) return { message: refusedText(c, r) };
  return { message: c.t(r.error === "plan" ? "studio.designsErrPlan" : r.error === "limit" ? "studio.designsErrLimit" : "studio.designsCantKeep") };
}

async function deleteOwn({ c, id }: Ask): Promise<FormState> {
  const r = id.startsWith("t:") ? await deleteStudioTemplateAction(id.slice(2)) : id.startsWith("o:") ? await deleteStudioDesignAction(id.slice(2)) : null;
  if (!r) throw gone(c);
  if (r.ok) return { ok: true };
  if (isEditorRefused(r)) return { message: refusedText(c, r) };
  return { message: r.error === "not_yours" ? c.t("studio.deleteNotYours") : c.t("studioKit.deleteTemplateFailed") };
}

const keepField = (c: Content) => field.switch("keep", c.t("studio.designsKeep"));

export const designs: Collection = {
  id: "studio-designs",
  icon: "dashboard_customize",
  group: "app",
  permission: "settings",
  modern: true,
  has: studioOnly,
  shown: designedHere,
  label: (c) => c.t("studio.designsWhole"),
  filters: (c) => [
    { value: "yallapp", label: c.t("phoneStudio.madeFor", { kind: c.k(kindOf(c.app).name) }) },
    { value: "saved", label: c.t("studio.designsTagMine") },
    { value: "imported", label: c.t("studio.designsTagImported") },
    { value: "templates", label: c.t("studio.myTemplates") },
  ],
  head: async (c) => {
    const market = teamCan(c.owner.access, "billing", c.app.id) ? (await buyerLicences(c.store, c.app.clientId, c.owner.apps, c.lang, c.now)).length : 0;
    return [
      ...(await draftState(c)),
      {
        title: null,
        text: c.t("studio.designsNote"),
        facts: [
          market ? { label: c.t("phoneStudio.marketTemplates"), value: c.t("phoneStudio.numberOf", { count: market }), to: { collection: "studio-owned" } } : null,
          { label: c.t("studio.importTitle"), value: c.t("phoneStudio.importLine"), to: { collection: "studio-import" } },
          { label: c.t("studio.exportProject"), value: c.t("phoneStudio.designFile"), file: "project" },
        ],
      },
    ];
  },
  tools: async (c) => [{ id: "save_mine", label: c.t("studio.designsSaveMine"), fields: [field.text("name", c.t("phoneStudio.designName"), { required: true, max: 80 })], values: { name: appLabel(c.app).slice(0, 80) } }, ...(await draftTools(c))],
  files: { project: (c) => designFile(c, "project", appLabel(c.app)) },
  list: async (c): Promise<Row[]> => {
    const k = await kitOf(c);
    const tabs = demoTabs(c, k.draft);
    const [own, templates] = await Promise.all([c.store.listStudioDesigns(c.app.clientId), c.store.listStudioTemplates(c.app.clientId)]);
    const isNew: Status = { label: c.t("studio.designsTagNew"), tone: "info" };
    const first: Status = { label: c.t("studio.tplRecommended"), tone: "good" };
    return [
      ...yallapps(k).map((d): Row => ({ id: `y:${d.id}`, title: designName(d, words(c)), subtitle: c.t("studio.designsPages", { count: designPageCount(d, d.demo ? tabs : null) }), status: d.demo || d.projectTemplate ? first : isNewDesign(d) ? isNew : null, filters: ["yallapp"] })),
      ...own.map((d): Row => ({ id: `o:${d.id}`, title: d.name, subtitle: c.t("studio.designsPages", { count: d.pages }), meta: [c.t(d.source === "saved" ? "studio.designsTagMine" : "studio.designsTagImported"), day(c, d.createdAt)], filters: [d.source] })),
      ...templates.map((t): Row => ({ id: `t:${t.id}`, title: t.name, subtitle: summaryOf(t.page.body) || null, image: shownUrl(c, pictureOf(t.page.body)), meta: [c.t("studio.myTemplates")], filters: ["templates"] })),
    ];
  },
  detail: async (c, id): Promise<Detail | null> => {
    const k = await kitOf(c);
    const projectPages = k.layout.pages.filter((p) => p.studio).map((p) => ({ value: p.slug, label: pageTitle(c, p, k.draft.main) }));
    if (id.startsWith("t:")) {
      const mine = (await c.store.listStudioTemplates(c.app.clientId)).find((t) => `t:${t.id}` === id);
      if (!mine) return null;
      return {
        title: mine.name,
        images: [shownUrl(c, pictureOf(mine.page.body))],
        sections: [{ title: null, text: summaryOf(mine.page.body) || null, facts: [fact(c.t("phoneStudio.kind"), c.t("studio.myTemplates"))] }],
        actions: [{ id: "use_template", label: c.t("phoneStudio.useTemplate"), tone: "primary", confirm: c.t("studio.templatesIntro"), fields: [field.select("slug", c.t("phoneStudio.onPage"), k.pages.map((p) => ({ ...p })), { required: true })], values: { slug: k.pages[0]?.value ?? "" } }],
        canDelete: true,
        deleteText: c.t("studioKit.deleteTemplateConfirm", { name: mine.name }),
      };
    }
    const file = await fileOf(k, id);
    if (!file) return null;
    const mine = id.startsWith("o:");
    const own = mine ? await c.store.getStudioDesign(c.app.clientId, id.slice(2)) : null;
    const name = own?.name ?? file.name;
    const font = file.look?.font?.trim();
    return {
      title: name,
      subtitle: font ? c.t("studio.designsMeta", { count: file.pages.length, font }) : c.t("studio.designsPages", { count: file.pages.length }),
      images: file.pages.slice(0, 8).map((p) => shownUrl(c, pictureOf(p.studio.body))),
      sections: [
        { title: null, text: c.t("studio.designsNote") },
        { title: c.t("phoneStudio.pages"), lines: file.pages.map((p) => ({ title: p.title, detail: summaryOf(p.studio.body) || null, image: shownUrl(c, pictureOf(p.studio.body)) })) },
        { title: c.t("phoneStudio.look"), facts: [fact(c.t("studio.font"), font), fact(c.t("phoneStudio.mainColour"), file.look?.primary_color), fact(c.t("phoneStudio.secondColour"), file.look?.secondary_color), fact(c.t("studio.bottomTabs"), file.look?.tabs?.length ? formatList(c.lang, file.look.tabs.map((tab) => tab.label)) : null)] },
      ],
      actions: [
        { id: "replace", label: c.t("studio.designsReplaceAll"), tone: "primary", confirm: c.t("phoneStudio.replaceAsk", { name }), fields: [keepField(c)], values: { keep: "on" } },
        ...(projectPages.length
          ? [
              {
                id: "one_page",
                label: c.t("phoneStudio.designOnePage"),
                fields: [field.select("slug", c.t("phoneStudio.onPage"), projectPages, { required: true }), field.select("page", c.t("phoneStudio.fromPage"), file.pages.map((p, i) => ({ value: String(i), label: p.title })), { required: true }), keepField(c)],
                values: { slug: projectPages[0]!.value, page: "0", keep: "on" },
              },
            ]
          : []),
      ],
      canDelete: mine,
      deleteText: c.t("studioKit.deleteDesignConfirm", { name }),
    };
  },
  remove: removesBy(deleteOwn),
  acts: {
    ...draftActs,
    save_mine: doing(async ({ c, sent }) => {
      const draft = await draftOf(c);
      return keepDesign(c, "saved", sent.values.name ?? "", { kind: "project", name: sent.values.name?.trim() || appLabel(c.app), made_at: c.now.toISOString(), languages: draft.layout.languages, pages: filePages(draft.layout.pages), look: projectLook(c, draft), pictures: {}, fonts: [] });
    }),
    replace: changes(async ({ c, id, sent }, layout) => {
      const k = await kitOf(c);
      const file = await fileOf(k, id);
      if (!file) throw gone(c);
      return applyFile(k, layout, file, { mode: "project", slug: "", page: 0, keep: sent.values.keep === "on" });
    }),
    one_page: changes(async ({ c, id, sent }, layout) => {
      const k = await kitOf(c);
      const file = await fileOf(k, id);
      const slug = sent.values.slug ?? "";
      if (!file || !pageOf(layout, slug)?.studio) throw gone(c);
      return applyFile(k, layout, file, { mode: "page", slug, page: Number(sent.values.page) || 0, keep: sent.values.keep === "on" });
    }),
    use_template: changes(async ({ c, id, sent }, layout) => {
      const page = pageOf(layout, sent.values.slug);
      if (!page) throw gone(c);
      const { pageFrom } = await import("./your-studio-pages");
      const studio = await pageFrom(await kitOf(c), `mine:${id.slice(2)}`, page.studio);
      return { ...layout, pages: layout.pages.map((p) => (p === page ? { ...p, studio, updated_at: new Date().toISOString() } : p)) };
    }),
  },
};

// The templates from Studio Market the account has

const STATES: Record<LicenceState, { tone: Status["tone"]; key: "stateActive" | "stateEnding" | "stateNotApplied" | "stateReplaced" | "stateEnded" }> = {
  active: { tone: "good", key: "stateActive" },
  ending: { tone: "warn", key: "stateEnding" },
  not_applied: { tone: "neutral", key: "stateNotApplied" },
  replaced: { tone: "neutral", key: "stateReplaced" },
  ended: { tone: "bad", key: "stateEnded" },
};
const rowsOf = (c: Content) => buyerLicences(c.store, c.app.clientId, c.owner.apps, c.lang, c.now);
const running = (r: LicenceRow) => r.state === "active" || r.state === "ending";
const planName = (c: Content, r: LicenceRow) => (r.licence.plan === "free" ? c.t("studioMarket.free") : c.tk(`studioMarket.plan_${r.licence.plan}`));
const ends = (c: Content, r: LicenceRow) => (r.licence.endsAt ? c.t(r.state === "ended" ? "studioMarket.endedOn" : "studioMarket.endsOn", { date: day(c, r.licence.endsAt)! }) : c.t("studioMarket.gotOn", { date: day(c, r.licence.startsAt)! }));

/** What happens with it: until when, what replaced it, where it can go. */
function after(c: Content, r: LicenceRow): string {
  const { t } = c;
  const { licence } = r;
  const date = licence.endsAt ? day(c, licence.endsAt)! : null;
  if (running(r) && date) return t("studioMarket.afterPaid", { date });
  if (running(r) && licence.plan === "life") return t("studioMarket.afterLife");
  if (r.state === "ended" && date) return t(licence.afterEnd === "restore" ? "studioMarket.afterEndedRestore" : "studioMarket.afterEndedKeep", { date });
  if (licence.plan !== "free" && r.state !== "ended") return date ? t("studioMarket.afterPaidWaiting", { date }) : t("studioMarket.afterLife");
  if (r.state === "active") return t("studioMarket.afterActive");
  if (r.state === "replaced" && r.replacedBy) return t("studioMarket.afterReplaced", { name: r.replacedBy.title, date: day(c, r.replacedBy.at)! });
  if (r.state === "ended") return t("studioMarket.afterEnded");
  return t("studioMarket.afterNotApplied", { kinds: formatList(c.lang, r.card.kinds.map((x) => c.k(x.name)), "disjunction") });
}
const appsFor = (c: Content, r: LicenceRow) => c.owner.apps.filter((a) => templateFits(r.template, a) && a.id !== r.licence.appId).map((a) => ({ value: a.id, label: appLabel(a) }));
const movesTo = (c: Content, r: LicenceRow) => (r.app ? c.owner.apps.filter((a) => a.id !== r.app!.id && appKindId(a) === appKindId(r.app!) && templateFits(r.template, a)).map((a) => ({ value: a.id, label: appLabel(a) })) : []);

/** The page's own answer: where its action goes says how it ended. */
const market = (action: (data: FormData) => Promise<void>, data: (ask: Ask, r: LicenceRow) => Record<string, string>) =>
  doing(async (ask): Promise<FormState> => {
    const { c, id } = ask;
    const r = (await rowsOf(c)).find((x) => x.licence.id === id);
    if (!r) throw gone(c);
    const form = new FormData();
    for (const [name, value] of Object.entries(data(ask, r))) form.set(name, value);
    try {
      await action(form);
      return { ok: true };
    } catch (error) {
      const to = redirectedTo(error);
      const query = to ? new URLSearchParams(to.split("?")[1] ?? "") : null;
      const key = query?.get("done") ?? query?.get("error");
      if (!query || !key) throw error;
      const message = key in marketWords.known ? c.tk(`studioMarket.known.${key}`) : c.t("phoneStudio.gone");
      const detail = query.get("detail");
      return query.has("done") ? { ok: true, message } : { message: detail ? `${message}\n${c.k(detail)}` : message };
    }
  });

export const owned: Collection = {
  id: "studio-owned",
  icon: "storefront",
  group: "app",
  permission: "billing",
  listed: false,
  modern: true,
  has: studioOnly,
  label: (c) => c.t("phoneStudio.marketTemplates"),
  empty: (c) => c.t("studioMarket.mineEmptyText"),
  filters: (c) => [
    { value: "active", label: c.t("studioMarket.stateActive") },
    { value: "ended", label: c.t("studioMarket.stateEnded") },
    { value: "not_applied", label: c.t("studioMarket.stateNotApplied") },
  ],
  head: async (c) => {
    const rows = await rowsOf(c);
    const tile = (label: string, fits: (r: LicenceRow) => boolean) => ({ label, value: String(rows.filter(fits).length) });
    return [{ title: null, text: c.t("studioMarket.mineIntro"), tiles: [tile(c.t("studioMarket.statActive"), (r) => r.state === "active"), tile(c.t("studioMarket.statEnding"), (r) => r.state === "ending"), tile(c.t("studioMarket.statNotApplied"), (r) => r.state === "not_applied" || r.state === "replaced"), tile(c.t("studioMarket.statEnded"), (r) => r.state === "ended")] }];
  },
  list: async (c) =>
    (await rowsOf(c)).map((r) => ({
      id: r.licence.id,
      title: r.card.title,
      subtitle: r.card.designer.name,
      status: { label: c.t(`studioMarket.${STATES[r.state].key}`), tone: STATES[r.state].tone },
      meta: [r.app ? appLabel(r.app) : null, planName(c, r), ends(c, r), r.update ? c.t("studioMarket.updateHint") : null],
      filters: [running(r) ? "active" : r.state === "ended" ? "ended" : "not_applied"],
    })),
  detail: async (c, id) => {
    const { t } = c;
    const r = (await rowsOf(c)).find((x) => x.licence.id === id);
    if (!r) return null;
    const on = running(r) && r.application && r.app;
    const fitting = r.state === "not_applied" || r.state === "replaced" ? appsFor(c, r) : [];
    const targets = on ? movesTo(c, r) : [];
    return {
      title: r.card.title,
      subtitle: r.card.designer.name,
      status: { label: t(`studioMarket.${STATES[r.state].key}`), tone: STATES[r.state].tone },
      sections: [
        { title: null, text: after(c, r), facts: [fact(t("studioMarket.colApp"), r.app ? appLabel(r.app) : null), fact(t("studioMarket.colPlan"), planName(c, r)), fact(t("phoneStudio.dates"), ends(c, r))] },
        ...(r.update ? [{ title: null, tone: "info" as const, text: t("studioMarket.updateHint"), actions: [{ id: "update", label: t("studioMarket.update"), tone: "primary" as const }] }] : []),
        ...(on
          ? [
              {
                title: t("studioMarket.switchTitle"),
                text: `${targets.length ? t("studioMarket.switchText", { name: r.card.title, from: appLabel(r.app) }) : t("studioMarket.noOtherApp", { kind: c.k(kindOf(r.app!).name) })}\n${r.mayMove || !r.nextMove ? t("studioMarket.moveRule") : t("studioMarket.moveNext", { date: day(c, r.nextMove)! })}`,
                actions: [targets.length > 0 && r.mayMove && { id: "switch", label: t("studioMarket.moveIt"), fields: [field.select("to", t("studioMarket.moveTo"), targets, { required: true })], values: { to: targets[0]!.value } }],
              },
            ]
          : []),
      ],
      actions: [
        ...(fitting.length ? [{ id: "apply", label: t("studioMarket.applyToApp"), tone: "primary" as const, fields: [field.select("app", t("studioMarket.chooseApp"), fitting, { required: true })], values: { app: fitting.find((a) => a.value === c.app.id)?.value ?? fitting[0]!.value } }] : []),
        ...(r.application && r.app ? [{ id: "restore", label: t("studioMarket.restore"), tone: "danger" as const, confirm: t("studioMarket.restoreConfirm", { app: appLabel(r.app), name: r.card.title }) }] : []),
      ],
    };
  },
  acts: {
    apply: market(applyLicenceAction, ({ id, sent }) => ({ licence: id, app: sent.values.app ?? "" })),
    update: market(updateTemplateAction, (_ask, r) => ({ application: r.application?.id ?? "" })),
    restore: market(restoreTemplateAction, (_ask, r) => ({ application: r.application?.id ?? "" })),
    switch: market(moveTemplateAction, ({ id, sent }) => ({ licence: id, to: sent.values.to ?? "" })),
  },
};
