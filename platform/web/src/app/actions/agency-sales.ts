"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { agencyRunBy } from "@/lib/agencies/access";
import { discountFor } from "@/lib/agencies/billing";
import {
  agencyExtras,
  agencyGatewayInput,
  cancelAgencySale,
  confirmAgencyTransfer,
  isAgencyGateway,
  isSalesCurrency,
  readAgencyPrices,
  saleState,
  salesOf,
  sealAgencyGateway,
  settleAgencySale,
  startAgencyPart,
  startAgencySale,
} from "@/lib/agencies/sales";
import { clientFor, getCurrentUser, requestIp } from "@/lib/auth/session";
import { getStore } from "@/lib/data";
import type { AgencySales } from "@/lib/data/types";
import { appUrl, encryptionKey, paymentApiUrls } from "@/lib/env";
import { PaymentError } from "@/lib/payments/errors";
import { readOwnKeys } from "@/lib/payments/owner-keys";
import { providerTakes } from "@/lib/payments/provider";
import { callbackUrls } from "@/lib/payments/routes";
import { hitRateLimit, RATE_LIMITS } from "@/lib/rate-limit";
import { getPlans } from "@/lib/settings/platform";
import { recordTeamActivity } from "@/lib/team/activity";

/**
 * 92.6 How an agency sells to its clients (its prices, bank transfer, its
 * own gateway), the transfers it confirms, and its clients paying it. Each
 * checks who is signed in: the agency's people for the agency's side, the
 * client's own people for paying; prices come from the agency's saved
 * prices here, never from the browser.
 */

const text = (formData: FormData, name: string, max: number) => String(formData.get(name) ?? "").trim().slice(0, max);

async function agencyPerson() {
  const user = await getCurrentUser();
  if (!user) redirect("/sign-in");
  const store = await getStore();
  const run = await agencyRunBy(store, user);
  if (!run || run.agency.status !== "active") redirect("/agency");
  return { user, store, run };
}

const SELLING = "/agency/selling";
function back(query: Record<string, string>): never {
  redirect(`${SELLING}?${new URLSearchParams(query).toString()}`);
}

/** The agency's prices for its clients, in the currency it chooses. */
export async function saveAgencyPricesAction(formData: FormData): Promise<void> {
  const { user, store, run } = await agencyPerson();
  const currency = text(formData, "currency", 3).toUpperCase();
  if (!isSalesCurrency(currency)) back({ error: "currency" });
  const extras = await agencyExtras(store, await discountFor(store, run.agency));
  const read = readAgencyPrices((name) => String(formData.get(name) ?? ""), await getPlans(store), extras, currency);
  if (!read.ok) back({ error: "prices", field: Object.keys(read.errors)[0] ?? "" });
  const was = salesOf(run.agency);
  // A gateway that can't take the new currency stays saved; the client's card button waits until they match.
  const sales: AgencySales = { currency, prices: read.ok ? read.prices : {}, extras: read.ok ? read.extras : {}, bank: was?.bank ?? null, gateway: was?.gateway ?? null };
  const now = new Date();
  await store.updateAgency(run.agency.id, { sales }, now);
  await recordTeamActivity(store, { clientId: run.business.client.id, appId: null, actor: user, action: "agency.sales_saved", target: { type: "client", id: run.business.client.id }, summary: "Saved the prices for clients" }, now);
  revalidatePath(SELLING);
  back({ saved: "prices" });
}

/** What its clients read to pay by bank transfer; empty turns transfers off. */
export async function saveAgencyBankAction(formData: FormData): Promise<void> {
  const { user, store, run } = await agencyPerson();
  const bank = text(formData, "bank", 1000);
  const was = salesOf(run.agency);
  const sales: AgencySales = { currency: was?.currency ?? "EGP", prices: was?.prices ?? {}, extras: was?.extras ?? {}, bank: bank || null, gateway: was?.gateway ?? null };
  const now = new Date();
  await store.updateAgency(run.agency.id, { sales }, now);
  await recordTeamActivity(store, { clientId: run.business.client.id, appId: null, actor: user, action: "agency.sales_saved", target: { type: "client", id: run.business.client.id }, summary: bank ? "Saved the bank transfer details" : "Turned bank transfers off" }, now);
  revalidatePath(SELLING);
  back({ saved: "bank" });
}

/** The agency's own gateway (Stripe, PayPal or Kashier) and its keys; "none" removes it. */
export async function saveAgencyGatewayAction(formData: FormData): Promise<void> {
  const { user, store, run } = await agencyPerson();
  const provider = text(formData, "provider", 16);
  const was = salesOf(run.agency);
  const base: AgencySales = { currency: was?.currency ?? "EGP", prices: was?.prices ?? {}, extras: was?.extras ?? {}, bank: was?.bank ?? null, gateway: null };
  const now = new Date();
  if (provider === "none") {
    await store.updateAgency(run.agency.id, { sales: base }, now);
    await recordTeamActivity(store, { clientId: run.business.client.id, appId: null, actor: user, action: "agency.sales_saved", target: { type: "client", id: run.business.client.id }, summary: "Removed the card gateway" }, now);
    revalidatePath(SELLING);
    back({ saved: "gateway" });
  }
  if (!isAgencyGateway(provider)) back({ error: "gateway" });
  const key = encryptionKey();
  const saved = agencyGatewayInput(run.agency, key);
  // A secret left empty keeps the one saved for the same gateway.
  const read = readOwnKeys(provider as "stripe", (name) => String(formData.get(name) ?? ""), formData.get("sandbox") === "on", saved);
  if (!read.ok) back({ error: "keys", field: Object.keys(read.errors)[0] ?? "" });
  if (read.ok && !isAgencyGateway(read.input.provider)) back({ error: "gateway" });
  const input = (read as Extract<typeof read, { ok: true }>).input as Parameters<typeof sealAgencyGateway>[1];
  await store.updateAgency(run.agency.id, { sales: { ...base, gateway: sealAgencyGateway(run.agency.id, input, key) } }, now);
  await recordTeamActivity(store, { clientId: run.business.client.id, appId: null, actor: user, action: "agency.sales_saved", target: { type: "client", id: run.business.client.id }, summary: `Saved the ${provider} keys` }, now);
  revalidatePath(SELLING);
  back({ saved: providerTakes(input.provider, base.currency) ? "gateway" : "gateway_currency" });
}

