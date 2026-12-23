"use client";

import { useActionState, type ReactNode } from "react";
import { saveShowroomSettingsAction, saveShowroomVehicleAction, showroomInquiryAction, showroomSellAction } from "@/app/actions/showroom";
import { CurrencyPicker } from "@/components/currency-picker";
import { useDashT } from "@/components/dashboard-i18n";
import { DefaultSelect } from "@/components/default-select";
import { Field, FieldError, FormMessage, SubmitButton } from "@/components/form";
import { FormActions, FormSection } from "@/components/page-kit";
import { TimeZonePicker } from "@/components/time-zone-picker";
import { btn } from "@/components/ui";
import type { DashKey } from "@/i18n/dashboard";
import { SHOWROOM_BODIES, SHOWROOM_CONDITIONS, SHOWROOM_DEPOSIT_KINDS, SHOWROOM_DRIVES, SHOWROOM_FUELS, SHOWROOM_LISTINGS, SHOWROOM_PAYMENT_MODES, SHOWROOM_SECURITY_MODES, SHOWROOM_SELL_STATUSES, SHOWROOM_TRANSMISSIONS, SHOWROOM_VEHICLE_STATUSES } from "@/lib/data/showroom-types";
import { initialFormState, type FormState } from "@/lib/forms";

/** 260 The showroom's forms: a car, the showroom's settings, a car offered, an inquiry's answer. */

function useForm(action: (state: FormState, data: FormData) => Promise<FormState>, values: Record<string, string>) {
  const [state, run] = useActionState(action, initialFormState);
  const value = (key: string) => state.values?.[key] ?? values[key] ?? "";
  const checked = (key: string) => value(key) === "on";
  return { state, run, value, checked };
}

function Check({ name, label, checked, hint }: { name: string; label: ReactNode; checked: boolean; hint?: ReactNode }) {
  return (
    <label className="flex items-start gap-2 text-[15px] font-semibold">
      <input type="checkbox" name={name} defaultChecked={checked} className="mt-1 h-4 w-4 accent-midnight" />
      <span className="flex flex-col">
        {label}
        {hint ? <span className="text-xs font-normal text-muted">{hint}</span> : null}
      </span>
    </label>
  );
}

function Select({ id, name, label, value, options, error }: { id: string; name: string; label: ReactNode; value: string; options: { value: string; label: string }[]; error?: string }) {
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-semibold">
        {label}
      </label>
      <DefaultSelect id={id} name={name} defaultValue={value} className="input">
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </DefaultSelect>
      <FieldError id={`${id}-error`} error={error} />
    </div>
  );
}

function Area({ id, name, label, value, hint, error, rows = 3 }: { id: string; name: string; label: ReactNode; value: string; hint?: ReactNode; error?: string; rows?: number }) {
  return (
    <div className="flex min-w-0 flex-col gap-1.5 sm:col-span-2">
      <label htmlFor={id} className="text-sm font-semibold">
        {label}
      </label>
      <textarea id={id} name={name} defaultValue={value} rows={rows} className="input min-h-[80px] py-2" aria-describedby={hint ? `${id}-hint` : undefined} />
      {hint ? (
        <span id={`${id}-hint`} className="text-xs text-muted">
          {hint}
        </span>
      ) : null}
      <FieldError id={`${id}-error`} error={error} />
    </div>
  );
}

