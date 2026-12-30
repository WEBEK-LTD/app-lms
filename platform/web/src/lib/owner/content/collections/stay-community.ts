import { decideModerationAction, decideReportAction, memberStatusAction, settingsAction } from "@/app/dashboard/community/actions";
import { withQaFor } from "../../../community/api/qa-hooks";
import type { CommunityContext } from "../../../community/api/http";
import { communityDeps } from "../../../community/deps";
import { t as communityText } from "../../../community/i18n";
import { contentInfo } from "../../../community/qa/service";
import { heldBadges } from "../../../community/trust/badges";
import { parseReason } from "../../../community/trust/requests";
import { settingsOf } from "../../../community/trust/settings";
import type { CommunityMember, CommunityTargetType } from "../../../community/types";
import type { App } from "../../../data/types";
import { count, day, dayTime, fact, field, joined, section } from "../build";
import type { Collection, Content, PageQuery, Runs, Section, Status } from "../types";

/** 315 A Community app's own community (235): what waits for a look, the reports, the members and the settings, as Dashboard › Community has them. */

const has = (app: App) => (app.appType as string) === "community";
/** The community's IDs are never numbers. */
const isId = (id: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);

/** The app's own community: the tenant is the app's ID, so no other's is ever read. */
type Tenant = Pick<CommunityContext, "deps" | "store" | "now">;
async function tenantOf(c: Content): Promise<Tenant> {
  const deps = await communityDeps({ ip: c.owner.deps.ip, now: c.now, tenant: c.app.id });
  return { deps, store: deps.store, now: c.now };
}

interface Reported {
  authorId: string | null;
  title: string | null;
  text: string | null;
  images: (string | null)[];
  links: (string | null | undefined)[];
}

/** What was held or reported, in full: its words, photos and links. A private conversation is never opened here. */
async function contentOf(at: Tenant, kind: CommunityTargetType, id: string): Promise<Reported | null> {
  const { social } = at.store.qa;
  const { connect, engage } = at.store;
  const made = (authorId: string | null, title: string | null, text: string | null, images: Reported["images"] = [], links: Reported["links"] = []): Reported => ({ authorId, title, text, images, links });
  const media = async (ids: readonly string[]) => {
    const files = await social.getMedia(ids);
    return { images: files.map((m) => (m.kind === "image" ? m.url : m.posterUrl)), videos: files.filter((m) => m.kind !== "image").map((m) => m.url) };
  };
  switch (kind) {
    case "question":
    case "answer":
    case "tutorial":
    case "reply":
    case "comment": {
      const x = await withQaFor(at, () => contentInfo(kind === "comment" ? "reply" : kind, id));
      const cover = kind === "tutorial" ? ((await at.store.qa.getTutorial(id))?.coverUrl ?? null) : null;
      return x ? made(x.memberId, x.title, x.text, [cover]) : null;
    }
    case "post": {
      const x = await social.getPost(id);
      if (!x || x.tenant !== at.deps.tenant) return null;
      const m = await media(x.mediaIds);
      return made(x.authorId, null, x.body, m.images, [...m.videos, x.link?.url]);
    }
    case "post_comment":
    case "showcase_comment": {
      const x = await social.getComment(id);
      return x && x.tenant === at.deps.tenant ? made(x.authorId, null, x.body) : null;
    }
    case "story": {
      const x = await social.getStory(id);
      if (!x || x.tenant !== at.deps.tenant) return null;
      const m = await media([x.mediaId]);
      return made(x.authorId, null, null, m.images, m.videos);
    }
    case "showcase": {
      const x = await social.getShowcase(id);
      if (!x || x.tenant !== at.deps.tenant) return null;
      const m = await media(x.mediaIds);
      return made(x.authorId, x.title, x.description, m.images, [...m.videos, x.webUrl, x.appStoreUrl, x.playStoreUrl]);
    }
    case "group": {
      const x = await connect.getGroup(id);
      return x ? made(x.ownerId, x.name, x.description, [x.coverUrl]) : null;
    }
    case "job": {
      const x = await connect.getJob(id);
      return x ? made(x.posterId, x.title, [x.description, x.location, x.budget, x.skills.join(", ")].filter(Boolean).join("\n\n")) : null;
    }
    case "pro_review": {
      const x = await connect.getReview(id);
      return x ? made(x.authorId, `${x.rating}/5`, x.text) : null;
    }
    case "conversation": {
      const x = await connect.getConversation(id);
      return x ? made(x.createdBy, x.title, null) : null;
    }
    case "event": {
      const x = await engage.getEvent(id);
      return x ? made(x.createdBy, x.title, [x.body, x.location].filter(Boolean).join("\n\n"), [x.coverUrl], [x.joinUrl, x.replayUrl]) : null;
    }
    case "event_comment": {
      const x = await engage.getEventComment(id);
      return x ? made(x.memberId, null, x.body) : null;
    }
    case "challenge_submission": {
      const x = await engage.getSubmission(id);
      return x ? made(x.memberId, null, x.note, [], [x.url]) : null;
    }
    case "member": {
      const x = await at.store.base.getMember(id);
      return x ? made(x.id, x.displayName, x.bio, [x.avatarUrl], x.links.map((l) => l.url)) : null;
    }
  }
}

