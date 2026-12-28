"use client";

import { useContext, useMemo } from "react";
import { StudioView, type ScreenPartInfo } from "@/components/studio/view";
import type { Pickable } from "@/lib/hosted/pages/pickable";
import type { CoverView } from "@/lib/studio-market/catalog";
import { phonePickable, withOwnContent } from "@/lib/studio-market/phone-contents";
import { withPhonePictures } from "@/lib/studio-market/phone-pictures";
import { signOutLast } from "@/lib/studio/signed-in";
import { PhonesContext, type PhonesShown } from "./phones-context";

/**
 * 106 The page in a phone, as the app draws it: Studio's canvas
 * (components/studio/view.tsx). 295.11 In a file of its own, which
 * phone.tsx loads with the first phone that comes near the screen: the
 * canvas, its screens and their words are half of what a page of the
 * website loaded, whether it had a phone or not.
 */

const NO_DATA: Pickable = { items: {}, categories: {} };

/** In the language asked for; a phone in another (a template without the reader's), in one the page has. */
function inLang<T>(by: Partial<Record<string, T>> | undefined, lang: string): T | undefined {
  return by?.[lang] ?? by?.en ?? Object.values(by ?? {})[0];
}

/** A content as the canvas reads it; `width`: with its pictures for phones that wide. */
function pickableOf({ phones, own, ownCoupons, made }: PhonesShown, key: string, lang: string, width: number | undefined): Pickable {
  const id = `${key} ${lang} ${width ?? ""}`;
  const known = made.get(id);
  if (known) return known;
  const content = inLang(phones.contents[key], lang);
  const shown = content ? phonePickable(width ? withPhonePictures(content, phones.site, width) : content, new Date()) : NO_DATA;
  const pickable = own ? withOwnContent(shown, own, ownCoupons) : shown;
  made.set(id, pickable);
  return pickable;
}

/** 295.9 The app's screen a page is drawn around, as the canvas draws it (`ScreenPartInfo`); nothing opens from a phone. */
function screenPartOf(view: CoverView, lang: string): ScreenPartInfo | undefined {
  const { screen } = view;
  return screen ? { name: inLang(screen.names, lang) ?? "", drawing: screen.drawing ?? null, looksHref: null, words: { drawnLook: "", drawnOwn: "", open: "", hint: "" }, plain: screen.plain } : undefined;
}

/** For someone signed in, whose app is full. In the browser only (near.ts); 295.11 `width`: its phone's, for the size of its pictures. */
export function AppPage({ view, dark = false, lang, width }: { view: CoverView; dark?: boolean; lang?: string; width?: number }) {
  const shown = useContext(PhonesContext);
  const { words, site } = shown.phones;
  const page = useMemo(() => (width ? withPhonePictures(signOutLast(view.page), site, width) : signOutLast(view.page)), [view.page, site, width]);
  const look = useMemo(() => (width ? withPhonePictures(view.look, site, width) : view.look), [view.look, site, width]);
  const speaks = lang ?? view.lang;
  const said = inLang(words, speaks);
  if (!said) return null;
  return <StudioView page={page} signedIn lang={speaks as CoverView["lang"]} defaultLang={view.defaultLang} dark={dark} look={look} pickable={pickableOf(shown, view.content, speaks, width)} screenPart={screenPartOf(view, speaks)} quickAdd={view.quickAdd} {...said} />;
}
