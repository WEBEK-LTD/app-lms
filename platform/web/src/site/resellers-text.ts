import type { IconName } from "@/components/icon-names";
import type { Lang } from "@/i18n/config";
import type { ApplyField } from "@/lib/agencies/apply";
import type { AgencyClientCount } from "@/lib/data/types";

/**
 * 92.11 The resellers page's words (/resellers, in English, Modern Standard
 * Arabic and Turkish). Only what agencies get today (Phase 92): the panel,
 * wholesale by tier, their own prices and payments, the extras, templates,
 * white label by tier (brand and address) and what happens to their clients
 * if they stop. No percentage or price: the team sets the tiers.
 */

export interface ResellersFormWords {
  title: string;
  text: string;
  name: string;
  agencyName: string;
  email: string;
  phone: string;
  phoneHint: string;
  country: string;
  countryPick: string;
  website: string;
  clients: string;
  clientsPick: string;
  counts: Record<AgencyClientCount, string>;
  message: string;
  messageHint: string;
  submit: string;
  sending: string;
  privacy: string;
  privacyLink: string;
  /** Above the fields when the server sent the form back. */
  check: string;
  required: Partial<Record<ApplyField, string>>;
  invalid: Partial<Record<ApplyField, string>>;
  long: string;
  messageLong: string;
  rateLimited: string;
  failed: string;
  successTitle: string;
  successText: string;
}

export interface ResellersWords {
  /** The page's title in search results: 20 to 50 characters before " · Yallapp". */
  seoTitle: string;
  /** 70 to 160 characters. */
  description: string;
  /** Its name in its place below the home page (search results' breadcrumbs). */
  trailName: string;
  eyebrow: string;
  title: string;
  intro: string;
  glanceTitle: string;
  glance: string[];
  apply: string;
  glanceNote: string;
  benefitsTitle: string;
  benefitsText: string;
  benefits: { icon: IconName; title: string; text: string }[];
  stepsTitle: string;
  steps: { title: string; text: string }[];
  notesTitle: string;
  notes: string[];
  form: ResellersFormWords;
  /** 299.8 The closing band, said to an agency (every other page's is to a business that wants its app). */
  closing: { title: string; text: string };
}

const ICONS: IconName[] = ["dashboard", "percent", "payments", "storefront", "dashboard_customize", "palette", "language", "verified_user"];
const benefits = (list: [string, string][]) => list.map(([title, text], i) => ({ icon: ICONS[i]!, title, text }));

