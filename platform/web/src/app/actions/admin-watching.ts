"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { alertDone } from "@/lib/admin/quick-steps";
import { requireAdmin } from "@/lib/auth/session";
import { getStore } from "@/lib/data";

/** 78.3 Admin › Watching's "Done": closes an open alert (it opens again if the problem comes back). */
export async function resolveAlertAction(formData: FormData): Promise<void> {
  const admin = await requireAdmin("builds.manage");
  await alertDone(await getStore(), admin, String(formData.get("alertId") ?? ""), new Date());
  revalidatePath("/admin", "layout");
  redirect("/admin/watching");
}
