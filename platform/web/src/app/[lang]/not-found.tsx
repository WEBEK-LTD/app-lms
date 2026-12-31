import { WhatsAppMark } from "@/components/brand-marks";
import { LocalizedNotFound, type NotFoundText } from "@/components/localized-not-found";
import { languageLabels } from "@/components/site-chrome";
import { btn } from "@/components/ui";
import { WhatsAppLink } from "@/components/whatsapp-link";
import { LANGS, messagesFor, type Lang } from "@/i18n";
import { companyNotice, legalLine } from "@/lib/company";
import { getContact } from "@/lib/contact";
import { siteNavFor } from "@/lib/site-nav";
import { siteRegularOpen } from "@/lib/studio-only";

/**
 * 55 "Page not found" under /ar and /tr, and in English for any other first
 * segment (/xyz). A not-found page gets no route parameters, so each
 * language's few words go to the page, which shows the one of its address.
 */
export default async function NotFound() {
  const [{ lines }, regular] = await Promise.all([getContact(), siteRegularOpen()]);
  const texts = Object.fromEntries(
    LANGS.map((lang): [Lang, NotFoundText] => {
      const m = messagesFor(lang);
      return [
        lang,
        {
          nav: siteNavFor(lang, m.nav, regular),
          labels: m.nav,
          languages: languageLabels(lang),
          title: m.notFound.title,
          text: m.notFound.text,
          home: m.notFound.home,
          guides: m.notFound.guides,
          // 299.8 Drawn here: the mark's file would bring every language's messages to the browser.
          message: (
            <WhatsAppLink lines={lines} className={`${btn.secondary} h-[50px] flex-[1_1_240px]`}>
              <WhatsAppMark size={20} />
              {m.common.messageWhatsApp}
            </WhatsAppLink>
          ),
          legalLine: legalLine(),
          company: companyNotice(lang),
        },
      ];
    }),
  ) as Record<Lang, NotFoundText>;
  return <LocalizedNotFound texts={texts} />;
}
