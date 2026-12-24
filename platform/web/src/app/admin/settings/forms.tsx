"use client";

import { useActionState, useState } from "react";
import {
  checkTestCodeAction,
  saveContactAction,
  saveFawaterkSettingAction,
  saveIyzicoSettingAction,
  saveKashierSettingAction,
  savePaymentTestersAction,
  savePaypalSettingAction,
  saveStripeSettingAction,
  checkMediaGateAction,
  savePlanBillingAction,
  savePublishingSettingAction,
  saveMapsSettingAction,
  saveAdPixelsAction,
  saveCourierHubSettingAction,
  saveOtpSettingAction,
  savePartnerAppAction,
  saveSmtpSettingAction,
  sendTestCodeAction,
  sendTestEmailAction,
  testPaymentAccountAction,
} from "@/app/actions/admin-settings";
import { Field, FieldError, FormMessage, SubmitButton } from "@/components/form";
import { initialFormState } from "@/lib/forms";
import { keepChoice } from "@/lib/keep-choice";

type OtpKind = "whatsapp" | "webhook" | "waabek" | "off";

export function OtpSettingForm({
  current,
}: {
  current: { kind: OtpKind | null; phoneNumberId: string; template: string; language: string; url: string; baseUrl: string; instanceId: string };
}) {
  const [state, action] = useActionState(saveOtpSettingAction, initialFormState);
  const [kind, setKind] = useState<OtpKind>((state.values?.kind as OtpKind | undefined) ?? current.kind ?? "whatsapp");
  const v = (name: string, fallback: string) => state.values?.[name] ?? fallback;
  const saved = current.kind === kind;
  const options: { id: OtpKind; title: string; text: string }[] = [
    { id: "whatsapp", title: "WhatsApp", text: "WhatsApp Cloud API with an approved authentication template." },
    { id: "webhook", title: "Our gateway", text: "We post each code to our SMS gateway, signed with a shared secret." },
    { id: "waabek", title: "WABEK", text: "WABEK sends the code on WhatsApp from one of your numbers, through its approved OTP template when needed." },
    { id: "off", title: "Off", text: "No codes are sent; customers can't sign in to apps on the hosted API." },
  ];
  return (
    <form action={action} noValidate className="flex flex-col gap-4">
      <FormMessage message={state.message} ok={state.ok} />
      {/* The choice is sent from state: React resets the form's own radios after each submit. */}
      <input type="hidden" name="kind" value={kind} />
      <fieldset className="m-0 flex flex-col gap-2 border-0 p-0">
        <legend className="mb-1.5 text-sm font-semibold">Send codes by</legend>
        {options.map((o) => (
          <label key={o.id} className="flex cursor-pointer items-start gap-3">
            <input type="radio" name="otpKindChoice" value={o.id} checked={kind === o.id} ref={keepChoice} onChange={() => setKind(o.id)} className="mt-1 h-4 w-4 accent-midnight" />
            <span className="flex flex-col gap-0.5">
              <span className="text-[15px] font-semibold">{o.title}</span>
              <span className="text-[13px] text-muted">{o.text}</span>
            </span>
          </label>
        ))}
        <FieldError id="f-kind-error" error={state.errors?.kind} />
      </fieldset>
      {kind === "whatsapp" ? (
        <>
          <Field
            label="Access token"
            name="accessToken"
            type="password"
            autoComplete="off"
            placeholder={saved ? "Saved. Paste a new one to replace it." : ""}
            hint="A permanent token of a system user in Meta Business, with WhatsApp messaging permission."
            error={state.errors?.accessToken}
          />
          <Field label="Phone number ID" name="phoneNumberId" inputMode="numeric" defaultValue={v("phoneNumberId", current.phoneNumberId)} error={state.errors?.phoneNumberId} />
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Template" name="template" defaultValue={v("template", current.template || "yallapp_code")} error={state.errors?.template} />
            <Field label="Language" name="language" defaultValue={v("language", current.language || "en")} error={state.errors?.language} />
          </div>
        </>
      ) : null}
      {kind === "waabek" ? (
        <>
          <Field
            label="API key"
            name="apiKey"
            type="password"
            autoComplete="off"
            placeholder={saved ? "Saved. Paste a new one to replace it." : ""}
            hint="From your WABEK account. Sent as X-API-Key."
            error={state.errors?.apiKey}
          />
          <Field
            label="Instance ID"
            name="instanceId"
            defaultValue={v("instanceId", current.instanceId)}
            hint="The WhatsApp number that sends the codes, from WABEK › Instances. Empty: WABEK uses your first connected number."
            error={state.errors?.instanceId}
          />
          <Field
            label="WABEK address"
            name="baseUrl"
            type="url"
            defaultValue={v("baseUrl", current.baseUrl || "https://waabek.com")}
            hint="Codes are sent with POST /api/v1/send."
            error={state.errors?.baseUrl}
          />
        </>
      ) : null}
      {kind === "webhook" ? (
        <>
          <Field label="Gateway address" name="url" type="url" defaultValue={v("url", current.url)} placeholder="https://sms.example.com/yallapp" error={state.errors?.url} />
          <Field
            label="Signing secret"
            name="secret"
            type="password"
            autoComplete="off"
            placeholder={saved ? "Saved. Type a new one to replace it." : ""}
            hint="Each request carries X-Yallapp-Signature: sha256=<base64url HMAC-SHA256 of the body>."
            error={state.errors?.secret}
          />
        </>
      ) : null}
      <div className="flex justify-end">
        <SubmitButton className="h-10" pendingText="Saving…">
          Save
        </SubmitButton>
      </div>
    </form>
  );
}

