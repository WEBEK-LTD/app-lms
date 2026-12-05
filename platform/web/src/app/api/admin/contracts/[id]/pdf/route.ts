import { NextResponse } from "next/server";
import { can } from "@/lib/admin/permissions";
import { getAdminRole } from "@/lib/auth/session";
import { contractPdfResponse, versionParam } from "@/lib/contracts/download";
import { getStore } from "@/lib/data";
import { appUrl } from "@/lib/env";

/** 252 GET /api/admin/contracts/<id>/pdf?version=N: a version's signed PDF, or a preview of one not signed, for the team. */
export async function GET(request: Request, { params }: RouteContext<"/api/admin/contracts/[id]/pdf">): Promise<Response> {
  const { id } = await params;
  if (!can(await getAdminRole(), "view")) return NextResponse.redirect(new URL("/sign-in", appUrl()), 303);
  const store = await getStore();
  const contract = /^[0-9a-f-]{36}$/i.test(id) ? await store.getContract(id) : null;
  if (!contract) return new Response("Not found", { status: 404 });
  return contractPdfResponse(store, contract, versionParam(request.url), { signedOnly: false });
}
