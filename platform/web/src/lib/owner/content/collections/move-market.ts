import { createJoinFormAction, decideApplicationAction, newJoinLinkAction, questionAction, saveJoinFormAction } from "@/app/actions/joining";
import {
  addServiceAreaAction,
  clubPlanActiveAction,
  couponActiveAction,
  createClubPlanAction,
  createCouponAction,
  decideComplaintAction,
  deleteCouponAction,
  noteComplaintAction,
  ownerPauseCouponAction,
  removeServiceAreaAction,
  replyComplaintAction,
  saveCourierTermsAction,
  saveMarketSettingsAction,
  setMarketplaceAction,
  shareComplaintAction,
  statusComplaintAction,
  takeComplaintAction,
} from "@/app/actions/market";
import { APPLICATION_FIELD_KINDS, type ApplicationField, type ComplaintDecision, type ComplaintStatus, type MarketApplicationForm, type MarketApplicationStatus, type MarketClubPlan, type MarketComplaint, type MarketCoupon, type OpeningPeriod, type ShipmentPlace } from "../../../data/types";
import { appPlan } from "../../../entitlements";
import { mediaLink } from "../../../media/files";
import { AREA_LIMITS, serviceAreasOf } from "../../../market/areas";
import { ACTIVE_COMPLAINT, queueTimers, READY_REPLIES, refundable } from "../../../market/complaints";
import { courierTermsFormValues } from "../../../market/delivery-forms";
import { complaintReference, marketOrderReference } from "../../../market/json";
import { joinFormUrl, VENDOR_KINDS } from "../../../market/joining";
import { FILE_KINDS } from "../../../market/joining-forms";
import { ownerStatements, statementsTotal } from "../../../market/owner-statements";
import { monthBounds, vendorStatement } from "../../../market/panel-pages";
import { paymentSetupPlan } from "../../../market/payments";
import { isMarketplaceApp, marketplaceInPlan } from "../../../market/plan";
import { marketCurrency, marketSettingsOf, marketTimezone, paymentSettingsOf } from "../../../market/settings";
import { MARKET_GATEWAYS, MAX_DAYS_AHEAD, MAX_WEIGHT_TOLERANCE, marketSettingsFormValues } from "../../../market/settings-form";
import type { Statement } from "../../../market/statement";
import { statementWords, TOTALS_ORDER } from "../../../market/statement-export";
import { byWait, QUEUES, queueQuery, SLA_MINUTES, waitParts, type Queue } from "../../../market/support";
import { PROVIDER_NAME } from "../../../payments/provider";
import { count, day, dayTime, fact, field, idOf, joined, options, section } from "../build";
import type { Action, Collection, Content, Fact, Row, Runs, Section, Tone } from "../types";
import { areaFields } from "./move-food";
import { bare, hoursFacts, isFood, minor, monthName, months, onOff, pageOf, place, plain, settingsOf, yes } from "./move-parts";
import { paperFact, paperFiles } from "./papers";

/** 315 The marketplace's pages (Dashboard › Marketplace): complaints, joining, offers and the club, statements, settings. */

const currencyOf = async (c: Content) => marketCurrency(await settingsOf(c));
/** Who the dashboard's actions say did it. */
const me = (c: Content) => {
  const mine = c.owner.businesses.find((b) => b.client.id === c.owner.client.id);
  return mine?.member || !mine ? c.owner.user.email : mine.owner.email;
};
const flag = (name: string, value = "1") => (data: FormData) => (data.get(name) === "on" ? data.set(name, value) : data.delete(name));

// Complaints

const COMPLAINT: Record<ComplaintStatus, Tone> = { open: "warn", in_review: "info", waiting_for_customer: "neutral", resolved: "good", rejected: "bad" };
const QUEUE_KEYS = { open: "market.queueOpen", customer: "market.queueCustomer", mine: "market.queueMine", closed: "market.queueClosed" } as const;
const OUTCOMES: ComplaintDecision["outcome"][] = ["refund", "partial_refund", "compensation", "no_refund"];

const waited = (c: Content, minutes: number) => {
  const { unit, count: n } = waitParts(minutes);
  return c.t(`market.${unit}`, { count: n });
};
const photoLink = (c: Content, id: string) => (id.startsWith("media:") ? mediaLink(c.owner.deps.baseUrl, id.slice(6)) : c.asset(id));

const complaintRow = async (c: Content, x: MarketComplaint): Promise<Row> => {
  const order = await c.store.getMarketOrder(c.app.id, x.orderId);
  const timers = queueTimers(x, c.now);
  return {
    id: String(x.id),
    title: `${complaintReference(x)} · ${c.tk(`market.r_${x.reason}`)}`,
    subtitle: joined(c, [order?.vendorName, order?.customerName, marketOrderReference({ id: x.orderId })]),
    image: x.photoAssetIds[0] ? photoLink(c, x.photoAssetIds[0]) : null,
    status: { label: c.tk(`market.cs_${x.status}`), tone: COMPLAINT[x.status] },
    meta: [c.t("market.openFor", { time: waited(c, timers.openMinutes) }), timers.waitingMinutes !== null && c.t("market.waitingFor", { time: waited(c, timers.waitingMinutes) }), x.assignee ?? c.t("market.unassigned")],
    waiting: timers.waitingOn === "support",
  };
};

