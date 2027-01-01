import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { cache } from "react";
import { AccountLink } from "@/components/account-link";
import { PhoneFrame } from "@/components/device-frame";
import { Icon } from "@/components/icon";
import type { IconName } from "@/components/icon-names";
import { CurrencyNote, planLimitLinesFor, planStoresLineFor, Price, withPrice } from "@/components/plan-cards";
import { newYearCopyFor } from "@/content/occasions";
import { signUpWithPlan } from "@/lib/billing/chosen-plan";
import type { OccasionRecord } from "@/lib/data/types";
import { planFor, screenAltFor } from "@/lib/marketing-lang";
import { linesBeside } from "@/lib/plan-highlights";
import { hasFeature, type PlanInfo, type PriceView, type SupportLevel } from "@/lib/plans";
import type { JsonLd } from "@/lib/seo";
import { siteTrial, type SiteTrial } from "@/lib/site-trial";
import { siteTexts } from "@/lib/studio-only";
import { formatMessage, messagesFor, type Lang } from "@/i18n";
import { localePath } from "@/i18n/paths";
import { CopyCode, NewYearCountdown } from "./new-year-client";
import { Snow } from "./new-year-motion";
import { newYearOccasion, newYearPrices, newYearShown } from "./new-year-load";
import { bundleCheckoutPath, bundleSavings, newYearValues, planPricingPath, shownChoices, type BundlePrice } from "./new-year-offer";
import { NEW_YEAR_PATH, type NewYearText } from "./new-year-types";
import { occasionView, percentText, type OccasionView } from "./offer";
import { HERO_SCREENS } from "./shape";
import "./new-year.css";
import { seoPageMetadata } from "@/lib/seo-bot/overrides";
import { OccasionFrame } from "@/site/occasion-sections";
import { TemplateBody } from "@/site/page-templates";
import { TrialNote, TrialPrice } from "@/site/trial";

/**
 * 253 New Year's page, /new-year in every language: one bundle on Yallapp
 * Studio's plan the team named Business (Admin › Occasions keeps which),
 * its yearly price with one code and its lifetime price with another, and
 * a website built for the buyer in partnership with webek.org. A calendar
 * page with the offer's last day and a countdown to its last second
 * (23:59:59 in Istanbul), the bundle's four parts, the two choices at the
 * prices the payment form charges (./new-year-offer.ts), the steps, the
 * terms and the questions. Before the team turns it on, or once it is over,
 * the page still explains the bundle, without prices, codes or countdown.
 * Flat colours of the site's design kit (globals.css), Material Symbols
 * Rounded and real screens of apps designed in Studio (public/screens).
 */

type Fill = (text: string, extra?: Record<string, string>) => string;

export interface NewYearData {
  occasion: OccasionRecord;
  plan: PlanInfo | null;
  planName: string;
  prices: BundlePrice[];
  priceView: PriceView;
  /** 320 The free trial of an account's first plan, while there is one. */
  trial: SiteTrial | null;
}

function filler(lang: Lang, occasion: OccasionRecord, planName: string): Fill {
  const values = newYearValues(lang, occasion, planName);
  return (text, extra = {}) => formatMessage(lang, text, { ...values, ...extra });
}

/** The page's questions and answers (and its FAQPage data); once it's over, the ones naming a code are left out. */
export function newYearFaq(t: NewYearText, fill: Fill, on = true): { q: string; a: string }[] {
  return t.faq.items.filter((item) => on || !/\{code(Yearly|Lifetime)\}/.test(`${item.q} ${item.a}`)).map((item) => ({ q: fill(item.q), a: fill(item.a) }));
}

export async function newYearMetadata(lang: Lang, now: Date = new Date()): Promise<Metadata> {
  const { occasion, plan, planName } = await newYearOccasion(now);
  const view = occasionView(occasion, now);
  const { say } = await siteTexts(lang);
  const t = say(newYearCopyFor(lang, await newYearShown(occasion, plan, view.on)));
  const fill = filler(lang, occasion, planName);
  return seoPageMetadata(lang, {
    title: fill(view.on ? t.meta.title : t.meta.titleOver),
    description: fill(view.on ? t.meta.description : t.meta.descriptionOver),
    path: NEW_YEAR_PATH,
    image: `${NEW_YEAR_PATH}/opengraph-image`,
  });
}

/** One schema.org Offer per choice while the offer is on, at its price with the code; none once it's over. */
export function newYearOfferLd(base: string, lang: Lang, view: OccasionView, planName: string, prices: BundlePrice[]): JsonLd[] {
  if (!view.on) return [];
  const t = newYearCopyFor(lang);
  const fill = filler(lang, view.occasion, planName);
  return prices.map((p) => ({
    "@context": "https://schema.org",
    "@type": "Offer",
    url: `${base}${localePath(lang, NEW_YEAR_PATH)}`,
    name: `${fill("Yallapp Studio {plan}")}: ${p.key === "12" ? t.choices.yearly : t.choices.lifetime}`,
    description: fill(t.meta.description),
    category: "subscription",
    price: (p.offer.cents / 100).toFixed(2),
    priceCurrency: p.offer.currency,
    validFrom: view.start.toISOString(),
    validThrough: view.end.toISOString(),
    priceValidUntil: view.occasion.endsOn,
    availability: view.state === "live" ? "https://schema.org/InStock" : "https://schema.org/PreOrder",
    seller: { "@id": `${base}/#organization` },
    itemOffered: { "@type": "Service", name: fill("Yallapp Studio {plan}"), serviceType: "Mobile app builder subscription" },
  }));
}

