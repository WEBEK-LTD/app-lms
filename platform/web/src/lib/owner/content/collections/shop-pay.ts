import { removePaymentKeysAction, saveManualPaymentsAction, savePaymentKeysAction, testPaymentKeysAction } from "@/app/actions/catalog";
import { saveCheckoutPaymentAction } from "@/app/actions/in-app-pay";
import type { DashKey } from "@/i18n/dashboard";
import { formatDate, formatList } from "@/i18n/format";
import { manualChoices, MANUAL_NAME_MAX, MANUAL_TEXT_MAX, PAY_WITHIN_DAYS } from "../../../catalog/manual";
import { catalogSettings, isOwnPayment, ownPaymentInput } from "../../../catalog/settings";
import type { App, OwnPayment } from "../../../data/types";
import { savedKeysView } from "../../../payments/owner-keys";
import { PROVIDER_NAME, providerTakes, takenCurrencies } from "../../../payments/provider";
import { stripeWebhookUrl } from "../../../payments/stripe-keys";
import { webhookReceipt } from "../../../payments/webhooks";
import { checkoutPaymentOf, inAppBlock, inAppReadiness } from "../../../selling/in-app-pay";
import { dayTime, fact, field, saves, section } from "../build";
import type { Collection, Field, Runs } from "../types";
import { currencyOf, isCatalog, isStore, on, platformOf, state } from "./shop-common";

/**
 * 315 How a shop's customers pay (Payments, 132.36): the owner's own card
 * gateway, bank transfer and their own way, and where a connected store's
 * customers check out. Only the owner's, as in the dashboard; the keys
 * saved are never sent back, only their masks.
 */

const PROVIDERS = ["iyzico", "kashier", "fawaterk", "stripe", "paypal"] as const;
const WHERE = { iyzico: "shop.keysIyzico", kashier: "shop.keysKashier", fawaterk: "shop.keysFawaterk", stripe: "gateways.keysStripe", paypal: "shop.keysPaypal" } as const;
const ownOf = (app: App): OwnPayment | null => {
  const { payment } = catalogSettings(app);
  return isOwnPayment(payment) ? payment : null;
};
/** Its own products', or a connected store's that can take the payment in the app. */
const takesCards = (app: App) => isCatalog(app) || (isStore(app) && inAppBlock(app) === null);

const savedKeys: Runs = saves(savePaymentKeysAction);

/** "Test connection": each check in the person's words, as the page lists them. */
const test: Runs = async (data, owner) => {
  const done = await testPaymentKeysAction({}, data);
  if (!done.report) return { ok: done.ok, message: done.message };
  const said = (key: string, value: string) => (key === "at" ? formatDate(owner.lang, new Date(value), { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }) : key === "list" || key === "events" ? formatList(owner.lang, value.split(", "), key === "list" ? "disjunction" : "conjunction") : value);
  const lines = done.report.checks.map((x) => `${x.tone === "ok" ? "✓" : x.tone === "info" ? "·" : x.tone === "warn" ? "!" : "✕"} ${owner.t(`gateways.check.${x.code}` as DashKey, Object.fromEntries(Object.entries(x.values ?? {}).map(([k, v]) => [k, said(k, v)])))}`);
  return { ok: true, message: [owner.t(done.report.ok ? "gateways.allGood" : "phoneShop.needsWork"), ...lines].join("\n") };
};

