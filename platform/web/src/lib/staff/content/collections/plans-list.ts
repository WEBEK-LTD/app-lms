import { addPlanAction, archivePlanAction, duplicatePlanAction, movePlanAction, removePlanAction, saveRegularEditorAction } from "@/app/actions/admin-plans";
import { addStudioPlanAction, removeStudioPlanAction, resetPlanAction, savePlanAction, savePlanLimitsAction, saveStudioPlanAction } from "@/app/actions/admin-settings";
import { savePlanAvailabilityAction } from "@/app/actions/admin-switches";
import { PERIOD_KEYS } from "../../../billing/periods";
import { usdCentsOf } from "../../../billing/prices";
import { formValues, type FormState } from "../../../forms";
import { count, fact, field, saves, section } from "../../../owner/content/build";
import type { Action, Section } from "../../../owner/content/types";
import {
  cleanLimitDefs,
  isAddedPlan,
  isPlan,
  limitDefName,
  mainPeriodOf,
  PLAN_LIMITS,
  periodIsSuggested,
  planFamily,
  planOffered,
  planPeriods,
  planPriceOf,
  plansInOrder,
  plansShown,
  plansWith,
  REALTY_PLAN,
  REGULAR_PLANS,
  STUDIO_PLANS,
  STUDIO_PLANS_SHOWN,
  type Plan,
  type PlanFamily,
  type PlanInfo,
} from "../../../plans";
import { regularEditorOpen } from "../../../regular-editor";
import { platformSetting, yallappBilling } from "../../../settings/platform";
import { getSwitches } from "../../../switches";
import { yallaRuleOf } from "../../../yalla/rules";
import { YALLA_ITEMS } from "../../../yalla/types";
import type { StaffContext } from "../../api/http";
import { button, money, status, word } from "../build";
import type { AdminCollection, AdminContent, Says } from "../types";
import { noticed, periodMaths, periodWord, PRICE_SAYS, priceColumns, spoken, thenSays, YES } from "./money-kit";
import { followSuggestions, limitData, limitFields, limitValues, oddText, offerData, offerFields, offerGroups, offerValues, priceFields, pricedPeriods, priceValues, typedPlanPrices } from "./plans-form";
import { featureName, LIMIT_WORDS, SUPPORT_WORDS, SWITCH_GROUPS, switchName } from "./plans-words";
import { ruleText, yallaName } from "./plans-yalla-words";

/** 326 Admin › Plans: the plans of regular apps and of Yallapp Studio, each with its prices, features, limits and what it offers. */

const familyOf = (c: AdminContent): PlanFamily => (c.picked.family === "studio" ? "studio" : "regular");

async function plansNow(c: AdminContent) {
  const [edits, billing, extras, licenses] = await Promise.all([platformSetting(c.store, "plans", { fresh: true }), yallappBilling(c.store, { fresh: true }), platformSetting(c.store, "planExtras", { fresh: true }), c.store.listLicenses()]);
  const plans = plansWith(edits?.value);
  return { saved: edits?.value ?? {}, plans, egpPerUsd: billing.egpPerUsd, defs: cleanLimitDefs(extras?.value), licenses, shown: (family: PlanFamily) => plansInOrder(plansShown(family, edits?.value), plans) };
}
type PlansNow = Awaited<ReturnType<typeof plansNow>>;

const UNITS = { "1": ["month", "شهر", "ay"], "6": ["6 months", "6 أشهر", "6 ay"], "12": ["year", "سنة", "yıl"], "24": ["2 years", "سنتان", "2 yıl"], "36": ["3 years", "3 سنوات", "3 yıl"], lifetime: ["lifetime", "مدى الحياة", "ömür boyu"] } as const;

/** "EGP 4,800 / year", its dollars, and the periods clients choose from. */
function priceOf(c: AdminContent, plan: PlanInfo, egpPerUsd: number | null) {
  const price = planPriceOf(plan);
  const usd = price ? usdCentsOf(price, egpPerUsd) : null;
  const periods = planPeriods(plan).map((p) => periodWord(c, p.key));
  const suggested = PERIOD_KEYS.filter((k) => periodIsSuggested(plan, k)).length;
  return {
    main: price ? `${money(c, price.egpCents, "EGP")} / ${c.w(UNITS[mainPeriodOf(plan)][0], UNITS[mainPeriodOf(plan)][1], UNITS[mainPeriodOf(plan)][2])}` : plan.price,
    usd: usd === null ? null : plan.usdCents === null ? c.w(`${money(c, usd, "USD")} at the rate (pounds only saved)`, `${money(c, usd, "USD")} حسب سعر الصرف (محفوظ بالجنيه فقط)`, `kurla ${money(c, usd, "USD")} (yalnızca EGP kayıtlı)`) : money(c, usd, "USD"),
    periods: periods.length > 1 ? `${periods.join(" · ")}${suggested ? c.w(` (${suggested} at a suggested price)`, ` (منها ${suggested} بسعر مقترح)`, ` (${suggested} tanesi önerilen fiyatla)`) : ""}` : null,
  };
}

