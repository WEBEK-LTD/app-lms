"use client";

import { useActionState, useState } from "react";
import { connectPlayForAppAction, markPlaySentAction, savePublishingTeamNotesAction, updatePublishingTrackAction } from "@/app/actions/admin-publishing";
import { Field, FieldError, FormMessage, SubmitButton } from "@/components/form";
import { ConfirmSubmit } from "@/components/studio-market/confirm";
import { btn } from "@/components/ui";
import type { PublishingStore } from "@/lib/data/types";
import { initialFormState } from "@/lib/forms";
import { keepChoice } from "@/lib/keep-choice";

/** What each store's link looks like (42: the extra stores had the App Store's). */
const LINK_PLACEHOLDER: Record<PublishingStore, string> = {
  android: "https://play.google.com/store/apps/details?id=…",
  ios: "https://apps.apple.com/app/…",
  galaxy: "https://galaxystore.samsung.com/detail/…",
  huawei: "https://appgallery.huawei.com/app/…",
  xiaomi: "https://global.app.mi.com/details?id=…",
};

/** One store's status, the note to the client and the store link: the rejection reason once rejected, the link once live. */
export function TrackForm({
  appId,
  store,
  storeTitle,
  current,
  statuses,
  reasons,
  disabled,
}: {
  appId: string;
  store: PublishingStore;
  storeTitle: string;
  current: { status: string; note: string; storeUrl: string; rejection: string };
  statuses: { id: string; label: string }[];
  /** 88.3 The common reasons a store turns an app down, with their guidelines. */
  reasons: { id: string; label: string }[];
  disabled: boolean;
}) {
  const [state, action] = useActionState(updatePublishingTrackAction, initialFormState);
  const v = { ...current, ...state.values };
  const e = state.errors ?? {};
  const id = `${appId}-${store}`;
  const [status, setStatus] = useState(v.status);
  const showLink = status === "live" || Boolean(v.storeUrl);
  return (
    <form action={action} noValidate className="flex flex-col gap-3" key={JSON.stringify(state.values ?? {})}>
      <input type="hidden" name="appId" value={appId} />
      <input type="hidden" name="store" value={store} />
      <fieldset disabled={disabled} className="m-0 grid gap-3 border-0 p-0 sm:grid-cols-2">
        <div className="flex min-w-0 flex-col gap-1.5">
          <label htmlFor={`status-${id}`} className="text-sm font-semibold">
            {storeTitle} status
          </label>
          <select id={`status-${id}`} name="status" value={status} ref={keepChoice} onChange={(event) => setStatus(event.target.value)} className="input input-sm" aria-invalid={e.status ? true : undefined}>
            {statuses.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </select>
          <FieldError id={`status-${id}-error`} error={e.status} />
        </div>
        {showLink ? (
          <Field
            id={`url-${id}`}
            label={`${storeTitle} link`}
            name="storeUrl"
            type="url"
            small
            defaultValue={v.storeUrl}
            placeholder={LINK_PLACEHOLDER[store]}
            error={e.storeUrl}
          />
        ) : null}
        {status === "rejected" ? (
          <div className="flex min-w-0 flex-col gap-1.5 sm:col-span-2">
            <label htmlFor={`rejection-${id}`} className="text-sm font-semibold">
              {storeTitle} rejection reason
            </label>
            <select key={v.rejection} id={`rejection-${id}`} name="rejection" defaultValue={v.rejection} className="input input-sm" aria-describedby={`rejection-${id}-hint`} aria-invalid={e.rejection ? true : undefined}>
              <option value="">Choose the reason</option>
              {reasons.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.label}
                </option>
              ))}
            </select>
            <span id={`rejection-${id}-hint`} className="text-xs text-muted">
              The client sees what it means, what to do and where, in their language. Without a reason, say why in the note.
            </span>
            <FieldError id={`rejection-${id}-error`} error={e.rejection} />
          </div>
        ) : null}
        <div className="flex min-w-0 flex-col gap-1.5 sm:col-span-2">
          <label htmlFor={`note-${id}`} className="text-sm font-semibold">
            {storeTitle} note to the client
          </label>
          <textarea
            id={`note-${id}`}
            name="note"
            rows={2}
            maxLength={2000}
            defaultValue={v.note}
            className="input min-h-[72px]"
            aria-invalid={e.note ? true : undefined}
            aria-describedby={e.note ? `note-${id}-error` : undefined}
          />
          <FieldError id={`note-${id}-error`} error={e.note} />
        </div>
      </fieldset>
      <FormMessage message={state.message} ok={state.ok} />
      {disabled ? null : (
        <div>
          <SubmitButton variant="secondary" className="h-9 px-3 text-sm" pendingText="Saving…">
            Save {storeTitle}
          </SubmitButton>
        </div>
      )}
    </form>
  );
}

/** The team's own notes, never shown to the client. */
export function TeamNotesForm({ appId, current, disabled }: { appId: string; current: string; disabled: boolean }) {
  const [state, action] = useActionState(savePublishingTeamNotesAction, initialFormState);
  const value = state.values?.teamNotes ?? current;
  return (
    <form action={action} className="flex flex-col gap-2" key={value}>
      <input type="hidden" name="appId" value={appId} />
      <label htmlFor={`notes-${appId}`} className="text-sm font-semibold">
        Team notes (only the team sees these)
      </label>
      <textarea id={`notes-${appId}`} name="teamNotes" rows={3} maxLength={5000} defaultValue={value} disabled={disabled} className="input" />
      <FieldError id={`notes-${appId}-error`} error={state.errors?.teamNotes} />
      <FormMessage message={state.message} ok={state.ok} />
      {disabled ? null : (
        <div>
          <SubmitButton variant="secondary" className="h-9 px-3 text-sm" pendingText="Saving…">
            Save notes
          </SubmitButton>
        </div>
      )}
    </form>
  );
}

