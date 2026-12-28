"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { closeStoppedBuild } from "@/lib/admin/quick-steps";
import { requireAdmin } from "@/lib/auth/session";
import { getStore } from "@/lib/data";

/**
 * The build queue's "Mark as not finished": closes a queued or building build
 * that stopped (a cancelled or crashed run never reports back), so the
 * client can start a new one. The client gets the "Build didn't finish" email.
 */
export async function markBuildFailedAction(formData: FormData): Promise<void> {
  const admin = await requireAdmin("builds.manage");
  const store = await getStore();
  const id = String(formData.get("buildId") ?? "");
  const build = /^[0-9a-f-]{36}$/i.test(id) ? await store.getBuild(id) : null;
  const back = String(formData.get("back") ?? "") === "client" && build ? `/admin/clients/${build.clientId}` : "/admin/builds?status=failed";
  if (!build || (build.status !== "queued" && build.status !== "building")) redirect(back);
  await closeStoppedBuild(store, admin, build.id, new Date());
  revalidatePath("/admin/builds");
  revalidatePath(`/admin/clients/${build.clientId}`);
  redirect(back);
}
