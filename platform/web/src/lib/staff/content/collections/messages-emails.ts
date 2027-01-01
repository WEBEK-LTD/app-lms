import { resetEmailTemplateAction, saveEmailTemplateAction, sendTestTemplateAction } from "@/app/actions/admin-emails";
import { DEFAULT_CONTACT } from "../../../contact";
import { contactValues, templateText } from "../../../email/send";
import { allowedPlaceholders, EMAIL_TEMPLATES, emailTemplate, GLOBAL_PLACEHOLDERS, placeholderErrors, renderTemplate, sampleValues, type EmailTemplateDefinition } from "../../../email/templates";
import { localizedDefault } from "../../../email/templates-lang";
import { dayTime, field } from "../../../owner/content/build";
import type { Form, Section } from "../../../owner/content/types";
import { platformSetting } from "../../../settings/platform";
import { button, status } from "../build";
import type { AdminCollection, AdminContent, Says } from "../types";
import { EMAIL_WORDS, PLACEHOLDER_WORDS } from "./messages-emails-words";

/** 326 Admin › Emails: what the platform sends, each with its text, its placeholders and a test. */

/** The website's text begins with the number of the phase that added it here and there. */
const plain = (text: string) => text.replace(/^\d+(\.\d+)? (?=[A-Z])/, "");
const nameOf = (c: AdminContent, t: EmailTemplateDefinition) => c.w(t.name, ...(EMAIL_WORDS[t.key]?.name ?? ([t.name, t.name] as const)));
const aboutOf = (c: AdminContent, t: EmailTemplateDefinition) => c.w(plain(t.description), ...(EMAIL_WORDS[t.key]?.about ?? ([plain(t.description), plain(t.description)] as const)));
const placeholderOf = (c: AdminContent, description: string) => c.w(plain(description), ...(PLACEHOLDER_WORDS[description] ?? ([plain(description), plain(description)] as const)));

const samplesOf = async (c: AdminContent, t: EmailTemplateDefinition) => ({ ...sampleValues(t), ...contactValues((await platformSetting(c.store, "contact"))?.value ?? DEFAULT_CONTACT, "en") });

async function preview(c: AdminContent, t: EmailTemplateDefinition, text: { subject: string; body: string }): Promise<Section[]> {
  const shown = renderTemplate(text, await samplesOf(c, t));
  const problems = [...new Set([...placeholderErrors(text.subject, t), ...placeholderErrors(text.body, t)])];
  return [
    ...(problems.length ? [{ title: null, tone: "warn" as const, text: problems.map(c.k).join("\n") }] : []),
    { title: c.w("Preview with sample values", "معاينة ببيانات تجريبية", "Örnek değerlerle önizleme"), facts: [{ label: c.w("Subject", "عنوان الرسالة", "Konu"), value: shown.subject }], text: shown.text },
  ];
}

