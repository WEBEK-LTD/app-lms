import { cancelMyTransferAction, payAgencySaleAction } from "@/app/actions/agency-sales";
import { SubmitButton } from "@/components/form";
import { Icon } from "@/components/icon";
import { KitCallout, KitSection } from "@/components/studio-page";
import { addonText } from "@/lib/addons/catalog";
import { agencyOffersFor, saleMethods, saleState, salesOf, saleTitles } from "@/lib/agencies/sales";
import { formatCents } from "@/lib/catalog/money";
import type { DashboardText } from "@/lib/dashboard-lang";
import type { DataStore } from "@/lib/data/store";
import type { Agency, App, Client, License } from "@/lib/data/types";
import { PROVIDER_NAME, providerTakes } from "@/lib/payments/provider";
import { salePeriodText } from "./sale-period";

const REASON_KEY = {
  waiting: "agency.clientErrWaiting",
  busy: "agency.errBusy",
  switched: "agency.clientErrSwitched",
  no_price: "agency.errNoPrice",
  plan: "agency.errPlan",
  lifetime: "agency.errLifetime",
} as const;

const KIND_KEY = { addon: "agency.kindAddon", storage: "agency.kindStorage", yalla: "agency.kindYalla" } as const;

/**
 * 92.6 The plan page of a client under an agency: the agency's own prices
 * for this app (92.6b and the add-ons, storage and Yalla LMS it sells), and how to pay the agency (its bank details, or its own
 * gateway); a transfer waiting for the agency, or a payment waiting for its
 * part. Yallapp's prices and card payment aren't shown to them.
 */
