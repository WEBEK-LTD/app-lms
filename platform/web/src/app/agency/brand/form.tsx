"use client";

import { useActionState, useState } from "react";
import { saveAgencyBrandAction } from "@/app/actions/agency-brand";
import { useDashT } from "@/components/dashboard-i18n";
import { Field, FieldError, FormMessage, SubmitButton } from "@/components/form";
import { Icon } from "@/components/icon";
import { kit } from "@/components/studio-page/classes";
import type { DashKey } from "@/i18n/dashboard";
import { initialFormState } from "@/lib/forms";

const ERROR_KEY: Record<string, DashKey> = {
  name: "agency.brandErrName",
  colour: "agency.brandErrColour",
  whatsapp: "agency.brandErrWhatsapp",
  email: "agency.brandErrEmail",
  contact: "agency.brandErrContact",
  logo: "agency.brandErrLogo",
  logoSize: "agency.brandErrLogoSize",
  paused: "agency.brandErrPaused",
  busy: "agency.errBusy",
};

export interface BrandFormValues {
  name: string;
  colour: string;
  supportWhatsapp: string;
  supportEmail: string;
  logoUrl: string | null;
}

/**
 * 92.8 The agency's brand: its name, logo, colour and how its clients reach
 * it, beside a preview of the top of a client's dashboard with it.
 */
export function AgencyBrandForm({ saved, disabled }: { saved: BrandFormValues; disabled: boolean }) {
  const t = useDashT();
  const [state, action] = useActionState(saveAgencyBrandAction, initialFormState);
  const v = (name: keyof BrandFormValues) => state.values?.[name] ?? String(saved[name] ?? "");
  const [name, setName] = useState(v("name"));
  const [colour, setColour] = useState(v("colour") || "#5B3FD6");
  const [logo, setLogo] = useState<string | null>(saved.logoUrl);
  const error = (field: string) => (state.errors?.[field] ? t(ERROR_KEY[state.errors[field]!] ?? "agency.brandErrName") : undefined);
  const message = state.message ? t(ERROR_KEY[state.message] ?? "agency.errBusy") : state.ok ? t("agency.brandSaved") : undefined;

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
      <form action={action} className="flex max-w-xl flex-col gap-5" data-agency-brand-form="">
        <FormMessage message={message} ok={state.ok} />
        <fieldset disabled={disabled} className="m-0 flex min-w-0 flex-col gap-5 border-0 p-0">
          <Field label={t("agency.brandName")} name="name" required minLength={2} maxLength={40} defaultValue={v("name")} hint={t("agency.brandNameHint")} error={error("name")} onChange={(e) => setName(e.currentTarget.value)} />
          <div className="flex flex-col gap-1.5">
            <label htmlFor="brand-logo" className="text-[13px] font-semibold text-(--sp-muted)">
              {t("agency.brandLogo")}
            </label>
            <input
              id="brand-logo"
              name="logo"
              type="file"
              accept="image/png,image/jpeg"
              aria-describedby="brand-logo-hint brand-logo-error"
              className="text-sm text-(--sp-ink) file:me-3 file:h-9 file:cursor-pointer file:rounded-[10px] file:border file:border-(--sp-line) file:bg-transparent file:px-3 file:text-[13px] file:font-semibold file:text-(--sp-ink)"
              onChange={(e) => {
                const file = e.currentTarget.files?.[0];
                setLogo(file ? URL.createObjectURL(file) : saved.logoUrl);
              }}
            />
            <span id="brand-logo-hint" className="text-[13px] text-(--sp-muted)">
              {t("agency.brandLogoHint")}
            </span>
            <FieldError id="brand-logo-error" error={error("logo")} />
            {saved.logoUrl ? (
              <label className="mt-1 flex items-center gap-2 text-sm text-(--sp-ink)">
                <input type="checkbox" name="removeLogo" onChange={(e) => setLogo(e.currentTarget.checked ? null : saved.logoUrl)} />
                {t("agency.brandRemoveLogo")}
              </label>
            ) : null}
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="brand-colour" className="text-[13px] font-semibold text-(--sp-muted)">
              {t("agency.brandColour")}
            </label>
            <div className="flex items-center gap-3">
              <input id="brand-colour" name="colour" type="color" value={colour} onChange={(e) => setColour(e.currentTarget.value)} className="h-10 w-14 cursor-pointer rounded-lg border border-(--sp-line) bg-transparent p-1" />
              <span className="font-mono text-sm text-(--sp-ink-2)" dir="ltr">
                {colour.toUpperCase()}
              </span>
            </div>
            <FieldError id="brand-colour-error" error={error("colour")} />
          </div>
          <Field label={t("agency.brandWhatsapp")} name="supportWhatsapp" type="tel" dir="ltr" autoComplete="tel" defaultValue={v("supportWhatsapp")} hint={t("agency.brandWhatsappHint")} error={error("supportWhatsapp")} />
          <Field label={t("agency.brandEmail")} name="supportEmail" type="email" dir="ltr" autoComplete="email" defaultValue={v("supportEmail")} hint={t("agency.brandEmailHint")} error={error("supportEmail")} />
          <div>
            <SubmitButton>{t("agency.brandSave")}</SubmitButton>
          </div>
        </fieldset>
      </form>

      <figure className="m-0 flex flex-col gap-2" aria-label={t("agency.brandPreview")} data-agency-brand-preview="">
        <figcaption className="text-[13px] font-semibold text-(--sp-muted)">{t("agency.brandPreview")}</figcaption>
        <div className={`${kit.card} flex flex-col gap-3 p-4`}>
          <div className="flex h-9 items-center">
            {logo ? (
              // eslint-disable-next-line @next/next/no-img-element -- a preview of the agency's own picture, before it is saved
              <img src={logo} alt={name} className="h-7 w-auto max-w-[160px] object-contain" />
            ) : (
              <span className="text-[19px] font-extrabold tracking-[-0.3px]" style={{ color: colour }}>
                {name || t("agency.brandName")}
              </span>
            )}
          </div>
          <div className="h-px bg-(--sp-line)" />
          <span className="flex h-9 items-center gap-2.5 rounded-[10px] px-2.5 text-sm font-semibold text-(--sp-ink)" style={{ background: `${colour}14` }}>
            <span className="h-4 w-1 rounded-full" style={{ background: colour }} aria-hidden="true" />
            {t("agency.brandPreviewHome")}
          </span>
          <span className="flex h-9 items-center gap-2.5 px-2.5 text-sm text-(--sp-ink-2)">
            <Icon name="support_agent" size={18} />
            {t("agency.brandPreviewSupport")}
          </span>
        </div>
      </figure>
    </div>
  );
}