function Phone({ screen, alt, className = "", priority = false }: { screen: (typeof HERO_SCREENS)[number]; alt: string; className?: string; priority?: boolean }) {
  return (
    <div className={`ny-phone ${className}`}>
      <PhoneFrame className="w-full" data-screen={screen}>
        <Image src={`/screens/${screen}.png`} alt={alt} fill sizes="(max-width: 640px) 34vw, 200px" priority={priority} className="object-cover object-top" />
      </PhoneFrame>
    </div>
  );
}

/** A five-pointed star centred on (cx, cy). */
function starPath(cx: number, cy: number, outer: number, inner: number): string {
  return Array.from({ length: 10 }, (_, i) => {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const r = i % 2 ? inner : outer;
    return `${i ? "L" : "M"}${(cx + Math.cos(a) * r).toFixed(1)} ${(cy + Math.sin(a) * r).toFixed(1)}`;
  }).join(" ") + " Z";
}

/** The tree's three tiers, top to bottom: their apex, base half-width and base line. */
const TIERS = [
  { top: 70, half: 78, base: 168 },
  { top: 120, half: 118, base: 252 },
  { top: 182, half: 158, base: 346 },
] as const;

/** Its baubles and lights: where they hang, their colour and size. */
const BAUBLES = [
  { x: 172, y: 150, c: "red", r: 9 },
  { x: 226, y: 138, c: "gold", r: 7 },
  { x: 140, y: 228, c: "gold", r: 10 },
  { x: 206, y: 214, c: "ivory", r: 7 },
  { x: 262, y: 236, c: "red", r: 9 },
  { x: 108, y: 320, c: "red", r: 11 },
  { x: 178, y: 300, c: "gold", r: 9 },
  { x: 236, y: 326, c: "ivory", r: 8 },
  { x: 292, y: 308, c: "gold", r: 11 },
] as const;

/**
 * 253 The opening's Christmas tree: three faceted tiers in pine, gold
 * garlands running along them, baubles and lights twinkling in turn, the
 * star on top with sparkles round it, and the presents underneath. Pure
 * SVG in flat colours (new-year.css draws and moves it), decorative only:
 * the offer's last day is the gift tag's text beside it.
 */
function ChristmasTree() {
  const cx = 200;
  return (
    <svg aria-hidden="true" className="ny-tree" viewBox="0 0 400 470">
      <ellipse cx={cx} cy={432} rx={176} ry={20} className="ny-tree-snow" />
      <rect x={cx - 16} y={340} width={32} height={46} rx={4} className="ny-tree-trunk" />
      {TIERS.map((t, i) => (
        <g key={i} className="ny-tree-tier">
          <path d={`M${cx} ${t.top} L${cx - t.half} ${t.base} Q${cx} ${t.base + 22} ${cx + t.half} ${t.base} Z`} className="ny-tree-light" />
          <path d={`M${cx} ${t.top} L${cx} ${t.base + 11} Q${cx + t.half * 0.55} ${t.base + 14} ${cx + t.half} ${t.base} Z`} className="ny-tree-dark" />
        </g>
      ))}
      {[
        "M150 160 Q205 182 252 150",
        "M118 236 Q200 268 296 226",
        "M74 326 Q196 368 336 318",
      ].map((d, i) => (
        <path key={d} d={d} className="ny-garland" style={vars({ "--i": i })} />
      ))}
      {BAUBLES.map((b, i) => (
        <g key={i} className={`ny-bauble ny-bauble-${b.c}`} style={vars({ "--i": i })}>
          <circle cx={b.x} cy={b.y} r={b.r} />
          <circle cx={b.x - b.r * 0.35} cy={b.y - b.r * 0.35} r={b.r * 0.28} className="ny-bauble-shine" />
        </g>
      ))}
      <g className="ny-star">
        <path d={starPath(cx, 58, 30, 12)} className="ny-star-body" />
        {[
          [cx - 46, 40, 0],
          [cx + 48, 30, 1],
          [cx + 30, 96, 2],
          [cx - 34, 88, 3],
        ].map(([x, y, k]) => (
          <path key={k} d={`M${x} ${y! - 9} L${x! + 2} ${y! - 2} L${x! + 9} ${y} L${x! + 2} ${y! + 2} L${x} ${y! + 9} L${x! - 2} ${y! + 2} L${x! - 9} ${y} L${x! - 2} ${y! - 2} Z`} className="ny-sparkle" style={vars({ "--i": k! })} />
        ))}
      </g>
      {[
        { x: 70, y: 372, w: 74, h: 56, box: "red", ribbon: "gold" },
        { x: 254, y: 386, w: 82, h: 44, box: "gold", ribbon: "red" },
        { x: 150, y: 396, w: 56, h: 36, box: "ivory", ribbon: "green" },
      ].map((g, i) => (
        <g key={i} className={`ny-gift ny-gift-${g.box} ny-ribbon-${g.ribbon}`} style={vars({ "--i": i })}>
          <rect x={g.x} y={g.y} width={g.w} height={g.h} rx={4} className="ny-gift-box" />
          <rect x={g.x} y={g.y} width={g.w} height={10} rx={3} className="ny-gift-lid" />
          <rect x={g.x + g.w / 2 - 5} y={g.y} width={10} height={g.h} className="ny-gift-ribbon" />
          <path d={`M${g.x + g.w / 2} ${g.y} q-18 -16 -22 -4 q4 10 22 4 q18 -16 22 -4 q-4 10 -22 4`} className="ny-gift-bow" />
        </g>
      ))}
    </svg>
  );
}

