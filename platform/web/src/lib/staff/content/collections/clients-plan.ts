import { activateClientAction, regenerateKeyAction, releaseClientSiteAction } from "@/app/actions/admin";
import { resendLicenseEmailAction } from "@/app/actions/admin-clients";
import { shownLicenseKey } from "../../../admin/clients";
import { DONE, RERUN_FAILED } from "../../../admin/client-page";
import { usesPlugin } from "../../../app/label";
import { siteMatch } from "../../../app/site-match";
import { currentPlanId } from "../../../billing/plan-change";
import { contractTick } from "../../../contracts/auto";
import type { App, Client, License } from "../../../data/types";
import { effectivePlans } from "../../../entitlements";
import { encryptionKey } from "../../../env";
import { connectorOfApp } from "../../../hosted/connectors/versions";
import { signInCodesSentToday } from "../../../license/sign-in-codes";
import { appState } from "../../../license/status";
import { count, dayTime, fact, field, joined, saves } from "../../../owner/content/build";
import type { Action, Section } from "../../../owner/content/types";
import { planNamesOf, plansShown } from "../../../plans";
import { getPlans, platformSetting } from "../../../settings/platform";
import { on } from "../build";
import type { AdminAct, AdminContent } from "../types";
import { appType, none, planLine, told } from "./clients-kit";

/** 326 "Plan and license" of an app, or of an account before its first app: on a client's page and on the app's own. */

const ADAPTERS = { lms: ["courses", "الدورات", "kurslar"], bookings: ["bookings", "الحجوزات", "rezervasyonlar"], store: ["shop", "المتجر", "mağaza"] } as const;
function adapters(c: AdminContent, app: App | null): string | null {
  const set = app?.hostedSettings?.siteAdapters;
  if (!set) return null;
  return (Object.keys(ADAPTERS) as (keyof typeof ADAPTERS)[])
    .filter((k) => set[k])
    .map((k) => c.w(`${ADAPTERS[k][0]} adapter ${set[k]}`, `موصّل ${ADAPTERS[k][1]} ${set[k]}`, `${ADAPTERS[k][2]} bağdaştırıcısı ${set[k]}`))
    .join(", ");
}

