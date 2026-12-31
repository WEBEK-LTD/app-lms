import type { BlogPost } from "./types";

/** 322 How a shop on Ticimax gets a mobile app under its own brand: what comes from the shop, where the order is finished, how it connects. Turkish is the language it is written for first. */
export const ticimaxMobileApp: BlogPost = {
  slug: "ticimax-mobile-app",
  published: "2026-12-31",
  screen: "store-cart",
  related: ["/solutions/store", "/docs/ticimax", "/docs/yallapp-studio", "/yallapp-studio/clothes", "/pricing", "/demo/studio"],
  text: {
    en: {
      title: "Ticimax mobile app: how to get one under your own brand",
      metaTitle: "Ticimax mobile app under your own brand",
      description: "How a Ticimax shop gets its own Android and iPhone app: what comes from the shop, where customers finish the order, how to connect it and what you pay for.",
      keyword: "Ticimax mobile app",
      intro:
        "You can have a Ticimax mobile app with your own name, icon and colours without writing code. You design it in Yallapp Studio, and it reads the products, prices and stock from your shop through a web service key. Customers fill their cart in the app and finish the order on your shop's website, so your payment methods, shipping and orders stay in Ticimax.",
      body: `## When is an app worth it for a Ticimax shop?

Your website meets people who are looking for something. An app stays with people who already know you: your icon is on their phone, and you can tell them about new products.

So first ask whether your customers come back. Shops that sell coffee, cosmetics or pet food have a reason to be on a phone all year. If most people buy from you once, work on your mobile website and your delivery first.

## What comes from Ticimax into the app?

Once connected, the app reads your shop live. You don't enter your products a second time.

- **Products and categories**, with their pictures and options such as size and colour.
- **Prices**: a discounted price in Ticimax shows in the app next to the price before it.
- **Stock**: the cart is priced against your shop each time, with current prices, stock and quantity limits.
- **Your customers' orders**: people sign in to the app with their phone number, and their orders are found in your shop by that number.

You go on running the shop in your Ticimax panel. Product names and descriptions show as they are written there: Yallapp doesn't translate them.

## Where do customers finish the order?

On your shop's website. They choose products in the app and add them to the cart. When they check out, your Ticimax shop opens in the phone's browser. Payment methods, shipping prices and coupons are the ones on your website, and the order reaches your Ticimax panel as usual. Yallapp takes no commission on it.

There is one limit to know about. The app looks for the customer among your shop's members by phone number:

- **If the number belongs to a member**, the app moves the cart to that member's cart on your shop and opens your cart page. The customer signs in there and pays.
- **If it doesn't, or the cart can't be moved**, the product's page opens on your website. This way takes one product at a time: with several in the cart, the app asks the customer to buy them one by one.

> Before you publish, place a real order in both cases: once with a member's number, and once with a number your shop doesn't know.

## What can customers do in the app?

- Browse categories, new products and products on sale, search, and choose options.
- Get your notifications. You write to everyone, or to some of your customers, and a cart left for three hours gets a reminder by itself.
- Choose a delivery day and time, or send a gift with a card, if you turn these on. Ticimax orders can't hold these details, so you read them in your Yallapp dashboard under **Deliveries from the app**. See [Delivery days, gifts and flash sales](/docs/delivery-and-offers).
- Use the app in their language. The app's own buttons and messages are ready in 13 languages, Turkish, English and Arabic among them. How many you can use depends on your plan.

A flash sale in the app shows a countdown, but your website charges its own price. Make the same discount in Ticimax too.

Loyalty points and card payment inside the app are only for shops whose products are kept in Yallapp. Digital products aren't sold in the iPhone app, because of Apple's rules.

## How do you connect the Ticimax mobile app?

1. In your Ticimax admin panel, open **Ayarlar › WS Yetki Kodu Yönetimi** and select **Yeni Ekle**.
2. Give the key a name and select **Yetki Kodu Oluştur**.
3. Turn on reading products, categories, members and orders, plus the cart permissions, and save.
4. In Studio, choose **New project**. As its type, choose **Store**, or a ready shop type such as clothes or cosmetics.
5. As the content source, take the choice that names Ticimax. Start from a template or a blank page, and name the project.
6. In the project's dashboard, open **Content source**, choose **Another store platform**, then **Ticimax**.
7. Enter your **Shop address** as customers type it, paste the **Web service key** and select **Save & continue**.

The key is checked with your shop before it's saved, and stored encrypted. Take care with step 3: without those permissions the app can't find a customer's orders or move the cart to your website. The full steps are in [Connect Ticimax](/docs/ticimax).

Then add your logo and design your pages in the Studio editor, with your products in cards you design yourself. The [preview](/docs/preview-your-app) runs the app with your own products, in your browser or on your phone, before you choose a plan.

## Which app stores can it be in?

- **Google Play**: on every plan, and we publish it for you.
- **App Store**: on the plans that include the iPhone app ([Pricing](/pricing)), also published for you.
- **Samsung Galaxy Store, Huawei AppGallery and Xiaomi GetApps**: on every plan. You publish the first version. Once your account there is connected, new versions go by themselves.

The app is published under your own name, in your own developer accounts. Open them early: Google's and Apple's checks can take from a day to a few weeks. A personal Google Play account made after 13 November 2023 also has to run a closed test with at least 12 people for 14 days in a row. A company account doesn't. See [Developer accounts](/docs/developer-accounts).

New products and prices don't need a new version of the app.

## What do you pay for, and what should you ask first?

The cost has three parts:

- **The Studio plan.** You can design and try your project first; publishing needs a plan. Every Studio plan has push notifications and chat. The iPhone app, motion, templates and the number of pages depend on the plan: see [Pricing](/pricing).
- **The developer accounts**: a one-time fee to Google and a yearly fee to Apple, paid to them directly.
- **Your Ticimax subscription**, which stays as it is.

Yallapp isn't a Ticimax product. It is a separate service that connects to your shop with a key. You can ask Ticimax and other companies about an app too. They explain their own offers best. Ask everyone the same questions:

- In whose developer account will the app be published?
- Is the iPhone app included, and who sends the updates?
- Can someone who isn't a member buy several products in one order?
- What happens to the app if I stop paying? With Yallapp, it is paused until you renew.
- What if I leave my shop platform? With Yallapp, you choose another content source and your next build uses it.

To see shops made in Studio, open the [Studio demo](/demo/studio), read [the clothes shop's story](/yallapp-studio/clothes), or see what a [store app](/solutions/store) includes.`,
      faq: [
        { q: "Can my Ticimax shop have an iPhone app too?", a: "Yes, on the plans that include the iPhone app. It is published in your own Apple developer account. The Android app is in every plan." },
        { q: "Do I have to add my products again?", a: "No. The app reads products, prices and stock from your Ticimax shop, and you keep managing them in Ticimax." },
        { q: "Can customers pay inside the app?", a: "They fill the cart in the app and pay on your Ticimax shop's website, which opens in the phone's browser. Your payment methods and shipping prices stay the ones on your website." },
        { q: "How do customers sign in to the app?", a: "With their phone number and a one-time code sent on WhatsApp. The app finds their orders in your Ticimax shop by that number." },
        { q: "Is Yallapp part of Ticimax?", a: "No. Yallapp is a separate service. It connects to your shop with a web service key that you create in your Ticimax admin panel." },
      ],
    },
    ar: {
      title: "تطبيق متجر Ticimax: كيف تنشئه باسم علامتك؟",
      metaTitle: "تطبيق جوّال لمتجر Ticimax باسم علامتك",
      description: "كيف تنشئ تطبيقًا لمتجرك على Ticimax باسمك وشعارك: ما الذي يأتي من المتجر، وأين يُكمل العميل طلبه، وكيف تحصل على مفتاح الربط، وممَّ تتكوّن التكلفة.",
      keyword: "تطبيق متجر Ticimax",
      intro:
        "يمكنك إنشاء تطبيق متجر Ticimax يحمل اسمك وشعارك وألوانك دون كتابة أي كود. تصمّمه في Yallapp Studio، ويقرأ المنتجات والأسعار والمخزون من متجرك عبر مفتاح خدمة ويب. يملأ العميل سلته في التطبيق ثم يُكمل الطلب على موقع متجرك، فتبقى طرق الدفع والشحن والطلبات في Ticimax كما هي.",
      body: `## متى يستحق متجرك على Ticimax تطبيقًا؟

يستقبل موقعك من يبحث عن منتج. أما التطبيق فيبقى مع من يعرفك بالفعل: أيقونتك على هاتفه، ويصله تذكير إن ترك سلته، وتخبره بنفسك حين يصل منتج جديد.

فالسؤال الأول ليس كم يكلّف التطبيق، بل هل يعود إليك عملاؤك؟ من يبيع القهوة أو العطور أو مستحضرات التجميل أو ملابس الأطفال لديه سبب ليبقى على هاتف العميل طوال العام. أما إن كان معظم عملائك يشترون مرة واحدة، فابدأ بتحسين موقعك على الجوّال وسرعة الشحن، وأجّل التطبيق.

وإن كان متجرك في تركيا وتبيع لعملاء عرب، فللتطبيق فائدة أخرى: أزراره ورسائله جاهزة بالعربية، والتطبيق كله ينقلب من اليمين إلى اليسار حين يختارها العميل.

## ماذا يأتي من Ticimax إلى التطبيق؟

بعد الربط يقرأ التطبيق متجرك مباشرة، فلا تُدخل منتجاتك مرة ثانية.

- **المنتجات والأقسام**، بصورها وخياراتها مثل المقاس واللون.
- **الأسعار**: إن وضعت سعرًا مخفّضًا في Ticimax، ظهر في التطبيق وبجانبه السعر السابق.
- **المخزون**: يُعاد احتساب السلة من متجرك في كل مرة، بالأسعار الحالية والمخزون وحدود الكميات.
- **طلبات العميل**: يسجّل العميل الدخول برقم هاتفه، ويجد التطبيق طلباته في متجرك بهذا الرقم.

وتواصل إدارة المتجر من لوحة Ticimax. وانتبه إلى أن أسماء المنتجات وأوصافها تظهر كما كتبتها هناك: يترجم Yallapp أزرار التطبيق ورسائله، لا منتجاتك.

## أين يُكمل العميل طلبه؟

على موقع متجرك. يختار العميل المنتجات في التطبيق ويضيفها إلى السلة، وعند الدفع يُفتح متجرك على Ticimax في متصفح الهاتف. طرق الدفع وسعر الشحن والكوبونات هي نفسها الموجودة على موقعك، ويصل الطلب إلى لوحة Ticimax كالمعتاد. ولا يأخذ Yallapp أي عمولة منه.

وهناك حدّ ينبغي أن تعرفه. يبحث التطبيق عن العميل بين أعضاء متجرك برقم هاتفه:

- **إن كان الرقم لعضو في متجرك**، نقل التطبيق السلة إلى سلة هذا العضو على المتجر وفتح صفحة السلة، فيسجّل العميل الدخول هناك ويدفع.
- **وإن لم يكن مسجّلًا، أو تعذّر نقل السلة**، فُتحت صفحة المنتج على موقعك. وبهذه الطريقة يشتري العميل منتجًا واحدًا في كل مرة: إن كانت في السلة عدة منتجات، طلب منه التطبيق أن يشتريها واحدًا بعد الآخر.

> قبل أن تنشر التطبيق، جرّب طلبًا حقيقيًا في الحالتين: مرة برقم عضو في متجرك، ومرة برقم لا يعرفه المتجر.

## ماذا يفعل العميل في التطبيق؟

- يتصفّح الأقسام والمنتجات الجديدة والعروض، ويبحث، ويختار المقاس أو اللون.
- يستقبل إشعاراتك. ترسلها إلى الجميع أو إلى بعض عملائك، وتصل إليه تلقائيًا رسالة تذكير بسلة تركها ثلاث ساعات.
- يختار يوم التوصيل وموعده، أو يرسل هدية مع بطاقة، إن فعّلت ذلك. ولا تستطيع طلبات Ticimax حمل هذه التفاصيل، فتقرؤها في لوحة تحكم Yallapp تحت **توصيلات من التطبيق**. اطّلع على [أيام التوصيل والهدايا والعروض الخاطفة](/docs/delivery-and-offers).
- يستخدم التطبيق بلغته. نصوص التطبيق نفسه جاهزة بـ 13 لغة، منها العربية والتركية والإنجليزية، وعدد لغات تطبيقك بحسب باقتك.

ويعرض العرض الخاطف عدًّا تنازليًا في التطبيق، لكن موقعك هو الذي يحصّل السعر. فضع الخصم نفسه في Ticimax أيضًا.

أما نقاط الولاء والدفع بالبطاقة داخل التطبيق فللمتاجر التي تُحفظ منتجاتها في Yallapp فقط. وإن كنت تبيع منتجات رقمية، فلن يبيعها تطبيق iPhone التزامًا بقواعد Apple.

## كيف تربط تطبيق متجر Ticimax خطوة بخطوة؟

لوحة Ticimax بالتركية، وهذه أسماء الأزرار كما تظهر فيها:

1. افتح **Ayarlar › WS Yetki Kodu Yönetimi** (الإعدادات، ثم إدارة مفاتيح خدمة الويب) واختر **Yeni Ekle** (إضافة جديد).
2. أعطِ المفتاح اسمًا واختر **Yetki Kodu Oluştur** (إنشاء المفتاح).
3. فعّل قراءة المنتجات والأقسام والأعضاء والطلبات، مع صلاحيات السلة، ثم احفظ.
4. في Studio، اختر **مشروع جديد**، ثم اختر نوعه **متجر**، أو أحد أنواع المتاجر الجاهزة مثل الملابس أو مستحضرات التجميل.
5. في مصدر المحتوى، اختر الخيار الذي يظهر فيه اسم Ticimax. ثم ابدأ من قالب أو من صفحة فارغة، واكتب اسم المشروع.
6. في لوحة تحكم المشروع، افتح **مصدر المحتوى**، واختر **منصة متاجر أخرى** ثم **Ticimax**.
7. أدخل **عنوان المتجر** كما يكتبه العملاء، والصق **مفتاح خدمة الويب**، ثم اختر **حفظ ومتابعة**.

نتحقق من المفتاح مع متجرك قبل حفظه، ويُخزَّن مشفّرًا. ولا تتجاوز الخطوة الثالثة: يحتاج التطبيق إلى صلاحيتَي الأعضاء والطلبات ليجد طلبات العميل، وإلى صلاحيات السلة لينقلها إلى موقعك. والشرح الكامل في دليل [ربط Ticimax](/docs/ticimax).

بعد ذلك أضف شعارك وصمّم صفحاتك في محرر Studio، واعرض منتجاتك في بطاقات تصمّمها بنفسك. وتعرض لك [المعاينة](/docs/preview-your-app) التطبيق بمنتجاتك في المتصفح أو على هاتفك قبل أن تختار باقة.

## في أي متاجر تطبيقات يمكن نشره؟

- **Google Play**: في كل الباقات، وننشره نيابةً عنك.
- **App Store**: في الباقات التي تتضمّن تطبيق iPhone ([الأسعار](/pricing))، وننشره نيابةً عنك أيضًا.
- **Samsung Galaxy Store وHuawei AppGallery وXiaomi GetApps**: في كل الباقات. تنشر أنت الإصدار الأول، وبعد ربط حسابك هناك تصل الإصدارات الجديدة تلقائيًا.

يُنشر التطبيق باسمك وعلى حسابات المطوّرين الخاصة بك. فافتحها مبكرًا، لأن مراجعات Google وApple قد تستغرق من يوم إلى بضعة أسابيع. والحساب الشخصي على Google Play الذي أُنشئ بعد 13 نوفمبر 2023 يحتاج أيضًا إلى اختبار مغلق مع 12 شخصًا على الأقل لمدة 14 يومًا متتالية، ولا يحتاج إليه حساب الشركة. اطّلع على [حسابات المطوّرين](/docs/developer-accounts).

ولا يحتاج المنتج الجديد أو السعر الجديد إلى إصدار جديد من التطبيق.

## ممَّ تتكوّن التكلفة، وماذا تسأل قبل أن تقرّر؟

للتكلفة ثلاثة أجزاء:

- **باقة Studio.** يمكنك أن تصمّم مشروعك وتجرّبه أولًا، أما النشر فيحتاج إلى باقة. وفي كل باقات Studio إشعارات ومحادثة مع العملاء. أما تطبيق iPhone والحركة والقوالب وعدد الصفحات فبحسب الباقة: اطّلع على [الأسعار](/pricing).
- **حسابات المطوّرين**: رسوم لمرة واحدة لـ Google ورسوم سنوية لـ Apple، تدفعها إليهما مباشرة.
- **اشتراكك في Ticimax**، ويبقى كما هو.

ليس Yallapp من منتجات Ticimax، بل خدمة مستقلة تتصل بمتجرك بمفتاح. ويمكنك أن تسأل Ticimax وشركات أخرى عن التطبيق أيضًا؛ فهي أقدر منا على شرح عروضها، ولذلك لا نصفها هنا. ووجّه إلى الجميع الأسئلة نفسها:

- على حساب مَن سيُنشر التطبيق؟
- هل يشمل السعر تطبيق iPhone؟ ومن يرسل التحديثات؟
- هل يستطيع من ليس عضوًا شراء عدة منتجات في طلب واحد؟
- ماذا يحدث للتطبيق إن توقفت عن الدفع؟ في Yallapp يتوقف مؤقتًا إلى أن تجدّد.
- وماذا لو انتقلت إلى منصة أخرى؟ في Yallapp تختار مصدر محتوى آخر، ويستخدمه الإصدار التالي.

ولترى متاجر صُنعت في Studio، افتح [تجربة Studio](/demo/studio)، أو اقرأ [قصة متجر الملابس](/yallapp-studio/clothes)، أو اطّلع على ما يتضمّنه [تطبيق المتجر](/solutions/store).`,
      faq: [
        { q: "هل يمكن أن يكون لمتجري على Ticimax تطبيق iPhone أيضًا؟", a: "نعم، في الباقات التي تتضمّن تطبيق iPhone، ويُنشر على حساب المطوّر الخاص بك لدى Apple. أما تطبيق Android فمع كل الباقات." },
        { q: "هل أُدخل منتجاتي من جديد؟", a: "لا. يقرأ التطبيق المنتجات والأسعار والمخزون من متجرك على Ticimax، وتواصل إدارتها هناك." },
        { q: "هل يدفع العميل داخل التطبيق؟", a: "يملأ سلته في التطبيق ويدفع على موقع متجرك على Ticimax، الذي يُفتح في متصفح الهاتف. وتبقى طرق الدفع وأسعار الشحن كما هي على موقعك." },
        { q: "هل يعمل التطبيق بالعربية؟", a: "نعم. أزرار التطبيق ورسائله بالعربية ومن اليمين إلى اليسار. أما أسماء المنتجات وأوصافها فتظهر باللغة التي كتبتها بها في Ticimax." },
        { q: "هل Yallapp تابع لـ Ticimax؟", a: "لا. Yallapp خدمة مستقلة تتصل بمتجرك عبر مفتاح خدمة ويب تنشئه أنت من لوحة إدارة Ticimax." },
      ],
    },
    tr: {
      title: "Ticimax mobil uygulama: kendi markanızla nasıl yapılır?",
      metaTitle: "Ticimax mobil uygulama: kendi markanızla",
      description: "Ticimax mağazanıza kendi adınızla uygulama: ürün, fiyat ve stok nasıl gelir, sipariş nerede tamamlanır, WS yetki kodu nasıl alınır ve neye ödersiniz.",
      keyword: "Ticimax mobil uygulama",
      intro:
        "Kendi adınızı, simgenizi ve renklerinizi taşıyan bir Ticimax mobil uygulaması için kod yazmanız gerekmez. Onu Yallapp Studio'da tasarlarsınız; uygulama ürünleri, fiyatları ve stoku bir WS yetki koduyla mağazanızdan okur. Müşteriniz sepetini uygulamada doldurur, siparişini web sitenizde tamamlar. Ödeme yöntemleriniz, kargonuz ve siparişleriniz Ticimax'te kalır.",
      body: `## Ticimax mağazasına mobil uygulama ne zaman gerekir?

Web siteniz, bir ürün arayan kişiyi karşılar. Uygulama ise sizi zaten tanıyan müşterinin telefonunda durur: simgeniz ekranındadır, yarım kalan sepeti hatırlatılır, yeni ürün geldiğinde ona siz haber verirsiniz.

Bu yüzden ilk soru "uygulama kaça olur?" değil, "müşterilerim geri geliyor mu?" olmalı. Kahve, kozmetik, mama ya da çocuk giyim satan bir mağazanın yıl boyu telefonda durmak için nedeni vardır. Müşterilerinizin çoğu bir kez alıp gidiyorsa önce sitenizin mobil görünümüne ve kargo sürecinize emek verin. Uygulama bekleyebilir.

## Ticimax'ten uygulamaya neler gelir?

Bağlantı kurulunca uygulama mağazanızı canlı okur. Ürünleri ikinci bir panele yeniden girmezsiniz.

- **Ürünler ve kategoriler**: fotoğrafları ve beden, renk gibi seçenekleriyle.
- **Fiyatlar**: Ticimax'te indirimli fiyat girdiyseniz uygulamada önceki fiyatıyla birlikte görünür.
- **Stok**: sepet her seferinde mağazanıza göre, güncel fiyat, stok ve adet sınırlarıyla yeniden hesaplanır.
- **Müşterinin siparişleri**: uygulamaya telefon numarasıyla girilir ve siparişler mağazanızda bu numarayla bulunur.

Mağazanızı yönetmeye Ticimax panelinizde devam edersiniz. Ürün adları ve açıklamaları da orada yazdığınız gibi görünür: Yallapp uygulamanın kendi düğmelerini ve mesajlarını çevirir, ürünlerinizi çevirmez.

## Sipariş nerede tamamlanır?

Web sitenizde. Müşteri ürünleri uygulamada seçip sepete ekler. Ödemeye geçtiğinde Ticimax mağazanız telefonun tarayıcısında açılır. Ödeme yöntemleri, kargo ücreti ve kuponlar sitenizde nasılsa öyledir; sipariş de her zamanki gibi Ticimax panelinize düşer. Yallapp bu satıştan komisyon almaz.

Burada bilmeniz gereken bir sınır var. Uygulama, müşteriyi mağazanızın üyeleri arasında telefon numarasıyla arar:

- **Numara bir üyenize aitse** uygulama sepeti o üyenin mağazanızdaki sepetine aktarır ve sepet sayfanızı açar. Müşteri orada giriş yapıp öder.
- **Numara kayıtlı değilse ya da sepet aktarılamazsa** ürünün sitenizdeki sayfası açılır. Bu yolla her seferinde tek bir ürün alınabilir: sepette birkaç ürün varsa uygulama müşteriden onları teker teker almasını ister.

> Yayınlamadan önce iki durumu da gerçek bir siparişle deneyin: bir kez üyenizin numarasıyla, bir kez de mağazanızın tanımadığı bir numarayla.

## Müşteriler uygulamada neler yapabilir?

- Kategorileri, yeni ve indirimli ürünleri gezer, arama yapar, beden ya da renk seçer.
- Bildirimlerinizi alır. Herkese ya da müşterilerinizin bir bölümüne yazabilirsiniz; üç saattir sepette bekleyen ürünler için hatırlatma kendiliğinden gider.
- Açarsanız teslimat gününü ve saatini seçer ya da kartıyla birlikte hediye gönderir. Ticimax siparişi bu bilgileri taşıyamaz; onları Yallapp panelinizde **Uygulamadan gelen teslimatlar** altında görürsünüz. Ayrıntılar: [Teslimat günleri, hediyeler ve flaş indirimler](/docs/delivery-and-offers).
- Uygulamayı kendi dilinde kullanır. Uygulamanın kendi metinleri Türkçe, İngilizce ve Arapça dahil 13 dilde hazırdır. Kaç dil kullanabileceğiniz paketinize bağlıdır.

Flaş indirim uygulamada geri sayımla görünür, ancak tahsil edilen fiyat sitenizdeki fiyattır. Aynı indirimi Ticimax'te de tanımlayın.

Sadakat puanları ve uygulama içinde kartla ödeme yalnızca ürünleri Yallapp'te tutulan mağazalar içindir. Dijital ürün satıyorsanız Apple'ın kuralları nedeniyle iPhone uygulaması bunları satmaz.

## Ticimax mobil uygulama bağlantısı nasıl kurulur?

1. Ticimax yönetim panelinizde **Ayarlar › WS Yetki Kodu Yönetimi**'ni açın ve **Yeni Ekle**'yi seçin.
2. Koda bir ad verin ve **Yetki Kodu Oluştur**'u seçin.
3. Ürün, kategori, üye ve sipariş okuma izinlerini, ayrıca sepet izinlerini açıp kaydedin.
4. Studio'da **Yeni proje**'yi seçin. Proje türü olarak **Mağaza**'yı ya da giyim, kozmetik gibi hazır mağaza türlerinden birini seçin.
5. İçerik kaynağında Ticimax'in adının geçtiği seçeneği işaretleyin. Bir şablonla ya da boş bir sayfayla başlayın ve projenize ad verin.
6. Projenin panelinde **İçerik kaynağı**'nı açın; **Başka bir mağaza platformu**'nu, ardından **Ticimax**'i seçin.
7. **Mağaza adresi**'ni müşterilerinizin yazdığı gibi girin, **Web servis yetki kodu**'nu yapıştırın ve **Kaydet ve devam et**'i seçin.

Kod, kaydedilmeden önce mağazanızla kontrol edilir ve şifreli saklanır. Üçüncü adıma dikkat edin: üye ve sipariş izinleri olmadan uygulama müşterinin siparişlerini bulamaz, sepet izinleri olmadan da sepeti sitenize aktaramaz. Adımların tamamı [Ticimax'i bağlayın](/docs/ticimax) rehberindedir.

Ardından logonuzu ekler, sayfalarınızı Studio düzenleyicisinde tasarlar, ürünlerinizi kendi tasarladığınız kartlarda gösterirsiniz. [Önizleme](/docs/preview-your-app), siz daha paket seçmeden uygulamayı kendi ürünlerinizle tarayıcınızda ya da telefonunuzda çalıştırır.

## Hangi uygulama mağazalarında yer alabilir?

- **Google Play**: her pakette; sizin için biz yayınlarız.
- **App Store**: iPhone uygulamasını içeren paketlerde ([Fiyatlar](/pricing)); onu da biz yayınlarız.
- **Samsung Galaxy Store, Huawei AppGallery ve Xiaomi GetApps**: her pakette. İlk sürümü siz yayınlarsınız; oradaki hesabınızı bağladıktan sonra yeni sürümler kendiliğinden gider.

Uygulama sizin adınızla, sizin geliştirici hesaplarınızda yayınlanır. Bu hesapları erken açın: Google ve Apple'ın kontrolleri bir günden birkaç haftaya kadar sürebilir. 13 Kasım 2023'ten sonra açılmış kişisel bir Google Play hesabında ayrıca en az 12 kişiyle, kesintisiz 14 gün süren kapalı bir test gerekir. Şirket hesabında gerekmez. Bkz. [Geliştirici hesapları](/docs/developer-accounts).

Yeni ürün eklemek ya da fiyat değiştirmek için uygulamanın yeni sürümünü çıkarmanız gerekmez.

## Neye ödersiniz, karar vermeden önce neyi sormalısınız?

Maliyetin üç parçası vardır:

- **Studio paketi.** Projenizi önce tasarlayıp deneyebilirsiniz; yayınlamak için paket gerekir. Bildirimler ve müşterilerle sohbet her Studio paketinde vardır. iPhone uygulaması, hareket, şablonlar ve sayfa sayısı pakete göre değişir: [Fiyatlar](/pricing).
- **Geliştirici hesapları**: Google'a bir kez, Apple'a her yıl ödenen ücret. İkisini de doğrudan onlara ödersiniz.
- **Ticimax aboneliğiniz**: olduğu gibi devam eder.

Yallapp, Ticimax'in bir ürünü değildir; mağazanıza yetki koduyla bağlanan ayrı bir hizmettir. Uygulama için Ticimax'e ve başka firmalara da danışabilirsiniz. Kendi tekliflerini en doğru onlar anlatır, bu yüzden burada yazmıyoruz. Herkese aynı soruları sorun:

- Uygulama kimin geliştirici hesabında yayınlanacak?
- iPhone uygulaması dahil mi, güncellemeleri kim gönderecek?
- Üye olmayan biri tek siparişte birkaç ürün alabiliyor mu?
- Ödemeyi bırakırsam uygulama ne olur? Yallapp'te siz yenileyene kadar duraklatılır.
- E-ticaret altyapımı değiştirirsem ne olur? Yallapp'te başka bir içerik kaynağı seçersiniz; bir sonraki derleme onu kullanır.

Studio'da yapılmış mağazaları görmek için [Studio demosunu](/demo/studio) açın, [giyim mağazasının hikâyesini](/yallapp-studio/clothes) okuyun ya da bir [mağaza uygulamasında](/solutions/store) neler olduğuna bakın.`,
      faq: [
        { q: "Ticimax mağazam için iPhone uygulaması da olur mu?", a: "Evet, iPhone uygulamasını içeren paketlerde. Kendi Apple geliştirici hesabınızda yayınlanır. Android uygulaması her pakette vardır." },
        { q: "Ürünlerimi uygulamaya yeniden girmem gerekir mi?", a: "Hayır. Uygulama ürünleri, fiyatları ve stoku Ticimax mağazanızdan okur; siz onları Ticimax'te yönetmeye devam edersiniz." },
        { q: "Müşteri uygulamanın içinde mi öder?", a: "Sepetini uygulamada doldurur, ödemeyi telefonun tarayıcısında açılan Ticimax mağazanızda yapar. Ödeme yöntemleriniz ve kargo ücretleriniz sitenizdekiyle aynıdır." },
        { q: "Müşteriler uygulamaya nasıl giriş yapar?", a: "Telefon numarası ve WhatsApp'tan gelen tek kullanımlık kodla. Uygulama, siparişlerini Ticimax mağazanızda bu numarayla bulur." },
        { q: "Yallapp, Ticimax'e mi ait?", a: "Hayır. Yallapp ayrı bir hizmettir. Mağazanıza, Ticimax yönetim panelinizde sizin oluşturduğunuz bir web servis yetki koduyla bağlanır." },
      ],
    },
  },
};
