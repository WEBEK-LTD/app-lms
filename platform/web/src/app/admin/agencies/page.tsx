import type { Metadata } from "next";
import Link from "@/app/admin/link";
import { makeAgencyAction } from "@/app/actions/admin-agencies";
import { AdminTitle } from "@/app/admin/title";
import { DefaultSelect } from "@/components/default-select";
import { SubmitButton } from "@/components/form";
import { Icon } from "@/components/icon";
import { ReadOnly } from "@/components/read-only";
import { Badge, btn } from "@/components/ui";
import { can } from "@/lib/admin/permissions";
import { agencyDiscountBp, loadAgencyTiers, percentOf, tierOf } from "@/lib/agencies/tiers";
import { requireAdmin } from "@/lib/auth/session";
import { getStore } from "@/lib/data";
import type { AgencyStatus } from "@/lib/data/types";

export const metadata: Metadata = { title: "Agencies" };
export const dynamic = "force-dynamic";

const STATUS: Record<AgencyStatus, { label: string; tone: "success" | "warn" | "neutral" }> = {
  active: { label: "Active", tone: "success" },
  suspended: { label: "Paused", tone: "warn" },
  ended: { label: "Ended", tone: "neutral" },
};

const ERRORS: Record<string, string> = {
  name: "Enter the agency's name.",
  "no-account": "There's no client account with this email. The agency signs up first (or add it from Clients), then make it an agency here.",
  "is-client": "This account is a client of an agency. Take it out of that agency first.",
  taken: "This account is an agency already.",
};

/**
 * 92.2 Admin › Agencies: every agency with its account, tier, discount,
 * clients and status; making an account an agency; the tiers. 92.11 The
 * applications from the resellers page, and making one an agency here.
 */
