import type { Metadata } from "next";
import { checkMailboxAction, removeMailboxAction, saveMailboxPeopleAction, turnMailboxAction } from "@/app/actions/admin-mailboxes";
import { EmptyRow } from "@/app/admin/kit";
import { AdminTitle } from "@/app/admin/title";
import { SubmitButton } from "@/components/form";
import { Icon } from "@/components/icon";
import { Badge, formatDateTime, Notice } from "@/components/ui";
import { can, ROLE_LABELS, type AdminRole } from "@/lib/admin/permissions";
import { listTeam } from "@/lib/admin/team";
import { requireAdmin } from "@/lib/auth/session";
import { getStore } from "@/lib/data";
import { mailboxesOf } from "@/lib/staff/mail/boxes";
import { getStaffStore } from "@/lib/staff/store/server";
import type { Mailbox } from "@/lib/staff/types";
import { ConfirmButton, MailboxForm, type MailboxValues } from "./forms";

export const metadata: Metadata = { title: "Mailboxes" };
export const dynamic = "force-dynamic";

/** The mailbox's settings for its form: never its password. */
const valuesOf = (m: Mailbox): MailboxValues => ({
  id: m.id,
  name: m.name,
  address: m.address,
  colour: m.colour,
  signature: m.signature ?? "",
  imap_host: m.imapHost,
  imap_port: String(m.imapPort),
  smtp_host: m.smtpHost,
  smtp_port: String(m.smtpPort),
  username: m.username,
});

interface TeamPerson {
  id: string;
  name: string;
  email: string;
  role: AdminRole;
}

function State({ m }: { m: Mailbox }) {
  if (!m.enabled) return <Badge tone="neutral">Off</Badge>;
  if (m.error?.stopped) return <Badge tone="danger">Needs its password</Badge>;
  if (m.error) return <Badge tone="warn">Trying again</Badge>;
  return m.lastOkAt ? <Badge tone="success">Connected</Badge> : <Badge tone="info">First check</Badge>;
}

/** Who uses a team mailbox: the owners always, and whoever is ticked. */
function People({ team, chosen }: { team: TeamPerson[]; chosen: ReadonlySet<string> }) {
  return (
    <div className="flex flex-wrap gap-2">
      {team.map((p) => (
        <label key={p.id} className="flex cursor-pointer items-center gap-2 rounded-full border border-line px-3 py-1.5 text-sm transition-colors has-checked:border-midnight has-checked:bg-sand has-disabled:cursor-default">
          <input type="checkbox" name="people" value={p.id} defaultChecked={p.role === "owner" || chosen.has(p.id)} disabled={p.role === "owner"} className="h-4 w-4 accent-midnight" />
          <bdi className="font-semibold">{p.name}</bdi>
          <span className="text-xs text-muted">{ROLE_LABELS[p.role]}</span>
        </label>
      ))}
    </div>
  );
}

