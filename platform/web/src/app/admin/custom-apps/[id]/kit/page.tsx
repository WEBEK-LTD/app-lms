import type { Metadata } from "next";
import Link from "@/app/admin/link";
import { notFound } from "next/navigation";
import { Icon } from "@/components/icon";
import { ReadOnly } from "@/components/read-only";
import { getDashT, type DashKey } from "@/i18n/dashboard";
import { can } from "@/lib/admin/permissions";
import { requireAdmin } from "@/lib/auth/session";
import { customAppKit } from "@/lib/custom-apps";
import { KIT_ART, KIT_DRAFT_FIELDS, KIT_LANGS, KIT_MANUAL_FIELDS, KIT_SHOT_SIZES, KIT_TEXT_FIELDS, KIT_TEXT_LIMITS, KIT_URL_FIELDS, kitShots, type KitLang } from "@/lib/custom-apps/kit";
import { getStore } from "@/lib/data";
import { DownloadAll, KitImage, KitTextsForm, type KitGroup } from "./kit-forms";
import { AdminTitle } from "@/app/admin/title";

export const metadata: Metadata = { title: "Store kit · Custom apps" };
export const dynamic = "force-dynamic";

const t = getDashT("en");
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const SIZE_LABEL = { "iphone-6.9": "customApps.sizeIphone69", "iphone-6.5": "customApps.sizeIphone65", "android-phone": "customApps.sizeAndroid" } as const satisfies Record<string, DashKey>;
const LANG_LABEL = { en: "customApps.langEn", ar: "customApps.langAr" } as const satisfies Record<KitLang, DashKey>;

/** A file name for an image, for downloads and the zip (store/art/… as in the repository). */
function fileOf(key: string, url: string): string {
  const ext = /\.jpe?g($|\?)/i.test(url) ? "jpg" : "png";
  if (key === "featureGraphic") return `google-play-feature-graphic-1024x500.${ext}`;
  if (key === "iosIcon") return `app-store-icon-1024.${ext}`;
  if (key === "playIcon") return `google-play-icon-512.${ext}`;
  return `${key.replace(/^shot\//, "screenshots/")}.${ext}`;
}

/**
 * 255 Admin › Custom apps › Store kit: a custom app's screenshots of every
 * size and language, its icons and feature graphic, listing texts in English
 * and Arabic, links and drafts, each to copy or download; the team replaces
 * any image or edits any text. The repository's kit is the default.
 */
export default async function CustomAppKitPage({ params }: PageProps<"/admin/custom-apps/[id]/kit">) {
  const { adminRole } = await requireAdmin();
  const editable = can(adminRole, "custom_apps.manage");
  const store = await getStore();
  const customApp = await store.getCustomApp((await params).id);
  if (!customApp) notFound();
  const kit = customAppKit(customApp);
  const replaced = new Set(Object.keys(customApp.kit?.images ?? {}));
  const imageText = { download: t("customApps.download"), replace: t("customApps.replace"), replaced: t("customApps.replaced"), backToOriginal: t("customApps.backToOriginal") };
  const allFiles = Object.entries(kit.images).map(([key, url]) => ({ url, name: fileOf(key, url) }));

  const groups: KitGroup[] = [
    ...KIT_LANGS.map((lang) => ({
      id: `texts-${lang}`,
      title: `${t("customApps.kitTexts")} · ${t(LANG_LABEL[lang])}`,
      fields: KIT_TEXT_FIELDS.map((field) => ({
        name: `text.${lang}.${field}`,
        label: t(`customApps.field${cap(field)}` as DashKey),
        value: kit.texts[lang][field],
        limit: KIT_TEXT_LIMITS[field],
        note: KIT_MANUAL_FIELDS.includes(field) ? t("customApps.pasteInAppStoreConnect") : undefined,
        long: field === "fullDescription",
        dir: lang === "ar" ? ("rtl" as const) : ("ltr" as const),
      })),
    })),
    {
      id: "links",
      title: t("customApps.kitLinks"),
      fields: KIT_URL_FIELDS.map((field) => ({ name: `url.${field}`, label: t(`customApps.url${cap(field)}` as DashKey), value: kit.urls[field], dir: "ltr" as const })),
    },
    {
      id: "drafts",
      title: t("customApps.kitDrafts"),
      fields: KIT_DRAFT_FIELDS.map((field) => ({ name: `draft.${field}`, label: t(`customApps.draft${cap(field)}` as DashKey), value: kit.drafts[field], long: true })),
    },
  ];

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex max-w-[760px] flex-col gap-1.5">
          <Link href="/admin/custom-apps" className="inline-flex items-center gap-1 text-sm">
            <Icon name="arrow_back" size={16} />
            {t("customApps.title")}
          </Link>
          <AdminTitle>
            {t("customApps.storeKit")} · {customApp.name}
          </AdminTitle>
          <span className="text-[15px] text-muted">{t("customApps.storeKitLine")}</span>
        </div>
        <DownloadAll files={allFiles} zipName={`${customApp.slug}-store-kit.zip`} text={{ downloadAll: t("customApps.downloadAll"), zipping: t("customApps.zipping") }} />
      </div>

      <ReadOnly when={!editable} what="change the store kit">
        <section aria-labelledby="h-art" className="flex flex-col gap-3 rounded-2xl border border-line bg-white p-5 sm:p-6">
          <h2 id="h-art" className="m-0 text-[19px] font-bold">
            {t("customApps.kitImages")}
          </h2>
          <div className="flex flex-wrap gap-4">
            {KIT_ART.filter((key) => kit.images[key]).map((key) => (
              <KitImage key={key} customAppId={customApp.id} imageKey={key} url={kit.images[key]!} label={t(`customApps.${key}` as DashKey)} fileName={fileOf(key, kit.images[key]!)} replaced={replaced.has(key)} text={imageText} />
            ))}
          </div>
        </section>

        <section aria-labelledby="h-shots" className="flex flex-col gap-4 rounded-2xl border border-line bg-white p-5 sm:p-6">
          <h2 id="h-shots" className="m-0 text-[19px] font-bold">
            {t("customApps.kitShots")}
          </h2>
          {KIT_SHOT_SIZES.flatMap((size) =>
            KIT_LANGS.map((lang) => {
              const shots = kitShots(kit, size, lang);
              if (!shots.length) return null;
              const title = `${t(SIZE_LABEL[size])} · ${t(LANG_LABEL[lang])}`;
              return (
                <div key={`${size}-${lang}`} className="flex flex-col gap-2" data-kit-gallery={`${size}/${lang}`}>
                  <h3 className="m-0 text-base font-bold">{title}</h3>
                  <div className="flex gap-4 overflow-x-auto pb-2">
                    {shots.map((shot) => (
                      <KitImage
                        key={shot.key}
                        customAppId={customApp.id}
                        imageKey={shot.key}
                        url={shot.url}
                        label={shot.key.split("/").pop()!}
                        fileName={fileOf(shot.key, shot.url).split("/").join("-")}
                        replaced={replaced.has(shot.key)}
                        text={imageText}
                      />
                    ))}
                  </div>
                </div>
              );
            }),
          )}
        </section>

        <KitTextsForm customAppId={customApp.id} groups={groups} text={{ save: t("customApps.saveKit"), copy: t("customApps.copy"), copied: t("customApps.copied") }} />
      </ReadOnly>
    </>
  );
}
