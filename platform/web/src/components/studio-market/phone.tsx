"use client";

import { createContext, useContext, useMemo, useSyncExternalStore, type ReactNode } from "react";
import { PhoneFrame } from "@/components/device-frame";
import { fontsOfPage, useStudioFonts } from "@/components/studio/fonts";
import { StudioView, type ScreenPartInfo } from "@/components/studio/view";
import type { Pickable } from "@/lib/hosted/pages/pickable";
import type { CoverView } from "@/lib/studio-market/catalog";
import { phonePickable, withOwnContent } from "@/lib/studio-market/phone-contents";
import type { PhonesData } from "@/lib/studio-market/phones";
import { signOutLast } from "@/lib/studio/signed-in";
import "./market.css";

/**
 * 106 A template's page in a phone, drawn as the app draws it (Studio's
 * canvas, components/studio/view.tsx): the market's cards, a template's
 * pictures and its demo are these drawings, never screenshots kept apart,
 * so they always show the template as it is. What the lists and screens
 * show (295.9 one of Yallapp's own templates its demo's content, a
 * designer's the shared samples) and the canvas's words are given once for
 * the page, each in the languages its phones are in (MarketPhones).
 */

/**
 * Drawn in the browser only: a page's countdowns and greetings follow the
 * clock, which the server's drawing wouldn't match.
 */
const noSubscription = () => () => {};
function useMounted(): boolean {
  return useSyncExternalStore(
    noSubscription,
    () => true,
    () => false,
  );
}

/** The width a Studio page is drawn at before it is scaled into the phone. */
const SCREEN_WIDTH = 360;

interface PhoneContext {
  /** A content as the canvas reads it, made once for all the phones that show it. */
  pickable: (content: string, lang: string) => Pickable;
  words: PhonesData["words"];
}

const NO_DATA: Pickable = { items: {}, categories: {} };
const Context = createContext<PhoneContext>({ pickable: () => NO_DATA, words: {} });

/** In the language asked for; a phone in another (a template without the reader's), in one the page has. */
function inLang<T>(by: Partial<Record<string, T>> | undefined, lang: string): T | undefined {
  return by?.[lang] ?? by?.en ?? Object.values(by ?? {})[0];
}

function contentsOf(contents: PhonesData["contents"], own: Pickable | null): PhoneContext["pickable"] {
  const made = new Map<string, Pickable>();
  return (key, lang) => {
    const id = `${key} ${lang}`;
    const known = made.get(id);
    if (known) return known;
    const content = inLang(contents[key], lang);
    const shown = content ? phonePickable(content, new Date()) : NO_DATA;
    const pickable = own ? withOwnContent(shown, own) : shown;
    made.set(id, pickable);
    return pickable;
  };
}

/** What every phone below shows and says (lib/studio-market/phones.ts); `own`: the buyer's app's own entries before it. */
export function MarketPhones({ phones, own = null, children }: { phones: PhonesData; own?: Pickable | null; children: ReactNode }) {
  const value = useMemo<PhoneContext>(() => ({ pickable: contentsOf(phones.contents, own), words: phones.words }), [phones, own]);
  return <Context.Provider value={value}>{children}</Context.Provider>;
}

/** 295.9 The app's screen a page is drawn around, as the canvas draws it (`ScreenPartInfo`); nothing opens from a phone. */
function screenPartOf(view: CoverView, lang: string): ScreenPartInfo | undefined {
  const { screen } = view;
  return screen ? { name: inLang(screen.names, lang) ?? "", drawing: screen.drawing ?? null, looksHref: null, words: { drawnLook: "", drawnOwn: "", open: "", hint: "" }, plain: screen.plain } : undefined;
}

/** The page itself, as the app draws it for someone signed in, whose app is full (in the browser only, `useMounted`). */
export function AppPage({ view, dark = false, lang }: { view: CoverView; dark?: boolean; lang?: string }) {
  const { pickable, words } = useContext(Context);
  const shown = lang ?? view.lang;
  const said = inLang(words, shown);
  if (!said) return null;
  return <StudioView page={signOutLast(view.page)} signedIn lang={shown as CoverView["lang"]} defaultLang={view.defaultLang} dark={dark} look={view.look} pickable={pickable(view.content, shown)} screenPart={screenPartOf(view, shown)} quickAdd={view.quickAdd} {...said} />;
}

/** The page in a phone `width` wide; `dark` draws its dark look. The phone's screen is scrolled to the page's top. */
export function TemplatePhone({ view, width, dark = false, lang, className = "", scroll = false }: { view: CoverView | null; width: number; dark?: boolean; lang?: string; className?: string; scroll?: boolean }) {
  const mounted = useMounted();
  useStudioFonts(view ? fontsOfPage(view.page.body, view.look.font) : []);
  const bezel = Math.min(10, Math.max(3, width * 0.026));
  const inner = width - bezel * 2;
  const scale = inner / SCREEN_WIDTH;
  return (
    <PhoneFrame aria-hidden="true" className={`mk-phone flex-none ${className}`} style={{ width }} screenClassName={`aspect-[1080/2340] ${dark ? "bg-[#14121F]" : "bg-[#FBF8F2]"}`}>
      {view && mounted ? (
        <div dir="ltr" className={`absolute inset-0 text-start ${scroll ? "overflow-y-auto overflow-x-hidden" : "overflow-hidden"}`}>
          {/* As tall as the phone's screen, which a short page fills with its tabs at the foot, and where a bar pinned to the foot stays. Scrolled (the demo): zoomed, so the screen scrolls the page's real height; else scaled, as Studio's home draws a project. */}
          <div style={{ width: SCREEN_WIDTH, height: (inner * (2340 / 1080)) / scale, ...(scroll ? { zoom: scale } : { overflow: "hidden", transform: `scale(${scale})`, transformOrigin: "top left", pointerEvents: "none" }) }}>
            <AppPage view={view} dark={dark} lang={lang} />
          </div>
        </div>
      ) : null}
    </PhoneFrame>
  );
}

/** A page drawn small without a phone around it: a template's thumbnails. */
export function PageThumb({ view, width, height, dark = false, lang }: { view: CoverView; width: number; height: number; dark?: boolean; lang?: string }) {
  const mounted = useMounted();
  const scale = width / SCREEN_WIDTH;
  return (
    <span aria-hidden="true" dir="ltr" className={`relative block overflow-hidden text-start ${dark ? "bg-[#14121F]" : "bg-[#FBF8F2]"}`} style={{ width, height }}>
      {mounted ? (
        <span className="block overflow-hidden" style={{ width: SCREEN_WIDTH, height: height / scale, transform: `scale(${scale})`, transformOrigin: "top left", pointerEvents: "none" }}>
          <AppPage view={view} dark={dark} lang={lang} />
        </span>
      ) : null}
    </span>
  );
}
