import { Fragment, type CSSProperties, type ReactNode } from "react";
import { isRtl } from "@/lib/i18n/locales";
import type { SampleBlock, SampleLabel, SampleRow, SampleTone, ScreenSample } from "@/lib/studio/screen-sample";
import { alpha, contrast, inkOn, mix, readableOn, visibleOn } from "./inks";
import { mirrored } from "./mirrored";

/**
 * 295.13 One of the app's screens that hold only the person's own, drawn
 * from a sample (lib/studio/screen-sample.ts) in the template's colours:
 * its cards on the page's background, its fills and marks in the app's
 * colour, each word readable on what is behind it. Only a drawing: the
 * phones it is in take no clicks.
 */

interface Paint {
  night: boolean;
  rtl: boolean;
  /** The page, and a card on it. */
  page: string;
  card: string;
  /** What is empty: a track, a seat taken, a picture's place. */
  quiet: string;
  line: string;
  ink: string;
  soft: string;
  /** The app's colour as a fill, what is written on it, and as words on a card. */
  fill: string;
  onFill: string;
  word: string;
  tone: Record<SampleTone, string>;
}

const HEX = /^#[0-9a-f]{6}/i;

function paintOf({ night, background, brand, rtl }: { night: boolean; background: string; brand: string; rtl: boolean }): Paint {
  const page = HEX.test(background) ? background.slice(0, 7) : night ? "#0B0A1C" : "#F4EFE6";
  const ink = night ? "#F4EFE6" : "#0E0D24";
  const card = night ? mix(page, "#FFFFFF", 0.07) : mix(page, "#FFFFFF", 0.72);
  const main = HEX.test(brand) ? brand.slice(0, 7) : ink;
  const fill = visibleOn(main, card);
  const read = (colour: string) => readableOn(colour, mix(card, colour, 0.14));
  return {
    night,
    rtl,
    page,
    card,
    quiet: mix(card, ink, night ? 0.12 : 0.08),
    line: mix(card, ink, 0.14),
    ink,
    soft: readableOn(night ? "#B8B3C8" : "#5E5B70", card),
    fill,
    onFill: inkOn(fill),
    word: readableOn(fill, card),
    tone: { quiet: read(night ? "#B8B3C8" : "#5E5B70"), good: read(night ? "#5CCB94" : "#1C7C4A"), warn: read(night ? "#F4B860" : "#8A5300"), bad: read(night ? "#F2B8B5" : "#B3261E"), brand: read(fill) },
  };
}

/** The placeholders of the app's pictures (mobile/lib/core/theme/palette.dart), for a book without its cover. */
const COVERS = { day: ["#F2E3C9", "#D7EBE2", "#E6E3EF", "#EEDDE8"], night: ["#3A3020", "#1E3A2E", "#2A2840", "#3A2434"] };

/** "Lina Haddad" → "LH"; one letter where letters join. */
function initials(name: string): string {
  const words = name.split(/\s+/).filter((x) => !/^(Dr|د)\.$/.test(x));
  return /[\u0600-\u06FF]/.test(name) ? (words[0]?.[0] ?? "") : words.slice(0, 2).map((x) => x[0]).join("").toUpperCase();
}

/** A code's picture: its three corners, and between them the same dots for the same code. */
function codePath(code: string): string {
  const size = 25;
  let seed = [...code].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7);
  const corner = (x: number, y: number) => {
    for (const [cx, cy] of [[0, 0], [size - 7, 0], [0, size - 7]] as const) {
      const [i, j] = [x - cx, y - cy];
      if (i >= -1 && i <= 7 && j >= -1 && j <= 7) return i >= 0 && i <= 6 && j >= 0 && j <= 6 && (i === 0 || i === 6 || j === 0 || j === 6 || (i >= 2 && i <= 4 && j >= 2 && j <= 4));
    }
    return null;
  };
  let path = "";
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      seed = (Math.imul(seed, 1103515245) + 12345) >>> 0;
      if (corner(x, y) ?? (seed >>> 16) % 2 === 0) path += `M${x} ${y}h1v1h-1z`;
    }
  return path;
}

const ARABIC = /[\u0590-\u08FF]/;
/** A sum or a share with its sign: "$40", "−E£40", "20%". */
const SUM = /([−+-]?(?:[A-Z]{0,3}[$€£₺]\s?\d(?:[\d,.]*\d)?|\d+(?:[.,]\d+)?\s?%))/;

/**
 * A line in its own direction, as the app keeps it in Arabic (mobile/lib/
 * core/format/bidi.dart): each value of "CS 201 · 4 ساعة" whole, a sum with
 * its sign where it belongs inside a sentence ("التغيير مقابل $40"), and what
 * has no Arabic in it from the left ("−E£40", "12A, 12B").
 */
