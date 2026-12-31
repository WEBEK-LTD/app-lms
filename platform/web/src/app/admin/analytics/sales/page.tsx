import type { Metadata } from "next";
import { EmptyRow, MiniStats, TabLinks } from "@/app/admin/kit";
import Link from "@/app/admin/link";
import { formatDateTime } from "@/components/ui";
import { shareText } from "@/lib/admin/business/common";
import { readSales, RENEWING_DAYS, salesReport, type CheckoutRow, type MoneyRow } from "@/lib/admin/business/sales";
import { requireAdmin } from "@/lib/auth/session";
import { getStore } from "@/lib/data";
import { count, percent, periodFrom, periodQuery, REPORT_ZONE } from "@/lib/site-analytics/period";
import { Cut, money, Note, RankPanel, Rhythm } from "../business";
import { AnalyticsHead } from "../head";
import { CsvLink, InATable, NumberTable, Pair, Panel, RankTable, Tile, Tiles } from "../kit";
import { MoneyColumns, MoneyTrend } from "../money-charts";

export const metadata: Metadata = { title: "Sales analytics" };
export const dynamic = "force-dynamic";

/** 300 Admin › Analytics › Sales: what clients pay Yallapp, when, for what, how, and what renews next (lib/admin/business/sales.ts). */
export default async function SalesAnalyticsPage({ searchParams }: PageProps<"/admin/analytics/sales">) {
  await requireAdmin("view");
  const params = await searchParams;
  const store = await getStore();
  const now = new Date();
  const period = periodFrom(params, now);
  const wanted = typeof params.cur === "string" ? params.cur : null;
  const r = salesReport(await readSales({ store, period, now }), period, now, wanted);
  const cur = r.currency ?? "USD";
  const main = r.currencies.find((c) => c.currency === cur) ?? null;
  const filters = { cur: r.currencies.length > 1 && wanted ? cur : null };
  const inCurrency = (cents: number) => money(cents, cur);
  const rank = (rows: MoneyRow[]) => rows.map((x) => ({ key: x.key, name: x.name, value: x.cents, cells: [count(x.payments), money(Math.round(x.cents / x.payments), cur)] }));
  const columns = ["Payments", "Average"];
  const nothing = `No payments in ${cur} in these days.`;
  const byDay = r.slots.by === "day";
  const c = r.checkouts;

  return (
    <>
      <AnalyticsHead
        path="/sales"
        period={period}
        filters={filters}
        text="What clients pay Yallapp: plans, renewals, storage, add-ons, Yalla LMS and agencies' balances. Each currency on its own; they are never added together."
        right={<CsvLink href={`/admin/analytics/sales/csv${periodQuery(period, filters)}`} />}
      />

      <Tiles>
        {(r.currencies.length ? r.currencies : [{ currency: "USD", cents: 0, before: { cents: 0 } }]).map((x) => (
          <Tile key={x.currency} label={`Money taken, ${x.currency}`} value={money(x.cents, x.currency)} icon="payments" now={x.cents} before={x.before.cents} period={period} />
        ))}
        <Tile label="Payments" value={count(r.counts.payments)} icon="receipt_long" now={r.counts.payments} before={r.before.payments} period={period} hint={r.currencies.length > 1 ? "In every currency" : undefined} />
        {main ? <Tile label={`Average payment, ${cur}`} value={money(main.average, cur)} icon="calculate" now={main.average} before={main.before.average} period={period} /> : null}
        <Tile label="Clients who paid" value={count(r.counts.payers)} icon="group" now={r.counts.payers} before={r.before.payers} period={period} hint={`${count(r.counts.firstTime)} for the first time`} />
        <Tile label="New plans" value={count(r.counts.newPlans)} icon="add_shopping_cart" now={r.counts.newPlans} before={r.before.newPlans} period={period} hint="An app's first paid plan" />
        <Tile label="Renewals" value={count(r.counts.renewals)} icon="refresh" now={r.counts.renewals} before={r.before.renewals} period={period} hint={`${count(r.counts.autoRenewals)} on their own`} />
        <Tile label="Plan changes" value={count(r.counts.changes)} icon="compare_arrows" now={r.counts.changes} before={r.before.changes} period={period} hint="Paid for another plan than before" />
        {/* 320 The free trial an account's first plan starts with: no money yet. */}
        {r.trials.now.started || r.trials.before.started || r.trials.running ? (
          <Tile label="Free trials started" value={count(r.trials.now.started)} icon="event_available" now={r.trials.now.started} before={r.trials.before.started} period={period} hint={`${count(r.trials.now.charged)} charged since, ${count(r.trials.now.stopped)} stopped before. On one now: ${count(r.trials.running)}`} />
        ) : null}
        <Tile label="Checkouts paid" value={shareText(c.now.rate)} icon="shopping_cart" hint={`${count(c.now.paid)} of ${count(c.now.started)} started. Before: ${shareText(c.before.rate)}`} />
      </Tiles>

      {r.currencies.length > 1 ? (
        <div className="flex flex-col gap-2">
          <TabLinks label="Currency" items={r.currencies.map((x) => ({ href: `/admin/analytics/sales${periodQuery(period, { cur: x.currency })}`, label: x.currency, count: x.payments, current: x.currency === cur }))} />
          <Note>{`The charts and lists of money below are in ${cur} only.`}</Note>
        </div>
      ) : null}

      <Panel id="over-time" title={byDay ? "Money by day" : "Money by month"} text={`Payments in ${cur} on the day they were paid. Money an agency put in its balance counts here once, when it came in; a plan it then pays from that balance doesn't count again. Refunds made in a gateway's own dashboard aren't known here, so they are not taken off.`}>
        {main ? (
          <>
            {byDay && r.slots.keys.length > 1 ? (
              <MoneyTrend label={`Money by day in ${cur}`} today={period.today} days={r.slots.keys} now={r.money} before={r.moneyBefore} currency={cur} nowName="This period" beforeName="The period before" />
            ) : (
              <MoneyColumns label={`Money in ${cur}`} keys={r.slots.keys} names={r.slots.names} cents={r.money} currency={cur} unit={cur} />
            )}
            <InATable>
              <NumberTable
                caption={`Money in ${cur}`}
                head={[byDay ? "Day" : "Month", "Money", "Payments", ...(r.moneyBefore ? ["The same day before"] : [])]}
                rows={r.slots.keys.map((k, i) => ({ key: k, cells: [r.slots.names[i], inCurrency(r.money[i]!), count(r.paymentsBySlot[i]!), ...(r.moneyBefore ? [inCurrency(r.moneyBefore[i] ?? 0)] : [])] }))}
                foot={["Total", inCurrency(main.cents), count(main.payments), ...(r.moneyBefore ? [inCurrency(main.before.cents)] : [])]}
                minWidth={380}
              />
            </InATable>
          </>
        ) : (
          <EmptyRow icon="payments">No payments in these days or the ones before.</EmptyRow>
        )}
      </Panel>

      <Rhythm id="when" what="clients pay" unit="Payments" text="Cairo time, every currency. Renewals charged on their own are left out: the gateway picks their hour." hours={r.hours} weekdays={r.weekdays} empty="No client paid by hand in these days." />

      <Pair>
        <RankPanel id="kinds" title="New, renewed or changed" text="A plan is new when the app never paid for one before." first="Payment" unit="Money" columns={columns} rows={rank(r.byKind)} format={inCurrency} empty={nothing} />
        <RankPanel id="what" title="What was paid for" first="What" unit="Money" columns={columns} rows={rank(r.byWhat)} format={inCurrency} empty={nothing} />
      </Pair>
      <Pair>
        <RankPanel id="plans" title="By plan" first="Plan" unit="Money" columns={columns} rows={rank(r.byPlan)} format={inCurrency} empty={`No plan was paid in ${cur} in these days.`} />
        <RankPanel id="periods" title="By how long they paid for" first="Period" unit="Money" columns={columns} rows={rank(r.byPeriod)} format={inCurrency} empty={`No plan was paid in ${cur} in these days.`} />
      </Pair>
      <Pair>
        <RankPanel id="ways" title="By how it was paid" text="The gateway, or a bank transfer our team recorded. PayPal and cards through Stripe can renew on their own." first="Way" unit="Money" columns={columns} rows={rank(r.byWay)} format={inCurrency} empty={nothing} />
        <RankPanel id="addons" title="Add-ons sold" first="Add-on" unit="Money" columns={columns} rows={rank(r.byAddon)} format={inCurrency} empty={`No add-on was paid in ${cur} in these days.`} />
      </Pair>
      <Pair>
        <RankPanel id="countries" title="By the client's country" text="The country on the account." first="Country" unit="Money" columns={columns} rows={rank(r.byCountry)} format={inCurrency} empty={nothing} />
        <RankPanel id="sources" title="By where the client came from" text="What was known when they signed up: the campaign, the website that sent them, or our own page." first="Source" unit="Money" columns={columns} rows={rank(r.bySource)} format={inCurrency} empty={nothing} />
      </Pair>

      <RankPanel
        id="clients"
        title="Biggest clients"
        text={`Who paid most in these days, with everything they ever paid in ${cur}.`}
        first="Client"
        unit="Money"
        columns={["Payments", "Since the start"]}
        rows={r.clients.map((x) => ({ key: x.key, name: x.name, value: x.cents, cells: [count(x.payments), inCurrency(x.everCents)], href: x.href ?? undefined }))}
        format={inCurrency}
        empty={nothing}
      />

      <Panel id="checkouts" title="Checkouts started and not finished" text="A checkout is a payment page a client opened to pay by card or PayPal, on the day they opened it. Left: not paid after an hour. Only iyzico tells us that a card was refused, so with the other gateways a refused card counts as left.">
        {c.now.started ? (
          <>
            <MiniStats
              columns={5}
              items={[
                { label: "Started", value: count(c.now.started) },
                { label: "Paid", value: count(c.now.paid), tone: "success" },
                { label: "Left", value: count(c.now.left), tone: "warn" },
                { label: "Failed", value: count(c.now.failed), tone: "danger" },
                { label: "Open now", value: count(c.now.open) },
              ]}
            />
            <p className="m-0 text-[14px]">
              {c.leftClients === 0
                ? "Nobody left a checkout in these days."
                : `${count(c.leftClients)} ${c.leftClients === 1 ? "client" : "clients"} left a checkout or had one fail; ${count(c.cameBack)} of them (${percent(c.cameBack, c.leftClients)}) paid afterwards. Left unpaid: ${c.leftMoney.map((m) => `${money(m.cents, m.key)} in ${count(m.payments)} ${m.payments === 1 ? "checkout" : "checkouts"}`).join(", ")}.`}
            </p>
            <Pair>
              <Checkouts caption="Checkouts by way to pay" first="Way to pay" rows={c.byWay} />
              <Checkouts caption="Checkouts by what they were for" first="What for" rows={c.byWhat} />
            </Pair>
            {c.latest.length ? (
              <InATable label={c.latest.length === 1 ? "The client who left and hasn't paid since" : `The latest clients who left and haven't paid since (${count(Math.min(50, c.latest.length))})`}>
                <NumberTable
                  caption="Clients who left a checkout and haven't paid since"
                  head={["Client", "What for", "Money", "When", "How it ended"]}
                  rows={c.latest.slice(0, 50).map((x) => ({
                    key: x.id,
                    cells: [
                      <Link key="name" href={x.href} className="text-midnight no-underline hover:underline">
                        {x.name}
                      </Link>,
                      x.what,
                      money(x.cents, x.currency),
                      formatDateTime(x.at, "en", REPORT_ZONE),
                      x.failed ? "Failed" : "Left",
                    ],
                  }))}
                  minWidth={640}
                />
                <Cut shown={50} all={c.latest.length} />
              </InATable>
            ) : null}
          </>
        ) : (
          <EmptyRow icon="shopping_cart">No client opened a payment page in these days.</EmptyRow>
        )}
      </Panel>

      <Panel id="coupons" title="Coupons used" text={`Counted when the payment they were used on is paid.${r.free.now ? ` ${count(r.free.now)} ${r.free.now === 1 ? "plan was" : "plans were"} paid in full by a coupon: no money came in, so they aren't in the numbers above.` : ""}`}>
        {r.coupons.length ? (
          <NumberTable
            caption="Coupons used"
            head={["Code", "Uses", "Price before", "Taken off", "Paid"]}
            rows={r.coupons.map((x) => ({ key: x.key, cells: [x.code, count(x.uses), money(x.fullCents, x.currency), money(x.offCents, x.currency), money(x.fullCents - x.offCents, x.currency)] }))}
          />
        ) : (
          <EmptyRow icon="local_offer">No coupon was used in these days.</EmptyRow>
        )}
      </Panel>

      <Pair>
        <Panel id="monthly" title="Monthly recurring revenue, now" text="For every plan running today: what was last paid for it, divided by the months that payment covers. Add-ons that renew on their own are added the same way. Plans for life and plans never paid for are left out. It doesn't follow the days chosen above.">
          {r.monthly.length ? (
            r.monthly.map((m) => (
              <div key={m.currency} className="flex flex-col gap-3">
                <p className="m-0 flex flex-wrap items-baseline gap-x-2">
                  <strong className="text-[28px] leading-none font-extrabold tabular-nums">{money(m.cents, m.currency)}</strong>
                  <span className="text-[13px] text-muted">{`a month from ${count(m.plans)} ${m.plans === 1 ? "plan" : "plans"}${m.addons ? ` and ${count(m.addons)} ${m.addons === 1 ? "add-on" : "add-ons"}` : ""}; ${money(m.cents * 12, m.currency)} a year at this pace`}</span>
                </p>
                <RankTable caption={`Monthly recurring revenue in ${m.currency}`} first="Plan" unit="A month" columns={["Running"]} rows={m.byPlan.map((x) => ({ key: x.key, name: x.name, value: x.cents, cells: [count(x.payments)] }))} format={(n) => money(n, m.currency)} empty="" />
              </div>
            ))
          ) : (
            <EmptyRow icon="refresh">No plan that was paid for is running now.</EmptyRow>
          )}
          <Note>{`Running and not in it: ${count(r.notMonthly.lifetime)} for life, ${count(r.notMonthly.given)} never paid for (given by our team, or paid in full by a coupon)${r.trials.running ? `, ${count(r.trials.running)} on the free trial` : ""}.`}</Note>
        </Panel>

        <Panel id="subscriptions" title="Subscriptions, now" text="Plans and add-ons Stripe or PayPal charges again on their own. When one was stopped isn't kept, so stopped ones are counted since the start.">
          <MiniStats
            items={[
              { label: "Renewing", value: count(r.subscriptions.renewing), tone: "success" },
              { label: "Renewal failed", value: count(r.subscriptions.late), tone: "danger" },
              { label: "Stopping", value: count(r.subscriptions.stopping), tone: "warn" },
              { label: "Stopped, ever", value: count(r.subscriptions.stopped) },
              { label: "Started in these days", value: count(r.subscriptions.started) },
              { label: "Started before them", value: count(r.subscriptions.startedBefore) },
            ]}
          />
          {r.subscriptions.byProvider.length ? <p className="m-0 text-[13.5px]">{`Renewing with ${r.subscriptions.byProvider.map((p) => `${p.key}: ${count(p.count)}`).join(", ")}.`}</p> : null}
          <h3 className="m-0 text-[14.5px] font-bold">{`The next ${RENEWING_DAYS} days`}</h3>
          <NumberTable
            caption={`The next ${RENEWING_DAYS} days`}
            head={["", "How many", "Money"]}
            rows={[
              { key: "auto", cells: ["Will renew on their own", count(r.expected.reduce((n, x) => n + x.payments, 0)), r.expected.map((x) => money(x.cents, x.key)).join(", ") || "–"] },
              { key: "ending", cells: ["End without renewing on their own", count(r.ending.plans), r.ending.money.map((x) => money(x.cents, x.key)).join(", ") || "–"] },
            ]}
            minWidth={320}
          />
          <Note>The second line is what those plans last paid: what comes in only if each client renews.</Note>
        </Panel>
      </Pair>

      <Panel id="commission" title="Commission on orders" text="Orders in clients' apps that were paid through Yallapp's own account, and our part of each. Refunded ones are left out.">
        {r.commission.byCurrency.length ? (
          <>
            <NumberTable
              caption="Commission by currency"
              head={["Currency", "Commission", "Orders", "Orders' total", "Commission before"]}
              rows={r.commission.byCurrency.map((x) => ({ key: x.key, cells: [x.key, money(x.cents, x.key), count(x.payments), money(x.salesCents, x.key), money(x.beforeCents, x.key)] }))}
            />
            {r.commission.byApp.length ? (
              <InATable label="By app">
                <NumberTable caption="Commission by app" head={["App", "Commission", "Orders"]} rows={r.commission.byApp.slice(0, 50).map((x) => ({ key: x.key, cells: [x.name, money(x.cents, x.currency), count(x.payments)] }))} minWidth={320} />
                <Cut shown={50} all={r.commission.byApp.length} />
              </InATable>
            ) : null}
            {r.commission.refunded ? <Note>{`${count(r.commission.refunded)} ${r.commission.refunded === 1 ? "order was" : "orders were"} refunded.`}</Note> : null}
          </>
        ) : (
          <EmptyRow icon="storefront">No order went through Yallapp&apos;s account in these days or the ones before.</EmptyRow>
        )}
      </Panel>

      {r.fromBalance.length ? (
        <Panel id="balances" title="Paid from agencies' balances" text="Plans agencies paid for their clients out of money they had already put in. That money is in the numbers above as a top-up, on the day it came in.">
          <NumberTable caption="Paid from agencies' balances" head={["Currency", "Money", "Payments"]} rows={r.fromBalance.map((x) => ({ key: x.key, cells: [x.key, money(x.cents, x.key), count(x.payments)] }))} minWidth={280} />
        </Panel>
      ) : null}
    </>
  );
}

function Checkouts({ caption, first, rows }: { caption: string; first: string; rows: CheckoutRow[] }) {
  return (
    <div className="min-w-0">
      <NumberTable caption={caption} head={[first, "Started", "Paid", "Left", "Failed", "Paid %"]} rows={rows.map((x) => ({ key: x.key, cells: [x.name, count(x.started), count(x.paid), count(x.left), count(x.failed), shareText(x.rate)] }))} minWidth={460} />
    </div>
  );
}
