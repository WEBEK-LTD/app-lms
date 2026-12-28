import { getAdminRole, SESSION_COOKIE } from "@/lib/auth/session";
import { getStore } from "@/lib/data";
import { trustedForwardedHost } from "@/lib/forwarded-host";
import { countryFromHeaders, placeFromHeaders } from "@/lib/geo";
import { ipFromHeaders, namesTheVisitor, noContent } from "@/lib/http";
import { isBot } from "@/lib/site-analytics/classify";
import { beaconSchema, recordBeacon } from "@/lib/site-analytics/record";
import { isCommunityRequest } from "@/proxy";

/**
 * 300 POST /api/visit: a page of ours says it was opened, left or clicked
 * (components/site-visits.tsx), for Admin › Analytics. Always answers 204,
 * whatever was sent: a page never waits for it nor shows it. Our own team
 * isn't counted, nor are the programs that say what they are.
 */
export const dynamic = "force-dynamic";

const MAX_BYTES = 16_000;
/** What one address may send a server in a minute: far more than a person, or an office, opens. */
const PER_MINUTE = 240;
const sent = new Map<string, number>();
let minute = 0;
/** Said once by each server: the numbers are then lower than the truth (deploy/apache-proxy.conf, X-Yallapp-Client-Ip). */
let warned = false;

function tooMany(ip: string, now: number): boolean {
  const current = Math.floor(now / 60_000);
  if (current !== minute) {
    minute = current;
    sent.clear();
  }
  const count = (sent.get(ip) ?? 0) + 1;
  sent.set(ip, count);
  return count > PER_MINUTE;
}

export async function POST(request: Request): Promise<Response> {
  try {
    const list = request.headers;
    // A page of another website can't add to our numbers.
    const site = list.get("sec-fetch-site");
    if (site && site !== "same-origin") return noContent();
    const userAgent = (list.get("user-agent") ?? "").slice(0, 600);
    const ip = ipFromHeaders(list);
    const now = new Date();
    const sharedIp = !namesTheVisitor(list);
    if (sharedIp && !warned) {
      warned = true;
      console.warn("[visit] our proxy sends no visitor's address (X-Yallapp-Client-Ip): people with the same browser and languages count as one.");
    }
    // The proxy's one address is everyone's: no limit on it.
    if (isBot(userAgent) || (!sharedIp && tooMany(ip, now.getTime()))) return noContent();
    const text = await request.text();
    if (text.length > MAX_BYTES) return noContent();
    let body: unknown;
    try {
      body = JSON.parse(text);
    } catch {
      return noContent();
    }
    const beacon = beaconSchema.safeParse(body);
    if (!beacon.success) return noContent();
    const signedIn = (list.get("cookie") ?? "").includes(`${SESSION_COOKIE}=`);
    // The team looks at the site all day: it would drown the visitors.
    if (signedIn && (await getAdminRole())) return noContent();
    const community = isCommunityRequest(list);
    await recordBeacon(
      await getStore(),
      beacon.data,
      {
        ip,
        sharedIp,
        userAgent,
        acceptLanguage: list.get("accept-language"),
        country: countryFromHeaders(list),
        ...placeFromHeaders(list),
        community,
        agency: !community && trustedForwardedHost(list) !== null,
        signedIn,
      },
      now,
    );
  } catch (error) {
    console.error("[visit] not counted:", error instanceof Error ? error.message : String(error));
  }
  return noContent();
}
