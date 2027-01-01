import { addBotPhraseAction, ignoreBotUnmatchedAction, mapBotUnmatchedAction, removeBotPhraseAction, switchBotPhraseAction } from "@/app/actions/admin-bot";
import { PUBLIC_KINDS } from "../../../app/kinds";
import { dictionaryView, DICTIONARY_TABS, groupUnmatched, isDictionaryTab, openUnmatchedGroups, stepsOfIntent, UNMATCHED_READ, type DictionaryTab, type IntentView, type UnmatchedGroup } from "../../../bot/admin";
import { dictionaryFor, PHRASE_MAX } from "../../../bot/dictionary";
import { isIntent, isMatchedStep, isPhraseLang, MATCHED_STEPS, PHRASE_LANGS, STEP_INTENTS, WANT_INTENT } from "../../../bot/intents";
import { detectDialect, matchAll, matchOne } from "../../../bot/match";
import type { FormState } from "../../../forms";
import { count, fact, field, saves } from "../../../owner/content/build";
import type { Option, Section } from "../../../owner/content/types";
import { choices, status, word, type Words } from "../build";
import type { AdminCollection, AdminContent, Says } from "../types";
import { languageName, moment } from "./market-kit";

/** 326 Admin › Bot dictionary and Unmatched phrases: the words the app-builder bot understands, and what owners typed that it didn't. */

const QUESTIONS: Words = {
  kind: ["Kind of business", "نوع النشاط", "İşletme türü"],
  colour: ["Colour", "اللون", "Renk"],
  logo: ["Logo", "الشعار", "Logo"],
  languages: ["Languages", "اللغات", "Diller"],
  features: ["Features", "المزايا", "Özellikler"],
  website: ["Website", "الموقع", "Web sitesi"],
  want: ["\"I want\" words", "كلمات \"أريد\"", "\"İstiyorum\" kelimeleri"],
};
const TONGUES: Words = {
  en: ["English", "الإنجليزية", "İngilizce"],
  tr: ["Turkish", "التركية", "Türkçe"],
  ar: ["Arabic (Modern Standard)", "العربية الفصحى", "Arapça (Modern Standart)"],
  "ar-eg": ["Arabic: Egyptian", "العربية: المصرية", "Arapça: Mısır"],
  "ar-gulf": ["Arabic: Gulf / Saudi", "العربية: الخليجية والسعودية", "Arapça: Körfez / Suudi"],
  "ar-lev": ["Arabic: Levantine", "العربية: الشامية", "Arapça: Levanten"],
  "ar-iq": ["Arabic: Iraqi", "العربية: العراقية", "Arapça: Irak"],
  "ar-maghreb": ["Arabic: Maghrebi (Moroccan, Algerian, Tunisian)", "العربية: المغاربية (المغربية والجزائرية والتونسية)", "Arapça: Mağrip (Fas, Cezayir, Tunus)"],
  "ar-sd": ["Arabic: Sudanese", "العربية: السودانية", "Arapça: Sudan"],
  other: ["Language names in their own script", "أسماء اللغات بحروفها", "Kendi yazısıyla dil adları"],
};
const FEATURES: Words = {
  chat: ["Chat", "الدردشة", "Sohbet"],
  loyalty: ["Loyalty points", "نقاط الولاء", "Sadakat puanları"],
  ratings: ["Ask for store ratings", "طلب تقييم التطبيق في المتجر", "Mağaza puanı iste"],
  notifications: ["Push notifications", "الإشعارات", "Anlık bildirimler"],
  payments: ["Card payments", "الدفع بالبطاقة", "Kartla ödeme"],
  ios: ["iPhone app", "تطبيق iPhone", "iPhone uygulaması"],
};
const COLOURS: Words = {
  red: ["red", "أحمر", "kırmızı"],
  orange: ["orange", "برتقالي", "turuncu"],
  yellow: ["yellow", "أصفر", "sarı"],
  green: ["green", "أخضر", "yeşil"],
  teal: ["teal", "أخضر مزرق", "deniz yeşili"],
  blue: ["blue", "أزرق", "mavi"],
  navy: ["navy", "كحلي", "lacivert"],
  purple: ["purple", "بنفسجي", "mor"],
  pink: ["pink", "وردي", "pembe"],
  brown: ["brown", "بني", "kahverengi"],
  black: ["black", "أسود", "siyah"],
  gray: ["gray", "رمادي", "gri"],
  gold: ["gold", "ذهبي", "altın"],
};
const ANSWERS: Words = {
  "answer.yes": ["Answer: yes", "إجابة: نعم", "Yanıt: evet"],
  "answer.no": ["Answer: no / none", "إجابة: لا / لا شيء", "Yanıt: hayır / hiçbiri"],
  "answer.skip": ["Answer: skip / later", "إجابة: تخطٍّ / لاحقًا", "Yanıt: atla / sonra"],
  "answer.done": ["Answer: that's all", "إجابة: هذا كل شيء", "Yanıt: bu kadar"],
  [WANT_INTENT]: ["\"I want\" (tells the dialect, never an answer)", "\"أريد\" (تدل على اللهجة وليست إجابة)", "\"İstiyorum\" (lehçeyi gösterir, yanıt değildir)"],
};

