import type { CSSProperties } from "react";
import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { StoreMark } from "@/components/brand-marks";
import { QrCode } from "@/components/qr-code";
import { readableOn } from "@/lib/app/setup";
import { assetUrl } from "@/lib/assets";
import { COMPANY } from "@/lib/company";
import { getStore } from "@/lib/data";
import type { DownloadPageLang } from "@/lib/data/types";
import { deviceOf, downloadUrls, loadDownloadPage, pageLang, pageLangs, pageTexts, screenshotsFor, storeFor, wantsPage, type Device, type StoreLinksView } from "@/lib/download-page/page";
import { downloadSendDeps } from "@/lib/download-page/service";
import { linkChannels } from "@/lib/download-page/send";
import { DOWNLOAD_LANG_NAMES, DOWNLOAD_WORDS, type DownloadWords } from "@/lib/download-page/words";
import { appUrl } from "@/lib/env";
import { localePath } from "@/i18n/paths";
import { SendLinkForm } from "./send-form";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

const one = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value) ?? null;

async function load(props: Props) {
  const [{ slug }, query, list] = await Promise.all([props.params, props.searchParams, headers()]);
  const store = await getStore();
  const page = await loadDownloadPage(store, slug);
  if (!page) return null;
  const lang = await pageLang(store, page.app, one(query.lang), list.get("accept-language"));
  return { store, page, query, list, lang, asked: one(query.lang) };
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const found = await load(props);
  if (!found) return { title: "Not found", robots: { index: false } };
  const { page, lang, asked, store } = found;
  const texts = pageTexts(page.app, lang);
  const urls = downloadUrls(appUrl(), page.slug);
  const langs = await pageLangs(store, page.app);
  const shots = screenshotsFor(page.app, await store.listBuildsByApp(page.app.id, 5, "app"), lang, "other");
  const icon = page.app.iconAssetId ? assetUrl(page.app.iconAssetId) : null;
  const title = `${texts.name}: ${texts.headline}`.slice(0, 120);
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
    openGraph: { type: "website", url: canonical, siteName: texts.name, title, description, images, locale: { en: "en_US", ar: "ar_EG", tr: "tr_TR" }[lang] },
    twitter: { card: "summary", title, description, ...(icon ? { images: [icon] } : {}) },
    robots: { index: true, follow: true },
    // App Store's own banner on an iPhone's Safari, when the App Store link names the app.
    ...(page.links.appStore && /\/id(\d+)/.test(page.links.appStore) ? { itunes: { appId: /\/id(\d+)/.exec(page.links.appStore)![1]! } } : {}),
  };
}

/** The app's colour toward white (t 0..1), for the page's soft surfaces. */
function tint(hex: string, t: number): string {
  const n = Number.parseInt(hex.slice(1), 16);
  const mix = (shift: number) => Math.round(((n >> shift) & 255) * (1 - t) + 255 * t);
  return `rgb(${mix(16)} ${mix(8)} ${mix(0)})`;
}

/** The stores' own black buttons: the store's mark, a small line and its name. */
function StoreButtons({ links, words, name, size = "lg" }: { links: StoreLinksView; words: DownloadWords; name: string; size?: "lg" | "md" }) {
  const items = [
    ...(links.appStore ? [{ store: "app_store" as const, href: links.appStore, line: words.appStoreLine, title: "App Store", label: words.appStoreLabel(name) }] : []),
    ...(links.googlePlay ? [{ store: "google_play" as const, href: links.googlePlay, line: words.googlePlayLine, title: "Google Play", label: words.googlePlayLabel(name) }] : []),
  ];
  // The large ones are the medium ones on a phone, so both fit side by side.
  const box = size === "lg" ? "h-[52px] gap-2.5 rounded-[13px] ps-3.5 pe-5 sm:h-[58px] sm:gap-3 sm:rounded-[14px] sm:ps-4 sm:pe-6" : "h-[52px] gap-2.5 rounded-[13px] ps-3.5 pe-5";
  return (
    <ul className="m-0 flex list-none flex-wrap gap-3 p-0" data-store-buttons="">
      {items.map((item) => (
        <li key={item.store}>
          <a
            href={item.href}
            target="_blank"
            rel="noopener"
            data-store-link={item.store}
            aria-label={`${item.label} ${words.newTab}`}
            className={`flex items-center bg-[#0B0B0F] text-white no-underline transition-colors hover:bg-[#26252e] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand)] ${box}`}
          >
            <StoreMark store={item.store} size={size === "lg" ? 24 : 22} />
            <span className="flex flex-col items-start gap-[3px] leading-none">
              <span className="text-[11px] font-medium opacity-80">{item.line}</span>
              <span className="text-[19px] font-semibold tracking-[-0.2px]" dir="ltr">
                {item.title}
              </span>
            </span>
          </a>
        </li>
      ))}
    </ul>
  );
}

