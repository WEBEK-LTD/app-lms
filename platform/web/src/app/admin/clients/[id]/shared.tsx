import { randomUUID } from "node:crypto";
import { unstable_rethrow } from "next/navigation";
import { Notice } from "@/components/ui";
import type { AccountState } from "@/lib/license/status";

/** Shared by a client's page and an app's page in the admin (Admin › Clients). */

export const DONE: Record<string, string> = {
  // 132.112–132.115 Apps moved and copied, plans moved.
  moved: "The app moved into this account. Both accounts were emailed and the move is in both audit logs.",
  "plan-moved": "The plan moved. Both accounts were emailed and the move is in both audit logs.",
  copied: "The app was copied into this account. It starts without a plan, like a new app.",
  "copied-media": "The app was copied into this account, but some Media files couldn't be copied: the audit log names them.",
  // 125 VIP
  manager: "Account manager saved.",
  call: "Call saved.",
  // 51 Storage packs added or removed by the team.
  "storage-added": "Storage pack added.",
  "storage-removed": "Storage pack removed.",
  "storage-removed-renews": "Storage pack removed. The plan renews on its own with this pack in its price, so it's charged and given again with the next period: to end it, stop that renewal under Payments.",
  "storage-refused": "The storage pack wasn't changed: check the pack and the date.",
  activated: "Activated. The license key was emailed to the client.",
  renewed: "Saved. The client was emailed the new date.",
  suspended: "Suspended. The plugin now reports the license as suspended.",
  reinstated: "Reinstated.",
  regenerated: "New license key created. The old key no longer works.",
  released: "The license was released from its website.",
  hosted: "The app now uses the hosted API. The client chooses where its content comes from on their Website step; its next build signs customers in through Yallapp.",
  "wordpress-ready": "The app now gets its content from the client's new WordPress site. The client was emailed and sees a notice on their dashboard.",
  unhosted: "The app no longer uses the hosted API. The client chooses a website on their Website step.",
  rerun: "The build is queued again.",
  "signed-out": "The app user was signed out of every device.",
  "user-deleted": "The app user was deleted with their devices and notifications.",
  "license-sent": "The activation email was sent again.",
  "password-sent": "A password link was emailed to the client.",
};

export const RERUN_FAILED: Record<string, string> = {
  setup_incomplete: "The build can't run: the app setup isn't complete.",
  license_inactive: "The build can't run: the app's plan isn't active.",
  build_running: "The build can't run: another build is in progress.",
  version_too_low: "The build can't run: a newer version was built since.",
  invalid_config: "The build can't run: some app details aren't valid.",
  // 110.2
  samples: "The build can't run: the app still has sample entries. The client removes them, or edits them to make them theirs, before it goes to the stores.",
};

export const USERS_PER_PAGE = 10;

export function stateTone(state: AccountState) {
  return state === "active" ? "success" : state === "pending" ? "warn" : "danger";
}

export function isoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function Card({
  id,
  title,
  children,
  aside,
  level = 2,
}: {
  id: string;
  title: string;
  children: React.ReactNode;
  aside?: React.ReactNode;
  level?: 2 | 3;
}) {
  const Heading = level === 2 ? "h2" : "h3";
  return (
    <section aria-labelledby={id} className="flex min-w-0 flex-col gap-3.5 rounded-2xl border border-line bg-white p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Heading id={id} className="m-0 text-[19px] font-bold">
          {title}
        </Heading>
        {aside}
      </div>
      {children}
    </section>
  );
}

export function Facts({ rows }: { rows: [string, React.ReactNode][] }) {
  return (
    <dl className="m-0 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-sm">
      {rows.map(([label, value]) => (
        <div key={label} className="contents">
          <dt className="text-muted">{label}</dt>
          <dd className="m-0 min-w-0 break-words">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

/**
 * What a panel of the page reads, asked for before the panel waits for it:
 * marked as handled now, so a read that fails before its panel waits isn't
 * an unhandled rejection; the panel gets the failure when it waits.
 */
export function settled<T>(load: Promise<T>): Promise<T> {
  load.catch(() => undefined);
  return load;
}

/** Logs what failed on the page, with a short reference the panel shows, to find it in the server's log. */
export function logFailure(what: string, clientId: string, error: unknown): string {
  const reference = randomUUID().slice(0, 8);
  console.error(`[admin/client] ${what} failed for client ${clientId} (ref ${reference}):`, error);
  return reference;
}

/**
 * One panel of the page, made on its own: when what it reads or works out
 * fails, the panel says so in place and the rest of the page still shows,
 * rather than the site's error page for the whole client. Next's own
 * signals (not found, redirects, dynamic rendering) go through.
 */
export async function panel(clientId: string, card: { id: string; title: string; level?: 2 | 3 }, make: () => React.ReactNode | Promise<React.ReactNode>): Promise<React.ReactNode> {
  try {
    return await make();
  } catch (error) {
    unstable_rethrow(error);
    const reference = logFailure(card.title, clientId, error);
    return (
      <Card id={card.id} title={card.title} level={card.level}>
        <Notice tone="danger" icon="error" role="alert">
          This part of the page couldn&apos;t load. The rest of the client&apos;s page is shown. The server log has the error under reference {reference}.
        </Notice>
      </Card>
    );
  }
}

/** A setting the page reads, else its default when it can't be read (logged). */
export async function orElse<T>(what: string, clientId: string, load: () => Promise<T>, fallback: () => T): Promise<T> {
  try {
    return await load();
  } catch (error) {
    unstable_rethrow(error);
    logFailure(what, clientId, error);
    return fallback();
  }
}
