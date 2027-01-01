import type { AdminArea } from "../types";
import { OCCASION_SAYS, occasions, occasionWebsites } from "./occasions-list";

/** 326 Admin › Occasions. */
export const occasionsArea: AdminArea = {
  collections: [occasions, occasionWebsites],
  says: OCCASION_SAYS,
  pages: { occasions: "occasions", "occasions/new": "occasions", "occasions/[id]": "occasions" },
};
