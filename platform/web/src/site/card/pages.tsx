import "server-only";
import type { CSSProperties, ReactNode } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { WhatsAppMark } from "@/components/brand-marks";
import { Icon } from "@/components/icon";
import { QrCode } from "@/components/qr-code";
import { LANG_INFO, LANGS, type Lang } from "@/i18n/config";
import { formatMessage } from "@/i18n/format";
import { localePath } from "@/i18n/paths";
import { adminCan } from "@/lib/auth/session";
import { cardPath, textIn } from "@/lib/cards/lang";
import { cardAt, phoneDigits } from "@/lib/cards/rules";
import { SOCIAL_NAMES, YALLAPP_SITE, type BusinessCard } from "@/lib/cards/types";
import { whatsappUrl } from "@/lib/contact-lines";
import { appUrl } from "@/lib/env";
import { CardDocumentLang, CardLangSwitch, CardShare } from "./client";
import { shownCards } from "./load";
import { CARD_WORDS, type CardWords } from "./text";
import "./card.css";

/**
 * 290 The pages an NFC card opens: /card lists every published card as a
 * big tile, and /card/{slug} is one card (save the contact, WhatsApp, call,
 * email, book a call, the work, the links and sharing). The same pages
 * answer /ar/card… and /tr/card…; without a language in the address
 * (`auto`), the visitor's is used and the links keep none either.
 * Calm on purpose: no site header or footer, the brand's colours only, and
 * motion only for people who haven't asked for less (card.css).
 */

const NO_INDEX = { index: false, follow: false } as const;

/** Where a link goes from this page: to the same language's address, or none where the page has none. */
const pathFor = (lang: Lang, auto: boolean, slug?: string) => cardPath(auto ? null : lang, slug);

/** The switch's links: the English page has no language in its address; the choice is remembered (client.tsx). */
const langPaths = (slug?: string) => Object.fromEntries(LANGS.map((l) => [l, cardPath(l, slug)])) as Record<Lang, string>;

/** A link to one of the site's own pages in the page's language (yallapp.com.tr → yallapp.com.tr/ar); other addresses as they are. */
function siteLink(lang: Lang, url: string): string {
  if (!url.startsWith(YALLAPP_SITE)) return url;
  const path = url.slice(YALLAPP_SITE.length) || "/";
  return path.startsWith("/") ? `${YALLAPP_SITE}${localePath(lang, path).replace(/^\/$/, "")}` : url;
}

const rise = (i: number) => ({ "--i": i }) as CSSProperties;

/** A file of public/, which next/image sizes; uploads (made small before they're sent) and addresses elsewhere are shown as they are. */
const publicFile = (src: string) => src.startsWith("/") && !src.startsWith("/api/") && !src.startsWith("//");

function initials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  return (words.length > 1 ? `${words[0]![0]}${words[words.length - 1]![0]}` : (words[0]?.slice(0, 2) ?? "")).toUpperCase();
}

/** A card's photo or logo, round for a person; its initials when it has none. Decorative: the name is beside it. */
function CardPhoto({ card, name, size, className, priority = false }: { card: BusinessCard; name: string; size: number; className: string; priority?: boolean }) {
  const shape = card.kind === "company" ? "is-logo" : "is-person";
  if (!card.photo) {
    return (
      <span aria-hidden="true" className={`${className} ${shape} nc-mono`}>
        {initials(name)}
      </span>
    );
  }
  if (publicFile(card.photo)) {
    return (
      <span className={`${className} ${shape}`}>
        <Image src={card.photo} alt="" width={size} height={size} sizes={`${size}px`} priority={priority} />
      </span>
    );
  }
  return (
    <span className={`${className} ${shape}`}>
      {/* eslint-disable-next-line @next/next/no-img-element -- an upload or an address elsewhere, as it is */}
      <img src={card.photo} alt="" width={size} height={size} loading={priority ? "eager" : "lazy"} decoding="async" />
    </span>
  );
}

/** "Made with Yallapp", small, at the bottom. */
function MadeWith({ lang, w }: { lang: Lang; w: CardWords }) {
  const [before, after] = w.madeWith.split("{brand}");
  return (
    <footer className="nc-foot">
      <span>
        {before}
        <a href={siteLink(lang, YALLAPP_SITE)} className="nc-foot-link" dir="ltr">
          Yallapp<span aria-hidden="true" className="nc-dot" />
        </a>
        {after}
      </span>
    </footer>
  );
}

