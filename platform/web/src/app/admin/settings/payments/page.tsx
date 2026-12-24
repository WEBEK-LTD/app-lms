import type { Metadata } from "next";
import { resetPlatformSettingAction } from "@/app/actions/admin-settings";
import { SubmitButton } from "@/components/form";
import { ConfirmSubmit } from "@/components/studio-market/confirm";
import { btn, formatDateTime, Notice } from "@/components/ui";
import { ReadOnly } from "@/components/read-only";
import { can } from "@/lib/admin/permissions";
import { requireAdmin } from "@/lib/auth/session";
import { egpRateText } from "@/lib/billing/prices";
import { realRenewals, renewalsLeft } from "@/lib/billing/renewal-keys";
import { PAYPAL_WEBHOOK_PATH, STRIPE_WEBHOOK_PATH } from "@/lib/billing/webhook-check";
import { getStore } from "@/lib/data";
import type { PlatformSetting } from "@/lib/data/types";
import { appUrl } from "@/lib/env";
import { isYallappLocalProvider, PROVIDER_NAME } from "@/lib/payments/provider";
import { YALLAPP_PAYPAL_EVENTS } from "@/lib/payments/paypal-subscriptions";
import { YALLAPP_STRIPE_EVENTS } from "@/lib/payments/stripe-subscriptions";
import { billingMethods, platformSettings, poundsOfTheDay } from "@/lib/settings/platform";
import { FawaterkSettingForm, IyzicoSettingForm, KashierSettingForm, PaymentTestersForm, PaypalSettingForm, PlanBillingForm, StripeSettingForm, TestPaymentAccountForm } from "../forms";
import { Section } from "../parts";
import { WebhookSteps } from "./webhook-steps";

export const metadata: Metadata = { title: "Payments · Settings" };
export const dynamic = "force-dynamic";

/** 291.15 The account is saved, but clients aren't offered it at checkout yet. */
function NotOffered({ name }: { name: string }) {
  return (
    <Notice tone="warn" icon="warning">
      Clients can&apos;t pay this way yet: under “Yallapp&apos;s plan payments” above, tick “{name}” and press Save plan payments.
    </Notice>
  );
}

