import { importFigmaFramesAction, importFigmaPagesAction, readFigmaLinkAction, uploadFigmaImageAction, type FigmaLinkError } from "@/app/actions/pages";
import type { FormState } from "../../../forms";
import type { FigmaFrame } from "../../../figma/api";
import { addFigmaPages, FIGMA_PAGE_LIMITS } from "../../../figma/pages";
import { readTokens, suggestLook, TOKEN_LIMITS, type FigmaTokens } from "../../../figma/tokens";
import { freeFont } from "../../../fonts/catalog";
import { isEditorRefused, type EditorRefused } from "../../../pages/editor-access";
import { CORNER_LABELS } from "../../../pages/labels";
import { CORNERS, LAYOUT_LIMITS, ownPageCount, type Corners, type FigmaLook, type FigmaPicture, type LayoutContent } from "../../../pages/types";
import { FIGMA_LIMITS } from "../../../pages/validate";
import { dayTime, fact, field } from "../build";
import type { Collection, Content, Field, Option, Section } from "../types";
import { designOf, edits, isRegular, keep, kept, lookPage, runs, saveChanged, sends, type Change, type Ctx } from "./your-look-kit";

/**
 * 326 Pages & look › the Figma look (app/dashboard/pages/figma-look.tsx):
 * which look the app shows, what the Figma one holds, and bringing one from
 * a link or from exported files. What was read waits a day for the choices
 * (never the access token, which is asked for each time and kept nowhere).
 */

interface Found {
  file: string;
  source: "link" | "files";
  link: string;
  frames: FigmaFrame[];
  tokens: FigmaTokens;
}

const state = (c: Ctx) => kept<Found>(c, c.app, "figma");

/** Whether a font can be used in the look: one of the owner's own, or a free font. */
async function usable(c: Ctx, family: string | null): Promise<string | null> {
  if (!family) return null;
  const own = (await c.store.listOwnFonts(c.app.id)).find((f) => f.family.toLowerCase() === family.toLowerCase());
  return own?.family ?? freeFont(family)?.family ?? null;
}

const ERRORS = { link: "pages.figmaErrLink", token: "pages.figmaErrToken", not_found: "pages.figmaErrNotFound", unreachable: "pages.figmaErrUnreachable", too_big: "pages.figmaErrTooBig", empty: "pages.figmaErrEmpty", busy: "pages.figmaErrBusy" } as const;

function refusedBy(c: Ctx, r: { ok: false; error: FigmaLinkError; retryAfterSeconds?: number } | EditorRefused): FormState {
  if (isEditorRefused(r)) return { ok: false, message: r.errors[0] };
  if (r.error === "limit") return { ok: false, message: c.t("pages.figmaErrLimit", { minutes: Math.max(1, Math.ceil((r.retryAfterSeconds ?? 60) / 60)) }) };
  const text = c.t(ERRORS[r.error]);
  return r.error === "link" || r.error === "token" ? { errors: { [r.error]: text } } : { ok: false, message: text };
}

const tokenField = (c: Content, more: Partial<Field> = {}): Field => field.secret("token", c.t("pages.figmaToken"), { hint: c.t("phoneLook.figmaTokenHint"), ...more });

