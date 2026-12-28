import type { Lang } from "@/i18n/config";
import type { AdminPermission, AdminRole } from "../../admin/permissions";
import { can } from "../../admin/permissions";
import type { User } from "../../data/types";
import { OwnerError, type OwnerDeps, type OwnerRequest, type OwnerResult } from "../../owner/http";
import type { MailDeps, Person } from "../mail/boxes";
import type { StaffStore } from "../store";
import type { StaffDevice } from "../types";

/** 301 The team's part of the Owner API (`/api/owner/v1/staff/…`): what a handler gets. */
export interface StaffContext {
  deps: OwnerDeps;
  staff: StaffStore;
  mail: MailDeps;
  req: OwnerRequest;
  user: User;
  role: AdminRole;
  device: StaffDevice;
  lang: Lang;
  /** An English text of the API in the person's language. */
  k: (english: string) => string;
}

export type StaffHandler = (ctx: StaffContext, params: Record<string, string>) => Promise<OwnerResult>;

export interface StaffRoute {
  method: string;
  pattern: string[];
  handler: StaffHandler;
  permission: AdminPermission;
}

export function staffRoute(method: string, pattern: string, handler: StaffHandler, permission: AdminPermission = "view"): StaffRoute {
  return { method, pattern: pattern.split("/"), handler, permission };
}

export const personOf = (ctx: StaffContext): Person => ({ id: ctx.user.id, role: ctx.role });
export const allows = (ctx: StaffContext, permission: AdminPermission) => can(ctx.role, permission);
export const roleRefuses = () => new OwnerError(403, "not_allowed", "Your role on the team doesn't allow this.");
export const ok = (body: unknown): OwnerResult => ({ status: 200, body });
export const done: OwnerResult = { status: 204 };
/** Runs after the answer went out (the site's `after`); in tests, at once. */
export const later = async (ctx: StaffContext, run: () => Promise<void>) => (ctx.deps.later ? ctx.deps.later(run) : run());
