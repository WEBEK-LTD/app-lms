import type { ReactNode } from "react";
import type { Lang } from "@/i18n";

/**
 * 281 part 5: the frame around a page template's sections (src/site/page-templates.tsx):
 * each kind's own (its header, wrappers, structured data and footer), on the
 * public page around its `<main>`, and in the site editor's canvas around the
 * canvas's own `<main>` (no structured data there; the header and footer
 * marked as the parts every page shares).
 */
export interface FrameProps {
  lang: Lang;
  item?: string;
  now?: Date;
  canvas?: boolean;
  children: ReactNode;
}

/** The header or the footer, marked in the canvas as the parts every page shares. */
export function FramePart({ canvas, part, children }: { canvas?: boolean; part: "header" | "footer"; children: ReactNode }) {
  return canvas ? <div data-se-part={part}>{children}</div> : children;
}

/** The page's `<main>` on the site; in the canvas its own `<main>` is the sections'. */
export function FrameMain({ canvas, className, children }: { canvas?: boolean; className?: string; children: ReactNode }) {
  return canvas ? children : <main className={className}>{children}</main>;
}
