import { createHash } from "node:crypto";
import { deleteReleaseAction, finishReleaseUploadAction, startReleaseUploadAction, toggleReleaseAction, uploadReleasePartAction } from "@/app/actions/admin";
import { PLUGIN_PRODUCTS, type PluginProduct } from "../../../data/types";
import { perTemplate } from "../../../yalla/templates";
import type { FormState } from "../../../forms";
import { latestRelease } from "../../../license/service";
import { day, fact, field } from "../../../owner/content/build";
import { FILE_MAX } from "../../../owner/content/pictures";
import { RELEASE_LAYOUT } from "../../../releases/zip";
import { status } from "../build";
import type { AdminCollection, AdminContent, Says } from "../types";
import { given } from "./market-kit";

/** 326 Admin › App & plugin versions: the releases our WordPress plugins and theme update to. */

/** Each product's name in the list and its filter. */
const PRODUCTS: Record<PluginProduct, string> = { yallapp: "Yallapp plugin", yalla_lms: "Yalla LMS", yalla_theme: "Yalla theme", yalla_exams: "Yalla Exams", yalla_seasons: "Yalla Seasons", yalla_editor: "Yalla Editor", yalla_store: "Yalla Store", ...perTemplate((t) => t.name) };
const nameOf = (c: AdminContent, p: PluginProduct) => (p === "yallapp" ? c.w("Yallapp plugin", "إضافة Yallapp", "Yallapp eklentisi") : p === "yalla_theme" ? c.w("Yalla theme", "قالب Yalla", "Yalla teması") : PRODUCTS[p]);

/** 239 The page sends the zip in parts through three actions; here the file is whole already, and goes through the same three. */
async function uploadRelease(data: FormData): Promise<FormState> {
  const file = data.get("file");
  data.delete("file");
  if (!(file instanceof File) || !file.size) return { errors: { file: "Choose the .zip file." } };
  const content = Buffer.from(await file.arrayBuffer());
  data.set("size", String(content.length));
  data.set("sha256", createHash("sha256").update(content).digest("hex"));
  const started = await startReleaseUploadAction(data);
  if (!started.ok) return started;
  for (let index = 0; index < started.parts; index++) {
    const part = new FormData();
    part.set("id", started.id);
    part.set("index", String(index));
    part.set("part", new File([new Uint8Array(content.subarray(index * started.partBytes, (index + 1) * started.partBytes))], `${index}.part`));
    const sent = await uploadReleasePartAction(part);
    if (!sent.ok) return { errors: { file: sent.error } };
  }
  data.set("id", started.id);
  return finishReleaseUploadAction(data);
}

