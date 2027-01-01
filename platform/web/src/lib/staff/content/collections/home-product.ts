import { buildsByMonth, cohorts, FUNNEL, FUNNEL_LABEL, plansByMonth, signUpSources, timesToSteps, TIMED_STEPS } from "../../../admin/product";
import { demoClientId } from "../../../demo/apps";
import { count } from "../../../owner/content/build";
import type { Section } from "../../../owner/content/types";
import type { AdminCollection } from "../types";
import { chart, daysText, list, monthName, named, oneDecimal, row, table, words } from "./analytics-kit";

/** 326 Admin › Product: how clients get from signing up to a published, paid app, and where they stop. */

const DAY_MS = 86_400_000;

export const product: AdminCollection = {
  id: "product",
  icon: "rocket_launch",
  group: "overview",
  permission: "view",
  page: true,
  modern: true,
  label: (c) => c.w("Product", "المنتج", "Ürün"),
  detail: async (c) => {
    const { store, now } = c;
    const w = words(c);
    const n = (value: number) => count(c, value);
    const yearAgo = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 11, 1));
    const [milestones, builds, productDays, demoId] = await Promise.all([
      store.listMilestones({}),
      store.listBuildsSince(new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 5, 1))),
      store.listProductDays(yearAgo.toISOString().slice(0, 10)),
      demoClientId(store),
    ]);
    const funnel = cohorts(milestones, now, 12);
    const times = timesToSteps(milestones, yearAgo);
    const sources = signUpSources(milestones, new Date(now.getTime() - 90 * DAY_MS));
    // 16 The demo apps' builds aren't clients'.
    const months = buildsByMonth(builds.filter((b) => b.clientId !== demoId), now, 6);
    const plans = plansByMonth(productDays, now, 12);
    const share = (part: number, of: number) => (of ? `${n(part)} (${Math.round((part / of) * 100)}%)` : n(part));
    const signUps = c.w("Sign-ups", "المسجّلون", "Kayıt");
    const paid = named(c, "Paid");
    const [worked, failed] = [c.w("Worked", "نجحت", "Başarılı"), c.w("Failed", "فشلت", "Başarısız")];
    const both = (x: { done: number; failed: number }) => (x.done + x.failed ? c.w(`${x.done} worked, ${x.failed} failed`, `نجحت ${x.done} وفشلت ${x.failed}`, `${x.done} başarılı, ${x.failed} başarısız`) : "–");
    const toStep: Record<(typeof TIMED_STEPS)[number], string> = {
      setup_done: c.w("To finish the setup", "حتى إكمال الإعداد", "Kurulumu bitirmeye kadar"),
      build_ready: c.w("To a build that worked", "حتى أول نسخة ناجحة", "Başarılı derlemeye kadar"),
      store_live: c.w("To live in a store", "حتى النشر في متجر", "Mağazada yayına kadar"),
      paid: c.w("To the first payment", "حتى أول دفعة", "İlk ödemeye kadar"),
    };
    const sections: Section[] = [
      {
        title: c.w("From sign-up to paid", "من التسجيل إلى الدفع", "Kayıttan ödemeye"),
        text: c.w("Clients by the month they signed up, and how many of them have reached each step by now.", "العملاء حسب شهر تسجيلهم، وكم منهم وصل إلى كل خطوة حتى الآن.", "Müşteriler kaydoldukları aya göre ve şimdiye kadar her adıma kaçının ulaştığı."),
        chart: chart("columns", funnel.map((m) => monthName(c, m.month)), [[signUps, funnel.map((m) => m.signUps)], [paid, funnel.map((m) => m.reached.paid)]]),
        table: table([c.w("Signed up", "شهر التسجيل", "Kayıt ayı"), signUps, ...FUNNEL.map((s) => named(c, FUNNEL_LABEL[s]))], [...funnel].reverse().map((m) => row([monthName(c, m.month), n(m.signUps), ...FUNNEL.map((s) => share(m.reached[s], m.signUps))]))),
      },
      {
        title: c.w("How long it takes", "كم يستغرق ذلك", "Ne kadar sürüyor"),
        text: c.w("From the sign-up, the median over the clients who signed up in the last 12 months and got there.", "من وقت التسجيل، الوسيط بين العملاء الذين سجّلوا خلال آخر 12 شهرًا ووصلوا إلى الخطوة.", "Kayıttan itibaren, son 12 ayda kaydolup oraya ulaşan müşterilerin ortancası."),
        tiles: TIMED_STEPS.map((step) => ({ label: toStep[step], value: times[step].days === null ? c.w("None yet", "لا يوجد بعد", "Henüz yok") : daysText(c, times[step].days), detail: c.w(`${times[step].clients} ${times[step].clients === 1 ? "client" : "clients"}`, `العملاء: ${n(times[step].clients)}`, `${n(times[step].clients)} müşteri`) })),
      },
      {
        title: c.w("Where sign-ups come from", "من أين يأتي المسجّلون", "Kayıtlar nereden geliyor"),
        text: c.w("The last 90 days, from the campaign link, our page or the website that sent them.", "آخر 90 يومًا، من رابط الحملة أو صفحتنا أو الموقع الذي أرسلهم.", "Son 90 gün; kampanya bağlantısından, sayfamızdan veya gönderen web sitesinden.") + (sources.length ? "" : `\n${c.w("No sign-ups in the last 90 days.", "لا يوجد مسجّلون خلال آخر 90 يومًا.", "Son 90 günde kayıt yok.")}`),
        chart: sources.length > 1 ? chart("bars", sources.slice(0, 6).map((s) => named(c, s.source)), [[signUps, sources.slice(0, 6).map((s) => s.signUps)]], n) : null,
        table: table([w.source, signUps, paid], sources.map((s) => row([named(c, s.source), n(s.signUps), share(s.paid, s.signUps)]))),
      },
      {
        title: c.w("Builds", "النسخ", "Derlemeler"),
        text: c.w("Finished builds by the month they were queued: how many worked, how long one took, each platform, and where the failed ones stopped.", "النسخ المنتهية حسب شهر طلبها: كم نجح منها وكم استغرقت النسخة ونتيجة كل منصة وأين توقفت النسخ الفاشلة.", "Biten derlemeler, sıraya girdikleri aya göre: kaçı başarılı oldu, biri ne kadar sürdü, her platform ve başarısızların nerede durduğu."),
        chart: chart("columns", months.map((m) => monthName(c, m.month)), [[worked, months.map((m) => m.ready)], [failed, months.map((m) => m.failed)]]),
        table: table(
          [w.month, c.w("Finished", "انتهت", "Biten"), worked, c.w("Median time", "المدة الوسيطة", "Ortanca süre"), "Android", "iOS", c.w("Failed at", "فشلت عند", "Başarısız olduğu yer")],
          [...months].reverse().map((m) =>
            row([
              monthName(c, m.month),
              n(m.finished),
              m.successRate === null ? "–" : `${n(m.ready)} (${m.successRate}%)`,
              m.medianMinutes === null ? "–" : `${n(m.medianMinutes)} ${c.w("min", "دقيقة", "dk")}`,
              both(m.android),
              both(m.ios),
              m.failedAt.length ? list(c, m.failedAt.map((f) => `${named(c, f.stage)} (${f.count})`)) : "–",
            ]),
          ),
        ),
      },
      {
        title: c.w("Clients with a plan running", "عملاء باقاتهم تعمل", "Planı çalışan müşteriler"),
        text: c.w("From the daily job's snapshots: who had a plan running at the start and at the end of each month.", "من لقطات المهمة اليومية: من كانت باقته تعمل في بداية كل شهر ونهايته.", "Günlük işin kayıtlarından: her ayın başında ve sonunda kimin planı çalışıyordu.") + (plans.length ? "" : `\n${c.w("The daily job keeps a snapshot each day from now on; the months show here as they pass.", "تحفظ المهمة اليومية لقطة كل يوم من الآن، وستظهر الأشهر هنا مع مرورها.", "Günlük iş bundan sonra her gün bir kayıt tutar; aylar geçtikçe burada görünür.")}`),
        chart: plans.length > 1 ? chart("line", plans.map((m) => monthName(c, m.month)), [[c.w("At the end", "في النهاية", "Sonda"), plans.map((m) => m.atEnd)]]) : null,
        table: table(
          [w.month, c.w("At the start", "في البداية", "Başta"), c.w("New", "جدد", "Yeni"), c.w("Lost", "فُقدوا", "Kaybedilen"), c.w("At the end", "في النهاية", "Sonda"), c.w("Churn", "نسبة الفقد", "Kayıp oranı")],
          [...plans].reverse().map((m) => row([monthName(c, m.month), n(m.atStart), n(m.gained), n(m.lost), n(m.atEnd), m.churn === null ? "–" : `${oneDecimal(c, m.churn)}%`])),
        ),
      },
    ];
    return {
      title: c.w("Product", "المنتج", "Ürün"),
      subtitle: c.w("How clients get from signing up to a published, paid app, and where they stop. Months are UTC; the demo apps aren't counted.", "كيف ينتقل العملاء من التسجيل إلى تطبيق منشور ومدفوع، وأين يتوقفون. الأشهر بتوقيت UTC ولا تُحسب التطبيقات التجريبية.", "Müşteriler kayıttan yayınlanmış, ödenmiş bir uygulamaya nasıl ulaşıyor ve nerede duruyor. Aylar UTC'dir; demo uygulamalar sayılmaz."),
      sections,
    };
  },
};
