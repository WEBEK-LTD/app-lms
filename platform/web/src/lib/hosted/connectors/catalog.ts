import { detailsJson, factAttributesJson, productDetails, swatchFor, valuePhoto } from "../../catalog/details";
import { checkFulfilment, FULFILMENT_LABELS, fulfilmentConfigJson, fulfilmentOf, orderTimesJson } from "../../catalog/fulfilment";
import { categoryNameIn } from "../../catalog/category-names";
import { SERVED_ONLY_LANGUAGES, builtInText } from "../../i18n/builtin";
import { customerLang, type CustomerLang } from "../../i18n/customer-lang";
import { everyLang } from "../../i18n/every-lang";
import { serverMessage } from "../../i18n/builtin";
import { LOYALTY_HISTORY, loyaltyConfigJson, loyaltyOf, orderPointsJson, pointsAccountJson, usablePoints } from "../../catalog/loyalty";
import { taxCents, taxLabel, taxOf } from "../../catalog/tax";
import { attributesJson, sellableVariants, servedPrice, variantLabel, variantMax, variantPrices, variantsOf, variationAttributes } from "../../catalog/variants";
import { canReturn, parseReturnInput, requestReturn, returnDays, returnJson } from "../../catalog/returns";
import { couponDiscount, normalizeCouponCode } from "../../catalog/coupons";
import { ownCategoryIds, shownCategories } from "../../catalog/categories";
import { centsToDecimal, formatCents } from "../../catalog/money";
import { checkOptions, optionGroupsJson, optionGroupsOf, type ChosenOption } from "../../catalog/options";
import { awaitingManualPayment } from "../../catalog/manual";
import { catalogSettings, isOwnPayment, ORDER_STATUS_LABELS, orderNumber, PAY_LINK_MINUTES, paymentsSetUp, shippingFor } from "../../catalog/settings";
import { addDisplayPricesWith, customerCurrencyAllowed, customerCurrencyRule, Shown } from "../../money/display";
import { payLinkForApps } from "../../payments/pay-link";
import { providerTakes } from "../../payments/provider";
import { shipmentJson } from "../../catalog/shipping";
import { randomToken, sha256Hex } from "../../crypto/tokens";
import type { DataStore } from "../../data/store";
import type { App, CatalogCategory, CatalogOrder, CatalogOrderLine, CatalogProduct, CatalogSettings, CatalogTax, FulfilmentSettings, LoyaltySettings } from "../../data/types";
import { cartLines, error, intParam, type CartLineInput } from "./common";
import type { Connector, ConnectorRequest, ConnectorResult } from "./types";
import { signingSecret } from "../../env";
import { orderReceiptUrl } from "../../receipts/links";
// 131 The flower shop: delivery days, gifts, shipping by place and weight, flash sales and the coupons shown in the app.
import type { StoreFlashSale } from "../../data/types";
import { bestSale, unitsLeft, withSale } from "../../selling/flash-sales";
import { orderDeliveryJson } from "../../selling/gifts";
import { orderAmountsJson } from "../../catalog/order-amounts";
import { needsPlace, shippingRulesOf } from "../../selling/shipping";
import { checkStoreCheckout, groupDealsOffBy, handleStoreExtras, quoteDeliveryJson, storeExtrasConfig, storeMap, storeMapRoute } from "../../selling/store";
import { ADDON_NEEDS_ITEM, checkAddonLines, offeredWith, ownAddonsFor } from "../../selling/addons";
// 162 Build your bouquet: its lines together, checked against the shop's settings.
import { bouquetOf, bouquetOffers, bouquetPartJson, checkBouquetLines, onceEach } from "../../selling/bouquet";
import { shopTypeOfDesign } from "../../studio/shop-types";
// 210 A product's size in cm and its days to make.
import { dimensionsLine, makeDaysLine, productLine } from "../../catalog/product-details";
// 208 A clothes shop's size chart and "Complete the look"; sub-categories.
import { completeLookFor, fashionOf, sizeChartJson } from "../../selling/fashion";
// 211 An electronics shop's specs, accessories, trade-in and Build your PC; "Installments coming soon".
import { isSpecKey, sameSpecValue, specFacets, specJson, specLabel, specLine, specValue } from "../../selling/specs";
import { pcBuilderJson, techOf, tradeInJson } from "../../selling/tech";
import { appStageJson } from "../../catalog/stage-json";
import { productDescriptionIn, productNameIn, translatedAttributes, translatedInfo, translatedOptionGroups, translatedSpec, wordIn } from "../../catalog/product-langs";
import { facetsJson, matchesFilters, readListingFilters } from "../../selling/filters";
import { appPause, pauseJson, pauseMessage } from "../../shop/pause";
// 289 Boutiques selling in the store.
import { boutiqueMap, boutiqueOpen, productOnSale, productVendorJson, vendorJson, vendorPartsOf } from "../../catalog/boutiques";
import type { Restaurant } from "../../data/types";
// 289.14 "Buy X, get Y" offers, applied by themselves in the cart.
import { applyOffers, bestOfferFor, cartOfferJson, offerOn, orderOfferOf, productOfferJson, withMainCategories, type OfferProduct, type OffersResult } from "../../catalog/offers";
import type { StoreOffer } from "../../data/types";
// 289.16 Group buying: a product's group deal and its open group.
import { dealOn, dealShown, dealTarget, productGroupDealJson } from "../../catalog/group-deals";
import type { StoreGroup, StoreGroupDeal } from "../../data/types";

/**
 * The shop of an app without a website: products, categories and orders the
 * client manages in the dashboard, paid on our payment page (iyzico, Kashier, Fawaterk, Stripe or PayPal). Only
 * simple products; no variations or reviews. 26 Products may have option
 * groups (priced here, never by the app), and a restaurant's orders are for
 * pickup or delivery, at a time its kitchen takes them, and followed in the app.
 */

export interface CatalogDeps {
  store: DataStore;
  app: App;
  /** Public URL of an uploaded image. */
  assetUrl: (assetId: string) => string;
  /** The platform's address, for product and payment page links. */
  platformUrl: string;
  /** 13.1 Card payments in the app are in the app's plan (default true). Without them products show without a cart. */
  cardPayments?: boolean;
  /** 91.3 A customer asked to return an order (tells the owner's phones). */
  onReturnRequested?: (order: CatalogOrder) => Promise<void>;
  /** 91.4 Loyalty points are in the app's plan (default false). */
  loyalty?: boolean;
  /**
   * 228.7 The request is the owner's own preview (a valid preview token:
   * Studio's canvas, the preview app, the demo's shots): a shop that can't
   * sell yet shows its products to buy, as it will, and its checkout places
   * no order, saying how to start selling. Never for a customer.
   */
  preview?: boolean;
  /** 289 Boutiques are in the app's plan (lib/market/plan.ts `boutiquesOn`; default true). Without them their products aren't sold. */
  boutiques?: boolean;
}

/** 228.7 What the owner's preview says at checkout while the shop has no payment method, in the app's language. */
export const PREVIEW_CHECKOUT_NOTICE: Readonly<Record<CustomerLang, string>> = everyLang({
  en: "This is a preview: turn on a payment method in your dashboard to start selling.",
  ar: "هذه معاينة: فعّل وسيلة دفع من لوحة التحكم لتبدأ البيع.",
  tr: "Bu bir önizleme: satışa başlamak için kontrol panelinden bir ödeme yöntemi etkinleştirin.",
  fr: "Ceci est un aperçu : activez un moyen de paiement dans votre tableau de bord pour commencer à vendre.",
});

/** 228.7 And while it has one but its plan doesn't include selling in the app. */
export const PREVIEW_CHECKOUT_PLAN_NOTICE: Readonly<Record<CustomerLang, string>> = everyLang({
  en: "This is a preview: your current plan doesn't include selling in the app. Upgrade it from your dashboard to start selling.",
  ar: "هذه معاينة: خطتك الحالية لا تشمل البيع داخل التطبيق. رقِّها من لوحة التحكم لتبدأ البيع.",
  tr: "Bu bir önizleme: mevcut planınız uygulama içi satışı kapsamıyor. Satışa başlamak için kontrol panelinden planınızı yükseltin.",
  fr: "Ceci est un aperçu : votre formule actuelle ne comprend pas la vente dans l'application. Changez-en depuis votre tableau de bord pour commencer à vendre.",
});

type OrderBy = "newest" | "popular" | "rating" | "price_asc" | "price_desc" | "title";
const ORDERS: OrderBy[] = ["newest", "popular", "rating", "price_asc", "price_desc", "title"];

/** Statuses the app lists: orders that were paid. */
const LISTED_STATUSES: CatalogOrder["status"][] = ["processing", "completed", "cancelled", "refunded"];

export const priceOf = (p: Pick<CatalogProduct, "priceCents" | "salePriceCents">) =>
  p.salePriceCents !== null && p.salePriceCents < p.priceCents ? p.salePriceCents : p.priceCents;

export function productUrl(platformUrl: string, appId: string, productId: number): string {
  return `${platformUrl.replace(/\/+$/, "")}/shop/${appId}/${productId}`;
}

/** 186 The link the app opens: in its own view, on to the payment page. */
export function payUrl(platformUrl: string, token: string): string {
  return payLinkForApps(platformUrl, token);
}

/** Paragraphs of plain text as HTML. */
export function descriptionHtml(text: string): string {
  const escape = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  return text
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => `<p>${escape(p).replace(/\n/g, "<br>")}</p>`)
    .join("");
}

/**
 * 96.3 The customer's own orders (`GET /me/orders`, `GET /me/orders/{id}`)
 * in apps that sell from Yallapp without being a shop: tickets, paid courses
 * and memberships, each with its receipt, served as a shop serves them; null
 * for any other route.
 */
