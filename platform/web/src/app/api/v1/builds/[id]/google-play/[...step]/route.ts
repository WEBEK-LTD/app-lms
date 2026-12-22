import { isBuilding } from "@/lib/builds/signing";
import { encryptionKey } from "@/lib/env";
import { errorResponse, json } from "@/lib/http";
import { authorizePipeline } from "@/lib/pipeline-auth";
import { relayToGooglePlay } from "@/lib/publishing/play-relay";
import { sharedPlayOn } from "@/lib/publishing/play-shared";
import { sharedPlayAccess } from "@/lib/publishing/play-shared-env";

/**
 * 283.11 /api/v1/builds/{id}/google-play/… (docs/api/pipeline.yaml): the steps
 * of uploading this build with Yallapp's Google Play account, for an app our
 * team publishes. Only while the build is `building`, and only for the package
 * the team checked. Google's token stays here.
 */
async function handle(request: Request, { params }: RouteContext<"/api/v1/builds/[id]/google-play/[...step]">): Promise<Response> {
  const auth = await authorizePipeline(request);
  if ("response" in auth) return auth.response;
  const { store } = auth;
  const { id, step } = await params;
  const build = await store.getBuild(id);
  const app = build ? await store.getAppById(build.appId) : null;
  if (!build || !app) return errorResponse(404, "build_not_found", "There's no build with this ID.");
  if (!isBuilding(build)) return errorResponse(409, "build_not_building", `Build ${build.id} is ${build.status}. It uploads only while it's building.`);
  const access = sharedPlayAccess(store);
  // The build's own package: the app's may have changed since it was queued.
  const packageName = build.config.android_package;
  if (!access || !build.autoPublish || !sharedPlayOn(app, await store.getPublishingRequest(app.id), access.account) || packageName !== app.androidPackage) {
    return errorResponse(403, "google_play_not_connected", "Yallapp's Google Play account isn't connected for this app.");
  }
  const answer = await relayToGooglePlay(
    { buildId: build.id, packageName, versionCode: build.versionCode, api: access.api, token: access.token, key: encryptionKey() },
    {
      method: request.method,
      path: step.join("/"),
      json: () => request.json().catch(() => null),
      bytes: () => request.arrayBuffer(),
      upload: request.headers.get("x-play-upload"),
      range: request.headers.get("content-range"),
    },
  );
  return json(answer.body, answer.status);
}

export { handle as DELETE, handle as GET, handle as POST, handle as PUT };
