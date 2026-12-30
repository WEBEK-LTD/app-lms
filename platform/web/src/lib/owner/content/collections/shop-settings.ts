import { saveCustomerCurrenciesAction, saveFulfilmentAction, saveLoyaltyAction, saveShopSettingsAction } from "@/app/actions/catalog";
import { LANG_INFO } from "@/i18n/config";
import { currentPlanId } from "../../../billing/plan-change";
import { conversionOf, shopHasPrices } from "../../../catalog/currency-change";
import { DEFAULT_FULFILMENT, fulfilmentOf, MAX_DAYS_AHEAD } from "../../../catalog/fulfilment";
import { CATALOG_CURRENCIES, priceInput } from "../../../catalog/money";
import { catalogSettings } from "../../../catalog/settings";
import { effectivePlans } from "../../../entitlements";
import { currentRates } from "../../../money/rates";
import { hasFeature } from "../../../plans";
import { day, field, saves, section } from "../build";
import type { Collection, Content, Field, Option } from "../types";
import { clientContextOf } from "../run";
import { currencyOf, isCatalog, isRestaurant, on, saidAt, sendTicked } from "./shop-common";

/** 315 The shop's own settings: its currency, shipping, returns and tax, its points, and a restaurant's hours, pickup and delivery (26). */

export const TIME_ZONES: Option[] = ["UTC", ...Intl.supportedValuesOf("timeZone").filter((z) => z !== "UTC")].map((value) => ({ value, label: value.replaceAll("_", " ") }));
/** Every zone, and the one saved when this server doesn't list it. */
export const zones = (saved: string): Option[] => (TIME_ZONES.some((z) => z.value === saved) ? TIME_ZONES : [{ value: saved, label: saved }, ...TIME_ZONES]);
/** The week's days by their name, Sunday first as they are kept. */
export const weekdays = (c: Content): string[] => [0, 1, 2, 3, 4, 5, 6].map((d) => new Intl.DateTimeFormat(LANG_INFO[c.lang].intl, { weekday: "long", timeZone: "UTC" }).format(new Date(Date.UTC(2023, 0, 1 + d))));
const currencies = (c: Content): Option[] => {
  const names = new Intl.DisplayNames([LANG_INFO[c.lang].intl], { type: "currency" });
  return CATALOG_CURRENCIES.map((code) => ({ value: code, label: `${code} · ${names.of(code) ?? code}` }));
};
const settingsPage = { icon: "settings", group: "settings", permission: "catalog", has: isCatalog, single: true } as const;

const shop: Collection = {
  ...settingsPage,
  id: "shop-settings",
  label: (c) => c.t(isRestaurant(c.app) ? "phoneShop.menuSettings" : "shop.shopSettings"),
  form: async (c) => {
    const s = catalogSettings(c.app);
    const [rates, priced] = await Promise.all([currentRates(c.store), shopHasPrices(c.store, c.app, s)]);
    const others = CATALOG_CURRENCIES.filter((x) => x !== s.currency);
    const rated = others.filter((x) => conversionOf(rates, s.currency, x));
    // A new currency asks what happens to the prices, as the dashboard does.
    const prices = (label: string, choices: Option[], codes: string[], name: string): Field[] => (priced && codes.length ? [field.select(name, label, [{ value: "", label: c.t("phoneShop.chooseOne") }, ...choices], { required: true, when: { field: "currency", is: codes }, hint: c.t("shop.pricesKeepHint") })] : []);
    const keep = { value: "keep", label: c.t("shop.pricesKeep") };
    return {
      values: {
        currency: s.currency,
        prices: "",
        pricesKept: "",
        shipping: s.shippingCents ? priceInput(s.shippingCents, s.currency) : "",
        freeOver: priceInput(s.freeShippingOverCents, s.currency),
        returnDays: s.returnDays ? String(s.returnDays) : "",
        taxRate: s.tax ? String(s.tax.rateBps / 100) : "",
        taxLabel: s.tax?.label ?? "",
        taxIncluded: on(s.tax ? s.tax.included : true),
      },
      fields: [
        ...section(c.t("shop.currency"), [
          field.select("currency", c.t("shop.currency"), currencies(c)),
          ...prices(c.t("phoneShop.prices"), [{ value: "convert", label: c.t("phoneShop.convert") }, keep], rated, "prices"),
          ...prices(c.t("phoneShop.pricesNoRate"), [keep], others.filter((x) => !rated.includes(x)), "pricesKept"),
        ]),
        ...(isRestaurant(c.app)
          ? []
          : section(c.t("shop.shippingFee"), [
              field.money("shipping", c.t("shop.shippingFee"), { unit: s.currency, hint: c.t("shop.shippingHint") }),
              field.money("freeOver", c.t("shop.freeFrom"), { unit: s.currency, hint: c.t("shop.freeFromHint") }),
              field.whole("returnDays", c.t("shop.returnDays"), { hint: c.t("shop.returnDaysHint") }),
            ])),
        ...section(c.t("shop.taxRate"), [
          field.decimal("taxRate", c.t("shop.taxRate"), { unit: "%", hint: c.t("shop.taxRateHint") }),
          field.text("taxLabel", c.t("shop.taxLabel"), { max: 20, hint: c.t("shop.taxLabelHint") }),
          field.switch("taxIncluded", c.t("shop.taxIncluded"), { hint: c.t("shop.taxIncludedHint") }),
        ]),
      ],
    };
  },
  save: {
    action: saves(saveShopSettingsAction),
    data: (c, sent, _id, data) => {
      const s = catalogSettings(c.app);
      data.set("prices", sent.values.prices || sent.values.pricesKept || "");
      data.delete("pricesKept");
      // A restaurant's form has neither; the action reads them all the same.
      if (isRestaurant(c.app)) {
        data.set("shipping", s.shippingCents ? priceInput(s.shippingCents, s.currency) : "");
        data.set("freeOver", priceInput(s.freeShippingOverCents, s.currency));
      }
    },
  },
};

