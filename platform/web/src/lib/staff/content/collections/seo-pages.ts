import { checkSpeedNowAction, pageLockAction, pageSwitchAction, releasePageAction, savePageTextsAction } from "@/app/actions/admin-seo-pages";
import { ISSUE_FILTERS, matchesIssues, matchesState, pagesData, STATES, type IssueFilter, type PageRow, type State } from "@/app/admin/seo/data";
import type { Lang } from "@/i18n/config";
import { localePath } from "@/i18n/paths";
import type { FormState } from "../../../forms";
import { count, day, dayTime, fact, field, joined } from "../../../owner/content/build";
import type { Action, Detail, Fact, Line, Section, Tone } from "../../../owner/content/types";
import { siteUrl } from "../../../seo";
import { FIXABLE } from "../../../seo-bot/audit";
import { drawsOwnShareImage, hasOwnText } from "../../../seo-bot/fields";
import { ORPHAN_MAX_INBOUND } from "../../../seo-bot/links";
import { cleanImage, MAX_DESCRIPTION, MAX_FOCUS, MAX_IMAGE, MAX_TITLE } from "../../../seo-bot/manual";
import { pageFacts, pageKind } from "../../../seo-bot/pages";
import { breadcrumbOf, estimateWidth, fitWidth, SERP_LIMITS } from "../../../seo-bot/serp";
import { focusChecks, SEO_KINDS } from "../../../seo-bot/site-template";
import { rate, shownVitals, speedCheckable } from "../../../seo-bot/speed";
import { DESC_MAX, DESC_MIN, squash, textLength, TITLE_MAX, TITLE_MIN } from "../../../seo-bot/text";
import type { SeoOverride, SeoPageFacts, SeoSpeed } from "../../../seo-bot/types";
import { word, type Words } from "../build";
import type { AdminCollection, AdminContent } from "../types";
import { scoreStatus } from "./seo-overview";
import { address, allOf, botSaid, isLang, ISSUES, kindName, langName, langOptions, langPick, letters, ltr, note, noted, once, only, pageId, pageOfId, pagesCount, pickedLang, place, ratingTone, toPage } from "./seo-kit";
import { changeLine } from "./seo-changes";

/** 326 Admin › SEO › Pages: every page of the sitemap in each language, and a page's texts with their preview, its lock, indexing, issues, speed, links, searches and history. */

const ISSUE_WORDS: Record<IssueFilter, readonly [string, string, string]> = {
  any: [ISSUE_FILTERS.any, "بها مشكلات", "Sorunlu olanlar"],
  fixable: [ISSUE_FILTERS.fixable, "يستطيع البرنامج إصلاحها", "Botun düzeltebildikleri"],
  team: [ISSUE_FILTERS.team, "للفريق", "Ekip için olanlar"],
  none: [ISSUE_FILTERS.none, "بدون مشكلات", "Sorunsuz olanlar"],
};
const STATE_WORDS: Record<State, readonly [string, string, string]> = {
  edited: [STATES.edited, "لها نص خاص", "Metni ayarlananlar"],
  team: [STATES.team, "نص الفريق", "Ekibin metni"],
  locked: [STATES.locked, "مقفلة", "Kilitli"],
  hidden: [STATES.hidden, "مخفية عن البحث", "Aramadan gizli"],
  unlisted: [STATES.unlisted, "خارج خريطة الموقع", "Site haritası dışında"],
};
const any = (c: AdminContent) => ({ value: "", label: c.w("Any", "الكل", "Tümü") });
const options = (c: AdminContent, words: Words) => [any(c), ...Object.keys(words).map((value) => ({ value, label: word(c, words, value) }))];

/** How its texts came to be: the team's, the bot's or its own. */
const source = (c: AdminContent, o: SeoOverride | null) => (!hasOwnText(o) ? null : o?.source === "team" ? c.w("Team's texts", "نصوص الفريق", "Ekibin metinleri") : c.w("Bot's texts", "نصوص البرنامج", "Botun metinleri"));
const locked = (c: AdminContent) => c.w("Locked", "مقفلة", "Kilitli");
const hidden = (c: AdminContent) => c.w("Hidden from search", "مخفية عن البحث", "Aramadan gizli");
const unlisted = (c: AdminContent) => c.w("Out of the sitemap", "خارج خريطة الموقع", "Site haritası dışında");
const length = (c: AdminContent, label: string, n: number, min: number, max: number) => `${label}: ${count(c, n)}${n < min || n > max ? " ⚠" : ""}`;

