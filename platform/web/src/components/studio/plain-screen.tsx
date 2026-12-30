import type { CSSProperties, ReactNode } from "react";
import type { Pickable, PickableEntry, ScreenRow, ScreenRows } from "@/lib/hosted/pages/pickable";
import { isRtl } from "@/lib/i18n/locales";
import type { ItemSource } from "@/lib/pages/types";
import { listEntries } from "@/lib/studio/list-entries";
import { FlowerShop } from "./flower-elements";
import { rowsIcon, type PlainRows, type PlainScreen } from "@/lib/studio/plain-screens";
import { ONE_LINE } from "./leading";
import { mirrored } from "./mirrored";
import { ScreenSampleDrawing } from "./screen-sample";

/**
 * 295.9 One of the app's screens under a page's elements, outside the
 * editor, where the canvas has no drawing of it (lib/studio/plain-screens.ts):
 * what the screen lists, from the content the phone shows, in the look the
 * canvas gives any list; a conversation with example messages; and for a
 * screen that holds only the person's own, the content's sample of it
 * (295.13), else its name and that the app fills it. Only a drawing: the
 * phones it is in take no clicks.
 */

const SCREEN_ROWS: readonly PlainRows[] = ["dishes", "rooms", "flights", "teachers", "parts"] satisfies ScreenRows[];

/** What the drawing says itself, in the three languages of Yallapp's templates. */
const WORDS = {
  en: { own: "The app fills this page with the person's own information.", chat: ["Hello! How can we help you?", "Hello, I have a question.", "Of course, go ahead."], write: "Write a message" },
  ar: { own: "يملأ التطبيق هذه الصفحة بمعلومات الشخص نفسه.", chat: ["مرحبًا! كيف يمكننا مساعدتك؟", "مرحبًا، لديّ سؤال.", "بالطبع، تفضّل."], write: "اكتب رسالة" },
  tr: { own: "Uygulama bu sayfayı kişinin kendi bilgileriyle doldurur.", chat: ["Merhaba! Nasıl yardımcı olabiliriz?", "Merhaba, bir sorum var.", "Tabii, buyurun."], write: "Bir mesaj yazın" },
} as const;

export function plainScreenWords(lang: string): (typeof WORDS)[keyof typeof WORDS] {
  return WORDS[(lang in WORDS ? lang : "en") as keyof typeof WORDS];
}

function rowsOf(pickable: Pickable, from: PlainRows, lang: string): ScreenRow[] {
  return SCREEN_ROWS.includes(from) ? (pickable.rows?.[from as ScreenRows] ?? []) : listEntries(pickable, from as ItemSource, null, lang);
}

/** Whether a colour is dark (so what is written over it is light); null for one it can't read (a gradient). */
function isDark(colour: string): boolean | null {
  const m = /^#([0-9a-f]{6})/i.exec(colour);
  if (!m) return null;
  const n = parseInt(m[1]!, 16);
  return 0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255) < 140;
}

const oneLine: CSSProperties = ONE_LINE;