export function SmtpSettingForm({
  current,
}: {
  current: { host: string; port: string; secure: boolean; user: string; from: string; hasPassword: boolean };
}) {
  const [state, action] = useActionState(saveSmtpSettingAction, initialFormState);
  const v = (name: string, fallback: string) => state.values?.[name] ?? fallback;
  return (
    <form action={action} noValidate className="flex flex-col gap-4">
      <FormMessage message={state.message} ok={state.ok} />
      <div className="grid gap-4 sm:grid-cols-[1fr_120px]">
        <Field label="Mail server" name="host" defaultValue={v("host", current.host)} placeholder="mail.yallapp.com.tr" error={state.errors?.host} />
        <Field label="Port" name="port" inputMode="numeric" defaultValue={v("port", current.port || "465")} error={state.errors?.port} />
      </div>
      <label className="flex cursor-pointer items-center gap-2 text-[15px]">
        <input type="checkbox" name="secure" defaultChecked={state.values ? state.values.secure === "on" : current.secure} className="h-4 w-4 accent-midnight" />
        TLS from the start (port 465). Off uses STARTTLS (port 587).
      </label>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Username" name="user" autoComplete="off" defaultValue={v("user", current.user)} error={state.errors?.user} />
        <Field
          label="Password"
          name="pass"
          type="password"
          autoComplete="off"
          placeholder={current.hasPassword ? "Saved. Type a new one to replace it." : ""}
          error={state.errors?.pass}
        />
      </div>
      <Field label="From" name="from" defaultValue={v("from", current.from || "Yallapp <info@yallapp.com.tr>")} error={state.errors?.from} />
      <div className="flex justify-end">
        <SubmitButton className="h-10" pendingText="Saving…">
          Save
        </SubmitButton>
      </div>
    </form>
  );
}

/** Sends a real code to the admin's number with the saved setting, then checks it like the hosted API. */
export function TestCodeForm() {
  const [sent, send] = useActionState(sendTestCodeAction, initialFormState);
  const [checked, check] = useActionState(checkTestCodeAction, initialFormState);
  return (
    <div className="flex flex-col gap-3 border-t border-line pt-4">
      <p className="m-0 text-sm font-semibold">Test it</p>
      <form action={send} noValidate className="flex flex-col gap-3">
        <FormMessage message={sent.message} ok={sent.ok} />
        <div className="flex flex-wrap items-end gap-3">
          <div className="min-w-0 flex-1">
            <Field
              label="Your number"
              name="phone"
              type="tel"
              defaultValue={sent.values?.phone ?? ""}
              placeholder="+20 100 123 4567"
              hint="A real code goes to this number with the saved setting."
              error={sent.errors?.phone}
            />
          </div>
          <SubmitButton variant="secondary" className="h-10" pendingText="Sending…">
            Send a test code
          </SubmitButton>
        </div>
      </form>
      {sent.ok || checked.message || checked.errors ? (
        <form action={check} noValidate className="flex flex-col gap-3">
          <FormMessage message={checked.message} ok={checked.ok} />
          <div className="flex flex-wrap items-end gap-3">
            <div className="min-w-0 flex-1">
              <Field
                label="The code you got"
                name="code"
                inputMode="numeric"
                autoComplete="one-time-code"
                defaultValue={checked.values?.code ?? ""}
                error={checked.errors?.code}
              />
            </div>
            <SubmitButton variant="secondary" className="h-10" pendingText="Checking…">
              Check the code
            </SubmitButton>
          </div>
        </form>
      ) : null}
    </div>
  );
}

