import type { Metadata } from "next";
import { deleteReleaseAction, toggleReleaseAction } from "@/app/actions/admin";
import { SubmitButton } from "@/components/form";
import { Badge, formatDate } from "@/components/ui";
import { ReadOnly } from "@/components/read-only";
import { can } from "@/lib/admin/permissions";
import { requireAdmin } from "@/lib/auth/session";
import { getStore } from "@/lib/data";
import Link from "@/app/admin/link";
import { latestRelease } from "@/lib/license/service";
import { PLUGIN_PRODUCTS, type PluginProduct } from "@/lib/data/types";
import { ReleaseForm } from "../forms";
import { AdminTitle } from "@/app/admin/title";
import { tabClass, tabsBox } from "@/app/admin/kit";
import { isWebsite, perTemplate, YALLA_TEMPLATES } from "@/lib/yalla/templates";

export const metadata: Metadata = { title: "App & plugin versions" };

/** 251 Each product's name in the list and its filter. */
const PRODUCT_NAME: Record<PluginProduct, string> = { yallapp: "Yallapp plugin", yalla_lms: "Yalla LMS", yalla_theme: "Yalla theme", yalla_exams: "Yalla Exams", yalla_seasons: "Yalla Seasons", yalla_editor: "Yalla Editor", yalla_store: "Yalla Store", ...perTemplate((t) => t.name) };

export default async function ReleasesPage({ searchParams }: PageProps<"/admin/releases">) {
  const { adminRole } = await requireAdmin();
  const query = await searchParams;
  const all = await (await getStore()).listReleases();
  const latest = latestRelease(all);
  // 237 Yalla LMS's releases sit in the same list, each named; 251 the theme's and Yalla Exams' too, with a filter per product.
  const latestLms = latestRelease(all, "yalla_lms");
  const latestTheme = latestRelease(all, "yalla_theme");
  const latestExams = latestRelease(all, "yalla_exams");
  const latestSeasons = latestRelease(all, "yalla_seasons");
  const latestEditor = latestRelease(all, "yalla_editor");
  const latestStore = latestRelease(all, "yalla_store");
  const latestIds = new Set(PLUGIN_PRODUCTS.map((p) => latestRelease(all, p)?.id).filter(Boolean));
  const only = PLUGIN_PRODUCTS.find((p) => p === query.product) ?? null;
  const releases = only ? all.filter((r) => (r.product ?? "yallapp") === only) : all;

  return (
    <>
      <div className="flex flex-col gap-1.5">
        <AdminTitle>App &amp; plugin versions</AdminTitle>
        <span className="text-[15px] text-muted">
          The newest published plugin version is what sites get from the update API and what clients download.
          {latest ? ` Now: ${latest.version}.` : " Nothing is published yet."}
          {latestLms ? ` Yalla LMS: ${latestLms.version}.` : ""}
          {latestTheme ? ` Yalla theme: ${latestTheme.version}.` : ""}
          {latestExams ? ` Yalla Exams: ${latestExams.version}.` : ""}
          {latestSeasons ? ` Yalla Seasons: ${latestSeasons.version}.` : ""}
          {latestEditor ? ` Yalla Editor: ${latestEditor.version}.` : ""}
          {latestStore ? ` Yalla Store: ${latestStore.version}.` : ""}
          {YALLA_TEMPLATES.map((t) => {
            const last = latestRelease(all, t.product);
            return last ? ` ${t.name}: ${last.version}.` : "";
          })}
        </span>
      </div>

      <ReadOnly when={!can(adminRole, "releases.manage")} what="upload or publish releases">
      <div className="flex flex-wrap items-start gap-5">
        <section aria-labelledby="h-upload" className="flex min-w-0 flex-[1_1_380px] flex-col gap-4 rounded-2xl border border-line bg-white p-5 sm:p-6">
          <h2 id="h-upload" className="m-0 text-[19px] font-bold">
            Upload a plugin release
          </h2>
          <ReleaseForm />
        </section>

        <section aria-labelledby="h-releases" className="relative min-w-0 flex-[2_1_480px] overflow-x-auto rounded-2xl border border-line bg-white">
          <div className="flex flex-col gap-3 border-b border-line-soft px-5 py-4">
            <h2 id="h-releases" className="m-0 text-[19px] font-bold">
              Plugin releases
            </h2>
            <nav aria-label="Releases of" className={tabsBox}>
              {[null, ...PLUGIN_PRODUCTS].map((p) => (
                <Link
                  key={p ?? "all"}
                  href={p ? `/admin/releases?product=${p}` : "/admin/releases"}
                  aria-current={only === p ? "page" : undefined}
                  data-release-filter={p ?? "all"}
                  className={tabClass(only === p)}
                >
                  {p ? PRODUCT_NAME[p] : "All"}
                </Link>
              ))}
            </nav>
          </div>
          {releases.length === 0 ? (
            <p className="m-0 p-5 text-[15px] text-muted">{only ? `No ${PRODUCT_NAME[only]} releases yet.` : "No releases yet."}</p>
          ) : (
            <ul className="m-0 list-none p-0">
              {releases.map((release) => (
                <li key={release.id} className="flex flex-wrap items-start gap-3 border-b border-line-soft px-5 py-4 last:border-b-0">
                  <div className="flex min-w-0 flex-[1_1_260px] flex-col gap-1">
                    <span className="flex flex-wrap items-center gap-2 text-[15px] font-bold">
                      {release.product && release.product !== "yallapp" ? `${PRODUCT_NAME[release.product]} ` : ""}
                      {release.version}
                      {release.published ? <Badge tone="success">Published</Badge> : <Badge tone="neutral">Draft</Badge>}
                      {latestIds.has(release.id) ? <Badge tone="info">Latest</Badge> : null}
                    </span>
                    <span className="text-[13px] text-muted">
                      {isWebsite(release.product) ? "Node" : "WordPress"} {release.requiresWp}+ · {isWebsite(release.product) ? "PostgreSQL" : "PHP"} {release.requiresPhp}+ · tested {release.testedWp} · {(release.size / 1024).toFixed(0)} KB ·{" "}
                      {formatDate(release.createdAt)}
                    </span>
                    <span className="font-mono text-[11px] break-all text-muted">sha256 {release.sha256}</span>
                    <p className="m-0 mt-1 text-[13px] whitespace-pre-wrap text-ink-4">{release.changelog}</p>
                  </div>
                  <div className="flex gap-2">
                    <form action={toggleReleaseAction}>
                      <input type="hidden" name="releaseId" value={release.id} />
                      <SubmitButton variant="secondary" className="h-9 px-3 text-sm">
                        {release.published ? "Unpublish" : "Publish"}
                      </SubmitButton>
                    </form>
                    {release.published ? null : (
                      <form action={deleteReleaseAction}>
                        <input type="hidden" name="releaseId" value={release.id} />
                        <SubmitButton variant="danger" className="h-9 px-3 text-sm">
                          Delete
                        </SubmitButton>
                      </form>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
      </ReadOnly>
    </>
  );
}
