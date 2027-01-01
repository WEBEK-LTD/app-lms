import { removeAllSamplesAction } from "@/app/actions/samples";
import { firstStepsAction } from "@/app/actions/start";
import { saveCustomAppLookAction, uploadCustomAppLogoAction } from "@/app/actions/studio-custom-app";
import { acceptLiabilityAction } from "@/app/actions/studio-projects";
import type { DashKey } from "@/i18n/dashboard";
import { customAppOf } from "../../../custom-apps";
import { editorDefaults, editorFields, editorOf, effectiveValues, localized, TEXT_LANGS, type EditorField } from "../../../custom-apps/editor";
import { demoIdOf } from "../../../demo/constants";
import { demoItems } from "../../../demo/picker";
import { FIRST_STEPS, firstStepsView, startedFromName } from "../../../demo/start";
import { effectivePlans } from "../../../entitlements";
import { hasReviewSignIn } from "../../../publishing/review-account";
import { canHaveSamples, countList, sampleTotal, samplesLeft } from "../../../samples/lists";
import { liabilityDue } from "../../../studio/liability";
import { deliveryOverview, studioProjectCard } from "../../../studio/projects";
import { count, dayTime, field, joined, section, wordsOnly } from "../build";
import type { Action, Collection, Content, Field, Line, Picture, Section, To } from "../types";
import { SAMPLES_AT, says } from "./your-parts";
import { doing, gone, movesBy, savesBy, studioOnly, wrong, type Ask } from "./your-studio-draft";
import { pictureOf } from "./your-studio-names";
import { shownUrl } from "./your-studio-controls";

/** 326 A Studio project's overview, and the editor of an app built from a design of its own (custom-apps/). */

const license = (c: Content) => c.owner.licenses.find((l) => l.appId === c.app.id) ?? null;
const SOURCES = { catalog: "studio.srcCatalogShort", wordpress: "studio.srcWordpress", shopify: "studio.srcShopify", custom_api: "studio.srcApi", none: "studio.srcNone" } as const;
const at = (collection: string | null | undefined): { to?: To } => (collection ? { to: { collection } } : {});

/** What is left before the app goes out: each step opens where it is done. */
async function steps(c: Content, card: Awaited<ReturnType<typeof studioProjectCard>>, delivery: Awaited<ReturnType<typeof deliveryOverview>> | null): Promise<{ done: boolean; label: string; to?: To }[]> {
  const { t } = c;
  const { app } = c;
  const items = !delivery && canHaveSamples(app) ? (app.appType === "realty" ? ({ list: "realty_projects", noun: "projects" } as const) : demoItems(demoIdOf(app))) : null;
  const own = items ? (await countList(c.store, app, items.list)).own : 0;
  return [
    { done: card.home !== null, label: t("studio.checkDesign"), ...at("studio-pages") },
    { done: Boolean(app.brandingDoneAt), label: t("studio.checkIdentity"), ...at("app-identity") },
    delivery ? { done: delivery.pricesSet, label: t("studio.checkDeliveryPrices"), ...at("delivery-settings") } : { done: Boolean(app.websiteDoneAt), label: t("studio.checkSource"), ...at("app-source") },
    ...(items ? [{ done: own > 0, label: t(`start.items.${items.noun}.own` as DashKey), ...at(SAMPLES_AT[items.list]) }] : []),
    { done: hasReviewSignIn(app), label: t(delivery ? "studio.checkReviewBoth" : "studio.checkReview"), ...at("store-review") },
    { done: card.published, label: t("studioKit.checkPublish"), ...at("studio-pages") },
    { done: card.plan !== null, label: t("studio.checkPlan"), ...at("your-plan") },
  ];
}

