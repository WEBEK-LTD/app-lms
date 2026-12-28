import type { Metadata } from "next";
import Link from "@/app/admin/link";
import { EmptyRow } from "@/app/admin/kit";
import { demoClientId } from "@/lib/demo/apps";
import { accountSteps, journeysBySource, SETUP_STEPS, signUpsIn, type JourneyStep } from "@/lib/site-analytics/journey";
import { change, count, percent, sinceOf } from "@/lib/site-analytics/period";
import { siteReport } from "../common";
import { Pair, Panel, RankTable } from "../kit";
import { SiteHead } from "../site";

export const metadata: Metadata = { title: "From visit to payment, Analytics" };
export const dynamic = "force-dynamic";

/** One step of the way: its bar goes by the first step, and between two steps stands how many went on. */
function Steps({ steps, before, unit }: { steps: JourneyStep[]; before: JourneyStep[] | null; unit: string }) {
  const most = Math.max(1, steps[0]?.count ?? 0);
  return (
    <ol className="m-0 flex list-none flex-col gap-1 p-0">
      {steps.map((s, i) => {
        const last = steps[i - 1];
        const diff = before ? change(s.count, before[i]!.count) : null;
        return (
          <li key={s.key} className="flex flex-col gap-1">
            {last ? <span className="pl-1 text-[12px] text-muted">{last.count ? `${percent(s.count, last.count)} of them` : "–"}</span> : null}
            <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1.5">
              <span className="flex min-w-0 flex-col">
                <strong className="text-[14.5px]">{s.label}</strong>
                <span className="text-[12.5px] text-muted">{s.days === null ? s.text : `${s.text}, ${s.days === 0 ? "the same day" : `usually ${s.days} ${s.days === 1 ? "day" : "days"} after the account`}`}</span>
              </span>
              <span className="flex flex-col items-end">
                <strong className="text-[20px] tabular-nums">{count(s.count)}</strong>
                {diff !== null ? <span className={`text-[12px] tabular-nums ${diff > 0 ? "text-success" : diff < 0 ? "text-danger" : "text-muted"}`}>{`${diff > 0 ? "+" : ""}${diff}%`}</span> : null}
              </span>
              <span aria-hidden="true" className="col-span-2 h-2.5 rounded-[4px] bg-sand">
                <span className="block h-full rounded-[4px] bg-[var(--chart-now)]" style={{ width: `${s.count ? Math.max(0.6, Math.min(100, (s.count / most) * 100)) : 0}%` }} />
              </span>
            </div>
          </li>
        );
      })}
      <li className="sr-only">{`Counted in ${unit}`}</li>
    </ol>
  );
}

/** 300 The way from a visit to a payment, and where people stop on it. */
export default async function FunnelPage({ searchParams }: PageProps<"/admin/analytics/funnel">) {
  const { store, period, filters, filter, since } = await siteReport(searchParams);
  const site = { ...filter, path: undefined };
  const visitSteps = async (days: { from: string; to: string }): Promise<JourneyStep[]> => {
    const all = await store.siteTotals(days, site);
    const pricing = await store.siteTotals(days, { ...site, path: "/pricing" });
    const signUp = await store.siteTotals(days, { ...site, path: "/sign-up" });
    const step = (key: string, label: string, text: string, n: number): JourneyStep => ({ key, label, text, count: n, days: null });
    return [step("visit", "Visited the site", "Each person once a day", all.visitors), step("pricing", "Saw the prices", "Opened the pricing page", pricing.visitors), step("form", "Opened the sign-up form", "With or without seeing the prices first", signUp.visitors), step("account", "Made an account", "In the same visit", all.signUps)];
  };
  const visits = await visitSteps(period);
  const visitsBefore = await visitSteps(period.before);
  const milestones = await store.listMilestones({});
  const demoId = await demoClientId(store);
  const signUps = signUpsIn(milestones, period, demoId);
  const before = signUpsIn(milestones, period.before, demoId);
  const steps = accountSteps(signUps);
  const sources = journeysBySource(signUps);
  const campaigns = journeysBySource(signUps, (s) => s.campaign);
  const paidNow = milestones.filter((m) => m.kind === "paid" && m.clientId !== demoId && m.at >= sinceOf(period.from));
  const cells = (r: { signUps: number; setUp: number; live: number; paid: number }) => [count(r.setUp), count(r.live), count(r.paid), percent(r.paid, r.signUps)];
  return (
    <>
      <SiteHead path="/funnel" period={period} filters={filters} since={since} csv="funnel" text="Where people stop between the first visit and the first payment." />
      <Pair>
        <Panel id="h-site" title="On the website" text="In visitors. The percentages say how many went on from the step above.">
          {visits[0]!.count ? <Steps steps={visits} before={since ? null : visitsBefore} unit="visitors" /> : <EmptyRow icon="visibility">No visit counted in this period.</EmptyRow>}
        </Panel>
        <Panel id="h-account" title="With an account" text="Everyone who signed up in this period, and how far they have come by today: recent accounts still have time to go on.">
          {signUps.length ? <Steps steps={steps} before={null} unit="clients" /> : <EmptyRow icon="person_add">Nobody signed up in this period.</EmptyRow>}
          <p className="m-0 text-[13px] text-muted">
            {`${count(before.length)} signed up in the period before. ${count(new Set(paidNow.map((m) => m.clientId)).size)} clients made their first payment since the period began, whenever they had signed up. `}
            <Link href="/admin/product" className="font-semibold text-ink-3 hover:text-midnight">
              Month by month in Product
            </Link>
          </p>
        </Panel>
      </Pair>
      <Panel id="h-setup" title="Where the setup stops" text="How many of the period's accounts finished each part of it.">
        <RankTable caption="Setup steps" first="Part of the setup" unit="Accounts" total={signUps.length} empty="Nobody signed up in this period." rows={signUps.length ? SETUP_STEPS.map((s) => ({ key: s.key, name: s.label, value: signUps.filter((c) => c.firsts[s.key]).length })) : []} />
      </Panel>
      <Pair>
        <Panel id="h-by-source" title="By where the account came from" text="Saved with the account when it was made, so it also covers the time before visits were counted.">
          <RankTable caption="Accounts by source" first="Source" unit="Accounts" columns={["Set up", "In a store", "Paid", "Paid %"]} empty="Nobody signed up in this period." rows={sources.map((r) => ({ key: r.source, name: r.source, value: r.signUps, cells: cells(r) }))} />
        </Panel>
        <Panel id="h-by-campaign" title="By campaign">
          <RankTable caption="Accounts by campaign" first="Campaign" unit="Accounts" columns={["Set up", "In a store", "Paid", "Paid %"]} total={signUps.length} empty="No account from a named campaign in this period." rows={campaigns.map((r) => ({ key: r.source, name: r.source, value: r.signUps, cells: cells(r) }))} />
        </Panel>
      </Pair>
    </>
  );
}
