import { checkSpeedNowAction } from "@/app/actions/admin-seo-pages";
import { localePath } from "@/i18n/paths";
import { count, day, dayTime, joined } from "../../../owner/content/build";
import type { Line, Section, Tone } from "../../../owner/content/types";
import { siteUrl } from "../../../seo";
import { FIXABLE, ISSUE_LABEL, ISSUE_WEIGHT } from "../../../seo-bot/audit";
import { ORPHAN_MAX_INBOUND } from "../../../seo-bot/links";
import { withOverrides } from "../../../seo-bot/plan";
import { findRedirect, langAddress, splitLang } from "../../../seo-bot/redirect-rules";
import { seoBotSetting } from "../../../seo-bot/settings";
import { rate, shownVitals, speedCheckable, worstFirst } from "../../../seo-bot/speed";
import { DESC_MAX, DESC_MIN, textLength, TITLE_MAX, TITLE_MIN } from "../../../seo-bot/text";
import type { SeoIssue, SeoIssueType, SeoSpeed } from "../../../seo-bot/types";
import { word } from "../build";
import type { AdminCollection, AdminContent } from "../types";
import { address, allOf, botFixes, botSaid, ISSUES, langName, langPick, letters, ltr, note, noted, once, only, pagesCount, pickedLang, plain, ratingTone, toPage } from "./seo-kit";
import { scoreStatus } from "./seo-overview";
import { vitalsOf } from "./seo-pages";
import { toSuggestion } from "./seo-redirects";

/** 326 Admin › SEO › Audit, Links and Speed: what the bot's checks found. */

const TYPES = Object.keys(ISSUE_LABEL) as SeoIssueType[];
const auditRun = (c: AdminContent) => once(c, "audit", () => c.store.latestSeoRunWith("audit"));

