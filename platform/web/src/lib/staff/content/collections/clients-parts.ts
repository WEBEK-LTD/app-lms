import { cancelAddonAction, grantAddonAction } from "@/app/actions/admin-addons";
import { paymentGivenAction, renewalStoppedAction, stopRenewalAction } from "@/app/actions/admin-payments";
import { deliveryNote, RENEWAL_ANSWERS, renewalAnswer, SUBSCRIPTION_TONE, subscriptionState, type SubscriptionState } from "@/app/admin/payments/labels";
import { addonsOf, addonText } from "../../../addons/catalog";
import { addonRetired, addonRunning } from "../../../addons/rules";
import { ADDON_BILLINGS, type AddonTaskStatus, type AppAddon } from "../../../addons/types";
import { auditActionLabel } from "../../../admin/audit-actions";
import { buildTimeline, type TimelineItem } from "../../../admin/timeline";
import { callRows } from "../../../admin/calls";
import { stillRenews } from "../../../billing/subscriptions";
import type { App, AppErrorSource, PlanPayment, PlanPaymentStatus, YallappSubscription } from "../../../data/types";
import { count, day, dayTime, fact, field, joined } from "../../../owner/content/build";
import type { Action, Form, Status } from "../../../owner/content/types";
import { PROVIDER_NAME } from "../../../payments/provider";
import { planName } from "../../../plans";
import { planReceiptPdf } from "../../../receipts/service";
import { getPlans, platformSetting } from "../../../settings/platform";
import { AREA_NAMES, isTeamArea } from "../../../team/permissions";
import { APP_ERROR_DAYS, APP_ERROR_SOURCE_LABEL } from "../../../watch/app-errors";
import { choices, money, status, word, type Words } from "../build";
import { sayer } from "../says";
import type { AdminCollection, AdminContent } from "../types";
import { appName, callStatus, none, paidFor, PERIODS, several, told, until, UUID } from "./clients-kit";
import { TIMELINE_SAYS } from "./clients-says";
import { auditId } from "./home-audit";
import { auditAction } from "./home-audit-words";

/** 326 The tabs of a client's page that are lists: payments, renewals, add-ons, the timeline, the team's changes, errors, their team and their calls. */

const ofClient = { group: "clients", permission: "view", parent: "clients", modern: true } as const;

/** The client's apps by ID; `some` is whether there are several to tell apart. */
async function namesOf(c: AdminContent, clientId: string): Promise<{ apps: App[]; several: boolean; of: (appId: string | null, before?: boolean) => string }> {
  const apps = await c.store.listAppsByClient(clientId);
  const names = new Map(apps.map((a) => [a.id, appName(c, a)]));
  return { apps, several: apps.length > 1, of: (appId, before) => (appId ? (names.get(appId) ?? c.w("Deleted app", "تطبيق محذوف", "Silinmiş uygulama")) : before ? c.w("Before the first app", "قبل أول تطبيق", "İlk uygulamadan önce") : c.w("The account", "الحساب", "Hesap")) };
}
const toApp = (apps: readonly App[], appId: string | null, clientId: string) => (appId && apps.some((a) => a.id === appId) ? { collection: "client-apps", item: appId, parent: clientId } : undefined);

/* ------------------------------------------------------------ payments */

const PAYMENT: Words = { pending: ["Not completed", "لم تكتمل", "Tamamlanmadı"], paid: ["Paid", "مدفوعة", "Ödendi"], failed: ["Failed", "فشلت", "Başarısız"] };
const PAYMENT_BADGE: Record<PlanPaymentStatus, string> = { pending: "warn", paid: "success", failed: "danger" };
function paymentStatus(c: AdminContent, p: PlanPayment): Status {
  if (deliveryNote(p, c.now)) return status(c.w("Paid, not delivered yet", "مدفوعة ولم تُسلَّم بعد", "Ödendi, henüz teslim edilmedi"), "danger");
  if (p.trialDays && p.status === "paid") return status(c.w("Trial", "تجريبية", "Deneme"), "info");
  return status(word(c, PAYMENT, p.status), PAYMENT_BADGE[p.status]);
}

