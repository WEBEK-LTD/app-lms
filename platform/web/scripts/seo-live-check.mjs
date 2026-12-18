#!/usr/bin/env node
/**
 * 285 The live site's SEO, read the way a search engine reads it: every page in
 * the sitemap is fetched and its real HTML checked, so nothing is taken on trust
 * from the code (Admin › SEO › Audit works from the code's metadata).
 *
 *   node scripts/seo-live-check.mjs [site] [--json out.json] [--md out.md]
 *
 * Behind an HTTPS proxy, run it with NODE_USE_ENV_PROXY=1. It reads public pages
 * only: no sign-in, no database. The limits are the audit's (src/lib/seo-bot/text.ts):
 * a title of 30 to 60 characters and a description of 70 to 160, counted in
 * characters (Arabic too), each different from the other pages' in its language.
 */

const args = process.argv.slice(2);
const flag = (name) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : null;
};
const SITE = (args.find((a) => /^https?:\/\//.test(a)) ?? "https://yallapp.com.tr").replace(/\/$/, "");
const TITLE_MIN = 30;
const TITLE_MAX = 60;
const DESC_MIN = 70;
const DESC_MAX = 160;
const SLOW_MS = 3000;
const LANGS = ["en", "ar", "tr"];
const WORKERS = 6;

const ISSUES = {
  status: "Answers an error",
  redirect: "Redirects (the sitemap should list the final address)",
  title_missing: "Title missing",
  title_short: "Title too short",
  title_long: "Title too long",
  title_duplicate: "Title the same as another page's",
  desc_missing: "Description missing",
  desc_short: "Description too short",
  desc_long: "Description too long",
  desc_duplicate: "Description the same as another page's",
  canonical: "Canonical missing or pointing elsewhere",
  hreflang: "Language versions (hreflang) incomplete",
  jsonld_missing: "Structured data (JSON-LD) missing",
  jsonld_broken: "Structured data that isn't valid JSON",
  h1: "Not exactly one main heading (h1)",
  noindex: "Hidden from search (noindex) but in the sitemap",
  html_lang: "Page language (html lang) wrong",
  img_alt: "Pictures without a description (alt)",
  slow: `Slow to answer (over ${SLOW_MS / 1000} s)`,
};

const len = (s) => Array.from(s).length;
const squash = (s) => s.replace(/\s+/g, " ").trim();
// One pass, so "&amp;lt;" stays "&lt;" instead of turning into "<".
const ENTITIES = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" };
const decode = (s) =>
  s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (whole, name) => {
    if (name[0] !== "#") return ENTITIES[name.toLowerCase()] ?? whole;
    const code = name[1] === "x" || name[1] === "X" ? parseInt(name.slice(2), 16) : Number(name.slice(1));
    return Number.isFinite(code) && code <= 0x10ffff ? String.fromCodePoint(code) : whole;
  });
const attr = (tag, name) => {
  const m = tag.match(new RegExp(`\\s${name}\\s*=\\s*("([^"]*)"|'([^']*)')`, "i"));
  return m ? decode(m[2] ?? m[3] ?? "") : null;
};
const langOf = (path) => {
  const first = path.split("/")[1];
  return first === "ar" || first === "tr" ? first : "en";
};

async function sitemapUrls() {
  const seen = new Set();
  const urls = [];
  const read = async (url) => {
    const xml = await (await fetch(url)).text();
    for (const m of xml.matchAll(/<sitemap>\s*<loc>([^<]+)<\/loc>/g)) await read(decode(m[1]));
    for (const m of xml.matchAll(/<url>\s*<loc>([^<]+)<\/loc>/g)) {
      const u = decode(m[1]);
      if (!seen.has(u)) {
        seen.add(u);
        urls.push(u);
      }
    }
  };
  await read(`${SITE}/sitemap.xml`);
  return urls;
}

async function checkPage(url) {
  const path = new URL(url).pathname;
  const page = { url, path, lang: langOf(path), issues: [] };
  const add = (type, detail = "") => page.issues.push({ type, detail });
  const started = Date.now();
  let res;
  try {
    res = await fetch(url, { redirect: "manual", headers: { "user-agent": "yallapp-seo-check" } });
  } catch (error) {
    add("status", String(error?.cause?.code ?? error?.message ?? error));
    return page;
  }
  const ms = Date.now() - started;
  page.ms = ms;
  if (res.status >= 300 && res.status < 400) {
    add("redirect", `${res.status} to ${res.headers.get("location")}`);
    return page;
  }
  if (res.status !== 200) {
    add("status", String(res.status));
    return page;
  }
  if (ms > SLOW_MS) add("slow", `${(ms / 1000).toFixed(1)} s`);
  const html = await res.text();
  const head = html.slice(0, html.search(/<\/head>/i) >= 0 ? html.search(/<\/head>/i) : html.length);

  const htmlTag = html.match(/<html[^>]*>/i)?.[0] ?? "";
  if ((attr(htmlTag, "lang") ?? "").slice(0, 2) !== page.lang) add("html_lang", `"${attr(htmlTag, "lang")}"`);

  const title = squash(decode(head.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] ?? ""));
  page.title = title;
  if (!title) add("title_missing");
  else if (len(title) < TITLE_MIN) add("title_short", `${len(title)} characters (at least ${TITLE_MIN}): ${title}`);
  else if (len(title) > TITLE_MAX) add("title_long", `${len(title)} characters (at most ${TITLE_MAX}): ${title}`);

  const metas = [...head.matchAll(/<meta\b[^>]*>/gi)].map((m) => m[0]);
  const meta = (name) => metas.find((t) => (attr(t, "name") ?? "").toLowerCase() === name);
  const description = squash(attr(meta("description") ?? "", "content") ?? "");
  page.description = description;
  if (!description) add("desc_missing");
  else if (len(description) < DESC_MIN) add("desc_short", `${len(description)} characters (at least ${DESC_MIN})`);
  else if (len(description) > DESC_MAX) add("desc_long", `${len(description)} characters (at most ${DESC_MAX})`);

  const robots = (attr(meta("robots") ?? "", "content") ?? "").toLowerCase();
  if (robots.includes("noindex")) add("noindex", robots);

  const links = [...head.matchAll(/<link\b[^>]*>/gi)].map((m) => m[0]);
  const canonical = links.find((t) => (attr(t, "rel") ?? "").toLowerCase() === "canonical");
  const canonicalUrl = canonical ? new URL(attr(canonical, "href"), SITE).href.replace(/\/$/, "") : null;
  if (!canonicalUrl || canonicalUrl !== url.replace(/\/$/, "")) add("canonical", canonicalUrl ? `points to ${canonicalUrl}` : "none");

  const alternates = new Set(links.filter((t) => (attr(t, "rel") ?? "").toLowerCase() === "alternate" && attr(t, "hreflang")).map((t) => attr(t, "hreflang").toLowerCase()));
  const missing = [...LANGS, "x-default"].filter((l) => !alternates.has(l));
  if (missing.length) add("hreflang", `no ${missing.join(", ")}`);

  const scripts = [...html.matchAll(/<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)].map((m) => m[1]);
  if (!scripts.length) add("jsonld_missing");
  for (const text of scripts) {
    try {
      JSON.parse(text);
    } catch {
      add("jsonld_broken", text.slice(0, 80));
    }
  }

  // Walk the tags in order and skip whatever sits inside <script>, so a
  // heading written inside a script isn't counted. Nothing is rewritten.
  let h1s = 0;
  let imgs = 0;
  let noAlt = 0;
  let inScript = false;
  for (const m of html.matchAll(/<(\/?)([a-z][a-z0-9]*)\b[^>]*>/gi)) {
    const closing = m[1] === "/";
    const name = m[2].toLowerCase();
    if (name === "script") {
      inScript = !closing;
      continue;
    }
    if (inScript || closing) continue;
    if (name === "h1") h1s++;
    if (name === "img") {
      imgs++;
      if (attr(m[0], "alt") === null) noAlt++;
    }
  }
  if (h1s !== 1) add("h1", `${h1s}`);
  if (noAlt) add("img_alt", `${noAlt} of ${imgs}`);
  return page;
}

