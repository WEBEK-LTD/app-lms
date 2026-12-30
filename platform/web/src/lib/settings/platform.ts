import { decrypt, encrypt } from "../crypto/encryption";
import type { DataStore } from "../data/store";
import type { PlatformSetting, PlatformSettingKey, PlatformSettingValues, YallappBillingSetting } from "../data/types";
import { otpSenderConfig, paymentApiUrls, smtpConfig, type OtpSenderConfig, type SmtpConfig } from "../env";
import type { IyzicoKeys } from "../payments/iyzico";
import { isYallappLocalProvider, isYallappProvider, type PaymentAccount, type PaymentProviderId, type YallappProviderId } from "../payments/provider";
import { poundsAtRate } from "../billing/dollars-first";
import { plansWith, REALTY_PLAN, type Plan, type PlanInfo } from "../plans";
import { isPaymentTester } from "./payment-testers";

/**
 * Settings the team edits in the admin. Each one, when saved, replaces the
 * matching Netlify variables; removed, the variables apply again. Secrets
 * inside are encrypted with the context `platform:<key>`.
 */

const CACHE_MS = 30_000;
let cache: { at: number; settings: Map<PlatformSettingKey, PlatformSetting> } | null = null;

export const settingContext = (key: PlatformSettingKey) => `platform:${key}`;

export function encryptSetting(key: PlatformSettingKey, value: string, encryptionKey: Buffer): string {
  return encrypt(value, encryptionKey, settingContext(key));
}

export function decryptSetting(key: PlatformSettingKey, value: string, encryptionKey: Buffer): string {
  return decrypt(value, encryptionKey, settingContext(key));
}

/**
 * The saved settings, cached for 30 seconds per server instance (each
 * instance, and each server bundle, has its own copy). `fresh` reads the
 * database, for the admin page and for payments, where a stale copy could
 * miss keys saved a moment ago.
 */
export async function platformSettings(
  store: DataStore,
  options: { now?: number; fresh?: boolean } = {},
): Promise<Map<PlatformSettingKey, PlatformSetting>> {
  const now = options.now ?? Date.now();
  if (!options.fresh && cache && now - cache.at < CACHE_MS) return cache.settings;
  const settings = new Map((await store.listPlatformSettings()).map((s) => [s.key, s]));
  cache = { at: now, settings };
  return settings;
}

export async function platformSetting<K extends PlatformSettingKey>(
  store: DataStore,
  key: K,
  options: { fresh?: boolean } = {},
): Promise<PlatformSetting<K> | null> {
  return ((await platformSettings(store, options)).get(key) as PlatformSetting<K> | undefined) ?? null;
}

/** After a save: this instance reads the new values at once. */
export function clearPlatformSettingsCache(): void {
  cache = null;
}

/** How sign-in codes are sent: the admin's setting, or the OTP_* variables. */
export async function resolvedOtpSenderConfig(store: DataStore, encryptionKey: Buffer): Promise<OtpSenderConfig | null> {
  const saved = await platformSetting(store, "otp");
  if (!saved) return otpSenderConfig();
  const otp = saved.value;
  if (otp.kind === "off") return null;
  if (otp.kind === "whatsapp") {
    return {
      kind: "whatsapp",
      accessToken: decryptSetting("otp", otp.accessTokenEncrypted, encryptionKey),
      phoneNumberId: otp.phoneNumberId,
      template: otp.template,
      language: otp.language,
    };
  }
  if (otp.kind === "waabek") {
    return { kind: "waabek", apiKey: decryptSetting("otp", otp.apiKeyEncrypted, encryptionKey), baseUrl: otp.baseUrl, instanceId: otp.instanceId ?? null };
  }
  return { kind: "webhook", url: otp.url, secret: decryptSetting("otp", otp.secretEncrypted, encryptionKey) };
}

/** The email server: the admin's setting, or the SMTP_* variables. */
export async function resolvedSmtpConfig(store: DataStore, encryptionKey: Buffer): Promise<SmtpConfig | null> {
  const saved = await platformSetting(store, "smtp");
  if (!saved) return smtpConfig();
  const smtp = saved.value;
  return {
    host: smtp.host,
    port: smtp.port,
    secure: smtp.secure,
    user: smtp.user ?? undefined,
    pass: smtp.passEncrypted ? decryptSetting("smtp", smtp.passEncrypted, encryptionKey) : undefined,
    from: smtp.from,
  };
}