export async function planSection(c: AdminContent, { client, app, license }: { client: Client; app: App | null; license: License | null }): Promise<Section> {
  const [activation, plans, effective] = await Promise.all([license ? c.store.getActivation(license.id) : null, getPlans(c.store), effectivePlans(c.store)]);
  const [users, codes] = await Promise.all([app?.backend === "hosted" ? c.store.countHostedUsers(app.id) : null, license && activation ? signInCodesSentToday(c.store, license.id, c.now) : null]);
  const limit = license ? (effective[currentPlanId(license, c.now)].limits.appUsers ?? null) : null;
  const site = activation && app ? siteMatch(app, activation) : null;
  const connector = app ? connectorOfApp(app) : null;
  const active = appState(client, license, c.now) !== "suspended";
  const actions: (Action | null)[] = [
    active && c.may("clients.license") ? await activateButton(c, { client, app, license }) : null,
    activation ? { id: "release", label: c.w("Release website", "فصل الموقع", "Siteyi serbest bırak") } : null,
    license ? { id: "newkey", label: c.w("New license key", "مفتاح ترخيص جديد", "Yeni lisans anahtarı"), confirm: c.w("Make a new license key? The old key stops working.", "هل تريد إنشاء مفتاح ترخيص جديد؟ سيتوقف المفتاح القديم عن العمل.", "Yeni bir lisans anahtarı oluşturulsun mu? Eski anahtar çalışmaz olur.") } : null,
    license ? { id: "resend", label: usesPlugin(app) ? c.w("Email the license key again", "إرسال مفتاح الترخيص بالبريد مرة أخرى", "Lisans anahtarını yeniden e-postala") : c.w("Email the activation again", "إرسال رسالة التفعيل مرة أخرى", "Etkinleştirme e-postasını yeniden gönder") } : null,
  ];
  return {
    title: c.w("Plan and license", "الباقة والترخيص", "Plan ve lisans"),
    facts: [
      fact(c.w("Plan", "الباقة", "Plan"), planLine(c, license, plans)),
      users === null
        ? fact(c.w("App users", "مستخدمو التطبيق", "Uygulama kullanıcıları"), c.w("On their website (no limit)", "على موقعهم (بلا حد)", "Kendi sitelerinde (sınır yok)"))
        : {
            label: c.w("App users", "مستخدمو التطبيق", "Uygulama kullanıcıları"),
            value: limit === null ? `${count(c, users)} (${c.w("no limit", "بلا حد", "sınır yok")})` : `${count(c, users)} / ${count(c, limit)}`,
            ...(limit !== null && users >= limit ? { tone: "bad" as const } : {}),
          },
      codes === null ? null : fact(c.w("Sign-in codes sent today", "رموز الدخول المرسلة اليوم", "Bugün gönderilen giriş kodları"), c.w(`${codes} by Yallapp (UTC day)`, `${codes} من Yallapp (اليوم بتوقيت UTC)`, `Yallapp tarafından ${codes} (UTC günü)`)),
      app ? fact(c.w("App ID", "معرّف التطبيق", "Uygulama kimliği"), app.id, "code") : null,
      license
        ? fact(c.w("License", "الترخيص", "Lisans"), shownLicenseKey(license, encryptionKey()) ?? c.w("Can't be shown: make a new license key to replace it.", "لا يمكن عرضه: أنشئ مفتاح ترخيص جديدًا بدلًا منه.", "Gösterilemiyor: yerine yeni bir lisans anahtarı oluştur."), "code")
        : fact(c.w("License", "الترخيص", "Lisans"), c.w("None yet", "لا يوجد بعد", "Henüz yok")),
      fact(
        c.w("Plugin", "الإضافة على الموقع", "Eklenti"),
        activation
          ? joined(c, [activation.siteUrl, c.w(`plugin ${activation.pluginVersion}`, `الإضافة ${activation.pluginVersion}`, `eklenti ${activation.pluginVersion}`), c.w(`checked ${dayTime(c, activation.lastCheckedAt)}`, `آخر فحص ${dayTime(c, activation.lastCheckedAt)}`, `son kontrol ${dayTime(c, activation.lastCheckedAt)}`)])
          : c.w("Not activated on a website", "غير مفعّلة على موقع", "Bir sitede etkinleştirilmedi"),
      ),
      connector ? fact(c.w("Connector", "الموصّل", "Bağlayıcı"), joined(c, [c.k(connector.name), c.w(`connector ${connector.version}`, `الموصّل ${connector.version}`, `bağlayıcı ${connector.version}`), connector.api])) : null,
      site?.reported
        ? fact(
            c.w("Website runs", "يعمل على الموقع", "Sitede çalışanlar"),
            joined(c, [
              site.runs.join(", ") || c.w("No course, shop or booking plugin", "لا توجد إضافة دورات أو متجر أو حجوزات", "Kurs, mağaza veya rezervasyon eklentisi yok"),
              site.warning && app && c.w(`doesn't fit the app type (${appType(c, app)})`, `لا يناسب نوع التطبيق (${appType(c, app)})`, `uygulama türüne uymuyor (${appType(c, app)})`),
              adapters(c, app),
            ]),
          )
        : null,
    ],
    actions,
  };
}

