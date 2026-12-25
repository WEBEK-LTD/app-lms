import { readFileSync } from "node:fs";
import { inflateSync } from "node:zlib";
import { unstable_doesMiddlewareMatch as proxyAsked } from "next/experimental/testing/server";
import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GET } from "@/app/api/agency-icon/[size]/route";
import { agencyIconPng } from "@/lib/agencies/icon";
import { registerClient } from "@/lib/auth/accounts";
import { MemoryStore } from "@/lib/data/memory";
import type { Agency } from "@/lib/data/types";
import { readPngInfo } from "@/lib/png";
import { clearPlatformSettingsCache } from "@/lib/settings/platform";
import { config, proxy } from "@/proxy";
import { NOW } from "./helpers";

/**
 * 297.4 The icon a browser asks an agency's address for by itself: Safari
 * can't use the SVG in a page's head and takes /favicon.ico, and a phone's
 * home screen takes /apple-touch-icon.png. Both were Yallapp's files.
 */

const state: { store: MemoryStore } = { store: null as never };
vi.mock("@/lib/data", () => ({ getStore: async () => state.store }));

const SECRET = "a-proxy-secret-of-at-least-32-characters";
const AT_AGENCY = { "x-yallapp-host": "apps.nile.test", "x-yallapp-proxy-secret": SECRET };
const ICONS = [
  ["/favicon.ico", "48", "favicon-48x48.png"],
  ["/apple-touch-icon.png", "180", "apple-touch-icon.png"],
] as const;
const at = (path: string, headers: Record<string, string>) => new NextRequest(`https://yallapp.netlify.app${path}`, { headers: { host: "yallapp.netlify.app", ...headers } });
const icon = async (size: string, headers: Record<string, string> = AT_AGENCY) => {
  const response = await GET(at(`/api/agency-icon/${size}`, headers), { params: Promise.resolve({ size }) });
  return { response, png: Buffer.from(await response.arrayBuffer()) };
};

/** A PNG's pixels (8 bits a channel, with transparency) as "rgba" in hex, row by row. */
function pixels(png: Buffer): string[][] {
  const width = png.readUInt32BE(16);
  const parts: Buffer[] = [];
  for (let i = 8; i < png.length; i += 12 + png.readUInt32BE(i)) if (png.toString("latin1", i + 4, i + 8) === "IDAT") parts.push(png.subarray(i + 8, i + 8 + png.readUInt32BE(i)));
  const data = inflateSync(Buffer.concat(parts));
  const stride = width * 4;
  const rows: Buffer[] = [];
  for (let at = 0; at < data.length; at += stride + 1) {
    const row = Buffer.from(data.subarray(at + 1, at + 1 + stride));
    const above = rows.at(-1) ?? Buffer.alloc(stride);
    for (let i = 0; i < stride; i++) {
      const [left, up, corner] = [row[i - 4] ?? 0, above[i]!, above[i - 4] ?? 0];
      const p = left + up - corner;
      const [a, b, c] = [Math.abs(p - left), Math.abs(p - up), Math.abs(p - corner)];
      row[i] = row[i]! + [0, left, up, (left + up) >> 1, a <= b && a <= c ? left : b <= c ? up : corner][data[at]!]!;
    }
    rows.push(row);
  }
  return rows.map((row) => Array.from({ length: width }, (_, x) => row.toString("hex", x * 4, x * 4 + 4)));
}
const count = (png: Buffer, colour: string) => pixels(png).flat().filter((p) => p === colour).length;

