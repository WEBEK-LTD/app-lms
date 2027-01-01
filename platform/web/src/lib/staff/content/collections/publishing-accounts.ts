import { addPublishingAccountAction, moveAppAccountAction, removePublishingAccountAction, updatePublishingAccountAction } from "@/app/actions/admin-publishing-accounts";
import { accountCounts, appAccountId, pickAccount, readAccounts } from "../../../publishing/accounts";
import { publishingTeamEmail } from "../../../publishing/service";
import { count, field, joined, saves } from "../../../owner/content/build";
import type { Form } from "../../../owner/content/types";
import { on, status } from "../build";
import type { AdminCollection, AdminContent } from "../types";
import { appName } from "./contracts-kit";
import { accountChoices, moveField } from "./publishing-list";
import { LIMIT } from "./publishing-words";

/** 326 Admin › Settings › Publishing accounts: the Google and Apple sign-ins clients invite to their store accounts. */

const usedText = (c: AdminContent, used: number, limit: number) => c.w(`${count(c, used)} of ${count(c, limit)} apps`, `${count(c, used)} من ${count(c, limit)} تطبيق`, `${count(c, used)} / ${count(c, limit)} uygulama`);
async function read(c: AdminContent) {
  const [accounts, apps] = await Promise.all([readAccounts(c.store, true), c.store.listApps()]);
  return { accounts, apps, counts: accountCounts(apps) };
}
const noNew = (c: AdminContent) => c.w("Takes no new apps", "لا يستقبل تطبيقات جديدة", "Yeni uygulama almıyor");

