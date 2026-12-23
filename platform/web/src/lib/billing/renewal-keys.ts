import type { DataStore } from "../data/store";
import type { YallappSubscription } from "../data/types";
import { PaymentError } from "../payments/errors";
import { getPaypalSubscription } from "../payments/paypal-subscriptions";
import { PROVIDER_NAME, type PaymentAccount, type ProviderOptions } from "../payments/provider";
import { getStripeSubscription } from "../payments/stripe-subscriptions";
import { yallappAccountFor } from "../settings/platform";
import { stillRenews } from "./subscriptions";

/**
 * 291.12 Yallapp's own Stripe and PayPal keys, before they change (Admin ›
 * Settings › Payments). What clients renew lives in the account it started
 * in: with test keys or another account's, nobody can stop it from here, and
 * what it charges isn't given by itself. So new keys are tried first on the
 * renewals going: another key of the same account knows them, and passes.
 */

type Gateway = YallappSubscription["provider"];

interface KeysDeps extends ProviderOptions {
  store: DataStore;
  encryptionKey: Buffer;
}

/** Every one, for years. */
const MOST = 5000;
/** The newest ones the new keys are tried on: the first can be left from an account before the one saved now. */
const TRIED = 3;

/** What renews on its own through Yallapp's accounts with real money, newest first. */
export async function realRenewals(store: Pick<DataStore, "listYallappSubscriptions">): Promise<YallappSubscription[]> {
  return (await store.listYallappSubscriptions({ limit: MOST })).filter((s) => stillRenews(s) && !s.sandbox);
}

/** What the clients of these renewals (one gateway's) are left with when their account's keys go; null without any. */
export function renewalsLeft(renewals: YallappSubscription[], gateway: Gateway): string | null {
  const clients = new Set(renewals.filter((s) => s.provider === gateway).map((s) => s.clientId)).size;
  if (!clients) return null;
  return (
    `${clients === 1 ? "1 client has an automatic renewal" : `${clients} clients have automatic renewals`} in the ${PROVIDER_NAME[gateway]} account used until now. ` +
    "Without that account's keys they go on being charged there, nobody can stop them from here, and what they pay for isn't given by itself until the keys are back."
  );
}

/**
 * Why these keys shouldn't be saved over the ones there now, in words for
 * our team; null when nothing renews with real money, or when they know what
 * does.
 */
export async function keysRefusal(deps: KeysDeps, account: Extract<PaymentAccount, { provider: Gateway }>): Promise<string | null> {
  const going = await realRenewals(deps.store);
  const left = renewalsLeft(going, account.provider);
  const why = left ? await notTheirs(deps, account, going.filter((s) => s.provider === account.provider).slice(0, TRIED)) : null;
  return why && `Nothing was saved. ${why} ${left}`;
}

async function notTheirs(deps: KeysDeps, account: PaymentAccount, going: YallappSubscription[]): Promise<string | null> {
  const gateway = PROVIDER_NAME[account.provider];
  if (account.keys.sandbox) return "These are test keys: they don't know renewals with real money.";
  const saved = await yallappAccountFor(deps.store, account.provider, deps.encryptionKey).catch(() => null);
  for (const { providerRef } of going) {
    const known = await knows(deps, account, providerRef);
    if (known) return null;
    if (known === null) return `The renewals going now couldn't be read with these keys, so they may be another ${gateway} account's.`;
    // One the account saved now doesn't know either isn't lost with it: the next one tells.
    if (!saved || (await knows(deps, saved, providerRef)) !== false) break;
  }
  return `These keys are of another ${gateway} account: they don't know the renewals going now.`;
}

/** Whether an account knows a subscription; null when it didn't say. */
async function knows(deps: ProviderOptions, account: PaymentAccount, ref: string): Promise<boolean | null> {
  const options = { fetcher: deps.fetcher, baseUrl: deps.urls?.[account.provider] };
  try {
    if (account.provider === "stripe") return (await getStripeSubscription(account.keys, ref, options)) !== null;
    if (account.provider === "paypal") return (await getPaypalSubscription(account.keys, ref, options)) !== null;
    return null;
  } catch (error) {
    if (error instanceof PaymentError) return null;
    throw error;
  }
}
