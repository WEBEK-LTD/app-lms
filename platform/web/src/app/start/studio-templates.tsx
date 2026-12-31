/* eslint-disable @next/next/no-img-element -- the templates' own pictures, at their phone's size (getImageProps). */
import { getImageProps } from "next/image";
import Link from "next/link";
import { demoLoop, type DemoLoop as DemoLoopFiles } from "@/lib/demo/loops";
import { pickerPath } from "@/lib/demo/picker";
import { isDemoItself, isFirst, SHELF_GROUPS, templatePath, templateShelves, templateShot, type ShelfGroup, type StartTemplate, type TemplateShelf } from "@/lib/demo/start-templates";
import { SHOP_SECTIONS, shopTypeOfDemo, type ShopSection } from "@/lib/studio/shop-types";
import type { DashboardText } from "@/lib/dashboard-lang";
import { DemoLoop } from "./demo-loop";
import { cardWords, STUDIO, templateWords } from "./parts";
import { TemplateGroups, type TemplateGroup } from "./template-groups";

/** A shelf of up to this many templates shows them in one row; more wrap. */
const IN_A_ROW = 5;

/**
 * A shelf wide enough for its words beside its phones (150 px each) says
 * them at the side: the widths, by how many templates it has.
 */
const SIDE: Record<number, string> = {
  2: "@min-[578px]:flex-row @min-[578px]:items-center @min-[578px]:gap-7",
  3: "@min-[740px]:flex-row @min-[740px]:items-center @min-[740px]:gap-7",
  4: "@min-[902px]:flex-row @min-[902px]:items-center @min-[902px]:gap-7",
  5: "@min-[1064px]:flex-row @min-[1064px]:items-center @min-[1064px]:gap-7",
};

/**
 * 295 Yallapp Studio on /start: every template it has
 * (lib/demo/start-templates.ts), each with its picture, on its demo's
 * shelf, under the buttons of what a business does. The first of a shelf is
 * the demo itself (`data-demo`). A template opens its page with it chosen.
 */
export function StudioTemplates({ text, adding, only = false }: { text: DashboardText; adding: boolean; /** 323 Studio is all this account sees: its words compare it with nothing. */ only?: boolean }) {
  const { t } = text;
  const shelves = templateShelves();
  const count = (of: readonly TemplateShelf[]) => of.reduce((sum, s) => sum + s.templates.length, 0);
  const group = (id: string, name: string, of: readonly TemplateShelf[]): TemplateGroup => ({ id, name, count: count(of), counted: t("start.templates", { count: count(of) }) });
  const groups = SHELF_GROUPS.map((id) => group(id, groupName(text, id), shelves.filter((s) => s.groups.includes(id)))).filter((g) => g.count);
  return (
    <section aria-labelledby="pk-studio" data-section="studio" className="flex flex-col gap-3 rounded-[32px] p-4 sm:p-7" style={{ background: STUDIO.bg, color: STUDIO.text }}>
      <div className="flex flex-wrap items-end gap-4 pb-3.5" style={{ borderBottom: `1px solid ${STUDIO.line}` }}>
        <div className="min-w-0 flex-[1_1_280px]">
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 id="pk-studio" className="m-0 text-[28px] font-extrabold tracking-[-0.02em]">
              {t("start.studioTitle")}
            </h2>
            <span className="flex h-[26px] items-center rounded-[13px] bg-[#E6C26E] px-2.5 text-xs font-extrabold text-[#0E0D24]">{t("start.badgeStudio")}</span>
          </div>
          <p className="m-0 mt-1 text-[15px]" style={{ color: STUDIO.muted }}>
            {t(only ? "start.studioTextOnly" : "start.studioText")}
          </p>
        </div>
        <span className="flex h-8 items-center rounded-2xl px-3.5 text-[13px] font-bold" style={{ border: `1px solid ${STUDIO.goldLine}`, color: STUDIO.gold }} data-template-count={count(shelves)}>
          {t("start.templates", { count: count(shelves) })}
        </span>
      </div>
      <TemplateGroups
        label={t("start.templatesFor")}
        all={group("all", t("start.allTemplates"), shelves)}
        groups={groups}
        shelves={shelves.map((s) => ({ id: s.demo, groups: s.groups, size: Math.min(Math.max(s.templates.length, 2), IN_A_ROW), node: <Shelf text={text} shelf={s} adding={adding} /> }))}
      />
    </section>
  );
}

