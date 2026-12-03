import type { Metadata } from "next";
import Link from "next/link";
import { manageClientAction } from "@/app/actions/admin";
import { Icon } from "@/components/icon";
import type { IconName } from "@/components/icon-names";
import { Notice, formatDate } from "@/components/ui";
import {
  appCountLabel,
  avatarTone,
  filterClients,
  groupClients,
  initials,
  lastPlanPayments,
  renewalDays,
  revenueByMonth,
  sumCents,
  type ClientFilters,
  type ClientGroup,
  type GroupedRow,
  type Tone,
} from "@/lib/admin/command-centre";
import { searchClients } from "@/lib/admin/client-search";
import { shownLicenseKey } from "@/lib/admin/clients";
import { can, type AdminPermission } from "@/lib/admin/permissions";
import { appTypeName, kindOf } from "@/lib/app/kinds";
import { requireAdmin } from "@/lib/auth/session";
import { formatAmount } from "@/lib/billing/prices";
import { getStore } from "@/lib/data";
import type { ClientFilter } from "@/lib/data/store";
import { encryptionKey } from "@/lib/env";
import { planName } from "@/lib/plans";
import { getPlans } from "@/lib/settings/platform";
import { AddClientForm } from "../forms";
import { AVATAR_TILE } from "../search-palette";
import { ClientPanel } from "./panel";

export const metadata: Metadata = { title: "Clients" };
export const dynamic = "force-dynamic";

const FILTERS: { id: ClientFilter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "pending", label: "Pending activation" },
  { id: "active", label: "Active" },
  { id: "expired", label: "Expired" },
];

const DONE: Record<string, string> = {
  activated: "Activated. The license key was emailed to the client.",
  renewed: "Saved. The client was emailed the new date.",
  suspended: "Suspended. The plugin now reports the license as suspended.",
  reinstated: "Reinstated.",
  regenerated: "New license key created. The old key no longer works.",
  released: "The license was released from its website.",
  added: "Client added. They were emailed a link to set their password.",
  hosted: "The app now uses the hosted API. Its next build signs customers in through Yallapp.",
  unhosted: "The app no longer uses the hosted API. The client chooses a website on their Website step.",
};

const TONE_TEXT: Record<Tone, string> = { info: "text-info", warn: "text-warn", bad: "text-danger", ok: "text-success", muted: "text-muted" };
const TONE_DOT: Record<Tone, string> = { info: "bg-info", warn: "bg-warn", bad: "bg-danger", ok: "bg-success", muted: "bg-faint" };
const TONE_BAR: Record<Tone, string> = { info: "bg-info", warn: "bg-warn", bad: "bg-danger", ok: "bg-midnight", muted: "bg-faint" };
const SIGNAL_ICON: Record<string, IconName> = {
  "build-failed": "error",
  building: "progress_activity",
  waiting: "hourglass_top",
  seen: "schedule",
  "never-seen": "person_off",
  "build-ready": "check_circle",
};

function hostOf(url: string): string {
  try {
    return new URL(url).host.replace(/^www\./, "");
  } catch {
    return url;
  }
}

const regionNames = new Intl.DisplayNames(["en"], { type: "region" });
function countryName(code: string | null | undefined): string {
  if (!code) return "Country not set";
  try {
    return regionNames.of(code.toUpperCase()) ?? code;
  } catch {
    return code;
  }
}

/** Amounts in several currencies, never added together: "$6,120 · E£12,000". */
function money(cents: Record<string, number>, main: string | null): string {
  const keys = Object.keys(cents).filter((c) => cents[c]! > 0);
  if (!keys.length) return "";
  keys.sort((a, b) => (a === main ? -1 : b === main ? 1 : a.localeCompare(b)));
  return keys.map((c) => formatAmount(cents[c]!, c)).join(" · ");
}

function one(value: string | string[] | undefined): string | undefined {
  return typeof value === "string" && value ? value.slice(0, 100) : undefined;
}

