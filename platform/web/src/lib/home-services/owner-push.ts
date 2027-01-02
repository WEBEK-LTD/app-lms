import type { App } from "../data/types";
import type { HsCompanyNews } from "../hosted/connectors/home-services";
import { pushToOwner, type OwnerPushDeps } from "../owner/push";
import { orderReference } from "./views";

/** 331 The company's phones: a request, a complaint, a warranty and someone who wants to join. */
export function pushHomeServicesNews(deps: OwnerPushDeps, app: App, news: HsCompanyNews): Promise<number> {
  if (app.demo) return Promise.resolve(0);
  return pushToOwner(
    deps,
    app.clientId,
    news.kind === "complaint" ? "new_message" : "new_order",
    (w) => ({
      title: w.t(`homeServices.push_${news.kind}`, { number: "order" in news ? orderReference(news.order) : "" }),
      body: "order" in news ? news.text.replace(/\n/g, " · ").slice(0, 160) : news.pro.name,
    }),
    { app_id: app.id, ...("order" in news ? { home_service_order_id: String(news.order.id) } : { home_service_pro_id: String(news.pro.id) }) },
    news.kind === "complaint" ? "messages" : "orders",
  );
}
