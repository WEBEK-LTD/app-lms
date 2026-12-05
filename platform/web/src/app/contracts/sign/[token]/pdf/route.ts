import { contractPdfResponse } from "@/lib/contracts/download";
import { signingView } from "@/lib/contracts/service";
import { getStore } from "@/lib/data";

/** 252 GET /contracts/sign/<token>/pdf: the signed copy of the version this link is for, once it is signed. */
export async function GET(_: Request, { params }: RouteContext<"/contracts/sign/[token]/pdf">): Promise<Response> {
  const { token } = await params;
  const store = await getStore();
  const view = await signingView(store, token);
  if (!view || view.state !== "signed") return new Response("Not found", { status: 404 });
  return contractPdfResponse(store, view.contract, view.version.version, { signedOnly: true });
}
