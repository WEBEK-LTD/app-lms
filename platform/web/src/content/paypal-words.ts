import type { Lang } from "@/i18n/config";

/**
 * 320 What the website says about paying Yallapp for a plan, by card alone
 * and with PayPal beside it, in every language. The built-in FAQ
 * (lib/marketing.ts) and plans' guide (docs.ts) hold the `card` words; while
 * a visitor can pay with PayPal (lib/site-payments.ts) the pages say the
 * `paypal` ones in their place. Elsewhere the sentences read right both ways.
 */
export interface PayWords {
  card: string;
  paypal: string;
}

/** In this order: the FAQ's "How do I pay?" and "What happens when my plan ends?", then the guide's on paying and on renewals. */
export const PAY_WORDS: Record<Lang, PayWords[]> = {
  en: [
    {
      card: "in your dashboard: by card through Stripe, in US dollars.",
      paypal: "in your dashboard: by card through Stripe or with PayPal, in US dollars.",
    },
    {
      card: "A plan paid by card renews on its own each period",
      paypal: "A plan paid by card, or monthly or yearly with PayPal, renews on its own each period",
    },
    {
      card: "Choose the period, then press your plan: its button opens Stripe's secure page, where you pay by card in US dollars.",
      paypal: "Choose the period and how to pay: by card through Stripe or with PayPal, in US dollars. Then press your plan: its button opens the provider's secure page, where you pay.",
    },
    {
      card: "until you cancel it. A lifetime plan is paid once",
      paypal: "until you cancel it. With PayPal, monthly and yearly plans renew on their own; other periods are paid once. A lifetime plan is paid once",
    },
  ],
  ar: [
    {
      card: "من لوحة التحكم: بالبطاقة عبر Stripe بالدولار الأمريكي.",
      paypal: "من لوحة التحكم: بالبطاقة عبر Stripe أو عبر PayPal بالدولار الأمريكي.",
    },
    {
      card: "تتجدد الباقة المدفوعة بالبطاقة تلقائيًا كل مدة",
      paypal: "تتجدد الباقة المدفوعة بالبطاقة، أو الشهرية أو السنوية المدفوعة عبر PayPal، تلقائيًا كل مدة",
    },
    {
      card: "اختر المدة، ثم اضغط على باقتك: يفتح زرها صفحة Stripe الآمنة، وفيها تدفع بالبطاقة بالدولار الأمريكي.",
      paypal: "اختر المدة وطريقة الدفع: بالبطاقة عبر Stripe أو عبر PayPal بالدولار الأمريكي. ثم اضغط على باقتك: يفتح زرها الصفحة الآمنة لمزوّد الدفع، وفيها تدفع.",
    },
    {
      card: "حتى تلغيها. والباقة مدى الحياة تُدفع مرة واحدة",
      paypal: "حتى تلغيها. ومع PayPal تتجدد الباقات الشهرية والسنوية تلقائيًا، أما المدد الأخرى فتُدفع مرة واحدة. والباقة مدى الحياة تُدفع مرة واحدة",
    },
  ],
  tr: [
    {
      card: "panelinizden: ABD doları olarak Stripe üzerinden kartla.",
      paypal: "panelinizden: ABD doları olarak Stripe üzerinden kartla veya PayPal ile.",
    },
    {
      card: "Kartla ödenen bir paket, siz panelinizden",
      paypal: "Kartla ya da PayPal ile aylık veya yıllık ödenen bir paket, siz panelinizden",
    },
    {
      card: "Dönemi seçin, ardından paketinize basın: düğmesi, ABD doları olarak kartla ödeyeceğiniz güvenli Stripe sayfasını açar.",
      paypal: "Dönemi ve ödeme yönteminizi seçin: ABD doları olarak Stripe üzerinden kartla veya PayPal ile. Ardından paketinize basın: düğmesi, ödeyeceğiniz sağlayıcının güvenli sayfasını açar.",
    },
    {
      card: "kendiliğinden yenilenir. Ömür boyu paket",
      paypal: "kendiliğinden yenilenir. PayPal'da aylık ve yıllık paketler kendiliğinden yenilenir; diğer dönemler bir kez ödenir. Ömür boyu paket",
    },
  ],
};
