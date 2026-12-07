import "server-only";
import type { DataStore } from "../data/store";
import { sendTemplate } from "../email/send";
import { appUrl, signingSecret } from "../env";
import { requestContractSync } from "./auto";
import type { ContractDeps } from "./service";

/** 254 The contracts' dependencies on the server: its email, its secret and its address. */
export function contractDeps(store: DataStore, now: Date = new Date()): ContractDeps {
  return { store, now, secret: signingSecret(), baseUrl: appUrl(), mail: (key, to, values, options) => sendTemplate(key, to, values, options) };
}

/** 254 After a confirmed payment: the account's automatic contract is made or brought up to date (never fails the payment). */
export async function afterPaidForContract(store: DataStore, clientId: string): Promise<void> {
  await requestContractSync(contractDeps(store), clientId);
}