export async function AgencyPay({
  store,
  agency,
  client,
  app,
  license,
  text,
  sale: saleParam,
  reason,
}: {
  store: DataStore;
  agency: Agency;
  client: Client;
  app: App | null;
  license: License | null;
  text: DashboardText;
  sale?: string;
  reason?: string;
}) {
  const { t, lang } = text;
  const now = new Date();
  const sales = salesOf(agency);
  const offers = await agencyOffersFor(store, { agency, client, app, license, now });
  const methods = saleMethods(sales);
  const card = methods.card && sales && providerTakes(methods.card, sales.currency) ? methods.card : null;
  // This app's, and the account's Yalla LMS.
  const mine = (await store.listAgencySales({ clientId: client.id, limit: 30 })).filter((s) => s.agencyId === agency.id);
  const recent = mine.filter((s) => s.appId === null || s.appId === app?.id);
  // One transfer at a time for the whole account (whichever app it was for).
  const transfer = mine.find((s) => s.method === "bank" && s.status === "pending") ?? null;
  const waiting = recent.find((s) => saleState(s) === "waiting") ?? null;
  const titles = await saleTitles(store, transfer ? [transfer] : [], lang);
  const offerName = (offer: (typeof offers)[number]) => (offer.addon ? addonText(offer.addon, lang).name : offer.name);
  const money = (cents: number, currency: string) => formatCents(cents, currency, lang, { exact: true });
  const name = agency.name;
  const error = saleParam === "error" ? (reason && reason in REASON_KEY ? t(REASON_KEY[reason as keyof typeof REASON_KEY], { agency: name }) : t("agency.clientErr", { agency: name })) : "";

  return (
    <KitSection id="agency-pay" titleId="h-agency-pay" title={t("agency.clientPayTitle", { agency: name })} description={offers.length ? t("agency.clientPayIntro", { agency: name }) : undefined} data-agency-client-pay="">
      {saleParam === "sent" ? (
        <KitCallout tone="success" icon="check_circle" role="status">
          {t("agency.clientSentDone", { agency: name })}
        </KitCallout>
      ) : saleParam === "paid" ? (
        <KitCallout tone="success" icon="check_circle" role="status">
          {waiting ? t("agency.clientPaidWaiting", { agency: name }) : t("agency.clientCardPaid")}
        </KitCallout>
      ) : saleParam === "pending" ? (
        <KitCallout icon="schedule" role="status">
          {t("agency.clientCardPending")}
        </KitCallout>
      ) : saleParam === "failed" ? (
        <KitCallout tone="danger" icon="error" role="alert">
          {t("agency.clientCardFailed")}
        </KitCallout>
      ) : null}
      {error ? (
        <KitCallout tone="danger" icon="error" role="alert">
          {error}
        </KitCallout>
      ) : null}
      {waiting && saleParam !== "paid" ? (
        <KitCallout icon="hourglass_top" role="status">
          {t("agency.clientPaidWaiting", { agency: name })}
        </KitCallout>
      ) : null}

      {transfer ? (
        <div className="flex flex-col gap-3 rounded-2xl bg-(--sp-soft) p-4" data-agency-transfer="">
          <p className="m-0 text-[15px]">
            {t("agency.clientWaitingTransfer", { amount: money(transfer.amountCents, transfer.currency), plan: `${titles.get(transfer.id) ?? ""} · ${salePeriodText(transfer.kind, transfer.period, text)}`, agency: name })}
          </p>
          {sales?.bank ? <p className="m-0 text-[14px] whitespace-pre-line text-(--sp-muted)">{sales.bank}</p> : null}
          <form action={cancelMyTransferAction}>
            <input type="hidden" name="saleId" value={transfer.id} />
            <SubmitButton variant="secondary" className="h-9 px-3 text-sm">
              {t("agency.clientTakeBack")}
            </SubmitButton>
          </form>
        </div>
      ) : offers.length && (methods.bank || card) ? (
        <form action={payAgencySaleAction} className="flex flex-col gap-4" data-agency-client-form="">
          <input type="hidden" name="appId" value={app?.id ?? ""} />
          <fieldset className="m-0 grid gap-2.5 border-0 p-0 sm:grid-cols-2">
            <legend className="sr-only">{t("agency.choosePlan")}</legend>
            {offers.map((offer, i) => (
              <label
                key={offer.key}
                className="flex cursor-pointer items-start gap-3 rounded-xl border border-(--sp-line) p-4 transition-colors has-[:checked]:border-accent has-[:checked]:bg-(--sp-surface)"
              >
                <input type="radio" name="choice" value={offer.key} defaultChecked={i === 0} required className="mt-1" />
                <span className="flex min-w-0 flex-col gap-0.5">
                  {offer.kind !== "plan" ? <span className="text-[12.5px] font-semibold text-(--sp-muted)">{t(KIND_KEY[offer.kind])}</span> : null}
                  <span className="font-semibold">
                    <bdi>{offerName(offer)}</bdi> · {salePeriodText(offer.kind, offer.period, text)}
                  </span>
                  <span className="text-[18px] font-bold tabular-nums" dir="ltr">
                    {money(offer.cents, sales!.currency)}
                  </span>
                </span>
              </label>
            ))}
          </fieldset>
          {methods.bank ? (
            <div className="flex flex-col gap-1.5 rounded-2xl bg-(--sp-soft) p-4" data-agency-bank="">
              <span className="text-[13px] font-semibold text-(--sp-muted)">{t("agency.clientBankDetails")}</span>
              <p className="m-0 text-[14.5px] whitespace-pre-line">{sales!.bank}</p>
            </div>
          ) : null}
          <div className="flex flex-wrap items-center gap-2">
            {card ? (
              <SubmitButton name="method" value="card" pendingFor={{ name: "method", value: "card" }}>
                <Icon name="credit_card" size={18} />
                {t("agency.clientByCard", { gateway: PROVIDER_NAME[card] })}
              </SubmitButton>
            ) : null}
            {methods.bank ? (
              <SubmitButton name="method" value="bank" variant={card ? "secondary" : "primary"} pendingFor={{ name: "method", value: "bank" }}>
                <Icon name="check_circle" size={18} />
                {t("agency.clientSent")}
              </SubmitButton>
            ) : null}
          </div>
        </form>
      ) : !waiting ? (
        <KitCallout icon="info" role="status">
          {t("agency.clientNoSales", { agency: name })}
        </KitCallout>
      ) : null}
    </KitSection>
  );
}
