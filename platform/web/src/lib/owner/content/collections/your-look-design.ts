import { applyDesignAction, deleteOwnFontAction, restoreLayoutVersionAction, uploadOwnFontAction } from "@/app/actions/pages";
import { removeAllSamplesAction } from "@/app/actions/samples";
import { firstStepsAction } from "@/app/actions/start";
import type { DashKey } from "@/i18n/dashboard";
import { appZone } from "../../../analytics/zone";
import { APP_FONTS, type AppFont } from "../../../build-config/types";
import { FIRST_STEPS, firstStepsView, startedFromName, type FirstStep } from "../../../demo/start";
import { demoItems } from "../../../demo/picker";
import { DEFAULT_ARABIC_FONT, FREE_FONT_COUNT, freeFonts } from "../../../fonts/catalog";
import { OWN_FONT_LIMITS, ownFontView } from "../../../fonts/own";
import { mediaChoices } from "../../../media/choices";
import { formatBytes } from "../../../media/quota";
import { getMediaStorage } from "../../../media/storage";
import { designFitsApp, designsForApp, findDesign } from "../../../pages/designs/catalog";
import { isEditorRefused } from "../../../pages/editor-access";
import { CARD_LABELS, CORNER_LABELS, TEMPLATE_LABELS, THEME_MODE_LABELS } from "../../../pages/labels";
import { designLayout, hasUnpublishedChanges, layoutHistory, loadLayout } from "../../../pages/layout";
import { SHAPE_NAMES } from "../../../pages/picture-library";
import { layoutProblem } from "../../../pages/problem";
import { SOURCE_NAMES } from "../../../pages/sources";
import { APP_TEMPLATES, appHeader, CARD_STYLES, CORNERS, HEADER_ICONS, HEADER_LAYOUTS, MAX_HEADER_ICONS, THEME_MODES, type Appearance, type HeaderIcon, type HeaderLayout, type ItemSource } from "../../../pages/types";
import { parseLayoutContent } from "../../../pages/validate";
import { LIST_PAGE, sampleTotal } from "../../../samples/lists";
import { dayTime, fact, field, section, wordsOnly } from "../build";
import type { Collection, Content, Field, Option, Section } from "../types";
import { designOf, draftActs, ended, edits, entriesOf, isRegular, lookPage, runs, send, sends, stepsOf, withUndo } from "./your-look-kit";
import { note, SAMPLES_AT, says } from "./your-parts";

/** 326 Pages & look (Dashboard › Pages & look, a regular app's editor): the draft, publishing and its history, the designs, the look and the fonts. */

const common = { ...lookPage, has: isRegular } as const;
const reach: Partial<Record<string, DashKey>> = { hosted: "pages.reachHosted", wordpress: "pages.reachWordpress", setup_requested: "pages.reachSetup" };

// ——— The page itself ———

/** 127 The first steps of an app started from a demo, until they are done or hidden. */
async function firstSteps(c: Content): Promise<Section[]> {
  const view = await firstStepsView(c.store, c.app);
  if (!view) return [];
  const demo = startedFromName(c.app, c.t) ?? "";
  const items = demoItems(view.demo);
  const left = await sampleTotal(c.store, c.app);
  const done = FIRST_STEPS.filter((s) => view.done[s]).length;
  const own = SAMPLES_AT[items.list];
  const say: Record<FirstStep, { title: string; text: string; to?: string | null }> = {
    brand: { title: c.t("start.first.brand"), text: c.t("start.first.brandText"), to: "app-identity" },
    items: { title: c.tk(`start.items.${items.noun}.own`), text: `${c.t("start.first.itemsText", { demo, items: c.t(`start.items.${items.noun}.has` as DashKey, { count: view.samples }) })} ${c.t("start.first.itemsDemo", { demo })}`, to: LIST_PAGE[items.list] ? own : null },
    photos: { title: c.t("start.first.photos"), text: c.t("phoneLook.photosText"), to: "design-pages" },
    stores: { title: c.t("start.first.stores"), text: c.t("start.first.storesText"), to: "store-listing" },
  };
  return [
    {
      title: c.t("start.first.title"),
      text: [c.t("start.first.progress", { done, total: FIRST_STEPS.length }), left > 0 ? wordsOnly(c.t("start.first.note", { demo })) : null].filter(Boolean).join("\n"),
      lines: FIRST_STEPS.map((s) => ({ title: say[s].title, detail: say[s].text, status: view.done[s] ? { label: c.t("start.first.done"), tone: "good" } : null, ...(say[s].to ? { to: { collection: say[s].to } } : {}) })),
      actions: [
        !view.done.photos && { id: "photos-done", label: c.t("phoneLook.photosDone") },
        left > 0 && { id: "remove-samples", label: c.t("start.first.remove"), tone: "danger", confirm: c.t("phoneLook.removeSamples", { count: left }) },
        { id: "hide-steps", label: c.t("start.first.hide") },
      ],
    },
  ];
}

