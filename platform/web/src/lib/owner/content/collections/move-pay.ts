import { catalogSettings } from "../../../catalog/settings";
import type { App, CatalogCurrency } from "../../../data/types";
import type { DataStore } from "../../../data/store";
import { deliverySettingsOf } from "../../../delivery/settings";
import { marketCurrency } from "../../../market/settings";
import { isMarketplaceApp } from "../../../market/plan";
import type { Collection, Content } from "../types";
import { schoolCurrency, schoolSettingsOf } from "../../../school/settings";
import { isDelivery, isRides } from "./move-parts";
import { isSchool } from "./school-common";
import { PAY } from "./shop-pay";

/**
 * 315 The card payments of Delivery settings, Ride settings and (326) School settings: the shop's own
 * gateway (shop-pay.ts), always the company's account, in its own currency.
 */

async function currencyOf(store: DataStore, app: App): Promise<CatalogCurrency> {
  if (isSchool(app)) return schoolCurrency(schoolSettingsOf(await store.getSchoolSettings(app.id), app));
  const settings = deliverySettingsOf(await store.getDeliverySettings(app.id));
  return (isMarketplaceApp(app) ? marketCurrency(settings) : settings.currency) as CatalogCurrency;
}
const inTheirs = async (c: Content): Promise<Content> => ({ ...c, app: { ...c.app, catalogSettings: { ...catalogSettings(c.app), currency: await currencyOf(c.store, c.app) } } });

const intro = (c: Content) => c.t(isSchool(c.app) ? "school.payIntro" : isRides(c.app) ? "rides.payIntro" : "delivery.payIntro");

const gateway = PAY.find((x) => x.id === "card-gateway")!;
const testing = gateway.acts!.test!;

export const PAYMENTS: readonly Collection[] = [
  {
    ...gateway,
    has: (app) => isDelivery(app) || isRides(app) || isSchool(app),
    list: async (c) => (await gateway.list!(await inTheirs(c))).map((r) => ({ ...r, subtitle: catalogSettings(c.app).payment ? r.subtitle : intro(c) })),
    detail: async (c, id) => {
      const found = await gateway.detail!(await inTheirs(c), id);
      return found && { ...found, sections: [{ title: null, text: intro(c) }, ...found.sections.slice(0, -1), { title: c.t("shop.ownAccount"), text: c.t("donations.keysText") }] };
    },
    save: { action: gateway.save!.action, data: async (c, sent, id, data) => gateway.save!.data?.(await inTheirs(c), sent, id, data) },
    acts: {
      ...gateway.acts,
      test: {
        ...testing,
        action: async (data, owner) => {
          const app = owner.apps.find((a) => a.id === data.get("app"));
          if (app) data.set("currency", await currencyOf(owner.deps.store, app));
          return testing.action(data, owner);
        },
        data: (c, id, values, data, more) => {
          testing.data?.(c, id, values, data, more);
          data.set("app", c.app.id);
        },
      },
    },
  },
];
