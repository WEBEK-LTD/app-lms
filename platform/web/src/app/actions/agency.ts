"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { localePath } from "@/i18n/paths";
import { addAgencyClient, agencyBusinessFor, agencyRunBy } from "@/lib/agencies/service";
import { createPasswordReset } from "@/lib/auth/reset";
import { chooseBusiness, getCurrentUser } from "@/lib/auth/session";
import { getStore } from "@/lib/data";
import { DuplicateEmailError } from "@/lib/data/store";
import { emailLangOf, sendTemplate } from "@/lib/email/send";
import { appUrl, superAdminEmails } from "@/lib/env";
import { fieldErrors, formValues, type FormState } from "@/lib/forms";
import { hitRateLimit, RATE_LIMITS } from "@/lib/rate-limit";
import { recordTeamActivity } from "@/lib/team/activity";
import { addClientSchema } from "@/lib/validation";

/**
 * 92 An agency's panel: opening a client's dashboard as the agency, going
 * back to the agency's own account, and adding a client under it. Each one
 * checks the signed-in person runs the agency (its owner or a manager).
 */

/** Opens a client's dashboard as the agency; recorded in the client's team activity. */
export async function openAgencyClientAction(formData: FormData): Promise<void> {
  const user = await getCurrentUser();
  if (!user) redirect("/sign-in");
  const store = await getStore();
  const clientId = String(formData.get("clientId") ?? "");
  const business = await agencyBusinessFor(store, user, clientId);
  if (!business) redirect("/dashboard/agency?error=not-yours");
  await chooseBusiness(business.client.id);
  await recordTeamActivity(store, { clientId: business.client.id, appId: null, actor: user, action: "agency.open", target: { type: "agency", id: business.agency.id }, summary: `Opened as ${business.agency.name}` }, new Date());
  redirect("/dashboard");
}

/** Back to the agency's own account and its panel. */
export async function backToAgencyAction(): Promise<void> {
  const user = await getCurrentUser();
  if (!user) redirect("/sign-in");
  const run = await agencyRunBy(await getStore(), user);
  if (run) await chooseBusiness(run.business.client.id);
  redirect(run ? "/dashboard/agency" : "/dashboard");
}

/** Adds a client under the agency and sends them the email to set their password. */
export async function addAgencyClientAction(_: FormState, formData: FormData): Promise<FormState> {
  const user = await getCurrentUser();
  if (!user) redirect("/sign-in");
  const values = formValues(formData);
  const store = await getStore();
  const run = await agencyRunBy(store, user);
  if (!run) redirect("/dashboard");
  if (run.agency.status !== "active") return { message: "Your agency is paused, so you can't add clients now.", values };
  const parsed = addClientSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { errors: fieldErrors(parsed.error), values };
  if (superAdminEmails().includes(parsed.data.email)) return { errors: { email: "There's already an account with this email. Ask Yallapp to move it under your agency." }, values };
  const now = new Date();
  if (!(await hitRateLimit(store, RATE_LIMITS.agencyClientAdd, run.agency.id, now)).allowed) {
    return { message: "Too many tries. Try again later.", values };
  }
  let added: Awaited<ReturnType<typeof addAgencyClient>>;
  try {
    added = await addAgencyClient(store, run.agency, parsed.data, now);
  } catch (error) {
    if (error instanceof DuplicateEmailError) return { errors: { email: "There's already an account with this email. Ask Yallapp to move it under your agency." }, values };
    throw error;
  }
  await recordTeamActivity(store, { clientId: run.business.client.id, appId: null, actor: user, action: "agency.client_add", target: { type: "client", id: added.client.id }, summary: `Added ${parsed.data.name} (${parsed.data.email})` }, now);
  const reset = await createPasswordReset(store, parsed.data.email, now, { adminEmails: [] });
  if (reset) {
    const lang = emailLangOf(reset.user);
    const link = `${appUrl()}${localePath(lang, `/reset-password?token=${encodeURIComponent(reset.token)}`)}`;
    await sendTemplate("password_set", reset.user.email, { name: reset.user.name, link }, { lang }).catch((error: unknown) => console.error("[mail] set-password email failed", error));
  }
  revalidatePath("/dashboard/agency", "layout");
  redirect(`/dashboard/agency/clients?${new URLSearchParams({ added: parsed.data.name }).toString()}`);
}
