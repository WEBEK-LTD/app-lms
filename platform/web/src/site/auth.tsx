import type { Metadata } from "next";
import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { ForgotPasswordForm, ResetPasswordForm, SignInForm, SignUpForm, TwoStepForm } from "@/app/(auth)/forms";
import { ClearSignedIn } from "@/components/account-link";
import { AuthShell } from "@/components/auth-shell";
import { Icon } from "@/components/icon";
import { LanguageList } from "@/components/language-switcher";
import { languageLabels } from "@/components/site-chrome";
import { btn } from "@/components/ui";
import { getCurrentUser, homeFor, pendingTwoStep } from "@/lib/auth/session";
import { checkResetToken } from "@/lib/auth/reset";
import { getStore } from "@/lib/data";
import { brandOfRequest } from "@/lib/agencies/address";
import type { ClientBrand } from "@/lib/agencies/brand";
import { brandHead } from "@/lib/agencies/head";
import { agencyAddressDomain } from "@/lib/env";
import { trustedForwardedHost } from "@/lib/forwarded-host";
import { NO_INDEX } from "@/lib/seo";
import { siteTrial, trialText } from "@/lib/site-trial";
import { languageAlternates, localePath } from "@/i18n/paths";
import { messagesFor, type Lang } from "@/i18n";

/**
 * 32 Sign-in and account pages, 55 in any language. They stay out of search
 * engines; their language versions are still named for each other. After
 * signing in, people go to their dashboard as before.
 */
export function authMetadata(lang: Lang, page: "signIn" | "signUp" | "forgot" | "reset" | "code", path: string): Metadata {
  const m = messagesFor(lang).auth;
  const title = { signIn: m.titleSignIn, signUp: m.titleSignUp, forgot: m.titleForgot, reset: m.titleReset, code: m.titleCode }[page];
  return { title, robots: page === "reset" || page === "code" ? { index: false } : NO_INDEX, alternates: { canonical: localePath(lang, path), languages: languageAlternates(path) } };
}

/** 92.9 The agency's brand at its address (through our proxy); null on our own hosts. */
async function addressBrand(): Promise<ClientBrand | null> {
  // The request first (these pages are per request); the database only for a host our proxy names.
  const requested = await headers();
  if (!trustedForwardedHost(requested)) return null;
  return brandOfRequest(await getStore(), requested, agencyAddressDomain()).catch(() => null);
}

/** 92.9 authMetadata, with the agency's name on the tab at its address, 92.14 its icon, and nothing of our website: no description, link preview or address of ours. */
export async function brandedAuthMetadata(lang: Lang, page: "signIn" | "forgot" | "reset" | "code", path: string): Promise<Metadata> {
  const metadata = authMetadata(lang, page, path);
  const brand = await addressBrand();
  return brand ? { ...metadata, ...brandHead({ brand }), alternates: null, title: { absolute: `${String(metadata.title)} · ${brand.name}` } } : metadata;
}

function Back({ lang, href, label }: { lang: Lang; href: string; label: string }) {
  return (
    <Link href={localePath(lang, href)} className="flex items-center gap-1.5 text-[15px] font-semibold text-ink-3 no-underline hover:text-midnight">
      <Icon name="arrow_back" size={20} />
      {label}
    </Link>
  );
}

export async function SignInPage({ lang }: { lang: Lang }) {
  const user = await getCurrentUser();
  if (user) redirect(await homeFor(user));
  const m = messagesFor(lang).auth;
  const brand = await addressBrand();
  return (
    <AuthShell lang={lang} languages brand={brand} aside={brand ? undefined : <Back lang={lang} href="/" label={m.backHome} />}>
      {/* 62 Nobody is signed in here: a "signed in" cookie left by a session that ended goes. */}
      <ClearSignedIn />
      <main className="flex flex-1 items-center justify-center px-4 pt-8 pb-14 sm:px-6">
        <SignInForm lang={lang} m={m} signUp={!brand} />
      </main>
    </AuthShell>
  );
}

