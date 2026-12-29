import { offeredMoreLangs } from "@/lib/i18n/offered";
import { CopyButton } from "@/components/copy-button";
import { Icon } from "@/components/icon";
import { QrCode } from "@/components/qr-code";
import { KitCallout, KitSection } from "@/components/studio-page";
import type { DashboardText } from "@/lib/dashboard-lang";
import type { DataStore } from "@/lib/data/store";
import type { App, DownloadPageLang, PublishingRequest } from "@/lib/data/types";
import { badgeSize, embedSnippet } from "@/lib/download-page/badge";
import { downloadUrls, HEADLINE_MAX, pageOpen, pageTexts, WORDS_MAX } from "@/lib/download-page/page";
import { ensureDownloadSlug } from "@/lib/download-page/slug";
import { DOWNLOAD_LANGS } from "@/lib/download-page/words";
import { appBrand, publicBase } from "@/lib/agencies/brand";
import { appUrl } from "@/lib/env";
import { storeLinks } from "@/lib/links/fallback";
import { DownloadTextsForm } from "./download-page-form";

type Texts = Record<DownloadPageLang, { headline: string; words: string }>;

/**
 * 262 On Publishing, every plan: the app's download page (`/get/<slug>`).
 * Its link with Copy and Open (the page itself, even on a phone), its QR
 * code to download, the owner's own headline and words, and the badge's
 * HTML for their website. Before the app is live on a store it says the
 * page opens then; the address, QR code and badge are ready already.
 */
