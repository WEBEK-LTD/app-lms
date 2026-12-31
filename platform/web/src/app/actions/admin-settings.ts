"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { recordAudit, type AuditInput } from "@/lib/admin/audit";
import { requireAdmin, type AdminUser } from "@/lib/auth/session";
import { getStore } from "@/lib/data";
import type { CourierHubSetting, OtpSetting, PlatformSettingKey, PlatformSettingValues, SmtpSetting, StoragePackOffer } from "@/lib/data/types";
import { decrypt, encrypt } from "@/lib/crypto/encryption";
import { appUrl, encryptionKey, iyzicoApiUrl, mediaBaseUrl, mediaSigningSecret, paymentApiUrls, sessionSecret, WAABEK_API_URL } from "@/lib/env";
import { initialFormState, type FormState } from "@/lib/forms";
import { sendMail } from "@/lib/mail";
import { parsePrice } from "@/lib/catalog/money";
import { isCurrencyCode } from "@/lib/money/currencies";
import { refreshRates } from "@/lib/money/rates";
import { otpSenderFrom } from "@/lib/hosted/otp-sender";
import { checkTestCode, OTP_TEST_TTL_SECONDS, sendTestCode, type OtpTestTicket } from "@/lib/hosted/otp-test";
import { parseAnyPhone } from "@/lib/hosted/phone";
import { checkIyzicoKeys } from "@/lib/payments/iyzico";
import { validKashierMerchantId } from "@/lib/payments/kashier";
import { checkAccount, isYallappLocalProvider, isYallappProvider, PROVIDER_NAME, type PaymentAccount } from "@/lib/payments/provider";
import { stripeTestKey, validStripeKey, validStripeWebhookSecret } from "@/lib/payments/stripe-keys";
import { egpRateText, readRate } from "@/lib/billing/prices";
import { poundsOnly, readDollarsFirst } from "@/lib/billing/dollars-first";
import { PERIOD_KEYS, periodOfMonths, type PeriodMonths } from "@/lib/billing/periods";
import { cardPlans } from "@/lib/billing/plan-payment";
import { keysRefusal, realRenewals } from "@/lib/billing/renewal-keys";
import { PAYPAL_WEBHOOK_PATH, paypalWebhookCheck, STRIPE_WEBHOOK_PATH, stripeCouponsMissing, stripeWebhookCheck, type OwnWebhookCheck } from "@/lib/billing/webhook-check";
import {
  isAddedPlan,
  isIncludedFeature,
  isPlan,
  linesToSave,
  planFamily,
  PLAN_FEATURE_IDS,
  MAX_ANALYTICS_MONTHS,
  PLAN_INFO,
  PLAN_TEXT_LANGS,
  planPriceOf,
  planSettingOf,
  planPeriods,
  plansWith,
  STUDIO_PLANS,
  STUDIO_PLANS_SHOWN,
  REALTY_PLAN,
  SUPPORT_LEVELS,
  type Plan,
  type PlanFeature,
  type PlanInfo,
  type PlanLimits,
  type PlanSetting,
  type PlanTranslations,
  type PlanPeriods,
  type SupportLevel,
} from "@/lib/plans";
import { hitRateLimit, RATE_LIMITS } from "@/lib/rate-limit";
import { readPaymentTesters } from "@/lib/settings/payment-testers";
import { validTilesUrl } from "@/lib/delivery/settings";
import { parseCourierHubSetting } from "@/lib/courier-hub/review";
import { serverUrlOf } from "@/lib/taxi/settings";
import { refreshPlanSitesSoon } from "@/lib/license/refresh-soon";
import { keepYallaFeatures } from "@/lib/yalla/rules";
import { planHighlights, type HighlightLang } from "@/lib/plan-highlights";
import { savePlanAvailabilityAction } from "./admin-switches";
import { packOffers } from "@/lib/media/packs";
import { checkMediaGate, gateRequest } from "@/lib/media/check";
import { getMediaStorage, localMediaDisk } from "@/lib/media/storage";
import { clearPlatformSettingsCache, encryptSetting, getPlans, platformSetting, resolvedOtpSenderConfig, yallappAccountFor, yallappBilling } from "@/lib/settings/platform";
import { hasPixels, parseAdPixels, publicPixels } from "@/lib/ads/pixels";

const str = (formData: FormData, name: string) => String(formData.get(name) ?? "").trim();

const SETTING_LABELS: Partial<Record<PlatformSettingKey, string>> = {
  yallaProducts: "Yalla LMS & theme prices and discounts",
  planTrial: "the free trial",
  otp: "sign-in codes",
  smtp: "email server",
  iyzico: "Yallapp's iyzico account",
  kashier: "Yallapp's Kashier account",
  fawaterk: "Yallapp's Fawaterk account",
  stripe: "Yallapp's Stripe account",
  paypal: "Yallapp's PayPal account",
  paypalPlans: "Yallapp's PayPal plans",
  paymentTesters: "accounts that can pay with test keys",
  paymentProvider: "payment provider",
  billing: "plan payments and exchange rate",
  marketplace: "marketplace commission",
  contact: "contact details",
  plans: "plans",
  publishing: "publishing team email",
  sallaApp: "Salla partner app",
  zidApp: "Zid partner app",
  storagePacks: "storage packs",
  maps: "the map for ride, delivery and food apps",
  adPixels: "the website's ad pixels",
  courierHub: "Yallapp Courier",
  exchangeRates: "the day's exchange rates",
  rateOverrides: "the team's exchange rates",
};

/** Saves a setting (null: back to the defaults) and logs it, secrets redacted; `audit` replaces parts of the log entry. */
async function save<K extends PlatformSettingKey>(
  key: K,
  value: PlatformSettingValues[K] | null,
  admin: AdminUser,
  audit: Partial<Pick<AuditInput, "action" | "target" | "summary" | "before" | "after">> = {},
) {
  const store = await getStore();
  const before = (await platformSetting(store, key, { fresh: true }))?.value ?? null;
  await store.setPlatformSetting(key, value, admin.email, new Date());
  clearPlatformSettingsCache();
  const label = SETTING_LABELS[key] ?? key;
  await recordAudit({
    actor: admin,
    action: value === null ? "settings.reset" : "settings.save",
    target: { type: "setting", id: key },
    summary: value === null ? `Removed the ${label} setting` : `Saved the ${label} setting`,
    before,
    after: value,
    ...audit,
  });
  revalidatePath("/admin/settings", "layout");
}

/** Back to the Netlify variables for this setting. */
export async function resetPlatformSettingAction(formData: FormData): Promise<void> {
  const key = String(formData.get("key")) as PlatformSettingKey;
  // 37 Yallapp's payment accounts and its provider choice are payments settings too.
  const payments = ["iyzico", "kashier", "fawaterk", "stripe", "paypal", "paymentProvider", "marketplace"].includes(key);
  const admin = await requireAdmin(payments ? "payments.manage" : "settings.edit");
  if (key === "otp" || key === "smtp" || payments) await save(key, null, admin);
  if (key === "contact") {
    await save(key, null, admin);
    revalidatePath("/", "layout");
  }
  if (key === "publishing") {
    await save(key, null, admin);
    revalidatePath("/dashboard/publishing");
  }
  // 104.8.2 Without it, the stores' reviewers can't sign in to Yallapp Courier.
  if (key === "courierHub") {
    await save(key, null, admin);
    revalidatePath("/admin/publishing");
  }
  // 287 The map's "Remove the map" did nothing before; the pixels' "Remove every pixel" takes the banner off too.
  if (key === "maps" || key === "adPixels") await save(key, null, admin);
  // 25 Without the partner app, stores can't connect (connected ones can't renew their tokens).
  if (key === "sallaApp" || key === "zidApp") {
    await save(key, null, admin);
    revalidatePath("/dashboard", "layout");
  }
}

/**
 * 25 Yallapp's partner app on Salla or Zid: the client ID, client secret and
 * (optional) webhook secret from the platform's partner portal. Empty secrets
 * keep the saved ones.
 */
export async function savePartnerAppAction(_: FormState, formData: FormData): Promise<FormState> {
  const admin = await requireAdmin("settings.edit");
  const key = str(formData, "key");
  if (key !== "sallaApp" && key !== "zidApp") return { message: "Unknown setting." };
  const name = key === "sallaApp" ? "Salla" : "Zid";
  const store = await getStore();
  const saved = (await platformSetting(store, key, { fresh: true }))?.value ?? null;
  const values = { clientId: str(formData, "clientId") };
  const clientSecret = str(formData, "clientSecret");
  const webhookSecret = str(formData, "webhookSecret");
  const errors: Record<string, string> = {};
  if (!/^[\w.\-~]{1,200}$/.test(values.clientId)) errors.clientId = `Paste the Client ID exactly as ${name} shows it.`;
  if (!clientSecret && !saved) errors.clientSecret = "Paste the Client Secret.";
  else if (clientSecret.length > 500 || /\s/.test(clientSecret)) errors.clientSecret = `Paste the Client Secret exactly as ${name} shows it.`;
  if (webhookSecret.length > 500 || /\s/.test(webhookSecret)) errors.webhookSecret = `Paste the Webhook Secret exactly as ${name} shows it.`;
  if (Object.keys(errors).length) return { errors, values };
  const encryption = encryptionKey();
  await save(key, {
    clientId: values.clientId,
    clientSecretEncrypted: clientSecret ? encryptSetting(key, clientSecret, encryption) : saved!.clientSecretEncrypted,
    webhookSecretEncrypted: webhookSecret ? encryptSetting(key, webhookSecret, encryption) : (saved?.webhookSecretEncrypted ?? null),
  }, admin);
  revalidatePath("/dashboard", "layout");
  return { ok: true, message: `${name} partner app saved. Store apps can connect a ${name} store now.`, values };
}