const design: Collection = {
  ...common,
  id: "app-design",
  icon: "palette",
  label: (c) => c.t("pages.title"),
  page: true,
  detail: async (c) => {
    const d = await designOf(c);
    const { record, draft, plan } = d;
    const [zone, steps, history, fonts, saved, designs] = await Promise.all([appZone(c.store, c.app), stepsOf(c, c.app, record), layoutHistory(c.store, c.app.id), c.store.listOwnFonts(c.app.id), c.store.listSavedSections(c.app.clientId), designsForApp(c.store, c.app)]);
    const changes = hasUnpublishedChanges(record);
    const parsed = parseLayoutContent(draft, { app: c.app, now: c.now, ownFonts: fonts.map((f) => f.family) });
    const how = reach[c.app.backend];
    const child = (collection: string, label: string, count?: number) => ({ collection, label, ...(count === undefined ? {} : { count }) });
    return {
      title: c.t("pages.title"),
      subtitle: c.t("phoneLook.designIntro"),
      status: changes && record.published ? { label: c.t("pages.unpublished"), tone: "warn" } : record.published ? { label: c.t("phoneLook.allPublished"), tone: "good" } : { label: c.t("phoneLook.notPublished"), tone: "neutral" },
      sections: [
        ...(how ? [] : [note(c.t("pages.ownApi"), "warn")]),
        {
          title: c.t("pages.draftSection"),
          text: [
            c.t("pages.savedAt", { date: dayTime(c, record.draftUpdatedAt, zone)! }),
            record.published && record.publishedAt ? c.t("pages.publishedVersion", { version: record.published.version, date: dayTime(c, record.publishedAt, zone)! }) : c.t("pages.notYet"),
            how && c.t(how),
          ].filter(Boolean).join("\n"),
          actions: [
            { id: "publish", label: c.t("pages.publish"), tone: "primary", confirm: c.t("phoneLook.publishAsk") },
            steps.past.length > 0 && { id: "undo", label: c.t("pages.undo") },
            steps.future.length > 0 && { id: "redo", label: c.t("pages.redo") },
            changes && { id: "discard", label: c.t("pages.discardDraft"), tone: "danger", confirm: c.t(record.published ? "pages.discardPublished" : "pages.discardStarting") },
          ],
        },
        // The app's kind or its plan may have changed since these were saved.
        ...(parsed.ok ? [] : [{ title: c.t("pages.fix"), tone: "warn" as const, lines: parsed.errors.map((e) => ({ title: layoutProblem(e, c.t, c.k) })) }]),
        ...(plan.editor ? [] : [note(c.t("pages.readyMade", { plan: plan.info?.name ?? "" }))]),
        ...(await firstSteps(c)),
      ],
      children: [
        ...(plan.editor ? [child("design-pages", c.t("pages.panelPages"), draft.pages.length), child("design-tabs", c.t("pages.bottomTabs"), draft.tabs.length), child("design-menu", c.t("pages.sideMenu"), draft.menu?.length ?? 0)] : []),
        child("design-look", c.t("pages.panelLook")),
        { ...child("app-identity", c.t("phoneLook.identity")), to: { collection: "app-identity" } },
        ...(plan.editor && designs.length ? [child("design-designs", c.t("phoneLook.designs"), designs.length)] : []),
        child("design-figma", c.t("pages.lookFigma")),
        child("design-fonts", c.t("pages.ownFonts"), fonts.length),
        ...(plan.editor && !plan.basic ? [child("design-sections", c.t("pages.yourSections"), saved.length)] : []),
        { ...child("app-languages", c.t("pages.panelLanguages"), draft.languages.available.length), to: { collection: "app-languages" } },
        ...(history.length ? [child("design-versions", c.t("pages.historyList"), history.length)] : []),
      ],
    };
  },
  acts: {
    ...draftActs,
    "photos-done": { action: says(async (data) => firstStepsAction(data), () => ({ ok: true })), data: (_c, _id, _v, data) => (data.set("step", "photos"), data.set("back", "/dashboard/pages")) },
    "hide-steps": { action: says(async (data) => firstStepsAction(data), () => ({ ok: true })), data: (_c, _id, _v, data) => (data.set("step", "hide"), data.set("back", "/dashboard/pages")) },
    "remove-samples": {
      action: says(async (data) => removeAllSamplesAction(data), (to, who) => ({ ok: true, message: who.t("samples.removed", { count: Number(/samplesRemoved=all\.(\d+)/.exec(to)?.[1] ?? 0) }) })),
      data: (_c, _id, _v, data) => data.set("back", "/dashboard/pages"),
    },
  },
};

