import type { Metadata } from "next";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import { isLang } from "@/lib/reviews/reviews";
import { requireAdmin } from "@/lib/auth/session";
import { getStore } from "@/lib/data";
import { builtInDocument } from "@/lib/site-editor/document";
import { isMarketingPage, PAGE_FRAMES } from "@/lib/site-editor/marketing";
import { editorDocument, editorPage } from "@/lib/site-editor/registry";
import { isPageTemplate, isTemplateEditorPage, TEMPLATE_ITEM_NOUN } from "@/lib/site-editor/templates";
import { isProductPage, PRODUCT_FRAMES } from "@/lib/site-editor/products";
import { SiteSections } from "@/site/editor/render";
import { ProductCanvasFrame } from "@/site/product-frame";
import { StoryEffects } from "@/site/story/effects";
import { templateCanvasMain, TemplateCanvasFrame } from "@/site/template-canvas";
import { templateItems } from "@/site/template-items";
import { CanvasShell } from "./shell";
import "./canvas.css";

/**
 * 281 The site editor's canvas: the page as visitors get it, drawn by the
 * site's own widgets (src/site/editor), in a frame of the editor
 * (app/admin/site-editor) at the device's width, with the site's real CSS.
 * Admin-only, never indexed, framed only by this origin (next.config.ts,
 * src/proxy.ts). The editor sends its working copy with postMessage; the
 * canvas draws it and sends back what was clicked, typed and dropped.
 * Part 2: the header and footer (shared by every page) are edited here on
 * their own, the page between them a placeholder; on a page's canvas they
 * are marked "every page" and open their own editing when clicked.
 */

export const metadata: Metadata = { title: "Site editor canvas", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

/** Between the header and the footer while one of them is edited: where each page's own sections go. */
function PagePlaceholder({ part }: { part: "header" | "footer" }) {
  return (
    <div className="mx-auto max-w-[1160px] px-4 py-16 sm:px-6" data-se-placeholder="">
      <div className="flex flex-col items-center gap-2 rounded-2xl border-2 border-dashed border-line px-6 py-14 text-center text-muted">
        <b className="text-midnight">Each page&apos;s own sections show here</b>
        <span>The {part} is the same on every page of the site, in every language.</span>
      </div>
    </div>
  );
}

export default async function SiteEditorCanvasPage({ searchParams }: PageProps<"/site-editor-canvas">) {
  await requireAdmin();
  const params = await searchParams;
  const store = await getStore();
  const page = (await editorPage(params.page, store)) ?? (await editorPage("home", store))!;
  const lang = isLang(params.lang) ? params.lang : "en";
  const record = await store.getSitePage(page.key);
  const doc = editorDocument(page.key, record) ?? builtInDocument(page.key);
  if (page.key === "header" || page.key === "footer") {
    return (
      <div className="bg-white" data-home="" data-se-canvas="">
        {page.key === "header" ? (
          <CanvasShell page={page.key} lang={lang} part>
            <SiteHeader lang={lang} doc={doc} />
          </CanvasShell>
        ) : (
          <div data-se-part="header">
            <SiteHeader current="home" lang={lang} />
          </div>
        )}
        <PagePlaceholder part={page.key} />
        {page.key === "footer" ? (
          <CanvasShell page={page.key} lang={lang} part>
            <SiteFooter full lang={lang} doc={doc} />
          </CanvasShell>
        ) : (
          <div data-se-part="footer">
            <SiteFooter full lang={lang} />
          </div>
        )}
      </div>
    );
  }
  const key = page.key;
  // 281 part 5: a page template in its own frame, showing the item the editor picked (else the first), or an index page of one.
  if (isTemplateEditorPage(key)) {
    const items = await templateItems(key);
    const item = (items.find((i) => i.id === params.item) ?? items[0])?.id;
    const now = new Date();
    return (
      <div data-se-canvas="">
        {isPageTemplate(key) && !item ? (
          <p className="m-0 bg-peach px-4 py-3 text-center text-[15px] font-semibold text-midnight" data-se-no-item="">
            There is no {TEMPLATE_ITEM_NOUN[key]} to show this template with yet. Its sections show once there is one.
          </p>
        ) : null}
        <TemplateCanvasFrame page={key} lang={lang} item={item} now={now}>
          <CanvasShell page={key} lang={lang} item={item} className={templateCanvasMain(key, item)}>
            <SiteSections doc={doc} lang={lang} page={key} item={item} now={now} editing />
          </CanvasShell>
        </TemplateCanvasFrame>
      </div>
    );
  }
  // 281 A marketing page's frame, as visitors get it (src/site/marketing-frame.tsx): its header and the class around its sections.
  // 281 Part 4: a product page's too (src/site/product-frame.tsx), and what its sections sit in.
  const frame = isMarketingPage(key) ? PAGE_FRAMES[key] : isProductPage(key) ? PRODUCT_FRAMES[key] : null;
  const canvas = (
    <CanvasShell page={key} lang={lang}>
      <SiteSections doc={doc} lang={lang} page={key} editing />
    </CanvasShell>
  );
  const shell = isProductPage(key) ? <ProductCanvasFrame page={key} lang={lang}>{canvas}</ProductCanvasFrame> : canvas;
  return (
    <div className="bg-white" data-home="" data-se-canvas="">
      <div data-se-part="header">
        {/* Part 2: a page made from scratch has no link of the menu marked. */}
        <SiteHeader current={frame ? frame.current : key === "home" ? "home" : undefined} lang={lang} night={Boolean(frame?.night)} />
      </div>
      {frame?.className ? <div className={frame.className}>{shell}</div> : shell}
      <div data-se-part="footer">
        <SiteFooter full lang={lang} />
      </div>
      <StoryEffects root="[data-home]" />
    </div>
  );
}
