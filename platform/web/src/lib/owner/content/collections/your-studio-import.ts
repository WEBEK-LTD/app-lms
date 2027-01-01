import { importFigmaStudioAction, readFigmaLinkAction, uploadOwnFontAction, type FigmaLinkError } from "@/app/actions/pages";
import type { DashKey } from "@/i18n/dashboard";
import type { FigmaFrame } from "../../../figma/api";
import { freeFont } from "../../../fonts/catalog";
import type { FormState } from "../../../forms";
import { formatBytes } from "../../../media/quota";
import { hitRateLimit, RATE_LIMITS } from "../../../rate-limit";
import { isEditorRefused, type EditorRefused } from "../../../pages/editor-access";
import type { LayoutContent, StudioPage } from "../../../pages/types";
import { designPages, designSection, fontsIn, picturesIn, withoutFonts, withPictures, type DesignFile, type DesignFilePicture, type DesignPlace } from "../../../studio/design-file";
import { insertNode } from "../../../studio/edit";
import { newNodeId } from "../../../studio/elements";
import { screensToDesign } from "../../../studio/import/design";
import { IMPORT_FORMATS, readImport, type ImportError, type ImportRead } from "../../../studio/import/read";
import type { SvgVector } from "../../../studio/import/svg";
import { pageColoursOf } from "../../../studio/page-colours";
import { launchPictures, withLaunchPictures } from "../../../studio/screens";
import { appLabel } from "../../../app/label";
import { field } from "../build";
import type { Action, Collection, Content, Detail, Field, Section } from "../types";
import { keep as keepHere, kept } from "./your-look-kit";
import { applyFile, keepDesign, refusedText } from "./your-studio-designs";
import { doing, draftOf, draftState, draftTools, gone, keep, pageOf, Refused, saved, studioOnly, wrong, draftActs } from "./your-studio-draft";
import { fitOf, kitOf, pageTitle } from "./your-studio-kit";
import { pictureOf, summaryOf } from "./your-studio-names";
import { shownUrl } from "./your-studio-controls";
import { designedHere } from "./your-studio-pages";

/**
 * 326 The editor's "Import a design": a file, or screens of a Figma file,
 * read first, then put where the owner says. What was read waits a day for
 * the choice; the Figma token is used for its own call only and never kept.
 */

const READ = "studio-import";
const FIGMA = "studio-figma";
/** What was read, and how many of its drawings the server didn't draw. */
type Kept = ImportRead & { left?: number };
interface Figma {
  link: string;
  file: string;
  frames: FigmaFrame[];
}

const ERRORS: Record<ImportError, DashKey> = { format: "studio.importNotOurs", not_ours: "studio.importNotOurs", too_new: "phoneStudio.importTooNew", broken: "studio.importBroken", empty: "studio.importEmpty", too_big: "studio.importTooBig", mixed: "studio.importMixed", fig: "studio.importFigFailed" };
const FIGMA_ERRORS: Record<FigmaLinkError, DashKey> = { link: "pages.figmaErrLink", token: "pages.figmaErrToken", not_found: "pages.figmaErrNotFound", limit: "pages.figmaErrLimit", unreachable: "pages.figmaErrUnreachable", too_big: "pages.figmaErrTooBig", empty: "pages.figmaErrEmpty", busy: "pages.figmaErrBusy" };
const PLACES: Record<DesignPlace, DashKey> = { whole_project: "studio.importWholeProject", new_pages: "studio.importNewPages", this_page: "phoneStudio.importThisPage", section: "phoneStudio.importSection", keep_mine: "studio.importKeepMine" };

/** What one reading may cost the server, which does here what the browser does on the website. */
const MOST = { bytes: 80 * 1024 * 1024, drawings: 60, side: 2048, pixels: 24_000_000 };

