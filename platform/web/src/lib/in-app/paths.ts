/**
 * 315 Which pages of the website open inside Yallapp Business. What is bought
 * from Yallapp (the plan, add-ons, templates, new apps) stays on the website:
 * the stores ask it of an app. No imports: the proxy uses it too.
 */

/** Tells the proxy the browser is the app's; it opens nothing (the session does). */
export const IN_APP_COOKIE = "yallapp_in_app";
export const NOT_HERE = "/dashboard/on-the-website";

const BOUGHT = ["license", "invoices", "addons", "yalla", "contracts", "app-type", "builder", "studio-market", "app-moves", "announcements"];

/** A page of the plan or of buying: not in the app. */
export function boughtPath(path: string): boolean {
  const at = path.split(/[?#]/)[0]!.replace(/^\/(?:ar|tr)(?=\/)/, "");
  const page = /^\/(?:dashboard|studio\/project)\/([^/]+)/.exec(at)?.[1];
  return (page !== undefined && BOUGHT.includes(page)) || /^\/studio\/(?:market|new)(?:\/|$)/.test(at) || /^\/(?:pricing|agency)(?:\/|$)/.test(at);
}

/** An address of ours, on this side's pages: no other host, no way up. */
export function inAppPath(side: "owner" | "team", path: unknown): string | null {
  if (typeof path !== "string" || path.length > 500 || !/^\/[A-Za-z0-9/_\-.?=&%:~+,]*$/.test(path) || path.startsWith("//") || path.includes("..")) return null;
  const at = path.split("?")[0]!;
  const mine = side === "team" ? /^\/admin(?:\/|$)/.test(at) : /^\/(?:dashboard|studio)(?:\/|$)/.test(at) && !boughtPath(at);
  return mine ? path : null;
}
