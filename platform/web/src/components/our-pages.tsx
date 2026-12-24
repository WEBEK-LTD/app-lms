"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";
import { ourPagesFor, type OurPages } from "@/lib/agencies/support";
import { useDashLang } from "./dashboard-i18n";

/**
 * 92.14 Links to our own website (guides, prices, terms) in the dashboard's
 * parts that run in the browser. The dashboard's and Studio's layouts say
 * whether the client is a white-labelled agency's, who is sent to none of
 * them; `useOurPages()` is then their `ourPages()` (lib/agencies/current.ts).
 */
const WhiteLabel = createContext(false);

export function OurPagesProvider({ whiteLabel, children }: { whiteLabel: boolean; children: ReactNode }) {
  return <WhiteLabel.Provider value={whiteLabel}>{children}</WhiteLabel.Provider>;
}

/** A page of our website by its path ("/docs/google-play"), or null when this client isn't sent there. */
export function useOurPages(): OurPages {
  const whiteLabel = useContext(WhiteLabel);
  const lang = useDashLang();
  return useMemo(() => ourPagesFor(lang, whiteLabel), [lang, whiteLabel]);
}