export function myOrdersRoute(deps: CatalogDeps, request: ConnectorRequest): Promise<ConnectorResult | null> | null {
  const [first, second] = request.path;
  if (request.method !== "GET" || first !== "me" || second !== "orders" || request.path.length > 3) return null;
  return new CatalogConnector(deps).handle(request);
}

/** 135.7 An order's total in the customer's currency, on the day it was placed; null when it had none. */
export function customerCurrencyJson(order: Pick<CatalogOrder, "customerCurrency">) {
  const cc = order.customerCurrency;
  if (!cc) return null;
  return { currency: cc.currency, total: formatCents(cc.totalCents, cc.currency), total_amount: centsToDecimal(cc.totalCents, cc.currency), rate: cc.rate, rate_date: cc.rateDate, charged: cc.charged, display: null };
}

export class CatalogConnector implements Connector {
  private readonly settings: CatalogSettings;
  /** 26 A restaurant's pickup and delivery; null for other shops. */
  private readonly fulfilment: FulfilmentSettings | null;
  /** 91.4 Loyalty points, when the shop has them and its plan does. */
  private readonly loyalty: LoyaltySettings | null;

  constructor(private readonly deps: CatalogDeps) {
    this.settings = catalogSettings(deps.app);
    this.fulfilment = fulfilmentOf(deps.app);
    this.loyalty = loyaltyOf(this.settings, deps.loyalty === true);
  }

  private money(cents: number): string {
    return formatCents(cents, this.settings.currency);
  }

  /**
   * 19 Whether customers can buy in the app: card payments in the plan and
   * set up for the shop (a demo shop's payment page charges nothing), the
   * same rule as courses. Otherwise products show without a cart, like
   * products the app doesn't sell.
   */
  private get canSell(): boolean {
    // 228.7 In the owner's own preview, as it will once payments are on: the real Add to cart, a cart that works.
    return this.sellsForReal || this.deps.preview === true;
  }

  /** Whether customers can really order: the shop takes payments and its plan has them. */
  private get sellsForReal(): boolean {
    return paymentsSetUp(this.deps.app) && this.deps.cardPayments !== false;
  }

  /** 135.5 The customer's currency for this request (null: the shop's only). */
  private shown: Shown | null = null;

  /**
   * 135.7 What the customer pays for `totalCents`: in their own currency when
   * the shop charges in it and its card gateway takes it, else in the
   * shop's (and why, when the shop would have: `gateway`).
   */
  private charge(totalCents: number): { currency: string; cents: number; inCustomer: boolean; reason: "gateway" | null } {
    const base = { currency: this.settings.currency, cents: totalCents, inCustomer: false, reason: null };
    const shown = this.shown;
    if (!shown || !this.settings.chargeInCustomerCurrency) return base;
    const own = isOwnPayment(this.settings.payment) ? this.settings.payment : null;
    if (!own || !providerTakes(own.provider, shown.currency)) return { ...base, reason: "gateway" };
    return { currency: shown.currency, cents: shown.cents(totalCents), inCustomer: true, reason: null };
  }

  /** 135.7 `charge` on a cart and a checkout link: what is charged, in which currency. */
  private chargeJson(totalCents: number) {
    const c = this.charge(totalCents);
    // `display: null`: this one is already in the currency charged.
    return { currency: c.currency, total: formatCents(c.cents, c.currency), total_amount: centsToDecimal(c.cents, c.currency), in_customer_currency: c.inCustomer, reason: c.reason, display: null };
  }

  /** 131 The shop's flash sales (loaded once a request), and the request's time they're on at. */
  private flash: StoreFlashSale[] = [];
  private now: Date = new Date();
  /** 175 The language the app asks in, for the categories' names. */
  private lang: string | null = null;
  /** 211 A list asked `with_specs` (Build your PC's parts): each product's specs too. */
  private withSpecs = false;
  /** 289 The app's boutiques by ID (loaded once a store request; empty without them). */
  private vendors = new Map<number, Restaurant>();
  /** 289.14 The shop's offers on now (loaded once a store request), and each category's main one when one is a category's. */
  private offers: StoreOffer[] = [];
  private parents = new Map<number, number | null>();
  /** 289.16 The group deals on now by their product (loaded once a store request), each with its open group. */
  private groupDeals = new Map<number, { deal: StoreGroupDeal; group: StoreGroup | null }>();

  async config() {
    return {
      store: {
        currency: this.settings.currency,
        // 26 A restaurant's customers sign in to order, so they can follow it.
        guest_checkout: this.fulfilment === null,
        checkout_opens_in: "in_app",
        // 176.11 Whether the shop can be paid in the app yet: a café with no gateway nor own method isn't open for orders.
        ordering_open: this.canSell,
        reviews: false,
        // 131 The delivery day and slot, the gifts and the gift checkout, where it delivers (charged here).
        ...storeExtrasConfig(this.deps.app, this.settings.currency, { fees: true, map: await storeMap(this.deps.store, this.deps.app) }),
        ...(this.fulfilment ? { fulfilment: fulfilmentConfigJson(this.fulfilment, this.settings.currency) } : {}),
        // 91.3 Returns asked for in the app (never a restaurant's).
        returns: !this.fulfilment && returnDays(this.settings) !== null ? { enabled: true, days: returnDays(this.settings)! } : null,
        // 91.4 Loyalty points.
        loyalty: loyaltyConfigJson(this.loyalty, this.settings.currency),
        // 208 The size chart under a product's sizes; null: none.
        size_chart: sizeChartJson(fashionOf(this.deps.app)?.sizeChart ?? null, this.lang),
        // 210 "Installments coming soon" under a product's price: a shop made from a type that sells on installments elsewhere (furniture, electronics); never a way to pay.
        installments_soon: shopTypeOfDesign(this.deps.app.design)?.installmentsSoon === true,
        // 211 Trade-in (the devices the shop takes and what each grade gets) and Build your PC (a category per part); null: off.
        trade_in: tradeInJson(techOf(this.deps.app)?.tradeIn ?? null),
        pc_builder: pcBuilderJson(techOf(this.deps.app)?.pcBuilder ?? null),
      },
      features: { orders: true },
    };
  }

  async handle(request: ConnectorRequest): Promise<ConnectorResult | null> {
    const route = `${request.method} /${request.path.join("/")}`;
    // 131 The flash sales on now price the products below.
    this.now = request.now;
    // 175 The categories' names in the app's language.
    this.lang = request.lang ?? null;
    this.withSpecs = request.query.get("with_specs") === "1" || request.query.get("with_specs") === "true";
    // 149 Never in a currency the owner left out of the app's, nor with the switch off (the hosted API sends none then too).
    const display = request.display && customerCurrencyAllowed(customerCurrencyRule(this.settings), request.display.currency) ? request.display : null;
    this.shown = Shown.for(this.settings.currency, display);
    if (request.path[0] === "store") this.flash = await this.deps.store.listFlashSales(this.deps.app.id);
    // 289 The boutiques, for their products, their names on them and the cart's groups.
    if (request.path[0] === "store") this.vendors = await boutiqueMap(this.deps.store, this.deps.app, this.deps.boutiques !== false);
    // 289.14 The offers on now: the products' badges and the cart's savings.
    if (request.path[0] === "store") {
      this.offers = (await this.deps.store.listStoreOffers(this.deps.app.id)).filter((o) => offerOn(o, request.now));
      this.parents = this.offers.some((o) => o.scope === "category") ? new Map((await this.deps.store.listCatalogCategories(this.deps.app.id)).map((c) => [c.id, c.parentId ?? null])) : new Map();
    }
    // 289.16 The group deals on now and their open groups: the products' group price, members and time left.
    if (request.path[0] === "store") this.groupDeals = await this.loadGroupDeals(request.now);
    const extra = await handleStoreExtras(
      {
        store: this.deps.store,
        app: this.deps.app,
        currency: this.settings.currency,
        fees: true,
        counts: (date) => this.deps.store.countCatalogDeliveries(this.deps.app.id, date, new Date(request.now.getTime() - PAY_LINK_MINUTES * 60_000)),
        sales: this.flash,
        products: async (ids, categoryId) => {
          // 131 A flash sale's list never shows an add-on.
          const all = await this.listed();
          const list = ids.length ? ids.map((id) => all.find((p) => p.id === id)).filter((p): p is CatalogProduct => Boolean(p)) : all.filter((p) => categoryId !== null && p.categoryIds.includes(categoryId));
          return list.map((p) => this.summary(p, request.now));
        },
        // 162 A bouquet's wraps and cards: the shop's gift add-ons too, by their IDs.
        extras: async (ids) => {
          const all = await this.active();
          return ids.map((id) => all.find((p) => p.id === id)).filter((p): p is CatalogProduct => Boolean(p)).map((p) => this.summary(p, request.now));
        },
      },
      request,
    );
    if (extra) return extra;
    // 131 The map's place search, for a shop priced by distance.
    const map = await storeMapRoute({ store: this.deps.store, app: this.deps.app }, request);
    if (map) return map;
    switch (route) {
      case "GET /store/home":
        // 214 `paused`: the shop isn't taking orders now (until, reason); null otherwise.
        return { status: 200, body: { sections: await this.home(), paused: pauseJson(appPause(this.deps.app, request.now)) } };
      case "GET /store/categories":
        return { status: 200, body: { items: await this.categories() } };
      case "GET /store/products":
        return this.products(request.query);
      case "GET /store/filters":
        return this.filters(request.query);
      case "POST /store/cart":
        return this.quote(request);
      case "POST /store/checkout-link":
        return this.checkoutLink(request);
      case "GET /me/orders":
        return this.orders(request);
      case "GET /me/points":
        return this.points(request);
      case "GET /store/order-times":
        return this.fulfilment ? { status: 200, body: pausedTimes(orderTimesJson(this.fulfilment, request.now), appPause(this.deps.app, request.now)) } : error(404, "not_found", "Not found.");
      case "GET /store/addons":
        return this.addons(request.query);
      case "GET /store/spec-values":
        return this.specValues(request.query);
      case "GET /store/vendors":
        return this.vendorList();
    }
    // 289 One boutique.
    if (request.method === "GET" && request.path.length === 3 && request.path[0] === "store" && request.path[1] === "vendors") {
      return this.vendor(Number(request.path[2]));
    }
    if (request.method === "GET" && request.path.length === 3 && request.path[0] === "me" && request.path[1] === "orders") {
      return this.order(request, Number(request.path[2]));
    }
    if (request.method === "POST" && request.path.length === 4 && request.path[0] === "me" && request.path[1] === "orders" && request.path[3] === "return") {
      return this.requestReturn(request, Number(request.path[2]));
    }
    if (request.method === "GET" && request.path[0] === "store" && request.path[1] === "products" && request.path[2]) {
      const id = Number(request.path[2]);
      if (!Number.isSafeInteger(id) || id < 1) return error(404, "not_found", "Product not found.");
      if (request.path.length === 3) return this.product(id, request.now);
      if (request.path.length === 4 && request.path[3] === "reviews") {
        return error(403, "feature_disabled", "Reviews aren't available in this shop.");
      }
    }
    return null;
  }

