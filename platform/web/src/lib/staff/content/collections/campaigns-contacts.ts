import {
  addMailContactAction,
  deleteMailContactsAction,
  importMailContactsAction,
  previewMailContactImportAction,
  tagMailContactsAction,
  updateMailContactAction,
  type ImportInput,
  type ImportPreview,
} from "@/app/actions/admin-mail-contacts";
import { suppressMailAddressAction, unsuppressMailAddressAction } from "@/app/actions/admin-mail";
import { countryName, countryOptions } from "../../../account/country";
import { exportMailContacts } from "../../../mailing/contacts-export";
import type { ContactImportRow, ContactMailStatus, ContactRowStatus } from "../../../mailing/contacts";
import type { MailContact, MailSuppressionReason } from "../../../mailing/types";
import { count, day, dayTime, fact, field, joined, section } from "../../../owner/content/build";
import type { Field, FileOut, Form, Section } from "../../../owner/content/types";
import { asStaff } from "../run";
import { button, choices, status, word } from "../build";
import type { AdminCollection, AdminContent } from "../types";
import { langName, langOptions, SOURCES, SUPPRESSED, SUPPRESSED_TONE } from "./campaigns-words";
import { said } from "./content-editing";

/** 326 Email campaigns › Contacts (customers and leads without an account), their import and export, and the addresses never mailed. */

const MAIL_STATUS: Record<ContactMailStatus, readonly [string, string, string]> = { ...SUPPRESSED, subscribed: ["Gets campaigns", "تصله الحملات", "Kampanya alıyor"], admin: ["Kept out", "مستبعد", "Hariç tutuldu"] };
const statusOf = (c: AdminContent, s: ContactMailStatus) => status(word(c, MAIL_STATUS, s), s === "subscribed" ? "success" : SUPPRESSED_TONE[s]);

const sourceText = (c: AdminContent, x: Pick<MailContact, "source" | "sourceNote">) => (!x.sourceNote ? word(c, SOURCES, x.source) : x.source === "other" ? x.sourceNote : `${word(c, SOURCES, x.source)}: ${x.sourceNote}`);
const mailStatus = async (c: AdminContent, x: MailContact): Promise<ContactMailStatus> => (await c.store.getMailSuppression(x.email))?.reason ?? (x.unsubscribedAt ? "unsubscribed" : "subscribed");

const agreement = (c: AdminContent) => c.w("These people are our customers or business contacts, or agreed to receive our emails", "هؤلاء عملاؤنا أو معارفنا في العمل، أو وافقوا على استلام رسائلنا", "Bu kişiler müşterilerimiz veya iş bağlantılarımız ya da e-postalarımızı almayı kabul etti");
const agreeField = (c: AdminContent): Field =>
  field.switch("agreed", agreement(c), {
    hint: c.w(
      "Kept with each contact, with your name and the time. Every email has an unsubscribe link, and addresses that unsubscribed, bounced or complained never get one.",
      "يُحفظ هذا الإقرار مع كل جهة اتصال ومعه اسمك والوقت. في كل رسالة رابط لإلغاء الاشتراك، ولا تصل الرسائل إلى من ألغى الاشتراك أو ارتدت رسائله أو أبلغ عنها.",
      "Her kişiyle birlikte adınız ve saatle saklanır. Her e-postada abonelikten çıkma bağlantısı vardır; abonelikten çıkan, geri dönen veya şikâyet eden adreslere hiç gitmez.",
    ),
  });
