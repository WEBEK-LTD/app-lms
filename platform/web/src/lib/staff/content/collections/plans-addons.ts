import { deleteAddonAction, saveAddonAction, saveTopPlansAction, updateAddonTaskAction } from "@/app/actions/admin-addons";
import { ICON_NAMES } from "@/components/icon-names";
import { addonsOf, isBuiltInAddon, topPlansOf } from "../../../addons/catalog";
import { addonRetired, topPlanOf } from "../../../addons/rules";
import { ADDON_BILLINGS, ADDON_KINDS, ADDON_TASK_STATUSES, BUILT_IN_ADDON_LIMITS, type AddonBilling, type AddonDef, type AppAddon } from "../../../addons/types";
import { appLabel } from "../../../app/label";
import { centsToDecimal } from "../../../catalog/money";
import { formValues } from "../../../forms";
import { day, fact, field, saves, section } from "../../../owner/content/build";
import type { Option } from "../../../owner/content/types";
import { cleanLimitDefs, isIncludedFeature, limitDefName, PLAN_FEATURES, planFamily, plansInOrder, plansShown } from "../../../plans";
import { getPlans, platformSetting, yallappBilling } from "../../../settings/platform";
import { button, choices, many, money, on, status, word, type Words } from "../build";
import type { AdminCollection, AdminContent, Says } from "../types";
import { centsOf, note, noticed, periodMaths, periodWord, poundsHint, poundsOnlyText, priceColumns, type Priced, typedPrices } from "./money-kit";
import { ADDON_LIMIT_WORDS, addonEffect, featureName } from "./plans-words";

/** 326 Admin › Add-ons: what clients buy on top of their plan, the services to do, and each family's top plan. */

const TASKS: Words = { new: ["New", "جديدة", "Yeni"], in_progress: ["In progress", "قيد التنفيذ", "Devam ediyor"], done: ["Done", "تمت", "Tamamlandı"] };
const TASK_TONES = { new: "info", in_progress: "warn", done: "success" } as const;

const FAMILIES: Words = { both: ["Regular apps and Studio projects", "التطبيقات العادية ومشاريع Studio", "Normal uygulamalar ve Studio projeleri"], regular: ["Regular apps only", "التطبيقات العادية فقط", "Yalnızca normal uygulamalar"], studio: ["Studio projects only", "مشاريع Studio فقط", "Yalnızca Studio projeleri"] };

const KINDS: Words = {
  service: ["A service our team does", "خدمة ينفذها فريقنا", "Ekibimizin yaptığı bir hizmet"],
  quantity: ["More of a limit", "زيادة في حد", "Daha yüksek sınır"],
  feature: ["A feature switched on", "تشغيل ميزة", "Açılan bir özellik"],
};

async function addonsNow(c: AdminContent) {
  const [setting, plans, edits, extras, billing] = await Promise.all([
    platformSetting(c.store, "addons", { fresh: true }),
    getPlans(c.store),
    platformSetting(c.store, "plans", { fresh: true }),
    platformSetting(c.store, "planExtras", { fresh: true }),
    yallappBilling(c.store, { fresh: true }),
  ]);
  const saved = new Set((Array.isArray(setting?.value?.addons) ? setting.value.addons : []).map((a) => a?.id));
  return {
    setting: setting?.value,
    list: addonsOf(setting?.value),
    plans,
    defs: cleanLimitDefs(extras?.value),
    egpPerUsd: billing.egpPerUsd,
    /** One that comes with Yallapp and isn't saved yet: its prices are suggestions. */
    suggested: (a: AddonDef) => isBuiltInAddon(a.id) && !saved.has(a.id),
    shown: (family: "regular" | "studio") => plansInOrder(plansShown(family, edits?.value), plans),
  };
}
type AddonsNow = Awaited<ReturnType<typeof addonsNow>>;

const monthsOf = (b: AddonBilling) => (b === "once" || b === "lifetime" ? 0 : Number(b));

