import type { AdminArea } from "../types";
import { audit } from "./home-audit";
import { OVERVIEW } from "./home-overview";
import { product } from "./home-product";
import { WATCHING } from "./home-watching";

/** 326 Admin › Overview, Product, Watching and the Audit log. */
export const homeArea: AdminArea = {
  collections: [...OVERVIEW, product, ...WATCHING, audit],
  says: [],
  pages: { "": "overview", product: "product", watching: "watching", audit: "audit" },
};
