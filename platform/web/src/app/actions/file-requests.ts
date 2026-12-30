"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { recordAudit } from "@/lib/admin/audit";
import { requireAdmin, requireClient } from "@/lib/auth/session";
import { answerFileRequest, askForFile, FILE_REQUEST_MESSAGES, requestedFileName } from "@/lib/builds/file-requests";
import { fileRequestDeps } from "@/lib/builds/file-requests-env";
import { appLabel } from "@/lib/app/label";
import { dashboardLang } from "@/lib/dashboard-lang";
import { getStore } from "@/lib/data";
import type { BuildVariant } from "@/lib/data/types";
import type { FormState } from "@/lib/forms";

const VARIANTS: readonly BuildVariant[] = ["app", "courier", "vendor", "staff"];

/** 316 Builds & downloads › Request a file: the Android upload key or an iPhone app's file ("<variant>:<kind>"). */
export async function askForFileAction(_: FormState, formData: FormData): Promise<FormState> {
  const context = await requireClient("settings");
  if (!context.app) redirect("/dashboard/app-type");
  const file = String(formData.get("file") ?? "");
  const note = String(formData.get("note") ?? "");
  const values = { file, note };
  const [variant = "", kind = ""] = file.split(":");
  const known = VARIANTS.find((v) => v === variant);
  if (!known) return { errors: { file: FILE_REQUEST_MESSAGES.choose }, values };
  const store = await getStore();
  const result = await askForFile(
    fileRequestDeps(store, new Date()),
    { client: context.client, app: context.app, person: context.member ?? context.user, lang: await dashboardLang() },
    { kind, variant: known, note },
  );
  if (!result.ok) return { errors: { [result.field ?? "file"]: result.message }, values };
  revalidatePath("/dashboard/builds");
  redirect("/dashboard/builds?asked=1#files");
}

/** 316 Admin › File requests: approve (the file opens for some days) or reject, with a line for the client. */
export async function answerFileRequestAction(_: FormState, formData: FormData): Promise<FormState> {
  const admin = await requireAdmin("builds.manage");
  const id = String(formData.get("id") ?? "");
  const answer = String(formData.get("answer") ?? "");
  const approve = formData.get("status") === "approved";
  if (!approve && formData.get("status") !== "rejected") return { message: "Choose Approve or Reject.", values: { answer } };
  const store = await getStore();
  const result = await answerFileRequest(fileRequestDeps(store, new Date()), { id, approve, by: admin.email, answer });
  if (!result.ok) return { message: result.message, values: { answer } };
  const { request } = result;
  await recordAudit({
    actor: admin,
    action: approve ? "file_request.approved" : "file_request.rejected",
    target: { type: "app", id: request.appId },
    clientId: request.clientId,
    summary: `${approve ? "Approved" : "Rejected"} the request of ${request.askedBy} for ${requestedFileName(request)} (${appLabel(await store.getAppById(request.appId))})`,
  });
  revalidatePath("/admin/file-requests");
  revalidatePath("/admin", "layout");
  redirect(`/admin/file-requests?answered=${request.status}`);
}
