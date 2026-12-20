import type { Metadata } from "next";
import Link from "@/app/admin/link";
import { notFound } from "next/navigation";
import { cancelContractAction, resendContractAction, saveAutoNoteAction, sendContractAction } from "@/app/actions/admin-contracts";
import { ContractText } from "@/components/contract-text";
import { Icon } from "@/components/icon";
import { ConfirmSubmit } from "@/components/studio-market/confirm";
import { Badge, btn } from "@/components/ui";
import { can } from "@/lib/admin/permissions";
import { requireAdmin } from "@/lib/auth/session";
import { contractTime } from "@/lib/contracts/pdf";
import { CONTRACT_KEEP_DAYS, CONTRACT_REFUSALS, contractDeletesOn, ensureDefaultTemplates, newestTemplates, partyReady, versionIntact, yallappParty, type ContractRefusal } from "@/lib/contracts/service";
import { getStore } from "@/lib/data";
import { ChangeContractForm } from "../forms";
import { LANG_NAME, STATUS_LABEL, STATUS_TONE, VERSION_LABEL } from "../labels";

export const metadata: Metadata = { title: "Contract" };

const DONE: Record<string, string> = {
  created: "The draft is made. Check the preview below, then send it.",
  saved: "The draft is saved.",
  sent: "Sent. The client gets an email with the link; they confirm their email with a code before signing.",
  resent: "Sent again with a new link. The earlier link no longer works.",
  version: "The new version is saved and sent. The client signs it again; the versions before it are kept as they were.",
  cancelled: "The contract is cancelled. Its signed versions stay as they were.",
  auto: "This account has a subscription: its automatic contract, made from its services, is below.",
  auto_failed: "The note is saved, but the new version couldn't be made. See Needs attention on the Contracts page.",
};

const EVENT_LABEL: Record<string, string> = {
  created: "Created",
  edited: "Draft changed",
  sent: "Sent",
  resent: "Sent again",
  opened: "Opened by the client",
  code_sent: "Email code sent",
  code_verified: "Email confirmed with the code",
  signed: "Signed",
  new_version: "New version",
  cancelled: "Cancelled",
};

/**
 * 252 One contract: its status and versions (each signed one downloadable
 * as the signed PDF, the others as a preview), the newest version's words,
 * sending, sending again and cancelling, the change form (a new version
 * once sent) and its history.
 */
