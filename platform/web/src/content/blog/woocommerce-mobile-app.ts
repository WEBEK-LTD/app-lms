import type { BlogPost } from "./types";

/** 322 How a WooCommerce store gets an app its customers shop in: what comes from the store, where people pay, what Apple limits and how it is connected. */
export const woocommerceMobileApp: BlogPost = {
  slug: "woocommerce-mobile-app",
  published: "2026-12-31",
  screen: "store-product",
  related: ["/solutions/store", "/docs/wordpress-plugin", "/docs/yallapp-studio", "/yallapp-studio/flowers", "/pricing", "/demo/studio"],
  text: {
    en: {
      title: "How to choose a WooCommerce mobile app builder for your store",
      metaTitle: "WooCommerce mobile app for your store",
      description: "What a WooCommerce mobile app builder takes from your store, where customers pay, how delivery and orders work, what Apple limits, and how to connect yours.",
      keyword: "WooCommerce mobile app builder",
      intro:
        "A WooCommerce mobile app builder turns the store you already run into an Android and iPhone app under your own name. The app reads products, prices and stock from your website, and customers pay on your own checkout. With Yallapp, you connect the store with a WordPress plugin and design the app in a dashboard; we publish it on Google Play and, on the plans that include the iPhone app, on the App Store.",
      body: `## What does a WooCommerce mobile app builder do?

You keep adding products, changing prices and handling orders in WooCommerce, as you do now. The app is a second door into the same store: it shows what the website has and sends the orders back to it.

The same search brings up two different things:

- **An app for the store owner.** WooCommerce has its own app for this. You manage the store with it, and your customers never see it.
- **An app for your customers.** It has your store's name and icon, people find it in the app stores, and they shop in it. This article is about that one.

## Does your store need an app, or a better mobile website?

An app helps most when the same people come back: flowers for every birthday, coffee beans every month, a clothes shop with new arrivals each week. They open the store from an icon on their phone, and you can reach them with a notification.

If most of your customers find you in a search, buy once and leave, improve your mobile website first. Either way, the app works beside the website and doesn't replace it.

## What comes from your store, and what doesn't?

With Yallapp, the app takes these from WooCommerce:

- products with their categories, options and reviews
- current prices and stock: the cart is priced against your store each time, with your quantity limits
- your coupons: the cart checks the code and your checkout applies it
- customers' orders, with a notification when one is completed, cancelled or refunded
- shipment tracking, if you add it with WooCommerce Shipment Tracking or Advanced Shipment Tracking
- returns, if you allow them: customers ask in the app, and you answer on the order in WooCommerce

The look doesn't come from your theme. You design the app in [Yallapp Studio](/docs/yallapp-studio): place pictures, buttons and lists of your products where you want them, with colours for light and dark mode.

Features added by other plugins don't come by themselves either, whichever app builder you choose. List the plugins your customers actually touch, such as delivery dates, points or product add-ons, and ask about each one by name before you pay. For example, Yallapp's own loyalty points are for shops whose products are kept in Yallapp, not for WooCommerce stores.

## Where do customers pay?

On your own checkout. The app keeps the cart, then opens your store's WooCommerce checkout with the payment methods it offers today. There's no second payment account to open, the money goes where it goes now, and Yallapp takes no cut of your sales. People can check out signed in, or as a guest when your store allows it. Your WooCommerce shipping zones set the shipping price.

Because the checkout is your website's own page, it's as clear or as confusing in the app as it is today. Buy something from your store on a phone before you connect anything, and fix what slows you down.

> Physical products sell on Android and on iPhone. Digital products sell only in the Android app, because the iPhone app follows Apple's rules. If downloads or gift cards are most of your sales, weigh this before you pay for an iPhone app.

## Can customers choose a delivery day or send a gift?

Yes. These are in the Yallapp plugin's settings on your website (plugin 0.4.44 or later), and they matter most to florists, cake shops and gift stores:

- a delivery date, with the days you're closed and how far ahead people can order
- same-day orders until a time you set
- delivery times, each with how many orders it takes and an extra fee if you want one
- a gift checkout: who it's from, who it's for, when, and the message on the card
- a flash sale with a countdown, one at a time

The day, the time, the recipient and the card are on the order in WooCommerce, where your team already works. The guide to [delivery days, gifts and flash sales](/docs/delivery-and-offers) explains each setting, and [the story of a flower shop's app](/yallapp-studio/flowers), designed in Studio, shows them in use.

## How do you connect a WooCommerce store to Yallapp?

You need WordPress 6.0 or later, PHP 7.4 or later, a website on https and WooCommerce switched on. Then:

1. Create an account, open **Yallapp Studio** and select **New project**. Choose **Store**, WordPress as the source of its content, then a template or a blank page.
2. Download the Yallapp plugin from your dashboard, upload it in WordPress under **Plugins** and paste your license key.
3. Look at the plugin's **Compatibility status** card. It should show WooCommerce with its version.
4. In the project's dashboard, open **App setup › Website**, choose **My WordPress site** and enter your address.
5. Add the app's name, icon, logo and colours, then design its pages in the Studio editor.
6. Set a review number with a fixed code, so that Google's and Apple's reviewers can sign in.
7. Start the build, try the Android file on a phone and place a real order.

You can design and try the app before you choose a plan. The preview shows your own products once the plugin is connected and the project's plan is active. An account's first plan, paid by card, starts with 7 days free. During the trial you get the Android file to test with; publishing opens with the first charge. The [plugin guide](/docs/wordpress-plugin) has every step. If your website is more than a store, read [how a WordPress website becomes an app](/blog/turn-wordpress-website-into-an-app).

## What happens at the app stores, and after?

The app is published under your own name, so the [developer accounts](/docs/developer-accounts) are yours, and their fees are paid to Google and Apple. Open them early: their checks can take from a day to a few weeks. We upload the app and every new version for you.

After launch, a new product or price shows the next time the app opens, with no new version. So does a page you change, once you select **Publish** in Studio. Order updates are sent on their own. For an offer, you write a notification in the plugin or send a campaign from the dashboard. On WordPress a campaign goes to everyone who uses the app; you can't pick a group of customers.

To see how it feels, install a shop from our [Studio demos](/demo/studio) on an Android phone; for an iPhone, ask us on WhatsApp. The plans, and which of them include the iPhone app, are on the [pricing page](/pricing), and [what an app costs](/blog/mobile-app-cost) explains what to count besides the plan.`,
      faq: [
        { q: "Is this the same as the WooCommerce app in the app stores?", a: "No. WooCommerce's own app is for the person who runs the store. A customer app has your store's name and icon, and people browse and buy in it." },
        { q: "Do I have to move my products to Yallapp?", a: "No. They stay in WooCommerce, and the app reads them live. You keep changing prices, stock and photos on your website." },
        { q: "Do my customers need a new account?", a: "No. They use the same account as on your website, and by default they sign in with a one-time code sent on WhatsApp. They can also order as a guest if your store allows it." },
        { q: "Can I sell digital products in the iPhone app?", a: "No. Because of Apple's rules, digital products sell only in the Android app. Physical products sell on both." },
        { q: "Can the app be in Arabic or Turkish?", a: "Yes. Yallapp translates the app into both, and the whole app turns right to left in Arabic. Product names and descriptions show as they are written on your website, and your plan decides how many languages one app can have." },
      ],
    },
    ar: {
      title: "تطبيق متجر ووكومرس (WooCommerce): كيف تختاره وتربطه بموقعك؟",
      metaTitle: "تطبيق متجر ووكومرس (WooCommerce) لعملائك",
      description: "كيف يعمل تطبيق متجر ووكومرس: ما الذي يأتي من موقعك، وأين يدفع العميل، ومواعيد التوصيل والهدايا، وما لا يُباع على iPhone، وخطوات الربط والنشر.",
      keyword: "تطبيق متجر ووكومرس",
      intro:
        "تطبيق متجر ووكومرس (WooCommerce) هو تطبيق لعملائك على Android وiPhone يحمل اسم متجرك: يعرض منتجات موقعك بأسعارها ومخزونها، ويدفع العميل عبر صفحة الدفع التي في متجرك اليوم. ومع Yallapp تثبّت إضافة على موقعك في ووردبريس (WordPress)، وتصمّم التطبيق من لوحة التحكم، وننشره نحن على Google Play، وعلى App Store في الباقات التي تتضمن تطبيق iPhone.",
      body: `## ما هو تطبيق متجر ووكومرس؟

يبقى موقعك هو المكان الذي تدير منه المتجر. تضيف المنتج، وتغيّر السعر، وتتابع الطلب في ووكومرس كما تفعل الآن. أما التطبيق فباب آخر إلى المتجر نفسه: يعرض ما في الموقع، وتصل طلباته إلى الموقع.

وعند البحث ستجد نوعين مختلفين، فتأكد أيهما أمامك:

- **تطبيق لصاحب المتجر.** لدى WooCommerce تطبيق خاص بذلك، تدير به متجرك من هاتفك، ولا يراه عملاؤك.
- **تطبيق لعملائك.** يحمل اسم متجرك وأيقونته، ويجده الناس في متاجر التطبيقات ويشترون منه. وهذا هو موضوع المقال.

## هل يحتاج متجرك إلى تطبيق؟

يفيد التطبيق أكثر حين يعود العميل نفسه: محل زهور في الرياض يطلب منه الناس في كل مناسبة، أو متجر قهوة في القاهرة يشتري منه العميل كل شهر، أو متجر عبايات في الكويت تصله تشكيلة جديدة كل أسبوع. يفتح العميل متجرك من أيقونة على هاتفه، وتستطيع أن تراسله بإشعار.

أما إن كان معظم عملائك يصلون من البحث ويشترون مرة واحدة، فابدأ بتحسين موقعك على شاشة الجوّال. والتطبيق في كل الأحوال لا يحلّ محل الموقع، بل يعمل بجانبه وبالمنتجات نفسها.

## ما الذي يأتي من متجرك، وما الذي لا يأتي؟

مع Yallapp يأخذ التطبيق من ووكومرس ما يلي:

- المنتجات بأقسامها وخياراتها وتقييماتها
- السعر والمخزون الحاليين: يُعاد حساب السلة من متجرك في كل مرة، مع حدود الكميات التي وضعتها
- كوبوناتك: تتحقق السلة من الرمز، وتطبّقه صفحة الدفع في موقعك
- طلبات العميل، مع إشعار حين يكتمل الطلب أو يُلغى أو يُسترد مبلغه
- تتبّع الشحنة، إن كنت تضيفه عبر WooCommerce Shipment Tracking أو Advanced Shipment Tracking
- الإرجاع إن سمحت به: يطلبه العميل من التطبيق، وتردّ عليه من الطلب نفسه في ووكومرس

أما الشكل فلا يأتي من قالب موقعك. تصمّم التطبيق في [Yallapp Studio](/docs/yallapp-studio): تبدأ من قالب جاهز أو من صفحة فارغة، ثم تضع الصور والأزرار وقوائم منتجاتك حيث تريد، بألوان للوضعين الفاتح والداكن.

والوظائف التي تضيفها إضافات أخرى إلى موقعك لا تنتقل إلى التطبيق وحدها، أيًّا كانت المنصة التي تختارها. اكتب قائمة بالإضافات التي يستخدمها عملاؤك فعلًا، مثل تاريخ التوصيل أو النقاط أو الخيارات المدفوعة على المنتج، واسأل عن كل واحدة باسمها قبل أن تدفع. ومثال ذلك عندنا: نقاط الولاء في Yallapp للمتاجر التي تُحفظ منتجاتها في Yallapp، لا لمتاجر ووكومرس.

## أين يدفع العميل؟

في صفحة الدفع الخاصة بمتجرك. يحتفظ التطبيق بالسلة، ثم يفتح صفحة الدفع في ووكومرس بطرق الدفع التي تقدّمها اليوم، ومنها الدفع عند الاستلام إن كنت تقبله. فلا تفتح حساب دفع ثانيًا، ويصل المال إلى حيث يصل الآن، ولا يأخذ Yallapp أي نسبة من مبيعاتك. ويُتم العميل الطلب بحسابه، أو كزائر إن سمح متجرك بذلك. وتحسب مناطق الشحن في ووكومرس سعر الشحن.

ولأنها صفحة موقعك نفسها، فستكون في التطبيق سهلة أو مربكة كما هي اليوم. اشترِ شيئًا من متجرك عبر هاتفك قبل أن تربط أي تطبيق، وأصلح ما يعطّلك.

> المنتجات المادية تُباع على Android وiPhone. أما المنتجات الرقمية فتُباع في تطبيق Android فقط، لأن تطبيق iPhone يلتزم بقواعد Apple. فإن كانت الملفات أو بطاقات الهدايا هي معظم مبيعاتك، فاحسب ذلك قبل أن تدفع مقابل تطبيق iPhone.

## هل يختار العميل يوم التوصيل أو يرسل هدية؟

نعم. تجد هذه الإعدادات في إضافة Yallapp على موقعك (الإصدار 0.4.44 أو أحدث)، وأكثر من يحتاج إليها محلات الزهور والحلويات والهدايا:

- تاريخ التوصيل، مع أيام إغلاقك وأبعد يوم يمكن الطلب له
- طلبات اليوم نفسه حتى ساعة تحدّدها
- مواعيد توصيل، لكلٍّ منها عدد الطلبات الذي يتّسع له، ورسوم إضافية إن أردت
- إتمام طلب الهدايا: ممّن الهدية، ولمن، ومتى تصل، وما يُكتب على البطاقة
- عرض خاطف بعدّاد تنازلي، عرض واحد في كل مرة

ويظهر اليوم والموعد والمستلم والبطاقة على الطلب في ووكومرس، حيث يعمل فريقك أصلًا. ويشرح دليل [أيام التوصيل والهدايا والعروض الخاطفة](/docs/delivery-and-offers) كل إعداد، وترى ذلك مطبّقًا في [قصة تطبيق محل زهور](/yallapp-studio/flowers) صُمّم في Studio.

## كيف تربط متجر ووكومرس بتطبيقك في Yallapp؟

تحتاج إلى WordPress 6.0 أو أحدث، وPHP 7.4 أو أحدث، وموقع يعمل عبر https، وإضافة WooCommerce مفعّلة. ثم:

1. أنشئ حسابًا، وافتح **Yallapp Studio**، واختر **مشروع جديد**. حدّد **متجر** نوعًا للمشروع، وWordPress مصدرًا لمحتواه، ثم ابدأ من قالب أو من صفحة فارغة.
2. نزّل إضافة Yallapp من لوحة التحكم، وارفعها إلى ووردبريس من صفحة الإضافات، والصق مفتاح الترخيص.
3. انظر إلى بطاقة **Compatibility status** في الإضافة: يجب أن يظهر فيها WooCommerce مع إصداره.
4. في لوحة تحكم المشروع، افتح **إعداد التطبيق › الموقع الإلكتروني**، واختر **موقعي على WordPress**، وأدخل عنوان موقعك.
5. أضف اسم التطبيق وأيقونته وشعاره وألوانه، ثم صمّم صفحاته في محرر Studio.
6. حدّد رقمًا للمراجعة برمز ثابت، ليتمكن مراجعو Google وApple من تسجيل الدخول.
7. ابدأ البناء، وجرّب ملف Android على هاتف، ونفّذ طلبًا حقيقيًا من البداية إلى النهاية.

ويمكنك أن تصمّم التطبيق وتجرّبه قبل أن تختار باقة، وتعرض المعاينة منتجاتك أنت بعد ربط الإضافة وتفعيل باقة المشروع. وأول باقة يدفعها حسابك بالبطاقة تبدأ بـ 7 أيام مجانًا، تحصل خلالها على ملف Android لتجربة التطبيق، ويُتاح النشر بعد تحصيل أول دفعة. وتجد كل خطوة في [دليل الإضافة](/docs/wordpress-plugin). وإن كان في موقعك أكثر من متجر، فاقرأ [كيف يتحوّل موقع ووردبريس إلى تطبيق](/blog/turn-wordpress-website-into-an-app).

## ماذا يحدث عند النشر وبعده؟

يُنشر التطبيق باسمك، لذلك تكون [حسابات المطوّرين](/docs/developer-accounts) ملكك، وتُدفع رسومها إلى Google وApple. افتحها مبكرًا، فقد تستغرق مراجعتهما من يوم إلى بضعة أسابيع. ونرفع نحن التطبيق وكل إصدار جديد نيابةً عنك.

وبعد النشر، يظهر المنتج الجديد أو السعر الجديد عند فتح التطبيق في المرة التالية، من دون إصدار جديد. وكذلك الصفحة التي تعدّلها، بعد أن تختار **نشر** في Studio. وتُرسل تحديثات الطلبات تلقائيًا. وللإعلان عن عرض تكتب إشعارًا من إعدادات الإضافة، أو ترسل حملة من لوحة التحكم. والحملة في تطبيقات ووردبريس تذهب إلى كل مستخدمي التطبيق، ولا يمكنك اختيار فئة من العملاء.

لتعرف كيف يبدو ذلك، ثبّت أحد المتاجر من [تطبيقات Studio التجريبية](/demo/studio) على هاتف Android، أو راسلنا على WhatsApp إن كان هاتفك iPhone. وتجد الباقات، وأيّها يتضمن تطبيق iPhone، في [صفحة الأسعار](/pricing)، ويشرح مقال [تكلفة عمل تطبيق](/blog/mobile-app-cost) ما الذي تحسبه غير الباقة.`,
      faq: [
        { q: "هل هو نفسه تطبيق WooCommerce الموجود في متاجر التطبيقات؟", a: "لا. تطبيق WooCommerce الخاص مصمّم لمن يدير المتجر. أما تطبيق العملاء فيحمل اسم متجرك وأيقونته، ويتصفّح فيه الناس ويشترون." },
        { q: "هل أنقل منتجاتي إلى Yallapp؟", a: "لا. تبقى المنتجات في ووكومرس ويقرؤها التطبيق مباشرةً. وتواصل تغيير الأسعار والمخزون والصور من موقعك." },
        { q: "هل يحتاج عملائي إلى حساب جديد؟", a: "لا. يستخدمون حسابهم نفسه على موقعك، ويسجّلون الدخول افتراضيًا برمز لمرة واحدة يصلهم على WhatsApp. ويمكنهم الطلب كزوّار إن سمح متجرك بذلك." },
        { q: "هل أبيع المنتجات الرقمية في تطبيق iPhone؟", a: "لا. بسبب قواعد Apple تُباع المنتجات الرقمية في تطبيق Android فقط، أما المنتجات المادية فتُباع على الاثنين." },
        { q: "هل يعرض التطبيق متجري بالعربية من اليمين إلى اليسار؟", a: "نعم. يترجم Yallapp التطبيق إلى العربية، ويتحوّل كله إلى الاتجاه من اليمين إلى اليسار عند اختيارها. وتظهر أسماء المنتجات وأوصافها كما كتبتها في موقعك، ويعتمد عدد لغات التطبيق على باقتك." },
      ],
    },
    tr: {
      title: "WooCommerce mobil uygulama: mağazanız için nasıl yapılır?",
      metaTitle: "WooCommerce mobil uygulama: mağazanız için",
      description: "WooCommerce mobil uygulama nasıl çalışır: mağazanızdan neler gelir, müşteri nerede öder, teslimat günü ve hediye, iPhone'daki sınırlar ve bağlantı adımları.",
      keyword: "WooCommerce mobil uygulama",
      intro:
        "WooCommerce mobil uygulama ile müşterileriniz, mağazanızdan sizin adınızı taşıyan bir Android ve iPhone uygulamasında alışveriş yapar. Ürünler, fiyatlar ve stok web sitenizden gelir; ödeme kendi ödeme sayfanızda yapılır. Yallapp'te mağazanızı bir WordPress eklentisiyle bağlar, uygulamayı panelden tasarlarsınız. Yayını biz yaparız: Google Play'de, iPhone uygulamasını içeren paketlerde App Store'da da.",
      body: `## WooCommerce mobil uygulama tam olarak nedir?

Mağazanızı yönettiğiniz yer yine web siteniz olur. Ürünü, fiyatı ve siparişi bugünkü gibi WooCommerce'te yönetirsiniz. Uygulama aynı mağazanın ikinci kapısıdır: sitede ne varsa onu gösterir, siparişler de sitenize düşer.

Aynı aramada iki ayrı şey karşınıza çıkar. Hangisine baktığınızı baştan bilin:

- **Mağaza sahibi için uygulama.** WooCommerce'in bunun için kendi uygulaması var. Mağazanızı onunla yönetirsiniz, müşterileriniz onu görmez.
- **Müşterileriniz için uygulama.** Mağazanızın adını ve simgesini taşır, insanlar onu uygulama mağazalarında bulur ve içinden alışveriş yapar. Bu yazının konusu budur.

## Mağazanızın uygulamaya ihtiyacı var mı?

Uygulama en çok, aynı müşteri tekrar tekrar geliyorsa işe yarar: her özel günde sipariş alan bir çiçekçi, müşterisine her ay çekirdek gönderen bir kahveci, her hafta yeni ürün ekleyen bir butik. Müşteri mağazanızı telefonundaki simgeden açar, siz de ona bildirim gönderebilirsiniz.

Müşterilerinizin çoğu sizi aramada bulup bir kez alıyorsa önce sitenizin mobil görünümünü düzeltin. Uygulama zaten sitenin yerini almaz; aynı ürünlerle onun yanında çalışır.

## Mağazanızdan neler gelir, neler gelmez?

Yallapp'te uygulama WooCommerce'ten şunları alır:

- kategorileri, seçenekleri ve değerlendirmeleriyle ürünler
- güncel fiyat ve stok: sepet her seferinde mağazanıza göre, koyduğunuz adet sınırlarıyla hesaplanır
- kuponlarınız: sepet kodu kontrol eder, ödeme sayfanız indirimi uygular
- müşterinin siparişleri; sipariş tamamlandığında, iptal veya iade edildiğinde bildirim gider
- kargo takibi, WooCommerce Shipment Tracking veya Advanced Shipment Tracking ile ekliyorsanız
- iade talepleri, izin verirseniz: müşteri uygulamadan ister, siz WooCommerce'teki siparişten yanıtlarsınız

Görünüm ise temanızdan gelmez. Uygulamayı [Yallapp Studio](/docs/yallapp-studio)'da tasarlarsınız: bir şablonla ya da boş bir sayfayla başlar; resimleri, düğmeleri ve ürün listelerinizi istediğiniz yere koyar, açık ve karanlık mod için renkleri seçersiniz.

Başka eklentilerin sitenize kattığı özellikler de, hangi hizmeti seçerseniz seçin, uygulamaya kendiliğinden geçmez. Müşterilerinizin gerçekten kullandığı eklentileri yazın (teslimat tarihi, puan, ürün ekstraları gibi) ve ödeme yapmadan önce her birini adıyla sorun. Bizden bir örnek: Yallapp'in kendi sadakat puanları, ürünleri Yallapp'te tutulan mağazalar içindir, WooCommerce mağazaları için değildir.

## Müşteri nerede öder?

Kendi ödeme sayfanızda. Sepet uygulamada durur; ödemeye geçince mağazanızın WooCommerce ödeme sayfası, bugün sunduğu yöntemlerle açılır. İkinci bir ödeme hesabı açmanız gerekmez, para bugün nereye geliyorsa oraya gelir ve Yallapp satışlarınızdan pay almaz. Müşteri giriş yaparak ya da mağazanız izin veriyorsa misafir olarak sipariş verir. Kargo ücretini WooCommerce'teki kargo bölgeleriniz belirler.

Açılan sayfa sitenizin kendi sayfası olduğu için uygulamada da bugünkü kadar kolay ya da zor olur. Hiçbir şey bağlamadan önce telefonunuzdan kendi mağazanızdan bir şey satın alın ve takıldığınız yerleri düzeltin.

> Fiziksel ürünler hem Android'de hem iPhone'da satılır. Dijital ürünler yalnızca Android uygulamasında satılır, çünkü iPhone uygulaması Apple'ın kurallarına uyar. Satışlarınızın çoğu dosya ya da hediye kartıysa iPhone uygulaması için ödeme yapmadan önce bunu hesaba katın.

## Teslimat günü seçilebilir mi, hediye gönderilebilir mi?

Evet. Bu ayarlar sitenizdeki Yallapp eklentisindedir (0.4.44 veya üzeri). En çok çiçekçilerin, pastanelerin ve hediyelik eşya mağazalarının işine yarar:

- kapalı olduğunuz günler ve en geç hangi güne sipariş alınacağıyla birlikte teslimat tarihi
- belirlediğiniz saate kadar aynı gün siparişi
- teslimat saatleri; her biri için kaç sipariş alınacağı ve isterseniz ek ücret
- hediye ödemesi: kimden, kime, ne zaman ve kartta ne yazacağı
- geri sayımlı flaş indirim, aynı anda bir tane

Gün, saat, alıcı ve kart, ekibinizin zaten çalıştığı yerde, WooCommerce'teki siparişin üzerinde görünür. Her ayar [teslimat günleri, hediyeler ve flaş indirimler](/docs/delivery-and-offers) rehberinde anlatılır; kullanımını da Studio'da tasarlanmış [bir çiçekçi uygulamasının hikâyesinde](/yallapp-studio/flowers) görebilirsiniz.

## WooCommerce mağazası Yallapp'e nasıl bağlanır?

WordPress 6.0 veya üzeri, PHP 7.4 veya üzeri, https ile açılan bir site ve etkin bir WooCommerce gerekir. Sonra:

1. Hesap açın, **Yallapp Studio**'ya girin ve **Yeni proje**'yi seçin. Proje türü olarak **Mağaza**'yı, içerik kaynağı olarak WordPress'i, sonra bir şablonu ya da boş sayfayı seçin.
2. Yallapp eklentisini panelinizden indirin, WordPress'te eklentiler bölümünden yükleyin ve lisans anahtarınızı yapıştırın.
3. Eklentideki **Compatibility status** kartına bakın: WooCommerce, sürümüyle birlikte görünmelidir.
4. Projenin panelinde **Uygulama kurulumu › Web sitesi**'ni açın, **WordPress sitem**'i seçin ve adresinizi girin.
5. Uygulamanın adını, simgesini, logosunu ve renklerini ekleyin, sonra sayfalarını Studio düzenleyicisinde tasarlayın.
6. Google ve Apple'ın inceleme ekipleri giriş yapabilsin diye sabit kodlu bir inceleme numarası belirleyin.
7. Derlemeyi başlatın, Android dosyasını bir telefonda deneyin ve gerçek bir sipariş verin.

Paket seçmeden önce uygulamayı tasarlayıp deneyebilirsiniz. Önizleme, eklenti bağlandığında ve projenin paketi etkin olduğunda kendi ürünlerinizi gösterir. Hesabınızın kartla ödenen ilk paketi 7 gün ücretsiz başlar. Bu sürede denemeniz için Android dosyasını alırsınız; yayınlama ilk tahsilatla açılır. Bütün adımlar [eklenti rehberinde](/docs/wordpress-plugin). Sitenizde mağazadan fazlası varsa [WordPress sitesi nasıl uygulamaya dönüşür](/blog/turn-wordpress-website-into-an-app) yazısını okuyun.

## Yayında ve sonrasında ne olur?

Uygulama sizin adınızla yayınlanır; bu yüzden [geliştirici hesapları](/docs/developer-accounts) sizindir ve ücretleri Google'a ve Apple'a ödenir. Hesapları erken açın, kontrolleri bir günden birkaç haftaya kadar sürebilir. Uygulamayı ve her yeni sürümü sizin için biz yükleriz.

Yayından sonra yeni bir ürün ya da fiyat, yeni sürüm gerekmeden uygulamanın bir sonraki açılışında görünür. Değiştirdiğiniz bir sayfa da Studio'da **Yayınla**'yı seçtiğinizde aynı şekilde gelir. Sipariş bildirimleri kendiliğinden gider. Bir fırsat duyurmak için eklentinin ayarlarından bildirim yazar ya da panelden kampanya gönderirsiniz. WordPress uygulamalarında kampanya uygulamayı kullanan herkese gider; belirli bir müşteri grubunu seçemezsiniz.

Nasıl göründüğünü anlamak için [Studio demolarındaki](/demo/studio) mağazalardan birini Android telefonunuza yükleyin; iPhone için bize WhatsApp'tan yazın. Paketler ve hangilerinin iPhone uygulamasını içerdiği [fiyatlar sayfasında](/pricing). Paketin dışında neleri hesaba katacağınızı [mobil uygulama yaptırma fiyatları](/blog/mobile-app-cost) yazısı anlatır.`,
      faq: [
        { q: "Bu, uygulama mağazalarındaki WooCommerce uygulamasıyla aynı mı?", a: "Hayır. WooCommerce'in kendi uygulaması mağazayı yöneten kişi içindir. Müşteri uygulaması ise mağazanızın adını ve simgesini taşır; insanlar içinde gezer ve alışveriş yapar." },
        { q: "Ürünlerimi Yallapp'e taşımam gerekir mi?", a: "Hayır. Ürünler WooCommerce'te kalır, uygulama onları canlı okur. Fiyatı, stoku ve fotoğrafları sitenizden değiştirmeye devam edersiniz." },
        { q: "Müşterilerimin yeni hesap açması gerekir mi?", a: "Hayır. Sitenizdeki hesaplarını kullanırlar; varsayılan olarak WhatsApp'tan gelen tek kullanımlık kodla giriş yaparlar. Mağazanız izin veriyorsa misafir olarak da sipariş verebilirler." },
        { q: "iPhone uygulamasında dijital ürün satabilir miyim?", a: "Hayır. Apple'ın kuralları nedeniyle dijital ürünler yalnızca Android uygulamasında satılır. Fiziksel ürünler ikisinde de satılır." },
        { q: "WooCommerce mobil uygulama için kod bilmem gerekir mi?", a: "Hayır. Eklentiyi kurar, uygulamayı Studio'da öğeleri sürükleyip bırakarak tasarlarsınız. Derlemeyi ve yayını biz yaparız: Google Play'de, paketiniz iPhone uygulamasını içeriyorsa App Store'da da." },
      ],
    },
  },
};
