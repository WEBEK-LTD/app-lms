import type { BlogPost } from "./types";

/** 322 How a shop chooses the platform for its app, in Arabic above all: where the products live, right to left, whose money and accounts, what stays after the launch, and how to test before paying. */
export const storeAppPlatform: BlogPost = {
  slug: "store-app-platform",
  published: "2027-01-02",
  screen: "store-home-bold",
  related: ["/solutions/store", "/docs/content-sources", "/docs/languages", "/docs/shopify", "/docs/card-payments", "/pricing"],
  text: {
    en: {
      title: "How to choose an app builder for your online store, in Arabic too",
      metaTitle: "Choosing a store app builder, Arabic included",
      description: "Seven things to check before you pay for a store app builder: your products, Arabic right to left, payments, accounts, updates, limits, and a test on a phone.",
      keyword: "best app builder for an online store in Arabic",
      intro:
        "The best app builder for your online store is the one that reads your products from where you keep them, turns the whole app right to left in Arabic, sends customers' money to your own account and publishes under your own name. Check those four first. Everything else, from colours to points, is easier to change later.",
      body: `## Which app builder is the best for an online store?

No single one is the best for every shop. A builder that suits a Shopify store in English may not read a WooCommerce store in Cairo, and one that does may show Arabic with the menu on the wrong side. So start from your own shop, write down what it needs, and remove every platform that fails one of the points below.

This article is written by Yallapp, which is one of those platforms. The questions are the same whoever you ask, and we answer them for ourselves too, including where the answer is no.

## Where do your products live today?

This decides more than any feature list. Ask how the app gets a product's price and stock, and what happens when you change them.

- **On a website you have.** The app should read the store live, so you never enter a product twice. Yallapp connects to WooCommerce through a WordPress plugin, and to Shopify, ikas, Ticimax, IdeaSoft and Wix. The guide to [where the content comes from](/docs/content-sources) has the whole list.
- **On social media or in a notebook.** You need a platform that also keeps the products. With Yallapp you add products, options, stock and shipping in the dashboard, with no website.

Then ask about what your other plugins do. Delivery dates, points and paid options rarely move into an app by themselves, on any platform. For WooCommerce, [this article](/blog/woocommerce-mobile-app) lists what comes across and what doesn't.

## Does the app really work in Arabic?

"Supports Arabic" can mean three different things: the buttons are translated, or the text is aligned to the right, or the whole app is turned around. Only the last one feels natural to an Arabic reader. Put a demo on a phone, switch it to Arabic, and look at:

- the menu, the back arrow and the order of the tabs: they should be mirrored
- a long product name, and one that mixes Arabic with an English brand
- the price: the number and the currency should stay in the right order
- the cart, the sign-in code and the order messages, not only the home page

A Yallapp app turns right to left in Arabic, with its menus, lists and icons, and Yallapp translates the app's own words into Arabic, Turkish and other [languages](/docs/languages). Product names and descriptions show as you wrote them: if they're only in English on your website, they're in English in the app. How many languages one app has depends on the plan.

## Who receives your customers' money?

Ask one direct question: when a customer pays, whose account does the money reach first? If it's the platform's, ask when it's passed on to you and what's taken from it.

With Yallapp it's always yours. A connected store uses its own checkout, with the payment methods it has today. A shop without a website uses its own account with a [payment provider](/docs/card-payments): iyzico in Türkiye, Kashier or Fawaterk in Egypt, Stripe or PayPal. It can also offer a bank transfer or its own method, such as cash on delivery. Yallapp takes no cut of your sales.

> Digital products are different. Because of Apple's rules, a Yallapp app sells them only on Android. Physical products sell on both. Whichever platform you choose, ask how it handles this before you pay for an iPhone app.

## Whose name is on the app, and what happens if you leave?

The app should be published from your own Google Play and Apple accounts. Then its name, its reviews and its place on customers' phones belong to you. If it's published from the platform's account, ask in writing what happens to it on the day you stop.

With Yallapp, the [developer accounts](/docs/developer-accounts) are yours, and you pay their fees to Google and Apple. Your WooCommerce or Shopify store also stays where it is: the app reads your products there and the orders arrive there. The honest other half: the app runs on your plan. If the plan isn't renewed, people who open the app see that it's paused, and it comes back when you renew.

## What does the platform do after launch?

Most of an app's life comes after the first day. Ask who does each of these, and whether it's in the price:

- **New products and prices.** They should show without a new version. In a Yallapp app they do.
- **Changes to the pages.** In Studio you move things around and select **Publish**, and the app shows the new page the next time it opens.
- **New versions in the stores.** We upload them to your accounts for you.
- **Notifications.** Ask whether you can write one yourself, and whether order updates are sent on their own.
- **Help in your language.** Send a question in Arabic before you buy, and see who answers and how.

## How do you compare two prices?

Put both offers on the same line before you look at the number:

1. Is the iPhone app included, or only Android?
2. Is the price per month, per year or paid once, and what does the renewal cost?
3. Is there a commission on each order?
4. How many products, app users and languages are included?
5. Are the fees of Google and Apple counted or left to you?

Our plans, and which of them include the iPhone app, are on the [pricing page](/pricing). [What an app costs](/blog/mobile-app-cost) explains the costs that no plan includes.

## How do you test a platform before you pay?

Give it an hour, with your own products and your own phone:

1. Open a shop made with it, not a video. We have [Studio demos](/demo/studio) to install on an Android phone; for an iPhone, ask us on WhatsApp.
2. Switch it to Arabic and repeat the checks above.
3. Design one page with your own pictures. In Yallapp you can do this before you choose a plan.
4. Place an order from start to finish, and see where it arrives.
5. Ask for anything you didn't find, by its name, and keep the answer.

An account's first Yallapp plan, paid by card, starts with 7 days free. In those days you get the Android file to try; publishing opens with the first charge.`,
      faq: [
        { q: "What is the best app builder for a WooCommerce store in Arabic?", a: "One that reads WooCommerce live, turns the whole app right to left, and opens your own checkout. Yallapp does all three. Try any platform on a phone in Arabic, with one of your long product names, before you decide." },
        { q: "Can I make a store app without a website?", a: "Yes. With Yallapp you add the products, their options, stock and shipping in the dashboard, and customers pay into your own account with a payment provider, by bank transfer or on delivery." },
        { q: "Can customers pay cash on delivery in the app?", a: "Yes. A WooCommerce store shows cash on delivery if its own checkout offers it. A shop without a website can add it as its own payment method, on every plan that includes payments in the app." },
        { q: "Do I need to know how to code?", a: "No. You place pictures, buttons and lists of products on the page, choose the colours and publish. We build the app and upload it to the stores." },
        { q: "Can I change platform later?", a: "Ask first whose developer accounts the app is in. With Yallapp they're yours, so the app's page in the stores stays with you, and a connected store keeps its products and orders on its own website." },
      ],
    },
    ar: {
      title: "كيف تختار أفضل منصة لعمل تطبيق متجرك؟",
      metaTitle: "كيف تختار أفضل منصة لعمل تطبيق متجر؟",
      description: "سبعة أمور تتأكد منها قبل أن تدفع مقابل تطبيق متجرك: مصدر المنتجات، والعربية من اليمين إلى اليسار، والدفع، والحسابات، والتحديثات، والسعر، والتجربة.",
      keyword: "أفضل منصة لعمل تطبيق متجر",
      intro:
        "أفضل منصة لعمل تطبيق متجر هي التي تقرأ منتجاتك من مكانها الحالي، وتقلب التطبيق كله من اليمين إلى اليسار بالعربية، ويصل مال عملائك معها إلى حسابك أنت، ويُنشر التطبيق باسمك. ابدأ بهذه الأربعة، فما عداها، من الألوان إلى نقاط الولاء، تغييره لاحقًا أسهل.",
      body: `## ما أفضل منصة لعمل تطبيق متجر؟

لا توجد منصة واحدة هي الأفضل لكل متجر. فالمنصة التي تناسب متجرًا بالإنجليزية على Shopify قد لا تقرأ متجر ووكومرس في القاهرة، وقد تقرؤه منصة أخرى ثم تضع القائمة في الجهة الخطأ حين تتحول إلى العربية. لذلك ابدأ من متجرك: اكتب ما يحتاج إليه، واستبعد كل منصة تسقط في نقطة من النقاط التالية.

كتب هذا المقال فريق Yallapp، وهي واحدة من هذه المنصات. والأسئلة هي نفسها أيًّا كان من تسأله، وقد أجبنا عنها عن أنفسنا أيضًا، حتى حين تكون الإجابة «لا».

## أين توجد منتجاتك اليوم؟

هذا السؤال أهم من أي قائمة مميزات. اسأل: كيف يعرف التطبيق سعر المنتج ومخزونه؟ وماذا يحدث حين تغيّرهما؟

- **منتجاتك على موقع قائم.** يجب أن يقرأ التطبيق متجرك مباشرة، فلا تُدخل المنتج مرتين. يرتبط Yallapp بـ WooCommerce من خلال إضافة ووردبريس، وبمتاجر Shopify وikas وTicimax وIdeaSoft وWix. وتجد القائمة كاملة في دليل [مصدر محتوى تطبيقك](/docs/content-sources).
- **منتجاتك على إنستغرام أو في دفتر.** تحتاج إلى منصة تحفظ المنتجات أيضًا. في Yallapp تضيف المنتجات وخياراتها ومخزونها والشحن من لوحة التحكم، من دون موقع.

ثم اسأل عمّا تقدّمه الإضافات الأخرى في موقعك. فتاريخ التوصيل والنقاط والخيارات المدفوعة نادرًا ما تنتقل إلى التطبيق وحدها، أيًّا كانت المنصة. وإن كان متجرك على ووكومرس، فستجد في [هذا المقال](/blog/woocommerce-mobile-app) ما الذي ينتقل وما الذي لا ينتقل.

## هل يعمل التطبيق بالعربية فعلًا؟

عبارة «يدعم العربية» لها ثلاثة معانٍ مختلفة: الأزرار مترجمة، أو النص محاذًى إلى اليمين، أو التطبيق كله مقلوب من اليمين إلى اليسار. والمعنى الأخير وحده هو المريح للقارئ العربي. ثبّت تطبيقًا تجريبيًا على هاتفك، وحوّله إلى العربية، ثم انظر إلى:

- القائمة وسهم الرجوع وترتيب التبويبات: يجب أن تنعكس كلها
- اسم منتج طويل، واسم يجمع بين العربية وعلامة تجارية بالإنجليزية
- السعر: يجب أن يبقى الرقم والعملة في ترتيبهما الصحيح
- السلة ورمز تسجيل الدخول ورسائل الطلب، لا الصفحة الرئيسية وحدها

ينقلب تطبيق Yallapp كله من اليمين إلى اليسار بالعربية، بقوائمه وأيقوناته، ونترجم نحن كلمات التطبيق نفسه إلى العربية والتركية [ولغات أخرى](/docs/languages). أما أسماء المنتجات وأوصافها فتظهر كما كتبتها: إن كانت بالإنجليزية فقط على موقعك، فستظهر بالإنجليزية في التطبيق. ويتوقف عدد لغات التطبيق الواحد على الباقة.

## إلى حساب مَن يصل مال عملائك؟

اسأل سؤالًا واحدًا مباشرًا: حين يدفع العميل، إلى حساب مَن يصل المال أولًا؟ فإن كان حساب المنصة، فاسأل متى يُحوَّل إليك وما الذي يُقتطع منه.

مع Yallapp يصل المال إلى حسابك دائمًا. فالمتجر المرتبط يستخدم صفحة الدفع الخاصة به، بطرق الدفع التي فيها اليوم. والمتجر الذي ليس له موقع يستخدم حسابه هو لدى [مزوّد دفع](/docs/card-payments): Kashier أو Fawaterk في مصر، أو iyzico في تركيا، أو Stripe أو PayPal. ويستطيع أيضًا أن يقبل التحويل البنكي أو طريقة خاصة به مثل الدفع عند الاستلام. ولا يأخذ Yallapp أي نسبة من مبيعاتك.

> المنتجات الرقمية لها حكم آخر. فبسبب قواعد Apple يبيعها تطبيق Yallapp على Android فقط، أما المنتجات المادية فتُباع على الجهازين. وأيًّا كانت المنصة التي تختارها، اسأل عن هذه النقطة قبل أن تدفع مقابل تطبيق iPhone.

## باسم مَن يُنشر التطبيق؟ وماذا لو تركت المنصة؟

يجب أن يُنشر التطبيق من حسابك أنت على Google Play وApple، فيبقى اسمه وتقييماته ومكانه على هواتف عملائك ملكًا لك. وإن كان سيُنشر من حساب المنصة، فاسأل كتابةً عمّا يحدث له يوم تتوقف عن الاشتراك.

مع Yallapp تكون [حسابات المطوّرين](/docs/developer-accounts) ملكك، وتدفع رسومها إلى Google وApple. ويبقى متجرك على WooCommerce أو Shopify في مكانه: يقرأ التطبيق المنتجات منه، وتصل الطلبات إليه. والنصف الآخر من الإجابة بصراحة: يعمل التطبيق ما دامت باقتك سارية. فإن لم تُجدَّد الباقة، رأى من يفتح التطبيق أنه متوقف مؤقتًا، ويعود إلى العمل حين تجددها.

## ماذا تفعل المنصة بعد النشر؟

معظم عمر التطبيق يأتي بعد يومه الأول. اسأل مَن يتولى كل أمر من هذه الأمور، وهل يدخل في السعر:

- **المنتجات والأسعار الجديدة.** يجب أن تظهر من دون إصدار جديد، وهذا ما يحدث في تطبيق Yallapp.
- **تعديل الصفحات.** في Studio تحرّك العناصر وتختار **نشر**، فتظهر الصفحة الجديدة عند فتح التطبيق في المرة التالية.
- **الإصدارات الجديدة في المتاجر.** نرفعها نحن إلى حساباتك.
- **الإشعارات.** اسأل: هل أكتب الإشعار بنفسي؟ وهل تُرسل تحديثات الطلب وحدها؟
- **المساعدة بلغتك.** أرسل سؤالًا بالعربية قبل أن تشتري، وانظر مَن يردّ عليك وكيف.

## كيف تقارن بين سعرين؟

ضع العرضين على السطر نفسه قبل أن تنظر إلى الرقم:

1. هل يشمل السعر تطبيق iPhone أم Android فقط؟
2. هل السعر شهري أم سنوي أم يُدفع مرة واحدة؟ وكم يكلّف التجديد؟
3. هل تُؤخذ نسبة من كل طلب؟
4. كم عدد المنتجات ومستخدمي التطبيق واللغات المشمولة؟
5. هل رسوم Google وApple محسوبة أم متروكة لك؟

تجد باقاتنا، وما يشمل منها تطبيق iPhone، في [صفحة الأسعار](/pricing). ويشرح مقال [تكلفة عمل تطبيق موبايل](/blog/mobile-app-cost) ما لا تشمله أي باقة.

## كيف تجرّب المنصة قبل أن تدفع؟

خصّص لها ساعة، بمنتجاتك أنت وعلى هاتفك أنت:

1. افتح متجرًا صُنع بها، لا مقطع فيديو. لدينا [تجارب Studio](/demo/studio) تثبّتها على هاتف Android، ولتجربة iPhone راسلنا على WhatsApp.
2. حوّله إلى العربية وكرّر ما ذكرناه أعلاه.
3. صمّم صفحة واحدة بصورك. في Yallapp تستطيع ذلك قبل أن تختار باقة.
4. نفّذ طلبًا من البداية إلى النهاية، وانظر أين يصل.
5. اسأل عن كل ما لم تجده باسمه، واحتفظ بالإجابة.

وأول باقة يدفعها حسابك بالبطاقة في Yallapp تبدأ بـ 7 أيام مجانًا، تحصل خلالها على ملف Android للتجربة، ويُتاح النشر بعد تحصيل أول دفعة.`,
      faq: [
        { q: "ما أفضل منصة لتحويل متجر ووكومرس إلى تطبيق بالعربية؟", a: "التي تقرأ ووكومرس مباشرة، وتقلب التطبيق كله من اليمين إلى اليسار، وتفتح صفحة الدفع الخاصة بمتجرك. ويقدّم Yallapp الثلاثة. جرّب أي منصة على هاتف بالعربية، وباسم منتج طويل من منتجاتك، قبل أن تقرر." },
        { q: "هل أستطيع عمل تطبيق متجر من دون موقع؟", a: "نعم. في Yallapp تضيف المنتجات وخياراتها ومخزونها والشحن من لوحة التحكم، ويدفع العملاء إلى حسابك لدى مزوّد دفع، أو بتحويل بنكي، أو عند الاستلام." },
        { q: "هل يمكن الدفع عند الاستلام من التطبيق؟", a: "نعم. يظهر في متجر ووكومرس إن كانت صفحة الدفع فيه تقدّمه. ويضيفه المتجر الذي ليس له موقع طريقةَ دفعٍ خاصة به، في كل باقة تشمل الدفع داخل التطبيق." },
        { q: "هل أحتاج إلى معرفة البرمجة؟", a: "لا. تضع الصور والأزرار وقوائم المنتجات على الصفحة، وتختار الألوان، ثم تنشر. ونبني نحن التطبيق ونرفعه إلى المتاجر." },
        { q: "هل أستطيع تغيير المنصة لاحقًا؟", a: "اسأل أولًا في حساب مَن يوجد التطبيق. مع Yallapp تكون حسابات المطوّرين ملكك، فتبقى صفحة التطبيق في المتاجر معك، ويحتفظ المتجر المرتبط بمنتجاته وطلباته على موقعه." },
      ],
    },
    tr: {
      title: "Mağazanız için mobil uygulama platformu nasıl seçilir?",
      metaTitle: "E-ticaret mobil uygulama platformu seçimi",
      description: "E-ticaret mobil uygulama platformuna ödeme yapmadan önce bakılacak yedi konu: ürünler, diller ve Arapça, ödemeler, hesaplar, güncellemeler, fiyat ve deneme.",
      keyword: "e-ticaret mobil uygulama platformu",
      intro:
        "Mağazanız için en iyi mobil uygulama platformu; ürünlerinizi bugün durdukları yerden okuyan, müşterinin parasını sizin hesabınıza gönderen, uygulamayı sizin adınızla yayınlayan ve müşterilerinizin dilini gerçekten konuşan platformdur. Önce bu dördüne bakın. Renkten puana kadar gerisini sonradan değiştirmek daha kolaydır.",
      body: `## E-ticaret için en iyi mobil uygulama platformu hangisi?

Her mağazaya uyan tek bir platform yok. Shopify'daki bir mağazaya çok yakışan platform, sizin Ticimax ya da WooCommerce mağazanızı okuyamayabilir. Okuyan bir başkası da Arapça açıldığında menüyü yanlış tarafta bırakabilir. Bu yüzden kendi mağazanızdan başlayın: neye ihtiyacınız olduğunu yazın ve aşağıdaki konulardan birinde kalan platformu eleyin.

Bu yazıyı, o platformlardan biri olan Yallapp yazdı. Kime sorarsanız sorun sorular aynıdır; cevabın hayır olduğu yerler dahil, hepsini kendimiz için de yanıtladık.

## Ürünleriniz bugün nerede?

Bu soru bütün özellik listelerinden önemlidir. Uygulamanın fiyatı ve stoku nereden öğrendiğini, siz değiştirince ne olduğunu sorun.

- **Ürünleriniz bir web sitesinde.** Uygulama mağazanızı canlı okumalı, siz de aynı ürünü iki kez girmemelisiniz. Yallapp, WooCommerce'e bir WordPress eklentisiyle bağlanır; ikas, Ticimax, IdeaSoft, Shopify ve Wix mağazalarına da bağlanır. Tam liste, [uygulama içeriğinin nereden geldiğini](/docs/content-sources) anlatan rehberde.
- **Ürünleriniz sosyal medyada ya da bir defterde.** Ürünleri de saklayan bir platform gerekir. Yallapp'te ürünleri, seçenekleri, stoku ve kargoyu web sitesi olmadan panelden eklersiniz.

Sonra sitenizdeki diğer eklentileri sorun. Teslimat tarihi, puan ve ücretli seçenekler hangi platformda olursa olsun uygulamaya çoğu zaman kendiliğinden geçmez. Mağazanız WooCommerce'teyse nelerin gelip nelerin gelmediğini [bu yazıda](/blog/woocommerce-mobile-app) bulursunuz.

## Uygulama müşterilerinizin dilini gerçekten konuşuyor mu?

Türkiye'deki bir mağazanın Arapça konuşan müşterileri de olabilir. "Arapça desteği" üç ayrı anlama gelebilir: düğmeler çevrilmiştir, yazı sağa yaslanmıştır ya da uygulamanın tamamı sağdan sola döner. Arapça okuyan birine doğal gelen yalnızca sonuncusudur. Telefonunuza bir demo yükleyin, dili değiştirin ve şunlara bakın:

- menü, geri oku ve sekmelerin sırası: Arapçada hepsi aynalanmalı
- uzun bir ürün adı ve içinde yabancı marka geçen bir ad
- fiyat: sayı ile para birimi doğru sırada kalmalı
- yalnızca ana sayfa değil; sepet, giriş kodu ve sipariş mesajları

Yallapp uygulaması Arapçada menüleri, listeleri ve simgeleriyle birlikte sağdan sola döner. Uygulamanın kendi yazılarını Türkçeye, Arapçaya ve [başka dillere](/docs/languages) biz çeviririz. Ürün adları ve açıklamaları ise sizin yazdığınız gibi görünür: sitenizde yalnızca Türkçeyse uygulamada da Türkçedir. Bir uygulamanın kaç dili olabileceği pakete bağlıdır.

## Müşterinin parası kimin hesabına gelir?

Tek bir soru sorun: müşteri ödediğinde para önce kimin hesabına gider? Platformun hesabıysa size ne zaman aktarıldığını ve ne kadar kesildiğini öğrenin.

Yallapp'te para her zaman sizin hesabınıza gelir. Bağlı mağazada, bugünkü ödeme yöntemleriyle mağazanızın kendi ödeme sayfası kullanılır. Web sitesi olmayan mağaza, kendi [ödeme sağlayıcısı](/docs/card-payments) hesabını kullanır: Türkiye'de iyzico, Mısır'da Kashier veya Fawaterk, ayrıca Stripe ya da PayPal. Havale kabul edebilir veya kapıda ödeme gibi kendi yöntemini de ekleyebilir. Yallapp satışlarınızdan pay almaz.

> Dijital ürünlerde durum farklıdır. Apple'ın kuralları nedeniyle Yallapp uygulaması bunları yalnızca Android'de satar; fiziksel ürünler ikisinde de satılır. Hangi platformu seçerseniz seçin, iPhone uygulaması için ödeme yapmadan önce bunu sorun.

## Uygulama kimin adıyla yayınlanır, ayrılırsanız ne olur?

Uygulama, sizin Google Play ve Apple hesaplarınızdan yayınlanmalıdır. Böylece adı, yorumları ve müşterilerinizin telefonundaki yeri sizin olur. Platformun hesabından yayınlanacaksa, bıraktığınız gün uygulamaya ne olacağını yazılı olarak sorun.

Yallapp'te [geliştirici hesapları](/docs/developer-accounts) sizindir; ücretlerini Google'a ve Apple'a siz ödersiniz. WooCommerce ya da Ticimax mağazanız da yerinde kalır: uygulama ürünleri oradan okur, siparişler oraya düşer. Cevabın öteki yarısını da açıkça söyleyelim: uygulama, paketiniz sürdükçe çalışır. Paket yenilenmezse uygulamayı açanlar duraklatıldığını görür; yenilediğinizde geri gelir.

## Platform yayından sonra ne yapar?

Bir uygulamanın ömrünün çoğu ilk günden sonra geçer. Şunları kimin yaptığını ve fiyata dahil olup olmadığını sorun:

- **Yeni ürünler ve fiyatlar.** Yeni sürüm gerekmeden görünmelidir. Yallapp uygulamasında böyledir.
- **Sayfa değişiklikleri.** Studio'da öğelerin yerini değiştirir, **Yayınla**'yı seçersiniz; yeni sayfa uygulamanın bir sonraki açılışında görünür.
- **Mağazalardaki yeni sürümler.** Hesaplarınıza biz yükleriz.
- **Bildirimler.** Bildirimi kendiniz yazabiliyor musunuz, sipariş güncellemeleri kendiliğinden gidiyor mu?
- **Kendi dilinizde destek.** Satın almadan önce Türkçe bir soru gönderin; kimin, nasıl yanıtladığına bakın.

## İki fiyat nasıl karşılaştırılır?

Rakama bakmadan önce iki teklifi aynı satıra koyun:

1. iPhone uygulaması dahil mi, yoksa yalnızca Android mi?
2. Fiyat aylık mı, yıllık mı, tek seferlik mi? Yenileme ne kadar?
3. Her siparişten komisyon alınıyor mu?
4. Kaç ürün, kaç uygulama kullanıcısı ve kaç dil dahil?
5. Google ve Apple ücretleri hesaba katılmış mı, size mi bırakılmış?

Paketlerimiz ve hangilerinin iPhone uygulamasını içerdiği [fiyatlar sayfasında](/pricing). Hiçbir paketin içermediği giderleri [mobil uygulama yaptırma fiyatları](/blog/mobile-app-cost) yazısı anlatır.

## Ödeme yapmadan önce platform nasıl denenir?

Kendi ürünlerinizle, kendi telefonunuzda bir saat ayırın:

1. Videoya değil, o platformla yapılmış bir mağazaya bakın. Android telefona yükleyebileceğiniz [Studio demolarımız](/demo/studio) var; iPhone için bize WhatsApp'tan yazın.
2. Dilini değiştirin ve yukarıdaki kontrolleri tekrarlayın.
3. Kendi resimlerinizle bir sayfa tasarlayın. Yallapp'te bunu paket seçmeden önce yapabilirsiniz.
4. Baştan sona bir sipariş verin ve nereye düştüğüne bakın.
5. Bulamadığınız her şeyi adıyla sorun ve cevabı saklayın.

Hesabınızın kartla ödenen ilk Yallapp paketi 7 gün ücretsiz başlar. Bu sürede denemeniz için Android dosyasını alırsınız; yayınlama ilk tahsilatla açılır.`,
      faq: [
        { q: "WooCommerce mağazası için Türkçe destekli mobil uygulama platformu hangisi?", a: "WooCommerce'i canlı okuyan, kendi ödeme sayfanızı açan ve Türkçe olan bir platform arayın. Yallapp üçünü de karşılar. Karar vermeden önce her platformu bir telefonda, kendi ürün adlarınızla deneyin." },
        { q: "Web sitem olmadan mağaza uygulaması yapabilir miyim?", a: "Evet. Yallapp'te ürünleri, seçenekleri, stoku ve kargoyu panelden eklersiniz. Müşteriler, ödeme sağlayıcınızdaki hesabınıza kartla, havaleyle ya da kapıda öder." },
        { q: "Uygulamada kapıda ödeme olur mu?", a: "Evet. WooCommerce mağazasında, ödeme sayfanız sunuyorsa görünür. Web sitesi olmayan mağaza, uygulama içi ödemeyi içeren her pakette bunu kendi ödeme yöntemi olarak ekleyebilir." },
        { q: "Kod bilmem gerekir mi?", a: "Hayır. Resimleri, düğmeleri ve ürün listelerini sayfaya yerleştirir, renkleri seçer ve yayınlarsınız. Uygulamayı derleyip mağazalara biz yükleriz." },
        { q: "Sonradan platform değiştirebilir miyim?", a: "Önce uygulamanın kimin geliştirici hesabında olduğunu sorun. Yallapp'te hesaplar sizindir; uygulamanın mağaza sayfası sizde kalır, bağlı mağaza da ürünlerini ve siparişlerini kendi sitesinde tutar." },
      ],
    },
  },
};
