import { Fragment, type CSSProperties, type ReactNode } from "react";
import type { StudioHeader } from "@/lib/pages/types";
import type { SystemLook, SystemScreenKey } from "@/lib/studio/premium-chrome";
import type { SettingsLook } from "@/lib/studio/screens";
import { chromeWords, type ChromeWords } from "@/lib/studio/premium-chrome-words";
import { accountEntries, chromeDevices, chromeList, chromeNotes, settingsAlerts, type ChromeEntry } from "@/lib/studio/premium-chrome-samples";
import { appPalette } from "./app-screens";
import { alpha, contrast, luminance, mix, visibleOn } from "./inks";
import { canvasPage, type PageColours } from "@/lib/studio/page-colours";
import { leadingFor } from "./leading";
import { Lines } from "./lines";

/**
 * 130.20–130.29 Premium chrome on Studio's canvas, as the app draws it
 * (mobile/lib/modules/shared/pages/premium/studio_premium_header.dart and
 * mobile/lib/modules/shared/account/premium/): the premium page headers
 * (`StudioHeader.style`, open as the page starts: the app collapses them as
 * it scrolls) with round glass buttons, the bell's dot and the back button,
 * and the system screens in their premium look on the pages drawn around
 * them. Only drawings: nothing in a system screen is an element.
 */

const ICONS: Record<string, string> = { menu: "menu", search: "search", cart: "shopping_bag", notifications: "notifications", chat: "chat", account: "person", back: "arrow_back" };

function Icon({ name, size = 21, color, fill, flip }: { name: string; size?: number; color?: string; fill?: boolean; flip?: boolean }) {
  return (
    <span className="material-symbols-rounded" aria-hidden="true" style={{ fontSize: size, width: size, height: size, lineHeight: 1, color, flex: "none", fontVariationSettings: fill ? "'FILL' 1" : undefined, transform: flip ? "scaleX(-1)" : undefined }}>
      {name}
    </span>
  );
}

/** A round glass button: on the page frosted in its colour, over a photo or the brand white glass; the bell with its dot. */
export function GlassButton({ name, onColour, dark, accent, dot, rtl, segment }: { name: string; onColour: boolean; dark: boolean; accent: string; dot?: boolean; rtl?: boolean; /** The app's darker card by night, which the button is made of. */ segment: string }) {
  const style: CSSProperties = {
    position: "relative",
    width: 38,
    height: 38,
    borderRadius: 19,
    flex: "none",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    backdropFilter: "blur(16px) saturate(1.4)",
    WebkitBackdropFilter: "blur(16px) saturate(1.4)",
    background: onColour ? "rgba(255,255,255,0.20)" : dark ? alpha(segment, 0.66) : "rgba(255,255,255,0.78)",
    border: `1px solid ${onColour ? "rgba(255,255,255,0.34)" : dark ? "rgba(255,255,255,0.10)" : "rgba(14,13,36,0.07)"}`,
    boxShadow: onColour ? "none" : dark ? "0 6px 16px rgba(0,0,0,0.30)" : "0 6px 16px rgba(14,13,36,0.08)",
    color: onColour ? "#FFFFFF" : dark ? "#F4EFE6" : "#0E0D24",
  };
  return (
    <span style={style} data-chrome-button={name}>
      <Icon name={ICONS[name] ?? name} size={20} flip={name === "back" && rtl} />
      {dot ? <span data-chrome-dot="" style={{ position: "absolute", top: 8, insetInlineEnd: 9, width: 8, height: 8, borderRadius: 4, background: accent, boxShadow: `0 0 0 2px ${onColour ? "rgba(0,0,0,0.25)" : dark ? segment : "#FFFFFF"}` }} /> : null}
    </span>
  );
}

export interface PremiumHeaderProps {
  header: StudioHeader;
  title: string;
  subtitle: string | null;
  brand: string;
  accent: string | null;
  /** 258 The look's page colours; left out, the app's own. */
  pageColours?: PageColours;
  logoUrl: string | null;
  dark: boolean;
  rtl: boolean;
  searchWord: string;
  /** A page after the first (the `title` type): the round back button first. */
  back: boolean;
  selected: boolean;
  onSelect?: () => void;
  tag?: ReactNode;
}

/** 180.19 The darkest a cover's shade is under its words, which the app reads the owner's colour against. */
const SHADE = "#0E1424";

