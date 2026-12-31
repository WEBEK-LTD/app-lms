/* eslint-disable @next/next/no-img-element -- the app's own screenshots (mobile/tool/courier_screenshots.sh) and its icon, already sized. */
import Link from "next/link";
import { Icon } from "@/components/icon";
import type { IconName } from "@/components/icon-names";
import { SectionTitle } from "@/components/marketing";
import { PhoneFrame } from "@/components/device-frame";
import { StoreMark } from "@/components/brand-marks";
import { getStore } from "@/lib/data";
import { COURIER_PLAY_URL, courierHubSetting } from "@/lib/courier-hub/review";
import { localePath } from "@/i18n/paths";
import { messagesFor, type Lang } from "@/i18n";
import type { PageSection, PageSectionProps } from "./marketing-frame";

/**
 * 104.8 Yallapp Courier on the website: Yallapp's own app for the couriers
 * of the delivery companies on Yallapp, in the site's own look (the night,
 * ivory and cream, Ember for the numbers) with its type and components. Its
 * store buttons come from Admin › Settings › Yallapp Courier (`courierHub`):
 * a store with no link yet has no button, never a link that doesn't work.
 * 299.15 Its screens are the app's own in the page's language, and a company
 * reads how its couriers start with it.
 *
 * 281 Its sections, each on its own: the page in code shows them in their
 * order with their built-in texts (src/site/courier-page.tsx), and the site
 * editor's widgets are these same sections, their texts changed where the
 * team changed them (lib/site-editor/products.ts). The steps, the features
 * and the screens stay the page's own lists.
 */

/** 299.15 The app's screens (mobile/test/screenshots/courier_screenshots_test.dart), each in the page's language. */
type CourierShot = "companies" | "jobs" | "waiting" | "take" | "job";
const HERO_SHOTS: readonly CourierShot[] = ["take", "jobs"];
const SHOTS: readonly CourierShot[] = ["companies", "waiting", "take", "job"];

export type Words = {
  title: string;
  description: string;
  eyebrow: string;
  headline: string;
  sub: string;
  journeyEyebrow: string;
  featuresEyebrow: string;
  shotsEyebrow: string;
  journeyTitle: string;
  journey: { name: string; text: string }[];
  featuresTitle: string;
  features: { icon: IconName; name: string; text: string }[];
  shotsTitle: string;
  shotsText: string;
  /** What each of the app's screens shows, by its picture (public/screens/courier-*.webp). */
  shots: Record<CourierShot, string>;
  companyEyebrow: string;
  companyTitle: string;
  company: { name: string; text: string }[];
  companyApp: string;
  companyPlans: string;
  trust: string;
  trustText: string;
  guide: string;
  privacy: string;
  contact: string;
  iconAlt: string;
};

