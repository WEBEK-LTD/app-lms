import type { To } from "../../../owner/content/types";
import type { AdminContent } from "../types";

/**
 * 326 An address of the admin ("/admin/clients/<id>", "/admin/builds?status=failed")
 * as the page of the phone that stands for it, by the `pages` of every area;
 * nothing when the phone has none. What its `?` narrows the page to goes on as
 * the page's filter or choices, when it has them.
 */
export type Links = (address: string) => To | undefined;

export async function linksOf(c: AdminContent, addresses: readonly string[]): Promise<Links> {
  // Read when it's asked for: the areas' list imports this file's area.
  const { ADMIN_AREAS, ADMIN_COLLECTIONS } = await import("./index");
  const folders = ADMIN_AREAS.flatMap((a) => Object.entries(a.pages));
  const found = new Map<string, To>();
  for (const address of new Set(addresses)) {
    const url = new URL(address, "https://admin.test");
    const parts = url.pathname.split("/").filter(Boolean);
    if (parts[0] !== "admin") continue;
    const at = parts.slice(1).map(decodeURIComponent);
    const fits = folders
      .map(([folder, id]) => ({ id, keys: folder ? folder.split("/") : [] }))
      .filter(({ keys }) => keys.length === at.length && keys.every((k, i) => k.startsWith("[") || k === at[i]))
      .sort((a, b) => a.keys.filter((k) => k.startsWith("[")).length - b.keys.filter((k) => k.startsWith("[")).length)[0];
    const x = fits && ADMIN_COLLECTIONS.find((one) => one.id === fits.id);
    if (!x) continue;
    const ids = at.filter((_, i) => fits.keys[i]!.startsWith("["));
    const query = Object.fromEntries(url.searchParams);
    const filters = Object.keys(query).length ? ((await x.filters?.(c)) ?? []).map((f) => f.value) : [];
    const filter = Object.values(query).find((v) => filters.includes(v));
    found.set(address, {
      collection: x.id,
      ...(ids.length && !x.page && !x.single ? { item: ids.at(-1)! } : {}),
      ...(x.parent && ids.length ? { parent: ids[0]! } : {}),
      ...(filter ? { filter } : {}),
      ...(Object.keys(query).length ? { picks: query } : {}),
    });
  }
  return (address) => found.get(address);
}
