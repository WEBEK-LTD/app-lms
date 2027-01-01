#!/usr/bin/env node
// 239 How big Netlify's server function will be, before Netlify finds out.
// Netlify's functions may hold 250 MB unzipped; a larger
// ___netlify-server-handler fails the deploy at upload ("Invalid AWS Lambda
// parameters"). @netlify/plugin-nextjs (dist/build/content/server.js) builds
// the handler from .next/standalone: everything at its root but .next (public,
// node_modules, src, server.js), plus from .next the files at its top, server/*,
// server/chunks|edge-chunks|edge/** and the .js files of server/app|pages, and
// .next/node_modules. This adds up the same files, less what scripts/trim-server.mjs removes there.
//
// Usage, after `NEXT_PRIVATE_STANDALONE=true npm run build` (as Netlify's plugin builds):
//   node scripts/handler-size.mjs [--max-mb 230] [--top 30]
// Exits 1 when the handler is larger than --max-mb, listing the biggest folders.
import { existsSync, lstatSync, readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { NETLIFY_UNUSED } from "./netlify-unused.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const standalone = path.join(root, ".next", "standalone");
const args = process.argv.slice(2);
const option = (name, fallback) => {
  const at = args.indexOf(name);
  return at >= 0 ? Number(args[at + 1]) : fallback;
};
const maxMb = option("--max-mb", 230);
const top = option("--top", 30);

if (!existsSync(path.join(standalone, ".next", "required-server-files.json"))) {
  console.error("handler-size: no .next/standalone; build with NEXT_PRIVATE_STANDALONE=true npm run build first.");
  process.exit(2);
}

/** Every file under `dir` (symlinks counted as links, as the plugin copies them verbatim). */
function* walk(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) yield* walk(full);
    else yield full;
  }
}

const dotNext = path.join(standalone, ".next");
// What trim-server.mjs removes on Netlify, left out here too (in CI, NETLIFY isn't set).
const trimmed = NETLIFY_UNUSED.map((name) => path.join(standalone, "node_modules", name));
const files = [];
for (const entry of readdirSync(standalone, { withFileTypes: true })) {
  const full = path.join(standalone, entry.name);
  if (entry.name === ".next") continue;
  if (entry.isDirectory()) files.push(...[...walk(full)].filter((file) => !trimmed.some((one) => file === one || file.startsWith(one + path.sep))));
  else files.push(full);
}
for (const file of walk(dotNext)) {
  const rel = path.relative(dotNext, file).split(path.sep).join("/");
  const parts = rel.split("/");
  const wanted =
    parts.length === 1 ||
    parts[0] === "node_modules" ||
    (parts[0] === "server" && (parts.length === 2 || ["chunks", "edge-chunks", "edge"].includes(parts[1]) || (["app", "pages"].includes(parts[1]) && rel.endsWith(".js"))));
  if (wanted) files.push(file);
}

let total = 0;
const byFolder = new Map();
for (const file of files) {
  const size = lstatSync(file).size;
  total += size;
  const rel = path.relative(standalone, file).split(path.sep);
  // Group by package in node_modules, else by the first two or three folders.
  const nm = rel.lastIndexOf("node_modules");
  const key = nm >= 0 ? rel.slice(0, nm + (rel[nm + 1]?.startsWith("@") ? 3 : 2)).join("/") : rel.slice(0, Math.min(rel.length - 1, rel[0] === ".next" ? 4 : 2)).join("/") || rel.join("/");
  byFolder.set(key, (byFolder.get(key) ?? 0) + size);
}

const mb = (bytes) => (bytes / 1e6).toFixed(1);
console.log(`handler-size: ${files.length} files, ${mb(total)} MB (the limit is 250 MB; this check fails over ${maxMb} MB)`);
for (const [key, size] of [...byFolder].sort((a, b) => b[1] - a[1]).slice(0, top)) {
  console.log(`  ${mb(size).padStart(7)} MB  ${key}`);
}
if (total > maxMb * 1e6) {
  console.error(`handler-size: the server function is ${mb(total)} MB, over ${maxMb} MB. Netlify refuses functions over 250 MB unzipped; leave something out of the trace (next.config outputFileTracingExcludes) or serve it from public/.`);
  process.exit(1);
}
