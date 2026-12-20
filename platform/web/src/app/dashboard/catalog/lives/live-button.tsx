"use client";

import { useActionState } from "react";
import { FormMessage, SubmitButton } from "@/components/form";
import { Icon } from "@/components/icon";
import type { IconName } from "@/components/icon-names";
import type { btn } from "@/components/ui";
import { initialFormState, type FormState } from "@/lib/forms";

/**
 * 289.17 One of a live's buttons in Store › Live (Go live, Cancel the live,
 * Delete): it says why when the server refuses (too early to go live,
 * customers waiting for a reminder of a live being deleted).
 */
export function LiveButton({
  action,
  id,
  label,
  icon,
  variant = "secondary",
  className = "h-9 px-3.5 text-sm",
}: {
  action: (state: FormState, formData: FormData) => Promise<FormState>;
  id: number;
  label: string;
  icon?: IconName;
  variant?: keyof typeof btn;
  className?: string;
}) {
  const [state, run] = useActionState(action, initialFormState);
  return (
    <form action={run} className="flex flex-col items-start gap-2">
      <input type="hidden" name="id" value={id} />
      <SubmitButton variant={variant} className={className}>
        {icon ? <Icon name={icon} size={16} /> : null}
        {label}
      </SubmitButton>
      {!state.ok && state.message ? <FormMessage message={state.message} ok={false} /> : null}
    </form>
  );
}
