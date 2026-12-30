import type { Metadata } from "next";
import Link from "@/app/admin/link";
import { requireAdmin } from "@/lib/auth/session";
import { clientForContract } from "@/lib/contracts/clients";
import { ensureDefaultTemplates, newestTemplates, partyReady, yallappParty } from "@/lib/contracts/service";
import { getStore } from "@/lib/data";
import { NewContractForm } from "../forms";
import { LANG_NAME } from "../labels";
import { AdminTitle } from "@/app/admin/title";

export const metadata: Metadata = { title: "New contract" };

/** 252 A new contract, made as a draft from a template; it is sent from its own page. 317.13 For a special one: subscribers get theirs by themselves. */
export default async function NewContractPage({ searchParams }: PageProps<"/admin/contracts/new">) {
  await requireAdmin("contracts.manage");
  const query = await searchParams;
  const store = await getStore();
  await ensureDefaultTemplates(store, new Date());
  // Opened for one client: theirs is chosen already.
  const id = typeof query.account === "string" && /^[0-9a-f-]{36}$/i.test(query.account) ? query.account : null;
  const [templates, party, client] = await Promise.all([store.listContractTemplates(), yallappParty(store), id ? clientForContract(store, id, new Date()) : null]);
  const choices = newestTemplates(templates).map((t) => ({ id: t.id, label: `${t.name} (${LANG_NAME[t.lang]}, version ${t.version})`, draft: t.review === "draft" }));
  return (
    <>
      <div className="flex flex-col gap-1.5">
        <Link href="/admin/contracts" className="w-fit text-sm font-semibold">
          Contracts
        </Link>
        <AdminTitle>New contract</AdminTitle>
        <span className="text-[15px] text-muted">For a special contract, or a company that isn&apos;t on Yallapp. Subscribers get theirs by themselves, so there is nothing to do here for them.</span>
      </div>
      {!partyReady(party) ? (
        <p role="status" className="m-0 rounded-xl bg-warn-bg px-4 py-3 text-sm font-semibold text-warn">
          Yallapp&apos;s details aren&apos;t saved yet: the draft can be made, but it can&apos;t be sent until they are (at the top of Contracts).
        </p>
      ) : null}
      <section aria-label="New contract" className="flex flex-col gap-4 rounded-2xl border border-line bg-white p-5 sm:p-6">
        <NewContractForm templates={choices} client={client} />
      </section>
    </>
  );
}