function rowOf(c: AdminContent, r: PageRow) {
  const o = r.override;
  const score = r.mobile?.score ?? null;
  return {
    id: pageId(r.lang, r.path),
    title: address(c, r.lang, r.path),
    subtitle: r.known ? r.title || c.w("(no title)", "(بدون عنوان)", "(başlık yok)") : c.w("Read on the bot's first run", "تُقرأ في أول تشغيل للبرنامج", "Botun ilk çalışmasında okunur"),
    status: r.issues.length
      ? { label: c.w(`${r.issues.length} ${r.issues.length === 1 ? "issue" : "issues"}`, `المشكلات: ${r.issues.length}`, `${r.issues.length} sorun`), tone: r.issues.some((i) => FIXABLE.has(i.type)) ? ("warn" as const) : ("neutral" as const) }
      : r.known
        ? { label: c.w("Fine", "سليمة", "Sorunsuz"), tone: "good" as const }
        : null,
    meta: [
      langName(c, r.lang),
      kindName(c, r.kind),
      o?.locked && locked(c),
      o?.noindex ? hidden(c) : o?.noSitemap ? unlisted(c) : null,
      source(c, o),
      r.known && length(c, c.w("Title", "العنوان", "Başlık"), textLength(r.title), TITLE_MIN, TITLE_MAX),
      r.known && length(c, c.w("Description", "الوصف", "Açıklama"), textLength(r.description), DESC_MIN, DESC_MAX),
      score !== null && c.w(`Phones ${count(c, score)}`, `الهواتف ${count(c, score)}`, `Telefon ${count(c, score)}`),
    ],
    words: [r.path, localePath(r.lang, r.path), r.description, ...r.issues.map((i) => word(c, ISSUES, i.type))],
  };
}

interface Texts {
  title: string;
  description: string;
  image: string;
  focus: string;
}
type Built = Pick<SeoPageFacts, "builtInTitle" | "builtInDescription" | "h1" | "summary"> | null;

/** A page in its language, built now with its own texts. */
const urlOf = (lang: Lang, path: string) => `${siteUrl()}${localePath(lang, path) === "/" ? "" : localePath(lang, path)}`;
const builtOf = (c: AdminContent, page: { lang: Lang; path: string }) => pageFacts(c.store, { ...page, url: urlOf(page.lang, page.path), priority: 0.5 }, c.now).catch(() => null);

/** Letters and width against Google's limits, as the editor's meter bands them. */
function meter(c: AdminContent, label: string, text: string, best: [number, number], font: string, limit: number): Fact {
  const n = textLength(squash(text));
  const width = estimateWidth(squash(text), font);
  const tone: Tone = !n ? "warn" : width > limit || n > best[1] + 10 || n < best[0] - 10 ? "bad" : width > limit * 0.97 || n > best[1] || n < best[0] ? "warn" : "good";
  const px = count(c, Math.round(width));
  return {
    label,
    tone,
    value: joined(c, [
      c.w(`${letters(c, n)}, best ${best[0]} to ${best[1]}`, `${letters(c, n)}، الأفضل من ${best[0]} إلى ${best[1]}`, `${letters(c, n)}, en iyisi ${best[0]} ile ${best[1]}`),
      c.w(`about ${px} of ${limit} px`, `العرض نحو ${px} من ${limit} بكسل`, `yaklaşık ${px} / ${limit} piksel`),
      width > limit && c.w("Google cuts it", "ستقصّه Google", "Google keser"),
    ]),
  };
}

/** The page with these texts as Google shows it (computer and phone), when it's shared, and where it says its focus keyword. */
export function previewOf(c: AdminContent, page: { lang: Lang; path: string }, texts: Texts, built: Built): Section[] {
  const title = texts.title.trim() || built?.builtInTitle || "";
  const description = texts.description.trim() || built?.builtInDescription || "";
  const crumb = breadcrumbOf(urlOf(page.lang, page.path));
  const where = ltr(c, [`https://${crumb.site}`, ...crumb.trail].join(" › "));
  const { desktop, mobile } = SERP_LIMITS;
  const own = drawsOwnShareImage(page.path);
  const image = cleanImage(texts.image);
  const picture = !own && image && image !== "invalid" ? (image.startsWith("/") ? `${siteUrl()}${image}` : image) : null;
  const checks = focusChecks(texts.focus, { title, description, path: page.path, h1: built?.h1, summary: built?.summary }, page.lang);
  const none = c.w("(none)", "(لا يوجد)", "(yok)");
  return only<Section>([
    {
      title: c.w("In Google's results", "في نتائج Google", "Google sonuçlarında"),
      lines: [
        { title: fitWidth(title, desktop.titleFont, desktop.titlePx).text || none, detail: `${where}\n${fitWidth(description, desktop.descriptionFont, desktop.descriptionPx).text}`, status: { label: c.w("Computer", "الكمبيوتر", "Bilgisayar"), tone: "neutral" } },
        { title: title || none, detail: `${where}\n${fitWidth(description, mobile.descriptionFont, mobile.descriptionPx).text}`, status: { label: c.w("Phone", "الهاتف", "Telefon"), tone: "neutral" } },
      ],
      facts: [
        meter(c, c.w("Title on a computer", "العنوان على الكمبيوتر", "Bilgisayarda başlık"), title, [TITLE_MIN, TITLE_MAX], desktop.titleFont, desktop.titlePx),
        meter(c, c.w("Title on a phone", "العنوان على الهاتف", "Telefonda başlık"), title, [TITLE_MIN, TITLE_MAX], mobile.titleFont, mobile.titlePx),
        meter(c, c.w("Description on a computer", "الوصف على الكمبيوتر", "Bilgisayarda açıklama"), description, [DESC_MIN, DESC_MAX], desktop.descriptionFont, desktop.descriptionPx),
        meter(c, c.w("Description on a phone", "الوصف على الهاتف", "Telefonda açıklama"), description, [DESC_MIN, DESC_MAX], mobile.descriptionFont, mobile.descriptionPx),
      ],
    },
    {
      title: c.w("When shared", "عند المشاركة", "Paylaşıldığında"),
      images: [picture],
      lines: [{ title: title || none, detail: `${crumb.site}\n${description}` }],
      facts: [fact(c.w("Share image", "صورة المشاركة", "Paylaşım görseli"), own ? c.w("The page's own share image", "صورة المشاركة الخاصة بالصفحة", "Sayfanın kendi paylaşım görseli") : picture ? texts.image.trim() : c.w("The site's usual image", "صورة الموقع المعتادة", "Sitenin her zamanki görseli"))],
    },
    checks.length
      ? {
          title: c.w("Focus keyword checks", "فحص الكلمة الأساسية", "Odak anahtar kelime denetimleri"),
          lines: checks.map((x): Line => ({
            title: botSaid(c, x.label),
            detail: x.pass === true ? null : botSaid(c, x.hint),
            status: x.pass === null ? { label: c.w("Can't be checked", "لا يمكن فحصه", "Denetlenemiyor"), tone: "neutral" } : x.pass ? { label: c.w("Yes", "نعم", "Evet"), tone: "good" } : { label: c.w("No", "لا", "Hayır"), tone: "bad" },
          })),
        }
      : null,
  ]);
}

