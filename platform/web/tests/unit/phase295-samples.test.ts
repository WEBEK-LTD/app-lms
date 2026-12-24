import { readFileSync } from "node:fs";
import { join } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { SystemScreen, type SystemScreenProps } from "@/components/studio/premium-chrome";
import { accountEntries, chromeList, chromeNotes, settingsAlerts } from "@/lib/studio/premium-chrome-samples";
import { chromeWords } from "@/lib/studio/premium-chrome-words";
import { screenDrawing } from "@/lib/studio/screen-drawing";

/**
 * 295.10 The drawings of the account, the settings, the notifications and
 * the lists are of the kind of app they stand in: a school's notices are its
 * homework, a ride app's list is its rides. Their words are the app's own
 * (mobile/lib/l10n/app_*.arb) and their notices are worded as they are sent.
 */
const LANGS = ["en", "ar", "tr"] as const;
type Lang = (typeof LANGS)[number];

const ENGINES = ["store", "lms", "school", "delivery", "food", "rides", "travel", "booking", "events", "car_showroom", "real_estate", "news", "donations", "community"] as const;

const root = join(__dirname, "../..");
const arb = Object.fromEntries(LANGS.map((l) => [l, JSON.parse(readFileSync(join(root, `../../mobile/lib/l10n/app_${l}.arb`), "utf8")) as Record<string, unknown>])) as Record<Lang, Record<string, unknown>>;
/** The app's word by its key, in the three languages. */
const word = (key: string, l: Lang) => {
  const said = arb[l][key];
  if (typeof said !== "string") throw new Error(`the app has no word ${key} in ${l}`);
  return said;
};

const draw = (props: Partial<SystemScreenProps> & Pick<SystemScreenProps, "screen">) =>
  renderToStaticMarkup(createElement(SystemScreen, { look: "large", dark: false, lang: "en", brand: "#B5462A", accent: null, image: null, title: null, hidesTitle: false, top: 30, ...props }));

/** Every `{ title, body }` a notify file writes in one language, as patterns: what it fills in may be anything. */
function sent(file: string, l: Lang): { title: RegExp; body: RegExp }[] {
  // What is said only when known ("(a white Toyota)") left out.
  const text = readFileSync(join(root, "src/lib", file), "utf8").replace(/\$\{\w+ \? `[^`]*` : ""\}/g, "");
  const out: { title: RegExp; body: RegExp }[] = [];
  for (const m of text.matchAll(new RegExp(`^\\s*${l}: \\([^)]*\\) => \\(\\{ title: ("[^"]*"|\`[^\`]*\`), body: ("[^"]*"|\`[^\`]*\`) \\}\\),?$`, "gm"))) {
    const pattern = (literal: string) => new RegExp(`^${literal.slice(1, -1).split(/\$\{[^}]*\}/).map((x) => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("(.+)")}$`);
    out.push({ title: pattern(m[1]!), body: pattern(m[2]!) });
  }
  return out;
}

describe("the account's entries", () => {
  const KEYS: Record<string, string[]> = {
    store: ["myOrders", "myPoints", "wishlist"],
    lms: ["myOrders", "myCertificates", "wishlist"],
    booking: ["myOrders"],
    events: ["myOrders"],
    food: ["tabFoodOrders"],
    delivery: ["tabShipments"],
    rides: ["tabMyRides"],
  };

  it("are the ones each kind of app has, in its words", () => {
    for (const app of ENGINES) for (const l of LANGS) expect(accountEntries(app, l).map((e) => e.label), `${app} ${l}`).toEqual((KEYS[app] ?? []).map((k) => word(k, l)));
  });

  it("stand in the drawing's first group, and the first three on its cover", () => {
    const rides = draw({ screen: "account", app: "rides" });
    expect(rides).toContain("My rides");
    expect(rides).not.toContain("My orders");
    expect(rides).not.toContain("My points");
    const shop = draw({ screen: "account", app: "store" });
    for (const said of ["My orders", "My points", "Wishlist", "340"]) expect(shop).toContain(said);
    // A school's has nothing of its own there: what every app has stays.
    const school = draw({ screen: "account", app: "school" });
    expect(school).not.toContain("My orders");
    expect(school).not.toContain(word("accountAndApp", "en").replace("&", "&amp;"));
    for (const key of ["notifications", "settings", "helpAndSupport", "logOut"]) expect(school).toContain(word(key, "en").replace("&", "&amp;"));
  });
});