function Frame({ lang, auto, children }: { lang: Lang; auto: boolean; children: ReactNode }) {
  return (
    // The site's colours, which follow the phone's dark mode like its other pages (globals.css `data-site-theme`).
    <div className="nc" lang={lang} dir={LANG_INFO[lang].dir} data-site-theme="" data-card-lang={lang}>
      {auto ? <CardDocumentLang lang={lang} /> : null}
      {children}
    </div>
  );
}

// ---------------------------------------------------------------------------
// /card

export function cardHubMetadata(lang: Lang, auto: boolean): Metadata {
  const w = CARD_WORDS[lang];
  return {
    title: w.hubMetaTitle,
    description: w.hubMetaDescription,
    robots: NO_INDEX,
    openGraph: { type: "website", siteName: "Yallapp", locale: LANG_INFO[lang].ogLocale, url: pathFor(lang, auto), title: `${w.hubMetaTitle} · Yallapp`, description: w.hubMetaDescription },
    twitter: { card: "summary_large_image", title: `${w.hubMetaTitle} · Yallapp`, description: w.hubMetaDescription },
  };
}

export async function CardHubPage({ lang, auto }: { lang: Lang; auto: boolean }) {
  const w = CARD_WORDS[lang];
  const cards = (await shownCards()).filter((c) => c.published);
  return (
    <Frame lang={lang} auto={auto}>
      <header className="nc-hero">
        <div className="nc-wrap">
          <div className="nc-bar">
            <a href={siteLink(lang, YALLAPP_SITE)} className="nc-brand">
              {/* eslint-disable-next-line @next/next/no-img-element -- the SVG wordmark needs no optimising */}
              <img src="/brand/yallapp-logo-reversed-transparent.svg" alt="Yallapp" width={92} height={30} />
            </a>
            <CardLangSwitch lang={lang} paths={langPaths()} label={w.languages} />
          </div>
          <div className="nc-hub-intro">
            <p className="nc-eyebrow nc-rise" style={rise(0)}>
              <span aria-hidden="true" className="nc-dot" />
              {w.hubEyebrow}
            </p>
            <h1 className="nc-hub-title nc-rise" style={rise(1)}>
              {w.hubTitle}
            </h1>
            <p className="nc-hub-line nc-rise" style={rise(2)}>
              {w.hubLine}
            </p>
          </div>
        </div>
      </header>
      <main className="nc-wrap nc-body nc-body-hub">
        {cards.length ? (
          <ul className="nc-tiles">
            {cards.map((card, i) => {
              const name = textIn(lang, card.name);
              const title = textIn(lang, card.title);
              return (
                <li key={card.id} className="nc-rise" style={rise(i + 3)}>
                  <Link href={pathFor(lang, auto, card.slug)} className="nc-tile nc-press" aria-label={formatMessage(lang, w.openCard, { name })} data-card-tile={card.slug}>
                    <CardPhoto card={card} name={name} size={72} className="nc-tile-photo" priority={i < 2} />
                    <span className="nc-tile-text">
                      <span className="nc-tile-name">{name}</span>
                      {title ? <span className="nc-tile-title">{title}</span> : null}
                      {card.kind === "company" ? <span className="nc-chip">{w.company}</span> : null}
                    </span>
                    <span aria-hidden="true" className="nc-tile-go">
                      <Icon name="arrow_forward" size={20} />
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="nc-empty">{w.hubEmpty}</p>
        )}
        <MadeWith lang={lang} w={w} />
      </main>
    </Frame>
  );
}

// ---------------------------------------------------------------------------
// /card/{slug}

/** The card at an address: its page, a redirect from an old address, or "not found" (hidden cards only for the team, with ?preview=1). */
async function cardFor(lang: Lang, auto: boolean, slug: string, preview: boolean): Promise<BusinessCard> {
  const found = cardAt(await shownCards(), slug);
  if (!found) notFound();
  if (found.moved) permanentRedirect(pathFor(lang, auto, found.card.slug));
  if (!found.card.published && !(preview && (await adminCan("view")))) notFound();
  return found.card;
}

export async function cardMetadata(lang: Lang, auto: boolean, slug: string): Promise<Metadata> {
  const found = cardAt(await shownCards(), slug);
  if (!found || !found.card.published) return { robots: NO_INDEX };
  const card = found.card;
  const w = CARD_WORDS[lang];
  const name = textIn(lang, card.name);
  const title = textIn(lang, card.title);
  const bio = textIn(lang, card.bio);
  const heading = [name, title].filter(Boolean).join(" · ");
  const description = bio ? (bio.length > 160 ? `${bio.slice(0, 157).replace(/\s+\S*$/, "")}…` : bio) : title ? formatMessage(lang, w.metaDescriptionTitle, { title }) : formatMessage(lang, w.metaDescription, { name });
  return {
    title: { absolute: heading },
    description,
    robots: NO_INDEX,
    openGraph: { type: "profile", siteName: "Yallapp", locale: LANG_INFO[lang].ogLocale, url: pathFor(lang, auto, card.slug), title: heading, description },
    twitter: { card: "summary_large_image", title: heading, description },
  };
}

function hostOf(url: string): string {
  try {
    return new URL(url).host.replace(/^www\./, "");
  } catch {
    return url;
  }
}

export async function CardPage({ lang, auto, slug, preview }: { lang: Lang; auto: boolean; slug: string; preview: boolean }) {
  const card = await cardFor(lang, auto, slug, preview);
  const w = CARD_WORDS[lang];
  const name = textIn(lang, card.name);
  const title = textIn(lang, card.title);
  const bio = textIn(lang, card.bio);
  const location = textIn(lang, card.location);
  // The address the card is shared and scanned at: without a language, so each visitor gets their own.
  const shareUrl = `${appUrl()}${cardPath(null, card.slug)}`;
  const vcf = `${cardPath(null, card.slug)}/contact.vcf?lang=${lang}`;

  const quick: { key: string; href: string; label: string; icon: ReactNode; external?: boolean }[] = [];
  if (card.whatsapp) quick.push({ key: "whatsapp", href: whatsappUrl(card.whatsapp), label: w.whatsapp, icon: <WhatsAppMark size={22} />, external: true });
  if (card.phone) quick.push({ key: "call", href: `tel:${phoneDigits(card.phone)}`, label: w.call, icon: <Icon name="call" size={22} /> });
  if (card.email) quick.push({ key: "email", href: `mailto:${card.email}`, label: w.email, icon: <Icon name="mail" size={22} /> });
  const book = card.bookingUrl ?? (card.whatsapp ? `${whatsappUrl(card.whatsapp)}?text=${encodeURIComponent(formatMessage(lang, w.bookMessage, { name }))}` : null);
  const work = card.portfolio;
  // The sections come in one after another (card.css `.nc-rise`), after the name and title.
  let order = 4;
  const next = () => rise(order++);

  return (
    <Frame lang={lang} auto={auto}>
      <header className="nc-hero nc-hero-card">
        <div className="nc-wrap">
          <div className="nc-bar">
            <Link href={pathFor(lang, auto)} className="nc-back">
              <Icon name="arrow_back" size={20} />
              {w.allCards}
            </Link>
            <CardLangSwitch lang={lang} paths={langPaths(card.slug)} label={w.languages} />
          </div>
          <div className="nc-profile">
            <CardPhoto card={card} name={name} size={112} className="nc-photo nc-rise" priority />
            <h1 className="nc-name nc-rise" style={rise(1)}>
              {name}
            </h1>
            {title ? (
              <p className="nc-role nc-rise" style={rise(2)}>
                {title}
              </p>
            ) : null}
            {location ? (
              <p className="nc-place nc-rise" style={rise(3)}>
                <Icon name="location_on" size={18} />
                <span className="sr-only">{w.location}: </span>
                {location}
              </p>
            ) : null}
          </div>
        </div>
      </header>

      <main className="nc-wrap nc-body">
        {!card.published ? (
          <p role="status" className="nc-hidden">
            <Icon name="visibility_off" size={18} />
            {w.hidden}
          </p>
        ) : null}

        <section className="nc-panel nc-actions nc-rise" style={next()} aria-label={w.saveContact}>
          {/* No `download`: iPhones open a contact card in Contacts, which a download would skip. */}
          <a href={vcf} className="nc-save nc-press" aria-label={formatMessage(lang, w.saveContactLabel, { name })} data-card-save="">
            <Icon name="person_add" size={22} />
            {w.saveContact}
          </a>
          {quick.length ? (
            <ul className="nc-quick" style={{ "--n": quick.length } as CSSProperties}>
              {quick.map((q) => (
                <li key={q.key}>
                  <a href={q.href} className="nc-quick-btn nc-press" data-card-action={q.key} {...(q.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
                    {q.icon}
                    <span>{q.label}</span>
                  </a>
                </li>
              ))}
            </ul>
          ) : null}
          {book ? (
            <a href={book} target="_blank" rel="noopener noreferrer" className="nc-btn nc-btn-line nc-book nc-press" data-card-action="book">
              <Icon name="event_available" size={20} />
              {w.book}
            </a>
          ) : null}
        </section>

        {bio ? (
          <section className="nc-section nc-rise" style={next()} aria-labelledby="nc-about">
            <h2 id="nc-about" className="nc-h2">
              {w.about}
            </h2>
            <p className="nc-bio">{bio}</p>
          </section>
        ) : null}

        {card.website || card.socials.length ? (
          <section className="nc-section nc-rise" style={next()} aria-labelledby="nc-links">
            <h2 id="nc-links" className="nc-h2">
              {w.links}
            </h2>
            {card.website ? (
              <a href={siteLink(lang, card.website)} target="_blank" rel="noopener noreferrer" className="nc-row nc-press" data-card-action="website">
                <span aria-hidden="true" className="nc-row-icon">
                  <Icon name="public" size={20} />
                </span>
                <span className="nc-row-text">
                  <span className="nc-row-label">{w.website}</span>
                  <span className="nc-row-value" dir="ltr">
                    {hostOf(card.website)}
                  </span>
                </span>
                <Icon name="north_east" size={18} className="nc-row-go" />
              </a>
            ) : null}
            {card.socials.length ? (
              <ul className="nc-socials">
                {card.socials.map((s) => (
                  <li key={s.network}>
                    <a href={s.url} target="_blank" rel="noopener noreferrer me" className="nc-social nc-press" data-card-social={s.network}>
                      {SOCIAL_NAMES[s.network]}
                      <Icon name="north_east" size={16} />
                    </a>
                  </li>
                ))}
              </ul>
            ) : null}
          </section>
        ) : null}

        {work.length ? (
          <section className="nc-section nc-rise" style={next()} aria-labelledby="nc-work">
            <h2 id="nc-work" className="nc-h2">
              {card.kind === "company" ? w.workCompany : w.workPerson}
            </h2>
            <ul className="nc-work">
              {work.map((item) => {
                const itemTitle = textIn(lang, item.title);
                const line = textIn(lang, item.line);
                const body = (
                  <>
                    <span className="nc-work-pic">
                      {publicFile(item.image) ? (
                        <Image src={item.image} alt="" fill sizes="(max-width: 640px) 80vw, 300px" />
                      ) : (
                        // eslint-disable-next-line @next/next/no-img-element -- an upload or an address elsewhere, as it is
                        <img src={item.image} alt="" loading="lazy" decoding="async" />
                      )}
                    </span>
                    <span className="nc-work-text">
                      <span className="nc-work-title">{itemTitle}</span>
                      {line ? <span className="nc-work-line">{line}</span> : null}
                    </span>
                    {item.url ? <Icon name="north_east" size={18} className="nc-work-go" /> : null}
                  </>
                );
                return (
                  <li key={item.id}>
                    {item.url ? (
                      <a href={siteLink(lang, item.url)} target="_blank" rel="noopener noreferrer" className="nc-work-item nc-press" aria-label={formatMessage(lang, w.openWork, { title: itemTitle })}>
                        {body}
                      </a>
                    ) : (
                      <div className="nc-work-item">{body}</div>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>
        ) : null}

        <section className="nc-panel nc-share nc-rise" style={next()} aria-label={w.share}>
          <div className="nc-qr">
            <QrCode value={shareUrl} label={formatMessage(lang, w.scanLabel, { name })} size={112} className="rounded-md" />
          </div>
          <div className="nc-share-text">
            <p className="nc-scan">{w.scan}</p>
            <CardShare url={shareUrl} title={formatMessage(lang, w.shareTitle, { name })} words={{ share: w.share, copy: w.copy, copied: w.copied }} />
          </div>
        </section>

        <MadeWith lang={lang} w={w} />
      </main>
    </Frame>
  );
}