const gateway: Collection = {
  id: "card-gateway",
  icon: "credit_card",
  group: "settings",
  permission: "billing",
  has: takesCards,
  label: (c) => c.t("shop.cardPayments"),
  list: async (c) => {
    const own = ownOf(c.app);
    const tested = catalogSettings(c.app).gatewayTest;
    const ready = own && tested?.provider === own.provider && tested.ok;
    return [{ id: "gateway", title: own ? PROVIDER_NAME[own.provider] : c.t("gateways.connectGateway"), subtitle: own ? c.t(own.sandbox ? "gateways.modeTest" : "gateways.modeLive") : c.t("shop.cardIntro"), status: !own ? state(c.t("gateways.notConnected"), "neutral") : ready ? state(c.t("gateways.ready"), "good") : state(c.t("gateways.needsTest"), "warn") }];
  },
  detail: async (c, id) => {
    if (id !== "gateway") return null;
    const s = catalogSettings(c.app);
    const own = ownOf(c.app);
    const keys = savedKeysView(ownPaymentInput(c.app, c.owner.deps.encryptionKey));
    const tested = own && s.gatewayTest?.provider === own.provider ? s.gatewayTest : null;
    const receipt = webhookReceipt(own);
    const name = own ? PROVIDER_NAME[own.provider] : "";
    const webhook = own?.provider !== "stripe" ? null : receipt?.failedAt && (!receipt.at || receipt.failedAt >= receipt.at) ? c.t(receipt.failure === "thin" ? "gateways.webhookThin" : "gateways.webhookRefused", { at: dayTime(c, receipt.failedAt)! }) : receipt?.at ? c.t("gateways.webhookWorking", { at: dayTime(c, receipt.at)! }) : c.t("gateways.webhookWaiting");
    return {
      title: own ? name : c.t("shop.cardPayments"),
      subtitle: own ? c.t(own.sandbox ? "shop.onOwnSandbox" : "shop.onOwn", { provider: name }) : c.t("shop.cardIntro"),
      status: !own ? state(c.t("gateways.notConnected"), "neutral") : tested?.ok ? state(c.t("gateways.ready"), "good") : state(c.t("gateways.needsTest"), "warn"),
      sections: [
        { title: null, text: s.payment?.provider === "yallapp" ? c.t("shop.marketplaceEnded") : own && !providerTakes(own.provider, s.currency) ? c.t("shop.currencyWarn", { provider: name, list: formatList(c.lang, takenCurrencies(own.provider), "disjunction"), currency: s.currency }) : null },
        {
          title: c.t("gateways.summary"),
          facts: own
            ? [
                fact(c.t("gateways.sumGateway"), name),
                fact(c.t("gateways.sumTest"), tested ? c.t(tested.ok ? "gateways.sumTestOk" : "gateways.sumTestFail", { at: dayTime(c, tested.at)! }) : c.t("gateways.sumTestNever")),
                fact(c.t("gateways.sumWebhook"), webhook ?? c.t("gateways.sumWebhookNone", { provider: name })),
                fact(c.t("gateways.sumCurrency"), s.currency),
                fact(c.t("shop.merchantId"), own.provider === "kashier" ? own.merchantId : null, "code"),
                fact(c.t("shop.clientId"), own.provider === "paypal" ? own.clientId : null, "code"),
                fact(c.t("gateways.publishableKey"), keys?.publishableKey, "code"),
                fact(c.t(own.provider === "kashier" ? "shop.paymentApiKey" : "shop.apiKey"), keys?.apiKey),
                fact(c.t(own.provider === "paypal" ? "shop.paypalSecret" : "shop.secretKey"), keys?.secretKey),
                fact(c.t("gateways.webhookSecret"), keys?.webhookSecret),
                fact(c.t("gateways.applePayMerchantId"), keys?.applePayMerchantId, "code"),
                own.provider === "stripe" && fact(c.t("gateways.webhookUrl"), stripeWebhookUrl(c.owner.deps.baseUrl, c.app.id), "code"),
              ]
            : [],
        },
        { title: c.t("shop.ownAccount"), text: c.t("shop.ownText") },
      ],
      actions: own
        ? [
            { id: "test", label: c.t("gateways.test"), tone: "primary", ...(own.provider === "stripe" && own.sandbox ? { fields: [field.switch("testPayment", c.t("gateways.testPayment"), { hint: c.t("gateways.testPaymentHint") })] } : {}) },
            { id: "remove", label: c.t("shop.removeKeys"), tone: "danger", confirm: c.t("phoneShop.removeKeysText") },
          ]
        : [],
    };
  },
  form: async (c, id) => {
    if (id !== "gateway") return null;
    const own = ownOf(c.app);
    const keys = savedKeysView(ownPaymentInput(c.app, c.owner.deps.encryptionKey));
    const only = (...is: (typeof PROVIDERS)[number][]) => ({ field: "provider", is: [...is] });
    const kept = (key: string | null | undefined) => (key ? { hint: c.t("gateways.savedHint", { key }) } : {});
    const mode = (p: Exclude<(typeof PROVIDERS)[number], "stripe">, label: DashKey, hint: DashKey): Field => field.switch(`sandbox_${p}`, c.t(label), { hint: c.t(hint), when: only(p) });
    return {
      values: {
        provider: own?.provider ?? "iyzico",
        merchantId: own?.provider === "kashier" ? own.merchantId : "",
        clientId: own?.provider === "paypal" ? own.clientId : "",
        publishableKey: keys?.publishableKey ?? "",
        applePayMerchantId: keys?.applePayMerchantId ?? "",
        apiKey: "",
        secretKey: "",
        webhookSecret: "",
        ...Object.fromEntries(PROVIDERS.map((p) => [`sandbox_${p}`, on(own?.provider === p && own.sandbox)])),
      },
      fields: [
        field.select("provider", c.t("shop.provider"), PROVIDERS.map((p) => ({ value: p, label: `${PROVIDER_NAME[p]} · ${c.t(`gateways.takes_${p}`)}` })), { hint: `${own ? PROVIDERS.filter((p) => p === own.provider).map((p) => c.t(WHERE[p])).join("") : c.t("gateways.gatewaysText")}` }),
        field.text("merchantId", c.t("shop.merchantId"), { required: true, hint: c.t(WHERE.kashier), when: only("kashier") }),
        field.text("clientId", c.t("shop.clientId"), { required: true, hint: c.t(WHERE.paypal), when: only("paypal") }),
        field.text("publishableKey", c.t("gateways.publishableKey"), { required: true, hint: c.t("gateways.publishableHint"), when: only("stripe") }),
        field.text("apiKey", c.t("shop.apiKey"), { ...kept(keys?.apiKey), when: only("iyzico", "kashier", "fawaterk") }),
        field.text("secretKey", c.t("shop.secretKey"), { ...kept(keys?.secretKey), when: only("iyzico", "kashier", "stripe", "paypal") }),
        field.text("webhookSecret", c.t("gateways.webhookSecret"), { hint: [`${c.t("gateways.webhookIntro")} ${stripeWebhookUrl(c.owner.deps.baseUrl, c.app.id)}`, keys?.webhookSecret ? c.t("gateways.savedHint", { key: keys.webhookSecret }) : c.t("gateways.webhookSecretHint")].join("\n"), when: only("stripe") }),
        field.text("applePayMerchantId", c.t("gateways.applePayMerchantId"), { hint: c.t("gateways.applePayMerchantHint"), when: only("stripe") }),
        mode("iyzico", "shop.testIyzico", "shop.testIyzicoHint"),
        mode("kashier", "shop.testKashier", "shop.testKashierHint"),
        mode("fawaterk", "shop.testFawaterk", "shop.testFawaterkHint"),
        mode("paypal", "shop.testPaypal", "shop.testPaypalHint"),
      ],
    };
  },
  save: { action: savedKeys, data: (c, sent, _id, data) => {
    data.set("currency", currencyOf(c));
    for (const p of PROVIDERS) data.delete(`sandbox_${p}`);
    if (sent.values[`sandbox_${sent.values.provider}`] === "on") data.set("sandbox", "on");
  } },
  acts: {
    test: {
      action: test,
      data: (c, _id, _v, data) => {
        const own = ownOf(c.app);
        data.set("provider", own?.provider ?? "");
        data.set("currency", currencyOf(c));
        if (own?.sandbox) data.set("sandbox", "on");
        // The saved ones stand for what isn't typed.
        if (own?.provider === "kashier") data.set("merchantId", own.merchantId);
        if (own?.provider === "paypal") data.set("clientId", own.clientId);
      },
    },
    remove: { action: () => removePaymentKeysAction() },
  },
};

