"use client";

import { useState, useSyncExternalStore, type CSSProperties, type ReactNode } from "react";
import { PhoneFrame } from "@/components/device-frame";
import type { Pickable } from "@/lib/hosted/pages/pickable";
import { BLOCK_DEFINITIONS } from "@/lib/pages/blocks";
import { cleanBlockHtml } from "@/lib/pages/html";
import { SOCIAL_LABELS, WEEKDAY_LABELS } from "@/lib/pages/labels";
import { SOURCE_NAMES } from "@/lib/pages/sources";
import { withFilledTexts } from "@/lib/pages/fill-texts";
import { MORE_TAB_ID, moreLabel, splitTabs } from "@/lib/pages/tab-bar";
import { translated, translatedBlock } from "@/lib/pages/translate";
import { RTL_LANGUAGES, type Appearance, type BlockLook, type BlockSpacing, type HeaderIcon, type LanguageCode, type LayoutBlock, type LayoutContent, type LayoutPage } from "@/lib/pages/types";
import { useOptionalDashT } from "@/components/dashboard-i18n";
import { IconGlyph } from "./controls";

/**
 * A phone showing the draft roughly as the app draws it in the chosen
 * template, in the language being edited. Lists show the names of the
 * client's entries when we can read them (lib/hosted/pages/pickable.ts), else
 * sample cards.
 */

interface Theme {
  bg: string;
  surface: string;
  text: string;
  muted: string;
  line: string;
  primary: string;
  secondary: string;
  radius: number;
  card: CSSProperties;
  /** 99.3 How the block's pictures fit; cover unless its look says contain. */
  fit?: "cover" | "contain";
}

/** 99.3 The theme for one block: its own corners and picture fit. */
function blockTheme(theme: Theme, look: BlockLook | null | undefined): Theme {
  if (!look) return theme;
  const radius = look.corners === "sharp" ? 2 : look.corners === "round" ? 18 : theme.radius;
  return { ...theme, radius, card: { ...theme.card, borderRadius: radius }, fit: look.image_fit ?? "cover" };
}

/** 99.3 Where the block's texts sit and their size, as the app shows them. */
const TEXT_ZOOM = { small: 0.875, medium: 1, large: 1.2 } as const;

function themeOf(appearance: Appearance, primary: string): Theme {
  const dark = appearance.theme_mode === "dark";
  const minimal = appearance.template === "minimal";
  const radius = appearance.corners === "sharp" ? 2 : appearance.corners === "round" ? 18 : 10;
  const surface = dark ? "#1d1c30" : minimal ? "#ffffff" : "#ffffff";
  const line = dark ? "#34334a" : "#e4ded3";
  const card: CSSProperties =
    appearance.cards === "elevated"
      ? { background: surface, boxShadow: dark ? "0 2px 8px rgba(0,0,0,.5)" : "0 2px 8px rgba(14,13,36,.12)" }
      : appearance.cards === "outlined"
        ? { background: surface, border: `1px solid ${line}` }
        : { background: dark ? "#26253a" : "#f1ece3" };
  return {
    bg: dark ? "#0e0d24" : minimal ? "#ffffff" : "#faf7f2",
    surface,
    text: dark ? "#f4efe6" : "#0e0d24",
    muted: dark ? "#a9a6bd" : "#6b6880",
    line,
    primary: dark && primary.toLowerCase() === "#0e0d24" ? "#f4efe6" : primary,
    secondary: appearance.secondary_color ?? "#e8b04b",
    radius,
    card: { ...card, borderRadius: radius },
  };
}

function hostOf(url: string | undefined): string | null {
  try {
    return url ? new URL(url).hostname : null;
  } catch {
    return null;
  }
}

