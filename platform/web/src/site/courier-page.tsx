/* eslint-disable @next/next/no-img-element -- the delivery demo's own courier screenshots, already sized. */
import type { Metadata } from "next";
import Link from "next/link";
import { Icon } from "@/components/icon";
import type { IconName } from "@/components/icon-names";
import { MarketingPage, Section, SectionTitle } from "@/components/marketing";
import { getStore } from "@/lib/data";
import { siteMetadata } from "@/lib/seo";
import { platformSetting } from "@/lib/settings/platform";
import { localePath } from "@/i18n/paths";
import type { Lang } from "@/i18n";

/**
 * 104.8 Yallapp Courier on the website: Yallapp's own app for the couriers
 * of the delivery companies on Yallapp. Its store buttons come from Admin ›
 * Settings › Yallapp Courier (`courierHub`): a store with no link yet says
 * "Coming soon", never a link that doesn't work.
 */

type Words = {
  title: string;
  description: string;
  eyebrow: string;
  intro: string;
  by: string;
  whatTitle: string;
  whatText: string;
  features: { icon: IconName; name: string; text: string }[];
  shotsTitle: string;
  shotsText: string;
  shots: { file: string; alt: string }[];
  getTitle: string;
  appStore: string;
  googlePlay: string;
  soonAppStore: string;
  soonGooglePlay: string;
  helpTitle: string;
  guide: string;
  privacy: string;
  contact: string;
};