/** Yallapp's own iyzico account, or null until the team adds it. */
export async function yallappIyzicoKeys(store: DataStore, encryptionKey: Buffer): Promise<IyzicoKeys | null> {
  // Always read from the database: a payment must never miss keys saved a moment ago.
  const saved = await platformSetting(store, "iyzico", { fresh: true });
  if (!saved) return null;
  return {
    apiKey: decryptSetting("iyzico", saved.value.apiKeyEncrypted, encryptionKey),
    secretKey: decryptSetting("iyzico", saved.value.secretKeyEncrypted, encryptionKey),
    sandbox: saved.value.sandbox,
  };
}

/**
 * 37 Yallapp's account with this provider, or null until the team adds it.
 * A payment is confirmed with the account it started with, even after the
 * team chose another provider.
 */
export async function yallappAccountFor(store: DataStore, provider: PaymentProviderId, encryptionKey: Buffer): Promise<PaymentAccount | null> {
  if (provider === "iyzico") {
    const keys = await yallappIyzicoKeys(store, encryptionKey);
    return keys ? { provider, keys } : null;
  }
  if (provider === "kashier") {
    const saved = await platformSetting(store, "kashier", { fresh: true });
    if (!saved) return null;
    return {
      provider,
      keys: {
        merchantId: saved.value.merchantId,
        apiKey: decryptSetting("kashier", saved.value.apiKeyEncrypted, encryptionKey),
        secretKey: decryptSetting("kashier", saved.value.secretKeyEncrypted, encryptionKey),
        sandbox: saved.value.sandbox,
      },
    };
  }
  // 291.3 Yallapp's own Stripe account (card, in dollars): the secret key; its mode from the key.
  if (provider === "stripe") {
    const saved = await platformSetting(store, "stripe", { fresh: true });
    if (!saved) return null;
    return { provider, keys: { secretKey: decryptSetting("stripe", saved.value.secretKeyEncrypted, encryptionKey), sandbox: saved.value.sandbox } };
  }
  // 291.3 Yallapp's own PayPal REST app.
  if (provider === "paypal") {
    const saved = await platformSetting(store, "paypal", { fresh: true });
    if (!saved) return null;
    return { provider, keys: { clientId: saved.value.clientId, secret: decryptSetting("paypal", saved.value.secretEncrypted, encryptionKey), sandbox: saved.value.sandbox } };
  }
  if (provider !== "fawaterk") return null;
  const saved = await platformSetting(store, "fawaterk", { fresh: true });
  if (!saved) return null;
  return { provider, keys: { apiKey: decryptSetting("fawaterk", saved.value.apiKeyEncrypted, encryptionKey), sandbox: saved.value.sandbox } };
}

/** 291.3 The order the ways to pay are offered in: card (Stripe) and PayPal, in dollars, first; the local gateway last. */
const METHOD_ORDER: YallappProviderId[] = ["stripe", "paypal", "kashier", "fawaterk", "iyzico"];

/**
 * 291.3 The gateways the team turned on for clients to choose from, in
 * their order: Stripe and PayPal as chosen, and the local gateway (`planProvider`)
 * when chosen. Missing (a setting saved before 291): the local gateway only.
 */
export function billingMethods(billing: Pick<YallappBillingSetting, "planProvider" | "methods">): YallappProviderId[] {
  const chosen = (billing.methods ?? [billing.planProvider]).filter((m) => m === "stripe" || m === "paypal" || m === billing.planProvider);
  return METHOD_ORDER.filter((m) => chosen.includes(m));
}

const aRate = (value: unknown): number | null => (typeof value === "number" && Number.isFinite(value) && value > 0 ? value : null);

/**
 * 291.16 Pounds for one dollar on the day's table (lib/money/rates.ts), the
 * team's override of it first: what a price saved with pounds only is worth
 * in dollars while the team's own rate is empty. Null before the first table.
 */
export function poundsOfTheDay(settings: Map<PlatformSettingKey, PlatformSetting>): number | null {
  const overrides = settings.get("rateOverrides") as PlatformSetting<"rateOverrides"> | undefined;
  const table = settings.get("exchangeRates") as PlatformSetting<"exchangeRates"> | undefined;
  return aRate(overrides?.value.rates?.EGP) ?? aRate(table?.value.rates?.EGP);
}

