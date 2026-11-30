/* eslint-disable @next/next/no-img-element -- the delivery demo's own courier screenshots and the app's icon, already sized. */
import type { Metadata } from "next";
import Link from "next/link";
import { Icon } from "@/components/icon";
import type { IconName } from "@/components/icon-names";
import { MarketingPage, SectionTitle } from "@/components/marketing";
import { PhoneFrame } from "@/components/device-frame";
import { StoreMark } from "@/components/brand-marks";
import { getStore } from "@/lib/data";
import { siteMetadata } from "@/lib/seo";
import { platformSetting } from "@/lib/settings/platform";
import { localePath } from "@/i18n/paths";
import { messagesFor, type Lang } from "@/i18n";

/**
 * 104.8 Yallapp Courier on the website: Yallapp's own app for the couriers
 * of the delivery companies on Yallapp, in the site's own look (the night,
 * ivory and cream, Ember for the numbers) with its type and components. Its
 * store buttons come from Admin › Settings › Yallapp Courier (`courierHub`):
 * a store with no link yet says "Coming soon", never a link that doesn't work.
 */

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
  soonLine: string;
  journeyEyebrow: string;
  featuresEyebrow: string;
  shotsEyebrow: string;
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
    soonLine: "Coming soon to",
    journeyEyebrow: "Delivery, step by step",
    featuresEyebrow: "The app",
    shotsEyebrow: "From the app",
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
    soonLine: "قريبًا على",
    journeyEyebrow: "التوصيل خطوة بخطوة",
    featuresEyebrow: "التطبيق",
    shotsEyebrow: "من التطبيق",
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
    soonLine: "Yakında",
    journeyEyebrow: "Adım adım teslimat",
    featuresEyebrow: "Uygulama",
    shotsEyebrow: "Uygulamadan",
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

/** A real screen of the app in the site's own phone frame (components/device-frame.tsx). */
function Phone({ file, alt, className = "", eager = false }: { file: string; alt: string; className?: string; eager?: boolean }) {
  return (
    <PhoneFrame className={className}>
      <img src={`/screens/${file}.png`} alt={alt} width={1080} height={2340} loading={eager ? "eager" : "lazy"} className="absolute inset-0 h-full w-full object-cover" />
    </PhoneFrame>
  );
}

type Links = { appStore: string | null; googlePlay: string | null };

/** The two store buttons, as Yallapp Business has them (components/business-app.tsx); "Coming soon" for a store with no link yet. */
function Stores({ links, w, lang }: { links: Links; w: Words; lang: Lang }) {
  const b = messagesFor(lang).businessApp;
  const box = "flex h-[56px] items-center gap-3 rounded-[14px] ps-4 pe-5 no-underline";
  const stores = [
    { id: "app-store", url: links.appStore, mark: "app_store", name: "App Store", line: b.appStoreLine, soon: w.soonAppStore },
    { id: "google-play", url: links.googlePlay, mark: "google_play", name: "Google Play", line: b.googlePlayLine, soon: w.soonGooglePlay },
  ] as const;
  return (
    <ul className="m-0 flex list-none flex-wrap gap-3 p-0" data-courier-stores="">
      {stores.map((s) => (
        <li key={s.id}>
          {s.url ? (
            <a href={s.url} target="_blank" rel="noopener" className={`${box} bg-ivory text-midnight transition-[translate] hover:-translate-y-px hover:text-midnight`} data-courier-store={s.id}>
              <StoreMark store={s.mark} size={28} />
              <span className="flex flex-col items-start gap-[3px] leading-none">
                <span className="text-[11px] font-medium opacity-80">{s.line}</span>
                <span className="text-[18px] font-bold tracking-[-0.2px]" dir="ltr">
                  {s.name}
                </span>
              </span>
              <span className="sr-only">{b.newTab}</span>
            </a>
          ) : (
            <span className={`${box} border border-night-line text-white`} data-courier-soon={s.id}>
              <StoreMark store={s.mark} size={28} className="opacity-70" />
              <span aria-hidden="true" className="flex flex-col items-start gap-[3px] leading-none">
                <span className="text-[11px] font-medium text-night-text">{w.soonLine}</span>
                <span className="text-[18px] font-bold tracking-[-0.2px]" dir="ltr">
                  {s.name}
                </span>
              </span>
              <span className="sr-only">{s.soon}</span>
            </span>
          )}
        </li>
      ))}
    </ul>
  );
}

