import type { StarterQuestion } from "./types";

/**
 * The team's official questions and answers. Each answer follows what the
 * product does today (the /docs guide it links, checked against the
 * roadmap's done items) and is written step by step.
 */
export const STARTER_QUESTIONS: StarterQuestion[] = [
  {
    key: "create-account",
    section: "general",
    tags: ["account", "getting-started", "studio"],
    title: {
      en: "How do I create a Yallapp account and start my first app?",
      ar: "كيف أنشئ حسابًا على Yallapp وأبدأ تطبيقي الأول؟",
      tr: "Yallapp hesabını nasıl açarım ve ilk uygulamama nasıl başlarım?",
    },
    body: {
      en: "I'm new to Yallapp. What do I need to sign up, do I have to wait for my account to be approved, and what is the first thing I should do once I'm in?",
      ar: "أنا جديد على Yallapp. ما الذي أحتاجه للتسجيل؟ وهل عليّ انتظار الموافقة على حسابي؟ وما أول ما ينبغي فعله بعد الدخول؟",
      tr: "Yallapp'te yeniyim. Kaydolmak için neye ihtiyacım var, hesabımın onaylanmasını beklemem gerekiyor mu ve girdikten sonra ilk ne yapmalıyım?",
    },
    answer: {
      en: `Welcome! Your account is active as soon as you sign up, so you can start right away.

**1. Sign up**
Open **Create an account** and enter your full name, email, WhatsApp number (with its country code) and a password of at least 10 characters. Your website is optional: an app can also come from Shopify and other platforms, or from no website at all. Accept the terms and select **Create account**.

**2. Choose where to start**
You land on **What does your business do?**. Pick your kind of business to see our real demos for it, or start empty:
- **Start from an empty app** opens the app editor, for an app built on your website, shop or academy.
- **Start an empty Studio project** opens Yallapp Studio, where you design every screen yourself.

**3. Try a demo, then make it yours**
Each demo can be tried live first. Choose one, give your app its name, and select **Create my app**: the Studio editor opens with all of the demo's pages, photos and entries, ready to change.

**4. Finish the setup steps, then publish**
Branding, the store listing and the publishing keys are set in the setup steps. You can design and try before you choose a plan; building and publishing an app needs its plan.

Guides: [Create your account](/docs/create-account), [Yallapp Studio](/docs/yallapp-studio) and [The setup steps](/docs/setup-steps).`,
      ar: `أهلًا بك! يصبح حسابك نشطًا فور التسجيل، فتستطيع البدء مباشرة.

**1. التسجيل**
افتح **إنشاء حساب** وأدخل اسمك الكامل وبريدك الإلكتروني ورقم واتساب (مع رمز الدولة) وكلمة مرور لا تقل عن 10 أحرف. الموقع الإلكتروني اختياري: فالتطبيق يمكن أن يأتي محتواه من Shopify ومنصات أخرى، أو من دون موقع أصلًا. وافق على الشروط ثم اختر **إنشاء حساب**.

**2. اختر من أين تبدأ**
تصل إلى صفحة **ما نشاطك التجاري؟**. اختر نوع نشاطك لترى العروض التجريبية الحقيقية الخاصة به، أو ابدأ فارغًا:
- **البدء بتطبيق فارغ** يفتح محرر التطبيق، لتطبيق مبني على موقعك أو متجرك أو أكاديميتك.
- **البدء بمشروع Studio فارغ** يفتح Yallapp Studio، حيث تصمّم كل شاشة بنفسك.

**3. جرّب عرضًا تجريبيًا ثم اجعله لك**
يمكنك تجربة كل عرض تجريبي مباشرة أولًا. اختر واحدًا، وأعطِ تطبيقك اسمه، ثم اختر **أنشئ تطبيقي**: يُفتح محرر Studio بكل صفحات العرض وصوره ومحتواه، جاهزًا للتعديل.

**4. أكمل خطوات الإعداد ثم انشر**
تُضبط الهوية وصفحة المتجر ومفاتيح النشر في خطوات الإعداد. يمكنك التصميم والتجربة قبل اختيار الباقة؛ أما بناء التطبيق ونشره فيحتاجان إلى باقته.

الأدلة: [أنشئ حسابك](/docs/create-account) و[Yallapp Studio](/docs/yallapp-studio) و[خطوات الإعداد](/docs/setup-steps).`,
      tr: `Hoş geldiniz! Hesabınız kaydolduğunuz anda etkin olur, yani hemen başlayabilirsiniz.

**1. Kaydolun**
**Hesap oluştur** sayfasını açın; adınızı ve soyadınızı, e-postanızı, WhatsApp numaranızı (ülke koduyla) ve en az 10 karakterlik bir şifre girin. Web siteniz isteğe bağlıdır: bir uygulama Shopify ve diğer platformlardan ya da hiç web sitesi olmadan da gelebilir. Koşulları kabul edin ve **Hesap oluştur**'u seçin.

**2. Nereden başlayacağınızı seçin**
**İşletmeniz ne yapıyor?** sayfasına gelirsiniz. İşletme türünüzü seçip ona ait gerçek demolarımızı görün ya da boş başlayın:
- **Boş bir uygulamayla başla**, web sitenize, mağazanıza veya akademinize dayanan bir uygulama için uygulama düzenleyicisini açar.
- **Boş bir Studio projesiyle başla**, her ekranı kendiniz tasarladığınız Yallapp Studio'yu açar.

**3. Bir demoyu deneyin, sonra kendinize uyarlayın**
Her demoyu önce canlı deneyebilirsiniz. Birini seçin, uygulamanıza adını verin ve **Uygulamamı oluştur**'u seçin: Studio düzenleyicisi demonun tüm sayfaları, fotoğrafları ve içerikleriyle, değiştirmeye hazır açılır.

**4. Kurulum adımlarını tamamlayın, sonra yayınlayın**
Marka, mağaza sayfası ve yayın anahtarları kurulum adımlarında ayarlanır. Plan seçmeden önce tasarlayıp deneyebilirsiniz; bir uygulamayı derlemek ve yayınlamak için planı gerekir.

Rehberler: [Hesabınızı oluşturun](/docs/create-account), [Yallapp Studio](/docs/yallapp-studio) ve [Kurulum adımları](/docs/setup-steps).`,
    },
  },
  {
    key: "card-payments",
    section: "payments",
    tags: ["payments", "stripe", "iyzico", "kashier"],
    title: {
      en: "Which payment gateways can my app use, and where does the money go?",
      ar: "ما بوابات الدفع التي يمكن أن يستخدمها تطبيقي، وإلى أين تذهب الأموال؟",
      tr: "Uygulamam hangi ödeme altyapılarını kullanabilir ve para nereye gider?",
    },
    body: {
      en: "My app has no website behind it. I want customers to pay by card for their orders. Which providers are supported, which currencies, and does Yallapp hold the money?",
      ar: "تطبيقي ليس وراءه موقع إلكتروني، وأريد أن يدفع العملاء ثمن طلباتهم بالبطاقة. ما مزوّدو الدفع المدعومون؟ وما العملات؟ وهل تحتفظ Yallapp بالأموال؟",
      tr: "Uygulamamın arkasında bir web sitesi yok. Müşterilerin siparişlerini kartla ödemesini istiyorum. Hangi sağlayıcılar destekleniyor, hangi para birimleri var ve parayı Yallapp mı tutuyor?",
    },
    answer: {
      en: `Apps without a website take card payments through **iyzico** (Türkiye), **Kashier** or **Fawaterk** (Egypt), **Stripe** or **PayPal**, into **your own** account. Customers enter their card on the provider's secure page; Yallapp never sees the card and never holds the money.

**Connect your account**
1. Open the page where you set your prices: **Products**, or **Courses**, **Menu**, **Events**, **Membership plans** or **Campaigns** for your kind of app.
2. Under **Card payments**, open **Use your own payment account** and choose your provider.
3. Paste your keys:
   - **iyzico**: the **API key** and **Secret key** from the merchant panel (Settings). Prices in TRY, USD or EUR.
   - **Kashier**: the **Merchant ID** (MID-…), **Payment API key** and **Secret key** (Integrate now). Prices in EGP, USD or EUR.
   - **Fawaterk**: the **API key** (Integrations). Prices in EGP, USD, SAR, AED or EUR.
   - **Stripe**: the **Publishable key** and **Secret key**, both test keys or both live keys, then add the webhook endpoint the page shows.
   - **PayPal**: the **Client ID** and **Secret** of a REST app. Prices in USD or EUR.

An order is marked paid only when the provider confirms the payment.

Guide: [Card payments](/docs/card-payments).`,
      ar: `تقبل التطبيقات التي ليس لها موقع الدفعَ بالبطاقة عبر **iyzico** (تركيا) أو **Kashier** أو **Fawaterk** (مصر) أو **Stripe** أو **PayPal**، في **حسابك أنت**. يُدخل العميل بطاقته في صفحة المزوّد الآمنة؛ لا ترى Yallapp البطاقة ولا تحتفظ بالأموال أبدًا.

**اربط حسابك**
1. افتح الصفحة التي تضبط فيها أسعارك: **المنتجات**، أو **الدورات** أو **قائمة الطعام** أو **الفعاليات** أو **خطط العضوية** أو **الحملات** بحسب نوع تطبيقك.
2. ضمن **الدفع بالبطاقة** افتح **استخدام حساب الدفع الخاص بي** واختر مزوّدك.
3. الصق مفاتيحك:
   - **iyzico**: **مفتاح API** و**المفتاح السري** من لوحة التاجر (الإعدادات). الأسعار بالليرة التركية أو الدولار أو اليورو.
   - **Kashier**: **معرّف التاجر** (MID-…) و**مفتاح API للدفع** و**المفتاح السري** (Integrate now). الأسعار بالجنيه المصري أو الدولار أو اليورو.
   - **Fawaterk**: **مفتاح API** (Integrations). الأسعار بالجنيه المصري أو الدولار أو الريال السعودي أو الدرهم الإماراتي أو اليورو.
   - **Stripe**: **المفتاح المنشور** و**المفتاح السري**، كلاهما للاختبار أو كلاهما للتشغيل الفعلي، ثم أضف نقطة الـ webhook التي تعرضها الصفحة.
   - **PayPal**: **Client ID** و**Secret** لتطبيق REST. الأسعار بالدولار أو اليورو.

لا يُعلَّم الطلب مدفوعًا إلا بعد أن يؤكد المزوّد الدفع.

الدليل: [الدفع بالبطاقة](/docs/card-payments).`,
      tr: `Web sitesi olmayan uygulamalar kart ödemelerini **iyzico** (Türkiye), **Kashier** veya **Fawaterk** (Mısır), **Stripe** ya da **PayPal** üzerinden, **kendi** hesabınıza alır. Müşteri kartını sağlayıcının güvenli sayfasına girer; Yallapp kartı hiç görmez ve parayı hiç tutmaz.

**Hesabınızı bağlayın**
1. Fiyatlarınızı belirlediğiniz sayfayı açın: **Ürünler** ya da uygulama türünüze göre **Kurslar**, **Menü**, **Etkinlikler**, **Üyelik planları** veya **Kampanyalar**.
2. **Kartla ödemeler** altında **Kendi ödeme hesabımı kullan**'ı açın ve sağlayıcınızı seçin.
3. Anahtarlarınızı yapıştırın:
   - **iyzico**: üye işyeri panelinden (Ayarlar) **API anahtarı** ve **Gizli anahtar**. Fiyatlar TRY, USD veya EUR.
   - **Kashier**: **Merchant ID** (MID-…), **Payment API key** ve **Secret key** (Integrate now). Fiyatlar EGP, USD veya EUR.
   - **Fawaterk**: **API anahtarı** (Integrations). Fiyatlar EGP, USD, SAR, AED veya EUR.
   - **Stripe**: **Publishable key** ve **Secret key**, ikisi de test ya da ikisi de canlı anahtar; ardından sayfanın gösterdiği webhook adresini ekleyin.
   - **PayPal**: bir REST uygulamasının **Client ID** ve **Secret** değerleri. Fiyatlar USD veya EUR.

Bir sipariş, ancak sağlayıcı ödemeyi onayladığında ödendi olarak işaretlenir.

Rehber: [Kartla ödemeler](/docs/card-payments).`,
    },
  },
  {
    key: "multi-vendor-places",
    section: "restaurants",
    tags: ["multi-vendor", "delivery", "commission", "statements"],
    title: {
      en: "How do restaurants and shops join my multi-vendor app, and how is their commission worked out?",
      ar: "كيف تنضم المطاعم والمتاجر إلى تطبيقي متعدد البائعين، وكيف تُحسب عمولتها؟",
      tr: "Restoranlar ve mağazalar çok satıcılı uygulamama nasıl katılır, komisyonları nasıl hesaplanır?",
    },
    body: {
      en: "I'm building one delivery app for many restaurants and supermarkets. How do I add places, what can each place do on its own, and how do I settle with them?",
      ar: "أبني تطبيق توصيل واحدًا لعدد من المطاعم ومحلات السوبرماركت. كيف أضيف الأماكن؟ وما الذي يستطيع كل مكان فعله بنفسه؟ وكيف أسوّي الحسابات معهم؟",
      tr: "Birçok restoran ve market için tek bir teslimat uygulaması kuruyorum. Mekânları nasıl eklerim, her mekân kendi başına neler yapabilir ve onlarla nasıl hesaplaşırım?",
    },
    answer: {
      en: `A multi-vendor app is a Yallapp Studio project: many places in one delivery app under your name.

**Add places**
- **By your joining form**: build a form with the fields you want (the logo included) and send its link. Each place fills it in, and you **approve** or **decline** it. Approving adds the place.
- **Yourself**: add a place with its details, hours, delivery and staff.

For each place, set its **commission** (a percentage or a fixed amount) and its **tax rate**.

**Each place's panel**
The place's staff sign in on the web with a code sent to their email. There they take new orders (accept with a time, turn down, prepare, mark ready), pause orders or set the place busy, keep the menu, stock and photos up to date, import a catalog (Excel, CSV, TSV, JSON or a Google Sheets export, up to 5 MB a file) and see their statements. Places never see customers' phone numbers or emails.

**Delivery**
Each place uses **your couriers** (you set the fee: fixed, a percentage or by the kilometre) or **its own delivery** (its own fee and smallest order).

**Settling up**
Payments go to your own payment account; Yallapp never takes them. **Statements** show, for every place and period, sales before and after discounts, who paid each discount, the commission and tax, delivery, refunds and what is owed each way. Export them as Excel, CSV or PDF.

Guide: [Multi-vendor apps](/docs/multi-vendor).`,
      ar: `التطبيق متعدد البائعين مشروع في Yallapp Studio: أماكن كثيرة في تطبيق توصيل واحد يحمل اسمك.

**إضافة الأماكن**
- **عبر نموذج الانضمام**: أنشئ نموذجًا بالحقول التي تريدها (ومنها الشعار) وأرسل رابطه. يملؤه كل مكان، ثم **تقبله** أو **ترفضه**. القبول يضيف المكان.
- **بنفسك**: أضف مكانًا ببياناته وساعات عمله والتوصيل والعاملين فيه.

لكل مكان تحدد **عمولته** (نسبة مئوية أو مبلغًا ثابتًا) و**نسبة الضريبة**.

**لوحة كل مكان**
يسجّل العاملون في المكان دخولهم على الويب برمز يُرسل إلى بريدهم. وهناك يستقبلون الطلبات الجديدة (يقبلونها مع وقت التجهيز، أو يرفضونها، ويجهّزونها، ويعلّمونها جاهزة)، ويوقفون الطلبات مؤقتًا أو يجعلون المكان مشغولًا، ويحدّثون القائمة والمخزون والصور، ويستوردون الكتالوج (Excel أو CSV أو TSV أو JSON أو ملف مُصدَّر من Google Sheets، حتى 5 ميغابايت للملف)، ويطّلعون على كشوف حساباتهم. لا يرى المكان أبدًا أرقام هواتف العملاء ولا بريدهم.

**التوصيل**
يستعمل كل مكان **مندوبيك** (وتحدد أنت رسم التوصيل: ثابتًا أو نسبة مئوية أو بالكيلومتر) أو **توصيله الخاص** (برسمه وأقل قيمة طلب لديه).

**تسوية الحسابات**
تذهب المدفوعات إلى حساب الدفع الخاص بك؛ ولا تأخذ Yallapp منها شيئًا. تعرض **كشوف الحساب** لكل مكان وكل فترة: المبيعات قبل الخصومات وبعدها، ومن تحمّل كل خصم، والعمولة والضريبة، والتوصيل، والمبالغ المستردة، وما هو مستحق لكل طرف. صدّرها بصيغة Excel أو CSV أو PDF.

الدليل: [التطبيقات متعددة البائعين](/docs/multi-vendor).`,
      tr: `Çok satıcılı uygulama bir Yallapp Studio projesidir: sizin adınızı taşıyan tek bir teslimat uygulamasında birçok mekân.

**Mekân ekleyin**
- **Katılım formunuzla**: istediğiniz alanlarla (logo dahil) bir form oluşturun ve bağlantısını gönderin. Her mekân formu doldurur, siz de **onaylar** ya da **reddedersiniz**. Onaylamak mekânı ekler.
- **Kendiniz**: bir mekânı bilgileri, çalışma saatleri, teslimatı ve çalışanlarıyla ekleyin.

Her mekân için **komisyonunu** (yüzde ya da sabit tutar) ve **vergi oranını** belirleyin.

**Her mekânın paneli**
Mekânın çalışanları web'de e-postalarına gelen bir kodla giriş yapar. Orada yeni siparişleri alır (süre vererek kabul eder, reddeder, hazırlar, hazır olarak işaretler), siparişleri duraklatır ya da mekânı meşgul yapar, menüyü, stoku ve fotoğrafları güncel tutar, katalog içe aktarır (Excel, CSV, TSV, JSON veya Google Sheets dışa aktarımı, dosya başına 5 MB'a kadar) ve hesap dökümlerini görürler. Mekânlar müşterilerin telefon numaralarını ve e-postalarını asla görmez.

**Teslimat**
Her mekân **sizin kuryelerinizi** (ücreti siz belirlersiniz: sabit, yüzde ya da kilometre başına) veya **kendi teslimatını** (kendi ücreti ve en düşük sipariş tutarıyla) kullanır.

**Hesaplaşma**
Ödemeler kendi ödeme hesabınıza gider; Yallapp bunlardan pay almaz. **Hesap dökümleri** her mekân ve dönem için indirim öncesi ve sonrası satışları, her indirimi kimin karşıladığını, komisyon ve vergiyi, teslimatı, iadeleri ve iki tarafın birbirine borcunu gösterir. Excel, CSV veya PDF olarak dışa aktarın.

Rehber: [Çok satıcılı uygulamalar](/docs/multi-vendor).`,
    },
  },
];
