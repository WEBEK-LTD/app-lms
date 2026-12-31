import type { BlogPost } from "./types";

/** 322 What an app costs: what the cost is made of, custom development against a platform, the stores' fees, updates, and how to compare two offers. No figures: /pricing has them. */
export const mobileAppCost: BlogPost = {
  slug: "mobile-app-cost",
  published: "2026-12-31",
  screen: "studio-cafe-home",
  related: ["/pricing", "/yallapp-studio", "/docs/plans-and-billing", "/docs/developer-accounts", "/docs/updates", "/demo/studio"],
  text: {
    en: {
      title: "How much does it cost to make an app for your business?",
      metaTitle: "How much does it cost to make an app?",
      description: "What the cost of an app is made of: building it, store accounts, updates and payments. Custom development or a platform, and how to compare two offers.",
      keyword: "how much does it cost to make an app",
      intro:
        "How much does it cost to make an app? It depends on four things: how much the app has to do, who builds it, which systems it connects to, and who looks after it once it's published. A development team charges for its time. A platform such as Yallapp charges for a plan. Either way, there are also the fees for your store accounts, paid to Google and Apple.",
      body: `## What is the cost of an app made of?

The figure in an offer is often the building alone. Go through this list with anyone who quotes you a price, and ask what's included:

- **Design and building**: the screens, for Android, iPhone or both.
- **Connections**: your website, your store's platform, your payment provider.
- **Store accounts**: your own accounts at Google and Apple, with their fees.
- **Publishing**: the listing, the screenshots, the privacy policy, and answering the stores' reviewers.
- **Running it**: hosting, sign-in codes and notifications.
- **Updates**: new versions, corrections and changes you ask for.
- **Payments**: your payment provider's fee on card payments.
- **Your own time**: photos, product texts, translations and testing.

The last line is on nobody's invoice, and it's often what delays an app. Have your photos and texts ready before you sign.

## What makes one app cost more than another?

Two apps can look alike on a phone and take very different amounts of work. These add the most:

- **How many apps it really is.** A café needs one app for its customers. A delivery company needs one for customers, one for couriers and a dashboard for the office, as [an app for a courier company](/blog/shipping-company-app) explains.
- **Live maps** that follow a courier or a driver.
- **Every outside system** the app has to read from or write to.
- **Languages.** Arabic turns the whole screen around, so each page has to work in both directions.
- **A design drawn from nothing**, compared with a ready design in your colours.

The safest way to spend less is to ask for less at first: only the three things a customer will do in the app in its first month.

## How much does it cost to make an app: custom development or a platform?

**Custom development** means a team writes the app for you. You pay for their time, before launch and at every later change. You decide everything, and the contract can say that the code is yours. It makes sense when the idea itself is new or no ready product can read your internal system, and you can keep a developer after launch.

**A platform** means the app's parts already exist, and you put your name, content and pages in them. You pay for a plan. You start with less, but you get the features the platform has, so check your list against them first. It suits a shop, a café, a clinic or an academy whose needs are common in its trade.

Yallapp is a platform. In [Yallapp Studio](/yallapp-studio) you choose a kind of app, start from a template or a blank page, and design it. A Studio plan is for one project, and always includes the editor, notifications, card payments through your own payment account, and publishing by our team. The iPhone app, the number of Studio pages, and kinds of project such as deliveries, rides and schools depend on the plan. A website you already have can feed the app: see how for [a WordPress website](/blog/turn-wordpress-website-into-an-app) and [a WooCommerce store](/blog/woocommerce-mobile-app).

> Ask either one: what happens to my app if we stop working together? On Yallapp, an app without an active plan is paused. People who open it see that it's paused and how to reach you, and it comes back when you renew.

## Which fees are paid to Google and Apple?

To publish under your own name, you need your own [developer accounts](/docs/developer-accounts):

- **Google Play** charges a registration fee, once.
- **The Apple Developer Program** charges a fee every year. You need it only for the iPhone app.
- **Samsung Galaxy Store, Huawei AppGallery and Xiaomi GetApps** have free accounts, if you want your Android app there too.

If an offer says that these fees are included, ask in whose name the accounts will be opened. An app in someone else's account is hard to call your own.

There's one more fee if you sell digital content, such as courses. Google Play and the App Store ask apps to sell it through [their own payment](/docs/in-app-purchases), and they keep a share of each sale. Products you ship, restaurant orders and appointments aren't sold that way.

## What does an app cost after launch?

Publishing is the start. You'll change prices, add a branch, swap photos for a holiday, and one day want a new screen. For each, ask whether you can do it yourself or have to pay for it.

On Yallapp, content, prices, pages, look and languages change from your website or your dashboard, and show the next time the app opens. A [new version](/docs/updates) is needed for a new name, icon or logo, or for new app features. We build it and upload it for you, on every plan.

## Is it better to pay once or by period?

**By period** costs less at the start, and you can stop. Over the years it adds up. A Yallapp plan can be paid for 1, 6, 12, 24 or 36 months, and by card it renews on its own until you cancel it.

**Once** costs more on the first day and has nothing to renew. Read what it covers. Some Yallapp plans have a [lifetime price](/lifetime-app-builder): one payment keeps the plan active for as long as Yallapp runs the service, with what the plan includes on the day you pay. Add-ons, the stores' own fees and work outside the plan are paid separately.

Not sure your customers will use an app? Start with a short period. The first plan an account pays for by card starts with 7 days free; a lifetime plan has no trial. During the trial you get an Android file to test the app, and publishing opens with the first charge. The details are in [plans and billing](/docs/plans-and-billing).

## How do you compare two offers?

Answer the same questions for each:

1. Does the price cover Android and iPhone, or only one of them?
2. What is the total over three years, with renewals and the store accounts?
3. In whose name are the store accounts?
4. Which changes can you make yourself, and which are paid?
5. Who uploads new versions and replies to the stores?
6. Does the supplier take a share of your sales?
7. What do you keep if you leave?

Then install a real app made by each and try to buy something. Ours are on the [Studio demo page](/demo/studio). The [pricing page](/pricing) shows what each Yallapp plan costs today and what it includes. Prices are in US dollars, with an approximate price in your own currency if you choose it.`,
      faq: [
        { q: "Can I make an app for free?", a: "You can create a Yallapp account and design your app before you choose a plan, and the first plan an account pays for by card starts with 7 days free. To publish the app and keep it running you need a plan, and Google and Apple charge their own fees for developer accounts." },
        { q: "Does an iPhone app cost more than an Android app?", a: "Its account does: Apple charges every year, Google once. On Yallapp, the Android app is in every plan, and the iPhone app comes with the plans that include it: the pricing page shows which ones." },
        { q: "Does Yallapp take a share of my sales?", a: "No. Your customers pay you through your own checkout or your own payment account, and you pay Yallapp only for your plan. Your payment provider still charges its fee on card payments." },
        { q: "What happens to my app if I stop paying?", a: "When the plan ends, the app is paused: people who open it see that it's paused and how to reach you, and no new versions are made. It comes back when you renew." },
        { q: "Can one plan cover two apps?", a: "No. One account can hold several apps, and each has its own plan and its own price." },
      ],
    },
    ar: {
      title: "كم تكلفة عمل تطبيق جوّال لنشاطك التجاري؟",
      metaTitle: "كم تكلفة عمل تطبيق جوّال لنشاطك؟",
      description: "ممّ تتكوّن تكلفة عمل تطبيق: البناء وحسابات المتاجر والتحديثات ورسوم الدفع. والفرق بين التطوير الخاص والمنصة الجاهزة، وكيف تقارن بين عرضين.",
      keyword: "تكلفة عمل تطبيق",
      intro:
        "تعتمد تكلفة عمل تطبيق على أربعة أمور: ما الذي يجب أن يفعله التطبيق، ومن يبنيه، وبأي أنظمة يرتبط، ومن يتابعه بعد النشر. فريق التطوير يتقاضى أجر وقته، والمنصة الجاهزة مثل Yallapp تتقاضى ثمن باقة. وفي الحالتين تبقى عليك رسوم حسابَي المتجرين، وتُدفع إلى Google وApple مباشرةً.",
      body: `## ممّ تتكوّن تكلفة عمل تطبيق؟

الرقم المكتوب في العرض يكون غالبًا ثمن البناء وحده. فراجع هذه القائمة مع كل من يعطيك سعرًا، واسأله أي بنودها داخل السعر:

- **التصميم والبناء**: شاشات التطبيق على Android أو iPhone أو كليهما.
- **الربط**: موقعك، ومنصة متجرك، ومزوّد الدفع.
- **حسابات المتاجر**: حساباتك أنت لدى Google وApple برسومها.
- **النشر**: صفحة التطبيق في المتجر، ولقطات الشاشة، وسياسة الخصوصية، والرد على مراجعي المتاجر.
- **التشغيل**: الاستضافة، ورموز تسجيل الدخول، والإشعارات.
- **التحديثات**: الإصدارات الجديدة، والتصحيحات، والتعديلات التي تطلبها.
- **المدفوعات**: رسوم مزوّد الدفع على كل عملية بالبطاقة.
- **وقتك أنت**: الصور، ووصف المنتجات، والترجمة، والتجربة.

البند الأخير لا يظهر في أي فاتورة، وكثيرًا ما يكون هو سبب التأخير. فالمقهى الذي لديه صور واضحة وقائمة جاهزة يسبق بكثير مقهى يبدأ التصوير بعد توقيع العقد.

## لماذا يكلّف تطبيق أكثر من آخر؟

قد يتشابه تطبيقان على شاشة الهاتف، ويختلف العمل فيهما كثيرًا. وأكثر ما يرفع التكلفة:

- **عدد التطبيقات الفعلي.** يحتاج المقهى إلى تطبيق واحد لعملائه. أما شركة الشحن فتحتاج إلى تطبيق للعملاء وآخر للمناديب ولوحة للمكتب، كما يشرح مقال [تطبيق شركة الشحن](/blog/shipping-company-app).
- **الخرائط الحيّة** التي يتابع عليها العميل المندوب أو السائق وهو يتحرك.
- **كل نظام خارجي** يقرأ منه التطبيق أو يكتب فيه.
- **اللغات.** العربية تقلب الشاشة كلها من اليمين إلى اليسار، فيجب أن تصلح كل صفحة في الاتجاهين.
- **تصميم يُرسم من الصفر** بدل تصميم جاهز بألوانك.

وأسلم طريقة لتقليل التكلفة أن تطلب أقل في البداية. اكتب ثلاثة أشياء سيفعلها العميل في التطبيق خلال الشهر الأول، وأتقنها، واترك الباقي لما بعد.

## تطوير خاص أم منصة جاهزة؟

**التطوير الخاص** يعني أن فريقًا يكتب التطبيق لك. تدفع مقابل وقته، قبل النشر ومع كل تعديل بعده. القرار كله لك، ويمكن أن ينص العقد على أن الكود ملكك. ويناسبك حين تكون الفكرة نفسها جديدة، أو حين يكون لديك نظام داخلي لا يستطيع أي منتج جاهز قراءته، وتكون قادرًا على الاحتفاظ بمطوّر بعد النشر.

**المنصة الجاهزة** تعني أن أجزاء التطبيق موجودة، وتضع فيها اسمك ومحتواك وصفحاتك مقابل باقة. تبدأ بمبلغ أقل، لكنك تحصل على المميزات الموجودة في المنصة، فقارنها بقائمتك أولًا. وتناسب متجرًا أو مقهى أو عيادة أو أكاديمية تشبه احتياجاتها احتياجات غيرها في المجال نفسه.

وYallapp منصة جاهزة. تختار في [Yallapp Studio](/yallapp-studio) نوع تطبيقك، وتبدأ من قالب أو من صفحة فارغة، ثم تصمّمه بنفسك. وباقة Studio تخص مشروعًا واحدًا، وتتضمن دائمًا المحرر والإشعارات والدفع بالبطاقة عبر حساب الدفع الخاص بك، وننشر نحن التطبيق نيابةً عنك. أما تطبيق iPhone وعدد صفحات Studio وأنواع المشاريع مثل التوصيل ونقل الركاب والمدارس فتختلف من باقة إلى أخرى. وإن كان لديك موقع فيمكنه أن يغذّي التطبيق: اقرأ كيف يتم ذلك مع [موقع ووردبريس (WordPress)](/blog/turn-wordpress-website-into-an-app) ومع [متجر ووكومرس (WooCommerce)](/blog/woocommerce-mobile-app).

> اسأل الطرفين السؤال نفسه: ماذا يحدث لتطبيقي إن توقّفنا عن العمل معًا؟ في Yallapp يتوقف التطبيق مؤقتًا إن لم تكن له باقة سارية: يرى من يفتحه أنه متوقف وكيف يتواصل معك، ويعود عندما تجدّد.

## ما الرسوم التي تُدفع إلى Google وApple؟

التطبيق المنشور باسمك يحتاج إلى [حسابات مطوّرين](/docs/developer-accounts) باسمك أنت:

- **Google Play**: رسوم تسجيل تُدفع مرة واحدة.
- **Apple Developer Program**: رسوم تُدفع كل سنة، ولا تحتاج إليها إلا لتطبيق iPhone.
- **Samsung Galaxy Store وHuawei AppGallery وXiaomi GetApps**: حساباتها مجانية، إن أردت تطبيق Android هناك أيضًا.

وإن قال لك أحد إن هذه الرسوم داخل السعر، فاسأله باسم من ستُفتح الحسابات. فمن الصعب أن تعدّ التطبيق ملكك وهو منشور في حساب شخص آخر.

وهناك رسوم أخرى إن كنت تبيع محتوى رقميًا مثل الدورات. يطلب Google Play وApp Store أن يُباع عبر [نظام الدفع في المتجر نفسه](/docs/in-app-purchases)، ويحتفظان بنسبة من كل عملية بيع. أما المنتجات التي تشحنها وطلبات المطاعم والمواعيد فلا تُباع بهذه الطريقة.

## كم يكلّف التطبيق بعد النشر؟

يوم النشر هو البداية. ستغيّر الأسعار، وتضيف فرعًا، وتبدّل الصور في رمضان، وتحتاج يومًا ما إلى شاشة جديدة. واسأل عن كلٍّ من ذلك: هل أفعله بنفسي، أم أطلبه وأدفع مقابله؟

في Yallapp يتغيّر المحتوى والأسعار والصفحات والمظهر واللغات من موقعك أو من لوحة التحكم، وتظهر التغييرات عند فتح التطبيق في المرة التالية. ولا يلزم [إصدار جديد](/docs/updates) إلا لاسم أو أيقونة أو شعار جديد، أو لمميزات جديدة في التطبيق. ونبنيه نحن ونرفعه نيابةً عنك في كل باقة.

واسأل أيضًا من يرد إن رفض أحد المتاجر التطبيق، وهل يُحسب ذلك بالساعة.

## هل الأفضل أن تدفع مرة واحدة أم على فترات؟

**الدفع على فترات** أقل في البداية، ويمكنك التوقف متى شئت، لكنه يتراكم مع السنين. وفي Yallapp تُدفع الباقة لمدة شهر أو 6 أشهر أو 12 أو 24 أو 36 شهرًا. وإن دفعت بالبطاقة، تتجدد تلقائيًا حتى تلغيها.

**الدفع مرة واحدة** أعلى في اليوم الأول، ولا شيء بعده تجدّده. لكن اقرأ ما يشمله. لبعض باقات Yallapp [سعر مدى الحياة](/lifetime-app-builder): دفعة واحدة تُبقي الباقة سارية ما دامت Yallapp تقدّم الخدمة، بما تتضمنه الباقة يوم الدفع. أما الإضافات ورسوم المتاجر نفسها وأي عمل خارج الباقة فتُدفع على حدة.

وإن لم تكن واثقًا من أن عملاءك سيستخدمون تطبيقًا، فابدأ بمدة قصيرة. وأول باقة يدفعها حسابك بالبطاقة تبدأ بـ 7 أيام مجانًا، ولا فترة تجريبية للباقة مدى الحياة. خلال هذه الأيام تحصل على ملف Android لتجربة التطبيق، ويُتاح النشر بعد تحصيل أول دفعة. وتجد التفاصيل في [الباقات والفوترة](/docs/plans-and-billing).

## كيف تقارن بين عرضين؟

ضع العرضين في ورقة واحدة، وأجب عن الأسئلة نفسها لكلٍّ منهما:

1. هل يشمل السعر Android وiPhone معًا، أم أحدهما فقط؟
2. كم المجموع على ثلاث سنوات، مع التجديد وحسابات المتاجر؟
3. باسم من ستكون حسابات المتاجر؟
4. ما الذي تغيّره بنفسك، وما الذي تدفع مقابله؟
5. من يرفع الإصدارات الجديدة ويرد على المتاجر؟
6. هل يأخذ مقدّم الخدمة نسبة من مبيعاتك؟
7. ما الذي يبقى لك إن تركت الخدمة؟

ثم ثبّت على هاتفك تطبيقًا حقيقيًا صنعه كلٌّ منهما، وحاول أن تشتري منه. تطبيقاتنا التجريبية في صفحة [تجربة Studio](/demo/studio). وتعرض [صفحة الأسعار](/pricing) سعر كل باقة في Yallapp اليوم وما تتضمنه. الأسعار بالدولار الأمريكي، ويمكنك أن ترى فيها سعرًا تقريبيًا بعملتك.`,
      faq: [
        { q: "هل يمكنني عمل تطبيق مجانًا؟", a: "يمكنك إنشاء حساب في Yallapp وتصميم تطبيقك قبل اختيار باقة، وأول باقة يدفعها حسابك بالبطاقة تبدأ بـ 7 أيام مجانًا. أما نشر التطبيق وتشغيله فيحتاجان إلى باقة، وتتقاضى Google وApple رسومهما على حسابات المطوّرين." },
        { q: "هل يكلّف تطبيق iPhone أكثر من تطبيق Android؟", a: "حساب المطوّر نفسه يكلّف أكثر على المدى الطويل، لأن رسوم Apple سنوية ورسوم Google تُدفع مرة واحدة. وفي Yallapp يأتي تطبيق Android مع كل باقة، ويأتي تطبيق iPhone مع الباقات التي تتضمنه، وتوضّح صفحة الأسعار أيّها." },
        { q: "هل يأخذ Yallapp نسبة من مبيعاتي؟", a: "لا. يدفع لك عملاؤك عبر صفحة الدفع الخاصة بك أو حساب الدفع الخاص بك، وتدفع لـ Yallapp ثمن باقتك فقط. ويبقى مزوّد الدفع يتقاضى رسومه على الدفع بالبطاقة." },
        { q: "ماذا يحدث لتطبيقي إن توقفت عن الدفع؟", a: "عند انتهاء الباقة يتوقف التطبيق مؤقتًا: يرى من يفتحه أنه متوقف وكيف يتواصل معك، ولا تُبنى إصدارات جديدة. ويعود إلى العمل عندما تجدّد." },
        { q: "هل تكفي باقة واحدة لتطبيقين؟", a: "لا. يمكن للحساب الواحد أن يضم عدة تطبيقات، ولكل تطبيق باقته وسعره." },
      ],
    },
    tr: {
      title: "Mobil uygulama yaptırma fiyatları neye bağlı?",
      metaTitle: "Mobil uygulama yaptırma fiyatları: neye bağlı?",
      description: "Mobil uygulama yaptırma fiyatları nelerden oluşur: yapım, mağaza hesapları, güncelleme, ödeme ücretleri. Özel yazılım mı platform mu, teklif nasıl okunur?",
      keyword: "mobil uygulama yaptırma fiyatları",
      intro:
        "Mobil uygulama yaptırma fiyatları dört şeye bağlıdır: uygulamanın neler yapacağı, onu kimin yapacağı, hangi sistemlere bağlanacağı ve yayından sonra kimin ilgileneceği. Yazılım ekibi zamanının ücretini alır, Yallapp gibi bir platform ise paket ücreti alır. Her iki durumda da mağaza hesaplarının ücretleri ayrıdır; bunlar doğrudan Google'a ve Apple'a ödenir.",
      body: `## Mobil uygulama yaptırma fiyatları nelerden oluşur?

Teklifte yazan rakam çoğu zaman yalnızca yapım bedelidir. Size fiyat veren herkesle şu listenin üzerinden geçin ve hangi kalemlerin fiyata dahil olduğunu sorun:

- **Tasarım ve yapım**: Android, iPhone ya da ikisi için ekranlar.
- **Bağlantılar**: web siteniz, mağazanızın altyapısı, ödeme sağlayıcınız.
- **Mağaza hesapları**: Google ve Apple'daki kendi hesaplarınız ve ücretleri.
- **Yayınlama**: mağaza sayfası, ekran görüntüleri, gizlilik politikası ve mağazaların inceleme ekiplerine verilecek yanıtlar.
- **İşletme**: barındırma, giriş kodları ve bildirimler.
- **Güncellemeler**: yeni sürümler, düzeltmeler ve sizin isteyeceğiniz değişiklikler.
- **Ödemeler**: kartla ödemelerde ödeme sağlayıcınızın kestiği ücret.
- **Kendi zamanınız**: fotoğraflar, ürün metinleri, çeviriler ve denemeler.

Son kalem hiçbir faturada görünmez, ama işi çoğu zaman o geciktirir. Fotoğrafları ve menüsü hazır bir kafe, çekime sözleşmeden sonra başlayan kafeden çok önce yayına hazır olur.

## Bir uygulama neden diğerinden pahalıdır?

Telefonda birbirine benzeyen iki uygulamanın arkasındaki iş çok farklı olabilir. Fiyatı en çok şunlar yükseltir:

- **Aslında kaç uygulama olduğu.** Bir kafeye müşterileri için tek uygulama yeter. Bir kurye firmasına ise müşteri uygulaması, kurye uygulaması ve ofis için bir panel gerekir; ayrıntısı [kurye firması uygulaması](/blog/shipping-company-app) yazısında.
- **Canlı harita**: müşterinin kuryeyi ya da sürücüyü yolda izlemesi.
- **Dışarıdaki her sistem**: uygulamanın veri aldığı ya da veri gönderdiği her yer.
- **Diller.** Arapça ekranın tamamını sağdan sola çevirir; her sayfanın iki yönde de düzgün çalışması gerekir.
- **Sıfırdan çizilen tasarım**; renklerinize uyarlanan hazır bir tasarım daha az iş ister.

Daha az harcamanın en güvenli yolu, başta daha az istemektir. Müşterinin ilk ay uygulamada yapacağı üç şeyi yazın. Önce onları iyi yapın, gerisini sonraya bırakın.

## Özel yazılım mı, hazır platform mu?

**Özel yazılımda** bir ekip uygulamayı sizin için kodlar. Yayından önce de sonraki her değişiklikte de ekibin zamanını ödersiniz. Her kararı siz verirsiniz ve sözleşmeye kodun size ait olduğunu yazdırabilirsiniz. Fikrin kendisi yeniyse, hiçbir hazır ürünün okuyamadığı bir iç sisteminiz varsa ve yayından sonra da bir yazılımcıyla çalışabilecekseniz doğru seçim budur.

**Hazır platformda** uygulamanın parçaları vardır; siz adınızı, içeriğinizi ve sayfalarınızı koyar, bir paket ödersiniz. Daha düşük bir tutarla başlarsınız, ama platformda hangi özellikler varsa onları alırsınız. Bu yüzden önce kendi listenizle karşılaştırın. İhtiyaçları aynı işi yapan diğer işletmelerinkine benzeyen bir mağaza, kafe, klinik ya da akademi için uygundur.

Yallapp hazır bir platformdur. [Yallapp Studio](/yallapp-studio)'da uygulama türünü seçer, bir şablonla ya da boş bir sayfayla başlar ve uygulamanızı kendiniz tasarlarsınız. Bir Studio paketi tek bir proje içindir. Her pakette düzenleyici, bildirimler ve kendi ödeme hesabınız üzerinden kartla ödeme vardır; uygulamanızı da biz yayınlarız. iPhone uygulaması, Studio sayfası sayısı ve teslimat, yolcu taşıma, okul gibi proje türleri ise paketten pakete değişir. Web siteniz varsa uygulamanın içeriği oradan gelebilir: [WordPress sitesi](/blog/turn-wordpress-website-into-an-app) ve [WooCommerce mağazası](/blog/woocommerce-mobile-app) için nasıl olduğunu ayrı yazılarda anlattık.

> İki tarafa da aynı soruyu sorun: birlikte çalışmayı bırakırsak uygulamama ne olur? Yallapp'te etkin paketi olmayan uygulama duraklatılır. Açanlar uygulamanın duraklatıldığını ve size nasıl ulaşacaklarını görür; paketi yenilediğinizde uygulama geri gelir.

## Google'a ve Apple'a hangi ücretler ödenir?

Kendi adınızla yayınlanan bir uygulama için [geliştirici hesapları](/docs/developer-accounts) da sizin adınıza olmalıdır:

- **Google Play** kayıt ücretini bir kez alır.
- **Apple Developer Program** ücretini her yıl alır. Bu hesap yalnızca iPhone uygulaması için gerekir.
- **Samsung Galaxy Store, Huawei AppGallery ve Xiaomi GetApps** hesapları ücretsizdir; Android uygulamanız orada da olsun isterseniz açarsınız.

Bir teklifte bu ücretler dahil deniyorsa hesapların kimin adına açılacağını sorun. Başkasının hesabında duran bir uygulamaya "benim" demek zordur.

Kurs gibi dijital içerik satıyorsanız bir ücret daha vardır. Google Play ve App Store bunların [kendi ödeme sistemlerinden](/docs/in-app-purchases) satılmasını ister ve her satıştan pay alır. Kargoladığınız ürünler, restoran siparişleri ve randevular bu yolla satılmaz.

## Uygulamanın yayından sonraki maliyeti nedir?

Yayın günü işin başlangıcıdır. Fiyat değiştirecek, şube ekleyecek, bayramda fotoğrafları yenileyecek ve bir gün yeni bir ekran isteyeceksiniz. Her biri için sorun: bunu kendim yapabiliyor muyum, yoksa sipariş edip ödeyecek miyim?

Yallapp'te içerik, fiyatlar, sayfalar, görünüm ve diller web sitenizden ya da panelinizden değişir ve uygulamanın bir sonraki açılışında görünür. [Yeni sürüm](/docs/updates) yalnızca yeni bir ad, simge ya da logo için veya uygulamaya yeni özellikler geldiğinde gerekir. Onu da her pakette biz derler ve yükleriz.

Bir mağaza uygulamayı reddederse kimin yanıt vereceğini ve bunun ayrıca ücretli olup olmadığını da sorun.

## Bir kez mi, dönem dönem mi ödemeli?

**Dönem dönem ödemek** başta daha az tutar ve istediğinizde bırakabilirsiniz; yıllar geçtikçe toplam büyür. Yallapp'te paket 1, 6, 12, 24 ya da 36 ay için ödenir. Kartla ödenen paket, siz iptal edene kadar kendiliğinden yenilenir.

**Bir kez ödemek** ilk gün daha çok tutar, sonra yenilenecek bir şey kalmaz. Neyi kapsadığını okuyun. Bazı Yallapp paketlerinin [ömür boyu fiyatı](/lifetime-app-builder) vardır: tek ödeme, Yallapp hizmeti sürdürdüğü sürece paketi, ödediğiniz gün içerdikleriyle etkin tutar. Eklentiler, mağazaların kendi ücretleri ve paketin dışındaki işler ayrıca ödenir.

Müşterilerinizin uygulama kullanacağından emin değilseniz kısa bir dönemle başlayın. Bir hesabın kartla ödediği ilk paket 7 gün ücretsiz başlar; ömür boyu pakette deneme yoktur. Bu sürede uygulamayı denemek için bir Android dosyası alırsınız, yayınlama ilk tahsilatla açılır. Ayrıntılar [paketler ve faturalandırma](/docs/plans-and-billing) rehberinde.

## İki teklif nasıl karşılaştırılır?

İki teklifi aynı kâğıda yazın ve her biri için şu soruları yanıtlayın:

1. Fiyat Android ve iPhone'u birlikte mi kapsıyor, yoksa yalnızca birini mi?
2. Yenilemeler ve mağaza hesaplarıyla birlikte üç yıllık toplam nedir?
3. Mağaza hesapları kimin adına olacak?
4. Hangi değişiklikleri kendiniz yaparsınız, hangileri ücretli?
5. Yeni sürümleri kim yükler, mağazalara kim yanıt verir?
6. Satışlarınızdan pay alınıyor mu?
7. Ayrılırsanız elinizde ne kalır?

Sonra her birinin yaptığı gerçek bir uygulamayı telefonunuza yükleyin ve içinden bir şey satın almayı deneyin. Bizimkiler [Studio demosu](/demo/studio) sayfasında. Yallapp paketlerinin bugünkü fiyatları ve içerdikleri [fiyatlar sayfasındadır](/pricing). Fiyatlar ABD dolarıdır; Türk lirası karşılığını yaklaşık olarak aynı sayfada görebilirsiniz.`,
      faq: [
        { q: "Ücretsiz mobil uygulama yapılabilir mi?", a: "Yallapp'te hesap açıp uygulamanızı paket seçmeden tasarlayabilirsiniz; hesabınızın kartla ödediği ilk paket de 7 gün ücretsiz başlar. Uygulamayı yayınlamak ve çalışır tutmak için paket gerekir. Google ve Apple da geliştirici hesapları için kendi ücretlerini alır." },
        { q: "iPhone uygulaması Android'den pahalı mı?", a: "Hesabı zamanla daha pahalıya gelir: Apple her yıl, Google bir kez ücret alır. Yallapp'te Android uygulaması her pakette vardır; iPhone uygulaması ise onu içeren paketlerde gelir. Hangileri olduğunu fiyatlar sayfası gösterir." },
        { q: "Yallapp satışlarımdan pay alır mı?", a: "Hayır. Müşterileriniz size kendi ödeme sayfanızdan ya da kendi ödeme hesabınızdan öder, siz Yallapp'e yalnızca paketinizi ödersiniz. Kartla ödemelerde ödeme sağlayıcınız kendi ücretini almaya devam eder." },
        { q: "Ödemeyi bırakırsam uygulamama ne olur?", a: "Paket bittiğinde uygulama duraklatılır: açanlar duraklatıldığını ve size nasıl ulaşacaklarını görür, yeni sürüm de hazırlanmaz. Paketi yenilediğinizde uygulama geri gelir." },
        { q: "Tek paketle iki uygulama yaptırabilir miyim?", a: "Hayır. Bir hesapta birden fazla uygulama olabilir, ama her uygulamanın kendi paketi ve kendi fiyatı vardır." },
      ],
    },
  },
};