function Sample({ theme, n, label, layout }: { theme: Theme; n: number; label: string; layout: string }) {
  const image = <div style={{ background: theme.line, borderRadius: theme.radius, aspectRatio: layout === "list" ? "1" : "4 / 3", width: layout === "list" ? 44 : "100%" }} />;
  return (
    <div style={{ ...theme.card, padding: 6, display: "flex", flexDirection: layout === "list" ? "row" : "column", gap: 6, minWidth: layout === "carousel" ? 104 : undefined, alignItems: layout === "list" ? "center" : undefined }}>
      {image}
      <div style={{ fontSize: 11, fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{label || `Entry ${n}` /* i18n-ok: the app's preview */}</div>
    </div>
  );
}

/** 82.5 The owner's own icon when there is one, else the icon. */
function OwnOrIcon({ url, name, size }: { url?: string | null; name: string; size: number }) {
  // eslint-disable-next-line @next/next/no-img-element -- the owner's own picture, any address
  return url ? <img src={url} alt="" width={size} height={size} style={{ width: size, height: size, objectFit: "contain" }} /> : <IconGlyph name={name} size={size} />;
}

const LOOK_SPACE: Record<BlockSpacing, number> = { none: 0, small: 4, medium: 8, large: 16 };

/** 82.5 A block's background within the brand, and the space around it. */
function LookBox({ look, theme, children }: { look?: BlockLook | null; theme: Theme; children: ReactNode }) {
  if (!look) return <>{children}</>;
  const space = LOOK_SPACE[look.spacing];
  const background = { none: undefined, tint: `color-mix(in srgb, ${theme.primary} 10%, ${theme.bg})`, primary: theme.primary, secondary: theme.secondary, surface: theme.surface }[look.background];
  const light = look.background === "primary" || look.background === "secondary";
  const align = look.align && look.align !== "start" ? look.align : undefined;
  return (
    <div
      data-block-look={`${look.background} ${look.spacing}${align ? ` ${align}` : ""}${look.text_size && look.text_size !== "medium" ? ` ${look.text_size}` : ""}`}
      style={{
        margin: `${space - 6}px 0`,
        padding: background ? `${Math.max(space, 8)}px 10px` : 0,
        background,
        color: light ? "#fff" : undefined,
        borderRadius: background ? theme.radius : undefined,
        // 99.3 Its texts' place and size.
        textAlign: align,
        zoom: look.text_size ? TEXT_ZOOM[look.text_size] : undefined,
      }}
    >
      {children}
    </div>
  );
}

// i18n-ok-begin: the client app's own screens, in the app's language (they stay as the app shows them).
function BlockPreview({ block, theme, appearance, pickable, lang, def }: { block: LayoutBlock; theme: Theme; appearance: Appearance; pickable: Pickable; lang: LanguageCode; def: LanguageCode }) {
  const b = translatedBlock(block, lang, def);
  const bold = appearance.template === "bold";
  const title = b.title ? <div style={{ fontSize: bold ? 15 : 13, fontWeight: 800, margin: "4px 0 6px" }}>{b.title}</div> : null;
  switch (b.type) {
    case "banner":
      return (
        <div>
          {title}
          <div
            style={{
              borderRadius: theme.radius,
              minHeight: bold ? 130 : 110,
              background: b.image_url ? `center / ${theme.fit ?? "cover"} no-repeat url("${encodeURI(b.image_url)}"), ${theme.fit === "contain" ? theme.bg : theme.primary}` : theme.primary,
              color: "#fff",
              display: "flex",
              flexDirection: "column",
              justifyContent: "flex-end",
              padding: 12,
            }}
          >
            {b.heading ? <div style={{ fontSize: bold ? 19 : 16, fontWeight: 800, textShadow: "0 1px 3px rgba(0,0,0,.5)" }}>{b.heading}</div> : null}
            {b.subheading ? <div style={{ fontSize: 11, textShadow: "0 1px 3px rgba(0,0,0,.5)" }}>{b.subheading}</div> : null}
          </div>
        </div>
      );
    case "text":
      return (
        <div>
          {title}
          <div className="yallapp-preview-text" style={{ fontSize: 12, lineHeight: 1.45 }} dangerouslySetInnerHTML={{ __html: cleanBlockHtml(b.html ?? "") || `<p style="color:${theme.muted}">Text</p>` }} />
        </div>
      );
    case "image":
      return (
        <div>
          {title}
          {b.image_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={b.image_url} alt="" style={{ width: "100%", borderRadius: theme.radius, aspectRatio: b.aspect_ratio ? String(b.aspect_ratio) : undefined, objectFit: theme.fit ?? "cover", display: "block" }} />
          ) : (
            <div style={{ background: theme.line, borderRadius: theme.radius, aspectRatio: String(b.aspect_ratio ?? 1.78) }} />
          )}
        </div>
      );
    case "video":
      return (
        <div>
          {title}
          <div style={{ background: "#000", borderRadius: theme.radius, aspectRatio: "16 / 9", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff" }}>
            <IconGlyph name="play_circle" size={36} />
          </div>
        </div>
      );
    case "button": {
      const style: CSSProperties =
        b.style === "outlined"
          ? { border: `1.5px solid ${theme.primary}`, color: theme.primary }
          : b.style === "text"
            ? { color: theme.primary }
            : { background: theme.primary, color: "#fff" };
      return (
        <div>
          {title}
          <div style={{ ...style, borderRadius: theme.radius, padding: "9px 12px", fontSize: 12, fontWeight: 700, display: "flex", gap: 6, justifyContent: "center", alignItems: "center" }}>
            {b.icon ? <IconGlyph name={b.icon} size={16} /> : null}
            {b.label || "Button"}
          </div>
        </div>
      );
    }
    case "items": {
      const source = b.source ?? "courses";
      const entries = pickable.items[source] ?? [];
      const ids = b.query?.ids ?? [];
      const names = ids.length ? ids.map((id) => entries.find((e) => e.id === id)?.title ?? `#${id}`) : entries.map((e) => e.title);
      const count = Math.min(ids.length || b.query?.limit || 3, b.layout === "grid" ? 4 : 3);
      const layout = b.layout ?? "carousel";
      return (
        <div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
            {title ?? <div style={{ fontSize: 13, fontWeight: 800, margin: "4px 0 6px" }}>{SOURCE_NAMES[source]}</div>}
            {b.see_all ? <span style={{ fontSize: 10, color: theme.primary, fontWeight: 700 }}>See all</span> : null}
          </div>
          <div
            style={{
              display: layout === "grid" ? "grid" : "flex",
              gridTemplateColumns: "1fr 1fr",
              flexDirection: layout === "list" ? "column" : "row",
              gap: 6,
              overflow: "hidden",
            }}
          >
            {Array.from({ length: count }, (_, i) => (
              <Sample key={i} theme={theme} n={i + 1} label={names[i] ?? ""} layout={layout} />
            ))}
          </div>
        </div>
      );
    }
    case "categories": {
      const names = (pickable.categories[b.source ?? "courses"] ?? []).map((c) => c.name);
      const shown = names.length ? names.slice(0, 4) : ["Category", "Category", "Category"];
      return (
        <div>
          {title}
          <div style={{ display: b.style === "tiles" ? "grid" : "flex", gridTemplateColumns: "1fr 1fr", gap: 6, flexWrap: "nowrap", overflow: "hidden" }}>
            {shown.map((name, i) => (
              <span
                key={i}
                style={{
                  ...(b.style === "tiles" ? { ...theme.card, padding: 12 } : { border: `1px solid ${theme.line}`, borderRadius: 999, padding: "4px 10px" }),
                  fontSize: 11,
                  fontWeight: 600,
                  whiteSpace: "nowrap",
                }}
              >
                {name}
              </span>
            ))}
          </div>
        </div>
      );
    }
    case "search":
      return (
        <div>
          {title}
          <div style={{ ...theme.card, display: "flex", alignItems: "center", gap: 6, padding: "8px 10px", color: theme.muted, fontSize: 12 }}>
            <IconGlyph name="search" size={16} />
            {b.placeholder || "Search"}
          </div>
        </div>
      );
    case "continue_learning":
      return (
        <div>
          {title}
          <div style={{ ...theme.card, padding: 10, display: "flex", flexDirection: "column", gap: 6 }}>
            <div style={{ fontSize: 12, fontWeight: 700 }}>{pickable.items.courses?.[0]?.title ?? "A course in progress"}</div>
            <div style={{ height: 5, borderRadius: 3, background: theme.line }}>
              <div style={{ width: "40%", height: 5, borderRadius: 3, background: theme.secondary }} />
            </div>
          </div>
        </div>
      );
    case "embed":
      return (
        <div>
          {title}
          <div style={{ ...theme.card, height: Math.min(b.height ?? 120, 220), display: "flex", alignItems: "center", justifyContent: "center", color: theme.muted, fontSize: 11, gap: 4 }}>
            <IconGlyph name="web" size={18} />
            {hostOf(b.url) ?? "Web page"}
          </div>
        </div>
      );
    case "spacer":
      return <div style={{ height: b.size === "small" ? 8 : b.size === "large" ? 32 : 16 }} />;
    default:
      return (
        <div>
          {title}
          <MoreBlockPreview block={b} theme={theme} bold={bold} />
        </div>
      );
  }
}

// 33 The new blocks, roughly as the app draws them.

const TONES = {
  info: { bg: "#E6EEF9", text: "#1D3F72", icon: "info" },
  success: { bg: "#E3F3E8", text: "#1D5A33", icon: "check_circle" },
  warning: { bg: "#FBEFD9", text: "#7A4B0E", icon: "warning" },
} as const;

const CONTACT_BUTTONS = [
  { key: "phone", icon: "call", label: "Call" },
  { key: "whatsapp", icon: "chat", label: "WhatsApp" },
  { key: "email", icon: "mail", label: "Email" },
  { key: "address", icon: "directions", label: "Directions" },
  { key: "website", icon: "language", label: "Website" },
] as const;

const DAYS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"] as const;

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("") || "?";

function Small({ theme, children }: { theme: Theme; children: ReactNode }) {
  return <div style={{ color: theme.muted, fontSize: 10 }}>{children}</div>;
}

/** The minute now on the client; null on the server, so the page renders the same on both. */
function useMinute(): number | null {
  return useSyncExternalStore(
    (changed) => {
      const timer = setInterval(changed, 60_000);
      return () => clearInterval(timer);
    },
    () => Math.floor(Date.now() / 60_000),
    () => null,
  );
}

function CountdownPreview({ block: b, theme }: { block: LayoutBlock; theme: Theme }) {
  const minute = useMinute();
  const left = minute === null ? null : Math.max(0, Date.parse(b.ends_at ?? "") - minute * 60_000) || 0;
  const parts = left === null ? [null, null, null] : [Math.floor(left / 86_400_000), Math.floor(left / 3_600_000) % 24, Math.floor(left / 60_000) % 60];
  return (
    <div style={{ ...theme.card, padding: 10, display: "flex", flexDirection: "column", gap: 6, alignItems: "center" }}>
      <div style={{ fontSize: 12, fontWeight: 700 }}>{b.heading || "Countdown"}</div>
      <div style={{ display: "flex", gap: 8 }}>
        {parts.map((n, i) => (
          <div key={i} style={{ textAlign: "center" }}>
            <div style={{ fontSize: 18, fontWeight: 800, color: theme.primary }}>{n === null ? "--" : String(n).padStart(2, "0")}</div>
            <Small theme={theme}>{["days", "hours", "min"][i]}</Small>
          </div>
        ))}
      </div>
      {b.label ? <div style={{ fontSize: 11, fontWeight: 700, color: theme.primary }}>{b.label}</div> : null}
    </div>
  );
}

function MoreBlockPreview({ block: b, theme, bold }: { block: LayoutBlock; theme: Theme; bold: boolean }) {
  switch (b.type) {
    case "slider": {
      const first = b.slides?.[0];
      const count = b.slides?.length ?? 0;
      // 1.6 Its shape (else the design's: 16:10 bold, 16:9 others) and how it shows where it is.
      const indicator = count > 1 ? (b.indicator ?? "dots") : null;
      return (
        <div data-slider-indicator={indicator ?? undefined}>
          <div
            style={{
              position: "relative",
              borderRadius: theme.radius,
              aspectRatio: String(b.aspect_ratio ?? (bold ? 1.6 : 1.78)),
              background: first?.image_url ? `center / ${theme.fit ?? "cover"} no-repeat url("${encodeURI(first.image_url)}"), ${theme.primary}` : `linear-gradient(135deg, ${theme.primary}, ${theme.secondary})`,
              color: "#fff",
              display: "flex",
              flexDirection: "column",
              justifyContent: "flex-end",
              padding: 12,
            }}
          >
            {indicator === "progress" ? (
              <div style={{ position: "absolute", insetInline: 12, top: 10, display: "flex", gap: 3 }}>
                {Array.from({ length: count }, (_, i) => (
                  <span key={i} style={{ flex: 1, height: 3, borderRadius: 2, background: i === 0 ? "#fff" : "rgba(255,255,255,.45)" }} />
                ))}
              </div>
            ) : null}
            {indicator === "count" ? (
              <span style={{ position: "absolute", insetInlineEnd: 10, top: 10, fontSize: 10, fontWeight: 700, padding: "2px 7px", borderRadius: 999, background: "rgba(14,13,36,.55)" }}>
                <bdi dir="ltr">1 / {count}</bdi>
              </span>
            ) : null}
            <div style={{ fontSize: bold ? 18 : 15, fontWeight: 800, textShadow: "0 1px 3px rgba(0,0,0,.35)" }}>{first?.heading || "Slide"}</div>
            {first?.subheading ? <div style={{ fontSize: 11, textShadow: "0 1px 3px rgba(0,0,0,.35)" }}>{first.subheading}</div> : null}
          </div>
          {indicator === "dots" ? (
            <div style={{ display: "flex", justifyContent: "center", gap: 4, marginTop: 6 }}>
              {(b.slides ?? []).map((_, i) => (
                <span key={i} style={{ width: i === 0 ? 14 : 6, height: 6, borderRadius: 3, background: i === 0 ? theme.primary : theme.line }} />
              ))}
            </div>
          ) : null}
        </div>
      );
    }
    case "quick_links": {
      const row = b.style === "row";
      return (
        <div style={{ display: row ? "flex" : "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 6, overflow: "hidden" }}>
          {(b.links ?? []).map((l, i) => (
            <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4, minWidth: row ? 60 : undefined }}>
              <span style={{ ...theme.card, width: 40, height: 40, display: "flex", alignItems: "center", justifyContent: "center", color: theme.primary }}>
                <OwnOrIcon url={l.icon_url} name={l.icon} size={20} />
              </span>
              <span style={{ fontSize: 10, fontWeight: 600, textAlign: "center", lineHeight: 1.2 }}>{l.label || "Link"}</span>
            </div>
          ))}
        </div>
      );
    }
    case "testimonials": {
      const q = b.quotes?.[0];
      return (
        <div style={{ ...theme.card, padding: 10, display: "flex", flexDirection: "column", gap: 6 }}>
          {q?.rating ? <div style={{ color: theme.secondary, fontSize: 12, letterSpacing: 1 }}>{"★".repeat(q.rating)}</div> : null}
          <div style={{ fontSize: 12, lineHeight: 1.4 }}>{q?.text ? `“${q.text}”` : "A quote"}</div>
          <div style={{ fontSize: 11, fontWeight: 700 }}>
            {q?.name || "Name"}
            {q?.role ? <span style={{ color: theme.muted, fontWeight: 500 }}> · {q.role}</span> : null}
          </div>
        </div>
      );
    }
    case "faq":
      return (
        <div style={{ display: "flex", flexDirection: "column" }}>
          {(b.questions ?? []).map((q, i) => (
            <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 6, padding: "8px 0", borderBottom: `1px solid ${theme.line}`, fontSize: 12, fontWeight: 600 }}>
              {q.question || "A question"}
              <IconGlyph name="expand_more" size={16} />
            </div>
          ))}
        </div>
      );
    case "countdown":
      return <CountdownPreview block={b} theme={theme} />;
    case "contact": {
      const has = (key: (typeof CONTACT_BUTTONS)[number]["key"]) => (key === "address" ? Boolean(b.address) || (b.latitude !== null && b.latitude !== undefined) : Boolean(b[key]));
      const shown = CONTACT_BUTTONS.filter((c) => has(c.key));
      return (
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
          {(shown.length ? shown : CONTACT_BUTTONS.slice(0, 2)).map((c) => (
            <span key={c.key} style={{ ...theme.card, display: "flex", alignItems: "center", gap: 4, padding: "6px 10px", fontSize: 11, fontWeight: 700, color: theme.primary }}>
              <IconGlyph name={c.icon} size={15} />
              {c.label}
            </span>
          ))}
        </div>
      );
    }
    case "hours":
      return (
        <div style={{ ...theme.card, padding: 10, display: "flex", flexDirection: "column", gap: 3, fontSize: 11 }}>
          {DAYS.map((day) => {
            const periods = (b.hours ?? []).filter((h) => h.day === day);
            return (
              <div key={day} style={{ display: "flex", justifyContent: "space-between", gap: 6 }}>
                <span>{WEEKDAY_LABELS[day]}</span>
                <span style={{ color: periods.length ? theme.text : theme.muted }}>{periods.length ? periods.map((p) => `${p.opens}–${p.closes}`).join(", ") : "Closed"}</span>
              </div>
            );
          })}
          {b.note ? <Small theme={theme}>{b.note}</Small> : null}
        </div>
      );
    case "social":
      return (
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
          {(b.profiles ?? []).map((p, i) => (
            <span key={i} style={{ border: `1px solid ${theme.line}`, borderRadius: 999, padding: "4px 10px", fontSize: 11, fontWeight: 600 }}>
              {SOCIAL_LABELS[p.network]}
            </span>
          ))}
        </div>
      );
    case "team": {
      const list = b.layout === "list";
      return (
        <div style={{ display: list ? "flex" : "grid", gridTemplateColumns: b.layout === "grid" ? "1fr 1fr" : undefined, gridAutoFlow: b.layout === "carousel" ? "column" : undefined, flexDirection: "column", gap: 6, overflow: "hidden" }}>
          {(b.people ?? []).map((p, i) => (
            <div key={i} style={{ ...theme.card, padding: 8, display: "flex", flexDirection: list ? "row" : "column", alignItems: "center", gap: 6, minWidth: list ? undefined : 96 }}>
              <span style={{ width: 36, height: 36, flex: "none", borderRadius: 999, background: theme.secondary, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 800 }}>
                {initials(p.name)}
              </span>
              <div style={{ textAlign: list ? "start" : "center", minWidth: 0 }}>
                <div style={{ fontSize: 11, fontWeight: 700 }}>{p.name || "Name"}</div>
                {p.role ? <Small theme={theme}>{p.role}</Small> : null}
              </div>
            </div>
          ))}
        </div>
      );
    }
    case "stats":
      return (
        <div style={{ display: "grid", gridTemplateColumns: `repeat(${Math.max(1, b.stats?.length ?? 2)}, 1fr)`, gap: 6 }}>
          {(b.stats ?? []).map((s, i) => (
            <div key={i} style={{ ...theme.card, padding: 8, textAlign: "center" }}>
              {/* 110 Its own direction, so "10+" doesn't read "+10" right to left. */}
              <div dir="auto" data-stat-value="" style={{ fontSize: 16, fontWeight: 800, color: theme.primary }}>
                {s.value || "0"}
              </div>
              <Small theme={theme}>{s.label || "Label"}</Small>
            </div>
          ))}
        </div>
      );
    case "notice": {
      const tone = TONES[b.tone ?? "info"];
      return (
        <div style={{ background: tone.bg, color: tone.text, borderRadius: theme.radius, padding: "8px 10px", display: "flex", gap: 6, alignItems: "flex-start", fontSize: 11, fontWeight: 600 }}>
          <IconGlyph name={tone.icon} size={16} />
          <span style={{ flex: 1 }}>
            {b.text || "A notice"}
            {b.label ? <span style={{ textDecoration: "underline", marginInlineStart: 4 }}>{b.label}</span> : null}
          </span>
        </div>
      );
    }
    // 99.4
    case "cards":
      return (
        <div data-preview-cards="" style={{ display: "grid", gridTemplateColumns: `repeat(${b.columns ?? 2}, 1fr)`, gap: 6 }}>
          {(b.cards ?? []).map((c, i) => (
            <div key={i} style={{ ...theme.card, overflow: "hidden" }}>
              {c.image_url ? <div style={{ aspectRatio: "4 / 3", background: `center / ${theme.fit ?? "cover"} no-repeat url("${encodeURI(c.image_url)}"), ${theme.line}` }} /> : null}
              <div style={{ padding: 7 }}>
                <div style={{ fontSize: 11, fontWeight: 700 }}>{c.title || "Title"}</div>
                {c.text ? <Small theme={theme}>{c.text}</Small> : null}
              </div>
            </div>
          ))}
        </div>
      );
    case "gallery":
      return (
        <div data-preview-gallery="" style={{ display: "grid", gridTemplateColumns: `repeat(${b.columns ?? 3}, 1fr)`, gap: 3 }}>
          {(b.images ?? []).map((g, i) => (
            <div key={i} style={{ aspectRatio: "1", borderRadius: Math.min(theme.radius, 8), background: g.image_url ? `center / ${theme.fit ?? "cover"} no-repeat url("${encodeURI(g.image_url)}"), ${theme.line}` : theme.line }} />
          ))}
        </div>
      );
    case "map":
      return (
        <div data-preview-map="" style={{ ...theme.card, padding: 10, display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ width: 32, height: 32, flex: "none", borderRadius: 999, background: theme.primary, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <IconGlyph name="location_on" size={18} />
          </span>
          <div style={{ minWidth: 0, flex: 1 }}>
            <div style={{ fontSize: 11, fontWeight: 700 }}>{b.name || b.address || "Location"}</div>
            {b.name && b.address ? <Small theme={theme}>{b.address}</Small> : null}
          </div>
          <span style={{ fontSize: 10, fontWeight: 700, color: theme.primary }}>{b.label || "Directions"}</span>
        </div>
      );
    case "divider":
      return <hr data-preview-divider={b.style ?? "line"} style={{ border: 0, borderTop: `${b.style === "dots" ? 3 : 1}px ${b.style === "dashed" ? "dashed" : b.style === "dots" ? "dotted" : "solid"} ${theme.line}`, margin: "4px 0" }} />;
    case "form":
      return (
        <div data-preview-form="" style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          {(b.fields ?? []).map((f, i) => (
            <div key={i}>
              <div style={{ fontSize: 10, fontWeight: 700, marginBottom: 2 }}>
                {f.label || "Question"}
                {f.required ? " *" : ""}
              </div>
              <div style={{ height: f.kind === "long_text" ? 38 : 22, borderRadius: Math.min(theme.radius, 8), border: `1px solid ${theme.line}`, background: theme.surface }} />
            </div>
          ))}
          <div style={{ marginTop: 2, padding: "6px 0", borderRadius: Math.min(theme.radius, 10), background: theme.primary, color: "#fff", fontSize: 11, fontWeight: 700, textAlign: "center" }}>{b.submit_label || "Send"}</div>
        </div>
      );
    default: {
      // 83.1 A block the preview has no drawing for: its name and icon, from its definition.
      const def = BLOCK_DEFINITIONS[(b as LayoutBlock).type];
      return def ? (
        <div data-block-placeholder="" style={{ display: "flex", alignItems: "center", gap: 6, padding: 10, borderRadius: theme.radius, border: `1px dashed ${theme.muted}`, color: theme.muted, fontSize: 12 }}>
          <IconGlyph name={def.icon} size={16} />
          {def.label}
        </div>
      ) : null;
    }
  }
}

// i18n-ok-end

/**
 * 33 A small, still picture of a design's home page (the Branding step and
 * "Start from a design"): the same drawing at a smaller size, hidden from
 * screen readers since the design's name and description say what it is.
 */
export function DesignThumb({ layout, app }: { layout: LayoutContent; app: { name: string; primaryColor: string; logoUrl?: string | null } }) {
  return (
    <div aria-hidden="true" inert className="pointer-events-none flex h-[300px] justify-center overflow-hidden">
      <div style={{ zoom: 0.46 }}>
        <PhonePreview layout={layout} page={layout.pages[0] ?? null} lang={layout.languages.default} pickable={NOTHING_PICKED} app={app} onOpenPage={() => undefined} still />
      </div>
    </div>
  );
}

const NOTHING_PICKED: Pickable = { items: {}, categories: {} };

/** 82.2 What the editor's quick view lets the owner do on the phone. */
export interface PhoneEditing {
  selected: string | null;
  /** The block's name, as the editor's list shows it. */
  name: (block: LayoutBlock) => string;
  onSelect: (id: string) => void;
  /** A block from Add a block, dropped before the block at `index` (the page's length: at the end). */
  onDrop: (type: LayoutBlock["type"], index: number) => void;
}

/** 101 The header buttons' icons (Material Symbols), in the editor and the preview. */
export const HEADER_ICON_GLYPHS: Record<HeaderIcon, string> = {
  search: "search",
  cart: "shopping_cart",
  notifications: "notifications",
  chat: "chat",
  account: "account_circle",
};

/**
 * The top of the page as the app draws it: the template's bar with the
 * page's title, or (101) the header chosen in the look, with its buttons.
 */
function PhoneHeader({
  appearance,
  theme,
  classic,
  menu,
  title,
  app,
  search,
}: {
  appearance: Appearance;
  theme: Theme;
  classic: boolean;
  menu: boolean;
  title: string | null;
  app: { name: string; logoUrl?: string | null };
  search: string;
}) {
  const header = appearance.header;
  const style: CSSProperties = {
    // Room for the status bar and the camera above the title.
    padding: "12cqw 14px 10px",
    background: classic ? theme.primary : theme.bg,
    color: classic ? "#fff" : theme.text,
    borderBottom: appearance.template === "minimal" ? `1px solid ${theme.line}` : undefined,
    fontWeight: 800,
    fontSize: appearance.template === "bold" ? 20 : 15,
  };
  // 82.5 The side menu's button.
  const menuButton = menu ? (
    <span aria-hidden="true" style={{ display: "inline-flex", verticalAlign: "middle", marginInlineEnd: 6 }} data-phone-menu="">
      <IconGlyph name="menu" size={20} />
    </span>
  ) : null;
  if (!header) {
    return (
      <div style={style}>
        {menuButton}
        {title ?? app.name}
      </div>
    );
  }
  const icons = header.icons.length ? (
    <span style={{ display: "inline-flex", gap: 8, marginInlineStart: "auto", flex: "none" }} data-phone-header-icons={header.icons.join(" ")}>
      {header.icons.map((icon) => (
        <IconGlyph key={icon} name={HEADER_ICON_GLYPHS[icon]} size={20} />
      ))}
    </span>
  ) : null;
  const row: CSSProperties = { display: "flex", alignItems: "center", gap: 6, minHeight: 24 };
  const logo = (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 6, minWidth: 0, fontSize: 15 }}>
      {/* eslint-disable-next-line @next/next/no-img-element -- the app's own logo, any address */}
      {app.logoUrl ? <img src={app.logoUrl} alt="" style={{ height: 22, width: "auto", maxWidth: 90, objectFit: "contain" }} /> : null}
      <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{app.name}</span>
    </span>
  );
  return (
    <div style={style} data-phone-header={header.layout}>
      {header.layout === "centered" ? (
        <div style={{ ...row, position: "relative" }}>
          {menuButton ?? <span />}
          <span style={{ position: "absolute", insetInline: 40, textAlign: "center", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", fontSize: 15 }}>{title ?? app.name}</span>
          {icons}
        </div>
      ) : header.layout === "title" ? (
        <>
          {menuButton || icons ? (
            <div style={{ ...row, marginBottom: title ? 8 : 0 }}>
              {menuButton}
              {icons}
            </div>
          ) : null}
          {title ?? (menuButton || icons ? null : app.name)}
        </>
      ) : (
        <>
          <div style={row}>
            {menuButton}
            {logo}
            {icons}
          </div>
          {header.layout === "search" ? (
            <div
              style={{
                marginTop: 10,
                display: "flex",
                alignItems: "center",
                gap: 6,
                padding: "7px 10px",
                borderRadius: theme.radius,
                background: classic ? "rgba(255,255,255,.18)" : theme.surface,
                border: classic ? undefined : `1px solid ${theme.line}`,
                fontSize: 12,
                fontWeight: 500,
                opacity: 0.85,
              }}
            >
              <IconGlyph name="search" size={16} />
              {search}
            </div>
          ) : title ? (
            <div style={{ marginTop: 8 }}>{title}</div>
          ) : null}
        </>
      )}
    </div>
  );
}

/** 82.2 What a block from Add a block carries while it is dragged. */
export const BLOCK_DRAG_TYPE = "application/x-yallapp-block";

export function PhonePreview({
  layout,
  page: pageIn,
  lang,
  pickable,
  app,
  onOpenPage,
  still = false,
  builtin,
  editing,
}: {
  layout: LayoutContent;
  page: LayoutPage | null;
  lang: LanguageCode;
  pickable: Pickable;
  app: { name: string; primaryColor: string; logoUrl?: string | null };
  onOpenPage: (slug: string) => void;
  /** 33 A thumbnail: no caption and nothing scrolls. */
  still?: boolean;
  /** 43 Yallapp's translations of the texts it wrote (English text, then language), shown where the owner wrote none, as the app does. */
  builtin?: Record<string, Record<string, string>>;
  /** 82.2 The editor's quick view: a block clicked opens it in the editor; a block from Add a block dropped on the phone goes where it falls. */
  editing?: PhoneEditing;
}) {
  const { appearance } = layout;
  const [dropAt, setDropAt] = useState<number | null>(null);
  const def = layout.languages.default;
  const theme = themeOf(appearance, app.primaryColor);
  const rtl = RTL_LANGUAGES.includes(lang);
  const filled = builtin ? withFilledTexts({ languages: layout.languages, tabs: layout.tabs, pages: pageIn ? [pageIn] : [] }, [lang], (text, l) => builtin[text]?.[l] ?? null) : null;
  // 109 Past five tabs, the fifth is More (with the rest, in the app).
  const allTabs = filled ? filled.tabs : layout.tabs;
  const split = splitTabs(allTabs);
  const tabs = split.more.length ? [...split.shown, { id: MORE_TAB_ID, label: moreLabel(lang), icon: "apps", target: { type: "screen" as const, screen: null } }] : allTabs;
  const page = filled ? (filled.pages[0] ?? null) : pageIn;
  const shown = page ? translated(page, lang, def) : null;
  const classic = appearance.template === "classic";
  // 56 The dashboard's words around the phone (the phone shows the app's own language).
  const dt = useOptionalDashT();
  return (
    <figure className="m-0 flex max-w-full flex-col items-center gap-2" aria-label={still ? undefined : (dt?.("pages.phonePreview") ?? "Phone preview")}> {/* i18n-ok: English outside the dashboard */}
      {/* 19 The shared phone frame; the screen clips the content to its rounded corners. */}
      <PhoneFrame className="w-[300px]">
        <div
          dir={rtl ? "rtl" : "ltr"}
          lang={lang}
          style={{
            height: "100%",
            background: theme.bg,
            color: theme.text,
            fontFamily: `"${appearance.font}", ui-sans-serif, system-ui, sans-serif`,
            display: "flex",
            flexDirection: "column",
          }}
        >
          <PhoneHeader
            appearance={appearance}
            theme={theme}
            classic={classic}
            menu={Boolean(layout.menu?.length)}
            title={shown?.show_title ? shown.title : null}
            app={app}
            search={dt?.("pages.headerSearch") ?? "Search"} // i18n-ok: English outside the dashboard
          />
          <div
            data-phone-blocks
            onDragOver={(event) => {
              if (!editing || !event.dataTransfer.types.includes(BLOCK_DRAG_TYPE)) return;
              event.preventDefault();
              // Below the last block, or on an empty page: at the end.
              if (event.target === event.currentTarget) setDropAt(page?.blocks.length ?? 0);
            }}
            onDragLeave={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDropAt(null);
            }}
            onDrop={(event) => {
              if (!editing) return;
              const type = event.dataTransfer.getData(BLOCK_DRAG_TYPE);
              event.preventDefault();
              const at = dropAt ?? page?.blocks.length ?? 0;
              setDropAt(null);
              if (type) editing.onDrop(type as LayoutBlock["type"], at);
            }}
            style={{
              flex: 1,
              overflowY: still ? "hidden" : "auto",
              padding: 12,
              display: "flex",
              flexDirection: "column",
              gap: 12,
              // 99.3 The page's own background.
              background: page?.background === "tint" ? `color-mix(in srgb, ${theme.primary} 8%, ${theme.bg})` : page?.background === "surface" ? theme.surface : undefined,
            }}
          >
            {/* 99.3 The picture across the page's top. */}
            {/* eslint-disable-next-line @next/next/no-img-element -- the owner's own picture, any address */}
            {page?.header_image_url ? <img data-page-header="" src={page.header_image_url} alt="" style={{ width: "100%", aspectRatio: "16 / 7", objectFit: "cover", borderRadius: theme.radius, display: "block", flex: "none" }} /> : null}
            {page?.blocks.length ? (
              page.blocks.map((block, i) => {
                const preview = (
                  <LookBox key={block.id} look={block.look} theme={blockTheme(theme, block.look)}>
                    <BlockPreview block={block} theme={blockTheme(theme, block.look)} appearance={appearance} pickable={pickable} lang={lang} def={def} />
                  </LookBox>
                );
                if (!editing) return preview;
                const selected = editing.selected === block.id;
                return (
                  <div
                    key={block.id}
                    role="button"
                    tabIndex={0}
                    aria-label={dt?.("pages.editOnPhone", { name: editing.name(block) }) ?? editing.name(block)}
                    aria-pressed={selected}
                    data-phone-block={block.id}
                    onClick={() => editing.onSelect(block.id)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter" || event.key === " ") {
                        event.preventDefault();
                        editing.onSelect(block.id);
                      }
                    }}
                    onDragOver={(event) => {
                      if (!event.dataTransfer.types.includes(BLOCK_DRAG_TYPE)) return;
                      event.preventDefault();
                      const box = event.currentTarget.getBoundingClientRect();
                      setDropAt(event.clientY < box.top + box.height / 2 ? i : i + 1);
                    }}
                    style={{
                      cursor: "pointer",
                      borderRadius: 10,
                      outline: selected ? `2px solid ${theme.primary}` : undefined,
                      outlineOffset: 3,
                      boxShadow: dropAt === i ? `0 -4px 0 ${theme.primary}` : dropAt === i + 1 && i === page.blocks.length - 1 ? `0 4px 0 ${theme.primary}` : undefined,
                    }}
                  >
                    {preview}
                  </div>
                );
              })
            ) : (
              <p style={{ color: theme.muted, fontSize: 12, textAlign: "center", marginTop: 40 }}>{dt?.("pages.addBlocksHere") ?? "Add blocks to this page." /* i18n-ok */}</p>
            )}
          </div>
          <nav style={{ display: "flex", borderTop: `1px solid ${theme.line}`, background: theme.surface, padding: "6px 4px 10px" }}>
            {tabs.map((tab) => {
              const t = translated(tab, lang, def);
              const current = tab.target.type === "page" && tab.target.page_slug === page?.slug;
              const style: CSSProperties = {
                flex: 1,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 2,
                border: 0,
                background: "transparent",
                color: current ? theme.primary : theme.muted,
                fontSize: 10,
                fontWeight: current ? 700 : 500,
                cursor: "pointer",
                fontFamily: "inherit",
              };
              const content = (
                <>
                  <OwnOrIcon url={tab.icon_url} name={tab.icon} size={22} />
                  {t.label}
                </>
              );
              // 33 A thumbnail sits inside a design's label: no buttons in it, so the label names its radio.
              if (still) {
                return (
                  <span key={tab.id} style={style}>
                    {content}
                  </span>
                );
              }
              return (
                <button
                  key={tab.id}
                  type="button"
                  tabIndex={-1}
                  onClick={() => (tab.target.type === "page" && tab.target.page_slug ? onOpenPage(tab.target.page_slug) : undefined)}
                  style={style}
                >
                  {content}
                </button>
              );
            })}
          </nav>
        </div>
      </PhoneFrame>
      {editing ? <p className="m-0 max-w-[300px] text-center text-xs text-muted">{dt?.("pages.phoneEditHint")}</p> : null}
      {still ? null : (
        <figcaption className="text-xs text-muted">
          {Object.values(pickable.items).some((list) => list && list.length > 0)
            ? (dt?.("pages.captionEntries") ?? "Preview of the draft. Lists show the names of your entries; pictures are placeholders.") /* i18n-ok */
            : (dt?.("pages.captionSamples") ?? "Preview of the draft. Lists show sample entries until we can read yours.") /* i18n-ok */}
        </figcaption>
      )}
    </figure>
  );
}
