import { deleteOwnFontAction, uploadOwnFontAction } from "@/app/actions/pages";
import { ownFontView, OWN_FONT_LIMITS } from "../../../fonts/own";
import { mediaChoices } from "../../../media/choices";
import { formatBytes } from "../../../media/quota";
import { getMediaStorage } from "../../../media/storage";
import { isEditorRefused } from "../../../pages/editor-access";
import { SHAPE_NAMES } from "../../../pages/picture-library";
import { fact, field } from "../build";
import type { Collection, Content, Detail, Row } from "../types";
import { removesBy, savesBy, studioOnly } from "./your-studio-draft";

/** 326 What a Studio project's forms choose from: its pictures and videos, and the fonts of its own. */

/** The editor's picker: the project's Media, its products' photos and Yallapp's pictures. A file's ID opens it to the app when it's chosen. */
export const pictures: Collection = {
  id: "studio-pictures",
  icon: "photo_library",
  group: "app",
  permission: "settings",
  listed: false,
  modern: true,
  has: studioOnly,
  label: (c) => c.t(c.picked.kind === "video" ? "media.yourVideos" : "media.yourPictures"),
  empty: (c) => c.t(c.picked.kind === "video" ? "media.noVideos" : "media.noPictures"),
  picks: (c) => [{ name: "kind", label: c.t("phoneStudio.kind"), options: [{ value: "image", label: c.t("media.yourPictures") }, { value: "video", label: c.t("media.yourVideos") }], value: "image" }],
  filters: (c) =>
    c.picked.kind === "video"
      ? []
      : [
          { value: "media", label: c.t("studio.picturesMine") },
          ...(c.app.appType === "store" ? [{ value: "products", label: c.t("studio.pickerProducts") }] : []),
          { value: "library", label: c.t("studio.picturesYallapp") },
        ],
  list: async (c): Promise<Row[]> => {
    const video = c.picked.kind === "video";
    const m = await mediaChoices(c.store, c.app, getMediaStorage(), { kind: video ? "video" : "image", library: !video });
    return [
      ...m.items.map((i) => ({ id: `m:${i.id}`, title: i.name, subtitle: i.size, image: i.thumbUrl, filters: ["media"] })),
      ...m.products.map((p) => ({ id: `u:${p.url}`, title: p.name, image: p.url, filters: ["products"] })),
      ...m.figma.map((p) => ({ id: `u:${p.url}`, title: p.name || c.t("media.figmaPictures"), image: p.url, filters: ["media"] })),
      ...m.library.map((p) => ({ id: `u:${p.url}`, title: `${c.k(p.palette)} · ${c.k(SHAPE_NAMES[p.shape])}`, image: p.url, filters: ["library"] })),
    ];
  },
};

const FONT_FILES = ["file1", "file2", "file3", "file4"];
const weightsOf = (c: Content, weights: readonly (number | null)[]) => (weights.includes(null) ? c.t("pages.ownFontVariable") : c.t("pages.ownFontWeights", { weights: weights.join(", ") }));
const ownFonts = async (c: Content) => (await c.store.listOwnFonts(c.app.id)).map(ownFontView);

export const fonts: Collection = {
  id: "studio-fonts",
  icon: "title",
  group: "app",
  permission: "settings",
  listed: false,
  modern: true,
  has: studioOnly,
  label: (c) => c.t("pages.ownFonts"),
  addLabel: (c) => c.t("pages.ownFontUpload"),
  empty: (c) => c.t("phoneStudio.noFonts"),
  head: async (c) => [{ title: null, text: c.t("pages.ownFontsIntro") }],
  list: async (c) => (await ownFonts(c)).map((f) => ({ id: f.id, title: f.family, subtitle: weightsOf(c, f.weights), meta: [formatBytes(f.sizeBytes)] })),
  detail: async (c, id): Promise<Detail | null> => {
    const font = (await ownFonts(c)).find((f) => f.id === id);
    if (!font) return null;
    return { title: font.family, subtitle: weightsOf(c, font.weights), sections: [{ title: null, facts: [fact(c.t("media.size"), formatBytes(font.sizeBytes))] }], canEdit: false, deleteText: c.t("phoneStudio.deleteFont") };
  },
  form: async (c, id) =>
    id
      ? null
      : {
          fields: [
            field.text("family", c.t("pages.ownFontName"), { required: true, max: OWN_FONT_LIMITS.nameChars }),
            ...FONT_FILES.map((name, i) => field.file(name, c.t("phoneStudio.fontFile", { n: i + 1 }), { accept: [".ttf", ".otf"], max: OWN_FONT_LIMITS.fileBytes / 1024 / 1024, required: i === 0 })),
            field.switch("licence", c.t("pages.ownFontLicence"), { required: true }),
          ],
          values: { family: "", licence: "" },
        },
  save: savesBy(async ({ c, sent }) => {
    const data = new FormData();
    data.set("family", sent.values.family ?? "");
    if (sent.values.licence === "on") data.set("licence", "on");
    for (const name of FONT_FILES) if (sent.files[name]) data.append("files", sent.files[name]);
    const r = await uploadOwnFontAction(data);
    if (r.ok) return { ok: true, message: c.t("phoneStudio.fontAdded") };
    if (isEditorRefused(r)) return { message: c.k(r.errors[0] ?? "") };
    return { errors: { [r.error.startsWith("name") ? "family" : r.error === "licence" ? "licence" : "file1"]: c.t(`pages.ownFontErr_${r.error}`, { file: r.file ?? "" }) } };
  }),
  remove: removesBy(async ({ c, id }) => ((await deleteOwnFontAction(id)).ok ? { ok: true, message: c.t("pages.ownFontDeleted") } : { message: c.t("phoneStudio.gone") })),
};
