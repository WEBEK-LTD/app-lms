import { addClientAction, reinstateClientAction, saveClientDetailsAction, suspendClientAction } from "@/app/actions/admin";
import { setAccountManagerAction } from "@/app/actions/admin-account-managers";
import { createAppForClientAction } from "@/app/actions/admin-apps";
import { sendPasswordLinkAction } from "@/app/actions/admin-clients";
import { givePrimeGiftAction, removePrimeGiftAction } from "@/app/actions/admin-prime-gift";
import { licenseKeyForCopyAction } from "@/app/actions/admin-search";
import { saveTeamNoteAction } from "@/app/actions/admin-team-note";
import { countryOptions } from "../../../account/country";
import { startGroups } from "../../../admin/app-starts";
import { clientGlance, type ClientNeed } from "../../../admin/client-page";
import { FIELD_LABEL, isSearchScope, SEARCH_SCOPES, searchClients, type SearchField } from "../../../admin/client-search";
import { filterClients, groupClients, lastPlanPayments, renewalDays, revenueByMonth, sumCents, type ClientFilters, type ClientHealth, type GroupedRow } from "../../../admin/command-centre";
import { shownLicenseKey } from "../../../admin/clients";
import { primeGiftActive } from "../../../admin/prime-gift";
import { appTypeName, kindOf } from "../../../app/kinds";
import type { ClientFilter, ClientRow } from "../../../data/store";
import type { App, Build } from "../../../data/types";
import { DEMO_NAME_MAX } from "../../../demo/start";
import { planOfLicense } from "../../../entitlements";
import { encryptionKey } from "../../../env";
import { appState, clientAccountState } from "../../../license/status";
import { count, day, dayTime, fact, field, joined, saves, section } from "../../../owner/content/build";
import { redirectedTo } from "../../../owner/content/run";
import { isPrimeLicense } from "../../../owner/sales";
import type { Form, Row, Section } from "../../../owner/content/types";
import { planName } from "../../../plans";
import { getPlans } from "../../../settings/platform";
import { appTypeOn, getSwitches } from "../../../switches";
import { APP_ERROR_DAYS } from "../../../watch/app-errors";
import type { StaffContext } from "../../api/http";
import { money, status, word, type Words } from "../build";
import type { AdminArea, AdminCollection, AdminContent } from "../types";
import { clientApps } from "./clients-app";
import { appAnalytics, appBuilds, appNotifications, appUsers } from "./clients-app-parts";
import { appCopy, appMove, planMove } from "./clients-move";
import { ago, accountStatus, appName, apps as appsCount, appType, clientOf, country, forClient, GROUPS, hostOf, none, onList, several, sums, told, until, webAddress } from "./clients-kit";
import { clientParts } from "./clients-parts";
import { planActs, planSection, saysDone } from "./clients-plan";
import { CLIENT_SAYS } from "./clients-says";
import { LANG_INFO } from "@/i18n/config";

/** 326 Admin › Clients: every client by what the team does next, and a client's own page. */

const FILTERS: { id: ClientFilter; words: readonly [string, string, string] }[] = [
  { id: "pending", words: ["Pending activation", "بانتظار التفعيل", "Etkinleştirme bekleyen"] },
  { id: "active", words: ["Active", "نشطون", "Etkin"] },
  { id: "expired", words: ["Expired", "منتهون", "Süresi dolan"] },
];
const SEARCH_IN: Words = {
  all: ["Everything", "كل البيانات", "Her şey"],
  name: ["Name", "الاسم", "Ad"],
  phone: ["Phone", "الهاتف", "Telefon"],
  email: ["Email", "البريد الإلكتروني", "E-posta"],
  site: ["Website", "الموقع", "Web sitesi"],
  app: ["App", "التطبيق", "Uygulama"],
  key: ["License key", "مفتاح الترخيص", "Lisans anahtarı"],
};

/** The clients as the page opened them: its choices, numbers and lines are made from one read. */
const read = new WeakMap<StaffContext, Promise<ClientRow[]>>();
function everyone(c: AdminContent): Promise<ClientRow[]> {
  const known = read.get(c.staff) ?? c.store.listClients({ filter: "all", now: c.now });
  read.set(c.staff, known);
  return known;
}

const shortDay = (c: AdminContent, at: Date) => new Intl.DateTimeFormat(LANG_INFO[c.lang].intl, { day: "numeric", month: "short", timeZone: "UTC" }).format(at);
const longDays = (c: AdminContent, n: number) => new Intl.NumberFormat(LANG_INFO[c.lang].intl, { style: "unit", unit: "day", unitDisplay: "long" }).format(n);

/** When a client's plan ends, as the list says it. */
function dueText(c: AdminContent, row: ClientRow, h: ClientHealth): string {
  if (h.group === "waiting") return c.w(`Asked ${ago(c, row.client.createdAt)}`, `طلب ${ago(c, row.client.createdAt)}`, `${ago(c, row.client.createdAt)} istedi`);
  if (h.group === "suspended") return c.w("Suspended", "موقوف", "Askıda");
  if (!h.end) return c.w("No plan yet", "بلا باقة حتى الآن", "Henüz planı yok");
  if (h.lifetime) return c.w("For life", "مدى الحياة", "Ömür boyu");
  if (h.daysLeft !== null && h.daysLeft <= 0) return h.daysLeft === 0 ? c.w("Ended today", "انتهت اليوم", "Bugün bitti") : c.w(`Ended ${longDays(c, -h.daysLeft)} ago`, `انتهت منذ ${longDays(c, -h.daysLeft)}`, `${longDays(c, -h.daysLeft)} önce bitti`);
  if (h.group === "renew") return c.w(`${longDays(c, h.daysLeft!)} left`, `متبقٍ ${longDays(c, h.daysLeft!)}`, `${longDays(c, h.daysLeft!)} kaldı`);
  return c.w(`Renews ${shortDay(c, h.end)}`, `تتجدد ${shortDay(c, h.end)}`, `${shortDay(c, h.end)} yenilenir`);
}

