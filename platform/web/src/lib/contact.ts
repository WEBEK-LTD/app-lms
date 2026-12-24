import "server-only";
import { cache } from "react";
import { headers } from "next/headers";
import { countryOfNumber } from "./account/country";
import { getCurrentUser } from "./auth/session";
import { DEFAULT_WHATSAPP, DEFAULT_WHATSAPP_EGYPT, DEFAULT_WHATSAPP_TURKIYE, whatsappFor, whatsappLines, type WhatsAppLines } from "./contact-lines";
import { getStore } from "./data";
import type { Client, ContactSetting } from "./data/types";
import { visitorCountry } from "./geo";
import { platformSetting } from "./settings/platform";

/** Yallapp's WhatsApp numbers (72 one for Egypt, 294 one for Türkiye, one for everywhere else) and email, until the team changes them in the admin. */
export const DEFAULT_CONTACT: Required<ContactSetting> = { whatsapp: DEFAULT_WHATSAPP, whatsappEgypt: DEFAULT_WHATSAPP_EGYPT, whatsappTurkiye: DEFAULT_WHATSAPP_TURKIYE, email: "info@yallapp.com.tr" };

export interface Contact {
  /** 72 The number for the person signed in, by their country when it's known (`getVisitorContact`), else the international one. */
  whatsappUrl: string;
  whatsappDisplay: string;
  /** 72 All the numbers, to show with their labels where there's room. */
  lines: WhatsAppLines;
  email: string;
}

export function contactFrom(setting: ContactSetting, country: string | null = null): Contact {
  const lines = whatsappLines(setting);
  const picked = whatsappFor(lines, country);
  return { whatsappUrl: picked.url, whatsappDisplay: picked.display, lines, email: setting.email };
}

async function contactSetting(): Promise<ContactSetting> {
  try {
    return (await platformSetting(await getStore(), "contact"))?.value ?? DEFAULT_CONTACT;
  } catch {
    return DEFAULT_CONTACT;
  }
}

/** The contact details, without reading the request: the public pages', whose WhatsApp buttons pick in the browser (`WhatsAppLink`). The defaults when the database can't be read (as during a build). */
export const getContact = cache(async (): Promise<Contact> => contactFrom(await contactSetting()));

/**
 * 72 The contact details with the WhatsApp number for the person signed in
 * (the dashboard, Studio's console, the designers' and the agencies' areas)
 * and on Yallapp's own card: their account's country first, then the
 * request's (lib/geo.ts), then 294.8 the country of their own WhatsApp
 * number; the international number when none of them says. Reads the request
 * headers, so only for pages rendered per request, and never on one that a
 * cache keeps for everyone (lib/geo-vary.ts).
 */
export const getVisitorContact = cache(async (): Promise<Contact> => {
  const setting = await contactSetting();
  let client: Client | null = null;
  try {
    const user = await getCurrentUser();
    client = user ? await (await getStore()).getClientByUserId(user.id) : null;
  } catch {
    // No account: the request's country.
  }
  return contactFrom(setting, client?.country || visitorCountry(await headers()) || countryOfNumber(client?.whatsapp));
});
