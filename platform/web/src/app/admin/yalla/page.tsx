import type { Metadata } from "next";
import Link from "@/app/admin/link";
import { adminGrantYallaYearAction, adminIssueYallaCodeAction, adminReleaseYallaSiteAction, adminRevokeYallaCodeAction, adminSuspendYallaCodeAction } from "@/app/actions/admin-yalla";
import { SubmitButton } from "@/components/form";
import { Badge, formatDate } from "@/components/ui";
import { ReadOnly } from "@/components/read-only";
import { ConfirmSubmit } from "@/components/studio-market/confirm";
import { can } from "@/lib/admin/permissions";
import { requireAdmin } from "@/lib/auth/session";
import { isLifetimeEnd } from "@/lib/billing/periods";
import { getStore } from "@/lib/data";
import { effectivePlans } from "@/lib/entitlements";
import { formatMoney } from "@/lib/billing/prices";
import { plansInOrder, plansShown } from "@/lib/plans";
import { platformSetting, yallappBilling } from "@/lib/settings/platform";
import { catalogOf } from "@/lib/yalla/catalog";
import { hashYallaCode, maskYallaCode, releaseAllowance, sitesOfCode } from "@/lib/yalla/codes";
import { yallaPriceAsYallapp } from "@/lib/yalla/prices";
import { cleanYallaRule, ruleDiscount, yallaRuleOf } from "@/lib/yalla/rules";
import { COMES_WITH, YALLA_ITEM_NAMES, YALLA_ITEMS, YALLA_PRODUCTS, yallaItemName } from "@/lib/yalla/types";
import { YallaCatalogForm, YallaPricesForm, YallaRulesForm } from "./forms";
import { AdminTitle } from "@/app/admin/title";

export const metadata: Metadata = { title: "Yalla LMS & theme" };

const DONE: Record<string, string> = {
  released: "The site was released. The client can activate the code on another site.",
  suspended: "The code is suspended: it answers as owning nothing until it's restored.",
  restored: "The code is restored.",
  revoked: "The code is revoked for good: it answers as an unknown code. Issue the account a new one if it needs one.",
  revoked_code: "This account's code is revoked. Nothing changed.",
  issued: "A code was issued. The account's owner sees it on Plugins & themes. It's in the audit log.",
  kept: "The account already had a code: it was kept. Anything you gave is in the audit log.",
  granted: "It was given. It's in the audit log.",
  invalid: "That client, code or item wasn't found. Nothing changed.",
};

const PERIOD_WORD = { year: "a year", month: "a month", once: "once, for good" } as const;

/**
 * 238 Admin › Yalla LMS & theme: the prices, and every account's own code
 * with what it owns, its site and its releases. 251 Each item's period, the
 * bundle and the sites per code, the per-plan rule table (included, a
 * discount or none, for each product and the bundle), and the licences:
 * search, issue a code by hand, suspend, restore or revoke one, its sites
 * (each released on its own), and what it downloaded last.
 */
