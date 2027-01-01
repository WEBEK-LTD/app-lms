import { checkStoresAction, resendPurchaseNoticeAction, saveStoreBillingAction, saveStoreItemAction, saveStorePriceAction, setStoreItemActiveAction, syncStoresNowAction } from "@/app/actions/store-billing";
import type { App, ApiWebhook, StoreProduct } from "../../../data/types";
import { googlePubSubTopic } from "../../../env";
import { REPLACED, webhookStateText, webhookUrl } from "../../../hosted/api-webhooks";
import { LISTED_SOURCES, needsYallappSignIn, planHasStoreBilling, storeBillingSource } from "../../../store-billing/access";
import { billingBaseUrl } from "../../../store-billing/config";
import { ITEM_CURRENCIES, schoolCourses } from "../../../store-billing/items";
import { listedRows, storeErrorKey, storeStateOf, type ListedRow, type StoreState } from "../../../store-billing/listed";
import { storesOf } from "../../../store-billing/products";
import { reconcileSource } from "../../../store-billing/sync";
import { formatNumber } from "@/i18n/format";
import { count, day, fact, field, joined, saves } from "../build";
import type { Collection, Content, Section, Tone } from "../types";
import { child, filled, guide, note, planOf, state } from "./your-people-kit";
import { appName } from "./your-parts";

/** 326 In-app purchases (Dashboard › In-app purchases): the app's own paid courses and memberships, sold through Google Play and the App Store. */

const sells = (app: App) => storeBillingSource(app) !== null;
const listed = (app: App) => {
  const source = storeBillingSource(app);
  return source !== null && LISTED_SOURCES.includes(source);
};
const ownApi = (app: App) => storeBillingSource(app) === "own_api";
const platformName = (app: App) => (storeBillingSource(app) === "teachable" ? "Teachable" : "Thinkific");

/** "₺450.00", as the Courses page writes prices. */
function money(c: Content, value: string, currency: string): string {
  try {
    return formatNumber(c.lang, Number(value), { style: "currency", currency, currencyDisplay: "narrowSymbol" });
  } catch {
    return `${value} ${currency}`;
  }
}

const TONE: Record<StoreState, Tone> = { waiting: "info", synced: "good", failed: "bad", stopped: "neutral", no_key: "neutral" };
const STORES = ["google", "apple"] as const;
type Store = (typeof STORES)[number];
const storeName = (c: Content, which: Store) => c.t(which === "google" ? "inapp.google" : "inapp.apple");
const stateIn = (c: Content, p: StoreProduct, which: Store) => storeStateOf(p, p[which], storesOf(c.app)[which]);

const included = async (c: Content) => planHasStoreBilling(await planOf(c));
const schoolOf = (c: Content) => (listed(c.app) && !ownApi(c.app) ? schoolCourses({ store: c.store, key: c.owner.deps.encryptionKey }, c.app) : Promise.resolve(null));
/** The products, after the courses and plans as they are now. */
async function productsOf(c: Content): Promise<StoreProduct[]> {
  await reconcileSource({ store: c.store, key: c.owner.deps.encryptionKey }, c.app, c.now);
  return c.store.listStoreProducts(c.app.id);
}
const noticesOf = (c: Content) => (ownApi(c.app) ? c.store.listApiWebhooks(c.app.id, 20, ["purchase.completed", "purchase.revoked"]) : Promise.resolve([]));
const lost = (n: ApiWebhook) => n.status === "failed" && n.lastError !== REPLACED;

function storeSection(c: Content, which: Store): Section {
  const { app } = c;
  const settings = app.storeBilling ?? { enabled: false };
  const hasKey = storesOf(app)[which];
  const check = which === "google" ? settings.googleCheck : settings.appleCheck;
  const subject = which === "google" ? (app.googlePlayClientEmail ?? app.androidPackage ?? "") : (app.ascKeyId ?? "");
  const topic = which === "google" ? googlePubSubTopic() : null;
  return {
    title: storeName(c, which),
    tone: !hasKey ? "neutral" : check?.error ? "bad" : "good",
    text: [hasKey ? c.t("inapp.keySaved", { subject }) : c.t("inapp.noKey"), check && `${c.t("inapp.lastCheck", { date: day(c, check.at)! })} · ${check.error ? c.t(storeErrorKey(check.error, which)) : c.t("inapp.checkOk")}`, c.t(which === "google" ? "inapp.googleHint" : "inapp.appleHint")].filter(Boolean).join("\n\n"),
    facts: [
      topic ? fact(c.t("inapp.realtime"), topic, "code") : null,
      topic ? fact(c.t("inapp.realtime"), c.t("inapp.realtimeHint")) : null,
      { label: c.t("inapp.openPublishing"), value: storeName(c, which), to: { collection: "store-accounts" } },
    ],
  };
}

