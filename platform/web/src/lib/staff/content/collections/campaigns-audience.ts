import { countMailAudienceAction, deleteMailSegmentAction, saveMailCampaignAction, saveMailSegmentAction } from "@/app/actions/admin-mail";
import { countryName, countryOptions } from "../../../account/country";
import { audienceIsEveryone, audiencePeople, cleanAudience, resolveAudience } from "../../../mailing/audience";
import type { MailAudience, MailCampaign } from "../../../mailing/types";
import { count, day, dayTime, field, section } from "../../../owner/content/build";
import type { Field, Form, Section } from "../../../owner/content/types";
import { PLANS } from "../../../plans";
import { getPlans } from "../../../settings/platform";
import { APP_TYPE_SWITCHES } from "../../../switches";
import type { StaffContext } from "../../api/http";
import { choices, many, on, word, type Words } from "../build";
import type { AdminCollection, AdminContent } from "../types";
import { carried, carry, LANG_WORDS, said, stable, typeName, type Carried } from "./content-editing";
import { ACCOUNT_STATES, langOptions } from "./campaigns-words";

/** 326 Who a campaign goes to: its audience (the editor's first step) and the audiences the team saved. */

const PEOPLE: Words = {
  accounts: ["Accounts: people registered on Yallapp", "الحسابات: المسجلون في Yallapp", "Hesaplar: Yallapp'a kayıtlı kişiler"],
  contacts: ["Contacts: your customers and leads without an account", "جهات الاتصال: عملاؤكم والمهتمون الذين ليس لديهم حساب", "Kişiler: hesabı olmayan müşterileriniz ve adaylarınız"],
  both: ["Both: an address in both gets one email", "كلاهما: العنوان الموجود في الاثنين تصله رسالة واحدة", "İkisi de: her ikisinde olan adrese tek e-posta gider"],
};
const SECTIONS: Words = { regular: ["Regular apps", "التطبيقات العادية", "Normal uygulamalar"], studio: ["Yallapp Studio", "Yallapp Studio", "Yallapp Studio"] };
const SEEN: Words = {
  "": ["Any time", "في أي وقت", "Herhangi bir zaman"],
  "in:7": ["In the last 7 days", "خلال آخر 7 أيام", "Son 7 günde"],
  "in:30": ["In the last 30 days", "خلال آخر 30 يومًا", "Son 30 günde"],
  "in:90": ["In the last 90 days", "خلال آخر 90 يومًا", "Son 90 günde"],
  "out:30": ["Not in the last 30 days", "لم يدخل خلال آخر 30 يومًا", "Son 30 gündür girmedi"],
  "out:90": ["Not in the last 90 days", "لم يدخل خلال آخر 90 يومًا", "Son 90 gündür girmedi"],
  "out:180": ["Not in the last 6 months", "لم يدخل خلال آخر 6 أشهر", "Son 6 aydır girmedi"],
};
const BUILT: Words = { "": ["Either", "الكل", "Fark etmez"], yes: ["Yes, at least one ready build", "نعم، لديه نسخة جاهزة على الأقل", "Evet, en az bir hazır derleme"], no: ["Not yet", "ليس بعد", "Henüz değil"] };

const seenOf = (a: MailAudience): string => (a.activeWithinDays ? `in:${a.activeWithinDays}` : a.inactiveForDays ? `out:${a.inactiveForDays}` : "");

