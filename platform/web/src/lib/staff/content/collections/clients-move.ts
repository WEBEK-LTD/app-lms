import { cancelMoveAction, confirmMoveCodeAction, copyAppAction, requestMoveAction, requestPlanMoveAction } from "@/app/actions/admin-apps";
import { COPIED, MOVE_CLOSED, NOT_COPIED } from "../../../admin/client-page";
import { MOVE_MAX_ATTEMPTS, MOVE_REFUSALS, moveWaiting } from "../../../apps/move";
import { stillRenews } from "../../../billing/subscriptions";
import type { AppMoveRequest } from "../../../data/types";
import { count, day, dayTime, fact, field, joined, saves } from "../../../owner/content/build";
import type { Action, Detail, Section } from "../../../owner/content/types";
import { getPlans } from "../../../settings/platform";
import { on } from "../build";
import type { AdminAct, AdminCollection, AdminContent } from "../types";
import { appName, appOf, appType, clientOf, forApp, told, until } from "./clients-kit";

/** 326 Admin › Clients › a client › an app: moved to another account, copied, or only its plan moved, with the owner's approval code. */

const ofApp = { group: "clients", permission: "view", parent: "client-apps", page: true, modern: true } as const;

const WARN = "warn" as const;
const askFirst = (c: AdminContent) => c.w("Ask the client first.", "اسأل العميل أولًا.", "Önce müşteriye sor.");

/** The buttons of a request that waits for the owner: their code, or taking it back. */
const waitingActions = (c: AdminContent, move: string): Action[] => [
  { id: "code", label: move, tone: "primary", fields: [field.text("code", c.w("The client's code", "رمز العميل", "Müşterinin kodu"), { required: true, max: 7, hint: c.w("The 6 digits from their email.", "الأرقام الستة من رسالته.", "E-postasındaki 6 hane.") })] },
  { id: "cancel", label: c.w("Cancel the request", "إلغاء الطلب", "İsteği iptal et"), tone: "danger", confirm: c.w("Cancel the request? The code stops working.", "هل تريد إلغاء الطلب؟ سيتوقف الرمز عن العمل.", "İstek iptal edilsin mi? Kod çalışmaz olur.") },
];

const openRequest = async (c: AdminContent, appId: string, kind: AppMoveRequest["kind"]) => {
  const open = await c.store.getOpenAppMoveRequest(appId);
  return open && open.kind === kind && moveWaiting(open, c.now) ? open : null;
};

/** Typing the owner's code and cancelling, for the request of `kind`. */
const requestActs = (kind: AppMoveRequest["kind"]): Record<string, AdminAct> => {
  const data: AdminAct["data"] = async (c, _id, _v, form) => {
    form.delete("id");
    form.delete("parent");
    form.set("requestId", (c.parent ? await openRequest(c, c.parent, kind) : null)?.id ?? "");
  };
  const closed = (query: URLSearchParams) => MOVE_CLOSED[query.get("closed") ?? ""];
  return {
    code: {
      permission: "apps.transfer",
      data,
      action: told(saves(confirmMoveCodeAction), (query) => (closed(query) ? { ok: false, text: closed(query)! } : { ok: true, text: kind === "plan" ? "The plan moved. Both accounts were emailed and the move is in both audit logs." : "The app moved to the other account. Both accounts were emailed and the move is in both audit logs." })),
    },
    cancel: { permission: "apps.transfer", data, action: told(cancelMoveAction, () => ({ ok: true, text: MOVE_CLOSED.cancelled! })) },
  };
};
const sent = () => ({ ok: true, text: "Sent. The owner got the approval code by email." });

const triesLeft = (c: AdminContent, r: AppMoveRequest) => fact(c.w("Tries left", "المحاولات المتبقية", "Kalan deneme"), count(c, MOVE_MAX_ATTEMPTS - r.attempts));