const selling: Collection = {
  id: "store-billing",
  icon: "shopping_bag",
  group: "app",
  permission: "settings",
  modern: true,
  page: true,
  has: (app) => sells(app) || needsYallappSignIn(app),
  label: (c) => c.t("inapp.title"),
  detail: async (c) => {
    const { app } = c;
    const title = c.t("inapp.title");
    const intro = note(c.t("inapp.description", { app: appName(c) }));
    if (!sells(app)) return { title, sections: [intro, { title: null, text: filled(c.t("inapp.needsSignIn")), tone: "info", facts: [{ label: c.t("signin.whoSigns"), value: c.t("signin.title"), to: { collection: "app-sign-in" } }] }] };
    // Only what the plan has: nothing is sold here.
    if (!(await included(c))) return { title, sections: [intro, note(c.t("inapp.upgradeStudio"), "info")] };
    const [products, notices] = await Promise.all([productsOf(c), noticesOf(c)]);
    const keys = storesOf(app);
    const source = storeBillingSource(app);
    const enabled = app.storeBilling?.enabled ?? false;
    const synced = (which: Store) => products.filter((p) => stateIn(c, p, which) === "synced").length;
    const stopped = products.filter((p) => !p.active).length;
    const failed = notices.filter(lost).length;
    return {
      title,
      status: enabled ? state(c.t("common.on"), "good") : state(c.t("common.off"), "neutral"),
      sections: [
        intro,
        ...(products.length
          ? [
              {
                title: c.t("inapp.productsTitle"),
                tiles: [
                  { label: c.t("inapp.productsTitle"), value: count(c, products.length), detail: stopped ? `${c.t("inapp.stopped")}: ${count(c, stopped)}` : null },
                  ...STORES.map((which) => ({ label: storeName(c, which), value: count(c, synced(which)), detail: c.t("inapp.statSynced") })),
                ],
              },
            ]
          : []),
        {
          title: c.t("inapp.onTitle"),
          text: [c.t(source === "courses" ? "inapp.sourceCourses" : source === "site" ? "inapp.sourceSite" : source === "own_api" ? "inapp.sourceOwnApi" : "inapp.sourceSchool", { platform: platformName(app) }), c.t("inapp.onHint")].join("\n\n"),
          actions: [enabled ? { id: "off", label: c.t("analytics.weeklyTurnOff"), tone: "danger", confirm: c.t("inapp.onHint") } : { id: "on", label: c.t("analytics.weeklyTurnOn"), tone: "primary" }],
        },
        { title: c.t("inapp.storesTitle"), text: c.t("inapp.storesHint"), actions: [keys.google || keys.apple ? { id: "check", label: c.t("inapp.check") } : null, enabled && (keys.google || keys.apple) && products.length > 0 ? { id: "sync", label: c.t("inapp.syncNow") } : null] },
        ...STORES.map((which) => storeSection(c, which)),
        ...(products.length > 0 && keys.apple ? [note(c.t("inapp.appleReview"), "info")] : []),
        ...(ownApi(app) ? await forDeveloper(c, failed) : []),
      ],
      children: [
        ...(listed(app) ? [child(c.t("inapp.itemsTitle"), { collection: "store-items" })] : []),
        { ...child(c.t("inapp.productsTitle"), { collection: "store-products" }), count: products.length },
        ...(ownApi(app) ? [{ ...child(c.t("inapp.noticesTitle"), { collection: "purchase-notices" }, notices.length ? null : c.t("inapp.noticesEmpty")), count: notices.length }] : []),
      ],
    };
  },
  acts: {
    on: { action: saves(saveStoreBillingAction), data: (_c, _id, _v, data) => data.set("enabled", "on") },
    off: { action: saves(saveStoreBillingAction) },
    check: { action: checkStoresAction },
    sync: { action: syncStoresNowAction },
  },
};

