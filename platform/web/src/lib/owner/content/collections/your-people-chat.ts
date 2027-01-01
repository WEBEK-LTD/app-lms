import { closeSchoolConversationAction, deleteSchoolMessageAction, saveChatSettingsAction, writeToTeachersAction } from "@/app/actions/chat";
import type { DashKey } from "@/i18n/dashboard";
import { zoneOf } from "../../../analytics/zone";
import { chatAvailable, chatSessionKind, chatSettingsOf, planHasChat } from "../../../chat/access";
import { dashboardChatDeps } from "../../../chat/dashboard";
import { ownerMessageViews, type OwnerMessageView } from "../../../chat/owner";
import type { App, ChatConversation } from "../../../data/types";
import { adminMayRead, adminSchoolConversations, departmentsOf, schoolWorld, sharedStudents } from "../../../school/messages";
import { dayTime, fact, field, joined, saves } from "../build";
import type { Collection, Content, Line } from "../types";
import { note, on, planOf, state } from "./your-people-kit";

/** 326 What the phone's own Chat doesn't have (Dashboard › Chat): its switches while it is off, and in a school writing to the teachers and staff, and the teachers' conversations with families. */

const settings: Collection = {
  id: "chat-settings",
  icon: "forum",
  group: "people",
  permission: "settings",
  modern: true,
  single: true,
  has: (app) => chatSessionKind(app) !== null,
  shown: async (c) => planHasChat(await planOf(c)),
  label: (c) => c.t("chat.settings"),
  head: async (c) => [note(c.t("chat.settingsIntro"))],
  form: async (c) => {
    const s = chatSettingsOf(c.app);
    return {
      values: { enabled: on(s.enabled), courseGroups: on(s.courseGroups) },
      fields: [field.switch("enabled", c.t("chat.enabled"), { hint: c.t("chat.enabledHint") }), ...(c.app.appType === "lms" ? [field.switch("courseGroups", c.t("chat.courseGroups"), { hint: c.t("chat.courseGroupsHint") })] : [])],
    };
  },
  save: { action: saves(saveChatSettingsAction) },
};

const isSchool = (app: App) => app.connector?.kind === "school";
const has = async (c: Content) => chatAvailable(c.app, await planOf(c));
const ATTACHMENT: Record<"image" | "video" | "audio" | "file", DashKey> = { image: "chat.photo", video: "chat.video", audio: "chat.voice", file: "chat.file" };
const when = (c: Content, at: Date | string) => dayTime(c, at, zoneOf(c.app, c.owner.client));

/** The school's people who work there, as the administration may write to them. */
async function workers(c: Content) {
  const all = (await c.store.listSchoolPeople(c.app.id)).filter((p) => p.active && (p.role === "teacher" || p.role === "staff"));
  return { all, teachers: all.filter((p) => p.role === "teacher"), staff: all.filter((p) => p.role === "staff") };
}

/** A conversation the administration may see: all of them when the school's settings let it, else one with a reported message. */
async function conversationOf(c: Content, id: string | null): Promise<ChatConversation | null> {
  if (!id || !/^[0-9a-f-]{36}$/.test(id) || !(await has(c))) return null;
  const conversation = await c.store.getChatConversation(c.app.id, id);
  return conversation?.kind === "school" && (await adminMayRead(c.store, c.app, conversation)) ? conversation : null;
}

/** The most messages read of a conversation. */
const KEPT = 2000;
async function messagesOf(c: Content, conversation: ChatConversation, limit: number): Promise<OwnerMessageView[]> {
  const deps = dashboardChatDeps(c.store, c.app, await planOf(c), c.now);
  return ownerMessageViews({ ...deps, storage: c.owner.deps.media }, c.app, await c.store.listChatMessages(conversation.id, { limit }));
}
const saying = (c: Content, m: OwnerMessageView) => (m.deleted ? c.t("chat.deleted") : joined(c, [m.attachment && `${c.t(ATTACHMENT[m.attachment.kind])}: ${m.attachment.name}`, m.text]));
const reported = (c: Content) => state(c.t("chat.reported"), "warn");