const complaints: Collection = {
  id: "market-complaints",
  icon: "support_agent",
  group: "requests",
  permission: "orders",
  has: isFood,
  label: (c) => c.t("market.complaints"),
  empty: (c) => `${c.t("market.noComplaints")} ${c.t("market.noComplaintsText")}`,
  filters: (c) => (Object.keys(QUEUE_KEYS) as (keyof typeof QUEUE_KEYS)[]).map((value) => ({ value, label: c.t(QUEUE_KEYS[value]) })),
  pages: async (c, q) => {
    const queue: Queue = QUEUES.find((x) => x === q.filter) ?? "all";
    const query = { appId: c.app.id, ...queueQuery(queue, me(c)) };
    // A working queue has the longest wait first, as the dashboard's; the others the newest.
    if (queue === "closed" || queue === "all") {
      const found = await c.store.listMarketComplaints({ ...query, limit: q.perPage, offset: (q.page - 1) * q.perPage });
      return { total: found.total, rows: await Promise.all(found.items.map((x) => complaintRow(c, x))) };
    }
    const found = await c.store.listMarketComplaints({ ...query, limit: 200, offset: 0 });
    return { total: found.items.length, rows: await Promise.all(pageOf([...found.items].sort(byWait), q).map((x) => complaintRow(c, x))) };
  },
  detail: async (c, id) => {
    const x = idOf(id) ? await c.store.getMarketComplaint(c.app.id, idOf(id)!) : null;
    if (!x) return null;
    const order = await c.store.getMarketOrder(c.app.id, x.orderId);
    const others = order ? (await c.store.listMarketComplaints({ appId: c.app.id, orderId: order.id, limit: 50, offset: 0 })).items.filter((o) => o.id !== x.id) : [];
    const left = order ? refundable(order, others) : 0;
    const zone = marketTimezone(await settingsOf(c));
    const timers = queueTimers(x, c.now);
    const active = ACTIVE_COMPLAINT.includes(x.status);
    const currency = order?.currency ?? "EGP";
    const money = (amount: number) => minor(c, amount, currency)!;
    const lines = order ? order.lines.filter((l) => x.lineIds.includes(l.id)) : [];
    const d = x.decision;
    const late = timers.waitingOn === "support" && (timers.waitingMinutes ?? 0) >= SLA_MINUTES;
    const cash = order?.paymentMethod === "cash";
    const decide: Action[] =
      d || !order
        ? []
        : [
            {
              id: "decide",
              label: c.t("market.decide"),
              tone: "primary",
              values: { outcome: "refund", to: cash ? "wallet" : "payment", funder: "owner", share: x.sharedWithVendor ? "on" : "" },
              fields: [
                field.select("outcome", c.t("market.outcome"), OUTCOMES.map((o) => ({ value: o, label: o === "refund" ? `${c.t("market.o_refund")} · ${money(left)}` : c.t(`market.o_${o}`) }))),
                field.decimal("amount", c.t("market.amount", { currency }), { required: true, hint: `${c.t("market.amountHint")} ${c.t("market.refundable")}: ${money(left)}`, when: { field: "outcome", is: ["partial_refund", "compensation"] } }),
                field.select("to", c.t("market.refundTo"), (["payment", "wallet", "coupon"] as const).filter((to) => to !== "payment" || !cash).map((to) => ({ value: to, label: c.t(`market.to_${to}`) })), { when: { field: "outcome", is: ["refund", "partial_refund", "compensation"] } }),
                field.select("funder", c.t("market.funder"), options(c, "market.f_", ["owner", "vendor"]), { when: { field: "outcome", is: ["refund", "partial_refund", "compensation"] } }),
                field.long("reason", c.t("market.reasonForCustomer"), { max: 500, hint: c.t("market.reasonHint") }),
                field.switch("share", c.t("market.shareWithVendor")),
              ],
            },
          ];
    return {
      title: c.t("market.complaint", { reference: complaintReference(x) }),
      subtitle: c.tk(`market.r_${x.reason}`),
      images: x.photoAssetIds.map((p) => photoLink(c, p)),
      status: { label: c.tk(`market.cs_${x.status}`), tone: COMPLAINT[x.status] },
      sections: [
        { title: c.tk(`market.r_${x.reason}`), text: x.text },
        { title: c.t("market.itemsAffected"), text: lines.length ? null : c.t("market.wholeOrder"), lines: lines.map((l) => ({ title: `${count(c, l.quantity)} × ${l.name}`, amount: money(l.total) })) },
        {
          title: c.t("market.status"),
          facts: [
            fact(c.t("market.status"), c.tk(`market.cs_${x.status}`)),
            fact(c.t("phoneMove.opened"), joined(c, [dayTime(c, x.createdAt, zone), waited(c, timers.openMinutes)])),
            timers.waitingMinutes !== null && fact(c.t(timers.waitingOn === "support" ? "market.queueOpen" : "market.queueCustomer"), joined(c, [waited(c, timers.waitingMinutes), late && c.t("phoneMove.late")])),
            fact(c.t("market.assignee"), x.assignee ?? c.t("market.unassigned")),
          ],
          text: c.t(x.sharedWithVendor ? "market.sharedWithVendor" : "market.notShared"),
        },
        {
          title: c.t("market.conversation"),
          lines: x.messages.map((m) => ({ title: m.text, detail: joined(c, [c.t(m.from === "support" ? "market.fromSupport" : "market.fromCustomer"), m.by, dayTime(c, m.at, zone)]) })),
        },
        { title: c.t("market.notes"), lines: x.notes.map((n) => ({ title: n.text, detail: joined(c, [n.by, dayTime(c, n.at, zone)]) })) },
        ...(order
          ? [
              {
                title: c.t("market.theOrder"),
                facts: [
                  fact(c.t("phoneMove.order"), marketOrderReference(order), "code"),
                  fact(c.t("market.status"), c.tk(`market.st_${order.status}`)),
                  fact(c.t("market.stPlace"), order.vendorName),
                  fact(c.t("market.fromCustomer"), order.customerName),
                  fact(c.t("market.orderTotal"), money(order.money.total)),
                  fact(c.t("food.payment"), c.tk(`market.pay_${order.paymentMethod}`)),
                  fact(c.t("food.placed"), dayTime(c, order.createdAt, zone)),
                  fact(c.t("market.refundable"), money(left)),
                ],
              },
            ]
          : []),
        ...(d
          ? [
              {
                title: c.t("market.decision"),
                facts: [
                  fact(c.t("market.decision"), joined(c, [c.tk(`market.o_${d.outcome}`), d.amount ? money(d.amount) : null])),
                  d.to && fact(c.t("market.refundTo"), c.tk(`market.to_${d.to}`)),
                  d.outcome !== "no_refund" && fact(c.t("market.funder"), c.tk(`market.f_${d.funder}`)),
                  fact(c.t("phoneMove.coupon"), d.couponCode, "code"),
                  fact(c.t("market.reasonForCustomer"), d.reason),
                ],
                text: c.t("market.decided", { date: dayTime(c, d.at, zone)!, by: d.by }),
              },
            ]
          : []),
      ],
      actions: [
        ...(active
          ? [
              { id: "reply", label: c.t("market.reply"), tone: "primary" as const, fields: [field.long("text", c.t("market.reply"), { required: true, max: 2000, hint: c.t("market.replyPlaceholder") })] },
              { id: "ready_reply", label: c.t("market.readyReplies"), fields: [field.select("text", c.t("market.readyReplies"), READY_REPLIES[c.lang].map((r) => ({ value: r.text, label: r.text })), { required: true })], values: { text: READY_REPLIES[c.lang][0]!.text } },
            ]
          : []),
        ...decide,
        { id: "note", label: c.t("market.addNote"), fields: [field.long("text", c.t("market.addNote"), { required: true, max: 2000, hint: c.t("market.notesHint") })] },
        ...(active && x.assignee !== me(c) ? [{ id: "take", label: c.t("market.takeIt") }] : []),
        ...(active ? [{ id: "status", label: c.t("market.status"), fields: [field.select("status", c.t("market.status"), options(c, "market.cs_", ["open", "in_review", "waiting_for_customer"]))], values: { status: x.status } }] : []),
        x.sharedWithVendor ? { id: "unshare", label: c.t("market.unshare") } : { id: "share", label: c.t("market.shareWithVendor") },
      ],
    };
  },
  acts: {
    reply: { action: replyComplaintAction },
    ready_reply: { action: replyComplaintAction },
    note: { action: noteComplaintAction },
    take: { action: takeComplaintAction },
    status: { action: statusComplaintAction },
    ...onOff(shareComplaintAction, "share", "unshare", (_c, _id, data, active) => data.set("share", active ? "1" : "0")),
    decide: { action: decideComplaintAction, data: (_c, _id, _v, data) => flag("share")(data) },
  },
};