  /** 211 The values a spec takes in the shop (or a category of it) and how many products have each: the `spec_filter` element's chips. */
  private async specValues(query: URLSearchParams): Promise<ConnectorResult> {
    const key = query.get("spec");
    if (!isSpecKey(key)) return error(400, "invalid_request", "Unknown specification.");
    const category = query.get("category") ? Number(query.get("category")) : null;
    if (category !== null && (!Number.isSafeInteger(category) || category < 1)) return error(400, "invalid_request", "Unknown category.");
    const ids = category === null ? null : inside(await this.deps.store.listCatalogCategories(this.deps.app.id), category);
    const products = (await this.listed()).filter((p) => ids === null || p.categoryIds.some((c) => ids.has(c)));
    return { status: 200, body: { key, label: specLabel({ key, label: key }, this.lang ?? "en"), values: specFacets(products, key) } };
  }

  /** 211 The shop's matching accessories for a product: its accessories category's products (none on an accessory's own page). */
  private accessoriesFor(product: CatalogProduct, all: readonly CatalogProduct[], categories: readonly CatalogCategory[]): CatalogProduct[] {
    const id = techOf(this.deps.app)?.accessoriesCategoryId ?? null;
    if (id === null || product.addon) return [];
    // Its sub-categories' too.
    const ids = inside(categories, id);
    const isAccessory = (p: CatalogProduct) => p.categoryIds.some((c) => ids.has(c));
    if (isAccessory(product)) return [];
    return all
      .filter((p) => p.id !== product.id && isAccessory(p) && !p.addon)
      .sort((a, b) => Number(b.featured) - Number(a.featured) || b.salesCount - a.salesCount || b.id - a.id)
      .slice(0, ACCESSORIES);
  }

  // Mapping

  private price(p: CatalogProduct) {
    // 91.5 A product with variations: from its cheapest to its dearest one on sale now (175 the products list shows the same).
    const { low, high, regular, onSale } = servedPrice(p);
    const range = low !== high;
    return {
      amount: centsToDecimal(low, this.settings.currency),
      regular_amount: regular !== null ? centsToDecimal(regular, this.settings.currency) : null,
      regular_formatted: regular !== null ? this.money(regular) : null,
      currency: this.settings.currency,
      formatted: range ? `${this.money(low)} – ${this.money(high)}` : this.money(low),
      on_sale: onSale,
      range,
      // 135.5 A range's dearest end, for the price in the customer's currency.
      ...(range ? { max_amount: centsToDecimal(high, this.settings.currency) } : {}),
    };
  }

  /** 131 The flash sale on now that prices a unit costing `regularCents` lowest, for `quantity` of them; null for none. */
  private flashFor(p: CatalogProduct, regularCents: number, now: Date, quantity = 1) {
    const best = bestSale(this.flash, { id: p.id, categoryIds: p.categoryIds }, regularCents, now);
    if (!best) return null;
    const left = unitsLeft(best.sale);
    return left === null || left >= quantity ? best : null;
  }

  private summary(p: CatalogProduct, now: Date = this.now) {
    // 131 With its sale: a flash sale on now over its price, else its own sale price.
    return withSale(this.plainSummary(p), this.flash, now, p.categoryIds);
  }

  private plainSummary(p: CatalogProduct) {
    // 91.5 A product with variations is in stock while one of them is.
    const variable = variantsOf(p) !== null;
    const inStock = variable ? sellableVariants(p).length > 0 : p.stock === null || p.stock > 0;
    return {
      id: p.id,
      // 212 In the app's language when the owner wrote it so.
      name: productNameIn(p, this.lang),
      type: variable ? "variable" : "simple",
      image_url: p.imageAssetIds[0] ? this.deps.assetUrl(p.imageAssetIds[0]) : null,
      price: this.price(p),
      rating: null,
      rating_count: 0,
      stock_status: inStock ? "in_stock" : "out_of_stock",
      purchasable: inStock && this.canSell,
      digital: p.digital,
      // 131 A gift add-on: offered with other products, never on its own.
      addon: Boolean(p.addon),
      // 210 Its line on a card: the days it takes to make, else its size in cm ("W 220 × D 95 × H 82 cm"); null for neither.
      subtitle: productLine(p, this.lang),
      // 211 Its main specs on one line ("256 GB · 6.7″ OLED · 5G"), 295.9 in the app's language as its specs are; null: none.
      spec_line: specLine((p.specs ?? []).map((x) => translatedSpec(p, this.lang, x))),
      ...(this.withSpecs ? { specs: (p.specs ?? []).map((x) => translatedSpec(p, this.lang, specJson(x, this.lang))) } : {}),
      // 289 The boutique that sells it (null: the store's own), in an app with boutiques.
      ...(this.vendors.size > 0 ? { vendor: productVendorJson(p, this.vendors, this.deps.assetUrl) } : {}),
      // 289.14 The "Buy X, get Y" offer that gives most on it, for its badge; missing: none.
      ...this.offerBadge(p),
      // 289.16 Its group deal on now, with its open group; missing: none.
      ...this.groupDealOf(p),
    };
  }

  /** 289.16 The shop's group deals on now (none for a restaurant, in the gift checkout, nor while it can't sell), with their open groups. */
  private async loadGroupDeals(now: Date): Promise<Map<number, { deal: StoreGroupDeal; group: StoreGroup | null }>> {
    if (this.fulfilment || groupDealsOffBy(this.deps.app) || !this.canSell) return new Map();
    const deals = (await this.deps.store.listStoreGroupDeals(this.deps.app.id)).filter((d) => dealOn(d, now));
    if (deals.length === 0) return new Map();
    const groups = await this.deps.store.listStoreGroups(this.deps.app.id, { dealIds: deals.map((d) => d.id), statuses: ["open"], limit: deals.length * 2 });
    return new Map(deals.map((deal) => [deal.productId, { deal, group: groups.find((g) => g.dealId === deal.id) ?? null }]));
  }

  /** 289.16 `group_deal` on a product, while its deal shows (its product sold with stock, its price below the product's). */
  private groupDealOf(p: CatalogProduct) {
    const found = this.groupDeals.get(p.id);
    if (!found) return {};
    const target = dealTarget(p, found.group?.variantId ?? found.deal.variantId);
    if (!dealShown(found.deal, target, this.now)) return {};
    // Joining asks where it goes when the checkout would (the shop's areas, or shipping by place).
    const asksPlace = !p.digital && needsPlace(shippingRulesOf(this.settings));
    return { group_deal: productGroupDealJson({ deal: found.deal, group: found.group, target, currency: this.settings.currency, now: this.now, lang: this.lang, needsPlace: asksPlace }) };
  }

  /** 289.14 A product as the offers see it: its categories with their main ones. */
  private offerProduct(p: Pick<CatalogProduct, "id" | "categoryIds" | "addon">): OfferProduct {
    return { id: p.id, categoryIds: withMainCategories(p.categoryIds, this.parents), addon: Boolean(p.addon) };
  }

  /** 289.14 `offer` on a product, when an offer on now covers it. */
  private offerBadge(p: CatalogProduct) {
    if (this.offers.length === 0) return {};
    const best = bestOfferFor(this.offers, this.offerProduct(p), this.now);
    return best ? { offer: productOfferJson(best, this.lang) } : {};
  }

  /** 112.4 A category's picture: its first product's that has one; 208 a main category's, of its sub-categories' too. */
  private category(c: CatalogCategory, count: number, products: CatalogProduct[] = [], all: readonly CatalogCategory[] = []) {
    const ids = inside(all, c.id);
    const shown = (p: CatalogProduct) => p.categoryIds.some((id) => ids.has(id)) && Boolean(p.imageAssetIds[0]);
    // 208 A main category's own photo, not its first sub-category's (they'd look the same side by side in the category menu).
    const first = all.filter((x) => x.parentId === c.id).sort((a, b) => a.position - b.position)[0];
    const pictured = (first ? products.find((p) => shown(p) && !p.categoryIds.includes(first.id)) : undefined) ?? products.find(shown);
    // 175 In the app's language when the owner named it so.
    // 208 Inside its main category, when that is one of the shop's.
    const parent = c.parentId && all.some((x) => x.id === c.parentId) ? c.parentId : null;
    // 304 A name without French (307 or a language after it) that is one of Yallapp's words ("Birthday") has Yallapp's.
    const name = (this.lang && SERVED_ONLY_LANGUAGES.includes(this.lang) && !c.names?.[this.lang]?.trim() ? builtInText(c.name, this.lang) : null) ?? categoryNameIn(c, this.lang);
    return { id: c.id, name, count, parent_id: parent, image_url: pictured ? this.deps.assetUrl(pictured.imageAssetIds[0]!) : null };
  }