export const appMove: AdminCollection = {
  ...ofApp,
  id: "client-app-move",
  icon: "send",
  change: "apps.transfer",
  label: (c) => c.w("Move to another account", "نقل إلى حساب آخر", "Başka hesaba taşı"),
  detail: async (c): Promise<Detail | null> => {
    const found = await appOf(c, c.parent);
    if (!found) return null;
    const { app, client, user } = found;
    const waiting = await openRequest(c, app.id, "app");
    const to = waiting ? await clientOf(c, waiting.toClientId) : null;
    const name = appName(c, app);
    const head = { title: c.w(`Move ${name} to another account`, `نقل ${name} إلى حساب آخر`, `${name} uygulamasını başka hesaba taşı`), subtitle: joined(c, [appType(c, app), `${user.name} (${user.email})`]), images: [c.asset(app.iconAssetId)] };
    if (app.movedAt) return { ...head, sections: [{ title: null, tone: WARN, text: c.w("This app has moved to another account already. What stayed here is kept to read.", "انتقل هذا التطبيق بالفعل إلى حساب آخر، وما بقي هنا محفوظ للقراءة.", "Bu uygulama zaten başka bir hesaba taşındı. Burada kalanlar okumak için saklanıyor.") }] };
    if (waiting && to)
      return {
        ...head,
        sections: [
          {
            title: c.w("Waiting for the owner's approval", "بانتظار موافقة المالك", "Sahibin onayı bekleniyor"),
            tone: "info",
            text: c.w("The owner can approve on their own page from the email, or give you the code to type here.", "يمكن للمالك الموافقة من صفحته عبر الرسالة، أو إعطاؤك الرمز لتكتبه هنا.", "Sahibi e-postadaki sayfasından onaylayabilir ya da buraya yazman için kodu sana verebilir."),
            facts: [
              { label: c.w("Moves to", "ينتقل إلى", "Taşınacağı hesap"), value: `${to.user.name} (${to.user.email})`, to: { collection: "clients", item: to.client.id } },
              fact(c.w("Data", "البيانات", "Veriler"), waiting.moveData ? c.w("Moves", "تنتقل", "Taşınır") : c.w("Stays", "تبقى", "Kalır")),
              fact(c.w("Subscription", "الاشتراك", "Abonelik"), waiting.moveSubscription ? c.w("Moves", "ينتقل", "Taşınır") : c.w("Stays", "يبقى", "Kalır")),
              fact(c.w("The code went to", "أُرسل الرمز إلى", "Kodun gittiği adres"), user.email),
              fact(c.w("It works until", "يعمل حتى", "Şu saate kadar çalışır"), `${dayTime(c, waiting.expiresAt, "Europe/Istanbul")} (${c.w("Istanbul time", "بتوقيت إسطنبول", "İstanbul saati")})`),
              triesLeft(c, waiting),
            ],
          },
        ],
        actions: waitingActions(c, c.w("Move it now", "نقله الآن", "Şimdi taşı")),
      };
    const line = (english: string, arabic: string, turkish: string) => ({ title: c.w(english, arabic, turkish) });
    return {
      ...head,
      sections: [
        { title: c.w("From", "من", "Nereden"), facts: [{ label: c.w("Account", "الحساب", "Hesap"), value: `${user.name} (${user.email})`, to: { collection: "clients", item: client.id } }] },
        {
          title: c.w("Always moves", "ينتقل دائمًا", "Her zaman taşınır"),
          lines: [
            line("The app: its design, Studio project, pages and screens", "التطبيق: تصميمه ومشروعه في الاستوديو وصفحاته وشاشاته", "Uygulama: tasarımı, Studio projesi, sayfaları ve ekranları"),
            line("Its content, media, settings and languages", "محتواه ووسائطه وإعداداته ولغاته", "İçeriği, medyası, ayarları ve dilleri"),
            line("Its builds and store listings", "نسخه وبياناته في المتاجر", "Derlemeleri ve mağaza sayfaları"),
            line("Its integrations and keys (website, payments, push, stores)", "ارتباطاته ومفاتيحه (الموقع والمدفوعات والإشعارات والمتاجر)", "Bağlantıları ve anahtarları (site, ödeme, bildirim, mağazalar)"),
          ],
        },
        {
          title: c.w("Moves when you choose it, else stays", "ينتقل إذا اخترته، وإلا يبقى", "Seçersen taşınır, seçmezsen kalır"),
          lines: [
            { ...line("Its data: customers and users, orders, bookings, payments, messages and activity", "بياناته: العملاء والمستخدمون والطلبات والحجوزات والمدفوعات والرسائل والنشاط", "Verileri: müşteriler ve kullanıcılar, siparişler, rezervasyonlar, ödemeler, mesajlar ve etkinlik"), detail: c.w("When it stays: archived and readable, never deleted", "إذا بقيت: تُحفظ للقراءة ولا تُحذف أبدًا", "Kalırsa: arşivlenir, okunabilir, asla silinmez") },
            { ...line("Its subscription: the plan or license with its end date, storage packs and add-ons", "اشتراكه: الباقة أو الترخيص بتاريخ انتهائه وحزم التخزين والإضافات", "Aboneliği: bitiş tarihiyle plan veya lisans, depolama paketleri ve ek hizmetler"), detail: c.w("When it stays: the app arrives without a plan, like a new app", "إذا بقي: يصل التطبيق بلا باقة مثل تطبيق جديد", "Kalırsa: uygulama yeni bir uygulama gibi plansız gelir") },
          ],
        },
        { title: c.w("Always stays in this account", "يبقى دائمًا في هذا الحساب", "Her zaman bu hesapta kalır"), lines: [line("Past invoices, with the account that paid them", "الفواتير السابقة، مع الحساب الذي دفعها", "Geçmiş faturalar, onları ödeyen hesapta")] },
        {
          title: null,
          tone: "info",
          text: c.w(
            `Ask the client before moving data or subscriptions. Nothing is charged or refunded; the owner (${user.email}) gets a 6-digit code by email and approves on their page, or gives you the code. A plan or add-on that renews on its own by card or PayPal stops renewing with the move, so this account isn't charged for an app it no longer has; if the subscription moves, the new account pays for the next period on the Plan page.`,
            `اسأل العميل قبل نقل البيانات أو الاشتراكات. لا يُخصم شيء ولا يُرد؛ يصل المالك (${user.email}) رمز من 6 أرقام بالبريد فيوافق من صفحته أو يعطيك الرمز. الباقة أو الإضافة التي تتجدد تلقائيًا بالبطاقة أو PayPal يتوقف تجديدها مع النقل حتى لا يُخصم من هذا الحساب ثمن تطبيق لم يعد لديه؛ وإذا انتقل الاشتراك يدفع الحساب الجديد الفترة التالية من صفحة الباقة.`,
            `Verileri veya abonelikleri taşımadan önce müşteriye sor. Ücret alınmaz, iade yapılmaz; sahibine (${user.email}) e-postayla 6 haneli bir kod gider, sayfasından onaylar veya kodu sana verir. Kart veya PayPal ile kendiliğinden yenilenen plan ya da ek hizmet taşınmayla durur, böylece bu hesap artık olmayan bir uygulama için ödemez; abonelik taşınırsa sonraki dönemi yeni hesap Plan sayfasından öder.`,
          ),
        },
      ],
      actions: [
        {
          id: "move",
          label: c.w("Send approval code to the client", "إرسال رمز الموافقة إلى العميل", "Onay kodunu müşteriye gönder"),
          tone: "primary",
          fields: [
            field.find("toClientId", c.w("The account it goes to", "الحساب الذي ينتقل إليه", "Gideceği hesap"), { collection: "clients" }, { required: true, hint: c.w("Search by email or name.", "ابحث بالبريد أو الاسم.", "E-posta veya adla ara.") }),
            field.switch("moveData", c.w("Move the app's data", "نقل بيانات التطبيق", "Uygulamanın verilerini taşı"), { hint: c.w("Customers and users, orders, bookings, messages and activity go to the other account. Off: they stay in this account, archived and readable.", "ينتقل العملاء والمستخدمون والطلبات والحجوزات والرسائل والنشاط إلى الحساب الآخر. عند الإيقاف: تبقى في هذا الحساب محفوظة للقراءة.", "Müşteriler ve kullanıcılar, siparişler, rezervasyonlar, mesajlar ve etkinlik diğer hesaba gider. Kapalıysa: bu hesapta arşivlenir ve okunabilir.") }),
            field.switch("moveSubscription", c.w("Move the subscription", "نقل الاشتراك", "Aboneliği taşı"), { hint: c.w("The plan or license goes to the other account with its end date. Off: the app arrives there without a plan, like a new app, and this account keeps it.", "تنتقل الباقة أو الترخيص إلى الحساب الآخر بتاريخ الانتهاء نفسه. عند الإيقاف: يصل التطبيق بلا باقة مثل تطبيق جديد، وتبقى الباقة في هذا الحساب.", "Plan veya lisans bitiş tarihiyle diğer hesaba gider. Kapalıysa: uygulama oraya yeni bir uygulama gibi plansız gider, plan bu hesapta kalır.") }),
          ],
          values: { toClientId: "", moveData: on(true), moveSubscription: on(true) },
        },
      ],
    };
  },
  acts: { move: { action: told(saves(requestMoveAction), sent), permission: "apps.transfer", data: (c, _id, _v, form) => forApp(c, c.parent, form) }, ...requestActs("app") },
};