/** What was found in the file, to choose from. */
async function found(c: Content, x: Found): Promise<Section> {
  const suggested = suggestLook(x.tokens);
  const colors: Option[] = x.tokens.colors.map((one) => ({ value: one.hex, label: `${one.name} · ${one.hex}` }));
  const primary = suggested.primary ?? "#0E0D24";
  const font = await usable(c, suggested.font);
  const frames: Option[] = x.frames.map((f) => ({ value: f.id, label: f.page ? `${f.name} · ${f.page}` : f.name }));
  const { plan } = await designOf(c);
  return {
    title: c.t("pages.figmaFound", { file: x.file }),
    text: suggested.font && !font ? c.t("pages.figmaFontMissing", { font: suggested.font }) : null,
    facts: [fact(c.t("pages.figmaMain"), suggested.primary), fact(c.t("pages.figmaSecond"), suggested.secondary), fact(c.t("pages.figmaFont"), suggested.font), fact(c.t("pages.figmaCorners"), suggested.corners ? c.k(CORNER_LABELS[suggested.corners]) : null)],
    lines: x.frames.map((f) => ({ title: f.name, detail: f.page, image: f.thumbnail })),
    actions: [
      {
        id: "save-look",
        label: c.t("pages.figmaSave"),
        tone: "primary",
        fields: [
          field.select("primary", c.t("pages.figmaMain"), colors.some((o) => o.value === primary) ? colors : [{ value: primary, label: primary }, ...colors]),
          field.select("secondary", c.t("pages.figmaSecond"), [{ value: "", label: c.t("pages.figmaNoSecond") }, ...colors]),
          field.select("font", c.t("pages.figmaFont"), [{ value: "", label: c.t("pages.figmaFontDefault") }, ...x.tokens.fonts.map((f) => ({ value: f.family, label: `${f.family} · ${f.name}` }))]),
          field.select("corners", c.t("pages.figmaCorners"), CORNERS.map((value) => ({ value, label: c.k(CORNER_LABELS[value]) }))),
          field.pictures("logo", c.t("pages.figmaLogo"), 1, { section: c.t("phoneLook.figmaUploads") }),
          field.pictures("pictures", c.t("pages.figmaPictures"), FIGMA_LIMITS.pictures, { hint: c.t("pages.figmaPicturesHint") }),
          ...(frames.length
            ? [
                field.select("logo_frame", c.t("phoneLook.logoFrame"), [{ value: "", label: c.t("pages.figmaNoSecond") }, ...frames], { section: c.t("pages.figmaFrames", { file: x.file }), hint: c.t("pages.figmaFramesHint") }),
                field.many("picture_frames", c.t("phoneLook.pictureFrames"), frames),
                tokenField(c, { hint: `${c.t("phoneLook.tokenForFrames")}\n${c.t("phoneLook.figmaTokenHint")}` }),
              ]
            : []),
        ],
        values: { primary, secondary: suggested.secondary ?? "", font: suggested.font ?? "", corners: suggested.corners ?? "soft", logo_frame: "", picture_frames: "[]", token: "" },
      },
      plan.editor &&
        frames.length > 0 && {
          id: "add-pages",
          label: c.t("pages.figmaAddPages"),
          fields: [
            field.many("page_frames", c.t("phoneLook.pageFrames"), frames, { required: true, hint: c.t("pages.figmaPagesHint") }),
            field.switch("use_tabs", c.t("pages.figmaUseTabs")),
            tokenField(c, { required: true }),
          ],
          values: { page_frames: "[]", use_tabs: "on", token: "" },
        },
    ],
  };
}

/** The pictures sent with the form, kept as the account's files. */
async function uploaded(c: Ctx, files: FormDataEntryValue[]): Promise<FigmaPicture[] | FormState> {
  const out: FigmaPicture[] = [];
  for (const file of files) {
    if (!(file instanceof File)) continue;
    const data = new FormData();
    data.set("file", file);
    const r = await uploadFigmaImageAction(data);
    if (!r.ok) return { ok: false, message: c.t(r.error === "size" ? "pages.figmaImageSize" : "pages.figmaImageType", { file: file.name }) };
    out.push({ asset_id: r.assetId, name: r.name });
  }
  return out;
}

const withLook = (draft: LayoutContent, look: FigmaLook | null, show: boolean): LayoutContent => {
  const { look_mode: _mode, figma_look: _look, ...rest } = draft;
  void [_mode, _look];
  return { ...rest, ...(show && look ? { look_mode: "figma" as const } : {}), ...(look ? { figma_look: look } : {}) };
};

