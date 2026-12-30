"use client";

import type { detailsFormText } from "@/lib/catalog/details";
import { parsePrice } from "@/lib/catalog/money";
import { PRODUCT_BADGES, PRODUCT_INFO_KINDS } from "@/lib/data/types";
import type { DashKey } from "@/i18n/dashboard";
import type { ProductTranslations } from "@/lib/data/types";
import { useActionState, useState, type ReactNode } from "react";
import {
  addCouponAction,
  updateCouponAction,
  addCategoryAction,
  saveFulfilmentAction,
  saveProductAction,
  saveShopSettingsAction,
  saveCustomerCurrenciesAction,
  saveLoyaltyAction,
  saveManualPaymentsAction,
} from "@/app/actions/catalog";
import { Field, FieldError, FormMessage, SubmitButton } from "@/components/form";
import { CurrencyPicker } from "@/components/currency-picker";
import { TimeZonePicker } from "@/components/time-zone-picker";
import { RatesAttribution } from "@/components/rates-attribution";
import { Icon } from "@/components/icon";
import { btn } from "@/components/ui";
import { KitWayRow, KitWaySwitch } from "@/components/studio-page/way-row";
import { FormActions, FormSection } from "@/components/page-kit";
import { initialFormState } from "@/lib/forms";
import { keepChoice } from "@/lib/keep-choice";
import { MediaImagesPicker } from "@/components/media-picker";
import { useDashLang, useDashT, useKnownText } from "@/components/dashboard-i18n";
import { DefaultSelect } from "@/components/default-select";
import { formatDate } from "@/i18n/format";
import { richText } from "@/i18n/rich";

export interface ProductFormValues {
  id: number | null;
  name: string;
  description: string;
  price: string;
  salePrice: string;
  stock: string;
  sku: string;
  /** 131 Its weight in kg, as typed; missing: none. */
  weight?: string;
  /** 210 Its width, depth and height in cm and the days it takes to make, as typed; missing: none. */
  width?: string;
  depth?: string;
  height?: string;
  makeMin?: string;
  makeMax?: string;
  /** 211 Its specifications, one per line ("Storage: 256 GB"); missing: none. */
  specs?: string;
  /** 131 Sold only as a gift add-on, and what it's offered with. */
  addon?: boolean;
  addonOfferWith?: "all" | "categories" | "products";
  addonCategoryIds?: number[];
  addonProductIds?: number[];
  categoryIds: number[];
  images: { id: string; url: string }[];
  digital: boolean;
  featured: boolean;
  active: boolean;
  /** 26 The option groups as the editor keeps them (prices as typed). */
  optionGroups: EditorGroup[];
  /** 91.5 The variations as the editor keeps them (prices as typed). */
  variants: EditorVariants;
  /** 209 Its details as the form shows them (lib/catalog/details.ts detailsFormText); missing: none. */
  details?: ReturnType<typeof detailsFormText>;
  /** 212 Its words in the app's other languages, and its brand. */
  translations?: ProductTranslations | null;
  brand?: string;
  /** 289 The boutique that sells it; null or missing: the store's own. */
  vendorId?: number | null;
}

/** 91.5 Variations in the editor: attributes with their values typed as a list, and the combinations sold. */
export interface EditorVariants {
  attributes: { name: string; values: string }[];
  items: { id?: number; values: string[]; price: string; sale: string; stock: string; sku: string; active: boolean }[];
}

const splitValues = (text: string) => [...new Set(text.split(",").map((v) => v.replace(/\s+/g, " ").trim()).filter(Boolean))];
/** 317 A price in cents, read as the product's own is (the currency's digits: "1.250" is a KWD price); empty: null; anything else is sent as typed for the server to refuse. */
const cents = (text: string, currency: string): number | null | string => (text.trim() === "" ? null : (parsePrice(text, currency) ?? text.trim()));
const whole = (text: string): number | null | string => (text.trim() === "" ? null : /^\d{1,7}$/.test(text.trim()) ? Number(text.trim()) : text.trim());

