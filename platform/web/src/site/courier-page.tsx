/* eslint-disable @next/next/no-img-element -- the delivery demo's own courier screenshots and the app's icon, already sized. */
import type { Metadata } from "next";
import localFont from "next/font/local";
import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { Icon } from "@/components/icon";
import type { IconName } from "@/components/icon-names";
import { MarketingPage } from "@/components/marketing";
import { getStore } from "@/lib/data";
import { siteMetadata } from "@/lib/seo";
import { platformSetting } from "@/lib/settings/platform";
import { localePath } from "@/i18n/paths";
import type { Lang } from "@/i18n";

/**
 * 104.8 Yallapp Courier on the website: Yallapp's own app for the couriers
 * of the delivery companies on Yallapp, in the bold look the owner chose
 * (solid courier blue, giant type, big phones). Its store buttons come from
 * Admin › Settings › Yallapp Courier (`courierHub`): a store with no link
 * yet says "Coming soon", never a link that doesn't work.
 */

const readex = localFont({
  src: [
    { path: "../app/fonts/readex-pro/readex-pro-latin.woff2" },
    { path: "../app/fonts/readex-pro/readex-pro-latin-ext.woff2" },
  ],
  weight: "160 700",
  variable: "--font-courier-display",
  display: "swap",
});

/** Readex Pro for Latin; Arabic falls to the site's Arabic face. */
const DISPLAY: CSSProperties = { fontFamily: "var(--font-courier-display), var(--font-arabic), var(--font-sans)" };

type Words = {
  title: string;
  description: string;
  eyebrow: string;
  headline: string;
  sub: string;
  appStore: string;
  googlePlay: string;
  soonAppStore: string;
  soonGooglePlay: string;
  journeyTitle: string;
  journey: { name: string; text: string }[];
  featuresTitle: string;
  features: { icon: IconName; name: string; text: string }[];
  shotsTitle: string;
  shotsText: string;
  shots: { file: string; alt: string }[];
  trust: string;
  trustText: string;
  guide: string;
  privacy: string;
  contact: string;
  iconAlt: string;
};

