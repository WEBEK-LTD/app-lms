import { Suspense } from "react";
import { requireAdmin } from "@/lib/auth/session";
import { SeoNote, SeoTabs } from "./tabs";

/** 269 Admin › SEO: the title, what the bot does, and the tabs. */
export default async function SeoLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin("view");
  return (
    <>
      <div className="flex flex-col gap-1.5">
        <h1 className="m-0 text-[28px] font-extrabold">SEO</h1>
        <span className="max-w-[860px] text-[15px] text-muted">
          The public website&apos;s titles and descriptions in English, Arabic and Turkish. The SEO bot checks every page of the sitemap each day, fixes what its rules can,
          brings in the words people search for and competitors use, and logs every change with an undo. It never touches the dashboard, sign-in or payment pages.
        </span>
      </div>
      <SeoTabs />
      <Suspense fallback={null}>
        <SeoNote />
      </Suspense>
      {children}
    </>
  );
}
