"use client";

import { useActionState, useState } from "react";
import { saveFashionAction, saveTechAction } from "@/app/actions/selling";
import { saveAddonsAction, saveAreasAction, saveBouquetAction, saveCheckoutModeAction, saveDeliveryAction, saveFlashSaleAction, saveGiftsAction, saveOccasionAction, addOccasionAction, saveTemplateAction, saveTitlesAction } from "@/app/actions/selling";
import { Field, FieldError, FormMessage, SubmitButton } from "@/components/form";
import { FormActions } from "@/components/page-kit";
import { TimeZonePicker } from "@/components/time-zone-picker";
import { useDashBrand, useDashT, useKnownText } from "@/components/dashboard-i18n";
import { DefaultSelect } from "@/components/default-select";
import { initialFormState } from "@/lib/forms";
import { keepChoice } from "@/lib/keep-choice";
import { AreasEditor, ProductPicker, SlotList, slotRowsOf, type AreasStart, type CountryChoice, type ProductChoice } from "./pickers";

/** 131 Store › Delivery & offers: its forms. */

/** A platform tag for the gift add-ons, as an example (a tag, not words); 92.14 without our name for a white-labelled agency's client. */
const TAG_EXAMPLE = "yallapp-addon";
const TAG_EXAMPLE_NO_NAME = "app-addon";

function Check({ name, label, hint, defaultChecked, value }: { name: string; label: string; hint?: string; defaultChecked: boolean; value?: string }) {
  return (
    <label className="flex cursor-pointer items-start gap-3">
      <input type="checkbox" name={name} value={value ?? "on"} defaultChecked={defaultChecked} className="mt-1 h-4 w-4 accent-midnight" />
      <span className="flex flex-col gap-0.5">
        <span className="text-[15px] font-semibold">{label}</span>
        {hint ? <span className="text-[13px] text-muted">{hint}</span> : null}
      </span>
    </label>
  );
}

function Radio({ name, value, label, hint, defaultChecked }: { name: string; value: string; label: string; hint: string; defaultChecked: boolean }) {
  return (
    <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-line-soft p-3">
      <input type="radio" name={name} value={value} defaultChecked={defaultChecked} className="mt-1 h-4 w-4 accent-midnight" />
      <span className="flex flex-col gap-0.5">
        <span className="text-[15px] font-semibold">{label}</span>
        <span className="text-[13px] text-muted">{hint}</span>
      </span>
    </label>
  );
}

export function CheckoutModeForm({ mode }: { mode: "standard" | "gift" }) {
  const t = useDashT();
  const [state, action] = useActionState(saveCheckoutModeAction, initialFormState);
  const value = state.values?.checkout ?? mode;
  return (
    <form action={action} className="flex flex-col gap-3" data-checkout-mode="">
      <FormMessage message={state.message} ok={state.ok} />
      <div className="grid gap-3 sm:grid-cols-2">
        <Radio name="checkout" value="standard" label={t("selling.modeStandard")} hint={t("selling.modeStandardHint")} defaultChecked={value !== "gift"} />
        <Radio name="checkout" value="gift" label={t("selling.modeGift")} hint={t("selling.modeGiftHint")} defaultChecked={value === "gift"} />
      </div>
      <div className="flex justify-end">
        <SubmitButton variant="secondary" className="h-10" pendingText={t("common.saving")}>
          {t("common.save")}
        </SubmitButton>
      </div>
    </form>
  );
}

const WEEKDAYS = [0, 1, 2, 3, 4, 5, 6];

