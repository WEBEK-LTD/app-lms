import type { Metadata } from "next";
import { topUpAgencyAction } from "@/app/actions/agency-billing";
import { Field, SubmitButton } from "@/components/form";
import { Icon } from "@/components/icon";
import { KitCallout, KitEmpty, KitHeader, KitHero, KitList, KitPage, KitRow, KitSection, KitStat, KitStatus, kit } from "@/components/studio-page";
import { agencyBalance, agencyBilling, BALANCE_CURRENCY } from "@/lib/agencies/billing";
import { formatAmount } from "@/lib/billing/prices";
import { dashboardText } from "@/lib/dashboard-lang";
import { getStore } from "@/lib/data";
import type { AgencyLedgerKind } from "@/lib/data/types";
import { needsBillingAddress, providerTakes } from "@/lib/payments/provider";
import { yallappBilling } from "@/lib/settings/platform";
import { loadAgencyPage } from "../load";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await dashboardText()).t("agency.billingTitle") };
}

const KIND_KEY: Record<AgencyLedgerKind, "agency.kindTopup" | "agency.kindCharge" | "agency.kindRefund" | "agency.kindAdjust"> = {
  topup: "agency.kindTopup",
  charge: "agency.kindCharge",
  refund: "agency.kindRefund",
  adjust: "agency.kindAdjust",
};

const ERROR_KEY = {
  amount: "agency.errAmount",
  billing: "agency.errBilling",
  no_card: "agency.errNoCard",
  gateway: "agency.errGateway",
  busy: "agency.errBusy",
  off: "agency.errOff",
  paused: "agency.errPaused",
} as const;

/**
 * 92.5 The agency's billing: its balance and its statement (each top-up,
 * each plan paid from it, money back and our team's corrections), a card
 * top-up when the team turned the balance on, and the plans it paid by card.
 */
export default async function AgencyBillingPage({ searchParams }: PageProps<"/agency/billing">) {
  const { agency, discount, mayAct } = await loadAgencyPage();
  const { t, date } = await dashboardText();
  const store = await getStore();
  const params = await searchParams;
  const [billing, balance, ledger, paid, gateway] = await Promise.all([
    agencyBilling(store),
    agencyBalance(store, agency.id),
    store.listAgencyLedger(agency.id, 200),
    store.listPlanPayments({ agencyId: agency.id, status: "paid", limit: 100 }),
    yallappBilling(store),
  ]);
  const byCard = paid.filter((p) => p.purpose === "plan" && p.method !== "agency_balance");
  const cardTopUp = mayAct && billing.balance && providerTakes(gateway.planProvider, "EGP");
  const error = typeof params.error === "string" && params.error in ERROR_KEY ? t(ERROR_KEY[params.error as keyof typeof ERROR_KEY]) : "";
  const payment = typeof params.payment === "string" ? params.payment : "";
  // The statement by month, newest first.
  const months = new Map<string, typeof ledger>();
  for (const line of ledger) {
    const key = line.createdAt.toISOString().slice(0, 7);
    months.set(key, [...(months.get(key) ?? []), line]);
  }
  const monthName = (key: string) => date(new Date(`${key}-15T00:00:00Z`), { month: "long", year: "numeric" });

  return (
    <KitPage>
      <KitHeader
        title={t("agency.billingTitle")}
        description={t("agency.billingIntro")}
        back={{ href: "/agency", label: agency.name }}
        actions={
          ledger.length ? (
            <a href="/agency/billing/statement" className={kit.quiet} download>
              <Icon name="download" size={18} />
              {t("agency.download")}
            </a>
          ) : null
        }
      />
      {payment === "paid" ? (
        <KitCallout icon="check_circle" tone="success" role="status">
          {t("agency.topUpDone")}
        </KitCallout>
      ) : payment === "pending" ? (
        <KitCallout icon="schedule" tone="warn" role="status">
          {t("agency.topUpPending")}
        </KitCallout>
      ) : payment === "failed" ? (
        <KitCallout icon="error" tone="danger" role="alert">
          {t("agency.topUpFailed")}
        </KitCallout>
      ) : null}
      {error ? (
        <KitCallout icon="error" tone="danger" role="alert">
          {error}
        </KitCallout>
      ) : null}
      {!billing.balance && !billing.perApp ? (
        <KitCallout icon="info" tone="info">
          {t("agency.billingOff")}
        </KitCallout>
      ) : null}

      {billing.balance || ledger.length ? (
        <KitHero
          label={t("agency.balance")}
          stats={
            <>
              <KitStat label={t("agency.balance")} icon="payments" value={<span dir="ltr">{formatAmount(balance, BALANCE_CURRENCY)}</span>} hint={t("agency.balanceHint")} tone="accent" />
              <KitStat label={t("agency.discount", { percent: discount })} icon="sell" value={discount} />
            </>
          }
          data-agency-balance=""
        />
      ) : null}

      {cardTopUp ? (
        <KitSection title={t("agency.topUp")} titleId="agency-topup" description={t("agency.topUpHint")}>
          <form action={topUpAgencyAction} className="grid max-w-2xl gap-4 sm:grid-cols-2" data-agency-topup="">
            <Field label={t("agency.amount")} name="amount" inputMode="decimal" required dir="ltr" placeholder="5000" />
            {needsBillingAddress(gateway.planProvider) ? (
              <>
                <Field label={t("agency.city")} name="city" required autoComplete="address-level2" />
                <Field label={t("agency.address")} name="address" required autoComplete="street-address" className="sm:col-span-2" />
              </>
            ) : null}
            <div className="sm:col-span-2">
              <SubmitButton>
                <Icon name="credit_card" size={18} />
                {t("agency.topUpButton")}
              </SubmitButton>
            </div>
          </form>
        </KitSection>
      ) : null}

      <KitSection title={t("agency.statement")} titleId="agency-statement" flush data-agency-statement="">
        {ledger.length ? (
          [...months].map(([key, lines]) => (
            <div key={key}>
              <h3 className="m-0 border-t border-(--sp-line) px-5 pt-4 pb-1 text-[13px] font-semibold text-(--sp-muted) first:border-t-0">{monthName(key)}</h3>
              <KitList label={monthName(key)}>
                {lines.map((line) => (
                  <KitRow
                    key={line.id}
                    data-agency-line={line.kind}
                    title={t(KIND_KEY[line.kind])}
                    meta={
                      <span>
                        {line.note} · {date(line.createdAt)}
                      </span>
                    }
                    actions={
                      <span className={`text-[15px] font-semibold tabular-nums ${line.amountCents < 0 ? "text-(--sp-ink)" : "text-success"}`} dir="ltr">
                        {line.amountCents > 0 ? "+" : ""}
                        {formatAmount(line.amountCents, line.currency)}
                      </span>
                    }
                  />
                ))}
              </KitList>
            </div>
          ))
        ) : (
          <KitEmpty icon="receipt_long" title={t("agency.statementNone")} />
        )}
      </KitSection>

      {byCard.length ? (
        <KitSection title={t("agency.cardPaid")} titleId="agency-card-paid" flush>
          <KitList label={t("agency.cardPaid")}>
            {byCard.map((p) => (
              <KitRow
                key={p.id}
                title={p.plan ?? ""}
                meta={date(p.paidAt ?? p.createdAt)}
                actions={
                  <KitStatus tone="success">
                    <span dir="ltr">{formatAmount(p.amountCents, p.currency)}</span>
                  </KitStatus>
                }
              />
            ))}
          </KitList>
        </KitSection>
      ) : null}
    </KitPage>
  );
}