const seconds = (c: AdminContent, ms: number | null) => (ms === null ? "-" : c.w(`${place(c, ms / 1000)} s`, `${place(c, ms / 1000)} ثانية`, `${place(c, ms / 1000)} sn`));
const millis = (c: AdminContent, ms: number | null) => (ms === null ? "-" : c.w(`${count(c, ms)} ms`, `${count(c, ms)} مللي ثانية`, `${count(c, ms)} ms`));
const shift = (cls: number | null) => (cls === null ? "-" : cls.toFixed(2));
/** LCP, CLS and INP as they're written, with Google's band of each. */
export function vitalsOf(c: AdminContent, row: SeoSpeed) {
  const v = shownVitals(row);
  return {
    field: v.field,
    from: v.field
      ? row.fieldSource === "origin"
        ? c.w("Real visits (the whole site's)", "زيارات حقيقية (للموقع كله)", "Gerçek ziyaretler (tüm sitenin)")
        : c.w("Real visits", "زيارات حقيقية", "Gerçek ziyaretler")
      : c.w("Lab test", "اختبار معملي", "Laboratuvar testi"),
    lcp: { value: seconds(c, v.lcpMs), rating: rate("lcp", v.lcpMs) },
    cls: { value: shift(v.cls), rating: rate("cls", v.cls) },
    inp: { value: millis(c, v.inpMs), rating: rate("inp", v.inpMs) },
  };
}

function speedSection(c: AdminContent, label: string, row: SeoSpeed | null): Section {
  if (!row) return { title: label, text: c.w("Not checked yet", "لم تُفحص بعد", "Henüz denetlenmedi") };
  const v = row.error ? null : vitalsOf(c, row);
  return {
    title: label,
    text: row.error ? botSaid(c, row.error) : null,
    tiles: v
      ? [
          { label: c.w("Score", "الدرجة", "Puan"), value: row.score === null ? "-" : count(c, row.score), detail: scoreStatus(c, row.score)?.label, tone: ratingTone(rate("score", row.score)) },
          { label: "LCP", value: v.lcp.value, detail: c.w("When the main content shows", "متى يظهر المحتوى الرئيسي", "Ana içeriğin göründüğü an"), tone: ratingTone(v.lcp.rating) },
          { label: "CLS", value: v.cls.value, detail: c.w("How much the page jumps", "مقدار تحرك الصفحة أثناء التحميل", "Sayfanın ne kadar kaydığı"), tone: ratingTone(v.cls.rating) },
          { label: "INP", value: v.inp.value, detail: c.w("How fast it answers a tap (from real visits only)", "سرعة الاستجابة للمس (من الزيارات الحقيقية فقط)", "Dokunmaya ne kadar hızlı yanıt verdiği (yalnızca gerçek ziyaretlerden)"), tone: ratingTone(v.inp.rating) },
        ]
      : [],
    facts: [fact(c.w("Checked", "تاريخ الفحص", "Denetlendi"), joined(c, [day(c, row.checkedAt), v?.from]))],
  };
}