const stateOf = (c: AdminContent, plan: PlanInfo) =>
  plan.archived
    ? status(c.w("Archived", "مؤرشفة", "Arşivlendi"), "warn")
    : planOffered(plan)
      ? status(c.w("Offered", "معروضة", "Sunuluyor"), "success")
      : planFamily(plan.id) === "studio"
        ? status(c.w("Not offered", "غير معروضة", "Sunulmuyor"))
        : status(c.w("Hidden", "مخفية", "Gizli"));

/** A Studio plan the team hasn't named yet goes by its place. */
const nameOf = (c: AdminContent, now: PlansNow, id: Plan) => {
  const place = (STUDIO_PLANS as readonly string[]).indexOf(id) + 1;
  return place && !now.saved[id]?.name && id !== REALTY_PLAN ? c.w(`Studio plan ${place}`, `باقة Studio رقم ${place}`, `Studio planı ${place}`) : now.plans[id].name;
};

const appsOn = (now: PlansNow, id: Plan) => now.licenses.filter((l) => l.plan === id || l.nextPlan === id).length;

/** Whether a client is or was on the plan: then it can be archived, never removed. */
async function everUsed(c: AdminContent, now: PlansNow, id: Plan): Promise<boolean> {
  return appsOn(now, id) > 0 || (await c.store.listPlanPayments({ deleted: "with", limit: 100_000 })).some((p) => p.plan === id);
}

const full = (c: AdminContent, now: PlansNow, family: PlanFamily) => now.shown(family).length >= (family === "studio" ? STUDIO_PLANS : REGULAR_PLANS).length;

// Where its actions send the browser, in words.
const FULL = "There's no room for another plan in this family. Remove or reuse one first.";
const ADDED = "Plan added. It's hidden until you give it its own name and offer it.";
const USED = "Clients are or were on this plan, so it can't be removed. Archive it instead: it leaves the pricing page and its clients keep it.";
const ARCHIVED = "Archived. New clients don't see it; the apps on it keep it and can renew it.";
const BROUGHT_BACK = "Brought back. It's offered again if it's shown to clients.";
const planNotice = (to: URL): FormState | null => {
  const said = (name: string) => to.searchParams.get(name);
  if (to.pathname !== "/admin/plans") return null;
  if (said("added") === "full") return { message: FULL };
  if (said("added") === "1") return { ok: true, message: ADDED };
  if (said("removed") === "used") return { message: USED };
  if (said("archived")) return { ok: true, message: said("archived") === "1" ? ARCHIVED : BROUGHT_BACK };
  return null;
};

/** Studio's has no answer of its own: whether a plan came is read again. */
const addStudio = async (_data: FormData, staff: StaffContext): Promise<FormState> => {
  const shown = async () => plansShown("studio", (await platformSetting(staff.deps.store, "plans", { fresh: true }))?.value).length;
  const before = await shown();
  await addStudioPlanAction();
  return (await shown()) > before ? { ok: true, message: ADDED } : { message: FULL };
};

/** A save of the plan, with a word about prices that can't be right. */
const saveChecked = async (data: FormData, staff: StaffContext): Promise<FormState> => {
  const id = String(data.get("plan"));
  const state = await saves(id.startsWith("studio") ? saveStudioPlanAction : savePlanAction)(data);
  if (!state.ok || !isPlan(id)) return state;
  const c = { lang: staff.lang, k: spoken(staff, PLAN_SAYS), w: (en: string, ar: string, tr: string) => (staff.lang === "ar" ? ar : staff.lang === "tr" ? tr : en) } as AdminContent;
  const odd = oddText(c, plansWith((await platformSetting(staff.deps.store, "plans", { fresh: true }))?.value)[id]);
  return odd ? { ...state, message: `${c.k(state.message ?? "")} ${odd}` } : state;
};

/** The prices of every period, as the pricing page works them out. */
function pricesSection(c: AdminContent, plan: PlanInfo): Section {
  const { priced, currency } = pricedPeriods(plan);
  const maths = periodMaths(c, priced, currency);
  return {
    title: c.w("Prices", "الأسعار", "Fiyatlar"),
    text: planPeriods(plan).length ? null : plan.price,
    table: {
      columns: priceColumns(c),
      rows: planPeriods(plan).map((p) => ({
        cells: [`${periodWord(c, p.key)}${periodIsSuggested(plan, p.key) ? c.w(" (suggested)", " (مقترح)", " (önerilen)") : ""}`, money(c, p.price.usdCents, "USD"), money(c, p.price.egpCents, "EGP"), maths.get(p.key) ?? ""],
      })),
    },
  };
}

