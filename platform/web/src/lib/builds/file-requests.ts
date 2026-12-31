import { appLabel } from "../app/label";
import { newId } from "../crypto/tokens";
import type { DataStore } from "../data/store";
import type { App, ArtifactKind, BuildVariant, Client, FileRequest, FileRequestKind, User } from "../data/types";
import { trialHolds } from "../billing/trial";
import { closeAlerts, raiseAlert, type TeamMail } from "../watch/alerts";
import type { Lang } from "@/i18n/config";

/**
 * 316 Two files of an app leave Yallapp only on a request our team approves:
 * the Android upload key and the iPhone app's file (.ipa). With them an app
 * can be updated without Yallapp, so they aren't rows to download on Builds &
 * downloads: the client asks there, Admin › File requests answers (the team
 * is alerted once per request), and an approved file can be downloaded for
 * FILE_OPEN_DAYS. The rule is kept where the files are handed out
 * (`openFileRequest`): the dashboard's download route and the Business app's
 * list of a build's files.
 */

/** An approved file can be downloaded for this many days; after them it's asked for again. */
export const FILE_OPEN_DAYS = 7;
/** An answer stays on the client's page this long (an approval: until it closes). */
export const ANSWER_SHOWN_DAYS = 30;
export const NOTE_MAX = 500;
const DAY = 86_400_000;

export const FILE_REQUEST_ALERT = "file_request:";

/** Whether a file is handed out only on an approved request. */
export function onRequest(kind: string): kind is FileRequestKind {
  return kind === "keystore" || kind === "ipa";
}

/** The approval that opens this file of the app now; null: it has to be asked for. */
export function openFileRequest(
  requests: readonly FileRequest[],
  file: { app: Pick<App, "id" | "clientId">; kind: FileRequestKind; variant: BuildVariant | undefined },
  now: Date,
): FileRequest | null {
  return (
    requests.find(
      (r) =>
        r.status === "approved" &&
        r.openUntil !== null &&
        r.openUntil > now &&
        r.appId === file.app.id &&
        // An app moved to another account doesn't take its old owner's approval along.
        r.clientId === file.app.clientId &&
        r.kind === file.kind &&
        r.variant === (file.variant ?? "app"),
    ) ?? null
  );
}

/** Whether a build's file may be handed to the app's own people now (our team isn't asked). */
export async function mayHaveFile(store: DataStore, app: Pick<App, "id" | "clientId">, file: { kind: string; variant?: BuildVariant }, now: Date): Promise<{ ok: boolean; request: FileRequest | null }> {
  if (!onRequest(file.kind)) return { ok: true, request: null };
  const request = openFileRequest(await store.listAppFileRequests(app.id, 50), { app, kind: file.kind, variant: file.variant }, now);
  return { ok: request !== null, request };
}

/** What the client's page shows of each file's latest request: waiting, open until a day, or answered lately; newest first. */
export function shownRequests(requests: readonly FileRequest[], app: Pick<App, "clientId">, now: Date): FileRequest[] {
  const seen = new Set<string>();
  return [...requests]
    .sort((a, b) => b.askedAt.getTime() - a.askedAt.getTime())
    .filter((r) => {
      const file = `${r.variant}:${r.kind}`;
      if (r.clientId !== app.clientId || seen.has(file)) return false;
      seen.add(file);
      if (r.status === "pending") return true;
      if (r.status === "approved") return r.openUntil !== null && r.openUntil > now;
      return r.answeredAt !== null && now.getTime() - r.answeredAt.getTime() < ANSWER_SHOWN_DAYS * DAY;
    });
}

export const FILE_REQUEST_MESSAGES = {
  choose: "Choose the file you need.",
  missing: "This file isn't made yet. Start a build first.",
  note: "Keep it under 500 characters.",
  waiting: "You've already asked for this file. Our team will answer you by email.",
  open: "This file is already open for you: download it below.",
  answered: "This request was already answered.",
  held: "This file opens with your plan's first payment, after the free trial.",
} as const;

export interface FileRequestDeps {
  store: DataStore;
  now: Date;
  /** Emails the team about the request's alert (lib/watch/env.ts). */
  teamMail: TeamMail | null;
  /** Emails the person who asked our answer, in their language. */
  mail: (key: "file_request_approved" | "file_request_rejected", to: string, values: Record<string, string>, lang: Lang) => Promise<void>;
  /** The app's Builds & downloads page. */
  buildsUrl: (appId: string) => string;
  /** The dashboard's own words in a language (a file's name), and a day as the emails write it. */
  known: (lang: Lang) => (english: string) => string;
  day: (date: Date) => string;
}

export type AskResult = { ok: true; request: FileRequest } | { ok: false; field?: "file" | "note"; message: string };

