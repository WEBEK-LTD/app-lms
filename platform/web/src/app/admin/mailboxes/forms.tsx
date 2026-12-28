"use client";

import { startTransition, useActionState, useState } from "react";
import { saveMailboxAction, type MailboxFormState } from "@/app/actions/admin-mailboxes";
import { Field, FormMessage } from "@/components/form";
import { Icon } from "@/components/icon";
import { btn } from "@/components/ui";
import { MAILBOX_COLOURS, MAILBOX_PRESETS } from "@/lib/staff/mail/presets";

export interface MailboxValues {
  id: string;
  name: string;
  address: string;
  colour: string;
  signature: string;
  imap_host: string;
  imap_port: string;
  smtp_host: string;
  smtp_port: string;
  username: string;
}

const EMPTY: MailboxValues = { id: "", name: "", address: "", colour: MAILBOX_COLOURS[0], signature: "", imap_host: "", imap_port: "993", smtp_host: "", smtp_port: "465", username: "" };

const presetOf = (v: MailboxValues) => MAILBOX_PRESETS.find((p) => p.imapHost && p.imapHost === v.imap_host)?.id ?? "cpanel";

function Said({ name, result }: { name: string; result: { ok: boolean; text: string | null } }) {
  return (
    <li className={`flex items-start gap-2 text-sm ${result.ok ? "text-success" : "text-danger"}`}>
      <Icon name={result.ok ? "check_circle" : "error"} size={18} className="mt-px flex-none" />
      <span>
        <strong>{name}</strong>: {result.ok ? "signed in" : result.text}
      </span>
    </li>
  );
}

/**
 * A mailbox's form. What was typed stays after a test or a refused save
 * (React empties forms after an action), the password too, in this page only.
 */