const ownWays: Collection = {
  id: "ways-to-pay",
  icon: "payments",
  group: "settings",
  permission: "billing",
  has: isCatalog,
  single: true,
  label: (c) => c.t("shop.otherPayments"),
  form: async (c) => {
    const m = catalogSettings(c.app).manualPayments ?? null;
    const chosen = manualChoices(m);
    const bank = { field: "bankTransferOn", is: ["on"] };
    const own = { field: "customOn", is: ["on"] };
    return {
      values: { bankTransferOn: on(chosen.some((x) => x.method === "bank_transfer")), bankTransfer: m?.bankTransfer ?? "", customOn: on(chosen.some((x) => x.method === "custom")), customName: m?.custom?.name ?? "", customInstructions: m?.custom?.instructions ?? "", payWithinDays: String(m?.payWithinDays ?? PAY_WITHIN_DAYS.default) },
      fields: [
        ...section(c.t("orders.bankTransfer"), [field.switch("bankTransferOn", c.t("orders.bankTransfer"), { hint: c.t("shop.otherIntro") }), field.long("bankTransfer", c.t("shop.bankDetails"), { max: MANUAL_TEXT_MAX, hint: c.t("shop.bankDetailsHint"), when: bank })]),
        ...section(c.t("gateways.ownMethod"), [
          field.switch("customOn", c.t("gateways.ownMethod")),
          field.text("customName", c.t("shop.customName"), { max: MANUAL_NAME_MAX, hint: c.t("shop.customNameHint"), when: own }),
          field.long("customInstructions", c.t("shop.customInstructions"), { max: MANUAL_TEXT_MAX, hint: c.t("shop.customInstructionsHint"), when: own }),
        ]),
        ...section(c.t("shop.payWithinDays"), [field.whole("payWithinDays", c.t("shop.payWithinDays"), { required: true, hint: `${c.t("shop.payWithinDaysHint")} (${c.t("gateways.bothMethods")})` })]),
      ],
    };
  },
  save: { action: saves(saveManualPaymentsAction) },
};

