import { createHash } from "node:crypto";
import { mkdirSync, writeFileSync } from "node:fs";

/**
 * 326 With YB_DUMP_DIR, every page the content tests read is written there as
 * the phone gets it: business/test/widget/phase326_every_page_test.dart draws
 * them all.
 */
const dir = process.env.YB_DUMP_DIR;
export function dumpPage(side: "team" | "owner", lang: string, method: string, path: string, query: Record<string, string>, result: { status: number; body?: unknown }): void {
  if (!dir || method !== "GET" || result.status !== 200 || lang === "tr") return;
  const [root, kind, what, item] = path.split("/");
  if (root !== "content" || !kind || path.includes("/files/")) return;
  const shape = what === undefined ? "list" : what === "form" ? "form" : "item";
  const body = JSON.stringify({ side, lang, shape, kind, item: item ?? null, body: result.body });
  mkdirSync(dir, { recursive: true });
  const same = createHash("sha1").update(JSON.stringify([lang, path.length > 120 ? path.slice(0, 120) : path, Object.keys(result.body as object), (result.body as { sections?: { title: string }[] }).sections?.map((s) => s.title), query.filter ? "f" : ""])).digest("hex").slice(0, 10);
  writeFileSync(`${dir}/${side}-${lang}-${kind}-${shape}-${same}.json`, body);
}
