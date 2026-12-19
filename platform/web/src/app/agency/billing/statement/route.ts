import { NextResponse } from "next/server";
import { agencyRunBy } from "@/lib/agencies/access";
import { ledgerCsv } from "@/lib/agencies/statement";
import { getCurrentUser } from "@/lib/auth/session";
import { getStore } from "@/lib/data";
import { appUrl } from "@/lib/env";

/** 92.5 The agency's statement as a CSV file, for the people who run it. */
export async function GET(): Promise<Response> {
  const user = await getCurrentUser();
  const store = await getStore();
  const run = user ? await agencyRunBy(store, user) : null;
  if (!run) return NextResponse.redirect(new URL(user ? "/dashboard" : "/sign-in", appUrl()), 303);
  const csv = ledgerCsv(await store.listAgencyLedger(run.agency.id, 10_000));
  return new Response(csv, {
    headers: {
      "content-type": "text/csv; charset=utf-8",
      "content-disposition": `attachment; filename="yallapp-agency-statement-${new Date().toISOString().slice(0, 10)}.csv"`,
      "cache-control": "no-store",
    },
  });
}