describe("297.4 the icon at an agency's address", () => {
  let agency: Agency;

  beforeEach(async () => {
    vi.stubEnv("TRUSTED_PROXY_SECRET", SECRET);
    const store = (state.store = new MemoryStore());
    clearPlatformSettingsCache();
    const { client: own } = await registerClient(store, { name: "Nile Studio", email: "boss@studio.test", whatsapp: "+905446731942", siteUrl: "", password: null }, NOW);
    agency = (await store.createAgency({ clientId: own.id, name: "Nile Studio", status: "active", tier: "tier_2", discountBp: null, noContact: false }, NOW))!;
    await store.updateAgency(agency.id, { brand: { name: "Nile Apps", logoAssetId: null, colour: "#0A7C66", supportWhatsapp: "201001112222", supportEmail: null } }, NOW);
    await store.setAgencyAddress(agency.id, { domain: "apps.nile.test" }, NOW);
    await store.updateAgency(agency.id, { domainLive: true }, NOW);
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it("is asked for there, and only there", async () => {
    for (const [path, size] of ICONS) {
      const there = await proxy(at(path, AT_AGENCY));
      expect(new URL(there.headers.get("x-middleware-rewrite")!).pathname).toBe(`/api/agency-icon/${size}`);
      expect(there.headers.get("x-middleware-request-x-yallapp-host")).toBe("apps.nile.test");
      expect(proxyAsked({ config, url: path, headers: AT_AGENCY }), path).toBe(true);
      // Our own address, a visitor who makes the header up, and the community's: the public folder's file.
      const elsewhere: Record<string, string>[] = [{}, { "x-yallapp-host": "apps.nile.test" }, { ...AT_AGENCY, "x-yallapp-host": "community.yallapp.com.tr" }];
      for (const headers of elsewhere) {
        expect((await proxy(at(path, headers))).headers.get("x-middleware-rewrite"), path).toBeNull();
      }
    }
    expect(proxyAsked({ config, url: "/favicon.ico", headers: {} })).toBe(false);
  });

  it("is the agency's first letter on its colour, kept by the browser alone", async () => {
    const tab = await icon("48");
    expect(tab.response.status).toBe(200);
    expect(tab.response.headers.get("content-type")).toBe("image/png");
    expect(tab.response.headers.get("cache-control")).toBe("private, max-age=86400");
    expect(readPngInfo(tab.png)).toMatchObject({ width: 48, height: 48 });
    expect(pixels(tab.png)[0]![0]).toBe("00000000");
    expect(count(tab.png, "0a7c66ff")).toBeGreaterThan(48 * 48 * 0.5);
    expect(count(tab.png, "ffffffff")).toBeGreaterThan(48 * 48 * 0.05);
    // A phone rounds the corners itself: the colour fills the square.
    const home = await icon("180");
    expect(readPngInfo(home.png)).toMatchObject({ width: 180, height: 180 });
    expect(new Set([pixels(home.png)[0]![0], pixels(home.png)[179]![179]])).toEqual(new Set(["0a7c66ff"]));
    expect(count(home.png, "ffffffff")).toBeGreaterThan(180 * 180 * 0.05);
    expect((await icon("49")).response.status).toBe(404);
  });

  it("stays ours for an agency without white label, and for whoever asks without our proxy", async () => {
    const file = (name: string) => readFileSync(`public/${name}`);
    for (const [, size, name] of ICONS) expect((await icon(size, {})).png.equals(file(name)), name).toBe(true);
    await state.store.updateAgency(agency.id, { tier: "tier_1" }, NOW);
    for (const [, size, name] of ICONS) expect((await icon(size)).png.equals(file(name)), name).toBe(true);
  });

  it("has a letter in Latin or in Arabic; a name that starts with anything else is its colour alone, with nothing asked of the web", async () => {
    const web = vi.fn();
    vi.stubGlobal("fetch", web);
    const ink = async (name: string) => count(Buffer.from(await agencyIconPng({ name, colour: "#0A7C66" }, 48, "square")), "ffffffff");
    for (const name of ["nile", "Şehir", "نيل", "7 Apps"]) expect(await ink(name), name).toBeGreaterThan(40);
    for (const name of ["🚀 Rocket", "東京", "<b>"]) expect(await ink(name), name).toBe(0);
    expect(web).not.toHaveBeenCalled();
  });
});