const conversations: Collection = {
  id: "school-chats",
  icon: "forum",
  group: "people",
  permission: "chat",
  modern: true,
  has: isSchool,
  shown: has,
  label: (c) => c.t("chat.schoolConversations"),
  empty: (c) => c.t("chat.schoolNone"),
  head: async (c) => [note(c.t((await schoolWorld(c.store, c.app)).messages.adminReads ? "chat.schoolReads" : "chat.schoolPrivate"))],
  tools: async (c) => {
    const { all, teachers, staff } = await workers(c);
    if (!all.length || !(await has(c))) return [];
    return [
      {
        id: "write",
        label: c.t("chat.writeTeachers"),
        tone: "primary",
        confirm: c.t("chat.writeTeachersIntro"),
        fields: [
          field.select(
            "to",
            c.t("chat.writeTo"),
            [
              { value: "all", label: c.t("chat.allTeachers", { count: teachers.length }) },
              ...(staff.length ? [{ value: "staff", label: c.t("chat.allStaff", { count: staff.length }) }] : []),
              ...(staff.length && teachers.length ? [{ value: "everyone", label: c.t("chat.everyone", { count: all.length }) }] : []),
              ...departmentsOf(all).map((d) => ({ value: `department:${d}`, label: c.t("chat.department", { name: d }) })),
              ...all.map((p) => ({ value: `teacher:${p.id}`, label: p.role === "staff" ? c.t("chat.staffName", { name: p.name }) : p.name })),
            ],
            { required: true },
          ),
          field.long("text", c.t("chat.message"), { required: true, max: 4000 }),
        ],
        values: { to: "all" },
      },
    ];
  },
  filters: (c) => [
    { value: "reported", label: c.t("chat.reported") },
    { value: "closed", label: c.t("chat.closed") },
  ],
  list: async (c) => {
    if (!(await has(c))) return [];
    const { items } = await adminSchoolConversations(c.store, c.app);
    return items.map((x) => ({
      id: x.conversation.id,
      title: `${x.teacher?.name ?? "—"} · ${x.other?.name ?? "—"}`,
      subtitle: x.other?.role === "student" ? c.t("chat.student") : c.t("chat.parentOf", { names: x.students.join(", ") || "—" }),
      status: x.reported ? reported(c) : x.conversation.closedAt ? state(c.t("chat.closed"), "neutral") : null,
      meta: [when(c, x.conversation.lastMessageAt ?? x.conversation.createdAt), x.reported && x.conversation.closedAt && c.t("chat.closed")],
      filters: [...(x.reported ? ["reported"] : []), ...(x.conversation.closedAt ? ["closed"] : [])],
    }));
  },
  detail: async (c, id) => {
    const conversation = await conversationOf(c, id);
    if (!conversation) return null;
    const world = await schoolWorld(c.store, c.app);
    const teacher = world.dir.people.get(conversation.schoolTeacherId ?? 0) ?? null;
    const other = world.dir.people.get(conversation.schoolPersonId ?? 0) ?? null;
    const students = teacher && other ? sharedStudents(world, teacher, other).map((s) => s.name) : [];
    const messages = await messagesOf(c, conversation, 51);
    return {
      title: `${teacher?.name ?? "—"} · ${other?.name ?? "—"}`,
      subtitle: other?.role === "student" ? c.t("chat.teacherAndStudent") : c.t("chat.teacherAndParent", { names: students.join(", ") || "—" }),
      status: conversation.closedAt ? state(c.t("chat.closed"), "neutral") : null,
      sections: [
        note(c.t(world.messages.adminReads ? "chat.schoolReads" : "chat.schoolReportedOnly")),
        {
          title: c.t("chat.messages"),
          text: messages.length ? null : c.t("chat.noMessages"),
          // The newest at the end, as they were written; a touch opens one to read whole, or delete.
          lines: messages
            .slice(0, 50)
            .reverse()
            .map((m): Line => ({ title: joined(c, [m.sender.name, when(c, m.created_at)]), detail: saying(c, m), status: m.reported ? reported(c) : null, to: { collection: "school-chat-messages", item: m.id, parent: id } })),
        },
        { title: c.t("chat.thisConversation"), text: c.t(conversation.closedAt ? "chat.closedText" : "chat.closeText"), actions: [conversation.closedAt ? { id: "reopen", label: c.t("chat.reopen") } : { id: "close", label: c.t("chat.close"), tone: "danger", confirm: c.t("chat.closeText") }] },
      ],
      children: messages.length > 50 ? [{ collection: "school-chat-messages", label: c.t("chat.older") }] : [],
    };
  },
  acts: {
    write: { action: saves(writeToTeachersAction) },
    close: { action: closeSchoolConversationAction, data: (_c, id, _v, data) => closing(id, "1", data) },
    reopen: { action: closeSchoolConversationAction, data: (_c, id, _v, data) => closing(id, "0", data) },
  },
};
const closing = (id: string, closed: string, data: FormData) => {
  data.set("conversation", id);
  data.set("closed", closed);
};

const messages: Collection = {
  id: "school-chat-messages",
  icon: "chat",
  group: "people",
  permission: "chat",
  modern: true,
  parent: "school-chats",
  has: isSchool,
  label: (c) => c.t("chat.messages"),
  empty: (c) => c.t("chat.noMessages"),
  list: async (c) => {
    const conversation = await conversationOf(c, c.parent);
    return conversation ? (await messagesOf(c, conversation, KEPT)).map((m) => ({ id: m.id, title: m.sender.name, subtitle: saying(c, m), meta: [when(c, m.created_at)], status: m.reported ? reported(c) : null })) : [];
  },
  detail: async (c, id) => {
    const conversation = await conversationOf(c, c.parent);
    const m = conversation ? (await messagesOf(c, conversation, KEPT)).find((x) => x.id === id) : null;
    if (!m) return null;
    return {
      title: m.sender.name,
      subtitle: when(c, m.created_at),
      status: m.reported ? reported(c) : null,
      sections: [
        { title: null, text: m.deleted ? c.t("chat.deleted") : m.text, facts: [m.attachment && !m.deleted ? { ...fact(c.t(ATTACHMENT[m.attachment.kind]), m.attachment.url, "link")! } : null] },
      ],
      canDelete: !m.deleted,
      deleteText: c.t("chat.deleteConfirm"),
    };
  },
  remove: {
    action: deleteSchoolMessageAction,
    data: (c, id, data) => {
      data.set("conversation", c.parent ?? "");
      data.set("message", id);
    },
  },
};

export const CHAT: readonly Collection[] = [settings, conversations, messages];