/** The audience in a line. */
export function describeAudience(c: AdminContent, a: MailAudience): string {
  const who = audiencePeople(a);
  const or = c.w(" or ", " أو ", " veya ");
  const list = (values: readonly string[], words: Words) => values.map((v) => word(c, words, v)).join(or);
  const countries = (codes: readonly string[]) => codes.map((code) => countryName(code, c.lang)).join(", ");
  const addresses = (n: number) => c.w(`${count(c, n)} chosen addresses`, `عناوين محددة: ${count(c, n)}`, `${count(c, n)} seçili adres`);
  if (audienceIsEveryone(a)) {
    const accounts = a.includeTeam ? c.w("Everyone, with team members", "الجميع مع أعضاء الفرق", "Ekip üyeleriyle birlikte herkes") : c.w("Every account owner", "كل أصحاب الحسابات", "Tüm hesap sahipleri");
    return who === "contacts" ? c.w("Every contact", "كل جهات الاتصال", "Tüm kişiler") : who === "both" ? c.w(`${accounts}, and every contact`, `${accounts}، وكل جهات الاتصال`, `${accounts} ve tüm kişiler`) : accounts;
  }
  const parts: string[] = [];
  if (who !== "accounts") {
    parts.push(
      [
        c.w("Contacts", "جهات الاتصال", "Kişiler"),
        a.contactTags?.length ? c.w(`tagged ${a.contactTags.join(or)}`, `بوسم ${a.contactTags.join(or)}`, `etiketi ${a.contactTags.join(or)}`) : null,
        a.contactLangs?.length ? list(a.contactLangs, LANG_WORDS) : null,
        a.contactCountries?.length ? countries(a.contactCountries) : null,
      ]
        .filter(Boolean)
        .join(c.lang === "ar" ? "، " : ", "),
    );
    if (who === "contacts") return [...parts, a.emails?.length ? addresses(a.emails.length) : null].filter(Boolean).join(" · ");
    parts.push(c.w("accounts:", "الحسابات:", "hesaplar:"));
  }
  if (a.states?.length) parts.push(list(a.states, ACCOUNT_STATES));
  if (a.plans?.length) parts.push(c.w(`plan ${a.plans.join(or)}`, `باقة ${a.plans.join(or)}`, `plan ${a.plans.join(or)}`));
  if (a.sections?.length) parts.push(list(a.sections, SECTIONS));
  if (a.appTypes?.length) parts.push(a.appTypes.map((t) => typeName(c, t)).join(or));
  if (a.langs?.length) parts.push(list(a.langs, LANG_WORDS));
  if (a.countries?.length) parts.push(countries(a.countries));
  if (a.signedUpFrom || a.signedUpTo) parts.push(c.w(`signed up ${day(c, a.signedUpFrom) ?? "…"} – ${day(c, a.signedUpTo) ?? "…"}`, `سجّل من ${day(c, a.signedUpFrom) ?? "…"} إلى ${day(c, a.signedUpTo) ?? "…"}`, `kayıt: ${day(c, a.signedUpFrom) ?? "…"} – ${day(c, a.signedUpTo) ?? "…"}`));
  if (a.published) parts.push(a.published === "yes" ? c.w("built an app", "بنى تطبيقًا", "uygulama derledi") : c.w("no app built", "لم يبنِ تطبيقًا", "uygulama derlemedi"));
  if (a.activeWithinDays) parts.push(c.w(`signed in within ${a.activeWithinDays} days`, `دخل خلال ${a.activeWithinDays} يومًا`, `son ${a.activeWithinDays} günde girdi`));
  if (a.inactiveForDays) parts.push(c.w(`away ${a.inactiveForDays}+ days`, `غائب منذ ${a.inactiveForDays} يومًا أو أكثر`, `${a.inactiveForDays}+ gündür yok`));
  if (a.emails?.length) parts.push(addresses(a.emails.length));
  if (a.includeTeam) parts.push(c.w("with team members", "مع أعضاء الفرق", "ekip üyeleriyle"));
  return parts.join(" · ");
}