export function DeliveryForm({
  values: saved,
  currency,
  weekdays,
  feesNote,
  maxSlots,
}: {
  values: Record<string, string>;
  currency: string;
  weekdays: string[];
  feesNote: string | null;
  /** lib/selling/delivery.ts `DELIVERY_LIMITS.slots`. */
  maxSlots: number;
}) {
  const t = useDashT();
  const [state, action] = useActionState(saveDeliveryAction, initialFormState);
  const v = { ...saved, ...state.values };
  const e = state.errors ?? {};
  return (
    <form action={action} noValidate className="flex flex-col gap-4" data-delivery-form="">
      <FormMessage message={state.message} ok={state.ok} />
      <Check name="enabled" label={t("selling.deliveryOn")} defaultChecked={v.enabled === "on"} />
      <Check name="required" label={t("selling.deliveryRequired")} defaultChecked={v.required === "on"} />
      <div className="grid gap-4 sm:grid-cols-3">
        <Check name="sameDay" label={t("selling.sameDay")} defaultChecked={v.sameDay === "on"} />
        <Field label={t("selling.cutoff")} name="cutoff" placeholder="14:00" dir="ltr" defaultValue={v.cutoff} hint={t("selling.cutoffHint")} error={e.cutoff} small />
        <Check name="nextDay" label={t("selling.nextDay")} hint={t("selling.nextDayHint")} defaultChecked={v.nextDay === "on"} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={t("selling.maxDays")} name="maxDays" inputMode="numeric" defaultValue={v.maxDays} hint={t("selling.maxDaysHint")} error={e.maxDays} small />
        {/* 137 Every time zone: searched by city, zone or offset, the usual ones first. */}
        <TimeZonePicker id="f-timezone" label={t("selling.timezone")} defaultValue={v.timezone} error={e.timezone} size="sm" />
      </div>
      <fieldset className="m-0 flex flex-col gap-2 border-0 p-0">
        <legend className="mb-1 text-sm font-semibold">{t("selling.closedDays")}</legend>
        <div className="flex flex-wrap gap-3">
          {WEEKDAYS.map((d) => (
            <label key={d} className="flex items-center gap-2 text-sm">
              <input type="checkbox" name={`closed${d}`} defaultChecked={v[`closed${d}`] === "on"} className="h-4 w-4 accent-midnight" />
              {weekdays[d]}
            </label>
          ))}
        </div>
        {e.closed ? <p className="m-0 text-sm text-danger">{e.closed}</p> : null}
      </fieldset>
      {/* 132.186 The day's times as rows: several a day (a break between them is two times), never overlapping. */}
      <fieldset className="m-0 flex flex-col gap-2 border-0 p-0">
        <legend className="mb-1 text-sm font-semibold">{t("selling.slots")}</legend>
        <p className="m-0 text-[13px] text-muted">{t("selling.slotsHint")}</p>
        <SlotList initial={slotRowsOf(v, maxSlots)} max={maxSlots} currency={currency} errors={e} submitted={state.values} note={feesNote ?? t("selling.slotFull")} />
      </fieldset>
      <FormActions>
        <SubmitButton className="h-10" pendingText={t("common.saving")}>
          {t("selling.saveDelivery")}
        </SubmitButton>
      </FormActions>
    </form>
  );
}