// ——— The look ———

const TEMPLATE_TEXT = { classic: "pages.templateClassic", bold: "pages.templateBold", minimal: "pages.templateMinimal" } as const;
const HEADER_TEXT = { title: ["pages.headerTitle", "pages.headerTitleText"], centered: ["pages.headerCentered", "pages.headerCenteredText"], logo: ["pages.headerLogo", "pages.headerLogoText"], search: ["pages.headerSearch", "pages.headerSearchText"] } as const;
const HEADER_ICON_TEXT = { search: "pages.headerIconSearch", cart: "pages.headerIconCart", notifications: "pages.headerIconNotifications", chat: "pages.headerIconChat", account: "pages.headerIconAccount" } as const;
/** What is chosen, said under it. */
const explained = (name: string, texts: [string, string][]): Field[] => texts.map(([value, label]) => field.info(`${name}_${value}`, label, { when: { field: name, is: [value] } }));
export const named = (names: readonly (string | null | undefined)[]): Option[] => [...new Set(names.filter((n): n is string => Boolean(n)))].map((value) => ({ value, label: value }));

const look: Collection = {
  ...common,
  id: "design-look",
  icon: "draw",
  parent: "app-design",
  single: true,
  label: (c) => c.t("pages.panelLook"),
  head: async (c) => {
    const { draft } = await designOf(c);
    return [
      ...(draft.look_mode === "figma" && draft.figma_look ? [note(c.t("pages.figmaControls"))] : []),
      { title: null, text: c.t("pages.colorsFrom"), facts: [{ label: c.t("setup.primaryColor"), value: c.app.primaryColor, to: { collection: "app-identity" } }] },
    ];
  },
  form: async (c) => {
    const { draft, screens } = await designOf(c);
    const a = draft.appearance;
    // 97.3 The Figma look shown: the standard look's font, colours and corners wait.
    const standard = draft.figma_look ? { when: { field: "look_mode", is: ["standard"] } } : {};
    const icons = HEADER_ICONS.filter((icon) => icon === "chat" || screens.some((s) => s.value === icon));
    return {
      fields: [
        ...(draft.figma_look ? section(c.t("pages.lookMode"), [field.select("look_mode", c.t("pages.lookMode"), [{ value: "standard", label: c.t("pages.lookStandard") }, { value: "figma", label: c.t("pages.lookFigma") }], { hint: c.t("pages.lookFigmaHint") })]) : []),
        ...section(c.t("pages.template"), [field.select("template", c.t("pages.template"), APP_TEMPLATES.map((value) => ({ value, label: c.k(TEMPLATE_LABELS[value]) }))), ...explained("template", APP_TEMPLATES.map((value) => [value, c.t(TEMPLATE_TEXT[value])]))]),
        ...section(c.t("pages.header"), [
          field.select("header", c.t("pages.header"), HEADER_LAYOUTS.map((value) => ({ value, label: c.t(HEADER_TEXT[value][0]) })), { hint: c.t("pages.headerText") }),
          ...explained("header", HEADER_LAYOUTS.map((value) => [value, c.t(HEADER_TEXT[value][1])])),
          field.many("header_icons", c.t("pages.headerIcons", { count: MAX_HEADER_ICONS }), icons.map((value) => ({ value, label: c.t(HEADER_ICON_TEXT[value]) })), { hint: c.t("pages.headerIconsHint") }),
        ]),
        ...section(c.t("pages.panelLook"), [
          field.select("theme_mode", c.t("pages.opensIn"), THEME_MODES.map((value) => ({ value, label: c.k(THEME_MODE_LABELS[value]) }))),
          field.switch("user_can_change_mode", c.t("pages.switchMode")),
          field.select("corners", c.t("pages.corners"), CORNERS.map((value) => ({ value, label: c.k(CORNER_LABELS[value]) })), standard),
          field.select("cards", c.t("pages.cards"), CARD_STYLES.map((value) => ({ value, label: c.k(CARD_LABELS[value]) }))),
        ]),
        ...section(c.t("pages.font"), [
          field.find("font", c.t("pages.font"), { collection: "app-fonts" }, { required: true, options: named([a.font_family ?? a.font]), hint: c.t("common.fontsHint", { count: FREE_FONT_COUNT }), ...standard }),
          field.find("arabic_font", c.t("common.arabicFont"), { collection: "app-fonts", filter: "arabic" }, { required: true, options: named([a.arabic_font ?? DEFAULT_ARABIC_FONT]), hint: c.t("common.arabicFontHint"), ...standard }),
        ]),
        ...section(c.t("pages.secondaryColor"), [
          field.switch("secondary", c.t("pages.secondary"), standard),
          field.colour("secondary_color", c.t("pages.secondaryColor"), { when: { field: "secondary", is: ["on"] } }),
        ]),
      ],
      values: {
        ...(draft.figma_look ? { look_mode: draft.look_mode ?? "standard" } : {}),
        template: a.template,
        header: a.header?.layout ?? "title",
        header_icons: JSON.stringify((a.header?.icons ?? []).filter((i) => icons.includes(i))),
        theme_mode: a.theme_mode,
        user_can_change_mode: a.user_can_change_mode ? "on" : "",
        corners: a.corners,
        cards: a.cards,
        font: a.font_family ?? a.font,
        arabic_font: a.arabic_font ?? DEFAULT_ARABIC_FONT,
        secondary: a.secondary_color === null ? "" : "on",
        secondary_color: a.secondary_color ?? "#E8B04B",
      },
    };
  },
  save: {
    data: (c, sent, _id, data) => send(c, data, sent),
    action: edits(
      (draft, { typed: { values: v, many } }) => {
        const a = draft.appearance;
        const { font_family: _font, arabic_font: _arabic, ...rest } = a;
        void [_font, _arabic];
        const font = v.font || a.font_family || a.font;
        const arabic = v.arabic_font || DEFAULT_ARABIC_FONT;
        const bundled = (APP_FONTS as readonly string[]).includes(font);
        const appearance: Appearance = {
          ...rest,
          template: v.template as Appearance["template"],
          // In the order offered, start to end.
          header: a.header || v.header !== "title" || many.header_icons?.length ? appHeader((v.header || "title") as HeaderLayout, HEADER_ICONS.filter((i) => many.header_icons?.includes(i)) as HeaderIcon[]) : undefined,
          theme_mode: v.theme_mode as Appearance["theme_mode"],
          user_can_change_mode: v.user_can_change_mode === "on",
          corners: v.corners as Appearance["corners"],
          cards: v.cards as Appearance["cards"],
          ...(bundled ? { font: font as AppFont } : { font_family: font }),
          ...(arabic === DEFAULT_ARABIC_FONT ? {} : { arabic_font: arabic }),
          secondary_color: v.secondary === "on" ? (v.secondary_color || "#E8B04B").toUpperCase() : null,
        };
        const { look_mode: _mode, ...others } = draft;
        void _mode;
        return { ...others, appearance, ...(draft.figma_look && v.look_mode === "figma" ? { look_mode: "figma" as const } : {}) };
      },
      () => (where, what) => (where !== "Look" ? null : /Arabic font/.test(what) ? "arabic_font" : /font/.test(what) ? "font" : /buttons in the header/.test(what) ? "header_icons" : /secondary/.test(what) ? "secondary_color" : null),
    ),
  },
};

