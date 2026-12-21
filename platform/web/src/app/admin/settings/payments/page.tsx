import type { Metadata } from "next";
import { resetPlatformSettingAction } from "@/app/actions/admin-settings";
import { SubmitButton } from "@/components/form";
import { formatDateTime } from "@/components/ui";
import { ReadOnly } from "@/components/read-only";
import { can } from "@/lib/admin/permissions";
import { requireAdmin } from "@/lib/auth/session";
import { getStore } from "@/lib/data";
import type { PlatformSetting } from "@/lib/data/types";
import { appUrl } from "@/lib/env";
import { isYallappLocalProvider, PROVIDER_NAME } from "@/lib/payments/provider";
import { YALLAPP_PAYPAL_EVENTS } from "@/lib/payments/paypal-subscriptions";
import { YALLAPP_STRIPE_EVENTS } from "@/lib/payments/stripe-subscriptions";
import { billingMethods, platformSettings } from "@/lib/settings/platform";
import { FawaterkSettingForm, IyzicoSettingForm, KashierSettingForm, PaypalSettingForm, PlanBillingForm, StripeSettingForm, TestPaymentAccountForm } from "../forms";
import { Section } from "../parts";

export const metadata: Metadata = { title: "Payments · Settings" };
export const dynamic = "force-dynamic";