/** The intent in plain words (lib/bot/intents.ts `intentLabel`, in the person's language). */
function intentName(c: AdminContent, intent: string): string {
  const rest = intent.slice(intent.indexOf(".") + 1);
  if (intent.startsWith("kind.")) return `${c.w("Business", "نشاط", "İşletme")}: ${intent === "kind.university" ? c.w("University", "جامعة", "Üniversite") : c.k(PUBLIC_KINDS.find((k) => k.id === rest)?.name ?? rest)}`;
  if (intent.startsWith("feature.")) return `${c.w("Feature", "ميزة", "Özellik")}: ${word(c, FEATURES, rest)}`;
  if (intent.startsWith("color.")) return `${c.w("Colour", "لون", "Renk")}: ${word(c, COLOURS, rest)}`;
  if (intent.startsWith("lang.")) return `${c.w("Language", "لغة", "Dil")}: ${languageName(c, rest)}`;
  return word(c, ANSWERS, intent);
}

const tabsOf = (intent: string): DictionaryTab[] => (intent === WANT_INTENT ? ["want"] : stepsOfIntent(intent));
const langField = (c: AdminContent) => field.select("lang", c.w("Language", "اللغة", "Dil"), choices(c, TONGUES, PHRASE_LANGS));
const pickedLang = (c: AdminContent) => (isPhraseLang(c.picked.lang) ? c.picked.lang : null);

async function views(c: AdminContent): Promise<IntentView[]> {
  const changes = await c.store.listBotPhrases();
  const seen = new Map<string, IntentView>();
  for (const tab of DICTIONARY_TABS) for (const view of dictionaryView(tab, changes, pickedLang(c))) if (!seen.has(view.intent)) seen.set(view.intent, view);
  return [...seen.values()];
}

/** A phrase as a choice of a button: its language and text, as the page's button sends them. */
const phraseKey = (p: { lang: string; text: string }) => JSON.stringify({ lang: p.lang, text: p.text });
const phraseOptions = (c: AdminContent, list: { lang: string; text: string }[]): Option[] => list.map((p) => ({ value: phraseKey(p), label: `${p.text} · ${word(c, TONGUES, p.lang)}` }));