/** The ways to pay switched on, with what each comes to. */
function pricesOf(c: AdminContent, a: AddonDef) {
  const billed = ADDON_BILLINGS.filter((b) => a.prices[b]?.on);
  const currency = billed.some((b) => a.prices[b]!.usdCents) ? "USD" : "EGP";
  const priced = billed.flatMap((key): Priced[] => {
    const cents = currency === "USD" ? a.prices[key]!.usdCents : a.prices[key]!.egpCents;
    return cents ? [{ key, months: monthsOf(key), cents }] : [];
  });
  return { billed, maths: periodMaths(c, priced, currency) };
}

function priceText(c: AdminContent, a: AddonDef, suggested: boolean): string {
  const list = pricesOf(c, a).billed.map((b) => {
    const p = a.prices[b]!;
    return `${periodWord(c, b)}: ${p.usdCents ? money(c, p.usdCents, "USD") : p.egpCents ? c.w(`${money(c, p.egpCents, "EGP")} (pounds only)`, `${money(c, p.egpCents, "EGP")} (بالجنيه فقط)`, `${money(c, p.egpCents, "EGP")} (yalnızca EGP)`) : c.w("no price yet", "بدون سعر بعد", "henüz fiyat yok")}`;
  });
  return list.length ? `${list.join(" · ")}${suggested ? c.w(" (suggested prices)", " (أسعار مقترحة)", " (önerilen fiyatlar)") : ""}` : c.w("Not priced", "بدون سعر", "Fiyatlanmadı");
}

function ruleText(c: AdminContent, a: AddonDef, now: AddonsNow): string {
  return [
    a.rule.family === "both" ? c.w("Every app", "كل التطبيقات", "Her uygulama") : a.rule.family === "studio" ? c.w("Studio projects", "مشاريع Studio", "Studio projeleri") : c.w("Regular apps", "التطبيقات العادية", "Normal uygulamalar"),
    a.rule.belowTop ? c.w("below the top plan", "تحت أعلى باقة", "en üst planın altında") : null,
    a.rule.plans ? c.w(`on ${a.rule.plans.map((p) => now.plans[p].name).join(", ")}`, `على ${a.rule.plans.map((p) => now.plans[p].name).join("، ")}`, `şu planlarda: ${a.rule.plans.map((p) => now.plans[p].name).join(", ")}`) : null,
    a.repeatable ? c.w("more than once", "أكثر من مرة", "birden fazla kez") : null,
  ]
    .filter(Boolean)
    .join(c.w(", ", "، ", ", "));
}

const offeredNow = (a: AddonDef) => a.active && !addonRetired(a);
const offeredState = (c: AdminContent, a: AddonDef) => (offeredNow(a) ? status(c.w("Offered", "معروضة", "Sunuluyor"), "success") : status(c.w("Not offered", "غير معروضة", "Sunulmuyor")));
const openTasks = async (c: AdminContent) => (await c.store.listAppAddons({ taskStatus: ["new", "in_progress"], limit: 200 })).length;

const HAS_APPS = "Apps have this add-on, so it can't be removed. Switch it off instead: clients stop seeing it and what they bought keeps running.";

