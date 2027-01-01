import type { AppStanding } from "../../../admin/client-page";
import type { ClientGroupId } from "../../../admin/command-centre";
import { appTypeName } from "../../../app/kinds";
import { isLifetimeEnd } from "../../../billing/periods";
import { scheduledPlan, currentPlanId } from "../../../billing/plan-change";
import type { AccountManagerCallStatus, App, Client, License, PlanPayment, User } from "../../../data/types";
import type { FormState } from "../../../forms";
import type { AccountState } from "../../../license/status";
import { count, day, joined } from "../../../owner/content/build";
import { redirectedTo } from "../../../owner/content/run";
import type { Runs, Status } from "../../../owner/content/types";
import { planName, type Plan, type PlanInfo } from "../../../plans";
import { yallaItemName } from "../../../yalla/types";
import type { StaffContext } from "../../api/http";
import { money, status, word, type Words } from "../build";
import type { AdminContent } from "../types";
import { LANG_INFO } from "@/i18n/config";

/** 326 What the pages of Admin › Clients share on the phone: their words, and how an action of theirs says what it did. */

export const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const ACCOUNT: Words = {
  pending: ["Pending activation", "ينتظر التفعيل", "Etkinleştirme bekliyor"],
  active: ["Active", "نشط", "Etkin"],
  expired: ["Expired", "منتهٍ", "Süresi doldu"],
  suspended: ["Suspended", "موقوف", "Askıda"],
};
export const accountStatus = (c: AdminContent, state: AccountState): Status => status(word(c, ACCOUNT, state), state === "active" ? "success" : state === "pending" ? "warn" : "danger");

export const GROUPS: Record<ClientGroupId, { words: readonly [string, string, string]; badge: string }> = {
  waiting: { words: ["Waiting to activate", "بانتظار التفعيل", "Etkinleştirme bekleyenler"], badge: "info" },
  renew: { words: ["Renew soon", "يقترب تجديدهم", "Yakında yenilenecek"], badge: "warn" },
  expired: { words: ["Expired", "انتهت باقاتهم", "Süresi dolanlar"], badge: "danger" },
  suspended: { words: ["Suspended", "موقوفون", "Askıya alınanlar"], badge: "neutral" },
  live: { words: ["Live and healthy", "يعملون بشكل جيد", "Yayında ve sorunsuz"], badge: "success" },
};

const STANDING: Record<AppStanding, { words: readonly [string, string, string]; badge: string }> = {
  suspended: { words: ["Suspended", "موقوف", "Askıda"], badge: "neutral" },
  "needs-you": { words: ["Needs you", "يحتاج إليك", "İlgilenmen gerekiyor"], badge: "danger" },
  expired: { words: ["Expired", "انتهت باقته", "Süresi doldu"], badge: "danger" },
  building: { words: ["Building", "قيد البناء", "Derleniyor"], badge: "info" },
  moved: { words: ["Moved", "انتقل", "Taşındı"], badge: "neutral" },
  "no-plan": { words: ["No plan yet", "بلا باقة حتى الآن", "Henüz planı yok"], badge: "neutral" },
  live: { words: ["Live", "يعمل", "Yayında"], badge: "success" },
};
export const standing = (c: AdminContent, s: AppStanding): Status => status(c.w(...STANDING[s].words), STANDING[s].badge);

export const CALLS: Record<AccountManagerCallStatus, { words: readonly [string, string, string]; badge: string }> = {
  requested: { words: ["Asked for", "مطلوبة", "İstendi"], badge: "warn" },
  confirmed: { words: ["Confirmed", "مؤكدة", "Onaylandı"], badge: "success" },
  moved: { words: ["Moved", "تغيّر موعدها", "Ertelendi"], badge: "info" },
  cancelled: { words: ["Cancelled", "ملغاة", "İptal edildi"], badge: "neutral" },
};
export const callStatus = (c: AdminContent, s: AccountManagerCallStatus): Status => status(c.w(...CALLS[s].words), CALLS[s].badge);

