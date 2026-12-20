"use client";

import { useEffect, useState } from "react";
import { setDocumentLang } from "@/components/html-shell";
import { Icon } from "@/components/icon";
import { LANG_INFO, LANGS, langCookie, type Lang } from "@/i18n/config";

/**
 * 290 The cards' pages in the browser: the language switch, the page's
 * language on <html> where the address has none, and sharing.
 */

/** Short names for the switch; each link says the whole name. */
const SHORT: Record<Lang, string> = { en: "EN", ar: "عربي", tr: "TR" };

/**
 * "EN · عربي · TR": the same card in another language. The choice is kept in
 * the site's `yallapp_lang` cookie, so /card (whose address has no language)
 * opens in it next time too. Plain links: the page loads with its direction.
 */
export function CardLangSwitch({ lang, paths, label }: { lang: Lang; paths: Record<Lang, string>; label: string }) {
  return (
    <nav aria-label={label} className="nc-langs">
      {LANGS.map((to) => (
        <a
          key={to}
          href={paths[to]}
          lang={to}
          hrefLang={to}
          aria-label={LANG_INFO[to].nativeName}
          aria-current={to === lang ? "true" : undefined}
          className="nc-lang"
          data-lang-link={to}
          onClick={() => {
            try {
              document.cookie = langCookie(to);
            } catch {
              // Without cookies the link still opens the language.
            }
          }}
        >
          {SHORT[to]}
        </a>
      ))}
    </nav>
  );
}

/** On /card and /card/{slug} the address has no language: <html> takes the one the page chose, with its direction. */
export function CardDocumentLang({ lang }: { lang: Lang }) {
  useEffect(() => {
    setDocumentLang(lang);
    return () => setDocumentLang(null);
  }, [lang]);
  return null;
}

/** "Share this card" with the phone's own share sheet, else the link copied; and "Copy link". */
export function CardShare({ url, title, words }: { url: string; title: string; words: { share: string; copy: string; copied: string } }) {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2400);
    return () => clearTimeout(timer);
  }, [copied]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
    } catch {
      // No clipboard (an old browser, or not allowed): select the address for a long press instead.
      window.prompt(words.copy, url);
    }
  };

  const share = async () => {
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ title, url });
        return;
      } catch (error) {
        // Closing the sheet is a choice, not a failure.
        if (error instanceof DOMException && error.name === "AbortError") return;
      }
    }
    await copy();
  };

  return (
    <div className="nc-share-buttons">
      <button type="button" className="nc-btn nc-btn-dark nc-press" onClick={share} data-card-share="">
        <Icon name="ios_share" size={20} />
        {words.share}
      </button>
      <button type="button" className="nc-btn nc-btn-line nc-press" onClick={copy} data-card-copy="">
        <Icon name={copied ? "check" : "content_copy"} size={19} />
        {words.copy}
      </button>
      <span role="status" aria-live="polite" className={`nc-copied ${copied ? "is-on" : ""}`}>
        {copied ? words.copied : ""}
      </span>
    </div>
  );
}