export function TestEmailForm() {
  const [state, action] = useActionState(sendTestEmailAction, initialFormState);
  return (
    <form action={action} className="flex flex-col gap-2">
      <FormMessage message={state.message} ok={state.ok} />
      <div>
        <SubmitButton variant="secondary" className="h-10" pendingText="Sending…">
          Send a test email to me
        </SubmitButton>
      </div>
    </form>
  );
}

/** 51 Checks the media gate on our server. */
export function CheckMediaForm() {
  const [state, action] = useActionState(checkMediaGateAction, initialFormState);
  return (
    <form action={action} className="flex flex-col gap-2">
      <FormMessage message={state.message} ok={state.ok} />
      <div>
        <SubmitButton variant="secondary" className="h-10" pendingText="Checking…">
          Check the media server
        </SubmitButton>
      </div>
    </form>
  );
}

export function IyzicoSettingForm({ sandbox }: { sandbox: boolean }) {
  const [state, action] = useActionState(saveIyzicoSettingAction, initialFormState);
  return (
    <form action={action} noValidate className="flex flex-col gap-4">
      <FormMessage message={state.message} ok={state.ok} />
      <Field label="API key" name="apiKey" autoComplete="off" error={state.errors?.apiKey} />
      <Field label="Secret key" name="secretKey" type="password" autoComplete="off" error={state.errors?.secretKey} />
      <label className="flex cursor-pointer items-center gap-2 text-[15px]">
        <input type="checkbox" name="sandbox" defaultChecked={state.values ? state.values.sandbox === "on" : sandbox} className="h-4 w-4 accent-midnight" />
        Sandbox keys (test payments)
      </label>
      <div className="flex justify-end">
        <SubmitButton className="h-10" pendingText="Checking…">
          Save keys
        </SubmitButton>
      </div>
    </form>
  );
}

/**
 * 52 How Yallapp's own plans and add-ons are paid, and the pound-to-dollar
 * rate for their dollar prices; `dayRate` is the one used while the team's
 * is empty (291.16).
 */
