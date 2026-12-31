import type { BlogPost } from "./types";

/** 322 Can a Tutor LMS academy have its own app: what comes from the site, video, selling on Android and iPhone, connecting it and what goes wrong. */
export const tutorLmsMobileApp: BlogPost = {
  slug: "tutor-lms-mobile-app",
  published: "2026-12-31",
  screen: "academy-course",
  related: ["/solutions/academy", "/docs/wordpress-plugin", "/docs/in-app-purchases", "/yallapp-studio/academy", "/demo/studio", "/blog/turn-wordpress-website-into-an-app"],
  text: {
    en: {
      title: "Tutor LMS mobile app: give your academy its own",
      metaTitle: "Tutor LMS mobile app for your academy",
      description: "How a Tutor LMS site gets its own mobile app: what comes across from Free and Pro, video protection, selling courses on Android and iPhone, and the steps.",
      keyword: "Tutor LMS mobile app",
      intro:
        "A Tutor LMS mobile app lets your students take the courses of your WordPress site on their phones, in an app with your academy's name and logo. Yallapp makes one through a plugin on your site: courses, lessons, quizzes, certificates and progress come from Tutor LMS, Free or Pro, and you keep teaching from WordPress. Every plan has the Android app; the iPhone app comes with the plans that include it.",
      body: `## Can a Tutor LMS site have its own app?

Yes. Tutor LMS keeps your courses, students and results in your WordPress site. The app reads them there through a second plugin. Nothing is copied by hand, and there is no second course list to keep up to date.

Your students get what a browser tab doesn't give them: your icon on their phone, the lesson where they stopped, and a notification when you add a new one. Your website stays as it is, for those who prefer a computer or find you through a search.

## What should you ask before you choose a Tutor LMS mobile app?

Ask any company these questions, ours included:

- **Whose name is on it?** The app should be published under your own Google and Apple accounts, so it stays yours.
- **Are the course screens made for the phone,** or is it your website in a frame? [Apple can reject the second kind](/docs/store-rejections).
- **Where is progress saved?** A lesson finished on the phone should be finished on the website too.
- **How are paid videos protected,** and what can't be prevented?
- **How are paid courses sold on iPhone?** Apple has its own rules for courses, and a vague answer can cost you a rejection later.
- **What happens to your existing students?** They should sign in to the account that already has their courses.

## What comes from Tutor LMS into the app?

With the Yallapp plugin on your site, the app reads all of this live:

- Your courses with their categories, lessons and attachments
- Quizzes, graded by Tutor LMS itself
- Progress: a lesson completed in the app is completed on your website
- Certificates, course reviews, the wishlist and questions to the instructor, when your site has them
- Which courses each student is enrolled in

Text, pictures, embedded tools and code in a lesson are sized for the phone. A page the phone can't show well opens as it looks on your website, with the student already signed in. The rest is on the page about [academy apps](/solutions/academy).

## How are your videos protected?

Uploaded videos play from links that expire, with a watermark of the student's phone number. With [screen protection](/docs/protection) on, screenshots and recordings of a lesson come out black on Android. Apple doesn't let apps block screenshots, so on iPhone the lesson is covered while the screen is being recorded.

Videos from YouTube and Vimeo play in those sites' own players, with their logo and controls. If that matters for paid courses, upload the videos to your site or to Yallapp's [Media library](/docs/media) instead. With Yallapp Studio's plans, students can also download lesson videos from Media and watch them without a connection.

> No app can stop someone from filming the screen with another phone. The watermark shows whose account it was.

## How do you sell Tutor LMS courses on Android and iPhone?

Students join free courses with one tap on both phones. For paid courses there are two ways.

- **Your own checkout.** On Android, the course page opens the checkout of your website, WooCommerce for example. The iPhone app shows no buy buttons, as Apple's rules require. Students who bought on your website still find their courses in the iPhone app.
- **In-app purchases.** Google Play and the App Store both ask apps to sell digital content such as courses through their own payment. Turn on [in-app purchases](/docs/in-app-purchases) and students buy on both phones. The stores pay you directly and keep their fee. This comes with every Studio plan.

Do you sell memberships? With Paid Memberships Pro, the app says which plans open a course, and members join it in one tap. Memberships are still sold on your website unless you turn on in-app purchases.

## How do you connect Tutor LMS to a mobile app?

1. Check that your site runs WordPress 6.0 and PHP 7.4 or later, on https, with Tutor LMS active.
2. Create an account, open **Yallapp Studio** and select **New project**. Choose an academy, with **WordPress** as its content source.
3. Start from an academy template or a blank page, and name the project. You can design before you choose a plan.
4. Choose a plan to get your license key. Download the Yallapp plugin from your dashboard, upload it to WordPress, activate it and paste the key.
5. The **Compatibility status** card should now list Tutor LMS with its version, and WooCommerce if you sell with it.
6. In the plugin's settings, choose how people sign in, what is protected, and which events send a notification, such as a new lesson or an announcement.
7. In **App setup**, enter your site's address and add the app's icon and store texts. Then select **Publish** in Studio.
8. Build the app, try it on an Android phone, and give our team access to your store accounts. We publish it for you.

Every step is explained in [Install the WordPress plugin](/docs/wordpress-plugin). If your site also has a shop or a blog, read [how to turn a WordPress website into an app](/blog/turn-wordpress-website-into-an-app) too.

## How much of the design is yours?

Most of it. In Studio you design the home screen, your own pages and the tabs, in light and dark, and the lists fill with your courses from WordPress. You can start from a [template](/templates) of a whole academy app.

The course card, the course page, the lesson and My courses are ready screens: you choose one of four looks, and what each screen shows.

[A student's day in an academy app](/yallapp-studio/academy) shows the result, and the [Studio demo](/demo/studio) has an academy to install on an Android phone. When you change the design later, you publish it without a new version. The number of pages and extras such as motion depend on the plan: see the [pricing page](/pricing).

## What goes wrong with academy apps?

- **Students can't find their courses.** They registered on the site by email, then signed in to the app with a phone number the site doesn't know. Turn on [email sign-in](/docs/app-users) before you launch.
- **A video doesn't play.** On YouTube and Vimeo, the video must allow embedding. If a Vimeo video is limited to certain domains, add your website's.
- **The reviewers see an empty app.** Give the review account a course with real lessons, and send Google and Apple its test number and fixed code.
- **Prices in the App Store text.** Keep prices and links to buy elsewhere out of the description and the screenshots.`,
      faq: [
        {
          q: "Does the app work with the free version of Tutor LMS?",
          a: "Yes, with both Tutor LMS Free and Pro. The app shows what your site has: a feature your site doesn't have, such as certificates, doesn't appear.",
        },
        {
          q: "Is this an official Tutor LMS app?",
          a: "No. Yallapp is a separate platform, and its plugin reads your courses from Tutor LMS. The app is published in your academy's name, under your own store accounts.",
        },
        {
          q: "Do my students need a new account?",
          a: "No. They use the account they have on your website. They sign in with a code on WhatsApp, or by email if you turn that on.",
        },
        {
          q: "Can I sell my Tutor LMS courses in the iPhone app?",
          a: "Yes, with in-app purchases, which every Studio plan has. The iPhone app itself comes with the plans that include it. Without in-app purchases it shows no buy buttons, and students who bought on your website still study there.",
        },
        {
          q: "Can students watch lessons without internet?",
          a: "Yes. With Yallapp Studio's plans they can download the lesson videos you keep in the Yallapp Media library. Saved lessons stay encrypted inside the app.",
        },
      ],
    },
    ar: {
      title: "تطبيق Tutor LMS: تطبيق جوال باسم أكاديميتك",
      metaTitle: "تطبيق Tutor LMS لأكاديميتك على الجوال",
      description: "كيف يصبح لموقع Tutor LMS تطبيق جوال خاص به: ما ينتقل من النسخة المجانية وPro، وحماية الفيديو، وبيع الدورات على Android وiPhone، وخطوات الربط.",
      keyword: "تطبيق Tutor LMS",
      intro:
        "تطبيق Tutor LMS هو تطبيق جوال باسم أكاديميتك وشعارها، يدرس فيه طلابك دورات موقعك على ووردبريس (WordPress) من هواتفهم. تنشئه Yallapp عبر إضافة تثبّتها على موقعك: تأتي الدورات والدروس والاختبارات والشهادات والتقدّم من Tutor LMS، بنسخته المجانية أو Pro، وتواصل أنت العمل من ووردبريس. يأتي تطبيق Android مع كل باقة، وتطبيق iPhone مع الباقات التي تتضمنه.",
      body: `## هل يمكن أن يكون لموقع Tutor LMS تطبيق خاص به؟

نعم. يحفظ Tutor LMS دوراتك وطلابك ونتائجهم داخل موقعك على ووردبريس. وكل ما يحتاج إليه التطبيق هو طريقة لقراءتها من هناك، وهذه مهمة إضافة ثانية. فلا تنسخ شيئًا بيدك، ولا تدير قائمتين من الدورات.

ويحصل الطالب على ما لا يعطيه له المتصفح: أيقونة أكاديميتك على هاتفه، والدرس الذي توقف عنده، وإشعار حين تضيف درسًا جديدًا. ويبقى الموقع لمن يفضّل الدراسة على الكمبيوتر، ولمن يصل إليك من البحث.

## ماذا تسأل قبل أن تختار تطبيق Tutor LMS؟

هذه أسئلة تستحق أن توجّهها إلى أي شركة، ونحن منها:

- **باسم مَن يُنشر؟** ينبغي أن يُنشر التطبيق تحت حساباتك أنت لدى Google وApple، ليبقى ملكك.
- **هل شاشات الدورات مصمّمة للهاتف،** أم هو موقعك داخل إطار؟ [قد ترفض Apple النوع الثاني](/docs/store-rejections).
- **أين يُحفظ التقدّم؟** الدرس الذي يُكمله الطالب على الهاتف ينبغي أن يظهر مكتملًا على الموقع.
- **كيف تُحمى فيديوهات الدورات المدفوعة،** وما الذي لا يمكن منعه؟
- **كيف تُباع الدورات المدفوعة على iPhone؟** لدى Apple قواعد خاصة بالدورات، والإجابة الغامضة هنا قد تنتهي برفض التطبيق.
- **ماذا عن طلابك الحاليين؟** ينبغي أن يدخلوا إلى الحساب نفسه الذي فيه دوراتهم.

## ما الذي ينتقل من Tutor LMS إلى التطبيق؟

بعد تثبيت إضافة Yallapp على موقعك، يقرأ التطبيق كل ذلك مباشرةً:

- الدورات بتصنيفاتها ودروسها ومرفقاتها
- الاختبارات، ويصحّحها Tutor LMS نفسه
- التقدّم: الدرس المكتمل في التطبيق مكتمل على موقعك أيضًا
- الشهادات وتقييمات الدورات وقائمة الرغبات والأسئلة الموجّهة إلى المدرّس، متى كانت موجودة في موقعك
- الدورات المسجّل فيها كل طالب

تُضبط النصوص والصور والأدوات المضمّنة والأكواد داخل الدرس على مقاس الهاتف. والصفحة التي لا يستطيع الهاتف عرضها جيدًا تُفتح كما هي في موقعك، والطالب مسجّل الدخول. وتجد بقية المزايا في صفحة [تطبيقات الأكاديميات](/solutions/academy).

## كيف تُحمى فيديوهاتك؟

تعمل الفيديوهات المرفوعة عبر روابط تنتهي صلاحيتها، وعليها علامة مائية برقم هاتف الطالب. وعند تفعيل [حماية الشاشة](/docs/protection) تظهر لقطات الدروس وتسجيلاتها سوداء على Android. أما Apple فلا تسمح للتطبيقات بمنع لقطات الشاشة، لذلك يُغطّى الدرس على iPhone أثناء تسجيل الشاشة.

وتعمل فيديوهات YouTube وVimeo في مشغّل كل موقع، بشعاره وأزراره. فإن كان ذلك لا يناسب دوراتك المدفوعة، فارفع الفيديوهات بدلًا من ذلك إلى موقعك أو إلى [مكتبة الوسائط](/docs/media) في لوحة تحكم Yallapp. ومع باقات Yallapp Studio يستطيع الطالب أيضًا تنزيل فيديوهات الدروس من مكتبة الوسائط ومشاهدتها دون اتصال، وهذا مفيد لمن يدرس في المواصلات.

> لا يستطيع أي تطبيق منع شخص من تصوير الشاشة بهاتف آخر. لكن العلامة المائية تُظهر صاحب الحساب.

## كيف تبيع دورات Tutor LMS على Android وiPhone؟

الدورات المجانية سهلة: يسجّل الطالب بلمسة واحدة على الهاتفين. أما الدورات المدفوعة فلها طريقتان:

- **صفحة الدفع على موقعك.** على Android تفتح صفحة الدورة صفحة الدفع في موقعك، عبر ووكومرس (WooCommerce) مثلًا. ولا يعرض تطبيق iPhone أزرار شراء، كما تشترط قواعد Apple. ومن اشترى من موقعك يجد دوراته في تطبيق iPhone أيضًا.
- **الشراء داخل التطبيق.** يطلب Google Play وApp Store من التطبيقات بيع المحتوى الرقمي، ومنه الدورات، عبر نظام الدفع في كل متجر. فعّل [الشراء داخل التطبيق](/docs/in-app-purchases) فيشتري الطالب من الهاتفين. يدفع لك المتجران مباشرةً ويأخذان عمولتهما. وهذه الميزة في كل باقات Studio.

هل تبيع عضويات؟ مع Paid Memberships Pro يذكر التطبيق العضويات التي تفتح كل دورة، وينضم العضو إلى الدورة بلمسة واحدة. ويبقى بيع العضويات على موقعك ما لم تفعّل الشراء داخل التطبيق.

## كيف تربط Tutor LMS بتطبيق جوال؟

1. تأكد أن موقعك يعمل على WordPress 6.0 وPHP 7.4 أو أحدث، عبر https، وأن Tutor LMS مفعّل.
2. أنشئ حسابًا، وافتح **Yallapp Studio**، واختر **مشروع جديد**. ثم اختر أكاديمية، و**ووردبريس** مصدرًا لمحتواها.
3. ابدأ من قالب أكاديمية أو من صفحة فارغة، وسمِّ مشروعك. ويمكنك أن تصمّم قبل أن تختار باقة.
4. اختر باقة ليصلك مفتاح الترخيص. ثم نزّل إضافة Yallapp من لوحة التحكم، وارفعها إلى ووردبريس، وفعّلها، والصق المفتاح.
5. راجع بطاقة **Compatibility status**: ينبغي أن تعرض Tutor LMS مع رقم إصداره، وووكومرس إن كنت تبيع به.
6. من إعدادات الإضافة حدّد طريقة تسجيل الدخول، وما تريد حمايته، والأحداث التي ترسل إشعارًا: درس جديد، أو إعلان، أو إجابة عن سؤال.
7. في **إعداد التطبيق** أدخل عنوان موقعك، وأضف أيقونة التطبيق ونصوص صفحته في المتاجر. ثم اختر **نشر** في Studio.
8. ابنِ التطبيق وجرّبه على هاتف Android، ثم امنح فريقنا صلاحية الوصول إلى حساباتك في المتاجر لننشره نيابةً عنك.

ستجد كل خطوة مشروحة في دليل [تثبيت إضافة WordPress](/docs/wordpress-plugin). وإن كان في موقعك متجر أو مدوّنة أيضًا، فاقرأ مقال [تحويل موقع ووردبريس إلى تطبيق](/blog/turn-wordpress-website-into-an-app).

## ما الذي تتحكم فيه من التصميم؟

في معظمه. في Studio تصمّم الشاشة الرئيسية وصفحاتك والتبويبات عنصرًا عنصرًا، للوضعين الفاتح والداكن، وتمتلئ القوائم بدوراتك من ووردبريس. ولا يلزمك أن تبدأ من الصفر، فهناك [قوالب](/templates) لتطبيقات أكاديميات كاملة.

أما بطاقة الدورة وصفحتها والدرس وصفحة «دوراتي» فشاشات جاهزة. تختار لها شكلًا من أربعة أشكال، وتحدد ما تعرضه كل شاشة.

وتعرض صفحة [يوم طالبة في تطبيق أكاديمية](/yallapp-studio/academy) النتيجة مشهدًا بعد مشهد. ولتجرّبها بنفسك، ثبّت تطبيق الأكاديمية التجريبي على هاتف Android من صفحة [تجربة Studio](/demo/studio). وحين تغيّر التصميم لاحقًا اختر **نشر**، فيظهر عند فتح التطبيق في المرة التالية. ويختلف عدد الصفحات وبعض المزايا، كالحركة، من باقة إلى أخرى: راجع [صفحة الأسعار](/pricing).

## ما المشكلات الشائعة في تطبيقات الأكاديميات؟

- **الطالب لا يجد دوراته.** سجّل في الموقع بالبريد الإلكتروني، ثم دخل التطبيق برقم هاتف لا يعرفه الموقع. فعّل [الدخول بالبريد الإلكتروني](/docs/app-users) قبل الإطلاق.
- **الفيديو لا يعمل.** يجب أن يسمح الفيديو على YouTube وVimeo بالتضمين. وإن كان فيديو Vimeo مقصورًا على نطاقات محددة، فأضف نطاق موقعك.
- **المراجعون يرون تطبيقًا فارغًا.** سجّل حساب المراجعة في دورة فيها دروس حقيقية، وأرسل رقمه التجريبي ورمزه الثابت إلى Google وApple.
- **أسعار في نصوص App Store.** لا تكتب في الوصف ولا في لقطات الشاشة أسعارًا أو روابط شراء من مكان آخر.`,
      faq: [
        {
          q: "هل يعمل التطبيق مع النسخة المجانية من Tutor LMS؟",
          a: "نعم، مع النسخة المجانية ومع Pro. ويعرض التطبيق ما هو موجود في موقعك: فالميزة غير الموجودة فيه، كالشهادات مثلًا، لا تظهر في التطبيق.",
        },
        {
          q: "هل هذا تطبيق رسمي من Tutor LMS؟",
          a: "لا. Yallapp منصة مستقلة تقرأ إضافتها دوراتك من Tutor LMS. ويُنشر التطبيق باسم أكاديميتك، تحت حساباتك أنت في المتاجر.",
        },
        {
          q: "هل يحتاج طلابي إلى حساب جديد؟",
          a: "لا. يستخدمون حسابهم الموجود على موقعك، ويدخلون برمز على WhatsApp، أو بالبريد الإلكتروني إن فعّلته.",
        },
        {
          q: "هل أستطيع بيع كورسات Tutor LMS داخل تطبيق iPhone؟",
          a: "نعم، عبر الشراء داخل التطبيق، وهو في كل باقات Studio. أما تطبيق iPhone نفسه فيأتي مع الباقات التي تتضمنه. ومن دون الشراء داخل التطبيق لا يعرض أزرار شراء، ويواصل من اشترى من موقعك الدراسة فيه.",
        },
        {
          q: "هل يشاهد الطالب الدروس دون إنترنت؟",
          a: "نعم. مع باقات Yallapp Studio يستطيع تنزيل فيديوهات الدروس التي تحفظها في مكتبة الوسائط في Yallapp. وتبقى الدروس المحفوظة مشفّرة داخل التطبيق.",
        },
      ],
    },
    tr: {
      title: "Tutor LMS mobil uygulaması: akademinize özel",
      metaTitle: "Tutor LMS mobil uygulaması: akademiniz için",
      description: "Tutor LMS siteniz için mobil uygulama: Free ve Pro'dan neler gelir, videolar nasıl korunur, kurslar Android ve iPhone'da nasıl satılır, nasıl bağlanır.",
      keyword: "Tutor LMS mobil uygulama",
      intro:
        "Tutor LMS mobil uygulaması, öğrencilerinizin WordPress sitenizdeki kursları telefonlarından, akademinizin adını ve logosunu taşıyan bir uygulamada almasını sağlar. Yallapp bunu sitenize kurduğunuz bir eklentiyle yapar: kurslar, dersler, sınavlar, sertifikalar ve ilerleme Tutor LMS'ten (Free veya Pro) gelir, siz de WordPress'ten çalışmaya devam edersiniz. Android uygulaması her pakette vardır; iPhone uygulaması onu içeren paketlerle gelir.",
      body: `## Tutor LMS sitesinin kendi uygulaması olabilir mi?

Evet. Tutor LMS kurslarınızı, öğrencilerinizi ve sonuçlarını WordPress sitenizde tutar. Uygulamanın bunları oradan okuyacak bir yola ihtiyacı vardır; bu işi ikinci bir eklenti yapar. Elle hiçbir şey kopyalamaz, iki ayrı kurs listesiyle uğraşmazsınız.

Öğrenci, tarayıcı sekmesinin vermediği şeyleri alır: telefonunda akademinizin simgesi, kaldığı ders ve yeni ders eklediğinizde bir bildirim. Web siteniz de yerinde kalır; bilgisayarda çalışmayı sevenler ve sizi aramada bulanlar onu kullanır.

## Uygulama seçmeden önce neleri sormalısınız?

Bu soruları biz dahil her firmaya sorun:

- **Uygulama kimin adıyla yayınlanıyor?** Kendi Google ve Apple hesaplarınızda yayınlanmalı ki sizin kalsın.
- **Kurs ekranları telefon için mi yapılmış,** yoksa siteniz bir çerçevede mi açılıyor? [Apple ikincisini reddedebilir](/docs/store-rejections).
- **İlerleme nereye kaydediliyor?** Telefonda bitirilen ders sitede de bitmiş görünmeli.
- **Ücretli videolar nasıl korunuyor,** neler engellenemiyor?
- **Ücretli kurslar iPhone'da nasıl satılıyor?** Apple'ın kurslar için kendi kuralları var; bu soruya verilen belirsiz bir yanıt sonradan ret olarak dönebilir.
- **Mevcut öğrencileriniz ne olacak?** Kurslarının bulunduğu hesaba girebilmeliler.

## Tutor LMS'ten uygulamaya neler gelir?

Yallapp eklentisi sitenizde kuruluyken uygulama bunların hepsini canlı okur:

- Kategorileri, dersleri ve ekleriyle kurslarınız
- Sınavlar; notu Tutor LMS'in kendisi verir
- İlerleme: uygulamada tamamlanan ders sitenizde de tamamlanmış olur
- Sitenizde varsa sertifikalar, kurs değerlendirmeleri, istek listesi ve eğitmene sorular
- Her öğrencinin kayıtlı olduğu kurslar

Dersteki metinler, görseller, gömülü araçlar ve kod blokları telefona göre boyutlandırılır. Telefonun iyi gösteremediği bir sayfa, öğrenci giriş yapmış olarak, sitenizdeki hâliyle açılır. Diğer özellikler [akademi uygulamaları](/solutions/academy) sayfasında.

## Videolarınız nasıl korunur?

Yüklediğiniz videolar süresi dolan bağlantılardan, öğrencinin telefon numarasını taşıyan bir filigranla oynar. [Ekran koruması](/docs/protection) açıkken derslerin ekran görüntüleri ve kayıtları Android'de siyah çıkar. Apple, uygulamaların ekran görüntüsünü engellemesine izin vermez; bu yüzden iPhone'da ekran kaydedilirken ders örtülür.

YouTube ve Vimeo videoları o sitelerin kendi oynatıcısında, logoları ve düğmeleriyle oynar. Ücretli kurslarda bunu istemiyorsanız videoları sitenize ya da Yallapp panelindeki [Medya kitaplığına](/docs/media) yükleyin. Yallapp Studio paketlerinde öğrenciler Medya'daki ders videolarını indirip internetsiz de izleyebilir; metroda ders çalışanların işine yarar.

> Hiçbir uygulama, birinin ekranı başka bir telefonla çekmesini engelleyemez. Filigran, hesabın kime ait olduğunu gösterir.

## Tutor LMS kursları Android ve iPhone'da nasıl satılır?

Ücretsiz kurslar kolaydır: öğrenci iki telefonda da tek dokunuşla kaydolur. Ücretli kurslar için iki yol vardır.

- **Kendi ödeme sayfanız.** Android'de kurs sayfası sitenizin ödeme sayfasını açar, örneğin WooCommerce'inkini. iPhone uygulaması, Apple'ın kuralları gereği satın alma düğmesi göstermez. Sitenizden satın alan öğrenci, kursunu iPhone uygulamasında da bulur.
- **Uygulama içi satın alma.** Google Play ve App Store, kurs gibi dijital içeriğin kendi ödeme sistemleriyle satılmasını ister. [Uygulama içi satın almayı](/docs/in-app-purchases) açtığınızda öğrenciler iki telefonda da satın alır. Mağazalar size doğrudan öder ve komisyonlarını alır. Bu özellik her Studio paketinde vardır.

Üyelik mi satıyorsunuz? Paid Memberships Pro ile uygulama, bir kursun hangi planlarla açıldığını söyler; üyeler kursa tek dokunuşla katılır. Uygulama içi satın almayı açmadıkça üyelikler sitenizde satılmaya devam eder.

## Tutor LMS mobil uygulamaya nasıl bağlanır?

1. Sitenizin https üzerinde WordPress 6.0 ve PHP 7.4 veya üzeriyle çalıştığını, Tutor LMS'in etkin olduğunu kontrol edin.
2. Hesap açın, **Yallapp Studio**'ya girip **Yeni proje**'yi seçin. Proje türü olarak akademiyi, içerik kaynağı olarak **WordPress**'i belirleyin.
3. Bir akademi şablonundan veya boş bir sayfadan başlayın ve projenize ad verin. Tasarıma paket seçmeden önce başlayabilirsiniz.
4. Bir paket seçin; lisans anahtarınız onunla gelir. Yallapp eklentisini panelinizden indirin, WordPress'e yükleyin, etkinleştirin ve anahtarı yapıştırın.
5. **Compatibility status** kartına bakın: Tutor LMS sürümüyle birlikte görünmelidir; kurslarınızı WooCommerce ile satıyorsanız o da.
6. Eklentinin ayarlarında girişin nasıl yapılacağını, nelerin korunacağını ve hangi olayların bildirim göndereceğini seçin: yeni ders, duyuru, bir soruya yanıt.
7. **Uygulama kurulumu**'nda sitenizin adresini girin, uygulamanın simgesini ve mağaza metinlerini ekleyin. Sonra Studio'da **Yayınla**'yı seçin.
8. Uygulamayı derleyin, bir Android telefonda deneyin ve ekibimize mağaza hesaplarınız için erişim verin. Sizin için biz yayınlarız.

Her adım [WordPress eklentisini kurun](/docs/wordpress-plugin) rehberinde anlatılır. Sitenizde bir mağaza veya blog da varsa [WordPress sitesini mobil uygulamaya çevirme](/blog/turn-wordpress-website-into-an-app) yazısını da okuyun.

## Tasarımın ne kadarı sizin elinizde?

Büyük bölümü. Studio'da ana ekranı, kendi sayfalarınızı ve sekmeleri açık ve koyu mod için öğe öğe tasarlarsınız; listeler WordPress'teki kurslarınızla dolar. Sıfırdan başlamanız gerekmez: akademi uygulamaları için, bütün sayfalarıyla hazır [şablonlar](/templates) vardır.

Kurs kartı, kurs sayfası, ders ve Kurslarım hazır ekranlardır. Dört görünümden birini ve her ekranın neler göstereceğini siz seçersiniz.

[Bir öğrencinin akademi uygulamasındaki günü](/yallapp-studio/academy) sonucu sahne sahne gösterir. Kendiniz denemek için [Studio demosu](/demo/studio) sayfasından akademi demosunu bir Android telefona yükleyin. Tasarımı sonradan değiştirirseniz **Yayınla**'yı seçin; uygulama yeni hâlini bir sonraki açılışında gösterir. Sayfa sayısı ve hareket gibi ek özellikler pakete göre değişir; ayrıntılar [fiyatlar sayfasında](/pricing).

## Akademi uygulamalarında en sık hangi sorunlar çıkar?

- **Öğrenci kurslarını bulamaz.** Siteye e-postayla kaydolmuş, uygulamaya ise sitenin bilmediği bir telefon numarasıyla girmiştir. Yayına çıkmadan önce [e-postayla girişi](/docs/app-users) açın.
- **Video oynamaz.** YouTube ve Vimeo'da video gömülmeye izin vermelidir. Vimeo videonuz belirli alan adlarıyla sınırlıysa sitenizinkini ekleyin.
- **İnceleyiciler boş bir uygulama görür.** İnceleme hesabını gerçek dersleri olan bir kursa kaydedin; test numarasını ve sabit kodunu Google'a ve Apple'a verin.
- **App Store metninde fiyat vardır.** Açıklamaya ve ekran görüntülerine fiyat ya da başka yerden satın alma bağlantısı koymayın.`,
      faq: [
        {
          q: "Uygulama Tutor LMS'in ücretsiz sürümüyle çalışır mı?",
          a: "Evet, hem Tutor LMS Free hem Pro ile çalışır. Uygulama sitenizde ne varsa onu gösterir; sertifika gibi sitenizde olmayan bir özellik uygulamada da görünmez.",
        },
        {
          q: "Bu, Tutor LMS'in resmî uygulaması mı?",
          a: "Hayır. Yallapp ayrı bir platformdur; eklentisi kurslarınızı Tutor LMS'ten okur. Uygulama akademinizin adıyla, kendi mağaza hesaplarınızda yayınlanır.",
        },
        {
          q: "Öğrencilerimin yeni bir hesap açması gerekir mi?",
          a: "Hayır. Sitenizdeki hesaplarını kullanırlar. WhatsApp'tan gelen kodla, açarsanız e-postayla giriş yaparlar.",
        },
        {
          q: "Tutor LMS kurslarımı iPhone uygulamasında satabilir miyim?",
          a: "Evet, her Studio paketinde bulunan uygulama içi satın almayla. iPhone uygulamasının kendisi, onu içeren paketlerle gelir. Uygulama içi satın alma olmadan satın alma düğmesi göstermez; sitenizden satın alanlar derslerine orada devam eder.",
        },
        {
          q: "Öğrenciler dersleri internetsiz izleyebilir mi?",
          a: "Evet. Yallapp Studio paketlerinde, Yallapp'in Medya kitaplığında tuttuğunuz ders videolarını indirebilirler. Kaydedilen dersler uygulamanın içinde şifreli kalır.",
        },
      ],
    },
  },
};