/** 127 The first steps of a project started from a demo, until they are done or hidden. */
async function firstSteps(c: Content): Promise<Section[]> {
  const view = await firstStepsView(c.store, c.app);
  if (!view) return [];
  const { t } = c;
  const demo = startedFromName(c.app, t) ?? "";
  const items = demoItems(view.demo);
  const left = await sampleTotal(c.store, c.app);
  const lines: Record<(typeof FIRST_STEPS)[number], Omit<Line, "status">> = {
    brand: { title: t("start.first.brand"), detail: t("start.first.brandText"), ...at("app-identity") },
    items: { title: c.tk(`start.items.${items.noun}.own`), detail: `${t("start.first.itemsText", { demo, items: t(`start.items.${items.noun}.has` as DashKey, { count: view.samples }) })} ${t("start.first.itemsDemo", { demo })}`, ...at(SAMPLES_AT[items.list]) },
    photos: { title: t("start.first.photos"), detail: t("phoneStudio.photosText"), ...at("studio-pages") },
    stores: { title: t("start.first.stores"), detail: t("start.first.storesText"), ...at("store-checklist") },
  };
  return [
    {
      title: t("start.first.title"),
      text: [t("start.first.progress", { done: FIRST_STEPS.filter((s) => view.done[s]).length, total: FIRST_STEPS.length }), left ? wordsOnly(t("start.first.note", { demo })) : null].filter(Boolean).join("\n"),
      lines: FIRST_STEPS.map((s) => ({ ...lines[s], status: view.done[s] ? { label: t("start.first.done"), tone: "good" } : null })),
      actions: [!view.done.photos && { id: "photos_done", label: t("phoneStudio.photosDone") }, { id: "hide_steps", label: t("start.first.hide") }],
    },
  ];
}
const firstStep = (step: string) => ({ action: says(async (data) => firstStepsAction(data), () => ({ ok: true })), data: (_c: Content, _id: string, _v: unknown, data: FormData) => (data.set("step", step), data.set("back", "/studio/editor")) });