/** The agency received a client's transfer: the sale is paid, and the plan starts once the agency's part is paid. */
export async function confirmAgencyTransferAction(formData: FormData): Promise<void> {
  const { user, store, run } = await agencyPerson();
  const now = new Date();
  const result = await confirmAgencyTransfer({ store, agency: run.agency, saleId: text(formData, "saleId", 36), reference: text(formData, "reference", 100), actor: user.email, encryptionKey: encryptionKey(), urls: paymentApiUrls(), now });
  if (!result.ok) back({ error: "sale" });
  await recordTeamActivity(store, { clientId: run.business.client.id, appId: null, actor: user, action: "agency.transfer_confirmed", target: { type: "client", id: run.business.client.id }, summary: "Confirmed a client's transfer" }, now);
  revalidatePath("/agency", "layout");
  back({ confirmed: result.ok && result.part.started ? "started" : "waiting" });
}

/** 92.6b A paid sale waiting for the agency's part: paid now from its balance. */
export async function payAgencyPartAction(formData: FormData): Promise<void> {
  const { user, store, run } = await agencyPerson();
  const sale = await store.getAgencySale(text(formData, "saleId", 36));
  if (!sale || sale.agencyId !== run.agency.id || saleState(sale) !== "waiting") back({ error: "sale" });
  const part = await startAgencyPart({ store, sale: sale!, actor: user.email, encryptionKey: encryptionKey(), urls: paymentApiUrls(), now: new Date() });
  revalidatePath("/agency", "layout");
  back(part.started ? { part: "started" } : { error: "part", reason: part.refusal });
}

/** The agency cancels a client's pending payment (a transfer that never came). */
export async function cancelAgencySaleAction(formData: FormData): Promise<void> {
  const { store, run } = await agencyPerson();
  const sale = await store.getAgencySale(text(formData, "saleId", 36));
  if (!(await cancelAgencySale(store, sale, { agencyId: run.agency.id }, new Date()))) back({ error: "sale" });
  revalidatePath(SELLING);
  back({ cancelled: "1" });
}

/** A card payment the client didn't come back from: asked again on the agency's gateway. */
export async function checkAgencySaleAction(formData: FormData): Promise<void> {
  const { store, run } = await agencyPerson();
  const sale = await store.getAgencySale(text(formData, "saleId", 36));
  if (!sale || sale.agencyId !== run.agency.id || sale.method === "bank") back({ error: "sale" });
  const status = await settleAgencySale({ store, sale: sale!, provider: sale!.method, encryptionKey: encryptionKey(), urls: paymentApiUrls(), now: new Date() });
  revalidatePath("/agency", "layout");
  back({ checked: status });
}

/** The client pays its agency for the current app's plan or an extra: by transfer, or on the agency's gateway. */
export async function payAgencySaleAction(formData: FormData): Promise<void> {
  const context = await clientFor("billing");
  if (!context) redirect("/sign-in");
  const fail = (error: string): never => redirect(`/dashboard/license?${new URLSearchParams({ sale: "error", reason: error }).toString()}#agency-pay`);
  // Our team in a client's account doesn't pay in the client's name.
  if (context.staff) fail("staff");
  // The form names the app it was shown for: never pay for another app because the switcher changed in another tab.
  if (text(formData, "appId", 36) !== (context.app?.id ?? "")) fail("switched");
  const store = await getStore();
  const now = new Date();
  if (!(await hitRateLimit(store, RATE_LIMITS.planPayment, context.client.id, now)).allowed) fail("busy");
  const agency = context.client.agencyId ? await store.getAgency(context.client.agencyId) : null;
  let started;
  try {
    started = await startAgencySale({
      store,
      agency,
      client: context.client,
      app: context.app,
      user: context.user,
      choice: text(formData, "choice", 160),
      method: formData.get("method") === "card" ? "card" : "bank",
      ip: await requestIp(),
      callbackUrls: (token) => callbackUrls(appUrl(), "agency", agency && isAgencyGateway(agency.sales?.gateway?.provider) ? agency.sales!.gateway!.provider : "stripe", token),
      encryptionKey: encryptionKey(),
      urls: paymentApiUrls(),
      now,
    });
  } catch (e) {
    if (e instanceof PaymentError) fail("gateway");
    throw e;
  }
  if (!started!.ok) fail(started!.refusal);
  if (started!.ok && started!.kind === "card") redirect(started!.url);
  revalidatePath("/dashboard/license");
  redirect("/dashboard/license?sale=sent#agency-pay");
}

/** The client takes back a transfer it said it sent, before its agency confirmed it. */
export async function cancelMyTransferAction(formData: FormData): Promise<void> {
  const context = await clientFor("billing");
  if (!context) redirect("/sign-in");
  if (context.staff) redirect("/dashboard/license");
  const store = await getStore();
  const sale = await store.getAgencySale(text(formData, "saleId", 36));
  await cancelAgencySale(store, sale?.method === "bank" ? sale : null, { clientId: context.client.id }, new Date());
  revalidatePath("/dashboard/license");
  redirect("/dashboard/license#agency-pay");
}
