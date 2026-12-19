import type { Metadata } from "next";
import Link from "next/link";
import {
  cancelAgencySaleAction,
  checkAgencySaleAction,
  confirmAgencyTransferAction,
  saveAgencyBankAction,
  saveAgencyGatewayAction,
  saveAgencyPricesAction,
} from "@/app/actions/agency-sales";
import { Field, SubmitButton } from "@/components/form";
import { Icon } from "@/components/icon";
import { KitCallout, KitEmpty, KitHeader, KitList, KitPage, KitRow, KitSection, KitStatus, kit } from "@/components/studio-page";
import { discountFor } from "@/lib/agencies/billing";
import { agencyGatewayInput, agencyPrice, AGENCY_GATEWAYS, saleState, salesOf, type SaleState } from "@/lib/agencies/sales";
import { wholesaleCents } from "@/lib/agencies/tiers";
import { periodLabel, PERIOD_KEYS } from "@/lib/billing/periods";
import { formatAmount, PRICE_CURRENCY } from "@/lib/billing/prices";
import { BILLING_CURRENCIES, formatCents, priceInput } from "@/lib/catalog/money";
import { dashboardText } from "@/lib/dashboard-lang";
import { getStore } from "@/lib/data";
import type { AgencySale } from "@/lib/data/types";
import { encryptionKey } from "@/lib/env";
import { maskKey } from "@/lib/payments/stripe-keys";
import { PROVIDER_NAME, providerTakes } from "@/lib/payments/provider";
import { planPriceOf, plansInOrder } from "@/lib/plans";
import { getPlans } from "@/lib/settings/platform";
import { loadAgencyPage } from "../load";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await dashboardText()).t("agency.sellingTitle") };
}

const ERROR_KEY = {
  currency: "agency.errCurrency",
  prices: "agency.errPrices",
  gateway: "agency.errGatewayChoice",
  keys: "agency.errKeys",
  sale: "agency.errSale",
} as const;

const SAVED_KEY = {
  prices: "agency.savedPrices",
  bank: "agency.savedBank",
  gateway: "agency.savedGateway",
  gateway_currency: "agency.savedGatewayCurrency",
} as const;

const STATE_TONE: Record<SaleState, "warn" | "success" | "neutral" | "danger" | "info"> = {
  pending: "warn",
  waiting: "info",
  started: "success",
  cancelled: "neutral",
  failed: "danger",
};

const STATE_KEY: Record<SaleState, "agency.statePending" | "agency.stateWaiting" | "agency.stateStarted" | "agency.stateCancelled" | "agency.stateFailed"> = {
  pending: "agency.statePending",
  waiting: "agency.stateWaiting",
  started: "agency.stateStarted",
  cancelled: "agency.stateCancelled",
  failed: "agency.stateFailed",
};

/**
 * 92.6 How the agency sells to its clients: its prices next to what each
 * plan costs it, its bank details, its own gateway, and its clients'
 * payments: transfers to confirm, card payments to check, and plans that
 * wait for its part.
 */