export function PlanBillingForm({ provider, rate, dayRate, methods }: { provider: "iyzico" | "kashier" | "fawaterk"; rate: string; dayRate: string | null; methods: string[] }) {
  const [state, action] = useActionState(savePlanBillingAction, initialFormState);
  // 291.3 The ways clients choose from at checkout, as sent last or as saved.
  const chosen = state.values?.methods !== undefined ? state.values.methods.split(",") : methods;
  // 291.16 The list of local gateways is the third way's own: shown while it's ticked, since Stripe and PayPal aren't in it.
  const [local, setLocal] = useState(chosen.includes("local") || chosen.includes(provider));
  const [gateway, setGateway] = useState<string>(provider);
  return (
    <form action={action} noValidate className="flex flex-col gap-4">
      <FormMessage message={state.message} ok={state.ok} />
      <fieldset className="m-0 flex flex-col gap-2 border-0 p-0" aria-describedby={state.errors?.methods ? "f-methods-error" : undefined}>
        <legend className="mb-1 text-sm font-semibold">Clients choose from</legend>
        <label className="flex cursor-pointer items-center gap-2 text-[15px]">
          <input type="checkbox" name="methods" value="stripe" defaultChecked={chosen.includes("stripe")} className="h-4 w-4 shrink-0 accent-midnight" />
          Card through Stripe, in US dollars (renews on its own each period)
        </label>
        <label className="flex cursor-pointer items-center gap-2 text-[15px]">
          <input type="checkbox" name="methods" value="paypal" defaultChecked={chosen.includes("paypal")} className="h-4 w-4 shrink-0 accent-midnight" />
          PayPal, in US dollars (monthly and yearly renew on their own)
        </label>
        <label className="flex cursor-pointer items-center gap-2 text-[15px]">
          <input type="checkbox" name="methods" value="local" checked={local} ref={keepChoice} onChange={(e) => setLocal(e.target.checked)} className="h-4 w-4 shrink-0 accent-midnight" />
          Kashier, Fawaterk or iyzico (paid by hand each period)
        </label>
        {local ? (
          <div className="ms-6 flex flex-col gap-1.5 sm:max-w-sm">
            <label htmlFor="f-plan-provider" className="text-sm font-semibold">
              Gateway for plans
            </label>
            <select id="f-plan-provider" name="planProvider" value={gateway} ref={keepChoice} onChange={(e) => setGateway(e.target.value)} aria-describedby="f-plan-provider-hint" className="input">
              <option value="kashier">Kashier (charges in EGP)</option>
              <option value="fawaterk">Fawaterk (charges in EGP)</option>
              <option value="iyzico">iyzico (charges the USD price)</option>
            </select>
            <span id="f-plan-provider-hint" className="text-xs text-muted">
              For this way only: Stripe and PayPal aren&apos;t in the list, their own ticks above turn them on.
            </span>
            <FieldError id="f-plan-provider-error" error={state.errors?.planProvider} />
          </div>
        ) : (
          <input type="hidden" name="planProvider" value={gateway} />
        )}
        <FieldError id="f-methods-error" error={state.errors?.methods} />
      </fieldset>
      <Field
        id="f-egp-per-usd"
        label="EGP for 1 US dollar"
        name="egpPerUsd"
        inputMode="decimal"
        className="sm:max-w-md"
        defaultValue={state.values?.egpPerUsd ?? rate}
        hint={`Works out a price's pounds when you leave them empty, and the dollars of a price saved with pounds only. ${dayRate ? `Left empty, the day's rate is used (${dayRate} now), and those dollars move with it.` : "Left empty, the day's rate is used once Settings › Currencies has one."}`}
        error={state.errors?.egpPerUsd}
      />
      <div className="flex justify-end">
        <SubmitButton className="h-10" pendingText="Saving…">
          Save plan payments
        </SubmitButton>
      </div>
    </form>
  );
}

/** 37 Yallapp's Kashier account. */
export function KashierSettingForm({ merchantId, sandbox }: { merchantId: string; sandbox: boolean }) {
  const [state, action] = useActionState(saveKashierSettingAction, initialFormState);
  return (
    <form action={action} noValidate className="flex flex-col gap-4">
      <FormMessage message={state.message} ok={state.ok} />
      <Field id="f-kashier-merchantId" label="Merchant ID" name="merchantId" autoComplete="off" placeholder="MID-1234-567" defaultValue={state.values?.merchantId ?? merchantId} error={state.errors?.merchantId} />
      <Field id="f-kashier-apiKey" label="Payment API key" name="apiKey" autoComplete="off" error={state.errors?.apiKey} />
      <Field id="f-kashier-secretKey" label="Secret key" name="secretKey" type="password" autoComplete="off" error={state.errors?.secretKey} />
      <label className="flex cursor-pointer items-center gap-2 text-[15px]">
        <input type="checkbox" name="sandbox" defaultChecked={state.values ? state.values.sandbox === "on" : sandbox} className="h-4 w-4 accent-midnight" />
        Test mode keys (test payments)
      </label>
      <div className="flex justify-end">
        <SubmitButton className="h-10" pendingText="Checking…">
          Save keys
        </SubmitButton>
      </div>
    </form>
  );
}

/** 37 Yallapp's Fawaterk account. */
export function FawaterkSettingForm({ sandbox }: { sandbox: boolean }) {
  const [state, action] = useActionState(saveFawaterkSettingAction, initialFormState);
  return (
    <form action={action} noValidate className="flex flex-col gap-4">
      <FormMessage message={state.message} ok={state.ok} />
      <Field id="f-fawaterk-apiKey" label="API key" name="apiKey" type="password" autoComplete="off" error={state.errors?.apiKey} />
      <label className="flex cursor-pointer items-center gap-2 text-[15px]">
        <input type="checkbox" name="sandbox" defaultChecked={state.values ? state.values.sandbox === "on" : sandbox} className="h-4 w-4 accent-midnight" />
        Staging key (test payments)
      </label>
      <div className="flex justify-end">
        <SubmitButton className="h-10" pendingText="Checking…">
          Save key
        </SubmitButton>
      </div>
    </form>
  );
}

/** 291.12 Keys that weren't saved, as they don't know what clients renew now (lib/billing/renewal-keys.ts): the tick that saves them all the same, shown only then. */
function ChangeAnyway({ id, error }: { id: string; error?: string }) {
  if (!error) return null;
  return (
    <div className="flex flex-col gap-1.5">
      <label className="flex cursor-pointer items-center gap-2 text-[15px]">
        <input type="checkbox" name="anyway" aria-describedby={`${id}-error`} className="h-4 w-4 accent-midnight" />
        Change it anyway
      </label>
      <FieldError id={`${id}-error`} error={error} />
    </div>
  );
}

/** 291.3 Yallapp's own Stripe account: the secret key (its mode from the key) and the webhook endpoint's signing secret. */
export function StripeSettingForm({ saved }: { saved: boolean }) {
  const [state, action] = useActionState(saveStripeSettingAction, initialFormState);
  return (
    <form action={action} noValidate className="flex flex-col gap-4">
      <FormMessage message={state.message} ok={state.ok} />
      <Field id="f-stripe-secretKey" label="Secret key" name="secretKey" type="password" autoComplete="off" placeholder="sk_live_… or sk_test_…" hint="Test keys (sk_test_…) take test payments only. The publishable key isn't needed: clients pay on Stripe's own page." error={state.errors?.secretKey} />
      <Field
        id="f-stripe-webhookSecret"
        label="Webhook signing secret"
        name="webhookSecret"
        type="password"
        autoComplete="off"
        placeholder="whsec_…"
        hint={saved ? "Leave it empty to keep the one saved. A key of the other mode (test or live) or of another account needs its own." : "From the webhook endpoint above, in the same mode as the key."}
        error={state.errors?.webhookSecret}
      />
      <ChangeAnyway id="f-stripe-anyway" error={state.errors?.anyway} />
      <div className="flex justify-end">
        <SubmitButton className="h-10" pendingText="Checking…">
          Save keys
        </SubmitButton>
      </div>
    </form>
  );
}

/** 291.3 Yallapp's own PayPal REST app: client ID, secret, sandbox, and the webhook's ID. */
export function PaypalSettingForm({ clientId, sandbox, webhookId }: { clientId: string; sandbox: boolean; webhookId: string }) {
  const [state, action] = useActionState(savePaypalSettingAction, initialFormState);
  return (
    <form action={action} noValidate className="flex flex-col gap-4">
      <FormMessage message={state.message} ok={state.ok} />
      <Field id="f-paypal-clientId" label="Client ID" name="clientId" autoComplete="off" defaultValue={state.values?.clientId ?? clientId} error={state.errors?.clientId} />
      <Field id="f-paypal-secret" label="Secret" name="secret" type="password" autoComplete="off" error={state.errors?.secret} />
      <Field
        id="f-paypal-webhookId"
        label="Webhook ID"
        name="webhookId"
        autoComplete="off"
        defaultValue={state.values?.webhookId ?? webhookId}
        hint="Shown next to the webhook on the app's page in PayPal. Without it, renewals are found by the hourly check only."
        error={state.errors?.webhookId}
      />
      <label className="flex cursor-pointer items-center gap-2 text-[15px]">
        <input type="checkbox" name="sandbox" defaultChecked={state.values ? state.values.sandbox === "on" : sandbox} className="h-4 w-4 accent-midnight" />
        Sandbox app (test payments)
      </label>
      <ChangeAnyway id="f-paypal-anyway" error={state.errors?.anyway} />
      <div className="flex justify-end">
        <SubmitButton className="h-10" pendingText="Checking…">
          Save keys
        </SubmitButton>
      </div>
    </form>
  );
}

/** 291.12 Who can pay while an account above has test keys. */
export function PaymentTestersForm({ emails }: { emails: string[] }) {
  const [state, action] = useActionState(savePaymentTestersAction, initialFormState);
  const error = state.errors?.emails;
  return (
    <form action={action} noValidate className="flex flex-col gap-4">
      <FormMessage message={state.message} ok={state.ok} />
      <div className="flex min-w-0 flex-col gap-1.5">
        <label htmlFor="f-testers-emails" className="text-sm font-semibold">
          Emails these accounts sign in with
        </label>
        <textarea
          id="f-testers-emails"
          name="emails"
          rows={3}
          spellCheck={false}
          autoCapitalize="off"
          className="input min-h-[92px] py-2.5"
          defaultValue={state.values?.emails ?? emails.join("\n")}
          aria-invalid={error ? true : undefined}
          aria-describedby={`f-testers-emails-hint${error ? " f-testers-emails-error" : ""}`}
        />
        <p id="f-testers-emails-hint" className="m-0 text-[13px] text-muted">
          One a line. Leave it empty so nobody can.
        </p>
        <FieldError id="f-testers-emails-error" error={error} />
      </div>
      <div className="flex justify-end">
        <SubmitButton className="h-10" pendingText="Saving…">
          Save accounts
        </SubmitButton>
      </div>
    </form>
  );
}

/** 37 "Test connection" with the saved keys: a call that changes nothing. */
export function TestPaymentAccountForm({ provider }: { provider: "iyzico" | "kashier" | "fawaterk" | "stripe" | "paypal" }) {
  const [state, action] = useActionState(testPaymentAccountAction, initialFormState);
  return (
    <form action={action} className="flex flex-wrap items-center justify-end gap-3">
      <input type="hidden" name="provider" value={provider} />
      {state.message ? (
        <p role={state.ok ? "status" : "alert"} className={`m-0 flex-1 text-sm font-semibold ${state.ok ? "text-success" : "text-danger"}`}>
          {state.message}
        </p>
      ) : null}
      <SubmitButton variant="secondary" className="h-9 px-3 text-sm" pendingText="Testing…">
        Test connection
      </SubmitButton>
    </form>
  );
}

export function ContactForm({ whatsapp, whatsappTurkiye, whatsappEgypt, email }: { whatsapp: string; whatsappTurkiye: string; whatsappEgypt: string; email: string }) {
  const [state, action] = useActionState(saveContactAction, initialFormState);
  const v = (name: string, fallback: string) => state.values?.[name] ?? fallback;
  return (
    <form action={action} noValidate className="flex flex-col gap-4">
      <FormMessage message={state.message} ok={state.ok} />
      <div className="grid gap-4 sm:grid-cols-2">
        {/* 72, 294 Three support numbers: customers in Egypt and in Türkiye get their own, everyone else (and anyone whose country isn't known) the international one. */}
        <Field
          label="WhatsApp number (international)"
          name="whatsapp"
          type="tel"
          defaultValue={v("whatsapp", whatsapp)}
          hint="For every country but Egypt and Türkiye, and wherever the country isn't known. As it should look, with the country code."
          error={state.errors?.whatsapp}
        />
        <Field
          label="WhatsApp number (in Türkiye)"
          name="whatsappTurkiye"
          type="tel"
          defaultValue={v("whatsappTurkiye", whatsappTurkiye)}
          hint="For customers in Türkiye. As it should look, with the country code."
          error={state.errors?.whatsappTurkiye}
        />
        <Field
          label="WhatsApp number (in Egypt)"
          name="whatsappEgypt"
          type="tel"
          defaultValue={v("whatsappEgypt", whatsappEgypt)}
          hint="For customers in Egypt. As it should look, with the country code."
          error={state.errors?.whatsappEgypt}
        />
        <Field label="Email" name="email" type="email" defaultValue={v("email", email)} error={state.errors?.email} />
      </div>
      <div className="flex justify-end">
        <SubmitButton className="h-10" pendingText="Saving…">
          Save
        </SubmitButton>
      </div>
    </form>
  );
}

/** 14.1 The address clients invite to their store and Firebase accounts. */
export function PublishingSettingForm({ teamEmail }: { teamEmail: string }) {
  const [state, action] = useActionState(savePublishingSettingAction, initialFormState);
  return (
    <form action={action} noValidate className="flex flex-col gap-4">
      <FormMessage message={state.message} ok={state.ok} />
      <Field
        label="Publishing team email"
        name="teamEmail"
        type="email"
        defaultValue={state.values?.teamEmail ?? teamEmail}
        hint="A Google account (for Google Play and Firebase) that also has an Apple Account. New publishing requests are emailed here too."
        error={state.errors?.teamEmail}
      />
      <div className="flex justify-end">
        <SubmitButton className="h-10" pendingText="Saving…">
          Save
        </SubmitButton>
      </div>
    </form>
  );
}

/** 25 Yallapp's partner app on Salla or Zid. */
export function PartnerAppForm({
  settingKey,
  name,
  clientId,
  saved,
  webhook,
}: {
  settingKey: "sallaApp" | "zidApp";
  name: string;
  clientId: string;
  /** Whether a client secret (and a webhook secret) is saved. */
  saved: { clientSecret: boolean; webhookSecret: boolean };
  /** Where the platform sends webhooks, when Yallapp reads them. */
  webhook: string | null;
}) {
  const [state, action] = useActionState(savePartnerAppAction, initialFormState);
  return (
    <form action={action} noValidate className="flex flex-col gap-4">
      <FormMessage message={state.message} ok={state.ok} />
      <input type="hidden" name="key" value={settingKey} />
      <Field label="Client ID" name="clientId" autoComplete="off" defaultValue={state.values?.clientId ?? clientId} error={state.errors?.clientId} />
      <Field
        label="Client Secret"
        name="clientSecret"
        type="password"
        autoComplete="off"
        placeholder={saved.clientSecret ? "Saved. Paste a new one to replace it." : ""}
        error={state.errors?.clientSecret}
      />
      <Field
        label="Webhook Secret (optional)"
        name="webhookSecret"
        type="password"
        autoComplete="off"
        placeholder={saved.webhookSecret ? "Saved. Paste a new one to replace it." : ""}
        hint={webhook ? `Checks the webhooks ${name} sends to ${webhook}.` : `Kept for ${name}'s webhooks; stores connect without it.`}
        error={state.errors?.webhookSecret}
      />
      <div className="flex justify-end">
        <SubmitButton className="h-10" pendingText="Saving…">
          Save {name} app
        </SubmitButton>
      </div>
    </form>
  );
}

/** 104 The map tiles delivery apps draw live tracking on; 112 its search and routing servers. */
export function MapsSettingForm({ tilesUrl, attribution, searchUrl, routingUrl }: { tilesUrl: string; attribution: string; searchUrl: string; routingUrl: string }) {
  const [state, action] = useActionState(saveMapsSettingAction, initialFormState);
  return (
    <form action={action} noValidate className="flex flex-col gap-4">
      <FormMessage message={state.message} ok={state.ok} />
      <Field
        label="Tile address"
        name="tilesUrl"
        type="url"
        dir="ltr"
        defaultValue={state.values?.tilesUrl ?? tilesUrl}
        placeholder="https://api.maptiler.com/maps/streets-v2/{z}/{x}/{y}.png?key=…"
        hint="An https address with {z}, {x} and {y} (and {s} for subdomains), from a provider whose terms allow apps to use it. A key in it is seen by the apps."
        error={state.errors?.tilesUrl}
      />
      <Field
        label="Attribution"
        name="attribution"
        defaultValue={state.values?.attribution ?? attribution}
        placeholder="© MapTiler © OpenStreetMap contributors"
        hint="What the provider asks to be shown on the map."
        error={state.errors?.attribution}
      />
      <Field
        label="Search server (optional)"
        name="searchUrl"
        type="url"
        dir="ltr"
        defaultValue={state.values?.searchUrl ?? searchUrl}
        placeholder="https://search.example.com"
        hint="A Nominatim server (its /search, /lookup and /reverse), so riders and customers find places by name and get the address of their position. Without it, MapTiler tiles search with MapTiler's geocoding and the same key; other tiles choose places by their position, a maps link or on the map."
        error={state.errors?.searchUrl}
      />
      <Field
        label="Routing server (optional)"
        name="routingUrl"
        type="url"
        dir="ltr"
        defaultValue={state.values?.routingUrl ?? routingUrl}
        placeholder="https://route.example.com"
        hint="An OSRM server (its /route/v1/driving), for the route drawn between places, its time, and ride fares by the road's distance. Without it the apps draw a straight line."
        error={state.errors?.routingUrl}
      />
      <div className="flex justify-end">
        <SubmitButton className="h-10" pendingText="Saving…">
          Save
        </SubmitButton>
      </div>
    </form>
  );
}

/** 104.8.2 Yallapp Courier: the stores' review account (a number or an email, with its fixed code) and 104.8.3 the store links once it is published. */
export function CourierHubSettingForm({ current }: { current: { reviewPhone: string; reviewEmail: string; reviewCode: string; playUrl: string; appStoreUrl: string } }) {
  const [state, action] = useActionState(saveCourierHubSettingAction, initialFormState);
  const v = (name: keyof typeof current) => state.values?.[name] ?? current[name];
  return (
    <form action={action} noValidate className="flex flex-col gap-4">
      <FormMessage message={state.message} ok={state.ok} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field
          label="Review phone number"
          name="reviewPhone"
          type="tel"
          dir="ltr"
          defaultValue={v("reviewPhone")}
          placeholder="+20 100 123 4567"
          hint="With its country code. Signing in with it sends no message."
          error={state.errors?.reviewPhone}
        />
        <Field label="Or review email" name="reviewEmail" type="email" dir="ltr" defaultValue={v("reviewEmail")} hint="Instead of a number, not both." error={state.errors?.reviewEmail} />
      </div>
      <Field
        label="Fixed code"
        name="reviewCode"
        inputMode="numeric"
        maxLength={6}
        dir="ltr"
        defaultValue={v("reviewCode")}
        placeholder="123456"
        hint="The 6 digits reviewers type. Choose one used nowhere else."
        error={state.errors?.reviewCode}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field
          label="Google Play link (once published)"
          name="playUrl"
          type="url"
          dir="ltr"
          defaultValue={v("playUrl")}
          placeholder="https://play.google.com/store/apps/details?id=tr.com.yallapp.courier"
          hint="Shown to delivery companies that choose Yallapp Courier, for their couriers."
          error={state.errors?.playUrl}
        />
        <Field
          label="App Store link (once published)"
          name="appStoreUrl"
          type="url"
          dir="ltr"
          defaultValue={v("appStoreUrl")}
          placeholder="https://apps.apple.com/app/yallapp-courier/id…"
          hint="Shown with the Google Play link."
          error={state.errors?.appStoreUrl}
        />
      </div>
      <div className="flex justify-end">
        <SubmitButton className="h-10" pendingText="Saving…">
          Save
        </SubmitButton>
      </div>
    </form>
  );
}

/** 287 The website's ad pixels: each ID as its network shows it, empty for off. */
export function AdPixelsForm({ current }: { current: { metaPixelId: string; googleTagId: string; googleSignUpLabel: string; tiktokPixelId: string } }) {
  const [state, action] = useActionState(saveAdPixelsAction, initialFormState);
  const v = (name: keyof typeof current) => state.values?.[name] ?? current[name];
  return (
    <form action={action} noValidate className="flex flex-col gap-4">
      <FormMessage message={state.message} ok={state.ok} />
      <Field
        label="Meta pixel ID (optional)"
        name="metaPixelId"
        inputMode="numeric"
        dir="ltr"
        defaultValue={v("metaPixelId")}
        placeholder="123456789012345"
        hint="Meta Events Manager › Data sources › your pixel: the number under its name. Reports page views and sign-ups (CompleteRegistration)."
        error={state.errors?.metaPixelId}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field
          label="Google tag ID (optional)"
          name="googleTagId"
          dir="ltr"
          defaultValue={v("googleTagId")}
          placeholder="AW-123456789"
          hint="Google Ads › Goals › Conversions › Tag setup (AW-…), or a Google Analytics measurement ID (G-…)."
          error={state.errors?.googleTagId}
        />
        <Field
          label="Google Ads sign-up conversion label (optional)"
          name="googleSignUpLabel"
          dir="ltr"
          defaultValue={v("googleSignUpLabel")}
          placeholder="AbC-D_efG-h12_34-567"
          hint="The part after the slash in the conversion's send_to (AW-…/label). Counted when someone signs up."
          error={state.errors?.googleSignUpLabel}
        />
      </div>
      <Field
        label="TikTok pixel ID (optional)"
        name="tiktokPixelId"
        dir="ltr"
        defaultValue={v("tiktokPixelId")}
        placeholder="C4ABCDEFGHIJKLMNOPQR"
        hint="TikTok Ads Manager › Tools › Events › Web events: the pixel's ID. Reports page views and sign-ups (CompleteRegistration)."
        error={state.errors?.tiktokPixelId}
      />
      <div className="flex justify-end">
        <SubmitButton className="h-10" pendingText="Saving…">
          Save
        </SubmitButton>
      </div>
    </form>
  );
}
