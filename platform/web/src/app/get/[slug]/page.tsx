import type { CSSProperties } from "react";
import type { Metadata, Viewport } from "next";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { StoreMark } from "@/components/brand-marks";
import { Logo } from "@/components/brand";
import { PhoneFrame } from "@/components/device-frame";
import { Icon } from "@/components/icon";
import { QrCode } from "@/components/qr-code";
import { assetUrl } from "@/lib/assets";
import { COMPANY } from "@/lib/company";
import { getStore } from "@/lib/data";
import type { DownloadPageLang } from "@/lib/data/types";
import {
  deviceOf,
  downloadUrls,
  headlineSize,
  highlightIcons,
  loadDownloadPage,
  pageColors,
  pageLang,
  pageLangs,
  pageTexts,
  screenshotsFor,
  splitHighlight,
  storeFor,
  wantsPage,
  type Device,
  type StoreLinksView,
} from "@/lib/download-page/page";
import { downloadSendDeps } from "@/lib/download-page/service";
import { linkChannels } from "@/lib/download-page/send";
import { DOWNLOAD_LANG_NAMES, DOWNLOAD_WORDS, sendFormWords, type DownloadWords } from "@/lib/download-page/words";
import { accountDeletionUrl } from "@/lib/publishing/readiness";
import { downloadPageBrand } from "@/lib/agencies/address";
import { agencyAddressDomain, appUrl } from "@/lib/env";
import { localePath } from "@/i18n/paths";
import { dashboardLang } from "@/lib/i18n/customer-lang";
import { ScreenGallery } from "./gallery";
import { isRtl } from "@/lib/i18n/locales";
import { SendLinkForm } from "./send-form";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

const one = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value) ?? null;

async function load(props: Props) {
  const [{ slug }, query, list] = await Promise.all([props.params, props.searchParams, headers()]);
  const store = await getStore();
  const page = await loadDownloadPage(store, slug);
  if (!page) return null;
  // 92.9b An app of a white-labelled agency's client: its page at the agency's address, in its name. At an agency's address, only its clients' apps.
  const branded = await downloadPageBrand(store, page.app, list, agencyAddressDomain(), appUrl());
  if (!branded) return null;
  const lang = await pageLang(store, page.app, one(query.lang), list.get("accept-language"));
  return { store, page, query, list, lang, asked: one(query.lang), ...branded };
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const found = await load(props);
  if (!found) return { title: "Not found", robots: { index: false } };
  const { page, lang, asked, store, base } = found;
  const texts = pageTexts(page.app, lang);
  const urls = downloadUrls(base, page.slug);
  const langs = await pageLangs(store, page.app);
  const shots = screenshotsFor(page.app, await store.listBuildsByApp(page.app.id, 5, "app"), lang, "other");
  const icon = page.app.iconAssetId ? assetUrl(page.app.iconAssetId) : null;
  // 262.7 The headline may be the app's name itself: then the line under it says what the app is.
  const tagline = texts.headline !== texts.name ? texts.headline : texts.words;
  const title = (tagline ? `${texts.name}: ${tagline}` : texts.name).slice(0, 120);
  const description = (texts.words || texts.headline).slice(0, 300);
  const images = [...(icon ? [{ url: icon, width: 1024, height: 1024, alt: texts.name }] : []), ...(shots[0] ? [{ url: shots[0], alt: texts.name }] : [])];
  const canonical = asked ? `${urls.page}?lang=${lang}` : urls.page;
  return {
    title: { absolute: title },
    description,
    alternates: {
      canonical,
      ...(langs.length > 1 ? { languages: { ...Object.fromEntries(langs.map((l) => [l, `${urls.page}?lang=${l}`])), "x-default": urls.page } } : {}),
    },
    openGraph: { type: "website", url: canonical, siteName: texts.name, title, description, images, locale: OG_LOCALES[lang] },
    twitter: { card: "summary", title, description, ...(icon ? { images: [icon] } : {}) },
    robots: { index: true, follow: true },
    // App Store's own banner on an iPhone's Safari, when the App Store link names the app.
    ...(page.links.appStore && /\/id(\d+)/.test(page.links.appStore) ? { itunes: { appId: /\/id(\d+)/.exec(page.links.appStore)![1]! } } : {}),
  };
}

