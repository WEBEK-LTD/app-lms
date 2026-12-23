import type { Metadata } from "next";
import Link from "@/app/admin/link";
import { saveAgencyBillingAction, saveAgencyTiersAction } from "@/app/actions/admin-agencies";
import { AdminTitle } from "@/app/admin/title";
import { DefaultSelect } from "@/components/default-select";
import { SubmitButton } from "@/components/form";
import { ReadOnly } from "@/components/read-only";
import { can } from "@/lib/admin/permissions";
import { agencyBilling } from "@/lib/agencies/billing";
import { loadAgencyTiers, TIER_KEYS } from "@/lib/agencies/tiers";
import { requireAdmin } from "@/lib/auth/session";
import { getStore } from "@/lib/data";

export const metadata: Metadata = { title: "Agency tiers" };
export const dynamic = "force-dynamic";

/**
 * 92.2 Admin › Agencies › Tiers: each tier's name, its discount off every
 * plan and whether white label is part of it or paid for (it comes with the
 * agency's own sign-in code sender). A tier left without a name is removed;
 * its agencies then buy at the first tier's discount.
 */
export default async function AgencyTiersPage({ searchParams }: PageProps<"/admin/agencies/tiers">) {
  const { adminRole } = await requireAdmin();
  const editable = can(adminRole, "agencies.manage");
  const query = await searchParams;
  const store = await getStore();
  const [tiers, billing] = await Promise.all([loadAgencyTiers(store), agencyBilling(store)]);
  const error = typeof query.error === "string" ? query.error : "";
  return (
    <>
      <div className="flex flex-col gap-1.5">
        <Link href="/admin/agencies" className="text-sm font-semibold">
          ← Agencies
        </Link>
        <AdminTitle>Agency tiers</AdminTitle>
        <span className="max-w-[760px] text-[15px] text-muted">
          Each tier&apos;s discount off every plan&apos;s price, and white label: included, or paid for by the agency. An agency can also have its own discount on its page.
        </span>
      </div>
      {query.done === "saved" || query.done === "billing" ? (
        <p role="status" className="m-0 rounded-xl bg-success-bg px-4 py-3 text-sm font-semibold text-success">
          Saved.
        </p>
      ) : null}
      {error ? (
        <p role="alert" className="m-0 rounded-xl bg-danger-bg px-4 py-3 text-sm font-semibold text-danger">
          {error}
        </p>
      ) : null}
      <ReadOnly when={!editable} what="change the tiers">
        <form action={saveAgencyTiersAction} className="flex flex-col gap-4 rounded-2xl border border-line bg-white p-5 sm:p-6" data-admin-agency-tiers="">
          {TIER_KEYS.map((key, i) => {
            const tier = tiers.find((t) => t.key === key);
            return (
              <fieldset key={key} className="m-0 grid gap-3 border-0 border-t border-line p-0 pt-4 first:border-t-0 first:pt-0 sm:grid-cols-3">
                <legend className="sr-only">Tier {i + 1}</legend>
                <label className="flex flex-col gap-1.5 text-sm font-semibold">
                  Tier {i + 1} name
                  <input name={`name_${key}`} defaultValue={tier?.name ?? ""} maxLength={40} placeholder={tier ? "" : "Empty: no tier"} className="input" />
                </label>
                <label className="flex flex-col gap-1.5 text-sm font-semibold">
                  Discount (%)
                  <input name={`discount_${key}`} inputMode="decimal" defaultValue={tier ? String(tier.discountBp / 100) : ""} className="input" />
                </label>
                <label className="flex flex-col gap-1.5 text-sm font-semibold">
                  White label
                  <DefaultSelect name={`white_label_${key}`} defaultValue={tier?.whiteLabel ?? "paid"} className="input">
                    <option value="included">Included</option>
                    <option value="paid">Paid for</option>
                  </DefaultSelect>
                </label>
              </fieldset>
            );
          })}
          <div>
            <SubmitButton className="h-11">Save the tiers</SubmitButton>
          </div>
        </form>
      </ReadOnly>
      <ReadOnly when={!editable} what="change how agencies pay">
        <form action={saveAgencyBillingAction} className="flex flex-col gap-3 rounded-2xl border border-line bg-white p-5 sm:p-6" data-admin-agency-billing="">
          <h2 className="m-0 text-[19px] font-bold">How agencies pay</h2>
          <p className="m-0 text-sm text-muted">Agencies pay their clients&apos; plans at their discount. Turn on one way, or both; with neither, the team activates their clients&apos; plans.</p>
          <label className="flex items-center gap-2.5 text-sm">
            <input type="checkbox" name="perApp" defaultChecked={billing.perApp} />
            Each app by card, when it&apos;s paid
          </label>
          <label className="flex items-center gap-2.5 text-sm">
            <input type="checkbox" name="balance" defaultChecked={billing.balance} />
            From a balance the agency tops up (by card, or by bank transfer you record on its page)
          </label>
          <div>
            <SubmitButton className="h-11">Save</SubmitButton>
          </div>
        </form>
      </ReadOnly>
    </>
  );
}