const kindName = (c: Content, kind: string) => c.tk(`phoneStay.kind_${kind}`);
const nameOf = (m: CommunityMember | null | undefined) => (m && m.status !== "deleted" ? m.displayName : "—");
const memberFacts = (c: Content, m: CommunityMember | null, title: string): Section => ({
  title,
  facts: m && m.status !== "deleted" ? [fact(c.k("Name"), m.displayName), fact(c.t("phoneStay.username"), `@${m.username}`), fact(c.t("common.status"), statusOf(c, m).label), fact(c.t("phoneStay.joined"), day(c, m.createdAt))] : [],
});
const statusOf = (c: Content, m: CommunityMember): Status => (m.status === "suspended" ? { label: c.t("appCommunity.suspended"), tone: "bad" } : { label: c.t("appCommunity.active"), tone: "good" });

/** Every open one, oldest first: the store gives them 50 at a time. */
async function every<T>(read: (offset: number) => Promise<{ items: T[]; next: number | null }>): Promise<T[]> {
  const all: T[] = [];
  for (let at: number | null = 0; at !== null && all.length < 1000; ) {
    const page: { items: T[]; next: number | null } = await read(at);
    all.push(...page.items);
    at = page.next;
  }
  return all;
}
const byId = (list: readonly CommunityMember[]) => new Map(list.map((m) => [m.id, m]));

const CAUSES = ["first_posts", "spam_filter", "reports"] as const;