export const project: Collection = {
  id: "studio-project",
  icon: "dashboard",
  group: "app",
  permission: "dashboard",
  page: true,
  modern: true,
  has: studioOnly,
  label: (c) => c.t("phoneStudio.project"),
  detail: async (c) => {
    const { t, app } = c;
    const card = await studioProjectCard(c.store, app, license(c), await effectivePlans(c.store), c.now);
    const delivery = app.appType === "delivery" ? await deliveryOverview(c.store, app, c.now) : null;
    const list = await steps(c, card, delivery);
    const done = list.filter((s) => s.done).length;
    const due = liabilityDue(app);
    const samples = await samplesLeft(c.store, app);
    const left = samples.reduce((sum, s) => sum + s.count, 0);
    const source = card.source.key === "platform" ? card.source.name : t(SOURCES[card.source.key]);
    return {
      title: card.name ?? t("studio.untitledProject"),
      subtitle: joined(c, [c.k(card.kindName), source, t("studio.pageCount", { count: card.pages }), t("studio.lastSaved", { time: dayTime(c, card.editedAt)! })]),
      status: card.published ? { label: t("studio.statePublished"), tone: "good" } : { label: t("studio.stateDraft"), tone: "neutral" },
      images: [card.home?.page ? shownUrl(c, pictureOf(card.home.page.body)) : null],
      sections: [
        ...(due
          ? [
              {
                title: t("shopTypes.noticeTitle"),
                tone: "warn" as const,
                text: [t(`shopTypes.type_${due.type.id}` as DashKey), t("shopTypes.noticeIntro"), t(`shopTypes.notice_${due.kind}` as DashKey), t("shopTypes.noticeNote")].join("\n\n"),
                // The account's owner accepts it, never a team member.
                actions: [c.owner.access?.role === "owner" && { id: "accept_liability", label: t("shopTypes.noticeAccept"), tone: "primary" as const }],
              },
            ]
          : []),
        {
          title: null,
          tiles: [
            ...(delivery
              ? [{ label: t("studio.statShipmentsToday"), value: count(c, delivery.shipmentsToday) }, { label: t("studio.statCouriersOnDuty"), value: count(c, delivery.couriersOnDuty) }]
              : [{ label: t("studio.statPages"), value: count(c, card.pages), ...at("studio-pages") }, { label: t("studio.statLanguages"), value: count(c, card.languages), ...at("app-languages") }]),
            { label: t("studio.statPlan"), value: card.plan ?? t("studio.noPlanYet"), tone: card.plan ? ("good" as const) : ("warn" as const), ...at("your-plan") },
          ],
        },
        ...(await firstSteps(c)),
        ...(left
          ? [
              {
                title: t("samples.allTitle", { count: left }),
                text: t("samples.allText"),
                facts: samples[0] && SAMPLES_AT[samples[0].list] ? [{ label: t("samples.seeThem"), value: count(c, samples[0].count), ...at(SAMPLES_AT[samples[0].list]) }] : [],
                actions: [{ id: "remove_samples", label: t("samples.removeEverything"), tone: "danger" as const, confirm: t("phoneStudio.removeSamples", { count: left }) }],
              },
            ]
          : []),
        {
          title: t("studio.beforePublish"),
          text: done === list.length ? t("studio.allStepsDone") : t("studio.stepsDone", { done, total: list.length }),
          lines: list.map((s) => ({ title: s.label, status: s.done ? { label: t("studio.stepDone"), tone: "good" } : { label: t("phoneStudio.toDo"), tone: "warn" }, ...(s.to ? { to: s.to } : {}) })),
        },
      ],
    };
  },
  acts: {
    accept_liability: { permission: "dashboard", action: async (_data, who) => (await acceptLiabilityAction(), { ok: true, message: who.t("phoneStudio.accepted") }) },
    photos_done: firstStep("photos"),
    hide_steps: firstStep("hide"),
    remove_samples: {
      action: says(removeAllSamplesAction, (to, who) => ({ ok: true, message: who.t("samples.removed", { count: Number(/samplesRemoved=all\.(\d+)/.exec(to)?.[1] ?? 0) }) })),
      data: (_c, _id, _v, data) => data.set("back", "/studio/project"),
    },
  },
};

// An app built from its own design: the fields its design opens to the owner

type Values = Record<string, unknown>;
const lookOf = async (c: Content) => {
  const app = await customAppOf(c.store, c.app);
  if (!app) return null;
  const schema = editorOf(app.slug);
  const look = await c.store.getCustomAppLook(c.app.id);
  return { app, schema, defaults: editorDefaults(schema), values: effectiveValues(schema, look?.customAppId === app.id ? look.values : null) };
};
type Look = NonNullable<Awaited<ReturnType<typeof lookOf>>>;
const mapOf = (value: unknown) => (value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, unknown>) : {});
type Shown = { id: string; visible: boolean };
const sectionsOf = (value: unknown) => (Array.isArray(value) ? (value as Shown[]) : []);

function fieldsOf(c: Content, f: EditorField, l: Look): Field[] {
  const { t } = c;
  const label = localized(f.label, c.lang);
  switch (f.type) {
    case "color":
      return [field.colour(f.id, label, { hint: `${t("customLook.backToDesign")}: ${f.default}` })];
    case "image":
      return [field.pictures(f.id, label, 1, { hint: `${t("customLook.logoHint")}\n${t("phoneStudio.designedLogo")}` })];
    case "text":
      return TEXT_LANGS.map((lang) => field[f.long ? "long" : "text"](`${f.id}.${lang}`, `${label} · ${t(lang === "en" ? "customLook.textEn" : "customLook.textAr")}`, { max: f.maxLength }));
    case "toggle":
      return [field.switch(f.id, label)];
    case "link":
      return [field.text(f.id, label, { max: 500, hint: t("customLook.linkHint") })];
    case "sections":
      return [field.checks(f.id, label, sectionsOf(l.values[f.id]).map((row) => ({ value: `${f.id}.${row.id}`, label: localized(f.items.find((i) => i.id === row.id)?.label ?? { en: row.id }, c.lang) })), { hint: t("phoneStudio.sectionOrder") })];
    case "toggles":
      return [field.checks(f.id, label, f.items.map((i) => ({ value: `${f.id}.${i.id}`, label: localized(i.label, c.lang) })))];
    case "links":
      return f.items.map((i) => field.text(`${f.id}.${i.id}`, `${label} · ${localized(i.label, c.lang)}`, { max: 500, hint: `${t("customLook.linkHint")}\n${t("customLook.linkDefault", { path: i.default })}` }));
  }
}