/** 95.1 Settings › Payments: the gateway for Yallapp's plans, and Yallapp's own accounts with each gateway. */
export default async function PaymentSettingsPage() {
  const { adminRole } = await requireAdmin();
  const store = await getStore();
  // 291.12 What clients renew through Yallapp's Stripe and PayPal accounts: asked about before their keys are removed.
  const [settings, renewals] = await Promise.all([platformSettings(store, { fresh: true }), realRenewals(store)]);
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
  // 291.16 The rate in use: the team's, else the day's; the page says which.
  const typedRate = billing?.value.egpPerUsd || null;
  const dayRate = poundsOfTheDay(settings);
  const rateNow = typedRate
    ? `${egpRateText(typedRate)}.`
    : dayRate
      ? `No rate typed, so the day's is used: ${egpRateText(dayRate)} (Settings › Currencies).`
      : "No exchange rate: only prices with their own dollar figure show in dollars.";
  // 291.3 The ways clients choose from at checkout.
  const methods = billingMethods({ planProvider, methods: billing?.value.methods });
  const offered = methods.filter((m) => accounts[m]);
  // 291.12 The ones with test keys: only the accounts listed for it can pay with them.
  const saved = { iyzico, kashier, fawaterk, stripe, paypal };
  const testing = offered.filter((m) => saved[m]?.value.sandbox);
  const testers = settings.get("paymentTesters") as PlatformSetting<"paymentTesters"> | undefined;
  const testerEmails = Array.isArray(testers?.value.emails) ? testers.value.emails : [];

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
          {` ${rateNow}`}
          {/* 291.3 A way whose account isn't saved isn't offered; with none saved, there's no card payment at all. */}
          {methods
            .filter((m) => !accounts[m])
            .map((m) => ` Yallapp's ${PROVIDER_NAME[m]} account isn't set: ${offered.length ? "it isn't offered" : "card payments for plans are off"}.`)
            .join("")}
        </p>
        {testing.length ? (
          <Notice tone="warn" icon="warning">
            {testing.map((m) => PROVIDER_NAME[m]).join(" and ")} {testing.length === 1 ? "has" : "have"} test keys, so{" "}
            {testerEmails.length ? `only the ${testerEmails.length === 1 ? "account" : `${testerEmails.length} accounts`} listed below can pay that way` : "nobody can pay that way: no account is listed below"}. Clients can once live keys are saved.
          </Notice>
        ) : null}
        <PlanBillingForm provider={planProvider} rate={typedRate ? String(typedRate) : ""} dayRate={dayRate ? String(Number(dayRate.toFixed(4))) : null} methods={methods.map((m) => (m === planProvider ? "local" : m))} />
      </Section>

      {/* 291.12 A test payment gives what it pays for: only these accounts can make one. */}
      <Section
        id="h-testers"
        title="Accounts that can pay with test keys"
        text="Test keys take no money, but what is paid for with them is really given: with a gateway's public test card, anyone could have a plan for free. So while an account below has test keys, only the accounts listed here can pay through it, and nobody else sees that way to pay. List your own test account, try a payment, then save the live keys."
      >
        <p className="m-0 text-sm text-muted">
          Now: {testerEmails.length ? `${testerEmails.length === 1 ? "1 account" : `${testerEmails.length} accounts`}, saved by ${testers!.updatedBy}, ${formatDateTime(testers!.updatedAt)}` : "nobody"}.
        </p>
        <PaymentTestersForm emails={testerEmails} />
      </Section>

      {/* 291.3 Yallapp's own Stripe account: card payments in dollars, 291.4 renewed by Stripe each period. */}
      <Section
        id="h-stripe"
        title="Yallapp's Stripe account"
        text="Yallapp's own Stripe account, for cards in US dollars. Stripe also shows each client the price in their own currency when Adaptive Pricing is on in its payment settings and US dollars are one of the account's settlement currencies. Only the webhook below is made in Stripe's Dashboard beforehand: each payment carries what it pays for. The webhook tells Yallapp of each renewal at once (the invoice is then read back from Stripe), and an hourly check catches any it missed."
      >
        {stripe ? (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="m-0 text-sm text-muted">
              {stripe.value.sandbox ? "Test" : "Live"} key saved by {stripe.updatedBy}, {formatDateTime(stripe.updatedAt)}. {stripe.value.webhookSecretEncrypted ? "Webhook signing secret saved." : "No webhook signing secret yet: renewals are found by the hourly check only, so they can show an hour late."}
            </p>
            <RemoveKeys gateway="stripe" left={renewalsLeft(renewals, "stripe")} />
          </div>
        ) : (
          <p className="m-0 text-sm text-muted">Now: not set.</p>
        )}
        {stripe && !methods.includes("stripe") ? <NotOffered name="Card through Stripe, in US dollars" /> : null}
        {/* 291.15 The endpoint, as Stripe's own steps ask for it. */}
        <WebhookSteps
          title="Set up the webhook in Stripe"
          open={!stripe?.value.webhookSecretEncrypted}
          steps={[
            { text: <>In Stripe, open <b>Developers › Webhooks</b> in the same mode as your key (test or live) and add an event destination. For <b>Events from</b>, choose <b>Your account</b>.</> },
            { text: <>Choose these {YALLAPP_STRIPE_EVENTS.length} events: search for each name and tick it. Any other you tick is ignored.</>, values: YALLAPP_STRIPE_EVENTS },
            { text: <>If Stripe asks for a <b>payload style</b>, choose <b>Snapshot</b>, not Thin: a Thin event doesn&apos;t hold the payment. Leave the API version as it is.</> },
            { text: <>For the destination type, choose <b>Webhook endpoint</b>, and paste this endpoint URL.</>, values: [`${appUrl()}${STRIPE_WEBHOOK_PATH}`] },
            { text: <>Create it, reveal its <b>signing secret</b> (whsec_…), and paste it below with the secret key. Then press <b>Test connection</b>: it says whether anything is missing in Stripe.</> },
          ]}
        />
        {/* 291.12 What to do, and not to do, in Stripe itself. */}
        <p className="m-0 text-sm text-muted">
          In Stripe&apos;s dashboard, turn on cancelling the subscription when a client disputes a payment (Settings › Billing › Subscriptions and emails, under “Manage disputed payments”): the webhook tells Yallapp of it. Never change a subscription&apos;s price or period there: press Stop renewing on the client&apos;s page, under Payments, and the client pays the new one.
        </p>
        <StripeSettingForm saved={Boolean(stripe?.value.webhookSecretEncrypted)} />
        {stripe ? <TestPaymentAccountForm provider="stripe" /> : null}
      </Section>

      {/* 291.3 Yallapp's own PayPal app: 291.5 monthly and yearly renewed by PayPal. */}
      <Section
        id="h-paypal"
        title="Yallapp's PayPal account"
        text="Yallapp's own PayPal REST app, in US dollars. Monthly and yearly payments are PayPal subscriptions: the product and plan for each price are made through PayPal's API the first time it's sold. The webhook below tells Yallapp of each renewal at once: PayPal verifies each one before it's read."
      >
        {paypal ? (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="m-0 text-sm text-muted">
              {paypal.value.sandbox ? "Sandbox" : "Live"} app {paypal.value.clientId.slice(0, 8)}… saved by {paypal.updatedBy}, {formatDateTime(paypal.updatedAt)}. {paypal.value.webhookId ? `Webhook ${paypal.value.webhookId}.` : "No webhook ID yet: renewals are found by the hourly check only, so they can show an hour late."}
            </p>
            <RemoveKeys gateway="paypal" left={renewalsLeft(renewals, "paypal")} />
          </div>
        ) : (
          <p className="m-0 text-sm text-muted">Now: not set.</p>
        )}
        {paypal && !methods.includes("paypal") ? <NotOffered name="PayPal, in US dollars" /> : null}
        {/* 291.15 The app and its webhook, as PayPal's own steps ask for them. */}
        <WebhookSteps
          title="Set up the app and its webhook in PayPal"
          open={!paypal?.value.webhookId}
          steps={[
            { text: <>On developer.paypal.com, open <b>Apps &amp; Credentials</b>, choose Sandbox or Live, and open your app (or create one). Its client ID and secret go below.</> },
            { text: <>On the app&apos;s page, add a webhook with this address.</>, values: [`${appUrl()}${PAYPAL_WEBHOOK_PATH}`] },
            { text: <>Tick these {YALLAPP_PAYPAL_EVENTS.length} events. Any other you tick is ignored.</>, values: YALLAPP_PAYPAL_EVENTS },
            { text: <>Save it, and paste its <b>Webhook ID</b> below with the client ID and secret. Then press <b>Test connection</b>: it says whether anything is missing in PayPal.</> },
          ]}
        />
        <p className="m-0 text-sm text-muted">In PayPal, a dispute doesn&apos;t stop the renewal it&apos;s about: press Stop renewing on the client&apos;s page, under Payments.</p>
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

/** 291.12 Takes a gateway's keys off. While clients renew through its account (`left` says what that does to them), it asks first. */
function RemoveKeys({ gateway, left }: { gateway: "stripe" | "paypal"; left: string | null }) {
  return (
    <form action={resetPlatformSettingAction}>
      <input type="hidden" name="key" value={gateway} />
      {left ? (
        <ConfirmSubmit confirm={`Remove the keys? ${left}`} className={`${btn.secondary} h-9 px-3 text-sm`}>
          Remove keys
        </ConfirmSubmit>
      ) : (
        <SubmitButton variant="secondary" className="h-9 px-3 text-sm">
          Remove keys
        </SubmitButton>
      )}
    </form>
  );
}