const COPY_AR: readonly (readonly [string, string])[] = [
  ["التصميم ومشروع الاستوديو وصفحاته وشاشاته", "Tasarım, Studio projesi, sayfaları ve ekranları"],
  ["المنتجات والأقسام والخيارات والإضافات", "Ürünler, kategoriler, seçenekler ve ekler"],
  ["الدورات بأقسامها ودروسها واختباراتها وإعدادات الشهادات", "Bölümleri, dersleri, sınavları ve sertifika ayarlarıyla kurslar"],
  ["الخدمات والفعاليات وتعريفات تذاكرها والعروض والمقالات", "Hizmetler, etkinlikler ve bilet tanımları, ilanlar, makaleler"],
  ["قوائم الطعام وقوائم المطاعم ومناطق التوصيل ومواعيده ورسائل البطاقات", "Yemek menüleri ve restoran menüleri, teslimat bölgeleri ve saatleri, kart mesajları"],
  ["تعريفات الكوبونات (تبدأ الأعداد من الصفر)", "Kupon tanımları (sayaçlar sıfırdan başlar)"],
  ["الوسائط والخطوط واللغات والإعدادات", "Medya, yazı tipleri, diller ve ayarlar"],
];
const KEPT_AR: readonly (readonly [string, string])[] = [
  ["الأسرار: مفاتيح بوابات الدفع ومفاتيح التوقيع وبيانات الإشعارات ورموز الواجهة البرمجية", "Gizli bilgiler: ödeme anahtarları, imza anahtarları, bildirim kimlik bilgileri, API belirteçleri"],
  ["العملاء والمستخدمون والأعضاء والطلاب وتقدمهم", "Müşteriler ve kullanıcılar, üyeler, öğrenciler ve ilerlemeleri"],
  ["الطلبات والحجوزات والمدفوعات والرسائل", "Siparişler, rezervasyonlar, ödemeler ve mesajlar"],
  ["النسخ وبيانات المتاجر", "Derlemeler ve mağaza sayfaları"],
  ["الباقة أو الترخيص: تبدأ النسخة كما يبدأ التطبيق الجديد", "Plan veya lisans: kopya yeni bir uygulama gibi başlar"],
];
const listed = (c: AdminContent, title: string, lines: readonly string[], words: readonly (readonly [string, string])[]): Section => ({ title, lines: lines.map((l, i) => ({ title: c.w(l, words[i]?.[0] ?? l, words[i]?.[1] ?? l) })) });