function MailboxCard({ m, people }: { m: Mailbox; people: React.ReactNode }) {
  return (
    <li data-mailbox={m.id} className="flex flex-col gap-4 rounded-2xl border border-line bg-white p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span aria-hidden="true" className="flex h-10 w-10 flex-none items-center justify-center rounded-xl bg-sand">
            <span className="h-3.5 w-3.5 rounded-full" style={{ backgroundColor: m.colour }} />
          </span>
          <div className="flex min-w-0 flex-col">
            <h3 className="m-0 truncate text-[16px] font-bold">
              <bdi>{m.name}</bdi>
            </h3>
            <span className="truncate text-sm text-muted">{m.address}</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <State m={m} />
          {m.lastOkAt ? <span className="text-xs text-muted">Last checked {formatDateTime(m.lastCheckedAt)}</span> : null}
        </div>
      </div>
      {m.error && m.enabled ? (
        <Notice tone={m.error.stopped ? "danger" : "warn"} icon="warning">
          {m.error.text}
          {m.error.stopped ? " The tries stopped so its host doesn't lock the address: type the password again under Settings, or try again." : ""}
        </Notice>
      ) : null}
      {people}
      <details className="group/settings rounded-xl border border-line-soft">
        <summary className="flex cursor-pointer list-none items-center gap-2 px-4 py-3 text-sm font-semibold">
          <Icon name="settings" size={18} />
          Settings and password
          <Icon name="expand_more" size={18} className="ms-auto transition-transform group-open/settings:rotate-180" />
        </summary>
        <div className="border-t border-line-soft p-4">
          <MailboxForm values={valuesOf(m)} />
        </div>
      </details>
      <div className="flex flex-wrap gap-2">
        <form action={checkMailboxAction}>
          <input type="hidden" name="id" value={m.id} />
          <SubmitButton variant="pill" className="h-9" pendingText="Checking…" disabled={!m.enabled}>
            <Icon name="refresh" size={16} />
            {m.error ? "Try again" : "Check now"}
          </SubmitButton>
        </form>
        <form action={turnMailboxAction}>
          <input type="hidden" name="id" value={m.id} />
          <input type="hidden" name="enabled" value={m.enabled ? "0" : "1"} />
          <SubmitButton variant="pill" className="h-9">
            {m.enabled ? "Turn off" : "Turn on"}
          </SubmitButton>
        </form>
        <form action={removeMailboxAction} className="ms-auto">
          <input type="hidden" name="id" value={m.id} />
          <ConfirmButton ask={`Remove ${m.address} from Yallapp? Its email stays on its own server; the drafts and who answered what are deleted here.`}>Remove</ConfirmButton>
        </form>
      </div>
    </li>
  );
}

