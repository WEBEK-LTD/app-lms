"use client";

import { useActionState } from "react";
import { saveDownloadPageAction } from "@/app/actions/publishing";
import { FieldError, FormMessage, SubmitButton } from "@/components/form";
import { useDashLang, useDashT } from "@/components/dashboard-i18n";
import type { DownloadPageLang } from "@/lib/data/types";
import { appLanguageName } from "@/lib/i18n/language-names";
import { isRtl } from "@/lib/i18n/locales";
import { isMoreLang, MORE_LANGS } from "@/lib/i18n/more/languages";
import { initialFormState } from "@/lib/forms";

type PageLang = DownloadPageLang;

/**
 * 262 The download page's own headline and words, one pair per language:
 * the listing's own show as the placeholders, so an empty field keeps them.
 */
export function DownloadTextsForm({
  current,
  listing,
  languages,
  headlineMax,
  wordsMax,
}: {
  current: Record<PageLang, { headline: string; words: string }>;
  listing: Record<PageLang, { headline: string; words: string }>;
  /** 307 The app's languages after French. */
  languages: readonly string[];
  headlineMax: number;
  wordsMax: number;
}) {
  const t = useDashT();
  const [state, action] = useActionState(saveDownloadPageAction, initialFormState);
  const e = state.errors ?? {};
  const dashboard = useDashLang();
  const langs: PageLang[] = ["en", "ar", "tr", "fr", ...MORE_LANGS.filter((l) => languages.includes(l) || current[l].headline || current[l].words)];
  const value = (name: "headline" | "words", lang: PageLang) => state.values?.[`${name}_${lang}`] ?? current[lang][name];
  return (
    <form action={action} noValidate className="flex flex-col gap-4" aria-label={t("downloadPage.textsTitle")} key={JSON.stringify(state.values ?? {})}>
      <div className="grid gap-3 sm:grid-cols-2">
        {langs.map((lang) => {
          const dir = isRtl(lang) ? "rtl" : "ltr";
          const headlineId = `f-dl-headline-${lang}`;
          const wordsId = `f-dl-words-${lang}`;
          return (
            <fieldset key={lang} className="flex min-w-0 flex-col gap-3 rounded-xl border border-(--sp-line) p-3.5">
              <legend className="px-1 text-sm font-bold text-(--sp-ink)">{isMoreLang(lang) ? appLanguageName(lang, dashboard) : t(`downloadPage.lang_${lang}`)}</legend>
              <div className="flex min-w-0 flex-col gap-1.5">
                <label htmlFor={headlineId} className="text-[13px] font-semibold text-(--sp-muted)">
                  {t("downloadPage.headline")}
                </label>
                <input
                  id={headlineId}
                  name={`headline_${lang}`}
                  lang={lang}
                  dir={dir}
                  defaultValue={value("headline", lang)}
                  placeholder={listing[lang].headline}
                  maxLength={headlineMax}
                  className="input"
                  aria-invalid={e[`headline_${lang}`] ? true : undefined}
                  aria-describedby={e[`headline_${lang}`] ? `${headlineId}-error` : undefined}
                />
                <FieldError id={`${headlineId}-error`} error={e[`headline_${lang}`]} />
              </div>
              <div className="flex min-w-0 flex-col gap-1.5">
                <label htmlFor={wordsId} className="text-[13px] font-semibold text-(--sp-muted)">
                  {t("downloadPage.words")}
                </label>
                <textarea
                  id={wordsId}
                  name={`words_${lang}`}
                  lang={lang}
                  dir={dir}
                  rows={4}
                  defaultValue={value("words", lang)}
                  placeholder={listing[lang].words}
                  maxLength={wordsMax}
                  className="input min-h-28 py-2.5"
                  aria-invalid={e[`words_${lang}`] ? true : undefined}
                  aria-describedby={e[`words_${lang}`] ? `${wordsId}-error` : undefined}
                />
                <FieldError id={`${wordsId}-error`} error={e[`words_${lang}`]} />
              </div>
            </fieldset>
          );
        })}
      </div>
      <FormMessage message={state.message} ok={state.ok} />
      <div className="flex justify-end">
        <SubmitButton className="h-11" pendingText={t("common.saving")}>
          {t("downloadPage.save")}
        </SubmitButton>
      </div>
    </form>
  );
}
