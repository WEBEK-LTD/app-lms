import type { ReactNode } from "react";

/** 292 The company that runs Yallapp, under a footer (lib/company.ts › companyNotice). */
export function CompanyNotice({ text, className = "" }: { text: string; className?: string }) {
  return (
    <p className={`m-0 text-[13px] leading-relaxed ${className}`}>
      <OfficeText text={text} />
    </p>
  );
}

/** 292 A text with the registered office in it: the building's number ("167-169") stays on one line. The site editor's canvas passes its own marked text, left as it is. */
export function OfficeText({ text }: { text: ReactNode }) {
  if (typeof text !== "string") return text;
  return text.split(/(\d+-\d+)/).map((part, i) =>
    i % 2 ? (
      <span key={i} className="whitespace-nowrap">
        {part}
      </span>
    ) : (
      part
    ),
  );
}