// Joining: the applications, the forms and their questions.

const APPLICATION: Record<MarketApplicationStatus, Tone> = { new: "warn", more_info: "info", accepted: "good", rejected: "neutral" };

/** The papers an application came with, in the order of its questions. */
const papersOf = (fields: readonly ApplicationField[], answers: Record<string, unknown>) =>
  fields.filter((q) => FILE_KINDS.includes(q.kind) && q.kind !== "logo").flatMap((q) => {
    const ids = [answers[q.key]].flat().filter((id): id is string => typeof id === "string" && id !== "");
    return ids.map((assetId, i) => ({ key: q.key, label: ids.length > 1 ? `${q.label} · ${i + 1}` : q.label, assetId }));
  });

/** One answer, in the shape its question has: words, a place, hours or files. */
function answerFacts(c: Content, q: ApplicationField, value: unknown, papers: readonly { key: string; fact: Fact | null }[]): (Fact | null)[] {
  if (value === undefined || value === null || value === "") return [fact(q.label, "—")];
  if (FILE_KINDS.includes(q.kind)) {
    return q.kind === "logo" ? [fact(q.label, c.asset(String(value)), "link")] : papers.filter((p) => p.key === q.key).map((p) => p.fact);
  }
  if (q.kind === "yes_no") return [fact(q.label, c.t(value ? "market.yes" : "market.no"))];
  if (q.kind === "place") {
    const p = value as ShipmentPlace;
    return [fact(q.label, joined(c, [p.address, p.details])), place(c.t("food.map"), p)];
  }
  return [fact(q.label, String(value), q.kind === "phone" ? "phone" : q.kind === "email" ? "email" : undefined)];
}

const applications: Collection = {
  id: "join-applications",
  icon: "assignment",
  group: "requests",
  permission: "orders",
  has: isFood,
  label: (c) => c.t("market.applications"),
  empty: (c) => c.t("market.noApplications"),
  filters: (c) => [
    { value: "waiting", label: c.t("market.appsWaiting") },
    { value: "done", label: c.t("market.appsDone") },
  ],
  pages: async (c, q) => {
    const statuses: MarketApplicationStatus[] | undefined = q.filter === "waiting" ? ["new", "more_info"] : q.filter === "done" ? ["accepted", "rejected"] : undefined;
    const [found, forms] = await Promise.all([c.store.listMarketApplications(c.app.id, { ...(statuses ? { statuses } : {}), limit: q.perPage, offset: (q.page - 1) * q.perPage }), c.store.listMarketApplicationForms(c.app.id)]);
    return {
      total: found.total,
      rows: found.items.map((a) => ({
        id: String(a.id),
        title: a.businessName,
        subtitle: joined(c, [c.tk(`market.vk_${a.kind}`), a.email]),
        status: { label: c.tk(`market.as_${a.status}`), tone: APPLICATION[a.status] },
        meta: [forms.find((f) => f.id === a.formId)?.title, day(c, a.createdAt)],
        waiting: a.status === "new",
      })),
    };
  },
  detail: async (c, id) => {
    const a = idOf(id) ? await c.store.getMarketApplication(c.app.id, idOf(id)!) : null;
    if (!a) return null;
    const [form, settings, vendor] = await Promise.all([c.store.getMarketApplicationForm(c.app.id, a.formId), settingsOf(c), a.vendorId ? c.store.getRestaurant(c.app.id, a.vendorId) : null]);
    const zone = marketTimezone(settings);
    const waiting = a.status === "new" || a.status === "more_info";
    const fields = form?.fields ?? [];
    const papers = await Promise.all(papersOf(fields, a.answers).map(async (p, i) => ({ key: p.key, fact: await paperFact(c, p.label, p.assetId, `paper${i}`) })));
    const message = (required: boolean) => [field.long("message", c.t(required ? "market.askMoreHint" : "market.turnDownHint"), { required, max: 2000, hint: c.t("market.decideAppHint") })];
    return {
      title: a.businessName,
      subtitle: joined(c, [c.tk(`market.vk_${a.kind}`), day(c, a.createdAt)]),
      images: fields.filter((q) => q.kind === "logo").map((q) => c.asset(typeof a.answers[q.key] === "string" ? (a.answers[q.key] as string) : null)),
      status: { label: c.tk(`market.as_${a.status}`), tone: APPLICATION[a.status] },
      sections: [
        { title: c.t("phoneMove.lastMessage"), text: a.message },
        {
          title: c.t("market.application"),
          facts: [
            fact(c.t("market.jBusiness"), a.businessName),
            fact(c.t("market.jKind"), c.tk(`market.vk_${a.kind}`)),
            fact(c.t("market.jEmail"), a.email, "email"),
            fact(c.t("market.joinForm"), form?.title),
            fact(c.t("phoneMove.sentOn"), dayTime(c, a.createdAt, zone)),
            fact(c.t("market.stPlace"), vendor?.name),
            a.decidedAt && fact(c.t("phoneMove.answeredBy"), joined(c, [a.decidedBy, dayTime(c, a.decidedAt, zone)])),
          ],
        },
        { title: c.t("market.answers"), facts: fields.filter((q) => q.kind !== "hours").flatMap((q) => answerFacts(c, q, a.answers[q.key], papers)) },
        ...fields.filter((q) => q.kind === "hours" && Array.isArray(a.answers[q.key])).map((q): Section => ({ title: q.label, facts: hoursFacts(c, a.answers[q.key] as OpeningPeriod[]) })),
      ],
      actions: waiting
        ? [
            { id: "accept", label: c.t("market.acceptApp"), tone: "primary", fields: areaFields(c, settings, `${c.t("market.acceptAppHint")}\n${c.t("food.formAreaHint")}`), values: { area_kind: "km", area_km: "" } },
            { id: "more_info", label: c.t("market.askMore"), fields: message(true) },
            { id: "rejected", label: c.t("market.turnDown"), tone: "danger", fields: message(false) },
          ]
        : [],
    };
  },
  files: paperFiles("paper", 60, "driver_document", async (c, id) => {
    const a = idOf(id) ? await c.store.getMarketApplication(c.app.id, idOf(id)!) : null;
    return a ? papersOf((await c.store.getMarketApplicationForm(c.app.id, a.formId))?.fields ?? [], a.answers) : [];
  }),
  acts: Object.fromEntries((["accept", "more_info", "rejected"] as const).map((decision) => [decision, { action: decideApplicationAction, data: (_c: Content, _id: string, _v: unknown, data: FormData) => data.set("decision", decision) }])),
};

