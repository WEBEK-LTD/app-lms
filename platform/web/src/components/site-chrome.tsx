import Link from "next/link";
import type { ReactNode } from "react";
import { Icon } from "./icon";
import { getContact } from "@/lib/contact";
import { whatsappList } from "@/lib/contact-lines";
import { companyNotice, legalLine } from "@/lib/company";
import { PRODUCT_LINKS, siteNavFor, storyLinksFor, type SitePage } from "@/lib/site-nav";
import { COMPARE_TEXT, DUO_PATH } from "@/lib/compare";
import { siteRegularOpen } from "@/lib/studio-only";
import { APP_STORES } from "@/lib/stores";
import { DEFAULT_LANG, formatMessage, messagesFor, type Lang, type Messages } from "@/i18n";
import { localePath } from "@/i18n/paths";
import { AccountLink } from "./account-link";
import { Logo, LogoLink } from "./brand";
import { StoreMarks, WhatsAppMark } from "./brand-marks";
import { BusinessAppButtons } from "./business-app";
import { CompanyNotice } from "./company-notice";
import { WhatsAppLink } from "./whatsapp-link";
import { LanguageList } from "./language-switcher";
import { SiteNav } from "./site-nav";
import { LiveActivity } from "./live-activity";
import { CookieSettingsButton } from "./site-pixels";
import { blackFridayLink } from "@/site/occasions/load";
import { newYearLink } from "@/site/occasions/new-year-load";
import { publishedSitePage } from "@/lib/site-editor/published";
import { headerButtonsFromDoc, navFromDoc, partHref, partText, partValue } from "@/lib/site-editor/parts";
import { SOCIAL_NETWORKS } from "@/lib/site-editor/widgets";
import { isSitePath } from "@/lib/site-editor/document";
import type { SiteDocument, SiteSection } from "@/lib/site-editor/types";

export type { SitePage };

/** 55 The language switcher's words in a language. */
export function languageLabels(lang: Lang): { label: string; menu: string; list: string } {
  const m = messagesFor(lang).lang;
  const name = { en: "English", ar: "العربية", tr: "Türkçe" }[lang];
  return { label: m.label, menu: formatMessage(lang, m.menu, { name }), list: m.list };
}

/**
 * 32 Header of the public website: Product and Resources lists, the other pages, Sign in and Get started; `current` marks where the visitor is.
 * 55 In the page's language (`lang`), with the language switcher.
 */
export function SiteHeader({
  current,
  white = true,
  night = false,
  lang = DEFAULT_LANG,
  quietLogo = false,
  doc,
}: {
  current?: SitePage;
  white?: boolean;
  night?: boolean;
  lang?: Lang;
  /** 249 #32 The logo not preloaded (the root's not-found). */ quietLogo?: boolean;
  /** 281 The site editor's canvas: this header document, marked for editing. */
  doc?: SiteDocument;
}) {
  const m = messagesFor(lang).nav;
  return (
    // 154 `night`: the header in the dark of a night hero below it (the pricing page), its words and buttons as in dark mode (globals.css `.site-head-night`).
    <header data-site-theme="" className={`relative z-30 border-b ${white ? "border-line bg-white" : "border-line-soft"} ${night ? "site-head-night" : ""}`}>
      {/* 299.3 Wider than the page's column on laptops: the menu and its buttons ran out of it, and at 1536 px the Turkish "Hemen başla" was cut by the screen's edge. */}
      <div className="mx-auto flex max-w-[1240px] items-center gap-4 px-4 py-3.5 sm:px-6 xl:gap-6 min-[1400px]:max-w-[1360px]">
        <LogoLink href={localePath(lang, "/")} adaptive alt={m.logoHome} quiet={quietLogo} />
        {/* 281 The menu and buttons published in the site editor (Admin › Site editor › Header), else the ones in code; the logo is drawn first, as before. */}
        <HeaderNav current={current} lang={lang} doc={doc} />
      </div>
    </header>
  );
}