function line(p: Paint, text: string): ReactNode {
  if (!p.rtl) return text;
  if (!ARABIC.test(text)) return <bdi dir="ltr">{text}</bdi>;
  const values = text.split(" · ");
  if (values.length === 1 && !SUM.test(text)) return text;
  return values.map((value, i) => (
    <Fragment key={i}>
      {i ? " · " : null}
      <bdi dir={ARABIC.test(value) ? "rtl" : "ltr"}>{ARABIC.test(value) ? value.split(SUM).map((part, j) => (j % 2 ? <bdi key={j} dir="ltr">{part}</bdi> : part)) : value}</bdi>
    </Fragment>
  ));
}

function Glyph({ name, size, color, rtl }: { name: string; size: number; color: string; rtl: boolean }) {
  return (
    <span className="material-symbols-rounded" aria-hidden="true" style={{ flex: "none", fontSize: size, lineHeight: 1, color, ...mirrored(name, rtl) }}>
      {name}
    </span>
  );
}

function Label({ p, label: [text, tone] }: { p: Paint; label: SampleLabel }) {
  const colour = p.tone[tone];
  return <span style={{ alignSelf: "flex-start", padding: "3px 9px", borderRadius: 999, background: alpha(colour, 0.14), color: colour, fontSize: 11.5, lineHeight: 1.45, fontWeight: 700, textAlign: "center" }}>{line(p, text)}</span>;
}

function Bar({ p, value }: { p: Paint; value: number }) {
  return (
    <span style={{ display: "block", height: 6, borderRadius: 999, background: p.quiet, overflow: "hidden" }}>
      <span style={{ display: "block", height: "100%", width: `${Math.round(Math.min(1, Math.max(0, value)) * 100)}%`, borderRadius: 999, background: p.fill }} />
    </span>
  );
}

function Button({ p, text, icon, quiet, bad }: { p: Paint; text: string; icon?: string; quiet?: boolean; bad?: boolean }) {
  const colour = quiet ? (bad ? p.tone.bad : p.ink) : p.onFill;
  return (
    <span style={{ flex: "1 1 0", minWidth: 0, display: "flex", alignItems: "center", justifyContent: "center", gap: 7, minHeight: 46, padding: "8px 12px", borderRadius: 14, background: quiet ? p.quiet : p.fill, color: colour, fontSize: 13.5, lineHeight: 1.3, fontWeight: 700, textAlign: "center" }}>
      {icon ? <Glyph name={icon} size={19} color={colour} rtl={p.rtl} /> : null}
      <span>{line(p, text)}</span>
    </span>
  );
}

const card = (p: Paint): CSSProperties => ({ display: "flex", flexDirection: "column", borderRadius: 18, background: p.card });

/** What a line starts with: a person, a day, an hour, a book, a place on a list, an answer's circle, else an icon. */
function Lead({ p, row }: { p: Paint; row: SampleRow }) {
  const box = (size: number, radius: number, more?: CSSProperties): CSSProperties => ({ flex: "none", width: size, height: size, borderRadius: radius, display: "flex", alignItems: "center", justifyContent: "center", ...more });
  if (row.choice !== undefined) return <Glyph name={row.choice ? "radio_button_checked" : "radio_button_unchecked"} size={22} color={row.choice ? p.fill : p.soft} rtl={p.rtl} />;
  if (row.person) return <span style={box(42, 999, { background: alpha(p.word, 0.14), color: p.word, fontSize: 14.5, fontWeight: 800 })}>{initials(row.title)}</span>;
  if (row.day)
    return (
      <span style={{ ...box(44, 12, { background: p.quiet, flexDirection: "column", gap: 1 }), height: 46 }}>
        <b style={{ fontSize: 16, lineHeight: 1.1, fontWeight: 800, color: p.ink }}>{row.day[0]}</b>
        <span style={{ fontSize: 9.5, lineHeight: 1.2, color: p.soft }}>{row.day[1]}</span>
      </span>
    );
  if (row.hour)
    return (
      <span style={{ flex: "none", width: 44, display: "flex", flexDirection: "column", gap: 1 }}>
        <b style={{ fontSize: 13, fontWeight: 800, color: p.ink }}>{row.hour[0]}</b>
        <span style={{ fontSize: 11, color: p.soft }}>{row.hour[1]}</span>
      </span>
    );
  if (row.cover !== undefined) return <Cover p={p} n={row.cover} width={38} title={row.title} />;
  if (row.place !== undefined) {
    const first = row.place <= 3;
    return <span style={box(30, 999, { background: first ? p.fill : p.quiet, color: first ? p.onFill : p.soft, fontSize: 13, fontWeight: 800 })}>{row.place}</span>;
  }
  return row.icon ? (
    <span style={box(42, 12, { background: alpha(p.word, 0.12) })}>
      <Glyph name={row.icon} size={22} color={p.word} rtl={p.rtl} />
    </span>
  ) : null;
}