const sourceFields = (c: AdminContent): Field[] => [
  field.select("source", c.w("Where you know them from", "من أين تعرفهم", "Onları nereden tanıyorsunuz"), choices(c, SOURCES), { required: true }),
  field.text("sourceNote", c.w("Detail", "تفاصيل", "Ayrıntı"), { max: 200, hint: c.w("Required with “Other”: where you know them from. For an event: which one.", "مطلوبة مع «غير ذلك»: من أين تعرفهم. وللفعالية: اسمها.", "“Diğer” için zorunlu: onları nereden tanıdığınız. Etkinlik için: hangisi.") }),
];
const countryField = (c: AdminContent, label: string): Field => field.select("country", label, [{ value: "", label: c.w("Not known", "غير معروفة", "Bilinmiyor") }, ...countryOptions(c.lang).map((x) => ({ value: x.code, label: x.name }))]);
async function tagsField(c: AdminContent, label: string, example: string): Promise<Field> {
  const tags = (await c.store.listMailContactTags()).slice(0, 30).map((t) => t.tag);
  return field.text("tags", label, { hint: c.w(`Separated by commas: ${example}.${tags.length ? ` There now: ${tags.join(", ")}.` : ""}`, `بينها فواصل: ${example}.${tags.length ? ` الموجودة الآن: ${tags.join(", ")}.` : ""}`, `Virgülle ayırın: ${example}.${tags.length ? ` Şu an olanlar: ${tags.join(", ")}.` : ""}`) });
}

const inputOf = (data: FormData) => {
  const text = (name: string) => String(data.get(name) ?? "");
  return { email: text("email"), name: text("name"), company: text("company"), lang: text("lang"), country: text("country"), tags: text("tags"), source: text("source"), sourceNote: text("sourceNote") };
};

async function exported(c: AdminContent, filter: { query?: string | null; tag?: string | null }): Promise<FileOut> {
  const { name, csv } = await asStaff(c.staff, () => exportMailContacts(c.store, c.staff.user, filter, c.now));
  return { name, type: "text/csv; charset=utf-8", content: Buffer.from(csv, "utf8") };
}