const moderation: Collection = {
  id: "community-moderation",
  icon: "fact_check",
  group: "requests",
  permission: "settings",
  has,
  label: (c) => c.t("appCommunity.moderation"),
  empty: (c) => `${c.t("appCommunity.nothingWaiting")}. ${c.t("appCommunity.nothingWaitingText")}`,
  filters: (c) => CAUSES.map((value) => ({ value, label: c.t(`appCommunity.cause_${value}`) })),
  list: async (c) => {
    const at = await tenantOf(c);
    const items = await every((offset) => at.store.trust.listModeration({ status: "open", offset, limit: 50 }));
    const people = byId(await at.store.base.getMembers([...new Set(items.flatMap((m) => (m.authorId ? [m.authorId] : [])))]));
    return Promise.all(
      items.map(async (m) => {
        const [x, reports] = await Promise.all([contentOf(at, m.targetType, m.targetId), at.store.trust.countOpenReports(m.targetType, m.targetId)]);
        const author = m.authorId ? people.get(m.authorId) : null;
        return {
          id: m.id,
          title: nameOf(author),
          subtitle: x?.text || x?.title,
          image: x?.images[0] ?? author?.avatarUrl ?? null,
          status: { label: c.t(`appCommunity.cause_${m.cause}`), tone: "warn" as const },
          meta: [kindName(c, m.targetType), reports > 0 && c.t("appCommunity.reportsCount", { count: reports }), dayTime(c, m.createdAt)],
          waiting: true,
          filters: [m.cause],
          words: [x?.title, author?.username],
        };
      }),
    );
  },
  detail: async (c, id) => {
    const at = await tenantOf(c);
    const m = isId(id) ? await at.store.trust.getModeration(id) : null;
    if (!m) return null;
    const [x, author, reports] = await Promise.all([contentOf(at, m.targetType, m.targetId), m.authorId ? at.store.base.getMember(m.authorId) : null, at.store.trust.openReportsOn(m.targetType, m.targetId)]);
    const people = byId(await at.store.base.getMembers(reports.map((r) => r.reporterId)));
    const note = field.long("note", c.t("appCommunity.note"), { max: 1000 });
    return {
      title: x?.title || kindName(c, m.targetType),
      subtitle: joined(c, [nameOf(author), dayTime(c, m.createdAt)]),
      images: x?.images,
      status: m.status === "open" ? { label: c.t(`appCommunity.cause_${m.cause}`), tone: "warn" } : { label: c.t(m.status === "approved" ? "phoneStay.approved" : "phoneStay.removed"), tone: m.status === "approved" ? "good" : "neutral" },
      sections: [
        { title: kindName(c, m.targetType), text: x ? x.text : c.t("phoneStay.contentGone"), facts: (x?.links ?? []).map((url) => fact(c.t("phoneStay.link"), url, "link")) },
        {
          title: c.t("phoneStay.why"),
          facts: [
            fact(c.t("phoneStay.why"), c.t(`appCommunity.cause_${m.cause}`)),
            // What it was held for is the filter's own code while it waits; a moderator's note once decided.
            m.status !== "open" && fact(c.t("appCommunity.note"), m.note),
            fact(c.t("phoneStay.decidedOn"), dayTime(c, m.handledAt)),
          ],
        },
        memberFacts(c, author, c.t("phoneStay.author")),
        { title: c.t("appCommunity.reports"), lines: reports.map((r) => ({ title: c.t(`phoneStay.reason_${r.reason}`), detail: joined(c, [r.note, nameOf(people.get(r.reporterId)), dayTime(c, r.createdAt)]) })) },
      ],
      actions:
        m.status === "open"
          ? [
              { id: "approve", label: c.t("appCommunity.approve"), tone: "primary", fields: [note] },
              { id: "remove", label: c.t("appCommunity.remove"), tone: "danger", confirm: c.t("phoneStay.removeContentConfirm"), fields: [note] },
            ]
          : [],
    };
  },
  acts: {
    approve: { action: decideModerationAction, data: (_c, _id, _v, data) => data.set("decision", "approve") },
    remove: { action: decideModerationAction, data: (_c, _id, _v, data) => data.set("decision", "remove") },
  },
};

const reports: Collection = {
  id: "community-reports",
  icon: "flag",
  group: "requests",
  permission: "settings",
  has,
  label: (c) => c.t("appCommunity.reports"),
  empty: (c) => c.t("appCommunity.noReports"),
  list: async (c) => {
    const at = await tenantOf(c);
    const items = await every((offset) => at.store.trust.listReports({ status: "open", offset, limit: 50 }));
    const people = byId(await at.store.base.getMembers([...new Set(items.map((r) => r.reporterId))]));
    return Promise.all(
      items.map(async (r) => {
        const x = await contentOf(at, r.targetType, r.targetId);
        return {
          id: r.id,
          title: joined(c, [kindName(c, r.targetType), c.t(`phoneStay.reason_${r.reason}`)]),
          subtitle: x?.text || x?.title,
          image: x?.images[0] ?? null,
          meta: [c.t("appCommunity.reportedBy", { name: nameOf(people.get(r.reporterId)) }), r.note, dayTime(c, r.createdAt)],
          waiting: true,
          words: [x?.title],
        };
      }),
    );
  },
  detail: async (c, id) => {
    const at = await tenantOf(c);
    const r = isId(id) ? await at.store.trust.getReport(id) : null;
    if (!r) return null;
    const [x, reporter] = await Promise.all([contentOf(at, r.targetType, r.targetId), at.store.base.getMember(r.reporterId)]);
    const author = x?.authorId ? await at.store.base.getMember(x.authorId) : null;
    return {
      title: joined(c, [kindName(c, r.targetType), c.t(`phoneStay.reason_${r.reason}`)]),
      subtitle: c.t("appCommunity.reportedBy", { name: nameOf(reporter) }),
      images: x?.images,
      status: r.status === "open" ? { label: c.t("appCommunity.open"), tone: "warn" } : { label: c.t("appCommunity.done"), tone: "neutral" },
      sections: [
        {
          title: c.t("phoneStay.why"),
          facts: [fact(c.t("appCommunity.reason"), c.t(`phoneStay.reason_${r.reason}`)), fact(c.t("phoneStay.when"), dayTime(c, r.createdAt)), fact(c.t("phoneStay.decidedOn"), dayTime(c, r.handledAt))],
          text: r.note,
        },
        { title: kindName(c, r.targetType), text: x ? [x.title, x.text].filter(Boolean).join("\n\n") : c.t("phoneStay.contentGone"), facts: (x?.links ?? []).map((url) => fact(c.t("phoneStay.link"), url, "link")) },
        memberFacts(c, author, c.t("phoneStay.author")),
        memberFacts(c, reporter, c.t("phoneStay.reporter")),
      ],
      actions:
        r.status === "open"
          ? [
              { id: "remove", label: c.t("appCommunity.remove"), tone: "danger", confirm: c.t("phoneStay.removeContentConfirm") },
              { id: "dismiss", label: c.t("appCommunity.dismiss") },
            ]
          : [],
    };
  },
  acts: {
    remove: { action: decideReportAction, data: (_c, _id, _v, data) => data.set("status", "actioned") },
    dismiss: { action: decideReportAction, data: (_c, _id, _v, data) => data.set("status", "dismissed") },
  },
};

