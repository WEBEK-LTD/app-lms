import type { AdminArea } from "../types";
import { account, accountSays } from "./platform-account";
import { mailboxes, mailboxSays } from "./platform-mailboxes";
import { switches, switchSays } from "./platform-switches";
import { team, teamSays } from "./platform-team";

/** 326 The admin's Platform pages: switches, the team, its mailboxes and the person's own account. */
export const platformArea: AdminArea = {
  collections: [switches, team, mailboxes, account],
  says: [...switchSays, ...teamSays, ...mailboxSays, ...accountSays],
  pages: { switches: "switches", team: "team", mailboxes: "mailboxes", account: "account" },
};
