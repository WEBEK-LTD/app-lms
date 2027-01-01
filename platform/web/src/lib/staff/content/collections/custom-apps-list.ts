import { assignCustomAppAction, removeCustomAppAssignmentAction, saveCustomAppAction } from "@/app/actions/admin-custom-apps";
import { resetCustomAppLookAction } from "@/app/actions/studio-custom-app";
import { KNOWN_CUSTOM_APPS, siteHost } from "../../../custom-apps";
import { editorFields, editorOf, localized } from "../../../custom-apps/editor";
import { CUSTOM_APP_STATUSES, type CustomAppAssignment } from "../../../data/types";
import { count, fact, field, joined, saves } from "../../../owner/content/build";
import type { Form } from "../../../owner/content/types";
import { choices, status, word, type Words } from "../build";
import type { AdminCollection, AdminContent, Says } from "../types";
import { appName, good, paged, utc } from "./contracts-kit";

/** 326 Admin › Custom apps: apps of their own made for clients, who is built from each, and what clients changed in them. */

const STATUS: Words = { active: ["Active", "مفعّل", "Etkin"], draft: ["Draft", "مسودة", "Taslak"], retired: ["Retired", "متوقف", "Kullanımdan kalktı"] };
const TONES = { active: "success", draft: "warn", retired: "neutral" } as const;

/** An address of the kit or a screenshot, as the phone reads it. */
export const whole = (c: AdminContent, address: string): string => (address.startsWith("/") ? c.link(address) : address);

/** Who an assignment is for: one app, or every app of an account. */
async function whoOf(c: AdminContent, a: CustomAppAssignment): Promise<string> {
  const client = await c.store.getClientById(a.clientId);
  const user = client ? await c.store.getUserById(client.userId) : null;
  const email = user?.email ?? a.clientId;
  if (!a.appId) return c.w(`Every app of ${email}`, `كل تطبيقات ${email}`, `${email} hesabının tüm uygulamaları`);
  const app = client ? (await c.store.listAppsByClient(client.id)).find((one) => one.id === a.appId) : null;
  return `${app ? appName(c, app) : a.appId} (${email})`;
}