/** 95.1 Settings › Payments: the gateway for Yallapp's plans, and Yallapp's own accounts with each gateway. */
export default async function PaymentSettingsPage() {
  const { adminRole } = await requireAdmin();
  const settings = await platformSettings(await getStore(), { fresh: true });
  const iyzico = settings.get("iyzico") as PlatformSetting<"iyzico"> | undefined;
  // 37 Kashier and Fawaterk. 72 Only for Yallapp's own plan payments: the old marketplace's provider choice is gone.
  const kashier = settings.get("kashier") as PlatformSetting<"kashier"> | undefined;
  const fawaterk = settings.get("fawaterk") as PlatformSetting<"fawaterk"> | undefined;
  // 291.3 Yallapp's own Stripe and PayPal accounts, in dollars.
  const stripe = settings.get("stripe") as PlatformSetting<"stripe"> | undefined;
  const paypal = settings.get("paypal") as PlatformSetting<"paypal"> | undefined;
  const accounts = { iyzico: Boolean(iyzico), kashier: Boolean(kashier), fawaterk: Boolean(fawaterk), stripe: Boolean(stripe), paypal: Boolean(paypal) };
  // 52 Yallapp's own plans: their gateway (Kashier until set) and the pound-to-dollar rate.
  const billing = settings.get("billing") as PlatformSetting<"billing"> | undefined;
  const planProvider = billing && isYallappLocalProvider(billing.value.planProvider) ? billing.value.planProvider : "kashier";
  // 291.3 The ways clients choose from at checkout.
  const methods = billingMethods({ planProvider, methods: billing?.value.methods });
  const offered = methods.filter((m) => accounts[m]);

  return (
    <ReadOnly when={!can(adminRole, "settings.edit")} what="change platform settings">
      {/* 52 Yallapp's own plans and add-ons: the gateway they're paid through and the rate for their dollar prices. */}
      <Section
        id="h-plan-billing"
        title="Yallapp's plan payments"
        text="Clients choose how to pay Yallapp's plans and add-ons among the ways turned on here. Stripe (card) and PayPal charge the dollar price, and renew each period on their own until the client stops it (PayPal: monthly and yearly; its other periods and lifetime are paid once). Kashier and Fawaterk charge the pound price; iyzico takes no pounds, so with iyzico the dollar price is charged. These are paid by hand each period. Payments already started finish with the account they started with."
      >
        <p className="m-0 text-sm text-muted">
          Now: {methods.map((m) => PROVIDER_NAME[m]).join(", ")}
          {billing ? `, set by ${billing.updatedBy}, ${formatDateTime(billing.updatedAt)}` : " (the default)"}.
          {billing?.value.egpPerUsd ? ` 1 US dollar = ${billing.value.egpPerUsd} Egyptian pounds.` : " No exchange rate: only prices with their own dollar figure show in dollars."}
          {/* 291.3 A way whose account isn't saved isn't offered; with none saved, there's no card payment at all. */}
          {methods
            .filter((m) => !accounts[m])
            .map((m) => ` Yallapp's ${PROVIDER_NAME[m]} account isn't set: ${offered.length ? "it isn't offered" : "card payments for plans are off"}.`)
            .join("")}
        </p>
        <PlanBillingForm provider={planProvider} rate={billing?.value.egpPerUsd ? String(billing.value.egpPerUsd) : ""} methods={methods.map((m) => (m === planProvider ? "local" : m))} />
      </Section>

      {/* 291.3 Yallapp's own Stripe account: card payments in dollars, 291.4 renewed by Stripe each period. */}
      <Section
        id="h-stripe"
        title="Yallapp's Stripe account"
        text={`Yallapp's own Stripe account, for cards in US dollars (Stripe shows each client their own currency at checkout). Nothing is made in Stripe's Dashboard beforehand: each payment carries what it pays for. Add a webhook endpoint in Stripe › Developers › Webhooks at ${appUrl()}/api/pay/stripe/yallapp with the events ${YALLAPP_STRIPE_EVENTS.join(", ")}, and paste its signing secret here: it tells Yallapp of each renewal at once (the invoice is then read back from Stripe), and an hourly check catches any it missed. To let clients change their card, save the Customer portal once in Stripe › Settings › Billing.`}
      >
        {stripe ? (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="m-0 text-sm text-muted">
              {stripe.value.sandbox ? "Test" : "Live"} key saved by {stripe.updatedBy}, {formatDateTime(stripe.updatedAt)}. {stripe.value.webhookSecretEncrypted ? "Webhook signing secret saved." : "No webhook signing secret yet: renewals are found by the hourly check only, so they can show an hour late."}
            </p>
            <form action={resetPlatformSettingAction}>
              <input type="hidden" name="key" value="stripe" />
              <SubmitButton variant="secondary" className="h-9 px-3 text-sm">
                Remove keys
              </SubmitButton>
            </form>
          </div>
        ) : (
          <p className="m-0 text-sm text-muted">Now: not set.</p>
        )}
        <StripeSettingForm saved={Boolean(stripe?.value.webhookSecretEncrypted)} />
        {stripe ? <TestPaymentAccountForm provider="stripe" /> : null}
      </Section>

      {/* 291.3 Yallapp's own PayPal app: 291.5 monthly and yearly renewed by PayPal. */}
      <Section
        id="h-paypal"
        title="Yallapp's PayPal account"
        text={`Yallapp's own PayPal REST app (developer.paypal.com › Apps & Credentials), in US dollars. Monthly and yearly payments are PayPal subscriptions: the product and plan for each price are made through PayPal's API the first time it's sold. Add a webhook to the app at ${appUrl()}/api/pay/paypal/yallapp with the events ${YALLAPP_PAYPAL_EVENTS.join(", ")}, and paste its ID here: PayPal verifies each one before it's read.`}
      >
        {paypal ? (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="m-0 text-sm text-muted">
              {paypal.value.sandbox ? "Sandbox" : "Live"} app {paypal.value.clientId.slice(0, 8)}… saved by {paypal.updatedBy}, {formatDateTime(paypal.updatedAt)}. {paypal.value.webhookId ? `Webhook ${paypal.value.webhookId}.` : "No webhook ID yet: renewals are found by the hourly check only, so they can show an hour late."}
            </p>
            <form action={resetPlatformSettingAction}>
              <input type="hidden" name="key" value="paypal" />
              <SubmitButton variant="secondary" className="h-9 px-3 text-sm">
                Remove keys
              </SubmitButton>
            </form>
          </div>
        ) : (
          <p className="m-0 text-sm text-muted">Now: not set.</p>
        )}
        <PaypalSettingForm clientId={paypal?.value.clientId ?? ""} sandbox={paypal?.value.sandbox ?? true} webhookId={paypal?.value.webhookId ?? ""} />
        {paypal ? <TestPaymentAccountForm provider="paypal" /> : null}
      </Section>

      <Section
        id="h-iyzico"
        title="Yallapp's iyzico account"
        text="Yallapp's own iyzico merchant account (Türkiye), for plan payments when iyzico is the gateway above. Clients take their own customers' payments in their own accounts, on their Products page: Yallapp never collects payments for them."
      >
        {iyzico ? (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="m-0 text-sm text-muted">
              {iyzico.value.sandbox ? "Sandbox" : "Live"} keys saved by {iyzico.updatedBy}, {formatDateTime(iyzico.updatedAt)}.
            </p>
            <form action={resetPlatformSettingAction}>
              <input type="hidden" name="key" value="iyzico" />
              <SubmitButton variant="secondary" className="h-9 px-3 text-sm">
                Remove keys
              </SubmitButton>
            </form>
          </div>
        ) : (
          <p className="m-0 text-sm text-muted">Now: not set.</p>
        )}
        <IyzicoSettingForm sandbox={iyzico?.value.sandbox ?? true} />
        {iyzico ? <TestPaymentAccountForm provider="iyzico" /> : null}
      </Section>

      <Section
        id="h-kashier"
        title="Yallapp's Kashier account"
        text={`Yallapp's own Kashier account (Egypt): its merchant ID, and the Payment API key and secret key from Kashier's dashboard (test and live keys differ). Payments come back to ${appUrl()}/api/pay/kashier/… and are confirmed by reading them back from Kashier. Payments made with test keys show in Kashier's dashboard in its Test mode only.`}
      >
        {kashier ? (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="m-0 text-sm text-muted">
              {kashier.value.sandbox ? "Test" : "Live"} keys for {kashier.value.merchantId} saved by {kashier.updatedBy}, {formatDateTime(kashier.updatedAt)}.
            </p>
            <form action={resetPlatformSettingAction}>
              <input type="hidden" name="key" value="kashier" />
              <SubmitButton variant="secondary" className="h-9 px-3 text-sm">
                Remove keys
              </SubmitButton>
            </form>
          </div>
        ) : (
          <p className="m-0 text-sm text-muted">Now: not set.</p>
        )}
        <KashierSettingForm merchantId={kashier?.value.merchantId ?? ""} sandbox={kashier?.value.sandbox ?? true} />
        {kashier ? <TestPaymentAccountForm provider="kashier" /> : null}
      </Section>

      <Section
        id="h-fawaterk"
        title="Yallapp's Fawaterk account"
        text={`Yallapp's own Fawaterk account (Egypt): the API key from Fawaterk's dashboard (staging and live keys differ). Payments come back to ${appUrl()}/api/pay/fawaterk/… and are confirmed by reading the invoice back from Fawaterk.`}
      >
        {fawaterk ? (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="m-0 text-sm text-muted">
              {fawaterk.value.sandbox ? "Staging" : "Live"} key saved by {fawaterk.updatedBy}, {formatDateTime(fawaterk.updatedAt)}.
            </p>
            <form action={resetPlatformSettingAction}>
              <input type="hidden" name="key" value="fawaterk" />
              <SubmitButton variant="secondary" className="h-9 px-3 text-sm">
                Remove key
              </SubmitButton>
            </form>
          </div>
        ) : (
          <p className="m-0 text-sm text-muted">Now: not set.</p>
        )}
        <FawaterkSettingForm sandbox={fawaterk?.value.sandbox ?? true} />
        {fawaterk ? <TestPaymentAccountForm provider="fawaterk" /> : null}
      </Section>
    </ReadOnly>
  );
}
