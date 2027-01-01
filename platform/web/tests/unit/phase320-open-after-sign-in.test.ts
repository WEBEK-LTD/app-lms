import { beforeEach, describe, expect, it, vi } from "vitest";

/** 320.9 "Choose a plan" in an app whose free trial is over opens the phone's browser, where its owner may not be signed in: signing in leads to the plan page, not to the dashboard's first one. */
const APP = "0f8e3f7a-1111-4222-8333-444455556666";
const who = vi.hoisted(() => ({ context: null as { apps: { id: string }[] } | null }));
vi.mock("@/lib/auth/session", () => ({ APP_COOKIE: "yallapp_app", getClientContext: async () => who.context }));

import { GET } from "@/app/dashboard/open/[appId]/route";
import { NEXT_COOKIE, safeNext } from "@/lib/apps/move-link";

async function open(to: string, appId = APP) {
  const answer = await GET(new Request(`http://localhost/dashboard/open/${appId}${to}`), { params: Promise.resolve({ appId }) });
  const cookies = Object.fromEntries(answer.headers.getSetCookie().map((c) => [c.slice(0, c.indexOf("=")), decodeURIComponent(c.slice(c.indexOf("=") + 1, c.indexOf(";")))]));
  return { to: new URL(answer.headers.get("location")!).pathname, cookies };
}

describe("320.9 an app's page asked for before signing in", () => {
  beforeEach(() => void (who.context = null));

  it("is kept through signing in, with its app", async () => {
    const asked = await open("?to=license");
    expect(asked).toEqual({ to: "/sign-in", cookies: { yallapp_app: APP, [NEXT_COOKIE]: `/dashboard/open/${APP}?to=license` } });
    expect(safeNext(asked.cookies[NEXT_COOKIE])).toBe(`/dashboard/open/${APP}?to=license`);
    // The same link once signed in: the page itself.
    who.context = { apps: [{ id: APP }] };
    expect(await open("?to=license")).toEqual({ to: "/dashboard/license", cookies: { yallapp_app: APP } });
  });

  it("and nothing that isn't such a page", async () => {
    for (const to of ["", "?to=", "?to=https://evil.example", "?to=license%26x=1", "?to=..%2F..%2Fadmin"]) expect((await open(to)).cookies[NEXT_COOKIE], to).toBeUndefined();
    expect((await open("?to=license", "not-an-app")).cookies).toEqual({});
    for (const path of [`/dashboard/open/${APP}`, `/dashboard/open/${APP}?to=license&next=//evil.example`, `//evil.example/dashboard/open/${APP}?to=license`, `/dashboard/open/${APP}?to=license\n`]) expect(safeNext(path), path).toBeNull();
  });
});
