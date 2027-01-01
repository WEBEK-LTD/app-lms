import type { AdminArea } from "../types";
import { bankTransfer, INVOICE_SAYS, invoices } from "./sales-invoices";
import { PAYMENT_SAYS, payments, shopSales } from "./sales-payments";

/** 326 Admin › Payments and Invoices. */
export const salesArea: AdminArea = {
  collections: [payments, shopSales, invoices, bankTransfer],
  says: [...PAYMENT_SAYS, ...INVOICE_SAYS],
  pages: { payments: "payments", invoices: "invoices" },
};