export default async function ClientsPage({ searchParams }: PageProps<"/admin/clients">) {
  const { adminRole } = await requireAdmin();
  const may = (permission: AdminPermission) => can(adminRole, permission);
  const params = await searchParams;
  const filter = (FILTERS.find((f) => f.id === params.filter)?.id ?? "all") as ClientFilter;
  const q = one(params.q) ?? "";
  const filters: ClientFilters = {
    plan: one(params.plan),
    type: one(params.type),
    country: one(params.country),
    family: params.family === "studio" || params.family === "regular" ? params.family : undefined,
  };
  const selectedId = typeof params.client === "string" ? params.client : null;
  const adding = params.add === "1" && may("clients.edit");
  const done = typeof params.done === "string" ? DONE[params.done] : undefined;
  // 132.110 A client page opened when the team member isn't working in a client's account any more.
  const workingEnded = params.working === "ended";

  /** This page's address with the current filters, changed by `change` (undefined removes one). */
  const here = (change: Record<string, string | undefined> = {}) => {
    const search = new URLSearchParams();
    const all = { filter: filter === "all" ? undefined : filter, q: q || undefined, ...filters, ...change };
    for (const [key, value] of Object.entries(all)) if (value) search.set(key, value);
    const text = search.toString();
    return text ? `/admin/clients?${text}` : "/admin/clients";
  };

  const store = await getStore();
  const now = new Date();
  const [plans, all, counts, setupRequests, payments] = await Promise.all([
    getPlans(store),
    store.listClients({ filter: "all", now }),
    store.countClients(now),
    store.listSetupRequests(),
    // Plans, storage, add-ons and Yalla LMS & theme: what clients paid Yallapp.
    store.listPlanPayments({ status: "paid", limit: 20_000 }),
  ]);
  const lastPaid = lastPlanPayments(payments);
  const periodStart = (clientId: string, appId: string | null) => {
    const p = lastPaid.get(`${clientId}:${appId ?? ""}`);
    return p ? (p.paidAt ?? p.createdAt) : null;
  };

  // The business at a glance: every client, whatever the filters.
  const everyone = groupClients(all, now, periodStart);
  const count = (id: ClientGroup["id"]) => everyone.find((g) => g.id === id)?.items.length ?? 0;
  const revenue = revenueByMonth(payments, now);
  const days = renewalDays(all, now, lastPaid);
  const dueSoon = sumCents(days.map((d) => d.cents));
  const busy = days.filter((d) => d.names.length);
  const maxMonth = Math.max(1, ...revenue.months.map((m) => (revenue.main ? (m.cents[revenue.main] ?? 0) : 0)));

  // The list: the state filter, the search and the filters.
  let rows = all;
  if (filter !== "all") {
    const ids = new Set((await store.listClients({ filter, now })).map((r) => r.client.id));
    rows = rows.filter((r) => ids.has(r.client.id));
  }
  if (q) {
    const key = encryptionKey();
    const ids = new Set(searchClients(rows, q, "all", (l) => shownLicenseKey(l, key), 500).map((h) => h.row.client.id));
    rows = rows.filter((r) => ids.has(r.client.id));
  }
  rows = filterClients(rows, filters);
  const groups = groupClients(rows, now, periodStart);
  const filtered = Boolean(q || filter !== "all" || filters.plan || filters.type || filters.country || filters.family);

  const selected = selectedId ? (all.find((row) => row.client.id === selectedId) ?? null) : null;
  const panelOpen = adding || selected !== null;

  // The filters' choices, from the clients there are.
  const planChoices = [...new Set(all.flatMap((r) => r.apps.flatMap((e) => (e.license ? [e.license.plan] : []))))].sort();
  const typeChoices = [...new Map(all.flatMap((r) => r.apps.flatMap((e) => (e.app ? [[kindOf(e.app).id, appTypeName(e.app)] as const] : [])))).entries()].sort((a, b) => a[1].localeCompare(b[1]));
  const countryChoices = [...new Set(all.flatMap((r) => (r.client.country ? [r.client.country.toUpperCase()] : [])))].sort((a, b) => countryName(a).localeCompare(countryName(b)));

  const groupHint = (g: ClientGroup): string => {
    if (g.id === "waiting") {
      const oldest = g.items[0]!.row.client.createdAt;
      const d = Math.floor((now.getTime() - oldest.getTime()) / 86_400_000);
      return d < 1 ? "The oldest asked today" : `The oldest waited ${d === 1 ? "1 day" : `${d} days`}`;
    }
    const last = (items: GroupedRow[]) =>
      sumCents(items.flatMap((i) => i.row.apps.flatMap((e) => {
        const p = e.license ? lastPaid.get(`${i.row.client.id}:${e.license.appId ?? ""}`) : undefined;
        return p ? [{ [p.currency]: p.amountCents }] : [];
      })));
    if (g.id === "renew") {
      const due = money(last(g.items), revenue.main);
      return due ? `${due} last paid, due within 30 days` : "Due within 30 days";
    }
    if (g.id === "expired") {
      const risk = money(last(g.items), revenue.main);
      return risk ? `${risk} last paid, at risk` : "Win them back";
    }
    if (g.id === "suspended") return "Paused by the team";
    const apps = g.items.reduce((n, i) => n + i.health.apps, 0);
    return `${apps === 1 ? "1 app" : `${apps} apps`} live`;
  };

  const selectStyle = "h-9 rounded-[10px] border border-line bg-white px-2.5 text-[13px] text-midnight";

  return (
    <>
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex min-w-0 flex-col gap-1">
          <nav aria-label="Breadcrumb" className="flex items-center gap-1 text-[13px] font-semibold text-muted">
            <Link href="/admin" className="text-muted no-underline hover:text-midnight">
              Admin
            </Link>
            <Icon name="chevron_right" size={16} />
            <span aria-current="page" className="text-midnight">
              Clients
            </span>
          </nav>
          <h1 className="m-0 text-[28px] font-extrabold">Clients</h1>
        </div>
        {may("clients.edit") ? (
          <Link href={here({ add: "1", client: undefined })} className="ms-auto inline-flex h-11 items-center gap-2 rounded-xl bg-midnight px-[18px] text-[14px] font-bold text-ivory no-underline hover:text-ivory">
            <Icon name="person_add" size={20} />
            Add client
          </Link>
        ) : null}
      </div>

      {done ? (
        <Notice tone="success" icon="check_circle" role="status">
          {done}
        </Notice>
      ) : null}
      {workingEnded ? (
        <Notice tone="warn" icon="info" role="status">
          You&apos;re not working in a client&apos;s account any more: its 8 hours ended, or you went back to the admin. Open the client and choose &ldquo;Open as the client&rdquo; to work in their account again.
        </Notice>
      ) : null}

      <section aria-label="Business at a glance" className="grid gap-4 [grid-template-columns:repeat(auto-fit,minmax(min(380px,100%),1fr))] lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <div className="flex min-w-0 flex-col gap-3.5 rounded-[18px] border border-line bg-white px-5 py-[18px]">
          <div className="flex flex-wrap items-end gap-x-7 gap-y-3">
            <div>
              <h2 className="m-0 text-[12px] font-semibold tracking-[0.06em] text-muted uppercase">Revenue · last 12 months</h2>
              <div className="mt-1 text-[32px] font-extrabold tracking-[-0.02em] tabular-nums" data-revenue="">
                {revenue.main ? formatAmount(revenue.totals[revenue.main]!, revenue.main) : formatAmount(0, "USD")}
              </div>
              {Object.keys(revenue.totals).length > 1 ? (
                <div className="text-[12.5px] text-muted">
                  Also {money(Object.fromEntries(Object.entries(revenue.totals).filter(([c]) => c !== revenue.main)), null)}
                </div>
              ) : null}
            </div>
            <dl className="m-0 flex flex-wrap gap-x-6 gap-y-2 text-[13px] text-muted">
              {(
                [
                  ["Active", count("live") + count("renew"), "text-midnight"],
                  ["Waiting", count("waiting"), "text-info"],
                  ["Renew ≤30d", count("renew"), "text-warn"],
                  ["Expired", count("expired"), "text-danger"],
                ] as const
              ).map(([label, value, color]) => (
                <div key={label} className="flex flex-col-reverse">
                  <dt>{label}</dt>
                  <dd className={`m-0 text-[18px] font-bold tabular-nums ${color}`}>{value}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="grid h-[110px] grid-cols-12 items-end gap-1.5 sm:gap-2" role="img" aria-label={`Revenue by month${revenue.main ? ` in ${revenue.main}` : ""}: ${revenue.months.map((m) => `${m.label} ${revenue.main ? formatAmount(m.cents[revenue.main] ?? 0, revenue.main) : 0}`).join(", ")}`}>
            {revenue.months.map((m, i) => {
              const v = revenue.main ? (m.cents[revenue.main] ?? 0) : 0;
              return (
                <div key={m.key} className="flex h-full flex-col justify-end gap-1.5">
                  <div className={`rounded-md ${i === 11 ? "bg-midnight" : "bg-line-strong"}`} style={{ height: `${Math.max(v ? 4 : 2, Math.round((v / maxMonth) * 84))}px` }} />
                  <span className="text-center text-[10.5px] text-muted">{m.label}</span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="flex min-w-0 flex-col gap-3 rounded-[18px] border border-line bg-white px-5 py-[18px]">
          <div className="flex items-center justify-between gap-2">
            <h2 className="m-0 text-[12px] font-semibold tracking-[0.06em] text-muted uppercase">Renewals · next 14 days</h2>
            <span className="text-[13px] font-bold text-warn">{money(dueSoon, revenue.main) || "Nothing due"}</span>
          </div>
          <ol className="m-0 grid list-none grid-cols-7 gap-1.5 p-0">
            {days.map((d) => {
              const hot = d.names.length > 0;
              return (
                <li
                  key={d.date.toISOString()}
                  title={hot ? `${d.names.join(", ")}${money(d.cents, revenue.main) ? ` · ${money(d.cents, revenue.main)}` : ""}` : undefined}
                  className={`flex h-11 flex-col items-center justify-center rounded-[9px] border ${hot ? "border-warn/40 bg-warn-bg" : "border-line bg-sand"}`}
                >
                  <span className="text-[10px] text-muted">{d.weekday}</span>
                  <span className={`text-[13px] font-bold ${hot ? "text-warn" : "text-ink-3"}`}>
                    {d.day}
                    {hot ? <span className="sr-only">: {d.names.join(", ")}</span> : null}
                  </span>
                </li>
              );
            })}
          </ol>
          <p className="m-0 text-[12.5px] leading-normal text-muted">
            {busy.length === 0
              ? "No plan ends in the next 14 days."
              : busy.slice(0, 4).map((d, i) => (
                  <span key={d.date.toISOString()}>
                    {i > 0 ? " · " : ""}
                    {d.weekday} {d.day}:{" "}
                    {d.names.map((name, j) => (
                      <span key={name}>
                        {j > 0 ? ", " : ""}
                        <strong className="text-midnight">{name}</strong>
                      </span>
                    ))}
                  </span>
                ))}
            {busy.length > 4 ? ` · and ${busy.length - 4} more days` : ""}
          </p>
        </div>
      </section>

      {setupRequests.length ? (
        <details open className="group/setup rounded-2xl border border-line bg-white">
          <summary className="flex cursor-pointer list-none items-center gap-2.5 px-5 py-3.5">
            <Icon name="chevron_right" size={18} className="text-muted transition-transform group-open/setup:rotate-90" />
            <h2 id="h-setup-requests" className="m-0 text-[15px] font-bold">
              WordPress set-up requests <span className="font-normal text-muted">{setupRequests.length}</span>
            </h2>
          </summary>
          <div className="flex flex-col gap-3 border-t border-line px-5 py-4">
            <p className="m-0 text-sm text-muted">
              These clients asked us to set up WordPress for their app. Message them on WhatsApp; when their site is ready, they choose &ldquo;My WordPress site&rdquo; on their Website step.
            </p>
            <ul className="m-0 flex list-none flex-col gap-2.5 p-0">
              {setupRequests.map(({ client, user, app }) => (
                <li key={app.id} className="flex flex-wrap items-baseline gap-x-4 gap-y-1 border-t border-line-soft pt-2.5 text-sm">
                  <Link href={`/admin/clients/${client.id}`} className="font-semibold">
                    {user.name}
                  </Link>
                  <a href={`https://wa.me/${client.whatsapp.replace(/\D/g, "")}`}>{client.whatsapp}</a>
                  <span className="text-muted">{app.siteUrl ? hostOf(app.siteUrl) : hostOf(client.siteUrl)}</span>
                  <span className="text-muted">{appTypeName(app)}</span>
                  <span className="text-muted">Asked {formatDate(app.setupRequestedAt)}</span>
                  {app.setupNote ? <span className="basis-full text-ink-4">{app.setupNote}</span> : null}
                </li>
              ))}
            </ul>
          </div>
        </details>
      ) : null}

      <div className="flex flex-wrap items-start gap-5">
        <section aria-label="Client list" className="min-w-0 flex-[999_1_560px] overflow-hidden rounded-[20px] border border-line bg-white">
          <div className="flex flex-col gap-3 border-b border-line px-[18px] py-3.5">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="m-0 me-2 text-[16px] font-bold">Clients</h2>
              <nav aria-label="Filter clients" className="flex flex-wrap gap-1.5">
                {FILTERS.map((f) => (
                  <Link
                    key={f.id}
                    href={here({ filter: f.id === "all" ? undefined : f.id })}
                    aria-current={filter === f.id ? "page" : undefined}
                    className={`flex h-[34px] items-center rounded-[10px] px-3 text-[13px] no-underline ${filter === f.id ? "bg-midnight font-semibold text-ivory hover:text-ivory" : "border border-line text-ink-3 hover:border-midnight hover:text-midnight"}`}
                  >
                    {f.label} <span className="ms-1.5 opacity-70">{counts[f.id]}</span>
                  </Link>
                ))}
              </nav>
              <span className="ms-auto text-[12.5px] text-muted">Grouped by what to do next · sorted by urgency</span>
            </div>
            <form role="search" action="/admin/clients" className="flex flex-wrap items-center gap-2">
              {filter !== "all" ? <input type="hidden" name="filter" value={filter} /> : null}
              <label className="flex min-w-[200px] flex-[1_1_220px]">
                <span className="sr-only">Search clients</span>
                <input name="q" type="search" defaultValue={q} placeholder="Name, phone, website, app or key" className="h-9 w-full rounded-[10px] border border-line bg-white px-3 text-[13px] text-midnight" />
              </label>
              <label className="flex items-center gap-1.5 text-[13px] text-ink-3">
                <Icon name="sell" size={17} />
                <span className="sr-only">Plan</span>
                <select name="plan" defaultValue={filters.plan ?? ""} className={selectStyle}>
                  <option value="">Every plan</option>
                  {planChoices.map((p) => (
                    <option key={p} value={p}>
                      {planName(p, plans)}
                    </option>
                  ))}
                </select>
              </label>
              <label className="flex items-center gap-1.5 text-[13px] text-ink-3">
                <Icon name="apps" size={17} />
                <span className="sr-only">App type</span>
                <select name="type" defaultValue={filters.type ?? ""} className={selectStyle}>
                  <option value="">Every app type</option>
                  {typeChoices.map(([id, name]) => (
                    <option key={id} value={id}>
                      {name}
                    </option>
                  ))}
                </select>
              </label>
              <label className="flex items-center gap-1.5 text-[13px] text-ink-3">
                <Icon name="public" size={17} />
                <span className="sr-only">Country</span>
                <select name="country" defaultValue={filters.country?.toUpperCase() ?? ""} className={selectStyle}>
                  <option value="">Every country</option>
                  {countryChoices.map((c) => (
                    <option key={c} value={c}>
                      {countryName(c)}
                    </option>
                  ))}
                </select>
              </label>
              <label className="flex items-center gap-1.5 text-[13px] text-ink-3">
                <Icon name="deployed_code" size={17} />
                <span className="sr-only">Studio or regular</span>
                <select name="family" defaultValue={filters.family ?? ""} className={selectStyle}>
                  <option value="">Studio and regular</option>
                  <option value="studio">Studio projects</option>
                  <option value="regular">Regular apps</option>
                </select>
              </label>
              <button type="submit" aria-label="Search" className="flex h-9 cursor-pointer items-center gap-1.5 rounded-[10px] border border-line bg-white px-3 text-[13px] font-semibold text-midnight hover:border-midnight">
                <Icon name="search" size={17} />
                Apply
              </button>
              {filtered ? (
                <Link href="/admin/clients" className="text-[13px] font-semibold">
                  Clear
                </Link>
              ) : null}
            </form>
          </div>

          {groups.length === 0 ? (
            <p className="m-0 p-6 text-[15px] text-muted">{q ? `No clients match “${q}”.` : filtered ? "No clients match these filters." : "No clients here yet."}</p>
          ) : (
            groups.map((g) => (
              <details key={g.id} open className="group/g border-t border-line first:border-t-0" data-group={g.id}>
                <summary className="flex cursor-pointer list-none items-center gap-2.5 bg-sand px-[18px] py-3 text-midnight">
                  <Icon name="chevron_right" size={18} className="text-muted transition-transform group-open/g:rotate-90" />
                  <span aria-hidden="true" className={`h-2 w-2 rounded-full ${TONE_DOT[g.tone]}`} />
                  <h3 className="m-0 text-[13.5px] font-bold">{g.title}</h3>
                  <span className="text-[12.5px] text-muted">{g.items.length}</span>
                  <span className="ms-auto hidden text-[12.5px] text-muted sm:inline">{groupHint(g)}</span>
                </summary>
                <ul className="m-0 list-none p-0">
                  {g.items.map(({ row, health }) => {
                    const name = row.user.name;
                    const planNames = [...new Set(row.apps.flatMap((e) => (e.license ? [planName(e.license.plan, plans)] : [])))];
                    const isSelected = selected?.client.id === row.client.id;
                    const primary = health.action;
                    return (
                      <li
                        key={row.client.id}
                        data-client-row={row.client.id}
                        className={`grid items-center gap-x-4 gap-y-2.5 border-t border-line px-[18px] py-3 [grid-template-columns:minmax(0,1fr)_auto] md:[grid-template-columns:minmax(200px,2.2fr)_minmax(110px,1fr)_minmax(150px,1.4fr)_minmax(120px,1.2fr)_auto] ${isSelected ? "bg-peach-soft" : ""}`}
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <span aria-hidden="true" className={`flex h-[38px] w-[38px] flex-none items-center justify-center rounded-xl text-[13px] font-extrabold text-[#12131f] ${AVATAR_TILE[avatarTone(row.client.id)]}`}>
                            {initials(name)}
                          </span>
                          <span className="min-w-0">
                            <Link href={`/admin/clients/${row.client.id}`} className="block truncate text-[14px] font-bold text-midnight no-underline hover:underline">
                              {name}
                            </Link>
                            <span className="block truncate text-[12.5px] text-muted">
                              {hostOf(row.client.siteUrl)} · {countryName(row.client.country)}
                            </span>
                          </span>
                        </div>
                        <div className="order-last col-span-2 flex flex-wrap items-center gap-x-4 gap-y-2 md:order-none md:col-span-1 md:block">
                          <span className="flex items-center gap-2 text-[13px]">
                            <Icon name="apps" size={18} className="text-muted" />
                            <span className="font-semibold">{appCountLabel(health.apps)}</span>
                            {/* 103R Yallapp Studio projects, apart from the regular apps. */}
                            {health.studio ? <span className="rounded-[5px] bg-midnight px-1.5 py-px text-[9.5px] font-extrabold tracking-[0.06em] text-ivory">STUDIO</span> : null}
                          </span>
                        </div>
                        <div className="order-last col-span-2 md:order-none md:col-span-1">
                          <div className="text-[13px] font-semibold">{planNames.length ? planNames.join(", ") : "No plan yet"}</div>
                          <div className="mt-1.5 flex items-center gap-2">
                            <div className="h-1 max-w-[120px] flex-1 rounded bg-line-soft" aria-hidden="true">
                              <div className={`h-1 rounded ${TONE_BAR[health.group === "live" ? "ok" : health.dueTone === "muted" ? "muted" : health.dueTone]}`} style={{ width: `${Math.round((health.group === "waiting" ? 0.08 : health.used) * 100)}%` }} />
                            </div>
                            <span className={`text-[11.5px] font-semibold ${TONE_TEXT[health.dueTone]}`}>{health.due}</span>
                          </div>
                        </div>
                        <div className="order-last col-span-2 flex items-center gap-1.5 text-[12.5px] text-muted md:order-none md:col-span-1">
                          <Icon name={SIGNAL_ICON[health.signal.kind] ?? "info"} size={16} className={TONE_TEXT[health.signal.tone]} />
                          <span className={health.signal.tone === "bad" ? "font-semibold text-danger" : ""}>{health.signal.text}</span>
                        </div>
                        <div className="flex items-center justify-end gap-1.5">
                          <a
                            href={`https://wa.me/${row.client.whatsapp.replace(/\D/g, "")}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`WhatsApp ${name}`}
                            title={`WhatsApp ${row.client.whatsapp}`}
                            className="flex h-[34px] w-[34px] items-center justify-center rounded-[10px] border border-line text-ink-3 no-underline hover:border-midnight hover:text-midnight"
                          >
                            <Icon name="chat" size={18} />
                          </a>
                          {may("clients.edit") ? (
                            <form action={manageClientAction}>
                              <input type="hidden" name="clientId" value={row.client.id} />
                              <button type="submit" aria-label={`Open ${name}'s account as the client`} title="Open as the client" className="flex h-[34px] w-[34px] cursor-pointer items-center justify-center rounded-[10px] border border-line bg-transparent text-ink-3 hover:border-midnight hover:text-midnight">
                                <Icon name="login" size={18} />
                              </button>
                            </form>
                          ) : null}
                          <Link
                            href={here({ client: row.client.id, add: undefined })}
                            aria-label={`${primary} ${name}`}
                            className={`inline-flex h-[34px] min-w-[84px] items-center justify-center rounded-[10px] px-3 text-[12.5px] font-bold no-underline ${primary === "Manage" ? "border border-line text-midnight hover:border-midnight hover:text-midnight" : "bg-midnight text-ivory hover:text-ivory"}`}
                          >
                            {primary}
                          </Link>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </details>
            ))
          )}
        </section>

        {panelOpen ? (
          <aside aria-labelledby="h-panel" className="flex min-w-0 flex-[1_1_300px] flex-col gap-3.5 rounded-2xl border border-line bg-white p-5 md:sticky md:top-20">
            <Link href={here({ client: undefined, add: undefined })} className="flex items-center gap-1 self-end text-[13px] font-semibold no-underline">
              <Icon name="close" size={18} />
              Close
            </Link>
            {adding ? (
              <>
                <h2 id="h-panel" className="m-0 text-[17px] font-bold">
                  Add a client
                </h2>
                <AddClientForm />
              </>
            ) : selected ? (
              <ClientPanel row={selected} now={now} may={{ license: may("clients.license"), suspend: may("clients.suspend"), edit: may("clients.edit") }} />
            ) : null}
          </aside>
        ) : null}
      </div>
    </>
  );
}