const payments: AdminCollection = {
  ...ofClient,
  id: "client-payments",
  icon: "payments",
  change: "payments.manage",
  label: (c) => c.w("Payments", "المدفوعات", "Ödemeler"),
  empty: (c) => c.w("No payments.", "لا توجد مدفوعات.", "Ödeme yok."),
  head: async (c) => [{ title: null, facts: [{ label: c.w("Invoices", "الفواتير", "Faturalar"), value: c.w("Open all invoices", "فتح كل الفواتير", "Tüm faturaları aç"), to: { collection: "invoices" } }] }],
  list: async (c) => {
    if (!c.parent) return [];
    const [list, plans, names] = await Promise.all([c.store.listPlanPayments({ clientId: c.parent, limit: 500 }), getPlans(c.store), namesOf(c, c.parent)]);
    return list.map((p) => ({
      id: p.id,
      title: money(c, p.amountCents, p.currency),
      subtitle: paidFor(c, p, plans),
      status: paymentStatus(c, p),
      meta: [
        dayTime(c, p.paidAt ?? p.createdAt),
        names.several && names.of(p.appId, true),
        p.method === "bank_transfer" && c.w(`Bank transfer${p.bankReference ? ` (${p.bankReference})` : ""}`, `تحويل بنكي${p.bankReference ? ` (${p.bankReference})` : ""}`, `Banka havalesi${p.bankReference ? ` (${p.bankReference})` : ""}`),
        p.renewalOf && c.w("Renewed on its own", "تجدّدت تلقائيًا", "Kendiliğinden yenilendi"),
      ],
    }));
  },
  detail: async (c, id) => {
    const p = UUID.test(id) ? (await c.store.listPlanPayments({ id, limit: 1 })).find((x) => x.id === id) : undefined;
    if (!p || (c.parent && p.clientId !== c.parent)) return null;
    const [plans, names] = await Promise.all([getPlans(c.store), namesOf(c, p.clientId)]);
    const note = deliveryNote(p, c.now);
    return {
      title: money(c, p.amountCents, p.currency),
      subtitle: paidFor(c, p, plans),
      status: paymentStatus(c, p),
      sections: [
        ...(note ? [{ title: null, tone: "bad" as const, text: c.k(note) }] : []),
        {
          title: null,
          facts: [
            fact(c.w("What for", "مقابل", "Ne için"), paidFor(c, p, plans)),
            fact(p.paidAt ? c.w("Paid", "تاريخ الدفع", "Ödeme tarihi") : c.w("Started", "تاريخ البدء", "Başlangıç"), dayTime(c, p.paidAt ?? p.createdAt)),
            { label: c.w("App", "التطبيق", "Uygulama"), value: names.of(p.appId, true), to: toApp(names.apps, p.appId, p.clientId) },
            p.method === "bank_transfer"
              ? fact(c.w("Method", "طريقة الدفع", "Yöntem"), c.w(`Bank transfer${p.bankReference ? ` (${p.bankReference})` : ""}`, `تحويل بنكي${p.bankReference ? ` (${p.bankReference})` : ""}`, `Banka havalesi${p.bankReference ? ` (${p.bankReference})` : ""}`))
              : fact(c.w("Method", "طريقة الدفع", "Yöntem"), p.paymentProvider ? PROVIDER_NAME[p.paymentProvider] : null),
            p.renewalOf ? fact(c.w("Renewal", "التجديد", "Yenileme"), c.w("Renewed on its own", "تجدّدت تلقائيًا", "Kendiliğinden yenilendi")) : null,
            // 71 The receipt the client got, as a PDF.
            p.status === "paid" && !p.trialDays ? { label: c.w("Receipt", "الإيصال", "Makbuz"), value: c.w("Receipt PDF", "الإيصال بصيغة PDF", "Makbuz PDF"), file: "receipt" } : null,
          ],
        },
      ],
      actions: note
        ? [
            {
              id: "given",
              label: c.w("Given by hand", "سُلّمت يدويًا", "Elle verildi"),
              confirm: c.w(
                "Did you give the client what this payment paid for yourself, on their page? It won't be given on its own any more, so they don't get it twice.",
                "هل سلّمت العميل بنفسك ما دفع مقابله من صفحته؟ لن يُسلَّم تلقائيًا بعد ذلك حتى لا يحصل عليه مرتين.",
                "Bu ödemenin karşılığını müşteriye sayfasından kendin verdin mi? İki kez almaması için artık kendiliğinden verilmez.",
              ),
            },
          ]
        : [],
    };
  },
  files: {
    receipt: async (c, id) => {
      const p = UUID.test(id) ? (await c.store.listPlanPayments({ id, limit: 1 })).find((x) => x.id === id && x.status === "paid" && !x.trialDays) : undefined;
      const made = p ? await planReceiptPdf(c.store, p) : null;
      return made ? { name: made.filename, type: "application/pdf", content: made.pdf } : null;
    },
  },
  acts: {
    given: {
      permission: "payments.manage",
      action: told(paymentGivenAction, (query) => (query.get("given") === "1" ? { ok: true, text: "Marked as given by hand." } : { ok: false, text: "Nothing changed: it was delivered meanwhile, or is being delivered now." })),
    },
  },
};

/* ------------------------------------------------------------ renewals */

