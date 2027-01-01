import { adminGrantYallaYearAction, adminIssueYallaCodeAction, adminReleaseYallaSiteAction, adminRevokeYallaCodeAction, adminSuspendYallaCodeAction, saveYallaCatalogAction, saveYallaPricesAction, saveYallaRulesAction } from "@/app/actions/admin-yalla";
import { isLifetimeEnd } from "../../../billing/periods";
import { effectivePlans } from "../../../entitlements";
import type { FormState } from "../../../forms";
import { day, fact, field, saves, section } from "../../../owner/content/build";
import type { Option } from "../../../owner/content/types";
import { planFamily, plansInOrder, plansShown } from "../../../plans";
import { platformSetting, yallappBilling } from "../../../settings/platform";
import { yallaCodeRow, yallaCodeRows, type YallaCodeRow } from "../../../yalla/admin-codes";
import { yallaCatalog, type YallaCatalog } from "../../../yalla/catalog";
import { maskYallaCode, releaseAllowance, RELEASE_WINDOW_DAYS, RELEASES_PER_WINDOW } from "../../../yalla/codes";
import { MAX_YALLA_DISCOUNT, MAX_YALLA_SITES, yallaPriceAsYallapp } from "../../../yalla/prices";
import { cleanYallaRule, ruleDiscount, yallaRuleOf } from "../../../yalla/rules";
import { COMES_WITH, YALLA_BILLINGS, YALLA_ITEMS, YALLA_PRODUCTS, type YallaEntitlement } from "../../../yalla/types";
import { button, choices, many, money, status } from "../build";
import type { AdminCollection, AdminContent, Says } from "../types";
import { note, noticed } from "./money-kit";
import { BILLING_WORDS, billingWord, ruleText, yallaName } from "./plans-yalla-words";

/** 326 Admin › Yalla LMS & theme: every account's code with what it owns and its sites; the prices, the bundle and what each plan gives. */

const DONE: Record<string, FormState> = {
  released: { ok: true, message: "The site was released. The client can activate the code on another site." },
  suspended: { ok: true, message: "The code is suspended: it answers as owning nothing until it's restored." },
  restored: { ok: true, message: "The code is restored." },
  revoked: { ok: true, message: "The code is revoked for good: it answers as an unknown code. Issue the account a new one if it needs one." },
  revoked_code: { message: "This account's code is revoked. Nothing changed." },
  issued: { ok: true, message: "A code was issued. The account's owner sees it on Plugins & themes. It's in the audit log." },
  kept: { ok: true, message: "The account already had a code: it was kept. Anything you gave is in the audit log." },
  granted: { ok: true, message: "It was given. It's in the audit log." },
  invalid: { message: "That client, code or item wasn't found. Nothing changed." },
};
const done = (to: URL): FormState | null => DONE[to.searchParams.get("done") ?? ""] ?? null;

const codeState = (c: AdminContent, r: YallaCodeRow) =>
  r.code.status === "revoked" ? status(c.w("Revoked", "ملغى نهائيًا", "İptal edildi"), "danger") : r.code.status === "suspended" ? status(c.w("Suspended", "موقوف", "Askıda"), "danger") : status(c.w("Active", "يعمل", "Etkin"), "success");

function ownedText(c: AdminContent, e: YallaEntitlement): string {
  const lifetime = isLifetimeEnd(e.activeUntil);
  const on = day(c, e.activeUntil);
  return [
    lifetime ? c.w("for good", "للأبد", "kalıcı") : e.activeUntil > c.now ? c.w(`until ${on}`, `حتى ${on}`, `${on} tarihine kadar`) : c.w(`ended ${on}`, `انتهى في ${on}`, `${on} tarihinde bitti`),
    e.renew || lifetime ? null : c.w("renewal off", "التجديد متوقف", "yenileme kapalı"),
    e.source === "grant" ? c.w(`given by ${e.grantedBy ?? "the team"}`, `أعطاه ${e.grantedBy ?? "الفريق"}`, `veren: ${e.grantedBy ?? "ekip"}`) : null,
  ]
    .filter(Boolean)
    .join(" · ");
}

