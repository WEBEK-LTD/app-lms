import type { Metadata } from "next";
import localFont from "next/font/local";
import { cookies, headers } from "next/headers";
import type { ReactNode } from "react";
import { AuthShell } from "@/components/auth-shell";
import { ContractText } from "@/components/contract-text";
import { Icon } from "@/components/icon";
import { btn } from "@/components/ui";
import { requestIp } from "@/lib/auth/session";
import { contractTime } from "@/lib/contracts/pdf";
import { markOpened, maskEmail, PROOF_COOKIE, provenCode, signingView } from "@/lib/contracts/service";
import { getStore } from "@/lib/data";
import { dashboardTextFor } from "@/lib/dashboard-lang";
import type { Lang } from "@/i18n/config";
import { CodeStep, SignStep, type SignWords } from "./sign-panel";

export const metadata: Metadata = { title: "Contract", robots: { index: false, follow: false }, referrer: "no-referrer" };

// 252 The typed signature's handwriting: Caveat for Latin and Turkish, Aref Ruqaa for Arabic (both OFL, src/app/fonts/signature).
const caveat = localFont({ src: "../../../fonts/signature/caveat-latin.woff2", weight: "400 700", display: "swap", adjustFontFallback: false });
const ruqaa = localFont({ src: "../../../fonts/signature/aref-ruqaa-arabic.woff2", weight: "400", display: "swap", adjustFontFallback: false });

/**
 * 252 yallapp.com.tr/contracts/sign/<token>: the link emailed to the
 * client. It shows the version's words in the contract's language and
 * both parties; to sign, the signer confirms the email with a 6-digit code,
 * enters their name and title, ticks "I have read and agree" and signs
 * (typed, drawn, or drawn by touch). A link of a version replaced or
 * cancelled says so; a signed one offers its PDF. No account is needed.
 */
