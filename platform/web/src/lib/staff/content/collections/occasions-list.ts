import { createOccasionAction, deleteOccasionAction, nextYearOccasionAction, occasionWebsiteAction, updateOccasionAction } from "@/app/actions/admin-occasions";
import { WEBSITE_PAGES } from "@/site/occasions/new-year-offer";
import { LANG_INFO } from "@/i18n/config";
import { couponStatus } from "../../../billing/coupons";
import type { Coupon, OccasionPlans, OccasionRecord, OccasionTemplate, OccasionWebsiteStatus } from "../../../data/types";
import { dayNextYear, isBundleOccasion, newOccasion, OCCASION_TEMPLATE_IDS, OCCASION_TEMPLATES, occasionDaysLeft, occasionState, studioBusinessPlan, WEBSITE_STATUSES } from "../../../occasions";
import { defaultOccasionYear } from "../../../occasions/admin";
import { occasionsOf } from "../../../occasions/store";
import { occasionWebsiteBuyers, type OccasionWebsiteBuyer } from "../../../occasions/websites";
import { count, dayTime, fact, field, saves, section } from "../../../owner/content/build";
import type { Fact, Field } from "../../../owner/content/types";
import { type Plan, plansShown } from "../../../plans";
import { getPlans, platformSetting } from "../../../settings/platform";
import { button, choices, on, status, word, type Words } from "../build";
import type { AdminCollection, AdminContent, Says } from "../types";
import { note, noticed } from "./money-kit";

/** 326 Admin › Occasions: an offer for a season with its page, its coupon and next year's; New Year's buyers and the websites they are owed. */

const TEMPLATES: Record<OccasionTemplate, readonly [string, string, string]> = { black_friday: ["Black Friday", "Black Friday", "Black Friday"], new_year: ["New Year", "رأس السنة", "Yılbaşı"] };
const kindName = (c: AdminContent, t: OccasionTemplate) => c.w(...TEMPLATES[t]);

const PLANS_FOR: Record<OccasionPlans, readonly [string, string, string]> = {
  all: ["All plans", "كل الباقات", "Tüm planlar"],
  regular: ["Regular apps' plans", "باقات التطبيقات العادية", "Normal uygulama planları"],
  studio: ["Yallapp Studio's plans", "باقات Yallapp Studio", "Yallapp Studio planları"],
};

const COUPON_STATES: Words = { On: ["On", "يعمل", "Etkin"], Off: ["Off", "متوقف", "Kapalı"], Scheduled: ["Scheduled", "لم يبدأ بعد", "Planlandı"], Expired: ["Expired", "انتهى", "Süresi doldu"] };

const WEBSITES: Record<OccasionWebsiteStatus, readonly [words: readonly [string, string, string], badge: string | null]> = {
  to_start: [["To start", "لم يبدأ", "Başlanacak"], null],
  in_progress: [["In progress", "قيد التنفيذ", "Devam ediyor"], "warn"],
  delivered: [["Delivered", "تم التسليم", "Teslim edildi"], "success"],
};
const websiteState = (c: AdminContent, s: OccasionWebsiteStatus) => status(c.w(...WEBSITES[s][0]), WEBSITES[s][1]);