const RENEWS: Record<SubscriptionState, readonly [string, string, string]> = {
  Renewing: ["Renewing", "يتجدد", "Yenileniyor"],
  "Asked to stop": ["Asked to stop", "طُلب إيقافه", "Durdurması istendi"],
  Stopping: ["Stopping", "سيتوقف", "Duracak"],
  Stopped: ["Stopped", "متوقف", "Durdu"],
  "Renewal failed": ["Renewal failed", "فشل التجديد", "Yenileme başarısız"],
  "Not started": ["Not started", "لم يبدأ", "Başlamadı"],
};
const renewalStatus = (c: AdminContent, s: YallappSubscription) => status(c.w(...RENEWS[subscriptionState(s)]), SUBSCRIPTION_TONE[subscriptionState(s)]);

/** What one of a renewal's two buttons did, in the website's words. */
const renewalSaid = (action: (data: FormData) => Promise<void>) =>
  told(action, async (query, who) => {
    const answer = RENEWAL_ANSWERS.find((a) => a === query.get("renewal"));
    const s = answer ? await who.deps.store.getYallappSubscription(query.get("of") ?? "") : null;
    return answer && s ? { ok: answer !== "unreachable", text: renewalAnswer(answer, s).text } : null;
  });

const renewals: AdminCollection = {
  ...ofClient,
  id: "client-renewals",
  icon: "currency_exchange",
  change: "payments.manage",
  label: (c) => c.w("Renewals", "التجديد التلقائي", "Otomatik yenilemeler"),
  empty: (c) =>
    c.w(
      "Nothing renews on its own. Plans and add-ons paid by card through Stripe or PayPal for a month or a year renew until the client stops them.",
      "لا شيء يتجدد تلقائيًا. الباقات والإضافات المدفوعة بالبطاقة عبر Stripe أو PayPal لشهر أو سنة تتجدد حتى يوقفها العميل.",
      "Kendiliğinden yenilenen yok. Stripe veya PayPal üzerinden kartla bir ay ya da bir yıl için ödenen plan ve ek hizmetler, müşteri durdurana kadar yenilenir.",
    ),
  list: async (c) => {
    if (!c.parent) return [];
    const [list, plans, names] = await Promise.all([c.store.listYallappSubscriptions({ clientId: c.parent, limit: 50 }), getPlans(c.store), namesOf(c, c.parent)]);
    return list.map((s) => ({
      id: s.id,
      title: s.purpose === "addon" ? c.w("Add-on", "إضافة", "Ek hizmet") : planName(s.plan, plans),
      subtitle: joined(c, [every(c, s), PROVIDER_NAME[s.provider]]),
      status: renewalStatus(c, s),
      meta: [ends(c, s), names.several && names.of(s.appId), s.sandbox && c.w("Test keys", "مفاتيح تجريبية", "Test anahtarları")],
    }));
  },
  detail: async (c, id) => {
    const s = await c.store.getYallappSubscription(id);
    if (!s || (c.parent && s.clientId !== c.parent)) return null;
    const [plans, names] = await Promise.all([getPlans(c.store), namesOf(c, s.clientId)]);
    const gateway = PROVIDER_NAME[s.provider];
    const renewing = stillRenews(s);
    const asked = renewing ? s.stopAskedAt : null;
    const actions: Action[] = renewing
      ? [
          {
            id: "stop",
            label: c.w("Stop renewing", "إيقاف التجديد", "Yenilemeyi durdur"),
            tone: "danger",
            confirm: s.sandbox
              ? c.w(`Stop ${s.providerRef} from renewing? It was started with test keys, so nobody is charged by it.`, `هل تريد إيقاف تجديد ${s.providerRef}؟ بدأ بمفاتيح تجريبية فلا يُخصم من أحد.`, `${s.providerRef} yenilenmesi durdurulsun mu? Test anahtarlarıyla başlatıldı, kimseden ücret alınmıyor.`)
              : c.w(
                  `Stop ${s.providerRef} from renewing? ${gateway} won't charge the client again, and what they paid for runs to its end. It can't be turned back on: to go on, the client pays again themselves.`,
                  `هل تريد إيقاف تجديد ${s.providerRef}؟ لن يخصم ${gateway} من العميل مرة أخرى، ويستمر ما دفعه حتى نهايته. لا يمكن تشغيله من جديد: للاستمرار يدفع العميل بنفسه مرة أخرى.`,
                  `${s.providerRef} yenilenmesi durdurulsun mu? ${gateway} müşteriden bir daha ücret almaz, ödediği süre sonuna kadar sürer. Yeniden açılamaz: devam etmek için müşteri kendisi yeniden öder.`,
                ),
          },
          ...(asked
            ? [
                {
                  id: "stopped",
                  label: c.w("It's stopped", "تم إيقافه", "Durduruldu"),
                  confirm: c.w(
                    `Did you stop ${s.providerRef} in ${gateway}'s own dashboard? ${gateway} is asked once more. If the keys saved now don't know it, it's closed here on your word and not asked about again.`,
                    `هل أوقفت ${s.providerRef} من لوحة ${gateway} نفسها؟ سيُسأل ${gateway} مرة أخرى. وإذا لم تعرفه المفاتيح المحفوظة الآن يُغلق هنا بناءً على كلامك ولا يُسأل عنه مجددًا.`,
                    `${s.providerRef} için ${gateway}'in kendi panelinden durdurdun mu? ${gateway}'e bir kez daha sorulur. Şu an kayıtlı anahtarlar onu tanımıyorsa burada senin sözünle kapatılır ve bir daha sorulmaz.`,
                  ),
                },
              ]
            : []),
        ]
      : [];
    return {
      title: s.purpose === "addon" ? c.w("Add-on", "إضافة", "Ek hizmet") : planName(s.plan, plans),
      subtitle: every(c, s),
      status: renewalStatus(c, s),
      sections: [
        ...(asked
          ? [{ title: null, tone: "warn" as const, text: c.w(`${gateway} didn't stop it yet: last asked ${dayTime(c, asked)}, and asked again on its own.`, `لم يوقفه ${gateway} بعد: آخر طلب ${dayTime(c, asked)}، ويُعاد الطلب تلقائيًا.`, `${gateway} henüz durdurmadı: son istek ${dayTime(c, asked)}, kendiliğinden yeniden istenir.`) }]
          : []),
        {
          title: null,
          facts: [
            fact(c.w("Amount", "المبلغ", "Tutar"), every(c, s)),
            fact(c.w("Through", "عن طريق", "Aracılığıyla"), gateway),
            fact(c.w("Reference", "المرجع", "Referans"), s.providerRef, "code"),
            fact(s.status === "canceled" || s.cancelAtPeriodEnd ? c.w("Ends", "ينتهي", "Bitiş") : c.w("Renews", "يتجدد", "Yenilenme"), dayTime(c, s.currentPeriodEnd)),
            { label: c.w("App", "التطبيق", "Uygulama"), value: names.of(s.appId), to: toApp(names.apps, s.appId, s.clientId) },
            s.failedAt ? { label: c.w("Last renewal failed", "فشل آخر تجديد", "Son yenileme başarısız oldu"), value: dayTime(c, s.failedAt)!, tone: "bad" } : null,
            s.sandbox ? fact(c.w("Keys", "المفاتيح", "Anahtarlar"), c.w("Test keys", "مفاتيح تجريبية", "Test anahtarları")) : null,
          ],
        },
      ],
      actions,
    };
  },
  acts: {
    stop: { action: renewalSaid(stopRenewalAction), permission: "payments.manage" },
    stopped: { action: renewalSaid(renewalStoppedAction), permission: "payments.manage" },
  },
};
const every = (c: AdminContent, s: YallappSubscription): string => {
  const amount = money(c, s.amountCents, s.currency);
  if (s.months === 1) return c.w(`${amount} every month`, `${amount} كل شهر`, `her ay ${amount}`);
  if (s.months === 12) return c.w(`${amount} every year`, `${amount} كل سنة`, `her yıl ${amount}`);
  return c.w(`${amount} every ${s.months} months`, `${amount} كل ${s.months} شهرًا`, `her ${s.months} ayda ${amount}`);
};
const ends = (c: AdminContent, s: YallappSubscription) =>
  s.currentPeriodEnd && (s.status === "canceled" || s.cancelAtPeriodEnd ? c.w(`Ends ${day(c, s.currentPeriodEnd)}`, `ينتهي ${day(c, s.currentPeriodEnd)}`, `${day(c, s.currentPeriodEnd)} biter`) : c.w(`Renews ${day(c, s.currentPeriodEnd)}`, `يتجدد ${day(c, s.currentPeriodEnd)}`, `${day(c, s.currentPeriodEnd)} yenilenir`));

