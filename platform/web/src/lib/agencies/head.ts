import type { Metadata } from "next";
import { fromHex, isDark } from "../brand-colour";
import type { DashBrand } from "./words";

/** The tab's icon of a white-labelled agency: its first letter on its colour. Its logo is as wide as its words, and a tab's icon is a square. */
export function agencyTabIcon({ name, colour }: Pick<DashBrand, "name" | "colour">): string {
  const letter = ([...name.trim()][0] ?? "").toLocaleUpperCase("en").replace(/[<>&]/g, "");
  const fill = fromHex(colour) ? colour : "#5B3FD6";
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><rect width="48" height="48" rx="11" fill="${fill}"/>` +
    `<text x="24" y="25" fill="${isDark(fill) ? "#ffffff" : "#0e0d24"}" font-family="system-ui,sans-serif" font-size="28" font-weight="800" text-anchor="middle" dominant-baseline="central">${letter}</text></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

/**
 * 92.14 What a client's page says of itself to the browser: for a
 * white-labelled agency's client its agency's name and icon, and nothing of
 * our website (its description, its link preview, the app it installs as).
 * Everyone else's page says the website's own (app/layout.tsx).
 */
export function brandHead({ brand }: { brand: Pick<DashBrand, "name" | "colour"> | null }): Metadata {
  if (!brand) return {};
  return {
    applicationName: brand.name,
    description: null,
    openGraph: null,
    twitter: null,
    manifest: null,
    icons: { icon: [{ url: agencyTabIcon(brand), type: "image/svg+xml", sizes: "any" }] },
  };
}