/** The step's filters, in its order. */
export async function audienceFields(c: AdminContent, a: MailAudience): Promise<Field[]> {
  const [plans, tags] = await Promise.all([getPlans(c.store), c.store.listMailContactTags()]);
  const countries = countryOptions(c.lang).map((x) => ({ value: x.code, label: x.name }));
  const contacts = { field: "people", is: ["contacts", "both"] };
  const accounts = { field: "people", is: ["accounts", "both"] };
  const anyone = c.w("None chosen: anyone.", "بدون اختيار: الجميع.", "Seçilmezse: herkes.");
  // A tag nobody has any more stays chosen until it's taken out.
  const tagOptions = [...tags.map((t) => ({ value: t.tag, label: `${t.tag} (${count(c, t.count)})` })), ...(a.contactTags ?? []).filter((t) => !tags.some((x) => x.tag === t)).map((t) => ({ value: t, label: t }))];
  return [
    ...section(c.w("Who gets it", "من تصله", "Kime gider"), [
      field.select("people", c.w("Send to", "إرسال إلى", "Gönderilecekler"), choices(c, PEOPLE), {
        hint: c.w(
          "Each filter narrows it down. Nothing chosen in a filter means anyone. Addresses that unsubscribed or bounced, and clients of agencies we don't contact and their staff, are always left out.",
          "كل تصفية تقلل العدد، وترك التصفية بلا اختيار يعني الجميع. لا تُرسل الحملة أبدًا إلى من ألغى الاشتراك أو ارتدت رسائله، ولا إلى عملاء الوكالات التي لا نراسل عملاءها وموظفيهم.",
          "Her filtre daraltır. Bir filtrede seçim yoksa herkes demektir. Abonelikten çıkan veya geri dönen adresler ile iletişim kurmadığımız ajansların müşterileri ve çalışanları her zaman hariçtir.",
        ),
      }),
    ]),
    ...section(c.w("Contacts", "جهات الاتصال", "Kişiler"), [
      tagOptions.length
        ? field.many("contactTags", c.w("Tags", "الوسوم", "Etiketler"), tagOptions, { when: contacts, hint: anyone })
        : field.info("noTags", c.w("No contact has a tag yet: all contacts match. Add tags in Contacts to send to some of them.", "لا يوجد وسم على أي جهة اتصال، لذلك تشمل الحملة الجميع. أضف وسومًا في صفحة جهات الاتصال لترسل إلى بعضهم.", "Henüz hiçbir kişide etiket yok: tüm kişiler uyar. Bazılarına göndermek için Kişiler'de etiket ekleyin."), { when: contacts }),
      field.many("contactLangs", c.w("Language of their emails", "لغة رسائلهم", "E-postalarının dili"), langOptions(c), { when: contacts, hint: anyone }),
      field.many("contactCountries", c.w("Country", "الدولة", "Ülke"), countries, { when: contacts, hint: anyone }),
    ]),
    ...section(c.w("Accounts", "الحسابات", "Hesaplar"), [
      field.many("states", c.w("Account", "حالة الحساب", "Hesap durumu"), choices(c, ACCOUNT_STATES), { when: accounts, hint: anyone }),
      field.many("plans", c.w("Plan", "الباقة", "Plan"), PLANS.map((p) => ({ value: p, label: plans[p].name })), { when: accounts, hint: anyone }),
      field.many("sections", c.w("Kind of app", "نوع التطبيق", "Uygulama türü"), choices(c, SECTIONS), { when: accounts, hint: anyone }),
      field.many("appTypes", c.w("App type", "مجال التطبيق", "Uygulama alanı"), APP_TYPE_SWITCHES.map((t) => ({ value: t.id, label: typeName(c, t.id) })), { when: accounts, hint: anyone }),
      field.many("langs", c.w("Language of their account", "لغة حسابهم", "Hesaplarının dili"), langOptions(c), { when: accounts, hint: anyone }),
      field.many("countries", c.w("Country", "الدولة", "Ülke"), countries, { when: accounts, hint: anyone }),
      field.date("signedUpFrom", c.w("Signed up from", "سجّل من تاريخ", "Kayıt başlangıcı"), { when: accounts }),
      field.date("signedUpTo", c.w("Signed up until", "سجّل حتى تاريخ", "Kayıt bitişi"), { when: accounts }),
      field.select("published", c.w("Built an app", "بنى تطبيقًا", "Uygulama derledi"), choices(c, BUILT, ["", "yes", "no"]), { when: accounts }),
      field.select("seen", c.w("Last signed in", "آخر دخول", "Son giriş"), choices(c, SEEN, ["", ...Object.keys(SEEN).filter(Boolean)]), { when: accounts }),
      field.switch("includeTeam", c.w("Also their team members", "أعضاء فرقهم أيضًا", "Ekip üyeleri de"), {
        when: accounts,
        hint: c.w(
          "People an account invited to its team. They didn't sign up to Yallapp themselves, so include them only when the email is for them too. Off: account owners only.",
          "أشخاص دعاهم صاحب الحساب إلى فريقه. لم يسجلوا في Yallapp بأنفسهم، فأضفهم فقط إذا كانت الرسالة تخصهم أيضًا. عند الإيقاف: أصحاب الحسابات فقط.",
          "Bir hesabın ekibine davet ettiği kişiler. Yallapp'a kendileri kaydolmadı; yalnızca e-posta onlar için de geçerliyse ekleyin. Kapalı: yalnızca hesap sahipleri.",
        ),
      }),
    ]),
    ...section(c.w("A test group", "مجموعة تجربة", "Deneme grubu"), [
      field.long("emails", c.w("Only these addresses (a test group)", "هذه العناوين فقط (مجموعة تجربة)", "Yalnızca bu adresler (deneme grubu)"), {
        hint: c.w(
          "One per line or separated by commas. Leave empty for everyone the filters match; when set, only the addresses here that also match get it.",
          "عنوان في كل سطر أو بينها فواصل. اتركه فارغًا لتصل إلى كل من تنطبق عليه التصفية. وإذا كتبت عناوين، تصل إلى ما ينطبق عليه منها فقط.",
          "Her satıra bir adres veya virgülle ayırın. Filtrelere uyan herkes için boş bırakın; yazılırsa yalnızca buradaki ve filtrelere uyan adreslere gider.",
        ),
      }),
    ]),
  ];
}