export const customApps: AdminCollection = {
  id: "custom-apps",
  icon: "design_services",
  group: "clients",
  permission: "view",
  change: "custom_apps.manage",
  modern: true,
  label: (c) => c.w("Custom apps", "التطبيقات الخاصة", "Özel uygulamalar"),
  addLabel: (c) => c.w("Add a custom app", "إضافة تطبيق خاص", "Özel uygulama ekle"),
  empty: (c) => c.w("No custom apps yet.", "لا توجد تطبيقات خاصة بعد.", "Henüz özel uygulama yok."),
  head: async (c) => [
    {
      title: null,
      tone: "info",
      text: c.w(
        "Apps of their own we make for a client, each from its folder in the build (custom-apps/[code]/). Only the accounts and apps you choose are built from one; everyone else keeps the Yallapp app.",
        "تطبيقات خاصة نصنعها لعميل، كل منها من مجلده في البناء (custom-apps/[code]/). تُبنى منها الحسابات والتطبيقات التي تختارها فقط، ويبقى الباقون على تطبيق Yallapp.",
        "Bir müşteri için yaptığımız kendi uygulamaları, her biri derlemedeki klasöründen (custom-apps/[code]/). Yalnızca seçtiğiniz hesaplar ve uygulamalar ondan derlenir; diğerleri Yallapp uygulamasında kalır.",
      ),
    },
  ],
  list: async (c) =>
    (await c.store.listCustomApps()).map((x) => ({
      id: x.id,
      title: x.name,
      subtitle: joined(c, [x.siteName, siteHost(x.siteUrl)]),
      image: x.screenshots[0] ? whole(c, x.screenshots[0]) : null,
      status: status(word(c, STATUS, x.status), TONES[x.status]),
      meta: [`custom-apps/${x.slug}/`],
    })),
  detail: async (c, id) => {
    const x = await c.store.getCustomApp(id);
    if (!x) return null;
    const [uses, looks] = await Promise.all([c.store.listCustomAppAssignments({ customAppId: id }), c.store.listCustomAppLooks(id)]);
    return {
      title: x.name,
      subtitle: joined(c, [x.siteName, siteHost(x.siteUrl)]),
      images: x.screenshots.map((s) => whole(c, s)),
      status: status(word(c, STATUS, x.status), TONES[x.status]),
      link: x.siteUrl,
      children: [
        { collection: "custom-app-uses", label: c.w("Who can use it", "من يستخدمه", "Kimler kullanabilir"), count: uses.length, detail: uses.length ? null : c.w("Nobody yet. Its apps keep the Yallapp app until you assign it.", "لا أحد بعد. تبقى التطبيقات على تطبيق Yallapp حتى تعيّنه لها.", "Henüz kimse. Siz atayana kadar uygulamalar Yallapp uygulamasında kalır.") },
        ...(c.may("custom_apps.manage") ? [{ collection: "custom-app-clients", label: c.w("Find a client to assign it to", "البحث عن عميل لتعيينه له", "Atanacak müşteriyi bul") }] : []),
        { collection: "custom-app-looks", label: c.w("What clients changed in Studio", "ما غيّره العملاء في Studio", "Müşterilerin Studio'da değiştirdikleri"), count: looks.length, detail: looks.length ? null : c.w("No client has changed anything yet.", "لم يغيّر أي عميل شيئًا بعد.", "Henüz hiçbir müşteri bir şey değiştirmedi.") },
        { collection: "custom-app-kit", label: c.w("Store kit: texts, links and drafts", "ملف المتاجر: النصوص والروابط والمسودات", "Mağaza kiti: metinler, bağlantılar, taslaklar") },
        { collection: "custom-app-images", label: c.w("Store kit: images", "ملف المتاجر: الصور", "Mağaza kiti: görseller") },
      ],
      sections: [
        { title: null, facts: [fact(c.w("Code (folder in the build)", "الكود (المجلد في البناء)", "Kod (derlemedeki klasör)"), `custom-apps/${x.slug}/`, "code")] },
        x.notes ? { title: c.w("Notes for the team", "ملاحظات للفريق", "Ekip için notlar"), text: x.notes } : { title: null },
        x.screenshots.length ? { title: null } : { title: null, text: c.w("No screenshots yet.", "لا توجد صور بعد.", "Henüz ekran görüntüsü yok.") },
      ],
    };
  },
  form: async (c, id): Promise<Form | null> => {
    const x = id ? await c.store.getCustomApp(id) : null;
    if (id && !x) return null;
    const assigned = x ? (await c.store.listCustomAppAssignments({ customAppId: x.id })).length : 0;
    return {
      fields: [
        field.text("name", c.w("Name", "الاسم", "Ad"), { required: true, max: 120 }),
        field.select("slug", c.w("Code (folder in the build)", "الكود (المجلد في البناء)", "Kod (derlemedeki klasör)"), KNOWN_CUSTOM_APPS.map((slug) => ({ value: slug, label: slug })), { hint: c.w("One of the custom apps the build knows: custom-apps/[code]/.", "أحد التطبيقات الخاصة التي يعرفها البناء: custom-apps/[code]/.", "Derlemenin bildiği özel uygulamalardan biri: custom-apps/[code]/.") }),
        field.text("siteName", c.w("Website's name", "اسم الموقع", "Web sitesinin adı"), { required: true, max: 160 }),
        field.url("siteUrl", c.w("Website's address", "عنوان الموقع", "Web sitesinin adresi"), { required: true, max: 500, hint: "https://" }),
        field.select("status", c.w("Status", "الحالة", "Durum"), choices(c, STATUS, CUSTOM_APP_STATUSES), { hint: c.w("Only an active custom app is built. Draft or retired: its apps build as the Yallapp app.", "يُبنى التطبيق الخاص المفعّل فقط. إذا كان مسودة أو متوقفًا تُبنى تطبيقاته كتطبيق Yallapp.", "Yalnızca etkin bir özel uygulama derlenir. Taslak veya kullanımdan kalkmışsa uygulamaları Yallapp uygulaması olarak derlenir.") }),
        ...(assigned
          ? [
              field.info("retire", c.w("Before you save: its apps go back to the normal Yallapp app on their next build.", "قبل الحفظ: ستعود تطبيقاته إلى تطبيق Yallapp العادي في البناء القادم.", "Kaydetmeden önce: uygulamaları bir sonraki derlemede normal Yallapp uygulamasına döner."), {
                when: { field: "status", is: ["draft", "retired"] },
              }),
            ]
          : []),
        field.long("notes", c.w("Notes for the team", "ملاحظات للفريق", "Ekip için notlar"), { max: 5000 }),
        field.long("screenshots", c.w("Preview screenshots", "صور المعاينة", "Önizleme ekran görüntüleri"), {
          hint: c.w(
            "One image address per line (https://… or a path on this site such as /custom-apps/bedo-pro/01-home.png).",
            "عنوان صورة في كل سطر (https://… أو مسار على هذا الموقع مثل ‎/custom-apps/bedo-pro/01-home.png).",
            "Her satıra bir görsel adresi (https://… ya da bu sitede /custom-apps/bedo-pro/01-home.png gibi bir yol).",
          ),
        }),
      ],
      values: x
        ? { name: x.name, siteName: x.siteName, siteUrl: x.siteUrl, slug: x.slug, status: x.status, notes: x.notes, screenshots: x.screenshots.join("\n") }
        : { slug: KNOWN_CUSTOM_APPS[0], status: "draft" },
    };
  },
  save: { action: saves(saveCustomAppAction) },
};