describe("the drawings' words", () => {
  it("are the app's own", () => {
    for (const l of LANGS) {
      const w = chromeWords(l);
      const same: [string, string][] = [
        [w.accountAndApp, "accountAndApp"],
        [w.rows.notifications, "notifications"],
        [w.rows.settings, "settings"],
        [w.rows.language, "language"],
        [w.rows.help, "helpAndSupport"],
        [w.rows.privacy, "privacyPolicy"],
        [w.rows.terms, "termsAndConditions"],
        [w.rows.devices, "registeredDevices"],
        [w.rows.password, "changePassword"],
        [w.rows.deleteAccount, "deleteAccount"],
        [w.rows.logOut, "logOut"],
        [w.display, "display"],
        [w.appearance, "appearance"],
        [w.modes[0], "themeSystem"],
        [w.modes[1], "themeLight"],
        [w.modes[2], "themeDark"],
        [w.security, "security"],
        [w.devicesNote, "deviceNoLimit"],
        [w.thisDevice, "thisDevice"],
        [w.lastUsed, "lastUsed"],
        [w.passwordFields[0], "currentPassword"],
        [w.passwordFields[1], "newPassword"],
        [w.passwordFields[2], "confirmPassword"],
      ];
      for (const [said, key] of same) expect(said, `${key} ${l}`).toBe(word(key, l));
      expect(w.passwordIntro, l).toBe(word("newPasswordIntro", l).replace("{min}", "8"));
    }
  });

  it("name in the settings the notifications each kind of app sends", () => {
    const KEYS: Record<string, string[]> = {
      store: ["notifyOrderUpdates", "newsAndOffers"],
      lms: ["notifyNewLessons", "notifyAnnouncements", "notifyDailyReminder"],
      news: ["notifyBreakingNews", "newsAndOffers"],
      donations: ["notifyCampaignUpdates", "newsAndOffers"],
    };
    for (const app of ENGINES) for (const l of LANGS) expect(settingsAlerts(app, l), `${app} ${l}`).toEqual((KEYS[app] ?? ["newsAndOffers"]).map((k) => word(k, l)));
  });
});

