import type { ReactNode } from "react";
import Link from "next/link";
import { Icon } from "@/components/icon";
import { ICON_NAMES, type IconName } from "@/components/icon-names";
import { FeatureIcon } from "@/components/marketing";
import type { Lang } from "@/i18n/config";
import { localePath } from "@/i18n/paths";
import { isSitePath, isVideoFile, SITE_IMAGE_PATH, youTubeId } from "@/lib/site-editor/document";
import type { SiteSection } from "@/lib/site-editor/types";

/**
 * 281 The site editor's basic widgets, in the site's own look (globals.css,
 * `.se-*`): heading, text, image, button, columns, icon list, video, spacer
 * and divider. Server components, for visitors and the editor's canvas
 * alike. Texts are plain: React writes them as text, never as HTML.
 */

export interface TextOf {
  /** The plain text. */
  v: (field: string) => string;
  /** The text as it shows (in the canvas, marked for editing in place). */
  w: (field: string) => ReactNode;
}

export interface BasicWidgetProps {
  section: SiteSection;
  lang: Lang;
  editing: boolean;
  text: TextOf;
  item: (index: number) => TextOf;
}

const iconOf = (name: string | undefined, fallback: IconName): IconName => ((ICON_NAMES as readonly string[]).includes(name ?? "") ? (name as IconName) : fallback);

/** A site path in the page's language (/pricing is /ar/pricing on an Arabic page); an https address as it is. */
export function siteHref(lang: Lang, link: string): string {
  return isSitePath(link) ? localePath(lang, link) : link;
}

/** Paragraphs from a text with blank lines between them; in the canvas one block, edited as it is. */
function Paragraphs({ text, field, editing }: { text: TextOf; field: string; editing: boolean }) {
  if (editing) return <p className="whitespace-pre-line">{text.w(field)}</p>;
  return text
    .v(field)
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p, i) => (
      <p key={i} className="whitespace-pre-line">
        {p}
      </p>
    ));
}

function Heading({ section, text }: BasicWidgetProps) {
  const Tag = section.style.level;
  return (
    <div className="se-wrap">
      <Tag className={`se-h se-${section.style.level}`}>{text.w("text")}</Tag>
    </div>
  );
}

function Text({ text, editing }: BasicWidgetProps) {
  return (
    <div className="se-wrap">
      <div className="se-txt">
        <Paragraphs text={text} field="text" editing={editing} />
      </div>
    </div>
  );
}

function Picture({ text, editing }: BasicWidgetProps) {
  const src = text.v("src");
  const usable = SITE_IMAGE_PATH.test(src) || src.startsWith("https://");
  const caption = text.v("caption");
  return (
    <div className="se-wrap">
      <figure className="m-0">
        {usable ? (
          <span className="se-media">
            {/* An uploaded image or an https address the team chose; its size isn't known ahead. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src} alt={text.v("alt")} loading="lazy" decoding="async" />
          </span>
        ) : editing ? (
          <span className="se-empty" data-se-image="">
            <Icon name="image" size={32} />
            Choose an image in the panel, or drop one here
          </span>
        ) : null}
        {caption || (editing && usable) ? <figcaption className="se-cap">{text.w("caption")}</figcaption> : null}
      </figure>
    </div>
  );
}

function Button({ lang, text, editing }: BasicWidgetProps) {
  const label = text.v("label");
  const link = text.v("link");
  if (!label && !editing) return null;
  const href = link ? siteHref(lang, link) : "#";
  const inner = (
    <>
      {text.w("label")}
      <Icon name="arrow_forward" size={20} />
    </>
  );
  return (
    <div className="se-wrap">
      <div className="se-row">
        {isSitePath(link) ? (
          <Link href={href} className="se-btn">
            {inner}
          </Link>
        ) : (
          <a href={href} className="se-btn" rel="noopener">
            {inner}
          </a>
        )}
      </div>
    </div>
  );
}

function Columns({ section, item }: BasicWidgetProps) {
  return (
    <div className="se-wrap">
      <div className="se-cols">
        {section.items.map((it, index) => {
          const t = item(index);
          return (
            <div key={it.id}>
              <FeatureIcon name={iconOf(it.icon, "star")} />
              <h3>{t.w("title")}</h3>
              {t.v("text") ? <p>{t.w("text")}</p> : null}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function IconList({ section, item }: BasicWidgetProps) {
  return (
    <div className="se-wrap">
      <ul className="se-list">
        {section.items.map((it, index) => (
          <li key={it.id}>
            <span className="se-ic">
              <Icon name={iconOf(it.icon, "check")} size={19} />
            </span>
            <span>{item(index).w("text")}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Video({ text, editing }: BasicWidgetProps) {
  const url = text.v("url");
  const id = youTubeId(url);
  const title = text.v("title") || "Video";
  const caption = text.v("caption");
  let media: ReactNode = null;
  if (id) media = <iframe src={`https://www.youtube-nocookie.com/embed/${id}`} title={title} loading="lazy" allow="encrypted-media; picture-in-picture; fullscreen" referrerPolicy="strict-origin-when-cross-origin" />;
  else if (isVideoFile(url)) media = <video src={url} controls preload="metadata" title={title} />;
  if (!media && !editing) return null;
  return (
    <div className="se-wrap">
      <figure className="m-0">
        {media ? (
          <span className="se-media">{media}</span>
        ) : (
          <span className="se-empty">
            <Icon name="smart_display" size={32} />
            Add a YouTube link in the panel
          </span>
        )}
        {caption ? <figcaption className="se-cap">{text.w("caption")}</figcaption> : null}
      </figure>
    </div>
  );
}

function Spacer() {
  return <div className="se-space" aria-hidden="true" />;
}

function Divider() {
  return (
    <div className="se-wrap">
      <hr className="se-hr" />
    </div>
  );
}

export const BASIC_WIDGETS: Record<string, (props: BasicWidgetProps) => ReactNode> = {
  heading: Heading,
  text: Text,
  image: Picture,
  button: Button,
  columns: Columns,
  iconList: IconList,
  video: Video,
  spacer: Spacer,
  divider: Divider,
};