  // Catalog

  private async active(): Promise<CatalogProduct[]> {
    // 289 A boutique's products only while it is open (and the plan has boutiques).
    return (await this.deps.store.listCatalogProducts(this.deps.app.id)).filter((p) => p.active && productOnSale(p, this.vendors, this.deps.boutiques !== false));
  }

  /** 289 `GET /store/vendors`: the boutiques open now, in the owner's order, each with its products' count. */
  private async vendorList(): Promise<ConnectorResult> {
    const products = await this.listed();
    const open = [...this.vendors.values()].filter(boutiqueOpen);
    return { status: 200, body: { vendors: open.map((v) => vendorJson(v, products.filter((p) => p.vendorId === v.id).length, this.deps.assetUrl)) } };
  }

  /** 289 `GET /store/vendors/{id}`: one boutique open now. */
  private async vendor(id: number): Promise<ConnectorResult> {
    const v = Number.isSafeInteger(id) && id > 0 ? this.vendors.get(id) : undefined;
    if (!v || !boutiqueOpen(v)) return error(404, "not_found", "Boutique not found.");
    const count = (await this.listed()).filter((p) => p.vendorId === v.id).length;
    return { status: 200, body: { vendor: vendorJson(v, count, this.deps.assetUrl) } };
  }

  /** 289 `?vendor=`: a boutique's ID (null: any product); undefined when it isn't one. */
  private vendorParam(query: URLSearchParams): number | null | undefined {
    const raw = query.get("vendor");
    if (raw === null || raw === "") return null;
    const id = Number(raw);
    return Number.isSafeInteger(id) && id > 0 ? id : undefined;
  }

  /** 131 What the app lists: the active products but the gift add-ons. */
  private async listed(): Promise<CatalogProduct[]> {
    return (await this.active()).filter((p) => !p.addon);
  }

  /** 131 `GET /store/addons?product_id=`: the add-ons offered with a product (without one: those offered with every product). */
  private async addons(query: URLSearchParams): Promise<ConnectorResult> {
    const raw = query.get("product_id");
    const id = raw === null || raw === "" ? null : Number(raw);
    if (id !== null && (!Number.isSafeInteger(id) || id < 1)) return error(400, "invalid_request", "Unknown product.");
    const all = await this.active();
    const main = id === null ? null : all.find((p) => p.id === id && !p.addon);
    if (id !== null && !main) return error(404, "not_found", "Product not found.");
    const list = main ? ownAddonsFor(all, main) : all.filter((p) => p.addon && (p.addonFor ?? { offerWith: "all" }).offerWith === "all").slice(0, 12);
    return { status: 200, body: { items: list.map((p) => this.summary(p)) } };
  }

  /** The categories with products; 157 once the owner has their own, the demo's (an app started from one) left out. */
  private async categories() {
    const [categories, products] = await Promise.all([this.deps.store.listCatalogCategories(this.deps.app.id), this.listed()]);
    // 208 A main category counts its sub-categories' products too.
    const listed = categories
      .map((c) => {
        const ids = inside(categories, c.id);
        return this.category(c, products.filter((p) => p.categoryIds.some((id) => ids.has(id))).length, products, categories);
      })
      .filter((c) => c.count > 0);
    const shown = shownCategories(listed, ownCategoryIds(categories, products));
    // A sub-category whose main category isn't shown stands on its own.
    const ids = new Set(shown.map((c) => c.id));
    return shown.map((c) => (c.parent_id !== null && !ids.has(c.parent_id) ? { ...c, parent_id: null } : c));
  }

  private sorted(products: CatalogProduct[], orderby: OrderBy): CatalogProduct[] {
    const list = [...products];
    switch (orderby) {
      case "popular":
      case "rating":
        return list.sort((a, b) => b.salesCount - a.salesCount || b.id - a.id);
      case "price_asc":
        return list.sort((a, b) => priceOf(a) - priceOf(b) || b.id - a.id);
      case "price_desc":
        return list.sort((a, b) => priceOf(b) - priceOf(a) || b.id - a.id);
      case "title":
        return list.sort((a, b) => a.name.localeCompare(b.name, "tr"));
      default:
        return list; // Newest first already.
    }
  }

  private async products(query: URLSearchParams): Promise<ConnectorResult> {
    const page = intParam(query, "page", 1, 10_000);
    const perPage = intParam(query, "per_page", 20, 50);
    // 131 Never a gift add-on, even asked for by its ID.
    const all = await this.listed();
    const ids = (query.get("ids") ?? "")
      .split(",")
      .map((v) => Number(v.trim()))
      .filter((v) => Number.isSafeInteger(v) && v > 0)
      .slice(0, 50);
    if (ids.length > 0) {
      const byId = new Map(all.map((p) => [p.id, p]));
      const items = ids.map((id) => byId.get(id)).filter((p): p is CatalogProduct => Boolean(p)).map((p) => this.summary(p));
      return { status: 200, body: { page: 1, per_page: items.length || perPage, total: items.length, total_pages: 1, items } };
    }
    const category = query.get("category") ? Number(query.get("category")) : null;
    if (category !== null && (!Number.isSafeInteger(category) || category < 1)) return error(400, "invalid_request", "Unknown category.");
    // 289 One boutique's products.
    const vendor = this.vendorParam(query);
    if (vendor === undefined) return error(400, "invalid_request", "Unknown boutique.");
    // 208 A main category lists its sub-categories' products too.
    const inCategory = category === null ? null : inside(await this.deps.store.listCatalogCategories(this.deps.app.id), category);
    const search = (query.get("search") ?? "").trim().toLocaleLowerCase("tr").slice(0, 100);
    const flag = (name: string) => query.get(name) === "true" || query.get(name) === "1";
    // 212 The listing's filters: sizes, colours and other choices, the price, the brand.
    const filters = readListingFilters(query);
    const orderParam = query.get("orderby") as OrderBy | null;
    // 211 Filtered by a spec ("spec=ram&spec_value=16 GB").
    const specKey = query.get("spec");
    const specWanted = (query.get("spec_value") ?? "").trim().slice(0, 120);
    if (specKey !== null && (!isSpecKey(specKey) || !specWanted)) return error(400, "invalid_request", "Unknown specification.");
    const filtered = this.sorted(
      all.filter(
        (p) =>
          (inCategory === null || p.categoryIds.some((id) => inCategory.has(id))) &&
          (vendor === null || p.vendorId === vendor) &&
          (specKey === null || (isSpecKey(specKey) && sameSpecValue(specValue(p.specs, specKey) ?? "", specWanted))) &&
          (!flag("featured") || p.featured) &&
          // 131 With the products of a flash sale on now.
          (!flag("on_sale") || priceOf(p) < p.priceCents || this.flashFor(p, p.priceCents, this.now) !== null) &&
          (search === "" || this.searchText(p).includes(search)) &&
          (filters === null || matchesFilters(p, filters)),
      ),
      orderParam && ORDERS.includes(orderParam) ? orderParam : "newest",
    );
    const start = (page - 1) * perPage;
    return {
      status: 200,
      body: {
        page,
        per_page: perPage,
        total: filtered.length,
        total_pages: Math.max(1, Math.ceil(filtered.length / perPage)),
        items: filtered.slice(start, start + perPage).map((p) => this.summary(p)),
      },
    };
  }

  /** 212 What a search looks in: the name and description, in every language the owner wrote them in. */
  private searchText(p: CatalogProduct): string {
    const more = Object.values(p.translations ?? {}).map((t) => `${t.name ?? ""} ${t.description ?? ""}`);
    // 211 And its specs' values ("256 GB", "OLED").
    return [p.name, p.description, p.brand ?? "", ...more, ...(p.specs ?? []).map((x) => x.value)].join(" ").toLocaleLowerCase("tr");
  }

  /** 212 `GET /store/filters` (of a category, a search): what its products can be filtered by. */
  private async filters(query: URLSearchParams): Promise<ConnectorResult> {
    const all = await this.listed();
    const category = query.get("category") ? Number(query.get("category")) : null;
    if (category !== null && (!Number.isSafeInteger(category) || category < 1)) return error(400, "invalid_request", "Unknown category.");
    const inCategory = category === null ? null : inside(await this.deps.store.listCatalogCategories(this.deps.app.id), category);
    const search = (query.get("search") ?? "").trim().toLocaleLowerCase("tr").slice(0, 100);
    // 289 And of one boutique.
    const vendor = this.vendorParam(query);
    if (vendor === undefined) return error(400, "invalid_request", "Unknown boutique.");
    const products = all.filter((p) => (inCategory === null || p.categoryIds.some((id) => inCategory.has(id))) && (vendor === null || p.vendorId === vendor) && (search === "" || this.searchText(p).includes(search)));
    return { status: 200, body: facetsJson(products, this.settings.currency, this.lang) };
  }

  private async home() {
    const [categories, products] = await Promise.all([this.categories(), this.listed()]);
    const section = (type: string, list: CatalogProduct[]) =>
      list.length > 0 ? [{ type, title: null, products: list.slice(0, 10).map((p) => this.summary(p)) }] : [];
    return [
      ...(categories.length > 0 ? [{ type: "categories", title: null, categories: categories.slice(0, 12) }] : []),
      ...section("featured_products", products.filter((p) => p.featured)),
      ...section("sale_products", products.filter((p) => priceOf(p) < p.priceCents || this.flashFor(p, p.priceCents, this.now) !== null)),
      ...section("new_products", products),
      ...section("best_sellers", this.sorted(products.filter((p) => p.salesCount > 0), "popular")),
    ];
  }

