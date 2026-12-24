"use client";

import { useActionState } from "react";
import { addBoutiqueStaffAction, saveBoutiqueAction } from "@/app/actions/boutiques";
import { Field, FieldError, FormMessage, SubmitButton } from "@/components/form";
import { useDashT } from "@/components/dashboard-i18n";
import { DefaultSelect } from "@/components/default-select";
import { FormActions, FormSection } from "@/components/page-kit";
import { initialFormState } from "@/lib/forms";

export interface BoutiqueFormValues {
  id: number | null;
  name: string;
  description: string;
  phone: string;
  area: string;
  commission: string;
  commissionFixed: string;
  position: string;
  active: boolean;
  paused: boolean;
  logoUrl: string | null;
  coverUrl: string | null;
}

/** 289 A boutique's details, in the Restaurants form's parts: about it, your commission, in the app, its pictures. */
export function BoutiqueForm({ boutique, currency }: { boutique: BoutiqueFormValues; currency: string }) {
  const t = useDashT();
  const [state, action] = useActionState(saveBoutiqueAction, initialFormState);
  const value = (key: "name" | "description" | "phone" | "area" | "commission" | "commissionFixed" | "position") => state.values?.[key] ?? boutique[key];
  const checked = (key: "active" | "paused") => (state.values ? state.values[key] === "on" : boutique[key]);
  const suffix = boutique.id ? `-${boutique.id}` : "-new";
  return (
    <form action={action} noValidate className="flex flex-col gap-5">
      <FormMessage message={state.message} ok={state.ok} />
      {boutique.id ? <input type="hidden" name="boutique" value={boutique.id} /> : null}
      <FormSection id={`f-boutique${suffix}-about`} title={t("boutiques.formAbout")} description={t("boutiques.formAboutHint")}>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field id={`f-b-name${suffix}`} label={t("boutiques.name")} name="name" defaultValue={value("name")} maxLength={80} error={state.errors?.name} required />
          <Field id={`f-b-area${suffix}`} label={t("boutiques.area")} name="area" defaultValue={value("area")} maxLength={80} error={state.errors?.area} hint={t("boutiques.areaHint")} />
          <Field id={`f-b-phone${suffix}`} label={t("boutiques.phone")} name="phone" type="tel" dir="ltr" defaultValue={value("phone")} error={state.errors?.phone} hint={t("boutiques.phoneHint")} />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor={`f-b-description${suffix}`} className="text-sm font-semibold">
            {t("boutiques.description")}
          </label>
          <textarea id={`f-b-description${suffix}`} name="description" rows={2} maxLength={500} defaultValue={value("description")} className="input min-h-16 py-3" />
          <FieldError id={`f-b-description${suffix}-error`} error={state.errors?.description} />
        </div>
      </FormSection>
      <FormSection id={`f-boutique${suffix}-money`} title={t("boutiques.formMoney")} description={t("boutiques.formMoneyHint")}>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field id={`f-b-commission${suffix}`} label={t("boutiques.commission")} name="commission" inputMode="decimal" dir="ltr" defaultValue={value("commission")} error={state.errors?.commission} hint={t("boutiques.commissionHint")} />
          <Field id={`f-b-fixed${suffix}`} label={t("boutiques.commissionFixed", { currency })} name="commissionFixed" inputMode="decimal" dir="ltr" defaultValue={value("commissionFixed")} error={state.errors?.commissionFixed} hint={t("boutiques.commissionFixedHint")} />
        </div>
      </FormSection>
      <FormSection id={`f-boutique${suffix}-show`} title={t("boutiques.formShow")}>
        <div className="flex flex-col gap-3">
          {(
            [
              ["active", t("boutiques.active"), t("boutiques.activeHint")],
              ["paused", t("boutiques.pausedLabel"), t("boutiques.pausedHint")],
            ] as const
          ).map(([name, label, hint]) => (
            <label key={name} className="flex cursor-pointer items-start gap-3">
              <input type="checkbox" name={name} defaultChecked={checked(name)} className="mt-1 h-4 w-4 accent-midnight" />
              <span className="flex flex-col gap-0.5">
                <span className="text-[15px] font-semibold">{label}</span>
                <span className="text-[13px] text-muted">{hint}</span>
              </span>
            </label>
          ))}
          <Field id={`f-b-position${suffix}`} label={t("boutiques.position")} name="position" inputMode="numeric" dir="ltr" defaultValue={value("position")} error={state.errors?.position} hint={t("boutiques.positionHint")} className="sm:max-w-[280px]" />
        </div>
      </FormSection>
      <FormSection id={`f-boutique${suffix}-pictures`} title={t("boutiques.formPictures")}>
        <div className="grid gap-4 sm:grid-cols-2">
          {(
            [
              ["logo", t("boutiques.logo"), boutique.logoUrl, "removeLogo", t("boutiques.removeLogo")],
              ["cover", t("boutiques.cover"), boutique.coverUrl, "removeCover", t("boutiques.removeCover")],
            ] as const
          ).map(([name, label, url, remove, removeLabel]) => (
            <div key={name} className="flex flex-col gap-1.5">
              <label htmlFor={`f-b-${name}${suffix}`} className="text-sm font-semibold">
                {label}
              </label>
              {url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={url} alt="" className="h-16 w-16 rounded-xl border border-line object-cover" />
              ) : null}
              <input id={`f-b-${name}${suffix}`} type="file" name={name} accept="image/png,image/jpeg" className="text-sm" />
              <span className="text-[13px] text-muted">{t("boutiques.pictureHint")}</span>
              {url ? (
                <label className="flex items-center gap-2 text-sm">
                  <input type="checkbox" name={remove} className="h-4 w-4 accent-midnight" />
                  {removeLabel}
                </label>
              ) : null}
              <FieldError id={`f-b-${name}${suffix}-error`} error={state.errors?.[name]} />
            </div>
          ))}
        </div>
      </FormSection>
      <FormActions>
        <SubmitButton className="h-10" pendingText={t("common.saving")}>
          {boutique.id ? t("boutiques.save") : t("boutiques.add")}
        </SubmitButton>
      </FormActions>
    </form>
  );
}