/** 262.7 The phone's bar in the app's colour, like the top of the page. */
export async function generateViewport(props: Props): Promise<Viewport> {
  const found = await load(props);
  return { themeColor: found ? pageColors(found.page.app.primaryColor).brand : "#0E0D24" };
}

type StoreId = "app_store" | "google_play";

/** The page's language as a shared link's card names it. */
const OG_LOCALES: Record<DownloadPageLang, string> = { en: "en_US", ar: "ar_EG", tr: "tr_TR", fr: "fr_FR", de: "de_DE", es: "es_ES", hi: "hi_IN", ur: "ur_PK", ru: "ru_RU", uk: "uk_UA", zh: "zh_CN", ko: "ko_KR", ja: "ja_JP" };

/**
 * The stores' own black buttons: the store's mark, a small line and its
 * name. `first`: the visitor's phone's store, first and full width on a phone.
 */
function StoreButtons({ links, words, name, first = null, dark = false }: { links: StoreLinksView; words: DownloadWords; name: string; first?: StoreId | null; dark?: boolean }) {
  const items = [
    ...(links.appStore ? [{ store: "app_store" as const, href: links.appStore, line: words.appStoreLine, title: "App Store", label: words.appStoreLabel(name) }] : []),
    ...(links.googlePlay ? [{ store: "google_play" as const, href: links.googlePlay, line: words.googlePlayLine, title: "Google Play", label: words.googlePlayLabel(name) }] : []),
  ].sort((a, b) => Number(b.store === first) - Number(a.store === first));
  return (
    <ul className="m-0 flex w-full list-none flex-wrap gap-3 p-0" data-store-buttons="">
      {items.map((item) => {
        const big = item.store === first;
        return (
          <li key={item.store} className={big ? "max-sm:basis-full" : ""}>
            <a
              href={item.href}
              target="_blank"
              rel="noopener"
              data-store-link={item.store}
              aria-label={`${item.label} ${words.newTab}`}
              className={`flex h-[58px] items-center gap-3 rounded-[14px] bg-[#0B0B0F] ps-4 pe-6 text-white no-underline transition-[background-color,translate] hover:-translate-y-px hover:bg-[#232229] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus)] ${dark ? "shadow-[inset_0_0_0_1px_rgba(255,255,255,0.3)]" : "shadow-[inset_0_0_0_1px_rgba(255,255,255,0.14),0_10px_24px_-14px_rgba(0,0,0,0.5)]"} ${big ? "max-sm:h-[64px] max-sm:w-full max-sm:justify-center" : ""}`}
            >
              <StoreMark store={item.store} size={big ? 27 : 25} />
              <span className="flex flex-col items-start gap-[3px] leading-none">
                <span className="text-[11px] font-medium opacity-80">{item.line}</span>
                <span className="text-[20px] font-semibold tracking-[-0.2px]" dir="ltr">
                  {item.title}
                </span>
              </span>
            </a>
          </li>
        );
      })}
    </ul>
  );
}

/** The app's icon with a fine edge, so a white icon still has its shape on white or on any colour. */
function AppIcon({ src, size, className = "", style }: { src: string; size: number; className?: string; style?: CSSProperties }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- the app's icon
    <img
      src={src}
      alt=""
      width={size}
      height={size}
      style={{ width: size, height: size, ...style }}
      className={`block flex-none rounded-[22.5%] bg-white shadow-[0_0_0_1px_rgba(14,13,36,0.1),0_1px_2px_rgba(0,0,0,0.08),0_12px_28px_-14px_rgba(0,0,0,0.45)] ${className}`}
    />
  );
}

/** A screenshot of the app in the phone's frame, whole: the screens are a phone's 19.5:9. */
function Phone({ src, alt, eager = false, className = "" }: { src: string; alt: string; eager?: boolean; className?: string }) {
  return (
    <PhoneFrame className={className} screenClassName="aspect-[1080/2340] bg-[#16151c]">
      {/* eslint-disable-next-line @next/next/no-img-element -- the app's own screenshots, from the store listing */}
      <img src={src} alt={alt} loading={eager ? "eager" : "lazy"} fetchPriority={eager ? "high" : undefined} decoding="async" className="absolute inset-0 block h-full w-full object-cover object-top" />
    </PhoneFrame>
  );
}

