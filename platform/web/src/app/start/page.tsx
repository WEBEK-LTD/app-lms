import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { startFromWebsiteAction } from "@/app/actions/dashboard";
import { SignOutButton } from "@/components/sign-out";
import { agencyRunBy } from "@/lib/agencies/access";
import { getStore } from "@/lib/data";
import { MAX_APPS_PER_CLIENT } from "@/lib/app/label";
import { getAdminRole, getClientContext, getCurrentUser, mayUseDashboard, signInPath, teamOutsideClientPath } from "@/lib/auth/session";
import { dashboardText, pageTitle, type DashboardText } from "@/lib/dashboard-lang";
import type { DemoId } from "@/lib/demo/constants";
import { demoLoop } from "@/lib/demo/loops";
import { pickerPath, pickerSections } from "@/lib/demo/picker";
import { cardWords, demoScreens, lookShots, Phone, PickerShell, ProductBadge, STUDIO, tintStyle } from "./parts";
import { Icon } from "@/components/icon";
import type { DashKey } from "@/i18n/dashboard";
import { SECTION_DEMOS, SHOP_SECTIONS, SHOP_TYPES, shopTypesIn } from "@/lib/studio/shop-types";

export async function generateMetadata(): Promise<Metadata> {
  const text = await dashboardText();
  return { title: pageTitle(text.t("start.title"), text), robots: { index: false } };
}

/**
 * 121 Where a new account starts; 127 what its business does, and our real
 * demos for it: the App editor's in their light section, Yallapp Studio's in
 * their dark one with gold, every demo once (tests/unit/start-picker.test.ts).
 * A card opens the demo's page (/start/<demo>). "New app" in the dashboard
 * (`new=1&for=editor`) and in Studio (`new=1&for=studio`) open it too, the
 * product's switch chosen. Someone who already has an app and didn't ask
 * for a new one goes to it; a suspended account to the page that says so.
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
  const { t } = text;
  // Studio first, always; the app editor's types open by themselves only for its own "New app".
  const classicOpen = query.for === "editor";
  const sections = pickerSections();
  // 132.110 The account's owner, also when our team works in it.
  const first = (context.user.name ?? "").trim().split(/\s+/)[0] ?? "";
  const full = adding && context.apps.length >= MAX_APPS_PER_CLIENT;
  // 92.3 Someone who runs an agency, in its own account without apps yet ("Your own apps"): the way back to its dashboard.
  const agency = context.staff ? null : await agencyRunBy(await getStore(), user);
  return (
    <PickerShell step={1} gap="gap-9">
      <div className="flex max-w-[760px] flex-col gap-3.5">
        {first ? <div className="text-sm font-bold tracking-[0.18em] text-[var(--pk-accent-text)] uppercase">{t("start.welcome", { name: first })}</div> : null}
        <h1 className="m-0 text-[40px] leading-[1.02] font-extrabold tracking-[-0.035em] break-words sm:text-[56px]">{t("start.title")}</h1>
        <p className="m-0 text-[17px] leading-normal text-[var(--pk-ink2)] sm:text-[19px]">{t("start.text")}</p>
      </div>
      {full ? (
        <p role="alert" className="m-0 rounded-2xl bg-[var(--pk-surface)] px-4 py-3 text-[15px] font-semibold">
          {t("setup.maxApps", { max: MAX_APPS_PER_CLIENT })}
        </p>
      ) : null}
      <StudioSection text={text} ids={sections.studio} adding={adding} />
      {/* The app editor's types stay, smaller and folded under a quiet link below Studio. */}
      <details className="group flex flex-col" data-classic="" open={classicOpen}>
        <summary className="flex cursor-pointer list-none items-center gap-1.5 self-start text-[15px] font-semibold text-[var(--pk-ink2)] underline-offset-2 hover:underline [&::-webkit-details-marker]:hidden">
          <Icon name="expand_more" size={20} className="transition-transform group-open:rotate-180" />
          {t("start.otherTypes")}
        </summary>
        <div className="mt-4">
          <EditorSection text={text} ids={sections.editor} adding={adding} />
        </div>
      </details>
      <NotSure text={text} adding={adding} />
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

