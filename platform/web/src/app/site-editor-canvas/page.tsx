import type { Metadata } from "next";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import { isLang } from "@/lib/reviews/reviews";
import { requireAdmin } from "@/lib/auth/session";
import { getStore } from "@/lib/data";
import { builtInDocument, checkSiteDocument } from "@/lib/site-editor/document";
import { editablePage } from "@/lib/site-editor/pages";
import { SiteSections } from "@/site/editor/render";
import { StoryEffects } from "@/site/story/effects";
import { CanvasShell } from "./shell";
import "./canvas.css";

/**
 * 281 The site editor's canvas: the page as visitors get it, drawn by the
 * site's own widgets (src/site/editor), in a frame of the editor
 * (app/admin/site-editor) at the device's width, with the site's real CSS.
 * Admin-only, never indexed, framed only by this origin (next.config.ts,
 * src/proxy.ts). The editor sends its working copy with postMessage; the
 * canvas draws it and sends back what was clicked, typed and dropped.
 */

export const metadata: Metadata = { title: "Site editor canvas", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function SiteEditorCanvasPage({ searchParams }: PageProps<"/site-editor-canvas">) {
  await requireAdmin();
  const params = await searchParams;
  const page = editablePage(params.page)?.key ?? "home";
  const lang = isLang(params.lang) ? params.lang : "en";
  const record = await (await getStore()).getSitePage(page);
  const saved = checkSiteDocument(record?.draft ?? record?.published ?? null, page);
  const doc = saved.ok ? saved.doc : builtInDocument(page);
  return (
    <div className="bg-white" data-home="" data-se-canvas="">
      <div data-se-part="header">
        <SiteHeader current="home" lang={lang} />
      </div>
      <CanvasShell page={page} lang={lang}>
        <SiteSections doc={doc} lang={lang} page={page} editing />
      </CanvasShell>
      <div data-se-part="footer">
        <SiteFooter full lang={lang} />
      </div>
      <StoryEffects root="[data-home]" />
    </div>
  );
}
