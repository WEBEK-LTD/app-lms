import type { PeriodMonths } from "../billing/periods";
import type { Plan } from "../plans";
import type { AnalyticsMetric } from "../analytics/types";
import type { MailEventKind, MailRecipientStatus } from "../mailing/types";
import type {
  AppSection,
  AppTemplate,
  AppType,
  AppVertical,
  BuildPlatform,
  BuildStages,
  BuildStatus,
  BuildVariant,
  CatalogCurrency,
  CatalogOrderStatus,
  ClientStatus,
  KeptBillingRecord,
  OwnerNoticeKind,
  PaymentProviderId,
  PlanPayment,
  PlanPaymentMethod,
  PlanPaymentPurpose,
  PlanPaymentStatus,
  ProductDay,
  PublishingMode,
  PublishingStatus,
  PublishingStore,
} from "./types";

/**
 * 300 What the business half of Admin › Analytics reads (lib/admin/business):
 * rows with only the columns its sums need, and totals the database adds up
 * itself. A function has one database connection, so a page asks for a few
 * small answers instead of every app, build and payment whole. None of them
 * holds a key, a token, an email or a phone number.
 */

/** A payment to Yallapp: every one paid, and the ones started and not paid since a day. */
export interface PaymentFact {
  id: string;
  clientId: string;
  appId: string | null;
  /** The agency that paid it, for its client or for its own balance. */
  agencyId: string | null;
  purpose: PlanPaymentPurpose;
  plan: Plan | null;
  months: PeriodMonths;
  amountCents: number;
  currency: CatalogCurrency;
  status: PlanPaymentStatus;
  createdAt: Date;
  paidAt: Date | null;
  provider: PaymentProviderId;
  method: PlanPaymentMethod;
  /** Set on a renewal the gateway charged on its own. */
  renewalOf: string | null;
  /** The add-on's name when it paid for one. */
  item: string | null;
  /** 320 The free days it started, paid with nothing: no sale. Null for every other payment. */
  trialDays: number | null;
  /** The country of an account that was deleted since: its paid payments are kept, its account isn't. Null for the others. */
  kept: { country: string | null } | null;
}

export interface ClientFact {
  id: string;
  name: string;
  country: string | null;
  status: ClientStatus;
  agencyId: string | null;
  createdAt: Date;
  /** The dashboard's language; null until they choose one. */
  language: string | null;
  lastSignInAt: Date | null;
}

/** 78.2 A day's snapshot (`product_days`) without the ids of the accounts with a plan running. */
export type ProductDayCounts = Omit<ProductDay, "activeClientIds">;

export interface AppFact {
  id: string;
  clientId: string;
  name: string;
  appType: AppType;
  vertical: AppVertical | null;
  section: AppSection;
  /** What it runs on, as Admin › Switches names it: the connector's platform or kind, else the backend. */
  website: string;
  template: AppTemplate;
  design: string | null;
  publishingMode: PublishingMode | null;
  demo: boolean;
  createdAt: Date;
}

export interface BuildFact {
  id: string;
  clientId: string;
  appId: string;
  variant: BuildVariant;
  status: BuildStatus;
  stages: BuildStages;
  autoPublish: boolean;
  /** Started because Yallapp's own app changed. */
  byRelease: boolean;
  /** Built again as an earlier build was. */
  rebuild: boolean;
  /** Only this platform's app. */
  only: BuildPlatform | null;
  /** The diagnosis' code and stage, when there is one. */
  failure: { code: string; stage: string | null } | null;
  createdAt: Date;
  startedAt: Date | null;
  finishedAt: Date | null;
}

export interface PublishingFact {
  appId: string;
  clientId: string;
  mode: PublishingMode;
  requestedAt: Date | null;
  stores: Partial<Record<PublishingStore, { status: PublishingStatus; updatedAt: Date | null }>>;
}

/** Yallapp's commission on one marketplace order. */
export interface CommissionFact {
  appId: string;
  commissionCents: number;
  totalCents: number;
  currency: CatalogCurrency;
  status: CatalogOrderStatus;
  paidAt: Date;
}

