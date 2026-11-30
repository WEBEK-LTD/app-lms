import type { Metadata } from "next";
import { AdminPage, adminContext } from "@/components/community/site/admin";
import { starterPreview } from "@/components/community/site/next";
import { PageNote } from "@/components/community/site/next-ui";
import { CM_WORDS2 } from "@/components/community/site/words2";
import { starterImportAction } from "../../next-actions";

export const metadata: Metadata = { title: "Starter content", robots: { index: false } };

const WORDS = {
  en: {
    title: "Starter content",
    intro: "The Yallapp Team's official questions with their answers, tutorials and free Academy courses, in English, Arabic and Turkish. Importing creates what is missing and updates only these items when their text changed; it never touches what members wrote. The items are yours, as the Yallapp Team.",
    create: "New",
    update: "Changed",
    unchanged: "Up to date",
    question: "Question",
    tutorial: "Tutorial",
    course: "Course",
    import: "Import",
    nothing: "Everything is up to date.",
    done: "Imported.",
    onlyTeam: "Only a Community admin on Yallapp's team can see and import the starter content.",
  },
  ar: {
    title: "المحتوى المبدئي",
    intro: "أسئلة فريق Yallapp الرسمية مع إجاباتها، والدروس، ودورات الأكاديمية المجانية، بالإنجليزية والعربية والتركية. يُنشئ الاستيراد ما ينقص، ولا يحدّث إلا هذه العناصر إذا تغيّر نصها؛ ولا يمسّ أبدًا ما كتبه الأعضاء. وتُنسب العناصر إليك بصفتك من فريق Yallapp.",
    create: "جديد",
    update: "تغيّر",
    unchanged: "محدَّث",
    question: "سؤال",
    tutorial: "درس",
    course: "دورة",
    import: "استيراد",
    nothing: "كل شيء محدَّث.",
    done: "تم الاستيراد.",
    onlyTeam: "لا يرى المحتوى المبدئي ولا يستورده إلا مدير في المجتمع من فريق Yallapp.",
  },
  tr: {
    title: "Başlangıç içeriği",
    intro: "Yallapp Ekibi'nin resmî soruları ve yanıtları, eğitimleri ve ücretsiz Akademi kursları; İngilizce, Arapça ve Türkçe. İçe aktarma eksik olanları oluşturur ve yalnızca bu öğeleri, metinleri değiştiğinde günceller; üyelerin yazdıklarına asla dokunmaz. Öğeler Yallapp Ekibi olarak sizin adınıza olur.",
    create: "Yeni",
    update: "Değişti",
    unchanged: "Güncel",
    question: "Soru",
    tutorial: "Eğitim",
    course: "Kurs",
    import: "İçe aktar",
    nothing: "Her şey güncel.",
    done: "İçe aktarıldı.",
    onlyTeam: "Başlangıç içeriğini yalnızca Yallapp ekibinden bir Topluluk yöneticisi görebilir ve içe aktarabilir.",
  },
} as const;

/** The Yallapp Team's starter content: a preview of each item, and the Import button (nothing imports by itself). */
export default async function AdminStarterPage({ searchParams }: { searchParams: Promise<{ error?: string; done?: string }> }) {
  const sp = await searchParams;
  const { lang, w } = await adminContext("starter");
  const w2 = CM_WORDS2[lang];
  const t = WORDS[lang];
  const preview = await starterPreview();
  const pending = preview ? preview.created + preview.updated : 0;
  return (
    <AdminPage w={w} tab="starter">
      <PageNote sp={sp} w2={w2} doneText={{ imported: t.done }} />
      <section className="cm-card">
        <h2>{t.title}</h2>
        <p className="cm-muted">{t.intro}</p>
        {!preview ? (
          <p role="alert">{t.onlyTeam}</p>
        ) : (
          <>
            <div className="cm-row" style={{ gap: 16, margin: "12px 0" }}>
              <span><strong>{preview.created}</strong> {t.create}</span>
              <span><strong>{preview.updated}</strong> {t.update}</span>
              <span><strong>{preview.unchanged}</strong> {t.unchanged}</span>
            </div>
            <form action={starterImportAction}>
              <button type="submit" className="cm-btn o" disabled={pending === 0}>{pending === 0 ? t.nothing : `${t.import} (${pending})`}</button>
            </form>
            <div style={{ overflowX: "auto", marginTop: 16 }}>
              <table className="cm-table">
                <tbody>
                  {preview.items.map((i) => (
                    <tr key={i.key}>
                      <td>{t[i.kind]}</td>
                      <td><code>{i.lang}</code></td>
                      <td dir={i.lang === "ar" ? "rtl" : "ltr"}>{i.title}</td>
                      <td>{t[i.action]}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </section>
    </AdminPage>
  );
}