// ——— Ready-made designs ———

/** 99.2 The draft's pages a design doesn't have, which can stay. */
const ownPages = (draft: { pages: { slug: string }[] }, layout: { pages: { slug: string }[] }) => draft.pages.filter((p) => !layout.pages.some((x) => x.slug === p.slug)).length;

const designs: Collection = {
  ...common,
  id: "design-designs",
  icon: "design_services",
  parent: "app-design",
  label: (c) => c.t("phoneLook.designs"),
  head: async (c) => [{ title: null, text: c.t("pages.designsText") }],
  list: async (c) => {
    const [list, chosen] = await Promise.all([designsForApp(c.store, c.app), findDesign(c.store, c.app.design)]);
    return list.map((d) => ({ id: d.id, title: c.k(d.name), subtitle: c.k(d.description), status: chosen?.id === d.id ? { label: c.t("pages.yourDesign"), tone: "good" } : null }));
  },
  detail: async (c, id) => {
    const found = await findDesign(c.store, id);
    if (!found || !(await designFitsApp(c.store, found, c.app))) return null;
    const { draft, plan } = await designOf(c);
    if (!plan.editor) return null;
    const layout = designLayout(c.app, found, draft, c.now);
    const keep = ownPages(draft, layout);
    const palettes = found.palettes ?? [];
    return {
      title: c.k(found.name),
      subtitle: c.k(found.description),
      status: c.app.design === id ? { label: c.t("pages.yourDesign"), tone: "good" } : null,
      sections: [
        { title: c.t("pages.panelPages"), lines: layout.pages.map((p) => ({ title: p.title, detail: c.t("phoneLook.blocksCount", { count: p.blocks.length }) })) },
        { title: c.t("pages.bottomTabs"), text: layout.tabs.map((t) => t.label).join(" · ") },
        {
          title: c.t("pages.panelLook"),
          facts: [
            fact(c.t("pages.template"), c.k(TEMPLATE_LABELS[layout.appearance.template])),
            fact(c.t("pages.font"), layout.appearance.font_family ?? layout.appearance.font),
            fact(c.t("pages.corners"), c.k(CORNER_LABELS[layout.appearance.corners])),
            fact(c.t("pages.cards"), c.k(CARD_LABELS[layout.appearance.cards])),
            fact(c.t("pages.secondaryColor"), layout.appearance.secondary_color),
          ],
        },
      ],
      actions: [
        {
          id: "use",
          label: c.t("pages.useDesign"),
          tone: "primary",
          confirm: c.t("phoneLook.designAsk"),
          fields: [
            field.select("mode", c.t("setup.designTake"), [{ value: "all", label: c.t("pages.takeAll") }, { value: "look", label: c.t("pages.takeLook") }]),
            ...explained("mode", [["all", c.t("pages.takeAllText")], ["look", c.t("pages.takeLookText")]]),
            ...(palettes.length ? [field.select("palette", c.t("pages.colours"), palettes.map((p) => ({ value: p.id, label: `${c.k(p.name)} · ${[p.primary ?? c.app.primaryColor, p.secondary].join(" · ")}` })))] : []),
            ...(keep ? [field.switch("keep", c.t("pages.keepOwnPages", { count: keep }), { when: { field: "mode", is: ["all"] } })] : []),
          ],
          values: { mode: "all", palette: palettes[0]?.id ?? "", keep: "on" },
        },
      ],
    };
  },
  acts: {
    use: {
      ...sends,
      action: runs((x) =>
        withUndo(x, async () => {
          const v = x.typed.values;
          const mode = v.mode === "look" ? "look" : "all";
          return ended(x.c, await applyDesignAction(x.id, v.palette || undefined, mode, mode === "all" && v.keep === "on"), "pages.designApplied");
        }),
      ),
    },
  },
};

