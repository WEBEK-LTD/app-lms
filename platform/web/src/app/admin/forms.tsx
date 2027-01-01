"use client";

import { useActionState, useState, type FormEvent } from "react";
import { activateClientAction, addClientAction, finishReleaseUploadAction, saveClientDetailsAction, startReleaseUploadAction, uploadReleasePartAction } from "@/app/actions/admin";
import { DefaultSelect } from "@/components/default-select";
import { Field, FieldError, FormMessage, SubmitButton } from "@/components/form";
import { initialFormState, type FormState } from "@/lib/forms";
import { RELEASE_MAX_BYTES } from "@/lib/releases/limits";
import { Icon } from "@/components/icon";
import { btn } from "@/components/ui";
import { plansOfFamily, type Plan, type PlanFamily } from "@/lib/plans";
import { YALLA_TEMPLATES } from "@/lib/yalla/templates";

/** Activates or extends one app's plan (each app of an account has its own). */
export function ActivateForm({
  clientId,
  appId = null,
  plan,
  activeUntil,
  pending,
  planNames,
  from,
  family = "regular",
  shown,
  contract,
}: {
  clientId: string;
  /** The app whose plan this is; null for a client without an app yet. */
  appId?: string | null;
  plan: Plan;
  activeUntil: string;
  pending: boolean;
  planNames: Record<Plan, string>;
  /** "client": the form is on the client's own page, which it goes back to. */
  from?: "client" | "app";
  /** 103R A Studio project's plans, or a regular app's. */
  family?: PlanFamily;
  /** The plans offered in the list; all the family's when left out. */
  shown?: readonly Plan[];
  /** 317.13 Whether "Send them the contract to sign" starts ticked; null: not asked here (lib/contracts/auto.ts `contractTick`). */
  contract: boolean | null;
}) {
  const [state, action] = useActionState(activateClientAction, initialFormState);
  // Unique per app: the client's page has one form per app.
  const id = (name: string) => `f-${name}${appId ? `-${appId}` : ""}`;
  return (
    <form action={action} noValidate className="flex flex-col gap-3.5">
      <input type="hidden" name="clientId" value={clientId} />
      {appId ? <input type="hidden" name="appId" value={appId} /> : null}
      {from ? <input type="hidden" name="from" value={from} /> : null}
      <FormMessage message={state.message} />
      <div className="flex flex-col gap-1.5">
        <label htmlFor={id("plan")} className="text-sm font-semibold">
          Plan
        </label>
        <DefaultSelect id={id("plan")} name="plan" className="input input-sm" defaultValue={state.values?.plan ?? plan}>
          {(shown ?? plansOfFamily(family)).map((p) => (
            <option key={p} value={p}>
              {planNames[p]}
            </option>
          ))}
        </DefaultSelect>
        <FieldError id={`${id("plan")}-error`} error={state.errors?.plan} />
      </div>
      <Field
        id={id("activeUntil")}
        label="Active until"
        name="activeUntil"
        type="date"
        required
        defaultValue={state.values?.activeUntil ?? activeUntil}
        error={state.errors?.activeUntil}
        small
      />
      <Field
        id={id("paymentNote")}
        label="Payment note"
        name="paymentNote"
        placeholder="e.g. paid via bank transfer"
        defaultValue={state.values?.paymentNote}
        error={state.errors?.paymentNote}
        small
      />
      {contract === null ? null : (
        <div className="flex flex-col gap-1">
          <input type="hidden" name="contractAsked" value="yes" />
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="contract" value="yes" defaultChecked={state.values ? state.values.contract === "yes" : contract} className="h-4 w-4" />
            Send them the contract to sign
          </label>
          <span className="text-xs leading-normal text-muted">Untick it for a free or a test account: no contract goes to it.</span>
        </div>
      )}
      <SubmitButton className="h-11" pendingText={pending ? "Activating…" : "Saving…"}>
        {pending ? "Activate & send license" : "Save & notify client"}
      </SubmitButton>
      <span className="text-xs leading-normal text-muted">
        {pending
          ? "The client gets their license key and access to the setup wizard."
          : "Keeps the same license key. The client gets an email with the new date."}
      </span>
    </form>
  );
}

export function AddClientForm() {
  const [state, action] = useActionState(addClientAction, initialFormState);
  const v = state.values ?? {};
  return (
    <form action={action} noValidate className="flex flex-col gap-3.5">
      <FormMessage message={state.message} />
      <Field label="Full name" name="name" required defaultValue={v.name} error={state.errors?.name} small />
      <Field label="Email" name="email" type="email" required defaultValue={v.email} error={state.errors?.email} small />
      <Field label="WhatsApp number" name="whatsapp" type="tel" required defaultValue={v.whatsapp} error={state.errors?.whatsapp} small />
      <Field label="Website (optional)" name="siteUrl" type="url" defaultValue={v.siteUrl} error={state.errors?.siteUrl} small />
      <SubmitButton className="h-11" pendingText="Adding…">
        Add client
      </SubmitButton>
      <span className="text-xs leading-normal text-muted">The client gets an email to set their password. Activate them after that.</span>
    </form>
  );
}

