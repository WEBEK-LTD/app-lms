import { LEGAL_COMPANY } from "../company";
import type { ContractParty } from "./types";

/** 292 Yallapp's side of its contracts as the form starts: what is saved, else the company's details (lib/company.ts); no contract is sent before they're saved. */
export function startingParty(saved: ContractParty): ContractParty {
  if (saved.name || saved.registration || saved.address) return saved;
  return { ...saved, name: LEGAL_COMPANY.name, registration: `Registered in England and Wales, company number ${LEGAL_COMPANY.number}`, address: LEGAL_COMPANY.office };
}