const saveJoinForm: Runs = (data) => (data.get("id") ? saveJoinFormAction(data) : createJoinFormAction(data));

const formStatus = (c: Content, f: MarketApplicationForm) => ({ label: c.t(f.open ? "market.formOpen" : "market.formClosed"), tone: f.open ? ("good" as const) : ("neutral" as const) });

const forms: Collection = {
  id: "join-forms",
  icon: "description",
  group: "content",
  permission: "orders",
  has: isFood,
  label: (c) => c.t("market.joinForms"),
  addLabel: (c) => c.t("market.newForm"),
  empty: (c) => `${c.t("market.noForms")} ${c.t("market.joinFormsIntro")}`,
  list: async (c) => (await c.store.listMarketApplicationForms(c.app.id)).map((f) => ({ id: String(f.id), title: f.title, subtitle: c.t("market.questionsCount", { count: f.fields.length }), status: formStatus(c, f), words: [f.intro] })),
  detail: async (c, id) => {
    const f = idOf(id) ? await c.store.getMarketApplicationForm(c.app.id, idOf(id)!) : null;
    if (!f) return null;
    const kinds = f.kinds.length ? f.kinds : VENDOR_KINDS;
    const sent = await c.store.listMarketApplications(c.app.id, { formId: f.id, limit: 1, offset: 0 });
    return {
      title: f.title,
      subtitle: c.t("market.joinForm"),
      status: formStatus(c, f),
      link: joinFormUrl(f.token),
      sections: [
        { title: bare(c.t("market.formWords")), text: f.intro },
        { title: c.t("market.formLink"), text: c.t("market.formLinkHint"), facts: [fact(c.t("market.formLink"), joinFormUrl(f.token), "link")] },
        { title: c.t("market.formAbout"), facts: [fact(c.t("market.formKinds"), kinds.map((k) => c.tk(`market.vk_${k}`)).join(", ")), fact(c.t("market.applications"), count(c, sent.total)), fact(c.t("phoneMove.addedOn"), day(c, f.createdAt))] },
        { title: c.t("market.questions"), lines: f.fields.map((q) => ({ title: q.label, detail: joined(c, [c.tk(`market.qk_${q.kind}`), q.required && c.t("market.qRequired"), q.help]) })) },
      ],
      children: [{ collection: "join-questions", label: c.t("market.questions"), count: f.fields.length }],
      actions: [{ id: "new_link", label: c.t("market.newLink"), confirm: c.t("market.formLinkHint") }],
    };
  },
  form: async (c, id) => {
    const title = field.text("title", c.t("market.formTitle"), { required: true, max: 120 });
    // The dashboard makes a form with its title only; the rest is on its own page.
    if (id === null) return { values: { title: "" }, fields: [title] };
    const f = idOf(id) ? await c.store.getMarketApplicationForm(c.app.id, idOf(id)!) : null;
    if (!f) return null;
    return {
      values: { title: f.title, intro: f.intro ?? "", ...Object.fromEntries(VENDOR_KINDS.map((k) => [`kind_${k}`, f.kinds.length === 0 || f.kinds.includes(k) ? "on" : ""])), open: f.open ? "on" : "" },
      fields: [title, field.long("intro", c.t("market.formWords"), { max: 2000 }), field.checks("kinds", c.t("market.formKinds"), VENDOR_KINDS.map((k) => ({ value: `kind_${k}`, label: c.tk(`market.vk_${k}`) }))), field.switch("open", c.t("market.formTakes"))],
    };
  },
  save: { action: saveJoinForm },
  acts: { new_link: { action: newJoinLinkAction } },
};

// A question is known by its key, which stays when it moves: "<form>-<key>".
const questionId = (form: number, q: ApplicationField) => `${form}-${Buffer.from(q.key).toString("base64url")}`;
const questionKey = (id: string) => {
  const at = id.indexOf("-");
  return { form: idOf(id.slice(0, at)), key: Buffer.from(id.slice(at + 1), "base64url").toString("utf8") };
};
async function questionOf(c: Content, id: string): Promise<{ f: MarketApplicationForm; q: ApplicationField } | null> {
  const { form, key } = questionKey(id);
  const f = form ? await c.store.getMarketApplicationForm(c.app.id, form) : null;
  const q = f?.fields.find((x) => x.key === key);
  return f && q ? { f, q } : null;
}

/** The dashboard's builder works by the question's place in the form. */
const onQuestion: Runs = async (data, owner) => {
  const { form, key } = questionKey(String(data.get("question") ?? ""));
  if (data.get("op") !== "add") {
    const f = form ? await owner.deps.store.getMarketApplicationForm(String(data.get("app")), form) : null;
    data.set("index", String(f?.fields.findIndex((x) => x.key === key) ?? -1));
  }
  return questionAction(data);
};
const questionData = (c: Content, id: string, op: string, data: FormData) => {
  data.set("app", c.app.id);
  data.set("question", id);
  data.set("id", String(questionKey(id).form));
  data.set("op", op);
};

