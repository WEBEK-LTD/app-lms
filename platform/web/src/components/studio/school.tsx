import type { CSSProperties } from "react";
import type { StudioNode } from "@/lib/pages/types";
import { phonePicture } from "@/lib/studio-market/phone-pictures";
import { mix } from "./inks";
import { ARABIC_SCRIPT, leadingFor } from "./leading";

/**
 * 128 A `school` element in the editor's phone, as the app draws it for a
 * parent (lib/pages/types.ts `StudioSchool`): a sample family, since the
 * editor has no signed-in parent. The app draws the parent's own children,
 * their check-in at the gate, their class now and next and the bus home.
 */

export interface SchoolWords {
  /** Today's date, as the greeting shows it. */
  date: string;
  hello: string;
  childOne: string;
  childTwo: string;
  checkedIn: string;
  onTime: string;
  now: string;
  next: string;
  bus: string;
  busRoute: string;
  // 312 The model, what the child is doing now, and the family's things.
  onBus: string;
  minutes: string;
  followBus: string;
  homework: string;
  fees: string;
  news: string;
}

export const SCHOOL_WORDS_EN: SchoolWords = {
  date: "Thursday, 13 November",
  hello: "Good morning, Lina's family",
  childOne: "Lina · 5A",
  childTwo: "Adam · 2B",
  checkedIn: "Lina checked in at 07:42",
  onTime: "On time · the gate",
  now: "Now · Maths with Ms. Mona",
  next: "Next: Arabic at 08:50",
  bus: "Bus home leaves 14:20",
  busRoute: "Route 1 · Road 9 stop",
  onBus: "Lina is on the bus",
  minutes: "min",
  followBus: "Follow the bus",
  homework: "Homework",
  fees: "Fees",
  news: "School news",
};

/** The approved card's colours by day and by night. */
const DAY = { surface: "#FFFFFF", line: "#DFE5EC", ink: "#0E0D24", ink2: "#56657A", soft: "#E3ECF6", ok: "#1F7A4D", okBg: "#E3F2E9", warn: "#8A5300", warnBg: "#FBEBD0", gold: "#F2B544" };
const NIGHT = { surface: "#122033", line: "#22334A", ink: "#F4EFE6", ink2: "#A6B3C3", soft: "#1B2D45", ok: "#74D6A0", okBg: "#12392A", warn: "#F4B860", warnBg: "#3E2D0F", gold: "#F2B544" };

/** The two letters of the demo's children (Lina and Adam Haddad), in the script of their name. */
function initials(label: string): string {
  const name = label.split("·")[0]!.trim();
  return name.slice(0, 1).toUpperCase() + (ARABIC_SCRIPT.test(name) ? "ح" : "H");
}

/** 312 The model's pictures (public/school-3d, the app's own: design/school-3d), at the size the canvas shows them. */
const picture = (name: string, width: number) => `url("${phonePicture(`/school-3d/${name}.webp`, "", width)}")`;

