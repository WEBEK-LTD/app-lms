import type { Metadata } from "next";
import Link from "next/link";
import { adminGrantYallaYearAction, adminReleaseYallaSiteAction, adminSuspendYallaCodeAction } from "@/app/actions/admin-yalla";
import { SubmitButton } from "@/components/form";
import { Badge, formatDate } from "@/components/ui";
import { ReadOnly } from "@/components/read-only";
import { can } from "@/lib/admin/permissions";
import { requireAdmin } from "@/lib/auth/session";
import { getStore } from "@/lib/data";
import { formatMoney } from "@/lib/billing/prices";
import { getPlans, platformSetting, yallappBilling } from "@/lib/settings/platform";
import { maskYallaCode, releaseAllowance } from "@/lib/yalla/codes";
import { planYallaDiscount, yallaPriceAsYallapp, yallaPricesOf } from "@/lib/yalla/prices";
import { YALLA_ITEM_NAMES, YALLA_ITEMS, YALLA_PRODUCTS } from "@/lib/yalla/types";
import { YallaPricesForm } from "./forms";

export const metadata: Metadata = { title: "Yalla LMS & theme" };

const DONE: Record<string, string> = {
  released: "The site was released. The client can activate the code on another site.",
  suspended: "The code is suspended: it answers as owning nothing until it's restored.",
  restored: "The code is restored.",
  granted: "A year was given. It's in the audit log.",
  invalid: "That client or item wasn't found. Nothing changed.",
};

/**
 * 238 Admin › Yalla LMS & theme: the yearly list prices (plans' discounts
 * are on Admin › Plans), and every account's own code with what it owns,
 * its site and its releases; the team releases a site, suspends a code or
 * gives a year (each logged).
 */
