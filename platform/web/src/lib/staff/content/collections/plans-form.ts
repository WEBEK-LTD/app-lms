import { centsToDecimal } from "../../../catalog/money";
import { PERIOD_KEYS, paymentMonthsOf, periodOfMonths, type PeriodKey } from "../../../billing/periods";
import { suggestedPrice } from "../../../billing/suggested-prices";
import type { SwitchesSetting } from "../../../data/types";
import { field, section } from "../../../owner/content/build";
import type { Field, Section } from "../../../owner/content/types";
import {
  isIncludedFeature,
  limitDefName,
  mainPeriodOf,
  periodLeftToSuggestion,
  PLAN_FEATURES,
  PLAN_LIMITS,
  planFamily,
  planOffered,
  planPriceOf,
  STUDIO_ONLY_FEATURES,
  suggestedPlanPrice,
  SUPPORT_LEVELS,
  type Plan,
  type PlanInfo,
  type PlanLimitDef,
} from "../../../plans";
import { isStudioSwitch, LICENSE_FEATURE_SWITCHES, switchGroups, switchKey } from "../../../switches";
import { isYallaProduct } from "../../../yalla/types";
import { many, on, word } from "../build";
import type { AdminContent } from "../types";
import { centsOf, oddPriceText, periodMaths, periodWord, poundsHint, poundsOnlyText, type Priced, typedPrices } from "./money-kit";
import { enforcedText, featureName, LIMIT_WORDS, SUPPORT_WORDS, SWITCH_GROUPS, switchName } from "./plans-words";

/** 326 A plan's three forms on Admin › Plans: name and price, features and limits, what it offers. A Studio plan's are one. */

// Name and price

interface Row {
  on: boolean;
  usd: string;
  egp: string;
  /** Left to the suggested price, which is worked out again from the prices typed when it's saved. */
  suggested: boolean;
}

/** The other billing periods as the form starts them (the main one, hidden, waits for "Billed" to change). */
function periodRows(plan: PlanInfo): Record<PeriodKey, Row> {
  return Object.fromEntries(
    PERIOD_KEYS.map((k): [PeriodKey, Row] => {
      if (k === mainPeriodOf(plan)) return [k, { on: true, usd: "", egp: "", suggested: true }];
      if (periodLeftToSuggestion(plan, k)) {
        const s = suggestedPlanPrice(plan, k);
        return [k, { on: true, egp: s ? centsToDecimal(s.egpCents) : "", usd: s?.usdCents ? centsToDecimal(s.usdCents) : "", suggested: true }];
      }
      const p = plan.periods?.[k];
      return [k, { on: p?.on ?? false, egp: p?.egpCents ? centsToDecimal(p.egpCents) : "", usd: p?.usdCents ? centsToDecimal(p.usdCents) : "", suggested: false }];
    }),
  ) as Record<PeriodKey, Row>;
}

/** The plan's prices as saved, in dollars, or in pounds while it has pounds only. */
export function pricedPeriods(plan: PlanInfo): { priced: Priced[]; currency: "USD" | "EGP" } {
  const currency = plan.usdCents || !plan.priceCents ? "USD" : "EGP";
  const priced = PERIOD_KEYS.flatMap((key) => {
    const price = planPriceOf(plan, key);
    const cents = currency === "USD" ? price?.usdCents : price?.egpCents;
    return cents ? [{ key, months: paymentMonthsOf(key), cents }] : [];
  });
  return { priced, currency };
}

/** What can't be right in the plan's prices as saved, in words. */
export function oddText(c: AdminContent, plan: PlanInfo): string | null {
  const { priced, currency } = pricedPeriods(plan);
  return oddPriceText(c, priced, currency);
}

const BILLED: [string, readonly [string, string, string]][] = [
  ["1", ["Monthly", "كل شهر", "Aylık"]],
  ["6", ["Every 6 months", "كل 6 أشهر", "6 ayda bir"]],
  ["12", ["Yearly", "كل سنة", "Yıllık"]],
  ["24", ["Every 2 years", "كل سنتين", "2 yılda bir"]],
  ["36", ["Every 3 years", "كل 3 سنوات", "3 yılda bir"]],
  ["0", ["Once, for life", "مرة واحدة مدى الحياة", "Bir kez, ömür boyu"]],
];

