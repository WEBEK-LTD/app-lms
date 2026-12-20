import type { AgencyLedgerEntry } from "../data/types";

/**
 * 92.5 The agency's statement as a CSV file. Kept apart, without heavy
 * imports, for its download route (a route handler's own server chunk).
 */

/** A CSV field: quoted, and a text that a spreadsheet would read as a formula starts with an apostrophe. */
function csvField(value: string): string {
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return `"${safe.replace(/"/g, '""')}"`;
}

/** The agency's statement as a CSV file: date, kind, what it is, amount, currency, oldest first. */
export function ledgerCsv(lines: readonly AgencyLedgerEntry[]): string {
  const rows = [...lines].sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
  const head = ["Date", "Kind", "Description", "Amount", "Currency"].join(",");
  const body = rows.map((l) => [l.createdAt.toISOString().slice(0, 10), l.kind, csvField(l.note), (l.amountCents / 100).toFixed(2), l.currency].join(","));
  return [head, ...body].join("\r\n") + "\r\n";
}
