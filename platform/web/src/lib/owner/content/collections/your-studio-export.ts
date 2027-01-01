import { getBlobStore } from "../../../blobs";
import { readMediaPicture } from "../../../studio-market/media-read";
import { isPrivateAsset } from "../../../data/types";
import { appUrl } from "../../../env";
import type { LayoutPage, StudioNode, StudioPage } from "../../../pages/types";
import { DESIGN_FILE_EXTENSION, DESIGN_FILE_LIMITS, fontsIn, LOOK_COLOURS, picturesIn, writeDesignFile, type DesignFile, type DesignFileFont, type DesignFilePicture, type DesignKind } from "../../../studio/design-file";
import { draftScreensOf, launchPictures } from "../../../studio/screens";
import type { Content, FileOut } from "../types";
import { draftOf, type Draft } from "./your-studio-draft";

/** 326 The project, a page or an element as a .yallapp file (the editor's Export), with the account's pictures and fonts in it. */

/** What a project's file carries besides its pages: its look, its tabs and their bar, its main colour and its screens. */
export function projectLook(c: Content, { layout }: Draft): NonNullable<DesignFile["look"]> {
  const { appearance } = layout;
  const screens = draftScreensOf(c.app);
  return {
    font: appearance.font_family ?? appearance.font,
    ...(appearance.arabic_font ? { arabic_font: appearance.arabic_font } : {}),
    primary_color: c.app.primaryColor,
    secondary_color: appearance.secondary_color,
    tabs: layout.tabs,
    ...(layout.tab_bar ? { tab_bar: layout.tab_bar } : {}),
    ...(screens ? { screens } : {}),
    ...Object.fromEntries(LOOK_COLOURS.filter((key) => appearance[key]).map((key) => [key, appearance[key]])),
  };
}

/** One of the account's own pictures, read where it is kept; one of another site stays at its address. */
async function readPicture(c: Content, url: string): Promise<DesignFilePicture | null> {
  const at = url.startsWith("/") ? url : url.startsWith(`${appUrl()}/`) ? url.slice(appUrl().length) : "";
  const [, kind, id] = /^\/(api\/v1\/assets|m)\/([0-9a-f-]{36})$/i.exec(at) ?? [];
  if (!id) return null;
  const media = kind === "m" ? await c.store.getMediaFileById(id) : null;
  const asset = kind === "m" ? null : await c.store.getAsset(id);
  const type = (media ?? asset)?.contentType ?? "";
  if (!["image/png", "image/jpeg", "image/webp"].includes(type)) return null;
  let data: Buffer | null = null;
  if (media) data = c.owner.apps.some((app) => app.id === media.appId) ? await readMediaPicture(id) : null;
  else if (asset?.clientId === c.app.clientId && !isPrivateAsset(asset.kind)) data = Buffer.from((await getBlobStore().get(asset.blobKey))?.data ?? []);
  return data?.length && data.length <= DESIGN_FILE_LIMITS.pictureBytes ? { type, data: data.toString("base64") } : null;
}

async function ownFonts(c: Content, families: ReadonlySet<string>): Promise<DesignFileFont[]> {
  const out: DesignFileFont[] = [];
  for (const font of await c.store.listOwnFonts(c.app.id)) {
    if (!families.has(font.family)) continue;
    const files: DesignFileFont["files"] = [];
    for (const { weight, assetId } of font.files) {
      const asset = await c.store.getAsset(assetId);
      const file = asset && (await getBlobStore().get(asset.blobKey));
      if (file) files.push({ weight, kind: asset.contentType === "font/otf" ? "otf" : "ttf", data: Buffer.from(file.data).toString("base64") });
    }
    if (files.length) out.push({ family: font.family, files });
  }
  return out;
}

const fileName = (title: string) => `${title.normalize("NFKD").replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-+|-+$/g, "").slice(0, 60) || "design"}${DESIGN_FILE_EXTENSION}`;
export const filePages = (pages: readonly LayoutPage[]): DesignFile["pages"] => pages.flatMap((p) => (p.studio ? [{ slug: p.slug, title: p.title, ...(p.translations ? { translations: p.translations } : {}), studio: p.studio }] : []));

/** `page` or `section`: what of the project it is. */
export async function designFile(c: Content, kind: DesignKind, name: string, { page, section }: { page?: LayoutPage; section?: StudioNode } = {}): Promise<FileOut | null> {
  const draft = await draftOf(c);
  const pages = filePages(kind === "project" ? draft.layout.pages : page ? [page] : []);
  if (!pages.length && !section) return null;
  const parts: [StudioPage | null, StudioNode?][] = [...pages.map((p): [StudioPage] => [p.studio]), ...(section ? [[null, section] as [null, StudioNode]] : [])];
  const urls = new Set(parts.flatMap(([p, node]) => picturesIn(p, node)));
  const families = new Set(parts.flatMap(([p, node]) => fontsIn(p, node)));
  if (kind === "project") {
    const screens = draftScreensOf(c.app);
    if (screens?.sign_in?.image_url) urls.add(screens.sign_in.image_url);
    for (const url of launchPictures(screens?.launch)) urls.add(url);
    if (draft.layout.appearance.font_family) families.add(draft.layout.appearance.font_family);
  }
  const pictures: Record<string, DesignFilePicture> = {};
  for (const url of [...urls].slice(0, DESIGN_FILE_LIMITS.pictures)) {
    const picture = await readPicture(c, url);
    if (picture) pictures[url] = picture;
  }
  const text = writeDesignFile({ kind, name, made_at: c.now.toISOString(), languages: draft.layout.languages, pages, ...(section ? { section } : {}), ...(kind === "project" ? { look: projectLook(c, draft) } : {}), pictures, fonts: await ownFonts(c, families) });
  return { name: fileName(name), type: "application/json", content: Buffer.from(text) };
}