/** The tree with the offer's last day on a gift tag. */
function TreeScene({ t, fill, tag }: { t: NewYearText; fill: Fill; tag: boolean }) {
  // 253 The tree stands in every state; the tag with the last day only while the offer is on or about to start.
  if (!tag) {
    return (
      <div className="ny-scene" aria-hidden="true">
        <ChristmasTree />
      </div>
    );
  }
  return (
    <figure className="ny-scene">
      <ChristmasTree />
      <figcaption className="ny-tag">
        <span aria-hidden="true" className="ny-tag-hole" />
        <span className="ny-tag-label">{t.hero.lastDay}</span>
        <span className="ny-tag-day">{fill("{end}")}</span>
        <span className="ny-tag-time">
          <Icon name="schedule" size={16} />
          {t.hero.endsAt}
        </span>
      </figcaption>
    </figure>
  );
}

/** 253 One icon per service the title counts (new-year-<lang>.ts `hero.services`). */
const SERVICE_ICONS: IconName[] = ["dashboard_customize", "rocket_launch", "chat", "web", "public", "devices"];

const LIGHT_COLORS = ["gold", "red", "green", "ivory"] as const;

/** A string of lights across the top of the opening, twinkling one after another. */
function Lights() {
  const bulbs = Array.from({ length: 22 }, (_, i) => i);
  return (
    <svg aria-hidden="true" className="ny-lights" data-bleed="" viewBox="0 0 1440 90" preserveAspectRatio="none">
      <path className="ny-lights-wire" d="M0 18 Q 120 62 240 22 T 480 22 T 720 22 T 960 22 T 1200 22 T 1440 18" />
      {bulbs.map((i) => {
        const x = 30 + i * 66;
        const y = 22 + Math.abs(Math.sin((i * Math.PI) / 3.6)) * 30;
        return (
          <g key={i} className={`ny-bulb ny-bulb-${LIGHT_COLORS[i % 4]}`} style={vars({ "--i": i })} transform={`translate(${x} ${y})`}>
            <rect x="-3" y="-2" width="6" height="6" rx="1" className="ny-bulb-cap" />
            <ellipse cx="0" cy="11" rx="6" ry="9" className="ny-bulb-glass" />
          </g>
        );
      })}
    </svg>
  );
}

/** Three baubles hanging over the opening, swinging slowly. */
function Ornaments() {
  return (
    <div aria-hidden="true" className="ny-ornaments" data-bleed="">
      {[
        { k: "a", len: 64, tone: "red" },
        { k: "b", len: 104, tone: "gold" },
        { k: "c", len: 36, tone: "green" },
      ].map((o) => (
        <span key={o.k} className={`ny-ornament ny-ornament-${o.k} ny-ornament-${o.tone}`} style={vars({ "--len": `${o.len}px` })}>
          <span className="ny-ornament-string" />
          <svg viewBox="0 0 60 70" className="ny-ornament-ball">
            <rect x="23" y="0" width="14" height="9" rx="2" className="ny-ornament-cap" />
            <circle cx="30" cy="38" r="28" className="ny-ornament-body" />
            <path d="M6 32 Q30 44 54 32" className="ny-ornament-band" />
            <path d="M4 44 Q30 56 56 44" className="ny-ornament-band" />
            <circle cx="20" cy="26" r="5" className="ny-ornament-shine" />
          </svg>
        </span>
      ))}
    </div>
  );
}

/** Fireworks over the closing, three bursts in turn. */
function Fireworks() {
  const rays = Array.from({ length: 12 }, (_, i) => (i * Math.PI * 2) / 12);
  return (
    <svg aria-hidden="true" className="ny-fireworks" data-bleed="" viewBox="0 0 1200 420" preserveAspectRatio="xMidYMid slice">
      {[
        { x: 220, y: 140, tone: "gold" },
        { x: 960, y: 110, tone: "red" },
        { x: 640, y: 70, tone: "ivory" },
      ].map((b, k) => (
        <g key={k} className={`ny-burst ny-burst-${b.tone}`} style={vars({ "--k": k })} transform={`translate(${b.x} ${b.y})`}>
          {rays.map((a, i) => (
            <line key={i} x1={Math.cos(a) * 14} y1={Math.sin(a) * 14} x2={Math.cos(a) * 64} y2={Math.sin(a) * 64} />
          ))}
        </g>
      ))}
    </svg>
  );
}