function limitsSection(c: AdminContent, now: PlansNow, plan: PlanInfo): Section {
  const none = c.w("No limit", "بلا حد", "Sınır yok");
  const shown = (value: number | null | undefined) => (typeof value === "number" ? count(c, value) : none);
  const studio = planFamily(plan.id) === "studio";
  return {
    title: c.w("Features and limits", "المزايا والحدود", "Özellikler ve sınırlar"),
    text: plan.features.map((f) => featureName(c, f)).join(" · "),
    facts: [
      ...PLAN_LIMITS.filter((l) => !studio || l.id !== "pages").map((l) => fact(c.w(...LIMIT_WORDS[l.id]), l.id === "analyticsMonths" && plan.limits.analyticsMonths === null ? c.w("Until the app is deleted", "حتى حذف التطبيق", "Uygulama silinene kadar") : shown(plan.limits[l.id]))),
      studio ? fact(c.w("Pages per project", "الصفحات في كل مشروع", "Proje başına sayfa"), shown(plan.limits.studioPages)) : null,
      ...now.defs.filter((d) => plan.extraLimits && d.id in plan.extraLimits).map((d) => fact(limitDefName(d, c.lang), shown(plan.extraLimits![d.id]))),
      fact(c.w("Team members", "أعضاء الفريق", "Ekip üyeleri"), shown(plan.limits.teamMembers)),
      fact(c.w("Support", "الدعم", "Destek"), c.w(...SUPPORT_WORDS[plan.limits.support])),
      fact(c.w("A dedicated account manager", "مدير حساب مخصص", "Özel hesap yöneticisi"), plan.limits.accountManager ? YES(c) : null),
      fact(c.w("Custom features on request", "مزايا خاصة عند الطلب", "Talep üzerine özel özellikler"), plan.limits.customFeatures ? YES(c) : null),
    ],
    actions: studio ? [] : [button("limits", c.w("Change features and limits", "تعديل المزايا والحدود", "Özellikleri ve sınırları değiştir"), { fields: limitFields(c, plan, now.defs), values: limitValues(plan, now.defs) })],
  };
}

