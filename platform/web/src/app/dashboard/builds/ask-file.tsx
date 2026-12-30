"use client";

import { useActionState } from "react";
import { askForFileAction } from "@/app/actions/file-requests";
import { FieldError, FormMessage, SubmitButton } from "@/components/form";
import { useDashT } from "@/components/dashboard-i18n";
import { initialFormState } from "@/lib/forms";

/** 316 Asks our team for the Android upload key or an iPhone app's file; `files` are the ones made and not asked for yet. */
export function AskFileForm({ files }: { files: { value: string; label: string; text: string }[] }) {
  const t = useDashT();
  const [state, action] = useActionState(askForFileAction, initialFormState);
  const chosen = state.values?.file ?? (files.length === 1 ? files[0]!.value : undefined);
  const fileError = state.errors?.file;
  const noteError = state.errors?.note;
  return (
    <form action={action} noValidate className="flex max-w-[620px] flex-col gap-4">
      <fieldset className="m-0 flex flex-col gap-2 border-0 p-0" aria-describedby={fileError ? "ask-file-error" : undefined}>
        <legend className="mb-2 p-0 text-sm font-semibold">{t("builds.askWhich")}</legend>
        {files.map((file) => (
          <label key={file.value} className="flex cursor-pointer items-start gap-3 rounded-xl border border-(--sp-line) bg-(--sp-surface) px-3.5 py-3">
            <input type="radio" name="file" value={file.value} defaultChecked={chosen === file.value} className="mt-1" />
            <span className="flex min-w-0 flex-col gap-0.5">
              <span className="text-[14.5px] font-semibold text-(--sp-ink)">{file.label}</span>
              <span className="text-[13px] text-(--sp-muted)">{file.text}</span>
            </span>
          </label>
        ))}
        <FieldError id="ask-file-error" error={fileError} />
      </fieldset>
      <div className="flex flex-col gap-1.5">
        <label htmlFor="ask-note" className="text-sm font-semibold">
          {t("builds.askNote")}
        </label>
        <textarea id="ask-note" name="note" rows={2} maxLength={500} defaultValue={state.values?.note ?? ""} className="input min-h-[64px] py-2.5" aria-invalid={noteError ? true : undefined} aria-describedby={noteError ? "ask-note-error" : undefined} />
        <FieldError id="ask-note-error" error={noteError} />
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <SubmitButton variant="secondary" className="h-11" pendingText={t("builds.askSending")}>
          {t("builds.askSend")}
        </SubmitButton>
      </div>
      <FormMessage message={state.message} ok={state.ok} />
    </form>
  );
}
