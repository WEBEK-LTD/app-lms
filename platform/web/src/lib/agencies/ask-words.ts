import type { Lang } from "@/i18n/config";

/** What comes before a sentence's first word: nothing or the end of the one before it, then only spaces and a link's own tags. */
const STARTS_SENTENCE = /(?:^|[.!?:])(?:\s|<\/?\w+>)*$/;

/**
 * 92.14 The dashboard asks people to "message us on WhatsApp" in many of its
 * texts. A white-labelled agency may have given its clients only an email:
 * for them the same sentence says "by email". Only the words that ask people
 * to write to us change; a text about our own message to them ("Our team
 * will message you on WhatsApp") stays. Free of server imports: the pages in
 * the browser use it too.
 */
const BY_EMAIL: Record<Lang, (text: string) => string> = {
  en: (text) => text.replace(/\b(message|ask) (us|our team|Yallapp) on WhatsApp\b/gi, "$1 $2 by email"),
  ar: (text) =>
    text
      .replace(/(راسلنا|كلّمنا|كلمنا|ابعتلنا) على WhatsApp/g, "راسلنا بالبريد الإلكتروني")
      .replace(/(اسألنا|راسل فريقنا|راسل Yallapp) على WhatsApp/g, "$1 بالبريد الإلكتروني"),
  tr: (text) =>
    // A capital where the sentence starts with it, its link's tag before it or not: "<wa>WhatsApp'tan bize yazın</wa>" → "<wa>E-postayla bize yazın</wa>".
    text.replace(/WhatsApp['’]tan (?=(?:bize )?yazın|sorun)/g, (_, at: number) => (STARTS_SENTENCE.test(text.slice(0, at)) ? "E-postayla " : "e-postayla ")),
};

/** A text of the dashboard in its language, asking for an email where it asked for a WhatsApp message. */
export function askByEmail(lang: Lang, text: string): string {
  return BY_EMAIL[lang](text);
}
