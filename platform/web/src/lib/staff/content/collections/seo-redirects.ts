import { addRedirectAction, deleteRedirectAction, saveRedirectAction, straightenRedirectAction } from "@/app/actions/admin-seo-redirects";
import { count, day, dayTime, fact, field, joined } from "../../../owner/content/build";
import { findRedirect, langAddress, redirectProblem } from "../../../seo-bot/redirect-rules";
import type { SeoRedirect, SeoRedirectSuggestion } from "../../../seo-bot/types";
import type { AdminCollection, AdminContent } from "../types";
import { address, botSaid, isLang, langName, langOptions, ltr, note, noted, only, textOfId, idOfText } from "./seo-kit";

/** 326 Admin › SEO › Redirects: old addresses sent to a page, with their visits, a chain's fix, and the link check's suggestions. */

const everyLang = (c: AdminContent) => c.w("Every language", "كل اللغات", "Her dil");
const langOf = (c: AdminContent, r: Pick<SeoRedirect, "lang">) => (r.lang === "all" ? everyLang(c) : langName(c, r.lang));
const KIND = {
  "301": ["301 · for good", "301 · دائم", "301 · kalıcı"],
  "302": ["302 · for now", "302 · مؤقت", "302 · geçici"],
} as const;
const kindOf = (c: AdminContent, code: "301" | "302") => c.w(KIND[code][0], KIND[code][1], KIND[code][2]);
const way = (c: AdminContent, r: Pick<SeoRedirect, "fromPath" | "toPath" | "lang">) => ltr(c, `${langAddress(r.lang, r.fromPath)} → ${langAddress(r.lang, r.toPath)}`);

const suggestionId = (s: Pick<SeoRedirectSuggestion, "lang" | "fromPath">) => `${s.lang}.${idOfText(s.fromPath)}`;
/** What the link check suggests, without those that have a redirect already. */
async function suggestionsOf(c: AdminContent): Promise<SeoRedirectSuggestion[]> {
  const [list, run] = await Promise.all([c.store.listSeoRedirects(), c.store.latestSeoRunWith("links")]);
  return (run?.links?.redirects ?? []).filter((s) => !findRedirect(list, s.lang, s.fromPath));
}
/** The way to add a suggestion, while there is one. */
export const toSuggestion = (s: Pick<SeoRedirectSuggestion, "lang" | "fromPath">) => ({ collection: "seo-redirect-suggestions", item: suggestionId(s) });

const AT = { redirect_invalid: ["from", "to"], redirect_self: "to", redirect_loop: "to", redirect_live: "from", redirect_taken: "from" } as const;

