import type { BlogPost } from "./types";

/** 322 Can a Tutor LMS academy have its own app: what comes from the site, video, selling on Android and iPhone, connecting it and what goes wrong. */
export const tutorLmsMobileApp: BlogPost = {
  slug: "tutor-lms-mobile-app",
  published: "2026-12-31",
  screen: "academy-course",
  related: ["/solutions/academy", "/docs/wordpress-plugin", "/docs/in-app-purchases", "/yallapp-studio/academy", "/demo", "/blog/turn-wordpress-website-into-an-app"],
  text: {
    en: {
      title: "Tutor LMS mobile app: give your academy its own",
      metaTitle: "Tutor LMS mobile app for your academy",
      description: "How a Tutor LMS site gets its own mobile app: what comes across from Free and Pro, video protection, selling courses on Android and iPhone, and the steps.",
      keyword: "Tutor LMS mobile app",
      intro:
        "A Tutor LMS mobile app lets your students take the courses of your WordPress site on their phones, in an app with your academy's name and logo. Yallapp makes one through a plugin on your site: courses, lessons, quizzes, certificates and progress come from Tutor LMS, Free or Pro, and you keep teaching from WordPress. Every plan has the Android app; the iPhone app comes with the Growth plan and up.",
      body: `## Can a Tutor LMS site have its own app?

Yes. Tutor LMS keeps your courses, students and results in your WordPress site. An app needs a way to read them there, and a second plugin does that job. Nothing is copied by hand, and there is no second list of courses to keep up to date.

Your students get what a browser tab doesn't give them: your icon on their phone, the lesson where they stopped, and a notification when you add a new one. Your website stays as it is, for everyone who prefers a computer and for the people who find you through a search.

## What should you ask before you choose a Tutor LMS mobile app?

These questions are worth asking any company, ours included:

- **Whose name is on it?** The app should be published under your own Google and Apple accounts, so it stays yours.
- **Are the course screens made for the phone,** or is it your website in a frame? [Apple can reject the second kind](/docs/store-rejections).
- **Where is progress saved?** A lesson finished on the phone should be finished on the website too.
- **How are paid videos protected,** and what can't be prevented?
- **How are paid courses sold on iPhone?** Apple has its own rules for courses, and a vague answer here can cost you a rejection later.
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

Videos from YouTube and Vimeo play in those sites' own players, with their logo and controls. If that matters for paid courses, upload the videos instead: to your site, or to the [Media library](/docs/media) of your Yallapp dashboard. From the Growth plan up, students can also download lesson videos from Media and watch them without a connection.

> No app can stop someone from filming the screen with another phone. The watermark shows whose account it was.

## How do you sell Tutor LMS courses on Android and iPhone?

Free courses are simple: students enroll with one tap on both phones. For paid courses you choose between two ways.

- **Your own checkout.** On Android, the course page opens the checkout of your website, WooCommerce for example. The iPhone app shows no buy buttons, as Apple's rules require. Students who bought on your website still find their courses in the iPhone app.
- **In-app purchases.** Google Play and the App Store both ask apps to sell digital content such as courses through their own payment. Turn on [in-app purchases](/docs/in-app-purchases) and students buy on both phones. The stores pay you directly and keep their fee. This comes with every plan but Starter.

Do you sell memberships? With Paid Memberships Pro, the app says which plans open a course, and members join it in one tap. Memberships are still sold on your website unless you turn on in-app purchases.

## How do you connect Tutor LMS to a mobile app?

1. Check that your site runs WordPress 6.0 and PHP 7.4 or later, on https, with Tutor LMS active.
2. Create an account, choose **Academy**, then choose the app's plan. You get a license key.
3. Download the Yallapp plugin from your dashboard, upload it to WordPress, activate it and paste the key.
4. Look at the **Compatibility status** card: it should list Tutor LMS with its version, and WooCommerce if you sell with it.
5. In **App setup**, choose **My WordPress site**, then add your academy's name, icon and colours.
6. In the plugin's settings, choose how people sign in, what is protected, and which events send a notification: a new lesson, an announcement, an answer to a question.
7. Build the app, try it on an Android phone, and give our team access to your store accounts. We publish it for you.

Every step is explained in [Install the WordPress plugin](/docs/wordpress-plugin). If your site also has a shop or a blog, read [how to turn a WordPress website into an app](/blog/turn-wordpress-website-into-an-app) too.

## How much of the design is yours?

A regular app starts from ready designs for academies. You change the colours, the font, the home page's blocks and the bottom tabs, and publish without a new version.

If you want to design the course page, the lesson and the home screen yourself, a WordPress academy can also be a project in Yallapp Studio, which has its own plans. [A student's day in an academy app](/yallapp-studio/academy) shows what that looks like. To try a finished app first, install one on an Android phone from the [demo page](/demo). Both kinds of plan are on the [pricing page](/pricing).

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
          a: "Yes, with in-app purchases, which come with every plan but Starter. Without them the iPhone app shows no buy buttons, and students who bought on your website still study there.",
        },
        {
          q: "Can students watch lessons without internet?",
          a: "From the Growth plan up, they can download lesson videos you keep in the Yallapp Media library. Saved lessons stay encrypted inside the app.",
        },
      ],
    },
    ar: {
      title: "تطبيق Tutor LMS: تطبيق جوال باسم أكاديميتك",
      metaTitle: "تطبيق Tutor LMS لأكاديميتك على الجوال",
      description: "كيف يصبح لموقع Tutor LMS تطبيق جوال خاص به: ما ينتقل من النسخة المجانية وPro، وحماية الفيديو، وبيع الدورات على Android وiPhone، وخطوات الربط.",
      keyword: "تطبيق Tutor LMS",
      intro:
        "تطبيق Tutor LMS هو تطبيق جوال باسم أكاديميتك وشعارها، يدرس فيه طلابك دورات موقعك على ووردبريس (WordPress) من هواتفهم. تنشئه Yallapp عبر إضافة تثبّتها على موقعك: تأتي الدورات والدروس والاختبارات والشهادات والتقدّم من Tutor LMS، بنسخته المجانية أو Pro، وتواصل أنت العمل من ووردبريس. تطبيق Android في كل الباقات، وتطبيق iPhone بدءًا من باقة Growth.",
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

وتعمل فيديوهات YouTube وVimeo في مشغّل كل موقع، بشعاره وأزراره. فإن كان ذلك لا يناسب دوراتك المدفوعة، فارفع الفيديوهات بدلًا من ذلك إلى موقعك أو إلى [مكتبة الوسائط](/docs/media) في لوحة تحكم Yallapp. وبدءًا من باقة Growth يستطيع الطالب تنزيل فيديوهات الدروس من مكتبة الوسائط ومشاهدتها دون اتصال، وهذا مفيد لمن يدرس في المواصلات.

> لا يستطيع أي تطبيق منع شخص من تصوير الشاشة بهاتف آخر. لكن العلامة المائية تُظهر صاحب الحساب.

## كيف تبيع دورات Tutor LMS على Android وiPhone؟

الدورات المجانية سهلة: يسجّل الطالب بلمسة واحدة على الهاتفين. أما الدورات المدفوعة فلها طريقتان:

- **صفحة الدفع على موقعك.** على Android تفتح صفحة الدورة صفحة الدفع في موقعك، عبر ووكومرس (WooCommerce) مثلًا. ولا يعرض تطبيق iPhone أزرار شراء، كما تشترط قواعد Apple. ومن اشترى من موقعك يجد دوراته في تطبيق iPhone أيضًا.
- **الشراء داخل التطبيق.** يطلب Google Play وApp Store من التطبيقات بيع المحتوى الرقمي، ومنه الدورات، عبر نظام الدفع في كل متجر. فعّل [الشراء داخل التطبيق](/docs/in-app-purchases) فيشتري الطالب من الهاتفين. يدفع لك المتجران مباشرةً ويأخذان عمولتهما. وهذه الميزة في كل الباقات ما عدا Starter.

هل تبيع عضويات؟ مع Paid Memberships Pro يذكر التطبيق العضويات التي تفتح كل دورة، وينضم العضو إلى الدورة بلمسة واحدة. ويبقى بيع العضويات على موقعك ما لم تفعّل الشراء داخل التطبيق.

## كيف تربط Tutor LMS بتطبيق جوال؟

1. تأكد أن موقعك يعمل على WordPress 6.0 وPHP 7.4 أو أحدث، عبر https، وأن Tutor LMS مفعّل.
2. أنشئ حسابًا واختر **أكاديمية**، ثم اختر باقة التطبيق. يصلك مفتاح الترخيص.
3. نزّل إضافة Yallapp من لوحة التحكم، وارفعها إلى ووردبريس، وفعّلها، والصق المفتاح.
4. راجع بطاقة **Compatibility status**: ينبغي أن تعرض Tutor LMS مع رقم إصداره، وووكومرس إن كنت تبيع به.
5. في **إعداد التطبيق** اختر **موقعي على WordPress**، ثم أضف اسم الأكاديمية وأيقونتها وألوانها.
6. من إعدادات الإضافة حدّد طريقة تسجيل الدخول، وما تريد حمايته، والأحداث التي ترسل إشعارًا: درس جديد، أو إعلان، أو إجابة عن سؤال.
7. ابنِ التطبيق وجرّبه على هاتف Android، ثم امنح فريقنا صلاحية الوصول إلى حساباتك في المتاجر لننشره نيابةً عنك.

ستجد كل خطوة مشروحة في دليل [تثبيت إضافة WordPress](/docs/wordpress-plugin). وإن كان في موقعك متجر أو مدوّنة أيضًا، فاقرأ مقال [تحويل موقع ووردبريس إلى تطبيق](/blog/turn-wordpress-website-into-an-app).

## ما الذي تتحكم فيه من التصميم؟

يبدأ التطبيق العادي من تصاميم جاهزة للأكاديميات. تغيّر الألوان والخط وكتل الصفحة الرئيسية والتبويبات السفلية، ثم تنشر دون إصدار جديد.

وإن أردت أن تصمّم بنفسك صفحة الدورة والدرس والشاشة الرئيسية، فيمكن لأكاديمية على ووردبريس أن تكون مشروعًا في Yallapp Studio، وله باقاته الخاصة. وتعرض صفحة [يوم طالبة في تطبيق أكاديمية](/yallapp-studio/academy) كيف يبدو ذلك. ولتجربة تطبيق مكتمل أولًا، ثبّت أحد تطبيقاتنا التجريبية على هاتف Android من [صفحة التجربة](/demo). وتجد النوعين من الباقات في [صفحة الأسعار](/pricing).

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
          a: "نعم، عبر الشراء داخل التطبيق، وهو في كل الباقات ما عدا Starter. ومن دونه لا يعرض تطبيق iPhone أزرار شراء، ويواصل من اشترى من موقعك الدراسة فيه.",
        },
        {
          q: "هل يشاهد الطالب الدروس دون إنترنت؟",
          a: "بدءًا من باقة Growth يستطيع تنزيل فيديوهات الدروس المحفوظة في مكتبة الوسائط في Yallapp. وتبقى الدروس المحفوظة مشفّرة داخل التطبيق.",
        },
      ],
    },
    tr: {
      title: "Tutor LMS mobil uygulaması: akademinize özel",
      metaTitle: "Tutor LMS mobil uygulaması: akademiniz için",
      description: "Tutor LMS siteniz için mobil uygulama: Free ve Pro'dan neler gelir, videolar nasıl korunur, kurslar Android ve iPhone'da nasıl satılır, nasıl bağlanır.",
      keyword: "Tutor LMS mobil uygulama",
      intro:
        "Tutor LMS mobil uygulaması, öğrencilerinizin WordPress sitenizdeki kursları telefonlarından, akademinizin adını ve logosunu taşıyan bir uygulamada almasını sağlar. Yallapp bunu sitenize kurduğunuz bir eklentiyle yapar: kurslar, dersler, sınavlar, sertifikalar ve ilerleme Tutor LMS'ten (Free veya Pro) gelir, siz de WordPress'ten çalışmaya devam edersiniz. Android uygulaması her pakette vardır; iPhone uygulaması Growth ve üzeri paketlerle gelir.",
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

YouTube ve Vimeo videoları o sitelerin kendi oynatıcısında, logoları ve düğmeleriyle oynar. Ücretli kurslarda bunu istemiyorsanız videoları sitenize ya da Yallapp panelindeki [Medya kitaplığına](/docs/media) yükleyin. Growth ve üzeri paketlerde öğrenciler Medya'daki ders videolarını indirip internetsiz de izleyebilir; metroda ders çalışanların işine yarar.

> Hiçbir uygulama, birinin ekranı başka bir telefonla çekmesini engelleyemez. Filigran, hesabın kime ait olduğunu gösterir.

## Tutor LMS kursları Android ve iPhone'da nasıl satılır?

Ücretsiz kurslar kolaydır: öğrenci iki telefonda da tek dokunuşla kaydolur. Ücretli kurslar için iki yol vardır.

- **Kendi ödeme sayfanız.** Android'de kurs sayfası sitenizin ödeme sayfasını açar, örneğin WooCommerce'inkini. iPhone uygulaması, Apple'ın kuralları gereği satın alma düğmesi göstermez. Sitenizden satın alan öğrenci, kursunu iPhone uygulamasında da bulur.
- **Uygulama içi satın alma.** Google Play ve App Store, kurs gibi dijital içeriğin kendi ödeme sistemleriyle satılmasını ister. [Uygulama içi satın almayı](/docs/in-app-purchases) açtığınızda öğrenciler iki telefonda da satın alır. Mağazalar size doğrudan öder ve komisyonlarını alır. Bu özellik Starter dışındaki her pakette vardır.

Üyelik mi satıyorsunuz? Paid Memberships Pro ile uygulama, bir kursun hangi planlarla açıldığını söyler; üyeler kursa tek dokunuşla katılır. Uygulama içi satın almayı açmadıkça üyelikler sitenizde satılmaya devam eder.

## Tutor LMS mobil uygulamaya nasıl bağlanır?

1. Sitenizin https üzerinde WordPress 6.0 ve PHP 7.4 veya üzeriyle çalıştığını, Tutor LMS'in etkin olduğunu kontrol edin.
2. Hesap açın, **Akademi**'yi seçin, ardından uygulamanın paketini belirleyin. Size bir lisans anahtarı gelir.
3. Yallapp eklentisini panelinizden indirin, WordPress'e yükleyin, etkinleştirin ve anahtarı yapıştırın.
4. **Compatibility status** kartına bakın: Tutor LMS sürümüyle birlikte görünmelidir; kurslarınızı WooCommerce ile satıyorsanız o da.
5. **Uygulama kurulumu**'nda **WordPress sitem**'i seçin; akademinizin adını, simgesini ve renklerini ekleyin.
6. Eklentinin ayarlarında girişin nasıl yapılacağını, nelerin korunacağını ve hangi olayların bildirim göndereceğini seçin: yeni ders, duyuru, bir soruya yanıt.
7. Uygulamayı derleyin, bir Android telefonda deneyin ve ekibimize mağaza hesaplarınız için erişim verin. Sizin için biz yayınlarız.

Her adım [WordPress eklentisini kurun](/docs/wordpress-plugin) rehberinde anlatılır. Sitenizde bir mağaza veya blog da varsa [WordPress sitesini mobil uygulamaya çevirme](/blog/turn-wordpress-website-into-an-app) yazısını da okuyun.

## Tasarımın ne kadarı sizin elinizde?

Normal uygulama, akademiler için hazır tasarımlardan başlar. Renkleri, yazı tipini, ana sayfanın bloklarını ve alt sekmeleri değiştirir, yeni sürüm olmadan yayınlarsınız.

Kurs sayfasını, dersi ve ana ekranı kendiniz tasarlamak isterseniz WordPress'teki bir akademi, kendi paketleri olan Yallapp Studio'da bir proje de olabilir. Nasıl göründüğünü [bir öğrencinin akademi uygulamasındaki günü](/yallapp-studio/academy) sayfasında görebilirsiniz. Önce bitmiş bir uygulamayı denemek için [demo sayfasından](/demo) bir Android telefona demo uygulamamızı yükleyin. İki tür paket de [fiyatlar sayfasında](/pricing).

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
          a: "Evet, Starter dışındaki her pakette bulunan uygulama içi satın almayla. Onsuz iPhone uygulaması satın alma düğmesi göstermez; sitenizden satın alanlar derslerine orada devam eder.",
        },
        {
          q: "Öğrenciler dersleri internetsiz izleyebilir mi?",
          a: "Growth ve üzeri paketlerde, Yallapp'in Medya kitaplığında tuttuğunuz ders videolarını indirebilirler. Kaydedilen dersler uygulamanın içinde şifreli kalır.",
        },
      ],
    },
  },
};