/** 281 The header's menu and buttons: from the header's document (the canvas's, else the published one), else as in code. */
async function HeaderNav({ current, lang, doc }: { current?: SitePage; lang: Lang; doc?: SiteDocument }) {
  const m = messagesFor(lang).nav;
  const published = doc ?? (await publishedSitePage("header"));
  if (!published) return <SiteNav current={current} lang={lang} nav={siteNavFor(lang, m, await siteRegularOpen())} labels={m} languages={languageLabels(lang)} />;
  const editing = Boolean(doc);
  const buttons = headerButtonsFromDoc(published, lang);
  return (
    <SiteNav
      current={current}
      lang={lang}
      nav={navFromDoc(published, lang, editing)}
      labels={buttons ? { ...m, signIn: buttons.signIn, getStarted: buttons.getStarted } : m}
      languages={languageLabels(lang)}
      account={buttons ? { signInHref: buttons.signInHref, getStartedHref: buttons.getStartedHref, ...(editing ? { seId: buttons.id } : {}) } : null}
    />
  );
}

function FooterHeading({ children }: { children: string }) {
  return <span className="text-[13px] font-bold tracking-[1px] text-ember">{children}</span>;
}

const footerLink = "text-ivory no-underline hover:text-white hover:underline";

/** 299.6 A footer column with more links than this stands under the others, its links side by side: as one column, Studio's 18 apps made the footer half as tall again. */
const FOOTER_COLUMN_MAX = 12;

/**
 * 299.6 The footer's top: Yallapp's own block at the start, its two parts
 * side by side on a tablet; the link columns beside it, two in a row on a
 * phone and four from a tablet up; the contacts in one line under them (as
 * a column they had wrapped under Yallapp's block, with the rest empty).
 */
const footerTop = {
  row: "flex flex-col gap-10 lg:flex-row lg:gap-16",
  brand: "grid content-start gap-6 sm:grid-cols-2 lg:w-[300px] lg:flex-none lg:grid-cols-1",
  columns: "grid flex-1 grid-cols-2 content-start gap-x-6 gap-y-10 sm:grid-cols-4",
  column: "flex min-w-0 flex-col gap-3 text-[15px]",
  contacts: "col-span-full flex flex-col gap-3 text-[15px]",
  contactList: "grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-[repeat(4,auto)] xl:grid-cols-4",
} as const;

/** The email beside the numbers. 299.13 On the narrowest phones it goes on under its "@", not past the page's edge. */
function FooterEmail({ email }: { email: string }) {
  const at = email.indexOf("@") + 1;
  return (
    <a href={`mailto:${email}`} className={`${footerLink} flex items-start gap-2`}>
      <Icon name="mail" size={18} className="mt-0.5" />
      <bdi dir="ltr" className="min-w-0">
        {email.slice(0, at)}
        <wbr />
        {email.slice(at)}
      </bdi>
    </a>
  );
}

/** 299.6 A long list of the footer's links, across its whole width. */
function FooterWide({ name, heading, children, ...marks }: { name: string; heading: string; children: ReactNode; "data-se-id"?: string; "data-se-type"?: string }) {
  return (
    <nav aria-label={name} className="flex flex-col gap-4 border-t border-night-line pt-8 text-[15px]" {...marks}>
      <FooterHeading>{heading}</FooterHeading>
      <div className="grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-3 lg:grid-cols-6">{children}</div>
    </nav>
  );
}

/** The footer's Product links in a language. */
function productLinks(lang: Lang, m: Messages): { id: string; href: string; label: string }[] {
  const nav = m.nav;
  const label: Record<string, string> = { studio: nav.studio, solutions: nav.solutions, features: nav.features, integrations: nav.integrations, how: nav.how };
  return [
    { id: "home", href: "/", label: nav.home },
    ...PRODUCT_LINKS.map((l) => ({ id: l.id, href: l.href, label: label[l.id] ?? l.label })),
    { id: "pricing", href: "/pricing", label: nav.pricing },
    { id: "demo", href: "/demo", label: nav.demo },
    { id: "studio-demo", href: "/demo/studio", label: m.footer.studioDemo },
    // 106.13 Studio Market's public page.
    { id: "templates", href: "/templates", label: nav.market },
    // 232 Yallapp Community's page on the marketing site, which leads to the Community itself.
    { id: "community", href: "/yallapp-community", label: nav.community },
  ].map((l) => ({ ...l, href: localePath(lang, l.href) }));
}