export const redirects: AdminCollection = {
  id: "seo-redirects",
  icon: "route",
  group: "seo",
  permission: "view",
  change: "seo.manage",
  modern: true,
  label: (c) => c.w("Redirects", "تحويل الروابط", "Yönlendirmeler"),
  addLabel: (c) => c.w("Add a redirect", "إضافة تحويل", "Yönlendirme ekle"),
  empty: (c) => c.w("No redirects yet. Add one, or from a suggestion when the link check finds an old address.", "لا توجد تحويلات بعد. أضف واحدًا، أو من اقتراح عندما يجد فحص الروابط رابطًا قديمًا.", "Henüz yönlendirme yok. Bir tane ekleyin ya da bağlantı denetimi eski bir adres bulduğunda önerisinden ekleyin."),
  head: async (c) => {
    const [list, suggestions] = await Promise.all([c.store.listSeoRedirects(), suggestionsOf(c)]);
    const hits = list.reduce((n, r) => n + r.hits, 0);
    return only([
      note(
        c.w(
          'A redirect sends an old or mistyped address to a live page, where the site would otherwise show "page not found". It works within a minute. Next.js answers 301 with 308 and 302 with 307, which search engines read the same way. Visits to an old help article, solution or comparison are counted at most once every 5 minutes.',
          "التحويل يرسل الزائر من رابط قديم أو مكتوب بشكل خاطئ إلى صفحة تعمل، بدلًا من رسالة «الصفحة غير موجودة». يعمل خلال دقيقة. يرد الموقع بالرمز 308 بدلًا من 301 وبالرمز 307 بدلًا من 302، وتفهمهما محركات البحث بالطريقة نفسها. زيارات مقالات المساعدة والحلول والمقارنات القديمة تُحسب مرة كل 5 دقائق على الأكثر.",
          "Yönlendirme, sitenin aksi halde \"sayfa bulunamadı\" göstereceği eski ya da yanlış yazılmış bir adresi açık bir sayfaya gönderir. Bir dakika içinde çalışır. Next.js 301'e 308, 302'ye 307 yanıtı verir; arama motorları bunları aynı şekilde okur. Eski bir yardım makalesine, çözüme ya da karşılaştırmaya yapılan ziyaretler en çok 5 dakikada bir sayılır.",
        ),
      ),
      list.length ? { title: null, tiles: [{ label: c.w("Redirects", "التحويلات", "Yönlendirmeler"), value: count(c, list.length) }, { label: c.w("Visits sent on", "الزيارات المحوّلة", "Yönlendirilen ziyaretler"), value: count(c, hits) }] } : null,
      suggestions.length
        ? {
            title: c.w("Suggested", "مقترحة", "Önerilenler"),
            text: c.w("Addresses the link check found answering 404, with the page each most likely means. Nothing changes until you add one.", "روابط وجد فحص الروابط أنها غير موجودة (404)، ومعها الصفحة المقصودة على الأرجح. لا يتغير شيء حتى تضيف أحدها.", "Bağlantı denetiminin 404 yanıtı verdiğini gördüğü adresler ve her birinin büyük olasılıkla kastettiği sayfa. Siz ekleyene kadar hiçbir şey değişmez."),
            lines: suggestions.map((s) => ({ title: way(c, s), detail: joined(c, [langName(c, s.lang), botSaid(c, s.why)]), to: toSuggestion(s) })),
          }
        : null,
    ]);
  },
  list: async (c) => {
    const list = await c.store.listSeoRedirects();
    return [...list]
      .sort((a, b) => b.hits - a.hits || a.fromPath.localeCompare(b.fromPath))
      .map((r) => {
        const problem = redirectProblem(list, r);
        return {
          id: String(r.id),
          title: way(c, r),
          subtitle: r.note,
          status: problem ? (problem.kind === "chain" ? { label: c.w("A chain", "سلسلة تحويلات", "Zincir"), tone: "warn" as const } : { label: c.w("Goes round in a circle", "يدور في حلقة", "Döngüye giriyor"), tone: "bad" as const }) : null,
          meta: [langOf(c, r), kindOf(c, r.code === 302 ? "302" : "301"), c.w(`${r.hits} ${r.hits === 1 ? "visit" : "visits"}`, `الزيارات: ${count(c, r.hits)}`, `${r.hits} ziyaret`), r.lastHitAt && c.w(`last ${dayTime(c, r.lastHitAt)}`, `آخرها ${dayTime(c, r.lastHitAt)}`, `son ${dayTime(c, r.lastHitAt)}`)],
        };
      });
  },
  detail: async (c, id) => {
    const list = await c.store.listSeoRedirects();
    const r = list.find((x) => String(x.id) === id);
    if (!r) return null;
    const problem = redirectProblem(list, r);
    return {
      title: way(c, r),
      deleteText: c.w(`Remove the redirect from ${langAddress(r.lang, r.fromPath)}?`, `حذف التحويل من ${ltr(c, langAddress(r.lang, r.fromPath))}؟`, `${langAddress(r.lang, r.fromPath)} yönlendirmesi kaldırılsın mı?`),
      sections: only([
        problem
          ? {
              title: null,
              tone: problem.kind === "chain" ? ("warn" as const) : ("bad" as const),
              text: `${problem.kind === "chain" ? c.w("A chain: ", "سلسلة تحويلات: ", "Zincir: ") : c.w("Goes round in a circle: ", "يدور في حلقة: ", "Döngüye giriyor: ")}${ltr(c, problem.path.steps.join(" → "))}`,
              actions: [problem.kind === "chain" ? { id: "straighten", label: c.w(`Go straight to ${problem.path.end}`, `الذهاب مباشرة إلى ${ltr(c, problem.path.end)}`, `Doğrudan ${problem.path.end} adresine git`), tone: "primary" as const } : null],
            }
          : null,
        {
          title: c.w("The redirect", "التحويل", "Yönlendirme"),
          facts: [
            fact(c.w("From", "من", "Nereden"), langAddress(r.lang, r.fromPath), "code"),
            fact(c.w("To", "إلى", "Nereye"), langAddress(r.lang, r.toPath), "code"),
            fact(c.w("Language", "اللغة", "Dil"), langOf(c, r)),
            fact(c.w("Kind", "النوع", "Tür"), kindOf(c, r.code === 302 ? "302" : "301")),
            fact(c.w("Note", "ملاحظة", "Not"), r.note),
            fact(c.w("Visits", "الزيارات", "Ziyaretler"), count(c, r.hits)),
            fact(c.w("Last visit", "آخر زيارة", "Son ziyaret"), r.lastHitAt ? dayTime(c, r.lastHitAt) : c.w("No visits yet", "لا توجد زيارات بعد", "Henüz ziyaret yok")),
            fact(c.w("Added", "أُضيف", "Eklendi"), joined(c, [day(c, r.createdAt), r.createdBy])),
          ],
        },
      ]),
    };
  },
  form: async (c, id) => {
    const r = id && /^\d{1,15}$/.test(id) ? await c.store.getSeoRedirect(Number(id)) : null;
    if (id && !r) return null;
    return {
      fields: [
        field.text("from", c.w("From", "من", "Nereden"), {
          required: true,
          hint: c.w('Like /old-page. Type "/ar/old" for one language\'s address, or "/old" and choose the language.', "مثل /old-page. اكتب /ar/old لرابط لغة واحدة، أو /old ثم اختر اللغة.", "/old-page gibi. Tek bir dilin adresi için \"/ar/old\" yazın ya da \"/old\" yazıp dili seçin."),
        }),
        field.text("to", c.w("To", "إلى", "Nereye"), { required: true, hint: c.w("Like /pricing. Visitors go to the page in their own language.", "مثل /pricing. يصل كل زائر إلى الصفحة بلغته.", "/pricing gibi. Ziyaretçiler sayfaya kendi dillerinde gider.") }),
        field.select("lang", c.w("Language", "اللغة", "Dil"), [{ value: "all", label: everyLang(c) }, ...langOptions(c)]),
        field.select("code", c.w("Kind", "النوع", "Tür"), [
          { value: "301", label: kindOf(c, "301") },
          { value: "302", label: kindOf(c, "302") },
        ]),
        field.text("note", c.w("Note", "ملاحظة", "Not"), { max: 200, hint: c.w("Optional, for the team.", "اختيارية، للفريق.", "İsteğe bağlı, ekip için.") }),
      ],
      values: { from: r ? langAddress(r.lang, r.fromPath) : "", to: r?.toPath ?? "", lang: r?.lang ?? "all", code: String(r?.code ?? 301), note: r?.note ?? "" },
    };
  },
  save: { action: (data, who) => noted(data.has("id") ? saveRedirectAction : addRedirectAction, AT)(data, who) },
  remove: { action: noted(deleteRedirectAction) },
  acts: { straighten: { action: noted(straightenRedirectAction) } },
};