export async function CourierPage({ lang }: { lang: Lang }) {
  const w = WORDS[lang];
  const lp = (path: string) => localePath(lang, path);
  const links = await storeLinks();
  const ar = lang === "ar";
  const [first, second] = w.shots;
  const number = (i: number) => String(i + 1).padStart(2, "0");

  // The night, as the pricing page opens: the big title, whose app it is, the stores, and two phones running off its edge.
  const hero = (
    <section aria-labelledby="courier-title" className="on-dark relative overflow-clip bg-[#0e0d24] text-white" data-courier-hero="">
      <div className="mx-auto grid max-w-[1200px] items-start gap-x-10 gap-y-6 px-4 pt-14 sm:px-6 sm:pt-[88px] min-[900px]:grid-cols-[1.1fr_1fr]">
        <div className="flex min-w-0 flex-col gap-6 min-[900px]:pt-6 min-[900px]:pb-32">
          <span className="flex min-h-[34px] items-center gap-2.5 self-start rounded-full border border-night-line bg-night-2 py-1 ps-1 pe-3.5 text-[13px] font-semibold">
            <img src="/brand/yallapp-courier-icon.webp" alt={w.iconAlt} width={28} height={28} className="size-7 rounded-[8px]" />
            {w.eyebrow}
          </span>
          <h1
            id="courier-title"
            className={`m-0 text-[44px] font-extrabold text-balance sm:text-[64px] lg:text-[80px] ${ar ? "leading-[1.35]" : "leading-[1.02] tracking-[-1.4px] sm:tracking-[-2px] lg:tracking-[-2.6px]"}`}
          >
            {w.headline}
          </h1>
          <p className="m-0 max-w-[34em] text-[17px] leading-[1.7] text-night-text sm:text-[19px]">{w.sub}</p>
          <Stores links={links} w={w} lang={lang} />
        </div>
        {/* Two phones, tilted and overlapping; the band's bottom edge cuts them. */}
        <div className="relative h-[400px] sm:h-[560px] min-[900px]:h-auto min-[900px]:min-h-[620px] min-[900px]:self-stretch">
          {second ? (
            <div className="absolute start-0 top-20 w-[54%] max-w-[340px] -rotate-6 rtl:rotate-6 min-[900px]:top-36">
              <Phone file={second.file} alt={second.alt} eager className="w-full" />
            </div>
          ) : null}
          {first ? (
            <div className="absolute end-0 top-0 w-[58%] max-w-[360px] rotate-[5deg] rtl:-rotate-[5deg] min-[900px]:top-12">
              <Phone file={first.file} alt={first.alt} eager className="w-full" />
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );

  return (
    <MarketingPage hero={hero} eyebrow={w.eyebrow} title={w.title} intro={w.sub} lang={lang} trail={[{ name: w.title, path: "/yallapp-courier" }]}>
      {/* How a delivery works: four steps on cream, their numbers in Ember. */}
      <section aria-label={w.journeyTitle} className="bg-cream" data-courier-journey="">
        <div className="mx-auto flex max-w-[1160px] flex-col gap-12 px-4 py-16 sm:px-6 sm:py-24">
          <SectionTitle eyebrow={w.journeyEyebrow} title={w.journeyTitle} />
          <ol className="m-0 grid list-none gap-x-8 gap-y-10 p-0 sm:grid-cols-2 lg:grid-cols-4">
            {w.journey.map((step, i) => (
              <li key={step.name} className="flex flex-col gap-3 border-t border-line-strong pt-6">
                <span aria-hidden="true" className="text-[72px] leading-[0.9] font-extrabold tracking-[-3px] text-accent sm:text-[88px]" dir="ltr">
                  {number(i)}
                </span>
                <h3 className="m-0 pt-2 text-xl font-bold">{step.name}</h3>
                <p className="m-0 text-[15px] leading-relaxed text-ink-4">{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* What's in it: a numbered list with hairlines. */}
      <section aria-label={w.featuresTitle} data-courier-features="">
        <div className="mx-auto flex max-w-[1160px] flex-col gap-12 px-4 py-16 sm:px-6 sm:py-24">
          <SectionTitle eyebrow={w.featuresEyebrow} title={w.featuresTitle} />
          <ul className="m-0 grid list-none gap-x-10 p-0 sm:grid-cols-2 lg:grid-cols-3">
            {w.features.map((f, i) => (
              <li key={f.name} className="flex flex-col gap-2.5 border-t border-line pt-6 pb-9">
                <span className="flex items-center justify-between">
                  <span className="text-[13px] font-bold tracking-[1px] text-accent" dir="ltr">
                    {number(i)}
                  </span>
                  <Icon name={f.icon} size={22} className="text-ink-4" />
                </span>
                <h3 className="m-0 text-lg font-bold">{f.name}</h3>
                <p className="m-0 text-[15px] leading-relaxed text-ink-4">{f.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* The courier's screens: four tall phones, staggered, on ivory. */}
      <section aria-label={w.shotsTitle} className="bg-ivory" data-courier-shots="">
        <div className="mx-auto flex max-w-[1160px] flex-col gap-12 px-4 py-16 sm:px-6 sm:py-24">
          <SectionTitle eyebrow={w.shotsEyebrow} title={w.shotsTitle} text={w.shotsText} />
          <div className="grid grid-cols-2 items-start justify-items-center gap-x-5 gap-y-8 lg:grid-cols-4 lg:gap-x-8">
            {w.shots.map((s, i) => (
              <Phone key={s.file} file={s.file} alt={s.alt} className={`w-full max-w-[250px] ${i % 2 ? "mt-12 lg:mt-24" : ""}`} />
            ))}
          </div>
        </div>
      </section>

      {/* Whose app it is, in the night as the hero, with its guide, privacy and contact. */}
      <section aria-labelledby="courier-trust" className="on-dark border-b border-night-line bg-[#0e0d24] text-white" data-courier-help="">
        <div className="mx-auto flex max-w-[1160px] flex-col gap-6 px-4 py-16 sm:px-6 sm:py-24">
          <span className="flex items-center gap-2 self-start rounded-full bg-ember px-3 py-1 text-[12px] font-bold tracking-[0.5px] text-white uppercase">
            <Icon name="verified" size={16} />
            {w.eyebrow}
          </span>
          <h2
            id="courier-trust"
            className={`m-0 max-w-[820px] text-[34px] font-extrabold text-balance sm:text-[52px] ${ar ? "leading-[1.35]" : "leading-[1.06] tracking-[-1px] sm:tracking-[-1.6px]"}`}
          >
            {w.trust}
          </h2>
          <p className="m-0 max-w-[40em] text-[17px] leading-relaxed text-night-text sm:text-lg">{w.trustText}</p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link href={lp("/docs/yallapp-courier")} className="flex h-[50px] items-center gap-2 rounded-xl bg-ivory px-[22px] text-base font-bold text-midnight no-underline hover:bg-white hover:text-midnight">
              <Icon name="menu_book" size={20} />
              {w.guide}
            </Link>
            <Link href={lp("/privacy")} className="flex h-[50px] items-center gap-2 rounded-xl border border-night-line px-[22px] text-base font-semibold text-white no-underline hover:border-ivory hover:text-white">
              <Icon name="shield" size={20} />
              {w.privacy}
            </Link>
            <Link href={lp("/contact")} className="flex h-[50px] items-center gap-2 rounded-xl border border-night-line px-[22px] text-base font-semibold text-white no-underline hover:border-ivory hover:text-white">
              <Icon name="mail" size={20} />
              {w.contact}
            </Link>
          </div>
        </div>
      </section>
    </MarketingPage>
  );
}
