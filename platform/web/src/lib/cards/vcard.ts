import { phoneDigits } from "./rules";
import type { CardKind, SocialNetwork } from "./types";

/**
 * 290 "Save contact": a card as a vCard 3.0 (RFC 2426), the version both
 * iPhones (Safari opens it in Contacts) and Android phones (Chrome downloads
 * it, Contacts imports it) read. Text values are escaped (backslash, comma,
 * semicolon, line breaks as \n), lines end with CRLF and are folded at 75
 * octets without splitting a character, and the photo is inline (base64),
 * since neither phone fetches a photo from an address.
 */

export interface VcardPhoto {
  data: Uint8Array;
  type: "JPEG" | "PNG";
}

export interface VcardInput {
  kind: CardKind;
  name: string;
  title: string;
  phone: string | null;
  whatsapp: string | null;
  email: string | null;
  website: string | null;
  /** The card's own page. */
  cardUrl: string;
  location: string;
  note: string;
  socials: readonly { network: SocialNetwork; url: string }[];
  photo: VcardPhoto | null;
}

/** A TEXT value: backslashes, commas and semicolons escaped, every line break as \n (RFC 2426 §4). */
export function escapeVcardText(value: string): string {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/,/g, "\\,")
    .replace(/;/g, "\\;")
    .replace(/\r\n|\r|\n/g, "\\n");
}

/** An address on one line: no line breaks, which would end the property (URIs aren't escaped). */
const uri = (value: string) => value.replace(/[\r\n]+/g, "");

/**
 * One content line folded at 75 octets (RFC 2425 §5.8.1): CRLF and a space
 * before each further part, never inside a UTF-8 character.
 */
export function foldVcardLine(line: string): string {
  const encoder = new TextEncoder();
  const parts: string[] = [];
  let part = "";
  let octets = 0;
  for (const char of line) {
    const size = encoder.encode(char).length;
    // The first line holds 75 octets; the ones after it 74, after their leading space.
    if (octets + size > (parts.length ? 74 : 75)) {
      parts.push(part);
      part = "";
      octets = 0;
    }
    part += char;
    octets += size;
  }
  parts.push(part);
  return parts.join("\r\n ");
}

/** "Jane Mary Doe" → family "Doe", given "Jane Mary"; one word is the given name. */
function nameParts(name: string): { family: string; given: string } {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length < 2) return { family: "", given: words[0] ?? "" };
  return { family: words[words.length - 1]!, given: words.slice(0, -1).join(" ") };
}

function base64(data: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < data.length; i += 0x8000) binary += String.fromCharCode(...data.subarray(i, i + 0x8000));
  return btoa(binary);
}

/** The vCard's text, CRLF line endings, ready to send as text/vcard. */
export function buildVcard(input: VcardInput): string {
  const lines: string[] = ["BEGIN:VCARD", "VERSION:3.0", "PRODID:-//Yallapp//Cards//EN"];
  const name = input.name.trim();
  if (input.kind === "company") {
    // A company: its name as the organisation, shown as a company on iPhones.
    lines.push(`N:${escapeVcardText(name)};;;;`, `FN:${escapeVcardText(name)}`, `ORG:${escapeVcardText(name)}`, "X-ABShowAs:COMPANY");
  } else {
    const { family, given } = nameParts(name);
    lines.push(`N:${escapeVcardText(family)};${escapeVcardText(given)};;;`, `FN:${escapeVcardText(name)}`);
  }
  if (input.title.trim()) lines.push(`TITLE:${escapeVcardText(input.title.trim())}`);
  const phone = input.phone ? phoneDigits(input.phone) : null;
  const whatsapp = input.whatsapp ? phoneDigits(input.whatsapp) : null;
  if (phone) lines.push(`TEL;TYPE=CELL,VOICE:${phone}`);
  // Its WhatsApp number when it's another one, labelled so on iPhones.
  if (whatsapp && whatsapp !== phone) lines.push(`item1.TEL;TYPE=CELL:${whatsapp}`, "item1.X-ABLabel:WhatsApp");
  if (input.email) lines.push(`EMAIL;TYPE=INTERNET:${uri(input.email)}`);
  if (input.website) lines.push(`URL:${uri(input.website)}`);
  lines.push(`item2.URL:${uri(input.cardUrl)}`, "item2.X-ABLabel:Card");
  if (input.location.trim()) lines.push(`ADR;TYPE=WORK:;;${escapeVcardText(input.location.trim())};;;;`);
  for (const social of input.socials) lines.push(`X-SOCIALPROFILE;TYPE=${social.network}:${uri(social.url)}`);
  if (input.note.trim()) lines.push(`NOTE:${escapeVcardText(input.note.trim())}`);
  if (input.photo) lines.push(`PHOTO;ENCODING=b;TYPE=${input.photo.type}:${base64(input.photo.data)}`);
  lines.push("END:VCARD");
  return `${lines.map(foldVcardLine).join("\r\n")}\r\n`;
}

/** The file's name: the card's address, which is plain Latin already ("jane-doe.vcf"). */
export function vcardFileName(slug: string): string {
  return `${slug.replace(/[^a-z0-9-]/g, "") || "contact"}.vcf`;
}

/** A photo's kind by its first bytes: JPEG and PNG go into a vCard; others (WebP) are left out. */
export function vcardPhotoType(data: Uint8Array): VcardPhoto["type"] | null {
  if (data.length > 8 && data[0] === 0x89 && data[1] === 0x50 && data[2] === 0x4e && data[3] === 0x47) return "PNG";
  if (data.length > 3 && data[0] === 0xff && data[1] === 0xd8 && data[2] === 0xff) return "JPEG";
  return null;
}