export function Hero({ lang, t, view, fill, serverNow, planId }: { lang: Lang; t: NewYearText; view: OccasionView; fill: Fill; serverNow: Date; planId: string | null }) {
  const live = view.state === "live";
  const title = live || view.state === "upcoming" ? fill(t.hero.title) : view.state === "ended" ? t.hero.overTitle : t.hero.offTitle;
  const lead = live || view.state === "upcoming" ? fill(t.hero.lead) : fill(view.state === "ended" ? t.hero.overText : t.hero.offText);
  const pricing = planPricingPath(lang, planId);
  return (
    <section className="ny-hero" aria-labelledby="ny-title" data-occasion-state={view.state}>
      <span aria-hidden="true" className="ny-hero-year" dir="ltr" data-bleed="">
        {view.occasion.endsOn.slice(0, 4)}
      </span>
      <Snow />
      <Lights />
      <Ornaments />
      <div className="ny-wrap ny-hero-grid">
        <div className="ny-hero-copy">
          <span className="ny-pill" data-reveal="">
            <Icon name="celebration" size={18} />
            {fill(t.hero.eyebrow)}
          </span>
          <h1 id="ny-title" className="ny-h1" data-reveal="" style={vars({ "--i": 1 })}>
            {/* 253 The title's number ("6 exclusive services") in gold. */}
            {title.split(/(\d+)/).map((part, i) =>
              /^\d+$/.test(part) ? (
                <span key={i} className="ny-h1-num" dir="ltr">
                  {part}
                </span>
              ) : (
                part
              ),
            )}
          </h1>
          <p className="ny-lead" data-reveal="" style={vars({ "--i": 2 })}>
            {lead}
          </p>
          {view.on ? (
            <ol className="ny-services" data-reveal="" data-services="" style={vars({ "--i": 3 })}>
              {t.hero.services.map((service, i) => (
                <li key={service} className="ny-rise" style={vars({ "--j": i })}>
                  <span className="ny-service-icon">
                    <Icon name={SERVICE_ICONS[i] ?? "check"} size={18} />
                  </span>
                  {fill(service)}
                </li>
              ))}
            </ol>
          ) : null}
          {/* 253 While the offer is on, only its choices; before and after it, the one plan's card on the pricing page. */}
          {view.on ? (
            <div className="ny-cta-row" data-reveal="" style={vars({ "--i": 4 })}>
              <a href="#choices" className="ny-btn ny-btn-ember">
                {t.hero.seeChoices}
                <Icon name="arrow_downward" size={20} />
              </a>
            </div>
          ) : pricing ? (
            <div className="ny-cta-row" data-reveal="" style={vars({ "--i": 4 })}>
              <Link href={pricing} className="ny-btn ny-btn-ember" data-plan-pricing="">
                {fill(t.hero.seePricing)}
                <Icon name="arrow_forward" size={20} />
              </Link>
            </div>
          ) : null}
        </div>
        {/* 253 The tree in every state (before the team turns it on and once it is over too); the countdown while it is live. */}
        <div className="ny-hero-side" data-reveal="" style={vars({ "--i": 2 })}>
            <TreeScene t={t} fill={fill} tag={view.on} />
            {live ? (
              <NewYearCountdown
                lang={lang}
                to={new Date(view.end.getTime() + 1).toISOString()}
                serverNow={serverNow.toISOString()}
                words={{ heading: t.countdown.endsIn, days: t.countdown.days, hours: t.countdown.hours, minutes: t.countdown.minutes, seconds: t.countdown.seconds, label: t.countdown.label }}
              />
            ) : null}
        </div>
      </div>
    </section>
  );
}

const vars = (v: Record<string, string | number>) => v as React.CSSProperties;

function SectionHead({ id, eyebrow, title, text }: { id: string; eyebrow?: string; title: string; text?: string }) {
  return (
    <div className="ny-head" data-reveal="">
      {eyebrow ? <span className="ny-eyebrow">{eyebrow}</span> : null}
      <h2 id={id} className="ny-h2">
        {title}
      </h2>
      {text ? <p className="ny-sub">{text}</p> : null}
    </div>
  );
}

const SUPPORT_KEY: Record<SupportLevel, "supportEmail" | "supportWhatsapp" | "supportPriority" | "supportDedicated"> = {
  email: "supportEmail",
  whatsapp: "supportWhatsapp",
  priority: "supportPriority",
  dedicated: "supportDedicated",
};