/** The accounts and apps built from it. */
export const customAppUses: AdminCollection = {
  id: "custom-app-uses",
  parent: "custom-apps",
  icon: "groups",
  group: "clients",
  permission: "view",
  change: "custom_apps.manage",
  modern: true,
  label: (c) => c.w("Who can use it", "من يستخدمه", "Kimler kullanabilir"),
  empty: (c) => c.w("Nobody yet. Its apps keep the Yallapp app until you assign it.", "لا أحد بعد. تبقى التطبيقات على تطبيق Yallapp حتى تعيّنه لها.", "Henüz kimse. Siz atayana kadar uygulamalar Yallapp uygulamasında kalır."),
  list: async (c) => (c.parent ? Promise.all((await c.store.listCustomAppAssignments({ customAppId: c.parent })).map(async (a) => ({ id: a.id, title: await whoOf(c, a) }))) : []),
  detail: async (c, id) => {
    const a = c.parent ? (await c.store.listCustomAppAssignments({ customAppId: c.parent })).find((one) => one.id === id) : null;
    const x = a ? await c.store.getCustomApp(a.customAppId) : null;
    if (!a || !x) return null;
    const who = await whoOf(c, a);
    return {
      title: who,
      subtitle: x.name,
      deleteText: c.w(`Remove ${x.name} from ${who}? The app goes back to the normal Yallapp app on its next build.`, `إزالة ${x.name} من ${who}؟ سيعود التطبيق إلى تطبيق Yallapp العادي في البناء القادم.`, `${x.name}, ${who} için kaldırılsın mı? Uygulama bir sonraki derlemede normal Yallapp uygulamasına döner.`),
      sections: [
        {
          title: null,
          facts: [
            { label: c.w("Client", "العميل", "Müşteri"), value: who, to: { collection: "clients", item: a.clientId } },
            fact(c.w("Assigned", "عُيّن", "Atandı"), joined(c, [utc(c, a.createdAt), a.createdBy])),
          ],
        },
      ],
    };
  },
  remove: { action: removeCustomAppAssignmentAction, data: (_c, id, form) => form.set("assignmentId", id) },
};

const appsOf = async (c: AdminContent, clientId: string) => {
  const [apps, taken] = await Promise.all([c.store.listAppsByClient(clientId), c.store.listCustomAppAssignments({ clientId })]);
  const used = new Set(taken.map((a) => a.appId));
  return apps.map((app) => ({ app, taken: used.has(app.id) }));
};

