import type { StarterTutorial } from "./types";

/**
 * The team's official tutorials, step by step, with screenshots shot on a
 * local production build (tests/e2e/starter-shots.spec.ts): Yallapp's own
 * demos and a new account, never a customer's data.
 */
export const STARTER_TUTORIALS: StarterTutorial[] = [
  {
    key: "start-sign-up-to-app",
    section: "studio",
    level: "beginner",
    tags: ["getting-started", "studio", "publishing"],
    cover: "/community/starter/start-editor.jpg",
    title: {
      en: "From sign-up to your first app: a complete walkthrough",
      ar: "من التسجيل إلى تطبيقك الأول: جولة كاملة خطوة بخطوة",
      tr: "Kayıttan ilk uygulamanıza: adım adım tam bir rehber",
    },
    summary: {
      en: "Create your account, start from one of Yallapp Studio's demos, make it yours in the editor, and get it ready for the stores.",
      ar: "أنشئ حسابك، وابدأ من أحد العروض التجريبية في Yallapp Studio، واجعله لك في المحرر، ثم جهّزه للمتاجر.",
      tr: "Hesabınızı açın, Yallapp Studio'nun demolarından biriyle başlayın, düzenleyicide kendinize uyarlayın ve mağazalara hazırlayın.",
    },
    body: {
      en: `This walkthrough takes you from a new account to an app that is ready to build and publish. It uses **Sofra**, Studio's food delivery demo, but every demo works the same way.

## 1. Create your account

Open **Create an account**. Enter your full name, email, WhatsApp number with its country code, and a password of at least 10 characters. Your website is optional. Accept the terms and select **Create account**.

![The sign-up page](/community/starter/start-sign-up.jpg)

Your account is active at once: there is nothing to wait for.

## 2. Tell us what your business does

The first page asks **What does your business do?** and shows three steps across the top: **Choose**, **Try it** and **Make it yours**. **Yallapp Studio** comes first: bigger apps for couriers, drivers, schools and many shops, with every screen designed your way, on the Studio plans. Every template it has is there with its picture, each a real app made for that kind of business, and the buttons over them show one kind only. The app editor's types, quick and simple with ready pages you fill in, are under **Other app types** below them. Prefer to start empty? Choose **Start an empty Studio project** or **Start from an empty app**.

![What does your business do?](/community/starter/start-business.jpg)

## 3. Look at a demo first

Open a demo to see its screens and try it live before you choose it.

![A Studio demo before you choose it](/community/starter/start-demo.jpg)

## 4. Make it yours

Give your app its name and select **Create my app**. The project is made with all of the demo's pages, photos and entries.

![Naming your app](/community/starter/start-make.jpg)

## 5. Change anything in the Studio editor

The editor opens with your page in the phone in the middle. **Elements**, **Ready sections**, **Templates** and **Page layers** are on one side, and the chosen element's settings on the other. **Your first steps** sits beside the elements and ticks off as you go: your name, logo and colour (done when you made the app), putting in your own restaurants instead of the demo's samples, your photos on the home page, and putting it on the stores. Fold it away when you don't need it; select **Publish** at the top when you're ready.

![The Studio editor](/community/starter/start-editor.jpg)

## 6. Your project's dashboard

Your Studio project has its own dashboard, with the same pages as a regular app of its kind: for a food delivery app, its restaurants, menu, orders and couriers.

![The project's dashboard](/community/starter/start-project.jpg)

## 7. Branding

In the setup steps, **Branding** sets the app's name (up to 30 characters), the name under the icon (up to 12), the icon (a 1024 × 1024 PNG without transparency), the logo, and the colours of the buttons and of the launch screen.

![Branding](/community/starter/start-branding.jpg)

## 8. Build and publish

Finish the store listing and publishing steps, then follow your builds on **Builds & downloads**. A food delivery project makes two apps: your customers' app and your couriers' app, each with its own store listing and builds. The page also reminds you of any sample entries left from the demo, so you can replace them before the app goes to the stores. You can design and try before you choose a plan; building and publishing need one of Studio's plans.

![Builds & downloads](/community/starter/start-builds.jpg)

Guides: [Create your account](/docs/create-account), [Yallapp Studio](/docs/yallapp-studio), [The setup steps](/docs/setup-steps) and [Builds and downloads](/docs/builds).`,
      ar: `تأخذك هذه الجولة من حساب جديد إلى تطبيق جاهز للبناء والنشر. نستخدم فيها **Sofra**، العرض التجريبي لتطبيق توصيل الطعام في Studio، لكن كل العروض التجريبية تعمل بالطريقة نفسها.

## 1. أنشئ حسابك

افتح **إنشاء حساب**. أدخل اسمك الكامل وبريدك الإلكتروني ورقم WhatsApp مع رمز الدولة وكلمة مرور لا تقل عن 10 أحرف. الموقع الإلكتروني اختياري. وافق على الشروط ثم اختر **إنشاء الحساب**.

![صفحة التسجيل](/community/starter/start-sign-up.jpg)

يصبح حسابك نشطًا فورًا: لا شيء تنتظره.

## 2. أخبرنا بنشاطك التجاري

تسألك الصفحة الأولى **شغلك إيه؟** وتعرض في أعلاها ثلاث خطوات: **اختار** و**جرّب** و**خلّيه بتاعك**. يأتي **Yallapp Studio** أولًا: تطبيقات أكبر للمناديب والسائقين والمدارس والمتاجر الكثيرة، تُصمَّم فيها كل شاشة كما تريد، على باقات Studio. وتجد كل قوالبه بصورها، وكلٌّ منها تطبيق حقيقي صُنع لذلك النوع من الأنشطة، والأزرار فوقها تعرض نوعًا واحدًا فقط. أما أنواع محرر التطبيق، السريعة والسهلة بصفحاتها الجاهزة التي تملؤها، فتجدها تحت **أنواع تطبيقات تانية** أسفلها. وإن فضّلت البدء فارغًا فاختر **ابدأ مشروع Studio فاضي** أو **ابدأ بتطبيق فاضي**.

![شغلك إيه؟](/community/starter/start-business.jpg)

## 3. اطّلع على عرض تجريبي أولًا

افتح عرضًا تجريبيًا لترى شاشاته وتجرّبه مباشرة قبل أن تختاره.

![عرض تجريبي من Studio قبل اختياره](/community/starter/start-demo.jpg)

## 4. اجعله لك

أعطِ تطبيقك اسمه واختر **اعمل تطبيقي**. يُنشأ المشروع بكل صفحات العرض التجريبي وصوره ومحتواه.

![تسمية تطبيقك](/community/starter/start-make.jpg)

## 5. غيّر ما تشاء في محرر Studio

يُفتح المحرر وصفحتك داخل الهاتف في الوسط. على أحد الجانبين **العناصر** و**أقسام جاهزة** و**القوالب** و**طبقات الصفحة**، وعلى الجانب الآخر إعدادات العنصر المختار. تظهر قائمة **أول خطواتك** بجانب العناصر وتُعلَّم كلما تقدّمت: الاسم والشعار واللون (تكتمل حين أنشأت التطبيق)، ثم إضافة مطاعمك بدل عينات العرض التجريبي، ثم صورك في الصفحة الرئيسية، ثم النشر على المتاجر. اطوِها حين لا تحتاج إليها، واختر **نشر** في الأعلى حين تكون جاهزًا.

![محرر Studio](/community/starter/start-editor.jpg)

## 6. لوحة تحكم مشروعك

لمشروع Studio لوحة تحكم خاصة به، فيها الصفحات نفسها التي يملكها تطبيق عادي من نوعه: لتطبيق توصيل الطعام مطاعمه وقائمته وطلباته ومندوبوه.

![لوحة تحكم المشروع](/community/starter/start-project.jpg)

## 7. الهوية

في خطوات الإعداد تضبط **الهوية** اسمَ التطبيق (حتى 30 حرفًا)، والاسم تحت الأيقونة (حتى 12 حرفًا)، والأيقونة (صورة PNG بقياس 1024 × 1024 بلا شفافية)، والشعار، ولون الأزرار ولون شاشة البداية.

![الهوية](/community/starter/start-branding.jpg)

## 8. البناء والنشر

أكمل خطوتي صفحة المتجر والنشر، ثم تابع عمليات البناء في **الإصدارات والتنزيلات**. يُنتج مشروع توصيل الطعام تطبيقين: تطبيق عملائك وتطبيق مندوبيك، لكلٍّ منهما صفحته في المتجر وعمليات بنائه. وتذكّرك الصفحة أيضًا بأي عينات بقيت من العرض التجريبي لتستبدلها قبل أن يصل التطبيق إلى المتاجر. يمكنك التصميم والتجربة قبل اختيار الباقة؛ أما البناء والنشر فيحتاجان إلى إحدى باقات Studio.

![عمليات البناء والتنزيلات](/community/starter/start-builds.jpg)

الأدلة: [أنشئ حسابك](/docs/create-account) و[Yallapp Studio](/docs/yallapp-studio) و[خطوات الإعداد](/docs/setup-steps) و[عمليات البناء والتنزيلات](/docs/builds).`,
      tr: `Bu rehber sizi yeni bir hesaptan derlenmeye ve yayınlanmaya hazır bir uygulamaya götürür. Studio'nun yemek teslimatı demosu **Sofra**'yı kullanıyoruz, ama her demo aynı şekilde çalışır.

## 1. Hesabınızı oluşturun

**Hesap oluşturun** sayfasını açın. Adınızı ve soyadınızı, e-postanızı, ülke koduyla WhatsApp numaranızı ve en az 10 karakterlik bir şifre girin. Web siteniz isteğe bağlıdır. Koşulları kabul edin ve **Hesap oluştur**'u seçin.

![Kayıt sayfası](/community/starter/start-sign-up.jpg)

Hesabınız hemen etkin olur: beklenecek bir şey yoktur.

## 2. İşletmenizin ne yaptığını söyleyin

İlk sayfa **İşletmeniz ne yapıyor?** diye sorar ve üstte üç adım gösterir: **Seçin**, **Deneyin** ve **Kendinizin yapın**. Önce **Yallapp Studio** gelir: kuryeler, sürücüler, okullar ve birçok mağaza için, her ekranı istediğiniz gibi tasarlanan daha büyük uygulamalar; Studio paketlerinde. Bütün şablonları resimleriyle oradadır; her biri o işletme türü için yapılmış gerçek bir uygulamadır ve üstlerindeki düğmeler yalnızca tek bir türü gösterir. Uygulama düzenleyicisinin hazır sayfalarını doldurduğunuz hızlı ve basit türleri ise altta **Diğer uygulama türleri** bölümündedir. Boş başlamayı mı tercih edersiniz? **Boş bir Studio projesiyle başla** ya da **Boş bir uygulamayla başla**'yı seçin.

![İşletmeniz ne yapıyor?](/community/starter/start-business.jpg)

## 3. Önce bir demoya bakın

Bir demoyu açıp ekranlarını görün ve seçmeden önce canlı deneyin.

![Seçmeden önce bir Studio demosu](/community/starter/start-demo.jpg)

## 4. Kendinize uyarlayın

Uygulamanıza adını verin ve **Uygulamamı oluştur**'u seçin. Proje, demonun tüm sayfaları, fotoğrafları ve içerikleriyle oluşturulur.

![Uygulamanıza ad vermek](/community/starter/start-make.jpg)

## 5. Studio düzenleyicisinde her şeyi değiştirin

Düzenleyici, sayfanız ortadaki telefonun içinde açılır. Bir yanda **Öğeler**, **Hazır bölümler**, **Şablonlar** ve **Sayfa katmanları**, diğer yanda seçilen öğenin ayarları vardır. **İlk adımlarınız** öğelerin yanında durur ve ilerledikçe işaretlenir: adınız, logonuz ve renginiz (uygulamayı oluşturduğunuzda tamamlanır), demonun örnekleri yerine kendi restoranlarınızı eklemek, ana sayfadaki fotoğraflarınız ve mağazalarda yayın. Gerek kalmadığında katlayın; hazır olduğunuzda üstteki **Yayınla**'yı seçin.

![Studio düzenleyicisi](/community/starter/start-editor.jpg)

## 6. Projenizin paneli

Studio projenizin kendi paneli vardır ve kendi türündeki normal bir uygulamayla aynı sayfaları içerir: bir yemek teslimatı uygulaması için restoranları, menüsü, siparişleri ve kuryeleri.

![Projenin paneli](/community/starter/start-project.jpg)

## 7. Marka

Kurulum adımlarında **Marka**; uygulamanın adını (en fazla 30 karakter), simgenin altındaki adı (en fazla 12), simgeyi (saydamlığı olmayan 1024 × 1024 PNG), logoyu ve düğmelerin ve açılış ekranının renklerini belirler.

![Marka](/community/starter/start-branding.jpg)

## 8. Derleyin ve yayınlayın

Mağaza sayfası ve yayın adımlarını tamamlayın, ardından derlemelerinizi **Derlemeler ve indirmeler** sayfasında izleyin. Bir yemek teslimatı projesi iki uygulama üretir: müşterilerinizin uygulaması ve kuryelerinizin uygulaması; her birinin kendi mağaza sayfası ve derlemeleri vardır. Sayfa ayrıca demodan kalan örnek kayıtları hatırlatır, böylece uygulama mağazalara çıkmadan önce onları değiştirebilirsiniz. Paket seçmeden önce tasarlayıp deneyebilirsiniz; derlemek ve yayınlamak için Studio paketlerinden biri gerekir.

![Derlemeler ve indirmeler](/community/starter/start-builds.jpg)

Rehberler: [Hesabınızı oluşturun](/docs/create-account), [Yallapp Studio](/docs/yallapp-studio), [Kurulum adımları](/docs/setup-steps) ve [Derlemeler ve indirmeler](/docs/builds).`,
    },
  },
];
