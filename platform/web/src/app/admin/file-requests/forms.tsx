"use client";

import { useActionState } from "react";
import { answerFileRequestAction } from "@/app/actions/file-requests";
import { FormMessage, SubmitButton } from "@/components/form";
import { initialFormState } from "@/lib/forms";

/** 316 The team's answer to a request for a file: a line for the client, then Approve or Reject. */
export function AnswerForm({ id, file, days }: { id: string; file: string; days: number }) {
  const [state, action] = useActionState(answerFileRequestAction, initialFormState);
  return (
    <form action={action} noValidate className="flex max-w-[640px] flex-col gap-3 border-t border-line-soft pt-4">
      <input type="hidden" name="id" value={id} />
      <FormMessage message={state.message} />
      <div className="flex flex-col gap-1.5">
        <label htmlFor={`answer-${id}`} className="text-sm font-semibold">
          What to tell the client (optional; they read it with the answer)
        </label>
        <textarea id={`answer-${id}`} name="answer" rows={2} maxLength={500} defaultValue={state.values?.answer ?? ""} className="input min-h-[64px] py-2.5" />
      </div>
      <div className="flex flex-wrap items-center gap-2.5">
        <SubmitButton name="status" value="approved" className="h-10 px-4 text-sm" pendingFor={{ name: "status", value: "approved" }}>
          Approve<span className="sr-only"> ({file})</span>
        </SubmitButton>
        <SubmitButton name="status" value="rejected" variant="secondary" className="h-10 px-4 text-sm" pendingFor={{ name: "status", value: "rejected" }}>
          Reject<span className="sr-only"> ({file})</span>
        </SubmitButton>
        <span className="text-[13px] text-muted">Approved, they can download it for {days} days.</span>
      </div>
    </form>
  );
}
