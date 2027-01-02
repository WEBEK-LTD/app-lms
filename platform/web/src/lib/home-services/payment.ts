import { randomToken, sha256Hex } from "../crypto/tokens";
import type { DataStore } from "../data/store";
import type { App, CatalogCurrency, CatalogOrder } from "../data/types";
import { payUrlFor } from "../delivery/payment";
import { paid } from "./flow";
import type { HomeServicesStore } from "./store";
import type { HsOrder } from "./types";
import { orderReference } from "./views";

/** 331 A card job is paid once it is done: a shop order with one line for it (its productId is the job's ID) on the company's payment page, into the company's own account. */
export async function hsPayLink(store: DataStore, app: App, order: HsOrder, service: string, currency: CatalogCurrency, platformUrl: string, now: Date): Promise<{ url: string; order: CatalogOrder }> {
  const token = randomToken(24);
  const cents = order.cents ?? 0;
  const made = await store.createCatalogOrder({
    lang: order.lang,
    appId: app.id,
    tokenHash: sha256Hex(token),
    userId: order.userId,
    status: "pending",
    // Work at someone's home, nothing to ship.
    lines: [{ productId: order.id, name: `${service}: ${orderReference(order)}`.slice(0, 200), quantity: 1, unitCents: cents, imageAssetId: null, digital: true }],
    subtotalCents: cents,
    shippingCents: 0,
    totalCents: cents,
    currency,
    customer: null,
    paymentId: null,
    createdAt: now,
    paidAt: null,
    updatedAt: now,
    commissionCents: null,
    itemTransactionIds: null,
    payoutApprovedAt: null,
  });
  return { url: payUrlFor(platformUrl, token), order: made };
}

/** A paid order of a home services company: its job is paid, and the professional's part is theirs. */
export async function payHomeService(store: DataStore, hs: () => Promise<HomeServicesStore>, app: App, order: CatalogOrder, now: Date): Promise<HsOrder | null> {
  if (app.connector?.kind !== "home_services") return null;
  const id = order.lines[0]?.productId;
  const services = await hs();
  const job = id ? await services.getOrder(app.id, id) : null;
  await store.updateCatalogOrder(app.id, order.id, { status: "completed", updatedAt: now });
  return job && job.userId === order.userId ? paid({ store: services, now }, job) : null;
}