export default async function YallaAdminPage({ searchParams }: PageProps<"/admin/yalla">) {
  const { adminRole } = await requireAdmin();
  const query = await searchParams;
  const store = await getStore();
  const now = new Date();
  const [setting, billing, codes, plans] = await Promise.all([platformSetting(store, "yallaProducts", { fresh: true }), yallappBilling(store), store.listYallaCodes({ limit: 500 }), getPlans(store)]);
  const prices = yallaPricesOf(setting?.value);
  const rows = await Promise.all(
    codes.map(async (code) => {
      const [client, entitlements] = await Promise.all([store.getClientById(code.clientId), store.listYallaEntitlements({ clientId: code.clientId })]);
      const user = client ? await store.getUserById(client.userId) : null;
      return { code, client, user, entitlements };
    }),
  );
  const discounts = Object.entries(setting?.value?.discounts ?? {})
    .map(([plan, percent]) => ({ plan, name: plans[plan as keyof typeof plans]?.name ?? plan, percent: planYallaDiscount(setting?.value, plan) || Number(percent) || 0 }))
    .filter((d) => d.percent > 0);
  const edit = can(adminRole, "plans.edit");
  const manage = can(adminRole, "clients.edit");
  const done = typeof query.done === "string" ? DONE[query.done] : undefined;

  return (
    <>
      <div className="flex flex-col gap-1.5">
        <h1 className="m-0 text-[28px] font-extrabold">Yalla LMS &amp; theme</h1>
        <span className="text-[15px] text-muted">
          Our WordPress plugin and theme, sold a year at a time, with or without a Yallapp plan (Dashboard › Yalla LMS &amp; theme). Business includes both. Plan holders get their plan&apos;s discount (Admin › Plans); everyone else pays the list price.
        </span>
      </div>
      {done ? (
        <p role="status" className="m-0 rounded-xl bg-ivory px-4 py-3 text-sm font-semibold">
          {done}
        </p>
      ) : null}

      <ReadOnly when={!edit} what="change the prices">
        <section aria-labelledby="h-prices" className="flex flex-col gap-4 rounded-2xl border border-line bg-white p-5 sm:p-6">
          <div className="flex flex-col gap-1">
            <h2 id="h-prices" className="m-0 text-[19px] font-bold">
              Prices, a year
            </h2>
            <p className="m-0 text-[13px] text-muted">Clients outside Egypt see the dollars. Yallapp&apos;s gateway charges the pounds: the ones set here, else the dollars at the team&apos;s rate, as for add-ons.</p>
          </div>
          <YallaPricesForm
            prices={YALLA_ITEMS.map((item) => {
              const atRate = yallaPriceAsYallapp({ usdCents: prices[item].usdCents, egpCents: null }, 0, billing.egpPerUsd);
              return {
                item,
                name: YALLA_ITEM_NAMES[item],
                usd: String(prices[item].usdCents / 100),
                egp: prices[item].egpCents === null ? "" : String(prices[item].egpCents / 100),
                egpAtRate: atRate ? formatMoney({ cents: atRate.egpCents, currency: "EGP" }) : null,
              };
            })}
          />
          <p className="m-0 text-[13px] text-muted">
            Plan discounts now:{" "}
            {discounts.length ? discounts.map((d) => `${d.name} ${d.percent}%`).join(", ") : "none"}.{" "}
            <Link href="/admin/plans" className="font-semibold underline">
              Set them on Admin › Plans
            </Link>
          </p>
        </section>
      </ReadOnly>

      <section aria-labelledby="h-codes" className="flex flex-col gap-0 rounded-2xl border border-line bg-white">
        <div className="flex flex-col gap-1 border-b border-line-soft px-5 py-4">
          <h2 id="h-codes" className="m-0 text-[19px] font-bold">
            Codes ({codes.length})
          </h2>
          <p className="m-0 text-[13px] text-muted">Accounts that bought without an app get their own code; plan holders use their app&apos;s code, which counts their purchases too.</p>
        </div>
        {rows.length === 0 ? (
          <p className="m-0 p-5 text-[15px] text-muted">No codes yet.</p>
        ) : (
          <ul className="m-0 list-none p-0">
            {rows.map(({ code, client, user, entitlements }) => {
              const allowance = releaseAllowance(code, now);
              return (
                <li key={code.id} data-yalla-code-row={code.id} className="flex flex-wrap items-start gap-3 border-b border-line-soft px-5 py-4 last:border-b-0">
                  <div className="flex min-w-0 flex-[1_1_320px] flex-col gap-1">
                    <span className="flex flex-wrap items-center gap-2 text-[15px] font-bold">
                      <span dir="ltr" className="font-mono">
                        {maskYallaCode(code.codeLast4)}
                      </span>
                      {code.status === "suspended" ? <Badge tone="danger">Suspended</Badge> : <Badge tone="success">Active</Badge>}
                    </span>
                    <span className="text-[13px] text-muted">
                      {client ? (
                        <Link href={`/admin/clients/${client.id}`} className="underline">
                          {user?.name ?? "Client"} · {user?.email ?? ""}
                        </Link>
                      ) : (
                        "Account removed"
                      )}
                    </span>
                    <span className="text-[13px]">
                      {YALLA_PRODUCTS.map((p) => {
                        const e = entitlements.find((x) => x.product === p);
                        return e ? `${YALLA_ITEM_NAMES[p]} ${e.activeUntil > now ? "until" : "ended"} ${formatDate(e.activeUntil)}${e.renew ? "" : " (renewal off)"}${e.source === "grant" ? ` (given by ${e.grantedBy ?? "the team"})` : ""}` : null;
                      })
                        .filter(Boolean)
                        .join(" · ") || "Nothing bought"}
                    </span>
                    <span className="text-[13px] text-muted">
                      {code.siteUrl ? `Site: ${code.siteUrl} since ${formatDate(code.siteBoundAt ?? code.updatedAt)}` : "No site yet"} · {allowance.left} of 3 releases left in 30 days
                    </span>
                  </div>
                  {manage ? (
                    <div className="flex flex-wrap gap-2">
                      {code.siteUrl ? (
                        <form action={adminReleaseYallaSiteAction}>
                          <input type="hidden" name="code" value={code.id} />
                          <SubmitButton variant="secondary" className="h-9 px-3 text-sm">
                            Release site
                          </SubmitButton>
                        </form>
                      ) : null}
                      <form action={adminSuspendYallaCodeAction}>
                        <input type="hidden" name="code" value={code.id} />
                        <input type="hidden" name="suspend" value={code.status === "suspended" ? "0" : "1"} />
                        <SubmitButton variant={code.status === "suspended" ? "secondary" : "danger"} className="h-9 px-3 text-sm">
                          {code.status === "suspended" ? "Restore" : "Suspend"}
                        </SubmitButton>
                      </form>
                      <form action={adminGrantYallaYearAction} className="flex gap-2">
                        <input type="hidden" name="client" value={code.clientId} />
                        <label className="sr-only" htmlFor={`grant-${code.id}`}>
                          What to give
                        </label>
                        <select id={`grant-${code.id}`} name="item" className="h-9 rounded-[10px] border border-line-strong bg-white px-2 text-sm">
                          {YALLA_ITEMS.map((i) => (
                            <option key={i} value={i}>
                              {YALLA_ITEM_NAMES[i]}
                            </option>
                          ))}
                        </select>
                        <SubmitButton variant="secondary" className="h-9 px-3 text-sm">
                          Give a year
                        </SubmitButton>
                      </form>
                    </div>
                  ) : null}
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {manage ? (
        <section aria-labelledby="h-grant" className="flex flex-col gap-3 rounded-2xl border border-line bg-white p-5 sm:p-6">
          <h2 id="h-grant" className="m-0 text-[19px] font-bold">
            Give a year to an account
          </h2>
          <p className="m-0 text-[13px] text-muted">For an account without a code yet (it gets one when it has no app). Paste its client ID from Admin › Clients.</p>
          <form action={adminGrantYallaYearAction} className="flex flex-wrap items-end gap-2">
            <label className="flex flex-col gap-1 text-sm font-semibold">
              Client ID
              <input name="client" required className="h-10 w-[320px] max-w-full rounded-[10px] border border-line-strong px-3 font-mono text-sm" />
            </label>
            <label className="flex flex-col gap-1 text-sm font-semibold">
              What
              <select name="item" className="h-10 rounded-[10px] border border-line-strong bg-white px-2 text-sm">
                {YALLA_ITEMS.map((i) => (
                  <option key={i} value={i}>
                    {YALLA_ITEM_NAMES[i]}
                  </option>
                ))}
              </select>
            </label>
            <SubmitButton className="h-10 px-4">Give a year</SubmitButton>
          </form>
        </section>
      ) : null}
    </>
  );
}
