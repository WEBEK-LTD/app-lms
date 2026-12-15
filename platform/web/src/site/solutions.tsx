import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { DeviceFrame } from "@/components/device-frame";
import { Icon } from "@/components/icon";
import { JsonLdScript } from "@/components/json-ld";
import { CheckList, Comparison, MarketingPage, MoreLink, Section, SectionTitle } from "@/components/marketing";
import { getSiteContent } from "@/lib/content/get";
import { ALL_SOLUTIONS, STUDIO_SOLUTIONS } from "@/lib/marketing";
import { allSolutionsFor, comparisonFor, screenAltFor, solutionFor, solutionsFor } from "@/lib/marketing-lang";
import { breadcrumbLd, faqLd, siteUrl } from "@/lib/seo";
import { formatMessage, messagesFor, type Lang } from "@/i18n";
import { localePath } from "@/i18n/paths";
import { storyCopyFor } from "@/content/stories";
import { storyOfSolution } from "@/site/story/links";
import { STORIES } from "@/site/story/stories";
import { storyPath } from "@/site/story/types";
import { StudioLooks, studioDemoOfSlug } from "@/site/studio-looks";
import { seoPageMetadata } from "@/lib/seo-bot/overrides";
import { redirectOrNotFound } from "@/lib/seo-bot/redirects";

export async function solutionsMetadata(lang: Lang): Promise<Metadata> {
  const m = messagesFor(lang).meta;
  return seoPageMetadata(lang, { title: m.solutionsTitle, description: m.solutionsDescription, path: "/solutions" });
}

export async function SolutionsPage({ lang }: { lang: Lang }) {
  const text = await getSiteContent("solutions", lang);
  const m = messagesFor(lang);
  const alt = screenAltFor(lang);
  // 266 Studio's kinds, the car showroom first.
  const classic = new Set(solutionsFor(lang).map((s) => s.id));
  const studioKinds = allSolutionsFor(lang)
    .filter((s) => !classic.has(s.id))
    .sort((a, b) => Number(b.id === "car-showroom") - Number(a.id === "car-showroom"));
  return (
    <MarketingPage current="solutions" eyebrow={text.eyebrow} title={text.title!} intro={text.intro!} lang={lang}>
      {solutionsFor(lang).map((s, index) => (
        <Section key={s.id} tinted={index % 2 === 1}>
          <div className="flex flex-wrap items-center gap-10">
            <div className="flex min-w-0 flex-[1_1_420px] flex-col gap-5">
              <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-peach">
                <Icon name={s.icon} size={26} />
              </span>
              <SectionTitle title={s.appsTitle} text={`${s.summary} ${s.audience}`} />
              <CheckList items={s.inTheApp} />
              <p className="m-0 text-[15px] text-ink-4">
                <b className="text-midnight">{m.solutions.contentFrom}</b> {s.sources.join(" · ")}
              </p>
              <Link
                href={localePath(lang, `/solutions/${s.id}`)}
                className="flex h-[50px] items-center gap-2 self-start rounded-xl bg-midnight px-5 font-bold text-white no-underline hover:bg-ink-3 hover:text-white"
              >
                {formatMessage(lang, m.common.moreAbout, { apps: s.apps })}
                <Icon name="arrow_forward" size={20} />
              </Link>
            </div>
            <div className="flex min-w-0 flex-[1_1_300px] flex-wrap justify-center gap-5">
              {s.screens.slice(0, 2).map((screen) => (
                <DeviceFrame key={screen} screen={screen} size="sm" alt={alt[screen]} />
              ))}
            </div>
          </div>
        </Section>
      ))}
      {/* 266 Yallapp Studio's kinds, each with its own page (the car showroom's newest), after the app editor's. */}
      <Section id="studio-kinds">
        <SectionTitle title={m.solutions.studioKindsTitle} text={m.solutions.studioKindsText} />
        <ul className="m-0 flex list-none flex-wrap gap-3 p-0" data-studio-solutions="">
          {studioKinds.map((s) => (
            <li key={s.id}>
              <Link
                href={localePath(lang, `/solutions/${s.id}`)}
                className={`flex h-12 items-center gap-2.5 rounded-xl border px-4 text-[15px] font-bold no-underline ${s.id === "car-showroom" ? "border-midnight bg-midnight text-white hover:bg-ink-3 hover:text-white" : "border-line bg-white text-midnight hover:border-midnight hover:text-midnight"}`}
              >
                <Icon name={s.icon} size={20} />
                {s.name}
              </Link>
            </li>
          ))}
        </ul>
      </Section>
      <Section>
        <SectionTitle title={m.solutions.everyTitle} text={m.solutions.everyText} />
        <Comparison rows={comparisonFor(lang)} lang={lang} />
      </Section>
    </MarketingPage>
  );
}

