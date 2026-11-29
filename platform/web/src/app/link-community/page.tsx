import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { confirmCommunityLinkAction } from "@/app/actions/community-link";
import { sendEmailConfirmationAction } from "@/app/actions/email-confirm";
import { AuthShell } from "@/components/auth-shell";
import { btn } from "@/components/ui";
import { getCurrentUser, getManagedAccount } from "@/lib/auth/session";
import type { User } from "@/lib/data/types";
import { APP_RETURN_URL, pendingLink } from "@/lib/community/base/linking";
import { pendingYallappSignin } from "@/lib/community/base/yallapp-signin";
import { communitySiteUrl } from "@/lib/community/deps";
import { isCommunityLanguage, isRtl, t } from "@/lib/community/i18n";
import { getCommunityStore } from "@/lib/community/store/server";
import type { CommunityLanguage } from "@/lib/community/types";

export const metadata: Metadata = { title: "Link to Yallapp Community", robots: { index: false } };

/**
 * 231 yallapp.com.tr/link-community?state=…&return=web|app: a Yallapp
 * Community member links their Yallapp account (lib/community/base/linking.ts).
 * Signed in to Yallapp, they confirm "Link my account"; signed out, they
 * sign in first and come back here. In the member's language.
 */
export default async function LinkCommunityPage({ searchParams }: PageProps<"/link-community">) {
  const params = await searchParams;
  const one = (key: string) => (typeof params[key] === "string" ? (params[key] as string) : "");
  const back = one("return") === "app" ? "app" : "web";
  const done = one("done");
  const error = one("error");

  // 231 "Continue with Yallapp": the person lets the community sign them in with this account.
  if (one("mode") === "signin") {
    const request = one("request");
    const user = await getCurrentUser();
    if (!user && !error) redirect(`/api/community-link/sign-in?mode=signin&request=${encodeURIComponent(request)}`);
    const lang: CommunityLanguage = isCommunityLanguage(user?.language) ? (user!.language as CommunityLanguage) : "en";
    const pending = error || !user ? { ok: false as const } : await pendingYallappSignin(await getCommunityStore(), request, new Date());
    const managed = user ? await getManagedAccount() : null;
    if (!pending.ok || !user) {
      return (
        <Card lang={lang} title={t(lang, "signin.yallapp.title")}>
          <p className="m-0 text-base leading-relaxed text-ink-4" role="alert">
            {t(lang, "signin.yallapp.expired")}
          </p>
          <a href={communitySiteUrl()} className={`${btn.secondary} h-[50px]`}>
            {t(lang, "link.back")}
          </a>
        </Card>
      );
    }
    return (
      <Card lang={lang} title={t(lang, "signin.yallapp.title")}>
        <p className="m-0 text-base leading-relaxed text-ink-4">{t(lang, "signin.yallapp.body")}</p>
        <Who lang={lang} user={user} managed={managed} fields={{ mode: "signin", request }} />
        {managed ? null : user.emailVerifiedAt ? null : one("sent") ? (
          <p className="m-0 text-sm font-semibold" role="status">{t(lang, "signin.yallapp.sent")}</p>
        ) : (
          <form action={sendEmailConfirmationAction} className="flex flex-col gap-2">
            <p className="m-0 text-sm text-ink-4">{t(lang, "signin.yallapp.unconfirmed")}</p>
            <input type="hidden" name="back" value={`/link-community?mode=signin&request=${encodeURIComponent(request)}`} />
            <button type="submit" className={`${btn.secondary} h-[44px] w-full cursor-pointer`}>{t(lang, "signin.yallapp.sendConfirm")}</button>
          </form>
        )}
        {/* A plain post (api/community-link/signin): its 303 takes the browser to the app's or the site's address itself. */}
        <form action="/api/community-link/signin" method="post" className="flex flex-col gap-3">
          {/* Working in a client's account: only Cancel (Continue would sign the community in as the team member's own account). */}
          <input type="hidden" name="request" value={request} />
          {managed ? null : (
            <button type="submit" name="decision" value="continue" className={`${btn.primary} h-[50px] w-full cursor-pointer`}>
              {t(lang, "signin.yallapp.continue")}
            </button>
          )}
          <button type="submit" name="decision" value="cancel" className={`${btn.secondary} h-[50px] w-full cursor-pointer`}>
            {t(lang, "signin.yallapp.cancel")}
          </button>
        </form>
      </Card>
    );
  }

  if (done || error) {
    const lang: CommunityLanguage = isCommunityLanguage(one("lang")) ? (one("lang") as CommunityLanguage) : "en";
    const returnUrl = back === "app" ? APP_RETURN_URL : done ? `${communitySiteUrl()}/u/${encodeURIComponent(done)}` : communitySiteUrl();
    return (
      <Card lang={lang} title={t(lang, "link.confirm.title")}>
        <p className="m-0 text-base leading-relaxed text-ink-4" role={error ? "alert" : "status"}>
          {done ? t(lang, "link.done") : t(lang, error === "already_linked" ? "error.already_linked" : "error.link_expired")}
        </p>
        <a href={returnUrl} className={`${btn.primary} h-[50px]`}>
          {t(lang, "link.back")}
        </a>
      </Card>
    );
  }

  const state = one("state");
  const user = await getCurrentUser();
  if (!user) redirect(`/api/community-link/sign-in?state=${encodeURIComponent(state)}&return=${back}`);
  const pending = await pendingLink(await getCommunityStore(), state, new Date());
  if (!pending.ok) {
    return (
      <Card lang="en" title={t("en", "link.confirm.title")}>
        <p className="m-0 text-base leading-relaxed text-ink-4" role="alert">
          {t("en", "error.link_expired")}
        </p>
        <a href={communitySiteUrl()} className={`${btn.secondary} h-[50px]`}>
          {t("en", "link.back")}
        </a>
      </Card>
    );
  }
  const { member } = pending;
  const lang = member.language;
  const managed = await getManagedAccount();
  return (
    <Card lang={lang} title={t(lang, "link.confirm.title")}>
      <p className="m-0 text-base leading-relaxed text-ink-4">{t(lang, "link.confirm.body", { name: member.displayName, username: member.username })}</p>
      <p className="m-0 text-sm font-semibold">{t(lang, "link.confirm.warning")}</p>
      <Who lang={lang} user={user} managed={managed} fields={{ state, return: back }} />
      {managed ? null : (
        <form action={confirmCommunityLinkAction} className="flex flex-col gap-3">
          <input type="hidden" name="state" value={state} />
          <input type="hidden" name="return" value={back} />
          <button type="submit" className={`${btn.primary} h-[50px] w-full cursor-pointer`}>
            {t(lang, "link.confirm.button")}
          </button>
        </form>
      )}
    </Card>
  );
}