export const audienceValues = (a: MailAudience): Record<string, string> => ({
  people: audiencePeople(a),
  contactTags: many(a.contactTags),
  contactLangs: many(a.contactLangs),
  contactCountries: many(a.contactCountries),
  states: many(a.states),
  plans: many(a.plans),
  sections: many(a.sections),
  appTypes: many(a.appTypes),
  langs: many(a.langs),
  countries: many(a.countries),
  signedUpFrom: a.signedUpFrom ?? "",
  signedUpTo: a.signedUpTo ?? "",
  published: a.published ?? "",
  seen: seenOf(a),
  includeTeam: on(a.includeTeam),
  emails: (a.emails ?? []).join("\n"),
});

/** What the step sends, from the phone's form. */
function audienceOf({ values, many: lists }: Carried): MailAudience {
  const [kind, days] = (values.seen ?? "").split(":");
  const emails = (values.emails ?? "").split(/[\s,;]+/).filter(Boolean);
  return {
    ...(values.people === "contacts" || values.people === "both" ? { people: values.people } : {}),
    contactTags: lists.contactTags,
    contactLangs: lists.contactLangs as MailAudience["contactLangs"],
    contactCountries: lists.contactCountries,
    states: lists.states as MailAudience["states"],
    plans: lists.plans,
    sections: lists.sections as MailAudience["sections"],
    appTypes: lists.appTypes,
    langs: lists.langs as MailAudience["langs"],
    countries: lists.countries,
    signedUpFrom: values.signedUpFrom || null,
    signedUpTo: values.signedUpTo || null,
    published: values.published === "yes" || values.published === "no" ? values.published : null,
    activeWithinDays: kind === "in" ? Number(days) : null,
    inactiveForDays: kind === "out" ? Number(days) : null,
    includeTeam: values.includeTeam === "on",
    ...(emails.length ? { emails } : {}),
  };
}

type Count = Awaited<ReturnType<typeof countMailAudienceAction>>;

/** The step's live count. */
export function countSection(c: AdminContent, n: Count, people: string): Section {
  return {
    title: c.w("This campaign reaches", "تصل هذه الحملة إلى", "Bu kampanya ulaşır"),
    tiles: [
      {
        label: c.w("People", "الأشخاص", "Kişi sayısı"),
        value: count(c, n.count),
        detail: n.everyone
          ? people === "contacts"
            ? c.w("Every contact", "كل جهات الاتصال", "Tüm kişiler")
            : people === "both"
              ? c.w("Everyone on Yallapp and every contact", "كل من في Yallapp وكل جهات الاتصال", "Yallapp'taki herkes ve tüm kişiler")
              : c.w("Everyone on Yallapp", "كل من في Yallapp", "Yallapp'taki herkes")
          : c.w("Matching the filters", "من تنطبق عليهم التصفية", "Filtrelere uyanlar"),
      },
      ...(n.team ? [{ label: c.w("Team members", "أعضاء الفرق", "Ekip üyeleri"), value: count(c, n.team) }] : []),
      ...(people !== "accounts" ? [{ label: c.w("Contacts", "جهات الاتصال", "Kişiler"), value: count(c, n.contacts) }] : []),
      ...(n.suppressed ? [{ label: c.w("Left out", "مستبعدون", "Hariç tutulan"), value: count(c, n.suppressed), detail: c.w("Unsubscribed or bounced", "ألغوا الاشتراك أو ارتدت رسائلهم", "Abonelikten çıkan veya geri dönen") }] : []),
      ...(n.agencies ? [{ label: c.w("Left out", "مستبعدون", "Hariç tutulan"), value: count(c, n.agencies), detail: c.w("Clients of agencies we don't contact, or their staff", "عملاء وكالات لا نراسل عملاءها، أو موظفوهم", "İletişim kurmadığımız ajansların müşterileri veya çalışanları") }] : []),
    ],
  };
}

