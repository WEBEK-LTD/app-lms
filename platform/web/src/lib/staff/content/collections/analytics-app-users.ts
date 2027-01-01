import { appUsersReport, appUsersTables, CRASH_RUNS_MIN, readAppUsers, type KeyRow } from "../../../admin/business/app-users";
import { countryLabel, languageLabel, shareText } from "../../../admin/business/common";
import { screenName } from "../../../analytics/screens";
import { count } from "../../../owner/content/build";
import { percent, type Period } from "../../../site-analytics/period";
import type { AdminContent } from "../types";
import { analyticsPage, chart, country, cut, daysText, language, list, named, once, overTime, rank, row, slotNames, sum, table, tiles, words } from "./analytics-kit";
import { linksOf } from "./home-links";

/** 326 Admin › Analytics › App users: what people do in every client's app, all apps together. */

const read = (c: AdminContent, period: Period) => once(c, "app-users", () => readAppUsers({ store: c.store, period, now: c.now }).then((facts) => ({ facts, r: appUsersReport(facts, period, c.now) })));

export const appUsers = analyticsPage({
  id: "analytics-app-users",
  csv: { title: "App users", tables: async (c, period) => appUsersTables((await read(c, period)).r) },
  build: async (c, period, f) => {
    const { facts, r } = await read(c, period);
    const w = words(c);
    const n = (value: number) => count(c, value);
    const byDay = r.slots.by === "day";
    const crashes = (await linksOf(c, ["/admin/crashes"]))("/admin/crashes");
    // The report names these in English and adds up the same names: each is named again from its key.
    const again = (metric: string, english: (key: string) => string, own: (key: string) => string) => new Map(facts.byKey.filter((x) => x.metric === metric).map((x) => [english(x.key), own(x.key)]));
    const upper = (k: string) => (k === "unknown" ? k : k.toUpperCase());
    const countries = again("country", (k) => countryLabel(upper(k)), (k) => country(c, upper(k)));
    const languages = again("language", (k) => languageLabel(k), (k) => language(c, k));
    const screens = again("screen", (k) => screenName(k), (k) => screenName(k, c.lang));
    const nobody = c.w("Nobody opened an app in these days.", "لم يفتح أحد أي تطبيق في هذه الأيام.", "Bu günlerde kimse uygulama açmadı.");
    const uncounted = c.w("Nothing was counted in these days.", "لم يُحسب شيء في هذه الأيام.", "Bu günlerde bir şey sayılmadı.");
    const noInstalls = c.w("No app was opened for the first time in these days.", "لم يُفتح أي تطبيق لأول مرة في هذه الأيام.", "Bu günlerde hiçbir uygulama ilk kez açılmadı.");
    const activeDays = c.w("Active days", "أيام النشاط", "Aktif gün");
    const opens = c.w("App opens", "مرات فتح التطبيقات", "Uygulama açılışı");
    const first = c.w("First opens", "أول فتح", "İlk açılış");
    const free = c.w("Without a crash", "بدون أعطال", "Çökmeden");
    const times = c.w("Times", "المرات", "Kez");
    const ranked = (title: string, head: string, rows: KeyRow[], more: { unit?: string; apps?: boolean; empty?: string; text?: string; name?: (name: string) => string; draw?: "share" } = {}) =>
      rank(c, { title, text: more.text, first: head, unit: more.unit ?? activeDays, columns: more.apps === false ? [] : [w.apps], empty: more.empty ?? uncounted, draw: more.draw, rows: rows.map((x) => ({ name: (more.name ?? ((name) => named(c, name)))(x.name), value: x.count, cells: more.apps === false ? [] : [n(x.apps)] })) });
    const from = (names: Map<string, string>) => (name: string) => names.get(name) ?? name;
    return {
      text: c.w("What people do in our clients' apps, all apps together. Demo apps are left out.", "ما يفعله الناس في تطبيقات عملائنا، كل التطبيقات معًا. لا تدخل التطبيقات التجريبية.", "İnsanların müşterilerimizin uygulamalarında yaptıkları, tüm uygulamalar birlikte. Demo uygulamalar dahil değildir."),
      sections: [
        {
          title: null,
          tone: "info",
          text: c.w(
            "An app counts phones, not people, each day on its own and in its own time zone. A phone with two of our apps counts in both. The totals of a day are added up at night, or when a client opens their own Analytics, so today can be missing. An app's older days are deleted after the time its plan keeps them, so a long period, or the one before it, can be short of some.",
            "يحسب التطبيق الهواتف وليس الأشخاص، كل يوم وحده وبتوقيته المحلي. الهاتف الذي عليه تطبيقان من تطبيقاتنا يُحسب في كليهما. تُجمع أرقام اليوم ليلًا أو عندما يفتح العميل تحليلاته، لذلك قد يغيب اليوم الحالي. تُحذف الأيام القديمة بعد المدة التي تحفظها الباقة، لذلك قد تنقص بعض الأيام في الفترات الطويلة أو في الفترة السابقة لها.",
            "Uygulama kişileri değil telefonları sayar; her günü ayrı ve kendi saat diliminde. İki uygulamamız olan telefon ikisinde de sayılır. Günün toplamları gece veya müşteri kendi Analizler'ini açınca toplanır; bu yüzden bugün eksik olabilir. Uygulamanın eski günleri planının sakladığı süreden sonra silinir; uzun bir dönemde veya öncekinde bazıları eksik olabilir.",
          ),
        },
        tiles(c, null, period, [
          { label: opens, value: n(r.now.opens), now: r.now.opens, before: r.before.opens, hint: c.w(`In ${n(r.appsUsed)} of ${n(r.apps)} apps`, `في ${n(r.appsUsed)} من أصل ${n(r.apps)} من التطبيقات`, `${n(r.apps)} uygulamanın ${n(r.appsUsed)} tanesinde`) },
          { label: c.w("Phones active a day", "الهواتف النشطة في اليوم", "Günlük aktif telefon"), value: n(r.now.activeADay), now: r.now.activeADay, before: r.before.activeADay, hint: c.w("On average over these days", "في المتوسط خلال هذه الأيام", "Bu günlerin ortalaması") },
          { label: first, value: n(r.now.installs), now: r.now.installs, before: r.before.installs, hint: c.w("Installs that were opened. One never opened isn't known", "تطبيقات ثُبتت وفُتحت. ما لم يُفتح لا نعرفه", "Açılan kurulumlar. Hiç açılmayan bilinmez") },
          r.now.active30 !== null && { label: c.w("Phones active in 30 days", "الهواتف النشطة في 30 يومًا", "30 günde aktif telefon"), value: n(r.now.active30), now: r.now.active30, before: r.before.active30, hint: c.w("Each phone once in each app, in the 30 days up to the end", "كل هاتف مرة في كل تطبيق خلال 30 يومًا حتى النهاية", "Her telefon her uygulamada bir kez, sona kadar 30 günde") },
          { label: c.w("Purchases started", "عمليات شراء بدأت", "Başlayan satın alma"), value: n(r.now.purchases), now: r.now.purchases, before: r.before.purchases, hint: c.w("Went to pay. Whether they paid isn't known here", "انتقلوا إلى الدفع. لا نعرف هنا إن دفعوا", "Ödemeye gitti. Ödedikleri burada bilinmez") },
          { label: c.w("Notifications", "الإشعارات", "Bildirim"), value: n(r.now.notified), now: r.now.notified, before: r.before.notified, hint: c.w("Phones reached by the ones we send", "هواتف وصلتها الإشعارات التي نرسلها", "Gönderdiklerimizin ulaştığı telefonlar") },
          { label: c.w("Notifications opened", "إشعارات فُتحت", "Açılan bildirim"), value: n(r.now.opened), now: r.now.opened, before: r.before.opened, hint: c.w("Also the ones a client's own website sends", "ومنها ما يرسله موقع العميل نفسه", "Müşterinin kendi sitesinin gönderdikleri de") },
          { label: c.w("Runs without a crash", "تشغيل بدون أعطال", "Çökmeyen çalıştırma"), value: shareText(r.now.crashFree), hint: c.w(`Of ${n(r.now.runs)} runs. Before: ${shareText(r.before.crashFree)}`, `من ${n(r.now.runs)} مرة تشغيل. من قبل: ${shareText(r.before.crashFree)}`, `${n(r.now.runs)} çalıştırmadan. Önce: ${shareText(r.before.crashFree)}`) },
        ]),
        overTime(c, f, { key: "opens", title: byDay ? c.w("App opens by day", "فتح التطبيقات حسب اليوم", "Güne göre uygulama açılışları") : c.w("App opens by month", "فتح التطبيقات حسب الشهر", "Aya göre uygulama açılışları"), unit: opens, slots: r.slots, now: r.opens.now, before: r.opens.before, empty: nobody }),
        overTime(c, f, {
          key: "active",
          title: byDay ? c.w("Phones active each day", "الهواتف النشطة كل يوم", "Her gün aktif telefonlar") : c.w("Phones active a day, by month", "الهواتف النشطة في اليوم حسب الشهر", "Aya göre günlük aktif telefonlar"),
          text: byDay ? c.w("Each phone once a day in each app. Don't add the days up: most phones come back.", "كل هاتف مرة في اليوم في كل تطبيق. لا تجمع الأيام: معظم الهواتف تعود.", "Her telefon her uygulamada günde bir kez. Günleri toplamayın: çoğu telefon geri gelir.") : c.w("The month's average of the phones active each day.", "متوسط الهواتف النشطة يوميًا خلال الشهر.", "Her gün aktif telefonların aylık ortalaması."),
          unit: byDay ? c.w("Phones active", "الهواتف النشطة", "Aktif telefon") : c.w("A day, on average", "في اليوم في المتوسط", "Günlük ortalama"),
          slots: r.slots,
          now: r.active.now,
          before: r.active.before,
          empty: nobody,
          total: false,
        }),
        overTime(c, f, { key: "installs", title: byDay ? c.w("First opens by day", "أول فتح حسب اليوم", "Güne göre ilk açılışlar") : c.w("First opens by month", "أول فتح حسب الشهر", "Aya göre ilk açılışlar"), text: c.w("The first time an app was opened on a phone.", "أول مرة يُفتح فيها التطبيق على الهاتف.", "Uygulamanın bir telefonda ilk açılışı."), unit: first, slots: r.slots, now: r.installs.now, before: r.installs.before, empty: noInstalls }),
        {
          title: c.w("Do they come back?", "هل يعودون؟", "Geri geliyorlar mı?"),
          text:
            c.w("Of the phones that opened an app for the first time in these days, the ones that opened it again 1, 7 and 30 days later, on that very day. Only the first opens old enough are counted.", "من الهواتف التي فتحت تطبيقًا لأول مرة في هذه الأيام، ما فتحه مرة أخرى بعد يوم و7 أيام و30 يومًا في ذلك اليوم تحديدًا. لا نحسب إلا ما مرّ عليه وقت كافٍ.", "Bu günlerde uygulamayı ilk kez açan telefonlardan 1, 7 ve 30 gün sonra, tam o gün yeniden açanlar. Yalnızca yeterince eski ilk açılışlar sayılır.") +
            (r.returning.some((x) => x.installs) ? "" : `\n${c.w("It is too early to tell, or no app was opened for the first time in these days.", "الوقت مبكر لمعرفة ذلك، أو لم يُفتح أي تطبيق لأول مرة في هذه الأيام.", "Söylemek için erken veya bu günlerde hiçbir uygulama ilk kez açılmadı.")}`),
          table: r.returning.some((x) => x.installs)
            ? table([c.w("Later", "بعد", "Sonra"), first, c.w("Came back", "عادوا", "Geri gelen"), w.share], r.returning.map((x) => row([daysText(c, x.days), x.installs ? n(x.installs) : c.w("Too early", "مبكر جدًا", "Çok erken"), x.installs ? n(x.returned) : "–", shareText(x.rate)])))
            : null,
        },
        rank(c, {
          title: c.w("Busiest apps", "التطبيقات الأكثر استخدامًا", "En yoğun uygulamalar"),
          first: c.w("App", "التطبيق", "Uygulama"),
          unit: opens,
          columns: [first, c.w("Phones a day", "هواتف في اليوم", "Günlük telefon"), free],
          empty: nobody,
          rows: r.busiest.map((a) => ({ name: named(c, a.name), note: a.client, value: a.opens, cells: [n(a.installs), n(a.activeADay), a.runs >= CRASH_RUNS_MIN ? shareText(a.crashFree) : "–"], to: { collection: "clients", item: a.clientId } })),
        }),
        rank(c, { title: c.w("Kinds of app", "أنواع التطبيقات", "Uygulama türleri"), first: c.w("Kind", "النوع", "Tür"), unit: opens, columns: [c.w("Apps in use", "تطبيقات مستخدمة", "Kullanılan uygulama"), first], empty: nobody, rows: r.byKind.map((k) => ({ name: named(c, k.name), value: k.opens, cells: [n(k.apps), n(k.installs)] })) }),
        ranked(c.w("Most viewed screens", "الشاشات الأكثر مشاهدة", "En çok görülen ekranlar"), c.w("Screen", "الشاشة", "Ekran"), r.screens, { unit: w.views, apps: false, empty: c.w("No screen was counted in these days.", "لم تُحسب أي شاشة في هذه الأيام.", "Bu günlerde ekran sayılmadı."), name: from(screens) }),
        {
          title: c.w("What they do", "ماذا يفعلون", "Ne yapıyorlar"),
          text: [
            c.w("How many times, not how many people.", "عدد المرات وليس عدد الأشخاص.", "Kaç kişi değil, kaç kez."),
            !r.actions.length && uncounted,
            r.purchaseValue.length > 0 && c.w(`The price on the purchases started: ${list(c, r.purchaseValue.map((v) => sum(c, v.cents, v.currency)))}. It isn't money taken: many are never paid, and an app can leave the price out.`, `قيمة عمليات الشراء التي بدأت: ${list(c, r.purchaseValue.map((v) => sum(c, v.cents, v.currency)))}. هذه ليست أموالًا محصّلة: كثير منها لا يُدفع، وقد لا يرسل التطبيق السعر.`, `Başlayan satın almaların fiyatı: ${list(c, r.purchaseValue.map((v) => sum(c, v.cents, v.currency)))}. Bu alınan para değildir: çoğu hiç ödenmez ve uygulama fiyatı belirtmeyebilir.`),
          ].filter(Boolean).join("\n"),
          table: table([c.w("Action", "الإجراء", "Eylem"), times, w.before], r.actions.map((a) => row([named(c, a.name), n(a.now), n(a.before)]))),
        },
        { title: null, tone: "info", text: c.w("The next lists count active days: a phone active on five days counts five times, so an app people open often weighs more.", "القوائم التالية تحسب أيام النشاط: الهاتف النشط في خمسة أيام يُحسب خمس مرات، لذلك يزيد وزن التطبيق الذي يُفتح كثيرًا.", "Sonraki listeler aktif günleri sayar: beş gün aktif olan telefon beş kez sayılır; sık açılan uygulama daha ağır basar.") },
        ranked(c.w("iPhone and Android", "iPhone وAndroid", "iPhone ve Android"), c.w("Phone", "الهاتف", "Telefon"), r.platforms, { draw: "share" }),
        ranked(c.w("System versions", "إصدارات النظام", "Sistem sürümleri"), c.w("System", "النظام", "Sistem"), r.systems),
        ranked(c.w("Countries", "الدول", "Ülkeler"), w.country, r.countries, { apps: false, name: from(countries) }),
        ranked(c.w("Languages", "اللغات", "Diller"), c.w("Language", "اللغة", "Dil"), r.languages, { apps: false, name: from(languages), text: c.w("The language the app is used in.", "اللغة التي يُستخدم بها التطبيق.", "Uygulamanın kullanıldığı dil.") }),
        ranked(c.w("App versions", "إصدارات التطبيقات", "Uygulama sürümleri"), c.w("Version", "الإصدار", "Sürüm"), r.versions, { text: c.w("Each client numbers their own app, so one version here can be many apps'.", "يرقّم كل عميل تطبيقه بنفسه، لذلك قد يكون الإصدار الواحد هنا لتطبيقات كثيرة.", "Her müşteri kendi uygulamasını numaralar; buradaki bir sürüm birçok uygulamanın olabilir.") }),
        ranked(c.w("Where installs came from", "من أين جاء التثبيت", "Kurulumlar nereden geldi"), c.w("Store", "المتجر", "Mağaza"), r.installedFrom, { unit: first, empty: noInstalls }),
        ranked(c.w("Links that opened an app", "روابط فتحت تطبيقًا", "Uygulama açan bağlantılar"), c.w("How", "كيف", "Nasıl"), r.links, { unit: times, empty: c.w("No link opened an app in these days.", "لم يفتح أي رابط تطبيقًا في هذه الأيام.", "Bu günlerde hiçbir bağlantı uygulama açmadı.") }),
        ranked(c.w("Campaigns on those links", "الحملات في تلك الروابط", "O bağlantılardaki kampanyalar"), c.w("Campaign", "الحملة", "Kampanya"), r.campaigns, { unit: times, name: (x) => x, empty: c.w("No link had a campaign's name on it.", "لم يحمل أي رابط اسم حملة.", "Hiçbir bağlantıda kampanya adı yoktu.") }),
        overTime(c, f, {
          key: "notifications",
          title: byDay ? c.w("Notifications by day", "الإشعارات حسب اليوم", "Güne göre bildirimler") : c.w("Notifications by month", "الإشعارات حسب الشهر", "Aya göre bildirimler"),
          text: c.w("Phones reached by the notifications sent from the dashboard and the automatic ones. What a client's own website sends is known only when it is opened, so the two can't be made into one share.", "هواتف وصلتها الإشعارات المرسلة من لوحة التحكم والإشعارات التلقائية. ما يرسله موقع العميل لا نعرفه إلا عند فتحه، لذلك لا يمكن حساب نسبة واحدة منهما.", "Panelden gönderilen ve otomatik bildirimlerin ulaştığı telefonlar. Müşterinin kendi sitesinin gönderdiği yalnızca açılınca bilinir; bu yüzden ikisinden tek bir pay çıkarılamaz."),
          unit: c.w("Phones reached", "هواتف وصلتها", "Ulaşılan telefon"),
          slots: r.slots,
          now: r.notices.sent,
          empty: c.w("No notification reached a phone in these days.", "لم يصل أي إشعار إلى هاتف في هذه الأيام.", "Bu günlerde hiçbir bildirim telefona ulaşmadı."),
        }),
        {
          title: c.w("Notifications", "الإشعارات", "Bildirimler"),
          table: table(
            [c.w("Notifications", "الإشعارات", "Bildirimler"), c.w("Phones", "الهواتف", "Telefon")],
            [
              row([c.w("Reached: sent from the dashboard", "وصلت: أُرسلت من لوحة التحكم", "Ulaşan: panelden gönderilen"), n(r.reached.byHand)]),
              row([c.w("Reached: automatic", "وصلت: تلقائية", "Ulaşan: otomatik"), n(r.reached.automatic)]),
              row([c.w("Opened one, any kind", "فتحوا إشعارًا من أي نوع", "Herhangi birini açan"), n(r.now.opened)]),
            ],
          ),
        },
        rank(c, {
          title: c.w("Automatic notifications", "الإشعارات التلقائية", "Otomatik bildirimler"),
          text: c.w("Only apps that run on our servers send these. A person gets it in the app even with notifications off on their phone.", "لا ترسلها إلا التطبيقات التي تعمل على خوادمنا. تصل إلى الشخص داخل التطبيق حتى لو كانت الإشعارات متوقفة على هاتفه.", "Bunları yalnızca sunucularımızda çalışan uygulamalar gönderir. Telefonunda bildirimler kapalı olsa bile kişi onu uygulamada alır."),
          first: c.w("Kind", "النوع", "Tür"),
          unit: c.w("People", "الأشخاص", "Kişi"),
          columns: [c.w("Phones reached", "هواتف وصلتها", "Ulaşılan telefon")],
          empty: c.w("None was sent in these days.", "لم يُرسل أي منها في هذه الأيام.", "Bu günlerde hiçbiri gönderilmedi."),
          rows: r.automatic.map((a) => ({ name: named(c, a.name), value: a.people, cells: [n(a.phones)] })),
        }),
        {
          title: byDay ? c.w("Runs that crashed, by day", "مرات التشغيل التي تعطلت حسب اليوم", "Güne göre çöken çalıştırmalar") : c.w("Runs that crashed, by month", "مرات التشغيل التي تعطلت حسب الشهر", "Aya göre çöken çalıştırmalar"),
          text: c.w("From one time the app is started to the next. Days are UTC's.", "من بدء تشغيل التطبيق إلى المرة التالية. الأيام بتوقيت UTC.", "Uygulamanın bir başlatılışından sonrakine kadar. Günler UTC'dir.") + (r.now.runs ? "" : `\n${c.w("No run was counted in these days.", "لم تُحسب أي مرة تشغيل في هذه الأيام.", "Bu günlerde çalıştırma sayılmadı.")}`),
          chart: r.now.runs ? chart("columns", slotNames(c, r.slots), [[c.w("Runs that crashed", "مرات التشغيل التي تعطلت", "Çöken çalıştırma"), r.crashes.crashed]]) : null,
          facts: [
            r.now.runs > 0 &&
              f.add(
                "crashes",
                c.w("Runs that crashed", "مرات التشغيل التي تعطلت", "Çöken çalıştırmalar"),
                table([byDay ? w.day : w.month, c.w("Runs", "مرات التشغيل", "Çalıştırma"), c.w("Crashed", "تعطلت", "Çöken"), free], slotNames(c, r.slots).map((name, i) => row([name, n(r.crashes.runs[i]!), n(r.crashes.crashed[i]!), shareText(r.crashes.free[i]!)]))),
              ),
            crashes && { label: c.w("More", "المزيد", "Daha fazlası"), value: c.w("Open Crashes", "فتح الأعطال", "Çökmeleri aç"), to: crashes },
          ],
        },
        {
          title: c.w("Apps that crash most", "التطبيقات الأكثر تعطلًا", "En çok çöken uygulamalar"),
          text: [
            c.w(`The lowest share of runs without a crash, of the apps with ${CRASH_RUNS_MIN} runs or more.`, `أقل نسبة تشغيل بدون أعطال، بين التطبيقات التي شُغّلت ${CRASH_RUNS_MIN} مرة أو أكثر.`, `En az ${CRASH_RUNS_MIN} çalıştırması olan uygulamalardan, çökmeyen çalıştırma payı en düşük olanlar.`),
            !r.crashing.length && c.w("No app with enough runs crashed in these days.", "لم يتعطل أي تطبيق له عدد كافٍ من مرات التشغيل في هذه الأيام.", "Bu günlerde yeterince çalıştırması olan hiçbir uygulama çökmedi."),
            cut(c, 50, r.crashing.length),
          ].filter(Boolean).join("\n"),
          table: table([c.w("App", "التطبيق", "Uygulama"), c.w("Runs", "مرات التشغيل", "Çalıştırma"), c.w("Crashed", "تعطلت", "Çöken"), free], r.crashing.slice(0, 50).map((x) => row([named(c, x.name), n(x.runs), `${n(x.crashed)} · ${percent(x.crashed, x.runs)}`, shareText(x.crashFree)], { to: { collection: "clients", item: x.clientId } }))),
        },
      ],
    };
  },
});