/** "Find a client": then the custom app is given to one of their apps, or to all of them. */
export const customAppClients: AdminCollection = {
  id: "custom-app-clients",
  parent: "custom-apps",
  icon: "groups",
  group: "clients",
  permission: "custom_apps.manage",
  modern: true,
  searches: true,
  label: (c) => c.w("Find a client", "البحث عن عميل", "Müşteri bul"),
  empty: (c) => c.w("No client matches that.", "لا يوجد عميل مطابق.", "Eşleşen müşteri yok."),
  pages: async (c, query) => {
    const found = await c.store.listClients({ filter: "all", query: query.search ?? undefined, now: c.now });
    return paged(
      found.map((r) => ({ id: r.client.id, title: r.user.name, subtitle: r.user.email, meta: [r.apps.flatMap((a) => (a.app ? [appName(c, a.app)] : [])).join(", ")] })),
      { ...query, search: null },
    );
  },
  detail: async (c, id) => {
    const [x, client] = await Promise.all([c.parent ? c.store.getCustomApp(c.parent) : null, c.store.getClientById(id)]);
    const user = client ? await c.store.getUserById(client.userId) : null;
    if (!x || !client || !user) return null;
    const apps = await appsOf(c, id);
    return {
      title: user.name,
      subtitle: user.email,
      actions: [
        {
          id: "assign",
          label: c.w(`Assign ${x.name}`, `تعيين ${x.name}`, `${x.name} ata`),
          tone: "primary",
          fields: [
            field.select("appId", c.w("Assign to", "التعيين إلى", "Atanacak"), [
              { value: "", label: c.w("Every app of this account", "كل تطبيقات هذا الحساب", "Bu hesabın tüm uygulamaları") },
              ...apps.filter((a) => !a.taken).map((a) => ({ value: a.app.id, label: appName(c, a.app) })),
            ]),
          ],
        },
      ],
      sections: [
        {
          title: `${c.w("Apps", "التطبيقات", "Uygulamalar")} (${count(c, apps.length)})`,
          lines: apps.map((a) => ({ title: appName(c, a.app), status: a.taken ? status(c.w("Has a custom app", "له تطبيق خاص", "Özel uygulaması var")) : null })),
        },
      ],
    };
  },
  acts: {
    assign: {
      action: saves(assignCustomAppAction),
      data: (c, id, _v, form) => {
        form.set("customAppId", c.parent ?? "");
        form.set("clientId", id);
      },
    },
  },
};

const LOOK_RESET = "Back to the defaults.";

/** 257 What clients changed in Studio on their apps built from it. */
export const customAppLooks: AdminCollection = {
  id: "custom-app-looks",
  parent: "custom-apps",
  icon: "palette",
  group: "clients",
  permission: "view",
  change: "custom_apps.manage",
  modern: true,
  label: (c) => c.w("What clients changed in Studio", "ما غيّره العملاء في Studio", "Müşterilerin Studio'da değiştirdikleri"),
  empty: (c) => c.w("No client has changed anything yet.", "لم يغيّر أي عميل شيئًا بعد.", "Henüz hiçbir müşteri bir şey değiştirmedi."),
  list: async (c) =>
    c.parent
      ? Promise.all((await c.store.listCustomAppLooks(c.parent)).map(async (look) => {
          const app = await c.store.getAppById(look.appId);
          return { id: look.appId, title: app ? appName(c, app) : look.appId, subtitle: joined(c, [utc(c, look.updatedAt), look.updatedBy]) };
        }))
      : [],
  detail: async (c, id) => {
    const look = c.parent ? (await c.store.listCustomAppLooks(c.parent)).find((one) => one.appId === id) : null;
    const x = look ? await c.store.getCustomApp(look.customAppId) : null;
    if (!look || !x) return null;
    const app = await c.store.getAppById(id);
    const name = app ? appName(c, app) : id;
    const fields = editorFields(editorOf(x.slug));
    return {
      title: name,
      subtitle: c.w(`Saved ${utc(c, look.updatedAt)} by ${look.updatedBy}`, `حُفظ ${utc(c, look.updatedAt)} بواسطة ${look.updatedBy}`, `${utc(c, look.updatedAt)} tarihinde ${look.updatedBy} kaydetti`),
      actions: [
        {
          id: "reset",
          label: c.w("Back to defaults", "العودة إلى الأصل", "Varsayılana dön"),
          tone: "danger",
          confirm: c.w(
            `Put ${name} back to ${x.name} as designed? The client's changes in Studio are removed and the app shows the defaults the next time it opens.`,
            `إعادة ${name} إلى تصميم ${x.name} الأصلي؟ تُحذف تغييرات العميل في Studio ويعرض التطبيق التصميم الأصلي عند فتحه.`,
            `${name}, ${x.name} uygulamasının tasarlandığı hâline dönsün mü? Müşterinin Studio'daki değişiklikleri kaldırılır ve uygulama bir sonraki açılışta varsayılanları gösterir.`,
          ),
        },
      ],
      sections: [
        {
          title: c.w("Their values", "قيمهم", "Değerleri"),
          lines: Object.entries(look.values).map(([key, value]) => ({ title: localized(fields.find((f) => f.id === key)?.label ?? { en: key }, c.lang), detail: JSON.stringify(value) })),
        },
        app ? { title: null, facts: [{ label: c.w("App", "التطبيق", "Uygulama"), value: name, to: { collection: "client-apps", item: app.id, parent: app.clientId } }] } : { title: null },
      ],
    };
  },
  acts: {
    reset: {
      action: async (data) => {
        await resetCustomAppLookAction(data);
        return good(LOOK_RESET);
      },
      data: (_c, id, _v, form) => form.set("appId", id),
    },
  },
};

