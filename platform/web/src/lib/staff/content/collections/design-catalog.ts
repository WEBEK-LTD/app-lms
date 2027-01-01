import { addDesignAction, deleteDesignAction, editDesignAction, hideDesignAction } from "@/app/actions/admin-designs";
import { KINDS } from "../../../app/kinds";
import { fact, field, saves } from "../../../owner/content/build";
import { designPictures, DESIGNS, type Design } from "../../../pages/designs";
import { designsSetting } from "../../../pages/designs/catalog";
import { TEAM_DESIGN_LIMITS } from "../../../pages/designs/team";
import { status } from "../build";
import type { AdminCollection, AdminContent, Says } from "../types";
import { given } from "./market-kit";

/** 326 Admin › Designs: the ready-made designs owners choose from, by kind; the team adds its own and hides built-in ones. */

const pagesOf = (c: AdminContent, d: Design) => c.w(`${d.pages.length} pages`, `الصفحات: ${d.pages.length}`, `${d.pages.length} sayfa`);
const kindName = (c: AdminContent, id: string) => c.k(KINDS.find((k) => k.id === id)?.name ?? id);

async function allDesigns(c: AdminContent): Promise<{ design: Design; team: boolean; hidden: boolean }[]> {
  const setting = await designsSetting(c.store, { fresh: true });
  // By kind, the built-in ones before the team's, as the page lists them.
  return KINDS.flatMap((kind) => [
    ...DESIGNS.filter((d) => d.kind === kind.id).map((design) => ({ design, team: false, hidden: setting.hidden.includes(design.id) })),
    ...setting.custom.filter((d) => d.kind === kind.id).map((design) => ({ design, team: true, hidden: false })),
  ]);
}

const stateOf = (c: AdminContent, x: { team: boolean; hidden: boolean }) => (x.hidden ? status(c.w("Hidden", "مخفي", "Gizli")) : x.team ? status(c.w("Team", "من الفريق", "Ekip"), "info") : null);