export function AreasForm({
  values: saved,
  currency,
  countries,
  starters,
  areas,
  hintPoint = { lat: "41.0369", lng: "28.9850" },
}: {
  values: Record<string, string>;
  currency: string;
  /** 175 The example point of the map's fields, in the shop's own city. */
  hintPoint?: { lat: string; lng: string };
  /** 132.186 Every country, the platform's first ones on top. */
  countries: CountryChoice[];
  starters: Record<string, string[]>;
  /** Where it delivers now, as the editor starts. */
  areas: AreasStart;
}) {
  const t = useDashT();
  const [state, action] = useActionState(saveAreasAction, initialFormState);
  const v = { ...saved, ...state.values };
  const e = state.errors ?? {};
  const [mode, setMode] = useState(v.shippingMode || "flat");
  return (
    <form action={action} noValidate className="flex flex-col gap-4" data-areas-form="">
      <FormMessage message={state.message} ok={state.ok} />
      {/* 132.186 Every country or the ones chosen from all of them, each with the owner's own cities right under it. */}
      <AreasEditor start={areas} countries={countries} starters={starters} currency={currency} errors={e} />
      <fieldset className="m-0 flex flex-col gap-2 border-0 p-0">
        <legend className="mb-1 text-sm font-semibold">{t("selling.pricing")}</legend>
        <div className="grid gap-3 sm:grid-cols-3">
          {(["flat", "city", "distance"] as const).map((m) => (
            <label key={m} className="flex cursor-pointer items-start gap-3 rounded-xl border border-line-soft p-3">
              <input type="radio" name="shippingMode" value={m} checked={mode === m} ref={keepChoice} onChange={() => setMode(m)} className="mt-1 h-4 w-4 accent-midnight" />
              <span className="flex flex-col gap-0.5">
                <span className="text-[15px] font-semibold">{t(m === "flat" ? "selling.modeFlat" : m === "city" ? "selling.modeCity" : "selling.modeDistance")}</span>
                <span className="text-[13px] text-muted">{t(m === "flat" ? "selling.modeFlatHint" : m === "city" ? "selling.modeCityHint" : "selling.modeDistanceHint")}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      {mode === "city" ? <Field label={t("selling.otherCity", { currency })} name="otherCity" inputMode="decimal" defaultValue={v.otherCity} hint={t("selling.otherCityHint")} error={e.otherCity} small /> : null}
      {mode === "distance" ? (
        <div className="grid gap-3 sm:grid-cols-3">
          <Field label={t("selling.originLat")} name="originLat" inputMode="decimal" dir="ltr" defaultValue={v.originLat} hint={t("selling.originHint", hintPoint)} error={e.origin} small />
          <Field label={t("selling.originLng")} name="originLng" inputMode="decimal" dir="ltr" defaultValue={v.originLng} small />
          <Field label={t("selling.maxKm")} name="maxKm" inputMode="decimal" defaultValue={v.maxKm} hint={t("selling.maxKmHint")} error={e.maxKm} small />
          <Field label={t("selling.baseFee", { currency })} name="baseFee" inputMode="decimal" defaultValue={v.baseFee} error={e.baseFee} small />
          <Field label={t("selling.perKm", { currency })} name="perKm" inputMode="decimal" defaultValue={v.perKm} error={e.perKm} small />
        </div>
      ) : null}
      <Check name="byWeight" label={t("selling.byWeight")} hint={t("selling.byWeightHint")} defaultChecked={v.byWeight === "on"} />
      <div className="grid gap-3 sm:grid-cols-3">
        <Field label={t("selling.perKg", { currency })} name="perKg" inputMode="decimal" defaultValue={v.perKg} error={e.perKg} small />
        <Field label={t("selling.includedKg")} name="includedKg" inputMode="decimal" defaultValue={v.includedKg} error={e.includedKg} small />
        <Field label={t("selling.minFee", { currency })} name="minFee" inputMode="decimal" defaultValue={v.minFee} hint={t("selling.minFeeHint")} error={e.minFee} small />
      </div>
      <FormActions>
        <SubmitButton className="h-10" pendingText={t("common.saving")}>
          {t("selling.saveAreas")}
        </SubmitButton>
      </FormActions>
    </form>
  );
}

export function GiftsForm({
  values: saved,
  languages = [],
  examples = {},
}: {
  values: Record<string, string>;
  /** 169 The app's other languages, for the beginnings in each. */
  languages?: { code: string; name: string }[];
  /** 169 Yallapp's beginnings as each field's example (code → lines; `main` for the first field). */
  examples?: Record<string, string>;
}) {
  const t = useDashT();
  const [state, action] = useActionState(saveGiftsAction, initialFormState);
  const v = { ...saved, ...state.values };
  const e = state.errors ?? {};
  return (
    <form action={action} noValidate className="flex flex-col gap-4" data-gifts-form="">
      <FormMessage message={state.message} ok={state.ok} />
      <Check name="message" label={t("selling.giftMessage")} defaultChecked={v.message === "on"} />
      <Field label={t("selling.giftLength")} name="maxLength" inputMode="numeric" defaultValue={v.maxLength} error={e.maxLength} small />
      <div className="flex flex-col gap-1.5">
        <label htmlFor="f-starters" className="text-sm font-semibold">
          {t("selling.starters")}
        </label>
        <textarea id="f-starters" name="starters" rows={3} defaultValue={v.starters} placeholder={examples.main} className="input" />
        <span className="text-xs text-muted">{t("selling.startersHint")}</span>
        {e.starters ? <p className="m-0 text-sm text-danger">{e.starters}</p> : null}
      </div>
      {/* 169 The beginnings in the app's other languages; empty: the ones above. */}
      {languages.map((l) => (
        <div key={l.code} className="flex flex-col gap-1.5">
          <label htmlFor={`f-starters-${l.code}`} className="text-sm font-semibold">
            {t("selling.startersIn", { language: l.name })}
          </label>
          <textarea id={`f-starters-${l.code}`} name={`starters_${l.code}`} rows={3} defaultValue={v[`starters_${l.code}`]} placeholder={examples[l.code]} dir={l.code === "ar" ? "rtl" : "auto"} lang={l.code} className="input" />
          <span className="text-xs text-muted">{t("selling.startersInHint")}</span>
          {e[`starters_${l.code}`] ? <p className="m-0 text-sm text-danger">{e[`starters_${l.code}`]}</p> : null}
        </div>
      ))}
      <Check name="recipient" label={t("selling.recipient")} defaultChecked={v.recipient === "on"} />
      <Check name="anonymous" label={t("selling.anonymous")} defaultChecked={v.anonymous === "on"} />
      <div className="flex justify-end">
        <SubmitButton variant="secondary" className="h-10" pendingText={t("common.saving")}>
          {t("selling.saveGifts")}
        </SubmitButton>
      </div>
    </form>
  );
}

export function FlashSaleForm({
  sale,
  currency,
  zone,
  products,
  categories,
  platform,
  languages = [],
}: {
  sale?: { id: number; values: Record<string, string> };
  currency: string;
  zone: string;
  /** The shop's own products (checkboxes with their pictures and prices); null: a platform's, by number. */
  products: ProductChoice[] | null;
  categories: { id: number; name: string }[];
  platform: string | null;
  /** 131 The app's other languages, for the title in each. */
  languages?: { code: string; name: string }[];
}) {
  const t = useDashT();
  const [state, action] = useActionState(saveFlashSaleAction, initialFormState);
  const v = { ...(sale?.values ?? {}), ...(state.values ?? {}) };
  const e = state.errors ?? {};
  const chosen = new Set((v.productIds ?? "").split(",").filter(Boolean));
  const f = (name: string) => `f-flash-${sale ? `${sale.id}-` : ""}${name}`;
  return (
    <form action={action} noValidate className="flex flex-col gap-4" key={!sale && state.ok ? state.message : "flash"} data-flash-form="">
      <FormMessage message={state.message} ok={state.ok} />
      {sale ? <input type="hidden" name="id" value={sale.id} /> : null}
      <Field label={t("selling.flashName")} id={f("title")} name="title" maxLength={80} defaultValue={v.title} hint={t("selling.flashNameHint")} error={e.title} />
      {/* 131 Its title in the app's other languages; empty: the name above. */}
      {languages.map((l) => (
        <Field key={l.code} label={t("selling.flashNameIn", { language: l.name })} id={f(`title-${l.code}`)} name={`title_${l.code}`} maxLength={40} defaultValue={v[`title_${l.code}`]} small />
      ))}
      {e.titles ? <p className="m-0 text-sm text-danger">{e.titles}</p> : null}
      {products ? (
        <ProductPicker products={products} chosen={chosen} legend={t("selling.flashProducts")} />
      ) : (
        <Field label={t("selling.flashProductIds")} id={f("ids")} name="productIds" dir="ltr" defaultValue={v.productIds} hint={t("selling.flashProductIdsHint")} small />
      )}
      {e.productIds ? <p className="m-0 text-sm text-danger">{e.productIds}</p> : null}
      {categories.length ? (
        <div className="flex flex-col gap-1.5">
          <label htmlFor={f("category")} className="text-sm font-semibold">
            {t("selling.flashCategory")}
          </label>
          <DefaultSelect id={f("category")} name="categoryId" defaultValue={v.categoryId ?? ""} className="input input-sm">
            <option value="">{t("selling.countryNone")}</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </DefaultSelect>
        </div>
      ) : null}
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <label htmlFor={f("kind")} className="text-sm font-semibold">
            {t("selling.flashKind")}
          </label>
          <DefaultSelect id={f("kind")} name="kind" defaultValue={v.kind ?? "percent"} className="input input-sm">
            <option value="percent">{t("selling.flashPercent")}</option>
            <option value="price">{t("selling.flashPrice", { currency })}</option>
          </DefaultSelect>
        </div>
        <Field label={t("selling.flashValue")} id={f("value")} name="value" inputMode="decimal" defaultValue={v.value} error={e.value} small />
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <Field label={t("selling.flashStarts")} id={f("starts")} name="startsAt" type="datetime-local" defaultValue={v.startsAt} hint={t("selling.flashTimezone", { zone })} error={e.startsAt} small />
        <Field label={t("selling.flashEnds")} id={f("ends")} name="endsAt" type="datetime-local" defaultValue={v.endsAt} error={e.endsAt} small />
        <Field label={t("selling.flashLimit")} id={f("limit")} name="limit" inputMode="numeric" defaultValue={v.limit} hint={t("selling.flashLimitHint")} error={e.limit} small />
      </div>
      {platform ? (
        <Field label={t("selling.platformCode", { platform })} id={f("code")} name="platformCode" dir="ltr" defaultValue={v.platformCode} hint={t("selling.platformCodeHint", { platform })} error={e.platformCode} small />
      ) : null}
      <FormActions>
        <SubmitButton className="h-10" pendingText={t("common.saving")}>
          {t("selling.saveFlash")}
        </SubmitButton>
      </FormActions>
    </form>
  );
}

export function OccasionForm({ occasion, languages }: { occasion?: { id: number; names: Record<string, string> }; languages: string[] }) {
  const t = useDashT();
  const [state, action] = useActionState(occasion ? saveOccasionAction : addOccasionAction, initialFormState);
  const v = state.values ?? {};
  return (
    <form action={action} noValidate className="flex flex-col gap-3" key={!occasion && state.ok ? state.message : "occasion"} data-occasion-form="">
      <FormMessage message={state.message} ok={state.ok} />
      {occasion ? <input type="hidden" name="id" value={occasion.id} /> : null}
      <div className="grid gap-3 sm:grid-cols-3">
        {languages.map((lang) => (
          <Field key={lang} label={t("selling.occasionName", { lang: lang.toUpperCase() })} name={`name_${lang}`} maxLength={40} defaultValue={v[`name_${lang}`] ?? occasion?.names[lang] ?? ""} error={state.errors?.name} small />
        ))}
      </div>
      <div className="flex justify-end">
        <SubmitButton variant="secondary" className="h-9 px-3.5 text-sm" pendingText={t("common.saving")}>
          {occasion ? t("selling.saveOccasion") : t("selling.addOccasion")}
        </SubmitButton>
      </div>
    </form>
  );
}

export function TemplateForm({ occasionId, template, languages }: { occasionId: number; template?: { id: string; texts: Record<string, string> }; languages: string[] }) {
  const t = useDashT();
  const [state, action] = useActionState(saveTemplateAction, initialFormState);
  const v = state.values ?? {};
  return (
    <form action={action} noValidate className="flex flex-col gap-3" key={!template && state.ok ? state.message : "template"} data-template-form="">
      <FormMessage message={state.message} ok={state.ok} />
      <input type="hidden" name="occasionId" value={occasionId} />
      {template ? <input type="hidden" name="templateId" value={template.id} /> : null}
      {languages.map((lang) => (
        <div key={lang} className="flex flex-col gap-1.5">
          <label htmlFor={`f-text-${occasionId}-${template?.id ?? "new"}-${lang}`} className="text-sm font-semibold">
            {t("selling.messageText", { lang: lang.toUpperCase() })}
          </label>
          <textarea
            id={`f-text-${occasionId}-${template?.id ?? "new"}-${lang}`}
            name={`text_${lang}`}
            rows={2}
            maxLength={500}
            dir={lang === "ar" ? "rtl" : "auto"}
            defaultValue={v[`text_${lang}`] ?? template?.texts[lang] ?? ""}
            className="input"
          />
          {state.errors?.[`text_${lang}`] ? <p className="m-0 text-sm text-danger">{state.errors[`text_${lang}`]}</p> : null}
        </div>
      ))}
      <span className="text-xs text-muted">{t("selling.messageHint")}</span>
      <div className="flex justify-end">
        <SubmitButton variant="secondary" className="h-9 px-3.5 text-sm" pendingText={t("common.saving")}>
          {template ? t("selling.saveMessage") : t("selling.addMessage")}
        </SubmitButton>
      </div>
    </form>
  );
}

/** 131 A connected platform's gift add-ons: its product numbers, a category, a tag, and what they go with. */
export function AddonsForm({ values: saved, tags, platform }: { values: Record<string, string>; tags: boolean; platform: string }) {
  const t = useDashT();
  const whiteLabel = useDashBrand() !== null;
  const [state, action] = useActionState(saveAddonsAction, initialFormState);
  const v = { ...saved, ...state.values };
  const e = state.errors ?? {};
  const [offer, setOffer] = useState(v.offerWith || "all");
  return (
    <form action={action} noValidate className="flex flex-col gap-4" data-addons-form="">
      <FormMessage message={state.message} ok={state.ok} />
      <Field label={t("selling.addonIds", { platform })} name="addonProductIds" dir="ltr" defaultValue={v.addonProductIds} hint={t("selling.addonIdsHint")} small />
      <Field label={t("selling.addonCategory", { platform })} name="addonCategoryId" dir="ltr" inputMode="numeric" defaultValue={v.addonCategoryId} hint={t("selling.addonCategoryHint")} error={e.addonCategoryId} small />
      {tags ? <Field label={t("selling.addonTag", { platform })} name="addonTag" dir="ltr" maxLength={40} defaultValue={v.addonTag} placeholder={whiteLabel ? TAG_EXAMPLE_NO_NAME : TAG_EXAMPLE} hint={t("selling.addonTagHint", { platform })} error={e.addonTag} small /> : null}
      <fieldset className="m-0 flex flex-col gap-2 border-0 p-0">
        <legend className="mb-1.5 text-sm font-semibold">{t("shop.addonOfferWith")}</legend>
        {(["all", "categories", "products"] as const).map((k) => (
          <label key={k} className="flex cursor-pointer items-center gap-2 text-sm">
            <input type="radio" name="offerWith" value={k} checked={offer === k} ref={keepChoice} onChange={() => setOffer(k)} className="h-4 w-4 accent-midnight" />
            {t(k === "all" ? "shop.addonWithAll" : k === "categories" ? "shop.addonWithCategories" : "shop.addonWithProducts")}
          </label>
        ))}
        {offer === "categories" ? <Field label={t("selling.addonOfferCategories", { platform })} name="offerCategoryIds" dir="ltr" defaultValue={v.offerCategoryIds} small /> : null}
        {offer === "products" ? <Field label={t("selling.addonOfferProducts", { platform })} name="offerProductIds" dir="ltr" defaultValue={v.offerProductIds} small /> : null}
        {e.addonFor ? <p className="m-0 text-sm text-danger">{e.addonFor}</p> : null}
      </fieldset>
      <div className="flex justify-end">
        <SubmitButton variant="secondary" className="h-10" pendingText={t("common.saving")}>
          {t("selling.saveAddons")}
        </SubmitButton>
      </div>
    </form>
  );
}

/** 131 The titles of the add-ons, the card and the delivery picker, in each of the app's languages. */
export function TitlesForm({ values: saved, languages }: { values: Record<string, string>; languages: { code: string; name: string }[] }) {
  const t = useDashT();
  const [state, action] = useActionState(saveTitlesAction, initialFormState);
  const v = { ...saved, ...state.values };
  const e = state.errors ?? {};
  const parts = [
    { key: "addons", label: t("selling.titleAddons") },
    { key: "card", label: t("selling.titleCard") },
    { key: "delivery", label: t("selling.titleDelivery") },
  ];
  return (
    <form action={action} noValidate className="flex flex-col gap-4" data-titles-form="">
      <FormMessage message={state.message} ok={state.ok} />
      {parts.map((part) => (
        <fieldset key={part.key} className="m-0 flex flex-col gap-2 border-0 p-0">
          <legend className="mb-1 text-sm font-semibold">{part.label}</legend>
          <div className="grid gap-3 sm:grid-cols-3">
            {languages.map((l) => (
              <Field key={l.code} label={l.name} name={`${part.key}_${l.code}`} maxLength={40} defaultValue={v[`${part.key}_${l.code}`]} placeholder={t("selling.titlePlaceholder")} small />
            ))}
          </div>
        </fieldset>
      ))}
      {e.titles ? <p className="m-0 text-sm text-danger">{e.titles}</p> : null}
      <div className="flex justify-end">
        <SubmitButton variant="secondary" className="h-10" pendingText={t("common.saving")}>
          {t("selling.saveTitles")}
        </SubmitButton>
      </div>
    </form>
  );
}

/** 162 A choice Build your bouquet offers: a category, or a gift add-on with its picture and price. */
export type BouquetChoice = { id: number; name: string; image?: string | null; price?: string };

/**
 * 162 Build your bouquet: on or off; the flowers' category; the wraps (gift
 * add-ons ticked, or a category); the cards (add-ons ticked); whether the
 * wrap and the card may be left out; the least and most stems. A connected
 * platform's categories and products by their numbers there.
 */
export function BouquetForm({ values: saved, categories, addons, platform }: { values: Record<string, string>; categories: BouquetChoice[] | null; addons: BouquetChoice[] | null; platform: string | null }) {
  const t = useDashT();
  const [state, action] = useActionState(saveBouquetAction, initialFormState);
  const v = { ...saved, ...state.values };
  const e = state.errors ?? {};
  const [on, setOn] = useState(v.bouquet === "on");
  const [from, setFrom] = useState(v.wrapsFrom === "category" ? "category" : "addons");
  const ticked = (name: string, id: number) => (v[name] ?? "").split(/[\s,]+/).includes(String(id));
  const category = (name: string, label: string, error?: string) =>
    categories ? (
      <label className="flex flex-col gap-1.5 text-sm font-semibold">
        {label}
        <DefaultSelect name={name} defaultValue={v[name] ?? ""} className="input input-sm font-normal" aria-invalid={error ? true : undefined} data-bouquet-select={name}>
          <option value="">{t("selling.bouquetChoose")}</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </DefaultSelect>
        <FieldError id={`f-${name}-error`} error={error} />
      </label>
    ) : (
      <Field label={label} name={name} dir="ltr" inputMode="numeric" defaultValue={v[name]} error={error} small />
    );
  const addonList = (name: string, label: string, hint: string | null, error?: string) =>
    addons ? (
      <fieldset className="m-0 flex flex-col gap-2 border-0 p-0" data-bouquet-addons={name}>
        <legend className="mb-1 text-sm font-semibold">{label}</legend>
        {hint ? <span className="text-[13px] text-muted">{hint}</span> : null}
        {addons.length ? (
          <div className="grid gap-2 sm:grid-cols-2">
            {addons.map((a) => (
              <label key={a.id} className="flex cursor-pointer items-center gap-3 rounded-xl border border-line-soft p-2.5">
                <input type="checkbox" name={name} value={a.id} defaultChecked={ticked(name, a.id)} className="h-4 w-4 accent-midnight" />
                {a.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={a.image} alt="" width={36} height={36} className="h-9 w-9 rounded-lg object-cover" />
                ) : (
                  <span aria-hidden="true" className="material-symbols-rounded flex h-9 w-9 items-center justify-center rounded-lg bg-(--sp-soft) text-[20px]">
                    {/* i18n-ok: an icon's name */ "redeem"}
                  </span>
                )}
                <span className="flex min-w-0 flex-col">
                  <span className="truncate text-[14px] font-semibold" dir="auto">
                    {a.name}
                  </span>
                  {a.price ? <span className="text-[12.5px] text-muted tabular-nums">{a.price}</span> : null}
                </span>
              </label>
            ))}
          </div>
        ) : (
          <p className="m-0 text-[13px] text-muted">{t("selling.bouquetNoAddons")}</p>
        )}
        <FieldError id={`f-${name}-error`} error={error} />
      </fieldset>
    ) : null;
  return (
    <form action={action} noValidate className="flex flex-col gap-4" data-bouquet-form="">
      <FormMessage message={state.message} ok={state.ok} />
      <label className="flex cursor-pointer items-start gap-3">
        {/* Not controlled: the form's reset after a save (React's form action) puts it back to what was sent, as the other boxes. */}
        <input type="checkbox" name="bouquet" value="on" defaultChecked={v.bouquet === "on"} onChange={(ev) => setOn(ev.target.checked)} className="mt-1 h-4 w-4 accent-midnight" />
        <span className="flex flex-col gap-0.5">
          <span className="text-[15px] font-semibold">{t("selling.bouquetOn")}</span>
          <span className="text-[13px] text-muted">{t("selling.bouquetOnHint")}</span>
        </span>
      </label>
      <div className={`flex flex-col gap-4 ${on ? "" : "hidden"}`}>
        <div className="flex flex-col gap-1">
          {category("flowersCategoryId", platform ? t("selling.bouquetFlowersPlatform", { platform }) : t("selling.bouquetFlowers"), e.flowersCategoryId)}
          <span className="text-[13px] text-muted">{t("selling.bouquetFlowersHint")}</span>
        </div>
        <fieldset className="m-0 flex flex-col gap-2 border-0 p-0">
          <legend className="mb-1.5 text-sm font-semibold">{t("selling.bouquetWraps")}</legend>
          {(["addons", "category"] as const).map((k) => (
            <label key={k} className="flex cursor-pointer items-center gap-2 text-sm">
              <input type="radio" name="wrapsFrom" value={k} defaultChecked={(v.wrapsFrom === "category" ? "category" : "addons") === k} onChange={() => setFrom(k)} className="h-4 w-4 accent-midnight" />
              {t(k === "addons" ? "selling.bouquetWrapsAddons" : "selling.bouquetWrapsCategory")}
            </label>
          ))}
        </fieldset>
        {from === "addons"
          ? (addonList("wrapIds", t("selling.bouquetWraps"), null, e.wrapIds) ?? (
              <Field label={t("selling.bouquetWrapsPlatform", { platform: platform ?? "" })} name="wrapIdsText" dir="ltr" defaultValue={v.wrapIdsText ?? v.wrapIds} error={e.wrapIds} small />
            ))
          : category("wrapsCategoryId", platform ? t("selling.bouquetWrapsCategoryPlatform", { platform }) : t("selling.bouquetWrapsCategoryField"), e.wrapsCategoryId)}
        {addonList("cardIds", t("selling.bouquetCards"), t("selling.bouquetCardsHint")) ?? (
          <Field label={t("selling.bouquetCardsPlatform", { platform: platform ?? "" })} name="cardIdsText" dir="ltr" defaultValue={v.cardIdsText ?? v.cardIds} hint={t("selling.bouquetCardsHint")} small />
        )}
        <Check name="wrapOptional" label={t("selling.bouquetWrapOptional")} hint={t("selling.bouquetWrapOptionalHint")} defaultChecked={v.wrapOptional === "on"} />
        <Check name="cardOptional" label={t("selling.bouquetCardOptional")} hint={t("selling.bouquetCardOptionalHint")} defaultChecked={v.cardOptional === "on"} />
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label={t("selling.bouquetMinStems")} name="minStems" type="number" inputMode="numeric" min={1} max={99} dir="ltr" defaultValue={v.minStems} hint={t("selling.bouquetStemsHint")} error={e.minStems} small />
          <Field label={t("selling.bouquetMaxStems")} name="maxStems" type="number" inputMode="numeric" min={1} max={99} dir="ltr" defaultValue={v.maxStems} error={e.maxStems} small />
        </div>
      </div>
      <div className="flex justify-end">
        <SubmitButton variant="secondary" className="h-10" pendingText={t("common.saving")}>
          {t("selling.saveBouquet")}
        </SubmitButton>
      </div>
    </form>
  );
}

/**
 * 208 A clothes shop's parts: the size chart (rows of cells separated by |,
 * its first line the titles, its titles in the app's other languages) and
 * "Complete the look" on every product's page.
 */
export function FashionForm({ values: saved, langs }: { values: Record<string, string>; langs: { code: string; name: string }[] }) {
  const t = useDashT();
  const [state, action] = useActionState(saveFashionAction, initialFormState);
  const v = { ...saved, ...state.values };
  const e = state.errors ?? {};
  return (
    <form action={action} noValidate className="flex flex-col gap-4" data-fashion-form="">
      <FormMessage message={state.message} ok={state.ok} />
      <label className="flex flex-col gap-1.5 text-sm font-semibold">
        {t("shopTypes.fashionChart")}
        <textarea name="fashionChart" rows={7} dir="ltr" defaultValue={v.fashionChart ?? ""} aria-invalid={e.fashionChart ? true : undefined} aria-describedby="f-fashionChart-hint" className="input min-h-[150px] py-2 font-mono text-[13px] font-normal" />
        <span id="f-fashionChart-hint" className="text-[13px] font-normal text-muted">
          {t("shopTypes.fashionChartHint")}
        </span>
        <FieldError id="f-fashionChart-error" error={e.fashionChart} />
      </label>
      <fieldset className="m-0 flex flex-wrap gap-4 border-0 p-0">
        <legend className="mb-1.5 text-sm font-semibold">{t("shopTypes.fashionUnit")}</legend>
        {(["cm", "in"] as const).map((unit) => (
          <label key={unit} className="flex cursor-pointer items-center gap-2 text-sm">
            <input type="radio" name="fashionUnit" value={unit} defaultChecked={(v.fashionUnit === "in" ? "in" : "cm") === unit} className="h-4 w-4 accent-midnight" />
            {t(unit === "cm" ? "shopTypes.fashionCm" : "shopTypes.fashionIn")}
          </label>
        ))}
      </fieldset>
      {langs.map((l) => (
        <Field key={l.code} label={t("shopTypes.fashionTitlesIn", { language: l.name })} name={`fashionTitles_${l.code}`} dir={l.code === "ar" ? "rtl" : "ltr"} defaultValue={v[`fashionTitles_${l.code}`]} hint={t("shopTypes.fashionTitlesHint")} error={e[`fashionTitles_${l.code}`]} small />
      ))}
      <Check name="completeLook" label={t("shopTypes.fashionLook")} hint={t("shopTypes.fashionLookHint")} defaultChecked={v.completeLook === "on"} />
      <div className="flex justify-end">
        <SubmitButton variant="secondary" className="h-10" pendingText={t("common.saving")}>
          {t("shopTypes.fashionSave")}
        </SubmitButton>
      </div>
    </form>
  );
}

/**
 * 211 An electronics shop's parts: the category of matching accessories,
 * trade-in (the devices taken, each storage's top price, each condition's
 * share) and Build your PC (a category for each part, which may be skipped).
 */
export function TechForm({ values: saved, categories, currency }: { values: Record<string, string>; categories: { id: number; name: string }[]; currency: string }) {
  const t = useDashT();
  const known = useKnownText();
  const [state, action] = useActionState(saveTechAction, initialFormState);
  const v = { ...saved, ...state.values };
  const e = Object.fromEntries(Object.entries(state.errors ?? {}).map(([k, m]) => [k, known(m)]));
  const select = (name: string, label: string, hint?: string) => (
    <label className="flex flex-col gap-1.5 text-sm font-semibold">
      {label}
      <DefaultSelect name={name} defaultValue={v[name] ?? ""} aria-invalid={e[name] ? true : undefined} className="input h-10 font-normal">
        <option value="">{t("tech.none")}</option>
        {categories.map((c) => (
          <option key={c.id} value={c.id}>
            {c.name}
          </option>
        ))}
      </DefaultSelect>
      {hint ? <span className="text-[13px] font-normal text-muted">{hint}</span> : null}
      <FieldError id={`f-${name}-error`} error={e[name]} />
    </label>
  );
  const parts = ["cpu", "board", "ram", "gpu", "storage", "cooler", "psu", "case"] as const;
  const grades = ["like_new", "good", "fair", "broken"] as const;
  return (
    <form action={action} noValidate className="flex flex-col gap-5" data-tech-form="">
      <FormMessage message={state.message} ok={state.ok} />
      {select("accessoriesCategory", t("tech.accessories"), t("tech.accessoriesHint"))}
      <fieldset className="m-0 flex flex-col gap-3 border-0 p-0">
        <legend className="mb-1.5 text-base font-bold">{t("tech.tradeIn")}</legend>
        <label className="flex flex-col gap-1.5 text-sm font-semibold">
          {t("tech.tradeInModels")} ({currency})
          <textarea name="tradeInModels" rows={5} dir="ltr" defaultValue={v.tradeInModels ?? ""} aria-invalid={e.tradeInModels ? true : undefined} aria-describedby="f-tradeInModels-hint" className="input min-h-[110px] py-2 font-mono text-[13px] font-normal" />
          <span id="f-tradeInModels-hint" className="text-[13px] font-normal text-muted">
            {t("tech.tradeInModelsHint")}
          </span>
          <FieldError id="f-tradeInModels-error" error={e.tradeInModels} />
        </label>
        <span className="text-sm font-semibold">{t("tech.grades")}</span>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {grades.map((g) => (
            <Field key={g} label={t(`tech.grade_${g}`)} name={`grade_${g}`} type="number" min={0} max={100} defaultValue={v[`grade_${g}`]} small />
          ))}
        </div>
        <FieldError id="f-grades-error" error={e.grade_like_new} />
      </fieldset>
      <fieldset className="m-0 flex flex-col gap-3 border-0 p-0">
        <legend className="mb-1.5 text-base font-bold">{t("tech.pcBuilder")}</legend>
        <span className="text-[13px] text-muted">{t("tech.pcBuilderHint")}</span>
        <div className="grid gap-3 sm:grid-cols-2">
          {parts.map((part) => (
            <div key={part} className="flex flex-col gap-1.5">
              {select(`part_${part}`, t(`tech.part_${part}`))}
              <Check name={`optional_${part}`} label={t("tech.optional")} defaultChecked={v[`optional_${part}`] === "on"} />
            </div>
          ))}
        </div>
      </fieldset>
      <div className="flex justify-end">
        <SubmitButton variant="secondary" className="h-10" pendingText={t("common.saving")}>
          {t("tech.save")}
        </SubmitButton>
      </div>
    </form>
  );
}
