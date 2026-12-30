import { hmacSha256, randomToken, safeEqual } from "../crypto/tokens";

/**
 * 315 A page of the website inside Yallapp Business, signed in: the phone asks
 * with its own token for a ticket, and opens /api/in-app/open with it in a
 * header, never in an address (so it isn't in a history or a log, and no
 * other site's link can sign a browser in to somebody's account). A ticket is
 * for one device, one page and one minute, and opens once.
 */

const TICKET_SECONDS = 60;
export const TICKET_HEADER = "x-yallapp-ticket";
const UUID = "[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}";
const TICKET = new RegExp(`^yw1\\.(owner|team)\\.(${UUID})\\.(${UUID}|)\\.([A-Za-z0-9_-]{1,800})\\.(\\d{1,12})\\.([A-Za-z0-9_-]{16,40})\\.([A-Za-z0-9_-]{43})$`);

const keyOf = (signingSecret: string) => hmacSha256(signingSecret, "in-app-page");

export type InAppSide = "owner" | "team";

export interface Ticket {
  /** Whose phone: an owner's (or their team's) device, or one of Yallapp's own team. */
  side: InAppSide;
  deviceId: string;
  /** The app the page is about, on the owner's side. */
  appId: string | null;
  path: string;
  /** Used once: what is remembered. */
  id: string;
}

export function createTicket(t: Omit<Ticket, "id">, signingSecret: string, now: Date): string {
  const payload = `yw1.${t.side}.${t.deviceId.toLowerCase()}.${t.appId?.toLowerCase() ?? ""}.${Buffer.from(t.path).toString("base64url")}.${Math.floor(now.getTime() / 1000) + TICKET_SECONDS}.${randomToken(16)}`;
  return `${payload}.${hmacSha256(keyOf(signingSecret), payload)}`;
}

export function readTicket(value: string | null | undefined, signingSecret: string, now: Date): Ticket | null {
  const match = TICKET.exec(value ?? "");
  if (!match) return null;
  const [whole, side, deviceId, appId, path, expires, id, signature] = match as unknown as string[];
  if (!safeEqual(signature!, hmacSha256(keyOf(signingSecret), whole!.slice(0, -(signature!.length + 1)))) || Number(expires) * 1000 <= now.getTime()) return null;
  return { side: side as InAppSide, deviceId: deviceId!, appId: appId || null, path: Buffer.from(path!, "base64url").toString(), id: id! };
}
