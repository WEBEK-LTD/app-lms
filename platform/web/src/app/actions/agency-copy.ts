"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { agencyRunBy } from "@/lib/agencies/access";
import { copyAgencyApp } from "@/lib/agencies/copy";
import { appLabel } from "@/lib/app/label";
import { copyBlob } from "@/lib/apps/move-finish";
import { getCurrentUser } from "@/lib/auth/session";
import { getStore } from "@/lib/data";
import { getMediaStorage } from "@/lib/media/storage";
import { hitRateLimit, RATE_LIMITS } from "@/lib/rate-limit";
import { getHomeServicesStore } from "@/lib/home-services/store/server";
import { getRealtyStore } from "@/lib/realty/store/server";
import { recordTeamActivity } from "@/lib/team/activity";

const TEMPLATES = "/agency/templates";

function back(query: Record<string, string>): never {
  redirect(`${TEMPLATES}?${new URLSearchParams(query).toString()}`);
}

/**
 * 92.7 The agency's person copies an app between the accounts the agency
 * runs (a client's, or its own to keep as a template). Everything is
 * checked here: the app and the account it goes to must be the agency's.
 */
export async function copyAgencyAppAction(formData: FormData): Promise<void> {
  const user = await getCurrentUser();
  if (!user) redirect("/sign-in");
  const store = await getStore();
  const run = await agencyRunBy(store, user);
  if (!run || run.agency.status !== "active") redirect("/agency");
  const appId = String(formData.get("appId") ?? "").slice(0, 36);
  const toClientId = String(formData.get("toClientId") ?? "").slice(0, 36);
  const name = String(formData.get("name") ?? "").slice(0, 200);
  const now = new Date();
  // A copy is heavy (every table, every picture): as rare as starting a payment.
  if (!(await hitRateLimit(store, RATE_LIMITS.planPayment, run.agency.clientId, now)).allowed) back({ app: appId, error: "busy" });
  const copied = await copyAgencyApp({ store, now, copyBlob, media: getMediaStorage(), realty: await getRealtyStore(), homeServices: await getHomeServicesStore(), agency: run.agency }, { appId, toClientId, name });
  if (!copied.ok) back({ app: appId, error: copied.refusal });
  const { result, from } = copied as Extract<typeof copied, { ok: true }>;
  const into = toClientId === run.agency.clientId ? "the agency's own account" : "a client's account";
  const summary = `Copied ${appLabel(from)} as ${appLabel(result.app)} into ${into}`;
  await recordTeamActivity(store, { clientId: run.business.client.id, appId: null, actor: user, action: "agency.app_copied", target: { type: "app", id: result.app.id }, summary }, now);
  if (toClientId !== run.business.client.id) {
    await recordTeamActivity(store, { clientId: toClientId, appId: result.app.id, actor: user, action: "agency.app_copied", target: { type: "app", id: result.app.id }, summary: `${run.agency.name} added ${appLabel(result.app)}` }, now);
  }
  revalidatePath("/agency", "layout");
  back({ copied: result.app.id, ...(result.mediaFailed.length ? { media: String(result.mediaFailed.length) } : {}) });
}