/** 289 A boutique's staff member: name, email (their partner panel sign-in) and role. */
export function BoutiqueStaffForm({ boutique }: { boutique: number }) {
  const t = useDashT();
  const [state, action] = useActionState(addBoutiqueStaffAction, initialFormState);
  return (
    <form action={action} noValidate className="flex flex-col gap-3">
      <FormMessage message={state.message} ok={state.ok} />
      <input type="hidden" name="boutique" value={boutique} />
      <div className="grid gap-4 sm:grid-cols-[1fr_1fr_200px_auto] sm:items-end">
        <Field id="f-bs-name" label={t("boutiques.staffName")} name="name" defaultValue={state.values?.name ?? ""} maxLength={80} error={state.errors?.name} required />
        <Field id="f-bs-email" label={t("boutiques.staffEmail")} name="email" type="email" dir="ltr" defaultValue={state.values?.email ?? ""} error={state.errors?.email} required />
        <div className="flex flex-col gap-1.5">
          <label htmlFor="f-bs-role" className="text-sm font-semibold">
            {t("boutiques.staffRole")}
          </label>
          <DefaultSelect id="f-bs-role" name="role" defaultValue={state.values?.role ?? "owner"} className="input">
            {(["owner", "manager", "orders"] as const).map((r) => (
              <option key={r} value={r}>
                {t(`boutiques.role_${r}`)}
              </option>
            ))}
          </DefaultSelect>
          <FieldError id="f-bs-role-error" error={state.errors?.role} />
        </div>
        <SubmitButton className="h-11" pendingText={t("common.saving")}>
          {t("boutiques.addStaff")}
        </SubmitButton>
      </div>
    </form>
  );
}
