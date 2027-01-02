import "server-only";
import { getStore } from "../data";
import { mapConfigJson } from "../delivery/service";
import { platformSetting } from "../settings/platform";

/** 331 The map's tiles as the apps show them (Admin › Settings › Maps), for the company's own pages. */
export async function hsTiles(): Promise<{ url: string | null; credit: string | null }> {
  const map = mapConfigJson((await platformSetting(await getStore(), "maps"))?.value ?? null);
  return { url: map?.tiles_url ?? null, credit: map?.attribution ?? null };
}
