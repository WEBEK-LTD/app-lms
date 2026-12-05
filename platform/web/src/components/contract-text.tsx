import { contractBlocks } from "@/lib/contracts/template";

/**
 * 252 A contract version's words as the PDF has them: headings, points and
 * paragraphs, in the contract's own direction (the admin's preview, the
 * signing page, Dashboard › Contracts).
 */
export function ContractText({ body, lang }: { body: string; lang: string }) {
  const blocks = contractBlocks(body);
  return (
    <div lang={lang} dir={lang === "ar" ? "rtl" : "ltr"} data-contract-text="" className="flex flex-col gap-2 text-[15px] leading-relaxed text-ink">
      {blocks.map((block, i) =>
        block.kind === "heading" ? (
          <h3 key={i} className="m-0 mt-4 text-[17px] font-bold first:mt-0">
            {block.text}
          </h3>
        ) : block.kind === "point" ? (
          <p key={i} className="m-0 flex gap-2 ps-1">
            <span aria-hidden="true" className="text-muted">
              •
            </span>
            <span className="min-w-0 flex-1 break-words">{block.text}</span>
          </p>
        ) : (
          <p key={i} className="m-0 break-words">
            {block.text}
          </p>
        ),
      )}
    </div>
  );
}
