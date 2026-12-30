import { searchClients } from "../admin/client-search";
import { appLabel } from "../app/label";
import type { ClientRow, DataStore } from "../data/store";
import { isSubscriber } from "./auto";
import { demoAccountId } from "./services";

/** 317.13 The clients the team chooses from for a contract of its own (Admin › Contracts › New contract). */
export interface ContractClient {
  id: string;
  name: string;
  email: string;
  /** Their apps' names. */
  apps: string;
  /** A plan runs and a contract goes with it: theirs is the automatic one. */
  subscriber: boolean;
}

const SHOWN = 20;

function shownAs(row: ClientRow, demoId: string | null, now: Date): ContractClient {
  const apps = row.apps.flatMap((a) => (a.app ? [appLabel(a.app)] : []));
  return { id: row.client.id, name: row.user.name, email: row.user.email, apps: [...new Set(apps)].join(", "), subscriber: isSubscriber(row, demoId, now) };
}

/** By name, app, email, website or phone, the best match first; with nothing typed, the newest. */
export async function clientsForContract(store: DataStore, query: string, now: Date): Promise<ContractClient[]> {
  const q = query.trim().slice(0, 100);
  const [rows, demoId] = await Promise.all([store.listClients({ filter: "all", now }), demoAccountId(store)]);
  const found = q ? searchClients(rows, q, "all", () => null, SHOWN).map((hit) => hit.row) : rows.slice(0, SHOWN);
  return found.map((row) => shownAs(row, demoId, now));
}

/** One of them, for a form that starts with a client; null when there is none with that id. */
export async function clientForContract(store: DataStore, id: string, now: Date): Promise<ContractClient | null> {
  const [[row], demoId] = await Promise.all([store.listClients({ filter: "all", ids: [id], now }), demoAccountId(store)]);
  return row ? shownAs(row, demoId, now) : null;
}