/** Draws a file's drawings as pictures, twice as sharp, as many as `MOST` allows; the others are counted in `left`. */
function drawer() {
  const room = { drawings: MOST.drawings, pixels: MOST.pixels, left: 0 };
  const draw = async (vector: SvgVector): Promise<DesignFilePicture | null> => {
    const sharp = Math.min(2, MOST.side / Math.max(vector.w, vector.h, 1));
    const width = Math.max(1, Math.ceil(vector.w * sharp));
    const height = Math.max(1, Math.ceil(vector.h * sharp));
    if (room.drawings < 1 || width * height > room.pixels) return ((room.left += 1), null);
    room.drawings -= 1;
    room.pixels -= width * height;
    return drawn(vector, width, height);
  };
  return { draw, room };
}

async function drawn(vector: SvgVector, width: number, height: number): Promise<DesignFilePicture | null> {
  try {
    const [{ ImageResponse }, { createElement }] = await Promise.all([import("next/og"), import("react")]);
    const src = `data:image/svg+xml;base64,${Buffer.from(vector.svg).toString("base64")}`;
    const picture = new ImageResponse(createElement("img", { src, width, height, alt: "" }), { width, height });
    return { type: "image/png", data: Buffer.from(await picture.arrayBuffer()).toString("base64") };
  } catch {
    return null;
  }
}

// What was read, and its fonts

type FontState = "free" | "own" | "in_file" | "missing";
const FONT_STATES: Record<FontState, DashKey> = { free: "studio.importFontFree", own: "studio.importFontOwn", in_file: "studio.importFontInFile", missing: "studio.importFontMissing" };

async function fontsOf(c: Content, { design }: ImportRead): Promise<{ family: string; state: FontState }[]> {
  const own = new Set((await c.store.listOwnFonts(c.app.id)).map((f) => f.family.toLowerCase()));
  const families = new Set([...design.pages.flatMap((p) => fontsIn(p.studio)), ...(design.section ? fontsIn(null, design.section) : []), ...(design.look?.font ? [design.look.font] : [])]);
  return [...families].map((family) => ({ family, state: own.has(family.toLowerCase()) ? "own" : design.fonts.some((f) => f.family.toLowerCase() === family.toLowerCase()) ? "in_file" : freeFont(family) ? "free" : "missing" }));
}

const isSection = (read: ImportRead) => read.design.kind === "section";
const placesOf = (read: ImportRead, hasPage: boolean): DesignPlace[] => {
  if (isSection(read)) return ["section"];
  const whole = read.design.kind === "project" && !!read.design.look?.tabs?.length;
  return [...(whole ? (["whole_project"] as const) : []), "new_pages", ...(hasPage ? (["this_page", "section"] as const) : []), "keep_mine"];
};