/** The page switches one phrase at a time; here the chosen ones, each through the same action. */
const switching = (off: boolean) => async (data: FormData): Promise<FormState> => {
  const chosen = data.getAll("phrases").map(String);
  if (!chosen.length) return { errors: { phrases: "Choose at least one phrase." } };
  for (const one of chosen) {
    const form = new FormData();
    form.set("intent", String(data.get("id") ?? ""));
    form.set("phrase", JSON.stringify({ ...(JSON.parse(one) as { lang: string; text: string }), off }));
    await switchBotPhraseAction(form);
  }
  return { ok: true, message: off ? "Switched off: the bot no longer understands them here." : "Switched on again: the bot understands them." };
};
async function removing(data: FormData): Promise<FormState> {
  const chosen = data.getAll("phrases").map(String);
  if (!chosen.length) return { errors: { phrases: "Choose at least one phrase." } };
  for (const id of chosen) {
    const form = new FormData();
    form.set("id", id);
    await removeBotPhraseAction(form);
  }
  return { ok: true, message: "Removed from the dictionary." };
}

/** What the bot makes of a phrase on a question now, as the owner's guide would. */
async function tried(c: AdminContent, tab: DictionaryTab, text: string): Promise<string> {
  const dictionary = dictionaryFor(await c.store.listBotPhrases());
  const dialect = detectDialect(dictionary, text);
  const told = dialect ? c.w(` Written in ${word(c, TONGUES, dialect)}.`, ` مكتوبة بلهجة: ${word(c, TONGUES, dialect)}.`, ` Yazıldığı lehçe: ${word(c, TONGUES, dialect)}.`) : "";
  const unknown = c.w("Not understood: the owner sees all the question's buttons, and it is logged.", "لم يفهمها: يرى العميل كل أزرار السؤال، وتُسجل العبارة.", "Anlaşılmadı: sahibi sorunun tüm düğmelerini görür ve kaydedilir.");
  if (tab === "want") return dialect ? c.w(`It tells the dialect: ${word(c, TONGUES, dialect)}.`, `تدل على اللهجة: ${word(c, TONGUES, dialect)}.`, `Lehçeyi gösteriyor: ${word(c, TONGUES, dialect)}.`) : c.w("It doesn't tell the dialect.", "لا تدل على اللهجة.", "Lehçeyi göstermiyor.");
  if (tab === "languages" || tab === "features") {
    const found = matchAll(dictionary, text, STEP_INTENTS[tab]);
    if (!found.length) return `${unknown}${told}`;
    const names = found.map((m) => `${intentName(c, m.intent)}${m.negated ? c.w(" (turned down)", " (مرفوضة)", " (istenmedi)") : ""}${m.fuzzy ? c.w(" (a typo, so it asks)", " (خطأ إملائي فيسأل)", " (yazım hatası, sorar)") : ""}`).join(", ");
    return `${c.w("Understood", "فهم", "Anlaşıldı")}: ${names}.${told}`;
  }
  const found = matchOne(dictionary, text, STEP_INTENTS[tab]);
  if (found.kind === "sure") return `${c.w("Sure", "متأكد", "Emin")}: ${intentName(c, found.intent)}.${told}`;
  return found.kind === "choices" ? `${c.w("Not sure, so it shows", "غير متأكد فيعرض", "Emin değil, şunları gösterir")}: ${found.intents.map((i) => intentName(c, i)).join(", ")}.${told}` : `${unknown}${told}`;
}