export const addons: AdminCollection = {
  id: "addons",
  icon: "widgets",
  group: "money",
  permission: "view",
  change: "addons.edit",
  modern: true,
  label: (c) => c.w("Add-ons", "الإضافات", "Ek hizmetler"),
  addLabel: (c) => c.w("New add-on", "إضافة جديدة", "Yeni ek hizmet"),
  empty: (c) => c.w("No add-ons yet. Add the first with New add-on.", "لا توجد إضافات بعد. أضف الأولى من زر إضافة جديدة.", "Henüz ek hizmet yok. İlkini Yeni ek hizmet ile ekleyin."),
  waits: openTasks,
  head: async (c) => {
    const open = await openTasks(c);
    return [
      {
        title: null,
        text: c.w(
          "What clients can buy for an app on top of its plan, in Dashboard › Add-ons: a service our team does, more of a limit (pages, storage, team members…) or a feature. Each is paid like a plan, by card through Yallapp's plan gateway, once, for a period or for life, at the prices you set here.",
          "ما يمكن للعميل شراؤه لتطبيقه فوق الباقة من لوحة التحكم › الإضافات: خدمة ينفذها فريقنا، أو زيادة في حد (صفحات، مساحة، أعضاء فريق…)، أو ميزة. تُدفع مثل الباقة بالبطاقة عبر بوابة دفع الباقات، مرة واحدة أو لمدة أو مدى الحياة، بالأسعار التي تحددها هنا.",
          "Müşterilerin bir uygulama için planının üzerine Panel › Ek hizmetler'den satın alabilecekleri: ekibimizin yaptığı bir hizmet, daha yüksek bir sınır (sayfa, depolama, ekip üyesi…) veya bir özellik. Her biri plan gibi, Yallapp'ın plan ödeme altyapısıyla kartla, bir kez, bir dönem için veya ömür boyu, burada belirlediğiniz fiyatlarla ödenir.",
        ),
        facts: [
          { label: c.w("Services to do", "الخدمات المطلوب تنفيذها", "Yapılacak hizmetler"), value: c.w(`${open} open`, `المفتوحة: ${open}`, `Açık: ${open}`), to: { collection: "addon-tasks" } },
          { label: c.w("Top plans", "أعلى الباقات", "En üst planlar"), value: c.w("What “below the top plan” counts from", "التي يُقاس عليها “تحت أعلى باقة”", "“En üst planın altı” neye göre"), to: { collection: "addon-top" } },
        ],
      },
    ];
  },
  list: async (c) => {
    const now = await addonsNow(c);
    return now.list.map((a) => ({
      id: a.id,
      title: a.en.name,
      subtitle: addonEffect(c, a, now.defs),
      status: offeredState(c, a),
      meta: [priceText(c, a, now.suggested(a)), ruleText(c, a, now)],
      words: [a.id, a.ar?.name, a.tr?.name],
    }));
  },
  detail: async (c, id) => {
    const now = await addonsNow(c);
    const a = now.list.find((x) => x.id === id);
    if (!a) return null;
    const { billed, maths } = pricesOf(c, a);
    const text = (lang: "ar" | "tr") => (a[lang] ? [a[lang].name, a[lang].description].filter(Boolean).join(": ") : null);
    return {
      title: a.en.name,
      subtitle: addonEffect(c, a, now.defs),
      status: offeredState(c, a),
      sections: [
        {
          title: c.w("The add-on", "الإضافة", "Ek hizmet"),
          text: a.en.description,
          facts: [
            fact(c.w("Id", "المعرّف", "Kimlik"), a.id, "code"),
            fact(c.w("Who can buy it", "من يمكنه شراؤها", "Kim satın alabilir"), ruleText(c, a, now)),
            fact(c.w("In Arabic", "بالعربية", "Arapça"), text("ar")),
            fact(c.w("In Turkish", "بالتركية", "Türkçe"), text("tr")),
            fact(c.w("Icon", "الأيقونة", "Simge"), a.icon.replace(/_/g, " ")),
            fact(c.w("Order in the list", "الترتيب في القائمة", "Listedeki sıra"), a.order),
          ],
        },
        {
          title: c.w("Prices", "الأسعار", "Fiyatlar"),
          text: billed.length ? (now.suggested(a) ? c.w("Suggested prices: edit or keep them.", "أسعار مقترحة: عدّلها أو اتركها.", "Önerilen fiyatlar: düzenleyin veya bırakın.") : null) : c.w("Not priced", "بدون سعر", "Fiyatlanmadı"),
          table: {
            columns: priceColumns(c),
            rows: billed.map((b) => {
              const p = a.prices[b]!;
              const unpriced = !p.usdCents && !p.egpCents;
              return { cells: [periodWord(c, b), money(c, p.usdCents, "USD"), money(c, p.egpCents, "EGP"), unpriced ? c.w("No price yet: not offered", "لا يوجد سعر بعد، فلا تُعرض", "Henüz fiyat yok: sunulmuyor") : (poundsOnlyText(c, p, now.egpPerUsd) ?? maths.get(b) ?? "")], ...(unpriced || !p.usdCents ? { tone: "warn" as const } : {}) };
            }),
          },
        },
      ],
      canDelete: !isBuiltInAddon(a.id),
      deleteText: c.w("It can be removed only while no app has it. Otherwise switch it off.", "يمكن حذفها فقط إذا لم تكن لدى أي تطبيق. غير ذلك أوقف عرضها.", "Yalnızca hiçbir uygulamada yoksa kaldırılabilir. Aksi hâlde kapatın."),
    };
  },
  form: async (c, id) => {
    const now = await addonsNow(c);
    const a = id ? now.list.find((x) => x.id === id) : null;
    if (id && !a) return null;
    const none: Option = { value: "", label: c.w("Nothing chosen", "بدون اختيار", "Seçilmedi") };
    const suggested = a ? now.suggested(a) : false;
    return {
      fields: [
        ...section(c.w("What it is", "ما هي", "Nedir"), [
          a ? null : field.text("id", c.w("Id", "المعرّف", "Kimlik"), { required: true, max: 40, hint: c.w("Lower-case letters, digits or -, like pages-10. It names the add-on on payments and stays as it is.", "حروف إنجليزية صغيرة أو أرقام أو -، مثل pages-10. يظهر مع المدفوعات ولا يتغير بعد الحفظ.", "Küçük harf, rakam veya -, örneğin pages-10. Ödemelerde ek hizmeti adlandırır ve değişmez.") }),
          field.select("kind", c.w("Type", "النوع", "Tür"), choices(c, KINDS, ADDON_KINDS)),
          field.select("limit", c.w("Adds to", "تزيد", "Neyi artırır"), [none, ...choices(c, ADDON_LIMIT_WORDS, BUILT_IN_ADDON_LIMITS), ...now.defs.map((d) => ({ value: `x:${d.id}`, label: c.w(`${d.name} (your own limit)`, `${limitDefName(d, "ar")} (حد خاص بكم)`, `${limitDefName(d, "tr")} (kendi sınırınız)`) }))], { when: { field: "kind", is: ["quantity"] } }),
          field.decimal("amount", c.w("How much one adds", "كم تزيد الواحدة", "Bir adet ne kadar ekler"), { when: { field: "kind", is: ["quantity"] }, hint: c.w("Like 10 pages, or 5 for 5 GB.", "مثل 10 صفحات، أو 5 لتعني 5 جيجابايت.", "Örneğin 10 sayfa veya 5 GB için 5.") }),
          field.select("feature", c.w("Switches on", "تشغّل ميزة", "Açtığı özellik"), [none, ...PLAN_FEATURES.filter((f) => !isIncludedFeature(f.id)).map((f) => ({ value: f.id, label: featureName(c, f.id) }))], {
            when: { field: "kind", is: ["service", "feature"] },
            hint: c.w("While it runs, the app has the feature as if its plan had it. Optional for a service, which opens a task in Services to do and emails the team.", "ما دامت تعمل تكون الميزة في التطبيق كأنها في باقته. اختيارية للخدمة، والخدمة تفتح مهمة في الخدمات المطلوب تنفيذها وترسل بريدًا إلى الفريق.", "Çalıştığı sürece uygulamada özellik, planında varmış gibi açıktır. Hizmet için isteğe bağlıdır; hizmet, Yapılacak hizmetler'de görev açar ve ekibe e-posta gönderir."),
          }),
          field.select("icon", c.w("Icon", "الأيقونة", "Simge"), ICON_NAMES.map((name) => ({ value: name, label: name.replace(/_/g, " ") }))),
        ]),
        ...section(c.w("Name and description", "الاسم والوصف", "Ad ve açıklama"), [field.text("enName", c.w("Name", "الاسم", "Ad"), { required: true, max: 60 }), field.long("enDescription", c.w("Description", "الوصف", "Açıklama"), { max: 300 })]),
        ...section(c.w("In Arabic (optional)", "بالعربية (اختياري)", "Arapça (isteğe bağlı)"), [field.text("arName", c.w("Name", "الاسم", "Ad"), { max: 60 }), field.long("arDescription", c.w("Description", "الوصف", "Açıklama"), { max: 300 })]),
        ...section(c.w("In Turkish (optional)", "بالتركية (اختياري)", "Türkçe (isteğe bağlı)"), [field.text("trName", c.w("Name", "الاسم", "Ad"), { max: 60 }), field.long("trDescription", c.w("Description", "الوصف", "Açıklama"), { max: 300 })]),
        ...section(c.w("How it's paid", "طريقة الدفع", "Nasıl ödenir"), [
          field.info(
            "pricesNote",
            c.w(
              "Switch on each way to pay and give it a price in US dollars (what everyone sees and is charged by card). Pounds are optional, for paying in pounds; empty, they are the dollars at the exchange rate. Without a price, it isn't offered. A period ends after its months; one-time and lifetime never end.",
              "شغّل كل طريقة دفع وحدد سعرها بالدولار (ما يراه الجميع ويُدفع بالبطاقة). الجنيه اختياري للدفع بالجنيه، ولو تُرك فارغًا يُحسب من الدولار حسب سعر الصرف. بدون سعر لا تُعرض. تنتهي المدة بعد أشهرها، أما المرة الواحدة ومدى الحياة فلا تنتهيان.",
              "Her ödeme yolunu açın ve ABD doları fiyatı verin (herkesin gördüğü ve karttan çekilen). EGP isteğe bağlıdır ve EGP ile ödeme içindir; boşsa doların kur karşılığıdır. Fiyatsız olan sunulmaz. Dönem, ayları dolunca biter; tek seferlik ve ömür boyu hiç bitmez.",
            ),
          ),
          ...ADDON_BILLINGS.flatMap((b) => {
            const p = a?.prices[b];
            const name = periodWord(c, b);
            const about = [
              suggested && p?.on ? c.w("Suggested: edit or keep.", "سعر مقترح: عدّله أو اتركه.", "Önerilen: düzenleyin veya bırakın.") : null,
              p?.on && !p.usdCents && !p.egpCents ? c.w("No price yet: not offered.", "لا يوجد سعر بعد، فلا تُعرض.", "Henüz fiyat yok: sunulmuyor.") : null,
              p?.on ? poundsOnlyText(c, p, now.egpPerUsd) : null,
              a && p?.on ? pricesOf(c, a).maths.get(b) : null,
            ].filter(Boolean);
            return [
              field.switch(`price_${b}_on`, name, { hint: about.join(" ") || undefined }),
              field.money(`price_${b}_usd`, c.w(`USD, ${name.toLowerCase()}`, `السعر بالدولار: ${name}`, `USD, ${name}`), { unit: "USD" }),
              field.money(`price_${b}_egp`, c.w(`EGP, ${name.toLowerCase()} (optional)`, `السعر بالجنيه: ${name} (اختياري)`, `EGP, ${name} (isteğe bağlı)`), { unit: "EGP", hint: p?.on && p.usdCents && !p.egpCents ? poundsHint(c, p.usdCents, now.egpPerUsd) : undefined }),
            ];
          }),
        ]),
        ...section(c.w("Who can buy it", "من يمكنه شراؤها", "Kim satın alabilir"), [
          field.select("family", c.w("Apps", "التطبيقات", "Uygulamalar"), choices(c, FAMILIES)),
          field.switch("belowTop", c.w("Only apps below the top plan", "فقط التطبيقات التي تحت أعلى باقة", "Yalnızca en üst planın altındaki uygulamalar"), { hint: c.w("Apps on the family's top plan, or a higher one, don't see it (set the top plans in Add-ons › Top plans).", "لا تراها التطبيقات التي على أعلى باقة أو فوقها (تُحدد من الإضافات › أعلى الباقات).", "En üst plandaki veya daha üstteki uygulamalar görmez (Ek hizmetler › En üst planlar'dan belirlenir).") }),
          field.many("plans", c.w("Only these plans", "هذه الباقات فقط", "Yalnızca bu planlar"), [...now.shown("regular"), ...now.shown("studio")].map((id) => ({ value: id, label: `${now.plans[id].name}${planFamily(id) === "studio" ? " · Studio" : ""}` })), { hint: c.w("None chosen: any plan.", "بدون اختيار: أي باقة.", "Seçilmezse: her plan.") }),
          field.switch("repeatable", c.w("Can be bought more than once (each runs and renews on its own)", "يمكن شراؤها أكثر من مرة (كل واحدة تعمل وتُجدد وحدها)", "Birden fazla kez alınabilir (her biri kendi başına çalışır ve yenilenir)")),
          field.whole("order", c.w("Order in the list", "الترتيب في القائمة", "Listedeki sıra"), { hint: c.w("Lower first.", "الأصغر أولًا.", "Küçük olan önce.") }),
          field.switch("active", c.w("Offered to clients", "معروضة للعملاء", "Müşterilere sunulur")),
        ]),
      ],
      values: {
        kind: a?.kind ?? "service",
        icon: a?.icon ?? "widgets",
        enName: a?.en.name ?? "",
        enDescription: a?.en.description ?? "",
        arName: a?.ar?.name ?? "",
        arDescription: a?.ar?.description ?? "",
        trName: a?.tr?.name ?? "",
        trDescription: a?.tr?.description ?? "",
        limit: a?.limit ?? "",
        amount: a?.amount ? String(a.amount) : "",
        feature: a?.feature ?? "",
        family: a?.rule.family ?? "both",
        belowTop: on(a?.rule.belowTop),
        plans: many(a?.rule.plans),
        repeatable: on(a?.repeatable),
        active: on(a?.active),
        order: a ? String(a.order) : "",
        ...Object.fromEntries(
          ADDON_BILLINGS.flatMap((b) => {
            const p = a?.prices[b];
            return [[`price_${b}_on`, on(p?.on)], [`price_${b}_usd`, p?.usdCents ? centsToDecimal(p.usdCents) : ""], [`price_${b}_egp`, p?.egpCents ? centsToDecimal(p.egpCents) : ""]];
          }),
        ),
      },
    };
  },
  // In the form: what the website works out while the prices are typed.
  tools: (c) => [button("check-prices", c.w("Check the prices", "مراجعة الأسعار", "Fiyatları kontrol et"), { withForm: true })],
  acts: {
    "check-prices": {
      action: async (data) => ({ ok: true, values: formValues(data) }),
      shows: async (c, state) => {
        const values = (state || {}).values ?? {};
        const typed = ADDON_BILLINGS.filter((b) => values[`price_${b}_on`] === "on").map((key) => ({ key, months: monthsOf(key), usd: values[`price_${key}_usd`] ?? "", egp: values[`price_${key}_egp`] ?? "" }));
        return typedPrices(c, typed, typed.some((t) => centsOf(t.usd)) ? "USD" : "EGP", (await yallappBilling(c.store, { fresh: true })).egpPerUsd);
      },
    },
  },
  save: { action: saves(saveAddonAction), data: (_c, _sent, id, form) => form.set("original", id ?? "") },
  remove: {
    action: noticed(deleteAddonAction, (to) => (to.searchParams.get("removed") === "used" ? { message: HAS_APPS } : null)),
  },
};