/** The form that activates or extends a plan, as the website's `ActivateForm` starts it. */
async function activateButton(c: AdminContent, { client, app, license }: { client: Client; app: App | null; license: License | null }): Promise<Action> {
  const family = app?.section === "studio" ? "studio" : "regular";
  const [plans, saved, contract] = await Promise.all([getPlans(c.store), platformSetting(c.store, "plans"), contractTick(c.store, client).catch(() => null)]);
  const names = planNamesOf(plans);
  const nextYear = new Date(license && license.expiresAt > c.now ? license.expiresAt : c.now);
  nextYear.setUTCFullYear(nextYear.getUTCFullYear() + 1);
  return {
    id: "activate",
    label: license ? c.w("Renew or change the plan", "تجديد الباقة أو تغييرها", "Planı yenile veya değiştir") : c.w("Activate & send license", "تفعيل وإرسال الترخيص", "Etkinleştir ve lisansı gönder"),
    tone: "primary",
    fields: [
      field.select("plan", c.w("Plan", "الباقة", "Plan"), plansShown(family, saved?.value, license?.plan).map((p) => ({ value: p, label: names[p] })), { required: true }),
      field.date("activeUntil", c.w("Active until", "مفعّلة حتى", "Şu tarihe kadar etkin"), { required: true }),
      field.text("paymentNote", c.w("Payment note", "ملاحظة عن الدفع", "Ödeme notu"), { max: 500, hint: c.w("e.g. paid via bank transfer", "مثال: دُفعت بتحويل بنكي", "ör. banka havalesiyle ödendi") }),
      ...(contract === null
        ? []
        : [
            field.switch("contract", c.w("Send them the contract to sign", "إرسال العقد إليهم للتوقيع", "İmzalamaları için sözleşmeyi gönder"), {
              hint: c.w("Untick it for a free or a test account: no contract goes to it.", "أوقفه للحساب المجاني أو التجريبي: لن يُرسل إليه عقد.", "Ücretsiz veya test hesabı için kapat: ona sözleşme gitmez."),
            }),
          ]),
      field.info(
        "activateNote",
        license
          ? c.w("Keeps the same license key. The client gets an email with the new date.", "يبقى مفتاح الترخيص كما هو، وتصل العميل رسالة بالتاريخ الجديد.", "Lisans anahtarı aynı kalır. Müşteriye yeni tarihle bir e-posta gider.")
          : c.w("The client gets their license key and access to the setup wizard.", "يصل العميل مفتاح الترخيص ويمكنه بدء خطوات الإعداد.", "Müşteri lisans anahtarını alır ve kurulum adımlarına erişir."),
      ),
    ],
    values: { plan: license?.plan ?? (family === "studio" ? "studio_1" : "pro"), activeUntil: nextYear.toISOString().slice(0, 10), paymentNote: "", contract: on(contract) },
  };
}

/** What the client's page says for `done`, or why a build can't run again. */
const done = (query: URLSearchParams) => {
  const failed = RERUN_FAILED[query.get("rerun") ?? ""];
  if (failed) return { ok: false, text: failed };
  const key = query.get("done") ?? "";
  return DONE[key] ? { ok: key !== "storage-refused", text: DONE[key]! } : null;
};
/** An action of a client's page or an app's that says what it did by its `done`. */
export const saysDone = (action: Parameters<typeof told>[0]) => told(action, done);

/** The buttons of `planSection`; `whose` gives the form its client and app. */
export const planActs = (whose: (c: AdminContent, id: string, form: FormData) => void | Promise<void>): Record<string, AdminAct> => ({
  activate: {
    action: saysDone(saves(activateClientAction)),
    permission: "clients.license",
    data: async (c, id, _v, form) => {
      await whose(c, id, form);
      // The tick is in the form only where the account isn't a paying one.
      const client = await c.store.getClientById(String(form.get("clientId")));
      if (client && (await contractTick(c.store, client).catch(() => null)) !== null) form.set("contractAsked", "yes");
      if (form.has("contract")) form.set("contract", "yes");
    },
  },
  release: { action: saysDone(releaseClientSiteAction), permission: "clients.license", data: (c, id, _v, form) => whose(c, id, form) },
  newkey: { action: saysDone(regenerateKeyAction), permission: "clients.license", data: (c, id, _v, form) => whose(c, id, form) },
  resend: { action: saysDone(resendLicenseEmailAction), permission: "clients.email", data: (c, id, _v, form) => whose(c, id, form) },
});
export const noneIf = (c: AdminContent, value: string | null | undefined): string => value?.trim() || none(c);