export const bot: AdminCollection = {
  id: "bot",
  icon: "forum",
  group: "content",
  permission: "view",
  change: "bot.edit",
  modern: true,
  label: (c) => c.w("Bot dictionary", "قاموس المساعد", "Bot sözlüğü"),
  head: async (c) => {
    const [changes, open] = await Promise.all([c.store.listBotPhrases(), c.store.listBotUnmatched({ status: "open", offset: 0, limit: 1 })]);
    return [
      {
        title: null,
        text: c.w(
          "The words the app-builder bot understands on each of its questions, in English, Turkish, Modern Standard Arabic and the Arabic dialects. Add your own, and switch off a built-in one that misleads it. Spelling is forgiven: the bot reads ة as ه, ى as ي, every alif alike, without diacritics or tatweel, Turkish letters as plain ones, any casing, and small typos.",
          "الكلمات التي يفهمها مساعد إنشاء التطبيقات في كل سؤال، بالإنجليزية والتركية والعربية الفصحى واللهجات العربية. أضف كلماتك، وأوقف كلمة جاهزة تضلله. يتسامح المساعد مع الإملاء: يقرأ ة مثل ه وى مثل ي وكل أشكال الألف سواء، بدون تشكيل أو تطويل، والحروف التركية كحروف عادية، وبأي حالة للحروف، مع الأخطاء الصغيرة.",
          "Uygulama oluşturma botunun her sorusunda anladığı kelimeler: İngilizce, Türkçe, Modern Standart Arapça ve Arap lehçeleri. Kendinizinkileri ekleyin, onu yanıltan hazır bir kelimeyi kapatın. Yazım hoş görülür: bot ة harfini ه, ى harfini ي gibi, tüm elifleri aynı okur; hareke ve uzatma olmadan, Türkçe harfleri sade, büyük küçük harf ayırmadan, küçük hatalarla.",
        ),
        tiles: [
          { label: c.w("Phrases the team added", "عبارات أضافها الفريق", "Ekibin eklediği ifadeler"), value: count(c, changes.filter((x) => x.kind === "added").length) },
          { label: c.w("Built-in ones switched off", "عبارات جاهزة متوقفة", "Kapatılan hazır ifadeler"), value: count(c, changes.filter((x) => x.kind === "off").length) },
          { label: c.w("Unmatched phrases", "عبارات لم يفهمها", "Anlaşılmayan ifadeler"), value: count(c, open.total), to: { collection: "bot-unmatched" } },
        ],
      },
    ];
  },
  picks: (c) => [{ name: "lang", label: c.w("Language", "اللغة", "Dil"), options: [{ value: "", label: c.w("All", "الكل", "Tümü") }, ...choices(c, TONGUES, PHRASE_LANGS)], value: "" }],
  filters: (c) => choices(c, QUESTIONS, DICTIONARY_TABS),
  tools: (c) => [
    {
      id: "try",
      label: c.w("Try a phrase", "تجربة عبارة", "Bir ifade dene"),
      fields: [field.select("tab", c.w("Question", "السؤال", "Soru"), choices(c, QUESTIONS, DICTIONARY_TABS)), field.text("text", c.w("Phrase", "العبارة", "İfade"), { required: true, max: 200 })],
      values: { tab: "kind" },
    },
  ],
  list: async (c) =>
    (await views(c)).map((v) => {
      const off = v.builtIn.filter((p) => p.off).length;
      const tabs = tabsOf(v.intent);
      return {
        id: v.intent,
        title: intentName(c, v.intent),
        subtitle: tabs.map((t) => word(c, QUESTIONS, t)).join(", "),
        meta: [c.w(`${v.builtIn.length} built in${off ? `, ${off} off` : ""}`, `الجاهزة: ${v.builtIn.length}${off ? `، المتوقفة: ${off}` : ""}`, `Hazır: ${v.builtIn.length}${off ? `, kapalı: ${off}` : ""}`), c.w(`${v.added.length} added`, `المضافة: ${v.added.length}`, `Eklenen: ${v.added.length}`)],
        filters: tabs,
        words: [...v.builtIn, ...v.added].map((p) => p.text),
      };
    }),
  detail: async (c, id) => {
    const v = isIntent(id) ? (await views(c)).find((one) => one.intent === id) : undefined;
    if (!v) return null;
    const on = v.builtIn.filter((p) => !p.off);
    const off = v.builtIn.filter((p) => p.off);
    const phrases = (label: string, options: Option[], more: { hint?: string } = {}) => [field.many("phrases", label, options, { required: true, ...more })];
    const sections: Section[] = PHRASE_LANGS.flatMap((lang) => {
      const lines = [
        ...v.builtIn.filter((p) => p.lang === lang).map((p) => ({ title: p.text, status: p.off ? status(c.w("Off", "متوقفة", "Kapalı"), "warn") : null })),
        ...v.added.filter((p) => p.lang === lang).map((p) => ({ title: p.text, detail: c.w(`Added by ${p.createdBy}`, `أضافها ${p.createdBy}`, `Ekleyen: ${p.createdBy}`), status: status(c.w("Team", "الفريق", "Ekip"), "info") })),
      ];
      return lines.length ? [{ title: word(c, TONGUES, lang), lines }] : [];
    });
    const lang = pickedLang(c);
    return {
      title: intentName(c, id),
      subtitle: tabsOf(id).map((t) => word(c, QUESTIONS, t)).join(", "),
      actions: [
        { id: "add", label: c.w("Add phrase", "إضافة عبارة", "İfade ekle"), tone: "primary", fields: [langField(c), field.text("text", c.w(`New phrase for ${intentName(c, id)}`, `عبارة جديدة لـ: ${intentName(c, id)}`, `Yeni ifade: ${intentName(c, id)}`), { required: true, max: PHRASE_MAX })], values: { lang: lang ?? "en" } },
        ...(on.length ? [{ id: "off", label: c.w("Switch off built-in phrases", "إيقاف عبارات جاهزة", "Hazır ifadeleri kapat"), fields: phrases(c.w("Phrases", "العبارات", "İfadeler"), phraseOptions(c, on), { hint: c.w("The ones that mislead the bot.", "العبارات التي تضلل المساعد.", "Botu yanıltanlar.") }) }] : []),
        ...(off.length ? [{ id: "on", label: c.w("Switch on again", "تشغيل من جديد", "Yeniden aç"), fields: phrases(c.w("Phrases", "العبارات", "İfadeler"), phraseOptions(c, off)) }] : []),
        ...(v.added.length ? [{ id: "remove", label: c.w("Remove the team's phrases", "حذف عبارات الفريق", "Ekibin ifadelerini kaldır"), tone: "danger" as const, fields: phrases(c.w("Phrases", "العبارات", "İfadeler"), v.added.map((p) => ({ value: p.id, label: `${p.text} · ${word(c, TONGUES, p.lang)}` }))) }] : []),
      ],
      sections: [
        ...(tabsOf(id).length > 1 ? [{ title: null, tone: "info" as const, text: c.w(`Also on: ${tabsOf(id).map((t) => word(c, QUESTIONS, t)).join(", ")}. A change here changes them all.`, `تُستخدم في: ${tabsOf(id).map((t) => word(c, QUESTIONS, t)).join("، ")}. أي تغيير هنا يسري عليها كلها.`, `Şunlarda da geçerli: ${tabsOf(id).map((t) => word(c, QUESTIONS, t)).join(", ")}. Buradaki değişiklik hepsini değiştirir.`) }] : []),
        ...(sections.length ? sections : [{ title: null, text: lang ? c.w(`No phrases in ${word(c, TONGUES, lang)} yet.`, `لا توجد عبارات بعد في: ${word(c, TONGUES, lang)}.`, `Henüz ifade yok: ${word(c, TONGUES, lang)}.`) : c.w("No phrases yet.", "لا توجد عبارات بعد.", "Henüz ifade yok.") }]),
      ],
    };
  },
  acts: {
    try: {
      permission: "view",
      action: async (data) => {
        const text = String(data.get("text") ?? "").trim().slice(0, 200);
        return text ? { ok: true, values: { tab: String(data.get("tab") ?? ""), text } } : { errors: { text: "Type the phrase." } };
      },
      shows: async (c, state) => {
        const { tab, text = "" } = state?.values ?? {};
        return [{ title: `“${text}”`, text: await tried(c, isDictionaryTab(tab) ? tab : "kind", text) }];
      },
    },
    add: { action: saves(addBotPhraseAction), data: (_c, id, _values, form) => form.set("intent", id) },
    off: { action: switching(true) },
    on: { action: switching(false) },
    remove: { action: removing },
  },
};