/** 130.20 A premium page header on the canvas, open as the page starts. */
export function PremiumHeader(props: PremiumHeaderProps) {
  const { header, dark, rtl } = props;
  const style = header.style!;
  const p = appPalette(dark, props.brand, props.accent, props.pageColours);
  const accent = props.accent ?? "#FF5A1F";
  const page = canvasPage(dark, props.pageColours);
  const own = dark ? (header.dark_background ?? header.background) : header.background;
  const ownInk = dark ? (header.dark_color ?? header.color) : header.color;
  // 178 White buttons over a photo and on the brand's colour, but in the page's ink on a light colour the owner gave it (a white back and bell on cream are unseen).
  const onColour = style === "brand" && own ? luminance(own) < 0.4 : style === "photo" || style === "brand" || (style === "petal" && Boolean(header.image_url));
  // 180.19 The words over it are white too, unless the owner's colour reads on its dark shade (a navy title over a photo doesn't).
  const ink = (onColour && ownInk && contrast(ownInk, SHADE) < 3 ? null : ownInk) ?? (onColour ? "#FFFFFF" : dark ? "#F4EFE6" : "#0E0D24");
  const muted = onColour ? "rgba(255,255,255,0.82)" : alpha(ink, 0.62);
  const buttons = (header.buttons ?? []).filter((b) => b !== "menu");
  const lead: string[] = [...(props.back ? ["back"] : []), ...((header.buttons ?? []).includes("menu") ? ["menu"] : [])];
  // 295.13 By night its round buttons and its search field a step lighter than the colour the owner gave it (green on a green one), as in the app (chromeField in premium_chrome.dart).
  const field = own && /^#[0-9a-f]{6}$/i.test(own) && luminance(own) < 0.4 ? mix(own, "#FFFFFF", 0.11) : p.segment;
  const glass = (name: string) => <GlassButton key={name} name={name} onColour={onColour} dark={dark} accent={accent} dot={name === "notifications"} rtl={rtl} segment={field} />;
  const row = (middle: ReactNode = <span style={{ flex: 1 }} />) => (
    <div style={{ display: "flex", alignItems: "center", gap: 8, minHeight: 40 }}>
      {lead.map(glass)}
      {middle}
      {buttons.map(glass)}
    </div>
  );
  // 267 The title's own face (look C's serif), as the app draws it; Arabic titles keep the app's.
  const face: CSSProperties = header.font?.family && !rtl ? { fontFamily: `'${header.font.family}', serif`, ...(header.font.weight ? { fontWeight: header.font.weight } : {}) } : {};
  const big = (size: number) => (
    <span role="heading" aria-level={1} style={{ fontWeight: 800, fontSize: size, lineHeight: leadingFor(1.12, props.title), letterSpacing: "-0.02em", color: ink, ...face }}>
      {props.title}
    </span>
  );
  const line = props.subtitle ? <span style={{ fontSize: 13.5, color: muted, marginTop: 4 }}>{props.subtitle}</span> : null;
  const mark = props.logoUrl ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={props.logoUrl} alt="" style={{ height: 28, maxWidth: 130, objectFit: "contain" }} />
  ) : (
    <span style={{ fontWeight: 800, fontSize: 17, letterSpacing: "-0.01em", color: ink }}>{props.title}</span>
  );
  const wrap: CSSProperties = { position: "relative", outline: props.selected ? "1.5px dashed #6C8BFF" : undefined, outlineOffset: -2, cursor: props.onSelect ? "pointer" : undefined };
  const click = props.onSelect ? (e: { stopPropagation: () => void }) => (e.stopPropagation(), props.onSelect!()) : undefined;
  let body: ReactNode;
  if (style === "large") {
    body = (
      <div style={{ padding: "34px 16px 10px", background: own ?? "transparent", display: "flex", flexDirection: "column" }}>
        {row()}
        <div style={{ display: "flex", flexDirection: "column", marginTop: 10, paddingInline: 2 }}>
          {big(30)}
          {line}
        </div>
      </div>
    );
  } else if (style === "glass") {
    body = (
      <div style={{ position: "sticky", top: 0, zIndex: 3, padding: "34px 12px 10px", background: own ? alpha(own, 0.72) : dark ? "rgba(20,18,31,0.66)" : "rgba(251,248,242,0.70)", backdropFilter: "blur(20px) saturate(1.5)", WebkitBackdropFilter: "blur(20px) saturate(1.5)", borderBottom: `1px solid ${dark ? "rgba(255,255,255,0.08)" : "rgba(14,13,36,0.06)"}` }}>
        {row(<span style={{ flex: 1, minWidth: 0, fontWeight: 800, fontSize: 17, color: ink, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", paddingInline: 4 }}>{props.title}</span>)}
      </div>
    );
  } else if (style === "photo") {
    const cover = header.image_url ? `url("${header.image_url}") center / cover no-repeat` : `linear-gradient(135deg, ${mix(p.primary, "#000000", 0.25)}, ${p.primary} 55%, ${accent})`;
    body = (
      <div style={{ position: "relative", height: 232, background: cover, borderEndStartRadius: 26, borderEndEndRadius: 26, overflow: "hidden", display: "flex", flexDirection: "column" }}>
        <span aria-hidden="true" style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(0,0,0,0.52) 0%, rgba(0,0,0,0.05) 38%, rgba(0,0,0,0.62) 100%)" }} />
        <div style={{ position: "relative", padding: "34px 14px 0" }}>{row()}</div>
        <div style={{ position: "relative", marginTop: "auto", padding: "0 18px 18px", display: "flex", flexDirection: "column" }}>
          {line ? <span style={{ fontSize: 12, fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase", color: alpha(mix(accent, "#FFFFFF", 0.35), 0.95), marginBottom: 4 }}>{props.subtitle}</span> : null}
          {big(30)}
        </div>
      </div>
    );
  } else if (style === "masthead") {
    // 258 The masthead (Bedo Pro's): round buttons at the top, today's date as a kicker over the greeting, large on two lines.
    const dateInk = (dark ? (header.dark_accent ?? header.accent) : header.accent) ?? muted;
    const round = (name: string) => (
      <span key={name} data-chrome-button={name} style={{ position: "relative", width: 44, height: 44, borderRadius: 22, background: dark ? "#0C2742" : "#FFFFFF", border: `1px solid ${dark ? "#1A3D5E" : "#E3E8EF"}`, display: "flex", alignItems: "center", justifyContent: "center", color: ink }}>
        <span className="material-symbols-rounded" aria-hidden="true" style={{ fontSize: 22 }}>
          {name === "notifications" ? "notifications" : name === "cart" ? "shopping_bag" : name === "account" ? "person" : name}
        </span>
        {/* Something unread: a small dot in the second colour. */}
        {name === "notifications" ? <span data-chrome-dot="" style={{ position: "absolute", top: 11, insetInlineEnd: 12, width: 8, height: 8, borderRadius: 4, background: accent, border: `1.5px solid ${dark ? "#0C2742" : "#FFFFFF"}` }} /> : null}
      </span>
    );
    body = (
      <div data-chrome-header="masthead" style={{ position: "relative", height: 150 + 24, padding: "24px 20px 0", background: own ?? "transparent" }}>
        {/* A page opened over the tabs: the round back button (and the menu) at its start. */}
        {lead.length ? <div style={{ position: "absolute", insetInlineStart: 20, top: 34, display: "flex", gap: 8 }}>{lead.map(glass)}</div> : null}
        <div style={{ position: "absolute", insetInlineEnd: 20, top: 34, display: "flex", gap: 8 }}>{buttons.map(round)}</div>
        <div style={{ position: "absolute", insetInlineStart: 20, insetInlineEnd: 120, bottom: 18, display: "flex", flexDirection: "column", gap: 8 }}>
          <span style={{ fontSize: rtl ? 12.5 : 11, fontWeight: rtl ? 700 : 800, letterSpacing: rtl ? 0 : 1.6, textTransform: "uppercase", color: dateInk }}>{/* 258 Today's date, as the app shows it (a sample day). */ rtl ? "الثلاثاء 8 ديسمبر" : "Tuesday 8 December"}</span>
          <Lines lines={2} heading={1} style={{ fontSize: 30, lineHeight: rtl ? 1.35 : 1.08, fontWeight: 700, letterSpacing: rtl ? 0 : -1, color: ink }}>
            {props.title}
          </Lines>
        </div>
      </div>
    );
  } else if (style === "band") {
    // 258 B The title band (Bedo Pro's screens): the page's title large with its line under it, on a band in the header's colour with a hairline at its foot.
    const lineInk = (dark ? (header.dark_accent ?? header.accent) : header.accent) ?? muted;
    const ground = own ?? (dark ? "#08213A" : "#EBF0F5");
    body = (
      <div data-chrome-header="band" style={{ position: "relative", padding: "34px 20px 28px", background: ground, borderBottom: `1px solid ${alpha(ink, 0.1)}` }}>
        {lead.length || buttons.length ? (
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14 }}>
            {lead.map(glass)}
            <span style={{ flex: 1 }} />
            {buttons.map(glass)}
          </div>
        ) : null}
        <span role="heading" aria-level={1} style={{ display: "block", fontSize: 42, lineHeight: rtl ? 1.3 : 1.02, fontWeight: 700, letterSpacing: rtl ? 0 : -1.7, color: ink }}>
          {props.title}
        </span>
        {line ? <span style={{ display: "block", marginTop: 8, fontSize: 15, lineHeight: rtl ? 1.7 : 1.55, color: lineInk }}>{props.subtitle}</span> : null}
      </div>
    );
  } else if (style === "petal") {
    // 131.21 The petal: a soft wash of the main and second colours (or the photo under a soft shade), the wordmark in the middle,
    // its line under it, a fine floral line and a curved petal edge at the foot.
    const base = own ?? page;
    const onPhoto = onColour;
    const pInk = ink;
    const wash = onPhoto
      ? `linear-gradient(180deg, rgba(0,0,0,0.30), rgba(0,0,0,0.46)), url("${header.image_url}") center / cover no-repeat`
      : `radial-gradient(130% 95% at 50% -10%, ${alpha(p.primary, dark ? 0.36 : 0.2)}, transparent 62%), radial-gradient(70% 60% at 100% 0%, ${alpha(accent, dark ? 0.26 : 0.2)}, transparent 70%), ${base}`;
    const hair = <span style={{ flex: 1, height: 1, background: onPhoto ? "rgba(255,255,255,0.45)" : alpha(pInk, 0.16) }} />;
    const petalGlass = (name: string) => <GlassButton key={name} name={name} onColour={onPhoto} dark={dark} accent={accent} dot={name === "notifications"} rtl={rtl} segment={field} />;
    body = (
      <div style={{ position: "relative", paddingBottom: 22 }}>
        <div style={{ position: "relative", padding: "34px 14px 14px", background: wash, display: "flex", flexDirection: "column", alignItems: "stretch", gap: 6, overflow: "hidden" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, minHeight: 40 }}>
            {lead.map(petalGlass)}
            <span style={{ flex: 1, minWidth: 0, display: "flex", justifyContent: "center" }}>
              {props.logoUrl && header.type !== "title" ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={props.logoUrl} alt="" style={{ height: 30, maxWidth: 150, objectFit: "contain" }} />
              ) : (
                <span role="heading" aria-level={1} style={{ fontWeight: 600, fontSize: 27, letterSpacing: "0.01em", color: pInk, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                  {props.title}
                </span>
              )}
            </span>
            {buttons.map(petalGlass)}
          </div>
          {line ? <span style={{ textAlign: "center", fontSize: 13, color: onPhoto ? "rgba(255,255,255,0.85)" : alpha(pInk, 0.66) }}>{props.subtitle}</span> : null}
          <span data-chrome-floral="" aria-hidden="true" style={{ display: "flex", alignItems: "center", gap: 8, padding: "2px 70px 0" }}>
            {hair}
            <Icon name="local_florist" size={14} color={onPhoto ? "#FFFFFF" : accent} fill />
            {hair}
          </span>
        </div>
        <svg aria-hidden="true" viewBox="0 0 360 22" preserveAspectRatio="none" style={{ position: "absolute", left: 0, right: 0, bottom: 0, width: "100%", height: 22, display: "block" }}>
          <path d="M0 0 H360 V2 C300 2 240 22 180 22 C120 22 60 2 0 2 Z" fill={onPhoto ? "rgba(0,0,0,0.46)" : base} />
          {!onPhoto ? <path d="M0 0 H360 V2 C300 2 240 22 180 22 C120 22 60 2 0 2 Z" fill={alpha(p.primary, dark ? 0.1 : 0.05)} /> : null}
        </svg>
      </div>
    );
  } else if (style === "brand") {
    const fill = own ?? p.primary;
    body = (
      <div style={{ padding: "34px 14px 18px", background: `linear-gradient(160deg, ${mix(fill, "#FFFFFF", dark ? 0 : 0.08)}, ${mix(fill, "#000000", 0.22)})`, borderEndStartRadius: 26, borderEndEndRadius: 26, display: "flex", flexDirection: "column", alignItems: "stretch" }}>
        {row(<span style={{ flex: 1, display: "flex", justifyContent: "center", minWidth: 0 }}>{mark}</span>)}
        {line ? <span style={{ textAlign: "center", fontSize: 13, color: muted, marginTop: 6 }}>{props.subtitle}</span> : null}
      </div>
    );
  } else {
    body = (
      <div style={{ padding: "34px 16px 12px", background: own ?? "transparent", display: "flex", flexDirection: "column", gap: 10 }}>
        {row(
          <span style={{ flex: 1, minWidth: 0, paddingInline: 2 }}>
            {big(26)}
          </span>,
        )}
        <span style={{ display: "flex", alignItems: "center", gap: 8, height: 46, borderRadius: 23, padding: "0 16px", background: dark ? field : "#FFFFFF", border: `1px solid ${dark ? "rgba(255,255,255,0.08)" : "rgba(14,13,36,0.08)"}`, boxShadow: dark ? "none" : "0 6px 18px rgba(14,13,36,0.06)", color: alpha(ink, 0.55), fontSize: 14.5 }}>
          <Icon name="search" size={20} color={visibleOn(p.primary, dark ? field : "#FFFFFF")} />
          {props.searchWord}
        </span>
      </div>
    );
  }
  return (
    <div style={{ ...wrap, ...(style === "glass" ? { position: "sticky", top: 0, zIndex: 3 } : {}), background: style === "large" || style === "search" ? (own ?? page) : undefined }} onClick={click} data-studio-header={header.type} data-studio-header-style={style}>
      {body}
      {props.tag}
    </div>
  );
}

// ——— 130.21–130.25 The system screens in their premium look ———

interface Tone {
  p: ReturnType<typeof appPalette>;
  w: ChromeWords;
  look: SystemLook;
  rtl: boolean;
  accent: string;
}

/** The colours the rows' icon tiles take in turn: the main colour, then warm, blue and violet (lighter by night). */
function tint(t: Tone, i: number): string {
  const list = [t.p.primary, "#C77A12", "#2F6FDB", "#8A4FD8", "#1C9C6B", t.accent];
  const c = list[i % list.length]!;
  // 295.10 A near-black second colour stands out by night too.
  return t.p.dark ? visibleOn(mix(c, "#FFFFFF", 0.25), t.p.surface) : c;
}

function cardStyle(t: Tone): CSSProperties {
  // 131.23 The petal: soft white cards with a rose-tinted hairline and a warm shadow; by night the plum surface.
  if (t.look === "petal") return { background: t.p.surface, borderRadius: 24, border: `1px solid ${alpha(t.p.primary, t.p.dark ? 0.22 : 0.1)}`, boxShadow: t.p.dark ? "0 10px 26px rgba(0,0,0,0.35)" : `0 12px 28px ${alpha(t.p.primary, 0.1)}` };
  if (t.look === "glass") return { background: t.p.dark ? alpha(t.p.segment, 0.62) : "rgba(255,255,255,0.66)", backdropFilter: "blur(18px) saturate(1.4)", WebkitBackdropFilter: "blur(18px) saturate(1.4)", border: `1px solid ${t.p.dark ? "rgba(255,255,255,0.10)" : "rgba(255,255,255,0.8)"}`, borderRadius: 22, boxShadow: t.p.dark ? "0 10px 26px rgba(0,0,0,0.35)" : "0 10px 26px rgba(14,13,36,0.08)" };
  return { background: t.p.surface, borderRadius: 22, border: `1px solid ${t.p.dark ? t.p.border : "rgba(14,13,36,0.05)"}`, boxShadow: t.p.dark ? "none" : "0 8px 22px rgba(14,13,36,0.06)" };
}

function Row({ t, icon, i, title, value, danger, end }: { t: Tone; icon: string; i: number; title: string; value?: string; danger?: boolean; end?: ReactNode }) {
  const c = danger ? t.p.danger : tint(t, i);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "11px 14px", minHeight: 56, boxSizing: "border-box" }}>
      <span style={{ width: 34, height: 34, borderRadius: t.look === "petal" ? "13px 13px 13px 4px" : 11, flex: "none", display: "flex", alignItems: "center", justifyContent: "center", background: alpha(c, t.p.dark ? 0.22 : 0.13) }}>
        <Icon name={icon} size={19} color={c} fill />
      </span>
      <span style={{ flex: 1, minWidth: 0, fontSize: 15, fontWeight: danger ? 650 : 550, color: danger ? t.p.danger : t.p.text, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{title}</span>
      {value ? <span style={{ fontSize: 13.5, color: t.p.textSecondary }}>{value}</span> : null}
      {end ?? (danger ? null : <Icon name="chevron_right" size={19} color={t.p.textTertiary} flip={t.rtl} />)}
    </div>
  );
}

function Group({ t, title, children }: { t: Tone; title?: string; children: ReactNode[] }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      {title ? <span style={{ paddingInline: 6, fontSize: 12.5, fontWeight: 700, letterSpacing: "0.06em", textTransform: "uppercase", color: t.p.textSecondary }}>{title}</span> : null}
      <div style={{ ...cardStyle(t), overflow: "hidden" }}>
        {children.map((c, i) => (
          <Fragment key={i}>
            {/* 295.10 The line starts under the words, as in the app; the row itself stays in its place. */}
            {i ? <div aria-hidden="true" style={{ height: 1, marginInlineStart: 60, background: t.p.divider }} /> : null}
            {c}
          </Fragment>
        ))}
      </div>
    </div>
  );
}

function Toggle({ on, t }: { on: boolean; t: Tone }) {
  return (
    <span aria-hidden="true" style={{ width: 46, height: 28, borderRadius: 14, flex: "none", display: "flex", alignItems: "center", justifyContent: on ? "flex-end" : "flex-start", padding: 3, boxSizing: "border-box", background: on ? t.p.primary : t.p.segment }}>
      <span style={{ width: 22, height: 22, borderRadius: 11, background: "#FFFFFF", boxShadow: "0 1px 3px rgba(0,0,0,0.25)" }} />
    </span>
  );
}

/** The hero at the top of the account: a photo or the brand under a shade, else a card in the main colour's gradient, with the person and the quick entries (295.10 the app's first three: a number where it has one, the shop's points, else the icon). */
function ProfileHero({ t, image, quick }: { t: Tone; image: string | null; quick: ChromeEntry[] }) {
  const { p, w } = t;
  const gradient = `linear-gradient(140deg, ${mix(p.primary, "#000000", 0.28)}, ${p.primary} 60%, ${mix(p.primary, t.accent, 0.45)})`;
  const stat = (e: ChromeEntry, i: number) => {
    const c = tint(t, i);
    return (
      <span data-chrome-quick="" style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
        {e.value ? (
          <b style={{ height: 36, display: "flex", alignItems: "center", fontSize: 19, fontWeight: 800, color: p.text }}>{e.value}</b>
        ) : (
          <span style={{ width: 36, height: 36, borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center", background: alpha(c, p.dark ? 0.22 : 0.13) }}>
            <Icon name={e.icon} size={20} color={c} fill />
          </span>
        )}
        <span style={{ maxWidth: "100%", paddingInline: 4, boxSizing: "border-box", fontSize: 12.5, color: p.textSecondary, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{e.label}</span>
      </span>
    );
  };
  const person = (onColour: boolean) => (
    <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
      <span style={{ width: 62, height: 62, borderRadius: 31, flex: "none", display: "flex", alignItems: "center", justifyContent: "center", background: onColour ? "rgba(255,255,255,0.22)" : alpha(p.primary, 0.14), border: `2px solid ${onColour ? "rgba(255,255,255,0.7)" : alpha(p.primary, 0.3)}` }}>
        <Icon name="person" size={30} color={onColour ? "#FFFFFF" : p.primary} fill />
      </span>
      <span style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column" }}>
        <b style={{ fontSize: 20, fontWeight: 800, color: onColour ? "#FFFFFF" : p.text }}>{w.sampleName}</b>
        <span dir="ltr" style={{ fontSize: 13, color: onColour ? "rgba(255,255,255,0.9)" : p.textSecondary, textAlign: t.rtl ? "right" : "left" }}>
          {w.samplePhone}
        </span>
      </span>
      <span style={{ padding: "7px 14px", borderRadius: 999, fontSize: 13, fontWeight: 700, background: onColour ? "rgba(255,255,255,0.22)" : alpha(p.primary, 0.12), color: onColour ? "#FFFFFF" : p.primary, border: onColour ? "1px solid rgba(255,255,255,0.35)" : "none" }}>{w.edit}</span>
    </div>
  );
  const stats = (
    <div style={{ ...cardStyle(t), display: "flex", padding: "14px 6px" }}>
      {quick.map((e, i) => (
        <Fragment key={e.label}>
          {i ? <span style={{ width: 1, background: p.divider }} /> : null}
          {stat(e, i)}
        </Fragment>
      ))}
    </div>
  );
  // 131.23 The petal: the person in the middle in a double ring over a soft arch of the two colours, a floral line, the numbers hanging over its foot.
  if (t.look === "petal") {
    const arch = `radial-gradient(120% 90% at 50% 0%, ${alpha(p.primary, p.dark ? 0.42 : 0.24)}, transparent 65%), radial-gradient(60% 70% at 100% 10%, ${alpha(t.accent, p.dark ? 0.3 : 0.24)}, transparent 70%), ${p.dark ? mix(p.primary, "#000000", 0.78) : mix(p.primary, "#FFFFFF", 0.9)}`;
    return (
      <div style={{ display: "flex", flexDirection: "column" }}>
        <div data-chrome-hero="petal" style={{ position: "relative", padding: "46px 18px 64px", background: arch, borderEndStartRadius: "50% 34px", borderEndEndRadius: "50% 34px", display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
          <span style={{ width: 84, height: 84, borderRadius: 42, display: "flex", alignItems: "center", justifyContent: "center", background: `linear-gradient(140deg, ${p.primary}, ${mix(p.primary, t.accent, 0.55)})`, boxShadow: `0 0 0 4px ${p.dark ? "#1A0F15" : "#FFFFFF"}, 0 0 0 6px ${alpha(t.accent, 0.7)}, 0 14px 28px ${alpha(p.primary, 0.3)}` }}>
            <Icon name="person" size={40} color="#FFFFFF" fill />
          </span>
          <b style={{ fontSize: 22, fontWeight: 700, color: p.text, marginTop: 6 }}>{w.sampleName}</b>
          <span dir="ltr" style={{ fontSize: 13, color: p.textSecondary }}>{w.samplePhone}</span>
          <span aria-hidden="true" style={{ display: "flex", alignItems: "center", gap: 8, width: 160, marginTop: 4 }}>
            <span style={{ flex: 1, height: 1, background: alpha(p.text, 0.18) }} />
            <Icon name="local_florist" size={14} color={t.accent} fill />
            <span style={{ flex: 1, height: 1, background: alpha(p.text, 0.18) }} />
          </span>
          <span style={{ padding: "6px 16px", borderRadius: 999, fontSize: 13, fontWeight: 700, background: p.surface, color: p.primary, boxShadow: `0 6px 14px ${alpha(p.primary, 0.14)}` }}>{w.edit}</span>
        </div>
        <div style={{ margin: "-38px 16px 0", position: "relative" }}>{stats}</div>
      </div>
    );
  }
  if (t.look === "photo" || t.look === "brand") {
    const bg = t.look === "photo" && image ? `url("${image}") center / cover no-repeat` : gradient;
    return (
      <div style={{ display: "flex", flexDirection: "column" }}>
        <div data-chrome-hero={t.look} style={{ position: "relative", padding: "44px 18px 54px", background: bg, borderEndStartRadius: 28, borderEndEndRadius: 28, overflow: "hidden" }}>
          {t.look === "photo" ? <span aria-hidden="true" style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(0,0,0,0.25), rgba(0,0,0,0.6))" }} /> : null}
          <div style={{ position: "relative" }}>{person(true)}</div>
        </div>
        <div style={{ margin: "-34px 16px 0", position: "relative" }}>{stats}</div>
      </div>
    );
  }
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12, padding: "8px 16px 0" }}>
      <div data-chrome-hero={t.look} style={{ padding: 18, borderRadius: 26, background: t.look === "glass" ? alpha(p.primary, p.dark ? 0.5 : 0.85) : gradient, boxShadow: `0 16px 34px ${alpha(p.primary, 0.32)}`, backdropFilter: t.look === "glass" ? "blur(18px)" : undefined }}>{person(true)}</div>
      {stats}
    </div>
  );
}

export interface SystemScreenProps {
  screen: SystemScreenKey;
  look: SystemLook;
  dark: boolean;
  lang: string;
  brand: string;
  accent: string | null;
  /** 295.10 The look's own page and card colours. */
  pageColours?: PageColours;
  /** The `photo` look's photo; null, the brand's gradient. */
  image: string | null;
  /** The open tab's name, the screen's large title. */
  title: string | null;
  /** Under the page's header the screen's own title isn't shown. */
  hidesTitle: boolean;
  top: number;
  /** 258 C Settings as picture cards (Studio › Screens), and the notifications in New and Earlier. */
  settingsLook?: SettingsLook | null;
  grouped?: boolean;
  /** 295.10 What runs the app (lib/app/kinds.ts `engine`): its account's entries, its notices and its orders are of that kind; missing, a shop's. */
  app?: string | null;
  /** The app's screen the page is around: which of the app's lists it is ("my_rides"). */
  list?: string | null;
  /** The academy's own first course, which its notices name. */
  course?: string | null;
}

/** 258 C Settings' cards, as mobile/lib/modules/shared/account/settings_cards.dart draws them. */
function SettingsCards({ t, look, lang }: { t: Tone; look: SettingsLook; lang: string }) {
  const { p, w } = t;
  const c = w.cards;
  const kicker = (text: string) => <span style={{ paddingInline: 2, fontSize: 11.5, fontWeight: 800, letterSpacing: "0.12em", textTransform: "uppercase", color: p.textSecondary }}>{text}</span>;
  const tick = (on: boolean) => (
    <span style={{ width: 22, height: 22, borderRadius: 11, flex: "none", display: "flex", alignItems: "center", justifyContent: "center", background: on ? p.primary : "transparent", border: on ? "none" : `1.5px solid ${p.border}` }}>{on ? <Icon name="check" size={15} color={p.onPrimary} /> : null}</span>
  );
  const box = (on: boolean): CSSProperties => ({ flex: 1, minWidth: 0, borderRadius: 16, background: p.surface, border: on ? `2px solid ${p.primary}` : `1px solid ${p.border}`, padding: on ? 13 : 14, boxSizing: "border-box", display: "flex", flexDirection: "column", gap: 8 });
  const ar = lang === "ar";
  const mode = (kind: "light" | "dark" | "auto") => {
    const night = "#0C2742";
    const face = (dark: boolean) => (
      <span style={{ flex: 1, display: "flex", flexDirection: "column", gap: 4, padding: 6, background: dark ? night : "#F2F5F8" }}>
        <span style={{ height: 12, borderRadius: 4, background: dark ? "#1B3A5C" : night }} />
        <span style={{ height: 3, width: "60%", borderRadius: 2, background: dark ? "#FFFFFF" : night }} />
        <span style={{ height: 3, width: "40%", borderRadius: 2, background: "#C7D0DA" }} />
        <span style={{ height: 5, width: "45%", borderRadius: 3, background: t.accent }} />
      </span>
    );
    const on = kind === (p.dark ? "dark" : "light");
    return (
      <div key={kind} data-settings-card={kind} style={box(on)}>
        <span style={{ height: 58, borderRadius: 10, overflow: "hidden", display: "flex", border: `1px solid ${p.border}` }}>{kind === "auto" ? [face(false), face(true)].map((f, i) => <span key={i} style={{ flex: 1, display: "flex" }}>{f}</span>) : face(kind === "dark")}</span>
        <span style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 6 }}>
          <b style={{ fontSize: 13, fontWeight: 600, color: p.text }}>{c[kind]}</b>
          {tick(on)}
        </span>
      </div>
    );
  };
  const alerts = look.alerts.filter((a) => !a.hidden);
  return (
    <div style={{ padding: "8px 18px 28px", display: "flex", flexDirection: "column", gap: 12 }}>
      {kicker(c.language)}
      <div style={{ display: "flex", gap: 10 }}>
        {[
          ["Aa", c.english, !ar],
          ["أب", c.arabic, ar],
        ].map(([glyph, name, on]) => (
          <div key={String(name)} data-settings-card="language" style={box(on as boolean)}>
            <span style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <b style={{ fontSize: 30, fontWeight: 700, color: on ? p.text : p.textSecondary }}>{glyph}</b>
              {tick(on as boolean)}
            </span>
            <span style={{ fontSize: 13, fontWeight: 600, color: p.text }}>{name}</span>
          </div>
        ))}
      </div>
      <span style={{ height: 6 }} />
      {kicker(c.appearance)}
      <div style={{ display: "flex", gap: 8 }}>{(["light", "dark", "auto"] as const).map(mode)}</div>
      {alerts.length ? (
        <>
          <span style={{ height: 6 }} />
          {kicker(c.notifications)}
          <div style={{ background: p.surface, borderRadius: 18, border: `1px solid ${p.border}`, padding: "4px 16px" }}>
            {alerts.map((a, i) => {
              const title = a.title[lang] || Object.values(a.title)[0] || c.alerts[a.key];
              const line = a.line[lang] || Object.values(a.line)[0] || null;
              return (
                <div key={a.key} style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 0", borderTop: i ? `1px solid ${p.divider}` : undefined }}>
                  <span style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 2 }}>
                    <b style={{ fontSize: 14.5, fontWeight: 600, color: p.text }}>{title}</b>
                    {line ? <span style={{ fontSize: 12.5, color: p.textSecondary }}>{line}</span> : null}
                  </span>
                  <span aria-hidden="true" style={{ width: 46, height: 28, borderRadius: 14, display: "flex", alignItems: "center", justifyContent: "flex-end", padding: 3, boxSizing: "border-box", background: t.accent }}>
                    <span style={{ width: 22, height: 22, borderRadius: 11, background: "#FFFFFF" }} />
                  </span>
                </div>
              );
            })}
          </div>
        </>
      ) : null}
      <span style={{ marginTop: 8, textAlign: "center", fontSize: 12, color: p.textSecondary }}>{c.version}</span>
    </div>
  );
}

/** 295.10 The settings' appearance as the app has it: its row over the three choices, the phone's own chosen. */
function Appearance({ t }: { t: Tone }) {
  const { p, w } = t;
  return (
    <div data-settings-appearance="" style={{ padding: "12px 14px 14px", display: "flex", flexDirection: "column", gap: 10 }}>
      <span style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <span style={{ width: 34, height: 34, borderRadius: t.look === "petal" ? "13px 13px 13px 4px" : 11, flex: "none", display: "flex", alignItems: "center", justifyContent: "center", background: alpha(tint(t, 3), p.dark ? 0.22 : 0.13) }}>
          <Icon name="dark_mode" size={19} color={tint(t, 3)} fill />
        </span>
        <span style={{ fontSize: 15, fontWeight: 550, color: p.text }}>{w.appearance}</span>
      </span>
      <span style={{ display: "flex", padding: 4, borderRadius: 14, background: alpha(p.text, 0.06) }}>
        {w.modes.map((mode, i) => (
          <span key={mode} style={{ flex: 1, height: 32, borderRadius: 11, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: i ? 550 : 700, color: i ? p.textSecondary : p.text, background: i ? undefined : p.surface, boxShadow: i ? undefined : "0 2px 6px rgba(14,13,36,0.12)" }}>
            {mode}
          </span>
        ))}
      </span>
    </div>
  );
}

/** 295.10 The registered devices: this phone, and one that can be signed out. */
function Devices({ t, lang }: { t: Tone; lang: string }) {
  const { p, w } = t;
  return (
    <div data-chrome-devices="" style={{ padding: "8px 16px 28px", display: "flex", flexDirection: "column", gap: 12 }}>
      <span style={{ paddingInline: 6, fontSize: 14, lineHeight: 1.5, color: p.textSecondary }}>{w.devicesNote}</span>
      <Group t={t}>
        {chromeDevices(lang).map((d, i) => (
          <div key={d.name} style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 14px" }}>
            <span style={{ width: 34, height: 34, borderRadius: t.look === "petal" ? "13px 13px 13px 4px" : 11, flex: "none", display: "flex", alignItems: "center", justifyContent: "center", background: alpha(tint(t, i), p.dark ? 0.22 : 0.13) }}>
              <Icon name={d.icon} size={19} color={tint(t, i)} fill />
            </span>
            <span style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 2 }}>
              <span style={{ fontSize: 15, fontWeight: 550, color: p.text }}>{i ? <bdi>{d.name}</bdi> : named(w.thisDevice, d.name)}</span>
              <span style={{ fontSize: 13, color: p.textSecondary }}>{w.lastUsed.replace("{date}", d.used)}</span>
            </span>
            {i ? <Icon name="logout" size={20} color={p.danger} flip={t.rtl} /> : null}
          </div>
        ))}
      </Group>
    </div>
  );
}