export function VehicleForm({ id, values, photos }: { id: number | null; values: Record<string, string>; photos: { id: string; url: string }[] }) {
  const t = useDashT();
  const { state, run, value, checked } = useForm(saveShowroomVehicleAction, values);
  const s = id ? `-${id}` : "-new";
  const e = state.errors ?? {};
  const opts = (list: readonly string[], prefix: string) => list.map((v) => ({ value: v, label: t(`showroom.${prefix}${v}` as DashKey) }));
  return (
    <form action={run} noValidate className="flex flex-col gap-5">
      <FormMessage message={state.message} ok={state.ok} />
      {id ? <input type="hidden" name="id" value={id} /> : null}
      <FormSection id={`v-listing${s}`} title={t("showroom.sectionListing")}>
        <div className="grid gap-4 sm:grid-cols-3">
          <Select id={`v-listing-in${s}`} name="listing" label={t("showroom.listing")} value={value("listing")} options={opts(SHOWROOM_LISTINGS, "listing_")} error={e.listing} />
          <Select id={`v-condition${s}`} name="condition" label={t("showroom.condition")} value={value("condition")} options={opts(SHOWROOM_CONDITIONS, "condition_")} error={e.condition} />
          <Select id={`v-status${s}`} name="status" label={t("showroom.status")} value={value("status")} options={opts(SHOWROOM_VEHICLE_STATUSES, "status_")} error={e.status} />
        </div>
        <Check name="active" label={t("showroom.active")} checked={checked("active")} />
        <Check name="featured" label={t("showroom.featured")} hint={t("showroom.featuredHint")} checked={checked("featured")} />
      </FormSection>
      <FormSection id={`v-car${s}`} title={t("showroom.sectionCar")}>
        <div className="grid gap-4 sm:grid-cols-3">
          <Field id={`v-make${s}`} label={t("showroom.make")} name="make" defaultValue={value("make")} maxLength={60} error={e.make} required />
          <Field id={`v-model${s}`} label={t("showroom.model")} name="model" defaultValue={value("model")} maxLength={80} error={e.model} required />
          <Field id={`v-year${s}`} label={t("showroom.year")} name="year" inputMode="numeric" defaultValue={value("year")} error={e.year} required />
          <Field id={`v-trim${s}`} label={t("showroom.trim")} name="trim" defaultValue={value("trim")} maxLength={80} hint={t("showroom.trimHint")} error={e.trim} />
          <Select id={`v-body${s}`} name="body" label={t("showroom.body")} value={value("body")} options={opts(SHOWROOM_BODIES, "body_")} error={e.body} />
          <Select id={`v-fuel${s}`} name="fuel" label={t("showroom.fuel")} value={value("fuel")} options={opts(SHOWROOM_FUELS, "fuel_")} error={e.fuel} />
          <Select id={`v-transmission${s}`} name="transmission" label={t("showroom.transmission")} value={value("transmission")} options={opts(SHOWROOM_TRANSMISSIONS, "tr_")} error={e.transmission} />
          <Select id={`v-drive${s}`} name="drive" label={t("showroom.drive")} value={value("drive")} options={[{ value: "", label: t("showroom.driveNone") }, ...opts(SHOWROOM_DRIVES, "drive_")]} error={e.drive} />
          <Field id={`v-mileage${s}`} label={t("showroom.mileage")} name="mileage" inputMode="numeric" defaultValue={value("mileage")} error={e.mileage} />
          <Field id={`v-colour${s}`} label={t("showroom.colour")} name="colour" defaultValue={value("colour")} maxLength={40} error={e.colour} />
          <Field id={`v-engine${s}`} label={t("showroom.engine")} name="engine" defaultValue={value("engine")} maxLength={60} hint={t("showroom.engineHint")} error={e.engine} />
          <Field id={`v-hp${s}`} label={t("showroom.horsepower")} name="horsepower" inputMode="numeric" defaultValue={value("horsepower")} error={e.horsepower} />
          <Field id={`v-seats${s}`} label={t("showroom.seats")} name="seats" inputMode="numeric" defaultValue={value("seats")} error={e.seats} />
          <Field id={`v-doors${s}`} label={t("showroom.doors")} name="doors" inputMode="numeric" defaultValue={value("doors")} error={e.doors} />
          <Field id={`v-reference${s}`} label={t("showroom.reference")} name="reference" defaultValue={value("reference")} maxLength={30} hint={t("showroom.referenceHint")} error={e.reference} />
          <Field id={`v-vin${s}`} label={t("showroom.vin")} name="vin" defaultValue={value("vin")} maxLength={40} hint={t("showroom.vinHint")} error={e.vin} />
        </div>
      </FormSection>
      <FormSection id={`v-price${s}`} title={t("showroom.sectionPrice")}>
        <div className="grid gap-4 sm:grid-cols-3">
          <Field id={`v-price-in${s}`} label={`${t("showroom.price")} (${t("showroom.listing_sale")})`} name="price" inputMode="decimal" defaultValue={value("price")} error={e.price} />
          <Field id={`v-daily${s}`} label={`${t("showroom.daily")} (${t("showroom.listing_rent")})`} name="daily" inputMode="decimal" defaultValue={value("daily")} error={e.daily} />
          <Field id={`v-weekly${s}`} label={`${t("showroom.weekly")} (${t("showroom.listing_rent")})`} name="weekly" inputMode="decimal" defaultValue={value("weekly")} hint={t("showroom.weeklyHint")} error={e.weekly} />
          <Field id={`v-warranty${s}`} label={t("showroom.warranty")} name="warranty" inputMode="numeric" defaultValue={value("warranty")} error={e.warranty} />
        </div>
        <Check name="negotiable" label={t("showroom.negotiable")} checked={checked("negotiable")} />
      </FormSection>
      <FormSection id={`v-about${s}`} title={t("showroom.sectionAbout")}>
        <div className="grid gap-4 sm:grid-cols-2">
          <Area id={`v-description${s}`} name="description" label={t("showroom.description")} value={value("description")} error={e.description} rows={5} />
          <Area id={`v-features${s}`} name="features" label={t("showroom.features")} value={value("features")} hint={t("showroom.featuresHint")} error={e.features} rows={5} />
        </div>
      </FormSection>
      <FormSection id={`v-inspection${s}`} title={t("showroom.sectionInspection")}>
        <Check name="inspected" label={t("showroom.inspected")} checked={checked("inspected")} />
        <div className="grid gap-4 sm:grid-cols-2">
          <Field id={`v-score${s}`} label={t("showroom.inspectionScore")} name="inspectionScore" inputMode="numeric" defaultValue={value("inspectionScore")} error={e.inspectionScore} />
          <Field id={`v-idate${s}`} label={t("showroom.inspectionDate")} name="inspectionDate" type="date" defaultValue={value("inspectionDate")} error={e.inspectionDate} />
          <Area id={`v-parts${s}`} name="inspectionParts" label={t("showroom.inspectionParts")} value={value("inspectionParts")} hint={t("showroom.inspectionPartsHint")} error={e.inspectionParts} rows={5} />
          <Area id={`v-inotes${s}`} name="inspectionNotes" label={t("showroom.inspectionNotes")} value={value("inspectionNotes")} error={e.inspectionNotes} />
        </div>
      </FormSection>
      <FormSection id={`v-photos${s}`} title={t("showroom.photos")}>
        {photos.length ? (
          <div className="flex flex-wrap gap-3">
            {photos.map((p) => (
              <label key={p.id} className="flex flex-col items-center gap-1 text-xs">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.url} alt="" className="h-16 w-24 rounded-lg object-cover" />
                <span className="flex items-center gap-1">
                  <input type="checkbox" name={`removePhoto_${p.id}`} className="h-3.5 w-3.5 accent-midnight" />
                  {t("showroom.removePhoto")}
                </span>
              </label>
            ))}
          </div>
        ) : null}
        <input id={`v-photos-in${s}`} type="file" name="photos" multiple accept="image/png,image/jpeg" className="text-sm" aria-describedby={`v-photos-hint${s}`} />
        <span id={`v-photos-hint${s}`} className="text-xs text-muted">
          {t("showroom.photosHint")}
        </span>
        <FieldError id={`v-photos-error${s}`} error={e.photos} />
      </FormSection>
      <FormActions>
        <SubmitButton className="h-10" pendingText={t("showroom.saving")}>
          {t("showroom.save")}
        </SubmitButton>
      </FormActions>
    </form>
  );
}

