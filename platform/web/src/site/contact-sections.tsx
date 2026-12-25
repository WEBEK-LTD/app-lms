import type { ReactNode } from "react";
import Link from "next/link";
import { Icon } from "@/components/icon";
import type { IconName } from "@/components/icon-names";
import { JsonLdScript } from "@/components/json-ld";
import { MarkdownBlocks } from "@/components/markdown";
import { MoreLink, Section } from "@/components/marketing";
import { WhatsAppMark } from "@/components/brand-marks";
import { getSiteContent } from "@/lib/content/get";
import { fillValues, headingId } from "@/lib/content/markdown";
import { parseFaq } from "@/lib/content/site";
import { COMPANY } from "@/lib/company";
import { getContact, type Contact } from "@/lib/contact";
import { whatsappList } from "@/lib/contact-lines";
import { sumFor } from "@/lib/i18n/sums";
import { blocksText, faqLd } from "@/lib/seo";
import { messagesFor, type Lang } from "@/i18n";
import { localePath } from "@/i18n/paths";
import { richText } from "@/i18n/rich";
import { PageTitleBand, titleWords, type PageSection, type PageSectionProps } from "./marketing-frame";

/**
 * 281 The Contact and FAQ pages' sections (55, in any language), each on
 * its own: the pages in code show them in their order with their built-in
 * texts (src/site/contact.tsx), and the site editor's widgets are these
 * same sections, their texts changed where the team changed them
 * (lib/site-editor/marketing.ts). The contact details and their links
 * (Admin › Settings) and the FAQ's questions (Admin › Website content)
 * stay where they are.
 */

type Channel = { id: "whatsapp" | "email"; icon: IconName; title: ReactNode; text: ReactNode; links: { href: string; label: string; note?: string; region?: string }[] };

const channels = (contact: Contact, lang: Lang, w: PageSectionProps["w"]): Channel[] => {
  const all = messagesFor(lang);
  return [
    {
      id: "whatsapp",
      icon: "chat",
      title: w("whatsappTitle"),
      text: w("whatsappText"),
      // 72, 294 The numbers, each with where it's for.
      links: whatsappList(contact.lines, all.common, lang).map((line) => ({ href: line.url, label: line.display, note: line.label, region: line.region })),
    },
    { id: "email", icon: "mail", title: w("emailTitle"), text: w("emailText"), links: [{ href: `mailto:${contact.email}`, label: contact.email }] },
  ];
};

/* ===== Contact ===== */

export function ContactTitle({ w, v }: PageSectionProps) {
  return <PageTitleBand w={w} v={v} />;
}

/** WhatsApp and email: their titles and texts from the editor, the numbers, the address and the links from Admin › Settings. */
export async function ContactChannels({ lang, w }: PageSectionProps) {
  const list = channels(await getContact(), lang, w);
  return (
    <Section>
      <div className="grid max-w-[900px] gap-5 [grid-template-columns:repeat(auto-fit,minmax(min(320px,100%),1fr))]">
        {list.map((channel) => (
          <div key={channel.id} className="flex flex-col gap-3 rounded-2xl border border-line p-6 sm:p-7">
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-ivory text-midnight">
              {channel.id === "whatsapp" ? <WhatsAppMark size={26} /> : <Icon name={channel.icon} size={26} />}
            </span>
            <h2 className="m-0 text-xl font-bold">{channel.title}</h2>
            <p className="m-0 text-[15px] leading-relaxed text-ink-4">{channel.text}</p>
            <div className="mt-auto flex flex-col gap-2">
              {channel.links.map((link) => (
                <a key={link.href} href={link.href} className="flex flex-wrap items-baseline gap-x-2 text-lg font-bold" data-whatsapp={link.region}>
                  <bdi dir="ltr">{link.label}</bdi>
                  {link.note ? <span className="text-sm font-semibold text-ink-4">{link.note}</span> : null}
                </a>
              ))}
            </div>
          </div>
        ))}
      </div>
    </Section>
  );
}

/** Where the team is, and the way in for clients. The company's own address, its registered office in London, is under the footer. */
export function ContactCompany({ lang, w }: PageSectionProps) {
  const m = messagesFor(lang).contact;
  return (
    <Section tinted>
      <div className="flex max-w-[900px] flex-wrap gap-5">
        <div className="flex flex-[1_1_320px] gap-4 rounded-2xl border border-line bg-white p-6">
          <Icon name="location_on" size={26} className="flex-none" />
          <div className="flex flex-col gap-1 text-[15px]">
            <h2 className="m-0 text-lg font-bold">{COMPANY.name}</h2>
            <span>{w("place")}</span>
            <span className="text-ink-4">{w("worldwide")}</span>
          </div>
        </div>
      </div>
      <p className="m-0 max-w-[900px] text-[15px] text-ink-4">
        {richText(m.client, {
          signIn: (chunk) => <Link href={localePath(lang, "/sign-in")}>{chunk}</Link>,
          docs: (chunk) => <Link href={localePath(lang, "/docs")}>{chunk}</Link>,
        })}
      </p>
    </Section>
  );
}