export default async function SignContractPage({ params, searchParams }: PageProps<"/contracts/sign/[token]">) {
  const { token } = await params;
  const query = await searchParams;
  const store = await getStore();
  const view = await signingView(store, token);
  if (!view) {
    const { t, lang, dir } = dashboardTextFor("en");
    return (
      <Shell lang={lang} dir={dir}>
        <h1 className="m-0 text-[26px] font-extrabold">{t("contracts.pageTitle")}</h1>
        <p role="alert" className="m-0 text-base font-semibold">
          {t("contracts.linkBad")}
        </p>
      </Shell>
    );
  }
  const { contract, version } = view;
  const { t, lang, dir } = dashboardTextFor(contract.lang);
  const now = new Date();
  const ip = await requestIp();
  await markOpened({ store, now }, view, { ip, userAgent: ((await headers()).get("user-agent") ?? "").slice(0, 512) });
  const proven = view.state === "sign" ? await provenCode({ store, now }, view, (await cookies()).get(PROOF_COOKIE)?.value) : null;
  const masked = maskEmail(contract.recipientEmail);
  const y = version.parties.yallapp;
  const words: SignWords = {
    nameLabel: t("contracts.nameLabel"),
    titleLabel: t("contracts.titleLabel"),
    agree: t("contracts.agree", { company: version.parties.client.company }),
    signHow: t("contracts.signHow"),
    typed: t("contracts.typed"),
    drawn: t("contracts.drawn"),
    touch: t("contracts.touch"),
    typedHint: t("contracts.typedHint"),
    typedLabel: t("contracts.typedLabel"),
    drawHint: t("contracts.drawHint"),
    touchHint: t("contracts.touchHint"),
    clear: t("contracts.clear"),
    submit: t("contracts.submit"),
    signing: t("contracts.signing"),
    missingSignature: t("contracts.missingSignature"),
    sendCode: t("contracts.sendCode"),
    sendAgain: t("contracts.sendAgain"),
    codeLabel: t("contracts.codeLabel"),
    checkCode: t("contracts.checkCode"),
  };
  return (
    <Shell lang={lang} dir={dir} wide>
      <header className="flex flex-col gap-1.5">
        <p className="m-0 text-sm font-semibold text-muted">{t("contracts.pageTitle")}</p>
        <h1 className="m-0 text-[28px] leading-tight font-extrabold">{version.title}</h1>
        <p className="m-0 text-sm text-muted">
          {t("contracts.number", { number: contract.number })} · {t("contracts.versionOf", { version: version.version })}
          {version.sentAt ? ` · ${t("contracts.sentOn", { date: contractTime(version.sentAt) })}` : ""}
        </p>
      </header>

      {view.state === "replaced" ? <Callout tone="warn">{t("contracts.replaced")}</Callout> : null}
      {view.state === "cancelled" ? <Callout tone="warn">{t("contracts.cancelled")}</Callout> : null}
      {view.state === "signed" && view.signature ? (
        <div role="status" className="flex flex-col gap-3 rounded-2xl border border-line bg-white p-5">
          <p className="m-0 flex items-center gap-2 text-lg font-extrabold">
            <Icon name="verified" size={22} className="text-success" />
            {query.signed ? t("contracts.signedDone") : t("contracts.alreadySigned")}
          </p>
          <p className="m-0 text-[15px]">{t("contracts.signedOn", { date: contractTime(view.signature.signedAt), name: view.signature.signerName })}</p>
          {query.signed ? <p className="m-0 text-[15px] text-muted">{t("contracts.signedDoneText", { email: masked })}</p> : null}
          <a href={`/contracts/sign/${token}/pdf`} className={`${btn.primary} h-11 w-fit`}>
            <Icon name="download" size={19} />
            {t("contracts.download")}
          </a>
        </div>
      ) : null}

      <section aria-labelledby="h-parties" className="flex flex-col gap-3 rounded-2xl border border-line bg-white p-5">
        <h2 id="h-parties" className="m-0 text-[17px] font-bold">
          {t("contracts.parties")}
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <Party label={t("contracts.yallappSide")} name={y.name || "Yallapp"} lines={[y.registration && `${t("contracts.registration")}: ${y.registration}`, y.address && `${t("contracts.address")}: ${y.address}`, y.email && `${t("contracts.email")}: ${y.email}`]} />
          <Party label={t("contracts.clientSide")} name={version.parties.client.company} lines={[`${t("contracts.email")}: ${masked}`]} />
        </div>
      </section>

      <section aria-label={version.title} className="rounded-2xl border border-line bg-white p-5 sm:p-7">
        <ContractText body={version.body} lang={contract.lang} />
      </section>

      {view.state === "sign" ? (
        <section id="sign" aria-labelledby="h-sign" className="flex scroll-mt-6 flex-col gap-5 rounded-2xl border border-line bg-white p-5 sm:p-7">
          <h2 id="h-sign" className="m-0 text-[19px] font-bold">
            {t("contracts.stepCode")}
          </h2>
          {proven ? (
            <p className="m-0 flex items-center gap-2 text-[15px] font-semibold text-success">
              <Icon name="check_circle" size={20} />
              {t("contracts.emailConfirmed", { email: masked })}
            </p>
          ) : (
            <>
              <p className="m-0 text-[15px]">{t("contracts.stepCodeText", { email: masked })}</p>
              <CodeStep token={token} words={words} />
            </>
          )}
          {proven ? (
            <>
              <h2 className="m-0 text-[19px] font-bold">{t("contracts.stepSign")}</h2>
              <SignStep token={token} hash={version.contentHash} lang={contract.lang as Lang} words={words} fontFamily={`${caveat.style.fontFamily}, ${ruqaa.style.fontFamily}, cursive`} />
            </>
          ) : null}
        </section>
      ) : null}
    </Shell>
  );
}

function Party({ label, name, lines }: { label: string; name: string; lines: (string | false | null | undefined)[] }) {
  return (
    <div className="flex min-w-0 flex-col gap-0.5">
      <span className="text-[13px] font-semibold text-muted">{label}</span>
      <span className="text-[16px] font-bold break-words">{name}</span>
      {lines.filter(Boolean).map((line) => (
        <span key={line as string} className="text-sm break-words">
          {line}
        </span>
      ))}
    </div>
  );
}

function Callout({ tone, children }: { tone: "warn"; children: ReactNode }) {
  return (
    <p role="status" className={`m-0 rounded-xl px-4 py-3 text-[15px] font-semibold ${tone === "warn" ? "bg-warn-bg text-warn" : ""}`}>
      {children}
    </p>
  );
}

function Shell({ lang, dir, wide = false, children }: { lang: Lang; dir: string; wide?: boolean; children: ReactNode }) {
  return (
    <AuthShell footer={false} lang={lang}>
      <main lang={lang} dir={dir} className="flex flex-1 justify-center px-4 pt-6 pb-14 sm:px-6">
        <div className={`flex w-full flex-col gap-5 ${wide ? "max-w-[820px]" : "max-w-[520px]"}`}>{children}</div>
      </main>
    </AuthShell>
  );
}