export function ShowroomSettingsForm({ values }: { values: Record<string, string> }) {
  const t = useDashT();
  const { state, run, value, checked } = useForm(saveShowroomSettingsAction, values);
  const e = state.errors ?? {};
  const opts = (list: readonly string[], prefix: string) => list.map((v) => ({ value: v, label: t(`showroom.${prefix}${v}` as DashKey) }));
  return (
    <form action={run} noValidate className="flex flex-col gap-5">
      <FormMessage message={state.message} ok={state.ok} />
      <FormSection id="ss-place" title={t("showroom.sectionPlace")}>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field id="ss-name" label={t("showroom.name")} name="name" defaultValue={value("name")} maxLength={120} error={e.name} />
          <Field id="ss-city" label={t("showroom.city")} name="city" defaultValue={value("city")} maxLength={80} error={e.city} />
          <Area id="ss-address" name="address" label={t("showroom.address")} value={value("address")} error={e.address} rows={2} />
          <Field id="ss-lat" label={t("showroom.lat")} name="lat" inputMode="decimal" defaultValue={value("lat")} hint={t("showroom.latHint")} error={e.lat} />
          <Field id="ss-lng" label={t("showroom.lng")} name="lng" inputMode="decimal" defaultValue={value("lng")} error={e.lng} />
          <Field id="ss-phone" label={t("showroom.phone")} name="phone" defaultValue={value("phone")} error={e.phone} />
          <Field id="ss-whatsapp" label={t("showroom.whatsapp")} name="whatsapp" defaultValue={value("whatsapp")} error={e.whatsapp} />
          <Field id="ss-email" label={t("showroom.email")} name="email" type="email" defaultValue={value("email")} error={e.email} />
        </div>
        <CurrencyPicker id="ss-currency" label={t("showroom.currency")} defaultValue={value("currency")} error={e.currency} />
        <TimeZonePicker id="ss-zone" name="timeZone" label={t("showroom.timeZone")} defaultValue={value("timeZone")} error={e.timeZone} />
      </FormSection>
      <FormSection id="ss-hours" title={t("showroom.sectionHours")}>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field id="ss-opens" label={t("showroom.opens")} name="opens" type="time" defaultValue={value("opens")} error={e.opens} />
          <Field id="ss-closes" label={t("showroom.closes")} name="closes" type="time" defaultValue={value("closes")} error={e.closes} />
        </div>
        <fieldset className="m-0 flex flex-wrap gap-4 border-0 p-0">
          <legend className="mb-2 text-sm font-semibold">{t("showroom.closedOn")}</legend>
          {[1, 2, 3, 4, 5, 6, 0].map((d) => (
            <Check key={d} name={`closed_${d}`} label={t(`showroom.day_${d}` as DashKey)} checked={checked(`closed_${d}`)} />
          ))}
        </fieldset>
        <FieldError id="ss-closed-error" error={e.closedDays} />
      </FormSection>
      <FormSection id="ss-ask" title={t("showroom.sectionAsk")}>
        <Check name="inquiries" label={t("showroom.inquiriesOn")} checked={checked("inquiries")} />
        <Check name="sellOn" label={t("showroom.sellOn")} checked={checked("sellOn")} />
        <Field id="ss-sell-note" label={t("showroom.sellNote")} name="sellNote" defaultValue={value("sellNote")} maxLength={300} hint={t("showroom.sellNoteHint")} error={e.sellNote} />
      </FormSection>
      <FormSection id="ss-test" title={t("showroom.sectionTest")}>
        <Check name="testDrivesOn" label={t("showroom.testDrivesOn")} checked={checked("testDrivesOn")} />
        <div className="grid gap-4 sm:grid-cols-2">
          <Field id="ss-test-minutes" label={t("showroom.testMinutes")} name="testMinutes" inputMode="numeric" defaultValue={value("testMinutes")} error={e.testMinutes} />
          <Field id="ss-test-days" label={t("showroom.testDaysAhead")} name="testDaysAhead" inputMode="numeric" defaultValue={value("testDaysAhead")} error={e.testDaysAhead} />
        </div>
        <Field id="ss-test-note" label={t("showroom.testNote")} name="testNote" defaultValue={value("testNote")} maxLength={300} hint={t("showroom.testNoteHint")} error={e.testNote} />
      </FormSection>
      <FormSection id="ss-rent" title={t("showroom.sectionRent")}>
        <Check name="rentalsOn" label={t("showroom.rentalsOn")} checked={checked("rentalsOn")} />
        <div className="grid gap-4 sm:grid-cols-2">
          <Select id="ss-mode" name="paymentMode" label={t("showroom.paymentMode")} value={value("paymentMode")} options={opts(SHOWROOM_PAYMENT_MODES, "pm_")} error={e.paymentMode} />
          <Select id="ss-dkind" name="depositKind" label={t("showroom.depositKind")} value={value("depositKind")} options={opts(SHOWROOM_DEPOSIT_KINDS, "dk_")} error={e.depositKind} />
          <Field id="ss-dpercent" label={t("showroom.depositPercent")} name="depositPercent" inputMode="numeric" defaultValue={value("depositPercent")} error={e.depositPercent} />
          <Field id="ss-damount" label={t("showroom.depositAmount")} name="depositAmount" inputMode="decimal" defaultValue={value("depositAmount")} hint={t("showroom.depositHint")} error={e.depositAmount} />
          <Field id="ss-min" label={t("showroom.minDays")} name="minDays" inputMode="numeric" defaultValue={value("minDays")} error={e.minDays} />
          <Field id="ss-max" label={t("showroom.maxDays")} name="maxDays" inputMode="numeric" defaultValue={value("maxDays")} error={e.maxDays} />
          <Field id="ss-ahead" label={t("showroom.daysAhead")} name="daysAhead" inputMode="numeric" defaultValue={value("daysAhead")} error={e.daysAhead} />
          <Field id="ss-insurance" label={t("showroom.insurance")} name="insurance" inputMode="decimal" defaultValue={value("insurance")} hint={t("showroom.insuranceHint")} error={e.insurance} />
          <Field id="ss-cancel" label={t("showroom.cancelHours")} name="cancelHours" inputMode="numeric" defaultValue={value("cancelHours")} hint={t("showroom.cancelHoursHint")} error={e.cancelHours} />
        </div>
        <Check name="deliveryOn" label={t("showroom.deliveryOn")} checked={checked("deliveryOn")} />
        <Field id="ss-delivery" label={t("showroom.delivery")} name="delivery" inputMode="decimal" defaultValue={value("delivery")} error={e.delivery} />
        <div className="grid gap-4 sm:grid-cols-2">
          <Area id="ss-terms" name="terms" label={t("showroom.terms")} value={value("terms")} hint={t("showroom.termsHint")} error={e.terms} rows={4} />
        </div>
      </FormSection>
      <FormSection id="ss-security" title={t("showroom.sectionSecurity")}>
        <div className="grid gap-4 sm:grid-cols-3">
          <Select id="ss-smode" name="securityMode" label={t("showroom.securityMode")} value={value("securityMode")} options={opts(SHOWROOM_SECURITY_MODES, "sm_")} error={e.securityMode} />
          <Field id="ss-samount" label={t("showroom.securityAmount")} name="securityAmount" inputMode="decimal" defaultValue={value("securityAmount")} error={e.securityAmount} />
          <Field id="ss-sdays" label={t("showroom.securityReturnDays")} name="securityReturnDays" inputMode="numeric" defaultValue={value("securityReturnDays")} error={e.securityReturnDays} />
        </div>
        <p className="m-0 text-sm text-muted">{t("showroom.securityHint")}</p>
      </FormSection>
      <FormSection id="ss-finance" title={t("showroom.sectionFinance")}>
        <Check name="financeOn" label={t("showroom.financeOn")} hint={t("showroom.financeHint")} checked={checked("financeOn")} />
        <div className="grid gap-4 sm:grid-cols-3">
          <Field id="ss-rate" label={t("showroom.financeRate")} name="financeRate" inputMode="decimal" defaultValue={value("financeRate")} error={e.financeRate} />
          <Field id="ss-down" label={t("showroom.financeDown")} name="financeDown" inputMode="numeric" defaultValue={value("financeDown")} error={e.financeDown} />
          <Field id="ss-months" label={t("showroom.financeMonths")} name="financeMonths" defaultValue={value("financeMonths")} hint={t("showroom.financeMonthsHint")} error={e.financeMonths} />
        </div>
      </FormSection>
      <FormActions>
        <SubmitButton className="h-10" pendingText={t("showroom.saving")}>
          {t("showroom.save")}
        </SubmitButton>
      </FormActions>
    </form>
  );
}

