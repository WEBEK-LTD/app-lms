import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { startFromWebsiteAction } from "@/app/actions/dashboard";
import { SignOutButton } from "@/components/sign-out";
import { agencyRunBy } from "@/lib/agencies/access";
import { chosenPlan } from "@/lib/billing/chosen-plan";
import { periodLabel } from "@/lib/billing/periods";
import { getStore } from "@/lib/data";
import { MAX_APPS_PER_CLIENT } from "@/lib/app/label";
import { getAdminRole, getClientContext, getCurrentUser, mayUseDashboard, signInPath, teamOutsideClientPath } from "@/lib/auth/session";
import { dashboardText, pageHead, type DashboardText } from "@/lib/dashboard-lang";
import type { DemoId } from "@/lib/demo/constants";
import { demoLoop } from "@/lib/demo/loops";
import { pickerPath, pickerSections } from "@/lib/demo/picker";
import { effectivePlans } from "@/lib/entitlements";
import { planFor } from "@/lib/marketing-lang";
import { planFamily, planOffered } from "@/lib/plans";
import { mayUseRegularEditor } from "@/lib/regular-editor";
import { SITE_ERRORS, type SiteError } from "@/lib/scan/errors";
import { AppDeletedNotice } from "@/components/app-deletion";
import { cardWords, demoScreens, Phone, PickerShell, ProductBadge, tintStyle } from "./parts";
import { StudioTemplates } from "./studio-templates";
import { Icon } from "@/components/icon";

export async function generateMetadata(): Promise<Metadata> {
  const text = await dashboardText();
  return { ...pageHead(text.t("start.title"), text), robots: { index: false } };
}

/**
 * 121 Where a new account starts; 127 what its business does, and our real
 * demos for it: the App editor's in their light section, Yallapp Studio's in
 * their dark one with gold, every demo once (tests/unit/start-picker.test.ts),
 * 295 with every template it has (./studio-templates.tsx).
 * A card opens the demo's page (/start/<demo>). "New app" in the dashboard
 * (`new=1&for=editor`) and in Studio (`new=1&for=studio`) open it too, the
 * product's switch chosen. Someone who already has an app and didn't ask
 * for a new one goes to it; a suspended account to the page that says so.
 * 323 While the regular editor is closed to new customers, an account that
 * gets Yallapp Studio only sees Studio's templates and what ends in a Studio
 * project (lib/regular-editor.ts); nothing here names the rest.
 * 128.9 Each card's phone plays the demo's short loop while in view
 * (public/loops, scripts/demo-loops.sh), its screenshot the poster.
 */