export async function reachOf(c: AdminContent, audience: MailAudience): Promise<Count> {
  const { people, suppressed, agencies } = await resolveAudience(c.store, audience, { now: c.now, baseUrl: c.link("") });
  return { count: people.length, suppressed, agencies, team: people.filter((p) => p.team).length, contacts: people.filter((p) => p.contactId).length, everyone: audienceIsEveryone(audience) };
}

/** A campaign saved with something changed in it. */
export const saveCampaign = (campaign: MailCampaign, patch: Partial<MailCampaign>) => saveMailCampaignAction({ ...campaign, ...patch });

const parentOf = (data: FormData, who: StaffContext) => who.deps.store.getMailCampaign(String(data.get("parent") ?? ""));
const GONE = { message: "This campaign no longer exists." };

/** Step 1 of a campaign. */
export const campaignAudience: AdminCollection = {
  id: "mail-audience",
  icon: "groups",
  group: "content",
  permission: "view",
  change: "marketing.edit",
  parent: "email-campaigns",
  listed: false,
  single: true,
  modern: true,
  label: (c) => c.w("Who gets it", "من تصله", "Kime gider"),
  head: async (c) => {
    const campaign = c.parent ? await c.store.getMailCampaign(c.parent) : null;
    if (!campaign) return [];
    return [
      countSection(c, await reachOf(c, campaign.audience), audiencePeople(campaign.audience)),
      ...(campaign.audience.includeTeam ? [{ title: null, tone: "warn" as const, text: c.w("Team members are included. They get the email in their own account language.", "أعضاء الفرق مشمولون، وتصلهم الرسالة بلغة حسابهم.", "Ekip üyeleri dahil. E-postayı kendi hesap dillerinde alırlar.") }] : []),
    ];
  },
  tools: async (c) => {
    const segments = await c.store.listMailSegments();
    return [
      { id: "count", label: c.w("Count with these filters", "احسب العدد بهذه التصفية", "Bu filtrelerle say"), withForm: true },
      { id: "keep", label: c.w("Save as an audience", "حفظ كجمهور", "Hedef kitle olarak kaydet"), withForm: true, fields: [field.text("audienceName", c.w("Name this audience", "اسم الجمهور", "Hedef kitlenin adı"), { required: true, max: 120, hint: c.w("Save these filters to use them again in other campaigns.", "احفظ هذه التصفية لتستخدمها في حملات أخرى.", "Bu filtreleri diğer kampanyalarda yeniden kullanmak için kaydedin.") })] },
      segments.length ? { id: "use", label: c.w("Use a saved audience", "استخدام جمهور محفوظ", "Kayıtlı hedef kitle kullan"), fields: [field.select("segment", c.w("Saved audiences", "الجماهير المحفوظة", "Kayıtlı hedef kitleler"), segments.map((s) => ({ value: s.id, label: s.name })), { required: true })] } : null,
    ];
  },
  form: async (c) => {
    const campaign = c.parent ? await c.store.getMailCampaign(c.parent) : null;
    return campaign ? { fields: await audienceFields(c, campaign.audience), values: audienceValues(campaign.audience) } : null;
  },
  save: {
    data: (_c, sent, _id, form) => carry(sent, form),
    action: async (data, who) => {
      const campaign = await parentOf(data, who);
      if (!campaign) return GONE;
      const audience = audienceOf(carried(data));
      // The saved audience it is, when its filters are exactly one's.
      const same = stable(cleanAudience(audience));
      const segmentId = (await who.deps.store.listMailSegments()).find((s) => stable(cleanAudience(s.audience)) === same)?.id ?? null;
      return said(await saveCampaign(campaign, { audience, segmentId }), "The audience is saved.");
    },
  },
  acts: {
    count: {
      permission: "view",
      data: (_c, _id, _v, form, { sent }) => carry(sent, form),
      action: async (data) => {
        const audience = audienceOf(carried(data));
        return { ok: true, counted: await countMailAudienceAction(audience), people: audiencePeople(audience) };
      },
      shows: (c, state) => {
        const s = state as unknown as { counted: Count; people: string };
        return [countSection(c, s.counted, s.people)];
      },
    },
    keep: {
      data: (_c, _id, _v, form, { sent }) => carry(sent, form),
      action: async (data) => {
        const name = String(data.get("audienceName") ?? "").trim();
        if (!name) return { errors: { audienceName: "Write its name." } };
        return said(await saveMailSegmentAction({ name, audience: audienceOf(carried(data)) }), "The audience is saved.");
      },
    },
    use: {
      action: async (data, who) => {
        const [campaign, segments] = await Promise.all([parentOf(data, who), who.deps.store.listMailSegments()]);
        if (!campaign) return GONE;
        const segment = segments.find((s) => s.id === data.get("segment"));
        if (!segment) return { errors: { segment: "Choose an audience." } };
        return said(await saveCampaign(campaign, { audience: structuredClone(segment.audience), segmentId: segment.id }), "The audience is saved.");
      },
    },
  },
};