export const appCopy: AdminCollection = {
  ...ofApp,
  id: "client-app-copy",
  icon: "content_paste",
  change: "apps.copy",
  label: (c) => c.w("Copy an app", "نسخ تطبيق", "Uygulama kopyala"),
  detail: async (c) => {
    const found = await appOf(c, c.parent);
    if (!found) return null;
    const { app, client, user } = found;
    const name = appName(c, app);
    return {
      title: c.w(`Copy ${name}`, `نسخ ${name}`, `${name} uygulamasını kopyala`),
      subtitle: joined(c, [appType(c, app), `${user.name} (${user.email})`]),
      images: [c.asset(app.iconAssetId)],
      sections: [
        { title: null, text: c.w("The copy goes into the same account unless you choose another one.", "تذهب النسخة إلى الحساب نفسه ما لم تختر حسابًا آخر.", "Başka bir hesap seçmezsen kopya aynı hesaba gider."), facts: [{ label: c.w("The same account", "الحساب نفسه", "Aynı hesap"), value: `${user.name} (${user.email})`, to: { collection: "clients", item: client.id } }] },
        listed(c, c.w("Copied", "يُنسخ", "Kopyalanır"), COPIED, COPY_AR),
        listed(c, c.w("Never copied", "لا يُنسخ أبدًا", "Asla kopyalanmaz"), NOT_COPIED, KEPT_AR),
      ],
      actions: app.movedAt
        ? []
        : [
            {
              id: "copy",
              label: c.w("Copy the app", "نسخ التطبيق", "Uygulamayı kopyala"),
              tone: "primary",
              fields: [
                field.text("name", c.w("The copy's name", "اسم النسخة", "Kopyanın adı"), { required: true, max: 60 }),
                field.find("toClientId", c.w("Into another account", "إلى حساب آخر", "Başka bir hesaba"), { collection: "clients" }, { hint: c.w("Empty: the same account. Search by email or name.", "فارغ: الحساب نفسه. ابحث بالبريد أو الاسم.", "Boşsa: aynı hesap. E-posta veya adla ara.") }),
              ],
              values: { name: `${name} (${c.w("copy", "نسخة", "kopya")})`.slice(0, 60), toClientId: "" },
            },
          ],
    };
  },
  acts: {
    copy: {
      permission: "apps.copy",
      action: told(saves(copyAppAction), (query) => ({ ok: true, text: query.get("done") === "copied-media" ? "The app was copied, but some Media files couldn't be copied: the audit log names them." : "The app was copied. It starts without a plan, like a new app." })),
      data: async (c, _id, values, form) => {
        await forApp(c, c.parent, form);
        // No account chosen: the app's own.
        if (!values.toClientId) form.set("toClientId", String(form.get("clientId")));
      },
    },
  },
};

