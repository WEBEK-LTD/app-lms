import { undoSeoChangeAction } from "@/app/actions/admin-seo";
import { dayTime, fact, joined } from "../../../owner/content/build";
import type { Line, Status } from "../../../owner/content/types";
import { seoBotSetting } from "../../../seo-bot/settings";
import type { SeoChange } from "../../../seo-bot/types";
import { word } from "../build";
import type { AdminCollection, AdminContent } from "../types";
import { address, botSaid, FIELDS, langName, noted, only, REASONS, toPage } from "./seo-kit";
import { pauseActs, pauseButton } from "./seo-overview";

/** 326 Admin › SEO › Changes: every change of a page's texts by the bot and the team, with what it replaced and an undo. */

const undone = (c: AdminContent): Status => ({ label: c.w("Undone", "تم التراجع عنه", "Geri alındı"), tone: "neutral" });
const none = (c: AdminContent, text: string) => (text ? botSaid(c, text) : c.w("(none)", "(لا يوجد)", "(yok)"));

/** A change as a line of its page's history. */
export const changeLine = (c: AdminContent, x: SeoChange): Line => ({
  title: `${word(c, FIELDS, x.field)}: ${none(c, x.afterText)}`,
  detail: `${c.w("Before", "قبل", "Önce")}: ${none(c, x.beforeText)}\n${joined(c, [dayTime(c, x.createdAt), x.runId ? c.w("The bot", "البرنامج", "Bot") : x.createdBy])}`,
  status: x.undoneAt ? undone(c) : null,
  to: { collection: "seo-changes", item: String(x.id) },
});

export const changes: AdminCollection = {
  id: "seo-changes",
  icon: "edit_note",
  group: "seo",
  permission: "view",
  change: "seo.manage",
  modern: true,
  label: (c) => c.w("SEO changes", "تغييرات SEO", "SEO değişiklikleri"),
  empty: (c) => c.w("No changes yet.", "لا توجد تغييرات بعد.", "Henüz değişiklik yok."),
  head: async (c) => {
    const { paused } = await seoBotSetting(c.store);
    return [
      {
        title: paused ? c.w("The bot is paused", "البرنامج متوقف مؤقتًا", "Bot duraklatıldı") : c.w("The bot is working", "البرنامج يعمل", "Bot çalışıyor"),
        text: paused
          ? c.w("It keeps checking the pages and reading keywords, and changes nothing until it's resumed.", "يواصل فحص الصفحات وقراءة الكلمات المفتاحية، ولا يغيّر شيئًا حتى تستأنف عمله.", "Sayfaları denetlemeyi ve anahtar kelimeleri okumayı sürdürür; sürdürülene kadar hiçbir şeyi değiştirmez.")
          : c.w("It changes texts by itself on each run, up to the number set in Settings.", "يغيّر النصوص بنفسه عند كل تشغيل، حتى العدد المحدد في الإعدادات.", "Her çalışmada, Ayarlar'da belirlenen sayıya kadar metinleri kendisi değiştirir."),
        actions: [pauseButton(c, paused)],
      },
    ];
  },
  pages: async (c, { page, perPage }) => {
    const { items, total } = await c.store.listSeoChanges({ offset: (page - 1) * perPage, limit: perPage });
    return {
      total,
      rows: items.map((x) => ({
        id: String(x.id),
        title: address(c, x.lang, x.path),
        subtitle: `${word(c, FIELDS, x.field)}: ${none(c, x.afterText)}`,
        status: x.undoneAt ? undone(c) : null,
        meta: [langName(c, x.lang), word(c, REASONS, x.reason), x.keyword, dayTime(c, x.createdAt), x.createdBy],
      })),
    };
  },
  detail: async (c, id) => {
    const x = /^\d{1,15}$/.test(id) ? await c.store.getSeoChange(Number(id)) : null;
    if (!x) return null;
    return {
      title: address(c, x.lang, x.path),
      subtitle: word(c, FIELDS, x.field),
      status: x.undoneAt ? undone(c) : null,
      actions: x.undoneAt ? [] : [{ id: "undo", label: c.w("Undo", "تراجع", "Geri al"), confirm: c.w("The text goes back to what it was, and the bot leaves it alone from then on.", "يعود النص إلى ما كان عليه، ولا يغيّره البرنامج بعد ذلك.", "Metin önceki haline döner ve bot ona bir daha dokunmaz.") }],
      sections: only([
        { title: c.w("Before", "قبل", "Önce"), text: none(c, x.beforeText) },
        { title: c.w("After", "بعد", "Sonra"), text: none(c, x.afterText) },
        {
          title: c.w("The change", "التغيير", "Değişiklik"),
          facts: [
            fact(c.w("Why", "السبب", "Neden"), word(c, REASONS, x.reason)),
            fact(c.w("Keyword", "الكلمة المفتاحية", "Anahtar kelime"), x.keyword),
            fact(c.w("When", "الوقت", "Ne zaman"), dayTime(c, x.createdAt)),
            fact(c.w("By", "بواسطة", "Yapan"), x.createdBy),
            fact(c.w("Language", "اللغة", "Dil"), langName(c, x.lang)),
            { label: c.w("Page", "الصفحة", "Sayfa"), value: address(c, x.lang, x.path), to: toPage(x.lang, x.path) },
            fact(c.w("Undone", "تم التراجع", "Geri alındı"), x.undoneAt && joined(c, [dayTime(c, x.undoneAt), x.undoneBy])),
          ],
        },
      ]),
    };
  },
  acts: { undo: { action: noted(undoSeoChangeAction) }, ...pauseActs },
};