export function priceFields(c: AdminContent, plan: PlanInfo, egpPerUsd: number | null): Field[] {
  const studio = planFamily(plan.id) === "studio";
  const rows = periodRows(plan);
  const { priced, currency } = pricedPeriods(plan);
  const maths = periodMaths(c, priced, currency);
  const main = mainPeriodOf(plan);
  const about = (k: PeriodKey): string => {
    const row = rows[k];
    const saved = plan.periods?.[k];
    const priceless = row.on && !centsOf(row.usd) && !centsOf(row.egp);
    return [
      k === main
        ? c.w("Left empty, it starts on a suggested price worked out from the plan's monthly or yearly price.", "لو تُرك فارغًا يبدأ بسعر مقترح محسوب من سعر الباقة الشهري أو السنوي.", "Boş bırakılırsa planın aylık veya yıllık fiyatından hesaplanan önerilen fiyatla başlar.")
        : row.suggested && !priceless
          ? c.w("Suggested price: edit it or keep it.", "سعر مقترح: عدّله أو اتركه كما هو.", "Önerilen fiyat: düzenleyin veya olduğu gibi bırakın.")
          : null,
      k !== main && priceless ? c.w("No price yet: not offered.", "لا يوجد سعر بعد، فلا تُعرض.", "Henüz fiyat yok: sunulmuyor.") : null,
      k !== main && row.on ? maths.get(k) : null,
      row.on && !row.suggested ? poundsOnlyText(c, saved, egpPerUsd) : null,
    ]
      .filter(Boolean)
      .join(" ");
  };
  const mainNote = [maths.get(main), !plan.onRequest ? poundsOnlyText(c, { egpCents: plan.priceCents, usdCents: plan.usdCents }, egpPerUsd) : null].filter(Boolean).join(" ");
  const odd = oddText(c, plan);
  const optional = c.w("Empty: the English text, or the built-in translation of the default plan.", "لو تُرك فارغًا يظهر النص الإنجليزي، أو الترجمة الجاهزة للباقة الأصلية.", "Boşsa: İngilizce metin veya varsayılan planın hazır çevirisi.");
  const texts = (lang: "ar" | "tr", title: string) =>
    section(title, [
      field.text(`${lang}Name`, c.w("Name", "الاسم", "Ad"), { max: 30, hint: optional }),
      field.text(`${lang}Tagline`, c.w("Tagline", "السطر التعريفي", "Slogan"), { max: 80 }),
      field.long(`${lang}Highlights`, c.w("What's included", "ما تشمله الباقة", "Plana dahil olanlar"), { hint: c.w("One line per point.", "كل نقطة في سطر.", "Her satıra bir madde.") }),
      field.text(`${lang}Price`, c.w("Price text", "نص السعر", "Fiyat metni"), { max: 30 }),
      field.text(`${lang}Badge`, c.w("Badge text", "نص الشارة", "Rozet metni"), { max: 24, hint: c.w("Empty: the built-in translation of Most popular, or the English badge.", "لو تُرك فارغًا: الترجمة الجاهزة لعبارة Most popular، أو الشارة الإنجليزية.", "Boşsa: Most popular'ın hazır çevirisi veya İngilizce rozet.") }),
    ]);
  return [
    ...section(c.w("Name and texts", "الاسم والنصوص", "Ad ve metinler"), [
      field.text("name", c.w("Name", "الاسم", "Ad"), { required: true, max: 30 }),
      field.text("tagline", c.w("Tagline", "السطر التعريفي", "Slogan"), { max: 80 }),
      field.long("highlights", c.w("What's included", "ما تشمله الباقة", "Plana dahil olanlar"), {
        hint: studio
          ? c.w(
              "One line per point. Empty: written from the plan's numbers, always as they are now, until you write your own. Our standard lines you leave in yours still follow the numbers; your own stay as you write them.",
              "كل نقطة في سطر. لو تُرك فارغًا يُكتب تلقائيًا من أرقام الباقة ويتغير معها حتى تكتب نصك. الأسطر الجاهزة التي تتركها تتبع الأرقام، وأسطرك تبقى كما كتبتها.",
              "Her satıra bir madde. Boşsa: kendi metninizi yazana kadar planın güncel sayılarından yazılır. Bıraktığınız hazır satırlar sayıları izler; kendi satırlarınız yazdığınız gibi kalır.",
            )
          : c.w(
              "One line per point on the pricing page. Our standard lines (“Up to 1,000 app users”, “Email support”) always say what the plan has now; your own stay as you write them.",
              "كل نقطة في سطر في صفحة الأسعار. الأسطر الجاهزة مثل “Up to 1,000 app users” و“Email support” تعرض دائمًا ما تشمله الباقة الآن، وأسطرك تبقى كما كتبتها.",
              "Fiyat sayfasında her satır bir maddedir. Hazır satırlar (“Up to 1,000 app users”, “Email support”) her zaman planın güncel içeriğini söyler; kendi satırlarınız yazdığınız gibi kalır.",
            ),
      }),
    ]),
    ...section(c.w("Price", "السعر", "Fiyat"), [
      odd ? field.info("oddPrices", odd) : null,
      field.select("pricing", c.w("Price", "السعر", "Fiyat"), [
        { value: "price", label: c.w("A price", "سعر محدد", "Bir fiyat") },
        { value: "request", label: c.w("On request", "عند الطلب", "Talep üzerine") },
      ]),
      field.money("usdPrice", c.w("Price in USD", "السعر بالدولار", "USD fiyatı"), { unit: "USD", hint: c.w("The price everyone sees and is charged by card.", "السعر الذي يراه الجميع ويُدفع بالبطاقة.", "Herkesin gördüğü ve karttan çekilen fiyat.") }),
      field.money("egpPrice", c.w("Price in EGP (optional)", "السعر بالجنيه (اختياري)", "EGP fiyatı (isteğe bağlı)"), { unit: "EGP", hint: poundsHint(c, plan.usdCents, egpPerUsd) }),
      field.select("months", c.w("Billed", "مدة الدفع", "Faturalama"), BILLED.map(([value, w]) => ({ value, label: c.w(...w) })), { hint: mainNote || undefined }),
      field.text("price", c.w("Price text", "نص السعر", "Fiyat metni"), { required: true, max: 30, hint: c.w("Shown instead of a price when the plan is On request.", "يظهر بدلًا من السعر عندما تكون الباقة عند الطلب.", "Plan talep üzerineyse fiyat yerine gösterilir.") }),
    ]),
    ...section(c.w("Other billing periods", "مدد دفع أخرى", "Diğer faturalama dönemleri"), [
      field.info(
        "periodsNote",
        c.w(
          "Clients choose among the periods with a price. A period you haven't priced starts on a suggested price, worked out from the plan's monthly or yearly price: edit it or keep it, and saving keeps it as yours. The price per month and the saving are worked out from the prices, against the shortest period.",
          "يختار العميل من المدد التي لها سعر. المدة التي لم تحدد سعرها تبدأ بسعر مقترح محسوب من سعر الباقة الشهري أو السنوي: عدّله أو اتركه، وعند الحفظ يصبح سعرك. السعر في الشهر ونسبة التوفير يُحسبان من الأسعار مقارنة بأقصر مدة.",
          "Müşteriler fiyatı olan dönemler arasından seçer. Fiyatlamadığınız dönem, planın aylık veya yıllık fiyatından hesaplanan önerilen fiyatla başlar: düzenleyin veya bırakın; kaydedince sizin fiyatınız olur. Aylık tutar ve tasarruf, en kısa döneme göre fiyatlardan hesaplanır.",
        ),
      ),
      ...PERIOD_KEYS.flatMap((k): Field[] => {
        const name = periodWord(c, k);
        const when = { field: "months", is: BILLED.map(([value]) => value).filter((value) => periodOfMonths(Number(value)) !== k) };
        return [
          field.switch(`period_${k}_on`, c.w(`Offer ${name.toLowerCase()}`, `عرض مدة: ${name}`, `Sun: ${name}`), { when, hint: about(k) || undefined }),
          field.money(`period_${k}_usd`, c.w(`USD for ${name.toLowerCase()}`, `السعر بالدولار: ${name}`, `USD, ${name}`), { when, unit: "USD" }),
          field.money(`period_${k}_egp`, c.w(`EGP for ${name.toLowerCase()} (optional)`, `السعر بالجنيه: ${name} (اختياري)`, `EGP, ${name} (isteğe bağlı)`), { when, unit: "EGP", hint: c.w("Empty: the dollars at the rate.", "لو تُرك فارغًا: سعر الدولار حسب سعر الصرف.", "Boşsa: doların kur karşılığı.") }),
        ];
      }),
    ]),
    ...section(c.w("On the pricing page", "في صفحة الأسعار", "Fiyat sayfasında"), [
      field.switch("featured", c.w("Highlight this plan, with a badge", "تمييز هذه الباقة بشارة", "Bu planı rozetle öne çıkar")),
      field.text("badge", c.w("Badge text", "نص الشارة", "Rozet metni"), { max: 24, hint: c.w("Empty: Most popular.", "لو تُرك فارغًا: Most popular.", "Boşsa: Most popular.") }),
      studio ? null : field.switch("offered", c.w("Shown to clients", "تظهر للعملاء", "Müşterilere gösterilir"), { hint: c.w("On the pricing page and in the dashboard. Hidden: clients don't see it or pay for it; apps on it keep it.", "في صفحة الأسعار ولوحة التحكم. لو كانت مخفية فلن يراها العملاء أو يدفعوا لها، والتطبيقات المشتركة فيها تحتفظ بها.", "Fiyat sayfasında ve panelde. Gizliyse müşteriler görmez ve ödeyemez; plandaki uygulamalar planı korur.") }),
    ]),
    ...texts("ar", c.w("In Arabic (optional)", "بالعربية (اختياري)", "Arapça (isteğe bağlı)")),
    ...texts("tr", c.w("In Turkish (optional)", "بالتركية (اختياري)", "Türkçe (isteğe bağlı)")),
  ];
}