/** The audiences the team saved, and how many people each reaches today. */
export const mailAudiences: AdminCollection = {
  id: "mail-audiences",
  icon: "groups",
  group: "content",
  permission: "view",
  change: "marketing.edit",
  listed: false,
  modern: true,
  label: (c) => c.w("Audiences", "الجماهير", "Hedef kitleler"),
  addLabel: (c) => c.w("New audience", "جمهور جديد", "Yeni hedef kitle"),
  empty: (c) => c.w("None yet. Save a campaign's filters as an audience to pick them again in the next ones.", "لا يوجد بعد. احفظ تصفية إحدى الحملات كجمهور لتختارها في الحملات القادمة.", "Henüz yok. Bir kampanyanın filtrelerini hedef kitle olarak kaydedin ve sonrakilerde yeniden seçin."),
  head: async (c) => [{ title: null, tone: "info", text: c.w("Filters saved from a campaign's Audience step (Save as an audience), to pick again in the next ones.", "تصفيات محفوظة من خطوة الجمهور في الحملات، لاختيارها في الحملات القادمة.", "Bir kampanyanın hedef kitle adımından kaydedilen filtreler; sonrakilerde yeniden seçilir.") }],
  list: async (c) =>
    Promise.all(
      (await c.store.listMailSegments()).map(async (s) => {
        const n = (await reachOf(c, s.audience)).count;
        return { id: s.id, title: s.name, subtitle: describeAudience(c, s.audience), meta: [c.w(`${count(c, n)} people`, `${count(c, n)} شخص`, `${count(c, n)} kişi`), c.w(`Saved ${dayTime(c, s.updatedAt)}`, `حُفظ ${dayTime(c, s.updatedAt)}`, `Kaydedildi: ${dayTime(c, s.updatedAt)}`)] };
      }),
    ),
  detail: async (c, id) => {
    const s = (await c.store.listMailSegments()).find((x) => x.id === id);
    if (!s) return null;
    return {
      title: s.name,
      subtitle: c.w(`Saved ${dayTime(c, s.updatedAt)}`, `حُفظ ${dayTime(c, s.updatedAt)}`, `Kaydedildi: ${dayTime(c, s.updatedAt)}`),
      deleteText: c.w(`Delete “${s.name}”?`, `هل تريد حذف «${s.name}»؟`, `“${s.name}” silinsin mi?`),
      sections: [{ title: c.w("Filters", "التصفية", "Filtreler"), text: describeAudience(c, s.audience) }, countSection(c, await reachOf(c, s.audience), audiencePeople(s.audience))],
    };
  },
  form: async (c, id): Promise<Form | null> => {
    const s = id ? (await c.store.listMailSegments()).find((x) => x.id === id) : null;
    if (id && !s) return null;
    const audience = s?.audience ?? {};
    return { fields: [field.text("name", c.w("Name", "الاسم", "Ad"), { required: true, max: 120 }), ...(await audienceFields(c, audience))], values: { name: s?.name ?? "", ...audienceValues(audience) } };
  },
  save: {
    data: (_c, sent, _id, form) => carry(sent, form),
    action: async (data) => {
      const name = String(data.get("name") ?? "").trim();
      if (!name) return { errors: { name: "Write its name." } };
      return said(await saveMailSegmentAction({ id: data.get("id") ? String(data.get("id")) : null, name, audience: audienceOf(carried(data)) }), "The audience is saved.");
    },
  },
  remove: { action: async (data) => said(await deleteMailSegmentAction(String(data.get("id") ?? "")), "Deleted.") },
};