/** The one thing a line says beside the plan. */
function signalText(c: AdminContent, row: ClientRow, h: ClientHealth): string {
  const build = row.apps.reduce<Build | null>((latest, e) => (e.latestBuild && (!latest || e.latestBuild.createdAt > latest.createdAt) ? e.latestBuild : latest), null)?.versionName ?? "";
  switch (h.signal.kind) {
    case "build-failed":
      return c.w("Last build failed", "فشلت آخر نسخة", "Son derleme başarısız");
    case "building":
      return c.w(`Building ${build}`, `يجري بناء ${build}`, `${build} derleniyor`);
    case "waiting":
      return c.w(`Waiting since ${shortDay(c, row.client.createdAt)}`, `ينتظر منذ ${shortDay(c, row.client.createdAt)}`, `${shortDay(c, row.client.createdAt)} tarihinden beri bekliyor`);
    case "build-ready":
      return c.w(`Build ${build} ready`, `النسخة ${build} جاهزة`, `${build} derlemesi hazır`);
    case "never-seen":
      return c.w("Hasn't signed in yet", "لم يسجّل الدخول بعد", "Henüz giriş yapmadı");
    default:
      return c.w(`Last seen ${ago(c, row.user.lastSignInAt!)}`, `آخر ظهور ${ago(c, row.user.lastSignInAt!)}`, `Son görülme ${ago(c, row.user.lastSignInAt!)}`);
  }
}

async function shownRows(c: AdminContent, filter: string | null, search: string | null): Promise<Row[]> {
  const plans = await getPlans(c.store);
  const filters: ClientFilters = { plan: c.picked.plan || undefined, type: c.picked.type || undefined, country: c.picked.country || undefined, family: (c.picked.family || undefined) as ClientFilters["family"] };
  let rows = filterClients(await everyone(c), filters);
  const found = new Map<string, { field: SearchField; matched: string }>();
  if (search) {
    const key = encryptionKey();
    for (const hit of searchClients(rows, search, isSearchScope(c.picked.in) ? c.picked.in : "all", (l) => shownLicenseKey(l, key), 500)) found.set(hit.row.client.id, { field: hit.field, matched: hit.matched.slice(FIELD_LABEL[hit.field].length + 2) });
    rows = rows.filter((r) => found.has(r.client.id));
  }
  const grouped: GroupedRow[] = groupClients(rows, c.now).flatMap((g) => g.items);
  return grouped
    .filter(({ health: h }) => !filter || h.state === filter || h.group === filter)
    .map(({ row, health: h }) => {
      const names = [...new Set(row.apps.flatMap((e) => (e.license ? [planName(e.license.plan, plans)] : [])))];
      const hit = found.get(row.client.id);
      return {
        id: row.client.id,
        title: row.user.name,
        subtitle: joined(c, [hostOf(row.client.siteUrl), country(c, row.client.country)]),
        status: status(c.w(...GROUPS[h.group].words), GROUPS[h.group].badge),
        waiting: h.group === "waiting",
        meta: [
          names.join(", ") || c.w("No plan yet", "بلا باقة حتى الآن", "Henüz planı yok"),
          dueText(c, row, h),
          h.apps ? joined(c, [appsCount(c, h.apps), h.studio && "Studio"]) : c.w("No apps yet", "لا تطبيقات بعد", "Henüz uygulama yok"),
          signalText(c, row, h),
          hit && !["name", "site"].includes(hit.field) ? `${word(c, SEARCH_IN, hit.field)}: ${hit.matched}` : null,
        ],
      };
    });
}

