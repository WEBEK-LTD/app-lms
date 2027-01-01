import { AUDIT_ACTIONS, AUDIT_TARGETS } from "../../../admin/audit-actions";
import type { AuditEntry, AuditQuery } from "../../../data/types";
import { dayTime } from "../../../owner/content/build";
import type { Pick, Row } from "../../../owner/content/types";
import type { AdminCollection, AdminContent } from "../types";
import { row, table } from "./analytics-kit";
import { auditAction, auditTarget } from "./home-audit-words";

/** 326 Admin › Audit log: every change made in the admin, who, when, what, and the fields it changed. */

const UUID = /^[0-9a-f-]{36}$/i;
/** An entry is found again by its moment: the log is read by dates. */
export const auditId = (e: AuditEntry) => `${e.id}.${e.at.getTime()}`;
const start = (day: string) => new Date(`${day}T00:00:00Z`);
const show = (value: unknown) => (value === undefined || value === null ? "—" : typeof value === "string" ? value : JSON.stringify(value));

/** What the log is narrowed to beside its search. */
function queryOf(picked: Record<string, string>): Omit<AuditQuery, "offset" | "limit"> {
  const to = picked.to ? start(picked.to) : undefined;
  to?.setUTCDate(to.getUTCDate() + 1);
  return { action: picked.action || undefined, targetType: picked.target || undefined, targetId: picked.targetId || undefined, clientId: picked.client || undefined, from: picked.from ? start(picked.from) : undefined, to };
}

async function clientName(c: AdminContent, id: string): Promise<string> {
  const client = await c.store.getClientById(id);
  return (client && (await c.store.getUserById(client.userId))?.name) || c.w("This client", "هذا العميل", "Bu müşteri");
}

export const audit: AdminCollection = {
  id: "audit",
  icon: "list_alt",
  group: "platform",
  permission: "view",
  modern: true,
  label: (c) => c.w("Audit log", "سجل التغييرات", "Denetim günlüğü"),
  empty: (c) => c.w("No entries match.", "لا توجد سجلات مطابقة.", "Eşleşen kayıt yok."),
  head: async (c) => [
    {
      title: null,
      text: c.w(
        "Every change made in the admin, newest first. Secret values are never logged. Search by the email of who made it, or by the ID of what was changed.",
        "كل تغيير تم في لوحة الإدارة، الأحدث أولًا. لا تُسجَّل القيم السرية أبدًا. ابحث ببريد من أجرى التغيير أو بمعرّف ما تم تغييره.",
        "Yönetimde yapılan her değişiklik, en yenisi önce. Gizli değerler asla kaydedilmez. Yapanın e-postasıyla veya değişen şeyin kimliğiyle arayın.",
      ),
    },
  ],
  picksOn: "list",
  picks: async (c) => {
    const { targetId, client } = c.picked;
    const any = { value: "", label: c.w("Any", "الكل", "Hepsi") };
    const picks: Pick[] = [
      { name: "action", label: c.w("Action", "الإجراء", "Eylem"), options: [any, ...Object.keys(AUDIT_ACTIONS).map((value) => ({ value, label: auditAction(c, value) }))], value: "" },
      { name: "target", label: c.w("Target", "ما تغيّر", "Hedef"), options: [any, ...Object.keys(AUDIT_TARGETS).map((value) => ({ value, label: auditTarget(c, value) }))], value: "" },
      { name: "from", label: c.w("From", "من", "Başlangıç"), type: "date", value: "" },
      { name: "to", label: c.w("To", "إلى", "Bitiş"), type: "date", value: "" },
    ];
    // Chosen on an entry's page; each can be taken off again.
    if (targetId) picks.unshift({ name: "targetId", label: c.w("Target ID", "المعرّف", "Hedef kimliği"), options: [any, { value: targetId, label: targetId }], value: targetId });
    if (client && UUID.test(client)) picks.unshift({ name: "client", label: c.w("Client", "العميل", "Müşteri"), options: [any, { value: client, label: await clientName(c, client) }], value: client });
    return picks;
  },
  searches: true,
  pages: async (c, { search, page, perPage }) => {
    const query = { ...queryOf(c.picked), offset: (page - 1) * perPage, limit: perPage };
    let found = await c.store.listAuditEntries({ ...query, actor: search ?? undefined });
    // No one of that email: it is what was changed.
    if (search && !found.total) found = await c.store.listAuditEntries({ ...query, targetId: search });
    return {
      total: found.total,
      rows: found.items.map((e): Row => ({ id: auditId(e), title: auditAction(c, e.action), subtitle: e.summary, meta: [e.actorEmail, `${dayTime(c, e.at)} UTC`, auditTarget(c, e.targetType)] })),
    };
  },
  detail: async (c, id) => {
    const [number, at] = id.split(".").map(Number);
    if (!Number.isSafeInteger(number) || !Number.isSafeInteger(at)) return null;
    const { items } = await c.store.listAuditEntries({ from: new Date(at! - 1000), to: new Date(at! + 1000), offset: 0, limit: 500 });
    const e = items.find((x) => x.id === number);
    if (!e) return null;
    const keys = [...new Set([...Object.keys(e.changes?.before ?? {}), ...Object.keys(e.changes?.after ?? {})])];
    const only = { client: "", targetId: "", action: "", target: "", from: "", to: "" };
    return {
      title: auditAction(c, e.action),
      subtitle: e.summary,
      sections: [
        {
          title: null,
          facts: [
            { label: c.w("When", "متى", "Ne zaman"), value: `${dayTime(c, e.at)} UTC` },
            { label: c.w("Who", "من", "Kim"), value: e.actorEmail, kind: "email" },
            { label: c.w("Target", "ما تغيّر", "Hedef"), value: auditTarget(c, e.targetType) },
            e.targetId ? { label: c.w("Target ID", "المعرّف", "Hedef kimliği"), value: e.targetId, kind: "code" } : null,
            e.clientId ? { label: c.w("Client", "العميل", "Müşteri"), value: await clientName(c, e.clientId), to: { collection: "clients", item: e.clientId } } : null,
          ],
        },
        keys.length > 0 ? { title: c.w("Changed fields", "الحقول التي تغيّرت", "Değişen alanlar"), table: table([c.w("Field", "الحقل", "Alan"), c.w("Before", "قبل", "Önce"), c.w("After", "بعد", "Sonra")], keys.map((key) => row([key, show(e.changes?.before?.[key]), show(e.changes?.after?.[key])]))) } : { title: null },
        {
          title: c.w("In the log", "في السجل", "Günlükte"),
          facts: [
            e.targetId ? { label: c.w("The same target", "الهدف نفسه", "Aynı hedef"), value: c.w("Every change to it", "كل التغييرات عليه", "Tüm değişiklikleri"), to: { collection: "audit", picks: { ...only, target: e.targetType, targetId: e.targetId } } } : null,
            e.clientId ? { label: c.w("The same client", "العميل نفسه", "Aynı müşteri"), value: c.w("Every change for them", "كل التغييرات لهذا العميل", "Bu müşteri için tüm değişiklikler"), to: { collection: "audit", picks: { ...only, client: e.clientId } } } : null,
            { label: c.w("The same action", "الإجراء نفسه", "Aynı eylem"), value: c.w("Every time it was done", "كل مرة تم فيها", "Yapıldığı her sefer"), to: { collection: "audit", picks: { ...only, action: e.action } } },
          ],
        },
      ],
    };
  },
};