export const mailContacts: AdminCollection = {
  id: "mail-contacts",
  icon: "person",
  group: "content",
  permission: "marketing.edit",
  listed: false,
  modern: true,
  searches: true,
  label: (c) => c.w("Contacts", "جهات الاتصال", "Kişiler"),
  addLabel: (c) => c.w("Add a contact", "إضافة جهة اتصال", "Kişi ekle"),
  empty: (c) => c.w("No contacts here. Add one, or import a list.", "لا توجد جهات اتصال هنا. أضف واحدة أو استورد قائمة.", "Burada kişi yok. Birini ekleyin veya liste aktarın."),
  picksOn: "list",
  picks: async (c) => {
    const tags = await c.store.listMailContactTags();
    return tags.length ? [{ name: "tag", label: c.w("Tag", "الوسم", "Etiket"), value: "", options: [{ value: "", label: c.w("All", "الكل", "Tümü") }, ...tags.map((t) => ({ value: t.tag, label: `${t.tag} (${count(c, t.count)})` }))] }] : [];
  },
  head: async (c) => {
    const tag = c.picked.tag || undefined;
    const { total } = await c.store.listMailContacts({ tag, offset: 0, limit: 1 });
    return [
      {
        title: null,
        tone: "info",
        text: c.w(
          "Customers and business contacts without a Yallapp account, to include in campaigns. Each has where you know them from and who added them. Addresses that unsubscribed, bounced or complained never get a campaign.",
          "عملاء ومعارف عمل ليس لديهم حساب في Yallapp، لإضافتهم إلى الحملات. يظهر مع كل منهم من أين تعرفه ومن أضافه. لا تصل الحملات إلى من ألغى الاشتراك أو ارتدت رسائله أو أبلغ عنها.",
          "Kampanyalara eklemek için Yallapp hesabı olmayan müşteriler ve iş bağlantıları. Her birinde onu nereden tanıdığınız ve kimin eklediği yazar. Abonelikten çıkan, geri dönen veya şikâyet eden adreslere kampanya gitmez.",
        ),
      },
      {
        title: null,
        facts: [
          fact(tag ? c.w(`Contacts tagged “${tag}”`, `جهات الاتصال بوسم «${tag}»`, `“${tag}” etiketli kişiler`) : c.w("Contacts", "جهات الاتصال", "Kişiler"), count(c, total)),
          { label: c.w("Import a list or CSV", "استيراد قائمة أو ملف CSV", "Liste veya CSV aktar"), value: c.w("Checked before anything is added", "تُراجع قبل إضافة أي شيء", "Bir şey eklenmeden önce kontrol edilir"), to: { collection: "mail-contacts-import" } },
          total ? { label: c.w("Export CSV", "تصدير CSV", "CSV dışa aktar"), value: "yallapp-contacts.csv", file: "csv" } : null,
        ],
      },
    ];
  },
  tools: (c) => [
    button("export", c.w("Export what a search finds", "تصدير نتيجة بحث", "Aramanın bulduklarını dışa aktar"), {
      fields: [field.text("q", c.w("Email, name or company", "البريد أو الاسم أو الشركة", "E-posta, ad veya şirket"), { required: true, max: 100 })],
    }),
  ],
  bulk: (c) => [
    button("tag", c.w("Add tag", "إضافة وسم", "Etiket ekle"), { fields: [field.text("tag", c.w("Tag", "الوسم", "Etiket"), { required: true, max: 40 })] }),
    button("untag", c.w("Remove tag", "إزالة وسم", "Etiketi kaldır"), { fields: [field.text("tag", c.w("Tag", "الوسم", "Etiket"), { required: true, max: 40 })] }),
    button("delete", c.w("Delete", "حذف", "Sil"), { tone: "danger", confirm: c.w("Delete these contacts? Addresses that unsubscribed, bounced or were kept out stay on the Never mailed list.", "هل تريد حذف جهات الاتصال هذه؟ العناوين التي ألغت الاشتراك أو ارتدت رسائلها أو استُبعدت تبقى في قائمة «لا نراسلهم».", "Bu kişiler silinsin mi? Abonelikten çıkan, geri dönen veya hariç tutulan adresler Hiç gönderilmeyenler listesinde kalır.") }),
  ],
  pages: async (c, q) => {
    const { items, total } = await c.store.listMailContacts({ query: q.search ?? undefined, tag: c.picked.tag || undefined, offset: (q.page - 1) * q.perPage, limit: q.perPage });
    return {
      total,
      rows: await Promise.all(
        items.map(async (x) => ({
          id: x.id,
          title: x.name || x.email,
          subtitle: joined(c, [x.name ? x.email : null, x.company]),
          status: statusOf(c, await mailStatus(c, x)),
          meta: [joined(c, [langName(c, x.lang), x.country ? countryName(x.country, c.lang) : null]), x.tags.join(", "), sourceText(c, x), joined(c, [x.addedBy, day(c, x.addedAt)])],
        })),
      ),
    };
  },
  detail: async (c, id) => {
    const x = await c.store.getMailContact(id);
    if (!x) return null;
    return {
      title: x.name || x.email,
      subtitle: x.company,
      status: statusOf(c, await mailStatus(c, x)),
      deleteText: c.w(`Delete ${x.email}? Addresses that unsubscribed, bounced or were kept out stay on the Never mailed list.`, `هل تريد حذف ${x.email}؟ العناوين التي ألغت الاشتراك أو ارتدت رسائلها أو استُبعدت تبقى في قائمة «لا نراسلهم».`, `${x.email} silinsin mi? Abonelikten çıkan, geri dönen veya hariç tutulan adresler Hiç gönderilmeyenler listesinde kalır.`),
      sections: [
        {
          title: null,
          facts: [
            fact(c.w("Email", "البريد الإلكتروني", "E-posta"), x.email, "email"),
            fact(c.w("Name", "الاسم", "Ad"), x.name),
            fact(c.w("Company", "الشركة", "Şirket"), x.company),
            fact(c.w("Language of their emails", "لغة رسائله", "E-postalarının dili"), langName(c, x.lang)),
            fact(c.w("Country", "الدولة", "Ülke"), x.country ? countryName(x.country, c.lang) : null),
            fact(c.w("Tags", "الوسوم", "Etiketler"), x.tags.join(", ")),
            fact(c.w("From", "المصدر", "Kaynak"), sourceText(c, x)),
            fact(c.w("Added by", "أضافه", "Ekleyen"), joined(c, [x.addedBy, dayTime(c, x.addedAt)])),
            fact(c.w("Unsubscribed", "ألغى الاشتراك", "Abonelikten çıktı"), dayTime(c, x.unsubscribedAt)),
          ],
        },
      ],
    };
  },
  form: async (c, id): Promise<Form | null> => {
    const x = id ? await c.store.getMailContact(id) : null;
    if (id && !x) return null;
    return {
      fields: [
        field.email("email", c.w("Email", "البريد الإلكتروني", "E-posta"), { required: true }),
        field.text("name", c.w("Name", "الاسم", "Ad"), { max: 120 }),
        field.text("company", c.w("Company", "الشركة", "Şirket"), { max: 160 }),
        field.select("lang", c.w("Language of their emails", "لغة رسائله", "E-postalarının dili"), langOptions(c)),
        countryField(c, c.w("Country", "الدولة", "Ülke")),
        await tagsField(c, c.w("Tags", "الوسوم", "Etiketler"), "lead, cairo"),
        ...sourceFields(c),
        ...(x ? [] : [agreeField(c)]),
      ],
      values: { email: x?.email ?? "", name: x?.name ?? "", company: x?.company ?? "", lang: x?.lang ?? "en", country: x?.country ?? "", tags: x?.tags.join(", ") ?? "", source: x?.source ?? "", sourceNote: x?.sourceNote ?? "", agreed: "" },
    };
  },
  save: {
    action: async (data) =>
      data.has("id") ? said(await updateMailContactAction(String(data.get("id")), inputOf(data)), "Contact saved.") : said(await addMailContactAction({ ...inputOf(data), agreed: data.get("agreed") === "on" }), "Contact added."),
  },
  remove: { action: async (data) => said(await deleteMailContactsAction([String(data.get("id") ?? "")]), "Deleted.") },
  files: { csv: (c) => exported(c, { tag: c.picked.tag }) },
  acts: {
    export: {
      action: async (data) => ({ ok: true, values: { q: String(data.get("q") ?? "").trim() } }),
      shows: async (c, state) => {
        const q = state?.values?.q ?? "";
        const tag = c.picked.tag || "";
        const { total } = await c.store.listMailContacts({ query: q || undefined, tag: tag || undefined, offset: 0, limit: 1 });
        return [{ title: null, lines: [{ title: c.w(`${count(c, total)} contacts found for “${q}”`, `جهات الاتصال المطابقة لـ «${q}»: ${count(c, total)}`, `“${q}” için ${count(c, total)} kişi bulundu`), detail: total ? c.w("Open to take the file", "افتح لتحميل الملف", "Dosyayı almak için açın") : null, ...(total ? { to: { collection: "mail-contacts-export", item: JSON.stringify([q, tag]) } } : {}) }] }];
      },
    },
    tag: { data: (_c, _id, _v, form, { items }) => items.forEach((id) => form.append("ids", id)), action: (data) => retag(data, true) },
    untag: { data: (_c, _id, _v, form, { items }) => items.forEach((id) => form.append("ids", id)), action: (data) => retag(data, false) },
    delete: {
      data: (_c, _id, _v, form, { items }) => items.forEach((id) => form.append("ids", id)),
      action: async (data) => {
        const answer = await deleteMailContactsAction(data.getAll("ids").map(String));
        return said(answer, answer.ok ? `Deleted ${answer.deleted} contacts.` : "");
      },
    },
  },
};