/** What an own API answers for selling in the app. */
async function forDeveloper(c: Content, failed: number): Promise<Section[]> {
  const base = billingBaseUrl(c.owner.deps.baseUrl, c.app.id);
  return [
    ...(failed > 0 ? [note(c.t("inapp.failedNotices", { count: failed }), "warn")] : []),
    {
      title: c.t("inapp.developerTitle"),
      text: `${filled(c.t("inapp.developerHint"))}\n\n${filled(c.t("inapp.developerNotices"), { code: `POST ${webhookUrl(c.app.apiBaseUrl ?? "")}` })}`,
      facts: [
        fact(c.t("inapp.developerConfig"), `"store_billing": { "base_url": "${base}", "session": "access_token" }`, "code"),
        fact(c.t("inapp.developerCourse"), `"purchase": { "action": "store", "store_product_id": "course_12" }`, "code"),
        fact(c.t("inapp.developerProducts"), `GET ${base}/billing/products?platform=android`, "code"),
        await guide(c, c.t("signin.guideSignIn"), "my-own-api"),
      ],
    },
  ];
}

// What the app sells, listed by the owner

const ITEM_TONE: Record<ListedRow["state"], Tone> = { sold: "good", stopped: "neutral", no_price: "warn" };
const keyOf = (row: ListedRow) => `${row.values.kind}-${row.values.itemId}`;
const kindText = (c: Content, kind: string, period: string | null) => c.t(kind === "course" ? "inapp.course" : kind === "bundle" ? "inapp.bundle" : period === "year" ? "inapp.yearly" : "inapp.monthly");

async function itemsOf(c: Content) {
  const [school, items, products] = await Promise.all([schoolOf(c), c.store.listStoreBillingItems(c.app.id), c.store.listStoreProducts(c.app.id)]);
  const currency = items[0]?.currency ?? school?.find((x) => x.currency)?.currency ?? products[0]?.currency ?? "TRY";
  return { school, currency, rows: listedRows(items, school, currency) };
}

