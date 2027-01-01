import { signUrl, verifySignedUrl } from "../crypto/signed-url";
import type { DataStore } from "../data/store";
import type { App, Build } from "../data/types";
import { trialHolds } from "../billing/trial";
import { appPlanActive } from "../license/status";
import { mayHaveFile } from "./file-requests";
import { heldInTrial, planNeededFor } from "./view";

/**
 * 327 The Android upload key and the iPhone app's file from Yallapp Business:
 * the phone's browser isn't signed in, so the link is signed for that build
 * and file for a quarter of an hour. Opening it asks again whether our team's
 * approval is still open, and counts the download, as Dashboard › Builds does.
 */
export const REQUESTED_FILE_PATH = "/api/links/build-file";
const TTL_SECONDS = 15 * 60;

export const requestedFileUrl = (base: string, build: Pick<Build, "id">, kind: string, secret: string, now: Date): string => signUrl(base.replace(/\/+$/, ""), REQUESTED_FILE_PATH, { build: build.id, kind }, secret, TTL_SECONDS, now);

/** The build and the file a link opens, its download counted; null when it isn't theirs to have any more. */
export async function openRequestedFile(store: DataStore, url: URL, secret: string, now: Date): Promise<{ build: Build; app: App; kind: string } | null> {
  if (verifySignedUrl(url, secret, now) !== "valid") return null;
  const kind = url.searchParams.get("kind") ?? "";
  const build = await store.getBuild(url.searchParams.get("build") ?? "");
  const app = build ? await store.getAppById(build.appId) : null;
  if (!build || !app || app.clientId !== build.clientId || !build.artifacts.some((a) => a.kind === kind)) return null;
  if (planNeededFor(kind) && !(await appPlanActive(store, app, now))) return null;
  if (heldInTrial(kind) && (await trialHolds(store, app))) return null;
  const { ok, request } = await mayHaveFile(store, app, { kind, variant: build.variant }, now);
  if (!ok || !request) return null;
  await store.countFileRequestDownload(request.id, now);
  return { build, app, kind };
}