async function retag(data: FormData, add: boolean) {
  const answer = await tagMailContactsAction(data.getAll("ids").map(String), String(data.get("tag") ?? ""), add);
  return said(answer.ok ? answer : { ...answer, errors: { tag: answer.error } }, answer.ok ? `${add ? "Tagged" : "Untagged"} ${answer.changed} contacts.` : "");
}

/** What a search found, as a file (the list's own search can't go with a file). */
export const contactsExport: AdminCollection = {
  id: "mail-contacts-export",
  icon: "download",
  group: "content",
  permission: "marketing.edit",
  parent: "mail-contacts",
  listed: false,
  modern: true,
  label: (c) => c.w("Export CSV", "تصدير CSV", "CSV dışa aktar"),
  detail: async (c, id) => {
    const filter = searchOf(id);
    if (!filter) return null;
    const { total } = await c.store.listMailContacts({ query: filter.query || undefined, tag: filter.tag || undefined, offset: 0, limit: 1 });
    return {
      title: filter.query,
      sections: [{ title: null, facts: [fact(c.w("Contacts", "جهات الاتصال", "Kişiler"), count(c, total)), fact(c.w("Tag", "الوسم", "Etiket"), filter.tag), { label: c.w("File", "الملف", "Dosya"), value: "yallapp-contacts.csv", file: "csv" }] }],
    };
  },
  files: {
    csv: async (c, id) => {
      const filter = searchOf(id);
      return filter ? exported(c, filter) : null;
    },
  },
};
function searchOf(id: string): { query: string; tag: string } | null {
  try {
    const [query, tag] = JSON.parse(id) as unknown[];
    return typeof query === "string" && typeof tag === "string" ? { query, tag } : null;
  } catch {
    return null;
  }
}

