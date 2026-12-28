import { createContext } from "react";
import type { Pickable } from "@/lib/hosted/pages/pickable";
import type { PhonesData } from "@/lib/studio-market/phones";

/** 295.11 What every phone of a page shows and says (phone.tsx `MarketPhones`), read by the page drawn in it (app-page.tsx). */
export interface PhonesShown {
  phones: Pick<PhonesData, "contents" | "words" | "site">;
  /** The buyer's app's own entries, before the template's. */
  own: Pickable | null;
  /** 174.6 The app's owner sees them: a code their shop doesn't have is marked a sample. */
  ownCoupons?: boolean;
  /** The contents as the canvas reads them, each made once for all the phones that show it. */
  made: Map<string, Pickable>;
}

export const PhonesContext = createContext<PhonesShown>({ phones: { contents: {}, words: {}, site: "" }, own: null, made: new Map() });
