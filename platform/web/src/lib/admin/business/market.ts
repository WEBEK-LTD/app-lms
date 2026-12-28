import type { MarketPlanPeriod, MarketRating, MarketTemplate, MarketTemplateStatus, TemplateDesigner, TemplateLicence, TemplateOrder } from "../../data/studio-market-types";
import type { DemoVisit } from "../../data/types";
import { DEMO_BRANDS } from "../../demo/content";
import type { DemoId } from "../../demo/constants";
import { DEMO_VISIT_DAYS } from "../../live-activity/types";
import { inDays, sinceOf, type Period } from "../../site-analytics/period";
import { isHouseDesigner } from "../../studio-market/house-photo";
import { templateKinds } from "../../studio-market/kinds";
import { templateText } from "../../studio-market/templates";
import { countryLabel, csvMoney, demoIdOf, groupBy, inSlots, share, slotsOf, tally, teamDay, type CsvTable, type Reading, type Slots } from "./common";

/**
 * 300 Admin › Analytics › Market: the Studio Market's templates, who gets
 * them, the money and our part of it (US dollars, as a template is priced),
 * the designers and the reviews; and the sign-ins to the demo apps, of the
 * few days they are kept. What the demo account gets isn't counted; our own
 * free templates are, under our name.
 */

const PERIOD_LABEL: Record<MarketPlanPeriod, string> = { "1m": "1 month", "3m": "3 months", "6m": "6 months", "1y": "1 year", "2y": "2 years", life: "Lifetime" };
const STATUS_LABEL: Record<MarketTemplateStatus, string> = { published: "Published", in_review: "Waiting for our review", changes_requested: "Sent back to the designer", draft: "Draft" };
const HOUR_MS = 3_600_000;

export interface Sales {
  orders: number;
  gross: number;
  ours: number;
  designers: number;
}

export interface MarketReport {
  published: number;
  added: { now: number; before: number };
  /** Templates people got, free or paid. */
  got: { now: number; before: number; free: number; paid: number; clients: number };
  sales: { now: Sales; before: Sales; ever: Sales };
  slots: Slots;
  gotBySlot: number[];
  gotBefore: number[] | null;
  grossBySlot: number[];
  grossBefore: number[] | null;
  oursBySlot: number[];
  states: { key: MarketTemplateStatus; name: string; count: number }[];
  prices: { free: number; paid: number };
  best: { id: string; title: string; designer: string; slug: string; free: boolean; got: number; ever: number; orders: number; gross: number; ours: number; views: number; stars: number | null; ratings: number }[];
  designers: { id: string; name: string; clientId: string; country: string; house: boolean; templates: number; got: number; orders: number; gross: number; theirs: number; ours: number; stars: number | null }[];
  newDesigners: { now: number; before: number; total: number };
  kinds: { key: string; name: string; templates: number; got: number; gross: number }[];
  plans: { key: string; name: string; orders: number; gross: number }[];
  /** Purchases and renewals. */
  bought: { buy: Sales; renew: Sales };
  checkouts: { started: number; paid: number; failed: number; left: number; open: number; rate: number | null };
  discounts: { key: string; name: string; orders: number; off: number }[];
  /** Charged by the gateway, by its own currency. */
  charged: { currency: string; cents: number; orders: number }[];
  reviews: { now: number; before: number; total: number; average: number | null; averageNow: number | null; stars: number[]; answered: number; hidden: number };
  onApps: { active: number; applied: number; ended: number };
  demos: { days: number; total: number; byDemo: { key: string; name: string; count: number }[]; byCountry: { key: string; name: string; count: number }[]; byDay: { key: string; count: number }[]; cut: boolean };
}

export interface MarketFacts {
  templates: MarketTemplate[];
  designers: TemplateDesigner[];
  licences: TemplateLicence[];
  /** Every paid order, and the ones started since the period before. */
  paid: TemplateOrder[];
  started: TemplateOrder[];
  ratings: MarketRating[];
  visits: DemoVisit[];
  demoId: string | null;
}

/** Enough for a week of every demo; past it the page says the count is cut. */
export const DEMO_VISITS_READ = 20_000;