export async function saveOtpSettingAction(_: FormState, formData: FormData): Promise<FormState> {
  const admin = await requireAdmin("settings.edit");
  const store = await getStore();
  const saved = (await platformSetting(store, "otp", { fresh: true }))?.value ?? null;
  const kind = str(formData, "kind");
  const values: Record<string, string> = { kind };
  for (const name of ["phoneNumberId", "template", "language", "url", "baseUrl", "instanceId"]) values[name] = str(formData, name);
  const errors: Record<string, string> = {};
  let value: OtpSetting;
  if (kind === "whatsapp") {
    const token = str(formData, "accessToken");
    if (!token && saved?.kind !== "whatsapp") errors.accessToken = "Paste the access token.";
    if (!/^\d{5,20}$/.test(values.phoneNumberId!)) errors.phoneNumberId = "Paste the phone number ID (digits) from Meta's WhatsApp settings.";
    if (!/^[a-z0-9_]{1,512}$/.test(values.template!)) errors.template = "Use the template's name, like yallapp_code.";
    if (!/^[a-z]{2,3}(_[A-Z]{2})?$/.test(values.language!)) errors.language = "Use a language code, like en or tr.";
    if (Object.keys(errors).length) return { errors, values };
    value = {
      kind,
      accessTokenEncrypted: token ? encryptSetting("otp", token, encryptionKey()) : (saved as Extract<OtpSetting, { kind: "whatsapp" }>).accessTokenEncrypted,
      phoneNumberId: values.phoneNumberId!,
      template: values.template!,
      language: values.language!,
    };
  } else if (kind === "webhook") {
    const secret = str(formData, "secret");
    let url: URL | null = null;
    try {
      url = new URL(values.url!);
    } catch {
      url = null;
    }
    if (!url || url.protocol !== "https:") errors.url = "Enter the gateway's https address.";
    if (!secret && saved?.kind !== "webhook") errors.secret = "Enter the signing secret, at least 16 characters.";
    else if (secret && secret.length < 16) errors.secret = "Use at least 16 characters.";
    if (Object.keys(errors).length) return { errors, values };
    value = {
      kind,
      url: url!.toString(),
      secretEncrypted: secret ? encryptSetting("otp", secret, encryptionKey()) : (saved as Extract<OtpSetting, { kind: "webhook" }>).secretEncrypted,
    };
  } else if (kind === "waabek") {
    const apiKey = str(formData, "apiKey");
    let baseUrl: URL | null = null;
    try {
      baseUrl = new URL(values.baseUrl || WAABEK_API_URL);
    } catch {
      baseUrl = null;
    }
    if (!baseUrl || baseUrl.protocol !== "https:") errors.baseUrl = "Enter WABEK's https address, like https://waabek.com.";
    if (!apiKey && saved?.kind !== "waabek") errors.apiKey = "Paste the API key from your WABEK account.";
    if (values.instanceId && !/^[A-Za-z0-9_-]{1,100}$/.test(values.instanceId)) errors.instanceId = "Paste the instance ID from WABEK › Instances.";
    if (Object.keys(errors).length) return { errors, values };
    value = {
      kind,
      apiKeyEncrypted: apiKey ? encryptSetting("otp", apiKey, encryptionKey()) : (saved as Extract<OtpSetting, { kind: "waabek" }>).apiKeyEncrypted,
      baseUrl: baseUrl!.origin,
      instanceId: values.instanceId || null,
    };
  } else if (kind === "off") {
    value = { kind };
  } else {
    return { errors: { kind: "Choose how codes are sent." }, values };
  }
  await save("otp", value, admin);
  return { ok: true, message: "Sign-in codes setting saved. It applies within 30 seconds on every server." };
}

export async function saveSmtpSettingAction(_: FormState, formData: FormData): Promise<FormState> {
  const admin = await requireAdmin("settings.edit");
  const store = await getStore();
  const saved = (await platformSetting(store, "smtp", { fresh: true }))?.value ?? null;
  const values: Record<string, string> = {};
  for (const name of ["host", "port", "user", "from"]) values[name] = str(formData, name);
  values.secure = formData.get("secure") === "on" ? "on" : "";
  const errors: Record<string, string> = {};
  if (!/^[a-z0-9.-]+\.[a-z]{2,}$/i.test(values.host!)) errors.host = "Enter the mail server, like mail.yallapp.com.tr.";
  const port = Number(values.port);
  if (!Number.isInteger(port) || port < 1 || port > 65535) errors.port = "Enter a port, usually 465 or 587.";
  if (!/^[^<>]*<[^\s@<>]+@[^\s@<>]+>$|^[^\s@]+@[^\s@]+$/.test(values.from!)) errors.from = "Use an address, like Yallapp <info@yallapp.com.tr>.";
  if (Object.keys(errors).length) return { errors, values };
  const pass = str(formData, "pass");
  const keepPass = !pass && saved?.user === (values.user || null) ? saved.passEncrypted : null;
  const value: SmtpSetting = {
    host: values.host!,
    port,
    secure: values.secure === "on",
    user: values.user || null,
    passEncrypted: pass ? encryptSetting("smtp", pass, encryptionKey()) : keepPass,
    from: values.from!,
  };
  await save("smtp", value, admin);
  return { ok: true, message: "Email setting saved. Send a test email to check it.", values };
}

export async function sendTestEmailAction(): Promise<FormState> {
  const admin = await requireAdmin("settings.edit");
  try {
    await sendMail({
      to: admin.email,
      subject: "Yallapp test email",
      text: "This test email from the Yallapp admin reached you, so the email settings work.",
    });
  } catch (e) {
    return { message: `The email couldn't be sent: ${e instanceof Error ? e.message : "unknown error"}.` };
  }
  return { ok: true, message: `Test email sent to ${admin.email}. Check the inbox and the spam folder.` };
}

/**
 * 51 Asks the media gate about a file that doesn't exist: proves the address and the shared secret.
 * 64b Then a real test upload by POST, as the dashboard sends it, checked and removed again;
 * a failure names the step, the HTTP status and what to do (lib/media/check.ts).
 */
export async function checkMediaGateAction(): Promise<FormState> {
  await requireAdmin("settings.edit");
  const storage = getMediaStorage();
  if (!storage) return { message: "Media isn't set up: set MEDIA_BASE_URL and MEDIA_SIGNING_SECRET in Netlify (see the launch checklist)." };
  let result;
  try {
    result = await checkMediaGate(storage, gateRequest({ base: mediaBaseUrl(), secret: mediaSigningSecret(), disk: localMediaDisk() }));
  } catch (e) {
    return { message: `The media server didn't answer as it should: ${e instanceof Error ? e.message : "unknown error"}. Check MEDIA_BASE_URL, and that its config.php has the same secret as MEDIA_SIGNING_SECRET.` };
  }
  return result.ok ? { ok: true, message: result.message } : { message: result.message };
}

export async function saveIyzicoSettingAction(_: FormState, formData: FormData): Promise<FormState> {
  const admin = await requireAdmin("payments.manage");
  const apiKey = str(formData, "apiKey");
  const secretKey = str(formData, "secretKey");
  const sandbox = formData.get("sandbox") === "on";
  const errors: Record<string, string> = {};
  if (!apiKey || apiKey.length > 200) errors.apiKey = "Paste the API key.";
  if (!secretKey || secretKey.length > 200) errors.secretKey = "Paste the secret key.";
  if (Object.keys(errors).length) return { errors, values: { sandbox: sandbox ? "on" : "" } };
  const accepted = await checkIyzicoKeys({ apiKey, secretKey, sandbox }, { baseUrl: iyzicoApiUrl() });
  if (accepted === false) {
    return { errors: { apiKey: `iyzico didn't accept these ${sandbox ? "sandbox" : "live"} keys.` }, values: { sandbox: sandbox ? "on" : "" } };
  }
  const key = encryptionKey();
  await save(
    "iyzico",
    { apiKeyEncrypted: encryptSetting("iyzico", apiKey, key), secretKeyEncrypted: encryptSetting("iyzico", secretKey, key), sandbox },
    admin,
  );
  return { ok: true, message: accepted ? "iyzico account saved." : "Saved. iyzico couldn't be reached to check the keys." };
}

/** 37 A key as pasted: no spaces, not too long; null otherwise. */
const pastedKey = (formData: FormData, name: string) => {
  const value = str(formData, name);
  return value && value.length <= 300 && !/\s/.test(value) ? value : null;
};

