import type { Metadata } from "next";
import { EmptyRow, MiniStats } from "@/app/admin/kit";
import Link from "@/app/admin/link";
import { shareText } from "@/lib/admin/business/common";
import { marketReport, readMarket } from "@/lib/admin/business/market";
import { requireAdmin } from "@/lib/auth/session";
import { getStore } from "@/lib/data";
import { count, dayLabel, percent, periodFrom, periodQuery } from "@/lib/site-analytics/period";
import { formatUsd } from "@/lib/studio-market/plans";
import { Cut, money, Note, OverTime, RankPanel } from "../business";
import { AnalyticsHead } from "../head";
import { CsvLink, InATable, NumberTable, Pair, Panel, Tile, Tiles } from "../kit";
import { MoneyColumns, MoneyTrend } from "../money-charts";

export const metadata: Metadata = { title: "Studio Market analytics" };
export const dynamic = "force-dynamic";

const starsText = (stars: number | null) => (stars === null ? "–" : `${stars} of 5`);

/** 300 Admin › Analytics › Market: the Studio Market's templates, who gets them, the money and our part, the designers and the reviews (lib/admin/business/market.ts). */
export default async function MarketAnalyticsPage({ searchParams }: PageProps<"/admin/analytics/market">) {
  await requireAdmin("view");
  const params = await searchParams;
  const store = await getStore();
  const now = new Date();
  const period = periodFrom(params, now);
  const r = marketReport(await readMarket({ store, period, now }), period, now);
  const s = r.sales;
  const byDay = r.slots.by === "day";
  const nobody = "Nobody got a template in these days.";
  const unsold = "No template was sold in these days.";

  return (
    <>
      <AnalyticsHead
        path="/market"
        period={period}
        text="Studio Market: the templates designers share, who gets them, and the money, in US dollars. Our own free templates are in it, under Yallapp's name."
        right={<CsvLink href={`/admin/analytics/market/csv${periodQuery(period)}`} />}
      />

      <Tiles>
        <Tile label="Templates people got" value={count(r.got.now)} icon="download" now={r.got.now} before={r.got.before} period={period} hint={`${count(r.got.free)} free, ${count(r.got.paid)} paid, by ${count(r.got.clients)} ${r.got.clients === 1 ? "client" : "clients"}`} />
        <Tile label="Sales" value={formatUsd(s.now.gross)} icon="payments" now={s.now.gross} before={s.before.gross} period={period} hint={`${count(s.now.orders)} paid ${s.now.orders === 1 ? "order" : "orders"}`} />
        <Tile label="Our part" value={formatUsd(s.now.ours)} icon="percent" now={s.now.ours} before={s.before.ours} period={period} hint={`The designers' part: ${formatUsd(s.now.designers)}`} />
        <Tile label="Templates on the market" value={count(r.published)} icon="storefront" hint={`${count(r.prices.free)} free, ${count(r.prices.paid)} paid`} />
        <Tile label="New templates" value={count(r.added.now)} icon="new_releases" now={r.added.now} before={r.added.before} period={period} hint="Published for the first time" />
        <Tile label="New designers" value={count(r.newDesigners.now)} icon="palette" now={r.newDesigners.now} before={r.newDesigners.before} period={period} hint={`${count(r.newDesigners.total)} in all, without us`} />
        <Tile label="Reviews" value={count(r.reviews.now)} icon="reviews" now={r.reviews.now} before={r.reviews.before} period={period} hint={`These days: ${starsText(r.reviews.averageNow)}. Since the start: ${starsText(r.reviews.average)}`} />
        <Tile label="On an app now" value={count(r.onApps.applied)} icon="apps" hint={`Of ${count(r.onApps.active)} templates people have now. ${count(r.onApps.ended)} ended`} />
      </Tiles>

      <Panel id="got" title={byDay ? "Templates people got, by day" : "Templates people got, by month"} text="Free or paid, the day each client got it. A renewal isn't counted again.">
        <OverTime label="Templates people got" unit="Templates" slots={r.slots} now={r.gotBySlot} before={r.gotBefore} empty={nobody} />
      </Panel>

      <Panel id="sales" title={byDay ? "Sales by day" : "Sales by month"} text="The price paid for templates, in US dollars, on the day it was paid: purchases and renewals.">
        {s.now.orders + s.before.orders > 0 ? (
          <>
            {byDay && r.slots.keys.length > 1 ? (
              <MoneyTrend label="Template sales by day in US dollars" today={period.today} days={r.slots.keys} now={r.grossBySlot} before={r.grossBefore} currency="USD" nowName="This period" beforeName="The period before" />
            ) : (
              <MoneyColumns label="Template sales in US dollars" keys={r.slots.keys} names={r.slots.names} cents={r.grossBySlot} currency="USD" unit="USD" />
            )}
            <InATable>
              <NumberTable
                caption="Template sales"
                head={[byDay ? "Day" : "Month", "Sales", "Our part"]}
                rows={r.slots.keys.map((k, i) => ({ key: k, cells: [r.slots.names[i], formatUsd(r.grossBySlot[i]!), formatUsd(r.oursBySlot[i]!)] }))}
                foot={["Total", formatUsd(s.now.gross), formatUsd(s.now.ours)]}
                minWidth={300}
              />
            </InATable>
          </>
        ) : (
          <EmptyRow icon="payments">No template was sold in these days or the ones before.</EmptyRow>
        )}
        <NumberTable
          caption="Sales and our part"
          head={["", "Paid orders", "Sales", "Designers' part", "Our part"]}
          rows={[
            { key: "buy", cells: ["Bought", count(r.bought.buy.orders), formatUsd(r.bought.buy.gross), formatUsd(r.bought.buy.designers), formatUsd(r.bought.buy.ours)] },
            { key: "renew", cells: ["Renewed", count(r.bought.renew.orders), formatUsd(r.bought.renew.gross), formatUsd(r.bought.renew.designers), formatUsd(r.bought.renew.ours)] },
            { key: "before", cells: ["The period before", count(s.before.orders), formatUsd(s.before.gross), formatUsd(s.before.designers), formatUsd(s.before.ours)] },
            { key: "ever", cells: ["Since the start", count(s.ever.orders), formatUsd(s.ever.gross), formatUsd(s.ever.designers), formatUsd(s.ever.ours)] },
          ]}
          minWidth={480}
        />
        {r.charged.length ? <Note>{`What the gateway charged for these sales: ${r.charged.map((c) => `${money(c.cents, c.currency)} (${count(c.orders)})`).join(", ")}. Its fees and taxes come out of our part.`}</Note> : null}
      </Panel>

      <RankPanel
        id="templates"
        title="Best templates"
        text="By how many clients got them in these days, then by sales. Views are since each was published: the day of a view isn't kept."
        first="Template"
        unit="Got"
        columns={["Since the start", "Sales", "Our part", "Views, ever", "Stars"]}
        rows={r.best.map((t) => ({ key: t.id, name: t.title, note: `${t.designer} · ${t.free ? "Free" : "Paid"}`, value: t.got, cells: [count(t.ever), formatUsd(t.gross), formatUsd(t.ours), count(t.views), t.stars === null ? "–" : `${t.stars} (${count(t.ratings)})`] }))}
        empty="Nobody got a template yet."
      />
      <Panel id="designers" title="Designers" text="By sales in these days, then by how many clients got their templates.">
        {r.designers.length ? (
          <>
            <NumberTable
              caption="Designers"
              head={["Designer", "Country", "On the market", "Got", "Orders", "Sales", "Their part", "Our part", "Stars"]}
              rows={r.designers.slice(0, 50).map((d) => ({
                key: d.id,
                cells: [
                  d.house ? (
                    d.name
                  ) : (
                    <Link key="name" href={`/admin/clients/${d.clientId}`} className="text-midnight no-underline hover:underline">
                      {d.name}
                    </Link>
                  ),
                  d.house ? "–" : d.country,
                  count(d.templates),
                  count(d.got),
                  count(d.orders),
                  formatUsd(d.gross),
                  formatUsd(d.theirs),
                  formatUsd(d.ours),
                  starsText(d.stars),
                ],
              }))}
              minWidth={860}
            />
            <Cut shown={50} all={r.designers.length} />
          </>
        ) : (
          <EmptyRow icon="palette">No designer has a template on the market yet.</EmptyRow>
        )}
      </Panel>

      <Pair>
        <RankPanel id="kinds" title="Kinds of app" text="The templates on the market now. One can be for up to 3 kinds, and counts in each." first="Kind" unit="Got" columns={["On the market", "Sales"]} rows={r.kinds.map((k) => ({ key: k.key, name: k.name, value: k.got, cells: [count(k.templates), formatUsd(k.gross)] }))} empty="There is no template on the market yet." />
        <RankPanel id="plans" title="How long they paid for" first="Period" unit="Sales" columns={["Orders"]} rows={r.plans.map((p) => ({ key: p.key, name: p.name, value: p.gross, cells: [count(p.orders)] }))} format={formatUsd} empty={unsold} />
      </Pair>
      <Pair>
        <RankPanel id="states" title="Every template, now" first="State" unit="Templates" rows={r.states.some((x) => x.count) ? r.states.map((x) => ({ key: x.key, name: x.name, value: x.count })) : []} empty="There is no template yet." />
        <RankPanel id="discounts" title="Discounts used" text="On the orders paid in these days." first="Discount" unit="Orders" columns={["Taken off"]} rows={r.discounts.map((d) => ({ key: d.key, name: d.name, value: d.orders, cells: [formatUsd(d.off)] }))} empty="No discount was used in these days." />
      </Pair>

      <Panel id="checkouts" title="Checkouts started" text="A payment page a client opened for a template, on the day they opened it. Left: not paid after an hour.">
        {r.checkouts.started ? (
          <MiniStats
            columns={5}
            items={[
              { label: "Started", value: count(r.checkouts.started) },
              { label: "Paid", value: `${count(r.checkouts.paid)} · ${shareText(r.checkouts.rate)}`, tone: "success" },
              { label: "Left", value: count(r.checkouts.left), tone: "warn" },
              { label: "Failed", value: count(r.checkouts.failed), tone: "danger" },
              { label: "Open now", value: count(r.checkouts.open) },
            ]}
          />
        ) : (
          <EmptyRow icon="shopping_cart">Nobody opened a payment page for a template in these days.</EmptyRow>
        )}
      </Panel>

      <Pair>
        <Panel id="reviews" title="Reviews, since the start" text={`${count(r.reviews.answered)} answered by the designer.${r.reviews.hidden ? ` ${count(r.reviews.hidden)} our team hid ${r.reviews.hidden === 1 ? "isn't" : "aren't"} counted.` : ""}`}>
          {r.reviews.total ? (
            <NumberTable caption="Reviews by stars" head={["Stars", "Reviews", "Share"]} rows={r.reviews.stars.map((n, i) => ({ key: String(5 - i), cells: [`${5 - i} ${i === 4 ? "star" : "stars"}`, count(n), percent(n, r.reviews.total)] }))} foot={[starsText(r.reviews.average), count(r.reviews.total), ""]} minWidth={260} />
          ) : (
            <EmptyRow icon="reviews">There are no reviews yet.</EmptyRow>
          )}
        </Panel>
        <Panel id="demos" title={`Demo apps, the last ${r.demos.days} days`} text={`People who signed in to one of our demo apps. It is kept for ${r.demos.days} days only, so it doesn't follow the days chosen above. Opening a demo without signing in isn't counted.`}>
          {r.demos.total ? (
            <>
              <p className="m-0 text-[14px]">{`${count(r.demos.total)}${r.demos.cut ? " or more" : ""} ${r.demos.total === 1 ? "sign-in" : "sign-ins"}. By day: ${r.demos.byDay.map((d) => `${dayLabel(d.key)}: ${count(d.count)}`).join(", ")}.`}</p>
              <NumberTable caption="Demo apps by sign-ins" head={["Demo", "Sign-ins", "Share"]} rows={r.demos.byDemo.map((d) => ({ key: d.key, cells: [d.name, count(d.count), percent(d.count, r.demos.total)] }))} minWidth={260} />
              <InATable label="See their countries">
                <NumberTable caption="Demo apps by country" head={["Country", "Sign-ins", "Share"]} rows={r.demos.byCountry.map((d) => ({ key: d.key, cells: [d.name, count(d.count), percent(d.count, r.demos.total)] }))} minWidth={260} />
              </InATable>
            </>
          ) : (
            <EmptyRow icon="smartphone">Nobody signed in to a demo app in the last {r.demos.days} days.</EmptyRow>
          )}
        </Panel>
      </Pair>
    </>
  );
}
