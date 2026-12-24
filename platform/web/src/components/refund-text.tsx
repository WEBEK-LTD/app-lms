import { richText } from "@/i18n/rich";
import { ourPages, supportContact } from "@/lib/agencies/current";
import { withoutSentence } from "@/lib/agencies/support";
import { dashboardText } from "@/lib/dashboard-lang";
import { pagesText } from "./pages-text";

/**
 * What deleting an app or the account does to its plan, ending with our
 * Refund policy (`<refund>`). 92.14 A white-labelled agency's client isn't
 * sent there: payments stay paid, and it asks its agency about a refund.
 */
export async function RefundText({ text }: { text: string }) {
  const { t, lang } = await dashboardText();
  const refund = (await ourPages(lang))("/refund");
  if (refund) return pagesText(text, { refund }, { className: "font-semibold" });
  const support = await supportContact();
  return (
    <>
      {withoutSentence(text, "refund")}{" "}
      {richText(t("account.refundAsk"), {
        ask: (chunk) => (
          <a href={support.url} target="_blank" rel="noopener noreferrer" className="font-semibold">
            {chunk}
          </a>
        ),
      })}
    </>
  );
}
