import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { FRESH_SCRIPT } from "@/components/fresh-page-script";
import { THEME_SCRIPT } from "@/components/theme-script";
import { inlineScriptHashes, noncePolicy } from "@/lib/csp-nonce";
import { FRESH_QUERY, keptPageHeaders, pageVaryHeaders } from "@/lib/geo-vary";

/**
 * 270.8 A page kept from before an update asks for scripts that are gone:
 * it is asked for again, once, past Netlify's cache.
 */
const ORIGIN = "https://yallapp.com.tr";
const GONE = `${ORIGIN}/_next/static/chunks/439v4w6w0lnk-.js?dpl=old`;

/** The script in a browser of its own: what it asks, where it goes, what it leaves in the address. */
function visit(address: string, answers: Record<string, number> = { [GONE]: 404 }, sheets: { href: string; sheet: { cssRules: unknown } | null }[] = []) {
  const url = new URL(address);
  const heard: Record<string, ((e: unknown) => void) | undefined> = {};
  const seen = { asked: [] as string[], went: [] as string[], address: [] as string[] };
  let later: (() => void) | undefined;
  const location = { origin: url.origin, pathname: url.pathname, search: url.search, hash: url.hash, replace: (to: string) => seen.went.push(to) };
  const history = { state: null, replaceState: (_: unknown, __: string, to: string) => seen.address.push(to) };
  const fetcher = async (to: string) => {
    seen.asked.push(to);
    if (!answers[to]) throw new Error("no network");
    return { status: answers[to] };
  };
  new Function("location", "history", "fetch", "addEventListener", "removeEventListener", "setTimeout", "document", FRESH_SCRIPT)(
    location, history, fetcher,
    (type: string, f: (e: unknown) => void) => (heard[type] = f),
    (type: string) => delete heard[type],
    (f: () => void) => (later = f),
    { querySelectorAll: () => sheets },
  );
  const fails = async (target: Record<string, string>) => {
    heard.error?.({ target });
    await new Promise((r) => setTimeout(r, 0));
  };
  return { ...seen, fails, loaded: () => heard.load?.({}), wait: () => later?.(), listening: () => heard.error !== undefined };
}

describe("270.8 a page whose files an update took away", () => {
  it("asks for the page again, once, at an address the cache has nothing for", async () => {
    const page = visit(`${ORIGIN}/ar/pricing?period=12&utm_source=x#plans`);
    await page.fails({ tagName: "SCRIPT", src: GONE });
    await page.fails({ tagName: "LINK", rel: "stylesheet", href: GONE });
    expect(page.went).toHaveLength(1);
    expect(page.went[0]).toMatch(/^\/ar\/pricing\?period=12&utm_source=x&fresh=\d{13}#plans$/);
    const home = visit(`${ORIGIN}/`);
    await home.fails({ tagName: "LINK", rel: "stylesheet", href: GONE });
    expect(home.went[0]).toMatch(/^\/\?fresh=\d{13}$/);
  });

  it("sees a style sheet that failed before it could listen, and asks nothing about those that came", async () => {
    const css = (name: string) => `${ORIGIN}/_next/static/chunks/${name}.css?dpl=old`;
    const came = { href: css("here"), sheet: { cssRules: [{}] } };
    // Chrome gives the link a sheet that can't be read; others give it none.
    const unreadable = { get cssRules(): unknown { throw new Error("SecurityError"); } };
    for (const sheet of [null, unreadable]) {
      const page = visit(`${ORIGIN}/pricing`, { [css("gone")]: 404 }, [came, { href: css("gone"), sheet }]);
      await new Promise((r) => setTimeout(r, 0));
      expect(page.asked).toEqual([css("gone")]);
      expect(page.went[0]).toMatch(/^\/pricing\?fresh=\d{13}$/);
    }
    const slow = visit(`${ORIGIN}/pricing`, { [css("slow")]: 200 }, [{ href: css("slow"), sheet: null }, { href: "https://fonts.example/a.css", sheet: unreadable }]);
    await new Promise((r) => setTimeout(r, 0));
    expect(slow.asked).toEqual([css("slow")]);
    expect(slow.went).toEqual([]);
  });

  it("puts the address back, and doesn't ask a second time", async () => {
    for (const [from, to] of [
      ["/?fresh=1798470000000", "/"],
      ["/pricing?period=12&fresh=1798470000000#plans", "/pricing?period=12#plans"],
      ["/pricing?fresh=1798470000000&period=12", "/pricing?period=12"],
      ["/templates?q=a%20b&fresh=1&kind=store", "/templates?q=a%20b&kind=store"],
    ]) {
      const page = visit(ORIGIN + from);
      expect(page.address, from).toEqual([to]);
      expect(page.listening(), from).toBe(false);
    }
    expect(visit(`${ORIGIN}/templates?q=fresh&kind=store`).address).toEqual([]);
  });

  it("leaves the page alone for a slow network, someone else's file, a picture, or a tab left open", async () => {
    const page = visit(`${ORIGIN}/`, { [GONE]: 200, "https://ads.example/x.js": 404, [`${ORIGIN}/screens/a.webp`]: 404 });
    await page.fails({ tagName: "SCRIPT", src: GONE });
    await page.fails({ tagName: "SCRIPT", src: `${ORIGIN}/_next/static/chunks/offline.js` });
    await page.fails({ tagName: "SCRIPT", src: "https://ads.example/x.js" });
    await page.fails({ tagName: "IMG", src: `${ORIGIN}/screens/a.webp` });
    expect(page.asked).toHaveLength(2);
    expect(page.went).toEqual([]);
    page.loaded();
    expect(page.listening()).toBe(true);
    page.wait();
    expect(page.listening()).toBe(false);
  });

  it("runs on the pages that allow only named scripts too: signing in, the dashboard and the admin", async () => {
    const policy = noncePolicy("abc", await inlineScriptHashes());
    for (const script of [THEME_SCRIPT, FRESH_SCRIPT]) expect(policy).toContain(`'sha256-${createHash("sha256").update(script).digest("base64")}'`);
  });

  it("keeps a copy of its own in Netlify's cache, on the pages made per visit and those made ahead", async () => {
    const { setVaryHeaders } = await import("@netlify/plugin-nextjs/dist/run/headers.js" as string);
    for (const own of [pageVaryHeaders(), keptPageHeaders()]) {
      const headers = new Headers(own.map((h) => [h.key, h.value] as [string, string]));
      setVaryHeaders(headers, new Request(`${ORIGIN}/docs?fresh=1`), { basePath: "" });
      const query = headers.get("netlify-vary")!.split(",").find((d) => d.startsWith("query="))!;
      expect(query.split("=")[1]!.split("|")).toEqual(expect.arrayContaining(["_rsc", FRESH_QUERY]));
    }
  });
});