/** The dark footer. `full` (marketing pages) adds the WhatsApp button and a contact column, and the live activity card (outside the dark band, so it takes the page's light or dark colors). */
export async function SiteFooter({ full = false, lang = DEFAULT_LANG, doc }: { full?: boolean; lang?: Lang; /** 281 The site editor's canvas: this footer document, marked for editing. */ doc?: SiteDocument }) {
  // 281 The footer published in the site editor (Admin › Site editor › Footer), else the footer in code.
  const published = doc ?? (await publishedSitePage("footer"));
  if (published) return <FooterFromDoc doc={published} full={full} lang={lang} editing={Boolean(doc)} />;
  const [contact, blackFriday, newYear, regular] = await Promise.all([getContact(), blackFridayLink(lang), newYearLink(lang), siteRegularOpen()]);
  // 253 The offers on now or about to start: Black Friday's, New Year's.
  const offers = [blackFriday, newYear].filter((o): o is NonNullable<typeof o> => o !== null);
  const m = messagesFor(lang);
  const f = m.footer;
  const b = m.businessApp;
  const lp = (path: string) => localePath(lang, path);
  return (
    // The live activity card goes after the footer, outside its dark band; the footer keeps its indentation.
    <>
    <footer className="on-dark bg-midnight text-night-text">
      <div className={`mx-auto flex max-w-[1160px] flex-col px-4 sm:px-6 ${full ? "gap-12 pt-16 pb-8" : "gap-10 pt-14 pb-8"}`}>
        <div className={footerTop.row}>
          <div className={footerTop.brand}>
            <div className="flex flex-col gap-4">
              <div className="self-start">
                <Logo height={36} reversed />
              </div>
              <p className="m-0 max-w-[340px] text-[15px] leading-relaxed">{f.about}</p>
              {/* 41 The five stores. */}
              <StoreMarks stores={[...APP_STORES]} label={f.storesLabel} size={16} tone="dark" />
              {full ? (
                <WhatsAppLink
                  lines={contact.lines}
                  className="flex h-[46px] items-center gap-2 self-start rounded-[10px] bg-ivory px-[18px] text-[15px] font-bold text-midnight no-underline hover:bg-white hover:text-midnight"
                >
                  <WhatsAppMark size={20} />
                  {f.whatsapp}
                </WhatsAppLink>
              ) : null}
            </div>
            {/* 203 Yallapp Business, the app for the owner and their team, on both stores. */}
            <div className="flex flex-col gap-2.5" data-footer-business-app="">
              <FooterHeading>{b.footerHeading}</FooterHeading>
              <span className="text-[14px]">{b.footerText}</span>
              <BusinessAppButtons labels={b} label={b.storesLabel} tone="night" size="sm" className="gap-2.5" />
              {/* 104.8 Yallapp Courier, Yallapp's own app for the couriers of delivery companies on Yallapp. */}
              <Link href={lp("/yallapp-courier")} className={`${footerLink} text-[14px] font-semibold`} data-footer-courier-app="">
                {b.courierLink}
              </Link>
            </div>
          </div>
          <div className={footerTop.columns}>
            <nav aria-label={m.nav.product} className={footerTop.column}>
              <FooterHeading>{f.product}</FooterHeading>
              {/* 124 Black Friday's page, 253 and New Year's, while the offer is on or about to start (Admin › Occasions). */}
              {offers.map((offer) => (
                <Link key={offer.href} href={offer.href} className={`${footerLink} flex items-center gap-1.5 font-bold`} data-occasion-link="">
                  <Icon name="local_offer" size={18} className="text-ember" />
                  {offer.label}
                </Link>
              ))}
              {productLinks(lang, m).map((page) => (
                <Link key={page.id} href={page.href} className={footerLink}>
                  {page.label}
                </Link>
              ))}
            </nav>
            <nav aria-label={m.nav.resources} className={footerTop.column}>
              <FooterHeading>{f.resources}</FooterHeading>
              <Link href={lp("/docs")} className={footerLink}>{f.documentation}</Link>
              <Link href={lp("/docs/google-play")} className={footerLink}>{f.googlePlay}</Link>
              <Link href={lp("/docs/app-store")} className={footerLink}>{f.appStore}</Link>
              <Link href={lp("/docs/galaxy-store")} className={footerLink}>{f.galaxyStore}</Link>
              <Link href={lp("/docs/huawei-appgallery")} className={footerLink}>{f.appGallery}</Link>
              <Link href={lp("/docs/xiaomi-getapps")} className={footerLink}>{f.getApps}</Link>
              <Link href={lp("/developers")} className={footerLink}>{m.nav.developers}</Link>
              <Link href={lp("/faq")} className={footerLink}>{m.nav.faq}</Link>
              <Link href={lp("/blog")} className={footerLink}>{m.nav.blog}</Link>
              <Link href={lp("/compare")} className={footerLink}>{COMPARE_TEXT[lang].nav}</Link>
              {/* 299.5 Which of the two kinds of app to pick: the page was in no menu. 323 While there are two. */}
              {regular ? <Link href={lp(DUO_PATH)} className={footerLink}>{m.nav.duo}</Link> : null}
            </nav>
            <nav aria-label={lang === "en" ? "Account" : f.account} className={footerTop.column}>
              <FooterHeading>{f.account}</FooterHeading>
              <AccountLink href={lp("/sign-in")} signedIn={f.yourDashboard} className={footerLink}>
                {m.nav.signIn}
              </AccountLink>
              <AccountLink href={lp("/sign-up")} signedIn={null} className={footerLink}>
                {f.createAccount}
              </AccountLink>
              <Link href={lp("/contact")} className={footerLink}>{m.nav.contact}</Link>
              <Link href={lp("/resellers")} className={footerLink}>{f.resellers}</Link>
            </nav>
            <nav aria-label={lang === "en" ? "Legal" : f.legal} className={footerTop.column}>
              <FooterHeading>{f.legal}</FooterHeading>
              <Link href={lp("/terms")} className={footerLink}>{f.terms}</Link>
              <Link href={lp("/privacy")} className={footerLink}>{f.privacy}</Link>
              <Link href={lp("/refund")} className={footerLink}>{f.refund}</Link>
              <Link href={lp("/delete-account")} className={footerLink}>{f.deleteAccount}</Link>
            </nav>
            {full ? (
              <div className={footerTop.contacts}>
                <FooterHeading>{f.contact}</FooterHeading>
                <div className={footerTop.contactList}>
                  {/* 72, 294 The support numbers, each with where it's for. */}
                  {whatsappList(contact.lines, m.common, lang).map((line) => (
                    <a key={line.region} href={line.url} className={`${footerLink} flex items-start gap-2`} data-whatsapp={line.region}>
                      <WhatsAppMark size={18} className="mt-0.5" />
                      <span className="flex flex-col">
                        <bdi dir="ltr">{line.display}</bdi>
                        <span className="text-[13px] text-night-text/80">{line.label}</span>
                      </span>
                    </a>
                  ))}
                  <FooterEmail email={contact.email} />
                </div>
              </div>
            ) : null}
          </div>
        </div>
        <FooterWide name={m.nav.studioApps} heading={f.studioApps}>
          {storyLinksFor(lang, m.nav).map((page) => (
            <Link key={page.id} href={page.href} className={footerLink}>
              {page.label}
            </Link>
          ))}
        </FooterWide>
        {/* 55 The same page in English, Arabic and Turkish. */}
        <LanguageList lang={lang} labels={languageLabels(lang)} tone="dark" className="text-[15px]" />
        <div className="flex flex-wrap justify-between gap-3 border-t border-night-line pt-6 text-sm">
          <span>
            {legalLine()}
            {/* 287 Opens the cookie banner again, while a pixel is set (nothing in the page until then). */}
            <CookieSettingsButton lang={lang} className="ms-4 text-sm text-night-text hover:text-white hover:underline" />
          </span>
          {full ? (
            <span className="max-w-[640px]">{f.trademarks}</span>
          ) : (
            <WhatsAppLink lines={contact.lines} className="text-night-text no-underline hover:text-white hover:underline" text={f.whatsappLine} />
          )}
        </div>
        <CompanyNotice text={companyNotice(lang)} className="text-night-text" />
      </div>
    </footer>
    {full ? <LiveActivity lang={lang} /> : null}
    </>
  );
}

