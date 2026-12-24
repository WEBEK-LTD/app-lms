import type { Metadata } from "next";
import Link from "@/app/admin/link";
import { notFound } from "next/navigation";
import { adjustAgencyBalanceAction, endAgencyAction, moveClientToAgencyAction, recordAgencyTopUpAction, removeClientFromAgencyAction, saveAgencyAction } from "@/app/actions/admin-agencies";
import { AdminTitle } from "@/app/admin/title";
import { DefaultSelect } from "@/components/default-select";
import { SubmitButton } from "@/components/form";
import { ReadOnly } from "@/components/read-only";
import { Badge } from "@/components/ui";
import { can } from "@/lib/admin/permissions";
import { agencyBalance, BALANCE_CURRENCY } from "@/lib/agencies/billing";
import { agencyOverview } from "@/lib/agencies/service";
import { formatAmount } from "@/lib/billing/prices";
import { agencyDiscountBp, loadAgencyTiers, percentOf, tierOf } from "@/lib/agencies/tiers";
import { requireAdmin } from "@/lib/auth/session";
import { getStore } from "@/lib/data";
import { ACCOUNT_STATE_LABEL } from "@/lib/license/status";
import { agencyProxyConf } from "@/lib/agencies/proxy-conf";
import { agencyAddressDomain } from "@/lib/env";

export const metadata: Metadata = { title: "Agency" };
export const dynamic = "force-dynamic";

const ERRORS: Record<string, string> = {
  name: "Enter the agency's name.",
  discount: "Enter the discount as a percentage from 0 to 90, or leave it empty for the tier's.",
  "no-account": "There's no client account with this email.",
  "is-agency": "This account is an agency itself.",
  own_account: "This is the agency's own account.",
  ended: "This agency ended: it takes no clients.",
  not_found: "That account isn't one of this agency's clients.",
  confirm: "Type the agency's name exactly to end it.",
  topup: "Enter the amount transferred, from EGP 1,000.",
  reference: "Enter the transfer's reference.",
  adjust: "Enter the change as an amount, with a minus to take off (for example -250).",
  reason: "Write the reason the agency will read.",
  below: "That would take the balance below zero.",
};

const LEDGER_KIND: Record<string, string> = { topup: "Top-up", charge: "Plan paid", refund: "Money back", adjust: "Correction" };

const DATE: Intl.DateTimeFormatOptions = { day: "numeric", month: "short", year: "numeric" };

/**
 * 92.2 Admin › Agencies › an agency: its name, tier, own discount, status and
 * "don't contact its clients"; its clients and their apps; moving an account
 * under it or out of it; ending it.
 */
