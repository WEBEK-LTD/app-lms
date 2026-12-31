/* eslint-disable @next/next/no-img-element -- the demo's own screenshots, in the approved phone frames. */
import type { Metadata } from "next";
import { getImageProps } from "next/image";
import Link from "next/link";
import { Icon } from "@/components/icon";
import { QrCode } from "@/components/qr-code";
import { formatMessage, messagesFor } from "@/i18n";
import type { DashKey } from "@/i18n/dashboard";
import { richText } from "@/i18n/rich";
import { dashboardText, type DashboardText } from "@/lib/dashboard-lang";
import { currentBrand } from "@/lib/agencies/current";
import { getStore } from "@/lib/data";
import type { DataStore } from "@/lib/data/store";
import { demoAppOfType } from "@/lib/demo/apps";
import { DEMO_SIGN_IN, demoKind, type DemoId } from "@/lib/demo/constants";
import { DEMO_BRANDS } from "@/lib/demo/content";
import { liveLanguage } from "@/lib/demo/loops";
import { demoFacts, demoOfSlug, pickerPath, productOf, sameBusiness, slugOf } from "@/lib/demo/picker";
import { isDemoItself, isFirst, startTemplateOf, startTemplates, templateNightShot, templateItems, templatePages, templatePath, templateScreens, templateShot, type StartTemplate } from "@/lib/demo/start-templates";
import { appUrl, signingSecret } from "@/lib/env";
import { demoGuideFor, screenAltFor } from "@/lib/marketing-lang";
import { createPreviewToken, previewAppPath, previewKey } from "@/lib/preview/token";
import { appTypeOn, getSwitches } from "@/lib/switches";
import { pageHead } from "@/lib/dashboard-words";
import { demoDownloads } from "@/site/demo";
import { pickerContext } from "../context";
import { LivePhone, type LiveApp } from "../live-phone";
import { BackLink, businessName, cardWords, demoScreens, PickerShell, ProductBadge, screenSrc, STUDIO, templateWords } from "../parts";

export async function generateMetadata({ params }: PageProps<"/start/[demo]">): Promise<Metadata> {
  const demo = demoOfSlug((await params).demo);
  const text = await dashboardText();
  return { ...pageHead(demo ? DEMO_BRANDS[demo].appName : text.t("start.title"), text), robots: { index: false } };
}
export const dynamic = "force-dynamic";

/**
 * 127 Step 2, a real app to try: the demo with three of its own screens,
 * what it is, its facts counted from the demo (pages, entries, languages),
 * where it opens (the App editor or Yallapp Studio, on their plans), "Start
 * with this app", the demo's download to try it on a phone (as /demo has
 * it), and the other demos of the same business, Studio's in their dark
 * section. 128.9 The middle phone runs the real demo app (the app
 * preview), its screenshot shown until it is ready (live-phone.tsx).
 * 295 Every template of a Studio demo is chosen here (its looks, the five
 * showrooms, Maarad with the clothes shop). With one that isn't the demo
 * itself, the phones show that template's own pictures and the page says
 * what it is, so what's seen is what the app starts as.
 */