export const audit: AdminCollection = {
  id: "seo-audit",
  icon: "fact_check",
  group: "seo",
  permission: "view",
  page: true,
  modern: true,
  label: (c) => c.w("SEO audit", "فحص الصفحات", "SEO denetimi"),
  picks: async (c) => {
    const found = (await auditRun(c))?.audit;
    return [
      {
        name: "view",
        label: c.w("Show", "العرض", "Göster"),
        options: [
          { value: "issues", label: c.w("Issues by type", "المشكلات حسب النوع", "Türüne göre sorunlar") },
          { value: "pages", label: c.w("Page by page", "صفحة صفحة", "Sayfa sayfa") },
        ],
        value: "issues",
      },
      langPick(c),
      { name: "type", label: c.w("Issue", "المشكلة", "Sorun"), options: [allOf(c), ...TYPES.filter((t) => found?.counts[t]).map((t) => ({ value: t, label: `${word(c, ISSUES, t)} (${count(c, found!.counts[t]!)})` }))], value: "" },
    ];
  },
  detail: async (c) => {
    const run = await auditRun(c);
    const found = run?.audit;
    const title = c.w("SEO audit", "فحص الصفحات", "SEO denetimi");
    if (!run || !found)
      return { title, sections: [note(c.w("No audit yet. Press Run now on the Overview, or wait for the bot's daily run.", "لا يوجد فحص بعد. اضغط «تشغيل الآن» في النظرة العامة، أو انتظر التشغيل اليومي.", "Henüz denetim yok. Genel bakışta Şimdi çalıştır'a basın ya da botun günlük çalışmasını bekleyin."))] };
    const lang = pickedLang(c);
    const type = (c.picked.type || null) as SeoIssueType | null;
    const rules = c.w(
      `Titles ${TITLE_MIN} to ${TITLE_MAX} characters, descriptions ${DESC_MIN} to ${DESC_MAX}, each different from the other pages' in its language; Arabic is counted in characters too.`,
      `العناوين من ${TITLE_MIN} إلى ${TITLE_MAX} حرفًا، والأوصاف من ${DESC_MIN} إلى ${DESC_MAX} حرفًا، وكل منها مختلف عن باقي الصفحات في لغته. والعربية تُحسب بالحروف أيضًا.`,
      `Başlıklar ${TITLE_MIN} ile ${TITLE_MAX}, açıklamalar ${DESC_MIN} ile ${DESC_MAX} karakter; her biri kendi dilindeki diğer sayfalardan farklı olmalı. Arapça da karakterle sayılır.`,
    );
    const sections: Section[] = [
      {
        title: null,
        tiles: [
          { label: c.w("Health score", "تقييم الموقع", "Sağlık puanı"), value: count(c, found.score), detail: c.w("out of 100", "من 100", "100 üzerinden"), tone: found.score >= 85 ? "good" : found.score >= 60 ? "warn" : "bad" },
          { label: c.w("Pages", "الصفحات", "Sayfalar"), value: count(c, found.pages), detail: c.w(`Checked ${dayTime(c, found.at)}`, `فُحصت ${dayTime(c, found.at)}`, `Denetlendi: ${dayTime(c, found.at)}`) },
        ],
      },
      plain(null, rules),
    ];
    if (c.picked.view === "pages") {
      const overrides = new Map((await c.store.listSeoOverrides()).map((o) => [`${o.lang}:${o.path}`, o]));
      const byPage = new Map<string, SeoIssue[]>();
      for (const i of found.issues) byPage.set(`${i.lang}:${i.path}`, [...(byPage.get(`${i.lang}:${i.path}`) ?? []), i]);
      const pages = withOverrides(run.facts ?? [], overrides).filter((p) => (!lang || p.lang === lang) && (!type || byPage.get(`${p.lang}:${p.path}`)?.some((i) => i.type === type)));
      const size = (text: string, min: number, max: number) => `${letters(c, textLength(text))}${textLength(text) < min || textLength(text) > max ? " ⚠" : ""}`;
      const none = c.w("(none)", "(لا يوجد)", "(yok)");
      sections.push({
        title: c.w(`Pages (${pages.length})`, `الصفحات (${pages.length})`, `Sayfalar (${pages.length})`),
        text: pages.length ? null : c.w("No pages here.", "لا توجد صفحات هنا.", "Burada sayfa yok."),
        lines: pages.map((p): Line => {
          const list = byPage.get(`${p.lang}:${p.path}`) ?? [];
          return {
            title: address(c, p.lang, p.path),
            detail: [
              joined(c, [langName(c, p.lang), overrides.has(`${p.lang}:${p.path}`) && c.w("Text set by the bot", "كتب البرنامج نصها", "Metni bot yazdı")]),
              `${c.w("Title", "العنوان", "Başlık")}: ${p.title || none} (${size(p.title, TITLE_MIN, TITLE_MAX)})`,
              `${c.w("Description", "الوصف", "Açıklama")}: ${p.description || none} (${size(p.description, DESC_MIN, DESC_MAX)})`,
            ].join("\n"),
            status: list.length ? { label: list.map((i) => word(c, ISSUES, i.type)).join(c.lang === "ar" ? "، " : ", "), tone: list.some((i) => FIXABLE.has(i.type)) ? "warn" : "neutral" } : { label: c.w("Fine", "سليمة", "Sorunsuz"), tone: "good" },
            to: toPage(p.lang, p.path),
          };
        }),
      });
      return { title, sections };
    }
    const byType = new Map<SeoIssueType, SeoIssue[]>();
    for (const i of found.issues) if ((!type || i.type === type) && (!lang || i.lang === lang)) byType.set(i.type, [...(byType.get(i.type) ?? []), i]);
    if (!byType.size) sections.push(note(c.w("No issues here", "لا توجد مشكلات هنا", "Burada sorun yok"), "good"));
    for (const [t, list] of [...byType.entries()].sort((a, b) => ISSUE_WEIGHT[b[0]] - ISSUE_WEIGHT[a[0]])) {
      sections.push({
        title: `${word(c, ISSUES, t)} (${count(c, list.length)})`,
        text: botFixes(c, t).label,
        lines: list.map((i) => ({ title: address(c, i.lang, i.path), detail: joined(c, [langName(c, i.lang), botSaid(c, i.detail)]), to: toPage(i.lang, i.path) })),
      });
    }
    return { title, sections };
  },
};