const ofCode = (r: YallaCodeRow) => YALLA_PRODUCTS.flatMap((p) => r.entitlements.filter((e) => e.product === p).slice(0, 1));

/** What can be given by hand, each with its period. */
const gifts = (c: AdminContent, catalog: YallaCatalog): Option[] => YALLA_ITEMS.map((i) => ({ value: i, label: `${yallaName(c, i, catalog.bundle)} (${billingWord(c, catalog.billing[i])})` }));

export const yalla: AdminCollection = {
  id: "yalla",
  icon: "school",
  group: "money",
  permission: "view",
  change: "clients.edit",
  modern: true,
  label: (c) => c.w("Yalla LMS & theme", "Yalla LMS والقالب", "Yalla LMS ve tema"),
  empty: (c) => c.w("No codes yet.", "لا توجد أكواد بعد.", "Henüz kod yok."),
  head: async (c) => [
    {
      title: null,
      text: c.w(
        "Our WordPress plugins (Yalla LMS, Yalla Exams) and theme, sold with or without a Yallapp plan (Dashboard › Plugins & themes). What each plan includes or takes off is in the plans' rules; everyone else pays the list price.",
        "إضافاتنا لـ WordPress (Yalla LMS وYalla Exams) والقالب، تُباع مع باقة Yallapp أو بدونها (لوحة التحكم › الإضافات والقوالب). ما تشمله كل باقة أو تخصمه موجود في قواعد الباقات، وغيرهم يدفع السعر الأساسي.",
        "WordPress eklentilerimiz (Yalla LMS, Yalla Exams) ve temamız; Yallapp planıyla veya plansız satılır (Panel › Eklentiler ve temalar). Her planın neyi içerdiği veya indirdiği plan kurallarındadır; diğer herkes liste fiyatını öder.",
      ),
      facts: [
        { label: c.w("Prices and periods", "الأسعار والمدد", "Fiyatlar ve dönemler"), value: c.w("What each item costs", "سعر كل عنصر", "Her ürünün fiyatı"), to: { collection: "yalla-prices" } },
        { label: c.w("Bundle and sites", "الحزمة والمواقع", "Paket ve siteler"), value: c.w("What the bundle gives, sites per code", "ما تعطيه الحزمة وعدد المواقع لكل كود", "Paketin içeriği, kod başına site"), to: { collection: "yalla-catalog" } },
        { label: c.w("What each plan gives", "ما تعطيه كل باقة", "Her planın verdiği"), value: c.w("Included, a discount or none", "مشمول أو بخصم أو بدون", "Dahil, indirimli veya yok"), to: { collection: "yalla-rules" } },
      ],
    },
    {
      title: c.w("Licences", "التراخيص", "Lisanslar"),
      text: c.w(
        "Accounts' own codes. Plan holders also use their app's code (its licence key renamed), which counts their purchases too: see the client's licence. Search by email, name, client ID, the code or its last 4.",
        "أكواد الحسابات نفسها. أصحاب الباقات يستخدمون أيضًا كود تطبيقهم (مفتاح الترخيص باسم آخر) وهو يشمل مشترياتهم كذلك: راجع ترخيص العميل. ابحث بالبريد أو الاسم أو معرّف العميل أو الكود أو آخر 4 خانات منه.",
        "Hesapların kendi kodları. Plan sahipleri uygulamalarının kodunu da kullanır (lisans anahtarının başka adı) ve bu, satın aldıklarını da kapsar: müşterinin lisansına bakın. E-posta, ad, müşteri kimliği, kod veya son 4 hanesiyle arayın.",
      ),
    },
  ],
  tools: async (c) => [
    button("issue", c.w("Issue a code by hand", "إصدار كود يدويًا", "Elle kod ver"), {
      fields: [
        field.find("client", c.w("Client", "العميل", "Müşteri"), { collection: "clients" }, { required: true, hint: c.w("An account's own code. An account that has a code keeps it.", "كود خاص بالحساب. الحساب الذي لديه كود يحتفظ به.", "Hesabın kendi kodu. Kodu olan hesap onu korur.") }),
        field.select("item", c.w("Give", "أعطِ معه", "Ver"), [{ value: "", label: c.w("Nothing yet", "لا شيء الآن", "Şimdilik hiçbir şey") }, ...gifts(c, await yallaCatalog(c.store, { fresh: true }))]),
      ],
      values: { client: "", item: "" },
    }),
  ],
  searches: true,
  pages: async (c, { search, page, perPage }) => {
    const { rows } = await yallaCodeRows(c.store, search ?? "");
    return {
      total: rows.length,
      rows: rows.slice((page - 1) * perPage, page * perPage).map((r) => ({
        id: r.code.id,
        title: r.client ? (r.user?.name ?? c.w("Client", "عميل", "Müşteri")) : c.w("Account removed", "حساب محذوف", "Hesap silindi"),
        subtitle: [maskYallaCode(r.code.codeLast4), r.user?.email].filter(Boolean).join(" · "),
        status: codeState(c, r),
        meta: [
          ...(r.entitlements.length ? ofCode(r).map((e) => `${yallaName(c, e.product)} ${ownedText(c, e)}`) : [c.w("Nothing bought", "لم يشترِ شيئًا", "Hiçbir şey alınmadı")]),
          ...(r.sites.length ? r.sites.map((s) => s.siteUrl) : [c.w("No site yet", "لا يوجد موقع بعد", "Henüz site yok")]),
        ],
      })),
    };
  },
  detail: async (c, id) => {
    const code = await c.store.getYallaCode(id);
    if (!code) return null;
    const [r, catalog] = await Promise.all([yallaCodeRow(c.store, code), yallaCatalog(c.store, { fresh: true })]);
    const left = releaseAllowance(code, c.now).left;
    const last = r.lastDownload;
    return {
      title: r.client ? (r.user?.name ?? c.w("Client", "عميل", "Müşteri")) : c.w("Account removed", "حساب محذوف", "Hesap silindi"),
      subtitle: maskYallaCode(code.codeLast4),
      status: codeState(c, r),
      sections: [
        {
          title: c.w("The code", "الكود", "Kod"),
          facts: [
            fact(c.w("Code", "الكود", "Kod"), maskYallaCode(code.codeLast4)),
            r.client ? { label: c.w("Client", "العميل", "Müşteri"), value: r.user?.name ?? c.w("Client", "عميل", "Müşteri"), to: { collection: "clients", item: r.client.id } } : null,
            fact(c.w("Email", "البريد الإلكتروني", "E-posta"), r.user?.email, "email"),
            fact(c.w("Releases left", "مرات فك الربط المتبقية", "Kalan site bırakma"), c.w(`${left} of ${RELEASES_PER_WINDOW} in ${RELEASE_WINDOW_DAYS} days`, `${left} من ${RELEASES_PER_WINDOW} خلال ${RELEASE_WINDOW_DAYS} يومًا`, `${RELEASE_WINDOW_DAYS} günde ${left} / ${RELEASES_PER_WINDOW}`)),
            fact(c.w("Last download", "آخر تنزيل", "Son indirme"), last ? `${yallaName(c, last.product)} ${last.version} · ${day(c, last.createdAt)}` : null),
          ],
        },
        { title: c.w("What it owns", "ما يملكه", "Sahip oldukları"), text: r.entitlements.length ? null : c.w("Nothing bought", "لم يشترِ شيئًا", "Hiçbir şey alınmadı"), facts: ofCode(r).map((e) => fact(yallaName(c, e.product), ownedText(c, e))) },
        {
          title: c.w("Sites", "المواقع", "Siteler"),
          text: r.sites.length ? null : c.w("No site yet", "لا يوجد موقع بعد", "Henüz site yok"),
          lines: r.sites.map((s) => ({ title: s.siteUrl, detail: `${c.w(`since ${day(c, s.boundAt)}`, `منذ ${day(c, s.boundAt)}`, `${day(c, s.boundAt)} tarihinden beri`)} · ${s.products.map((p) => yallaName(c, p)).join(", ")}` })),
          actions: [
            r.sites.length
              ? button("release", c.w("Release a site", "فك ربط موقع", "Siteyi bırak"), { fields: [field.select("site", c.w("Site", "الموقع", "Site"), r.sites.map((s) => ({ value: s.siteUrl, label: s.siteUrl })))], values: { site: r.sites[0]!.siteUrl } })
              : null,
          ],
        },
      ],
      actions:
        code.status === "revoked"
          ? []
          : [
              button("give", c.w("Give something", "إعطاء عنصر مجانًا", "Bir ürün ver"), { fields: [field.select("item", c.w("What to give", "ماذا تعطي", "Ne verilecek"), gifts(c, catalog))], values: { item: YALLA_ITEMS[0]! } }),
              code.status === "suspended" ? button("restore", c.w("Restore", "إعادة التشغيل", "Geri aç"), { tone: "primary" }) : button("suspend", c.w("Suspend", "إيقاف", "Askıya al"), { tone: "danger" }),
              button("revoke", c.w("Revoke", "إلغاء نهائي", "İptal et"), {
                tone: "danger",
                confirm: c.w(`Revoke the code ending ${code.codeLast4} for good? Its sites stop at their next check.`, `هل تريد إلغاء الكود المنتهي بـ ${code.codeLast4} نهائيًا؟ تتوقف مواقعه عند الفحص التالي.`, `${code.codeLast4} ile biten kod kalıcı olarak iptal edilsin mi? Siteleri bir sonraki kontrolde durur.`),
              }),
            ],
    };
  },
  acts: {
    issue: { action: noticed(adminIssueYallaCodeAction, done) },
    give: {
      action: noticed(adminGrantYallaYearAction, done),
      data: async (c, id, _v, form) => form.set("client", (await c.store.getYallaCode(id))?.clientId ?? ""),
    },
    suspend: { action: noticed(adminSuspendYallaCodeAction, done), data: (_c, id, _v, form) => (form.set("code", id), form.set("suspend", "1")) },
    restore: { action: noticed(adminSuspendYallaCodeAction, done), data: (_c, id, _v, form) => (form.set("code", id), form.set("suspend", "0")) },
    revoke: { action: noticed(adminRevokeYallaCodeAction, done), data: (_c, id, _v, form) => (form.set("code", id), form.set("confirm", "revoke")) },
    release: { action: noticed(adminReleaseYallaSiteAction, done), data: (_c, id, _v, form) => form.set("code", id) },
  },
};