export const RESELLERS_WORDS: Record<Lang, ResellersWords> = {
  en: {
    seoTitle: "Become a Yallapp reseller for your agency",
    description: "Resell Yallapp's Android and iOS apps to your clients: one panel, your own prices and payments, templates, and white label by tier. Apply online.",
    trailName: "Resellers",
    eyebrow: "For agencies",
    title: "Resell Yallapp to your clients, at your own prices",
    intro:
      "For agencies that build websites, apps and marketing for businesses. Run every client's account from one panel, buy their plans at your tier's discount, and charge them what you choose. With white label, they see your brand instead of ours.",
    glanceTitle: "Apply in a few minutes",
    glance: ["Your own agency panel", "Wholesale prices by tier", "Your prices, paid to you", "White label by tier"],
    apply: "Apply now",
    glanceNote: "Our team reads every application and gets back to you.",
    benefitsTitle: "What your agency gets",
    benefitsText: "Everything here is in Yallapp today, in the agency panel and in your clients' dashboards.",
    benefits: benefits([
      ["One panel for every client", "Your clients' accounts and apps on one page: each app's plan, what renews soon and what needs you. Add a client in a minute, and open their dashboard as your agency."],
      ["Wholesale prices by tier", "You buy your clients' plans from us at your tier's discount, with one statement a month. Your clients never see what you paid."],
      ["Your prices, paid to you", "Set your own prices. Your clients pay you by bank transfer, or online through your own Stripe, PayPal or Kashier account. Yallapp never holds their money."],
      ["More to sell", "Resell add-ons, storage packs and Yalla LMS at your own prices. Your cost is our price less your tier's discount, paid from your balance."],
      ["Templates that save hours", "Copy an app from one client to another, or save it as a template for your next client. Its design, pages, content and pictures come along; people, orders and keys never do."],
      ["Your brand, not ours", "With white label, your clients see your name, logo, colour and support contact in their dashboard, on the sign-in pages and in our emails to them. Add your own mail server and WhatsApp number, and their emails and sign-in codes come from you."],
      ["Your own address", "With white label, your clients sign in at your own domain, which our team connects for you, or at a ready address of ours without the Yallapp name."],
      ["Clients who are never stranded", "If your agency ever stops, your clients move to Yallapp and their apps keep working."],
    ]),
    stepsTitle: "How to start",
    steps: [
      { title: "Apply", text: "Tell us about your agency with the form below. It takes a few minutes." },
      { title: "We talk", text: "Our team gets in touch to understand your clients and agree on your tier." },
      { title: "Your agency opens", text: "We turn your Yallapp account into an agency account, and the agency panel appears in your dashboard. No account yet? Sign up with the email you applied with." },
      { title: "Add your clients", text: "Add your clients, build their apps, set your prices and, when your tier includes it, your brand." },
    ],
    notesTitle: "Good to know",
    notes: [
      "Your tier, its discount and how you pay us (plan by plan, or from a balance you top up) are agreed with our team when your agency opens.",
      "White label comes with some tiers. With the others, ask us about adding it.",
      "Our team connects your own domain after you add it, so it can take a little while.",
      "Your clients keep their own accounts: their billing, team and apps stay theirs, and you work in them as their agency.",
    ],
    closing: { title: "Ready to offer apps to your own clients?", text: "Send your application with the form above, or talk to our team on WhatsApp first." },
    form: {
      title: "Apply to become a reseller",
      text: "Tell us about your agency. Our team reads every application and replies by email or on WhatsApp.",
      name: "Your name",
      agencyName: "Agency name",
      email: "Email",
      phone: "Phone or WhatsApp",
      phoneHint: "With the country code, like +90 532 000 00 00.",
      country: "Country",
      countryPick: "Choose a country",
      website: "Website (optional)",
      clients: "Roughly how many clients do you have?",
      clientsPick: "Choose one",
      counts: { "0": "None yet", "1-5": "1 to 5", "6-20": "6 to 20", "21-50": "21 to 50", "51+": "More than 50" },
      message: "About your agency",
      messageHint: "What you do, for whom, and what you'd like to offer your clients.",
      submit: "Send my application",
      sending: "Sending…",
      privacy: "We use these details only to answer your application.",
      privacyLink: "Privacy policy",
      check: "Please check the fields marked below.",
      required: {
        name: "Enter your name.",
        agencyName: "Enter your agency's name.",
        email: "Enter your email.",
        phone: "Enter your phone or WhatsApp number.",
        country: "Choose your country.",
        clients: "Choose roughly how many clients you have.",
        message: "Tell us a little about your agency.",
      },
      invalid: {
        name: "Enter your full name.",
        agencyName: "Enter your agency's full name.",
        email: "Enter a valid email address.",
        phone: "Enter the number with its country code, like +90 532 000 00 00.",
        country: "Choose a country from the list.",
        website: "Enter a website address, like your-agency.com, or leave it empty.",
      },
      long: "This is too long.",
      messageLong: "Keep your message under 2,000 characters.",
      rateLimited: "You've sent several applications in a short time. Please try again later, or message us on WhatsApp.",
      failed: "Your application couldn't be sent just now. Please try again in a moment.",
      successTitle: "Thank you, your application is in",
      successText: "Our team will read it and get back to you by email or on WhatsApp.",
    },
  },
  ar: {
    seoTitle: "برنامج الموزعين للوكالات من Yallapp",
    description: "أعِد بيع تطبيقات Android وiOS من Yallapp لعملائك: لوحة واحدة، وأسعارك ومدفوعاتك، والقوالب، والعلامة البيضاء حسب المستوى. قدّم طلبك الآن.",
    trailName: "الموزعون",
    eyebrow: "للوكالات",
    title: "أعِد بيع Yallapp لعملائك بأسعارك أنت",
    intro:
      "للوكالات التي تبني المواقع والتطبيقات وتقدّم التسويق للشركات. أدِر حسابات عملائك كلها من لوحة واحدة، واشترِ باقاتهم بخصم مستواك، وحدّد ما تتقاضاه منهم. ومع العلامة البيضاء يرى عملاؤك علامتك بدلًا من علامتنا.",
    glanceTitle: "قدّم طلبك في دقائق",
    glance: ["لوحة خاصة بوكالتك", "أسعار جملة حسب المستوى", "أسعارك أنت، والدفع لك", "العلامة البيضاء حسب المستوى"],
    apply: "قدّم طلبك الآن",
    glanceNote: "يقرأ فريقنا كل طلب ويتواصل معك.",
    benefitsTitle: "ما تحصل عليه وكالتك",
    benefitsText: "كل ما هنا متاح اليوم في Yallapp، في لوحة الوكالة وفي لوحات عملائك.",
    benefits: benefits([
      ["لوحة واحدة لكل عملائك", "حسابات عملائك وتطبيقاتهم في صفحة واحدة: باقة كل تطبيق، وما يتجدد قريبًا، وما يحتاج إليك. أضف عميلًا في دقيقة، وافتح لوحته باسم وكالتك."],
      ["أسعار جملة حسب المستوى", "تشتري باقات عملائك منا بخصم مستواك، مع كشف حساب واحد كل شهر. ولا يرى عملاؤك أبدًا ما دفعته."],
      ["أسعارك أنت، والدفع لك", "حدّد أسعارك بنفسك. يدفع لك عملاؤك بالتحويل البنكي، أو عبر الإنترنت من خلال حسابك أنت في Stripe أو PayPal أو Kashier. ولا تحتفظ Yallapp بأموالهم أبدًا."],
      ["المزيد لتبيعه", "أعِد بيع الإضافات وباقات التخزين وYalla LMS بأسعارك. وتكلفتك هي سعرنا بعد خصم مستواك، وتُدفع من رصيدك."],
      ["قوالب توفّر عليك الوقت", "انسخ تطبيقًا من عميل إلى آخر، أو احفظه قالبًا لعميلك التالي. ينتقل معه التصميم والصفحات والمحتوى والصور، ولا ينتقل الأشخاص ولا الطلبات ولا المفاتيح أبدًا."],
      ["علامتك أنت لا علامتنا", "مع العلامة البيضاء يرى عملاؤك اسمك وشعارك ولونك وبيانات الدعم الخاصة بك في لوحتهم، وفي صفحات تسجيل الدخول، وفي رسائلنا إليهم. وأضف خادم بريدك ورقم WhatsApp الخاص بك لتصلهم الرسائل ورموز الدخول منك أنت."],
      ["عنوانك الخاص", "مع العلامة البيضاء، يسجّل عملاؤك الدخول من نطاقك الخاص الذي يربطه فريقنا لك، أو من عنوان جاهز لدينا لا يحمل اسم Yallapp."],
      ["عملاء لا يُتركون وحدهم", "إذا توقفت وكالتك يومًا، ينتقل عملاؤك إلى Yallapp وتستمر تطبيقاتهم في العمل."],
    ]),
    stepsTitle: "كيف تبدأ",
    steps: [
      { title: "قدّم طلبك", text: "عرّفنا بوكالتك من خلال النموذج أدناه، ولن يستغرق ذلك سوى دقائق." },
      { title: "نتحدث معًا", text: "يتواصل معك فريقنا ليتعرّف إلى عملائك ويتفق معك على مستواك." },
      { title: "تُفتح وكالتك", text: "نحوّل حسابك في Yallapp إلى حساب وكالة، فتظهر لوحة الوكالة في لوحتك. ألا تملك حسابًا بعد؟ أنشئه بالبريد الذي قدّمت به طلبك." },
      { title: "أضف عملاءك", text: "أضف عملاءك، وابنِ تطبيقاتهم، وحدّد أسعارك، وعلامتك أيضًا إذا كان مستواك يشملها." },
    ],
    notesTitle: "من المفيد أن تعرف",
    notes: [
      "يُتفق مع فريقنا عند فتح وكالتك على مستواك وخصمه وطريقة دفعك لنا (باقةً باقةً، أو من رصيد تشحنه).",
      "العلامة البيضاء مشمولة في بعض المستويات، وفي غيرها اسألنا عن إضافتها.",
      "يربط فريقنا نطاقك الخاص بعد أن تضيفه، وقد يستغرق ذلك بعض الوقت.",
      "يحتفظ عملاؤك بحساباتهم: يبقى الدفع والفريق والتطبيقات لهم، وتعمل أنت فيها بصفتك وكالتهم.",
    ],
    closing: { title: "هل أنت مستعد لتقديم التطبيقات لعملائك؟", text: "أرسل طلبك بالنموذج أعلاه، أو تحدّث مع فريقنا أولًا على WhatsApp." },
    form: {
      title: "قدّم طلبك لتصبح موزعًا",
      text: "عرّفنا بوكالتك. يقرأ فريقنا كل طلب ويردّ عليك بالبريد الإلكتروني أو عبر WhatsApp.",
      name: "اسمك",
      agencyName: "اسم الوكالة",
      email: "البريد الإلكتروني",
      phone: "الهاتف أو WhatsApp",
      phoneHint: "مع رمز الدولة، مثل ‎+20 100 000 0000.",
      country: "الدولة",
      countryPick: "اختر دولة",
      website: "الموقع الإلكتروني (اختياري)",
      clients: "كم عميلًا لديك تقريبًا؟",
      clientsPick: "اختر",
      counts: { "0": "لا عملاء بعد", "1-5": "من 1 إلى 5", "6-20": "من 6 إلى 20", "21-50": "من 21 إلى 50", "51+": "أكثر من 50" },
      message: "عن وكالتك",
      messageHint: "ماذا تقدّم، ولمن، وما الذي تودّ أن تقدّمه لعملائك.",
      submit: "أرسل طلبي",
      sending: "جارٍ الإرسال…",
      privacy: "نستخدم هذه البيانات للرد على طلبك فقط.",
      privacyLink: "سياسة الخصوصية",
      check: "يُرجى مراجعة الحقول المحددة أدناه.",
      required: {
        name: "أدخل اسمك.",
        agencyName: "أدخل اسم وكالتك.",
        email: "أدخل بريدك الإلكتروني.",
        phone: "أدخل رقم هاتفك أو WhatsApp.",
        country: "اختر دولتك.",
        clients: "اختر عدد عملائك تقريبًا.",
        message: "أخبرنا قليلًا عن وكالتك.",
      },
      invalid: {
        name: "أدخل اسمك الكامل.",
        agencyName: "أدخل اسم وكالتك كاملًا.",
        email: "أدخل بريدًا إلكترونيًا صحيحًا.",
        phone: "أدخل الرقم مع رمز الدولة، مثل ‎+20 100 000 0000.",
        country: "اختر دولة من القائمة.",
        website: "أدخل عنوان موقع، مثل your-agency.com، أو اتركه فارغًا.",
      },
      long: "هذا النص أطول من اللازم.",
      messageLong: "اجعل رسالتك أقل من 2,000 حرف.",
      rateLimited: "أرسلت عدة طلبات في وقت قصير. حاول مرة أخرى لاحقًا، أو راسلنا عبر WhatsApp.",
      failed: "تعذّر إرسال طلبك الآن. حاول مرة أخرى بعد قليل.",
      successTitle: "شكرًا لك، وصلنا طلبك",
      successText: "سيقرؤه فريقنا ويتواصل معك بالبريد الإلكتروني أو عبر WhatsApp.",
    },
  },
  tr: {
    seoTitle: "Ajanslar için Yallapp bayilik programı",
    description: "Yallapp'in Android ve iOS uygulamalarını müşterilerinize satın: tek panel, kendi fiyatlarınız ve tahsilatınız, şablonlar, seviyeye göre beyaz etiket.",
    trailName: "Bayilik programı",
    eyebrow: "Ajanslar için",
    title: "Yallapp'i müşterilerinize kendi fiyatlarınızla satın",
    intro:
      "İşletmelere web sitesi, uygulama ve pazarlama hizmeti veren ajanslar için. Tüm müşteri hesaplarınızı tek panelden yönetin, paketlerini seviyenizin indirimiyle satın alın ve fiyatınızı kendiniz belirleyin. Beyaz etiketle müşterileriniz bizim değil, sizin markanızı görür.",
    glanceTitle: "Birkaç dakikada başvurun",
    glance: ["Ajansınıza özel panel", "Seviyeye göre toptan fiyatlar", "Fiyat sizin, ödeme size", "Seviyeye göre beyaz etiket"],
    apply: "Hemen başvurun",
    glanceNote: "Ekibimiz her başvuruyu okur ve size döner.",
    benefitsTitle: "Ajansınız neler kazanır",
    benefitsText: "Buradaki her şey bugün Yallapp'te var: ajans panelinde ve müşterilerinizin panellerinde.",
    benefits: benefits([
      ["Tüm müşterileriniz tek panelde", "Müşterilerinizin hesapları ve uygulamaları tek sayfada: her uygulamanın paketi, yakında yenilenecekler ve sizi bekleyenler. Bir dakikada müşteri ekleyin, panelini ajansınız adına açın."],
      ["Seviyeye göre toptan fiyatlar", "Müşterilerinizin paketlerini bizden seviyenizin indirimiyle alırsınız; her ay tek bir hesap özeti gelir. Müşterileriniz ne ödediğinizi hiçbir zaman görmez."],
      ["Fiyat sizin, ödeme size", "Fiyatlarınızı kendiniz belirleyin. Müşterileriniz size banka havalesiyle ya da kendi Stripe, PayPal veya Kashier hesabınız üzerinden online öder. Yallapp onların parasını hiçbir zaman tutmaz."],
      ["Satacak daha fazlası", "Eklentileri, depolama paketlerini ve Yalla LMS'i kendi fiyatlarınızla satın. Maliyetiniz, fiyatımızdan seviye indiriminiz düşülmüş tutardır ve bakiyenizden ödenir."],
      ["Zaman kazandıran şablonlar", "Bir uygulamayı bir müşteriden diğerine kopyalayın ya da sonraki müşteriniz için şablon olarak kaydedin. Tasarım, sayfalar, içerik ve görseller taşınır; kişiler, siparişler ve anahtarlar asla taşınmaz."],
      ["Bizim değil, sizin markanız", "Beyaz etiketle müşterileriniz kendi panellerinde, giriş sayfalarında ve onlara gönderdiğimiz e-postalarda sizin adınızı, logonuzu, renginizi ve destek iletişim bilgilerinizi görür. Kendi e-posta sunucunuzu ve WhatsApp numaranızı ekleyin; e-postaları ve giriş kodları sizden gelsin."],
      ["Kendi adresiniz", "Beyaz etiketle müşterileriniz, ekibimizin sizin için bağladığı kendi alan adınızdan ya da Yallapp adının geçmediği hazır bir adresimizden giriş yapar."],
      ["Müşterileriniz ortada kalmaz", "Ajansınız bir gün çalışmayı bırakırsa müşterileriniz Yallapp'e geçer ve uygulamaları çalışmaya devam eder."],
    ]),
    stepsTitle: "Nasıl başlanır",
    steps: [
      { title: "Başvurun", text: "Aşağıdaki formla ajansınızı bize anlatın. Yalnızca birkaç dakika sürer." },
      { title: "Görüşelim", text: "Ekibimiz müşterilerinizi tanımak ve seviyenizi birlikte belirlemek için sizinle iletişime geçer." },
      { title: "Ajansınız açılır", text: "Yallapp hesabınızı ajans hesabına çeviririz ve ajans paneli panelinizde görünür. Henüz hesabınız yok mu? Başvurduğunuz e-postayla kaydolun." },
      { title: "Müşterilerinizi ekleyin", text: "Müşterilerinizi ekleyin, uygulamalarını oluşturun, fiyatlarınızı ve seviyeniz kapsıyorsa markanızı belirleyin." },
    ],
    notesTitle: "Bilmeniz gerekenler",
    notes: [
      "Seviyeniz, indiriminiz ve bize nasıl ödeyeceğiniz (paket paket ya da yüklediğiniz bakiyeden) ajansınız açılırken ekibimizle birlikte belirlenir.",
      "Beyaz etiket bazı seviyelere dahildir. Diğerlerinde eklemek için bize sorun.",
      "Kendi alan adınızı ekledikten sonra ekibimiz bağlar; bu biraz zaman alabilir.",
      "Müşterileriniz kendi hesaplarını korur: ödemeleri, ekipleri ve uygulamaları onlarda kalır; siz bu hesaplarda ajansları olarak çalışırsınız.",
    ],
    closing: { title: "Müşterilerinize uygulama sunmaya hazır mısınız?", text: "Yukarıdaki formla başvurunuzu gönderin ya da önce WhatsApp'tan ekibimizle konuşun." },
    form: {
      title: "Bayi olmak için başvurun",
      text: "Ajansınızı bize anlatın. Ekibimiz her başvuruyu okur ve size e-postayla ya da WhatsApp'tan döner.",
      name: "Adınız",
      agencyName: "Ajansınızın adı",
      email: "E-posta",
      phone: "Telefon veya WhatsApp",
      phoneHint: "Ülke koduyla, örneğin +90 532 000 00 00.",
      country: "Ülke",
      countryPick: "Bir ülke seçin",
      website: "Web sitesi (isteğe bağlı)",
      clients: "Yaklaşık kaç müşteriniz var?",
      clientsPick: "Seçin",
      counts: { "0": "Henüz yok", "1-5": "1 ile 5 arası", "6-20": "6 ile 20 arası", "21-50": "21 ile 50 arası", "51+": "50'den fazla" },
      message: "Ajansınız hakkında",
      messageHint: "Ne yaptığınızı, kimlere hizmet verdiğinizi ve müşterilerinize ne sunmak istediğinizi yazın.",
      submit: "Başvurumu gönder",
      sending: "Gönderiliyor…",
      privacy: "Bu bilgileri yalnızca başvurunuza yanıt vermek için kullanırız.",
      privacyLink: "Gizlilik politikası",
      check: "Lütfen aşağıda işaretli alanları kontrol edin.",
      required: {
        name: "Adınızı girin.",
        agencyName: "Ajansınızın adını girin.",
        email: "E-posta adresinizi girin.",
        phone: "Telefon veya WhatsApp numaranızı girin.",
        country: "Ülkenizi seçin.",
        clients: "Yaklaşık müşteri sayınızı seçin.",
        message: "Bize ajansınızdan biraz bahsedin.",
      },
      invalid: {
        name: "Adınızı ve soyadınızı girin.",
        agencyName: "Ajansınızın tam adını girin.",
        email: "Geçerli bir e-posta adresi girin.",
        phone: "Numarayı ülke koduyla girin, örneğin +90 532 000 00 00.",
        country: "Listeden bir ülke seçin.",
        website: "Bir web sitesi adresi girin (örneğin ajansiniz.com) ya da boş bırakın.",
      },
      long: "Bu çok uzun.",
      messageLong: "Mesajınız 2.000 karakteri geçmesin.",
      rateLimited: "Kısa sürede birkaç başvuru gönderdiniz. Lütfen daha sonra tekrar deneyin ya da bize WhatsApp'tan yazın.",
      failed: "Başvurunuz şu anda gönderilemedi. Lütfen biraz sonra tekrar deneyin.",
      successTitle: "Teşekkürler, başvurunuz bize ulaştı",
      successText: "Ekibimiz başvurunuzu okuyup size e-postayla ya da WhatsApp'tan dönecek.",
    },
  },
};