export const releases: AdminCollection = {
  id: "releases",
  icon: "upgrade",
  group: "content",
  permission: "view",
  change: "releases.manage",
  modern: true,
  label: (c) => c.w("App & plugin versions", "إصدارات التطبيق والإضافات", "Uygulama ve eklenti sürümleri"),
  addLabel: (c) => c.w("Upload a plugin release", "رفع إصدار جديد", "Eklenti sürümü yükle"),
  empty: (c) => c.w("No releases yet.", "لا توجد إصدارات بعد.", "Henüz sürüm yok."),
  head: async (c) => {
    const all = await c.store.listReleases();
    const latest = PLUGIN_PRODUCTS.flatMap((p) => {
      const release = latestRelease(all, p);
      return release ? [{ label: nameOf(c, p), value: release.version, to: { collection: "releases", item: release.id } }] : [];
    });
    return [
      {
        title: null,
        text: [
          c.w("The newest published plugin version is what sites get from the update API and what clients download.", "أحدث إصدار منشور هو ما تحصل عليه المواقع عند التحديث وما ينزّله العملاء.", "Yayınlanan en yeni sürüm, sitelerin güncelleme API'sinden aldığı ve müşterilerin indirdiği sürümdür."),
          latestRelease(all) ? null : c.w("Nothing is published yet.", "لم يُنشر شيء بعد.", "Henüz hiçbir şey yayınlanmadı."),
        ]
          .filter(Boolean)
          .join(" "),
        tiles: latest,
      },
    ];
  },
  filters: (c) => PLUGIN_PRODUCTS.map((p) => ({ value: p, label: nameOf(c, p) })),
  list: async (c) => {
    const all = await c.store.listReleases();
    const latest = new Set(PLUGIN_PRODUCTS.map((p) => latestRelease(all, p)?.id));
    return all.map((r) => ({
      id: r.id,
      title: `${nameOf(c, r.product ?? "yallapp")} ${r.version}`,
      subtitle: r.changelog.split("\n")[0],
      status: latest.has(r.id) ? status(c.w("Latest", "الأحدث", "En yeni"), "info") : r.published ? status(c.w("Published", "منشور", "Yayında"), "success") : status(c.w("Draft", "مسودة", "Taslak")),
      meta: [`WordPress ${r.requiresWp}+`, `PHP ${r.requiresPhp}+`, `${(r.size / 1024).toFixed(0)} KB`, day(c, r.createdAt)],
      filters: [r.product ?? "yallapp"],
    }));
  },
  detail: async (c, id) => {
    const r = await c.store.getRelease(id);
    if (!r) return null;
    const product = r.product ?? "yallapp";
    const latest = latestRelease(await c.store.listReleases(), product)?.id === id;
    return {
      title: `${nameOf(c, product)} ${r.version}`,
      status: r.published ? status(c.w("Published", "منشور", "Yayında"), "success") : status(c.w("Draft", "مسودة", "Taslak")),
      actions: [r.published ? { id: "unpublish", label: c.w("Unpublish", "إلغاء النشر", "Yayından kaldır") } : { id: "publish", label: c.w("Publish", "نشر", "Yayınla"), tone: "primary" }],
      canEdit: false,
      canDelete: !r.published,
      deleteText: c.w(`Delete the draft ${r.version}?`, `حذف المسودة ${r.version}؟`, `${r.version} taslağı silinsin mi?`),
      sections: [
        ...(latest ? [{ title: null, tone: "info" as const, text: c.w("The latest: sites and clients get this one.", "الأحدث: هذا ما تحصل عليه المواقع والعملاء.", "En yenisi: siteler ve müşteriler bunu alır.") }] : []),
        {
          title: c.w("The release", "الإصدار", "Sürüm"),
          facts: [
            fact(c.w("Requires WordPress", "يتطلب WordPress", "Gereken WordPress"), `${r.requiresWp}+`),
            fact(c.w("Requires PHP", "يتطلب PHP", "Gereken PHP"), `${r.requiresPhp}+`),
            fact(c.w("Tested up to", "مُختبر حتى", "Test edilen"), r.testedWp),
            fact(c.w("Size", "الحجم", "Boyut"), `${(r.size / 1024).toFixed(0)} KB`),
            fact(c.w("Uploaded", "تاريخ الرفع", "Yüklendi"), day(c, r.createdAt)),
            fact("SHA-256", r.sha256, "code"),
          ],
        },
        { title: c.w("Changelog", "التغييرات", "Değişiklikler"), text: r.changelog },
      ],
    };
  },
  form: async (c, id) =>
    id
      ? null
      : {
          fields: [
            field.select("product", c.w("Plugin", "المنتج", "Eklenti"), PLUGIN_PRODUCTS.map((p) => ({ value: p, label: nameOf(c, p) }))),
            field.file("file", c.w("Plugin .zip", "ملف ‎.zip", "Eklenti .zip dosyası"), {
              required: true,
              accept: [".zip"],
              max: FILE_MAX / (1024 * 1024),
              hint: c.w(
                `Built with bin/build-zip.sh: one folder named like the product (${Object.values(RELEASE_LAYOUT).map((x) => `${x.folder}/`).join(", ")}).`,
                `ملف يبنيه الأمر bin/build-zip.sh: مجلد واحد باسم المنتج (${Object.values(RELEASE_LAYOUT).map((x) => `${x.folder}/`).join("، ")}).`,
                `bin/build-zip.sh ile hazırlanır: ürünün adını taşıyan tek klasör (${Object.values(RELEASE_LAYOUT).map((x) => `${x.folder}/`).join(", ")}).`,
              ),
            }),
            field.text("version", c.w("Version", "رقم الإصدار", "Sürüm"), { required: true, hint: c.w("Like 0.2.0", "مثل 0.2.0", "0.2.0 gibi") }),
            field.text("requiresWp", c.w("Requires WordPress", "يتطلب WordPress", "Gereken WordPress"), { required: true }),
            field.text("requiresPhp", c.w("Requires PHP", "يتطلب PHP", "Gereken PHP"), { required: true }),
            field.text("testedWp", c.w("Tested up to", "مُختبر حتى", "Test edilen"), { required: true, hint: c.w("Like 6.8", "مثل 6.8", "6.8 gibi") }),
            field.long("changelog", c.w("Changelog", "التغييرات", "Değişiklikler"), { required: true, max: 20_000, hint: c.w("Plain text. Lines starting with “- ” become a list in the WordPress update screen.", "نص عادي. الأسطر التي تبدأ بـ \"- \" تظهر كقائمة في شاشة التحديث في WordPress.", "Düz metin. “- ” ile başlayan satırlar WordPress güncelleme ekranında listeye dönüşür.") }),
            field.switch("published", c.w("Publish now (sites get the update on their next check)", "النشر الآن (تحصل المواقع على التحديث عند فحصها التالي)", "Şimdi yayınla (siteler güncellemeyi sonraki kontrolde alır)")),
          ],
          values: { product: "yallapp", requiresWp: "6.0", requiresPhp: "7.4" },
        },
  save: { action: uploadRelease },
  remove: { action: deleteReleaseAction, data: (_c, id, form) => form.set("releaseId", id) },
  acts: {
    publish: { action: toggleReleaseAction, data: given("releaseId") },
    unpublish: { action: toggleReleaseAction, data: given("releaseId") },
  },
};