async function found(c: Content, read: Kept): Promise<Section[]> {
  const { design, file } = read;
  const k = await kitOf(c);
  const fonts = await fontsOf(c, read);
  const inFile = fonts.filter((f) => f.state === "in_file");
  const open = k.layout.pages.filter((p) => p.studio).map((p) => ({ value: p.slug, label: pageTitle(c, p, k.draft.main) }));
  const places = placesOf(read, open.length > 0);
  const count = design.pages.length;
  const pictures = Object.values(design.pictures);
  const bytes = pictures.reduce((sum, p) => sum + Math.floor((p.data.length * 3) / 4), 0);
  const fields: Field[] = [
    ...(isSection(read) ? [] : [field.many("pages", c.t("phoneStudio.pages"), design.pages.map((p, i) => ({ value: String(i), label: p.title })), { required: true, hint: c.t("studio.importFoundHint") })]),
    field.select("place", c.t("studio.importWhere"), places.map((value) => ({ value, label: c.t(PLACES[value]) })), { required: true, hint: [places.includes("whole_project") ? c.t("studio.importWholeProjectHint") : null, c.t("studio.importBars")].filter(Boolean).join("\n") }),
    ...(open.length ? [field.select("slug", c.t("phoneStudio.onPage"), open, { when: { field: "place", is: ["this_page", "section"] } })] : []),
    ...(design.kind === "project" && design.look ? [field.switch("look", c.t("studio.importLook"), { when: { field: "place", is: ["new_pages", "this_page", "section"] } })] : []),
    ...inFile.map((f, i) => field.select(`font${i}`, f.family, [{ value: "file", label: c.t("phoneStudio.fontFromFile") }, { value: "app", label: c.t("studio.importUseAppFont") }], i === 0 ? { section: c.t("studio.importFonts") } : {})),
    ...(inFile.length ? [field.switch("licence", c.t("studio.importFontLicence"), { hint: c.t("studio.importNeedLicence") })] : []),
  ];
  const bring: Action = { id: "bring", label: c.t("studio.importDoOne"), tone: "primary", fields, values: { pages: JSON.stringify(design.pages.map((_, i) => String(i))), place: places[0]!, slug: open[0]?.value ?? "", look: "", licence: "", ...Object.fromEntries(inFile.map((_, i) => [`font${i}`, "file"])) } };
  return [
    {
      title: isSection(read) ? c.t("studio.importFoundOne", { file }) : count === 1 ? c.t("studio.importFoundOnePage", { file }) : c.t("studio.importFound", { count, file }),
      lines: isSection(read) ? [{ title: design.name, detail: summaryOf(design.section!), image: shownUrl(c, pictureOf(design.section!)) }] : design.pages.map((p) => ({ title: p.title, detail: summaryOf(p.studio.body) || null, image: /^https?:/.test(pictureOf(p.studio.body) ?? "") ? pictureOf(p.studio.body) : null })),
      facts: pictures.length ? [{ label: c.t("phoneStudio.pictures"), value: pictures.length === 1 ? c.t("studio.importPicturesOne", { size: formatBytes(bytes) }) : c.t("studio.importPictures", { count: pictures.length, size: formatBytes(bytes) }) }] : [],
      actions: [bring, { id: "forget", label: c.t("phoneStudio.forgetImport"), tone: "danger" }],
    },
    ...(read.missing ? [{ title: null, tone: "warn" as const, text: c.t("studio.importFigmaMissing", { count: read.missing }) }] : []),
    ...(read.left ? [{ title: null, tone: "warn" as const, text: c.t("phoneStudio.drawingsLeft", { count: read.left }) }] : []),
    ...(read.cut ? [{ title: null, tone: "warn" as const, text: c.t("studio.importCut", { count: read.cut }) }] : []),
    ...(fonts.length
      ? [{ title: c.t("studio.importFonts"), text: fonts.some((f) => f.state === "missing") ? c.t("phoneStudio.fontMissing") : null, facts: fonts.map((f) => ({ label: f.family, value: c.t(FONT_STATES[f.state]), ...(f.state === "missing" ? { tone: "warn" as const, to: { collection: "studio-fonts" } } : {}) })) }]
      : []),
  ];
}

// Bringing it in

