import "server-only";
import { after } from "next/server";
import type { AdminUser } from "../auth/session";
import { getStore } from "../data";
import { appUrl, encryptionKey, signingSecret } from "../env";
import { OwnerError, type OwnerDeps, type OwnerResult } from "../owner/http";
import type { StaffContext, StaffHandler } from "./api/http";
import { getStaffStore } from "./store/server";

/**
 * 301 Admin › Mailboxes does what the phone does, through the same handlers
 * (lib/staff/api/mail.ts): one set of rules, one place that checks who may
 * do what. The caller has the signed-in team member (`requireAdmin`).
 */
export async function askStaff(admin: AdminUser, handler: StaffHandler, input: { body?: unknown; params?: Record<string, string> } = {}): Promise<OwnerResult> {
  const [store, staff] = await Promise.all([getStore(), getStaffStore()]);
  const now = new Date();
  const deps: OwnerDeps = {
    store,
    staff,
    now,
    ip: "admin",
    signingSecret: signingSecret(),
    encryptionKey: encryptionKey(),
    baseUrl: appUrl(),
    paymentUrls: {},
    media: null,
    mail: async () => undefined,
    later: (run) => after(run),
  };
  const ctx: StaffContext = {
    deps,
    staff,
    mail: { staff, key: deps.encryptionKey, now: () => new Date() },
    req: { method: "POST", path: [], query: new URLSearchParams(), body: input.body ?? {}, token: null, acceptLanguage: null },
    user: admin,
    role: admin.adminRole,
    // The website has no phone: nothing here reads it.
    device: null as never,
    lang: "en",
    k: (english) => english,
  };
  try {
    return await handler(ctx, input.params ?? {});
  } catch (error) {
    if (error instanceof OwnerError) return { status: error.status, body: { code: error.code, message: error.english, errors: error.extra.errors } };
    throw error;
  }
}
