"use client";

import { useActionState } from "react";
import { removeAgencyMailAction, removeAgencyWhatsappAction, saveAgencyMailAction, saveAgencyWhatsappAction, testAgencyMailAction, testAgencyWhatsappAction } from "@/app/actions/agency-messaging";
import { useDashT, useKnownText } from "@/components/dashboard-i18n";
import { DefaultSelect } from "@/components/default-select";
import { Field, FormMessage, SubmitButton } from "@/components/form";
import { Icon } from "@/components/icon";
import { kit } from "@/components/studio-page/classes";
import type { DashKey } from "@/i18n/dashboard";
import { initialFormState, type FormState } from "@/lib/forms";

const MESSAGE: Record<string, DashKey> = {
  paused: "agency.brandErrPaused",
  off: "agency.addressErrOff",
  busy: "agency.errBusy",
  testBusy: "agency.msgTestBusy",
  mailSaved: "agency.msgMailSaved",
  mailSavedDomain: "agency.msgMailSavedDomain",
  mailRemoved: "agency.msgMailRemoved",
  noServer: "agency.msgNoServer",
  mailSent: "agency.msgMailSent",
  mailFailed: "agency.msgMailFailed",
  whatsappSaved: "agency.msgWhatsappSaved",
  whatsappRemoved: "agency.msgWhatsappRemoved",
  noNumber: "agency.msgNoNumber",
  codeSent: "agency.msgCodeSent",
  codeFailed: "agency.msgCodeFailed",
};

/** A state's message in the dashboard's language, with the server's or WABEK's own reason after a failed test. */
function useMessage() {
  const t = useDashT();
  const known = useKnownText();
  return (state: FormState) => {
    if (!state.message || !MESSAGE[state.message]) return undefined;
    const text = t(MESSAGE[state.message]!, { to: state.values?.to ?? "", phone: state.values?.sentTo ?? state.values?.phone ?? "" });
    return state.values?.reason ? `${text} ${known(state.values.reason)}` : text;
  };
}

export interface MailValues {
  host: string;
  port: string;
  security: string;
  username: string;
  fromName: string;
  fromAddress: string;
  replyTo: string;
}

const label = "text-sm font-semibold";

/** 92.10 The agency's email server: the form, then (once saved) a test email and going back to Yallapp's. */
export function AgencyMailForms({ saved, allowPlain, disabled, mayRemove }: { saved: MailValues | null; allowPlain: boolean; disabled: boolean; mayRemove: boolean }) {
  const t = useDashT();
  const message = useMessage();
  const [state, save] = useActionState(saveAgencyMailAction, initialFormState);
  const [test, sendTest] = useActionState(testAgencyMailAction, initialFormState);
  const [removed, remove] = useActionState(removeAgencyMailAction, initialFormState);
  const v = (name: keyof MailValues, fallback = "") => state.values?.[name] ?? saved?.[name] ?? fallback;
  const error = (name: string) => state.errors?.[name];

  return (
    <div className="flex flex-col gap-6">
      <p className="m-0 flex items-start gap-2 text-[15px] text-(--sp-ink)" data-agency-mail-state="">
        <Icon name={saved ? "check_circle" : "mail"} size={20} className={saved ? "text-success" : "text-(--sp-muted)"} />
        <span>{saved ? t("agency.msgMailOwn", { name: saved.fromName, address: saved.fromAddress, host: saved.host }) : t("agency.msgMailYallapp")}</span>
      </p>
      <FormMessage message={message(removed)} ok={removed.ok} />

      <form action={save} className="flex max-w-2xl flex-col gap-5" data-agency-mail-form="">
        <FormMessage message={message(state)} ok={state.ok} />
        <fieldset disabled={disabled} className="m-0 grid min-w-0 gap-5 border-0 p-0 sm:grid-cols-2">
          <Field label={t("agency.msgHost")} name="host" dir="ltr" placeholder="smtp.your-agency.com" defaultValue={v("host")} error={error("host")} maxLength={253} required className="sm:col-span-2" />
          <div className="flex min-w-0 flex-col gap-1.5">
            <label htmlFor="f-port" className={label}>
              {t("agency.msgPort")}
            </label>
            <DefaultSelect id="f-port" name="port" defaultValue={v("port", "465")} className="input" aria-invalid={error("port") ? true : undefined}>
              {["465", "587", "2525", "25"].map((port) => (
                <option key={port} value={port}>
                  {port}
                </option>
              ))}
            </DefaultSelect>
          </div>
          <div className="flex min-w-0 flex-col gap-1.5">
            <label htmlFor="f-security" className={label}>
              {t("agency.msgSecurity")}
            </label>
            <DefaultSelect id="f-security" name="security" defaultValue={v("security", "ssl")} className="input" aria-invalid={error("security") ? true : undefined}>
              <option value="ssl">SSL/TLS</option>
              <option value="starttls">STARTTLS</option>
              {allowPlain ? <option value="none">{t("agency.msgSecurityNone")}</option> : null}
            </DefaultSelect>
          </div>
          <Field label={t("agency.msgUsername")} name="username" dir="ltr" autoComplete="off" defaultValue={v("username")} error={error("username")} maxLength={191} required />
          <Field
            label={t("agency.msgPassword")}
            name="password"
            type="password"
            dir="ltr"
            autoComplete="new-password"
            placeholder={saved ? "••••••••" : ""}
            hint={saved ? t("agency.msgPasswordKeep") : undefined}
            error={error("password")}
            maxLength={256}
            required={!saved}
          />
          <Field label={t("agency.msgFromName")} name="fromName" defaultValue={v("fromName")} error={error("fromName")} maxLength={80} required />
          <Field label={t("agency.msgFromAddress")} name="fromAddress" type="email" dir="ltr" placeholder="hello@your-agency.com" defaultValue={v("fromAddress")} error={error("fromAddress")} maxLength={191} required />
          <Field label={t("agency.msgReplyTo")} name="replyTo" type="email" dir="ltr" defaultValue={v("replyTo")} error={error("replyTo")} hint={t("agency.msgReplyToHint")} maxLength={191} className="sm:col-span-2" />
          <div className="sm:col-span-2">
            <SubmitButton>{t("agency.msgMailSave")}</SubmitButton>
          </div>
        </fieldset>
      </form>

      {saved ? (
        <div className={`${kit.card} flex max-w-2xl flex-col gap-4 p-5`}>
          <form action={sendTest} className="flex flex-col gap-3" data-agency-mail-test="">
            <FormMessage message={message(test)} ok={test.ok} />
            <fieldset disabled={disabled} className="m-0 flex min-w-0 flex-wrap items-end gap-3 border-0 p-0">
              <Field label={t("agency.msgTestTo")} name="to" type="email" dir="ltr" defaultValue={test.values?.to ?? ""} error={test.errors?.to} maxLength={191} required className="flex-[1_1_240px]" />
              <SubmitButton variant="pill" pendingText={t("agency.msgSending")}>
                <Icon name="send" size={18} />
                {t("agency.msgTestMail")}
              </SubmitButton>
            </fieldset>
          </form>
          <form action={remove} className="border-t border-(--sp-line) pt-4">
            <SubmitButton variant="pill" disabled={!mayRemove} pendingText={t("agency.msgRemoving")}>
              {t("agency.msgMailRemove")}
            </SubmitButton>
          </form>
        </div>
      ) : null}
    </div>
  );
}

