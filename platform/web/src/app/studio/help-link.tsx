import type { CSSProperties } from "react";
import { ourPages, supportContact } from "@/lib/agencies/current";
import { dashboardText } from "@/lib/dashboard-lang";
import { Glyph } from "./editor/shared";

/** "Help" on Studio's bar and in its account menu: our guide to Studio, 92.14 or the client's agency under white label. */
export async function StudioHelpLink({ className, style }: { className: string; style: CSSProperties }) {
  const { t, lang } = await dashboardText();
  const guide = (await ourPages(lang))("/docs/yallapp-studio");
  const out = guide ? { href: guide } : { href: (await supportContact()).url, target: "_blank", rel: "noopener noreferrer" };
  return (
    <a {...out} className={className} style={style}>
      <Glyph name="help" size={18} />
      {t("studio.help")}
    </a>
  );
}