async function detail(c: AdminContent, id: string): Promise<Detail | null> {
  const page = pageOfId(id);
  if (!page) return null;
  const { path, lang } = page;
  const { store } = c;
  const url = urlOf(lang, path);
  const [override, built, auditRun, keywordRun, linksRun, speed, history] = await Promise.all([
    store.getSeoOverride(path, lang),
    builtOf(c, page),
    store.latestSeoRunWith("audit"),
    store.latestSeoRunWith("keywords"),
    store.latestSeoRunWith("links"),
    store.listSeoSpeed(),
    store.listSeoChanges({ path, lang, offset: 0, limit: 30 }),
  ]);
  const audit = auditRun?.audit ?? null;
  const issues = (audit?.issues ?? []).filter((i) => i.path === path && i.lang === lang);
  const speedOn = (strategy: SeoSpeed["strategy"]) => speed.find((s) => s.path === path && s.lang === lang && s.strategy === strategy) ?? null;
  const links = linksRun?.links ?? null;
  const inbound = links ? (links.inbound[`${lang}:${path}`] ?? 0) : null;
  const orphan = links?.orphans.find((o) => o.path === path && o.lang === lang) ?? null;
  const brokenHere = links?.broken.filter((b) => b.from.includes(url)) ?? [];
  const searches = (keywordRun?.keywords?.gsc ?? [])
    .filter((r) => r.path === path && r.lang === lang)
    .sort((a, b) => b.clicks - a.clicks || b.impressions - a.impressions)
    .slice(0, 8);
  const team = override?.source === "team" && hasOwnText(override);
  const isLocked = Boolean(override?.locked);
  const isHidden = Boolean(override?.noindex);
  const out = Boolean(override?.noSitemap);
  const texts: Texts = { title: override?.title ?? "", description: override?.description ?? "", image: override?.ogImage ?? "", focus: override?.focusKeyword ?? "" };
  const hide: Action = {
    id: "hide",
    label: c.w("Hide from search", "إخفاء عن البحث", "Aramadan gizle"),
    tone: "danger",
    // The home page is hidden only with a ticked yes.
    ...(path === "/"
      ? { fields: [field.switch("confirm", c.w("I confirm: this is the home page", "أؤكد: هذه هي الصفحة الرئيسية", "Onaylıyorum: bu ana sayfa"), { required: true, hint: c.w("Hiding it takes the site's main page out of Google. Tick to confirm.", "إخفاؤها يزيل الصفحة الأساسية للموقع من Google. فعّل هذا للتأكيد.", "Gizlemek sitenin ana sayfasını Google'dan çıkarır. Onaylamak için işaretleyin.") })] }
      : { confirm: c.w("The page tells search engines not to list it, and leaves the sitemap.", "ستطلب الصفحة من محركات البحث عدم عرضها، وستخرج من خريطة الموقع.", "Sayfa arama motorlarına kendisini listelememelerini söyler ve site haritasından çıkar.") }),
  };
  return {
    title: address(c, lang, path),
    subtitle: joined(c, [langName(c, lang), kindName(c, pageKind(path)), isLocked && locked(c), isHidden && hidden(c), out && unlisted(c), source(c, override)]),
    status: isHidden ? { label: hidden(c), tone: "bad" } : isLocked ? { label: locked(c), tone: "info" } : null,
    link: url,
    canEdit: false,
    children: [
      { collection: "seo-page-texts", label: c.w("Change the texts", "تعديل النصوص", "Metinleri değiştir"), detail: c.w("Title, description, share image and focus keyword", "العنوان والوصف وصورة المشاركة والكلمة الأساسية", "Başlık, açıklama, paylaşım görseli ve odak anahtar kelime") },
      ...langOptions(c)
        .filter((o) => o.value !== lang)
        .map((o) => ({ collection: "seo-pages", label: c.w(`The ${o.label} page`, `الصفحة ${o.label}`, `${o.label} sayfa`), to: { collection: "seo-pages", item: pageId(isLang(o.value) ? o.value : lang, path) } })),
    ],
    sections: only<Section>([
      built ? null : note(c.w("This page doesn't answer right now (it may have been removed), so its own texts can't be read. What's set for it still shows below.", "هذه الصفحة لا ترد الآن (ربما حُذفت)، لذلك لا يمكن قراءة نصوصها الأصلية. ما تم ضبطه لها يظهر بالأسفل.", "Bu sayfa şu anda yanıt vermiyor (kaldırılmış olabilir), bu yüzden kendi metinleri okunamıyor. Onun için ayarlananlar yine aşağıda görünür."), "warn"),
      {
        title: c.w("Title, description, share image and focus keyword", "العنوان والوصف وصورة المشاركة والكلمة الأساسية", "Başlık, açıklama, paylaşım görseli ve odak anahtar kelime"),
        text: isLocked
          ? c.w("The page is locked: the bot never changes it. The team still can.", "الصفحة مقفلة: لا يغيّرها البرنامج أبدًا، ويستطيع الفريق تعديلها.", "Sayfa kilitli: bot onu asla değiştirmez. Ekip yine değiştirebilir.")
          : team
            ? c.w("These are the team's texts: the bot leaves them as they are.", "هذه نصوص الفريق: يتركها البرنامج كما هي.", "Bunlar ekibin metinleri: bot olduğu gibi bırakır.")
            : c.w("The bot may improve these on its runs, unless they're saved here or the page is locked.", "قد يحسّن البرنامج هذه النصوص عند تشغيله، إلا إذا حفظتها هنا أو قفلت الصفحة.", "Burada kaydedilmedikçe ya da sayfa kilitlenmedikçe bot çalışmalarında bunları iyileştirebilir."),
        facts: [
          fact(c.w("Title", "العنوان", "Başlık"), texts.title || built?.builtInTitle),
          fact(c.w("Description", "الوصف", "Açıklama"), texts.description || built?.builtInDescription),
          fact(c.w("Share image", "صورة المشاركة", "Paylaşım görseli"), texts.image),
          fact(c.w("Focus keyword", "الكلمة الأساسية", "Odak anahtar kelime"), texts.focus),
        ],
      },
      ...previewOf(c, page, texts, built),
      {
        title: c.w("Lock", "القفل", "Kilit"),
        text: isLocked ? c.w("Locked: the bot never changes this page, whatever it finds.", "مقفلة: لا يغيّر البرنامج هذه الصفحة مهما وجد فيها.", "Kilitli: bot ne bulursa bulsun bu sayfayı değiştirmez.") : c.w("The bot may fix this page's texts on its runs.", "يستطيع البرنامج إصلاح نصوص هذه الصفحة عند تشغيله.", "Bot çalışmalarında bu sayfanın metinlerini düzeltebilir."),
        actions: [isLocked ? { id: "unlock", label: c.w("Unlock", "فتح القفل", "Kilidi aç") } : { id: "lock", label: c.w("Lock the page", "قفل الصفحة", "Sayfayı kilitle") }],
      },
      team
        ? {
            title: c.w("Team's texts", "نصوص الفريق", "Ekibin metinleri"),
            text: c.w("The bot leaves these texts as they are. Give them back and it may improve them again (they stay until it does).", "يترك البرنامج هذه النصوص كما هي. إذا أعدتها إليه فقد يحسّنها من جديد، وتبقى كما هي حتى ذلك الحين.", "Bot bu metinleri olduğu gibi bırakır. Ona geri verirseniz yeniden iyileştirebilir (o zamana kadar kalırlar)."),
            actions: [{ id: "release", label: c.w("Give back to the bot", "إعادتها إلى البرنامج", "Bota geri ver") }],
          }
        : null,
      {
        title: c.w("Search engines", "محركات البحث", "Arama motorları"),
        text: isHidden
          ? c.w("Hidden: the page tells search engines not to list it (noindex). It's out of the sitemap too.", "مخفية: تطلب الصفحة من محركات البحث عدم عرضها (noindex)، وهي خارج خريطة الموقع أيضًا.", "Gizli: sayfa arama motorlarına kendisini listelememelerini söyler (noindex). Site haritasının da dışında.")
          : c.w("Search engines may list this page.", "يمكن لمحركات البحث عرض هذه الصفحة.", "Arama motorları bu sayfayı listeleyebilir."),
        actions: [isHidden ? { id: "show", label: c.w("Show in search again", "إظهارها في البحث من جديد", "Aramada yeniden göster") } : hide],
      },
      {
        title: c.w("Sitemap", "خريطة الموقع", "Site haritası"),
        text: isHidden
          ? c.w("Left out, as the page is hidden from search.", "خارج الخريطة لأن الصفحة مخفية عن البحث.", "Sayfa aramadan gizli olduğu için dışarıda.")
          : out
            ? c.w("Left out of the sitemap. Search engines may still find the page through links.", "خارج خريطة الموقع. ما زالت محركات البحث تستطيع الوصول إليها عبر الروابط.", "Site haritası dışında. Arama motorları sayfayı bağlantılardan yine bulabilir.")
            : c.w("Listed in the sitemap search engines read.", "موجودة في خريطة الموقع التي تقرؤها محركات البحث.", "Arama motorlarının okuduğu site haritasında."),
        actions: [isHidden ? null : out ? { id: "list", label: c.w("Put back in the sitemap", "إعادتها إلى خريطة الموقع", "Site haritasına geri koy") } : { id: "unlist", label: c.w("Remove from the sitemap", "إزالتها من خريطة الموقع", "Site haritasından çıkar") }],
      },
      {
        title: c.w("Issues", "المشكلات", "Sorunlar"),
        text: !audit
          ? c.w("Show after the bot's first run.", "تظهر بعد أول تشغيل للبرنامج.", "Botun ilk çalışmasından sonra görünür.")
          : joined(c, [c.w(`From the audit of ${dayTime(c, audit.at)}.`, `من فحص ${dayTime(c, audit.at)}.`, `${dayTime(c, audit.at)} denetiminden.`), issues.length ? null : c.w("No issues on the last audit.", "لا توجد مشكلات في آخر فحص.", "Son denetimde sorun yok.")]),
        lines: [
          ...issues.map((i): Line => ({
            title: word(c, ISSUES, i.type),
            detail: botSaid(c, i.detail),
            status: !FIXABLE.has(i.type)
              ? { label: c.w("For the team", "للفريق", "Ekip için"), tone: "bad" }
              : isLocked || team
                ? { label: c.w("Yours to fix (the bot leaves this page)", "إصلاحها عليك (البرنامج لا يغيّر هذه الصفحة)", "Düzeltmek size kalıyor (bot bu sayfaya dokunmaz)"), tone: "warn" }
                : { label: c.w("The bot can fix it", "يستطيع البرنامج إصلاحها", "Bot düzeltebilir"), tone: "warn" },
          })),
          { title: c.w("The audit", "الفحص الكامل", "Denetim"), to: { collection: "seo-audit" } },
        ],
      },
      {
        title: c.w("Speed", "السرعة", "Hız"),
        text: c.w("Core Web Vitals from Google's PageSpeed Insights. Real visits when Google has them, else a lab test.", "مؤشرات السرعة من PageSpeed Insights من Google: من زيارات حقيقية إذا توفرت لدى Google، وإلا فمن اختبار معملي.", "Google PageSpeed Insights'tan Core Web Vitals. Google'da varsa gerçek ziyaretlerden, yoksa laboratuvar testinden."),
        actions: [speedCheckable(siteUrl()) ? { id: "speed", label: c.w("Check now", "فحص الآن", "Şimdi denetle") } : null],
      },
      speedSection(c, c.w("Phone", "الهاتف", "Telefon"), speedOn("mobile")),
      speedSection(c, c.w("Computer", "الكمبيوتر", "Bilgisayar"), speedOn("desktop")),
      {
        title: c.w("Links", "الروابط", "Bağlantılar"),
        text: links ? c.w(`From the link check of ${dayTime(c, links.at)}.`, `من فحص الروابط ${dayTime(c, links.at)}.`, `${dayTime(c, links.at)} bağlantı denetiminden.`) : c.w("Show after the bot's first link check.", "تظهر بعد أول فحص للروابط.", "Botun ilk bağlantı denetiminden sonra görünür."),
        facts: [
          inbound === null
            ? null
            : {
                label: c.w("Our pages that link here", "صفحاتنا التي تشير إليها", "Buraya bağlantı veren sayfalarımız"),
                value: joined(c, [pagesCount(c, inbound), inbound <= ORPHAN_MAX_INBOUND && c.w("few: search engines may miss it", "عدد قليل: قد لا تجدها محركات البحث", "az: arama motorları gözden kaçırabilir")]),
                ...(inbound <= ORPHAN_MAX_INBOUND ? { tone: "warn" as const } : {}),
              },
          links && !brokenHere.length ? fact(c.w("Broken links", "الروابط المعطلة", "Kırık bağlantılar"), c.w("No broken links on this page.", "لا توجد روابط معطلة في هذه الصفحة.", "Bu sayfada kırık bağlantı yok.")) : null,
        ],
        lines: [{ title: c.w("All links", "كل الروابط", "Tüm bağlantılar"), to: { collection: "seo-links" } }],
      },
      orphan?.suggestions.length
        ? {
            title: c.w("Pages that could link here", "صفحات يمكن أن تشير إليها", "Buraya bağlantı verebilecek sayfalar"),
            lines: orphan.suggestions.map((s) => ({ title: address(c, s.lang, s.path), detail: c.w(`shares ${s.shared.join(", ")}`, `كلمات مشتركة: ${s.shared.join("، ")}`, `ortak kelimeler: ${s.shared.join(", ")}`), to: toPage(s.lang, s.path) })),
          }
        : null,
      brokenHere.length
        ? {
            title: c.w("Broken links on this page", "روابط معطلة في هذه الصفحة", "Bu sayfadaki kırık bağlantılar"),
            lines: brokenHere.map((b) => ({ title: ltr(c, b.target), status: { label: b.status ? String(b.status) : c.w("no answer", "لا رد", "yanıt yok"), tone: "bad" as const } })),
          }
        : null,
      searches.length
        ? {
            title: c.w("What people search to find it", "ما الذي يبحث عنه الناس للوصول إليها", "Bulmak için neler aranıyor"),
            text: c.w("Search Console, the last 28 days.", "من Search Console، آخر 28 يومًا.", "Search Console, son 28 gün."),
            table: {
              columns: [
                { label: c.w("Search", "البحث", "Arama") },
                { label: c.w("Clicks", "النقرات", "Tıklama"), number: true },
                { label: c.w("Shown", "مرات الظهور", "Gösterim"), number: true },
                { label: c.w("Position", "الترتيب", "Sıra"), number: true },
              ],
              rows: searches.map((r) => ({ cells: [r.query, count(c, r.clicks), count(c, r.impressions), place(c, r.position)] })),
            },
            lines: [{ title: c.w("Rankings", "الترتيب في البحث", "Sıralamalar"), to: { collection: "seo-rankings" } }],
          }
        : null,
      {
        title: c.w("History", "السجل", "Geçmiş"),
        text: history.items.length
          ? c.w("Every change to this page, by the bot and the team, newest first. Open one to undo it.", "كل تغيير في هذه الصفحة من البرنامج أو الفريق، الأحدث أولًا. افتح أي تغيير للتراجع عنه.", "Bu sayfadaki her değişiklik, botun ve ekibin, en yenisi üstte. Geri almak için birini açın.")
          : c.w("No changes to this page yet.", "لا توجد تغييرات في هذه الصفحة بعد.", "Bu sayfada henüz değişiklik yok."),
        lines: history.items.map((x) => changeLine(c, x)),
      },
    ]),
  };
}

