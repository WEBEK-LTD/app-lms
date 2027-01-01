import { cancelTwoStepSetupAction, confirmTwoStepSetupAction, renewRecoveryCodesAction, signOutEverywhereAction, startTwoStepSetupAction, turnOffTwoStepAction, type TwoStepState } from "@/app/actions/security";
import { getDashT, type DashT } from "@/i18n/dashboard";
import { groupedSecret, otpauthUri } from "../../../auth/totp";
import { twoStepStatus, waitingSecret } from "../../../auth/two-step";
import type { FormState } from "../../../forms";
import { day, field } from "../../../owner/content/build";
import type { Section } from "../../../owner/content/types";
import type { AdminAct, AdminCollection, AdminContent, Says } from "../types";
import { landed, savedSetting } from "./settings-kit";

/** 326 Admin › Your account: the person's own two-step sign-in, and signing out of every device. In the dashboard's words (i18n/dashboard/security.ts). */

const t = (c: AdminContent): DashT => getDashT(c.lang);

/** Each form of the page says that it is the admin's. */
const fromAdmin: AdminAct["data"] = (_c, _id, _v, form) => form.set("from", "admin");

/** Shown once, in the answer only. */
const codesOnce: AdminAct["shows"] = (c, state) => {
  const codes = (state as TwoStepState | undefined)?.codes;
  return codes ? [{ title: t(c)("security.recoveryTitle"), text: t(c)("security.recoveryText"), facts: codes.map((value, i) => ({ label: String(i + 1), value, kind: "code" as const })) }] : [];
};

const backTo = (message: string) => (to: string): FormState | null => (to.startsWith("/admin/account") ? { ok: true, message } : null);

export const account: AdminCollection = {
  id: "account",
  icon: "shield",
  group: "platform",
  permission: "view",
  page: true,
  modern: true,
  label: (c) => c.w("Your account", "حسابك", "Hesabınız"),
  detail: async (c) => {
    const say = t(c);
    const { id, email } = c.staff.user;
    const now = await twoStepStatus(c.store, id);
    const secret = now.waiting ? await waitingSecret(c.store, id, c.staff.deps.encryptionKey) : null;
    const must = Boolean((await savedSetting(c, "security"))?.value.requireTeamTwoStep);
    const twoStep: Section = now.on
      ? {
          title: say("security.title"),
          text: say("security.intro"),
          facts: [
            { label: say("security.badgeOn"), value: say("security.on", { date: day(c, now.enabledAt) ?? "" }), tone: "good" },
            { label: say("security.recoveryTitle"), value: say("security.recoveryLeft", { count: now.recoveryLeft }), tone: now.recoveryLeft ? undefined : "warn" },
          ],
          actions: [
            { id: "renew", label: say("security.newCodes"), confirm: say("security.newCodesText"), fields: [field.text("code", say("security.appCode"), { required: true, max: 24 })] },
            {
              id: "turn-off",
              label: say("security.turnOffTitle"),
              tone: "danger",
              // 301 A phone of someone without it is signed out while the team must have it.
              confirm: [say("security.turnOffText"), must ? c.w("The team must use two-step sign-in, so this signs you out of Yallapp Business until you set it up again on the website.", "تسجيل الدخول بخطوتين إلزامي للفريق، لذلك سيُسجَّل خروجك من Yallapp Business حتى تُعدّه من جديد في الموقع.", "Ekip iki adımlı girişi kullanmak zorunda; bu yüzden web sitesinde yeniden kurana kadar Yallapp Business oturumunuz kapanır.") : null].filter(Boolean).join(" "),
              fields: [field.secret("currentPassword", say("security.password"), { required: true }), field.text("code", say("security.appCode"), { required: true, max: 24 })],
            },
          ],
        }
      : secret
        ? {
            title: say("security.title"),
            text: [
              c.w("1. Add Yallapp to your authenticator app: add an account there by hand with this key, or copy the address into an app that takes one.", "1. أضف Yallapp إلى تطبيق المصادقة: أضف حسابًا فيه يدويًا بهذا المفتاح، أو انسخ العنوان إلى تطبيق يقبله.", "1. Yallapp'i doğrulama uygulamanıza ekleyin: orada bu anahtarla elle bir hesap ekleyin ya da adresi kabul eden bir uygulamaya kopyalayın."),
              say("security.enterCode"),
            ].join("\n\n"),
            facts: [
              { label: c.w("Key", "المفتاح", "Anahtar"), value: groupedSecret(secret), kind: "code" },
              { label: c.w("Address (what the QR code holds)", "العنوان (محتوى رمز QR)", "Adres (QR kodunun içeriği)"), value: otpauthUri(secret, email), kind: "code" },
            ],
            actions: [
              { id: "confirm", label: say("security.turnOn"), tone: "primary", fields: [field.text("code", say("security.code"), { required: true, max: 24 })] },
              { id: "cancel", label: say("security.cancel") },
            ],
          }
        : { title: say("security.title"), text: `${say("security.intro")}\n\n${say("security.off")}`, actions: [{ id: "start", label: say("security.setUp"), tone: "primary" }] };
    return {
      title: c.w("Your account", "حسابك", "Hesabınız"),
      subtitle: c.w(`Signed in as ${email}.`, `سجّلت الدخول باسم ${email}.`, `${email} olarak giriş yaptınız.`),
      sections: [
        twoStep,
        {
          title: say("security.everywhereTitle"),
          text: say("security.everywhereText"),
          actions: [{ id: "everywhere", label: say("security.everywhere"), tone: "danger", confirm: c.w("This phone is signed out too.", "سيُسجَّل الخروج من هذا الهاتف أيضًا.", "Bu telefondan da çıkış yapılır.") }],
        },
      ],
    };
  },
  acts: {
    start: { action: landed(startTwoStepSetupAction, backTo("Add the key to your authenticator app, then enter its code.")), data: fromAdmin },
    cancel: { action: landed(cancelTwoStepSetupAction, backTo("The setup was cancelled.")), data: fromAdmin },
    confirm: { action: (data) => confirmTwoStepSetupAction({}, data), data: fromAdmin, shows: codesOnce },
    renew: { action: (data) => renewRecoveryCodesAction({}, data), data: fromAdmin, shows: codesOnce },
    "turn-off": { action: landed((data) => turnOffTwoStepAction({}, data), backTo("Two-step sign-in is off.")), data: fromAdmin },
    // The website goes to its sign-in page; the phone's next request is refused and it does the same.
    everywhere: { action: landed(() => signOutEverywhereAction(), (to) => (to === "/sign-in" ? { ok: true, message: "You're signed out of all devices, this phone too." } : null)) },
  },
};

export const accountSays: Says[] = [
  ["Add the key to your authenticator app, then enter its code.", "أضف المفتاح إلى تطبيق المصادقة ثم أدخل الرمز.", "Anahtarı doğrulama uygulamanıza ekleyin, sonra kodunu girin."],
  ["The setup was cancelled.", "أُلغي الإعداد.", "Kurulumdan vazgeçildi."],
  ["You're signed out of all devices, this phone too.", "سُجّل خروجك من جميع الأجهزة، ومنها هذا الهاتف.", "Bu telefon dahil tüm cihazlardan çıkış yapıldı."],
];