function StudioSection({ text, ids, adding }: { text: DashboardText; ids: readonly DemoId[]; adding: boolean }) {
  const { t } = text;
  return (
    <section aria-labelledby="pk-studio" data-section="studio" className="flex flex-col gap-[18px] rounded-[32px] p-4 sm:p-7" style={{ background: STUDIO.bg, color: STUDIO.text }}>
      <div className="flex flex-wrap items-end gap-4 pb-3.5" style={{ borderBottom: `1px solid ${STUDIO.line}` }}>
        <div className="min-w-0 flex-[1_1_280px]">
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 id="pk-studio" className="m-0 text-[28px] font-extrabold tracking-[-0.02em]">
              {t("start.studioTitle")}
            </h2>
            <span className="flex h-[26px] items-center rounded-[13px] bg-[#E6C26E] px-2.5 text-xs font-extrabold text-[#0E0D24]">{t("start.badgeStudio")}</span>
          </div>
          <p className="m-0 mt-1 text-[15px]" style={{ color: STUDIO.muted }}>
            {t("start.studioText")}
          </p>
        </div>
        <span className="flex h-8 items-center rounded-2xl px-3.5 text-[13px] font-bold" style={{ border: `1px solid ${STUDIO.goldLine}`, color: STUDIO.gold }}>
          {t("start.apps", { count: ids.length })}
        </span>
      </div>
      <ul className="m-0 grid list-none gap-[18px] p-0 [grid-template-columns:repeat(auto-fill,minmax(min(250px,100%),1fr))]">
        {/* 208 A shop type's demo is in its section below. */}
        {ids.filter((id) => !SHOP_TYPES.some((t) => t.demo === id)).map((id) => {
          const words = cardWords(text, id);
          const shot = demoScreens(text, id)[0]!;
          // 130 Its two Signature looks: look A (the demo, its loop playing) in front, look B beside it.
          const looks = lookShots(text, id);
          // 278 A demo with no looks (Majd Motors, its template Majd): its next screen beside it, no looks' count.
          const second = looks.length ? looks[1] : demoScreens(text, id)[1];
          return (
            <li key={id} className="flex">
              <Link
                href={pickerPath({ demo: id, adding })}
                data-demo={id}
                className="flex w-full flex-col overflow-hidden rounded-[26px] no-underline transition-shadow hover:shadow-[0_24px_48px_-26px_rgba(230,194,110,0.45)]"
                style={{ background: STUDIO.card, border: `1px solid ${STUDIO.cardLine}`, color: STUDIO.text }}
              >
                {/* 128.9 A soft gold light behind the phone. */}
                <div className="relative h-[200px] overflow-hidden" style={{ background: `radial-gradient(circle at 50% 38%, rgba(230,194,110,0.24), rgba(230,194,110,0) 62%), ${STUDIO.tile}` }}>
                  <Phone src={looks[0]?.src ?? shot.src} alt={looks[0]?.alt ?? shot.alt} loop={demoLoop(id)} width={152} height={330} border={6} radius={24} frame={STUDIO.frame} className={`absolute top-6 left-1/2 shadow-[0_18px_40px_rgba(0,0,0,0.35)] ${second ? "-ml-[118px]" : "-ml-[76px]"}`} style={{ zIndex: 1 }} />
                  {second ? <Phone src={second.src} alt={second.alt} width={128} height={278} border={5} radius={20} frame={STUDIO.frame} className="absolute top-12 left-1/2 ml-[6px] rotate-[6deg] opacity-90 shadow-[0_18px_40px_rgba(0,0,0,0.35)]" style={{ zIndex: 0 }} /> : null}
                  {looks.length > 1 ? (
                    <span className="absolute end-3.5 top-3.5 z-[2] flex h-[26px] items-center rounded-[13px] px-2.5 text-xs font-bold" style={{ border: `1px solid ${STUDIO.goldLine}`, color: STUDIO.gold, background: STUDIO.card }} data-looks={looks.map((l) => l.look).join(" ")}>
                      {looks.length > 2 ? t("start.lookCountMany", { count: looks.length }) : t("start.lookCount")}
                    </span>
                  ) : null}
                  {/* Above both phones, so the badge is never under them. */}
                  <span className="absolute start-3.5 top-3.5 z-[3]">
                    <ProductBadge text={text} id={id} />
                  </span>
                </div>
                <div className="flex flex-col gap-1 px-[18px] pt-4 pb-[18px]">
                  <span className="text-[19px] font-bold">{words.name}</span>
                  <span className="text-sm leading-[1.4]" style={{ color: STUDIO.muted }}>
                    {words.line}
                  </span>
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
      <ShopTypes text={text} adding={adding} />
    </section>
  );
}

/**
 * 208 Studio's shop types by section (lib/studio/shop-types.ts): section,
 * then type, then its looks A and B on the type's page (/start/<demo>); a
 * type still being made shows as coming soon, never a link. The shops
 * Studio already has that belong to a section (the flower shop, the
 * marketplace) follow its types, as data-section-demo: their big cards
 * above keep data-demo, one per demo. 209 A type in two sections (kids'
 * clothes: Fashion, Kids & toys) is a data-demo card in its first only and
 * a data-section-demo shortcut in the other.
 */
function ShopTypes({ text, adding }: { text: DashboardText; adding: boolean }) {
  const { t } = text;
  return (
    <div className="flex flex-col gap-5 pt-2" data-shop-types="" style={{ borderTop: `1px solid ${STUDIO.line}` }}>
      <div className="flex flex-col gap-1 pt-3">
        <h3 className="m-0 text-[22px] font-extrabold tracking-[-0.01em]">{t("shopTypes.title")}</h3>
        <p className="m-0 text-[15px]" style={{ color: STUDIO.muted }}>
          {t("shopTypes.text")}
        </p>
      </div>
      {SHOP_SECTIONS.map((section) => (
        <div key={section} className="flex flex-col gap-2.5" data-shop-section={section}>
          <h4 className="m-0 text-[13px] font-extrabold tracking-[0.08em] uppercase" style={{ color: STUDIO.gold }}>
            {t(`shopTypes.section_${section}`)}
          </h4>
          <ul className="m-0 grid list-none gap-3 p-0 [grid-template-columns:repeat(auto-fill,minmax(min(220px,100%),1fr))]">
            {shopTypesIn(section).map((type) => {
              const inner = (
                <>
                  <span className="flex h-10 w-10 flex-none items-center justify-center rounded-xl" style={{ background: STUDIO.tile, color: STUDIO.gold }}>
                    <Icon name={type.icon} size={22} />
                  </span>
                  <span className="flex min-w-0 flex-col gap-0.5">
                    <span className="text-[15px] font-bold">{t(`shopTypes.type_${type.id}` as DashKey)}</span>
                    <span className="text-[13px] leading-[1.35]" style={{ color: STUDIO.muted }}>
                      {type.demo ? t("shopTypes.looks") : t("shopTypes.soon")}
                    </span>
                  </span>
                </>
              );
              return (
                <li key={type.id} className="flex">
                  {type.demo ? (
                    <Link href={pickerPath({ demo: type.demo, adding })} data-shop-type={type.id} {...(type.sections[0] === section ? { "data-demo": type.demo } : { "data-section-demo": type.demo })} className="flex w-full items-center gap-3 rounded-[18px] p-3.5 no-underline" style={{ background: STUDIO.card, border: `1px solid ${STUDIO.goldLine}`, color: STUDIO.text }}>
                      {inner}
                    </Link>
                  ) : (
                    <span data-shop-type={type.id} data-soon="" aria-disabled="true" className="flex w-full items-center gap-3 rounded-[18px] p-3.5 opacity-60" style={{ border: `1px dashed ${STUDIO.cardLine}`, color: STUDIO.text }}>
                      {inner}
                    </span>
                  )}
                </li>
              );
            })}
            {(SECTION_DEMOS[section] ?? []).map((demo) => (
              <li key={demo} className="flex">
                <Link href={pickerPath({ demo, adding })} data-section-demo={demo} className="flex w-full items-center gap-3 rounded-[18px] p-3.5 no-underline" style={{ background: STUDIO.card, border: `1px solid ${STUDIO.cardLine}`, color: STUDIO.text }}>
                  <span className="flex h-10 w-10 flex-none items-center justify-center rounded-xl" style={{ background: STUDIO.tile, color: STUDIO.gold }}>
                    <Icon name={demo === "flowers" ? "local_florist" : "storefront"} size={22} />
                  </span>
                  <span className="flex min-w-0 flex-col gap-0.5">
                    <span className="text-[15px] font-bold">{t(`shopTypes.demo_${demo}` as DashKey)}</span>
                    <span className="text-[13px] leading-[1.35]" style={{ color: STUDIO.muted }}>
                      {t(`shopTypes.demoText_${demo}` as DashKey)}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

/** The bot, the website, and today's empty start. */
function NotSure({ text, adding }: { text: DashboardText; adding: boolean }) {
  const { t } = text;
  return (
    <div className="flex flex-wrap items-center gap-3.5 rounded-[22px] border border-dashed border-[var(--pk-line)] px-[22px] py-[18px]">
      <div className="min-w-0 flex-[1_1_260px]">
        <div className="text-base font-bold">{t("start.notSureTitle")}</div>
        <div className="text-sm text-[var(--pk-ink2)]">{t("start.notSureText")}</div>
      </div>
      <Link href="/dashboard/builder" className="flex h-12 items-center rounded-[14px] border border-[var(--pk-ink)] px-5 text-[15px] font-semibold text-[var(--pk-ink)] no-underline">
        {t("start.describe")}
      </Link>
      <details className="group">
        <summary className="flex h-12 cursor-pointer list-none items-center rounded-[14px] border border-[var(--pk-line)] px-5 text-[15px] font-semibold text-[var(--pk-ink)] [&::-webkit-details-marker]:hidden">{t("start.useWebsite")}</summary>
        <form action={startFromWebsiteAction} className="mt-3 flex flex-wrap items-end gap-2">
          {adding ? <input type="hidden" name="new" value="1" /> : null}
          <label className="flex min-w-0 flex-[1_1_220px] flex-col gap-1 text-sm font-semibold">
            {t("start.websiteLabel")}
            <input name="site" type="text" inputMode="url" autoComplete="url" required maxLength={300} dir="ltr" className="h-12 rounded-[14px] border border-[var(--pk-line)] bg-[var(--pk-surface)] px-4 text-[15px] text-[var(--pk-ink)]" />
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
