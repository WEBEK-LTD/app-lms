import type { Metadata } from "next";
import Link from "@/app/admin/link";
import { retryContractSyncAction, sendToCurrentSubscribersAction, setContractNeededAction } from "@/app/actions/admin-contracts";
import { Icon } from "@/components/icon";
import { ConfirmSubmit } from "@/components/studio-market/confirm";
import { accountsForContracts, CONTRACTS_WAIT_HOURS, everyoneFrom } from "@/lib/contracts/auto";
import { CONTRACT_APP_DAYS, contractRows, type ContractRowState } from "@/lib/contracts/in-app";
import { contractTime } from "@/lib/contracts/pdf";
import { ReadOnly } from "@/components/read-only";
import { Badge, btn, formatDate } from "@/components/ui";
import { can } from "@/lib/admin/permissions";
import { requireAdmin } from "@/lib/auth/session";
import { LEGAL_COMPANY } from "@/lib/company";
import { CONTRACT_REFUSALS, NOT_SIGNED, partyReady, yallappParty } from "@/lib/contracts/service";
import { CONTRACT_STATUSES, type ContractStatus } from "@/lib/contracts/types";
import { getStore } from "@/lib/data";
import { getPlans } from "@/lib/settings/platform";
import { ContractPartyForm } from "./forms";
import { NeededButton, WaitingRow } from "./waiting";
import { LANG_NAME, STATUS_LABEL, STATUS_TONE } from "./labels";
import { AdminTitle } from "@/app/admin/title";
import { EmptyRow, tabClass, tabsBox } from "@/app/admin/kit";

export const metadata: Metadata = { title: "Contracts" };

const RETRIED: Record<string, string> = {
  created: "Done: the contract was made and sent.",
  new_version: "Done: a new version was made and sent.",
  unchanged: "Done: the contract already matches the account's services.",
  no_subscription: "The account has no plan now, or needs no contract: there is nothing to make.",
  cancelled: "The account's contract was cancelled: nothing was made.",
  failed: "It failed again. The error is below.",
};

/** 292 What the form starts with until the team saves Yallapp's side of its contracts. */
const COMPANY_PARTY = { name: LEGAL_COMPANY.name, registration: `Registered in England and Wales, company number ${LEGAL_COMPANY.number}`, address: LEGAL_COMPANY.office };

/** 315 Where each client stands in Yallapp Business. */
const IN_APP: readonly { id: ContractRowState; label: string; text: string; tone: "danger" | "warn" | "neutral" | "success" }[] = [
  { id: "late", label: "Late", text: "The week is over: Yallapp Business opens only to the contract.", tone: "danger" },
  { id: "shown", label: "In their week", text: "They saw it in Yallapp Business and can still use the app.", tone: "warn" },
  { id: "not_shown", label: "Not seen yet", text: "Sent; they haven't opened Yallapp Business since.", tone: "neutral" },
  { id: "no_contract", label: "No contract yet", text: "They have a plan and get theirs by themselves: see above when.", tone: "neutral" },
  { id: "signed", label: "Signed", text: "Agreed and signed.", tone: "success" },
];

const FILTERS = [{ id: "all", label: "All" }, { id: "not_signed", label: "Not signed" }, ...CONTRACT_STATUSES.map((s) => ({ id: s, label: STATUS_LABEL[s] }))] as const;

/**
 * 252 Admin › Contracts: every contract with its status, "Not signed" first
 * to see who hasn't signed; Yallapp's own details (saved in the database);
 * links to a new contract and the templates. A contract not signed holds no
 * app, payment or publishing: 315 only Yallapp Business waits for it, a week
 * after it was shown there.
 */