async function saveLook(x: Change): Promise<FormState> {
  const c = x.c;
  const file = await state(c);
  if (!file) return { ok: false, message: c.t("phoneLook.figmaGone") };
  const { values: v, many } = x.typed;
  const logoFrame = v.logo_frame || null;
  const wanted = [...new Set([...(logoFrame ? [logoFrame] : []), ...(many.picture_frames ?? [])])].map((id) => file.frames.find((f) => f.id === id)).filter((f): f is FigmaFrame => Boolean(f));
  const logos = await uploaded(c, x.data.getAll("logo"));
  if (!Array.isArray(logos)) return logos;
  const own = await uploaded(c, x.data.getAll("pictures"));
  if (!Array.isArray(own)) return own;
  let logo: FigmaPicture | null = logos[0] ?? null;
  let pictures = own;
  let failed: string[] = [];
  if (wanted.length) {
    const r = await importFigmaFramesAction(file.link, v.token ?? "", wanted.map((f) => ({ id: f.id, name: f.name })));
    if (!r.ok) return refusedBy(c, r);
    const drawn = (id: string) => r.pictures.filter((p) => p.frameId === id).map((p) => ({ asset_id: p.assetId, name: p.name }));
    if (logoFrame) logo = drawn(logoFrame)[0] ?? logo;
    pictures = [...own, ...(many.picture_frames ?? []).flatMap(drawn)];
    failed = r.failed;
  }
  const font = await usable(c, v.font || null);
  const saved = await saveChanged(x, (draft) =>
    withLook(draft, { primary_color: v.primary!, secondary_color: v.secondary || null, font_family: font, corners: v.corners as Corners, logo_asset_id: logo?.asset_id ?? null, pictures: pictures.slice(0, FIGMA_LIMITS.pictures), source: { kind: file.source, name: file.file, imported_at: c.now.toISOString() } }, true),
  );
  if (!saved.ok) return saved;
  await keep(c, x.app, "figma", null);
  return { ok: true, message: [c.t("pages.figmaSaved"), failed.length ? c.t("pages.figmaFramesFailed", { frames: failed.join(", ") }) : null].filter(Boolean).join("\n") };
}