/** 37 Yallapp's Kashier account: merchant ID, Payment API key and secret key (test or live). */
export async function saveKashierSettingAction(_: FormState, formData: FormData): Promise<FormState> {
  const admin = await requireAdmin("payments.manage");
  const merchantId = str(formData, "merchantId");
  const apiKey = pastedKey(formData, "apiKey");
  const secretKey = pastedKey(formData, "secretKey");
  const sandbox = formData.get("sandbox") === "on";
  const values = { merchantId, sandbox: sandbox ? "on" : "" };
  const errors: Record<string, string> = {};
  if (!validKashierMerchantId(merchantId)) errors.merchantId = "Enter the merchant ID, like MID-1234-567.";
  if (!apiKey) errors.apiKey = "Paste the Payment API key.";
  if (!secretKey) errors.secretKey = "Paste the secret key.";
  if (Object.keys(errors).length) return { errors, values };
  const accepted = await checkAccount({ provider: "kashier", keys: { merchantId, apiKey: apiKey!, secretKey: secretKey!, sandbox } }, { urls: paymentApiUrls() });
  if (accepted === false) return { errors: { secretKey: `Kashier didn't accept this ${sandbox ? "test" : "live"} secret key.` }, values };
  const key = encryptionKey();
  await save(
    "kashier",
    { merchantId, apiKeyEncrypted: encryptSetting("kashier", apiKey!, key), secretKeyEncrypted: encryptSetting("kashier", secretKey!, key), sandbox },
    admin,
  );
  return { ok: true, message: accepted ? "Kashier account saved." : "Saved. Kashier couldn't be reached to check the keys." };
}

/** 37 Yallapp's Fawaterk account: the vendor's API key (staging or live). */
export async function saveFawaterkSettingAction(_: FormState, formData: FormData): Promise<FormState> {
  const admin = await requireAdmin("payments.manage");
  const apiKey = pastedKey(formData, "apiKey");
  const sandbox = formData.get("sandbox") === "on";
  const values = { sandbox: sandbox ? "on" : "" };
  if (!apiKey) return { errors: { apiKey: "Paste the API key." }, values };
  const accepted = await checkAccount({ provider: "fawaterk", keys: { apiKey, sandbox } }, { urls: paymentApiUrls() });
  if (accepted === false) return { errors: { apiKey: `Fawaterk didn't accept this ${sandbox ? "staging" : "live"} key.` }, values };
  await save("fawaterk", { apiKeyEncrypted: encryptSetting("fawaterk", apiKey, encryptionKey()), sandbox }, admin);
  return { ok: true, message: accepted ? "Fawaterk account saved." : "Saved. Fawaterk couldn't be reached to check the key." };
}

/**
 * 291.3 Yallapp's own Stripe account: the secret key (test or live, from the
 * key) and the signing secret of the webhook endpoint for its renewals. An
 * empty signing secret keeps the one saved, 291.12 unless it was the other
 * mode's, or another account's: each has an endpoint, and a secret, of its
 * own. Keys that don't know what clients renew now
 * (lib/billing/renewal-keys.ts) are saved only when the team ticks "Change it
 * anyway", which the log says.
 */
export async function saveStripeSettingAction(_: FormState, formData: FormData): Promise<FormState> {
  const admin = await requireAdmin("payments.manage");
  const secretKey = pastedKey(formData, "secretKey");
  const webhookSecret = str(formData, "webhookSecret");
  const errors: Record<string, string> = {};
  if (!secretKey || !validStripeKey(secretKey)) errors.secretKey = "Paste the secret key, starting with sk_live_ or sk_test_ (or a restricted key, rk_…).";
  if (webhookSecret && !validStripeWebhookSecret(webhookSecret)) errors.webhookSecret = "Paste the endpoint's signing secret, starting with whsec_.";
  if (Object.keys(errors).length) return { errors };
  const sandbox = stripeTestKey(secretKey!);
  const account = { provider: "stripe" as const, keys: { secretKey: secretKey!, sandbox } };
  const accepted = await checkAccount(account, { urls: paymentApiUrls() });
  if (accepted === false) return { errors: { secretKey: `Stripe didn't accept this ${sandbox ? "test" : "live"} key.` } };
  const key = encryptionKey();
  const store = await getStore();
  const refusal = await keysRefusal({ store, encryptionKey: key, urls: paymentApiUrls() }, account);
  if (refusal && formData.get("anyway") !== "on") return { message: refusal, errors: { anyway: "To save them all the same, paste them again and tick this." } };
  const saved = await platformSetting(store, "stripe", { fresh: true });
  const otherMode = Boolean(saved && saved.value.sandbox !== sandbox);
  const kept = otherMode || refusal ? null : (saved?.value.webhookSecretEncrypted ?? null);
  const before = kept && !webhookSecret ? await yallappAccountFor(store, "stripe", key).catch(() => null) : null;
  // Another key than the one saved, and no renewal that shows it's the same account's.
  const maybeOther = before?.provider === "stripe" && before.keys.secretKey !== secretKey && !(await realRenewals(store)).some((s) => s.provider === "stripe");
  await save(
    "stripe",
    {
      secretKeyEncrypted: encryptSetting("stripe", secretKey!, key),
      webhookSecretEncrypted: webhookSecret ? encryptSetting("stripe", webhookSecret, key) : kept,
      sandbox,
    },
    admin,
    refusal ? { summary: "Saved the Yallapp's Stripe account setting anyway: the keys don't know the automatic renewals going now" } : {},
  );
  const noSecret =
    webhookSecret || kept
      ? maybeOther
        ? " The webhook's signing secret saved before is kept: if this key is another Stripe account's, paste that account's too."
        : ""
      : `${saved?.value.webhookSecretEncrypted ? ` The signing secret saved ${otherMode ? `was the ${sandbox ? "live" : "test"} webhook's` : "before isn't kept with other keys"}.` : ""} Add the ${sandbox ? "test" : "live"} webhook's signing secret too: without it, renewals are found by the hourly check only.`;
  // 291.15 A step missed in Stripe is said now, while its page is open.
  const webhook = accepted ? await webhookOf(account, null) : null;
  return { ok: true, message: `${accepted ? "Stripe account saved" : "Saved. Stripe couldn't be reached to check the key"} (${sandbox ? "test" : "live"} mode).${noSecret}${webhook && !webhook.ok ? ` ${webhook.text}` : ""}` };
}

/**
 * 291.3 Yallapp's own PayPal REST app: client ID and secret (sandbox or
 * live), and the webhook's ID. An empty webhook ID keeps the one saved,
 * 291.12 unless it was another app's or the other mode's. Another account's
 * keys are refused as Stripe's are while clients renew through this one.
 */
export async function savePaypalSettingAction(_: FormState, formData: FormData): Promise<FormState> {
  const admin = await requireAdmin("payments.manage");
  const clientId = pastedKey(formData, "clientId");
  const secret = pastedKey(formData, "secret");
  const webhookId = str(formData, "webhookId");
  const sandbox = formData.get("sandbox") === "on";
  const values = { clientId: clientId ?? str(formData, "clientId"), webhookId, sandbox: sandbox ? "on" : "" };
  const errors: Record<string, string> = {};
  if (!clientId) errors.clientId = "Paste the app's client ID.";
  if (!secret) errors.secret = "Paste the app's secret.";
  if (webhookId && !/^[A-Z0-9]{8,40}$/i.test(webhookId)) errors.webhookId = "Paste the webhook's ID, like 8PT597110X687430LKGECATA.";
  if (Object.keys(errors).length) return { errors, values };
  const account = { provider: "paypal" as const, keys: { clientId: clientId!, secret: secret!, sandbox } };
  const accepted = await checkAccount(account, { urls: paymentApiUrls() });
  if (accepted === false) return { errors: { secret: `PayPal didn't accept this ${sandbox ? "sandbox" : "live"} client ID and secret.` }, values };
  const key = encryptionKey();
  const store = await getStore();
  const refusal = await keysRefusal({ store, encryptionKey: key, urls: paymentApiUrls() }, account);
  if (refusal && formData.get("anyway") !== "on") return { message: refusal, errors: { anyway: "To save them all the same, paste the secret again and tick this." }, values };
  const saved = await platformSetting(store, "paypal", { fresh: true });
  const otherApp = Boolean(saved && (saved.value.sandbox !== sandbox || saved.value.clientId !== clientId));
  // The field shows the saved ID: left as it was, it's the other app's.
  const typed = otherApp && webhookId === saved?.value.webhookId ? "" : webhookId;
  const keptWebhook = typed || (otherApp ? null : saved?.value.webhookId) || null;
  await save(
    "paypal",
    { clientId: clientId!, secretEncrypted: encryptSetting("paypal", secret!, key), sandbox, webhookId: keptWebhook },
    admin,
    refusal ? { summary: "Saved the Yallapp's PayPal account setting anyway: the keys don't know the automatic renewals going now" } : {},
  );
  const noWebhook = keptWebhook
    ? ""
    : `${otherApp && saved?.value.webhookId ? " The webhook ID saved was the other app's." : ""} Add this app's webhook ID too: without it, renewals are found by the hourly check only.`;
  const webhook = accepted ? await webhookOf(account, keptWebhook) : null;
  return { ok: true, message: `${accepted ? "PayPal account saved" : "Saved. PayPal couldn't be reached to check the keys"}.${noWebhook}${webhook && !webhook.ok ? ` ${webhook.text}` : ""}`, values: { ...values, webhookId: keptWebhook ?? "" } };
}

