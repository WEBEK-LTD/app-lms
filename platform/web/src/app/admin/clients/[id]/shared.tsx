import { randomUUID } from "node:crypto";
import { unstable_rethrow } from "next/navigation";
import { Notice } from "@/components/ui";
import type { AccountState } from "@/lib/license/status";

/** Shared by a client's page and an app's page in the admin (Admin › Clients). */

// What its actions did (`done`), said by both pages.
export { DONE, RERUN_FAILED } from "@/lib/admin/client-page";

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
