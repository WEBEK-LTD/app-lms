import type { AdminArea } from "../types";
import { ANNOUNCEMENT_SAYS, announcements } from "./messages-announcements";
import { EMAIL_SAYS, emails } from "./messages-emails";

/** 326 Admin › Emails and Admin › Announcements. */
export const messagesArea: AdminArea = {
  collections: [emails, announcements],
  says: [...EMAIL_SAYS, ...ANNOUNCEMENT_SAYS],
  pages: { emails: "emails", "emails/[key]": "emails", announcements: "announcements", "announcements/new": "announcements", "announcements/[id]": "announcements" },
};