/** 291.12 The accounts that can pay while an account of Yallapp's has test keys: one email a line; empty: nobody. */
export async function savePaymentTestersAction(_: FormState, formData: FormData): Promise<FormState> {
  const admin = await requireAdmin("payments.manage");
  const values = { emails: str(formData, "emails") };
  const read = readPaymentTesters(values.emails);
  if (!read.ok) return { errors: { emails: read.error }, values };
  await save("paymentTesters", read.emails.length ? { emails: read.emails } : null, admin);
  revalidatePath("/dashboard", "layout");
  const n = read.emails.length;
  return {
    ok: true,
    message: n ? `Saved. ${n === 1 ? "This account" : `These ${n} accounts`} can pay with test keys.` : "Saved. Nobody can pay with test keys.",
    values: { emails: read.emails.join("\n") },
  };
}

/** 291.15 What Stripe or PayPal says of the webhook for Yallapp's own renewals, with these keys, 298 and of what the key may do; null when there's nothing to say. */
async function webhookOf(account: PaymentAccount, webhookId: string | null): Promise<OwnWebhookCheck | null> {
  const urls = paymentApiUrls();
  if (account.provider === "stripe") {
    const [webhook, coupons] = await Promise.all([stripeWebhookCheck(account.keys, `${appUrl()}${STRIPE_WEBHOOK_PATH}`, { baseUrl: urls.stripe }), stripeCouponsMissing(account.keys, { baseUrl: urls.stripe })]);
    return coupons ? { ok: false, text: webhook && !webhook.ok ? `${webhook.text} ${coupons}` : coupons } : webhook;
  }
  if (account.provider === "paypal" && webhookId) return paypalWebhookCheck(account.keys, webhookId, `${appUrl()}${PAYPAL_WEBHOOK_PATH}`, { baseUrl: urls.paypal });
  return null;
}

/** 37 "Test connection": a call that changes nothing, with the saved keys of one of Yallapp's accounts, 291.15 and the webhook in Stripe or PayPal. */
export async function testPaymentAccountAction(_: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin("payments.manage");
  const provider = str(formData, "provider");
  if (!isYallappProvider(provider)) return { message: "Unknown provider." };
  const name = PROVIDER_NAME[provider];
  const store = await getStore();
  const account = await yallappAccountFor(store, provider, encryptionKey()).catch(() => null);
  if (!account) return { message: `Save Yallapp's ${name} account first.` };
  const accepted = await checkAccount(account, { urls: paymentApiUrls() });
  if (accepted === null) return { message: `${name} couldn't be reached. Try again in a moment.` };
  if (!accepted) return { message: `${name} didn't accept the saved keys. Save them again.` };
  const connected = `Connected: ${name} accepts the saved ${account.keys.sandbox ? "test" : "live"} keys.`;
  // 291.15 A webhook saved here that isn't right there: renewals would come an hour late.
  const stripe = provider === "stripe" ? (await platformSetting(store, "stripe", { fresh: true }))?.value : null;
  const paypal = provider === "paypal" ? (await platformSetting(store, "paypal", { fresh: true }))?.value : null;
  const webhook = await webhookOf(account, paypal?.webhookId ?? null);
  if (webhook && !webhook.ok) return { message: `${connected} ${webhook.text}` };
  if (stripe && !stripe.webhookSecretEncrypted) return { message: `${connected} ${webhook ? `${webhook.text} ` : ""}Paste its signing secret here too: without it, its events are refused.` };
  if (paypal && !paypal.webhookId) return { message: `${connected} Paste the webhook's ID here too: without it, its events are refused.` };
  return { ok: true, message: `${connected}${webhook ? ` ${webhook.text}` : ""}` };
}

/**
 * 52 Yallapp's own plans and add-ons: the gateway they're paid through
 * (Kashier, in pounds, unless the team chooses another) and the
 * pound-to-dollar rate for the dollar prices shown outside Egypt.
 */
export async function savePlanBillingAction(_: FormState, formData: FormData): Promise<FormState> {
  const admin = await requireAdmin("payments.manage");
  // 291.3 The ways clients choose from: Stripe, PayPal and the local gateway ("local").
  const picked = formData.getAll("methods").map(String).filter((m) => m === "stripe" || m === "paypal" || m === "local");
  const values = { planProvider: str(formData, "planProvider"), egpPerUsd: str(formData, "egpPerUsd"), methods: picked.join(",") };
  const errors: Record<string, string> = {};
  if (!isYallappLocalProvider(values.planProvider)) errors.planProvider = "Choose a gateway.";
  if (!picked.length) errors.methods = "Choose at least one way to pay.";
  const rate = readRate(values.egpPerUsd);
  if (rate === undefined) errors.egpPerUsd = "Enter how many Egyptian pounds make one US dollar, like 48.5, or leave it empty.";
  if (Object.keys(errors).length || !isYallappLocalProvider(values.planProvider) || rate === undefined) return { errors, values };
  const store = await getStore();
  const provider = values.planProvider;
  const methods = picked.map((m) => (m === "local" ? provider : m)).filter(isYallappProvider);
  await save("billing", { planProvider: provider, egpPerUsd: rate, methods }, admin);
  // 291.16 Left empty, the day's rate stands in for the team's.
  const used = rate ?? (await yallappBilling(store, { fresh: true })).egpPerUsd;
  const name = PROVIDER_NAME[provider];
  // 291.3 Each chosen way whose account isn't saved yet is left out at checkout.
  const missing = (await Promise.all(methods.map(async (m) => ((await yallappAccountFor(store, m, encryptionKey()).catch(() => null)) ? null : PROVIDER_NAME[m])))).filter(Boolean);
  const ready = methods.includes(provider) ? await yallappAccountFor(store, provider, encryptionKey()).catch(() => null) : true;
  const plans = await getPlans(store);
  // iyzico, Stripe and PayPal charge the dollar price: plans none of the chosen ways can charge can't be paid by card.
  const unpaid = Object.values(plans).filter((p) => planPriceOf(p) && !methods.some((m) => cardPlans(plans, m, used).some((c) => c.id === p.id))).map((p) => p.name);
  // 291.16 At the day's rate, a price saved with pounds only is another amount of dollars as the pound moves.
  const moving = rate === null && used !== null ? Object.values(plans).filter((p) => planPeriods(p).some((period) => poundsOnly(period.price))).map((p) => p.name) : [];
  const list = new Intl.ListFormat("en", { style: "long", type: "conjunction" });
  const notes = [
    ready ? null : `Add Yallapp's ${name} account below: until then, paying through ${name} is off.`,
    missing.length && missing.some((m) => m !== name) ? `${missing.filter((m) => m !== name).join(" and ")} isn't offered until its account is saved below.` : null,
    moving.length ? `No rate typed, so the day's is used: ${egpRateText(used!)}. The dollar prices of ${list.format(moving)} move with it, since they're saved in pounds only: to keep them still, type a rate here, or enter their dollars on the Plans page.` : null,
    unpaid.length ? `${list.format(unpaid)} can't be paid by card until they have a dollar price (set the rate, or a dollar price on the Plans page).` : null,
  ].filter(Boolean);
  revalidatePath("/dashboard", "layout");
  await revalidatePlans();
  // "Plans are paid through Yallapp's Kashier account." or "… Yallapp's Stripe, PayPal and Kashier accounts."
  const names = methods.map((m) => PROVIDER_NAME[m]);
  const offered = names.length > 1 ? `${names.slice(0, -1).join(", ")} and ${names.at(-1)} accounts` : `${names[0]} account`;
  return { ok: true, message: `Plans are paid through Yallapp's ${offered}.${notes.length ? ` ${notes.join(" ")}` : ""}`, values };
}

/** The plan as it is now (defaults with the team's edits), to save a full edit from. */
async function currentPlan(plan: Plan): Promise<{ saved: Partial<Record<Plan, PlanSetting>>; info: PlanInfo }> {
  const store = await getStore();
  const saved = (await platformSetting(store, "plans", { fresh: true }))?.value ?? {};
  return { saved, info: plansWith(saved)[plan] };
}

async function revalidatePlans() {
  revalidatePath("/admin/plans");
  revalidatePath("/pricing");
  revalidatePath("/");
  // 62 The Arabic and Turkish pages show the plans' own texts in their language.
  for (const lang of PLAN_TEXT_LANGS) {
    revalidatePath(`/${lang}/pricing`);
    revalidatePath(`/${lang}`);
  }
}

