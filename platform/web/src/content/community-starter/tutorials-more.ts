import type { StarterTutorial } from "./types";

/**
 * More of the team's official tutorials: an academy, an academy with many
 * teachers, a travel company, a flower shop, Studio's shop types, card
 * payments, the WordPress plugin, and buying and selling on Studio Market.
 * Written from the /docs guides and the roadmap's done items, with the
 * starter screenshots (tests/e2e/starter-shots.spec.ts).
 */
export const TUTORIALS_MORE: StarterTutorial[] = [
  {
    key: "studio-academy-courses",
    section: "courses",
    level: "beginner",
    tags: ["academy", "courses", "studio", "payments"],
    cover: "/community/starter/premium-academy-editor.jpg",
    title: {
      en: "Build an academy app with your own courses in Yallapp Studio",
      ar: "ابنِ تطبيق أكاديمية بدوراتك الخاصة في Yallapp Studio",
      tr: "Yallapp Studio'da kendi kurslarınızla bir akademi uygulaması kurun",
    },
    summary: {
      en: "Start from Ufuq Academy, add your courses, lessons, quizzes and certificates in the dashboard, and sell paid courses the way Apple's rules allow.",
      ar: "ابدأ من Ufuq Academy، وأضف دوراتك ودروسها واختباراتها وشهاداتها من لوحة التحكم، وبِع الدورات المدفوعة بالطريقة التي تسمح بها قواعد Apple.",
      tr: "Ufuq Academy ile başlayın, kurslarınızı, derslerinizi, sınavlarınızı ve sertifikalarınızı panelden ekleyin ve ücretli kursları Apple'ın kurallarının izin verdiği şekilde satın.",
    },
    body: {
      en: `This tutorial builds an academy app in Yallapp Studio from **Ufuq Academy**, Studio's premium academy demo. Your courses live in the project's dashboard, so you don't need a website: courses with sections and lessons, free and paid courses, quizzes and certificates.

## 1. Start from Ufuq Academy

In Studio, select **New project**, or open the start page and choose Ufuq Academy among Studio's demos. Try it live, then select **Start with this app**. On **Make it yours**, give your app its name, add your logo (a PNG or SVG file; skip it and a logo is made from your name) and choose your colour. The phone beside the form shows your app as you go, and the page lists what comes with it: the demo's pages and tabs, its courses with their lessons, real photos and texts, sign-in and the account menu, English, Arabic and Turkish, light and dark. Select **Create my app**.

![Making an app from Ufuq Academy](/community/starter/premium-academy-demo.jpg)

## 2. Your first steps in the editor

The Studio editor opens on your home page. **Your first steps** shows what's left: your name, logo and colour are done; then come your own courses (**Open my courses** takes you to them), your photos on the home page, and putting the app on the stores. With **Tap anything in the app to change it**, you pick any part of the page to change. Select **Publish** when a page is ready: the app shows it the next time it opens.

![The editor with Your first steps](/community/starter/premium-academy-editor.jpg)

## 3. Your project's overview

The overview shows the app as a draft, with **Open the editor** and **Try it on your phone**. A notice counts the demo's sample entries: edit one and it becomes yours, or select **Remove all sample data** once your own are in. **Before you publish** lists what's done and what's left.

![The project's overview](/community/starter/premium-academy-project.jpg)

## 4. Add your courses

Open **Your school** › **Courses**. The page has tabs for courses, categories, bundles, learning paths, coupons, payments and settings. Select **Add a course**: a title, a description, a cover image (PNG or JPEG, up to 2 MB, ideally 1280 × 720), a price (empty for a free course), an instructor, a level and categories. Turn off **Students can see it** while you're still working on it.

![The Courses page](/community/starter/premium-academy-courses.jpg)

## 5. Lessons, quizzes and certificates

Open a course to add sections, and lessons inside them: a video address (from your Media library, YouTube, Vimeo or a video file's https address), text, and the length in minutes. **Free preview for everyone** lets anyone open a lesson before enrolling, and **Opens after (days)** opens a lesson some days after the student enrolls. Open a section to add a quiz after its lessons, with a pass mark (70% by default), a number of attempts and a time limit. Turn on **Give a certificate to students who finish** in the course's details: students who complete every lesson and pass every quiz get one, each with its own code.

## 6. Get paid, and what Apple allows

Until you set up a way to pay, the Courses page warns that paid courses can't be bought yet. Open **The app** › **Payments** and select **Connect a card gateway**: iyzico, Kashier, Fawaterk, Stripe or PayPal, with your own keys, so the money goes straight to your own account.

![The Payments page](/community/starter/premium-academy-payments.jpg)

Paid courses are bought on Android through your card payment page. Apple doesn't let an iPhone app sell digital content such as courses with an outside payment, so the iPhone app shows no purchase buttons for paid courses. Students who bought elsewhere learn on iPhone too, and free courses can be joined on both. To sell on iPhone as well, use **In-app purchases**: people pay through Google Play and the App Store, which pay you directly and keep their fee.

## 7. Orders and students

**Orders** lists your app's paid orders, newest first, and you get an email for each one. Sold a course another way? Open it and use **Add a student by phone** with the number the student signs in with (they must have signed in once). On a course's page, **Progress and quiz results** shows each student's progress and best scores, and **Download CSV** gives you the same list as a spreadsheet.

![The Orders page](/community/starter/premium-academy-orders.jpg)

Guides: [Courses without a website](/docs/courses), [Yallapp Studio](/docs/yallapp-studio), [Card payments](/docs/card-payments), [In-app purchases](/docs/in-app-purchases) and [Ready sections, templates and Studio's demos](/docs/studio-templates).`,
      ar: `يبني هذا الدرس تطبيق أكاديمية في Yallapp Studio انطلاقًا من **Ufuq Academy**، العرض التجريبي للأكاديمية المميّزة في Studio. تُحفظ دوراتك في لوحة تحكم المشروع، فلا تحتاج إلى موقع إلكتروني: دورات بأقسامها ودروسها، ودورات مجانية ومدفوعة، واختبارات وشهادات.

## 1. ابدأ من Ufuq Academy

في Studio، اختر **مشروع جديد**، أو افتح صفحة البداية واختر Ufuq Academy من بين عروض Studio التجريبية. جرّبه مباشرةً، ثم اختر **ابدأ بالتطبيق ده**. في صفحة **خلّيه بتاعك**، اكتب اسم تطبيقك، وأضف شعارك (ملف PNG أو SVG؛ وإن تخطّيته يُصنع لك شعار من اسمك)، واختر لونك. يعرض الهاتف المجاور للنموذج تطبيقك أثناء العمل، وتسرد الصفحة ما يأتي معه: صفحات العرض وتبويباته، ودوراته بدروسها، وصور ونصوص حقيقية، وتسجيل الدخول وقائمة الحساب، والإنجليزية والعربية والتركية، والوضعين الفاتح والداكن. ثم اختر **اعمل تطبيقي**.

![إنشاء تطبيق من Ufuq Academy](/community/starter/premium-academy-demo.jpg)

## 2. خطواتك الأولى في المحرر

يُفتح محرر Studio على صفحتك الرئيسية. وتعرض **أول خطواتك** ما تبقّى: اسمك وشعارك ولونك مكتملة؛ ثم تأتي دوراتك الخاصة (يأخذك **افتح كورساتي** إليها)، وصورك في الصفحة الرئيسية، ونشر التطبيق على المتاجر. وبزر **دوس على أي حاجة في التطبيق عشان تغيّرها** تختار أي جزء من الصفحة لتغييره. واختر **نشر** حين تجهز الصفحة: فيعرضها التطبيق عند فتحه في المرة التالية.

![المحرر مع «أول خطواتك»](/community/starter/premium-academy-editor.jpg)

## 3. نظرة عامة على مشروعك

تعرض صفحة النظرة العامة التطبيق كمسودة، مع **افتح المحرر** و**جرّبه على تليفونك**. ويَعُدّ تنبيهٌ الإدخالات التجريبية القادمة من العرض: عدّل أيًّا منها فيصبح لك، أو اختر **إزالة كل البيانات التجريبية** بعد أن تضيف إدخالاتك. وتسرد **قبل ما تنشر** ما اكتمل وما تبقّى.

![النظرة العامة على المشروع](/community/starter/premium-academy-project.jpg)

## 4. أضف دوراتك

افتح **أكاديميتك** › **الدورات**. في الصفحة تبويبات للدورات والفئات والحزم والمسارات التعليمية والقسائم والمدفوعات والإعدادات. اختر **إضافة دورة**: عنوانًا، ووصفًا، وصورة غلاف (PNG أو JPEG حتى 2 ميغابايت، ويُفضَّل 1280 × 720)، وسعرًا (اتركه فارغًا لدورة مجانية)، ومدرّبًا، ومستوى، وفئات. وأوقف **يمكن للطلاب رؤيتها** ما دمت تعمل على الدورة.

![صفحة الدورات](/community/starter/premium-academy-courses.jpg)

## 5. الدروس والاختبارات والشهادات

افتح دورة لتضيف أقسامًا ودروسًا داخلها: عنوان فيديو (من مكتبة الوسائط، أو YouTube، أو Vimeo، أو عنوان https لملف فيديو)، ونصًّا، والمدة بالدقائق. يتيح **معاينة مجانية للجميع** لأي شخص أن يفتح الدرس قبل التسجيل، ويفتح **يُفتح بعد (أيام)** الدرس بعد أيام من تسجيل الطالب. وافتح قسمًا لتضيف اختبارًا بعد دروسه، بدرجة نجاح (70% افتراضيًا) وعدد محاولات ومدة محددة. وفعّل **منح شهادة للطلاب الذين يُتمّون الدورة** في تفاصيل الدورة: ينال الشهادة من يُكمل كل الدروس وينجح في كل الاختبارات، ولكل شهادة رمزها الخاص.

## 6. استلم مدفوعاتك، وما تسمح به Apple

إلى أن تُعدّ طريقة للدفع، تنبّهك صفحة الدورات إلى أن الدورات المدفوعة لا يمكن شراؤها بعد. افتح **التطبيق** › **المدفوعات** واختر **اربط بوابة الدفع بالكارت**: iyzico أو Kashier أو Fawaterk أو Stripe أو PayPal، بمفاتيحك الخاصة، فتذهب الأموال مباشرةً إلى حسابك.

![صفحة المدفوعات](/community/starter/premium-academy-payments.jpg)

تُشترى الدورات المدفوعة على Android عبر صفحة الدفع بالبطاقة الخاصة بك. ولا تسمح Apple لتطبيق iPhone ببيع محتوى رقمي كالدورات بدفع خارجي، لذلك لا يعرض تطبيق iPhone أزرار شراء للدورات المدفوعة. ويتعلّم على iPhone أيضًا الطلاب الذين اشتروا من مكان آخر، ويمكن الانضمام إلى الدورات المجانية على النظامين. ولتبيع على iPhone أيضًا، استخدم **الشراء داخل التطبيق**: يدفع الناس عبر Google Play وApp Store، اللذين يدفعان لك مباشرةً ويقتطعان رسومهما.

## 7. الطلبات والطلاب

تسرد **الطلبات** الطلبات المدفوعة في تطبيقك، الأحدث أولًا، ويصلك بريد إلكتروني بكلٍّ منها. هل بعت دورة بطريقة أخرى؟ افتحها واستخدم **إضافة طالب برقم الهاتف** بالرقم الذي يسجّل به الطالب الدخول (بشرط أن يكون قد سجّل الدخول مرة واحدة). وفي صفحة الدورة، يعرض **التقدّم ونتائج الاختبارات** تقدّم كل طالب وأفضل درجاته، ويعطيك **تنزيل CSV** القائمة نفسها كجدول بيانات.

![صفحة الطلبات](/community/starter/premium-academy-orders.jpg)

الأدلة: [الدورات دون موقع إلكتروني](/docs/courses) و[Yallapp Studio](/docs/yallapp-studio) و[الدفع بالبطاقة](/docs/card-payments) و[الشراء داخل التطبيق](/docs/in-app-purchases) و[الأقسام الجاهزة والقوالب وعروض Studio](/docs/studio-templates).`,
      tr: `Bu rehber, Studio'nun premium akademi demosu **Ufuq Academy**'den yola çıkarak Yallapp Studio'da bir akademi uygulaması kurar. Kurslarınız projenin panelinde durur, bu yüzden web sitesine ihtiyacınız yoktur: bölümleri ve dersleriyle kurslar, ücretsiz ve ücretli kurslar, sınavlar ve sertifikalar.

## 1. Ufuq Academy ile başlayın

Studio'da **Yeni proje**'yi seçin ya da başlangıç sayfasını açıp Studio'nun demoları arasından Ufuq Academy'yi seçin. Canlı deneyin, ardından **Bu uygulamayla başla**'yı seçin. **Kendinizin yapın** sayfasında uygulamanıza adını verin, logonuzu ekleyin (PNG veya SVG dosyası; atlarsanız adınızdan bir logo yapılır) ve renginizi seçin. Formun yanındaki telefon uygulamanızı siz ilerledikçe gösterir; sayfa da uygulamayla gelenleri sıralar: demonun sayfaları ve sekmeleri, dersleriyle kursları, gerçek fotoğraflar ve metinler, giriş ve hesap menüsü, İngilizce, Arapça ve Türkçe, açık ve koyu mod. **Uygulamamı oluştur**'u seçin.

![Ufuq Academy'den uygulama oluşturmak](/community/starter/premium-academy-demo.jpg)

## 2. Düzenleyicide ilk adımlarınız

Studio düzenleyicisi ana sayfanızda açılır. **İlk adımlarınız** kalanları gösterir: adınız, logonuz ve renginiz tamamdır; sırada kendi kurslarınız (**Kurslarımı aç** sizi onlara götürür), ana sayfadaki fotoğraflarınız ve uygulamanın mağazalara çıkması vardır. **Değiştirmek için uygulamada herhangi bir şeye dokunun** ile sayfanın istediğiniz parçasını seçip değiştirirsiniz. Bir sayfa hazır olduğunda **Yayınla**'yı seçin: uygulama onu bir sonraki açılışta gösterir.

![İlk adımlarınız ile düzenleyici](/community/starter/premium-academy-editor.jpg)

## 3. Projenize genel bakış

Genel bakış uygulamayı taslak olarak, **Düzenleyiciyi açın** ve **Telefonunuzda deneyin** ile gösterir. Bir uyarı demodan gelen örnek kayıtları sayar: birini düzenlerseniz sizin olur; kendi kayıtlarınız girdikten sonra **Tüm örnek verileri kaldır**'ı seçin. **Yayınlamadan önce** neyin bittiğini ve neyin kaldığını listeler.

![Projeye genel bakış](/community/starter/premium-academy-project.jpg)

## 4. Kurslarınızı ekleyin

**Okulunuz** › **Kurslar**'ı açın. Sayfada kurslar, kategoriler, paketler, öğrenme yolları, kuponlar, ödemeler ve ayarlar için sekmeler vardır. **Kurs ekle**'yi seçin: başlık, açıklama, kapak görseli (PNG veya JPEG, en fazla 2 MB, ideal olarak 1280 × 720), fiyat (ücretsiz kurs için boş), eğitmen, seviye ve kategoriler. Üzerinde çalışırken **Öğrenciler görebilir**'i kapalı tutun.

![Kurslar sayfası](/community/starter/premium-academy-courses.jpg)

## 5. Dersler, sınavlar ve sertifikalar

Bir kursu açıp bölümler ve içlerine dersler ekleyin: bir video adresi (Medya kitaplığınızdan, YouTube'dan, Vimeo'dan ya da bir video dosyasının https adresi), metin ve dakika olarak süre. **Herkese ücretsiz önizleme** herkesin dersi kaydolmadan açmasını sağlar; **Açılma (gün sonra)** dersi öğrenci kaydolduktan birkaç gün sonra açar. Bir bölümü açıp derslerinin ardından bir sınav ekleyin: geçme notu (varsayılan %70), deneme sayısı ve süre sınırı. Kursun ayrıntılarında **Kursu bitiren öğrencilere sertifika ver**'i açın: her dersi tamamlayıp her sınavı geçen öğrenciler, her biri kendi koduyla bir sertifika alır.

## 6. Ödeme alın ve Apple'ın izin verdikleri

Bir ödeme yolu kurana kadar Kurslar sayfası ücretli kursların henüz satın alınamayacağı konusunda uyarır. **Uygulama** › **Ödemeler**'i açın ve **Bir kart ödeme sağlayıcısı bağlayın**'ı seçin: kendi anahtarlarınızla iyzico, Kashier, Fawaterk, Stripe veya PayPal; para doğrudan kendi hesabınıza gider.

![Ödemeler sayfası](/community/starter/premium-academy-payments.jpg)

Ücretli kurslar Android'de kartla ödeme sayfanızdan satın alınır. Apple, bir iPhone uygulamasının kurs gibi dijital içerikleri dışarıdan bir ödemeyle satmasına izin vermez; bu yüzden iPhone uygulaması ücretli kurslar için satın alma düğmesi göstermez. Başka yerden satın alan öğrenciler iPhone'da da öğrenir, ücretsiz kurslara iki sistemde de katılınabilir. iPhone'da da satmak için **Uygulama içi satın alma**'yı kullanın: insanlar Google Play ve App Store üzerinden öder; bu mağazalar size doğrudan öder ve kendi ücretlerini keser.

## 7. Siparişler ve öğrenciler

**Siparişler** uygulamanızın ödenmiş siparişlerini en yeniden başlayarak listeler; her biri için e-posta alırsınız. Bir kursu başka bir yolla mı sattınız? Kursu açın ve öğrencinin giriş yaptığı numarayla **Telefonla öğrenci ekle**'yi kullanın (öğrencinin bir kez giriş yapmış olması gerekir). Bir kursun sayfasında **İlerleme ve sınav sonuçları** her öğrencinin ilerlemesini ve en iyi puanlarını gösterir; **CSV indir** aynı listeyi tablo olarak verir.

![Siparişler sayfası](/community/starter/premium-academy-orders.jpg)

Rehberler: [Web sitesi olmadan kurslar](/docs/courses), [Yallapp Studio](/docs/yallapp-studio), [Kartla ödemeler](/docs/card-payments), [Uygulama içi satın alma](/docs/in-app-purchases) ve [Hazır bölümler, şablonlar ve Studio'nun demoları](/docs/studio-templates).`,
    },
  },
  {
    key: "studio-academy-many-teachers",
    section: "courses",
    level: "intermediate",
    tags: ["academy", "teachers", "courses", "studio"],
    cover: "/community/starter/teachers-teachers.jpg",
    title: {
      en: "Run an academy with many teachers: teachers, reviews and statements",
      ar: "أدِر أكاديمية بمدرّسين كثيرين: المدرّسون والمراجعة والكشوف",
      tr: "Çok eğitmenli bir akademi yönetin: eğitmenler, inceleme ve dökümler",
    },
    summary: {
      en: "Start from Rawaq Academy, add your teachers with their share, review the courses they send, and see what each teacher's courses sold for any period.",
      ar: "ابدأ من Rawaq Academy، وأضف مدرّسيك بنصيب كلٍّ منهم، وراجع الدورات التي يرسلونها، واطّلع على مبيعات دورات كل مدرّس لأي فترة.",
      tr: "Rawaq Academy ile başlayın, eğitmenlerinizi paylarıyla ekleyin, gönderdikleri kursları inceleyin ve her eğitmenin kurslarının herhangi bir dönemdeki satışlarını görün.",
    },
    body: {
      en: `An academy with many teachers is a Yallapp Studio project whose courses come from several teachers. Teachers have their own tab in the app for their profile, courses and lessons, and a course they send is published once you've reviewed it. This tutorial starts from **Rawaq Academy**, Studio's demo of such an academy.

## 1. Start from Rawaq Academy

Choose Rawaq Academy among Studio's demos and select **Start with this app**. On **Make it yours**, give your app its name, logo and colour, and watch the phone beside the form: the library's photo with "Real teachers. Real skills.", the faculty as an index, and the month's popular courses. Select **Create my app**.

![Making an app from Rawaq Academy](/community/starter/teachers-demo.jpg)

## 2. What your project has

The overview names the project's kind, an academy with many teachers with no website. Under **Your academy**, the menu has **Courses**, **Bundles**, **Teachers**, **Courses to review**, **Teacher statements**, Questions, Reviews and **Orders**, and your students are under **Students**. The demo's teachers and courses are sample entries: **Remove all sample data** takes them away once yours are in. If academies with many teachers aren't included in your plan yet, you can still set everything up, and the app shows its teachers once they are.

![The project's overview](/community/starter/teachers-project.jpg)

## 3. Add your teachers

Open **Teachers**. Teachers sign in to the app with their number, make their courses there and send them to you for review. Select **Add a teacher**: their name, the mobile number (or email) they sign in with, a few words about them, their subjects (students find teachers by them), a photo, and **Teacher's share (%)**, their share of their courses' sales after coupons and refunds. **Show first in the app** puts a teacher at the top. Each teacher has **Edit**, **Suspend** and **Delete**; a deleted teacher's courses stay in the app as the academy's.

![The Teachers page](/community/starter/teachers-teachers.jpg)

## 4. Let people apply to teach

The page also counts the applications waiting. Under **Applications to teach**, **Let people apply** lets people apply from the app. **Approve** an application with the teacher's share, or **Decline** it with a note they read in the app.

## 5. Review your teachers' courses

In the app, a teacher's tab has their share, their profile, their courses with each one's stage, the sections and lessons (a video link, an uploaded video or PDF, or text), their students' questions and their earnings. A course they send waits in **Courses to review**: open it, check its lessons, then **Publish** it or **Send back** with what to change.

## 6. Courses and bundles

**Courses** works as in any academy, with **Add a course**, categories, bundles, learning paths and coupons. Each course has a teacher, or the academy with no teacher: the teacher's name shows on it in the app, and its sales count in that teacher's statement. **Bundles** sells several courses together at your price.

![The Courses page of an academy with many teachers](/community/starter/teachers-courses.jpg)

## 7. Teacher statements

**Teacher statements** shows, for this month, last month, this year or your own dates, what each teacher's courses sold on your payment page, less refunds, with the teacher's part at their share now and the academy's part. **Download as CSV** gives you a spreadsheet. Yallapp doesn't pay your teachers: you pay them yourself.

## 8. Payments and the iPhone

The Courses page warns that paid courses can't be bought until you connect your own card gateway on **The app** › **Payments**. As in every academy, Apple's rules mean the iPhone app shows no purchase buttons for courses paid outside the App Store; with **In-app purchases**, courses are sold through Google Play and the App Store instead.

In the app, students find the teachers, follow and rate them, and can apply to teach.

Guides: [Yallapp Studio](/docs/yallapp-studio), [Courses without a website](/docs/courses), [Ready sections, templates and Studio's demos](/docs/studio-templates), [Card payments](/docs/card-payments) and [In-app purchases](/docs/in-app-purchases).`,
      ar: `الأكاديمية متعددة المدرّسين مشروع في Yallapp Studio تأتي دوراته من عدة مدرّسين. لكل مدرّس تبويبه الخاص في التطبيق لملفه ودوراته ودروسه، والدورة التي يرسلها تُنشر بعد أن تراجعها أنت. يبدأ هذا الدرس من **Rawaq Academy**، العرض التجريبي لأكاديمية من هذا النوع في Studio.

## 1. ابدأ من Rawaq Academy

اختر Rawaq Academy من بين عروض Studio التجريبية، ثم اختر **ابدأ بالتطبيق ده**. في صفحة **خلّيه بتاعك**، اكتب اسم تطبيقك وأضف شعارك واختر لونك، وراقب الهاتف المجاور للنموذج: صورة المكتبة مع عبارة "Real teachers. Real skills."، وهيئة التدريس كفهرس، والدورات الأكثر رواجًا هذا الشهر. ثم اختر **اعمل تطبيقي**.

![إنشاء تطبيق من Rawaq Academy](/community/starter/teachers-demo.jpg)

## 2. ما في مشروعك

تذكر صفحة النظرة العامة نوع المشروع: أكاديمية بمدرّسين كثيرين، دون موقع إلكتروني. وتحت **أكاديميتك** تجد في القائمة **الدورات** و**الحزم** و**المدرّسون** و**دورات للمراجعة** و**كشوف المدرّسين** والأسئلة والتقييمات و**الطلبات**، أما طلابك فتحت **الطلاب**. ومدرّسو العرض ودوراته إدخالات تجريبية: يزيلها **إزالة كل البيانات التجريبية** بعد أن تضيف إدخالاتك. وإن لم تكن الأكاديميات متعددة المدرّسين ضمن باقتك بعد، فيمكنك أن تُعدّ كل شيء، ويعرض التطبيق مدرّسيه حين تصبح ضمنها.

![النظرة العامة على المشروع](/community/starter/teachers-project.jpg)

## 3. أضف مدرّسيك

افتح **المدرّسون**. يسجّل المدرّسون الدخول إلى التطبيق بأرقامهم، وينشئون دوراتهم فيه ويرسلونها إليك للمراجعة. اختر **إضافة مدرّس**: اسمه، ورقم الهاتف المحمول (أو البريد الإلكتروني) الذي يسجّل به الدخول، ونبذة عنه، والمواد التي يدرّسها (يجد الطلاب المدرّسين من خلالها)، وصورته، و**نصيب المدرّس (%)**، أي نصيبه من مبيعات دوراته بعد القسائم والمبالغ المستردة. ويضع **إظهاره أولًا في التطبيق** المدرّسَ في الأعلى. ولكل مدرّس **تعديل** و**إيقاف** والحذف؛ وتبقى دورات المدرّس المحذوف في التطبيق باسم الأكاديمية.

![صفحة المدرّسين](/community/starter/teachers-teachers.jpg)

## 4. اسمح للناس بالتقدّم للتدريس

تَعُدّ الصفحة أيضًا الطلبات المنتظرة. وتحت **طلبات التدريس**، يتيح **السماح بالتقديم** للناس أن يتقدّموا من التطبيق. اختر **اعتماد** للطلب مع تحديد نصيب المدرّس، أو **رفض** مع ملاحظة يقرؤها في التطبيق.

## 5. راجع دورات مدرّسيك

في التطبيق، يضم تبويب المدرّس نصيبه، وملفه، ودوراته مع مرحلة كلٍّ منها، والأقسام والدروس (رابط فيديو، أو فيديو أو ملف PDF مرفوع، أو نص)، وأسئلة طلابه، وأرباحه. والدورة التي يرسلها تنتظر في **دورات للمراجعة**: افتحها وتحقّق من دروسها، ثم اختر **نشر** أو **إعادة للمدرّس** مع ما يجب تغييره.

## 6. الدورات والحزم

تعمل **الدورات** كما في أي أكاديمية، مع **إضافة دورة** والفئات والحزم والمسارات التعليمية والقسائم. لكل دورة مدرّس، أو الأكاديمية دون مدرّس: يظهر اسم المدرّس عليها في التطبيق، وتُحتسب مبيعاتها في كشف ذلك المدرّس. وتبيع **الحزم** عدة دورات معًا بالسعر الذي تحدده.

![صفحة الدورات في أكاديمية متعددة المدرّسين](/community/starter/teachers-courses.jpg)

## 7. كشوف المدرّسين

تعرض **كشوف المدرّسين**، لهذا الشهر أو الشهر الماضي أو هذا العام أو لتواريخ تختارها، ما بيع من دورات كل مدرّس عبر صفحة الدفع الخاصة بك بعد خصم المبالغ المستردة، مع نصيب المدرّس بحسب نصيبه الحالي ونصيب الأكاديمية. ويعطيك **تنزيل بصيغة CSV** جدول بيانات. لا يدفع Yallapp لمدرّسيك: أنت من يدفع لهم.

## 8. المدفوعات وiPhone

تنبّهك صفحة الدورات إلى أن الدورات المدفوعة لا يمكن شراؤها إلى أن تربط بوابة الدفع الخاصة بك في **التطبيق** › **المدفوعات**. وكما في كل أكاديمية، تقتضي قواعد Apple ألّا يعرض تطبيق iPhone أزرار شراء للدورات المدفوعة خارج App Store؛ ومع **الشراء داخل التطبيق** تُباع الدورات عبر Google Play وApp Store بدلًا من ذلك.

وفي التطبيق، يجد الطلاب المدرّسين ويتابعونهم ويقيّمونهم، ويمكنهم التقدّم للتدريس.

الأدلة: [Yallapp Studio](/docs/yallapp-studio) و[الدورات دون موقع إلكتروني](/docs/courses) و[الأقسام الجاهزة والقوالب وعروض Studio](/docs/studio-templates) و[الدفع بالبطاقة](/docs/card-payments) و[الشراء داخل التطبيق](/docs/in-app-purchases).`,
      tr: `Çok eğitmenli bir akademi, kursları birkaç eğitmenden gelen bir Yallapp Studio projesidir. Eğitmenlerin uygulamada profilleri, kursları ve dersleri için kendi sekmeleri vardır; gönderdikleri bir kurs siz inceledikten sonra yayınlanır. Bu rehber, Studio'nun böyle bir akademi demosu olan **Rawaq Academy** ile başlar.

## 1. Rawaq Academy ile başlayın

Studio'nun demoları arasından Rawaq Academy'yi seçin ve **Bu uygulamayla başla**'yı seçin. **Kendinizin yapın** sayfasında uygulamanıza adını, logosunu ve rengini verin; formun yanındaki telefonu izleyin: "Real teachers. Real skills." yazısıyla kütüphane fotoğrafı, dizin olarak eğitmen kadrosu ve ayın popüler kursları. **Uygulamamı oluştur**'u seçin.

![Rawaq Academy'den uygulama oluşturmak](/community/starter/teachers-demo.jpg)

## 2. Projenizde neler var

Genel bakış projenin türünü söyler: web sitesi olmayan, çok eğitmenli bir akademi. **Akademiniz** altında menüde **Kurslar**, **Paketler**, **Eğitmenler**, **İncelenecek kurslar**, **Eğitmen dökümleri**, Sorular, Değerlendirmeler ve **Siparişler** bulunur; öğrencileriniz **Öğrenciler** altındadır. Demonun eğitmenleri ve kursları örnek kayıtlardır: kendi kayıtlarınız girince **Tüm örnek verileri kaldır** onları kaldırır. Çok eğitmenli akademiler henüz Yallapp paketinizde yoksa her şeyi yine de hazırlayabilirsiniz; pakete dahil olduklarında uygulama eğitmenlerini gösterir.

![Projeye genel bakış](/community/starter/teachers-project.jpg)

## 3. Eğitmenlerinizi ekleyin

**Eğitmenler**'i açın. Eğitmenler uygulamaya numaralarıyla girer, kurslarını orada hazırlar ve incelemeniz için size gönderir. **Eğitmen ekle**'yi seçin: adı, giriş yaptığı cep telefonu numarası (veya e-posta), hakkında birkaç söz, konuları (öğrenciler eğitmenleri bunlarla bulur), fotoğrafı ve kuponlar ile iadelerden sonra kurslarının satışlarındaki payı olan **Eğitmenin payı (%)**. **Uygulamada önce göster** bir eğitmeni en üste koyar. Her eğitmenin **Düzenle**, **Askıya al** ve silme seçenekleri vardır; silinen bir eğitmenin kursları uygulamada akademinin kursu olarak kalır.

![Eğitmenler sayfası](/community/starter/teachers-teachers.jpg)

## 4. Başvurulara izin verin

Sayfa bekleyen başvuruları da sayar. **Eğitmenlik başvuruları** altında **Başvurulara izin ver**, insanların uygulamadan başvurmasını sağlar. Bir başvuruyu eğitmenin payıyla **Onayla** ya da uygulamada okuyacakları bir notla **Reddet**.

## 5. Eğitmenlerinizin kurslarını inceleyin

Uygulamada eğitmen sekmesinde payı, profili, her birinin aşamasıyla kursları, bölümler ve dersler (bir video bağlantısı, yüklenmiş bir video ya da PDF, veya metin), öğrencilerinin soruları ve kazançları bulunur. Gönderdiği bir kurs **İncelenecek kurslar**'da bekler: açın, derslerine bakın, sonra **Yayınla** ya da neyin değişmesi gerektiğini yazarak **Geri gönder**.

## 6. Kurslar ve paketler

**Kurslar** her akademide olduğu gibi çalışır: **Kurs ekle**, kategoriler, paketler, öğrenme yolları ve kuponlar. Her kursun bir eğitmeni vardır ya da eğitmensiz olarak akademinindir: eğitmenin adı uygulamada kursun üzerinde görünür ve satışları o eğitmenin dökümüne sayılır. **Paketler** birkaç kursu sizin belirlediğiniz fiyata birlikte satar.

![Çok eğitmenli bir akademinin Kurslar sayfası](/community/starter/teachers-courses.jpg)

## 7. Eğitmen dökümleri

**Eğitmen dökümleri** bu ay, geçen ay, bu yıl ya da seçtiğiniz tarihler için her eğitmenin kurslarının ödeme sayfanızda iadeler düşülmüş olarak ne sattığını, eğitmenin şu anki payına göre payını ve akademinin payını gösterir. **CSV olarak indir** bunu tablo olarak verir. Eğitmenlerinize Yallapp ödeme yapmaz: ödemeyi siz yaparsınız.

## 8. Ödemeler ve iPhone

Kurslar sayfası, **Uygulama** › **Ödemeler**'de kendi kart ödeme sağlayıcınızı bağlayana kadar ücretli kursların satın alınamayacağı konusunda uyarır. Her akademide olduğu gibi, Apple'ın kuralları gereği iPhone uygulaması App Store dışında ödenen kurslar için satın alma düğmesi göstermez; **Uygulama içi satın alma** ile kurslar bunun yerine Google Play ve App Store üzerinden satılır.

Uygulamada öğrenciler eğitmenleri bulur, takip eder ve puanlar; eğitmenlik için başvurabilirler.

Rehberler: [Yallapp Studio](/docs/yallapp-studio), [Web sitesi olmadan kurslar](/docs/courses), [Hazır bölümler, şablonlar ve Studio'nun demoları](/docs/studio-templates), [Kartla ödemeler](/docs/card-payments) ve [Uygulama içi satın alma](/docs/in-app-purchases).`,
    },
  },
  {
    key: "studio-travel-company",
    section: "general",
    level: "intermediate",
    tags: ["travel", "hotels", "flights", "bookings", "studio"],
    cover: "/community/starter/travel-travel-hotels.jpg",
    title: {
      en: "A travel company's app: hotels, flights and bookings",
      ar: "تطبيق شركة سفر: الفنادق والطيران والحجوزات",
      tr: "Bir seyahat şirketinin uygulaması: oteller, uçuşlar ve rezervasyonlar",
    },
    summary: {
      en: "Start from Safra, add your hotels with their rooms and rates and your flights with their fares and seats, follow bookings, and set how travellers pay.",
      ar: "ابدأ من Safra، وأضف فنادقك بغرفها وأسعارها ورحلاتك الجوية بباقاتها ومقاعدها، وتابع الحجوزات، وحدّد كيف يدفع المسافرون.",
      tr: "Safra ile başlayın, otellerinizi odaları ve fiyat seçenekleriyle, uçuşlarınızı paketleri ve koltuklarıyla ekleyin, rezervasyonları izleyin ve yolcuların nasıl ödeyeceğini belirleyin.",
    },
    body: {
      en: `A travel project is a Yallapp Studio app for a travel company: your hotels, your flights with fixed seats (charters, Umrah, packages), or both, booked as one trip and followed in the app. This tutorial starts from **Safra**, Studio's travel demo.

## 1. Start from Safra

Choose Safra among Studio's demos and select **Start with this app**. Safra has two looks, Cover story (the next trip as a boarding pass) and Bento atlas; choose one, then on **Make it yours** give the app its name, logo and colour. It comes with its pages and tabs and its sample hotels with their rooms and flights. Select **Create my app**.

![Making an app from Safra](/community/starter/travel-demo.jpg)

## 2. Your first steps

In the editor, **Your first steps** asks you to put in your own hotels and flights instead of Safra's samples: **Open my hotels** takes you there. On the home page, the tabs Explore, Trips, Flights and Saved sit over the photo, with your stays and the stay and flight saving under it.

![The editor with a travel home](/community/starter/travel-editor.jpg)

## 3. Add your hotels and rooms

Open **Your travel** › **Hotels**. It lists your hotels in the order the app shows them; with one hotel only, the app opens on its page. Select **Add a hotel**: its name, kind, stars, city, area, address and place on the map, its amenities, the kinds of stay people filter with, check-in and check-out times, taxes and fees, its rules and its photos (the first one is the cover). **Featured on Explore** puts it on the home, turning off **Shown in the app** hides it without deleting it, and the arrows set the order.

On a hotel's page, **Add a room** for each kind of room: its size, beds, how many it sleeps, how many rooms of this kind you have, a night's price, the fewest nights, when it's open, its closed days and other nights' prices. Its **Rates** go from room only to all inclusive, each with its free cancellation, its price on top of the night, and whether it's paid at the hotel.

![The Hotels page](/community/starter/travel-travel-hotels.jpg)

## 4. Add your flights

**Flights** shows the flights **Coming** and **Flown**. Select **Add a flight**: the flight number, the airline or charter, the airports, when it leaves and lands in local time, its stops and the aircraft. **Repeat weekly for (weeks)** adds the same flight for up to 52 weeks at once. Under **Fares**, each flight sells up to three fares, Light, Standard and Flex, with their price, seats, bags and change and refund rules. Turn on **Let people choose their seats** to draw the plane's seat map. **Status, gate and time** keeps a flight up to date, and everyone booked on it is told on their phone. A flight with bookings is never deleted: it stops being sold instead.

![The Flights page](/community/starter/travel-travel-flights.jpg)

## 5. Follow your bookings

**Bookings** lists every stay, flight and trip booked in the app, newest first, with **All**, **Confirmed**, **Waiting for payment**, **Done**, **Cancelled** and **To refund**, and a search by reference, name or phone. A booking not paid yet holds its rooms and seats for 30 minutes, then gives them back. **Mark as paid** confirms a booking whose hold has ended, while its rooms and seats are still free. **Cancel the booking** cancels it for the traveller; refund them through your payment account, then select **Mark as refunded**.

![The Bookings page](/community/starter/travel-travel-bookings.jpg)

## 6. Travel settings

**Travel settings** starts with what your app does, set by Yallapp for your project: hotels and flights, hotels only, or flights only, with the app's tabs. To change it, message us on WhatsApp. Below, choose the currency and how people pay: **Pay now in the app (your payment account)**, into your own account with no commission to Yallapp, and **Pay at the hotel, for a stay alone**. Set **Member price (% off for people signed in)**, **Stay + flight saving (% off the stay)**, the prices of an extra bag and a meal, the airport transfer, the time zone and the contacts the app shows travellers, then select **Save**.

![Travel settings](/community/starter/travel-travel-settings.jpg)

Travel is chosen plan by plan on Studio's plans: you can set everything up first, and the app takes bookings once travel is on your plan. Linking a hotel's own booking system or a live flight provider is coming soon.

Guides: [Travel: hotels and flights](/docs/travel), [Yallapp Studio](/docs/yallapp-studio) and [Ready sections, templates and Studio's demos](/docs/studio-templates).`,
      ar: `مشروع السفر تطبيق من Yallapp Studio لشركة سفر: فنادقك، أو رحلاتك الجوية بمقاعد محددة (طيران عارض، وعمرة، وباقات)، أو كلاهما، تُحجز كرحلة واحدة وتُتابع في التطبيق. يبدأ هذا الدرس من **Safra**، العرض التجريبي للسفر في Studio.

## 1. ابدأ من Safra

اختر Safra من بين عروض Studio التجريبية، ثم اختر **ابدأ بالتطبيق ده**. لـ Safra مظهران: Cover story (الرحلة القادمة على شكل بطاقة صعود إلى الطائرة) وBento atlas؛ اختر أحدهما، ثم اكتب في صفحة **خلّيه بتاعك** اسم التطبيق وأضف شعاره واختر لونه. يأتي التطبيق بصفحاته وتبويباته وفنادقه التجريبية بغرفها ورحلاتها الجوية. ثم اختر **اعمل تطبيقي**.

![إنشاء تطبيق من Safra](/community/starter/travel-demo.jpg)

## 2. خطواتك الأولى

في المحرر، تطلب منك **أول خطواتك** أن تضع فنادقك ورحلاتك بدلًا من عيّنات Safra: ويأخذك **افتح فنادقي** إليها. وفي الصفحة الرئيسية، تظهر تبويبات Explore وTrips وFlights وSaved فوق الصورة، وتحتها أماكن الإقامة وتوفير الإقامة مع الطيران.

![المحرر مع صفحة رئيسية للسفر](/community/starter/travel-editor.jpg)

## 3. أضف فنادقك وغرفها

افتح **رحلاتك** › **الفنادق**. تسرد الصفحة فنادقك بالترتيب الذي يعرضها به التطبيق؛ ومع فندق واحد فقط، يُفتح التطبيق على صفحته. اختر **ضيف فندق**: اسمه، ونوعه، ونجومه، ومدينته، ومنطقته، وعنوانه، ومكانه على الخريطة، ومرافقه، وأنواع الإقامة التي يصفّي بها الناس، ومواعيد الوصول والمغادرة، والضرائب والرسوم، وقواعده، وصوره (الأولى هي الغلاف). يضعه **مميّز في «استكشف»** في الصفحة الرئيسية، ويخفيه إيقاف **ظاهر في التطبيق** دون حذفه، وتحدّد الأسهم ترتيبه.

وفي صفحة الفندق، اختر **ضيف غرفة** لكل نوع من الغرف: مساحتها، وأسرّتها، وعدد من تتسع لهم، وعدد الغرف من هذا النوع لديك، وسعر الليلة، وأقل عدد من الليالي، ومتى تكون متاحة، وأيامها المغلقة، وأسعار الليالي الأخرى. وتمتد **الأسعار** من الغرفة فقط إلى الشامل كليًا، ولكلٍّ منها إلغاؤها المجاني، وسعرها فوق سعر الليلة، وهل تُدفع في الفندق.

![صفحة الفنادق](/community/starter/travel-travel-hotels.jpg)

## 4. أضف رحلاتك الجوية

تعرض صفحة **الطيران** الرحلات في تبويبَي **الجاية** و**اللي طارت**. اختر **ضيف رحلة**: رقم الرحلة، وشركة الطيران أو الرحلة العارضة، والمطارين، وموعد الإقلاع والهبوط بالتوقيت المحلي، والتوقفات، والطائرة. ويضيف **كرّرها كل أسبوع لمدة (أسابيع)** الرحلة نفسها حتى 52 أسبوعًا دفعة واحدة. وفي **الباقات** تبيع كل رحلة حتى ثلاث باقات، Light وStandard وFlex، بسعرها ومقاعدها وحقائبها وقواعد التعديل والاسترداد. وفعّل **خلّي الناس تختار كراسيها** لترسم خريطة مقاعد الطائرة. ويُبقي **الحالة والبوابة والميعاد** الرحلة محدّثة، فيصل إشعار إلى هاتف كل من حجز عليها. والرحلة التي عليها حجوزات لا تُحذف أبدًا: يتوقف بيعها بدلًا من ذلك.

![صفحة الطيران](/community/starter/travel-travel-flights.jpg)

## 5. تابع حجوزاتك

تسرد **الحجوزات** كل إقامة ورحلة جوية ورحلة كاملة حُجزت في التطبيق، الأحدث أولًا، مع **الكل** و**متأكدة** و**مستنية الدفع** و**خلصت** و**اتلغت** و**محتاجة استرداد**، وبحث بالمرجع أو الاسم أو الهاتف. والحجز الذي لم يُدفع بعد يحتفظ بغرفه ومقاعده 30 دقيقة، ثم يعيدها. ويؤكد **علّم إنه اتدفع** حجزًا انتهت مدة احتجازه، ما دامت غرفه ومقاعده متاحة. ويلغي **الغي الحجز** الحجز نيابةً عن المسافر؛ ردّ إليه المبلغ عبر حساب الدفع الخاص بك، ثم اختر **علّم إن الفلوس رجعت**.

![صفحة الحجوزات](/community/starter/travel-travel-bookings.jpg)

## 6. إعدادات السفر

تبدأ **إعدادات السفر** بما يفعله تطبيقك، كما ضبطته Yallapp لمشروعك: فنادق وطيران، أو فنادق فقط، أو طيران فقط، مع تبويبات التطبيق. ولتغيير ذلك، راسلنا عبر WhatsApp. وتحت ذلك، اختر العملة وطريقة الدفع: **ادفع دلوقتي في التطبيق (حساب الدفع بتاعك)**، إلى حسابك دون عمولة لـ Yallapp، و**الدفع في الفندق، للإقامة لوحدها**. وحدّد **سعر الأعضاء (% خصم للمسجّلين)** و**توفير الإقامة + الطيران (% من الإقامة)**، وسعر الحقيبة الإضافية والوجبة، والنقل من المطار، والمنطقة الزمنية، وبيانات التواصل التي يعرضها التطبيق للمسافرين، ثم اختر **احفظ**.

![إعدادات السفر](/community/starter/travel-travel-settings.jpg)

يُختار السفر باقةً باقة ضمن باقات Studio: يمكنك أن تُعدّ كل شيء أولًا، ويستقبل التطبيق الحجوزات بمجرد أن يصبح السفر ضمن باقتك. أما ربط نظام الحجز الخاص بالفندق أو مزوّد رحلات جوية مباشر فقريب.

الأدلة: [السفر: الفنادق والطيران](/docs/travel) و[Yallapp Studio](/docs/yallapp-studio) و[الأقسام الجاهزة والقوالب وعروض Studio](/docs/studio-templates).`,
      tr: `Seyahat projesi, bir seyahat şirketi için yapılmış bir Yallapp Studio uygulamasıdır: otelleriniz, sabit koltuklu uçuşlarınız (charter, Umre, paketler) ya da ikisi birden; tek bir seyahat olarak rezerve edilir ve uygulamada izlenir. Bu rehber, Studio'nun seyahat demosu **Safra** ile başlar.

## 1. Safra ile başlayın

Studio'nun demoları arasından Safra'yı seçin ve **Bu uygulamayla başla**'yı seçin. Safra'nın iki görünümü vardır: Cover story (bir sonraki seyahat biniş kartı olarak) ve Bento atlas; birini seçin, ardından **Kendinizin yapın** sayfasında uygulamaya adını, logosunu ve rengini verin. Uygulama sayfaları, sekmeleri ve odaları ile uçuşlarıyla örnek otelleriyle gelir. **Uygulamamı oluştur**'u seçin.

![Safra'dan uygulama oluşturmak](/community/starter/travel-demo.jpg)

## 2. İlk adımlarınız

Düzenleyicide **İlk adımlarınız**, Safra'nın örnekleri yerine kendi otellerinizi ve uçuşlarınızı koymanızı ister: **Otellerimi aç** sizi oraya götürür. Ana sayfada Explore, Trips, Flights ve Saved sekmeleri fotoğrafın üzerindedir; altında konaklamalarınız ve konaklama ile uçuş indirimi yer alır.

![Seyahat ana sayfasıyla düzenleyici](/community/starter/travel-editor.jpg)

## 3. Otellerinizi ve odalarını ekleyin

**Seyahatiniz** › **Oteller**'i açın. Sayfa otellerinizi uygulamanın gösterdiği sırayla listeler; tek bir otel varsa uygulama onun sayfasında açılır. **Otel ekle**'yi seçin: adı, türü, yıldızları, şehri, bölgesi, adresi ve haritadaki yeri, olanakları, insanların filtrelediği konaklama türleri, giriş ve çıkış saatleri, vergi ve ücretler, kuralları ve fotoğrafları (ilki kapaktır). **Keşfet'te öne çıkan** oteli ana sayfaya koyar, **Uygulamada gösterilir** kapatılırsa otel silinmeden gizlenir, oklar da sırayı belirler.

Bir otelin sayfasında her oda türü için **Oda ekle**'yi seçin: büyüklüğü, yatakları, kaç kişilik olduğu, bu türden kaç odanız olduğu, gecelik fiyatı, en az gece sayısı, ne zaman açık olduğu, kapalı günleri ve diğer gecelerin fiyatları. **Fiyat seçenekleri** yalnız odadan her şey dahile kadar uzanır; her birinin ücretsiz iptali, gecenin üzerine fiyatı ve otelde ödenip ödenmediği vardır.

![Oteller sayfası](/community/starter/travel-travel-hotels.jpg)

## 4. Uçuşlarınızı ekleyin

**Uçuşlar** sayfası **Yaklaşan** ve **Uçulan** uçuşları gösterir. **Uçuş ekle**'yi seçin: uçuş numarası, havayolu veya charter, havalimanları, yerel saatle kalkış ve iniş zamanı, aktarmalar ve uçak. **Haftalık tekrar (hafta)** aynı uçuşu tek seferde 52 haftaya kadar ekler. **Paketler** altında her uçuş en fazla üç paket satar: Light, Standard ve Flex; fiyatları, koltukları, bagajları, değişiklik ve iade kurallarıyla. Uçağın koltuk haritasını çizmek için **İnsanlar koltuklarını seçebilsin**'i açın. **Durum, kapı ve saat** bir uçuşu güncel tutar ve o uçuşta rezervasyonu olan herkese telefonundan haber verilir. Rezervasyonu olan bir uçuş asla silinmez: onun yerine satıştan kalkar.

![Uçuşlar sayfası](/community/starter/travel-travel-flights.jpg)

## 5. Rezervasyonlarınızı izleyin

**Rezervasyonlar** uygulamada yapılan her konaklamayı, uçuşu ve seyahati en yeniden başlayarak listeler: **Tümü**, **Onaylı**, **Ödeme bekliyor**, **Tamamlandı**, **İptal** ve **İade edilecek**, ayrıca referans, ad veya telefonla arama. Henüz ödenmemiş bir rezervasyon odalarını ve koltuklarını 30 dakika tutar, sonra geri verir. **Ödendi olarak işaretle**, tutma süresi bitmiş bir rezervasyonu, odaları ve koltukları hâlâ boştaysa onaylar. **Rezervasyonu iptal et** rezervasyonu yolcu adına iptal eder; parayı ödeme hesabınız üzerinden iade edin, ardından **İade edildi olarak işaretle**'yi seçin.

![Rezervasyonlar sayfası](/community/starter/travel-travel-bookings.jpg)

## 6. Seyahat ayarları

**Seyahat ayarları**, Yallapp'ın projeniz için ayarladığı şekliyle uygulamanızın ne yaptığıyla başlar: oteller ve uçuşlar, yalnız oteller ya da yalnız uçuşlar, uygulamanın sekmeleriyle birlikte. Bunu değiştirmek için bize WhatsApp'tan yazın. Altında para birimini ve ödeme yollarını seçin: Yallapp'a komisyon olmadan kendi hesabınıza **Uygulamada şimdi öde (ödeme hesabınız)** ve **Yalnızca konaklamada otelde öde**. **Üye fiyatı (giriş yapanlara % indirim)**, **Konaklama + uçuş indirimi (konaklamadan %)**, ek bagaj ve yemek fiyatları, havalimanı transferi, saat dilimi ve uygulamanın yolculara gösterdiği iletişim bilgilerini girin, sonra **Kaydet**'i seçin.

![Seyahat ayarları](/community/starter/travel-travel-settings.jpg)

Seyahat, Studio'nun paketlerinde paketten pakete değişir: her şeyi önceden hazırlayabilirsiniz, seyahat paketinize dahil olduğunda uygulama rezervasyon almaya başlar. Bir otelin kendi rezervasyon sistemini ya da canlı bir uçuş sağlayıcısını bağlamak yakında geliyor.

Rehberler: [Seyahat: oteller ve uçuşlar](/docs/travel), [Yallapp Studio](/docs/yallapp-studio) ve [Hazır bölümler, şablonlar ve Studio'nun demoları](/docs/studio-templates).`,
    },
  },
  {
    key: "studio-flower-shop",
    section: "stores",
    level: "intermediate",
    tags: ["flowers", "gifts", "delivery", "flash-sales", "studio"],
    cover: "/community/starter/flowers-selling.jpg",
    title: {
      en: "A flower shop app: gift checkout, delivery days, card messages and flash sales",
      ar: "تطبيق متجر ورد: إتمام طلب الهدايا وأيام التوصيل ورسائل البطاقات والعروض الخاطفة",
      tr: "Bir çiçekçi uygulaması: hediye ödemesi, teslimat günleri, kart mesajları ve flaş indirimler",
    },
    summary: {
      en: "Start from Leqaa, Studio's flower shop, and set the gift checkout, delivery days and times, where you deliver, card messages by occasion and flash sales on Delivery & offers.",
      ar: "ابدأ من Leqaa، متجر الورد في Studio، واضبط من صفحة التوصيل والعروض إتمام طلب الهدايا، وأيام التوصيل ومواعيده، وأماكن التوصيل، ورسائل البطاقات حسب المناسبة، والعروض الخاطفة.",
      tr: "Studio'nun çiçekçisi Leqaa ile başlayın; Teslimat ve fırsatlar sayfasında hediye ödemesini, teslimat günlerini ve saatlerini, teslimat yerlerini, vesileye göre kart mesajlarını ve flaş indirimleri ayarlayın.",
    },
    body: {
      en: `**Leqaa** is Studio's flower shop demo. Its shop runs on real settings: the gift checkout, same-day delivery until a cut-off, delivery times, card messages by occasion and a flash sale. All of them are on the **Delivery & offers** page, which every store app has, so this works for any gift shop.

## 1. Start from Leqaa

Choose Leqaa among Studio's demos and select **Start with this app**. Its two looks are Rose hour and Botanical press. On **Make it yours**, give your shop its name, logo and colour; the page lists what comes with it, including its products with photos. Select **Create my app**.

![Making an app from Leqaa](/community/starter/flowers-demo.jpg)

## 2. Your home page and products

The editor opens on the home page, with the occasions as stories and the flash sale under them. **Your first steps** asks you to put in your own products: **Open my products** takes you to **Your shop** › **Products**, where Leqaa's bouquets are sample entries. **Add product** adds yours.

![The editor with Leqaa's home](/community/starter/flowers-editor.jpg)

A gift add-on, like chocolates or a vase, is sold only with another product. On its page, turn on **Sell only as an add-on (gift extra)** and choose what it's offered with: the app shows it as "Add a little more" on a product's page and in the cart.

![The Products page](/community/starter/flowers-catalog.jpg)

## 3. The checkout

Open **Delivery & offers**. Its tiles show your flash sales, card messages, checkout and delivery days, and its tabs hold each part. Under the checkout, choose **Standard checkout** (the cart, the delivery day if you turn it on, and the payment) or **Gift checkout**: the sender's name, phone and email, the recipient's name, phone and address, the delivery day and time (both required) and the card. A look with the gift checkout, like Leqaa's, turns it on, and the page says so.

![Delivery & offers](/community/starter/flowers-selling.jpg)

## 4. Delivery days and times

Under **Delivery times**, turn on **Customers choose the delivery day**. Set **Same-day delivery** with **Orders for today until** a time like 14:00, **Next-day delivery**, **Days ahead** (up to 60), **Days you don't deliver** and your **Time zone**. Add up to 8 delivery times, each with how many orders it takes and an extra fee, both optional, then select **Save delivery times**. The app shows only what can still be chosen, and Yallapp checks the day and time again when the order is placed.

## 5. Where you deliver and what it costs

Under **Areas and fees**, choose up to four countries and their cities, then the shipping price: **One price everywhere**, **A price per city**, or **By distance**, a base fee and a price per km from your shop to the place the customer pins on a map. Select **Save where you deliver**.

## 6. Card messages by occasion

**Card messages** fills, the first time you open it, with a starting set in English, Arabic and Turkish: two or three messages for each of 11 occasions. They're yours: **Add an occasion**, **Add a message**, edit, hide or reorder them. Under **Gifts and cards**, set the **Longest message (characters)**, up to 6 **Beginnings to tap**, the recipient's name and phone, and sending anonymously.

## 7. Flash sales

Select **Add a flash sale**: its name in the app, its **Products** or **Or a whole category**, **A share off (%)** or a sale price, when it **Starts** and **Ends**, and the **Units on sale** (empty for as many as sell). Each sale shows as **On now**, starting, **Ended** or **Sold out**. In the app, a product on sale shows its price before struck through and a countdown, and the checkout charges the flash price while units are left.

## 8. Before the first order

Until a way to pay is on, the page warns that customers can't order yet: turn on cash or another way of your own, or connect a card payment, on **Payments**. Then each order on **Orders** shows its delivery day and time, the fee, the sender, the recipient and the card.

![The Orders page](/community/starter/flowers-orders.jpg)

On WordPress with WooCommerce, the delivery days, the gift checkout and the flash sale are set in the Yallapp plugin's settings instead.

Guides: [Delivery days, gifts and flash sales](/docs/delivery-and-offers), [Products, orders and shipping](/docs/store-orders), [Yallapp Studio](/docs/yallapp-studio) and [Card payments](/docs/card-payments).`,
      ar: `**Leqaa** هو العرض التجريبي لمتجر الورد في Studio. ويعمل متجره بإعدادات حقيقية: إتمام طلب الهدايا، والتوصيل في اليوم نفسه حتى ساعة محددة، ومواعيد التوصيل، ورسائل البطاقات حسب المناسبة، وعرض خاطف. وكلها في صفحة **التوصيل والعروض** الموجودة في كل تطبيق متجر، لذا يصلح هذا الدرس لأي متجر هدايا.

## 1. ابدأ من Leqaa

اختر Leqaa من بين عروض Studio التجريبية، ثم اختر **ابدأ بالتطبيق ده**. مظهراه هما Rose hour وBotanical press. في صفحة **خلّيه بتاعك**، اكتب اسم متجرك وأضف شعارك واختر لونك؛ وتسرد الصفحة ما يأتي معه، ومن ذلك منتجاته بصورها. ثم اختر **اعمل تطبيقي**.

![إنشاء تطبيق من Leqaa](/community/starter/flowers-demo.jpg)

## 2. صفحتك الرئيسية ومنتجاتك

يُفتح المحرر على الصفحة الرئيسية، وفيها المناسبات على شكل قصص وتحتها العرض الخاطف. وتطلب منك **أول خطواتك** أن تضع منتجاتك: يأخذك **افتح منتجاتي** إلى **متجرك** › **المنتجات**، حيث باقات Leqaa إدخالات تجريبية. ويضيف **إضافة منتج** منتجاتك.

![المحرر مع الصفحة الرئيسية لـ Leqaa](/community/starter/flowers-editor.jpg)

إضافة الهدية، كالشوكولاتة أو المزهرية، لا تُباع إلا مع منتج آخر. في صفحتها، فعّل **يتباع بس كإضافة (هدية زيادة)** واختر ما تُعرض معه: فيعرضها التطبيق تحت عنوان "Add a little more" في صفحة المنتج وفي السلة.

![صفحة المنتجات](/community/starter/flowers-catalog.jpg)

## 3. إتمام الطلب

افتح **التوصيل والعروض**. تعرض مربعاتها عروضك الخاطفة ورسائل البطاقات وطريقة إتمام الطلب وأيام التوصيل، وفي تبويباتها كل جزء على حدة. وفي قسم إتمام الطلب، اختر **إتمام طلب عادي** (السلة، ويوم التوصيل إن فعّلته، والدفع) أو **إتمام طلب الهدايا**: اسم المُرسل وهاتفه وبريده، واسم المستلم وهاتفه وعنوانه، ويوم التوصيل وموعده (وكلاهما مطلوب)، والبطاقة. والمظهر الذي يتضمن إتمام طلب الهدايا، كمظهر Leqaa، يفعّله، وتذكر الصفحة ذلك.

![التوصيل والعروض](/community/starter/flowers-selling.jpg)

## 4. أيام التوصيل ومواعيده

في **مواعيد التوصيل**، فعّل **العملاء يختاروا يوم التوصيل**. واضبط **توصيل في نفس اليوم** مع **طلبات النهارده لحد الساعة** على ساعة مثل 14:00، و**توصيل تاني يوم**، و**الأيام اللي قدّام** (حتى 60)، و**أيام مابتوصّلش فيها**، و**المنطقة الزمنية**. وأضف حتى 8 مواعيد توصيل، لكلٍّ منها عدد الطلبات التي يستوعبها ورسم إضافي، وكلاهما اختياري، ثم اختر **احفظ مواعيد التوصيل**. ولا يعرض التطبيق إلا ما يمكن اختياره بعد، ويتحقق Yallapp من اليوم والموعد مرة أخرى عند تقديم الطلب.

## 5. أماكن التوصيل وتكلفته

في **المناطق والرسوم**، اختر حتى أربع دول ومدنها، ثم سعر الشحن: **سعر واحد لكل مكان**، أو **سعر لكل مدينة**، أو **حسب المسافة**، أي رسم أساسي وسعر لكل كيلومتر من متجرك إلى المكان الذي يحدده العميل على الخريطة. ثم اختر **احفظ أماكن التوصيل**.

## 6. رسائل البطاقات حسب المناسبة

تمتلئ **رسايل الكروت** عند فتحها أول مرة بمجموعة أولية بالإنجليزية والعربية والتركية: رسالتان أو ثلاث لكل مناسبة من 11 مناسبة. وهي ملكك: اختر **ضيف مناسبة** و**ضيف رسالة**، وعدّلها أو أخفِها أو غيّر ترتيبها. وفي **الهدايا والكروت**، حدّد **أطول رسالة (عدد الحروف)**، وحتى 6 من **بدايات يدوسوا عليها**، واسم المستلم وهاتفه، وإمكانية الإرسال دون ذكر الاسم.

## 7. العروض الخاطفة

اختر **ضيف عرض فلاش**: اسمه في التطبيق، و**المنتجات** أو **أو قسم كامل**، و**نسبة خصم (%)** أو سعر للتخفيض، وموعد **بيبدأ** و**بيخلص**، و**القطع اللي في العرض** (فارغة لبيع ما يُطلب). ويظهر كل عرض بحالة **شغّال دلوقتي** أو موعد بدئه أو **خلص** أو **خلصت الكمية**. وفي التطبيق، يظهر المنتج المعروض بسعره السابق مشطوبًا مع عدّاد تنازلي، ويحتسب إتمام الطلب سعر العرض ما دامت القطع متوفرة.

## 8. قبل الطلب الأول

إلى أن تُفعَّل طريقة للدفع، تنبّهك الصفحة إلى أن العملاء لا يستطيعون الطلب بعد: فعّل الدفع النقدي أو طريقة خاصة بك، أو اربط الدفع بالبطاقة، في **المدفوعات**. وبعد ذلك يعرض كل طلب في **الطلبات** يوم التوصيل وموعده، والرسم، والمُرسل، والمستلم، والبطاقة.

![صفحة الطلبات](/community/starter/flowers-orders.jpg)

ومع WordPress وWooCommerce، تُضبط أيام التوصيل وإتمام طلب الهدايا والعرض الخاطف في إعدادات إضافة Yallapp بدلًا من ذلك.

الأدلة: [أيام التوصيل والهدايا والعروض الخاطفة](/docs/delivery-and-offers) و[المنتجات والطلبات والشحن](/docs/store-orders) و[Yallapp Studio](/docs/yallapp-studio) و[الدفع بالبطاقة](/docs/card-payments).`,
      tr: `**Leqaa**, Studio'nun çiçekçi demosudur. Mağazası gerçek ayarlarla çalışır: hediye ödemesi, belli bir saate kadar aynı gün teslimat, teslimat saatleri, vesileye göre kart mesajları ve bir flaş indirim. Hepsi her mağaza uygulamasında bulunan **Teslimat ve fırsatlar** sayfasındadır; bu yüzden bu rehber her hediye mağazası için geçerlidir.

## 1. Leqaa ile başlayın

Studio'nun demoları arasından Leqaa'yı seçin ve **Bu uygulamayla başla**'yı seçin. İki görünümü Rose hour ve Botanical press'tir. **Kendinizin yapın** sayfasında mağazanıza adını, logosunu ve rengini verin; sayfa fotoğraflı ürünleri de dahil uygulamayla gelenleri listeler. **Uygulamamı oluştur**'u seçin.

![Leqaa'dan uygulama oluşturmak](/community/starter/flowers-demo.jpg)

## 2. Ana sayfanız ve ürünleriniz

Düzenleyici ana sayfada açılır: vesileler hikâye olarak, altlarında da flaş indirim. **İlk adımlarınız** kendi ürünlerinizi koymanızı ister: **Ürünlerimi aç** sizi **Mağazanız** › **Ürünler**'e götürür; Leqaa'nın buketleri orada örnek kayıtlardır. **Ürün ekle** sizinkileri ekler.

![Leqaa'nın ana sayfasıyla düzenleyici](/community/starter/flowers-editor.jpg)

Çikolata veya vazo gibi bir hediye eki yalnızca başka bir ürünle satılır. Sayfasında **Yalnızca ek ürün olarak sat (hediye eki)**'ni açın ve neyle sunulacağını seçin: uygulama onu bir ürünün sayfasında ve sepette "Add a little more" olarak gösterir.

![Ürünler sayfası](/community/starter/flowers-catalog.jpg)

## 3. Ödeme adımı

**Teslimat ve fırsatlar**'ı açın. Kutucukları flaş indirimlerinizi, kart mesajlarınızı, ödeme adımını ve teslimat günlerini gösterir; sekmeleri her bölümü ayrı tutar. Ödeme adımında **Standart ödeme** (sepet, açarsanız teslimat günü ve ödeme) ya da **Hediye ödemesi**'ni seçin: gönderenin adı, telefonu ve e-postası, alıcının adı, telefonu ve adresi, teslimat günü ve saati (ikisi de zorunlu) ve kart. Leqaa'nınki gibi hediye ödemesi olan bir görünüm onu açar ve sayfa bunu belirtir.

![Teslimat ve fırsatlar](/community/starter/flowers-selling.jpg)

## 4. Teslimat günleri ve saatleri

**Teslimat zamanları** altında **Müşteriler teslimat gününü seçer**'i açın. **Bugünün siparişleri şu saate kadar** ile 14:00 gibi bir saatle **Aynı gün teslimat**'ı, **Ertesi gün teslimat**'ı, **İleri günler**'i (en fazla 60), **Teslimat yapmadığınız günler**'i ve **Saat dilimi**'ni ayarlayın. Her biri kaç sipariş aldığı ve ek ücretiyle, ikisi de isteğe bağlı, en fazla 8 teslimat saati ekleyin, sonra **Teslimat saatlerini kaydet**'i seçin. Uygulama yalnızca hâlâ seçilebilenleri gösterir; Yallapp günü ve saati sipariş verilirken yeniden kontrol eder.

## 5. Nereye teslim ettiğiniz ve ücreti

**Bölgeler ve ücretler** altında en fazla dört ülke ve şehirlerini seçin, sonra kargo fiyatını: **Her yere tek fiyat**, **Şehre göre fiyat** ya da **Mesafeye göre**, yani bir taban ücret ve mağazanızdan müşterinin haritada işaretlediği yere kilometre başına fiyat. **Teslimat yerlerini kaydet**'i seçin.

## 6. Vesileye göre kart mesajları

**Kart mesajları** ilk açtığınızda İngilizce, Arapça ve Türkçe bir başlangıç setiyle dolar: 11 vesilenin her biri için iki ya da üç mesaj. Artık sizindir: **Vesile ekle**, **Mesaj ekle**, düzenleyin, gizleyin ya da sıralarını değiştirin. **Hediyeler ve kartlar** altında **En uzun mesaj (karakter)**'ı, en fazla 6 **Dokunulacak başlangıçlar**'ı, alıcının adı ve telefonunu ve isimsiz göndermeyi ayarlayın.

## 7. Flaş indirimler

**Flaş indirim ekle**'yi seçin: uygulamadaki adı, **Ürünler** ya da **Ya da tüm bir kategori**, **Yüzde indirim (%)** ya da bir indirimli fiyat, **Başlangıç** ve **Bitiş** zamanı ve **İndirimdeki adet** (satıldığı kadar için boş). Her indirim **Şu an açık**, başlama tarihiyle, **Bitti** ya da **Tükendi** olarak görünür. Uygulamada indirimdeki ürün eski fiyatı üstü çizili ve geri sayımla görünür; ödeme adımı adet kaldıkça flaş fiyatı alır.

## 8. İlk siparişten önce

Bir ödeme yolu açılana kadar sayfa müşterilerin henüz sipariş veremeyeceği konusunda uyarır: **Ödemeler**'de nakit ya da kendi yönteminizi açın veya kartla ödeme bağlayın. Sonra **Siparişler**'deki her sipariş teslimat gününü ve saatini, ücreti, göndereni, alıcıyı ve kartı gösterir.

![Siparişler sayfası](/community/starter/flowers-orders.jpg)

WooCommerce ile WordPress'te teslimat günleri, hediye ödemesi ve flaş indirim bunun yerine Yallapp eklentisinin ayarlarında yapılır.

Rehberler: [Teslimat günleri, hediyeler ve flaş indirimler](/docs/delivery-and-offers), [Ürünler, siparişler ve kargo](/docs/store-orders), [Yallapp Studio](/docs/yallapp-studio) ve [Kartla ödemeler](/docs/card-payments).`,
    },
  },
  {
    key: "studio-shop-types",
    section: "stores",
    level: "beginner",
    tags: ["shop-types", "stores", "studio", "templates"],
    cover: "/community/starter/clothes-demo.jpg",
    title: {
      en: "Choose your shop type in Yallapp Studio and make it yours",
      ar: "اختر نوع متجرك في Yallapp Studio واجعله لك",
      tr: "Yallapp Studio'da mağaza türünüzü seçin ve kendinize uyarlayın",
    },
    summary: {
      en: "Clothes, kids' clothes, cosmetics, furniture, home decor, crochet, toys, electronics, mobiles or computers: pick the shop made for your business, accept its notice, and set its own parts.",
      ar: "ملابس، أو ملابس أطفال، أو مستحضرات تجميل، أو أثاث، أو ديكور، أو كروشيه، أو ألعاب، أو إلكترونيات، أو هواتف، أو حواسيب: اختر المتجر المصنوع لنشاطك، ووافق على تنبيهه، واضبط أجزاءه الخاصة.",
      tr: "Giyim, çocuk giyim, kozmetik, mobilya, ev dekorasyonu, tığ işi, oyuncak, elektronik, telefon ya da bilgisayar: işinize göre yapılmış mağazayı seçin, uyarısını kabul edin ve ona özel bölümleri ayarlayın.",
    },
    body: {
      en: `Yallapp Studio has premium shops made for one kind of business, each with its own demo and looks. They're all store apps, so products, orders, **Delivery & offers** and payments work the same in each; what changes is the design, the sample products and a few parts made for that kind of shop. This tutorial uses **Lujain**, the clothes demo, and the others work the same way.

## 1. Find your type

On the start page for Studio, or in Studio's **New project**, **Shops by type** lists the types section by section:

- **Fashion**: Clothes (Lujain) and Kids' clothes (Toota).
- **Beauty & care**: Cosmetics (Velours).
- **Home & living**: Furniture (Rukn), Home decor (Sakan) and Crochet & handmade (Ghurza).
- **Kids & toys**: Kids' clothes and Toys (Toot).
- **Shopping & stores**: Electronics (Madar), Mobiles (Nova) and Computers & gaming (Nawah), beside Studio's flower shop and multi-vendor app.

## 2. Pick a look and make it yours

Open your type's demo to see its pages and looks, select **Try it live** to use it, choose a look with **Choose this look**, then **Start with this app**. On **Make it yours**, give your shop its name, logo and colour. The page shows the look you chose (here, Lujain's RUNWAY, the lookbook) and what comes with your app, like the demo's products with photos. Select **Create my app**.

![Making a shop from Lujain](/community/starter/clothes-demo.jpg)

## 3. Read the notice once

The first time you open the project, a notice says **Before you start: your shop is yours**: Yallapp makes the app; you run the shop and are fully responsible for your app and what it sells. Each type has its own words: products, prices, returns and your country's laws for every shop; registered, genuine products with correct ingredients and expiry dates for cosmetics; child-safety standards and age warnings for kids' clothes and toys; warranty and returns as consumer-protection law asks for furniture and electronics. Select **I read it and agree**; it isn't shown again.

![The shop's notice](/community/starter/clothes-project.jpg)

## 4. Change the home page

In the editor, **Your first steps** asks you to put in your own products instead of the demo's samples (**Open my products**), and your photos on the home page. Tap anything in the phone to change it, and select **Publish** when it's ready.

![The editor with Lujain's home](/community/starter/clothes-editor.jpg)

## 5. Set your type's own parts

Under **Your shop** › **Products**, the demo's products are sample entries until you change or remove them. Categories can sit **Inside** a main one, and the category menu shows each main category with its sub-categories. Then each type has its own:

- Clothes: in **Delivery & offers** › **Clothes**, a **Size chart** (rows of cells separated by |, in cm or inches) and **Complete the look**, for the products you keep in Yallapp.
- Cosmetics, kids' clothes and toys: a product's **More about it** holds its facts, ingredients or materials, how to use it, safety, badges, expiry and the ages it's for.
- Furniture, decor and crochet: a product's size in cm and the days it takes to make, and custom-order requests under **Custom orders**.
- Electronics, mobiles and computers: a product's **Specifications**, and in **Delivery & offers** › **Electronics**, **Matching accessories**, **Trade-in** and **Build your PC**.

Furniture, electronics, mobiles and computers show "Installments coming soon" under a product's price: it is a tag only, never a way to pay.

![Delivery & offers with the type's tabs](/community/starter/clothes-selling.jpg)

## 6. Get ready to sell

Every type sells like any store: set your delivery days and offers on **Delivery & offers**, connect a way to pay on **Payments**, and remove the demo's samples before you publish.

Guides: [Ready sections, templates and Studio's demos](/docs/studio-templates), [Yallapp Studio](/docs/yallapp-studio), [Products, orders and shipping](/docs/store-orders) and [Delivery days, gifts and flash sales](/docs/delivery-and-offers).`,
      ar: `في Yallapp Studio متاجر مميّزة مصنوعة لنوع واحد من الأنشطة، لكلٍّ منها عرضه التجريبي ومظاهره. وكلها تطبيقات متاجر، فالمنتجات والطلبات و**التوصيل والعروض** والمدفوعات تعمل في كلٍّ منها بالطريقة نفسها؛ أما ما يتغيّر فهو التصميم والمنتجات التجريبية وبعض الأجزاء المصنوعة لذلك النوع من المتاجر. يستخدم هذا الدرس **Lujain**، العرض التجريبي للملابس، وتعمل البقية بالطريقة نفسها.

## 1. اعثر على نوع متجرك

في صفحة البداية الخاصة بـ Studio، أو في **مشروع جديد** داخل Studio، تسرد **متاجر حسب النوع** الأنواع قسمًا قسمًا:

- **الموضة**: ملابس (Lujain) وملابس أطفال (Toota).
- **الجمال والعناية**: مستحضرات تجميل (Velours).
- **البيت والمعيشة**: أثاث (Rukn) وديكور البيت (Sakan) وكروشيه وشغل يدوي (Ghurza).
- **الأطفال والألعاب**: ملابس أطفال وألعاب (Toot).
- **التسوّق والمتاجر**: إلكترونيات (Madar) وموبايلات (Nova) وكمبيوتر وجيمنج (Nawah)، إلى جانب متجر الورد والتطبيق متعدد المتاجر في Studio.

## 2. اختر مظهرًا واجعله لك

افتح العرض التجريبي لنوعك لترى صفحاته ومظاهره، واختر **جرّبه لايف** لتستخدمه، واختر مظهرًا عبر **اختار الشكل ده**، ثم **ابدأ بالتطبيق ده**. في صفحة **خلّيه بتاعك**، اكتب اسم متجرك وأضف شعارك واختر لونك. تعرض الصفحة المظهر الذي اخترته (هنا مظهر RUNWAY من Lujain، على هيئة كتالوج أزياء) وما يأتي مع تطبيقك، كمنتجات العرض بصورها. ثم اختر **اعمل تطبيقي**.

![إنشاء متجر من Lujain](/community/starter/clothes-demo.jpg)

## 3. اقرأ التنبيه مرة واحدة

عند فتح المشروع أول مرة، يظهر تنبيه بعنوان **قبل ما تبدأ: المتجر متجرك**: يصنع Yallapp التطبيق، وأنت تدير المتجر وتتحمّل المسؤولية كاملة عن تطبيقك وما يبيعه. ولكل نوع كلماته: المنتجات والأسعار والإرجاع وقوانين بلدك لكل متجر؛ ومنتجات مسجّلة وأصلية بمكوّنات وتواريخ صلاحية صحيحة لمستحضرات التجميل؛ ومعايير سلامة الأطفال وتحذيرات العمر لملابس الأطفال والألعاب؛ والضمان والإرجاع كما يقتضي قانون حماية المستهلك للأثاث والإلكترونيات. اختر **قرأت وموافق**؛ ولن يظهر مرة أخرى.

![تنبيه المتجر](/community/starter/clothes-project.jpg)

## 4. غيّر الصفحة الرئيسية

في المحرر، تطلب منك **أول خطواتك** أن تضع منتجاتك بدلًا من عيّنات العرض (**افتح منتجاتي**)، وصورك في الصفحة الرئيسية. المس أي جزء في الهاتف لتغييره، واختر **نشر** حين تجهز الصفحة.

![المحرر مع الصفحة الرئيسية لـ Lujain](/community/starter/clothes-editor.jpg)

## 5. اضبط الأجزاء الخاصة بنوعك

في **متجرك** › **المنتجات**، تبقى منتجات العرض إدخالات تجريبية إلى أن تغيّرها أو تزيلها. ويمكن أن تقع الأقسام **جوه** قسم رئيسي، وتعرض قائمة الأقسام كل قسم رئيسي مع أقسامه الفرعية. ثم لكل نوع أجزاؤه:

- الملابس: في **التوصيل والعروض** › **الملابس**، **جدول المقاسات** (صفوف من خانات يفصل بينها |، بالسنتيمتر أو البوصة) و**كمّل الإطلالة**، للمنتجات التي تحفظها في Yallapp.
- مستحضرات التجميل وملابس الأطفال والألعاب: في **تفاصيل أكتر** للمنتج بياناته، ومكوّناته أو خاماته، وطريقة استخدامه، والسلامة، والشارات، وتاريخ الصلاحية، والأعمار المناسبة.
- الأثاث والديكور والكروشيه: مقاس المنتج بالسنتيمتر وعدد أيام صنعه، وطلبات التفصيل تحت **الطلبات الخاصة**.
- الإلكترونيات والهواتف والحواسيب: **المواصفات** للمنتج، وفي **التوصيل والعروض** › **الإلكترونيات**: **إكسسوارات مناسبة** و**استبدال الأجهزة** و**جمّع جهازك**.

ويظهر في الأثاث والإلكترونيات والهواتف والحواسيب وسم "التقسيط قريبًا" تحت سعر المنتج: وهو وسم فقط، وليس طريقة للدفع أبدًا.

![التوصيل والعروض مع تبويبات النوع](/community/starter/clothes-selling.jpg)

## 6. استعد للبيع

يبيع كل نوع كأي متجر: اضبط أيام التوصيل والعروض في **التوصيل والعروض**، واربط طريقة للدفع في **المدفوعات**، وأزل عيّنات العرض قبل النشر.

الأدلة: [الأقسام الجاهزة والقوالب وعروض Studio](/docs/studio-templates) و[Yallapp Studio](/docs/yallapp-studio) و[المنتجات والطلبات والشحن](/docs/store-orders) و[أيام التوصيل والهدايا والعروض الخاطفة](/docs/delivery-and-offers).`,
      tr: `Yallapp Studio'da tek bir işletme türü için yapılmış premium mağazalar vardır; her birinin kendi demosu ve görünümleri bulunur. Hepsi mağaza uygulamasıdır: ürünler, siparişler, **Teslimat ve fırsatlar** ve ödemeler her birinde aynı şekilde çalışır; değişen tasarım, örnek ürünler ve o mağaza türü için yapılmış birkaç bölümdür. Bu rehber giyim demosu **Lujain**'i kullanır; diğerleri de aynı şekilde çalışır.

## 1. Türünüzü bulun

Studio'nun başlangıç sayfasında ya da Studio'da **Yeni proje** içinde **Türe göre mağazalar** türleri bölüm bölüm listeler:

- **Moda**: Giyim (Lujain) ve Çocuk giyim (Toota).
- **Güzellik ve bakım**: Kozmetik (Velours).
- **Ev ve yaşam**: Mobilya (Rukn), Ev dekorasyonu (Sakan) ve Tığ işi ve el yapımı (Ghurza).
- **Çocuk ve oyuncak**: Çocuk giyim ve Oyuncak (Toot).
- **Alışveriş ve mağazalar**: Elektronik (Madar), Telefon (Nova) ve Bilgisayar ve oyun (Nawah); yanlarında Studio'nun çiçekçisi ve çok satıcılı uygulaması.

## 2. Bir görünüm seçin ve kendinize uyarlayın

Sayfalarını ve görünümlerini görmek için türünüzün demosunu açın, kullanmak için **Canlı deneyin**'i seçin, **Bu görünümü seç** ile bir görünüm seçin, sonra **Bu uygulamayla başla**'yı seçin. **Kendinizin yapın** sayfasında mağazanıza adını, logosunu ve rengini verin. Sayfa seçtiğiniz görünümü (burada Lujain'in RUNWAY lookbook görünümü) ve demonun fotoğraflı ürünleri gibi uygulamanızla gelenleri gösterir. **Uygulamamı oluştur**'u seçin.

![Lujain'den mağaza oluşturmak](/community/starter/clothes-demo.jpg)

## 3. Uyarıyı bir kez okuyun

Projeyi ilk açtığınızda **Başlamadan önce: mağazanız sizin** başlıklı bir uyarı çıkar: uygulamayı Yallapp yapar; mağazayı siz yönetirsiniz ve uygulamanızdan ve sattıklarından tamamen siz sorumlusunuz. Her türün kendi sözleri vardır: her mağaza için ürünler, fiyatlar, iadeler ve ülkenizin yasaları; kozmetik için kayıtlı, orijinal ve içerikleri ile son kullanma tarihleri doğru yazılmış ürünler; çocuk giyim ve oyuncak için çocuk güvenliği standartları ve yaş uyarıları; mobilya ve elektronik için tüketiciyi koruma yasasının istediği garanti ve iadeler. **Okudum ve kabul ediyorum**'u seçin; bir daha gösterilmez.

![Mağazanın uyarısı](/community/starter/clothes-project.jpg)

## 4. Ana sayfayı değiştirin

Düzenleyicide **İlk adımlarınız**, demonun örnekleri yerine kendi ürünlerinizi (**Ürünlerimi aç**) ve ana sayfaya fotoğraflarınızı koymanızı ister. Değiştirmek için telefondaki herhangi bir şeye dokunun ve hazır olduğunda **Yayınla**'yı seçin.

![Lujain'in ana sayfasıyla düzenleyici](/community/starter/clothes-editor.jpg)

## 5. Türünüze özel bölümleri ayarlayın

**Mağazanız** › **Ürünler** altında demonun ürünleri, siz değiştirene ya da kaldırana kadar örnek kayıtlardır. Kategoriler bir ana kategorinin **İçinde** olabilir; kategori menüsü her ana kategoriyi alt kategorileriyle gösterir. Ardından her türün kendine özgü bölümleri vardır:

- Giyim: **Teslimat ve fırsatlar** › **Giyim** altında, Yallapp'ta tuttuğunuz ürünler için bir **Beden tablosu** (| ile ayrılmış hücre satırları, cm veya inç) ve **Görünümü tamamla**.
- Kozmetik, çocuk giyim ve oyuncak: bir ürünün **Daha fazlası** bölümü bilgilerini, içeriklerini ya da malzemelerini, kullanımını, güvenliğini, rozetlerini, son kullanma tarihini ve uygun yaşları tutar.
- Mobilya, dekorasyon ve tığ işi: bir ürünün cm cinsinden ölçüleri ve yapım günleri, ayrıca **Özel siparişler** altında özel sipariş talepleri.
- Elektronik, telefon ve bilgisayar: bir ürünün **Teknik özellikler**'i ve **Teslimat ve fırsatlar** › **Elektronik** altında **Uyumlu aksesuarlar**, **Takas** ve **Bilgisayarını topla**.

Mobilya, elektronik, telefon ve bilgisayar mağazaları bir ürünün fiyatının altında "Taksit yakında" etiketini gösterir: bu yalnızca bir etikettir, asla bir ödeme yolu değildir.

![Türün sekmeleriyle Teslimat ve fırsatlar](/community/starter/clothes-selling.jpg)

## 6. Satışa hazırlanın

Her tür herhangi bir mağaza gibi satar: **Teslimat ve fırsatlar**'da teslimat günlerinizi ve fırsatlarınızı ayarlayın, **Ödemeler**'de bir ödeme yolu bağlayın ve yayınlamadan önce demonun örneklerini kaldırın.

Rehberler: [Hazır bölümler, şablonlar ve Studio'nun demoları](/docs/studio-templates), [Yallapp Studio](/docs/yallapp-studio), [Ürünler, siparişler ve kargo](/docs/store-orders) ve [Teslimat günleri, hediyeler ve flaş indirimler](/docs/delivery-and-offers).`,
    },
  },
  {
    key: "card-payments-setup",
    section: "payments",
    level: "beginner",
    tags: ["payments", "card-payments", "refunds", "bank-transfer"],
    cover: "/community/starter/flowers-payments.jpg",
    title: {
      en: "Set up card payments into your own account",
      ar: "أعِدّ الدفع بالبطاقة إلى حسابك الخاص",
      tr: "Kendi hesabınıza kartla ödemeleri kurun",
    },
    summary: {
      en: "Connect iyzico, Kashier, Fawaterk, Stripe or PayPal on the Payments page, test it, add a bank transfer or your own method if you like, and handle refunds.",
      ar: "اربط iyzico أو Kashier أو Fawaterk أو Stripe أو PayPal في صفحة المدفوعات، وجرّب الاتصال، وأضف التحويل البنكي أو طريقتك الخاصة إن شئت، وتعامل مع المبالغ المستردة.",
      tr: "Ödemeler sayfasında iyzico, Kashier, Fawaterk, Stripe veya PayPal'ı bağlayın, test edin, isterseniz banka havalesi ya da kendi yönteminizi ekleyin ve iadeleri yönetin.",
    },
    body: {
      en: `Every business takes its customers' payments in its own payment provider account: Yallapp never collects money for your sales, isn't a party to them, and takes no commission. Customers enter their card on the provider's secure page, and an order is marked paid only after the provider confirms the payment for that exact amount and currency.

## 1. Open the Payments page

In a Studio project, open **The app** › **Payments**; a regular app has **Payments** in its menu too. At the top, four tiles sum it up: the **Gateway**, the **Last test**, the **Webhook** and the **Currency** your prices are in. Below, **Ways customers pay** lists the card and the other ways, each on or off.

![The Payments page](/community/starter/flowers-payments.jpg)

Until a way to pay is on, customers see your products, courses or tickets in the app but can't pay, and your pages say so.

![A notice on the Products page](/community/starter/flowers-catalog.jpg)

## 2. Choose your provider

Open a merchant account with one of the five providers first:

- **iyzico**: cards, in Türkiye.
- **Kashier**: cards and wallets, in Egypt.
- **Fawaterk**: cards, wallets and Fawry, in Egypt and the Gulf.
- **Stripe**: cards, Apple Pay and Google Pay, worldwide.
- **PayPal**: PayPal and cards, worldwide.

## 3. Connect it

Select **Connect a card gateway**, or **Connect** on the **Card payments** row, choose your provider and paste your keys:

- **iyzico**: your API key and Secret key, from the iyzico merchant panel under Settings.
- **Kashier**: your Merchant ID (MID-…), Payment API key and Secret key, from the Kashier dashboard under Integrate now.
- **Fawaterk**: your API key, from the Fawaterk dashboard under Integrations.
- **Stripe**: your Publishable key and Secret key, from Developers › API keys. Then add a webhook endpoint with the address and events the page shows, and paste its signing secret.
- **PayPal**: the Client ID and Secret of a REST app you create in the PayPal Developer Dashboard.

![Card payments, not connected yet](/community/starter/payments-project.jpg)

## 4. Test first, then go live

Turn on the provider's test switch, paste its test keys and pay with its test cards. **Test connection** checks the keys with your provider line by line (the keys, the mode, the currency, the webhook) without saving or charging anything. When it works, paste your live keys: test and live keys are different. Set your prices in a currency your provider takes; the page warns you when they don't match.

## 5. Bank transfer and your own method

Customers can also pay you directly, outside the app. Turn on **Bank transfer** and write your **Bank details** (the bank, the account holder and the IBAN), or **Your own method**, like cash on delivery, with what the customer does. Set the **Days to pay** (3 by default) and select **Save payment methods**; **How it works** explains the rest. Such an order waits under **Waiting for payment** on **Orders**: select **Mark as paid** when the money arrives, or **Cancel order** if it doesn't. Yallapp never sees or checks this money: only you know when it arrived.

## 6. Refunds and receipts

Under a paid order, **Refund** returns all of it or part of it, with a reason. With iyzico, Kashier, Stripe and PayPal, Yallapp makes the refund through your provider with your keys; with Fawaterk, refund in Fawaterk's panel, then record it with **Refund**. A full refund takes back what the order paid for: a course closes, tickets are cancelled, a membership ends. Paid customers get a receipt by email with its PDF, and find it in the app under My orders.

## 7. Courses and Apple's rules

Paid courses are sold with card payments on Android only. Apple doesn't let an iPhone app sell digital content such as courses with an outside payment, so the iPhone app shows no purchase buttons for them. To sell courses and memberships on iPhone too, use **In-app purchases**, through Google Play and the App Store.

If your app's Payments page shows only a note that it doesn't take card payments in Yallapp, its payments are set up where its products are.

Guides: [Card payments](/docs/card-payments), [In-app purchases](/docs/in-app-purchases), [Products, orders and shipping](/docs/store-orders) and [Courses without a website](/docs/courses).`,
      ar: `يستقبل كل نشاط مدفوعات عملائه في حسابه الخاص لدى مزوّد الدفع: لا يجمع Yallapp أبدًا أموال مبيعاتك، وليس طرفًا فيها، ولا يأخذ عمولة. يُدخل العملاء بطاقاتهم في الصفحة الآمنة لمزوّد الدفع، ولا يُعدّ الطلب مدفوعًا إلا بعد أن يؤكد المزوّد الدفع بذلك المبلغ والعملة تحديدًا.

## 1. افتح صفحة المدفوعات

في مشروع Studio، افتح **التطبيق** › **المدفوعات**؛ وفي قائمة التطبيق العادي أيضًا **المدفوعات**. في الأعلى أربعة مربعات تلخّص الوضع: **بوابة الدفع**، و**آخر اختبار**، و**الويب هوك**، و**العملة** التي بها أسعارك. وتحتها تسرد **طرق الدفع لعملائك** البطاقة والطرق الأخرى، ولكلٍّ منها مفتاح تشغيل.

![صفحة المدفوعات](/community/starter/flowers-payments.jpg)

إلى أن تُفعَّل طريقة للدفع، يرى العملاء منتجاتك أو دوراتك أو تذاكرك في التطبيق لكنهم لا يستطيعون الدفع، وتذكر صفحاتك ذلك.

![تنبيه في صفحة المنتجات](/community/starter/flowers-catalog.jpg)

## 2. اختر مزوّدك

افتح أولًا حساب تاجر لدى أحد المزوّدين الخمسة:

- **iyzico**: البطاقات، في تركيا.
- **Kashier**: البطاقات والمحافظ، في مصر.
- **Fawaterk**: البطاقات والمحافظ وFawry، في مصر والخليج.
- **Stripe**: البطاقات وApple Pay وGoogle Pay، في العالم كله.
- **PayPal**: PayPal والبطاقات، في العالم كله.

## 3. اربطه

اختر **اربط بوابة الدفع بالكارت**، أو **وصّل** في صف **الدفع بالبطاقة**، واختر مزوّدك والصق مفاتيحك:

- **iyzico**: الـ API key والـ Secret key، من لوحة تاجر iyzico تحت Settings.
- **Kashier**: الـ Merchant ID ‏(MID-…) والـ Payment API key والـ Secret key، من لوحة تحكم Kashier تحت Integrate now.
- **Fawaterk**: الـ API key، من لوحة تحكم Fawaterk تحت Integrations.
- **Stripe**: الـ Publishable key والـ Secret key، من Developers › API keys. ثم أضف نقطة استقبال Webhook بالعنوان والأحداث التي تعرضها الصفحة، والصق سرّ التوقيع الخاص بها.
- **PayPal**: الـ Client ID والـ Secret لتطبيق REST تنشئه في PayPal Developer Dashboard.

![الدفع بالبطاقة قبل الربط](/community/starter/payments-project.jpg)

## 4. جرّب أولًا، ثم ابدأ فعليًا

فعّل مفتاح الاختبار لدى المزوّد، والصق مفاتيح الاختبار، وادفع ببطاقاته التجريبية. ويتحقق **جرّب الاتصال** من المفاتيح لدى مزوّدك سطرًا سطرًا (المفاتيح والوضع والعملة والـ Webhook) دون حفظ أي شيء أو خصم أي مبلغ. وحين ينجح، الصق مفاتيحك الفعلية: فمفاتيح الاختبار تختلف عن المفاتيح الفعلية. وحدّد أسعارك بعملة يقبلها مزوّدك؛ وتنبّهك الصفحة حين لا تتطابق.

## 5. التحويل البنكي وطريقتك الخاصة

يمكن للعملاء أيضًا أن يدفعوا لك مباشرةً، خارج التطبيق. فعّل **تحويل بنكي** واكتب **بيانات الحساب البنكي** (البنك وصاحب الحساب ورقم IBAN)، أو **طريقتك الخاصة**، كالدفع عند الاستلام، مع ما يفعله العميل. وحدّد **أيام الدفع** (3 افتراضيًا) واختر **حفظ طرق الدفع**؛ ويشرح **إزاي بتشتغل** بقية التفاصيل. وينتظر مثل هذا الطلب تحت **بانتظار الدفع** في **الطلبات**: اختر **تحديد كمدفوع** حين يصل المال، أو **إلغاء الطلب** إن لم يصل. ولا يرى Yallapp هذا المال ولا يتحقق منه أبدًا: أنت وحدك تعرف متى وصل.

## 6. المبالغ المستردة والإيصالات

تحت الطلب المدفوع، يردّ **استرداد** المبلغ كله أو جزءًا منه، مع ذكر السبب. ومع iyzico وKashier وStripe وPayPal، يُجري Yallapp الاسترداد عبر مزوّدك بمفاتيحك؛ أما مع Fawaterk فاسترد المبلغ من لوحة Fawaterk، ثم سجّله عبر **استرداد**. والاسترداد الكامل يسحب ما دفع الطلب ثمنه: تُغلق الدورة، وتُلغى التذاكر، وينتهي الاشتراك. ويتلقى العملاء الذين دفعوا إيصالًا بالبريد الإلكتروني مع ملف PDF، ويجدونه في التطبيق تحت طلباتهم.

## 7. الدورات وقواعد Apple

تُباع الدورات المدفوعة بالدفع بالبطاقة على Android فقط. ولا تسمح Apple لتطبيق iPhone ببيع محتوى رقمي كالدورات بدفع خارجي، لذلك لا يعرض تطبيق iPhone أزرار شراء لها. ولتبيع الدورات والعضويات على iPhone أيضًا، استخدم **الشراء داخل التطبيق** عبر Google Play وApp Store.

وإن لم تعرض صفحة المدفوعات في تطبيقك إلا ملاحظة بأنه لا يستقبل مدفوعات بالبطاقة من خلال Yallapp، فمدفوعاته مضبوطة في المكان الذي فيه منتجاته.

الأدلة: [الدفع بالبطاقة](/docs/card-payments) و[الشراء داخل التطبيق](/docs/in-app-purchases) و[المنتجات والطلبات والشحن](/docs/store-orders) و[الدورات دون موقع إلكتروني](/docs/courses).`,
      tr: `Her işletme müşterilerinin ödemelerini ödeme sağlayıcısındaki kendi hesabına alır: Yallapp satışlarınızın parasını asla toplamaz, satışlarınızın tarafı değildir ve komisyon almaz. Müşteriler kartlarını sağlayıcının güvenli sayfasına girer; bir sipariş ancak sağlayıcı ödemeyi tam o tutar ve para birimiyle onayladıktan sonra ödenmiş sayılır.

## 1. Ödemeler sayfasını açın

Bir Studio projesinde **Uygulama** › **Ödemeler**'i açın; normal bir uygulamanın menüsünde de **Ödemeler** vardır. Üstte dört kutucuk durumu özetler: **Ödeme altyapısı**, **Son test**, **Webhook** ve fiyatlarınızın **Para birimi**. Altında **Müşterilerin ödeme yolları** kartı ve diğer yolları, her biri açık ya da kapalı olarak listeler.

![Ödemeler sayfası](/community/starter/flowers-payments.jpg)

Bir ödeme yolu açılana kadar müşteriler uygulamada ürünlerinizi, kurslarınızı ya da biletlerinizi görür ama ödeyemez; sayfalarınız da bunu söyler.

![Ürünler sayfasında bir uyarı](/community/starter/flowers-catalog.jpg)

## 2. Sağlayıcınızı seçin

Önce beş sağlayıcıdan birinde bir üye işyeri hesabı açın:

- **iyzico**: kartlar, Türkiye'de.
- **Kashier**: kartlar ve cüzdanlar, Mısır'da.
- **Fawaterk**: kartlar, cüzdanlar ve Fawry, Mısır'da ve Körfez'de.
- **Stripe**: kartlar, Apple Pay ve Google Pay, dünya çapında.
- **PayPal**: PayPal ve kartlar, dünya çapında.

## 3. Bağlayın

**Bir kart ödeme sağlayıcısı bağlayın**'ı ya da **Kartla ödemeler** satırındaki **Bağla**'yı seçin, sağlayıcınızı seçin ve anahtarlarınızı yapıştırın:

- **iyzico**: iyzico üye işyeri panelinde Settings altındaki API key ve Secret key.
- **Kashier**: Kashier panelinde Integrate now altındaki Merchant ID (MID-…), Payment API key ve Secret key.
- **Fawaterk**: Fawaterk panelinde Integrations altındaki API key.
- **Stripe**: Developers › API keys altındaki Publishable key ve Secret key. Ardından sayfanın gösterdiği adres ve olaylarla bir webhook uç noktası ekleyin ve imzalama sırrını yapıştırın.
- **PayPal**: PayPal Developer Dashboard'da oluşturduğunuz bir REST uygulamasının Client ID ve Secret bilgileri.

![Henüz bağlanmamış kartla ödemeler](/community/starter/payments-project.jpg)

## 4. Önce test edin, sonra canlıya geçin

Sağlayıcının test anahtarını açın, test anahtarlarını yapıştırın ve test kartlarıyla ödeyin. **Bağlantıyı test et**, hiçbir şey kaydetmeden ve ücret çekmeden anahtarları sağlayıcınızda satır satır (anahtarlar, mod, para birimi, webhook) kontrol eder. Çalıştığında canlı anahtarlarınızı yapıştırın: test ve canlı anahtarlar farklıdır. Fiyatlarınızı sağlayıcınızın kabul ettiği bir para biriminde belirleyin; uyuşmadıklarında sayfa sizi uyarır.

## 5. Banka havalesi ve kendi yönteminiz

Müşteriler size uygulamanın dışında doğrudan da ödeyebilir. **Banka havalesi**'ni açıp **Banka bilgileri**'ni (banka, hesap sahibi ve IBAN) yazın ya da kapıda ödeme gibi **Kendi yönteminiz**'i müşterinin ne yapacağıyla birlikte açın. **Ödeme süresi (gün)**'ü (varsayılan 3) ayarlayın ve **Ödeme yöntemlerini kaydet**'i seçin; **Nasıl çalışır** gerisini anlatır. Böyle bir sipariş **Siparişler**'de **Ödeme bekleniyor** altında bekler: para geldiğinde **Ödendi olarak işaretle**'yi, gelmezse **Siparişi iptal et**'i seçin. Yallapp bu parayı asla görmez ve kontrol etmez: ne zaman geldiğini yalnızca siz bilirsiniz.

## 6. İadeler ve makbuzlar

Ödenmiş bir siparişin altındaki **İade et**, bir gerekçeyle tamamını ya da bir kısmını iade eder. iyzico, Kashier, Stripe ve PayPal'da Yallapp iadeyi anahtarlarınızla sağlayıcınız üzerinden yapar; Fawaterk'te iadeyi Fawaterk panelinde yapın, sonra **İade et** ile kaydedin. Tam iade, siparişin karşılığını geri alır: kurs kapanır, biletler iptal edilir, üyelik biter. Ödeme yapan müşteriler PDF'iyle birlikte e-postayla makbuz alır ve uygulamada siparişlerinin altında bulur.

## 7. Kurslar ve Apple'ın kuralları

Ücretli kurslar kartla ödemeyle yalnızca Android'de satılır. Apple, bir iPhone uygulamasının kurs gibi dijital içerikleri dışarıdan bir ödemeyle satmasına izin vermez; bu yüzden iPhone uygulaması onlar için satın alma düğmesi göstermez. Kursları ve üyelikleri iPhone'da da satmak için Google Play ve App Store üzerinden **Uygulama içi satın alma**'yı kullanın.

Uygulamanızın Ödemeler sayfası yalnızca Yallapp üzerinden kartla ödeme almadığını söyleyen bir not gösteriyorsa, ödemeleri ürünlerinin olduğu yerde ayarlıdır.

Rehberler: [Kartla ödemeler](/docs/card-payments), [Uygulama içi satın alma](/docs/in-app-purchases), [Ürünler, siparişler ve kargo](/docs/store-orders) ve [Web sitesi olmadan kurslar](/docs/courses).`,
    },
  },
  {
    key: "connect-wordpress-site",
    section: "general",
    level: "intermediate",
    tags: ["wordpress", "plugin", "woocommerce", "license"],
    cover: "/community/starter/regular-app-type.jpg",
    title: {
      en: "Connect your WordPress site to your app with the Yallapp plugin",
      ar: "اربط موقع WordPress الخاص بك بتطبيقك عبر إضافة Yallapp",
      tr: "WordPress sitenizi Yallapp eklentisiyle uygulamanıza bağlayın",
    },
    summary: {
      en: "Choose your app type, install the Yallapp plugin, activate your license, choose the plugin's settings and connect the site on the Website step.",
      ar: "اختر نوع تطبيقك، وثبّت إضافة Yallapp، وفعّل ترخيصك، واختر إعدادات الإضافة، واربط الموقع في خطوة الموقع الإلكتروني.",
      tr: "Uygulama türünüzü seçin, Yallapp eklentisini kurun, lisansınızı etkinleştirin, eklentinin ayarlarını seçin ve siteyi Web sitesi adımında bağlayın.",
    },
    body: {
      en: `The Yallapp plugin connects your WordPress website to your app. It finds your course, shop or booking plugin and serves its content to your app, live. You install it once, and it updates like any other plugin.

## 1. Check what you need

- WordPress 6.0 or later, with PHP 7.4 or later, on https.
- One of the supported plugins: Tutor LMS, LearnPress, LifterLMS, MasterStudy LMS, Sensei LMS, Masteriyo or LearnDash for courses; WooCommerce for a shop; Amelia, BookingPress or LatePoint for bookings.
- Nothing for sign-in: the one-time codes are sent on WhatsApp. Digits is optional.
- An active Yallapp account, with access to **License & plan**.

## 2. Choose your app type

In your dashboard, open **App setup**. The first page asks **What kind of app do you want?**, under **Regular apps** (with **Yallapp Studio** beside it). Each card says what it works with: **Academy** with the course plugins, **Store** with WooCommerce, and bookings with Amelia, BookingPress or LatePoint. You can change the type later; your next build follows it.

![What kind of app do you want?](/community/starter/regular-app-type.jpg)

## 3. Download the plugin

Open **Plugins & themes** and select **Download** under **Yallapp plugin**. You get a .zip file: don't unzip it.

## 4. Upload it to WordPress

In WordPress admin, go to Plugins › Add New Plugin › Upload Plugin, choose the .zip file, then select Install Now and Activate.

## 5. Activate your license

A Yallapp item appears in the WordPress admin menu. Copy your key from **License & plan** (it looks like YALL-XXXX-XXXX-XXXX), paste it there and select Activate. The plugin shows Active with your plan and renewal date, and your dashboard shows the connected website. One license works on one website at a time: to move to a new domain, deactivate it on the old site, or release it from **License & plan**, then activate it on the new one.

## 6. Check what the plugin found

The Compatibility status card shows the course, shop and booking plugins it found, with their versions, who sends the sign-in codes and whether Digits is active. If something you use shows Not found, check that it's installed and active.

## 7. Choose the plugin's settings

The most important ones:

- **Sign-in**: who sends the 6-digit codes (Sent by Yallapp on WhatsApp by default, or Digits with its REST API add-on), whether new accounts can sign up from the app, and Store review access, a test number and fixed code for Apple's and Google's reviewers.
- **Purchases**: the Enroll now button on Android, free enrollment, and whether checkout opens inside the app or in the phone's browser.
- **Video & content protection**: blocking screenshots and screen recording, and the video watermark.
- **Store app**: delivery dates and gift messages, and with recent plugin versions the delivery times, the gift checkout and a flash sale.
- **Updates & maintenance**: a minimum app version and maintenance mode.

Changes apply in the app the next time it opens, without a new build.

## 8. Connect the site on the Website step

Back in your dashboard, open **App setup** › **Website**, choose **My WordPress site**, enter your website's https address and select **Save & continue**. The step shows whether the plugin is connected.

## 9. Memberships and Apple

Memberships from Paid Memberships Pro, WooCommerce Subscriptions or LearnDash groups are followed in the app, but they're sold and managed on your website only: on Android the course page can open your website's memberships, and the iPhone app never links to them, as Apple's rules require.

A WordPress academy or WooCommerce shop can also be a Yallapp Studio project: what you design in Studio reaches the app through the plugin, filled with your own courses or products. Keep the plugin up to date, then select **Publish** in Studio.

Guides: [Install the WordPress plugin](/docs/wordpress-plugin), [Activate your license](/docs/wordpress-license), [Choose your app type](/docs/app-types) and [Yallapp Studio](/docs/yallapp-studio).`,
      ar: `تربط إضافة Yallapp موقع WordPress الخاص بك بتطبيقك. تتعرّف على إضافة الدورات أو المتجر أو الحجز لديك وتقدّم محتواها لتطبيقك مباشرةً. تثبّتها مرة واحدة، وتتحدّث كأي إضافة أخرى.

## 1. تحقّق مما تحتاج إليه

- WordPress 6.0 أو أحدث، مع PHP 7.4 أو أحدث، عبر https.
- إحدى الإضافات المدعومة: Tutor LMS أو LearnPress أو LifterLMS أو MasterStudy LMS أو Sensei LMS أو Masteriyo أو LearnDash للدورات؛ أو WooCommerce للمتجر؛ أو Amelia أو BookingPress أو LatePoint للحجوزات.
- لا شيء لتسجيل الدخول: تُرسل الرموز لمرة واحدة على WhatsApp. وDigits اختيارية.
- حساب Yallapp نشط، مع إمكانية الوصول إلى **الترخيص والباقة**.

## 2. اختر نوع تطبيقك

في لوحة التحكم، افتح **إعداد التطبيق**. تسألك الصفحة الأولى **عايز تطبيق من أنهي نوع؟** تحت **التطبيقات العادية** (وبجانبها **Yallapp Studio**). وتذكر كل بطاقة ما تعمل معه: **أكاديمية** مع إضافات الدورات، و**متجر** مع WooCommerce، والحجوزات مع Amelia أو BookingPress أو LatePoint. ويمكنك تغيير النوع لاحقًا؛ فيتبعه إصدارك التالي.

![اختيار نوع التطبيق](/community/starter/regular-app-type.jpg)

## 3. نزّل الإضافة

افتح **الإضافات والثيمات** واختر **تنزيل** تحت **إضافة Yallapp**. ستحصل على ملف .zip: لا تفك ضغطه.

## 4. ارفعها إلى WordPress

في لوحة إدارة WordPress، انتقل إلى Plugins › Add New Plugin › Upload Plugin، واختر ملف .zip، ثم اختر Install Now ثم Activate.

## 5. فعّل ترخيصك

يظهر عنصر Yallapp في قائمة إدارة WordPress. انسخ مفتاحك من **الترخيص والباقة** (يبدو هكذا: YALL-XXXX-XXXX-XXXX)، والصقه هناك واختر Activate. تُظهر الإضافة حالة Active مع باقتك وتاريخ تجديدها، وتُظهر لوحة التحكم الموقع المتصل. ويعمل الترخيص الواحد على موقع واحد في كل مرة: للانتقال إلى نطاق جديد، ألغِ تفعيله في الموقع القديم، أو حرّره من **الترخيص والباقة**، ثم فعّله في الموقع الجديد.

## 6. تحقّق مما وجدته الإضافة

تُظهر بطاقة Compatibility status إضافات الدورات والمتجر والحجز التي وجدتها، مع إصداراتها، ومن يرسل رموز تسجيل الدخول، وما إذا كانت Digits نشطة. وإن ظهر شيء تستخدمه بحالة Not found، فتحقّق من أنه مثبّت ومفعّل.

## 7. اختر إعدادات الإضافة

أهمها:

- **Sign-in**: من يرسل الرموز المكوّنة من 6 أرقام (Sent by Yallapp عبر WhatsApp افتراضيًا، أو Digits مع إضافة REST API الخاصة بها)، وهل يمكن إنشاء حسابات جديدة من التطبيق، وStore review access، أي رقم تجريبي ورمز ثابت لمراجعي Apple وGoogle.
- **Purchases**: زر Enroll now على Android، والتسجيل المجاني، وهل تُفتح صفحة الدفع داخل التطبيق أم في متصفح الهاتف.
- **Video & content protection**: منع لقطات الشاشة وتسجيلها، والعلامة المائية على الفيديو.
- **Store app**: تواريخ التوصيل ورسائل الإهداء، ومع الإصدارات الحديثة من الإضافة مواعيد التوصيل وإتمام طلب الهدايا والعرض الخاطف.
- **Updates & maintenance**: أدنى إصدار للتطبيق، ووضع الصيانة.

تُطبَّق التغييرات في التطبيق عند فتحه في المرة التالية، دون إصدار جديد.

## 8. اربط الموقع في خطوة الموقع الإلكتروني

في لوحة التحكم، افتح **إعداد التطبيق** › **الموقع الإلكتروني**، واختر **موقعي على WordPress**، وأدخل عنوان موقعك بصيغة https، ثم اختر **احفظ وكمّل**. تُظهر الخطوة ما إذا كانت الإضافة متصلة.

## 9. العضويات وApple

يتابع التطبيق العضويات من Paid Memberships Pro أو WooCommerce Subscriptions أو مجموعات LearnDash، لكنها تُباع وتُدار على موقعك فقط: على Android يمكن لصفحة الدورة أن تفتح عضويات موقعك، أما تطبيق iPhone فلا يربط إليها أبدًا، كما تشترط قواعد Apple.

ويمكن أن تكون أكاديمية WordPress أو متجر WooCommerce مشروعًا في Yallapp Studio أيضًا: يصل ما تصمّمه في Studio إلى التطبيق عبر الإضافة، ممتلئًا بدوراتك أو منتجاتك. حدّث الإضافة باستمرار، ثم اختر **نشر** في Studio.

الأدلة: [تثبيت إضافة WordPress](/docs/wordpress-plugin) و[تفعيل الترخيص](/docs/wordpress-license) و[اختر نوع تطبيقك](/docs/app-types) و[Yallapp Studio](/docs/yallapp-studio).`,
      tr: `Yallapp eklentisi WordPress web sitenizi uygulamanıza bağlar. Kurs, mağaza ya da rezervasyon eklentinizi bulur ve içeriğini uygulamanıza canlı olarak sunar. Bir kez kurarsınız; diğer eklentiler gibi güncellenir.

## 1. Neye ihtiyacınız olduğunu kontrol edin

- https üzerinde, PHP 7.4 veya üstüyle WordPress 6.0 veya üstü.
- Desteklenen eklentilerden biri: kurslar için Tutor LMS, LearnPress, LifterLMS, MasterStudy LMS, Sensei LMS, Masteriyo veya LearnDash; mağaza için WooCommerce; rezervasyonlar için Amelia, BookingPress veya LatePoint.
- Giriş için hiçbir şey: tek kullanımlık kodlar WhatsApp'tan gönderilir. Digits isteğe bağlıdır.
- **Lisans ve paket**'e erişimi olan etkin bir Yallapp hesabı.

## 2. Uygulama türünüzü seçin

Panelinizde **Uygulama kurulumu**'nu açın. İlk sayfa **Normal uygulamalar** altında (yanında **Yallapp Studio** ile) **Nasıl bir uygulama istiyorsunuz?** diye sorar. Her kart neyle çalıştığını söyler: kurs eklentileriyle **Akademi**, WooCommerce ile **Mağaza**, Amelia, BookingPress veya LatePoint ile rezervasyonlar. Türü sonra değiştirebilirsiniz; bir sonraki derlemeniz onu izler.

![Uygulama türünü seçmek](/community/starter/regular-app-type.jpg)

## 3. Eklentiyi indirin

**Eklentiler ve temalar** sayfasını açın ve **Yallapp eklentisi** altında **İndirin**'i seçin. Bir .zip dosyası alırsınız: açmayın.

## 4. WordPress'e yükleyin

WordPress yönetiminde Plugins › Add New Plugin › Upload Plugin'e gidin, .zip dosyasını seçin, ardından Install Now ve Activate'i seçin.

## 5. Lisansınızı etkinleştirin

WordPress yönetim menüsünde bir Yallapp öğesi belirir. Anahtarınızı **Lisans ve paket**'ten kopyalayın (YALL-XXXX-XXXX-XXXX gibi görünür), oraya yapıştırın ve Activate'i seçin. Eklenti paketiniz ve yenileme tarihinizle Active gösterir; paneliniz de bağlı web sitesini gösterir. Bir lisans aynı anda bir web sitesinde çalışır: yeni bir alan adına geçmek için lisansı eski sitede devre dışı bırakın ya da **Lisans ve paket**'ten serbest bırakın, sonra yeni sitede etkinleştirin.

## 6. Eklentinin bulduklarını kontrol edin

Compatibility status kartı bulduğu kurs, mağaza ve rezervasyon eklentilerini sürümleriyle, giriş kodlarını kimin gönderdiğini ve Digits'in etkin olup olmadığını gösterir. Kullandığınız bir şey Not found görünüyorsa kurulu ve etkin olduğunu kontrol edin.

## 7. Eklentinin ayarlarını seçin

En önemlileri:

- **Sign-in**: 6 haneli kodları kimin gönderdiği (varsayılan olarak WhatsApp'tan Sent by Yallapp, ya da REST API eklentisiyle Digits), uygulamadan yeni hesap açılıp açılamayacağı ve Store review access, yani Apple ve Google inceleyicileri için bir test numarası ve sabit kod.
- **Purchases**: Android'de Enroll now düğmesi, ücretsiz kayıt ve ödemenin uygulama içinde mi yoksa telefonun tarayıcısında mı açılacağı.
- **Video & content protection**: ekran görüntüsü ve ekran kaydını engelleme ve video filigranı.
- **Store app**: teslimat tarihleri ve hediye mesajları; yeni eklenti sürümleriyle teslimat saatleri, hediye ödemesi ve bir flaş indirim.
- **Updates & maintenance**: en düşük uygulama sürümü ve bakım modu.

Değişiklikler yeni bir derleme olmadan, uygulama bir sonraki açıldığında uygulanır.

## 8. Siteyi Web sitesi adımında bağlayın

Panelinize dönün, **Uygulama kurulumu** › **Web sitesi**'ni açın, **WordPress sitem**'i seçin, web sitenizin https adresini girin ve **Kaydet ve devam et**'i seçin. Adım, eklentinin bağlı olup olmadığını gösterir.

## 9. Üyelikler ve Apple

Paid Memberships Pro, WooCommerce Subscriptions veya LearnDash gruplarından gelen üyelikler uygulamada izlenir, ama yalnızca web sitenizde satılır ve yönetilir: Android'de kurs sayfası sitenizin üyeliklerini açabilir; iPhone uygulaması ise Apple'ın kurallarının gerektirdiği gibi onlara asla bağlantı vermez.

Bir WordPress akademisi ya da WooCommerce mağazası bir Yallapp Studio projesi de olabilir: Studio'da tasarladıklarınız eklenti üzerinden, kendi kurslarınız ya da ürünlerinizle dolu olarak uygulamaya ulaşır. Eklentiyi güncel tutun, sonra Studio'da **Yayınla**'yı seçin.

Rehberler: [WordPress eklentisini kurun](/docs/wordpress-plugin), [Lisansınızı etkinleştirin](/docs/wordpress-license), [Uygulama türünüzü seçin](/docs/app-types) ve [Yallapp Studio](/docs/yallapp-studio).`,
    },
  },
  {
    key: "studio-market-buying",
    section: "studio",
    level: "beginner",
    tags: ["studio-market", "templates", "studio", "design"],
    cover: "/community/starter/market-market.jpg",
    title: {
      en: "Buy a template on Studio Market and apply it to your app",
      ar: "اشترِ قالبًا من ماركت Studio وطبّقه على تطبيقك",
      tr: "Studio Market'ten bir şablon alın ve uygulamanıza uygulayın",
    },
    summary: {
      en: "Find a whole app design on Studio Market, try it on your own app, choose a plan, apply it, and later renew it, move it or go back to your old design.",
      ar: "اعثر على تصميم كامل لتطبيقك في ماركت Studio، وجرّبه على تطبيقك، واختر خطة، وطبّقه، ثم جدّده أو انقله أو ارجع إلى تصميمك القديم لاحقًا.",
      tr: "Studio Market'te bütün bir uygulama tasarımı bulun, kendi uygulamanızda deneyin, bir plan seçin, uygulayın; sonra yenileyin, taşıyın ya da eski tasarımınıza dönün.",
    },
    body: {
      en: `Studio Market has whole app designs made in Yallapp Studio, by our team and by designers who sell theirs there. You apply one to your Studio app; a designer is paid for each sale of their own. Our team reviews every designer's template before it's first published.

## 1. Open Studio Market

In your dashboard, select **Studio Market** in the dark bar, then **Browse templates**. You can also browse it on the website, signed out, at [Studio Market](/templates). Search by template or designer, filter by app kind and by free or paid, and change the order.

![Studio Market in the dashboard](/community/starter/market-market.jpg)

## 2. Read a template's page

A template's page shows its pages drawn in phones as your app draws them, in each of its languages, light and dark. **Try the demo** opens every page. It says what's included, which kinds of app it fits, who designed it, each plan's price now, and what happens when a plan ends. Prices are in US dollars: a card shows Free, a price per month from the lowest plan, or a one-time price for lifetime. During a price drop or a flash sale, the old price is struck through, with a **Sale** or **Flash sale** pill, and a flash sale shows its countdown.

## 3. Try it on your app first

**Preview it on my app first** shows the template with your app's name, logo and entries before you take it.

## 4. Choose a plan and pay

Choose a plan: 1, 3 or 6 months, 1 or 2 years, or lifetime, as the designer offers them. At checkout, choose the app it goes on (one of your Studio apps of a kind it fits) or **Apply it later**, enter a designer's code if you have one, and tick the box that there are no refunds. You pay by card through Stripe, in US dollars, and your card details stay with Stripe. The template is put on your app and the receipt is emailed to you. On the website, you make a free Yallapp account first (or sign in) and come back to the checkout.

A free template is applied from its page in one step, with **Apply to my app**.

## 5. Your design is kept

Your app's design before the template is kept. When your app is live, the template's design is published at once; if you change your mind, open **My templates** and select **Back to the previous design**.

## 6. Manage it in My templates

**My templates** lists each template you have, with its app, plan and status:

- **Renew**: there's no automatic renewal. We remind you 14 days before the end and on the last day; a renewal extends from the end date, or from today once the plan has ended.
- **Switch app**: move a template to another of your apps of the same kind once every 30 days. It keeps its end date, and the first app goes back to its design.
- **Update**: on an active plan, a free template or lifetime, take the designer's newer version.

When a plan ends, the design stays in your app without updates, or your app goes back to the design it had before, as the designer chose for that template; its page says which before you buy. Free and lifetime never end.

## 7. Before you buy

Templates are digital content applied at once, so what you buy on Studio Market can't be refunded. Use **Try the demo** and **Preview it on my app first** to be sure.

Guides: [Studio Market: buying, applying and selling templates](/docs/studio-market), [Yallapp Studio](/docs/yallapp-studio) and [Ready sections, templates and Studio's demos](/docs/studio-templates).`,
      ar: `في ماركت Studio تصاميم كاملة للتطبيقات صُنعت في Yallapp Studio، من فريقنا ومن مصمّمين يبيعون تصاميمهم فيه. تطبّق أحدها على تطبيقك في Studio، ويحصل المصمّم على مقابل كل عملية بيع لتصميمه. ويراجع فريقنا كل قالب يقدّمه مصمّم قبل نشره أول مرة.

## 1. افتح ماركت Studio

في لوحة التحكم، اختر **ماركت Studio** في الشريط الداكن، ثم **تصفّح التمبلتات**. ويمكنك أيضًا تصفّحه على الموقع الإلكتروني دون تسجيل الدخول في [ماركت Studio](/templates). ابحث باسم القالب أو المصمّم، وصفِّ حسب نوع التطبيق وحسب المجاني أو المدفوع، وغيّر الترتيب.

![ماركت Studio في لوحة التحكم](/community/starter/market-market.jpg)

## 2. اقرأ صفحة القالب

تعرض صفحة القالب صفحاته مرسومة في هواتف كما يرسمها تطبيقك، بكل لغة من لغاته، فاتحةً وداكنة. ويفتح **جرّب الديمو** كل صفحة. وتذكر الصفحة ما يتضمنه القالب، وأنواع التطبيقات التي يناسبها، ومن صمّمه، وسعر كل خطة الآن، وما يحدث حين تنتهي الخطة. والأسعار بالدولار الأمريكي: تعرض البطاقة أنه مجاني، أو سعرًا شهريًا يبدأ من أقل خطة، أو سعرًا لمرة واحدة للخطة الدائمة. وأثناء خفض السعر أو العرض السريع، يظهر السعر القديم مشطوبًا مع شارة **خصم** أو **عرض سريع**، ويعرض العرض السريع عدّه التنازلي.

## 3. جرّبه على تطبيقك أولًا

يعرض **شوفه على تطبيقي الأول** القالب باسم تطبيقك وشعاره وإدخالاته قبل أن تأخذه.

## 4. اختر خطة وادفع

اختر خطة: 1 أو 3 أو 6 أشهر، أو سنة أو سنتين، أو مدى الحياة، بحسب ما يعرضه المصمّم. وعند الدفع، اختر التطبيق الذي سيُطبَّق عليه (أحد تطبيقاتك في Studio من نوع يناسبه) أو **طبّقه بعدين**، وأدخل رمز المصمّم إن كان لديك، وأشّر على المربع الذي يقرّ بعدم الاسترداد. تدفع بالبطاقة عبر Stripe بالدولار الأمريكي، وتبقى بيانات بطاقتك لدى Stripe. ويُطبَّق القالب على تطبيقك ويُرسل الإيصال إلى بريدك. وعلى الموقع الإلكتروني، تنشئ أولًا حساب Yallapp مجانيًا (أو تسجّل الدخول) ثم تعود إلى صفحة الدفع.

ويُطبَّق القالب المجاني من صفحته بخطوة واحدة، عبر **طبّقه على تطبيقي**.

## 5. تصميمك محفوظ

يُحفظ تصميم تطبيقك الذي كان قبل القالب. وحين يكون تطبيقك منشورًا، يُنشر تصميم القالب فورًا؛ وإن غيّرت رأيك، افتح **تمبلتاتي** واختر **ارجع للتصميم القديم**.

## 6. أدِره من «تمبلتاتي»

تسرد **تمبلتاتي** كل قالب لديك، مع تطبيقه وخطته وحالته:

- **جدّد**: لا يوجد تجديد تلقائي. نذكّرك قبل النهاية بـ 14 يومًا وفي اليوم الأخير؛ ويمتد التجديد من تاريخ الانتهاء، أو من اليوم إن كانت الخطة قد انتهت.
- **غيّر التطبيق**: انقل القالب إلى تطبيق آخر من تطبيقاتك من النوع نفسه مرة كل 30 يومًا. ويحتفظ بتاريخ انتهائه، ويعود التطبيق الأول إلى تصميمه.
- **حدّث**: في خطة سارية أو قالب مجاني أو خطة مدى الحياة، خذ الإصدار الأحدث من المصمّم.

وحين تنتهي الخطة، يبقى التصميم في تطبيقك دون تحديثات، أو يعود تطبيقك إلى تصميمه السابق، بحسب ما اختاره المصمّم لذلك القالب؛ وتذكر صفحة القالب ذلك قبل الشراء. أما المجاني ومدى الحياة فلا ينتهيان.

## 7. قبل أن تشتري

القوالب محتوى رقمي يُطبَّق فورًا، لذلك لا يمكن استرداد ثمن ما تشتريه من ماركت Studio. استخدم **جرّب الديمو** و**شوفه على تطبيقي الأول** لتتأكد.

الأدلة: [ماركت Studio: شراء القوالب وتطبيقها وبيعها](/docs/studio-market) و[Yallapp Studio](/docs/yallapp-studio) و[الأقسام الجاهزة والقوالب وعروض Studio](/docs/studio-templates).`,
      tr: `Studio Market'te, ekibimizin ve tasarımlarını orada satan tasarımcıların Yallapp Studio'da yaptığı bütün uygulama tasarımları vardır. Birini Studio uygulamanıza uygularsınız; tasarımcı kendi tasarımının her satışı için ödeme alır. Ekibimiz tasarımcıların her şablonunu ilk kez yayınlanmadan önce inceler.

## 1. Studio Market'i açın

Panelinizde koyu çubuktaki **Studio Market**'i, ardından **Şablonlara göz at**'ı seçin. Ayrıca web sitesinde, giriş yapmadan [Studio Market](/templates) adresinden de göz atabilirsiniz. Şablon ya da tasarımcı adıyla arayın, uygulama türüne ve ücretsiz ya da ücretli olmasına göre süzün ve sıralamayı değiştirin.

![Panelde Studio Market](/community/starter/market-market.jpg)

## 2. Bir şablonun sayfasını okuyun

Bir şablonun sayfası, sayfalarını uygulamanızın çizdiği gibi telefonlarda, her dilinde, açık ve koyu olarak gösterir. **Demoyu dene** her sayfayı açar. Sayfa neyin dahil olduğunu, hangi uygulama türlerine uyduğunu, kimin tasarladığını, her planın şu anki fiyatını ve bir plan bittiğinde ne olacağını söyler. Fiyatlar ABD doları cinsindendir: bir kart ücretsiz olduğunu, en düşük plandan başlayan aylık bir fiyatı ya da ömür boyu için tek seferlik bir fiyatı gösterir. Bir fiyat düşüşü ya da flaş indirim sırasında eski fiyat **İndirim** veya **Flaş indirim** etiketiyle üstü çizili görünür; flaş indirim geri sayımını gösterir.

## 3. Önce kendi uygulamanızda deneyin

**Önce uygulamamda gör**, şablonu almadan önce uygulamanızın adı, logosu ve kayıtlarıyla gösterir.

## 4. Bir plan seçin ve ödeyin

Tasarımcının sunduğu şekliyle bir plan seçin: 1, 3 veya 6 ay, 1 veya 2 yıl ya da ömür boyu. Ödemede uygulanacağı uygulamayı (uyduğu türden Studio uygulamalarınızdan biri) ya da **Sonra uygula**'yı seçin, varsa bir tasarımcı kodu girin ve iade olmadığını belirten kutuyu işaretleyin. Stripe üzerinden, ABD doları olarak kartla ödersiniz; kart bilgileriniz Stripe'ta kalır. Şablon uygulamanıza konur ve makbuz size e-postayla gönderilir. Web sitesinde önce ücretsiz bir Yallapp hesabı açarsınız (ya da giriş yaparsınız) ve ödemeye geri dönersiniz.

Ücretsiz bir şablon sayfasından tek adımda, **Uygulamama uygula** ile uygulanır.

## 5. Tasarımınız saklanır

Uygulamanızın şablondan önceki tasarımı saklanır. Uygulamanız yayındaysa şablonun tasarımı hemen yayınlanır; fikrinizi değiştirirseniz **Şablonlarım**'ı açıp **Önceki tasarıma dön**'ü seçin.

## 6. Şablonlarım'dan yönetin

**Şablonlarım** sahip olduğunuz her şablonu uygulaması, planı ve durumuyla listeler:

- **Yenile**: otomatik yenileme yoktur. Bitişten 14 gün önce ve son gün hatırlatırız; yenileme bitiş tarihinden, plan bittiyse bugünden itibaren uzar.
- **Uygulamayı değiştir**: bir şablonu 30 günde bir, aynı türden başka bir uygulamanıza taşıyın. Bitiş tarihini korur; ilk uygulama kendi tasarımına döner.
- **Güncelle**: etkin bir planda, ücretsiz bir şablonda ya da ömür boyu planda tasarımcının yeni sürümünü alın.

Bir plan bittiğinde, tasarımcının o şablon için seçtiği gibi tasarım güncelleme almadan uygulamanızda kalır ya da uygulamanız önceki tasarımına döner; şablonun sayfası hangisi olduğunu satın almadan önce söyler. Ücretsiz ve ömür boyu planlar asla bitmez.

## 7. Satın almadan önce

Şablonlar hemen uygulanan dijital içeriklerdir; bu yüzden Studio Market'te satın aldıklarınız iade edilemez. Emin olmak için **Demoyu dene** ve **Önce uygulamamda gör**'ü kullanın.

Rehberler: [Studio Market: şablon satın almak, uygulamak ve satmak](/docs/studio-market), [Yallapp Studio](/docs/yallapp-studio) ve [Hazır bölümler, şablonlar ve Studio'nun demoları](/docs/studio-templates).`,
    },
  },
  {
    key: "studio-market-selling",
    section: "studio",
    level: "intermediate",
    tags: ["studio-market", "designers", "templates", "earnings"],
    cover: "/community/starter/market-market.jpg",
    title: {
      en: "Sell your app designs on Studio Market",
      ar: "بِع تصاميم تطبيقاتك في ماركت Studio",
      tr: "Uygulama tasarımlarınızı Studio Market'te satın",
    },
    summary: {
      en: "Become a designer, publish a whole app design made in Yallapp Studio, pass the team's review, set prices and discounts, and get 75% of each sale paid out every month.",
      ar: "كن مصمّمًا، وانشر تصميمًا كاملًا لتطبيق صنعته في Yallapp Studio، واجتز مراجعة الفريق، وحدّد الأسعار والخصومات، واحصل على 75% من كل عملية بيع تُصرف لك كل شهر.",
      tr: "Tasarımcı olun, Yallapp Studio'da yaptığınız bütün bir uygulama tasarımını yayınlayın, ekibin incelemesinden geçin, fiyatları ve indirimleri belirleyin ve her satışın %75'ini her ay alın.",
    },
    body: {
      en: `Studio Market has whole app designs made in Yallapp Studio, by our team and by designers. Owners apply them to their Studio apps, and designers are paid for each sale. This tutorial walks through selling yours.

## 1. Become a designer

Studio is free for designers, and you don't need an app or a plan of your own to design templates (publishing an app of your own still needs a plan). On Studio Market, in your dashboard or on the website, select **Become a designer**: your name as buyers see it, your address, the country you're paid in, and the Studio Market designer terms, including Yallapp's 25% share. Your **Designer area** opens in the dashboard.

![Studio Market in the dashboard](/community/starter/market-market.jpg)

## 2. Design it in Studio

Build the whole app in a Studio project: its pages, tabs and look. Use only photos, fonts and icons you own or have the rights to, no other brand's names or logos, and no contact details or outside links in the screens. Buyers can't get refunds, so your screenshots, demo and description must show the template as it is.

## 3. Publish a template

In your designer area, **Publish a template** has seven steps on one page: the Studio project, the title and description in each language, the pictures (your pages drawn as the app draws them), up to three app kinds and tags, the plans, what happens after a plan ends, and **Send for review** with a note to the team. For what happens after a plan ends, choose whether the design stays in the buyer's app without updates, or the app goes back to its previous design; buyers see your choice before they buy.

## 4. The review

Our team reviews a template the first time it's published. It goes from **In review** to **Published**, or back to you as **Changes requested** with the team's notes. Later updates go live without another review: change the design in Studio, then select **Publish the update**, and buyers take it from their My templates page.

## 5. Prices

Offer the plans you like: 1, 3 or 6 months, 1 or 2 years, or lifetime, each at your price in US dollars, from $1 to $10,000, or make the template free. As you type a price, **You get** shows your 75%. A price change reaches only the next purchases.

## 6. Discounts

Under **Discounts** in your designer area, add price drops, flash sales (up to 14 days, with a countdown in the market's flash strip) and coupon codes you give out, each an amount or a percentage off some or all plans. Nothing stacks: a buyer gets the better of the automatic price or their code, and a discounted price is never below $1.

## 7. Your earnings

Yallapp takes 25% of each sale. The 25% includes taxes, the card payment fees and the SWIFT payout fees, the intermediary banks' fees too: you always get exactly 75%. Earnings are paid on the 1st of every month for the sales paid up to the end of the month before, once your balance is USD 250 or more and the review of your details is complete; otherwise the balance carries over to the next month.

Before your first payout, **Earnings** asks for your name as it is on your ID, your country, your ID's type and number and a copy of it, and your bank details. They're used only to verify your identity and pay out your earnings. You can publish before that.

## 8. Your public page

You have a public designer page: your photo, your name and the line about you (shown once our team has looked at them), your templates with their prices and ratings, and the number of your buyers. Your country and links show only if you choose. Buyers who got a template can rate it once, and you can reply once under each rating.

Guides: [Studio Market: buying, applying and selling templates](/docs/studio-market), [Yallapp Studio](/docs/yallapp-studio) and [The Studio editor: every element](/docs/studio-elements).`,
      ar: `في ماركت Studio تصاميم كاملة للتطبيقات صُنعت في Yallapp Studio، من فريقنا ومن المصمّمين. يطبّقها أصحاب التطبيقات على تطبيقاتهم في Studio، ويحصل المصمّمون على مقابل كل عملية بيع. يشرح هذا الدرس كيف تبيع تصاميمك.

## 1. كن مصمّمًا

Studio مجاني للمصمّمين، ولا تحتاج إلى تطبيق أو باقة خاصة بك لتصمّم القوالب (أما نشر تطبيق خاص بك فما زال يحتاج إلى باقة). في ماركت Studio، من لوحة التحكم أو من الموقع الإلكتروني، اختر **ابدأ كمصمم**: اسمك كما يراه المشترون، وعنوانك، والبلد الذي تُصرف لك فيه أرباحك، وشروط المصمّمين في ماركت Studio، ومنها حصة Yallapp البالغة 25%. ثم تُفتح **مساحة المصمم** في لوحة التحكم.

![ماركت Studio في لوحة التحكم](/community/starter/market-market.jpg)

## 2. صمّمه في Studio

ابنِ التطبيق كاملًا في مشروع Studio: صفحاته وتبويباته ومظهره. لا تستخدم إلا الصور والخطوط والأيقونات التي تملكها أو تملك حقوقها، ولا أسماء أو شعارات لعلامة تجارية أخرى، ولا بيانات اتصال أو روابط خارجية في الشاشات. ولا يمكن للمشترين استرداد ما دفعوه، لذا يجب أن تُظهر لقطات الشاشة والعرض التجريبي والوصف القالبَ كما هو.

## 3. انشر قالبًا

في مساحة المصمّم، تضم **انشر تمبلت** سبع خطوات في صفحة واحدة: مشروع Studio، والعنوان والوصف بكل لغة، والصور (صفحاتك مرسومة كما يرسمها التطبيق)، وحتى ثلاثة أنواع من التطبيقات والوسوم، والخطط، وما يحدث بعد انتهاء الخطة، ثم **ابعته للمراجعة** مع ملاحظة للفريق. وفيما يحدث بعد انتهاء الخطة، اختر هل يبقى التصميم في تطبيق المشتري دون تحديثات، أم يعود التطبيق إلى تصميمه السابق؛ ويرى المشترون اختيارك قبل الشراء.

## 4. المراجعة

يراجع فريقنا القالب عند نشره أول مرة. فينتقل من **تحت المراجعة** إلى **منشور**، أو يعود إليك بحالة **مطلوب تعديلات** مع ملاحظات الفريق. أما التحديثات اللاحقة فتُنشر دون مراجعة أخرى: غيّر التصميم في Studio، ثم اختر **انشر التحديث**، فيأخذه المشترون من صفحة قوالبهم.

## 5. الأسعار

اعرض الخطط التي تريدها: 1 أو 3 أو 6 أشهر، أو سنة أو سنتين، أو مدى الحياة، لكلٍّ منها سعرك بالدولار الأمريكي، من 1 إلى 10,000 دولار، أو اجعل القالب مجانيًا. وأثناء كتابة السعر، يعرض **إنت بتاخد** حصتك البالغة 75%. ولا يسري تغيير السعر إلا على المشتريات التالية.

## 6. الخصومات

تحت **الخصومات** في مساحة المصمّم، أضف تخفيضات للسعر، وعروضًا سريعة (حتى 14 يومًا، مع عدّ تنازلي في شريط العروض السريعة في الماركت)، ورموز قسائم توزّعها، لكلٍّ منها مبلغ أو نسبة تُخصم من بعض الخطط أو كلها. ولا يتراكم شيء: يحصل المشتري على الأفضل بين السعر التلقائي ورمزه، ولا يقل السعر بعد الخصم أبدًا عن 1 دولار.

## 7. أرباحك

يأخذ Yallapp ‏25% من كل عملية بيع. وتشمل الـ 25% الضرائب، ورسوم الدفع بالبطاقة، ورسوم تحويل SWIFT، ورسوم البنوك الوسيطة أيضًا: فتحصل دائمًا على 75% بالضبط. وتُصرف الأرباح في اليوم الأول من كل شهر عن المبيعات المدفوعة حتى نهاية الشهر السابق، متى بلغ رصيدك 250 دولارًا أمريكيًا أو أكثر واكتملت مراجعة بياناتك؛ وإلا يُرحَّل الرصيد إلى الشهر التالي.

وقبل أول صرف، تطلب منك **أرباحك** اسمك كما هو في هويتك، وبلدك، ونوع هويتك ورقمها ونسخة منها، وبياناتك البنكية. ولا تُستخدم إلا للتحقق من هويتك وصرف أرباحك. ويمكنك النشر قبل ذلك.

## 8. صفحتك العامة

لديك صفحة مصمّم عامة: صورتك، واسمك، والسطر الذي يعرّف بك (ويظهر بعد أن يطّلع عليه فريقنا)، وقوالبك بأسعارها وتقييماتها، وعدد المشترين منك. ولا يظهر بلدك وروابطك إلا إن اخترت ذلك. ويمكن لمن حصل على قالب أن يقيّمه مرة واحدة، ويمكنك الرد مرة واحدة تحت كل تقييم.

الأدلة: [ماركت Studio: شراء القوالب وتطبيقها وبيعها](/docs/studio-market) و[Yallapp Studio](/docs/yallapp-studio) و[محرر Studio: كل العناصر](/docs/studio-elements).`,
      tr: `Studio Market'te, ekibimizin ve tasarımcıların Yallapp Studio'da yaptığı bütün uygulama tasarımları vardır. Uygulama sahipleri bunları Studio uygulamalarına uygular, tasarımcılar da her satış için ödeme alır. Bu rehber kendi tasarımlarınızı satmayı adım adım anlatır.

## 1. Tasarımcı olun

Studio tasarımcılar için ücretsizdir; şablon tasarlamak için kendinize ait bir uygulamaya ya da pakete ihtiyacınız yoktur (kendi uygulamanızı yayınlamak yine bir paket gerektirir). Studio Market'te, panelinizden ya da web sitesinden **Tasarımcı olun**'u seçin: alıcıların gördüğü adınız, adresiniz, ödeme aldığınız ülke ve Yallapp'ın %25 payı dahil Studio Market tasarımcı koşulları. Panelde **Tasarımcı alanı**'nız açılır.

![Panelde Studio Market](/community/starter/market-market.jpg)

## 2. Studio'da tasarlayın

Uygulamanın tamamını bir Studio projesinde kurun: sayfaları, sekmeleri ve görünümü. Yalnızca sahibi olduğunuz ya da kullanım hakkına sahip olduğunuz fotoğrafları, yazı tiplerini ve simgeleri kullanın; başka bir markanın adı ya da logosu, ekranlarda iletişim bilgisi ya da dış bağlantı olmasın. Alıcılar iade alamaz; bu yüzden ekran görüntüleriniz, demonuz ve açıklamanız şablonu olduğu gibi göstermelidir.

## 3. Bir şablon yayınlayın

Tasarımcı alanınızda **Şablon yayınla** tek sayfada yedi adımdan oluşur: Studio projesi, her dilde başlık ve açıklama, resimler (sayfalarınızın uygulamanın çizdiği gibi hali), en fazla üç uygulama türü ve etiketler, planlar, bir plan bittikten sonra ne olacağı ve ekibe bir notla **İncelemeye gönder**. Bir plan bittikten sonrası için tasarımın alıcının uygulamasında güncelleme almadan mı kalacağını, yoksa uygulamanın önceki tasarımına mı döneceğini seçin; alıcılar seçiminizi satın almadan önce görür.

## 4. İnceleme

Ekibimiz bir şablonu ilk yayınlandığında inceler. Şablon **İncelemede**'den **Yayında**'ya geçer ya da ekibin notlarıyla **Değişiklik istendi** olarak size döner. Sonraki güncellemeler yeniden incelenmeden yayına girer: tasarımı Studio'da değiştirin, ardından **Güncellemeyi yayınla**'yı seçin; alıcılar güncellemeyi şablonlar sayfalarından alır.

## 5. Fiyatlar

İstediğiniz planları sunun: 1, 3 veya 6 ay, 1 veya 2 yıl ya da ömür boyu; her biri ABD doları cinsinden 1 ile 10.000 dolar arasında sizin fiyatınızla. Ya da şablonu ücretsiz yapın. Bir fiyat yazarken **Size kalan** %75'inizi gösterir. Fiyat değişikliği yalnızca sonraki satın almaları etkiler.

## 6. İndirimler

Tasarımcı alanınızdaki **İndirimler** altında fiyat düşüşleri, flaş indirimler (en fazla 14 gün, pazarın flaş şeridinde geri sayımla) ve dağıttığınız kupon kodları ekleyin; her biri bazı ya da tüm planlardan bir tutar veya yüzde düşer. Hiçbiri üst üste binmez: alıcı otomatik fiyatla kodundan hangisi daha iyiyse onu alır ve indirimli fiyat asla 1 doların altına inmez.

## 7. Kazançlarınız

Yallapp her satışın %25'ini alır. Bu %25 vergileri, kartla ödeme ücretlerini, SWIFT ödeme ücretlerini ve aracı bankaların ücretlerini de kapsar: siz her zaman tam %75 alırsınız. Kazançlar her ayın 1'inde, önceki ayın sonuna kadar ödenen satışlar için, bakiyeniz 250 ABD doları veya üzerindeyse ve bilgilerinizin incelemesi tamamlandıysa ödenir; aksi halde bakiye bir sonraki aya devreder.

İlk ödemeden önce **Kazançlar** kimliğinizdeki adınızı, ülkenizi, kimliğinizin türünü, numarasını ve bir kopyasını ve banka bilgilerinizi ister. Bunlar yalnızca kimliğinizi doğrulamak ve kazançlarınızı ödemek için kullanılır. Bundan önce de yayınlayabilirsiniz.

## 8. Herkese açık sayfanız

Herkese açık bir tasarımcı sayfanız vardır: fotoğrafınız, adınız ve hakkınızdaki satır (ekibimiz baktıktan sonra görünür), fiyatları ve puanlarıyla şablonlarınız ve alıcılarınızın sayısı. Ülkeniz ve bağlantılarınız yalnızca siz isterseniz görünür. Bir şablonu alan alıcılar onu bir kez puanlayabilir; siz de her puanın altına bir kez yanıt verebilirsiniz.

Rehberler: [Studio Market: şablon satın almak, uygulamak ve satmak](/docs/studio-market), [Yallapp Studio](/docs/yallapp-studio) ve [Studio düzenleyicisi: tüm öğeler](/docs/studio-elements).`,
    },
  },
];
