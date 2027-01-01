import { shareOf, shareText } from "../../../admin/business/common";
import { emailsReport, emailsTables, readEmails, type CampaignTotals } from "../../../admin/business/emails";
import { count } from "../../../owner/content/build";
import type { Period } from "../../../site-analytics/period";
import type { AdminContent } from "../types";
import { analyticsPage, cut, moment, named, once, overTime, rank, rhythm, row, table, tiles, words } from "./analytics-kit";
import { linksOf } from "./home-links";

/** 326 Admin › Analytics › Emails: the emails we keep a record of, and how the campaigns did. */

const read = (c: AdminContent, period: Period) => once(c, "emails", () => readEmails({ store: c.store, period, now: c.now }).then((facts) => emailsReport(facts, period)));

export const emails = analyticsPage({
  id: "analytics-emails",
  csv: { title: "Emails", tables: async (c, period) => emailsTables(await read(c, period)) },
  build: async (c, period, f) => {
    const r = await read(c, period);
    const k = r.campaigns;
    const w = words(c);
    const n = (value: number) => count(c, value);
    const byDay = r.slots.by === "day";
    const unit = c.w("Emails", "الرسائل", "E-posta");
    const none = c.w("No email of these kinds went out in these days.", "لم تُرسل رسائل من هذه الأنواع في هذه الأيام.", "Bu günlerde bu türlerden e-posta gitmedi.");
    const noCampaign = c.w("No campaign started in these days.", "لم تبدأ أي حملة في هذه الأيام.", "Bu günlerde kampanya başlamadı.");
    const pruned = k.rows.filter((x) => x.pruned).length;
    const report = (id: string) => `/admin/email-campaigns/${id}/report`;
    const post = (id: string) => `/admin/announcements/${id}`;
    const to = await linksOf(c, [...k.rows.slice(0, 100).map((x) => report(x.id)), ...r.announcements.map((a) => post(a.id))]);
    const line = (name: string, of: (t: CampaignTotals) => number, whole: (t: CampaignTotals) => number) => row([name, n(of(k.now)), shareOf(of(k.now), whole(k.now)), n(of(k.before)), shareOf(of(k.before), whole(k.before))]);
    const sent = (t: CampaignTotals) => t.sent;
    const [sentWord, failed, opened, clicked, unsubscribed] = [c.w("Sent", "أُرسلت", "Gönderilen"), c.w("Failed", "فشلت", "Başarısız"), c.w("Opened", "فُتحت", "Açılan"), c.w("Clicked", "نقروا", "Tıklanan"), c.w("Unsubscribed", "ألغوا الاشتراك", "Abonelikten çıkan")];
    const uncounted = c.w("Not counted", "لا تُحسب", "Sayılmıyor");
    const before = (text: string) => c.w(`Before: ${text}`, `من قبل: ${text}`, `Önce: ${text}`);
    return {
      text: c.w("The emails we keep a record of: campaigns, notices about a client's app or plan, and announcements.", "الرسائل التي نحتفظ بسجل لها: الحملات والتنبيهات عن تطبيق العميل أو باقته والإعلانات العامة.", "Kaydını tuttuğumuz e-postalar: kampanyalar, müşterinin uygulaması veya planı hakkındaki bildirimler ve duyurular."),
      sections: [
        { title: null, tone: "info", text: c.w(`Sign-in codes, receipts, invoices, invitations and the rest leave no record, so they aren't counted here. The record of each campaign email is deleted ${r.kept} months after its campaign ends.`, `رموز الدخول والإيصالات والفواتير والدعوات وغيرها لا تترك سجلًا، لذلك لا تُحسب هنا. يُحذف سجل كل رسالة حملة بعد ${r.kept} شهرًا من انتهاء حملتها.`, `Giriş kodları, makbuzlar, faturalar, davetler ve diğerleri kayıt bırakmaz; bu yüzden burada sayılmaz. Her kampanya e-postasının kaydı, kampanyası bittikten ${r.kept} ay sonra silinir.`) },
        tiles(c, null, period, [
          { label: c.w("Emails sent", "رسائل أُرسلت", "Gönderilen e-posta"), value: n(r.sent.now), now: r.sent.now, before: r.sent.before, hint: c.w("Of the three kinds below", "من الأنواع الثلاثة التالية", "Aşağıdaki üç türden") },
          { label: c.w("Campaigns", "الحملات", "Kampanya"), value: n(k.count), now: k.count, before: k.countBefore, hint: c.w("Started in these days", "بدأت في هذه الأيام", "Bu günlerde başlayan") },
          { label: opened, value: shareOf(k.now.opened, k.now.tracked), hint: `${c.w(`People who opened: ${n(k.now.opened)}, of ${n(k.now.tracked)} emails.`, `من فتحوا: ${n(k.now.opened)} من ${n(k.now.tracked)} رسالة.`, `Açan: ${n(k.now.opened)}, ${n(k.now.tracked)} e-postadan.`)} ${before(shareOf(k.before.opened, k.before.tracked))}` },
          { label: c.w("Clicked a link", "نقروا على رابط", "Bağlantıya tıklayan"), value: shareOf(k.now.clicked, k.now.tracked), hint: `${c.w(`People who clicked: ${n(k.now.clicked)}.`, `من نقروا: ${n(k.now.clicked)}.`, `Tıklayan: ${n(k.now.clicked)}.`)} ${before(shareOf(k.before.clicked, k.before.tracked))}` },
          { label: unsubscribed, value: n(k.now.unsubscribed), now: k.now.unsubscribed, before: k.before.unsubscribed, goodWhenUp: false, hint: c.w("From these campaigns", "من هذه الحملات", "Bu kampanyalardan") },
          { label: failed, value: n(k.now.failed), now: k.now.failed, before: k.before.failed, goodWhenUp: false, hint: c.w("Campaign emails that couldn't be sent", "رسائل حملات تعذّر إرسالها", "Gönderilemeyen kampanya e-postaları") },
          { label: c.w("Never to be mailed", "لا تُراسَل أبدًا", "Asla yazılmayacak"), value: n(r.neverMailed.total), hint: c.w(`Addresses, now. ${n(r.neverMailed.added)} added in these days`, `عناوين حتى الآن. أُضيف في هذه الأيام: ${n(r.neverMailed.added)}`, `Şu andaki adres. Bu günlerde eklenen: ${n(r.neverMailed.added)}`) },
        ]),
        overTime(c, f, { key: "over-time", title: byDay ? c.w("Emails sent by day", "الرسائل المرسلة حسب اليوم", "Güne göre gönderilen e-postalar") : c.w("Emails sent by month", "الرسائل المرسلة حسب الشهر", "Aya göre gönderilen e-postalar"), unit, slots: r.slots, now: r.bySlot, before: r.bySlotBefore, empty: c.w("No email of these kinds went out in these days or the ones before.", "لم تُرسل رسائل من هذه الأنواع في هذه الأيام أو ما قبلها.", "Bu günlerde veya öncekilerde bu türlerden e-posta gitmedi.") }),
        ...rhythm(c, f, { hourTitle: c.w("The hour they go out", "ساعة الإرسال", "Gönderildikleri saat"), weekdayTitle: c.w("The weekday they go out", "يوم الإرسال", "Gönderildikleri gün"), unit, hours: r.hours, weekdays: r.weekdays, empty: none }),
        rank(c, { title: c.w("By kind", "حسب النوع", "Türe göre"), text: c.w("An announcement's emails all count on the last day it was emailed.", "تُحسب كل رسائل الإعلان العام في آخر يوم أُرسل فيه.", "Bir duyurunun tüm e-postaları, son gönderildiği günde sayılır."), first: c.w("Kind", "النوع", "Tür"), unit, columns: [w.before], empty: none, rows: r.sent.now ? r.byKind.map((x) => ({ name: named(c, x.name), value: x.now, cells: [n(x.before)] })) : [] }),
        rank(c, { title: c.w("Notices about a client's app or plan", "تنبيهات عن تطبيق العميل أو باقته", "Müşterinin uygulaması veya planı hakkındaki bildirimler"), first: c.w("Notice", "التنبيه", "Bildirim"), unit, columns: [w.before], empty: c.w("No notice was emailed in these days.", "لم يُرسل أي تنبيه بالبريد في هذه الأيام.", "Bu günlerde bildirim e-postası gitmedi."), rows: r.notices.map((x) => ({ name: named(c, x.name), value: x.now, cells: [n(x.before)] })) }),
        {
          title: c.w("The campaigns together", "الحملات معًا", "Kampanyalar birlikte"),
          text: c.w("The campaigns that started in these days, with everything that happened to their emails since. Opened is an estimate: some mail apps open every email on their own, others block it. Opens and clicks are counted only in the campaigns set to count them.", "الحملات التي بدأت في هذه الأيام وكل ما حدث لرسائلها منذ ذلك الوقت. عدد مرات الفتح تقديري: بعض تطبيقات البريد تفتح كل رسالة تلقائيًا وبعضها يمنع ذلك. لا يُحسب الفتح والنقر إلا في الحملات المضبوطة لحسابهما.", "Bu günlerde başlayan kampanyalar ve o zamandan beri e-postalarına olan her şey. Açılma tahminidir: bazı posta uygulamaları her e-postayı kendisi açar, bazıları engeller. Açılma ve tıklama yalnızca saymaya ayarlı kampanyalarda sayılır.") + (k.count + k.countBefore ? "" : `\n${c.w("No campaign started in these days or the ones before.", "لم تبدأ أي حملة في هذه الأيام أو ما قبلها.", "Bu günlerde veya öncekilerde kampanya başlamadı.")}`),
          table: k.count + k.countBefore
            ? table(
                [c.w("What happened", "ما حدث", "Ne oldu"), c.w("These days", "هذه الأيام", "Bu günler"), w.share, w.before, c.w("Share before", "النسبة السابقة", "Önceki pay")],
                [
                  line(sentWord, sent, (t) => t.sent + t.failed),
                  line(failed, (t) => t.failed, (t) => t.sent + t.failed),
                  line(c.w("People who opened it", "من فتحوها", "Açan kişiler"), (t) => t.opened, (t) => t.tracked),
                  line(c.w("People who clicked a link", "من نقروا على رابط", "Bağlantıya tıklayan kişiler"), (t) => t.clicked, (t) => t.tracked),
                  line(unsubscribed, (t) => t.unsubscribed, sent),
                  line(c.w("Came back (the address doesn't work)", "عادت (العنوان لا يعمل)", "Geri dönen (adres çalışmıyor)"), (t) => t.bounced, sent),
                  line(c.w("Marked as spam", "اعتُبرت بريدًا مزعجًا", "Spam olarak işaretlenen"), (t) => t.complained, sent),
                ],
              )
            : null,
        },
        {
          title: c.w("Each campaign", "كل حملة", "Her kampanya"),
          text: [
            c.w("The latest first. People: how many it was for when it started.", "الأحدث أولًا. «الأشخاص»: عدد من كانت موجهة إليهم عند بدئها.", "En yenisi önce. Kişi: başladığında kaç kişi için olduğu."),
            !k.rows.length && noCampaign,
            cut(c, 100, k.rows.length),
            pruned > 0 && c.w(`${n(pruned)} ${pruned === 1 ? "campaign's" : "campaigns'"} emails are too old: their record was deleted, so they aren't in the numbers above.`, `حملات رسائلها قديمة جدًا وحُذف سجلها: ${n(pruned)}، لذلك ليست ضمن الأرقام السابقة.`, `E-postaları çok eski olan kampanya: ${n(pruned)}. Kayıtları silindi; bu yüzden yukarıdaki sayılarda yoklar.`),
          ].filter(Boolean).join("\n"),
          table: table(
            [c.w("Campaign", "الحملة", "Kampanya"), c.w("State", "الحالة", "Durum"), c.w("Started", "بدأت", "Başlangıç"), c.w("People", "الأشخاص", "Kişi"), sentWord, failed, c.w("Not mailed", "لم تُرسل إليهم", "Gönderilmeyen"), opened, clicked, unsubscribed],
            k.rows.slice(0, 100).map((x) =>
              row(
                [x.name, named(c, x.status), moment(c, x.startedAt), n(x.recipients), ...(x.pruned ? Array<string>(6).fill("–") : [n(x.sent), n(x.failed), n(x.skipped), x.track ? `${n(x.opened)} · ${shareText(x.openRate)}` : uncounted, x.track ? `${n(x.clicked)} · ${shareText(x.clickRate)}` : uncounted, n(x.unsubscribed)])],
                { to: to(report(x.id)) },
              ),
            ),
          ),
        },
        {
          title: c.w("Announcements sent by email", "إعلانات عامة أُرسلت بالبريد", "E-postayla gönderilen duyurular"),
          text: r.announcements.length ? null : c.w("No announcement was emailed in these days.", "لم يُرسل أي إعلان عام بالبريد في هذه الأيام.", "Bu günlerde e-postayla duyuru gönderilmedi."),
          table: table([c.w("Announcement", "الإعلان", "Duyuru"), c.w("Last sent", "آخر إرسال", "Son gönderim"), unit], r.announcements.map((a) => row([a.title, moment(c, a.at), n(a.count)], { to: to(post(a.id)) }))),
        },
        rank(c, { title: c.w("Addresses never to be mailed, now", "عناوين لا تُراسَل أبدًا، الآن", "Şu anda asla yazılmayacak adresler"), text: c.w(`Campaigns skip them. ${n(r.neverMailed.added)} added in these days, ${n(r.neverMailed.addedBefore)} in the ones before.`, `تتخطاها الحملات. أُضيف في هذه الأيام: ${n(r.neverMailed.added)}، وفي الأيام السابقة: ${n(r.neverMailed.addedBefore)}.`, `Kampanyalar onları atlar. Bu günlerde eklenen: ${n(r.neverMailed.added)}, öncekilerde: ${n(r.neverMailed.addedBefore)}.`), first: c.w("Why", "السبب", "Neden"), unit: c.w("Addresses", "العناوين", "Adres"), empty: c.w("There are none.", "لا يوجد.", "Hiç yok."), rows: r.neverMailed.byReason.map((x) => ({ name: named(c, x.name), value: x.count })) }),
      ],
    };
  },
});