const intl = (c: AdminContent) => LANG_INFO[c.lang].intl;
/** "5 days", in the plural the language asks for. */
export const days = (c: AdminContent, n: number): string => new Intl.NumberFormat(intl(c), { style: "unit", unit: "day", unitDisplay: "long" }).format(n);
/** "3 hours ago", "yesterday". */
export function ago(c: AdminContent, at: Date): string {
  const ms = Math.max(0, c.now.getTime() - at.getTime());
  const hours = Math.floor(ms / 3_600_000);
  if (hours < 1) return c.w("just now", "الآن", "az önce");
  const past = new Intl.RelativeTimeFormat(intl(c), { numeric: "always" });
  return hours < 24 ? past.format(-hours, "hour") : past.format(-Math.floor(ms / 86_400_000), "day");
}
/** "3 apps": Arabic has its own words for one, two, a few and many. */
export function several(c: AdminContent, n: number, en: readonly [one: string, other: string], ar: readonly [one: string, two: string, few: string, many: string], tr: string): string {
  const few = n % 100 >= 3 && n % 100 <= 10;
  return c.w(`${count(c, n)} ${n === 1 ? en[0] : en[1]}`, n === 1 ? ar[0] : n === 2 ? ar[1] : `${count(c, n)} ${few || n === 0 ? ar[2] : ar[3]}`, `${count(c, n)} ${tr}`);
}
export const apps = (c: AdminContent, n: number): string => several(c, n, ["app", "apps"], ["تطبيق واحد", "تطبيقان", "تطبيقات", "تطبيقًا"], "uygulama");

/** Amounts by currency, never added together: "$6,120 · E£12,000". */
export function sums(c: AdminContent, cents: Record<string, number>, main: string | null = null): string {
  const keys = Object.keys(cents).filter((k) => cents[k]! > 0);
  return joined(
    c,
    keys.sort((a, b) => (a === main ? -1 : b === main ? 1 : a.localeCompare(b))).map((k) => money(c, cents[k]!, k)),
  );
}