export default async function AgenciesPage({ searchParams }: PageProps<"/admin/agencies">) {
  const { adminRole } = await requireAdmin();
  const editable = can(adminRole, "agencies.manage");
  const query = await searchParams;
  const one = (name: string) => (typeof query[name] === "string" ? (query[name] as string) : "");
  const store = await getStore();
  const [agencies, tiers, applications] = await Promise.all([store.listAgencies(), loadAgencyTiers(store), store.countAgencyApplications()]);
  // 92.11 Made from an application (Admin › Agencies › Applications): the form is filled in from it.
  const from = /^[0-9a-f-]{36}$/i.test(one("from")) ? await store.getAgencyApplication(one("from")) : null;
  const rows = await Promise.all(
    agencies.map(async (agency) => {
      const [account, clients] = await Promise.all([store.getClientById(agency.clientId), store.listAgencyClients(agency.id)]);
      const owner = account ? await store.getUserById(account.userId) : null;
      return { agency, owner, clients: clients.length };
    }),
  );
  const error = ERRORS[one("error")];

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex max-w-[760px] flex-col gap-1.5">
          <AdminTitle>Agencies</AdminTitle>
          <span className="text-[15px] text-muted">
            Resellers: an agency&apos;s people run their clients&apos; accounts from their own panel and buy their plans at their tier&apos;s discount. An agency that ends leaves its clients with
            Yallapp.
          </span>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/admin/agencies/applications" className={`${btn.secondary} h-11`} data-admin-agency-applications-link="">
            <Icon name="inbox" size={20} />
            Applications
            {applications.new ? <Badge tone="warn">{applications.new} new</Badge> : null}
          </Link>
          <Link href="/admin/agencies/tiers" className={`${btn.secondary} h-11`}>
            <Icon name="workspace_premium" size={20} />
            Tiers
          </Link>
        </div>
      </div>

      {error ? (
        <p role="alert" className="m-0 rounded-xl bg-danger-bg px-4 py-3 text-sm font-semibold text-danger">
          {error}
        </p>
      ) : null}

      <section aria-labelledby="h-agencies" className="flex flex-col gap-3 rounded-2xl border border-line bg-white p-5 sm:p-6">
        <h2 id="h-agencies" className="m-0 text-[19px] font-bold">
          {rows.length === 1 ? "1 agency" : `${rows.length} agencies`}
        </h2>
        {rows.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] border-collapse text-left text-sm" data-admin-agencies="">
              <thead>
                <tr className="border-b border-line text-[13px] text-muted">
                  <th scope="col" className="py-2 pe-3 font-semibold">Agency</th>
                  <th scope="col" className="py-2 pe-3 font-semibold">Account</th>
                  <th scope="col" className="py-2 pe-3 font-semibold">Tier</th>
                  <th scope="col" className="py-2 pe-3 font-semibold">Discount</th>
                  <th scope="col" className="py-2 pe-3 font-semibold">Clients</th>
                  <th scope="col" className="py-2 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody>
                {rows.map(({ agency, owner, clients }) => (
                  <tr key={agency.id} className="border-b border-line last:border-b-0" data-admin-agency={agency.id}>
                    <td className="py-3 pe-3 font-semibold">
                      <Link href={`/admin/agencies/${agency.id}`}>{agency.name}</Link>
                      {agency.noContact ? <span className="ms-2 text-[12px] font-normal text-muted">Don&apos;t contact its clients</span> : null}
                    </td>
                    <td className="py-3 pe-3">
                      <Link href={`/admin/clients/${agency.clientId}`}>{owner?.email ?? agency.clientId}</Link>
                    </td>
                    <td className="py-3 pe-3">{tierOf(agency, tiers).name}</td>
                    <td className="py-3 pe-3">
                      {percentOf(agencyDiscountBp(agency, tiers))}
                      {agency.discountBp !== null ? <span className="ms-1 text-[12px] text-muted">(its own)</span> : null}
                    </td>
                    <td className="py-3 pe-3">{clients}</td>
                    <td className="py-3">
                      <Badge tone={STATUS[agency.status].tone}>{STATUS[agency.status].label}</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="m-0 text-sm text-muted">No agencies yet. Make a client&apos;s account an agency below.</p>
        )}
      </section>

      <ReadOnly when={!editable} what="make agencies">
        <section id="make" aria-labelledby="h-make" className="flex scroll-mt-4 flex-col gap-4 rounded-2xl border border-line bg-white p-5 sm:p-6">
          <div className="flex flex-col gap-1">
            <h2 id="h-make" className="m-0 text-[19px] font-bold">
              Make an account an agency
            </h2>
            <p className="m-0 text-sm text-muted">The account&apos;s owner and its managers get the agency&apos;s panel in their dashboard. They can add clients there, or you move accounts under it from the agency&apos;s page.</p>
          </div>
          {from ? (
            <p className="m-0 rounded-xl bg-sand px-4 py-3 text-sm" data-admin-make-from={from.id}>
              From <Link href={`/admin/agencies/applications#application-${from.id}`}>{from.agencyName}&apos;s application</Link> ({from.name}, {from.email}). Their Yallapp account must exist first: if
              they have none, ask them to sign up with this email, or add it from Clients. Once made, the application is marked accepted.
            </p>
          ) : null}
          <form action={makeAgencyAction} className="grid gap-4 sm:grid-cols-3" data-admin-make-agency="">
            {from ? <input type="hidden" name="application" value={from.id} /> : null}
            <label className="flex flex-col gap-1.5 text-sm font-semibold">
              The account&apos;s email
              <input name="email" type="email" required dir="ltr" defaultValue={one("email")} className="input" autoComplete="off" />
            </label>
            <label className="flex flex-col gap-1.5 text-sm font-semibold">
              The agency&apos;s name
              <input name="name" required maxLength={120} defaultValue={one("name")} className="input" />
            </label>
            <label className="flex flex-col gap-1.5 text-sm font-semibold">
              Tier
              <DefaultSelect name="tier" className="input" defaultValue={tiers[0]?.key}>
                {tiers.map((tier) => (
                  <option key={tier.key} value={tier.key}>
                    {tier.name} · {percentOf(tier.discountBp)} off
                  </option>
                ))}
              </DefaultSelect>
            </label>
            <div className="sm:col-span-3">
              <SubmitButton className="h-11">Make it an agency</SubmitButton>
            </div>
          </form>
        </section>
      </ReadOnly>
    </>
  );
}