export const planMove: AdminCollection = {
  ...ofApp,
  id: "client-plan-move",
  icon: "card_membership",
  change: "apps.transfer",
  label: (c) => c.w("Move the plan to another app", "نقل الباقة إلى تطبيق آخر", "Planı başka uygulamaya taşı"),
  detail: async (c): Promise<Detail | null> => {
    const found = await appOf(c, c.parent);
    if (!found) return null;
    const { app, client, user } = found;
    const name = appName(c, app);
    const [license, plans, subscriptions, waiting, siblings] = await Promise.all([
      c.store.getLicenseForApp(client.id, app.id),
      getPlans(c.store),
      c.store.listYallappSubscriptions({ appId: app.id, limit: 100 }),
      openRequest(c, app.id, "plan"),
      c.store.listAppsByClient(client.id),
    ]);
    const head = { title: c.w(`Move the plan of ${name} to another app`, `نقل باقة ${name} إلى تطبيق آخر`, `${name} planını başka uygulamaya taşı`), subtitle: joined(c, [appType(c, app), `${user.name} (${user.email})`]), images: [c.asset(app.iconAssetId)] };
    if (!license) return { ...head, sections: [{ title: null, tone: WARN, text: c.k(MOVE_REFUSALS.no_plan) }] };
    const renews = subscriptions.some((s) => s.clientId === client.id && stillRenews(s));
    const plan: Section = {
      title: c.w("The plan", "الباقة", "Plan"),
      facts: [
        fact(c.w("Plan", "الباقة", "Plan"), `${plans[license.plan].name} ${until(c, license.expiresAt)}`),
        license.nextPlan && license.nextPlanAt ? fact(c.w("Then", "ثم", "Sonra"), c.w(`${plans[license.nextPlan].name} on ${day(c, license.nextPlanAt)}`, `${plans[license.nextPlan].name} في ${day(c, license.nextPlanAt)}`, `${day(c, license.nextPlanAt)} tarihinde ${plans[license.nextPlan].name}`)) : null,
        fact(c.w("Renewal", "التجديد", "Yenileme"), renews ? c.w("Renewed on its own by Stripe or PayPal", "تجدده Stripe أو PayPal تلقائيًا", "Stripe veya PayPal kendiliğinden yeniliyor") : c.w("By card or by the team; nothing renews on its own", "بالبطاقة أو من الفريق؛ لا شيء يتجدد تلقائيًا", "Kartla veya ekip tarafından; kendiliğinden yenilenen yok")),
      ],
      text: [
        renews
          ? c.w(
              `It goes on renewing for another app of this account. For another account's app it stops, because ${user.name} pays it: its owner pays from the next period on.`,
              `يستمر التجديد إذا كان التطبيق الآخر في هذا الحساب. أما إذا كان في حساب آخر فيتوقف لأن ${user.name} هو من يدفعه، ويدفع مالك التطبيق من الفترة التالية.`,
              `Bu hesabın başka bir uygulaması için yenilenmeye devam eder. Başka hesabın uygulaması içinse durur, çünkü onu ${user.name} ödüyor: sonraki dönemden itibaren sahibi öder.`,
            )
          : null,
        c.w(
          `${name} goes back to having no plan, like a new app; the app it goes to gets the same end date, with the add-ons and storage packs bought with it. Past invoices stay where they are. A website that had activated the license is released, and the license key is replaced.`,
          `يعود ${name} بلا باقة مثل تطبيق جديد، ويحصل التطبيق الآخر على تاريخ الانتهاء نفسه مع الإضافات وحزم التخزين المشتراة معها. تبقى الفواتير السابقة مكانها. ويُفصل الموقع الذي فعّل الترخيص ويُستبدل مفتاح الترخيص.`,
          `${name} yeni bir uygulama gibi plansız kalır; gittiği uygulama aynı bitiş tarihini, birlikte alınan ek hizmet ve depolama paketleriyle alır. Geçmiş faturalar yerinde kalır. Lisansı etkinleştirmiş site serbest bırakılır ve lisans anahtarı değişir.`,
        ),
      ]
        .filter(Boolean)
        .join("\n\n"),
    };
    const to = waiting?.toAppId ? await appOf(c, waiting.toAppId) : null;
    if (waiting && to)
      return {
        ...head,
        sections: [
          plan,
          {
            title: c.w("Waiting for the owner's approval", "بانتظار موافقة المالك", "Sahibin onayı bekleniyor"),
            tone: "info",
            facts: [
              { label: c.w("Moves to", "تنتقل إلى", "Taşınacağı uygulama"), value: joined(c, [appName(c, to.app), to.user.name]), to: { collection: "client-apps", item: to.app.id, parent: to.client.id } },
              fact(c.w("The code went to", "أُرسل الرمز إلى", "Kodun gittiği adres"), user.email),
              triesLeft(c, waiting),
            ],
          },
        ],
        actions: waitingActions(c, c.w("Move the plan now", "نقل الباقة الآن", "Planı şimdi taşı")),
      };
    const mine = siblings.filter((a) => a.id !== app.id && !a.movedAt);
    const OTHER = "other";
    return {
      ...head,
      sections: [
        plan,
        {
          title: null,
          tone: "info",
          text: `${askFirst(c)} ${c.w(
            "Nothing is charged or refunded; the owner gets a 6-digit code by email and approves on their page, or gives you the code. If the plan renews on its own by card or PayPal, that goes on for an app of the same account, and stops when the app is another account's: its owner pays for the next period on the Plan page.",
            "لا يُخصم شيء ولا يُرد؛ يصل المالك رمز من 6 أرقام بالبريد فيوافق من صفحته أو يعطيك الرمز. إذا كانت الباقة تتجدد تلقائيًا بالبطاقة أو PayPal فيستمر ذلك لتطبيق في الحساب نفسه، ويتوقف إذا كان التطبيق في حساب آخر، ويدفع مالكه الفترة التالية من صفحة الباقة.",
            "Ücret alınmaz, iade yapılmaz; sahibine e-postayla 6 haneli bir kod gider, sayfasından onaylar veya kodu sana verir. Plan kart veya PayPal ile kendiliğinden yenileniyorsa aynı hesabın uygulaması için sürer, başka hesabınki içinse durur: sahibi sonraki dönemi Plan sayfasından öder.",
          )}`,
        },
      ],
      actions: [
        {
          id: "move",
          label: c.w("Send approval code to the client", "إرسال رمز الموافقة إلى العميل", "Onay kodunu müşteriye gönder"),
          tone: "primary",
          fields: [
            field.select("toAppId", c.w("The app it goes to", "التطبيق الذي تنتقل إليه", "Gideceği uygulama"), [...mine.map((a) => ({ value: a.id, label: joined(c, [appName(c, a), appType(c, a)]) })), { value: OTHER, label: c.w("An app of another account", "تطبيق في حساب آخر", "Başka hesabın uygulaması") }], { required: true, hint: mine.length ? undefined : c.w("This account has no other app.", "لا يوجد تطبيق آخر في هذا الحساب.", "Bu hesapta başka uygulama yok.") }),
            field.find("otherApp", c.w("The other account's app", "تطبيق الحساب الآخر", "Diğer hesabın uygulaması"), { collection: "client-apps" }, { required: true, when: { field: "toAppId", is: [OTHER] }, hint: c.w("Search by the app's name, or its owner's name or email.", "ابحث باسم التطبيق أو اسم مالكه أو بريده.", "Uygulamanın adıyla ya da sahibinin adı veya e-postasıyla ara.") }),
          ],
          values: { toAppId: mine[0]?.id ?? OTHER, otherApp: "" },
        },
      ],
    };
  },
  acts: {
    move: {
      action: told(saves(requestPlanMoveAction), sent),
      permission: "apps.transfer",
      data: async (c, _id, values, form) => {
        await forApp(c, c.parent, form);
        if (values.toAppId === "other") form.set("toAppId", values.otherApp ?? "");
        form.delete("otherApp");
      },
    },
    ...requestActs("plan"),
  },
};