/* ------------------------------------------------------------ add-ons */

const TASK: Record<AddonTaskStatus, readonly [string, string, string]> = { new: ["new", "جديدة", "yeni"], in_progress: ["in progress", "قيد التنفيذ", "sürüyor"], done: ["done", "منتهية", "bitti"] };
const ADDON_SAID: Record<string, { ok: boolean; text: string }> = {
  given: { ok: true, text: "Add-on given, with no charge. It's in the audit log." },
  "given-renewing": { ok: true, text: "Add-on given, with no charge. The client has the same one already, and goes on paying for it: it renews on its own by card or PayPal. If this one takes its place, end that one below, and its renewal stops." },
  ended: { ok: true, text: "Add-on ended." },
  "ended-stopped": { ok: true, text: "Add-on ended, and its automatic renewal is stopped: the client isn't charged for it again." },
  "ended-renewing": { ok: true, text: "Add-on ended, but its automatic renewal isn't stopped yet: Stripe or PayPal didn't take it. It's asked again on its own until it stops: Renewals, on this page, shows when it has." },
  invalid: { ok: false, text: "Choose an app, an add-on and how long." },
};
const addonSaid = (action: (data: FormData) => Promise<void>) => told(action, (query) => ADDON_SAID[query.get("addon") ?? ""] ?? null);
const addonStatus = (c: AdminContent, o: AppAddon) =>
  addonRunning(o, c.now) ? status(c.w("On", "تعمل", "Açık"), "success") : o.status === "cancelled" ? status(c.w("Ended by the team", "أنهاها الفريق", "Ekip bitirdi")) : status(c.w("Ended", "انتهت", "Bitti"));
