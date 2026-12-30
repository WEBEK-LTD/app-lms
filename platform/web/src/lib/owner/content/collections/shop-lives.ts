import { addLiveAction, cancelLiveAction, deleteLiveAction, endLiveAction, goLiveAction, pinLiveAction, updateLiveAction } from "@/app/actions/lives";
import { appZone } from "../../../analytics/zone";
import { LIVE_LIMITS, liveEndsAt, liveFormValues, liveNotStarted, liveOpensAt, liveStatus, mayGoLive, type LiveStatus } from "../../../catalog/lives";
import type { StoreLive } from "../../../data/types";
import { mediaLink } from "../../../media/files";
import { dayTime, fact, field, idOf, joined, saves } from "../build";
import type { Collection, Content, Tone } from "../types";
import { boxes, isCatalog, productLine, productsOf, sendTicked, state, ticked } from "./shop-common";

/** 315 Live shopping (289.17): planned, gone live, the product shown now and ended from the phone. */

const TONE: Record<LiveStatus, Tone> = { scheduled: "info", live: "bad", ended: "neutral", cancelled: "warn" };
const KEY = { scheduled: "lives.statusScheduled", live: "lives.statusLive", ended: "lives.statusEnded", cancelled: "lives.statusCancelled" } as const;
const ORDER: Record<LiveStatus, number> = { live: 0, scheduled: 1, ended: 2, cancelled: 2 };
const stateOf = (c: Content, l: StoreLive) => {
  const status = liveStatus(l, c.now);
  return status === "scheduled" && mayGoLive(l, c.now) ? state(c.t("lives.ready"), "good") : state(c.t(KEY[status]), TONE[status]);
};
const platformName = (l: StoreLive) => (l.platform === "youtube" ? "YouTube" : "Facebook");
const coverOf = (c: Content, l: StoreLive) => (l.coverMediaId ? mediaLink(c.owner.deps.baseUrl, l.coverMediaId) : null);

