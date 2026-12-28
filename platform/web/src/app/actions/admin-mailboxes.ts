"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin, type AdminUser } from "@/lib/auth/session";
import { changeOne, checkNow, createOne, removeOne, setPeople, testOne } from "@/lib/staff/api/mail";
import type { MailboxTest } from "@/lib/staff/mail/boxes";
import { askStaff } from "@/lib/staff/web";
import type { OwnerResult } from "@/lib/owner/http";

/**
 * 301 Admin › Mailboxes: connect the team's mailboxes and who uses each, and
 * a team member's own. The handlers check the role and that it's theirs
 * (lib/staff/api/mail.ts), so every action asks only for someone on the team.
 */

export interface MailboxFormState {
  ok?: boolean;
  message?: string;
  errors?: Record<string, string>;
  test?: MailboxTest;
}

const FIELDS = ["name", "address", "colour", "signature", "imap_host", "imap_port", "smtp_host", "smtp_port", "username", "password"] as const;

function read(formData: FormData): Record<string, unknown> {
  const body: Record<string, unknown> = {};
  for (const name of FIELDS) {
    const value = formData.get(name);
    if (typeof value === "string") body[name] = name.endsWith("_port") ? Number(value) : value;
  }
  // An empty password keeps the saved one.
  if (!body.password) delete body.password;
  return body;
}

function said(result: OwnerResult): MailboxFormState {
  const body = (result.body ?? {}) as { message?: string; errors?: Record<string, string>; test?: MailboxTest };
  return { ok: false, message: body.errors ? undefined : (body.message ?? "That didn't work. Try again."), errors: body.errors, test: body.test };
}

const refresh = () => revalidatePath("/admin/mailboxes");

export async function saveMailboxAction(_: MailboxFormState, formData: FormData): Promise<MailboxFormState> {
  const admin = await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const body = read(formData);
  if (formData.get("intent") === "test") {
    const result = await askStaff(admin, testOne, { body: { ...body, ...(id ? { id } : {}) } });
    if (result.status !== 200) return said(result);
    const test = result.body as MailboxTest;
    return { ok: test.imap.ok && test.smtp.ok, test };
  }
  if (id) {
    const result = await askStaff(admin, changeOne, { body, params: { mailbox_id: id } });
    refresh();
    return result.status === 200 ? { ok: true, message: "Saved." } : said(result);
  }
  const personal = formData.get("personal") === "1";
  const result = await askStaff(admin, createOne, { body: { ...body, personal, ...(personal ? {} : { people: formData.getAll("people") }) } });
  refresh();
  return result.status === 201 ? { ok: true, message: "Connected. Its email of the last 30 days is on its way." } : said(result);
}

async function quick(formData: FormData, run: (admin: AdminUser, id: string) => Promise<OwnerResult>): Promise<void> {
  const admin = await requireAdmin();
  const result = await run(admin, String(formData.get("id") ?? ""));
  refresh();
  const failed = result.status >= 400 ? ((result.body as { message?: string } | undefined)?.message ?? "That didn't work.") : null;
  redirect(failed ? `/admin/mailboxes?error=${encodeURIComponent(failed.slice(0, 200))}` : "/admin/mailboxes");
}

export const saveMailboxPeopleAction = async (formData: FormData): Promise<void> => quick(formData, (admin, id) => askStaff(admin, setPeople, { body: { people: formData.getAll("people") }, params: { mailbox_id: id } }));

export const turnMailboxAction = async (formData: FormData): Promise<void> => quick(formData, (admin, id) => askStaff(admin, changeOne, { body: { enabled: formData.get("enabled") === "1" }, params: { mailbox_id: id } }));

export const removeMailboxAction = async (formData: FormData): Promise<void> => quick(formData, (admin, id) => askStaff(admin, removeOne, { params: { mailbox_id: id } }));

export const checkMailboxAction = async (formData: FormData): Promise<void> => quick(formData, (admin, id) => askStaff(admin, checkNow, { body: { mailbox_id: id } }));
