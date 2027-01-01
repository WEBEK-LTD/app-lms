import type { DataStore } from "../data/store";
import type { App, MediaFile, MediaKind } from "../data/types";
import { appUrl } from "../env";
import { pictureLibrary, type LibraryPicture } from "../pages/picture-library";
import { fileUrl, isPublic, mediaLink } from "./files";
import { formatBytes } from "./quota";
import type { MediaStorage } from "./storage";

/** What "Choose from Media" offers (components/media-picker.tsx), 326 and Yallapp Business's page forms. */

export interface PickableMedia {
  id: string;
  name: string;
  kind: MediaKind;
  size: string;
  link: string;
  /** A picture's small preview (a signed link for an hour). */
  thumbUrl: string | null;
  public: boolean;
}

export interface MediaChoices {
  items: PickableMedia[];
  available: boolean;
  library: LibraryPicture[];
  figma: { name: string; url: string }[];
  products: { name: string; url: string }[];
}

function pickable(file: MediaFile, storage: MediaStorage | null): PickableMedia {
  return {
    id: file.id,
    name: file.name,
    kind: file.kind,
    size: formatBytes(file.sizeBytes),
    link: mediaLink(appUrl(), file.id),
    thumbUrl: file.kind === "image" && storage ? fileUrl(storage, file, { ttlSeconds: 3600 }).url : null,
    public: isPublic(file),
  };
}

/** The app's ready files of a kind and, with `library`, the other pictures a page can use. */
export async function mediaChoices(store: DataStore, app: App, storage: MediaStorage | null, input: { kind: MediaKind; library?: boolean }): Promise<MediaChoices> {
  const files = await store.listMediaFiles(app.id, { kind: input.kind, status: "ready", limit: 300 });
  // 84.2 Yallapp's pictures for the designs, for pictures on pages.
  const library = input.kind === "image" && input.library ? pictureLibrary(appUrl()) : [];
  // 97.3 The pictures of the draft's Figma look, for pictures on pages.
  const figmaLook = input.kind === "image" && input.library ? (await store.getAppLayout(app.id))?.draft.figma_look : undefined;
  const figma = (figmaLook?.pictures ?? []).map((p) => ({ name: p.name, url: `${appUrl()}/api/v1/assets/${p.asset_id}` }));
  // 174 The photos of the shop's own products (kept in Yallapp), for pictures on pages.
  const products = input.kind === "image" && input.library && app.appType === "store" ? (await store.listCatalogProducts(app.id)).flatMap((p) => p.imageAssetIds.map((id, i) => ({ name: p.imageAssetIds.length > 1 ? `${p.name} · ${i + 1}` : p.name, url: `${appUrl()}/api/v1/assets/${id}` }))).slice(0, 120) : [];
  return { items: files.map((f) => pickable(f, storage)), available: storage !== null, library, figma, products };
}