export default async function PickPage({ params, searchParams }: PageProps<"/start/[demo]">) {
  const { demo, adding, context, regular } = await pickerContext((await params).demo);
  const text = await dashboardText();
  const { t, lang } = text;
  const studio = productOf(demo) === "studio";
  const brand = DEMO_BRANDS[demo];
  // 130 A Studio demo's template to start from: the demo itself (223 its main look) unless another is chosen.
  const chosen = startTemplateOf(demo, await searchParams);
  const other = chosen && !isDemoItself(chosen) ? { ...templateWords(text, chosen), template: chosen } : null;
  // 295 One that isn't a look of the demo (Raya, Maarad) goes by its own name.
  const named = other && !other.template.look ? other.name : null;
  const facts = { ...demoFacts(demo), ...(chosen ? { pages: templatePages(chosen), items: templateItems(chosen) } : {}) };
  const screens = other ? templatePhones(text, other.template, named ?? `${brand.appName} · ${other.name}`) : demoScreens(text, demo);
  const [center, left, right] = other && screens.length === 2 ? [screens[0]!, null, screens[1]!] : [screens[0]!, screens[1] ?? null, screens[2] ?? null];
  const guide = demoGuideFor(lang, demo);
  const ready = (await demoDownloads())[demo] ?? false;
  const license = context.apps.length ? null : context.license;
  const store = await getStore();
  const offered = appTypeOn(await getSwitches(store), demoKind(demo).engine, license?.plan ?? null);
  // The live app is the demo's own: another template has its pictures.
  const live = other ? null : await liveApp(store, demo, lang, t("start.liveFrame", { app: brand.appName }));
  // 323 The App editor's demos only for an account that may take them.
  const others = sameBusiness(demo).filter((id) => regular || productOf(id) === "studio");
  const business = businessName(text, demo);
  const side = "h-[150px] w-[68px] rounded-[14px] border-[4px] md:h-[368px] md:w-[170px] md:rounded-[28px] md:border-[6px] translate-y-[18px]";
  // 128.9 The live phone: its height is the app's (360 × 780) at the frame's width.
  const middle = "w-[150px] rounded-[22px] border-[5px] md:w-[224px] md:rounded-[34px] md:border-[7px] shadow-[0_30px_60px_rgba(14,13,36,0.25)]";
  return (
    <PickerShell step={2} back={<BackLink href={pickerPath({ adding, product: productOf(demo) })} label={business} />}>
      <div className="flex flex-wrap items-center gap-10 rounded-[32px] bg-[var(--pk-hero)] p-5 sm:p-9" data-demo-page={demo} data-product={productOf(demo)} data-chosen={chosen?.id}>
        <div className="flex min-w-0 flex-[1_1_520px] items-end justify-center gap-2.5 sm:gap-[18px]">
          {left ? <Shot {...left} className={side} /> : null}
          <LivePhone shot={center} live={live} labels={{ tryLive: t("start.liveTry"), opening: t("start.liveOpening") }} className={middle} />
          {right ? <Shot {...right} className={side} /> : null}
        </div>
        <div className="flex min-w-0 flex-[1_1_380px] flex-col gap-4">
          <div className="flex flex-wrap gap-2">
            {other ? null : <span className="flex h-7 items-center rounded-[14px] bg-[var(--pk-surface)] px-3 text-[13px] font-bold">{t("start.live")}</span>}
            <ProductBadge text={text} id={demo} long />
          </div>
          <h1 className="m-0 text-[36px] leading-[1.02] font-extrabold tracking-[-0.03em] break-words sm:text-[48px]">{named ?? brand.appName}</h1>
          {named ? null : <p className="m-0 text-lg leading-normal text-[var(--pk-ink2)]">{guide.summary}</p>}
          {other ? (
            <p className="m-0 text-[17px] leading-normal text-[var(--pk-ink2)]" data-chosen-text="">
              {named ? null : <b className="text-[var(--pk-ink)]">{other.name}: </b>}
              {other.line}
            </p>
          ) : null}
          {live ? (
            <a href={live.src} target="_blank" rel="noopener" data-live-full="" className="flex min-h-11 items-center gap-1.5 self-start text-[15px] font-semibold text-[var(--pk-accent-text)] no-underline hover:underline">
              <Icon name="open_in_new" size={18} />
              {t("start.liveFull")}
            </a>
          ) : null}
          <dl className="m-0 grid grid-cols-3 gap-2.5">
            {(
              [
                [facts.pages, t("start.pages", { count: facts.pages }), "pages"],
                [facts.items.count, t(`start.items.${facts.items.noun}.inside` as DashKey, { count: facts.items.count }), "items"],
                [facts.languages.length, t("start.languages", { count: facts.languages.length }), "languages"],
              ] as const
            ).map(([n, label, key]) => (
              <div key={key} className="flex flex-col-reverse rounded-2xl bg-[var(--pk-surface)] p-3" data-fact={key}>
                <dt className="text-[13px] text-[var(--pk-ink2)]">{label}</dt>
                <dd className="m-0 text-[22px] font-extrabold">{n}</dd>
              </div>
            ))}
          </dl>
          {chosen && startTemplates(demo).length > 1 ? <TemplateChooser text={text} demo={demo} chosen={chosen} adding={adding} /> : null}
          {offered ? (
            <div className="mt-1 flex flex-wrap gap-2.5">
              <Link
                href={chosen ? templatePath(chosen, { make: true, adding }) : pickerPath({ demo, make: true, adding })}
                className="flex h-14 items-center rounded-2xl bg-[var(--pk-ink)] px-[26px] text-[17px] font-bold text-[var(--pk-on-ink)] no-underline"
                data-start-look={chosen?.look ?? undefined}
                data-start-template={chosen?.id}
              >
                {t("start.startWith")}
              </Link>
              {named ? null : <TryOnPhone text={text} demo={demo} ready={ready} />}
            </div>
          ) : (
            <p role="status" className="m-0 rounded-[14px] bg-[var(--pk-surface)] px-3.5 py-3 text-sm">
              {t("start.unavailable")}
            </p>
          )}
          <div className="flex items-center gap-2.5 rounded-[14px] bg-[var(--pk-surface)] px-3.5 py-3 text-sm leading-[1.4]">
            <Icon name={studio ? "palette" : "web_asset"} size={20} />
            <span>{richText(t(studio ? "start.opensStudio" : "start.opensEditor"), { b: (chunk) => <b>{chunk}</b> })}</span>
          </div>
        </div>
      </div>
      {others.length ? <Others text={text} ids={others} business={business} adding={adding} only={!regular} /> : null}
      {regular ? (
        <div className="flex items-start gap-3 rounded-[18px] bg-[var(--pk-soft)] px-[18px] py-4 text-sm leading-normal">
          <Icon name="info" size={22} />
          <span>{richText(t("start.whichOne"), { b: (chunk) => <b>{chunk}</b> })}</span>
        </div>
      ) : null}
    </PickerShell>
  );
}