/** The business at a glance: what clients paid, who renews, and who waits for us. */
async function listHead(c: AdminContent): Promise<Section[]> {
  const [all, setup, payments] = await Promise.all([everyone(c), c.store.listSetupRequests(), c.store.listPlanPayments({ status: "paid", limit: 20_000 })]);
  const lastPaid = lastPlanPayments(payments);
  const groups = groupClients(all, c.now);
  const revenue = revenueByMonth(payments, c.now);
  const main = revenue.main;
  const due = renewalDays(all, c.now, lastPaid);
  const busy = due.filter((d) => d.names.length);
  const total = sums(c, sumCents(due.map((d) => d.cents)), main);
  const last = (items: GroupedRow[]) =>
    sums(
      c,
      sumCents(
        items.flatMap((i) =>
          i.row.apps.flatMap((e) => {
            const p = e.license ? lastPaid.get(`${i.row.client.id}:${e.license.appId ?? ""}`) : undefined;
            return p && !p.trialDays ? [{ [p.currency]: p.amountCents }] : [];
          }),
        ),
      ),
      main,
    );
  const hints: Record<string, (items: GroupedRow[]) => string> = {
    waiting: (items) => {
      const waited = Math.floor((c.now.getTime() - items[0]!.row.client.createdAt.getTime()) / 86_400_000);
      return waited < 1 ? c.w("The oldest asked today", "أقدم طلب من اليوم", "En eskisi bugün istedi") : c.w(`The oldest waited ${longDays(c, waited)}`, `أقدمهم ينتظر منذ ${longDays(c, waited)}`, `En eskisi ${longDays(c, waited)} bekledi`);
    },
    renew: (items) => (last(items) ? c.w(`${last(items)} last paid, due within 30 days`, `آخر ما دفعوه ${last(items)}، والتجديد خلال 30 يومًا`, `Son ödenen ${last(items)}, 30 gün içinde`) : c.w("Due within 30 days", "التجديد خلال 30 يومًا", "30 gün içinde")),
    expired: (items) => (last(items) ? c.w(`${last(items)} last paid, at risk`, `آخر ما دفعوه ${last(items)}، وقد نخسره`, `Son ödenen ${last(items)}, risk altında`) : c.w("Win them back", "حاول استعادتهم", "Geri kazan")),
    suspended: () => c.w("Paused by the team", "أوقفهم الفريق", "Ekip durdurdu"),
    live: (items) => {
      const n = items.reduce((sum, i) => sum + i.health.apps, 0);
      return c.w(`${appsCount(c, n)} live`, `التطبيقات العاملة: ${count(c, n)}`, `${appsCount(c, n)} yayında`);
    },
  };
  const others = Object.fromEntries(Object.entries(revenue.totals).filter(([k]) => k !== main));
  const byMonth = new Intl.DateTimeFormat(LANG_INFO[c.lang].intl, { month: "short", timeZone: "UTC" });
  return [
    {
      title: c.w("Clients by what to do next", "العملاء حسب الخطوة التالية", "Sıradaki adıma göre müşteriler"),
      tiles: groups.map((g) => ({
        label: c.w(...GROUPS[g.id].words),
        value: count(c, g.items.length),
        detail: hints[g.id]!(g.items),
        tone: status("", GROUPS[g.id].badge).tone,
        to: { collection: "clients", filter: g.id === "waiting" ? "pending" : g.id },
      })),
    },
    {
      title: c.w("Revenue, last 12 months", "الإيرادات، آخر 12 شهرًا", "Gelir, son 12 ay"),
      tiles: [{ label: c.w("Paid by clients", "ما دفعه العملاء", "Müşterilerin ödediği"), value: money(c, main ? revenue.totals[main]! : 0, main ?? "USD"), detail: Object.keys(others).length ? c.w(`Also ${sums(c, others)}`, `وأيضًا ${sums(c, others)}`, `Ayrıca ${sums(c, others)}`) : null }],
      chart: main
        ? {
            kind: "columns",
            labels: revenue.months.map((m) => byMonth.format(new Date(`${m.key}-01T00:00:00Z`))),
            series: [{ name: c.w("Revenue", "الإيرادات", "Gelir"), values: revenue.months.map((m) => (m.cents[main] ?? 0) / 100), texts: revenue.months.map((m) => money(c, m.cents[main] ?? 0, main)) }],
          }
        : null,
    },
    {
      title: c.w("Renewals, next 14 days", "التجديدات، خلال 14 يومًا", "Yenilemeler, önümüzdeki 14 gün"),
      text: busy.length ? null : c.w("No plan ends in the next 14 days.", "لا تنتهي أي باقة خلال الأيام الأربعة عشر القادمة.", "Önümüzdeki 14 günde biten plan yok."),
      tiles: [{ label: c.w("Due", "المتوقع", "Beklenen"), value: total || c.w("Nothing due", "لا شيء", "Beklenen yok"), tone: total ? "warn" : "neutral" }],
      lines: busy.map((d) => ({ title: new Intl.DateTimeFormat(LANG_INFO[c.lang].intl, { weekday: "long", day: "numeric", month: "short", timeZone: "UTC" }).format(d.date), detail: d.names.join(c.lang === "ar" ? "، " : ", "), amount: sums(c, d.cents, main) || null })),
    },
    ...(setup.length
      ? [
          {
            title: c.w("WordPress set-up requests", "طلبات إعداد ووردبريس", "WordPress kurulum istekleri"),
            text: c.w(
              "These clients asked us to set up WordPress for their app. Message them on WhatsApp; when their site is ready, they choose “My WordPress site” on their Website step.",
              "طلب هؤلاء العملاء أن نُعدّ لهم موقع ووردبريس لتطبيقهم. راسلهم على واتساب، وعندما يجهز موقعهم يختارون «موقعي على ووردبريس» في خطوة الموقع.",
              "Bu müşteriler uygulamaları için WordPress kurmamızı istedi. WhatsApp'tan yaz; siteleri hazır olunca Web sitesi adımında “WordPress sitem” seçeneğini seçerler.",
            ),
            lines: setup.map(({ client, user, app }) => ({
              title: user.name,
              detail: [joined(c, [client.whatsapp, hostOf(app.siteUrl || client.siteUrl), appType(c, app), app.setupRequestedAt && c.w(`Asked ${day(c, app.setupRequestedAt)}`, `طلب في ${day(c, app.setupRequestedAt)}`, `${day(c, app.setupRequestedAt)} tarihinde istedi`)]), app.setupNote].filter(Boolean).join("\n"),
              to: { collection: "clients", item: client.id },
            })),
          },
        ]
      : []),
  ];
}

const need = (c: AdminContent, n: ClientNeed): string => {
  switch (n.kind) {
    case "errors":
      return c.w(`${count(c, n.count)} ${n.count === 1 ? "error" : "errors"} in ${APP_ERROR_DAYS} days`, `${several(c, n.count, ["error", "errors"], ["خطأ واحد", "خطآن", "أخطاء", "خطأً"], "hata")} خلال ${APP_ERROR_DAYS} يومًا`, `${APP_ERROR_DAYS} günde ${count(c, n.count)} hata`);
    case "build-failed":
      return c.w(`${n.app} build failed`, `فشلت نسخة ${n.app}`, `${n.app} derlemesi başarısız`);
    case "waits-plan":
      return c.w(`${n.app} waits for a plan`, `${n.app} ينتظر باقة`, `${n.app} plan bekliyor`);
    case "plan-ended":
      return c.w(`${n.app} plan ended`, `انتهت باقة ${n.app}`, `${n.app} planı bitti`);
    case "waits-wordpress":
      return c.w(`${n.app} waits for its WordPress site`, `${n.app} ينتظر موقع ووردبريس`, `${n.app} WordPress sitesini bekliyor`);
  }
};

const lastDay = (c: AdminContent, end: Date) => day(c, new Date(end.getTime() - 86_400_000));