/** Whose app a task is for. */
async function ownerOf(c: AdminContent, t: AppAddon) {
  const [app, client] = await Promise.all([c.store.getAppById(t.appId), c.store.getClientById(t.clientId)]);
  const user = client ? await c.store.getUserById(client.userId) : null;
  return { app: app ? appLabel(app) : t.appId, client: user?.name ?? c.w("Deleted client", "عميل محذوف", "Silinmiş müşteri"), email: user?.email ?? null };
}
const taskState = (c: AdminContent, t: AppAddon) => status(word(c, TASKS, t.taskStatus ?? "new"), TASK_TONES[t.taskStatus ?? "new"]);

export const addonTasks: AdminCollection = {
  id: "addon-tasks",
  icon: "task_alt",
  group: "money",
  permission: "view",
  change: "addons.tasks",
  listed: false,
  label: (c) => c.w("Services to do", "الخدمات المطلوب تنفيذها", "Yapılacak hizmetler"),
  empty: (c) => c.w("No service has been bought yet.", "لم تُشترَ أي خدمة بعد.", "Henüz hizmet satın alınmadı."),
  filters: (c) => choices(c, TASKS),
  waits: openTasks,
  list: async (c) =>
    Promise.all(
      (await c.store.listAppAddons({ taskStatus: [...ADDON_TASK_STATUSES], limit: 200 })).map(async (t) => {
        const owner = await ownerOf(c, t);
        return {
          id: t.id,
          title: t.name,
          subtitle: `${owner.client} · ${owner.app}`,
          status: taskState(c, t),
          meta: [periodWord(c, t.billing), c.w(`since ${day(c, t.createdAt)}`, `منذ ${day(c, t.createdAt)}`, `${day(c, t.createdAt)} tarihinden beri`), t.taskNote],
          waiting: t.taskStatus === "new",
          filters: [t.taskStatus ?? "new"],
          words: [owner.email],
        };
      }),
    ),
  detail: async (c, id) => {
    const t = await c.store.getAppAddon(id);
    if (!t || t.kind !== "service") return null;
    const owner = await ownerOf(c, t);
    return {
      title: t.name,
      subtitle: `${owner.client} · ${owner.app}`,
      status: taskState(c, t),
      sections: [
        {
          title: c.w("The service", "الخدمة", "Hizmet"),
          facts: [
            { label: c.w("Client", "العميل", "Müşteri"), value: owner.client, to: { collection: "clients", item: t.clientId } },
            fact(c.w("Email", "البريد الإلكتروني", "E-posta"), owner.email, "email"),
            fact(c.w("App", "التطبيق", "Uygulama"), owner.app),
            fact(c.w("Paid", "الدفع", "Ödeme"), periodWord(c, t.billing)),
            fact(c.w("Since", "منذ", "Başlangıç"), day(c, t.createdAt)),
            fact(c.w("Given by", "أعطاها", "Veren"), t.grantedBy),
            fact(c.w("Note for the team", "ملاحظة للفريق", "Ekip notu"), t.taskNote),
          ],
        },
      ],
    };
  },
  form: async (c, id) => {
    const t = id ? await c.store.getAppAddon(id) : null;
    if (!t || t.kind !== "service") return null;
    return {
      fields: [field.select("status", c.w("Status", "الحالة", "Durum"), choices(c, TASKS)), field.long("note", c.w("Note for the team", "ملاحظة للفريق", "Ekip notu"), { max: 2000 })],
      values: { status: t.taskStatus ?? "new", note: t.taskNote ?? "" },
    };
  },
  save: { action: noticed(updateAddonTaskAction, (to) => (to.searchParams.has("saved") ? { ok: true, message: "Saved." } : null)) },
};

