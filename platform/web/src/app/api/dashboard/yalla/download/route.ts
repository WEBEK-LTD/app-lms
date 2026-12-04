import { NextResponse } from "next/server";
import { getBlobStore } from "@/lib/blobs";
import { getClientContext } from "@/lib/auth/session";
import { getStore } from "@/lib/data";
import { appUrl, signingSecret } from "@/lib/env";
import { releaseFileBase } from "@/lib/license/service";
import { checkYallaDownload } from "@/lib/yalla/download";
import { YALLA_PAGE } from "@/lib/yalla/notify";

/**
 * 251 GET /api/dashboard/yalla/download?account=…&release=…&expires=…&sig=…:
 * a release zip from Dashboard › Downloads and codes. The link is signed for
 * 5 minutes, for one account and one file; it also needs that account
 * signed in (nobody else's session opens it) and the product still its.
 * Each download is logged. Problems go back to the page, which says why.
 */
export async function GET(request: Request): Promise<Response> {
  const context = await getClientContext();
  if (!context) return NextResponse.redirect(new URL("/sign-in", appUrl()), 303);
  const store = await getStore();
  const actor = context.staff ?? context.member ?? context.user;
  const check = await checkYallaDownload(store, new URL(request.url), context.client, actor.id, signingSecret(), new Date());
  if (!check.ok) return NextResponse.redirect(new URL(`${YALLA_PAGE}?download=${check.reason === "expired" ? "expired" : "failed"}`, appUrl()), 303);
  const file = await getBlobStore().get(check.release.blobKey);
  if (!file) return NextResponse.redirect(new URL(`${YALLA_PAGE}?download=failed`, appUrl()), 303);
  return new Response(new Uint8Array(file.data), {
    headers: {
      "content-type": "application/zip",
      "content-length": String(file.data.length),
      "content-disposition": `attachment; filename="${releaseFileBase(check.release.product)}-${check.release.version}.zip"`,
      "cache-control": "private, no-store",
    },
  });
}
