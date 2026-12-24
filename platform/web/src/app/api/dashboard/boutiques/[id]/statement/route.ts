import { NextResponse } from "next/server";
import { contextCan, getClientContext, mayUseDashboard } from "@/lib/auth/session";
import { boutiqueStatementCsv, boutiqueStatementFilename, boutiqueStatementHeaders, ownerStatementWords } from "@/lib/catalog/boutique-statement-csv";
import { getBoutique, loadBoutiqueStatement } from "@/lib/catalog/boutiques";
import { catalogSettings } from "@/lib/catalog/settings";
import { getStore } from "@/lib/data";
import { dashboardText } from "@/lib/dashboard-lang";
import { appUrl } from "@/lib/env";
import { monthBounds } from "@/lib/market/panel-pages";

const text = (body: string, status: number) => new Response(body, { status, headers: { "content-type": "text/plain; charset=utf-8" } });

/**
 * 289.12 GET /api/dashboard/boutiques/{id}/statement?month=2026-11: the
 * statement Store › Boutiques shows for one of the current app's boutiques,
 * as a CSV file in the dashboard's language, for those of the client's team
 * given the catalog (as the page). Another app's boutique is "not found".
 */
export async function GET(request: Request, ctx: RouteContext<"/api/dashboard/boutiques/[id]/statement">): Promise<Response> {
  const context = await getClientContext();
  if (!context) return NextResponse.redirect(new URL("/sign-in", appUrl()), 303);
  if (!mayUseDashboard(context)) return NextResponse.redirect(new URL("/pending", appUrl()), 303);
  if (!contextCan(context, "catalog")) return text("Ask the owner for access.", 403);
  const app = context.app;
  if (!app || app.connector?.kind !== "catalog") return text("Not found.", 404);
  const store = await getStore();
  const boutique = await getBoutique(store, app.id, Number((await ctx.params).id));
  if (!boutique) return text("Not found.", 404);
  const { from, to, month } = monthBounds(new URL(request.url).searchParams.get("month"), new Date());
  const statement = await loadBoutiqueStatement(store, app.id, boutique.id, from, to);
  const about = { store: app.appName ?? "", boutique: boutique.name, month, currency: catalogSettings(app).currency };
  return new Response(boutiqueStatementCsv(statement, about, ownerStatementWords((await dashboardText()).t)), { headers: boutiqueStatementHeaders(boutiqueStatementFilename(boutique, month)) });
}
