import type { AdminArea } from "../types";
import { contracts, contractVersions } from "./contracts-list";
import { contractAttention, contractClients, contractSigners, contractWaiting } from "./contracts-people";
import { contractParty, contractTemplates } from "./contracts-templates";
import { contractsSays } from "./contracts-words";

/** 326 Admin › Contracts. Calls are with the clients (clients.ts). */
export const contractsCallsArea: AdminArea = {
  collections: [contracts, contractVersions, contractParty, contractWaiting, contractAttention, contractSigners, contractTemplates, contractClients],
  says: contractsSays,
  pages: { contracts: "contracts", "contracts/new": "contracts", "contracts/[id]": "contracts", "contracts/templates": "contract-templates" },
};