/** 91.5 The variations of a shop's product (not a restaurant's): Size and Colour, and each combination's price and stock. */
export function VariantsEditor({ initial, currency, error }: { initial: EditorVariants; currency: string; error?: string }) {
  const t = useDashT();
  const [attributes, setAttributes] = useState(initial.attributes);
  const [items, setItems] = useState(initial.items);
  const lists = attributes.map((a) => splitValues(a.values));
  const named = attributes.filter((a, i) => a.name.trim() && lists[i]!.length > 0);
  const combos = named.length
    ? lists.filter((_, i) => attributes[i]!.name.trim() && lists[i]!.length > 0).reduce<string[][]>((acc, values) => acc.flatMap((p) => values.map((v) => [...p, v])), [[]])
    : [];
  const live = items.filter((item) => item.values.length === named.length && combos.some((c) => c.join("\u0000") === item.values.join("\u0000")));
  const missing = combos.filter((c) => !live.some((item) => item.values.join("\u0000") === c.join("\u0000")));
  const payload = {
    attributes: attributes.map((a) => ({ name: a.name, values: splitValues(a.values) })),
    items: live.map((i) => ({ id: i.id, values: i.values, priceCents: cents(i.price, currency), salePriceCents: cents(i.sale, currency), stock: whole(i.stock), sku: i.sku, active: i.active })),
  };
  const update = (k: number, patch: Partial<EditorVariants["items"][number]>) => setItems((all) => all.map((x) => (x === live[k] ? { ...x, ...patch } : x)));
  return (
    <fieldset className="m-0 flex flex-col gap-3 border-0 p-0" aria-describedby="f-variants-hint">
      <legend className="mb-1.5 text-sm font-semibold">{t("shop.variants")}</legend>
      <input type="hidden" name="variants" value={named.length ? JSON.stringify(payload) : ""} />
      <span id="f-variants-hint" className="text-[13px] text-muted">
        {t("shop.variantsHint")}
      </span>
      {attributes.map((a, i) => (
        <div key={i} className="grid gap-3 sm:grid-cols-[160px_1fr_auto]">
          <input
            className="input input-sm"
            value={a.name}
            maxLength={40}
            placeholder={t("shop.variantNamePlaceholder")}
            aria-label={t("shop.variantNameAria", { n: i + 1 })}
            onChange={(e) => setAttributes((all) => all.map((x, j) => (j === i ? { ...x, name: e.target.value } : x)))}
          />
          <input
            className="input input-sm"
            value={a.values}
            placeholder={t("shop.variantValuesPlaceholder")}
            aria-label={t("shop.variantValuesAria", { n: i + 1 })}
            onChange={(e) => setAttributes((all) => all.map((x, j) => (j === i ? { ...x, values: e.target.value } : x)))}
          />
          <button
            type="button"
            className="cursor-pointer border-0 bg-transparent p-1 text-sm font-semibold text-danger"
            onClick={() => setAttributes((all) => all.filter((_, j) => j !== i))}
          >
            {t("shop.variantRemove")}
          </button>
        </div>
      ))}
      <div className="flex flex-wrap gap-2">
        {attributes.length < 3 ? (
          <button type="button" className={`${btn.secondary} h-9 px-3 text-sm`} onClick={() => setAttributes((all) => [...all, { name: "", values: "" }])}>
            {t("shop.variantAdd")}
          </button>
        ) : null}
        {missing.length ? (
          <button
            type="button"
            className={`${btn.secondary} h-9 px-3 text-sm`}
            onClick={() => setItems((all) => [...all, ...missing.map((values) => ({ values, price: "", sale: "", stock: "", sku: "", active: true }))])}
          >
            {t("shop.variantAddCombinations", { count: missing.length })}
          </button>
        ) : null}
      </div>
      {live.length ? (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[620px] border-collapse text-sm">
            <thead>
              <tr className="text-left text-muted">
                <th className="py-1.5 pr-2 font-semibold">{t("shop.variantCombination")}</th>
                <th className="py-1.5 pr-2 font-semibold">{t("shop.variantPrice", { currency })}</th>
                <th className="py-1.5 pr-2 font-semibold">{t("shop.variantSale", { currency })}</th>
                <th className="py-1.5 pr-2 font-semibold">{t("shop.stock")}</th>
                <th className="py-1.5 pr-2 font-semibold">{t("shop.sku")}</th>
                <th className="py-1.5 font-semibold">{t("shop.variantOn")}</th>
              </tr>
            </thead>
            <tbody>
              {live.map((item, k) => {
                const label = item.values.join(", ");
                return (
                  <tr key={label} className="border-t border-line-soft" data-variant={label}>
                    <td className="py-1.5 pr-2 font-semibold">{label}</td>
                    <td className="py-1.5 pr-2">
                      <input className="input input-sm w-[110px]" inputMode="decimal" value={item.price} placeholder={t("shop.variantSamePrice")} aria-label={t("shop.variantPriceAria", { variant: label })} onChange={(e) => update(k, { price: e.target.value })} />
                    </td>
                    <td className="py-1.5 pr-2">
                      <input className="input input-sm w-[110px]" inputMode="decimal" value={item.sale} aria-label={t("shop.variantSaleAria", { variant: label })} onChange={(e) => update(k, { sale: e.target.value })} />
                    </td>
                    <td className="py-1.5 pr-2">
                      <input className="input input-sm w-[90px]" inputMode="numeric" value={item.stock} aria-label={t("shop.variantStockAria", { variant: label })} onChange={(e) => update(k, { stock: e.target.value })} />
                    </td>
                    <td className="py-1.5 pr-2">
                      <input className="input input-sm w-[120px]" value={item.sku} maxLength={64} aria-label={t("shop.variantSkuAria", { variant: label })} onChange={(e) => update(k, { sku: e.target.value })} />
                    </td>
                    <td className="py-1.5">
                      <input type="checkbox" className="h-4 w-4 accent-midnight" checked={item.active} aria-label={t("shop.variantOnAria", { variant: label })} onChange={(e) => update(k, { active: e.target.checked })} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : null}
      <FieldError id="f-variants-error" error={error} />
    </fieldset>
  );
}

/** 26 One option group in the editor; `id`s are kept so carts still match after an edit. */
export interface EditorGroup {
  id?: string;
  name: string;
  min: string;
  max: string;
  options: { id?: string; name: string; price: string; weight?: string }[];
}

export function Check({ name, label, hint, defaultChecked }: { name: string; label: string; hint: string; defaultChecked: boolean }) {
  return (
    <label className="flex cursor-pointer items-start gap-3">
      <input type="checkbox" name={name} defaultChecked={defaultChecked} className="mt-1 h-4 w-4 accent-midnight" />
      <span className="flex flex-col gap-0.5">
        <span className="text-[15px] font-semibold">{label}</span>
        <span className="text-[13px] text-muted">{hint}</span>
      </span>
    </label>
  );
}

/**
 * 209 More about it: its facts, its parts in its words (ingredients, how to
 * use it, safety, materials, care, what's in the box), its badges, expiry,
 * ages and swatches (lib/catalog/details.ts).
 */
export function DetailsFields({ product, errors }: { product: ProductFormValues; errors: Record<string, string | undefined> }) {
  const t = useDashT();
  const d = product.details;
  const area = "min-h-[88px] rounded-xl border border-line bg-white px-3 py-2 text-[15px]";
  return (
    <div className="flex flex-col gap-4" data-details-fields="">
      <label className="flex flex-col gap-1.5">
        <span className="text-sm font-semibold">{t("shopTypes.detailsFacts")}</span>
        <textarea name="detailFacts" defaultValue={d?.facts ?? ""} rows={3} className={area} aria-describedby="f-detailFacts-hint" />
        <span id="f-detailFacts-hint" className="text-[13px] text-muted">
          {t("shopTypes.detailsFactsHint")}
        </span>
        <FieldError id="f-detailFacts-error" error={errors.detailFacts} />
      </label>
      {PRODUCT_INFO_KINDS.map((kind) => (
        <label key={kind} className="flex flex-col gap-1.5">
          <span className="text-sm font-semibold">{t(`shopTypes.detailsInfo_${kind}` as DashKey)}</span>
          <textarea name={`detailInfo_${kind}`} defaultValue={d?.info[kind] ?? ""} rows={2} maxLength={2000} className={area} />
        </label>
      ))}
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-1.5 text-sm font-semibold">{t("shopTypes.detailsBadges")}</legend>
        <div className="flex flex-wrap gap-2">
          {PRODUCT_BADGES.map((b) => (
            <label key={b} className="flex cursor-pointer items-center gap-2 rounded-full border border-line py-1.5 ps-2.5 pe-3.5 text-sm has-[:checked]:border-midnight has-[:checked]:bg-sand">
              <input type="checkbox" name={`detailBadge_${b}`} defaultChecked={d?.badges.has(b) ?? false} className="h-4 w-4 accent-midnight" />
              {t(`shopTypes.detailsBadge_${b}` as DashKey)}
            </label>
          ))}
        </div>
      </fieldset>
      <div className="grid gap-3 sm:grid-cols-3">
        <Field label={t("shopTypes.detailsExpiry")} name="detailExpiry" defaultValue={d?.expiry ?? ""} hint={t("shopTypes.detailsExpiryHint")} error={errors.detailExpiry} dir="ltr" placeholder="2027-06" />
        <Field label={t("shopTypes.detailsAgeMin")} name="detailAgeMin" inputMode="numeric" defaultValue={d?.ageMin ?? ""} hint={t("shopTypes.detailsAgeHint")} error={errors.detailAge} dir="ltr" />
        <Field label={t("shopTypes.detailsAgeMax")} name="detailAgeMax" inputMode="numeric" defaultValue={d?.ageMax ?? ""} dir="ltr" />
      </div>
      <label className="flex flex-col gap-1.5">
        <span className="text-sm font-semibold">{t("shopTypes.detailsSwatches")}</span>
        <textarea name="detailSwatches" defaultValue={d?.swatches ?? ""} rows={3} dir="ltr" className={area} aria-describedby="f-detailSwatches-hint" />
        <span id="f-detailSwatches-hint" className="text-[13px] text-muted">
          {t("shopTypes.detailsSwatchesHint")}
        </span>
        <FieldError id="f-detailSwatches-error" error={errors.detailSwatches} />
      </label>
      {/* 311 Each colour's own photo. */}
      <label className="flex flex-col gap-1.5">
        <span className="text-sm font-semibold">{t("shopTypes.detailsValuePhotos")}</span>
        <textarea name="detailValuePhotos" defaultValue={d?.valuePhotos ?? ""} rows={3} dir="ltr" className={area} aria-describedby="f-detailValuePhotos-hint" />
        <span id="f-detailValuePhotos-hint" className="text-[13px] text-muted">
          {t("shopTypes.detailsValuePhotosHint")}
        </span>
        <FieldError id="f-detailValuePhotos-error" error={errors.detailValuePhotos} />
      </label>
      {/* 311 The weight each size is for. */}
      <label className="flex flex-col gap-1.5">
        <span className="text-sm font-semibold">{t("shopTypes.detailsSizeWeights")}</span>
        <textarea name="detailSizeWeights" defaultValue={d?.sizeWeights ?? ""} rows={3} dir="ltr" className={area} aria-describedby="f-detailSizeWeights-hint" />
        <span id="f-detailSizeWeights-hint" className="text-[13px] text-muted">
          {t("shopTypes.detailsSizeWeightsHint")}
        </span>
        <FieldError id="f-detailSizeWeights-error" error={errors.detailSizeWeights} />
      </label>
    </div>
  );
}

/** 131 "Sell only as an add-on (gift extra)" and what it's offered with. */
export function AddonFields({
  product,
  categories,
  products,
  error,
}: {
  product: ProductFormValues;
  categories: { id: number; name: string }[];
  products: { id: number; name: string }[];
  error?: string;
}) {
  const t = useDashT();
  const [on, setOn] = useState(Boolean(product.addon));
  const [offer, setOffer] = useState(product.addonOfferWith ?? "all");
  const chip = "flex cursor-pointer items-center gap-2 rounded-full border border-line py-1.5 ps-2.5 pe-3.5 text-sm has-[:checked]:border-midnight has-[:checked]:bg-sand";
  return (
    <div className="flex flex-col gap-3" data-addon-fields>
      <label className="flex cursor-pointer items-start gap-3">
        <input type="checkbox" name="addon" checked={on} ref={keepChoice} onChange={(e) => setOn(e.target.checked)} className="mt-1 h-4 w-4 accent-midnight" />
        <span className="flex flex-col gap-0.5">
          <span className="text-[15px] font-semibold">{t("shop.addon")}</span>
          <span className="text-[13px] text-muted">{t("shop.addonHint")}</span>
        </span>
      </label>
      {on ? (
        <fieldset className="m-0 flex flex-col gap-2 border-0 p-0 ps-7">
          <legend className="mb-1.5 text-sm font-semibold">{t("shop.addonOfferWith")}</legend>
          {(["all", "categories", "products"] as const).map((k) => (
            <label key={k} className="flex cursor-pointer items-center gap-2 text-sm">
              <input type="radio" name="addonOfferWith" value={k} checked={offer === k} ref={keepChoice} onChange={() => setOffer(k)} className="h-4 w-4 accent-midnight" />
              {t(k === "all" ? "shop.addonWithAll" : k === "categories" ? "shop.addonWithCategories" : "shop.addonWithProducts")}
            </label>
          ))}
          {offer === "categories" ? (
            <div className="flex flex-wrap gap-2">
              {categories.map((c) => (
                <label key={c.id} className={chip}>
                  <input type="checkbox" name="addonCategoryIds" value={c.id} defaultChecked={product.addonCategoryIds?.includes(c.id)} className="h-4 w-4 accent-midnight" />
                  {c.name}
                </label>
              ))}
            </div>
          ) : null}
          {offer === "products" ? (
            <div className="flex max-h-56 flex-wrap gap-2 overflow-y-auto">
              {products.map((p) => (
                <label key={p.id} className={chip}>
                  <input type="checkbox" name="addonProductIds" value={p.id} defaultChecked={product.addonProductIds?.includes(p.id)} className="h-4 w-4 accent-midnight" />
                  {p.name}
                </label>
              ))}
            </div>
          ) : null}
          <FieldError id="f-addon-error" error={error} />
        </fieldset>
      ) : null}
    </div>
  );
}

export function ProductForm({
  product,
  categories,
  currency,
  words = { add: "Add product", save: "Save product" },
  restaurant = false,
  products = [],
}: {
  product: ProductFormValues;
  categories: { id: number; name: string }[];
  /** 131 The shop's other products, for an add-on offered with some of them. */
  products?: { id: number; name: string }[];
  currency: string;
  /** 26 "Add dish" and "Save dish" for restaurants. */
  words?: { add: string; save: string };
  /** 26 Food is never a digital product. */
  restaurant?: boolean;
}) {
  const t = useDashT();
  const [state, action] = useActionState(saveProductAction, initialFormState);
  const v = (key: keyof ProductFormValues & string, fallback: string) => state.values?.[key] ?? fallback;
  const kind = restaurant ? "restaurant" : "shop";
  return (
    <form action={action} noValidate className="flex flex-col gap-5">
      {product.id !== null ? <input type="hidden" name="id" value={product.id} /> : null}
      <FormMessage message={state.message} ok={state.ok} />
      {/* The page kit: the form in five parts. */}
      <FormSection id="f-product-about" title={t("shop.formAbout", { kind })} description={t("shop.formAboutHint")}>
        <Field label={t("common.name")} name="name" required maxLength={120} defaultValue={v("name", product.name)} error={state.errors?.name} />
        <div className="flex flex-col gap-1.5">
          <label htmlFor="f-description" className="text-sm font-semibold">
            {t("common.description")}
          </label>
          <textarea
            id="f-description"
            name="description"
            rows={5}
            maxLength={5000}
            defaultValue={v("description", product.description)}
            className="input min-h-28 py-3"
            aria-describedby="f-description-hint"
          />
          <span id="f-description-hint" className="text-[13px] text-muted">
            {t("shop.descriptionHint")}
          </span>
          <FieldError id="f-description-error" error={state.errors?.description} />
        </div>
        {categories.length > 0 ? (
          <fieldset className="m-0 flex flex-col gap-2 border-0 p-0">
            <legend className="mb-1.5 text-sm font-semibold">{t("shop.categories")}</legend>
            <div className="flex flex-wrap gap-2">
              {categories.map((c) => (
                <label key={c.id} className="flex cursor-pointer items-center gap-2 rounded-full border border-line py-1.5 ps-2.5 pe-3.5 text-sm has-[:checked]:border-midnight has-[:checked]:bg-sand">
                  <input type="checkbox" name="categoryIds" value={c.id} defaultChecked={product.categoryIds.includes(c.id)} className="h-4 w-4 accent-midnight" />
                  {c.name}
                </label>
              ))}
            </div>
          </fieldset>
        ) : null}
      </FormSection>
      <FormSection id="f-product-price" title={t("shop.formPrice")}>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            label={t("shop.priceIn", { currency })}
            name="price"
            inputMode="decimal"
            required
            defaultValue={v("price", product.price)}
            placeholder="450.00"
            error={state.errors?.price}
          />
          <Field
            label={t("shop.salePriceIn", { currency })}
            name="salePrice"
            inputMode="decimal"
            defaultValue={v("salePrice", product.salePrice)}
            hint={t("shop.saleHint")}
            error={state.errors?.salePrice}
          />
          <Field
            label={t("shop.stock")}
            name="stock"
            inputMode="numeric"
            defaultValue={v("stock", product.stock)}
            hint={t("shop.stockHint")}
            error={state.errors?.stock}
          />
          <Field label={t("shop.sku")} name="sku" maxLength={64} defaultValue={v("sku", product.sku)} hint={t("shop.skuHint")} error={state.errors?.sku} />
          {/* 131 Its weight, for shipping priced by weight. */}
          <Field label={t("shop.weight")} name="weight" inputMode="decimal" defaultValue={v("weight", product.weight ?? "")} hint={t("shop.weightHint")} error={state.errors?.weight} />
        </div>
      </FormSection>
      <FormSection id="f-product-photos" title={t("shop.photos")} description={t("shop.formPhotosHint")}>
        <fieldset className="m-0 flex flex-col gap-2.5 border-0 p-0">
          <legend className="sr-only">{t("shop.photos")}</legend>
          {product.images.length > 0 ? (
            <div className="flex flex-wrap gap-3">
              {product.images.map((image) => (
                <label key={image.id} className="flex flex-col items-center gap-1 text-[13px] text-muted">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={image.url} alt="" className="h-20 w-20 rounded-lg border border-line object-cover" />
                  <span className="flex items-center gap-1">
                    <input type="checkbox" name="removeImage" value={image.id} className="h-3.5 w-3.5 accent-danger" />
                    {t("common.remove")}
                  </span>
                </label>
              ))}
            </div>
          ) : null}
          <input
            type="file"
            name="images"
            multiple
            accept="image/png,image/jpeg"
            className="text-sm"
            aria-label={t("shop.photos")}
            aria-describedby="f-images-hint"
            aria-invalid={state.errors?.images ? true : undefined}
          />
          <span id="f-images-hint" className="text-[13px] text-muted">
            {t("shop.photosHint")}
          </span>
          {/* 51 Or pictures already in the Media library. */}
          <MediaImagesPicker />
          <FieldError id="f-images-error" error={state.errors?.images} />
        </fieldset>
      </FormSection>
      <FormSection id="f-product-options" title={t("shop.formOptions", { kind })} description={t("shop.formOptionsHint", { kind })}>
        <OptionGroupsEditor initial={product.optionGroups} currency={currency} restaurant={restaurant} error={state.errors?.optionGroups} />
        {restaurant ? null : <VariantsEditor initial={product.variants} currency={currency} error={state.errors?.variants} />}
      </FormSection>
      <FormSection id="f-product-show" title={t("shop.formShow")}>
        <div className="flex flex-col gap-3">
          <Check name="active" label={t("shop.show")} hint={t("shop.showHint")} defaultChecked={product.active} />
          <Check name="featured" label={t("shop.featured")} hint={t("shop.featuredHint")} defaultChecked={product.featured} />
          {restaurant ? null : (
            <Check
              name="digital"
              label={t("shop.digital")}
              hint={t("shop.digitalHint")}
              defaultChecked={product.digital}
            />
          )}
          {/* 131 A gift add-on: chocolates, a card, a vase. */}
          {restaurant ? null : <AddonFields product={product} categories={categories} products={products} error={state.errors?.addonFor} />}
        </div>
      </FormSection>
      <FormActions>
        <SubmitButton className="h-11" pendingText={t("common.saving")}>
          {product.id === null ? words.add : words.save}
        </SubmitButton>
      </FormActions>
    </form>
  );
}

const blankOption = () => ({ name: "", price: "" });

/**
 * 26 A product's option groups: each with a name, how many options customers
 * choose (at least and at most) and its options with an extra price. Sent as
 * one JSON field and checked on the server (lib/catalog/options.ts).
 */
export function OptionGroupsEditor({ initial, currency, restaurant, error }: { initial: EditorGroup[]; currency: string; restaurant: boolean; error?: string }) {
  const t = useDashT();
  const sr = { sr: (chunk: string) => <span className="sr-only">{chunk}</span> };
  const [groups, setGroups] = useState<EditorGroup[]>(initial);
  const update = (i: number, patch: Partial<EditorGroup>) => setGroups((all) => all.map((g, j) => (j === i ? { ...g, ...patch } : g)));
  const updateOption = (i: number, k: number, patch: Partial<EditorGroup["options"][number]>) =>
    setGroups((all) => all.map((g, j) => (j === i ? { ...g, options: g.options.map((o, l) => (l === k ? { ...o, ...patch } : o)) } : g)));
  return (
    <fieldset className="m-0 flex flex-col gap-3 border-0 p-0" aria-describedby="f-options-hint">
      <legend className="mb-1.5 text-sm font-semibold">{t("shop.options")}</legend>
      <input type="hidden" name="optionGroups" value={JSON.stringify(groups)} />
      <span id="f-options-hint" className="text-[13px] text-muted">
        {restaurant ? t("shop.optionsHintRestaurant") : t("shop.optionsHintShop")}
      </span>
      {groups.map((group, i) => {
        const n = i + 1;
        return (
          <div key={i} role="group" aria-label={t("shop.groupLabel", { n })} className="flex flex-col gap-3 rounded-xl border border-line p-4">
            <div className="grid gap-3 sm:grid-cols-[1fr_120px_120px]">
              <label className="flex flex-col gap-1.5 text-sm font-semibold">
                {t("shop.groupName")}
                <input
                  className="input input-sm font-normal"
                  value={group.name}
                  maxLength={60}
                  placeholder={t("shop.groupNamePlaceholder")}
                  aria-label={t("shop.groupNameAria", { n })}
                  onChange={(e) => update(i, { name: e.target.value })}
                />
              </label>
              <label className="flex flex-col gap-1.5 text-sm font-semibold">
                {t("shop.atLeast")}
                <input
                  className="input input-sm font-normal"
                  inputMode="numeric"
                  value={group.min}
                  aria-label={t("shop.atLeastAria", { n })}
                  onChange={(e) => update(i, { min: e.target.value })}
                />
              </label>
              <label className="flex flex-col gap-1.5 text-sm font-semibold">
                {t("shop.atMost")}
                <input
                  className="input input-sm font-normal"
                  inputMode="numeric"
                  value={group.max}
                  aria-label={t("shop.atMostAria", { n })}
                  onChange={(e) => update(i, { max: e.target.value })}
                />
              </label>
            </div>
            <ul className="m-0 flex list-none flex-col gap-2 p-0">
              {group.options.map((option, k) => (
                <li key={k} className="flex flex-wrap items-center gap-2">
                  <input
                    className="input input-sm min-w-0 flex-[1_1_180px]"
                    value={option.name}
                    maxLength={60}
                    placeholder={t("shop.optionPlaceholder")}
                    aria-label={t("shop.optionAria", { n, k: k + 1 })}
                    onChange={(e) => updateOption(i, k, { name: e.target.value })}
                  />
                  <input
                    className="input input-sm w-[140px]"
                    inputMode="decimal"
                    value={option.price}
                    placeholder={`+ ${currency}`}
                    aria-label={t("shop.optionPriceAria", { n, k: k + 1 })}
                    onChange={(e) => updateOption(i, k, { price: e.target.value })}
                  />
                  {/* 131 What it adds to the weight. */}
                  <input
                    className="input input-sm w-[100px]"
                    inputMode="decimal"
                    value={option.weight ?? ""}
                    placeholder={t("shop.optionWeightPlaceholder")}
                    aria-label={t("shop.optionWeightAria", { n, k: k + 1 })}
                    onChange={(e) => updateOption(i, k, { weight: e.target.value })}
                  />
                  <button
                    type="button"
                    className="cursor-pointer border-0 bg-transparent p-1 text-sm font-semibold text-danger"
                    onClick={() => update(i, { options: group.options.filter((_, l) => l !== k) })}
                  >
                    {richText(t("shop.removeOption", { n, k: k + 1 }), sr)}
                  </button>
                </li>
              ))}
            </ul>
            <div className="flex flex-wrap gap-2">
              <button type="button" className={`${btn.secondary} h-9 px-3 text-sm`} onClick={() => update(i, { options: [...group.options, blankOption()] })}>
                {richText(t("shop.addOption", { n }), sr)}
              </button>
              <button type="button" className={`${btn.secondary} h-9 px-3 text-sm`} onClick={() => setGroups((all) => all.filter((_, j) => j !== i))}>
                {richText(t("shop.removeGroup", { n }), sr)}
              </button>
            </div>
          </div>
        );
      })}
      <div>
        <button
          type="button"
          className={`${btn.secondary} h-9 px-3 text-sm`}
          onClick={() => setGroups((all) => [...all, { name: "", min: "1", max: "1", options: [blankOption(), blankOption()] }])}
        >
          {t("shop.addGroup")}
        </button>
      </div>
      <FieldError id="f-options-error" error={error} />
    </fieldset>
  );
}

/** Sunday to Saturday: 1 January 2023 was a Sunday. */
const WEEKDAY_DATES = [0, 1, 2, 3, 4, 5, 6].map((d) => new Date(Date.UTC(2023, 0, 1 + d)));

/** 26 A restaurant's pickup and delivery, opening hours and order times. */
export function FulfilmentForm({ current, currency }: { current: Record<string, string>; currency: string }) {
  const t = useDashT();
  const lang = useDashLang();
  const weekdays = WEEKDAY_DATES.map((date) => formatDate(lang, date, { weekday: "long", timeZone: "UTC" }));
  const [state, action] = useActionState(saveFulfilmentAction, initialFormState);
  const v = state.values ?? current;
  const e = state.errors ?? {};
  return (
    <form action={action} noValidate className="flex flex-col gap-5" key={JSON.stringify(v)}>
      <FormMessage message={state.message} ok={state.ok} />
      <div className="flex flex-col gap-3">
        <Check name="pickup" label={t("shop.pickup")} hint={t("shop.pickupHint")} defaultChecked={v.pickup === "on"} />
        <Check name="delivery" label={t("shop.delivery")} hint={t("shop.deliveryHint")} defaultChecked={v.delivery === "on"} />
        <FieldError id="f-pickup-error" error={e.pickup} />
      </div>
      <Field label={t("shop.pickupAddress")} name="pickupAddress" maxLength={200} defaultValue={v.pickupAddress} hint={t("shop.pickupAddressHint")} error={e.pickupAddress} small />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field
          label={t("shop.deliveryFee", { currency })}
          name="deliveryFee"
          inputMode="decimal"
          defaultValue={v.deliveryFee}
          hint={t("shop.deliveryFeeHint")}
          error={e.deliveryFee}
          small
        />
        <Field
          label={t("shop.minOrder", { currency })}
          name="minOrder"
          inputMode="decimal"
          defaultValue={v.minOrder}
          hint={t("shop.optionalHint")}
          error={e.minOrder}
          small
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <label htmlFor="f-deliveryAreas" className="text-sm font-semibold">
          {t("shop.deliveryAreas")}
        </label>
        <textarea
          id="f-deliveryAreas"
          name="deliveryAreas"
          rows={3}
          defaultValue={v.deliveryAreas}
          className="input min-h-20 py-2.5"
          aria-describedby="f-deliveryAreas-hint"
        />
        <span id="f-deliveryAreas-hint" className="text-[13px] text-muted">
          {t("shop.deliveryAreasHint")}
        </span>
        <FieldError id="f-deliveryAreas-error" error={e.deliveryAreas} />
      </div>
      <Field
        label={t("shop.deliveryNote")}
        name="deliveryNote"
        maxLength={200}
        defaultValue={v.deliveryNote}
        hint={t("shop.deliveryNoteHint")}
        error={e.deliveryNote}
        small
      />
      <fieldset className="m-0 flex flex-col gap-2 border-0 p-0">
        <legend className="mb-1.5 text-sm font-semibold">{t("shop.openingHours")}</legend>
        {weekdays.map((day, d) => (
          <div key={d} className="flex flex-wrap items-center gap-3 text-[15px]">
            <label className="flex w-[130px] cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                name={`open${d}`}
                defaultChecked={v[`open${d}`] === "on"}
                className="h-4 w-4 accent-midnight"
                aria-label={t("shop.openOn", { day })}
              />
              {day}
            </label>
            <input type="time" name={`start${d}`} defaultValue={v[`start${d}`] || "09:00"} aria-label={t("shop.opensAt", { day })} className="input input-sm w-[120px]" />
            <span className="text-muted">{t("shop.to")}</span>
            <input type="time" name={`end${d}`} defaultValue={v[`end${d}`] || "22:00"} aria-label={t("shop.closesAt", { day })} className="input input-sm w-[120px]" />
          </div>
        ))}
        <FieldError id="f-hours-error" error={e.hours} />
      </fieldset>
      <div className="grid gap-4 sm:grid-cols-2">
        {/* 137 Every time zone: searched by city, zone or offset, the usual ones first. */}
        <TimeZonePicker id="f-timezone" label={t("shop.timeZone")} defaultValue={v.timezone} error={e.timezone} size="sm" />
        <Field label={t("shop.prepTime")} name="prepMinutes" inputMode="numeric" defaultValue={v.prepMinutes} error={e.prepMinutes} small />
      </div>
      <div className="flex flex-col gap-3">
        <Check name="asap" label={t("shop.asap")} hint={t("shop.asapHint")} defaultChecked={v.asap === "on"} />
        <Check name="scheduled" label={t("shop.later")} hint={t("shop.laterHint")} defaultChecked={v.scheduled === "on"} />
        <FieldError id="f-asap-error" error={e.asap} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex min-w-0 flex-col gap-1.5">
          <label htmlFor="f-slotStep" className="text-sm font-semibold">
            {t("shop.slotEvery")}
          </label>
          <DefaultSelect id="f-slotStep" name="slotStep" defaultValue={v.slotStep} className="input input-sm">
            {["10", "15", "20", "30", "60"].map((m) => (
              <option key={m} value={m}>
                {t("shop.minutesN", { count: m })}
              </option>
            ))}
          </DefaultSelect>
          <FieldError id="f-slotStep-error" error={e.slotStep} />
        </div>
        <Field label={t("shop.daysAhead")} name="maxDaysAhead" inputMode="numeric" defaultValue={v.maxDaysAhead} hint={t("shop.daysAheadHint")} error={e.maxDaysAhead} small />
      </div>
      <div className="flex justify-end">
        <SubmitButton className="h-10" pendingText={t("common.saving")}>
          {t("shop.saveFulfilment")}
        </SubmitButton>
      </div>
    </form>
  );
}

/** 91.1 A new coupon: a code, a share or an amount off, and its limits. */
/** 91.1 A new coupon; 131 or one to change (`coupon`: its id and saved values), with its start day and "Show in the app". */
export function CouponForm({ currency, coupon }: { currency: string; coupon?: { id: number; values: Record<string, string> } }) {
  const t = useDashT();
  const [state, action] = useActionState(coupon ? updateCouponAction : addCouponAction, initialFormState);
  const v = { ...(coupon?.values ?? {}), ...(state.values ?? {}) };
  const e = state.errors ?? {};
  const f = (name: string) => `f-coupon-${coupon ? `${coupon.id}-` : ""}${name}`;
  return (
    <form action={action} noValidate className="flex flex-col gap-3" key={!coupon && state.ok ? state.message : "coupon"}>
      <FormMessage message={state.message} ok={state.ok} />
      {coupon ? <input type="hidden" name="id" value={coupon.id} /> : null}
      <div className="grid gap-3 sm:grid-cols-3">
        <Field label={t("shop.couponCode")} id={f("code")} name="code" placeholder="SPRING10" dir="ltr" defaultValue={v.code} error={e.code} small />
        <div className="flex flex-col gap-1.5">
          <label htmlFor={f("kind")} className="text-sm font-semibold">
            {t("shop.couponKind")}
          </label>
          <DefaultSelect id={f("kind")} name="kind" defaultValue={v.kind ?? "percent"} className="input input-sm">
            <option value="percent">{t("shop.couponPercent")}</option>
            <option value="amount">{t("shop.couponAmount", { currency })}</option>
          </DefaultSelect>
        </div>
        <Field label={t("shop.couponValue")} id={f("value")} name="value" inputMode="decimal" defaultValue={v.value} error={e.value} small />
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label={t("shop.couponMinOrder", { currency })} id={f("min-order")} name="minOrder" inputMode="decimal" defaultValue={v.minOrder} hint={t("shop.optional")} error={e.minOrder} small />
        <Field label={t("shop.couponMaxUses")} id={f("max-uses")} name="maxUses" inputMode="numeric" defaultValue={v.maxUses} hint={t("shop.couponMaxUsesHint")} error={e.maxUses} small />
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label={t("shop.couponStartsOn")} id={f("starts-on")} name="startsOn" type="date" defaultValue={v.startsOn} hint={t("shop.couponStartsHint")} error={e.startsOn} small />
        <Field label={t("shop.couponEndsOn")} id={f("ends-on")} name="endsOn" type="date" defaultValue={v.endsOn} hint={t("shop.optional")} error={e.endsOn} small />
      </div>
      <Check name="public" label={t("shop.couponShowInApp")} hint={t("shop.couponShowInAppHint")} defaultChecked={v.public === "on"} />
      <FormActions>
        <SubmitButton className="h-10">{coupon ? t("shop.couponSave") : t("shop.addCoupon")}</SubmitButton>
      </FormActions>
    </form>
  );
}

export function AddCategoryForm({ mains = [] }: { /** 208 The main categories a new one may go inside (a store's); none: no choice. */ mains?: { id: number; name: string }[] } = {}) {
  const t = useDashT();
  const [state, action] = useActionState(addCategoryAction, initialFormState);
  return (
    <form action={action} noValidate className="flex flex-col gap-2">
      <FormMessage message={state.message} ok={state.ok} />
      <div className="flex items-end gap-2">
        <Field label={t("shop.newCategory")} name="name" maxLength={80} className="flex-1" defaultValue={state.ok ? "" : state.values?.name} error={state.errors?.name} />
        <SubmitButton variant="secondary" className="h-11" pendingText={t("common.adding")}>
          {t("common.add")}
        </SubmitButton>
      </div>
      {/* 175 Its names in the app's other languages (optional), served to customers in theirs. */}
      <div className="grid gap-2 sm:grid-cols-2">
        <Field label={t("shop.categoryNameAr")} name="name_ar" dir="rtl" maxLength={80} defaultValue={state.ok ? "" : state.values?.name_ar} small />
        <Field label={t("shop.categoryNameTr")} name="name_tr" maxLength={80} defaultValue={state.ok ? "" : state.values?.name_tr} small />
        <Field label={t("shop.categoryNameFr")} name="name_fr" maxLength={80} defaultValue={state.ok ? "" : state.values?.name_fr} small />
      </div>
      {mains.length ? (
        <label className="flex flex-col gap-1 text-sm font-semibold">
          {t("shopTypes.parent")}
          <select name="parent" defaultValue="" className="input input-sm font-normal">
            <option value="">{t("shopTypes.parentNone")}</option>
            {mains.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>
          <span className="text-[13px] font-normal text-muted">{t("shopTypes.parentHint")}</span>
        </label>
      ) : null}
    </form>
  );
}

/**
 * 135.7 Customers' currencies: the app shows prices in the customer's own
 * currency at the day's rate; whether the card is charged in it when the
 * gateway takes it. `ratesDate`: the day's rates (null: none yet). 149 Per
 * app: whether prices show in the customer's currency at all, and only in
 * which (`currencies`; empty: any).
 */
export function CustomerCurrenciesForm({
  base,
  charge,
  show = true,
  currencies = [],
  ratesDate,
  gateway,
}: {
  base: string;
  charge: boolean;
  show?: boolean;
  currencies?: string[];
  ratesDate: string | null;
  gateway: { provider: string; count: number } | null;
}) {
  const t = useDashT();
  const lang = useDashLang();
  const [state, action] = useActionState(saveCustomerCurrenciesAction, initialFormState);
  const showSaved = state.values ? state.values.showInCustomerCurrency === "on" : show;
  const [on, setOn] = useState(showSaved);
  return (
    <form action={action} noValidate className="flex flex-col gap-4">
      <FormMessage message={state.message} ok={state.ok} />
      <p className="m-0 text-sm leading-relaxed text-ink-4">{t("money.customerIntro", { base })}</p>
      <p className="m-0 text-sm text-muted">
        {ratesDate ? t("money.ratesDate", { date: formatDate(lang, new Date(`${ratesDate}T12:00:00Z`), { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }) }) : t("money.ratesNone", { base })}{" "}
        <RatesAttribution />
      </p>
      {/* 149 Off: the app shows and charges the shop's currency only. */}
      <label className="flex cursor-pointer items-start gap-3">
        <input type="checkbox" name="showInCustomerCurrency" defaultChecked={showSaved} onChange={(e) => setOn(e.target.checked)} className="mt-1 h-4 w-4 accent-midnight" />
        <span className="flex flex-col gap-0.5">
          <span className="text-[15px] font-semibold">{t("money.showLabel")}</span>
          <span className="text-[13px] text-muted">{t("money.showHint", { base })}</span>
        </span>
      </label>
      <CustomerCurrencyList base={base} initial={state.values ? (state.values.customerCurrencies ?? "").split(",").filter(Boolean) : currencies} disabled={!on} error={state.errors?.customerCurrencies} />
      <Check name="chargeInCustomerCurrency" label={t("money.chargeLabel")} hint={t("money.chargeHint", { base })} defaultChecked={state.values ? state.values.chargeInCustomerCurrency === "on" : charge} />
      {gateway ? <p className="m-0 text-[13px] text-muted">{t("money.chargeGateway", { provider: gateway.provider, count: gateway.count })}</p> : null}
      <div className="flex justify-end">
        <SubmitButton variant="secondary" className="h-10" pendingText={t("common.saving")}>
          {t("common.save")}
        </SubmitButton>
      </div>
    </form>
  );
}

/**
 * 149 "Only these currencies": the searchable currency picker and Add, the
 * chosen ones as chips (each sent as `customerCurrencies`), removed with
 * their ×. Kept while the switch is off, so turning it back on restores
 * them.
 */
function CustomerCurrencyList({ base, initial, disabled, error }: { base: string; initial: string[]; disabled: boolean; error?: string }) {
  const t = useDashT();
  const [chosen, setChosen] = useState<string[]>(initial);
  const [pick, setPick] = useState(base === "USD" ? "EUR" : "USD");
  const add = () => setChosen((list) => (pick && !list.includes(pick) ? [...list, pick] : list));
  return (
    <>
      {/* Outside the fieldset: sent (and kept) while the switch is off too. */}
      {chosen.map((code) => (
        <input key={code} type="hidden" name="customerCurrencies" value={code} />
      ))}
    <fieldset className="m-0 flex min-w-0 flex-col gap-2 border-0 p-0" disabled={disabled} aria-describedby="f-customer-currencies-hint">
      <legend className="mb-1 p-0 text-sm font-semibold">{t("money.onlyLabel")}</legend>
      <ul className="m-0 flex list-none flex-wrap gap-2 p-0" aria-label={t("money.onlyLabel")} data-customer-currencies>
        {chosen.length === 0 ? (
          <li className="text-[13px] text-muted">{t("money.onlyAll")}</li>
        ) : (
          chosen.map((code) => (
            <li key={code} className="inline-flex h-8 items-center gap-1 rounded-full border border-line bg-white ps-3 pe-1 text-sm font-bold">
              <span data-currency-chip>{code}</span>
              <button
                type="button"
                onClick={() => setChosen((list) => list.filter((c) => c !== code))}
                aria-label={t("money.onlyRemove", { code })}
                className="inline-flex h-6 w-6 items-center justify-center rounded-full text-muted hover:bg-sand hover:text-midnight disabled:opacity-60"
              >
                <Icon name="close" size={16} />
              </button>
            </li>
          ))
        )}
      </ul>
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
        <CurrencyPicker id="f-customer-currency-add" name="customerCurrencyAdd" label={t("money.onlyAdd")} searchLabel={t("money.onlySearch")} value={pick} onChange={setPick} disabled={disabled} className="flex-1" />
        <button type="button" onClick={add} disabled={disabled || chosen.includes(pick)} className={`${btn.secondary} h-11`}>
          <Icon name="add" size={18} />
          {t("common.add")}
        </button>
      </div>
      <span id="f-customer-currencies-hint" className="text-[13px] text-muted">
        {t("money.onlyHint", { base })}
      </span>
      <FieldError id="f-customer-currencies-error" error={error} />
    </fieldset>
    </>
  );
}

export function ShopSettingsForm({
  currency,
  shipping,
  freeOver,
  returnDays = "",
  tax = { label: "", rate: "", included: true },
  shippingFields = true,
  gateway = null,
  conversions = {},
  priced = true,
}: {
  currency: string;
  /** 175 Whether the shop has any amount yet: without one, a new currency needs no choice. */
  priced?: boolean;
  /** 175 The day's rate from the shop's currency to each one that has a rate ("1 TRY = 0.2700 MAD"). */
  conversions?: Record<string, string>;
  shipping: string;
  freeOver: string;
  /** 91.3 Days after completion a return can be asked for; empty: none. */
  returnDays?: string;
  /** 91.5 The tax: its name, rate (empty: none) and whether the prices include it. */
  tax?: { label: string; rate: string; included: boolean };
  /** 135.1 Before 135, the few currencies offered; any ISO 4217 currency now (the picker lists them). */
  currencies?: string[];
  /** 26 Restaurants charge a delivery fee instead (Pickup and delivery). */
  shippingFields?: boolean;
  /** 135.4 The card gateway set up and what it takes, for the picker's note. */
  gateway?: { provider: string; currencies: readonly string[] } | null;
}) {
  const t = useDashT();
  const [state, action] = useActionState(saveShopSettingsAction, initialFormState);
  const known = useKnownText();
  const [chosen, setChosen] = useState(state.values?.currency ?? currency);
  // 175 Saved, the new currency is the shop's: nothing more to choose.
  const saved = state.ok ? (state.values?.currency ?? currency) : currency;
  const changing = priced && chosen !== saved;
  const rate = conversions[chosen];
  return (
    <form action={action} noValidate className="flex flex-col gap-4">
      <FormMessage message={state.message} ok={state.ok} />
      {/* 135.3 Any currency: searched by name, code or sign, the usual ones first. */}
      <CurrencyPicker id="f-currency" label={t("shop.currency")} defaultValue={state.values?.currency ?? currency} onChange={setChosen} error={state.errors?.currency} gateway={gateway} />
      {/* 175 A new currency: convert every price at the day's rate, or keep the numbers. */}
      {changing ? (
        <fieldset className="m-0 flex flex-col gap-2.5 rounded-xl border border-line p-4" aria-describedby={state.errors?.prices ? "f-prices-error" : undefined} data-currency-change>
          <legend className="px-1 text-sm font-semibold">{t("shop.pricesTitle", { from: saved, to: chosen })}</legend>
          {rate ? (
            <label className="flex cursor-pointer items-start gap-2.5 text-[15px]">
              <input type="radio" name="prices" value="convert" defaultChecked={state.values?.prices === "convert"} className="mt-1 h-4 w-4 shrink-0 accent-ember" />
              <span className="flex flex-col gap-0.5">
                <span className="font-semibold">{t("shop.pricesConvert", { rate })}</span>
                <span className="text-sm text-muted">{t("shop.pricesConvertHint", { currency: chosen })}</span>
              </span>
            </label>
          ) : (
            <p className="m-0 text-sm text-muted">{t("shop.pricesNoRate", { from: saved, to: chosen })}</p>
          )}
          <label className="flex cursor-pointer items-start gap-2.5 text-[15px]">
            <input type="radio" name="prices" value="keep" defaultChecked={state.values?.prices === "keep"} className="mt-1 h-4 w-4 shrink-0 accent-ember" />
            <span className="flex flex-col gap-0.5">
              <span className="font-semibold">{t("shop.pricesKeep")}</span>
              <span className="text-sm text-muted">{t("shop.pricesKeepHint")}</span>
            </span>
          </label>
          {state.errors?.prices ? (
            <p id="f-prices-error" className="m-0 text-sm font-semibold text-danger" role="alert">
              {known(state.errors.prices)}
            </p>
          ) : null}
        </fieldset>
      ) : null}
      {shippingFields ? (
        <>
          <Field
            label={t("shop.shippingFee")}
            name="shipping"
            inputMode="decimal"
            defaultValue={state.values?.shipping ?? shipping}
            hint={t("shop.shippingHint")}
            error={state.errors?.shipping}
          />
          <Field
            label={t("shop.freeFrom")}
            name="freeOver"
            inputMode="decimal"
            defaultValue={state.values?.freeOver ?? freeOver}
            hint={t("shop.freeFromHint")}
            error={state.errors?.freeOver}
          />
          <Field
            label={t("shop.returnDays")}
            id="f-return-days"
            name="returnDays"
            inputMode="numeric"
            defaultValue={state.values?.returnDays ?? returnDays}
            hint={t("shop.returnDaysHint")}
            error={state.errors?.returnDays}
          />
        </>
      ) : null}
      {/* 91.5 The shop's tax (restaurants too: on the food and the delivery fee). */}
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={t("shop.taxRate")} id="f-tax-rate" name="taxRate" inputMode="decimal" defaultValue={state.values?.taxRate ?? tax.rate} hint={t("shop.taxRateHint")} error={state.errors?.taxRate} />
        <Field label={t("shop.taxLabel")} id="f-tax-label" name="taxLabel" defaultValue={state.values?.taxLabel ?? tax.label} hint={t("shop.taxLabelHint")} error={state.errors?.taxLabel} />
      </div>
      <Check name="taxIncluded" label={t("shop.taxIncluded")} hint={t("shop.taxIncludedHint")} defaultChecked={state.values ? state.values.taxIncluded === "on" : tax.included} />
      <div className="flex justify-end">
        <SubmitButton variant="secondary" className="h-10" pendingText={t("common.saving")}>
          {t("shop.saveSettings")}
        </SubmitButton>
      </div>
    </form>
  );
}

/** 91.4 The shop's loyalty points. */
export function LoyaltyForm({ values: saved, currency }: { values: { on: string; spend: string; value: string; minPoints: string }; currency: string }) {
  const t = useDashT();
  const [state, action] = useActionState(saveLoyaltyAction, initialFormState);
  const values = { ...saved, ...state.values };
  return (
    <form action={action} noValidate className="flex flex-col gap-4">
      <FormMessage message={state.message} ok={state.ok} />
      <Check name="on" label={t("shop.loyaltyOn")} hint={t("shop.loyaltyIntro")} defaultChecked={values.on === "on"} />
      <div className="grid gap-4 sm:grid-cols-3">
        <Field
          label={t("shop.loyaltySpend", { currency })}
          id="f-loyalty-spend"
          name="spend"
          inputMode="decimal"
          defaultValue={values.spend}
          hint={t("shop.loyaltySpendHint")}
          error={state.errors?.spend}
        />
        <Field
          label={t("shop.loyaltyValue", { currency })}
          id="f-loyalty-value"
          name="value"
          inputMode="decimal"
          defaultValue={values.value}
          hint={t("shop.loyaltyValueHint")}
          error={state.errors?.value}
        />
        <Field
          label={t("shop.loyaltyMin")}
          id="f-loyalty-min"
          name="minPoints"
          inputMode="numeric"
          defaultValue={values.minPoints}
          hint={t("shop.loyaltyMinHint")}
          error={state.errors?.minPoints}
        />
      </div>
      <div className="flex justify-end">
        <SubmitButton variant="secondary" className="h-10" pendingText={t("common.saving")}>
          {t("shop.saveLoyalty")}
        </SubmitButton>
      </div>
    </form>
  );
}

function TextArea({ name, label, hint, value, error, rows = 4 }: { name: string; label: string; hint: string; value: string; error?: string; rows?: number }) {
  const id = `f-${name}`;
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-semibold">
        {label}
      </label>
      <textarea
        id={id}
        name={name}
        rows={rows}
        maxLength={1000}
        defaultValue={value}
        className="input min-h-20 py-2.5"
        aria-invalid={error ? true : undefined}
        aria-describedby={`${id}-hint${error ? ` ${id}-error` : ""}`}
      />
      <span id={`${id}-hint`} className="text-[13px] text-muted">
        {hint}
      </span>
      <FieldError id={`${id}-error`} error={error} />
    </div>
  );
}

/**
 * 96.2 Bank transfer and the owner's own method: their details, as the
 * customer sees them. 132.145 Each a row with its own switch, its details
 * only while it's on (kept when switched off); the days to pay for both,
 * shown while either is on. `on` is what's saved; `footer` goes above Save.
 * 132.180 In the console's look: setting rows with the console's switch,
 * the days to pay a row of its own, what was saved beside Save.
 */
export function ManualPaymentsForm({
  values: saved,
  on: savedOn,
  status,
  footer,
}: {
  values: { bankTransfer: string; customName: string; customInstructions: string; payWithinDays: string };
  on: { bank: boolean; custom: boolean };
  /** "On: Bank transfer and Cash on delivery", as saved. */
  status?: string | null;
  footer?: ReactNode;
}) {
  const t = useDashT();
  const [state, action] = useActionState(saveManualPaymentsAction, initialFormState);
  const values = { ...saved, ...state.values };
  const [bankOn, setBankOn] = useState(state.values ? state.values.bankTransferOn === "on" : savedOn.bank);
  const [customOn, setCustomOn] = useState(state.values ? state.values.customOn === "on" : savedOn.custom);
  const daysError = state.errors?.payWithinDays;
  return (
    <form action={action} noValidate className="flex flex-col">
      <KitWayRow
        titleId="h-bank-transfer"
        icon="receipt_long"
        title={t("orders.bankTransfer")}
        control={<KitWaySwitch name="bankTransferOn" checked={bankOn} onChange={setBankOn} labelledBy="h-bank-transfer" />}
        inline
        open={bankOn}
        bodyId="way-bank-transfer"
        data-way-to-pay="bank_transfer"
      >
        <TextArea name="bankTransfer" label={t("shop.bankDetails")} hint={t("shop.bankDetailsHint")} value={values.bankTransfer} error={state.errors?.bankTransfer} />
      </KitWayRow>
      <KitWayRow
        titleId="h-own-method"
        icon="storefront"
        title={t("gateways.ownMethod")}
        description={customOn && values.customName ? values.customName : undefined}
        control={<KitWaySwitch name="customOn" checked={customOn} onChange={setCustomOn} labelledBy="h-own-method" />}
        inline
        open={customOn}
        bodyId="way-own-method"
        data-way-to-pay="custom"
      >
        <Field label={t("shop.customName")} name="customName" maxLength={40} defaultValue={values.customName} hint={t("shop.customNameHint")} error={state.errors?.customName} />
        <TextArea name="customInstructions" label={t("shop.customInstructions")} hint={t("shop.customInstructionsHint")} value={values.customInstructions} error={state.errors?.customInstructions} rows={3} />
      </KitWayRow>
      {/* The days to pay, for both: while either is on (kept as they are while both are off). */}
      <div hidden={!bankOn && !customOn} className="kit-reveal border-t border-(--sp-line)">
        <KitWayRow
          titleId="h-pay-within-days"
          icon="hourglass_top"
          title={t("shop.payWithinDays")}
          status={<span className="text-[13px] text-(--sp-muted)">· {t("gateways.bothMethods")}</span>}
          description={
            <>
              <span id="f-payWithinDays-hint">{t("shop.payWithinDaysHint")}</span>
              <FieldError id="f-payWithinDays-error" error={daysError} />
            </>
          }
          inline
          control={
            <input
              id="f-payWithinDays"
              name="payWithinDays"
              inputMode="numeric"
              defaultValue={values.payWithinDays}
              aria-labelledby="h-pay-within-days"
              aria-describedby={`f-payWithinDays-hint${daysError ? " f-payWithinDays-error" : ""}`}
              aria-invalid={daysError ? true : undefined}
              className="input h-10 w-20 text-center tabular-nums"
            />
          }
        />
      </div>
      <div className="flex flex-col gap-4 border-t border-(--sp-line) pt-5">
        {footer}
        <FormMessage message={state.message} ok={state.ok} />
        <div className="flex flex-wrap items-center justify-end gap-x-4 gap-y-3">
          {status ? (
            <span className="me-auto flex items-center gap-1.5 text-[13.5px] font-semibold text-success">
              <Icon name="check_circle" size={18} filled />
              {status}
            </span>
          ) : null}
          <SubmitButton variant="secondary" className="h-10" pendingText={t("common.saving")}>
            {t("shop.saveManual")}
          </SubmitButton>
        </div>
      </div>
    </form>
  );
}