/** An old address the link check found, and the page it most likely means: added with one touch. */
export const redirectSuggestions: AdminCollection = {
  id: "seo-redirect-suggestions",
  icon: "route",
  group: "seo",
  permission: "view",
  change: "seo.manage",
  listed: false,
  label: (c) => c.w("Suggested redirects", "تحويلات مقترحة", "Önerilen yönlendirmeler"),
  empty: (c) => c.w("No suggestions now.", "لا توجد اقتراحات الآن.", "Şu anda öneri yok."),
  list: async (c) => (await suggestionsOf(c)).map((s) => ({ id: suggestionId(s), title: way(c, s), subtitle: botSaid(c, s.why), meta: [langName(c, s.lang)] })),
  detail: async (c, id) => {
    const s = (await suggestionsOf(c)).find((x) => suggestionId(x) === id);
    if (!s) return null;
    return {
      title: way(c, s),
      subtitle: botSaid(c, s.why),
      actions: [{ id: "add", label: c.w("Add redirect", "إضافة التحويل", "Yönlendirmeyi ekle"), tone: "primary" }],
      sections: [
        {
          title: null,
          facts: [
            fact(c.w("From", "من", "Nereden"), langAddress(s.lang, s.fromPath), "code"),
            fact(c.w("To", "إلى", "Nereye"), address(c, s.lang, s.toPath)),
            fact(c.w("Language", "اللغة", "Dil"), langName(c, s.lang)),
            fact(c.w("Kind", "النوع", "Tür"), kindOf(c, "301")),
          ],
        },
      ],
    };
  },
  acts: {
    add: {
      action: noted(addRedirectAction),
      data: async (c, id, _values, form) => {
        const [lang, from] = id.split(".");
        const fromPath = textOfId(from ?? "");
        const s = (await suggestionsOf(c)).find((x) => x.lang === lang && x.fromPath === fromPath);
        if (!s || !isLang(lang)) return;
        // As the website's one-click form sends it.
        form.set("from", langAddress(s.lang, s.fromPath));
        form.set("to", s.toPath);
        form.set("lang", s.lang);
        form.set("code", "301");
        form.set("note", "Suggested by the link check");
      },
    },
  },
};