interface PlanTexts {
  name: string;
  tagline: string;
  highlights: string[];
  price: string;
  priceCents: number | null;
  usdCents: number | null;
  onRequest: boolean;
  billingMonths: PeriodMonths;
  translations: PlanTranslations;
  /** 133 The other billing periods, each switched on and priced (or not yet) by the team. */
  periods: PlanPeriods;
  /** 133 The highlighted card, and its badge's text (empty: "Most popular"). */
  featured: boolean;
  badge: string;
}

/** 133 The "Billed" choice: the months of the main price ("0" for life). */
const BILLED: Record<string, PeriodMonths> = { "1": 1, "6": 6, "12": 12, "24": 24, "36": 36, "0": 0 };

/**
 * A plan's name, texts and price from its form, checked. `emptyHighlights`:
 * "What's included" may be left empty (a Studio plan's is then written from
 * its numbers when it's saved, saveStudioPlanAction). 291.1 Prices in
 * dollars first (lib/billing/dollars-first.ts): `before` is the plan as
 * saved (a price with pounds only may stay as it was; 293.8 lines the team
 * didn't touch are kept as they were saved), `egpPerUsd` the team's rate for
 * empty pounds.
 */
function readPlanTexts(
  formData: FormData,
  opts: { emptyHighlights?: boolean; before: PlanInfo; egpPerUsd: number | null },
): { values: Record<string, string>; errors: Record<string, string>; texts: PlanTexts } {
  const values: Record<string, string> = {};
  for (const name of ["name", "tagline", "highlights", "price", "pricing", "egpPrice", "usdPrice", "months", "badge"]) values[name] = str(formData, name);
  values.featured = formData.get("featured") === "on" ? "on" : "";
  // 62 The texts in Arabic and Turkish, all optional; 133 and the badge.
  for (const lang of PLAN_TEXT_LANGS) for (const field of ["Name", "Tagline", "Highlights", "Price", "Badge"]) values[`${lang}${field}`] = str(formData, `${lang}${field}`);
  // 133 The other periods.
  for (const key of PERIOD_KEYS) {
    values[`period_${key}_on`] = formData.get(`period_${key}_on`) === "on" ? "on" : "";
    values[`period_${key}_egp`] = str(formData, `period_${key}_egp`);
    values[`period_${key}_usd`] = str(formData, `period_${key}_usd`);
    // Whether the row still showed its suggested price, kept for the form after an error.
    values[`period_${key}_suggested`] = formData.get(`period_${key}_suggested`) === "1" ? "1" : "";
  }
  const errors: Record<string, string> = {};
  if (!values.name || values.name.length > 30) errors.name = "Enter a name of up to 30 characters.";
  if (values.tagline!.length > 80) errors.tagline = "Use at most 80 characters.";
  const linesOf = (lang: HighlightLang, name: string) => linesToSave(opts.before, lang, values[name]!.split("\n").map((l) => l.trim()).filter(Boolean));
  const highlights = linesOf("en", "highlights");
  if ((highlights.length === 0 && !opts.emptyHighlights) || highlights.length > 10 || highlights.some((h) => h.length > 80)) {
    errors.highlights = opts.emptyHighlights ? "Write up to 10 lines, each up to 80 characters, or leave it empty." : "Write 1 to 10 lines, each up to 80 characters.";
  }
  if (!values.price || values.price.length > 30) errors.price = "Enter what the pricing page shows instead of a price, like On request.";
  // 291.1 A price in dollars, with pounds for paying in pounds (empty: the dollars at the rate); or "On request".
  const onRequest = values.pricing === "request";
  if (!onRequest && values.pricing !== "price") errors.pricing = "Choose a price or On request.";
  const before = opts.before;
  const main = readDollarsFirst({ usd: values.usdPrice!, egp: values.egpPrice! }, { saved: { egpCents: before.priceCents, usdCents: before.usdCents }, egpPerUsd: opts.egpPerUsd });
  if (main.errors.usd) errors.usdPrice = main.errors.usd;
  if (main.errors.egp) errors.egpPrice = main.errors.egp;
  if (!onRequest && !main.price && !errors.usdPrice && !errors.egpPrice) errors.usdPrice = "Enter the price in US dollars, or choose On request.";
  const priceCents = main.price?.egpCents ?? null;
  const usdCents = main.price?.usdCents ?? null;
  if (!(values.months! in BILLED)) errors.months = "Choose how long the price is for.";
  const billingMonths = BILLED[values.months!] ?? 12;
  const mainKey = periodOfMonths(billingMonths) ?? "12";
  // 133 The other periods: on or off, with a price (291.1 dollars first) the team typed or kept from the suggestion, or none
  // (then the suggested price, while it's on). Each period the form showed is kept, so one switched off stays off.
  const periods: PlanPeriods = {};
  for (const key of PERIOD_KEYS) {
    if (key === mainKey) continue;
    const on = values[`period_${key}_on`] === "on";
    const egpText = values[`period_${key}_egp`]!;
    const usdText = values[`period_${key}_usd`]!;
    // A suggestion kept as it showed (worked out from a price saved with pounds only) may have pounds only too.
    const suggested = values[`period_${key}_suggested`] === "1";
    const saved = suggested ? { egpCents: egpText ? parsePrice(egpText) : null, usdCents: null } : (before.periods?.[key] ?? null);
    const read = readDollarsFirst({ usd: usdText, egp: egpText }, { saved, egpPerUsd: opts.egpPerUsd });
    if (read.errors.usd) errors[`period_${key}_usd`] = read.errors.usd;
    if (read.errors.egp) errors[`period_${key}_egp`] = read.errors.egp;
    const price = read.price;
    if (formData.has(`period_${key}_egp`) || on || price) periods[key] = { on, egpCents: price?.egpCents ?? null, usdCents: price?.usdCents ?? null };
  }
  const badge = values.badge!;
  if (badge.length > 24) errors.badge = "Use at most 24 characters.";
  const translations: PlanTranslations = {};
  for (const lang of PLAN_TEXT_LANGS) {
    const name = values[`${lang}Name`]!;
    const tagline = values[`${lang}Tagline`]!;
    const price = values[`${lang}Price`]!;
    const ownBadge = values[`${lang}Badge`]!;
    const lines = linesOf(lang, `${lang}Highlights`);
    if (name.length > 30) errors[`${lang}Name`] = "Use at most 30 characters.";
    if (tagline.length > 80) errors[`${lang}Tagline`] = "Use at most 80 characters.";
    if (lines.length > 10 || lines.some((h) => h.length > 80)) errors[`${lang}Highlights`] = "Write up to 10 lines, each up to 80 characters.";
    if (price.length > 30) errors[`${lang}Price`] = "Use at most 30 characters.";
    if (ownBadge.length > 24) errors[`${lang}Badge`] = "Use at most 24 characters.";
    const text = { ...(name ? { name } : {}), ...(tagline ? { tagline } : {}), ...(lines.length ? { highlights: lines } : {}), ...(price ? { price } : {}), ...(ownBadge ? { badge: ownBadge } : {}) };
    if (Object.keys(text).length) translations[lang] = text;
  }
  return {
    values,
    errors,
    texts: { name: values.name!, tagline: values.tagline!, highlights, price: values.price!, priceCents, usdCents, onRequest, billingMonths, translations, periods, featured: values.featured === "on", badge },
  };
}

/** The plan's setting with its name, texts and price. */
function withTexts(setting: PlanSetting, texts: PlanTexts): PlanSetting {
  const next: PlanSetting = {
    ...setting,
    name: texts.name,
    tagline: texts.tagline,
    highlights: texts.highlights,
    price: texts.price,
    priceCents: texts.priceCents,
    usdCents: texts.usdCents,
    onRequest: texts.onRequest,
    billingMonths: texts.billingMonths,
    // 133
    featured: texts.featured,
  };
  if (Object.keys(texts.periods).length) next.periods = texts.periods;
  else delete next.periods;
  if (texts.badge) next.badge = texts.badge;
  else delete next.badge;
  if (Object.keys(texts.translations).length) next.translations = texts.translations;
  else delete next.translations;
  // An edit from before Phase 52 named its currency; prices are in pounds now.
  delete next.currency;
  return next;
}

/** Name, texts and price of a plan. Its features and limits are kept (savePlanLimitsAction). */
export async function savePlanAction(_: FormState, formData: FormData): Promise<FormState> {
  const admin = await requireAdmin("plans.edit");
  const plan = str(formData, "plan");
  if (!isPlan(plan)) return { message: "Unknown plan." };
  const { saved, info } = await currentPlan(plan);
  const { egpPerUsd } = await yallappBilling(await getStore(), { fresh: true });
  const { values, errors, texts } = readPlanTexts(formData, { before: info, egpPerUsd });
  // 133 Shown to clients (the form says so with "visibility"); an added plan only with its own name.
  const shownField = formData.get("visibility") === "1";
  const offered = formData.get("offered") === "on";
  values.offered = offered ? "on" : "";
  if (shownField && offered && planFamily(plan) === "regular" && !errors.name && texts.name === PLAN_INFO[plan].name && PLAN_INFO[plan].offered === false) {
    errors.name = "Give the plan its own name before offering it.";
  }
  if (Object.keys(errors).length) return { errors, values };
  const setting = withTexts(planSettingOf(info), texts);
  if (shownField) setting.offered = offered;
  await save("plans", { ...saved, [plan]: setting }, admin, {
    action: "plan.save",
    target: { type: "plan", id: plan },
    summary: `Saved the ${setting.name} plan${shownField && offered !== (info.offered !== false) ? (offered ? ", now shown to clients" : ", now hidden from clients") : ""}`,
    before: saved[plan] ?? null,
    after: setting,
  });
  await revalidatePlans();
  return { ok: true, message: shownField && !offered ? `${setting.name} saved. It's hidden: clients don't see it.` : `${setting.name} saved. The pricing page shows it now.` };
}