/** What a business does: Studio's own kinds, then its shops' sections by their own names. */
function groupName(text: DashboardText, id: ShelfGroup): string {
  return isShopSection(id) ? text.t(`shopTypes.section_${id}`) : text.t(`start.groups.${id}`);
}

function isShopSection(id: ShelfGroup): id is ShopSection {
  return (SHOP_SECTIONS as readonly string[]).includes(id);
}

/** One demo's shelf: what the app is, and each of its templates. */
function Shelf({ text, shelf, adding }: { text: DashboardText; shelf: TemplateShelf; adding: boolean }) {
  const words = cardWords(text, shelf.demo);
  const size = shelf.templates.length;
  const row = Math.min(Math.max(size, 2), IN_A_ROW);
  return (
    <div className={`flex w-full min-w-0 flex-col gap-4 rounded-[26px] p-3.5 sm:p-[18px] ${SIDE[row]}`} style={{ background: STUDIO.card, border: `1px solid ${STUDIO.cardLine}` }} data-shelf={shelf.demo} data-shop-type={shopTypeOfDemo(shelf.demo)?.id}>
      <div className="flex min-w-0 grow basis-0 flex-col gap-1">
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="m-0 text-[19px] leading-tight font-bold sm:text-xl">{words.name}</h3>
        </div>
        <p className="m-0 text-sm leading-[1.45]" style={{ color: STUDIO.muted }}>
          {words.line}
        </p>
        <span className="mt-1 text-[13px] font-bold" style={{ color: STUDIO.gold }}>
          {text.t("start.templates", { count: size })}
        </span>
      </div>
      <ul className="m-0 grid w-full shrink-0 list-none gap-x-3 gap-y-5 p-0 [grid-template-columns:repeat(auto-fit,minmax(min(116px,45%),1fr))]" style={{ maxWidth: row * 162 - 12 }}>
        {shelf.templates.map((template) => (
          <li key={template.id} className="min-w-0">
            <Tile text={text} template={template} adding={adding} />
          </li>
        ))}
      </ul>
    </div>
  );
}

/** A template: its home in a phone, and its name. The demo's short loop plays over the template it was filmed in: its look A, or the demo itself when it has no looks. */
function Tile({ text, template, adding }: { text: DashboardText; template: StartTemplate; adding: boolean }) {
  const own = isDemoItself(template);
  const filmed = template.look ? template.look === "a" : own;
  return (
    <Link
      href={isFirst(template) ? pickerPath({ demo: template.demo, adding }) : templatePath(template, { adding })}
      data-template={template.id}
      data-demo={own ? template.demo : undefined}
      className="group/tpl flex h-full flex-col items-center gap-2.5 rounded-[20px] no-underline"
      style={{ color: STUDIO.text }}
    >
      <TemplatePhone src={templateShot(template)} loop={filmed ? demoLoop(template.demo) : null} />
      <span className="px-0.5 text-center text-[13px] leading-[1.3] font-bold break-words underline-offset-4 group-hover/tpl:underline sm:text-sm">{templateWords(text, template).name}</span>
    </Link>
  );
}

/** The home in a phone: whole from a tablet up, its top on a phone, where every template stands in two columns. */
function TemplatePhone({ src, loop }: { src: string; loop: DemoLoopFiles | null }) {
  const { props } = getImageProps({ src, alt: "", width: 150, height: 325 });
  return (
    <span className="block w-full overflow-hidden border-b border-solid border-[#4A4060] pt-1.5 sm:border-b-0">
      <span
        className="relative block aspect-[9/13] w-full overflow-hidden rounded-t-[22px] border-[5px] border-b-0 border-solid border-[#07061A] bg-[#07061A] motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover/tpl:-translate-y-1.5 sm:aspect-[9/19.5] sm:rounded-b-[22px] sm:border-b-[5px]"
        data-template-phone=""
      >
        <img {...props} alt="" className="block h-full w-full object-cover object-top" loading="lazy" decoding="async" />
        {loop ? <DemoLoop webm={loop.webm} mp4={loop.mp4} poster={props.src} /> : null}
      </span>
    </span>
  );
}