/** A car offered: its status, the showroom's offer and a word to the customer. */
export function SellRequestForm({ id, values }: { id: number; values: Record<string, string> }) {
  const t = useDashT();
  const { state, run, value } = useForm(showroomSellAction, values);
  const e = state.errors ?? {};
  return (
    <form action={run} noValidate className="flex flex-col gap-4">
      <FormMessage message={state.message} ok={state.ok} />
      <input type="hidden" name="id" value={id} />
      <Select id="sr-status" name="status" label={t("showroom.status")} value={value("status")} options={SHOWROOM_SELL_STATUSES.map((s) => ({ value: s, label: t(`showroom.sls_${s}` as DashKey) }))} error={e.status} />
      <Field id="sr-offer" label={t("showroom.offer")} name="offer" inputMode="decimal" defaultValue={value("offer")} hint={t("showroom.offerHint")} error={e.offer} />
      <Area id="sr-reply" name="reply" label={t("showroom.reply")} value={value("reply")} error={e.reply} />
      <SubmitButton className="h-10" pendingText={t("showroom.saving")}>
        {t("showroom.save")}
      </SubmitButton>
    </form>
  );
}

/** An inquiry's answer (the customer told), and closing it. */
export function InquiryForm({ id, values, closed }: { id: number; values: Record<string, string>; closed: boolean }) {
  const t = useDashT();
  const { state, run, value } = useForm(showroomInquiryAction, values);
  const e = state.errors ?? {};
  return (
    <form action={run} noValidate className="flex flex-col gap-4">
      <FormMessage message={state.message} ok={state.ok} />
      <input type="hidden" name="id" value={id} />
      <Area id="iq-reply" name="reply" label={t("showroom.answer")} value={value("reply")} error={e.reply} rows={5} />
      <div className="flex flex-wrap gap-2">
        <SubmitButton className="h-10" pendingText={t("showroom.saving")}>
          {t("showroom.sendAnswer")}
        </SubmitButton>
        <button type="submit" name="op" value={closed ? "reopen" : "close"} className={`${btn.secondary} h-10 px-4 text-sm`}>
          {closed ? t("showroom.reopen") : t("showroom.closeInquiry")}
        </button>
      </div>
    </form>
  );
}