/** Whether a "What's included" is still the one written from the plan's numbers, or left empty: then it goes on being written from them. */
function writtenHighlights(lines: string[] | undefined, lang: HighlightLang, before: PlanInfo): boolean {
  if (!lines?.length) return true;
  const was = planHighlights(lang, before);
  return lines.length === was.length && lines.every((l, i) => l === was[i]);
}

/**
 * 103R A Studio plan, saved at once from its page with one button: whether
 * it's offered to Studio projects, its name, texts and price, its features
 * and limits with the Studio pages a project may have, and what it offers.
 * Everything is checked first; nothing is saved while a field is wrong.
 * "What's included" left empty, or as it was written, isn't kept: it's
 * written from the plan's numbers each time the plan is read (293,
 * lib/plan-highlights.ts), in Arabic and Turkish too.
 * Clients see and pay only offered plans.
 */
export async function saveStudioPlanAction(_: FormState, formData: FormData): Promise<FormState> {
  const admin = await requireAdmin("plans.edit");
  const plan = str(formData, "plan");
  if (!isPlan(plan) || planFamily(plan) !== "studio") return { message: "Unknown plan." };
  const offered = formData.get("offered") === "on";
  const { saved, info } = await currentPlan(plan);
  const { egpPerUsd } = await yallappBilling(await getStore(), { fresh: true });
  const texts = readPlanTexts(formData, { emptyHighlights: true, before: info, egpPerUsd });
  const limits = readPlanLimits(formData, plan);
  const values: Record<string, string> = { ...texts.values, ...limits.values, offered: offered ? "on" : "", studioPages: str(formData, "studioPages"), on: formData.getAll("on").map(String).join(",") };
  const errors: Record<string, string> = { ...texts.errors, ...limits.errors };
  const pages = readLimit(values.studioPages!);
  if (pages === undefined || (pages !== null && (pages < 1 || pages > 20))) errors.studioPages = "Enter 1 to 20 pages, or leave it empty for no limit.";
  // Offered with its own name only; 323.7 the plan we offer ourselves (Studio App Real Estate) has one from the start.
  if (offered && !errors.name && texts.texts.name === PLAN_INFO[plan].name && !PLAN_INFO[plan].offered) errors.name = "Give the plan its own name before offering it.";
  if (Object.keys(errors).length) return { errors, values, message: "Check the fields marked below. Nothing was saved." };

  // 251 Its Yalla products stay as they were: Admin › Yalla LMS & theme's rule table sets them.
  const numbers = { features: keepYallaFeatures(limits.features, info.features) as PlanFeature[], limits: { ...limits.limits, studioPages: pages ?? null } };
  const own = { ...texts.texts, translations: { ...texts.texts.translations } };
  if (writtenHighlights(texts.texts.highlights, "en", info)) own.highlights = [];
  for (const lang of PLAN_TEXT_LANGS) {
    const text = { ...own.translations[lang] };
    if (!text.highlights || !writtenHighlights(text.highlights, lang, info)) continue;
    delete text.highlights;
    if (Object.keys(text).length) own.translations[lang] = text;
    else delete own.translations[lang];
  }
  const setting: PlanSetting = { ...withTexts(planSettingOf(info), own), offered, features: numbers.features, limits: numbers.limits };
  // 133 The team's own limits.
  if (Object.keys(limits.extraLimits).length) setting.extraLimits = limits.extraLimits;
  else delete setting.extraLimits;
  await save("plans", { ...saved, [plan]: setting }, admin, {
    action: "plan.save",
    target: { type: "plan", id: plan },
    summary: `Saved the Studio plan ${setting.name}${offered === Boolean(saved[plan]?.offered) ? "" : offered ? ", now offered" : ", no longer offered"}`,
    before: saved[plan] ?? null,
    after: setting,
  });
  // What it offers, kept with the switches like a regular plan's.
  const offers = await savePlanAvailabilityAction(initialFormState, formData);
  await revalidatePlans();
  revalidatePath("/studio", "layout");
  refreshPlanSitesSoon(plan);
  if (!offers.ok) return { message: `${setting.name} saved, but what it offers wasn't: ${offers.message ?? "try again."}` };
  return { ok: true, message: offered ? `${setting.name} saved and offered. Studio projects can choose it now.` : `${setting.name} saved. It isn't offered: clients don't see it.` };
}

/**
 * 103R Adds the next Studio plan to Admin › Plans (beyond the three always
 * shown), not offered and without a price until the team sets them.
 */
export async function addStudioPlanAction(): Promise<void> {
  const admin = await requireAdmin("plans.edit");
  const store = await getStore();
  const saved = (await platformSetting(store, "plans", { fresh: true }))?.value ?? {};
  const next = STUDIO_PLANS.slice(STUDIO_PLANS_SHOWN).find((id) => id !== REALTY_PLAN && !saved[id]);
  if (!next) return;
  const info = PLAN_INFO[next];
  const setting: PlanSetting = { ...planSettingOf(info), offered: false };
  await save("plans", { ...saved, [next]: setting }, admin, { action: "plan.save", target: { type: "plan", id: next }, summary: `Added ${info.name}`, before: null, after: setting });
  await revalidatePlans();
}

/** 103R Takes an added Studio plan off Admin › Plans while it isn't offered and no app is on it. */
export async function removeStudioPlanAction(formData: FormData): Promise<void> {
  const admin = await requireAdmin("plans.edit");
  const plan = str(formData, "plan");
  if (!isPlan(plan) || planFamily(plan) !== "studio" || (STUDIO_PLANS as readonly string[]).indexOf(plan) < STUDIO_PLANS_SHOWN) return;
  const store = await getStore();
  const saved = (await platformSetting(store, "plans", { fresh: true }))?.value ?? {};
  if (saved[plan]?.offered || (await studioPlanInUse(plan))) return;
  const { [plan]: removed, ...rest } = saved;
  await save("plans", Object.keys(rest).length ? rest : null, admin, { action: "plan.reset", target: { type: "plan", id: plan }, summary: `Removed ${plan}`, before: removed ?? null, after: null });
  await revalidatePlans();
}

/** Whether a license is on the plan, now or next. */
async function studioPlanInUse(plan: Plan): Promise<boolean> {
  const store = await getStore();
  return (await store.listLicenses()).some((l) => l.plan === plan || l.nextPlan === plan);
}

/** "" or "unlimited" is no limit; otherwise a whole number up to 10,000,000. */
function readLimit(raw: string): number | null | undefined {
  const value = raw.replace(/[,\s]/g, "");
  if (value === "" || value.toLowerCase() === "unlimited") return null;
  if (!/^\d{1,8}$/.test(value)) return undefined;
  const n = Number(value);
  return n <= 10_000_000 ? n : undefined;
}