export function MailboxForm({ values = EMPTY, personal = false, people }: { values?: MailboxValues; personal?: boolean; people?: React.ReactNode }) {
  const [v, setV] = useState(values);
  const [preset, setPreset] = useState<string>(presetOf(values));
  const [password, setPassword] = useState("");
  const [shown, setShown] = useState(false);
  const [intent, setIntent] = useState("save");
  const [state, action, pending] = useActionState<MailboxFormState, FormData>(async (before, data) => {
    const next = await saveMailboxAction(before, data);
    if (next.ok && next.message) {
      setPassword("");
      if (!values.id) setV(EMPTY);
    }
    return next;
  }, {});
  const chosen = MAILBOX_PRESETS.find((p) => p.id === preset)!;
  const e = state.errors ?? {};
  const uid = values.id || (personal ? "own" : "new");
  const set = (key: keyof MailboxValues) => (event: { target: { value: string } }) => setV((now) => ({ ...now, [key]: event.target.value }));
  const field = (key: keyof MailboxValues) => ({ name: key, id: `f-${uid}-${key}`, value: v[key], onChange: set(key), error: e[key], small: true, autoComplete: "off" });
  const send = (form: HTMLFormElement, what: "save" | "test") => {
    const data = new FormData(form);
    data.set("intent", what);
    setIntent(what);
    startTransition(() => action(data));
  };
  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        send(event.currentTarget, "save");
      }}
      className="flex flex-col gap-5"
    >
      <input type="hidden" name="id" value={values.id} />
      {personal ? <input type="hidden" name="personal" value="1" /> : null}
      <input type="hidden" name="colour" value={v.colour} />
      <FormMessage message={state.message} ok={state.ok} />
      <div className="flex flex-col gap-2">
        <span className="text-sm font-semibold">Where it&apos;s hosted</span>
        <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Where it's hosted">
          {MAILBOX_PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              role="radio"
              aria-checked={preset === p.id}
              onClick={() => {
                setPreset(p.id);
                setV((now) => ({ ...now, imap_host: p.imapHost || (chosen.imapHost ? "" : now.imap_host), imap_port: String(p.imapPort), smtp_host: p.smtpHost || (chosen.smtpHost ? "" : now.smtp_host), smtp_port: String(p.smtpPort) }));
              }}
              className={`h-9 cursor-pointer rounded-full border px-4 text-sm font-semibold transition-colors ${preset === p.id ? "border-midnight bg-midnight text-ivory" : "border-line bg-white text-midnight hover:border-midnight"}`}
            >
              {p.name}
            </button>
          ))}
        </div>
        <p className="m-0 text-[13px] text-muted">{chosen.hint}</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Email address" type="email" inputMode="email" placeholder="info@example.com" {...field("address")} />
        <Field label="Name people see" maxLength={80} hint="On the emails it sends, and in the app." {...field("name")} />
        <div className="flex min-w-0 flex-col gap-1.5">
          <label htmlFor={`f-${uid}-password`} className="text-sm font-semibold">
            Password
          </label>
          <div className="relative">
            <input
              id={`f-${uid}-password`}
              name="password"
              type={shown ? "text" : "password"}
              autoComplete="new-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="input input-sm pe-11"
              aria-invalid={e.password ? true : undefined}
              aria-describedby={`f-${uid}-password-hint${e.password ? ` f-${uid}-password-error` : ""}`}
            />
            <button type="button" onClick={() => setShown((s) => !s)} aria-label={shown ? "Hide password" : "Show password"} aria-pressed={shown} className="absolute inset-y-0 end-0 flex w-11 cursor-pointer items-center justify-center text-muted hover:text-midnight">
              <Icon name={shown ? "visibility_off" : "visibility"} size={20} />
            </button>
          </div>
          <span id={`f-${uid}-password-hint`} className="text-xs text-muted">
            {values.id ? "Leave it empty to keep the saved one. It can't be read back." : "Kept encrypted. It can't be read back, by anyone."}
          </span>
          {e.password ? (
            <span id={`f-${uid}-password-error`} className="text-[13px] font-semibold text-danger">
              {e.password}
            </span>
          ) : null}
        </div>
        <Field label="Username" placeholder={v.address || "The whole address"} hint="Empty: the address." {...field("username")} />
      </div>
      <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_120px]">
        <Field label="Incoming server (IMAP)" placeholder="mail.example.com" {...field("imap_host")} />
        <Field label="Port" inputMode="numeric" {...field("imap_port")} />
        <Field label="Outgoing server (SMTP)" placeholder={v.imap_host || "mail.example.com"} hint="Empty: the same as incoming." {...field("smtp_host")} />
        <Field label="Port" inputMode="numeric" {...field("smtp_port")} />
      </div>
      <div className="flex flex-col gap-1.5">
        <label htmlFor={`f-${uid}-signature`} className="text-sm font-semibold">
          Signature
        </label>
        <textarea id={`f-${uid}-signature`} name="signature" rows={3} maxLength={2000} dir="auto" value={v.signature} onChange={set("signature")} className="input min-h-[76px] py-2" />
      </div>
      <div className="flex flex-col gap-2">
        <span className="text-sm font-semibold">Colour in the app</span>
        <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Colour in the app">
          {MAILBOX_COLOURS.map((c, i) => (
            <button key={c} type="button" role="radio" aria-checked={v.colour === c} aria-label={`Colour ${i + 1}`} onClick={() => setV((now) => ({ ...now, colour: c }))} className={`flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border-2 ${v.colour === c ? "border-midnight" : "border-transparent"}`}>
              <span className="h-6 w-6 rounded-full" style={{ backgroundColor: c }} />
            </button>
          ))}
        </div>
      </div>
      {people}
      <div aria-live="polite">
        {state.test ? (
          <ul className="m-0 flex list-none flex-col gap-1.5 rounded-xl bg-sand/60 p-4">
            <Said name="Reading" result={state.test.imap} />
            <Said name="Sending" result={state.test.smtp} />
          </ul>
        ) : null}
      </div>
      <div className="flex flex-wrap gap-3">
        <button type="submit" disabled={pending} className={`${btn.primary} h-11`}>
          {pending && intent === "save" ? "Signing in and saving…" : values.id ? "Save" : "Connect"}
        </button>
        <button type="button" disabled={pending} onClick={(event) => send(event.currentTarget.form!, "test")} className={`${btn.secondary} h-11`}>
          {pending && intent === "test" ? "Testing…" : "Test connection"}
        </button>
      </div>
    </form>
  );
}

/** A quiet red button that asks before it goes. */
export function ConfirmButton({ ask, children }: { ask: string; children: React.ReactNode }) {
  return (
    <button
      type="submit"
      onClick={(event) => {
        if (!window.confirm(ask)) event.preventDefault();
      }}
      className={`${btn.pill} h-9 text-danger`}
    >
      {children}
    </button>
  );
}
