import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { dashboardTextFor } from "@/lib/dashboard-words";
import { relabel } from "@/lib/analytics/localize";
import { isNamedScreen, screenKindAt, screenName } from "@/lib/analytics/screens";
import { INNER_SCREENS } from "@/lib/pages/inner-screens";

/**
 * 295.18 Every screen the app can report opening has a name in the usage
 * statistics, in the owner's language. The list is the app's own
 * (mobile/test/unit/phase295_screen_names_test.dart writes it from its
 * routes): a new screen is named here, or this test says which isn't.
 */
const KINDS = JSON.parse(readFileSync(new URL("../../../../mobile/test/support/screen_kinds.json", import.meta.url), "utf8")) as string[];
const ARABIC = /[\u0600-\u06ff]/;

describe("295.18 the screens of an app, by name", () => {
  it("names every screen of every app type in the three languages", () => {
    expect(KINDS.length).toBeGreaterThan(200);
    expect(KINDS.filter((kind) => !isNamedScreen(kind))).toEqual([]);
    for (const kind of KINDS) {
      expect(screenName(kind, "ar"), kind).toMatch(ARABIC);
      for (const lang of ["en", "tr"] as const) expect(screenName(kind, lang), `${kind} ${lang}`).not.toMatch(/[\u0600-\u06ff]|_|undefined/);
      expect(screenName(kind, "tr"), kind).not.toBe(screenName(kind, "en"));
    }
  });

  it("reads an address as the app does, for the screens Studio draws around", () => {
    expect(screenKindAt("/account/settings/devices")).toBe("account_settings_devices");
    expect(screenKindAt("/course/:id/leaderboard")).toBe("course_leaderboard");
    expect(screenKindAt("/account/orders/:id")).toBe("order");
    expect(screenKindAt("/chat/:id")).toBe("chat_conversation");
    expect(INNER_SCREENS.map((s) => screenKindAt(s.path)).filter((kind) => !KINDS.includes(kind))).toEqual([]);
  });

  it("says a newer app's screen by its own words, and a web tab as a web page", () => {
    expect(screenName("gift_registry", "ar")).toBe("Gift registry");
    expect(screenName("web_tab_blog", "ar")).toBe("صفحة ويب");
    expect(screenName("home")).toBe("Home");
  });

  it("in Arabic on the statistics page, with the countries and what is left", () => {
    const share = { value: 3, share: 0.5 };
    const names = (kind: Parameters<typeof relabel>[2], items: [key: string, label: string][]) =>
      relabel(items.map(([key, label]) => ({ key, label, ...share })), dashboardTextFor("ar"), kind).map((s) => s.label);
    expect(names("screen", [["home", "Home"], ["account_orders", "My orders"], ["other", "Other"]])).toEqual(["الرئيسية", "طلباتي", "تانية"]);
    expect(names("country", [["eg", "Egypt"], ["unknown", "Unknown"]])).toEqual(["مصر", "مش معروف"]);
  });
});