export function ClientDetailsForm({
  clientId,
  name,
  whatsapp,
  siteUrl,
  country,
  countries,
}: {
  clientId: string;
  name: string;
  whatsapp: string;
  siteUrl: string;
  /** 73 The account's country (52.9), and the list to choose from in English. */
  country: string | null;
  countries: { code: string; name: string }[];
}) {
  const [state, action] = useActionState(saveClientDetailsAction, initialFormState);
  const v = state.values ?? {};
  return (
    <form action={action} noValidate className="flex flex-col gap-3.5">
      <input type="hidden" name="clientId" value={clientId} />
      <FormMessage message={state.message} ok={state.ok} />
      <Field label="Full name" name="name" required defaultValue={v.name ?? name} error={state.errors?.name} small />
      <Field label="WhatsApp number" name="whatsapp" type="tel" required defaultValue={v.whatsapp ?? whatsapp} error={state.errors?.whatsapp} small />
      <Field label="Website (optional)" name="siteUrl" type="url" defaultValue={v.siteUrl ?? siteUrl} error={state.errors?.siteUrl} small />
      <div className="flex flex-col gap-1.5">
        <label htmlFor={`f-country-${clientId}`} className="text-sm font-semibold">
          Country
        </label>
        <DefaultSelect
          id={`f-country-${clientId}`}
          name="country"
          defaultValue={v.country ?? country ?? ""}
          aria-describedby={`f-country-${clientId}-hint`}
          className="input input-sm"
        >
          <option value="">Not set: the visitor&apos;s country</option>
          {countries.map((c) => (
            <option key={c.code} value={c.code}>
              {c.name}
            </option>
          ))}
        </DefaultSelect>
        <span id={`f-country-${clientId}-hint`} className="text-[13px] text-muted">
          The currency of Yallapp&apos;s prices, our support number they see and their receipts&apos; time zone.
        </span>
      </div>
      <SubmitButton variant="secondary" className="h-10" pendingText="Saving…">
        Save details
      </SubmitButton>
    </form>
  );
}

type Upload = { id: string; parts: number; partBytes: number; file: File; next: number; fields: FormData };

/** A part sent again up to three times (a dropped connection), then the team member can retry from it. */
async function sendPart(upload: Upload, index: number): Promise<string | null> {
  const start = index * upload.partBytes;
  let error = "This part couldn't be sent.";
  for (let attempt = 0; attempt < 3; attempt++) {
    if (attempt) await new Promise((done) => setTimeout(done, 1000 * attempt));
    const body = new FormData();
    body.set("id", upload.id);
    body.set("index", String(index));
    body.set("part", upload.file.slice(start, start + upload.partBytes), "part");
    try {
      const sent = await uploadReleasePartAction(body);
      if (sent.ok) return null;
      error = sent.error;
    } catch {
      error = "The connection dropped while sending the file.";
    }
  }
  return error;
}

async function sha256Hex(file: File): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", await file.arrayBuffer());
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
}

/**
 * 239 The release form sends the zip in parts: hashed here, an upload opened,
 * each part sent (and sent again when the connection drops), then finished,
 * where the server checks the whole file. Zips up to 30 MB.
 */