const questions: Collection = {
  id: "join-questions",
  icon: "quiz",
  group: "content",
  permission: "orders",
  parent: "join-forms",
  has: isFood,
  label: (c) => c.t("market.questions"),
  addLabel: (c) => c.t("market.addQuestion"),
  empty: (c) => c.t("market.questionsHint"),
  list: async (c) => {
    const f = idOf(c.parent) ? await c.store.getMarketApplicationForm(c.app.id, idOf(c.parent)!) : null;
    return (f?.fields ?? []).map((q) => ({ id: questionId(f!.id, q), title: q.label, subtitle: c.tk(`market.qk_${q.kind}`), meta: [q.required && c.t("market.qRequired"), q.help] }));
  },
  detail: async (c, id) => {
    const found = await questionOf(c, id);
    if (!found) return null;
    const { f, q } = found;
    return {
      title: q.label,
      subtitle: f.title,
      sections: [
        { title: null, facts: [fact(c.t("market.qKind"), c.tk(`market.qk_${q.kind}`)), fact(c.t("market.qRequired"), c.t(q.required ? "common.yes" : "common.no")), fact(bare(c.t("market.qHelp")), q.help)] },
        { title: c.t("phoneMove.choicesOf"), lines: q.options.map((title) => ({ title })) },
      ],
      deleteText: c.t("phoneMove.deleteQuestion", { name: q.label }),
    };
  },
  form: async (c, id) => {
    const found = id === null ? null : await questionOf(c, id);
    if (id !== null ? !found : !idOf(c.parent) || !(await c.store.getMarketApplicationForm(c.app.id, idOf(c.parent)!))) return null;
    const q = found?.q;
    return {
      values: { label: q?.label ?? "", kind: q?.kind ?? "text", help: q?.help ?? "", options: q?.options.join("\n") ?? "", required: q?.required ? "on" : "" },
      fields: [
        field.text("label", c.t("market.qLabel"), { required: true, max: 120 }),
        field.select("kind", c.t("market.qKind"), options(c, "market.qk_", APPLICATION_FIELD_KINDS)),
        field.long("options", c.t("market.qOptions"), { required: true, when: { field: "kind", is: ["list"] } }),
        field.text("help", c.t("market.qHelp"), { max: 300 }),
        field.switch("required", c.t("market.qRequired")),
      ],
    };
  },
  save: {
    action: onQuestion,
    data: (c, _sent, id, data) => {
      if (id) return questionData(c, id, "edit", data);
      data.set("id", c.parent ?? "");
      data.set("op", "add");
    },
  },
  remove: { action: onQuestion, data: (c, id, data) => questionData(c, id, "remove", data) },
  move: { action: onQuestion, data: (c, id, step, data) => questionData(c, id, step, data) },
};

// Offers and the club

const worth = (c: Content, x: MarketCoupon) => (x.kind === "percent" ? `${x.value}%` : x.kind === "amount" ? minor(c, x.value, x.currency)! : c.t("market.k_free_delivery"));
const couponStatus = (c: Content, x: { active: boolean; ownerPaused?: boolean }) => ({ label: c.t(x.ownerPaused ? "market.pausedByYou" : x.active ? "market.activeOffer" : "market.pausedOffer"), tone: x.active && !x.ownerPaused ? ("good" as const) : ("neutral" as const) });

/** The dishes or products a place's own coupon is for, by name. */
async function couponGoods(c: Content, x: MarketCoupon): Promise<string[]> {
  if (!x.createdByVendorId || (!x.productIds?.length && !x.departmentIds.length)) return [];
  const menu = await c.store.getRestaurantMenu(c.app.id, x.createdByVendorId);
  const departments = await c.store.listMarketDepartments(c.app.id, x.createdByVendorId);
  const groups = [...(menu?.sections ?? []), ...departments].filter((s) => x.departmentIds.includes(s.id)).map((s) => s.name);
  const names = new Map((menu?.sections ?? []).flatMap((s) => s.dishes.map((d) => [d.id, d.name] as const)));
  const goods = await Promise.all((x.productIds ?? []).map(async (id) => names.get(id) ?? (await c.store.getMarketProduct(c.app.id, id))?.name ?? null));
  return [...groups, ...goods.filter((n): n is string => n !== null)];
}

