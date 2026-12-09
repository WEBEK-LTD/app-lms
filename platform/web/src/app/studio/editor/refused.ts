import { isEditorRefused, type EditorRefused } from "@/lib/pages/editor-access";

/** 258 Told to the editor (editor.tsx listens) when an action answers that the person can't use it now. */
export const REFUSED_EVENT = "studio:refused";

/**
 * 258 An action's answer is a refusal (signed out, not active, no app, not
 * allowed): the editor is told, shows why (Sign in again when signed out)
 * and keeps every unsaved change.
 */
export function refusedAnswer(answer: unknown): answer is EditorRefused {
  if (!isEditorRefused(answer)) return false;
  if (typeof window !== "undefined") window.dispatchEvent(new CustomEvent<EditorRefused>(REFUSED_EVENT, { detail: answer }));
  return true;
}