export function solutionParams(): { id: string }[] {
  return ALL_SOLUTIONS.map((s) => ({ id: s.id }));
}

export async function solutionMetadata(lang: Lang, id: string): Promise<Metadata> {
  const s = solutionFor(lang, id);
  if (!s) return {};
  const text = await getSiteContent(s.contentKey, lang);
  return seoPageMetadata(lang, { title: s.appsTitle, description: text.intro!, path: `/solutions/${s.id}`, image: `/solutions/${s.id}/opengraph-image` });
}

export async function SolutionPage({ lang, id }: { lang: Lang; id: string }) {
  const s = solutionFor(lang, id);
  // 277 An old address: its redirect (Admin › SEO › Redirects), else not found.
  if (!s) return redirectOrNotFound(lang, `/solutions/${id}`);
  const text = await getSiteContent(s.contentKey, lang);
  const others = solutionsFor(lang).filter((o) => o.id !== s.id);
  const m = messagesFor(lang);
  const t = m.solutions;
  const alt = screenAltFor(lang);
  const lp = (path: string) => localePath(lang, path);
  // SEO: Studio's kinds are tried in Studio's demo apps and made in Yallapp Studio.
  const studio = STUDIO_SOLUTIONS.some((o) => o.id === s.id);
  // 130.49 A Studio kind's demo in its two Signature looks, light and dark.
  const looksOf = studio ? studioDemoOfSlug(STUDIO_SOLUTIONS.find((o) => o.id === s.id)!.demoSlug) : null;
  // The Studio story page that tells this kind's day, if there is one.
  const storyId = storyOfSolution(s.id);
  const story = storyId ? storyCopyFor(lang) : null;
  // 260.8 The car showroom's own parts: its kinds of car with photos, and its three templates.
  const showroom = s.kind === "car_showroom";
  return (
    <MarketingPage
      current="solutions"
      eyebrow={text.eyebrow}
      title={text.title!}
      intro={text.intro!}
      aside={<DeviceFrame screen={s.screens[0]!} size="lg" alt={alt[s.screens[0]!]} priority />}
      lang={lang}
    >
      <JsonLdScript
        data={breadcrumbLd(
          siteUrl(),
          [
            { name: m.nav.solutions, path: "/solutions" },
            { name: s.appsTitle, path: `/solutions/${s.id}` },
          ],
          lang === "en" ? undefined : lang,
        )}
      />
      {s.faq ? <JsonLdScript data={faqLd(s.faq.map((f) => ({ question: f.q, answer: f.a })), lang === "en" ? undefined : lang)} /> : null}
      {storyId && story ? (
        <section className="on-dark bg-midnight text-white" aria-labelledby="h-story">
          <div className="mx-auto flex max-w-[1160px] flex-wrap items-center justify-between gap-6 px-4 py-10 sm:px-6">
            <div className="flex max-w-[680px] items-start gap-4">
              <span className="flex h-12 w-12 flex-none items-center justify-center rounded-xl bg-white/10">
                <Icon name={STORIES[storyId].icon} size={26} className="text-ember" />
              </span>
              <span className="flex flex-col gap-1">
                <span className="text-[13px] font-bold tracking-[0.8px] text-white/70 uppercase">{story.ui.storyOfThis}</span>
                <span id="h-story" className="text-[22px] leading-tight font-extrabold">
                  {story.stories[storyId].title}
                </span>
                <span className="text-[15px] text-white/75">{story.stories[storyId].summary}</span>
              </span>
            </div>
            <Link
              href={lp(storyPath(storyId))}
              className="flex h-[50px] items-center gap-2 rounded-xl bg-ivory px-[22px] text-base font-bold text-midnight no-underline hover:bg-white hover:text-midnight"
            >
              {story.ui.readStory}
              <Icon name="arrow_forward" size={20} className="icon-flip" />
            </Link>
          </div>
        </section>
      ) : null}
      <Section>
        <SectionTitle title={lang === "en" ? `What makes a great ${s.name.toLowerCase()} app` : formatMessage(lang, t.great, { app: s.app })} text={s.audience} />
        <div className="grid gap-5 [grid-template-columns:repeat(auto-fit,minmax(min(260px,100%),1fr))]">
          {s.highlights.map((h) => (
            <article key={h.title} className="flex flex-col gap-3 rounded-2xl border border-line p-6">
              <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-ivory">
                <Icon name={h.icon} size={26} />
              </span>
              <h3 className="m-0 text-lg font-bold">{h.title}</h3>
              <p className="m-0 text-[15px] leading-relaxed text-ink-4">{h.text}</p>
            </article>
          ))}
        </div>
      </Section>

      {showroom ? <ShowroomKinds lang={lang} /> : null}

      <Section tinted>
        <div className="flex flex-wrap items-start gap-10">
          <div className="flex min-w-0 flex-[1_1_420px] flex-col gap-8">
            <div className="flex flex-col gap-4">
              <h2 className="m-0 text-[26px] font-extrabold tracking-[-0.5px]">{t.inTheApp}</h2>
              <CheckList items={s.inTheApp} />
            </div>
            <div className="flex flex-col gap-4">
              <h2 className="m-0 text-[26px] font-extrabold tracking-[-0.5px]">{t.forYou}</h2>
              <CheckList items={s.forYou} />
            </div>
          </div>
          <div className="flex min-w-0 flex-[1_1_300px] flex-wrap justify-center gap-5">
            {s.screens.slice(1).map((screen) => (
              <DeviceFrame key={screen} screen={screen} size="sm" alt={alt[screen]} />
            ))}
          </div>
        </div>
      </Section>

      {looksOf ? (
        <Section id="looks">
          <StudioLooks id={looksOf} lang={lang} />
        </Section>
      ) : null}
      {showroom ? <ShowroomTemplates lang={lang} /> : null}

      <Section>
        {/* SEO: Studio's kinds keep their content in Studio, so there's no source to choose. */}
        {studio ? null : (
          <>
            <SectionTitle title={t.sourcesTitle} text={t.sourcesText} />
            <ul className="m-0 grid list-none gap-3 p-0 [grid-template-columns:repeat(auto-fit,minmax(min(300px,100%),1fr))]">
              {s.sources.map((source) => (
                <li key={source} className="flex gap-3 rounded-2xl border border-line p-5 text-[15px]">
                  <Icon name="link" size={22} />
                  {source}
                </li>
              ))}
            </ul>
          </>
        )}
        <div className="flex flex-col gap-3">
          <h3 className="m-0 text-lg font-bold">{t.guides}</h3>
          <ul className="m-0 flex list-none flex-wrap gap-x-6 gap-y-2 p-0">
            {s.docs.map((d) => (
              <li key={d.href}>
                <Link href={lp(d.href)} className="font-semibold">
                  {d.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        {studio ? null : <MoreLink href={lp("/integrations")}>{m.common.allIntegrations}</MoreLink>}
      </Section>

      {/* 260.8 Only where there is a demo app to try (the car showroom shows its templates instead). */}
      {s.hasDemo ? (
        <Section>
          <div className="flex flex-wrap items-center justify-between gap-6 rounded-[20px] bg-peach-soft p-6 sm:p-8">
            <div className="flex max-w-[620px] flex-col gap-2">
              <h2 className="m-0 text-[26px] font-extrabold tracking-[-0.5px]">{formatMessage(lang, t.tryTitle, { app: s.app })}</h2>
              <p className="m-0 text-[16px] leading-relaxed text-ink-4">{formatMessage(lang, t.tryText, { demoApp: s.demoApp })}</p>
            </div>
            <Link
              href={studio ? `${lp("/demo/studio")}#${s.demoSlug}` : `${lp("/demo")}#${s.demoSlug}`}
              className="flex h-[50px] items-center gap-2.5 rounded-xl bg-midnight px-[22px] text-base font-bold text-white no-underline hover:bg-ink-3 hover:text-white"
            >
              <Icon name="smartphone" size={20} />
              {formatMessage(lang, t.tryButton, { demo: s.demo })}
            </Link>
          </div>
        </Section>
      ) : null}

      {s.faq ? (
        <Section>
          <SectionTitle title={t.faqTitle} />
          <div className="flex flex-col gap-3">
            {s.faq.map((f) => (
              <details
                key={f.q}
                className="group rounded-2xl border border-line bg-white transition-colors duration-200 open:border-line-strong hover:border-line-strong"
              >
                <summary className="flex items-center justify-between gap-4 rounded-2xl px-5 py-[18px] text-[17px] leading-snug font-bold sm:px-6">
                  {f.q}
                  <span className="flex h-8 w-8 flex-none items-center justify-center rounded-full bg-sand transition-colors group-open:bg-midnight group-open:text-white">
                    <Icon name="expand_more" size={22} className="transition-transform duration-200 group-open:rotate-180" />
                  </span>
                </summary>
                <p className="m-0 px-5 pb-5 text-[15px] leading-relaxed text-ink-4 sm:px-6">{f.a}</p>
              </details>
            ))}
          </div>
        </Section>
      ) : null}

      {studio ? (
        <Section>
          <div className="flex flex-wrap items-center justify-between gap-6 rounded-[20px] border border-line p-6 sm:p-8">
            <div className="flex max-w-[620px] flex-col gap-2">
              <h2 className="m-0 text-[26px] font-extrabold tracking-[-0.5px]">{t.studioTitle}</h2>
              <p className="m-0 text-[16px] leading-relaxed text-ink-4">{t.studioText}</p>
            </div>
            <Link
              href={lp("/yallapp-studio")}
              className="flex h-[50px] items-center gap-2.5 rounded-xl bg-midnight px-[22px] text-base font-bold text-white no-underline hover:bg-ink-3 hover:text-white"
            >
              {t.studioButton}
              <Icon name="arrow_forward" size={20} />
            </Link>
          </div>
        </Section>
      ) : null}

      <Section tinted>
        <SectionTitle title={t.others} />
        <div className="grid gap-5 [grid-template-columns:repeat(auto-fit,minmax(min(240px,100%),1fr))]">
          {others.map((o) => (
            <Link
              key={o.id}
              href={lp(`/solutions/${o.id}`)}
              className="flex items-start gap-4 rounded-2xl border border-line bg-white p-5 text-midnight no-underline hover:border-midnight hover:text-midnight"
            >
              <Icon name={o.icon} size={26} />
              <span className="flex flex-col gap-1">
                <span className="text-lg font-bold">{o.name}</span>
                <span className="text-[15px] text-ink-4">{o.summary}</span>
              </span>
            </Link>
          ))}
        </div>
      </Section>
    </MarketingPage>
  );
}

/** 260.8 The car showroom's photos (public/showroom-photos, CC0 1.0, credited in its CREDITS.md), one per kind of car. */
const SHOWROOM_KINDS = [
  { photo: "camaro", width: 760, height: 449, icon: "new_releases", title: "showroomNew", text: "showroomNewText" },
  { photo: "porsche-964", width: 760, height: 506, icon: "directions_car", title: "showroomUsed", text: "showroomUsedText" },
  { photo: "audi-allroad", width: 760, height: 425, icon: "key", title: "showroomRent", text: "showroomRentText" },
] as const;

/** 260.8 New, used and for rent: a photo and a line for each. */
function ShowroomKinds({ lang }: { lang: Lang }) {
  const t = messagesFor(lang).solutions;
  return (
    <Section>
      <SectionTitle title={t.showroomKindsTitle} text={t.showroomKindsText} />
      <div className="grid gap-5 [grid-template-columns:repeat(auto-fit,minmax(min(280px,100%),1fr))]">
        {SHOWROOM_KINDS.map((k) => (
          <article key={k.photo} className="flex flex-col overflow-hidden rounded-2xl border border-line bg-white">
            <div className="relative aspect-[3/2] w-full bg-sand">
              <Image src={`/showroom-photos/${k.photo}.jpg`} alt="" fill sizes="(max-width: 640px) 100vw, 380px" className="object-cover" />
            </div>
            <div className="flex flex-col gap-2 p-6">
              <h3 className="m-0 flex items-center gap-2.5 text-lg font-bold">
                <Icon name={k.icon} size={24} />
                {t[k.title]}
              </h3>
              <p className="m-0 text-[15px] leading-relaxed text-ink-4">{t[k.text]}</p>
            </div>
          </article>
        ))}
      </div>
      <p className="m-0 text-[13px] text-ink-4">{t.showroomPhotos}</p>
    </Section>
  );
}

/** 260.8 Diwan, Mizan and Layan: each template's home as the app draws it with the sample cars. */
const SHOWROOM_TEMPLATES = [
  { screen: "showroom-diwan-home", name: "showroomDiwan", text: "showroomDiwanText" },
  { screen: "showroom-mizan-home", name: "showroomMizan", text: "showroomMizanText" },
  { screen: "showroom-layan-home", name: "showroomLayan", text: "showroomLayanText" },
] as const;

function ShowroomTemplates({ lang }: { lang: Lang }) {
  const t = messagesFor(lang).solutions;
  const alt = screenAltFor(lang);
  return (
    <Section id="templates">
      <SectionTitle title={t.showroomLooksTitle} text={t.showroomLooksText} />
      <div className="grid gap-8 [grid-template-columns:repeat(auto-fit,minmax(min(220px,100%),1fr))]">
        {SHOWROOM_TEMPLATES.map((tpl) => (
          <div key={tpl.screen} className="flex flex-col items-center gap-4 text-center">
            <DeviceFrame screen={tpl.screen} size="sm" alt={alt[tpl.screen]} />
            <div className="flex max-w-[260px] flex-col gap-1">
              <h3 className="m-0 text-lg font-bold">{t[tpl.name]}</h3>
              <p className="m-0 text-[15px] leading-relaxed text-ink-4">{t[tpl.text]}</p>
            </div>
          </div>
        ))}
      </div>
    </Section>
  );
}