/**
 * Small footer for sign-in and account pages. 55 `languages` adds the language switcher (the sign-in pages in every language).
 * 292.11 The company that runs Yallapp under it, as on the website's footer, which has its registered office too.
 */
export async function MiniFooter({ lang = DEFAULT_LANG, languages = false }: { lang?: Lang; languages?: boolean }) {
  const contact = await getContact();
  const f = messagesFor(lang).footer;
  return (
    <footer className="mx-auto flex w-full max-w-[1160px] flex-wrap justify-between gap-x-6 gap-y-3 px-4 py-5 text-sm text-muted sm:px-6">
      <span>
        {legalLine()}
        <CookieSettingsButton lang={lang} className="ms-4 text-sm text-muted hover:text-midnight hover:underline" />
      </span>
      {languages ? <LanguageList lang={lang} labels={languageLabels(lang)} /> : null}
      <span className="flex gap-5">
        <Link href={localePath(lang, "/terms")} className="text-muted">{f.termsShort}</Link>
        <Link href={localePath(lang, "/privacy")} className="text-muted">{f.privacyShort}</Link>
        <WhatsAppLink lines={contact.lines} className="text-muted">{f.support}</WhatsAppLink>
      </span>
      <CompanyNotice text={companyNotice(lang, { office: false })} className="basis-full text-muted" />
    </footer>
  );
}