export default async function YallaAdminPage({ searchParams }: PageProps<"/admin/yalla">) {
  const { adminRole } = await requireAdmin();
  const query = await searchParams;
  const store = await getStore();
  const now = new Date();
  const [setting, billing, codes, plans, edits, releases] = await Promise.all([
    platformSetting(store, "yallaProducts", { fresh: true }),
    yallappBilling(store),
    store.listYallaCodes({ limit: 1000 }),
    effectivePlans(store),
    platformSetting(store, "plans", { fresh: true }),
    store.listReleases(),
  ]);
  const catalog = catalogOf(setting?.value, releases);
  const q = typeof query.q === "string" ? query.q.trim().slice(0, 120) : "";
  const byHash = q && /^YLMS-/i.test(q) ? await store.getYallaCodeByHash(hashYallaCode(q)) : null;
  const all = await Promise.all(
    codes.map(async (code) => {
      const [client, entitlements, sites, downloads] = await Promise.all([store.getClientById(code.clientId), store.listYallaEntitlements({ clientId: code.clientId }), store.listYallaCodeSites(code.id), store.listYallaDownloads({ clientId: code.clientId, limit: 1 })]);
      const user = client ? await store.getUserById(client.userId) : null;
      return { code, client, user, entitlements, sites: sitesOfCode(sites), lastDownload: downloads[0] ?? null };
    }),
  );
  const needle = q.toLowerCase();
  const rows = q
    ? all.filter(({ code, user, client }) => code.id === byHash?.id || code.codeLast4.toLowerCase() === needle.replace(/^ylms-[•.\-\s]*/i, "") || code.clientId === q || (user && (user.email.toLowerCase().includes(needle) || user.name.toLowerCase().includes(needle))) || client?.id === q)
    : all.slice(0, 200);
  const rulePlans = [...plansInOrder(plansShown("regular", edits?.value), plans), ...plansInOrder(plansShown("studio", edits?.value), plans)];
  const ruleRows = rulePlans.map((plan) => ({
    plan,
    name: plans[plan].name,
    // 321 Rows saved before the products that come with others are saved still.
    saved: YALLA_ITEMS.every((item) => (item !== "bundle" && COMES_WITH[item] !== undefined) || cleanYallaRule(setting?.value?.rules?.[plan]?.[item]) !== null),
    cells: YALLA_ITEMS.map((item) => {
      const rule = yallaRuleOf(setting?.value, plans, plan, item);
      return { item, kind: rule.kind, percent: ruleDiscount(rule) };
    }),
  }));
  const edit = can(adminRole, "plans.edit");
  const manage = can(adminRole, "clients.edit");
  const done = typeof query.done === "string" ? DONE[query.done] : undefined;
  const itemName = (item: (typeof YALLA_ITEMS)[number]) => yallaItemName(item, catalog.bundle);

  return (
    <>
      <div className="flex flex-col gap-1.5">
        <AdminTitle>Yalla LMS &amp; theme</AdminTitle>
        <span className="text-[15px] text-muted">
          Our WordPress plugins (Yalla LMS, Yalla Exams) and theme, sold with or without a Yallapp plan (Dashboard › Plugins & themes). What each plan includes or takes off is in the rule table below; everyone else pays the list price.
        </span>
      </div>
      {done ? (
        <p role="status" className="m-0 rounded-xl bg-ivory px-4 py-3 text-sm font-semibold">
          {done}
        </p>
      ) : null}

      <ReadOnly when={!edit} what="change the prices, the bundle or the rules">
        <section aria-labelledby="h-prices" className="flex flex-col gap-4 rounded-2xl border border-line bg-white p-5 sm:p-6">
          <div className="flex flex-col gap-1">
            <h2 id="h-prices" className="m-0 text-[19px] font-bold">
              Prices and periods
            </h2>
            <p className="m-0 text-[13px] text-muted">
              Clients see the dollars and are charged them by card (Stripe) or PayPal. The pounds are what Kashier or Fawaterk charge: the ones set here, else the dollars at the team&apos;s rate, as for add-ons. A month adds a month from the end; once is for good, with no renewal or reminder. Yalla Exams is sold once it has a published release
              {catalog.latest.yalla_exams ? ` (now ${catalog.latest.yalla_exams.version})` : " (none yet)"}. Yalla Seasons comes with each of the others, and Yalla Editor with the theme: give one a price to sell it on its own too (once it has a release), or leave it empty. Yalla Store and the templates are sold once they have a price and a release.
            </p>
          </div>
          <YallaPricesForm
            prices={YALLA_ITEMS.map((item) => {
              const atRate = yallaPriceAsYallapp({ usdCents: catalog.prices[item].usdCents, egpCents: null }, 0, billing.egpPerUsd);
              return {
                item,
                name: itemName(item),
                usd: catalog.prices[item].usdCents ? String(catalog.prices[item].usdCents / 100) : "",
                egp: catalog.prices[item].egpCents === null ? "" : String(catalog.prices[item].egpCents! / 100),
                billing: catalog.billing[item],
                egpAtRate: atRate && catalog.prices[item].usdCents ? formatMoney({ cents: atRate.egpCents, currency: "EGP" }) : null,
              };
            })}
          />
        </section>

        <section aria-labelledby="h-catalog" className="flex flex-col gap-4 rounded-2xl border border-line bg-white p-5 sm:p-6">
          <div className="flex flex-col gap-1">
            <h2 id="h-catalog" className="m-0 text-[19px] font-bold">
              Bundle and sites
            </h2>
            <p className="m-0 text-[13px] text-muted">A bundle code covers each product it gives. Sites per code: how many WordPress sites one code may use a product on (1 is one website for everything). An app&apos;s code stays on its app&apos;s website.</p>
          </div>
          <YallaCatalogForm products={YALLA_PRODUCTS.map((p) => ({ id: p, name: YALLA_ITEM_NAMES[p] }))} bundle={catalog.bundle} sites={catalog.sites} />
        </section>

        <section id="rules" aria-labelledby="h-rules" className="flex flex-col gap-4 rounded-2xl border border-line bg-white p-5 sm:p-6">
          <div className="flex flex-col gap-1">
            <h2 id="h-rules" className="m-0 text-[19px] font-bold">
              What each plan gives
            </h2>
            <p className="m-0 text-[13px] text-muted">
              For each plan and item: included (free, nothing to buy), a discount (1–40% off while the plan is active) or none. An included bundle includes each of its products. Until a plan is saved here it follows its features and its discount, as before. Saving
              also sets the plans&apos; Yalla features, which their sites read at their next licence check.
            </p>
          </div>
          <YallaRulesForm items={YALLA_ITEMS.map((i) => ({ id: i, name: i === "bundle" ? "Bundle" : YALLA_ITEM_NAMES[i] }))} rows={ruleRows} />
        </section>
      </ReadOnly>

      <section aria-labelledby="h-codes" className="flex flex-col gap-0 rounded-2xl border border-line bg-white">
        <div className="flex flex-col gap-3 border-b border-line-soft px-5 py-4">
          <h2 id="h-codes" className="m-0 text-[19px] font-bold">
            Licences ({q ? `${rows.length} of ${codes.length}` : codes.length})
          </h2>
          <p className="m-0 text-[13px] text-muted">Accounts&apos; own codes. Plan holders also use their app&apos;s code (its licence key renamed), which counts their purchases too: see the client&apos;s licence.</p>
          <form method="get" action="/admin/yalla" role="search" className="flex flex-wrap items-end gap-2">
            <label className="flex flex-col gap-1 text-sm font-semibold">
              Search
              <input name="q" defaultValue={q} placeholder="Email, name, client ID, code or its last 4" maxLength={120} className="h-10 w-[340px] max-w-full rounded-[10px] border border-line-strong px-3 text-sm" />
            </label>
            <SubmitButton variant="secondary" className="h-10 px-4 text-sm">
              Search
            </SubmitButton>
            {q ? (
              <Link href="/admin/yalla" className="h-10 content-center px-2 text-sm font-semibold underline">
                Clear
              </Link>
            ) : null}
          </form>
        </div>
        {rows.length === 0 ? (
          <p className="m-0 p-5 text-[15px] text-muted">{q ? "No code matches." : "No codes yet."}</p>
        ) : (
          <ul className="m-0 list-none p-0">
            {rows.map(({ code, client, user, entitlements, sites, lastDownload }) => {
              const allowance = releaseAllowance(code, now);
              return (
                <li key={code.id} data-yalla-code-row={code.id} className="flex flex-wrap items-start gap-3 border-b border-line-soft px-5 py-4 last:border-b-0">
                  <div className="flex min-w-0 flex-[1_1_320px] flex-col gap-1">
                    <span className="flex flex-wrap items-center gap-2 text-[15px] font-bold">
                      <span dir="ltr" className="font-mono">
                        {maskYallaCode(code.codeLast4)}
                      </span>
                      {code.status === "revoked" ? <Badge tone="danger">Revoked</Badge> : code.status === "suspended" ? <Badge tone="danger">Suspended</Badge> : <Badge tone="success">Active</Badge>}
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
                        if (!e) return null;
                        const end = isLifetimeEnd(e.activeUntil) ? "for good" : `${e.activeUntil > now ? "until" : "ended"} ${formatDate(e.activeUntil)}`;
                        return `${YALLA_ITEM_NAMES[p]} ${end}${e.renew || isLifetimeEnd(e.activeUntil) ? "" : " (renewal off)"}${e.source === "grant" ? ` (given by ${e.grantedBy ?? "the team"})` : ""}`;
                      })
                        .filter(Boolean)
                        .join(" · ") || "Nothing bought"}
                    </span>
                    {sites.length ? (
                      <ul className="m-0 flex list-none flex-col gap-1 p-0" aria-label="Sites">
                        {sites.map((s) => (
                          <li key={s.siteUrl} data-yalla-admin-site={s.siteUrl} className="flex flex-wrap items-center gap-2 text-[13px]">
                            <span>
                              Site: <bdi dir="ltr">{s.siteUrl}</bdi> since {formatDate(s.boundAt)} ({s.products.map((p) => YALLA_ITEM_NAMES[p]).join(", ")})
                            </span>
                            {manage ? (
                              <form action={adminReleaseYallaSiteAction}>
                                <input type="hidden" name="code" value={code.id} />
                                <input type="hidden" name="site" value={s.siteUrl} />
                                <SubmitButton variant="secondary" className="h-8 px-2.5 text-[13px]">
                                  Release site
                                </SubmitButton>
                              </form>
                            ) : null}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <span className="text-[13px] text-muted">No site yet</span>
                    )}
                    <span className="text-[13px] text-muted">
                      {allowance.left} of 3 releases left in 30 days
                      {lastDownload ? ` · last download: ${YALLA_ITEM_NAMES[lastDownload.product]} ${lastDownload.version} on ${formatDate(lastDownload.createdAt)}` : ""}
                    </span>
                  </div>
                  {manage && code.status !== "revoked" ? (
                    <div className="flex flex-wrap gap-2">
                      <form action={adminSuspendYallaCodeAction}>
                        <input type="hidden" name="code" value={code.id} />
                        <input type="hidden" name="suspend" value={code.status === "suspended" ? "0" : "1"} />
                        <SubmitButton variant={code.status === "suspended" ? "secondary" : "danger"} className="h-9 px-3 text-sm">
                          {code.status === "suspended" ? "Restore" : "Suspend"}
                        </SubmitButton>
                      </form>
                      <form action={adminRevokeYallaCodeAction}>
                        <input type="hidden" name="code" value={code.id} />
                        <input type="hidden" name="confirm" value="revoke" />
                        <ConfirmSubmit className="h-9 cursor-pointer rounded-[10px] border border-danger bg-white px-3 text-sm font-semibold text-danger" confirm={`Revoke the code ending ${code.codeLast4} for good? Its sites stop at their next check.`}>
                          Revoke
                        </ConfirmSubmit>
                      </form>
                      <form action={adminGrantYallaYearAction} className="flex gap-2">
                        <input type="hidden" name="client" value={code.clientId} />
                        <label className="sr-only" htmlFor={`grant-${code.id}`}>
                          What to give
                        </label>
                        <select id={`grant-${code.id}`} name="item" className="h-9 rounded-[10px] border border-line-strong bg-white px-2 text-sm">
                          {YALLA_ITEMS.map((i) => (
                            <option key={i} value={i}>
                              {itemName(i)} ({PERIOD_WORD[catalog.billing[i]]})
                            </option>
                          ))}
                        </select>
                        <SubmitButton variant="secondary" className="h-9 px-3 text-sm">
                          Give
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
        <section aria-labelledby="h-issue" className="flex flex-col gap-3 rounded-2xl border border-line bg-white p-5 sm:p-6">
          <h2 id="h-issue" className="m-0 text-[19px] font-bold">
            Issue a code by hand
          </h2>
          <p className="m-0 text-[13px] text-muted">An account&apos;s own code, by its client ID (Admin › Clients) or its email; give it something at once if you like. An account that has a code keeps it.</p>
          <form action={adminIssueYallaCodeAction} className="flex flex-wrap items-end gap-2">
            <label className="flex flex-col gap-1 text-sm font-semibold">
              Client ID or email
              <input name="client" required maxLength={254} className="h-10 w-[320px] max-w-full rounded-[10px] border border-line-strong px-3 font-mono text-sm" />
            </label>
            <label className="flex flex-col gap-1 text-sm font-semibold">
              Give
              <select name="item" className="h-10 rounded-[10px] border border-line-strong bg-white px-2 text-sm">
                <option value="">Nothing yet</option>
                {YALLA_ITEMS.map((i) => (
                  <option key={i} value={i}>
                    {itemName(i)} ({PERIOD_WORD[catalog.billing[i]]})
                  </option>
                ))}
              </select>
            </label>
            <SubmitButton className="h-10 px-4">Issue the code</SubmitButton>
          </form>
        </section>
      ) : null}
    </>
  );
}