// ---- Import ----

const ROWS: Record<ContactRowStatus, readonly [string, string, string]> = {
  new: ["Will be added", "سيُضاف", "Eklenecek"],
  duplicate: ["Listed twice", "مكرر", "İki kez listelenmiş"],
  contact: ["Already a contact", "موجود بالفعل", "Zaten kişi"],
  account: ["Has an account", "لديه حساب", "Hesabı var"],
  error: ["Problem", "فيه خطأ", "Sorunlu"],
};
const ROW_TONE: Record<ContactRowStatus, "good" | "neutral" | "info" | "bad"> = { new: "good", duplicate: "neutral", contact: "neutral", account: "info", error: "bad" };
const SHOWN = 300;

/** What the import reads: the text pasted, or the file as UTF-8. */
async function importOf(data: FormData): Promise<{ ok: true; input: ImportInput } | { ok: false; errors: Record<string, string> }> {
  const text = (name: string) => String(data.get(name) ?? "");
  const defaults = { lang: text("lang"), country: text("country"), tags: text("tags") };
  if (data.get("how") !== "csv") return { ok: true, input: { text: text("text"), format: "paste", ...defaults } };
  const file = data.get("file");
  if (!(file instanceof File) || !file.size) return { ok: false, errors: { file: "Choose the file." } };
  if (file.size > 2_000_000) return { ok: false, errors: { file: "The file is over 2 MB. Split it into smaller files." } };
  try {
    return { ok: true, input: { text: new TextDecoder("utf-8", { fatal: true }).decode(await file.arrayBuffer()), format: "csv", ...defaults } };
  } catch {
    return { ok: false, errors: { file: "The file isn't UTF-8 text. In Excel, save it as “CSV UTF-8 (comma delimited)”." } };
  }
}

function rowsTable(c: AdminContent, title: string, rows: ContactImportRow[]): Section {
  const message = (text: string) => text.split(". ").map(c.k).join(". ");
  return {
    title,
    text: rows.length > SHOWN ? c.w(`And ${count(c, rows.length - SHOWN)} more rows.`, `و${count(c, rows.length - SHOWN)} صفًا آخر.`, `Ve ${count(c, rows.length - SHOWN)} satır daha.`) : null,
    table: {
      columns: [{ label: c.w("Email", "البريد الإلكتروني", "E-posta") }, { label: c.w("What happens", "النتيجة", "Ne olacak") }, { label: c.w("Name", "الاسم", "Ad") }, { label: c.w("Company", "الشركة", "Şirket") }, { label: c.w("Language · Country", "اللغة · الدولة", "Dil · Ülke") }, { label: c.w("Tags", "الوسوم", "Etiketler") }, { label: c.w("Line", "السطر", "Satır"), number: true }],
      rows: rows.slice(0, SHOWN).map((r) => ({ tone: ROW_TONE[r.status], cells: [r.email, joined(c, [word(c, ROWS, r.status), r.message && r.status !== "contact" ? message(r.message) : null]), r.name, r.company, [r.lang.toUpperCase(), r.country].filter(Boolean).join(" · "), r.tags.join(", "), String(r.line)] })),
    },
  };
}