/** Totals of the apps' daily numbers (`analytics_daily`) over several apps. */
export interface UsageQuery {
  appIds: string[];
  /** YYYY-MM-DD, both included; each app's own days (its time zone's). */
  from: string;
  to: string;
  metrics: AnalyticsMetric[];
}
export interface UsageByDay {
  day: string;
  metric: AnalyticsMetric;
  value: number;
}
export interface UsageByKey {
  metric: AnalyticsMetric;
  key: string;
  label: string | null;
  value: number;
  /** How many apps have it. */
  apps: number;
}
export interface UsageByApp {
  appId: string;
  metric: AnalyticsMetric;
  value: number;
}

/** App runs counted for the crash-free share, added up by day or by app. */
export interface CrashRuns {
  key: string;
  sessions: number;
  crashed: number;
}

/** Emails of campaigns by the hour (UTC) they left or were opened, clicked…: hours turn into the team's days without loading every row. */
export interface MailHour {
  campaignId: string;
  /** The hour's start. */
  at: Date;
  count: number;
}
export interface MailTotals {
  /** Each campaign's recipients by how their email went. */
  recipients: { campaignId: string; status: MailRecipientStatus; count: number }[];
  /** Each campaign's opens, clicks…: how many times, and how many people. */
  events: { campaignId: string; kind: MailEventKind; count: number; people: number }[];
}

/** The emails about an app's plan, limits and errors, by kind and the hour (UTC) they left. */
export interface NoticeMailHour {
  kind: OwnerNoticeKind;
  at: Date;
  count: number;
}

/** A plan payment as the sums read it: what isn't written on it means a plan, a card, iyzico (the first gateway). */
export function paymentFact(p: Pick<PlanPayment, "id" | "clientId" | "appId" | "agencyId" | "purpose" | "plan" | "months" | "amountCents" | "currency" | "status" | "createdAt" | "paidAt" | "paymentProvider" | "method" | "renewalOf" | "addon" | "trialDays">): PaymentFact {
  return {
    id: p.id,
    clientId: p.clientId,
    appId: p.appId,
    agencyId: p.agencyId ?? null,
    purpose: p.purpose ?? "plan",
    plan: p.plan,
    months: p.months,
    amountCents: p.amountCents,
    currency: p.currency,
    status: p.status,
    createdAt: p.createdAt,
    paidAt: p.paidAt,
    provider: p.paymentProvider ?? "iyzico",
    method: p.method ?? "card",
    renewalOf: p.renewalOf ?? null,
    item: p.addon?.name ?? null,
    trialDays: p.trialDays ?? null,
    kept: null,
  };
}

/** A deleted account's kept payment as one of the same rows; null for a test payment our team had deleted. */
export function keptPaymentFact(r: Pick<KeptBillingRecord, "id" | "clientId" | "appId" | "buyerCountry" | "amountCents" | "currency" | "status" | "paidAt" | "keptAt" | "details">): PaymentFact | null {
  const was = r.details.payment as Partial<Record<keyof PlanPayment, unknown>>;
  if (was.deletedAt) return null;
  const text = (value: unknown) => (typeof value === "string" && value ? value : null);
  const at = (value: unknown) => {
    const date = typeof value === "string" || value instanceof Date ? new Date(value) : null;
    return date && !Number.isNaN(date.getTime()) ? date : null;
  };
  const addon = was.addon as PlanPayment["addon"] | undefined;
  return {
    ...paymentFact({
      id: r.id,
      clientId: r.clientId,
      appId: r.appId,
      agencyId: text(was.agencyId),
      purpose: text(was.purpose) as PlanPaymentPurpose | null,
      plan: text(was.plan) as Plan | null,
      months: (typeof was.months === "number" ? was.months : 1) as PeriodMonths,
      amountCents: r.amountCents,
      currency: r.currency,
      status: r.status,
      createdAt: at(was.createdAt) ?? r.paidAt ?? r.keptAt,
      paidAt: r.paidAt,
      paymentProvider: text(was.paymentProvider) as PaymentProviderId | null,
      method: text(was.method) as PlanPaymentMethod | null,
      renewalOf: text(was.renewalOf),
      addon: addon ?? null,
      // 320 A trial paid nothing, so none is kept (lib/account/purge.ts).
      trialDays: null,
    }),
    kept: { country: r.buyerCountry },
  };
}