const offers: Collection = {
  id: "market-offers",
  icon: "local_offer",
  group: "content",
  permission: "orders",
  has: isFood,
  label: (c) => c.t("phoneMove.offers"),
  addLabel: (c) => c.t("market.newOffer"),
  empty: (c) => c.t("market.noOffers"),
  list: async (c) => {
    const [all, vendors] = await Promise.all([c.store.listMarketCoupons(c.app.id), c.store.listRestaurants(c.app.id)]);
    return all.map((x) => ({
      id: String(x.id),
      title: x.title,
      subtitle: c.t("market.offerLine", { value: worth(c, x), min: minor(c, x.minOrder, x.currency)! }),
      status: couponStatus(c, x),
      meta: [
        x.code ?? c.t("market.automatic"),
        x.createdByVendorId ? c.t("market.byPlace", { place: vendors.find((v) => v.id === x.createdByVendorId)?.name ?? "" }) : null,
        x.firstOrderOnly && c.t("market.firstOrder"),
        x.endsAt && `${bare(c.t("market.ends"))}: ${day(c, x.endsAt)}`,
      ],
    }));
  },
  detail: async (c, id) => {
    const x = idOf(id) ? await c.store.getMarketCoupon(c.app.id, idOf(id)!) : null;
    if (!x) return null;
    const money = (amount: number | null) => minor(c, amount, x.currency);
    const [uses, vendors, goods] = await Promise.all([c.store.countMarketCouponUses(c.app.id, x.id), c.store.listRestaurants(c.app.id), couponGoods(c, x)]);
    const nameOf = (v: number) => vendors.find((r) => r.id === v)?.name ?? "";
    const place = x.createdByVendorId ? nameOf(x.createdByVendorId) : null;
    return {
      title: x.title,
      subtitle: x.code ?? c.t("market.automatic"),
      status: couponStatus(c, x),
      sections: [
        {
          title: null,
          facts: [
            fact(bare(c.t("market.offerCode")), x.code ?? c.t("market.automatic"), x.code ? "code" : undefined),
            fact(c.t("market.offerKind"), joined(c, [c.t(`market.k_${x.kind}`), x.kind === "free_delivery" ? null : worth(c, x)])),
            fact(bare(c.t("market.maxDiscount")), money(x.maxDiscount)),
            fact(bare(c.t("market.minOrder")), x.minOrder ? money(x.minOrder) : null),
            fact(bare(c.t("market.usesLimit")), x.usesLimit === null ? count(c, uses) : `${count(c, uses)} / ${count(c, x.usesLimit)}`),
            fact(bare(c.t("market.perUserLimit")), x.perUserLimit),
            fact(c.t("market.paidBy"), c.t(`market.f_${x.paidBy}`)),
            yes(c, c.t("market.firstOrder"), x.firstOrderOnly),
            fact(bare(c.t("market.starts")), day(c, x.startsAt)),
            fact(bare(c.t("market.ends")), day(c, x.endsAt)),
            place !== null && fact(c.t("market.stPlace"), c.t("market.byPlace", { place })),
            !x.createdByVendorId && x.vendorIds.length > 0 && fact(c.t("market.stPlaces"), x.vendorIds.map(nameOf).filter(Boolean).join(", ")),
            x.vendorKinds.length > 0 && fact(c.t("market.formKinds"), x.vendorKinds.map((k) => c.tk(`market.vk_${k}`)).join(", ")),
            fact(c.t("phoneMove.addedOn"), day(c, x.createdAt)),
          ],
        },
        { title: c.t("phoneMove.onlyOn"), lines: goods.map((title) => ({ title })) },
      ],
      actions: x.createdByVendorId
        ? [x.ownerPaused ? { id: "allow", label: c.t("market.allowIt"), tone: "primary" } : { id: "forbid", label: c.t("market.pauseIt") }]
        : [x.active ? { id: "pause", label: c.t("market.pauseIt") } : { id: "turn_on", label: c.t("market.turnOn"), tone: "primary" }],
      canEdit: false,
      deleteText: c.t("phoneMove.deleteOffer", { name: x.title }),
    };
  },
  form: async (c, id) => {
    if (id !== null) return null;
    const currency = await currencyOf(c);
    const percent = { field: "kind", is: ["percent"] };
    return {
      values: { title: "", code: "", kind: "percent", value: "", max_discount: "", min_order: "", uses_limit: "", per_user_limit: "", paid_by: "owner", starts: "", ends: "", first_order: "" },
      fields: [
        field.text("title", c.t("market.offerTitle"), { required: true, max: 80 }),
        field.text("code", c.t("market.offerCode"), { max: 24 }),
        field.select("kind", c.t("market.offerKind"), options(c, "market.k_", ["percent", "amount", "free_delivery"])),
        field.decimal("value", c.t("market.offerValue"), { required: true, hint: c.t("phoneMove.amountsIn", { currency }), when: { field: "kind", is: ["percent", "amount"] } }),
        field.decimal("max_discount", c.t("market.maxDiscount"), { unit: currency, when: percent }),
        field.decimal("min_order", c.t("market.minOrder"), { unit: currency }),
        field.whole("uses_limit", c.t("market.usesLimit")),
        field.whole("per_user_limit", c.t("market.perUserLimit")),
        field.select("paid_by", c.t("market.paidBy"), options(c, "market.f_", ["owner", "vendor"])),
        field.date("starts", c.t("market.starts")),
        field.date("ends", c.t("market.ends")),
        field.switch("first_order", c.t("market.firstOrder")),
      ],
    };
  },
  save: { action: createCouponAction, data: (_c, _sent, _id, data) => flag("first_order")(data) },
  remove: { action: deleteCouponAction },
  acts: {
    ...onOff(couponActiveAction, "turn_on", "pause", (_c, _id, data, active) => data.set("active", active ? "1" : "0")),
    ...onOff(ownerPauseCouponAction, "allow", "forbid", (_c, _id, data, active) => data.set("paused", active ? "0" : "1")),
  },
};

const planPrice = (c: Content, p: MarketClubPlan) => c.t(p.period === "month" ? "market.perMonth" : "market.perYear", { price: minor(c, p.price, p.currency)! });
const planBenefit = (c: Content, p: MarketClubPlan) => (p.freeDeliveryOver !== null ? joined(c, [c.t("market.b_free"), p.freeDeliveryOver ? `${bare(c.t("market.freeOver"))} ${minor(c, p.freeDeliveryOver, p.currency)}` : null]) : `${c.t("market.b_percent")} · ${p.deliveryDiscountPercent}%`);

const plans: Collection = {
  id: "club-plans",
  icon: "workspace_premium",
  group: "content",
  permission: "orders",
  has: isFood,
  label: (c) => c.t("market.club"),
  addLabel: (c) => c.t("market.newPlan"),
  empty: (c) => `${c.t("market.noPlans")} ${c.t("market.clubIntro")}`,
  list: async (c) => (await c.store.listMarketClubPlans(c.app.id)).map((p) => ({ id: String(p.id), title: p.name, subtitle: planPrice(c, p), status: couponStatus(c, p), meta: [planBenefit(c, p), ...p.perks] })),
  detail: async (c, id) => {
    const p = idOf(id) ? await c.store.getMarketClubPlan(c.app.id, idOf(id)!) : null;
    if (!p) return null;
    return {
      title: p.name,
      subtitle: planPrice(c, p),
      status: couponStatus(c, p),
      sections: [
        { title: bare(c.t("market.planDescription")), text: p.description },
        { title: null, facts: [fact(c.t("market.period"), c.t(p.period === "month" ? "market.monthly" : "market.yearly")), fact(bare(c.t("market.planPrice", { currency: p.currency })), minor(c, p.price, p.currency)), fact(c.t("market.benefit"), planBenefit(c, p)), fact(c.t("phoneMove.addedOn"), day(c, p.createdAt))] },
        { title: c.t("phoneMove.perks"), lines: p.perks.map((title) => ({ title })) },
      ],
      actions: [p.active ? { id: "pause", label: c.t("market.pauseIt") } : { id: "turn_on", label: c.t("market.turnOn"), tone: "primary" }],
      canEdit: false,
    };
  },
  form: async (c, id) => {
    if (id !== null) return null;
    const currency = await currencyOf(c);
    return {
      values: { name: "", period: "month", price: "", benefit: "free", free_over: "", delivery_percent: "", description: "", perks: "" },
      fields: [
        field.text("name", c.t("market.planName"), { required: true, max: 60 }),
        field.select("period", c.t("market.period"), [
          { value: "month", label: c.t("market.monthly") },
          { value: "year", label: c.t("market.yearly") },
        ]),
        field.decimal("price", c.t("market.planPrice", { currency }), { required: true }),
        field.select("benefit", c.t("market.benefit"), options(c, "market.b_", ["free", "percent"])),
        field.decimal("free_over", c.t("market.freeOver"), { unit: currency, when: { field: "benefit", is: ["free"] } }),
        field.whole("delivery_percent", c.t("market.deliveryPercent"), { required: true, when: { field: "benefit", is: ["percent"] } }),
        field.text("description", c.t("market.planDescription"), { max: 200 }),
        field.long("perks", c.t("market.perks")),
      ],
    };
  },
  save: { action: createClubPlanAction },
  acts: onOff(clubPlanActiveAction, "turn_on", "pause", (_c, _id, data, active) => data.set("active", active ? "1" : "0")),
};