export function priceValues(plan: PlanInfo): Record<string, string> {
  const text = (lang: "ar" | "tr") => {
    const t = plan.translations?.[lang];
    return { [`${lang}Name`]: t?.name ?? "", [`${lang}Tagline`]: t?.tagline ?? "", [`${lang}Highlights`]: t?.highlights?.join("\n") ?? "", [`${lang}Price`]: t?.price ?? "", [`${lang}Badge`]: t?.badge ?? "" };
  };
  return {
    name: plan.name,
    tagline: plan.tagline,
    highlights: plan.highlights.join("\n"),
    price: plan.price,
    pricing: plan.onRequest ? "request" : "price",
    egpPrice: plan.priceCents !== null ? centsToDecimal(plan.priceCents) : "",
    usdPrice: plan.usdCents !== null ? centsToDecimal(plan.usdCents) : "",
    months: String(plan.billingMonths),
    featured: on(plan.featured),
    badge: plan.badge ?? "",
    offered: on(planFamily(plan.id) === "studio" ? plan.offered === true : planOffered({ ...plan, archived: false })),
    ...text("ar"),
    ...text("tr"),
    ...Object.fromEntries(Object.entries(periodRows(plan)).flatMap(([k, row]) => [[`period_${k}_on`, on(row.on)], [`period_${k}_usd`, row.usd], [`period_${k}_egp`, row.egp]])),
  };
}

