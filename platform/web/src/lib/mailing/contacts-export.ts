import { recordAudit } from "../admin/audit";
import type { DataStore } from "../data/store";
import type { User } from "../data/types";
import { contactsCsv } from "./contacts";
import type { MailSuppressionReason } from "./types";

/**
 * 114 The contacts as a CSV file (the list's search and tag, when given),
 * with whether each gets campaigns; in the audit log. The admin's page and,
 * 326, the team's phone give the same file. Who asks is checked before.
 */
export async function exportMailContacts(store: DataStore, actor: Pick<User, "id" | "email">, filter: { query?: string | null; tag?: string | null }, now: Date): Promise<{ name: string; csv: string }> {
  const q = filter.query?.slice(0, 100).trim().toLowerCase() || "";
  const tag = filter.tag?.slice(0, 40) || "";
  const contacts = (await store.allMailContacts()).filter((c) => (!q || c.email.includes(q) || c.name.toLowerCase().includes(q) || (c.company ?? "").toLowerCase().includes(q)) && (!tag || c.tags.includes(tag)));
  const suppressed = new Map<string, MailSuppressionReason>();
  for (const email of await store.listMailSuppressed(contacts.map((c) => c.email))) {
    const found = await store.getMailSuppression(email);
    if (found) suppressed.set(email, found.reason);
  }
  const byEmail = new Map(contacts.map((c) => [c.email, c]));
  const csv = contactsCsv(contacts, (email) => suppressed.get(email) ?? (byEmail.get(email)?.unsubscribedAt ? "unsubscribed" : "subscribed"));
  await recordAudit({ actor, action: "mail.contact_export", target: { type: "mail_contact", id: null }, summary: `Exported ${contacts.length} contacts as CSV${tag ? ` (tag “${tag}”)` : ""}${q ? ` (search “${q}”)` : ""}` });
  return { name: `yallapp-contacts-${now.toISOString().slice(0, 10)}.csv`, csv };
}