export const emails: AdminCollection = {
  id: "emails",
  icon: "mail",
  group: "content",
  permission: "view",
  change: "settings.edit",
  modern: true,
  label: (c) => c.w("Emails", "رسائل البريد", "E-postalar"),
  head: async (c) => [
    {
      title: null,
      tone: "info",
      text: c.w(
        "What the platform sends to clients and to the team. A saved change applies to the next email; emails you haven't changed use the default text.",
        "الرسائل التي ترسلها المنصة إلى العملاء وإلى الفريق. يُطبق أي تعديل تحفظه على الرسالة التالية، والرسائل التي لم تعدّلها تستخدم النص الأصلي.",
        "Platformun müşterilere ve ekibe gönderdikleri. Kaydedilen değişiklik sonraki e-postada geçerli olur; değiştirmedikleriniz varsayılan metni kullanır.",
      ),
    },
  ],
  filters: (c) => [
    { value: "edited", label: c.w("Edited", "معدّلة", "Düzenlenenler") },
    { value: "default", label: c.w("Default", "النص الأصلي", "Varsayılan") },
  ],
  list: async (c) => {
    const saved = new Map((await c.store.listEmailTemplates()).map((t) => [t.key as string, t]));
    return EMAIL_TEMPLATES.map((t) => {
      const edit = saved.get(t.key);
      return {
        id: t.key,
        title: nameOf(c, t),
        subtitle: edit?.subject ?? t.subject,
        status: edit ? status(c.w("Edited", "معدّلة", "Düzenlendi"), "info") : status(c.w("Default", "النص الأصلي", "Varsayılan")),
        meta: [aboutOf(c, t), edit ? c.w(`${dayTime(c, edit.updatedAt)} by ${edit.updatedBy}`, `${dayTime(c, edit.updatedAt)} بواسطة ${edit.updatedBy}`, `${dayTime(c, edit.updatedAt)}, ${edit.updatedBy}`) : null],
        filters: [edit ? "edited" : "default"],
        words: [t.name, t.key],
      };
    });
  },
  detail: async (c, id) => {
    const t = emailTemplate(id);
    if (!t) return null;
    const [text, saved] = await Promise.all([templateText(c.store, t.key), c.store.getEmailTemplate(t.key)]);
    return {
      title: nameOf(c, t),
      subtitle: aboutOf(c, t),
      status: saved ? status(c.w("Edited", "معدّلة", "Düzenlendi"), "info") : status(c.w("Default", "النص الأصلي", "Varsayılan")),
      actions: [
        button("test", c.w("Send a test to me", "إرسال تجربة إليّ", "Bana deneme gönder"), { confirm: c.w(`The saved version, with sample values, to ${c.staff.user.email}.`, `تُرسل النسخة المحفوظة ببيانات تجريبية إلى ${c.staff.user.email}.`, `Kaydedilen sürüm, örnek değerlerle ${c.staff.user.email} adresine gider.`) }),
        ...(saved ? [button("reset", c.w("Back to the default text", "العودة إلى النص الأصلي", "Varsayılan metne dön"), { confirm: c.w("Your text is replaced by Yallapp's own.", "سيحل نص Yallapp الأصلي محل نصك.", "Metninizin yerine Yallapp'ın kendi metni gelir.") })] : []),
      ],
      sections: [
        {
          title: null,
          text: saved ? c.w(`Edited ${dayTime(c, saved.updatedAt)} by ${saved.updatedBy}.`, `عُدّلت ${dayTime(c, saved.updatedAt)} بواسطة ${saved.updatedBy}.`, `${dayTime(c, saved.updatedAt)} tarihinde ${saved.updatedBy} düzenledi.`) : c.w("Using the default text.", "تستخدم النص الأصلي.", "Varsayılan metin kullanılıyor."),
        },
        ...(localizedDefault(t.key, "ar")
          ? [
              {
                title: null,
                tone: "info" as const,
                text: saved
                  ? c.w(
                      "Clients who use the dashboard in Arabic or Turkish get this edited English text too. Back to the default sends them Yallapp's Arabic or Turkish text again.",
                      "العملاء الذين يستخدمون لوحة التحكم بالعربية أو التركية يصلهم أيضًا هذا النص الإنجليزي المعدّل. العودة إلى النص الأصلي ترسل إليهم نص Yallapp العربي أو التركي من جديد.",
                      "Paneli Arapça veya Türkçe kullanan müşteriler de bu düzenlenmiş İngilizce metni alır. Varsayılana dönmek onlara yeniden Yallapp'ın Arapça veya Türkçe metnini gönderir.",
                    )
                  : c.w(
                      "Clients who use the dashboard in Arabic or Turkish get Yallapp's Arabic or Turkish text of this default. Once you edit it, everyone gets your English text.",
                      "العملاء الذين يستخدمون لوحة التحكم بالعربية أو التركية يصلهم نص Yallapp العربي أو التركي لهذه الرسالة. إذا عدّلتها يصل نصك الإنجليزي إلى الجميع.",
                      "Paneli Arapça veya Türkçe kullanan müşteriler bu varsayılanın Yallapp'taki Arapça veya Türkçe metnini alır. Düzenlediğinizde herkes sizin İngilizce metninizi alır.",
                    ),
              },
            ]
          : []),
        ...(await preview(c, t, text)),
        {
          title: c.w("Placeholders", "الكلمات المتغيرة", "Yer tutucular"),
          text: c.w("Put these in the subject or text; each is replaced when the email is sent. Others can't be saved.", "ضعها في العنوان أو النص، وتُستبدل كل منها بقيمتها عند الإرسال. لا يمكن حفظ غيرها.", "Bunları konuya veya metne koyun; her biri e-posta gönderilirken değiştirilir. Başkaları kaydedilemez."),
          table: {
            columns: [{ label: c.w("Placeholder", "الكلمة", "Yer tutucu") }, { label: c.w("What it becomes", "ما يظهر مكانها", "Neye dönüşür") }],
            rows: [...t.placeholders, ...GLOBAL_PLACEHOLDERS].map((p) => ({ cells: [`{{${p.name}}}`, placeholderOf(c, p.description)] })),
          },
        },
      ],
    };
  },
  tools: (c) => [button("preview", c.w("Preview with sample values", "معاينة ببيانات تجريبية", "Örnek değerlerle önizle"), { withForm: true })],
  form: async (c, id): Promise<Form | null> => {
    const t = id ? emailTemplate(id) : null;
    if (!t) return null;
    const text = await templateText(c.store, t.key);
    const names = allowedPlaceholders(t).map((p) => `{{${p.name}}}`).join(" ");
    return {
      fields: [
        field.text("subject", c.w("Subject", "عنوان الرسالة", "Konu"), { required: true, max: 200 }),
        field.long("body", c.w("Text", "النص", "Metin"), { required: true, max: 10_000, hint: c.w(`The placeholders this email can use: ${names}`, `الكلمات المتغيرة المتاحة في هذه الرسالة: ${names}`, `Bu e-postanın kullanabileceği yer tutucular: ${names}`) }),
      ],
      values: { subject: text.subject, body: text.body },
    };
  },
  save: {
    data: (_c, _sent, id, form) => form.set("key", id ?? ""),
    action: async (data) => {
      const state = await saveEmailTemplateAction({}, data);
      // The website names the email in English twice; here its name is the page's title.
      return state.ok ? { ok: true, message: "The email is saved. The next one sent uses it." } : state;
    },
  },
  acts: {
    preview: {
      permission: "view",
      action: async (data) => ({ ok: true, values: { key: String(data.get("id") ?? ""), subject: String(data.get("subject") ?? ""), body: String(data.get("body") ?? "") } }),
      shows: async (c, state) => {
        const t = emailTemplate(state?.values?.key ?? "");
        return t ? preview(c, t, { subject: state!.values!.subject ?? "", body: state!.values!.body ?? "" }) : [];
      },
    },
    test: { permission: "view", data: (_c, id, _v, form) => form.set("key", id), action: (data) => sendTestTemplateAction({}, data) },
    reset: {
      data: (_c, id, _v, form) => form.set("key", id),
      action: resetEmailTemplateAction,
      shows: (c) => [{ title: null, tone: "good", text: c.w("Back to the default text. The next email uses it.", "عاد النص الأصلي، وتستخدمه الرسالة التالية.", "Varsayılan metne dönüldü. Sonraki e-posta onu kullanır.") }],
    },
  },
};

