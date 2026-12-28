"use client";

import { CurrencyPicker } from "@/components/currency-picker";
import { TimeZonePicker } from "@/components/time-zone-picker";
import { useActionState, useState, type ReactNode } from "react";
import { saveDeliveryServiceAction, saveDeliverySettingsAction } from "@/app/actions/delivery";
import { Field, FieldError, FormMessage, SubmitButton } from "@/components/form";
import { Notice } from "@/components/ui";
import { Icon } from "@/components/icon";
import { useDashT } from "@/components/dashboard-i18n";
import { FormActions, FormSection } from "@/components/page-kit";
import { OnTabs, TabPanel } from "@/components/page-tabs";
import { initialFormState } from "@/lib/forms";

export interface SettingsFormValues {
  currency: string;
  pricing: string;
  fixed: string;
  base: string;
  perKm: string;
  min: string;
  maxKm: string;
  zones: string;
  cash: boolean;
  card: boolean;
  tracking: string;
  assignment: string;
  /** 104.6 The courier app's own name, and its name when none is given. */
  courierAppName: string;
  courierAppNameDefault: string;
  /** 104.6 Whether the courier iPhone app's Firebase file is in. */
  courierFirebaseIos: boolean;
  /** 136 In Yallapp's Firebase: its file is Yallapp's, none to upload. */
  yallappFirebase?: boolean;
  /** 112.3 The courier app's own icon, if it has one. */
  courierIconUrl: string | null;
  /** 104.8.3 Where the couriers work: their own app ("own") or Yallapp Courier. */
  couriersWork: string;
  /** 302.10 What a courier is paid per delivery (`CourierPay`). */
  courierPay: string;
  courierPayFixed: string;
  courierPayPercent: string;
  courierPayBase: string;
  courierPayPerKm: string;
}

/** 104.8.3 Yallapp Courier, offered to delivery companies: the company's name and the app's store links once published. */
export interface HubOffer {
  company: string;
  play: string | null;
  appStore: string | null;
}

/**
 * 112.3 The couriers' or drivers' own app, which every delivery, food, ride
 * and taxi company has: what it is, the plan's note when the plan hasn't
 * got it, the change for companies whose couriers worked in the customers'
 * app, then its name, icon and iPhone Firebase file.
 */
