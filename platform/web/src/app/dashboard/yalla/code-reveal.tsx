"use client";

import { useState, useTransition } from "react";
import { revealYallaCodeAction } from "@/app/actions/yalla";
import { Icon } from "@/components/icon";
import { useDashT } from "@/components/dashboard-i18n";
import { kit } from "@/components/studio-page/classes";

/**
 * 238 The account's code, masked until its owner asks to see it (a server
 * action that answers the owner only), then copied with one tap. The code
 * is never in the page's HTML. 251 An app's code too (`license`: its
 * licence's id), read from the licence. 321 On a product's card (`product`):
 * smaller, and for the plugin that connects the website the licence key
 * itself (`as`).
 */
export function YallaCodeReveal({ masked, canReveal, license, as, product }: { masked: string; canReveal: boolean; license?: string; as?: "key"; product?: string }) {
  const t = useDashT();
  const [code, setCode] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [pending, start] = useTransition();
  const show = () =>
    start(async () => {
      const answer = await revealYallaCodeAction(license, as);
      setCode(answer.code ?? null);
      setError(answer.error ?? null);
    });
  const copy = async () => {
    if (!code) return;
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };
  return (
    <div className="flex flex-col gap-2">
      <div className={`flex flex-wrap items-center gap-2 ${product ? "justify-between" : ""}`}>
        <code
          {...(product ? { "data-product-code": product } : license ? { "data-yalla-app-code": license } : { "data-yalla-code": "" })}
          dir="ltr"
          className={product ? "font-mono text-[13px] font-semibold text-(--sp-ink)" : "rounded-lg bg-(--sp-soft) px-3 py-2 font-mono text-[15px] font-semibold tracking-[0.5px] text-(--sp-ink)"}
        >
          {code ?? masked}
        </code>
        {canReveal ? (
          code ? (
            <span className="flex flex-wrap gap-2">
              <button type="button" onClick={copy} className={kit.row}>
                <Icon name="content_copy" size={16} />
                {copied ? t("yalla.copied") : t("yalla.copy")}
              </button>
              <button type="button" onClick={() => setCode(null)} className={kit.row}>
                <Icon name="visibility_off" size={16} />
                {t("yalla.hide")}
              </button>
            </span>
          ) : (
            <button type="button" onClick={show} disabled={pending} className={kit.row}>
              <Icon name="visibility" size={16} />
              {t("yalla.show")}
            </button>
          )
        ) : null}
      </div>
      {error ? (
        <p role="alert" className="m-0 text-[13px] text-danger">
          {error}
        </p>
      ) : null}
      <span className="sr-only" aria-live="polite">
        {copied ? t("yalla.copied") : ""}
      </span>
    </div>
  );
}