export async function SignUpPage({ lang }: { lang: Lang }) {
  const user = await getCurrentUser();
  if (user) redirect(await homeFor(user));
  const m = messagesFor(lang).auth;
  const trial = await siteTrial();
  const steps = [
    { title: m.next1Title, text: m.next1Text },
    { title: m.next2Title, text: m.next2Text },
    // 320 The step with the payment says the free trial, while there is one.
    { title: m.next3Title, text: trial ? `${m.next3Text} ${trialText(lang, trial, "signUp")}` : m.next3Text },
  ];
  return (
    // 292.11 With the small footer too: who runs Yallapp, where the account is made. An agency's address never serves this page (host-pages.ts).
    <AuthShell
      lang={lang}
      aside={
        <span className="flex flex-wrap items-center gap-x-6 gap-y-2 text-[15px] text-muted">
          <Back lang={lang} href="/" label={m.backHome} />
          <LanguageList lang={lang} labels={languageLabels(lang)} />
          <span>
            {m.haveAccount}{" "}
            <Link href={localePath(lang, "/sign-in")} className="font-bold">
              {m.signIn}
            </Link>
          </span>
        </span>
      }
    >
      <main className="mx-auto flex w-full max-w-[1060px] flex-1 flex-wrap items-stretch gap-6 px-4 pt-6 pb-14 sm:px-6">
        <SignUpForm lang={lang} m={m} />
        <aside aria-labelledby="h-next" className="on-dark flex flex-[2_1_300px] flex-col gap-6 rounded-[20px] bg-midnight px-5 py-8 text-night-text sm:px-8 sm:py-9">
          <h2 id="h-next" className="m-0 text-[22px] font-extrabold text-ivory">
            {m.nextTitle}
          </h2>
          <ol className="m-0 flex list-none flex-col gap-[22px] p-0">
            {steps.map((step, index) => (
              <li key={step.title} className="flex gap-3.5">
                <span
                  className={`flex h-8 w-8 flex-none items-center justify-center rounded-full font-extrabold ${index === 0 ? "bg-ember text-midnight" : "bg-night-2 text-ivory"}`}
                >
                  {index + 1}
                </span>
                <div className="flex flex-col gap-1">
                  <span className="text-base font-bold text-ivory">{step.title}</span>
                  <span className="text-sm leading-normal">{step.text}</span>
                </div>
              </li>
            ))}
          </ol>
        </aside>
      </main>
    </AuthShell>
  );
}

/**
 * 70 After a right password, for someone with two-step sign-in: the code
 * from their authenticator app (or a recovery code). Without a sign-in
 * waiting on this browser (none, or older than 10 minutes), back to signing in.
 */
export async function TwoStepPage({ lang }: { lang: Lang }) {
  const user = await getCurrentUser();
  if (user) redirect(await homeFor(user));
  const pending = await pendingTwoStep();
  const m = messagesFor(lang).auth;
  return (
    <AuthShell lang={lang} languages brand={await addressBrand()} aside={<Back lang={lang} href="/sign-in" label={m.backSignIn} />}>
      <main className="flex flex-1 items-center justify-center px-4 pt-8 pb-14 sm:px-6">
        {pending ? (
          <TwoStepForm lang={lang} m={m} />
        ) : (
          <section className="flex w-full max-w-[440px] flex-col gap-5 rounded-[20px] border border-line bg-white px-5 py-8 sm:px-8 sm:py-9">
            <h1 className="m-0 text-[28px] font-extrabold tracking-[-0.5px]">{m.codeExpiredTitle}</h1>
            <p className="m-0 text-[15px] leading-relaxed text-ink-4">{m.codeExpiredText}</p>
            <Link href={localePath(lang, "/sign-in")} className={`${btn.primary} h-[50px]`}>
              {m.signIn}
            </Link>
          </section>
        )}
      </main>
    </AuthShell>
  );
}

export async function ForgotPasswordPage({ lang }: { lang: Lang }) {
  const m = messagesFor(lang).auth;
  return (
    <AuthShell lang={lang} languages brand={await addressBrand()} aside={<Back lang={lang} href="/sign-in" label={m.backSignIn} />}>
      <main className="flex flex-1 items-center justify-center px-4 pt-8 pb-14 sm:px-6">
        <ForgotPasswordForm lang={lang} m={m} />
      </main>
    </AuthShell>
  );
}

export async function ResetPasswordPage({ lang, token }: { lang: Lang; token: string | string[] | undefined }) {
  const value = typeof token === "string" ? token : "";
  const check = value ? await checkResetToken(await getStore(), value, new Date()) : { ok: false as const, reason: "invalid" as const };
  const m = messagesFor(lang).auth;
  return (
    <AuthShell lang={lang} languages brand={await addressBrand()}>
      <main className="flex flex-1 items-center justify-center px-4 pt-8 pb-14 sm:px-6">
        {check.ok ? (
          <ResetPasswordForm token={value} lang={lang} m={m} />
        ) : (
          <section className="flex w-full max-w-[440px] flex-col gap-5 rounded-[20px] border border-line bg-white px-5 py-8 sm:px-8 sm:py-9">
            <h1 className="m-0 text-[28px] font-extrabold tracking-[-0.5px]">{check.reason === "expired" ? m.expiredTitle : m.invalidTitle}</h1>
            <p className="m-0 text-[15px] leading-relaxed text-ink-4">{m.linkText}</p>
            <Link href={localePath(lang, "/forgot-password")} className={`${btn.primary} h-[50px]`}>
              {m.newLink}
            </Link>
          </section>
        )}
      </main>
    </AuthShell>
  );
}
