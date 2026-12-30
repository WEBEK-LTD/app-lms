import { beforeEach, describe, expect, it, vi } from "vitest";

/**
 * 317.9 A link that changes the account or the app the dashboard works on
 * does it on a click only: Next.js reads the links of a page ahead, and a
 * page that merely showed one made the change by itself.
 */
const APP = "0f8e3f7a-1111-4222-8333-444455556666";
const chosen = vi.hoisted(() => ({ business: [] as string[], app: [] as string[] }));
vi.mock("@/lib/auth/session", () => ({
  APP_COOKIE: "yallapp_app",
  getCurrentUser: async () => ({ id: "user" }),
  getClientContext: async () => ({ apps: [{ id: APP }] }),
  chooseBusiness: async (id: string) => void chosen.business.push(id),
  chooseApp: async (id: string) => void chosen.app.push(id),
}));
vi.mock("@/lib/data", () => ({ getStore: async () => ({}) }));
vi.mock("@/lib/agencies/access", () => ({ agencyRunBy: async () => ({ business: { client: { id: "agency" } } }) }));

import { GET as ownApps } from "@/app/agency/own/route";
import { GET as openApp } from "@/app/dashboard/open/[appId]/route";
import { GET as open } from "@/app/dashboard/open/route";

const AHEAD: Record<string, string>[] = [{ "next-router-prefetch": "1" }, { "next-router-prefetch": "2", rsc: "1" }, { "next-router-segment-prefetch": "/_tree" }, { "sec-purpose": "prefetch;prerender" }, { purpose: "prefetch" }];
const links = {
  "/agency/own": (request: Request) => ownApps(request),
  [`/dashboard/open?app=${APP}&to=builds`]: (request: Request) => open(request),
  [`/dashboard/open/${APP}?to=builds`]: (request: Request) => openApp(request, { params: Promise.resolve({ appId: APP }) }),
};

describe("317.9 links that change what the dashboard works on", () => {
  beforeEach(() => {
    chosen.business.length = 0;
    chosen.app.length = 0;
  });

  it.each(Object.entries(links))("%s read ahead changes nothing", async (path, get) => {
    for (const headers of AHEAD) {
      const answer = await get(new Request(`http://localhost${path}`, { headers }));
      expect(answer.status, JSON.stringify(headers)).toBe(204);
      expect(answer.headers.get("set-cookie")).toBeNull();
      expect(answer.headers.get("cache-control")).toBe("no-store");
    }
    expect(chosen).toEqual({ business: [], app: [] });
  });

  it("a click changes it", async () => {
    const [own, byQuery, byPath] = await Promise.all(Object.entries(links).map(([path, get]) => get(new Request(`http://localhost${path}`, { headers: { rsc: "1" } }))));
    for (const answer of [own!, byQuery!, byPath!]) expect(answer.status).toBe(303);
    expect(chosen).toEqual({ business: ["agency"], app: [APP] });
    expect(byPath!.headers.get("set-cookie")).toContain(`yallapp_app=${APP}`);
  });
});