const customerCurrencies: Collection = {
  ...settingsPage,
  id: "customer-currencies",
  icon: "currency_exchange",
  label: (c) => c.t("money.customerTitle"),
  form: async (c) => {
    const s = catalogSettings(c.app);
    const base = s.currency;
    const rates = await currentRates(c.store);
    return {
      values: { showInCustomerCurrency: on(s.showInCustomerCurrency !== false), chargeInCustomerCurrency: on(s.chargeInCustomerCurrency), ...Object.fromEntries((s.customerCurrencies ?? []).map((x) => [`customerCurrencies_${x}`, "on"])) },
      fields: [
        field.switch("showInCustomerCurrency", c.t("money.showLabel"), { hint: `${c.t("money.showHint", { base })} ${rates.date ? c.t("money.ratesDate", { date: day(c, rates.date)! }) : c.t("money.ratesNone", { base })}` }),
        field.switch("chargeInCustomerCurrency", c.t("money.chargeLabel"), { hint: c.t("money.chargeHint", { base }) }),
        field.checks("customerCurrencies", c.t("money.onlyLabel"), currencies(c).map((o) => ({ ...o, value: `customerCurrencies_${o.value}` })), { hint: c.t("money.onlyHint", { base }) }),
      ],
    };
  },
  save: { action: saves(saveCustomerCurrenciesAction), data: (_c, sent, _id, data) => sendTicked(data, sent.values, "customerCurrencies") },
};

const loyaltyIn = async (c: Content) => {
  const { license } = clientContextOf(c.owner, c.app);
  return license !== null && hasFeature((await effectivePlans(c.store))[currentPlanId(license, c.now)], "loyalty");
};

const loyalty: Collection = {
  ...settingsPage,
  id: "loyalty",
  icon: "stars",
  // Every plan but the first.
  shown: loyaltyIn,
  label: (c) => c.t("shop.loyalty"),
  form: async (c) => {
    if (!(await loyaltyIn(c))) return null;
    const s = catalogSettings(c.app);
    const currency = s.currency;
    const given = { field: "on", is: ["on"] };
    return {
      values: { on: on(Boolean(s.loyalty)), spend: priceInput(s.loyalty?.spendPerPointCents ?? 1000, currency), value: priceInput(s.loyalty?.pointValueCents ?? 10, currency), minPoints: String(s.loyalty?.minPoints ?? 100) },
      fields: [
        field.switch("on", c.t("shop.loyaltyOn"), { hint: c.t("shop.loyaltyIntro") }),
        field.money("spend", c.t("shop.loyaltySpend", { currency }), { unit: currency, required: true, when: given, hint: c.t("shop.loyaltySpendHint") }),
        field.money("value", c.t("shop.loyaltyValue", { currency }), { unit: currency, required: true, when: given, hint: c.t("shop.loyaltyValueHint") }),
        field.whole("minPoints", c.t("shop.loyaltyMin"), { required: true, when: given, hint: c.t("shop.loyaltyMinHint") }),
      ],
    };
  },
  save: { action: saves(saveLoyaltyAction) },
};

