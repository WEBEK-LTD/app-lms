"use client";

import { useActionState, useState } from "react";
import { changeContractAction, createContractAction, saveContractPartyAction, saveContractTemplateAction } from "@/app/actions/admin-contracts";
import { DefaultSelect } from "@/components/default-select";
import { Field, FieldError, FormMessage, SubmitButton } from "@/components/form";
import { initialFormState } from "@/lib/forms";
import type { ContractClient } from "@/lib/contracts/clients";
import { keepChoice } from "@/lib/keep-choice";
import { ClientPicker } from "./client-picker";

const area = "min-h-[96px] w-full rounded-[10px] border border-line-strong bg-white px-3 py-2 text-sm leading-relaxed";
const select = "h-10 w-full rounded-[10px] border border-line-strong bg-white px-2 text-sm";

/** 252 Yallapp's own side of its contracts, saved in the database; 292 the company's details (lib/company.ts) until then. */
export function ContractPartyForm({ saved }: { saved: { name: string; registration: string; address: string; email: string } }) {
  const [state, action] = useActionState(saveContractPartyAction, initialFormState);
  const v = state.values ?? saved;
  return (
    <form key={JSON.stringify(state.values ?? {})} action={action} noValidate className="flex flex-col gap-3.5" aria-label="Yallapp's contract details">
      <FormMessage message={state.message} ok={state.ok} />
      <div className="grid gap-3.5 sm:grid-cols-2">
        <Field label="Legal name" name="name" defaultValue={v.name} error={state.errors?.name} small />
        <Field label="Registration (trade register, tax number)" name="registration" defaultValue={v.registration} error={state.errors?.registration} small />
        <Field label="Address" name="address" defaultValue={v.address} error={state.errors?.address} small />
        <Field label="Email for signed copies" name="email" type="email" defaultValue={v.email} error={state.errors?.email} hint="Empty: the contact email in Settings." small />
      </div>
      <SubmitButton className="h-10 w-fit px-5">Save Yallapp&apos;s details</SubmitButton>
    </form>
  );
}

export interface TemplateChoice {
  id: string;
  label: string;
  draft: boolean;
}

export interface ContractFormValues {
  template: string;
  email: string;
  client_company: string;
  service: string;
  service_details: string;
  price: string;
  period: string;
  our_duties: string;
  client_duties: string;
}

const LONG = new Set(["service_details", "our_duties", "client_duties"]);
const LABELS: Record<string, string> = {
  client_company: "Client company",
  service: "Service",
  service_details: "Service details",
  price: "Price",
  period: "Period",
  our_duties: "More of our duties (one per line)",
  client_duties: "More of the client's duties (one per line)",
};
const HINTS: Record<string, string> = {
  price: "As it should read, for example: USD 1,200 a year.",
  period: "For example: 12 months from 1 January 2027.",
  our_duties: "Added after the template's list of what Yallapp does.",
  client_duties: "Added after the template's list of what the client does.",
};

function ContractFields({ values, errors }: { values: Partial<ContractFormValues>; errors?: Record<string, string> }) {
  return (
    <div className="grid gap-3.5 sm:grid-cols-2">
      {(["client_company", "service", "price", "period", "service_details", "our_duties", "client_duties"] as const).map((name) =>
        LONG.has(name) ? (
          <div key={name} className="flex flex-col gap-1.5 sm:col-span-2">
            <label htmlFor={`f-${name}`} className="text-sm font-semibold">
              {LABELS[name]}
            </label>
            <textarea id={`f-${name}`} name={name} defaultValue={values[name] ?? ""} className={area} aria-invalid={errors?.[name] ? true : undefined} />
            {HINTS[name] ? <span className="text-xs text-muted">{HINTS[name]}</span> : null}
            <FieldError id={`f-${name}-error`} error={errors?.[name]} />
          </div>
        ) : (
          <Field key={name} label={LABELS[name]} name={name} defaultValue={values[name] ?? ""} error={errors?.[name]} hint={HINTS[name]} small />
        ),
      )}
    </div>
  );
}

function TemplateSelect({ templates, value, error }: { templates: TemplateChoice[]; value: string; error?: string }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor="f-template" className="text-sm font-semibold">
        Template
      </label>
      <DefaultSelect id="f-template" name="template" defaultValue={value} className={select} aria-invalid={error ? true : undefined}>
        {templates.map((t) => (
          <option key={t.id} value={t.id}>
            {t.label}
            {t.draft ? " · Draft, have a lawyer review before sending" : ""}
          </option>
        ))}
      </DefaultSelect>
      <FieldError id="f-template-error" error={error} />
    </div>
  );
}

/**
 * 252 A new contract: for a client chosen from the list, or a company and
 * an email not on Yallapp yet. 317.13 A client with a plan has the automatic
 * one: only a note is added to it.
 */
