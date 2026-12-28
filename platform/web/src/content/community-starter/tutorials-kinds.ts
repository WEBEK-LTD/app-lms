import type { StarterTutorial } from "./types";

/**
 * The team's tutorials for the kinds of projects only Yallapp Studio makes
 * (food delivery, multi-vendor, delivery companies, rides, taxis and
 * schools), each from its Studio demo, with screenshots shot on a local
 * production build (tests/e2e/starter-shots.spec.ts).
 */
export const TUTORIALS_KINDS: StarterTutorial[] = [
  // ---------------------------------------------------------------------------
  {
    key: "studio-food-delivery",
    section: "restaurants",
    level: "beginner",
    tags: ["food-delivery", "studio", "restaurants", "couriers"],
    cover: "/community/starter/food-delivery-editor.jpg",
    title: {
      en: "Build a food delivery app in Yallapp Studio, from the Sofra Eats demo",
      ar: "ابنِ تطبيق توصيل طعام في Yallapp Studio انطلاقًا من العرض التجريبي Sofra Eats",
      tr: "Sofra Eats demosundan Yallapp Studio'da bir yemek teslimatı uygulaması yapın",
    },
    summary: {
      en: "Start from Sofra Eats, Studio's food delivery demo, put in your own restaurants, set your delivery prices and couriers, and follow every order from the project's dashboard.",
      ar: "ابدأ من Sofra Eats، العرض التجريبي لتوصيل الطعام في Studio، وأضف مطاعمك، واضبط أسعار التوصيل ومندوبيك، وتابع كل طلب من لوحة تحكم المشروع.",
      tr: "Studio'nun yemek teslimatı demosu Sofra Eats ile başlayın, kendi restoranlarınızı ekleyin, teslimat fiyatlarınızı ve kuryelerinizi ayarlayın, her siparişi projenin panelinden izleyin.",
    },
    body: {
      en: `A food delivery app lets customers order from several restaurants under your name, while your couriers take the orders to the door. This tutorial starts from Sofra Eats, Yallapp Studio's food delivery demo, and takes you to an app ready to build.

## 1. Start from the Sofra Eats demo

Choose the demo, try it, then open **Make it yours**. Type **Your app's name**, select **Upload your logo** (a PNG or SVG file; skip it and a logo is made from your name) and pick your colour. The live preview on the right changes as you go. **Comes with your app** lists what the project starts with: all 13 pages and tabs, 3 restaurants with menus, real photos and texts, English, Arabic and Turkish, sign-in and the account menu, and light and dark. Select **Create my app**.

![Make it yours, from Sofra Eats](/community/starter/food-delivery-demo.jpg)

## 2. Your first steps in the editor

The Studio editor opens on the home page. **Your first steps** shows what is left: your name, logo and colour are done when you make the app; next comes **Put in your own restaurants**, because the 3 restaurants are samples from the Sofra Eats demo. **Open my restaurants** takes you to them. Tap anything in the phone to change it, and select **Publish** to send the page to your app.

![The Studio editor with Your first steps](/community/starter/food-delivery-editor.jpg)

## 3. The project's dashboard

The project's overview has **Open the editor** and **Try it on your phone**, a note on the sample entries (edit one and it becomes yours, or select **Remove all sample data**), and the **Before you publish** list. The menu holds the food delivery pages: **Live map**, **Food orders**, **Restaurants**, **Courier jobs**, **Couriers** and **Delivery settings**, among others.

![The project's overview](/community/starter/food-delivery-project.jpg)

## 4. Set your delivery prices first

Until your prices are set, the app can't take orders. Open **Delivery settings** and, on **Prices**, choose your currency and how a delivery is priced: **One price** for every delivery, **By distance** (a start price and a price per kilometre in a straight line), or **By area** (each area has its price and the customer picks theirs). Select **Save settings**. The **Tracking and jobs** and **Food orders** tabs hold the rest.

![Delivery settings](/community/starter/food-delivery-delivery.jpg)

## 5. Put in your own restaurants

**Restaurants** lists the places customers order from, each with its menu, opening hours, staff and your share of its orders. The demo's ones are marked as coming from Sofra Eats, with a link to change them. Select **Add a restaurant** for each of yours.

![Restaurants](/community/starter/food-delivery-restaurants.jpg)

## 6. Add your couriers

On **Couriers**, fill in **Add a courier**: their name, the mobile number they sign in with and, if you like, their vehicle. Select **Add**. By default your couriers work in their own app, named after yours. You can change that in **Delivery settings**, under **Where your couriers work**: choose **In Yallapp Courier**, Yallapp's own app for couriers, and you build nothing for them. Your customers' app never shows the couriers' screens.

![Couriers](/community/starter/food-delivery-couriers.jpg)

## 7. Follow the orders

**Food orders** shows every order from the app. Restaurants accept them; you can step in at any stage. At the top are the orders delivered this month, sales, your share and delivery fees. Filter by **Waiting for the restaurant**, **Delivered** or **Turned down, cancelled or failed**. The **Statement** at the foot shows each restaurant's month: what it sold, your share and what you owe it. **Live map** and **Courier jobs** follow the couriers.

![Food orders](/community/starter/food-delivery-food-orders.jpg)

## 8. Build and publish

A food delivery project makes two apps: your customers' app and your couriers' app (none when they use Yallapp Courier). **Builds & downloads** shows both side by side, each with its own builds and store listing. You can design and try before you choose a plan; building and publishing need one of Studio's plans, and the [pricing page](/pricing) shows which of them include the second app.

Later, to bring in supermarkets and shops with their own panels, turn on the multi-vendor kind in the project's settings: your restaurants and orders stay.

Guides: [Yallapp Studio](/docs/yallapp-studio), [Yallapp Courier for your couriers](/docs/yallapp-courier), [Multi-vendor apps](/docs/multi-vendor) and [Builds and downloads](/docs/builds).`,
      ar: `يتيح تطبيق توصيل الطعام لعملائك الطلب من عدة مطاعم باسمك، بينما يوصل مندوبوك الطلبات إلى الباب. يبدأ هذا الدرس من Sofra Eats، العرض التجريبي لتوصيل الطعام في Yallapp Studio، ويصل بك إلى تطبيق جاهز للبناء.

## 1. ابدأ من العرض التجريبي Sofra Eats

اختر العرض التجريبي وجرّبه، ثم افتح **خلّيه بتاعك**. اكتب **اسم تطبيقك**، واختر **ارفع اللوجو بتاعك** (ملف PNG أو SVG؛ وإن تخطيته صُنع شعار من اسمك)، ثم اختر لونك. تتغيّر المعاينة المباشرة على اليمين أثناء عملك. وتعرض **بييجي مع تطبيقك** ما يبدأ به المشروع: كل الصفحات والتبويبات الـ 13، و3 مطاعم بقوائمها، وصور ونصوص حقيقية، والإنجليزية والعربية والتركية، وتسجيل الدخول وقائمة الحساب، والوضعين الفاتح والداكن. اختر **اعمل تطبيقي**.

![خلّيه بتاعك، من Sofra Eats](/community/starter/food-delivery-demo.jpg)

## 2. خطواتك الأولى في المحرر

يُفتح محرر Studio على الصفحة الرئيسية. تعرض **أول خطواتك** ما بقي: الاسم والشعار واللون تكتمل حين تُنشئ التطبيق، ثم تأتي **حط مطاعمك إنت**، لأن المطاعم الثلاثة عينات من العرض التجريبي Sofra Eats. ويأخذك **افتح مطاعمي** إليها. انقر أي شيء داخل الهاتف لتغييره، واختر **نشر** لإرسال الصفحة إلى تطبيقك.

![محرر Studio مع أول خطواتك](/community/starter/food-delivery-editor.jpg)

## 3. لوحة تحكم المشروع

في نظرة المشروع العامة زرّا **افتح المحرر** و**جرّبه على تليفونك**، وملاحظة عن العينات (عدّل إحداها فتصبح لك، أو اختر **إزالة كل البيانات التجريبية**)، وقائمة **قبل ما تنشر**. وتضم القائمة الجانبية صفحات توصيل الطعام: **الخريطة المباشرة** و**طلبات الطعام** و**المطاعم** و**مهام المندوبين** و**المناديب** و**إعدادات التوصيل**، وغيرها.

![النظرة العامة للمشروع](/community/starter/food-delivery-project.jpg)

## 4. اضبط أسعار التوصيل أولًا

لا يستطيع التطبيق استقبال الطلبات قبل ضبط أسعارك. افتح **إعدادات التوصيل**، وفي **الأسعار** اختر عملتك وطريقة تسعير التوصيل: **سعر واحد** لكل توصيل، أو **حسب المسافة** (سعر بداية وسعر لكل كيلومتر في خط مستقيم)، أو **حسب المنطقة** (لكل منطقة سعرها ويختار العميل منطقته). اختر **احفظ الإعدادات**. وفي تبويبي **التتبع والمهام** و**طلبات الطعام** بقية الإعدادات.

![إعدادات التوصيل](/community/starter/food-delivery-delivery.jpg)

## 5. أضف مطاعمك

تعرض **المطاعم** الأماكن التي يطلب منها العملاء، لكلٍّ منها قائمته ومواعيد عمله وموظفوه وحصتك من طلباته. وتظهر مطاعم العرض التجريبي معلّمة بأنها من Sofra Eats مع رابط لتغييرها. اختر **إضافة مطعم** لكل مطعم من مطاعمك.

![المطاعم](/community/starter/food-delivery-restaurants.jpg)

## 6. أضف مندوبيك

في **المناديب** املأ **أضف مندوبًا**: الاسم، ورقم الجوال الذي يسجّل به الدخول، والمركبة إن شئت. اختر **إضافة**. يعمل مندوبوك افتراضيًا في تطبيق خاص بهم يحمل اسم تطبيقك. ويمكنك تغيير ذلك في **إعدادات التوصيل** تحت **أين يعمل مناديبك**: اختر **في Yallapp Courier**، تطبيق Yallapp الخاص بالمندوبين، فلا تبني لهم شيئًا. ولا يعرض تطبيق عملائك شاشات المندوبين أبدًا.

![المناديب](/community/starter/food-delivery-couriers.jpg)

## 7. تابع الطلبات

تعرض **طلبات الطعام** كل طلب من التطبيق. تقبل المطاعم الطلبات، ويمكنك التدخّل في أي مرحلة. في الأعلى الطلبات المسلّمة هذا الشهر والمبيعات وحصتك ورسوم التوصيل. صفِّ حسب **بانتظار المطعم** أو **تم تسليمها** أو **مرفوضة أو ملغاة أو لم تُسلّم**. ويعرض **كشف الحساب** أسفل الصفحة شهر كل مطعم: ما باعه وحصتك وما تدين له به. وتتابع **الخريطة المباشرة** و**مهام المندوبين** المندوبين.

![طلبات الطعام](/community/starter/food-delivery-food-orders.jpg)

## 8. البناء والنشر

يُنتج مشروع توصيل الطعام تطبيقين: تطبيق عملائك وتطبيق مندوبيك (ولا يُبنى الثاني إن عملوا في Yallapp Courier). وتعرض **الإصدارات والتنزيلات** التطبيقين جنبًا إلى جنب، لكلٍّ منهما عمليات بنائه وصفحته في المتجر. يمكنك التصميم والتجربة قبل اختيار باقة، أما البناء والنشر فيحتاجان إلى إحدى باقات Studio، وتعرض [صفحة الأسعار](/pricing) أيّ الباقات تشمل التطبيق الثاني.

ولاحقًا، إن أردت ضمّ متاجر كبرى ومحلات لكلٍّ منها لوحته، فعّل النوع متعدد المتاجر من إعدادات المشروع: تبقى مطاعمك وطلباتك كما هي.

الأدلة: [Yallapp Studio](/docs/yallapp-studio) و[Yallapp Courier لمناديبك](/docs/yallapp-courier) و[التطبيقات متعددة المتاجر](/docs/multi-vendor) و[عمليات البناء والتنزيلات](/docs/builds).`,
      tr: `Bir yemek teslimatı uygulaması, müşterilerinizin sizin adınızla birkaç restorandan sipariş vermesini, kuryelerinizin de siparişleri kapıya götürmesini sağlar. Bu rehber Yallapp Studio'nun yemek teslimatı demosu Sofra Eats ile başlar ve sizi derlenmeye hazır bir uygulamaya götürür.

## 1. Sofra Eats demosuyla başlayın

Demoyu seçin, deneyin, ardından **Kendinizin yapın** sayfasını açın. **Uygulamanızın adı** alanını doldurun, **Logonuzu yükleyin**'i seçin (PNG veya SVG dosyası; atlarsanız adınızdan bir logo yapılır) ve renginizi seçin. Sağdaki canlı önizleme siz ilerledikçe değişir. **Uygulamanızla gelenler** projenin neyle başladığını listeler: 13 sayfa ve sekmenin tümü, menüleriyle 3 restoran, gerçek fotoğraflar ve metinler, İngilizce, Arapça ve Türkçe, giriş ve hesap menüsü, açık ve koyu mod. **Uygulamamı oluştur**'u seçin.

![Sofra Eats'ten Kendinizin yapın](/community/starter/food-delivery-demo.jpg)

## 2. Düzenleyicide ilk adımlarınız

Studio düzenleyicisi ana sayfada açılır. **İlk adımlarınız** kalanları gösterir: adınız, logonuz ve renginiz uygulamayı oluşturduğunuzda tamamlanır; sırada **Kendi restoranlarınızı koyun** vardır, çünkü 3 restoran Sofra Eats demosundan örneklerdir. **Restoranlarımı aç** sizi onlara götürür. Değiştirmek için telefondaki herhangi bir şeye dokunun ve sayfayı uygulamanıza göndermek için **Yayınla**'yı seçin.

![İlk adımlarınız ile Studio düzenleyicisi](/community/starter/food-delivery-editor.jpg)

## 3. Projenin paneli

Projenin genel bakışında **Düzenleyiciyi açın** ve **Telefonunuzda deneyin**, örnek kayıtlarla ilgili bir not (birini düzenleyin, sizin olur; ya da **Tüm örnek verileri kaldır**'ı seçin) ve **Yayınlamadan önce** listesi vardır. Menüde yemek teslimatı sayfaları bulunur: **Canlı harita**, **Yemek siparişleri**, **Restoranlar**, **Kurye işleri**, **Kuryeler** ve **Teslimat ayarları**, ve diğerleri.

![Projenin genel bakışı](/community/starter/food-delivery-project.jpg)

## 4. Önce teslimat fiyatlarınızı belirleyin

Fiyatlarınız belirlenene kadar uygulama sipariş alamaz. **Teslimat ayarları**'nı açın ve **Fiyatlar** sekmesinde para biriminizi ve teslimatın nasıl fiyatlandığını seçin: her teslimat için **Tek fiyat**, **Mesafeye göre** (bir başlangıç fiyatı ve düz çizgide kilometre başına fiyat) veya **Bölgeye göre** (her bölgenin kendi fiyatı vardır, müşteri kendininkini seçer). **Ayarları kaydet**'i seçin. **Takip ve işler** ve **Yemek siparişleri** sekmelerinde geri kalanı vardır.

![Teslimat ayarları](/community/starter/food-delivery-delivery.jpg)

## 5. Kendi restoranlarınızı ekleyin

**Restoranlar**, müşterilerin sipariş verdiği yerleri listeler; her birinin menüsü, çalışma saatleri, personeli ve siparişlerinden sizin payınız vardır. Demonun restoranları Sofra Eats'ten geldikleri belirtilerek, değiştirme bağlantısıyla gösterilir. Her restoranınız için **Restoran ekle**'yi seçin.

![Restoranlar](/community/starter/food-delivery-restaurants.jpg)

## 6. Kuryelerinizi ekleyin

**Kuryeler** sayfasında **Kurye ekleyin** formunu doldurun: adı, giriş yapacağı cep telefonu numarası ve isterseniz aracı. **Ekle**'yi seçin. Kuryeleriniz varsayılan olarak uygulamanızın adını taşıyan kendi uygulamalarında çalışır. Bunu **Teslimat ayarları**'nda, **Kuryeleriniz nerede çalışır** altında değiştirebilirsiniz: Yallapp'ın kuryeler için kendi uygulaması olan **Yallapp Courier'da** seçeneğini seçin, onlar için hiçbir şey derlemezsiniz. Müşterilerinizin uygulaması kurye ekranlarını hiçbir zaman göstermez.

![Kuryeler](/community/starter/food-delivery-couriers.jpg)

## 7. Siparişleri izleyin

**Yemek siparişleri** uygulamadan gelen her siparişi gösterir. Restoranlar siparişleri kabul eder; siz her aşamada devreye girebilirsiniz. Üstte bu ay teslim edilen siparişler, satışlar, payınız ve teslimat ücretleri yer alır. **Restoranı bekliyor**, **Teslim edildi** veya **Reddedildi, iptal edildi veya teslim edilemedi** ile süzün. Sayfanın altındaki **Hesap özeti** her restoranın ayını gösterir: ne sattığını, payınızı ve ona borcunuzu. **Canlı harita** ve **Kurye işleri** kuryeleri izler.

![Yemek siparişleri](/community/starter/food-delivery-food-orders.jpg)

## 8. Derleyin ve yayınlayın

Bir yemek teslimatı projesi iki uygulama üretir: müşterilerinizin uygulaması ve kuryelerinizin uygulaması (kuryeler Yallapp Courier kullanıyorsa ikincisi yoktur). **Derlemeler ve indirmeler** ikisini yan yana gösterir; her birinin kendi derlemeleri ve mağaza sayfası vardır. Paket seçmeden önce tasarlayıp deneyebilirsiniz; derlemek ve yayınlamak Studio paketlerinden birini gerektirir, hangilerinin ikinci uygulamayı içerdiğini [fiyatlandırma sayfası](/pricing) gösterir.

Daha sonra kendi panelleri olan süpermarketleri ve mağazaları da eklemek için projenin ayarlarında çok satıcılı türü açın: restoranlarınız ve siparişleriniz kalır.

Rehberler: [Yallapp Studio](/docs/yallapp-studio), [Kuryeleriniz için Yallapp Courier](/docs/yallapp-courier), [Çok satıcılı uygulamalar](/docs/multi-vendor) ve [Derlemeler ve indirmeler](/docs/builds).`,
    },
  },

  // ---------------------------------------------------------------------------
  {
    key: "studio-multi-vendor",
    section: "restaurants",
    level: "advanced",
    tags: ["multi-vendor", "delivery", "studio", "offers"],
    cover: "/community/starter/multi-vendor-demo.jpg",
    title: {
      en: "Run a multi-vendor app: places, joining forms, offers, complaints and statements",
      ar: "أدِر تطبيقًا متعدد المتاجر: الأماكن ونماذج الانضمام والعروض والشكاوى وكشوف الحساب",
      tr: "Çok satıcılı bir uygulama yönetin: yerler, katılım formları, kampanyalar, şikâyetler ve hesap dökümleri",
    },
    summary: {
      en: "From the Zad demo to a delivery app for many restaurants, supermarkets and shops: the app's settings, adding places by hand or by a joining form, offers and the club, complaints and each place's statements.",
      ar: "من العرض التجريبي Zad إلى تطبيق توصيل لعدة مطاعم ومتاجر كبرى ومحلات: إعدادات التطبيق، وإضافة الأماكن يدويًا أو عبر نموذج انضمام، والعروض والنادي، والشكاوى، وكشف حساب كل مكان.",
      tr: "Zad demosundan birçok restoran, süpermarket ve mağaza için bir teslimat uygulamasına: uygulamanın ayarları, yerleri elle veya katılım formuyla eklemek, kampanyalar ve kulüp, şikâyetler ve her yerin hesap dökümü.",
    },
    body: {
      en: `A multi-vendor app puts many restaurants, supermarkets and shops in one delivery app under your name. Each place takes its own orders in its own panel, and you run the whole app from the project's dashboard. This tutorial starts from Zad, Yallapp Studio's multi-vendor demo.

## 1. Start from the Zad demo

On **Make it yours**, type **Your app's name**, add your logo and pick your colour. **Comes with your app** lists all 25 pages and tabs and 3 places: restaurants and a supermarket. Select **Create my app**. A food delivery project can also become a multi-vendor app later, keeping its restaurants and orders.

![Make it yours, from Zad](/community/starter/multi-vendor-demo.jpg)

## 2. The app's dashboard

The overview shows the project with its sample entries and **Before you publish**. The menu has the multi-vendor app's pages: the orders from every place, **Complaints**, **Vendors**, **Joining**, **Offers & club** and **Statements**, then the couriers and **Delivery settings**. In the editor, **Your first steps** suggests **Put in your own places**, with **Open my places**.

![The multi-vendor app's overview](/community/starter/multi-vendor-project.jpg)

## 3. The app's settings

The settings page sets how the whole app works: **Country and currency**, **Taxes** (the rate and its name on receipts), the ways to pay, pick-up, orders for later, the club and the wallet. Each place sets its own delivery on its panel. If your plan doesn't include multi-vendor apps yet, the page says so: you can set everything up, and the app opens the places once it does.

![The multi-vendor app's settings](/community/starter/multi-vendor-market-settings.jpg)

## 4. Add places yourself

**Vendors** lists each place with its menu or catalog, opening hours, staff and your share of its orders. Select **Add a vendor** to add one with its details, hours, delivery and staff. For each place you set its commission, as a percentage or a fixed amount, and its tax rate. Set your delivery prices on **Delivery settings** first: until then the app can't take orders.

![Vendors](/community/starter/multi-vendor-restaurants.jpg)

## 5. Or let places join by a form

On **Joining**, make a form under **Joining forms**, add your questions, open it and share its link. New ones arrive under **Applications**, in **Waiting for an answer** and **Answered**. Read each one, ask for more, accept it or turn it down; the place is emailed each time. Accepting adds the place.

![Joining](/community/starter/multi-vendor-market-joining.jpg)

## 6. What each place does

A place's staff sign in to their panel on the web with a code sent to their email. They take new orders (accept with a time, turn down, prepare, mark ready), set the place busy or pause orders, keep the menu or catalog and stock up to date, and import a catalog from Excel, CSV, TSV, JSON or a Google Sheets export, up to 5 MB a file. Each chooses who delivers: your couriers, or its own delivery with its own fee. Places never see customers' phone numbers or emails.

## 7. Offers and the club

On **Offers & club**, fill in **New offer**: the name customers see, a code (**Code (empty: applies by itself)**), what it takes off, limits, dates, **First order only** if you like, and **Who bears it**: you or the place. Select **Add offer**. The statements show who bore each discount.

![Offers & club](/community/starter/multi-vendor-market-offers.jpg)

## 8. Complaints

Customers can complain about an order from the moment it's placed until 48 hours after it arrives. Your team answers on **Complaints**, in **Waiting on you**, **Waiting on the customer**, **Assigned to me** and **Closed**, and decides: a full or partial refund to the card, to the wallet or as a coupon, compensation, or a reply that declines it. Places read only what you share with them.

![Complaints](/community/starter/multi-vendor-market-complaints.jpg)

## 9. Statements

On **Statements**, choose a month and select **Show**: orders, sales, your commission and charges, what you earn and the net, then each place's net after refunds (positive, you owe the place; negative, it owes you). Customers' card payments go to your own payment account, never to Yallapp; you settle with each place yourselves.

![Statements](/community/starter/multi-vendor-market-statements.jpg)

Guides: [Multi-vendor apps](/docs/multi-vendor), [Yallapp Studio](/docs/yallapp-studio) and [Card payments](/docs/card-payments).`,
      ar: `يجمع التطبيق متعدد المتاجر مطاعم ومتاجر كبرى ومحلات كثيرة في تطبيق توصيل واحد باسمك. يستقبل كل مكان طلباته في لوحته الخاصة، وتدير أنت التطبيق كله من لوحة تحكم المشروع. يبدأ هذا الدرس من Zad، العرض التجريبي متعدد المتاجر في Yallapp Studio.

## 1. ابدأ من العرض التجريبي Zad

في **خلّيه بتاعك** اكتب **اسم تطبيقك** وأضف شعارك واختر لونك. وتعرض **بييجي مع تطبيقك** كل الصفحات والتبويبات الـ 25 و3 أماكن: مطاعم ومتجرًا كبيرًا. اختر **اعمل تطبيقي**. ويمكن لمشروع توصيل طعام أيضًا أن يصبح تطبيقًا متعدد المتاجر لاحقًا مع الاحتفاظ بمطاعمه وطلباته.

![خلّيه بتاعك، من Zad](/community/starter/multi-vendor-demo.jpg)

## 2. لوحة تحكم التطبيق

تعرض النظرة العامة المشروع بعيناته وقائمة **قبل ما تنشر**. وفي القائمة الجانبية صفحات التطبيق متعدد المتاجر: طلبات كل الأماكن و**الشكاوى** و**التجار** و**الانضمام** و**العروض والنادي** و**كشوف الحساب**، ثم المناديب و**إعدادات التوصيل**. وفي المحرر تقترح **أول خطواتك** الخطوة **حط أماكنك إنت** مع زر **افتح أماكني**.

![النظرة العامة للتطبيق متعدد المتاجر](/community/starter/multi-vendor-project.jpg)

## 3. إعدادات التطبيق

تضبط صفحة الإعدادات طريقة عمل التطبيق كله: **الدولة والعملة**، و**الضرائب** (النسبة واسمها في الإيصالات)، وطرق الدفع، والاستلام من المكان، والطلبات لوقت لاحق، والنادي والمحفظة. ويضبط كل مكان توصيله في لوحته. وإن لم تشمل باقتك التطبيقات متعددة المتاجر بعد، تخبرك الصفحة بذلك: يمكنك إعداد كل شيء، ويفتح التطبيق الأماكن حين تشملها الباقة.

![إعدادات التطبيق متعدد المتاجر](/community/starter/multi-vendor-market-settings.jpg)

## 4. أضف الأماكن بنفسك

تعرض **التجار** كل مكان بقائمته أو كتالوجه ومواعيد عمله وموظفيه وحصتك من طلباته. اختر **إضافة بائع** لإضافة مكان ببياناته ومواعيده وتوصيله وموظفيه. ولكل مكان تحدد عمولته، نسبة مئوية أو مبلغًا ثابتًا، ونسبة ضريبته. واضبط أسعار التوصيل في **إعدادات التوصيل** أولًا: لا يستقبل التطبيق الطلبات قبل ذلك.

![التجار](/community/starter/multi-vendor-restaurants.jpg)

## 5. أو دع الأماكن تنضم عبر نموذج

في **الانضمام** أنشئ نموذجًا تحت **نماذج الانضمام**، وأضف أسئلتك، وافتحه وشارك رابطه. تصل الطلبات الجديدة تحت **الطلبات** في **بانتظار الرد** و**تم الرد عليها**. اقرأ كل طلب، واطلب المزيد، واقبله أو ارفضه؛ ويُبلَّغ المكان بالبريد الإلكتروني في كل مرة. والقبول يضيف المكان.

![الانضمام](/community/starter/multi-vendor-market-joining.jpg)

## 6. ما يفعله كل مكان

يسجّل موظفو المكان الدخول إلى لوحتهم على الويب برمز يصل إلى بريدهم. يستقبلون الطلبات الجديدة (القبول مع وقت، أو الرفض، ثم التحضير ووضع علامة الجاهزية)، ويجعلون المكان مشغولًا أو يوقفون الطلبات مؤقتًا، ويحدّثون القائمة أو الكتالوج والمخزون، ويستوردون كتالوجًا من Excel أو CSV أو TSV أو JSON أو ملف مُصدَّر من Google Sheets حتى 5 ميغابايت للملف. ويختار كل مكان من يوصل: مندوبوك، أو توصيله الخاص برسومه. ولا ترى الأماكن أرقام هواتف العملاء أو بريدهم الإلكتروني أبدًا.

## 7. العروض والنادي

في **العروض والنادي** املأ **عرض جديد**: الاسم الذي يراه العملاء، والرمز (**الكود (فارغ: يُطبَّق تلقائيًا)**)، وقيمة الخصم، والحدود، والتواريخ، و**للطلب الأول فقط** إن شئت، و**من يتحمله**: أنت أو المكان. اختر **إضافة العرض**. وتُظهر كشوف الحساب من تحمّل كل خصم.

![العروض والنادي](/community/starter/multi-vendor-market-offers.jpg)

## 8. الشكاوى

يمكن للعملاء الشكوى من طلب منذ لحظة تقديمه حتى 48 ساعة بعد وصوله. يرد فريقك في **الشكاوى**، ضمن **بانتظار ردك** و**بانتظار العميل** و**المسندة إليّ** و**المغلقة**، ويقرر: استرداد كامل أو جزئي إلى البطاقة أو المحفظة أو في صورة قسيمة، أو تعويض، أو رد يرفض الشكوى. ولا تقرأ الأماكن إلا ما تشاركه معها.

![الشكاوى](/community/starter/multi-vendor-market-complaints.jpg)

## 9. كشوف الحساب

في **كشوف الحساب** اختر شهرًا ثم **عرض**: الطلبات، والمبيعات، وعمولتك ورسومك، وما تكسبه، والصافي، ثم صافي كل مكان بعد المبالغ المستردة (موجب: تدين أنت للمكان؛ سالب: يدين لك). تذهب مدفوعات العملاء بالبطاقة إلى حساب الدفع الخاص بك، لا إلى Yallapp أبدًا، وتتسوّى أنت مع كل مكان.

![كشوف الحساب](/community/starter/multi-vendor-market-statements.jpg)

الأدلة: [التطبيقات متعددة المتاجر](/docs/multi-vendor) و[Yallapp Studio](/docs/yallapp-studio) و[الدفع بالبطاقة](/docs/card-payments).`,
      tr: `Çok satıcılı bir uygulama, birçok restoranı, süpermarketi ve mağazayı sizin adınızla tek bir teslimat uygulamasında toplar. Her yer kendi siparişlerini kendi panelinde alır, siz de uygulamanın tamamını projenin panelinden yönetirsiniz. Bu rehber Yallapp Studio'nun çok satıcılı demosu Zad ile başlar.

## 1. Zad demosuyla başlayın

**Kendinizin yapın** sayfasında **Uygulamanızın adı** alanını doldurun, logonuzu ekleyin ve renginizi seçin. **Uygulamanızla gelenler** 25 sayfa ve sekmenin tümünü ve 3 yeri listeler: restoranlar ve bir süpermarket. **Uygulamamı oluştur**'u seçin. Bir yemek teslimatı projesi de daha sonra restoranlarını ve siparişlerini koruyarak çok satıcılı bir uygulamaya dönüşebilir.

![Zad'dan Kendinizin yapın](/community/starter/multi-vendor-demo.jpg)

## 2. Uygulamanın paneli

Genel bakış projeyi örnek kayıtlarıyla ve **Yayınlamadan önce** listesiyle gösterir. Menüde çok satıcılı uygulamanın sayfaları vardır: bütün yerlerin siparişleri, **Şikâyetler**, **Satıcılar**, **Katılım**, **Kampanyalar ve kulüp** ve **Hesap dökümleri**, ardından kuryeler ve **Teslimat ayarları**. Düzenleyicide **İlk adımlarınız**, **Yerlerimi aç** düğmesiyle **Kendi yerlerinizi koyun** adımını önerir.

![Çok satıcılı uygulamanın genel bakışı](/community/starter/multi-vendor-project.jpg)

## 3. Uygulamanın ayarları

Ayarlar sayfası uygulamanın tamamının nasıl çalıştığını belirler: **Ülke ve para birimi**, **Vergiler** (oran ve fişlerdeki adı), ödeme yolları, gelip alma, sonrası için siparişler, kulüp ve cüzdan. Her yer kendi teslimatını kendi panelinde ayarlar. Paketiniz henüz çok satıcılı uygulamaları içermiyorsa sayfa bunu söyler: her şeyi hazırlayabilirsiniz, paket içerdiğinde uygulama yerleri açar.

![Çok satıcılı uygulamanın ayarları](/community/starter/multi-vendor-market-settings.jpg)

## 4. Yerleri kendiniz ekleyin

**Satıcılar** her yeri menüsü veya kataloğu, çalışma saatleri, personeli ve siparişlerinden payınızla listeler. Bilgileri, saatleri, teslimatı ve personeliyle bir yer eklemek için **Satıcı ekle**'yi seçin. Her yer için komisyonunu, yüzde veya sabit tutar olarak, ve vergi oranını belirlersiniz. Önce **Teslimat ayarları**'nda teslimat fiyatlarınızı belirleyin: o zamana kadar uygulama sipariş alamaz.

![Satıcılar](/community/starter/multi-vendor-restaurants.jpg)

## 5. Ya da yerlerin bir formla katılmasına izin verin

**Katılım** sayfasında **Katılım formları** altında bir form oluşturun, sorularınızı ekleyin, formu açın ve bağlantısını paylaşın. Yeni başvurular **Başvurular** altında, **Yanıt bekleyenler** ve **Yanıtlananlar** içinde gelir. Her birini okuyun, daha fazlasını isteyin, kabul edin veya reddedin; yere her seferinde e-posta gider. Kabul etmek yeri ekler.

![Katılım](/community/starter/multi-vendor-market-joining.jpg)

## 6. Her yerin yaptıkları

Bir yerin personeli, e-postalarına gelen bir kodla web'deki panellerine girer. Yeni siparişleri alırlar (bir süreyle kabul, ret, hazırlama, hazır işaretleme), yeri bir süre yoğun yapar veya siparişleri duraklatır, menüyü veya kataloğu ve stoku güncel tutar, Excel, CSV, TSV, JSON veya bir Google Sheets dışa aktarımından dosya başına 5 MB'a kadar katalog içe aktarırlar. Her yer teslimatı kimin yapacağını seçer: sizin kuryeleriniz ya da kendi ücretiyle kendi teslimatı. Yerler müşterilerin telefon numaralarını veya e-postalarını hiçbir zaman görmez.

## 7. Kampanyalar ve kulüp

**Kampanyalar ve kulüp** sayfasında **Yeni kampanya** formunu doldurun: müşterilerin gördüğü ad, bir kod (**Kod (boş: kendiliğinden uygulanır)**), ne kadar indirdiği, sınırlar, tarihler, isterseniz **Yalnızca ilk sipariş** ve **Kim karşılar**: siz veya yer. **Kampanya ekle**'yi seçin. Hesap dökümleri her indirimi kimin karşıladığını gösterir.

![Kampanyalar ve kulüp](/community/starter/multi-vendor-market-offers.jpg)

## 8. Şikâyetler

Müşteriler bir siparişten, verildiği andan teslim edildikten 48 saat sonrasına kadar şikâyet edebilir. Ekibiniz **Şikâyetler** sayfasında **Sizi bekleyen**, **Müşteriyi bekleyen**, **Bana atanan** ve **Kapanan** kuyruklarında yanıtlar ve karar verir: karta, cüzdana veya kupon olarak tam ya da kısmi iade, tazminat veya şikâyeti reddeden bir yanıt. Yerler yalnızca onlarla paylaştığınızı okur.

![Şikâyetler](/community/starter/multi-vendor-market-complaints.jpg)

## 9. Hesap dökümleri

**Hesap dökümleri** sayfasında bir ay seçin ve **Göster**'i seçin: siparişler, satışlar, komisyonunuz ve ücretleriniz, kazancınız ve net, ardından her yerin iadeler sonrası neti (pozitifse yere siz borçlusunuz; negatifse o size borçlu). Müşterilerin kartla ödemeleri hiçbir zaman Yallapp'a değil, kendi ödeme hesabınıza gider; her yerle hesaplaşmayı kendiniz yaparsınız.

![Hesap dökümleri](/community/starter/multi-vendor-market-statements.jpg)

Rehberler: [Çok satıcılı uygulamalar](/docs/multi-vendor), [Yallapp Studio](/docs/yallapp-studio) ve [Kartla ödemeler](/docs/card-payments).`,
    },
  },

  // ---------------------------------------------------------------------------
  {
    key: "studio-delivery-company",
    section: "restaurants",
    level: "intermediate",
    tags: ["delivery", "couriers", "yallapp-courier", "studio"],
    cover: "/community/starter/delivery-editor.jpg",
    title: {
      en: "A delivery company's app with its couriers, from the Sahm Express demo",
      ar: "تطبيق شركة توصيل مع مندوبيها، انطلاقًا من العرض التجريبي Sahm Express",
      tr: "Sahm Express demosundan kuryeleriyle bir teslimat şirketi uygulaması",
    },
    summary: {
      en: "Make a parcel delivery app in Yallapp Studio: your delivery services and prices, your couriers in their own app or in Yallapp Courier, every shipment followed to the door, and card payments to your own account.",
      ar: "اصنع تطبيق توصيل طرود في Yallapp Studio: خدمات التوصيل وأسعارها، ومندوبوك في تطبيقهم الخاص أو في Yallapp Courier، وكل شحنة متابَعة حتى الباب، والدفع بالبطاقة إلى حسابك.",
      tr: "Yallapp Studio'da bir kargo teslimat uygulaması yapın: teslimat hizmetleriniz ve fiyatlarınız, kendi uygulamalarında veya Yallapp Courier'da kuryeleriniz, kapıya kadar izlenen her gönderi ve kendi hesabınıza kartla ödemeler.",
    },
    body: {
      en: `A delivery company's project is made in Yallapp Studio only. Customers send a parcel with its pickup and drop-off, see the price as they type, pay in cash or by card, and follow it stage by stage. This tutorial starts from Sahm Express, Studio's delivery demo.

## 1. Start from the Sahm Express demo

On **Make it yours**, type **Your app's name**, add your logo and pick your colour. **Comes with your app** lists all 11 pages and tabs and 3 delivery services. The live preview shows the home page: the pickup, the drop-off, the services with their times and the button to send a parcel. Select **Create my app**.

![Make it yours, from Sahm Express](/community/starter/delivery-demo.jpg)

## 2. Your first steps

In the editor, **Your first steps** suggests **Put in your own delivery services**: the 3 services are samples from the Sahm Express demo. **Open my delivery services** takes you to them. Change any part of the home page by tapping it.

![The editor with Sahm Express's home page](/community/starter/delivery-editor.jpg)

## 3. The project's dashboard

The overview shows today's shipments, the couriers on duty and your plan, with the **Before you publish** list. The menu has **Live map**, **Shipments**, **Couriers** and **Delivery settings**. Delivery companies have no website: everything is set here.

![The delivery project's overview](/community/starter/delivery-project.jpg)

## 4. Prices and services

Open **Delivery settings**. On **Prices**, choose your currency and **One price**, **By distance** or **By area**, then select **Save settings**. **Services** holds the services customers choose from; select **Add a service** for each of yours. **Tracking and jobs** sets what customers follow and how couriers get their jobs. The prices are yours, in your currency.

![Delivery settings](/community/starter/delivery-delivery.jpg)

## 5. Choose where your couriers work

On **Delivery settings**, under **Where your couriers work**, choose:

- your couriers' own app, with your name and logo, built and published next to your customers' app; or
- **In Yallapp Courier**, Yallapp's own app for couriers: you build and publish nothing for them, and they see your name and logo and only your jobs. It is on Google Play, and it is coming to the App Store.

Either way, your customers' app never shows the couriers' screens.

## 6. Add your couriers

On **Couriers**, fill in **Add a courier**: their name, the mobile number they sign in with and, if you like, their vehicle. Select **Add**. With Yallapp Courier, a courier downloads it, signs in with that number and the code they get, and chooses your company. They go on and off duty, see the waiting jobs and their own, and mark each one picked up, on the way, delivered, or not delivered with a reason. A courier you pause or delete is signed out of your company at once.

![Couriers](/community/starter/delivery-couriers.jpg)

## 7. Follow every shipment

**Shipments** lists every parcel sent from the app. Give waiting ones to a courier and follow each one to the door. Filter by **Waiting for a courier**, **Delivered** or **Failed or cancelled**, or open the **Live map**. While a parcel is on the way and its job is open on the courier's screen, the customer sees where it is.

![Shipments](/community/starter/delivery-shipments.jpg)

## 8. Take card payments

Customers can pay the courier in cash or pay by card. For cards, open **Payments** and select **Connect a card gateway**: customers pay on a secure page of your provider (iyzico, Kashier, Fawaterk, Stripe or PayPal), and the money goes straight to your own account.

![Payments](/community/starter/delivery-payments.jpg)

## 9. Build and publish

With your couriers' own app, **Builds & downloads** shows both apps side by side, each with its own builds, store listing and notes for the reviewers. Building and publishing need one of Studio's plans.

Guides: [Yallapp Studio](/docs/yallapp-studio), [Yallapp Courier for your couriers](/docs/yallapp-courier), [Card payments](/docs/card-payments) and [Builds and downloads](/docs/builds).`,
      ar: `لا يُصنع مشروع شركة التوصيل إلا في Yallapp Studio. يرسل العملاء طردًا بمكان استلامه وتسليمه، ويرون السعر أثناء الكتابة، ويدفعون نقدًا أو بالبطاقة، ويتابعونه مرحلة بمرحلة. يبدأ هذا الدرس من Sahm Express، العرض التجريبي للتوصيل في Studio.

## 1. ابدأ من العرض التجريبي Sahm Express

في **خلّيه بتاعك** اكتب **اسم تطبيقك** وأضف شعارك واختر لونك. وتعرض **بييجي مع تطبيقك** كل الصفحات والتبويبات الـ 11 و3 خدمات توصيل. وتُظهر المعاينة المباشرة الصفحة الرئيسية: مكان الاستلام، ومكان التسليم، والخدمات بأوقاتها، وزر إرسال طرد. اختر **اعمل تطبيقي**.

![خلّيه بتاعك، من Sahm Express](/community/starter/delivery-demo.jpg)

## 2. خطواتك الأولى

في المحرر تقترح **أول خطواتك** الخطوة **حط خدمات التوصيل بتاعتك**: فالخدمات الثلاث عينات من العرض التجريبي Sahm Express. ويأخذك **افتح خدمات التوصيل بتاعتي** إليها. غيّر أي جزء من الصفحة الرئيسية بالنقر عليه.

![المحرر مع الصفحة الرئيسية لـ Sahm Express](/community/starter/delivery-editor.jpg)

## 3. لوحة تحكم المشروع

تعرض النظرة العامة شحنات اليوم والمندوبين المناوبين وباقتك، مع قائمة **قبل ما تنشر**. وفي القائمة الجانبية **الخريطة المباشرة** و**الشحنات** و**المناديب** و**إعدادات التوصيل**. وليس لشركات التوصيل موقع إلكتروني: كل شيء يُضبط هنا.

![النظرة العامة لمشروع التوصيل](/community/starter/delivery-project.jpg)

## 4. الأسعار والخدمات

افتح **إعدادات التوصيل**. في **الأسعار** اختر عملتك ثم **سعر واحد** أو **حسب المسافة** أو **حسب المنطقة**، واختر **احفظ الإعدادات**. وفي **الخدمات** الخدمات التي يختار منها العملاء؛ اختر **أضف خدمة** لكل خدمة من خدماتك. ويضبط **التتبع والمهام** ما يتابعه العملاء وكيف تصل المهام إلى المندوبين. والأسعار أسعارك، بعملتك.

![إعدادات التوصيل](/community/starter/delivery-delivery.jpg)

## 5. اختر أين يعمل مندوبوك

في **إعدادات التوصيل**، تحت **أين يعمل مناديبك**، اختر:

- تطبيق مندوبيك الخاص باسمك وشعارك، يُبنى ويُنشر بجانب تطبيق عملائك؛ أو
- **في Yallapp Courier**، تطبيق Yallapp الخاص بالمندوبين: لا تبني لهم شيئًا ولا تنشره، ويرون اسمك وشعارك ومهامك فقط. وهو قادم إلى Google Play وApp Store.

وفي الحالتين لا يعرض تطبيق عملائك شاشات المندوبين أبدًا.

## 6. أضف مندوبيك

في **المناديب** املأ **أضف مندوبًا**: الاسم، ورقم الجوال الذي يسجّل به الدخول، والمركبة إن شئت. اختر **إضافة**. ومع Yallapp Courier ينزّل المندوب التطبيق، ويسجّل الدخول بذلك الرقم والرمز الذي يصله، ويختار شركتك. يبدأ المناوبة وينهيها، ويرى المهام المنتظرة ومهامه، ويعلّم كل مهمة: تم الاستلام، في الطريق، تم التسليم، أو تعذّر التسليم مع السبب. والمندوب الذي توقفه أو تحذفه يُسجَّل خروجه من شركتك فورًا.

![المناديب](/community/starter/delivery-couriers.jpg)

## 7. تابع كل شحنة

تعرض **الشحنات** كل طرد أُرسل من التطبيق. أعطِ المنتظرة منها لمندوب وتابع كلًّا منها حتى الباب. صفِّ حسب **بانتظار مندوب** أو **تم تسليمها** أو **لم تُسلّم أو أُلغيت**، أو افتح **الخريطة المباشرة**. وما دام الطرد في الطريق ومهمته مفتوحة على شاشة المندوب، يرى العميل مكانه.

![الشحنات](/community/starter/delivery-shipments.jpg)

## 8. استقبل الدفع بالبطاقة

يمكن للعملاء الدفع نقدًا للمندوب أو بالبطاقة. للبطاقات افتح **المدفوعات** واختر **اربط بوابة الدفع بالكارت**: يدفع العملاء في صفحة آمنة لمزوّدك (iyzico أو Kashier أو Fawaterk أو Stripe أو PayPal)، ويذهب المال مباشرة إلى حسابك الخاص.

![المدفوعات](/community/starter/delivery-payments.jpg)

## 9. البناء والنشر

مع تطبيق مندوبيك الخاص تعرض **الإصدارات والتنزيلات** التطبيقين جنبًا إلى جنب، لكلٍّ منهما عمليات بنائه وصفحته في المتجر وملاحظاته للمراجعين. ويحتاج البناء والنشر إلى إحدى باقات Studio.

الأدلة: [Yallapp Studio](/docs/yallapp-studio) و[Yallapp Courier لمناديبك](/docs/yallapp-courier) و[الدفع بالبطاقة](/docs/card-payments) و[عمليات البناء والتنزيلات](/docs/builds).`,
      tr: `Bir teslimat şirketinin projesi yalnızca Yallapp Studio'da yapılır. Müşteriler alış ve teslim yeriyle bir paket gönderir, yazarken fiyatı görür, nakit veya kartla öder ve paketi aşama aşama izler. Bu rehber Studio'nun teslimat demosu Sahm Express ile başlar.

## 1. Sahm Express demosuyla başlayın

**Kendinizin yapın** sayfasında **Uygulamanızın adı** alanını doldurun, logonuzu ekleyin ve renginizi seçin. **Uygulamanızla gelenler** 11 sayfa ve sekmenin tümünü ve 3 teslimat hizmetini listeler. Canlı önizleme ana sayfayı gösterir: alış yeri, teslim yeri, süreleriyle hizmetler ve paket gönderme düğmesi. **Uygulamamı oluştur**'u seçin.

![Sahm Express'ten Kendinizin yapın](/community/starter/delivery-demo.jpg)

## 2. İlk adımlarınız

Düzenleyicide **İlk adımlarınız**, **Kendi teslimat hizmetlerinizi koyun** adımını önerir: 3 hizmet Sahm Express demosundan örneklerdir. **Teslimat hizmetlerimi aç** sizi onlara götürür. Ana sayfanın herhangi bir parçasını ona dokunarak değiştirin.

![Sahm Express ana sayfasıyla düzenleyici](/community/starter/delivery-editor.jpg)

## 3. Projenin paneli

Genel bakış bugünkü gönderileri, görevdeki kuryeleri ve paketinizi **Yayınlamadan önce** listesiyle birlikte gösterir. Menüde **Canlı harita**, **Gönderiler**, **Kuryeler** ve **Teslimat ayarları** vardır. Teslimat şirketlerinin web sitesi yoktur: her şey burada ayarlanır.

![Teslimat projesinin genel bakışı](/community/starter/delivery-project.jpg)

## 4. Fiyatlar ve hizmetler

**Teslimat ayarları**'nı açın. **Fiyatlar** sekmesinde para biriminizi ve **Tek fiyat**, **Mesafeye göre** veya **Bölgeye göre** seçeneğini seçin, ardından **Ayarları kaydet**'i seçin. **Hizmetler** müşterilerin seçtiği hizmetleri tutar; her hizmetiniz için **Hizmet ekleyin**'i seçin. **Takip ve işler** müşterilerin neyi izlediğini ve kuryelerin işlerini nasıl aldığını belirler. Fiyatlar sizindir, sizin para biriminizde.

![Teslimat ayarları](/community/starter/delivery-delivery.jpg)

## 5. Kuryelerinizin nerede çalışacağını seçin

**Teslimat ayarları**'nda, **Kuryeleriniz nerede çalışır** altında şunlardan birini seçin:

- adınız ve logonuzla, müşterilerinizin uygulamasının yanında derlenip yayınlanan kuryelerinizin kendi uygulaması; veya
- Yallapp'ın kuryeler için kendi uygulaması olan **Yallapp Courier'da**: onlar için hiçbir şey derleyip yayınlamazsınız, onlar da adınızı, logonuzu ve yalnızca sizin işlerinizi görür. Google Play ve App Store'a geliyor.

Her iki durumda da müşterilerinizin uygulaması kurye ekranlarını hiçbir zaman göstermez.

## 6. Kuryelerinizi ekleyin

**Kuryeler** sayfasında **Kurye ekleyin** formunu doldurun: adı, giriş yapacağı cep telefonu numarası ve isterseniz aracı. **Ekle**'yi seçin. Yallapp Courier ile kurye uygulamayı indirir, o numara ve gelen kodla giriş yapar ve şirketinizi seçer. Göreve başlar ve biter, bekleyen işleri ve kendi işlerini görür, her birini alındı, yolda, teslim edildi ya da nedeniyle teslim edilemedi olarak işaretler. Duraklattığınız veya sildiğiniz bir kuryenin şirketinizdeki oturumu hemen kapanır.

![Kuryeler](/community/starter/delivery-couriers.jpg)

## 7. Her gönderiyi izleyin

**Gönderiler** uygulamadan gönderilen her paketi listeler. Bekleyenleri bir kuryeye verin ve her birini kapıya kadar izleyin. **Kurye bekleyen**, **Teslim edilen** veya **Teslim edilemeyen veya iptal** ile süzün ya da **Canlı harita**'yı açın. Paket yoldayken ve işi kuryenin ekranında açıkken müşteri paketin nerede olduğunu görür.

![Gönderiler](/community/starter/delivery-shipments.jpg)

## 8. Kartla ödeme alın

Müşteriler kuryeye nakit ya da kartla ödeyebilir. Kart için **Ödemeler**'i açın ve **Bir kart ödeme sağlayıcısı bağlayın**'ı seçin: müşteriler sağlayıcınızın güvenli sayfasında (iyzico, Kashier, Fawaterk, Stripe veya PayPal) öder ve para doğrudan kendi hesabınıza gider.

![Ödemeler](/community/starter/delivery-payments.jpg)

## 9. Derleyin ve yayınlayın

Kuryelerinizin kendi uygulamasıyla **Derlemeler ve indirmeler** iki uygulamayı yan yana gösterir; her birinin kendi derlemeleri, mağaza sayfası ve inceleyicilere notları vardır. Derlemek ve yayınlamak Studio paketlerinden birini gerektirir.

Rehberler: [Yallapp Studio](/docs/yallapp-studio), [Kuryeleriniz için Yallapp Courier](/docs/yallapp-courier), [Kartla ödemeler](/docs/card-payments) ve [Derlemeler ve indirmeler](/docs/builds).`,
    },
  },

  // ---------------------------------------------------------------------------
  {
    key: "studio-rides",
    section: "restaurants",
    level: "intermediate",
    tags: ["rides", "drivers", "studio", "maps"],
    cover: "/community/starter/rides-editor.jpg",
    title: {
      en: "A ride hailing app with your drivers, from the Masar Rides demo",
      ar: "تطبيق لطلب الرحلات مع سائقيك، انطلاقًا من العرض التجريبي Masar Rides",
      tr: "Masar Rides demosundan sürücülerinizle bir yolculuk çağırma uygulaması",
    },
    summary: {
      en: "Start from Masar Rides in Yallapp Studio: your vehicle types and their fares, how fares are worked out and paid, your drivers and their own app, and every ride followed from the dashboard.",
      ar: "ابدأ من Masar Rides في Yallapp Studio: أنواع مركباتك وأجورها، وطريقة حساب الأجرة ودفعها، وسائقوك وتطبيقهم الخاص، وكل رحلة متابَعة من لوحة التحكم.",
      tr: "Yallapp Studio'da Masar Rides ile başlayın: araç türleriniz ve ücretleri, ücretin nasıl hesaplanıp ödendiği, sürücüleriniz ve kendi uygulamaları, panelden izlenen her yolculuk.",
    },
    body: {
      en: `A ride hailing app lets riders choose where to go, pick a vehicle type with its fare and follow the driver coming to them. Your drivers work in their own app, in your name. This tutorial starts from Masar Rides, Yallapp Studio's rides demo.

## 1. Start from the Masar Rides demo

On **Make it yours**, type **Your app's name**, add your logo and pick your colour. **Comes with your app** lists all 11 pages and tabs and 3 car types with fares. The live preview shows the map with the saved places, the car types and the search for where to go, now or later. Select **Create my app**.

![Make it yours, from Masar Rides](/community/starter/rides-demo.jpg)

## 2. Your first steps

In the editor, **Your first steps** suggests **Put in your own car types and fares**: the 3 car types are samples from the Masar Rides demo. **Open my car types** takes you to them. Tap anything on the home page to change it.

![The editor with Masar Rides's home page](/community/starter/rides-editor.jpg)

## 3. The project's dashboard

The overview shows the project with its sample entries and **Before you publish**. The menu has **Live map**, **Rides**, **Drivers**, **Vehicle types**, **Statements**, **Ride settings** and **Maps & live**.

![The rides project's overview](/community/starter/rides-project.jpg)

## 4. Vehicle types and fares

**Vehicle types** is what riders choose from, like Economy, Comfort or Van. Each has its fares: a start amount, a price per kilometre, a price per minute and the least a ride costs. Every amount is yours: Yallapp sets none of them. Change the order with the arrows, edit the demo's samples, or select **Add a vehicle type**.

![Vehicle types](/community/starter/rides-vehicle-types.jpg)

## 5. Ride settings

**Ride settings** has three tabs. On **Fares**, set the currency and the time zone (for rides booked for later and drivers' earnings), then choose **Upfront** (the fare shown before asking is the fare, plus waiting at the pickup) or **By the meter** (worked out at the end from the distance and the minutes; the fare shown before is an estimate). **Your share of each fare (%)** is what you keep of a driver's fares, unless a driver has their own; Yallapp takes nothing from it. Below are **How riders pay**. The **Rides** tab covers matching, cancelling, safety, areas and promotions, and **Your drivers' app** names your drivers' app. Select **Save settings**.

![Ride settings](/community/starter/rides-ride-settings.jpg)

## 6. Add your drivers

On **Drivers**, fill in **Add a driver**: their name, the mobile number they sign in with, their vehicle type, their car (make and model), its colour and plate, and **Your share of their fares (%)** if it differs. Select **Add**. Drivers sign in to your drivers' app, go online, take one offer at a time, follow each ride's stages with the rider's code, collect the cash and see their earnings by day, week and month. In the dashboard you approve drivers and their documents.

![Drivers](/community/starter/rides-drivers.jpg)

## 7. Follow the rides

**Rides** shows your drivers, how many are online now and on a ride, and your vehicle types. Filter by **Looking for a driver**, **Booked for later**, **Completed** or **Cancelled or no driver**. Give a ride that waits to a driver, or cancel it, and follow each one to the drop-off. **Online now** lists your drivers who are online and where their app last said they were; **Live map** shows them on the map and **Statements** your money for any period.

![Rides](/community/starter/rides-rides.jpg)

## 8. What riders get, and publishing

Riders choose where to go from their position, a maps link or the map, now or for later, pick a vehicle type and follow the driver coming with the car and a code. They can share the ride and have an emergency button, and rate it at the end.

The project makes two apps, your riders' and your drivers', shown side by side on **Builds & downloads**. Building and publishing need one of Studio's plans.

Guides: [Yallapp Studio](/docs/yallapp-studio), [Card payments](/docs/card-payments) and [Builds and downloads](/docs/builds).`,
      ar: `يتيح تطبيق طلب الرحلات للركاب اختيار وجهتهم، ونوع المركبة بأجرتها، ومتابعة السائق القادم إليهم. ويعمل سائقوك في تطبيقهم الخاص باسمك. يبدأ هذا الدرس من Masar Rides، العرض التجريبي للرحلات في Yallapp Studio.

## 1. ابدأ من العرض التجريبي Masar Rides

في **خلّيه بتاعك** اكتب **اسم تطبيقك** وأضف شعارك واختر لونك. وتعرض **بييجي مع تطبيقك** كل الصفحات والتبويبات الـ 11 و3 أنواع سيارات بأجورها. وتُظهر المعاينة المباشرة الخريطة مع الأماكن المحفوظة وأنواع السيارات وخانة البحث عن الوجهة، الآن أو لاحقًا. اختر **اعمل تطبيقي**.

![خلّيه بتاعك، من Masar Rides](/community/starter/rides-demo.jpg)

## 2. خطواتك الأولى

في المحرر تقترح **أول خطواتك** الخطوة **حط أنواع عربياتك وأسعارك**: فأنواع السيارات الثلاثة عينات من العرض التجريبي Masar Rides. ويأخذك **افتح أنواع العربيات بتاعتي** إليها. انقر أي شيء في الصفحة الرئيسية لتغييره.

![المحرر مع الصفحة الرئيسية لـ Masar Rides](/community/starter/rides-editor.jpg)

## 3. لوحة تحكم المشروع

تعرض النظرة العامة المشروع بعيناته وقائمة **قبل ما تنشر**. وفي القائمة الجانبية **الخريطة المباشرة** و**الرحلات** و**السائقون** و**أنواع المركبات** و**كشوف الحساب** و**إعدادات الرحلات** و**الخرائط والتحديث المباشر**.

![النظرة العامة لمشروع الرحلات](/community/starter/rides-project.jpg)

## 4. أنواع المركبات وأجورها

**أنواع المركبات** هي ما يختار منه الركاب، مثل Economy أو Comfort أو Van. لكلٍّ منها أجورها: مبلغ بداية، وسعر لكل كيلومتر، وسعر لكل دقيقة، وأقل ما تكلّفه الرحلة. وكل المبالغ لك: لا تحدد Yallapp أيًّا منها. غيّر الترتيب بالأسهم، أو عدّل عينات العرض التجريبي، أو اختر **إضافة نوع مركبة**.

![أنواع المركبات](/community/starter/rides-vehicle-types.jpg)

## 5. إعدادات الرحلات

في **إعدادات الرحلات** ثلاثة تبويبات. في **الأجور** اضبط العملة والمنطقة الزمنية (للرحلات المحجوزة لوقت لاحق ولأرباح السائقين)، ثم اختر **مسبقة** (الأجرة المعروضة قبل الطلب هي الأجرة، مع الانتظار عند نقطة الاستلام) أو **بالعدّاد** (تُحسب في النهاية من المسافة والدقائق، والأجرة المعروضة قبلها تقديرية). و**حصتك من كل أجرة (%)** هي ما تحتفظ به من أجور السائق، ما لم تكن للسائق حصة خاصة؛ ولا تأخذ Yallapp منها شيئًا. وتحتها **طرق دفع الركاب**. ويغطي تبويب **الرحلات** توزيع الرحلات والإلغاء والسلامة والمناطق والعروض، ويسمّي تبويب **تطبيق سائقيك** تطبيق سائقيك. اختر **حفظ الإعدادات**.

![إعدادات الرحلات](/community/starter/rides-ride-settings.jpg)

## 6. أضف سائقيك

في **السائقون** املأ **إضافة سائق**: الاسم، ورقم الجوال الذي يسجّل به الدخول، ونوع مركبته، وسيارته (الطراز والموديل)، ولونها ولوحتها، و**حصتك من أجوره (%)** إن كانت مختلفة. اختر **إضافة**. يسجّل السائقون الدخول إلى تطبيق سائقيك، ويتصلون، ويتلقّون عرضًا واحدًا في كل مرة، ويتابعون مراحل كل رحلة برمز الراكب، ويحصّلون النقد، ويرون أرباحهم باليوم والأسبوع والشهر. ومن لوحة التحكم توافق على السائقين ووثائقهم.

![السائقون](/community/starter/rides-drivers.jpg)

## 7. تابع الرحلات

تعرض **الرحلات** سائقيك، وكم منهم متصل الآن وفي رحلة، وأنواع مركباتك. صفِّ حسب **تبحث عن سائق** أو **محجوزة لوقت لاحق** أو **المكتملة** أو **ملغاة أو بلا سائق**. أعطِ رحلة منتظرة لسائق أو ألغِها، وتابع كل رحلة حتى نقطة الوصول. وتعرض **المتصلون الآن** سائقيك المتصلين وآخر مكان أبلغ عنه تطبيقهم؛ وتعرضهم **الخريطة المباشرة** على الخريطة، و**كشوف الحساب** أموالك لأي فترة.

![الرحلات](/community/starter/rides-rides.jpg)

## 8. ما يحصل عليه الركاب، والنشر

يختار الركاب وجهتهم من موقعهم أو رابط خرائط أو الخريطة، الآن أو لوقت لاحق، ثم نوع المركبة، ويتابعون السائق القادم مع السيارة ورمز. ويمكنهم مشاركة الرحلة، ولديهم زر طوارئ، ويقيّمون الرحلة في نهايتها.

يُنتج المشروع تطبيقين، تطبيق ركابك وتطبيق سائقيك، يظهران جنبًا إلى جنب في **الإصدارات والتنزيلات**. ويحتاج البناء والنشر إلى إحدى باقات Studio.

الأدلة: [Yallapp Studio](/docs/yallapp-studio) و[الدفع بالبطاقة](/docs/card-payments) و[عمليات البناء والتنزيلات](/docs/builds).`,
      tr: `Bir yolculuk çağırma uygulaması, yolcuların nereye gideceklerini seçmesini, ücretiyle bir araç türü belirlemesini ve kendilerine gelen sürücüyü izlemesini sağlar. Sürücüleriniz sizin adınızla kendi uygulamalarında çalışır. Bu rehber Yallapp Studio'nun yolculuk demosu Masar Rides ile başlar.

## 1. Masar Rides demosuyla başlayın

**Kendinizin yapın** sayfasında **Uygulamanızın adı** alanını doldurun, logonuzu ekleyin ve renginizi seçin. **Uygulamanızla gelenler** 11 sayfa ve sekmenin tümünü ve ücretleriyle 3 araç tipini listeler. Canlı önizleme kayıtlı yerlerle haritayı, araç tiplerini ve şimdi ya da sonrası için varış yeri aramasını gösterir. **Uygulamamı oluştur**'u seçin.

![Masar Rides'tan Kendinizin yapın](/community/starter/rides-demo.jpg)

## 2. İlk adımlarınız

Düzenleyicide **İlk adımlarınız**, **Kendi araç tiplerinizi ve ücretlerinizi koyun** adımını önerir: 3 araç tipi Masar Rides demosundan örneklerdir. **Araç tiplerimi aç** sizi onlara götürür. Değiştirmek için ana sayfadaki herhangi bir şeye dokunun.

![Masar Rides ana sayfasıyla düzenleyici](/community/starter/rides-editor.jpg)

## 3. Projenin paneli

Genel bakış projeyi örnek kayıtlarıyla ve **Yayınlamadan önce** listesiyle gösterir. Menüde **Canlı harita**, **Yolculuklar**, **Sürücüler**, **Araç türleri**, **Hesap dökümleri**, **Yolculuk ayarları** ve **Haritalar ve canlı konum** vardır.

![Yolculuk projesinin genel bakışı](/community/starter/rides-project.jpg)

## 4. Araç türleri ve ücretleri

**Araç türleri**, yolcuların seçtiği Economy, Comfort veya Van gibi seçeneklerdir. Her birinin ücretleri vardır: bir başlangıç tutarı, kilometre başına fiyat, dakika başına fiyat ve bir yolculuğun en az tutarı. Tüm tutarlar sizindir: Yallapp hiçbirini belirlemez. Sırayı oklarla değiştirin, demonun örneklerini düzenleyin veya **Araç türü ekle**'yi seçin.

![Araç türleri](/community/starter/rides-vehicle-types.jpg)

## 5. Yolculuk ayarları

**Yolculuk ayarları**'nın üç sekmesi vardır. **Ücretler** sekmesinde para birimini ve saat dilimini (sonrası için ayrılan yolculuklar ve sürücülerin kazançları için) belirleyin, ardından **Önceden** (istemeden önce gösterilen ücret, alış noktasındaki bekleme eklenerek ücrettir) veya **Taksimetreyle** (sonunda mesafe ve dakikalardan hesaplanır; önceden gösterilen ücret tahminidir) seçeneğini seçin. **Her ücretten payınız (%)**, bir sürücünün kendi payı yoksa sürücü ücretlerinden tuttuğunuz kısımdır; Yallapp bundan hiçbir şey almaz. Altında **Yolcular nasıl öder** yer alır. **Yolculuklar** sekmesi eşleştirmeyi, iptali, güvenliği, bölgeleri ve promosyonları kapsar; **Sürücülerinizin uygulaması** sekmesi sürücü uygulamanıza ad verir. **Ayarları kaydet**'i seçin.

![Yolculuk ayarları](/community/starter/rides-ride-settings.jpg)

## 6. Sürücülerinizi ekleyin

**Sürücüler** sayfasında **Sürücü ekle** formunu doldurun: adı, giriş yapacağı cep telefonu numarası, araç türü, aracı (marka ve model), rengi ve plakası, farklıysa **Ücretlerinden payınız (%)**. **Ekle**'yi seçin. Sürücüler sürücü uygulamanıza girer, çevrimiçi olur, her seferinde bir teklif alır, her yolculuğun aşamalarını yolcunun koduyla izler, nakdi tahsil eder ve kazançlarını gün, hafta ve ay olarak görür. Panelde sürücüleri ve belgelerini onaylarsınız.

![Sürücüler](/community/starter/rides-drivers.jpg)

## 7. Yolculukları izleyin

**Yolculuklar** sürücülerinizi, kaçının şu an çevrimiçi ve yolculukta olduğunu ve araç türlerinizi gösterir. **Sürücü aranıyor**, **Sonrası için**, **Tamamlanan** veya **İptal veya sürücüsüz** ile süzün. Bekleyen bir yolculuğu bir sürücüye verin ya da iptal edin ve her birini varış noktasına kadar izleyin. **Şu an çevrimiçi**, çevrimiçi sürücülerinizi ve uygulamalarının en son bildirdiği yeri listeler; **Canlı harita** onları haritada, **Hesap dökümleri** de herhangi bir dönem için paranızı gösterir.

![Yolculuklar](/community/starter/rides-rides.jpg)

## 8. Yolcuların aldıkları ve yayın

Yolcular nereye gideceklerini konumlarından, bir harita bağlantısından veya haritadan, şimdi ya da sonrası için seçer, bir araç türü belirler ve araç bilgisi ve bir kodla gelen sürücüyü izler. Yolculuğu paylaşabilir, acil durum düğmesini kullanabilir ve sonunda puan verebilirler.

Proje iki uygulama üretir, yolcularınızınki ve sürücülerinizinki; **Derlemeler ve indirmeler**'de yan yana görünürler. Derlemek ve yayınlamak Studio paketlerinden birini gerektirir.

Rehberler: [Yallapp Studio](/docs/yallapp-studio), [Kartla ödemeler](/docs/card-payments) ve [Derlemeler ve indirmeler](/docs/builds).`,
    },
  },

  // ---------------------------------------------------------------------------
  {
    key: "studio-taxi",
    section: "restaurants",
    level: "intermediate",
    tags: ["taxi", "drivers", "maps", "studio"],
    cover: "/community/starter/taxi-demo.jpg",
    title: {
      en: "A live taxi app on the map, from the Lamha Taxi demo",
      ar: "تطبيق سيارات أجرة مباشر على الخريطة، انطلاقًا من العرض التجريبي Lamha Taxi",
      tr: "Lamha Taxi demosundan haritada canlı bir taksi uygulaması",
    },
    summary: {
      en: "Make a taxi app whose riders see the free taxis around them on a full-screen map: start from Lamha Taxi, set the map, your car types and fares, add your drivers and follow every ride.",
      ar: "اصنع تطبيق سيارات أجرة يرى ركابه سيارات الأجرة المتاحة حولهم على خريطة بملء الشاشة: ابدأ من Lamha Taxi، واضبط الخريطة وأنواع سياراتك وأجورها، وأضف سائقيك وتابع كل رحلة.",
      tr: "Yolcularının çevrelerindeki boş taksileri tam ekran bir haritada gördüğü bir taksi uygulaması yapın: Lamha Taxi ile başlayın, haritayı, araç tiplerinizi ve ücretlerinizi ayarlayın, sürücülerinizi ekleyin ve her yolculuğu izleyin.",
    },
    body: {
      en: `A taxi project is a rides project whose riders see the free taxis around them, live, on a full-screen map. Drivers go online on the map in their own app, in your name. This tutorial starts from Lamha Taxi, Yallapp Studio's taxi demo.

## 1. Start from the Lamha Taxi demo

On **Make it yours**, type **Your app's name**, add your logo and pick your colour. **Comes with your app** lists all 11 pages and tabs and 3 car types with fares. The live preview shows the drawn map with the taxis around, the nearest free taxi, the search for where to go, the car types and a card for the airport. Select **Create my app**.

![Make it yours, from Lamha Taxi](/community/starter/taxi-demo.jpg)

## 2. Your first steps

In the editor, **Your first steps** suggests **Put in your own car types and fares**: the 3 car types are samples from the Lamha Taxi demo. **Open my car types** takes you to them. Tap the map, the button or the cards on the home page to change them.

![The editor with Lamha Taxi's home page](/community/starter/taxi-editor.jpg)

## 3. The project's dashboard

The overview names the project a live taxi on the map. The menu has **Live map**, **Rides**, **Drivers**, **Vehicle types**, **Statements**, **Ride settings** and **Maps & live**, and your app's people are your **Riders**.

![The taxi project's overview](/community/starter/taxi-project.jpg)

## 4. Set up the map

The live map needs its settings before riders can use it. Open **Maps & live** and set the map: a maps key or a tile server, and the live database where the taxis' positions are written. Place search and routes go through Yallapp.

## 5. Car types and fares

**Vehicle types** lists what riders choose from; the demo has Taxi, Comfort and XL. Each has a start amount, a price per kilometre, a price per minute and the least a ride costs, all set by you. Edit the samples, change their order or select **Add a vehicle type**.

![Vehicle types](/community/starter/taxi-vehicle-types.jpg)

## 6. Ride settings

On **Ride settings**, the **Fares** tab sets the currency, the time zone and how fares are worked out: **Upfront**, or **By the meter**, from the distance driven and the minutes, where the fare shown before is an estimate. Set **Your share of each fare (%)** (Yallapp takes nothing from it) and **How riders pay**. The **Rides** tab covers matching, cancelling, safety, areas and promotions; **Your drivers' app** names your drivers' app. Select **Save settings**.

![Ride settings](/community/starter/taxi-ride-settings.jpg)

## 7. Add your drivers

On **Drivers**, fill in **Add a driver**: their name, the mobile number they sign in with, their vehicle type, the car's make and model, colour and plate, and **Your share of their fares (%)** if it differs. Select **Add**. In their app, drivers go online on the map, get each offer with its countdown, and follow the route with navigation while their position is written live.

![Drivers](/community/starter/taxi-drivers.jpg)

## 8. Follow the rides

**Rides** shows your drivers, those online now and on a ride, and your vehicle types. Filter by **Looking for a driver**, **Booked for later**, **Completed** or **Cancelled or no driver**, give a waiting ride to a driver or cancel it, and open the **Live map** to see them all. **Statements** shows your money for any period.

![Rides](/community/starter/taxi-rides.jpg)

## 9. Build and publish

The project makes two apps, your riders' and your drivers', side by side on **Builds & downloads**, each with its own store listing. Building and publishing need one of Studio's plans.

Guides: [Yallapp Studio](/docs/yallapp-studio), [Card payments](/docs/card-payments) and [Builds and downloads](/docs/builds).`,
      ar: `مشروع سيارات الأجرة مشروع رحلات يرى ركابه سيارات الأجرة المتاحة حولهم، مباشرة، على خريطة بملء الشاشة. ويتصل السائقون على الخريطة في تطبيقهم الخاص باسمك. يبدأ هذا الدرس من Lamha Taxi، العرض التجريبي لسيارات الأجرة في Yallapp Studio.

## 1. ابدأ من العرض التجريبي Lamha Taxi

في **خلّيه بتاعك** اكتب **اسم تطبيقك** وأضف شعارك واختر لونك. وتعرض **بييجي مع تطبيقك** كل الصفحات والتبويبات الـ 11 و3 أنواع سيارات بأجورها. وتُظهر المعاينة المباشرة الخريطة المرسومة مع سيارات الأجرة حولك، وأقرب سيارة متاحة، وخانة البحث عن الوجهة، وأنواع السيارات، وبطاقة للمطار. اختر **اعمل تطبيقي**.

![خلّيه بتاعك، من Lamha Taxi](/community/starter/taxi-demo.jpg)

## 2. خطواتك الأولى

في المحرر تقترح **أول خطواتك** الخطوة **حط أنواع عربياتك وأسعارك**: فأنواع السيارات الثلاثة عينات من العرض التجريبي Lamha Taxi. ويأخذك **افتح أنواع العربيات بتاعتي** إليها. انقر الخريطة أو الزر أو البطاقات في الصفحة الرئيسية لتغييرها.

![المحرر مع الصفحة الرئيسية لـ Lamha Taxi](/community/starter/taxi-editor.jpg)

## 3. لوحة تحكم المشروع

تصف النظرة العامة المشروع بأنه سيارات أجرة مباشرة على الخريطة. وفي القائمة الجانبية **الخريطة المباشرة** و**الرحلات** و**السائقون** و**أنواع المركبات** و**كشوف الحساب** و**إعدادات الرحلات** و**الخرائط والتحديث المباشر**، ومستخدمو تطبيقك هم **الركاب**.

![النظرة العامة لمشروع سيارات الأجرة](/community/starter/taxi-project.jpg)

## 4. اضبط الخريطة

تحتاج الخريطة المباشرة إلى إعداداتها قبل أن يستخدمها الركاب. افتح **الخرائط والتحديث المباشر** واضبط الخريطة: مفتاح خرائط أو خادم بلاطات، وقاعدة البيانات المباشرة التي تُكتب فيها مواقع سيارات الأجرة. ويمر البحث عن الأماكن والمسارات عبر Yallapp.

## 5. أنواع السيارات وأجورها

تعرض **أنواع المركبات** ما يختار منه الركاب؛ وفي العرض التجريبي Taxi وComfort وXL. لكلٍّ منها مبلغ بداية، وسعر لكل كيلومتر، وسعر لكل دقيقة، وأقل ما تكلّفه الرحلة، وكلها تحددها أنت. عدّل العينات أو غيّر ترتيبها أو اختر **إضافة نوع مركبة**.

![أنواع المركبات](/community/starter/taxi-vehicle-types.jpg)

## 6. إعدادات الرحلات

في **إعدادات الرحلات** يضبط تبويب **الأجور** العملة والمنطقة الزمنية وطريقة حساب الأجرة: **مسبقة**، أو **بالعدّاد** من المسافة المقطوعة والدقائق، حيث تكون الأجرة المعروضة قبل الرحلة تقديرية. اضبط **حصتك من كل أجرة (%)** (لا تأخذ Yallapp منها شيئًا) و**طرق دفع الركاب**. ويغطي تبويب **الرحلات** توزيع الرحلات والإلغاء والسلامة والمناطق والعروض، ويسمّي تبويب **تطبيق سائقيك** تطبيق سائقيك. اختر **حفظ الإعدادات**.

![إعدادات الرحلات](/community/starter/taxi-ride-settings.jpg)

## 7. أضف سائقيك

في **السائقون** املأ **إضافة سائق**: الاسم، ورقم الجوال الذي يسجّل به الدخول، ونوع مركبته، وطراز السيارة وموديلها، ولونها ولوحتها، و**حصتك من أجوره (%)** إن كانت مختلفة. اختر **إضافة**. وفي تطبيقهم يتصل السائقون على الخريطة، ويصلهم كل عرض مع عدّه التنازلي، ويتبعون المسار بالملاحة بينما يُكتب موقعهم مباشرة.

![السائقون](/community/starter/taxi-drivers.jpg)

## 8. تابع الرحلات

تعرض **الرحلات** سائقيك، والمتصلين منهم الآن ومن في رحلة، وأنواع مركباتك. صفِّ حسب **تبحث عن سائق** أو **محجوزة لوقت لاحق** أو **المكتملة** أو **ملغاة أو بلا سائق**، وأعطِ رحلة منتظرة لسائق أو ألغِها، وافتح **الخريطة المباشرة** لترى الجميع. وتعرض **كشوف الحساب** أموالك لأي فترة.

![الرحلات](/community/starter/taxi-rides.jpg)

## 9. البناء والنشر

يُنتج المشروع تطبيقين، تطبيق ركابك وتطبيق سائقيك، جنبًا إلى جنب في **الإصدارات والتنزيلات**، لكلٍّ منهما صفحته في المتجر. ويحتاج البناء والنشر إلى إحدى باقات Studio.

الأدلة: [Yallapp Studio](/docs/yallapp-studio) و[الدفع بالبطاقة](/docs/card-payments) و[عمليات البناء والتنزيلات](/docs/builds).`,
      tr: `Bir taksi projesi, yolcularının çevrelerindeki boş taksileri tam ekran bir haritada canlı gördüğü bir yolculuk projesidir. Sürücüler sizin adınızla kendi uygulamalarında, haritada çevrimiçi olur. Bu rehber Yallapp Studio'nun taksi demosu Lamha Taxi ile başlar.

## 1. Lamha Taxi demosuyla başlayın

**Kendinizin yapın** sayfasında **Uygulamanızın adı** alanını doldurun, logonuzu ekleyin ve renginizi seçin. **Uygulamanızla gelenler** 11 sayfa ve sekmenin tümünü ve ücretleriyle 3 araç tipini listeler. Canlı önizleme çevredeki taksilerle çizilmiş haritayı, en yakın boş taksiyi, varış yeri aramasını, araç tiplerini ve havalimanı için bir kartı gösterir. **Uygulamamı oluştur**'u seçin.

![Lamha Taxi'den Kendinizin yapın](/community/starter/taxi-demo.jpg)

## 2. İlk adımlarınız

Düzenleyicide **İlk adımlarınız**, **Kendi araç tiplerinizi ve ücretlerinizi koyun** adımını önerir: 3 araç tipi Lamha Taxi demosundan örneklerdir. **Araç tiplerimi aç** sizi onlara götürür. Değiştirmek için ana sayfadaki haritaya, düğmeye veya kartlara dokunun.

![Lamha Taxi ana sayfasıyla düzenleyici](/community/starter/taxi-editor.jpg)

## 3. Projenin paneli

Genel bakış projeyi haritada canlı taksi olarak adlandırır. Menüde **Canlı harita**, **Yolculuklar**, **Sürücüler**, **Araç türleri**, **Hesap dökümleri**, **Yolculuk ayarları** ve **Haritalar ve canlı konum** vardır; uygulamanızın kullanıcıları **Yolcular**'dır.

![Taksi projesinin genel bakışı](/community/starter/taxi-project.jpg)

## 4. Haritayı kurun

Canlı harita, yolcular kullanmadan önce ayarlarını ister. **Haritalar ve canlı konum**'u açın ve haritayı ayarlayın: bir harita anahtarı veya bir karo sunucusu ve taksilerin konumlarının yazıldığı canlı veritabanı. Yer arama ve rotalar Yallapp üzerinden geçer.

## 5. Araç tipleri ve ücretleri

**Araç türleri** yolcuların seçtiklerini listeler; demoda Taxi, Comfort ve XL vardır. Her birinin bir başlangıç tutarı, kilometre başına fiyatı, dakika başına fiyatı ve bir yolculuğun en az tutarı vardır; hepsini siz belirlersiniz. Örnekleri düzenleyin, sıralarını değiştirin veya **Araç türü ekle**'yi seçin.

![Araç türleri](/community/starter/taxi-vehicle-types.jpg)

## 6. Yolculuk ayarları

**Yolculuk ayarları**'nda **Ücretler** sekmesi para birimini, saat dilimini ve ücretin nasıl hesaplandığını belirler: **Önceden** veya **Taksimetreyle**, yani gidilen mesafe ve dakikalardan; bu durumda önceden gösterilen ücret tahminidir. **Her ücretten payınız (%)** (Yallapp bundan hiçbir şey almaz) ve **Yolcular nasıl öder** ayarlarını yapın. **Yolculuklar** sekmesi eşleştirmeyi, iptali, güvenliği, bölgeleri ve promosyonları kapsar; **Sürücülerinizin uygulaması** sürücü uygulamanıza ad verir. **Ayarları kaydet**'i seçin.

![Yolculuk ayarları](/community/starter/taxi-ride-settings.jpg)

## 7. Sürücülerinizi ekleyin

**Sürücüler** sayfasında **Sürücü ekle** formunu doldurun: adı, giriş yapacağı cep telefonu numarası, araç türü, aracın markası ve modeli, rengi ve plakası, farklıysa **Ücretlerinden payınız (%)**. **Ekle**'yi seçin. Sürücüler uygulamalarında haritada çevrimiçi olur, her teklifi geri sayımıyla alır ve konumları canlı yazılırken rotayı navigasyonla izler.

![Sürücüler](/community/starter/taxi-drivers.jpg)

## 8. Yolculukları izleyin

**Yolculuklar** sürücülerinizi, şu an çevrimiçi olanları ve yolculukta olanları ve araç türlerinizi gösterir. **Sürücü aranıyor**, **Sonrası için**, **Tamamlanan** veya **İptal veya sürücüsüz** ile süzün, bekleyen bir yolculuğu bir sürücüye verin ya da iptal edin ve hepsini görmek için **Canlı harita**'yı açın. **Hesap dökümleri** herhangi bir dönem için paranızı gösterir.

![Yolculuklar](/community/starter/taxi-rides.jpg)

## 9. Derleyin ve yayınlayın

Proje iki uygulama üretir, yolcularınızınki ve sürücülerinizinki; **Derlemeler ve indirmeler**'de yan yana durur ve her birinin kendi mağaza sayfası vardır. Derlemek ve yayınlamak Studio paketlerinden birini gerektirir.

Rehberler: [Yallapp Studio](/docs/yallapp-studio), [Kartla ödemeler](/docs/card-payments) ve [Derlemeler ve indirmeler](/docs/builds).`,
    },
  },

  // ---------------------------------------------------------------------------
  {
    key: "studio-school",
    section: "courses",
    level: "intermediate",
    tags: ["school", "parents", "attendance", "studio"],
    cover: "/community/starter/school-demo.jpg",
    title: {
      en: "A school's app for students, parents, teachers and staff, from the Nakhla School demo",
      ar: "تطبيق مدرسة للطلاب وأولياء الأمور والمعلمين والموظفين، انطلاقًا من العرض التجريبي Nakhla School",
      tr: "Nakhla School demosundan öğrenciler, veliler, öğretmenler ve personel için bir okul uygulaması",
    },
    summary: {
      en: "Start from Nakhla School in Yallapp Studio and run your school from the dashboard: classes and people, attendance and homework, checking in at the gate, the bus routes and the fees families pay.",
      ar: "ابدأ من Nakhla School في Yallapp Studio وأدِر مدرستك من لوحة التحكم: الفصول والأشخاص، والحضور والواجبات، وتسجيل الحضور عند البوابة، وخطوط الحافلات، والرسوم التي تدفعها الأسر.",
      tr: "Yallapp Studio'da Nakhla School ile başlayın ve okulunuzu panelden yönetin: sınıflar ve kişiler, yoklama ve ödevler, kapıda giriş-çıkış, servis güzergâhları ve ailelerin ödediği ücretler.",
    },
    body: {
      en: `A school's app serves students, parents, teachers and staff, each seeing their own part: the timetable, homework, grades, attendance, exams, the calendar and announcements. This tutorial starts from Nakhla School, Yallapp Studio's school demo.

## 1. Start from the Nakhla School demo

On **Make it yours**, type **Your app's name**, add your logo and pick your colour. **Comes with your app** lists all 36 pages and tabs and 3 classes with their people. The live preview shows a parent's home: a switcher between the children and today at school, with the check-in, the lesson now and the bus home. Select **Create my app**.

![Make it yours, from Nakhla School](/community/starter/school-demo.jpg)

## 2. Your first steps

In the editor, **Your first steps** suggests **Put in your own school**: the demo's classes and people are samples. **Open my school's people** takes you to them, and you can tap anything on the home page to change it.

![The editor with Nakhla School's home page](/community/starter/school-editor.jpg)

## 3. Classes

**Classes** lists your classes and the subjects you teach. Give each class its own class teacher; the teachers of its lessons come from the **Timetable**. Select **Add a class** for each of yours. The cards at the top lead to **Timetable**, **Attendance**, **Homework** and **Grades**.

![Classes](/community/starter/school-school-classes.jpg)

## 4. People

**People** holds your students, parents, teachers and staff. Each signs in to the app with the number (or email) you add here: students and parents see the school, teachers also get the Classroom tab, and staff the Staff tab. Select **Add a student**, or switch to **Parents**, **Teachers** or **Staff**. Parents have a Parent tab for each of their children. Each student has their **Teachers' reports**.

![People](/community/starter/school-school-people.jpg)

## 5. Attendance

Teachers take attendance in the app; you can take it or correct it on **Attendance**. Choose a class and a day, mark each student **Present**, **Absent**, **Late** or **Excused** with a note if needed, and select **Save attendance**. Families can be told in the app when a child is absent or late.

![Attendance](/community/starter/school-school-attendance.jpg)

## 6. Homework

Teachers give homework to each class in the app, or the school gives it here under **Give homework**, then **Give**. Students hand it in from the app and their teachers mark it.

![Homework](/community/starter/school-school-homework.jpg)

## 7. Checking in at the gate

Students, teachers and staff check in and out from the app, with the gate's code or inside the school's area. It's off until you turn it on in **Check-in settings**. **Gate screen** shows a QR code and its six digits, new every 30 seconds. The day's list shows who is in and who isn't yet, with **Correct this day** for the office, and **Month's report** has each person's month. Parents are told when their child checks in and out.

![Check-in](/community/starter/school-school-checkin.jpg)

## 8. Buses and routes

On **Buses & routes**, select **Add a route**: each route has its bus, its driver and supervisor, its stops in order and the students of each stop. The driver starts each trip in the app; families follow the bus on the map and are told when it is near and when their child gets on and off. **Buses on the map** shows them all.

![Buses & routes](/community/starter/school-school-bus.jpg)

## 9. Fees

On **Fees**, select **Add a fee** for one student or for every student of a class; the amount is yours and the family is told in the app. Families pay at the school until you turn card payments on in **School settings**; then they can pay by card in the app, and each payment has a receipt. Staff salaries are recorded on **Salaries**, as paid in cash or by bank transfer.

![Fees](/community/starter/school-school-fees.jpg)

Guides: [Yallapp Studio](/docs/yallapp-studio), [Card payments](/docs/card-payments) and [Builds and downloads](/docs/builds).`,
      ar: `يخدم تطبيق المدرسة الطلاب وأولياء الأمور والمعلمين والموظفين، ويرى كلٌّ منهم جزءه: الجدول والواجبات والدرجات والحضور والامتحانات والتقويم والإعلانات. يبدأ هذا الدرس من Nakhla School، العرض التجريبي للمدارس في Yallapp Studio.

## 1. ابدأ من العرض التجريبي Nakhla School

في **خلّيه بتاعك** اكتب **اسم تطبيقك** وأضف شعارك واختر لونك. وتعرض **بييجي مع تطبيقك** كل الصفحات والتبويبات الـ 36 و3 فصول بأشخاصها. وتُظهر المعاينة المباشرة الصفحة الرئيسية لولي أمر: مبدّلًا بين الأبناء ويوم المدرسة، مع تسجيل الحضور والحصة الحالية وحافلة العودة. اختر **اعمل تطبيقي**.

![خلّيه بتاعك، من Nakhla School](/community/starter/school-demo.jpg)

## 2. خطواتك الأولى

في المحرر تقترح **أول خطواتك** الخطوة **حط مدرستك إنت**: ففصول العرض التجريبي وأشخاصه عينات. ويأخذك **افتح ناس مدرستي** إليها، ويمكنك النقر على أي شيء في الصفحة الرئيسية لتغييره.

![المحرر مع الصفحة الرئيسية لـ Nakhla School](/community/starter/school-editor.jpg)

## 3. الفصول

تعرض **الفصول** فصولك والمواد التي تدرّسها. أعطِ كل فصل رائد فصله؛ أما معلمو حصصه فيأتون من **الجدول**. اختر **إضافة فصل** لكل فصل من فصولك. وتقود البطاقات في الأعلى إلى **الجدول** و**الحضور** و**الواجبات** و**الدرجات**.

![الفصول](/community/starter/school-school-classes.jpg)

## 4. الأشخاص

تضم **الأشخاص** طلابك وأولياء الأمور والمعلمين والموظفين. يسجّل كلٌّ منهم الدخول إلى التطبيق بالرقم (أو البريد الإلكتروني) الذي تضيفه هنا: يرى الطلاب وأولياء الأمور المدرسة، ويحصل المعلمون أيضًا على تبويب الفصل، والموظفون على تبويب الموظفين. اختر **إضافة طالب**، أو انتقل إلى **أولياء الأمور** أو **المعلّمون** أو **الموظفون**. ولأولياء الأمور تبويب خاص لكل ابن من أبنائهم. ولكل طالب **تقارير المعلمين** الخاصة به.

![الأشخاص](/community/starter/school-school-people.jpg)

## 5. الحضور

يسجّل المعلمون الحضور في التطبيق، ويمكنك تسجيله أو تصحيحه في **الحضور**. اختر فصلًا ويومًا، وعلّم كل طالب **حاضر** أو **غائب** أو **متأخر** أو **بعذر** مع ملاحظة عند الحاجة، ثم اختر **حفظ الحضور**. ويمكن إبلاغ الأسر في التطبيق حين يغيب الطفل أو يتأخر.

![الحضور](/community/starter/school-school-attendance.jpg)

## 6. الواجبات

يعطي المعلمون الواجبات لكل فصل في التطبيق، أو تعطيها المدرسة هنا تحت **إعطاء واجب** ثم **إعطاء**. يسلّمها الطلاب من التطبيق ويصحّحها معلموهم.

![الواجبات](/community/starter/school-school-homework.jpg)

## 7. تسجيل الحضور عند البوابة

يسجّل الطلاب والمعلمون والموظفون حضورهم وانصرافهم من التطبيق، برمز البوابة أو داخل نطاق المدرسة. وتبقى الميزة متوقفة حتى تفعّلها في **إعدادات الحضور**. تعرض **شاشة البوابة** رمز QR وأرقامه الستة، ويتجدد كل 30 ثانية. وتعرض قائمة اليوم من حضر ومن لم يحضر بعد، مع **تصحيح هذا اليوم** للإدارة، ويضم **تقرير الشهر** شهر كل شخص. ويُبلَّغ أولياء الأمور حين يسجّل أبناؤهم الحضور والانصراف.

![الحضور والانصراف](/community/starter/school-school-checkin.jpg)

## 8. الحافلات وخطوطها

في **الحافلات وخطوطها** اختر **إضافة خط**: لكل خط حافلته وسائقه ومشرفه ومحطاته بالترتيب وطلاب كل محطة. يبدأ السائق كل رحلة من التطبيق، وتتابع الأسر الحافلة على الخريطة وتُبلَّغ حين تقترب وحين يركب الطفل وينزل. وتعرض **الحافلات على الخريطة** جميع الحافلات.

![الحافلات وخطوطها](/community/starter/school-school-bus.jpg)

## 9. الرسوم

في **المصاريف** اختر **إضافة رسوم** لطالب واحد أو لكل طلاب فصل؛ المبلغ تحدده أنت وتُبلَّغ الأسرة في التطبيق. تدفع الأسر في المدرسة حتى تفعّل الدفع بالبطاقة في **إعدادات المدرسة**؛ وبعدها يمكنها الدفع بالبطاقة في التطبيق، ولكل دفعة إيصال. وتُسجَّل رواتب الموظفين في **الرواتب** على أنها مدفوعة نقدًا أو بتحويل بنكي.

![الرسوم](/community/starter/school-school-fees.jpg)

الأدلة: [Yallapp Studio](/docs/yallapp-studio) و[الدفع بالبطاقة](/docs/card-payments) و[عمليات البناء والتنزيلات](/docs/builds).`,
      tr: `Bir okul uygulaması öğrencilere, velilere, öğretmenlere ve personele hizmet eder; her biri kendi bölümünü görür: ders programı, ödevler, notlar, yoklama, sınavlar, takvim ve duyurular. Bu rehber Yallapp Studio'nun okul demosu Nakhla School ile başlar.

## 1. Nakhla School demosuyla başlayın

**Kendinizin yapın** sayfasında **Uygulamanızın adı** alanını doldurun, logonuzu ekleyin ve renginizi seçin. **Uygulamanızla gelenler** 36 sayfa ve sekmenin tümünü ve kişileriyle 3 sınıfı listeler. Canlı önizleme bir velinin ana sayfasını gösterir: çocuklar arasında bir geçiş ve giriş kaydı, şu anki ders ve eve dönüş servisiyle okulda bugün. **Uygulamamı oluştur**'u seçin.

![Nakhla School'dan Kendinizin yapın](/community/starter/school-demo.jpg)

## 2. İlk adımlarınız

Düzenleyicide **İlk adımlarınız**, **Kendi okulunuzu koyun** adımını önerir: demonun sınıfları ve kişileri örnektir. **Okulumun kişilerini aç** sizi onlara götürür; ana sayfadaki herhangi bir şeye dokunarak onu değiştirebilirsiniz.

![Nakhla School ana sayfasıyla düzenleyici](/community/starter/school-editor.jpg)

## 3. Sınıflar

**Sınıflar** sınıflarınızı ve okuttuğunuz dersleri listeler. Her sınıfa kendi sınıf öğretmenini verin; derslerinin öğretmenleri **Ders programı**'ndan gelir. Her sınıfınız için **Sınıf ekle**'yi seçin. Üstteki kartlar **Ders programı**, **Yoklama**, **Ödevler** ve **Notlar** sayfalarına götürür.

![Sınıflar](/community/starter/school-school-classes.jpg)

## 4. Kişiler

**Kişiler** öğrencilerinizi, velileri, öğretmenleri ve personeli tutar. Her biri uygulamaya burada eklediğiniz numarayla (veya e-postayla) girer: öğrenciler ve veliler okulu görür, öğretmenler ayrıca Sınıf sekmesini, personel de Personel sekmesini alır. **Öğrenci ekle**'yi seçin ya da **Veliler**, **Öğretmenler** veya **Personel**'e geçin. Velilerin her çocukları için bir Veli sekmesi vardır. Her öğrencinin kendi **Öğretmen raporları** vardır.

![Kişiler](/community/starter/school-school-people.jpg)

## 5. Yoklama

Öğretmenler yoklamayı uygulamada alır; siz de **Yoklama** sayfasında alabilir veya düzeltebilirsiniz. Bir sınıf ve gün seçin, her öğrenciyi **Var**, **Yok**, **Geç** veya **İzinli** olarak işaretleyin, gerekirse not ekleyin ve **Yoklamayı kaydet**'i seçin. Bir çocuk gelmediğinde veya geç kaldığında aileler uygulamada bilgilendirilebilir.

![Yoklama](/community/starter/school-school-attendance.jpg)

## 6. Ödevler

Öğretmenler her sınıfa uygulamada ödev verir ya da okul burada **Ödev ver** altında verir, ardından **Ver**'i seçer. Öğrenciler ödevi uygulamadan teslim eder, öğretmenleri değerlendirir.

![Ödevler](/community/starter/school-school-homework.jpg)

## 7. Kapıda giriş-çıkış

Öğrenciler, öğretmenler ve personel uygulamadan, kapının koduyla veya okulun alanı içinde giriş ve çıkış yapar. Siz **Giriş ayarları**'nda açana kadar kapalıdır. **Kapı ekranı** bir QR kodu ve altı hanesini gösterir; her 30 saniyede yenilenir. Günün listesi kimin geldiğini ve kimin henüz gelmediğini gösterir, ofis için **Bu günü düzelt** vardır; **Aylık rapor** da her kişinin ayını içerir. Çocukları giriş ve çıkış yaptığında veliler bilgilendirilir.

![Giriş-çıkış](/community/starter/school-school-checkin.jpg)

## 8. Servisler ve güzergâhlar

**Servisler ve güzergâhlar** sayfasında **Güzergâh ekle**'yi seçin: her güzergâhın servisi, şoförü ve rehberi, sıralı durakları ve her durağın öğrencileri vardır. Şoför her seferi uygulamadan başlatır; aileler servisi haritada izler, servis yaklaştığında ve çocukları bindiğinde ve indiğinde bilgilendirilir. **Haritada servisler** hepsini gösterir.

![Servisler ve güzergâhlar](/community/starter/school-school-bus.jpg)

## 9. Ücretler

**Ücretler** sayfasında bir öğrenci veya bir sınıfın tüm öğrencileri için **Ücret ekle**'yi seçin; tutar sizindir ve aile uygulamada bilgilendirilir. Siz **Okul ayarları**'nda kartla ödemeyi açana kadar aileler okulda öder; sonra uygulamada kartla ödeyebilirler ve her ödemenin bir makbuzu olur. Personel maaşları **Maaşlar** sayfasında nakit veya banka havalesiyle ödenmiş olarak kaydedilir.

![Ücretler](/community/starter/school-school-fees.jpg)

Rehberler: [Yallapp Studio](/docs/yallapp-studio), [Kartla ödemeler](/docs/card-payments) ve [Derlemeler ve indirmeler](/docs/builds).`,
    },
  },
];