export const yallaPrices: AdminCollection = {
  id: "yalla-prices",
  icon: "payments",
  group: "money",
  permission: "view",
  change: "plans.edit",
  modern: true,
  listed: false,
  single: true,
  label: (c) => c.w("Prices and periods", "الأسعار والمدد", "Fiyatlar ve dönemler"),
  head: async (c) => {
    const exams = (await yallaCatalog(c.store, { fresh: true })).latest.yalla_exams?.version;
    return [
      note(
        c.w(
          `Clients see the dollars and are charged them by card (Stripe) or PayPal. The pounds are what Kashier or Fawaterk charge: the ones set here, else the dollars at the team's rate, as for add-ons. A month adds a month from the end; once is for good, with no renewal or reminder. Yalla Exams is sold once it has a published release${exams ? ` (now ${exams})` : " (none yet)"}. Yalla Seasons comes with each of the others, and Yalla Editor with the theme: each is sold on its own too. Those two, Yalla Store and the templates are sold once they have a release; leave a price empty to stop selling one.`,
          `يرى العملاء السعر بالدولار ويدفعونه بالبطاقة (Stripe) أو PayPal. الجنيه هو ما يخصمه Kashier أو Fawaterk: السعر المحدد هنا، وإلا الدولار حسب سعر الصرف مثل الإضافات. الشهر يضيف شهرًا من تاريخ النهاية، والمرة الواحدة للأبد بدون تجديد أو تذكير. يُباع Yalla Exams عندما يكون له إصدار منشور${exams ? ` (الآن ${exams})` : " (لا يوجد بعد)"}. يأتي Yalla Seasons مع أي عنصر آخر، وYalla Editor مع القالب، ويُباع كل منهما وحده أيضًا. يُباع الاثنان وYalla Store والقوالب الجاهزة عندما يكون لها إصدار، واترك السعر فارغًا لإيقاف البيع.`,
          `Müşteriler dolar tutarını görür ve kartla (Stripe) veya PayPal ile öder. EGP, Kashier veya Fawaterk'in çektiği tutardır: burada yazılan, yoksa ek hizmetlerdeki gibi doların kur karşılığı. Ay, bitişten itibaren bir ay ekler; bir kez ise kalıcıdır, yenileme veya hatırlatma olmaz. Yalla Exams, yayımlanmış bir sürümü olunca satılır${exams ? ` (şu anda ${exams})` : " (henüz yok)"}. Yalla Seasons diğerlerinin her biriyle, Yalla Editor temayla gelir; her biri tek başına da satılır. Bu ikisi, Yalla Store ve hazır siteler bir sürümü olunca satılır; satışı durdurmak için fiyatı boş bırakın.`,
        ),
      ),
    ];
  },
  form: async (c) => {
    const [catalog, billing] = await Promise.all([yallaCatalog(c.store, { fresh: true }), yallappBilling(c.store, { fresh: true })]);
    return {
      fields: YALLA_ITEMS.flatMap((item) => {
        const { usdCents } = catalog.prices[item];
        const atRate = usdCents ? yallaPriceAsYallapp({ usdCents, egpCents: null }, 0, billing.egpPerUsd) : null;
        const shown = atRate ? money(c, atRate.egpCents, "EGP") : null;
        return section(yallaName(c, item, catalog.bundle), [
          field.money(`${item}_usd`, c.w("Dollars", "بالدولار", "Dolar"), { unit: "USD", required: item === "bundle" || COMES_WITH[item] === undefined }),
          field.money(`${item}_egp`, c.w("Pounds (optional)", "بالجنيه (اختياري)", "Mısır lirası (isteğe bağlı)"), {
            unit: "EGP",
            hint: shown ? c.w(`Empty: ${shown} at today's rate`, `لو تُرك فارغًا: ${shown} بسعر اليوم`, `Boşsa: bugünkü kurla ${shown}`) : c.w("Empty: the dollars at the team's rate", "لو تُرك فارغًا: سعر الدولار حسب سعر الصرف", "Boşsa: doların kur karşılığı"),
          }),
          field.select(`${item}_billing`, c.w("Pays for", "يغطي", "Ne kadar süre için"), choices(c, BILLING_WORDS, YALLA_BILLINGS)),
        ]);
      }),
      values: Object.fromEntries(
        YALLA_ITEMS.flatMap((item) => {
          const p = catalog.prices[item];
          return [[`${item}_usd`, p.usdCents ? String(p.usdCents / 100) : ""], [`${item}_egp`, p.egpCents === null ? "" : String(p.egpCents / 100)], [`${item}_billing`, catalog.billing[item]]];
        }),
      ),
    };
  },
  save: { action: saves(saveYallaPricesAction) },
};