export const plans: AdminCollection = {
  id: "plans",
  icon: "workspace_premium",
  group: "money",
  permission: "view",
  change: "plans.edit",
  modern: true,
  label: (c) => c.w("Plans", "الباقات", "Planlar"),
  picksOn: "list",
  picks: (c) => [
    {
      name: "family",
      label: c.w("Plans of", "باقات", "Planlar"),
      options: [
        { value: "regular", label: c.w("Regular apps", "التطبيقات العادية", "Normal uygulamalar") },
        { value: "studio", label: c.w("Yallapp Studio", "مشاريع Yallapp Studio", "Yallapp Studio") },
      ],
      value: "regular",
    },
  ],
  head: async (c) => {
    const family = familyOf(c);
    const [now, open] = await Promise.all([plansNow(c), regularEditorOpen(c.store, { fresh: true })]);
    return [
      {
        title: null,
        text: c.w(
          "What each plan costs and includes. Changes show on the pricing page at once, and the platform, the builds, the hosted API, the plugin and the app hold to them.",
          "سعر كل باقة وما تشمله. تظهر التغييرات في صفحة الأسعار فورًا، وتلتزم بها المنصة والنسخ والخادم المستضاف والإضافة والتطبيق.",
          "Her planın fiyatı ve içeriği. Değişiklikler fiyat sayfasında hemen görünür; platform, derlemeler, barındırılan API, eklenti ve uygulama bunlara uyar.",
        ),
        facts: [
          { label: c.w("Storage packs", "حزم المساحة", "Depolama paketleri"), value: c.w("Sizes and prices", "الأحجام والأسعار", "Boyutlar ve fiyatlar"), to: { collection: "plan-packs" } },
          { label: c.w("Limits and lifetime", "الحدود ومدى الحياة", "Sınırlar ve ömür boyu"), value: c.w("Your own limits, the lifetime note", "حدودكم الخاصة وملاحظة مدى الحياة", "Kendi sınırlarınız, ömür boyu notu"), to: { collection: "plan-limits" } },
          { label: c.w("Free trial", "التجربة المجانية", "Ücretsiz deneme"), value: c.w("The days a first plan starts with", "الأيام التي تبدأ بها أول باقة", "İlk planın başladığı günler"), to: { collection: "plan-trial" } },
          { label: c.w("Plan payments", "دفع الباقات", "Plan ödemeleri"), value: c.w("The ways to pay and the exchange rate", "طرق الدفع وسعر الصرف", "Ödeme yolları ve döviz kuru"), to: { collection: "plan-payments" } },
        ],
      },
      {
        title: c.w("How prices work", "كيف تعمل الأسعار", "Fiyatlar nasıl çalışır"),
        text: c.w(
          "A price lets clients pay online once card payments for plans are on. Prices are in US dollars: everyone sees them and is charged them by card. Pounds are optional, the price for paying in pounds (Kashier, Fawaterk); left empty, they are the dollars at the exchange rate (Settings › Payments). A price saved before dollars came first, with pounds only, is marked until you enter its dollars. Regular apps and Studio projects have separate plans: a Studio project is paid on a Studio plan only.",
          "عند تحديد سعر يستطيع العميل الدفع أونلاين إذا كان دفع الباقات بالبطاقة يعمل. الأسعار بالدولار: يراها الجميع وتُدفع بالبطاقة. السعر بالجنيه اختياري وهو للدفع بالجنيه (Kashier أو Fawaterk)، ولو تُرك فارغًا يُحسب من الدولار حسب سعر الصرف (الإعدادات › المدفوعات). السعر القديم المحفوظ بالجنيه فقط يظهر بعلامة حتى تكتب سعره بالدولار. للتطبيقات العادية باقات ولمشاريع Studio باقات أخرى، ولا يُدفع مشروع Studio إلا على باقة Studio.",
          "Fiyat girildiğinde, planlar için kart ödemesi açıksa müşteriler çevrimiçi ödeyebilir. Fiyatlar ABD dolarıdır: herkes bunu görür ve karttan bu çekilir. EGP isteğe bağlıdır ve EGP ile ödeme içindir (Kashier, Fawaterk); boşsa doların kur karşılığıdır (Ayarlar › Ödemeler). Yalnızca EGP ile kayıtlı eski fiyat, dolarını girene kadar işaretlenir. Normal uygulamaların ve Studio projelerinin planları ayrıdır: Studio projesi yalnızca Studio planıyla ödenir.",
        ),
      },
      ...(family === "regular"
        ? [
            {
              title: c.w("The regular editor for new customers", "المحرر العادي للعملاء الجدد", "Yeni müşteriler için normal düzenleyici"),
              text: c.w(
                "Closed: the website and a new account show Yallapp Studio and its plans only. Customers who already have a regular app or plan keep the editor, their plans and prices and can add another app, and so do agencies and their clients. Nothing is deleted: opening it brings everything back at once.",
                "عند الإغلاق يعرض الموقع والحسابات الجديدة Yallapp Studio وباقاته فقط. من لديه تطبيق عادي أو باقة عادية يحتفظ بالمحرر وباقاته وأسعاره ويستطيع إضافة تطبيق آخر، وكذلك الوكالات وعملاؤها. لا يُحذف شيء، وعند الفتح يعود كل شيء فورًا.",
                "Kapalıyken web sitesi ve yeni hesaplar yalnızca Yallapp Studio'yu ve planlarını gösterir. Normal uygulaması veya planı olan müşteriler düzenleyiciyi, planlarını ve fiyatlarını korur ve başka uygulama ekleyebilir; ajanslar ve müşterileri de öyle. Hiçbir şey silinmez: açınca her şey hemen geri gelir.",
              ),
              facts: [fact(c.w("Now", "الآن", "Şu anda"), open ? c.w("Open", "مفتوح", "Açık") : c.w("Closed", "مغلق", "Kapalı"))],
              actions: [
                button("regular-editor", c.w("Open or close it", "فتح أو إغلاق", "Aç veya kapat"), {
                  fields: [field.select("open", c.w("The regular editor for new customers", "المحرر العادي للعملاء الجدد", "Yeni müşteriler için normal düzenleyici"), [{ value: "yes", label: c.w("Open", "مفتوح", "Açık") }, { value: "no", label: c.w("Closed", "مغلق", "Kapalı") }])],
                  values: { open: open ? "yes" : "no" },
                }),
              ],
            } satisfies Section,
            ...(open ? [] : [{ title: null, tone: "warn" as const, text: c.w("New customers don't see these plans now. They're sold only to the customers who keep the regular editor, and your changes here still count for them.", "لا يرى العملاء الجدد هذه الباقات الآن. تُباع فقط لمن يحتفظ بالمحرر العادي، وتغييراتك هنا تسري عليهم.", "Yeni müşteriler bu planları şu anda görmüyor. Yalnızca normal düzenleyiciyi koruyan müşterilere satılır ve buradaki değişiklikler onlar için geçerlidir.") }]),
          ]
        : []),
      ...(full(c, now, family) ? [{ title: null, text: family === "studio" ? c.w("Every place for a Studio plan is taken. Remove a plan you added to add another.", "لا يوجد مكان لباقة Studio أخرى. احذف باقة أضفتها لتضيف غيرها.", "Studio planı için tüm yerler dolu. Yenisini eklemek için eklediğiniz bir planı kaldırın.") : c.w("Every place for a regular plan is taken. Remove a plan you added to add another.", "لا يوجد مكان لباقة عادية أخرى. احذف باقة أضفتها لتضيف غيرها.", "Normal plan için tüm yerler dolu. Yenisini eklemek için eklediğiniz bir planı kaldırın.") }] : []),
    ];
  },
  tools: async (c) => {
    const family = familyOf(c);
    const now = await plansNow(c);
    // In a plan's form: what the website works out while the prices are typed.
    const check = button("check-prices", c.w("Check the prices", "مراجعة الأسعار", "Fiyatları kontrol et"), { withForm: true });
    if (full(c, now, family)) return [check];
    if (family === "studio") return [check, button("add-studio", c.w("Add a Studio plan", "إضافة باقة Studio", "Studio planı ekle"))];
    return [
      check,
      button("add", c.w("Add a plan", "إضافة باقة", "Plan ekle"), {
        fields: [
          field.select("from", c.w("Start a new plan from", "ابدأ الباقة الجديدة من", "Yeni planı şundan başlat"), now.shown("regular").map((id) => ({ value: id, label: now.plans[id].name })), {
            hint: c.w("A copy of its features, limits, texts and prices, hidden until you give it its own name and show it.", "نسخة من مزاياها وحدودها ونصوصها وأسعارها، مخفية حتى تعطيها اسمًا خاصًا وتعرضها.", "Özelliklerinin, sınırlarının, metinlerinin ve fiyatlarının kopyası; kendi adını verip gösterene kadar gizlidir."),
          }),
        ],
        values: { from: now.shown("regular")[0]! },
      }),
    ];
  },
  list: async (c) => {
    const now = await plansNow(c);
    return now.shown(familyOf(c)).map((id) => {
      const plan = now.plans[id];
      const price = priceOf(c, plan, now.egpPerUsd);
      return {
        id,
        title: nameOf(c, now, id),
        subtitle: [price.main, price.usd].filter(Boolean).join(" · "),
        status: stateOf(c, plan),
        meta: [price.periods, now.saved[id] && !isAddedPlan(id) ? c.w("Edited", "معدّلة", "Düzenlendi") : null],
      };
    });
  },
  detail: async (c, id) => {
    const now = await plansNow(c);
    const family = isPlan(id) ? planFamily(id) : "regular";
    const shown = now.shown(family);
    if (!isPlan(id) || !shown.includes(id)) return null;
    const plan = now.plans[id];
    const studio = family === "studio";
    const [switches, yalla, used] = await Promise.all([getSwitches(c.store, { fresh: true }), platformSetting(c.store, "yallaProducts", { fresh: true }), isAddedPlan(id) ? everUsed(c, now, id) : true]);
    const price = priceOf(c, plan, now.egpPerUsd);
    const on = appsOn(now, id);
    const odd = oddText(c, plan);
    const offers = offerGroups(switches, id);
    const off = offers.flatMap((g) => g.items.filter((i) => !i.on || i.offForEveryone));
    const actions: (Action | null)[] = [
      shown[0] === id ? null : button("lower", c.w("Move lower", "تحريك إلى الأقل", "Alta taşı")),
      shown.at(-1) === id ? null : button("higher", c.w("Move higher", "تحريك إلى الأعلى", "Üste taşı")),
      button("duplicate", c.w("Duplicate", "نسخ", "Çoğalt")),
      plan.archived ? button("unarchive", c.w("Bring back", "إرجاع", "Geri getir"), { tone: "primary" }) : button("archive", c.w("Archive", "أرشفة", "Arşivle")),
      now.saved[id] && !isAddedPlan(id) ? button("reset", c.w("Back to the default plan", "الرجوع إلى الباقة الأصلية", "Varsayılan plana dön"), { confirm: c.w(`Put ${plan.name} back to its default texts, prices, features and limits?`, `هل تريد إرجاع ${plan.name} إلى نصوصها وأسعارها ومزاياها وحدودها الأصلية؟`, `${plan.name} varsayılan metinlerine, fiyatlarına, özelliklerine ve sınırlarına dönsün mü?`) }) : null,
    ];
    return {
      title: nameOf(c, now, id),
      subtitle: [price.main, price.usd].filter(Boolean).join(" · "),
      status: stateOf(c, plan),
      sections: [
        ...(odd ? [{ title: null, tone: "warn" as const, text: odd }] : []),
        {
          title: c.w("The plan", "الباقة", "Plan"),
          text: plan.tagline,
          facts: [
            fact(c.w("Clients choose", "يختار العميل من", "Müşteriler seçer"), price.periods),
            fact(c.w("Apps on this plan", "التطبيقات على هذه الباقة", "Bu plandaki uygulamalar"), count(c, on)),
            fact(c.w("Archived", "مؤرشفة", "Arşivlendi"), plan.archived ? c.w("Hidden from new sales", "مخفية عن المبيعات الجديدة", "Yeni satışlarda gizli") : null),
            fact(c.w("Badge on its card", "الشارة على بطاقتها", "Kartındaki rozet"), plan.featured ? plan.badge || "Most popular" : null),
          ],
          actions,
        },
        pricesSection(c, plan),
        { title: c.w("What's included", "ما تشمله الباقة", "Plana dahil olanlar"), lines: plan.highlights.map((title) => ({ title })) },
        {
          title: c.w("Yalla LMS, Yalla Exams & theme", "Yalla LMS وYalla Exams والقالب", "Yalla LMS, Yalla Exams ve tema"),
          text: c.w(`What clients on ${plan.name} get.`, `ما يحصل عليه عملاء ${plan.name}.`, `${plan.name} müşterilerinin aldıkları.`),
          facts: YALLA_ITEMS.map((item) => ({ label: yallaName(c, item), value: ruleText(c, yallaRuleOf(yalla?.value, now.plans, id, item)), to: { collection: "yalla-rules", item: id } })),
        },
        limitsSection(c, now, plan),
        {
          title: c.w(`What ${plan.name} offers`, `ما تقدمه باقة ${plan.name}`, `${plan.name} planının sundukları`),
          text: off.length ? null : c.w("Everything is offered: every app type, website and feature.", "كل شيء متاح: كل أنواع التطبيقات والمواقع والمزايا.", "Her şey sunuluyor: tüm uygulama türleri, web siteleri ve özellikler."),
          facts: offers.map((g) => fact(word(c, SWITCH_GROUPS, g.kind), c.w(`${g.items.filter((i) => i.on).length} of ${g.items.length}`, `${g.items.filter((i) => i.on).length} من ${g.items.length}`, `${g.items.filter((i) => i.on).length} / ${g.items.length}`))),
          lines: off.map((i) => ({ title: switchName(c, i.key, i.label), status: status(i.offForEveryone ? c.w("Off for everyone", "متوقف للجميع", "Herkes için kapalı") : c.w("Not in this plan", "ليس في هذه الباقة", "Bu planda yok")) })),
          actions: studio ? [] : [button("offers", c.w("Change what it offers", "تعديل ما تقدمه", "Sunduklarını değiştir"), { fields: offerFields(c, switches, plan), values: offerValues(switches, id) })],
        },
      ],
      canDelete: isAddedPlan(id) && !used && !plan.offered && (!studio || (STUDIO_PLANS as readonly string[]).indexOf(id) >= STUDIO_PLANS_SHOWN),
      deleteText: c.w("No client was ever on this plan. It's removed for good.", "لم يشترك أي عميل في هذه الباقة. ستُحذف نهائيًا.", "Bu planda hiç müşteri olmadı. Kalıcı olarak kaldırılır."),
    };
  },
  form: async (c, id) => {
    if (!isPlan(id)) return null;
    const now = await plansNow(c);
    if (!now.shown(planFamily(id)).includes(id)) return null;
    const plan = now.plans[id];
    const price = priceFields(c, plan, now.egpPerUsd);
    if (planFamily(id) === "regular") return { fields: price, values: priceValues(plan) };
    const switches = await getSwitches(c.store, { fresh: true });
    return {
      fields: [
        ...section(c.w("Offered to Studio projects", "عرضها لمشاريع Studio", "Studio projelerine sunulur"), [
          field.switch("offered", c.w("Offered", "معروضة", "Sunuluyor"), { hint: c.w("Studio projects see and pay only offered plans. Give the plan its own name and price first.", "ترى مشاريع Studio الباقات المعروضة فقط وتدفع لها. أعطِ الباقة اسمًا وسعرًا أولًا.", "Studio projeleri yalnızca sunulan planları görür ve öder. Önce plana kendi adını ve fiyatını verin.") }),
        ]),
        ...price,
        ...limitFields(c, plan, now.defs),
        ...offerFields(c, switches, plan),
      ],
      values: { ...priceValues(plan), ...limitValues(plan, now.defs), ...offerValues(switches, id) },
    };
  },
  save: {
    action: saveChecked,
    data: async (c, _sent, id, form) => {
      if (!isPlan(id)) return;
      form.set("plan", id);
      followSuggestions((await plansNow(c)).plans[id], form);
      if (planFamily(id) === "regular") form.set("visibility", "1");
      else {
        limitData(form);
        offerData(form);
      }
    },
  },
  remove: {
    action: (data) => (String(data.get("plan")).startsWith("studio") ? removeStudioPlanAction(data) : noticed(removePlanAction, planNotice)(data, undefined as never)),
    data: (_c, id, form) => form.set("plan", id),
  },
  move: {
    // The list runs from the lowest plan to the highest.
    action: movePlanAction,
    data: (_c, id, step, form) => {
      form.set("plan", id);
      form.set("direction", step === "up" ? "down" : "up");
    },
  },
  acts: {
    "check-prices": {
      action: async (data) => ({ ok: true, values: formValues(data) }),
      data: async (c, _id, _v, form) => {
        const id = form.get("id");
        if (isPlan(id)) followSuggestions((await plansNow(c)).plans[id], form);
      },
      shows: async (c, state) => typedPlanPrices(c, (state || {}).values ?? {}, (await yallappBilling(c.store, { fresh: true })).egpPerUsd),
    },
    "regular-editor": { action: saves(saveRegularEditorAction) },
    add: { action: noticed(addPlanAction, planNotice) },
    "add-studio": { action: addStudio },
    lower: { action: movePlanAction, data: (_c, id, _v, form) => (form.set("plan", id), form.set("direction", "down")) },
    higher: { action: movePlanAction, data: (_c, id, _v, form) => (form.set("plan", id), form.set("direction", "up")) },
    duplicate: { action: noticed(duplicatePlanAction, planNotice), data: (_c, id, _v, form) => form.set("plan", id) },
    archive: { action: noticed(archivePlanAction, planNotice), data: (_c, id, _v, form) => (form.set("plan", id), form.set("archive", "1")) },
    unarchive: { action: noticed(archivePlanAction, planNotice), data: (_c, id, _v, form) => (form.set("plan", id), form.set("archive", "0")) },
    reset: { action: thenSays(resetPlanAction, "The plan is back to its defaults."), data: (_c, id, _v, form) => form.set("plan", id) },
    limits: { action: saves(savePlanLimitsAction), data: (_c, id, _v, form) => (form.set("plan", id), limitData(form)) },
    offers: { action: saves(savePlanAvailabilityAction), data: (_c, id, _v, form) => (form.set("plan", id), offerData(form)) },
  },
};