  private async product(id: number, now: Date = this.now): Promise<ConnectorResult> {
    const { store, app } = this.deps;
    const product = await store.getCatalogProduct(app.id, id);
    // 289 A boutique's product while the boutique is open.
    if (!product || !product.active || !productOnSale(product, this.vendors, this.deps.boutiques !== false)) return error(404, "not_found", "Product not found.");
    const [categories, all] = await Promise.all([store.listCatalogCategories(app.id), this.active()]);
    const related = all
      .filter((p) => !p.addon && p.id !== id && p.categoryIds.some((c) => product.categoryIds.includes(c)))
      .slice(0, 8);
    // 131 "Add a little more": the add-ons offered with it (none on an add-on's own page).
    const addons = product.addon ? [] : ownAddonsFor(all, product);
    // 208 "Complete the look": a product of each of the shop's other main categories, when the shop has it on.
    const look = !product.addon && fashionOf(app)?.completeLook ? completeLookFor(product, all, categories) : [];
    const variants = variantsOf(product);
    // 209 What its page tells besides its description: facts, its parts, badges, expiry, ages and swatches.
    const details = productDetails(product);
    return {
      status: 200,
      body: {
        ...this.summary(product, now),
        description_html: descriptionHtml(productDescriptionIn(product, this.lang)),
        short_description_html: null,
        images: product.imageAssetIds.map((assetId) => ({ url: this.deps.assetUrl(assetId), alt: productNameIn(product, this.lang) })),
        // 212 Its brand, when the owner gave one.
        brand: product.brand ?? null,
        sku: product.sku,
        max_quantity: product.stock !== null && product.stock > 0 ? product.stock : null,
        // 91.5 Its variations, as WooCommerce's.
        // 212 Their names and labels in the app's language; their values stay the main ones.
        // 209 Each option's swatch colour where it has one, then its facts as attributes not chosen.
        attributes: [
          ...(variants ? translatedAttributes(product, this.lang, attributesJson(variants)) : []).map((a) => ({ ...a, options: a.options.map((o) => (swatchFor(details, o.value) ? { ...o, swatch: swatchFor(details, o.value) } : o)) })),
          // 228.7 Its facts' names and values in the app's language too.
          ...translatedAttributes(product, this.lang, factAttributesJson(details)),
        ],
        ...translatedInfo(product, this.lang, detailsJson(details)),
        // 131 The one chosen when its page opens (a bouquet's Deluxe), when the shop set one it sells.
        ...(() => {
          const chosen = variants?.defaultId != null ? variants.items.find((v) => v.id === variants.defaultId && v.active) : undefined;
          return chosen && variants ? { default_attributes: variationAttributes(variants, chosen) } : {};
        })(),
        variations: variants
          ? variants.items
              .filter((v) => v.active)
              .map((v) => {
                const max = variantMax(product, v);
                const own = variantPrices(product, v);
                // 131 A flash sale on now lowers each variation's price too.
                const flash = this.flashFor(product, own.regular, now);
                const prices = flash && flash.cents < own.now ? { now: flash.cents, regular: own.regular } : own;
                const onSale = prices.now < prices.regular;
                return {
                  id: v.id,
                  attributes: variationAttributes(variants, v),
                  price: {
                    amount: centsToDecimal(prices.now, this.settings.currency),
                    regular_amount: onSale ? centsToDecimal(prices.regular, this.settings.currency) : null,
                    regular_formatted: onSale ? this.money(prices.regular) : null,
                    currency: this.settings.currency,
                    formatted: this.money(prices.now),
                    on_sale: onSale,
                    range: false,
                  },
                  // 311 Its colour's own photo, when the shop chose one.
                  image_url: ((id) => (id ? this.deps.assetUrl(id) : null))(valuePhoto(details, v.values, product.imageAssetIds)),
                  stock_status: max === null || max > 0 ? "in_stock" : "out_of_stock",
                  max_quantity: max !== null && max > 0 ? max : null,
                  purchasable: (max === null || max > 0) && this.canSell,
                };
              })
          : [],
        categories: categories.filter((c) => product.categoryIds.includes(c.id)).map((c) => this.category(c, 0)),
        related: related.map((p) => this.summary(p, now)),
        addons: addons.map((p) => this.summary(p, now)),
        complete_look: look.map((p) => this.summary(p, now)),
        // 211 Its specifications in the app's language, and the shop's matching accessories (its accessories category's, the featured and best selling first).
        // 228.7 Their values in the app's language too, where the shop wrote them ("65 W wired" → "65 W سلكي").
        specs: (product.specs ?? []).map((x) => translatedSpec(product, this.lang, specJson(x, this.lang))),
        accessories: this.accessoriesFor(product, all, categories).map((p) => this.summary(p, now)),
        external_url: null,
        permalink: productUrl(this.deps.platformUrl, app.id, product.id),
        option_groups: optionGroupsJson(translatedOptionGroups(product, this.lang, optionGroupsOf(product)), this.settings.currency),
        // 210 Its size in cm and the days it takes to make (the app's product page); null: none.
        dimensions: product.dimensions ? { width: product.dimensions.width, depth: product.dimensions.depth, height: product.dimensions.height, unit: "cm", text: dimensionsLine(product.dimensions, this.lang) } : null,
        make_days: product.makeDays ? { min: product.makeDays.min, max: product.makeDays.max, text: makeDaysLine(product.makeDays, this.lang) } : null,
      },
    };
  }

  // Cart and checkout

  private async priced(input: CartLineInput[], now: Date = this.now) {
    const byId = new Map((await this.active()).map((p) => [p.id, p]));
    // 162 A bouquet's card message once.
    const lines = onceEach(input);
    const bouquet = bouquetOf(this.deps.app);
    let subtotal = 0;
    let count = 0;
    const out = lines.map((line) => {
      const product = byId.get(line.product_id);
      // 91.5 A product with variations is bought as one of them; one without, never.
      const variants = product ? variantsOf(product) : null;
      const variant = variants && line.variation_id !== null ? variants.items.find((v) => v.id === line.variation_id && v.active) : undefined;
      if (!product || (variants === null && line.variation_id !== null) || (variants !== null && !variant)) {
        return {
          line: {
            product_id: line.product_id,
            variation_id: line.variation_id,
            quantity: line.quantity,
            name: "Unavailable product",
            image_url: null,
            unit_price: this.money(0),
            line_total: this.money(0),
            available: false,
            problem: product && variants && line.variation_id === null ? "Choose the options first." : "This product is no longer available.",
            max_quantity: null,
            digital: false,
            ...(line.bouquet ? { bouquet: bouquetPartJson(line.bouquet) } : {}),
          },
          product: null,
          variant: undefined,
          unit: 0,
          chosen: [] as ChosenOption[],
          flashSaleId: null as number | null,
          weightGrams: 0,
        };
      }
      const max = variant ? variantMax(product, variant) : product.stock !== null ? product.stock : null;
      // 26 The options are checked and priced here; prices from the app are never used.
      const options = checkOptions(optionGroupsOf(product), line.options ?? []);
      const available = (max === null || max > 0) && options.ok;
      const quantity = max !== null && max > 0 ? Math.min(line.quantity, max) : line.quantity;
      // 131 A flash sale on now prices it lower, while it has units enough left for this line.
      const own = variant ? variantPrices(product, variant) : { now: priceOf(product), regular: product.priceCents };
      const flash = this.flashFor(product, own.regular, now, quantity);
      const base = flash && flash.cents < own.now ? flash.cents : own.now;
      const unit = base + (options.ok ? options.deltaCents : 0);
      const chosen = options.ok ? options.chosen : [];
      // 131 A unit's weight with its options, for shipping by weight.
      const optionGrams = chosen.reduce((sum, o) => sum + (optionGroupsOf(product).flatMap((g) => g.options).find((x) => x.id === o.id)?.weightGrams ?? 0), 0);
      const weightGrams = (product.weightGrams ?? 0) + optionGrams;
      return {
        line: {
          product_id: product.id,
          variation_id: variant ? variant.id : null,
          quantity,
          name: variant ? `${product.name} - ${variantLabel(variant)}` : product.name,
          image_url: product.imageAssetIds[0] ? this.deps.assetUrl(product.imageAssetIds[0]) : null,
          unit_price: this.money(unit),
          line_total: this.money(unit * quantity),
          // 161 Their amounts and currency: the hosted API adds them in the customer's (`display`).
          currency: this.settings.currency,
          unit_price_amount: centsToDecimal(unit, this.settings.currency),
          line_total_amount: centsToDecimal(unit * quantity, this.settings.currency),
          available,
          problem: !options.ok
            ? options.problem
            : !available
              ? "Out of stock."
              : quantity < line.quantity
                ? `Only ${quantity} left in stock.`
                : null,
          max_quantity: max !== null && max > 0 ? max : null,
          digital: product.digital,
          ...(chosen.length > 0 ? { options: chosen.map((o) => ({ id: o.id, name: o.name, group: o.group })) } : {}),
          // 131 A gift add-on, and the product of the line it goes with.
          ...(product.addon ? { addon: true, addon_of: line.addon_of ?? null } : {}),
          // 162 The bouquet it is part of, as sent.
          ...(line.bouquet ? { bouquet: bouquetPartJson(line.bouquet) } : {}),
          // 289 The boutique that sells it (null: the store's own), in an app with boutiques.
          ...(this.vendors.size > 0 ? { vendorId: product.vendorId ?? null } : {}),
        },
        product,
        variant,
        unit,
        chosen,
        flashSaleId: flash && flash.cents < own.now ? flash.sale.id : null,
        weightGrams,
      };
    });
    // 131 Gift add-ons: each with a main line in the cart that it goes with.
    const addons = checkAddonLines(
      out.map((o, i) => ({ productId: lines[i]!.product_id, addonOf: lines[i]!.addon_of ?? null, addon: Boolean(o.product?.addon) })),
      (i, mainId) => {
        const main = byId.get(mainId);
        const product = out[i]!.product;
        // 162 A bouquet's wrap and card go with its flowers: the owner chose them for it.
        if (main && product && bouquetOffers(bouquet, lines[i]!, product)) return true;
        return main ? offeredWith(product?.addonFor, main) : false;
      },
    );
    // 162 Each bouquet as the shop builds them: its flowers, at most one wrap and one card, its stems.
    const bouquets = checkBouquetLines(
      lines.map((l, i) => ({ productId: l.product_id, quantity: out[i]!.line.quantity, bouquet: l.bouquet ?? null, categoryIds: out[i]!.product?.categoryIds ?? [] })),
      bouquet,
    );
    for (const [i, problem] of [...addons.problems, ...bouquets]) {
      const line = out[i]!.line as { available: boolean; problem: string | null };
      line.available = false;
      line.problem = problem;
    }
    for (const o of out) {
      if (!o.line.available) continue;
      subtotal += o.unit * o.line.quantity;
      count += o.line.quantity;
    }
    // 289.14 The offers on now, on the lines the customer can buy: the cheapest qualifying units, never one twice.
    const offers: OffersResult = applyOffers(
      this.offers,
      out.map((o) => ({ product: o.product ? this.offerProduct(o.product) : { id: 0, categoryIds: [] }, unitCents: o.unit, quantity: o.product && o.line.available ? o.line.quantity : 0 })),
      this.settings.currency,
      now,
    );
    // 289 The cart's lines by boutique, in the order each first comes (the store's own lines in none); 289.14 after their offers.
    const groups = new Map<number, number>();
    out.forEach((o, i) => {
      const vendorId = o.product?.vendorId;
      if (!o.line.available || vendorId == null || !this.vendors.has(vendorId)) return;
      groups.set(vendorId, (groups.get(vendorId) ?? 0) + o.unit * o.line.quantity - (offers.lineCents[i] ?? 0));
    });
    const vendors = [...groups].map(([id, cents]) => {
      const v = this.vendors.get(id)!;
      return { id, name: v.name, logo: v.logoAssetId ? this.deps.assetUrl(v.logoAssetId) : null, subtotal: this.money(cents), subtotal_amount: centsToDecimal(cents, this.settings.currency), currency: this.settings.currency };
    });
    return {
      out,
      vendors,
      offers,
      needsItem: addons.needsItem,
      // 131 The order's weight, for shipping by weight.
      weightGrams: out.reduce((sum, o) => sum + (o.line.available ? o.weightGrams * o.line.quantity : 0), 0),
      cart: {
        lines: out.map((o) => o.line),
        item_count: count,
        subtotal: this.money(subtotal),
        subtotal_amount: centsToDecimal(subtotal, this.settings.currency),
        currency: this.settings.currency,
      },
      subtotal,
    };
  }