/** "1–30 November 2026", as each language writes a range of days. */
const daysText = (c: AdminContent, o: Pick<OccasionRecord, "startsOn" | "endsOn">): string =>
  new Intl.DateTimeFormat(LANG_INFO[c.lang].intl, { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).formatRange(new Date(`${o.startsOn}T00:00:00Z`), new Date(`${o.endsOn}T00:00:00Z`));

function stateOf(c: AdminContent, o: OccasionRecord) {
  const state = occasionState(o, c.now);
  if (state === "live") {
    const left = occasionDaysLeft(o, c.now);
    return status(c.w(`On now, ${left} ${left === 1 ? "day" : "days"} left`, `يعمل الآن، الأيام المتبقية: ${left}`, `Şu anda açık, ${left} gün kaldı`), "success");
  }
  if (state === "upcoming") return status(c.w("Upcoming", "قادم", "Yaklaşıyor"), "warn");
  return state === "ended" ? status(c.w("Ended", "انتهى", "Bitti")) : status(c.w("Off", "متوقف", "Kapalı"));
}

const percentOff = (c: AdminContent, n: number) => c.w(`${n}% off`, `خصم ${n}%`, `%${n} indirim`);

async function plansNow(c: AdminContent, current?: Plan | null) {
  const [plans, saved] = await Promise.all([getPlans(c.store), platformSetting(c.store, "plans")]);
  return { plans, business: studioBusinessPlan(plans), studio: plansShown("studio", saved?.value ?? null, current ?? undefined).map((id) => ({ value: id, label: plans[id].name })) };
}

const byId = async (c: AdminContent, id: string | null) => (await occasionsOf(c.store, { fresh: true })).find((o) => o.id === id) ?? null;

/** One of its coupons, with how often it was used. */
async function couponFact(c: AdminContent, label: string, coupon: Coupon): Promise<Fact> {
  const uses = (await c.store.listCouponRedemptions({ couponId: coupon.id })).filter((r) => r.status === "redeemed").length;
  const s = couponStatus(coupon, c.now);
  return { label, value: `${coupon.code} · ${word(c, COUPON_STATES, s.label)} · ${c.w(`used ${count(c, uses)} ${uses === 1 ? "time" : "times"}`, `مرات الاستخدام: ${count(c, uses)}`, `${count(c, uses)} kez kullanıldı`)}`, to: { collection: "coupons", item: coupon.id } };
}

// The form

type Shown = Pick<OccasionRecord, "name" | "startsOn" | "endsOn" | "percent" | "couponCode" | "plans" | "active"> & Partial<Pick<OccasionRecord, "plan" | "lifetimePercent" | "lifetimeCouponCode">>;
const TEXTS = ["name", "startsOn", "endsOn", "percent", "couponCode", "plan", "lifetimePercent", "lifetimeCouponCode", "plans"] as const;
const valuesOf = (o: Shown): Record<string, string> => ({ ...Object.fromEntries(TEXTS.map((name) => [name, String(o[name] ?? "")])), active: on(o.active) });

/** An occasion's fields; `of` names them apart while a new one's kind and year are still being chosen. */
function occasionFields(c: AdminContent, bundle: boolean, studio: { value: string; label: string }[], of = (name: string) => name, when?: Field["when"]): Field[] {
  const more = when ? { when } : {};
  return [
    ...section(c.w("The offer", "العرض", "Teklif"), [
      field.text(of("name"), c.w("Name", "الاسم", "Ad"), { ...more, required: true, max: 80, hint: c.w("For the team, like Black Friday 2026.", "للفريق، مثل Black Friday 2026.", "Ekip için, örneğin Black Friday 2026.") }),
      field.date(of("startsOn"), c.w("First day", "أول يوم", "İlk gün"), { ...more, required: true, hint: c.w("From the start of the day, in Istanbul's time.", "من بداية اليوم بتوقيت إسطنبول.", "İstanbul saatiyle günün başından.") }),
      field.date(of("endsOn"), c.w("Last day", "آخر يوم", "Son gün"), { ...more, required: true, hint: c.w("To the end of the day. To extend the offer, choose a later day.", "حتى نهاية اليوم. لتمديد العرض اختر يومًا بعده.", "Günün sonuna kadar. Teklifi uzatmak için daha sonraki bir gün seçin.") }),
      field.whole(of("percent"), bundle ? c.w("Yearly percent off", "نسبة الخصم على السنوي", "Yıllık indirim yüzdesi") : c.w("Percent off", "نسبة الخصم", "İndirim yüzdesi"), {
        ...more,
        required: true,
        unit: "%",
        hint: bundle ? c.w("1 to 90, off the 1-year price. A year renews at the normal price.", "من 1 إلى 90، من سعر السنة. تُجدد السنة بالسعر العادي.", "1 ile 90 arası, 1 yıllık fiyattan. Yıl normal fiyatla yenilenir.") : c.w("1 to 90, off the first payment made with the code, monthly or yearly. Renewals after it are at the normal price.", "من 1 إلى 90، من أول دفعة بالكود شهرية أو سنوية. التجديد بعدها بالسعر العادي.", "1 ile 90 arası, kodla yapılan ilk ödemeden; aylık veya yıllık. Sonraki yenilemeler normal fiyattandır."),
      }),
      field.text(of("couponCode"), bundle ? c.w("Yearly code", "كود السنوي", "Yıllık kod") : c.w("Code", "الكود", "Kod"), {
        ...more,
        required: true,
        max: 40,
        hint: bundle ? c.w("For the 1-year price only. Saving updates the coupon with this code.", "لسعر السنة فقط. الحفظ يحدّث الكوبون بهذا الكود.", "Yalnızca 1 yıllık fiyat için. Kaydetmek bu koddaki kuponu günceller.") : c.w("Clients type it at the card payment, in any case. Saving updates the coupon with this code.", "يكتبه العميل عند الدفع بالبطاقة بحروف كبيرة أو صغيرة. الحفظ يحدّث الكوبون بهذا الكود.", "Müşteriler kart ödemesinde büyük veya küçük harfle yazar. Kaydetmek bu koddaki kuponu günceller."),
      }),
    ]),
    ...(bundle
      ? section(c.w("The plan and its lifetime price", "الباقة وسعرها مدى الحياة", "Plan ve ömür boyu fiyatı"), [
          field.info(
            of("bundleNote"),
            c.w(
              "The percentage and code above are for the plan's 1-year price only. The lifetime price has its own below. Neither works on any other period or plan. The page hides the lifetime choice until the plan's lifetime period is switched on and priced in Admin › Plans.",
              "النسبة والكود أعلاه لسعر السنة فقط. لسعر مدى الحياة نسبته وكوده بالأسفل. لا يعملان على أي مدة أو باقة أخرى. تُخفي الصفحة اختيار مدى الحياة حتى تُشغّل مدته ويُحدد سعرها في الباقات.",
              "Yukarıdaki yüzde ve kod yalnızca planın 1 yıllık fiyatı içindir. Ömür boyu fiyatınki aşağıdadır. İkisi de başka dönem veya planda çalışmaz. Planlar'da ömür boyu dönemi açılıp fiyatlanana kadar sayfa bu seçeneği gizler.",
            ),
            more,
          ),
          field.select(of("plan"), c.w("Yallapp Studio plan", "باقة Yallapp Studio", "Yallapp Studio planı"), [{ value: "", label: c.w("Choose…", "اختر…", "Seçin…") }, ...studio], { ...more, hint: c.w("The plan the team named Business. Studio's other plans and the regular apps' plans aren't in the offer.", "الباقة التي سماها الفريق Business. باقات Studio الأخرى وباقات التطبيقات العادية ليست في العرض.", "Ekibin Business adını verdiği plan. Diğer Studio planları ve normal uygulama planları teklife dahil değildir.") }),
          field.whole(of("lifetimePercent"), c.w("Lifetime percent off", "نسبة الخصم على مدى الحياة", "Ömür boyu indirim yüzdesi"), { ...more, required: true, unit: "%", hint: c.w("1 to 90, off the lifetime price.", "من 1 إلى 90، من سعر مدى الحياة.", "1 ile 90 arası, ömür boyu fiyattan.") }),
          field.text(of("lifetimeCouponCode"), c.w("Lifetime code", "كود مدى الحياة", "Ömür boyu kodu"), { ...more, required: true, max: 40, hint: c.w("Its own code, for the lifetime price only.", "كود خاص به، لسعر مدى الحياة فقط.", "Kendi kodu, yalnızca ömür boyu fiyat için.") }),
        ])
      : [
          field.select(
            of("plans"),
            c.w("Plans", "الباقات", "Planlar"),
            [
              { value: "all", label: c.w("All plans (regular apps' and Yallapp Studio's)", "كل الباقات (التطبيقات العادية وYallapp Studio)", "Tüm planlar (normal uygulamalar ve Yallapp Studio)") },
              { value: "regular", label: c.w("Regular apps' plans (Starter, Growth, Pro and Business)", "باقات التطبيقات العادية (Starter وGrowth وPro وBusiness)", "Normal uygulama planları (Starter, Growth, Pro ve Business)") },
              { value: "studio", label: c.w("Yallapp Studio's plans (Studio projects only)", "باقات Yallapp Studio (مشاريع Studio فقط)", "Yallapp Studio planları (yalnızca Studio projeleri)") },
            ],
            more,
          ),
        ]),
    field.switch(of("active"), c.w("On: its page shows the offer and clients can use the code on its days", "يعمل: تعرض صفحته العرض ويستخدم العملاء الكود في أيامه", "Açık: sayfası teklifi gösterir ve müşteriler kodu günlerinde kullanabilir"), more),
  ];
}

const setName = (start: string, name: string) => `${name}@${start}`;
/** Every kind and year a new one can be for, each with its usual days, percentage and code. */
function starts(c: AdminContent, business: Plan | null) {
  const year = c.now.getUTCFullYear();
  const first = defaultOccasionYear(OCCASION_TEMPLATE_IDS[0]!, c.now);
  const years = [...new Set([year, year + 1, year + 2, first])].sort();
  return {
    first: `${OCCASION_TEMPLATE_IDS[0]}-${first}`,
    list: OCCASION_TEMPLATE_IDS.flatMap((template) => years.map((y) => ({ value: `${template}-${y}`, template, year: y, occasion: newOccasion(template, y, "", "", c.now, business) }))),
  };
}

export const occasions: AdminCollection = {
  id: "occasions",
  icon: "event",
  group: "money",
  permission: "view",
  change: "plans.edit",
  modern: true,
  label: (c) => c.w("Occasions", "المناسبات", "Özel günler"),
  addLabel: (c) => c.w("New occasion", "مناسبة جديدة", "Yeni özel gün"),
  empty: (c) => c.w("No occasions yet.", "لا توجد مناسبات بعد.", "Henüz özel gün yok."),
  head: async (c) => [
    note(
      c.w(
        "An offer for a season, with its own page on the website and its coupon. Saving an occasion creates or updates its coupon in Coupons; extend it with a later last day, or run it again the next year.",
        "عرض لموسم معين له صفحة خاصة على الموقع وكوبون. حفظ المناسبة ينشئ كوبونها أو يحدّثه في الكوبونات. مدّدها باختيار آخر يوم أبعد، أو كررها في السنة التالية.",
        "Web sitesinde kendi sayfası ve kuponu olan sezonluk teklif. Kaydetmek, Kuponlar'daki kuponunu oluşturur veya günceller; daha geç bir son günle uzatın veya ertesi yıl yeniden çalıştırın.",
      ),
    ),
  ],
  list: async (c) =>
    [...(await occasionsOf(c.store, { fresh: true }))]
      .sort((a, b) => b.startsOn.localeCompare(a.startsOn))
      .map((o) => ({
        id: o.id,
        title: o.name,
        subtitle: `${kindName(c, o.template)} · ${daysText(c, o)}`,
        status: stateOf(c, o),
        meta: [percentOff(c, o.percent), o.couponId ? o.couponCode : c.w(`${o.couponCode} (its coupon went to a later occasion)`, `${o.couponCode} (انتقل كوبونها إلى مناسبة لاحقة)`, `${o.couponCode} (kuponu sonraki özel güne geçti)`), c.w(...PLANS_FOR[o.plans]), `/${OCCASION_TEMPLATES[o.template].slug}`],
      })),
  detail: async (c, id) => {
    const all = await occasionsOf(c.store, { fresh: true });
    const o = all.find((x) => x.id === id);
    if (!o) return null;
    const bundle = isBundleOccasion(o);
    const [coupon, lifetime, { plans }, buyers] = await Promise.all([o.couponId ? c.store.getCoupon(o.couponId) : null, bundle && o.lifetimeCouponId ? c.store.getCoupon(o.lifetimeCouponId) : null, plansNow(c, o.plan), occasionWebsiteBuyers(c.store, o)]);
    // Run again since, its coupon went to that one.
    const later = coupon ? null : all.find((x) => x.id !== o.id && x.template === o.template && x.couponCode === o.couponCode && x.couponId);
    const plan = bundle && o.plan ? plans[o.plan] : null;
    const lifetimeOn = Boolean(plan && (plan.billingMonths === 0 || (plan.periods?.lifetime?.on && plan.periods.lifetime.egpCents)));
    const link = c.link(`/${OCCASION_TEMPLATES[o.template].slug}`);
    const couponLabel = c.w("Its coupon", "كوبونها", "Kuponu");
    const nextDays = daysText(c, { startsOn: dayNextYear(o.startsOn), endsOn: dayNextYear(o.endsOn) });
    const owed = buyers.filter((b) => b.status !== "delivered").length;
    return {
      title: o.name,
      subtitle: `${kindName(c, o.template)} · ${daysText(c, o)}`,
      status: stateOf(c, o),
      link,
      sections: [
        ...(bundle && !o.plan ? [note(c.w("Choose its Yallapp Studio plan: until then its codes work on no plan and its page shows no prices.", "اختر باقة Yallapp Studio لها: حتى ذلك الحين لا تعمل أكوادها على أي باقة ولا تعرض صفحتها أسعارًا.", "Yallapp Studio planını seçin: o zamana kadar kodları hiçbir planda çalışmaz ve sayfası fiyat göstermez."), "warn")] : []),
        ...(plan && !lifetimeOn ? [note(c.w(`${plan.name}'s lifetime period isn't switched on and priced in Admin › Plans › Yallapp Studio, so the page hides the lifetime choice.`, `مدة مدى الحياة في ${plan.name} غير مشغّلة أو بدون سعر في الباقات › Yallapp Studio، لذلك تُخفي الصفحة اختيار مدى الحياة.`, `${plan.name} planının ömür boyu dönemi Planlar › Yallapp Studio'da açık ve fiyatlı değil, bu yüzden sayfa ömür boyu seçeneğini gizler.`), "warn")] : []),
        {
          title: c.w("The offer", "العرض", "Teklif"),
          facts: [
            fact(c.w("Its page", "صفحتها", "Sayfası"), link, "link"),
            fact(c.w("Days", "الأيام", "Günler"), daysText(c, o)),
            fact(bundle ? c.w("Discount, 1 year", "خصم السنة", "1 yıllık indirim") : c.w("Discount", "الخصم", "İndirim"), c.w(`${percentOff(c, o.percent)} with ${o.couponCode}`, `${percentOff(c, o.percent)} بالكود ${o.couponCode}`, `${o.couponCode} ile ${percentOff(c, o.percent)}`)),
            bundle && o.lifetimePercent ? fact(c.w("Discount, lifetime", "خصم مدى الحياة", "Ömür boyu indirim"), c.w(`${percentOff(c, o.lifetimePercent)} with ${o.lifetimeCouponCode}`, `${percentOff(c, o.lifetimePercent)} بالكود ${o.lifetimeCouponCode}`, `${o.lifetimeCouponCode} ile ${percentOff(c, o.lifetimePercent)}`)) : null,
            bundle ? (plan ? { label: c.w("Plan", "الباقة", "Plan"), value: plan.name, to: { collection: "plans", item: o.plan! } } : null) : fact(c.w("Plans", "الباقات", "Planlar"), c.w(...PLANS_FOR[o.plans])),
            coupon
              ? await couponFact(c, couponLabel, coupon)
              : later
                ? { label: couponLabel, value: c.w(`${o.couponCode} went to ${later.name}`, `${o.couponCode} انتقل إلى ${later.name}`, `${o.couponCode}, ${later.name} özel gününe geçti`), to: { collection: "occasions", item: later.id } }
                : fact(couponLabel, c.w("No coupon yet: saving creates it.", "لا يوجد كوبون بعد: الحفظ ينشئه.", "Henüz kupon yok: kaydetmek oluşturur.")),
            lifetime ? await couponFact(c, c.w("Its lifetime coupon", "كوبون مدى الحياة", "Ömür boyu kuponu"), lifetime) : null,
            fact(c.w("Saved", "آخر حفظ", "Kaydedildi"), c.w(`${dayTime(c, o.updatedAt)} by ${o.updatedBy}`, `${dayTime(c, o.updatedAt)} بواسطة ${o.updatedBy}`, `${dayTime(c, o.updatedAt)}, ${o.updatedBy}`)),
          ],
        },
        {
          title: c.w("Run it again next year", "تكرارها في السنة التالية", "Gelecek yıl yeniden çalıştır"),
          text: c.w(
            `A new occasion copying this one, on ${nextDays}, turned on, with a coupon ${o.couponCode} of its own: an account that used the code this year can use it again. This one's coupon keeps its uses, off, as ${o.couponCode.slice(0, 34)}-${o.startsOn.slice(0, 4)}. Do this once this one has ended; this one stays here as the record of its year.`,
            `مناسبة جديدة بنفس البيانات في ${nextDays}، مشغّلة ولها كوبون ${o.couponCode} خاص بها: الحساب الذي استخدم الكود هذه السنة يمكنه استخدامه مرة أخرى. كوبون هذه المناسبة يحتفظ باستخداماته متوقفًا باسم ${o.couponCode.slice(0, 34)}-${o.startsOn.slice(0, 4)}. افعل ذلك بعد انتهائها، وتبقى هذه سجلًا لسنتها.`,
            `${nextDays} tarihlerinde bunun kopyası olan, açık ve kendi ${o.couponCode} kuponuna sahip yeni bir özel gün: bu yıl kodu kullanan hesap yeniden kullanabilir. Bunun kuponu kullanımlarını kapalı olarak ${o.couponCode.slice(0, 34)}-${o.startsOn.slice(0, 4)} adıyla korur. Bunu bu özel gün bitince yapın; bu, yılının kaydı olarak kalır.`,
          ),
          actions: [button("next-year", c.w("Run it again next year", "تكرارها في السنة التالية", "Gelecek yıl yeniden çalıştır"))],
        },
      ],
      children: bundle ? [{ collection: "occasion-websites", label: c.w("Websites owed", "المواقع المستحقة للعملاء", "Borçlu olunan web siteleri"), count: buyers.length, detail: buyers.length ? c.w(`${owed} not delivered yet`, `لم تُسلَّم بعد: ${owed}`, `${owed} tanesi henüz teslim edilmedi`) : null }] : [],
      deleteText: c.w(`Delete ${o.name}? Its page stops showing it and its coupon ${o.couponCode} is turned off (kept with its uses).`, `هل تريد حذف ${o.name}؟ تتوقف صفحتها عن عرضها ويتوقف كوبونها ${o.couponCode} (ويبقى مع استخداماته).`, `${o.name} silinsin mi? Sayfası göstermeyi bırakır, ${o.couponCode} kuponu kapatılır (kullanımlarıyla saklanır).`),
    };
  },
  form: async (c, id) => {
    if (id) {
      const o = await byId(c, id);
      if (!o) return null;
      return { fields: occasionFields(c, isBundleOccasion(o), (await plansNow(c, o.plan)).studio), values: valuesOf(o) };
    }
    const { business, studio } = await plansNow(c);
    const { first, list } = starts(c, business);
    return {
      fields: [
        field.select("start", c.w("Kind and year", "النوع والسنة", "Tür ve yıl"), list.map((s) => ({ value: s.value, label: `${kindName(c, s.template)} · ${s.year}` })), {
          hint: c.w("Fills in the kind's usual days, percentage and code for that year. Creating it creates its coupon, or takes over the coupon with its code when no other occasion has it.", "يملأ الأيام والنسبة والكود المعتادة لهذا النوع في تلك السنة. الإنشاء ينشئ كوبونها، أو يستخدم الكوبون الذي له نفس الكود إذا لم تكن له مناسبة أخرى.", "Türün o yılki olağan günlerini, yüzdesini ve kodunu doldurur. Oluşturmak kuponunu da oluşturur veya başka özel günde olmayan aynı kodlu kuponu devralır."),
        }),
        ...list.flatMap((s) => occasionFields(c, isBundleOccasion(s), studio, (name) => setName(s.value, name), { field: "start", is: [s.value] })),
      ],
      values: { start: first, ...Object.fromEntries(list.flatMap((s) => Object.entries(valuesOf(s.occasion)).map(([name, value]) => [setName(s.value, name), value]))) },
    };
  },
  save: {
    action: async (data, staff) => {
      if (data.has("id")) return saves(updateOccasionAction)(data);
      const start = String(data.get("start"));
      const state = await noticed(saves(createOccasionAction), (to) => (to.searchParams.get("done") === "created" ? { ok: true, message: "Occasion created, with its coupon." } : null))(data, staff);
      // What is wrong is said beside the fields of the kind and year chosen.
      return state?.errors ? { ...state, errors: Object.fromEntries(Object.entries(state.errors).map(([name, text]) => [name === "template" ? "start" : setName(start, name), text])) } : state;
    },
    data: async (c, sent, id, form) => {
      let bundle: boolean;
      if (id) bundle = isBundleOccasion((await byId(c, id)) ?? { template: "black_friday" });
      else {
        const start = starts(c, null).list.find((s) => s.value === sent.values.start);
        for (const name of [...TEXTS, "active"]) form.set(name, sent.values[setName(start?.value ?? "", name)] ?? "");
        form.set("template", start?.template ?? "");
        form.set("year", String(start?.year ?? ""));
        bundle = start ? isBundleOccasion(start) : false;
      }
      if (!bundle) return;
      form.set("bundle", "on");
      form.set("plans", "studio");
    },
  },
  remove: { action: saves(deleteOccasionAction) },
  acts: {
    "next-year": { action: noticed(saves(nextYearOccasionAction), (to) => (to.searchParams.get("done") === "next_year" ? { ok: true, message: "Next year's occasion is ready, on the same days a year on. Its coupon moved to it; last year's stays here as a record." } : null)) },
  },
};

const buyerOf = async (c: AdminContent, paymentId: string): Promise<OccasionWebsiteBuyer | null> => {
  const o = await byId(c, c.parent);
  return o ? ((await occasionWebsiteBuyers(c.store, o)).find((b) => b.paymentId === paymentId) ?? null) : null;
};
const buyerName = (c: AdminContent, b: OccasionWebsiteBuyer) => (b.email ? b.name : c.w("Account deleted", "حساب محذوف", "Hesap silindi"));
const periodOf = (c: AdminContent, b: OccasionWebsiteBuyer) => (b.period === "Lifetime" ? c.w("Lifetime", "مدى الحياة", "Ömür boyu") : c.w("Yearly", "سنوي", "Yıllık"));
const WEBSITE_WORDS: Words = Object.fromEntries(WEBSITE_STATUSES.map((s) => [s, WEBSITES[s][0]]));

export const occasionWebsites: AdminCollection = {
  id: "occasion-websites",
  icon: "web",
  group: "money",
  permission: "view",
  change: "plans.edit",
  parent: "occasions",
  modern: true,
  label: (c) => c.w("Websites owed", "المواقع المستحقة للعملاء", "Borçlu olunan web siteleri"),
  empty: (c) => c.w("No payment with its codes yet.", "لا توجد دفعة بأكوادها بعد.", "Kodlarıyla henüz ödeme yok."),
  filters: (c) => choices(c, WEBSITE_WORDS),
  head: async (c) => {
    const o = await byId(c, c.parent);
    if (!o) return [];
    const codes = [o.couponCode, o.lifetimeCouponCode].filter(Boolean) as string[];
    return [
      note(
        c.w(
          `Every payment made with ${codes.join(" or ")} owes the client a website by webek.org (its Premium Design plan: up to ${WEBSITE_PAGES} pages, a domain and 50 GB SSD hosting free for the first year, SSL, SEO, backups, firewall, CDN, several languages, priority support). webek.org's team contacts the buyer after the purchase, works out the details with them and delivers in 3 days to 1 week depending on the kind of business. After the first year the domain and hosting renew at webek.org at 50% off while the client stays subscribed to Yallapp. The team is emailed at each payment. Each buyer also gets WABEK Business (waabek.com), its WhatsApp platform with campaigns, team inbox, automation and their app's sign-in codes, for as long as their Yallapp plan (a year, or for life): set it up for them. Set where each website is.`,
          `كل دفعة بالكود ${codes.join(" أو ")} يستحق صاحبها موقعًا من webek.org (باقة Premium Design: حتى ${WEBSITE_PAGES} صفحة، ونطاق واستضافة SSD بمساحة 50 جيجابايت مجانًا في السنة الأولى، وSSL وتحسين الظهور في البحث ونسخ احتياطي وجدار حماية وCDN وعدة لغات ودعم بأولوية). يتواصل فريق webek.org مع المشتري بعد الشراء ويتفق معه على التفاصيل ويسلّم خلال 3 أيام إلى أسبوع حسب نوع النشاط. بعد السنة الأولى يُجدد النطاق والاستضافة في webek.org بخصم 50% ما دام العميل مشتركًا في Yallapp. يصل الفريق بريد عند كل دفعة. يحصل كل مشترٍ أيضًا على WABEK Business (waabek.com)، منصة WhatsApp بالحملات وصندوق رسائل الفريق والأتمتة وأكواد الدخول إلى تطبيقه، طوال مدة باقته في Yallapp (سنة أو مدى الحياة): جهّزها له. حدد هنا أين وصل كل موقع.`,
          `${codes.join(" veya ")} ile yapılan her ödeme, müşteriye webek.org'dan bir web sitesi hakkı verir (Premium Design planı: en fazla ${WEBSITE_PAGES} sayfa, ilk yıl ücretsiz alan adı ve 50 GB SSD barındırma, SSL, SEO, yedekler, güvenlik duvarı, CDN, birden fazla dil, öncelikli destek). webek.org ekibi satın alımdan sonra müşteriyle iletişime geçer, ayrıntıları birlikte belirler ve işin türüne göre 3 gün ile 1 hafta arasında teslim eder. İlk yıldan sonra, müşteri Yallapp abonesi kaldığı sürece alan adı ve barındırma webek.org'da %50 indirimle yenilenir. Her ödemede ekibe e-posta gider. Her alıcı ayrıca Yallapp planı süresince (bir yıl veya ömür boyu) WABEK Business'ı (waabek.com) alır: kampanyalar, ekip gelen kutusu, otomasyon ve uygulamasının giriş kodlarıyla WhatsApp platformu; onun için kurun. Her web sitesinin ne durumda olduğunu belirleyin.`,
        ),
      ),
    ];
  },
  list: async (c) => {
    const o = await byId(c, c.parent);
    return (o ? await occasionWebsiteBuyers(c.store, o) : []).map((b) => ({
      id: b.paymentId,
      title: buyerName(c, b),
      subtitle: `${periodOf(c, b)} · ${b.code}`,
      status: websiteState(c, b.status),
      meta: [b.paid, dayTime(c, b.redeemedAt)],
      waiting: b.status === "to_start",
      filters: [b.status],
      words: [b.email],
    }));
  },
  detail: async (c, id) => {
    const b = await buyerOf(c, id);
    if (!b) return null;
    return {
      title: buyerName(c, b),
      subtitle: b.email,
      status: websiteState(c, b.status),
      sections: [
        {
          title: c.w("The purchase", "عملية الشراء", "Satın alma"),
          facts: [
            { label: c.w("Client", "العميل", "Müşteri"), value: buyerName(c, b), to: { collection: "clients", item: b.clientId } },
            fact(c.w("Email", "البريد الإلكتروني", "E-posta"), b.email, "email"),
            fact(c.w("Period", "المدة", "Dönem"), periodOf(c, b)),
            fact(c.w("Code", "الكود", "Kod"), b.code, "code"),
            fact(c.w("Paid", "المدفوع", "Ödenen"), b.paid),
            fact(c.w("On", "في", "Tarih"), dayTime(c, b.redeemedAt)),
            { label: c.w("Its payment", "دفعتها", "Ödemesi"), value: c.w("Open it", "فتحها", "Aç"), to: { collection: "payments", item: b.paymentId } },
          ],
        },
      ],
    };
  },
  form: async (c, id) => {
    const b = id ? await buyerOf(c, id) : null;
    return b ? { fields: [field.select("status", c.w("Website", "الموقع", "Web sitesi"), choices(c, WEBSITE_WORDS))], values: { status: b.status } } : null;
  },
  save: { action: saves(occasionWebsiteAction), data: (c, _sent, id, form) => (form.set("paymentId", id ?? ""), form.set("id", c.parent ?? "")) },
};

export const OCCASION_SAYS: Says[] = [
  ["Occasion created, with its coupon.", "أُنشئت المناسبة مع كوبونها.", "Özel gün kuponuyla birlikte oluşturuldu."],
  ["Next year's occasion is ready, on the same days a year on. Its coupon moved to it; last year's stays here as a record.", "مناسبة السنة التالية جاهزة في نفس الأيام. انتقل إليها الكوبون، وتبقى مناسبة السنة الماضية هنا كسجل.", "Gelecek yılın özel günü aynı günlerde hazır. Kupon ona geçti; geçen yılınki kayıt olarak burada kalır."],
  ["{} saved. Its coupon {} is updated.", "تم حفظ {} وتحديث كوبونها {}.", "{} kaydedildi. {} kuponu güncellendi."],
  ["This occasion no longer exists.", "هذه المناسبة لم تعد موجودة.", "Bu özel gün artık yok."],
  ["Next year's occasion couldn't be made.", "لم يمكن إنشاء مناسبة السنة التالية.", "Gelecek yılın özel günü oluşturulamadı."],
  ["Choose the kind of occasion.", "اختر نوع المناسبة.", "Özel günün türünü seçin."],
  ["Give the occasion a name of up to 80 characters.", "اكتب اسمًا للمناسبة لا يزيد عن 80 حرفًا.", "Özel güne en fazla 80 karakterlik bir ad verin."],
  ["Choose the first day.", "اختر أول يوم.", "İlk günü seçin."],
  ["Choose the last day.", "اختر آخر يوم.", "Son günü seçin."],
  ["The last day comes on or after the first.", "آخر يوم يكون في نفس أول يوم أو بعده.", "Son gün, ilk günle aynı veya sonra olmalı."],
  ["An occasion lasts up to three months.", "مدة المناسبة لا تزيد عن ثلاثة أشهر.", "Bir özel gün en fazla üç ay sürer."],
  ["Enter a whole percentage from 1 to 90.", "اكتب نسبة صحيحة من 1 إلى 90.", "1 ile 90 arası tam bir yüzde girin."],
  ["Use 3 to 40 capital letters, digits, - or _.", "استخدم من 3 إلى 40 حرفًا إنجليزيًا كبيرًا أو رقمًا أو - أو _.", "3 ile 40 arası büyük harf, rakam, - veya _ kullanın."],
  ["Choose the plans.", "اختر الباقات.", "Planları seçin."],
  ["{} is the coupon of {}. Choose another code.", "{} هو كوبون {}. اختر كودًا آخر.", "{}, {} özel gününün kuponu. Başka bir kod seçin."],
  ["Another coupon has the code {} (Admin › Coupons). Choose another code.", "يوجد كوبون آخر بالكود {} في الكوبونات. اختر كودًا آخر.", "{} kodu başka bir kuponda var (Kuponlar). Başka bir kod seçin."],
  ["Another coupon has the code {} (Admin › Coupons), which this year's coupon is kept under. Rename that one first.", "يوجد كوبون آخر بالكود {} في الكوبونات، وهو الاسم الذي يُحفظ به كوبون هذه السنة. غيّر اسم ذلك الكوبون أولًا.", "Bu yılın kuponunun saklanacağı {} kodu başka bir kuponda var (Kuponlar). Önce onun adını değiştirin."],
  ["These days overlap {} ({}). Two occasions of a kind can't be on the same days.", "تتداخل هذه الأيام مع {} ({}). لا يمكن أن تكون مناسبتان من نفس النوع في نفس الأيام.", "Bu günler {} ({}) ile çakışıyor. Aynı türden iki özel gün aynı günlerde olamaz."],
  ["{} is on now. Run it again once it has ended (or after turning it off): next year's gets a coupon {} of its own, and this one's is kept, off, as {}.", "{} تعمل الآن. كررها بعد انتهائها أو بعد إيقافها: تحصل مناسبة السنة التالية على كوبون {} خاص بها، ويُحفظ كوبون هذه متوقفًا باسم {}.", "{} şu anda açık. Bittikten (veya kapattıktan) sonra yeniden çalıştırın: gelecek yılınki kendi {} kuponunu alır, bununki kapalı olarak {} adıyla saklanır."],
  ["{} is still to come. Run it again once it has ended (or after turning it off): next year's gets a coupon {} of its own, and this one's is kept, off, as {}.", "{} لم تبدأ بعد. كررها بعد انتهائها أو بعد إيقافها: تحصل مناسبة السنة التالية على كوبون {} خاص بها، ويُحفظ كوبون هذه متوقفًا باسم {}.", "{} henüz gelmedi. Bittikten (veya kapattıktan) sonra yeniden çalıştırın: gelecek yılınki kendi {} kuponunu alır, bununki kapalı olarak {} adıyla saklanır."],
  ["Choose where the website is.", "اختر أين وصل الموقع.", "Web sitesinin durumunu seçin."],
  ["No payment with this offer's codes has that number.", "لا توجد دفعة بأكواد هذا العرض بهذا الرقم.", "Bu teklifin kodlarıyla bu numarada bir ödeme yok."],
];
