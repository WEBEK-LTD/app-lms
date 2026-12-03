"use server";

import { appsOf, avatarTone, clientHealth, initials } from "@/lib/admin/command-centre";
import { isSearchScope, searchClients, type SearchField } from "@/lib/admin/client-search";
import { shownLicenseKey } from "@/lib/admin/clients";
import { can } from "@/lib/admin/permissions";
import { requireAdmin } from "@/lib/auth/session";
import { getStore } from "@/lib/data";
import type { ClientRow } from "@/lib/data/store";
import { encryptionKey } from "@/lib/env";
import { hitRateLimit, RATE_LIMITS } from "@/lib/rate-limit";

/** One client as the search palette shows it: only what the palette needs, never a license key. */
export interface PaletteClient {
  id: string;
  name: string;
  initials: string;
  tone: 1 | 2 | 3 | 4 | 5;
  /** "Live", "Pending", "Renew soon", "Expired", "Suspended". */
  status: string;
  statusTone: "ok" | "info" | "warn" | "bad" | "muted";
  /** "Name: Leila Aksoy", or the client's site and app count when nothing was typed. */
  matched: string;
  field: SearchField | null;
  action: "Activate" | "Renew" | "Manage";
  /** For the WhatsApp link: digits only. */
  whatsapp: string;
  /** Whether a key can be copied for them (they have one and the team member may see keys). */
  canCopyKey: boolean;
}

export type PaletteResult = { ok: true; items: PaletteClient[]; total: number } | { ok: false; error: string };

const ID = /^[0-9a-f-]{36}$/i;

function hostOf(url: string): string {
  try {
    return new URL(url).host.replace(/^www\./, "");
  } catch {
    return url;
  }
}

function toPalette(row: ClientRow, now: Date, matched: string | null, field: SearchField | null, mayCopy: boolean): PaletteClient {
  const health = clientHealth(row, now);
  const status =
    health.group === "waiting"
      ? { status: "Pending", statusTone: "info" as const }
      : health.group === "renew"
        ? { status: "Renew soon", statusTone: "warn" as const }
        : health.group === "expired"
          ? { status: "Expired", statusTone: "bad" as const }
          : health.group === "suspended"
            ? { status: "Suspended", statusTone: "muted" as const }
            : { status: "Live", statusTone: "ok" as const };
  const apps = appsOf(row).length;
  return {
    id: row.client.id,
    name: row.user.name,
    initials: initials(row.user.name),
    tone: avatarTone(row.client.id),
    ...status,
    matched: matched ?? `${hostOf(row.client.siteUrl)} · ${apps === 1 ? "1 app" : `${apps} apps`}`,
    field,
    action: health.action,
    whatsapp: row.client.whatsapp.replace(/\D/g, ""),
    canCopyKey: mayCopy && row.apps.some((e) => e.license),
  };
}

/**
 * The search palette's results: clients matching `query` in `scope`
 * (name, phone, email, website, app name or part of a license key), at most
 * 20. With nothing typed, the clients the team member opened lately
 * (`recent`, from this browser), else the newest. Rate limited per team member.
 */
export async function searchClientsAction(query: string, scope: string, recent: string[] = []): Promise<PaletteResult> {
  const admin = await requireAdmin();
  const store = await getStore();
  const now = new Date();
  const limit = await hitRateLimit(store, RATE_LIMITS.adminSearch, admin.id, now);
  if (!limit.allowed) return { ok: false, error: `Too many searches. Try again in ${limit.retryAfter} seconds.` };
  const q = typeof query === "string" ? query.slice(0, 100) : "";
  const s = isSearchScope(scope) ? scope : "all";
  const mayCopy = can(admin.adminRole, "clients.license");
  const rows = await store.listClients({ filter: "all", now });
  if (!q.trim()) {
    const ids = (Array.isArray(recent) ? recent : []).filter((id) => typeof id === "string" && ID.test(id)).slice(0, 6);
    const byId = new Map(rows.map((r) => [r.client.id, r]));
    const picked = ids.flatMap((id) => (byId.has(id) ? [byId.get(id)!] : []));
    const list = picked.length ? picked : rows.slice(0, 5);
    return { ok: true, items: list.map((r) => toPalette(r, now, null, null, mayCopy)), total: rows.length };
  }
  const key = encryptionKey();
  const hits = searchClients(rows, q, s, (license) => shownLicenseKey(license, key));
  return { ok: true, items: hits.map((h) => toPalette(h.row, now, h.matched, h.field, mayCopy)), total: hits.length };
}

/**
 * A client's license key, for "Copy key" in the palette: for team members
 * who may change licenses only. With several apps, the key of the app named
 * (else the one that lasts longest).
 */
export async function licenseKeyForCopyAction(clientId: string): Promise<{ ok: true; key: string } | { ok: false; error: string }> {
  await requireAdmin("clients.license");
  if (typeof clientId !== "string" || !ID.test(clientId)) return { ok: false, error: "Unknown client." };
  const store = await getStore();
  const licenses = await store.listLicensesByClient(clientId);
  const license = [...licenses].sort((a, b) => b.expiresAt.getTime() - a.expiresAt.getTime())[0];
  if (!license) return { ok: false, error: "This client has no license key yet." };
  const key = shownLicenseKey(license, encryptionKey());
  return key ? { ok: true, key } : { ok: false, error: "The key can't be shown: make a new license key to replace it." };
}
