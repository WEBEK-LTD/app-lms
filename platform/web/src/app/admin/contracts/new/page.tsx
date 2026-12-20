import type { Metadata } from "next";
import Link from "@/app/admin/link";
import { requireAdmin } from "@/lib/auth/session";
import { ensureDefaultTemplates, newestTemplates, partyReady, yallappParty } from "@/lib/contracts/service";
import { getStore } from "@/lib/data";
import { NewContractForm } from "../forms";
import { LANG_NAME } from "../labels";
import { AdminTitle } from "@/app/admin/title";

export const metadata: Metadata = { title: "New contract" };

/** 252 A new contract, made as a draft from a template; it is sent from its own page. */
export default async function NewContractPage({ searchParams }: PageProps<"/admin/contracts/new">) {
  await requireAdmin("contracts.manage");
  const query = await searchParams;
  const store = await getStore();
  await ensureDefaultTemplates(store, new Date());
  const [templates, party] = await Promise.all([store.listContractTemplates(), yallappParty(store)]);
  const choices = newestTemplates(templates).map((t) => ({ id: t.id, label: `${t.name} (${LANG_NAME[t.lang]}, version ${t.version})`, draft: t.review === "draft" }));
  return (
    <>
      <div className="flex flex-col gap-1.5">
        <Link href="/admin/contracts" className="w-fit text-sm font-semibold">
          Contracts
        </Link>
        <AdminTitle>New contract</AdminTitle>
        <span className="text-[15px] text-muted">The contract is in the template&apos;s language. It is saved as a draft: preview it, then send it from its page.</span>
      </div>
      {!partyReady(party) ? (
        <p role="status" className="m-0 rounded-xl bg-warn-bg px-4 py-3 text-sm font-semibold text-warn">
          Yallapp&apos;s details aren&apos;t saved yet: the draft can be made, but it can&apos;t be sent until they are (Contracts › Yallapp&apos;s details).
        </p>
      ) : null}
      <section aria-label="New contract" className="flex flex-col gap-4 rounded-2xl border border-line bg-white p-5 sm:p-6">
        <NewContractForm templates={choices} account={typeof query.account === "string" ? query.account.slice(0, 191) : ""} />
      </section>
    </>
  );
}