export const customAppsSays: Says[] = [
  ["Saved.", "تم الحفظ.", "Kaydedildi."],
  [LOOK_RESET, "عاد التطبيق إلى التصميم الأصلي.", "Varsayılana döndü."],
  ["{} added.", "أُضيف {}.", "{} eklendi."],
  ["Type its name.", "اكتب اسمه.", "Adını yazın."],
  ["Type the website's name.", "اكتب اسم الموقع.", "Web sitesinin adını yazın."],
  ["Type the website's address, starting with https://.", "اكتب عنوان الموقع بادئًا بـ https://.", "Web sitesinin adresini https:// ile başlayarak yazın."],
  ["Choose one of the custom apps the build knows.", "اختر أحد التطبيقات الخاصة التي يعرفها البناء.", "Derlemenin bildiği özel uygulamalardan birini seçin."],
  ["Another custom app has this code.", "يوجد تطبيق خاص آخر بهذا الكود.", "Bu kod başka bir özel uygulamada."],
  ["Each line is an image address: https://… or a path starting with /.", "كل سطر عنوان صورة: https://… أو مسار يبدأ بـ /.", "Her satır bir görsel adresi olmalı: https://… ya da / ile başlayan bir yol."],
  ["That app (or that whole account) already has a custom app. Remove it first.", "لهذا التطبيق (أو للحساب كله) تطبيق خاص بالفعل. أزله أولًا.", "Bu uygulamanın (ya da tüm hesabın) zaten bir özel uygulaması var. Önce onu kaldırın."],
  ["That client or app isn't there any more.", "لم يعد هذا العميل أو التطبيق موجودًا.", "O müşteri veya uygulama artık yok."],
  ["{} assigned to Every app of {}. Its next build is made from it.", "عُيّن {} لكل تطبيقات {}. سيُصنع البناء القادم منه.", "{}, {} hesabının tüm uygulamalarına atandı. Bir sonraki derleme ondan yapılır."],
  ["{} assigned to {}. Its next build is made from it.", "عُيّن {} إلى {}. سيُصنع البناء القادم منه.", "{}, {} için atandı. Bir sonraki derleme ondan yapılır."],
  ["Over the store's limit of {} characters.", "أطول من حد المتجر ({} حرف).", "Mağazanın {} karakter sınırını aşıyor."],
  ["Choose a PNG or JPEG image.", "اختر صورة PNG أو JPEG.", "Bir PNG ya da JPEG görsel seçin."],
  ["The image is over 8 MB. Make it smaller.", "الصورة أكبر من 8 ميجابايت. صغّرها.", "Görsel 8 MB'tan büyük. Küçültün."],
];