/** A full address of ours as its path; another site's as it is. */
const pathOf = (url: string) => (url.startsWith(siteUrl()) ? url.slice(siteUrl().length) || "/" : url);
const answered = (c: AdminContent, status: number) => (status === 0 ? c.w("No answer", "لا رد", "Yanıt yok") : String(status));

export const links: AdminCollection = {
  id: "seo-links",
  icon: "link",
  group: "seo",
  permission: "view",
  page: true,
  modern: true,
  label: (c) => c.w("SEO links", "فحص الروابط", "SEO bağlantıları"),
  picks: (c) => [langPick(c)],
  detail: async (c) => {
    const [run, setting] = await Promise.all([c.store.latestSeoRunWith("links"), seoBotSetting(c.store)]);
    const found = run?.links ?? null;
    const title = c.w("SEO links", "فحص الروابط", "SEO bağlantıları");
    if (!found)
      return {
        title,
        sections: [
          note(
            setting.linkPages > 0
              ? c.w("No link check yet. The bot reads the website's pages for their links after its changes, on its next run. Broken links and pages few others link to show here then.", "لا يوجد فحص للروابط بعد. يقرأ البرنامج روابط صفحات الموقع بعد تغييراته في التشغيل القادم، وعندها تظهر هنا الروابط المعطلة والصفحات التي تشير إليها صفحات قليلة.", "Henüz bağlantı denetimi yok. Bot bir sonraki çalışmasında, değişikliklerinden sonra sitenin sayfalarını bağlantıları için okur. Kırık bağlantılar ve az sayfanın bağlantı verdiği sayfalar o zaman burada görünür.")
              : c.w("No link check yet. The link check is off: set how many pages it reads in Settings.", "لا يوجد فحص للروابط. الفحص متوقف: حدد عدد الصفحات التي يقرؤها في الإعدادات.", "Henüz bağlantı denetimi yok. Bağlantı denetimi kapalı: kaç sayfa okuyacağını Ayarlar'da belirleyin."),
          ),
        ],
      };
    const lang = pickedLang(c);
    const broken = found.broken.filter((b) => !lang || splitLang(b.target).lang === lang);
    const orphans = found.orphans.filter((o) => !lang || o.lang === lang);
    const failed = found.pagesFailed.filter((f) => !lang || f.lang === lang);
    const suggested = new Map(found.redirects.map((s) => [langAddress(s.lang, s.fromPath), s]));
    const partly = found.pagesRead < (run?.facts?.length ?? 0);
    const redirectsThere = await c.store.listSeoRedirects();
    return {
      title,
      subtitle: joined(c, [c.w(`Checked ${dayTime(c, found.at)}`, `فُحصت ${dayTime(c, found.at)}`, `Denetlendi: ${dayTime(c, found.at)}`), c.w(`${found.pagesRead} pages read`, `قُرئت ${pagesCount(c, found.pagesRead)}`, `${found.pagesRead} sayfa okundu`)]),
      sections: only<Section>([
        {
          title: null,
          tiles: [
            { label: c.w("Broken links", "الروابط المعطلة", "Kırık bağlantılar"), value: count(c, broken.length), detail: c.w("Addresses our pages link to that answer an error", "روابط في صفحاتنا لا تعمل", "Sayfalarımızın bağlantı verdiği, hata yanıtı veren adresler"), tone: broken.length ? "bad" : "good" },
            { label: c.w("Few links in", "روابط قليلة إليها", "Az bağlantı alan"), value: count(c, orphans.length), detail: c.w(`Pages ${ORPHAN_MAX_INBOUND} or fewer of ours link to`, `صفحات تشير إليها ${ORPHAN_MAX_INBOUND} من صفحاتنا أو أقل`, `En fazla ${ORPHAN_MAX_INBOUND} sayfamızın bağlantı verdiği sayfalar`), tone: orphans.length ? undefined : "good" },
            { label: c.w("Pages with errors", "صفحات بها أخطاء", "Hatalı sayfalar"), value: count(c, failed.length), detail: c.w("Sitemap pages that answered an error", "صفحات من خريطة الموقع لم تفتح", "Hata yanıtı veren site haritası sayfaları"), tone: failed.length ? "bad" : "good" },
            { label: c.w("Redirects suggested", "تحويلات مقترحة", "Önerilen yönlendirmeler"), value: count(c, found.redirects.length), detail: c.w("Old addresses with a close match", "روابط قديمة لها صفحة قريبة منها", "Yakın bir eşleşmesi olan eski adresler"), to: { collection: "seo-redirects" } },
          ],
        },
        {
          title: c.w("Broken links", "الروابط المعطلة", "Kırık bağlantılar"),
          text: broken.length ? c.w("Fix the link on the page it's on, or add a redirect for an old address.", "صحّح الرابط في صفحته، أو أضف تحويلًا للرابط القديم.", "Bağlantıyı bulunduğu sayfada düzeltin ya da eski adres için bir yönlendirme ekleyin.") : c.w("No broken links.", "لا توجد روابط معطلة.", "Kırık bağlantı yok."),
          lines: broken.map((b) => {
            const s = suggested.get(b.target);
            const open = s && !findRedirect(redirectsThere, s.lang, s.fromPath);
            return {
              title: ltr(c, b.target),
              detail: [
                `${c.w(`On ${pagesCount(c, b.pages)}`, `في ${pagesCount(c, b.pages)}`, `${pagesCount(c, b.pages)} üzerinde`)}${b.from.length ? `: ${b.from.map((f) => ltr(c, pathOf(f))).join(c.lang === "ar" ? "، " : ", ")}` : ""}`,
                s && c.w(`Redirect to ${localePath(s.lang, s.toPath)}`, `تحويل إلى ${address(c, s.lang, s.toPath)}`, `${localePath(s.lang, s.toPath)} adresine yönlendir`),
              ]
                .filter(Boolean)
                .join("\n"),
              status: { label: answered(c, b.status), tone: "bad" as const },
              to: s ? (open ? toSuggestion(s) : { collection: "seo-redirects" }) : undefined,
            };
          }),
        },
        {
          title: c.w("Pages few others link to", "صفحات تشير إليها صفحات قليلة", "Az sayfanın bağlantı verdiği sayfalar"),
          text: [
            partly
              ? c.w("The check read part of the site (see Settings), so this list is left out until it reads every page.", "قرأ الفحص جزءًا من الموقع (راجع الإعدادات)، لذلك لا تظهر هذه القائمة حتى يقرأ كل الصفحات.", "Denetim sitenin bir bölümünü okudu (Ayarlar'a bakın), bu yüzden bu liste her sayfayı okuyana kadar boş bırakılır.")
              : c.w("Search engines find and value a page by the links to it. These pages could use a link from the pages suggested, which share their words.", "تجد محركات البحث الصفحة وتقدّر أهميتها من الروابط التي تشير إليها. تستفيد هذه الصفحات من رابط في الصفحات المقترحة لأنها تشترك معها في الكلمات.", "Arama motorları bir sayfayı ona verilen bağlantılarla bulur ve değerlendirir. Bu sayfalara, ortak kelimeleri olan önerilen sayfalardan bir bağlantı iyi gelir."),
            orphans.length ? null : partly ? c.w("Not checked this time.", "لم تُفحص هذه المرة.", "Bu kez denetlenmedi.") : c.w("Every page has links to it.", "كل صفحة لها روابط تشير إليها.", "Her sayfaya bağlantı var."),
          ]
            .filter(Boolean)
            .join("\n"),
          lines: orphans.map((o) => ({
            title: address(c, o.lang, o.path),
            detail: [
              o.inbound === 0 ? c.w("No page links here", "لا تشير إليها أي صفحة", "Buraya hiçbir sayfa bağlantı vermiyor") : o.inbound === 1 ? c.w("1 page links here", "تشير إليها صفحة واحدة", "Buraya 1 sayfa bağlantı veriyor") : c.w(`${o.inbound} pages link here`, `تشير إليها ${pagesCount(c, o.inbound)}`, `Buraya ${o.inbound} sayfa bağlantı veriyor`),
              ...(o.suggestions.length
                ? o.suggestions.map((s) => c.w(`${localePath(s.lang, s.path)} could link here · shares ${s.shared.join(", ")}`, `يمكن إضافة رابط إليها في ${address(c, s.lang, s.path)} · كلمات مشتركة: ${s.shared.join("، ")}`, `${localePath(s.lang, s.path)} buraya bağlantı verebilir · ortak kelimeler: ${s.shared.join(", ")}`))
                : [c.w("No page shares enough of its words: link it from its section's page.", "لا توجد صفحة تشترك معها في كلمات كافية: أضف رابطًا إليها من صفحة قسمها.", "Yeterince ortak kelimesi olan sayfa yok: kendi bölümünün sayfasından bağlantı verin.")]),
            ].join("\n"),
            status: o.inbound === 0 ? { label: langName(c, o.lang), tone: "bad" } : { label: langName(c, o.lang), tone: "neutral" },
            to: toPage(o.lang, o.path),
          })),
        },
        failed.length
          ? {
              title: c.w("Sitemap pages that answered an error", "صفحات من خريطة الموقع لم تفتح", "Hata yanıtı veren site haritası sayfaları"),
              text: c.w("A page in the sitemap should answer 200. These didn't when the bot read them.", "يجب أن تفتح كل صفحة في خريطة الموقع (200). هذه الصفحات لم تفتح عندما قرأها البرنامج.", "Site haritasındaki bir sayfa 200 yanıtı vermeli. Bot okuduğunda bunlar vermedi."),
              lines: failed.map((f) => ({ title: address(c, f.lang, f.path), detail: langName(c, f.lang), status: { label: answered(c, f.status), tone: "bad" as const }, to: toPage(f.lang, f.path) })),
            }
          : null,
      ]),
    };
  },
};

