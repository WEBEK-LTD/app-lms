/**
 * 258 Who may write with the page and look editor's saves, said as an
 * answer instead of a redirect: an autosave that finds the owner signed out
 * keeps their changes in the editor, which asks them to sign in again.
 */

/** Why a save wasn't let in: signed out, an account not active yet, no app, or a page the person may not use. */
export type EditorRefusal = "signed_out" | "pending" | "no_app" | "denied";

/** What the editor reads for each refusal (the dashboard's own words, known to its translations). */
export const EDITOR_REFUSAL_TEXT: Record<EditorRefusal, string> = {
  signed_out: "You're signed out. Sign in again to keep saving; your changes stay here until then.",
  pending: "Your account isn't active yet, so your changes can't be saved.",
  no_app: "Choose your app first, then come back to save.",
  denied: "You can't change this app's pages. Ask the account owner.",
};

/** The context a save works with, or why it can't. */
export function editorAccess<T extends { app?: unknown }>(context: T | null, mayUse: (context: T) => boolean): { ok: true; context: T } | { ok: false; refusal: EditorRefusal } {
  if (!context) return { ok: false, refusal: "signed_out" };
  if (!mayUse(context)) return { ok: false, refusal: "pending" };
  if (!context.app) return { ok: false, refusal: "no_app" };
  return { ok: true, context };
}

/** An editor action's answer when the person can't use it now (every action the Studio editor calls). */
export interface EditorRefused {
  ok: false;
  refusal: EditorRefusal;
  errors: string[];
  signedOut?: true;
}

/** The refusal as an editor action's answer. */
export function refusedSave(refusal: EditorRefusal): EditorRefused {
  return { ok: false, refusal, errors: [EDITOR_REFUSAL_TEXT[refusal]], ...(refusal === "signed_out" ? { signedOut: true as const } : {}) };
}

/** An action's answer is a refusal (signed out, not active, no app, not allowed). */
export function isEditorRefused(answer: unknown): answer is EditorRefused {
  const a = answer as Partial<EditorRefused> | null | undefined;
  return !!a && a.ok === false && typeof a.refusal === "string" && a.refusal in EDITOR_REFUSAL_TEXT;
}

/** A redirect Next.js throws (from the session checks): read as "may not", not let through to the editor as a page change. */
export function isRedirectThrow(error: unknown): boolean {
  const digest = (error as { digest?: unknown } | null)?.digest;
  return typeof digest === "string" && digest.startsWith("NEXT_REDIRECT");
}
