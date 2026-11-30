import type { ReactNode } from "react";
import { parseMarkdown, type Block, type Inline } from "@/lib/content/markdown";

/**
 * 231 What members write (questions, answers, replies, tutorials), from the
 * site's small Markdown (lib/content/markdown.ts: no HTML, links limited to
 * safe addresses), with every link marked as the member's own:
 * rel="nofollow ugc noopener", so it lends the site's standing to no one
 * and opens nothing with access to this page.
 */
function inline(nodes: Inline[]): ReactNode {
  return nodes.map((n, i) => {
    switch (n.t) {
      case "text":
        return n.v;
      case "strong":
        return <b key={i}>{inline(n.c)}</b>;
      case "em":
        return <em key={i}>{inline(n.c)}</em>;
      case "code":
        return <code key={i}>{n.v}</code>;
      case "br":
        return <br key={i} />;
      case "link":
        return (
          <a key={i} href={n.href} rel="nofollow ugc noopener">
            {inline(n.c)}
          </a>
        );
    }
  });
}

/**
 * The Yallapp Team's starter screenshots (public/community/starter), written
 * as ![alt](…/community/starter/name.png): shown from this site's own
 * public folder whatever host the address names, so no other image is
 * ever loaded from what someone writes.
 */
const STARTER_IMAGE = /^(?:https?:\/\/[^/]+)?(\/community\/starter\/[a-z0-9-]+\.(?:png|jpe?g|webp))$/;

function starterImage(nodes: Inline[]): { src: string; alt: string } | null {
  if (nodes.length !== 2 || nodes[0]!.t !== "text" || nodes[0]!.v.trim() !== "!" || nodes[1]!.t !== "link") return null;
  const link = nodes[1]!;
  const src = STARTER_IMAGE.exec(link.href)?.[1];
  if (!src) return null;
  const alt = link.c.map((n) => (n.t === "text" ? n.v : "")).join("");
  return { src, alt };
}

function blocks(list: Block[]): ReactNode {
  return list.map((b, i) => {
    switch (b.t) {
      case "p": {
        const image = starterImage(b.c);
        // eslint-disable-next-line @next/next/no-img-element
        if (image) return <figure key={i} className="cm-shot"><img src={image.src} alt={image.alt} loading="lazy" decoding="async" style={{ maxWidth: "100%", height: "auto", borderRadius: 12, border: "1px solid var(--cm-line, #e4ded3)" }} /></figure>;
        return <p key={i}>{inline(b.c)}</p>;
      }
      case "h":
        return b.level === 2 ? <h2 key={i}>{inline(b.c)}</h2> : b.level === 3 ? <h3 key={i}>{inline(b.c)}</h3> : <h4 key={i}>{inline(b.c)}</h4>;
      case "ul":
        return <ul key={i}>{b.items.map((item, j) => <li key={j}>{inline(item)}</li>)}</ul>;
      case "ol":
        return <ol key={i} start={b.start}>{b.items.map((item, j) => <li key={j}>{inline(item)}</li>)}</ol>;
      case "quote":
        return <blockquote key={i}>{blocks(b.blocks)}</blockquote>;
      case "pre":
        return <pre key={i}><code>{b.v}</code></pre>;
      case "hr":
        return <hr key={i} />;
    }
  });
}

export function MemberMarkdown({ source }: { source: string }) {
  return <>{blocks(parseMarkdown(source))}</>;
}