export default async function AgencySellingPage({ searchParams }: PageProps<"/agency/selling">) {
  const { agency, mayAct } = await loadAgencyPage();
  const { t, k, date, lang } = await dashboardText();
  const store = await getStore();
  const params = await searchParams;
  const word = (name: string) => (typeof params[name] === "string" ? (params[name] as string) : "");
  const [plans, discountBp, list] = await Promise.all([getPlans(store), discountFor(store, agency), store.listAgencySales({ agencyId: agency.id, limit: 200 })]);
  const sales = salesOf(agency);
  const currency = sales?.currency ?? "EGP";
  const saved = agencyGatewayInput(agency, encryptionKey());
  const gateway = sales?.gateway?.provider ?? null;
  // Each plan with a price from Yallapp, and each period it's sold for: the agency's own price beside its cost.
  const rows = plansInOrder(Object.keys(plans) as (keyof typeof plans)[], plans).flatMap((id) =>
    PERIOD_KEYS.flatMap((period) => {
      const list = planPriceOf(plans[id], period);
      return list ? [{ plan: plans[id], period, cost: wholesaleCents(list.egpCents, discountBp), price: agencyPrice(sales, id, period) }] : [];
    }),
  );
  const clients = new Map((await store.listAgencyClients(agency.id)).map((c) => [c.id, c]));
  const apps = new Map((await Promise.all([...new Set(list.map((s) => s.appId).filter((id): id is string => Boolean(id)))].map((id) => store.getAppById(id)))).flatMap((a) => (a ? [[a.id, a] as const] : [])));
  const users = new Map(
    (await Promise.all([...clients.values()].map(async (c) => [c.id, await store.getUserById(c.userId)] as const))).map(([id, u]) => [id, u?.name ?? u?.email ?? ""] as const),
  );
  const open = list.filter((s) => saleState(s) === "pending" || saleState(s) === "waiting");
  const done = list.filter((s) => !open.includes(s));
  const error = word("error") in ERROR_KEY ? t(ERROR_KEY[word("error") as keyof typeof ERROR_KEY]) : "";
  const savedNote = word("saved") in SAVED_KEY ? t(SAVED_KEY[word("saved") as keyof typeof SAVED_KEY]) : "";
  const confirmed = word("confirmed");
  const checked = word("checked");
  const money = (cents: number, cur: string) => formatCents(cents, cur, lang, { exact: true });

  const saleRow = (sale: AgencySale) => {
    const state = saleState(sale);
    const app = sale.appId ? apps.get(sale.appId) : null;
    const who = users.get(sale.clientId) || k("Client");
    return (
      <KitRow
        key={sale.id}
        data-agency-sale={state}
        title={
          <span>
            {who} · <bdi>{app?.appName?.trim() || k("Untitled app")}</bdi>
          </span>
        }
        badges={
          <KitStatus tone={STATE_TONE[state]}>{state === "pending" && sale.method !== "bank" ? t("agency.stateCardPending") : t(STATE_KEY[state])}</KitStatus>
        }
        meta={
          <span>
            <bdi>{plans[sale.plan]?.name ?? sale.plan}</bdi> · {k(periodLabel(sale.period as (typeof PERIOD_KEYS)[number]))} · <span dir="ltr">{money(sale.amountCents, sale.currency)}</span> ·{" "}
            {sale.method === "bank" ? t("agency.methodBank") : PROVIDER_NAME[sale.method]} · {date(sale.paidAt ?? sale.createdAt)}
          </span>
        }
        actions={
          !mayAct ? null : state === "pending" && sale.method === "bank" ? (
            <div className="flex flex-wrap items-end gap-2">
              <form action={confirmAgencyTransferAction} className="flex flex-wrap items-end gap-2">
                <input type="hidden" name="saleId" value={sale.id} />
                <input name="reference" maxLength={100} placeholder={t("agency.reference")} aria-label={t("agency.reference")} className="h-9 w-44 rounded-lg border border-(--sp-line) bg-(--sp-surface) px-2 text-sm" />
                <SubmitButton className="h-9 px-3 text-sm">{t("agency.confirm")}</SubmitButton>
              </form>
              <form action={cancelAgencySaleAction}>
                <input type="hidden" name="saleId" value={sale.id} />
                <SubmitButton variant="secondary" className="h-9 px-3 text-sm">
                  {t("agency.cancelSale")}
                </SubmitButton>
              </form>
            </div>
          ) : state === "pending" ? (
            <div className="flex flex-wrap gap-2">
              <form action={checkAgencySaleAction}>
                <input type="hidden" name="saleId" value={sale.id} />
                <SubmitButton variant="secondary" className="h-9 px-3 text-sm">
                  <Icon name="refresh" size={16} />
                  {t("agency.checkSale")}
                </SubmitButton>
              </form>
              <form action={cancelAgencySaleAction}>
                <input type="hidden" name="saleId" value={sale.id} />
                <SubmitButton variant="secondary" className="h-9 px-3 text-sm">
                  {t("agency.cancelSale")}
                </SubmitButton>
              </form>
            </div>
          ) : state === "waiting" && sale.appId ? (
            <Link href={`/agency/pay?${new URLSearchParams({ app: sale.appId }).toString()}`} className={kit.main} data-agency-pay-part="">
              {t("agency.payPart")}
            </Link>
          ) : null
        }
      />
    );
  };

  return (
    <KitPage>
      <KitHeader title={t("agency.sellingTitle")} description={t("agency.sellingIntro")} back={{ href: "/agency", label: agency.name }} />
      {savedNote ? (
        <KitCallout icon="check_circle" tone="success" role="status">
          {savedNote}
        </KitCallout>
      ) : null}
      {confirmed ? (
        <KitCallout icon="check_circle" tone="success" role="status">
          {confirmed === "started" ? t("agency.confirmedStarted") : t("agency.confirmedWaiting")}
        </KitCallout>
      ) : null}
      {word("cancelled") ? (
        <KitCallout icon="check_circle" tone="success" role="status">
          {t("agency.cancelledDone")}
        </KitCallout>
      ) : null}
      {checked ? (
        <KitCallout icon={checked === "paid" || checked === "already_paid" ? "check_circle" : "schedule"} tone={checked === "paid" || checked === "already_paid" ? "success" : "warn"} role="status">
          {checked === "paid" || checked === "already_paid" ? t("agency.checkedPaid") : checked === "pending" ? t("agency.checkedPending") : t("agency.checkedFailed")}
        </KitCallout>
      ) : null}
      {error ? (
        <KitCallout icon="error" tone="danger" role="alert">
          {error}
        </KitCallout>
      ) : null}

      <KitSection title={t("agency.salesTitle")} titleId="agency-sales" description={t("agency.salesHint")} flush data-agency-sales="">
        {open.length || done.length ? (
          <KitList label={t("agency.salesTitle")}>{[...open, ...done.slice(0, 50)].map(saleRow)}</KitList>
        ) : (
          <KitEmpty icon="receipt_long" title={t("agency.salesNone")} />
        )}
      </KitSection>

      <KitSection title={t("agency.pricesTitle")} titleId="agency-prices" description={t("agency.pricesHint")}>
        <form action={saveAgencyPricesAction} className="flex flex-col gap-4" data-agency-prices="">
          <label className="flex w-fit flex-col gap-1.5 text-[13px] font-semibold text-(--sp-muted)">
            {t("agency.currency")}
            <select name="currency" defaultValue={currency} disabled={!mayAct} className="h-10 rounded-lg border border-(--sp-line) bg-(--sp-surface) px-3 text-[15px] text-(--sp-ink)">
              {BILLING_CURRENCIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>
          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {rows.map((row) => (
              <div key={`${row.plan.id}:${row.period}`} className="flex flex-col gap-1 rounded-xl border border-(--sp-line) p-3">
                <Field
                  label={`${row.plan.name} · ${k(periodLabel(row.period))}`}
                  name={`price:${row.plan.id}:${row.period}`}
                  defaultValue={row.price ? priceInput(row.price, currency) : ""}
                  inputMode="decimal"
                  dir="ltr"
                  disabled={!mayAct}
                />
                <span className="text-[12.5px] text-(--sp-muted)" dir="auto">
                  {t("agency.yourCost", { price: formatAmount(row.cost, PRICE_CURRENCY) })}
                </span>
              </div>
            ))}
          </div>
          {mayAct ? (
            <div>
              <SubmitButton>{t("agency.savePrices")}</SubmitButton>
            </div>
          ) : null}
        </form>
      </KitSection>

      <KitSection title={t("agency.bankTitle")} titleId="agency-bank" description={t("agency.bankHint")}>
        <form action={saveAgencyBankAction} className="flex max-w-2xl flex-col gap-3" data-agency-bank-form="">
          <label className="flex flex-col gap-1.5 text-[13px] font-semibold text-(--sp-muted)">
            {t("agency.bankLabel")}
            <textarea
              name="bank"
              rows={4}
              maxLength={1000}
              defaultValue={sales?.bank ?? ""}
              disabled={!mayAct}
              className="rounded-lg border border-(--sp-line) bg-(--sp-surface) p-3 text-[15px] font-normal text-(--sp-ink)"
            />
          </label>
          {mayAct ? (
            <div>
              <SubmitButton>{t("agency.saveBank")}</SubmitButton>
            </div>
          ) : null}
        </form>
      </KitSection>

      <KitSection title={t("agency.gatewayTitle")} titleId="agency-gateway" description={t("agency.gatewayHint")}>
        {gateway ? (
          <KitCallout icon={providerTakes(gateway, currency) ? "check_circle" : "warning"} tone={providerTakes(gateway, currency) ? "success" : "warn"}>
            {providerTakes(gateway, currency) ? t("agency.gatewayNow", { name: PROVIDER_NAME[gateway] }) : t("agency.savedGatewayCurrency")}
          </KitCallout>
        ) : null}
        <form action={saveAgencyGatewayAction} className="mt-3 grid max-w-2xl gap-4 sm:grid-cols-2" data-agency-gateway="">
          <label className="flex flex-col gap-1.5 text-[13px] font-semibold text-(--sp-muted) sm:col-span-2">
            {t("agency.provider")}
            <select name="provider" defaultValue={gateway ?? "none"} disabled={!mayAct} className="h-10 w-fit rounded-lg border border-(--sp-line) bg-(--sp-surface) px-3 text-[15px] text-(--sp-ink)">
              <option value="none">{t("agency.gatewayNone")}</option>
              {AGENCY_GATEWAYS.map((g) => (
                <option key={g} value={g}>
                  {PROVIDER_NAME[g]}
                </option>
              ))}
            </select>
          </label>
          <span className="text-[13px] text-(--sp-muted) sm:col-span-2">{t("agency.keysHint")}</span>
          <Field label={t("agency.keySecret")} name="secretKey" dir="ltr" autoComplete="off" placeholder={saved?.provider === "stripe" ? (maskKey(saved.secretKey) ?? "") : saved?.provider === "kashier" ? (maskKey(saved.secretKey) ?? "") : saved?.provider === "paypal" ? (maskKey(saved.secret) ?? "") : ""} disabled={!mayAct} />
          <Field label={t("agency.keyPublishable")} name="publishableKey" dir="ltr" autoComplete="off" defaultValue={saved?.provider === "stripe" ? (saved.publishableKey ?? "") : ""} disabled={!mayAct} />
          <Field label={t("agency.keyClientId")} name="clientId" dir="ltr" autoComplete="off" defaultValue={saved?.provider === "paypal" ? saved.clientId : ""} disabled={!mayAct} />
          <Field label={t("agency.keyMerchantId")} name="merchantId" dir="ltr" autoComplete="off" defaultValue={saved?.provider === "kashier" ? saved.merchantId : ""} disabled={!mayAct} />
          <Field label={t("agency.keyApi")} name="apiKey" dir="ltr" autoComplete="off" placeholder={saved?.provider === "kashier" ? (maskKey(saved.apiKey) ?? "") : ""} disabled={!mayAct} />
          <label className="flex items-center gap-2 self-end text-[14px]">
            <input type="checkbox" name="sandbox" defaultChecked={saved ? saved.sandbox : false} disabled={!mayAct} />
            {t("agency.sandbox")}
          </label>
          {mayAct ? (
            <div className="sm:col-span-2">
              <SubmitButton>
                <Icon name="key" size={18} />
                {t("agency.saveGateway")}
              </SubmitButton>
            </div>
          ) : null}
        </form>
      </KitSection>
    </KitPage>
  );
}