async function clientDetail(c: AdminContent, id: string) {
  const found = await clientOf(c, id);
  if (!found) return null;
  const { client, user } = found;
  const [apps, licenses, plans, payments, errors, gifts, renewals, addons, team, invitations, calls, profiles, underAgency, ownAgency, manager, switches] = await Promise.all([
    c.store.listAppsByClient(id),
    c.store.listLicensesByClient(id),
    getPlans(c.store),
    c.store.listPlanPayments({ clientId: id, limit: 500 }),
    c.store.listAppErrors({ clientId: id, limit: 50 }),
    c.store.listPrimeGifts(id),
    c.store.listYallappSubscriptions({ clientId: id, limit: 50 }),
    c.store.listAppAddons({ clientId: id }),
    c.store.listTeamMembers(id),
    c.store.listOpenTeamInvitations(id),
    c.store.listAccountManagerCalls({ clientId: id, limit: 50 }),
    c.store.listStaffProfiles(),
    client.agencyId ? c.store.getAgency(client.agencyId).catch(() => null) : null,
    c.store.getAgencyByClient(id).catch(() => null),
    client.accountManagerId ? c.store.getUserById(client.accountManagerId) : null,
    getSwitches(c.store).catch(() => null),
  ]);
  const builds = new Map(await Promise.all(apps.map(async (a) => [a.id, (await c.store.listBuildsByApp(a.id, 1, "all"))[0] ?? null] as const)));
  const users = new Map(await Promise.all(apps.map(async (a) => [a.id, a.backend === "hosted" ? await c.store.countHostedUsers(a.id) : null] as const)));
  const glance = clientGlance({ client, apps, licenses, payments, errors, users, builds }, c.now);
  const account = clientAccountState(client, licenses, c.now);
  const unassigned = licenses.find((l) => l.appId === null) ?? null;
  const licenseOf = (appId: string) => licenses.find((l) => l.appId === appId) ?? null;
  const named = (a: App) => appName(c, a);
  const ended = licenses.reduce<Date | null>((d, l) => (!d || l.expiresAt > d ? l.expiresAt : d), null);
  const since =
    account === "active"
      ? glance.onTrial
        ? c.w("on the free trial, nothing paid yet", "في الفترة التجريبية، لم يدفع شيئًا بعد", "ücretsiz denemede, henüz ödeme yok")
        : c.w(`paying since ${day(c, glance.firstPaid ?? client.activatedAt ?? client.createdAt)}`, `يدفع منذ ${day(c, glance.firstPaid ?? client.activatedAt ?? client.createdAt)}`, `${day(c, glance.firstPaid ?? client.activatedAt ?? client.createdAt)} tarihinden beri ödüyor`)
      : account === "pending"
        ? c.w(`waiting since ${day(c, client.createdAt)}`, `ينتظر منذ ${day(c, client.createdAt)}`, `${day(c, client.createdAt)} tarihinden beri bekliyor`)
        : account === "expired"
          ? c.w(`since ${day(c, ended)}`, `منذ ${day(c, ended)}`, `${day(c, ended)} tarihinden beri`)
          : c.w("paused by the team", "أوقفه الفريق", "ekip durdurdu");
  const paidTotal = sums(c, glance.paidTotal) || money(c, 0, "USD");
  const managers = (await Promise.all(profiles.filter((p) => p.accountManager).map((p) => c.store.getUserById(p.userId)))).flatMap((u) => (u ? [u] : []));
  const vip = apps.some((a) => planOfLicense(plans, licenseOf(a.id), c.now)?.limits.accountManager === true);
  const giftApps = apps.filter((a) => !a.deletedAt);
  const given = giftApps.filter((a) => gifts.some((g) => g.appId === a.id));
  const suspended = client.status === "suspended";
  const starts = c.may("clients.edit") ? startGroups((engine) => (switches ? appTypeOn(switches, engine, null) : true), c.lang) : [];
  const asked = apps.filter((a) => a.setupRequestedAt);

  const sections: Section[] = [
    {
      title: c.w("At a glance", "نظرة سريعة", "Kısaca"),
      tiles: [
        { label: c.w("Paid in total", "إجمالي المدفوع", "Toplam ödenen"), value: paidTotal, detail: glance.paid.length ? several(c, glance.paid.length, ["payment", "payments"], ["دفعة واحدة", "دفعتان", "دفعات", "دفعة"], "ödeme") : c.w("No payments yet", "لا مدفوعات بعد", "Henüz ödeme yok"), tone: glance.paid.length ? "good" : "neutral", to: { collection: "client-payments", parent: id } },
        {
          label: c.w("Next renewal", "التجديد القادم", "Sonraki yenileme"),
          value: day(c, glance.upcoming?.expiresAt) ?? none(c),
          detail: glance.upcoming
            ? joined(c, [
                glance.upcoming.appId ? named(apps.find((a) => a.id === glance.upcoming!.appId) ?? ({ appName: null } as App)) : c.w("The account", "الحساب", "Hesap"),
                glance.lastPaid && c.w(`${money(c, glance.lastPaid.amountCents, glance.lastPaid.currency)} last time`, `${money(c, glance.lastPaid.amountCents, glance.lastPaid.currency)} في المرة السابقة`, `geçen sefer ${money(c, glance.lastPaid.amountCents, glance.lastPaid.currency)}`),
              ])
            : glance.forLife
              ? c.w("Plans for life", "باقات مدى الحياة", "Ömür boyu planlar")
              : c.w("No plan running", "لا توجد باقة سارية", "Süren plan yok"),
        },
        { label: c.w("App users", "مستخدمو التطبيقات", "Uygulama kullanıcıları"), value: glance.users ? count(c, glance.users.total) : "-", detail: glance.users ? c.w(`across ${count(c, glance.users.apps)} hosted ${glance.users.apps === 1 ? "app" : "apps"}`, `عدد التطبيقات المستضافة على Yallapp: ${count(c, glance.users.apps)}`, `Yallapp'teki ${count(c, glance.users.apps)} uygulamada`) : c.w("Kept on their websites", "محفوظون في مواقعهم", "Kendi sitelerinde tutuluyor") },
        { label: c.w("Needs you", "يحتاج إليك", "İlgilenmen gerekiyor"), value: count(c, glance.needs.length), detail: glance.needs.length ? null : c.w("Nothing waiting", "لا شيء ينتظر", "Bekleyen yok"), tone: glance.needs.length ? "bad" : "good" },
      ],
      lines: glance.needs.map((n) => ({ title: need(c, n), status: status(c.w("To do", "مطلوب", "Yapılacak"), "danger") })),
    },
    // Before the account's first app: the plan and license of the account.
    ...(unassigned || apps.length === 0 ? [await planSection(c, { client, app: null, license: unassigned })] : []),
    {
      title: c.w("Profile and contact", "البيانات والتواصل", "Profil ve iletişim"),
      facts: [
        fact(c.w("Email", "البريد الإلكتروني", "E-posta"), user.email, "email"),
        fact(c.w("WhatsApp", "واتساب", "WhatsApp"), client.whatsapp, "phone"),
        client.siteUrl ? fact(c.w("Website", "الموقع", "Web sitesi"), webAddress(client.siteUrl), "link") : fact(c.w("Website", "الموقع", "Web sitesi"), none(c)),
        fact(c.w("Country", "الدولة", "Ülke"), country(c, client.country)),
        fact(c.w("Signed up", "تاريخ التسجيل", "Kayıt tarihi"), day(c, client.createdAt)),
        fact(c.w("Last sign-in", "آخر دخول", "Son giriş"), dayTime(c, user.lastSignInAt) ?? c.w("Never", "لم يدخل بعد", "Hiç")),
        fact(c.w("Password", "كلمة المرور", "Parola"), user.passwordHash ? c.w("Set", "محددة", "Belirlendi") : c.w("Not set yet", "لم تُحدد بعد", "Henüz belirlenmedi")),
        underAgency ? { label: c.w("Under the agency", "يتبع الوكالة", "Bağlı olduğu ajans"), value: underAgency.name, to: { collection: "agencies", item: underAgency.id } } : null,
        ownAgency ? { label: ownAgency.status === "ended" ? c.w("Was the agency", "كان وكالة", "Eski ajans") : c.w("This account is the agency", "هذا الحساب هو الوكالة", "Bu hesap bir ajans"), value: ownAgency.name, to: { collection: "agencies", item: ownAgency.id } } : null,
      ],
      actions: [
        { id: "password", label: c.w("Email a password link", "إرسال رابط كلمة المرور بالبريد", "Parola bağlantısı e-postala") },
        licenses.length ? { id: "key", label: c.w("Show the license key", "عرض مفتاح الترخيص", "Lisans anahtarını göster") } : null,
      ],
    },
    {
      title: c.w("Account", "الحساب", "Hesap"),
      text: account === "pending" || !c.may("clients.suspend")
        ? null
        : suspended
          ? c.w(
              "Reinstating brings its apps back with the same plan dates. Automatic renewals that stopped when it was suspended don't start again: the client pays for the next period on the Plan page.",
              "عند إعادة التفعيل تعود التطبيقات بتواريخ الباقات نفسها. أما التجديدات التلقائية التي توقفت عند الإيقاف فلا تعود: يدفع العميل الفترة التالية من صفحة الباقة.",
              "Yeniden etkinleştirmek uygulamalarını aynı plan tarihleriyle geri getirir. Askıya alınırken duran otomatik yenilemeler yeniden başlamaz: müşteri sonraki dönemi Plan sayfasından öder.",
            )
          : c.w(
              "Suspending pauses every app of the account and its plugin connections, and stops its automatic renewals by card or PayPal. Reinstating doesn't start them again: the client pays for the next period on the Plan page.",
              "الإيقاف يوقف كل تطبيقات الحساب واتصال إضافاته، ويوقف التجديد التلقائي بالبطاقة أو PayPal. وإعادة التفعيل لا تعيد التجديد التلقائي: يدفع العميل الفترة التالية من صفحة الباقة.",
              "Askıya almak hesabın tüm uygulamalarını ve eklenti bağlantılarını durdurur, kart veya PayPal ile otomatik yenilemelerini de keser. Yeniden etkinleştirmek bunları başlatmaz: müşteri sonraki dönemi Plan sayfasından öder.",
            ),
      facts: [fact(c.w("State", "الحالة", "Durum"), accountStatus(c, account).label), apps.length ? null : fact(c.w("Apps", "التطبيقات", "Uygulamalar"), c.w("None yet: the client hasn't chosen an app type.", "لا يوجد بعد: لم يختر العميل نوع التطبيق.", "Henüz yok: müşteri uygulama türü seçmedi."))],
      lines: apps.map((a) => {
        const license = licenseOf(a.id);
        return {
          title: named(a),
          detail: license ? `${planName(license.plan, plans)} ${until(c, license.expiresAt)}` : c.w("No plan yet", "بلا باقة حتى الآن", "Henüz planı yok"),
          image: c.asset(a.iconAssetId),
          status: accountStatus(c, appState(client, license, c.now)),
          to: { collection: "client-apps", item: a.id, parent: id },
        };
      }),
      actions: [
        account === "pending"
          ? null
          : suspended
            ? { id: "reinstate", label: c.w("Reinstate", "إعادة التفعيل", "Yeniden etkinleştir"), tone: "primary" }
            : { id: "suspend", label: c.w("Suspend", "إيقاف الحساب", "Askıya al"), tone: "danger", confirm: c.w(`Suspend ${user.name}? Every app of the account stops working.`, `هل تريد إيقاف حساب ${user.name}؟ ستتوقف كل تطبيقاته عن العمل.`, `${user.name} askıya alınsın mı? Hesabın tüm uygulamaları durur.`) },
        starts.length
          ? {
              id: "new-app",
              label: c.w("Create an app for this client", "إنشاء تطبيق لهذا العميل", "Bu müşteri için uygulama oluştur"),
              fields: [
                field.select("start", c.w("Starts from", "يبدأ من", "Başlangıç"), starts.map((g, i) => ({ value: String(i), label: c.k(g.label) })), { required: true, hint: c.w("A demo, a Studio template, or an empty one of a type.", "تطبيق تجريبي أو قالب من الاستوديو أو تطبيق فارغ من نوع معيّن.", "Bir demo, bir Studio şablonu veya boş bir tür.") }),
                ...starts.map((g, i) => field.select(`start.${i}`, c.w("Type or template", "النوع أو القالب", "Tür veya şablon"), g.options, { required: true, when: { field: "start", is: [String(i)] } })),
                field.text("name", c.w("App name", "اسم التطبيق", "Uygulama adı"), { required: true, max: DEMO_NAME_MAX }),
              ],
              values: { start: "0", ...Object.fromEntries(starts.map((g, i) => [`start.${i}`, g.options[0]!.value])) },
            }
          : null,
      ],
    },
    client.paymentNote ? { title: c.w("Payment notes", "ملاحظات الدفع", "Ödeme notları"), text: client.paymentNote } : { title: null },
    {
      title: c.w("Note from the team", "ملاحظة الفريق", "Ekibin notu"),
      text: client.teamNote || c.w("No note yet.", "لا توجد ملاحظة بعد.", "Henüz not yok."),
      actions: [
        {
          id: "note",
          label: client.teamNote ? c.w("Edit note", "تعديل الملاحظة", "Notu düzenle") : c.w("Add a note", "إضافة ملاحظة", "Not ekle"),
          fields: [field.long("note", c.w("Note from the team", "ملاحظة الفريق", "Ekibin notu"), { max: 1000, hint: c.w("What the team should know: plans, preferences, the best time to call.", "ما يجب أن يعرفه الفريق: الخطط والتفضيلات وأفضل وقت للاتصال.", "Ekibin bilmesi gerekenler: planlar, tercihler, aramak için en iyi zaman.") })],
          values: { note: client.teamNote ?? "" },
        },
      ],
    },
    {
      title: c.w("Account manager", "مدير الحساب", "Hesap yöneticisi"),
      text: [
        vip
          ? c.w("One of this client's plans comes with an account manager: they see the one chosen here in Yallapp Business, and ask for calls at their free times.", "إحدى باقات هذا العميل تشمل مدير حساب: يرى العميل من تختاره هنا في Yallapp Business، ويطلب مكالمات في أوقات فراغه.", "Bu müşterinin planlarından biri hesap yöneticisi içeriyor: burada seçileni Yallapp Business'ta görür ve boş saatlerinde görüşme ister.")
          : c.w("None of this client's plans comes with an account manager. One chosen here shows once a plan with one is active.", "لا تشمل أي من باقات هذا العميل مدير حساب. من تختاره هنا يظهر له عندما تكون لديه باقة تشمله.", "Bu müşterinin planlarının hiçbiri hesap yöneticisi içermiyor. Burada seçilen, böyle bir plan etkin olunca görünür."),
        managers.length || !c.may("clients.edit") ? null : c.w("Nobody on the team is an account manager yet. Mark someone on Team.", "لا يوجد مدير حسابات في الفريق بعد. حدّد واحدًا من صفحة الفريق.", "Ekipte henüz hesap yöneticisi yok. Ekip sayfasından birini işaretle."),
      ]
        .filter(Boolean)
        .join("\n\n"),
      facts: [
        fact(c.w("Account manager", "مدير الحساب", "Hesap yöneticisi"), manager ? `${manager.name} (${manager.email})` : c.w("None chosen", "لم يُحدد", "Seçilmedi")),
        managers.length || !c.may("clients.edit") ? null : { label: c.w("Team", "الفريق", "Ekip"), value: c.w("Open the team", "فتح صفحة الفريق", "Ekibi aç"), to: { collection: "team" } },
      ],
      actions: [
        managers.length
          ? {
              id: "manager",
              label: c.w("Choose the account manager", "اختيار مدير الحساب", "Hesap yöneticisini seç"),
              fields: [field.select("managerId", c.w("Account manager", "مدير الحساب", "Hesap yöneticisi"), [{ value: "", label: none(c) }, ...managers.map((m) => ({ value: m.id, label: `${m.name} (${m.email})` }))])],
              values: { managerId: managers.some((m) => m.id === client.accountManagerId) ? client.accountManagerId! : "" },
            }
          : null,
      ],
    },
    {
      title: c.w("Prime as a gift", "Prime هدية", "Hediye Prime"),
      text: c.w(
        "While a gift lasts, the app has Prime in Yallapp Business (insights, smart alerts, goals, the weekly report), whatever its plan. Nothing is charged, and the plan and invoices don't change. When it ends or is removed, the app is what its plan makes it.",
        "طوال مدة الهدية يحصل التطبيق على Prime في Yallapp Business (التحليلات والتنبيهات الذكية والأهداف والتقرير الأسبوعي) مهما كانت باقته. لا يُخصم شيء، ولا تتغير الباقة ولا الفواتير. وعند انتهائها أو إزالتها يعود التطبيق إلى ما تتيحه باقته.",
        "Hediye sürdükçe uygulama, planı ne olursa olsun Yallapp Business'ta Prime olur (içgörüler, akıllı uyarılar, hedefler, haftalık rapor). Ücret alınmaz, plan ve faturalar değişmez. Bitince veya kaldırılınca uygulama planının verdiğine döner.",
      ),
      lines: giftApps.map((a) => {
        const gift = gifts.find((g) => g.appId === a.id) ?? null;
        const byPlan = isPrimeLicense(licenseOf(a.id), c.now);
        const active = primeGiftActive(gift, c.now);
        return {
          title: named(a),
          detail: byPlan
            ? null
            : active
              ? joined(c, [gift!.until ? until(c, new Date(gift!.until.getTime() - 86_400_000)) : c.w("until removed", "حتى تُزال", "kaldırılana kadar"), gift!.note, c.w(`by ${gift!.givenBy}`, `من ${gift!.givenBy}`, `veren: ${gift!.givenBy}`)])
              : gift
                ? c.w(`The gift ended on ${lastDay(c, gift.until!)}`, `انتهت الهدية في ${lastDay(c, gift.until!)}`, `Hediye ${lastDay(c, gift.until!)} tarihinde bitti`)
                : null,
          status: byPlan ? status(c.w("Prime by its plan", "Prime من باقته", "Planından Prime"), "success") : active ? status(c.w("Prime as a gift", "Prime هدية", "Hediye Prime"), "success") : status(c.w("No Prime", "بدون Prime", "Prime yok")),
        };
      }),
      actions: [
        giftApps.length
          ? {
              id: "gift",
              label: c.w("Give Prime as a gift", "منح Prime هدية", "Prime hediye et"),
              fields: [
                field.select("appId", c.w("App", "التطبيق", "Uygulama"), [...(giftApps.length > 1 ? [{ value: "all", label: c.w("All the client's apps", "كل تطبيقات العميل", "Müşterinin tüm uygulamaları") }] : []), ...giftApps.map((a) => ({ value: a.id, label: named(a) }))], { required: true }),
                field.date("until", c.w("Last day (optional)", "آخر يوم (اختياري)", "Son gün (isteğe bağlı)")),
                field.text("note", c.w("Note for the team (optional)", "ملاحظة للفريق (اختيارية)", "Ekip notu (isteğe bağlı)"), { max: 300, hint: c.w("Why it was given", "سبب منحها", "Neden verildiği") }),
              ],
              values: { appId: giftApps.length === 1 ? giftApps[0]!.id : "all", until: "", note: "" },
            }
          : null,
        given.length
          ? {
              id: "ungift",
              label: c.w("Remove a Prime gift", "إزالة هدية Prime", "Prime hediyesini kaldır"),
              tone: "danger",
              fields: [field.select("appId", c.w("App", "التطبيق", "Uygulama"), given.map((a) => ({ value: a.id, label: named(a) })), { required: true })],
              values: { appId: given[0]!.id },
            }
          : null,
      ],
    },
    ...(asked.length ? asked : [null]).map((a): Section =>
      a
        ? {
            title: joined(c, [c.w("WordPress set-up request", "طلب إعداد ووردبريس", "WordPress kurulum isteği"), apps.length > 1 && named(a)]),
            facts: [
              fact(c.w("Asked", "تاريخ الطلب", "İstek tarihi"), day(c, a.setupRequestedAt)),
              fact(c.w("Waiting", "ينتظر", "Bekliyor"), a.backend === "setup_requested" ? c.w("Yes: the client waits for their WordPress site", "نعم: ينتظر العميل موقع ووردبريس", "Evet: müşteri WordPress sitesini bekliyor") : c.w("No: they chose a website since", "لا: اختار موقعًا بعد ذلك", "Hayır: o zamandan beri bir site seçti")),
              fact(c.w("Note", "ملاحظة", "Not"), a.setupNote || none(c)),
              { label: c.w("App", "التطبيق", "Uygulama"), value: named(a), to: { collection: "client-apps", item: a.id, parent: id } },
            ],
          }
        : { title: c.w("Set-up requests", "طلبات الإعداد", "Kurulum istekleri"), text: c.w("No WordPress set-up requests.", "لا توجد طلبات لإعداد ووردبريس.", "WordPress kurulum isteği yok.") },
    ),
  ];
  return {
    title: user.name,
    subtitle: joined(c, [since, apps.length === 0 ? c.w("No app yet", "لا تطبيق بعد", "Henüz uygulama yok") : apps.length === 1 ? appsCount(c, 1) : c.w(`${appsCount(c, apps.length)}, each with its own plan and license`, `${appsCount(c, apps.length)}، لكل تطبيق باقته وترخيصه`, `${appsCount(c, apps.length)}, her birinin kendi planı ve lisansı var`)]),
    status: accountStatus(c, account),
    sections,
    children: [
      { collection: "client-apps", label: c.w("Apps", "التطبيقات", "Uygulamalar"), count: apps.length },
      { collection: "client-payments", label: c.w("Payments", "المدفوعات", "Ödemeler"), count: payments.length },
      { collection: "client-renewals", label: c.w("Renewals", "التجديد التلقائي", "Otomatik yenilemeler"), count: renewals.length },
      { collection: "client-addons", label: c.w("Add-ons", "الإضافات", "Ek hizmetler"), count: addons.length },
      { collection: "client-timeline", label: c.w("Timeline", "سجل الأحداث", "Zaman çizelgesi") },
      { collection: "client-changes", label: c.w("Changes by the team", "تغييرات الفريق", "Ekibin değişiklikleri") },
      { collection: "client-errors", label: c.w("Errors", "الأخطاء", "Hatalar"), count: errors.length },
      { collection: "client-team", label: c.w("The client's team", "فريق العميل", "Müşterinin ekibi"), count: team.length + invitations.length },
      { collection: "client-calls", label: c.w("Calls asked for", "المكالمات المطلوبة", "İstenen görüşmeler"), count: calls.length },
    ],
  };
}

