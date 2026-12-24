import type { Lang } from "@/i18n/config";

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
    text.replace(/WhatsApp['’]tan (?=(?:bize )?yazın|sorun)/g, (_, at: number) => {
      // A capital where the sentence starts with it: "WhatsApp'tan bize yazın" → "E-postayla bize yazın".
      const before = text.slice(0, at).replace(/<\/?\w+>/g, "").trimEnd();
      return !before || /[.!?:]$/.test(before) ? "E-postayla " : "e-postayla ";
    }),
};

/** A text of the dashboard in its language, asking for an email where it asked for a WhatsApp message. */
export function askByEmail(lang: Lang, text: string): string {
  return BY_EMAIL[lang](text);
}
