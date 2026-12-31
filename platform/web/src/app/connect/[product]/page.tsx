import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { approveConnectAction } from "@/app/actions/yalla-connect";
import { AuthShell } from "@/components/auth-shell";
import { btn } from "@/components/ui";
import type { ClientBrand } from "@/lib/agencies/brand";
import { currentBrand } from "@/lib/agencies/current";
import { getClientContext, getCurrentUser } from "@/lib/auth/session";
import { getStore } from "@/lib/data";
import { dashboardText, pageHead } from "@/lib/dashboard-lang";
import type { Lang } from "@/i18n/config";
import { accountYalla } from "@/lib/yalla/access";
import { connectPath, parseConnectRequest } from "@/lib/yalla/connect";

export async function generateMetadata(): Promise<Metadata> {
  return { ...pageHead("Connect", await dashboardText()), robots: { index: false } };
}

const PRODUCT_NAME = { yalla_lms: "Yalla LMS", yalla_exams: "Yalla Exams" } as const;

/**
 * 251 yallapp.com.tr/connect/yalla-lms (and /connect/yalla-exams)?site=…&
 * return=…&state=…: "Connect with my Yallapp account" from the plugin. The
 * account's owner sees the site asking and connects it; signed out, they
 * sign in (or sign up) first and come back here. A team member is told only
 * the owner can; an account without the product is sent to buy it. The
 * code is never on this page: the plugin claims it with the grant.
 */
export default async function ConnectPage({ params, searchParams }: PageProps<"/connect/[product]">) {
  const { product } = await params;
  const query = await searchParams;
  const one = (key: string) => (typeof query[key] === "string" ? (query[key] as string) : undefined);
  const request = parseConnectRequest(product, { site: one("site"), return: one("return"), state: one("state") });
  const text = await dashboardText();
  const { t, lang, dir } = text;
  if (!request) return <Card lang={lang} dir={dir} title={t("yalla.connectTitle", { product: "Yalla" })} body={<Line alert>{t("yalla.connectBad")}</Line>} />;
  const name = PRODUCT_NAME[request.product as keyof typeof PRODUCT_NAME];
  const title = t("yalla.connectTitle", { product: name });
  const user = await getCurrentUser();
  if (!user) redirect(`/api/app-moves/sign-in?to=${encodeURIComponent(connectPath(request))}`);
  const context = await getClientContext();
  const site = <bdi dir="ltr">{request.siteUrl}</bdi>;
  if (!context) return <Card lang={lang} dir={dir} title={title} body={<Line alert>{t("yalla.connectOwnerOnly")}</Line>} />;
  const account = await accountYalla(await getStore(), context.client, new Date());
  const has = Boolean(account.owned[request.product] || account.included[request.product]);
  const owner = !context.member && !context.staff;
  const suspended = context.client.status === "suspended" || (account.code !== null && account.code.status !== "active");
  return (
    <Card
      lang={lang}
      dir={dir}
      title={title}
      brand={await currentBrand()}
      body={
        <>
          <p className="m-0 text-base leading-relaxed text-ink-4">{t("yalla.connectText", { site: request.siteUrl, product: name })}</p>
          <div className="flex flex-col gap-1 rounded-[14px] border border-line px-4 py-3">
            <p className="m-0 text-lg font-extrabold break-all">{site}</p>
            <p className="m-0 text-sm text-ink-4">{t("yalla.connectAccount", { email: (context.member ?? context.user).email })}</p>
          </div>
          {one("limit") ? <Line alert>{t("yalla.connectTooMany")}</Line> : null}
          {suspended ? (
            <Line alert>{t("yalla.connectSuspended")}</Line>
          ) : !has && account.held.includes(request.product) ? (
            // 320 The plan includes it, and its free trial holds it: not sold a second time.
            <>
              <Line alert>{t("trial.known.yallaHeld")}</Line>
              <Link href="/dashboard/license#subscription" className={`${btn.primary} h-[50px]`}>
                {t("yalla.licensePage")}
              </Link>
            </>
          ) : !has ? (
            <>
              <Line alert>{t("yalla.connectNeeds", { product: name })}</Line>
              <Link href={`/dashboard/yalla?buy=${request.product}#buy`} className={`${btn.primary} h-[50px]`}>
                {t("yalla.connectBuy", { product: name })}
              </Link>
            </>
          ) : !owner ? (
            <Line alert>{t("yalla.connectOwnerOnly")}</Line>
          ) : (
            <form action={approveConnectAction} className="flex flex-col gap-3">
              <input type="hidden" name="slug" value={request.slug} />
              <input type="hidden" name="site" value={request.siteRaw} />
              <input type="hidden" name="return" value={request.returnUrl} />
              <input type="hidden" name="state" value={request.state} />
              <button type="submit" className={`${btn.primary} h-[50px] w-full cursor-pointer`}>
                {t("yalla.connectApprove")}
              </button>
            </form>
          )}
          <a href={request.returnUrl} rel="noreferrer" className="text-sm font-semibold underline">
            {t("yalla.connectCancel")}
          </a>
        </>
      }
    />
  );
}

function Line({ children, alert = false }: { children: ReactNode; alert?: boolean }) {
  return (
    <p className="m-0 text-base leading-relaxed font-semibold" role={alert ? "alert" : undefined}>
      {children}
    </p>
  );
}

function Card({ lang, dir, title, brand = null, body }: { lang: Lang; dir: string; title: string; brand?: ClientBrand | null; body: ReactNode }) {
  return (
    <AuthShell footer={false} lang={lang} brand={brand}>
      <main lang={lang} dir={dir} className="flex flex-1 items-center justify-center px-4 pt-6 pb-14 sm:px-6">
        <section className="flex w-full max-w-[520px] flex-col gap-5 rounded-[20px] border border-line bg-white px-5 py-10 sm:px-9">
          <h1 className="m-0 text-[26px] font-extrabold tracking-[-0.5px]">{title}</h1>
          {body}
        </section>
      </main>
    </AuthShell>
  );
}
