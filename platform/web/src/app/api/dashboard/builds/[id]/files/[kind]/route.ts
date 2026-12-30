import { NextResponse } from "next/server";
import { contextCan, getClientContext, mayUseDashboard } from "@/lib/auth/session";
import { getStore } from "@/lib/data";
import { appUrl } from "@/lib/env";
import { mayHaveFile } from "@/lib/builds/file-requests";
import { trialHolds } from "@/lib/billing/trial";
import { heldInTrial, planNeededFor } from "@/lib/builds/view";
import { buildFileRedirect } from "@/lib/files";
import { appPlanActive } from "@/lib/license/status";

/**
 * GET /api/dashboard/builds/<build>/files/<kind>: a Download button on Builds
 * & downloads. Checks that the build is one of the signed-in client's apps',
 * then redirects to a link on files.yallapp.com.tr signed at this moment, so
 * a page left open for a while never hands out an expired link. 187 The app's
 * own files (APK, AAB, IPA, store files) only while it has a paid plan. 316
 * The Android upload key and the iPhone app's file only while our team's
 * approval of a request is open (lib/builds/file-requests.ts). 320 None of
 * the files to publish during the plan's free trial.
 */
export async function GET(_: Request, { params }: RouteContext<"/api/dashboard/builds/[id]/files/[kind]">): Promise<Response> {
  const { id, kind } = await params;
  const context = await getClientContext();
  if (!context) return NextResponse.redirect(new URL("/sign-in", appUrl()), 303);
  if (!mayUseDashboard(context)) return NextResponse.redirect(new URL("/pending", appUrl()), 303);
  // 60 Only for whoever on the team may open the page it comes from.
  if (!contextCan(context, "settings")) return new Response("Ask the owner for access.", { status: 403, headers: { "content-type": "text/plain; charset=utf-8" } });
  const store = await getStore();
  const build = /^[0-9a-f-]{36}$/i.test(id) ? await store.getBuild(id) : null;
  const app = build ? context.apps.find((a) => a.id === build.appId) : undefined;
  const own = build !== null && build.clientId === context.client.id && app !== undefined;
  const now = new Date();
  const refused = (why: "plan" | "trial" | "request") => new Response(null, { status: 303, headers: { location: new URL(`/dashboard/builds?download=${why}`, appUrl()).toString(), "cache-control": "no-store" } });
  if (own && app && !context.staff) {
    // 187 The app itself only while it has a paid plan (our team managing the account aside).
    if (planNeededFor(kind) && !(await appPlanActive(store, app, now))) return refused("plan");
    // 320 The files to publish open with the plan's first payment, not during its free trial.
    if (heldInTrial(kind) && (await trialHolds(store, app))) return refused("trial");
    // One the build doesn't have can't be asked for either: "not available", below.
    if (build.artifacts.some((file) => file.kind === kind)) {
      const { ok, request } = await mayHaveFile(store, app, { kind, variant: build.variant }, now);
      if (!ok) return refused("request");
      if (request) await store.countFileRequestDownload(request.id, now);
    }
  }
  return buildFileRedirect(own ? build : null, kind, "/dashboard/builds");
}