/** The client asks for a file: one waiting request per file; our team is alerted once. */
export async function askForFile(
  deps: FileRequestDeps,
  asker: { client: Client; app: App; person: Pick<User, "email" | "name">; lang: Lang },
  input: { kind: string; variant: BuildVariant; note: string },
): Promise<AskResult> {
  const { store, now } = deps;
  const { kind, variant } = input;
  if (!onRequest(kind)) return { ok: false, field: "file", message: FILE_REQUEST_MESSAGES.choose };
  const note = input.note.trim();
  if (note.length > NOTE_MAX) return { ok: false, field: "note", message: FILE_REQUEST_MESSAGES.note };
  // 320 Neither is handed out during the app's free trial, whatever our team would answer.
  if (await trialHolds(store, asker.app)) return { ok: false, field: "file", message: FILE_REQUEST_MESSAGES.held };
  const builds = await store.listBuildsByApp(asker.app.id, 50, variant);
  if (!builds.some((b) => b.status === "ready" && b.artifacts.some((a) => a.kind === kind))) return { ok: false, field: "file", message: FILE_REQUEST_MESSAGES.missing };
  const earlier = await store.listAppFileRequests(asker.app.id, 50);
  if (openFileRequest(earlier, { app: asker.app, kind, variant }, now)) return { ok: false, field: "file", message: FILE_REQUEST_MESSAGES.open };
  // The app moved to this account while its old owner's request waited: that one closes, or this one couldn't be sent.
  for (const old of earlier.filter((r) => r.status === "pending" && r.clientId !== asker.app.clientId && r.kind === kind && r.variant === variant)) {
    await store.answerFileRequest(old.id, { status: "rejected", answeredAt: now, answeredBy: null, answer: null, openUntil: null });
    await closeAlerts(store, [`${FILE_REQUEST_ALERT}${old.id}`], now);
  }
  const request: FileRequest = {
    id: newId(),
    clientId: asker.client.id,
    appId: asker.app.id,
    variant,
    kind,
    status: "pending",
    note: note || null,
    askedBy: asker.person.email,
    askedName: asker.person.name,
    lang: asker.lang,
    askedAt: now,
    answeredAt: null,
    answeredBy: null,
    answer: null,
    openUntil: null,
    downloadedAt: null,
    downloads: 0,
  };
  if (!(await store.createFileRequest(request))) return { ok: false, field: "file", message: FILE_REQUEST_MESSAGES.waiting };
  await raiseAlert(
    store,
    {
      kind: "file_request",
      key: `${FILE_REQUEST_ALERT}${request.id}`,
      title: `${appLabel(asker.app)} asks for a file: ${requestedFileName(request)}`,
      detail: `${request.askedName} (${request.askedBy}) asks for a copy.${note ? ` They say: ${note}` : ""} Approve or reject it in Admin › File requests: they can't download it until you do.`,
      link: "/admin/file-requests",
    },
    now,
    deps.teamMail,
  );
  return { ok: true, request };
}

const APP_OF: Record<BuildVariant, string> = { app: "", courier: " (couriers' or drivers' app)", vendor: " (vendors' app)", staff: " (staff app)" };

/** A requested file as the team reads it: "Android upload key", "iOS build (.ipa) (staff app)". */
export function requestedFileName(request: Pick<FileRequest, "kind" | "variant">): string {
  return `${FILE_NAME[request.kind]}${APP_OF[request.variant]}`;
}

/** The file's name in the dashboard and the emails (a catalog's `known` text). */
export const FILE_NAME: Record<FileRequestKind, string> = { keystore: "Android upload key", ipa: "iOS build (.ipa)" };

/** Our team's answer: an approval opens the file for FILE_OPEN_DAYS; the person who asked is emailed either way. */
export async function answerFileRequest(
  deps: FileRequestDeps,
  input: { id: string; approve: boolean; by: string; answer: string },
): Promise<{ ok: true; request: FileRequest } | { ok: false; message: string }> {
  const { store, now } = deps;
  const found = await store.getFileRequest(input.id);
  const answer = input.answer.trim().slice(0, NOTE_MAX) || null;
  const change = {
    status: input.approve ? ("approved" as const) : ("rejected" as const),
    answeredAt: now,
    answeredBy: input.by,
    answer,
    openUntil: input.approve ? new Date(now.getTime() + FILE_OPEN_DAYS * DAY) : null,
  };
  if (!found || !(await store.answerFileRequest(found.id, change))) return { ok: false, message: FILE_REQUEST_MESSAGES.answered };
  const request: FileRequest = { ...found, ...change };
  await closeAlerts(store, [`${FILE_REQUEST_ALERT}${request.id}`], now);
  const app = await store.getAppById(request.appId);
  const lang: Lang = request.lang === "ar" || request.lang === "tr" ? request.lang : "en";
  try {
    await deps.mail(
      input.approve ? "file_request_approved" : "file_request_rejected",
      request.askedBy,
      {
        name: request.askedName,
        app_name: appLabel(app),
        file: deps.known(lang)(FILE_NAME[request.kind]),
        open_until: request.openUntil ? deps.day(request.openUntil) : "",
        answer_line: answer ? `${answer}\n\n` : "",
        builds_url: deps.buildsUrl(request.appId),
      },
      lang,
    );
  } catch (error) {
    console.error("[file-requests] the answer to", request.id, "wasn't emailed:", error instanceof Error ? error.message : error);
  }
  return { ok: true, request };
}

/** A build's files its own people may have now; the others are asked for on Builds & downloads. */
export function filesWithoutAsking<T extends { kind: ArtifactKind }>(files: readonly T[], requests: readonly FileRequest[], app: Pick<App, "id" | "clientId">, variant: BuildVariant | undefined, now: Date): T[] {
  return files.filter(({ kind }) => !onRequest(kind) || openFileRequest(requests, { app, kind, variant }, now) !== null);
}
