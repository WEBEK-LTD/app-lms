"use client";

import { useActionState, useState } from "react";
import { addOfferAction, updateOfferAction } from "@/app/actions/catalog";
import { useDashLang, useDashT } from "@/components/dashboard-i18n";
import { DefaultSelect } from "@/components/default-select";
import { Field, FieldError, FormMessage, SubmitButton } from "@/components/form";
import { Icon } from "@/components/icon";
import { FormActions } from "@/components/page-kit";
import { offerLabel } from "@/lib/catalog/offers";
import { initialFormState } from "@/lib/forms";
import { keepChoice } from "@/lib/keep-choice";
import { ProductPicker, type ProductChoice } from "../selling/pickers";

/**
 * 289.14 Adding or changing a "Buy X, get Y" offer: how many to buy, how
 * many more they get, free or at a share off, on every product, one
 * category or chosen products, and its days. Its badge shows as the app
 * will show it while the owner types.
 */
export function OfferForm({
  offer,
  products,
  categories,
}: {
  offer?: { id: number; values: Record<string, string> };
  /** The shop's products to choose from (not its gift add-ons). */
  products: ProductChoice[];
  categories: { id: number; name: string }[];
}) {
  const t = useDashT();
  const lang = useDashLang();
  const [state, action] = useActionState(offer ? updateOfferAction : addOfferAction, initialFormState);
  const v: Record<string, string | undefined> = { buy: "2", get: "1", kind: "free", scope: "all", ...(offer?.values ?? {}), ...(state.values ?? {}) };
  const e = state.errors ?? {};
  const f = (name: string) => `f-offer-${offer ? `${offer.id}-` : ""}${name}`;
  const [buy, setBuy] = useState(v.buy ?? "2");
  const [get, setGet] = useState(v.get ?? "1");
  const [kind, setKind] = useState(v.kind === "percent" ? "percent" : "free");
  const [percent, setPercent] = useState(v.percent ?? "");
  const [scope, setScope] = useState(v.scope === "products" || v.scope === "category" ? v.scope : "all");
  const chosen = new Set((v.productIds ?? "").split(",").filter(Boolean));
  // The badge as the app shows it, once the numbers read as an offer.
  const whole = (text: string, min: number, max: number) => (/^\d{1,3}$/.test(text.trim()) && Number(text) >= min && Number(text) <= max ? Number(text) : null);
  const terms = { buy: whole(buy, 2, 10), get: whole(get, 1, 10), percent: kind === "free" ? 100 : whole(percent, 1, 100) };
  const badge = terms.buy !== null && terms.get !== null && terms.percent !== null ? offerLabel({ buy: terms.buy, get: terms.get, percent: terms.percent }, lang) : null;
  return (
    <form action={action} noValidate className="flex flex-col gap-4" key={!offer && state.ok ? state.message : "offer"} data-offer-form="">
      <FormMessage message={state.message} ok={state.ok} />
      {offer ? <input type="hidden" name="id" value={offer.id} /> : null}
      <div className="grid gap-3 sm:grid-cols-3">
        <Field label={t("offers.buy")} id={f("buy")} name="buy" type="number" min={2} max={10} inputMode="numeric" value={buy} onChange={(event) => setBuy(event.target.value)} hint={t("offers.buyHint")} error={e.buy} small />
        <Field label={t("offers.get")} id={f("get")} name="get" type="number" min={1} max={10} inputMode="numeric" value={get} onChange={(event) => setGet(event.target.value)} hint={t("offers.getHint")} error={e.get} small />
        <div className="flex flex-col gap-1.5">
          <label htmlFor={f("kind")} className="text-sm font-semibold">
            {t("offers.kind")}
          </label>
          <select id={f("kind")} name="kind" value={kind} ref={keepChoice} onChange={(event) => setKind(event.target.value === "percent" ? "percent" : "free")} className="input input-sm">
            <option value="free">{t("offers.kindFree")}</option>
            <option value="percent">{t("offers.kindPercent")}</option>
          </select>
        </div>
      </div>
      {kind === "percent" ? (
        <div className="kit-reveal grid gap-3 sm:grid-cols-3">
          <Field label={t("offers.percent")} id={f("percent")} name="percent" type="number" min={1} max={100} inputMode="numeric" value={percent} onChange={(event) => setPercent(event.target.value)} error={e.percent} small />
        </div>
      ) : null}

      <div className="flex flex-col gap-1.5">
        <label htmlFor={f("scope")} className="text-sm font-semibold">
          {t("offers.scope")}
        </label>
        <select id={f("scope")} name="scope" value={scope} ref={keepChoice} onChange={(event) => setScope(event.target.value === "products" || event.target.value === "category" ? event.target.value : "all")} className="input input-sm">
          <option value="all">{t("offers.scopeAll")}</option>
          <option value="category">{t("offers.scopeCategory")}</option>
          <option value="products">{t("offers.scopeProducts")}</option>
        </select>
      </div>
      {/* Kept in the form while hidden: what was chosen stays when the owner switches back. */}
      <div className="kit-reveal flex flex-col gap-1.5" hidden={scope !== "category"}>
        {categories.length ? (
          <>
            <label htmlFor={f("category")} className="text-sm font-semibold">
              {t("offers.category")}
            </label>
            <DefaultSelect id={f("category")} name="categoryId" defaultValue={v.categoryId ?? ""} className="input input-sm" aria-invalid={e.categoryId ? true : undefined} aria-describedby={e.categoryId ? `${f("category")}-error` : undefined}>
              <option value="">{t("offers.categoryChoose")}</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </DefaultSelect>
          </>
        ) : (
          <p className="m-0 text-sm text-muted">{t("offers.categoryNone")}</p>
        )}
        <FieldError id={`${f("category")}-error`} error={e.categoryId} />
      </div>
      <div className="kit-reveal flex flex-col gap-1.5" hidden={scope !== "products"}>
        {products.length ? (
          <ProductPicker products={products} chosen={chosen} legend={t("offers.products")} />
        ) : (
          <Field label={t("offers.productIds")} id={f("ids")} name="productIds" dir="ltr" defaultValue={v.productIds} hint={t("offers.productIdsHint")} small />
        )}
        <FieldError id={`${f("ids")}-error`} error={e.productIds} />
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <Field label={t("offers.startsOn")} id={f("starts-on")} name="startsOn" type="date" defaultValue={v.startsOn} hint={t("offers.startsHint")} error={e.startsOn} small />
        <Field label={t("offers.endsOn")} id={f("ends-on")} name="endsOn" type="date" defaultValue={v.endsOn} hint={t("offers.optional")} error={e.endsOn} small />
      </div>

      {/* The badge on its products, as the app draws it. */}
      <div className="flex items-center justify-between gap-3 rounded-xl border border-line px-3.5 py-3" aria-live="polite">
        <span className="flex min-w-0 flex-col">
          <span className="text-sm font-semibold">{t("offers.preview")}</span>
          <span className="text-[13px] text-muted">{t("offers.previewHint")}</span>
        </span>
        {badge ? (
          <span key={badge} className="kit-reveal inline-flex shrink-0 items-center gap-1.5 rounded-full bg-midnight px-3 py-1.5 text-[13px] font-semibold text-white" data-offer-badge="">
            <Icon name="redeem" size={16} />
            <bdi>{badge}</bdi>
          </span>
        ) : null}
      </div>

      <FormActions>
        <SubmitButton className="h-10">{offer ? t("offers.save") : t("offers.add")}</SubmitButton>
      </FormActions>
    </form>
  );
}