/** How many pages are in each of Google's bands. */
function bands(c: AdminContent, scored: readonly SeoSpeed[]): Section {
  const of = (rating: string) => scored.filter((r) => rate("score", r.score) === rating).length;
  return {
    title: c.w("Scores", "الدرجات", "Puanlar"),
    chart: {
      kind: "share",
      labels: [c.w("Good (90 and over)", "جيدة (90 فأكثر)", "İyi (90 ve üstü)"), c.w("Needs improvement (50 to 89)", "تحتاج إلى تحسين (50 إلى 89)", "İyileştirilmeli (50 ile 89)"), c.w("Poor (under 50)", "ضعيفة (أقل من 50)", "Kötü (50'nin altı)")],
      series: [{ name: c.w("Pages", "الصفحات", "Sayfalar"), values: [of("good"), of("improve"), of("poor")] }],
    },
  };
}

export const speed: AdminCollection = {
  id: "seo-speed",
  icon: "bolt",
  group: "seo",
  permission: "view",
  change: "seo.manage",
  page: true,
  modern: true,
  label: (c) => c.w("Page speed", "سرعة الصفحات", "Sayfa hızı"),
  picks: (c) => [
    {
      name: "on",
      label: c.w("Measured on", "القياس على", "Ölçüldüğü yer"),
      options: [
        { value: "mobile", label: c.w("Phones", "الهواتف", "Telefonlar") },
        { value: "desktop", label: c.w("Computers", "أجهزة الكمبيوتر", "Bilgisayarlar") },
      ],
      value: "mobile",
    },
  ],
  detail: async (c) => {
    const [all, setting] = await Promise.all([c.store.listSeoSpeed(), seoBotSetting(c.store)]);
    const base = siteUrl();
    const checkable = speedCheckable(base);
    const rows = all.filter((s) => s.strategy === c.picked.on).sort(worstFirst);
    const scored = rows.filter((r) => r.score !== null);
    const average = scored.length ? Math.round(scored.reduce((n, r) => n + r.score!, 0) / scored.length) : null;
    const poor = (metric: "lcp" | "cls") => scored.filter((r) => rate(metric, metric === "lcp" ? shownVitals(r).lcpMs : shownVitals(r).cls) === "poor").length;
    const latest = rows.reduce<Date | null>((at, r) => (!at || r.checkedAt > at ? r.checkedAt : at), null);
    const bad = (n: number): Tone | undefined => (n ? "bad" : scored.length ? "good" : undefined);
    return {
      title: c.w("Page speed", "سرعة الصفحات", "Sayfa hızı"),
      actions: checkable ? [{ id: "check", label: c.w("Check the next pages now", "فحص الصفحات التالية الآن", "Sıradaki sayfaları şimdi denetle") }] : [],
      sections: only<Section>([
        checkable
          ? null
          : note(
              c.w(
                `Google can only check a public https address. This server's address (${base}) isn't one, so the speed checks run on the live site only.`,
                `تستطيع Google فحص روابط https العامة فقط. رابط هذا الخادم (${ltr(c, base)}) ليس منها، لذلك يعمل فحص السرعة على الموقع الفعلي فقط.`,
                `Google yalnızca herkese açık bir https adresini denetleyebilir. Bu sunucunun adresi (${base}) öyle değil, bu yüzden hız denetimleri yalnızca yayındaki sitede çalışır.`,
              ),
              "neutral",
            ),
        {
          title: null,
          tiles: [
            {
              label: c.w("Average score", "متوسط الدرجة", "Ortalama puan"),
              value: average === null ? "-" : count(c, average),
              detail: scored.length ? c.w(`Of ${pagesCount(c, scored.length)} checked; 90 and over is good`, `من ${pagesCount(c, scored.length)} مفحوصة؛ 90 فأكثر جيد`, `Denetlenen ${pagesCount(c, scored.length)}; 90 ve üstü iyidir`) : c.w("After the first checks; 90 and over is good", "بعد أول الفحوص؛ 90 فأكثر جيد", "İlk denetimlerden sonra; 90 ve üstü iyidir"),
              tone: average === null ? undefined : average >= 90 ? "good" : average < 50 ? "bad" : undefined,
            },
            { label: c.w("Slow to show", "بطيئة الظهور", "Geç görünen"), value: count(c, poor("lcp")), detail: c.w("LCP over 4 seconds", "LCP أكثر من 4 ثوانٍ", "LCP 4 saniyenin üstünde"), tone: bad(poor("lcp")) },
            { label: c.w("Jumpy layout", "تتحرك أثناء التحميل", "Zıplayan düzen"), value: count(c, poor("cls")), detail: c.w("CLS over 0.25", "CLS أكثر من 0.25", "CLS 0,25'in üstünde"), tone: bad(poor("cls")) },
            { label: c.w("Last check", "آخر فحص", "Son denetim"), value: latest ? day(c, latest)! : "-", detail: c.w(`${setting.speedPages} pages a run, each again after a week`, `عدد الصفحات في كل تشغيل: ${setting.speedPages}، ويُعاد فحص كل صفحة بعد أسبوع`, `Çalışma başına ${setting.speedPages} sayfa, her biri bir hafta sonra yeniden`) },
          ],
        },
        scored.length ? bands(c, scored) : null,
        rows.length
          ? {
              title: c.w("Pages, the slowest first", "الصفحات، الأبطأ أولًا", "Sayfalar, en yavaş önce"),
              text: c.w("LCP: when the main content shows. CLS: how much the page jumps while loading. INP: how fast it answers a tap (real visits only).", "LCP: متى يظهر المحتوى الرئيسي. CLS: مقدار تحرك الصفحة أثناء التحميل. INP: سرعة الاستجابة للمس (من الزيارات الحقيقية فقط).", "LCP: ana içeriğin göründüğü an. CLS: yüklenirken sayfanın ne kadar kaydığı. INP: dokunmaya ne kadar hızlı yanıt verdiği (yalnızca gerçek ziyaretler)."),
              lines: rows.map((r): Line => {
                const v = vitalsOf(c, r);
                return {
                  title: address(c, r.lang, r.path),
                  detail: [
                    joined(c, [langName(c, r.lang), r.error ? botSaid(c, r.error) : v.from, day(c, r.checkedAt)]),
                    // Every row has its figures on the website, a failed check's as dashes.
                    joined(c, [`LCP ${mark(v.lcp)}`, `CLS ${mark(v.cls)}`, `INP ${mark(v.inp)}`]),
                  ].join("\n"),
                  amount: r.error || r.score === null ? "-" : count(c, r.score),
                  status: r.error ? { label: c.w("Not checked", "لم يكتمل الفحص", "Denetlenemedi"), tone: "bad" } : scoreStatus(c, r.score),
                  to: toPage(r.lang, r.path),
                };
              }),
            }
          : note(
              setting.speedPages > 0
                ? c.w("No speed checks yet. The bot checks a few pages with Google PageSpeed Insights on each run, the home pages first.", "لا توجد فحوص سرعة بعد. يفحص البرنامج بعض الصفحات عبر PageSpeed Insights من Google في كل تشغيل، بدءًا بالصفحات الرئيسية.", "Henüz hız denetimi yok. Bot her çalışmasında birkaç sayfayı Google PageSpeed Insights ile denetler, önce ana sayfaları.")
                : c.w("No speed checks yet. Speed checks are off: set how many pages a run checks in Settings.", "لا توجد فحوص سرعة. الفحص متوقف: حدد عدد الصفحات في الإعدادات.", "Henüz hız denetimi yok. Hız denetimleri kapalı: bir çalışmanın kaç sayfa denetleyeceğini Ayarlar'da belirleyin."),
            ),
        plain(
          null,
          c.w(
            "From Google PageSpeed Insights, which works without a key. For a larger daily quota, set PAGESPEED_API_KEY on Netlify (optional). INP needs real visits, so a page without enough of them shows none.",
            "البيانات من PageSpeed Insights من Google، وتعمل بدون مفتاح. لحد يومي أكبر أضف PAGESPEED_API_KEY في Netlify (اختياري). يحتاج INP إلى زيارات حقيقية، لذلك لا يظهر للصفحات قليلة الزيارات.",
            "Google PageSpeed Insights'tan; anahtarsız çalışır. Daha yüksek günlük kota için Netlify'da PAGESPEED_API_KEY ayarlayın (isteğe bağlı). INP gerçek ziyaretler ister, bu yüzden yeterince ziyareti olmayan sayfa göstermez.",
          ),
        ),
      ]),
    };
  },
  acts: { check: { action: noted(checkSpeedNowAction) } },
};

/** A figure with a mark when it is outside Google's good band. */
const mark = (v: { value: string; rating: "good" | "improve" | "poor" | null }) => `${v.value}${v.rating && ratingTone(v.rating) !== "good" ? " ⚠" : ""}`;
