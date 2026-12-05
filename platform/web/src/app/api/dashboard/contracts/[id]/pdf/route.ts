import { NextResponse } from "next/server";
import { contextCan, getClientContext } from "@/lib/auth/session";
import { contractPdfResponse, versionParam } from "@/lib/contracts/download";
import { contractsOfAccount } from "@/lib/contracts/account";
import { getStore } from "@/lib/data";
import { appUrl } from "@/lib/env";

/** 252 GET /api/dashboard/contracts/<id>/pdf?version=N: a signed version of one of the account's contracts (Dashboard › Contracts). */
export async function GET(request: Request, { params }: RouteContext<"/api/dashboard/contracts/[id]/pdf">): Promise<Response> {
  const { id } = await params;
  const context = await getClientContext();
  if (!context) return NextResponse.redirect(new URL("/sign-in", appUrl()), 303);
  if (!contextCan(context, "billing")) return new Response("Not found", { status: 404 });
  const store = await getStore();
  const contract = (await contractsOfAccount(store, context.client.id, context.user)).find((c) => c.id === id);
  if (!contract) return new Response("Not found", { status: 404 });
  return contractPdfResponse(store, contract, versionParam(request.url), { signedOnly: true });
}