/**
 * 52 Yallapp's own billing: the gateway for its plans and add-ons (Kashier
 * until set) and the pound-to-dollar rate: the team's own, 291.16 or the
 * day's when they left it empty. Without one, a price saved with pounds only
 * showed in pounds to everyone and couldn't be paid through Stripe or PayPal.
 */
export async function yallappBilling(store: DataStore, options: { fresh?: boolean } = {}): Promise<YallappBillingSetting> {
  const settings = await platformSettings(store, options);
  const saved = (settings.get("billing") as PlatformSetting<"billing"> | undefined)?.value;
  const planProvider = saved && isYallappLocalProvider(saved.planProvider) ? saved.planProvider : "kashier";
  return {
    planProvider,
    egpPerUsd: aRate(saved?.egpPerUsd) ?? poundsOfTheDay(settings),
    // 291.3 Only gateways Yallapp has: Stripe, PayPal and the local one chosen above.
    methods: billingMethods({ planProvider, methods: Array.isArray(saved?.methods) ? saved.methods.filter(isYallappProvider) : undefined }),
  };
}

/** 291.12 Who is about to pay Yallapp: the email they sign in with. */
export interface Buyer {
  email: string | null | undefined;
}

/**
 * 291.12 Whether an account of Yallapp's takes a new payment from this
 * buyer. One with test keys takes no money, and gives what is "paid" for:
 * only the team's test accounts pay with it (payment-testers.ts), or anyone
 * where the gateway itself is a stand-in (local tests; never on the server).
 */
async function takesFrom(store: DataStore, account: PaymentAccount, buyer: Buyer): Promise<boolean> {
  if (!account.keys.sandbox || paymentApiUrls()[account.provider]) return true;
  return isPaymentTester((await platformSetting(store, "paymentTesters", { fresh: true }))?.value, buyer.email);
}

/**
 * 291.3 Yallapp's accounts this buyer chooses from at checkout, in the order
 * shown: each gateway the team turned on whose account is saved (291.12 with
 * live keys, or a test account paying). Empty: no card payments.
 */
export async function yallappPlanAccounts(store: DataStore, encryptionKey: Buffer, buyer: Buyer): Promise<PaymentAccount[]> {
  const billing = await yallappBilling(store, { fresh: true });
  const accounts = await Promise.all(
    billingMethods(billing).map(async (m) => {
      const account = await yallappAccountFor(store, m, encryptionKey).catch(() => null);
      return account && (await takesFrom(store, account, buyer)) ? account : null;
    }),
  );
  return accounts.filter((a): a is PaymentAccount => a !== null);
}

/**
 * 52 Yallapp's account that takes new plan and add-on payments, or null
 * until one is set. 291.3 The one the client chose (`wanted`) when the team
 * offers it; without a choice, the first offered (card through Stripe when
 * it's on); null when the choice isn't offered.
 */
export async function yallappPlanAccount(store: DataStore, encryptionKey: Buffer, buyer: Buyer, wanted?: string | null): Promise<PaymentAccount | null> {
  const accounts = await yallappPlanAccounts(store, encryptionKey, buyer);
  if (wanted) return accounts.find((a) => a.provider === wanted) ?? null;
  return accounts[0] ?? null;
}

/** 291.3 Yallapp's local gateway's account (pounds with Kashier or Fawaterk), for what is paid in pounds only (an agency's balance). */
export async function yallappLocalAccount(store: DataStore, encryptionKey: Buffer, buyer: Buyer): Promise<PaymentAccount | null> {
  const account = await yallappAccountFor(store, (await yallappBilling(store, { fresh: true })).planProvider, encryptionKey);
  return account && (await takesFrom(store, account, buyer)) ? account : null;
}

/** The plans as the team set them in the admin. */
export async function getPlans(store: DataStore): Promise<Record<Plan, PlanInfo>> {
  const saved = (await platformSetting(store, "plans"))?.value;
  const plans = plansWith(saved);
  const own = plans[REALTY_PLAN];
  if (own.priceCents !== null || own.usdCents === null || saved?.[REALTY_PLAN]?.onRequest) return plans;
  // 310.8 As when the team saves a price without its pounds: the dollars at the rate; without a rate it is "On request".
  const priceCents = poundsAtRate(own.usdCents, (await yallappBilling(store)).egpPerUsd);
  return priceCents ? { ...plans, [REALTY_PLAN]: { ...own, priceCents, onRequest: false, period: "year" } } : plans;
}

export type { PlatformSettingValues };