const WORDS: Record<Lang, Words> = {
  en: {
    title: "Yallapp Courier",
    description: "Yallapp Courier is Yallapp's own app for the couriers of delivery companies that use Yallapp: duty on and off, jobs and their steps, live location while delivering, sign-in with a code, and one app for several companies.",
    eyebrow: "An app by Yallapp",
    intro: "Yallapp's own app for the couriers of delivery companies that use Yallapp. A courier signs in with a code, goes on duty, and takes jobs from every company they work for, in one app.",
    by: "Made and published by Yallapp, the platform delivery companies run their apps on.",
    whatTitle: "What couriers do in it",
    whatText: "Everything a courier needs for a delivery company on Yallapp, from the first job of the day to the last drop-off.",
    features: [
      { icon: "login", name: "Sign in with a code", text: "A code to the courier's mobile number or email. No password to remember." },
      { icon: "apartment", name: "One app for several companies", text: "A courier who works for more than one company on Yallapp sees each of them and switches between them." },
      { icon: "schedule", name: "On duty and off duty", text: "Couriers go on duty when they start and off when they stop; only couriers on duty get jobs." },
      { icon: "list_alt", name: "Jobs", text: "The company's jobs waiting for a courier, and the courier's own: where to pick up, where to drop off, and the cash to collect." },
      { icon: "route", name: "Each job's steps", text: "Take the job, picked up, on the way, delivered: each step updates the company and the customer." },
      { icon: "my_location", name: "Live location while delivering", text: "While a parcel is on its way, the courier's position goes to the company and to that customer, and only then." },
    ],
    shotsTitle: "The courier's screens",
    shotsText: "From Yallapp's delivery demo, Sahm Express.",
    shots: [
      { file: "sahm-courier", alt: "A job in Yallapp Courier: the pickup and drop-off on a map, the cash to collect and Take this job" },
      { file: "delivery-courier", alt: "The courier's jobs in Yallapp Courier" },
    ],
    getTitle: "Get Yallapp Courier",
    appStore: "Download on the App Store",
    googlePlay: "Get it on Google Play",
    soonAppStore: "Coming soon to the App Store",
    soonGooglePlay: "Coming soon to Google Play",
    helpTitle: "Help and privacy",
    guide: "The Yallapp Courier guide",
    privacy: "What Yallapp Courier shares: our privacy policy, section 3",
    contact: "Contact us",
  },
  ar: {
    title: "Yallapp Courier",
    description: "Yallapp Courier هو تطبيق Yallapp الخاص بمناديب شركات التوصيل التي تستخدم Yallapp: بدء الدوام وإنهاؤه، والمهام وخطواتها، والموقع المباشر أثناء التوصيل، وتسجيل الدخول برمز، وتطبيق واحد لعدة شركات.",
    eyebrow: "تطبيق من Yallapp",
    intro: "تطبيق Yallapp الخاص بمناديب شركات التوصيل التي تستخدم Yallapp. يسجّل المندوب دخوله برمز، ويبدأ دوامه، ويستلم المهام من كل شركة يعمل معها، في تطبيق واحد.",
    by: "من تطوير Yallapp ونشرها، المنصة التي تشغّل عليها شركات التوصيل تطبيقاتها.",
    whatTitle: "ما يفعله المناديب فيه",
    whatText: "كل ما يحتاجه المندوب لدى شركة توصيل على Yallapp، من أول مهمة في اليوم إلى آخر تسليم.",
    features: [
      { icon: "login", name: "تسجيل الدخول برمز", text: "رمز يصل إلى رقم هاتف المندوب أو بريده الإلكتروني، دون كلمة مرور يتذكرها." },
      { icon: "apartment", name: "تطبيق واحد لعدة شركات", text: "المندوب الذي يعمل مع أكثر من شركة على Yallapp يرى كل شركة وينتقل بينها." },
      { icon: "schedule", name: "بدء الدوام وإنهاؤه", text: "يبدأ المندوب دوامه حين يبدأ العمل وينهيه حين يتوقف، ولا تصل المهام إلا لمن هم في الدوام." },
      { icon: "list_alt", name: "المهام", text: "مهام الشركة التي تنتظر مندوبًا، ومهام المندوب نفسه: مكان الاستلام ومكان التسليم والمبلغ النقدي المطلوب تحصيله." },
      { icon: "route", name: "خطوات كل مهمة", text: "قبول المهمة، ثم الاستلام، ثم في الطريق، ثم التسليم، وكل خطوة تُطلع الشركة والعميل." },
      { icon: "my_location", name: "الموقع المباشر أثناء التوصيل", text: "أثناء توصيل الطرد فقط، يصل موقع المندوب إلى الشركة وإلى ذلك العميل." },
    ],
    shotsTitle: "شاشات المندوب",
    shotsText: "من تطبيق التوصيل التجريبي في Yallapp، سهم إكسبريس.",
    shots: [
      { file: "sahm-courier", alt: "مهمة في Yallapp Courier: الاستلام والتسليم على الخريطة، والمبلغ المطلوب تحصيله، وزر قبول المهمة" },
      { file: "delivery-courier", alt: "مهام المندوب في Yallapp Courier" },
    ],
    getTitle: "حمّل Yallapp Courier",
    appStore: "حمّله من App Store",
    googlePlay: "احصل عليه من Google Play",
    soonAppStore: "قريبًا على App Store",
    soonGooglePlay: "قريبًا على Google Play",
    helpTitle: "المساعدة والخصوصية",
    guide: "دليل Yallapp Courier",
    privacy: "ما يشاركه Yallapp Courier: سياسة الخصوصية، القسم 3",
    contact: "تواصل معنا",
  },
  tr: {
    title: "Yallapp Courier",
    description: "Yallapp Courier, Yallapp kullanan teslimat şirketlerinin kuryeleri için Yallapp’ın kendi uygulamasıdır: mesaiye başlama ve bitirme, işler ve adımları, teslimat sırasında canlı konum, kodla giriş ve birden çok şirket için tek uygulama.",
    eyebrow: "Yallapp’ın bir uygulaması",
    intro: "Yallapp kullanan teslimat şirketlerinin kuryeleri için Yallapp’ın kendi uygulaması. Kurye bir kodla giriş yapar, mesaiye başlar ve çalıştığı her şirketin işlerini tek uygulamada alır.",
    by: "Teslimat şirketlerinin uygulamalarını çalıştırdığı platform olan Yallapp tarafından yapıldı ve yayımlandı.",
    whatTitle: "Kuryeler onda ne yapar",
    whatText: "Yallapp’taki bir teslimat şirketinde kuryenin ihtiyaç duyduğu her şey, günün ilk işinden son teslimata kadar.",
    features: [
      { icon: "login", name: "Kodla giriş", text: "Kuryenin cep telefonuna ya da e-postasına bir kod. Hatırlanacak şifre yok." },
      { icon: "apartment", name: "Birden çok şirket için tek uygulama", text: "Yallapp’ta birden fazla şirkete çalışan kurye her birini görür ve aralarında geçiş yapar." },
      { icon: "schedule", name: "Mesaide ve mesai dışında", text: "Kuryeler işe başlarken mesaiye girer, bitirince çıkar; işler yalnızca mesaideki kuryelere gelir." },
      { icon: "list_alt", name: "İşler", text: "Kurye bekleyen şirket işleri ve kuryenin kendi işleri: nereden alınacağı, nereye bırakılacağı ve tahsil edilecek nakit." },
      { icon: "route", name: "Her işin adımları", text: "İşi al, teslim alındı, yolda, teslim edildi: her adım şirketi ve müşteriyi günceller." },
      { icon: "my_location", name: "Teslimat sırasında canlı konum", text: "Paket yoldayken ve yalnızca o sırada, kuryenin konumu şirkete ve o müşteriye gider." },
    ],
    shotsTitle: "Kuryenin ekranları",
    shotsText: "Yallapp’ın teslimat demosu Sahm Express’ten.",
    shots: [
      { file: "sahm-courier", alt: "Yallapp Courier’da bir iş: haritada alış ve teslim noktaları, tahsil edilecek nakit ve İşi al" },
      { file: "delivery-courier", alt: "Yallapp Courier’da kuryenin işleri" },
    ],
    getTitle: "Yallapp Courier’ı edinin",
    appStore: "App Store’dan indirin",
    googlePlay: "Google Play’den alın",
    soonAppStore: "Yakında App Store’da",
    soonGooglePlay: "Yakında Google Play’de",
    helpTitle: "Yardım ve gizlilik",
    guide: "Yallapp Courier rehberi",
    privacy: "Yallapp Courier’ın paylaştıkları: gizlilik politikamız, bölüm 3",
    contact: "Bize ulaşın",
  },
};