export function SecondAppFields({
  title,
  text,
  off,
  before,
  name,
  icon,
  plist,
  errors,
}: {
  title: string;
  text: string;
  /** Shown when the plan doesn't have the second app. */
  off: ReactNode | null;
  /** Shown to companies whose couriers or drivers worked in the customers' app. */
  before: string | null;
  name: { field: string; label: string; hint: string; value: string; placeholder?: string };
  icon: { field: string; label: string; hint: string; saved: string; remove: string; url: string | null };
  /** 136 Null in Yallapp's Firebase: Yallapp makes the file, nothing to upload. */
  plist: { field: string; label: string; hint: string } | null;
  errors?: Record<string, string>;
}) {
  const t = useDashT();
  return (
    <section className="flex flex-col gap-4 border-t border-line-soft pt-5" data-second-app>
      <div className="flex flex-col gap-1">
        <h3 className="m-0 text-[17px] font-bold">{title}</h3>
        <p className="m-0 text-sm leading-relaxed text-ink-4">{text}</p>
      </div>
      {off ? (
        <Notice tone="warn" icon="info">
          {off}
        </Notice>
      ) : null}
      {before ? (
        <Notice icon="devices" role="status">
          {before}
        </Notice>
      ) : null}
      <div className="flex max-w-[420px] flex-col gap-4">
        <Field label={name.label} name={name.field} maxLength={30} defaultValue={name.value} placeholder={name.placeholder} hint={name.hint} error={errors?.[name.field]} />
        <div className="flex flex-col gap-1.5">
          <label htmlFor={`f-${icon.field}`} className="text-sm font-semibold">
            {icon.label}
          </label>
          <div className="flex items-center gap-3">
            {icon.url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={icon.url} alt="" width={48} height={48} className="h-12 w-12 rounded-xl border border-line object-cover" />
            ) : null}
            <input id={`f-${icon.field}`} type="file" name={icon.field} accept="image/png" className="min-w-0 text-sm" aria-describedby={`f-${icon.field}-hint f-${icon.field}-error`} />
          </div>
          <span id={`f-${icon.field}-hint`} className="text-[13px] text-muted">
            {icon.url ? icon.saved : icon.hint}
          </span>
          {icon.url ? (
            <label className="flex cursor-pointer items-center gap-2 text-sm">
              <input type="checkbox" name={`remove${icon.field[0]!.toUpperCase()}${icon.field.slice(1)}`} className="h-4 w-4 accent-midnight" />
              {icon.remove}
            </label>
          ) : null}
          <FieldError id={`f-${icon.field}-error`} error={errors?.[icon.field]} />
        </div>
        {plist ? (
          <div className="flex flex-col gap-1.5">
            <label htmlFor={`f-${plist.field}`} className="text-sm font-semibold">
              {plist.label}
            </label>
            <input id={`f-${plist.field}`} type="file" name={plist.field} accept=".plist,application/xml,text/xml" className="text-sm" />
            <span className="text-[13px] text-muted">{plist.hint}</span>
            <FieldError id={`f-${plist.field}-error`} error={errors?.[plist.field]} />
          </div>
        ) : (
          <p className="m-0 flex gap-2 text-sm leading-relaxed text-ink-4">
            <Icon name="notifications" size={20} className="text-muted" />
            <span>{t("delivery.secondAppYallapp")}</span>
          </p>
        )}
      </div>
    </section>
  );
}

export function Choices({
  legend,
  name,
  value,
  onChange,
  options,
  error,
}: {
  legend: string;
  name: string;
  value: string;
  onChange?: (value: string) => void;
  options: { value: string; label: string; hint: string; disabled?: boolean; extra?: ReactNode }[];
  error?: string;
}) {
  return (
    <fieldset className="m-0 flex flex-col gap-3 border-0 p-0">
      <legend className="mb-1 text-[15px] font-bold">{legend}</legend>
      {options.map((o) => (
        <label key={o.value} className={`flex items-start gap-3 ${o.disabled ? "cursor-not-allowed opacity-60" : "cursor-pointer"}`}>
          <input
            type="radio"
            name={name}
            value={o.value}
            defaultChecked={value === o.value}
            disabled={o.disabled}
            onChange={() => onChange?.(o.value)}
            className="mt-1 h-4 w-4 accent-midnight"
          />
          <span className="flex flex-col gap-0.5">
            <span className="text-[15px] font-semibold">{o.label}</span>
            <span className="text-[13px] text-muted">{o.hint}</span>
            {o.extra}
          </span>
        </label>
      ))}
      <FieldError id={`f-${name}-error`} error={error} />
    </fieldset>
  );
}

/** 105.1 A food company's own settings. */
export interface FoodSettingsValues {
  cuisines: string;
  foodCourierJob: string;
  timezone: string;
}

