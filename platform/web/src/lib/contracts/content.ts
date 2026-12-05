import { createHash } from "node:crypto";
import type { Lang } from "@/i18n/config";
import type { ContractParties } from "./types";

/**
 * 252 Exactly what is signed, as one text, and its SHA-256. A version's
 * hash is kept when it is made, checked again when it is signed (the
 * signature keeps the hash it was checked against) and printed on the PDF,
 * so anyone can tell the words weren't changed after signing.
 *
 * The text is JSON of, in this order: the contract's number, the version,
 * its language, its title, its words and both parties.
 */
export interface SignedContent {
  number: string;
  version: number;
  lang: Lang;
  title: string;
  body: string;
  parties: ContractParties;
}

export function canonicalContent(c: SignedContent): string {
  const p = c.parties;
  return JSON.stringify({
    number: c.number,
    version: c.version,
    lang: c.lang,
    title: c.title,
    body: c.body,
    parties: {
      yallapp: { name: p.yallapp.name, registration: p.yallapp.registration, address: p.yallapp.address, email: p.yallapp.email },
      client: { company: p.client.company, email: p.client.email },
    },
  });
}

export function contentHash(c: SignedContent): string {
  return createHash("sha256").update(canonicalContent(c), "utf8").digest("hex");
}
