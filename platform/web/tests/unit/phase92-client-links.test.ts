import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { describe, expect, it } from "vitest";
import { agencyFile } from "@/lib/agencies/host-pages";
import { payslipPdfPath } from "@/lib/school/salaries-hosted";
import { previewAppPath } from "@/lib/preview/token";
import { donationReceiptPdfUrl, orderReceiptUrl } from "@/lib/receipts/links";
import { agencyHostRedirect } from "@/proxy";

/**
 * 92.14 Read from the code of a client's pages (the dashboard, Studio, the
 * waiting page and the first app's) and every component they are made of:
 * a link to our website or to our team goes through the helper that gives a
 * white-labelled agency's client its agency, or none (lib/agencies/support.ts),
 * and what those pages load and open is there at the agency's address too.
 */

const SRC = join(process.cwd(), "src");
const CLIENT = ["dashboard", "studio", "pending", "start"];
/** The website's own frame and pages, and the files on a page's edge: not a client's page. */
const NOT_CLIENT = /^(site\/|components\/(site-chrome|site-pixels)\.tsx$|components\/community\/|app\/actions\/)/;
/** The folders of src/app that aren't our website's: the signed-in pages, the clients' apps' own pages and papers, and routes. */
const NOT_WEBSITE = new Set(
  "(auth) (missing) [lang] a actions admin agency api confirm-email connect contracts dashboard fee-receipts fonts get give join link-community m media oauth partner pay pending r receipts shop site-editor-canvas start studio team unsubscribe".split(" "),
);

const listAll = (dir: string): string[] => readdirSync(dir).flatMap((name) => (statSync(join(dir, name)).isDirectory() ? listAll(join(dir, name)) : [join(dir, name)]));

function resolve(from: string, spec: string): string | null {
  const base = spec.startsWith("@/") ? join(SRC, spec.slice(2)) : spec.startsWith(".") ? join(dirname(from), spec) : null;
  return (base && [base, `${base}.ts`, `${base}.tsx`, join(base, "index.ts"), join(base, "index.tsx")].find((path) => existsSync(path) && statSync(path).isFile())) || null;
}

