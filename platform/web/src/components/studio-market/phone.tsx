"use client";

import { createContext, startTransition, useContext, useEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from "react";
import { PhoneFrame } from "@/components/device-frame";
import { fontsOfPage, useStudioFonts } from "@/components/studio/fonts";
import { StudioView, type ScreenPartInfo } from "@/components/studio/view";
import type { Pickable } from "@/lib/hosted/pages/pickable";
import type { CoverView } from "@/lib/studio-market/catalog";
import { phonePickable, withOwnContent } from "@/lib/studio-market/phone-contents";
import { withPhonePictures } from "@/lib/studio-market/phone-pictures";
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
 * 295.11 Whether an element has come near the screen: a screen's height away,
 * above or below. True from then on, so a phone is drawn once, with its
 * pictures and fonts; one the page hides for the other theme, never. False on
 * the server: a page's countdowns and greetings follow the clock, which its
 * drawing wouldn't match. As a transition, so scrolling goes on while the
 * phones are drawn.
 */
function useNear<T extends Element>(): [RefObject<T | null>, boolean] {
  const ref = useRef<T>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    if (near || !ref.current) return;
    const watch = new IntersectionObserver((seen) => void (seen.some((e) => e.isIntersecting) && startTransition(() => setNear(true))), { rootMargin: "100% 0%" });
    watch.observe(ref.current);
    return () => watch.disconnect();
  }, [near]);
  return [ref, near];
}

/** The width a Studio page is drawn at before it is scaled into the phone. */
const SCREEN_WIDTH = 360;

interface PhoneContext {
  /** A content as the canvas reads it, made once for all the phones that show it; 295.11 with its pictures for phones `width` wide. */
  pickable: (content: string, lang: string, width?: number) => Pickable;
  words: PhonesData["words"];
  site: string;
}

const NO_DATA: Pickable = { items: {}, categories: {} };
const Context = createContext<PhoneContext>({ pickable: () => NO_DATA, words: {}, site: "" });

/** In the language asked for; a phone in another (a template without the reader's), in one the page has. */
function inLang<T>(by: Partial<Record<string, T>> | undefined, lang: string): T | undefined {
  return by?.[lang] ?? by?.en ?? Object.values(by ?? {})[0];
}

function contentsOf({ contents, site }: PhonesData, own: Pickable | null): PhoneContext["pickable"] {
  const made = new Map<string, Pickable>();
  return (key, lang, width) => {
    const id = `${key} ${lang} ${width ?? ""}`;
    const known = made.get(id);
    if (known) return known;
    const content = inLang(contents[key], lang);
    const shown = content ? phonePickable(width ? withPhonePictures(content, site, width) : content, new Date()) : NO_DATA;
    const pickable = own ? withOwnContent(shown, own) : shown;
    made.set(id, pickable);
    return pickable;
  };
}

/** What every phone below shows and says (lib/studio-market/phones.ts); `own`: the buyer's app's own entries before it. */
export function MarketPhones({ phones, own = null, children }: { phones: PhonesData; own?: Pickable | null; children: ReactNode }) {
  const value = useMemo<PhoneContext>(() => ({ pickable: contentsOf(phones, own), words: phones.words, site: phones.site }), [phones, own]);
  return <Context.Provider value={value}>{children}</Context.Provider>;
}

/** 295.9 The app's screen a page is drawn around, as the canvas draws it (`ScreenPartInfo`); nothing opens from a phone. */
function screenPartOf(view: CoverView, lang: string): ScreenPartInfo | undefined {
  const { screen } = view;
  return screen ? { name: inLang(screen.names, lang) ?? "", drawing: screen.drawing ?? null, looksHref: null, words: { drawnLook: "", drawnOwn: "", open: "", hint: "" }, plain: screen.plain } : undefined;
}

/** The page itself, as the app draws it for someone signed in, whose app is full (in the browser only, `useNear`); 295.11 `width`: its phone's, for the size of its pictures. */
export function AppPage({ view, dark = false, lang, width }: { view: CoverView; dark?: boolean; lang?: string; width?: number }) {
  const { pickable, words, site } = useContext(Context);
  const page = useMemo(() => (width ? withPhonePictures(signOutLast(view.page), site, width) : signOutLast(view.page)), [view.page, site, width]);
  const look = useMemo(() => (width ? withPhonePictures(view.look, site, width) : view.look), [view.look, site, width]);
  const shown = lang ?? view.lang;
  const said = inLang(words, shown);
  if (!said) return null;
  return <StudioView page={page} signedIn lang={shown as CoverView["lang"]} defaultLang={view.defaultLang} dark={dark} look={look} pickable={pickable(view.content, shown, width)} screenPart={screenPartOf(view, shown)} quickAdd={view.quickAdd} {...said} />;
}

/** The page in a phone `width` wide; `dark` draws its dark look. The phone's screen is scrolled to the page's top. */
export function TemplatePhone({ view, width, dark = false, lang, className = "", scroll = false }: { view: CoverView | null; width: number; dark?: boolean; lang?: string; className?: string; scroll?: boolean }) {
  const [frame, near] = useNear<HTMLDivElement>();
  useStudioFonts(view && near ? fontsOfPage(view.page.body, view.look.font) : []);
  const bezel = Math.min(10, Math.max(3, width * 0.026));
  const inner = width - bezel * 2;
  const scale = inner / SCREEN_WIDTH;
  return (
    <PhoneFrame ref={frame} aria-hidden="true" className={`mk-phone flex-none ${className}`} style={{ width }} screenClassName={`aspect-[1080/2340] ${dark ? "bg-[#14121F]" : "bg-[#FBF8F2]"}`}>
      {view && near ? (
        <div dir="ltr" className={`absolute inset-0 text-start ${scroll ? "overflow-y-auto overflow-x-hidden" : "overflow-hidden"}`}>
          {/* As tall as the phone's screen, which a short page fills with its tabs at the foot, and where a bar pinned to the foot stays. Scrolled (the demo): zoomed, so the screen scrolls the page's real height; else scaled, as Studio's home draws a project. */}
          <div style={{ width: SCREEN_WIDTH, height: (inner * (2340 / 1080)) / scale, ...(scroll ? { zoom: scale } : { overflow: "hidden", transform: `scale(${scale})`, transformOrigin: "top left", pointerEvents: "none" }) }}>
            <AppPage view={view} dark={dark} lang={lang} width={width} />
          </div>
        </div>
      ) : null}
    </PhoneFrame>
  );
}

/** A page drawn small without a phone around it: a template's thumbnails. */
export function PageThumb({ view, width, height, dark = false, lang }: { view: CoverView; width: number; height: number; dark?: boolean; lang?: string }) {
  const [box, near] = useNear<HTMLSpanElement>();
  const scale = width / SCREEN_WIDTH;
  return (
    <span ref={box} aria-hidden="true" dir="ltr" className={`relative block overflow-hidden text-start ${dark ? "bg-[#14121F]" : "bg-[#FBF8F2]"}`} style={{ width, height }}>
      {near ? (
        <span className="block overflow-hidden" style={{ width: SCREEN_WIDTH, height: height / scale, transform: `scale(${scale})`, transformOrigin: "top left", pointerEvents: "none" }}>
          <AppPage view={view} dark={dark} lang={lang} width={width} />
        </span>
      ) : null}
    </span>
  );
}
