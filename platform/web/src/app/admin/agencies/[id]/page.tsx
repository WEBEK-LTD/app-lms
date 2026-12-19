import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { endAgencyAction, moveClientToAgencyAction, removeClientFromAgencyAction, saveAgencyAction } from "@/app/actions/admin-agencies";
import { AdminTitle } from "@/app/admin/title";
import { SubmitButton } from "@/components/form";
import { ReadOnly } from "@/components/read-only";
import { Badge } from "@/components/ui";
import { can } from "@/lib/admin/permissions";
import { agencyOverview } from "@/lib/agencies/service";
import { agencyDiscountBp, loadAgencyTiers, percentOf, tierOf } from "@/lib/agencies/tiers";
import { requireAdmin } from "@/lib/auth/session";
import { getStore } from "@/lib/data";
import { ACCOUNT_STATE_LABEL } from "@/lib/license/status";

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
};

const DATE: Intl.DateTimeFormatOptions = { day: "numeric", month: "short", year: "numeric" };

/**
 * 92.2 Admin › Agencies › an agency: its name, tier, own discount, status and
 * "don't contact its clients"; its clients and their apps; moving an account
 * under it or out of it; ending it.
 */
export default async function AgencyAdminPage({ params, searchParams }: PageProps<"/admin/agencies/[id]">) {
  const { adminRole } = await requireAdmin();
  const editable = can(adminRole, "agencies.manage");
  const { id } = await params;
  const query = await searchParams;
  const one = (name: string) => (typeof query[name] === "string" ? (query[name] as string) : "");
  const store = await getStore();
  const agency = await store.getAgency(id);
  if (!agency) notFound();
  const now = new Date();
  const [tiers, overview, account] = await Promise.all([loadAgencyTiers(store), agencyOverview(store, agency, now), store.getClientById(agency.clientId)]);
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
                <select name="tier" defaultValue={tierOf(agency, tiers).key} className="input">
                  {tiers.map((tier) => (
                    <option key={tier.key} value={tier.key}>
                      {tier.name} · {percentOf(tier.discountBp)} off · white label {tier.whiteLabel === "included" ? "included" : "paid"}
                    </option>
                  ))}
                </select>
              </label>
              <label className="flex flex-col gap-1.5 text-sm font-semibold">
                Its own discount (%)
                <input name="discount" inputMode="decimal" defaultValue={agency.discountBp === null ? "" : String(agency.discountBp / 100)} placeholder={`Empty: the tier's (${percentOf(tierOf(agency, tiers).discountBp)})`} className="input" />
              </label>
              <label className="flex flex-col gap-1.5 text-sm font-semibold">
                Status
                <select name="status" defaultValue={agency.status} className="input">
                  <option value="active">Active</option>
                  <option value="suspended">Paused: it sees its clients but can&apos;t open their accounts or add any</option>
                </select>
              </label>
              <label className="flex items-center gap-2.5 text-sm sm:col-span-2">
                <input type="checkbox" name="noContact" defaultChecked={agency.noContact} />
                Don&apos;t contact its clients: no offers or marketing emails from Yallapp to them
              </label>
              <div className="sm:col-span-2">
                <SubmitButton className="h-11">Save</SubmitButton>
              </div>
            </form>
          </section>
        </ReadOnly>
      ) : null}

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