export const yallaBundle: AdminCollection = {
  id: "yalla-catalog",
  icon: "bundle",
  group: "money",
  permission: "view",
  change: "plans.edit",
  modern: true,
  listed: false,
  single: true,
  label: (c) => c.w("Bundle and sites", "الحزمة والمواقع", "Paket ve siteler"),
  head: async (c) => [
    note(
      c.w(
        "A bundle code covers each product it gives. Sites per code: how many WordPress sites one code may use a product on (1 is one website for everything). An app's code stays on its app's website.",
        "كود الحزمة يشمل كل منتج تعطيه. عدد المواقع لكل كود: كم موقع WordPress يمكن استخدام المنتج عليه بكود واحد (1 يعني موقعًا واحدًا لكل شيء). كود التطبيق يبقى على موقع تطبيقه.",
        "Paket kodu, verdiği her ürünü kapsar. Kod başına site: bir kodun bir ürünü kaç WordPress sitesinde kullanabileceği (1, her şey için tek site). Uygulamanın kodu kendi uygulamasının sitesinde kalır.",
      ),
    ),
  ],
  form: async (c) => {
    const catalog = await yallaCatalog(c.store, { fresh: true });
    return {
      fields: [
        field.many("bundle", c.w("The bundle gives", "تعطي الحزمة", "Paketin verdikleri"), YALLA_PRODUCTS.map((p) => ({ value: p, label: yallaName(c, p) }))),
        ...section(c.w("Sites per code", "عدد المواقع لكل كود", "Kod başına site"), YALLA_PRODUCTS.map((p) => field.whole(`${p}_sites`, c.w(`${yallaName(c, p)}: sites per code`, `${yallaName(c, p)}: المواقع لكل كود`, `${yallaName(c, p)}: kod başına site`), { required: true, hint: c.w(`From 1 to ${MAX_YALLA_SITES}.`, `من 1 إلى ${MAX_YALLA_SITES}.`, `1 ile ${MAX_YALLA_SITES} arası.`) }))),
      ],
      values: { bundle: many(catalog.bundle), ...Object.fromEntries(YALLA_PRODUCTS.map((p) => [`${p}_sites`, String(catalog.sites[p])])) },
    };
  },
  save: { action: saves(saveYallaCatalogAction) },
};