export default async function ContractsPage({ searchParams }: PageProps<"/admin/contracts">) {
  const { adminRole } = await requireAdmin();
  const query = await searchParams;
  const filter = typeof query.status === "string" && FILTERS.some((f) => f.id === query.status) ? query.status : "all";
  const store = await getStore();
  const now = new Date();
  const [all, party, syncs, { missing, notNeeded }, from] = await Promise.all([store.listContracts({ limit: 1000 }), yallappParty(store), store.listContractSyncs(), accountsForContracts(store, now), everyoneFrom(store, now)]);
  const inApp = await contractRows(store, now, missing);
  const ready = partyReady(party);
  const plans = await getPlans(store);
  const seen = IN_APP.find((s) => s.id === query.app) ?? null;
  // 254 Automatic contracts that failed, with their account, for the team to retry.
  const failures = await Promise.all(
    syncs
      // 317.13 Before the details are saved nothing is wrong with these: they go with everyone's.
      .filter((s) => s.lastError && (ready || s.lastError !== CONTRACT_REFUSALS.no_party))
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
  const hoursLeft = from ? Math.ceil((from.getTime() - now.getTime()) / 3_600_000) : 0;
  // 317.13 First on the page until they are saved: everything waits for them.
  const details = (
    <ReadOnly when={!manage} what="change Yallapp's contract details">
      <section aria-labelledby="h-party" className={`flex flex-col gap-4 rounded-2xl border bg-white p-5 sm:p-6 ${ready ? "border-line" : "border-midnight"}`}>
        <div className="flex flex-col gap-1">
          <h2 id="h-party" className="m-0 text-[19px] font-bold">
            Yallapp&apos;s details
          </h2>
          <p className="m-0 text-[13px] text-muted">
            {ready ? "Yallapp's side on every new contract and new version. Each version keeps the details it was sent with." : "Save these once, and every subscriber gets their contract by itself."}
          </p>
        </div>
        {/* 292 Until the team saves its own, the form starts with the company's details; no contract is sent before they're saved. */}
        <ContractPartyForm saved={party.name || party.registration || party.address ? party : { ...party, ...COMPANY_PARTY }} />
      </section>
    </ReadOnly>
  );
  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex flex-col gap-1.5">
          <AdminTitle>Contracts</AdminTitle>
          <span className="text-[15px] text-muted">Contracts between Yallapp and its clients. Every subscriber gets theirs by itself: sent by email, confirmed with a code and signed online or in Yallapp Business. A client who hasn&apos;t signed {CONTRACT_APP_DAYS} days after seeing it there can open Yallapp Business only to sign it; their app, its customers and their payments never wait for it.</span>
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

      {ready ? null : details}

      {query.saved === "first" && ready ? (
        <p role="status" className="m-0 rounded-xl bg-success-bg px-4 py-3 text-sm font-semibold text-success">
          Saved. New contracts and new versions use these details, and every subscriber below gets theirs by itself. Mark the accounts that need none before then.
        </p>
      ) : null}
      {query.needed === "yes" || query.needed === "no" ? (
        <p role="status" className="m-0 rounded-xl bg-ivory px-4 py-3 text-sm font-semibold">
          {query.needed === "no" ? "Done: no contract goes to this account, and Yallapp Business never asks for one." : "Done: this account gets its contract by itself, like everyone."}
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

      {/* 317.13 Who gets theirs by itself, and when. */}
      <section aria-labelledby="h-subscribers" className="flex flex-col rounded-2xl border border-line bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line-soft px-5 py-4">
          <div className="flex min-w-0 flex-[1_1_320px] flex-col gap-1">
            <h2 id="h-subscribers" className="m-0 text-[19px] font-bold">
              Subscribers who will get theirs ({missing.length})
            </h2>
            <p className="m-0 text-[13px] text-muted">
              {!ready
                ? `Everyone here gets their contract by itself, by email and in Yallapp Business, ${CONTRACTS_WAIT_HOURS} hours after Yallapp's details are saved.`
                : from && from.getTime() > now.getTime()
                  ? `Everyone here gets their contract by itself in ${hoursLeft} ${hoursLeft === 1 ? "hour" : "hours"} (${contractTime(from)}), by email and in Yallapp Business.`
                  : "A new subscriber gets theirs by itself, by email and in Yallapp Business. Anyone here gets it within a day."}{" "}
              {missing.length ? "Press “Not needed” for a free or a test account, like the one App Review signs in with." : ""}
            </p>
          </div>
          {manage && ready && missing.length ? (
            <form action={sendToCurrentSubscribersAction}>
              <ConfirmSubmit confirm={`Send ${missing.length === 1 ? "the contract to 1 subscriber" : `their contracts to ${missing.length} subscribers`} now? Each gets an email to sign it.`} className={`${btn.secondary} h-10 cursor-pointer text-sm`}>
                <Icon name="send" size={18} />
                Send to everyone now
              </ConfirmSubmit>
            </form>
          ) : null}
        </div>
        {missing.length ? (
          <ul className="m-0 max-h-[520px] list-none overflow-y-auto p-0" aria-label="Subscribers who will get theirs">
            {missing.slice(0, 500).map((row) => (
              <WaitingRow key={row.client.id} row={row} now={now} plans={plans}>
                {manage ? <NeededButton clientId={row.client.id} needed={false} name={row.user.name} action={setContractNeededAction} /> : null}
              </WaitingRow>
            ))}
          </ul>
        ) : (
          <EmptyRow icon="check_circle">Every subscriber has their contract.</EmptyRow>
        )}
        {notNeeded.length ? (
          <details className="border-t border-line-soft">
            <summary className="cursor-pointer px-5 py-3.5 text-sm font-semibold">Not needed ({notNeeded.length})</summary>
            <ul className="m-0 list-none border-t border-line-soft p-0" aria-label="Not needed">
              {notNeeded.slice(0, 500).map((row) => (
                <WaitingRow key={row.client.id} row={row} now={now} plans={plans}>
                  {manage ? <NeededButton clientId={row.client.id} needed name={row.user.name} action={setContractNeededAction} /> : null}
                </WaitingRow>
              ))}
            </ul>
          </details>
        ) : null}
      </section>

      {/* 315 Who agreed and who didn't, as Yallapp Business sees it. */}
      <section aria-labelledby="h-app" className="flex flex-col rounded-2xl border border-line bg-white">
        <div className="flex flex-col gap-3 border-b border-line-soft px-5 py-4">
          <div className="flex flex-col gap-1">
            <h2 id="h-app" className="m-0 text-[19px] font-bold">
              Who signed in Yallapp Business
            </h2>
            <p className="m-0 text-[13px] text-muted">{seen ? seen.text : `Each client sees their contract as they open the app, has ${CONTRACT_APP_DAYS} days, and then has to sign it to go on.`}</p>
          </div>
          <nav aria-label="Filter by what they did" className={tabsBox}>
            {IN_APP.map((s) => (
              <Link key={s.id} href={seen?.id === s.id ? "/admin/contracts" : `/admin/contracts?app=${s.id}`} aria-current={seen?.id === s.id ? "page" : undefined} className={tabClass(seen?.id === s.id)}>
                {s.label}
                <span className="opacity-70">{inApp.filter((r) => r.state === s.id).length}</span>
              </Link>
            ))}
          </nav>
        </div>
        {inApp.filter((r) => !seen || r.state === seen.id).length === 0 ? (
          <EmptyRow icon="signature">Nobody here.</EmptyRow>
        ) : (
          <ul className="m-0 max-h-[520px] list-none overflow-y-auto p-0" aria-label="Who signed in Yallapp Business">
            {inApp
              .filter((r) => !seen || r.state === seen.id)
              .slice(0, 500)
              .map((r) => {
                const state = IN_APP.find((s) => s.id === r.state)!;
                return (
                  <li key={r.contractId ?? r.clientId} data-contract-app={r.state} className="border-b border-line-soft last:border-b-0">
                    <Link href={r.contractId ? `/admin/contracts/${r.contractId}` : `/admin/clients/${r.clientId}`} className="flex flex-wrap items-center gap-x-4 gap-y-1.5 px-5 py-3 text-midnight no-underline hover:bg-ivory hover:text-midnight">
                      <span className="flex min-w-0 flex-[1_1_260px] flex-col gap-0.5">
                        <span className="text-[15px] font-bold break-words">{r.name}</span>
                        <span className="text-[13px] text-muted">
                          {r.email}
                          {r.number ? ` · ${r.number}` : ""}
                        </span>
                      </span>
                      <span className="text-[13px] text-muted">{r.signedAt ? `Signed ${formatDate(r.signedAt)}` : r.dueAt ? `Seen ${formatDate(r.shownAt!)}, ${r.state === "late" ? "due" : "until"} ${formatDate(r.dueAt)}` : ""}</span>
                      <Badge tone={state.tone}>{state.label}</Badge>
                    </Link>
                  </li>
                );
              })}
          </ul>
        )}
      </section>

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

      {ready ? details : null}
    </>
  );
}