export function PlainScreenDrawing({ screen, title, pickable, dark, background, lang, brand, search, top }: { screen: PlainScreen; title?: string | null; pickable: Pickable; dark: boolean; background: string; lang: string; brand: string; search: string; top: number }) {
  const night = isDark(background) ?? dark;
  const ink = night ? "#F4EFE6" : "#0E0D24";
  const soft = night ? "#B8B3C8" : "#5E5B70";
  const tile = `color-mix(in srgb, ${ink} 7%, transparent)`;
  const empty = `color-mix(in srgb, ${ink} 11%, transparent)`;
  const words = plainScreenWords(lang);
  const icon = (name: string, size: number, color = ink) => (
    <span className="material-symbols-rounded" aria-hidden="true" style={{ fontSize: size, color, ...mirrored(name, isRtl(lang)) }}>
      {name}
    </span>
  );
  /** The entry's picture, else its icon on a quiet tile. */
  const picture = (e: ScreenRow, from: PlainRows, style: CSSProperties, size: number) => (
    <span style={{ display: "flex", alignItems: "center", justifyContent: "center", flex: "none", overflow: "hidden", background: empty, ...style }}>
      {e.imageUrl ? (
        // eslint-disable-next-line @next/next/no-img-element -- the entry's own picture, as the app shows it
        <img src={e.imageUrl} alt="" loading="lazy" draggable={false} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
      ) : (
        icon(e.icon ?? rowsIcon(from), size, soft)
      )}
    </span>
  );
  // 295.10 In the cart one price: the choice made, never "from – to".
  const one = screen.look === "rows" && screen.from === "products";
  const price = (e: PickableEntry, size: number) => {
    const all = e.sale?.now ?? e.price;
    const now = one ? all?.split(" – ")[0] : all;
    return now ? (
      <span style={{ display: "inline-flex", alignItems: "baseline", gap: 6, minWidth: 0 }}>
        <span style={{ fontSize: size, fontWeight: 800, color: ink, whiteSpace: "nowrap" }}>{now}</span>
        {e.sale ? <span style={{ fontSize: size - 2, color: soft, textDecoration: "line-through", ...oneLine }}>{e.sale.was}</span> : null}
      </span>
    ) : null;
  };
  const chip = (e: PickableEntry) => {
    const text = e.sale ? `−${e.sale.percentOff}%` : e.badge;
    return text ? <span style={{ position: "absolute", top: 8, insetInlineStart: 8, maxWidth: "calc(100% - 16px)", padding: "3px 8px", borderRadius: 999, background: "rgba(14,13,36,0.78)", color: "#FFFFFF", fontSize: 10.5, fontWeight: 800, ...oneLine }}>{text}</span> : null;
  };
  const row = (e: ScreenRow, from: PlainRows) => (
    <span key={e.id} style={{ display: "flex", alignItems: "center", gap: 12, minHeight: 68, borderRadius: 16, background: tile, padding: "8px 12px 8px 8px" }}>
      {picture(e, from, { width: 52, height: 52, borderRadius: 12 }, 24)}
      <span style={{ display: "flex", flexDirection: "column", gap: 3, flex: 1, minWidth: 0 }}>
        <b style={{ fontSize: 13.5, fontWeight: 700, color: ink, ...oneLine }}>{e.title}</b>
        {e.subtitle ? <span style={{ fontSize: 12, color: soft, ...oneLine }}>{e.subtitle}</span> : price(e, 13)}
      </span>
      {e.subtitle ? (price(e, 13) ?? (e.badge ? <span style={{ fontSize: 12, fontWeight: 700, color: soft, whiteSpace: "nowrap" }}>{e.badge}</span> : null)) : null}
    </span>
  );
  const card = (e: ScreenRow, from: PlainRows) => (
    <span key={e.id} style={{ display: "flex", flexDirection: "column", minWidth: 0, borderRadius: 16, overflow: "hidden", background: tile }}>
      <span style={{ position: "relative", display: "block" }}>
        {picture(e, from, { width: "100%", aspectRatio: from === "products" ? "1 / 1" : "4 / 3" }, 30)}
        {chip(e)}
      </span>
      <span style={{ display: "flex", flexDirection: "column", gap: 3, minWidth: 0, padding: "9px 10px 11px" }}>
        <b style={{ fontSize: 13, fontWeight: 700, color: ink, ...oneLine }}>{e.title}</b>
        {e.subtitle ? <span style={{ fontSize: 11.5, color: soft, ...oneLine }}>{e.subtitle}</span> : null}
        {price(e, 13)}
      </span>
    </span>
  );
  const large = (e: ScreenRow, from: PlainRows) => (
    <span key={e.id} style={{ display: "flex", flexDirection: "column", borderRadius: 20, overflow: "hidden", background: tile }}>
      <span style={{ position: "relative", display: "block" }}>
        {picture(e, from, { width: "100%", aspectRatio: "16 / 11" }, 44)}
        {chip(e)}
      </span>
      <span style={{ display: "flex", flexDirection: "column", gap: 4, padding: "12px 14px 14px" }}>
        <b style={{ fontSize: 18, fontWeight: 800, lineHeight: 1.25, color: ink }}>{e.title}</b>
        {e.subtitle ? <span style={{ fontSize: 13, lineHeight: 1.4, color: soft }}>{e.subtitle}</span> : null}
        {price(e, 17)}
      </span>
    </span>
  );
  const own = (name: string) => (
    <span key="own" data-studio-screen-own="" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10, padding: "34px 22px", borderRadius: 20, textAlign: "center", background: tile }}>
      <span style={{ width: 60, height: 60, borderRadius: 999, display: "flex", alignItems: "center", justifyContent: "center", background: `color-mix(in srgb, ${brand} 24%, transparent)` }}>{icon(name, 28)}</span>
      {title ? <b style={{ fontSize: 16, fontWeight: 800, lineHeight: 1.3, color: ink }}>{title}</b> : null}
      <span style={{ fontSize: 13, lineHeight: 1.5, color: soft, maxWidth: 250 }}>{words.own}</span>
    </span>
  );

  // 313 A flower look's own shop.
  if (screen.look === "cards" && screen.shop) {
    const groups = (pickable.categories?.products ?? []).filter((c) => !c.parent_id).slice(0, 4).map((c) => c.name);
    return <FlowerShop look={screen.shop} entries={rowsOf(pickable, screen.from, lang).slice(0, screen.most)} filters={groups} dark={night} lang={lang} brand={brand} search={search} top={top} />;
  }

  const sample = screen.look === "own" && screen.id ? pickable.screens?.[screen.id] : undefined;
  if (screen.look === "own" && sample) {
    const { from } = screen;
    const about = from ? rowsOf(pickable, from, lang).slice(0, 1) : [];
    return <ScreenSampleDrawing id={screen.id!} sample={sample} title={top ? (title ?? null) : null} about={from ? about.map((e) => row(e, from)) : null} night={night} background={background} brand={brand} lang={lang} top={top} />;
  }

  const drawn: ReactNode[] = [];
  let entries = 0;
  if (screen.look === "chat") {
    words.chat.forEach((text, i) => {
      const mine = i === 1;
      drawn.push(
        <span key={i} data-studio-screen-chat="" style={{ alignSelf: mine ? "flex-end" : "flex-start", maxWidth: "78%", padding: "10px 14px", borderRadius: 18, [mine ? "borderEndEndRadius" : "borderEndStartRadius"]: 6, background: mine ? brand : tile, color: mine ? (isDark(brand) === false ? "#0E0D24" : "#FFFFFF") : ink, fontSize: 13.5, lineHeight: 1.45 }}>
          {text}
        </span>,
      );
    });
    drawn.push(
      <span key="write" style={{ marginTop: "auto", display: "flex", alignItems: "center", gap: 10, height: 46, borderRadius: 999, background: tile, padding: "0 8px 0 16px", fontSize: 13, color: soft }}>
        <span style={{ flex: 1 }}>{words.write}</span>
        {icon("send", 20)}
      </span>,
    );
  } else if (screen.look === "own") {
    if (screen.from) {
      const about = rowsOf(pickable, screen.from, lang).slice(0, 1);
      entries = about.length;
      drawn.push(...about.map((e) => row(e, screen.from!)));
    }
    drawn.push(own(screen.icon));
  } else {
    const list = rowsOf(pickable, screen.from, lang).slice(0, screen.look === "one" ? 1 : screen.most);
    const held = screen.look === "one" && screen.rows && list.length ? rowsOf(pickable, screen.rows, lang).slice(0, screen.most ?? 4) : [];
    entries = list.length + held.length;
    if (list.length && screen.look !== "one" && screen.search)
      drawn.push(
        <span key="search" style={{ display: "flex", alignItems: "center", gap: 8, height: 44, borderRadius: 14, background: tile, padding: "0 14px", fontSize: 13.5, color: soft }}>
          {icon("search", 20, soft)}
          {search}
        </span>,
      );
    if (screen.look === "cards" && list.length)
      drawn.push(
        <span key="cards" style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 12 }}>
          {list.map((e) => card(e, screen.from))}
        </span>,
      );
    else if (screen.look === "large") drawn.push(...list.map((e) => large(e, screen.from)));
    else if (screen.look === "one") drawn.push(...list.map((e) => large(e, screen.from)), ...held.map((e) => row(e, screen.rows!)));
    else drawn.push(...list.map((e) => row(e, screen.from)));
    // The content hasn't what the screen lists: quietly, what it is.
    if (!list.length) drawn.push(own(rowsIcon(screen.from)));
  }
  return (
    <div data-studio-screen="" data-studio-screen-entries={entries || undefined} style={{ position: "relative", flex: "1 0 auto", minHeight: 300, display: "flex", flexDirection: "column", gap: 10, padding: `${14 + top}px 16px 18px`, pointerEvents: "none" }}>
      {drawn}
    </div>
  );
}
