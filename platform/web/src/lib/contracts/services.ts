import { createHash } from "node:crypto";
import { newYearCopyFor } from "@/content/occasions";
import { getDashT } from "@/i18n/dashboard";
import { formatMessage, type Lang } from "@/i18n";
import { langOf } from "@/i18n/config";
import { newYearValues } from "@/site/occasions/new-year-offer";
import { appLabel } from "../app/label";
import { isLifetimeEnd } from "../billing/periods";
import { trialTime } from "../billing/plan-change";
import { formatAmount } from "../billing/prices";
import type { DataStore } from "../data/store";
import type { CatalogCurrency, Client, OccasionRecord } from "../data/types";
import { effectivePlans } from "../entitlements";
import { planFor } from "../marketing-lang";
import { isBundleOccasion, occasionCouponIds } from "../occasions";
import { occasionsOf } from "../occasions/store";
import { comparisonRowsFor } from "../plan-rows";
import { cleanLimitDefs, type Plan } from "../plans";
import { platformSetting } from "../settings/platform";
import type { YallaProduct } from "../yalla/types";
import { perTemplate } from "../yalla/templates";
import type { ContractFields } from "./types";

/**
 * 254 What an account really pays Yallapp for, read from its own data: each
 * app's plan with the period and the price of its latest payment (in the
 * currency it was paid in), the plan's features and limits as Admin › Plans
 * sets them, its paid add-ons, its Yalla LMS, theme and Exams, and a bundle
 * offer it paid with (New Year: the website by webek.org and WABEK
 * Business, with their terms and Yallapp's). Its automatic contract is made
 * from this, and a new version only when the key changes: a plain renewal
 * of the same plan and period keeps it.
 *
 * 317.13 A plan the team gave by hand (Admin › Clients: paid in cash, by a
 * transfer nobody recorded or on WhatsApp) counts as a paid one, without an
 * amount. An account that never signs with Yallapp has no services here
 * (`signsWithYallapp`).
 */

export interface AppService {
  /** Null: the license waits for the account's first app. */
  appId: string | null;
  appName: string | null;
  plan: Plan;
  /** 317.13 When the team gave the plan by hand, with no payment on the platform (then `months` and `amountCents` say nothing); null for a paid one. */
  givenAt: Date | null;
  /** The latest payment's period: months, 0 for life. */
  months: number;
  amountCents: number;
  currency: CatalogCurrency;
  /** Null: for life. */
  until: Date | null;
}

export interface AddonService {
  appId: string;
  appName: string;
  addonId: string;
  name: string;
  /** Null: paid once, for good. */
  until: Date | null;
}

export interface AccountServices {
  clientId: string;
  ownerName: string;
  ownerEmail: string;
  lang: Lang;
  apps: AppService[];
  addons: AddonService[];
  yalla: { product: YallaProduct; until: Date | null }[];
  offer: { occasion: OccasionRecord; couponId: string; code: string; lifetime: boolean } | null;
}

/**
 * 317.13 Whether an account has a contract with Yallapp at all. Not an
 * agency's client (they buy from the agency and may never hear of Yallapp),
 * not the demo account, and not one the team marked "Not needed" (a free or
 * a test account).
 */
export function signsWithYallapp(client: Pick<Client, "id" | "agencyId" | "contractChoice">, demoId: string | null): boolean {
  return !client.agencyId && client.contractChoice !== "not_needed" && client.id !== demoId;
}

/** The demo account's id, null before there is one. */
export async function demoAccountId(store: DataStore): Promise<string | null> {
  return (await platformSetting(store, "demo"))?.value.clientId ?? null;
}