/** The file's pictures saved with the account, and its fonts the owner has a licence for added to the project. */
async function carried(c: Content, design: DesignFile, whole: boolean, add: readonly string[], appFont: Set<string>): Promise<{ moved: Map<string, string>; said: string[] }> {
  const urls = new Set([...design.pages.flatMap((p) => picturesIn(p.studio)), ...(design.section ? picturesIn(null, design.section) : [])]);
  if (whole) {
    const photo = design.look?.screens?.sign_in?.image_url;
    if (photo) urls.add(photo);
    for (const url of launchPictures(design.look?.screens?.launch)) urls.add(url);
  }
  const moved = new Map<string, string>();
  let failed = 0;
  for (const url of urls) {
    const picture = design.pictures[url];
    if (!picture) {
      if (/^https?:\/\//.test(url)) moved.set(url, url);
      continue;
    }
    const file = new File([new Uint8Array(Buffer.from(picture.data, "base64"))], `picture.${picture.type.split("/")[1]}`, { type: picture.type });
    const at = await keep.picture(c, file).catch((error) => {
      if (error instanceof Refused) return null;
      throw error;
    });
    if (at) moved.set(url, at);
    else failed += 1;
  }
  const said = failed ? [c.t("studio.importPictureFailed", { count: failed })] : [];
  for (const family of add) {
    const font = design.fonts.find((f) => f.family.toLowerCase() === family.toLowerCase());
    if (!font) continue;
    const form = new FormData();
    form.set("family", font.family);
    form.set("licence", "on");
    font.files.forEach((f, i) => form.append("files", new File([new Uint8Array(Buffer.from(f.data, "base64"))], `${font.family}-${f.weight ?? "variable"}-${i}.${f.kind}`, { type: f.kind === "otf" ? "font/otf" : "font/ttf" })));
    const r = await uploadOwnFontAction(form);
    if (r.ok) continue;
    appFont.add(family);
    said.push(`${c.t("studio.importFontFailed", { family })} ${isEditorRefused(r) ? refusedText(c, r) : c.t(`pages.ownFontErr_${r.error}`, { file: r.file ?? "" })}`);
  }
  return { moved, said };
}

/** The whole design with its pictures where they are saved now. */
function settled(file: DesignFile, moved: ReadonlyMap<string, string>): DesignFile {
  const at = (url: string | null | undefined) => (url ? (moved.get(url) ?? null) : url);
  const screens = file.look?.screens;
  return {
    ...file,
    pages: file.pages.map((p) => ({ ...p, studio: { ...p.studio, ...(p.studio.header ? { header: { ...p.studio.header, logo_url: at(p.studio.header.logo_url) } } : {}), body: withPictures(p.studio.body, moved) } })),
    ...(file.look
      ? { look: { ...file.look, ...(screens ? { screens: { ...screens, ...(screens.sign_in?.image_url ? { sign_in: { ...screens.sign_in, image_url: at(screens.sign_in.image_url) ?? null } } : {}), ...(screens.launch ? { launch: withLaunchPictures(screens.launch, moved) } : {}) } } : {}) } }
      : {}),
    pictures: {},
    fonts: [],
  };
}

const bring = doing(async (ask): Promise<FormState> => {
  const { c, sent } = ask;
  const read = await kept<Kept>(c, c.app, READ);
  if (!read) throw gone(c);
  const layout = (await draftOf(c)).layout;
  const place = sent.values.place as DesignPlace;
  const section = isSection(read);
  if (!placesOf(read, layout.pages.some((p) => p.studio)).includes(place)) throw wrong("place", c.t("phoneStudio.choose"));
  const chosen = section ? [] : (sent.many.pages ?? []).map(Number).sort((a, b) => a - b);
  if (!section && !chosen.length) throw wrong("pages", c.t("phoneStudio.choose"));
  if (place === "this_page" && chosen.length !== 1) throw wrong("pages", c.t("phoneStudio.importOnePage"));
  const slug = sent.values.slug ?? "";
  if ((place === "this_page" || place === "section") && !pageOf(layout, slug)?.studio) throw wrong("slug", c.t("phoneStudio.choose"));
  const fonts = await fontsOf(c, read);
  const inFile = fonts.filter((f) => f.state === "in_file");
  const add = inFile.filter((_, i) => sent.values[`font${i}`] !== "app").map((f) => f.family);
  if (add.length && sent.values.licence !== "on") throw wrong("licence", c.t("studio.importNeedLicence"));

  const whole = place === "whole_project" || place === "keep_mine";
  const design = { ...read.design, pages: chosen.map((i) => read.design.pages[i]!).filter(Boolean) };
  const appFont = new Set(fonts.filter((f) => f.state === "missing" || (f.state === "in_file" && !add.includes(f.family))).map((f) => f.family));
  const { moved, said } = await carried(c, design, whole, add, appFont);
  const file = withoutFonts(design, appFont);
  const done = async (state: FormState): Promise<FormState> => {
    if (state.ok !== true) return state;
    await keepHere(c, c.app, READ, null);
    return { ...state, message: [state.message, ...said].filter(Boolean).join("\n") };
  };
  if (place === "keep_mine") return done(await keepDesign(c, "imported", file.name || appLabel(c.app), settled(file, moved)));
  return done(
    await saved(ask, async (_ask, current) => {
      const k = await kitOf(c);
      if (place === "whole_project") return applyFile(k, current, settled(file, moved), { mode: "project", slug: "", page: 0, keep: false });
      const now = new Date().toISOString();
      const fit = { ...fitOf(k, newNodeId), pages: current.pages, languages: current.languages, pictures: moved, now };
      let next: LayoutContent;
      if (place === "new_pages") next = { ...current, pages: [...current.pages, ...designPages(file, fit)] };
      else {
        const open = pageOf(current, slug)!.studio!;
        const parts = section ? [designSection(file, fit)] : file.pages.map((p) => designSection({ ...file, pages: [p] }, fit));
        const studio: StudioPage = place === "this_page" ? designPages(file, fit)[0]!.studio! : parts.reduce((page, node) => insertNode(page, page.body.id, node), open);
        next = { ...current, pages: current.pages.map((p) => (p.slug === slug ? { ...p, studio, updated_at: now } : p)) };
      }
      const look = sent.values.look === "on" ? file.look : undefined;
      if (look) next = { ...next, appearance: { ...next.appearance, ...(look.font ? { font_family: look.font } : {}), ...(look.secondary_color !== undefined ? { secondary_color: look.secondary_color } : {}), ...pageColoursOf(look) } };
      return { layout: next, message: c.t("studio.importDone") };
    }),
  );
});

// From Figma

function figmaRefused(c: Content, r: { ok: false; error: FigmaLinkError; retryAfterSeconds?: number } | EditorRefused): FormState {
  if (isEditorRefused(r)) return { message: refusedText(c, r) };
  const text = c.t(FIGMA_ERRORS[r.error], { minutes: Math.max(1, Math.ceil((r.retryAfterSeconds ?? 60) / 60)) });
  return r.error === "link" || r.error === "token" ? { errors: { [r.error]: text } } : { message: text };
}
const tokenField = (c: Content, hint = c.t("studio.importFigmaTokenHint")) => field.secret("token", c.t("studio.importFigmaToken"), { required: true, hint });
const MORE_FILES = ["file2", "file3", "file4", "file5"];
const PER_FILE_MB = 25;

export const importing: Collection = {
  id: "studio-import",
  icon: "upload",
  group: "app",
  permission: "settings",
  listed: false,
  page: true,
  modern: true,
  has: studioOnly,
  shown: designedHere,
  label: (c) => c.t("studio.importTitle"),
  detail: async (c): Promise<Detail> => {
    const [read, figma] = await Promise.all([kept<Kept>(c, c.app, READ), kept<Figma>(c, c.app, FIGMA)]);
    const frames = figma?.frames ?? [];
    const first = frames.filter((f) => !/logo|brand|mark/i.test(f.name)).slice(0, 1).map((f) => f.id);
    return {
      title: c.t("studio.importTitle"),
      sections: [
        ...(read ? await found(c, read) : []),
        {
          title: c.t("phoneStudio.fromFile"),
          text: `${c.t("studio.importTools")}\n${IMPORT_FORMATS.join("  ")}\n${c.t("studio.importNote")}`,
          actions: [
            {
              id: "read",
              label: c.t("studio.importChoose"),
              fields: [field.file("file", c.t("studio.importStepFile"), { required: true, accept: [...IMPORT_FORMATS], max: PER_FILE_MB }), ...MORE_FILES.map((name, i) => field.file(name, c.t("phoneStudio.moreSvg", { n: i + 2 }), { accept: [".svg"], max: PER_FILE_MB, ...(i === 0 ? { hint: c.t("phoneStudio.moreSvgHint") } : {}) }))],
            },
          ],
        },
        {
          title: c.t("studio.importFromFigma"),
          lines: frames.map((f) => ({ title: f.name, image: f.thumbnail })),
          actions: [
            frames.length > 0 && { id: "figma_bring", label: c.t("phoneStudio.figmaBring"), tone: "primary" as const, fields: [field.many("frames", c.t("studio.importFigmaChoose"), frames.map((f) => ({ value: f.id, label: f.name })), { required: true }), tokenField(c, c.t("phoneStudio.figmaAgain"))], values: { frames: JSON.stringify(first) } },
            { id: "figma_read", label: c.t("studio.importFigmaRead"), fields: [field.url("link", c.t("studio.importFigmaLink"), { required: true }), tokenField(c)], values: { link: figma?.link ?? "" } },
          ],
        },
        { title: c.t("studio.importOwnFonts"), text: c.t("studio.importOwnFontsHint"), facts: [{ label: c.t("phoneStudio.ownFonts"), value: c.t("phoneStudio.numberOf", { count: (await c.store.listOwnFonts(c.app.id)).length }), to: { collection: "studio-fonts" } }] },
        ...(await draftState(c)),
      ],
      actions: (await draftTools(c)).filter((a): a is Action => Boolean(a)),
    };
  },
  acts: {
    ...draftActs,
    read: doing(async ({ c, sent }) => {
      const files = ["file", ...MORE_FILES].flatMap((name) => sent.files[name] ?? []);
      if (!files.length) throw wrong("file", c.t("phoneStudio.choose"));
      if (!(await hitRateLimit(c.store, RATE_LIMITS.studioImports, (c.owner.staff ?? c.owner.user).id, c.now)).allowed) return { message: c.t("phoneStudio.importBusy") };
      const { draw, room } = drawer();
      const r = await readImport(files, { languages: (await draftOf(c)).layout.languages, draw, most: MOST.bytes });
      if (!r.ok) throw wrong("file", c.t(ERRORS[r.error], { formats: IMPORT_FORMATS.join(", ") }));
      await keepHere(c, c.app, READ, { ...r.read, ...(room.left ? { left: room.left } : {}) } satisfies Kept);
      return { ok: true, message: c.t("phoneStudio.importRead") };
    }),
    forget: doing(async ({ c }) => {
      await keepHere(c, c.app, READ, null);
      return { ok: true };
    }),
    bring,
    figma_read: doing(async ({ c, sent }) => {
      const link = (sent.values.link ?? "").trim();
      const r = await readFigmaLinkAction(link, (sent.values.token ?? "").trim());
      if (!r.ok) return figmaRefused(c, r);
      await keepHere(c, c.app, FIGMA, { link, file: r.file.name, frames: r.file.frames } satisfies Figma);
      return { ok: true, message: c.t("phoneStudio.figmaRead", { count: r.file.frames.length }) };
    }),
    figma_bring: doing(async ({ c, sent }) => {
      const figma = await kept<Figma>(c, c.app, FIGMA);
      if (!figma) throw gone(c);
      const frames = figma.frames.filter((f) => sent.many.frames?.includes(f.id)).slice(0, 10).map((f) => ({ id: f.id, name: f.name }));
      if (!frames.length) throw wrong("frames", c.t("phoneStudio.choose"));
      const r = await importFigmaStudioAction(figma.link, (sent.values.token ?? "").trim(), frames);
      if (!r.ok) return figmaRefused(c, r);
      if (!r.frames.length) return { message: c.t("pages.figmaErrEmpty") };
      const { design, cut } = screensToDesign({ frames: r.frames, pictures: {} }, figma.file, (await draftOf(c)).layout.languages, newNodeId);
      await keepHere(c, c.app, READ, { design, file: figma.file, cut, ...(r.missing ? { missing: r.missing } : {}) } satisfies ImportRead);
      await keepHere(c, c.app, FIGMA, null);
      return { ok: true, message: c.t("phoneStudio.importRead") };
    }),
  },
};