/** How many of the latest resolved rows are shown, as on the page. */
const DONE_SHOWN = 40;

const keyOf = (g: UnmatchedGroup) => `${g.step}~${Buffer.from(g.normalized, "utf8").toString("base64url")}`;
const rowOf = (id: string) => {
  const [step, text] = id.split("~");
  return isMatchedStep(step) && text ? { step, normalized: Buffer.from(text, "base64url").toString("utf8") } : null;
};

async function resolvedGroups(c: AdminContent): Promise<UnmatchedGroup[]> {
  const [mapped, ignored] = await Promise.all([c.store.listBotUnmatched({ status: "mapped", offset: 0, limit: DONE_SHOWN }), c.store.listBotUnmatched({ status: "ignored", offset: 0, limit: DONE_SHOWN })]);
  return groupUnmatched([...mapped.items, ...ignored.items])
    .sort((a, b) => (b.resolvedAt?.getTime() ?? 0) - (a.resolvedAt?.getTime() ?? 0))
    .slice(0, DONE_SHOWN);
}

const groupState = (c: AdminContent, g: UnmatchedGroup) => (g.status === "mapped" ? status(c.w("Added", "أُضيفت", "Eklendi"), "success") : g.status === "ignored" ? status(c.w("Ignored", "متجاهَلة", "Yok sayıldı")) : status(c.w("Not understood", "لم تُفهم", "Anlaşılmadı"), "warn"));
const times = (c: AdminContent, n: number) => c.w(`typed ${n === 1 ? "once" : `${n} times`}`, `كُتبت: ${n}`, `${n} kez yazıldı`);

