import type { Metadata } from "next";
import Link from "next/link";
import { Icon } from "@/components/icon";
import { ReadOnly } from "@/components/read-only";
import { Badge, btn, formatDate } from "@/components/ui";
import { can } from "@/lib/admin/permissions";
import { requireAdmin } from "@/lib/auth/session";
import { NOT_SIGNED, partyReady, yallappParty } from "@/lib/contracts/service";
import { CONTRACT_STATUSES, type ContractStatus } from "@/lib/contracts/types";
import { getStore } from "@/lib/data";
import { ContractPartyForm } from "./forms";
import { LANG_NAME, STATUS_LABEL, STATUS_TONE } from "./labels";

export const metadata: Metadata = { title: "Contracts" };

const FILTERS = [{ id: "all", label: "All" }, { id: "not_signed", label: "Not signed" }, ...CONTRACT_STATUSES.map((s) => ({ id: s, label: STATUS_LABEL[s] }))] as const;

/**
 * 252 Admin › Contracts: every contract with its status, "Not signed" first
 * to see who hasn't signed; Yallapp's own details (saved in the database);
 * links to a new contract and the templates. A contract not signed blocks
 * nothing: no app, payment or publishing waits for it.
 */
export default async function ContractsPage({ searchParams }: PageProps<"/admin/contracts">) {
  const { adminRole } = await requireAdmin();
  const query = await searchParams;
  const filter = typeof query.status === "string" && FILTERS.some((f) => f.id === query.status) ? query.status : "all";
  const store = await getStore();
  const [all, party] = await Promise.all([store.listContracts({ limit: 1000 }), yallappParty(store)]);
  const count = (id: string) => (id === "all" ? all.length : id === "not_signed" ? all.filter((c) => NOT_SIGNED.includes(c.status)).length : all.filter((c) => c.status === id).length);
  const rows = filter === "all" ? all : filter === "not_signed" ? all.filter((c) => NOT_SIGNED.includes(c.status)) : all.filter((c) => c.status === (filter as ContractStatus));
  const manage = can(adminRole, "contracts.manage");
  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex flex-col gap-1.5">
          <h1 className="m-0 text-[28px] font-extrabold">Contracts</h1>
          <span className="text-[15px] text-muted">Contracts between Yallapp and its clients: sent by email, confirmed with a code and signed online. A contract not signed blocks nothing.</span>
        </div>
        {manage ? (
          <div className="flex flex-wrap gap-2">
            <Link href="/admin/contracts/templates" className={`${btn.secondary} h-10 text-sm`}>
              <Icon name="description" size={18} />
              Templates
            </Link>
            <Link href="/admin/contracts/new" className={`${btn.primary} h-10 text-sm`}>
              <Icon name="add" size={18} />
              New contract
            </Link>
          </div>
        ) : null}
      </div>

      {!partyReady(party) ? (
        <p role="status" className="m-0 rounded-xl bg-warn-bg px-4 py-3 text-sm font-semibold text-warn">
          Save Yallapp&apos;s legal name and registration below before sending a contract. They are kept in the database, never in the code.
        </p>
      ) : null}

      <section aria-labelledby="h-contracts" className="flex flex-col rounded-2xl border border-line bg-white">
        <div className="flex flex-col gap-3 border-b border-line-soft px-5 py-4">
          <h2 id="h-contracts" className="m-0 text-[19px] font-bold">
            Contracts
          </h2>
          <nav aria-label="Filter by status" className="flex flex-wrap gap-2">
            {FILTERS.map((f) => (
              <Link
                key={f.id}
                href={f.id === "all" ? "/admin/contracts" : `/admin/contracts?status=${f.id}`}
                aria-current={filter === f.id ? "page" : undefined}
                className={`inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-[13px] font-bold no-underline ${filter === f.id ? "border-midnight bg-midnight text-white hover:text-white" : "border-line-strong bg-white text-midnight hover:border-midnight"}`}
              >
                {f.label}
                <span className="opacity-70">{count(f.id)}</span>
              </Link>
            ))}
          </nav>
        </div>
        {rows.length === 0 ? (
          <p className="m-0 p-5 text-[15px] text-muted">{all.length ? "No contract has this status." : "No contracts yet."}</p>
        ) : (
          <ul className="m-0 list-none p-0" aria-label="Contracts">
            {rows.map((c) => (
              <li key={c.id} data-contract-row={c.number} className="border-b border-line-soft last:border-b-0">
                <Link href={`/admin/contracts/${c.id}`} className="flex flex-wrap items-center gap-x-4 gap-y-1.5 px-5 py-3.5 text-midnight no-underline hover:bg-ivory hover:text-midnight">
                  <span className="flex min-w-0 flex-[1_1_260px] flex-col gap-0.5">
                    <span className="text-[15px] font-bold break-words">{c.companyName}</span>
                    <span className="text-[13px] text-muted">
                      {c.number} · version {c.currentVersion} · {LANG_NAME[c.lang]} · {c.recipientEmail}
                      {c.clientId ? " · on Yallapp" : ""}
                    </span>
                  </span>
                  <span className="text-[13px] text-muted">Changed {formatDate(c.updatedAt)}</span>
                  <Badge tone={STATUS_TONE[c.status]}>{STATUS_LABEL[c.status]}</Badge>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <ReadOnly when={!manage} what="change Yallapp's contract details">
        <section aria-labelledby="h-party" className="flex flex-col gap-4 rounded-2xl border border-line bg-white p-5 sm:p-6">
          <div className="flex flex-col gap-1">
            <h2 id="h-party" className="m-0 text-[19px] font-bold">
              Yallapp&apos;s details
            </h2>
            <p className="m-0 text-[13px] text-muted">Yallapp&apos;s side on every new contract and new version. Each version keeps the details it was sent with.</p>
          </div>
          <ContractPartyForm saved={party} />
        </section>
      </ReadOnly>
    </>
  );
}
