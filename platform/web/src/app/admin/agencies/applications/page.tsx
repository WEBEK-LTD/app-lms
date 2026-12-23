import type { Metadata } from "next";
import Link from "@/app/admin/link";
import { setAgencyApplicationStatusAction } from "@/app/actions/admin-agencies";
import { EmptyRow, TabLinks } from "@/app/admin/kit";
import { AdminTitle } from "@/app/admin/title";
import { DefaultSelect } from "@/components/default-select";
import { SubmitButton } from "@/components/form";
import { Icon } from "@/components/icon";
import { ReadOnly } from "@/components/read-only";
import { Badge, btn, formatDateTime } from "@/components/ui";
import { countryName } from "@/lib/account/country";
import { can } from "@/lib/admin/permissions";
import { APPLICATION_STATUS_LABEL, APPLICATION_STATUSES, CLIENT_COUNT_LABEL, makeAgencyHref } from "@/lib/agencies/apply";
import { requireAdmin } from "@/lib/auth/session";
import { getStore } from "@/lib/data";
import type { AgencyApplication, AgencyApplicationStatus } from "@/lib/data/types";

export const metadata: Metadata = { title: "Agency applications" };
export const dynamic = "force-dynamic";

const TONE: Record<AgencyApplicationStatus, "warn" | "info" | "success" | "neutral"> = { new: "warn", contacted: "info", accepted: "success", declined: "neutral" };
const LANGUAGE: Record<string, string> = { en: "English", ar: "Arabic", tr: "Turkish" };
const ERRORS: Record<string, string> = { not_found: "That application isn't there any more.", status: "Choose a status." };

/**
 * 92.11 Admin › Agencies › Applications: the agencies that applied on the
 * resellers page (/resellers), newest first, by status. Our team contacts
 * them (their email and WhatsApp are links), marks where each one is, and
 * makes an accepted one an agency with Agencies' own form, filled in from it.
 * Each change is in the audit log.
 */
export default async function AgencyApplicationsPage({ searchParams }: PageProps<"/admin/agencies/applications">) {
  const { adminRole } = await requireAdmin();
  const editable = can(adminRole, "agencies.manage");
  const query = await searchParams;
  const one = (name: string) => (typeof query[name] === "string" ? (query[name] as string) : "");
  const show: AgencyApplicationStatus | "all" = APPLICATION_STATUSES.find((s) => s === one("show")) ?? (one("show") === "all" ? "all" : "new");
  const store = await getStore();
  const [applications, counts] = await Promise.all([store.listAgencyApplications({ ...(show === "all" ? {} : { status: show }), limit: 200 }), store.countAgencyApplications()]);
  // Whether each one has a Yallapp account already, and whether it is an agency: making an agency needs the account.
  const rows = await Promise.all(
    applications.map(async (application) => {
      const user = await store.getUserByEmail(application.email);
      const client = user ? await store.getClientByUserId(user.id) : null;
      const agency = client ? await store.getAgencyByClient(client.id) : null;
      return { application, client, agency };
    }),
  );
  const done = APPLICATION_STATUSES.find((s) => s === one("done"));
  const error = ERRORS[one("error")];
  const total = APPLICATION_STATUSES.reduce((sum, s) => sum + counts[s], 0);

  return (
    <>
      <div className="flex flex-col gap-1.5">
        <Link href="/admin/agencies" className="text-sm font-semibold">
          ← Agencies
        </Link>
        <AdminTitle>Agency applications</AdminTitle>
        <span className="max-w-[760px] text-[15px] text-muted">
          Agencies that applied to resell Yallapp on the resellers page, newest first. Contact them, mark where each one is, and once you agree, make their account an agency:
          the agencies&apos; form opens filled in, and the application is marked accepted.
        </span>
      </div>

      {done ? (
        <p role="status" className="m-0 rounded-xl bg-success-bg px-4 py-3 text-sm font-semibold text-success">
          Saved: {APPLICATION_STATUS_LABEL[done].toLowerCase()}.
        </p>
      ) : null}
      {error ? (
        <p role="alert" className="m-0 rounded-xl bg-danger-bg px-4 py-3 text-sm font-semibold text-danger">
          {error}
        </p>
      ) : null}

      <TabLinks
        label="Show"
        items={[
          ...APPLICATION_STATUSES.map((s) => ({ href: `/admin/agencies/applications?show=${s}`, label: APPLICATION_STATUS_LABEL[s], count: counts[s], current: show === s })),
          { href: "/admin/agencies/applications?show=all", label: "All", count: total, current: show === "all" },
        ]}
      />

      {rows.length === 0 ? (
        <div className="rounded-2xl border border-line bg-white">
          <EmptyRow>{show === "new" ? "No new applications. They come from the resellers page." : "No applications here."}</EmptyRow>
        </div>
      ) : null}

      {rows.map(({ application, client, agency }) => (
        <ApplicationCard key={application.id} application={application} show={show} editable={editable} account={client ? { clientId: client.id, agencyId: agency?.id ?? null } : null} />
      ))}
    </>
  );
}