export const addonTop: AdminCollection = {
  id: "addon-top",
  icon: "workspace_premium",
  group: "money",
  permission: "view",
  change: "addons.edit",
  modern: true,
  listed: false,
  single: true,
  label: (c) => c.w("Top plans", "أعلى الباقات", "En üst planlar"),
  head: async (c) => [note(c.w("An add-on for “only apps below the top plan” is offered to apps on a lower plan of their family than this one. The default is the highest plan offered.", "الإضافة المخصصة “للتطبيقات التي تحت أعلى باقة” تُعرض على التطبيقات المشتركة في باقة أقل من هذه في مجموعتها. الاختيار الأصلي هو أعلى باقة معروضة.", "“Yalnızca en üst planın altındaki uygulamalar” için olan ek hizmet, kendi grubunda bundan daha düşük plandaki uygulamalara sunulur. Varsayılan, sunulan en yüksek plandır."))],
  form: async (c) => {
    const now = await addonsNow(c);
    const top = topPlansOf(now.setting);
    const choose = (family: "regular" | "studio", label: string) => {
      const byDefault = topPlanOf(now.plans, family, { addons: [] });
      const first = byDefault ? c.w(`Default: ${now.plans[byDefault].name}`, `الاختيار الأصلي: ${now.plans[byDefault].name}`, `Varsayılan: ${now.plans[byDefault].name}`) : c.w("Default", "الاختيار الأصلي", "Varsayılan");
      return field.select(family, label, [{ value: "", label: first }, ...now.shown(family).map((id) => ({ value: id, label: now.plans[id].name }))]);
    };
    return { fields: [choose("regular", c.w("Regular apps", "التطبيقات العادية", "Normal uygulamalar")), choose("studio", c.w("Yallapp Studio", "مشاريع Yallapp Studio", "Yallapp Studio"))], values: { regular: top?.regular ?? "", studio: top?.studio ?? "" } };
  },
  save: { action: saves(saveTopPlansAction) },
};

