import "server-only";
import { ImageResponse } from "next/og";
import { loadFonts } from "@/components/og-image";
import { agencyIconLook } from "./head";
import type { DashBrand } from "./words";

/** The letters the renderer's own fonts have; any other (an emoji, another script) would send it looking for a font on the web. */
const DRAWN = /^[0-9\p{Script=Latin}\p{Script=Arabic}]$/u;

/**
 * 297.4 An agency's icon as a PNG: the picture of the tab's SVG (head.ts
 * agencyTabIcon), for the browsers that ask for a file. A phone's home
 * screen rounds the corners itself, so there the colour fills the square.
 */
export async function agencyIconPng(brand: Pick<DashBrand, "name" | "colour">, size: number, corners: "round" | "square"): Promise<ArrayBuffer> {
  const { letter, fill, ink } = agencyIconLook(brand);
  const fonts = await loadFonts(["Bricolage Grotesque", "IBM Plex Sans Arabic"]);
  const drawn = new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: fill,
          borderRadius: corners === "round" ? Math.round((size * 11) / 48) : 0,
          color: ink,
          fontFamily: fonts ? '"Bricolage Grotesque", "IBM Plex Sans Arabic"' : undefined,
          fontSize: Math.round((size * 28) / 48),
          fontWeight: 800,
          lineHeight: 1,
        }}
      >
        {DRAWN.test(letter) ? letter : ""}
      </div>
    ),
    { width: size, height: size, fonts },
  );
  return drawn.arrayBuffer();
}
