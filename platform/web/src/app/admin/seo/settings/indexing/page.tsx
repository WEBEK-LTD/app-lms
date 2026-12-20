import type { Metadata } from "next";
import Link from "@/app/admin/link";
import { ReadOnly } from "@/components/read-only";
import { Badge, Section } from "@/components/ui";
import { IMPORTANT_KINDS, KIND_NAMES, SEO_KINDS } from "@/lib/seo-bot/site-settings";
import { LastChange, SectionForm, sectionData } from "../form-kit";

export const metadata: Metadata = { title: "SEO settings: indexing" };
export const dynamic = "force-dynamic";

const FROM = "/admin/seo/settings/indexing";

/** 280 Admin › SEO › Settings › Indexing: whole kinds of page hidden from search engines, and how search-like pages are handled. */
export default async function SeoIndexingSettingsPage() {
  const { edit, settings, rows } = await sectionData();
  const hidden = settings.indexing.noindexKinds;
  return (
    <ReadOnly when={!edit} what="change the SEO settings">
      <Section
        titleId="seo-indexing"
        title="Kinds hidden from search engines"
        description={
          <>
            A ticked kind&apos;s pages tell search engines not to list them (noindex, their links still followed) and leave the sitemap, in every language. One page alone:{" "}
            <Link href="/admin/seo/pages">Pages</Link> › Hide from search. Every kind is listed today.
          </>
        }
      >
        <LastChange section="indexing" rows={rows} from={FROM} edit={edit} />
        <SectionForm section="indexing" from={FROM} edit={edit}>
          <div className="grid gap-2 sm:grid-cols-2">
            {SEO_KINDS.map((kind) => (
              <label key={kind} className="flex items-center gap-2 text-sm">
                <input type="checkbox" name="s.noindexKinds[]" value={kind} defaultChecked={hidden.includes(kind)} />
                <span className="font-semibold">{KIND_NAMES[kind].en}</span>
                {IMPORTANT_KINDS.includes(kind) ? <Badge tone="warn">Main pages</Badge> : null}
              </label>
            ))}
          </div>
          <label className="flex items-start gap-2 rounded-xl bg-danger-bg px-3 py-2.5 text-[13px] leading-relaxed">
            <input type="checkbox" name="confirm" value="important" className="mt-0.5" />
            <span>
              <strong>Hiding a kind marked Main pages takes many of the site&apos;s pages out of Google.</strong> Tick to confirm, when you hide one.
            </span>
          </label>
        </SectionForm>
      </Section>

      <Section titleId="seo-indexing-search" title="Search results and filtered lists">
        <ul className="m-0 flex flex-col gap-1.5 ps-5 text-sm leading-relaxed">
          <li>
            The documentation&apos;s search results (<code>/docs/search</code>, in every language) are always hidden from search engines and never in the sitemap.
          </li>
          <li>
            Studio Market with a search or a filter (<code>/templates?…</code>) is hidden too, with <code>/templates</code> as its canonical address.
          </li>
          <li>The website has no numbered pages (page 2, 3…): its lists show in full.</li>
        </ul>
      </Section>
    </ReadOnly>
  );
}
