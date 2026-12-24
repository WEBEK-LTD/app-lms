import type { Metadata } from "next";
import Link from "next/link";
import { cache } from "react";
import { AuthShell } from "@/components/auth-shell";
import { DashboardI18n, DocumentLang } from "@/components/dashboard-i18n";
import { btn } from "@/components/ui";
import { messagesFor, type Lang } from "@/i18n";
import type { DashKey } from "@/i18n/dashboard";
import { localePath } from "@/i18n/paths";
import { clientBrand } from "@/lib/agencies/brand";
import { getStore } from "@/lib/data";
import { browserWords, dashboardLang, dashboardTextFor, pageTitle } from "@/lib/dashboard-lang";
import { businessName, invitationForToken } from "@/lib/team/service";
import { JoinForm } from "./form";

/**
 * The invitation a link is for, and the words of its page: in its language,
 * 92.14 under the name of the business's agency when it is white-labelled
 * (whoever opens the link may have no account, or one of another business).
 * Read once for the tab's title and the page.
 */
const invited = cache(async (token: string) => {
  const store = await getStore();
  const check = await invitationForToken(store, token, new Date());
  const lang: Lang = check.ok && ["en", "ar", "tr"].includes(check.invitation.lang) ? (check.invitation.lang as Lang) : await dashboardLang();
  const brand = check.ok ? await clientBrand(store, check.client) : null;
  return { check, brand, text: dashboardTextFor(lang, brand) };
});

const tokenIn = ({ token }: Awaited<PageProps<"/team/join">["searchParams"]>) => (typeof token === "string" ? token : "");

export async function generateMetadata({ searchParams }: PageProps<"/team/join">): Promise<Metadata> {
  const { text } = await invited(tokenIn(await searchParams));
  return { title: pageTitle(text.t("team.join.metaTitle"), text), robots: { index: false } };
}

/**
 * 60 The page an invitation's email opens (`/team/join?token=…`), in the
 * invitation's language: who invited whom to which business and as what,
 * then joining with a new password, or with the password of the Yallapp
 * account the email already has. Expired, used and unknown links say so.
 */
export default async function JoinTeamPage({ searchParams }: PageProps<"/team/join">) {
  const token = tokenIn(await searchParams);
  const { check, brand, text } = await invited(token);
  const { t, lang, dir } = text;
  const site = messagesFor(lang).auth;

  let body: React.ReactNode;
  if (!check.ok) {
    body = (
      <>
        <h1 className="m-0 text-[28px] font-extrabold tracking-[-0.5px]">{t("team.join.metaTitle")}</h1>
        <p className="m-0 text-base leading-relaxed text-ink-4" role="status">
          {t(`team.join.${check.reason}` as DashKey)}
        </p>
        <Link href={localePath(lang, "/sign-in")} className={`${btn.primary} h-[50px]`}>
          {t("team.join.signIn")}
        </Link>
      </>
    );
  } else {
    const { invitation, owner, apps, existing } = check;
    const inviter = (await (await getStore()).getUserById(invitation.invitedBy))?.name ?? owner.name;
    const business = businessName(owner, invitation.appIds ? apps.filter((a) => invitation.appIds!.includes(a.id)) : apps);
    const hasPassword = Boolean(existing?.passwordHash);
    // 60 An account without a password sets it by email first: the link never sets one.
    const needsPassword = Boolean(existing && !existing.passwordHash);
    body = needsPassword ? (
      <>
        <div className="flex flex-col gap-2">
          <h1 className="m-0 text-[28px] font-extrabold tracking-[-0.5px] break-words">{t("team.join.title", { business })}</h1>
          <p className="m-0 text-base leading-relaxed text-ink-4">{t("team.join.invited", { inviter, role: t(`team.roles.${invitation.role}` as DashKey) })}</p>
        </div>
        <div className="flex flex-col gap-1.5">
          <h2 className="m-0 text-lg font-bold">{t("team.join.noPasswordTitle")}</h2>
          <p className="m-0 text-sm text-ink-4" role="status">{t("team.join.noPasswordText", { email: invitation.email })}</p>
        </div>
        <Link href={localePath(lang, "/forgot-password")} className={`${btn.primary} h-[50px]`}>
          {t("team.join.forgot")}
        </Link>
      </>
    ) : (
      <>
        <div className="flex flex-col gap-2">
          <h1 className="m-0 text-[28px] font-extrabold tracking-[-0.5px] break-words">{t("team.join.title", { business })}</h1>
          <p className="m-0 text-base leading-relaxed text-ink-4">{t("team.join.invited", { inviter, role: t(`team.roles.${invitation.role}` as DashKey) })}</p>
          <p className="m-0 text-sm text-muted">{t(`team.roleText.${invitation.role}` as DashKey)}</p>
        </div>
        <div className="flex flex-col gap-1.5">
          <h2 className="m-0 text-lg font-bold">{hasPassword ? t("team.join.existingTitle") : t("team.join.newTitle")}</h2>
          <p className="m-0 text-sm text-ink-4">{hasPassword ? t("team.join.existingText", { email: invitation.email }) : t("team.join.newText", { email: invitation.email })}</p>
        </div>
        <JoinForm
          token={token}
          existing={hasPassword}
          words={{
            yourName: t("team.join.yourName"),
            password: t("team.join.password"),
            confirm: t("team.join.confirm"),
            submit: t("team.join.submit"),
            show: site.showPassword,
            hide: site.hidePassword,
            pending: t("common.saving"),
            forgot: (
              <Link href={localePath(lang, "/forgot-password")} className="text-sm font-semibold">
                {t("team.join.forgot")}
              </Link>
            ),
          }}
        />
      </>
    );
  }
  return (
    <DashboardI18n {...browserWords(text)}>
      <DocumentLang lang={lang} />
      <AuthShell footer={false} lang={lang} brand={brand}>
        <main lang={lang} dir={dir} className="flex flex-1 items-center justify-center px-4 pt-6 pb-14 sm:px-6">
          <section className="flex w-full max-w-[520px] flex-col gap-5 rounded-[20px] border border-line bg-white px-5 py-10 sm:px-9">{body}</section>
        </main>
      </AuthShell>
    </DashboardI18n>
  );
}