const addonEnd = (c: AdminContent, o: AppAddon) => (o.activeUntil === null ? c.w("no end", "بلا نهاية", "bitişi yok") : until(c, o.activeUntil));
const addonFrom = (c: AdminContent, o: AppAddon) => (o.grantedBy ? c.w(`given by ${o.grantedBy}`, `منحها ${o.grantedBy}`, `veren: ${o.grantedBy}`) : o.paymentId ? c.w("paid", "مدفوعة", "ödendi") : null);

const addons: AdminCollection = {
  ...ofClient,
  id: "client-addons",
  icon: "widgets",
  change: "clients.license",
  label: (c) => c.w("Add-ons", "الإضافات", "Ek hizmetler"),
  addLabel: (c) => c.w("Give an add-on with no charge", "منح إضافة بلا مقابل", "Ücretsiz ek hizmet ver"),
  empty: (c) => c.w("No add-ons.", "لا توجد إضافات.", "Ek hizmet yok."),
  list: async (c) => {
    if (!c.parent) return [];
    const [list, names] = await Promise.all([c.store.listAppAddons({ clientId: c.parent }), namesOf(c, c.parent)]);
    return list.map((o) => ({ id: o.id, title: o.name, subtitle: joined(c, [word(c, PERIODS, o.billing), addonEnd(c, o)]), status: addonStatus(c, o), meta: [names.several && names.of(o.appId), addonFrom(c, o), o.taskStatus && c.w(`task: ${TASK[o.taskStatus][0]}`, `المهمة: ${TASK[o.taskStatus][1]}`, `görev: ${TASK[o.taskStatus][2]}`)] }));
  },
  detail: async (c, id) => {
    const o = await c.store.getAppAddon(id);
    if (!o || (c.parent && o.clientId !== c.parent)) return null;
    const names = await namesOf(c, o.clientId);
    return {
      title: o.name,
      subtitle: joined(c, [word(c, PERIODS, o.billing), addonEnd(c, o)]),
      status: addonStatus(c, o),
      canEdit: false,
      sections: [
        {
          title: null,
          facts: [
            fact(c.w("For", "المدة", "Süre"), word(c, PERIODS, o.billing)),
            fact(c.w("Ends", "تنتهي", "Bitiş"), addonEnd(c, o)),
            { label: c.w("App", "التطبيق", "Uygulama"), value: names.of(o.appId), to: toApp(names.apps, o.appId, o.clientId) },
            fact(c.w("How they have it", "كيف حصل عليها", "Nasıl edinildi"), addonFrom(c, o)),
            o.taskStatus ? fact(c.w("The team's task", "مهمة الفريق", "Ekibin görevi"), c.w(...TASK[o.taskStatus])) : null,
          ],
        },
      ],
      actions: addonRunning(o, c.now)
        ? [{ id: "end", label: c.w("End now", "إنهاء الآن", "Şimdi bitir"), tone: "danger", confirm: c.w(`End ${o.name} now? It stops counting at once.`, `هل تريد إنهاء ${o.name} الآن؟ تتوقف فورًا.`, `${o.name} şimdi bitirilsin mi? Hemen sayılmaz olur.`) }]
        : [],
    };
  },
  form: async (c, id): Promise<Form | null> => {
    if (id || !c.parent) return null;
    const [apps, setting] = await Promise.all([c.store.listAppsByClient(c.parent), platformSetting(c.store, "addons")]);
    // 138 Not what every plan includes now (publishing).
    const defs = addonsOf(setting?.value).filter((d) => !addonRetired(d));
    if (!apps.length || !defs.length)
      return { fields: [field.info("none", apps.length ? c.w("There are no add-ons to give yet. Add them in Add-ons.", "لا توجد إضافات لمنحها بعد. أضفها من صفحة الإضافات.", "Henüz verilecek ek hizmet yok. Ek hizmetler sayfasından ekle.") : c.w("The client has no app yet.", "لا يوجد تطبيق لدى العميل بعد.", "Müşterinin henüz uygulaması yok."))], values: {} };
    return {
      fields: [
        field.select("appId", c.w("App", "التطبيق", "Uygulama"), apps.map((a) => ({ value: a.id, label: appName(c, a) })), { required: true }),
        field.select("addon", c.w("Add-on", "الإضافة", "Ek hizmet"), defs.map((d) => ({ value: d.id, label: addonText(d, c.lang).name })), { required: true }),
        field.select("billing", c.w("For", "المدة", "Süre"), choices(c, PERIODS, ADDON_BILLINGS), { required: true }),
      ],
      values: { appId: apps[0]!.id, addon: defs[0]!.id, billing: "12" },
    };
  },
  save: { action: addonSaid(grantAddonAction), data: (c, _sent, _id, form) => form.set("clientId", c.parent ?? "") },
  acts: { end: { action: addonSaid(cancelAddonAction), permission: "clients.license" } },
};

