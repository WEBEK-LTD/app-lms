import { cookies } from "next/headers";
import { boutiqueCan, boutiquePanelContext, boutiquePanelStatement } from "@/lib/catalog/boutique-panel";
import { boutiqueStatementCsv, boutiqueStatementFilename, boutiqueStatementHeaders, partnerStatementWords } from "@/lib/catalog/boutique-statement-csv";
import { getStore } from "@/lib/data";
import { panelCookie, panelStaff } from "@/lib/market/panel";
import { monthBounds } from "@/lib/market/panel-pages";
import { PANEL_WORDS, panelLang } from "@/lib/market/panel-words";

const text = (body: string, status: number) => new Response(body, { status, headers: { "content-type": "text/plain; charset=utf-8" } });

/**
 * 289.12 GET /api/partner/{appId}/boutique-statement?month=2026-11&lang=ar:
 * a boutique's statement as its partner panel shows it, as a CSV file, for
 * its own staff signed in to the panel whose role sees the statement. The
 * boutique is the session's, never one asked for: another boutique's or
 * another app's statement can't be had here.
 */
export async function GET(request: Request, ctx: RouteContext<"/api/partner/[appId]/boutique-statement">): Promise<Response> {
  const { appId } = await ctx.params;
  const store = await getStore();
  const app = await store.getAppById(appId);
  if (!app || app.connector?.kind !== "catalog") return text("Not found.", 404);
  const staff = await panelStaff(store, app, (await cookies()).get(panelCookie(appId))?.value, new Date());
  const panel = staff ? await boutiquePanelContext(store, app, staff) : null;
  if (!staff || !panel) return text("Sign in again.", 401);
  if (!boutiqueCan(staff, "statement")) return text("Ask the boutique's owner for access.", 403);
  const url = new URL(request.url);
  const { from, to, month } = monthBounds(url.searchParams.get("month"), new Date());
  const statement = await boutiquePanelStatement(panel, from, to);
  const w = PANEL_WORDS[panelLang(url.searchParams.get("lang"), request.headers.get("accept-language"))];
  const about = { store: app.appName ?? "", boutique: panel.vendor.name, month, currency: panel.currency };
  return new Response(boutiqueStatementCsv(statement, about, partnerStatementWords(w)), { headers: boutiqueStatementHeaders(boutiqueStatementFilename(panel.vendor, month)) });
}
