import { appLabel } from "@/lib/app/label";
import type { Metadata } from "next";
import Link from "@/app/admin/link";
import { markBuildFailedAction } from "@/app/actions/admin-builds";
import { BuildBadge } from "@/components/build-status";
import { BuildCause } from "@/app/admin/builds/build-cause";
import { SubmitButton } from "@/components/form";
import { Notice, formatDateTime } from "@/components/ui";
import { adminCan, requireAdmin } from "@/lib/auth/session";
import { failureReason, formatDuration, isStalled } from "@/lib/builds/view";
import { getStore } from "@/lib/data";
import type { BuildStatus } from "@/lib/data/types";
import { adminFileHref, artifactLinks, FILES_NOT_CONFIGURED } from "@/lib/files";
import { AdminTitle } from "@/app/admin/title";
import { EmptyRow, MiniStats, tabClass, tabsBox } from "@/app/admin/kit";
import { buildStats } from "@/lib/admin/overview";

export const metadata: Metadata = { title: "Build queue" };

/** 195 Each id's record, `LOOKUPS_AT_ONCE` queries at a time. */
const LOOKUPS_AT_ONCE = 10;
async function lookUp<T>(ids: readonly string[], get: (id: string) => Promise<T>): Promise<Map<string, T>> {
  const found = new Map<string, T>();
  for (let i = 0; i < ids.length; i += LOOKUPS_AT_ONCE) {
    const chunk = ids.slice(i, i + LOOKUPS_AT_ONCE);
    const values = await Promise.all(chunk.map(get));
    chunk.forEach((id, j) => found.set(id, values[j]!));
  }
  return found;
}

const TABS: { id: BuildStatus | "all"; label: string }[] = [
  { id: "queued", label: "Queued" },
  { id: "building", label: "Building" },
  { id: "failed", label: "Didn't finish" },
  { id: "ready", label: "Ready" },
  { id: "all", label: "All" },
];