export function courierPageMetadata(lang: Lang): Metadata {
  const w = WORDS[lang];
  return siteMetadata(lang, { title: w.title, description: w.description, path: "/yallapp-courier" });
}

/** The published store links, from Admin › Settings › Yallapp Courier; none while it isn't published. */
async function storeLinks(): Promise<{ appStore: string | null; googlePlay: string | null }> {
  const setting = await platformSetting(await getStore(), "courierHub").catch(() => null);
  const v = setting?.value;
  return { appStore: v?.appStoreUrl || null, googlePlay: v?.playUrl || null };
}

export async function CourierPage({ lang }: { lang: Lang }) {
  const w = WORDS[lang];
  const lp = (path: string) => localePath(lang, path);
  const links = await storeLinks();
  const store = (url: string | null, label: string, soon: string, icon: IconName, id: string) =>
    url ? (
      <a key={id} href={url} className="flex h-12 items-center gap-2 rounded-xl bg-midnight px-5 text-[15px] font-bold text-white no-underline hover:text-white" data-courier-store={id}>
        <Icon name={icon} size={20} />
        {label}
      </a>
    ) : (
      <span key={id} className="flex h-12 items-center gap-2 rounded-xl border border-line px-5 text-[15px] font-semibold text-ink-4" data-courier-soon={id}>
        <Icon name="schedule" size={20} />
        {soon}
      </span>
    );
  return (
    <MarketingPage eyebrow={w.eyebrow} title={w.title} intro={w.intro} lang={lang} trail={[{ name: w.title, path: "/yallapp-courier" }]}>
      <Section id="get">
        <p className="m-0 flex items-center gap-2 text-[15px] font-semibold text-ink-4" data-courier-by="">
          <Icon name="verified" size={20} className="text-ember" />
          {w.by}
        </p>
        <SectionTitle title={w.getTitle} />
        <div className="flex flex-wrap gap-3" data-courier-stores="">
          {store(links.appStore, w.appStore, w.soonAppStore, "phone_iphone", "app-store")}
          {store(links.googlePlay, w.googlePlay, w.soonGooglePlay, "android", "google-play")}
        </div>
      </Section>
      <Section tinted id="features">
        <SectionTitle title={w.whatTitle} text={w.whatText} />
        <ul className="m-0 grid list-none gap-4 p-0 [grid-template-columns:repeat(auto-fill,minmax(min(260px,100%),1fr))]" data-courier-features="">
          {w.features.map((f) => (
            <li key={f.name} className="flex flex-col gap-2 rounded-2xl border border-line bg-white p-5">
              <Icon name={f.icon} size={26} className="text-ember" />
              <b className="text-[17px]">{f.name}</b>
              <span className="text-[15px] leading-relaxed text-ink-4">{f.text}</span>
            </li>
          ))}
        </ul>
      </Section>
      <Section id="screens">
        <SectionTitle title={w.shotsTitle} text={w.shotsText} />
        <div className="flex flex-wrap justify-center gap-6" data-courier-shots="">
          {w.shots.map((s) => (
            <figure key={s.file} className="m-0 w-[240px] max-w-full overflow-hidden rounded-[28px] border-[6px] border-[#0e0d24] bg-[#0e0d24]">
              <img src={`/screens/${s.file}.png`} alt={s.alt} width={1080} height={2340} loading="lazy" className="block h-auto w-full" />
            </figure>
          ))}
        </div>
      </Section>
      <Section tinted id="help">
        <SectionTitle title={w.helpTitle} />
        <ul className="m-0 flex list-none flex-col gap-3 p-0 text-[16px]" data-courier-help="">
          <li>
            <Link href={lp("/docs/yallapp-courier")} className="inline-flex items-center gap-2 font-semibold">
              <Icon name="menu_book" size={20} />
              {w.guide}
            </Link>
          </li>
          <li>
            <Link href={lp("/privacy")} className="inline-flex items-center gap-2 font-semibold">
              <Icon name="shield" size={20} />
              {w.privacy}
            </Link>
          </li>
          <li>
            <Link href={lp("/contact")} className="inline-flex items-center gap-2 font-semibold">
              <Icon name="mail" size={20} />
              {w.contact}
            </Link>
          </li>
        </ul>
      </Section>
    </MarketingPage>
  );
}