export default async function ContractPage({ params, searchParams }: PageProps<"/admin/contracts/[id]">) {
  const { adminRole } = await requireAdmin();
  const { id } = await params;
  const query = await searchParams;
  const store = await getStore();
  const contract = await store.getContract(id);
  if (!contract) notFound();
  await ensureDefaultTemplates(store, new Date());
  const [versions, signatures, events, templates, party, client] = await Promise.all([
    store.listContractVersions(contract.id),
    store.listContractSignatures(contract.id),
    store.listContractEvents(contract.id),
    store.listContractTemplates(),
    yallappParty(store),
    contract.clientId ? store.getClientById(contract.clientId) : null,
  ]);
  const latest = versions.at(-1)!;
  const template = contract.templateId ? templates.find((t) => t.id === contract.templateId) : undefined;
  // The template of the same family and language, newest first: a change uses the newest words.
  const sameKind = newestTemplates(templates).filter((t) => t.lang === contract.lang);
  const choices = sameKind.map((t) => ({ id: t.id, label: `${t.name} (version ${t.version})`, draft: t.review === "draft" }));
  const chosen = sameKind.find((t) => t.family === template?.family) ?? sameKind[0];
  const manage = can(adminRole, "contracts.manage");
  const done = typeof query.done === "string" ? DONE[query.done] : undefined;
  const refused = typeof query.refused === "string" && query.refused in CONTRACT_REFUSALS ? CONTRACT_REFUSALS[query.refused as ContractRefusal] : undefined;
  const open = !contract.cancelledAt;
  const usedTemplate = templates.find((t) => t.id === (chosen?.id ?? contract.templateId));
  return (
    <>
      <div className="flex flex-col gap-1.5">
        <Link href="/admin/contracts" className="w-fit text-sm font-semibold">
          Contracts
        </Link>
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="m-0 text-[28px] font-extrabold break-words">{contract.companyName}</h1>
          <Badge tone={STATUS_TONE[contract.status]}>{STATUS_LABEL[contract.status]}</Badge>
        </div>
        <span className="text-[15px] text-muted">
          {contract.number} · version {contract.currentVersion} · {LANG_NAME[contract.lang]} · to {contract.recipientEmail}
          {client ? (
            <>
              {" · "}
              <Link href={`/admin/clients/${client.id}`}>the client&apos;s account</Link>
            </>
          ) : (
            " · not on Yallapp"
          )}
        </span>
      </div>
      {done ? (
        <p role="status" className="m-0 rounded-xl bg-ivory px-4 py-3 text-sm font-semibold">
          {done}
        </p>
      ) : null}
      {refused ? (
        <p role="alert" className="m-0 rounded-xl bg-danger-bg px-4 py-3 text-sm font-semibold text-danger">
          {refused}
        </p>
      ) : null}
      {contract.accountDeletedAt ? (
        <p role="status" className="m-0 rounded-xl bg-ivory px-4 py-3 text-sm font-semibold">
          The client&apos;s account was deleted on {contractTime(contract.accountDeletedAt)}. This contract is kept {CONTRACT_KEEP_DAYS} days, then deleted on {contractTime(contractDeletesOn(contract)!)} with its versions and signatures.
        </p>
      ) : null}
      {usedTemplate?.review === "draft" && open ? (
        <p role="status" className="m-0 flex items-center gap-2 rounded-xl bg-warn-bg px-4 py-3 text-sm font-semibold text-warn">
          <Icon name="warning" size={18} />
          Draft, have a lawyer review before sending. The template&apos;s words are a starting point, not legal advice.
        </p>
      ) : null}

      {manage && open ? (
        <div className="flex flex-wrap gap-2">
          {latest.status === "draft" ? (
            <form action={sendContractAction}>
              <input type="hidden" name="id" value={contract.id} />
              <ConfirmSubmit confirm={`Send version ${latest.version} to ${contract.recipientEmail} to sign?`} className={`${btn.primary} h-10 cursor-pointer text-sm`}>
                <Icon name="send" size={18} />
                Send to sign
              </ConfirmSubmit>
            </form>
          ) : null}
          {latest.status === "sent" || latest.status === "opened" ? (
            <form action={resendContractAction}>
              <input type="hidden" name="id" value={contract.id} />
              <ConfirmSubmit confirm={`Send the link again to ${contract.recipientEmail}? The earlier link stops working.`} className={`${btn.secondary} h-10 cursor-pointer text-sm`}>
                <Icon name="refresh" size={18} />
                Send again
              </ConfirmSubmit>
            </form>
          ) : null}
          <form action={cancelContractAction} className="flex flex-wrap items-center gap-2">
            <input type="hidden" name="id" value={contract.id} />
            <label className="sr-only" htmlFor="f-cancel-note">
              Why (for the history)
            </label>
            <input id="f-cancel-note" name="note" maxLength={300} placeholder="Why (for the history)" className="h-10 w-[240px] max-w-full rounded-[10px] border border-line-strong px-3 text-sm" />
            <ConfirmSubmit confirm="Cancel this contract? Its waiting version can't be signed any more; signed versions stay." className={`${btn.danger} h-10 cursor-pointer text-sm`}>
              <Icon name="cancel" size={18} />
              Cancel the contract
            </ConfirmSubmit>
          </form>
        </div>
      ) : null}
      {manage && open && latest.status === "draft" && !partyReady(party) ? <p className="m-0 text-sm text-muted">Sending needs Yallapp&apos;s details: save them on the Contracts page.</p> : null}

      <section aria-labelledby="h-versions" className="flex flex-col rounded-2xl border border-line bg-white">
        <h2 id="h-versions" className="m-0 border-b border-line-soft px-5 py-4 text-[19px] font-bold">
          Versions
        </h2>
        <ul className="m-0 list-none p-0">
          {[...versions].reverse().map((v) => {
            const signature = signatures.find((s) => s.versionId === v.id);
            const intact = versionIntact(contract, v);
            return (
              <li key={v.id} data-contract-version={v.version} className="flex flex-wrap items-start gap-x-4 gap-y-2 border-b border-line-soft px-5 py-3.5 last:border-b-0">
                <span className="flex min-w-0 flex-[1_1_320px] flex-col gap-0.5">
                  <span className="flex flex-wrap items-center gap-2 text-[15px] font-bold">
                    Version {v.version}
                    <Badge tone={v.status === "signed" ? "success" : v.status === "superseded" || v.status === "cancelled" ? "neutral" : "info"}>{VERSION_LABEL[v.status]}</Badge>
                  </span>
                  <span className="text-[13px] text-muted">
                    Made {contractTime(v.createdAt)} by {v.createdBy}
                    {v.sentAt ? ` · sent ${contractTime(v.sentAt)}` : ""}
                    {v.openedAt ? ` · opened ${contractTime(v.openedAt)}` : ""}
                  </span>
                  {signature ? (
                    <span className="text-[13px]">
                      Signed {contractTime(signature.signedAt)} by {signature.signerName}, {signature.signerTitle} ({signature.signerEmail}, confirmed with a code), {signature.method}, from {signature.ip}
                    </span>
                  ) : null}
                  <span className="text-[12px] break-all text-muted">
                    SHA-256 {v.contentHash}
                    {intact ? "" : " · the words no longer match this hash"}
                  </span>
                </span>
                <a href={`/api/admin/contracts/${contract.id}/pdf?version=${v.version}`} className={`${btn.pill} h-9`}>
                  <Icon name="picture_as_pdf" size={17} />
                  {signature ? "Download the signed PDF" : "Preview PDF"}
                </a>
              </li>
            );
          })}
        </ul>
      </section>

      <section aria-labelledby="h-words" className="flex flex-col gap-4 rounded-2xl border border-line bg-white p-5 sm:p-6">
        <div className="flex flex-col gap-1">
          <h2 id="h-words" className="m-0 text-[19px] font-bold">
            Version {latest.version}: {latest.title}
          </h2>
          <p className="m-0 text-[13px] text-muted">
            {latest.parties.yallapp.name || "Yallapp (details not saved yet)"} and {latest.parties.client.company} ({latest.parties.client.email})
          </p>
        </div>
        <ContractText body={latest.body} lang={contract.lang} />
      </section>

      {contract.autoClientId ? (
        <section aria-labelledby="h-auto" className="flex flex-col gap-4 rounded-2xl border border-line bg-white p-5 sm:p-6">
          <div className="flex flex-col gap-1">
            <h2 id="h-auto" className="m-0 flex items-center gap-2 text-[19px] font-bold">
              <Icon name="sync" size={20} />
              Automatic contract
            </h2>
            <p className="m-0 text-[13px] text-muted">
              Made from the account&apos;s services (its apps&apos; plans with the period and price paid, the plans&apos; features and limits, paid add-ons, Yalla products and a bundle offer). A change to them makes a new version to sign; a renewal doesn&apos;t. The services aren&apos;t picked here: only a note.
            </p>
          </div>
          {manage && open ? (
            <form action={saveAutoNoteAction} className="flex flex-col gap-3">
              <input type="hidden" name="id" value={contract.id} />
              <label htmlFor="f-auto-note" className="text-sm font-semibold">
                Note
              </label>
              <textarea id="f-auto-note" name="note" maxLength={1000} defaultValue={contract.note ?? ""} className="min-h-[80px] w-full rounded-[10px] border border-line-strong bg-white px-3 py-2 text-sm" />
              <ConfirmSubmit confirm={`Save the note and send version ${latest.version + 1} to sign?`} className={`${btn.primary} h-10 w-fit cursor-pointer text-sm`}>
                Save the note and send a new version
              </ConfirmSubmit>
            </form>
          ) : null}
        </section>
      ) : null}

      {manage && open && chosen && !contract.autoClientId ? (
        <section aria-labelledby="h-change" className="flex flex-col gap-4 rounded-2xl border border-line bg-white p-5 sm:p-6">
          <div className="flex flex-col gap-1">
            <h2 id="h-change" className="m-0 text-[19px] font-bold">
              {latest.status === "draft" ? "Change the draft" : "Change the contract"}
            </h2>
            <p className="m-0 text-[13px] text-muted">
              {latest.status === "draft"
                ? "The draft hasn't been sent: its words can change."
                : `Version ${latest.version} was sent, so its words never change. Saving makes version ${latest.version + 1}, emails it to the client and asks them to sign again. ${latest.status === "signed" ? "The signed version stays stored and downloadable." : `Version ${latest.version} can no longer be signed.`}`}
            </p>
          </div>
          <ChangeContractForm
            id={contract.id}
            templates={choices}
            draft={latest.status === "draft"}
            nextVersion={latest.version + 1}
            values={{ template: chosen.id, email: contract.recipientEmail, ...latest.fields }}
          />
        </section>
      ) : null}

      <section aria-labelledby="h-history" className="flex flex-col rounded-2xl border border-line bg-white">
        <h2 id="h-history" className="m-0 border-b border-line-soft px-5 py-4 text-[19px] font-bold">
          History
        </h2>
        <ol className="m-0 list-none p-0" aria-label="History">
          {[...events].reverse().map((e) => (
            <li key={e.id} data-contract-event={e.kind} className="flex flex-col gap-0.5 border-b border-line-soft px-5 py-3 text-sm last:border-b-0">
              <span className="font-bold">
                {EVENT_LABEL[e.kind] ?? e.kind}
                {e.version ? ` · version ${e.version}` : ""}
              </span>
              <span className="text-[13px] text-muted">
                {contractTime(e.createdAt)} · {e.actor}
                {e.ip ? ` · ${e.ip}` : ""}
                {e.note ? ` · ${e.note}` : ""}
              </span>
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}