function Cover({ p, n, width, title }: { p: Paint; n: number; width: number; title: string }) {
  const paper = (p.night ? COVERS.night : COVERS.day)[n % 4]!;
  const large = width > 60;
  return (
    <span style={{ flex: "none", position: "relative", width, height: Math.round(width * 1.42), borderRadius: large ? 10 : 6, overflow: "hidden", display: "flex", alignItems: "center", justifyContent: "center", padding: large ? "10px 8px 10px 14px" : 0, boxSizing: "border-box", background: paper, color: readableOn(p.fill, paper), fontSize: large ? 13 : 16, lineHeight: 1.25, fontWeight: 800, textAlign: "center" }}>
      <span style={{ position: "absolute", insetBlock: 0, insetInlineStart: 0, width: large ? 7 : 4, background: p.fill }} />
      {large ? title : initials(title).slice(0, 1)}
    </span>
  );
}

function Row({ p, row, last }: { p: Paint; row: SampleRow; last: boolean }) {
  const end = (p.night && row.night) || row.end;
  return (
    <span style={{ display: "flex", flexDirection: "column", gap: 8, padding: "11px 14px", borderBottom: last ? undefined : `1px solid ${p.line}`, background: row.mine || row.choice ? alpha(p.word, 0.1) : undefined }}>
      <span style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <Lead p={p} row={row} />
        <span style={{ flex: "1 1 0", minWidth: 0, display: "flex", flexDirection: "column", gap: 2 }}>
          <b style={{ fontSize: 13.5, lineHeight: 1.35, fontWeight: 700, color: p.ink }}>{line(p, row.title)}</b>
          {row.sub ? <span style={{ fontSize: 12, lineHeight: 1.4, color: p.soft }}>{line(p, row.sub)}</span> : null}
        </span>
        {row.count !== undefined ? (
          <span dir="ltr" style={{ flex: "none", display: "flex", alignItems: "center", gap: 11, padding: "5px 11px", borderRadius: 999, background: p.quiet, color: p.ink, fontSize: 14, fontWeight: 700 }}>
            <span>−</span>
            <b>{row.count}</b>
            <span>+</span>
          </span>
        ) : null}
        {end || row.unread ? (
          <span style={{ flex: "none", maxWidth: 150, display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 4, textAlign: "end" }}>
            {end && row.tone ? <Label p={p} label={[end, row.tone]} /> : end ? <span style={{ fontSize: row.unread || /^\d\d:\d\d$/.test(end) ? 11.5 : 13.5, fontWeight: 700, color: row.unread ? p.soft : p.ink }}>{line(p, end)}</span> : null}
            {row.unread ? <span style={{ minWidth: 20, height: 20, boxSizing: "border-box", padding: "0 6px", borderRadius: 999, display: "flex", alignItems: "center", justifyContent: "center", background: p.fill, color: p.onFill, fontSize: 11, fontWeight: 800 }}>{row.unread}</span> : null}
          </span>
        ) : null}
      </span>
      {row.bar !== undefined ? <Bar p={p} value={row.bar} /> : null}
    </span>
  );
}

function Month({ p, block }: { p: Paint; block: Extract<SampleBlock, { kind: "month" }> }) {
  const cell: CSSProperties = { display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 2, minHeight: block.prices ? 40 : 36, minWidth: 0 };
  return (
    <span style={{ ...card(p), gap: 8, padding: "12px 10px 12px" }}>
      <span style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 4px" }}>
        <Glyph name="chevron_left" size={22} color={p.soft} rtl={p.rtl} />
        <b style={{ fontSize: 14.5, fontWeight: 800, color: p.ink }}>{block.name}</b>
        <Glyph name="chevron_right" size={22} color={p.soft} rtl={p.rtl} />
      </span>
      <span style={{ display: "grid", gridTemplateColumns: "repeat(7, minmax(0, 1fr))" }}>
        {block.weekdays.map((d, i) => (
          <span key={`w${i}`} style={{ textAlign: "center", fontSize: d.length > 2 ? 9 : 11, lineHeight: 2, color: p.soft, overflow: "hidden" }}>
            {d}
          </span>
        ))}
        {Array.from({ length: block.first }, (_, i) => (
          <span key={`e${i}`} />
        ))}
        {Array.from({ length: block.days }, (_, i) => {
          const day = i + 1;
          const now = day === block.on;
          const best = day === block.best;
          return (
            <span key={day} style={cell}>
              <span style={{ width: 26, height: 26, borderRadius: 999, display: "flex", alignItems: "center", justifyContent: "center", background: now ? p.fill : undefined, color: now ? p.onFill : p.ink, fontSize: 12.5, fontWeight: now || best ? 800 : 600 }}>{day}</span>
              {block.prices ? (
                <span style={{ fontSize: 9.5, lineHeight: 1.1, fontWeight: best ? 800 : 600, color: best ? p.tone.good : p.soft }}>{block.prices[i]}</span>
              ) : (
                <span style={{ width: 5, height: 5, borderRadius: 999, background: block.marks?.includes(day) ? p.fill : "transparent" }} />
              )}
            </span>
          );
        })}
      </span>
    </span>
  );
}

