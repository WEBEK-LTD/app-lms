import "server-only";
import { knownTranslator } from "@/i18n/dashboard";
import { formatDate } from "@/components/ui";
import type { DataStore } from "../data/store";
import { sendTemplate } from "../email/send";
import { teamMail } from "../watch/env";
import type { FileRequestDeps } from "./file-requests";
import { dashboardLink } from "./notify";

/** 316 What a file request's rules need from here: the emails, the words and the links. */
export function fileRequestDeps(store: DataStore, now: Date): FileRequestDeps {
  return {
    store,
    now,
    teamMail,
    mail: async (key, to, values, lang) => {
      await sendTemplate(key, to, values, { lang });
    },
    buildsUrl: (appId) => dashboardLink(appId, "builds"),
    known: knownTranslator,
    // The emails write it in the reader's language (lib/email/send.ts).
    day: (date) => formatDate(date),
  };
}
