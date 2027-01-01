import { saveContractPartyAction, saveContractTemplateAction, setTemplateReviewAction } from "@/app/actions/admin-contracts";
import { ensureDefaultTemplates, newestTemplates, partyReady, yallappParty } from "../../../contracts/service";
import { startingParty } from "../../../contracts/starting-party";
import { CONTRACT_PLACEHOLDERS } from "../../../contracts/template";
import type { ContractTemplate } from "../../../contracts/types";
import { count, fact, field, joined, saves } from "../../../owner/content/build";
import { status, word } from "../build";
import type { AdminAct, AdminCollection, AdminContent } from "../types";
import { good, told, utc } from "./contracts-kit";
import { contractSections } from "./contracts-text";
import { actor, LANGUAGE, PARTY_FIRST, TEMPLATE_MARKED, TEMPLATE_SAVED } from "./contracts-words";

/** 326 Admin › Contracts: Yallapp's own side of its contracts, and the templates they are made from. */

export const contractParty: AdminCollection = {
  id: "contract-party",
  icon: "badge",
  group: "clients",
  permission: "view",
  change: "contracts.manage",
  listed: false,
  single: true,
  label: (c) => c.w("Yallapp's details", "بيانات Yallapp", "Yallapp'ın bilgileri"),
  head: async (c) => [
    {
      title: null,
      tone: "info",
      text: partyReady(await yallappParty(c.store))
        ? c.w("Yallapp's side on every new contract and new version. Each version keeps the details it was sent with.", "طرف Yallapp في كل عقد جديد ونسخة جديدة. تحتفظ كل نسخة بالبيانات التي أُرسلت بها.", "Her yeni sözleşmede ve yeni sürümde Yallapp'ın tarafı. Her sürüm gönderildiği bilgileri korur.")
        : c.w("Save these once, and every subscriber gets their contract by itself.", "احفظها مرة واحدة ويصل كل مشترك عقده تلقائيًا.", "Bunları bir kez kaydedin, her abone sözleşmesini otomatik alsın."),
    },
  ],
  form: async (c) => ({
    fields: [
      field.text("name", c.w("Legal name", "الاسم القانوني", "Yasal ad"), { required: true, max: 160 }),
      field.text("registration", c.w("Registration (trade register, tax number)", "التسجيل (السجل التجاري، الرقم الضريبي)", "Sicil bilgileri (ticaret sicili, vergi numarası)"), { required: true, max: 300 }),
      field.text("address", c.w("Address", "العنوان", "Adres"), { max: 300 }),
      field.email("email", c.w("Email for signed copies", "البريد الذي تصله النسخ الموقّعة", "İmzalı kopyaların gideceği e-posta"), { max: 191, hint: c.w("Empty: the contact email in Settings.", "فارغ: بريد التواصل في الإعدادات.", "Boşsa: Ayarlar'daki iletişim e-postası.") }),
    ],
    values: { ...startingParty(await yallappParty(c.store)) },
  }),
  save: { action: told(saves(saveContractPartyAction), (to) => (to.get("saved") === "first" ? good(PARTY_FIRST) : undefined)) },
};

/** One per family and language, whatever its newest version is. */
const idOf = (t: Pick<ContractTemplate, "family" | "lang">) => `${t.family}.${t.lang}`;
async function templates(c: AdminContent) {
  await ensureDefaultTemplates(c.store, c.now);
  const all = await c.store.listContractTemplates();
  return newestTemplates(all).map((t) => ({ t, older: all.filter((o) => o.family === t.family && o.lang === t.lang && o.id !== t.id).length }));
}
const reviewOf = (c: AdminContent, t: ContractTemplate) =>
  t.review === "draft" ? status(c.w("Draft, have a lawyer review before sending", "مسودة، اعرضها على محامٍ قبل الإرسال", "Taslak, göndermeden önce bir avukata inceletin"), "warn") : status(c.w("Reviewed by a lawyer", "راجعه محامٍ", "Bir avukat inceledi"), "success");
const language = (c: AdminContent, t: ContractTemplate) => joined(c, [word(c, LANGUAGE, t.lang), c.w(`version ${count(c, t.version)}`, `النسخة ${count(c, t.version)}`, `sürüm ${count(c, t.version)}`)]);

const newest = async (c: AdminContent, id: string) => (await templates(c)).find((x) => idOf(x.t) === id)?.t ?? null;

/** The action only goes back to the page: this is what the page then shows. */
const marks = (to: "reviewed" | "draft"): AdminAct => ({
  action: told(setTemplateReviewAction, () => good(TEMPLATE_MARKED[to])),
  data: async (c, id, _v, form) => {
    form.set("id", (await newest(c, id))?.id ?? "");
    form.set("review", to);
  },
});