/* ===== FAQ ===== */

export function FaqTitle({ w, v }: PageSectionProps) {
  return <PageTitleBand w={w} v={v} />;
}

/** The questions and answers, from Admin › Website content › FAQ, with their structured data for search results. */
export async function FaqList({ lang, w }: PageSectionProps) {
  const [contact, text] = await Promise.all([getContact(), getSiteContent("faq", lang)]);
  const { international, turkiye, egypt } = contact.lines;
  // 299.7 The answers can show the contact details from Settings, as the legal pages do; in Arabic a phone's "+" keeps its place.
  const entries = fillValues(text.entries!, {
    contact_email: contact.email,
    contact_whatsapp: sumFor(lang, international.display),
    contact_whatsapp_url: international.url,
    contact_whatsapp_turkiye: sumFor(lang, turkiye.display),
    contact_whatsapp_turkiye_url: turkiye.url,
    contact_whatsapp_egypt: sumFor(lang, egypt.display),
    contact_whatsapp_egypt_url: egypt.url,
  });
  const groups = parseFaq(entries);
  const m = messagesFor(lang);
  return (
    <>
      <JsonLdScript
        data={faqLd(
          groups.flatMap((g) => g.items.map((item) => ({ question: item.question, answer: blocksText(item.answer) }))),
          lang === "en" ? undefined : lang,
        )}
      />
      <Section narrow>
        <nav aria-label={m.faq.topics} className="flex flex-wrap gap-2">
          {groups.map((group, i) => (
            <a
              key={`${i}-${group.title}`}
              href={`#${headingId(group.title)}`}
              className="rounded-full border border-line bg-white px-3.5 py-1.5 text-sm font-semibold text-midnight no-underline transition-colors hover:border-midnight hover:text-midnight"
            >
              {group.title}
            </a>
          ))}
        </nav>
        {groups.map((group, groupIndex) => (
          <div key={`${groupIndex}-${group.title}`} className="flex flex-col gap-4">
            <h2 id={headingId(group.title)} className="m-0 scroll-mt-4 pt-4 text-2xl font-extrabold tracking-[-0.4px]">
              {group.title}
            </h2>
            {group.items.map((item, index) => (
              <details
                key={`${index}-${item.question}`}
                open={groupIndex === 0 && index === 0}
                className="group rounded-2xl border border-line bg-white transition-colors duration-200 open:border-line-strong hover:border-line-strong"
              >
                <summary className="flex items-center justify-between gap-4 rounded-2xl px-5 py-[18px] text-[17px] leading-snug font-bold sm:px-6">
                  {item.question}
                  <span className="flex h-8 w-8 flex-none items-center justify-center rounded-full bg-sand transition-colors group-open:bg-midnight group-open:text-white">
                    <Icon name="expand_more" size={22} className="transition-transform duration-200 group-open:rotate-180" />
                  </span>
                </summary>
                <div className="flex flex-col gap-3 px-5 pb-5 text-[15px] leading-relaxed text-ink-4 sm:px-6 [&_p]:m-0 [&_ul]:m-0 [&_ul]:ps-5">
                  <MarkdownBlocks blocks={item.answer} lang={lang} />
                </div>
              </details>
            ))}
          </div>
        ))}
        <MoreLink href={localePath(lang, "/docs")}>{w("more")}</MoreLink>
      </Section>
    </>
  );
}

/* ===== The editor's widgets ===== */

/** 281 The two pages' sections by the editor's widget (lib/site-editor/marketing.ts). */
export const CONTACT_SECTION_COMPONENTS: Record<string, PageSection> = {
  contactTitle: ContactTitle,
  contactChannels: ContactChannels,
  contactCompany: ContactCompany,
  faqTitle: FaqTitle,
  faqList: FaqList,
};

export async function contactWords(lang: Lang): Promise<Record<string, Record<string, string>>> {
  const text = await getSiteContent("contact", lang);
  const m = messagesFor(lang).contact;
  return {
    contactTitle: titleWords(text),
    contactChannels: { whatsappTitle: m.whatsappTitle, whatsappText: m.whatsappText, emailTitle: m.emailTitle, emailText: m.emailText },
    contactCompany: { place: m.basedIn, worldwide: m.worldwide },
  };
}

export async function faqWords(lang: Lang): Promise<Record<string, Record<string, string>>> {
  const text = await getSiteContent("faq", lang);
  return { faqTitle: titleWords(text), faqList: { more: messagesFor(lang).common.readDocs } };
}
