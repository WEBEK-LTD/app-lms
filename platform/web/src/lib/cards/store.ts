import "server-only";
import { cache } from "react";
import { getBlobStore } from "../blobs";
import { isReplacedNumber } from "../contact-lines";
import { getStore } from "../data";
import { readPublicFile } from "../demo/public-file";
import { platformSetting } from "../settings/platform";
import { SITE_IMAGE_NAME, SITE_IMAGE_PREFIX } from "../site-editor/images";
import { inOrder, storedCards, YALLAPP_CARD_ID } from "./rules";
import type { BusinessCard } from "./types";
import { builtInYallappCard } from "./yallapp";

/**
 * 290 The cards as the site shows them: the saved list (the `cards`
 * platform setting, read through its 30-second cache) with Yallapp's
 * built-in card in front until the team saves its own version of it.
 * When the database can't be read (a build), the built-in card alone.
 */

/** 294 Yallapp's own card, saved with the number that its three contact numbers replaced, has none of its own again: it shows Admin › Settings' for the visitor's country. */
function withoutReplacedNumber(card: BusinessCard): BusinessCard {
  if (card.id !== YALLAPP_CARD_ID) return card;
  return { ...card, phone: isReplacedNumber(card.phone) ? null : card.phone, whatsapp: isReplacedNumber(card.whatsapp) ? null : card.whatsapp };
}

/** The saved cards and the built-in one, in their order. */
export function withBuiltIn(saved: readonly BusinessCard[]): BusinessCard[] {
  return inOrder(saved.some((c) => c.id === YALLAPP_CARD_ID) ? saved.map(withoutReplacedNumber) : [builtInYallappCard(), ...saved]);
}

/** The saved list alone (`fresh` reads the database, for the admin). */
export async function savedCards(options: { fresh?: boolean } = {}): Promise<BusinessCard[]> {
  return storedCards((await platformSetting(await getStore(), "cards", options))?.value);
}

/**
 * Every card, published or not, once a request. `fresh` reads the database:
 * the settings' cache is each server bundle's own, and the route handlers'
 * (the contact file, the share images) isn't cleared by the admin's save.
 */
export const getCards = cache(async (fresh: boolean = false): Promise<BusinessCard[]> => {
  try {
    return withBuiltIn(await savedCards({ fresh }));
  } catch {
    return withBuiltIn([]);
  }
});

/** The bytes of a card's image of the site (an upload or a file of public/), or null: addresses elsewhere are never fetched. */
export async function cardImageBytes(src: string | null, maxBytes: number): Promise<Uint8Array | null> {
  if (!src) return null;
  try {
    const upload = src.match(/^\/api\/site-images\/([^/]+)$/);
    if (upload) {
      if (!SITE_IMAGE_NAME.test(upload[1]!)) return null;
      const file = await getBlobStore().get(`${SITE_IMAGE_PREFIX}${upload[1]}`);
      return file && file.data.length <= maxBytes ? new Uint8Array(file.data) : null;
    }
    if (!src.startsWith("/") || src.startsWith("//")) return null;
    const data = await readPublicFile(src.slice(1));
    return data.length <= maxBytes ? new Uint8Array(data) : null;
  } catch {
    return null;
  }
}