/**
 * What the website's form works out while the team types: a period left on
 * its suggested price follows the monthly and yearly prices typed now, and
 * says so (`period_6_suggested`).
 */
export function followSuggestions(plan: PlanInfo, form: FormData): void {
  const read = (name: string) => String(form.get(name) ?? "").trim();
  const main = periodOfMonths(Number(read("months"))) ?? "12";
  const before = periodRows(plan);
  const rows = Object.fromEntries(
    PERIOD_KEYS.map((k): [PeriodKey, Row] => {
      const typed = { on: form.get(`period_${k}_on`) === "on", usd: read(`period_${k}_usd`), egp: read(`period_${k}_egp`) };
      return [k, { ...typed, suggested: before[k].suggested && typed.usd === before[k].usd && typed.egp === before[k].egp }];
    }),
  ) as Record<PeriodKey, Row>;
  const own = (key: "1" | "12", currency: "usd" | "egp") => {
    if (key === main) return read("pricing") === "price" ? centsOf(read(`${currency}Price`)) : null;
    const row = rows[key];
    return !row.suggested && row.on ? centsOf(row[currency]) : null;
  };
  for (const k of PERIOD_KEYS) {
    if (k === main || !rows[k].suggested) continue;
    const usd = suggestedPrice({ month: own("1", "usd"), year: own("12", "usd") }, k, "USD");
    const egp = suggestedPrice({ month: own("1", "egp"), year: own("12", "egp") }, k, "EGP");
    if (!usd && !egp) continue;
    form.set(`period_${k}_usd`, usd ? centsToDecimal(usd) : "");
    form.set(`period_${k}_egp`, egp ? centsToDecimal(egp) : "");
    form.set(`period_${k}_suggested`, "1");
  }
}

