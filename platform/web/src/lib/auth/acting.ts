import "server-only";
import { AsyncLocalStorage } from "node:async_hooks";
import type { User } from "../data/types";
import type { AdminRole } from "../admin/permissions";
import type { ClientContext } from "./session";

/**
 * 310 Who the dashboard's (or the admin's) own server actions work for when
 * they are run for a phone of Yallapp Business: the person the Owner API
 * signed in by their token, with the same business, app and permissions a
 * browser's session would give. `clientFor`, `requireClient` and
 * `requireAdmin` (session.ts) ask here before the cookies.
 *
 * Only our own code sets it, for the length of one call; nothing a request
 * sends can.
 */
export type Acting = { kind: "client"; context: ClientContext } | { kind: "admin"; user: User; role: AdminRole };

const storage = new AsyncLocalStorage<Acting>();

export const actingNow = (): Acting | null => storage.getStore() ?? null;
export const actAs = <T>(who: Acting, run: () => Promise<T>): Promise<T> => storage.run(who, run);