/** The plans with what each gives: one at a time here, where the website has them as one table. */
async function rulesNow(c: AdminContent) {
  const [setting, plans, edits] = await Promise.all([platformSetting(c.store, "yallaProducts", { fresh: true }), effectivePlans(c.store), platformSetting(c.store, "plans", { fresh: true })]);
  return {
    plans,
    shown: (["regular", "studio"] as const).flatMap((family) => plansInOrder(plansShown(family, edits?.value), plans)),
    rule: (plan: string, item: (typeof YALLA_ITEMS)[number]) => yallaRuleOf(setting?.value, plans, plan, item),
    /** Products that come with others may have no rule of their own. */
    saved: (plan: string) => YALLA_ITEMS.every((item) => (item !== "bundle" && COMES_WITH[item] !== undefined) || cleanYallaRule(setting?.value?.rules?.[plan]?.[item]) !== null),
  };
}

const RULE_KINDS = (c: AdminContent): Option[] => [
  { value: "included", label: c.w("Included", "مشمول", "Dahil") },
  { value: "discount", label: c.w("Discount", "خصم", "İndirim") },
  { value: "none", label: c.w("None (list price)", "بدون (السعر الأساسي)", "Yok (liste fiyatı)") },
];

export const yallaRules: AdminCollection = {
  id: "yalla-rules",
  icon: "fact_check",
  group: "money",
  permission: "view",
  change: "plans.edit",
  modern: true,
  listed: false,
  label: (c) => c.w("What each plan gives", "ما تعطيه كل باقة", "Her planın verdiği"),
  head: async (c) => [
    note(
      c.w(
        "For each plan and item: included (free, nothing to buy), a discount (1–40% off while the plan is active) or none. An included bundle includes each of its products. Until a plan is saved here it follows its features and its discount, as before. Saving also sets the plans' Yalla features, which their sites read at their next licence check.",
        "لكل باقة وعنصر: مشمول (مجانًا بدون شراء)، أو خصم (من 1 إلى 40% ما دامت الباقة تعمل)، أو بدون. الحزمة المشمولة تشمل كل منتجاتها. الباقة التي لم تُحفظ هنا تتبع مزاياها وخصمها كما كان. الحفظ يحدد أيضًا مزايا Yalla في الباقة، وتقرؤها المواقع عند فحص الترخيص التالي.",
        "Her plan ve ürün için: dahil (ücretsiz, alınacak bir şey yok), indirim (plan etkinken %1–40) veya yok. Dahil olan paket tüm ürünlerini kapsar. Burada kaydedilene kadar plan, önceki gibi özelliklerini ve indirimini izler. Kaydetmek, planın Yalla özelliklerini de belirler; siteler bunları bir sonraki lisans kontrolünde okur.",
      ),
    ),
  ],
  list: async (c) => {
    const now = await rulesNow(c);
    return now.shown.map((id) => ({
      id,
      title: now.plans[id].name,
      subtitle: planFamily(id) === "studio" ? c.w("Yallapp Studio", "مشاريع Yallapp Studio", "Yallapp Studio") : c.w("Regular apps", "التطبيقات العادية", "Normal uygulamalar"),
      status: now.saved(id) ? status(c.w("Set here", "محددة هنا", "Burada belirlendi"), "success") : status(c.w("From its features and discount", "حسب مزاياها وخصمها", "Özelliklerinden ve indiriminden")),
      meta: YALLA_ITEMS.map((item) => `${yallaName(c, item)}: ${ruleText(c, now.rule(id, item))}`),
    }));
  },
  detail: async (c, id) => {
    const now = await rulesNow(c);
    const plan = now.shown.find((p) => p === id);
    if (!plan) return null;
    return {
      title: now.plans[plan].name,
      status: now.saved(plan) ? status(c.w("Set here", "محددة هنا", "Burada belirlendi"), "success") : status(c.w("From its features and discount", "حسب مزاياها وخصمها", "Özelliklerinden ve indiriminden")),
      sections: [
        { title: c.w("What its clients get", "ما يحصل عليه عملاؤها", "Müşterilerinin aldıkları"), facts: YALLA_ITEMS.map((item) => fact(yallaName(c, item), ruleText(c, now.rule(plan, item)))) },
        { title: null, facts: [{ label: c.w("The plan", "الباقة", "Plan"), value: now.plans[plan].name, to: { collection: "plans", item: plan } }] },
      ],
    };
  },
  form: async (c, id) => {
    const now = await rulesNow(c);
    const plan = now.shown.find((p) => p === id);
    if (!plan) return null;
    return {
      fields: YALLA_ITEMS.flatMap((item) => [
        field.select(`${plan}__${item}`, yallaName(c, item), RULE_KINDS(c)),
        field.whole(`${plan}__${item}__pct`, c.w(`${yallaName(c, item)}: percent off`, `${yallaName(c, item)}: نسبة الخصم`, `${yallaName(c, item)}: indirim yüzdesi`), { unit: "%", when: { field: `${plan}__${item}`, is: ["discount"] }, hint: c.w(`From 1 to ${MAX_YALLA_DISCOUNT}.`, `من 1 إلى ${MAX_YALLA_DISCOUNT}.`, `1 ile ${MAX_YALLA_DISCOUNT} arası.`) }),
      ]),
      values: Object.fromEntries(
        YALLA_ITEMS.flatMap((item) => {
          const rule = now.rule(plan, item);
          return [[`${plan}__${item}`, rule.kind], [`${plan}__${item}__pct`, ruleDiscount(rule) ? String(ruleDiscount(rule)) : ""]];
        }),
      ),
    };
  },
  save: {
    action: async (data) => {
      const state = await saveYallaRulesAction({}, data);
      return state.ok ? { ...state, message: "Rules saved. Clients on this plan see them now." } : state;
    },
    data: (_c, _sent, id, form) => form.set("plan", id ?? ""),
  },
};

