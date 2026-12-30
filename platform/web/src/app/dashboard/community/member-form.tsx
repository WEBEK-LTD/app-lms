"use client";

import { useActionState } from "react";
import { useDashT } from "@/components/dashboard-i18n";
import { FieldError, FormMessage, SubmitButton } from "@/components/form";
import { kit } from "@/components/studio-page/classes";
import { initialFormState } from "@/lib/forms";
import { memberStatusAction } from "./actions";

/** 235 Suspends a member, or restores a suspended one, with a reason (kept in the community's log); what is wrong is said beside it (315). */
export function MemberStatusForm({ id, name, suspended }: { id: string; name: string; suspended: boolean }) {
  const t = useDashT();
  const [state, action] = useActionState(memberStatusAction, initialFormState);
  const error = state.errors?.reason;
  const errorId = `member-${id}-reason-error`;
  return (
    <form action={action} noValidate className="flex flex-col gap-1.5">
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="status" value={suspended ? "active" : "suspended"} />
      <div className="flex flex-wrap items-center gap-2">
        <input
          name="reason"
          required
          maxLength={1000}
          defaultValue={state.values?.reason ?? ""}
          placeholder={t("appCommunity.reason")}
          aria-label={`${t("appCommunity.reason")}: ${name}`}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          className={kit.field}
        />
        <SubmitButton variant="secondary" className="h-[38px] px-3.5 text-[13.5px]">
          {suspended ? t("appCommunity.restore") : t("appCommunity.suspend")}
        </SubmitButton>
      </div>
      <FieldError id={errorId} error={error} />
      <FormMessage message={state.message} ok={state.ok} />
    </form>
  );
}