const memberRow = (c: Content, m: CommunityMember) => ({
  id: m.id,
  title: m.displayName,
  subtitle: joined(c, [`@${m.username}`, m.headline]),
  image: m.avatarUrl,
  status: statusOf(c, m),
  meta: [c.t("phoneStay.points", { count: m.points }), day(c, m.createdAt)],
});

/** The suspended ones: the store's search has the active members only, so they are found by the log of who was suspended. */
async function suspended(at: Tenant): Promise<CommunityMember[]> {
  const log = await every((offset) => at.store.trust.listAudit({ action: "member.suspend", offset, limit: 50 }));
  const members = await at.store.base.getMembers([...new Set(log.flatMap((e) => (e.memberId ? [e.memberId] : [])))]);
  return members.filter((m) => m.status === "suspended");
}

/** The engine refuses a change without a reason, which the dashboard's page only says didn't work: here its own message, by the box. */
const withReason: Runs = async (data) => {
  const reason = parseReason({ reason: data.get("reason") });
  return reason.ok ? memberStatusAction(data) : { errors: { reason: reason.error } };
};

const members: Collection = {
  id: "community-members",
  icon: "group",
  group: "content",
  permission: "settings",
  has,
  label: (c) => c.t("appCommunity.members"),
  empty: (c) => `${c.t("appCommunity.noMembers")}. ${c.t("appCommunity.noMembersText")}`,
  filters: (c) => [{ value: "suspended", label: c.t("appCommunity.suspended") }],
  searches: true,
  pages: async (c, q: PageQuery) => {
    const at = await tenantOf(c);
    const from = (q.page - 1) * q.perPage;
    if (q.filter === "suspended") {
      const word = q.search?.toLowerCase().replace(/^@/, "") ?? "";
      const all = (await suspended(at)).filter((m) => !word || m.username.includes(word) || m.displayName.toLowerCase().includes(word));
      return { total: all.length, rows: all.slice(from, from + q.perPage).map((m) => memberRow(c, m)) };
    }
    // The store says only whether there are more: enough for the next page.
    const found = await at.store.base.searchMembers(q.search ?? "", from, q.perPage);
    return { total: from + Math.min(found.length, q.perPage + 1), rows: found.slice(0, q.perPage).map((m) => memberRow(c, m)) };
  },
  detail: async (c, id) => {
    const at = await tenantOf(c);
    const m = isId(id) ? await at.store.base.getMember(id) : null;
    if (!m || m.status === "deleted") return null;
    const { base, trust } = at.store;
    const [badges, log, followers, following] = await Promise.all([trust.listMemberBadges(m.id), trust.listAudit({ memberId: m.id, offset: 0, limit: 50 }), base.countFollowers(m.id), base.countFollowing(m.id)]);
    const reason = field.long("reason", c.t("appCommunity.reason"), { required: true, max: 1000 });
    return {
      title: m.displayName,
      subtitle: joined(c, [`@${m.username}`, m.headline]),
      images: [m.avatarUrl],
      status: statusOf(c, m),
      sections: [
        { title: c.t("phoneStay.about"), text: m.bio, facts: [fact(c.t("phoneStay.skills"), m.skills.join(", ")), ...m.links.map((l) => fact(l.label || c.t("phoneStay.link"), l.url, "link"))] },
        {
          title: c.t("phoneStay.activity"),
          facts: [
            fact(c.t("phoneStay.pointsLabel"), count(c, m.points)),
            fact(c.t("phoneStay.approvedPosts"), count(c, m.approvedPosts)),
            fact(c.t("phoneStay.followers"), count(c, followers)),
            fact(c.t("phoneStay.following"), count(c, following)),
            fact(c.t("phoneStay.joined"), day(c, m.createdAt)),
            fact(c.t("phoneStay.lastActive"), dayTime(c, m.lastActiveAt)),
          ],
        },
        { title: c.t("phoneStay.badges"), lines: heldBadges(badges, c.now).map((b) => ({ title: communityText(c.lang, `badge.${b.badge}`), detail: day(c, b.grantedAt) })) },
        {
          title: c.t("phoneStay.suspensions"),
          lines: log.items
            .filter((e) => e.action === "member.suspend" || e.action === "member.restore")
            .map((e) => ({ title: c.t(e.action === "member.suspend" ? "appCommunity.suspended" : "phoneStay.restored"), detail: joined(c, [e.reason, dayTime(c, e.createdAt)]) })),
        },
      ],
      actions: [
        m.status === "suspended"
          ? { id: "restore", label: c.t("appCommunity.restore"), tone: "primary", fields: [reason] }
          : { id: "suspend", label: c.t("appCommunity.suspend"), tone: "danger", confirm: c.t("phoneStay.suspendConfirm", { name: m.displayName }), fields: [reason] },
      ],
    };
  },
  acts: {
    suspend: { action: withReason, data: (_c, _id, _v, data) => data.set("status", "suspended") },
    restore: { action: withReason, data: (_c, _id, _v, data) => data.set("status", "active") },
  },
};