/* ------------------------------------------------------------ timeline and the team's changes */

const TONES: Record<TimelineItem["tone"], string> = { good: "success", bad: "danger", neutral: "neutral" };
const KINDS: Record<TimelineItem["kind"], readonly [string, string, string]> = {
  build: ["Build", "نسخة", "Derleme"],
  error: ["Error", "خطأ", "Hata"],
  notice: ["Notice", "تنبيه", "Bildirim"],
  payment: ["Payment", "دفعة", "Ödeme"],
  milestone: ["Milestone", "إنجاز", "Aşama"],
  publishing: ["Stores", "المتاجر", "Mağazalar"],
  audit: ["The team", "الفريق", "Ekip"],
};

const timeline: AdminCollection = {
  ...ofClient,
  id: "client-timeline",
  icon: "schedule",
  page: true,
  label: (c) => c.w("Timeline", "سجل الأحداث", "Zaman çizelgesi"),
  detail: async (c) => {
    const id = c.parent;
    const client = id && UUID.test(id) ? await c.store.getClientById(id) : null;
    if (!client) return null;
    const user = await c.store.getUserById(client.userId);
    const { apps } = await namesOf(c, client.id);
    const [builds, errors, notices, payments, milestones, publishing, audit] = await Promise.all([
      Promise.all(apps.map((a) => c.store.listBuildsByApp(a.id, 20, "all"))).then((l) => l.flat()),
      c.store.listAppErrors({ clientId: client.id, limit: 50 }),
      c.store.listOwnerNotices({ clientId: client.id, limit: 50 }),
      c.store.listPlanPayments({ clientId: client.id, limit: 500 }),
      c.store.listClientMilestones(client.id),
      Promise.all(apps.map(async (a) => ({ appId: a.id, events: await c.store.listPublishingEvents(a.id) }))),
      c.store.listAuditEntries({ clientId: client.id, offset: 0, limit: 20 }),
    ]);
    const items = buildTimeline({ appNames: new Map(apps.map((a) => [a.id, appName(c, a)])), builds, errors, notices, payments, milestones, publishing, audit: audit.items });
    // Its sentences are made in English: said again in the person's language, what changes in them kept.
    const actions = audit.items.map((e) => [auditActionLabel(e.action), auditAction(c, e.action), auditAction(c, e.action)] as const);
    const say = sayer(c.lang, [...TIMELINE_SAYS, ...actions], c.k);
    return {
      title: c.w("Timeline", "سجل الأحداث", "Zaman çizelgesi"),
      subtitle: user?.name,
      sections: [
        {
          title: null,
          text: items.length ? null : c.w("Nothing yet.", "لا شيء بعد.", "Henüz bir şey yok."),
          lines: items.map((t) => ({
            title: t.kind === "error" ? t.title.split(": ").map((part, i) => (i === 0 ? say(part) : part)).join(": ") : say(t.title),
            detail: [joined(c, [dayTime(c, t.at), t.app && say(t.app)]), t.detail && say(t.detail)].filter(Boolean).join("\n"),
            status: status(c.w(...KINDS[t.kind]), TONES[t.tone]),
          })),
        },
      ],
    };
  },
};

const changes: AdminCollection = {
  ...ofClient,
  id: "client-changes",
  icon: "list_alt",
  label: (c) => c.w("Changes by the team", "تغييرات الفريق", "Ekibin değişiklikleri"),
  empty: (c) => c.w("No changes logged yet.", "لا توجد تغييرات مسجلة بعد.", "Henüz kayıtlı değişiklik yok."),
  // All of them, a page at a time; each opens in the audit log, with what it was before.
  pages: async (c, q) => {
    if (!c.parent) return { rows: [], total: 0 };
    const { items, total } = await c.store.listAuditEntries({ clientId: c.parent, offset: (q.page - 1) * q.perPage, limit: q.perPage });
    return { rows: items.map((e) => ({ id: String(e.id), title: auditAction(c, e.action), subtitle: e.summary, meta: [dayTime(c, e.at), e.actorEmail], to: { collection: "audit", item: auditId(e) } })), total };
  },
};

/* ------------------------------------------------------------ errors */

