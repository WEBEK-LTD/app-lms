import type { Strings } from "../types";

/** 315 The website's pages inside Yallapp Business. */
export const en = {
  onWebsite: "This is on Yallapp's website",
  onWebsiteText: "Your plan and what you order from Yallapp are managed on the website, from any browser. Everything else stays here.",
} as const;

export const ar: Strings<typeof en> = {
  onWebsite: "هذا الجزء في موقع Yallapp",
  onWebsiteText: "تُدار باقتك وما تطلبه من Yallapp على الموقع من أي متصفح. وكل ما عدا ذلك متاح هنا.",
};

export const tr: Strings<typeof en> = {
  onWebsite: "Bu bölüm Yallapp'ın sitesinde",
  onWebsiteText: "Planınız ve Yallapp'tan sipariş ettikleriniz herhangi bir tarayıcıdan sitede yönetilir. Geri kalan her şey burada.",
};