const figma: Collection = {
  ...lookPage,
  has: isRegular,
  id: "design-figma",
  icon: "draw",
  parent: "app-design",
  page: true,
  label: (c) => c.t("pages.lookFigma"),
  detail: async (c) => {
    const { draft, zone } = await designOf(c);
    const look = draft.figma_look;
    const shown = draft.look_mode === "figma" && Boolean(look);
    const file = await state(c);
    const current: Section[] = look
      ? [
          {
            title: c.t("pages.figmaCurrent", { file: look.source.name || "Figma", date: dayTime(c, look.source.imported_at, zone)! }),
            text: look.pictures.length ? c.t("pages.figmaPicturesHint") : null,
            facts: [fact(c.t("pages.figmaMain"), look.primary_color), fact(c.t("pages.figmaSecond"), look.secondary_color), fact(c.t("pages.figmaFont"), look.font_family ?? c.t("pages.figmaFontDefault")), fact(c.t("pages.figmaCorners"), c.k(CORNER_LABELS[look.corners])), fact(c.t("pages.figmaPictures"), look.pictures.length ? c.t("pages.figmaPictureCount", { count: look.pictures.length }) : null)],
            images: [c.asset(look.logo_asset_id), ...look.pictures.map((p) => c.asset(p.asset_id))],
            actions: [{ id: "remove-look", label: c.t("pages.figmaRemove"), tone: "danger", confirm: c.t("phoneLook.figmaRemoveAsk") }],
          },
        ]
      : [];
    return {
      title: c.t("pages.lookFigma"),
      status: look ? { label: c.t(shown ? "phoneLook.figmaShown" : "phoneLook.standardShown"), tone: shown ? "good" : "neutral" } : null,
      sections: [
        {
          title: c.t("pages.lookMode"),
          text: look ? c.t("pages.lookFigmaHint") : c.t("pages.figmaNone"),
          actions: [look && (shown ? { id: "show-standard", label: c.t("phoneLook.showStandard") } : { id: "show-figma", label: c.t("phoneLook.showFigma"), tone: "primary" })],
        },
        ...current,
        ...(file ? [await found(c, file)] : []),
        {
          title: c.t("pages.figmaLinkImport"),
          text: c.t("pages.figmaLinkIntro"),
          actions: [{ id: "read-link", label: c.t("pages.figmaRead"), fields: [field.url("link", c.t("pages.figmaLink"), { required: true }), tokenField(c, { required: true })], values: { link: file?.link ?? "", token: "" } }],
        },
        {
          title: c.t("pages.figmaImport"),
          text: c.t("pages.figmaImportIntro"),
          actions: [{ id: "read-file", label: c.t("phoneLook.readTokens"), fields: [field.file("tokens", c.t("pages.figmaTokens"), { required: true, accept: [".json"], max: 1 })] }],
        },
      ],
    };
  },
  acts: {
    "show-figma": { ...sends, action: edits((draft) => withLook(draft, draft.figma_look ?? null, true)) },
    "show-standard": { ...sends, action: edits((draft) => withLook(draft, draft.figma_look ?? null, false)) },
    "remove-look": { ...sends, action: edits((draft) => withLook(draft, null, false)) },
    "read-link": {
      ...sends,
      action: runs(async ({ c, app, typed: { values: v } }) => {
        const r = await readFigmaLinkAction(v.link ?? "", v.token ?? "");
        if (!r.ok) return refusedBy(c, r);
        await keep(c, app, "figma", { file: r.file.name, source: "link", link: v.link!.trim(), frames: r.file.frames, tokens: r.file.tokens } satisfies Found);
        return { ok: true, message: c.t("phoneLook.figmaRead", { file: r.file.name }) };
      }),
    },
    "read-file": {
      ...sends,
      action: runs(async ({ c, app, data }) => {
        const file = data.get("tokens");
        if (!(file instanceof File)) return { errors: { tokens: c.t("pages.figmaBadJson") } };
        if (file.size > TOKEN_LIMITS.bytes) return { errors: { tokens: c.t("pages.figmaTooBig") } };
        let json: unknown;
        try {
          json = JSON.parse(await file.text());
        } catch {
          return { errors: { tokens: c.t("pages.figmaBadJson") } };
        }
        const tokens = readTokens(json);
        if (!tokens) return { errors: { tokens: c.t("pages.figmaEmpty") } };
        await keep(c, app, "figma", { file: file.name.slice(0, 120), source: "files", link: "", frames: [], tokens } satisfies Found);
        return { ok: true, message: c.t("phoneLook.figmaRead", { file: file.name }) };
      }),
    },
    "save-look": {
      data: (c, id, v, data, more) => {
        sends.data(c, id, v, data, more);
        for (const name of ["logo", "pictures"]) for (const file of more.sent.pictures[name]?.added ?? []) data.append(name, file);
      },
      action: runs(saveLook),
    },
    "add-pages": {
      ...sends,
      action: runs(async (x) => {
        const { c, typed } = x;
        const file = await state(c);
        if (!file) return { ok: false, message: c.t("phoneLook.figmaGone") };
        const frames = (typed.many.page_frames ?? []).map((id) => file.frames.find((f) => f.id === id)).filter((f): f is FigmaFrame => Boolean(f)).slice(0, FIGMA_PAGE_LIMITS.frames);
        if (!frames.length) return { errors: { page_frames: c.t("phoneLook.chooseFrame") } };
        const r = await importFigmaPagesAction(file.link, typed.values.token ?? "", frames.map((f) => ({ id: f.id, name: f.name })));
        if (!r.ok) return refusedBy(c, r);
        if (!r.pages.length) return { ok: false, message: c.t("pages.figmaPagesNone", { frames: frames.map((f) => f.name).join(", ") }) };
        const d = await designOf({ ...c, tk: (key) => c.t(key as Parameters<Content["t"]>[0]), parent: null, link: (path) => path, picked: {} });
        if (ownPageCount(d.draft.pages) >= LAYOUT_LIMITS.maxPages) return { ok: false, message: c.t("pages.figmaPagesFull") };
        let added: string[] = [];
        const saved = await saveChanged(x, (draft) => {
          const next = addFigmaPages(draft, r.pages, { screens: d.screens, sources: d.sources, tabs: typed.values.use_tabs === "on" ? r.tabs : null, updatedAt: c.now.toISOString() });
          added = next.added;
          return next.layout;
        });
        if (!saved.ok) return saved;
        return { ok: true, message: [c.t("pages.figmaPagesAdded", { pages: added.join(", ") }), r.failed.length ? c.t("pages.figmaPagesNone", { frames: r.failed.join(", ") }) : null].filter(Boolean).join(" ") };
      }),
    },
  },
};

export const FIGMA_COLLECTIONS: readonly Collection[] = [figma];