export default async function StartPage({ searchParams }: PageProps<"/start">) {
  const user = await getCurrentUser();
  if (!user) redirect(await signInPath());
  const context = await getClientContext();
  // 132.110 Our team works in a client's account as the client does; outside one, the admin says why.
  if (!context && (await getAdminRole())) redirect(await teamOutsideClientPath());
  if (!context || !mayUseDashboard(context)) redirect("/pending");
  const query = await searchParams;
  const adding = query.new === "1" && context.apps.length > 0;
  if (context.apps.length && !adding) redirect(context.app?.section === "studio" ? "/studio" : "/dashboard");
  const text = await dashboardText();
  const { t, k } = text;
  const store = await getStore();
  const regular = await mayUseRegularEditor(store, context.client, context.apps);
  // 299.18 The plan pressed on the website before signing up, while it's still sold: said here, and chosen on the Plan page.
  const chosen = context.apps.length || context.staff ? null : await chosenPlan(store, context.client.id, new Date());
  const chosenInfo = chosen ? planFor(text.lang, (await effectivePlans(store))[chosen.plan]) : null;
  // 323 Only one this account may have.
  const plan = chosen && chosenInfo && planOffered(chosenInfo) && (regular || planFamily(chosen.plan) === "studio") ? { ...chosen, name: chosenInfo.name } : null;
  // Studio first, always; the app editor's types open by themselves only for its own "New app", and for someone who chose one of its plans.
  const classicOpen = query.for === "editor" || (plan !== null && planFamily(plan.plan) === "regular");
  const editor = pickerSections().editor;
  // 132.110 The account's owner, also when our team works in it.
  const first = (context.user.name ?? "").trim().split(/\s+/)[0] ?? "";
  const full = adding && context.apps.length >= MAX_APPS_PER_CLIENT;
  // 92.3 Someone who runs an agency, in its own account without apps yet ("Your own apps"): the way back to its dashboard.
  const agency = context.staff ? null : await agencyRunBy(store, user);
  const siteError = SITE_ERRORS.find((code) => code === query.site_error) ?? null;
  return (
    <PickerShell step={1} gap="gap-9">
      <div className="flex max-w-[760px] flex-col gap-3.5">
        {first ? <div className="text-sm font-bold tracking-[0.18em] text-[var(--pk-accent-text)] uppercase">{t("start.welcome", { name: first })}</div> : null}
        <h1 className="m-0 text-[40px] leading-[1.02] font-extrabold tracking-[-0.035em] break-words sm:text-[56px]">{t("start.title")}</h1>
        <p className="m-0 text-[17px] leading-normal text-[var(--pk-ink2)] sm:text-[19px]">{t("start.text")}</p>
        {plan ? (
          <p role="status" className="m-0 self-start rounded-2xl bg-[var(--pk-surface)] px-4 py-3 text-[15px] font-semibold" data-start-plan={plan.plan}>
            {plan.period ? t("start.chosen", { plan: plan.name, period: k(periodLabel(plan.period)) }) : t("start.chosenPlan", { plan: plan.name })}
          </p>
        ) : null}
        {/* 295 With every template on the page it is long: the ways to start after them, a tap away. */}
        <div className="flex flex-wrap gap-x-5 gap-y-1 text-[15px] font-semibold" data-start-jumps="">
          <a href="#not-sure" className="text-[var(--pk-ink2)] underline-offset-2 hover:underline">
            {t("start.notSureTitle")}
          </a>
          {regular ? (
            <a href="#other-types" className="text-[var(--pk-ink2)] underline-offset-2 hover:underline">
              {t("start.otherTypes")}
            </a>
          ) : null}
        </div>
      </div>
      {/* 73 The account's last project just deleted. */}
      <AppDeletedNotice context={context} id={typeof query.deleted === "string" ? query.deleted : null} />
      {full ? (
        <p role="alert" className="m-0 rounded-2xl bg-[var(--pk-surface)] px-4 py-3 text-[15px] font-semibold">
          {t("setup.maxApps", { max: MAX_APPS_PER_CLIENT })}
        </p>
      ) : null}
      <StudioTemplates text={text} adding={adding} only={!regular} />
      {/* The app editor's types stay, smaller and folded under a quiet link below Studio. */}
      {regular ? (
        <details id="other-types" className="group flex scroll-mt-6 flex-col" data-classic="" open={classicOpen}>
          <summary className="flex cursor-pointer list-none items-center gap-1.5 self-start text-[15px] font-semibold text-[var(--pk-ink2)] underline-offset-2 hover:underline [&::-webkit-details-marker]:hidden">
            <Icon name="expand_more" size={20} className="transition-transform group-open:rotate-180" />
            {t("start.otherTypes")}
          </summary>
          <div className="mt-4">
            <EditorSection text={text} ids={editor} adding={adding} />
          </div>
        </details>
      ) : null}
      <NotSure text={text} adding={adding} error={siteError} site={typeof query.site === "string" ? query.site : null} />
      {/* A div, not a p: the sign-out button is a form, which can't be inside a p (a full load wouldn't hydrate). */}
      <div className="m-0 flex flex-wrap items-center gap-1 text-sm text-[var(--pk-ink2)]">
        <span className="break-all" dir="ltr">
          {t("start.signedIn", { email: user.email })}
        </span>
        ·
        <SignOutButton className="cursor-pointer border-0 bg-transparent p-0 font-semibold text-[var(--pk-accent-text)] hover:underline">{t("nav.signOut")}</SignOutButton>
        {agency ? (
          <>
            ·
            <Link href="/agency" className="font-semibold text-[var(--pk-accent-text)] hover:underline" data-start-agency="">
              {t("agency.frame")}
            </Link>
          </>
        ) : null}
      </div>
    </PickerShell>
  );
}

