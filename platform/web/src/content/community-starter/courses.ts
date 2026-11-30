import type { StarterCourse } from "./types";

/**
 * The team's free Academy courses (an admin can set a price later on the
 * website): lessons as articles with screenshots, and a quiz after the
 * last lesson; passing every lesson and the quiz gives the certificate.
 */
export const STARTER_COURSES: StarterCourse[] = [
  {
    key: "first-studio-app",
    level: "beginner",
    cover: "/community/starter/start-editor.jpg",
    title: { en: "Build your first Studio app", ar: "ابنِ تطبيقك الأول في Studio", tr: "İlk Studio uygulamanızı yapın" },
    summary: {
      en: "From a demo to an app ready for the stores: choosing where to start, the Studio editor, branding, the store listing and your first build.",
      ar: "من عرض تجريبي إلى تطبيق جاهز للمتاجر: اختيار نقطة البداية، ومحرر Studio، والهوية، وصفحة المتجر، وأول عملية بناء.",
      tr: "Bir demodan mağazalara hazır bir uygulamaya: nereden başlanacağı, Studio düzenleyicisi, marka, mağaza sayfası ve ilk derlemeniz.",
    },
    lessons: [
      {
        key: "where-to-start",
        title: { en: "Where to start: a demo or an empty project", ar: "من أين تبدأ: عرض تجريبي أم مشروع فارغ", tr: "Nereden başlamalı: demo mu, boş proje mi" },
        body: {
          en: `After you sign up, **What does your business do?** shows our real demos for each kind of business. Try a demo live, then choose **Create my app** to get all of its pages, photos and entries as your own project.

![What does your business do?](/community/starter/start-business.jpg)

Prefer a blank page? **Start an empty Studio project** opens Studio with nothing in it. Regular apps (built on a website, shop or academy) start with **Start from an empty app**.

Guide: [Yallapp Studio](/docs/yallapp-studio).`,
          ar: `بعد التسجيل تعرض صفحة **ما نشاطك التجاري؟** عروضنا التجريبية الحقيقية لكل نوع من الأنشطة. جرّب العرض مباشرة، ثم اختر **أنشئ تطبيقي** لتحصل على كل صفحاته وصوره ومحتواه مشروعًا خاصًا بك.

![ما نشاطك التجاري؟](/community/starter/start-business.jpg)

تفضّل صفحة بيضاء؟ **البدء بمشروع Studio فارغ** يفتح Studio بلا محتوى. أما التطبيقات العادية (المبنية على موقع أو متجر أو أكاديمية) فتبدأ من **البدء بتطبيق فارغ**.

الدليل: [Yallapp Studio](/docs/yallapp-studio).`,
          tr: `Kaydolduktan sonra **İşletmeniz ne yapıyor?** her işletme türü için gerçek demolarımızı gösterir. Bir demoyu canlı deneyin, ardından tüm sayfalarını, fotoğraflarını ve içeriklerini kendi projeniz olarak almak için **Uygulamamı oluştur**'u seçin.

![İşletmeniz ne yapıyor?](/community/starter/start-business.jpg)

Boş bir sayfa mı istiyorsunuz? **Boş bir Studio projesiyle başla**, Studio'yu içi boş açar. Normal uygulamalar (bir web sitesi, mağaza veya akademiye dayanan) **Boş bir uygulamayla başla** ile başlar.

Rehber: [Yallapp Studio](/docs/yallapp-studio).`,
        },
      },
      {
        key: "the-editor",
        title: { en: "The Studio editor", ar: "محرر Studio", tr: "Studio düzenleyicisi" },
        body: {
          en: `The page sits in the phone in the middle. **Elements**, **Ready sections**, **Templates** and **Page layers** are on one side; the chosen element's settings are on the other.

![The Studio editor](/community/starter/start-editor.jpg)

- **Elements**: Row, Column, Layers, Grid, Slider and Space to lay the page out; Text, Picture, Button, Icon and Divider.
- Colours are set for light and dark mode, and what you design is drawn natively in the Android and iOS app, not shown as a web page.

Guide: [Yallapp Studio](/docs/yallapp-studio).`,
          ar: `تظهر الصفحة داخل الهاتف في الوسط. على أحد الجانبين **العناصر** و**الأقسام الجاهزة** و**القوالب** و**طبقات الصفحة**، وعلى الجانب الآخر إعدادات العنصر المختار.

![محرر Studio](/community/starter/start-editor.jpg)

- **العناصر**: الصف والعمود والطبقات والشبكة والشريط المتحرك والمسافة لترتيب الصفحة؛ والنص والصورة والزر والأيقونة والفاصل.
- تُضبط الألوان للوضعين الفاتح والداكن، وما تصمّمه يُرسم أصليًا في تطبيق Android وiOS، لا كصفحة ويب.

الدليل: [Yallapp Studio](/docs/yallapp-studio).`,
          tr: `Sayfa ortadaki telefonun içindedir. Bir yanda **Öğeler**, **Hazır bölümler**, **Şablonlar** ve **Sayfa katmanları**; diğer yanda seçilen öğenin ayarları vardır.

![Studio düzenleyicisi](/community/starter/start-editor.jpg)

- **Öğeler**: sayfayı düzenlemek için Satır, Sütun, Katmanlar, Izgara, Kaydırıcı ve Boşluk; Metin, Resim, Düğme, Simge ve Ayırıcı.
- Renkler açık ve koyu mod için ayarlanır ve tasarladığınız şey Android ve iOS uygulamasında bir web sayfası olarak değil, yerel olarak çizilir.

Rehber: [Yallapp Studio](/docs/yallapp-studio).`,
        },
      },
      {
        key: "ready-for-the-stores",
        title: { en: "Branding, the store listing and your first build", ar: "الهوية وصفحة المتجر وأول عملية بناء", tr: "Marka, mağaza sayfası ve ilk derlemeniz" },
        body: {
          en: `**Branding** sets the app's name (up to 30 characters), the name under the icon (up to 12), the icon (a 1024 × 1024 PNG without transparency) and the colours.

![Branding](/community/starter/start-branding.jpg)

**Store listing** holds the package name and bundle ID (they can't change once your app is on Google Play), the title, descriptions, support email, privacy policy address and screenshots. Don't show prices or buy buttons in iPhone screenshots.

Then follow your builds on **Builds & downloads**.

![Builds & downloads](/community/starter/start-builds.jpg)

Guides: [The setup steps](/docs/setup-steps) and [Builds and downloads](/docs/builds).`,
          ar: `تضبط **الهوية** اسم التطبيق (حتى 30 حرفًا)، والاسم تحت الأيقونة (حتى 12 حرفًا)، والأيقونة (صورة PNG بقياس 1024 × 1024 بلا شفافية)، والألوان.

![الهوية](/community/starter/start-branding.jpg)

تضم **صفحة المتجر** اسم الحزمة ومعرّف الحزمة لـ iOS (ولا يمكن تغييرهما بعد ظهور تطبيقك على Google Play)، والعنوان، والأوصاف، وبريد الدعم، ورابط سياسة الخصوصية، ولقطات الشاشة. لا تُظهر أسعارًا أو أزرار شراء في لقطات شاشة iPhone.

ثم تابع عمليات البناء في **عمليات البناء والتنزيلات**.

![عمليات البناء والتنزيلات](/community/starter/start-builds.jpg)

الأدلة: [خطوات الإعداد](/docs/setup-steps) و[عمليات البناء والتنزيلات](/docs/builds).`,
          tr: `**Marka**; uygulamanın adını (en fazla 30 karakter), simgenin altındaki adı (en fazla 12), simgeyi (saydamlığı olmayan 1024 × 1024 PNG) ve renkleri belirler.

![Marka](/community/starter/start-branding.jpg)

**Mağaza sayfası**; paket adını ve paket kimliğini (uygulamanız Google Play'e çıktıktan sonra değişemez), başlığı, açıklamaları, destek e-postasını, gizlilik politikası adresini ve ekran görüntülerini içerir. iPhone ekran görüntülerinde fiyat veya satın alma düğmesi göstermeyin.

Ardından derlemelerinizi **Derlemeler ve indirmeler** sayfasında izleyin.

![Derlemeler ve indirmeler](/community/starter/start-builds.jpg)

Rehberler: [Kurulum adımları](/docs/setup-steps) ve [Derlemeler ve indirmeler](/docs/builds).`,
        },
      },
    ],
    quiz: [
      {
        prompt: { en: "When can you start using your account after signing up?", ar: "متى يمكنك استخدام حسابك بعد التسجيل؟", tr: "Kaydolduktan sonra hesabınızı ne zaman kullanabilirsiniz?" },
        options: [
          { en: "At once", ar: "فورًا", tr: "Hemen" },
          { en: "After a week", ar: "بعد أسبوع", tr: "Bir hafta sonra" },
          { en: "Only after choosing a plan", ar: "بعد اختيار الباقة فقط", tr: "Yalnızca plan seçtikten sonra" },
        ],
        answer: 0,
      },
      {
        prompt: { en: "What does Create my app give you when you start from a demo?", ar: "ماذا تمنحك «أنشئ تطبيقي» حين تبدأ من عرض تجريبي؟", tr: "Bir demodan başladığınızda Uygulamamı oluştur size ne verir?" },
        options: [
          { en: "An empty project", ar: "مشروعًا فارغًا", tr: "Boş bir proje" },
          { en: "All of the demo's pages, photos and entries", ar: "كل صفحات العرض وصوره ومحتواه", tr: "Demonun tüm sayfaları, fotoğrafları ve içerikleri" },
          { en: "Only the demo's colours", ar: "ألوان العرض فقط", tr: "Yalnızca demonun renkleri" },
        ],
        answer: 1,
      },
      {
        prompt: { en: "What size is the app icon?", ar: "ما مقاس أيقونة التطبيق؟", tr: "Uygulama simgesi hangi boyuttadır?" },
        options: [
          { en: "512 × 512 pixels", ar: "512 × 512 بكسل", tr: "512 × 512 piksel" },
          { en: "1024 × 1024 pixels, without transparency", ar: "1024 × 1024 بكسل بلا شفافية", tr: "Saydamlığı olmayan 1024 × 1024 piksel" },
          { en: "Any size", ar: "أي مقاس", tr: "Herhangi bir boyut" },
        ],
        answer: 1,
      },
      {
        prompt: { en: "What should iPhone store screenshots not show?", ar: "ما الذي يجب ألا تُظهره لقطات شاشة iPhone في المتجر؟", tr: "iPhone mağaza ekran görüntülerinde ne gösterilmemelidir?" },
        options: [
          { en: "Your app's name", ar: "اسم تطبيقك", tr: "Uygulamanızın adı" },
          { en: "Prices or buy buttons", ar: "الأسعار أو أزرار الشراء", tr: "Fiyatlar veya satın alma düğmeleri" },
          { en: "Your logo", ar: "شعارك", tr: "Logonuz" },
        ],
        answer: 1,
      },
    ],
  },
];
