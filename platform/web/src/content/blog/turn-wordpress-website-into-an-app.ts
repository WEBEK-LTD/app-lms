import type { BlogPost } from "./types";

/** 322 How does a WordPress website become an Android and iPhone app: the three ways, what to prepare, the steps and what goes wrong. */
export const turnWordpressWebsiteIntoAnApp: BlogPost = {
  slug: "turn-wordpress-website-into-an-app",
  published: "2026-12-31",
  screen: "store-home",
  related: ["/integrations", "/docs/wordpress-plugin", "/solutions/store", "/solutions/academy", "/solutions/news", "/blog/tutor-lms-mobile-app"],
  text: {
    en: {
      title: "How to turn your WordPress website into a mobile app",
      metaTitle: "Turn your WordPress website into a mobile app",
      description: "Three ways to turn a WordPress website into an Android and iPhone app, which one fits your site, what to prepare, the steps, and what usually goes wrong.",
      keyword: "turn WordPress website into mobile app",
      intro:
        "You can turn a WordPress website into a mobile app in three ways: show the site itself inside an app, pay a developer to write one from scratch, or use a platform that reads your content through a plugin. Yallapp is the third kind: its plugin brings your courses, products, appointments or posts into an app under your own name, and your website keeps working as it does today.",
      body: `## Which of the three ways fits your site?

- **The website inside an app.** The app opens your site in a frame, called a web view. It is the least work, and everything on the site is there. It also still feels like a website, and [Apple can reject apps that look like a web page in a frame](/docs/store-rejections).
- **An app written from scratch.** A developer writes the app and its connection to your site. You get exactly the screens you ask for, and you need someone to look after both for as long as the app lives. Choose this when your idea looks like no other kind of app.
- **A platform with a plugin.** The screens for courses, products and appointments already exist. You connect your site and add your name, logo and colours. You have less freedom than with your own code, so check first that the platform supports the plugins your site runs on.

A quick test: write down the five things people do most on your site. If they are things like buying, booking, learning or reading, a platform will cover them. If two of the five exist nowhere else, talk to a developer.

## Does your website need an app at all?

An app is for people who come back: students in the middle of a course, customers who order every month, readers who look in every morning. It puts your icon on their phone, keeps them signed in and lets you send them notifications.

If most of your visitors arrive from a search, read one page and leave, work on the website first. And keep the website in any case. It is how new people find you, and with a plugin it is also where the app gets its content.

## What can a WordPress website become?

That depends on the plugin that holds your content. The Yallapp plugin reads these:

- **Courses** in Tutor LMS, LearnPress, LifterLMS, MasterStudy LMS, Sensei LMS, Masteriyo or LearnDash become an [academy app](/solutions/academy). We wrote a separate guide to the [Tutor LMS mobile app](/blog/tutor-lms-mobile-app).
- **Products** in WooCommerce become a [store app](/solutions/store), with a cart, your own checkout and order updates. More in [WooCommerce mobile app](/blog/woocommerce-mobile-app).
- **Appointments** in Amelia, BookingPress or LatePoint become a [bookings app](/solutions/bookings).
- **Posts** become a [news and blog app](/solutions/news), with their pictures, categories and authors, free for everyone to read.

Ordinary pages, such as About us, don't come across by themselves. You build the app's own pages from ready blocks: banners, lists of your products or courses, opening hours, contact buttons and more.

## What should you prepare first?

- WordPress 6.0 or later and PHP 7.4 or later, on https
- One of the plugins above, up to date and active
- An app icon (a square PNG, 1024 × 1024 pixels) and your logo
- A privacy policy on a public page and a support email, which both stores ask for
- A Google Play developer account and, for iPhone, an Apple Developer Program membership, both in your own name

Open the [developer accounts](/docs/developer-accounts) first, because Google's and Apple's checks can take from a day to a few weeks.

> On a personal Google Play account made after 13 November 2023, Google first asks for a closed test with at least 12 people for 14 days in a row. A company account doesn't need it.

## How to turn a WordPress website into a mobile app, step by step

This is how it goes with Yallapp. Nothing in it needs code.

1. Create an account and choose the kind of app: academy, store, bookings or news.
2. Choose the app's plan. It comes with a license key for the plugin.
3. Download the plugin from your dashboard. In WordPress, open **Plugins › Add New Plugin › Upload Plugin**, activate it and paste the key.
4. Read the **Compatibility status** card. It lists the course, shop and booking plugins it found.
5. In **App setup**, choose **My WordPress site**, enter its address, then add your name, icon, colours and store texts.
6. Arrange the home page and the bottom tabs, and open the preview in your browser or on your phone.
7. Finish the setup, and your app is built. We publish it for you under your own accounts: on Google Play with every plan, and on the App Store from the Growth plan up.

Every setting is explained in [Install the WordPress plugin](/docs/wordpress-plugin).

## What stays on your website?

Your content, your members and your checkout. The app reads them live, so a price or a lesson you change in WordPress changes in the app too. Customers pay on your WooCommerce checkout, and people sign in with the account they already have on the site.

The app's pages, look and languages are set in the dashboard and show the next time the app opens. You need a new version only for a new name, icon or logo, or when the app itself gets new features.

One thing follows from this: when the site is down, the app has nothing new to load. Good hosting matters more once you have an app.

## What usually goes wrong?

- **A security plugin or the host blocks requests.** The preview then shows no content. Allow our address, as [Preview your app](/docs/preview-your-app) explains.
- **Members have no phone number on the site.** People sign in with a code on WhatsApp by default. If your members registered by email, turn on email sign-in so they reach the same account.
- **The stores' reviewers can't sign in.** Set a test number and a fixed code in the plugin, and give both to Google and Apple.
- **Selling digital content on iPhone.** Physical products sell on both phones. Digital products from your shop sell only on Android, and paid courses sell on iPhone only with [in-app purchases](/docs/in-app-purchases), from the Growth plan up.

## What does it cost?

Three things: the platform's plan or the developer's work, Google's one-time registration fee, and Apple's yearly fee if you want an iPhone app. The fees go straight to Google and Apple. Our plans are on the [pricing page](/pricing), and [what a mobile app costs](/blog/mobile-app-cost) goes through each part.

The first plan an account pays for by card starts with 7 days free. In those days you get only the Android APK, to try your app on a phone, and you pay nothing if you cancel before they end. To see a finished app first, install one on an Android phone from the [demo page](/demo).`,
      faq: [
        {
          q: "Do I need to know how to code to turn my WordPress site into an app?",
          a: "Not with a platform that has a plugin. With Yallapp you install the plugin, set up the app in a dashboard and follow step-by-step guides for the stores. You need a developer only if you connect your own API.",
        },
        {
          q: "How long does it take?",
          a: "The build itself usually takes 15 to 45 minutes once the setup is complete. The waiting is elsewhere: Google's and Apple's checks of a new developer account take from a day to a few weeks, and their review of the app usually takes a few days.",
        },
        {
          q: "Will my website change?",
          a: "No. Your content, your members and your checkout stay in WordPress, and the app reads them from there. The app's own pages and look are set in the Yallapp dashboard.",
        },
        {
          q: "My site has both courses and a shop. Which kind of app do I choose?",
          a: "Choose the one people come back for most: the kind of app decides its screens, and you can change it later. If the shop only sells your courses, choose an academy app, because WooCommerce can be the checkout for its paid courses.",
        },
        {
          q: "What if my site uses a plugin you don't support?",
          a: "A developer can serve our documented API from your website, for academy, store, bookings and news apps. Or you can manage the app's content in the Yallapp dashboard instead.",
        },
      ],
    },
    ar: {
      title: "تحويل موقع ووردبريس إلى تطبيق جوال: دليل عملي",
      metaTitle: "تحويل موقع ووردبريس إلى تطبيق جوال",
      description: "ثلاث طرق لتحويل موقع ووردبريس إلى تطبيق Android وiPhone: أيّها يناسب موقعك، وما الذي تجهّزه، وخطوات الربط بالإضافة، والمشكلات المعتادة وحلولها.",
      keyword: "تحويل موقع ووردبريس إلى تطبيق",
      intro:
        "يمكن تحويل موقع ووردبريس (WordPress) إلى تطبيق جوال بثلاث طرق: عرض الموقع نفسه داخل تطبيق، أو تكليف مبرمج بكتابة تطبيق من الصفر، أو استخدام منصة تقرأ محتوى الموقع عبر إضافة. وYallapp من النوع الثالث: تنقل إضافته دوراتك أو منتجاتك أو مواعيدك أو مقالاتك إلى تطبيق يحمل اسمك، ويبقى موقعك يعمل كما هو.",
      body: `## أي الطرق الثلاث تناسب موقعك؟

- **الموقع داخل تطبيق.** يفتح التطبيق موقعك داخل إطار (web view). هذه أقل الطرق جهدًا، وكل ما في الموقع يظهر كما هو. لكن المستخدم يشعر أنه ما زال في موقع، و[قد ترفض Apple التطبيقات التي تبدو كصفحة ويب داخل إطار](/docs/store-rejections).
- **تطبيق يُكتب من الصفر.** يكتب المبرمج التطبيق ويربطه بموقعك. تحصل على الشاشات التي تطلبها بالضبط، وتحتاج إلى من يتابع التطبيق والربط ما دام التطبيق يعمل. اختر هذه الطريقة حين لا تشبه فكرتك أي نوع معروف من التطبيقات.
- **منصة لها إضافة.** شاشات الدورات والمنتجات والمواعيد جاهزة. تربط موقعك وتضع اسمك وشعارك وألوانك. حريتك هنا أقل مما يتيحه تطبيق يُكتب لك خصيصًا، فتأكد أولًا أن المنصة تدعم الإضافات التي يعمل بها موقعك.

اختبار سريع: اكتب الأشياء الخمسة التي يفعلها الناس في موقعك أكثر من غيرها. إن كانت شراءً أو حجزًا أو تعلّمًا أو قراءة، فالمنصة تكفيك. وإن كان بينها شيئان لا تجدهما في أي تطبيق آخر، فتحدّث مع مبرمج.

## هل يحتاج موقعك إلى تطبيق أصلًا؟

التطبيق لمن يعود إليك: طالب في منتصف دورته لدى مركز تدريب في القاهرة، أو عميلة تطلب العطر نفسه كل شهرين من متجرك في الرياض، أو قارئ يفتح أخبارك كل صباح. تبقى أيقونتك على هاتفه، ويظل مسجّل الدخول، وتصله إشعاراتك.

أما إن كان معظم زوارك يأتون من البحث، ويقرؤون صفحة واحدة ثم يغادرون، فابدأ بتحسين الموقع. وفي الحالتين لا تستغنِ عن الموقع: منه يعرفك الناس لأول مرة، ومنه يأخذ التطبيق محتواه.

## إلى أي تطبيق يمكن أن يتحوّل موقعك؟

يتوقف ذلك على الإضافة التي تدير محتواك. وهذا ما تقرؤه إضافة Yallapp:

- **الدورات** على Tutor LMS أو LearnPress أو LifterLMS أو MasterStudy LMS أو Sensei LMS أو Masteriyo أو LearnDash تصبح [تطبيق أكاديمية](/solutions/academy). ولدينا دليل مستقل عن [تطبيق Tutor LMS](/blog/tutor-lms-mobile-app).
- **المنتجات** على ووكومرس (WooCommerce) تصبح [تطبيق متجر](/solutions/store) فيه السلة وصفحة الدفع الخاصة بك وإشعارات الطلبات. والتفاصيل في مقال [تطبيق متجر ووكومرس](/blog/woocommerce-mobile-app).
- **المواعيد** على Amelia أو BookingPress أو LatePoint تصبح [تطبيق حجوزات](/solutions/bookings)، لعيادة أو صالون مثلًا.
- **المقالات** تصبح [تطبيق أخبار ومدوّنة](/solutions/news)، بصورها وتصنيفاتها وأسماء كتّابها، والقراءة فيه مجانية للجميع.

الصفحات العادية، مثل «من نحن»، لا تنتقل وحدها. تبني صفحات التطبيق من كتل جاهزة: لافتات، وقوائم بمنتجاتك أو دوراتك، وساعات العمل، وأزرار التواصل وغيرها.

## ماذا تجهّز أولًا؟

- WordPress 6.0 أو أحدث، وPHP 7.4 أو أحدث، عبر https
- إحدى الإضافات السابقة، محدّثة ومفعّلة
- أيقونة التطبيق (صورة PNG مربعة، 1024 × 1024 بكسل) وشعارك
- صفحة عامة لسياسة الخصوصية وبريد إلكتروني للدعم، فمتجرا Google وApple يطلبانهما
- حساب مطوّر على Google Play، وعضوية Apple Developer Program إن أردت تطبيق iPhone، وكلاهما باسمك

ابدأ بفتح [حسابات المطوّرين](/docs/developer-accounts)، لأن مراجعة Google وApple لها قد تستغرق من يوم إلى بضعة أسابيع.

> إن كان حسابك على Google Play شخصيًا وأُنشئ بعد 13 نوفمبر 2023، تطلب Google أولًا اختبارًا مغلقًا مع 12 شخصًا على الأقل لمدة 14 يومًا متتالية. ولا يحتاج حساب الشركة إلى ذلك.

## خطوات تحويل موقع ووردبريس إلى تطبيق

هكذا يتم الأمر مع Yallapp، ولا تحتاج أي خطوة إلى برمجة:

1. أنشئ حسابًا واختر نوع التطبيق: أكاديمية أو متجر أو حجوزات أو أخبار.
2. اختر باقة التطبيق. يصلك معها مفتاح ترخيص الإضافة.
3. نزّل الإضافة من لوحة التحكم. ثم افتح في ووردبريس **Plugins › Add New Plugin › Upload Plugin**، وفعّلها، والصق المفتاح.
4. راجع بطاقة **Compatibility status**: تعرض ما عثرت عليه إضافتنا من إضافات الدورات والمتجر والحجز على موقعك.
5. في **إعداد التطبيق** اختر **موقعي على WordPress** وأدخل عنوانه، ثم أضف الاسم والأيقونة والألوان ونصوص المتجر.
6. رتّب الصفحة الرئيسية والتبويبات السفلية، وافتح المعاينة في المتصفح أو على هاتفك.
7. أكمل الإعداد، فيُبنى تطبيقك. وننشره نيابةً عنك تحت حساباتك أنت: على Google Play في كل الباقات، وعلى App Store بدءًا من باقة Growth.

وتجد شرح كل إعداد في دليل [تثبيت إضافة WordPress](/docs/wordpress-plugin).

## ما الذي يبقى على موقعك؟

المحتوى والأعضاء وصفحة الدفع. يقرؤها التطبيق مباشرةً، فإن غيّرت سعرًا أو درسًا في ووردبريس تغيّر في التطبيق أيضًا. يدفع العميل في صفحة الدفع على متجرك، ويسجّل الدخول بحسابه الموجود على الموقع.

أما صفحات التطبيق ومظهره ولغاته فتضبطها من لوحة التحكم، وتظهر عند فتح التطبيق في المرة التالية. ولا تحتاج إلى إصدار جديد إلا لتغيير الاسم أو الأيقونة أو الشعار، أو حين تُضاف مزايا جديدة إلى التطبيق نفسه.

ويترتب على ذلك أمر مهم: إن توقف موقعك، فلن يجد التطبيق محتوى جديدًا يحمّله. لذلك تزداد أهمية الاستضافة الجيدة بعد إطلاق التطبيق.

## ما المشكلات المعتادة وكيف تتجنبها؟

- **إضافة أمان أو شركة الاستضافة تحظر الطلبات.** فتظهر المعاينة بلا محتوى. اسمح بعنواننا كما يشرح دليل [معاينة تطبيقك](/docs/preview-your-app).
- **حسابات الأعضاء بلا رقم هاتف.** يسجّل الناس الدخول عادةً برمز على WhatsApp. فإن كان أعضاؤك مسجّلين بالبريد الإلكتروني، فعّل الدخول بالبريد ليصلوا إلى الحساب نفسه.
- **مراجعو المتاجر لا يستطيعون الدخول.** اضبط في الإضافة رقمًا تجريبيًا ورمزًا ثابتًا، وأعطهما لكل من Google وApple.
- **بيع المحتوى الرقمي على iPhone.** المنتجات المادية تُباع على الهاتفين. أما المنتجات الرقمية في متجرك فتُباع على Android فقط، والدورات المدفوعة لا تُباع على iPhone إلا عبر [الشراء داخل التطبيق](/docs/in-app-purchases)، بدءًا من باقة Growth.

## كم يكلّف تحويل الموقع إلى تطبيق؟

تتكوّن التكلفة من ثلاثة أشياء: باقة المنصة أو أجر المبرمج، ورسوم التسجيل لدى Google وتُدفع مرة واحدة، ورسوم Apple السنوية إن أردت تطبيق iPhone. وتدفع هذه الرسوم إلى Google وApple مباشرةً. تجد باقاتنا في [صفحة الأسعار](/pricing)، ويشرح مقال [تكلفة عمل تطبيق](/blog/mobile-app-cost) كل جزء منها.

أول باقة يدفع حسابك مقابلها بالبطاقة تبدأ بـ 7 أيام مجانًا. تحصل خلالها على ملف APK فقط، لتجربة تطبيقك على هاتف Android، ولا تدفع شيئًا إن ألغيت قبل انتهائها. وإن أردت أن ترى تطبيقًا مكتملًا قبل ذلك، فثبّت أحد تطبيقاتنا التجريبية على هاتف Android من [صفحة التجربة](/demo).`,
      faq: [
        {
          q: "هل أحتاج إلى البرمجة لتحويل موقع ووردبريس إلى تطبيق؟",
          a: "لا، إن استخدمت منصة لها إضافة. مع Yallapp تثبّت الإضافة، وتُعدّ التطبيق من لوحة التحكم، وتتبع أدلة المتاجر خطوة بخطوة. ولا تحتاج إلى مبرمج إلا إذا ربطت واجهة برمجية خاصة بك.",
        },
        {
          q: "كم يستغرق الأمر؟",
          a: "بناء التطبيق نفسه يستغرق عادةً من 15 إلى 45 دقيقة بعد اكتمال الإعداد. أما الانتظار ففي مكان آخر: مراجعة حسابات المطوّرين الجديدة لدى Google وApple من يوم إلى بضعة أسابيع، ومراجعة التطبيق نفسه بضعة أيام عادةً.",
        },
        {
          q: "هل سيتغيّر موقعي؟",
          a: "لا. يبقى محتواك وأعضاؤك وصفحة الدفع على ووردبريس، ويقرؤها التطبيق من هناك. أما صفحات التطبيق ومظهره فتُضبط في لوحة تحكم Yallapp.",
        },
        {
          q: "في موقعي دورات ومتجر معًا، فأي نوع من التطبيقات أختار؟",
          a: "اختر النوع الذي يعود الناس من أجله أكثر، فنوع التطبيق يحدد شاشاته، ويمكنك تغييره لاحقًا. وإن كان متجرك يبيع الدورات فقط فاختر تطبيق أكاديمية، لأن ووكومرس يمكن أن يكون صفحة الدفع لدوراتها المدفوعة.",
        },
        {
          q: "ماذا لو كان موقعي يستخدم إضافة لا تدعمونها؟",
          a: "يمكن لمبرمج أن يربط موقعك عبر واجهتنا البرمجية الموثّقة، وذلك لتطبيقات الأكاديميات والمتاجر والحجوزات والأخبار. أو تدير محتوى التطبيق من لوحة تحكم Yallapp.",
        },
      ],
    },
    tr: {
      title: "WordPress sitesini mobil uygulamaya çevirme rehberi",
      metaTitle: "WordPress sitenizi mobil uygulamaya çevirin",
      description: "WordPress sitesini Android ve iPhone uygulamasına çevirmenin üç yolu: sitenize hangisi uyar, neler hazırlanır, adımlar nelerdir ve en çok nerede takılınır.",
      keyword: "WordPress sitesini mobil uygulamaya çevirme",
      intro:
        "WordPress sitesini mobil uygulamaya çevirmenin üç yolu vardır: siteyi olduğu gibi bir uygulamanın içinde göstermek, bir yazılımcıya sıfırdan uygulama yazdırmak ya da içeriğinizi bir eklentiyle okuyan bir platform kullanmak. Yallapp üçüncü gruptadır: eklentisi kurslarınızı, ürünlerinizi, randevularınızı veya yazılarınızı kendi adınızı taşıyan bir uygulamaya getirir, siteniz de bugünkü gibi çalışmaya devam eder.",
      body: `## Üç yoldan hangisi sitenize uyar?

- **Uygulamanın içinde web sitesi.** Uygulama, sitenizi bir çerçevede (web görünümü) açar. En az iş isteyen yol budur ve sitedeki her şey oradadır. Ama kullanıcı hâlâ bir web sitesinde olduğunu hisseder; ayrıca [Apple, bir çerçevedeki web sayfasına benzeyen uygulamaları reddedebilir](/docs/store-rejections).
- **Sıfırdan yazılan uygulama.** Yazılımcı hem uygulamayı hem de sitenizle bağlantısını yazar. İstediğiniz ekranları birebir alırsınız; karşılığında, uygulama yaşadığı sürece ikisine de bakacak birine ihtiyacınız olur. Fikriniz bilinen hiçbir uygulama türüne benzemiyorsa bunu seçin.
- **Eklentisi olan bir platform.** Kurs, ürün ve randevu ekranları hazırdır. Sitenizi bağlar; adınızı, logonuzu ve renklerinizi eklersiniz. Kendi kodunuz kadar özgür değilsiniz, bu yüzden önce platformun sitenizdeki eklentileri desteklediğinden emin olun.

Kısa bir test: insanların sitenizde en çok yaptığı beş şeyi yazın. Bunlar satın almak, randevu almak, ders izlemek veya okumaksa bir platform yeter. Beşinden ikisi başka hiçbir uygulamada yoksa bir yazılımcıyla görüşün.

## Sitenizin gerçekten bir uygulamaya ihtiyacı var mı?

Uygulama, geri gelenler içindir: kursunun ortasındaki öğrenci, İzmir'deki butiğinizden her sezon alışveriş yapan müşteri, haberlerinize her sabah bakan okur. Simgeniz telefonlarında durur, oturumları açık kalır ve onlara bildirim gönderebilirsiniz.

Ziyaretçilerinizin çoğu aramadan gelip tek sayfa okuyup çıkıyorsa önce siteyi iyileştirin. Her durumda siteyi koruyun: yeni insanlar sizi orada bulur, eklentiyle çalışan uygulama da içeriğini oradan alır.

## WordPress siteniz nasıl bir uygulamaya dönüşebilir?

Bu, içeriğinizi tutan eklentiye bağlıdır. Yallapp eklentisi şunları okur:

- Tutor LMS, LearnPress, LifterLMS, MasterStudy LMS, Sensei LMS, Masteriyo veya LearnDash'teki **kurslar** bir [akademi uygulaması](/solutions/academy) olur. [Tutor LMS mobil uygulaması](/blog/tutor-lms-mobile-app) için ayrı bir rehberimiz var.
- WooCommerce'teki **ürünler** bir [mağaza uygulaması](/solutions/store) olur: sepet, kendi ödeme sayfanız ve sipariş bildirimleriyle. Ayrıntılar [WooCommerce mobil uygulama](/blog/woocommerce-mobile-app) yazısında.
- Amelia, BookingPress veya LatePoint'teki **randevular** bir [randevu uygulaması](/solutions/bookings) olur; örneğin bir kuaför veya klinik için.
- **Yazılar**; görselleri, kategorileri ve yazarlarıyla herkesin ücretsiz okuduğu bir [haber ve blog uygulaması](/solutions/news) olur.

"Hakkımızda" gibi sıradan sayfalar kendiliğinden gelmez. Uygulamanın sayfalarını hazır bloklarla kurarsınız: banner'lar, ürün veya kurs listeleri, çalışma saatleri, iletişim düğmeleri ve diğerleri.

## Önce neleri hazırlamalısınız?

- https üzerinde WordPress 6.0 veya üzeri ve PHP 7.4 veya üzeri
- Yukarıdaki eklentilerden biri, güncel ve etkin
- Uygulama simgesi (kare PNG, 1024 × 1024 piksel) ve logonuz
- Herkese açık bir gizlilik politikası sayfası ve bir destek e-postası; iki mağaza da ister
- Kendi adınıza bir Google Play geliştirici hesabı, iPhone için de Apple Developer Program üyeliği

İşe [geliştirici hesaplarını](/docs/developer-accounts) açarak başlayın, çünkü Google ve Apple'ın kontrolleri bir günden birkaç haftaya kadar sürebilir.

> 13 Kasım 2023'ten sonra açılmış kişisel bir Google Play hesabında Google önce en az 12 kişiyle, kesintisiz 14 gün süren kapalı bir test ister. Şirket hesabında bu gerekmez.

## WordPress sitesini mobil uygulamaya çevirme adımları

Yallapp'te iş şöyle yürür. Hiçbir adımda kod yazmazsınız.

1. Hesap açın ve uygulama türünü seçin: akademi, mağaza, randevu ya da haber.
2. Uygulamanın paketini seçin. Eklentinin lisans anahtarı paketle birlikte gelir.
3. Eklentiyi panelinizden indirin. WordPress'te **Plugins › Add New Plugin › Upload Plugin** ile yükleyin, etkinleştirin ve anahtarı yapıştırın.
4. **Compatibility status** kartına bakın: bulduğu kurs, mağaza ve randevu eklentilerini listeler.
5. **Uygulama kurulumu**'nda **WordPress sitem**'i seçip adresini girin; ardından ad, simge, renkler ve mağaza metinlerini ekleyin.
6. Ana sayfayı ve alt sekmeleri düzenleyin, önizlemeyi tarayıcınızda veya telefonunuzda açın.
7. Kurulumu bitirdiğinizde uygulamanız derlenir. Onu kendi hesaplarınızda sizin için biz yayınlarız: her pakette Google Play'de, Growth ve üzerinde App Store'da da.

Bütün ayarlar [WordPress eklentisini kurun](/docs/wordpress-plugin) rehberinde anlatılır.

## Web sitenizde ne kalır?

İçeriğiniz, üyeleriniz ve ödeme sayfanız. Uygulama bunları canlı okur; WordPress'te bir fiyatı veya dersi değiştirdiğinizde uygulamada da değişir. Müşteriler WooCommerce ödeme sayfanızda öder ve sitedeki mevcut hesaplarıyla giriş yapar.

Uygulamanın sayfalarını, görünümünü ve dillerini panelden ayarlarsınız; değişiklikler uygulama bir sonraki açılışında görünür. Yeni sürüm yalnızca ad, simge veya logo değişince ya da uygulamanın kendisine yeni özellikler gelince gerekir.

Bunun bir sonucu var: site kapalıyken uygulamanın yükleyeceği yeni bir şey olmaz. Uygulamadan sonra iyi bir barındırma hizmeti daha da önem kazanır.

## En çok nerede takılınır?

- **Güvenlik eklentisi veya barındırma firması istekleri engeller.** Önizleme o zaman içeriksiz açılır. [Uygulamanızı önizleyin](/docs/preview-your-app) rehberindeki gibi adresimize izin verin.
- **Üyelerin sitede telefon numarası yoktur.** İnsanlar varsayılan olarak WhatsApp'tan gelen kodla giriş yapar. Üyeleriniz e-postayla kaydolduysa e-postayla girişi açın ki aynı hesaba ulaşsınlar.
- **Mağaza inceleyicileri giriş yapamaz.** Eklentide bir test numarası ve sabit bir kod belirleyin, ikisini de Google'a ve Apple'a verin.
- **iPhone'da dijital içerik satışı.** Fiziksel ürünler iki telefonda da satılır. Mağazanızdaki dijital ürünler yalnızca Android'de satılır; ücretli kurslar ise iPhone'da ancak [uygulama içi satın almayla](/docs/in-app-purchases), Growth ve üzeri paketlerde satılır.

## WordPress sitesini uygulamaya çevirmek kaça mal olur?

Maliyet üç parçadan oluşur: platformun paketi ya da yazılımcının ücreti, Google'ın tek seferlik kayıt ücreti ve iPhone uygulaması istiyorsanız Apple'ın yıllık ücreti. Son ikisini doğrudan Google'a ve Apple'a ödersiniz. Paketlerimiz [fiyatlar sayfasında](/pricing); [mobil uygulama yaptırma fiyatları](/blog/mobile-app-cost) yazısı da her parçayı tek tek anlatır.

Bir hesabın kartla ödediği ilk paketin ilk 7 günü ücretsizdir. Bu sürede, uygulamanızı telefonda denemeniz için yalnızca Android APK'sını alırsınız; süre bitmeden iptal ederseniz hiçbir şey ödemezsiniz. Önce bitmiş bir uygulama görmek isterseniz [demo sayfasından](/demo) bir Android telefona demo uygulamalarımızdan birini yükleyin.`,
      faq: [
        {
          q: "WordPress sitemi uygulamaya çevirmek için kod bilmem gerekir mi?",
          a: "Eklentisi olan bir platformla gerekmez. Yallapp'te eklentiyi kurar, uygulamayı panelden hazırlar ve mağazalar için adım adım rehberleri izlersiniz. Yalnızca kendi API'nizi bağlarsanız bir yazılımcı gerekir.",
        },
        {
          q: "Ne kadar sürer?",
          a: "Kurulum tamamlandıktan sonra derleme genellikle 15 ile 45 dakika sürer. Asıl bekleme başka yerdedir: Google ve Apple'ın yeni geliştirici hesaplarını kontrolü bir günden birkaç haftaya, uygulamayı incelemesi ise genellikle birkaç gün sürer.",
        },
        {
          q: "Web sitem değişir mi?",
          a: "Hayır. İçeriğiniz, üyeleriniz ve ödeme sayfanız WordPress'te kalır, uygulama onları oradan okur. Uygulamanın kendi sayfaları ve görünümü Yallapp panelinde ayarlanır.",
        },
        {
          q: "Sitemde hem kurslar hem mağaza var. Hangi uygulama türünü seçmeliyim?",
          a: "İnsanların en çok hangisi için geri geldiğine bakın: uygulama türü ekranları belirler ve sonradan değiştirilebilir. Mağazanız yalnızca kurs satıyorsa akademi uygulamasını seçin; WooCommerce, ücretli kursların ödeme sayfası olabilir.",
        },
        {
          q: "Sitem desteklemediğiniz bir eklenti kullanıyorsa ne olur?",
          a: "Bir yazılımcı, belgelerini yayınladığımız API ile sitenizi bağlayabilir; bu yol akademi, mağaza, randevu ve haber uygulamaları içindir. Ya da uygulamanın içeriğini Yallapp panelinden yönetirsiniz.",
        },
      ],
    },
  },
};
