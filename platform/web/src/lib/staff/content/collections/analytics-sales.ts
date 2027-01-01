import { shareText, type CsvTable } from "../../../admin/business/common";
import { readSales, RENEWING_DAYS, salesReport, salesTables, type CheckoutRow, type MoneyRow, type SalesReport } from "../../../admin/business/sales";
import { count } from "../../../owner/content/build";
import type { Section } from "../../../owner/content/types";
import { percent, type Period } from "../../../site-analytics/period";
import { money } from "../build";
import type { AdminContent } from "../types";
import { analyticsPage, chart, country, cut, type Folds, list, moment, named, once, periodOf, rank, type Report, rhythm, row, slotNames, type Some, sum, table, tiles, words } from "./analytics-kit";

/** 326 Admin › Analytics › Sales: what clients pay Yallapp, when, for what, how, and what renews next. */

const read = (c: AdminContent, period: Period): Promise<SalesReport> => once(c, "sales", () => readSales({ store: c.store, period, now: c.now }).then((facts) => salesReport(facts, period, c.now, c.picked.cur)));

/** "Growth plan" and "Add-on: Extra setup": a plan's and an add-on's names are the team's own. */
function whatOf(c: AdminContent, what: string): string {
  const addon = /^Add-on: (.+)$/.exec(what)?.[1];
  if (addon) return `${named(c, "Add-on")}: ${addon}`;
  const plan = /^(.+) plan$/.exec(what)?.[1];
  return plan ? c.w(what, `باقة ${plan}`, `${plan} planı`) : named(c, what);
}
const sums = (c: AdminContent, rows: { key: string; cents: number }[]) => list(c, rows.map((x) => sum(c, x.cents, x.key)));