export default async function BuildQueuePage({ searchParams }: PageProps<"/admin/builds">) {
  await requireAdmin();
  const query = await searchParams;
  const status = TABS.find((tab) => tab.id === query.status)?.id ?? "queued";
  const store = await getStore();
  // The queue reads oldest first, like the pipeline; finished builds newest first, so the latest are always on the page.
  const builds = await store.listBuilds({ status: status === "all" ? undefined : status, limit: 200, newestFirst: status !== "queued" && status !== "building" });
  const mayManage = await adminCan("builds.manage");
  // 195 Each client, its user and each app looked up once, a few at a time: up to 200 builds, three lookups each at
  // once, held the database connection past its queue ("Queue limit reached") and failed the page.
  const clients = await lookUp([...new Set(builds.map((b) => b.clientId))], (id) => store.getClientById(id));
  const users = await lookUp([...new Set([...clients.values()].flatMap((c) => (c ? [c.userId] : [])))], (id) => store.getUserById(id));
  const apps = await lookUp([...new Set(builds.map((b) => b.appId))], (id) => store.getAppById(id));
  const rows = builds.map((build) => {
    const client = clients.get(build.clientId) ?? null;
    const user = client ? (users.get(client.userId) ?? null) : null;
    return { build, name: user?.name ?? "Unknown client", appName: appLabel(apps.get(build.appId) ?? null) };
  });
  const now = new Date();
  // The last 7 days at a glance, whatever tab is open.
  const week = buildStats(await store.listBuildsSince(new Date(now.getTime() - 7 * 86_400_000)), now, 7);

  return (
    <>
      <div className="flex flex-col gap-1.5">
        <AdminTitle>Build queue</AdminTitle>
        <span className="text-[15px] text-muted">
          The build pipeline picks up queued builds from <code>GET /api/v1/builds/queue</code> and reports progress back. A build that reports nothing for
          hours has stopped: mark it as not finished so the client can start it again.
        </span>
      </div>
      {query.download === "unavailable" ? (
        <Notice tone="warn" icon="warning" role="alert">
          That file isn&apos;t available: it isn&apos;t in the build, or download links aren&apos;t configured (FILES_SIGNING_SECRET).
        </Notice>
      ) : null}
      <section aria-label="The last 7 days">
        <MiniStats
          columns={5}
          items={[
            { label: "Queued, 7 days", value: week.queued, href: "/admin/builds?status=queued" },
            { label: "Building", value: week.running, href: "/admin/builds?status=building" },
            { label: "Didn't finish", value: week.failed, href: "/admin/builds?status=failed", tone: week.failed ? "danger" : "neutral" },
            { label: "Ready", value: week.ready, href: "/admin/builds?status=ready", tone: "success" },
            { label: "Success rate", value: week.successRate === null ? "–" : `${week.successRate}%` },
          ]}
        />
      </section>
      <nav aria-label="Build status" className={tabsBox}>
        {TABS.map((tab) => (
          <Link
            key={tab.id}
            href={`/admin/builds?status=${tab.id}`}
            aria-current={status === tab.id ? "page" : undefined}
            className={tabClass(status === tab.id)}
          >
            {tab.label}
          </Link>
        ))}
      </nav>
      <section aria-label="Builds" className="relative overflow-x-auto rounded-2xl border border-line bg-white">
        {rows.length === 0 ? (
          <EmptyRow>No builds here.</EmptyRow>
        ) : (
          <table className="w-full min-w-[980px] border-collapse text-sm">
            <thead>
              <tr className="bg-sand text-left text-muted">
                <th scope="col" className="px-4 py-3 font-semibold">Client</th>
                <th scope="col" className="px-4 py-3 font-semibold">Build</th>
                <th scope="col" className="px-4 py-3 font-semibold">Times</th>
                <th scope="col" className="px-4 py-3 font-semibold">Status</th>
                <th scope="col" className="px-4 py-3 font-semibold">Files</th>
                <th scope="col" className="px-4 py-3 font-semibold">Build ID</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(({ build, name, appName }) => {
                const stalled = isStalled(build, now);
                return (
                  <tr key={build.id} className="border-t border-line-soft align-top">
                    <td className="px-4 py-3">
                      <Link href={`/admin/clients/${build.clientId}/apps/${build.appId}`}>{name}</Link>
                      <span className="block text-xs text-muted">{appName}</span>
                    </td>
                    <td className="px-4 py-3">
                      #{build.number} · {build.versionName} ({build.versionCode})
                      {build.autoPublish ? <span className="block text-xs text-muted">Auto-publish</span> : null}
                    </td>
                    <td className="px-4 py-3 text-xs">
                      <span className="block">Queued {formatDateTime(build.createdAt)}</span>
                      {build.startedAt ? <span className="block">Started {formatDateTime(build.startedAt)}</span> : null}
                      {build.finishedAt ? <span className="block">Finished {formatDateTime(build.finishedAt)}</span> : null}
                      {formatDuration(build.startedAt, build.finishedAt) ? <span className="block text-muted">Took {formatDuration(build.startedAt, build.finishedAt)}</span> : null}
                    </td>
                    <td className="px-4 py-3">
                      <BuildBadge status={build.status} />
                      {stalled ? <span className="mt-1 block text-xs font-semibold text-warn">Stalled: no report for hours</span> : null}
                      {build.status === "failed" ? (
                        <span className="mt-1 block max-w-[280px] text-xs text-muted">{failureReason(build)}</span>
                      ) : build.message ? (
                        <span className="mt-1 block max-w-[280px] text-xs text-muted">{build.message}</span>
                      ) : null}
                      {/* 151 The technical cause: the reason code, what it means, the build's output. */}
                      <BuildCause build={build} />
                      {build.logUrl ? (
                        <a href={build.logUrl} className="mt-1 block text-xs">
                          Build log
                        </a>
                      ) : null}
                      {(build.status === "queued" || build.status === "building") && mayManage ? (
                        <form action={markBuildFailedAction} className="mt-2">
                          <input type="hidden" name="buildId" value={build.id} />
                          <SubmitButton variant="secondary" className="h-8 px-3 text-[13px]" pendingText="Closing…">
                            Mark as not finished<span className="sr-only"> (build #{build.number} of {appName})</span>
                          </SubmitButton>
                        </form>
                      ) : null}
                    </td>
                    <td className="px-4 py-3">
                      <BuildFiles buildId={build.id} links={artifactLinks(build.artifacts, now)} />
                    </td>
                    <td className="px-4 py-3 font-mono text-xs break-all">{build.id}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </section>
    </>
  );
}

/** Each link is signed when clicked (/api/admin/builds/…), so it never expires on an open page. */
function BuildFiles({ buildId, links }: { buildId: string; links: ReturnType<typeof artifactLinks> }) {
  if (links.length === 0) return <span className="text-muted">None yet</span>;
  const disabled = links.some((link) => link.href === null);
  return (
    <div className="flex flex-col gap-1">
      <ul className="m-0 flex list-none flex-col gap-1 p-0">
        {links.map((link, i) => (
          <li key={`${link.kind}-${i}`}>
            {link.href ? <a href={adminFileHref(buildId, link.kind)}>{link.label}</a> : <span className="text-muted">{link.label}</span>}
          </li>
        ))}
      </ul>
      {disabled ? <span className="text-xs text-muted">{FILES_NOT_CONFIGURED}</span> : null}
    </div>
  );
}