/** The account's services now; null when it has no plan running, or no contract with Yallapp (no automatic contract). */
export async function accountServices(store: DataStore, clientId: string, now: Date): Promise<AccountServices | null> {
  const client = await store.getClientById(clientId);
  const owner = client ? await store.getUserById(client.userId) : null;
  if (!client || !owner || !signsWithYallapp(client, await demoAccountId(store))) return null;
  const [licenses, apps, payments, addons, entitlements, uses] = await Promise.all([
    store.listLicensesByClient(clientId),
    store.listAppsByClient(clientId),
    // 291.11 Also the ones our team deleted from its lists: the app keeps what they paid for, so nothing new is sent to sign.
    store.listPlanPayments({ clientId, status: "paid", deleted: "with", limit: 1000 }),
    store.listAppAddons({ clientId, limit: 500 }),
    store.listYallaEntitlements({ clientId }),
    store.listCouponRedemptions({ clientId, deleted: "with" }),
  ]);
  // Not what an agency paid for it before it left the agency: that price was never the client's to see.
  const planPayments = payments.filter((p) => (p.purpose ?? "plan") === "plan" && p.plan && !p.agencyId).sort((a, b) => (b.paidAt?.getTime() ?? 0) - (a.paidAt?.getTime() ?? 0));
  const appName = (id: string | null) => (id ? appLabel(apps.find((a) => a.id === id)) : null);
  const appServices: AppService[] = [];
  for (const license of licenses) {
    if (license.expiresAt.getTime() <= now.getTime()) continue;
    // Paid: a confirmed payment for this app's plan (by card, a coupon or a bank transfer). 317.13 None: the team gave it by hand.
    const last = planPayments.find((p) => p.appId === license.appId);
    // 320 Its free trial: the contract goes with the first charge. A plan our team gave past the trial counts as one given by hand.
    const trial = last ? trialTime(last) : null;
    if (trial && license.expiresAt.getTime() <= trial.until.getTime()) continue;
    const paid = trial ? undefined : last;
    if (!paid && client.status !== "active") continue;
    appServices.push({
      appId: license.appId,
      appName: appName(license.appId),
      plan: license.plan,
      givenAt: paid ? null : license.createdAt,
      months: paid?.months ?? 0,
      amountCents: paid?.amountCents ?? 0,
      currency: paid?.currency ?? "USD",
      until: isLifetimeEnd(license.expiresAt) ? null : license.expiresAt,
    });
  }
  if (!appServices.length) return null;
  const addonServices: AddonService[] = addons
    .filter((a) => a.status === "active" && a.paymentId !== null && (a.activeUntil === null || a.activeUntil.getTime() > now.getTime()))
    .map((a) => ({ appId: a.appId, appName: appName(a.appId) ?? "", addonId: a.addonId, name: a.name, until: a.activeUntil && !isLifetimeEnd(a.activeUntil) ? a.activeUntil : null }));
  const yalla = entitlements.filter((e) => e.activeUntil.getTime() > now.getTime()).map((e) => ({ product: e.product, until: isLifetimeEnd(e.activeUntil) ? null : e.activeUntil }));
  let offer: AccountServices["offer"] = null;
  const redeemed = uses.filter((u) => u.status === "redeemed");
  if (redeemed.length) {
    const occasions = (await occasionsOf(store)).filter(isBundleOccasion);
    for (const use of redeemed) {
      const occasion = occasions.find((o) => occasionCouponIds(o).includes(use.couponId));
      if (occasion) {
        offer = { occasion, couponId: use.couponId, code: use.code, lifetime: use.couponId === occasion.lifetimeCouponId };
        break;
      }
    }
  }
  return { clientId, ownerName: owner.name, ownerEmail: owner.email.toLowerCase(), lang: langOf(owner.language), apps: appServices, addons: addonServices, yalla, offer };
}

/**
 * What makes a new version: the plans and their periods, the add-ons, the
 * Yalla products and the offer. Not the dates or the prices: a renewal of
 * the same plan and period changes nothing. 317.13 A plan given by hand has
 * no period to change: only the plan counts.
 */
export function servicesKey(s: Pick<AccountServices, "apps" | "addons" | "yalla" | "offer">): string {
  const key = {
    apps: s.apps.map((a) => `${a.appId ?? "first"}:${a.plan}:${a.givenAt ? "given" : a.months}`).sort(),
    addons: s.addons.map((a) => `${a.appId}:${a.addonId}`).sort(),
    yalla: [...new Set(s.yalla.map((y) => y.product))].sort(),
    offer: s.offer?.couponId ?? null,
  };
  return createHash("sha256").update(JSON.stringify(key)).digest("hex");
}

const day = (d: Date) => d.toISOString().slice(0, 10);

