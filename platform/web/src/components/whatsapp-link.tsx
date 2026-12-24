"use client";

import { useSyncExternalStore, type ReactNode } from "react";
import { browserRegion, type WhatsAppLines, type WhatsAppRegion } from "@/lib/contact-lines";

const noChange = () => () => {};

function thisBrowser(): WhatsAppRegion {
  try {
    return browserRegion(Intl.DateTimeFormat().resolvedOptions().timeZone, navigator.languages ?? [navigator.language]);
  } catch {
    return "international";
  }
}

/**
 * 72 The region whose WhatsApp number a single button opens: the browser's
 * (`browserRegion`: its time zone, else its language), once the page has
 * loaded; the international number until then. 294.8 Never the server's
 * guess: behind our reverse proxy it can't always tell where a visitor is,
 * Netlify keeps one copy of a page for everyone, and every button on the
 * page has to open the same number, the header's and the footer's too.
 */
export function useWhatsAppRegion(): WhatsAppRegion {
  return useSyncExternalStore(noChange, thisBrowser, () => "international" as const);
}

/**
 * 72 A link to Yallapp's WhatsApp on the public pages, where only one fits:
 * the number for the visitor's country (see useWhatsAppRegion). `text` may
 * hold `{number}` for the number it opens.
 */
export function WhatsAppLink({
  lines,
  className,
  children,
  text,
  target,
}: {
  lines: WhatsAppLines;
  className?: string;
  children?: ReactNode;
  text?: string;
  target?: "_blank";
}) {
  const line = lines[useWhatsAppRegion()];
  return (
    <a
      href={line.url}
      className={className}
      data-whatsapp={line.region}
      {...(target ? { target, rel: "noopener noreferrer" } : {})}
    >
      {children}
      {text ? text.replace("{number}", line.display) : null}
    </a>
  );
}
