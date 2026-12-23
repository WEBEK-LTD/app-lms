"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { agencyBilling, checkAgencyPays, discountFor, payPlanFromBalance, readTopUp, wholesaleOffer } from "@/lib/agencies/billing";
import { agencyRunBy } from "@/lib/agencies/access";
import { linkAgencyPayment } from "@/lib/agencies/sales";
import { cardPlans, readBilling, startPlanPayment, startTopUpPayment } from "@/lib/billing/plan-payment";
import { priceView } from "@/lib/billing/display";
import { isPeriodKey } from "@/lib/billing/periods";
import { offerFor } from "@/lib/billing/prices";
import { getCurrentUser, requestIp } from "@/lib/auth/session";
import { getStore } from "@/lib/data";
import { appUrl, encryptionKey, paymentApiUrls } from "@/lib/env";
import { PaymentError } from "@/lib/payments/errors";
import { providerTakes } from "@/lib/payments/provider";
import { callbackUrls } from "@/lib/payments/routes";
import { isPlan } from "@/lib/plans";
import { hitRateLimit, RATE_LIMITS } from "@/lib/rate-limit";
import { getPlans, yallappLocalAccount } from "@/lib/settings/platform";
import { recordTeamActivity } from "@/lib/team/activity";

/**
 * 92.5 An agency pays a client's plan at its own price, from its balance or
 * by card, and tops its balance up by card. Each checks the signed-in person
 * runs the agency; the price comes from the plan and the agency's discount
 * here, never from the browser.
 */

const text = (formData: FormData, name: string, max: number) => String(formData.get(name) ?? "").trim().slice(0, max);

async function agencyPerson() {
  const user = await getCurrentUser();
  if (!user) redirect("/sign-in");
  const store = await getStore();
  const run = await agencyRunBy(store, user);
  if (!run) redirect("/dashboard");
  return { user, store, run };
}

/** A client's app paid by the agency: from its balance, or by card on Yallapp's gateway. */
export async function payAgencyPlanAction(formData: FormData): Promise<void> {
  const { user, store, run } = await agencyPerson();
  const appId = text(formData, "appId", 36);
  const fail = (error: string): never => redirect(`/agency/pay?${new URLSearchParams({ app: appId, error }).toString()}`);
  const app = appId ? await store.getAppById(appId) : null;
  const client = app ? await store.getClientById(app.clientId) : null;
  const plans = await getPlans(store);
  // The plan and period chosen together ("pro:12").
  const [planId = "", periodText = ""] = text(formData, "choice", 60).split(":");
  const plan = isPlan(planId) ? plans[planId] : null;
  const period = isPeriodKey(periodText) ? periodText : null;
  const now = new Date();
  const method = formData.get("method") === "card" ? "card" : "balance";
  const billing = await agencyBilling(store);
  if (method === "balance" ? !billing.balance : !billing.perApp) fail("off");
  if (!(await hitRateLimit(store, RATE_LIMITS.planPayment, run.agency.clientId, now)).allowed) fail("busy");

  if (method === "balance") {
    const paid = await payPlanFromBalance({ store, agency: run.agency, client, app, plan, period, actor: user.email, encryptionKey: encryptionKey(), now, urls: paymentApiUrls() });
    if (!paid.ok) fail(paid.refusal);
    // 92.6 A client's payment to the agency waiting for its part starts with it.
    if (paid.ok) await linkAgencyPayment(store, paid.payment, now);
    await recordTeamActivity(store, { clientId: run.business.client.id, appId: null, actor: user, action: "agency.plan_paid", target: { type: "client", id: client!.id }, summary: `Paid ${plan!.name} for ${app!.appName?.trim() || client!.id} from the balance` }, now);
    revalidatePath("/agency", "layout");
    redirect(`/agency/clients?${new URLSearchParams({ paid: app!.appName?.trim() || plan!.name }).toString()}`);
  }

  const check = await checkAgencyPays(store, { agency: run.agency, client, app, plan, period, now });
  if (!check.ok) return fail(check.refusal);
  const details = readBilling({ city: text(formData, "city", 60), address: text(formData, "address", 300) });
  if (!details.ok) return fail("billing");
  // 291.3 An agency's prices and balance are in pounds: always Yallapp's local gateway, never Stripe or PayPal.
  const account = await yallappLocalAccount(store, encryptionKey(), user);
  if (!account) return fail("no_card");
  const view = await priceView(store, run.business.client, { fresh: true });
  const offer = offerFor(check.price, view.display, account.provider, view.egpPerUsd);
  if (!offer || !cardPlans(plans, account.provider, view.egpPerUsd).some((p) => p.id === plan!.id)) return fail("no_card");
  let url: string;
  try {
    url = await startPlanPayment({
      store,
      account,
      urls: paymentApiUrls(),
      now,
      client: client!,
      app,
      user,
      plan: plan!,
      period: check.period,
      billing: details.billing,
      ip: await requestIp(),
      callbackUrls: (token) => callbackUrls(appUrl(), "plan", account.provider, token),
      offer: wholesaleOffer(offer, await discountFor(store, run.agency)),
      agency: { id: run.agency.id, payer: run.business.client },
    });
  } catch (e) {
    if (e instanceof PaymentError) return fail("gateway");
    throw e;
  }
  redirect(url);
}

/** The agency tops its balance up by card, on Yallapp's gateway (one that charges pounds). */
export async function topUpAgencyAction(formData: FormData): Promise<void> {
  const { user, store, run } = await agencyPerson();
  const fail = (error: string): never => redirect(`/agency/billing?${new URLSearchParams({ error }).toString()}`);
  if (run.agency.status !== "active") fail("paused");
  if (!(await agencyBilling(store)).balance) fail("off");
  const amount = readTopUp(text(formData, "amount", 20));
  if (amount === null) fail("amount");
  const details = readBilling({ city: text(formData, "city", 60), address: text(formData, "address", 300) });
  if (!details.ok) return fail("billing");
  const account = await yallappLocalAccount(store, encryptionKey(), user);
  if (!account || !providerTakes(account.provider, "EGP")) return fail("no_card");
  const now = new Date();
  if (!(await hitRateLimit(store, RATE_LIMITS.planPayment, run.agency.clientId, now)).allowed) fail("busy");
  let url: string;
  try {
    url = await startTopUpPayment({
      store,
      account,
      urls: paymentApiUrls(),
      now,
      agency: run.agency,
      payer: run.business.client,
      user,
      amountCents: amount!,
      billing: details.billing,
      ip: await requestIp(),
      callbackUrls: (token) => callbackUrls(appUrl(), "plan", account.provider, token),
    });
  } catch (e) {
    if (e instanceof PaymentError) return fail("gateway");
    throw e;
  }
  redirect(url);
}