const settings: Collection = {
  id: "community-settings",
  icon: "settings",
  group: "settings",
  permission: "settings",
  has,
  single: true,
  label: (c) => c.t("appCommunity.settings"),
  form: async (c) => {
    const s = settingsOf(await (await tenantOf(c)).store.trust.getSettingsDoc());
    const spam = s.spam_filter;
    return {
      values: {
        groups_create_policy: s.groups_create_policy,
        spam_enabled: spam.enabled ? "on" : "",
        blocked_words: spam.blocked_words.join("\n"),
        blocked_domains: spam.blocked_domains.join("\n"),
        max_links: String(spam.max_links),
        hide_after_reports: String(spam.hide_after_reports),
      },
      fields: [
        field.select("groups_create_policy", c.t("appCommunity.groupsPolicy"), [
          { value: "everyone", label: c.t("appCommunity.groupsEveryone") },
          { value: "badge_holders", label: c.t("appCommunity.groupsBadge") },
          { value: "chosen", label: c.t("appCommunity.groupsChosen") },
        ]),
        ...section(c.t("appCommunity.cause_spam_filter"), [
          field.switch("spam_enabled", c.t("appCommunity.spamOn")),
          field.long("blocked_words", c.t("appCommunity.blockedWords")),
          field.long("blocked_domains", c.t("appCommunity.blockedDomains")),
          field.whole("max_links", c.t("appCommunity.maxLinks")),
          field.whole("hide_after_reports", c.t("appCommunity.hideAfter")),
        ]),
      ],
    };
  },
  save: {
    action: settingsAction,
    // The dashboard's box says "1" when it is ticked.
    data: (_c, sent, _id, data) => (sent.values.spam_enabled === "on" ? data.set("spam_enabled", "1") : data.delete("spam_enabled")),
  },
};

export const COMMUNITY: Collection[] = [moderation, reports, members, settings];
