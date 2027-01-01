import { teamWith, type Team } from "./admin-content-kit";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GET } from "@/app/api/admin/seo/google/callback/route";
import { gscSetting } from "@/lib/seo-bot/settings";

/** 326 Connecting Search Console from the phone: Google's sign-in in its browser, which has no session of ours. */

let team: Team;
const google = vi.fn(async (url: string | URL | Request) =>
  String(url).includes("/token") ? Response.json({ access_token: "a", refresh_token: "r", expires_in: 3600 }) : Response.json({ siteEntry: [{ siteUrl: "sc-domain:yallapp.test", permissionLevel: "siteOwner" }] }),
);
beforeEach(async () => {
  vi.stubEnv("SEARCH_CONSOLE_CLIENT_ID", "client");
  vi.stubEnv("SEARCH_CONSOLE_CLIENT_SECRET", "secret");
  vi.stubEnv("SESSION_SECRET", "test-session-secret-0123456789abcdef0123456789");
  vi.stubGlobal("fetch", google);
  team = await teamWith();
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

const begin = async () => {
  const pressed = await team.act("seo-settings", "connect", { id: "page" });
  expect(pressed.status, JSON.stringify(pressed.body)).toBe(200);
  const fact = pressed.body.shows[0].facts[0];
  expect(fact.kind).toBe("link");
  return new URL(fact.value).searchParams.get("state")!;
};
const back = (state: string, more = "code=abc") => GET(new Request(`https://yallapp.test/api/admin/seo/google/callback?${more}&state=${encodeURIComponent(state)}`));

describe("326 connecting Search Console from the phone", () => {
  it("connects with Google's answer, once", async () => {
    const state = await begin();
    const first = await back(state);
    expect(first.status).toBe(200);
    expect(await first.text()).toContain("Yallapp Business");
    expect(await gscSetting(team.store)).toMatchObject({ connectedBy: team.user.email });
    await team.act("seo-settings", "disconnect", { id: "page" });
    expect((await back(state)).status).toBe(400);
    expect(await gscSetting(team.store)).toBeNull();
  });

  it("takes only the newest start, and nothing forged, refused or from who may not any more", async () => {
    const old = await begin();
    const state = await begin();
    expect((await back(old)).status).toBe(400);
    // A forged one names nobody: the admin's own sign-in is asked for.
    await expect(back(`${state}x`)).rejects.toThrow("NEXT_REDIRECT");
    expect((await back(state, "error=access_denied")).status).toBe(400);
    expect(await gscSetting(team.store)).toBeNull();

    team = await teamWith("admin");
    const begun = await begin();
    await team.store.deleteAdminMember(team.user.id);
    expect((await back(begun)).status).toBe(400);
    expect(await gscSetting(team.store)).toBeNull();
  });

  it("isn't offered to a role that only reads", async () => {
    team = await teamWith("viewer");
    expect((await team.act("seo-settings", "connect", { id: "page" })).status).toBe(403);
  });
});
