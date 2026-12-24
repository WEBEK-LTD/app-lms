"use client";

import { createContext, useContext, useEffect, useMemo, type ReactNode } from "react";
import type { Lang } from "@/i18n/config";
import { setDocumentLang } from "./html-shell";
import { findTranslation, flattenMessages, formatDate, formatMessage, formatNumber, lookup } from "@/i18n/format";
import type { DashboardMessages, DashT } from "@/i18n/dashboard";
import { isKnownKey, nestedValue } from "@/i18n/dashboard/nested";
import { brandText, type DashBrand } from "@/lib/agencies/words";

/**
 * 56 The dashboard's language in client components. The dashboard layout
 * (and /pending) wraps the page in `DashboardI18n` with the person's language
 * and that language's catalog (one language, sent with the page, not in the
 * scripts; `browserWords()` in lib/dashboard-words.ts makes both), so
 * `useDashT()` gives `t("area.key")` like the server's.
 * Shared components (form.tsx) use `useKnownText()` and `useOptionalDashT()`,
 * which do nothing outside the dashboard: the admin and the website are
 * unchanged.
 */

interface DashboardI18nValue {
  lang: Lang;
  t: DashT;
  known: (english: string) => string;
  brand: DashBrand | null;
}

const Context = createContext<DashboardI18nValue | null>(null);

export function DashboardI18n({
  lang,
  messages,
  knownEnglish,
  brand = null,
  children,
}: {
  lang: Lang;
  messages: DashboardMessages;
  /** The English `known` texts that server messages are matched against, by key: in English, only the ones a brand changed. */
  knownEnglish: Record<string, string>;
  /** 92.14 The client's white-labelled agency; the messages already say its name. */
  brand?: DashBrand | null;
  children: ReactNode;
}) {
  const value = useMemo<DashboardI18nValue>(() => {
    const t: DashT = (key, values) => formatMessage(lang, lookup(messages, key), values);
    if (lang === "en" && !brand) return { lang, t, known: identity, brand };
    const target = new Map([...flattenMessages(messages)].filter(([key]) => isKnownKey(key)));
    const source = new Map(lang === "en" ? target : []);
    for (const [key, text] of Object.entries(knownEnglish)) source.set(key, text);
    const nested = nestedValue(lang, source, target);
    const known = (english: string) => findTranslation(lang, source, target, english, nested) ?? (brand ? brandText("en", english, brand) : english);
    return { lang, t, known, brand };
  }, [lang, messages, knownEnglish, brand]);
  return <Context.Provider value={value}>{children}</Context.Provider>;
}

/** `t(key, values)` in the dashboard's language. Only inside the dashboard. */
export function useDashT(): DashT {
  const value = useContext(Context);
  if (!value) throw new Error("useDashT needs the dashboard's DashboardI18n");
  return value.t;
}

/** `t`, or null outside the dashboard (the admin, the website). */
export function useOptionalDashT(): DashT | null {
  return useContext(Context)?.t ?? null;
}

/** 92.14 The client's white-labelled agency (its logo, or its name in its colour), or null: ours. */
export function useDashBrand(): DashBrand | null {
  return useContext(Context)?.brand ?? null;
}

/** The dashboard's language ("en" outside it). */
export function useDashLang(): Lang {
  return useContext(Context)?.lang ?? "en";
}

/** Dates and numbers in the dashboard's language, Latin digits everywhere. */
export function useDashFormat() {
  const lang = useDashLang();
  return useMemo(
    () => ({
      date: (date: Date, options: Intl.DateTimeFormatOptions = { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }) => formatDate(lang, date, options),
      num: (value: number, options?: Intl.NumberFormatOptions) => formatNumber(lang, value, options),
    }),
    [lang],
  );
}

/** Translates an English server message the catalogs know; outside the dashboard, the text as it is. */
export function useKnownText(): (english: string) => string {
  return useContext(Context)?.known ?? identity;
}

const identity = (text: string) => text;

/**
 * The page's `<html lang dir>` while the dashboard is open (the root layout
 * renders English, because static pages can't read the cookie): the
 * dashboard's own wrapper already has them from the server, so nothing
 * moves; this is for dialogs, the scrollbar side and screen readers.
 */
export function DocumentLang({ lang }: { lang: Lang }) {
  useEffect(() => {
    setDocumentLang(lang);
    return () => setDocumentLang(null);
  }, [lang]);
  return null;
}
