import type { StarterQuestion } from "./types";

/**
 * The team's official questions on starting an app, Yallapp Studio, publishing,
 * payments, delivery companies and rides. Each answer follows what the product
 * does today (the /docs guides it links, checked against the roadmap's done
 * items), and quotes the dashboard's own labels in each language.
 */
export const QUESTIONS_STUDIO: StarterQuestion[] = [
  // 1. Picking an app type, the demos and "Make it yours".
  {
    key: "app-editor-or-studio",
    section: "general",
    tags: ["app-types", "studio", "getting-started"],
    title: {
      en: "Which app type should I pick, and should it be the App editor or Yallapp Studio?",
      ar: "أي نوع تطبيق أختار، وهل أبدأ في محرر التطبيق أم في Yallapp Studio؟",
      tr: "Hangi uygulama türünü seçmeliyim, Uygulama düzenleyicisi mi yoksa Yallapp Studio mu?",
    },
    body: {
      en: "I'm not sure which kind of app fits my business. What is the difference between the App editor and Yallapp Studio, and can I change the app type later?",
      ar: "لست متأكدًا من نوع التطبيق المناسب لنشاطي. ما الفرق بين محرر التطبيق وYallapp Studio؟ وهل يمكنني تغيير نوع التطبيق لاحقًا؟",
      tr: "İşletmeme hangi tür uygulamanın uyduğundan emin değilim. Uygulama düzenleyicisi ile Yallapp Studio arasındaki fark nedir ve uygulama türünü sonra değiştirebilir miyim?",
    },
    answer: {
      en: `Start from your kind of business: we show you the real apps made for it, and each one says whether it opens in the App editor or in Yallapp Studio.

**1. See the apps made for your business**
On **What does your business do?**, choose your kind of business. **App editor** and **Studio** at the top show each one's demos apart. Not sure? Select **Describe my business** and tell us in a sentence, and we pick the closest app for you, or select **Use my website** to start from your site.

**2. Know the difference**
- **App editor**: quick and simple, with ready pages you fill in, on the regular plans. It makes academies, shops, restaurants and cafés, bookings, clinics, gyms, real estate, news, events and charity apps.
- **Yallapp Studio**: every screen designed your way, element by element, on Studio's own plans. It makes every kind of app Yallapp makes, and bigger apps too: delivery companies with their couriers, rides and taxis, schools, academies with many teachers and apps with many shops.

Both are real Android and iOS apps, and building, the setup steps and publishing on the stores work the same way for both.

**3. Or start empty**
**Start from an empty app** opens the App editor, and **Start an empty Studio project** opens Yallapp Studio.

**4. Changing the app type later**
In the App editor, open **App setup** and choose another type: your next build has the new type's screens. Content made for the old type, like a shop or a bookings setup, doesn't carry over, so go through the **Website** step again.

Guides: [Choose your app type](/docs/app-types) and [Yallapp Studio: design your app freely](/docs/yallapp-studio).`,
      ar: `ابدأ من نوع نشاطك: نعرض لك التطبيقات الحقيقية المصنوعة له، ويوضّح كلٌّ منها هل يُفتح في محرر التطبيق أم في Yallapp Studio.

**1. شاهد التطبيقات المصنوعة لنشاطك**
في صفحة **شغلك إيه؟** اختر نوع نشاطك. ويعرض **محرر التطبيق** و**Studio** في الأعلى العروض التجريبية لكلٍّ منهما على حدة. لست متأكدًا؟ اختر **اوصف شغلي** واكتب لنا جملة عن نشاطك فنختار لك أقرب تطبيق، أو اختر **استخدم موقعي** لتبدأ من موقعك.

**2. اعرف الفرق**
- **محرر التطبيق**: سريع وبسيط، بصفحات جاهزة تملؤها، على الباقات العادية. ويصنع تطبيقات الأكاديميات والمتاجر والمطاعم والمقاهي والحجوزات والعيادات والنوادي الرياضية والعقارات والأخبار والفعاليات والجمعيات الخيرية.
- **Yallapp Studio**: تصمّم فيه كل شاشة على طريقتك، عنصرًا عنصرًا، على باقات Studio الخاصة. ويصنع كل أنواع التطبيقات التي يصنعها Yallapp، وتطبيقات أكبر أيضًا: شركات التوصيل مع مناديبها، والرحلات وسيارات الأجرة، والمدارس، والأكاديميات متعددة المعلّمين، والتطبيقات التي تضم متاجر كثيرة.

وكلاهما تطبيق Android وiOS حقيقي، ويعمل البناء وخطوات الإعداد والنشر على المتاجر بالطريقة نفسها في الاثنين.

**3. أو ابدأ فارغًا**
**ابدأ بتطبيق فاضي** يفتح محرر التطبيق، و**ابدأ مشروع Studio فاضي** يفتح Yallapp Studio.

**4. تغيير نوع التطبيق لاحقًا**
في محرر التطبيق، افتح **إعداد التطبيق** واختر نوعًا آخر: يتضمّن إصدارك التالي شاشات النوع الجديد. ولا ينتقل المحتوى المصنوع للنوع القديم، مثل المتجر أو إعداد الحجوزات، فمُرّ على خطوة **الموقع الإلكتروني** مرة أخرى.

الأدلة: [اختر نوع تطبيقك](/docs/app-types) و[Yallapp Studio: صمّم تطبيقك بحرية](/docs/yallapp-studio).`,
      tr: `İşletme türünüzden başlayın: ona göre yapılmış gerçek uygulamaları gösteririz ve her biri Uygulama düzenleyicisinde mi yoksa Yallapp Studio'da mı açıldığını söyler.

**1. İşletmenize göre yapılmış uygulamaları görün**
**İşletmeniz ne yapıyor?** sayfasında işletme türünüzü seçin. Üstteki **Uygulama düzenleyicisi** ve **Studio**, her birinin demolarını ayrı gösterir. Emin değil misiniz? **İşimi anlatayım**'ı seçip bize bir cümleyle anlatın, size en yakın uygulamayı seçelim; ya da sitenizden başlamak için **Web sitemi kullan**'ı seçin.

**2. Farkı bilin**
- **Uygulama düzenleyicisi**: hızlı ve basit, doldurduğunuz hazır sayfalarla, normal paketlerde. Akademi, mağaza, restoran ve kafe, randevu, klinik, spor salonu, emlak, haber, etkinlik ve bağış uygulamaları yapar.
- **Yallapp Studio**: her ekranı öğe öğe kendi istediğiniz gibi tasarlarsınız, Studio'nun kendi paketlerinde. Yallapp'ın yaptığı her tür uygulamayı ve daha büyük uygulamaları da yapar: kuryeleriyle teslimat şirketleri, yolculuk ve taksi, okullar, çok öğretmenli akademiler ve birçok dükkânı bir araya getiren uygulamalar.

İkisi de gerçek Android ve iOS uygulamalarıdır; derleme, kurulum adımları ve mağazalarda yayınlama ikisinde de aynı şekilde çalışır.

**3. Ya da boş başlayın**
**Boş bir uygulamayla başla** Uygulama düzenleyicisini, **Boş bir Studio projesiyle başla** ise Yallapp Studio'yu açar.

**4. Uygulama türünü sonra değiştirmek**
Uygulama düzenleyicisinde **Uygulama kurulumu**'nu açıp başka bir tür seçin: bir sonraki derlemeniz yeni türün ekranlarını içerir. Eski tür için yapılmış içerik, örneğin bir mağaza ya da randevu kurulumu, aktarılmaz; bu yüzden **Web sitesi** adımından yeniden geçin.

Rehberler: [Uygulama türünüzü seçin](/docs/app-types) ve [Yallapp Studio: uygulamanı özgürce tasarla](/docs/yallapp-studio).`,
    },
  },
  {
    key: "try-demo-make-it-yours",
    section: "studio",
    tags: ["demos", "studio", "getting-started", "templates"],
    title: {
      en: "How do I try a demo live and then turn it into my own app?",
      ar: "كيف أجرّب عرضًا تجريبيًا مباشرة ثم أحوّله إلى تطبيقي الخاص؟",
      tr: "Bir demoyu canlı nasıl denerim ve sonra onu nasıl kendi uygulamama dönüştürürüm?",
    },
    body: {
      en: "I like one of the demo apps. Can I try it properly first, even on my phone, and then start my project from it without building everything again?",
      ar: "أعجبني أحد التطبيقات التجريبية. هل يمكنني تجربته جيدًا أولًا، حتى على هاتفي، ثم أبدأ مشروعي منه دون أن أبني كل شيء من جديد؟",
      tr: "Demo uygulamalardan birini beğendim. Önce, telefonumda bile, düzgünce deneyip sonra her şeyi baştan yapmadan projeme ondan başlayabilir miyim?",
    },
    answer: {
      en: `Yes. Every demo can be tried live first, and **Make it yours** turns it into your own project, with all its pages, photos and entries.

**1. Try it live**
Open a demo from **What does your business do?**, or from **New project** in Yallapp Studio. On the demo's page, the middle phone runs the real demo app. On a computer it starts by itself; on a phone, select **Try it live**. **Open the live app full size** opens it on its own, and **Try it on your phone** gives the demo's download, with a number and code to sign in.

**2. Choose a look**
A Studio demo can have more than one look to start from, and each is the whole app: every page, the bar, the menu and the sign-in. The one you opened is marked **Chosen**; **Choose this look** takes another one.

**3. Make it yours**
Select **Start with this app**. On **Make it yours**, enter **Your app's name**, add **Your logo** (no logo yet? skip it and we make one from your name) and check **Your colour**, taken from your logo. The phone beside it shows your app as you go. Then select **Create my app**.

**4. Your first steps**
Your project opens in Studio's editor, made from the look you chose. **Your first steps** shows what's left: your own entries, your photos on the home page, and the stores. **Tap anything in the app to change it**. The demo's entries are marked as the demo's in your lists, and **Remove the demo's things** takes them all away once yours are in.

You can design and try before you choose a plan; publishing needs one of Studio's plans.

Guides: [Ready sections, templates and Studio's demos](/docs/studio-templates) and [Yallapp Studio: design your app freely](/docs/yallapp-studio).`,
      ar: `نعم. يمكن تجربة كل عرض تجريبي مباشرة أولًا، ثم تحوّله **خلّيه بتاعك** إلى مشروعك الخاص بكل صفحاته وصوره ومحتواه.

**1. جرّبه مباشرة**
افتح عرضًا تجريبيًا من صفحة **شغلك إيه؟** أو من **مشروع جديد** في Yallapp Studio. في صفحة العرض، يشغّل الهاتف الأوسط التطبيق التجريبي الحقيقي. على الكمبيوتر يبدأ وحده، وعلى الهاتف اختر **جرّبه لايف**. ويفتحه **افتح التطبيق الحقيقي بالحجم الكامل** وحده، ويعطيك **جرّبه على موبايلك** رابط تنزيل العرض مع رقم ورمز لتسجيل الدخول.

**2. اختر شكلًا**
قد يكون لتجربة Studio أكثر من شكل تبدأ منه، وكلٌّ منها تطبيق كامل: كل الصفحات والشريط والقائمة وتسجيل الدخول. وعلى الشكل الذي فتحته كلمة **اخترته**، ويأخذ **اختار الشكل ده** شكلًا آخر.

**3. اجعله لك**
اختر **ابدأ بالتطبيق ده**. وفي **خلّيه بتاعك** أدخل **اسم تطبيقك**، وأضف **اللوجو بتاعك** (ليس لديك شعار بعد؟ تخطَّ هذه الخطوة ونصنع لك شعارًا من اسمك)، وراجع **لونك** المأخوذ من شعارك. ويعرض الهاتف المجاور تطبيقك أولًا بأول. ثم اختر **اعمل تطبيقي**.

**4. خطواتك الأولى**
يُفتح مشروعك في محرر Studio مصنوعًا من الشكل الذي اخترته. وتعرض **أول خطواتك** ما تبقّى: محتواك الخاص، وصورك في الصفحة الرئيسية، والمتاجر. **دوس على أي حاجة في التطبيق عشان تغيّرها**. ويظهر محتوى العرض في قوائمك موسومًا بأنه من العرض، ويزيله **شيل حاجات النسخة التجريبية** كله بعد أن تضيف محتواك.

يمكنك التصميم والتجربة قبل اختيار الباقة، أما النشر فيحتاج إلى إحدى باقات Studio.

الأدلة: [الأقسام الجاهزة والقوالب وعروض Studio](/docs/studio-templates) و[Yallapp Studio: صمّم تطبيقك بحرية](/docs/yallapp-studio).`,
      tr: `Evet. Her demo önce canlı denenebilir ve **Kendinizin yapın** onu tüm sayfaları, fotoğrafları ve içerikleriyle kendi projenize dönüştürür.

**1. Canlı deneyin**
Bir demoyu **İşletmeniz ne yapıyor?** sayfasından ya da Yallapp Studio'daki **Yeni proje**'den açın. Demonun sayfasında ortadaki telefon gerçek demo uygulamasını çalıştırır. Bilgisayarda kendiliğinden başlar; telefonda **Canlı deneyin**'i seçin. **Canlı uygulamayı tam boyutta açın** onu tek başına açar, **Telefonunuzda deneyin** ise giriş için bir numara ve kodla birlikte demonun indirme bağlantısını verir.

**2. Bir görünüm seçin**
Bir Studio demosunda başlayabileceğiniz birden fazla görünüm olabilir ve her biri uygulamanın tamamıdır: her sayfa, çubuk, menü ve giriş. Açtığınız görünüm **Seçildi** olarak işaretlidir; **Bu görünümü seç** başka birini alır.

**3. Kendinize uyarlayın**
**Bu uygulamayla başla**'yı seçin. **Kendinizin yapın** ekranında **Uygulamanızın adı**'nı girin, **Logonuz**'u ekleyin (henüz logonuz yok mu? geçin, adınızdan bir tane yaparız) ve logonuzdan alınan **Renginiz**'i kontrol edin. Yandaki telefon uygulamanızı siz ilerledikçe gösterir. Sonra **Uygulamamı oluştur**'u seçin.

**4. İlk adımlarınız**
Projeniz, seçtiğiniz görünümden yapılmış olarak Studio düzenleyicisinde açılır. **İlk adımlarınız** kalanları gösterir: kendi içerikleriniz, ana sayfadaki fotoğraflarınız ve mağazalar. **Değiştirmek için uygulamada herhangi bir şeye dokunun**. Demonun içerikleri listelerinizde demoya ait olarak işaretlidir; sizinkiler eklendiğinde **Demonun şeylerini kaldır** hepsini kaldırır.

Paket seçmeden önce tasarlayıp deneyebilirsiniz; yayınlamak için Studio paketlerinden biri gerekir.

Rehberler: [Hazır bölümler, şablonlar ve Studio'nun demoları](/docs/studio-templates) ve [Yallapp Studio: uygulamanı özgürce tasarla](/docs/yallapp-studio).`,
    },
  },

  // 2. Editing in Yallapp Studio.
  {
    key: "studio-pages-sections-templates",
    section: "studio",
    tags: ["studio", "editor", "templates", "pages"],
    title: {
      en: "How do I add pages in Yallapp Studio and use ready sections and templates?",
      ar: "كيف أضيف صفحات في Yallapp Studio وأستخدم الأقسام الجاهزة والقوالب؟",
      tr: "Yallapp Studio'da nasıl sayfa eklerim ve hazır bölümleri ve şablonları nasıl kullanırım?",
    },
    body: {
      en: "I'm in the Studio editor and want to add a new page to my app without building it element by element. How do pages, ready sections and templates work, and when does my app show the changes?",
      ar: "أنا في محرر Studio وأريد إضافة صفحة جديدة إلى تطبيقي دون بنائها عنصرًا عنصرًا. كيف تعمل الصفحات والأقسام الجاهزة والقوالب؟ ومتى يعرض تطبيقي التغييرات؟",
      tr: "Studio düzenleyicisindeyim ve uygulamama öğe öğe kurmadan yeni bir sayfa eklemek istiyorum. Sayfalar, hazır bölümler ve şablonlar nasıl çalışır ve uygulamam değişiklikleri ne zaman gösterir?",
    },
    answer: {
      en: `Open the editor, add the page, then fill it with a ready section, a whole template or single elements.

**1. Open the editor**
In your project, choose **Open the editor**. The page sits in the phone in the middle; **Elements**, **Ready sections**, **Templates** and **Page layers** are on one side, and the chosen element's settings on the other.

**2. Add a page**
Under **Pages**, type the **Page name** and select **Add the page**.

**3. Fill it**
- **Ready sections** adds a whole part of a page, like a welcome, categories, questions or a contact form. Drag a section onto the page, or click it to add it at the end. Each one is made of ordinary elements you change one by one.
- **Templates** starts the open page from a whole page. Your kind of project's templates come first, its demo marked **Recommended**. The page's elements are replaced, and **Undo** brings them back.
- **Elements**: drag any element and drop it anywhere on the page.
- **Whole designs** changes every page, the header and the look at once: **Replace the whole project's design**, or use it **For the open page only**.

**4. Keep your own**
**Save the page as my own template** keeps a page in **My templates**, for your other pages.

**5. Check it, then publish**
Check the page on a **Small phone**, a **Large phone** and a **Tablet**, in light and dark. The page is saved as you go, and **Preview on the phone** lets you try it on your phone. **Publish** sends it to your app, which shows it the next time it opens: pages need no new build.

Guides: [The Studio editor: every element](/docs/studio-elements) and [Ready sections, templates and Studio's demos](/docs/studio-templates).`,
      ar: `افتح المحرر وأضف الصفحة، ثم املأها بقسم جاهز أو بقالب صفحة كاملة أو بعناصر منفردة.

**1. افتح المحرر**
في مشروعك، اختر **افتح المحرر**. تظهر الصفحة داخل الهاتف في المنتصف، وعلى جانب منه **العناصر** و**أقسام جاهزة** و**تمبلتات** و**طبقات الصفحة**، وعلى الجانب الآخر إعدادات العنصر المختار.

**2. أضف صفحة**
تحت **الصفحات**، اكتب **اسم الصفحة** ثم اختر **ضيف الصفحة**.

**3. املأها**
- **أقسام جاهزة** تضيف جزءًا كاملًا من الصفحة، مثل الترحيب أو الفئات أو الأسئلة أو نموذج التواصل. اسحب القسم إلى الصفحة، أو انقر عليه لإضافته في آخرها. وكل قسم مصنوع من عناصر عادية تغيّرها واحدًا واحدًا.
- **تمبلتات** تبدأ الصفحة المفتوحة من صفحة كاملة. وتأتي قوالب نوع مشروعك أولًا، وعرضه التجريبي موسوم بـ**مُقترح**. وتُستبدل عناصر الصفحة، ويعيدها **تراجع**.
- **العناصر**: اسحب أي عنصر وأفلته في أي مكان من الصفحة.
- **تصاميم كاملة** تغيّر كل الصفحات والرأس والمظهر دفعة واحدة: اختر **غيّر تصميم المشروع كله**، أو استخدمه **للصفحة المفتوحة بس**.

**4. احتفظ بتصاميمك**
**احفظ الصفحة كتمبلت خاص بيك** يحفظ الصفحة في **تمبلتاتي** لتستخدمها في صفحاتك الأخرى.

**5. راجعها ثم انشر**
راجع الصفحة على **تليفون صغير** و**تليفون كبير** و**تابلت**، في الوضعين الفاتح والداكن. تُحفظ الصفحة أثناء العمل، ويتيح لك **معاينة على التليفون** تجربتها على هاتفك. ويرسلها **نشر** إلى تطبيقك، فيعرضها في المرة التالية التي يُفتح فيها: الصفحات لا تحتاج إلى إصدار جديد.

الأدلة: [محرر Studio: كل العناصر](/docs/studio-elements) و[الأقسام الجاهزة والقوالب وعروض Studio](/docs/studio-templates).`,
      tr: `Düzenleyiciyi açın, sayfayı ekleyin, sonra onu hazır bir bölümle, bütün bir şablonla ya da tek tek öğelerle doldurun.

**1. Düzenleyiciyi açın**
Projenizde **Düzenleyiciyi açın**'ı seçin. Sayfa ortadaki telefonun içindedir; bir yanda **Öğeler**, **Hazır bölümler**, **Şablonlar** ve **Sayfa katmanları**, diğer yanda seçili öğenin ayarları bulunur.

**2. Bir sayfa ekleyin**
**Sayfalar** altında **Sayfa adı**'nı yazın ve **Sayfayı ekle**'yi seçin.

**3. Doldurun**
- **Hazır bölümler**, sayfanın bütün bir parçasını ekler: bir karşılama, kategoriler, sorular ya da bir iletişim formu gibi. Bir bölümü sayfaya sürükleyin ya da sona eklemek için tıklayın. Her biri tek tek değiştirdiğiniz sıradan öğelerden oluşur.
- **Şablonlar**, açık sayfayı bütün bir sayfadan başlatır. Önce proje türünüzün şablonları gelir; demosu **Önerilen** olarak işaretlidir. Sayfanın öğeleri değiştirilir ve **Geri al** onları geri getirir.
- **Öğeler**: herhangi bir öğeyi sürükleyip sayfada istediğiniz yere bırakın.
- **Tüm tasarımlar**, her sayfayı, üst bilgiyi ve görünümü bir kerede değiştirir: **Tüm projenin tasarımını değiştir**'i seçin ya da **Yalnızca açık sayfa için** kullanın.

**4. Kendi tasarımlarınızı saklayın**
**Sayfayı kendi şablonum olarak kaydet**, sayfayı diğer sayfalarınız için **Şablonlarım**'da saklar.

**5. Kontrol edin, sonra yayınlayın**
Sayfayı **Küçük telefon**, **Büyük telefon** ve **Tablet** üzerinde, açık ve koyu modda kontrol edin. Sayfa siz çalışırken kaydedilir ve **Telefonda önizle** onu telefonunuzda denemenizi sağlar. **Yayınla** onu uygulamanıza gönderir; uygulama bir sonraki açılışında gösterir: sayfalar yeni bir derleme gerektirmez.

Rehberler: [Studio düzenleyicisi: tüm öğeler](/docs/studio-elements) ve [Hazır bölümler, şablonlar ve Studio'nun demoları](/docs/studio-templates).`,
    },
  },
  {
    key: "studio-colours-tabs-launch-screen",
    section: "design",
    tags: ["studio", "dark-mode", "bottom-tabs", "launch-screen", "design"],
    title: {
      en: "How do I set my Studio app's colours for light and dark mode, its bottom tabs and its launch screen?",
      ar: "كيف أضبط ألوان تطبيقي في Studio للوضعين الفاتح والداكن، وعلامات التبويب السفلية، وشاشة الفتح؟",
      tr: "Studio uygulamamın açık ve koyu mod renklerini, alt sekmelerini ve açılış ekranını nasıl ayarlarım?",
    },
    body: {
      en: "I want my app to look right by day and by night, with my own tabs at the bottom and my own screen while the app opens. Where do I change each of these in Yallapp Studio?",
      ar: "أريد أن يبدو تطبيقي جيدًا نهارًا وليلًا، مع علامات تبويب سفلية خاصة بي وشاشة خاصة بي أثناء فتح التطبيق. أين أغيّر كل ذلك في Yallapp Studio؟",
      tr: "Uygulamamın gündüz de gece de doğru görünmesini, altta kendi sekmelerimin ve uygulama açılırken kendi ekranımın olmasını istiyorum. Bunların her birini Yallapp Studio'da nerede değiştiririm?",
    },
    answer: {
      en: `Colours and tabs are set in the Studio editor, and the launch screen on **Sign-in and account** in your project's menu.

**Colours, by day and by night**
1. In the editor, select an element and open **Design**.
2. Under **Colours**, set its **Background** (a colour, a **Gradient** or a picture behind it) and its **Text colour**.
3. Open **In dark mode** to give the background, the text and the border their own colours by night.
4. Switch the editor between **Light** and **Dark** to check both.
A whole design or a demo's look already comes with a night made for it.

**Bottom tabs**
1. Select the bar at the foot of the phone: its settings open as **Bottom tabs**. You can have up to ten tabs, each with its name and icon. Up to five show in the bar; with more, the fifth becomes More and holds the rest.
2. Under **How the bar looks**, choose its **Design**, from a classic bar to a floating pill or a small dock, and the **Open tab** and **Other tabs** colours.
3. On each page, **Bottom tabs under this page** decides whether the bar shows under it.

**Launch screen**
1. Open **Sign-in and account** and go to **Launch screen**.
2. Choose its **Look**: **Signature**, **Cinema**, **Aurora**, **Editorial** or **Monogram**.
3. Set its **Background** **In light** and **In dark**, its **Logo**, the title and the line under it in each of your app's languages, and the **Loading sign**.
Changes show the next time the app opens, with no new build. The very first second, before the app starts, is the phone's own: your app icon on the main colour, set at the next build.

Pages and tabs reach your app when you select **Publish** in the editor.

Guides: [The Studio editor: every element](/docs/studio-elements) and [Premium elements in Studio](/docs/studio-premium-elements).`,
      ar: `تُضبط الألوان وعلامات التبويب في محرر Studio، وشاشة الفتح في **الدخول والحساب** من قائمة مشروعك.

**الألوان نهارًا وليلًا**
1. في المحرر، اختر عنصرًا وافتح **التصميم**.
2. تحت **الألوان**، اضبط **الخلفية** (لونًا أو **تدرّج** أو صورة خلفه) و**لون الكلام**.
3. افتح **في الوضع الغامق** لتعطي الخلفية والنص والحدود ألوانًا خاصة بالليل.
4. بدّل المحرر بين **فاتح** و**غامق** لتراجع الاثنين.
ويأتي التصميم الكامل أو شكل العرض التجريبي مع وضع ليلي مصنوع له.

**علامات التبويب السفلية**
1. اختر الشريط أسفل الهاتف، فتُفتح إعداداته باسم **المنيو اللي تحت**. يمكنك إضافة حتى عشر علامات تبويب، لكلٍّ منها اسمها وأيقونتها. ويظهر منها في الشريط خمس على الأكثر، وإذا زادت تصبح الخامسة «المزيد» وتضم الباقي.
2. تحت **شكل الشريط**، اختر **الشكل**، من الشريط الكلاسيكي إلى الكبسولة العائمة أو الشريط الصغير في الوسط، ولونَي **التاب المفتوح** و**باقي التابات**.
3. وفي كل صفحة، يحدّد **التابات تحت الصفحة دي** هل يظهر الشريط تحتها.

**شاشة الفتح**
1. افتح **الدخول والحساب** وانتقل إلى **شاشة الفتح**.
2. اختر **الشكل**: **سيجنتشر** أو **سينما** أو **أورورا** أو **مجلة** أو **مونوجرام**.
3. اضبط **الخلفية** **في الفاتح** و**في الغامق**، و**اللوجو**، والعنوان والسطر الذي تحته بكل لغة من لغات تطبيقك، و**علامة التحميل**.
وتظهر التغييرات في المرة التالية التي يُفتح فيها التطبيق، دون إصدار جديد. أما الثانية الأولى قبل أن يبدأ التطبيق فهي خاصة بالهاتف: أيقونة تطبيقك على اللون الأساسي، وتُضبط مع الإصدار التالي.

وتصل الصفحات وعلامات التبويب إلى تطبيقك عندما تختار **نشر** في المحرر.

الأدلة: [محرر Studio: كل العناصر](/docs/studio-elements) و[العناصر المميزة في Studio](/docs/studio-premium-elements).`,
      tr: `Renkler ve sekmeler Studio düzenleyicisinde, açılış ekranı ise projenizin menüsündeki **Giriş ve hesap**'ta ayarlanır.

**Gündüz ve gece renkleri**
1. Düzenleyicide bir öğe seçin ve **Tasarım**'ı açın.
2. **Renkler** altında **Arka plan**'ını (bir renk, bir **Geçiş** ya da arkasında bir resim) ve **Metin rengi**'ni ayarlayın.
3. Arka plana, metne ve kenarlığa gece için kendi renklerini vermek üzere **Koyu modda**'yı açın.
4. İkisini de kontrol etmek için düzenleyiciyi **Açık** ve **Koyu** arasında değiştirin.
Bütün bir tasarım ya da bir demonun görünümü, kendisi için yapılmış bir gece görünümüyle gelir.

**Alt sekmeler**
1. Telefonun altındaki çubuğu seçin: ayarları **Alt sekmeler** olarak açılır. Her biri kendi adı ve simgesiyle en fazla on sekmeniz olabilir. Çubukta en fazla beşi görünür; daha fazlası olunca beşincisi Daha fazla olur ve kalanları tutar.
2. **Çubuğun görünümü** altında, klasik bir çubuktan yüzen bir hapa ya da küçük bir doka kadar **Tasarım**'ını ve **Açık sekme** ile **Diğer sekmeler** renklerini seçin.
3. Her sayfada **Bu sayfanın altında alt sekmeler**, çubuğun o sayfanın altında görünüp görünmeyeceğini belirler.

**Açılış ekranı**
1. **Giriş ve hesap**'ı açın ve **Açılış ekranı**'na gidin.
2. **Görünüm**'ünü seçin: **İmza**, **Sinema**, **Aurora**, **Dergi** ya da **Monogram**.
3. **Arka plan**'ını **Açık modda** ve **Koyu modda**, **Logo**'sunu, uygulamanızın her dilinde başlığı ve altındaki satırı ve **Yükleniyor işareti**'ni ayarlayın.
Değişiklikler, yeni bir derleme olmadan, uygulama bir sonraki açıldığında görünür. Uygulama başlamadan önceki ilk saniye telefonun kendisine aittir: ana renk üzerinde uygulama simgeniz; bir sonraki derlemede ayarlanır.

Sayfalar ve sekmeler, düzenleyicide **Yayınla**'yı seçtiğinizde uygulamanıza ulaşır.

Rehberler: [Studio düzenleyicisi: tüm öğeler](/docs/studio-elements) ve [Studio'nun premium öğeleri](/docs/studio-premium-elements).`,
    },
  },

  // 3. Publishing.
  {
    key: "we-publish-for-you",
    section: "publishing",
    tags: ["publishing", "google-play", "app-store", "developer-accounts"],
    title: {
      en: "Do you publish my app on Google Play and the App Store for me?",
      ar: "هل تنشرون تطبيقي على Google Play وApp Store نيابةً عني؟",
      tr: "Uygulamamı Google Play'de ve App Store'da benim için siz mi yayınlıyorsunuz?",
    },
    body: {
      en: "I've never published an app before. Will Yallapp put it on Google Play and the App Store for me, under whose name, and what do I still have to do myself?",
      ar: "لم أنشر تطبيقًا من قبل. هل يضع Yallapp تطبيقي على Google Play وApp Store نيابةً عني؟ وباسم من؟ وما الذي يبقى عليّ فعله بنفسي؟",
      tr: "Daha önce hiç uygulama yayınlamadım. Yallapp uygulamamı benim için Google Play'e ve App Store'a koyacak mı, kimin adına, ve benim yapmam gereken ne kalıyor?",
    },
    answer: {
      en: `Yes. On every plan we publish your app for you on Google Play, and on the App Store when your plan includes the iPhone app, under your own name and in your own developer accounts.

**1. Open your developer accounts**
Open a Google Play developer account and join the Apple Developer Program. They're yours, and their fees are paid directly to Google and Apple. Open them early: their checks can take from a day to a few weeks. A company also needs a D-U-N-S number.

**2. Choose Publish it for me**
On **Publishing**, choose **Publish it for me** and follow its steps. Give us access in one of two ways:
- invite our publishing email as admin to Play Console and App Store Connect (the page shows the email and the steps), or
- add the Google Play service account key and the App Store Connect API key on the **Publishing** step of **App setup**.
Your request reaches our team once the app's plan is paid. The iPhone app needs a plan that includes it.

**3. Check Ready to submit?**
**Ready to submit?** on **Publishing** checks what the stores check. Each **Needed** item has **Fix it**, which opens the page where you fix it.

**4. We take it from there**
We upload each new build to Google Play, and to TestFlight and App Review for iPhone. Google wants an app's very first release sent by hand in Play Console: until it is, each build waits there as a draft, and our team is told. **Publishing** reads the App Store's review status and emails you when it changes.

Samsung Galaxy Store, Huawei AppGallery and Xiaomi GetApps are yours to publish on: connect them once on **More Android stores**, and every new version goes there by itself.

Guides: [Developer accounts](/docs/developer-accounts), [Publish on Google Play](/docs/google-play), [Publish on the App Store](/docs/app-store) and [Ready to submit: what the stores check](/docs/ready-to-submit).`,
      ar: `نعم. في كل باقة ننشر تطبيقك نيابةً عنك على Google Play، وعلى App Store إن كانت باقتك تشمل تطبيق iPhone، باسمك أنت وفي حسابات المطوّر الخاصة بك.

**1. افتح حسابات المطوّر**
افتح حساب مطوّر على Google Play، وانضم إلى Apple Developer Program. هذه الحسابات ملكك، وتُدفع رسومها مباشرة إلى Google وApple. افتحها مبكرًا، فقد تستغرق مراجعتها من يوم إلى بضعة أسابيع. وتحتاج الشركة أيضًا إلى رقم D-U-N-S.

**2. اختر النشر نيابةً عنك**
في صفحة **النشر**، اختر **انشره بدالي** واتبع خطواته. وامنحنا الوصول بإحدى طريقتين:
- ادعُ بريد فريق النشر لدينا بصلاحية المسؤول إلى Play Console وApp Store Connect (تعرض الصفحة البريد والخطوات)، أو
- أضف مفتاح حساب الخدمة على Google Play ومفتاح App Store Connect API في خطوة **النشر** من **إعداد التطبيق**.
ويصل طلبك إلى فريقنا بعد دفع باقة التطبيق. ويحتاج تطبيق iPhone إلى باقة تتضمّنه.

**3. راجع جاهزية الإرسال**
يتحقق **التطبيق جاهز يتبعت؟** في صفحة **النشر** مما تتحقق منه المتاجر. ولكل بند **مطلوب** زر **صلّحه** الذي يفتح الصفحة التي تصلحه منها.

**4. نتولّى الباقي**
نرفع كل إصدار جديد إلى Google Play، وإلى TestFlight ثم مراجعة App Store لتطبيق iPhone. وتشترط Google إرسال أول إصدار للتطبيق يدويًا من Play Console، وإلى أن يُرسل ينتظر كل إصدار هناك كمسودة ويُبلَّغ فريقنا. وتقرأ صفحة **النشر** حالة المراجعة في App Store وتراسلك بالبريد عند تغيّرها.

أما Samsung Galaxy Store وHuawei AppGallery وXiaomi GetApps فتنشر عليها بنفسك: اربطها مرة واحدة من **متاجر Android تانية**، فيصل إليها كل إصدار جديد تلقائيًا.

الأدلة: [حسابات المطوّرين](/docs/developer-accounts) و[النشر على Google Play](/docs/google-play) و[النشر على App Store](/docs/app-store) و[جاهز للإرسال: ما تتحقق منه المتاجر](/docs/ready-to-submit).`,
      tr: `Evet. Her pakette uygulamanızı sizin için Google Play'de, paketiniz iPhone uygulamasını içeriyorsa App Store'da da kendi adınızla ve kendi geliştirici hesaplarınızda yayınlarız.

**1. Geliştirici hesaplarınızı açın**
Bir Google Play geliştirici hesabı açın ve Apple Developer Program'a katılın. Hesaplar sizindir; ücretleri doğrudan Google'a ve Apple'a ödenir. Erken açın: kontrolleri bir günden birkaç haftaya kadar sürebilir. Bir şirketin ayrıca D-U-N-S numarasına ihtiyacı vardır.

**2. Benim için yayınlayın'ı seçin**
**Yayınlama** sayfasında **Benim için yayınlayın**'ı seçin ve adımlarını izleyin. Bize iki yoldan biriyle erişim verin:
- yayın ekibimizin e-postasını Play Console'a ve App Store Connect'e yönetici olarak davet edin (sayfa e-postayı ve adımları gösterir) ya da
- Google Play hizmet hesabı anahtarını ve App Store Connect API anahtarını **Uygulama kurulumu**'nun **Yayınlama** adımına ekleyin.
Talebiniz, uygulamanın paketi ödendiğinde ekibimize ulaşır. iPhone uygulaması için onu içeren bir paket gerekir.

**3. Göndermeye hazır mı?'yı kontrol edin**
**Yayınlama** sayfasındaki **Göndermeye hazır mı?**, mağazaların kontrol ettiklerini kontrol eder. Her **Gerekli** maddenin, düzelteceğiniz sayfayı açan bir **Düzelt** düğmesi vardır.

**4. Gerisini biz hallederiz**
Her yeni derlemeyi Google Play'e, iPhone için de TestFlight'a ve App Review'a yükleriz. Google, bir uygulamanın ilk sürümünün Play Console'dan elle gönderilmesini ister: gönderilene kadar her derleme orada taslak olarak bekler ve ekibimize haber verilir. **Yayınlama**, App Store'daki inceleme durumunu okur ve değiştiğinde size e-posta gönderir.

Samsung Galaxy Store, Huawei AppGallery ve Xiaomi GetApps'te yayını siz yaparsınız: onları **Diğer Android mağazaları**'ndan bir kez bağlayın, her yeni sürüm oraya kendiliğinden gider.

Rehberler: [Geliştirici hesapları](/docs/developer-accounts), [Google Play'de yayınlayın](/docs/google-play), [App Store'da yayınlayın](/docs/app-store) ve [Göndermeye hazır: mağazaların kontrol ettikleri](/docs/ready-to-submit).`,
    },
  },
  {
    key: "store-listing-screenshots",
    section: "publishing",
    tags: ["publishing", "store-listing", "screenshots"],
    title: {
      en: "What goes into my store listing, and do I have to make the screenshots myself?",
      ar: "ماذا تتضمّن صفحة تطبيقي في المتجر، وهل عليّ إعداد لقطات الشاشة بنفسي؟",
      tr: "Mağaza sayfama neler girer ve ekran görüntülerini kendim mi hazırlamalıyım?",
    },
    body: {
      en: "Google Play and the App Store ask for a title, descriptions, a privacy policy and screenshots. Where do I fill these in, and can Yallapp make the screenshots for me?",
      ar: "يطلب Google Play وApp Store عنوانًا وأوصافًا وسياسة خصوصية ولقطات شاشة. أين أملأ ذلك؟ وهل يمكن لـ Yallapp إعداد لقطات الشاشة نيابةً عني؟",
      tr: "Google Play ve App Store bir başlık, açıklamalar, bir gizlilik politikası ve ekran görüntüleri istiyor. Bunları nerede doldururum ve Yallapp ekran görüntülerini benim için hazırlayabilir mi?",
    },
    answer: {
      en: `You fill in the listing once, on the **Store listing** step, and Yallapp can make the screenshots from your app itself.

**1. Fill in the Store listing step**
In **App setup**, open **Store listing**:
- **Store title** (up to 30 characters), **Short description** (up to 80 characters, shown under the title on Google Play) and **Full description**.
- **Support email** and **Privacy policy URL**: both stores require them. The address must start with https:// and the page must be public.
- Your Android package name and iOS bundle ID: your app's permanent identifiers, like com.yourbrand.app.

**2. Let us make the screenshots**
With **Make them for me** on (it is for new apps), Yallapp takes your store screenshots from your app itself: its real design, content and language, at every size Google Play and the App Store ask for, in each language of your listing. They're made again on their own when your app's look, pages or languages change, and **Make again** makes the whole set now. You can still **Replace** or remove any of them.

**3. Or upload your own**
Google Play takes 2 to 8 phone screenshots, and the App Store up to 10 iPhone screenshots, PNG or JPEG without transparency. **Frame the screenshots** sends each one in a thin phone frame on your app's main colour, with your caption above it.

**4. Keep prices out on iPhone**
Don't show prices or buy buttons in iPhone screenshots, and keep them out of your App Store description too.

**5. Every language**
When your app has more than one language, write the title, descriptions and captions in each. When we publish for you, each new version sends the listing in every language with its screenshots.

Guides: [The setup steps](/docs/setup-steps) and [Ready to submit: what the stores check](/docs/ready-to-submit).`,
      ar: `تملأ صفحة المتجر مرة واحدة في خطوة **صفحة المتجر**، ويستطيع Yallapp إعداد لقطات الشاشة من تطبيقك نفسه.

**1. املأ خطوة صفحة المتجر**
في **إعداد التطبيق**، افتح **صفحة المتجر**:
- **العنوان في المتجر** (حتى 30 حرفًا)، و**الوصف القصير** (حتى 80 حرفًا، ويظهر تحت العنوان في Google Play)، و**الوصف الكامل**.
- **إيميل الدعم** و**لينك سياسة الخصوصية**: يطلبهما المتجران كلاهما. ويجب أن يبدأ العنوان بـ https:// وأن تكون الصفحة عامة.
- اسم حزمة Android ومعرّف حزمة iOS: المعرّفان الدائمان لتطبيقك، مثل com.yourbrand.app.

**2. دعنا نُعدّ لقطات الشاشة**
عند تشغيل **اعملهالي إنت** (وهو مشغّل للتطبيقات الجديدة)، يلتقط Yallapp لقطات المتجر من تطبيقك نفسه: بتصميمه ومحتواه ولغته الحقيقية، وبكل المقاسات التي يطلبها Google Play وApp Store، وبكل لغة من لغات صفحة المتجر. وتُعاد تلقائيًا عند تغيّر مظهر تطبيقك أو صفحاته أو لغاته، ويعيد **اعملها تاني** إعداد المجموعة كلها الآن. ويظل بإمكانك تبديل أي لقطة عبر **غيّر** أو حذفها.

**3. أو ارفع لقطاتك**
يقبل Google Play من 2 إلى 8 لقطات للهاتف، ويقبل App Store حتى 10 لقطات لـ iPhone، بصيغة PNG أو JPEG دون شفافية. ويرسل **حط اللقطات في إطار** كل لقطة داخل إطار هاتف رفيع على اللون الأساسي لتطبيقك، مع تعليقك فوقها.

**4. لا أسعار على iPhone**
لا تعرض أسعارًا أو أزرار شراء في لقطات iPhone، وأبعدها عن وصفك في App Store أيضًا.

**5. كل اللغات**
إذا كان لتطبيقك أكثر من لغة، فاكتب العنوان والأوصاف والتعليقات بكل لغة. وعندما ننشر نيابةً عنك، يرسل كل إصدار جديد صفحة المتجر بكل اللغات مع لقطاتها.

الأدلة: [خطوات الإعداد](/docs/setup-steps) و[جاهز للإرسال: ما تتحقق منه المتاجر](/docs/ready-to-submit).`,
      tr: `Mağaza sayfasını **Mağaza sayfası** adımında bir kez doldurursunuz; Yallapp ekran görüntülerini uygulamanızın kendisinden hazırlayabilir.

**1. Mağaza sayfası adımını doldurun**
**Uygulama kurulumu**'nda **Mağaza sayfası**'nı açın:
- **Mağaza başlığı** (en fazla 30 karakter), **Kısa açıklama** (en fazla 80 karakter, Google Play'de başlığın altında görünür) ve **Tam açıklama**.
- **Destek e-postası** ve **Gizlilik politikası adresi**: iki mağaza da ister. Adres https:// ile başlamalı ve sayfa herkese açık olmalıdır.
- Android paket adınız ve iOS paket kimliğiniz: uygulamanızın kalıcı kimlikleri, örneğin com.yourbrand.app.

**2. Ekran görüntülerini biz hazırlayalım**
**Benim için hazırla** açıkken (yeni uygulamalarda açıktır), Yallapp mağaza ekran görüntülerinizi uygulamanızın kendisinden alır: gerçek tasarımı, içeriği ve diliyle, Google Play'in ve App Store'un istediği her boyutta, mağaza sayfanızın her dilinde. Uygulamanızın görünümü, sayfaları ya da dilleri değiştiğinde kendiliğinden yeniden hazırlanırlar; **Yeniden hazırla** tüm seti şimdi hazırlar. Yine de herhangi birini **Değiştir** ile yenileyebilir ya da kaldırabilirsiniz.

**3. Ya da kendinizinkileri yükleyin**
Google Play 2 ila 8 telefon ekran görüntüsü, App Store en fazla 10 iPhone ekran görüntüsü alır; şeffaflık olmadan PNG ya da JPEG. **Ekran görüntülerini çerçevele**, her birini uygulamanızın ana rengi üzerinde ince bir telefon çerçevesinde, üstünde açıklamanızla gönderir.

**4. iPhone'da fiyat yok**
iPhone ekran görüntülerinde fiyat ya da satın alma düğmesi göstermeyin; App Store açıklamanızın da dışında tutun.

**5. Her dil**
Uygulamanızın birden fazla dili varsa başlığı, açıklamaları ve resim yazılarını her dilde yazın. Sizin için yayınladığımızda her yeni sürüm, mağaza sayfasını her dilde ekran görüntüleriyle birlikte gönderir.

Rehberler: [Kurulum adımları](/docs/setup-steps) ve [Göndermeye hazır: mağazaların kontrol ettikleri](/docs/ready-to-submit).`,
    },
  },
  {
    key: "store-rejected-my-app",
    section: "publishing",
    tags: ["publishing", "store-review", "rejections"],
    title: {
      en: "The store turned my app down. How do I find out why and fix it?",
      ar: "رفض المتجر تطبيقي. كيف أعرف السبب وأصلحه؟",
      tr: "Mağaza uygulamamı reddetti. Nedenini nasıl öğrenir ve nasıl düzeltirim?",
    },
    body: {
      en: "Google Play or the App Store rejected my app. Where can I read the reason in plain words, what are the usual causes, and how does the app go back to the review?",
      ar: "رفض Google Play أو App Store تطبيقي. أين أقرأ السبب بكلمات واضحة؟ وما الأسباب المعتادة؟ وكيف يعود التطبيق إلى المراجعة؟",
      tr: "Google Play ya da App Store uygulamamı reddetti. Nedeni sade bir dille nerede okuyabilirim, olağan nedenler nelerdir ve uygulama incelemeye nasıl geri döner?",
    },
    answer: {
      en: `Open **Publishing**: when Apple or Google turns your app down, it says why in plain words, what to do and where to fix it, with our team's note.

**1. Read the reason**
When we publish for you, **Publishing** reads the App Store's review status and emails you when it changes. A rejection comes with **Fix it**, which opens the page where you fix it, for example **App sign-in** when the reviewers couldn't sign in.

**2. The usual causes**
- **Reviewers couldn't sign in.** On **App sign-in**, set a **Review phone number** or a **Review email address** and a **Review code**: reviewers sign in with them and no message is sent. The App Store gets this sign-in automatically with every build we upload there; on Google Play, our team adds it for you.
- **Missing privacy information.** Add your **Privacy policy URL** on the **Store listing** step, and complete the data safety (Google) and App Privacy (Apple) answers.
- **Not enough content.** Make sure the review account sees real content: products, courses, services or listings. An empty app can be rejected.
- **Purchases on iPhone.** Remove prices and links to buy from your App Store description and screenshots.
- **It looks like a website.** Build your home page from native pages and lists, not a single web page.

Account deletion is always in place: people delete their account in the app, from its account settings.

**3. Back to the review**
Settings and texts reach the app without a build. When the fix changes the app itself, select **Start new build** on **Builds & downloads**: when we publish for you, the new version goes to Google Play and to App Review by itself.

Still stuck? Send us the rejection message on WhatsApp and we'll help you reply.

Guides: [If the store rejects your app](/docs/store-rejections) and [Ready to submit: what the stores check](/docs/ready-to-submit).`,
      ar: `افتح صفحة **النشر**: عندما ترفض Apple أو Google تطبيقك، تذكر الصفحة السبب بكلمات واضحة، وما عليك فعله، ومكان الإصلاح، مع ملاحظة فريقنا.

**1. اقرأ السبب**
عندما ننشر نيابةً عنك، تقرأ صفحة **النشر** حالة المراجعة في App Store وتراسلك بالبريد عند تغيّرها. ويأتي الرفض مع زر **صلّحه** الذي يفتح الصفحة التي تصلحه منها، مثل **تسجيل الدخول في التطبيق** عندما يعجز المراجعون عن تسجيل الدخول.

**2. الأسباب المعتادة**
- **عجز المراجعون عن تسجيل الدخول.** في **تسجيل الدخول في التطبيق**، اضبط **رقم هاتف المراجعة** أو **بريد المراجعة الإلكتروني** مع **رمز المراجعة**: يسجّل المراجعون الدخول بها دون إرسال أي رسالة. ويصل تسجيل الدخول هذا إلى App Store تلقائيًا مع كل إصدار نرفعه إليه، أما في Google Play فيضيفه فريقنا لك.
- **نقص معلومات الخصوصية.** أضف **لينك سياسة الخصوصية** في خطوة **صفحة المتجر**، وأكمل إجابات أمان البيانات (Google) وخصوصية التطبيق (Apple).
- **محتوى غير كافٍ.** تأكد أن حساب المراجعة يرى محتوى حقيقيًا: منتجات أو دورات أو خدمات أو إعلانات. فقد يُرفض التطبيق الفارغ.
- **الشراء على iPhone.** احذف الأسعار وروابط الشراء من وصفك ولقطاتك في App Store.
- **يبدو كموقع إلكتروني.** ابنِ صفحتك الرئيسية من صفحات وقوائم أصلية، لا من صفحة ويب واحدة.

أما حذف الحساب فمتوفر دائمًا: يحذف الناس حساباتهم من داخل التطبيق، من إعدادات الحساب.

**3. العودة إلى المراجعة**
تصل الإعدادات والنصوص إلى التطبيق دون إصدار جديد. وإذا غيّر الإصلاح التطبيق نفسه، فاختر **ابدأ إصدار جديد** في **الإصدارات والتنزيلات**: وعندما ننشر نيابةً عنك، يذهب الإصدار الجديد إلى Google Play وإلى مراجعة App Store تلقائيًا.

ما زلت متعثرًا؟ أرسل لنا رسالة الرفض على WhatsApp وسنساعدك في الرد.

الأدلة: [إذا رفض المتجر تطبيقك](/docs/store-rejections) و[جاهز للإرسال: ما تتحقق منه المتاجر](/docs/ready-to-submit).`,
      tr: `**Yayınlama** sayfasını açın: Apple ya da Google uygulamanızı reddettiğinde, nedenini sade bir dille, ne yapacağınızı ve nerede düzelteceğinizi ekibimizin notuyla birlikte söyler.

**1. Nedeni okuyun**
Sizin için yayınladığımızda **Yayınlama**, App Store'daki inceleme durumunu okur ve değiştiğinde size e-posta gönderir. Bir ret, düzelteceğiniz sayfayı açan **Düzelt** ile gelir; örneğin inceleyenler giriş yapamadıysa **Uygulamada giriş**.

**2. Olağan nedenler**
- **İnceleyenler giriş yapamadı.** **Uygulamada giriş**'te bir **İnceleme telefon numarası** ya da **İnceleme e-posta adresi** ve bir **İnceleme kodu** belirleyin: inceleyenler bunlarla giriş yapar ve hiçbir mesaj gönderilmez. App Store bu girişi oraya yüklediğimiz her derlemeyle kendiliğinden alır; Google Play'de ise ekibimiz sizin için ekler.
- **Eksik gizlilik bilgileri.** **Mağaza sayfası** adımına **Gizlilik politikası adresi**'nizi ekleyin ve veri güvenliği (Google) ile Uygulama Gizliliği (Apple) yanıtlarını tamamlayın.
- **Yeterli içerik yok.** İnceleme hesabının gerçek içerik gördüğünden emin olun: ürünler, kurslar, hizmetler ya da ilanlar. Boş bir uygulama reddedilebilir.
- **iPhone'da satın almalar.** App Store açıklamanızdan ve ekran görüntülerinizden fiyatları ve satın alma bağlantılarını kaldırın.
- **Bir web sitesine benziyor.** Ana sayfanızı tek bir web sayfasından değil, yerel sayfalardan ve listelerden kurun.

Hesap silme her zaman yerindedir: insanlar hesaplarını uygulamada, hesap ayarlarından siler.

**3. İncelemeye geri dönüş**
Ayarlar ve metinler uygulamaya derleme olmadan ulaşır. Düzeltme uygulamanın kendisini değiştiriyorsa **Derlemeler ve indirmeler**'de **Yeni derleme başlat**'ı seçin: sizin için yayınladığımızda yeni sürüm Google Play'e ve App Review'a kendiliğinden gider.

Hâlâ takıldınız mı? Ret mesajını bize WhatsApp'tan gönderin, yanıtlamanıza yardım edelim.

Rehberler: [Mağaza uygulamanızı reddederse](/docs/store-rejections) ve [Göndermeye hazır: mağazaların kontrol ettikleri](/docs/ready-to-submit).`,
    },
  },
  {
    key: "release-update-builds",
    section: "publishing",
    tags: ["publishing", "updates", "builds"],
    title: {
      en: "How do I release an update of my app, and when do I need a new build?",
      ar: "كيف أطلق تحديثًا لتطبيقي، ومتى أحتاج إلى إصدار جديد؟",
      tr: "Uygulamamın güncellemesini nasıl yayınlarım ve ne zaman yeni bir derleme gerekir?",
    },
    body: {
      en: "I changed a few things in my app. Do people get them by themselves, or do I need a new version on the stores? And how do builds and staged releases work?",
      ar: "غيّرت بعض الأشياء في تطبيقي. هل تصل إلى الناس وحدها، أم أحتاج إلى نسخة جديدة على المتاجر؟ وكيف تعمل الإصدارات والإطلاق على مراحل؟",
      tr: "Uygulamamda birkaç şeyi değiştirdim. İnsanlara kendiliğinden mi ulaşır, yoksa mağazalarda yeni bir sürüm mü gerekir? Derlemeler ve aşamalı yayın nasıl çalışır?",
    },
    answer: {
      en: `Most changes reach your app without a new version; a new build is needed only when the app itself changes.

**No build needed**
Pages, texts, prices, content, languages and settings show in the app the next time it opens. In Yallapp Studio, **Publish** in the editor sends your pages.

**When you need a new build**
Your app's name, icon, logo, colours, Firebase files and links change the app itself.
1. Open **Builds & downloads** and select **Start new build**. **Android only** and **iPhone only** build one of the two alone.
2. Anything that would make the build fail shows under **Before your next build**, with what to do and a link to fix it.
3. When we publish for you, the new version goes to Google Play and to App Review by itself, and the page shows each step.

On plans with automatic builds, such as every Studio plan, a save that changes the app itself starts a new build ten minutes after your last save, so several changes go into one build. When Yallapp's own app gets better, your app gets a new build by itself too.

**Release in stages**
**Release in stages** sends a new version to some people first: on Google Play, a share of 1% to 50% of Android users, until you select **Release to everyone**; on the App Store, Apple's phased release over seven days.

**Ask people to update**
Under **Versions people can use**, set a **Minimum version**: older versions stop at an update screen with a button to the store they came from.

**If a version has a problem**
**Rebuild as it was** makes a ready build again with a new version number, and **Go back to this build** puts back what an earlier build had.

Your Android signing key is kept encrypted and never replaced, because every update on Google Play needs the same key.

Guides: [Release an update](/docs/updates) and [Builds and downloads](/docs/builds).`,
      ar: `تصل معظم التغييرات إلى تطبيقك دون نسخة جديدة، ولا تحتاج إلى إصدار جديد إلا عندما يتغيّر التطبيق نفسه.

**دون إصدار جديد**
تظهر الصفحات والنصوص والأسعار والمحتوى واللغات والإعدادات في التطبيق في المرة التالية التي يُفتح فيها. وفي Yallapp Studio، يرسل **نشر** في المحرر صفحاتك.

**متى تحتاج إلى إصدار جديد**
اسم تطبيقك وأيقونته وشعاره وألوانه وملفات Firebase والروابط تغيّر التطبيق نفسه.
1. افتح **الإصدارات والتنزيلات** واختر **ابدأ إصدار جديد**. ويبني **أندرويد بس** و**آيفون بس** أحد التطبيقين وحده.
2. يظهر كل ما قد يُفشل الإصدار تحت **قبل الإصدار الجاي**، مع ما يجب فعله ورابط لإصلاحه.
3. عندما ننشر نيابةً عنك، تذهب النسخة الجديدة إلى Google Play وإلى مراجعة App Store تلقائيًا، وتعرض الصفحة كل خطوة.

وفي الباقات التي فيها إصدارات تلقائية، ومنها كل باقات Studio، يبدأ أي حفظ يغيّر التطبيق نفسه إصدارًا جديدًا بعد عشر دقائق من آخر حفظ، فتدخل التغييرات المتعددة في إصدار واحد. وعندما يتحسّن تطبيق Yallapp نفسه، يحصل تطبيقك على إصدار جديد تلقائيًا أيضًا.

**الإطلاق على مراحل**
يرسل **الإصدار على مراحل** النسخة الجديدة إلى بعض الناس أولًا: في Google Play إلى نسبة من 1% إلى 50% من مستخدمي Android، حتى تختار **طلّعه للكل**؛ وفي App Store عبر الإطلاق التدريجي من Apple على سبعة أيام.

**اطلب من الناس التحديث**
تحت **الإصدارات المسموح باستخدامها**، اضبط **أقل إصدار**: تتوقف النسخ الأقدم عند شاشة تحديث فيها زر إلى المتجر الذي جاءت منه.

**إذا كانت في النسخة مشكلة**
يعيد **اعمل الإصدار تاني زي ما كان** بناء إصدار جاهز برقم نسخة جديد، ويعيد **ارجع للإصدار ده** ما كان في إصدار سابق.

ويُحفظ مفتاح توقيع Android مشفّرًا ولا يُستبدل أبدًا، لأن كل تحديث على Google Play يحتاج إلى المفتاح نفسه.

الأدلة: [إصدار تحديث](/docs/updates) و[الإصدارات والتنزيلات](/docs/builds).`,
      tr: `Değişikliklerin çoğu uygulamanıza yeni bir sürüm olmadan ulaşır; yeni bir derleme yalnızca uygulamanın kendisi değiştiğinde gerekir.

**Derleme gerekmez**
Sayfalar, metinler, fiyatlar, içerik, diller ve ayarlar uygulamada bir sonraki açılışta görünür. Yallapp Studio'da düzenleyicideki **Yayınla** sayfalarınızı gönderir.

**Ne zaman yeni bir derleme gerekir**
Uygulamanızın adı, simgesi, logosu, renkleri, Firebase dosyaları ve bağlantıları uygulamanın kendisini değiştirir.
1. **Derlemeler ve indirmeler**'i açın ve **Yeni derleme başlat**'ı seçin. **Yalnızca Android** ve **Yalnızca iPhone** ikisinden birini tek başına derler.
2. Derlemeyi başarısız kılacak her şey, ne yapılacağı ve düzeltme bağlantısıyla **Bir sonraki derlemeden önce** altında görünür.
3. Sizin için yayınladığımızda yeni sürüm Google Play'e ve App Review'a kendiliğinden gider; sayfa her adımı gösterir.

Her Studio paketi gibi otomatik derlemesi olan paketlerde, uygulamanın kendisini değiştiren bir kayıt, son kaydınızdan on dakika sonra yeni bir derleme başlatır; böylece birkaç değişiklik tek derlemeye girer. Yallapp'ın kendi uygulaması iyileştiğinde uygulamanız da kendiliğinden yeni bir derleme alır.

**Aşamalı yayın**
**Aşamalı yayın**, yeni sürümü önce bazı kişilere gönderir: Google Play'de Android kullanıcılarının %1 ile %50'si arasında bir paya, siz **Herkese yayınla**'yı seçene kadar; App Store'da Apple'ın yedi güne yayılan aşamalı yayınıyla.

**İnsanlardan güncellemelerini isteyin**
**Kullanılabilecek sürümler** altında bir **En düşük sürüm** belirleyin: eski sürümler, geldikleri mağazaya giden bir düğmeyle güncelleme ekranında durur.

**Bir sürümde sorun varsa**
**Olduğu gibi yeniden derle**, hazır bir derlemeyi yeni bir sürüm numarasıyla yeniden yapar; **Bu derlemeye geri dön** ise önceki bir derlemede olanları geri getirir.

Android imzalama anahtarınız şifreli saklanır ve asla değiştirilmez, çünkü Google Play'deki her güncelleme aynı anahtarı ister.

Rehberler: [Bir güncelleme yayınlayın](/docs/updates) ve [Derlemeler ve indirmeler](/docs/builds).`,
    },
  },

  // 4. Payments.
  {
    key: "apple-pay-google-pay",
    section: "payments",
    tags: ["payments", "apple-pay", "google-pay", "stripe"],
    title: {
      en: "Can my customers pay with Apple Pay and Google Pay in my app?",
      ar: "هل يستطيع عملائي الدفع عبر Apple Pay وGoogle Pay في تطبيقي؟",
      tr: "Müşterilerim uygulamamda Apple Pay ve Google Pay ile ödeyebilir mi?",
    },
    body: {
      en: "Many of my customers prefer Apple Pay or Google Pay to typing a card number. Does my Yallapp app support them, and what do I need to set up?",
      ar: "يفضّل كثير من عملائي Apple Pay أو Google Pay على كتابة رقم البطاقة. هل يدعمهما تطبيقي على Yallapp؟ وما الذي أحتاج إلى إعداده؟",
      tr: "Müşterilerimin çoğu kart numarası yazmak yerine Apple Pay ya da Google Pay'i tercih ediyor. Yallapp uygulamam bunları destekliyor mu ve neyi ayarlamam gerekiyor?",
    },
    answer: {
      en: `Yes, through Stripe: when you take card payments with your own Stripe account, customers can pay with Google Pay on Android and Apple Pay on iPhone.

**1. Connect Stripe**
Open **Payments** and connect Stripe with your own keys: the publishable key, the secret key (or a restricted key) and the webhook signing secret, as the page's guide shows. The money goes straight to your own Stripe account; Yallapp takes no share.

**2. Choose Test connection**
**Test connection** checks your keys with Stripe, and Apple Pay and Google Pay are set up with it or with the next card payment. The summary on **Payments** then says whether they're ready, or why not yet, in plain words. With a restricted key, give it Write access to Payment method domains in Stripe.

**3. Add Apple Pay to your iPhone app**
Apple Pay in your iPhone app needs a merchant ID of your own:
1. Create it in your Apple Developer account, like merchant.com.yourshop.app.
2. Add Stripe's Apple Pay certificate for it.
3. Enter it in **Apple Pay merchant ID (optional)**, with your Stripe keys on **Payments**.
4. Build the app again with **Start new build** on **Builds & downloads**.
Without it, the iPhone app shows the card and Google Pay.

**What customers see**
When they pay with Stripe in the app, Stripe's payment sheet opens over it, with the card, Google Pay on Android and Apple Pay on iPhone. The order is marked paid only once the payment is confirmed. On the web payment page, Stripe's card form offers them on the phones and browsers that have them.

Guides: [Card payments with iyzico, Kashier, Fawaterk, Stripe or PayPal](/docs/card-payments) and [Builds and downloads](/docs/builds).`,
      ar: `نعم، عبر Stripe: عندما تتلقى المدفوعات بالبطاقة بحساب Stripe الخاص بك، يستطيع العملاء الدفع عبر Google Pay على Android وApple Pay على iPhone.

**1. اربط Stripe**
افتح **المدفوعات** واربط Stripe بمفاتيحك الخاصة: المفتاح العام، والمفتاح السري (أو مفتاح مقيّد)، وسرّ توقيع webhook، كما يوضّح دليل الصفحة. وتذهب الأموال مباشرة إلى حسابك في Stripe، ولا يأخذ Yallapp أي حصة.

**2. اختر جرّب الاتصال**
يتحقق **جرّب الاتصال** من مفاتيحك لدى Stripe، ويُعدّ Apple Pay وGoogle Pay معه أو مع الدفعة التالية بالبطاقة. ثم يوضّح الملخّص في **المدفوعات** هل هما جاهزان، أو سبب عدم جاهزيتهما بكلمات واضحة. وإذا استخدمت مفتاحًا مقيّدًا، فامنحه في Stripe صلاحية الكتابة على Payment method domains.

**3. أضف Apple Pay إلى تطبيق iPhone**
يحتاج Apple Pay في تطبيق iPhone إلى معرّف تاجر خاص بك:
1. أنشئه في حساب Apple Developer الخاص بك، مثل merchant.com.yourshop.app.
2. أضف إليه شهادة Apple Pay الخاصة بـ Stripe.
3. أدخله في **معرّف تاجر Apple Pay (اختياري)** مع مفاتيح Stripe في **المدفوعات**.
4. ابنِ التطبيق من جديد عبر **ابدأ إصدار جديد** في **الإصدارات والتنزيلات**.
ومن دونه يعرض تطبيق iPhone البطاقة وGoogle Pay.

**ما يراه العملاء**
عندما يدفعون عبر Stripe في التطبيق، تُفتح فوقه نافذة الدفع من Stripe، وفيها البطاقة وGoogle Pay على Android وApple Pay على iPhone. ولا يُعدّ الطلب مدفوعًا إلا بعد تأكيد الدفع. وفي صفحة الدفع على الويب، يعرضهما نموذج البطاقة من Stripe على الهواتف والمتصفحات التي تدعمهما.

الأدلة: [الدفع بالبطاقة عبر iyzico أو Kashier أو Fawaterk أو Stripe أو PayPal](/docs/card-payments) و[الإصدارات والتنزيلات](/docs/builds).`,
      tr: `Evet, Stripe üzerinden: kartla ödemeleri kendi Stripe hesabınızla aldığınızda müşteriler Android'de Google Pay, iPhone'da Apple Pay ile ödeyebilir.

**1. Stripe'ı bağlayın**
**Ödemeler**'i açın ve Stripe'ı, sayfanın rehberinin gösterdiği gibi kendi anahtarlarınızla bağlayın: yayınlanabilir anahtar, gizli anahtar (ya da kısıtlı bir anahtar) ve webhook imzalama sırrı. Para doğrudan kendi Stripe hesabınıza gider; Yallapp pay almaz.

**2. Bağlantıyı test et'i seçin**
**Bağlantıyı test et**, anahtarlarınızı Stripe ile kontrol eder; Apple Pay ve Google Pay bununla ya da bir sonraki kartla ödemeyle kurulur. Ardından **Ödemeler**'deki özet, hazır olup olmadıklarını ya da neden henüz olmadıklarını sade bir dille söyler. Kısıtlı bir anahtar kullanıyorsanız ona Stripe'ta Payment method domains için yazma erişimi verin.

**3. iPhone uygulamanıza Apple Pay ekleyin**
iPhone uygulamanızda Apple Pay için size ait bir satıcı kimliği gerekir:
1. Apple Developer hesabınızda oluşturun, örneğin merchant.com.yourshop.app.
2. Ona Stripe'ın Apple Pay sertifikasını ekleyin.
3. **Ödemeler**'de Stripe anahtarlarınızla birlikte **Apple Pay satıcı kimliği (isteğe bağlı)** alanına girin.
4. Uygulamayı **Derlemeler ve indirmeler**'deki **Yeni derleme başlat** ile yeniden derleyin.
Olmadan iPhone uygulaması kartı ve Google Pay'i gösterir.

**Müşterilerin gördüğü**
Uygulamada Stripe ile ödediklerinde, Stripe'ın ödeme penceresi uygulamanın üzerinde açılır: kart, Android'de Google Pay ve iPhone'da Apple Pay. Sipariş, ödeme onaylandıktan sonra ödendi sayılır. Web'deki ödeme sayfasında Stripe'ın kart formu bunları destekleyen telefon ve tarayıcılarda sunar.

Rehberler: [iyzico, Kashier, Fawaterk, Stripe veya PayPal ile kartla ödemeler](/docs/card-payments) ve [Derlemeler ve indirmeler](/docs/builds).`,
    },
  },
  {
    key: "cash-on-delivery-currencies",
    section: "payments",
    tags: ["payments", "cash-on-delivery", "bank-transfer", "currencies"],
    title: {
      en: "Can customers pay cash on delivery, and which currencies can I use?",
      ar: "هل يستطيع العملاء الدفع نقدًا عند الاستلام، وما العملات التي يمكنني استخدامها؟",
      tr: "Müşteriler kapıda nakit ödeyebilir mi ve hangi para birimlerini kullanabilirim?",
    },
    body: {
      en: "Not all my customers want to pay by card. Can they pay in cash or by bank transfer instead, and how do I choose the currency of my prices?",
      ar: "لا يريد كل عملائي الدفع بالبطاقة. هل يمكنهم الدفع نقدًا أو بالتحويل البنكي بدلًا منها؟ وكيف أختار عملة أسعاري؟",
      tr: "Müşterilerimin hepsi kartla ödemek istemiyor. Bunun yerine nakit ya da banka havalesiyle ödeyebilirler mi ve fiyatlarımın para birimini nasıl seçerim?",
    },
    answer: {
      en: `Yes. Besides cards, customers can pay you directly, in cash or by bank transfer, and the currency is yours to set, as long as your card provider takes it.

**Shops, restaurants, events, gyms and courses without a website**
1. Open **Payments** and go to **Bank transfer and your own method**.
2. For a bank transfer, write your **Bank details**: the bank, the account holder and the IBAN, as customers should see them.
3. For cash on delivery, write it as **Your own method's name**, with **What the customer does**, like "Pay the courier when your order arrives", and the **Days to pay**.
4. Select **Save payment methods**.
The order waits under **Waiting for payment** on **Orders**. When the money arrives, select **Mark as paid** and the order goes ahead like a card payment; if it never comes, select **Cancel order**. Yallapp never sees this money: only you know when it arrived. Donations are paid by card only.

**Delivery companies and rides**
- On **Delivery settings**, under **Payment**, choose **Cash to the courier**, **Card in the app** or both.
- On **Ride settings**, under **How riders pay**, choose **Cash to the driver**, **By card on your payment page, once the ride ends**, or both.

**Currencies**
Your prices are in the currency you set where you set them, like **Currency** on **Delivery settings** and **Ride settings**. Card payments need a currency your provider takes:
- iyzico: TRY, USD or EUR
- Kashier: EGP, USD or EUR
- Fawaterk: EGP, USD, SAR, AED or EUR
- Stripe: TRY, USD, EUR, EGP, SAR or AED
- PayPal: USD or EUR

The **Card payments** box warns you when your prices don't match your provider.

Guides: [Card payments with iyzico, Kashier, Fawaterk, Stripe or PayPal](/docs/card-payments) and [Products, orders and shipping](/docs/store-orders).`,
      ar: `نعم. إلى جانب البطاقات، يستطيع العملاء الدفع لك مباشرة نقدًا أو بالتحويل البنكي، والعملة تختارها أنت ما دام مزوّد الدفع بالبطاقة يقبلها.

**المتاجر والمطاعم والفعاليات والنوادي الرياضية والدورات دون موقع إلكتروني**
1. افتح **المدفوعات** وانتقل إلى **التحويل البنكي وطريقتك الخاصة**.
2. للتحويل البنكي، اكتب **بيانات الحساب البنكي**: البنك واسم صاحب الحساب والـ IBAN كما يجب أن يراها العملاء.
3. للدفع نقدًا عند الاستلام، اكتبه في **اسم طريقتك الخاصة**، مع **ما يفعله العميل**، مثل «ادفع للمندوب عند وصول طلبك»، و**أيام الدفع**.
4. اختر **حفظ طرق الدفع**.
وينتظر الطلب تحت **بانتظار الدفع** في **الطلبات**. وعندما يصل المال، اختر **تحديد كمدفوع** فيمضي الطلب كأنه دُفع بالبطاقة، وإن لم يصل أبدًا فاختر **إلغاء الطلب**. ولا يرى Yallapp هذا المال أبدًا: أنت وحدك تعرف متى وصل. أما التبرعات فتُدفع بالبطاقة فقط.

**شركات التوصيل والرحلات**
- في **إعدادات التوصيل**، تحت **الدفع**، اختر **نقدًا للمندوب** أو **بالبطاقة في التطبيق** أو كليهما.
- في **إعدادات الرحلات**، تحت **طرق دفع الركاب**، اختر **نقدًا للسائق** أو **بالبطاقة على صفحة الدفع الخاصة بك بعد انتهاء الرحلة** أو كليهما.

**العملات**
تكون أسعارك بالعملة التي تضبطها حيث تضع الأسعار، مثل **العملة** في **إعدادات التوصيل** و**إعدادات الرحلات**. ويحتاج الدفع بالبطاقة إلى عملة يقبلها مزوّدك:
- iyzico: TRY أو USD أو EUR
- Kashier: EGP أو USD أو EUR
- Fawaterk: EGP أو USD أو SAR أو AED أو EUR
- Stripe: TRY أو USD أو EUR أو EGP أو SAR أو AED
- PayPal: USD أو EUR

وينبّهك مربع **الدفع بالبطاقة** عندما لا تتوافق أسعارك مع مزوّدك.

الأدلة: [الدفع بالبطاقة عبر iyzico أو Kashier أو Fawaterk أو Stripe أو PayPal](/docs/card-payments) و[المنتجات والطلبات والشحن](/docs/store-orders).`,
      tr: `Evet. Kartların yanında müşteriler size doğrudan, nakit ya da banka havalesiyle ödeyebilir; para birimini de kart sağlayıcınız kabul ettiği sürece siz belirlersiniz.

**Web sitesi olmayan mağazalar, restoranlar, etkinlikler, spor salonları ve kurslar**
1. **Ödemeler**'i açın ve **Banka havalesi ve kendi yönteminiz**'e gidin.
2. Banka havalesi için **Banka bilgileri**'nizi yazın: banka, hesap sahibi ve IBAN, müşterilerin görmesi gerektiği gibi.
3. Kapıda nakit ödeme için bunu **Kendi yönteminizin adı** olarak, **Müşterinin yapacağı** ile birlikte yazın, örneğin "Siparişiniz geldiğinde kuryeye ödeyin", ve **Ödeme süresi (gün)**'nü girin.
4. **Ödeme yöntemlerini kaydet**'i seçin.
Sipariş, **Siparişler**'de **Ödeme bekleniyor** altında bekler. Para geldiğinde **Ödendi olarak işaretle**'yi seçin, sipariş kartla ödenmiş gibi ilerler; hiç gelmezse **Siparişi iptal et**'i seçin. Yallapp bu parayı hiç görmez: ne zaman geldiğini yalnızca siz bilirsiniz. Bağışlar yalnızca kartla ödenir.

**Teslimat şirketleri ve yolculuklar**
- **Teslimat ayarları**'nda, **Ödeme** altında **Kuryeye nakit**, **Uygulamada kartla** ya da ikisini birden seçin.
- **Yolculuk ayarları**'nda, **Yolcular nasıl öder** altında **Sürücüye nakit**, **Yolculuk bitince ödeme sayfanızda kartla** ya da ikisini birden seçin.

**Para birimleri**
Fiyatlarınız, onları belirlediğiniz yerde seçtiğiniz para birimindedir; örneğin **Teslimat ayarları** ve **Yolculuk ayarları**'ndaki **Para birimi**. Kartla ödeme, sağlayıcınızın kabul ettiği bir para birimi ister:
- iyzico: TRY, USD ya da EUR
- Kashier: EGP, USD ya da EUR
- Fawaterk: EGP, USD, SAR, AED ya da EUR
- Stripe: TRY, USD, EUR, EGP, SAR ya da AED
- PayPal: USD ya da EUR

Fiyatlarınız sağlayıcınızla uyuşmadığında **Kartla ödemeler** kutusu sizi uyarır.

Rehberler: [iyzico, Kashier, Fawaterk, Stripe veya PayPal ile kartla ödemeler](/docs/card-payments) ve [Ürünler, siparişler ve kargo](/docs/store-orders).`,
    },
  },

  // 5. Delivery companies and couriers.
  {
    key: "delivery-company-couriers",
    section: "studio",
    tags: ["delivery", "couriers", "studio", "shipments"],
    title: {
      en: "How do I set up a delivery company's app with my own couriers?",
      ar: "كيف أُعدّ تطبيقًا لشركة توصيل مع مناديبي الخاصين؟",
      tr: "Kendi kuryelerimle bir teslimat şirketi uygulamasını nasıl kurarım?",
    },
    body: {
      en: "We run a courier company. Can customers send parcels from our app, and how do we set our prices, add our couriers and decide which app they work in?",
      ar: "نحن شركة مناديب. هل يستطيع العملاء إرسال الطرود من تطبيقنا؟ وكيف نضبط أسعارنا ونضيف مناديبنا ونحدّد التطبيق الذي يعملون فيه؟",
      tr: "Bir kurye şirketi işletiyoruz. Müşteriler uygulamamızdan paket gönderebilir mi; fiyatlarımızı nasıl belirler, kuryelerimizi nasıl ekler ve hangi uygulamada çalışacaklarına nasıl karar veririz?",
    },
    answer: {
      en: `Yes. A delivery company's app is made in Yallapp Studio: customers send parcels in your app, and your couriers work in an app of their own.

**1. Create the project**
In Yallapp Studio, select **New project** and choose a delivery company among **Studio projects only**, or start from Sahm Express, Studio's delivery demo. Delivery companies need no website: shipments, couriers and prices are set in the project's dashboard.

**2. Set your prices and payments**
Open **Delivery settings**:
- **Price a delivery**: **One price**, **By distance** or **By area**, in your **Currency**. Prices are yours.
- **Payment**: **Cash to the courier** and **Card in the app**, into your own payment account.
- **Following a parcel**: its stages, or **Stages and a live map**.
- **Giving out jobs**: **Your team gives each job**, or **Couriers take jobs**.

**3. Choose where your couriers work**
Under **Where your couriers work**, choose your couriers' own app, with your name and logo, built and published next to your customers' app, or **In Yallapp Courier**, Yallapp's own app for couriers, where you build and publish nothing for them. Either way, your customers' app never shows the courier's screens.

**4. Add your couriers**
On **Couriers**, select **Add a courier**: their name, the **Mobile number** they sign in with and their vehicle.

**5. Follow every shipment**
**Shipments** lists every parcel sent from the app. Give a waiting one to a courier, and follow each one to the door.

With your couriers' own app, **Builds & downloads** and the setup show both apps, each with its own builds, store listing and notes for the reviewers. Delivery and couriers, and the couriers' second app, are chosen plan by plan.

Guides: [Yallapp Studio: design your app freely](/docs/yallapp-studio) and [Yallapp Courier for your couriers](/docs/yallapp-courier).`,
      ar: `نعم. يُصنع تطبيق شركة التوصيل في Yallapp Studio: يرسل العملاء طرودهم من تطبيقك، ويعمل مناديبك في تطبيق خاص بهم.

**1. أنشئ المشروع**
في Yallapp Studio، اختر **مشروع جديد** واختر شركة توصيل من بين **مشاريع Studio بس**، أو ابدأ من Sahm Express، العرض التجريبي للتوصيل في Studio. ولا تحتاج شركات التوصيل إلى موقع إلكتروني: تُضبط الشحنات والمناديب والأسعار في لوحة تحكم المشروع.

**2. اضبط أسعارك وطرق الدفع**
افتح **إعدادات التوصيل**:
- **تسعير التوصيل**: **سعر واحد** أو **حسب المسافة** أو **حسب المنطقة**، بـ**العملة** التي تختارها. والأسعار تحدّدها أنت.
- **الدفع**: **نقدًا للمندوب** و**بالبطاقة في التطبيق**، إلى حساب الدفع الخاص بك.
- **متابعة الطرد**: مراحله، أو **المراحل وخريطة مباشرة**.
- **توزيع المهام**: **فريقك يوزّع كل مهمة**، أو **المناديب يأخذون المهام**.

**3. اختر أين يعمل مناديبك**
تحت **أين يعمل مناديبك**، اختر تطبيق مناديبك الخاص باسمك وشعارك، الذي يُبنى ويُنشر بجانب تطبيق عملائك، أو **في Yallapp Courier**، تطبيق Yallapp الخاص بالمناديب، فلا تبني لهم شيئًا ولا تنشره. وفي الحالتين لا يعرض تطبيق عملائك شاشات المندوب أبدًا.

**4. أضف مناديبك**
في **المناديب**، اختر **أضف مندوبًا**: اسمه، و**رقم الجوال** الذي يسجّل الدخول به، ومركبته.

**5. تابع كل شحنة**
تعرض **الشحنات** كل طرد أُرسل من التطبيق. أعطِ الطرد المنتظر لمندوب، وتابع كلًّا منها حتى الباب.

ومع تطبيق مناديبك الخاص، تعرض **الإصدارات والتنزيلات** والإعداد التطبيقين معًا، ولكلٍّ منهما إصداراته وصفحته في المتجر وملاحظاته للمراجعين. ويُختار التوصيل والمناديب، والتطبيق الثاني للمناديب، باقةً باقة.

الأدلة: [Yallapp Studio: صمّم تطبيقك بحرية](/docs/yallapp-studio) و[Yallapp Courier لمناديبك](/docs/yallapp-courier).`,
      tr: `Evet. Bir teslimat şirketinin uygulaması Yallapp Studio'da yapılır: müşteriler paketlerini sizin uygulamanızdan gönderir, kuryeleriniz de kendilerine ait bir uygulamada çalışır.

**1. Projeyi oluşturun**
Yallapp Studio'da **Yeni proje**'yi seçin ve **Yalnızca Studio projeleri** arasından bir teslimat şirketi seçin ya da Studio'nun teslimat demosu Sahm Express'ten başlayın. Teslimat şirketlerinin web sitesine ihtiyacı yoktur: gönderiler, kuryeler ve fiyatlar projenin panelinde ayarlanır.

**2. Fiyatlarınızı ve ödemeleri ayarlayın**
**Teslimat ayarları**'nı açın:
- **Teslimat fiyatı**: **Tek fiyat**, **Mesafeye göre** ya da **Bölgeye göre**, seçtiğiniz **Para birimi**'nde. Fiyatlar sizindir.
- **Ödeme**: **Kuryeye nakit** ve **Uygulamada kartla**, kendi ödeme hesabınıza.
- **Paket takibi**: aşamaları ya da **Aşamalar ve canlı harita**.
- **İş dağıtımı**: **Ekibiniz her işi verir** ya da **Kuryeler işleri alır**.

**3. Kuryelerinizin nerede çalışacağını seçin**
**Kuryeleriniz nerede çalışır** altında, müşteri uygulamanızın yanında derlenip yayınlanan, adınız ve logonuzla kuryelerinizin kendi uygulamasını ya da onlar için hiçbir şey derleyip yayınlamadığınız, Yallapp'ın kuryeler için kendi uygulaması olan **Yallapp Courier'da** seçeneğini seçin. Her iki durumda da müşteri uygulamanız kurye ekranlarını hiç göstermez.

**4. Kuryelerinizi ekleyin**
**Kuryeler**'de **Kurye ekleyin**'i seçin: adı, giriş yapacağı **Cep telefonu** ve aracı.

**5. Her gönderiyi takip edin**
**Gönderiler**, uygulamadan gönderilen her paketi listeler. Bekleyen birini bir kuryeye verin ve her birini kapıya kadar takip edin.

Kuryelerinizin kendi uygulamasıyla **Derlemeler ve indirmeler** ve kurulum iki uygulamayı da gösterir; her birinin kendi derlemeleri, mağaza sayfası ve inceleyiciler için notları vardır. Teslimat ve kuryeler ile kuryeler için ikinci uygulama paketten pakete değişir.

Rehberler: [Yallapp Studio: uygulamanı özgürce tasarla](/docs/yallapp-studio) ve [Kuryeleriniz için Yallapp Courier](/docs/yallapp-courier).`,
    },
  },
  {
    key: "yallapp-courier-sign-in",
    section: "studio",
    tags: ["yallapp-courier", "couriers", "delivery"],
    title: {
      en: "What is Yallapp Courier, and what do my couriers do to start working in it?",
      ar: "ما Yallapp Courier، وماذا يفعل مناديبي ليبدؤوا العمل فيه؟",
      tr: "Yallapp Courier nedir ve kuryelerim onda çalışmaya başlamak için ne yapar?",
    },
    body: {
      en: "I chose Yallapp Courier for my couriers. How do they sign in and get our jobs, and what happens when someone delivers for more than one company?",
      ar: "اخترت Yallapp Courier لمناديبي. كيف يسجّلون الدخول ويحصلون على مهامنا؟ وماذا يحدث إذا كان أحدهم يوصّل لأكثر من شركة؟",
      tr: "Kuryelerim için Yallapp Courier'ı seçtim. Nasıl giriş yapıp işlerimizi alırlar ve biri birden fazla şirkete teslimat yapıyorsa ne olur?",
    },
    answer: {
      en: `Yallapp Courier is Yallapp's own app for couriers: they sign in once, choose your company and work on your jobs, with your name and logo. It is on Google Play, and it is coming to the App Store.

**1. Choose it**
In your delivery project's dashboard, open **Delivery settings** and, under **Where your couriers work**, choose **In Yallapp Courier**.

**2. Add your couriers**
On **Couriers**, add each courier with their name, the mobile number or email they'll sign in with, and their vehicle. **Couriers** shows when each one last signed in to Yallapp Courier.

**3. What a courier does**
1. Downloads Yallapp Courier.
2. Signs in with the mobile number or email you added, and the code they get.
3. Chooses your company.

**4. Their work**
- They go on and off duty, and see the jobs waiting and their own.
- They follow each job's steps: picked up, on the way, delivered, or couldn't deliver, with a reason.
- Each job shows the cash to collect, and they can call the sender or the receiver and get directions in their maps app.
- New jobs reach them as notifications. While a parcel is on the way and its job is open on their screen, the customer sees where it is.

**Several companies**
Someone who delivers for several companies on Yallapp Courier signs in once and switches between them from **Account**. Signing out ends every company's session on that phone.

**Pausing or removing a courier**
A courier you pause or delete on **Couriers** is signed out of your company at once. A courier deletes their own Yallapp Courier account in the app, from **Account**; your list of couriers and your shipments' records stay as they are.

Guide: [Yallapp Courier for your couriers](/docs/yallapp-courier).`,
      ar: `Yallapp Courier هو تطبيق Yallapp الخاص بالمناديب: يسجّلون الدخول إليه مرة واحدة، ويختارون شركتك، ويعملون على مهامك باسمك وشعارك. وهو متاح على Google Play وفي طريقه إلى App Store.

**1. اختره**
في لوحة تحكم مشروع التوصيل، افتح **إعدادات التوصيل** واختر **في Yallapp Courier** تحت **أين يعمل مناديبك**.

**2. أضف مناديبك**
في **المناديب**، أضف كل مندوب باسمه ورقم الجوال أو البريد الإلكتروني الذي سيسجّل الدخول به ومركبته. وتعرض **المناديب** آخر مرة سجّل فيها كلٌّ منهم الدخول إلى Yallapp Courier.

**3. ما يفعله المندوب**
1. ينزّل Yallapp Courier.
2. يسجّل الدخول برقم الجوال أو البريد الإلكتروني الذي أضفته، وبالرمز الذي يصله.
3. يختار شركتك.

**4. عمله**
- يكون في الخدمة أو خارجها، ويرى المهام المنتظرة ومهامه.
- يتابع خطوات كل مهمة: الاستلام، في الطريق، التسليم، أو تعذّر التسليم مع ذكر السبب.
- تعرض كل مهمة المبلغ النقدي المطلوب تحصيله، ويمكنه الاتصال بالمرسل أو المستلم والحصول على الاتجاهات في تطبيق الخرائط.
- تصله المهام الجديدة كإشعارات. وأثناء الطريق، ومع فتح المهمة على شاشته، يرى العميل موقع طرده.

**عدة شركات**
من يوصّل لعدة شركات على Yallapp Courier يسجّل الدخول مرة واحدة وينتقل بينها من **الحساب**. وتسجيل الخروج ينهي جلسات كل الشركات على ذلك الهاتف.

**إيقاف مندوب أو حذفه**
المندوب الذي توقفه أو تحذفه في **المناديب** يُسجَّل خروجه من شركتك فورًا. ويحذف المندوب حسابه على Yallapp Courier من التطبيق، من **الحساب**، وتبقى قائمة مناديبك وسجلات شحناتك كما هي.

الدليل: [Yallapp Courier لمناديبك](/docs/yallapp-courier).`,
      tr: `Yallapp Courier, Yallapp'ın kuryeler için kendi uygulamasıdır: kuryeler ona bir kez giriş yapar, şirketinizi seçer ve adınız ve logonuzla sizin işleriniz üzerinde çalışır. Google Play'de, yakında App Store'da.

**1. Onu seçin**
Teslimat projenizin panelinde **Teslimat ayarları**'nı açın ve **Kuryeleriniz nerede çalışır** altında **Yallapp Courier'da** seçeneğini seçin.

**2. Kuryelerinizi ekleyin**
**Kuryeler**'de her kuryeyi adı, giriş yapacağı cep numarası ya da e-postası ve aracıyla ekleyin. **Kuryeler**, her birinin Yallapp Courier'a en son ne zaman giriş yaptığını gösterir.

**3. Bir kuryenin yaptıkları**
1. Yallapp Courier'ı indirir.
2. Eklediğiniz cep numarası ya da e-posta ve gelen kodla giriş yapar.
3. Şirketinizi seçer.

**4. İşi**
- Görevde olur ya da görev dışı kalır; bekleyen işleri ve kendi işlerini görür.
- Her işin adımlarını izler: teslim alındı, yolda, teslim edildi ya da nedeniyle teslim edilemedi.
- Her iş tahsil edilecek nakdi gösterir; göndereni ya da alıcıyı arayabilir ve harita uygulamasında yol tarifi alabilir.
- Yeni işler bildirim olarak gelir. Paket yoldayken ve iş ekranında açıkken müşteri paketin nerede olduğunu görür.

**Birkaç şirket**
Yallapp Courier'da birkaç şirkete teslimat yapan biri bir kez giriş yapar ve **Hesap**'tan şirketler arasında geçiş yapar. Çıkış yapmak o telefondaki tüm şirketlerin oturumlarını kapatır.

**Bir kuryeyi durdurmak ya da kaldırmak**
**Kuryeler**'de durdurduğunuz ya da sildiğiniz kuryenin şirketinizdeki oturumu hemen kapanır. Kurye, Yallapp Courier hesabını uygulamada **Hesap**'tan siler; kurye listeniz ve gönderilerinizin kayıtları olduğu gibi kalır.

Rehber: [Kuryeleriniz için Yallapp Courier](/docs/yallapp-courier).`,
    },
  },

  // 6. Rides and taxis.
  {
    key: "rides-taxi-app",
    section: "studio",
    tags: ["rides", "taxi", "studio", "drivers"],
    title: {
      en: "Can I make a rides or taxi app with Yallapp, and what do riders get?",
      ar: "هل يمكنني صنع تطبيق رحلات أو سيارات أجرة مع Yallapp، وماذا يحصل عليه الركاب؟",
      tr: "Yallapp ile bir yolculuk ya da taksi uygulaması yapabilir miyim ve yolcular neler elde eder?",
    },
    body: {
      en: "We want an app where people book a ride or a taxi and follow the driver coming to them. Is this possible with Yallapp, and what can riders and drivers do in it?",
      ar: "نريد تطبيقًا يحجز فيه الناس رحلة أو سيارة أجرة ويتابعون السائق القادم إليهم. هل هذا ممكن مع Yallapp؟ وماذا يستطيع الركاب والسائقون فعله فيه؟",
      tr: "İnsanların yolculuk ya da taksi ayırttığı ve kendilerine gelen sürücüyü takip ettiği bir uygulama istiyoruz. Yallapp ile bu mümkün mü ve yolcular ile sürücüler onda neler yapabilir?",
    },
    answer: {
      en: `Yes. Rides and taxi apps are Yallapp Studio projects, with one app for your riders and a separate app for your drivers, both in your name.

**1. Start the project**
In Yallapp Studio, select **New project** and choose rides or taxi, or start from one of Studio's demos: Masar Rides, or Lamha Taxi, a live taxi app with the free taxis around the person on a map. Try each one live first.

**2. What riders do**
- Choose where to go from their position, a maps link or the map, now or for later.
- Pick a vehicle type, each with its fare and how soon it can come.
- Follow the driver coming to them, with the car and a code, then the ride itself.
- Share the ride, and use the emergency button if they need it.
- Pay in cash to the driver or by card, rate the ride and see their rides.
A live taxi project shows the taxis around on a full-screen map.

**3. What drivers do**
Drivers go online in their own app, take one offer at a time, follow each ride's stages, collect the cash and see their earnings by day, week and month. Their app has the driver's screens only, with your name and logo, and your riders' app never shows them. Set it under **Your drivers' app** on **Ride settings**, and build it on **Builds & downloads**, next to your riders' app, each with its own builds, store listing and notes for the reviewers.

**4. Safety**
On **Ride settings**, under **Safety**, you can ask riders to tell the driver a 4-digit code to start the ride, and set the emergency number for the SOS button. Left empty, the button calls the phone's emergency number.

Ride hailing needs a Studio plan that includes it: you can set everything up before, and the app takes rides once it does.

Guides: [Yallapp Studio: design your app freely](/docs/yallapp-studio) and [Ready sections, templates and Studio's demos](/docs/studio-templates).`,
      ar: `نعم. تطبيقات الرحلات وسيارات الأجرة مشاريع في Yallapp Studio، فيها تطبيق لركابك وتطبيق منفصل لسائقيك، وكلاهما باسمك.

**1. ابدأ المشروع**
في Yallapp Studio، اختر **مشروع جديد** واختر الرحلات أو سيارات الأجرة، أو ابدأ من أحد عروض Studio التجريبية: Masar Rides، أو Lamha Taxi، وهو تطبيق سيارات أجرة مباشر يعرض السيارات المتاحة حول الشخص على الخريطة. وجرّب كلًّا منهما مباشرة أولًا.

**2. ما يفعله الركاب**
- يختارون وجهتهم من موقعهم أو من رابط خرائط أو من الخريطة، الآن أو لوقت لاحق.
- يختارون نوع المركبة، ولكلٍّ منها أجرتها ومدة وصولها.
- يتابعون السائق القادم إليهم مع السيارة ورمز، ثم الرحلة نفسها.
- يشاركون الرحلة، ويستخدمون زر الطوارئ عند الحاجة.
- يدفعون نقدًا للسائق أو بالبطاقة، ويقيّمون الرحلة، ويرون رحلاتهم.
ويعرض مشروع سيارات الأجرة المباشر السيارات المحيطة على خريطة بملء الشاشة.

**3. ما يفعله السائقون**
يتصل السائقون بالخدمة في تطبيقهم الخاص، ويتلقّون عرضًا واحدًا في كل مرة، ويتابعون مراحل كل رحلة، ويحصّلون النقود، ويرون أرباحهم باليوم والأسبوع والشهر. وفي تطبيقهم شاشات السائق فقط باسمك وشعارك، ولا يعرضها تطبيق ركابك أبدًا. اضبطه تحت **تطبيق سائقيك** في **إعدادات الرحلات**، وابنِه في **الإصدارات والتنزيلات** بجانب تطبيق ركابك، ولكلٍّ منهما إصداراته وصفحته في المتجر وملاحظاته للمراجعين.

**4. الأمان**
في **إعدادات الرحلات**، تحت **الأمان**، يمكنك أن تطلب من الركاب إخبار السائق برمز من 4 أرقام لبدء الرحلة، وأن تضبط رقم الطوارئ لزر الاستغاثة. وإذا تركته فارغًا، يتصل الزر برقم الطوارئ في الهاتف.

وتحتاج خدمة الرحلات إلى باقة Studio تتضمّنها: يمكنك إعداد كل شيء قبلها، ويبدأ التطبيق في تلقّي الرحلات بمجرد أن تتضمّنها باقتك.

الأدلة: [Yallapp Studio: صمّم تطبيقك بحرية](/docs/yallapp-studio) و[الأقسام الجاهزة والقوالب وعروض Studio](/docs/studio-templates).`,
      tr: `Evet. Yolculuk ve taksi uygulamaları, yolcularınız için bir uygulama ve sürücüleriniz için ayrı bir uygulamayla, ikisi de sizin adınıza olan Yallapp Studio projeleridir.

**1. Projeyi başlatın**
Yallapp Studio'da **Yeni proje**'yi seçin ve yolculuk ya da taksiyi seçin veya Studio'nun demolarından birinden başlayın: Masar Rides ya da kişinin çevresindeki boş taksileri haritada gösteren canlı bir taksi uygulaması olan Lamha Taxi. Her birini önce canlı deneyin.

**2. Yolcuların yaptıkları**
- Gidecekleri yeri konumlarından, bir harita bağlantısından ya da haritadan, şimdi ya da daha sonrası için seçerler.
- Her biri kendi ücreti ve ne kadar sürede gelebileceğiyle bir araç türü seçerler.
- Kendilerine gelen sürücüyü araç ve bir kodla, sonra da yolculuğun kendisini takip ederler.
- Yolculuğu paylaşır, gerekirse acil durum düğmesini kullanırlar.
- Sürücüye nakit ya da kartla öder, yolculuğu puanlar ve yolculuklarını görürler.
Canlı taksi projesi çevredeki taksileri tam ekran haritada gösterir.

**3. Sürücülerin yaptıkları**
Sürücüler kendi uygulamalarında çevrimiçi olur, her seferinde bir teklif alır, her yolculuğun aşamalarını izler, nakdi tahsil eder ve kazançlarını gün, hafta ve aya göre görür. Uygulamalarında yalnızca sürücü ekranları, adınız ve logonuzla bulunur; yolcu uygulamanız bunları hiç göstermez. Onu **Yolculuk ayarları**'nda **Sürücülerinizin uygulaması** altında ayarlayın ve yolcu uygulamanızın yanında **Derlemeler ve indirmeler**'de derleyin; her birinin kendi derlemeleri, mağaza sayfası ve inceleyiciler için notları vardır.

**4. Güvenlik**
**Yolculuk ayarları**'nda **Güvenlik** altında, yolculuğu başlatmak için yolcuların sürücüye 4 haneli bir kod söylemesini isteyebilir ve SOS düğmesi için acil numarayı belirleyebilirsiniz. Boş bırakılırsa düğme telefonun acil numarasını arar.

Yolculuk hizmeti, onu içeren bir Studio paketi gerektirir: her şeyi önceden kurabilirsiniz, paket onu içerdiğinde uygulama yolculuk almaya başlar.

Rehberler: [Yallapp Studio: uygulamanı özgürce tasarla](/docs/yallapp-studio) ve [Hazır bölümler, şablonlar ve Studio'nun demoları](/docs/studio-templates).`,
    },
  },
  {
    key: "rides-drivers-vehicle-fares",
    section: "studio",
    tags: ["rides", "drivers", "fares", "vehicle-types"],
    title: {
      en: "How do I add drivers, vehicle types and fares to my rides app?",
      ar: "كيف أضيف السائقين وأنواع المركبات والأجور إلى تطبيق الرحلات؟",
      tr: "Yolculuk uygulamama sürücüleri, araç türlerini ve ücretleri nasıl eklerim?",
    },
    body: {
      en: "Our rides app is ready to set up. Where do I add our drivers and their documents, set the vehicle types and fares, and see what each driver owes us?",
      ar: "تطبيق الرحلات الخاص بنا جاهز للإعداد. أين أضيف سائقينا ومستنداتهم، وأضبط أنواع المركبات والأجور، وأرى ما يدين به كل سائق لنا؟",
      tr: "Yolculuk uygulamamız kuruluma hazır. Sürücülerimizi ve belgelerini nereye ekler, araç türlerini ve ücretleri nerede belirler ve her sürücünün bize borcunu nerede görürüm?",
    },
    answer: {
      en: `Everything is in your rides project's dashboard: **Vehicle types**, **Drivers**, **Ride settings**, **Rides** and **Statements**.

**1. Vehicle types and fares**
On **Vehicle types**, select **Add a vehicle type**: its name, its **Seats** and its fares: the start, per km, per minute, the smallest fare and waiting per minute. Every amount is yours: Yallapp sets none of them. Until you add one, the app can't take rides.

**2. Drivers**
On **Drivers**, select **Add a driver**: their name, the **Mobile number** they sign in with, their vehicle type, their car, its colour and plate, and a photo riders see when the driver accepts. Under **Documents**, add their licence, the car's registration or insurance; only your team sees them. **Approve** a driver to let them drive, and **Suspend** one when needed.

**3. Ride settings**
- **Currency** and **How riders pay**.
- **Fares**: **Upfront**, or **By the meter** from the distance driven and the minutes.
- **How rides reach drivers**: **Nearest driver first**, or **You give each ride**.
- **Cancelling**: free minutes after a driver accepts, a cancellation fee and the free waiting at the pickup.
- **Your share of each fare (%)**: what you keep of the drivers' fares. You agree it with your drivers; Yallapp takes nothing from it.
- **Where you pick up (optional)** and **Promo codes (optional)**.

**4. Follow the rides**
**Rides** shows every ride asked for in the app, and the drivers online now. Give a waiting ride to a driver with **Give to a driver**, or cancel it.

**5. Statements**
**Statements** shows each driver's completed rides over a period: the fares, your share, the cash they collected and what is owed either way.

Drivers sign in to the drivers' app with the number you added, go online and get ride offers one at a time, nearest first, each with a few seconds to accept.

Guide: [Yallapp Studio: design your app freely](/docs/yallapp-studio).`,
      ar: `كل شيء في لوحة تحكم مشروع الرحلات: **أنواع المركبات** و**السائقون** و**إعدادات الرحلات** و**الرحلات** و**كشوف الحساب**.

**1. أنواع المركبات والأجور**
في **أنواع المركبات**، اختر **إضافة نوع مركبة**: اسمه، و**المقاعد**، وأجوره: البداية، ولكل كيلومتر، ولكل دقيقة، وأقل أجرة، والانتظار لكل دقيقة. وكل المبالغ تحدّدها أنت، ولا يضع Yallapp أيًّا منها. وإلى أن تضيف نوعًا، لا يستطيع التطبيق تلقّي الرحلات.

**2. السائقون**
في **السائقون**، اختر **إضافة سائق**: اسمه، و**رقم الجوال** الذي يسجّل الدخول به، ونوع مركبته، وسيارته ولونها ولوحتها، وصورة يراها الركاب عند قبوله الرحلة. وتحت **المستندات**، أضف رخصته أو استمارة السيارة أو تأمينها، ولا يراها إلا فريقك. واختر **اعتماد** ليبدأ السائق العمل، و**إيقاف** عند الحاجة.

**3. إعدادات الرحلات**
- **العملة** و**طرق دفع الركاب**.
- **الأجرة**: **مسبقة**، أو **بالعدّاد** من المسافة المقطوعة والدقائق.
- **كيف تصل الرحلات إلى السائقين**: **الأقرب أولًا**، أو **أنت تعطي كل رحلة**.
- **الإلغاء**: دقائق الإلغاء المجاني بعد قبول السائق، ورسوم الإلغاء، والانتظار المجاني عند نقطة الانطلاق.
- **حصتك من كل أجرة (%)**: ما تحتفظ به من أجور السائقين. وتتفق عليها مع سائقيك، ولا يأخذ Yallapp منها شيئًا.
- **أماكن الانطلاق (اختياري)** و**رموز الخصم (اختياري)**.

**4. تابع الرحلات**
تعرض **الرحلات** كل رحلة طُلبت في التطبيق، والسائقين المتصلين الآن. أعطِ الرحلة المنتظرة لسائق عبر **أعطها لسائق**، أو ألغِها.

**5. كشوف الحساب**
تعرض **كشوف الحساب** الرحلات المكتملة لكل سائق خلال فترة: الأجور، وحصتك، والنقود التي حصّلها، وما هو مستحق على كل طرف.

ويسجّل السائقون الدخول إلى تطبيق السائقين بالرقم الذي أضفته، ويتصلون بالخدمة، ويتلقّون عروض الرحلات واحدًا تلو الآخر، الأقرب أولًا، ولكلٍّ منها بضع ثوانٍ للقبول.

الدليل: [Yallapp Studio: صمّم تطبيقك بحرية](/docs/yallapp-studio).`,
      tr: `Her şey yolculuk projenizin panelindedir: **Araç türleri**, **Sürücüler**, **Yolculuk ayarları**, **Yolculuklar** ve **Hesap dökümleri**.

**1. Araç türleri ve ücretler**
**Araç türleri**'nde **Araç türü ekle**'yi seçin: adı, **Koltuk** sayısı ve ücretleri: açılış, km başına, dakika başına, en düşük ücret ve dakika başına bekleme. Her tutar sizindir: Yallapp hiçbirini belirlemez. Bir tane ekleyene kadar uygulama yolculuk alamaz.

**2. Sürücüler**
**Sürücüler**'de **Sürücü ekle**'yi seçin: adı, giriş yapacağı **Cep numarası**, araç türü, aracı, rengi ve plakası ve sürücü kabul ettiğinde yolcuların gördüğü bir fotoğraf. **Belgeler** altında ehliyetini, aracın ruhsatını ya da sigortasını ekleyin; bunları yalnızca ekibiniz görür. Bir sürücünün çalışabilmesi için **Onayla**'yı, gerektiğinde **Askıya al**'ı seçin.

**3. Yolculuk ayarları**
- **Para birimi** ve **Yolcular nasıl öder**.
- **Ücretler**: **Önceden** ya da gidilen mesafe ve dakikalardan **Taksimetreyle**.
- **Yolculuklar sürücülere nasıl ulaşır**: **Önce en yakın sürücü** ya da **Her yolculuğu siz verirsiniz**.
- **İptal**: sürücü kabul ettikten sonraki ücretsiz dakikalar, iptal ücreti ve alış noktasında ücretsiz bekleme.
- **Her ücretten payınız (%)**: sürücülerin ücretlerinden sizde kalan. Sürücülerinizle siz kararlaştırırsınız; Yallapp bundan hiçbir şey almaz.
- **Alış yaptığınız yerler (isteğe bağlı)** ve **Promosyon kodları (isteğe bağlı)**.

**4. Yolculukları takip edin**
**Yolculuklar**, uygulamada istenen her yolculuğu ve şu an çevrimiçi sürücüleri gösterir. Bekleyen bir yolculuğu **Bir sürücüye ver** ile bir sürücüye verin ya da iptal edin.

**5. Hesap dökümleri**
**Hesap dökümleri**, her sürücünün bir dönemdeki tamamlanan yolculuklarını gösterir: ücretler, payınız, tahsil ettikleri nakit ve iki taraftan birinin borcu.

Sürücüler, eklediğiniz numarayla sürücü uygulamasına giriş yapar, çevrimiçi olur ve yolculuk tekliflerini birer birer, en yakından başlayarak, her biri için kabul etmeye birkaç saniyeyle alır.

Rehber: [Yallapp Studio: uygulamanı özgürce tasarla](/docs/yallapp-studio).`,
    },
  },
];