export async function readMarket({ store, period, now }: Reading): Promise<MarketFacts> {
  const [demoId, templates, designers, licences, paid, started, ratings, visits] = await Promise.all([
    demoIdOf(store),
    store.listMarketTemplates({}),
    store.listTemplateDesigners(),
    store.listTemplateLicences({}),
    store.listTemplateOrders({ status: "paid" }),
    store.listTemplateOrders({ startedAfter: sinceOf(period.before.from) }),
    store.listMarketRatings({ withHidden: true }),
    store.listDemoVisitsSince(new Date(now.getTime() - DEMO_VISIT_DAYS * 24 * HOUR_MS), DEMO_VISITS_READ),
  ]);
  return { templates, designers, licences, paid, started, ratings, visits, demoId };
}

const sales = (orders: readonly TemplateOrder[]): Sales => ({
  orders: orders.length,
  gross: orders.reduce((n, o) => n + o.grossCents, 0),
  ours: orders.reduce((n, o) => n + o.yallappCents, 0),
  designers: orders.reduce((n, o) => n + o.designerCents, 0),
});
const average = (ratings: readonly MarketRating[]) => (ratings.length ? Math.round((ratings.reduce((n, r) => n + r.stars, 0) / ratings.length) * 10) / 10 : null);

export function marketReport(facts: MarketFacts, period: Period, now: Date): MarketReport {
  const { templates, demoId } = facts;
  const licences = facts.licences.filter((l) => l.clientId !== demoId);
  const paid = facts.paid.filter((o) => o.clientId !== demoId && o.paidAt);
  const orders = paid.filter((o) => inDays(o.paidAt!, period));
  const ordersBefore = paid.filter((o) => inDays(o.paidAt!, period.before));
  const got = licences.filter((l) => inDays(l.createdAt, period));
  const gotBefore = licences.filter((l) => inDays(l.createdAt, period.before));
  const ratings = facts.ratings.filter((r) => !r.hiddenAt);
  const designer = new Map(facts.designers.map((d) => [d.id, d]));
  const published = templates.filter((t) => t.status === "published");

  const slots = slotsOf(period);
  const slotsBefore = slots.by === "day" ? slotsOf(period.before, "day") : null;
  const gotOn = (l: TemplateLicence) => teamDay(l.createdAt);
  const paidOn = (o: TemplateOrder) => teamDay(o.paidAt!);

  const gotOf = groupBy(got, (l) => l.templateId);
  const everOf = groupBy(licences, (l) => l.templateId);
  const soldOf = groupBy(orders, (o) => o.templateId);
  const ratedOf = groupBy(ratings, (r) => r.templateId);
  const row = (t: MarketTemplate) => {
    const sold = sales(soldOf.get(t.id) ?? []);
    const rated = ratedOf.get(t.id) ?? [];
    return { id: t.id, title: templateText(t, "en").title, designer: designer.get(t.designerId)?.name ?? "", slug: t.slug, free: t.free, got: gotOf.get(t.id)?.length ?? 0, ever: everOf.get(t.id)?.length ?? 0, orders: sold.orders, gross: sold.gross, ours: sold.ours, views: t.views, stars: average(rated), ratings: rated.length };
  };

  const kinds = new Map<string, MarketReport["kinds"][number]>();
  for (const t of published) {
    for (const kind of templateKinds(t)) {
      const line = kinds.get(kind.id) ?? { key: kind.id, name: kind.name, templates: 0, got: 0, gross: 0 };
      kinds.set(kind.id, { ...line, templates: line.templates + 1, got: line.got + (gotOf.get(t.id)?.length ?? 0), gross: line.gross + sales(soldOf.get(t.id) ?? []).gross });
    }
  }

  const started = facts.started.filter((o) => o.clientId !== demoId && inDays(o.createdAt, period));
  const pending = started.filter((o) => o.status === "pending");
  const left = pending.filter((o) => now.getTime() - o.createdAt.getTime() > HOUR_MS).length;
  const paidOf = started.filter((o) => o.status === "paid").length;
  const failed = started.filter((o) => o.status === "failed").length;
  const discounted = orders.filter((o) => o.discount);
  const discountName = (o: TemplateOrder) => (o.discount!.kind === "coupon" ? `Coupon ${o.discount!.code ?? ""}`.trim() : o.discount!.kind === "flash" ? "Flash sales" : "Price drops");

  return {
    published: published.length,
    added: { now: templates.filter((t) => t.publishedAt && inDays(t.publishedAt, period)).length, before: templates.filter((t) => t.publishedAt && inDays(t.publishedAt, period.before)).length },
    got: { now: got.length, before: gotBefore.length, free: got.filter((l) => l.plan === "free").length, paid: got.filter((l) => l.plan !== "free").length, clients: new Set(got.map((l) => l.clientId)).size },
    sales: { now: sales(orders), before: sales(ordersBefore), ever: sales(paid) },
    slots,
    gotBySlot: inSlots(got, slots, gotOn),
    gotBefore: slotsBefore ? inSlots(gotBefore, slotsBefore, gotOn) : null,
    grossBySlot: inSlots(orders, slots, paidOn, (o) => o.grossCents),
    grossBefore: slotsBefore ? inSlots(ordersBefore, slotsBefore, paidOn, (o) => o.grossCents) : null,
    oursBySlot: inSlots(orders, slots, paidOn, (o) => o.yallappCents),
    states: (Object.keys(STATUS_LABEL) as MarketTemplateStatus[]).map((key) => ({ key, name: STATUS_LABEL[key], count: templates.filter((t) => t.status === key).length })),
    prices: { free: published.filter((t) => t.free).length, paid: published.filter((t) => !t.free).length },
    best: templates.map(row).filter((t) => t.got + t.orders + t.ever > 0).sort((a, b) => b.got - a.got || b.gross - a.gross || b.ever - a.ever || a.title.localeCompare(b.title)),
    designers: facts.designers
      .map((d) => {
        const own = templates.filter((t) => t.designerId === d.id);
        const sold = sales(orders.filter((o) => o.designerId === d.id));
        return { id: d.id, name: d.name, clientId: d.clientId, country: countryLabel(d.country), house: isHouseDesigner(d), templates: own.filter((t) => t.status === "published").length, got: own.reduce((n, t) => n + (gotOf.get(t.id)?.length ?? 0), 0), orders: sold.orders, gross: sold.gross, theirs: sold.designers, ours: sold.ours, stars: average(ratings.filter((r) => r.designerId === d.id)) };
      })
      .filter((d) => d.templates + d.got + d.orders > 0)
      .sort((a, b) => b.gross - a.gross || b.got - a.got || b.templates - a.templates || a.name.localeCompare(b.name)),
    newDesigners: { now: facts.designers.filter((d) => !isHouseDesigner(d) && inDays(d.createdAt, period)).length, before: facts.designers.filter((d) => !isHouseDesigner(d) && inDays(d.createdAt, period.before)).length, total: facts.designers.filter((d) => !isHouseDesigner(d)).length },
    kinds: [...kinds.values()].sort((a, b) => b.got - a.got || b.templates - a.templates || a.name.localeCompare(b.name)),
    plans: [...groupBy(orders, (o) => o.plan)].map(([key, list]) => ({ key, name: PERIOD_LABEL[key as MarketPlanPeriod], orders: list.length, gross: sales(list).gross })).sort((a, b) => b.gross - a.gross),
    bought: { buy: sales(orders.filter((o) => o.kind === "buy")), renew: sales(orders.filter((o) => o.kind === "renew")) },
    checkouts: { started: started.length, paid: paidOf, failed, left, open: pending.length - left, rate: share(paidOf, paidOf + failed + left) },
    discounts: [...groupBy(discounted, discountName)].map(([name, list]) => ({ key: name, name, orders: list.length, off: list.reduce((n, o) => n + o.discount!.offCents, 0) })).sort((a, b) => b.orders - a.orders || a.name.localeCompare(b.name)),
    charged: [...groupBy(orders, (o) => o.currency)].map(([currency, list]) => ({ currency, cents: list.reduce((n, o) => n + o.amountCents, 0), orders: list.length })).sort((a, b) => b.orders - a.orders),
    reviews: {
      now: ratings.filter((r) => inDays(r.createdAt, period)).length,
      before: ratings.filter((r) => inDays(r.createdAt, period.before)).length,
      total: ratings.length,
      average: average(ratings),
      averageNow: average(ratings.filter((r) => inDays(r.createdAt, period))),
      stars: [5, 4, 3, 2, 1].map((n) => ratings.filter((r) => r.stars === n).length),
      answered: ratings.filter((r) => r.repliedAt).length,
      hidden: facts.ratings.length - ratings.length,
    },
    onApps: { active: licences.filter((l) => l.status === "active").length, applied: licences.filter((l) => l.status === "active" && l.appId).length, ended: licences.filter((l) => l.status === "ended").length },
    demos: {
      days: DEMO_VISIT_DAYS,
      total: facts.visits.length,
      byDemo: tally(facts.visits, (v) => v.demo).map((t) => ({ ...t, name: DEMO_BRANDS[t.key as DemoId]?.appName ?? t.key })),
      byCountry: tally(facts.visits, (v) => v.country ?? "unknown").map((t) => ({ ...t, name: countryLabel(t.key) })),
      byDay: tally(facts.visits, (v) => teamDay(v.at)).sort((a, b) => a.key.localeCompare(b.key)),
      cut: facts.visits.length >= DEMO_VISITS_READ,
    },
  };
}

