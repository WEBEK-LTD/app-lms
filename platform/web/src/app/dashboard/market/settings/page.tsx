import type { Metadata } from "next";
import { DefaultSelect } from "@/components/default-select";
import { Icon } from "@/components/icon";
import { btn, Notice, PageHeader, Section } from "@/components/ui";
import { addServiceAreaAction, removeServiceAreaAction, saveCourierTermsAction, saveMarketSettingsAction, setMarketplaceAction } from "@/app/actions/market";
import type { DashKey } from "@/i18n/dashboard";
import { requireClient } from "@/lib/auth/session";
import { dashboardText } from "@/lib/dashboard-lang";
import { getStore } from "@/lib/data";
import { deliverySettingsOf } from "@/lib/delivery/settings";
import { appPlan } from "@/lib/entitlements";
import { isMarketplaceApp, marketplaceInPlan } from "@/lib/market/plan";
import { richText } from "@/i18n/rich";
import Link from "next/link";
import { courierTermsFormValues } from "@/lib/market/delivery-forms";
import { AREA_LIMITS, serviceAreasOf } from "@/lib/market/areas";
import { paymentSetupPlan, type PaymentSetupStep } from "@/lib/market/payments";
import { marketCurrency, marketSettingsOf, paymentSettingsOf } from "@/lib/market/settings";
import { MARKET_GATEWAYS, MAX_DAYS_AHEAD, MAX_WEIGHT_TOLERANCE, marketSettingsFormValues } from "@/lib/market/settings-form";
import { PROVIDER_NAME } from "@/lib/payments/provider";
import { isFood } from "../../shipments/parts";
import { NotMarket } from "../parts";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await dashboardText()).t("market.settings") };
}

const field = "input w-full";
const label = "flex flex-col gap-1 text-[13px] font-semibold text-ink-3";
const check = "flex items-start gap-2.5 rounded-xl border border-line-soft bg-sand/40 p-3 text-[14px] leading-snug";

function Toggle({ name, on, children, hint }: { name: string; on: string | undefined; children: React.ReactNode; hint?: string }) {
  return (
    <label className={check}>
      <input type="checkbox" name={name} value="on" defaultChecked={on === "on"} className="mt-0.5" />
      <span className="flex flex-col gap-0.5">
        <span className="font-semibold text-ink-2">{children}</span>
        {hint ? <span className="text-[13px] text-ink-4">{hint}</span> : null}
      </span>
    </label>
  );
}