function Seats({ p, block }: { p: Paint; block: Extract<SampleBlock, { kind: "seats" }> }) {
  const seat = (state: string, extra: boolean, size = 27): CSSProperties => ({
    flex: "none",
    width: size,
    height: size,
    boxSizing: "border-box",
    borderRadius: size > 20 ? "8px 8px 5px 5px" : 5,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background: state === "y" ? p.fill : state === "t" ? p.quiet : "transparent",
    border: state === "f" ? `1.5px solid ${extra ? p.word : p.soft}` : undefined,
    color: p.onFill,
  });
  const [left, right] = block.letters.split(" ") as [string, string];
  const letters = (side: string) => (
    <span style={{ display: "flex", gap: 7 }}>
      {[...side].map((l) => (
        <span key={l} style={{ width: 27, textAlign: "center", fontSize: 11.5, fontWeight: 700, color: p.soft }}>
          {l}
        </span>
      ))}
    </span>
  );
  const [free, extra, taken] = block.legend;
  return (
    <span style={{ ...card(p), gap: 7, alignItems: "center", padding: "14px 12px" }}>
      <span dir="ltr" style={{ display: "flex", flexDirection: "column", gap: 7 }}>
        <span style={{ display: "flex", justifyContent: "center", gap: 34 }}>
          {letters(left)}
          {letters(right)}
        </span>
        {block.rows.map(([number, seats]) => (
          <span key={number} style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 7 }}>
            {seats.split(" ").map((side, s) => [
              s ? (
                <span key="aisle" style={{ width: 20, textAlign: "center", fontSize: 11, fontWeight: 700, color: p.soft }}>
                  {number}
                </span>
              ) : null,
              ...[...side].map((state, i) => (
                <span key={`${s}${i}`} style={seat(state, block.extra.includes(number))}>
                  {state === "y" ? <Glyph name="check" size={17} color={p.onFill} rtl={false} /> : null}
                </span>
              )),
            ])}
          </span>
        ))}
      </span>
      <span style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "6px 14px", paddingTop: 6 }}>
        {([["f", false, free], ["f", true, extra], ["t", false, taken]] as const).map(([state, more, text]) => (
          <span key={text} style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11.5, color: p.soft }}>
            <span style={seat(state, more, 15)} />
            <span>{line(p, text)}</span>
          </span>
        ))}
      </span>
    </span>
  );
}

function Code({ code, size }: { code: string; size: number }) {
  return (
    <span style={{ display: "flex", padding: 10, borderRadius: 12, background: "#FFFFFF" }}>
      <svg viewBox="0 0 25 25" width={size} height={size} shapeRendering="crispEdges" aria-hidden="true">
        <path d={codePath(code)} fill="#0E0D24" />
      </svg>
    </span>
  );
}

function Pass({ p, block }: { p: Paint; block: Extract<SampleBlock, { kind: "pass" }> }) {
  const end = ([code, city, time]: readonly [string, string, string], side: "start" | "end") => (
    <span style={{ display: "flex", flexDirection: "column", gap: 2, textAlign: side }}>
      <span style={{ fontSize: 12, color: p.soft }}>{city}</span>
      <b style={{ fontSize: 31, lineHeight: 1, fontWeight: 800, letterSpacing: "-0.01em", color: p.ink }}>{code}</b>
      <b style={{ fontSize: 14, fontWeight: 700, color: p.ink }}>{time}</b>
    </span>
  );
  const notch = (side: "insetInlineStart" | "insetInlineEnd") => <span style={{ position: "absolute", top: -11, [side]: -11, width: 22, height: 22, borderRadius: 999, background: p.page }} />;
  return (
    <span style={{ ...card(p), overflow: "hidden" }}>
      <span style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, padding: "18px 18px 14px" }}>
        {end(block.from, "start")}
        <span style={{ flex: 1, display: "flex", alignItems: "center", gap: 6 }}>
          <span style={{ flex: 1, borderTop: `1.5px dashed ${p.line}` }} />
          <span className="material-symbols-rounded" aria-hidden="true" style={{ fontSize: 22, lineHeight: 1, color: p.word, transform: p.rtl ? "rotate(-90deg)" : "rotate(90deg)" }}>
            flight
          </span>
          <span style={{ flex: 1, borderTop: `1.5px dashed ${p.line}` }} />
        </span>
        {end(block.to, "end")}
      </span>
      <span style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: "12px 14px", padding: "4px 18px 20px" }}>
        {block.facts.map(([label, value]) => (
          <span key={label} style={{ display: "flex", flexDirection: "column", gap: 1 }}>
            <span style={{ fontSize: 11, color: p.soft }}>{line(p, label)}</span>
            <b style={{ fontSize: 14.5, fontWeight: 800, color: p.ink }}>{line(p, value)}</b>
          </span>
        ))}
      </span>
      <span style={{ position: "relative", display: "flex", flexDirection: "column", alignItems: "center", gap: 9, padding: "20px 18px 18px", borderTop: `1.5px dashed ${p.line}` }}>
        {notch("insetInlineStart")}
        {notch("insetInlineEnd")}
        <Code code={block.code} size={132} />
        <span dir="ltr" style={{ fontSize: 12, color: p.soft }}>
          {block.code}
        </span>
      </span>
    </span>
  );
}