// The CSV --------------------------------------------------------------------

export function marketTables(r: MarketReport): CsvTable[] {
  const usd = (cents: number) => csvMoney(cents, "USD");
  const slot = r.slots.by === "day" ? "Day" : "Month";
  return [
    {
      title: "Studio Market",
      head: ["Measure", "This period", "Before"],
      rows: [
        ["Templates published for the first time", r.added.now, r.added.before],
        ["Templates people got", r.got.now, r.got.before],
        ["Of them paid", r.got.paid, null],
        ["Paid orders", r.sales.now.orders, r.sales.before.orders],
        ["Sales, USD", usd(r.sales.now.gross), usd(r.sales.before.gross)],
        ["Our part, USD", usd(r.sales.now.ours), usd(r.sales.before.ours)],
        ["The designers' part, USD", usd(r.sales.now.designers), usd(r.sales.before.designers)],
        ["New designers", r.newDesigners.now, r.newDesigners.before],
        ["Reviews", r.reviews.now, r.reviews.before],
      ],
    },
    { title: `By ${slot.toLowerCase()}`, head: [slot, "Templates people got", "Sales, USD", "Our part, USD"], rows: r.slots.keys.map((k, i) => [k, r.gotBySlot[i]!, usd(r.grossBySlot[i]!), usd(r.oursBySlot[i]!)]) },
    { title: "Templates now", head: ["State", "Templates"], rows: [...r.states.map((s): (string | number)[] => [s.name, s.count]), ["Published and free", r.prices.free], ["Published and paid", r.prices.paid]] },
    { title: "Templates", head: ["Template", "Designer", "Got in this period", "Got since the start", "Paid orders", "Sales, USD", "Our part, USD", "Views since the start", "Stars", "Reviews"], rows: r.best.map((t) => [t.title, t.designer, t.got, t.ever, t.orders, usd(t.gross), usd(t.ours), t.views, t.stars, t.ratings]) },
    { title: "Designers", head: ["Designer", "Country", "Published templates", "Got in this period", "Paid orders", "Sales, USD", "Their part, USD", "Our part, USD", "Stars"], rows: r.designers.map((d) => [d.name, d.country, d.templates, d.got, d.orders, usd(d.gross), usd(d.theirs), usd(d.ours), d.stars]) },
    { title: "Kinds (a template can be in up to 3)", head: ["Kind", "Published templates", "Got in this period", "Sales, USD"], rows: r.kinds.map((k) => [k.name, k.templates, k.got, usd(k.gross)]) },
    { title: "How long they paid for", head: ["Period", "Paid orders", "Sales, USD"], rows: r.plans.map((p) => [p.name, p.orders, usd(p.gross)]) },
    { title: "Purchases and renewals", head: ["Kind", "Paid orders", "Sales, USD", "Our part, USD"], rows: [["Bought", r.bought.buy.orders, usd(r.bought.buy.gross), usd(r.bought.buy.ours)], ["Renewed", r.bought.renew.orders, usd(r.bought.renew.gross), usd(r.bought.renew.ours)]] },
    { title: "Checkouts started", head: ["Started", "Paid", "Failed", "Left", "Open now", "Paid, %"], rows: [[r.checkouts.started, r.checkouts.paid, r.checkouts.failed, r.checkouts.left, r.checkouts.open, r.checkouts.rate]] },
    { title: "Discounts", head: ["Discount", "Paid orders", "Taken off, USD"], rows: r.discounts.map((d) => [d.name, d.orders, usd(d.off)]) },
    { title: "Charged by the gateway", head: ["Currency", "Amount", "Paid orders"], rows: r.charged.map((c) => [c.currency, csvMoney(c.cents, c.currency), c.orders]) },
    { title: "Reviews since the start", head: ["Stars", "Reviews"], rows: r.reviews.stars.map((n, i) => [5 - i, n]) },
    { title: `Demo apps: sign-ins in the last ${r.demos.days} days`, head: ["Demo", "Sign-ins"], rows: r.demos.byDemo.map((d) => [d.name, d.count]) },
    { title: `Demo apps: countries, the last ${r.demos.days} days`, head: ["Country", "Sign-ins"], rows: r.demos.byCountry.map((d) => [d.name, d.count]) },
  ];
}