export const ADDON_SAYS: Says[] = [
  [HAS_APPS, "هذه الإضافة لدى تطبيقات، لذلك لا يمكن حذفها. أوقف عرضها بدلًا من ذلك: لا يراها العملاء، وما اشتروه يستمر.", "Bu ek hizmet uygulamalarda var, kaldırılamaz. Bunun yerine kapatın: müşteriler görmez, satın aldıkları çalışmaya devam eder."],
  ["{} saved and offered to the clients its rules allow.", "تم حفظ {} وعرضها على العملاء الذين تشملهم شروطها.", "{} kaydedildi ve kurallarının izin verdiği müşterilere sunuluyor."],
  ["{} saved. It isn't offered: clients don't see it.", "تم حفظ {}. غير معروضة ولا يراها العملاء.", "{} kaydedildi. Sunulmuyor: müşteriler görmez."],
  ["Top plans saved.", "تم حفظ أعلى الباقات.", "En üst planlar kaydedildi."],
  ["Saved.", "تم الحفظ.", "Kaydedildi."],
  ["Choose one of the family's plans.", "اختر باقة من نفس المجموعة.", "Bu grubun planlarından birini seçin."],
  ["Use 2 to 40 lower-case letters, digits or -, like pages-10.", "استخدم من 2 إلى 40 حرفًا إنجليزيًا صغيرًا أو رقمًا أو -، مثل pages-10.", "2 ile 40 arası küçük harf, rakam veya - kullanın, örneğin pages-10."],
  ["Choose what it is.", "اختر النوع.", "Türünü seçin."],
  ["Enter a name of up to 60 characters.", "اكتب اسمًا لا يزيد عن 60 حرفًا.", "En fazla 60 karakterlik bir ad girin."],
  ["Choose an icon.", "اختر أيقونة.", "Bir simge seçin."],
  ["Choose a feature.", "اختر ميزة.", "Bir özellik seçin."],
  ["Choose the feature it switches on.", "اختر الميزة التي تشغّلها.", "Açtığı özelliği seçin."],
  ["Every plan includes this feature now, so an add-on can't switch it on.", "كل الباقات تشمل هذه الميزة الآن، فلا يمكن لإضافة تشغيلها.", "Artık her plan bu özelliği içeriyor, bu yüzden bir ek hizmet bunu açamaz."],
  ["Choose the limit it adds to.", "اختر الحد الذي تزيده.", "Artırdığı sınırı seçin."],
  ["Enter how much one adds, like 10.", "اكتب كم تزيد الواحدة، مثل 10.", "Bir adedin ne kadar eklediğini girin, örneğin 10."],
  ["Enter a number.", "اكتب رقمًا.", "Bir sayı girin."],
  ["Another add-on has this id.", "يوجد إضافة أخرى بهذا المعرّف.", "Bu kimlik başka bir ek hizmette var."],
];