const WORDS: Record<Lang, Words> = {
  en: {
    title: "Yallapp Courier",
    description: "Yallapp Courier is Yallapp's own app for the couriers of delivery companies that use Yallapp: duty on and off, jobs and their steps, live location while delivering, sign-in with a code, and one app for several companies.",
    eyebrow: "An app by Yallapp",
    headline: "Every delivery, in your courier's pocket.",
    sub: "Yallapp's own app for the couriers of delivery companies on Yallapp: their jobs, every step and the way there, for every company they ride for.",
    appStore: "Download on the App Store",
    googlePlay: "Get it on Google Play",
    soonAppStore: "Coming soon to the App Store",
    soonGooglePlay: "Coming soon to Google Play",
    journeyTitle: "How a delivery works",
    journey: [
      { name: "Take the job", text: "The company's waiting jobs show the pickup, the drop-off and the cash to collect." },
      { name: "Picked up", text: "At the pickup, the courier marks the parcel as collected." },
      { name: "On the way", text: "The customer sees the courier on the map, only while their parcel is coming." },
      { name: "Delivered", text: "At the drop-off, the job is done and the company sees it at once." },
    ],
    featuresTitle: "What's in it",
    features: [
      { icon: "login", name: "Sign in with a code", text: "A code to the courier's mobile number or email. No password to remember." },
      { icon: "apartment", name: "One app for several companies", text: "A courier who rides for more than one company on Yallapp switches between them." },
      { icon: "schedule", name: "On and off duty", text: "Couriers go on duty when they start; only couriers on duty get jobs." },
      { icon: "payments", name: "Jobs with cash to collect", text: "Each job says where to pick up, where to drop off and what to collect." },
      { icon: "my_location", name: "Live location, only while delivering", text: "The position goes out while a parcel is on its way, and stops after." },
      { icon: "translate", name: "English, Arabic and Turkish", text: "The app follows the courier's language, right to left in Arabic." },
    ],
    shotsTitle: "The courier's screens",
    shotsText: "From Yallapp's delivery demo, Sahm Express.",
    shots: [
      { file: "sahm-courier", alt: "A job in Yallapp Courier: the pickup and drop-off on a map, the cash to collect and Take this job" },
      { file: "sahm-courier-on-the-way", alt: "A job on the way in Yallapp Courier: the drop-off on the map, the cash to collect and Delivered" },
      { file: "sahm-courier-done", alt: "The courier's Done list in Yallapp Courier, with the delivered job" },
      { file: "delivery-courier", alt: "The courier's jobs in Yallapp Courier, on duty" },
    ],
    trust: "Made and published by Yallapp.",
    trustText: "Yallapp Courier is Yallapp's own app, for the couriers of the delivery companies that run their apps on Yallapp.",
    guide: "The Yallapp Courier guide",
    privacy: "What it shares: privacy policy, section 3",
    contact: "Contact us",
    iconAlt: "The Yallapp Courier app icon",
  },
  ar: {
    title: "Yallapp Courier",
    description: "Yallapp Courier هو تطبيق Yallapp الخاص بمناديب شركات التوصيل التي تستخدم Yallapp: بدء الدوام وإنهاؤه، والمهام وخطواتها، والموقع المباشر أثناء التوصيل، وتسجيل الدخول برمز، وتطبيق واحد لعدة شركات.",
    eyebrow: "تطبيق من Yallapp",
    headline: "كل توصيلة، في جيب مندوبك.",
    sub: "تطبيق Yallapp الخاص بمناديب شركات التوصيل على Yallapp: مهامهم، وكل خطوة، والطريق إليها، لكل شركة يعملون معها.",
    appStore: "حمّله من App Store",
    googlePlay: "احصل عليه من Google Play",
    soonAppStore: "قريبًا على App Store",
    soonGooglePlay: "قريبًا على Google Play",
    journeyTitle: "كيف تتم التوصيلة",
    journey: [
      { name: "قبول المهمة", text: "تعرض مهام الشركة المنتظرة مكان الاستلام والتسليم والمبلغ المطلوب تحصيله." },
      { name: "تم الاستلام", text: "عند الاستلام، يؤكد المندوب أنه استلم الطرد." },
      { name: "في الطريق", text: "يرى العميل المندوب على الخريطة، فقط أثناء توصيل طرده." },
      { name: "تم التسليم", text: "عند التسليم تنتهي المهمة، وتراها الشركة فورًا." },
    ],
    featuresTitle: "ما فيه",
    features: [
      { icon: "login", name: "تسجيل الدخول برمز", text: "رمز يصل إلى رقم هاتف المندوب أو بريده الإلكتروني، دون كلمة مرور." },
      { icon: "apartment", name: "تطبيق واحد لعدة شركات", text: "المندوب الذي يعمل مع أكثر من شركة على Yallapp ينتقل بينها." },
      { icon: "schedule", name: "بدء الدوام وإنهاؤه", text: "يبدأ المندوب دوامه حين يبدأ، ولا تصل المهام إلا لمن هم في الدوام." },
      { icon: "payments", name: "مهام بمبالغ للتحصيل", text: "تحدد كل مهمة مكان الاستلام ومكان التسليم وما يُحصَّل." },
      { icon: "my_location", name: "الموقع المباشر أثناء التوصيل فقط", text: "يُرسَل الموقع أثناء توصيل الطرد، ويتوقف بعده." },
      { icon: "translate", name: "العربية والإنجليزية والتركية", text: "يتبع التطبيق لغة المندوب، ومن اليمين إلى اليسار بالعربية." },
    ],
    shotsTitle: "شاشات المندوب",
    shotsText: "من تطبيق التوصيل التجريبي في Yallapp، سهم إكسبريس.",
    shots: [
      { file: "sahm-courier", alt: "مهمة في Yallapp Courier: الاستلام والتسليم على الخريطة، والمبلغ المطلوب تحصيله، وزر قبول المهمة" },
      { file: "sahm-courier-on-the-way", alt: "مهمة في الطريق في Yallapp Courier: مكان التسليم على الخريطة، والمبلغ المطلوب تحصيله، وزر تم التسليم" },
      { file: "sahm-courier-done", alt: "قائمة المهام المنتهية للمندوب في Yallapp Courier، وفيها المهمة المسلَّمة" },
      { file: "delivery-courier", alt: "مهام المندوب في Yallapp Courier أثناء الدوام" },
    ],
    trust: "من تطوير Yallapp ونشرها.",
    trustText: "Yallapp Courier هو تطبيق Yallapp الخاص بمناديب شركات التوصيل التي تشغّل تطبيقاتها على Yallapp.",
    guide: "دليل Yallapp Courier",
    privacy: "ما يشاركه: سياسة الخصوصية، القسم 3",
    contact: "تواصل معنا",
    iconAlt: "أيقونة تطبيق Yallapp Courier",
  },
  tr: {
    title: "Yallapp Courier",
    description: "Yallapp Courier, Yallapp kullanan teslimat şirketlerinin kuryeleri için Yallapp’ın kendi uygulamasıdır: mesaiye başlama ve bitirme, işler ve adımları, teslimat sırasında canlı konum, kodla giriş ve birden çok şirket için tek uygulama.",
    eyebrow: "Yallapp’ın bir uygulaması",
    headline: "Her teslimat, kuryenizin cebinde.",
    sub: "Yallapp’taki teslimat şirketlerinin kuryeleri için Yallapp’ın kendi uygulaması: işleri, her adımı ve yolu, çalıştıkları her şirket için.",
    appStore: "App Store’dan indirin",
    googlePlay: "Google Play’den alın",
    soonAppStore: "Yakında App Store’da",
    soonGooglePlay: "Yakında Google Play’de",
    journeyTitle: "Bir teslimat nasıl yapılır",
    journey: [
      { name: "İşi al", text: "Bekleyen işler alış noktasını, teslim noktasını ve tahsil edilecek nakdi gösterir." },
      { name: "Teslim alındı", text: "Alış noktasında kurye paketi aldığını işaretler." },
      { name: "Yolda", text: "Müşteri kuryeyi haritada görür, yalnızca paketi gelirken." },
      { name: "Teslim edildi", text: "Teslim noktasında iş biter ve şirket bunu hemen görür." },
    ],
    featuresTitle: "İçinde neler var",
    features: [
      { icon: "login", name: "Kodla giriş", text: "Kuryenin cep telefonuna ya da e-postasına bir kod. Şifre yok." },
      { icon: "apartment", name: "Birden çok şirket için tek uygulama", text: "Yallapp’ta birden fazla şirkete çalışan kurye aralarında geçiş yapar." },
      { icon: "schedule", name: "Mesaide ve mesai dışında", text: "Kuryeler başlarken mesaiye girer; işler yalnızca mesaidekilere gelir." },
      { icon: "payments", name: "Tahsilatlı işler", text: "Her iş nereden alınacağını, nereye bırakılacağını ve ne tahsil edileceğini söyler." },
      { icon: "my_location", name: "Yalnızca teslimatta canlı konum", text: "Konum paket yoldayken gider, sonra durur." },
      { icon: "translate", name: "Türkçe, İngilizce ve Arapça", text: "Uygulama kuryenin dilini izler; Arapçada sağdan sola." },
    ],
    shotsTitle: "Kuryenin ekranları",
    shotsText: "Yallapp’ın teslimat demosu Sahm Express’ten.",
    shots: [
      { file: "sahm-courier", alt: "Yallapp Courier’da bir iş: haritada alış ve teslim noktaları, tahsil edilecek nakit ve İşi al" },
      { file: "sahm-courier-on-the-way", alt: "Yallapp Courier’da yoldaki bir iş: haritada teslim noktası, tahsil edilecek nakit ve Teslim edildi" },
      { file: "sahm-courier-done", alt: "Yallapp Courier’da kuryenin Biten listesi, teslim edilen işle" },
      { file: "delivery-courier", alt: "Yallapp Courier’da mesaideki kuryenin işleri" },
    ],
    trust: "Yallapp tarafından yapıldı ve yayımlandı.",
    trustText: "Yallapp Courier, uygulamalarını Yallapp’ta çalıştıran teslimat şirketlerinin kuryeleri için Yallapp’ın kendi uygulamasıdır.",
    guide: "Yallapp Courier rehberi",
    privacy: "Paylaştıkları: gizlilik politikası, bölüm 3",
    contact: "Bize ulaşın",
    iconAlt: "Yallapp Courier uygulama simgesi",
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

/** A realistic iPhone: a rounded dark body, side buttons, the dynamic island over the screen. */
function Phone({ src, alt, className = "", style, eager = false }: { src: string; alt: string; className?: string; style?: CSSProperties; eager?: boolean }) {
  return (
    <div className={`shrink-0 ${className.includes("absolute") ? "" : "relative"} ${className}`} style={style}>
      <div className="relative">
      <span aria-hidden="true" className="absolute top-[22%] -left-[3px] h-[7%] w-[3px] rounded-l bg-[#1b1b20]" />
      <span aria-hidden="true" className="absolute top-[31%] -left-[3px] h-[7%] w-[3px] rounded-l bg-[#1b1b20]" />
      <span aria-hidden="true" className="absolute top-[26%] -right-[3px] h-[11%] w-[3px] rounded-r bg-[#1b1b20]" />
      <div className="rounded-[15%/7%] bg-[#0b0b0f] p-[3.2%] ring-1 ring-white/15">
        <div className="relative overflow-hidden rounded-[12.5%/5.8%] bg-black">
          <img src={src} alt={alt} width={1080} height={2340} loading={eager ? "eager" : "lazy"} className="block h-auto w-full" />
          <span aria-hidden="true" className="absolute top-[1.6%] left-1/2 h-[3.4%] w-[30%] -translate-x-1/2 rounded-full bg-black" />
        </div>
      </div>
      </div>
    </div>
  );
}

function Stores({ links, w }: { links: { appStore: string | null; googlePlay: string | null }; w: Words }) {
  const pill = "flex h-14 items-center gap-2.5 rounded-full px-6 text-[16px] font-bold no-underline";
  const one = (url: string | null, label: string, soon: string, icon: IconName, id: string): ReactNode =>
    url ? (
      <a key={id} href={url} className={`${pill} bg-white text-[#1a3a8c] hover:text-[#1a3a8c]`} data-courier-store={id}>
        <Icon name={icon} size={22} />
        {label}
      </a>
    ) : (
      <span key={id} className={`${pill} border-2 border-white/50 text-white`} data-courier-soon={id}>
        <Icon name={icon} size={22} />
        {soon}
      </span>
    );
  return (
    <div className="flex flex-wrap gap-3" data-courier-stores="">
      {one(links.appStore, w.appStore, w.soonAppStore, "phone_iphone", "app-store")}
      {one(links.googlePlay, w.googlePlay, w.soonGooglePlay, "android", "google-play")}
    </div>
  );
}

export async function CourierPage({ lang }: { lang: Lang }) {
  const w = WORDS[lang];
  const lp = (path: string) => localePath(lang, path);
  const links = await storeLinks();
  const ar = lang === "ar";
  const wrap = "mx-auto max-w-[1200px] px-4 sm:px-6";
  const [first, second] = w.shots;

  const hero = (
    <section className={`${readex.variable} on-dark relative overflow-hidden bg-[#1a3a8c] text-white in-dark:bg-[#0a1636]`} data-courier-hero="">
      <div className={`${wrap} relative grid items-start gap-6 pt-14 sm:pt-20 lg:grid-cols-[1.2fr_1fr] lg:gap-10`}>
        <div className="relative z-[1] flex min-w-0 flex-col gap-6 pb-4 lg:pb-28">
          <span className="flex items-center gap-3 self-start rounded-full bg-white/12 py-1.5 ps-1.5 pe-4 text-[15px] font-bold">
            <img src="/brand/yallapp-courier-icon.webp" alt={w.iconAlt} width={36} height={36} className="size-9 rounded-[10px]" />
            {w.eyebrow}
          </span>
          <h1 className={`m-0 text-[48px] font-extrabold tracking-[-0.02em] break-words sm:text-[80px] lg:text-[96px] ${ar ? "leading-[1.4]" : "leading-[0.98]"}`} style={{ ...DISPLAY, fontWeight: 800 }}>
            {w.headline}
          </h1>
          <p className="m-0 max-w-[560px] text-[18px] leading-relaxed text-white/85 sm:text-[21px]">{w.sub}</p>
          <Stores links={links} w={w} />
        </div>
        {/* Two big phones, tilted and overlapping, running off the band's bottom edge. */}
        <div className="relative h-[380px] sm:h-[520px] lg:h-auto lg:min-h-[560px] lg:self-stretch">
          {second ? <Phone src={`/screens/${second.file}.png`} alt={second.alt} eager className="absolute top-14 start-[0%] w-[54%] max-w-[330px] rotate-[-6deg] lg:top-[40%]" /> : null}
          {first ? <Phone src={`/screens/${first.file}.png`} alt={first.alt} eager className="absolute top-0 end-[0%] w-[58%] max-w-[350px] rotate-[5deg] lg:top-[32%]" /> : null}
        </div>
      </div>
    </section>
  );

  return (
    <MarketingPage hero={hero} eyebrow={w.eyebrow} title={w.title} intro={w.sub} lang={lang} trail={[{ name: w.title, path: "/yallapp-courier" }]}>
      <div className={readex.variable}>
        {/* How a delivery works: one journey, four giant steps. */}
        <section className="bg-white py-20 sm:py-28" aria-labelledby="courier-journey" data-courier-journey="">
          <div className={wrap}>
            <h2 id="courier-journey" className="m-0 text-[36px] leading-[1.1] font-extrabold tracking-[-0.02em] text-midnight sm:text-[56px]" style={DISPLAY}>
              {w.journeyTitle}
            </h2>
            <ol className="m-0 mt-12 grid list-none gap-10 p-0 md:grid-cols-4 md:gap-6">
              {w.journey.map((step, i) => (
                <li key={step.name} className="flex flex-col gap-3 border-t-2 border-[#1a3a8c] pt-5 in-dark:border-[#8fb0ff]">
                  <span className="text-[72px] leading-none font-extrabold text-[#1a3a8c] in-dark:text-[#8fb0ff] sm:text-[96px]" style={{ ...DISPLAY, fontWeight: 800 }}>
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <b className="text-[22px] text-midnight">{step.name}</b>
                  <span className="text-[16px] leading-relaxed text-ink-4">{step.text}</span>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* What's in it: a numbered list with hairlines, no cards. */}
        <section className="bg-sand py-20 sm:py-28" aria-labelledby="courier-features" data-courier-features="">
          <div className={wrap}>
            <h2 id="courier-features" className="m-0 text-[36px] leading-[1.1] font-extrabold tracking-[-0.02em] text-midnight sm:text-[56px]" style={DISPLAY}>
              {w.featuresTitle}
            </h2>
            <ul className="m-0 mt-10 grid list-none gap-x-10 p-0 sm:grid-cols-2 lg:grid-cols-3">
              {w.features.map((f, i) => (
                <li key={f.name} className="flex gap-5 border-t border-line py-7">
                  <span className="w-12 shrink-0 text-[34px] leading-none font-extrabold text-[#1a3a8c] in-dark:text-[#8fb0ff]" style={DISPLAY}>
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="flex flex-col gap-1.5">
                    <b className="flex items-center gap-2 text-[19px] text-midnight">
                      <Icon name={f.icon} size={22} className="text-[#1a3a8c] in-dark:text-[#8fb0ff]" />
                      {f.name}
                    </b>
                    <span className="text-[16px] leading-relaxed text-ink-4">{f.text}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* The courier's screens: tall phones, staggered. */}
        <section className="bg-white py-20 sm:py-28" aria-labelledby="courier-screens" data-courier-shots="">
          <div className={wrap}>
            <h2 id="courier-screens" className="m-0 text-[36px] leading-[1.1] font-extrabold tracking-[-0.02em] text-midnight sm:text-[56px]" style={DISPLAY}>
              {w.shotsTitle}
            </h2>
            <p className="m-0 mt-3 text-[18px] text-ink-4">{w.shotsText}</p>
            <div className="mt-12 grid grid-cols-2 items-start justify-items-center gap-x-5 gap-y-8 lg:grid-cols-4 lg:gap-x-8">
              {w.shots.map((s, i) => (
                <Phone key={s.file} src={`/screens/${s.file}.png`} alt={s.alt} className={`w-full max-w-[250px] ${i % 2 ? "mt-10 lg:mt-24" : ""}`} />
              ))}
            </div>
          </div>
        </section>

        {/* Trust: whose app it is, in big type, with its help and privacy. */}
        <section className="on-dark bg-[#0e0d24] py-20 text-white sm:py-28" aria-labelledby="courier-trust" data-courier-help="">
          <div className={`${wrap} flex flex-col gap-8`}>
            <h2 id="courier-trust" className={`m-0 max-w-[900px] text-[44px] font-extrabold tracking-[-0.02em] sm:text-[72px] ${ar ? "leading-[1.4]" : "leading-[1.02]"}`} style={{ ...DISPLAY, fontWeight: 800 }}>
              {w.trust}
            </h2>
            <p className="m-0 max-w-[680px] text-[18px] leading-relaxed text-white/80">{w.trustText}</p>
            <div className="flex flex-wrap gap-x-8 gap-y-4 text-[17px]">
              <Link href={lp("/docs/yallapp-courier")} className="inline-flex items-center gap-2 font-bold text-white underline-offset-4 hover:text-white hover:underline">
                <Icon name="menu_book" size={22} />
                {w.guide}
              </Link>
              <Link href={lp("/privacy")} className="inline-flex items-center gap-2 font-bold text-white underline-offset-4 hover:text-white hover:underline">
                <Icon name="shield" size={22} />
                {w.privacy}
              </Link>
              <Link href={lp("/contact")} className="inline-flex items-center gap-2 font-bold text-white underline-offset-4 hover:text-white hover:underline">
                <Icon name="mail" size={22} />
                {w.contact}
              </Link>
            </div>
          </div>
        </section>
      </div>
    </MarketingPage>
  );
}