/** 104 How the company prices, takes payment, follows parcels, gives out jobs and (112.3) its couriers' app. 105.1 A food company's too, with its cuisines, when a courier gets an order and its time zone. */
export function DeliverySettingsForm({
  settings,
  bundleAllowed,
  bundleOff,
  before,
  food,
  hub,
}: {
  settings: SettingsFormValues;
  /** 135.1 Any ISO 4217 currency now: the picker lists them all. */
  currencies?: readonly string[];
  bundleAllowed: boolean;
  /** Shown under the second app when the plan doesn't have it. */
  bundleOff: ReactNode;
  /** 112.3 The couriers worked in the customers' app until now. */
  before: boolean;
  food?: FoodSettingsValues;
  /** 104.8.3 Delivery companies may choose Yallapp Courier instead of their own courier app. */
  hub?: HubOffer | null;
}) {
  const t = useDashT();
  const [state, action] = useActionState(saveDeliverySettingsAction, initialFormState);
  const value = (key: Exclude<keyof SettingsFormValues, "cash" | "card" | "courierFirebaseIos" | "courierIconUrl" | "yallappFirebase">) => state.values?.[key] ?? settings[key];
  const [work, setWork] = useState(value("couriersWork"));
  const [pay, setPay] = useState(value("courierPay"));
  const onHub = Boolean(hub) && work === "yallapp_courier";
  const checked = (key: "cash" | "card") => (state.values ? state.values[key] === "on" : settings[key]);
  const [pricing, setPricing] = useState(value("pricing"));
  const [currency, setCurrency] = useState(value("currency"));
  const money = (key: "delivery.fixed" | "delivery.base" | "delivery.perKm" | "delivery.min" | "delivery.courierPayAmount" | "delivery.courierPayBase" | "delivery.courierPayPerKm") => t(key, { currency });
  return (
    <form action={action} noValidate className="flex flex-col gap-6">
      <FormMessage message={state.message} ok={state.ok} />
      {/* The page kit: the form in parts; 132.20 in the page's tabs (Prices, Tracking and jobs, Food orders). */}
      <TabPanel tab="prices">
        <FormSection id="f-delivery-pricing" title={t("delivery.pricing")} description={t("delivery.pricingHint")}>
          {/* 135.3 Any currency: searched by name, code or sign, the usual ones first. */}
          <CurrencyPicker id="f-currency" label={t("delivery.currency")} defaultValue={currency} onChange={setCurrency} error={state.errors?.currency} />
          <Choices
            legend={t("delivery.pricingMode")}
            name="pricing"
            value={pricing}
            onChange={setPricing}
            error={state.errors?.pricing}
            options={[
              { value: "fixed", label: t("delivery.modeFixed"), hint: t("delivery.modeFixedHint") },
              { value: "distance", label: t("delivery.modeDistance"), hint: t("delivery.modeDistanceHint") },
              { value: "zone", label: t("delivery.modeZone"), hint: t("delivery.modeZoneHint") },
            ]}
          />
          <div className={pricing === "fixed" ? "grid gap-4 sm:grid-cols-2" : "hidden"}>
            <Field label={money("delivery.fixed")} name="fixed" inputMode="decimal" defaultValue={value("fixed")} error={state.errors?.fixed} />
          </div>
          <div className={pricing === "distance" ? "grid gap-4 sm:grid-cols-2" : "hidden"}>
            <Field label={money("delivery.base")} name="base" inputMode="decimal" defaultValue={value("base")} error={state.errors?.base} />
            <Field label={money("delivery.perKm")} name="perKm" inputMode="decimal" defaultValue={value("perKm")} error={state.errors?.perKm} />
            <Field label={money("delivery.min")} name="min" inputMode="decimal" defaultValue={value("min")} error={state.errors?.min} hint={t("delivery.minHint")} />
            <Field label={t("delivery.maxKm")} name="maxKm" inputMode="decimal" defaultValue={value("maxKm")} error={state.errors?.maxKm} hint={t("delivery.maxKmHint")} />
          </div>
          <div className={pricing === "zone" ? "flex flex-col gap-1.5" : "hidden"}>
            <label htmlFor="f-zones" className="text-sm font-semibold">
              {t("delivery.zones")}
            </label>
            <textarea id="f-zones" name="zones" rows={6} maxLength={6000} defaultValue={value("zones")} className="input min-h-28 py-3" aria-describedby="f-zones-hint f-zones-error" />
            <span id="f-zones-hint" className="text-[13px] text-muted">
              {t("delivery.zonesHint")}
            </span>
            <FieldError id="f-zones-error" error={state.errors?.zones} />
          </div>
        </FormSection>

        <FormSection id="f-delivery-paying" title={t("delivery.paying")}>
          {(
            [
              ["cash", t("delivery.payCash"), t("delivery.payCashHint")],
              ["card", t("delivery.payCard"), t("delivery.payCardHint")],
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
          <FieldError id="f-cash-error" error={state.errors?.cash} />
        </FormSection>
      </TabPanel>

      <TabPanel tab="jobs">
        <FormSection id="f-delivery-jobs" title={t("delivery.formJobs")} description={t("delivery.formJobsHint")}>
          <Choices
            legend={t("delivery.tracking")}
            name="tracking"
            value={value("tracking")}
            error={state.errors?.tracking}
            options={[
              { value: "stages", label: t("delivery.trackStages"), hint: t("delivery.trackStagesHint") },
              { value: "live", label: t("delivery.trackLive"), hint: t("delivery.trackLiveHint") },
            ]}
          />
          <Choices
            legend={t("delivery.assignment")}
            name="assignment"
            value={value("assignment")}
            error={state.errors?.assignment}
            options={[
              { value: "dispatch", label: t("delivery.assignDispatch"), hint: t("delivery.assignDispatchHint") },
              { value: "open", label: t("delivery.assignOpen"), hint: t("delivery.assignOpenHint") },
            ]}
          />
        </FormSection>

        {hub ? (
          <section className="flex flex-col gap-4 border-t border-line-soft pt-5" data-couriers-work>
            <Choices
              legend={t("delivery.couriersWork")}
              name="couriersWork"
              value={work}
              onChange={setWork}
              options={[
                { value: "own", label: t("delivery.workOwn", { name: value("courierAppName") || settings.courierAppNameDefault }), hint: t("delivery.workOwnHint") },
                { value: "yallapp_courier", label: t("delivery.workHub"), hint: t("delivery.workHubHint") },
              ]}
            />
            {onHub ? (
              <Notice icon="two_wheeler" role="status">
                <span className="flex flex-col gap-2">
                  <span>{t("delivery.hubSteps", { company: hub.company })}</span>
                  {hub.play || hub.appStore ? (
                    <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
                      {t("delivery.hubGet")}
                      {hub.play ? (
                        <a href={hub.play} target="_blank" rel="noopener noreferrer" className="font-semibold">
                          {t("delivery.hubPlay")}
                        </a>
                      ) : null}
                      {hub.appStore ? (
                        <a href={hub.appStore} target="_blank" rel="noopener noreferrer" className="font-semibold">
                          {t("delivery.hubAppStore")}
                        </a>
                      ) : null}
                    </span>
                  ) : null}
                </span>
              </Notice>
            ) : null}
          </section>
        ) : null}

        {/* 302.10 Shown by Yallapp Courier; hidden, not removed, for a company with its own courier app. */}
        {hub ? (
          <section className={onHub ? "flex flex-col gap-4 border-t border-line-soft pt-5" : "hidden"} data-courier-pay>
            <div className="flex flex-col gap-1">
              <h3 className="m-0 text-[17px] font-bold">{t("delivery.courierPay")}</h3>
              <p className="m-0 text-sm leading-relaxed text-ink-4">{t("delivery.courierPayHint")}</p>
            </div>
            <Choices
              legend={t("delivery.courierPayMode")}
              name="courierPay"
              value={pay}
              onChange={setPay}
              options={[
                { value: "none", label: t("delivery.courierPayNone"), hint: t("delivery.courierPayNoneHint") },
                { value: "fixed", label: t("delivery.courierPayFixed"), hint: t("delivery.courierPayFixedHint") },
                { value: "percent", label: t("delivery.courierPayPercent"), hint: t("delivery.courierPayPercentHint") },
                { value: "distance", label: t("delivery.courierPayDistance"), hint: t("delivery.courierPayDistanceHint") },
              ]}
            />
            <div className={pay === "fixed" ? "grid gap-4 sm:grid-cols-2" : "hidden"}>
              <Field label={money("delivery.courierPayAmount")} name="courierPayFixed" inputMode="decimal" defaultValue={value("courierPayFixed")} error={state.errors?.courierPayFixed} />
            </div>
            <div className={pay === "percent" ? "grid gap-4 sm:grid-cols-2" : "hidden"}>
              <Field label={t("delivery.courierPayShare")} name="courierPayPercent" inputMode="decimal" defaultValue={value("courierPayPercent")} error={state.errors?.courierPayPercent} />
            </div>
            <div className={pay === "distance" ? "grid gap-4 sm:grid-cols-2" : "hidden"}>
              <Field label={money("delivery.courierPayBase")} name="courierPayBase" inputMode="decimal" defaultValue={value("courierPayBase")} error={state.errors?.courierPayBase} hint={t("delivery.courierPayDistanceNote")} />
              <Field label={money("delivery.courierPayPerKm")} name="courierPayPerKm" inputMode="decimal" defaultValue={value("courierPayPerKm")} error={state.errors?.courierPayPerKm} />
            </div>
          </section>
        ) : null}

        {/* 104.8.3 Hidden, not removed, on Yallapp Courier: the courier app's name stays as saved. */}
        <div hidden={onHub}>
          <SecondAppFields
            title={t("delivery.courierApp")}
            text={t("delivery.courierAppText", { name: value("courierAppName") || settings.courierAppNameDefault })}
            off={bundleAllowed ? null : bundleOff}
            before={before ? t("delivery.courierAppBefore", { name: value("courierAppName") || settings.courierAppNameDefault }) : null}
            name={{ field: "courierAppName", label: t("delivery.courierAppName"), hint: t("delivery.courierAppNameHint", { name: settings.courierAppNameDefault }), value: value("courierAppName"), placeholder: settings.courierAppNameDefault }}
            icon={{ field: "courierIcon", label: t("delivery.courierIcon"), hint: t("delivery.courierIconHint"), saved: t("delivery.courierIconSaved"), remove: t("delivery.courierIconRemove"), url: settings.courierIconUrl }}
            plist={settings.yallappFirebase ? null : { field: "courierFirebaseIos", label: t("delivery.courierFirebaseIos"), hint: t(settings.courierFirebaseIos ? "delivery.courierFirebaseIosSaved" : "delivery.courierFirebaseIosHint") }}
            errors={state.errors}
          />
        </div>
      </TabPanel>

      {food ? (
        <TabPanel tab="food">
          <section className="flex flex-col gap-5">
            <h3 className="m-0 text-[17px] font-bold">{t("food.foodSettings")}</h3>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="f-cuisines" className="text-sm font-semibold">
                {t("food.cuisinesText")}
              </label>
              <textarea id="f-cuisines" name="cuisines" rows={5} maxLength={2000} defaultValue={state.values?.cuisines ?? food.cuisines} className="input min-h-24 py-3" aria-describedby="f-cuisines-hint f-cuisines-error" />
              <span id="f-cuisines-hint" className="text-[13px] text-muted">
                {t("food.cuisinesTextHint")}
              </span>
              <FieldError id="f-cuisines-error" error={state.errors?.cuisines} />
            </div>
            <Choices
              legend={t("food.courierJob_legend")}
              name="foodCourierJob"
              value={state.values?.foodCourierJob ?? food.foodCourierJob}
              error={state.errors?.foodCourierJob}
              options={[
                { value: "accepted", label: t("food.courierJob_accepted"), hint: t("food.courierJob_acceptedHint") },
                { value: "ready", label: t("food.courierJob_ready"), hint: t("food.courierJob_readyHint") },
              ]}
            />
            {/* 137 Every time zone: searched by city, zone or offset, the usual ones first. */}
            <TimeZonePicker id="f-timezone" label={t("food.timezone")} defaultValue={state.values?.timezone ?? food.timezone} error={state.errors?.timezone} className="max-w-[560px]" />
          </section>
        </TabPanel>
      ) : null}

      <OnTabs tabs={["prices", "jobs", "food"]}>
        <FormActions>
          <SubmitButton className="h-11" pendingText={t("common.saving")}>
            {t("delivery.saveSettings")}
          </SubmitButton>
        </FormActions>
      </OnTabs>
    </form>
  );
}

export interface ServiceFormValues {
  id: number | null;
  name: string;
  description: string;
  extra: string;
  eta: string;
  active: boolean;
  imageUrl: string | null;
}

/** 104 A service customers choose when they send a parcel. */
export function ServiceForm({ service, currency }: { service: ServiceFormValues; currency: string }) {
  const t = useDashT();
  const [state, action] = useActionState(saveDeliveryServiceAction, initialFormState);
  const value = (key: "name" | "description" | "extra" | "eta") => state.values?.[key] ?? service[key];
  const suffix = service.id ? `-${service.id}` : "-new";
  return (
    <form action={action} noValidate encType="multipart/form-data" className="flex flex-col gap-4">
      <FormMessage message={state.message} ok={state.ok} />
      {service.id ? <input type="hidden" name="id" value={service.id} /> : null}
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id={`f-name${suffix}`} label={t("delivery.serviceName")} name="name" defaultValue={value("name")} maxLength={80} error={state.errors?.name} required />
        <Field id={`f-extra${suffix}`} label={t("delivery.extra", { currency })} name="extra" inputMode="decimal" defaultValue={value("extra")} error={state.errors?.extra} hint={t("delivery.extraHint")} />
        <Field id={`f-eta${suffix}`} label={t("delivery.eta")} name="eta" defaultValue={value("eta")} maxLength={60} error={state.errors?.eta} hint={t("delivery.etaHint")} />
        <Field id={`f-description${suffix}`} label={t("delivery.serviceDescription")} name="description" defaultValue={value("description")} maxLength={300} error={state.errors?.description} />
      </div>
      <div className="flex flex-col gap-1.5">
        <label htmlFor={`f-image${suffix}`} className="text-sm font-semibold">
          {t("delivery.picture")}
        </label>
        {service.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element -- the service's picture, served by our own asset route
          <img src={service.imageUrl} alt="" className="h-20 w-28 rounded-lg object-cover" />
        ) : null}
        <input id={`f-image${suffix}`} name="image" type="file" accept="image/png,image/jpeg" className="text-sm" aria-describedby={`f-image${suffix}-hint`} />
        <span id={`f-image${suffix}-hint`} className="text-[13px] text-muted">
          {t("delivery.pictureHint")}
        </span>
        <FieldError id={`f-image${suffix}-error`} error={state.errors?.image} />
        {service.imageUrl ? (
          <label className="flex cursor-pointer items-center gap-2 text-[15px]">
            <input type="checkbox" name="removeImage" className="h-4 w-4 accent-midnight" />
            {t("delivery.removePicture")}
          </label>
        ) : null}
      </div>
      <label className="flex cursor-pointer items-center gap-2 text-[15px] font-semibold">
        <input type="checkbox" name="active" defaultChecked={state.values ? state.values.active === "on" : service.active} className="h-4 w-4 accent-midnight" />
        {t("delivery.activeService")}
      </label>
      <FormActions>
        <SubmitButton className="h-10" pendingText={t("common.saving")}>
          {t("delivery.saveService")}
        </SubmitButton>
      </FormActions>
    </form>
  );
}

/**
 * The "Add a service" box, open while there are no services. Once opened it
 * stays open across the page's refresh after an add, so the form's message
 * stays in view.
 */
export function AddServiceBox({ title, open, children }: { title: string; open: boolean; children: ReactNode }) {
  const [shown, setShown] = useState(open);
  return (
    <details className="rounded-xl border border-line p-4" open={shown} onToggle={(e) => setShown(e.currentTarget.open)}>
      <summary className="cursor-pointer text-[15px] font-bold">{title}</summary>
      <div className="pt-3">{children}</div>
    </details>
  );
}