export const PLAN_SAYS: Says[] = [
  [FULL, "لا يوجد مكان لباقة أخرى في هذه المجموعة. احذف باقة أو استخدم واحدة موجودة.", "Bu grupta başka plan için yer yok. Önce birini kaldırın veya yeniden kullanın."],
  [ADDED, "أُضيفت الباقة. تبقى مخفية حتى تعطيها اسمًا خاصًا وتعرضها.", "Plan eklendi. Kendi adını verip sunana kadar gizlidir."],
  [USED, "اشترك عملاء في هذه الباقة، لذلك لا يمكن حذفها. أرشفها بدلًا من ذلك: تختفي من صفحة الأسعار ويحتفظ بها عملاؤها.", "Bu planda müşteriler var veya vardı, bu yüzden kaldırılamaz. Bunun yerine arşivleyin: fiyat sayfasından çıkar, müşterileri planı korur."],
  [ARCHIVED, "تمت الأرشفة. لا يراها العملاء الجدد، والتطبيقات المشتركة فيها تحتفظ بها ويمكنها تجديدها.", "Arşivlendi. Yeni müşteriler görmez; plandaki uygulamalar planı korur ve yenileyebilir."],
  [BROUGHT_BACK, "رجعت الباقة. تُعرض من جديد إذا كانت ظاهرة للعملاء.", "Geri getirildi. Müşterilere gösteriliyorsa yeniden sunulur."],
  ["The plan is back to its defaults.", "رجعت الباقة إلى إعداداتها الأصلية.", "Plan varsayılanlarına döndü."],
  ["{} costs less than {}.", "{} أقل من {}.", "{}, {} fiyatından daha ucuz."],
  ["{} costs more a month than {}.", "{} يكلف في الشهر أكثر من {}.", "{}, aylık olarak {} fiyatından daha pahalı."],
  ["{} saved. It's hidden: clients don't see it.", "تم حفظ {}. الباقة مخفية ولا يراها العملاء.", "{} kaydedildi. Gizli: müşteriler görmez."],
  ["{} saved. The pricing page shows it now.", "تم حفظ {}، وتظهر الآن في صفحة الأسعار.", "{} kaydedildi. Fiyat sayfası artık bunu gösteriyor."],
  ["{} saved and offered. Studio projects can choose it now.", "تم حفظ {} وعرضها. يمكن لمشاريع Studio اختيارها الآن.", "{} kaydedildi ve sunuluyor. Studio projeleri artık seçebilir."],
  ["{} saved, but what it offers wasn't: {}", "تم حفظ {} لكن لم يُحفظ ما تقدمه: {}", "{} kaydedildi ama sundukları kaydedilmedi: {}"],
  ["{}: features and limits saved. Apps on this plan follow them now.", "{}: تم حفظ المزايا والحدود، وتسري الآن على تطبيقات هذه الباقة.", "{}: özellikler ve sınırlar kaydedildi. Bu plandaki uygulamalar artık bunlara uyar."],
  ["Saved what the {} plan offers.", "تم حفظ ما تقدمه باقة {}.", "{} planının sundukları kaydedildi."],
  ["Saved. New customers see the regular editor and its plans again.", "تم الحفظ. يرى العملاء الجدد المحرر العادي وباقاته من جديد.", "Kaydedildi. Yeni müşteriler normal düzenleyiciyi ve planlarını yeniden görüyor."],
  ["Saved. New customers see Yallapp Studio and its plans only.", "تم الحفظ. يرى العملاء الجدد Yallapp Studio وباقاته فقط.", "Kaydedildi. Yeni müşteriler yalnızca Yallapp Studio'yu ve planlarını görüyor."],
  ["Choose Open or Closed.", "اختر مفتوح أو مغلق.", "Açık veya Kapalı seçin."],
  ["Enter a name of up to 30 characters.", "اكتب اسمًا لا يزيد عن 30 حرفًا.", "En fazla 30 karakterlik bir ad girin."],
  ["Give the plan its own name before offering it.", "أعطِ الباقة اسمًا خاصًا قبل عرضها.", "Sunmadan önce plana kendi adını verin."],
  ["Use at most {} characters.", "لا تزد عن {} حرفًا.", "En fazla {} karakter kullanın."],
  ["Write up to 10 lines, each up to 80 characters, or leave it empty.", "اكتب حتى 10 أسطر، كل سطر لا يزيد عن 80 حرفًا، أو اترك الخانة فارغة.", "Her biri en fazla 80 karakter olan en fazla 10 satır yazın veya boş bırakın."],
  ["Write 1 to 10 lines, each up to 80 characters.", "اكتب من سطر إلى 10 أسطر، كل سطر لا يزيد عن 80 حرفًا.", "Her biri en fazla 80 karakter olan 1 ile 10 arası satır yazın."],
  ["Write up to 10 lines, each up to 80 characters.", "اكتب حتى 10 أسطر، كل سطر لا يزيد عن 80 حرفًا.", "Her biri en fazla 80 karakter olan en fazla 10 satır yazın."],
  ["Enter what the pricing page shows instead of a price, like On request.", "اكتب ما يظهر في صفحة الأسعار بدلًا من السعر، مثل: عند الطلب.", "Fiyat sayfasında fiyat yerine ne görüneceğini girin, örneğin Talep üzerine."],
  ["Choose a price or On request.", "اختر سعرًا محددًا أو عند الطلب.", "Bir fiyat veya Talep üzerine seçin."],
  ["Enter the price in US dollars, or choose On request.", "اكتب السعر بالدولار، أو اختر عند الطلب.", "Fiyatı ABD doları olarak girin veya Talep üzerine seçin."],
  ["Choose how long the price is for.", "اختر المدة التي يغطيها السعر.", "Fiyatın hangi süre için olduğunu seçin."],
  ["Enter 1 to 20 pages, or leave it empty for no limit.", "اكتب من 1 إلى 20 صفحة، أو اترك الخانة فارغة بلا حد.", "1 ile 20 arası sayfa girin veya sınırsız için boş bırakın."],
  ["Enter a whole number from 1, or leave it empty for no limit.", "اكتب رقمًا صحيحًا من 1 فأكثر، أو اترك الخانة فارغة بلا حد.", "1 veya daha büyük bir tam sayı girin veya sınırsız için boş bırakın."],
  ["Enter a number, \"unlimited\", or leave it empty when the plan doesn't have it.", "اكتب رقمًا، أو unlimited، أو اترك الخانة فارغة إذا لم يكن في الباقة.", "Bir sayı veya \"unlimited\" girin; planda yoksa boş bırakın."],
  ["Enter the gigabytes, like 20 or 0.5, or leave it empty for no limit.", "اكتب عدد الجيجابايت، مثل 20 أو 0.5، أو اترك الخانة فارغة بلا حد.", "Gigabayt sayısını girin, örneğin 20 veya 0.5; sınırsız için boş bırakın."],
  ["Enter the months, from 1 to {}, like 12 for a year, or leave it empty to keep them until the app is deleted.", "اكتب عدد الأشهر من 1 إلى {}، مثل 12 لسنة، أو اترك الخانة فارغة لحفظها حتى حذف التطبيق.", "1 ile {} arası ay girin, örneğin bir yıl için 12; uygulama silinene kadar saklamak için boş bırakın."],
  ["Choose the support level.", "اختر مستوى الدعم.", "Destek düzeyini seçin."],
  ...PRICE_SAYS,
];
