"use server";

import { revalidatePath } from "next/cache";
import { recordAudit } from "@/lib/admin/audit";
import { requireAdmin } from "@/lib/auth/session";
import { getStore } from "@/lib/data";
import type { FormState } from "@/lib/forms";

const TEAM_NOTE_MAX = 1000;

const ID = /^[0-9a-f-]{36}$/i;

/** Admin › Clients › a client: the team's own note on them (never shown to the client), saved or cleared. */
export async function saveTeamNoteAction(_: FormState, formData: FormData): Promise<FormState> {
  const admin = await requireAdmin("clients.edit");
  const clientId = String(formData.get("clientId") ?? "");
  const note = String(formData.get("note") ?? "").replace(/\r\n/g, "\n").trim();
  const values = { note };
  if (note.length > TEAM_NOTE_MAX) return { ok: false, errors: { note: `Keep the note under ${TEAM_NOTE_MAX} characters.` }, values };
  const store = await getStore();
  const client = ID.test(clientId) ? await store.getClientById(clientId) : null;
  if (!client) return { ok: false, message: "This client doesn't exist any more.", values };
  const before = client.teamNote ?? null;
  await store.updateClient(client.id, { teamNote: note || null }, new Date());
  await recordAudit({ actor: admin, action: "client.team_note", target: { type: "client", id: client.id }, clientId: client.id, summary: note ? "Saved the team's note" : "Cleared the team's note", before: { teamNote: before }, after: { teamNote: note || null } });
  revalidatePath(`/admin/clients/${client.id}`);
  return { ok: true, message: note ? "Note saved." : "Note cleared.", values };
}