/**
 * 128.9 The demo app in the app preview: a preview link to the demo app the
 * team made (Admin › Demo apps), its published pages, in the dashboard's
 * language when the demo has it. Null before the demo apps are made: the
 * phone keeps the screenshot.
 */
async function liveApp(store: DataStore, demo: DemoId, lang: string, title: string): Promise<LiveApp | null> {
  const app = await demoAppOfType(store, demo);
  if (!app) return null;
  const token = createPreviewToken({ appId: app.id, draft: false }, previewKey(signingSecret()));
  return { src: `${previewAppPath(token)}&lang=${liveLanguage(DEMO_BRANDS[demo].languages, lang)}`, appId: app.id, title };
}

function Shot({ src, alt, className }: { src: string; alt: string; className: string }) {
  return (
    <div className={`shrink-0 overflow-hidden border-solid border-[#0E0D24] bg-[#0E0D24] ${className}`}>
      <img src={src} alt={alt} className="block h-full w-full object-cover object-top" />
    </div>
  );
}

/** A template's phones on its page: its home, then its night (a look's) or its own screens (Maarad's, Raya's, Diwan's). */
function templatePhones(text: DashboardText, template: StartTemplate, name: string): { src: string; alt: string }[] {
  const night = templateNightShot(template);
  const alt = screenAltFor(text.lang) as Record<string, string>;
  return [
    { src: templateShot(template), alt: name },
    ...(night ? [{ src: night, alt: text.t("start.byNight", { template: name }) }] : []),
    ...templateScreens(template).map((screen) => ({ src: screenSrc(screen), alt: alt[screen] ?? name })),
  ];
}

/**
 * 130 The templates of a Studio demo, each its home's picture, its look
 * ("Look A") when it is one and its name; the chosen one marked, the others
 * links that choose it. "Start with this app" makes the app from the
 * chosen one.
 */