/** Where a connected store's customers check out; Yallapp's own products are always paid on its checkout. */
const checkoutPayment: Collection = {
  id: "checkout-payment",
  icon: "smartphone",
  group: "settings",
  permission: "billing",
  has: (app) => isStore(app) && !isCatalog(app),
  single: true,
  label: (c) => c.t("inAppPay.title"),
  form: async (c) => {
    const platform = platformOf(c.app) || "WordPress";
    const { blocked } = inAppReadiness(c.app);
    const why = !blocked ? c.t("inAppPay.needsGateway") : blocked === "shopify_terms" ? c.t("inAppPay.blockedShopify") : blocked === "wix_unverified" ? c.t("inAppPay.blockedWix") : blocked === "own_api" ? c.t("inAppPay.blockedOwnApi") : c.t("inAppPay.blockedPlatform", { platform });
    return {
      values: { checkoutPayment: checkoutPaymentOf(c.app) === "in_app" ? "in_app" : "platform" },
      fields: [field.select("checkoutPayment", c.t("inAppPay.title"), [{ value: "platform", label: c.t("inAppPay.platform", { platform }) }, ...(blocked ? [] : [{ value: "in_app", label: c.t("inAppPay.inApp") }])], { hint: [c.t("inAppPay.intro"), blocked ? null : c.t("inAppPay.inAppHint"), why].filter(Boolean).join("\n") })],
    };
  },
  save: { action: saves(saveCheckoutPaymentAction) },
};

export const PAY: Collection[] = [gateway, ownWays, checkoutPayment];