/** A section's small label: its number, a hairline and its name. */
function Label({ n, children, className = "text-[var(--brand-ink)]" }: { n: number; children: string; className?: string }) {
  return (
    <p className={`m-0 flex items-center gap-3 text-[12.5px] font-bold tracking-[0.14em] uppercase rtl:tracking-normal ${className}`}>
      <span className="tabular-nums" dir="ltr">
        {String(n).padStart(2, "0")}
      </span>
      <span aria-hidden="true" className="h-px w-10 bg-current opacity-35" />
      {children}
    </p>
  );
}

const H2 = "m-0 text-[36px] leading-[1.02] font-extrabold tracking-[-0.035em] text-balance sm:text-[52px] lg:text-[64px]";

/**
 * 262 Each app's download page (`/get/<slug>`). 262.7 A plane in the app's
 * colour with its icon, name, a large short headline, the official store
 * buttons and (on a computer) its QR code, beside its screens in large
 * phones that hang over the plane's edge; then every screen in a row that
 * snaps, the full description's highlights, and "Get the app" on a dark
 * plane (the QR code with the app's icon and "Send me the link" on a
 * computer) with the app's own links. In the visitor's language. On a phone,
 * the address goes straight to that phone's store (unless `?view=page`).
 */
export default async function DownloadPage(props: Props) {
  const found = await load(props);
  if (!found) notFound();
  const { store, page, query, list, lang, brand, base } = found;
  const { app, links, slug } = page;
  const device: Device = deviceOf(list.get("user-agent"));
  const straight = wantsPage(query.view) ? null : storeFor(device, links);
  if (straight) redirect(straight);

  const words = DOWNLOAD_WORDS[lang];
  const texts = pageTexts(app, lang);
  const urls = downloadUrls(base, slug);
  const shots = screenshotsFor(app, await store.listBuildsByApp(app.id, 5, "app"), lang, device);
  const icon = app.iconAssetId ? assetUrl(app.iconAssetId) : null;
  const langs = await pageLangs(store, app);
  const channels = linkChannels(await downloadSendDeps(store, app, new Date()));
  const colors = pageColors(app.primaryColor);
  const vars = {
    "--brand": colors.brand,
    "--brand-deep": `color-mix(in srgb, ${colors.brand} 92%, ${colors.onBrand})`,
    "--on-brand": colors.onBrand,
    "--on-brand-soft": `color-mix(in srgb, ${colors.onBrand} 80%, ${colors.brand})`,
    "--on-brand-line": `color-mix(in srgb, ${colors.onBrand} 18%, ${colors.brand})`,
    "--brand-ink": colors.brandInk,
    "--tint": colors.tint,
    "--tint-line": colors.tintLine,
    "--focus": colors.onBrand,
  } as CSSProperties;
  const view = wantsPage(query.view) ? "&view=page" : "";
  const first: StoreId | null = device === "ios" && links.appStore ? "app_store" : device === "android" && links.googlePlay ? "google_play" : null;
  const [front, back] = shots;
  const nameIsHeadline = texts.headline === texts.name;
  // 262.8 The listing's own words keep their punctuation in their own direction (an English listing on the Arabic page), aligned as the page is.
  const listingDir: CSSProperties = { textAlign: isRtl(lang) ? "right" : "left" };
  const icons = highlightIcons(texts.highlights);
  const highlights = texts.highlights.map((item, i) => ({ ...splitHighlight(item), icon: icons[i]! }));
  const privacy = app.privacyUrl && /^https?:\/\//i.test(app.privacyUrl) ? app.privacyUrl : null;
  const support = app.supportEmail && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(app.supportEmail) ? app.supportEmail : null;
  // 92.9b "Made with" the agency (its address, if it has one) for its clients' apps.
  const yallapp = brand ? (brand.address ? `https://${brand.address}` : null) : `${COMPANY.website}${localePath(dashboardLang(lang), "/")}`.replace(/\/$/, "");
  const [madeBefore, madeAfter] = words.madeWithAround;
  // The sections' numbers follow the ones the page shows.
  const gallery = shots.length > 1;
  // Without the row of screens, the next section makes room for the phone that hangs over the band.
  const hang = Boolean(front) && !gallery;
  const numbers = { screens: 1, highlights: gallery ? 2 : 1, download: 1 + Number(gallery) + Number(highlights.length > 0) };

  return (
    <main lang={lang} dir={isRtl(lang) ? "rtl" : "ltr"} data-download-page={slug} className="min-h-screen overflow-x-clip bg-white text-midnight" style={vars}>
      <section className="relative bg-[var(--brand)] text-[var(--on-brand)]" aria-labelledby="h-app" data-hero="">
        <header className="mx-auto flex w-full max-w-[1200px] items-center justify-between gap-4 border-b border-[var(--on-brand-line)] px-4 py-4 sm:px-8 sm:py-5 lg:border-0">
          <span className="flex min-w-0 items-center gap-2.5">
            {icon ? <AppIcon src={icon} size={30} className="!shadow-[0_0_0_1px_rgba(14,13,36,0.1)]" /> : null}
            <span className="truncate text-[15px] font-bold tracking-[-0.1px]">{texts.name}</span>
          </span>
          {langs.length > 1 ? (
            <nav aria-label={words.languages} className="flex shrink-0 items-center gap-0.5 text-[13px]">
              {langs.map((l: DownloadPageLang) => (
                <a
                  key={l}
                  href={`?lang=${l}${view}`}
                  hrefLang={l}
                  lang={l}
                  aria-current={l === lang ? "true" : undefined}
                  className={`rounded-full px-2.5 py-1 no-underline transition-colors hover:text-[var(--on-brand)] ${l === lang ? "bg-[var(--on-brand-line)] font-semibold text-[var(--on-brand)]" : "text-[var(--on-brand-soft)]"}`}
                >
                  {DOWNLOAD_LANG_NAMES[l]}
                </a>
              ))}
            </nav>
          ) : null}
        </header>

        <div className={`dl-hero mx-auto grid w-full max-w-[1200px] gap-14 px-4 pt-10 sm:px-8 sm:pt-14 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center lg:gap-12 lg:pt-12 ${front ? "" : "pb-16 sm:pb-20 lg:pb-24"}`}>
          <div className={`flex min-w-0 flex-col items-start ${front ? "lg:pb-[calc(var(--dl-hang)+40px)]" : ""}`}>
            <div className="dl-rise flex min-w-0 items-center gap-4" style={{ "--d": "0ms" } as CSSProperties}>
              {icon ? <AppIcon src={icon} size={72} className="max-sm:!h-16 max-sm:!w-16" /> : null}
              {nameIsHeadline ? null : (
                <p className="m-0 min-w-0 text-[20px] font-bold tracking-[-0.3px] sm:text-[22px]" id="h-app-name">
                  {texts.name}
                </p>
              )}
            </div>
            <h1 id="h-app" className={`dl-rise m-0 mt-8 font-extrabold text-balance sm:mt-10 ${headlineSize(texts.headline)}`} style={{ "--d": "80ms" } as CSSProperties}>
              {texts.headline}
            </h1>
            {texts.words ? (
              <p className="dl-rise m-0 mt-6 max-w-[34rem] text-[18px] leading-[1.55] text-pretty text-[var(--on-brand-soft)] sm:text-[21px]" style={{ "--d": "160ms", ...listingDir } as CSSProperties} dir="auto">
                {texts.words}
              </p>
            ) : null}
            <div className="dl-rise mt-10 w-full" style={{ "--d": "240ms" } as CSSProperties}>
              <StoreButtons links={links} words={words} name={texts.name} first={first} />
            </div>
            {/* On a computer: the phone's camera opens the right store. */}
            <div className="dl-rise mt-12 hidden items-center gap-5 rounded-[20px] bg-white p-2.5 pe-7 text-midnight shadow-[0_1px_2px_rgba(0,0,0,0.08),0_18px_40px_-22px_rgba(0,0,0,0.5)] lg:inline-flex" style={{ "--d": "320ms" } as CSSProperties}>
              <QrCode value={urls.open} label={words.qrLabel(texts.name)} size={104} logo={icon} className="rounded-[12px]" />
              <span className="flex max-w-[17rem] flex-col gap-1">
                <span className="flex items-center gap-1.5 text-[15px] leading-snug font-semibold">
                  <Icon name="qr_code_scanner" size={18} className="text-[var(--brand-ink)]" />
                  {words.scanHint}
                </span>
                <span className="text-[13.5px] leading-snug text-muted">{words.scanHintText}</span>
              </span>
            </div>
          </div>

          {front ? (
            <div className={`dl-stage relative z-10 mx-auto -mb-[var(--dl-hang)] ${back ? "dl-stage-two" : ""}`} data-hero-phones="">
              {/* A solid arch in the app's deeper colour, standing on the plane's edge behind the phones. */}
              <span aria-hidden="true" className="dl-arch absolute bg-[var(--brand-deep)]" />
              {back ? (
                <div className="dl-back dl-phone dl-rise absolute" style={{ "--d": "260ms" } as CSSProperties}>
                  <Phone src={back} alt={words.screenshot(2, shots.length)} className="w-full" />
                </div>
              ) : null}
              <div className="dl-front dl-phone dl-rise relative" style={{ "--d": "140ms" } as CSSProperties}>
                <Phone src={front} alt={words.screenshot(1, shots.length)} eager className="w-full" />
              </div>
            </div>
          ) : (
            // No screens yet: the icon, large, on quiet squares of the app's colour.
            <div aria-hidden="true" className="dl-rise relative hidden h-[420px] w-[420px] items-center justify-center lg:flex xl:h-[460px] xl:w-[460px]" style={{ "--d": "140ms" } as CSSProperties}>
              <span className="absolute inset-0 rounded-[28%] bg-[var(--brand-deep)]" />
              <span className="absolute inset-[68px] rounded-[28%] border border-[var(--on-brand-line)]" />
              {icon ? (
                <AppIcon src={icon} size={196} className="relative !shadow-[0_0_0_1px_rgba(14,13,36,0.1),0_2px_4px_rgba(0,0,0,0.12),0_40px_70px_-30px_rgba(0,0,0,0.6)]" />
              ) : (
                <span className="relative flex h-[196px] w-[196px] items-center justify-center rounded-[22.5%] bg-[var(--on-brand)] text-[96px] font-extrabold text-[var(--brand)]">{[...texts.name][0]}</span>
              )}
            </div>
          )}
        </div>
      </section>

      {gallery ? (
        <section className="bg-sand pt-[calc(var(--dl-hang)+56px)] pb-16 lg:pt-28 lg:pb-24" aria-labelledby="h-screens" data-screens="">
          <ScreenGallery
            heading={
              <div className="flex max-w-[40rem] flex-col gap-5">
                <Label n={numbers.screens}>{words.labels.screens}</Label>
                <h2 id="h-screens" className={H2}>
                  {words.inside}
                </h2>
              </div>
            }
            label={words.screenshots(texts.name)}
            previous={words.previous}
            next={words.next}
          >
            {shots.map((src, i) => (
              <li key={src} className="w-[min(64vw,250px)] flex-none sm:w-[280px] lg:w-[318px]">
                <Phone src={src} alt={words.screenshot(i + 1, shots.length)} className="dl-shot w-full" />
              </li>
            ))}
          </ScreenGallery>
        </section>
      ) : null}

      {highlights.length ? (
        <section className={`mx-auto w-full max-w-[1200px] px-4 py-20 sm:px-8 lg:py-32 ${hang ? "pt-[calc(var(--dl-hang)+64px)] lg:pt-[calc(var(--dl-hang)+40px)]" : ""}`} aria-labelledby="h-highlights" data-highlights="">
          <div className="flex max-w-[44rem] flex-col gap-5">
            <Label n={numbers.highlights}>{words.labels.highlights}</Label>
            <h2 id="h-highlights" className={H2}>
              {words.highlights(texts.name)}
            </h2>
          </div>
          <ul className={`m-0 mt-12 grid list-none gap-x-10 p-0 sm:grid-cols-2 lg:mt-16 lg:gap-x-12 ${highlights.length === 4 ? "" : "lg:grid-cols-3"}`}>
            {highlights.map((item) => (
              <li key={item.title} className="flex flex-row gap-5 border-t border-line pt-6 pb-8 sm:flex-col sm:pt-7 sm:pb-10 lg:pb-14">
                <span className="flex h-12 w-12 flex-none items-center justify-center rounded-[14px] bg-[var(--tint)] text-[var(--brand-ink)]">
                  <Icon name={item.icon} size={26} />
                </span>
                <div className="flex min-w-0 flex-col gap-2 max-sm:pt-2.5">
                  <h3 className="m-0 text-[19px] leading-[1.3] font-semibold tracking-[-0.3px] text-balance text-midnight sm:text-[22px]" dir="auto" style={listingDir}>
                    {item.title}
                  </h3>
                  {item.text ? (
                    <p className="m-0 text-[15.5px] leading-relaxed text-ink-4" dir="auto" style={listingDir}>
                      {item.text}
                    </p>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <div className="bg-[#0E0D24] text-white" data-dark="">
        <section aria-labelledby="h-get" id="get" data-get="">
          <div className={`mx-auto grid w-full max-w-[1200px] gap-12 px-4 py-20 sm:px-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-center lg:gap-16 lg:py-32 ${hang && !highlights.length ? "pt-[calc(var(--dl-hang)+64px)] lg:pt-[calc(var(--dl-hang)+72px)]" : ""}`}>
            <div className="flex min-w-0 flex-col items-start gap-7">
              <Label n={numbers.download} className="text-night-text">
                {words.labels.download}
              </Label>
              {icon ? <AppIcon src={icon} size={80} className="max-sm:!h-16 max-sm:!w-16" /> : null}
              <h2 id="h-get" className={`${H2} text-white`}>
                {words.getTitle(texts.name)}
              </h2>
              <p className="m-0 hidden max-w-[30rem] text-[18px] leading-[1.6] text-night-text lg:block">{words.getText}</p>
              <div className="mt-1 w-full">
                <StoreButtons links={links} words={words} name={texts.name} first={first} dark />
              </div>
            </div>
            {/* On a computer: scan the code with the phone, or have the link sent to it. */}
            <div className="hidden min-w-0 flex-col overflow-hidden rounded-[28px] bg-white text-midnight shadow-[0_40px_80px_-40px_rgba(0,0,0,0.6)] lg:flex" aria-label={words.sendTitle}>
              <div className="flex items-center gap-7 p-8">
                <span className="flex-none rounded-[20px] p-1 shadow-[0_0_0_1px_var(--color-line-soft)]">
                  <QrCode value={urls.open} label={words.qrLabel(texts.name)} size={168} logo={icon} className="rounded-[16px]" />
                </span>
                <div className="flex flex-col gap-2">
                  <h3 className="m-0 text-[21px] font-bold tracking-[-0.3px]">{words.scanTitle}</h3>
                  <p className="m-0 text-[15px] leading-relaxed text-ink-4">{words.scanText}</p>
                </div>
              </div>
              {channels.whatsapp || channels.email ? (
                <div className="flex flex-col gap-3 border-t border-line-soft bg-sand p-8">
                  <h3 className="m-0 text-[19px] font-bold tracking-[-0.2px]">{words.sendTitle}</h3>
                  <SendLinkForm slug={slug} lang={lang} whatsapp={channels.whatsapp} words={{ ...sendFormWords(words) }} />
                </div>
              ) : null}
            </div>
          </div>
        </section>

        <footer className="border-t border-white/10">
          <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-6 px-4 py-8 sm:px-8 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-8">
              <span className="flex min-w-0 items-center gap-2.5">
                {icon ? <AppIcon src={icon} size={28} className="!shadow-none" /> : null}
                <span className="truncate text-[15px] font-bold text-white">{texts.name}</span>
              </span>
              <nav aria-label={texts.name} className="flex flex-wrap gap-x-6 gap-y-2 text-[14px]">
                {privacy ? (
                  <a href={privacy} target="_blank" rel="noopener" className="text-night-text no-underline hover:text-white" data-footer-link="privacy">
                    {words.privacyPolicy}
                  </a>
                ) : null}
                {support ? (
                  <a href={`mailto:${support}`} className="text-night-text no-underline hover:text-white" data-footer-link="support">
                    {words.support}
                  </a>
                ) : null}
                <a href={accountDeletionUrl(appUrl(), app.id)} className="text-night-text no-underline hover:text-white" data-footer-link="delete-account">
                  {words.deleteAccount}
                </a>
              </nav>
            </div>
            <a href={yallapp ?? undefined} className="flex items-center gap-2 self-start text-[13px] text-night-muted no-underline hover:text-white lg:self-auto" data-made-with={brand ? "agency" : ""}>
              {madeBefore ? <span>{madeBefore}</span> : null}
              {brand ? (
                <span className="font-semibold text-night-text">{brand.name}</span>
              ) : (
                <span dir="ltr" className="flex">
                  <Logo height={16} alt="Yallapp" reversed quiet />
                </span>
              )}
              {madeAfter ? <span>{madeAfter}</span> : null}
            </a>
          </div>
        </footer>
      </div>
    </main>
  );
}
