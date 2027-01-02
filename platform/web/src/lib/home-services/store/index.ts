import type { HsComplaint, HsComplaintStatus, HsMessage, HsMoney, HsOffer, HsOfferInput, HsOrder, HsOrderInput, HsOrderPatch, HsOrderStatus, HsPro, HsProInput, HsProPatch, HsProStatus, HsService, HsServiceInput, HsSettings } from "../types";

export interface HsOrderQuery {
  appId: string;
  userId?: number;
  proId?: number;
  serviceId?: number;
  statuses?: readonly HsOrderStatus[];
  /** Made in this time. */
  from?: Date;
  to?: Date;
  rated?: boolean;
  limit?: number;
  offset?: number;
}

/** 331 A home services company's services, professionals, requests, prices and money. Every call names the app, and never reaches another's rows. */
export interface HomeServicesStore {
  getSettings(appId: string): Promise<HsSettings | null>;
  saveSettings(appId: string, settings: HsSettings, now: Date): Promise<void>;

  /** In the company's order. */
  listServices(appId: string): Promise<HsService[]>;
  createService(input: HsServiceInput): Promise<HsService>;
  updateService(appId: string, id: number, patch: Partial<Omit<HsServiceInput, "appId">>): Promise<boolean>;
  /** Refused while a request names it. */
  deleteService(appId: string, id: number): Promise<boolean>;

  /** By name. */
  listPros(appId: string, status?: HsProStatus): Promise<HsPro[]>;
  getPro(appId: string, id: number): Promise<HsPro | null>;
  /** The professional this account is, or whose number it signed in with (who then gets the account). */
  proOfUser(appId: string, userId: number, phone: string | null): Promise<HsPro | null>;
  /** Null when another has the number. */
  createPro(input: HsProInput, now: Date): Promise<HsPro | null>;
  /** False when they are gone, or another has the number. */
  updatePro(appId: string, id: number, patch: HsProPatch): Promise<boolean>;
  /** Refused once they have a job. */
  deletePro(appId: string, id: number): Promise<boolean>;

  createOrder(input: HsOrderInput, now: Date): Promise<HsOrder>;
  getOrder(appId: string, id: number): Promise<HsOrder | null>;
  /** Latest first. */
  listOrders(query: HsOrderQuery): Promise<{ items: HsOrder[]; total: number }>;
  /** Only from one of `from`, as one step; the order as it is then, or null. */
  moveOrder(appId: string, id: number, from: readonly HsOrderStatus[], patch: HsOrderPatch, now: Date): Promise<HsOrder | null>;
  /** Every app's requests nobody chose a price for in time. */
  listExpired(now: Date, limit: number): Promise<HsOrder[]>;

  /** A professional's price for a request, or their new one; null once the request is no longer open, or has as many prices as it may. */
  saveOffer(input: HsOfferInput, most: number, now: Date): Promise<HsOffer | null>;
  listOffers(appId: string, orderIds: number[]): Promise<HsOffer[]>;
  withdrawOffer(appId: string, orderId: number, proId: number, now: Date): Promise<boolean>;
  /** The customer's choice: the order, the price and the others' at once. Null when the request or the price is gone. */
  chooseOffer(appId: string, orderId: number, offerId: number, patch: (order: HsOrder, offer: HsOffer) => HsOrderPatch, now: Date): Promise<HsOrder | null>;

  /** Once an order. The professional's stars are counted with it. */
  rateOrder(appId: string, id: number, stars: number, review: string | null, now: Date): Promise<boolean>;
  /** A job done: the professional's jobs, and the money it moves, at once; only from `working`. */
  finishOrder(appId: string, id: number, patch: HsOrderPatch, cents: number, now: Date): Promise<HsOrder | null>;

  addMessage(input: Omit<HsMessage, "id">): Promise<HsMessage>;
  /** Oldest first. */
  listMessages(appId: string, orderId: number, after?: number): Promise<HsMessage[]>;

  createComplaint(input: Omit<HsComplaint, "id" | "createdAt" | "updatedAt">, now: Date): Promise<HsComplaint>;
  /** Latest first. */
  listComplaints(query: { appId: string; status?: HsComplaintStatus; orderId?: number }): Promise<HsComplaint[]>;
  updateComplaint(appId: string, id: number, patch: Partial<Pick<HsComplaint, "status" | "reply">>, now: Date): Promise<HsComplaint | null>;

  addMoney(input: Omit<HsMoney, "id">): Promise<HsMoney>;
  /** Latest first. */
  listMoney(query: { appId: string; proId?: number; from?: Date; to?: Date; limit?: number }): Promise<HsMoney[]>;
  /** What each professional is owed (+) or owes (−). */
  balances(appId: string): Promise<Map<number, number>>;
}
