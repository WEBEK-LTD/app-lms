import type { CatalogOrder } from "./types";

/** 289.6 The boutiques that cancelled their part of an order: their lines' stock went back then. */
export function cancelledVendors(order: Pick<CatalogOrder, "vendorParts">): Set<number> {
  return new Set((order.vendorParts ?? []).filter((p) => p.status === "cancelled").map((p) => p.vendorId));
}