async function main() {
  const urls = await sitemapUrls();
  const pages = [];
  let next = 0;
  await Promise.all(
    Array.from({ length: WORKERS }, async () => {
      while (next < urls.length) {
        const url = urls[next++];
        pages.push(await checkPage(url));
      }
    }),
  );
  pages.sort((a, b) => a.url.localeCompare(b.url));

  for (const field of ["title", "description"]) {
    const groups = new Map();
    for (const p of pages) {
      const value = p[field]?.toLowerCase();
      if (!value) continue;
      const key = `${p.lang}:${value}`;
      groups.set(key, [...(groups.get(key) ?? []), p]);
    }
    for (const group of groups.values()) {
      if (group.length < 2) continue;
      for (const p of group) p.issues.push({ type: field === "title" ? "title_duplicate" : "desc_duplicate", detail: `same as ${group.filter((o) => o !== p).map((o) => o.path).join(", ")}` });
    }
  }

  const clean = pages.filter((p) => !p.issues.length).length;
  const score = pages.length ? Math.round((clean / pages.length) * 100) : 0;
  const byType = {};
  for (const p of pages) for (const i of p.issues) (byType[i.type] ??= []).push({ path: p.path, lang: p.lang, detail: i.detail });
  const times = pages.map((p) => p.ms).filter(Boolean).sort((a, b) => a - b);
  const pct = (q) => times[Math.min(times.length - 1, Math.floor(q * times.length))] ?? 0;
  const report = { site: SITE, checkedAt: new Date().toISOString(), pages: pages.length, clean, score, ms: { p50: pct(0.5), p90: pct(0.9), max: times.at(-1) ?? 0 }, issues: Object.fromEntries(Object.entries(byType).map(([t, list]) => [t, list.length])), byType };

  const lines = [`# SEO check of ${SITE}`, "", `${report.checkedAt}: ${pages.length} pages, ${clean} without an issue (${score}%). Answer time p50 ${report.ms.p50} ms, p90 ${report.ms.p90} ms, slowest ${report.ms.max} ms.`, ""];
  for (const [type, list] of Object.entries(byType).sort((a, b) => b[1].length - a[1].length)) {
    lines.push(`## ${ISSUES[type] ?? type} (${list.length})`, "");
    for (const i of list.slice(0, 40)) lines.push(`- ${i.path}${i.detail ? `: ${i.detail}` : ""}`);
    if (list.length > 40) lines.push(`- and ${list.length - 40} more`);
    lines.push("");
  }
  const md = lines.join("\n");
  const json = flag("--json");
  const out = flag("--md");
  const fs = await import("node:fs");
  if (json) fs.writeFileSync(json, JSON.stringify(report, null, 2));
  if (out) fs.writeFileSync(out, md);
  console.log(md.split("\n").slice(0, 3).join("\n"));
  console.log(Object.entries(report.issues).map(([t, n]) => `${t}: ${n}`).join("\n") || "no issues");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
