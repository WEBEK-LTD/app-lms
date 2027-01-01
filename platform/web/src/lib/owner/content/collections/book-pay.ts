import { bookingSetup } from "../../../bookings/setup";
import { catalogSettings } from "../../../catalog/settings";
import type { App, CatalogCurrency } from "../../../data/types";
import type { DataStore } from "../../../data/store";
import { donationSettingsOf } from "../../../donations/service";
import { eventSettingsOf } from "../../../events/service";
import type { Collection, Content } from "../types";
import { PAY } from "./shop-pay";

/**
 * 315 The Payments tab of Membership plans, Events and Campaigns: the shop's
 * own gateway and ways to pay (shop-pay.ts), in the currency these sell in.
 */

const kindOf = (app: App) => app.connector?.kind;
const sells = async (store: DataStore, app: App): Promise<CatalogCurrency> =>
  kindOf(app) === "events" ? (await eventSettingsOf(store, app.id)).currency : kindOf(app) === "campaigns" ? donationSettingsOf(await store.getDonationSettings(app.id)).currency : bookingSetup(app).rules.currency;
const inTheirs = async (c: Content): Promise<Content> => ({ ...c, app: { ...c.app, catalogSettings: { ...catalogSettings(c.app), currency: await sells(c.store, c.app) } } });

const shops = (id: string) => PAY.find((x) => x.id === id)!;
const gateway = shops("card-gateway");
const ways = shops("ways-to-pay");
const testing = gateway.acts!.test!;

export const bookPayments: Collection[] = [
  {
    ...gateway,
    has: (app) => ["bookings", "events", "campaigns"].includes(kindOf(app) ?? ""),
    list: async (c) => gateway.list!(await inTheirs(c)),
    detail: async (c, id) => {
      const found = await gateway.detail!(await inTheirs(c), id);
      if (!found || kindOf(c.app) !== "campaigns") return found;
      // A charity's own words: no commission on donations, and whose account it needs.
      return { ...found, sections: [{ title: null, text: c.t("donations.payIntro") }, ...found.sections.slice(0, -1), { title: c.t("shop.ownAccount"), text: c.t("donations.keysText") }] };
    },
    acts: {
      ...gateway.acts,
      test: {
        ...testing,
        action: async (data, owner) => {
          const app = owner.apps.find((a) => a.id === data.get("app"));
          if (app) data.set("currency", await sells(owner.deps.store, app));
          return testing.action(data, owner);
        },
        data: (c, id, values, data, more) => {
          testing.data?.(c, id, values, data, more);
          data.set("app", c.app.id);
        },
      },
    },
  },
  // Donations are by card only.
  { ...ways, has: (app) => ["bookings", "events"].includes(kindOf(app) ?? "") },
];