/** The pages' files and the components they import, by their path under src, without comments. */
const files = new Map<string, string>();
const queue = CLIENT.flatMap((dir) => listAll(join(SRC, "app", dir))).filter((path) => /\.tsx?$/.test(path));
while (queue.length) {
  const path = queue.pop()!;
  const name = relative(SRC, path);
  if (files.has(name) || NOT_CLIENT.test(name)) continue;
  const code = readFileSync(path, "utf8").replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|\s)\/\/[^\n]*/g, "$1");
  files.set(name, code);
  for (const m of code.matchAll(/^\s*(?:import|export)\s+(type\s)?[^;"']*?from\s*"([^"]+)"|import\(\s*"([^"]+)"\s*\)/gm)) {
    const to = m[1] ? null : resolve(path, (m[2] ?? m[3])!);
    if (to && /^(app|components)\//.test(relative(SRC, to))) queue.push(to);
  }
}

const website = new Set([...readdirSync(join(SRC, "app")).filter((name) => statSync(join(SRC, "app", name)).isDirectory() && !NOT_WEBSITE.has(name)), "guides", "sign-up"]);
/** `ours("…")`, `useOurPages()("…")`, `(await ourPages(lang))("…")`: the address, or null for a white-labelled agency's client. */
const HELPER = /(?:\bours|useOurPages\(\)|\(await ourPages\(\w+\)\))\(\s*$/;
const paths = [...files].flatMap(([file, code]) =>
  [...code.matchAll(/["'`]((?:\/(?:ar|tr)(?=\/))?\/([a-z][\w-]*)(?:\/(?:\$\{[^}]*\}|[^"'`\s$])*|[?#][^"'`\s]*)?)/g)].map((m) => ({ file, path: m[1]!, page: m[2]!, helped: HELPER.test(code.slice(0, m.index)) })),
);
const at = (found: { file: string; path: string }[]) => [...new Set(found.map((f) => `${f.file} ${f.path}`))].sort();

/** Links that name our website or our team without the helper: each file, what it has, and why no white-labelled agency's client gets it. */
const LEFT: Record<string, string> = {
  // A part of the page's own address (/dashboard/school/university/terms).
  "app/dashboard/school/university/parts.tsx /terms": "a tab of the university's pages",
  "app/dashboard/school/university/terms/page.tsx /terms": "a tab of the university's pages",
  "app/dashboard/setup/play-key-steps.tsx /docs/google-play#let-us-upload-every-update": "PLAY_KEY_GUIDE, opened through useOurPages()",
  "app/start/[demo]/page.tsx /demo/download/${slug}": "TryOnPhone, which draws nothing for them",
  "components/studio-market/parts.tsx /designers": "the website's default; Studio Market gives designerBase through the helper",
};
const NAMES: Record<string, RegExp> = {
  "app/dashboard/layout.tsx helpLinks": /brand \? \{ ask: support\.url \} : \{ links: helpLinks\(lang\) \}/,
  "app/start/parts.tsx LogoLink": /brand \? \([\s\S]{0,240}data-brand="agency"[\s\S]{0,160}\) : \(\s*<LogoLink /,
  "components/auth-shell.tsx LogoLink": /brand \? \([\s\S]{0,240}data-brand="agency"[\s\S]{0,160}\) : \(\s*<LogoLink /,
  "components/brand.tsx LogoLink": /export function LogoLink\(/,
  "components/device-frame.tsx BrowserFrame": /export function BrowserFrame\(/,
  "components/plan-cards.tsx PlanCards": /export function PlanCards\(/,
  "components/auth-shell.tsx MiniFooter": /footer && !brand \? <MiniFooter /,
  "app/start/[demo]/page.tsx demoDownloads": /async function TryOnPhone[^\n]*\n\s*if \(await currentBrand\(\)\) return null;/,
  "app/studio/(account)/market/page.tsx designersBase": /ours\("\/designers"\) && designersBase\(lang\)/,
  "app/studio/(account)/market/t/[slug]/page.tsx designerPath": /ours\("\/designers"\);\n\s*const designerHref = publicPage \? designerPath\(/,
};

describe("92.14 a client's pages", () => {
  it("are read with their components", () => {
    expect(files.size).toBeGreaterThan(400);
    for (const name of ["app/dashboard/layout.tsx", "app/studio/editor/editor.tsx", "app/pending/page.tsx", "app/start/parts.tsx", "components/page-help.tsx", "components/account-deletion.tsx"]) expect(files.has(name), name).toBe(true);
    for (const page of ["docs", "pricing", "contact", "templates", "community", "privacy", "refund", "terms", "developers", "designer"]) expect(website.has(page), page).toBe(true);
    expect(paths.filter((p) => p.helped).length).toBeGreaterThan(20);
  });

  it("link to our website only through the helper", () => {
    expect(at(paths.filter((p) => website.has(p.page) && !p.helped))).toEqual(Object.keys(LEFT).sort());
    // Where the pages run in the browser, the layouts say whose client it is.
    for (const layout of ["dashboard", "studio"]) expect(files.get(`app/${layout}/layout.tsx`)).toContain("<OurPagesProvider whiteLabel={brand !== null}>");
    expect([...files].filter(([file, code]) => /\buseOurPages\(\)/.test(code) && !/^(app\/(dashboard|studio)|components)\//.test(file))).toEqual([]);
  });

  it("name our numbers, our email, our address and the website's own parts nowhere else", () => {
    const names = /\b(getContact|getVisitorContact|contactLines|helpLinks|SiteHeader|SiteFooter|MiniFooter|LogoLink|WhatsAppLink|PlanCards|BrowserFrame|demoDownloads|designersBase|designerPath|DESIGNER_PATH|MARKET_PATH|YALLAPP_SITE)\b(?=[(\s.}<>])/g;
    const used = [...files].flatMap(([file, code]) => [...code.replace(/^\s*(?:import|export)\s[^;]*?from\s*"[^"]+";/gm, "").matchAll(names)].map((m) => `${file} ${m[1]}`));
    expect([...new Set(used)].sort()).toEqual(Object.keys(NAMES).sort());
    for (const [use, guard] of Object.entries(NAMES)) expect(files.get(use.slice(0, use.lastIndexOf(" ")))!, use).toMatch(guard);
    const written = [...files].flatMap(([file, code]) => [...code.matchAll(/[\w.@-]*yallapp\.com\.tr[\w/.-]*|wa\.me\/[^"'`\s]*/g)].map((m) => `${file} ${m[0]}`));
    // The browser drawn around a picture of the dashboard, on the website only (BrowserFrame above). 310 A real estate office writes to its own client, on the client's number.
    expect([...new Set(written)].sort()).toEqual(["app/dashboard/realty/clients/[id]/page.tsx wa.me/${whatsapp}", "components/device-frame.tsx yallapp.com.tr"]);
  });

  it("load and open nothing that an agency's address sends to signing in", () => {
    // Every file of the public folder is there: pictures, films and fonts by their kind, the app preview whole. Not the photos' credits, nor the API's description our guides open.
    const folder = join(process.cwd(), "public");
    const kept = listAll(folder).map((path) => `/${relative(folder, path)}`);
    expect(kept.length).toBeGreaterThan(1000);
    expect(kept.filter((path) => agencyHostRedirect(path) !== null && !path.endsWith("/CREDITS.md"))).toEqual(["/developers/openapi.yaml"]);
    // Every address a page opens or shows, and the ones made in lib/. The proxy leaves the API and Next's files alone (its matcher).
    const opened = [...files].flatMap(([file, code]) =>
      [...code.matchAll(/(?:\b(?:src|href|poster|action)=\{?|\b(?:fetch|open|push|assign)\()["'`](\/[a-zA-Z](?:\$\{[^}]*\}|[^"'`\s$])*)/g)].map((m) => ({ file, path: m[1]!.replace(/\$\{[^}]*\}/g, "x").split(/[?#]/)[0]! })),
    );
    const made = [previewAppPath("p1.app"), orderReceiptUrl("", "3f0d5a52", 7, "a-secret-of-at-least-32-characters-here"), donationReceiptPdfUrl("", "9f8e7d"), payslipPdfPath("3f0d5a52", 7)];
    expect(opened.length).toBeGreaterThan(300);
    const closed = [...opened, ...made.map((path) => ({ file: "lib", path: path.split("?")[0]! }))].filter((o) => !/^\/(api|_next)\//.test(o.path) && !existsSync(join(folder, o.path.split("/")[1]!)) && !website.has(o.path.split("/")[1]!));
    // Our team's settings, for our team managing a client's setup.
    expect(at(closed.filter((o) => agencyHostRedirect(o.path) !== null))).toEqual(["app/dashboard/setup/steps.tsx /admin/settings/store-platforms"]);
    expect([...new Set(closed.filter((o) => agencyFile(o.path)).map((o) => o.path.split("/")[1]!))].sort()).toEqual(["a", "m", "partner", "receipts"]);
  });
});
