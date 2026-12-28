"use client";

import { fontsOfPage, useStudioFonts } from "@/components/studio/fonts";
import { PageThumb } from "@/components/studio-market/phone";
import type { CoverView } from "@/lib/studio-market/catalog";
import { STUDIO_COLORS as C } from "./editor/shared";

/**
 * 103R.3 A project's home page, drawn small in a phone: on its card in
 * Studio's home (`card`, the top of the phone) and on its overview (`whole`).
 * 299.20 As the market draws a template's (components/studio-market/phone.tsx,
 * inside its `MarketPhones`): for someone signed in, in the design's own font,
 * with entries of its kind of app in its lists.
 */
export function ProjectPhone({ home, size }: { home: CoverView | null; size: "card" | "whole" }) {
  useStudioFonts(home ? fontsOfPage(home.page.body, home.look.font) : []);
  const frame = size === "card" ? { width: 120, height: 170, pad: 6, radius: 18, inner: 13 } : { width: 150, height: 220, pad: 7, radius: 24, inner: 18 };
  const screenWidth = frame.width - frame.pad * 2;
  const screenHeight = frame.height - frame.pad * (size === "card" ? 1 : 2);
  const corners = size === "card" ? `${frame.inner}px ${frame.inner}px 0 0` : `${frame.inner}px`;
  return (
    <div
      aria-hidden="true"
      className="flex-none"
      style={{
        width: frame.width,
        height: frame.height,
        boxSizing: "border-box",
        // 132.70 The phone's frame stays dark in both themes.
        background: C.bar,
        padding: size === "card" ? `${frame.pad}px ${frame.pad}px 0` : frame.pad,
        borderRadius: size === "card" ? `${frame.radius}px ${frame.radius}px 0 0` : frame.radius,
      }}
    >
      <div
        style={{
          width: screenWidth,
          height: screenHeight,
          overflow: "hidden",
          position: "relative",
          background: "#FBF8F2",
          borderRadius: corners,
          // A bar that blurs what is behind it draws over rounded corners; a clip holds it.
          clipPath: `inset(0 round ${corners})`,
        }}
      >
        {/* As tall as a phone's screen, so what is pinned to its foot stays there, below what this frame shows. */}
        {home ? <PageThumb view={home} width={screenWidth} height={Math.round((screenWidth * 2340) / 1080)} /> : null}
      </div>
    </div>
  );
}