// Statements: "<vendor or all>-<month>", read only.

const ALL = "all";

function statementSections(c: Content, s: Statement, zone: string): Section[] {
  const w = statementWords(c.lang);
  const money = (amount: number) => minor(c, amount, s.currency, true)!;
  return [
    { title: w.summary, facts: [fact(w.orders, count(c, s.totals.orders)), ...TOTALS_ORDER.map((key) => (key === "net" ? fact(s.totals.net >= 0 ? w.netOwnerOwes : w.netVendorOwes, money(Math.abs(s.totals.net))) : fact(w.totals[key], money(s.totals[key]))))] },
    {
      title: w.orders,
      lines: s.orders.map((o) => ({
        title: o.reference,
        detail: joined(c, [day(c, o.at), w.pay[o.payment], `${w.totals.commission}: ${money(o.money.split.commission)}`, `${w.totals.vendorEarns}: ${money(o.money.split.vendorEarns)}`, `${w.totals.ownerEarns}: ${money(o.money.split.ownerEarns)}`]),
        amount: money(o.money.total),
      })),
    },
    { title: w.adjustments, lines: s.adjustments.map((a) => ({ title: `${a.reference} · ${a.kind === "refund" ? w.refund : w.compensation}`, detail: joined(c, [dayTime(c, a.at, zone), `${w.bornBy}: ${a.funder === "vendor" ? w.vendorSide : w.owner}`]), amount: money(a.amount) })) },
  ];
}

const statements: Collection = {
  id: "vendor-statements",
  icon: "receipt_long",
  group: "content",
  permission: "orders",
  has: isFood,
  label: (c) => c.t("market.statements"),
  empty: (c) => c.t("market.stNone"),
  filters: (c) => months(c.now).map((value) => ({ value, label: monthName(c, value) })),
  pages: async (c, q) => {
    const { from, to, month } = monthBounds(q.filter, c.now);
    const currency = await currencyOf(c);
    const rows = await ownerStatements(c.store, c.app, currency, from, to);
    const money = (amount: number) => minor(c, amount, currency, true)!;
    const sum = statementsTotal(rows);
    const all: Row[] = rows.map(({ vendor, statement: { totals: s } }) => ({
      id: `${vendor.id}-${month}`,
      title: vendor.name,
      subtitle: `${c.t("market.stSales")}: ${money(s.total)}`,
      status: { label: money(s.net), tone: s.net < 0 ? ("bad" as const) : ("good" as const) },
      meta: [`${c.t("market.stOrders")}: ${count(c, s.orders)}`, `${c.t("market.stCommission")}: ${money(s.commission + s.courierCharges)}`, `${c.t("market.stCash")}: ${money(s.cashHeldByVendor)}`],
    }));
    if (rows.length) all.unshift({ id: `${ALL}-${month}`, title: c.t("phoneMove.allPlaces"), subtitle: `${c.t("market.stSales")}: ${money(sum.total)}`, status: { label: money(sum.net), tone: sum.net < 0 ? "bad" : "good" }, meta: [monthName(c, month), `${c.t("market.stOrders")}: ${count(c, sum.orders)}`, `${c.t("market.stYouEarn")}: ${money(sum.ownerEarns)}`] });
    return { total: all.length, rows: pageOf(all, q) };
  },
  detail: async (c, id) => {
    const at = /^(all|\d{1,15})-(\d{4}-(?:0[1-9]|1[0-2]))$/.exec(id);
    if (!at) return null;
    const { from, to, month } = monthBounds(at[2]!, c.now);
    const settings = await settingsOf(c);
    const currency = marketCurrency(settings);
    if (at[1] === ALL) {
      const rows = await ownerStatements(c.store, c.app, currency, from, to);
      const sum = statementsTotal(rows);
      const money = (amount: number) => minor(c, amount, currency, true)!;
      return {
        title: c.t("phoneMove.allPlaces"),
        subtitle: monthName(c, month),
        sections: [
          {
            title: null,
            facts: [
              fact(c.t("market.stOrders"), count(c, sum.orders)),
              fact(c.t("market.stSales"), money(sum.total)),
              fact(c.t("market.stCommission"), money(sum.commission + sum.courierCharges)),
              fact(c.t("market.stYouEarn"), money(sum.ownerEarns)),
              fact(c.t("market.stNet"), money(sum.net)),
            ],
            text: c.t("market.stNetHint"),
          },
          { title: c.t("market.stPlaces"), lines: rows.map(({ vendor, statement: { totals: s } }) => ({ title: vendor.name, detail: `${c.t("market.stOrders")}: ${count(c, s.orders)} · ${c.t("market.stSales")}: ${money(s.total)}`, amount: money(s.net) })) },
        ],
      };
    }
    const vendor = await c.store.getRestaurant(c.app.id, Number(at[1]));
    if (!vendor) return null;
    const s = await vendorStatement({ store: c.store, app: c.app, vendor, currency }, from, to);
    return { title: vendor.name, subtitle: monthName(c, month), sections: [...statementSections(c, s, marketTimezone(settings)), { title: null, text: c.t("market.stNetHint") }] };
  },
};

// The marketplace's settings, a page for each of the dashboard page's forms.

const kind: Collection = {
  id: "market-kind",
  icon: "storefront",
  group: "settings",
  permission: "settings",
  has: isFood,
  single: true,
  label: (c) => c.t("market.kindTitle"),
  form: async (c) => {
    const plan = await appPlan(c.store, c.owner.licenses.find((l) => l.appId === c.app.id) ?? null, c.now);
    return {
      values: { marketplace: isMarketplaceApp(c.app) ? "on" : "" },
      fields: [field.switch("marketplace", c.t("market.kindSwitch"), { hint: [c.t("market.kindIntro"), c.t("market.kindHint"), isMarketplaceApp(c.app) && !marketplaceInPlan(c.app, plan) ? plain(c.t("market.notOnPlan")) : null].filter(Boolean).join("\n") })],
    };
  },
  save: { action: setMarketplaceAction },
};