export default async function AgencyAdminPage({ params, searchParams }: PageProps<"/admin/agencies/[id]">) {
  const { adminRole } = await requireAdmin();
  const editable = can(adminRole, "agencies.manage");
  const readyBase = agencyAddressDomain();
  const { id } = await params;
  const query = await searchParams;
  const one = (name: string) => (typeof query[name] === "string" ? (query[name] as string) : "");
  const store = await getStore();
  const agency = await store.getAgency(id);
  if (!agency) notFound();
  const now = new Date();
  const [tiers, overview, account, balance, ledger] = await Promise.all([
    loadAgencyTiers(store),
    agencyOverview(store, agency, now),
    store.getClientById(agency.clientId),
    agencyBalance(store, agency.id),
    store.listAgencyLedger(agency.id, 20),
  ]);
  const owner = account ? await store.getUserById(account.userId) : null;
  const ended = agency.status === "ended";
  const done =
    one("done") === "made"
      ? "It's an agency now. Its owner and managers see the Agency panel in their dashboard."
      : one("done") === "saved"
        ? "Saved."
        : one("done") === "moved"
          ? `${one("email")} is under this agency now.`
          : one("done") === "removed"
            ? "The account left the agency: it's Yallapp's own client again."
            : one("done") === "topup"
              ? "The top-up is on the agency's balance."
              : one("done") === "adjust"
                ? "The balance is corrected."
                : one("done") === "ended"
              ? `The agency ended. ${one("count") === "1" ? "Its client is" : `Its ${one("count") || "0"} clients are`} Yallapp's own now and told by email.`
              : null;
  const error = ERRORS[one("error")];

  return (
    <>
      <div className="flex flex-col gap-1.5">
        <Link href="/admin/agencies" className="text-sm font-semibold">
          ← Agencies
        </Link>
        <AdminTitle>{agency.name}</AdminTitle>
        <span className="flex flex-wrap items-center gap-2 text-[15px] text-muted">
          <Badge tone={agency.status === "active" ? "success" : agency.status === "suspended" ? "warn" : "neutral"}>{agency.status === "active" ? "Active" : agency.status === "suspended" ? "Paused" : "Ended"}</Badge>
          {tierOf(agency, tiers).name} · {percentOf(agencyDiscountBp(agency, tiers))} off · its account{" "}
          <Link href={`/admin/clients/${agency.clientId}`}>{owner?.email ?? agency.clientId}</Link>
          {agency.endedAt ? ` · ended ${agency.endedAt.toLocaleDateString("en-GB", DATE)}` : null}
        </span>
      </div>
      {done ? (
        <p role="status" className="m-0 rounded-xl bg-success-bg px-4 py-3 text-sm font-semibold text-success">
          {done}
        </p>
      ) : null}
      {error ? (
        <p role="alert" className="m-0 rounded-xl bg-danger-bg px-4 py-3 text-sm font-semibold text-danger">
          {error}
        </p>
      ) : null}

      {!ended ? (
        <ReadOnly when={!editable} what="change agencies">
          <section aria-labelledby="h-settings" className="flex flex-col gap-4 rounded-2xl border border-line bg-white p-5 sm:p-6">
            <h2 id="h-settings" className="m-0 text-[19px] font-bold">
              The agency
            </h2>
            <form action={saveAgencyAction} className="grid gap-4 sm:grid-cols-2" data-admin-agency-form="">
              <input type="hidden" name="id" value={agency.id} />
              <label className="flex flex-col gap-1.5 text-sm font-semibold">
                Name
                <input name="name" required maxLength={120} defaultValue={agency.name} className="input" />
              </label>
              <label className="flex flex-col gap-1.5 text-sm font-semibold">
                Tier
                <DefaultSelect name="tier" defaultValue={tierOf(agency, tiers).key} className="input">
                  {tiers.map((tier) => (
                    <option key={tier.key} value={tier.key}>
                      {tier.name} · {percentOf(tier.discountBp)} off · white label {tier.whiteLabel === "included" ? "included" : "paid"}
                    </option>
                  ))}
                </DefaultSelect>
              </label>
              <label className="flex flex-col gap-1.5 text-sm font-semibold">
                Its own discount (%)
                <input name="discount" inputMode="decimal" defaultValue={agency.discountBp === null ? "" : String(agency.discountBp / 100)} placeholder={`Empty: the tier's (${percentOf(tierOf(agency, tiers).discountBp)})`} className="input" />
              </label>
              <label className="flex flex-col gap-1.5 text-sm font-semibold">
                Status
                <DefaultSelect name="status" defaultValue={agency.status} className="input">
                  <option value="active">Active</option>
                  <option value="suspended">Paused: it sees its clients but can&apos;t open their accounts or add any</option>
                </DefaultSelect>
              </label>
              <label className="flex items-center gap-2.5 text-sm sm:col-span-2">
                <input type="checkbox" name="noContact" defaultChecked={agency.noContact} />
                Don&apos;t contact its clients: no offers, announcements or marketing emails from Yallapp to them, only updates and maintenance notices
              </label>
              <label className="flex items-center gap-2.5 text-sm sm:col-span-2">
                <input type="checkbox" name="whiteLabelOn" defaultChecked={agency.whiteLabelOn === true} data-admin-white-label="" />
                {tierOf(agency, tiers).whiteLabel === "included"
                  ? "White label: included in its tier (its clients see its brand once it sets it)"
                  : "White label is paid for: its clients see its name, logo and colour instead of Yallapp's"}
              </label>
              <div className="flex flex-col gap-2 text-sm sm:col-span-2" data-admin-agency-address="">
                <span className="font-semibold">Addresses</span>
                <span className="text-muted">
                  Ready address: {agency.subdomain ? (readyBase ? `${agency.subdomain}.${readyBase}` : `${agency.subdomain} (AGENCY_ADDRESS_DOMAIN isn't set)`) : "none chosen"}
                </span>
                {agency.domain ? (
                  <>
                    <label className="flex items-center gap-2.5">
                      <input type="checkbox" name="domainLive" defaultChecked={agency.domainLive === true} data-admin-domain-live="" />
                      {agency.domain} is set up on host.webek.org with its certificate (its clients use it from now on)
                    </label>
                    {!agency.domainLive ? (
                      <details className="rounded-xl border border-line px-4 py-3">
                        <summary className="cursor-pointer font-semibold">How to set it up</summary>
                        <ol className="mt-2 mb-0 flex flex-col gap-1 ps-5 text-muted">
                          <li>Check that {agency.domain} points to host.webek.org (a CNAME record).</li>
                          <li>In cPanel on host.webek.org, add {agency.domain} as a domain and let AutoSSL issue its certificate.</li>
                          <li>Install this file as /etc/apache2/conf.d/userdata/ssl/2_4/CPANEL_USER/{agency.domain}/agency-proxy.conf, put in the shared secret, then rebuild Apache&apos;s configuration and restart it.</li>
                          <li>Tick the box above and save.</li>
                        </ol>
                        <pre className="mt-3 mb-0 overflow-x-auto rounded-lg bg-ivory p-3 text-[12px] leading-relaxed" dir="ltr">
                          {agencyProxyConf(agency.domain)}
                        </pre>
                      </details>
                    ) : null}
                  </>
                ) : (
                  <span className="text-muted">Own domain: none asked for</span>
                )}
              </div>
              <div className="sm:col-span-2">
                <SubmitButton className="h-11">Save</SubmitButton>
              </div>
            </form>
          </section>
        </ReadOnly>
      ) : null}

      <section aria-labelledby="h-balance" className="flex flex-col gap-4 rounded-2xl border border-line bg-white p-5 sm:p-6" data-admin-agency-balance="">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="h-balance" className="m-0 text-[19px] font-bold">
            Balance
          </h2>
          <span className="text-[22px] font-bold tabular-nums" dir="ltr">
            {formatAmount(balance, BALANCE_CURRENCY)}
          </span>
        </div>
        {ledger.length ? (
          <ul className="m-0 flex list-none flex-col p-0 text-sm">
            {ledger.map((line) => (
              <li key={line.id} className="flex flex-wrap items-center justify-between gap-2 border-t border-line py-2.5 first:border-t-0">
                <span className="flex min-w-0 flex-col">
                  <span className="font-semibold">
                    {LEDGER_KIND[line.kind]} · {line.note}
                  </span>
                  <span className="text-[13px] text-muted">
                    {line.createdAt.toLocaleDateString("en-GB", DATE)}
                    {line.createdBy ? ` · ${line.createdBy}` : ""}
                  </span>
                </span>
                <span className={`font-semibold tabular-nums ${line.amountCents < 0 ? "text-danger" : "text-success"}`} dir="ltr">
                  {line.amountCents > 0 ? "+" : ""}
                  {formatAmount(line.amountCents, line.currency)}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="m-0 text-sm text-muted">Nothing on the balance yet.</p>
        )}
        {editable && !ended ? (
          <div className="grid gap-4 border-t border-line pt-4 lg:grid-cols-2">
            <form action={recordAgencyTopUpAction} className="flex flex-col gap-3" data-admin-agency-topup="">
              <input type="hidden" name="id" value={agency.id} />
              <span className="text-sm font-bold">Record a bank transfer</span>
              <label className="flex flex-col gap-1.5 text-sm font-semibold">
                Amount (EGP)
                <input name="amount" inputMode="decimal" required className="input" dir="ltr" />
              </label>
              <label className="flex flex-col gap-1.5 text-sm font-semibold">
                Reference
                <input name="reference" required maxLength={120} className="input" dir="ltr" />
              </label>
              <div>
                <SubmitButton variant="secondary" className="h-11">
                  Add to the balance
                </SubmitButton>
              </div>
            </form>
            <form action={adjustAgencyBalanceAction} className="flex flex-col gap-3" data-admin-agency-adjust="">
              <input type="hidden" name="id" value={agency.id} />
              <span className="text-sm font-bold">Correct the balance</span>
              <label className="flex flex-col gap-1.5 text-sm font-semibold">
                Change (EGP, a minus to take off)
                <input name="amount" inputMode="decimal" required className="input" dir="ltr" />
              </label>
              <label className="flex flex-col gap-1.5 text-sm font-semibold">
                Reason (the agency reads it)
                <input name="reason" required maxLength={200} className="input" />
              </label>
              <div>
                <SubmitButton variant="secondary" className="h-11">
                  Correct it
                </SubmitButton>
              </div>
            </form>
          </div>
        ) : null}
      </section>

      <section aria-labelledby="h-clients" className="flex flex-col gap-4 rounded-2xl border border-line bg-white p-5 sm:p-6">
        <h2 id="h-clients" className="m-0 text-[19px] font-bold">
          {overview.clients.length === 1 ? "1 client" : `${overview.clients.length} clients`}
        </h2>
        {overview.clients.length ? (
          <ul className="m-0 flex list-none flex-col p-0" data-admin-agency-clients="">
            {overview.clients.map((row) => (
              <li key={row.client.id} className="flex flex-wrap items-center justify-between gap-3 border-t border-line py-3 first:border-t-0" data-admin-agency-client={row.client.id}>
                <span className="flex min-w-0 flex-col gap-0.5">
                  <Link href={`/admin/clients/${row.client.id}`} className="font-semibold">
                    {row.owner.name}
                  </Link>
                  <span className="text-[13px] text-muted" dir="ltr">
                    {row.owner.email}
                  </span>
                  <span className="text-[13px] text-muted">
                    {row.apps.length
                      ? row.apps.map((a) => `${a.name} (${ACCOUNT_STATE_LABEL[a.state]}${a.license ? `, until ${a.license.expiresAt.toLocaleDateString("en-GB", DATE)}` : ""})`).join(" · ")
                      : "No apps yet"}
                  </span>
                </span>
                {editable ? (
                  <form action={removeClientFromAgencyAction}>
                    <input type="hidden" name="id" value={agency.id} />
                    <input type="hidden" name="clientId" value={row.client.id} />
                    <SubmitButton variant="pill" className="h-9">
                      Take out of the agency
                    </SubmitButton>
                  </form>
                ) : null}
              </li>
            ))}
          </ul>
        ) : (
          <p className="m-0 text-sm text-muted">No clients under this agency.</p>
        )}
        {editable && !ended ? (
          <form action={moveClientToAgencyAction} className="flex flex-wrap items-end gap-3 border-t border-line pt-4" data-admin-agency-move="">
            <input type="hidden" name="id" value={agency.id} />
            <label className="flex min-w-[260px] flex-1 flex-col gap-1.5 text-sm font-semibold">
              Move an account under this agency (its email)
              <input name="email" type="email" required dir="ltr" defaultValue={one("error") ? one("email") : ""} className="input" autoComplete="off" />
            </label>
            <SubmitButton variant="secondary" className="h-11">
              Move it here
            </SubmitButton>
          </form>
        ) : null}
      </section>

      {editable && !ended ? (
        <section aria-labelledby="h-end" className="flex flex-col gap-3 rounded-2xl border border-danger/40 bg-white p-5 sm:p-6">
          <h2 id="h-end" className="m-0 text-[19px] font-bold text-danger">
            End the agency
          </h2>
          <p className="m-0 text-sm text-muted">
            For an agency that stops or leaves. Its {overview.clients.length === 1 ? "client becomes" : `${overview.clients.length} clients become`} Yallapp&apos;s own: their apps keep working until their plans end, and they pay Yallapp from their next renewal. Each
            one gets an email. This can&apos;t be undone.
          </p>
          <form action={endAgencyAction} className="flex flex-wrap items-end gap-3" data-admin-agency-end="">
            <input type="hidden" name="id" value={agency.id} />
            <label className="flex min-w-[260px] flex-1 flex-col gap-1.5 text-sm font-semibold">
              Type “{agency.name}” to confirm
              <input name="confirm" required className="input" autoComplete="off" />
            </label>
            <SubmitButton variant="danger" className="h-11">
              End the agency
            </SubmitButton>
          </form>
        </section>
      ) : null}
    </>
  );
}
