"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { HelpLinks } from "@/lib/docs/help";
import { matchHelp } from "@/lib/docs/help-match";
import { Icon } from "./icon";

const LOOK = "inline-flex items-center gap-1.5 self-end text-sm font-semibold text-muted no-underline hover:text-midnight";

/**
 * 93.2 Help with this page: its documentation article, in the dashboard's
 * language, in a new tab. 92.14 A white-labelled agency's client asks its
 * agency instead (`ask`, its WhatsApp or email): our guides aren't theirs.
 */
export function PageHelp({ help, label }: { help: { links: HelpLinks } | { ask: string }; label: string }) {
  const pathname = usePathname();
  if ("ask" in help) {
    return (
      <a href={help.ask} target="_blank" rel="noopener noreferrer" data-page-help="agency" className={LOOK}>
        <Icon name="help" size={18} />
        {label}
      </a>
    );
  }
  const slug = matchHelp(help.links.prefixes, pathname);
  const article = slug ? help.links.articles[slug] : null;
  if (!article) return null;
  return (
    <Link href={article.href} target="_blank" title={article.title} data-page-help={slug} className={LOOK}>
      <Icon name="help" size={18} />
      {label}
    </Link>
  );
}
