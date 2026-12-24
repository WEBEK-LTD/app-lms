import "server-only";
import { cache } from "react";
import type { Lang } from "@/i18n/config";
import { getClientContext } from "../auth/session";
import { getVisitorContact } from "../contact";
import { getStore } from "../data";
import { clientBrand, type ClientBrand } from "./brand";
import { agencySupport, ourPagesFor, yallappSupport, type OurPages, type SupportContact } from "./support";

/**
 * 92.14 The brand of the client whose dashboard this request shows (its
 * white-labelled agency's), or null: Yallapp's own. Asked once per request
 * however many parts of the page need it, and with no question to the
 * database for a client that isn't under an agency.
 */
export const currentBrand = cache(async (): Promise<ClientBrand | null> => {
  const context = await getClientContext();
  return context ? clientBrand(await getStore(), context.client) : null;
});

/** Whom "message us" reaches on this page: the client's agency under white label, else our team at the number for the visitor. */
export const supportContact = cache(async (): Promise<SupportContact> => {
  const brand = await currentBrand();
  return brand ? agencySupport(brand) : yallappSupport(await getVisitorContact());
});

/** Our own website's pages from this page (support.ts OurPages): none for a white-labelled agency's client. */
export async function ourPages(lang: Lang): Promise<OurPages> {
  return ourPagesFor(lang, (await currentBrand()) !== null);
}