function Part({ icon, title, text, items, className = "", badge, children }: { icon: IconName; title: string; text: string; items?: { icon: IconName; text: string }[]; className?: string; badge?: string; children?: React.ReactNode }) {
  return (
    <li className={`ny-part ${className}`} data-reveal="">
      <span className="ny-part-icon">
        <Icon name={icon} size={26} />
      </span>
      {badge ? <span className="ny-badge">{badge}</span> : null}
      <h3>{title}</h3>
      <p>{text}</p>
      {items?.length ? (
        <ul className="ny-part-items">
          {items.map((item, i) => (
            <li key={item.text} className="ny-rise" style={vars({ "--j": i })}>
              <Icon name={item.icon} size={18} />
              {item.text}
            </li>
          ))}
        </ul>
      ) : null}
      {children}
    </li>
  );
}

/** 253 One icon per WABEK Business line (new-year-<lang>.ts `bundle.otp.items`). */
const OTP_ICONS: IconName[] = ["campaign", "inbox", "bolt", "key", "support_agent"];

/** 253 WABEK Business's groups and one icon per line (new-year-<lang>.ts `wabek.groups`). */
const WABEK_GROUP_ICONS: IconName[] = ["campaign", "inbox", "bolt", "key", "hub"];
export const WABEK_ICONS: IconName[][] = [
  ["campaign", "monitoring", "send"],
  ["inbox", "label", "forum", "groups"],
  ["bolt", "schedule", "support_agent"],
  ["key", "verified_user"],
  ["smartphone", "link", "apps", "monitoring", "support_agent"],
];