const items: Collection = {
  id: "store-items",
  icon: "sell",
  group: "app",
  permission: "settings",
  modern: true,
  listed: false,
  has: listed,
  label: (c) => c.t("inapp.itemsTitle"),
  addLabel: (c) => c.t("inapp.addTitle"),
  empty: (c) => c.t("inapp.itemsEmpty"),
  head: async (c) => {
    const unread = !ownApi(c.app) && (await schoolOf(c)) === null;
    return [note(ownApi(c.app) ? c.t("inapp.itemsHintOwnApi") : c.t("inapp.itemsHintSchool", { platform: platformName(c.app) })), ...(unread ? [note(c.t("inapp.schoolUnread", { platform: platformName(c.app) }), "warn")] : [])];
  },
  list: async (c) => {
    if (!(await included(c))) return [];
    const { rows } = await itemsOf(c);
    return rows.map((row) => ({
      id: keyOf(row),
      title: row.values.title,
      subtitle: joined(c, [kindText(c, row.values.kind, row.values.period), row.values.itemId]),
      status: state(c.t(`inapp.itemStates.${row.state}`), ITEM_TONE[row.state]),
      meta: [row.sitePrice ? money(c, row.sitePrice, row.values.currency) : c.t("inapp.noPrice"), row.fromSchool && !row.listed ? platformName(c.app) : !ownApi(c.app) && c.t("inapp.fromList")],
    }));
  },
  detail: async (c, id) => {
    const row = (await itemsOf(c)).rows.find((r) => keyOf(r) === id);
    if (!row) return null;
    const v = row.values;
    return {
      title: v.title,
      subtitle: kindText(c, v.kind, v.period),
      status: state(c.t(`inapp.itemStates.${row.state}`), ITEM_TONE[row.state]),
      sections: [
        {
          title: null,
          facts: [
            fact(c.t("inapp.colId"), v.itemId, "code"),
            fact(c.t("inapp.colSitePrice"), row.sitePrice ? money(c, row.sitePrice, v.currency) : c.t("inapp.noPrice")),
            v.kind === "membership" ? fact(c.t("inapp.fieldCourses"), v.courseIds.join(", ")) : null,
            ownApi(c.app) ? null : fact(c.t("inapp.colFrom"), row.fromSchool && !row.listed ? platformName(c.app) : c.t("inapp.fromList")),
          ],
        },
      ],
      actions: [row.state === "stopped" ? { id: "sell", label: c.t("inapp.sellAgain"), tone: "primary" } : { id: "stop", label: c.t("inapp.stop"), tone: "danger" }],
    };
  },
  form: async (c, id) => {
    const { rows, currency } = await itemsOf(c);
    const row = id ? rows.find((r) => keyOf(r) === id) : null;
    if (id && !row) return null;
    const v = row?.values;
    const plan = { field: "kind", is: ["membership"] };
    const coursesField = field.text("courses", c.t("inapp.fieldCourses"), { required: true, hint: c.t("inapp.fieldCoursesHint"), ...(v ? {} : { when: plan }) });
    const currencies = [...new Set([...ITEM_CURRENCIES, v?.currency ?? currency])].map((value) => ({ value, label: value }));
    return {
      values: { ...(v ? {} : { kind: "course", item: "", period: "month" }), title: v?.title ?? "", price: v?.price ?? "", currency: v?.currency ?? currency, courses: v?.courseIds.join(", ") ?? "" },
      fields: [
        ...(v
          ? []
          : [
              field.select("kind", c.t("inapp.fieldKind"), [{ value: "course", label: c.t("inapp.kindCourse") }, { value: "membership", label: c.t("inapp.kindPlan") }]),
              field.text("item", c.t("inapp.fieldId"), { required: true, max: 64, hint: c.t("inapp.fieldIdHint") }),
            ]),
        field.text("title", c.t("inapp.fieldTitle"), { required: true, max: 200 }),
        field.decimal("price", c.t("inapp.fieldPrice"), { required: true }),
        field.select("currency", c.t("inapp.fieldCurrency"), currencies),
        ...(v ? [] : [field.select("period", c.t("inapp.fieldPeriod"), [{ value: "month", label: c.t("inapp.periodMonth") }, { value: "year", label: c.t("inapp.periodYear") }], { when: plan })]),
        ...(!v || v.kind === "membership" ? [coursesField] : []),
        ...(v?.kind === "membership" ? [field.info("fixed", c.t("inapp.periodFixed"))] : []),
      ],
    };
  },
  save: {
    action: saves(saveStoreItemAction),
    data: async (c, _sent, id, data) => {
      const row = id ? (await itemsOf(c)).rows.find((r) => keyOf(r) === id) : null;
      if (!row) return;
      // Its kind, ID and period stay, as in the dashboard's form.
      data.set("kind", row.values.kind);
      data.set("item", row.values.itemId);
      if (row.values.period) data.set("period", row.values.period);
    },
  },
  acts: {
    stop: { action: saves(setStoreItemActiveAction), data: (_c, id, _v, data) => which(id, "0", data) },
    sell: { action: saves(setStoreItemActiveAction), data: (_c, id, _v, data) => which(id, "1", data) },
  },
};

function which(id: string, active: string, data: FormData): void {
  const at = id.indexOf("-");
  data.set("kind", id.slice(0, at));
  data.set("item", id.slice(at + 1));
  data.set("active", active);
}

// The products in the two stores