/** 92.10 The agency's WhatsApp number on WABEK: the key and instance, then (once saved) a test code and going back to Yallapp's. */
export function AgencyWhatsappForms({ saved, disabled, mayRemove }: { saved: { keyLast4: string; instanceId: string } | null; disabled: boolean; mayRemove: boolean }) {
  const t = useDashT();
  const message = useMessage();
  const [state, save] = useActionState(saveAgencyWhatsappAction, initialFormState);
  const [test, sendTest] = useActionState(testAgencyWhatsappAction, initialFormState);
  const [removed, remove] = useActionState(removeAgencyWhatsappAction, initialFormState);

  return (
    <div className="flex flex-col gap-6">
      <p className="m-0 flex items-start gap-2 text-[15px] text-(--sp-ink)" data-agency-whatsapp-state="">
        <Icon name={saved ? "check_circle" : "chat"} size={20} className={saved ? "text-success" : "text-(--sp-muted)"} />
        <span>{saved ? t("agency.msgWhatsappOwn", { last4: saved.keyLast4 }) : t("agency.msgWhatsappYallapp")}</span>
      </p>
      <FormMessage message={message(removed)} ok={removed.ok} />

      <form action={save} className="flex max-w-2xl flex-col gap-5" data-agency-whatsapp-form="">
        <FormMessage message={message(state)} ok={state.ok} />
        <fieldset disabled={disabled} className="m-0 grid min-w-0 gap-5 border-0 p-0 sm:grid-cols-2">
          <Field
            label={t("agency.msgApiKey")}
            name="apiKey"
            type="password"
            dir="ltr"
            autoComplete="off"
            placeholder={saved ? `•••• ${saved.keyLast4}` : ""}
            hint={saved ? t("agency.msgApiKeyAgain") : t("agency.msgApiKeyHint")}
            error={state.errors?.apiKey}
            maxLength={200}
            required
          />
          <Field label={t("agency.msgInstance")} name="instanceId" dir="ltr" defaultValue={state.values?.instanceId ?? saved?.instanceId ?? ""} error={state.errors?.instanceId} hint={t("agency.msgInstanceHint")} maxLength={100} />
          <div className="sm:col-span-2">
            <SubmitButton>{t("agency.msgWhatsappSave")}</SubmitButton>
          </div>
        </fieldset>
      </form>

      {saved ? (
        <div className={`${kit.card} flex max-w-2xl flex-col gap-4 p-5`}>
          <form action={sendTest} className="flex flex-col gap-3" data-agency-whatsapp-test="">
            <FormMessage message={message(test)} ok={test.ok} />
            <fieldset disabled={disabled} className="m-0 flex min-w-0 flex-wrap items-end gap-3 border-0 p-0">
              <Field label={t("agency.msgTestPhone")} name="phone" type="tel" dir="ltr" placeholder="+90 532 123 45 67" defaultValue={test.values?.phone ?? ""} error={test.errors?.phone} maxLength={40} required className="flex-[1_1_240px]" />
              <SubmitButton variant="pill" pendingText={t("agency.msgSending")}>
                <Icon name="send" size={18} />
                {t("agency.msgTestCode")}
              </SubmitButton>
            </fieldset>
          </form>
          <form action={remove} className="border-t border-(--sp-line) pt-4">
            <SubmitButton variant="pill" disabled={!mayRemove} pendingText={t("agency.msgRemoving")}>
              {t("agency.msgWhatsappRemove")}
            </SubmitButton>
          </form>
        </div>
      ) : null}
    </div>
  );
}