export const designs: AdminCollection = {
  id: "designs",
  icon: "palette",
  group: "content",
  permission: "view",
  change: "settings.edit",
  modern: true,
  label: (c) => c.w("Designs", "التصاميم", "Tasarımlar"),
  addLabel: (c) => c.w("Add a design", "إضافة تصميم", "Tasarım ekle"),
  empty: (c) => c.w("No designs here.", "لا توجد تصاميم هنا.", "Burada tasarım yok."),
  head: async (c) => {
    const all = await allDesigns(c);
    return [
      {
        title: null,
        text: c.w(
          "The ready-made designs owners choose from in the Branding step and in Pages & look. Add your own from an app's draft, and hide built-in ones. Apps that already use a design keep their pages.",
          "التصاميم الجاهزة التي يختار منها أصحاب التطبيقات في خطوة الهوية وفي الصفحات والمظهر. أضف تصميمك من مسودة تطبيق، وأخفِ التصاميم الجاهزة التي لا تريدها. التطبيقات التي تستخدم تصميمًا تحتفظ بصفحاتها.",
          "Sahiplerin Marka adımında ve Sayfalar ve görünümde seçtiği hazır tasarımlar. Bir uygulamanın taslağından kendi tasarımınızı ekleyin, hazır olanları gizleyin. Bir tasarımı zaten kullanan uygulamalar sayfalarını korur.",
        ),
        facts: [fact(c.w("Shown to owners", "ظاهرة للعملاء", "Sahiplere görünen"), all.filter((x) => !x.hidden).length)],
      },
    ];
  },
  filters: (c) => [
    { value: "team", label: c.w("Team", "من الفريق", "Ekip") },
    { value: "hidden", label: c.w("Hidden", "مخفية", "Gizli") },
    ...KINDS.map((k) => ({ value: k.id, label: c.k(k.name) })),
  ],
  list: async (c) =>
    (await allDesigns(c)).map((x) => ({
      id: x.design.id,
      title: x.design.name,
      subtitle: x.design.description,
      image: designPictures(x.design, c.link(""))[0],
      status: stateOf(c, x),
      meta: [kindName(c, x.design.kind), x.team ? null : c.w("Built in", "جاهز", "Hazır"), pagesOf(c, x.design)],
      filters: [x.design.kind, x.team ? "team" : "", x.hidden ? "hidden" : ""],
    })),
  detail: async (c, id) => {
    const x = (await allDesigns(c)).find((one) => one.design.id === id);
    if (!x) return null;
    const d = x.design;
    return {
      title: d.name,
      subtitle: d.description,
      images: designPictures(d, c.link("")),
      status: stateOf(c, x),
      actions: x.team ? [] : [x.hidden ? { id: "show", label: c.w("Show", "إظهار", "Göster"), tone: "primary" } : { id: "hide", label: c.w("Hide", "إخفاء", "Gizle"), tone: "danger" }],
      canEdit: x.team,
      canDelete: x.team,
      deleteText: c.w(`Delete ${d.name}? Apps that used it keep their pages.`, `حذف ${d.name}؟ التطبيقات التي استخدمته تحتفظ بصفحاتها.`, `${d.name} silinsin mi? Onu kullanan uygulamalar sayfalarını korur.`),
      sections: [
        {
          title: c.w("The design", "التصميم", "Tasarım"),
          facts: [fact(c.w("Kind of app", "نوع التطبيق", "Uygulama türü"), kindName(c, d.kind)), fact(c.w("Made by", "أعدّه", "Hazırlayan"), x.team ? c.w("The team", "الفريق", "Ekip") : c.w("Built in", "جاهز", "Hazır")), fact(c.w("Font", "الخط", "Yazı tipi"), d.look.font)],
        },
        { title: pagesOf(c, d), lines: d.pages.map((p) => ({ title: p.title })) },
      ],
    };
  },
  form: async (c, id) => {
    const found = id ? (await allDesigns(c)).find((x) => x.design.id === id) : null;
    if (id && !found?.team) return null;
    return {
      fields: [
        ...(id
          ? []
          : [
              field.text("appId", c.w("The app's ID", "معرّف التطبيق", "Uygulamanın kimliği"), {
                required: true,
                hint: c.w("Build the design in that app's Pages & look (a demo app or a client's, with their agreement), then copy the ID from the app's section on the client's page. The design is for that app's kind.", "صمّمه في الصفحات والمظهر لذلك التطبيق (تطبيق تجريبي أو تطبيق عميل بموافقته)، ثم انسخ المعرّف من قسم التطبيق في صفحة العميل. يكون التصميم لنوع ذلك التطبيق.", "Tasarımı o uygulamanın Sayfalar ve görünümünde oluşturun (bir demo veya izniyle bir müşterinin uygulaması), sonra kimliği müşteri sayfasındaki uygulama bölümünden kopyalayın. Tasarım o uygulamanın türü içindir."),
              }),
            ]),
        field.text("name", c.w("Name", "الاسم", "Ad"), { required: true, max: TEAM_DESIGN_LIMITS.nameChars }),
        field.text("description", c.w("One line about it", "وصف في سطر واحد", "Tek satırlık açıklama"), { required: true, max: TEAM_DESIGN_LIMITS.descriptionChars }),
      ],
      values: { name: found?.design.name ?? "", description: found?.design.description ?? "" },
    };
  },
  save: { action: (data) => saves(data.has("id") ? editDesignAction : addDesignAction)(data) },
  remove: { action: deleteDesignAction },
  acts: {
    hide: { action: hideDesignAction, data: given("id", { hidden: "1" }) },
    show: { action: hideDesignAction, data: given("id", { hidden: "0" }) },
  },
};

export const designSays: readonly Says[] = [
  ["Give the design a name, in up to {} characters.", "اكتب اسمًا للتصميم في حدود {} حرفًا.", "Tasarıma en fazla {} karakterlik bir ad verin."],
  ["Describe it in one line, in up to {} characters.", "اكتب وصفًا في سطر واحد في حدود {} حرفًا.", "En fazla {} karakterle tek satırda açıklayın."],
  ["There are {} team designs, the most kept. Delete one first.", "وصل عدد تصاميم الفريق إلى {} وهو الحد الأقصى. احذف واحدًا أولًا.", "{} ekip tasarımı var, en fazla bu kadar tutulur. Önce birini silin."],
  ["No app has this ID. Copy it from the app's section on the client's page.", "لا يوجد تطبيق بهذا المعرّف. انسخه من قسم التطبيق في صفحة العميل.", "Bu kimlikte uygulama yok. Müşteri sayfasındaki uygulama bölümünden kopyalayın."],
  ["The app's draft has a problem to fix first: {}", "في مسودة التطبيق مشكلة يجب حلها أولًا: {}", "Uygulamanın taslağında önce düzeltilmesi gereken bir sorun var: {}"],
  ["This design no longer exists.", "هذا التصميم لم يعد موجودًا.", "Bu tasarım artık yok."],
  ["Added. Owners of {} apps can choose {} now.", "تمت الإضافة. يمكن لأصحاب تطبيقات {} اختيار {} الآن.", "Eklendi. {} uygulamalarının sahipleri artık {} tasarımını seçebilir."],
  ["Saved.", "تم الحفظ.", "Kaydedildi."],
];
