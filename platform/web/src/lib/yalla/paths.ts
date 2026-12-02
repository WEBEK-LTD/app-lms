/**
 * 238 The dashboard pages an account without a plan may open: Yalla LMS &
 * theme (with its query, e.g. ?buy=bundle or ?payment=paid) and a receipt.
 * Nothing else: not the overview, the licence page or any app page.
 */
export function planlessPath(path: string | null | undefined): boolean {
  if (!path) return false;
  const bare = path.split(/[?#]/)[0]!;
  return bare === "/dashboard/yalla" || /^\/dashboard\/license\/receipts\/[A-Za-z0-9-]{1,64}$/.test(bare);
}