export async function DownloadPageSection({ store, app, request, text, name }: { store: DataStore; app: App; request: PublishingRequest | null; text: DashboardText; name: string }) {
  const { t, lang } = text;
  if (app.demo || app.movedAt) {
    return (
      <KitSection titleId="h-download-page" title={t("downloadPage.title")}>
        <p className="m-0 text-sm text-(--sp-muted)">{t("downloadPage.demo")}</p>
      </KitSection>
    );
  }
  const slug = await ensureDownloadSlug(store, app, new Date());
  if (!slug) {
    return (
      <KitSection titleId="h-download-page" title={t("downloadPage.title")}>
        <p className="m-0 text-sm text-(--sp-muted)">{t("downloadPage.noAddress")}</p>
      </KitSection>
    );
  }
  const links = storeLinks(app, request);
  const open = pageOpen(app, links);
  // 92.9b A white-labelled agency's client: the page at the agency's address.
  const urls = downloadUrls(publicBase(await appBrand(store, app), appUrl()), slug);
  const copy = { label: t("common.copy"), copiedLabel: t("common.copied") };
  const badgeLang: DownloadPageLang = (DOWNLOAD_LANGS as readonly string[]).includes(lang) ? (lang as DownloadPageLang) : "en";
  const badgeQuery = badgeLang === "en" ? "" : `?lang=${badgeLang}`;
  const snippet = embedSnippet({ pageUrl: urls.page, badgeUrl: urls.badge, name, lang: badgeLang, links });
  const size = badgeSize(name, badgeLang, links);
  const current = Object.fromEntries(DOWNLOAD_LANGS.map((l) => [l, { headline: app.downloadPage?.texts?.[l]?.headline ?? "", words: app.downloadPage?.texts?.[l]?.words ?? "" }])) as Texts;
  const listing = Object.fromEntries(
    DOWNLOAD_LANGS.map((l) => {
      const own = pageTexts({ ...app, downloadPage: null }, l);
      return [l, { headline: own.headline, words: own.words }];
    }),
  ) as Texts;
  const local = `/get/${slug}`;
  const pill = "inline-flex h-10 items-center gap-1.5 rounded-lg border border-(--sp-line) bg-white px-3.5 text-sm font-semibold text-(--sp-ink) no-underline hover:border-(--sp-ink)";

  return (
    <KitSection titleId="h-download-page" title={t("downloadPage.title")} description={t("downloadPage.intro", { app: name })}>
      <div className="flex flex-col gap-4" data-testid="download-page">
        {open ? null : (
          <KitCallout icon="schedule" role="status">
            {t("downloadPage.notLive", { app: name })}
          </KitCallout>
        )}
        <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_auto]">
          <div className="flex min-w-0 flex-col gap-2 rounded-xl border border-(--sp-line) p-3.5">
            <span className="flex items-center gap-2 text-sm font-bold text-(--sp-ink)">
              <Icon name="link" size={18} />
              {t("downloadPage.link")}
            </span>
            <span className="flex flex-wrap items-center gap-2">
              <code className="min-w-0 flex-1 rounded-lg bg-(--sp-soft) px-3 py-2 font-mono text-[13px] break-all text-(--sp-ink)" dir="ltr" data-testid="download-page-url">
                {urls.page}
              </code>
              <CopyButton value={urls.page} {...copy} />
              {open ? (
                <a href={`${local}?view=page`} target="_blank" rel="noopener" className={pill}>
                  <Icon name="open_in_new" size={18} />
                  {t("downloadPage.open")}
                </a>
              ) : null}
            </span>
            {open ? <span className="text-[13px] leading-relaxed text-(--sp-muted)">{t("downloadPage.linkHint")}</span> : null}
          </div>
          <div className="flex min-w-0 items-center gap-3.5 rounded-xl border border-(--sp-line) p-3.5 lg:max-w-md">
            <QrCode value={urls.open} label={t("downloadPage.qrAlt", { app: name })} size={112} />
            <span className="flex min-w-0 flex-col gap-2">
              <span className="flex items-center gap-2 text-sm font-bold text-(--sp-ink)">
                <Icon name="qr_code_2" size={18} />
                {t("downloadPage.qr")}
              </span>
              <span className="text-[13px] leading-relaxed text-(--sp-muted)">{t("downloadPage.qrHint")}</span>
              <span className="flex flex-wrap gap-2">
                <a href={`${local}/qr.png`} download={`${slug}-qr.png`} className={pill}>
                  <Icon name="download" size={18} />
                  {t("downloadPage.png")}
                </a>
                <a href={`${local}/qr.svg`} download={`${slug}-qr.svg`} className={pill}>
                  <Icon name="download" size={18} />
                  {t("downloadPage.svg")}
                </a>
              </span>
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-3">
          <h3 className="m-0 text-[15px] font-bold text-(--sp-ink)">{t("downloadPage.textsTitle")}</h3>
          <p className="m-0 text-[13.5px] leading-relaxed text-(--sp-muted)">{t("downloadPage.textsIntro")}</p>
          <DownloadTextsForm current={current} listing={listing} languages={await offeredMoreLangs(store, app.id)} headlineMax={HEADLINE_MAX} wordsMax={WORDS_MAX} />
        </div>

        <div className="flex flex-col gap-3">
          <h3 className="m-0 text-[15px] font-bold text-(--sp-ink)">{t("downloadPage.embedTitle")}</h3>
          <p className="m-0 text-[13.5px] leading-relaxed text-(--sp-muted)">{t("downloadPage.embedIntro")}</p>
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-[13px] font-semibold text-(--sp-muted)">{t("downloadPage.embedPreview")}</span>
            {/* eslint-disable-next-line @next/next/no-img-element -- the badge as the owner's website shows it */}
            <img src={`${local}/badge.svg${badgeQuery}`} alt="" width={size.width} height={size.height} className="max-w-full" />
          </div>
          <div className="flex flex-wrap items-start gap-2">
            <code className="min-w-0 flex-1 rounded-lg bg-(--sp-soft) px-3 py-2 font-mono text-[12.5px] leading-relaxed break-all text-(--sp-ink)" dir="ltr" data-testid="download-page-embed">
              {snippet}
            </code>
            <CopyButton value={snippet} {...copy} />
          </div>
        </div>
      </div>
    </KitSection>
  );
}