function EditorSection({ text, ids, adding }: { text: DashboardText; ids: readonly DemoId[]; adding: boolean }) {
  const { t } = text;
  return (
    <section aria-labelledby="pk-editor" data-section="editor" className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end gap-4 border-b border-[var(--pk-line)] pb-3">
        <div className="min-w-0 flex-[1_1_280px]">
          <h2 id="pk-editor" className="m-0 text-[20px] font-bold tracking-[-0.01em]">
            {t("start.editorTitle")}
          </h2>
          <p className="m-0 mt-1 text-[15px] text-[var(--pk-ink2)]">{t("start.editorText")}</p>
        </div>
        <span className="flex h-8 items-center rounded-2xl border border-[var(--pk-line)] px-3.5 text-[13px] font-bold text-[var(--pk-ink2)]">{t("start.apps", { count: ids.length })}</span>
      </div>
      <ul className="m-0 grid list-none gap-3.5 p-0 [grid-template-columns:repeat(auto-fill,minmax(min(190px,100%),1fr))]">
        {ids.map((id, i) => {
          const words = cardWords(text, id);
          const shot = demoScreens(text, id)[0]!;
          return (
            <li key={id} className="flex">
              <Link
                href={pickerPath({ demo: id, adding })}
                data-demo={id}
                className="flex w-full flex-col overflow-hidden rounded-[20px] border border-[var(--pk-line)] bg-[var(--pk-surface)] text-[var(--pk-ink)] no-underline transition-shadow hover:shadow-[0_20px_40px_-28px_rgba(14,13,36,0.45)]"
              >
                <div className="pk-tint relative h-[130px] overflow-hidden" style={tintStyle(i)}>
                  <Phone src={shot.src} alt={shot.alt} loop={demoLoop(id)} width={104} height={226} border={5} radius={18} className="absolute top-4 left-1/2 -ml-[52px] shadow-[0_18px_40px_rgba(14,13,36,0.18)]" />
                  <span className="absolute start-3.5 top-3.5">
                    <ProductBadge text={text} id={id} />
                  </span>
                </div>
                <div className="flex flex-col gap-0.5 px-3.5 pt-3 pb-3.5">
                  <span className="text-[16px] font-bold">{words.name}</span>
                  <span className="text-[13px] leading-[1.4] text-[var(--pk-ink2)]">{words.line}</span>
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
      <Link href={adding ? "/dashboard/app-type?new=1" : "/dashboard/app-type"} className="self-start text-sm font-semibold text-[var(--pk-ink2)] underline-offset-2 hover:underline">
        {t("start.empty")}
      </Link>
    </section>
  );
}

/** The bot, the website (323 with why the last address couldn't start one), and today's empty start. */
function NotSure({ text, adding, error, site }: { text: DashboardText; adding: boolean; error: SiteError | null; site: string | null }) {
  const { t } = text;
  return (
    <div id="not-sure" className="flex scroll-mt-6 flex-wrap items-center gap-3.5 rounded-[22px] border border-dashed border-[var(--pk-line)] px-[22px] py-[18px]">
      <div className="min-w-0 flex-[1_1_260px]">
        <div className="text-base font-bold">{t("start.notSureTitle")}</div>
        <div className="text-sm text-[var(--pk-ink2)]">{t("start.notSureText")}</div>
      </div>
      <Link href="/dashboard/builder" className="flex h-12 items-center rounded-[14px] border border-[var(--pk-ink)] px-5 text-[15px] font-semibold text-[var(--pk-ink)] no-underline">
        {t("start.describe")}
      </Link>
      <details className="group" open={error !== null}>
        <summary className="flex h-12 cursor-pointer list-none items-center rounded-[14px] border border-[var(--pk-line)] px-5 text-[15px] font-semibold text-[var(--pk-ink)] [&::-webkit-details-marker]:hidden">{t("start.useWebsite")}</summary>
        <form action={startFromWebsiteAction} className="mt-3 flex flex-wrap items-end gap-2">
          {error ? (
            <p id="site-error" role="alert" className="m-0 basis-full rounded-2xl bg-[var(--pk-surface)] px-4 py-3 text-[15px] font-semibold">
              {t(`start.siteErrors.${error}`)}
            </p>
          ) : null}
          {adding ? <input type="hidden" name="new" value="1" /> : null}
          <label className="flex min-w-0 flex-[1_1_220px] flex-col gap-1 text-sm font-semibold">
            {t("start.websiteLabel")}
            <input name="site" type="text" defaultValue={site ?? undefined} aria-describedby={error ? "site-error" : undefined} inputMode="url" autoComplete="url" required maxLength={300} dir="ltr" className="h-12 rounded-[14px] border border-[var(--pk-line)] bg-[var(--pk-surface)] px-4 text-[15px] text-[var(--pk-ink)]" />
          </label>
          <button type="submit" className="h-12 cursor-pointer rounded-[14px] border-0 bg-[var(--pk-ink)] px-5 font-[inherit] text-[15px] font-bold text-[var(--pk-on-ink)]">
            {t("start.websiteStart")}
          </button>
        </form>
      </details>
      <div className="basis-full">
        {/* An empty start is a Studio project; the app editor's is with its types, under "Other app types". */}
        <Link href="/studio/new" className="text-sm font-semibold text-[var(--pk-ink2)] underline-offset-2 hover:underline">
          {t("start.emptyStudio")}
        </Link>
      </div>
      {/* 251 Here only for Yalla LMS, Yalla Exams or the theme: no app needed. */}
      {adding ? null : (
        <div className="basis-full">
          <Link href="/dashboard/yalla" data-start-yalla="" className="text-sm font-semibold text-[var(--pk-ink2)] underline-offset-2 hover:underline">
            {t("start.yallaOnly")}
          </Link>
        </div>
      )}
    </div>
  );
}
