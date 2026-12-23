"use client";

import { useActionState, useState, useTransition } from "react";
import { assignCustomAppAction, removeCustomAppAssignmentAction, saveCustomAppAction } from "@/app/actions/admin-custom-apps";
import { resetCustomAppLookAction } from "@/app/actions/studio-custom-app";
import { DefaultSelect } from "@/components/default-select";
import { Field, FieldError, FormMessage, SubmitButton } from "@/components/form";
import { btn } from "@/components/ui";
import { initialFormState, type FormState } from "@/lib/forms";

/** The page's words, in the admin's language (English), from src/i18n/dashboard/custom-apps.ts. */
export type CustomAppsText = Record<
  | "name"
  | "siteName"
  | "siteUrl"
  | "slug"
  | "slugHint"
  | "status"
  | "statusHint"
  | "statusActive"
  | "statusDraft"
  | "statusRetired"
  | "notes"
  | "screenshots"
  | "screenshotsHint"
  | "save"
  | "assignTo"
  | "assignAll"
  | "assign"
  | "remove",
  string
>;

export interface CustomAppValues {
  name: string;
  siteName: string;
  siteUrl: string;
  slug: string;
  status: string;
  notes: string;
  screenshots: string;
}

/** Adds a custom app (no `id`) or edits one; retiring or drafting one that's assigned asks first. */
export function CustomAppForm({
  id,
  values,
  slugs,
  text,
  assigned,
  retireConfirm,
}: {
  id?: string;
  values: CustomAppValues;
  slugs: readonly string[];
  text: CustomAppsText;
  /** How many accounts or apps use it: saving it as draft or retired then asks first. */
  assigned: number;
  /** The question, with {status} for the status chosen. */
  retireConfirm: string;
}) {
  const [state, action] = useActionState(saveCustomAppAction, initialFormState);
  const v = (name: keyof CustomAppValues) => state.values?.[name] ?? values[name];
  const e = state.errors ?? {};
  const statusLabel: Record<string, string> = { active: text.statusActive, draft: text.statusDraft, retired: text.statusRetired };
  return (
    <form
      action={action}
      noValidate
      className="flex flex-col gap-4"
      onSubmit={(event) => {
        const status = String(new FormData(event.currentTarget).get("status") ?? "active");
        if (assigned > 0 && status !== "active" && !window.confirm(retireConfirm.replace("{status}", statusLabel[status] ?? status))) event.preventDefault();
      }}
    >
      {id ? <input type="hidden" name="id" value={id} /> : null}
      <FormMessage message={state.message} ok={state.ok} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={text.name} name="name" maxLength={120} defaultValue={v("name")} error={e.name} />
        <div className="flex min-w-0 flex-col gap-1.5">
          <label htmlFor={`slug-${id ?? "new"}`} className="text-sm font-semibold">
            {text.slug}
          </label>
          <DefaultSelect id={`slug-${id ?? "new"}`} name="slug" defaultValue={v("slug")} className="input" aria-describedby={`slug-${id ?? "new"}-hint`}>
            {slugs.map((slug) => (
              <option key={slug} value={slug}>
                {slug}
              </option>
            ))}
          </DefaultSelect>
          <span id={`slug-${id ?? "new"}-hint`} className="text-xs text-muted">
            {text.slugHint}
          </span>
          <FieldError id={`slug-${id ?? "new"}-error`} error={e.slug} />
        </div>
        <Field label={text.siteName} name="siteName" maxLength={160} defaultValue={v("siteName")} error={e.siteName} id={`siteName-${id ?? "new"}`} />
        <Field label={text.siteUrl} name="siteUrl" type="url" maxLength={500} defaultValue={v("siteUrl")} placeholder="https://" error={e.siteUrl} id={`siteUrl-${id ?? "new"}`} />
        <div className="flex min-w-0 flex-col gap-1.5">
          <label htmlFor={`status-${id ?? "new"}`} className="text-sm font-semibold">
            {text.status}
          </label>
          <DefaultSelect id={`status-${id ?? "new"}`} name="status" defaultValue={v("status")} className="input" aria-describedby={`status-${id ?? "new"}-hint`}>
            {(["active", "draft", "retired"] as const).map((status) => (
              <option key={status} value={status}>
                {statusLabel[status]}
              </option>
            ))}
          </DefaultSelect>
          <span id={`status-${id ?? "new"}-hint`} className="text-xs text-muted">
            {text.statusHint}
          </span>
        </div>
      </div>
      <div className="flex flex-col gap-1.5">
        <label htmlFor={`notes-${id ?? "new"}`} className="text-sm font-semibold">
          {text.notes}
        </label>
        <textarea id={`notes-${id ?? "new"}`} name="notes" rows={3} maxLength={5000} defaultValue={v("notes")} className="input min-h-[84px] py-2" />
      </div>
      <div className="flex flex-col gap-1.5">
        <label htmlFor={`screenshots-${id ?? "new"}`} className="text-sm font-semibold">
          {text.screenshots}
        </label>
        <textarea
          id={`screenshots-${id ?? "new"}`}
          name="screenshots"
          rows={3}
          defaultValue={v("screenshots")}
          className="input min-h-[84px] py-2 font-mono text-[13px]"
          aria-describedby={`screenshots-${id ?? "new"}-hint`}
          aria-invalid={e.screenshots ? true : undefined}
          dir="ltr"
        />
        <span id={`screenshots-${id ?? "new"}-hint`} className="text-xs text-muted">
          {text.screenshotsHint}
        </span>
        <FieldError id={`screenshots-${id ?? "new"}-error`} error={e.screenshots} />
      </div>
      <div>
        <SubmitButton className="h-11">{text.save}</SubmitButton>
      </div>
    </form>
  );
}