/** 281 A footer link: an https address opens as it is; the account pages keep their signed-in words, as in code. */
function FooterLink({ lang, link, label, signedIn }: { lang: Lang; link: string; label: string; signedIn: string }) {
  const href = partHref(lang, link);
  if (link === "/sign-in") return <AccountLink href={href} signedIn={signedIn} className={footerLink}>{label}</AccountLink>;
  if (link === "/sign-up") return <AccountLink href={href} signedIn={null} className={footerLink}>{label}</AccountLink>;
  if (!isSitePath(link)) return <a href={href} className={footerLink} rel="noopener">{label}</a>;
  return <Link href={href} className={footerLink}>{label}</Link>;
}

/** 281 The footer from its site editor document: its columns in their order (299.6 Yallapp's own block at the start, a long list under them), with what is data-driven (the stores, the WhatsApp number, the offers, the company line) as in code. */
async function FooterFromDoc({ doc, full, lang, editing }: { doc: SiteDocument; full: boolean; lang: Lang; editing: boolean }) {
  const [contact, blackFriday, newYear] = await Promise.all([getContact(), blackFridayLink(lang), newYearLink(lang)]);
  const offers = [blackFriday, newYear].filter((o): o is NonNullable<typeof o> => o !== null);
  const m = messagesFor(lang);
  const f = m.footer;
  const b = m.businessApp;
  const lp = (path: string) => localePath(lang, path);
  const marks = (section: SiteSection) => (editing ? { "data-se-id": section.id, "data-se-type": section.type } : {});
  const brand = doc.sections.find((s) => s.type === "footerBrand");
  const text = (field: string, fallback: string) => (brand ? partText(brand.content, lang, field) : fallback);
  const lines = doc.sections.filter((s) => s.type === "footerLine");
  const isWide = (section: SiteSection) => section.type === "footerColumn" && section.items.length > FOOTER_COLUMN_MAX;
  const column = (section: SiteSection) => {
    const c = section.content;
    const t = (field: string) => partText(c, lang, field);
    switch (section.type) {
      case "footerBrand":
        return (
          <div key={section.id} className={footerTop.brand} {...marks(section)}>
            <div className="flex flex-col gap-4">
              <div className="self-start">
                <Logo height={36} reversed />
              </div>
              <p className="m-0 max-w-[340px] text-[15px] leading-relaxed">{t("about")}</p>
              <StoreMarks stores={[...APP_STORES]} label={f.storesLabel} size={16} tone="dark" />
              {full ? (
                <WhatsAppLink
                  lines={contact.lines}
                  className="flex h-[46px] items-center gap-2 self-start rounded-[10px] bg-ivory px-[18px] text-[15px] font-bold text-midnight no-underline hover:bg-white hover:text-midnight"
                >
                  <WhatsAppMark size={20} />
                  {t("whatsapp")}
                </WhatsAppLink>
              ) : null}
            </div>
            <div className="flex flex-col gap-2.5" data-footer-business-app="">
              <FooterHeading>{t("businessHeading")}</FooterHeading>
              <span className="text-[14px]">{t("businessText")}</span>
              <BusinessAppButtons labels={b} label={b.storesLabel} tone="night" size="sm" className="gap-2.5" />
              <Link href={lp("/yallapp-courier")} className={`${footerLink} text-[14px] font-semibold`} data-footer-courier-app="">
                {t("courier")}
              </Link>
            </div>
          </div>
        );
      case "footerColumn":
        return (
          <nav key={section.id} aria-label={t("name") || t("heading")} className={footerTop.column} {...marks(section)}>
            <FooterHeading>{t("heading")}</FooterHeading>
            {partValue(c, "en", "offers") === "yes"
              ? offers.map((offer) => (
                  <Link key={offer.href} href={offer.href} className={`${footerLink} flex items-center gap-1.5 font-bold`} data-occasion-link="">
                    <Icon name="local_offer" size={18} className="text-ember" />
                    {offer.label}
                  </Link>
                ))
              : null}
            {section.items.map((item) => (
              <FooterLink key={item.id} lang={lang} link={partValue(item.content, lang, "link")} label={partText(item.content, lang, "label")} signedIn={f.yourDashboard} />
            ))}
          </nav>
        );
      case "footerContact":
        return full ? (
          <div key={section.id} className={footerTop.contacts} {...marks(section)}>
            <FooterHeading>{t("heading")}</FooterHeading>
            <div className={footerTop.contactList}>
              {whatsappList(contact.lines, m.common, lang).map((line) => (
                <a key={line.region} href={line.url} className={`${footerLink} flex items-start gap-2`} data-whatsapp={line.region}>
                  <WhatsAppMark size={18} className="mt-0.5" />
                  <span className="flex flex-col">
                    <bdi dir="ltr">{line.display}</bdi>
                    <span className="text-[13px] text-night-text/80">{line.label}</span>
                  </span>
                </a>
              ))}
              <FooterEmail email={contact.email} />
            </div>
          </div>
        ) : null;
      case "footerSocial":
        return (
          <nav key={section.id} aria-label={t("heading")} className={footerTop.column} data-footer-social="" {...marks(section)}>
            <FooterHeading>{t("heading")}</FooterHeading>
            {section.items.map((item) => {
              const network = partValue(item.content, "en", "network");
              const name = SOCIAL_NETWORKS.find(([id]) => id === network)?.[1] ?? "";
              const link = partValue(item.content, lang, "link");
              if (!link) return null;
              return (
                <a key={item.id} href={partHref(lang, link)} className={`${footerLink} flex items-center gap-2`} rel="noopener me" target="_blank" data-social={network || undefined}>
                  <Icon name="open_in_new" size={16} />
                  {partText(item.content, lang, "label") || name}
                </a>
              );
            })}
          </nav>
        );
      default:
        return null;
    }
  };
  return (
    <>
    <footer className="on-dark bg-midnight text-night-text">
      <div className={`mx-auto flex max-w-[1160px] flex-col px-4 sm:px-6 ${full ? "gap-12 pt-16 pb-8" : "gap-10 pt-14 pb-8"}`}>
        <div className={footerTop.row}>
          {doc.sections.filter((section) => section.type === "footerBrand").map(column)}
          <div className={footerTop.columns}>{doc.sections.filter((section) => section.type !== "footerBrand" && !isWide(section)).map(column)}</div>
        </div>
        {doc.sections.filter(isWide).map((section) => (
          <FooterWide key={section.id} name={partText(section.content, lang, "name") || partText(section.content, lang, "heading")} heading={partText(section.content, lang, "heading")} {...marks(section)}>
            {section.items.map((item) => (
              <FooterLink key={item.id} lang={lang} link={partValue(item.content, lang, "link")} label={partText(item.content, lang, "label")} signedIn={f.yourDashboard} />
            ))}
          </FooterWide>
        ))}
        {lines.length ? (
          <div className="flex flex-col gap-2 text-[15px]">
            {lines.map((line) => {
              const link = partValue(line.content, lang, "link");
              const words = partText(line.content, lang, "text");
              return (
                <p key={line.id} className="m-0" {...marks(line)}>
                  {link ? <FooterLink lang={lang} link={link} label={words} signedIn={f.yourDashboard} /> : words}
                </p>
              );
            })}
          </div>
        ) : null}
        <LanguageList lang={lang} labels={languageLabels(lang)} tone="dark" className="text-[15px]" />
        <div className="flex flex-wrap justify-between gap-3 border-t border-night-line pt-6 text-sm">
          <span>
            {legalLine()}
            {/* 287 Opens the cookie banner again, while a pixel is set (nothing in the page until then). */}
            <CookieSettingsButton lang={lang} className="ms-4 text-sm text-night-text hover:text-white hover:underline" />
          </span>
          {full ? (
            <span className="max-w-[640px]">{text("trademarks", f.trademarks)}</span>
          ) : (
            <WhatsAppLink lines={contact.lines} className="text-night-text no-underline hover:text-white hover:underline" text={text("whatsappLine", f.whatsappLine)} />
          )}
        </div>
        <CompanyNotice text={companyNotice(lang)} className="text-night-text" />
      </div>
    </footer>
    {full ? <LiveActivity lang={lang} /> : null}
    </>
  );
}