/** 301 The team's mailboxes in Yallapp Business: connected here or on the phone, who uses each, and each person's own. */
export default async function MailboxesPage({ searchParams }: PageProps<"/admin/mailboxes">) {
  const admin = await requireAdmin();
  const query = await searchParams;
  const manage = can(admin.adminRole, "mailboxes.manage");
  const [store, staff] = await Promise.all([getStore(), getStaffStore()]);
  const [all, uses, members, mine] = await Promise.all([staff.listMailboxes(), staff.listMailboxPeople(), listTeam(store), mailboxesOf(staff, { id: admin.id, role: admin.adminRole })]);
  const team: TeamPerson[] = members.flatMap((t) => (t.userId ? [{ id: t.userId, name: t.name, email: t.email, role: t.role }] : []));
  const teamBoxes = all.filter((m) => !m.ownerUserId);
  const own = mine.filter((m) => m.ownerUserId);
  const others = all.filter((m) => m.ownerUserId && m.ownerUserId !== admin.id);
  const usersOf = (id: string) => new Set(uses.filter((u) => u.mailboxId === id).map((u) => u.userId));
  return (
    <>
      <div className="flex flex-col gap-1.5">
        <AdminTitle>Mailboxes</AdminTitle>
        <span className="max-w-[820px] text-[15px] text-muted">
          The email the team reads and answers in Yallapp Business. Someone who uses several sees them together, or one at a time. A new email is noticed in about a minute or two. We keep the text of the last 90 days; everything stays on the mail server.
        </span>
      </div>
      {typeof query.error === "string" ? (
        <Notice tone="danger" icon="error" role="alert">
          {query.error.slice(0, 200)}
        </Notice>
      ) : null}

      <section aria-labelledby="h-team-boxes" className="flex flex-col gap-3">
        <h2 id="h-team-boxes" className="m-0 text-[19px] font-bold">
          The team&apos;s
        </h2>
        {manage ? (
          <>
            {teamBoxes.length ? (
              <ul className="m-0 flex list-none flex-col gap-3 p-0">
                {teamBoxes.map((m) => (
                  <MailboxCard
                    key={m.id}
                    m={m}
                    people={
                      <form action={saveMailboxPeopleAction} className="flex flex-col gap-3 rounded-xl bg-sand/50 p-4">
                        <input type="hidden" name="id" value={m.id} />
                        <span className="text-sm font-semibold">Who uses it</span>
                        <People team={team} chosen={usersOf(m.id)} />
                        <div>
                          <SubmitButton variant="pill" className="h-9">
                            Save who uses it
                          </SubmitButton>
                        </div>
                      </form>
                    }
                  />
                ))}
              </ul>
            ) : (
              <div className="rounded-2xl border border-line bg-white">
                <EmptyRow icon="inbox">No mailbox is connected yet. Add the first one below.</EmptyRow>
              </div>
            )}
            <details open={teamBoxes.length === 0} className="group/add rounded-2xl border border-line bg-white">
              <summary className="flex cursor-pointer list-none items-center gap-2 p-5 text-[15px] font-bold">
                <Icon name="add" size={20} />
                Add a team mailbox
                <Icon name="expand_more" size={20} className="ms-auto transition-transform group-open/add:rotate-180" />
              </summary>
              <div className="border-t border-line-soft p-5">
                <MailboxForm
                  people={
                    <div className="flex flex-col gap-2">
                      <span className="text-sm font-semibold">Who uses it</span>
                      <People team={team} chosen={new Set()} />
                    </div>
                  }
                />
              </div>
            </details>
          </>
        ) : (
          <ul className="m-0 flex list-none flex-col gap-2 p-0">
            {mine.filter((m) => !m.ownerUserId).map((m) => (
              <li key={m.id} className="flex items-center gap-3 rounded-2xl border border-line bg-white px-5 py-3.5">
                <span aria-hidden="true" className="h-3 w-3 rounded-full" style={{ backgroundColor: m.colour }} />
                <bdi className="font-semibold">{m.name}</bdi>
                <span className="truncate text-sm text-muted">{m.address}</span>
                <span className="ms-auto">
                  <State m={m} />
                </span>
              </li>
            ))}
            {mine.some((m) => !m.ownerUserId) ? null : <li className="text-[15px] text-muted">You don&apos;t use a team mailbox yet. An owner of the team chooses who uses each.</li>}
          </ul>
        )}
      </section>

      <section aria-labelledby="h-own-boxes" className="flex flex-col gap-3">
        <div className="flex flex-col gap-0.5">
          <h2 id="h-own-boxes" className="m-0 text-[19px] font-bold">
            Your own
          </h2>
          <span className="text-sm text-muted">Sign in to a mailbox of yours. Only you read it; the team&apos;s owners see that it&apos;s connected and can remove it.</span>
        </div>
        {own.length ? (
          <ul className="m-0 flex list-none flex-col gap-3 p-0">
            {own.map((m) => (
              <MailboxCard key={m.id} m={m} people={null} />
            ))}
          </ul>
        ) : null}
        <details className="group/own rounded-2xl border border-line bg-white">
          <summary className="flex cursor-pointer list-none items-center gap-2 p-5 text-[15px] font-bold">
            <Icon name="add" size={20} />
            Connect a mailbox of yours
            <Icon name="expand_more" size={20} className="ms-auto transition-transform group-open/own:rotate-180" />
          </summary>
          <div className="border-t border-line-soft p-5">
            <MailboxForm personal />
          </div>
        </details>
      </section>

      {manage && others.length ? (
        <section aria-labelledby="h-others" className="flex flex-col gap-3">
          <h2 id="h-others" className="m-0 text-[19px] font-bold">
            Other people&apos;s own
          </h2>
          <ul className="m-0 flex list-none flex-col gap-2 p-0">
            {others.map((m) => (
              <li key={m.id} className="flex flex-wrap items-center gap-3 rounded-2xl border border-line bg-white px-5 py-3">
                <Icon name="lock" size={18} className="text-muted" />
                <span className="font-semibold">{m.address}</span>
                <span className="text-sm text-muted">
                  <bdi>{team.find((t) => t.id === m.ownerUserId)?.name ?? "Someone who left"}</bdi>; read only by them
                </span>
                <form action={removeMailboxAction} className="ms-auto">
                  <input type="hidden" name="id" value={m.id} />
                  <ConfirmButton ask={`Remove ${m.address} from Yallapp? Its email stays on its own server.`}>Remove</ConfirmButton>
                </form>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </>
  );
}