/**
 * 283.9 The app's own Google Play key, which the team makes once, with the
 * first release: every later version then goes to Google Play by itself. The
 * steps are numbered as Google's answers name them (PLAY_CHECK_TEXT).
 */
export function PlayKeyForm({
  appId,
  account,
  wait,
  packageName,
  due,
  disabled,
}: {
  appId: string;
  /** Whose key is saved; null: none. */
  account: string | null;
  /** What the saved key still waits for, as Google last answered. */
  wait: string | null;
  packageName: string | null;
  due: boolean;
  disabled: boolean;
}) {
  const [state, action] = useActionState(connectPlayForAppAction, initialFormState);
  const saved = account !== null;
  const on = saved && !wait;
  const status = on ? "on" : saved ? "waiting" : due ? "due" : "off";
  const error = state.errors?.googlePlayFile;
  const id = `play-key-${appId}`;
  return (
    <form action={action} className="flex flex-col gap-2.5 rounded-lg bg-ivory p-3 text-sm" data-play-key={status}>
      <input type="hidden" name="appId" value={appId} />
      <strong>Automatic updates · {{ on: "connected", waiting: "one step left", due: "to connect now", off: "not connected" }[status]}</strong>
      {wait && state.message !== wait ? <p className="m-0 font-semibold text-warn">{wait}</p> : null}
      {saved ? (
        <p className="m-0 text-muted">
          {on ? "Every new version goes to Google Play by itself with this app's key" : "This app's key"}: <bdi className="font-semibold break-all text-midnight">{account}</bdi>
        </p>
      ) : (
        <p className="m-0 text-muted">
          Once per app, with its first release: then every new version goes to Google Play by itself. Google&apos;s rules don&apos;t let one Yallapp account upload every client&apos;s app, so each app has a key of its own.
        </p>
      )}
      {on ? null : (
        <details open={due || saved}>
          <summary className="cursor-pointer font-semibold">The steps</summary>
          <ol className="mt-2 mb-0 flex list-decimal flex-col gap-1.5 ps-5">
            <li>Google Cloud console: a new project for this client only. In APIs &amp; Services › Library, enable Google Play Android Developer API.</li>
            <li>IAM &amp; Admin › Service accounts › Create service account. It needs no roles.</li>
            <li>Open it, then Keys › Add key › Create new key › JSON: a .json file downloads.</li>
            <li>
              The client&apos;s Play Console: Users and permissions › Invite new users, with the service account&apos;s email. App permissions: {packageName ? <bdi className="font-semibold break-all">{packageName}</bdi> : "this app"} only, with Release to
              production, exclude devices, and use Play App Signing; Release apps to testing tracks; Manage store presence.
            </li>
            <li>Upload the .json file here, then delete it from your computer.</li>
          </ol>
        </details>
      )}
      <FormMessage message={state.message} ok={state.ok} />
      {disabled ? null : (
        <>
          <div className="flex min-w-0 flex-col gap-1.5">
            <label htmlFor={id} className="font-semibold">
              {saved ? "Replace the key file (.json)" : "Key file (.json)"}
            </label>
            <input
              id={id}
              name="googlePlayFile"
              type="file"
              accept="application/json,.json"
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? `${id}-error` : undefined}
              className="block w-full min-w-0 rounded-[10px] border border-line-strong bg-white p-1.5 text-sm file:me-3 file:rounded-lg file:border-0 file:bg-sand file:px-3 file:py-1.5 file:font-semibold file:text-midnight"
            />
            <FieldError id={`${id}-error`} error={error} />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <SubmitButton variant="secondary" className="h-9 px-3 text-sm" name="intent" value="save" pendingText="Asking Google…" pendingFor={{ name: "intent", value: "save" }}>
              {saved ? "Replace the key" : "Connect Google Play"}
            </SubmitButton>
            {saved ? (
              <>
                <SubmitButton variant="secondary" className="h-9 px-3 text-sm" name="intent" value="check" pendingText="Asking Google…" pendingFor={{ name: "intent", value: "check" }}>
                  Check the connection
                </SubmitButton>
                <button type="submit" name="intent" value="remove" className="min-h-9 cursor-pointer border-0 bg-transparent px-2 text-sm font-semibold text-danger hover:underline">
                  Remove
                </button>
              </>
            ) : null}
          </div>
        </>
      )}
    </form>
  );
}

/** 283.11 Pressed once the team sent the version in Play Console. */
export function PlaySentForm({ appId, buildId, name, version }: { appId: string; buildId: string; name: string; version: string }) {
  const [state, action] = useActionState(markPlaySentAction, initialFormState);
  return (
    <form action={action} className="flex flex-col items-start gap-1.5">
      <input type="hidden" name="appId" value={appId} />
      <input type="hidden" name="buildId" value={buildId} />
      <ConfirmSubmit confirm={`Did you send version ${version} of ${name} to Google's review in Play Console?`} className={`${btn.primary} h-9 cursor-pointer px-3.5 text-sm`}>
        Sent to Google Play<span className="sr-only"> ({name}, {version})</span>
      </ConfirmSubmit>
      <FormMessage message={state.message} ok={state.ok} />
    </form>
  );
}
