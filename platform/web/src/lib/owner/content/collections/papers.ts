import { removeSamplesAction } from "@/app/actions/samples";
import { getBlobStore } from "../../../blobs";
import type { AssetKind } from "../../../data/types";
import { countList, type SampleList } from "../../../samples/lists";
import { teamCan } from "../../../team/permissions";
import type { Collection, Content, Fact, FileOut, Section } from "../types";
import { csvFile, slug } from "./your-people-kit";
import { inQuery, says } from "./your-parts";

/** 326 The files of what an app holds (papers only its team may open, spreadsheets, PDFs), and taking a list's samples out at once. */

export { csvFile, slug };

const ENDINGS: Record<string, string> = { "application/pdf": "pdf", "image/png": "png", "image/jpeg": "jpg", "image/webp": "webp" };

/** A paper of a private kind, for the business that keeps it. */
export async function privateFile(c: Content, assetId: string | null | undefined, kind: AssetKind, name: string): Promise<FileOut | null> {
  const asset = assetId ? await c.store.getAsset(assetId) : null;
  if (!asset || asset.kind !== kind || asset.clientId !== c.app.clientId) return null;
  const found = await getBlobStore().get(asset.blobKey);
  return found ? { name: fileName(name, asset.contentType), type: asset.contentType, content: Buffer.from(found.data) } : null;
}
const fileName = (name: string, type: string) => `${name.replace(/[\\/:*?"<>|\u0000-\u001f]+/g, " ").trim().slice(0, 80) || "file"}.${ENDINGS[type] ?? "pdf"}`;

/** A private paper's address on the dashboard, which gives it to the signed-in team only. */
export const documentLink = (c: Content, id: string) => `${c.owner.deps.baseUrl}/dashboard/drivers/documents/${id}`;

/** The fact that opens it: its value is the file's own name, which says what it is. */
export async function paperFact(c: Content, label: string, assetId: string | null | undefined, file: string, name = label): Promise<Fact | null> {
  const asset = assetId ? await c.store.getAsset(assetId) : null;
  // 1.0.10 opens it at the dashboard's private address.
  if (asset && c.old) return { label, value: documentLink(c, asset.id), kind: "link" };
  return asset ? { label, value: fileName(name, asset.contentType), file } : null;
}

/** The files of an entry that has several: `<name>0`, `<name>1`… in the order `find` gives them. */
export function paperFiles(name: string, max: number, kind: AssetKind, find: (c: Content, id: string) => Promise<readonly { label: string; assetId: string }[]>): NonNullable<Collection["files"]> {
  return Object.fromEntries(
    Array.from({ length: max }, (_, i) => [
      `${name}${i}`,
      async (c: Content, id: string) => {
        const paper = (await find(c, id))[i];
        return paper ? privateFile(c, paper.assetId, kind, paper.label) : null;
      },
    ]),
  );
}

/** A spreadsheet of the page: what opens it. */
export const sheetFact = (c: Content, name: string, file = "csv", label = c.t("school.downloadCsv")): Fact => ({ label, value: name, file });

/** A file a route of the website answers with, as the phone takes it. */
export async function fileOf(response: Response): Promise<FileOut | null> {
  if (!response.ok) return null;
  const name = /filename="([^"]+)"/.exec(response.headers.get("content-disposition") ?? "")?.[1] ?? "file";
  return { name, type: (response.headers.get("content-type") ?? "application/octet-stream").split(";")[0]!, content: Buffer.from(await response.arrayBuffer()) };
}

// Samples

/** 110.2 Over a list with sample entries: how many, what they are, and one button that takes them all out. */
export async function samplesIn(c: Content, list: SampleList): Promise<Section[]> {
  const { samples } = await countList(c.store, c.app, list);
  return samples > 0 ? [{ title: c.t("samples.banner", { count: samples }), text: c.t("samples.bannerText"), tone: "info", actions: [teamCan(c.owner.access, "settings", c.app.id) && { id: "samples_out", label: c.t("samples.removeAll"), tone: "danger", confirm: c.t("samples.askTitle") }] }] : [];
}
export const samplesOut = (list: SampleList): NonNullable<Collection["acts"]> => ({
  samples_out: {
    action: says(removeSamplesAction, (to, who) => ({ ok: true, message: who.t("samples.removed", { count: Number(inQuery(to, "samplesRemoved")?.split(".")[1] ?? 0) }) })),
    permission: "settings",
    data: (_c, _id, _values, data) => data.set("list", list),
  },
});