function ApplicationCard({
  application: a,
  show,
  editable,
  account,
}: {
  application: AgencyApplication;
  show: string;
  editable: boolean;
  /** Their Yallapp account by the email they gave, and its agency if it is one already. */
  account: { clientId: string; agencyId: string | null } | null;
}) {
  return (
    <section id={`application-${a.id}`} aria-labelledby={`h-application-${a.id}`} data-admin-application={a.id} className="flex scroll-mt-4 flex-col gap-4 rounded-2xl border border-line bg-white p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-1">
          <h2 id={`h-application-${a.id}`} className="m-0 text-[19px] font-bold break-words">
            {a.agencyName}
          </h2>
          <span className="text-sm text-muted">
            {a.name} · applied {formatDateTime(a.createdAt)} from the {LANGUAGE[a.lang] ?? a.lang} page
            {a.statusBy && a.statusAt ? ` · ${APPLICATION_STATUS_LABEL[a.status].toLowerCase()} ${formatDateTime(a.statusAt)} by ${a.statusBy}` : ""}
          </span>
        </div>
        <Badge tone={TONE[a.status]}>{APPLICATION_STATUS_LABEL[a.status]}</Badge>
      </div>

      <dl className="m-0 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-sm">
        <dt className="text-muted">Email</dt>
        <dd className="m-0 break-all">
          <a href={`mailto:${a.email}`}>{a.email}</a>
          {account ? (
            <span className="ms-2 text-muted">
              ·{" "}
              {account.agencyId ? <Link href={`/admin/agencies/${account.agencyId}`}>an agency already</Link> : <Link href={`/admin/clients/${account.clientId}`}>has a Yallapp account</Link>}
            </span>
          ) : (
            <span className="ms-2 text-muted">· no Yallapp account yet</span>
          )}
        </dd>
        <dt className="text-muted">Phone or WhatsApp</dt>
        <dd className="m-0">
          <a href={`https://wa.me/${a.phone.replace(/\D/g, "")}`} dir="ltr">
            {a.phone}
          </a>
        </dd>
        <dt className="text-muted">Country</dt>
        <dd className="m-0">{countryName(a.country, "en")}</dd>
        <dt className="text-muted">Website</dt>
        <dd className="m-0 break-all">
          {a.website ? (
            <a href={a.website} target="_blank" rel="noopener noreferrer nofollow">
              {a.website.replace(/^https?:\/\//, "")}
            </a>
          ) : (
            "None given"
          )}
        </dd>
        <dt className="text-muted">Clients</dt>
        <dd className="m-0">{CLIENT_COUNT_LABEL[a.clients]}</dd>
      </dl>

      <p className="m-0 rounded-xl bg-sand px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap break-words text-ink-2">{a.message}</p>

      <ReadOnly when={!editable} what="change applications">
        <div className="flex flex-wrap items-end gap-3">
          <form action={setAgencyApplicationStatusAction} className="flex flex-wrap items-end gap-2" data-admin-application-status="">
            <input type="hidden" name="id" value={a.id} />
            <input type="hidden" name="show" value={show} />
            <label className="flex flex-col gap-1.5 text-sm font-semibold">
              Status
              <DefaultSelect name="status" defaultValue={a.status} className="input h-11" aria-label={`Status of ${a.agencyName}'s application`}>
                {APPLICATION_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {APPLICATION_STATUS_LABEL[s]}
                  </option>
                ))}
              </DefaultSelect>
            </label>
            <SubmitButton variant="secondary" className="h-11">
              Save
            </SubmitButton>
          </form>
          {account?.agencyId || a.status === "accepted" || a.status === "declined" ? null : (
            <Link href={makeAgencyHref(a)} className={`${btn.primary} h-11`} data-admin-application-make="">
              <Icon name="business_center" size={20} />
              Make it an agency
            </Link>
          )}
        </div>
      </ReadOnly>
    </section>
  );
}
