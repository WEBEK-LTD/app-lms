import type { Metadata } from "next";
import { DefaultSelect } from "@/components/default-select";
import { ReadOnly } from "@/components/read-only";
import { Notice, Section } from "@/components/ui";
import { getStore } from "@/lib/data";
import { siteUrl } from "@/lib/seo";
import { seoOverrides } from "@/lib/seo-bot/overrides";
import { CHANGE_FREQUENCIES, KIND_NAMES, SEO_KINDS } from "@/lib/seo-bot/site-settings";
import { sitemapPathOf } from "@/lib/seo-bot/site-apply";
import { buildSitemap } from "@/lib/seo-bot/site-sitemap";
import { kindOfPath } from "@/lib/seo-bot/site-settings";
import { Field, LastChange, SectionForm, sectionData, textarea } from "../form-kit";

export const metadata: Metadata = { title: "SEO settings: sitemap" };
export const dynamic = "force-dynamic";

const FROM = "/admin/seo/settings/sitemap";

/** 280 Admin › SEO › Settings › Sitemap: its pages, the kinds in it with their priority and change frequency, and paths left out. */
export default async function SeoSitemapSettingsPage() {
  const { edit, settings, rows } = await sectionData();
  const base = siteUrl();
  const entries = await buildSitemap(await getStore(), base, await seoOverrides(), settings, new Date()).catch(() => null);
  const counts = new Map<string, number>();
  for (const e of entries ?? []) {
    const kind = kindOfPath(sitemapPathOf(e.url, base).path);
    counts.set(kind, (counts.get(kind) ?? 0) + 1);
  }
  const s = settings.sitemap;
  return (
    <ReadOnly when={!edit} what="change the SEO settings">
      <Section
        titleId="seo-sitemap-now"
        title="The sitemap now"
        actions={
          <a href="/sitemap.xml" target="_blank" rel="noopener noreferrer" className="text-sm font-semibold">
            Open /sitemap.xml
          </a>
        }
      >
        {entries ? (
          <p className="m-0 text-sm" data-testid="sitemap-count">
            <strong className="text-2xl font-extrabold tabular-nums">{entries.length}</strong> addresses (each page in English, Arabic and Turkish), without the pages hidden in Pages or Indexing. The
            Community lists its own pages at /community/sitemap.xml.
          </p>
        ) : (
          <Notice tone="warn" icon="warning">
            The sitemap couldn&apos;t be counted just now.
          </Notice>
        )}
      </Section>

      <Section titleId="seo-sitemap" title="What it lists" description="Empty fields keep each page's own priority (the home page 1.0, main pages 0.8 or 0.9, legal pages 0.3) and no change frequency, as today.">
        <LastChange section="sitemap" rows={rows} from={FROM} edit={edit} />
        <SectionForm section="sitemap" from={FROM} edit={edit}>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] border-collapse text-sm">
              <thead>
                <tr className="text-xs text-muted">
                  <th className="py-2 pe-3 text-start font-semibold">Kind</th>
                  <th className="px-3 py-2 text-start font-semibold">In the sitemap</th>
                  <th className="px-3 py-2 text-start font-semibold">Priority</th>
                  <th className="ps-3 py-2 text-start font-semibold">Change frequency</th>
                </tr>
              </thead>
              <tbody>
                {SEO_KINDS.map((kind) => {
                  const k = s.kinds[kind];
                  return (
                    <tr key={kind} className="border-t border-line-soft">
                      <td className="py-2 pe-3">
                        <span className="font-semibold">{KIND_NAMES[kind].en}</span>
                        <span className="ms-2 text-xs text-muted tabular-nums">{counts.get(kind) ?? 0}</span>
                      </td>
                      <td className="px-3 py-2">
                        <input type="hidden" name={`s.kinds.${kind}.include`} value="0" />
                        <input type="checkbox" name={`s.kinds.${kind}.include`} value="1" defaultChecked={k?.include ?? true} aria-label={`${KIND_NAMES[kind].en} in the sitemap`} />
                      </td>
                      <td className="px-3 py-2">
                        <input
                          name={`s.kinds.${kind}.priority`}
                          type="number"
                          min={0}
                          max={1}
                          step={0.1}
                          defaultValue={k?.priority ?? ""}
                          placeholder="Own"
                          aria-label={`${KIND_NAMES[kind].en} priority`}
                          className="input h-9 w-24 font-normal"
                        />
                      </td>
                      <td className="ps-3 py-2">
                        <DefaultSelect name={`s.kinds.${kind}.changeFrequency`} defaultValue={k?.changeFrequency ?? ""} aria-label={`${KIND_NAMES[kind].en} change frequency`} className="input h-9 w-36 font-normal">
                          <option value="">None</option>
                          {CHANGE_FREQUENCIES.map((f) => (
                            <option key={f} value={f}>
                              {f}
                            </option>
                          ))}
                        </DefaultSelect>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <Field label="Paths left out" wide hint="One English path a line, left out in every language, like /demo/studio; end one with * to leave out what's under it, like /docs/old/*. One page in one language: Pages › Remove from the sitemap.">
            <textarea name="s.exclude" defaultValue={s.exclude.join("\n")} rows={4} dir="ltr" spellCheck={false} className={textarea} />
          </Field>
        </SectionForm>
      </Section>
    </ReadOnly>
  );
}