// ——— The publish history ———

const versions: Collection = {
  ...common,
  id: "design-versions",
  icon: "schedule",
  parent: "app-design",
  label: (c) => c.t("pages.historyList"),
  empty: (c) => c.t("pages.notYet"),
  list: async (c) => {
    const [record, history, zone] = await Promise.all([loadLayout(c.store, c.app, c.now), layoutHistory(c.store, c.app.id), appZone(c.store, c.app)]);
    return history.map((h) => ({ id: String(h.number), title: dayTime(c, h.at, zone)!, subtitle: h.by, status: record.published?.version.endsWith(`.${h.number}`) ? { label: c.t("pages.historyLive"), tone: "good" } : null }));
  },
  detail: async (c, id) => {
    const version = /^\d+$/.test(id) ? await c.store.getLayoutVersion(c.app.id, Number(id)) : null;
    if (!version) return null;
    const date = dayTime(c, version.publishedAt, await appZone(c.store, c.app))!;
    return {
      title: date,
      subtitle: version.publishedBy ? c.t("pages.historyEntryBy", { date, email: version.publishedBy }) : c.t("pages.historyEntry", { date }),
      sections: [
        { title: c.t("pages.panelPages"), lines: version.layout.pages.map((p) => ({ title: p.title, detail: c.t("phoneLook.blocksCount", { count: p.blocks.length }) })) },
        { title: c.t("pages.bottomTabs"), text: version.layout.tabs.map((t) => t.label).join(" · ") },
      ],
      actions: [{ id: "restore", label: c.t("pages.useAsDraft"), tone: "primary", confirm: c.t("pages.restoreConfirm", { date }) }],
    };
  },
  acts: { restore: { ...sends, action: runs((x) => withUndo(x, async () => ended(x.c, await restoreLayoutVersionAction(Number(x.id), { appId: x.app.id })))) } },
};

