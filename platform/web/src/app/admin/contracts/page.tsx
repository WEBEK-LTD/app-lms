import type { Metadata } from "next";
import Link from "@/app/admin/link";
import { retryContractSyncAction, sendToCurrentSubscribersAction } from "@/app/actions/admin-contracts";
import { Icon } from "@/components/icon";
import { ConfirmSubmit } from "@/components/studio-market/confirm";
import { subscribersWithoutContract } from "@/lib/contracts/auto";
import { contractTime } from "@/lib/contracts/pdf";
import { ReadOnly } from "@/components/read-only";
import { Badge, btn, formatDate } from "@/components/ui";
import { can } from "@/lib/admin/permissions";
import { requireAdmin } from "@/lib/auth/session";
import { LEGAL_COMPANY } from "@/lib/company";
import { NOT_SIGNED, partyReady, yallappParty } from "@/lib/contracts/service";
import { CONTRACT_STATUSES, type ContractStatus } from "@/lib/contracts/types";
import { getStore } from "@/lib/data";
import { ContractPartyForm } from "./forms";
import { LANG_NAME, STATUS_LABEL, STATUS_TONE } from "./labels";
import { AdminTitle } from "@/app/admin/title";
import { EmptyRow, tabClass, tabsBox } from "@/app/admin/kit";

export const metadata: Metadata = { title: "Contracts" };

const RETRIED: Record<string, string> = {
  created: "Done: the contract was made and sent.",
  new_version: "Done: a new version was made and sent.",
  unchanged: "Done: the contract already matches the account's services.",
  no_subscription: "The account has no paid plan now: there is nothing to make.",
  cancelled: "The account's contract was cancelled: nothing was made.",
  failed: "It failed again. The error is below.",
};