/** Assigns the custom app to one app of the client found, or to all its apps. */
export function AssignForm({ customAppId, clientId, apps, text }: { customAppId: string; clientId: string; apps: { id: string; name: string; taken: boolean }[]; text: CustomAppsText }) {
  const [state, action] = useActionState(assignCustomAppAction, initialFormState);
  const fieldId = `assign-${customAppId}-${clientId}`;
  return (
    <form action={action} noValidate className="flex flex-col gap-2">
      <FormMessage message={state.message} ok={state.ok} />
      <input type="hidden" name="customAppId" value={customAppId} />
      <input type="hidden" name="clientId" value={clientId} />
      <div className="flex flex-wrap items-end gap-2">
        <div className="flex min-w-[220px] flex-1 flex-col gap-1.5">
          <label htmlFor={fieldId} className="text-sm font-semibold">
            {text.assignTo}
          </label>
          <select id={fieldId} name="appId" defaultValue="" className="input">
            <option value="">{text.assignAll}</option>
            {apps.map((app) => (
              <option key={app.id} value={app.id} disabled={app.taken}>
                {app.name}
              </option>
            ))}
          </select>
        </div>
        <SubmitButton className="h-11">{text.assign}</SubmitButton>
      </div>
    </form>
  );
}

/** Removes an assignment, after the admin confirms its apps go back to the Yallapp app. */
export function RemoveAssignmentButton({ assignmentId, label, confirm }: { assignmentId: string; label: string; confirm: string }) {
  const [pending, start] = useTransition();
  const [result, setResult] = useState<FormState | null>(null);
  return (
    <span className="inline-flex items-center gap-2">
      <button
        type="button"
        disabled={pending}
        className={`${btn.danger} h-9 px-3 text-[13px]`}
        onClick={() => {
          if (!window.confirm(confirm)) return;
          const data = new FormData();
          data.set("assignmentId", assignmentId);
          start(async () => setResult(await removeCustomAppAssignmentAction(data)));
        }}
      >
        {label}
      </button>
      {result && !result.ok ? (
        <span role="alert" className="text-[13px] font-semibold text-danger">
          {result.message}
        </span>
      ) : null}
    </span>
  );
}

/** 257 An app's Studio changes back to the custom app's defaults, after asking. */
export function ResetLookButton({ appId, label, confirm }: { appId: string; label: string; confirm: string }) {
  const [pending, start] = useTransition();
  return (
    <button
      type="button"
      disabled={pending}
      className={`${btn.danger} h-9 px-3 text-[13px]`}
      onClick={() => {
        if (!window.confirm(confirm)) return;
        const data = new FormData();
        data.set("appId", appId);
        start(async () => {
          await resetCustomAppLookAction(data);
        });
      }}
    >
      {label}
    </button>
  );
}
