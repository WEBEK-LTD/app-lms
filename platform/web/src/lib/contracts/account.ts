import type { DataStore } from "../data/store";
import type { User } from "../data/types";
import type { Contract } from "./types";

/**
 * 252 The contracts an account sees in Dashboard › Contracts: those made
 * for it, and those sent to its owner's email before it was on Yallapp,
 * once that email is confirmed. Only contracts sent at least once: a draft
 * is the team's own.
 */
export async function contractsOfAccount(store: DataStore, clientId: string, owner: Pick<User, "email" | "emailVerifiedAt">): Promise<Contract[]> {
  const [own, byEmail] = await Promise.all([store.listContracts({ clientId }), owner.emailVerifiedAt ? store.listContracts({ email: owner.email }) : Promise.resolve([])]);
  const seen = new Set<string>();
  const candidates = [...own, ...byEmail.filter((c) => c.clientId === null || c.clientId === clientId)].filter((c) => !seen.has(c.id) && seen.add(c.id));
  const sent = await Promise.all(candidates.map(async (c) => (await store.listContractVersions(c.id)).some((v) => v.sentAt !== null)));
  return candidates.filter((_, i) => sent[i]).sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime());
}