/** 253 WABEK Business, what its Business plan gives the buyer's business on WhatsApp, and for how long. */
export function Wabek({ t }: { t: NewYearText }) {
  const w = t.wabek;
  return (
    <section className="ny-section ny-wabek-band" aria-labelledby="ny-wabek" id="wabek">
      <div className="ny-wrap">
        <SectionHead id="ny-wabek" eyebrow={w.eyebrow} title={w.title} text={w.text} />
        <ul className="ny-wabek-groups">
          {w.groups.map((g, i) => (
            <li key={g.title} className="ny-wabek-group" data-wabek-group={i} data-reveal="" style={vars({ "--i": i })}>
              <h3>
                <span className="ny-wabek-icon">
                  <Icon name={WABEK_GROUP_ICONS[i] ?? "check"} size={22} />
                </span>
                {g.title}
              </h3>
              <ul>
                {g.items.map((item, j) => (
                  <li key={item} className="ny-rise" style={vars({ "--j": j })}>
                    <Icon name={WABEK_ICONS[i]?.[j] ?? "check"} size={18} />
                    {item}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
        <p className="ny-wabek-period" data-reveal="" data-wabek-period="">
          <Icon name="schedule" size={20} />
          {w.period}
        </p>
      </div>
    </section>
  );
}

export function Bundle({ lang, t, fill, plan }: { lang: Lang; t: NewYearText; fill: Fill; plan: PlanInfo | null }) {
  const alt = screenAltFor(lang);
  const b = t.bundle;
  // What the plan really has, as the team set it (Admin › Plans): its limits, then its lines about anything else (293), Yalla's products only when it includes them.
  const appItems: { icon: IconName; text: string }[] = plan
    ? [
        { icon: "smartphone", text: hasFeature(plan, "ios") ? b.app.ios : b.app.android },
        ...planLimitLinesFor(lang, plan).filter((l) => l.icon !== "smartphone"),
        ...linesBeside(lang, plan, ["users", "languages", "storage", "phones", "publish", "stores", "support"])
          .slice(0, 4)
          .map((text) => ({ icon: "check" as IconName, text })),
      ]
    : [];
  const yallaItems: { icon: IconName; text: string }[] = plan
    ? [
        ...(hasFeature(plan, "yalla_lms") ? [{ icon: "school" as IconName, text: b.yalla.lms }] : []),
        ...(hasFeature(plan, "yalla_theme") ? [{ icon: "palette" as IconName, text: b.yalla.theme }] : []),
        ...(hasFeature(plan, "yalla_exams") ? [{ icon: "quiz" as IconName, text: b.yalla.exams }] : []),
      ]
    : [];
  const support = plan ? messagesFor(lang).pricing[SUPPORT_KEY[plan.limits.support]] : null;
  const careItems: { icon: IconName; text: string }[] = [
    { icon: "rocket_launch", text: b.care.publish },
    ...(plan ? [{ icon: "storefront" as IconName, text: planStoresLineFor(lang, plan) }] : []),
    ...(yallaItems.length ? [{ icon: "sync" as IconName, text: b.care.updates }] : []),
    ...(support ? [{ icon: "support_agent" as IconName, text: formatMessage(lang, b.care.support, { support }) }] : []),
  ];
  return (
    <section className="ny-section" aria-labelledby="ny-bundle" id="bundle">
      <div className="ny-wrap">
        <SectionHead id="ny-bundle" eyebrow={b.eyebrow} title={fill(b.title)} text={fill(b.text)} />
        <div className="ny-bundle-grid">
          <figure className="ny-phones" aria-label={t.hero.screensNote} data-reveal="">
            <Phone screen={HERO_SCREENS[1]} alt={alt[HERO_SCREENS[1]]} className="ny-phone-side" />
            <Phone screen={HERO_SCREENS[0]} alt={alt[HERO_SCREENS[0]]} className="ny-phone-main" priority />
            <Phone screen={HERO_SCREENS[2]} alt={alt[HERO_SCREENS[2]]} className="ny-phone-side" />
            <figcaption>{t.hero.screensNote}</figcaption>
          </figure>
          <ol className="ny-parts">
            <Part icon="dashboard_customize" title={b.app.title} text={fill(b.app.text)} items={appItems} />
            {yallaItems.length ? <Part icon="school" title={b.yalla.title} text={fill(b.yalla.text)} items={yallaItems} /> : null}
            <Part icon="verified" title={b.care.title} text={fill(b.care.text)} items={careItems} />
            <Part
              icon="chat"
              title={b.otp.title}
              text={b.otp.text}
              badge={b.otp.badge}
              className="ny-part-otp"
              items={b.otp.items.map((text, i) => ({ icon: OTP_ICONS[i] ?? "check", text }))}
            >
              <p className="ny-part-period" data-otp-period="">
                <Icon name="schedule" size={18} />
                {b.otp.period}
              </p>
              <a href="#wabek" className="ny-part-link ny-part-link-dark">
                {b.otp.more}
                <Icon name="arrow_downward" size={18} />
              </a>
            </Part>
            <Part icon="web" title={b.website.title} text={b.website.text} badge={b.website.badge} className="ny-part-website">
              <a href="#website" className="ny-part-link">
                {b.website.more}
                <Icon name="arrow_downward" size={18} />
              </a>
            </Part>
          </ol>
        </div>
      </div>
    </section>
  );
}

export function Choices({ lang, t, fill, data, view }: { lang: Lang; t: NewYearText; fill: Fill; data: NewYearData; view: OccasionView }) {
  const c = t.choices;
  if (!view.on) return null;
  const pricing = planPricingPath(lang, data.plan?.id ?? null);
  return (
    <section className="ny-section ny-choices-band" aria-labelledby="ny-choices" id="choices">
      <div className="ny-wrap">
        <SectionHead id="ny-choices" eyebrow={c.eyebrow} title={fill(c.title)} text={fill(c.text)} />
        {data.prices.length && data.plan ? (
          <ul className="ny-choices" data-choices={data.prices.map((p) => p.key).join(" ")}>
            {data.prices.map((p) => {
              const lifetime = p.key === "lifetime";
              const per = lifetime ? c.once : c.perYear;
              return (
                <li key={p.key} className={`ny-choice ${lifetime ? "ny-choice-lifetime" : ""}`} data-reveal="" style={vars({ "--i": lifetime ? 1 : 0 })} data-choice={p.key} data-offer-price={p.offer.cents} data-full-price={p.full.cents}>
                  <span aria-hidden="true" className="ny-wrap-ribbon" />
                  <svg aria-hidden="true" className="ny-bow" viewBox="0 0 120 60">
                    <path d="M60 30 C40 4 10 6 14 24 C18 40 44 36 60 30 Z" className="ny-bow-loop" />
                    <path d="M60 30 C80 4 110 6 106 24 C102 40 76 36 60 30 Z" className="ny-bow-loop" />
                    <path d="M60 30 L44 58 L52 58 L60 40 L68 58 L76 58 Z" className="ny-bow-tail" />
                    <circle cx="60" cy="30" r="8" className="ny-bow-knot" />
                  </svg>
                  <div className="ny-choice-top">
                    <h3>{lifetime ? c.lifetime : c.yearly}</h3>
                    <span className="ny-choice-off" dir="ltr">
                      −{percentText(lang, p.percent)}
                    </span>
                  </div>
                  <p className="ny-choice-note">{fill(lifetime ? c.lifetimeNote : c.yearlyNote)}</p>
                  <div className="ny-choice-price">
                    <span className="ny-choice-was">
                      <span className="sr-only">{c.was}: </span>
                      <s>
                        <Price money={p.full} lang={lang} />
                      </s>{" "}
                      {per}
                    </span>
                    <span className="ny-choice-now">
                      <span className="sr-only">{c.now}: </span>
                      {/* 291.2 In the visitor's currency; no count-up, which would rewrite what React keeps. */}
                      <span className="ny-choice-amount">
                        <Price money={p.offer} lang={lang} />
                      </span>
                      <span className="ny-choice-per">{per}</span>
                    </span>
                    <span className="ny-choice-save">{withPrice(formatMessage(lang, c.save, { amount: "{price}" }), <Price money={{ cents: p.full.cents - p.offer.cents, currency: p.full.currency }} lang={lang} />)}</span>
                    <TrialPrice trial={data.trial} plan={data.plan!} view={data.priceView} lang={lang} period={p.key} first={p.offer} className="ny-choice-trial" />
                  </div>
                  <CopyCode code={p.code} label={c.code} copy={c.copy} copied={c.copied} />
                  {view.state === "live" ? (
                    <AccountLink
                      href={signUpWithPlan(lang, { plan: data.plan!.id, period: p.key, coupon: p.code })}
                      signedInHref={bundleCheckoutPath(data.plan!.id, p.key, p.code)}
                      signedIn={
                        <>
                          {c.get}
                          <Icon name="arrow_forward" size={20} />
                        </>
                      }
                      className={`ny-btn ${lifetime ? "ny-btn-ember" : "ny-btn-ink"} ny-choice-cta`}
                    >
                      {c.signUp}
                      <Icon name="arrow_forward" size={20} />
                    </AccountLink>
                  ) : null}
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="ny-none" data-no-choices="">
            {fill(c.none)}
            {pricing ? (
              <>
                {" "}
                <Link href={pricing} data-plan-pricing="">
                  {fill(c.noneLink)}
                </Link>
              </>
            ) : null}
          </p>
        )}
        {/* 291.2 The visitor's currency for the prices above. */}
        <div className="ny-note">
          <CurrencyNote lang={lang} />
        </div>
        <p className="ny-note">{fill(c.signedOutNote)}</p>
        {data.plan && data.prices.some((p) => p.key === "12") ? <TrialNote trial={data.trial} plans={[data.plan]} view={data.priceView} lang={lang} period="12" className="ny-note" /> : null}
      </div>
    </section>
  );
}

/** 253 One icon per item of each group of the website (new-year-<lang>.ts `website.groups`). */
export const WEBSITE_ICONS: IconName[][] = [
  ["public", "devices", "lock", "bolt"],
  ["palette", "search", "translate"],
  ["history", "shield", "language"],
  ["support_agent"],
];
const WEBSITE_GROUP_ICONS: IconName[] = ["public", "palette", "shield", "support_agent"];

/** 253 The website by webek.org: what it includes, grouped, then delivery, who contacts the client and how it renews. */
export function Website({ t, fill }: { t: NewYearText; fill: Fill }) {
  const w = t.website;
  return (
    <section className="ny-section ny-website-band" aria-labelledby="ny-website" id="website">
      <Snow />
      <div className="ny-wrap">
        <SectionHead id="ny-website" eyebrow={w.eyebrow} title={w.title} text={w.text} />
        <ul className="ny-website-groups">
          {w.groups.map((g, i) => (
            <li key={g.title} className="ny-website-group" data-website-group={i} data-reveal="" style={vars({ "--i": i })}>
              <h3>
                <Icon name={WEBSITE_GROUP_ICONS[i] ?? "check"} size={22} />
                {g.title}
              </h3>
              <ul>
                {g.items.map((item, j) => (
                  <li key={item} className="ny-rise" style={vars({ "--j": j })}>
                    <Icon name={WEBSITE_ICONS[i]?.[j] ?? "check"} size={20} />
                    {fill(item)}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
        <ul className="ny-website-facts" data-reveal="">
          <li data-website-delivery="" className="ny-rise" style={vars({ "--j": 0 })}>
            <Icon name="schedule" size={22} />
            {w.delivery}
          </li>
          <li data-website-contact="" className="ny-rise" style={vars({ "--j": 1 })}>
            <Icon name="chat" size={22} />
            {w.contact}
          </li>
          <li data-website-renewal="" className="ny-rise" style={vars({ "--j": 2 })}>
            <Icon name="sell" size={22} />
            {w.renewal}
          </li>
        </ul>
      </div>
    </section>
  );
}

/** 253 What each choice saves: the code's discount, a year of WABEK Business and a year of the website, and the total, counting up as it comes into view. */
export function Savings({ lang, t, data, view }: { lang: Lang; t: NewYearText; data: NewYearData; view: OccasionView }) {
  if (!view.on || !data.prices.length) return null;
  const s = t.savings;
  const rows = data.prices.map((p) => ({ price: p, savings: bundleSavings(p, data.priceView) }));
  const converted = rows.some((r) => r.savings.converted);
  return (
    <section className="ny-section ny-savings-band" aria-labelledby="ny-savings" id="savings">
      <div className="ny-wrap">
        <SectionHead id="ny-savings" eyebrow={s.eyebrow} title={s.title} text={s.text} />
        <ul className="ny-savings">
          {rows.map(({ price, savings }, i) => (
            <li key={price.key} className="ny-receipt" data-reveal="" data-savings={price.key} style={vars({ "--i": i })}>
              <h3>
                <span>{price.key === "12" ? t.choices.yearly : t.choices.lifetime}</span>
                <span className="ny-receipt-off" dir="ltr">
                  −{percentText(lang, price.percent)}
                </span>
              </h3>
              <dl>
                {[
                  { label: s.discount, money: savings.discount, icon: "confirmation_number" as IconName },
                  { label: s.otp, money: savings.otp, icon: "chat" as IconName },
                  { label: s.website, money: savings.website, icon: "web" as IconName },
                ].map((row, j) => (
                  <div key={row.label} className="ny-receipt-row ny-rise" style={vars({ "--j": j + 1 })}>
                    <dt>
                      <Icon name={row.icon} size={20} />
                      {row.label}
                    </dt>
                    <dd>
                      <Price money={row.money} lang={lang} />
                    </dd>
                  </div>
                ))}
              </dl>
              {savings.total ? (
                <p className="ny-receipt-total ny-rise" style={vars({ "--j": 4 })}>
                  <span>{s.total}</span>
                  <span className="ny-receipt-amount" data-savings-total={savings.total.cents}>
                    <Price money={savings.total} lang={lang} />
                  </span>
                </p>
              ) : null}
            </li>
          ))}
        </ul>
        <p className="ny-note" data-reveal="">
          {s.note}
          {converted ? ` ${s.noteRate}` : ""}
        </p>
      </div>
    </section>
  );
}

const STEP_ICONS: IconName[] = ["account_circle", "dashboard_customize", "payments", "web"];
const TERM_ICONS: IconName[] = ["verified", "confirmation_number", "event_busy", "account_circle", "chat", "web", "payments"];

export function Steps({ t }: { t: NewYearText }) {
  return (
    <section className="ny-section" aria-labelledby="ny-steps">
      <div className="ny-wrap">
        <SectionHead id="ny-steps" title={t.steps.title} />
        <ol className="ny-steps">
          {t.steps.items.map((s, i) => (
            <li key={s.title} className="ny-step" data-reveal="" style={vars({ "--i": i })}>
              <span className="ny-step-no" dir="ltr">
                {String(i + 1).padStart(2, "0")}
              </span>
              <Icon name={STEP_ICONS[i] ?? "check"} size={24} />
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function Terms({ t, fill }: { t: NewYearText; fill: Fill }) {
  return (
    <section className="ny-section ny-terms-band" aria-labelledby="ny-terms" id="terms">
      <div className="ny-wrap ny-narrow">
        <SectionHead id="ny-terms" title={t.terms.title} />
        <ul className="ny-terms" data-reveal="">
          {t.terms.items.map((item, i) => (
            <li key={item} className="ny-rise" style={vars({ "--j": i })}>
              <Icon name={TERM_ICONS[i] ?? "check"} size={20} />
              <span>{fill(item)}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function Faq({ t, items }: { t: NewYearText; items: { q: string; a: string }[] }) {
  return (
    <section className="ny-section" aria-labelledby="ny-faq" id="faq">
      <div className="ny-wrap ny-narrow">
        <SectionHead id="ny-faq" title={t.faq.title} />
        <div className="ny-faq" data-reveal="">
          {items.map((item, i) => (
            <details key={item.q} className="ny-faq-item ny-rise" style={vars({ "--j": i })}>
              <summary>
                <h3>{item.q}</h3>
                <Icon name="expand_more" size={24} />
              </summary>
              <p>{item.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Final({ lang, t, view, fill, planId }: { lang: Lang; t: NewYearText; view: OccasionView; fill: Fill; planId: string | null }) {
  const pricing = planPricingPath(lang, planId);
  return (
    <section className="ny-final" aria-labelledby="ny-final">
      <Snow />
      {view.on ? <Fireworks /> : null}
      <div className="ny-wrap ny-final-body" data-reveal="">
        <h2 id="ny-final" className="ny-h2">
          {fill(view.on ? t.final.title : t.final.titleOver)}
        </h2>
        <p className="ny-sub">{fill(view.on ? t.final.text : t.final.textOver)}</p>
        {view.on ? (
          <div className="ny-cta-row ny-cta-center">
            <a href="#choices" className="ny-btn ny-btn-ember">
              {t.hero.seeChoices}
              <Icon name="arrow_upward" size={20} />
            </a>
          </div>
        ) : pricing ? (
          <div className="ny-cta-row ny-cta-center">
            <Link href={pricing} className="ny-btn ny-btn-ember" data-plan-pricing="">
              {fill(t.hero.seePricing)}
              <Icon name="arrow_forward" size={20} />
            </Link>
          </div>
        ) : null}
      </div>
    </section>
  );
}

/** What the page needs from the store, read once per request. */
async function pageData(lang: Lang, now: Date) {
  const { occasion, plan: planId, planName } = await newYearOccasion(now);
  const [{ plan: offered, prices, priceView }, trial] = await Promise.all([newYearPrices(occasion, planId), siteTrial()]);
  // The plan as the website shows it (the team's switches applied, in the page's language).
  const plan = offered && planFor(lang, offered);
  return { occasion, plan, planName: plan?.name ?? planName, prices, priceView, trial };
}

/** 281 part 5: what the page shows, read once per render (its sections and frame, src/site/occasion-sections.tsx). */
export const newYearData = cache(async (lang: Lang, at: number) => {
  const now = new Date(at);
  const [data, { say }] = await Promise.all([pageData(lang, now), siteTexts(lang)]);
  const view = occasionView(data.occasion, now);
  const t = say(newYearCopyFor(lang, shownChoices(data.prices)));
  const fill = filler(lang, data.occasion, data.planName);
  return { data, now, view, t, fill, faq: newYearFaq(t, fill, view.on) };
});

export async function NewYearPage({ lang, now = new Date() }: { lang: Lang; now?: Date }) {
  // 281 part 5: the occasions' template (src/site/occasion-sections.tsx), as published in the site editor or as in code.
  return (
    <OccasionFrame lang={lang} item="new-year" now={now}>
      <TemplateBody page="occasion" lang={lang} item="new-year" now={now} />
    </OccasionFrame>
  );
}