/** A few streets, the way over them in the app's colour, what is on it and where it goes. */
function Way({ p, icon }: { p: Paint; icon: string }) {
  const land = p.night ? mix(p.page, "#FFFFFF", 0.06) : mix(p.page, "#0E0D24", 0.06);
  const road = p.night ? mix(p.page, "#FFFFFF", 0.17) : "#FFFFFF";
  const pin = (size: number): CSSProperties => ({ position: "absolute", width: size, height: size, borderRadius: 999, display: "flex", alignItems: "center", justifyContent: "center", transform: "translate(-50%, -50%)" });
  return (
    <span dir="ltr" style={{ position: "relative", display: "block", height: 168, borderRadius: 18, overflow: "hidden", background: land }}>
      <svg viewBox="0 0 328 168" width="100%" height="168" preserveAspectRatio="xMidYMid slice" aria-hidden="true" style={{ display: "block" }}>
        <rect x="172" y="58" width="62" height="46" rx="10" fill={alpha(p.tone.good, 0.22)} />
        <path d="M-10 46H338M-10 116H338M54 -10V178M152 -10V178M252 -10V178" stroke={road} strokeWidth="9" fill="none" />
        <path d="M-10 150L128 78L338 8" stroke={road} strokeWidth="13" fill="none" />
        <path d="M54 116L128 78L152 66V116H252V46H290" stroke={p.fill} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <circle cx="54" cy="116" r="6" fill={p.fill} stroke={road} strokeWidth="3" />
      </svg>
      <span style={{ ...pin(38), left: "46.3%", top: "58%", background: p.fill, boxShadow: `0 0 0 4px ${road}` }}>
        <Glyph name={icon} size={21} color={p.onFill} rtl={false} />
      </span>
      <span style={{ ...pin(30), left: "88.4%", top: "27%", background: road }}>
        <Glyph name="location_on" size={21} color={contrast(p.fill, road) >= 3 ? p.fill : p.ink} rtl={false} />
      </span>
    </span>
  );
}

