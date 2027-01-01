import { shareText } from "../../../admin/business/common";
import { marketReport, marketTables, readMarket, type Sales } from "../../../admin/business/market";
import { count } from "../../../owner/content/build";
import { percent, type Period } from "../../../site-analytics/period";
import { money } from "../build";
import type { AdminContent } from "../types";
import { analyticsPage, chart, country, cut, dayName, list, named, once, overTime, rank, row, slotNames, sum, table, tiles, words } from "./analytics-kit";

/** 326 Admin › Analytics › Market: the Studio Market's templates, who gets them, the money and our part, the designers and the reviews. */

const read = (c: AdminContent, period: Period) => once(c, "market", () => readMarket({ store: c.store, period, now: c.now }).then((facts) => ({ facts, r: marketReport(facts, period, c.now) })));

export const market = analyticsPage({
  id: "analytics-market",
  csv: { title: "Studio Market", tables: async (c, period) => marketTables((await read(c, period)).r) },
  build: async (c, period, f) => {
    const { facts, r } = await read(c, period);
    const s = r.sales;
    const w = words(c);
    const n = (value: number) => count(c, value);
    const usd = (cents: number) => money(c, cents, "USD");
    const byDay = r.slots.by === "day";
    const stars = (value: number | null) => (value === null ? "–" : c.w(`${value} of 5`, `${value} من 5`, `5 üzerinden ${n(value)}`));
    const nobody = c.w("Nobody got a template in these days.", "لم يحصل أحد على قالب في هذه الأيام.", "Bu günlerde kimse şablon almadı.");
    const unsold = c.w("No template was sold in these days.", "لم يُبع أي قالب في هذه الأيام.", "Bu günlerde şablon satılmadı.");
    const [got, sales, ours, orders] = [c.w("Got", "حصلوا عليه", "Alınan"), c.w("Sales", "المبيعات", "Satış"), c.w("Our part", "نصيبنا", "Payımız"), c.w("Orders", "الطلبات", "Sipariş")];
    const templates = c.w("Templates", "القوالب", "Şablon");
    const since = c.w("Since the start", "منذ البداية", "Başından beri");
    const starsHead = c.w("Stars", "النجوم", "Yıldız");
    const noTemplate = c.w("There is no template yet.", "لا توجد قوالب بعد.", "Henüz şablon yok.");
    const places = new Map(facts.designers.map((d) => [d.id, d.country]));
    const names = slotNames(c, r.slots);
    const salesTitle = byDay ? c.w("Sales by day", "المبيعات حسب اليوم", "Güne göre satışlar") : c.w("Sales by month", "المبيعات حسب الشهر", "Aya göre satışlar");
    const sold = (name: string, x: Sales) => row([name, n(x.orders), usd(x.gross), usd(x.designers), usd(x.ours)]);
    const k = r.checkouts;
    return {
      text: c.w("Studio Market: the templates designers share, who gets them, and the money, in US dollars. Our own free templates are in it, under Yallapp's name.", "سوق الاستوديو: القوالب التي يشاركها المصممون ومن يحصل عليها والمبالغ بالدولار الأمريكي. قوالبنا المجانية ضمنها باسم Yallapp.", "Studio Market: tasarımcıların paylaştığı şablonlar, kimlerin aldığı ve ABD doları olarak tutarlar. Kendi ücretsiz şablonlarımız da Yallapp adıyla içindedir."),
      sections: [
        tiles(c, null, period, [
          { label: c.w("Templates people got", "قوالب حصل عليها الناس", "Alınan şablon"), value: n(r.got.now), now: r.got.now, before: r.got.before, hint: c.w(`${n(r.got.free)} free, ${n(r.got.paid)} paid, by ${n(r.got.clients)} ${r.got.clients === 1 ? "client" : "clients"}`, `مجانية: ${n(r.got.free)}، مدفوعة: ${n(r.got.paid)}، العملاء: ${n(r.got.clients)}`, `${n(r.got.free)} ücretsiz, ${n(r.got.paid)} ücretli, ${n(r.got.clients)} müşteri`) },
          { label: sales, value: usd(s.now.gross), now: s.now.gross, before: s.before.gross, hint: c.w(`${n(s.now.orders)} paid ${s.now.orders === 1 ? "order" : "orders"}`, `الطلبات المدفوعة: ${n(s.now.orders)}`, `Ödenen sipariş: ${n(s.now.orders)}`) },
          { label: ours, value: usd(s.now.ours), now: s.now.ours, before: s.before.ours, hint: c.w(`The designers' part: ${usd(s.now.designers)}`, `نصيب المصممين: ${sum(c, s.now.designers, "USD")}`, `Tasarımcıların payı: ${usd(s.now.designers)}`) },
          { label: c.w("Templates on the market", "القوالب في السوق", "Marketteki şablon"), value: n(r.published), hint: c.w(`${n(r.prices.free)} free, ${n(r.prices.paid)} paid`, `مجانية: ${n(r.prices.free)}، مدفوعة: ${n(r.prices.paid)}`, `${n(r.prices.free)} ücretsiz, ${n(r.prices.paid)} ücretli`) },
          { label: c.w("New templates", "قوالب جديدة", "Yeni şablon"), value: n(r.added.now), now: r.added.now, before: r.added.before, hint: c.w("Published for the first time", "نُشرت لأول مرة", "İlk kez yayınlanan") },
          { label: c.w("New designers", "مصممون جدد", "Yeni tasarımcı"), value: n(r.newDesigners.now), now: r.newDesigners.now, before: r.newDesigners.before, hint: c.w(`${n(r.newDesigners.total)} in all, without us`, `الإجمالي بدوننا: ${n(r.newDesigners.total)}`, `Biz hariç toplam ${n(r.newDesigners.total)}`) },
          { label: c.w("Reviews", "التقييمات", "Yorum"), value: n(r.reviews.now), now: r.reviews.now, before: r.reviews.before, hint: c.w(`These days: ${stars(r.reviews.averageNow)}. Since the start: ${stars(r.reviews.average)}`, `هذه الأيام: ${stars(r.reviews.averageNow)}. منذ البداية: ${stars(r.reviews.average)}`, `Bu günler: ${stars(r.reviews.averageNow)}. Başından beri: ${stars(r.reviews.average)}`) },
          { label: c.w("On an app now", "مستخدمة في تطبيق الآن", "Şu anda bir uygulamada"), value: n(r.onApps.applied), hint: c.w(`Of ${n(r.onApps.active)} templates people have now. ${n(r.onApps.ended)} ended`, `من ${n(r.onApps.active)} لدى الناس الآن. المنتهية: ${n(r.onApps.ended)}`, `Şu anda sahip olunan ${n(r.onApps.active)} şablondan. Biten: ${n(r.onApps.ended)}`) },
        ]),
        overTime(c, f, { key: "got", title: byDay ? c.w("Templates people got, by day", "القوالب التي حصل عليها الناس حسب اليوم", "Güne göre alınan şablonlar") : c.w("Templates people got, by month", "القوالب التي حصل عليها الناس حسب الشهر", "Aya göre alınan şablonlar"), text: c.w("Free or paid, the day each client got it. A renewal isn't counted again.", "مجانية أو مدفوعة، في يوم حصول العميل عليها. لا يُحسب التجديد مرة أخرى.", "Ücretsiz veya ücretli, müşterinin aldığı gün. Yenileme yeniden sayılmaz."), unit: templates, slots: r.slots, now: r.gotBySlot, before: r.gotBefore, empty: nobody }),
        {
          title: salesTitle,
          text: [
            c.w("The price paid for templates, in US dollars, on the day it was paid: purchases and renewals.", "ثمن القوالب بالدولار الأمريكي في يوم دفعه: المشتريات والتجديدات.", "Şablonlar için ödenen fiyat, ABD doları olarak, ödendiği günde: satın almalar ve yenilemeler."),
            s.now.orders + s.before.orders === 0 && c.w("No template was sold in these days or the ones before.", "لم يُبع أي قالب في هذه الأيام أو ما قبلها.", "Bu günlerde veya öncekilerde şablon satılmadı."),
          ].filter(Boolean).join("\n"),
          ...(s.now.orders + s.before.orders > 0
            ? {
                chart: byDay && r.slots.keys.length > 1 ? chart("line", names, [[w.now, r.grossBySlot], [w.before, r.grossBefore ?? []]], usd) : chart("columns", names, [[sales, r.grossBySlot]], usd),
                facts: [f.add("sales", salesTitle, table([byDay ? w.day : w.month, sales, ours], [...names.map((name, i) => row([name, usd(r.grossBySlot[i]!), usd(r.oursBySlot[i]!)])), row([w.total, usd(s.now.gross), usd(s.now.ours)], { tone: "info" })]))],
              }
            : {}),
        },
        {
          title: c.w("Sales and our part", "المبيعات ونصيبنا", "Satışlar ve payımız"),
          text: r.charged.length ? c.w(`What the gateway charged for these sales: ${r.charged.map((x) => `${money(c, x.cents, x.currency)} (${n(x.orders)})`).join(", ")}. Its fees and taxes come out of our part.`, `ما خصمته بوابة الدفع لهذه المبيعات: ${list(c, r.charged.map((x) => `${sum(c, x.cents, x.currency)} (${n(x.orders)})`))}. رسومها وضرائبها من نصيبنا.`, `Ödeme sağlayıcısının bu satışlar için tahsil ettiği: ${r.charged.map((x) => `${money(c, x.cents, x.currency)} (${n(x.orders)})`).join(", ")}. Ücretleri ve vergileri bizim payımızdan çıkar.`) : null,
          table: table([c.w("What", "النوع", "Ne"), c.w("Paid orders", "طلبات مدفوعة", "Ödenen sipariş"), sales, c.w("Designers' part", "نصيب المصممين", "Tasarımcı payı"), ours], [sold(c.w("Bought", "مشتريات", "Satın alınan"), r.bought.buy), sold(c.w("Renewed", "تجديدات", "Yenilenen"), r.bought.renew), sold(w.before, s.before), sold(since, s.ever)]),
        },
        rank(c, {
          title: c.w("Best templates", "أفضل القوالب", "En iyi şablonlar"),
          text: c.w("By how many clients got them in these days, then by sales. Views are since each was published: the day of a view isn't kept.", "حسب عدد العملاء الذين حصلوا عليها في هذه الأيام ثم حسب المبيعات. المشاهدات منذ نشر كل قالب لأننا لا نحفظ يوم المشاهدة.", "Bu günlerde kaç müşterinin aldığına, sonra satışlara göre. Görüntülemeler yayınlandığından beridir: görüntüleme günü saklanmaz."),
          first: c.w("Template", "القالب", "Şablon"),
          unit: got,
          columns: [since, sales, ours, c.w("Views, ever", "كل المشاهدات", "Tüm görüntüleme"), starsHead],
          empty: c.w("Nobody got a template yet.", "لم يحصل أحد على قالب بعد.", "Henüz kimse şablon almadı."),
          rows: r.best.map((t) => ({ name: t.title, note: `${t.designer} · ${t.free ? c.w("Free", "مجاني", "Ücretsiz") : c.w("Paid", "مدفوع", "Ücretli")}`, value: t.got, cells: [n(t.ever), usd(t.gross), usd(t.ours), n(t.views), t.stars === null ? "–" : `${n(t.stars)} (${n(t.ratings)})`] })),
        }),
        {
          title: c.w("Designers", "المصممون", "Tasarımcılar"),
          text: [c.w("By sales in these days, then by how many clients got their templates.", "حسب المبيعات في هذه الأيام ثم حسب عدد من حصلوا على قوالبهم.", "Bu günlerdeki satışlara, sonra şablonlarını kaç müşterinin aldığına göre."), !r.designers.length && c.w("No designer has a template on the market yet.", "لا يوجد لدى أي مصمم قالب في السوق بعد.", "Henüz markette şablonu olan tasarımcı yok."), cut(c, 50, r.designers.length)].filter(Boolean).join("\n"),
          table: table(
            [c.w("Designer", "المصمم", "Tasarımcı"), w.country, c.w("On the market", "في السوق", "Markette"), got, orders, sales, c.w("Their part", "نصيبهم", "Payları"), ours, starsHead],
            r.designers.slice(0, 50).map((d) => row([d.name, d.house ? "–" : country(c, places.get(d.id)), n(d.templates), n(d.got), n(d.orders), usd(d.gross), usd(d.theirs), usd(d.ours), stars(d.stars)], { to: d.house ? undefined : { collection: "clients", item: d.clientId } })),
          ),
        },
        rank(c, { title: c.w("Kinds of app", "أنواع التطبيقات", "Uygulama türleri"), text: c.w("The templates on the market now. One can be for up to 3 kinds, and counts in each.", "القوالب الموجودة في السوق الآن. يمكن أن يناسب القالب حتى 3 أنواع ويُحسب في كل منها.", "Şu anda marketteki şablonlar. Biri en çok 3 tür için olabilir ve her birinde sayılır."), first: c.w("Kind", "النوع", "Tür"), unit: got, columns: [c.w("On the market", "في السوق", "Markette"), sales], empty: c.w("There is no template on the market yet.", "لا توجد قوالب في السوق بعد.", "Markette henüz şablon yok."), rows: r.kinds.map((x) => ({ name: named(c, x.name), value: x.got, cells: [n(x.templates), usd(x.gross)] })) }),
        rank(c, { title: c.w("How long they paid for", "مدة الدفع", "Ne kadar süre için ödediler"), first: c.w("Period", "المدة", "Süre"), unit: sales, columns: [orders], format: usd, empty: unsold, rows: r.plans.map((p) => ({ name: named(c, p.name), value: p.gross, cells: [n(p.orders)] })) }),
        rank(c, { title: c.w("Every template, now", "كل القوالب الآن", "Şu anda tüm şablonlar"), first: c.w("State", "الحالة", "Durum"), unit: templates, empty: noTemplate, rows: r.states.some((x) => x.count) ? r.states.map((x) => ({ name: named(c, x.name), value: x.count })) : [] }),
        rank(c, { title: c.w("Discounts used", "الخصومات المستخدمة", "Kullanılan indirimler"), text: c.w("On the orders paid in these days.", "على الطلبات المدفوعة في هذه الأيام.", "Bu günlerde ödenen siparişlerde."), first: c.w("Discount", "الخصم", "İndirim"), unit: orders, columns: [c.w("Taken off", "قيمة الخصم", "İndirim tutarı")], empty: c.w("No discount was used in these days.", "لم يُستخدم أي خصم في هذه الأيام.", "Bu günlerde indirim kullanılmadı."), rows: r.discounts.map((d) => ({ name: named(c, d.name), value: d.orders, cells: [usd(d.off)] })) }),
        {
          title: c.w("Checkouts started", "صفحات دفع بدأت", "Başlayan ödemeler"),
          text: c.w("A payment page a client opened for a template, on the day they opened it. Left: not paid after an hour.", "صفحة دفع فتحها العميل لشراء قالب، في يوم فتحها. «تُركت» تعني أنها لم تُدفع بعد ساعة.", "Müşterinin bir şablon için açtığı ödeme sayfası, açtığı günde. Bırakılan: bir saat sonra ödenmemiş.") + (k.started ? "" : `\n${c.w("Nobody opened a payment page for a template in these days.", "لم يفتح أحد صفحة دفع لقالب في هذه الأيام.", "Bu günlerde kimse bir şablon için ödeme sayfası açmadı.")}`),
          tiles: k.started
            ? [
                { label: c.w("Started", "بدأت", "Başlayan"), value: n(k.started) },
                { label: c.w("Paid", "دُفعت", "Ödenen"), value: `${n(k.paid)} · ${shareText(k.rate)}`, tone: "good" },
                { label: c.w("Left", "تُركت", "Bırakılan"), value: n(k.left), tone: "warn" },
                { label: c.w("Failed", "فشلت", "Başarısız"), value: n(k.failed), tone: "bad" },
                { label: c.w("Open now", "مفتوحة الآن", "Şu anda açık"), value: n(k.open) },
              ]
            : undefined,
        },
        {
          title: c.w("Reviews, since the start", "التقييمات منذ البداية", "Başından beri yorumlar"),
          text: [
            c.w(`${n(r.reviews.answered)} answered by the designer.`, `ردّ المصمم على: ${n(r.reviews.answered)}.`, `Tasarımcının yanıtladığı: ${n(r.reviews.answered)}.`),
            r.reviews.hidden > 0 && c.w(`${n(r.reviews.hidden)} our team hid ${r.reviews.hidden === 1 ? "isn't" : "aren't"} counted.`, `تقييمات أخفاها فريقنا ولا تُحسب: ${n(r.reviews.hidden)}.`, `Ekibimizin gizlediği ${n(r.reviews.hidden)} yorum sayılmaz.`),
            !r.reviews.total && c.w("There are no reviews yet.", "لا توجد تقييمات بعد.", "Henüz yorum yok."),
          ].filter(Boolean).join("\n"),
          table: r.reviews.total ? table([starsHead, c.w("Reviews", "التقييمات", "Yorum"), w.share], [...r.reviews.stars.map((x, i) => row([`${5 - i} ★`, n(x), percent(x, r.reviews.total)])), row([stars(r.reviews.average), n(r.reviews.total), ""], { tone: "info" })]) : null,
        },
        {
          title: c.w(`Demo apps, the last ${r.demos.days} days`, `التطبيقات التجريبية، آخر ${r.demos.days} أيام`, `Demo uygulamalar, son ${r.demos.days} gün`),
          text: [
            c.w(`People who signed in to one of our demo apps. It is kept for ${r.demos.days} days only, so it doesn't follow the days chosen above. Opening a demo without signing in isn't counted.`, `أشخاص سجّلوا الدخول إلى أحد تطبيقاتنا التجريبية. نحتفظ بها ${r.demos.days} أيام فقط، لذلك لا تتبع الأيام المختارة في الأعلى. لا يُحسب فتح التطبيق بدون تسجيل دخول.`, `Demo uygulamalarımızdan birine giriş yapanlar. Yalnızca ${r.demos.days} gün saklanır; bu yüzden yukarıda seçilen günlere bağlı değildir. Giriş yapmadan demo açmak sayılmaz.`),
            r.demos.total
              ? `${c.w("Sign-ins", "مرات الدخول", "Giriş")}: ${n(r.demos.total)}${r.demos.cut ? c.w(" or more", " أو أكثر", " veya daha fazla") : ""}`
              : c.w(`Nobody signed in to a demo app in the last ${r.demos.days} days.`, `لم يسجّل أحد الدخول إلى تطبيق تجريبي خلال آخر ${r.demos.days} أيام.`, `Son ${r.demos.days} günde kimse demo uygulamaya giriş yapmadı.`),
          ].join("\n"),
          chart: r.demos.byDay.length ? chart("columns", r.demos.byDay.map((d) => dayName(c, d.key)), [[c.w("Sign-ins", "مرات الدخول", "Giriş"), r.demos.byDay.map((d) => d.count)]]) : null,
          facts: r.demos.total
            ? [f.add("demo-countries", c.w("Demo apps by country", "التطبيقات التجريبية حسب الدولة", "Ülkeye göre demo uygulamalar"), table([w.country, c.w("Sign-ins", "مرات الدخول", "Giriş"), w.share], r.demos.byCountry.map((d) => row([country(c, d.key), n(d.count), percent(d.count, r.demos.total)]))), c.w("See their countries", "عرض دولهم", "Ülkelerini gör"))]
            : undefined,
          table: table([c.w("Demo", "التطبيق التجريبي", "Demo"), c.w("Sign-ins", "مرات الدخول", "Giriş"), w.share], r.demos.byDemo.map((d) => row([d.name, n(d.count), percent(d.count, r.demos.total)]))),
        },
      ],
    };
  },
});