async function build(c: AdminContent, period: Period, f: Folds): Promise<Report> {
  const r = await read(c, period);
  const w = words(c);
  const cur = r.currency ?? "USD";
  const main = r.currencies.find((x) => x.currency === cur) ?? null;
  const inCurrency = (cents: number) => money(c, cents, cur);
  const n = (value: number) => count(c, value);
  const byDay = r.slots.by === "day";
  const k = r.checkouts;
  const nothing = c.w(`No payments in ${cur} in these days.`, `لا توجد مدفوعات بعملة ${cur} في هذه الأيام.`, `Bu günlerde ${cur} ödemesi yok.`);
  const noPlan = c.w(`No plan was paid in ${cur} in these days.`, `لم تُدفع أي باقة بعملة ${cur} في هذه الأيام.`, `Bu günlerde ${cur} ile plan ödenmedi.`);
  const ranked = (title: string, first: string, rows: MoneyRow[], name: (x: MoneyRow) => string, empty = nothing, text?: string) =>
    rank(c, { title, text, first, unit: w.money, columns: [w.payments, c.w("Average", "المتوسط", "Ortalama")], format: inCurrency, empty, rows: rows.map((x) => ({ name: name(x), value: x.cents, cells: [n(x.payments), inCurrency(Math.round(x.cents / x.payments))] })) });
  const taken = r.currencies.length ? r.currencies : [{ currency: "USD", cents: 0, before: { cents: 0 } }];
  const checkouts = (title: string, first: string, rows: CheckoutRow[]): Section => ({
    title,
    table: table([first, c.w("Started", "بدأت", "Başlayan"), c.w("Paid", "دُفعت", "Ödenen"), c.w("Left", "تُركت", "Bırakılan"), c.w("Failed", "فشلت", "Başarısız"), c.w("Paid %", "نسبة الدفع", "Ödenen %")], rows.map((x) => row([whatOf(c, x.name), n(x.started), n(x.paid), n(x.left), n(x.failed), shareText(x.rate)]))),
  });
  const names = slotNames(c, r.slots);
  const overTitle = byDay ? c.w("Money by day", "المبالغ حسب اليوم", "Güne göre tutar") : c.w("Money by month", "المبالغ حسب الشهر", "Aya göre tutar");
  const over: Section = {
    title: overTitle,
    text: c.w(
      `Payments in ${cur} on the day they were paid. Money an agency put in its balance counts here once, when it came in; a plan it then pays from that balance doesn't count again. Refunds made in a gateway's own dashboard aren't known here, so they are not taken off.`,
      `المدفوعات بعملة ${cur} في يوم دفعها. المبلغ الذي تشحنه الوكالة في رصيدها يُحسب هنا مرة واحدة عند وصوله، والباقة التي تدفعها منه لاحقًا لا تُحسب مرة أخرى. المبالغ المستردة من لوحة بوابة الدفع نفسها لا تظهر لنا، لذلك لا نخصمها.`,
      `${cur} ödemeleri, ödendikleri günde. Bir ajansın bakiyesine koyduğu para geldiğinde bir kez sayılır; sonra o bakiyeden ödediği plan yeniden sayılmaz. Ödeme sağlayıcısının kendi panelinden yapılan iadeler burada bilinmez, bu yüzden düşülmez.`,
    ),
  };
  return {
    text: c.w(
      "What clients pay Yallapp: plans, renewals, storage, add-ons, Yalla LMS and agencies' balances. Each currency on its own; they are never added together.",
      "ما يدفعه العملاء لـ Yallapp: الباقات والتجديدات ومساحة التخزين والإضافات وYalla LMS وأرصدة الوكالات. كل عملة وحدها ولا تُجمع العملات معًا.",
      "Müşterilerin Yallapp'e ödedikleri: planlar, yenilemeler, depolama, ek hizmetler, Yalla LMS ve ajans bakiyeleri. Her para birimi ayrıdır; asla toplanmazlar.",
    ),
    sections: [
      tiles(c, null, period, [
        ...taken.map((x) => ({ label: c.w(`Money taken, ${x.currency}`, `المبلغ المحصّل، ${x.currency}`, `Alınan tutar, ${x.currency}`), value: money(c, x.cents, x.currency), now: x.cents, before: x.before.cents })),
        { label: w.payments, value: n(r.counts.payments), now: r.counts.payments, before: r.before.payments, hint: r.currencies.length > 1 && c.w("In every currency", "بكل العملات", "Tüm para birimlerinde") },
        main && { label: c.w(`Average payment, ${cur}`, `متوسط الدفعة، ${cur}`, `Ortalama ödeme, ${cur}`), value: inCurrency(main.average), now: main.average, before: main.before.average },
        { label: c.w("Clients who paid", "العملاء الذين دفعوا", "Ödeyen müşteri"), value: n(r.counts.payers), now: r.counts.payers, before: r.before.payers, hint: c.w(`${n(r.counts.firstTime)} for the first time`, `لأول مرة: ${n(r.counts.firstTime)}`, `İlk kez: ${n(r.counts.firstTime)}`) },
        { label: c.w("New plans", "باقات جديدة", "Yeni plan"), value: n(r.counts.newPlans), now: r.counts.newPlans, before: r.before.newPlans, hint: c.w("An app's first paid plan", "أول باقة مدفوعة للتطبيق", "Uygulamanın ilk ödenen planı") },
        { label: c.w("Renewals", "التجديدات", "Yenileme"), value: n(r.counts.renewals), now: r.counts.renewals, before: r.before.renewals, hint: c.w(`${n(r.counts.autoRenewals)} on their own`, `تلقائيًا: ${n(r.counts.autoRenewals)}`, `Kendiliğinden: ${n(r.counts.autoRenewals)}`) },
        { label: c.w("Plan changes", "تغيير الباقة", "Plan değişikliği"), value: n(r.counts.changes), now: r.counts.changes, before: r.before.changes, hint: c.w("Paid for another plan than before", "دفعوا ثمن باقة مختلفة عن السابقة", "Öncekinden başka bir plan için ödedi") },
        (r.trials.now.started > 0 || r.trials.before.started > 0 || r.trials.running > 0) && {
          label: c.w("Free trials started", "فترات مجانية بدأت", "Başlayan ücretsiz deneme"),
          value: n(r.trials.now.started),
          now: r.trials.now.started,
          before: r.trials.before.started,
          hint: c.w(`${n(r.trials.now.charged)} charged since, ${n(r.trials.now.stopped)} stopped before. On one now: ${n(r.trials.running)}`, `دُفعت بعدها: ${n(r.trials.now.charged)}، توقفت قبلها: ${n(r.trials.now.stopped)}. الجارية الآن: ${n(r.trials.running)}`, `Sonra tahsil edilen: ${n(r.trials.now.charged)}, önce durdurulan: ${n(r.trials.now.stopped)}. Şu anda süren: ${n(r.trials.running)}`),
        },
        { label: c.w("Checkouts paid", "صفحات دفع اكتملت", "Ödenen ödeme sayfası"), value: shareText(k.now.rate), hint: c.w(`${n(k.now.paid)} of ${n(k.now.started)} started. Before: ${shareText(k.before.rate)}`, `${n(k.now.paid)} من ${n(k.now.started)} بدأت. من قبل: ${shareText(k.before.rate)}`, `Başlayan ${n(k.now.started)} içinden ${n(k.now.paid)}. Önce: ${shareText(k.before.rate)}`) },
      ]),
      r.currencies.length > 1 && { title: null, text: c.w(`The charts and lists of money below are in ${cur} only. Choose another currency at the top.`, `الرسوم والقوائم المالية التالية بعملة ${cur} فقط. اختر عملة أخرى من الأعلى.`, `Aşağıdaki tutar grafikleri ve listeleri yalnızca ${cur} cinsindendir. Yukarıdan başka para birimi seçin.`) },
      main
        ? {
            ...over,
            chart: byDay && r.slots.keys.length > 1 ? chart("line", names, [[w.now, r.money], [w.before, r.moneyBefore ?? []]], inCurrency) : chart("columns", names, [[cur, r.money]], inCurrency),
            facts: [
              f.add(
                "over-time",
                overTitle,
                table(
                  [byDay ? w.day : w.month, w.money, w.payments, ...(r.moneyBefore ? [w.sameDay] : [])],
                  [
                    ...names.map((name, i) => row([name, inCurrency(r.money[i]!), n(r.paymentsBySlot[i]!), ...(r.moneyBefore ? [inCurrency(r.moneyBefore[i] ?? 0)] : [])])),
                    row([w.total, inCurrency(main.cents), n(main.payments), ...(r.moneyBefore ? [inCurrency(main.before.cents)] : [])], { tone: "info" }),
                  ],
                ),
              ),
            ],
          }
        : { ...over, text: `${over.text}\n${c.w("No payments in these days or the ones before.", "لا توجد مدفوعات في هذه الأيام أو ما قبلها.", "Bu günlerde veya öncekilerde ödeme yok.")}` },
      ...rhythm(c, f, {
        hourTitle: c.w("The hour clients pay", "الساعة التي يدفع فيها العملاء", "Müşterilerin ödediği saat"),
        weekdayTitle: c.w("The weekday clients pay", "اليوم الذي يدفع فيه العملاء", "Müşterilerin ödediği gün"),
        unit: w.payments,
        text: c.w("Cairo time, every currency. Renewals charged on their own are left out: the gateway picks their hour.", "بتوقيت القاهرة وبكل العملات. لا تدخل التجديدات التلقائية لأن بوابة الدفع هي من تختار ساعتها.", "Kahire saati, tüm para birimleri. Kendiliğinden tahsil edilen yenilemeler dahil değildir: saatlerini ödeme sağlayıcısı seçer."),
        hours: r.hours,
        weekdays: r.weekdays,
        empty: c.w("No client paid by hand in these days.", "لم يدفع أي عميل بنفسه في هذه الأيام.", "Bu günlerde hiçbir müşteri elle ödeme yapmadı."),
      }),
      ranked(c.w("New, renewed or changed", "جديدة أو مجددة أو مغيّرة", "Yeni, yenilenen veya değişen"), c.w("Payment", "الدفعة", "Ödeme"), r.byKind, (x) => named(c, x.name), nothing, c.w("A plan is new when the app never paid for one before.", "تكون الباقة جديدة عندما لم يسبق للتطبيق أن دفع ثمن باقة.", "Uygulama daha önce hiç plan ödemediyse plan yenidir.")),
      ranked(c.w("What was paid for", "ما الذي دُفع ثمنه", "Ne için ödendi"), c.w("What", "الشيء", "Ne"), r.byWhat, (x) => named(c, x.name)),
      ranked(c.w("By plan", "حسب الباقة", "Plana göre"), c.w("Plan", "الباقة", "Plan"), r.byPlan, (x) => x.name, noPlan),
      ranked(c.w("By how long they paid for", "حسب مدة الدفع", "Ödenen süreye göre"), c.w("Period", "المدة", "Süre"), r.byPeriod, (x) => { const other = /^(\d+) months$/.exec(x.name)?.[1]; const known = named(c, x.name); return other && known === x.name ? c.w(x.name, `${other} شهرًا`, `${other} ay`) : known; }, noPlan),
      ranked(c.w("By how it was paid", "حسب طريقة الدفع", "Ödeme yoluna göre"), c.w("Way", "الطريقة", "Yol"), r.byWay, (x) => named(c, x.name), nothing, c.w("The gateway, or a bank transfer our team recorded. PayPal and cards through Stripe can renew on their own.", "بوابة الدفع أو تحويل بنكي سجّله فريقنا. يمكن أن يتجدد الدفع عبر PayPal وبطاقات Stripe تلقائيًا.", "Ödeme sağlayıcısı veya ekibimizin kaydettiği banka havalesi. PayPal ve Stripe kartları kendiliğinden yenilenebilir.")),
      ranked(c.w("Add-ons sold", "الإضافات المباعة", "Satılan ek hizmetler"), named(c, "Add-on"), r.byAddon, (x) => named(c, x.name), c.w(`No add-on was paid in ${cur} in these days.`, `لم تُدفع أي إضافة بعملة ${cur} في هذه الأيام.`, `Bu günlerde ${cur} ile ek hizmet ödenmedi.`)),
      ranked(c.w("By the client's country", "حسب دولة العميل", "Müşterinin ülkesine göre"), w.country, r.byCountry, (x) => country(c, x.key), nothing, c.w("The country on the account.", "الدولة المسجلة في الحساب.", "Hesaptaki ülke.")),
      ranked(c.w("By where the client came from", "حسب مصدر العميل", "Müşterinin geldiği yere göre"), w.source, r.bySource, (x) => named(c, x.name), nothing, c.w("What was known when they signed up: the campaign, the website that sent them, or our own page.", "ما كان معروفًا عند التسجيل: الحملة أو الموقع الذي أرسلهم أو صفحتنا.", "Kaydolduklarında bilinen: kampanya, onları gönderen web sitesi veya kendi sayfamız.")),
      rank(c, {
        title: c.w("Biggest clients", "أكبر العملاء", "En büyük müşteriler"),
        text: c.w(`Who paid most in these days, with everything they ever paid in ${cur}.`, `أكثر من دفع في هذه الأيام، مع كل ما دفعه بعملة ${cur} من البداية.`, `Bu günlerde en çok ödeyenler ve ${cur} ile bugüne kadar ödedikleri her şey.`),
        first: w.client,
        unit: w.money,
        columns: [w.payments, c.w("Since the start", "منذ البداية", "Başından beri")],
        format: inCurrency,
        empty: nothing,
        rows: r.clients.map((x) => ({ name: x.href ? x.name : named(c, x.name), value: x.cents, cells: [n(x.payments), inCurrency(x.everCents)], to: x.href ? { collection: "clients", item: x.key } : undefined })),
      }),
      {
        title: c.w("Checkouts started and not finished", "صفحات دفع بدأت ولم تكتمل", "Başlayıp bitmeyen ödemeler"),
        text: [
          c.w(
            "A checkout is a payment page a client opened to pay by card or PayPal, on the day they opened it. Left: not paid after an hour. Only iyzico tells us that a card was refused, so with the other gateways a refused card counts as left.",
            "صفحة الدفع هي صفحة فتحها العميل ليدفع بالبطاقة أو PayPal، في يوم فتحها. «تُركت» تعني أنها لم تُدفع بعد ساعة. iyzico وحدها تخبرنا برفض البطاقة، لذلك تُحسب البطاقة المرفوضة مع البوابات الأخرى ضمن المتروكة.",
            "Ödeme sayfası, müşterinin kartla veya PayPal ile ödemek için açtığı sayfadır ve açıldığı günde sayılır. Bırakılan: bir saat sonra ödenmemiş. Kartın reddedildiğini yalnızca iyzico bildirir; diğer sağlayıcılarda reddedilen kart bırakılmış sayılır.",
          ),
          !k.now.started && c.w("No client opened a payment page in these days.", "لم يفتح أي عميل صفحة دفع في هذه الأيام.", "Bu günlerde hiçbir müşteri ödeme sayfası açmadı."),
          k.now.started > 0 &&
            (k.leftClients === 0
              ? c.w("Nobody left a checkout in these days.", "لم يترك أحد صفحة دفع في هذه الأيام.", "Bu günlerde kimse ödemeyi bırakmadı.")
              : c.w(
                  `${n(k.leftClients)} ${k.leftClients === 1 ? "client" : "clients"} left a checkout or had one fail; ${n(k.cameBack)} of them (${percent(k.cameBack, k.leftClients)}) paid afterwards. Left unpaid: ${k.leftMoney.map((m) => `${money(c, m.cents, m.key)} in ${n(m.payments)} ${m.payments === 1 ? "checkout" : "checkouts"}`).join(", ")}.`,
                  `عملاء تركوا صفحة الدفع أو فشل دفعهم: ${n(k.leftClients)}، ودفع منهم لاحقًا: ${n(k.cameBack)} (${percent(k.cameBack, k.leftClients)}). المبالغ غير المدفوعة: ${k.leftMoney.map((m) => `${sum(c, m.cents, m.key)} (عدد صفحات الدفع: ${n(m.payments)})`).join("، ")}.`,
                  `Ödemeyi bırakan veya ödemesi başarısız olan müşteri: ${n(k.leftClients)}; sonradan ödeyen: ${n(k.cameBack)} (${percent(k.cameBack, k.leftClients)}). Ödenmeden kalan: ${k.leftMoney.map((m) => `${money(c, m.cents, m.key)} (${n(m.payments)} ödeme)`).join(", ")}.`,
                )),
        ].filter(Boolean).join("\n"),
        ...(k.now.started
          ? {
              tiles: [
                { label: c.w("Started", "بدأت", "Başlayan"), value: n(k.now.started) },
                { label: c.w("Paid", "دُفعت", "Ödenen"), value: n(k.now.paid), tone: "good" as const },
                { label: c.w("Left", "تُركت", "Bırakılan"), value: n(k.now.left), tone: "warn" as const },
                { label: c.w("Failed", "فشلت", "Başarısız"), value: n(k.now.failed), tone: "bad" as const },
                { label: c.w("Open now", "مفتوحة الآن", "Şu anda açık"), value: n(k.now.open) },
              ],
              facts: k.latest.length
                ? [
                    f.add(
                      "left",
                      c.w("Clients who left a checkout and haven't paid since", "عملاء تركوا صفحة الدفع ولم يدفعوا بعدها", "Ödemeyi bırakıp o zamandan beri ödemeyen müşteriler"),
                      [
                        {
                          title: null,
                          text: cut(c, 50, k.latest.length),
                          table: table(
                            [w.client, c.w("What for", "مقابل ماذا", "Ne için"), w.money, c.w("When (Cairo time)", "الوقت (بتوقيت القاهرة)", "Ne zaman (Kahire saati)"), c.w("How it ended", "كيف انتهت", "Nasıl bitti")],
                            k.latest.slice(0, 50).map((x) => row([x.name, whatOf(c, x.what), money(c, x.cents, x.currency), moment(c, x.at), x.failed ? c.w("Failed", "فشلت", "Başarısız") : c.w("Left", "تُركت", "Bırakıldı")], { to: { collection: "clients", item: x.id }, tone: x.failed ? "bad" : undefined })),
                          ),
                        },
                      ],
                      c.w(`See them (${n(Math.min(50, k.latest.length))})`, `عرضهم (${n(Math.min(50, k.latest.length))})`, `Onları gör (${n(Math.min(50, k.latest.length))})`),
                    ),
                  ]
                : undefined,
            }
          : {}),
      },
      k.now.started > 0 && checkouts(c.w("Checkouts by way to pay", "صفحات الدفع حسب الطريقة", "Ödeme yoluna göre ödemeler"), c.w("Way to pay", "طريقة الدفع", "Ödeme yolu"), k.byWay),
      k.now.started > 0 && checkouts(c.w("Checkouts by what they were for", "صفحات الدفع حسب الغرض", "Ne için olduğuna göre ödemeler"), c.w("What for", "مقابل ماذا", "Ne için"), k.byWhat),
      {
        title: c.w("Coupons used", "الكوبونات المستخدمة", "Kullanılan kuponlar"),
        text: [
          c.w("Counted when the payment they were used on is paid.", "تُحسب عند دفع الدفعة التي استُخدمت فيها.", "Kullanıldıkları ödeme ödendiğinde sayılır."),
          r.free.now > 0 && c.w(`${n(r.free.now)} ${r.free.now === 1 ? "plan was" : "plans were"} paid in full by a coupon: no money came in, so they aren't in the numbers above.`, `باقات غطاها كوبون بالكامل: ${n(r.free.now)}. لم يدخل منها أي مبلغ، لذلك ليست ضمن الأرقام السابقة.`, `Tamamı kuponla ödenen plan: ${n(r.free.now)}. Para girmediği için yukarıdaki sayılarda yoktur.`),
          !r.coupons.length && c.w("No coupon was used in these days.", "لم يُستخدم أي كوبون في هذه الأيام.", "Bu günlerde kupon kullanılmadı."),
        ].filter(Boolean).join("\n"),
        table: table([c.w("Code", "الكود", "Kod"), c.w("Uses", "مرات الاستخدام", "Kullanım"), c.w("Price before", "السعر قبل الخصم", "Önceki fiyat"), c.w("Taken off", "الخصم", "İndirim"), c.w("Paid", "المدفوع", "Ödenen")], r.coupons.map((x) => row([x.code, n(x.uses), money(c, x.fullCents, x.currency), money(c, x.offCents, x.currency), money(c, x.fullCents - x.offCents, x.currency)]))),
      },
      {
        title: c.w("Monthly recurring revenue, now", "الإيراد الشهري المتكرر الآن", "Şu andaki aylık yinelenen gelir"),
        text: [
          c.w("For every plan running today: what was last paid for it, divided by the months that payment covers. Add-ons that renew on their own are added the same way. Plans for life and plans never paid for are left out. It doesn't follow the days chosen above.", "لكل باقة تعمل اليوم: آخر مبلغ دُفع لها مقسومًا على عدد الأشهر التي يغطيها. تُضاف الإضافات التي تتجدد تلقائيًا بالطريقة نفسها. لا تدخل باقات مدى الحياة ولا الباقات التي لم يُدفع ثمنها. لا يتأثر هذا الرقم بالأيام المختارة في الأعلى.", "Bugün çalışan her plan için: son ödenen tutarın, o ödemenin kapsadığı aya bölümü. Kendiliğinden yenilenen ek hizmetler de böyle eklenir. Ömür boyu ve hiç ödenmemiş planlar dahil değildir. Yukarıda seçilen günlere bağlı değildir."),
          !r.monthly.length && c.w("No plan that was paid for is running now.", "لا توجد باقة مدفوعة تعمل الآن.", "Şu anda çalışan ödenmiş plan yok."),
        ].filter(Boolean).join("\n"),
        tiles: r.monthly.map((m) => ({
          label: m.currency,
          value: money(c, m.cents, m.currency),
          detail: c.w(`${n(m.plans)} ${m.plans === 1 ? "plan" : "plans"}${m.addons ? `, ${n(m.addons)} ${m.addons === 1 ? "add-on" : "add-ons"}` : ""}; ${money(c, m.cents * 12, m.currency)} a year`, `الباقات: ${n(m.plans)}${m.addons ? `، الإضافات: ${n(m.addons)}` : ""}. في السنة: ${sum(c, m.cents * 12, m.currency)}`, `${n(m.plans)} plan${m.addons ? `, ${n(m.addons)} ek hizmet` : ""}; yılda ${money(c, m.cents * 12, m.currency)}`),
        })),
      },
      ...r.monthly.map((m) => rank(c, { title: c.w(`A month by plan, ${m.currency}`, `شهريًا حسب الباقة، ${m.currency}`, `Plana göre aylık, ${m.currency}`), first: c.w("Plan", "الباقة", "Plan"), unit: c.w("A month", "في الشهر", "Aylık"), columns: [c.w("Running", "تعمل الآن", "Çalışan")], format: (v) => money(c, v, m.currency), empty: "", rows: m.byPlan.map((x) => ({ name: named(c, x.name), value: x.cents, cells: [n(x.payments)] })) })),
      {
        title: c.w("Running and not in it", "تعمل ولا تدخل فيه", "Çalışan ama dahil olmayan"),
        facts: [
          { label: c.w("For life", "مدى الحياة", "Ömür boyu"), value: n(r.notMonthly.lifetime) },
          { label: c.w("Never paid for (given by our team, or paid in full by a coupon)", "لم يُدفع ثمنها (منحها فريقنا أو غطاها كوبون بالكامل)", "Hiç ödenmemiş (ekibimiz verdi veya kupon tamamını karşıladı)"), value: n(r.notMonthly.given) },
          r.trials.running > 0 && { label: named(c, "On the free trial"), value: n(r.trials.running) },
        ],
      },
      {
        title: c.w("Subscriptions, now", "الاشتراكات الآن", "Şu andaki abonelikler"),
        text: [
          c.w("Plans and add-ons Stripe or PayPal charges again on their own. When one was stopped isn't kept, so stopped ones are counted since the start.", "باقات وإضافات تخصم Stripe أو PayPal ثمنها تلقائيًا. لا نحفظ وقت إيقاف الاشتراك، لذلك تُحسب المتوقفة منذ البداية.", "Stripe veya PayPal'ın kendiliğinden yeniden tahsil ettiği planlar ve ek hizmetler. Ne zaman durdurulduğu saklanmaz; bu yüzden durdurulanlar başından beri sayılır."),
          r.subscriptions.byProvider.length > 0 && c.w(`Renewing with ${r.subscriptions.byProvider.map((p) => `${p.key}: ${n(p.count)}`).join(", ")}.`, `تتجدد عبر ${r.subscriptions.byProvider.map((p) => `${p.key}: ${n(p.count)}`).join("، ")}.`, `Yenilenen: ${r.subscriptions.byProvider.map((p) => `${p.key}: ${n(p.count)}`).join(", ")}.`),
        ].filter(Boolean).join("\n"),
        tiles: [
          { label: c.w("Renewing", "تتجدد", "Yenilenen"), value: n(r.subscriptions.renewing), tone: "good" },
          { label: c.w("Renewal failed", "فشل التجديد", "Yenilemesi başarısız"), value: n(r.subscriptions.late), tone: "bad" },
          { label: c.w("Stopping", "ستتوقف", "Duracak"), value: n(r.subscriptions.stopping), tone: "warn" },
          { label: c.w("Stopped, ever", "توقفت منذ البداية", "Bugüne kadar duran"), value: n(r.subscriptions.stopped) },
          { label: c.w("Started in these days", "بدأت في هذه الأيام", "Bu günlerde başlayan"), value: n(r.subscriptions.started) },
          { label: c.w("Started before them", "بدأت في الفترة السابقة", "Önceki günlerde başlayan"), value: n(r.subscriptions.startedBefore) },
        ],
      },
      {
        title: c.w(`The next ${RENEWING_DAYS} days`, `خلال ${RENEWING_DAYS} يومًا القادمة`, `Önümüzdeki ${RENEWING_DAYS} gün`),
        text: c.w("The second line is what those plans last paid: what comes in only if each client renews.", "السطر الثاني هو آخر ما دفعته تلك الباقات، ويدخل فقط إذا جدّد كل عميل.", "İkinci satır o planların son ödemesidir: yalnızca her müşteri yenilerse gelir."),
        table: table(
          [c.w("What happens", "ما سيحدث", "Ne olacak"), c.w("How many", "العدد", "Kaç tane"), w.money],
          [
            row([c.w("Will renew on their own", "ستتجدد تلقائيًا", "Kendiliğinden yenilenecek"), n(r.expected.reduce((a, x) => a + x.payments, 0)), sums(c, r.expected) || "–"]),
            row([c.w("End without renewing on their own", "ستنتهي بدون تجديد تلقائي", "Kendiliğinden yenilenmeden bitecek"), n(r.ending.plans), sums(c, r.ending.money) || "–"]),
          ],
        ),
      },
      {
        title: c.w("Commission on orders", "العمولة على الطلبات", "Sipariş komisyonu"),
        text: [
          c.w("Orders in clients' apps that were paid through Yallapp's own account, and our part of each. Refunded ones are left out.", "طلبات في تطبيقات العملاء دُفعت من خلال حساب Yallapp، ونصيبنا من كل منها. لا تدخل الطلبات المستردة.", "Müşteri uygulamalarında Yallapp'in kendi hesabıyla ödenen siparişler ve her birindeki payımız. İade edilenler dahil değildir."),
          r.commission.refunded > 0 && c.w(`${n(r.commission.refunded)} ${r.commission.refunded === 1 ? "order was" : "orders were"} refunded.`, `طلبات مستردة: ${n(r.commission.refunded)}.`, `İade edilen sipariş: ${n(r.commission.refunded)}.`),
          !r.commission.byCurrency.length && c.w("No order went through Yallapp's account in these days or the ones before.", "لم يمر أي طلب من خلال حساب Yallapp في هذه الأيام أو ما قبلها.", "Bu günlerde veya öncekilerde Yallapp hesabından sipariş geçmedi."),
        ].filter(Boolean).join("\n"),
        facts: r.commission.byApp.length
          ? [
              f.add("commission", c.w("Commission by app", "العمولة حسب التطبيق", "Uygulamaya göre komisyon"), [
                { title: null, text: cut(c, 50, r.commission.byApp.length), table: table([c.w("App", "التطبيق", "Uygulama"), c.w("Commission", "العمولة", "Komisyon"), c.w("Orders", "الطلبات", "Sipariş")], r.commission.byApp.slice(0, 50).map((x) => row([named(c, x.name), money(c, x.cents, x.currency), n(x.payments)]))) },
              ], c.w("By app", "حسب التطبيق", "Uygulamaya göre")),
            ]
          : undefined,
        table: table(
          [c.w("Currency", "العملة", "Para birimi"), c.w("Commission", "العمولة", "Komisyon"), c.w("Orders", "الطلبات", "Sipariş"), c.w("Orders' total", "إجمالي الطلبات", "Sipariş toplamı"), c.w("Commission before", "العمولة السابقة", "Önceki komisyon")],
          r.commission.byCurrency.map((x) => row([x.key, money(c, x.cents, x.key), n(x.payments), money(c, x.salesCents, x.key), money(c, x.beforeCents, x.key)])),
        ),
      },
      r.fromBalance.length > 0 && {
        title: c.w("Paid from agencies' balances", "دُفع من أرصدة الوكالات", "Ajans bakiyelerinden ödenen"),
        text: c.w("Plans agencies paid for their clients out of money they had already put in. That money is in the numbers above as a top-up, on the day it came in.", "باقات دفعتها الوكالات لعملائها من أموال شحنتها من قبل. هذه الأموال ضمن الأرقام السابقة كشحن رصيد في يوم وصولها.", "Ajansların önceden yatırdıkları parayla müşterileri için ödedikleri planlar. O para, geldiği günde bakiye yüklemesi olarak yukarıdaki sayılardadır."),
        table: table([c.w("Currency", "العملة", "Para birimi"), w.money, w.payments], r.fromBalance.map((x) => row([x.key, money(c, x.cents, x.key), n(x.payments)]))),
      },
    ] satisfies Some<Section>[],
  };
}

export const sales = analyticsPage({
  id: "analytics-sales",
  csv: { title: "Sales", tables: async (c, period): Promise<CsvTable[]> => salesTables(await read(c, period)) },
  // The currencies there were payments in, when there was more than one.
  picks: async (c) => {
    const r = await read(c, periodOf(c));
    return r.currencies.length > 1 ? [{ name: "cur", label: c.w("Currency", "العملة", "Para birimi"), options: r.currencies.map((x) => ({ value: x.currency, label: `${x.currency} (${count(c, x.payments)})` })), value: r.currency! }] : [];
  },
  build,
});