const clientForm = (id: string, form: FormData) => forClient(id, form);

const clients: AdminCollection = {
  id: "clients",
  icon: "groups",
  group: "clients",
  permission: "view",
  change: "clients.edit",
  modern: true,
  label: (c) => c.w("Clients", "العملاء", "Müşteriler"),
  addLabel: (c) => c.w("Add a client", "إضافة عميل", "Müşteri ekle"),
  empty: (c) => c.w("No clients match these filters.", "لا يوجد عملاء يطابقون هذا الاختيار.", "Bu filtrelere uyan müşteri yok."),
  filters: async (c) => {
    const counts = await c.store.countClients(c.now);
    return [
      ...FILTERS.map((f) => ({ value: f.id, label: `${c.w(...f.words)} (${count(c, counts[f.id])})` })),
      { value: "renew", label: c.w("Renew soon", "يقترب التجديد", "Yakında yenilenecek") },
      { value: "live", label: c.w("Live and healthy", "يعملون بشكل جيد", "Yayında ve sorunsuz") },
      { value: "suspended", label: c.w("Suspended", "موقوفون", "Askıya alınan") },
    ];
  },
  picksOn: "list",
  picks: async (c) => {
    // Above the list only: a client's own page has none of them.
    if (!onList(c, "clients")) return [];
    const [all, plans] = await Promise.all([everyone(c), getPlans(c.store)]);
    const planIds = [...new Set(all.flatMap((r) => r.apps.flatMap((e) => (e.license ? [e.license.plan] : []))))].sort();
    const types = [...new Map(all.flatMap((r) => r.apps.flatMap((e) => (e.app ? [[kindOf(e.app).id, c.k(appTypeName(e.app))] as const] : [])))).entries()].sort((a, b) => a[1].localeCompare(b[1]));
    const countries = [...new Set(all.flatMap((r) => (r.client.country ? [r.client.country.toUpperCase()] : [])))].map((code) => ({ value: code, label: country(c, code) })).sort((a, b) => a.label.localeCompare(b.label));
    return [
      { name: "plan", label: c.w("Plan", "الباقة", "Plan"), value: "", options: [{ value: "", label: c.w("Every plan", "كل الباقات", "Tüm planlar") }, ...planIds.map((p) => ({ value: p, label: planName(p, plans) }))] },
      { name: "type", label: c.w("App type", "نوع التطبيق", "Uygulama türü"), value: "", options: [{ value: "", label: c.w("Every app type", "كل أنواع التطبيقات", "Tüm uygulama türleri") }, ...types.map(([value, label]) => ({ value, label }))] },
      { name: "country", label: c.w("Country", "الدولة", "Ülke"), value: "", options: [{ value: "", label: c.w("Every country", "كل الدول", "Tüm ülkeler") }, ...countries] },
      {
        name: "family",
        label: c.w("Studio or regular", "استوديو أو عادي", "Studio veya normal"),
        value: "",
        options: [
          { value: "", label: c.w("Studio and regular", "الاستوديو والعادية", "Studio ve normal") },
          { value: "studio", label: c.w("Studio projects", "مشاريع الاستوديو", "Studio projeleri") },
          { value: "regular", label: c.w("Regular apps", "التطبيقات العادية", "Normal uygulamalar") },
        ],
      },
      { name: "in", label: c.w("Search in", "البحث في", "Şurada ara"), value: "all", options: SEARCH_SCOPES.map((s) => ({ value: s, label: word(c, SEARCH_IN, s) })) },
    ];
  },
  // Not worked out again for each letter of a search (another page's form finds a client here too).
  head: async (c) => (c.staff.req.query.get("q") ? [] : listHead(c)),
  searches: true,
  pages: async (c, q) => {
    const rows = await shownRows(c, q.filter, q.search);
    return { rows: rows.slice((q.page - 1) * q.perPage, q.page * q.perPage), total: rows.length };
  },
  // Who is there, for the ID of the one just added.
  list: async (c) => (await c.store.listClients({ filter: "all", now: c.now })).map((r) => ({ id: r.client.id, title: r.user.name })),
  detail: clientDetail,
  form: async (c, id): Promise<Form | null> => {
    const found = id ? await clientOf(c, id) : null;
    if (id && !found) return null;
    const name = field.text("name", c.w("Full name", "الاسم بالكامل", "Ad soyad"), { required: true, max: 120 });
    const whatsapp = field.phone("whatsapp", c.w("WhatsApp number", "رقم واتساب", "WhatsApp numarası"), { required: true });
    const siteUrl = field.url("siteUrl", c.w("Website (optional)", "الموقع (اختياري)", "Web sitesi (isteğe bağlı)"), { max: 255 });
    if (!found)
      return {
        fields: [
          name,
          field.email("email", c.w("Email", "البريد الإلكتروني", "E-posta"), { required: true, max: 191 }),
          whatsapp,
          siteUrl,
          field.info("addNote", c.w("The client gets an email to set their password. Activate them after that.", "تصل العميل رسالة لتعيين كلمة المرور. فعّل حسابه بعد ذلك.", "Müşteriye parolasını belirlemesi için bir e-posta gider. Ondan sonra etkinleştir.")),
        ],
        values: { name: "", email: "", whatsapp: "", siteUrl: "" },
      };
    return {
      fields: section(c.w("Edit details", "تعديل البيانات", "Bilgileri düzenle"), [
        name,
        whatsapp,
        siteUrl,
        field.select("country", c.w("Country", "الدولة", "Ülke"), [{ value: "", label: c.w("Not set: the visitor's country", "غير محددة: دولة الزائر", "Belirtilmedi: ziyaretçinin ülkesi") }, ...countryOptions(c.lang).map((x) => ({ value: x.code, label: x.name }))], {
          hint: c.w("The currency of Yallapp's prices, our support number they see and their receipts' time zone.", "تحدد عملة أسعار Yallapp ورقم الدعم الذي يراه والمنطقة الزمنية لإيصالاته.", "Yallapp fiyatlarının para birimi, gördükleri destek numaramız ve makbuzlarının saat dilimi."),
        }),
      ]),
      values: { name: found.user.name, whatsapp: found.client.whatsapp, siteUrl: found.client.siteUrl, country: found.client.country ?? "" },
    };
  },
  save: {
    action: told(
      (data) => saves(data.has("clientId") ? saveClientDetailsAction : addClientAction)(data),
      (query) => (query.get("done") === "added" ? { ok: true, text: "Client added. They were emailed a link to set their password." } : null),
    ),
    data: (_c, _sent, id, form) => {
      if (id) clientForm(id, form);
    },
  },
  acts: {
    ...planActs((_c, id, form) => clientForm(id, form)),
    password: { action: saysDone(sendPasswordLinkAction), permission: "clients.email", data: (_c, id, _v, form) => clientForm(id, form) },
    key: {
      permission: "clients.license",
      action: async (data) => {
        const found = await licenseKeyForCopyAction(String(data.get("id")));
        return found.ok ? { ok: true, values: { key: found.key } } : { message: found.error };
      },
      shows: (c, state) => [{ title: c.w("License key", "مفتاح الترخيص", "Lisans anahtarı"), facts: [fact(c.w("Key", "المفتاح", "Anahtar"), state?.values?.key, "code")] }],
    },
    suspend: { action: saysDone(suspendClientAction), permission: "clients.suspend", data: (_c, id, _v, form) => clientForm(id, form) },
    reinstate: { action: saysDone(reinstateClientAction), permission: "clients.suspend", data: (_c, id, _v, form) => clientForm(id, form) },
    "new-app": {
      permission: "clients.edit",
      // The website goes on to the new app in the client's dashboard: on the phone it's the first of the client's apps to open.
      action: async (data) => {
        try {
          return await saves(createAppForClientAction)(data);
        } catch (error) {
          const to = redirectedTo(error);
          if (to === null || !/^\/(studio|dashboard)\//.test(to)) throw error;
          return { ok: true, message: "The app was created in the client's account." };
        }
      },
      data: (_c, id, values, form) => {
        clientForm(id, form);
        for (const name of Object.keys(values)) if (name.startsWith("start.")) form.delete(name);
        form.set("start", values[`start.${values.start}`] ?? "");
      },
    },
    note: { action: saves(saveTeamNoteAction), permission: "clients.edit", data: (_c, id, _v, form) => clientForm(id, form) },
    manager: {
      action: told(setAccountManagerAction, (query) => (query.has("manager_error") ? { ok: false, text: query.get("manager_error")! } : { ok: true, text: "Account manager saved." })),
      permission: "clients.edit",
      data: (_c, id, _v, form) => {
        clientForm(id, form);
        form.set("back", `/admin/clients/${id}`);
      },
    },
    gift: { action: giftSaid(givePrimeGiftAction), permission: "prime.gift", data: (_c, id, _v, form) => clientForm(id, form) },
    ungift: { action: giftSaid(removePrimeGiftAction), permission: "prime.gift", data: (_c, id, _v, form) => clientForm(id, form) },
  },
};

function giftSaid(action: (data: FormData) => Promise<void>) {
  return told(action, (query) =>
    query.has("gift_error")
      ? { ok: false, text: query.get("gift_error")! }
      : { ok: true, text: query.get("done") === "prime_gift" ? "Prime given as a gift. The app has Prime in Yallapp Business now." : "Prime gift removed. The app is what its plan makes it." },
  );
}

/** A client's app opened as they have it (lib/staff/content/as-client.ts): the phone knows this one and opens that app's own menu. */
const asClient: AdminCollection = {
  id: "as-client",
  icon: "manage_accounts",
  group: "clients",
  permission: "clients.edit",
  listed: false,
  label: (c) => c.w("The client's app", "تطبيق العميل", "Müşterinin uygulaması"),
};

export const clientsArea: AdminArea = {
  collections: [clients, clientApps, appBuilds, appUsers, appNotifications, appAnalytics, appMove, appCopy, planMove, asClient, ...clientParts],
  says: CLIENT_SAYS,
  pages: {
    clients: "clients",
    "clients/[id]": "clients",
    "clients/[id]/apps/[appId]": "client-apps",
    "clients/[id]/move": "client-app-move",
    "clients/[id]/copy": "client-app-copy",
    "clients/[id]/plan": "client-plan-move",
  },
};
