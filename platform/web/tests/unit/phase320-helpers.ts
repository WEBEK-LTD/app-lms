import { newApp } from "@/lib/app/setup";
import { registerClient } from "@/lib/auth/accounts";
import { MemoryStore } from "@/lib/data/memory";
import { NOW } from "./helpers";
import { fakeStripeBilling, saveAccounts, settle, startPaying, STRIPE } from "./phase291-fakes";

/** 320 An account that never had a plan, with its app. */
export async function newcomer(store = new MemoryStore(), email = "new@academy.test") {
  const { user, client } = await registerClient(store, { name: "Ada", email, whatsapp: "+905446731942", siteUrl: "", password: null }, NOW);
  const app = newApp(client.id, null, NOW);
  await store.createApp(app);
  await saveAccounts(store);
  return { store, user, client, app };
}

export type Newcomer = Awaited<ReturnType<typeof newcomer>>;

/** 320 Its trial of Growth ($20 a month), started and given. */
export async function trialing(input: Partial<Parameters<typeof startPaying>[3]> = {}, setup?: Newcomer) {
  const who = setup ?? (await newcomer());
  const stripe = fakeStripeBilling();
  const { payment } = await startPaying(who, STRIPE, stripe.fetcher, { appId: who.app.id, trialDays: 7, ...input });
  stripe.pay();
  const outcome = await settle(who, STRIPE, stripe.fetcher, payment);
  const subscription = (await who.store.getYallappSubscriptionByRef("stripe", "sub_1"))!;
  return { ...who, stripe, payment, outcome, subscription };
}

export type Trialing = Awaited<ReturnType<typeof trialing>>;