/** A plan's features and limits from its form, checked (the Studio pages are read with whether it's offered); 133 with a regular plan's pages and the team's own limits. */
function readPlanLimits(
  formData: FormData,
  plan: Plan,
): { values: Record<string, string>; errors: Record<string, string>; features: PlanFeature[]; limits: Omit<PlanLimits, "studioPages">; extraLimits: Record<string, number | null> } {
  const ticked = formData.getAll("features").map(String);
  const values: Record<string, string> = { features: ticked.join(",") };
  for (const name of ["appUsers", "languages", "sources", "storageGb", "analyticsMonths", "teamMembers", "support", "pages"]) values[name] = str(formData, name);
  // 133 The team's own limits: empty is "not on this plan", "unlimited" is no limit.
  const extraLimits: Record<string, number | null> = {};
  const extraErrors: Record<string, string> = {};
  for (const [key, raw] of formData.entries()) {
    const m = /^extra_([a-z0-9_]{1,40})$/.exec(key);
    if (!m) continue;
    const text = String(raw).trim();
    values[key] = text;
    if (!text) continue;
    if (text.toLowerCase() === "unlimited") extraLimits[m[1]!] = null;
    else if (/^\d{1,9}(\.\d{1,3})?$/.test(text.replace(/,/g, ""))) extraLimits[m[1]!] = Number(text.replace(/,/g, ""));
    else extraErrors[key] = "Enter a number, \"unlimited\", or leave it empty when the plan doesn't have it.";
  }
  values.accountManager = formData.get("accountManager") === "on" ? "on" : "";
  values.customFeatures = formData.get("customFeatures") === "on" ? "on" : "";
  const errors: Record<string, string> = {};
  const limits: Partial<PlanLimits> = {};
  for (const [name, min] of [
    ["appUsers", 1],
    ["languages", 1],
    ["sources", 1],
    ["teamMembers", 1],
  ] as const) {
    const limit = readLimit(values[name]!);
    if (limit === undefined || (limit !== null && limit < min)) errors[name] = "Enter a whole number from 1, or leave it empty for no limit.";
    else limits[name] = limit;
  }
  // 51 Gigabytes of media storage: decimals allowed (0.5 is 512 MB).
  const storage = values.storageGb!;
  if (storage === "" || storage.toLowerCase() === "unlimited") limits.storageGb = null;
  else if (/^\d{1,6}(\.\d{1,3})?$/.test(storage) && Number(storage) > 0) limits.storageGb = Number(storage);
  else errors.storageGb = "Enter the gigabytes, like 20 or 0.5, or leave it empty for no limit.";
  // 72 Months of analytics daily totals: empty keeps them until the app is deleted.
  const months = readLimit(values.analyticsMonths!);
  if (months === undefined || (months !== null && (months < 1 || months > MAX_ANALYTICS_MONTHS))) {
    errors.analyticsMonths = `Enter the months, from 1 to ${MAX_ANALYTICS_MONTHS}, like 12 for a year, or leave it empty to keep them until the app is deleted.`;
  } else limits.analyticsMonths = months;
  if (!SUPPORT_LEVELS.includes(values.support as SupportLevel)) errors.support = "Choose the support level.";
  // 133 Pages in a regular app: empty is no limit (the simple editor keeps its template's pages).
  const pages = planFamily(plan) === "regular" ? readLimit(values.pages!) : null;
  if (pages === undefined || (pages !== null && pages < 1)) errors.pages = "Enter a whole number from 1, or leave it empty for no limit.";
  Object.assign(errors, extraErrors);
  return {
    values,
    errors,
    extraLimits,
    // 103R A Studio plan is always a Studio plan.
    // 138 And what every plan includes (not a checkbox).
    features: PLAN_FEATURE_IDS.filter((f) => ticked.includes(f) || isIncludedFeature(f) || (f === "studio" && planFamily(plan) === "studio")),
    limits: {
      appUsers: limits.appUsers ?? null,
      languages: limits.languages ?? null,
      sources: limits.sources ?? null,
      storageGb: limits.storageGb ?? null,
      analyticsMonths: limits.analyticsMonths ?? null,
      teamMembers: limits.teamMembers ?? null,
      support: values.support as SupportLevel,
      accountManager: values.accountManager === "on",
      customFeatures: values.customFeatures === "on",
      ...(typeof pages === "number" ? { pages } : {}),
    },
  };
}

/**
 * 13.1 What a plan includes: its features (enforced where PLAN_FEATURES
 * says) and limits, plus the display-only items. Apps on the plan get the
 * change at once; 47 WordPress sites on it are asked to check their license
 * now (in batches, refreshPlanSitesSoon), the rest at their next check.
 */
export async function savePlanLimitsAction(_: FormState, formData: FormData): Promise<FormState> {
  const admin = await requireAdmin("plans.edit");
  const plan = str(formData, "plan");
  if (!isPlan(plan)) return { message: "Unknown plan." };
  const { values, errors, features, limits, extraLimits } = readPlanLimits(formData, plan);
  if (Object.keys(errors).length) return { errors, values };
  const { saved, info } = await currentPlan(plan);
  const setting: PlanSetting = {
    ...planSettingOf(info),
    // 251 Its Yalla products stay as they were: Admin › Yalla LMS & theme's rule table sets them.
    features: keepYallaFeatures(features, info.features) as PlanFeature[],
    limits: {
      ...limits,
      // 103R Set with whether a Studio plan is offered (saveStudioPlanAction).
      ...(info.limits.studioPages !== undefined ? { studioPages: info.limits.studioPages } : {}),
    },
  };
  // 133 The team's own limits (the form lists them all).
  if (Object.keys(extraLimits).length) setting.extraLimits = extraLimits;
  else delete setting.extraLimits;
  await save("plans", { ...saved, [plan]: setting }, admin, {
    action: "plan.limits",
    target: { type: "plan", id: plan },
    summary: `Changed what the ${setting.name} plan includes`,
    before: saved[plan] ? { features: info.features, limits: info.limits } : { features: PLAN_INFO[plan].features, limits: PLAN_INFO[plan].limits },
    after: { features: setting.features, limits: setting.limits },
  });
  await revalidatePlans();
  refreshPlanSitesSoon(plan);
  return { ok: true, message: `${setting.name}: features and limits saved. Apps on this plan follow them now.`, values };
}

/** 51 The storage packs owners can buy: gigabytes, and a month's price (empty: not sold by card); 291.1 in dollars first, like the plans. */
export async function saveStoragePacksAction(_: FormState, formData: FormData): Promise<FormState> {
  const admin = await requireAdmin("plans.edit");
  const store = await getStore();
  const before = packOffers((await platformSetting(store, "storagePacks", { fresh: true }))?.value);
  const { egpPerUsd } = await yallappBilling(store, { fresh: true });
  const values: Record<string, string> = {};
  const errors: Record<string, string> = {};
  const offers: StoragePackOffer[] = [];
  for (let i = 0; i < 4; i++) {
    const id = str(formData, `id${i}`);
    if (!id) break;
    for (const name of ["gb", "egp", "usd"]) values[`${name}${i}`] = str(formData, `${name}${i}`);
    const gb = Number(values[`gb${i}`]);
    if (!/^\d{1,5}$/.test(values[`gb${i}`]!) || gb < 1) errors[`gb${i}`] = "Enter a whole number of gigabytes.";
    // 291.1 Dollars first; pounds optional (empty: the dollars at the rate); a pack saved with pounds only may stay as it was.
    const read = readDollarsFirst({ usd: values[`usd${i}`]!, egp: values[`egp${i}`]! }, { saved: before.find((o) => o.id === id)?.price ?? null, egpPerUsd, like: { usd: "5", egp: "250" } });
    if (read.errors.usd) errors[`usd${i}`] = read.errors.usd;
    if (read.errors.egp) errors[`egp${i}`] = read.errors.egp;
    if (/^[a-z0-9]{2,32}$/.test(id)) offers.push({ id, gb, price: read.price });
  }
  if (Object.keys(errors).length) return { errors, values };
  if (!offers.length) return { message: "Nothing to save.", values };
  await save("storagePacks", { offers }, admin);
  revalidatePath("/dashboard/media");
  return { ok: true, message: "Storage packs saved.", values };
}

export async function resetPlanAction(formData: FormData): Promise<void> {
  const admin = await requireAdmin("plans.edit");
  const plan = str(formData, "plan");
  // 133 An added plan has no default: it's archived, or removed while no client was ever on it (admin-plans.ts).
  if (!isPlan(plan) || isAddedPlan(plan)) return;
  const store = await getStore();
  const { [plan]: _removed, ...rest } = (await platformSetting(store, "plans", { fresh: true }))?.value ?? {};
  await save("plans", Object.keys(rest).length ? rest : null, admin, {
    action: "plan.reset",
    target: { type: "plan", id: plan },
    summary: `Put the ${plan} plan back to its defaults`,
    before: _removed ?? null,
    after: null,
  });
  await revalidatePlans();
  // 47 Its sites follow the defaults now too.
  refreshPlanSitesSoon(plan);
}

/** Yallapp's WhatsApp numbers (72 in Egypt, 294 in Türkiye, and everywhere else) and email, shown across the website, the dashboard and emails. */
export async function saveContactAction(_: FormState, formData: FormData): Promise<FormState> {
  const admin = await requireAdmin("settings.edit");
  const values = { whatsapp: str(formData, "whatsapp"), whatsappTurkiye: str(formData, "whatsappTurkiye"), whatsappEgypt: str(formData, "whatsappEgypt"), email: str(formData, "email") };
  const errors: Record<string, string> = {};
  if (!parseAnyPhone(values.whatsapp, "+1") || !values.whatsapp.startsWith("+")) errors.whatsapp = "Enter the number with its country code, like +1 623 887 5265.";
  if (!parseAnyPhone(values.whatsappTurkiye, "+90") || !values.whatsappTurkiye.startsWith("+")) errors.whatsappTurkiye = "Enter the number with its country code, like +90 541 847 79 76.";
  if (!parseAnyPhone(values.whatsappEgypt, "+20") || !values.whatsappEgypt.startsWith("+")) errors.whatsappEgypt = "Enter the number with its country code, like +20 104 256 0010.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email) || values.email.length > 191) errors.email = "Enter an email address.";
  if (Object.keys(errors).length) return { errors, values };
  await save("contact", values, admin);
  // Every page shows them, including the ones built ahead of time.
  revalidatePath("/", "layout");
  return { ok: true, message: "Contact details saved. The website and the dashboard show them now.", values };
}