const zip = (english: string, arabic: string, turkish: string): Says => [english, arabic, turkish];
export const releaseSays: readonly Says[] = [
  zip("Choose the .zip file.", "اختر ملف ‎.zip.", ".zip dosyasını seçin."),
  zip("The file is larger than 30 MB.", "الملف أكبر من 30 ميجابايت.", "Dosya 30 MB'den büyük."),
  zip("Too many uploads this hour. Try again later.", "عمليات رفع كثيرة خلال هذه الساعة. حاول لاحقًا.", "Bu saat içinde çok fazla yükleme yapıldı. Daha sonra yeniden deneyin."),
  zip("This version already exists.", "هذا الإصدار موجود بالفعل.", "Bu sürüm zaten var."),
  zip("The file's checksum is missing. Reload the page and try again.", "تعذّر التحقق من الملف. حاول من جديد.", "Dosyanın sağlaması eksik. Yeniden deneyin."),
  zip("Upload failed. Try again.", "فشل الرفع. حاول من جديد.", "Yükleme başarısız. Yeniden deneyin."),
  zip("This upload wasn't found. Start it again.", "لم يُعثر على عملية الرفع. ابدأها من جديد.", "Bu yükleme bulunamadı. Yeniden başlatın."),
  zip("This upload took more than an hour and was stopped. Start it again.", "استغرق الرفع أكثر من ساعة فتوقف. ابدأه من جديد.", "Bu yükleme bir saatten uzun sürdüğü için durduruldu. Yeniden başlatın."),
  zip("This part doesn't belong to the upload.", "هذا الجزء لا يخص عملية الرفع.", "Bu parça yüklemeye ait değil."),
  zip("This part arrived incomplete. Try again.", "وصل جزء من الملف ناقصًا. حاول من جديد.", "Bir parça eksik geldi. Yeniden deneyin."),
  zip("The product changed during the upload. Start it again.", "تغيّر المنتج أثناء الرفع. ابدأ من جديد.", "Yükleme sırasında ürün değişti. Yeniden başlatın."),
  zip("Part {} of {} is missing. Upload the file again.", "الجزء {} من {} ناقص. ارفع الملف من جديد.", "{}. parça eksik (toplam {}). Dosyayı yeniden yükleyin."),
  zip("The file arrived with a different size. Upload it again.", "وصل الملف بحجم مختلف. ارفعه من جديد.", "Dosya farklı boyutta geldi. Yeniden yükleyin."),
  zip("The file arrived damaged (its SHA-256 doesn't match). Upload it again.", "وصل الملف تالفًا (لا يطابق SHA-256). ارفعه من جديد.", "Dosya bozuk geldi (SHA-256 uyuşmuyor). Yeniden yükleyin."),
  zip("The zip is version {}, not {}.", "إصدار الملف {} وليس {}.", "Zip dosyasının sürümü {}, {} değil."),
  zip("This isn't a .zip file.", "هذا ليس ملف ‎.zip.", "Bu bir .zip dosyası değil."),
  zip("The .zip file is incomplete or damaged.", "ملف ‎.zip ناقص أو تالف.", ".zip dosyası eksik veya bozuk."),
  zip("ZIP64 files aren't supported. Build the zip with bin/build-zip.sh.", "ملفات ZIP64 غير مدعومة. ابنِ الملف بالأمر bin/build-zip.sh.", "ZIP64 dosyaları desteklenmiyor. Zip'i bin/build-zip.sh ile oluşturun."),
  zip("The .zip file is empty.", "ملف ‎.zip فارغ.", ".zip dosyası boş."),
  zip("Encrypted .zip files aren't supported.", "ملفات ‎.zip المشفرة غير مدعومة.", "Şifreli .zip dosyaları desteklenmiyor."),
  zip("The .zip file has an unsafe path: {}", "في ملف ‎.zip مسار غير آمن: {}", ".zip dosyasında güvensiz bir yol var: {}"),
  zip("Everything in this .zip must be in one {} folder, the one this product installs into. Found: {}", "يجب أن يكون كل شيء داخل مجلد واحد هو {}، وهو المجلد الذي يُثبَّت فيه المنتج. وُجد: {}", "Bu .zip içindeki her şey tek bir {} klasöründe olmalı; ürün oraya kurulur. Bulunan: {}"),
  zip("The .zip has no {}. Is it the right product?", "لا يحتوي ملف ‎.zip على {}. هل اخترت المنتج الصحيح؟", ".zip içinde {} yok. Doğru ürün mü?"),
  zip("{} couldn't be read from the .zip.", "تعذّرت قراءة {} من ملف ‎.zip.", "{} .zip içinden okunamadı."),
  zip("{} has no Version: header.", "لا يوجد سطر Version:‎ في {}.", "{} içinde Version: başlığı yok."),
  zip("Use a version like {}.", "اكتب رقم إصدار مثل {}.", "{} gibi bir sürüm yazın."),
  zip("Describe what changed.", "اكتب ما الذي تغيّر.", "Neyin değiştiğini yazın."),
  zip("Version {} uploaded and published.", "رُفع الإصدار {} ونُشر.", "{} sürümü yüklendi ve yayınlandı."),
  zip("Version {} uploaded as a draft.", "رُفع الإصدار {} كمسودة.", "{} sürümü taslak olarak yüklendi."),
];
