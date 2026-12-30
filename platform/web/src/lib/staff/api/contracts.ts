import { CONTRACT_ROW_STATES, contractRows } from "../../contracts/in-app";
import { invalid, iso, pageJson, paging, type OwnerResult } from "../../owner/http";
import { ok, type StaffContext } from "./http";

/** 315 `GET /staff/contracts`: every client with a contract, or a subscription and no contract yet, by what they did in Yallapp Business. */
export async function listContracts(ctx: StaffContext): Promise<OwnerResult> {
  const { store, now } = ctx.deps;
  const page = paging(ctx.req.query);
  const state = ctx.req.query.get("state");
  if (state && !(CONTRACT_ROW_STATES as readonly string[]).includes(state)) throw invalid({ state: "The request isn't valid." });
  const q = (ctx.req.query.get("q") ?? "").trim().toLowerCase().slice(0, 100);
  const all = (await contractRows(store, now)).filter((r) => !q || `${r.name} ${r.email} ${r.number ?? ""}`.toLowerCase().includes(q));
  const items = all.filter((r) => !state || r.state === state);
  return ok({
    ...pageJson(page, items.length),
    counts: Object.fromEntries(CONTRACT_ROW_STATES.map((s) => [s, all.filter((r) => r.state === s).length])),
    items: items.slice(page.offset, page.offset + page.perPage).map((r) => ({ state: r.state, client_id: r.clientId, contract_id: r.contractId, number: r.number, name: r.name, email: r.email, shown_at: iso(r.shownAt), due_at: iso(r.dueAt), signed_at: iso(r.signedAt) })),
  });
}