export const EMAIL_SAYS: readonly Says[] = [
  ["The email is saved. The next one sent uses it.", "تم حفظ الرسالة، وتُستخدم في المرة القادمة.", "E-posta kaydedildi. Gönderilen sonraki e-posta bunu kullanır."],
  ["This email can't be edited.", "لا يمكن تعديل هذه الرسالة.", "Bu e-posta düzenlenemez."],
  ["This email doesn't exist.", "هذه الرسالة غير موجودة.", "Bu e-posta yok."],
  ["Test email sent to {}, with sample values.", "أُرسلت رسالة التجربة إلى {} ببيانات تجريبية.", "Deneme e-postası örnek değerlerle {} adresine gönderildi."],
  ["The email couldn't be sent: {}.", "تعذر إرسال الرسالة: {}.", "E-posta gönderilemedi: {}."],
  ["Enter the subject.", "اكتب عنوان الرسالة.", "Konuyu yazın."],
  ["Enter the email's text.", "اكتب نص الرسالة.", "E-postanın metnini yazın."],
  ["Use at most {} characters.", "الحد الأقصى {} حرفًا.", "En fazla {} karakter kullanın."],
  ["{{{}}} isn't a placeholder of this email.", "{{{}}} ليست من الكلمات المتغيرة في هذه الرسالة.", "{{{}}} bu e-postanın yer tutucularından değil."],
  ["Every {{ needs a closing }}, around a placeholder name.", "كل {{ تحتاج إلى }} في نهايتها، وبينهما اسم الكلمة المتغيرة.", "Her {{ için, yer tutucu adının sonunda }} gerekir."],
];