/** 115.12 Studio › Marketplace settings: the marketplace as a whole, and what the app's couriers cost. */
export default async function MarketSettingsPage({ searchParams }: { searchParams: Promise<{ error?: string; saved?: string }> }) {
  const { app, license } = await requireClient("settings");
  const { t, k } = await dashboardText();
  if (!isFood(app)) return <NotMarket title={t("market.settings")} t={t} />;
  const { error, saved } = await searchParams;
  const store = await getStore();
  const [stored, planInfo] = await Promise.all([store.getDeliverySettings(app.id), appPlan(store, license, new Date())]);
  const settings = deliverySettingsOf(stored);
  const grown = isMarketplaceApp(app);
  const inPlan = marketplaceInPlan(app, planInfo);
  const currency = marketCurrency(settings);
  const v = marketSettingsFormValues(settings, settings.currency);
  const c = courierTermsFormValues(settings.market, currency);
  const areas = serviceAreasOf(settings);
  const plan = paymentSetupPlan(paymentSettingsOf(marketSettingsOf(settings), settings));
  const stepText = (s: PaymentSetupStep) => t(`market.step_${s.step}` as DashKey, "name" in s ? { name: s.name } : undefined);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={t("market.settings")} description={t("market.settingsIntro")} />
      {error ? (
        <Notice tone="danger" icon="error">
          {k(error)}
        </Notice>
      ) : saved ? (
        <Notice tone="success" icon="check_circle">
          {t(saved === "couriers" ? "market.savedCouriers" : saved === "areas" ? "market.savedAreas" : saved === "grown" ? "market.savedGrown" : saved === "food" ? "market.savedFood" : "market.savedMarket")}
        </Notice>
      ) : null}

      {/* 115.13 A food delivery project grows into a marketplace, keeping its restaurants. */}
      <Section titleId="h-kind" title={t("market.kindTitle")}>
        <form action={setMarketplaceAction} className="flex flex-col gap-3">
          <p className="m-0 text-[14px] leading-relaxed text-ink-4">{t("market.kindIntro")}</p>
          <Toggle name="marketplace" on={grown ? "on" : undefined} hint={t("market.kindHint")}>
            {t("market.kindSwitch")}
          </Toggle>
          {grown && !inPlan ? (
            <p role="note" className="m-0 rounded-xl bg-peach-soft px-4 py-3 text-[14px] leading-relaxed">
              {richText(t("market.notOnPlan"), { link: (chunk) => <Link href="/dashboard/license">{chunk}</Link> })}
            </p>
          ) : null}
          <div>
            <button type="submit" className={`${btn.main} h-11`}>
              {t("market.kindSave")}
            </button>
          </div>
        </form>
      </Section>

      <form action={saveMarketSettingsAction} className="flex flex-col gap-6">
        <Section titleId="h-region" title={t("market.sRegion")}>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className={label}>
              {t("market.sCountry")}
              <input name="country" required maxLength={2} defaultValue={v.country} dir="ltr" className={`${field} uppercase`} />
            </label>
            <label className={label}>
              {t("market.sCurrency", { currency: settings.currency })}
              <input name="currency" maxLength={3} defaultValue={v.currency} dir="ltr" className={`${field} uppercase`} />
            </label>
          </div>
        </Section>

        <Section titleId="h-taxes" title={t("market.sTaxes")}>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className={label}>
              {t("market.sTaxRate")}
              <input name="tax_rate" inputMode="decimal" defaultValue={v.tax_rate} dir="ltr" className={field} />
            </label>
            <label className={label}>
              {t("market.sTaxLabel")}
              <input name="tax_label" maxLength={24} defaultValue={v.tax_label} className={field} />
            </label>
            <Toggle name="tax_included" on={v.tax_included}>
              {t("market.sTaxIncluded")}
            </Toggle>
            <Toggle name="tax_on_delivery" on={v.tax_on_delivery}>
              {t("market.sTaxOnDelivery")}
            </Toggle>
          </div>
        </Section>

        <Section titleId="h-pay" title={t("market.sPayments")}>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className={label}>
              {t("market.sGateway")}
              <DefaultSelect name="gateway" defaultValue={v.gateway} className="input h-10">
                <option value="">{t("market.sNoGateway")}</option>
                {MARKET_GATEWAYS.map((g) => (
                  <option key={g} value={g}>
                    {PROVIDER_NAME[g]}
                  </option>
                ))}
              </DefaultSelect>
            </label>
            <label className={label}>
              {t("market.sCashMax")}
              <input name="cash_max" inputMode="decimal" defaultValue={v.cash_max} dir="ltr" className={field} />
            </label>
            <Toggle name="cash" on={v.cash}>
              {t("market.sCash")}
            </Toggle>
            <Toggle name="apple_pay" on={v.apple_pay}>
              {t("market.sApplePay")}
            </Toggle>
            <Toggle name="google_pay" on={v.google_pay}>
              {t("market.sGooglePay")}
            </Toggle>
          </div>
          <div className="mt-4 rounded-2xl border border-line-soft bg-white p-4">
            <h3 className="m-0 mb-2 flex items-center gap-2 text-[15px] font-bold">
              <Icon name="task_alt" size={18} />
              {t("market.sSetup")}
            </h3>
            <ol className="m-0 flex list-decimal flex-col gap-1.5 ps-5 text-[14px] leading-relaxed text-ink-3">
              {plan.map((s) => (
                <li key={s.step}>{stepText(s)}</li>
              ))}
            </ol>
          </div>
        </Section>

        <Section titleId="h-order" title={t("market.sOrdering")}>
          <div className="grid gap-3 sm:grid-cols-2">
            <Toggle name="pickup" on={v.pickup}>
              {t("market.sPickup")}
            </Toggle>
            <Toggle name="scheduling" on={v.scheduling}>
              {t("market.sScheduling")}
            </Toggle>
            <label className={label}>
              {t("market.sDaysAhead")}
              <input name="days_ahead" type="number" min={1} max={MAX_DAYS_AHEAD} defaultValue={v.days_ahead} dir="ltr" className={field} />
            </label>
            <label className={label}>
              {t("market.sWeight")}
              <input name="weight_tolerance" type="number" min={0} max={MAX_WEIGHT_TOLERANCE} defaultValue={v.weight_tolerance} dir="ltr" className={field} />
            </label>
          </div>
        </Section>

        <Section titleId="h-loyalty" title={t("market.sLoyalty")}>
          <div className="grid gap-3 sm:grid-cols-2">
            <Toggle name="club" on={v.club}>
              {t("market.sClub")}
            </Toggle>
            <Toggle name="wallet" on={v.wallet}>
              {t("market.sWallet")}
            </Toggle>
          </div>
        </Section>

        <Section titleId="h-places" title={t("market.sPlaces")}>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className={label}>
              {t("market.sVendorApp")}
              <DefaultSelect name="vendor_app" defaultValue={v.vendor_app} className="input h-10">
                <option value="same">{t("market.sVendorSame")}</option>
                <option value="bundle">{t("market.sVendorBundle")}</option>
              </DefaultSelect>
            </label>
            <Toggle name="require_photos" on={v.require_photos} hint={t("market.sRequirePhotosHint")}>
              {t("market.sRequirePhotos")}
            </Toggle>
            {/* 115.18 Places' own coupons in their panel. */}
            <Toggle name="vendor_coupons" on={v.vendor_coupons} hint={t("market.sVendorCouponsHint")}>
              {t("market.sVendorCoupons")}
            </Toggle>
            <label className={label}>
              {t("market.sVendorCouponMax")}
              <input name="vendor_coupon_max" inputMode="numeric" maxLength={3} defaultValue={v.vendor_coupon_max} dir="ltr" className={field} />
            </label>
          </div>
        </Section>

        <div>
          <button type="submit" className={`${btn.primary} h-11 px-5 text-sm`}>
            <Icon name="check" size={18} />
            {t("market.sSave")}
          </button>
        </div>
      </form>

      {/* 115 The areas the marketplace serves; none: open everywhere. */}
      <Section titleId="h-areas" title={t("market.aTitle")} description={t("market.aIntro")}>
        <div className="flex flex-col gap-4">
          {areas.length ? (
            <>
              <ul className="m-0 flex list-none flex-col divide-y divide-line-soft p-0">
                {areas.map((a) => (
                  <li key={a.id} className="flex flex-wrap items-center gap-3 py-3">
                    <Icon name="location_on" size={20} className="text-ink-4" />
                    <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                      <span className="text-[15px] font-bold text-ink-2">{a.name}</span>
                      <span className="text-[13px] text-ink-4">
                        {t("market.aLine", { km: a.km })} ·{" "}
                        <span dir="ltr">
                          {a.lat}, {a.lng}
                        </span>
                      </span>
                    </span>
                    <form action={removeServiceAreaAction}>
                      <input type="hidden" name="id" value={a.id} />
                      <button type="submit" className={`${btn.secondary} h-9 px-3 text-sm`}>
                        <Icon name="delete" size={18} />
                        {t("market.aRemove")}
                      </button>
                    </form>
                  </li>
                ))}
              </ul>
              <p className="m-0 text-[14px] leading-relaxed text-ink-4">{t("market.aLimited")}</p>
            </>
          ) : (
            <Notice tone="info" icon="map">
              {t("market.aOpen")}
            </Notice>
          )}
          <form action={addServiceAreaAction} className="grid gap-3 sm:grid-cols-[1fr_1.4fr_0.6fr_auto] sm:items-end">
            <label className={label}>
              {t("market.aName")}
              <input name="area_name" required maxLength={AREA_LIMITS.name} className={field} />
            </label>
            <label className={label}>
              {t("market.aMap")}
              <input name="area_map" required maxLength={1000} dir="ltr" placeholder="30.0444, 31.2357" title={t("market.aMapHint")} className={field} />
            </label>
            <label className={label}>
              {t("market.aRadius")}
              <input name="area_radius" required inputMode="decimal" dir="ltr" className={field} />
            </label>
            <button type="submit" className={`${btn.secondary} h-10 px-4 text-sm`}>
              <Icon name="add" size={18} />
              {t("market.aAdd")}
            </button>
            <p className="m-0 text-[13px] text-ink-4 sm:col-span-4">{t("market.aMapHint")}</p>
          </form>
        </div>
      </Section>

      <form action={saveCourierTermsAction}>
        <Section titleId="h-couriers" title={t("market.cTitle")} description={t("market.cIntro")}>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <label className={label}>
              {t("market.cCustomerFee")}
              <DefaultSelect name="customer_fee" defaultValue={c.customer_fee} className="input h-10">
                <option value="delivery_prices">{t("market.cDeliveryPrices")}</option>
                <option value="percent">{t("market.cPercent")}</option>
              </DefaultSelect>
            </label>
            <label className={label}>
              {t("market.cPercentValue")}
              <input name="percent" inputMode="decimal" defaultValue={c.percent} dir="ltr" className={field} />
            </label>
            <label className={label}>
              {t("market.cMinFee")}
              <input name="min_fee" inputMode="decimal" defaultValue={c.min_fee} dir="ltr" className={field} />
            </label>
            <label className={label}>
              {t("market.cMaxFee")}
              <input name="max_fee" inputMode="decimal" defaultValue={c.max_fee} dir="ltr" className={field} />
            </label>
            <label className={label}>
              {t("market.cFreeOver")}
              <input name="free_over" inputMode="decimal" defaultValue={c.free_over} dir="ltr" className={field} />
            </label>
            <label className={label}>
              {t("market.cVendorCharge")}
              <DefaultSelect name="vendor_charge" defaultValue={c.vendor_charge} className="input h-10">
                <option value="none">{t("market.cNone")}</option>
                <option value="fixed">{t("market.cFixed")}</option>
                <option value="percent">{t("market.cVendorPercent")}</option>
                <option value="per_km">{t("market.cPerKm")}</option>
              </DefaultSelect>
            </label>
            <label className={label}>
              {t("market.cVendorChargeValue")}
              <input name="vendor_charge_value" inputMode="decimal" defaultValue={c.vendor_charge_value} dir="ltr" className={field} />
            </label>
          </div>
          <div className="mt-4">
            <button type="submit" className={`${btn.primary} h-11 px-5 text-sm`}>
              <Icon name="two_wheeler" size={18} />
              {t("market.cSave")}
            </button>
          </div>
        </Section>
      </form>
    </div>
  );
}