  /** 91.1 The cart's coupon: what it takes off, or why it doesn't apply; nothing without one. */
  private async coupon(body: unknown, subtotalCents: number, now: Date) {
    const raw = (body as { coupon?: unknown } | null)?.coupon;
    if (typeof raw !== "string" || raw.trim() === "") return { json: null, discountCents: 0, code: null };
    const code = normalizeCouponCode(raw);
    const coupon = code ? await this.deps.store.getCatalogCouponByCode(this.deps.app.id, code) : null;
    const check = couponDiscount(coupon, subtotalCents, this.settings.currency, now);
    const shown = code ?? raw.trim().toUpperCase().slice(0, 50);
    return check.ok
      ? { json: { code: shown, status: "applied", message: null }, discountCents: check.discountCents, code: coupon!.code }
      : { json: { code: shown, status: "invalid", message: check.message }, discountCents: 0, code: null };
  }

  /** 91.5 The shop's tax on what the customer pays before it (products after discounts, and shipping); null for none. */
  private tax(baseCents: number): (CatalogTax & { cents: number }) | null {
    const t = taxOf(this.settings);
    return t ? { ...t, cents: taxCents(t, baseCents) } : null;
  }

  /**
   * 91.4 The signed-in customer's points for a cart whose products cost
   * `productsCents` after the coupon. Each of its `lines` keeps at least a
   * cent, as the payment providers charge every line.
   */
  private async cartPoints(request: ConnectorRequest, productsCents: number, lines: number) {
    if (!this.loyalty || !request.user) return { json: null, used: 0, discountCents: 0 };
    const balance = await this.deps.store.getLoyaltyBalance(this.deps.app.id, request.user.id);
    const usable = usablePoints(this.loyalty, balance, productsCents - lines);
    const applied = (request.body as { use_points?: unknown } | null)?.use_points === true && usable.points > 0;
    return {
      json: {
        balance,
        usable: usable.points,
        usable_value: usable.points > 0 ? this.money(usable.valueCents) : null,
        applied,
        discount: applied ? this.money(usable.valueCents) : null,
        // 161 The amounts, for the same in the customer's currency (`display`).
        currency: this.settings.currency,
        usable_value_amount: usable.points > 0 ? centsToDecimal(usable.valueCents, this.settings.currency) : null,
        discount_amount: applied ? centsToDecimal(usable.valueCents, this.settings.currency) : null,
      },
      used: applied ? usable.points : 0,
      discountCents: applied ? usable.valueCents : 0,
    };
  }

  private async quote(request: ConnectorRequest): Promise<ConnectorResult> {
    const lines = cartLines(request.body);
    if (!lines) return error(400, "invalid_request", "The cart is empty or invalid.");
    const priced = await this.priced(lines, request.now);
    if (priced.needsItem) return error(400, "addon_needs_item", ADDON_NEEDS_ITEM);
    // 289.14 The offers come off first; the coupon applies to what is left.
    const offered = priced.subtotal - priced.offers.totalCents;
    const coupon = await this.coupon(request.body, offered, request.now);
    const physical = priced.out.some((o) => o.line.available && !o.line.digital);
    // 131 The delivery day's slot fee and shipping by place and weight, once the app sends them.
    const delivery = this.fulfilment ? null : await this.deliveryOf(request, priced.subtotal, physical, priced.weightGrams, false);
    // 168 A day without its time yet (or one that's closed) still has its place priced: the quote
    // keeps the shipping to the pin while the day waits, instead of a total without it.
    const placed = delivery?.ok ? delivery : delivery ? await this.placeOnly(request, priced.subtotal, physical, priced.weightGrams) : null;
    // 91.1 The real total: a restaurant's delivery fee depends on how the order is collected, chosen at checkout.
    // 131 Shipping priced by place waits for the place.
    const byPlace = needsPlace(shippingRulesOf(this.settings));
    const shipping = this.fulfilment
      ? null
      : placed?.shipping
        ? placed.shipping.cents + placed.delivery.feeCents
        : byPlace && physical
          ? null
          : shippingFor(this.settings, priced.subtotal, physical) + (placed?.delivery.feeCents ?? 0);
    // 91.4 The customer's points, on what the products cost after the coupon.
    const points = await this.cartPoints(request, offered - coupon.discountCents, priced.out.length);
    const before = offered - coupon.discountCents - points.discountCents + (shipping ?? 0);
    // 91.5 The shop's tax: inside the total, or added to it.
    const tax = this.tax(before);
    const total = before + (tax && !tax.included ? tax.cents : 0);
    return {
      status: 200,
      body: {
        ...priced.cart,
        // 212 The cart's names in the app's language (the order keeps the shop's own).
        lines: priced.out.map((o) => (o.product && this.lang ? { ...o.line, name: o.variant ? `${productNameIn(o.product, this.lang)} - ${o.variant.values.map((v) => wordIn(o.product!, this.lang, v)).join(", ")}` : productNameIn(o.product, this.lang) } : o.line)),
        coupon: coupon.json,
        discount: coupon.discountCents > 0 ? this.money(coupon.discountCents) : null,
        points: points.json,
        shipping: shipping === null ? null : this.money(shipping),
        tax: tax && !tax.included ? this.money(tax.cents) : null,
        tax_included: tax?.included ? this.money(tax.cents) : null,
        // 161 Their amounts: the hosted API adds each in the customer's currency (`display`), as the subtotal and total.
        discount_amount: coupon.discountCents > 0 ? centsToDecimal(coupon.discountCents, this.settings.currency) : null,
        shipping_amount: shipping === null ? null : centsToDecimal(shipping, this.settings.currency),
        tax_amount: tax && !tax.included ? centsToDecimal(tax.cents, this.settings.currency) : null,
        tax_included_amount: tax?.included ? centsToDecimal(tax.cents, this.settings.currency) : null,
        tax_label: tax ? taxLabel(tax) : null,
        total: this.money(total),
        total_amount: centsToDecimal(total, this.settings.currency),
        total_final: shipping !== null,
        // 135.7 What the card is charged, and in which currency.
        charge: this.chargeJson(total),
        // 131 The slot's fee, where it goes and what made up its shipping; why the delivery doesn't work yet.
        ...quoteDeliveryJson(placed?.delivery ?? null, this.settings.currency, request.lang),
        // 168 In the customer's language, as an error's message is (lib/i18n/builtin localizedError).
        delivery_problem: delivery && !delivery.ok ? { code: delivery.code, message: (request.lang ? serverMessage(delivery.message, request.lang) : null) ?? delivery.message } : null,
        // 289 The lines by boutique, when some are a boutique's.
        ...(priced.vendors.length > 0 ? { vendors: priced.vendors } : {}),
        // 289.14 Each "Buy X, get Y" offer applied, what it saves and the lines it touched; what they save together.
        ...(priced.offers.applied.length > 0
          ? {
              offers: priced.offers.applied.map((a) => cartOfferJson(a, priced.out.map((o) => o.line), this.settings.currency, request.lang)),
              offers_discount: this.money(priced.offers.totalCents),
              offers_discount_amount: centsToDecimal(priced.offers.totalCents, this.settings.currency),
            }
          : {}),
      },
    };
  }

