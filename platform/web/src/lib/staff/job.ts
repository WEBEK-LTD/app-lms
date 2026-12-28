import { adminRoleOf } from "../admin/team";
import type { MailDeps } from "./mail/boxes";
import { KEEP_DAYS, runMailboxes } from "./mail/sync";
import { pushNewMail, runStaffNews, type StaffPushDeps } from "./push";

/** 301 The minute's work for the team: its mailboxes and what happened on Yallapp, side by side. Neither fails the other, or waits for it: a slow mail server never holds the news back. */
export async function runStaffMinute(mail: MailDeps, push: () => Promise<StaffPushDeps>, budgetMs: number) {
  const report: { mailboxes: Awaited<ReturnType<typeof runMailboxes>> | null; news: { sent: number } | null } = { mailboxes: null, news: null };
  const said = (part: string) => (error: unknown) => void console.error(part, error instanceof Error ? error.message : String(error));
  await Promise.all([
    (async () => {
      report.mailboxes = await runMailboxes(mail, { budgetMs, push: async (fresh) => pushNewMail(await push(), fresh) });
    })().catch(said("[mailboxes]")),
    (async () => {
      report.news = await runStaffNews(await push());
    })().catch(said("[staff-news]")),
  ]);
  return report;
}

/** Once a day: phones whose session ended, email older than what we keep, and personal mailboxes of people who left the team. */
export async function runStaffDaily({ staff, store, now }: StaffPushDeps): Promise<{ devices: number; emails: number; mailboxes: number }> {
  let mailboxes = 0;
  for (const m of await staff.listMailboxes()) {
    if (!m.ownerUserId) continue;
    const user = await store.getUserById(m.ownerUserId);
    if (!user || !(await adminRoleOf(store, user))) mailboxes += Number(await staff.deleteMailbox(m.id));
  }
  const before = new Date(now.getTime() - KEEP_DAYS * 86_400_000);
  let emails = 0;
  for (let i = 0; i < 20; i++) {
    const n = await staff.purgeMail(before, 500);
    emails += n;
    if (n < 500) break;
  }
  return { devices: await staff.purgeDevices(now), emails, mailboxes };
}
