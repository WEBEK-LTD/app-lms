import { signUrl, verifySignedUrl } from "../crypto/signed-url";
import { newId } from "../crypto/tokens";
import type { DataStore } from "../data/store";
import type { Client, PluginRelease } from "../data/types";
import { accountYalla } from "./access";
import { holdingOf, isYallaProduct } from "./types";

/**
 * 251 Downloads from Dashboard › Plugins & themes: a link signed (the
 * same HMAC as the plugin's download links, lib/crypto/signed-url.ts) for
 * 5 minutes, for one account and one release. The download needs the same
 * account signed in, and that it still has the product; each one is logged.
 */
export const YALLA_DOWNLOAD_PATH = "/api/dashboard/yalla/download";
export const YALLA_DOWNLOAD_TTL_SECONDS = 5 * 60;

export type DownloadCheck = { ok: true; release: PluginRelease } | { ok: false; status: 403 | 404 | 410; reason: "expired" | "invalid" | "not_yours" | "not_found" };

/**
 * Checks a download: the link's signature and time, the signed-in account
 * (`client`: null when nobody is) against the link's, the release (still
 * published), and that the account has the release's product today.
 * Logs it when it passes.
 */
export async function checkYallaDownload(store: DataStore, url: URL, client: Pick<Client, "id" | "status"> | null, userId: string | null, secret: string, now: Date): Promise<DownloadCheck> {
  const signature = verifySignedUrl(url, secret, now);
  if (signature === "expired") return { ok: false, status: 410, reason: "expired" };
  if (signature !== "valid") return { ok: false, status: 403, reason: "invalid" };
  const account = url.searchParams.get("account") ?? "";
  if (!client || client.id !== account || client.status === "suspended") return { ok: false, status: 403, reason: "not_yours" };
  const release = await store.getRelease(url.searchParams.get("release") ?? "");
  if (!release || !release.published || !isYallaProduct(release.product)) return { ok: false, status: 404, reason: "not_found" };
  const full = await store.getClientById(client.id);
  if (!full) return { ok: false, status: 403, reason: "not_yours" };
  const yalla = await accountYalla(store, full, now);
  if (!holdingOf(yalla.owned, release.product) && !holdingOf(yalla.included, release.product)) return { ok: false, status: 403, reason: "not_yours" };
  await store.recordYallaDownload({ id: newId(), clientId: client.id, userId, product: release.product, releaseId: release.id, version: release.version, createdAt: now });
  return { ok: true, release };
}

/** The signed link to a release for an account, valid YALLA_DOWNLOAD_TTL_SECONDS from `now`. */
export function yallaDownloadUrl(base: string, clientId: string, releaseId: string, secret: string, now: Date): string {
  return signUrl(base.replace(/\/+$/, ""), YALLA_DOWNLOAD_PATH, { account: clientId, release: releaseId }, secret, YALLA_DOWNLOAD_TTL_SECONDS, now);
}