export const botUnmatched: AdminCollection = {
  id: "bot-unmatched",
  icon: "quiz",
  group: "content",
  permission: "view",
  change: "bot.edit",
  listed: false,
  modern: true,
  label: (c) => c.w("Unmatched phrases", "عبارات لم يفهمها المساعد", "Anlaşılmayan ifadeler"),
  empty: (c) => c.w("Nothing waiting. Phrases the bot doesn't understand show here.", "لا شيء ينتظر. العبارات التي لا يفهمها المساعد تظهر هنا.", "Bekleyen yok. Botun anlamadığı ifadeler burada görünür."),
  head: async (c) => {
    const { groups, rows, total } = await openUnmatchedGroups(c.store, null);
    return [
      {
        title: null,
        text: c.w(
          "What owners typed that the bot didn't understand, with the button they chose next. Add a phrase to an intent in one click, and the bot understands it from then on; who typed it isn't kept, and rows go after 180 days.",
          "ما كتبه أصحاب التطبيقات ولم يفهمه المساعد، مع الزر الذي اختاروه بعدها. أضف العبارة إلى معنى بضغطة واحدة ليفهمها المساعد من الآن. لا يُحفظ من كتبها، وتُحذف السجلات بعد 180 يومًا.",
          "Sahiplerin yazdığı ve botun anlamadığı ifadeler, sonra seçtikleri düğmeyle. Bir ifadeyi tek dokunuşla bir anlama ekleyin, bot bundan sonra anlar; kimin yazdığı tutulmaz ve kayıtlar 180 gün sonra silinir.",
        ),
        tiles: [{ label: c.w("Not understood yet", "لم تُفهم بعد", "Henüz anlaşılmayan"), value: count(c, groups.length) }],
      },
      ...(rows < total ? [{ title: null, tone: "info" as const, text: c.w(`From the latest ${UNMATCHED_READ} of ${total} rows. The rest show as these are added or ignored.`, `من أحدث ${UNMATCHED_READ} من ${total} سجلًا. يظهر الباقي كلما أُضيفت هذه أو تُجوهلت.`, `${total} kaydın en yeni ${UNMATCHED_READ} tanesinden. Bunlar eklendikçe veya yok sayıldıkça kalanı görünür.`) }] : []),
    ];
  },
  filters: (c) => [{ value: "open", label: c.w("Not understood yet", "لم تُفهم بعد", "Henüz anlaşılmayan") }, ...choices(c, QUESTIONS, MATCHED_STEPS), { value: "done", label: c.w("Lately added or ignored", "أُضيفت أو تُجوهلت مؤخرًا", "Son eklenen veya yok sayılan") }],
  list: async (c) => {
    const [{ groups }, done] = await Promise.all([openUnmatchedGroups(c.store, null), resolvedGroups(c)]);
    return [...groups, ...done].map((g) => ({
      id: keyOf(g),
      title: g.text,
      subtitle: g.status === "open" ? (g.chosen.length ? c.w(`Chosen next: ${intentName(c, g.chosen[0]!.intent)}`, `الاختيار التالي: ${intentName(c, g.chosen[0]!.intent)}`, `Sonra seçilen: ${intentName(c, g.chosen[0]!.intent)}`) : null) : g.mappedIntent ? intentName(c, g.mappedIntent) : null,
      status: groupState(c, g),
      meta: [word(c, QUESTIONS, g.step), times(c, g.count), moment(c, g.status === "open" ? g.lastAt : g.resolvedAt)],
      waiting: g.status === "open",
      filters: [g.step, g.status === "open" ? "open" : "done"],
    }));
  },
  detail: async (c, id) => {
    const row = rowOf(id);
    if (!row) return null;
    const same = (g: UnmatchedGroup) => g.step === row.step && g.normalized === row.normalized;
    const g = (await openUnmatchedGroups(c.store, row.step)).groups.find(same) ?? (await resolvedGroups(c)).find(same);
    if (!g) return null;
    const open = g.status === "open";
    const intents = STEP_INTENTS[g.step].map((intent) => ({ value: intent, label: intentName(c, intent) }));
    return {
      title: g.text,
      subtitle: word(c, QUESTIONS, g.step),
      status: groupState(c, g),
      actions: !open
        ? []
        : [
            ...(g.suggested ? [{ id: "add", label: c.w(`Add to ${intentName(c, g.suggested)} · ${word(c, TONGUES, g.lang)}`, `إضافة إلى ${intentName(c, g.suggested)} · ${word(c, TONGUES, g.lang)}`, `${intentName(c, g.suggested)} · ${word(c, TONGUES, g.lang)} olarak ekle`), tone: "primary" as const }] : []),
            {
              id: "map",
              label: g.suggested ? c.w("Another intent or language", "معنى أو لغة أخرى", "Başka anlam veya dil") : c.w("Add it to an intent", "إضافة إلى معنى", "Bir anlama ekle"),
              fields: [field.select("intent", c.w("Intent", "المعنى", "Anlam"), g.suggested ? intents : [{ value: "", label: c.w("Choose…", "اختر…", "Seçin…") }, ...intents], { required: true }), langField(c), field.text("text", c.w("Phrase", "العبارة", "İfade"), { required: true, max: 200 })],
              values: { intent: g.suggested ?? "", lang: g.lang, text: g.text },
            },
            { id: "ignore", label: c.w("Ignore", "تجاهل", "Yok say") },
          ],
      sections: [
        {
          title: null,
          facts: [
            fact(c.w("Typed", "عدد المرات", "Yazılma"), count(c, g.count)),
            fact(c.w("Last", "آخر مرة", "Son"), moment(c, g.lastAt)),
            fact(c.w("Dashboard in", "لغة لوحة التحكم", "Panel dili"), g.dashLangs.map((l) => languageName(c, l)).join(", ")),
            fact(c.w("Written in", "اللهجة", "Yazıldığı lehçe"), g.dialects.map((d) => word(c, TONGUES, d)).join(", ")),
            fact(c.w("Chosen next", "الاختيار التالي", "Sonra seçilen"), g.chosen.length ? g.chosen.map((x) => `${intentName(c, x.intent)} (${x.count})`).join(", ") : c.w("no button yet", "لم يُختر زر بعد", "henüz düğme yok")),
            fact(c.w("The dictionary finds now", "ما يجده القاموس الآن", "Sözlüğün şimdi bulduğu"), g.nowFound.slice(0, 4).map((i) => intentName(c, i)).join(", ")),
            g.mappedIntent ? fact(c.w("Added to", "أُضيفت إلى", "Eklendiği yer"), intentName(c, g.mappedIntent)) : null,
            fact(c.w("By", "بواسطة", "Yapan"), g.resolvedBy),
            fact(c.w("When", "متى", "Ne zaman"), moment(c, g.resolvedAt)),
          ],
        },
      ],
    };
  },
  acts: {
    add: {
      action: saves(mapBotUnmatchedAction),
      data: async (c, id, _values, form) => {
        const row = rowOf(id);
        const g = row && (await openUnmatchedGroups(c.store, row.step)).groups.find((one) => one.normalized === row.normalized);
        for (const [name, value] of Object.entries({ step: row?.step, normalized: row?.normalized, intent: g?.suggested, lang: g?.lang, text: g?.text })) form.set(name, value ?? "");
      },
    },
    map: {
      action: saves(mapBotUnmatchedAction),
      data: (_c, id, _values, form) => {
        const row = rowOf(id);
        form.set("step", row?.step ?? "");
        form.set("normalized", row?.normalized ?? "");
      },
    },
    ignore: {
      action: ignoreBotUnmatchedAction,
      data: async (c, id, _values, form) => {
        const row = rowOf(id);
        const g = row && (await openUnmatchedGroups(c.store, row.step)).groups.find((one) => one.normalized === row.normalized);
        for (const [name, value] of Object.entries({ step: row?.step, normalized: row?.normalized, text: g?.text })) form.set(name, value ?? "");
      },
    },
  },
};