/** The page's forms name it by its address and language. */
const of = (form: FormData, id: string, more: Record<string, string> = {}) => {
  const page = pageOfId(id);
  for (const [name, value] of Object.entries({ path: page?.path ?? "", lang: page?.lang ?? "", ...more })) form.set(name, value);
};

/** Whether a page is among those chosen above the list. */
function isShown(c: AdminContent, r: PageRow): boolean {
  const lang = pickedLang(c);
  const { kind, issues, state } = c.picked;
  return (!lang || r.lang === lang) && (!kind || r.kind === kind) && (!issues || matchesIssues(r, issues as IssueFilter)) && (!state || matchesState(r, state as State));
}

export const pages: AdminCollection = {
  id: "seo-pages",
  icon: "web",
  group: "seo",
  permission: "view",
  change: "seo.manage",
  modern: true,
  label: (c) => c.w("SEO pages", "صفحات الموقع", "SEO sayfaları"),
  empty: (c) => c.w("No pages here. Try other filters, or clear them.", "لا توجد صفحات هنا. جرّب خيارات أخرى أو امسحها.", "Burada sayfa yok. Başka filtreler deneyin ya da temizleyin."),
  picks: (c) => [
    langPick(c),
    { name: "kind", label: c.w("Kind", "النوع", "Tür"), options: [allOf(c), ...SEO_KINDS.map((value) => ({ value, label: kindName(c, value) }))], value: "" },
    { name: "issues", label: c.w("Issues", "المشكلات", "Sorunlar"), options: options(c, ISSUE_WORDS), value: "" },
    { name: "state", label: c.w("State", "الحالة", "Durum"), options: options(c, STATE_WORDS), value: "" },
  ],
  head: async (c) => {
    const { rows, run } = await once(c, "pages", () => pagesData(c.store));
    const shown = rows.filter((r) => isShown(c, r)).length;
    return [
      {
        title: null,
        text: joined(c, [
          shown === rows.length ? pagesCount(c, rows.length) : c.w(`${shown} of ${pagesCount(c, rows.length)}`, `${shown} من ${pagesCount(c, rows.length)}`, `${pagesCount(c, rows.length)} içinden ${shown}`),
          run?.audit ? null : c.w("no audit yet: titles and issues show after the bot's first run", "لا يوجد فحص بعد: تظهر العناوين والمشكلات بعد أول تشغيل للبرنامج", "henüz denetim yok: başlıklar ve sorunlar botun ilk çalışmasından sonra görünür"),
        ]),
      },
    ];
  },
  list: async (c) => (await once(c, "pages", () => pagesData(c.store))).rows.filter((r) => isShown(c, r)).map((r) => rowOf(c, r)),
  detail,
  acts: {
    lock: { action: noted(pageLockAction), data: (_c, id, _v, form) => of(form, id, { locked: "1" }) },
    unlock: { action: noted(pageLockAction), data: (_c, id, _v, form) => of(form, id, { locked: "0" }) },
    release: { action: noted(releasePageAction), data: (_c, id, _v, form) => of(form, id) },
    hide: { action: noted(pageSwitchAction, { page_home_confirm: "confirm" }), data: (_c, id, values, form) => of(form, id, { field: "noindex", on: "1", confirm: values.confirm === "on" ? "home" : "" }) },
    show: { action: noted(pageSwitchAction), data: (_c, id, _v, form) => of(form, id, { field: "noindex", on: "0" }) },
    unlist: { action: noted(pageSwitchAction), data: (_c, id, _v, form) => of(form, id, { field: "sitemap", on: "1" }) },
    list: { action: noted(pageSwitchAction), data: (_c, id, _v, form) => of(form, id, { field: "sitemap", on: "0" }) },
    speed: { action: noted(checkSpeedNowAction), data: (_c, id, _v, form) => of(form, id) },
  },
};