export const hostOf = (url: string): string => {
  try {
    return new URL(url).host.replace(/^www\./, "");
  } catch {
    return url;
  }
};
export const webAddress = (url: string): string => (/^https?:\/\//i.test(url) ? url : `https://${url}`);

export function country(c: AdminContent, code: string | null | undefined): string {
  if (!code) return c.w("Country not set", "الدولة غير محددة", "Ülke belirtilmedi");
  try {
    return new Intl.DisplayNames([c.lang], { type: "region" }).of(code.toUpperCase()) ?? code;
  } catch {
    return code;
  }
}

export const appType = (c: AdminContent, app: App): string => joined(c, [c.k(appTypeName(app)), app.section === "studio" && "Yallapp Studio"]);
/** "Untitled app" until it has a name. */
export const appName = (c: AdminContent, app: { appName?: string | null } | null | undefined): string => app?.appName?.trim() || c.w("Untitled app", "تطبيق بلا اسم", "Adsız uygulama");
export const notSet = (c: AdminContent) => c.w("Not set", "غير محدد", "Belirtilmedi");
export const none = (c: AdminContent) => c.w("None", "لا يوجد", "Yok");

export const until = (c: AdminContent, at: Date): string => (isLifetimeEnd(at) ? c.w("for life", "مدى الحياة", "ömür boyu") : c.w(`until ${day(c, at)}`, `حتى ${day(c, at)}`, `${day(c, at)} tarihine kadar`));
/** "Growth until 5 Jan 2027, then Pro". */
export function planLine(c: AdminContent, license: License | null, plans: Record<Plan, PlanInfo>): string {
  if (!license) return c.w("Not activated", "غير مفعّل", "Etkinleştirilmedi");
  const next = scheduledPlan(license, c.now);
  const now = `${planName(currentPlanId(license, c.now), plans)} ${until(c, license.expiresAt)}`;
  return next ? c.w(`${now}, then ${plans[next.plan].name}`, `${now}، ثم ${plans[next.plan].name}`, `${now}, sonra ${plans[next.plan].name}`) : now;
}

export const PERIODS: Words = {
  once: ["One-time", "مرة واحدة", "Tek seferlik"],
  "1": ["1 month", "شهر", "1 ay"],
  "6": ["6 months", "6 أشهر", "6 ay"],
  "12": ["1 year", "سنة", "1 yıl"],
  "24": ["2 years", "سنتان", "2 yıl"],
  "36": ["3 years", "3 سنوات", "3 yıl"],
  "0": ["Lifetime", "مدى الحياة", "Ömür boyu"],
  lifetime: ["Lifetime", "مدى الحياة", "Ömür boyu"],
};

/** What a payment paid for, as the website's `paymentWhat` says it. */
export function paidFor(c: AdminContent, p: PlanPayment, plans: Record<Plan, PlanInfo>): string {
  const packs = (p.storagePacks ?? []).map((x) => `+${x.gb} GB`).join(", ");
  const storage = c.w(`storage ${packs}`, `مساحة تخزين ${packs}`, `depolama ${packs}`);
  const period = word(c, PERIODS, String(p.months));
  if (p.purpose === "storage") return storage;
  if (p.purpose === "yalla" && p.yalla) return joined(c, [yallaItemName(p.yalla.item, p.yalla.products), period]);
  if (p.purpose === "addon" && p.addon) return joined(c, [c.w(`Add-on ${p.addon.name}`, `إضافة ${p.addon.name}`, `Ek hizmet ${p.addon.name}`), word(c, PERIODS, p.addon.billing)]);
  if (p.purpose === "topup") return c.w("Agency balance top-up", "شحن رصيد الوكالة", "Ajans bakiyesi yükleme");
  return joined(c, [
    p.plan ? planName(p.plan, plans) : c.w("Plan", "باقة", "Plan"),
    period,
    p.trialDays ? c.w(`free trial, ${days(c, p.trialDays)}`, `تجربة مجانية، ${days(c, p.trialDays)}`, `ücretsiz deneme, ${days(c, p.trialDays)}`) : null,
    !p.trialDays && packs && storage,
  ]);
}

/** The client and who owns them, or null. */
export async function clientOf(c: AdminContent, id: string | null | undefined): Promise<{ client: Client; user: User } | null> {
  const client = id && UUID.test(id) ? await c.store.getClientById(id) : null;
  const user = client ? await c.store.getUserById(client.userId) : null;
  return client && user ? { client, user } : null;
}

/** An app with its client and owner, or null. */
export async function appOf(c: AdminContent, id: string | null | undefined): Promise<{ app: App; client: Client; user: User } | null> {
  const app = id && UUID.test(id) ? await c.store.getAppById(id) : null;
  const owner = app ? await clientOf(c, app.clientId) : null;
  return app && owner ? { app, ...owner } : null;
}

/** What a page's forms have hidden for an app: whose it is, which one, and the page it goes back to. */
export async function forApp(c: AdminContent, appId: string | null, form: FormData): Promise<void> {
  const found = await appOf(c, appId);
  form.delete("id");
  form.delete("parent");
  form.set("clientId", found?.client.id ?? "");
  form.set("appId", found?.app.id ?? "");
  form.set("from", "app");
}
export function forClient(clientId: string, form: FormData): void {
  form.delete("id");
  form.delete("parent");
  form.set("clientId", clientId);
  form.set("from", "client");
}

type Told = { ok: boolean; text: string } | null;
/**
 * An action that goes back to its page with what it did in the address
 * (`?done=…`): the same words said on the phone, or as a refusal when it
 * did nothing. What `tell` doesn't know goes on as it was.
 */
export const told =
  (action: Runs<StaffContext>, tell: (query: URLSearchParams, who: StaffContext) => Told | Promise<Told>): Runs<StaffContext> =>
  async (data, who): Promise<FormState | void> => {
    try {
      return await action(data, who);
    } catch (error) {
      const to = redirectedTo(error);
      if (to === null || !to.startsWith("/admin/") || /[?&]denied=/.test(to)) throw error;
      const said = await tell(new URL(to, "https://yallapp.test").searchParams, who);
      if (!said) throw error;
      return said.ok ? { ok: true, message: said.text } : { message: said.text };
    }
  };

/** Whether the list itself is asked for, and not one of its entries. */
export const onList = (c: AdminContent, collection: string): boolean => c.staff.req.path.at(-1) === collection;
