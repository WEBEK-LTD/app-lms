import type { DataStore } from "../data/store";
import { appUrl } from "../env";
import { contractPdfName, renderContractPdf } from "./pdf";
import type { Contract } from "./types";

/**
 * 252 A version of a contract as a PDF download: the signed copy (with its
 * signature and audit record) or, for the team, a preview of one not
 * signed. Never cached: it is personal data.
 */
export async function contractPdfResponse(store: DataStore, contract: Contract, versionNumber: number | null, options: { signedOnly: boolean }): Promise<Response> {
  const versions = await store.listContractVersions(contract.id);
  const version = versionNumber === null ? versions.at(-1) : versions.find((v) => v.version === versionNumber);
  if (!version) return new Response("Not found", { status: 404 });
  const signature = version.status === "signed" ? await store.getContractSignature(version.id) : null;
  if (options.signedOnly && !signature) return new Response("Not found", { status: 404 });
  const pdf = await renderContractPdf({ contract, version, signature, baseUrl: appUrl() });
  const name = signature ? contractPdfName(contract, version) : `${contract.number}-v${version.version}-preview.pdf`;
  return new Response(new Uint8Array(pdf), {
    headers: {
      "content-type": "application/pdf",
      "content-disposition": `attachment; filename="${name}"`,
      "cache-control": "private, no-store",
      "x-content-type-options": "nosniff",
    },
  });
}

export function versionParam(url: string): number | null {
  const raw = new URL(url).searchParams.get("version");
  return raw && /^\d{1,4}$/.test(raw) ? Number(raw) : null;
}