/** The preview as typed: nothing is saved, the texts only come back. */
const asTyped = async (data: FormData): Promise<FormState> => ({ ok: true, values: Object.fromEntries(["title", "description", "image", "focus"].map((name) => [name, String(data.get(name) ?? "")])) });

/** A page's own texts (its page in the app opens them), with the preview of what is typed. */
export const pageTexts: AdminCollection = {
  id: "seo-page-texts",
  icon: "edit_note",
  group: "seo",
  permission: "view",
  change: "seo.manage",
  parent: "seo-pages",
  single: true,
  modern: true,
  label: (c) => {
    const page = pageOfId(c.parent);
    return page ? `${address(c, page.lang, page.path)} (${langName(c, page.lang)})` : c.w("Page texts", "نصوص الصفحة", "Sayfa metinleri");
  },
  head: async (c) => [
    note(
      c.w(
        "An empty field shows the page's own text. Saved texts are the team's: the bot leaves them as they are until they're given back to it.",
        "الحقل الفارغ يعرض نص الصفحة الأصلي. ما تحفظه يصبح نص الفريق: يتركه البرنامج كما هو حتى تعيده إليه.",
        "Boş alan sayfanın kendi metnini gösterir. Kaydedilen metinler ekibindir: bota geri verilene kadar bot olduğu gibi bırakır.",
      ),
    ),
  ],
  form: async (c) => {
    const page = pageOfId(c.parent);
    if (!page) return null;
    const [override, built] = await Promise.all([c.store.getSeoOverride(page.path, page.lang), builtOf(c, page)]);
    const now = (text: string | undefined) => (text ? c.w(` Empty: ${text}`, ` فارغ: ${text}`, ` Boşsa: ${text}`) : "");
    return {
      fields: [
        field.text("title", c.w("Title", "العنوان", "Başlık"), { max: MAX_TITLE, hint: c.w(`Best ${TITLE_MIN} to ${TITLE_MAX} characters.`, `الأفضل من ${TITLE_MIN} إلى ${TITLE_MAX} حرفًا.`, `En iyisi ${TITLE_MIN} ile ${TITLE_MAX} karakter.`) + now(built?.builtInTitle) }),
        field.long("description", c.w("Description", "الوصف", "Açıklama"), { max: MAX_DESCRIPTION, hint: c.w(`Best ${DESC_MIN} to ${DESC_MAX} characters.`, `الأفضل من ${DESC_MIN} إلى ${DESC_MAX} حرفًا.`, `En iyisi ${DESC_MIN} ile ${DESC_MAX} karakter.`) + now(built?.builtInDescription) }),
        field.text("image", c.w("Share image", "صورة المشاركة", "Paylaşım görseli"), {
          max: MAX_IMAGE,
          hint: drawsOwnShareImage(page.path)
            ? c.w("This page draws its own share image, which comes first: an image set here is kept but doesn't show on it.", "لهذه الصفحة صورة مشاركة خاصة بها ولها الأولوية: تُحفظ الصورة التي تضعها هنا لكنها لا تظهر.", "Bu sayfa kendi paylaşım görselini çizer ve o önce gelir: burada ayarlanan görsel saklanır ama görünmez.")
            : c.w("An https address or a path of the site (https://… or /images/…), best 1200 × 630. Empty: the site's usual image.", "رابط https أو مسار في الموقع (https://… أو /images/…)، والأفضل 1200 × 630. فارغ: صورة الموقع المعتادة.", "Bir https adresi ya da site içi bir yol (https://… veya /images/…), en iyisi 1200 × 630. Boşsa: sitenin her zamanki görseli."),
        }),
        field.text("focus", c.w("Focus keyword", "الكلمة الأساسية", "Odak anahtar kelime"), {
          max: MAX_FOCUS,
          hint: c.w(
            "The words this page should be found for, in this language. The bot brings it into the page's title or description when it fits, before any other keyword (unless the texts are the team's or the page is locked).",
            "الكلمات التي يجب أن تظهر بها هذه الصفحة في البحث، بهذه اللغة. يضيفها البرنامج إلى العنوان أو الوصف عندما تناسبه قبل أي كلمة أخرى (إلا إذا كانت النصوص نصوص الفريق أو الصفحة مقفلة).",
            "Bu sayfanın bulunması gereken kelimeler, bu dilde. Bot, uyduğunda başka her anahtar kelimeden önce bunu sayfanın başlığına ya da açıklamasına ekler (metinler ekibin değilse ve sayfa kilitli değilse).",
          ),
        }),
      ],
      values: { title: override?.title ?? "", description: override?.description ?? "", image: override?.ogImage ?? "", focus: override?.focusKeyword ?? "" },
    };
  },
  tools: (c) => [{ id: "preview", label: c.w("Preview", "معاينة", "Önizleme"), withForm: true }],
  save: {
    action: noted(savePageTextsAction, { page_image: "image" }),
    data: (c, _sent, _id, form) => of(form, c.parent ?? ""),
  },
  acts: {
    preview: {
      action: asTyped,
      shows: async (c, state) => {
        const page = pageOfId(c.parent);
        const v = state?.values ?? {};
        return page ? previewOf(c, page, { title: v.title ?? "", description: v.description ?? "", image: v.image ?? "", focus: v.focus ?? "" }, await builtOf(c, page)) : [];
      },
    },
  },
};