export const WORDS: Record<Lang, Words> = {
  en: {
    title: "Yallapp Courier",
    description: "Yallapp Courier is Yallapp's own app for the couriers of delivery companies that use Yallapp: duty on and off, jobs and their steps, live location while delivering, sign-in with a code, and one app for several companies.",
    eyebrow: "An app by Yallapp",
    headline: "Every delivery, in your courier's pocket.",
    sub: "Yallapp's own app for the couriers of delivery companies on Yallapp: their jobs, every step and the way there, for every company they ride for.",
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
    shotsText: "Screens of the app itself, with sample companies and jobs.",
    shots: {
      companies: "The companies a courier delivers for in Yallapp Courier, each with its jobs waiting",
      jobs: "A courier's own jobs in Yallapp Courier, on duty: the addresses, the distance and the cash to collect",
      waiting: "A company's jobs waiting for a courier in Yallapp Courier",
      take: "A waiting job in Yallapp Courier: the cash to collect, the way on the map and Take this job",
      job: "A job the courier picked up in Yallapp Courier, with On my way, Delivered and Couldn't deliver",
    },
    companyEyebrow: "For delivery companies",
    companyTitle: "How to start with your couriers",
    company: [
      { name: "Make your delivery app", text: "Your customers' app and your dispatch, made in Yallapp Studio on a plan with delivery apps." },
      { name: "Choose Yallapp Courier", text: "In your delivery settings, say that your couriers work in it. You build and publish nothing for them." },
      { name: "Add your couriers", text: "Each with a name, a mobile number or email, and a vehicle. They sign in, choose your company and see its jobs under your name and logo." },
    ],
    companyApp: "See the delivery app",
    companyPlans: "Studio plans and prices",
    trust: "Made and published by Yallapp.",
    trustText: "Yallapp Courier is Yallapp's own app, for the couriers of the delivery companies that run their apps on Yallapp. On the App Store it is published by Yallapp's developer account, ABDELRAHMAN MAHMOUD, the owner of Yallapp and of yallapp.com.tr.",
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
    shotsText: "شاشات من التطبيق نفسه، بشركات ومهام نموذجية.",
    shots: {
      companies: "الشركات التي يوصّل لها المندوب في Yallapp Courier، ومع كل شركة مهامها المنتظرة",
      jobs: "مهام المندوب في Yallapp Courier وهو في الخدمة: العناوين والمسافة والمبلغ المطلوب تحصيله",
      waiting: "مهام الشركة التي تنتظر مندوبًا في Yallapp Courier",
      take: "مهمة منتظرة في Yallapp Courier: المبلغ المطلوب تحصيله، والطريق على الخريطة، وزر «خذ هذه المهمة»",
      job: "مهمة استلمها المندوب في Yallapp Courier، بأزرار «في الطريق» و«تم التسليم» و«تعذّر التسليم»",
    },
    companyEyebrow: "لشركات التوصيل",
    companyTitle: "كيف تبدأ مع مناديبك",
    company: [
      { name: "أنشئ تطبيق التوصيل", text: "تطبيق عملائك ولوحة تشغيل التوصيل، في Yallapp Studio على باقة تتضمن تطبيقات التوصيل." },
      { name: "اختر Yallapp Courier", text: "في إعدادات التوصيل، اختر أن يعمل مناديبك فيه. ولا تبني لهم شيئًا ولا تنشره." },
      { name: "أضف مناديبك", text: "لكل مندوب اسمه، ورقم هاتفه أو بريده الإلكتروني، ومركبته. يسجّل الدخول ويختار شركتك، فيرى مهامها باسمك وشعارك." },
    ],
    companyApp: "شاهد تطبيق التوصيل",
    companyPlans: "باقات Studio وأسعارها",
    trust: "من تطوير Yallapp ونشرها.",
    trustText: "Yallapp Courier هو تطبيق Yallapp الخاص بمناديب شركات التوصيل التي تشغّل تطبيقاتها على Yallapp. وينشره على App Store حساب المطوّر الخاص بـ Yallapp باسم ABDELRAHMAN MAHMOUD، مالك Yallapp ونطاق yallapp.com.tr.",
    guide: "دليل Yallapp Courier",
    privacy: "ما يشاركه: سياسة الخصوصية، القسم 3",
    contact: "تواصل معنا",
    iconAlt: "أيقونة تطبيق Yallapp Courier",
  },
  tr: {
    title: "Yallapp Courier",
    description: "Yallapp Courier, Yallapp kullanan teslimat şirketlerinin kuryeleri için Yallapp'ın kendi uygulamasıdır: mesaiye başlama ve bitirme, işler ve adımları, teslimat sırasında canlı konum, kodla giriş ve birden çok şirket için tek uygulama.",
    eyebrow: "Yallapp'ın bir uygulaması",
    headline: "Kuryeleriniz için kurye uygulaması.",
    sub: "Her teslimat, kuryenizin cebinde. Yallapp'taki teslimat şirketlerinin kuryeleri için Yallapp'ın kendi uygulaması: işleri, her adımı ve yolu, çalıştıkları her şirket için.",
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
      { icon: "apartment", name: "Birden çok şirket için tek uygulama", text: "Yallapp'ta birden fazla şirkete çalışan kurye aralarında geçiş yapar." },
      { icon: "schedule", name: "Mesaide ve mesai dışında", text: "Kuryeler başlarken mesaiye girer; işler yalnızca mesaidekilere gelir." },
      { icon: "payments", name: "Tahsilatlı işler", text: "Her iş nereden alınacağını, nereye bırakılacağını ve ne tahsil edileceğini söyler." },
      { icon: "my_location", name: "Yalnızca teslimatta canlı konum", text: "Konum paket yoldayken gider, sonra durur." },
      { icon: "translate", name: "Türkçe, İngilizce ve Arapça", text: "Uygulama kuryenin dilini izler; Arapçada sağdan sola." },
    ],
    shotsTitle: "Kuryenin ekranları",
    shotsText: "Uygulamanın kendi ekranları, örnek şirketler ve işlerle.",
    shots: {
      companies: "Yallapp Courier'da kuryenin teslimat yaptığı şirketler, her biri bekleyen işleriyle",
      jobs: "Yallapp Courier'da görevdeki kuryenin işleri: adresler, mesafe ve tahsil edilecek nakit",
      waiting: "Yallapp Courier'da şirketin kurye bekleyen işleri",
      take: "Yallapp Courier'da bekleyen bir iş: tahsil edilecek nakit, haritada yol ve Bu işi al düğmesi",
      job: "Yallapp Courier'da alınmış bir iş; Yoldayım, Teslim edildi ve Teslim edemedim düğmeleriyle",
    },
    companyEyebrow: "Teslimat şirketleri için",
    companyTitle: "Kuryelerinizle nasıl başlarsınız",
    company: [
      { name: "Teslimat uygulamanızı yapın", text: "Müşterilerinizin uygulaması ve sevk paneliniz, Yallapp Studio'da, teslimat uygulamalarını içeren bir pakette." },
      { name: "Yallapp Courier'ı seçin", text: "Teslimat ayarlarınızda kuryelerinizin onda çalışacağını seçin. Onlar için hiçbir şey derlemez, hiçbir şey yayınlamazsınız." },
      { name: "Kuryelerinizi ekleyin", text: "Her birini adı, cep telefonu ya da e-postası ve aracıyla. Giriş yapar, şirketinizi seçer ve işlerinizi adınız ve logonuzla görürler." },
    ],
    companyApp: "Teslimat uygulamasını görün",
    companyPlans: "Studio paketleri ve fiyatları",
    trust: "Yallapp tarafından yapıldı ve yayınlandı.",
    trustText: "Yallapp Courier, uygulamalarını Yallapp'ta çalıştıran teslimat şirketlerinin kuryeleri için Yallapp'ın kendi uygulamasıdır. App Store'da Yallapp'ın ve yallapp.com.tr'nin sahibi ABDELRAHMAN MAHMOUD'un geliştirici hesabıyla yayınlanır.",
    guide: "Yallapp Courier rehberi",
    privacy: "Paylaştıkları: gizlilik politikası, bölüm 3",
    contact: "Bize ulaşın",
    iconAlt: "Yallapp Courier uygulama simgesi",
  },
};

