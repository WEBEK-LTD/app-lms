import { clientFor, mayUseDashboard, type ClientContext } from "@/lib/auth/session";
import type { TeamPermission } from "@/lib/team/permissions";
import type { App } from "@/lib/data/types";
import { editorAccess, isRedirectThrow, refusedSave, type EditorRefused } from "./editor-access";

/**
 * 258 The session of an action the Studio editor calls: the app, or why not
 * as an answer (never a redirect, which would throw the editor's unsaved
 * changes away). The session checks' own redirects (a page the person may
 * not use, a moved app) are answered as "not allowed".
 */
export async function editorSession(permission: TeamPermission | readonly TeamPermission[] = "settings"): Promise<{ ok: true; context: ClientContext & { app: App } } | EditorRefused> {
  let context: ClientContext | null;
  try {
    context = await clientFor(permission);
  } catch (error) {
    if (isRedirectThrow(error)) return refusedSave("denied");
    throw error;
  }
  const access = editorAccess(context, mayUseDashboard);
  if (!access.ok) return refusedSave(access.refusal);
  return { ok: true, context: access.context as ClientContext & { app: App } };
}
