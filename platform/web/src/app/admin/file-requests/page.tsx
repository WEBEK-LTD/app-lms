import type { Metadata } from "next";
import Link from "@/app/admin/link";
import { Badge, formatDate, formatDateTime, Notice } from "@/components/ui";
import { appLabel } from "@/lib/app/label";
import { adminCan, requireAdmin } from "@/lib/auth/session";
import { FILE_OPEN_DAYS, requestedFileName } from "@/lib/builds/file-requests";
import { getStore } from "@/lib/data";
import type { FileRequest, FileRequestStatus } from "@/lib/data/types";
import { isLifetimeEnd } from "@/lib/billing/periods";
import { appTrial } from "@/lib/billing/trial";
import { effectivePlans } from "@/lib/entitlements";
import { appPlanActive } from "@/lib/license/status";
import { planName } from "@/lib/plans";
import { AnswerForm } from "./forms";
import { AdminTitle } from "@/app/admin/title";
import { EmptyRow, tabClass, tabsBox } from "@/app/admin/kit";

export const metadata: Metadata = { title: "File requests" };
export const dynamic = "force-dynamic";

const TABS = [
  { id: "pending", label: "To answer" },
  { id: "approved", label: "Approved" },
  { id: "rejected", label: "Rejected" },
  { id: "all", label: "All" },
] as const;

const STATUS_LABEL: Record<FileRequestStatus, string> = { pending: "Waiting", approved: "Approved", rejected: "Rejected" };
const STATUS_TONE = { pending: "warn", approved: "success", rejected: "neutral" } as const;

/**
 * 316 The Android upload key and the iPhone app's file, asked for by clients
 * on Builds & downloads: nobody but our team can download them until a
 * request is approved here (lib/builds/file-requests.ts). Each one with who
 * asked, what for, and whether the app has a running plan.
 */
export default async function FileRequestsPage({ searchParams }: PageProps<"/admin/file-requests">) {
  await requireAdmin();
  const query = await searchParams;
  const tab = TABS.find((t) => t.id === query.show)?.id ?? "pending";
  const store = await getStore();
  const now = new Date();
  const [listed, mayAnswer, plans] = await Promise.all([store.listFileRequests(tab === "all" ? [] : [tab], 200), adminCan("builds.manage"), effectivePlans(store)]);
  // Oldest first while they wait, so nobody is forgotten.
  const requests = tab === "pending" ? [...listed].reverse() : listed;
  const apps = new Map<string, { name: string; plan: { active: boolean; trial: boolean; name: string | null; until: Date | null } }>();
  for (const id of new Set(requests.map((r) => r.appId))) {
    const app = await store.getAppById(id);
    const license = app ? await store.getLicenseForApp(app.clientId, app.id) : null;
    apps.set(id, { name: appLabel(app), plan: { active: app ? await appPlanActive(store, app, now) : false, trial: app ? (await appTrial(store, app)) !== null : false, name: license?.plan ? planName(license.plan, plans) : null, until: license?.expiresAt ?? null } });
  }
  const state = (r: FileRequest) =>
    r.status === "approved" && r.openUntil
      ? r.openUntil > now
        ? `Open until ${formatDateTime(r.openUntil)}`
        : `Closed ${formatDateTime(r.openUntil)}`
      : null;

  return (
    <>
      <div className="flex flex-col gap-1.5">
        <AdminTitle>File requests</AdminTitle>
        <span className="max-w-[860px] text-[15px] text-muted">
          Clients asking for their Android upload key or their iPhone app&apos;s file (.ipa). With these an app can be updated without Yallapp, so nobody but our
          team can download them until you approve a request. An approved file opens for {FILE_OPEN_DAYS} days; the client is emailed either way.
        </span>
      </div>
      {query.answered === "approved" ? (
        <Notice tone="success" icon="check_circle" role="status">
          Approved: they can download the file for {FILE_OPEN_DAYS} days, and were emailed.
        </Notice>
      ) : null}
      {query.answered === "rejected" ? (
        <Notice tone="success" icon="check_circle" role="status">
          Rejected: the file stays closed, and they were emailed.
        </Notice>
      ) : null}
      <nav aria-label="Show" className={tabsBox}>
        {TABS.map((t) => (
          <Link key={t.id} href={`/admin/file-requests?show=${t.id}`} aria-current={tab === t.id ? "page" : undefined} className={tabClass(tab === t.id)}>
            {t.label}
          </Link>
        ))}
      </nav>
      {requests.length === 0 ? (
        <div className="rounded-2xl border border-line bg-white">
          <EmptyRow>No requests here.</EmptyRow>
        </div>
      ) : null}
      {requests.map((request) => {
        const app = apps.get(request.appId)!;
        const file = requestedFileName(request);
        const open = state(request);
        return (
          <section key={request.id} aria-label={`${file} · ${app.name}`} data-file-request={request.id} className="flex flex-col gap-4 rounded-2xl border border-line bg-white p-5 sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex min-w-0 flex-col gap-1">
                <h2 className="m-0 text-[19px] font-bold">{file}</h2>
                <span className="text-sm break-words text-muted">
                  <Link href={`/admin/clients/${request.clientId}/apps/${request.appId}`}>{app.name}</Link> · {request.askedName} (
                  <Link href={`/admin/clients/${request.clientId}`} className="break-all">
                    {request.askedBy}
                  </Link>
                  )
                </span>
                <span className="text-xs text-muted">
                  Asked {formatDateTime(request.askedAt)}
                  {request.answeredAt ? ` · ${STATUS_LABEL[request.status]} ${formatDateTime(request.answeredAt)} by ${request.answeredBy ?? "unknown"}` : ""}
                  {open ? ` · ${open}` : ""}
                  {request.downloads ? ` · Downloaded ${request.downloads === 1 ? "once" : `${request.downloads} times`}, last ${formatDateTime(request.downloadedAt)}` : ""}
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                <Badge tone={STATUS_TONE[request.status]}>{STATUS_LABEL[request.status]}</Badge>
                <Badge tone={app.plan.active ? "success" : "danger"}>
                  {app.plan.active ? `${app.plan.trial ? "Free trial" : "Plan"}: ${app.plan.name ?? "active"}${app.plan.until ? (isLifetimeEnd(app.plan.until) ? ", for life" : `, until ${formatDate(app.plan.until)}`) : ""}` : "No running plan"}
                </Badge>
              </div>
            </div>
            {request.note ? (
              <p className="m-0 text-sm whitespace-pre-wrap text-ink-3">
                <strong>What for:</strong> {request.note}
              </p>
            ) : null}
            {request.answer ? (
              <p className="m-0 text-sm whitespace-pre-wrap text-ink-3">
                <strong>We told them:</strong> {request.answer}
              </p>
            ) : null}
            {request.status === "pending" && mayAnswer ? <AnswerForm id={request.id} file={`${file}, ${app.name}`} days={FILE_OPEN_DAYS} /> : null}
          </section>
        );
      })}
    </>
  );
}