const settings: Collection = {
  id: "market-settings",
  icon: "tune",
  group: "settings",
  permission: "settings",
  has: isFood,
  single: true,
  label: (c) => c.t("market.settings"),
  form: async (c) => {
    const s = await settingsOf(c);
    const t = (key: string, values?: Record<string, string>) => c.t(`market.${key}` as Parameters<Content["t"]>[0], values);
    const steps = paymentSetupPlan(paymentSettingsOf(marketSettingsOf(s), s)).map((x) => c.t(`market.step_${x.step}` as Parameters<Content["t"]>[0], "name" in x ? { name: x.name } : undefined));
    const withGateway = { field: "gateway", is: [...MARKET_GATEWAYS] };
    return {
      values: marketSettingsFormValues(s, s.currency),
      fields: [
        ...section(t("sRegion"), [field.text("country", t("sCountry"), { required: true, max: 2 }), field.text("currency", t("sCurrency", { currency: s.currency }), { max: 3 })]),
        ...section(t("sTaxes"), [field.decimal("tax_rate", t("sTaxRate")), field.text("tax_label", t("sTaxLabel"), { max: 24 }), field.switch("tax_included", t("sTaxIncluded")), field.switch("tax_on_delivery", t("sTaxOnDelivery"))]),
        ...section(t("sPayments"), [
          field.select("gateway", t("sGateway"), [{ value: "", label: t("sNoGateway") }, ...MARKET_GATEWAYS.map((g) => ({ value: g, label: PROVIDER_NAME[g] }))], { hint: [`${t("sSetup")}:`, ...steps.map((x, i) => `${i + 1}. ${x}`)].join("\n") }),
          field.switch("cash", t("sCash")),
          field.decimal("cash_max", t("sCashMax"), { unit: marketCurrency(s), when: { field: "cash", is: ["on"] } }),
          field.switch("apple_pay", t("sApplePay"), { when: withGateway }),
          field.switch("google_pay", t("sGooglePay"), { when: withGateway }),
        ]),
        ...section(t("sOrdering"), [
          field.switch("pickup", t("sPickup")),
          field.switch("scheduling", t("sScheduling")),
          field.whole("days_ahead", t("sDaysAhead"), { required: true, hint: `1 – ${MAX_DAYS_AHEAD}`, when: { field: "scheduling", is: ["on"] } }),
          field.whole("weight_tolerance", t("sWeight"), { hint: `0 – ${MAX_WEIGHT_TOLERANCE}` }),
        ]),
        ...section(t("sLoyalty"), [field.switch("club", t("sClub")), field.switch("wallet", t("sWallet"))]),
        ...section(t("sPlaces"), [
          field.select("vendor_app", t("sVendorApp"), [
            { value: "same", label: t("sVendorSame") },
            { value: "bundle", label: t("sVendorBundle") },
          ]),
          field.switch("require_photos", t("sRequirePhotos"), { hint: t("sRequirePhotosHint") }),
          field.switch("vendor_coupons", t("sVendorCoupons"), { hint: t("sVendorCouponsHint") }),
          field.whole("vendor_coupon_max", t("sVendorCouponMax"), { when: { field: "vendor_coupons", is: ["on"] } }),
        ]),
      ],
    };
  },
  save: { action: saveMarketSettingsAction },
};

const areas: Collection = {
  id: "market-areas",
  icon: "map",
  group: "settings",
  permission: "settings",
  has: isFood,
  label: (c) => c.t("market.aTitle"),
  addLabel: (c) => c.t("market.aAdd"),
  empty: (c) => `${c.t("market.aOpen")} ${c.t("market.aIntro")}`,
  list: async (c) => serviceAreasOf(await settingsOf(c)).map((a) => ({ id: a.id, title: a.name, subtitle: c.t("market.aLine", { km: a.km }), meta: [`${a.lat}, ${a.lng}`] })),
  detail: async (c, id) => {
    const a = serviceAreasOf(await settingsOf(c)).find((x) => x.id === id);
    return a
      ? {
          title: a.name,
          subtitle: c.t("market.aLine", { km: a.km }),
          sections: [{ title: null, facts: [fact(c.t("market.aRadius"), a.km), place(c.t("market.aMap"), a)], text: c.t("market.aLimited") }],
          canEdit: false,
          deleteText: c.t("phoneMove.deleteArea", { name: a.name }),
        }
      : null;
  },
  form: async (c, id) =>
    id !== null
      ? null
      : {
          values: { area_name: "", "area_map.lat": "", "area_map.lng": "", area_radius: "" },
          fields: [field.text("area_name", c.t("market.aName"), { required: true, max: AREA_LIMITS.name }), field.place("area_map", c.t("market.aMap"), { required: true }), field.decimal("area_radius", c.t("market.aRadius"), { required: true })],
        },
  save: {
    action: addServiceAreaAction,
    data: (_c, sent, _id, data) => {
      const { "area_map.lat": lat, "area_map.lng": lng } = sent.values;
      data.set("area_map", lat && lng ? `${lat}, ${lng}` : "");
    },
  },
  remove: { action: removeServiceAreaAction },
};

const courierTerms: Collection = {
  id: "market-couriers",
  icon: "two_wheeler",
  group: "settings",
  permission: "settings",
  has: isFood,
  single: true,
  label: (c) => c.t("market.cTitle"),
  form: async (c) => {
    const s = await settingsOf(c);
    const currency = marketCurrency(s);
    const t = (key: string) => c.tk(`market.${key}`);
    const percent = { field: "customer_fee", is: ["percent"] };
    return {
      values: courierTermsFormValues(s.market, currency),
      fields: [
        field.select("customer_fee", t("cCustomerFee"), [
          { value: "delivery_prices", label: t("cDeliveryPrices") },
          { value: "percent", label: t("cPercent") },
        ], { hint: t("cIntro") }),
        field.decimal("percent", t("cPercentValue"), { required: true, when: percent }),
        field.decimal("min_fee", t("cMinFee"), { unit: currency, when: percent }),
        field.decimal("max_fee", t("cMaxFee"), { unit: currency, when: percent }),
        field.decimal("free_over", t("cFreeOver"), { unit: currency }),
        field.select("vendor_charge", t("cVendorCharge"), [
          { value: "none", label: t("cNone") },
          { value: "fixed", label: t("cFixed") },
          { value: "percent", label: t("cVendorPercent") },
          { value: "per_km", label: t("cPerKm") },
        ]),
        field.decimal("vendor_charge_value", t("cVendorChargeValue"), { required: true, when: { field: "vendor_charge", is: ["fixed", "percent", "per_km"] } }),
      ],
    };
  },
  save: { action: saveCourierTermsAction },
};

export const MARKET: readonly Collection[] = [offers, plans, forms, questions, statements, complaints, applications, kind, settings, areas, courierTerms];