const SOURCES: Record<AppErrorSource, readonly [string, string, string]> = {
  platform: [APP_ERROR_SOURCE_LABEL.platform, "المنصة المرتبطة", "Bağlı platform"],
  server: [APP_ERROR_SOURCE_LABEL.server, "خطأ في الخادم", "Sunucu hatası"],
  wordpress: [APP_ERROR_SOURCE_LABEL.wordpress, "موقع ووردبريس", "WordPress sitesi"],
  mail: [APP_ERROR_SOURCE_LABEL.mail, "خادم البريد الخاص", "Kendi e-posta sunucusu"],
  whatsapp: [APP_ERROR_SOURCE_LABEL.whatsapp, "رقم واتساب الخاص", "Kendi WhatsApp numarası"],
  sign_in: [APP_ERROR_SOURCE_LABEL.sign_in, "رموز الدخول", "Giriş kodları"],
  webhook: [APP_ERROR_SOURCE_LABEL.webhook, "إشعارات الواجهة البرمجية للتطبيق", "Uygulamanın API'sine webhook'lar"],
  payment: [APP_ERROR_SOURCE_LABEL.payment, "المدفوعات", "Ödemeler"],
  push: [APP_ERROR_SOURCE_LABEL.push, "الإشعارات", "Anlık bildirimler"],
};

const errors: AdminCollection = {
  ...ofClient,
  id: "client-errors",
  icon: "warning",
  label: (c) => c.w("Errors", "الأخطاء", "Hatalar"),
  empty: (c) => c.w(`Nothing failed for this client's apps in the last ${APP_ERROR_DAYS} days.`, `لم يفشل شيء في تطبيقات هذا العميل خلال آخر ${APP_ERROR_DAYS} يومًا.`, `Son ${APP_ERROR_DAYS} günde bu müşterinin uygulamalarında hata olmadı.`),
  list: async (c) => {
    if (!c.parent) return [];
    const [list, names] = await Promise.all([c.store.listAppErrors({ clientId: c.parent, limit: 50 }), namesOf(c, c.parent)]);
    return list.map((e) => ({ id: e.id, title: `${c.w(...SOURCES[e.source])}: ${e.code}`, subtitle: e.message, meta: [names.of(e.appId), several(c, e.count, ["time", "times"], ["مرة واحدة", "مرتان", "مرات", "مرة"], "kez"), dayTime(c, e.lastAt)] }));
  },
  detail: async (c, id) => {
    const e = c.parent ? (await c.store.listAppErrors({ clientId: c.parent, limit: 200 })).find((x) => x.id === id) : undefined;
    if (!e) return null;
    const names = await namesOf(c, e.clientId);
    return {
      title: `${c.w(...SOURCES[e.source])}: ${e.code}`,
      sections: [
        {
          title: null,
          text: e.message,
          facts: [
            { label: c.w("App", "التطبيق", "Uygulama"), value: names.of(e.appId), to: toApp(names.apps, e.appId, e.clientId) },
            fact(c.w("Times", "عدد المرات", "Kaç kez"), count(c, e.count)),
            fact(c.w("First seen", "أول ظهور", "İlk görülme"), dayTime(c, e.firstAt)),
            fact(c.w("Last seen", "آخر ظهور", "Son görülme"), dayTime(c, e.lastAt)),
          ],
        },
      ],
    };
  },
};

/* ------------------------------------------------------------ their team and calls */

const ROLES: Words = { manager: ["Manager", "مدير", "Yönetici"], staff: ["Staff", "موظف", "Personel"] };
const AREAS: Words = {
  orders: [AREA_NAMES.orders, "الطلبات والمطبخ", "Siparişler ve mutfak"],
  bookings: [AREA_NAMES.bookings, "الحجوزات والمواعيد", "Rezervasyonlar ve randevular"],
  events: [AREA_NAMES.events, "الفعاليات وتسجيل الحضور", "Etkinlikler ve giriş kontrolü"],
  donations: [AREA_NAMES.donations, "التبرعات", "Bağışlar"],
  catalog: [AREA_NAMES.catalog, "المنتجات والمحتوى", "Katalog ve içerik"],
  media: [AREA_NAMES.media, "الوسائط", "Medya"],
  messages: [AREA_NAMES.messages, "الرسائل", "Mesajlar"],
  chat: [AREA_NAMES.chat, "المحادثات", "Sohbet"],
  app_users: [AREA_NAMES.app_users, "مستخدمو التطبيق", "Uygulama kullanıcıları"],
  analytics: [AREA_NAMES.analytics, "التحليلات", "Analizler"],
  notifications: [AREA_NAMES.notifications, "إشعارات مستخدمي التطبيق", "Uygulama kullanıcılarına bildirimler"],
  salaries: [AREA_NAMES.salaries, "الرواتب (المدارس)", "Maaşlar (okullar)"],
};
const accessOf = (c: AdminContent, access: { role: string; areas: readonly string[]; appIds: readonly string[] | null }, apps: App[]) => ({
  role: word(c, ROLES, access.role),
  areas: access.role === "staff" ? access.areas.filter(isTeamArea).map((a) => word(c, AREAS, a)).join(c.lang === "ar" ? "، " : ", ") : null,
  apps: access.appIds ? apps.filter((a) => access.appIds!.includes(a.id)).map((a) => appName(c, a)).join(", ") || none(c) : c.w("All apps", "كل التطبيقات", "Tüm uygulamalar"),
});