export const contactsImport: AdminCollection = {
  id: "mail-contacts-import",
  icon: "upload",
  group: "content",
  permission: "marketing.edit",
  parent: "mail-contacts",
  listed: false,
  single: true,
  modern: true,
  label: (c) => c.w("Import contacts", "استيراد جهات الاتصال", "Kişileri aktar"),
  head: async (c) => [{ title: null, tone: "info", text: c.w("Check the list first to see what happens to each row, then save to add the new ones.", "راجع القائمة أولًا لترى ما سيحدث لكل صف، ثم احفظ لإضافة الجديد منها.", "Önce listeyi kontrol edip her satıra ne olacağını görün, sonra yenileri eklemek için kaydedin.") }],
  tools: (c) => [button("check", c.w("Check the list", "مراجعة القائمة", "Listeyi kontrol et"), { withForm: true, tone: "primary" })],
  form: async (c) => ({
    fields: [
      field.select("how", c.w("How", "الطريقة", "Nasıl"), [
        { value: "paste", label: c.w("Paste a list", "لصق قائمة", "Liste yapıştır") },
        { value: "csv", label: c.w("Upload a CSV file", "رفع ملف CSV", "CSV dosyası yükle") },
      ]),
      field.long("text", c.w("One contact per line: email, name, company", "جهة اتصال في كل سطر: البريد، الاسم، الشركة", "Her satıra bir kişi: e-posta, ad, şirket"), {
        when: { field: "how", is: ["paste"] },
        hint: c.w("Name and company are optional. Quote a part that has a comma in it: mona@example.com, Mona, \"Bakery, Cairo\".", "الاسم والشركة اختياريان. ضع علامتي تنصيص حول الجزء الذي فيه فاصلة: mona@example.com, Mona, \"Bakery, Cairo\".", "Ad ve şirket isteğe bağlıdır. İçinde virgül olan bölümü tırnak içine alın: mona@example.com, Mona, \"Bakery, Cairo\"."),
      }),
      field.file("file", c.w("CSV file with a header row", "ملف CSV أول صف فيه أسماء الأعمدة", "Başlık satırı olan CSV dosyası"), {
        when: { field: "how", is: ["csv"] },
        accept: [".csv"],
        max: 2,
        hint: c.w(
          "Columns: email (required), name, company, language (en, ar or tr), country (a two-letter code like EG), tags (separated by semicolons). Save from Excel or Google Sheets as “CSV UTF-8”. Up to 5,000 rows, 2 MB.",
          "الأعمدة: email (مطلوب)، name، company، language (en أو ar أو tr)، country (رمز من حرفين مثل EG)، tags (بينها فاصلة منقوطة). احفظ الملف من Excel أو Google Sheets بصيغة «CSV UTF-8». حتى 5,000 صف و2 ميجابايت.",
          "Sütunlar: email (zorunlu), name, company, language (en, ar veya tr), country (EG gibi iki harfli kod), tags (noktalı virgülle ayrılmış). Excel veya Google Sheets'ten “CSV UTF-8” olarak kaydedin. En fazla 5.000 satır, 2 MB.",
        ),
      }),
      ...section(c.w("For rows without their own", "للصفوف التي تنقصها هذه البيانات", "Kendi bilgisi olmayan satırlar için"), [
        field.select("lang", c.w("Language, when a row has none", "اللغة إذا لم تُذكر في الصف", "Satırda yoksa dil"), langOptions(c)),
        countryField(c, c.w("Country, when a row has none", "الدولة إذا لم تُذكر في الصف", "Satırda yoksa ülke")),
        await tagsField(c, c.w("Tags for all of them", "وسوم لكل الصفوف", "Hepsi için etiketler"), "expo 2026, lead"),
      ]),
      ...section(c.w("To add them", "لإضافتهم", "Eklemek için"), [...sourceFields(c), agreeField(c)]),
    ],
    values: { how: "paste", text: "", lang: "en", country: "", tags: "", source: "", sourceNote: "", agreed: "" },
  }),
  save: {
    action: async (data) => {
      const read = await importOf(data);
      if (!read.ok) return { errors: read.errors };
      const answer = await importMailContactsAction({ ...read.input, source: String(data.get("source") ?? ""), sourceNote: String(data.get("sourceNote") ?? ""), agreed: data.get("agreed") === "on" });
      if (!answer.ok) return said(answer, "");
      const left = answer.summary.contact + answer.summary.account + answer.summary.duplicate + answer.summary.error;
      return { ok: true, message: `Added ${answer.added} contacts.${left ? ` ${left} rows weren't added (already contacts, accounts, listed twice or with problems).` : ""}` };
    },
  },
  acts: {
    check: {
      action: async (data) => {
        const read = await importOf(data);
        if (!read.ok) return { errors: read.errors };
        const answer = await previewMailContactImportAction(read.input);
        if (!answer.ok) return { errors: { [read.input.format === "csv" ? "file" : "text"]: answer.error } };
        return { ok: true, preview: { rows: answer.rows, summary: answer.summary } satisfies ImportPreview };
      },
      shows: (c, state) => {
        const { rows, summary } = (state as unknown as { preview: ImportPreview }).preview;
        const left = rows.filter((r) => r.status !== "new");
        return [
          { title: null, text: summary.new ? null : c.w("Nothing new to add.", "لا يوجد جديد لإضافته.", "Eklenecek yeni bir şey yok."), tiles: (Object.keys(ROWS) as ContactRowStatus[]).filter((s) => summary[s] > 0).map((s) => ({ label: word(c, ROWS, s), value: count(c, summary[s]), tone: ROW_TONE[s] })) },
          ...(left.length ? [rowsTable(c, c.w(`Not added (${count(c, left.length)})`, `لن تُضاف (${count(c, left.length)})`, `Eklenmeyecek (${count(c, left.length)})`), left)] : []),
          rowsTable(c, c.w("Every row", "كل الصفوف", "Tüm satırlar"), rows),
        ];
      },
    },
  },
};

// ---- Never mailed ----

const FORCED: readonly MailSuppressionReason[] = ["bounced", "complained"];

export const mailNever: AdminCollection = {
  id: "mail-never",
  icon: "shield",
  group: "content",
  permission: "view",
  change: "marketing.send",
  listed: false,
  modern: true,
  searches: true,
  label: (c) => c.w("Never mailed", "لا نراسلهم", "Hiç gönderilmeyenler"),
  addLabel: (c) => c.w("Keep an address out", "استبعاد عنوان", "Bir adresi hariç tut"),
  empty: (c) => c.w("No address here.", "لا توجد عناوين هنا.", "Burada adres yok."),
  head: async (c) => {
    const { total } = await c.store.listMailSuppressions({ offset: 0, limit: 1 });
    return [
      {
        title: null,
        tone: "info",
        text: c.w(
          "Addresses that get no campaign: they unsubscribed (by the link, the inbox's button or their account's settings), the server refused them, or the team kept them out. Emails about their account still go.",
          "عناوين لا تصلها أي حملة: أصحابها ألغوا الاشتراك (من الرابط أو زر برنامج البريد أو إعدادات الحساب)، أو رفضها الخادم، أو استبعدها الفريق. تستمر الرسائل الخاصة بحساباتهم في الوصول.",
          "Hiç kampanya almayan adresler: abonelikten çıktılar (bağlantıdan, gelen kutusunun düğmesinden veya hesap ayarlarından), sunucu reddetti veya ekip hariç tuttu. Hesaplarıyla ilgili e-postalar gitmeye devam eder.",
        ),
      },
      { title: null, facts: [fact(c.w("Addresses", "العناوين", "Adresler"), count(c, total))] },
    ];
  },
  pages: async (c, q) => {
    const { items, total } = await c.store.listMailSuppressions({ query: q.search ?? undefined, offset: (q.page - 1) * q.perPage, limit: q.perPage });
    return { total, rows: items.map((s) => ({ id: s.email, title: s.email, status: status(word(c, SUPPRESSED, s.reason), SUPPRESSED_TONE[s.reason]), meta: [dayTime(c, s.createdAt)] })) };
  },
  detail: async (c, id) => {
    const s = await c.store.getMailSuppression(id);
    if (!s) return null;
    const campaign = s.campaignId ? await c.store.getMailCampaign(s.campaignId) : null;
    return {
      title: s.email,
      status: status(word(c, SUPPRESSED, s.reason), SUPPRESSED_TONE[s.reason]),
      canEdit: false,
      sections: [
        {
          title: null,
          facts: [
            fact(c.w("Why", "السبب", "Neden"), word(c, SUPPRESSED, s.reason)),
            fact(c.w("Since", "منذ", "Ne zamandan beri"), dayTime(c, s.createdAt)),
            campaign ? { label: c.w("From the campaign", "من حملة", "Kampanyadan"), value: campaign.name, to: { collection: "email-campaigns", item: campaign.id } } : null,
          ],
          text: s.reason === "unsubscribed" ? c.w("Only they can subscribe again, from the email's link or their account's settings.", "هو فقط من يستطيع الاشتراك من جديد، من رابط الرسالة أو إعدادات حسابه.", "Yalnızca kendisi, e-postadaki bağlantıdan veya hesap ayarlarından yeniden abone olabilir.") : null,
        },
      ],
      actions:
        s.reason === "unsubscribed"
          ? []
          : [
              button("allow", c.w("Allow again", "السماح من جديد", "Yeniden izin ver"), {
                confirm: FORCED.includes(s.reason)
                  ? c.w(
                      `${s.email} bounced or marked an email as spam. Mailing it again can hurt how inboxes treat Yallapp's emails. Allow it anyway?`,
                      `ارتدت رسالة من ${s.email} أو أبلغ صاحبه أنها مزعجة. مراسلته من جديد قد تضر بوصول رسائل Yallapp إلى الآخرين. هل تريد السماح به رغم ذلك؟`,
                      `${s.email} geri döndü veya bir e-postayı spam olarak işaretledi. Yeniden göndermek, gelen kutularının Yallapp e-postalarına davranışını kötüleştirebilir. Yine de izin verilsin mi?`,
                    )
                  : c.w(`Allow campaigns to ${s.email} again?`, `هل تريد السماح بوصول الحملات إلى ${s.email} من جديد؟`, `${s.email} adresine yeniden kampanya gönderilsin mi?`),
              }),
            ],
    };
  },
  form: async (c, id) => (id ? null : { fields: [field.email("email", c.w("Email", "البريد الإلكتروني", "E-posta"), { required: true, hint: c.w("No campaign goes to it, from any account or list it is on.", "لن تصله أي حملة، مهما كان الحساب أو القائمة التي يوجد فيها.", "Hangi hesapta veya listede olursa olsun ona kampanya gitmez.") })], values: { email: "" } }),
  save: {
    action: async (data) => {
      const answer = await suppressMailAddressAction(String(data.get("email") ?? ""));
      return said(answer.ok ? answer : { ...answer, errors: { email: answer.error } }, "No campaign goes to this address now.");
    },
  },
  acts: {
    allow: {
      action: async (data, who) => {
        const email = String(data.get("id") ?? "");
        const reason = (await who.deps.store.getMailSuppression(email))?.reason;
        return said(await unsuppressMailAddressAction(email, reason !== "admin"), "Campaigns can go to this address again.");
      },
    },
  },
};
