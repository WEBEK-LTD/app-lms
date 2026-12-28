"use client";

import { lazy, Suspense, useMemo, type ReactNode } from "react";
import { PhoneFrame } from "@/components/device-frame";
import { fontsOfPage, useStudioFonts } from "@/components/studio/fonts";
import type { Pickable } from "@/lib/hosted/pages/pickable";
import type { CoverView } from "@/lib/studio-market/catalog";
import type { PhonesData } from "@/lib/studio-market/phones";
import { useNear } from "./near";
import { PhonesContext, type PhonesShown } from "./phones-context";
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

/** The width a Studio page is drawn at before it is scaled into the phone. */
const SCREEN_WIDTH = 360;

/**
 * 295.11 What draws a page: apart, so a page of the website without a phone
 * never loads Studio's canvas. One with phones asks for it as soon as this
 * file runs, before its first phone needs it.
 */
const canvas = () => import("./app-page");
const AppPage = lazy(() => canvas().then((file) => ({ default: file.AppPage })));
if (typeof window !== "undefined") canvas().catch(() => {});

/** What every phone below shows and says (lib/studio-market/phones.ts); `own`: the buyer's app's own entries before it; `ownCoupons`: and no code but its own (phones-context.ts). */
export function MarketPhones({ phones, own = null, ownCoupons = false, children }: { phones: PhonesData; own?: Pickable | null; ownCoupons?: boolean; children: ReactNode }) {
  const value = useMemo<PhonesShown>(() => ({ phones, own, ownCoupons, made: new Map() }), [phones, own, ownCoupons]);
  return <PhonesContext.Provider value={value}>{children}</PhonesContext.Provider>;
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
            <Suspense>
              <AppPage view={view} dark={dark} lang={lang} width={width} />
            </Suspense>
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
          <Suspense>
            <AppPage view={view} dark={dark} lang={lang} width={width} />
          </Suspense>
        </span>
      ) : null}
    </span>
  );
}