/** The prices typed in a plan's form (`values`, its suggestions followed), worked out before anything is saved. */
export function typedPlanPrices(c: AdminContent, values: Record<string, string>, egpPerUsd: number | null): Section[] {
  const main = periodOfMonths(Number(values.months)) ?? "12";
  if (values.pricing !== "price") return [{ title: null, text: values.price || c.w("On request", "عند الطلب", "Talep üzerine") }];
  const typed = PERIOD_KEYS.filter((k) => k === main || values[`period_${k}_on`] === "on").map((key) => ({
    key,
    months: paymentMonthsOf(key),
    usd: (key === main ? values.usdPrice : values[`period_${key}_usd`]) ?? "",
    egp: (key === main ? values.egpPrice : values[`period_${key}_egp`]) ?? "",
  }));
  return typedPrices(c, typed, centsOf(values.usdPrice ?? "") || !centsOf(values.egpPrice ?? "") ? "USD" : "EGP", egpPerUsd, true);
}

// Features and limits

/** The features a plan's form ticks: not what every plan includes, nor Yalla's products (their own page's rules set them). */
const featuresOf = (plan: Plan) => PLAN_FEATURES.filter((f) => !isIncludedFeature(f.id) && !isYallaProduct(f.id) && (planFamily(plan) === "studio" ? f.id !== "studio" : !STUDIO_ONLY_FEATURES.includes(f.id)));

export function limitFields(c: AdminContent, plan: PlanInfo, defs: PlanLimitDef[]): Field[] {
  const studio = planFamily(plan.id) === "studio";
  const noLimit = c.w("Empty: no limit.", "لو تُرك فارغًا: بلا حد.", "Boşsa: sınır yok.");
  const hints: Partial<Record<string, string>> = {
    analyticsMonths: c.w("Empty: until the app is deleted. Daily totals; single events are kept 90 days on every plan.", "لو تُرك فارغًا: حتى حذف التطبيق. هذه للإجماليات اليومية، أما الأحداث المفردة فتُحفظ 90 يومًا في كل الباقات.", "Boşsa: uygulama silinene kadar. Günlük toplamlar içindir; tekil olaylar her planda 90 gün saklanır."),
    pages: c.w("Empty: no limit (the simple page editor keeps its template's 6 pages).", "لو تُرك فارغًا: بلا حد (محرر الصفحات البسيط يبقى على صفحات القالب الست).", "Boşsa: sınır yok (basit düzenleyici şablonun 6 sayfasını korur)."),
  };
  return [
    ...section(c.w("Features", "المزايا", "Özellikler"), [
      field.info("includedNote", c.w("Every plan includes “We publish for you”: we upload each build to Google Play and the App Store and send it for review.", "كل الباقات تشمل “ننشر بدلًا عنك”: نرفع كل نسخة إلى Google Play وApp Store ونرسلها للمراجعة.", "Her plan “Sizin için biz yayınlarız”ı içerir: her derlemeyi Google Play ve App Store'a yükler, incelemeye göndeririz.")),
      ...featuresOf(plan.id).map((f) => field.switch(`feature_${f.id}`, featureName(c, f.id), { hint: enforcedText(c, f.id, f.enforced) })),
    ]),
    ...section(c.w("Limits", "الحدود", "Sınırlar"), [
      ...PLAN_LIMITS.filter((l) => !studio || l.id !== "pages").map((l) => field[l.id === "storageGb" ? "decimal" : "whole"](l.id, c.w(...LIMIT_WORDS[l.id]), { hint: hints[l.id] ?? noLimit })),
      studio ? field.whole("studioPages", c.w("Pages per project", "الصفحات في كل مشروع", "Proje başına sayfa"), { hint: c.w("1 to 20. Empty: no limit.", "من 1 إلى 20. لو تُرك فارغًا: بلا حد.", "1 ile 20 arası. Boşsa: sınır yok.") }) : null,
    ]),
    ...section(
      c.w("Your own limits (handled by the team)", "حدود خاصة بكم (يتابعها الفريق)", "Kendi sınırlarınız (ekip takip eder)"),
      defs.map((d) => field.text(`extra_${d.id}`, limitDefName(d, c.lang), { hint: c.w("Empty: not on this plan. “unlimited”: no limit.", "لو تُرك فارغًا: غير موجود في هذه الباقة. اكتب unlimited ليكون بلا حد.", "Boşsa: bu planda yok. “unlimited”: sınır yok.") })),
    ),
    ...section(c.w("Shown to clients only (handled by the team)", "تظهر للعملاء فقط (يتابعها الفريق)", "Yalnızca müşterilere gösterilir (ekip takip eder)"), [
      field.whole("teamMembers", c.w("Team members", "أعضاء الفريق", "Ekip üyeleri"), { hint: noLimit }),
      field.select("support", c.w("Support", "الدعم", "Destek"), SUPPORT_LEVELS.map((s) => ({ value: s, label: c.w(...SUPPORT_WORDS[s]) }))),
      field.switch("accountManager", c.w("A dedicated account manager", "مدير حساب مخصص", "Özel hesap yöneticisi")),
      field.switch("customFeatures", c.w("Custom features on request", "مزايا خاصة عند الطلب", "Talep üzerine özel özellikler")),
    ]),
  ];
}

