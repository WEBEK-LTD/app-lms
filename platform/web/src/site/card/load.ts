import "server-only";
import { cookies, headers } from "next/headers";
import { cache } from "react";
import { LANG_COOKIE, type Lang } from "@/i18n/config";
import { getVisitorContact } from "@/lib/contact";
import { pickCardLang } from "@/lib/cards/lang";
import { YALLAPP_CARD_ID } from "@/lib/cards/rules";
import { getCards } from "@/lib/cards/store";
import type { BusinessCard } from "@/lib/cards/types";

/**
 * 290 What the cards' pages read for a request: the visitor's language
 * (for addresses without one) and the cards, Yallapp's with the contact
 * details of Admin › Settings where it has none of its own (the WhatsApp
 * number for the visitor's country as the server knows it: every link on the
 * card, its QR code and the saved contact give the same one).
 */

/** The language of /card and /card/{slug}: the visitor's choice, else their browser's. */
export async function visitorCardLang(): Promise<Lang> {
  const [h, c] = await Promise.all([headers(), cookies()]);
  return pickCardLang(h.get("accept-language"), c.get(LANG_COOKIE)?.value);
}

/** The cards as shown; `fresh` for the route handlers (lib/cards/store.ts `getCards`). */
export const shownCards = cache(async (fresh: boolean = false): Promise<BusinessCard[]> => {
  const cards = await getCards(fresh);
  const yallapp = cards.find((c) => c.id === YALLAPP_CARD_ID);
  if (!yallapp || (yallapp.whatsapp && yallapp.email)) return cards;
  const contact = await getVisitorContact().catch(() => null);
  if (!contact) return cards;
  return cards.map((c) => (c.id === YALLAPP_CARD_ID ? { ...c, whatsapp: c.whatsapp ?? contact.whatsappDisplay, email: c.email ?? contact.email } : c));
});
