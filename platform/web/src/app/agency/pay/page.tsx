import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { payAgencyPlanAction } from "@/app/actions/agency-billing";
import { Field, SubmitButton } from "@/components/form";
import { Icon } from "@/components/icon";
import { KitCallout, KitHeader, KitPage, KitSection, kit } from "@/components/studio-page";
import { agencyBalance, agencyBilling, BALANCE_CURRENCY, discountFor } from "@/lib/agencies/billing";
import { wholesaleCents } from "@/lib/agencies/tiers";
import { currentPlanId, lifetimeLocked } from "@/lib/billing/plan-change";
import { periodLabel } from "@/lib/billing/periods";
import { formatAmount } from "@/lib/billing/prices";
import { dashboardText } from "@/lib/dashboard-lang";
import { getStore } from "@/lib/data";
import { planFitsSection, planPayableFor, planPeriods } from "@/lib/plans";
import { needsBillingAddress } from "@/lib/payments/provider";
import { getPlans, yallappBilling } from "@/lib/settings/platform";
import { loadAgencyPage } from "../load";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await dashboardText()).t("agency.pay") };
}

const ERROR_KEY = {
  billing: "agency.errBilling",
  no_card: "agency.errNoCard",
  gateway: "agency.errGateway",
  busy: "agency.errBusy",
  off: "agency.errOff",
  paused: "agency.errPaused",
  short: "agency.errShort",
  not_theirs: "agency.errNotTheirs",
  no_app: "agency.errNotTheirs",
  lifetime: "agency.errLifetime",
  plan: "agency.errPlan",
  no_price: "agency.errNoPrice",
} as const;

/**
 * 92.5 The agency pays a client's app plan at its own price: the plans the
 * app can be on, each period at the list price and at the agency's, and how
 * it pays (its balance, or a card), as the team turned them on.
 */
export default async function AgencyPayPage({ searchParams }: PageProps<"/agency/pay">) {
  const { agency, discount, mayAct } = await loadAgencyPage();
  const { t, k } = await dashboardText();
  const store = await getStore();
  const params = await searchParams;
  const appId = typeof params.app === "string" ? params.app.slice(0, 36) : "";
  const app = appId ? await store.getAppById(appId) : null;
  const client = app ? await store.getClientById(app.clientId) : null;
  if (!app || !client || client.agencyId !== agency.id || !mayAct) redirect("/agency/clients");
  const [billing, balance, discountBp, plans, license, owner, gateway] = await Promise.all([
    agencyBilling(store),
    agencyBalance(store, agency.id),
    discountFor(store, agency),
    getPlans(store),
    store.getLicenseForApp(client.id, app.id),
    store.getUserById(client.userId),
    yallappBilling(store),
  ]);
  if (!billing.balance && !billing.perApp) redirect("/agency/billing");
  const now = new Date();
  const current = license ? currentPlanId(license, now) : null;
  const choices = lifetimeLocked(license)
    ? []
    : Object.values(plans)
        .filter((plan) => planFitsSection(plan.id, app.section) && planPayableFor(plan, current))
        .flatMap((plan) => planPeriods(plan).map((period) => ({ plan, period, list: period.price.egpCents, own: wholesaleCents(period.price.egpCents, discountBp) })));
  const appName = app.appName?.trim() || k("Untitled app");
  const error = typeof params.error === "string" && params.error in ERROR_KEY ? t(ERROR_KEY[params.error as keyof typeof ERROR_KEY]) : "";
  const money = (cents: number) => formatAmount(cents, BALANCE_CURRENCY);

  return (
    <KitPage>
      <KitHeader title={t("agency.payTitle", { app: appName })} description={t("agency.payIntro", { percent: discount })} back={{ href: "/agency/clients", label: t("agency.clients") }} />
      {error ? (
        <KitCallout icon="error" tone="danger" role="alert">
          {error}
        </KitCallout>
      ) : null}
      {lifetimeLocked(license) ? (
        <KitCallout icon="info" tone="info">
          {t("agency.errLifetime")}
        </KitCallout>
      ) : null}
      {choices.length ? (
        <form action={payAgencyPlanAction} className="flex flex-col gap-5" data-agency-pay="">
          <input type="hidden" name="appId" value={app.id} />
          <KitSection title={t("agency.choosePlan")} titleId="agency-pay-plan" description={t("agency.payClient", { name: owner?.name ?? "" })}>
            <fieldset className="m-0 grid gap-2.5 border-0 p-0 sm:grid-cols-2">
              <legend className="sr-only">{t("agency.choosePlan")}</legend>
              {choices.map((choice, i) => (
                <label
                  key={`${choice.plan.id}:${choice.period.key}`}
                  className="flex cursor-pointer items-start gap-3 rounded-xl border border-(--sp-line) p-4 transition-colors has-[:checked]:border-accent has-[:checked]:bg-(--sp-surface)"
                >
                  <input type="radio" name="choice" value={`${choice.plan.id}:${choice.period.key}`} defaultChecked={i === 0} required className="mt-1" />
                  <span className="flex min-w-0 flex-col gap-0.5">
                    <span className="font-semibold">
                      {choice.plan.name} · {k(periodLabel(choice.period.key))}
                    </span>
                    <span className="text-[18px] font-bold tabular-nums" dir="ltr">
                      {money(choice.own)}
                    </span>
                    <span className="text-[13px] text-(--sp-muted) line-through" dir="ltr">
                      {t("agency.listPrice", { price: money(choice.list) })}
                    </span>
                  </span>
                </label>
              ))}
            </fieldset>
          </KitSection>
          <KitSection title={t("agency.payWith")} titleId="agency-pay-with">
            <fieldset className="m-0 flex flex-col gap-2.5 border-0 p-0">
              <legend className="sr-only">{t("agency.payWith")}</legend>
              {billing.balance ? (
                <label className="flex cursor-pointer items-center gap-3 text-[14.5px]">
                  <input type="radio" name="method" value="balance" defaultChecked />
                  <Icon name="payments" size={19} />
                  <span dir="auto">{t("agency.fromBalance", { balance: money(balance) })}</span>
                </label>
              ) : null}
              {billing.perApp ? (
                <label className="flex cursor-pointer items-center gap-3 text-[14.5px]">
                  <input type="radio" name="method" value="card" defaultChecked={!billing.balance} />
                  <Icon name="credit_card" size={19} />
                  {t("agency.byCard")}
                </label>
              ) : null}
            </fieldset>
            {billing.perApp && needsBillingAddress(gateway.planProvider) ? (
              <div className="mt-4 grid max-w-2xl gap-4 border-t border-(--sp-line) pt-4 sm:grid-cols-2">
                <span className="text-[13px] font-semibold text-(--sp-muted) sm:col-span-2">{t("agency.cardFields")}</span>
                <Field label={t("agency.city")} name="city" autoComplete="address-level2" />
                <Field label={t("agency.address")} name="address" autoComplete="street-address" />
              </div>
            ) : null}
          </KitSection>
          <div className="flex flex-wrap items-center gap-2">
            <SubmitButton>{t("agency.payButton")}</SubmitButton>
            <Link href="/agency/clients" className={kit.ghost}>
              {t("agency.cancel")}
            </Link>
          </div>
        </form>
      ) : !lifetimeLocked(license) ? (
        <KitCallout icon="info" tone="info">
          {t("agency.noPlans")}
        </KitCallout>
      ) : null}
    </KitPage>
  );
}