export const YALLA_SAYS: Says[] = [
  [DONE.released!.message!, "تم فك ربط الموقع. يمكن للعميل تفعيل الكود على موقع آخر.", "Site bırakıldı. Müşteri kodu başka bir sitede etkinleştirebilir."],
  [DONE.suspended!.message!, "تم إيقاف الكود: يُعامل كأنه لا يملك شيئًا حتى يُعاد تشغيله.", "Kod askıya alındı: geri açılana kadar hiçbir şeye sahip değilmiş gibi yanıt verir."],
  [DONE.restored!.message!, "تمت إعادة تشغيل الكود.", "Kod geri açıldı."],
  [DONE.revoked!.message!, "تم إلغاء الكود نهائيًا ويُعامل ككود غير معروف. أصدر للحساب كودًا جديدًا إذا احتاج.", "Kod kalıcı olarak iptal edildi: bilinmeyen kod olarak yanıt verir. Gerekirse hesaba yenisini verin."],
  [DONE.revoked_code!.message!, "كود هذا الحساب ملغى نهائيًا. لم يتغير شيء.", "Bu hesabın kodu iptal edilmiş. Hiçbir şey değişmedi."],
  [DONE.issued!.message!, "تم إصدار الكود. يراه صاحب الحساب في الإضافات والقوالب. سُجل ذلك في سجل التغييرات.", "Kod verildi. Hesap sahibi onu Eklentiler ve temalar'da görür. Denetim kaydında yer alır."],
  [DONE.kept!.message!, "لدى الحساب كود بالفعل وتم الاحتفاظ به. ما أعطيته مسجل في سجل التغييرات.", "Hesabın zaten kodu vardı ve korundu. Verdikleriniz denetim kaydındadır."],
  [DONE.granted!.message!, "تم الإعطاء، وسُجل في سجل التغييرات.", "Verildi. Denetim kaydında yer alır."],
  [DONE.invalid!.message!, "لم يُعثر على العميل أو الكود أو العنصر. لم يتغير شيء.", "Müşteri, kod veya ürün bulunamadı. Hiçbir şey değişmedi."],
  ["Prices saved. New purchases pay them now.", "تم حفظ الأسعار. تسري على المشتريات الجديدة الآن.", "Fiyatlar kaydedildi. Yeni satın alımlar artık bunları öder."],
  ["Enter a price in dollars, from 1 to 100000.", "اكتب سعرًا بالدولار من 1 إلى 100000.", "1 ile 100000 arası bir dolar fiyatı girin."],
  ["Enter a price in pounds, or leave it empty for the dollars at the rate.", "اكتب سعرًا بالجنيه، أو اترك الخانة فارغة ليُحسب من الدولار حسب سعر الصرف.", "EGP fiyatı girin veya doların kur karşılığı için boş bırakın."],
  ["Choose a year, a month or once.", "اختر سنة أو شهرًا أو مرة واحدة.", "Bir yıl, bir ay veya bir kez seçin."],
  ["Saved. New activations and purchases follow it now.", "تم الحفظ. يسري على التفعيلات والمشتريات الجديدة الآن.", "Kaydedildi. Yeni etkinleştirmeler ve satın alımlar artık buna uyar."],
  ["Tick two products or more.", "اختر منتجين أو أكثر.", "İki veya daha fazla ürün seçin."],
  ["Enter a whole number from 1 to {}.", "اكتب عددًا صحيحًا من 1 إلى {}.", "1 ile {} arası tam sayı girin."],
  ["Rules saved. Clients on this plan see them now.", "تم حفظ القواعد. يراها عملاء هذه الباقة الآن.", "Kurallar kaydedildi. Bu plandaki müşteriler artık bunları görür."],
  ["Check the rules marked below. Nothing was saved.", "راجع القواعد المحددة. لم يُحفظ شيء.", "İşaretli kuralları kontrol edin. Hiçbir şey kaydedilmedi."],
  ["Enter a whole percent from 1 to {}.", "اكتب نسبة صحيحة من 1 إلى {}.", "1 ile {} arası tam yüzde girin."],
  ["Choose included, a discount or none.", "اختر مشمول أو خصم أو بدون.", "Dahil, indirim veya yok seçin."],
  ["Unknown plan. Reload the page.", "هذه الباقة غير معروفة. حدّث الصفحة.", "Bilinmeyen plan. Sayfayı yenileyin."],
];