export const publishingAccounts: AdminCollection = {
  id: "publishing-accounts",
  icon: "badge",
  group: "settings",
  permission: "view",
  change: "settings.edit",
  modern: true,
  label: (c) => c.w("Publishing accounts", "حسابات النشر", "Yayın hesapları"),
  addLabel: (c) => c.w("Add a publishing account", "إضافة حساب نشر", "Yayın hesabı ekle"),
  empty: (c) => c.w("No accounts yet.", "لا توجد حسابات بعد.", "Henüz hesap yok."),
  head: async (c) => {
    const [{ accounts, counts }, teamEmail] = await Promise.all([read(c), publishingTeamEmail(c.store)]);
    const next = pickAccount(accounts, counts);
    return [
      {
        title: null,
        tone: "info",
        text: c.w(
          "Each app's owner sees one of these emails on their Publishing page and invites it as admin to Google Play Console and App Store Connect. A new app goes to the active account with the fewest apps, under its limit, and stays on it; move an app on the Publishing page or here. The client of a white-labelled agency reads it too, so their app goes first to an account whose email doesn't say Yallapp. Every notice about an app's publishing goes to its account and to the publishing team email.",
          "يرى صاحب كل تطبيق أحد هذه العناوين في صفحة النشر ويدعوه بصلاحية المدير إلى Google Play Console وApp Store Connect. يذهب التطبيق الجديد إلى الحساب المفعّل الأقل تطبيقات وتحت حدّه، ويبقى عليه. يمكنك نقل التطبيق من صفحة النشر أو من هنا. عميل الوكالة ذات العلامة الخاصة يقرأ العنوان أيضًا، لذلك يذهب تطبيقه أولًا إلى حساب لا يحمل بريده اسم Yallapp. كل إشعار عن نشر تطبيق يصل إلى حسابه وإلى بريد فريق النشر.",
          "Her uygulamanın sahibi Yayınlama sayfasında bu e-postalardan birini görür ve onu Google Play Console ile App Store Connect'e yönetici olarak davet eder. Yeni uygulama, sınırının altındaki en az uygulamalı etkin hesaba gider ve orada kalır; bir uygulamayı Yayınlama sayfasından ya da buradan taşıyabilirsiniz. Beyaz etiketli bir ajansın müşterisi de bunu okur, bu yüzden uygulaması önce e-postasında Yallapp geçmeyen bir hesaba gider. Bir uygulamanın yayınıyla ilgili her bildirim hesabına ve yayın ekibinin e-postasına gider.",
        ),
      },
      {
        title: null,
        text:
          accounts.length === 0
            ? c.w(`No accounts yet: every app shows the publishing team email, ${teamEmail}.`, `لا توجد حسابات بعد: يعرض كل تطبيق بريد فريق النشر ${teamEmail}.`, `Henüz hesap yok: her uygulama yayın ekibinin e-postasını gösterir, ${teamEmail}.`)
            : next
              ? c.w(`The next new app goes to ${next.email}.`, `التطبيق الجديد القادم يذهب إلى ${next.email}.`, `Sıradaki yeni uygulama ${next.email} hesabına gider.`)
              : c.w(`Every account is full: new apps show the publishing team email, ${teamEmail}, until one has room.`, `كل الحسابات ممتلئة: تعرض التطبيقات الجديدة بريد فريق النشر ${teamEmail} حتى يتوفر مكان.`, `Tüm hesaplar dolu: birinde yer açılana kadar yeni uygulamalar yayın ekibinin e-postasını gösterir, ${teamEmail}.`),
      },
    ];
  },
  list: async (c) => {
    const { accounts, counts } = await read(c);
    return accounts.map((a) => {
      const used = counts.get(a.id) ?? 0;
      return { id: a.id, title: a.email, status: status(usedText(c, used, a.limit), used >= a.limit ? "warn" : undefined), meta: [a.active ? null : noNew(c)] };
    });
  },
  detail: async (c, id) => {
    const { accounts, apps, counts } = await read(c);
    const a = accounts.find((one) => one.id === id);
    if (!a) return null;
    const used = counts.get(id) ?? 0;
    const theirs = apps.filter((app) => !app.deletedAt && appAccountId(app) === id);
    return {
      title: a.email,
      subtitle: joined(c, [usedText(c, used, a.limit), a.active ? c.w("Takes new apps", "يستقبل تطبيقات جديدة", "Yeni uygulama alıyor") : noNew(c)]),
      status: used >= a.limit ? status(c.w("Full", "ممتلئ", "Dolu"), "warn") : a.active ? status(c.w("Active", "مفعّل", "Etkin"), "success") : status(noNew(c)),
      deleteText: c.w(`Remove ${a.email}? Only an account without apps can be removed.`, `إزالة ${a.email}؟ لا يُزال إلا حساب بلا تطبيقات.`, `${a.email} kaldırılsın mı? Yalnızca uygulaması olmayan bir hesap kaldırılabilir.`),
      sections: [
        {
          title: `${c.w("Its apps", "تطبيقاته", "Uygulamaları")} (${count(c, used)})`,
          text: theirs.length ? null : c.w("No apps yet.", "لا توجد تطبيقات بعد.", "Henüz uygulama yok."),
          lines: theirs.map((app) => ({ title: appName(c, app), to: { collection: "client-apps", item: app.id, parent: app.clientId } })),
          actions: theirs.length
            ? [
                {
                  id: "move",
                  label: c.w("Move an app to another account", "نقل تطبيق إلى حساب آخر", "Bir uygulamayı başka hesaba taşı"),
                  fields: [
                    field.select("appId", c.w("App", "التطبيق", "Uygulama"), theirs.map((app) => ({ value: app.id, label: appName(c, app) })), { required: true }),
                    moveField(c, accountChoices(c, accounts, counts)),
                  ],
                  values: { appId: theirs[0]!.id, account: id },
                },
              ]
            : [],
        },
      ],
    };
  },
  form: async (c, id): Promise<Form | null> => {
    const a = id ? (await readAccounts(c.store, true)).find((one) => one.id === id) : null;
    if (id && !a) return null;
    const limit = (more: { hint?: string } = {}) => field.whole("limit", c.w("Apps it takes", "عدد التطبيقات الذي يستقبله", "Aldığı uygulama sayısı"), more);
    return a
      ? { fields: [limit(), field.switch("active", c.w("Takes new apps", "يستقبل تطبيقات جديدة", "Yeni uygulama alır"))], values: { limit: String(a.limit), active: on(a.active) } }
      : {
          fields: [
            field.email("email", c.w("Email", "البريد", "E-posta"), { required: true, max: 191, hint: c.w("The Google (and Apple) sign-in clients invite as admin.", "حساب Google (وApple) الذي يدعوه العملاء بصلاحية المدير.", "Müşterilerin yönetici olarak davet ettiği Google (ve Apple) hesabı.") }),
            limit({ hint: c.w(`Empty: ${LIMIT}.`, `فارغ: ${LIMIT}.`, `Boşsa: ${LIMIT}.`) }),
          ],
          values: {},
        };
  },
  save: { action: (data) => saves(data.has("id") ? updatePublishingAccountAction : addPublishingAccountAction)(data) },
  remove: { action: saves(removePublishingAccountAction) },
  acts: { move: { permission: "publishing.manage", action: saves(moveAppAccountAction) } },
};