export const LIVES: Collection[] = [
  {
    id: "lives",
    icon: "live_tv",
    group: "content",
    permission: "catalog",
    has: isCatalog,
    label: (c) => c.t("lives.tab"),
    addLabel: (c) => c.t("lives.add"),
    empty: (c) => c.t("lives.noneText"),
    filters: (c) => (["live", "scheduled", "ended", "cancelled"] as const).map((s) => ({ value: s, label: c.t(KEY[s]) })),
    list: async (c) => {
      const [all, zone] = await Promise.all([c.store.listStoreLives(c.app.id), appZone(c.store, c.app)]);
      const of = new Map(all.map((l) => [l, liveStatus(l, c.now)]));
      const waiting = await c.store.countStoreLiveReminders(c.app.id, all.filter((l) => ORDER[of.get(l)!] < 2).map((l) => l.id));
      return [...all]
        .sort((a, b) => ORDER[of.get(a)!] - ORDER[of.get(b)!] || (of.get(a) === "scheduled" ? a.startsAt.getTime() - b.startsAt.getTime() : liveEndsAt(b).getTime() - liveEndsAt(a).getTime()))
        .map((l) => ({
          id: String(l.id),
          title: l.title,
          subtitle: joined(c, [l.startedAt ? c.t("lives.started", { date: dayTime(c, l.startedAt, zone)! }) : c.t("lives.starts", { date: dayTime(c, l.startsAt, zone)! }), platformName(l)]),
          image: coverOf(c, l),
          status: stateOf(c, l),
          meta: [c.t("lives.products", { count: l.productIds.length }), waiting[l.id] ? c.t("lives.reminders", { count: waiting[l.id]! }) : null],
          waiting: mayGoLive(l, c.now),
          filters: [of.get(l)!],
        }));
    },
    detail: async (c, id) => {
      const l = idOf(id) ? await c.store.getStoreLive(c.app.id, idOf(id)!) : null;
      if (!l) return null;
      const [zone, all, waiting] = await Promise.all([appZone(c.store, c.app), productsOf(c), c.store.countStoreLiveReminders(c.app.id, [l.id])]);
      const of = new Map(all.map((p) => [p.id, p]));
      const status = liveStatus(l, c.now);
      const ready = mayGoLive(l, c.now);
      const pinned = l.pinnedProductId !== null ? of.get(l.pinnedProductId) : null;
      const theirs = l.productIds.filter((x) => of.has(x) && x !== l.pinnedProductId);
      return {
        title: l.title,
        subtitle: platformName(l),
        images: [coverOf(c, l)],
        status: stateOf(c, l),
        sections: [
          {
            title: null,
            facts: [
              fact(c.t("lives.watch"), l.videoUrl, "link"),
              fact(c.t("phoneShop.planned"), dayTime(c, l.startsAt, zone)),
              fact(c.t("selling.timezone"), zone),
              fact(c.t("phoneShop.started"), dayTime(c, l.startedAt, zone)),
              fact(c.t("phoneShop.ends"), status === "ended" ? dayTime(c, liveEndsAt(l), zone) : null),
              fact(c.t("phoneShop.cancelled"), dayTime(c, l.cancelledAt, zone)),
              fact(c.t("lives.statReminders"), c.t("lives.reminders", { count: waiting[l.id] ?? 0 })),
              pinned && fact(c.t("lives.nowShowing"), pinned.name),
            ],
            text: status === "live" ? c.t("lives.controlHint") : ready ? c.t("lives.goLiveHint") : status === "scheduled" ? c.t("lives.goLiveFrom", { date: dayTime(c, liveOpensAt(l), zone)! }) : liveNotStarted(l, c.now) ? c.t("lives.notStarted") : null,
          },
          { title: c.t("phoneShop.liveProducts"), text: l.productIds.length ? null : c.t("lives.noProducts"), lines: l.productIds.map((x) => (of.has(x) ? { ...productLine(c, of.get(x), x), detail: x === l.pinnedProductId ? c.t("lives.nowShowing") : null } : { title: c.t("lives.productGone") })) },
        ],
        actions: [
          ...(ready ? [{ id: "go", label: c.t("lives.goLive"), tone: "primary" as const, confirm: c.t("lives.goLiveHint") }] : []),
          ...(status === "live" && theirs.length ? [{ id: "pin", label: c.t("lives.showNow"), tone: "primary" as const, fields: [field.select("productId", c.t("groups.product"), theirs.map((x) => ({ value: String(x), label: of.get(x)!.name })), { required: true })], values: { productId: String(theirs[0]) } }] : []),
          ...(status === "live" && l.pinnedProductId !== null ? [{ id: "unpin", label: c.t("lives.stopShowing") }] : []),
          ...(status === "live" ? [{ id: "end", label: c.t("lives.end"), tone: "danger" as const, confirm: c.t("lives.endHint") }] : []),
          ...(status === "scheduled" ? [{ id: "cancel", label: c.t("lives.cancel"), tone: "danger" as const, confirm: c.t("phoneShop.cancelLive") }] : []),
        ],
        canEdit: status === "scheduled" || status === "live",
        canDelete: status !== "live",
        deleteText: c.t("phoneShop.deleteNamed", { name: l.title }),
      };
    },
    form: async (c, id) => {
      const l = id === null ? null : idOf(id) ? await c.store.getStoreLive(c.app.id, idOf(id)!) : null;
      if (id !== null && !l) return null;
      const [zone, all, media] = await Promise.all([appZone(c.store, c.app), productsOf(c), c.store.listMediaFiles(c.app.id, { kind: "image", status: "ready", limit: 300 })]);
      const started = l !== null && liveStatus(l, c.now) === "live";
      const link = (x: string) => mediaLink(c.owner.deps.baseUrl, x);
      const v = l ? liveFormValues(l, zone, c.owner.deps.baseUrl) : { title: "", link: "", date: "", time: "", cover: "" };
      return {
        values: { title: v.title!, link: v.link!, when: v.date!, time: v.time!, cover: v.cover!, ...ticked("productIds", l?.productIds) },
        fields: [
          field.text("title", c.t("lives.title"), { required: true, max: LIVE_LIMITS.titleChars, hint: c.t("lives.titleHint") }),
          field.url("link", c.t("lives.link"), { required: true, max: LIVE_LIMITS.linkChars, hint: `${c.t("lives.linkHint")} ${c.t("lives.linkPublic")} ${c.t("lives.linkFacebook")}` }),
          ...(started ? [] : [field.date("when", c.t("lives.date"), { required: true, hint: c.t("lives.whenHint", { zone }) }), field.time("time", c.t("lives.time"), { required: true })]),
          field.checks("productIds", c.t("lives.productsLegend"), boxes("productIds", all.filter((p) => !p.addon)), { max: LIVE_LIMITS.products }),
          field.select("cover", c.t("lives.cover"), [{ value: "", label: c.t("common.none") }, ...media.map((m) => ({ value: link(m.id), label: m.name }))], { hint: c.t("lives.coverHint") }),
        ],
      };
    },
    save: {
      action: (data) => (data.get("id") ? updateLiveAction({}, data) : addLiveAction({}, data)),
      data: async (c, sent, id, data) => {
        sendTicked(data, sent.values, "productIds", "product");
        const l = idOf(id) ? await c.store.getStoreLive(c.app.id, idOf(id)!) : null;
        const v = l ? liveFormValues(l, await appZone(c.store, c.app), c.owner.deps.baseUrl) : null;
        data.set("date", sent.values.when ?? v?.date ?? "");
        if (!("time" in sent.values)) data.set("time", v?.time ?? "");
      },
    },
    remove: { action: saves(deleteLiveAction) },
    acts: {
      go: { action: saves(goLiveAction) },
      pin: { action: pinLiveAction },
      unpin: { action: pinLiveAction, data: (_c, _id, _v, data) => data.set("productId", "") },
      end: { action: endLiveAction },
      cancel: { action: saves(cancelLiveAction) },
    },
  },
];
