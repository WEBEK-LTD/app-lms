import { storeAndLimit } from "@/lib/api";
import { encryptionKey } from "@/lib/env";
import { json, readJson } from "@/lib/http";
import { RATE_LIMITS } from "@/lib/rate-limit";
import { claimYallaGrant } from "@/lib/yalla/connect";

/**
 * 251 POST /api/v1/licenses/claim (docs/api/platform.yaml: claimYallaGrant):
 * the one-time grant /connect/yalla-lms or /connect/yalla-exams sent the
 * site back with, exchanged once for the account's code. Rate-limited per IP.
 */
export async function POST(request: Request): Promise<Response> {
  const { store, limited } = await storeAndLimit(request, RATE_LIMITS.yallaClaimIp);
  if (limited) return limited;
  const result = await claimYallaGrant(store, await readJson(request), new Date(), encryptionKey());
  return json(result.body, result.status, { "cache-control": "no-store" });
}
