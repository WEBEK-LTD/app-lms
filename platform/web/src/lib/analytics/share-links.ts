import type { App } from "../data/types";
import { siteLinkBase, yallappLinkBase } from "../links/table";
import { encodeQr, qrSvgPath } from "../qr";

/** 86.2 A campaign name as links carry it (`utm_campaign`), the same rule the app and the contract keep. */
export const CAMPAIGN_NAME = /^[a-z0-9][a-z0-9._-]{0,39}$/;

/**
 * The app's link to share (its home page, on the website's own links for a
 * WordPress app), with the campaign; the QR code's says it came from one.
 */
export function shareLinks(app: Pick<App, "id" | "backend" | "siteUrl">, platformUrl: string, campaign: string | null): { link: string; qr: string } {
  const base = (app.backend === "wordpress" ? siteLinkBase(app.siteUrl) : null) ?? yallappLinkBase(platformUrl, app.id);
  const home = `${base}/page/home`;
  const query = (params: Record<string, string>) => `${home}?${new URLSearchParams(params)}`;
  return {
    link: campaign ? query({ utm_campaign: campaign }) : home,
    qr: query({ utm_medium: "qr", ...(campaign ? { utm_campaign: campaign } : {}) }),
  };
}

/** The link's QR code as an SVG drawing. */
export function qrSvg(value: string): string {
  const { path, side } = qrSvgPath(encodeQr(value));
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 ${side} ${side}" shape-rendering="crispEdges"><rect width="${side}" height="${side}" fill="#FFFFFF"/><path d="${path}" fill="#0E0D24"/></svg>`;
}
