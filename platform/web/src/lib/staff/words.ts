import type { Lang } from "@/i18n/config";

/** 301 What the team's pushes say, in the person's language. `{x}` is filled in. */
const WORDS = {
  en: {
    mails: "{count} new emails",
    noSubject: "(no subject)",
    client: "New client: {name}",
    clientBody: "Just signed up on Yallapp.",
    clients: "{count} new clients",
    payment: "Payment: {amount}",
    build: "A build didn't finish",
    publishing: "Ready to publish: {app}",
    publishingAsked: "Asked us to publish: {app}",
    call: "{name} asked for a call",
    callBody: "{date} at {time}",
  },
  ar: {
    mails: "{count} رسايل جديدة",
    noSubject: "(من غير عنوان)",
    client: "عميل جديد: {name}",
    clientBody: "سجّل حالًا على Yallapp.",
    clients: "{count} عملاء جداد",
    payment: "دفعة: {amount}",
    build: "نسخة ماكملتش",
    publishing: "جاهز للنشر: {app}",
    publishingAsked: "طلب ننشره: {app}",
    call: "{name} طلب مكالمة",
    callBody: "{date} الساعة {time}",
  },
  tr: {
    mails: "{count} yeni e-posta",
    noSubject: "(konu yok)",
    client: "Yeni müşteri: {name}",
    clientBody: "Yallapp'e az önce kaydoldu.",
    clients: "{count} yeni müşteri",
    payment: "Ödeme: {amount}",
    build: "Bir derleme tamamlanmadı",
    publishing: "Yayına hazır: {app}",
    publishingAsked: "Yayınlamamızı istedi: {app}",
    call: "{name} görüşme istedi",
    callBody: "{date}, {time}",
  },
} as const satisfies Record<Lang, Record<string, string>>;

export type StaffWord = keyof (typeof WORDS)["en"];

export function staffWord(lang: Lang, key: StaffWord, values: Record<string, string | number> = {}): string {
  // A name with a "{" in it is never read as another place to fill.
  return WORDS[lang][key].replace(/\{(\w+)\}/g, (all, name: string) => (name in values ? String(values[name]) : all));
}