// ——— Fonts ———

const FILES = ["file1", "file2", "file3", "file4"];

const fonts: Collection = {
  ...common,
  id: "design-fonts",
  icon: "title",
  parent: "app-design",
  label: (c) => c.t("pages.ownFonts"),
  addLabel: (c) => c.t("pages.ownFontUpload"),
  empty: (c) => c.t("phoneLook.noFonts"),
  head: async (c) => [{ title: null, text: c.t("pages.ownFontsIntro") }],
  list: async (c) => (await c.store.listOwnFonts(c.app.id)).map(ownFontView).map((f) => ({ id: f.id, title: f.family, subtitle: `${f.weights.includes(null) ? c.t("pages.ownFontVariable") : c.t("pages.ownFontWeights", { weights: f.weights.join(", ") })} · ${formatBytes(f.sizeBytes)}` })),
  detail: async (c, id) => {
    const font = (await c.store.listOwnFonts(c.app.id)).map(ownFontView).find((f) => f.id === id);
    if (!font) return null;
    return {
      title: font.family,
      sections: [{ title: null, facts: [fact(c.t("phoneLook.weights"), font.weights.includes(null) ? c.t("pages.ownFontVariable") : font.weights.join(", ")), fact(c.t("media.size"), formatBytes(font.sizeBytes))] }],
      deleteText: c.t("phoneLook.deleteFont"),
      canEdit: false,
    };
  },
  form: async (c, id) =>
    id
      ? null
      : {
          fields: [
            field.text("family", c.t("pages.ownFontName"), { required: true, max: 40 }),
            ...FILES.map((name, i) => field.file(name, c.t("phoneLook.fontFile", { n: i + 1 }), { accept: [".ttf", ".otf"], max: Math.round(OWN_FONT_LIMITS.fileBytes / 1024 / 1024), ...(i ? {} : { required: true }) })),
            field.switch("licence", c.t("pages.ownFontLicence"), { required: true }),
          ],
          values: { family: "", licence: "" },
        },
  save: {
    data: (c, sent, _id, data) => {
      for (const name of FILES) if (sent.files[name]) data.append("files", sent.files[name]);
    },
    action: async (data, who) => {
      const r = await uploadOwnFontAction(data);
      if (r.ok) return { ok: true, message: who.t("phoneLook.fontAdded") };
      if (isEditorRefused(r)) return { ok: false, message: r.errors[0] };
      const text = who.t(`pages.ownFontErr_${r.error}`, { file: r.file ?? "" });
      return { errors: { [r.error.startsWith("name") ? "family" : r.error === "licence" ? "licence" : "file1"]: text } };
    },
  },
  remove: { action: async (data, who) => ((await deleteOwnFontAction(String(data.get("id")))).ok ? { ok: true, message: who.t("pages.ownFontDeleted") } : { ok: false, message: who.t("pages.cantSave") }) },
};

