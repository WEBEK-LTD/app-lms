import { contractPdfResponse } from "@/lib/contracts/download";
import { readContractPdfLink } from "@/lib/contracts/in-app";
import { getStore } from "@/lib/data";
import { signingSecret } from "@/lib/env";

/** 315 GET /api/in-app/contract?t=…: a signed contract's PDF, for the link Yallapp Business opens in the phone's browser. */
export async function GET(request: Request): Promise<Response> {
  const read = readContractPdfLink(new URL(request.url).searchParams.get("t"), signingSecret(), new Date());
  const store = await getStore();
  const contract = read ? await store.getContract(read.contractId) : null;
  return contract ? contractPdfResponse(store, contract, read!.version, { signedOnly: true }) : new Response("Not found", { status: 404 });
}