  /** 131 The checkout's delivery and gift, checked; `final`: the checkout itself (the place is needed then). */
  private deliveryOf(request: ConnectorRequest, subtotalCents: number, physical: boolean, weightGrams: number, final: boolean) {
    // The quote checks only what the app sent: the day and the place once chosen, never the people yet.
    return checkStoreCheckout(this.deps.app, request.body, request.now, {
      quote: !final,
      counts: (date) => this.deps.store.countCatalogDeliveries(this.deps.app.id, date, new Date(request.now.getTime() - PAY_LINK_MINUTES * 60_000)),
      fees: true,
      subtotalCents,
      physical,
      requirePlace: final && needsPlace(shippingRulesOf(this.settings)) && physical,
      weightGrams,
    });
  }

  /** 168 The quote's place alone (the day and its slot left out), when the day isn't settled yet; null when the place fails too. */
  private async placeOnly(request: ConnectorRequest, subtotalCents: number, physical: boolean, weightGrams: number) {
    const body = { ...((request.body ?? {}) as Record<string, unknown>) };
    delete body.delivery_date;
    delete body.delivery_slot;
    const checked = await this.deliveryOf({ ...request, body }, subtotalCents, physical, weightGrams, false);
    return checked.ok ? checked : null;
  }

  private async checkoutLink(request: ConnectorRequest): Promise<ConnectorResult> {
    const platform = request.query.get("platform");
    if (platform !== "android" && platform !== "ios") return error(400, "invalid_request", "Unknown platform.");
    const lines = cartLines(request.body);
    if (!lines) return error(400, "invalid_request", "The cart is empty or invalid.");
    // 228.7 The owner's preview of a shop that can't sell yet: no order, nothing charged, how to start selling.
    if (this.deps.preview === true && !this.sellsForReal) {
      const lang = (request.lang ?? "").toLowerCase().split(/[-_]/)[0];
      // What is missing: a payment method (with or without the plan's selling), else the plan's selling in the app.
      const notice = paymentsSetUp(this.deps.app) ? PREVIEW_CHECKOUT_PLAN_NOTICE : PREVIEW_CHECKOUT_NOTICE;
      return error(409, "preview_checkout", notice[customerLang(lang)]);
    }
    if (this.deps.cardPayments === false) return error(403, "feature_disabled", "Ordering isn't available in this app.");
    if (this.fulfilment && !request.user) return error(401, "unauthorized", "Please sign in to order.");
    // 214 Paused from Yallapp Business or the dashboard: no new orders until it reopens.
    const paused = appPause(this.deps.app, request.now);
    if (paused) return error(409, "shop_paused", pauseMessage(paused));
    // 16 A demo shop takes orders without a payment account: its payment page charges nothing. 96.2 Bank transfer or the shop's own method will do too.
    if (!paymentsSetUp(this.deps.app)) {
      return error(503, "shop_unavailable", "This shop can't take orders yet. Please try again later.");
    }
    const priced = await this.priced(lines, request.now);
    if (priced.needsItem) return error(400, "addon_needs_item", ADDON_NEEDS_ITEM);
    if (priced.out.some((o) => !o.line.available || o.line.problem)) {
      return error(409, "cart_changed", "Something in your cart changed. Please check it and try again.");
    }
    if (platform === "ios" && priced.out.some((o) => o.line.digital)) {
      return error(403, "purchase_not_allowed", "Digital products can't be bought in the iPhone app.");
    }
    const orderLines: CatalogOrderLine[] = priced.out.map(({ line, product, variant, unit, chosen, flashSaleId, weightGrams }, i) => ({
      productId: product!.id,
      // 91.5 The variation bought, in its name too ("Tee - Red, L").
      name: variant ? `${product!.name} - ${variantLabel(variant)}` : product!.name,
      ...(variant ? { variantId: variant.id, variant: variantLabel(variant) } : {}),
      quantity: line.quantity,
      unitCents: unit,
      imageAssetId: product!.imageAssetIds[0] ?? null,
      digital: product!.digital,
      ...(chosen.length > 0 ? { options: chosen.map((o) => ({ group: o.group, name: o.name, priceDeltaCents: o.priceDeltaCents })) } : {}),
      // 131 Bought at a flash sale's price; its weight.
      ...(flashSaleId !== null ? { flashSaleId } : {}),
      ...(weightGrams > 0 ? { weightGrams } : {}),
      // 131 A gift add-on: the line it goes with.
      ...(product!.addon && "addon_of" in line && line.addon_of ? { addonOf: line.addon_of } : {}),
      // 162 Part of a bouquet the customer built.
      ...("bouquet" in line && line.bouquet ? { bouquet: line.bouquet } : {}),
      // 289 The boutique that sells it.
      ...(product!.vendorId != null && this.vendors.has(product!.vendorId) ? { vendorId: product!.vendorId } : {}),
      // 289.14 What the offers took off it.
      ...((priced.offers.lineCents[i] ?? 0) > 0 ? { offerCents: priced.offers.lineCents[i]! } : {}),
    }));
    // 26 A restaurant's order: pickup or delivery at a time its kitchen takes it; the delivery fee is its shipping.
    let fulfilment: CatalogOrder["fulfilment"] = null;
    let shipping: number;
    if (this.fulfilment) {
      const checked = checkFulfilment(this.fulfilment, request.body, priced.subtotal, this.settings.currency, request.now);
      if (!checked.ok) return error(checked.status, checked.code, checked.message);
      fulfilment = checked.fulfilment;
      shipping = checked.feeCents;
    } else {
      shipping = shippingFor(this.settings, priced.subtotal, orderLines.some((l) => !l.digital));
    }
    // 131 The delivery day and slot (its fee), the sender, the recipient and the card; shipping by place and weight.
    let delivery: CatalogOrder["delivery"] = null;
    if (!this.fulfilment) {
      const physical = orderLines.some((l) => !l.digital);
      const checked = await this.deliveryOf(request, priced.subtotal, physical, priced.weightGrams, true);
      if (!checked.ok) return error(checked.status, checked.code, checked.message);
      delivery = checked.delivery;
      if (checked.shipping) shipping = checked.shipping.cents;
      shipping += checked.delivery.feeCents;
    }
    // 289.14 The offers on now come off first, as the cart showed them.
    const offered = priced.subtotal - priced.offers.totalCents;
    // 91.1 A coupon that no longer applies is left out, never an error; 289.14 on what the offers left.
    const coupon = await this.coupon(request.body, offered, request.now);
    // 91.4 The points the customer has now, up to what the products cost after the coupon.
    const points = await this.cartPoints(request, offered - coupon.discountCents, priced.out.length);
    // 91.5 The tax as the cart showed it.
    const before = offered - coupon.discountCents - points.discountCents + shipping;
    const tax = this.tax(before);
    const totalCents = before + (tax && !tax.included ? tax.cents : 0);
    // 135.7 The total in the customer's currency, as shown; charged in it when the shop does and its gateway takes it.
    const charge = this.charge(totalCents);
    const customerCurrency = this.shown
      ? { currency: this.shown.currency, totalCents: this.shown.cents(totalCents), rate: this.shown.rate, rateDate: this.shown.rateDate ?? request.now.toISOString().slice(0, 10), charged: charge.inCustomer }
      : null;
    const token = randomToken(24);
    await this.deps.store.createCatalogOrder({
      // 96.4 The customer's language, for their receipt.
      lang: request.lang ?? null,
      appId: this.deps.app.id,
      tokenHash: sha256Hex(token),
      userId: request.user?.id ?? null,
      status: "pending",
      lines: orderLines,
      subtotalCents: priced.subtotal,
      shippingCents: shipping,
      totalCents,
      customerCurrency,
      couponCode: coupon.code,
      discountCents: coupon.discountCents,
      points: points.used > 0 ? { used: points.used, discountCents: points.discountCents, earned: 0 } : null,
      tax: tax && tax.cents > 0 ? { label: tax.label, rateBps: tax.rateBps, included: tax.included, cents: tax.cents } : null,
      currency: this.settings.currency,
      customer: null,
      paymentId: null,
      createdAt: request.now,
      paidAt: null,
      updatedAt: request.now,
      commissionCents: null,
      itemTransactionIds: null,
      payoutApprovedAt: null,
      fulfilment,
      fulfilmentStatus: fulfilment ? "received" : null,
      delivery,
      deliveryDate: delivery?.date ?? null,
      // 289.14 The offers applied: their terms, what each took off and from which lines.
      ...(priced.offers.applied.length > 0 ? { offers: priced.offers.applied.map(orderOfferOf) } : {}),
      // 289 Each boutique's part: its lines' subtotal and the owner's commission on it.
      ...(() => {
        const vendorParts = vendorPartsOf(orderLines, this.vendors, request.now);
        return vendorParts ? { vendorParts } : {};
      })(),
    });
    return {
      status: 200,
      body: {
        url: payUrl(this.deps.platformUrl, token),
        expires_at: new Date(request.now.getTime() + PAY_LINK_MINUTES * 60_000).toISOString(),
        open_in: "in_app",
        // 135.7 What the card is charged, and in which currency.
        charge: this.chargeJson(totalCents),
      },
    };
  }

  // Orders

  /** 71 The order's receipt (null when the server has no SIGNING_SECRET to sign it with). */
  private receiptUrl(order: CatalogOrder): string | null {
    try {
      return orderReceiptUrl(this.deps.platformUrl, this.deps.app.id, order.id, signingSecret());
    } catch {
      return null;
    }
  }

