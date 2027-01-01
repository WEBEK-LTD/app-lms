import { CLIENT_STATE, clientsReport, clientsTables, readClients, type GroupRow } from "../../../admin/business/clients";
import { shareOf, shareText } from "../../../admin/business/common";
import { planTrial } from "../../../billing/trial";
import { count, day } from "../../../owner/content/build";
import type { Section } from "../../../owner/content/types";
import { percent, type Period } from "../../../site-analytics/period";
import type { AdminContent } from "../types";
import { analyticsPage, country, cut, dayName, daysText, language, named, once, overTime, type RankRow, rank, rhythm, row, table, tiles, words } from "./analytics-kit";

/** 326 Admin › Analytics › Clients: who signs up, when and from where, how far they get, and who keeps a plan. */

const read = (c: AdminContent, period: Period) => once(c, "clients", () => readClients({ store: c.store, period, now: c.now }).then((facts) => clientsReport(facts, period, c.now)));
const days = (c: AdminContent, value: number | null) => (value === null ? "–" : daysText(c, value));

export const clients = analyticsPage({
  id: "analytics-clients",
  csv: { title: "Clients", tables: async (c, period) => clientsTables(await read(c, period)) },
  build: async (c, period, f) => {
    const r = await read(c, period);
    const trial = await planTrial(c.store);
    const w = words(c);
    const n = (value: number) => count(c, value);
    const state = Object.fromEntries(r.states.map((s) => [s.key, s.count])) as Record<keyof typeof CLIENT_STATE, number>;
    const paid = r.steps.find((s) => s.key === "paid")!;
    const fresh = c.w("New accounts", "حسابات جديدة", "Yeni hesap");
    const nobody = c.w("Nobody signed up in these days.", "لم يسجّل أحد في هذه الأيام.", "Bu günlerde kimse kaydolmadı.");
    const noAccounts = c.w("There are no accounts yet.", "لا توجد حسابات بعد.", "Henüz hesap yok.");
    const to = (id: string) => ({ collection: "clients", item: id });
    const groups = (title: string, first: string, rows: GroupRow[], name: (x: GroupRow) => string, more: { text?: string; total?: number; empty?: string } = {}) =>
      rank(c, { title, first, unit: fresh, columns: [named(c, "A build worked"), named(c, "Paid")], empty: nobody, ...more, rows: rows.map((x): RankRow => ({ name: name(x), value: x.clients, cells: [`${n(x.ready)} · ${percent(x.ready, x.clients)}`, `${n(x.paid)} · ${percent(x.paid, x.clients)}`] })) });
    const running = c.w("With a plan", "بباقة تعمل", "Planı olan");
    const keptTitle = c.w("Accounts with a plan running", "الحسابات التي تعمل باقاتها", "Planı çalışan hesaplar");
    const keptText = c.w("From the snapshot the daily job takes, once a day at night (UTC). Lost: had a plan running at the start and none at the end. An account that let it end and took it again in between is in neither.", "من اللقطة التي تأخذها المهمة اليومية مرة كل ليلة (UTC). «فقدوها»: كانت لديهم باقة في البداية وليست لديهم في النهاية. الحساب الذي انتهت باقته ثم جددها بين الوقتين لا يدخل في أي منهما.", "Günlük işin her gece (UTC) aldığı kayıttan. Kaybeden: başta planı çalışıyordu, sonda çalışmıyor. Arada bitirip yeniden alan hesap ikisinde de yoktur.");
    const kept: Section[] = r.kept
      ? [
          overTime(c, f, { key: "kept", title: keptTitle, text: keptText, unit: running, slots: { by: "day", keys: r.kept.days.map((d) => d.day), names: [] }, now: r.kept.days.map((d) => d.active), empty: c.w("No account had a plan running.", "لم تكن لدى أي حساب باقة تعمل.", "Hiçbir hesabın çalışan planı yoktu."), total: false }),
          {
            title: c.w("From the start to the end", "من البداية إلى النهاية", "Baştan sona"),
            table: table(
              [c.w("Days", "الأيام", "Günler"), c.w("At the start", "في البداية", "Başta"), c.w("Got one", "حصلوا على باقة", "Plan alan"), c.w("Lost it", "فقدوها", "Kaybeden"), c.w("At the end", "في النهاية", "Sonda"), c.w("Lost, of the start", "نسبة من فقدوها", "Kaybeden, başa göre")],
              [
                row([`${dayName(c, r.kept.from)} - ${dayName(c, r.kept.to)}`, n(r.kept.atStart), n(r.kept.gained), n(r.kept.lost), n(r.kept.atEnd), shareText(r.kept.churn)]),
                ...(r.kept.before ? [row([w.before, "", n(r.kept.before.gained), n(r.kept.before.lost), "", shareText(r.kept.before.churn)])] : []),
              ],
            ),
          },
        ]
      : [{ title: keptTitle, text: `${keptText}\n${c.w("It takes two daily snapshots to compare. Choose a longer period.", "تحتاج المقارنة إلى لقطتين يوميتين. اختر فترة أطول.", "Karşılaştırmak için iki günlük kayıt gerekir. Daha uzun bir dönem seçin.")}` }];
    return {
      text: c.w("The accounts people make on Yallapp: when and from where, how far each gets, and who keeps a plan running.", "الحسابات التي ينشئها الناس على Yallapp: متى ومن أين، وإلى أين يصل كل منها، ومن يحافظ على باقته.", "İnsanların Yallapp'te açtığı hesaplar: ne zaman, nereden, her biri nereye kadar geliyor ve kim planını sürdürüyor."),
      sections: [
        tiles(c, null, period, [
          { label: fresh, value: n(r.signUps), now: r.signUps, before: r.signUpsBefore, hint: r.fromAgencies.now > 0 && c.w(`${n(r.fromAgencies.now)} of them agencies' clients`, `منهم عملاء وكالات: ${n(r.fromAgencies.now)}`, `Ajans müşterisi: ${n(r.fromAgencies.now)}`) },
          { label: c.w("New accounts that paid", "حسابات جديدة دفعت", "Ödeyen yeni hesap"), value: n(paid.now), now: paid.now, before: paid.before, hint: r.signUps > 0 && c.w(`${percent(paid.now, r.signUps)} of the new accounts, so far`, `${percent(paid.now, r.signUps)} من الحسابات الجديدة حتى الآن`, `Şimdiye kadar yeni hesapların ${percent(paid.now, r.signUps)} kadarı`) },
          { label: c.w("Accounts now", "الحسابات الآن", "Şu andaki hesap"), value: n(r.total), hint: c.w("All, whenever they were made", "كلها، أيًا كان وقت إنشائها", "Ne zaman açılmış olursa olsun hepsi") },
          { label: c.w("With a plan running now", "بباقة تعمل الآن", "Şu anda planı çalışan"), value: n(state.paying + state.trial + state.given), hint: c.w(`${n(state.paying)} paid for, ${state.trial ? `${n(state.trial)} on the free trial, ` : ""}${n(state.given)} never paid`, `مدفوعة: ${n(state.paying)}${state.trial ? `، في الفترة المجانية: ${n(state.trial)}` : ""}، بدون دفع: ${n(state.given)}`, `Ödenmiş: ${n(state.paying)}${state.trial ? `, denemede: ${n(state.trial)}` : ""}, hiç ödenmemiş: ${n(state.given)}`) },
          r.kept && { label: c.w("Got a plan", "حصلوا على باقة", "Plan alan"), value: n(r.kept.gained), now: r.kept.gained, before: r.kept.before?.gained ?? null, hint: c.w("Accounts with one running at the end and none at the start", "حسابات لها باقة في النهاية ولم تكن لها في البداية", "Sonda planı çalışan, başta çalışmayan hesaplar") },
          r.kept && { label: c.w("Lost their plan", "فقدوا باقتهم", "Planını kaybeden"), value: n(r.kept.lost), now: r.kept.lost, before: r.kept.before?.lost ?? null, goodWhenUp: false, hint: c.w(`${shareText(r.kept.churn)} of the ${n(r.kept.atStart)} who had one at the start`, `${shareText(r.kept.churn)} ممن كانت لهم باقة في البداية (${n(r.kept.atStart)})`, `Başta planı olan ${n(r.kept.atStart)} hesabın ${shareText(r.kept.churn)} kadarı`) },
        ]),
        overTime(c, f, { key: "by-day", title: r.slots.by === "day" ? c.w("New accounts by day", "الحسابات الجديدة حسب اليوم", "Güne göre yeni hesaplar") : c.w("New accounts by month", "الحسابات الجديدة حسب الشهر", "Aya göre yeni hesaplar"), unit: fresh, slots: r.slots, now: r.bySlot, before: r.bySlotBefore, empty: c.w("Nobody signed up in these days or the ones before.", "لم يسجّل أحد في هذه الأيام أو ما قبلها.", "Bu günlerde veya öncekilerde kimse kaydolmadı.") }),
        ...rhythm(c, f, { hourTitle: c.w("The hour people sign up", "الساعة التي يسجّل فيها الناس", "İnsanların kaydolduğu saat"), weekdayTitle: c.w("The weekday people sign up", "اليوم الذي يسجّل فيه الناس", "İnsanların kaydolduğu gün"), unit: fresh, hours: r.hours, weekdays: r.weekdays, empty: nobody }),
        rank(c, {
          title: c.w("How far the new accounts got", "إلى أين وصلت الحسابات الجديدة", "Yeni hesaplar nereye kadar geldi"),
          text: c.w("The accounts made in these days, and how many of them reached each step by now. The newest had less time for it. The share is of the sign-ups: some skip a step, as a client who pays before their first build.", "الحسابات التي أُنشئت في هذه الأيام وكم منها وصل إلى كل خطوة حتى الآن. الأحدث كان لديه وقت أقل. النسبة من عدد المسجّلين، وقد يتخطى بعضهم خطوة مثل من يدفع قبل أول نسخة.", "Bu günlerde açılan hesaplar ve şimdiye kadar her adıma kaçının ulaştığı. En yenilerin daha az zamanı oldu. Pay, kayıtlara göredir: bazıları adım atlar, örneğin ilk derlemeden önce ödeyen müşteri."),
          first: c.w("Step", "الخطوة", "Adım"),
          unit: w.accounts,
          columns: [w.before, c.w("Share before", "النسبة السابقة", "Önceki pay")],
          total: r.signUps,
          empty: nobody,
          rows: r.signUps ? r.steps.map((s) => ({ name: named(c, s.name), value: s.now, cells: [n(s.before), shareOf(s.before, r.signUpsBefore)] })) : [],
        }),
        {
          title: c.w("Days to each step", "الأيام حتى كل خطوة", "Her adıma kadar geçen gün"),
          text: c.w("From the sign-up to the first time each step was done: the middle account of those who got there (half were faster, half slower).", "من التسجيل حتى أول مرة تمت فيها كل خطوة: الحساب الأوسط بين من وصلوا (نصفهم أسرع ونصفهم أبطأ).", "Kayıttan her adımın ilk yapılışına kadar: ulaşanların ortadaki hesabı (yarısı daha hızlı, yarısı daha yavaş).") + (r.times.some((t) => t.clients) ? "" : `\n${c.w("None of the new accounts reached a step yet.", "لم يصل أي حساب جديد إلى خطوة بعد.", "Yeni hesapların hiçbiri henüz bir adıma ulaşmadı.")}`),
          table: r.times.some((t) => t.clients) ? table([c.w("Step", "الخطوة", "Adım"), c.w("Days", "الأيام", "Gün"), w.accounts, c.w("Days, before", "الأيام السابقة", "Gün, önceki")], r.times.map((t) => row([named(c, t.name), days(c, t.days), n(t.clients), days(c, t.before)]))) : null,
        },
        groups(c.w("Where they came from", "من أين جاؤوا", "Nereden geldiler"), w.source, r.bySource, (x) => named(c, x.name), { text: c.w("What was known at the sign-up: the campaign's source, the website that sent them, or our own page.", "ما كان معروفًا عند التسجيل: مصدر الحملة أو الموقع الذي أرسلهم أو صفحتنا.", "Kayıtta bilinen: kampanyanın kaynağı, gönderen web sitesi veya kendi sayfamız.") }),
        groups(c.w("Campaigns", "الحملات", "Kampanyalar"), c.w("Campaign", "الحملة", "Kampanya"), r.byCampaign, (x) => x.name, { text: c.w("Links with a campaign's name on them (utm_campaign).", "روابط تحمل اسم حملة (utm_campaign).", "Üzerinde kampanya adı olan bağlantılar (utm_campaign)."), total: r.signUps, empty: c.w("No sign-up came with a campaign's name.", "لم يأتِ أي تسجيل باسم حملة.", "Hiçbir kayıt kampanya adıyla gelmedi.") }),
        groups(c.w("Countries", "الدول", "Ülkeler"), w.country, r.byCountry, (x) => country(c, x.key), { text: c.w("From the sign-up itself, or the WhatsApp number's code.", "من التسجيل نفسه أو من رمز رقم WhatsApp.", "Kaydın kendisinden veya WhatsApp numarasının kodundan.") }),
        groups(c.w("Languages", "اللغات", "Diller"), c.w("Language", "اللغة", "Dil"), r.byLanguage, (x) => (x.key === "unknown" ? c.w("Not chosen (English)", "لم تُحدد (الإنجليزية)", "Seçilmedi (İngilizce)") : language(c, x.key)), { text: c.w("The dashboard's language they use.", "لغة لوحة التحكم التي يستخدمونها.", "Kullandıkları panel dili.") }),
        rank(c, {
          title: c.w("Every account, now", "كل الحسابات الآن", "Şu anda tüm hesaplar"),
          text: trial.days
            ? c.w(`An account builds for free and needs a plan to publish. Its first plan by Stripe starts with ${trial.days === 1 ? "a free day" : `${trial.days} free days`}, once, and is charged when they end.`, `يمكن لأي حساب تجهيز تطبيقه مجانًا ويحتاج إلى باقة للنشر. أول باقة عبر Stripe تبدأ بفترة مجانية (${daysText(c, trial.days)}) مرة واحدة، ثم يُخصم ثمنها عند انتهائها.`, `Hesap ücretsiz derler, yayınlamak için plan gerekir. Stripe ile ilk planı bir kereliğine ${trial.days} ücretsiz günle başlar ve bitince tahsil edilir.`)
            : c.w("The free trial is off: an account builds for free and needs a plan to publish.", "الفترة المجانية متوقفة: يمكن لأي حساب تجهيز تطبيقه مجانًا ويحتاج إلى باقة للنشر.", "Ücretsiz deneme kapalı: hesap ücretsiz derler, yayınlamak için plan gerekir."),
          first: c.w("State", "الحالة", "Durum"),
          unit: w.accounts,
          columns: [c.w("Agencies' clients", "عملاء الوكالات", "Ajans müşterisi")],
          empty: noAccounts,
          rows: r.total ? r.states.map((s) => ({ name: named(c, CLIENT_STATE[s.key].name), note: named(c, CLIENT_STATE[s.key].note), value: s.count, cells: [n(s.agencies)] })) : [],
        }),
        rank(c, { title: c.w("Plans running, now", "الباقات العاملة الآن", "Şu anda çalışan planlar"), text: c.w("One for each app: a client with two apps can have two.", "باقة لكل تطبيق: قد تكون للعميل الذي لديه تطبيقان باقتان.", "Her uygulama için bir tane: iki uygulaması olan müşterinin iki planı olabilir."), first: c.w("Plan", "الباقة", "Plan"), unit: w.apps, columns: [c.w("Paid for", "مدفوعة", "Ödenmiş")], empty: c.w("No plan is running.", "لا توجد باقة تعمل.", "Çalışan plan yok."), rows: r.running.map((p) => ({ name: p.name, value: p.count, cells: [n(p.paid)] })) }),
        ...kept,
        rank(c, {
          title: c.w("How many apps each account has", "عدد التطبيقات في كل حساب", "Her hesabın kaç uygulaması var"),
          first: w.apps,
          unit: w.accounts,
          empty: noAccounts,
          rows: r.appsEach.map((x) => ({ name: named(c, x.name), value: x.count })),
          facts: [
            r.manyApps.length > 0 &&
              f.add("many", c.w("Clients with several apps", "عملاء لديهم أكثر من تطبيق", "Birden çok uygulaması olan müşteriler"), [{ title: null, text: cut(c, 100, r.manyApps.length), table: table([w.client, w.apps, c.w("Plans running", "باقات تعمل", "Çalışan plan")], r.manyApps.slice(0, 100).map((x) => row([x.name, n(x.apps), n(x.running)], { to: to(x.id) }))) }], c.w(`See them (${n(r.manyApps.length)})`, `عرضهم (${n(r.manyApps.length)})`, `Onları gör (${n(r.manyApps.length)})`)),
          ],
        }),
        rank(c, {
          title: c.w("Last sign-in", "آخر تسجيل دخول", "Son giriş"),
          text: c.w("When each account's owner last signed in. Someone who stays signed in doesn't sign in again for weeks, so they may have been here since.", "متى سجّل صاحب كل حساب الدخول آخر مرة. من يبقى مسجّل الدخول لا يسجّل مرة أخرى لأسابيع، لذلك ربما دخل بعدها.", "Her hesabın sahibi en son ne zaman giriş yaptı. Oturumu açık kalan haftalarca yeniden giriş yapmaz; yani o zamandan beri gelmiş olabilir."),
          first: c.w("When", "متى", "Ne zaman"),
          unit: w.accounts,
          columns: [running],
          empty: noAccounts,
          rows: r.total ? r.seen.map((s) => ({ name: named(c, s.name), value: s.count, cells: [n(s.running)] })) : [],
          facts: [
            r.quiet.length > 0 &&
              f.add("quiet", c.w("Paying clients who haven't signed in for 30 days", "عملاء يدفعون ولم يسجّلوا الدخول منذ 30 يومًا", "30 gündür giriş yapmayan ödeyen müşteriler"), [{ title: null, text: cut(c, 100, r.quiet.length), table: table([w.client, c.w("Last sign-in", "آخر تسجيل دخول", "Son giriş")], r.quiet.slice(0, 100).map((x) => row([x.name, day(c, x.lastSignInAt) ?? c.w("None kept", "غير محفوظ", "Kayıt yok")], { to: to(x.id) }))) }], c.w(`See them (${n(r.quiet.length)})`, `عرضهم (${n(r.quiet.length)})`, `Onları gör (${n(r.quiet.length)})`)),
          ],
        }),
        {
          title: c.w("Agencies and their clients", "الوكالات وعملاؤها", "Ajanslar ve müşterileri"),
          text: c.w("The accounts agencies look after. They are in the numbers above too.", "الحسابات التي تديرها الوكالات. وهي ضمن الأرقام السابقة أيضًا.", "Ajansların ilgilendiği hesaplar. Yukarıdaki sayılarda da varlar.") + (r.agencies.length ? "" : `\n${c.w("There are no agencies yet.", "لا توجد وكالات بعد.", "Henüz ajans yok.")}`),
          table: table([c.w("Agency", "الوكالة", "Ajans"), c.w("Clients", "العملاء", "Müşteri"), c.w("With a plan running", "بباقة تعمل", "Planı çalışan"), c.w("Joined in these days", "انضموا في هذه الأيام", "Bu günlerde katılan")], r.agencies.map((a) => row([a.status === "active" ? a.name : `${a.name} (${named(c, a.status)})`, n(a.clients), n(a.running), n(a.joined)], { to: { collection: "agencies", item: a.id } }))),
        },
        { title: null, text: c.w("A deleted account is in none of these numbers, only in Sales: what it paid is kept, the account isn't.", "الحساب المحذوف لا يدخل في أي من هذه الأرقام، بل في المبيعات فقط: نحتفظ بما دفعه ولا نحتفظ بالحساب.", "Silinen hesap bu sayıların hiçbirinde yoktur, yalnızca Satışlar'dadır: ödediği saklanır, hesap saklanmaz.") },
      ],
    };
  },
});