/** 292 What the form starts with until the team saves Yallapp's side of its contracts. */
const COMPANY_PARTY = { name: LEGAL_COMPANY.name, registration: `Registered in England and Wales, company number ${LEGAL_COMPANY.number}`, address: LEGAL_COMPANY.office };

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
  const now = new Date();
  const [all, party, syncs, waitingSubscribers] = await Promise.all([store.listContracts({ limit: 1000 }), yallappParty(store), store.listContractSyncs(), subscribersWithoutContract(store, now)]);
  // 254 Automatic contracts that failed, with their account, for the team to retry.
  const failures = await Promise.all(
    syncs
      .filter((s) => s.lastError)
      .map(async (s) => {
        const client = await store.getClientById(s.clientId);
        const user = client ? await store.getUserById(client.userId) : null;
        return { ...s, name: user?.name ?? s.clientId, email: user?.email ?? "" };
      }),
  );
  const subscribersDone = typeof query.subscribers === "string" ? /^(\d+)\.(\d+)$/.exec(query.subscribers) : null;
  const retried = typeof query.retried === "string" ? RETRIED[query.retried] : undefined;
  const count = (id: string) => (id === "all" ? all.length : id === "not_signed" ? all.filter((c) => NOT_SIGNED.includes(c.status)).length : all.filter((c) => c.status === id).length);
  const rows = filter === "all" ? all : filter === "not_signed" ? all.filter((c) => NOT_SIGNED.includes(c.status)) : all.filter((c) => c.status === (filter as ContractStatus));
  const manage = can(adminRole, "contracts.manage");
  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex flex-col gap-1.5">
          <AdminTitle>Contracts</AdminTitle>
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
          Read Yallapp&apos;s details below, which start with the company&apos;s, and save them before sending a contract. No contract goes out until then.
        </p>
      ) : null}

      {retried ? (
        <p role="status" className="m-0 rounded-xl bg-ivory px-4 py-3 text-sm font-semibold">
          {retried}
        </p>
      ) : null}
      {subscribersDone ? (
        <p role="status" className="m-0 rounded-xl bg-ivory px-4 py-3 text-sm font-semibold">
          {subscribersDone[1] === "0" ? "Every current subscriber has a contract: nothing was sent." : `${subscribersDone[1]} asked for: ${subscribersDone[2]} sent now${Number(subscribersDone[1]) > Number(subscribersDone[2]) ? ", the rest in the next minutes (or under Needs attention)" : ""}.`}
        </p>
      ) : null}

      {failures.length ? (
        <section aria-labelledby="h-attention" className="flex flex-col rounded-2xl border border-line bg-white">
          <div className="flex flex-col gap-1 border-b border-line-soft px-5 py-4">
            <h2 id="h-attention" className="m-0 flex items-center gap-2 text-[19px] font-bold">
              <Icon name="warning" size={20} className="text-warn" />
              Needs attention
            </h2>
            <p className="m-0 text-[13px] text-muted">Automatic contracts that couldn&apos;t be made or sent. Payments are never held for them; each is tried again an hour later, or now with Retry.</p>
          </div>
          <ul className="m-0 list-none p-0" aria-label="Needs attention">
            {failures.map((f) => (
              <li key={f.clientId} data-contract-attention={f.clientId} className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-line-soft px-5 py-3.5 last:border-b-0">
                <span className="flex min-w-0 flex-[1_1_320px] flex-col gap-0.5">
                  <Link href={`/admin/clients/${f.clientId}`} className="text-[15px] font-bold">
                    {f.name}
                  </Link>
                  <span className="text-[13px] text-muted">
                    {f.email} · {f.attempts} {f.attempts === 1 ? "try" : "tries"}, last {f.failedAt ? contractTime(f.failedAt) : "—"}, next {contractTime(f.dueAt)}
                  </span>
                  <span className="text-[13px] text-danger">{f.lastError}</span>
                </span>
                {manage ? (
                  <form action={retryContractSyncAction}>
                    <input type="hidden" name="clientId" value={f.clientId} />
                    <button type="submit" className={`${btn.pill} h-9 cursor-pointer`}>
                      <Icon name="refresh" size={17} />
                      Retry
                    </button>
                  </form>
                ) : null}
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {manage ? (
        <section aria-labelledby="h-subscribers" className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-white p-5">
          <div className="flex min-w-0 flex-[1_1_320px] flex-col gap-1">
            <h2 id="h-subscribers" className="m-0 text-[17px] font-bold">
              Automatic contracts
            </h2>
            <p className="m-0 text-[13px] text-muted">
              An account&apos;s first paid plan makes its contract from its services and sends it; a change to its services makes a new version to sign. Subscribers from before get theirs only when you send them here.
            </p>
          </div>
          <form action={sendToCurrentSubscribersAction}>
            <ConfirmSubmit
              confirm={`Send a contract to ${waitingSubscribers.length} current ${waitingSubscribers.length === 1 ? "subscriber" : "subscribers"} without one? Each gets an email to sign it.`}
              className={`${btn.secondary} h-10 cursor-pointer text-sm`}
            >
              <Icon name="send" size={18} />
              Send to current subscribers without a contract ({waitingSubscribers.length})
            </ConfirmSubmit>
          </form>
        </section>
      ) : null}

      <section aria-labelledby="h-contracts" className="flex flex-col rounded-2xl border border-line bg-white">
        <div className="flex flex-col gap-3 border-b border-line-soft px-5 py-4">
          <h2 id="h-contracts" className="m-0 text-[19px] font-bold">
            Contracts
          </h2>
          <nav aria-label="Filter by status" className={tabsBox}>
            {FILTERS.map((f) => (
              <Link
                key={f.id}
                href={f.id === "all" ? "/admin/contracts" : `/admin/contracts?status=${f.id}`}
                aria-current={filter === f.id ? "page" : undefined}
                className={tabClass(filter === f.id)}
              >
                {f.label}
                <span className="opacity-70">{count(f.id)}</span>
              </Link>
            ))}
          </nav>
        </div>
        {rows.length === 0 ? (
          <EmptyRow icon="signature">{all.length ? "No contract has this status." : "No contracts yet."}</EmptyRow>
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
                      {c.autoClientId ? " · automatic" : ""}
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
          {/* 292 Until the team saves its own, the form starts with the company's details; no contract is sent before they're saved. */}
          <ContractPartyForm saved={party.name || party.registration || party.address ? party : { ...party, ...COMPANY_PARTY }} />
        </section>
      </ReadOnly>
    </>
  );
}