type Links = { appStore: string | null; googlePlay: string | null };

/** The published store links, from Admin › Settings › Yallapp Courier (Google Play has a default); none for a store it isn't on yet. */
async function storeLinks(): Promise<Links> {
  const setting = await courierHubSetting(await getStore()).catch(() => ({ playUrl: COURIER_PLAY_URL, appStoreUrl: null }));
  return { appStore: setting.appStoreUrl || null, googlePlay: setting.playUrl || null };
}

/** A real screen of the app, in the page's language, in the site's own phone frame (components/device-frame.tsx). */
function Phone({ shot, lang, className = "", eager = false }: { shot: CourierShot; lang: Lang; className?: string; eager?: boolean }) {
  return (
    <PhoneFrame className={className}>
      <img
        src={`/screens/courier-${shot}${lang === "en" ? "" : `-${lang}`}.webp`}
        alt={WORDS[lang].shots[shot]}
        width={720}
        height={1560}
        loading={eager ? "eager" : "lazy"}
        className="absolute inset-0 h-full w-full object-cover"
      />
    </PhoneFrame>
  );
}

/** The store buttons, as Yallapp Business has them (components/business-app.tsx): only the stores the app is on. */
function Stores({ links, lang }: { links: Links; lang: Lang }) {
  const b = messagesFor(lang).businessApp;
  const stores = [
    { id: "app-store", url: links.appStore, mark: "app_store", name: "App Store", line: b.appStoreLine },
    { id: "google-play", url: links.googlePlay, mark: "google_play", name: "Google Play", line: b.googlePlayLine },
  ] as const;
  const live = stores.filter((s) => s.url);
  if (!live.length) return null;
  return (
    <ul className="m-0 flex list-none flex-wrap gap-3 p-0" data-courier-stores="">
      {live.map((s) => (
        <li key={s.id}>
          <a
            href={s.url!}
            target="_blank"
            rel="noopener"
            className="flex h-[56px] items-center gap-3 rounded-[14px] bg-ivory ps-4 pe-5 text-midnight no-underline transition-[translate] hover:-translate-y-px hover:text-midnight"
            data-courier-store={s.id}
          >
            <StoreMark store={s.mark} size={28} />
            <span className="flex flex-col items-start gap-[3px] leading-none">
              <span className="text-[11px] font-medium opacity-80">{s.line}</span>
              <span className="text-[18px] font-bold tracking-[-0.2px]" dir="ltr">
                {s.name}
              </span>
            </span>
            <span className="sr-only">{b.newTab}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}

const number = (i: number) => String(i + 1).padStart(2, "0");

/** The night, as the pricing page opens: the big title, whose app it is, the stores, and two phones running off its edge. */
export async function CourierHero({ lang, w }: PageSectionProps) {
  const words = WORDS[lang];
  const links = await storeLinks();
  const ar = lang === "ar";
  return (
    <section aria-labelledby="courier-title" className="on-dark relative overflow-clip bg-[#0e0d24] text-white" data-courier-hero="">
      <div className="mx-auto grid max-w-[1200px] items-start gap-x-10 gap-y-6 px-4 pt-14 sm:px-6 sm:pt-[88px] min-[900px]:grid-cols-[1.1fr_1fr]">
        <div className="flex min-w-0 flex-col gap-6 min-[900px]:pt-6 min-[900px]:pb-32">
          <span className="flex min-h-[34px] items-center gap-2.5 self-start rounded-full border border-night-line bg-night-2 py-1 ps-1 pe-3.5 text-[13px] font-semibold">
            <img src="/brand/yallapp-courier-icon.webp" alt={words.iconAlt} width={28} height={28} className="size-7 rounded-[8px]" />
            {w("eyebrow")}
          </span>
          <h1
            id="courier-title"
            className={`m-0 text-[44px] font-extrabold text-balance sm:text-[64px] lg:text-[80px] ${ar ? "leading-[1.35]" : "leading-[1.02] tracking-[-1.4px] sm:tracking-[-2px] lg:tracking-[-2.6px]"}`}
          >
            {w("headline")}
          </h1>
          <p className="m-0 max-w-[34em] text-[17px] leading-[1.7] text-night-text sm:text-[19px]">{w("sub")}</p>
          <Stores links={links} lang={lang} />
        </div>
        {/* Two phones, tilted and overlapping; the band's bottom edge cuts them. */}
        <div className="relative h-[400px] sm:h-[560px] min-[900px]:h-auto min-[900px]:min-h-[620px] min-[900px]:self-stretch">
          <div className="absolute start-0 top-20 w-[54%] max-w-[340px] -rotate-6 rtl:rotate-6 min-[900px]:top-36">
            <Phone shot={HERO_SHOTS[1]!} lang={lang} eager className="w-full" />
          </div>
          <div className="absolute end-0 top-0 w-[58%] max-w-[360px] rotate-[5deg] rtl:-rotate-[5deg] min-[900px]:top-12">
            <Phone shot={HERO_SHOTS[0]!} lang={lang} eager className="w-full" />
          </div>
        </div>
      </div>
    </section>
  );
}

/** How a delivery works: four steps on cream, their numbers in Ember. */
export function CourierJourney({ lang, w, v }: PageSectionProps) {
  const words = WORDS[lang];
  return (
    <section aria-label={v("title")} className="bg-cream" data-courier-journey="">
      <div className="mx-auto flex max-w-[1160px] flex-col gap-12 px-4 py-16 sm:px-6 sm:py-24">
        <SectionTitle eyebrow={v("eyebrow")} title={w("title")} />
        <ol className="m-0 grid list-none gap-x-8 gap-y-10 p-0 sm:grid-cols-2 lg:grid-cols-4">
          {words.journey.map((step, i) => (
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
  );
}

/** What's in it: a numbered list with hairlines. */
export function CourierFeatures({ lang, w, v }: PageSectionProps) {
  const words = WORDS[lang];
  return (
    <section aria-label={v("title")} data-courier-features="">
      <div className="mx-auto flex max-w-[1160px] flex-col gap-12 px-4 py-16 sm:px-6 sm:py-24">
        <SectionTitle eyebrow={v("eyebrow")} title={w("title")} />
        <ul className="m-0 grid list-none gap-x-10 p-0 sm:grid-cols-2 lg:grid-cols-3">
          {words.features.map((f, i) => (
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
  );
}

/** The courier's screens: four tall phones, staggered, on ivory. */
export function CourierShots({ lang, w, v }: PageSectionProps) {
  return (
    <section aria-label={v("title")} className="bg-ivory" data-courier-shots="">
      <div className="mx-auto flex max-w-[1160px] flex-col gap-12 px-4 py-16 sm:px-6 sm:py-24">
        <SectionTitle eyebrow={v("eyebrow")} title={w("title")} text={v("text") ? w("text") : undefined} />
        <div className="grid grid-cols-2 items-start justify-items-center gap-x-5 gap-y-8 lg:grid-cols-4 lg:gap-x-8">
          {SHOTS.map((shot, i) => (
            <Phone key={shot} shot={shot} lang={lang} className={`w-full max-w-[250px] ${i % 2 ? "mt-12 lg:mt-24" : ""}`} />
          ))}
        </div>
      </div>
    </section>
  );
}

/** 299.15 A company's three steps to its couriers working in it, on cream, with the delivery app and Studio's plans to go on to. */
export function CourierCompany({ lang, w, v }: PageSectionProps) {
  const lp = (path: string) => localePath(lang, path);
  return (
    <section aria-label={v("title")} className="bg-cream" data-courier-company="">
      <div className="mx-auto flex max-w-[1160px] flex-col gap-12 px-4 py-16 sm:px-6 sm:py-24">
        <SectionTitle eyebrow={v("eyebrow")} title={w("title")} />
        <ol className="m-0 grid list-none gap-x-8 gap-y-10 p-0 md:grid-cols-3">
          {WORDS[lang].company.map((step, i) => (
            <li key={step.name} className="flex flex-col gap-2.5 border-t border-line-strong pt-6">
              <span aria-hidden="true" className="text-[13px] font-bold tracking-[1px] text-accent" dir="ltr">
                {number(i)}
              </span>
              <h3 className="m-0 text-xl font-bold">{step.name}</h3>
              <p className="m-0 text-[15px] leading-relaxed text-ink-4">{step.text}</p>
            </li>
          ))}
        </ol>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
          <Link href={lp("/yallapp-studio/delivery")} className="flex min-h-[50px] items-center py-2 leading-snug gap-2 rounded-xl bg-midnight px-[22px] text-base font-bold text-white no-underline hover:bg-ink-3 hover:text-white">
            {w("app")}
            <Icon name="arrow_forward" size={20} />
          </Link>
          <Link href={`${lp("/pricing")}#studio`} className="text-base font-semibold text-ink underline underline-offset-4 hover:text-accent">
            {w("plans")}
          </Link>
        </div>
      </div>
    </section>
  );
}

/** Whose app it is, in the night as the hero, with its guide, privacy and contact. */
export function CourierHelp({ lang, w }: PageSectionProps) {
  const lp = (path: string) => localePath(lang, path);
  const ar = lang === "ar";
  return (
    <section aria-labelledby="courier-trust" className="on-dark border-b border-night-line bg-[#0e0d24] text-white" data-courier-help="">
      <div className="mx-auto flex max-w-[1160px] flex-col gap-6 px-4 py-16 sm:px-6 sm:py-24">
        <span className="flex items-center gap-2 self-start rounded-full bg-ember px-3 py-1 text-[12px] font-bold tracking-[0.5px] text-white uppercase">
          <Icon name="verified" size={16} />
          {w("badge")}
        </span>
        <h2
          id="courier-trust"
          className={`m-0 max-w-[820px] text-[34px] font-extrabold text-balance sm:text-[52px] ${ar ? "leading-[1.35]" : "leading-[1.06] tracking-[-1px] sm:tracking-[-1.6px]"}`}
        >
          {w("title")}
        </h2>
        <p className="m-0 max-w-[40em] text-[17px] leading-relaxed text-night-text sm:text-lg">{w("text")}</p>
        <div className="flex flex-wrap gap-3 pt-2">
          <Link href={lp("/docs/yallapp-courier")} className="flex min-h-[50px] items-center py-2 leading-snug gap-2 rounded-xl bg-ivory px-[22px] text-base font-bold text-midnight no-underline hover:bg-white hover:text-midnight">
            <Icon name="menu_book" size={20} />
            {w("guide")}
          </Link>
          <Link href={lp("/privacy")} className="flex min-h-[50px] items-center py-2 leading-snug gap-2 rounded-xl border border-night-muted/70 px-[22px] text-base font-semibold text-white no-underline hover:border-ivory hover:text-white">
            <Icon name="shield" size={20} />
            {w("privacy")}
          </Link>
          <Link href={lp("/contact")} className="flex min-h-[50px] items-center py-2 leading-snug gap-2 rounded-xl border border-night-muted/70 px-[22px] text-base font-semibold text-white no-underline hover:border-ivory hover:text-white">
            <Icon name="mail" size={20} />
            {w("contact")}
          </Link>
        </div>
      </div>
    </section>
  );
}

/* ===== The editor's widgets ===== */

/** 281 The page's sections by the editor's widget (lib/site-editor/products.ts). */
export const COURIER_SECTION_COMPONENTS: Record<string, PageSection> = {
  courierHero: CourierHero,
  courierJourney: CourierJourney,
  courierFeatures: CourierFeatures,
  courierShots: CourierShots,
  courierCompany: CourierCompany,
  courierHelp: CourierHelp,
};

/** The page's built-in texts in a language, by widget and field: its own words. */
export async function courierWords(lang: Lang): Promise<Record<string, Record<string, string>>> {
  const w = WORDS[lang];
  return {
    courierHero: { eyebrow: w.eyebrow, headline: w.headline, sub: w.sub },
    courierJourney: { eyebrow: w.journeyEyebrow, title: w.journeyTitle },
    courierFeatures: { eyebrow: w.featuresEyebrow, title: w.featuresTitle },
    courierShots: { eyebrow: w.shotsEyebrow, title: w.shotsTitle, text: w.shotsText },
    courierCompany: { eyebrow: w.companyEyebrow, title: w.companyTitle, app: w.companyApp, plans: w.companyPlans },
    courierHelp: { badge: w.eyebrow, title: w.trust, text: w.trustText, guide: w.guide, privacy: w.privacy, contact: w.contact },
  };
}