/** A phone's name in the app's own sentence, in its own direction. */
function named(sentence: string, device: string): ReactNode {
  const [before = "", after = ""] = sentence.split("{device}");
  return (
    <>
      {before}
      <bdi>{device}</bdi>
      {after}
    </>
  );
}

/** 295.10 Changing the password: the one now, the new one twice, and the button. */
function ChangePassword({ t }: { t: Tone }) {
  const { p, w } = t;
  return (
    <div data-chrome-password="" style={{ padding: "8px 20px 28px", display: "flex", flexDirection: "column", gap: 14 }}>
      <span style={{ fontSize: 14, lineHeight: 1.5, color: p.textSecondary }}>{w.passwordIntro}</span>
      {w.passwordFields.map((label) => (
        <span key={label} style={{ ...cardStyle(t), borderRadius: 16, height: 52, padding: "0 16px", display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ flex: 1, fontSize: 14.5, color: p.textSecondary }}>{label}</span>
          <Icon name="visibility" size={20} color={p.textTertiary} />
        </span>
      ))}
      <span style={{ marginTop: 10, height: 52, borderRadius: 26, background: p.primary, color: p.onPrimary, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: 15.5, boxShadow: `0 12px 26px ${alpha(p.primary, 0.32)}` }}>{w.rows.password}</span>
    </div>
  );
}

