import type { AdminArea } from "../types";
import { agencies, agencyClients } from "./agencies-list";
import { agencyApplications, agencyTiers } from "./agencies-more";
import { agenciesSays } from "./agencies-words";

/** 326 Admin › Agencies. */
export const agenciesArea: AdminArea = {
  collections: [agencies, agencyClients, agencyApplications, agencyTiers],
  says: agenciesSays,
  pages: { agencies: "agencies", "agencies/[id]": "agencies", "agencies/applications": "agency-applications", "agencies/tiers": "agency-tiers" },
};