/** The contract's fields in the account's language, from its services (and the team's note). */
export async function servicesFields(store: DataStore, s: AccountServices, note: string | null): Promise<ContractFields> {
  const lang = s.lang;
  const t = getDashT(lang);
  const list = lang === "ar" ? "، " : ", ";
  const [plans, extras] = await Promise.all([effectivePlans(store), platformSetting(store, "planExtras")]);
  const limitDefs = cleanLimitDefs(extras?.value);
  const app = (a: { appName: string | null }) => a.appName ?? t("contracts.auto.firstApp");
  const until = (d: Date | null) => (d ? t("contracts.auto.until", { date: day(d) }) : t("contracts.auto.forLife"));
  const period = (months: number) => (months === 0 ? t("contracts.auto.forLife") : t("contracts.auto.months", { months }));
  const details: string[] = [];
  for (const a of s.apps) {
    const info = planFor(lang, plans[a.plan]);
    details.push(t("contracts.auto.appPlan", { app: app(a), plan: info.name }));
    // The plan's features and limits as Admin › Plans sets them (the pricing page's table, in the language).
    const rows = comparisonRowsFor(lang, plans, [info], limitDefs)
      .map((row) => ({ label: row.label, value: row.values[a.plan] }))
      .filter((row) => row.value !== false && row.value !== undefined && row.value !== null && row.value !== "")
      .map((row) => (row.value === true ? row.label : `${row.label}: ${String(row.value)}`));
    if (rows.length) details.push(t("contracts.auto.includes", { app: app(a), items: rows.join(list) }));
  }
  for (const a of s.addons) details.push(t("contracts.auto.addon", { app: a.appName, name: a.name, until: a.until ? until(a.until) : t("contracts.auto.once") }));
  const productName = { yalla_lms: t("yalla.lmsName"), yalla_theme: t("yalla.themeName"), yalla_exams: t("yalla.examsName"), yalla_seasons: t("yalla.seasonsName"), yalla_editor: t("yalla.editorName"), yalla_store: t("yalla.storeName"), ...perTemplate((x) => x.name) } as const;
  for (const y of s.yalla) details.push(t("contracts.auto.yalla", { product: productName[y.product], until: until(y.until) }));
  if (note?.trim()) details.push(t("contracts.auto.note", { note: note.trim() }));

  const ours: string[] = [];
  const theirs: string[] = [];
  if (s.offer && s.offer.occasion.template === "new_year") {
    // The bundle's extras with their terms as the offer's page states them: webek.org's, WABEK's and Yallapp's.
    const copy = newYearCopyFor(lang, s.offer.lifetime ? "lifetime" : "12");
    const planName = s.offer.occasion.plan ? planFor(lang, plans[s.offer.occasion.plan]).name : "Business";
    const values = newYearValues(lang, s.offer.occasion, planName);
    const fill = (text: string) => formatMessage(lang, text, values);
    ours.push(t("contracts.auto.offer", { offer: s.offer.occasion.name, code: s.offer.code }));
    ours.push(t("contracts.auto.website", { items: copy.website.groups.flatMap((g) => g.items).map(fill).join(list) }));
    ours.push(t("contracts.auto.wabek", { items: copy.wabek.groups.flatMap((g) => g.items).map(fill).join(list) }));
    theirs.push(t("contracts.auto.webekTerms", { text: [copy.website.delivery, copy.website.contact, copy.website.renewal].map(fill).join(" ") }));
    theirs.push(t("contracts.auto.wabekTerms", { text: fill(copy.wabek.period) }));
    for (const term of copy.terms.items) theirs.push(t("contracts.auto.offerTerms", { text: fill(term) }));
  }
  return {
    client_company: s.ownerName,
    service: t("contracts.auto.service"),
    service_details: details.join("\n"),
    price: s.apps.map((a) => (a.givenAt ? t("contracts.auto.priceGiven", { app: app(a) }) : t("contracts.auto.price", { app: app(a), amount: formatAmount(a.amountCents, a.currency), period: period(a.months) }))).join("\n"),
    period: s.apps.map((a) => (a.givenAt ? t("contracts.auto.periodGiven", { app: app(a), until: until(a.until) }) : t("contracts.auto.period", { app: app(a), period: period(a.months), until: until(a.until) }))).join("\n"),
    our_duties: ours.join("\n"),
    client_duties: theirs.join("\n"),
  };
}