export function limitValues(plan: PlanInfo, defs: PlanLimitDef[]): Record<string, string> {
  const n = (value: number | null | undefined) => (typeof value === "number" ? String(value) : "");
  const l = plan.limits;
  return {
    ...Object.fromEntries(featuresOf(plan.id).map((f) => [`feature_${f.id}`, on(plan.features.includes(f.id))])),
    appUsers: n(l.appUsers),
    languages: n(l.languages),
    sources: n(l.sources),
    storageGb: n(l.storageGb),
    analyticsMonths: n(l.analyticsMonths),
    teamMembers: n(l.teamMembers),
    pages: n(l.pages),
    studioPages: n(l.studioPages),
    support: l.support,
    accountManager: on(l.accountManager),
    customFeatures: on(l.customFeatures),
    ...Object.fromEntries(defs.map((d) => [`extra_${d.id}`, plan.extraLimits && d.id in plan.extraLimits ? (plan.extraLimits[d.id] === null ? "unlimited" : String(plan.extraLimits[d.id])) : ""])),
  };
}

/** Each feature switched on, under the one name the website's form ticks them with. */
export function limitData(form: FormData): void {
  for (const f of PLAN_FEATURES) {
    if (form.get(`feature_${f.id}`) === "on") form.append("features", f.id);
    form.delete(`feature_${f.id}`);
  }
}

// What it offers

const LICENSED = new Set(LICENSE_FEATURE_SWITCHES.map((f) => switchKey("feature", f)));
/** What a plan's clients can choose: app types, websites and features, each with whether it's on. */
export function offerGroups(switches: SwitchesSetting | null, plan: Plan) {
  const off = switches?.offByPlan[plan] ?? [];
  return switchGroups().map((g) => ({
    kind: g.kind,
    items: g.items.filter((i) => !LICENSED.has(i.key) && (planFamily(plan) === "studio" || !isStudioSwitch(i.key))).map((i) => ({ key: i.key, label: i.label, on: !off.includes(i.key), offForEveryone: (switches?.off ?? []).includes(i.key) })),
  }));
}

export function offerFields(c: AdminContent, switches: SwitchesSetting | null, plan: PlanInfo): Field[] {
  return section(
    c.w(`What ${plan.name} offers`, `ما تقدمه باقة ${plan.name}`, `${plan.name} planının sundukları`),
    offerGroups(switches, plan.id).map((g, i) =>
      field.many(
        `on_${g.kind}`,
        word(c, SWITCH_GROUPS, g.kind),
        g.items.map((item) => ({ value: item.key, label: `${switchName(c, item.key, item.label)}${item.offForEveryone ? c.w(" (off for everyone)", " (متوقف للجميع)", " (herkes için kapalı)") : ""}` })),
        i === 0 ? { hint: c.w("Clients on this plan can choose what's ticked. Switches turn things off for everyone; the plan's features are set apart.", "يختار عملاء هذه الباقة مما هو محدد. صفحة التشغيل والإيقاف توقف الشيء للجميع، ومزايا الباقة تُحدد على حدة.", "Bu plandaki müşteriler işaretliler arasından seçer. Anahtarlar sayfası herkes için kapatır; planın özellikleri ayrıca belirlenir.") } : {},
      ),
    ),
  );
}
export const offerValues = (switches: SwitchesSetting | null, plan: Plan): Record<string, string> => Object.fromEntries(offerGroups(switches, plan).map((g) => [`on_${g.kind}`, many(g.items.filter((i) => i.on).map((i) => i.key))]));
/** Every one ticked, under the one name `on`. */
export function offerData(form: FormData): void {
  for (const kind of Object.keys(SWITCH_GROUPS)) {
    for (const key of form.getAll(`on_${kind}`)) form.append("on", key);
    form.delete(`on_${kind}`);
  }
}