function valuesOf(f: EditorField, value: unknown): Record<string, string> {
  const map = mapOf(value);
  switch (f.type) {
    case "image":
      return {};
    case "text":
      return Object.fromEntries(TEXT_LANGS.map((lang) => [`${f.id}.${lang}`, String(map[lang] ?? "")]));
    case "toggle":
      return { [f.id]: value === true ? "on" : "" };
    case "sections":
      return Object.fromEntries(sectionsOf(value).map((row) => [`${f.id}.${row.id}`, row.visible ? "on" : ""]));
    case "toggles":
      return Object.fromEntries(f.items.map((i) => [`${f.id}.${i.id}`, map[i.id] === false ? "" : "on"]));
    case "links":
      return Object.fromEntries(f.items.map((i) => [`${f.id}.${i.id}`, String(map[i.id] ?? "")]));
    default:
      return { [f.id]: typeof value === "string" ? value : "" };
  }
}

/** The values as the page's hidden field sends them, from what the phone sent. */
async function sentValues({ sent }: Ask, l: Look): Promise<Values> {
  const out: Values = { ...l.values };
  const text = (name: string) => sent.values[name] ?? "";
  for (const f of editorFields(l.schema)) {
    switch (f.type) {
      case "image": {
        const { kept, added } = sent.pictures[f.id] ?? { kept: [], added: [] };
        if (added[0]) {
          const data = new FormData();
          data.set("image", added[0]);
          const r = await uploadCustomAppLogoAction({}, data);
          if (!r.ok || !r.values?.url) throw wrong(f.id, r.message ?? "");
          out[f.id] = r.values.url;
        } else if (!kept.length) out[f.id] = null;
        break;
      }
      case "text":
        out[f.id] = Object.fromEntries(TEXT_LANGS.map((lang) => [lang, text(`${f.id}.${lang}`)]));
        break;
      case "toggle":
        out[f.id] = text(f.id) === "on";
        break;
      case "sections":
        out[f.id] = sectionsOf(l.values[f.id]).map((row) => ({ ...row, visible: text(`${f.id}.${row.id}`) === "on" }));
        break;
      case "toggles":
        out[f.id] = Object.fromEntries(f.items.map((i) => [i.id, text(`${f.id}.${i.id}`) === "on"]));
        break;
      case "links":
        out[f.id] = Object.fromEntries(f.items.map((i) => [i.id, text(`${f.id}.${i.id}`)]));
        break;
      default:
        // An empty colour or link is the design's own again.
        out[f.id] = text(f.id).trim() || l.defaults[f.id];
    }
  }
  return out;
}
const saveValues = (values: Values) => {
  const data = new FormData();
  data.set("values", JSON.stringify(values));
  return saveCustomAppLookAction({}, data);
};
const isPicture = (value: unknown): value is string => typeof value === "string" && value !== "";

