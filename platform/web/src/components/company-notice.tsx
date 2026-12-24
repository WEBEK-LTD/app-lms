/** 292 The company that runs Yallapp, under a footer (lib/company.ts › companyNotice): the building's number ("167-169") stays on one line. */
export function CompanyNotice({ text, className = "" }: { text: string; className?: string }) {
  return (
    <p className={`m-0 text-[13px] leading-relaxed ${className}`}>
      {text.split(/(\d+-\d+)/).map((part, i) =>
        i % 2 ? (
          <span key={i} className="whitespace-nowrap">
            {part}
          </span>
        ) : (
          part
        ),
      )}
    </p>
  );
}