const products: Collection = {
  id: "store-products",
  icon: "shopping_bag",
  group: "app",
  permission: "settings",
  modern: true,
  listed: false,
  has: sells,
  label: (c) => c.t("inapp.productsTitle"),
  empty: (c) => c.t("inapp.productsEmpty"),
  head: async (c) => [note(c.t("inapp.productsHint"))],
  list: async (c) => {
    if (!(await included(c))) return [];
    return (await productsOf(c)).map((p) => {
      const states = STORES.map((which) => [which, stateIn(c, p, which)] as const);
      const shown = states.find(([, s]) => s === "failed") ?? states.find(([, s]) => s === "waiting") ?? states.find(([, s]) => s !== "no_key") ?? states[0]!;
      return {
        id: p.productId,
        title: p.title,
        subtitle: joined(c, [kindText(c, p.kind, p.period), p.productId]),
        status: p.active ? state(c.t(`inapp.states.${shown[1]}`), TONE[shown[1]]) : state(c.t("inapp.stopped"), "neutral"),
        meta: [money(c, p.ownPrice ?? p.sitePrice, p.currency), ...states.map(([which, s]) => `${storeName(c, which)}: ${c.t(`inapp.states.${s}`)}`)],
      };
    });
  },
  detail: async (c, id) => {
    const p = (await included(c)) ? await c.store.getStoreProduct(c.app.id, id) : null;
    if (!p) return null;
    return {
      title: p.title,
      subtitle: kindText(c, p.kind, p.period),
      status: p.active ? null : state(c.t("inapp.stopped"), "neutral"),
      sections: [
        { title: null, facts: [fact(c.t("inapp.colId"), p.productId, "code"), fact(c.t("inapp.colSitePrice"), money(c, p.sitePrice, p.currency)), fact(c.t("inapp.colPrice"), money(c, p.ownPrice ?? p.sitePrice, p.currency))] },
        ...STORES.map((which): Section => {
          const s = stateIn(c, p, which);
          const sync = p[which];
          return {
            title: storeName(c, which),
            tone: TONE[s],
            text: [c.t(`inapp.states.${s}`), sync?.price && s !== "no_key" ? c.t("inapp.storePrice", { price: money(c, sync.price, p.currency) }) : null, s === "failed" && sync?.error ? c.t(storeErrorKey(sync.error, which)) : null].filter(Boolean).join("\n"),
          };
        }),
      ],
      actions: p.active ? [{ id: "price", label: c.t("inapp.ownPrice"), tone: "primary", fields: [field.decimal("price", c.t("inapp.ownPrice"), { unit: p.currency, hint: `${c.t("inapp.colSitePrice")}: ${p.sitePrice}. ${c.t("inapp.sitePriceHint")}` })], values: { price: p.ownPrice ?? "" } }] : [],
    };
  },
  acts: { price: { action: saves(saveStorePriceAction), data: (_c, id, _v, data) => data.set("product", id) } },
};

// What an own API was told of

const NOTICE_TONE: Record<ApiWebhook["status"], Tone> = { delivered: "good", failed: "bad", pending: "neutral" };
const noticeTitle = (c: Content, n: ApiWebhook) => filled(c.t(n.event === "purchase.revoked" ? "inapp.noticeRevoked" : "inapp.noticeCompleted"), { code: String(n.data?.event?.product_id ?? "") });

const notices: Collection = {
  id: "purchase-notices",
  icon: "send",
  group: "app",
  permission: "settings",
  modern: true,
  listed: false,
  has: ownApi,
  label: (c) => c.t("inapp.noticesTitle"),
  empty: (c) => c.t("inapp.noticesEmpty"),
  list: async (c) => (await noticesOf(c)).map((n) => ({ id: n.id, title: noticeTitle(c, n), subtitle: joined(c, [day(c, n.createdAt), c.t("inapp.noticeUser", { user: n.subject })]), status: state(c.k(webhookStateText(n)), NOTICE_TONE[n.status]), waiting: lost(n) })),
  detail: async (c, id) => {
    const n = (await noticesOf(c)).find((x) => x.id === id);
    if (!n) return null;
    return {
      title: noticeTitle(c, n),
      subtitle: joined(c, [day(c, n.createdAt), c.t("inapp.noticeUser", { user: n.subject })]),
      sections: [note(c.k(webhookStateText(n)), NOTICE_TONE[n.status])],
      actions: lost(n) ? [{ id: "again", label: c.t("signin.sendAgain"), tone: "primary" }] : [],
    };
  },
  acts: { again: { action: saves(resendPurchaseNoticeAction) } },
};

export const STORE: readonly Collection[] = [selling, items, products, notices];