/**
 * 295.10 What stands behind an order's state, as the app has it: green once
 * it is over; on its way, a shop's on the second colour's light shade and a
 * ride's, a parcel's or a meal's on the main colour's deep one
 * (mobile/lib/core/theme/palette.dart `accentSoft`, `primarySoft`); a
 * donation's amount on nothing.
 */
function stateColours(t: Tone, { list, brand }: Pick<SystemScreenProps, "list" | "brand">, done: boolean): CSSProperties {
  const { p } = t;
  if (list === "my_donations") return { color: p.text };
  if (done) return { background: alpha(p.success, 0.14), color: p.success };
  if (!list || list === "orders") return { background: alpha(t.accent, p.dark ? 0.22 : 0.14), color: p.text };
  return { background: p.dark ? mix(p.surface, brand, 0.35) : luminance(brand) < 0.2 ? "#24223F" : mix(brand, "#000000", 0.18), color: "#FFFFFF" };
}

/** 130.21 One of the app's system screens in its premium look, as the app draws it. */
export function SystemScreen(props: SystemScreenProps) {
  const p = appPalette(props.dark, props.brand, props.accent, props.pageColours);
  const w = chromeWords(props.lang);
  const t: Tone = { p, w, look: props.look, rtl: props.lang === "ar", accent: props.accent ?? "#FF5A1F" };
  const listed = chromeList(props.list, props.app, props.lang);
  const fallback = props.screen === "account" ? w.account : props.list === "devices" ? w.rows.devices : props.list === "change_password" ? w.rows.password : props.screen === "settings" ? w.settings : props.screen === "notifications" ? w.notifications : props.screen === "edit_profile" ? w.editProfile : listed.title;
  const title = props.title?.trim() || fallback;
  const wash = props.look === "petal" ? `radial-gradient(120% 50% at 50% 0%, ${alpha(p.primary, p.dark ? 0.22 : 0.1)}, transparent 70%), ${p.background}` : props.look === "glass" ? `radial-gradient(120% 60% at 0% 0%, ${alpha(p.primary, p.dark ? 0.35 : 0.18)}, transparent 60%), radial-gradient(90% 50% at 100% 30%, ${alpha(t.accent, p.dark ? 0.25 : 0.14)}, transparent 60%), ${p.background}` : p.background;
  const heroFirst = props.screen === "account" && (props.look === "photo" || props.look === "brand" || props.look === "petal");
  const largeTitle = !props.hidesTitle && !heroFirst && props.look === "band" ? (
    // 258 C The title band: the screen's title large over the pale band with a hairline.
    <div data-chrome-header="band" style={{ padding: "18px 20px 24px", background: p.dark ? "#08213A" : "#EBF0F5", borderBottom: `1px solid ${alpha(p.text, 0.1)}`, marginBottom: 12 }}>
      <span role="heading" aria-level={1} style={{ fontWeight: 700, fontSize: 38, lineHeight: leadingFor(1.05, title), letterSpacing: -1.5, color: p.text }}>
        {title}
      </span>
    </div>
  ) : !props.hidesTitle && !heroFirst ? (
    <div style={{ padding: "14px 20px 6px", display: "flex", flexDirection: "column", gap: 10 }}>
      <span role="heading" aria-level={1} style={{ fontWeight: 800, fontSize: 30, letterSpacing: "-0.02em", color: p.text }}>
        {title}
      </span>
    </div>
  ) : null;
  let body: ReactNode;
  switch (props.screen) {
    case "account": {
      // 295.10 As the app groups them: the person's own first, what every app has, then help.
      const mine = accountEntries(props.app, props.lang);
      const every: ChromeEntry[] = [
        { icon: "notifications", label: w.rows.notifications },
        { icon: "settings", label: w.rows.settings },
      ];
      const quick = [...mine.filter((e) => e.value), ...mine.filter((e) => !e.value), ...every].slice(0, 3);
      const rows = (list: ChromeEntry[], from: number) => list.map((e, i) => <Row key={e.label} t={t} icon={e.icon} i={from + i} title={e.label} value={e.value} />);
      body = (
        <>
          <ProfileHero t={t} image={props.image} quick={quick} />
          <div style={{ padding: "16px 16px 28px", display: "flex", flexDirection: "column", gap: 16 }}>
            {mine.length ? (
              <Group t={t} title={w.accountAndApp}>
                {rows(mine, 0)}
              </Group>
            ) : null}
            <Group t={t}>{rows(every, mine.length)}</Group>
            <Group t={t} title={w.rows.help}>
              {[<Row key="h" t={t} icon="help" i={3} title={w.rows.help} />, <Row key="p" t={t} icon="shield" i={4} title={w.rows.privacy} />, <Row key="t" t={t} icon="description" i={5} title={w.rows.terms} />]}
            </Group>
            <Group t={t}>{[<Row key="x" t={t} icon="logout" i={0} title={w.rows.logOut} danger />]}</Group>
          </div>
        </>
      );
      break;
    }
    case "settings":
      body =
        props.list === "devices" ? (
          <Devices t={t} lang={props.lang} />
        ) : props.list === "change_password" ? (
          <ChangePassword t={t} />
        ) : props.settingsLook ? (
          <SettingsCards t={t} look={props.settingsLook} lang={props.lang} />
        ) : (
          <div style={{ padding: "8px 16px 28px", display: "flex", flexDirection: "column", gap: 16 }}>
            <Group t={t} title={w.display}>
              {[<Row key="l" t={t} icon="language" i={2} title={w.rows.language} value={w.languageName} />, <Appearance key="d" t={t} />]}
            </Group>
            <Group t={t} title={w.rows.notifications}>
              {settingsAlerts(props.app, props.lang).map((title, i) => (
                <Row key={title} t={t} icon="notifications" i={i + 3} title={title} end={<Toggle on t={t} />} />
              ))}
            </Group>
            <Group t={t} title={w.security}>
              {[<Row key="v" t={t} icon="devices" i={0} title={w.rows.devices} />, <Row key="del" t={t} icon="delete" i={0} title={w.rows.deleteAccount} danger />]}
            </Group>
            <span style={{ textAlign: "center", fontSize: 12, color: p.textSecondary }}>{w.cards.version}</span>
          </div>
        );
      break;
    case "notifications":
      body = (
        <div style={{ padding: "8px 16px 28px", display: "flex", flexDirection: "column", gap: 10 }}>
          {chromeNotes(props.app, props.lang, props.course).map(({ icon, head, text }, i) => (
            <Fragment key={i}>
            {i === 0 || (props.grouped && i === 2) ? (
              // 258 C In groups: the new ones under New, the rest under Earlier.
              <span data-notes-group={props.grouped ? (i ? "earlier" : "new") : undefined} style={{ paddingInline: 6, marginTop: i ? 10 : 0, fontSize: 12.5, fontWeight: 700, letterSpacing: "0.06em", textTransform: "uppercase", color: props.grouped && !i ? t.accent : p.textSecondary }}>
                {props.grouped ? (i ? w.cards.earlier : w.cards.newer) : w.today}
              </span>
            ) : null}
            <div key={i} style={{ ...cardStyle(t), display: "flex", gap: 12, padding: 14, alignItems: "flex-start" }}>
              <span style={{ width: 40, height: 40, borderRadius: 14, flex: "none", display: "flex", alignItems: "center", justifyContent: "center", background: alpha(tint(t, i), p.dark ? 0.22 : 0.13) }}>
                <Icon name={icon} size={21} color={tint(t, i)} fill />
              </span>
              <span style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 2 }}>
                <b style={{ fontSize: 15, fontWeight: 700, color: p.text }}>{head}</b>
                <span style={{ fontSize: 13.5, color: p.textSecondary }}>{text}</span>
              </span>
              {i === 0 || (props.grouped && i === 1) ? <span style={{ width: 9, height: 9, borderRadius: 5, background: t.accent, marginTop: 6 }} /> : null}
            </div>
            </Fragment>
          ))}
        </div>
      );
      break;
    case "edit_profile":
      body = (
        <div style={{ padding: "8px 16px 28px", display: "flex", flexDirection: "column", gap: 16, alignItems: "stretch" }}>
          <span style={{ alignSelf: "center", width: 96, height: 96, borderRadius: 48, display: "flex", alignItems: "center", justifyContent: "center", background: `linear-gradient(140deg, ${p.primary}, ${mix(p.primary, t.accent, 0.5)})`, boxShadow: `0 14px 30px ${alpha(p.primary, 0.3)}`, position: "relative" }}>
            <Icon name="person" size={46} color="#FFFFFF" fill />
            <span style={{ position: "absolute", bottom: 2, insetInlineEnd: 2, width: 30, height: 30, borderRadius: 15, background: p.surface, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 2px 8px rgba(0,0,0,0.2)" }}>
              <Icon name="photo_camera" size={16} color={p.primary} />
            </span>
          </span>
          <div style={{ ...cardStyle(t), padding: "4px 0" }}>
            {[w.fullName, w.phone, w.email].map((label, i) => (
              <div key={label} style={{ padding: "10px 16px", borderTop: i ? `1px solid ${p.divider}` : undefined, display: "flex", flexDirection: "column", gap: 2 }}>
                <span style={{ fontSize: 12, fontWeight: 700, color: p.textSecondary }}>{label}</span>
                <span dir={i ? "ltr" : undefined} style={{ fontSize: 15, color: p.text, textAlign: t.rtl ? "right" : "left" }}>
                  {i === 0 ? w.sampleName : i === 1 ? w.samplePhone : "sara@example.com"}
                </span>
              </div>
            ))}
          </div>
          <span style={{ height: 52, borderRadius: 26, background: p.primary, color: p.onPrimary, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: 15.5, boxShadow: `0 12px 26px ${alpha(p.primary, 0.32)}` }}>{w.save}</span>
        </div>
      );
      break;
    default:
      body = (
        <div style={{ padding: "8px 16px 28px", display: "flex", flexDirection: "column", gap: 12 }}>
          {listed.rows.map((o, i) => (
            <div key={i} style={{ ...cardStyle(t), display: "flex", gap: 12, padding: 14, alignItems: "center" }}>
              <span style={{ width: 48, height: 48, borderRadius: 16, flex: "none", display: "flex", alignItems: "center", justifyContent: "center", background: `linear-gradient(140deg, ${alpha(tint(t, i), 0.22)}, ${alpha(tint(t, i), 0.08)})` }}>
                <Icon name={o.icon} size={23} color={tint(t, i)} fill />
              </span>
              <span style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 2 }}>
                <b style={{ fontSize: 15, fontWeight: 750, color: p.text }}>{o.title}</b>
                <span style={{ fontSize: 13, color: p.textSecondary }}>{o.meta}</span>
              </span>
              <span data-chrome-state="" style={{ padding: "5px 10px", borderRadius: 999, fontSize: 12, fontWeight: 700, ...stateColours(t, props, o.done) }}>
                {o.status}
              </span>
            </div>
          ))}
        </div>
      );
  }
  return (
    <div data-studio-screen-drawn={`system:${props.screen}:${props.look}`} style={{ flex: "1 0 auto", display: "flex", flexDirection: "column", background: wash, color: p.text, paddingTop: heroFirst ? 0 : props.top, minHeight: 300 }}>
      {largeTitle}
      {body}
    </div>
  );
}
// ——— end 130.21–130.25 ———