/** 312 One of the family's things: its picture, what is painted on it in the app's main colour, and its name (the app writes what waits there under it). */
function Thing({ thing, brand, ink, muted, name }: { thing: "homework" | "fees" | "news"; brand: string; ink: string; muted: string; name: string }) {
  const mask = `${picture(`${thing}_paint`, 170)} center / contain no-repeat`;
  const clip: CSSProperties = { overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" };
  return (
    <div style={{ textAlign: "center", minWidth: 0, width: "100%" }}>
      <div style={{ position: "relative", aspectRatio: "390 / 312", background: `${picture(thing, 170)} center / contain no-repeat` }}>
        {thing === "news" ? null : (
          <div style={{ position: "absolute", inset: 0, isolation: "isolate", WebkitMask: mask, mask, background: mask }}>
            <div style={{ position: "absolute", inset: 0, background: brand, mixBlendMode: "multiply" }} />
          </div>
        )}
      </div>
      <div style={{ ...clip, fontSize: 15, lineHeight: 1.45, fontWeight: 700, color: ink, marginTop: 2 }}>{name}</div>
    </div>
  );
}

export function SchoolCard({ node, dark, brand, color, words, title, app }: { node: StudioNode; dark: boolean; brand: string; color: string | null; words: SchoolWords; title: string | null; app?: string }) {
  const c = dark ? NIGHT : DAY;
  const section = node.school?.section ?? "today";
  if (section === "greeting") {
    return (
      <div style={{ color: color ?? "#FFFFFF" }}>
        <div style={{ fontSize: 13, fontWeight: 700, color: "#F2D58A" }}>{words.date}</div>
        <div style={{ fontSize: 28, lineHeight: leadingFor(1.08, words.hello), fontWeight: 800, letterSpacing: "-0.02em", marginTop: 4 }}>{words.hello}</div>
      </div>
    );
  }
  if (section === "children") {
    const chip = (on: boolean): CSSProperties => ({
      height: 44,
      padding: "0 14px 0 6px",
      borderRadius: 22,
      display: "flex",
      alignItems: "center",
      gap: 8,
      fontSize: 14,
      fontWeight: on ? 800 : 700,
      background: on ? brand : c.surface,
      // The chips are cards of their own: the page's ink on them, never the cover's white under them, as in the app.
      color: on ? "#FFFFFF" : c.ink,
      border: on ? undefined : `1px solid ${c.line}`,
      whiteSpace: "nowrap",
    });
    const face = (on: boolean): CSSProperties => ({ width: 32, height: 32, borderRadius: 16, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, background: on ? c.gold : c.soft, color: on || !dark ? brand : mix(brand, "#FFFFFF", 0.6) });
    return (
      <div style={{ display: "flex", gap: 8 }}>
        {[words.childOne, words.childTwo].map((label, i) => (
          <span key={label} style={chip(i === 0)}>
            <span style={face(i === 0)}>{initials(label)}</span>
            {label}
          </span>
        ))}
      </div>
    );
  }
  if (section === "date") return <div style={{ fontSize: 14, lineHeight: 1.5, color: color ?? c.ink2 }}>{words.date}</div>;
  if (section === "model") {
    // The bus on the road, as the app draws it near the end of its route; the school's name on the plaque.
    return (
      <div style={{ position: "relative", aspectRatio: "1170 / 912", containerType: "inline-size", background: `${picture("bus", 360)} 0 0 / 100% 100%, ${picture("model", 360)} 0 0 / 100% 100%` }}>
        <div dir="auto" style={{ position: "absolute", left: "38.6%", width: "22.8%", top: "91.2%", height: "4%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "2.7cqw", fontWeight: 700, color: "#55390F", whiteSpace: "nowrap", overflow: "hidden" }}>
          {app}
        </div>
      </div>
    );
  }
  if (section === "homework" || section === "fees" || section === "news") {
    return <Thing thing={section} brand={brand} ink={color ?? c.ink} muted={c.ink2} name={title ?? words[section]} />;
  }
  if (section === "now") {
    const ink = color ?? c.ink;
    const kid = (on: boolean): CSSProperties => ({ height: 34, lineHeight: "34px", padding: "0 16px", borderRadius: 17, fontSize: 14, fontWeight: 700, background: on ? brand : undefined, color: on ? "#FFFFFF" : c.ink2 });
    return (
      <div style={{ padding: 14 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", borderRadius: 24, padding: "5px 4px", background: mix(dark ? "#143F4A" : "#FFFFFF", ink, 0.06) }}>
            {[words.childOne, words.childTwo].map((label, i) => (
              <span key={label} style={kid(i === 0)}>
                {label.split("·")[0]!.trim()}
              </span>
            ))}
          </div>
          <span style={{ fontSize: 14, color: c.ink2 }}>{words.childOne.split("·")[1]?.trim()}</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 10 }}>
          <div style={{ flexGrow: 1 }}>
            <div style={{ fontSize: 20, lineHeight: 1.4, fontWeight: 800, color: ink }}>{words.onBus}</div>
            <div style={{ fontSize: 14, lineHeight: 1.5, color: c.ink2 }}>{words.busRoute}</div>
          </div>
          <div style={{ textAlign: "center" }}>
            <div style={{ fontSize: 32, lineHeight: 1.1, fontWeight: 800, color: ink }}>11</div>
            <div style={{ fontSize: 13, color: c.ink2 }}>{words.minutes}</div>
          </div>
        </div>
        <div style={{ marginTop: 12, height: 48, borderRadius: 16, background: brand, color: "#FFFFFF", display: "flex", alignItems: "center", justifyContent: "center", gap: 8, fontSize: 16, fontWeight: 700 }}>
          <span className="material-symbols-rounded" aria-hidden="true" style={{ fontSize: 22 }}>
            directions_bus
          </span>
          {words.followBus}
        </div>
      </div>
    );
  }
  const row = (icon: string, tile: { bg: string; fg: string }, fill: boolean, line1: string, line2: string) => (
    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
      <span style={{ width: 36, height: 36, borderRadius: 12, background: tile.bg, color: tile.fg, display: "flex", alignItems: "center", justifyContent: "center", flex: "none" }}>
        <span className="material-symbols-rounded" aria-hidden="true" style={{ fontSize: 22, fontVariationSettings: fill ? "'FILL' 1" : undefined }}>
          {icon}
        </span>
      </span>
      <div style={{ flexGrow: 1 }}>
        <div style={{ fontSize: 14, fontWeight: 800 }}>{line1}</div>
        <div style={{ fontSize: 12, color: c.ink2 }}>{line2}</div>
      </div>
    </div>
  );
  const rule = <div style={{ height: 1, background: c.line }} />;
  return (
    <div style={{ padding: 14, display: "flex", flexDirection: "column", gap: 10, color: color ?? undefined }}>
      {title ? <div style={{ fontSize: 12, fontWeight: 700, color: c.ink2 }}>{title}</div> : null}
      {row("how_to_reg", { bg: c.okBg, fg: c.ok }, true, words.checkedIn, words.onTime)}
      {rule}
      {row("menu_book", { bg: c.soft, fg: dark ? "#9CC3EA" : brand }, false, words.now, words.next)}
      {rule}
      {row("directions_bus", { bg: c.warnBg, fg: c.warn }, false, words.bus, words.busRoute)}
    </div>
  );
}
