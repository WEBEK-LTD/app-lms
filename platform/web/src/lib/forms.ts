import type { z } from "zod";

/** State returned by server actions to forms (useActionState). */
export interface FormState {
  ok?: boolean;
  message?: string;
  errors?: Record<string, string>;
  /** Submitted values, echoed back so fields keep what the user typed. Never contains secrets. */
  values?: Record<string, string>;
}

export const initialFormState: FormState = {};

/** The first error message for each top-level field. */
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const errors: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    errors[key] ??= issue.message;
  }
  return errors;
}

/**
 * 317 A person's mobile number and email after a save: a form that asks for one of them only (the way
 * people sign in to that app) leaves the other as it was.
 */
export function contactOf<T extends { phone: string | null; email: string | null }>(formData: FormData, typed: T, saved: { phone: string | null; email: string | null } | null): { phone: string | null; email: string | null } {
  return {
    phone: formData.has("phone") || !saved ? typed.phone : saved.phone,
    email: formData.has("email") || !saved ? typed.email : saved.email,
  };
}

/** String values from FormData, skipping files and the listed secret fields. */
export function formValues(formData: FormData, omit: string[] = []): Record<string, string> {
  const values: Record<string, string> = {};
  formData.forEach((value, key) => {
    if (typeof value === "string" && !omit.includes(key) && !key.startsWith("$ACTION")) values[key] = value;
  });
  return values;
}