/** 14.1 The address clients invite to their Google Play, App Store Connect and Firebase accounts. */
export async function savePublishingSettingAction(_: FormState, formData: FormData): Promise<FormState> {
  const admin = await requireAdmin("settings.edit");
  const values = { teamEmail: str(formData, "teamEmail").toLowerCase() };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.teamEmail) || values.teamEmail.length > 191) {
    return { errors: { teamEmail: "Enter an email address." }, values };
  }
  await save("publishing", values, admin);
  revalidatePath("/dashboard/publishing");
  return { ok: true, message: "Saved. Clients now see this address in their publishing steps.", values };
}

// The sign-in code test: a real code to the admin's own number, then checked like the hosted API does.

const OTP_TEST_COOKIE = "yallapp_otp_test";

async function otpTestSender() {
  const store = await getStore();
  return otpSenderFrom(await resolvedOtpSenderConfig(store, encryptionKey()));
}

export async function sendTestCodeAction(_: FormState, formData: FormData): Promise<FormState> {
  const admin = await requireAdmin("settings.edit");
  const values = { phone: str(formData, "phone") };
  const phone = parseAnyPhone(values.phone, "+90");
  if (!phone) return { errors: { phone: "Enter your number with the country code, like +20 100 123 4567." }, values };
  const store = await getStore();
  const now = new Date();
  if (!(await hitRateLimit(store, RATE_LIMITS.otpTest, admin.id, now)).allowed) {
    return { message: "That's a lot of test codes. Wait a few minutes and try again.", values };
  }
  const sender = await otpTestSender();
  if (!sender) return { message: "Sign-in codes are off or not set. Choose how codes are sent and save first.", values };
  let ticket: OtpTestTicket;
  try {
    ticket = await sendTestCode(sender, phone.e164, sessionSecret(), now);
  } catch (e) {
    return { message: `The code wasn't sent: ${e instanceof Error ? e.message : "unknown error"}`, values };
  }
  (await cookies()).set(OTP_TEST_COOKIE, encrypt(JSON.stringify(ticket), encryptionKey(), "otp-test"), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production" && appUrl().startsWith("https:"),
    sameSite: "strict",
    path: "/admin",
    maxAge: OTP_TEST_TTL_SECONDS,
  });
  return { ok: true, message: `Test code sent to ${phone.e164}. Type it below when it arrives.`, values };
}

export async function checkTestCodeAction(_: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin("settings.edit");
  const code = str(formData, "code");
  const jar = await cookies();
  let ticket: OtpTestTicket | null = null;
  try {
    const raw = jar.get(OTP_TEST_COOKIE)?.value;
    ticket = raw ? (JSON.parse(decrypt(raw, encryptionKey(), "otp-test")) as OtpTestTicket) : null;
  } catch {
    ticket = null;
  }
  if (!ticket) return { message: "Send a test code first." };
  const result = checkTestCode(ticket, code, sessionSecret(), new Date());
  if (result === "wrong") return { errors: { code: "That code isn't right." }, values: { code } };
  jar.delete({ name: OTP_TEST_COOKIE, path: "/admin" });
  if (result === "expired") return { message: "The test code expired. Send a new one." };
  return { ok: true, message: `The code is right: sign-in codes work. ${ticket.phone} got it and it was checked.` };
}


/** 104.8.2 Yallapp Courier: the stores' review account and (104.8.3) the app's store links. */
export async function saveCourierHubSettingAction(_: FormState, formData: FormData): Promise<FormState> {
  const admin = await requireAdmin("settings.edit");
  const values = { reviewPhone: str(formData, "reviewPhone"), reviewEmail: str(formData, "reviewEmail"), reviewCode: str(formData, "reviewCode"), playUrl: str(formData, "playUrl"), appStoreUrl: str(formData, "appStoreUrl") };
  const parsed = parseCourierHubSetting(values);
  if (!parsed.ok) return { errors: parsed.errors, values };
  // The fixed code stays out of the log.
  const redact = (v: CourierHubSetting | null) => (v ? { ...v, reviewCode: v.reviewCode ? "••••••" : null } : null);
  const before = (await platformSetting(await getStore(), "courierHub", { fresh: true }))?.value ?? null;
  await save("courierHub", parsed.value, admin, { before: redact(before), after: redact(parsed.value) });
  revalidatePath("/admin/publishing");
  revalidatePath("/dashboard", "layout");
  return { ok: true, message: "Saved. Yallapp Courier uses it at once.", values };
}

/** 104 The map tiles delivery apps draw live tracking on; 112 with the search and routing servers ride, delivery and food apps use on it. */
export async function saveMapsSettingAction(_: FormState, formData: FormData): Promise<FormState> {
  const admin = await requireAdmin("settings.edit");
  const values = { tilesUrl: str(formData, "tilesUrl"), attribution: str(formData, "attribution"), searchUrl: str(formData, "searchUrl"), routingUrl: str(formData, "routingUrl") };
  if (!validTilesUrl(values.tilesUrl)) return { errors: { tilesUrl: "Enter an https address with {z}, {x} and {y}." }, values };
  if (values.attribution.length > 200) return { errors: { attribution: "Keep it under 200 characters." }, values };
  const searchUrl = values.searchUrl ? serverUrlOf(values.searchUrl) : null;
  if (values.searchUrl && !searchUrl) return { errors: { searchUrl: "Enter the search server's https address, without ? or #." }, values };
  const routingUrl = values.routingUrl ? serverUrlOf(values.routingUrl) : null;
  if (values.routingUrl && !routingUrl) return { errors: { routingUrl: "Enter the routing server's https address, without ? or #." }, values };
  await save("maps", { tilesUrl: values.tilesUrl, attribution: values.attribution || null, searchUrl, routingUrl }, admin);
  return { ok: true, message: "Saved. Ride, delivery and food apps show the map the next time they open.", values };
}


/** 287 The website's ad pixels: Meta, Google (Ads or Analytics) and TikTok, each one empty for off; all empty removes the setting. */
export async function saveAdPixelsAction(_: FormState, formData: FormData): Promise<FormState> {
  const admin = await requireAdmin("settings.edit");
  const values = { metaPixelId: str(formData, "metaPixelId"), googleTagId: str(formData, "googleTagId"), googleSignUpLabel: str(formData, "googleSignUpLabel"), tiktokPixelId: str(formData, "tiktokPixelId") };
  const parsed = parseAdPixels(values);
  if (!parsed.ok) return { errors: parsed.errors, values };
  const any = hasPixels(publicPixels(parsed.value));
  await save("adPixels", any ? parsed.value : null, admin);
  return {
    ok: true,
    message: any ? "Saved. Visitors see the cookie banner within five minutes; the pixels load for those who allow them." : "Saved: no pixel is set, so the website shows no cookie banner and loads none.",
    values,
  };
}

// 135.6 Currencies: the day's rates (read now) and the team's own rates.

/** "Refresh now": reads the day's rates from the source at once; the last good ones stay when it fails. */
export async function refreshRatesAction(): Promise<FormState> {
  const admin = await requireAdmin("settings.edit");
  const store = await getStore();
  const result = await refreshRates({ store, now: new Date(), by: admin.email });
  clearPlatformSettingsCache();
  await recordAudit({ actor: admin, action: "settings.save", target: { type: "setting", id: "exchangeRates" }, summary: result.ok ? `Read the day's exchange rates (${result.date})` : `The exchange rates couldn't be read: ${result.error}` });
  revalidatePath("/admin/settings", "layout");
  return result.ok
    ? { ok: true, message: `The rates of ${result.date} are in: ${result.currencies} currencies.` }
    : { message: `The rates couldn't be read: ${result.error} ${result.date ? `The rates of ${result.date} stay.` : "There are no rates yet."}` };
}

/** The team's rate for a currency (units for one US dollar), over the day's; an empty rate removes it. */
export async function saveRateOverrideAction(_: FormState, formData: FormData): Promise<FormState> {
  const admin = await requireAdmin("settings.edit");
  const values = { code: str(formData, "code").toUpperCase(), rate: str(formData, "rate").replace(",", ".") };
  if (!isCurrencyCode(values.code) || values.code === "USD") return { errors: { code: "Choose a currency other than USD." }, values };
  const rate = values.rate === "" ? null : Number(values.rate);
  if (rate !== null && (!/^\d{1,9}(\.\d{1,10})?$/.test(values.rate) || !(rate > 0))) return { errors: { rate: "Enter how many of it make one US dollar, like 48.75, or leave it empty to use the day's rate." }, values };
  const store = await getStore();
  const current = (await platformSetting(store, "rateOverrides", { fresh: true }))?.value?.rates ?? {};
  const rates = { ...current };
  if (rate === null) delete rates[values.code];
  else rates[values.code] = rate;
  await save("rateOverrides", Object.keys(rates).length ? { rates } : null, admin, {
    summary: rate === null ? `Removed the team's rate for ${values.code}` : `Set ${values.code} at ${rate} for one US dollar`,
  });
  return { ok: true, message: rate === null ? `${values.code} uses the day's rate again.` : `Saved: 1 USD = ${rate} ${values.code}, until removed.`, values: { code: "", rate: "" } };
}