/** What the actions say names an intent and its language in English (lib/bot/intents.ts): said without them in the others. */
export const botSays: readonly Says[] = [
  ["Added \"{}\" to {}. The bot understands it now.", "أُضيفت \"{}\" ويفهمها المساعد الآن.", "\"{}\" eklendi. Bot artık anlıyor."],
  ["\"{}\" is built in to {}; it was switched off and is on again.", "\"{}\" عبارة جاهزة كانت متوقفة وعادت للعمل.", "\"{}\" hazır bir ifade; kapalıydı, yeniden açıldı."],
  ["\"{}\" is already in {}.", "\"{}\" موجودة بالفعل.", "\"{}\" zaten var."],
  ["Choose one of the intents.", "اختر أحد المعاني.", "Anlamlardan birini seçin."],
  ["Choose one of this question's intents.", "اختر أحد معاني هذا السؤال.", "Bu sorunun anlamlarından birini seçin."],
  ["Choose the phrase's language.", "اختر لغة العبارة.", "İfadenin dilini seçin."],
  ["Type the phrase.", "اكتب العبارة.", "İfadeyi yazın."],
  ["Keep the phrase to {} characters.", "اجعل العبارة في حدود {} حرفًا.", "İfade en fazla {} karakter olabilir."],
  ["The phrase needs letters or numbers.", "يجب أن تحتوي العبارة على حروف أو أرقام.", "İfadede harf veya rakam olmalı."],
  ["That isn't a built-in phrase.", "هذه ليست عبارة جاهزة.", "Bu hazır bir ifade değil."],
  ["Unknown question.", "سؤال غير معروف.", "Bilinmeyen soru."],
  ["Unknown phrase.", "عبارة غير معروفة.", "Bilinmeyen ifade."],
  ["Choose at least one phrase.", "اختر عبارة واحدة على الأقل.", "En az bir ifade seçin."],
  ["Switched off: the bot no longer understands them here.", "تم الإيقاف: لم يعد المساعد يفهمها هنا.", "Kapatıldı: bot artık bunları burada anlamıyor."],
  ["Switched on again: the bot understands them.", "تم التشغيل من جديد: يفهمها المساعد.", "Yeniden açıldı: bot bunları anlıyor."],
  ["Removed from the dictionary.", "حُذفت من القاموس.", "Sözlükten kaldırıldı."],
];