export const custom: Collection = {
  id: "studio-custom",
  icon: "draw",
  group: "app",
  permission: "settings",
  single: true,
  modern: true,
  shown: async (c) => Boolean(await customAppOf(c.store, c.app)),
  label: (c) => c.t("phoneStudio.customApp"),
  head: async (c) => {
    const l = await lookOf(c);
    if (!l) return [];
    const fields = editorFields(l.schema);
    return [
      { title: c.t("customLook.banner", { name: l.app.name }), text: [c.t("customLook.bannerLine"), fields.length ? c.t("customLook.publishNote") : c.t("customLook.noFields")].join("\n"), facts: fields.filter((f) => f.type === "sections").map((f) => ({ label: localized(f.label, c.lang), value: c.t("phoneStudio.changeOrder"), to: { collection: "studio-custom-order", parent: f.id } })) },
    ];
  },
  form: async (c) => {
    const l = await lookOf(c);
    if (!l) return null;
    const pictures: Record<string, Picture[]> = {};
    for (const f of editorFields(l.schema)) if (f.type === "image") pictures[f.id] = isPicture(l.values[f.id]) ? [{ id: "now", url: shownUrl(c, l.values[f.id] as string) }] : [];
    return { fields: l.schema.groups.flatMap((g) => section(localized(g.title, c.lang), g.fields.flatMap((f) => fieldsOf(c, f, l)))), values: Object.assign({}, ...editorFields(l.schema).map((f) => valuesOf(f, l.values[f.id]))) as Record<string, string>, pictures };
  },
  save: savesBy(async (ask) => {
    const l = await lookOf(ask.c);
    if (!l) throw gone(ask.c);
    return saveValues(await sentValues(ask, l));
  }),
};

/** The order of its sections, and which ones show. */
const changesOrder = (change: (rows: Shown[], i: number, ask: Ask) => Shown[]) => async (ask: Ask) => {
  const l = await lookOf(ask.c);
  const rows = sectionsOf(l?.values[ask.c.parent ?? ""]);
  const i = rows.findIndex((row) => row.id === ask.id);
  if (!l || i < 0) throw gone(ask.c);
  return saveValues({ ...l.values, [ask.c.parent!]: change(rows, i, ask) });
};
const orderField = async (c: Content) => {
  const l = await lookOf(c);
  const f = l && editorFields(l.schema).find((x) => x.id === c.parent && x.type === "sections");
  return f?.type === "sections" ? { f, rows: sectionsOf(l!.values[f.id]) } : null;
};
export const customOrder: Collection = {
  id: "studio-custom-order",
  icon: "list",
  group: "app",
  permission: "settings",
  parent: "studio-custom",
  listed: false,
  modern: true,
  label: (c) => c.t("phoneStudio.changeOrder"),
  list: async (c) => {
    const found = await orderField(c);
    return (found?.rows ?? []).map((row) => ({ id: row.id, title: localized(found!.f.items.find((i) => i.id === row.id)?.label ?? { en: row.id }, c.lang), status: row.visible ? { label: c.t("customLook.on"), tone: "good" } : { label: c.t("customLook.off"), tone: "neutral" } }));
  },
  detail: async (c, id) => {
    const found = await orderField(c);
    const row = found?.rows.find((x) => x.id === id);
    if (!row) return null;
    const action: Action = row.visible ? { id: "hide", label: c.t("studio.hideItem") } : { id: "show", label: c.t("studio.showItem") };
    return { title: localized(found!.f.items.find((i) => i.id === id)?.label ?? { en: id }, c.lang), status: { label: c.t(row.visible ? "customLook.on" : "customLook.off"), tone: row.visible ? "good" : "neutral" }, sections: [], actions: [action] };
  },
  move: movesBy(changesOrder((rows, i, { step }) => {
    const to = i + (step === "up" ? -1 : 1);
    if (to < 0 || to >= rows.length) return rows;
    const next = [...rows];
    [next[i], next[to]] = [next[to]!, next[i]!];
    return next;
  })),
  acts: { hide: doing(changesOrder((rows, i) => rows.map((r, at_) => (at_ === i ? { ...r, visible: false } : r)))), show: doing(changesOrder((rows, i) => rows.map((r, at_) => (at_ === i ? { ...r, visible: true } : r)))) },
};