const fulfilment: Collection = {
  ...settingsPage,
  id: "restaurant-hours",
  icon: "delivery_dining",
  has: (app) => isCatalog(app) && isRestaurant(app),
  label: (c) => c.t("phoneShop.hoursPickupDelivery"),
  form: async (c) => {
    const f = fulfilmentOf(c.app);
    if (!f) return null;
    const currency = currencyOf(c);
    const days = weekdays(c);
    const delivered = { field: "delivery", is: ["on"] };
    const later = { field: "scheduled", is: ["on"] };
    const values: Record<string, string> = {
      pickup: on(f.pickup),
      delivery: on(f.delivery),
      pickupAddress: f.pickupAddress ?? "",
      deliveryFee: f.deliveryFeeCents ? priceInput(f.deliveryFeeCents, currency) : "",
      minOrder: priceInput(f.minOrderCents, currency),
      deliveryAreas: f.deliveryAreas.join("\n"),
      deliveryNote: f.deliveryNote ?? "",
      prepMinutes: String(f.prepMinutes),
      timezone: f.timezone,
      asap: on(f.asap),
      scheduled: on(f.scheduled),
      slotStep: String(f.slotStepMinutes),
      maxDaysAhead: String(f.maxDaysAhead),
    };
    f.hours.forEach((ranges, d) => {
      const usual = DEFAULT_FULFILMENT.hours[d]![0]!;
      values[`open${d}`] = on(ranges.length > 0);
      values[`start${d}`] = ranges[0]?.start ?? usual.start;
      values[`end${d}`] = ranges[0]?.end ?? usual.end;
    });
    return {
      values,
      fields: [
        ...section(c.t("shop.pickupDelivery"), [
          field.switch("pickup", c.t("shop.pickup"), { hint: c.t("shop.pickupHint") }),
          field.text("pickupAddress", c.t("shop.pickupAddress"), { max: 200, hint: c.t("shop.pickupAddressHint"), when: { field: "pickup", is: ["on"] } }),
          field.switch("delivery", c.t("shop.delivery"), { hint: c.t("shop.deliveryHint") }),
          field.money("deliveryFee", c.t("shop.deliveryFee", { currency }), { unit: currency, hint: c.t("shop.deliveryFeeHint"), when: delivered }),
          field.money("minOrder", c.t("shop.minOrder", { currency }), { unit: currency, hint: c.t("shop.optionalHint"), when: delivered }),
          field.long("deliveryAreas", c.t("shop.deliveryAreas"), { hint: c.t("shop.deliveryAreasHint"), when: delivered }),
          field.text("deliveryNote", c.t("shop.deliveryNote"), { max: 200, hint: c.t("shop.deliveryNoteHint"), when: delivered }),
        ]),
        ...section(c.t("shop.openingHours"), days.flatMap((name, d) => {
          const open = { field: `open${d}`, is: ["on"] };
          return [field.switch(`open${d}`, c.t("shop.openOn", { day: name })), field.time(`start${d}`, c.t("shop.opensAt", { day: name }), { when: open }), field.time(`end${d}`, c.t("shop.closesAt", { day: name }), { when: open })];
        })),
        ...section(c.t("phoneShop.orderTimes"), [
          field.select("timezone", c.t("shop.timeZone"), zones(f.timezone)),
          field.whole("prepMinutes", c.t("shop.prepTime"), { required: true }),
          field.switch("asap", c.t("shop.asap"), { hint: c.t("shop.asapHint") }),
          field.switch("scheduled", c.t("shop.later"), { hint: c.t("shop.laterHint") }),
          field.select("slotStep", c.t("shop.slotEvery"), ["10", "15", "20", "30", "60"].map((value) => ({ value, label: c.t("shop.minutesN", { count: Number(value) }) })), { when: later }),
          field.select("maxDaysAhead", c.t("shop.daysAhead"), Array.from({ length: MAX_DAYS_AHEAD + 1 }, (_, n) => ({ value: String(n), label: String(n) })), { hint: c.t("shop.daysAheadHint"), when: later }),
        ]),
      ],
    };
  },
  save: { action: saidAt(saves(saveFulfilmentAction), [[/^hours$/, "open0"]]) },
};

export const SETTINGS: Collection[] = [fulfilment, shop, customerCurrencies, loyalty];