export function ReleaseForm() {
  const [state, setState] = useState<FormState>(initialFormState);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState<{ done: number; parts: number; label: string } | null>(null);
  const [stalled, setStalled] = useState<Upload | null>(null);
  const [round, setRound] = useState(0);
  const v = state.values ?? {};

  async function run(upload: Upload) {
    setStalled(null);
    for (let index = upload.next; index < upload.parts; index++) {
      setProgress({ done: index, parts: upload.parts, label: `Uploading part ${index + 1} of ${upload.parts}…` });
      const error = await sendPart(upload, index);
      if (error) {
        setStalled({ ...upload, next: index });
        setState({ errors: { file: `${error} Part ${index + 1} of ${upload.parts} wasn't sent.` }, values: state.values });
        setProgress(null);
        return;
      }
    }
    setProgress({ done: upload.parts, parts: upload.parts, label: "Checking the file…" });
    const fields = new FormData();
    upload.fields.forEach((value, key) => fields.set(key, value));
    fields.set("id", upload.id);
    const finished = await finishReleaseUploadAction(fields).catch(() => ({ message: "The connection dropped. Try again." }) as FormState);
    setProgress(null);
    setState(finished);
    if (finished.ok) setRound((n) => n + 1);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = new FormData(event.currentTarget);
    const file = form.get("file");
    form.delete("file");
    const values = Object.fromEntries([...form.entries()].map(([k, value]) => [k, String(value)]));
    if (!(file instanceof File) || file.size === 0) return setState({ errors: { file: "Choose the .zip file." }, values });
    if (file.size > RELEASE_MAX_BYTES) return setState({ errors: { file: "The file is larger than 30 MB." }, values });
    setBusy(true);
    setState({ values });
    try {
      setProgress({ done: 0, parts: 1, label: "Reading the file…" });
      const opening = new FormData();
      form.forEach((value, key) => opening.set(key, value));
      opening.set("size", String(file.size));
      opening.set("sha256", await sha256Hex(file));
      const started = await startReleaseUploadAction(opening);
      if (!started.ok) {
        setProgress(null);
        setState({ ...started, values });
        return;
      }
      await run({ id: started.id, parts: started.parts, partBytes: started.partBytes, file, next: 0, fields: form });
    } catch {
      setProgress(null);
      setState({ message: "The connection dropped. Try again.", values });
    } finally {
      setBusy(false);
    }
  }

  async function retry() {
    if (!stalled || busy) return;
    setBusy(true);
    try {
      await run(stalled);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-3.5" key={round} aria-busy={busy}>
      <FormMessage message={state.message} ok={state.ok} />
      {/* 237 Which plugin the release is of. */}
      <div className="flex flex-col gap-1.5">
        <label htmlFor="f-product" className="text-sm font-semibold">
          Plugin
        </label>
        <DefaultSelect
          id="f-product"
          name="product"
          defaultValue={v.product ?? "yallapp"}
          className="block w-full min-w-0 rounded-[10px] border border-line-strong bg-white p-2 text-sm"
          data-release-product=""
        >
          <option value="yallapp">Yallapp plugin</option>
          <option value="yalla_lms">Yalla LMS</option>
          <option value="yalla_theme">Yalla theme</option>
          <option value="yalla_exams">Yalla Exams</option>
          <option value="yalla_seasons">Yalla Seasons</option>
          <option value="yalla_editor">Yalla Editor</option>
          <option value="yalla_store">Yalla Store</option>
          {YALLA_TEMPLATES.map((t) => (
            <option key={t.product} value={t.product}>
              {t.name}
            </option>
          ))}
        </DefaultSelect>
      </div>
      <div className="flex flex-col gap-1.5">
        <label htmlFor="f-file" className="text-sm font-semibold">
          Plugin .zip
        </label>
        <input
          id="f-file"
          name="file"
          type="file"
          accept=".zip,application/zip"
          required
          aria-invalid={state.errors?.file ? true : undefined}
          aria-describedby={state.errors?.file ? "f-file-hint f-file-error" : "f-file-hint"}
          className="block w-full min-w-0 rounded-[10px] border border-line-strong bg-white p-2 text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-ivory file:px-3 file:py-2 file:font-semibold file:text-midnight"
        />
        <span id="f-file-hint" className="text-xs text-muted">
          Up to 30 MB, built with bin/build-zip.sh: one folder named like the product (yallapp/, yalla-lms/, yalla/, yalla-exams/, yalla-seasons/, yalla-editor/ or yalla-store/).
        </span>
        <FieldError id="f-file-error" error={state.errors?.file} />
      </div>
      <div className="flex flex-wrap gap-3">
        <Field className="flex-[1_1_110px]" label="Version" name="version" placeholder="0.2.0" required defaultValue={v.version} error={state.errors?.version} small />
        <Field className="flex-[1_1_110px]" label="Requires WordPress" name="requiresWp" required defaultValue={v.requiresWp ?? "6.0"} error={state.errors?.requiresWp} small />
        <Field className="flex-[1_1_110px]" label="Requires PHP" name="requiresPhp" required defaultValue={v.requiresPhp ?? "7.4"} error={state.errors?.requiresPhp} small />
        <Field className="flex-[1_1_110px]" label="Tested up to" name="testedWp" required defaultValue={v.testedWp} placeholder="6.8" error={state.errors?.testedWp} small />
      </div>
      <div className="flex flex-col gap-1.5">
        <label htmlFor="f-changelog" className="text-sm font-semibold">
          Changelog
        </label>
        <textarea
          id="f-changelog"
          name="changelog"
          rows={5}
          defaultValue={v.changelog}
          className="input"
          aria-describedby="f-changelog-hint"
          aria-invalid={state.errors?.changelog ? true : undefined}
        />
        <span id="f-changelog-hint" className="text-xs text-muted">
          Plain text. Lines starting with “- ” become a list in the WordPress update screen.
        </span>
        <FieldError id="f-changelog-error" error={state.errors?.changelog} />
      </div>
      <label className="flex items-center gap-2.5 text-sm font-semibold">
        <input type="checkbox" name="published" defaultChecked={v.published === "on"} className="h-[18px] w-[18px] accent-midnight" />
        Publish now (sites get the update on their next check)
      </label>
      {progress ? (
        <div className="flex flex-col gap-1.5" data-release-progress="">
          <span className="text-sm font-semibold" role="status">
            {progress.label}
          </span>
          <progress max={progress.parts} value={progress.done} aria-label="Upload progress" className="h-2 w-full overflow-hidden rounded-full accent-midnight" />
        </div>
      ) : null}
      <div className="flex flex-wrap gap-2.5">
        <button type="submit" disabled={busy} className={`${btn.primary} h-11`}>
          {busy ? (
            <>
              <Icon name="progress_activity" size={20} className="animate-spin" />
              Uploading…
            </>
          ) : (
            "Upload release"
          )}
        </button>
        {stalled && !busy ? (
          <button type="button" onClick={retry} className={`${btn.secondary} h-11`}>
            Retry from part {stalled.next + 1}
          </button>
        ) : null}
      </div>
    </form>
  );
}