function TemplateChooser({ text, demo, chosen, adding }: { text: DashboardText; demo: DemoId; chosen: StartTemplate; adding: boolean }) {
  const { t } = text;
  const templates = startTemplates(demo);
  // 267 A demo with more than two looks says how many.
  const many = templates.length > 2;
  return (
    <section aria-labelledby="pk-looks" className="flex flex-col gap-2.5" data-looks="">
      <div className="flex flex-col gap-0.5">
        <h2 id="pk-looks" className="m-0 text-lg font-extrabold">
          {many ? t("start.looksMany", { count: templates.length }) : t("start.looks")}
        </h2>
        <p className="m-0 text-sm text-[var(--pk-ink2)]">{many ? t("start.looksTextMany") : t("start.looksText")}</p>
      </div>
      {/* On a phone the name stands under its picture, three in a row when they'd leave one alone in two. */}
      <ul className={`m-0 grid list-none gap-2.5 p-0 sm:grid-cols-2 ${templates.length % 2 ? "grid-cols-3" : "grid-cols-2"}`}>
        {templates.map((template) => {
          const on = template.id === chosen.id;
          const words = templateWords(text, template);
          const small = (src: string) => getImageProps({ src, alt: "", width: 70, height: 152 }).props;
          const night = templateNightShot(template);
          const inner = (
            <>
              <picture className="block h-[150px] w-[70px] shrink-0 overflow-hidden rounded-[14px] border-[3px] border-solid border-[#0E0D24] bg-[#0E0D24]">
                {night ? <source srcSet={small(night).srcSet} media="(prefers-color-scheme: dark)" /> : null}
                <img {...small(templateShot(template))} alt="" className="block h-full w-full object-cover object-top" loading="lazy" />
              </picture>
              <span className="flex min-w-0 max-w-full flex-1 flex-col gap-1 max-sm:items-center">
                <span className="text-base font-extrabold break-words max-sm:text-[13px] max-sm:leading-snug">{words.name}</span>
                <span className="mt-1 flex items-start gap-1 text-[13px] leading-[18px] font-bold max-sm:mt-auto max-sm:pt-1" style={{ color: on ? "var(--pk-accent-text)" : "var(--pk-ink2)" }}>
                  <Icon name={on ? "check_circle" : "radio_button_unchecked"} size={18} />
                  <span className="max-sm:sr-only">{on ? t("start.lookChosen") : t("start.lookChoose")}</span>
                </span>
              </span>
            </>
          );
          const box = "flex h-full items-center gap-3 rounded-2xl p-2.5 text-[var(--pk-ink)] no-underline max-sm:flex-col max-sm:gap-2 max-sm:px-1.5 max-sm:text-center";
          return (
            <li key={template.id} data-look={template.look ?? undefined} data-template={template.id}>
              {on ? (
                <div className={box} aria-current="true" style={{ background: "var(--pk-surface)", outline: "2px solid var(--pk-ink)" }}>
                  {inner}
                </div>
              ) : (
                <Link href={isFirst(template) ? pickerPath({ demo, adding }) : templatePath(template, { adding })} scroll={false} className={box} style={{ background: "var(--pk-surface)", outline: "1px solid var(--pk-line)" }}>
                  {inner}
                </Link>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/** The demo's download, as /demo offers it: the QR code, the Android download, and the number and code to sign in. */
async function TryOnPhone({ text, demo, ready }: { text: DashboardText; demo: DemoId; ready: boolean }) {
  // 92.14 Our own demo app, downloaded from our website: not for a white-labelled agency's client (the phone above runs it live).
  if (await currentBrand()) return null;
  const { t, lang } = text;
  const m = messagesFor(lang).demo;
  const slug = slugOf(demo);
  const href = `${appUrl().replace(/\/+$/, "")}/demo/download/${slug}`;
  return (
    <details className="group">
      <summary className="flex h-14 cursor-pointer list-none items-center gap-2 rounded-2xl border border-[var(--pk-ink)] px-5 text-base font-semibold [&::-webkit-details-marker]:hidden">
        <Icon name="smartphone" size={20} />
        {t("start.tryPhone")}
      </summary>
      <div className="mt-3 flex flex-wrap items-start gap-4 rounded-2xl bg-[var(--pk-surface)] p-4" data-try-phone="">
        {ready ? (
          <>
            <QrCode value={href} label={formatMessage(lang, m.qrLabel, { app: DEMO_BRANDS[demo].appName })} size={128} />
            <div className="flex min-w-0 flex-[1_1_200px] flex-col gap-2 text-sm">
              <p className="m-0 leading-normal">{t("start.tryText")}</p>
              <a href={`/demo/download/${slug}`} className="flex h-11 items-center gap-2 self-start rounded-xl bg-[var(--pk-ink)] px-4 font-bold text-[var(--pk-on-ink)] no-underline">
                <Icon name="android" size={20} />
                {m.download}
              </a>
            </div>
          </>
        ) : (
          <p className="m-0 min-w-0 flex-[1_1_200px] text-sm leading-normal">{t("start.trySoon")}</p>
        )}
        <dl className="m-0 grid basis-full grid-cols-2 gap-2 text-sm">
          <div>
            <dt className="text-[var(--pk-ink2)]">{m.phone}</dt>
            <dd className="m-0 font-extrabold" dir="ltr">
              {DEMO_SIGN_IN.display}
            </dd>
          </div>
          <div>
            <dt className="text-[var(--pk-ink2)]">{m.code}</dt>
            <dd className="m-0 font-extrabold tracking-[2px]" dir="ltr">
              {DEMO_SIGN_IN.code}
            </dd>
          </div>
        </dl>
      </div>
    </details>
  );
}

/** The other demos of the same business, each in its product's look: Studio's dark with gold, the App editor's light. */
function Others({ text, ids, business, adding, only }: { text: DashboardText; ids: DemoId[]; business: string; adding: boolean; /** 323 Studio is all this account sees. */ only: boolean }) {
  const { t } = text;
  const studio = ids.filter((id) => productOf(id) === "studio");
  const editor = ids.filter((id) => productOf(id) === "editor");
  const card = (id: DemoId, dark: boolean) => {
    const shot = demoScreens(text, id)[0]!;
    const words = cardWords(text, id);
    return (
      <li key={id} className="flex gap-4 rounded-[24px] p-4" data-demo={id} style={dark ? { background: STUDIO.card, border: `1px solid ${STUDIO.cardLine}` } : { background: "var(--pk-surface)", border: "1px solid var(--pk-line)" }}>
        <div className="h-[224px] w-[104px] shrink-0 overflow-hidden rounded-[20px] border-[5px] border-solid border-[#0E0D24] bg-[#0E0D24]">
          <img {...getImageProps({ src: shot.src, alt: shot.alt, width: 94, height: 214 }).props} alt={shot.alt} className="block h-full w-full object-cover object-top" loading="lazy" />
        </div>
        <div className="flex min-w-0 flex-col gap-2">
          <span className="self-start">
            <ProductBadge text={text} id={id} long={!dark} />
          </span>
          <h3 className="m-0 text-xl font-extrabold">{DEMO_BRANDS[id].appName}</h3>
          <p className="m-0 text-sm leading-[1.45]" style={{ color: dark ? STUDIO.muted : "var(--pk-ink2)" }}>
            {words.line}
          </p>
          <div className="grow" />
          <Link
            href={pickerPath({ demo: id, adding })}
            className="flex h-11 items-center self-start rounded-[14px] px-4 text-[15px] font-semibold no-underline"
            style={dark ? { border: `1px solid ${STUDIO.text}`, color: STUDIO.text } : { border: "1px solid var(--pk-ink)", color: "var(--pk-ink)" }}
          >
            {t("start.see")}
            <span className="sr-only">: {DEMO_BRANDS[id].appName}</span>
          </Link>
        </div>
      </li>
    );
  };
  return (
    <div className="flex flex-col gap-3.5">
      {studio.length ? (
        <section aria-labelledby="pk-more-studio" data-section="studio" className="flex flex-col gap-4 rounded-[28px] p-4 sm:p-6" style={{ background: STUDIO.bg, color: STUDIO.text }}>
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 id="pk-more-studio" className="m-0 text-[22px] font-extrabold tracking-[-0.01em]">
              {t("start.moreStudio", { business })}
            </h2>
            <span className="flex h-6 items-center rounded-xl bg-[#E6C26E] px-2.5 text-xs font-extrabold text-[#0E0D24]">{t("start.badgeStudio")}</span>
            <span className="text-sm" style={{ color: STUDIO.muted }}>
              {t(only ? "start.moreStudioTextOnly" : "start.moreStudioText")}
            </span>
          </div>
          <ul className="m-0 grid list-none gap-[18px] p-0 [grid-template-columns:repeat(auto-fill,minmax(min(340px,100%),1fr))]">{studio.map((id) => card(id, true))}</ul>
        </section>
      ) : null}
      {editor.length ? (
        <section aria-labelledby="pk-more-editor" data-section="editor" className="flex flex-col gap-4 rounded-[28px] border border-[var(--pk-line)] p-4 sm:p-6">
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 id="pk-more-editor" className="m-0 text-[22px] font-extrabold tracking-[-0.01em]">
              {t("start.moreEditor", { business })}
            </h2>
            <span className="text-sm text-[var(--pk-ink2)]">{t("start.moreEditorText")}</span>
          </div>
          <ul className="m-0 grid list-none gap-[18px] p-0 [grid-template-columns:repeat(auto-fill,minmax(min(340px,100%),1fr))]">{editor.map((id) => card(id, false))}</ul>
        </section>
      ) : null}
    </div>
  );
}