/** A screenshot in a phone's frame. */
function Phone({ src, alt, className = "", eager = false }: { src: string; alt: string; className?: string; eager?: boolean }) {
  return (
    <div className={`rounded-[2.4rem] bg-[#0B0B0F] p-[0.5rem] shadow-[0_30px_60px_-34px_rgba(11,11,15,0.6)] ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element -- the app's own screenshots, from the store listing */}
      <img src={src} alt={alt} loading={eager ? "eager" : "lazy"} decoding="async" className="block aspect-[1080/2340] w-full rounded-[1.95rem] bg-[#16151c] object-cover object-top" />
    </div>
  );
}

/** The phones on the app's colour: up to three screens, the first in front. */
function Showcase({ shots, name, words, icon }: { shots: string[]; name: string; words: DownloadWords; icon: string | null }) {
  const [first, second, third] = shots;
  return (
    <div className="relative isolate flex min-h-[420px] items-center justify-center overflow-hidden rounded-[32px] bg-[var(--brand)] px-6 py-10 sm:min-h-[560px] sm:rounded-[40px] lg:min-h-[640px]" data-showcase="">
      {first ? (
        <div className="relative flex w-full max-w-[520px] items-center justify-center">
          {second ? <Phone src={second} alt={words.screenshot(2, shots.length)} className="absolute start-[2%] top-1/2 w-[34%] -translate-y-[46%] opacity-95 max-sm:hidden" /> : null}
          {third ? <Phone src={third} alt={words.screenshot(3, shots.length)} className="absolute end-[2%] top-1/2 w-[34%] -translate-y-[54%] opacity-95 max-sm:hidden" /> : null}
          <Phone src={first} alt={words.screenshot(1, shots.length)} eager className="relative z-10 w-[58%] max-w-[260px] sm:w-[44%]" />
        </div>
      ) : icon ? (
        // eslint-disable-next-line @next/next/no-img-element -- the app's icon
        <img src={icon} alt="" width={180} height={180} className="h-[180px] w-[180px] rounded-[42px] shadow-[0_30px_60px_-34px_rgba(11,11,15,0.6)]" />
      ) : (
        <span className="text-[44px] font-extrabold text-[var(--on-brand)]">{name}</span>
      )}
    </div>
  );
}

/**
 * 262 Each app's download page (`/get/<slug>`): the app's icon, name,
 * headline and words, real screens of the app in phone frames, the official
 * store buttons of the stores it's live on, the QR code and "Send me the
 * link" for a computer; in the app's colours and the visitor's language.
 * On a phone, the address goes straight to that phone's store (unless
 * `?view=page`, the owner's preview).
 */
export default async function DownloadPage(props: Props) {
  const found = await load(props);
  if (!found) notFound();
  const { store, page, query, list, lang } = found;
  const { app, links, slug } = page;
  const device: Device = deviceOf(list.get("user-agent"));
  const straight = wantsPage(query.view) ? null : storeFor(device, links);
  if (straight) redirect(straight);

  const words = DOWNLOAD_WORDS[lang];
  const texts = pageTexts(app, lang);
  const urls = downloadUrls(appUrl(), slug);
  const shots = screenshotsFor(app, await store.listBuildsByApp(app.id, 5, "app"), lang, device);
  const icon = app.iconAssetId ? assetUrl(app.iconAssetId) : null;
  const langs = await pageLangs(store, app);
  const channels = linkChannels(await downloadSendDeps(store, app, new Date()));
  const brand = /^#[0-9a-f]{6}$/i.test(app.primaryColor) ? app.primaryColor : "#0E0D24";
  const onBrand = readableOn(brand);
  // The app's colour for words on white, when it reads there (a dark enough colour); else the ink.
  const brandInk = onBrand.toUpperCase() === "#FFFFFF" ? brand : "#14121F";
  const vars = { "--brand": brand, "--on-brand": onBrand, "--brand-ink": brandInk, "--tint": tint(brand, 0.94), "--tint-line": tint(brand, 0.86) } as CSSProperties;
  const view = wantsPage(query.view) ? "&view=page" : "";
  const gallery = shots.length > 3 ? shots : [];
  // A phone's showcase has room for one screen: the others under it.
  const phoneMore = gallery.length ? [] : shots.slice(1);
  const stores = [links.appStore ? "App Store" : null, links.googlePlay ? "Google Play" : null].filter(Boolean).join(words.and);

  return (
    <main lang={lang} dir={lang === "ar" ? "rtl" : "ltr"} data-download-page={slug} className="min-h-screen bg-white text-[#14121F]" style={vars}>
      <header className="mx-auto flex w-full max-w-[1200px] items-center justify-between gap-4 px-4 py-5 sm:px-8">
        <span className="flex min-w-0 items-center gap-3">
          {icon ? (
            // eslint-disable-next-line @next/next/no-img-element -- the app's icon
            <img src={icon} alt="" width={36} height={36} className="h-9 w-9 shrink-0 rounded-[10px] ring-1 ring-black/5" />
          ) : null}
          <span className="truncate text-[16px] font-bold tracking-[-0.1px]">{texts.name}</span>
        </span>
        {langs.length > 1 ? (
          <nav aria-label={words.languages} className="flex shrink-0 items-center gap-1 text-[13px]">
            {langs.map((l: DownloadPageLang) => (
              <a
                key={l}
                href={`?lang=${l}${view}`}
                hrefLang={l}
                lang={l}
                aria-current={l === lang ? "true" : undefined}
                className={`rounded-full px-2.5 py-1 no-underline transition-colors ${l === lang ? "bg-[var(--tint)] font-semibold text-[#14121F]" : "text-[#6b6880] hover:text-[#14121F]"}`}
              >
                {DOWNLOAD_LANG_NAMES[l]}
              </a>
            ))}
          </nav>
        ) : null}
      </header>

      <section className="mx-auto grid w-full max-w-[1200px] items-center gap-10 px-4 pt-4 pb-14 sm:px-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.02fr)] lg:gap-16 lg:pt-10 lg:pb-20" aria-labelledby="h-app">
        <div className="flex min-w-0 flex-col items-start gap-7">
          {icon ? (
            // eslint-disable-next-line @next/next/no-img-element -- the app's icon
            <img src={icon} alt="" width={96} height={96} className="h-20 w-20 rounded-[22px] ring-1 ring-black/5 sm:h-24 sm:w-24 sm:rounded-[26px]" />
          ) : null}
          <div className="flex min-w-0 flex-col gap-4">
            <p className="m-0 text-[15px] font-semibold tracking-[0.01em] text-[var(--brand-ink)]" id="h-app-name">
              {texts.name}
            </p>
            <h1 id="h-app" className="m-0 text-[38px] leading-[1.06] font-extrabold tracking-[-0.025em] text-balance sm:text-[52px] lg:text-[60px]">
              {texts.headline}
            </h1>
            {texts.words ? <p className="m-0 max-w-[36rem] text-[17px] leading-[1.65] text-[#55526a] sm:text-[19px]">{texts.words}</p> : null}
          </div>
          <StoreButtons links={links} words={words} name={texts.name} />
          <p className="m-0 text-[13px] text-[#8a8799]">{words.available(stores)}</p>
        </div>
        <Showcase shots={shots} name={texts.name} words={words} icon={icon} />
      </section>

      {/* On a computer: scan the code with the phone, or have the link sent to it. */}
      <section className="hidden bg-[var(--tint)] lg:block" aria-label={words.sendTitle}>
        <div className="mx-auto grid w-full max-w-[1200px] grid-cols-[auto_minmax(0,1fr)] items-stretch gap-6 px-8 py-16">
          <div className="flex items-center gap-6 rounded-[28px] bg-white p-7 ring-1 ring-[var(--tint-line)]">
            <QrCode value={urls.open} label={words.qrLabel(texts.name)} size={156} />
            <div className="flex max-w-[15rem] flex-col gap-2">
              <h2 className="m-0 text-[20px] font-bold tracking-[-0.2px]">{words.scanTitle}</h2>
              <p className="m-0 text-[15px] leading-relaxed text-[#55526a]">{words.scanText}</p>
            </div>
          </div>
          {channels.whatsapp || channels.email ? (
            <div className="flex flex-col justify-center gap-4 rounded-[28px] bg-white p-7 ring-1 ring-[var(--tint-line)]">
              <h2 className="m-0 text-[20px] font-bold tracking-[-0.2px]">{words.sendTitle}</h2>
              <SendLinkForm slug={slug} lang={lang} whatsapp={channels.whatsapp} />
            </div>
          ) : null}
        </div>
      </section>

      {phoneMore.length ? (
        <section className="mx-auto w-full max-w-[1200px] px-4 pb-4 sm:hidden" aria-label={words.screenshots(texts.name)}>
          <ul className="m-0 grid list-none grid-cols-2 gap-4 p-0">
            {phoneMore.map((src, i) => (
              <li key={src}>
                <Phone src={src} alt={words.screenshot(i + 2, shots.length)} />
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {gallery.length ? (
        <section className="mx-auto w-full max-w-[1200px] px-4 py-16 sm:px-8 lg:py-24" aria-labelledby="h-screens">
          <h2 id="h-screens" className="m-0 mb-8 text-[24px] font-bold tracking-[-0.3px] sm:text-[28px]">
            {words.screenshots(texts.name)}
          </h2>
          <ul className="m-0 grid list-none grid-cols-2 gap-4 p-0 sm:grid-cols-3 sm:gap-6 lg:grid-cols-4">
            {gallery.map((src, i) => (
              <li key={src}>
                <Phone src={src} alt={words.screenshot(i + 1, gallery.length)} />
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {texts.about ? (
        <section className={`mx-auto w-full max-w-[1200px] px-4 sm:px-8 ${gallery.length ? "pb-20" : "py-16 lg:py-24"}`} aria-labelledby="h-about">
          <div className="max-w-[44rem]">
            <h2 id="h-about" className="m-0 mb-5 text-[24px] font-bold tracking-[-0.3px] sm:text-[28px]">
              {words.about}
            </h2>
            <p className="m-0 text-[16px] leading-[1.75] whitespace-pre-line text-[#3d3a4f] sm:text-[17px]">{texts.about}</p>
          </div>
        </section>
      ) : null}

      <footer className="border-t border-black/[0.06]">
        <div className="mx-auto flex w-full max-w-[1200px] flex-col items-center gap-5 px-4 py-10 sm:px-8">
          <div className="lg:hidden">
            <StoreButtons links={links} words={words} name={texts.name} size="md" />
          </div>
          <a href={`${COMPANY.website}${localePath(lang, "/")}`.replace(/\/$/, "")} className="text-[12px] text-[#9a97a8] no-underline hover:text-[#55526a]" data-made-with="">
            {words.madeWith}
          </a>
        </div>
      </footer>
    </main>
  );
}