function Block({ p, block, about }: { p: Paint; block: SampleBlock; about: ReactNode }) {
  switch (block.kind) {
    case "about":
      return about;
    case "figure":
      return (
        <span style={{ ...card(p), gap: 6, padding: "18px 18px" }}>
          <span style={{ fontSize: 12.5, color: p.soft }}>{line(p, block.label)}</span>
          <b style={{ fontSize: 34, lineHeight: ARABIC.test(block.value) ? 1.45 : 1.1, fontWeight: 800, letterSpacing: ARABIC.test(block.value) ? undefined : "-0.02em", color: p.ink }}>{line(p, block.value)}</b>
          {block.sub ? <span style={{ fontSize: 12.5, lineHeight: 1.5, color: p.soft }}>{line(p, block.sub)}</span> : null}
          {block.bar !== undefined ? <span style={{ paddingTop: 6 }}><Bar p={p} value={block.bar} /></span> : null}
          {block.button ? <span style={{ display: "flex", paddingTop: 8 }}><Button p={p} text={block.button} /></span> : null}
        </span>
      );
    case "stats":
      return (
        <span style={{ display: "grid", gridTemplateColumns: `repeat(${block.items.length}, minmax(0, 1fr))`, gap: 8 }}>
          {block.items.map((i) => (
            <span key={i.label} style={{ ...card(p), alignItems: "center", gap: 3, padding: "13px 6px", borderRadius: 16, textAlign: "center" }}>
              <b style={{ fontSize: 22, lineHeight: 1.1, fontWeight: 800, color: i.tone ? p.tone[i.tone] : p.ink }}>{line(p, i.value)}</b>
              <span style={{ fontSize: 11, lineHeight: 1.3, color: p.soft }}>{line(p, i.label)}</span>
            </span>
          ))}
        </span>
      );
    case "tabs": {
      const apart = block.look === "chips";
      return (
        <span style={{ display: "flex", gap: apart ? 7 : 0, padding: apart ? 0 : 4, borderRadius: 14, background: apart ? undefined : p.quiet, ...(apart ? { marginInlineEnd: -16, overflow: "hidden" } : {}) }}>
          {block.items.map((text, i) => (
            <span
              key={text}
              style={{
                ...(apart ? { flex: "none", padding: "8px 13px", borderRadius: 999, background: i ? p.card : p.fill, color: i ? p.ink : p.onFill } : { flex: "1 1 0", minWidth: 0, padding: "8px 6px", borderRadius: 11, background: i ? undefined : p.card, color: i ? p.soft : p.ink }),
                textAlign: "center",
                fontSize: 12.5,
                lineHeight: 1.35,
                fontWeight: 700,
              }}
            >
              {line(p, text)}
            </span>
          ))}
        </span>
      );
    }
    case "search":
      return (
        <span style={{ display: "flex", alignItems: "center", gap: 8, minHeight: 44, borderRadius: 14, background: p.card, padding: "0 14px", fontSize: 13.5, color: p.soft }}>
          <Glyph name="search" size={20} color={p.soft} rtl={p.rtl} />
          <span>{line(p, block.text)}</span>
        </span>
      );
    case "heading":
      return (
        <span style={{ display: "flex", flexDirection: "column", gap: 4, padding: "4px 2px" }}>
          <b style={{ fontSize: 20, lineHeight: 1.3, fontWeight: 800, color: p.ink }}>{line(p, block.text)}</b>
          {block.sub ? <span style={{ fontSize: 12.5, lineHeight: 1.5, color: p.soft }}>{line(p, block.sub)}</span> : null}
        </span>
      );
    case "title":
      return (
        <span style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 10, padding: "6px 2px 0" }}>
          <b style={{ fontSize: 14.5, lineHeight: 1.35, fontWeight: 800, color: p.ink }}>{line(p, block.text)}</b>
          {block.end ? <span style={{ flex: "none", fontSize: 12.5, fontWeight: 700, color: p.soft }}>{line(p, block.end)}</span> : null}
        </span>
      );
    case "text":
      return (
        <span style={{ display: "flex", gap: 7, padding: "2px 2px", fontSize: 13, lineHeight: 1.55, color: p.soft }}>
          {block.icon ? <span style={{ paddingTop: 1 }}><Glyph name={block.icon} size={17} color={p.soft} rtl={p.rtl} /></span> : null}
          <span>{line(p, block.text)}</span>
        </span>
      );
    case "bar":
      return <Bar p={{ ...p, quiet: mix(p.page, p.ink, 0.12) }} value={block.value} />;
    case "rows":
      return (
        <span style={{ ...card(p), overflow: "hidden" }}>
          {block.rows.map((row, i) => (
            <Row key={i} p={p} row={row} last={i === block.rows.length - 1} />
          ))}
        </span>
      );
    case "card":
      return (
        <span style={{ ...card(p), gap: 9, padding: "14px 16px", border: block.chosen ? `2px solid ${p.fill}` : undefined }}>
          <span style={{ display: "flex", alignItems: "center", gap: 11 }}>
            {block.person ? <Lead p={p} row={{ title: block.title, person: true }} /> : null}
            <span style={{ flex: "1 1 0", minWidth: 0, display: "flex", flexDirection: "column", gap: 2 }}>
              <b style={{ fontSize: 15, lineHeight: 1.35, fontWeight: 800, color: p.ink }}>{line(p, block.title)}</b>
              {block.sub ? <span style={{ fontSize: 12, lineHeight: 1.45, color: p.soft }}>{line(p, block.sub)}</span> : null}
            </span>
            {block.end ? <b style={{ flex: "none", fontSize: 14.5, fontWeight: 800, color: p.ink }}>{line(p, block.end)}</b> : null}
            {block.person && block.label ? <Label p={p} label={block.label} /> : null}
          </span>
          {block.label && !block.person ? <Label p={p} label={block.label} /> : null}
          {block.text ? <span style={{ fontSize: 13, lineHeight: 1.55, color: block.person ? p.ink : p.soft }}>{line(p, block.text)}</span> : null}
          {block.facts?.map(([icon, text]) => (
            <span key={text} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12.5, lineHeight: 1.4, color: p.ink }}>
              <Glyph name={icon} size={18} color={p.soft} rtl={p.rtl} />
              <span>{line(p, text)}</span>
            </span>
          ))}
          {block.buttons ? (
            <span style={{ display: "flex", gap: 8, paddingTop: 2 }}>
              {block.buttons.map((text, i) => (
                <Button key={text} p={p} text={text} quiet={block.quiet || i > 0} />
              ))}
            </span>
          ) : null}
        </span>
      );
    case "book":
      return (
        <span style={{ ...card(p), flexDirection: "row", alignItems: "center", gap: 16, padding: 16 }}>
          <Cover p={p} n={block.cover} width={104} title={block.title} />
          <span style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 5 }}>
            <b style={{ fontSize: 18, lineHeight: 1.3, fontWeight: 800, color: p.ink }}>{line(p, block.title)}</b>
            <span style={{ fontSize: 12.5, lineHeight: 1.4, color: p.soft }}>{line(p, block.sub)}</span>
            {block.facts.map((f, i) => (
              <Label key={f} p={p} label={[f, i ? "good" : "brand"]} />
            ))}
          </span>
        </span>
      );
    case "field":
      return (
        <span style={{ display: "flex", flexDirection: "column", gap: 5 }}>
          {block.label ? <span style={{ fontSize: 12, fontWeight: 700, color: p.soft }}>{line(p, block.label)}</span> : null}
          <span style={{ display: "flex", alignItems: block.tall ? "flex-start" : "center", gap: 10, minHeight: block.tall ? 74 : 46, boxSizing: "border-box", padding: "11px 14px", borderRadius: 14, background: p.card, border: `1px solid ${p.line}`, fontSize: 13.5, lineHeight: 1.5, color: block.hint ? p.soft : p.ink }}>
            <span style={{ flex: 1 }}>{line(p, block.value)}</span>
            {block.icon ? <Glyph name={block.icon} size={20} color={p.soft} rtl={p.rtl} /> : null}
          </span>
        </span>
      );
    case "month":
      return <Month p={p} block={block} />;
    case "seats":
      return <Seats p={p} block={block} />;
    case "pass":
      return <Pass p={p} block={block} />;
    case "code":
      return (
        <span style={{ ...card(p), alignItems: "center", gap: 5, padding: "14px 16px", textAlign: "center" }}>
          <span style={{ fontSize: 12.5, color: p.soft }}>{line(p, block.label)}</span>
          <b dir="ltr" style={{ fontSize: 32, lineHeight: 1.1, fontWeight: 800, letterSpacing: "0.22em", marginInlineEnd: "-0.22em", color: p.word }}>
            {block.value}
          </b>
          {block.sub ? <span style={{ fontSize: 12, lineHeight: 1.45, color: p.soft }}>{line(p, block.sub)}</span> : null}
        </span>
      );
    case "scan":
      return (
        <span style={{ ...card(p), alignItems: "center", gap: 10, padding: "18px 16px 16px", textAlign: "center" }}>
          <Code code={block.code} size={138} />
          <span style={{ fontSize: 12.5, lineHeight: 1.45, color: p.soft }}>{line(p, block.text)}</span>
        </span>
      );
    case "map":
      return <Way p={p} icon={block.icon} />;
    case "steps":
      return (
        <span style={{ ...card(p), padding: "14px 16px 2px" }}>
          {block.steps.map((s, i) => (
            <span key={i} style={{ display: "flex", gap: 12, minHeight: 44 }}>
              <span style={{ flex: "none", width: 18, display: "flex", flexDirection: "column", alignItems: "center" }}>
                <span style={{ flex: "none", width: 18, height: 18, boxSizing: "border-box", borderRadius: 999, display: "flex", alignItems: "center", justifyContent: "center", background: s.state === "done" ? p.fill : "transparent", border: s.state === "done" ? undefined : `${s.state ? 5 : 2}px solid ${s.state ? p.fill : p.soft}` }}>
                  {s.state === "done" ? <Glyph name="check" size={13} color={p.onFill} rtl={false} /> : null}
                </span>
                {i < block.steps.length - 1 ? <span style={{ flex: 1, width: 2, background: s.state === "done" ? p.fill : p.line }} /> : null}
              </span>
              <span style={{ display: "flex", flexDirection: "column", gap: 1, paddingBottom: 12 }}>
                <b style={{ fontSize: 13.5, lineHeight: 1.35, fontWeight: s.state === "now" ? 800 : 700, color: s.state ? p.ink : p.soft }}>{line(p, s.title)}</b>
                {s.sub ? <span style={{ fontSize: 12, color: p.soft }}>{line(p, s.sub)}</span> : null}
              </span>
            </span>
          ))}
        </span>
      );
    case "chat":
      return (
        <>
          {block.lines.map((l, i) => (
            <span key={i} style={{ alignSelf: l.mine ? "flex-end" : "flex-start", maxWidth: "82%", display: "flex", flexDirection: "column", gap: 3 }}>
              <span style={{ fontSize: 11, color: p.soft, textAlign: l.mine ? "end" : "start", padding: "0 6px" }}>{l.who}</span>
              <span style={{ padding: "10px 14px", borderRadius: 18, [l.mine ? "borderEndEndRadius" : "borderEndStartRadius"]: 6, background: l.mine ? p.fill : p.card, color: l.mine ? p.onFill : p.ink, fontSize: 13.5, lineHeight: 1.5 }}>{line(p, l.text)}</span>
            </span>
          ))}
          <span style={{ marginTop: "auto", display: "flex", alignItems: "center", gap: 10, minHeight: 46, borderRadius: 999, background: p.card, padding: "0 12px 0 16px", fontSize: 13, color: p.soft }}>
            <span style={{ flex: 1 }}>{block.write}</span>
            <Glyph name="send" size={20} color={p.word} rtl={p.rtl} />
          </span>
        </>
      );
    case "badges":
      return (
        <span style={{ ...card(p), display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))", gap: "14px 6px", padding: "16px 10px" }}>
          {block.items.map((b) => (
            <span key={b.title} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 5, textAlign: "center" }}>
              <span style={{ width: 46, height: 46, borderRadius: 999, display: "flex", alignItems: "center", justifyContent: "center", background: b.sub ? p.quiet : p.fill }}>
                <Glyph name={b.sub ? "lock" : b.icon} size={22} color={b.sub ? p.soft : p.onFill} rtl={p.rtl} />
              </span>
              <span style={{ fontSize: 11, lineHeight: 1.3, fontWeight: 700, color: b.sub ? p.soft : p.ink }}>{line(p, b.title)}</span>
              {b.sub ? <span style={{ fontSize: 10.5, lineHeight: 1.2, color: p.soft }}>{line(p, b.sub)}</span> : null}
            </span>
          ))}
        </span>
      );
    case "certificate":
      return (
        <span style={{ ...card(p), padding: 10 }}>
          <span style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 7, padding: "20px 14px 18px", borderRadius: 11, border: `1.5px solid ${p.word}`, textAlign: "center" }}>
            <Glyph name="workspace_premium" size={38} color={p.word} rtl={false} />
            <span style={{ fontSize: 12, fontWeight: 700, color: p.soft }}>{line(p, block.title)}</span>
            <b style={{ fontSize: 23, lineHeight: 1.25, fontWeight: 800, color: p.ink }}>{line(p, block.name)}</b>
            <span style={{ width: 54, borderTop: `2px solid ${p.word}`, margin: "3px 0" }} />
            <b style={{ fontSize: 14, lineHeight: 1.4, fontWeight: 700, color: p.ink }}>{line(p, block.of)}</b>
            <span style={{ fontSize: 11.5, color: p.soft }}>{line(p, block.sub)}</span>
          </span>
        </span>
      );
    case "stage":
      return (
        <span style={{ position: "relative", display: "flex", alignItems: "center", justifyContent: "center", aspectRatio: "16 / 10", borderRadius: 18, overflow: "hidden", background: p.night ? mix(p.page, "#FFFFFF", 0.1) : "#14121F" }}>
          <span style={{ width: 62, height: 62, borderRadius: 999, display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(255,255,255,0.16)" }}>
            <Glyph name="videocam" size={32} color="#FFFFFF" rtl={false} />
          </span>
          {block.label ? (
            <span style={{ position: "absolute", top: 12, insetInlineStart: 12, display: "flex", alignItems: "center", gap: 6, padding: "4px 10px", borderRadius: 999, background: "#B3261E", color: "#FFFFFF", fontSize: 11.5, fontWeight: 800 }}>
              <span style={{ width: 7, height: 7, borderRadius: 999, background: "#FFFFFF" }} />
              {block.label[0]}
            </span>
          ) : null}
        </span>
      );
    case "buttons":
      return (
        <span style={{ display: "flex", gap: 8 }}>
          {block.items.map((b) => (
            <Button key={b.text} p={p} {...b} />
          ))}
        </span>
      );
  }
}

/** `title`: at its top, on a page without a header of its own, as the app's bar has it; `about`: what it is about, drawn by who has the entries. */
export function ScreenSampleDrawing({ id, sample, title, about, night, background, brand, lang, top }: { id: string; sample: ScreenSample; title: string | null; about: ReactNode; night: boolean; background: string; brand: string; lang: string; top: number }) {
  const p = paintOf({ night, background, brand, rtl: isRtl(lang) });
  return (
    <div data-studio-screen="" data-studio-screen-sample={id} style={{ position: "relative", flex: "1 0 auto", minHeight: 300, display: "flex", flexDirection: "column", gap: 11, padding: `${14 + top}px 16px 18px`, pointerEvents: "none" }}>
      {title ? (
        <span style={{ display: "flex", alignItems: "center", gap: 10, minHeight: 32 }}>
          <Glyph name="arrow_back" size={23} color={p.ink} rtl={p.rtl} />
          <b style={{ fontSize: 17, lineHeight: 1.3, fontWeight: 800, color: p.ink }}>{title}</b>
        </span>
      ) : null}
      {sample.map((block, i) => (
        <Block key={i} p={p} block={block} about={about} />
      ))}
    </div>
  );
}
