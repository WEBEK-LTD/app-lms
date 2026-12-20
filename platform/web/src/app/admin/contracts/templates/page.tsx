import type { Metadata } from "next";
import Link from "@/app/admin/link";
import { setTemplateReviewAction } from "@/app/actions/admin-contracts";
import { Badge, btn } from "@/components/ui";
import { requireAdmin } from "@/lib/auth/session";
import { contractTime } from "@/lib/contracts/pdf";
import { ensureDefaultTemplates, newestTemplates } from "@/lib/contracts/service";
import { getStore } from "@/lib/data";
import { TemplateForm } from "../forms";
import { LANG_NAME } from "../labels";
import { AdminTitle } from "@/app/admin/title";

export const metadata: Metadata = { title: "Contract templates" };

/**
 * 252 Admin › Contracts › Templates: the newest version of each template
 * in each language, marked "Draft, have a lawyer review before sending"
 * until the team marks it reviewed; saving makes a new version (contracts
 * keep the words they were made with). The starting service agreement was
 * reviewed by a lawyer (the owner, 5 December 2026).
 */
export default async function ContractTemplatesPage({ searchParams }: PageProps<"/admin/contracts/templates">) {
  await requireAdmin("contracts.manage");
  const query = await searchParams;
  const store = await getStore();
  await ensureDefaultTemplates(store, new Date());
  const all = await store.listContractTemplates();
  const newest = newestTemplates(all);
  return (
    <>
      <div className="flex flex-col gap-1.5">
        <Link href="/admin/contracts" className="w-fit text-sm font-semibold">
          Contracts
        </Link>
        <AdminTitle>Contract templates</AdminTitle>
        <span className="text-[15px] text-muted">
          One template per language. Saving makes a new version; contracts already made keep their words. The starting service agreement was reviewed by a lawyer; a new version saved here is a draft until it is marked reviewed again.
        </span>
      </div>
      {typeof query.saved === "string" ? (
        <p role="status" className="m-0 rounded-xl bg-ivory px-4 py-3 text-sm font-semibold">
          Saved as a new version. New contracts and new versions use it.
        </p>
      ) : null}
      {newest.map((t) => {
        const older = all.filter((o) => o.family === t.family && o.lang === t.lang && o.id !== t.id);
        return (
          <section key={t.id} data-contract-template={`${t.family}-${t.lang}`} aria-labelledby={`h-t-${t.id}`} className="flex flex-col gap-4 rounded-2xl border border-line bg-white p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-col gap-1">
                <h2 id={`h-t-${t.id}`} className="m-0 flex flex-wrap items-center gap-2 text-[19px] font-bold">
                  {t.name}
                  <span className="text-[14px] font-semibold text-muted">
                    {LANG_NAME[t.lang]} · version {t.version}
                  </span>
                </h2>
                <span className="text-[13px] text-muted">
                  Saved {contractTime(t.createdAt)} by {t.createdBy}
                  {older.length ? ` · ${older.length} older ${older.length === 1 ? "version" : "versions"}` : ""}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {t.review === "draft" ? <Badge tone="warn">Draft, have a lawyer review before sending</Badge> : <Badge tone="success">Reviewed by a lawyer</Badge>}
                <form action={setTemplateReviewAction}>
                  <input type="hidden" name="id" value={t.id} />
                  <input type="hidden" name="review" value={t.review === "draft" ? "reviewed" : "draft"} />
                  <button type="submit" className={`${btn.pill} h-9 cursor-pointer`}>
                    {t.review === "draft" ? "Mark reviewed by a lawyer" : "Mark as a draft again"}
                  </button>
                </form>
              </div>
            </div>
            <TemplateForm from={t.id} name={t.name} title={t.title} body={t.body} lang={t.lang} />
          </section>
        );
      })}
    </>
  );
}