const team: AdminCollection = {
  ...ofClient,
  id: "client-team",
  icon: "groups",
  label: (c) => c.w("The client's team", "فريق العميل", "Müşterinin ekibi"),
  empty: (c) => c.w("Only the owner works on this account.", "صاحب الحساب وحده يعمل عليه.", "Bu hesapta yalnızca sahibi çalışıyor."),
  list: async (c) => {
    if (!c.parent) return [];
    const [members, invited, { apps }] = await Promise.all([c.store.listTeamMembers(c.parent), c.store.listOpenTeamInvitations(c.parent), namesOf(c, c.parent)]);
    return [
      ...members.map(({ member, user }) => ({ id: user.id, title: user.name, subtitle: user.email, status: status(accessOf(c, member, apps).role, "success"), meta: [accessOf(c, member, apps).areas, c.w(`joined ${day(c, member.createdAt)}`, `انضم في ${day(c, member.createdAt)}`, `${day(c, member.createdAt)} tarihinde katıldı`)] })),
      ...invited.map((i) => ({ id: i.id, title: i.name, subtitle: i.email, status: i.expiresAt <= c.now ? status(c.w("Invitation expired", "انتهت الدعوة", "Davetin süresi doldu"), "danger") : status(c.w("Invited", "مدعو", "Davet edildi"), "warn"), meta: [accessOf(c, i, apps).role, c.w(`invited ${day(c, i.sentAt)}`, `دُعي في ${day(c, i.sentAt)}`, `${day(c, i.sentAt)} tarihinde davet edildi`)] })),
    ];
  },
  detail: async (c, id) => {
    if (!c.parent) return null;
    const [members, invited, { apps }] = await Promise.all([c.store.listTeamMembers(c.parent), c.store.listOpenTeamInvitations(c.parent), namesOf(c, c.parent)]);
    const row = members.find((m) => m.user.id === id);
    const asked = invited.find((i) => i.id === id);
    if (!row && !asked) return null;
    const access = accessOf(c, row ? row.member : asked!, apps);
    return {
      title: row ? row.user.name : asked!.name,
      status: row ? status(access.role, "success") : status(c.w("Invited", "مدعو", "Davet edildi"), "warn"),
      sections: [
        {
          title: null,
          facts: [
            fact(c.w("Email", "البريد الإلكتروني", "E-posta"), row ? row.user.email : asked!.email, "email"),
            fact(c.w("Role", "الدور", "Rol"), access.role),
            fact(c.w("Works on", "يعمل على", "Çalıştığı alanlar"), access.areas),
            fact(c.w("Apps", "التطبيقات", "Uygulamalar"), access.apps),
            ...(row
              ? [fact(c.w("Joined", "تاريخ الانضمام", "Katılım"), day(c, row.member.createdAt)), fact(c.w("Last sign-in", "آخر دخول", "Son giriş"), dayTime(c, row.user.lastSignInAt) ?? c.w("Hasn't signed in", "لم يسجّل الدخول", "Giriş yapmadı"))]
              : [fact(c.w("Invited", "تاريخ الدعوة", "Davet"), day(c, asked!.sentAt)), fact(c.w("The link works until", "يعمل الرابط حتى", "Bağlantı şu tarihe kadar çalışır"), asked!.expiresAt <= c.now ? c.w("Expired", "انتهى", "Süresi doldu") : day(c, asked!.expiresAt))]),
          ],
        },
      ],
    };
  },
};

const calls: AdminCollection = {
  ...ofClient,
  id: "client-calls",
  icon: "call",
  change: "clients.edit",
  label: (c) => c.w("Calls asked for", "المكالمات المطلوبة", "İstenen görüşmeler"),
  empty: (c) => c.w("No calls asked for.", "لم تُطلب أي مكالمة.", "Görüşme istenmedi."),
  list: async (c) => {
    if (!c.parent) return [];
    const rows = await callRows(c.store, await c.store.listAccountManagerCalls({ clientId: c.parent, limit: 50 }));
    // The same call as in Calls: confirmed, moved and cancelled there.
    return rows.map(({ call, managerName, timezone }) => ({
      id: String(call.id),
      title: `${day(c, `${call.date}T00:00:00Z`)} ${call.time}`,
      subtitle: c.w(`Asked by ${call.requesterName} for ${managerName}`, `طلبها ${call.requesterName} مع ${managerName}`, `${call.requesterName}, ${managerName} ile istedi`),
      status: callStatus(c, call.status),
      waiting: call.status === "requested",
      meta: [timezone, call.note],
      to: { collection: "calls", item: String(call.id) },
    }));
  },
};

export const clientParts: AdminCollection[] = [payments, renewals, addons, timeline, changes, errors, team, calls];