export function NewContractForm({ templates, client }: { templates: TemplateChoice[]; client: ContractClient | null }) {
  const [state, action] = useActionState(createContractAction, initialFormState);
  const v = state.values ?? {};
  const [who, setWho] = useState(v.who ?? "account");
  // Kept here, outside the form that starts again with each answer.
  const [chosen, setChosen] = useState(client);
  const theirs = who === "account" && chosen?.subscriber === true;
  return (
    <form key={JSON.stringify(v)} action={action} noValidate className="flex flex-col gap-4" aria-label="New contract">
      <FormMessage message={state.message} ok={state.ok} />
      <fieldset className="m-0 flex flex-col gap-2 border-0 p-0">
        <legend className="mb-1 text-sm font-semibold">Who it is for</legend>
        <label className="flex items-center gap-2 text-sm">
          <input type="radio" name="who" value="account" checked={who === "account"} ref={keepChoice} onChange={() => setWho("account")} className="h-4 w-4" />
          A client on Yallapp
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input type="radio" name="who" value="company" checked={who === "company"} ref={keepChoice} onChange={() => setWho("company")} className="h-4 w-4" />
          A company not on Yallapp yet
        </label>
      </fieldset>
      {who === "account" ? <ClientPicker chosen={chosen} onChoose={setChosen} error={state.errors?.account} /> : null}
      {theirs ? (
        <>
          <p className="m-0 rounded-xl bg-ivory px-4 py-3 text-[13px]">
            This client has a plan: their contract is made from what they have with us, and goes to their email and to Yallapp Business. Here you can only add a note to it, and send it now.
          </p>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="f-note" className="text-sm font-semibold">
              Note on their contract (optional)
            </label>
            <textarea id="f-note" name="note" maxLength={1000} defaultValue={v.note ?? ""} className={area} />
          </div>
          <SubmitButton className="h-10 w-fit px-5">Send their contract</SubmitButton>
        </>
      ) : (
        <>
          <Field
            label={who === "account" ? "Email the contract goes to (optional)" : "Email the contract goes to"}
            name="email"
            type="email"
            defaultValue={v.email ?? ""}
            error={state.errors?.email}
            hint={who === "account" ? "Empty: the client's own email. The signer confirms it with a code." : "The signer confirms it with a code."}
            small
          />
          <TemplateSelect templates={templates} value={v.template ?? templates[0]?.id ?? ""} error={state.errors?.template} />
          <ContractFields values={v} errors={state.errors} />
          <SubmitButton className="h-10 w-fit px-5">Create the draft</SubmitButton>
        </>
      )}
    </form>
  );
}

/** 252 Changes a contract: its draft, or once sent, a new version that is emailed at once. */
export function ChangeContractForm({ id, templates, values, draft, nextVersion }: { id: string; templates: TemplateChoice[]; values: ContractFormValues; draft: boolean; nextVersion: number }) {
  const [state, action] = useActionState(changeContractAction, initialFormState);
  const v = { ...values, ...(state.values ?? {}) };
  return (
    <form key={JSON.stringify(state.values ?? {})} action={action} noValidate className="flex flex-col gap-4" aria-label="Change the contract">
      <input type="hidden" name="id" value={id} />
      <FormMessage message={state.message} ok={state.ok} />
      <Field label="Email the contract goes to" name="email" type="email" defaultValue={v.email} error={state.errors?.email} small />
      <TemplateSelect templates={templates} value={v.template} error={state.errors?.template} />
      <ContractFields values={v} errors={state.errors} />
      <SubmitButton className="h-10 w-fit px-5">{draft ? "Save the draft" : `Save as version ${nextVersion} and send it to sign`}</SubmitButton>
    </form>
  );
}

/** 252 A template's next version (the words saved never change). */
export function TemplateForm({ from, name, title, body, lang }: { from: string; name: string; title: string; body: string; lang: string }) {
  const [state, action] = useActionState(saveContractTemplateAction, initialFormState);
  const v = state.values ?? { name, title, body };
  return (
    <form key={JSON.stringify(state.values ?? {})} action={action} noValidate className="flex flex-col gap-3.5" aria-label={`Template ${name}`}>
      <input type="hidden" name="from" value={from} />
      <FormMessage message={state.message} ok={state.ok} />
      <div className="grid gap-3.5 sm:grid-cols-2">
        <Field id={`f-name-${from}`} label="Name" name="name" defaultValue={v.name} error={state.errors?.name} small />
        <Field id={`f-title-${from}`} label="Title" name="title" defaultValue={v.title} error={state.errors?.title} small />
      </div>
      <div className="flex flex-col gap-1.5">
        <label htmlFor={`f-body-${from}`} className="text-sm font-semibold">
          Words
        </label>
        <textarea id={`f-body-${from}`} name="body" lang={lang} dir="auto" defaultValue={v.body} className={`${area} min-h-[420px] font-mono text-[13px]`} aria-invalid={state.errors?.body ? true : undefined} />
        <span className="text-xs text-muted">
          &quot;## &quot; starts a heading, &quot;- &quot; a point. Placeholders: {"{{client_company}}, {{service}}, {{service_details}}, {{price}}, {{period}}, {{our_duties}}, {{client_duties}}, {{client_email}}, {{yallapp_name}}, {{contract_number}}"}.
        </span>
        <FieldError id={`f-body-${from}-error`} error={state.errors?.body} />
      </div>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="reviewed" value="yes" defaultChecked={state.values?.reviewed === "yes"} className="h-4 w-4" />A lawyer reviewed these words
      </label>
      <SubmitButton className="h-10 w-fit px-5">Save as a new version</SubmitButton>
    </form>
  );
}