  /**
   * 161 An order as the app gets it, its money also in the customer's
   * currency (`display` on it, its lines, its delivery and its points): in
   * the one it was placed in, at that day's rate, when the customer still
   * shows prices in it (what the card was charged, or shown, then); else
   * the hosted API adds today's (lib/hosted/service.ts).
   */
  private orderJson(order: CatalogOrder, now: Date, lang?: string | null) {
    const json = this.plainOrderJson(order, now, lang);
    const cc = order.customerCurrency;
    if (!cc || !this.shown || this.shown.currency !== cc.currency) return json;
    const atOrder = Shown.at(order.currency, cc.currency, cc.rate, cc.rateDate);
    return addDisplayPricesWith(json, (base) => (base === order.currency ? atOrder : null));
  }

  private plainOrderJson(order: CatalogOrder, now: Date, lang?: string | null) {
    // 161 Each amount beside its text, in the order's currency: for the same in the customer's.
    const amount = (cents: number) => centsToDecimal(cents, order.currency);
    const points = orderPointsJson(order.points, order.currency);
    const delivery = orderDeliveryJson(order.delivery, order.delivery?.feeCents ? formatCents(order.delivery.feeCents, order.currency) : null);
    return {
      id: order.id,
      currency: order.currency,
      total_amount: amount(order.totalCents),
      number: orderNumber(order),
      status: order.status,
      // 80.4 A shipped order in progress reads "Shipped".
      status_label: order.shipment && order.status === "processing" ? "Shipped" : ORDER_STATUS_LABELS[order.status],
      total: formatCents(order.totalCents, order.currency),
      // 135.7 The total in the customer's currency at checkout, and whether the card was charged in it.
      customer_currency: customerCurrencyJson(order),
      // 80.4 How it was shipped (any carrier); null until it is.
      shipment: shipmentJson(order.shipment),
      // 91.3 The return the customer asked for, and whether they may ask now.
      return_request: returnJson(order.returnRequest),
      can_return: canReturn(order, this.settings, now),
      // 91.4 The points used on it and earned by it.
      points: points ? { ...points, currency: order.currency, discount_amount: order.points?.discountCents ? amount(order.points.discountCents) : null } : null,
      // 173 What the total is made of: the coupon, the delivery, the slot's fee, the tax.
      amounts: orderAmountsJson(order, lang),
      // 131 The delivery day and slot, who sends and receives it and the card.
      delivery: delivery ? { ...delivery, currency: order.currency, fee_amount: order.delivery?.feeCents ? amount(order.delivery.feeCents) : null } : null,
      // 47 What the shop refunded of it; all of it: the status is "refunded".
      refunded_total: order.refundedCents ? formatCents(order.refundedCents, order.currency) : null,
      refunded_total_amount: order.refundedCents ? amount(order.refundedCents) : null,
      // 71 The receipt as a PDF, from a signed link.
      receipt_url: order.paidAt ? this.receiptUrl(order) : null,
      // 96.2 Waiting for a bank transfer or the shop's own method: how to pay it.
      pay_outside: awaitingManualPayment(order)
        ? { method: order.manualPayment!.method, name: order.manualPayment!.name, instructions: order.manualPayment!.instructions, due_at: order.manualPayment!.dueAt }
        : null,
      created_at: (order.paidAt ?? order.createdAt).toISOString(),
      items: order.lines.map((l) => ({
        name: l.name,
        course_id: null,
        product_id: l.productId,
        quantity: l.quantity,
        image_url: l.imageAssetId ? this.deps.assetUrl(l.imageAssetId) : null,
        ...(l.options?.length ? { options: l.options.map((o) => o.name) } : {}),
        // 131 A gift add-on: the product it went with.
        ...(l.addonOf ? { addon_of: l.addonOf } : {}),
        // 162 Part of a bouquet the customer built.
        ...(l.bouquet ? { bouquet: bouquetPartJson(l.bouquet) } : {}),
        // 110 What the line comes to.
        total: formatCents(l.unitCents * l.quantity, order.currency),
        currency: order.currency,
        total_amount: amount(l.unitCents * l.quantity),
      })),
      // 132 Where a store order's delivery is: the stage, the new day, a short reason and what's next.
      stage: appStageJson(order, lang),
      // 26 A restaurant's order: how it's collected and where it is.
      ...(order.fulfilment
        ? {
            status_label: order.fulfilmentStatus && order.status !== "refunded" && order.status !== "pending" ? FULFILMENT_LABELS[order.fulfilmentStatus] : ORDER_STATUS_LABELS[order.status],
            fulfilment: {
              type: order.fulfilment.type,
              scheduled_for: order.fulfilment.scheduledFor,
              delivery_address: order.fulfilment.address,
              delivery_fee: order.shippingCents > 0 ? formatCents(order.shippingCents, order.currency) : null,
              currency: order.currency,
              delivery_fee_amount: order.shippingCents > 0 ? amount(order.shippingCents) : null,
            },
            // 96.2 Followed once paid: an order waiting for a bank transfer or the shop's own method isn't in the kitchen yet.
            fulfilment_status: order.status === "pending" ? null : (order.fulfilmentStatus ?? null),
          }
        : {}),
    };
  }

  /** 26 One of the customer's own paid orders, for following it. */
  private async order(request: ConnectorRequest, id: number): Promise<ConnectorResult> {
    if (!request.user) return error(401, "invalid_token", "Your session has ended. Please sign in again.");
    const order = Number.isSafeInteger(id) && id > 0 ? await this.deps.store.getCatalogOrder(this.deps.app.id, id) : null;
    // 96.2 And one waiting for a bank transfer or the shop's own method.
    if (!order || order.userId !== request.user.id || !(LISTED_STATUSES.includes(order.status) || awaitingManualPayment(order))) return error(404, "not_found", "Order not found.");
    return { status: 200, body: this.orderJson(order, request.now, request.lang) };
  }

  /** 91.4 GET /me/points: the customer's balance and its latest changes. */
  private async points(request: ConnectorRequest): Promise<ConnectorResult> {
    if (!request.user) return error(401, "invalid_token", "Your session has ended. Please sign in again.");
    if (!this.loyalty) return error(403, "feature_disabled", "This shop has no loyalty points.");
    const [balance, entries] = await Promise.all([
      this.deps.store.getLoyaltyBalance(this.deps.app.id, request.user.id),
      this.deps.store.listLoyaltyEntries(this.deps.app.id, request.user.id, LOYALTY_HISTORY),
    ]);
    const numbers = new Map<number, string>();
    for (const id of new Set(entries.flatMap((e) => (e.orderId !== null ? [e.orderId] : [])))) {
      const order = await this.deps.store.getCatalogOrder(this.deps.app.id, id);
      if (order) numbers.set(id, orderNumber(order));
    }
    return { status: 200, body: pointsAccountJson(this.loyalty, balance, entries, numbers, this.settings.currency) };
  }

  /** 91.3 The customer asks to return one of their orders. */
  private async requestReturn(request: ConnectorRequest, id: number): Promise<ConnectorResult> {
    if (!request.user) return error(401, "invalid_token", "Your session has ended. Please sign in again.");
    const order = Number.isSafeInteger(id) && id > 0 ? await this.deps.store.getCatalogOrder(this.deps.app.id, id) : null;
    if (!order || order.userId !== request.user.id || !LISTED_STATUSES.includes(order.status)) return error(404, "not_found", "Order not found.");
    if (order.returnRequest) return error(409, "conflict", "You already asked to return this order.");
    if (returnDays(this.settings) === null) return error(403, "feature_disabled", "This shop doesn't take returns in the app. Contact the shop.");
    const input = parseReturnInput(request.body);
    if (!input.ok) return error(400, "invalid_request", input.message);
    const saved = await requestReturn(this.deps.store, this.deps.app, order, this.settings, input, request.now);
    if (!saved) return error(403, "forbidden", "This order can't be returned from the app. Contact the shop.");
    await this.deps.onReturnRequested?.(saved);
    return { status: 200, body: this.orderJson(saved, request.now, request.lang) };
  }

  private async orders(request: ConnectorRequest): Promise<ConnectorResult> {
    if (!request.user) return error(401, "invalid_token", "Your session has ended. Please sign in again.");
    const page = intParam(request.query, "page", 1, 10_000);
    const perPage = intParam(request.query, "per_page", 20, 50);
    const { items, total } = await this.deps.store.listCatalogOrders({
      appId: this.deps.app.id,
      userId: request.user.id,
      statuses: LISTED_STATUSES,
      // 96.2 With those waiting for a bank transfer or the shop's own method.
      awaitingManual: true,
      offset: (page - 1) * perPage,
      limit: perPage,
    });
    return {
      status: 200,
      body: {
        page,
        per_page: perPage,
        total,
        total_pages: Math.max(1, Math.ceil(total / perPage)),
        items: items.map((o) => this.orderJson(o, request.now, request.lang)),
      },
    };
  }
}

/** 211 At most this many matching accessories on a product's page. */
const ACCESSORIES = 6;
/** 214 A paused shop's order times: closed until it reopens (no time for now, the slots before it gone). */
function pausedTimes(times: ReturnType<typeof orderTimesJson>, pause: ReturnType<typeof appPause>) {
  if (!pause) return { ...times, paused: null };
  const until = pause.until?.getTime() ?? Infinity;
  return {
    ...times,
    open_now: false,
    asap: false,
    opens_at: pause.until ? pause.until.toISOString() : null,
    closes_at: null,
    slots: times.slots.filter((s) => new Date(s).getTime() >= until),
    paused: pauseJson(pause),
  };
}

/** 208 A category and its sub-categories' IDs. */
function inside(categories: readonly Pick<CatalogCategory, "id" | "parentId">[], id: number): Set<number> {
  return new Set([id, ...categories.filter((c) => c.parentId === id).map((c) => c.id)]);
}
