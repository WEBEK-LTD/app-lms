import { isLang } from "@/i18n/config";
import { adminCan } from "@/lib/auth/session";
import { cardPath, textIn } from "@/lib/cards/lang";
import { cardAt } from "@/lib/cards/rules";
import { cardImageBytes } from "@/lib/cards/store";
import { buildVcard, vcardFileName, vcardPhotoType } from "@/lib/cards/vcard";
import { appUrl } from "@/lib/env";
import { shownCards, visitorCardLang } from "@/site/card/load";

/**
 * 290 "Save contact": the card as a vCard file, in the language of the page
 * it was saved from (?lang=), else the visitor's. An old address of the card
 * moves to its new one; a hidden card's file is the team's only. The photo
 * goes in when it's a JPEG or PNG of the site up to 1 MB (uploads are made
 * small before they're sent: the admin's card editor).
 */
export const dynamic = "force-dynamic";

const PHOTO_MAX_BYTES = 1_000_000;

function notFound(): Response {
  return new Response("Not found", { status: 404, headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } });
}

export async function GET(request: Request, { params }: RouteContext<"/card/[slug]/contact.vcf">): Promise<Response> {
  const { slug } = await params;
  const url = new URL(request.url);
  const asked = url.searchParams.get("lang");
  // Read fresh: a card just saved in the admin is in its contact file at once.
  const found = cardAt(await shownCards(true), slug);
  if (!found) return notFound();
  if (found.moved) {
    return new Response(null, { status: 308, headers: { Location: `${cardPath(null, found.card.slug)}/contact.vcf${url.search}`, "Cache-Control": "no-store" } });
  }
  const card = found.card;
  if (!card.published && !(await adminCan("view"))) return notFound();

  const lang = isLang(asked) ? asked : await visitorCardLang();
  const bytes = await cardImageBytes(card.photo, PHOTO_MAX_BYTES);
  const type = bytes ? vcardPhotoType(bytes) : null;
  const body = buildVcard({
    kind: card.kind,
    name: textIn(lang, card.name),
    title: textIn(lang, card.title),
    phone: card.phone,
    whatsapp: card.whatsapp,
    email: card.email,
    website: card.website,
    cardUrl: `${appUrl()}${cardPath(null, card.slug)}`,
    location: textIn(lang, card.location),
    note: textIn(lang, card.bio),
    socials: card.socials,
    photo: bytes && type ? { data: bytes, type } : null,
  });
  return new Response(body, {
    headers: {
      "Content-Type": "text/vcard; charset=utf-8",
      "Content-Disposition": `attachment; filename="${vcardFileName(card.slug)}"`,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
      "X-Robots-Tag": "noindex",
    },
  });
}