describe("the notices", () => {
  /** Whose words each is, by the file that sends it; the others are the shop's own messages, written by its owner. */
  const SENT: Record<string, { file: string; notes: number[] }> = {
    lms: { file: "hosted/auto-notifications.ts", notes: [0, 1] },
    school: { file: "school/notify.ts", notes: [0, 1] },
    delivery: { file: "delivery/notify.ts", notes: [0, 1, 2] },
    food: { file: "food/notify.ts", notes: [0, 1] },
    rides: { file: "rides/notify.ts", notes: [0, 1] },
    travel: { file: "travel/notify.ts", notes: [1] },
    booking: { file: "hosted/auto-notifications.ts", notes: [0] },
    events: { file: "hosted/auto-notifications.ts", notes: [0] },
    car_showroom: { file: "showroom/notify.ts", notes: [0, 1] },
  };

  it("are three of the app's own kind, worded as they are sent", () => {
    for (const l of LANGS) {
      for (const app of ENGINES) expect(chromeNotes(app, l), `${app} ${l}`).toHaveLength(3);
      for (const [app, { file, notes }] of Object.entries(SENT)) {
        const words = sent(file, l);
        expect(words.length, `${file} ${l}`).toBeGreaterThan(0);
        for (const i of notes) {
          const { head, text } = chromeNotes(app, l)[i]!;
          expect(words.some((w) => w.title.test(head) && w.body.test(text)), `${app} ${l}: ${head} / ${text}`).toBe(true);
        }
      }
    }
  });

  it("name the academy's own course, and a flight's codes read from the left in Arabic too", () => {
    expect(chromeNotes("lms", "en", "Interior design")[1]!.text).toBe("A few minutes today keeps you going in Interior design.");
    expect(chromeNotes("lms", "ar", null)[1]!.text).toContain("الإنجليزية للمبتدئين");
    for (const l of LANGS) expect(chromeNotes("travel", l)[0]!.head).toBe("IST → DXB");
  });

  it("stand in the drawing: a school's are its homework, never an order", () => {
    const html = draw({ screen: "notifications", app: "school" });
    expect(html).toContain("New Maths homework");
    expect(html).not.toMatch(/your order|order #|courier/i);
    expect(draw({ screen: "notifications", app: "store" })).toContain("Your order is on its way");
  });
});

describe("the lists", () => {
  it("are the app's own screen, with its numbers and its states", () => {
    const LISTS: [screen: string, app: string, title: string, ref: RegExp, going: string, over: string][] = [
      ["orders", "store", "myOrders", /1042/, "orderStageShipped", "completed"],
      ["orders", "lms", "myOrders", /1042/, "completed", "completed"],
      ["food_orders", "food", "tabFoodOrders", /F-1042/, "foodOnTheWay", "foodDelivered"],
      ["market_orders", "food", "marketMyOrders", /M-1042/, "marketStatusOnTheWay", "marketStatusDelivered"],
      ["my_rides", "rides", "tabMyRides", /R-2051/, "rideInProgress", "rideCompleted"],
      ["shipments", "delivery", "tabShipments", /S-1042/, "shipmentOnTheWay", "shipmentDelivered"],
      ["trips", "travel", "travelTabTrips", /T-[A-Z0-9]{6}/, "travelConfirmed", "travelCompleted"],
      ["appointments", "booking", "tabAppointments", /17:00/, "appointmentStatusApproved", "appointmentStatusCompleted"],
      ["tickets", "events", "tabTickets", /20:00/, "ticketStatusValid", "ticketStatusUsed"],
    ];
    for (const l of LANGS) {
      for (const [screen, app, title, ref, going, over] of LISTS) {
        const list = chromeList(screen, app, l);
        expect(list.title, `${screen} ${l}`).toBe(word(title, l));
        expect(list.rows).toHaveLength(3);
        expect(`${list.rows[0]!.title} ${list.rows[0]!.meta}`, `${screen} ${l}`).toMatch(ref);
        expect(list.rows[0]!.status, `${screen} ${l}`).toBe(word(going, l));
        expect(list.rows[2]!.status, `${screen} ${l}`).toBe(word(over, l));
      }
      expect(chromeList("orders", "store", l).rows[0]!.title).toBe(word("orderNumber", l).replace("{number}", "1042"));
      expect(chromeList("food_orders", "food", l).rows[0]!.title).toBe(word("foodOrderHeading", l).replace("{reference}", "F-1042"));
      expect(chromeList("market_orders", "food", l).rows[0]!.title).toBe(word("marketOrderTitle", l).replace("{reference}", "M-1042"));
      expect(chromeList("my_donations", "donations", l).title).toBe(word("tabMyDonations", l));
    }
  });

  it("are drawn on the page around each", () => {
    const rides = draw({ screen: "lists", app: "rides", list: "my_rides" });
    expect(rides).toContain("My rides");
    expect(rides).toContain("R-2051");
    expect(rides).not.toContain("#1042");
    expect(draw({ screen: "lists", app: "store", list: "orders" })).toContain("Order #1042");
  });
});

describe("the settings, the devices and the password", () => {
  it("are drawn as the app draws each", () => {
    const settings = draw({ screen: "settings", app: "news", list: "settings" });
    for (const key of ["display", "language", "appearance", "themeSystem", "themeLight", "themeDark", "notifications", "notifyBreakingNews", "newsAndOffers", "security", "registeredDevices", "deleteAccount"]) expect(settings, key).toContain(word(key, "en"));
    // Only an app that signs in with a password has it changed there.
    expect(settings).not.toContain(word("changePassword", "en"));
    const devices = draw({ screen: "settings", app: "news", list: "devices", lang: "tr" });
    expect(devices).toContain('data-chrome-devices=""');
    expect(devices).toContain(word("registeredDevices", "tr"));
    expect(devices).toContain(word("deviceNoLimit", "tr"));
    expect(devices).toContain("(bu cihaz)");
    const password = draw({ screen: "settings", app: "news", list: "change_password", lang: "ar" });
    expect(password).toContain('data-chrome-password=""');
    for (const key of ["currentPassword", "newPassword", "confirmPassword", "changePassword"]) expect(password, key).toContain(word(key, "ar"));
  });

  it("know what runs the app on every page around a system screen", () => {
    const screens = { system: { look: "large" as const, image_url: null } };
    for (const screen of ["account", "settings", "devices", "change_password", "notifications", "edit_profile", "my_rides"]) expect(screenDrawing(screen, "rides", screens), screen).toMatchObject({ screen: "system", app: "rides" });
  });
});