export const contractTemplates: AdminCollection = {
  id: "contract-templates",
  icon: "description",
  group: "clients",
  permission: "contracts.manage",
  listed: false,
  modern: true,
  label: (c) => c.w("Contract templates", "قوالب العقود", "Sözleşme şablonları"),
  head: async (c) => [
    {
      title: null,
      tone: "info",
      text: c.w(
        "One template per language. Saving makes a new version; contracts already made keep their words. The starting service agreement was reviewed by a lawyer; a new version saved here is a draft until it is marked reviewed again.",
        "قالب لكل لغة. الحفظ ينشئ نسخة جديدة، والعقود الموجودة تبقى بنصها. راجع محامٍ اتفاقية الخدمة الأولى، وأي نسخة جديدة تُحفظ هنا هي مسودة حتى تُعلّم بأنها روجعت.",
        "Her dil için bir şablon. Kaydetmek yeni bir sürüm oluşturur; hazırlanmış sözleşmeler metinlerini korur. Başlangıçtaki hizmet sözleşmesini bir avukat inceledi; burada kaydedilen yeni bir sürüm, yeniden incelendi olarak işaretlenene kadar taslaktır.",
      ),
    },
  ],
  list: async (c) => (await templates(c)).map(({ t }) => ({ id: idOf(t), title: t.name, subtitle: language(c, t), status: reviewOf(c, t), meta: [utc(c, t.createdAt)] })),
  detail: async (c, id) => {
    const found = (await templates(c)).find((x) => idOf(x.t) === id);
    if (!found) return null;
    const { t, older } = found;
    return {
      title: t.name,
      subtitle: language(c, t),
      status: reviewOf(c, t),
      actions: [
        t.review === "draft"
          ? { id: "reviewed", label: c.w("Mark reviewed by a lawyer", "تعليم بأن محاميًا راجعه", "Avukat inceledi olarak işaretle"), tone: "primary" }
          : { id: "draft", label: c.w("Mark as a draft again", "تعليم كمسودة من جديد", "Yeniden taslak olarak işaretle") },
      ],
      sections: [
        {
          title: null,
          facts: [
            fact(c.w("Saved", "حُفظ", "Kaydedildi"), joined(c, [utc(c, t.createdAt), actor(c, t.createdBy)])),
            fact(c.w("Older versions", "نسخ أقدم", "Eski sürümler"), older || null),
            fact(c.w("Title", "العنوان", "Başlık"), t.title),
          ],
        },
        ...contractSections(t.body),
      ],
    };
  },
  form: async (c, id) => {
    const t = id ? await newest(c, id) : null;
    if (!t) return null;
    return {
      fields: [
        field.text("name", c.w("Name", "الاسم", "Ad"), { required: true, max: 160 }),
        field.text("title", c.w("Title", "العنوان", "Başlık"), { required: true, max: 200 }),
        field.long("body", c.w("Words", "النص", "Metin"), {
          required: true,
          max: 60_000,
          hint: c.w(
            `"## " starts a heading, "- " a point. Placeholders: ${CONTRACT_PLACEHOLDERS.map((p) => `{{${p}}}`).join(", ")}.`,
            `"## " لبداية عنوان و"- " لبداية نقطة. الرموز: ${CONTRACT_PLACEHOLDERS.map((p) => `{{${p}}}`).join(", ")}.`,
            `"## " bir başlık, "- " bir madde başlatır. Yer tutucular: ${CONTRACT_PLACEHOLDERS.map((p) => `{{${p}}}`).join(", ")}.`,
          ),
        }),
        field.switch("reviewed", c.w("A lawyer reviewed these words", "راجع محامٍ هذا النص", "Bu metni bir avukat inceledi"), { hint: c.w("Saving makes a new version.", "الحفظ ينشئ نسخة جديدة.", "Kaydetmek yeni bir sürüm oluşturur.") }),
      ],
      values: { name: t.name, title: t.title, body: t.body, reviewed: "" },
    };
  },
  save: {
    action: told(saves(saveContractTemplateAction), (to) => (to.has("saved") ? good(TEMPLATE_SAVED) : undefined)),
    data: async (c, _sent, id, form) => {
      form.set("from", (id && (await newest(c, id))?.id) || "");
      if (form.has("reviewed")) form.set("reviewed", "yes");
    },
  },
  acts: {
    reviewed: marks("reviewed"),
    draft: marks("draft"),
  },
};