/** Every font the look can have, searched by name: the owner's own and the free ones. */
const allFonts: Collection = {
  ...lookPage,
  id: "app-fonts",
  icon: "title",
  listed: false,
  label: (c) => c.t("pages.font"),
  filters: (c) => [
    { value: "free", label: c.t("phoneLook.freeFonts") },
    { value: "arabic", label: c.t("common.fontsArabicOnly") },
    { value: "mine", label: c.t("pages.ownFonts") },
  ],
  list: async (c) => [
    ...(await c.store.listOwnFonts(c.app.id)).map((f) => ({ id: f.family, title: f.family, subtitle: c.t("pages.ownFontMine"), filters: ["mine", "arabic"] })),
    ...[...freeFonts()].sort((a, b) => Number((APP_FONTS as readonly string[]).includes(b.family)) - Number((APP_FONTS as readonly string[]).includes(a.family))).map((f) => ({ id: f.family, title: f.family, subtitle: f.arabic ? c.t("phoneLook.drawsArabic") : null, filters: f.arabic ? ["free", "arabic"] : ["free"] })),
  ],
};

// ——— What the forms choose from ———

/** "Choose from Media" for pictures on pages: the app's own, its products', the Figma file's and Yallapp's. Each one's ID is its address. */
const pictures: Collection = {
  ...lookPage,
  id: "design-pictures",
  icon: "photo_library",
  listed: false,
  label: (c) => c.t("media.yourPictures"),
  empty: (c) => c.t("media.noPictures"),
  filters: (c) => [
    { value: "media", label: c.t("media.yourPictures") },
    ...(c.app.appType === "store" ? [{ value: "products", label: c.t("studio.pickerProducts") }] : []),
    { value: "figma", label: c.t("media.figmaPictures") },
    { value: "library", label: c.t("media.library") },
  ],
  list: async (c) => {
    const m = await mediaChoices(c.store, c.app, getMediaStorage(), { kind: "image", library: true });
    return [
      ...m.items.map((i) => ({ id: i.link, title: i.name, subtitle: i.size, image: i.thumbUrl, filters: ["media"] })),
      ...m.products.map((p) => ({ id: p.url, title: p.name, image: p.url, filters: ["products"] })),
      ...m.figma.map((p) => ({ id: p.url, title: p.name || c.t("media.figmaPictures"), image: p.url, filters: ["figma"] })),
      ...m.library.map((p) => ({ id: p.url, title: `${c.k(p.palette)} · ${c.k(SHAPE_NAMES[p.shape])}`, image: p.url, filters: ["library"] })),
    ];
  },
};

const videos: Collection = {
  ...lookPage,
  id: "design-videos",
  icon: "play",
  listed: false,
  label: (c) => c.t("media.yourVideos"),
  empty: (c) => c.t("media.noVideos"),
  list: async (c) => (await mediaChoices(c.store, c.app, getMediaStorage(), { kind: "video" })).items.map((i) => ({ id: i.link, title: i.name, subtitle: i.size })),
};

/** The app's entries (products, courses, events…) a tap or a list can name: `products:12`. */
const entries: Collection = {
  ...lookPage,
  id: "design-entries",
  icon: "list_alt",
  listed: false,
  label: (c) => c.t("phoneLook.entry"),
  filters: async (c) => (await designOf(c)).sources.map((s) => ({ value: s, label: c.k(SOURCE_NAMES[s]) })),
  list: async (c) => Object.entries((await entriesOf(c)).items).flatMap(([source, list]) => (list ?? []).map((e) => ({ id: `${source}:${e.id}`, title: e.title || e.id, subtitle: e.subtitle ?? e.price ?? null, image: e.imageUrl ?? null, filters: [source], meta: [c.k(SOURCE_NAMES[source as ItemSource])] }))),
};

export const DESIGN_COLLECTIONS: readonly Collection[] = [design, look, designs, fonts, versions];
export const CHOICES: readonly Collection[] = [allFonts, pictures, videos, entries];
