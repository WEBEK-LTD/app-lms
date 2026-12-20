import "server-only";
import { ImageResponse } from "next/og";
import { loadFonts, ogImage, OG_SIZE, Text } from "@/components/og-image";
import type { Lang } from "@/i18n/config";
import { cardPath, textIn } from "@/lib/cards/lang";
import { cardAt } from "@/lib/cards/rules";
import { cardImageBytes } from "@/lib/cards/store";
import { vcardPhotoType } from "@/lib/cards/vcard";
import { shownCards } from "./load";
import { CARD_WORDS } from "./text";

/**
 * 290 The share images of the cards' pages, what WhatsApp shows when a card's
 * link is sent: /card's with its welcome, and a card's with its photo, name
 * and title on the night, in the page's language (Arabic right to left, as
 * the site's other share images: components/og-image.tsx).
 */

const MIDNIGHT = "#0E0D24";
const IVORY = "#F4EFE6";
const EMBER = "#FF5A1F";
const NIGHT_TEXT = "#C9C6DC";
const NIGHT_2 = "#24223F";

/** The share image of /card. */
export function cardHubOgImage(lang: Lang) {
  const w = CARD_WORDS[lang];
  return ogImage({ eyebrow: w.hubEyebrow, title: w.hubTitle, text: w.hubLine, lang });
}

/** A card's photo as a data address the image renderer can draw (JPEG or PNG of the site, up to 2 MB), or null. */
async function photoData(src: string | null): Promise<string | null> {
  const bytes = await cardImageBytes(src, 2_000_000);
  const type = bytes ? vcardPhotoType(bytes) : null;
  return bytes && type ? `data:image/${type.toLowerCase()};base64,${Buffer.from(bytes).toString("base64")}` : null;
}

/** The share image of /card/{slug}; a card that isn't shown gets /card's. */
export async function cardOgImage(lang: Lang, slug: string) {
  const found = cardAt(await shownCards(true), slug);
  if (!found || !found.card.published) return cardHubOgImage(lang);
  const card = found.card;
  const rtl = lang === "ar";
  const name = textIn(lang, card.name);
  const title = textIn(lang, card.title);
  const [fonts, photo] = await Promise.all([loadFonts(rtl ? ["IBM Plex Sans Arabic", "Bricolage Grotesque"] : ["Bricolage Grotesque"]), photoData(card.photo)]);
  const latin = fonts ? "Bricolage Grotesque" : undefined;
  const family = fonts ? (rtl ? '"IBM Plex Sans Arabic", "Bricolage Grotesque"' : "Bricolage Grotesque") : undefined;
  const side = 280;
  const round = card.kind === "company" ? 72 : side / 2;
  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0] ?? "")
    .join("")
    .toUpperCase();
  const clippedTitle = title.length > 110 ? `${title.slice(0, 107).replace(/\s+\S*$/, "")}…` : title;
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: MIDNIGHT,
          color: IVORY,
          padding: "60px 72px",
          fontFamily: family,
          fontWeight: 500,
        }}
      >
        {/* The wordmark reads "yallapp." in every language; in Arabic it sits on the right. */}
        <div style={{ display: "flex", alignSelf: rtl ? "flex-end" : "flex-start", alignItems: "baseline", fontSize: 44, fontWeight: 800, letterSpacing: -1, fontFamily: latin }}>
          <span>yallapp</span>
          <span style={{ color: EMBER }}>.</span>
        </div>
        <div style={{ display: "flex", flexDirection: rtl ? "row-reverse" : "row", alignItems: "center", gap: 56 }}>
          <div
            style={{
              display: "flex",
              flexShrink: 0,
              width: side,
              height: side,
              borderRadius: round,
              overflow: "hidden",
              background: NIGHT_2,
              alignItems: "center",
              justifyContent: "center",
              border: `6px solid ${NIGHT_2}`,
            }}
          >
            {photo ? (
              // eslint-disable-next-line @next/next/no-img-element -- the image renderer draws plain <img>
              <img src={photo} alt="" width={side - 12} height={side - 12} style={{ width: side - 12, height: side - 12, objectFit: "cover", borderRadius: round - 6 }} />
            ) : (
              <span style={{ display: "flex", fontSize: 104, fontWeight: 800, color: IVORY, fontFamily: latin }}>{initials}</span>
            )}
          </div>
          <div style={{ display: "flex", flexDirection: "column", alignItems: rtl ? "flex-end" : "flex-start", gap: 18, flex: 1, minWidth: 0 }}>
            <Text
              value={name}
              rtl={rtl}
              style={{ fontSize: name.length <= 18 ? 80 : name.length <= 30 ? 64 : 52, lineHeight: rtl ? 1.3 : 1.05, fontWeight: 800, letterSpacing: rtl ? 0 : -1.5 }}
            />
            {clippedTitle ? <Text value={clippedTitle} rtl={rtl} style={{ fontSize: 32, lineHeight: 1.4, color: NIGHT_TEXT }} /> : null}
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: rtl ? "row-reverse" : "row", alignItems: "center", gap: 12, fontSize: 24, color: NIGHT_TEXT, fontFamily: latin }}>
          <div style={{ display: "flex", width: 14, height: 14, borderRadius: 7, background: EMBER }} />
          <span style={{ color: IVORY }}>{`yallapp.com.tr${cardPath(null, card.slug)}`}</span>
        </div>
      </div>
    ),
    { ...OG_SIZE, fonts },
  );
}