/**
 * The Yallapp account this browser is signed in to, its email first, so
 * the wrong one isn't confirmed by mistake; "Not you? Use another account"
 * (signs out, signs in, back to this request). Our team member working in a
 * client's account from the admin is told both accounts, and can stop.
 */
function Who({ lang, user, managed, fields }: { lang: CommunityLanguage; user: User; managed: { owner: User } | null; fields: Record<string, string> }) {
  const hidden = Object.entries(fields).map(([name, value]) => <input key={name} type="hidden" name={name} value={value} />);
  return (
    <>
      <div className="flex flex-col gap-1 rounded-[14px] border border-line px-4 py-3" data-testid="link-account">
        <p className="m-0 text-xs font-semibold uppercase tracking-wide text-ink-4">{t(lang, "link.account")}</p>
        <p className="m-0 break-all text-lg font-extrabold" dir="ltr">{user.email}</p>
        <p className="m-0 text-sm text-ink-4">{t(lang, "link.signedInAs", { name: user.name, email: user.email })}</p>
      </div>
      {managed ? (
        <div className="flex flex-col gap-3" role="alert" data-testid="link-managing">
          <p className="m-0 text-sm font-semibold">{t(lang, "link.managing", { name: managed.owner.name, email: managed.owner.email, admin: user.email })}</p>
          <form action="/api/community-link/account" method="post">
            {hidden}
            <button type="submit" name="decision" value="stop" className={`${btn.primary} h-[50px] w-full cursor-pointer`}>
              {t(lang, "link.stopManaging")}
            </button>
          </form>
        </div>
      ) : null}
      <form action="/api/community-link/account" method="post">
        {hidden}
        <button type="submit" name="decision" value="switch" className="cursor-pointer border-0 bg-transparent p-0 text-sm font-semibold underline">
          {t(lang, "link.notYou")}
        </button>
      </form>
    </>
  );
}

function Card({ lang, title, children }: { lang: CommunityLanguage; title: string; children: React.ReactNode }) {
  return (
    <AuthShell footer={false} lang={lang}>
      <main lang={lang} dir={isRtl(lang) ? "rtl" : "ltr"} className="flex flex-1 items-center justify-center px-4 pt-6 pb-14 sm:px-6">
        <section className="flex w-full max-w-[520px] flex-col gap-5 rounded-[20px] border border-line bg-white px-5 py-10 sm:px-9">
          <h1 className="m-0 text-[26px] font-extrabold tracking-[-0.5px]">{title}</h1>
          {children}
        </section>
      </main>
    </AuthShell>
  );
}
