import type { StarterCourse } from "./types";

/**
 * More of the team's free Academy courses: selling online, a multi-vendor
 * app with its couriers, and schools and academies. Written from the /docs
 * guides and the roadmap's done items, with the dashboard's own labels.
 */
export const COURSES_MORE: StarterCourse[] = [
  // ---------------------------------------------------------------------------
  {
    key: "sell-online",
    level: "intermediate",
    cover: "/community/starter/flowers-selling.jpg",
    title: { en: "Sell online like a pro", ar: "بِع عبر الإنترنت باحتراف", tr: "Profesyonel gibi online satış yapın" },
    summary: {
      en: "Take payments into your own account with iyzico, Kashier, Fawaterk, Stripe or PayPal, offer bank transfer or cash on delivery, and run delivery days and times, the gift checkout, flash sales and discount codes in your store app.",
      ar: "استقبل المدفوعات في حسابك الخاص عبر iyzico أو Kashier أو Fawaterk أو Stripe أو PayPal، وقدّم التحويل البنكي أو الدفع نقدًا عند الاستلام، وأدِر أيام التوصيل ومواعيده، وإتمام طلب الهدايا، والعروض الخاطفة، وأكواد الخصم في تطبيق متجرك.",
      tr: "Ödemeleri iyzico, Kashier, Fawaterk, Stripe veya PayPal ile kendi hesabınıza alın, banka havalesi ya da kapıda nakit ödeme sunun ve mağaza uygulamanızda teslimat günlerini ve saatlerini, hediye ödemesini, flaş indirimleri ve indirim kodlarını yönetin.",
    },
    lessons: [
      {
        key: "card-payments-your-account",
        title: { en: "Card payments into your own account", ar: "الدفع بالبطاقة إلى حسابك الخاص", tr: "Kendi hesabınıza kartla ödemeler" },
        body: {
          en: `Apps without a website take card payments through iyzico (Türkiye), Kashier or Fawaterk (Egypt), Stripe or PayPal. Customers type their card on the provider's own secure page, so Yallapp never sees it, and the money goes straight into your own payment account. Yallapp never collects money for your sales, isn't a party to them and takes no commission.

## Connect your provider

Open **Payments** in your app's menu and select **Connect a card gateway**. The top of the page shows your gateway, the last test, the webhook and the currency of your prices. **Ways customers pay** lists every way you take: customers see each one that's on, the card and the others alike.

![The Payments page](/community/starter/flowers-payments.jpg)

Choose your provider and paste its keys:

- iyzico: your API key and secret key, from the iyzico merchant panel under Settings. Prices in TRY, USD or EUR.
- Kashier: your Merchant ID, payment API key and secret key, from the Kashier dashboard under Integrate now. Prices in EGP, USD or EUR.
- Fawaterk: your API key, from the Fawaterk dashboard under Integrations. Prices in EGP, USD, SAR, AED or EUR.
- Stripe: your publishable key and secret key, from Developers › API keys. Then add a webhook endpoint with the address the page shows and paste its signing secret, so Stripe tells Yallapp the moment a payment goes through. Prices in TRY, USD, EUR, EGP, SAR or AED.
- PayPal: the Client ID and Secret of a REST app you create in the PayPal Developer Dashboard. Prices in USD or EUR; customers pay with their PayPal account or a card on PayPal's page.

Set your prices in a currency your provider takes: the page warns you when they don't match.

## Test before you go live

Every provider has a test mode. Turn on its test switch (for iyzico it's **Sandbox keys**), paste the provider's test keys and pay with its test cards. **Test connection** checks the keys, the mode, the currency and the webhook line by line, without saving or charging anything. When you're ready, turn the test switch off and paste your live keys: test keys and live keys are different.

## How a payment is confirmed

An order is marked paid only after the provider confirms the payment for that exact amount and currency. Yallapp asks the provider itself, so nobody can fake a payment by opening a link. Until a way to pay is on, customers see your products in the app but can't pay for them, and your **Products** page says so.

Physical things, like a shop's products or a restaurant's food, are paid on this card payment page in the app on Android and iPhone alike.

Guide: [Card payments](/docs/card-payments).`,
          ar: `تستقبل التطبيقات التي ليس لها موقع إلكتروني المدفوعات بالبطاقة عبر iyzico (تركيا)، أو Kashier أو Fawaterk (مصر)، أو Stripe أو PayPal. يكتب العميل بيانات بطاقته على صفحة المزوّد الآمنة نفسها، فلا يراها Yallapp أبدًا، وتذهب الأموال مباشرة إلى حساب الدفع الخاص بك. لا يحصّل Yallapp أي أموال من مبيعاتك، وليس طرفًا فيها، ولا يأخذ أي عمولة.

## اربط مزوّد الدفع

افتح **المدفوعات** في قائمة تطبيقك واختر **اربط بوابة الدفع بالكارت**. يعرض أعلى الصفحة بوابتك، وآخر اختبار، والـ Webhook، وعملة أسعارك. وتسرد **طرق الدفع لعملائك** كل طريقة تقبلها: يرى العملاء كل طريقة مفعّلة، البطاقة وغيرها على حدّ سواء.

![صفحة المدفوعات](/community/starter/flowers-payments.jpg)

اختر مزوّدك والصق مفاتيحه:

- iyzico: مفتاح API والمفتاح السري، من لوحة تاجر iyzico تحت Settings. الأسعار بالليرة التركية أو الدولار أو اليورو.
- Kashier: معرّف التاجر (Merchant ID) ومفتاح API للدفع والمفتاح السري، من لوحة Kashier تحت Integrate now. الأسعار بالجنيه المصري أو الدولار أو اليورو.
- Fawaterk: مفتاح API، من لوحة Fawaterk تحت Integrations. الأسعار بالجنيه المصري أو الدولار أو الريال السعودي أو الدرهم الإماراتي أو اليورو.
- Stripe: المفتاح المنشور (Publishable key) والمفتاح السري، من Developers › API keys. ثم أضف نقطة Webhook بالعنوان الذي تعرضه الصفحة والصق سرّ التوقيع الخاص بها، ليُبلغ Stripe منصة Yallapp لحظة نجاح الدفع. الأسعار بالليرة التركية أو الدولار أو اليورو أو الجنيه المصري أو الريال السعودي أو الدرهم الإماراتي.
- PayPal: معرّف العميل (Client ID) والسر (Secret) لتطبيق REST تنشئه في PayPal Developer Dashboard. الأسعار بالدولار أو اليورو، ويدفع العملاء بحساب PayPal أو ببطاقة على صفحة PayPal.

اضبط أسعارك بعملة يقبلها مزوّدك: تنبّهك الصفحة حين لا تتطابقان.

## اختبر قبل البدء الفعلي

لكل مزوّد وضع اختبار. فعّل مفتاح الاختبار الخاص به (وهو في iyzico **مفاتيح وضع الاختبار (Sandbox)**)، والصق مفاتيح الاختبار من المزوّد، وادفع ببطاقاته التجريبية. ويفحص **جرّب الاتصال** المفاتيح والوضع والعملة والـ Webhook بندًا بندًا، دون أن يحفظ شيئًا أو يخصم أي مبلغ. وحين تكون جاهزًا، أوقف وضع الاختبار والصق مفاتيحك الفعلية: فمفاتيح الاختبار تختلف عن المفاتيح الفعلية.

## كيف يُؤكَّد الدفع

لا يُعلَّم الطلب مدفوعًا إلا بعد أن يؤكد المزوّد الدفع بالمبلغ والعملة نفسيهما تمامًا. ويسأل Yallapp المزوّد بنفسه، فلا يستطيع أحد تزوير دفعة بفتح رابط. وإلى أن تُفعَّل طريقة دفع، يرى العملاء منتجاتك في التطبيق لكنهم لا يستطيعون الدفع، وتنبّهك صفحة **المنتجات** إلى ذلك.

أما الأشياء المادية، مثل منتجات المتجر أو طعام المطعم، فتُدفع على صفحة الدفع بالبطاقة هذه في التطبيق على Android وiPhone على حدّ سواء.

الدليل: [الدفع بالبطاقة](/docs/card-payments).`,
          tr: `Web sitesi olmayan uygulamalar kartla ödemeleri iyzico (Türkiye), Kashier veya Fawaterk (Mısır), Stripe ya da PayPal üzerinden alır. Müşteriler kartlarını sağlayıcının kendi güvenli sayfasına yazar; Yallapp kartı hiç görmez ve para doğrudan kendi ödeme hesabınıza gider. Yallapp satışlarınız için hiçbir zaman para toplamaz, satışlarınızın tarafı değildir ve komisyon almaz.

## Sağlayıcınızı bağlayın

Uygulamanızın menüsünde **Ödemeler**'i açın ve **Bir kart ödeme sağlayıcısı bağlayın**'ı seçin. Sayfanın üstü sağlayıcınızı, son testi, webhook'u ve fiyatlarınızın para birimini gösterir. **Müşterilerin ödeme yolları** kabul ettiğiniz her yolu listeler: müşteriler açık olan her yolu, kartı ve diğerlerini aynı şekilde görür.

![Ödemeler sayfası](/community/starter/flowers-payments.jpg)

Sağlayıcınızı seçin ve anahtarlarını yapıştırın:

- iyzico: iyzico üye işyeri panelinde Settings altındaki API anahtarınız ve gizli anahtarınız. Fiyatlar TRY, USD veya EUR.
- Kashier: Kashier panelinde Integrate now altındaki Merchant ID, ödeme API anahtarı ve gizli anahtar. Fiyatlar EGP, USD veya EUR.
- Fawaterk: Fawaterk panelinde Integrations altındaki API anahtarınız. Fiyatlar EGP, USD, SAR, AED veya EUR.
- Stripe: Developers › API keys altındaki yayınlanabilir anahtar ve gizli anahtar. Ardından sayfanın gösterdiği adresle bir webhook uç noktası ekleyin ve imzalama sırrını yapıştırın; böylece Stripe bir ödeme geçtiği anda Yallapp'a haber verir. Fiyatlar TRY, USD, EUR, EGP, SAR veya AED.
- PayPal: PayPal Developer Dashboard'da oluşturduğunuz bir REST uygulamasının Client ID ve Secret değerleri. Fiyatlar USD veya EUR; müşteriler PayPal hesaplarıyla ya da PayPal sayfasında kartla öder.

Fiyatlarınızı sağlayıcınızın kabul ettiği bir para biriminde belirleyin: eşleşmediklerinde sayfa sizi uyarır.

## Canlıya geçmeden önce test edin

Her sağlayıcının bir test modu vardır. Test anahtarını açın (iyzico'da **Sandbox anahtarları**), sağlayıcının test anahtarlarını yapıştırın ve test kartlarıyla ödeyin. **Bağlantıyı test et**; anahtarları, modu, para birimini ve webhook'u satır satır kontrol eder, hiçbir şey kaydetmez ve ücret almaz. Hazır olduğunuzda test anahtarını kapatın ve canlı anahtarlarınızı yapıştırın: test ve canlı anahtarlar farklıdır.

## Ödeme nasıl onaylanır

Bir sipariş, ancak sağlayıcı ödemeyi tam o tutar ve para birimiyle onayladıktan sonra ödendi olarak işaretlenir. Yallapp sağlayıcıya kendisi sorar; bu yüzden kimse bir bağlantıyı açarak sahte ödeme yapamaz. Bir ödeme yolu açılana kadar müşteriler ürünlerinizi uygulamada görür ama ödeme yapamaz; **Ürünler** sayfanız da bunu söyler.

Bir mağazanın ürünleri ya da bir restoranın yemekleri gibi fiziksel şeyler, Android'de ve iPhone'da aynı şekilde uygulamadaki bu kartla ödeme sayfasında ödenir.

Rehber: [Kartla ödemeler](/docs/card-payments).`,
        },
      },
      {
        key: "transfer-cash-and-refunds",
        title: { en: "Bank transfer, cash, Apple Pay and refunds", ar: "التحويل البنكي والنقد وApple Pay والاسترداد", tr: "Banka havalesi, nakit, Apple Pay ve iadeler" },
        body: {
          en: `Not everyone pays by card. On the same **Payments** page, **Ways customers pay** has two more rows, each with its own switch:

- **Bank transfer**: write your **Bank details** (the bank, the account holder and the IBAN) as customers should see them.
- **Your own method**: any other way, like cash on delivery or a mobile wallet, with its name and what the customer does.

Set the **Days to pay** (3 by default) and select **Save payment methods**. You can offer these with card payments or instead of them.

## What happens to the order

The customer chooses how to pay on the payment page. With a bank transfer or your own method, they see your details, place the order and get the details by email too, with the total and the day to pay by. They give the order number with their payment. The order waits under **Waiting for payment** on the **Orders** page, and you get an email.

![The Orders page](/community/starter/flowers-orders.jpg)

When the money arrives, select **Mark as paid**: the order goes ahead like a card payment and the customer gets their receipt. If they don't pay, select **Cancel order**. Yallapp never sees or checks this money: only you know when it arrived. Donations are paid by card only.

## Apple Pay and Google Pay

In a multi-vendor app, customers pay in cash to the courier, by card on your provider's page, or with Apple Pay or Google Pay when your provider offers them on that page. Whether those two show depends on your provider's own payment page.

## Refunds

Refund a paid order with **Refund** under it on the **Orders** page, all of it or part of it, with a reason.

- With iyzico, Kashier, Stripe and PayPal, Yallapp makes the refund through your provider with your keys.
- With Fawaterk, make the refund in Fawaterk's panel first, then record it with **Refund**.
- An order paid by bank transfer or your own method is paid back by you, then recorded with **Refund** the same way.

The order then says it's refunded, and the customer gets an email and sees it in the app.

## Receipts

When an order is paid, by card or marked paid, the customer gets a receipt by email with its PDF, and finds it with their orders in the app, in the language they use the app in when your app has it.

Guides: [Card payments](/docs/card-payments) and [Multi-vendor apps](/docs/multi-vendor).`,
          ar: `لا يدفع الجميع بالبطاقة. ففي صفحة **المدفوعات** نفسها، تضم **طرق الدفع لعملائك** صفّين آخرين، لكلٍّ منهما مفتاح تشغيل خاص:

- **تحويل بنكي**: اكتب **بيانات الحساب البنكي** (اسم البنك، وصاحب الحساب، ورقم IBAN) كما ينبغي أن يراها العملاء.
- **طريقتك الخاصة**: أي طريقة أخرى، مثل الدفع نقدًا عند الاستلام أو محفظة إلكترونية، مع اسمها وما يفعله العميل.

حدّد **أيام الدفع** (3 أيام افتراضيًا) واختر **حفظ طرق الدفع**. ويمكنك تقديم هاتين الطريقتين مع الدفع بالبطاقة أو بدلًا منه.

## ماذا يحدث للطلب

يختار العميل طريقة الدفع في صفحة الدفع. ومع التحويل البنكي أو طريقتك الخاصة، يرى بياناتك، ويرسل الطلب، ويتلقى البيانات أيضًا بالبريد الإلكتروني مع الإجمالي وآخر يوم للدفع. ويذكر رقم الطلب مع دفعته. وينتظر الطلب تحت **بانتظار الدفع** في صفحة **الطلبات**، ويصلك بريد إلكتروني.

![صفحة الطلبات](/community/starter/flowers-orders.jpg)

حين يصل المبلغ، اختر **تحديد كمدفوع**: فيمضي الطلب كما لو دُفع بالبطاقة، ويتلقى العميل إيصاله. وإن لم يدفع، اختر **إلغاء الطلب**. لا يرى Yallapp هذه الأموال ولا يتحقق منها: أنت وحدك تعرف متى وصلت. أما التبرعات فتُدفع بالبطاقة فقط.

## Apple Pay وGoogle Pay

في التطبيق متعدد المتاجر، يدفع العملاء نقدًا للمندوب، أو بالبطاقة على صفحة مزوّدك، أو بـ Apple Pay أو Google Pay حين يتيحهما مزوّدك على تلك الصفحة. فظهورهما يعتمد على صفحة الدفع الخاصة بمزوّدك.

## الاسترداد

استرد مبلغ طلب مدفوع عبر **استرداد** أسفله في صفحة **الطلبات**، كاملًا أو جزءًا منه، مع ذكر السبب.

- مع iyzico وKashier وStripe وPayPal، يُجري Yallapp الاسترداد عبر مزوّدك بمفاتيحك.
- مع Fawaterk، أجرِ الاسترداد في لوحة Fawaterk أولًا، ثم سجّله عبر **استرداد**.
- الطلب المدفوع بالتحويل البنكي أو بطريقتك الخاصة تردّ أنت مبلغه بنفسك، ثم تسجّله عبر **استرداد** بالطريقة نفسها.

بعد ذلك يظهر الطلب مستردًّا، ويتلقى العميل بريدًا إلكترونيًا ويرى ذلك في التطبيق.

## الإيصالات

حين يُدفع الطلب، بالبطاقة أو بتحديده مدفوعًا، يتلقى العميل إيصالًا بالبريد الإلكتروني مع ملف PDF، ويجده مع طلباته في التطبيق، باللغة التي يستخدم بها التطبيق إن كانت متاحة في تطبيقك.

الأدلة: [الدفع بالبطاقة](/docs/card-payments) و[التطبيقات متعددة المتاجر](/docs/multi-vendor).`,
          tr: `Herkes kartla ödemez. Aynı **Ödemeler** sayfasında **Müşterilerin ödeme yolları**, her birinin kendi anahtarı olan iki satır daha içerir:

- **Banka havalesi**: **Banka bilgileri**'nizi (banka, hesap sahibi ve IBAN) müşterilerin görmesi gerektiği şekilde yazın.
- **Kendi yönteminiz**: kapıda nakit ödeme ya da bir mobil cüzdan gibi başka herhangi bir yol; adı ve müşterinin ne yapacağıyla.

**Ödeme süresi (gün)** değerini girin (varsayılan 3) ve **Ödeme yöntemlerini kaydet**'i seçin. Bunları kartla ödemeyle birlikte ya da onun yerine sunabilirsiniz.

## Siparişe ne olur

Müşteri ödeme sayfasında nasıl ödeyeceğini seçer. Banka havalesi ya da kendi yönteminizle bilgilerinizi görür, siparişi verir ve bilgileri toplam tutar ve son ödeme günüyle birlikte e-postayla da alır. Ödemesiyle birlikte sipariş numarasını belirtir. Sipariş **Siparişler** sayfasında **Ödeme bekleniyor** altında bekler ve size bir e-posta gelir.

![Siparişler sayfası](/community/starter/flowers-orders.jpg)

Para geldiğinde **Ödendi olarak işaretle**'yi seçin: sipariş kartla ödenmiş gibi ilerler ve müşteri makbuzunu alır. Ödemezse **Siparişi iptal et**'i seçin. Yallapp bu parayı hiç görmez ve kontrol etmez: ne zaman geldiğini yalnızca siz bilirsiniz. Bağışlar yalnızca kartla ödenir.

## Apple Pay ve Google Pay

Çok satıcılı bir uygulamada müşteriler kuryeye nakit, sağlayıcınızın sayfasında kartla ya da sağlayıcınız o sayfada sunuyorsa Apple Pay veya Google Pay ile öder. Bu ikisinin görünüp görünmemesi sağlayıcınızın kendi ödeme sayfasına bağlıdır.

## İadeler

Ödenmiş bir siparişi **Siparişler** sayfasında altındaki **İade et** ile, tamamını ya da bir kısmını, bir nedenle iade edin.

- iyzico, Kashier, Stripe ve PayPal'da Yallapp iadeyi anahtarlarınızla sağlayıcınız üzerinden yapar.
- Fawaterk'te iadeyi önce Fawaterk panelinde yapın, sonra **İade et** ile kaydedin.
- Banka havalesi ya da kendi yönteminizle ödenen bir siparişin parasını siz geri ödersiniz, sonra aynı şekilde **İade et** ile kaydedersiniz.

Sipariş artık iade edildiğini gösterir; müşteri bir e-posta alır ve bunu uygulamada görür.

## Makbuzlar

Bir sipariş kartla ya da ödendi olarak işaretlenerek ödendiğinde, müşteri PDF'iyle birlikte e-postayla bir makbuz alır ve onu uygulamada siparişlerinin arasında, uygulamanızda varsa uygulamayı kullandığı dilde bulur.

Rehberler: [Kartla ödemeler](/docs/card-payments) ve [Çok satıcılı uygulamalar](/docs/multi-vendor).`,
        },
      },
      {
        key: "delivery-days-and-areas",
        title: { en: "Delivery days, times and where you deliver", ar: "أيام التوصيل ومواعيده وأماكنه", tr: "Teslimat günleri, saatleri ve nereye teslim ettiğiniz" },
        body: {
          en: `Every store app with its products in Yallapp has a **Delivery & offers** page in its menu, beside **Products** and **Orders**. It's made for flower and gift shops, and works for any shop: when and where you deliver, what it costs, gifts and offers. A restaurant's or café's orders keep their kitchen's times instead.

Some kinds of shop, like clothes, first show **Before you start: your shop is yours**: you're responsible for your products, their descriptions and prices, your returns and exchanges, and for following the laws of your country. Select **I read it and agree** to go on.

![Delivery & offers with its notice](/community/starter/clothes-selling.jpg)

## Delivery days and times

Under **Delivery days and times**, turn on **Customers choose the delivery day**, then set:

- **Same-day delivery**, with a cut-off time for today's orders, like 14:00.
- **Next-day delivery**. With both off, the first day is the day after tomorrow.
- **Days ahead**: the last day customers can choose, counted from today, up to 60.
- **Days you don't deliver**, like Fridays. At least one day stays open.
- The time zone the cut-off and the days are counted in.
- Up to 8 delivery times, each from and to, with how many orders it takes and an extra fee, both optional.

Select **Save delivery times**. The app shows only what can still be chosen: today until the cut-off, and a full time as full. Yallapp checks the day and the time again when the order is placed, whatever the app sends.

## Where you deliver and what it costs

Under **Where you deliver and what it costs**, choose up to four countries, then all their cities or some. Then choose the shipping price:

- **One price everywhere**: the shipping fee in **Shop settings** on the **Products** page, free over the amount set there.
- **A price per city**: each city's price, and one for your other cities. Leave that one empty to deliver only to the cities with a price.
- **By distance**: a base fee and a price per km from your shop to where the order goes, up to a distance you choose. Customers pin the place on a map.

You can also add a price per kg over a first weight included, and a minimum fee. Select **Save where you deliver**. The cart shows the delivery fee line by line.

## With a connected shop

With Shopify, Wix, ikas, Ticimax, IdeaSoft, Salla or Zid, the app asks for the delivery day, the time and the place, and your platform's checkout charges its own prices and shipping.

Guide: [Delivery days, gifts and flash sales](/docs/delivery-and-offers).`,
          ar: `لكل تطبيق متجر منتجاته في Yallapp صفحة **التوصيل والعروض** في قائمته، بجانب **المنتجات** و**الطلبات**. وهي مصمّمة لمحلات الزهور والهدايا، وتصلح لأي متجر: متى توصّل وإلى أين وبكم، والهدايا والعروض. أما طلبات المطاعم والمقاهي فتبقى على مواعيد مطبخها.

وتعرض بعض أنواع المتاجر، مثل الملابس، أولًا رسالة **قبل ما تبدأ: المتجر متجرك**: فأنت مسؤول عن منتجاتك وأوصافها وأسعارها، وعن الإرجاع والاستبدال، وعن الالتزام بقوانين بلدك. اختر **قرأت وموافق** للمتابعة.

![صفحة التوصيل والعروض مع رسالتها](/community/starter/clothes-selling.jpg)

## أيام التوصيل ومواعيده

تحت **أيام ومواعيد التوصيل**، فعّل **العملاء يختاروا يوم التوصيل**، ثم اضبط:

- **توصيل في نفس اليوم**، مع موعد أخير لطلبات اليوم، مثل 14:00.
- **توصيل تاني يوم**. وإذا أوقفت الخيارين، يكون أول يوم هو ما بعد الغد.
- **الأيام اللي قدّام**: آخر يوم يمكن للعملاء اختياره، محسوبًا من اليوم، حتى 60 يومًا.
- **أيام مابتوصّلش فيها**، مثل الجمعة. ويبقى يوم واحد على الأقل متاحًا.
- المنطقة الزمنية التي يُحسب بها الموعد الأخير والأيام.
- حتى 8 مواعيد توصيل، لكلٍّ منها بداية ونهاية، مع عدد الطلبات التي يستوعبها ورسوم إضافية، وكلاهما اختياري.

اختر **احفظ مواعيد التوصيل**. ولا يعرض التطبيق إلا ما يمكن اختياره بعد: اليوم حتى الموعد الأخير، والموعد الممتلئ يظهر ممتلئًا. ويتحقق Yallapp من اليوم والموعد مرة أخرى عند إرسال الطلب، أيًّا كان ما يرسله التطبيق.

## أين توصّل وبكم

تحت **بتوصّل فين وبكام**، اختر حتى أربع دول، ثم كل مدنها أو بعضها. ثم اختر سعر الشحن:

- **سعر واحد لكل مكان**: رسوم الشحن في **إعدادات المتجر** في صفحة **المنتجات**، ويكون مجانيًا فوق المبلغ المحدد هناك.
- **سعر لكل مدينة**: سعر كل مدينة، وسعر لبقية المدن. اتركه فارغًا لتوصّل فقط إلى المدن التي لها سعر.
- **حسب المسافة**: رسوم أساسية وسعر لكل كيلومتر من متجرك إلى مكان الطلب، حتى مسافة تختارها. ويحدد العملاء المكان على الخريطة.

ويمكنك أيضًا إضافة سعر لكل كيلوغرام فوق وزن أول مشمول، وحدٍّ أدنى للرسوم. اختر **احفظ أماكن التوصيل**. وتعرض السلة رسوم التوصيل بندًا بندًا.

## مع متجر مربوط

مع Shopify أو Wix أو ikas أو Ticimax أو IdeaSoft أو Salla أو Zid، يطلب التطبيق يوم التوصيل وموعده ومكانه، وتحتسب صفحة الدفع في منصتك أسعارها وشحنها الخاصة.

الدليل: [أيام التوصيل والهدايا والعروض الخاطفة](/docs/delivery-and-offers).`,
          tr: `Ürünleri Yallapp'ta olan her mağaza uygulamasının menüsünde, **Ürünler** ve **Siparişler**'in yanında bir **Teslimat ve fırsatlar** sayfası vardır. Çiçekçiler ve hediyelik eşya mağazaları için yapıldı, her mağazada çalışır: ne zaman ve nereye teslim ettiğiniz, ne kadar tuttuğu, hediyeler ve fırsatlar. Bir restoranın ya da kafenin siparişleri ise mutfağının saatlerini korur.

Giyim gibi bazı mağaza türleri önce **Başlamadan önce: mağazanız sizin** uyarısını gösterir: ürünlerinizden, açıklamalarından ve fiyatlarından, iade ve değişimlerinizden ve ülkenizin yasalarına uymaktan siz sorumlusunuz. Devam etmek için **Okudum ve kabul ediyorum**'u seçin.

![Uyarısıyla Teslimat ve fırsatlar](/community/starter/clothes-selling.jpg)

## Teslimat günleri ve saatleri

**Teslimat günleri ve saatleri** altında **Müşteriler teslimat gününü seçer**'i açın, ardından şunları belirleyin:

- **Aynı gün teslimat**, bugünün siparişleri için 14:00 gibi bir son saatle.
- **Ertesi gün teslimat**. İkisi de kapalıysa ilk gün yarından sonraki gündür.
- **İleri günler**: müşterilerin seçebileceği son gün, bugünden sayılarak en fazla 60.
- **Teslimat yapmadığınız günler**, örneğin cumalar. En az bir gün açık kalır.
- Son saatin ve günlerin sayıldığı saat dilimi.
- En fazla 8 teslimat saati; her biri başlangıç ve bitişiyle, kaç sipariş aldığı ve ek ücretiyle, ikisi de isteğe bağlı.

**Teslimat saatlerini kaydet**'i seçin. Uygulama yalnızca hâlâ seçilebilecek olanı gösterir: son saate kadar bugünü, dolu bir saati de dolu olarak. Yallapp, uygulama ne gönderirse göndersin, sipariş verildiğinde günü ve saati yeniden kontrol eder.

## Nereye teslim ediyorsunuz ve ne kadar tutuyor

**Nereye teslim ediyorsunuz ve ne kadar tutuyor** altında en fazla dört ülke seçin, sonra şehirlerinin tamamını ya da bir kısmını. Ardından kargo fiyatını seçin:

- **Her yere tek fiyat**: **Ürünler** sayfasındaki **Mağaza ayarları**'nda yer alan kargo ücreti; orada belirlenen tutarın üzerinde ücretsiz.
- **Şehre göre fiyat**: her şehrin fiyatı ve diğer şehirleriniz için bir fiyat. Yalnızca fiyatı olan şehirlere teslim etmek için onu boş bırakın.
- **Mesafeye göre**: bir taban ücret ve mağazanızdan siparişin gideceği yere kilometre başına bir fiyat, seçtiğiniz bir mesafeye kadar. Müşteriler yeri haritada işaretler.

Dahil olan ilk ağırlığın üzerinde kilogram başına bir fiyat ve en düşük ücret de ekleyebilirsiniz. **Teslimat yerlerini kaydet**'i seçin. Sepet teslimat ücretini satır satır gösterir.

## Bağlı bir mağazayla

Shopify, Wix, ikas, Ticimax, IdeaSoft, Salla veya Zid ile uygulama teslimat gününü, saatini ve yerini sorar; platformunuzun ödeme sayfası kendi fiyatlarını ve kargosunu alır.

Rehber: [Teslimat günleri, hediyeler ve flaş indirimler](/docs/delivery-and-offers).`,
        },
      },
      {
        key: "gift-checkout",
        title: { en: "The gift checkout, card messages and add-ons", ar: "إتمام طلب الهدايا ورسائل البطاقات والإضافات", tr: "Hediye ödemesi, kart mesajları ve ekler" },
        body: {
          en: `Under **Checkout** on **Delivery & offers**, choose how the app's checkout asks for the order:

- **Standard checkout**: the cart, the delivery day if you turn it on, and the payment.
- **Gift checkout**: for gifts and flowers. The customer gives their own name, phone and email, the recipient's name, phone and address, the delivery day and time (both required), and the card.

![The gift checkout chosen on Delivery & offers](/community/starter/flowers-selling.jpg)

In a Studio project, a look with the gift checkout, like Leqaa's, turns it on too, and the page says so.

## The card

Under **Gifts**, choose what customers can add, all of it optional for them:

- **A card message**, up to a length you set from 20 to 500 characters;
- up to 6 beginnings to tap, like "Happy birthday!", with their own versions in your app's other languages;
- the recipient's name and phone;
- sending it anonymously, so the card doesn't show the sender's name.

The gift checkout always offers the card, the recipient and sending anonymously.

**Manage card messages** opens **Card messages**: ready messages by occasion, in each of your app's languages. The first time, it fills with a starting set in English, Arabic and Turkish, two or three messages for each of 11 occasions, from birthdays to Eid and Ramadan. They're yours: edit, move, hide or delete them, and add your own, up to 30 occasions with up to 12 messages each. In the checkout, customers pick an occasion, tap a message to fill the card, and change it as they like.

## Gift add-ons

Chocolates, a card, a vase: a gift add-on is sold only with another product. It's never bought alone and never in the app's lists, search or a flash sale. On a product's page in **Products**, turn on **Sell only as an add-on (gift extra)**, then choose **Offer with**: every product, the products of some categories, or some products. The app offers add-ons as "Add a little more" on a product's page and in the cart, and removing the item removes its add-ons.

## On the order

On **Orders**, a gift order shows the delivery day and time, the zone and the fee, the sender with their phone and email, the recipient with their phone and address, and the card, marked as sent anonymously when asked. An add-on shows under the item it went with.

## Try it yourself

Before you open, place a gift order in your app as a customer would: pick a day, write a card, add an add-on and pay. Then check how it looks on **Orders**.

Guide: [Delivery days, gifts and flash sales](/docs/delivery-and-offers).`,
          ar: `تحت **إتمام الطلب** في صفحة **التوصيل والعروض**، اختر كيف تطلب صفحة الدفع في التطبيق بيانات الطلب:

- **إتمام طلب عادي**: السلة، ويوم التوصيل إن فعّلته، ثم الدفع.
- **إتمام طلب الهدايا**: للهدايا والزهور. يذكر العميل اسمه وهاتفه وبريده الإلكتروني، واسم المستلم وهاتفه وعنوانه، ويوم التوصيل وموعده (وكلاهما مطلوب)، والبطاقة.

![إتمام طلب الهدايا مختارًا في صفحة التوصيل والعروض](/community/starter/flowers-selling.jpg)

وفي مشروع Studio، يفعّل الشكلُ الذي يتضمن إتمام طلب الهدايا، مثل شكل Leqaa، هذا الخيارَ أيضًا، وتنبّهك الصفحة إلى ذلك.

## البطاقة

تحت **الهدايا**، اختر ما يمكن للعملاء إضافته، وكله اختياري لهم:

- **رسالة على الكارت**، حتى طول تحدده بين 20 و500 حرف؛
- حتى 6 بدايات جاهزة يُنقر عليها، مثل «عيد ميلاد سعيد!»، ولكل لغة أخرى في تطبيقك نسختها الخاصة؛
- اسم المستلم وهاتفه؛
- إرسالها دون اسم، فلا تُظهر البطاقة اسم المرسل.

ويعرض إتمام طلب الهدايا دائمًا البطاقة والمستلم وخيار الإرسال دون اسم.

ويفتح **إدارة رسايل الكروت** صفحة **رسايل الكروت**: رسائل جاهزة حسب المناسبة، بكل لغة من لغات تطبيقك. وفي المرة الأولى تمتلئ بمجموعة بداية بالإنجليزية والعربية والتركية، رسالتين أو ثلاثًا لكل مناسبة من 11 مناسبة، من أعياد الميلاد إلى العيد ورمضان. وهي ملكك: عدّلها أو رتّبها أو أخفها أو احذفها، وأضف رسائلك الخاصة، حتى 30 مناسبة لكلٍّ منها حتى 12 رسالة. وفي صفحة الدفع، يختار العملاء مناسبة، وينقرون على رسالة لتملأ البطاقة، ثم يغيّرونها كما يشاؤون.

## إضافات الهدايا

شوكولاتة أو بطاقة أو مزهرية: إضافة الهدية تُباع فقط مع منتج آخر. لا تُشترى وحدها أبدًا، ولا تظهر في قوائم التطبيق ولا في البحث ولا في عرض خاطف. في صفحة المنتج داخل **المنتجات**، فعّل **يتباع بس كإضافة (هدية زيادة)**، ثم اختر **يتعرض مع**: كل المنتجات، أو منتجات بعض التصنيفات، أو بعض المنتجات. ويعرض التطبيق الإضافات في صفحة المنتج وفي السلة، وحذف المنتج يحذف إضافاته.

## في الطلب

في **الطلبات**، يعرض طلب الهدية يوم التوصيل وموعده، والمنطقة والرسوم، والمرسل مع هاتفه وبريده، والمستلم مع هاتفه وعنوانه، والبطاقة، مع الإشارة إلى إرسالها دون اسم حين يُطلب ذلك. وتظهر الإضافة تحت المنتج الذي جاءت معه.

## جرّبه بنفسك

قبل الافتتاح، أرسل طلب هدية في تطبيقك كما يفعل العميل: اختر يومًا، واكتب بطاقة، وأضف إضافة، وادفع. ثم انظر كيف يظهر في **الطلبات**.

الدليل: [أيام التوصيل والهدايا والعروض الخاطفة](/docs/delivery-and-offers).`,
          tr: `**Teslimat ve fırsatlar** sayfasındaki **Ödeme** altında, uygulamanın ödeme adımının siparişi nasıl soracağını seçin:

- **Standart ödeme**: sepet, açarsanız teslimat günü ve ödeme.
- **Hediye ödemesi**: hediyeler ve çiçekler için. Müşteri kendi adını, telefonunu ve e-postasını, alıcının adını, telefonunu ve adresini, teslimat gününü ve saatini (ikisi de zorunlu) ve kartı verir.

![Teslimat ve fırsatlar'da seçili hediye ödemesi](/community/starter/flowers-selling.jpg)

Bir Studio projesinde, Leqaa'nınki gibi hediye ödemesi olan bir görünüm de bunu açar ve sayfa bunu söyler.

## Kart

**Hediyeler** altında müşterilerin neler ekleyebileceğini seçin; hepsi onlar için isteğe bağlıdır:

- **Kart mesajı**, 20 ile 500 karakter arasında belirlediğiniz uzunluğa kadar;
- "Doğum günün kutlu olsun!" gibi dokunulacak en fazla 6 başlangıç; uygulamanızın diğer dilleri için kendi sürümleriyle;
- alıcının adı ve telefonu;
- isimsiz gönderme; böylece kart gönderenin adını göstermez.

Hediye ödemesi her zaman kartı, alıcıyı ve isimsiz göndermeyi sunar.

**Kart mesajlarını yönet**, **Kart mesajları** sayfasını açar: uygulamanızın her dilinde vesileye göre hazır mesajlar. İlk açılışta İngilizce, Arapça ve Türkçe bir başlangıç setiyle dolar: doğum günlerinden bayram ve ramazana kadar 11 vesilenin her biri için iki ya da üç mesaj. Artık sizindir: düzenleyin, taşıyın, gizleyin ya da silin ve kendinizinkini ekleyin; her birinde en fazla 12 mesaj olan en fazla 30 vesile. Ödeme adımında müşteriler bir vesile seçer, kartı doldurmak için bir mesaja dokunur ve istedikleri gibi değiştirir.

## Hediye ekleri

Çikolata, bir kart, bir vazo: hediye eki yalnızca başka bir ürünle satılır. Asla tek başına alınmaz; uygulamanın listelerinde, aramada ya da bir flaş indirimde hiç yer almaz. **Ürünler**'de bir ürünün sayfasında **Yalnızca ek ürün olarak sat (hediye eki)**'ni açın, ardından **Şunlarla sun**'u seçin: her ürün, bazı kategorilerin ürünleri ya da bazı ürünler. Uygulama ekleri bir ürünün sayfasında ve sepette sunar; ürünü çıkarmak eklerini de çıkarır.

## Siparişte

**Siparişler**'de bir hediye siparişi teslimat gününü ve saatini, bölgeyi ve ücreti, telefonu ve e-postasıyla göndereni, telefonu ve adresiyle alıcıyı ve kartı gösterir; istenmişse isimsiz gönderildiğini belirtir. Bir ek, birlikte gittiği ürünün altında görünür.

## Kendiniz deneyin

Açmadan önce uygulamanızda bir müşteri gibi bir hediye siparişi verin: bir gün seçin, bir kart yazın, bir ek ekleyin ve ödeyin. Sonra **Siparişler**'de nasıl göründüğüne bakın.

Rehber: [Teslimat günleri, hediyeler ve flaş indirimler](/docs/delivery-and-offers).`,
        },
      },
      {
        key: "flash-sales-and-coupons",
        title: { en: "Flash sales, coupons and discount codes", ar: "العروض الخاطفة والقسائم وأكواد الخصم", tr: "Flaş indirimler, kuponlar ve indirim kodları" },
        body: {
          en: `## Flash sales

A flash sale is a lower price between two times, with a countdown in the app. Select **Add a flash sale** on **Delivery & offers** and fill in:

- a name shown in the app, like "Mother's Day roses", and its name in each of your app's other languages;
- the products, or **Or a whole category**;
- the discount: **A share off (%)**, from 1 to 90, or a sale price;
- when it starts and ends, in your time zone;
- **Units on sale**, for "only 12 left", or empty for as many as sell.

Each sale shows as **On now**, when it starts, ended, or **Sold out**, with how many have sold. You can edit it, turn it off and on, or delete it.

In the app, a product on sale shows the sale price with the price before it struck through, and the cards show the sale's countdown. A product's page has the sale's own box: the share off, the price, the countdown in hours, minutes and seconds, and the units left with a stock bar.

- With products in Yallapp, the checkout charges the flash price while units are left.
- On a connected platform, the app shows the sale but the platform's checkout charges its own price. Make the same discount on your platform as a code and write it in the sale's discount code field, so customers pay the sale price: Shopify's checkout opens with it, and on the other platforms customers enter it at checkout.

## Coupons

With products in Yallapp, your codes are under **Coupons** on the **Products** page. Turn on **Show in the app** to show a code on Studio's coupon element, with a button to copy it. A code shows while it's on, has started, hasn't ended and isn't used up.

![The Products page and its Coupons tab](/community/starter/flowers-catalog.jpg)

With a connected platform, your platform applies its own codes and the app passes on the code the customer types. Under **Discount codes** on **Delivery & offers**, add the codes to show in the app, with the same terms as on your platform.

## A good order of work

1. Connect a card gateway, or turn on a bank transfer or your own method, and make a small test order.
2. Set your delivery days, times and areas.
3. Choose the checkout and look over your card messages.
4. Plan your first flash sale and the codes you'll show.

Each step shows in your app as soon as you save it, so check the app after each one.

Guide: [Delivery days, gifts and flash sales](/docs/delivery-and-offers).`,
          ar: `## العروض الخاطفة

العرض الخاطف سعر أقل بين وقتين، مع عدّاد تنازلي في التطبيق. اختر **ضيف عرض فلاش** في صفحة **التوصيل والعروض** واملأ:

- اسمًا يظهر في التطبيق، مثل «ورود عيد الأم»، واسمه في كل لغة أخرى من لغات تطبيقك؛
- المنتجات، أو **أو قسم كامل**؛
- الخصم: **نسبة خصم (%)** من 1 إلى 90، أو سعر العرض؛
- متى يبدأ وينتهي، بمنطقتك الزمنية؛
- **القطع اللي في العرض**، لعبارة مثل «بقيت 12 قطعة فقط»، أو اتركها فارغة لكمية غير محدودة.

يظهر كل عرض بحالته: **شغّال دلوقتي**، أو موعد بدئه، أو منتهٍ، أو **خلصت الكمية**، مع عدد ما بيع منه. ويمكنك تعديله أو إيقافه وتشغيله أو حذفه.

وفي التطبيق، يعرض المنتج المخفّض سعر العرض مع السعر السابق مشطوبًا، وتعرض البطاقات العدّاد التنازلي للعرض. ولصفحة المنتج صندوق العرض الخاص: نسبة الخصم، والسعر، والعدّاد بالساعات والدقائق والثواني، والقطع المتبقية مع شريط المخزون.

- مع المنتجات في Yallapp، تحتسب صفحة الدفع سعر العرض ما دامت هناك قطع متبقية.
- مع منصة مربوطة، يعرض التطبيق العرض لكن صفحة الدفع في المنصة تحتسب سعرها الخاص. فأنشئ الخصم نفسه في منصتك ككود، واكتبه في حقل كود الخصم الخاص بالعرض، فيدفع العملاء سعر العرض: تفتح صفحة الدفع في Shopify والكود عليها، ويكتبه العميل عند الدفع على المنصات الأخرى.

## القسائم

مع المنتجات في Yallapp، تجد أكوادك تحت **القسائم** في صفحة **المنتجات**. فعّل **اعرضه في التطبيق** لإظهار الكود في عنصر القسيمة في Studio، مع زر لنسخه. ويظهر الكود ما دام مفعّلًا، وقد بدأ، ولم ينتهِ، ولم تُستنفد مرات استخدامه.

![صفحة المنتجات وتبويب القسائم](/community/starter/flowers-catalog.jpg)

ومع منصة مربوطة، تطبّق منصتك أكوادها الخاصة، ويمرّر التطبيق الكود الذي يكتبه العميل. وتحت **أكواد الخصم** في صفحة **التوصيل والعروض**، أضف الأكواد التي تريد إظهارها في التطبيق، بالشروط نفسها التي في منصتك.

## ترتيب جيد للعمل

1. اربط بوابة دفع بالبطاقة، أو فعّل التحويل البنكي أو طريقتك الخاصة، وأرسل طلبًا تجريبيًا صغيرًا.
2. اضبط أيام التوصيل ومواعيده وأماكنه.
3. اختر طريقة إتمام الطلب وراجع رسائل البطاقات.
4. خطّط لأول عرض خاطف وللأكواد التي ستعرضها.

تظهر كل خطوة في تطبيقك بمجرد حفظها، فافحص التطبيق بعد كل واحدة.

الدليل: [أيام التوصيل والهدايا والعروض الخاطفة](/docs/delivery-and-offers).`,
          tr: `## Flaş indirimler

Flaş indirim, iki zaman arasında daha düşük bir fiyattır ve uygulamada bir geri sayımla gösterilir. **Teslimat ve fırsatlar**'da **Flaş indirim ekle**'yi seçin ve şunları doldurun:

- uygulamada gösterilen, "Anneler Günü gülleri" gibi bir ad ve uygulamanızın diğer dillerindeki adı;
- ürünler ya da **Ya da tüm bir kategori**;
- indirim: 1 ile 90 arasında **Yüzde indirim (%)** ya da bir indirimli fiyat;
- saat diliminize göre ne zaman başlayıp bittiği;
- "son 12 adet" için **İndirimdeki adet** ya da satıldığı kadar için boş.

Her indirim, kaç adet satıldığıyla birlikte **Şu an açık**, başlama tarihi, bitti ya da **Tükendi** olarak görünür. Düzenleyebilir, kapatıp açabilir ya da silebilirsiniz.

Uygulamada indirimdeki bir ürün, önceki fiyatı üstü çizili olarak indirimli fiyatı gösterir; kartlar indirimin geri sayımını gösterir. Ürün sayfasında indirimin kendi kutusu vardır: indirim oranı, fiyat, saat, dakika ve saniye olarak geri sayım ve stok çubuğuyla kalan adet.

- Ürünler Yallapp'tayken ödeme adımı, adet kaldıkça flaş fiyatı alır.
- Bağlı bir platformda uygulama indirimi gösterir ama platformun ödeme sayfası kendi fiyatını alır. Aynı indirimi platformunuzda bir kod olarak oluşturun ve indirimin indirim kodu alanına yazın; müşteriler böylece indirimli fiyatı öder: Shopify'ın ödeme sayfası kodla açılır, diğer platformlarda müşteri kodu ödemede girer.

## Kuponlar

Ürünler Yallapp'tayken kodlarınız **Ürünler** sayfasındaki **Kuponlar** altındadır. Bir kodu, kopyalama düğmesiyle Studio'nun kupon öğesinde göstermek için **Uygulamada göster**'i açın. Bir kod; açık, başlamış, bitmemiş ve kullanımı tükenmemiş olduğu sürece görünür.

![Ürünler sayfası ve Kuponlar sekmesi](/community/starter/flowers-catalog.jpg)

Bağlı bir platformda platformunuz kendi kodlarını uygular ve uygulama müşterinin yazdığı kodu iletir. **Teslimat ve fırsatlar**'daki **İndirim kodları** altında, uygulamada gösterilecek kodları platformunuzdaki koşullarla ekleyin.

## İyi bir çalışma sırası

1. Bir kart ödeme sağlayıcısı bağlayın ya da banka havalesini veya kendi yönteminizi açın ve küçük bir test siparişi verin.
2. Teslimat günlerinizi, saatlerinizi ve bölgelerinizi belirleyin.
3. Ödeme adımını seçin ve kart mesajlarınızı gözden geçirin.
4. İlk flaş indiriminizi ve göstereceğiniz kodları planlayın.

Her adım kaydettiğiniz anda uygulamanızda görünür; bu yüzden her birinden sonra uygulamaya bakın.

Rehber: [Teslimat günleri, hediyeler ve flaş indirimler](/docs/delivery-and-offers).`,
        },
      },
    ],
    quiz: [
      {
        prompt: { en: "Where does the money from your customers' card payments go?", ar: "إلى أين تذهب أموال مدفوعات عملائك بالبطاقة؟", tr: "Müşterilerinizin kartla ödemelerinin parası nereye gider?" },
        options: [
          { en: "Into Yallapp's account first", ar: "إلى حساب Yallapp أولًا", tr: "Önce Yallapp'ın hesabına" },
          { en: "Straight into your own payment account", ar: "مباشرة إلى حساب الدفع الخاص بك", tr: "Doğrudan kendi ödeme hesabınıza" },
          { en: "To the app stores", ar: "إلى متاجر التطبيقات", tr: "Uygulama mağazalarına" },
        ],
        answer: 1,
      },
      {
        prompt: { en: "What does Test connection do?", ar: "ماذا يفعل «جرّب الاتصال»؟", tr: "Bağlantıyı test et ne yapar?" },
        options: [
          { en: "It charges a small test payment", ar: "يخصم دفعة تجريبية صغيرة", tr: "Küçük bir test ödemesi alır" },
          { en: "It checks your keys, mode, currency and webhook without charging anything", ar: "يفحص مفاتيحك والوضع والعملة والـ Webhook دون خصم أي مبلغ", tr: "Hiç ücret almadan anahtarlarınızı, modu, para birimini ve webhook'u kontrol eder" },
          { en: "It publishes your app", ar: "ينشر تطبيقك", tr: "Uygulamanızı yayınlar" },
        ],
        answer: 1,
      },
      {
        prompt: {
          en: "An order paid by bank transfer waits under Waiting for payment. What do you do when the money arrives?",
          ar: "طلب يُدفع بالتحويل البنكي ينتظر تحت «بانتظار الدفع». ماذا تفعل حين يصل المبلغ؟",
          tr: "Banka havalesiyle ödenecek bir sipariş Ödeme bekleniyor altında bekliyor. Para geldiğinde ne yaparsınız?",
        },
        options: [
          { en: "Select Mark as paid", ar: "أختار «تحديد كمدفوع»", tr: "Ödendi olarak işaretle'yi seçerim" },
          { en: "Nothing: Yallapp checks the bank", ar: "لا شيء: Yallapp يتحقق من البنك", tr: "Hiçbir şey: Yallapp bankayı kontrol eder" },
          { en: "Refund it", ar: "أسترد مبلغه", tr: "İade ederim" },
        ],
        answer: 0,
      },
      {
        prompt: { en: "What does the gift checkout always ask for?", ar: "ماذا يطلب إتمام طلب الهدايا دائمًا؟", tr: "Hediye ödemesi her zaman neyi sorar?" },
        options: [
          { en: "Only the payment", ar: "الدفع فقط", tr: "Yalnızca ödemeyi" },
          { en: "The recipient's details, the delivery day and time, and the card", ar: "بيانات المستلم، ويوم التوصيل وموعده، والبطاقة", tr: "Alıcının bilgilerini, teslimat gününü ve saatini ve kartı" },
          { en: "A discount code", ar: "كود خصم", tr: "Bir indirim kodu" },
        ],
        answer: 1,
      },
      {
        prompt: { en: "What share off can a flash sale take?", ar: "ما نسبة الخصم التي يمكن أن يأخذها العرض الخاطف؟", tr: "Bir flaş indirim ne kadar yüzde indirim yapabilir?" },
        options: [
          { en: "From 1 to 90 percent", ar: "من 1 إلى 90 بالمئة", tr: "Yüzde 1 ile 90 arası" },
          { en: "Up to 100 percent", ar: "حتى 100 بالمئة", tr: "Yüzde 100'e kadar" },
          { en: "Only 50 percent", ar: "50 بالمئة فقط", tr: "Yalnızca yüzde 50" },
        ],
        answer: 0,
      },
    ],
  },

  // ---------------------------------------------------------------------------
  {
    key: "multi-vendor-couriers",
    level: "advanced",
    cover: "/community/starter/multi-vendor-market-joining.jpg",
    title: { en: "Run a multi-vendor app and its couriers", ar: "أدِر تطبيقًا متعدد المتاجر ومناديبه", tr: "Çok satıcılı bir uygulamayı ve kuryelerini yönetin" },
    summary: {
      en: "One delivery app for many restaurants, supermarkets and shops under your name: the joining form and approving places, each place's panel, commission and statements, offers and who pays for them, complaints, and your couriers, with where the Yallapp Courier app fits.",
      ar: "تطبيق توصيل واحد لمطاعم وسوبرماركت ومتاجر كثيرة باسمك: نموذج الانضمام والموافقة على الأماكن، ولوحة كل مكان، والعمولة وكشوف الحساب، والعروض ومن يتحمّلها، والشكاوى، ومناديبك، وأين يأتي دور تطبيق Yallapp Courier.",
      tr: "Adınızla birçok restoran, süpermarket ve dükkân için tek bir teslimat uygulaması: katılım formu ve işletmeleri onaylama, her işletmenin paneli, komisyon ve hesap dökümleri, kampanyalar ve bunları kimin karşıladığı, şikâyetler ve kuryeleriniz; Yallapp Courier uygulamasının yeriyle birlikte.",
    },
    lessons: [
      {
        key: "joining-and-approving-places",
        title: { en: "Places join by your form, and you approve them", ar: "تنضم الأماكن بنموذجك، وأنت توافق عليها", tr: "İşletmeler formunuzla katılır, siz onaylarsınız" },
        body: {
          en: `A multi-vendor app is a Yallapp Studio project: one delivery app under your name, where customers order from many places and each place takes its own orders. Its pages are together in the menu of the project's dashboard.

A switch in the project's settings turns it on (off, the project is a food delivery app from your restaurants, and turning it on or off changes nothing you added). There you also set the country and currency, taxes, the ways to pay, pick-up, orders for later, the club and the wallet.

## The joining form

On **Joining**, under **Joining forms**, make a form with **New form**: its words, the kinds of places it's for, and your questions, such as the logo, the place on the map, the hours or documents. The place's name, email and kind are always asked. Then share **The form's link** with the places you want. A new link stops the old one from working, and the form lives on Yallapp's website only.

![The Joining page](/community/starter/multi-vendor-market-joining.jpg)

## Deciding on applications

Applications arrive under **Applications**, in **Waiting for an answer** and **Answered**. Read each one, then choose:

- **Accept**: makes the place from the answers, hidden until it's ready, and invites its owner to the places' panel by email;
- **Ask for more**: the place sends what you still need;
- **Turn down**, with a reason.

The place is emailed each time.

## Adding a place yourself

On **Vendors**, **Add a vendor** adds a place with its details, hours, delivery and staff. For each place you set its commission, a percentage (**Your share of each order (%)**) or a fixed amount per order, and its tax rate. You agree the commission with the place; Yallapp takes nothing from it.

## Where each place delivers

Every place has a delivery area: a distance from its address, or some of the areas you name in the project's settings. A customer outside it sees "Outside delivery area" instead of a time and a fee, and pick-up stays open.

## Before you invite places

- Decide what you'll ask in the form, and keep it short.
- Agree each place's commission before you accept it.
- Look at a new place in the app before you show it to customers.

Guide: [Multi-vendor apps](/docs/multi-vendor).`,
          ar: `التطبيق متعدد المتاجر مشروع في Yallapp Studio: تطبيق توصيل واحد باسمك، يطلب فيه العملاء من أماكن كثيرة ويستقبل كل مكان طلباته بنفسه. وتجد صفحاته معًا في قائمة لوحة تحكم المشروع.

ويفعّل هذا النوعَ خيارٌ في إعدادات المشروع (وعند إيقافه يكون المشروع تطبيق توصيل طعام من مطاعمك، والتفعيل أو الإيقاف لا يغيّر شيئًا مما أضفته). وهناك أيضًا تضبط الدولة والعملة، والضرائب، وطرق الدفع، والاستلام من المكان، والطلبات المجدولة، والنادي، والمحفظة.

## نموذج الانضمام

في **الانضمام**، تحت **نماذج الانضمام**، أنشئ نموذجًا عبر **نموذج جديد**: نصّه، وأنواع الأماكن التي يخاطبها، وأسئلتك، مثل الشعار، أو الموقع على الخريطة، أو المواعيد، أو المستندات. ويُسأل دائمًا عن اسم المكان وبريده الإلكتروني ونوعه. ثم شارك **رابط النموذج** مع الأماكن التي تريدها. والرابط الجديد يوقف عمل الرابط القديم، والنموذج موجود على موقع Yallapp فقط.

![صفحة الانضمام](/community/starter/multi-vendor-market-joining.jpg)

## البتّ في الطلبات

تصل الطلبات تحت **الطلبات**، في **بانتظار الرد** و**تم الرد عليها**. اقرأ كل طلب، ثم اختر:

- **قبول**: يُنشئ المكان من الإجابات، مخفيًّا حتى يجهز، ويدعو مالكه إلى لوحة الأماكن بالبريد الإلكتروني؛
- **طلب المزيد**: يرسل المكان ما زلت تحتاجه؛
- **رفض**، مع ذكر السبب.

ويُرسَل إلى المكان بريد إلكتروني في كل مرة.

## إضافة مكان بنفسك

في **التجار**، يضيف **إضافة بائع** مكانًا ببياناته ومواعيده وتوصيله وموظفيه. ولكل مكان تحدد عمولته، نسبةً (**نصيبك من كل طلب (%)**) أو مبلغًا ثابتًا عن كل طلب، ونسبة ضريبته. وتتفق على العمولة مع المكان، ولا يأخذ Yallapp منها شيئًا.

## أين يوصّل كل مكان

لكل مكان منطقة توصيل: مسافة من عنوانه، أو بعض المناطق التي تسمّيها في إعدادات المشروع. والعميل الذي يقع خارجها يرى أنه خارج منطقة التوصيل بدلًا من الوقت والرسوم، ويبقى الاستلام من المكان متاحًا.

## قبل أن تدعو الأماكن

- حدّد ما ستسأل عنه في النموذج، واجعله قصيرًا.
- اتفق على عمولة كل مكان قبل قبوله.
- تفقّد المكان الجديد في التطبيق قبل أن تُظهره للعملاء.

الدليل: [التطبيقات متعددة المتاجر](/docs/multi-vendor).`,
          tr: `Çok satıcılı bir uygulama bir Yallapp Studio projesidir: müşterilerin birçok işletmeden sipariş verdiği ve her işletmenin kendi siparişlerini aldığı, adınızla tek bir teslimat uygulaması. Sayfaları, projenin panelindeki menüde bir aradadır.

Bunu projenin ayarlarındaki bir seçenek açar (kapalıyken proje restoranlarınızdan bir yemek teslimatı uygulamasıdır ve açıp kapatmak eklediğiniz hiçbir şeyi değiştirmez). Orada ülkeyi ve para birimini, vergileri, ödeme yollarını, gel-al'ı, ileri tarihli siparişleri, kulübü ve cüzdanı da belirlersiniz.

## Katılım formu

**Katılım**'da, **Katılım formları** altında **Yeni form** ile bir form oluşturun: metni, hangi tür işletmeler için olduğu ve logo, haritadaki yer, çalışma saatleri ya da belgeler gibi sorularınız. İşletmenin adı, e-postası ve türü her zaman sorulur. Ardından **Formun bağlantısı**'nı istediğiniz işletmelerle paylaşın. Yeni bir bağlantı eskisini geçersiz kılar ve form yalnızca Yallapp'ın web sitesinde bulunur.

![Katılım sayfası](/community/starter/multi-vendor-market-joining.jpg)

## Başvurulara karar verme

Başvurular **Başvurular** altında, **Yanıt bekleyenler** ve **Yanıtlananlar** içinde gelir. Her birini okuyun, sonra seçin:

- **Kabul et**: işletmeyi yanıtlardan oluşturur, hazır olana kadar gizler ve sahibini e-postayla işletmelerin paneline davet eder;
- **Daha fazla iste**: işletme hâlâ ihtiyacınız olanı gönderir;
- **Reddet**, bir nedenle.

İşletmeye her seferinde e-posta gider.

## Bir işletmeyi kendiniz ekleme

**Satıcılar**'da **Satıcı ekle**, bir işletmeyi bilgileri, saatleri, teslimatı ve personeliyle ekler. Her işletme için komisyonunu, bir yüzde (**Her siparişten payınız (%)**) ya da sipariş başına sabit bir tutar olarak ve vergi oranını belirlersiniz. Komisyonu işletmeyle siz kararlaştırırsınız; Yallapp ondan hiçbir şey almaz.

## Her işletme nereye teslim eder

Her işletmenin bir teslimat bölgesi vardır: adresinden bir mesafe ya da projenin ayarlarında adlandırdığınız bölgelerden bazıları. Bunun dışındaki bir müşteri, süre ve ücret yerine teslimat bölgesinin dışında olduğunu görür; gel-al açık kalır.

## İşletmeleri davet etmeden önce

- Formda ne soracağınıza karar verin ve kısa tutun.
- Kabul etmeden önce her işletmenin komisyonunu kararlaştırın.
- Yeni bir işletmeyi müşterilere göstermeden önce uygulamada inceleyin.

Rehber: [Çok satıcılı uygulamalar](/docs/multi-vendor).`,
        },
      },
      {
        key: "each-places-panel",
        title: { en: "Each place's panel", ar: "لوحة كل مكان", tr: "Her işletmenin paneli" },
        body: {
          en: `Every place works in its own panel on the web, apart from your dashboard. Its staff sign in with a code sent to their email. There they:

- take new orders, which arrive with a sound: accept with a time, turn down, prepare and mark ready;
- set the place busy for a while, or pause orders;
- keep the menu or catalog and the stock up to date, and add each product's photo;
- import a catalog from Excel, CSV, TSV, JSON or a Google Sheets export, up to 5 MB a file;
- pick supermarket orders line by line: picked with its weight, replaced with another product the customer allowed, or missing;
- make their own coupons, paid by the place, if you allow it;
- read their statements and the complaints you share with them.

## Roles and privacy

Each staff member has a role: the owner and managers see everything, and order takers and pickers see only what they need. Places never see customers' phone numbers or emails: every contact goes through you.

## Running late, hours and days off

A busy place can run late without closing: it adds 10 to 60 minutes, with a reason customers see, like high demand, few couriers, the weather or its own words, and the delay ends by itself. Its owners and managers also set its weekly hours, days off and preparation time. You see "Changed by the place" on the place's page, with Undo or Keep, and you can still edit everything.

## Photos

By default, a product without a photo isn't shown to customers. Places add photos one by one, as a ZIP of pictures named after each product's SKU or barcode, or as picture links in their import. You can turn this off in the project's settings.

## Following the orders

The orders page shows every order from every place as it moves, with today's orders, today's sales, the orders on their way now and the open complaints. The places move the orders; you follow them here, and the couriers on **Live map**.

![Orders from every place](/community/starter/multi-vendor-market-orders.jpg)

## Helping a new place start

- Send its owner the panel's address and ask them to sign in once.
- Check together that its menu or catalog has photos and prices.
- Ask it to accept and prepare a test order before it opens.

Guide: [Multi-vendor apps](/docs/multi-vendor).`,
          ar: `يعمل كل مكان في لوحته الخاصة على الويب، منفصلةً عن لوحة تحكمك. ويدخلها موظفوه برمز يصلهم على بريدهم الإلكتروني. وفيها:

- يستقبلون الطلبات الجديدة بصوت تنبيه: يقبلونها مع وقت محدد، أو يرفضونها، ثم يجهّزونها ويعلنون جاهزيتها؛
- يجعلون المكان مشغولًا لفترة، أو يوقفون الطلبات؛
- يحدّثون القائمة أو الكتالوج والمخزون، ويضيفون صورة كل منتج؛
- يستوردون الكتالوج من Excel أو CSV أو TSV أو JSON أو ملف مصدَّر من Google Sheets، حتى 5 ميجابايت للملف؛
- يجهّزون طلبات السوبرماركت سطرًا سطرًا: جُهّز بوزنه، أو استُبدل بمنتج آخر سمح به العميل، أو غير متوفر؛
- ينشئون قسائمهم الخاصة على حساب المكان، إن سمحت بذلك؛
- يقرؤون كشوف حسابهم والشكاوى التي تشاركها معهم.

## الأدوار والخصوصية

لكل موظف دور: المالك والمديرون يرون كل شيء، ومستقبلو الطلبات ومجهّزوها يرون ما يحتاجونه فقط. ولا ترى الأماكن أرقام هواتف العملاء ولا بريدهم الإلكتروني أبدًا: فكل تواصل يمرّ عبرك.

## التأخير والمواعيد وأيام الإغلاق

يمكن للمكان المزدحم أن يتأخر دون أن يُغلق: يضيف من 10 إلى 60 دقيقة، مع سبب يراه العملاء، مثل كثرة الطلبات، أو قلة المناديب، أو الطقس، أو عبارة من عنده، وينتهي التأخير من تلقاء نفسه. ويضبط مالكوه ومديروه أيضًا مواعيده الأسبوعية وأيام إغلاقه ووقت التحضير. وترى أنت في صفحة المكان أن المكان غيّر ذلك، مع خيار التراجع أو الإبقاء، ويظل بإمكانك تعديل كل شيء.

## الصور

افتراضيًا، لا يُعرض على العملاء المنتج الذي ليست له صورة. وتضيف الأماكن الصور واحدة تلو الأخرى، أو كملف ZIP لصور مسمّاة برمز SKU أو الباركود لكل منتج، أو كروابط صور في ملف الاستيراد. ويمكنك إيقاف هذا في إعدادات المشروع.

## متابعة الطلبات

تعرض صفحة الطلبات كل طلب من كل مكان أثناء تقدّمه، مع طلبات اليوم، ومبيعات اليوم، والطلبات التي في الطريق الآن، والشكاوى المفتوحة. والأماكن هي التي تحرّك الطلبات؛ وأنت تتابعها هنا، وتتابع المناديب على **الخريطة المباشرة**.

![طلبات كل الأماكن](/community/starter/multi-vendor-market-orders.jpg)

## مساعدة مكان جديد على البدء

- أرسل إلى مالكه عنوان اللوحة واطلب منه تسجيل الدخول مرة.
- تحقّقا معًا من أن لقائمته أو كتالوجه صورًا وأسعارًا.
- اطلب منه قبول طلب تجريبي وتجهيزه قبل الافتتاح.

الدليل: [التطبيقات متعددة المتاجر](/docs/multi-vendor).`,
          tr: `Her işletme, panelinizden ayrı olarak web'deki kendi panelinde çalışır. Personeli e-postalarına gelen bir kodla giriş yapar. Orada:

- sesli bir uyarıyla gelen yeni siparişleri alırlar: bir süreyle kabul eder, reddeder, hazırlar ve hazır olarak işaretlerler;
- işletmeyi bir süreliğine meşgul yapar ya da siparişleri durdururlar;
- menüyü ya da kataloğu ve stoğu güncel tutar, her ürünün fotoğrafını eklerler;
- dosya başına en fazla 5 MB olmak üzere Excel, CSV, TSV, JSON ya da bir Google Sheets dışa aktarımından katalog içe aktarırlar;
- süpermarket siparişlerini satır satır toplarlar: ağırlığıyla toplandı, müşterinin izin verdiği başka bir ürünle değiştirildi ya da yok;
- izin verirseniz işletmenin ödediği kendi kuponlarını oluştururlar;
- hesap dökümlerini ve onlarla paylaştığınız şikâyetleri okurlar.

## Roller ve gizlilik

Her personelin bir rolü vardır: sahip ve yöneticiler her şeyi görür, sipariş alanlar ve toplayıcılar yalnızca ihtiyaç duyduklarını görür. İşletmeler müşterilerin telefon numaralarını ya da e-postalarını asla görmez: her iletişim sizin üzerinizden geçer.

## Gecikme, saatler ve kapalı günler

Yoğun bir işletme kapanmadan gecikebilir: müşterilerin gördüğü bir nedenle (yoğunluk, az kurye, hava durumu ya da kendi sözleri) 10 ile 60 dakika ekler ve gecikme kendiliğinden biter. Sahipleri ve yöneticileri haftalık saatlerini, kapalı günlerini ve hazırlık süresini de belirler. Siz işletmenin sayfasında bunları işletmenin değiştirdiğini, geri alma ya da koruma seçenekleriyle görürsünüz ve yine her şeyi düzenleyebilirsiniz.

## Fotoğraflar

Varsayılan olarak fotoğrafı olmayan bir ürün müşterilere gösterilmez. İşletmeler fotoğrafları tek tek, her ürünün SKU'su ya da barkoduyla adlandırılmış resimlerden oluşan bir ZIP olarak ya da içe aktarmalarındaki resim bağlantılarıyla ekler. Bunu projenin ayarlarından kapatabilirsiniz.

## Siparişleri izleme

Siparişler sayfası, bugünün siparişleri, bugünün satışları, şu an yolda olan siparişler ve açık şikâyetlerle birlikte her işletmenin her siparişini ilerledikçe gösterir. Siparişleri işletmeler ilerletir; siz onları burada, kuryeleri de **Canlı harita**'da izlersiniz.

![Bütün işletmelerin siparişleri](/community/starter/multi-vendor-market-orders.jpg)

## Yeni bir işletmenin başlamasına yardım

- Sahibine panelin adresini gönderin ve bir kez giriş yapmasını isteyin.
- Menüsünde ya da kataloğunda fotoğraf ve fiyat olduğunu birlikte kontrol edin.
- Açılmadan önce bir test siparişini kabul edip hazırlamasını isteyin.

Rehber: [Çok satıcılı uygulamalar](/docs/multi-vendor).`,
        },
      },
      {
        key: "commission-and-statements",
        title: { en: "Payments, commission and statements", ar: "الدفع والعمولة وكشوف الحساب", tr: "Ödemeler, komisyon ve hesap dökümleri" },
        body: {
          en: `## How customers pay

Customers pay in cash to the courier, by card on your payment provider's page (iyzico, Kashier, Fawaterk, Stripe or PayPal), or with Apple Pay or Google Pay when your provider offers them there. A customer who picks the order up pays cash at pickup. Connect your provider on **Payments**. The money goes into your own payment account: Yallapp never takes it.

## You settle with each place

How you and each place settle, cash included, is between you and the place, outside Yallapp. Yallapp works out the numbers for both sides. Each order keeps its lines: each item before and after its discount, the coupon and who pays it, the delivery fee, the place's commission as a percentage or a fixed amount, and the tax, included or added.

## The Statements page

**Statements** shows each place's month from the same numbers the place sees on its panel: what it sold, your commission and the couriers' charges, the cash it kept, and who owes whom. Choose the **Month** and select **Show**. At the top are the orders, the sales, **Your commission and charges**, **You earn** and **Net**. Under **Places**, each place has its own line.

![The Statements page](/community/starter/multi-vendor-market-statements.jpg)

**Net** is what you owe the place (positive) or what it owes you (negative), after refunds. A place that kept cash from its customers owes you your share of it; a place paid online is owed its share by you.

## What a statement covers

For each place and period:

- sales before and after discounts;
- who paid each discount, you or the place;
- the place's commission and tax;
- delivery;
- refunds and compensation;
- what is owed each way, with cash and online payments apart.

Export statements as Excel, CSV or PDF to send to each place.

## Before you open

- Set the country, the currency and the tax rate in the project's settings.
- Agree each place's commission and enter it on the place.
- Make a small test order with each way of paying.
- Read the first month's statement with each place, so you both trust the numbers.

Guides: [Multi-vendor apps](/docs/multi-vendor) and [Card payments](/docs/card-payments).`,
          ar: `## كيف يدفع العملاء

يدفع العملاء نقدًا للمندوب، أو بالبطاقة على صفحة مزوّد الدفع لديك (iyzico أو Kashier أو Fawaterk أو Stripe أو PayPal)، أو بـ Apple Pay أو Google Pay حين يتيحهما مزوّدك هناك. والعميل الذي يستلم طلبه بنفسه يدفع نقدًا عند الاستلام. اربط مزوّدك في **المدفوعات**. وتذهب الأموال إلى حساب الدفع الخاص بك، ولا يأخذها Yallapp أبدًا.

## أنت من يسوّي الحساب مع كل مكان

طريقة التسوية بينك وبين كل مكان، بما فيها النقد، أمر بينك وبين المكان، خارج Yallapp. ويحسب Yallapp الأرقام للطرفين. ويحتفظ كل طلب ببنوده: كل صنف قبل خصمه وبعده، والقسيمة ومن يتحمّلها، ورسوم التوصيل، وعمولة المكان نسبةً أو مبلغًا ثابتًا، والضريبة، مشمولة أو مضافة.

## صفحة كشوف الحساب

تعرض **كشوف الحساب** شهر كل مكان من الأرقام نفسها التي يراها المكان في لوحته: ما باعه، وعمولتك ورسوم المناديب، والنقد الذي احتفظ به، ومن يدين لمن. اختر **الشهر** ثم **عرض**. وفي الأعلى: الطلبات، والمبيعات، و**عمولتك ورسومك**، و**ربحك**، و**الصافي**. وتحت **الأماكن**، لكل مكان سطره الخاص.

![صفحة كشوف الحساب](/community/starter/multi-vendor-market-statements.jpg)

و**الصافي** هو ما تدين به للمكان (موجب) أو ما يدين به لك (سالب)، بعد المبالغ المستردة. فالمكان الذي احتفظ بنقد من عملائه يدين لك بنصيبك منه، والمكان الذي دُفع له عبر الإنترنت تدين أنت له بنصيبه.

## ما يشمله الكشف

لكل مكان ولكل فترة:

- المبيعات قبل الخصومات وبعدها؛
- من دفع كل خصم، أنت أو المكان؛
- عمولة المكان وضريبته؛
- التوصيل؛
- المبالغ المستردة والتعويضات؛
- ما يدين به كل طرف للآخر، مع فصل النقد عن المدفوعات عبر الإنترنت.

صدّر الكشوف بصيغة Excel أو CSV أو PDF لترسلها إلى كل مكان.

## قبل الافتتاح

- اضبط الدولة والعملة ونسبة الضريبة في إعدادات المشروع.
- اتفق على عمولة كل مكان وأدخلها فيه.
- أرسل طلبًا تجريبيًا صغيرًا بكل طريقة دفع.
- راجع كشف الشهر الأول مع كل مكان، لتثقا كلاكما بالأرقام.

الأدلة: [التطبيقات متعددة المتاجر](/docs/multi-vendor) و[الدفع بالبطاقة](/docs/card-payments).`,
          tr: `## Müşteriler nasıl öder

Müşteriler kuryeye nakit, ödeme sağlayıcınızın sayfasında kartla (iyzico, Kashier, Fawaterk, Stripe veya PayPal) ya da sağlayıcınız orada sunuyorsa Apple Pay veya Google Pay ile öder. Siparişi kendisi teslim alan müşteri teslim alırken nakit öder. Sağlayıcınızı **Ödemeler**'de bağlayın. Para kendi ödeme hesabınıza gider: Yallapp onu asla almaz.

## Her işletmeyle siz hesaplaşırsınız

Nakit dahil, her işletmeyle nasıl hesaplaşacağınız Yallapp'ın dışında sizinle işletme arasındadır. Yallapp her iki taraf için rakamları hesaplar. Her sipariş satırlarını saklar: her ürünün indirimden önceki ve sonraki fiyatı, kupon ve onu kimin ödediği, teslimat ücreti, yüzde ya da sabit tutar olarak işletmenin komisyonu ve dahil ya da eklenmiş vergi.

## Hesap dökümleri sayfası

**Hesap dökümleri**, her işletmenin ayını, işletmenin kendi panelinde gördüğü rakamlarla gösterir: ne sattığı, komisyonunuz ve kuryelerin ücretleri, elinde tuttuğu nakit ve kimin kime borçlu olduğu. **Ay**'ı seçin ve **Göster**'i seçin. Üstte siparişler, satışlar, **Komisyonunuz ve ücretleriniz**, **Kazancınız** ve **Net** yer alır. **İşletmeler** altında her işletmenin kendi satırı vardır.

![Hesap dökümleri sayfası](/community/starter/multi-vendor-market-statements.jpg)

**Net**, iadelerden sonra sizin işletmeye borcunuz (pozitif) ya da onun size borcudur (negatif). Müşterilerinden nakit almış bir işletme bunun sizin payınızı size borçludur; online ödeme almış bir işletmeye ise siz onun payını borçlusunuz.

## Bir döküm neleri kapsar

Her işletme ve dönem için:

- indirimlerden önce ve sonra satışlar;
- her indirimi kimin ödediği, siz ya da işletme;
- işletmenin komisyonu ve vergisi;
- teslimat;
- iadeler ve telafiler;
- nakit ve online ödemeler ayrı olarak, her iki yönde borçlar.

Dökümleri her işletmeye göndermek için Excel, CSV ya da PDF olarak dışa aktarın.

## Açmadan önce

- Projenin ayarlarında ülkeyi, para birimini ve vergi oranını belirleyin.
- Her işletmenin komisyonunu kararlaştırın ve işletmeye girin.
- Her ödeme yoluyla küçük bir test siparişi verin.
- İkiniz de rakamlara güvenesiniz diye ilk ayın dökümünü her işletmeyle birlikte okuyun.

Rehberler: [Çok satıcılı uygulamalar](/docs/multi-vendor) ve [Kartla ödemeler](/docs/card-payments).`,
        },
      },
      {
        key: "offers-club-and-complaints",
        title: { en: "Offers, who pays for them, and complaints", ar: "العروض ومن يتحمّلها، والشكاوى", tr: "Kampanyalar, onları kimin karşıladığı ve şikâyetler" },
        body: {
          en: `## Offers & club

On **Offers & club**, make coupon codes and automatic offers. Under **New offer**, fill in:

- **Name customers see**;
- **Code (empty: applies by itself)**: with a code, customers type it; left empty, it's an automatic offer;
- **What it takes off**: a percentage, an amount or free delivery, with the most it takes off;
- a smallest order, the uses in all and per person, the start and end dates, and **First order only**;
- **Who bears it**: you or the place.

Select **Add offer**. The statements show who bore each discount, so the place's share is right.

![Offers & club](/community/starter/multi-vendor-market-offers.jpg)

Places can make their own offers too, for their own items only and always paid by them, while **Let places create their own coupons** is on in the project's settings. It's on by default, and you can set the largest percentage they may give. You can pause any place's coupon, and the place can't undo it.

The same page holds the delivery club: plans with free or cheaper delivery, at the prices you set, paid on your payment page. The wallet holds credit customers spend on their next orders, for example from a refund; it's credit only and is never paid out as cash.

## Complaints

Customers open a ticket on an order from the moment it's placed until 48 hours after it arrives, with the reason, the items and photos. Your support team answers on **Complaints**, in queues: **Waiting on you**, **Waiting on the customer**, **Assigned to me**, Closed and All.

![The Complaints queue](/community/starter/multi-vendor-market-complaints.jpg)

For each complaint, decide:

- **Full refund** or **Part refund**, back to the payment, **To their wallet** or **As a coupon**. A cash order can't be refunded to its payment;
- **Compensation**;
- **No refund**, with a reason the customer reads in the app.

The customer is told the decision. **Share with the place** lets the place read the complaint and its decision; otherwise it can't see it.

Guide: [Multi-vendor apps](/docs/multi-vendor).`,
          ar: `## العروض والنادي

في **العروض والنادي**، أنشئ أكواد القسائم والعروض التلقائية. وتحت **عرض جديد**، املأ:

- **الاسم الذي يراه العملاء**؛
- **الكود (فارغ: يُطبَّق تلقائيًا)**: مع الكود يكتبه العملاء، وإذا تُرك فارغًا يكون عرضًا تلقائيًا؛
- **ما يخصمه**: نسبة، أو مبلغ، أو توصيل مجاني، مع أقصى ما يخصمه؛
- حدًّا أدنى للطلب، وعدد مرات الاستخدام إجمالًا ولكل شخص، وتاريخي البداية والنهاية، و**للطلب الأول فقط**؛
- **من يتحمله**: أنت أو المكان.

اختر **إضافة العرض**. وتُظهر كشوف الحساب من تحمّل كل خصم، ليكون نصيب المكان صحيحًا.

![العروض والنادي](/community/starter/multi-vendor-market-offers.jpg)

ويمكن للأماكن أيضًا إنشاء عروضها الخاصة، لأصنافها فقط وعلى حسابها دائمًا، ما دام **السماح للمتاجر بإنشاء قسائمها الخاصة** مفعّلًا في إعدادات المشروع. وهو مفعّل افتراضيًا، ويمكنك تحديد أكبر نسبة يحق لها منحها. ويمكنك إيقاف أي قسيمة لمكان مؤقتًا، ولا يستطيع المكان التراجع عن ذلك.

وتضم الصفحة نفسها نادي التوصيل: باقات بتوصيل مجاني أو أرخص، بالأسعار التي تحددها، تُدفع على صفحة الدفع الخاصة بك. أما المحفظة فتحفظ رصيدًا ينفقه العملاء على طلباتهم التالية، مثلًا من مبلغ مسترد؛ وهي رصيد فقط ولا يُصرف نقدًا أبدًا.

## الشكاوى

يفتح العملاء تذكرة على طلب منذ لحظة إرساله حتى 48 ساعة بعد وصوله، مع السبب والأصناف والصور. ويجيب فريق الدعم لديك في **الشكاوى**، ضمن قوائم: **بانتظار ردك**، و**بانتظار العميل**، و**المسندة إليّ**، والمغلقة، والكل.

![قائمة الشكاوى](/community/starter/multi-vendor-market-complaints.jpg)

ولكل شكوى، قرّر:

- **استرداد كامل** أو **استرداد جزئي**، إلى وسيلة الدفع، أو إلى **محفظة العميل**، أو في صورة **قسيمة خصم**. ولا يمكن رد مبلغ طلب نقدي إلى وسيلة دفعه؛
- **تعويض**؛
- **دون استرداد**، مع سبب يقرؤه العميل في التطبيق.

ويُبلَّغ العميل بالقرار. ويتيح **المشاركة مع المحل** للمكان قراءة الشكوى وقرارها؛ وإلا فلا يراها.

الدليل: [التطبيقات متعددة المتاجر](/docs/multi-vendor).`,
          tr: `## Kampanyalar ve kulüp

**Kampanyalar ve kulüp**'te kupon kodları ve otomatik kampanyalar oluşturun. **Yeni kampanya** altında şunları doldurun:

- **Müşterilerin gördüğü ad**;
- **Kod (boş: kendiliğinden uygulanır)**: bir kodla müşteriler onu yazar; boş bırakılırsa otomatik bir kampanyadır;
- **Ne indirir**: bir yüzde, bir tutar ya da ücretsiz teslimat; en fazla ne kadar indireceğiyle;
- en düşük sipariş, toplam ve kişi başı kullanım, başlangıç ve bitiş tarihleri ve **Yalnızca ilk sipariş**;
- **Kim karşılar**: siz ya da işletme.

**Kampanya ekle**'yi seçin. Hesap dökümleri her indirimi kimin karşıladığını gösterir; böylece işletmenin payı doğru olur.

![Kampanyalar ve kulüp](/community/starter/multi-vendor-market-offers.jpg)

Projenin ayarlarında **Yerlerin kendi kuponlarını oluşturmasına izin ver** açık olduğu sürece işletmeler de yalnızca kendi ürünleri için ve her zaman kendileri ödeyerek kendi kampanyalarını oluşturabilir. Bu varsayılan olarak açıktır ve verebilecekleri en büyük yüzdeyi belirleyebilirsiniz. Herhangi bir işletmenin kuponunu duraklatabilirsiniz; işletme bunu geri alamaz.

Aynı sayfa teslimat kulübünü de barındırır: belirlediğiniz fiyatlarla, ödeme sayfanızda ödenen, ücretsiz ya da daha ucuz teslimatlı planlar. Cüzdan ise müşterilerin sonraki siparişlerinde harcadığı bakiyeyi tutar, örneğin bir iadeden; yalnızca bakiyedir ve asla nakit olarak ödenmez.

## Şikâyetler

Müşteriler bir sipariş için verildiği andan teslim edildikten 48 saat sonrasına kadar, nedeni, ürünleri ve fotoğraflarıyla bir talep açar. Destek ekibiniz **Şikâyetler**'de kuyruklar hâlinde yanıtlar: **Sizi bekleyen**, **Müşteriyi bekleyen**, **Bana atanan**, Kapalı ve Tümü.

![Şikâyetler kuyruğu](/community/starter/multi-vendor-market-complaints.jpg)

Her şikâyet için karar verin:

- ödemeye, **Cüzdanına** ya da **Kupon olarak** **Tam iade** veya **Kısmi iade**. Nakit bir sipariş ödemesine iade edilemez;
- **Telafi**;
- müşterinin uygulamada okuduğu bir nedenle **İade yok**.

Müşteriye karar bildirilir. **İşletmeyle paylaş**, işletmenin şikâyeti ve kararını okumasını sağlar; aksi hâlde işletme onu göremez.

Rehber: [Çok satıcılı uygulamalar](/docs/multi-vendor).`,
        },
      },
      {
        key: "couriers-and-yallapp-courier",
        title: { en: "Your couriers and the Yallapp Courier app", ar: "مناديبك وتطبيق Yallapp Courier", tr: "Kuryeleriniz ve Yallapp Courier uygulaması" },
        body: {
          en: `## Who delivers

Each place chooses who delivers its orders:

- your couriers: you set what a delivery costs, and the customer follows the courier on the map;
- its own delivery: the place sets its own fee, fixed or by the kilometre, its smallest order, and the fewest and most items in an order. The customer follows the order by its steps.

Customers can also pick their order up, or order for later.

## Adding your couriers

On **Couriers**, under **Add a courier**, enter each courier's name, the **Mobile number** they sign in with and their vehicle, then select **Add**. Each courier signs in with that number and sees a Courier tab with their jobs; customers never see it.

![Couriers in a multi-vendor app](/community/starter/multi-vendor-couriers.jpg)

In a multi-vendor app, your couriers work in your couriers' own app, with your name and logo, built and published next to your customers' app. Follow their jobs on **Courier jobs** and where they are on **Live map**; prices and tracking are on **Delivery settings**.

## Yallapp Courier

Yallapp Courier is Yallapp's own app for couriers, for delivery companies made in Yallapp Studio, where customers send parcels. In such a project, open **Delivery settings** and, under **Where your couriers work**, choose **In Yallapp Courier**. You build and publish nothing for your couriers, and they see your name and logo and only your jobs. It's on Google Play, and it's coming to the App Store.

![Couriers in a delivery company's project](/community/starter/delivery-couriers.jpg)

A courier:

1. downloads Yallapp Courier;
2. signs in with the mobile number or email you added, and the code they get;
3. chooses your company.

They go on and off duty, see the jobs waiting and their own, and follow each job's steps: picked up, on the way, delivered, or couldn't deliver with a reason. Each job shows the cash to collect, and they can call the sender or the receiver and get directions in their maps app. While a parcel is on the way and its job is open on their screen, the customer sees where it is. New jobs reach them as notifications. Someone who delivers for several companies signs in once and switches between them from Account.

A courier you pause or delete on **Couriers** is signed out of your company at once.

Guides: [Yallapp Courier for your couriers](/docs/yallapp-courier) and [Multi-vendor apps](/docs/multi-vendor).`,
          ar: `## من يوصّل

يختار كل مكان من يوصّل طلباته:

- مناديبك: تحدد أنت تكلفة التوصيل، ويتابع العميل المندوب على الخريطة؛
- توصيله الخاص: يحدد المكان رسومه، ثابتةً أو بالكيلومتر، والحد الأدنى للطلب، وأقل عدد وأكبر عدد من الأصناف في الطلب. ويتابع العميل الطلب بمراحله.

ويمكن للعملاء أيضًا استلام طلبهم بأنفسهم، أو الطلب لوقت لاحق.

## إضافة مناديبك

في **المناديب**، تحت **أضف مندوبًا**، أدخل اسم كل مندوب، و**رقم الجوال** الذي يسجّل الدخول به، ومركبته، ثم اختر **إضافة**. ويسجّل كل مندوب الدخول بذلك الرقم ويرى تبويب المندوب بمهامه؛ ولا يراه العملاء أبدًا.

![المناديب في تطبيق متعدد المتاجر](/community/starter/multi-vendor-couriers.jpg)

في التطبيق متعدد المتاجر، يعمل مناديبك في تطبيق المناديب الخاص بك، باسمك وشعارك، تنشئه وتنشره بجانب تطبيق عملائك. تابع مهامهم في **مهام المندوبين** ومواقعهم على **الخريطة المباشرة**؛ أما الأسعار والتتبع ففي **إعدادات التوصيل**.

## Yallapp Courier

Yallapp Courier هو تطبيق Yallapp الخاص بالمناديب، لشركات التوصيل المصنوعة في Yallapp Studio، حيث يرسل العملاء طرودًا. في مشروع كهذا، افتح **إعدادات التوصيل** واختر **في Yallapp Courier** تحت **أين يعمل مناديبك**. فلا تنشئ لمناديبك شيئًا ولا تنشره، ويرون اسمك وشعارك ومهامك فقط. وهو متاح على Google Play وفي طريقه إلى App Store.

![المناديب في مشروع شركة توصيل](/community/starter/delivery-couriers.jpg)

المندوب:

1. ينزّل Yallapp Courier؛
2. يسجّل الدخول برقم الجوال أو البريد الإلكتروني الذي أضفته، وبالرمز الذي يصله؛
3. يختار شركتك.

يكون في الخدمة أو خارجها، ويرى المهام المنتظرة ومهامه، ويتابع خطوات كل مهمة: الاستلام، في الطريق، التسليم، أو تعذّر التسليم مع ذكر السبب. وتعرض كل مهمة المبلغ النقدي المطلوب تحصيله، ويمكنه الاتصال بالمرسل أو المستلم والحصول على الاتجاهات في تطبيق الخرائط. وأثناء الطريق، ومع فتح المهمة على شاشته، يرى العميل موقع طرده. وتصله المهام الجديدة كإشعارات. ومن يوصّل لعدة شركات يسجّل الدخول مرة واحدة وينتقل بينها من الحساب.

والمندوب الذي توقفه أو تحذفه في **المناديب** يُسجَّل خروجه من شركتك فورًا.

الأدلة: [Yallapp Courier لمناديبك](/docs/yallapp-courier) و[التطبيقات متعددة المتاجر](/docs/multi-vendor).`,
          tr: `## Kim teslim eder

Her işletme siparişlerini kimin teslim edeceğini seçer:

- sizin kuryeleriniz: bir teslimatın ne tutacağını siz belirlersiniz ve müşteri kuryeyi haritada izler;
- kendi teslimatı: işletme sabit ya da kilometre başına kendi ücretini, en düşük siparişini ve bir siparişteki en az ve en çok ürün sayısını belirler. Müşteri siparişi adımlarıyla izler.

Müşteriler siparişlerini gelip de alabilir ya da ileri bir zaman için sipariş verebilir.

## Kuryelerinizi ekleme

**Kuryeler**'de, **Kurye ekleyin** altında her kuryenin adını, giriş yapacağı **Cep telefonu** numarasını ve aracını girin, ardından **Ekle**'yi seçin. Her kurye bu numarayla giriş yapar ve işlerinin olduğu Kurye sekmesini görür; müşteriler bunu hiç görmez.

![Çok satıcılı bir uygulamada kuryeler](/community/starter/multi-vendor-couriers.jpg)

Çok satıcılı bir uygulamada kuryeleriniz, adınız ve logonuzla, müşteri uygulamanızın yanında derlenip yayınlanan kendi kurye uygulamanızda çalışır. İşlerini **Kurye işleri**'nde, nerede olduklarını **Canlı harita**'da izleyin; fiyatlar ve takip **Teslimat ayarları**'ndadır.

## Yallapp Courier

Yallapp Courier, Yallapp'ın kuryeler için kendi uygulamasıdır; Yallapp Studio'da yapılmış, müşterilerin gönderi yolladığı teslimat şirketleri içindir. Böyle bir projede **Teslimat ayarları**'nı açın ve **Kuryeleriniz nerede çalışır** altında **Yallapp Courier'da**'yı seçin. Kuryeleriniz için hiçbir şey derlemez ve yayınlamazsınız; onlar adınızı, logonuzu ve yalnızca sizin işlerinizi görür. Google Play'de, yakında App Store'da.

![Bir teslimat şirketinin projesinde kuryeler](/community/starter/delivery-couriers.jpg)

Bir kurye:

1. Yallapp Courier'ı indirir;
2. eklediğiniz cep telefonu numarası ya da e-postayla ve gelen kodla giriş yapar;
3. şirketinizi seçer.

Görevde olur ya da görev dışı kalır, bekleyen işleri ve kendi işlerini görür ve her işin adımlarını izler: teslim alındı, yolda, teslim edildi ya da nedeniyle teslim edilemedi. Her iş tahsil edilecek nakdi gösterir; göndereni veya alıcıyı arayabilir ve harita uygulamasında yol tarifi alabilir. Gönderi yoldayken ve iş ekranında açıkken müşteri nerede olduğunu görür. Yeni işler bildirim olarak gelir. Birkaç şirket için teslimat yapan biri bir kez giriş yapar ve aralarında Hesap'tan geçiş yapar.

**Kuryeler**'de duraklattığınız ya da sildiğiniz bir kuryenin şirketinizden çıkışı hemen yapılır.

Rehberler: [Kuryeleriniz için Yallapp Courier](/docs/yallapp-courier) ve [Çok satıcılı uygulamalar](/docs/multi-vendor).`,
        },
      },
    ],
    quiz: [
      {
        prompt: { en: "What happens when you accept a joining application?", ar: "ماذا يحدث حين تقبل طلب انضمام؟", tr: "Bir katılım başvurusunu kabul ettiğinizde ne olur?" },
        options: [
          {
            en: "The place is made from the answers and its owner is invited to the places' panel",
            ar: "يُنشأ المكان من الإجابات ويُدعى مالكه إلى لوحة الأماكن",
            tr: "İşletme yanıtlardan oluşturulur ve sahibi işletmelerin paneline davet edilir",
          },
          { en: "The place shows to customers at once, without its details", ar: "يظهر المكان للعملاء فورًا دون بياناته", tr: "İşletme bilgileri olmadan hemen müşterilere görünür" },
          { en: "Nothing happens until the place pays Yallapp", ar: "لا يحدث شيء حتى يدفع المكان لـ Yallapp", tr: "İşletme Yallapp'a ödeme yapana kadar hiçbir şey olmaz" },
        ],
        answer: 0,
      },
      {
        prompt: { en: "On the Statements page, what does a positive Net mean?", ar: "في صفحة كشوف الحساب، ماذا يعني «الصافي» الموجب؟", tr: "Hesap dökümleri sayfasında pozitif bir Net ne anlama gelir?" },
        options: [
          { en: "The place owes you", ar: "المكان يدين لك", tr: "İşletme size borçlu" },
          { en: "You owe the place", ar: "أنت تدين للمكان", tr: "Siz işletmeye borçlusunuz" },
          { en: "Yallapp owes the place", ar: "Yallapp يدين للمكان", tr: "Yallapp işletmeye borçlu" },
        ],
        answer: 1,
      },
      {
        prompt: { en: "Who can bear an offer's discount?", ar: "من يمكن أن يتحمّل خصم العرض؟", tr: "Bir kampanyanın indirimini kim karşılayabilir?" },
        options: [
          { en: "Only Yallapp", ar: "Yallapp فقط", tr: "Yalnızca Yallapp" },
          { en: "You or the place, as set in Who bears it", ar: "أنت أو المكان، كما تحدده في «من يتحمله»", tr: "Kim karşılar'da belirlendiği gibi siz ya da işletme" },
          { en: "Always the customer", ar: "العميل دائمًا", tr: "Her zaman müşteri" },
        ],
        answer: 1,
      },
      {
        prompt: { en: "Until when can a customer complain about an order?", ar: "حتى متى يمكن للعميل تقديم شكوى على طلب؟", tr: "Bir müşteri bir sipariş için ne zamana kadar şikâyet edebilir?" },
        options: [
          { en: "Only before it arrives", ar: "قبل وصوله فقط", tr: "Yalnızca teslim edilmeden önce" },
          { en: "Until 48 hours after it arrives", ar: "حتى 48 ساعة بعد وصوله", tr: "Teslim edildikten 48 saat sonrasına kadar" },
          { en: "Until 30 days after it arrives", ar: "حتى 30 يومًا بعد وصوله", tr: "Teslim edildikten 30 gün sonrasına kadar" },
        ],
        answer: 1,
      },
      {
        prompt: {
          en: "In a delivery company's project, where do you choose Yallapp Courier for your couriers?",
          ar: "في مشروع شركة توصيل، أين تختار Yallapp Courier لمناديبك؟",
          tr: "Bir teslimat şirketinin projesinde kuryeleriniz için Yallapp Courier'ı nerede seçersiniz?",
        },
        options: [
          { en: "On Delivery settings, under Where your couriers work", ar: "في «إعدادات التوصيل»، تحت «أين يعمل مناديبك»", tr: "Teslimat ayarları'nda, Kuryeleriniz nerede çalışır altında" },
          { en: "On Statements", ar: "في «كشوف الحساب»", tr: "Hesap dökümleri'nde" },
          { en: "On Offers & club", ar: "في «العروض والنادي»", tr: "Kampanyalar ve kulüp'te" },
        ],
        answer: 0,
      },
    ],
  },

  // ---------------------------------------------------------------------------
  {
    key: "schools-academies",
    level: "intermediate",
    cover: "/community/starter/premium-academy-courses.jpg",
    title: { en: "Schools and academies on Yallapp", ar: "المدارس والأكاديميات على Yallapp", tr: "Yallapp'ta okullar ve akademiler" },
    summary: {
      en: "Academy apps with courses, lessons, quizzes and certificates; selling courses on Android and iPhone the way the stores allow; academies with many teachers; and school apps for parents, gate check-in, the school bus and the staff.",
      ar: "تطبيقات الأكاديميات بدوراتها ودروسها واختباراتها وشهاداتها؛ وبيع الدورات على Android وiPhone بالطريقة التي تسمح بها المتاجر؛ والأكاديميات ذات المدرّسين الكثيرين؛ وتطبيقات المدارس لأولياء الأمور، والحضور عند البوابة، والحافلة المدرسية، والموظفين.",
      tr: "Kursları, dersleri, sınavları ve sertifikalarıyla akademi uygulamaları; kursları Android'de ve iPhone'da mağazaların izin verdiği şekilde satmak; çok eğitmenli akademiler; ve veliler, kapıda giriş-çıkış, okul servisi ve personel için okul uygulamaları.",
    },
    lessons: [
      {
        key: "courses-lessons-quizzes",
        title: { en: "Courses, lessons, quizzes and certificates", ar: "الدورات والدروس والاختبارات والشهادات", tr: "Kurslar, dersler, sınavlar ve sertifikalar" },
        body: {
          en: `An academy app without a website gets its courses from the **Courses** page in its dashboard, and changes show in the app right away.

![The Courses page](/community/starter/premium-academy-courses.jpg)

## Courses and lessons

Select **Add a course** and give it a title, a description, a cover image (PNG or JPEG, up to 2 MB, ideally 1280 × 720), a price (empty for a free course), an instructor, a level and categories. Turn off **Students can see it** while you're still working on it.

Open a course to add sections, and lessons inside them. A lesson has a video (from your Media library, YouTube, Vimeo or a video file's https address), text shown under the video or as the whole lesson, and its length in minutes.

- **Free preview for everyone** lets anyone open a lesson before enrolling.
- A lesson can come with up to 10 files, like worksheets, slides or PDFs.
- **Opens after (days)** opens a lesson some days after the student enrolls: 7 opens it a week later.
- **Access for (days)** closes the course for each student that many days after they enroll, for a course sold for a term.

Students' progress is saved as they complete lessons, and they continue where they stopped on any device.

## Quizzes

Open a section to add a quiz after its lessons, with a pass mark (70% by default), the number of attempts (empty for no limit) and a time limit (empty for none). You write the questions as text: each question starts with Q:, then each answer goes on its own line, with * before a right answer and - before a wrong one. A question with several right answers asks students to choose all that apply. Students see their score as soon as they send their answers, and the right answers never reach the app.

## Certificates

Turn on **Give a certificate to students who finish** in the course's details. Students who complete every lesson and pass every quiz get a certificate in the app with their name, the course, the date and your app's logo and colour, ready to print or save as a PDF. Each certificate has its own code, so anyone with the link can see it's real; it shows the student's name only.

## Following your students

On a course's page, under **Students**, select **Progress and quiz results**: each student's progress, the lessons they completed, their best score in each quiz and when their access ends. **Download CSV** gives the same list as a spreadsheet. Sold a course another way? **Add a student by phone** adds someone who has signed in to the app once.

Guide: [Courses without a website](/docs/courses).`,
          ar: `يأخذ تطبيق الأكاديمية الذي ليس له موقع إلكتروني دوراته من صفحة **الدورات** في لوحة التحكم، وتظهر التغييرات في التطبيق فورًا.

![صفحة الدورات](/community/starter/premium-academy-courses.jpg)

## الدورات والدروس

اختر **إضافة دورة** وأعطها عنوانًا، ووصفًا، وصورة غلاف (PNG أو JPEG، حتى 2 ميجابايت، ويُفضَّل 1280 × 720)، وسعرًا (فارغًا للدورة المجانية)، ومدرّبًا، ومستوى، وتصنيفات. وأوقف **يمكن للطلاب رؤيتها** ما دمت لا تزال تعمل عليها.

افتح الدورة لتضيف أقسامًا، ودروسًا داخلها. وللدرس فيديو (من مكتبة الوسائط لديك، أو YouTube، أو Vimeo، أو عنوان https لملف فيديو)، ونص يظهر تحت الفيديو أو يكون الدرس كله، ومدته بالدقائق.

- يتيح **معاينة مجانية للجميع** لأي شخص فتح الدرس قبل التسجيل.
- يمكن أن يرافق الدرس حتى 10 ملفات، مثل أوراق العمل أو الشرائح أو ملفات PDF.
- يفتح **يُفتح بعد (أيام)** الدرس بعد عدد من الأيام من تسجيل الطالب: فالرقم 7 يفتحه بعد أسبوع.
- يغلق **مدة الوصول (بالأيام)** الدورة لكل طالب بعد ذلك العدد من الأيام من تسجيله، للدورات التي تُباع لفصل دراسي.

ويُحفَظ تقدّم الطلاب كلما أتمّوا درسًا، ويكملون من حيث توقفوا على أي جهاز.

## الاختبارات

افتح القسم لتضيف اختبارًا بعد دروسه، مع درجة النجاح (70% افتراضيًا)، وعدد المحاولات (فارغًا لعدد غير محدود)، ومدة زمنية (فارغة لعدم التقييد). وتكتب الأسئلة نصًّا: يبدأ كل سؤال بـ Q:، ثم توضع كل إجابة في سطر مستقل، مع * قبل الإجابة الصحيحة و- قبل الخاطئة. والسؤال الذي له عدة إجابات صحيحة يطلب من الطلاب اختيار كل ما ينطبق. ويرى الطلاب درجتهم فور إرسال إجاباتهم، ولا تصل الإجابات الصحيحة إلى التطبيق أبدًا.

## الشهادات

فعّل **منح شهادة للطلاب الذين يُتمّون الدورة** في تفاصيل الدورة. والطلاب الذين يُتمّون كل الدروس وينجحون في كل الاختبارات يحصلون على شهادة في التطبيق تحمل أسماءهم، واسم الدورة، والتاريخ، وشعار تطبيقك ولونه، جاهزة للطباعة أو الحفظ بصيغة PDF. ولكل شهادة رمزها الخاص، فيمكن لأي شخص لديه الرابط التأكد من صحتها؛ ولا تُظهر إلا اسم الطالب.

## متابعة طلابك

في صفحة الدورة، تحت **الطلاب**، اختر **التقدّم ونتائج الاختبارات**: تقدّم كل طالب، والدروس التي أتمّها، وأفضل درجة له في كل اختبار، ومتى ينتهي وصوله. ويعطيك **تنزيل CSV** القائمة نفسها في جدول بيانات. وهل بعت دورة بطريقة أخرى؟ يضيف **إضافة طالب برقم الهاتف** شخصًا سجّل الدخول إلى التطبيق مرة واحدة على الأقل.

الدليل: [الدورات دون موقع إلكتروني](/docs/courses).`,
          tr: `Web sitesi olmayan bir akademi uygulaması kurslarını panelindeki **Kurslar** sayfasından alır ve değişiklikler uygulamada hemen görünür.

![Kurslar sayfası](/community/starter/premium-academy-courses.jpg)

## Kurslar ve dersler

**Kurs ekle**'yi seçin ve kursa bir başlık, açıklama, kapak görseli (PNG veya JPEG, en fazla 2 MB, ideali 1280 × 720), fiyat (ücretsiz bir kurs için boş), eğitmen, seviye ve kategoriler verin. Üzerinde çalışırken **Öğrenciler görebilir**'i kapatın.

Bölümler ve içlerine dersler eklemek için bir kursu açın. Bir dersin videosu (Medya kitaplığınızdan, YouTube'dan, Vimeo'dan ya da bir video dosyasının https adresinden), videonun altında ya da dersin tamamı olarak gösterilen metni ve dakika cinsinden süresi vardır.

- **Herkese ücretsiz önizleme**, herkesin kayıt olmadan bir dersi açmasını sağlar.
- Bir dersle birlikte çalışma kâğıdı, slayt ya da PDF gibi en fazla 10 dosya gelebilir.
- **Açılma (gün sonra)**, bir dersi öğrencinin kaydından birkaç gün sonra açar: 7, bir hafta sonra açar.
- **Erişim süresi (gün)**, bir dönemlik satılan kurslar için kursu her öğrenciye kaydından o kadar gün sonra kapatır.

Öğrencilerin ilerlemesi dersleri tamamladıkça kaydedilir ve herhangi bir cihazda kaldıkları yerden devam ederler.

## Sınavlar

Derslerinden sonra bir sınav eklemek için bir bölümü açın: geçme notu (varsayılan %70), deneme sayısı (sınırsız için boş) ve süre sınırı (yoksa boş). Soruları metin olarak yazarsınız: her soru Q: ile başlar, sonra her yanıt kendi satırına gelir; doğru yanıtın önüne *, yanlışın önüne - konur. Birden fazla doğru yanıtı olan bir soru, öğrencilerden uygun olanların hepsini seçmelerini ister. Öğrenciler yanıtlarını gönderir göndermez puanlarını görür ve doğru yanıtlar uygulamaya hiç ulaşmaz.

## Sertifikalar

Kursun ayrıntılarında **Kursu bitiren öğrencilere sertifika ver**'i açın. Tüm dersleri tamamlayan ve tüm sınavları geçen öğrenciler uygulamada adlarını, kursu, tarihi ve uygulamanızın logosu ile rengini taşıyan, yazdırmaya ya da PDF olarak kaydetmeye hazır bir sertifika alır. Her sertifikanın kendi kodu vardır; böylece bağlantıya sahip herkes gerçek olduğunu görebilir; yalnızca öğrencinin adını gösterir.

## Öğrencilerinizi izleme

Bir kursun sayfasında, **Öğrenciler** altında **İlerleme ve sınav sonuçları**'nı seçin: her öğrencinin ilerlemesi, tamamladığı dersler, her sınavdaki en iyi puanı ve erişiminin ne zaman bittiği. **CSV indir** aynı listeyi bir tablo olarak verir. Bir kursu başka bir yolla mı sattınız? **Telefonla öğrenci ekle**, uygulamaya bir kez giriş yapmış birini ekler.

Rehber: [Web sitesi olmadan kurslar](/docs/courses).`,
        },
      },
      {
        key: "selling-courses",
        title: { en: "Selling courses, and the iPhone rule", ar: "بيع الدورات وقاعدة iPhone", tr: "Kurs satmak ve iPhone kuralı" },
        body: {
          en: `Free courses are enrolled in from the app on Android and iPhone. Paid courses need a way to pay, and the app stores have their own rules for digital content such as courses.

## Card payments on Android

Connect your own iyzico, Kashier, Fawaterk, Stripe or PayPal account on **Payments** with **Connect a card gateway**. Until you do, the **Courses** page warns that paid courses can't be bought. On Android, the student pays on your provider's secure payment page and is enrolled when the payment is confirmed. Paid orders appear on **Orders**.

![Payments in an academy project](/community/starter/premium-academy-payments.jpg)

## The iPhone rule

With card payments, the iPhone app shows no purchase buttons for paid courses, as Apple's rules require. Students who bought a course elsewhere still learn it on iPhone.

## Selling through the stores

To sell inside the app on both phones, turn on **In-app purchases**: people buy with Google Play or the App Store, and Yallapp gives them the course, or a membership until it ends.

- Yallapp makes a product for each paid course, and a monthly or yearly subscription for each membership plan, in your own store accounts. Your app shows the buy buttons from its next version.
- Google and Apple pay you directly, into your own developer accounts, and keep their fee: 15% to 30%, depending on your program with each store.
- Each product starts at the store price nearest your price, and you can set another price for the app.
- When Google or Apple refunds a purchase, or a membership isn't renewed, Yallapp takes the access back on its own. Restoring purchases brings them back on a new phone.

It comes with every Studio plan, and with every regular plan but Starter. Physical things, like a shop's products, keep the card payment page.

## Bundles and coupons

**Bundles** sells several courses together at the price you set. Buying a bundle enrolls the student in every course in it, through your gateway or the store, as a course would be bought. A coupon that takes off the whole price enrolls the student at once, without a payment.

## A simple plan

1. Publish one or two free courses first, so students get to know your app.
2. Connect your card gateway and price your paid courses.
3. Turn on **In-app purchases** if you want iPhone students to buy inside the app.

Guides: [Card payments](/docs/card-payments) and [In-app purchases](/docs/in-app-purchases).`,
          ar: `يسجّل الطلاب في الدورات المجانية من التطبيق على Android وiPhone. أما الدورات المدفوعة فتحتاج إلى طريقة دفع، ولمتاجر التطبيقات قواعدها الخاصة بالمحتوى الرقمي مثل الدورات.

## الدفع بالبطاقة على Android

اربط حسابك الخاص في iyzico أو Kashier أو Fawaterk أو Stripe أو PayPal في **المدفوعات** عبر **اربط بوابة الدفع بالكارت**. وإلى أن تفعل، تنبّهك صفحة **الدورات** إلى أن الدورات المدفوعة لا يمكن شراؤها. وعلى Android، يدفع الطالب على صفحة الدفع الآمنة لمزوّدك، ويُسجَّل في الدورة حين يتأكد الدفع. وتظهر الطلبات المدفوعة في **الطلبات**.

![المدفوعات في مشروع أكاديمية](/community/starter/premium-academy-payments.jpg)

## قاعدة iPhone

مع الدفع بالبطاقة، لا يعرض تطبيق iPhone أي أزرار شراء للدورات المدفوعة، كما تشترط قواعد Apple. والطلاب الذين اشتروا دورة من مكان آخر يتعلّمونها على iPhone أيضًا.

## البيع عبر المتاجر

للبيع داخل التطبيق على الهاتفين، فعّل **الشراء داخل التطبيق**: يشتري الناس عبر Google Play أو App Store، ويمنحهم Yallapp الدورة، أو العضوية حتى نهايتها.

- يُنشئ Yallapp منتجًا لكل دورة مدفوعة، واشتراكًا شهريًا أو سنويًا لكل باقة عضوية، في حساباتك الخاصة على المتاجر. ويُظهر تطبيقك أزرار الشراء ابتداءً من إصداره التالي.
- تدفع Google وApple لك مباشرة، في حسابات المطوّر الخاصة بك، وتحتفظان برسومهما: من 15% إلى 30%، بحسب برنامجك مع كل متجر.
- يبدأ كل منتج بأقرب سعر في المتجر إلى سعرك، ويمكنك تحديد سعر آخر للتطبيق.
- حين تسترد Google أو Apple مبلغ عملية شراء، أو لا تُجدَّد عضوية، يسحب Yallapp الوصول تلقائيًا. واستعادة المشتريات تعيدها على هاتف جديد.

وهي متاحة في كل باقات Studio، وفي كل الباقات العادية عدا Starter. أما الأشياء المادية، مثل منتجات المتجر، فتبقى على صفحة الدفع بالبطاقة.

## الحزم والقسائم

تبيع **الحزم** عدة دورات معًا بالسعر الذي تحدده. وشراء الحزمة يسجّل الطالب في كل دوراتها، عبر بوابتك أو المتجر، كما تُشترى الدورة. والقسيمة التي تخصم السعر كله تسجّل الطالب فورًا، دون دفع.

## خطة بسيطة

1. انشر دورة أو دورتين مجانيتين أولًا، ليتعرّف الطلاب على تطبيقك.
2. اربط بوابة الدفع بالبطاقة وسعّر دوراتك المدفوعة.
3. فعّل **الشراء داخل التطبيق** إن أردت أن يشتري طلاب iPhone داخل التطبيق.

الأدلة: [الدفع بالبطاقة](/docs/card-payments) و[الشراء داخل التطبيق](/docs/in-app-purchases).`,
          tr: `Ücretsiz kurslara Android'de ve iPhone'da uygulamadan kayıt olunur. Ücretli kurslar bir ödeme yolu gerektirir ve uygulama mağazalarının kurslar gibi dijital içerikler için kendi kuralları vardır.

## Android'de kartla ödeme

Kendi iyzico, Kashier, Fawaterk, Stripe veya PayPal hesabınızı **Ödemeler**'de **Bir kart ödeme sağlayıcısı bağlayın** ile bağlayın. Bunu yapana kadar **Kurslar** sayfası ücretli kursların satın alınamayacağı konusunda uyarır. Android'de öğrenci sağlayıcınızın güvenli ödeme sayfasında öder ve ödeme onaylandığında kursa kaydedilir. Ödenen siparişler **Siparişler**'de görünür.

![Bir akademi projesinde ödemeler](/community/starter/premium-academy-payments.jpg)

## iPhone kuralı

Kartla ödemede iPhone uygulaması, Apple'ın kurallarının gerektirdiği gibi, ücretli kurslar için hiçbir satın alma düğmesi göstermez. Bir kursu başka yerden satın alan öğrenciler onu iPhone'da da öğrenir.

## Mağazalar üzerinden satış

Her iki telefonda da uygulama içinde satmak için **Uygulama içi satın alma**'yı açın: insanlar Google Play ya da App Store ile satın alır, Yallapp da onlara kursu ya da bitene kadar bir üyeliği verir.

- Yallapp, kendi mağaza hesaplarınızda her ücretli kurs için bir ürün ve her üyelik planı için aylık ya da yıllık bir abonelik oluşturur. Uygulamanız satın alma düğmelerini bir sonraki sürümünden itibaren gösterir.
- Google ve Apple size doğrudan, kendi geliştirici hesaplarınıza öder ve ücretlerini alır: her mağazadaki programınıza göre %15 ile %30 arası.
- Her ürün fiyatınıza en yakın mağaza fiyatıyla başlar; uygulama için başka bir fiyat belirleyebilirsiniz.
- Google ya da Apple bir satın almayı iade ettiğinde ya da bir üyelik yenilenmediğinde Yallapp erişimi kendiliğinden geri alır. Satın alımları geri yüklemek, onları yeni bir telefona geri getirir.

Her Studio paketinde ve Starter dışındaki her normal pakette bulunur. Bir mağazanın ürünleri gibi fiziksel şeyler kartla ödeme sayfasını korur.

## Paketler ve kuponlar

**Paketler**, birkaç kursu belirlediğiniz fiyatla birlikte satar. Bir paketi satın almak, bir kurs gibi sağlayıcınız ya da mağaza üzerinden, öğrenciyi içindeki her kursa kaydeder. Fiyatın tamamını düşen bir kupon, öğrenciyi ödeme olmadan hemen kaydeder.

## Basit bir plan

1. Öğrenciler uygulamanızı tanısın diye önce bir ya da iki ücretsiz kurs yayınlayın.
2. Kart ödeme sağlayıcınızı bağlayın ve ücretli kurslarınızı fiyatlandırın.
3. iPhone öğrencilerinin uygulama içinde satın almasını istiyorsanız **Uygulama içi satın alma**'yı açın.

Rehberler: [Kartla ödemeler](/docs/card-payments) ve [Uygulama içi satın alma](/docs/in-app-purchases).`,
        },
      },
      {
        key: "academy-with-many-teachers",
        title: { en: "An academy with many teachers", ar: "أكاديمية بمدرّسين كثيرين", tr: "Çok eğitmenli bir akademi" },
        body: {
          en: `An academy with many teachers is a Yallapp Studio project whose courses come from several teachers. Its dashboard adds **Teachers**, **Courses to review** and **Teacher statements** next to **Courses**, **Bundles** and **Orders**.

![The Teachers page](/community/starter/teachers-teachers.jpg)

## Teachers

On **Teachers**, select **Add a teacher**. Each teacher signs in to the app with their number. For each one you set their share in percent: the academy sets it teacher by teacher, with no default. Their share is of their own courses' sales, and you pay them yourself. You can also feature a teacher, so they're shown first, or suspend one.

Students can apply to teach from the app when you allow it. Their applications wait for your answer, and **Applications waiting** counts them at the top of the page.

## How a course is made

Teachers have their own tab in the app for their profile, their courses, and each course's sections and lessons: a video link, an uploaded video or PDF, or text. When a course is ready, they send it for review. On **Courses to review**, you publish it, or return it with a note the teacher reads. Teachers also answer their students' questions in their own name, and see their earnings this month, last month and this year.

## Statements

**Teacher statements** shows each teacher's earnings for any period, from paid orders after coupons and refunds, and what is owed. A teacher's share of a bundle is the bundle's part split by the courses' own prices.

## For students

Students find the teachers by search and subject, featured teachers first. A teacher's page has their courses, students, followers and reviews. Students follow a teacher, so new courses reach them as notifications, and rate a teacher once in one of their courses.

## The staff app

Teachers can work in a second app of their own, your app's name followed by Staff, next to the students' app. Under **Where your staff work**, choose **In the staff app (in your bundle)** or the main app. New projects start in the bundle: the main app then shows only the students' screens, teachers sign in to the staff app with the mobile number you added them with, and the teachers' notifications go to the staff app.

## Starting well

- Agree each teacher's share before they publish their first course.
- Write down what you check on **Courses to review**, so teachers know what to send.
- Read **Teacher statements** each month before you pay your teachers.

Guide: [Yallapp Studio](/docs/yallapp-studio).`,
          ar: `الأكاديمية ذات المدرّسين الكثيرين مشروع في Yallapp Studio تأتي دوراته من عدة مدرّسين. وتضيف لوحة تحكمه **المدرّسون** و**دورات للمراجعة** و**كشوف المدرّسين** بجانب **الدورات** و**الحزم** و**الطلبات**.

![صفحة المدرّسين](/community/starter/teachers-teachers.jpg)

## المدرّسون

في **المدرّسون**، اختر **إضافة مدرّس**. ويسجّل كل مدرّس الدخول إلى التطبيق برقمه. ولكل منهم تحدد نصيبه بالنسبة المئوية: فالأكاديمية تحدده لكل مدرّس على حدة، دون قيمة افتراضية. ونصيبه من مبيعات دوراته هو، وأنت من يدفع له بنفسك. ويمكنك أيضًا إبراز مدرّس ليظهر أولًا، أو إيقاف أحدهم.

ويمكن للطلاب التقدّم للتدريس من التطبيق حين تسمح بذلك. وتنتظر طلباتهم ردّك، ويعدّها **طلبات بانتظار الرد** في أعلى الصفحة.

## كيف تُصنع الدورة

للمدرّسين تبويبهم الخاص في التطبيق لملفهم الشخصي ودوراتهم، ولأقسام كل دورة ودروسها: رابط فيديو، أو فيديو أو ملف PDF مرفوع، أو نص. وحين تجهز الدورة يرسلونها للمراجعة. وفي **دورات للمراجعة** تنشرها، أو تعيدها مع ملاحظة يقرؤها المدرّس. ويجيب المدرّسون أيضًا عن أسئلة طلابهم بأسمائهم، ويرون أرباحهم لهذا الشهر والشهر الماضي وهذا العام.

## كشوف الحساب

تعرض **كشوف المدرّسين** أرباح كل مدرّس لأي فترة، من الطلبات المدفوعة بعد القسائم والمبالغ المستردة، وما هو مستحق. ونصيب المدرّس من الحزمة هو حصّة دورته منها، مقسومةً بحسب أسعار الدورات نفسها.

## للطلاب

يجد الطلاب المدرّسين بالبحث والمادة، والمدرّسون المميّزون أولًا. وتضم صفحة المدرّس دوراته وطلابه ومتابعيه وتقييماته. ويتابع الطلاب المدرّس فتصلهم دوراته الجديدة كإشعارات، ويقيّمونه مرة واحدة في إحدى دوراته.

## تطبيق العاملين

يمكن للمدرّسين العمل في تطبيق ثانٍ خاص بهم، يحمل اسم تطبيقك متبوعًا بكلمة Staff، بجانب تطبيق الطلاب. وتحت **العاملين عندك بيشتغلوا فين**، اختر **في تطبيق العاملين (في باقتك)** أو التطبيق الرئيسي. وتبدأ المشاريع الجديدة في الباقة: فيعرض التطبيق الرئيسي حينها شاشات الطلاب فقط، ويسجّل المدرّسون الدخول إلى تطبيق العاملين برقم الجوال الذي أضفتهم به، وتصل إشعارات المدرّسين إلى تطبيق العاملين.

## بداية جيدة

- اتفق على نصيب كل مدرّس قبل أن ينشر دورته الأولى.
- دوّن ما تراجعه في **دورات للمراجعة**، ليعرف المدرّسون ما يرسلونه.
- اقرأ **كشوف المدرّسين** كل شهر قبل أن تدفع لمدرّسيك.

الدليل: [Yallapp Studio](/docs/yallapp-studio).`,
          tr: `Çok eğitmenli bir akademi, kursları birkaç eğitmenden gelen bir Yallapp Studio projesidir. Paneli **Kurslar**, **Paketler** ve **Siparişler**'in yanına **Eğitmenler**, **İncelenecek kurslar** ve **Eğitmen dökümleri**'ni ekler.

![Eğitmenler sayfası](/community/starter/teachers-teachers.jpg)

## Eğitmenler

**Eğitmenler**'de **Eğitmen ekle**'yi seçin. Her eğitmen uygulamaya kendi numarasıyla giriş yapar. Her biri için yüzde olarak payını belirlersiniz: akademi bunu eğitmen eğitmen belirler, varsayılan bir değer yoktur. Payları kendi kurslarının satışlarındandır ve onlara ödemeyi siz kendiniz yaparsınız. Bir eğitmeni öne çıkararak ilk sırada gösterebilir ya da askıya alabilirsiniz.

İzin verdiğinizde öğrenciler uygulamadan eğitmen olmak için başvurabilir. Başvuruları yanıtınızı bekler ve sayfanın üstündeki **Bekleyen başvurular** onları sayar.

## Bir kurs nasıl yapılır

Eğitmenlerin uygulamada profilleri, kursları ve her kursun bölümleri ile dersleri için kendi sekmeleri vardır: bir video bağlantısı, yüklenmiş bir video ya da PDF veya metin. Bir kurs hazır olduğunda incelemeye gönderirler. **İncelenecek kurslar**'da onu yayınlarsınız ya da eğitmenin okuyacağı bir notla geri gönderirsiniz. Eğitmenler öğrencilerinin sorularını kendi adlarıyla yanıtlar ve bu ayki, geçen ayki ve bu yılki kazançlarını görür.

## Dökümler

**Eğitmen dökümleri**, kuponlar ve iadelerden sonra ödenmiş siparişlerden her eğitmenin herhangi bir dönemdeki kazancını ve borçlu olunanı gösterir. Bir eğitmenin bir paketteki payı, paketin kursların kendi fiyatlarına göre bölünen kısmıdır.

## Öğrenciler için

Öğrenciler eğitmenleri arama ve konuyla bulur; öne çıkan eğitmenler önce gelir. Bir eğitmenin sayfasında kursları, öğrencileri, takipçileri ve değerlendirmeleri vardır. Öğrenciler bir eğitmeni takip eder, böylece yeni kurslar onlara bildirim olarak gelir; ve bir eğitmeni kurslarından birinde bir kez değerlendirir.

## Personel uygulaması

Eğitmenler, öğrenci uygulamasının yanında, uygulamanızın adı ve ardından Staff kelimesiyle anılan kendilerine ait ikinci bir uygulamada çalışabilir. **Personeliniz nerede çalışır** altında **Personel uygulamasında (paketinizde)** ya da ana uygulamayı seçin. Yeni projeler paketle başlar: ana uygulama o zaman yalnızca öğrenci ekranlarını gösterir, eğitmenler personel uygulamasına onları eklediğiniz cep numarasıyla giriş yapar ve eğitmenlerin bildirimleri personel uygulamasına gider.

## İyi bir başlangıç

- İlk kurslarını yayınlamadan önce her eğitmenin payını kararlaştırın.
- Eğitmenler ne göndereceklerini bilsin diye **İncelenecek kurslar**'da neleri kontrol ettiğinizi yazın.
- Eğitmenlerinize ödeme yapmadan önce her ay **Eğitmen dökümleri**'ni okuyun.

Rehber: [Yallapp Studio](/docs/yallapp-studio).`,
        },
      },
      {
        key: "school-parents-and-check-in",
        title: { en: "A school app: people, parents and gate check-in", ar: "تطبيق المدرسة: الأشخاص وأولياء الأمور والحضور عند البوابة", tr: "Bir okul uygulaması: kişiler, veliler ve kapıda giriş-çıkış" },
        body: {
          en: `A school's app is a Yallapp Studio project for students, parents, teachers and staff, each seeing their own part: the timetable, homework, grades, attendance, exams, the calendar and the school's news.

## People

On **People**, add your students with **Add a student**, and your parents, teachers and staff. Each signs in to the app with the number (or email) you add there: students and parents see the school, teachers also get the Classroom tab, and staff the Staff tab.

![The People page](/community/starter/school-school-people.jpg)

## The parent's area

Parents get a Parent tab that only parents ever see. One account holds all their children, with a switcher, and each child's day at a glance: checked in and out, today's lessons, homework due, the latest grades, behaviour, the bus and what's coming on the calendar. Parents also find the fees and receipts, the teachers' reports the school shared, and messages with the teachers when the school allows them.

- **Permission slips**: the school sends one to a class, a grade or the whole school, and parents sign yes or no in the app until its due date.
- **Absence excuses**: parents send the days, the reason and a photo or PDF; an accepted excuse makes those days excused.
- Pick-up: parents list who may pick their child up and can add a one-day note. The school sees the day's notes under **Pick-up today**.

## Check-in at the gate

On **Check-in**, see who came in and who left: students, teachers and staff check in and out from the app. In **Check-in settings**, the school chooses how: with the gate's code, inside the school's area, or both. **Gate screen** shows a QR code and its six digits, new every 30 seconds, so a photo of an old code doesn't work; people type the six digits in the app. With the school's area, the phone's location is read only when checking in.

![The Check-in page](/community/starter/school-school-checkin.jpg)

The page shows the day by role and class: in, late, not in yet, left, absent, excused or on leave. Parents are notified when their child checks in and out, and when they're late or leave early. **Month's report** gives each person's month, with a CSV file, and **Correct this day** lets the office fix a day, with a reason kept on it. The class register teachers take in their lessons stays as it is, shown next to each student.

Guide: [Yallapp Studio](/docs/yallapp-studio).`,
          ar: `تطبيق المدرسة مشروع في Yallapp Studio للطلاب وأولياء الأمور والمعلّمين والموظفين، يرى كلٌّ منهم الجزء الخاص به: الجدول، والواجبات، والدرجات، والحضور، والامتحانات، والتقويم، وأخبار المدرسة.

## الأشخاص

في **الأشخاص**، أضف طلابك عبر **إضافة طالب**، وأولياء الأمور والمعلّمين والموظفين. ويسجّل كلٌّ منهم الدخول إلى التطبيق بالرقم (أو البريد الإلكتروني) الذي تضيفه هناك: فيرى الطلاب وأولياء الأمور المدرسة، ويحصل المعلّمون أيضًا على تبويب الفصل، والموظفون على تبويب الموظفين.

![صفحة الأشخاص](/community/starter/school-school-people.jpg)

## مساحة ولي الأمر

يحصل أولياء الأمور على تبويب خاص لا يراه أحد سواهم. ويضم حساب واحد كل أبنائهم، مع إمكانية التبديل بينهم، ويوم كل ابن في لمحة: الدخول والخروج، ودروس اليوم، والواجبات المستحقة، وآخر الدرجات، والسلوك، والحافلة، وما هو قادم في التقويم. ويجد أولياء الأمور أيضًا الرسوم والإيصالات، وتقارير المعلّمين التي شاركتها المدرسة، والرسائل مع المعلّمين حين تسمح المدرسة بها.

- **أذونات الموافقة**: ترسلها المدرسة إلى فصل أو صف أو المدرسة كلها، ويوقّع أولياء الأمور بالموافقة أو الرفض في التطبيق حتى تاريخ استحقاقها.
- **أعذار الغياب**: يرسل أولياء الأمور الأيام والسبب وصورة أو ملف PDF؛ والعذر المقبول يجعل تلك الأيام بعذر.
- الاستلام: يحدد أولياء الأمور من يحق له استلام ابنهم، ويمكنهم إضافة ملاحظة ليوم واحد. وترى المدرسة ملاحظات اليوم تحت **الاستلام اليوم**.

## الحضور عند البوابة

في **الحضور والانصراف**، اعرف من دخل ومن خرج: يسجّل الطلاب والمعلّمون والموظفون دخولهم وخروجهم من التطبيق. وفي **إعدادات الحضور**، تختار المدرسة الطريقة: برمز البوابة، أو داخل نطاق المدرسة، أو بكليهما. وتعرض **شاشة البوابة** رمز QR وأرقامه الستة، ويتجدد كل 30 ثانية، فلا تنفع صورة لرمز قديم؛ ويكتب الأشخاص الأرقام الستة في التطبيق. ومع نطاق المدرسة، لا يُقرأ موقع الهاتف إلا عند تسجيل الدخول.

![صفحة الحضور والانصراف](/community/starter/school-school-checkin.jpg)

تعرض الصفحة اليوم حسب الدور والفصل: حاضر، أو متأخر، أو لم يصل بعد، أو غادر، أو غائب، أو بعذر، أو في إجازة. ويُبلَّغ أولياء الأمور حين يدخل ابنهم ويخرج، وحين يتأخر أو يغادر مبكرًا. ويعطي **تقرير الشهر** شهر كل شخص مع ملف CSV، ويتيح **تصحيح هذا اليوم** للإدارة تصحيح يوم، مع حفظ السبب عليه. ويبقى سجل الحضور الذي يأخذه المعلّمون في حصصهم كما هو، معروضًا بجانب كل طالب.

الدليل: [Yallapp Studio](/docs/yallapp-studio).`,
          tr: `Bir okulun uygulaması; öğrenciler, veliler, öğretmenler ve personel için, her birinin kendi bölümünü gördüğü bir Yallapp Studio projesidir: ders programı, ödevler, notlar, devam, sınavlar, takvim ve okulun haberleri.

## Kişiler

**Kişiler**'de öğrencilerinizi **Öğrenci ekle** ile, velilerinizi, öğretmenlerinizi ve personelinizi de ekleyin. Her biri uygulamaya orada eklediğiniz numarayla (ya da e-postayla) giriş yapar: öğrenciler ve veliler okulu görür, öğretmenler ayrıca Sınıf sekmesini, personel de Personel sekmesini alır.

![Kişiler sayfası](/community/starter/school-school-people.jpg)

## Velinin alanı

Veliler, yalnızca velilerin gördüğü bir Veli sekmesi alır. Tek bir hesap, aralarında geçiş yapılabilen tüm çocuklarını ve her çocuğun gününü bir bakışta tutar: giriş ve çıkış, bugünün dersleri, teslimi gelen ödevler, son notlar, davranış, servis ve takvimde yaklaşanlar. Veliler ayrıca ücretleri ve makbuzları, okulun paylaştığı öğretmen raporlarını ve okul izin verdiğinde öğretmenlerle mesajları bulur.

- **İzin formları**: okul bir sınıfa, bir sınıf düzeyine ya da tüm okula gönderir; veliler son tarihe kadar uygulamada evet ya da hayır diye imzalar.
- **Devamsızlık mazeretleri**: veliler günleri, nedeni ve bir fotoğraf ya da PDF gönderir; kabul edilen bir mazeret o günleri mazeretli yapar.
- Teslim alma: veliler çocuklarını kimin alabileceğini listeler ve bir günlük not ekleyebilir. Okul günün notlarını **Bugün teslim alma** altında görür.

## Kapıda giriş-çıkış

**Giriş-çıkış**'ta kimin girip kimin çıktığını görün: öğrenciler, öğretmenler ve personel uygulamadan giriş ve çıkış yapar. **Giriş ayarları**'nda okul nasıl yapılacağını seçer: kapının koduyla, okulun alanı içinde ya da ikisiyle. **Kapı ekranı** bir QR kodu ve altı hanesini gösterir; her 30 saniyede yenilenir, bu yüzden eski bir kodun fotoğrafı işe yaramaz; kişiler altı haneyi uygulamaya yazar. Okulun alanıyla, telefonun konumu yalnızca giriş yapılırken okunur.

![Giriş-çıkış sayfası](/community/starter/school-school-checkin.jpg)

Sayfa günü role ve sınıfa göre gösterir: içeride, geç, henüz gelmedi, çıktı, devamsız, mazeretli ya da izinli. Veliler, çocukları giriş ve çıkış yaptığında, geç kaldığında ya da erken çıktığında bildirim alır. **Aylık rapor** her kişinin ayını bir CSV dosyasıyla verir; **Bu günü düzelt** ise idarenin bir günü, nedeni üzerinde saklanarak düzeltmesini sağlar. Öğretmenlerin derslerinde aldığı sınıf yoklaması olduğu gibi kalır ve her öğrencinin yanında gösterilir.

Rehber: [Yallapp Studio](/docs/yallapp-studio).`,
        },
      },
      {
        key: "school-bus-and-staff",
        title: { en: "The school bus and your staff", ar: "الحافلة المدرسية وموظفوك", tr: "Okul servisi ve personeliniz" },
        body: {
          en: `## Buses & routes

On **Buses & routes**, select **Add a route** for each route: its name, the bus with its plate and seats, a driver and a supervisor from your teachers and staff, and its stops in order on the map, from a pasted maps link or coordinates, each with a time on the morning and the afternoon trip. Then put the students on their stop, a whole class at a time if you like, within the bus's seats.

![Buses & routes](/community/starter/school-school-bus.jpg)

The driver starts each trip in the app. While the trip's screen is open, the phone sends the bus's position, and it's forgotten when the trip ends. The driver or the supervisor marks each student as boarded, got off or absent. Parents follow the bus live on the map with their child's stop and how soon the bus gets there, and they're notified when the bus is near (in minutes or a distance, as the school chooses) and when their child gets on and off. **Buses on the map** shows you the buses running now, and each trip keeps its history.

## Staff

**Staff** lists everyone who works at the school, teachers and other staff, with their jobs and hours, and whether they're in today. Add them on **People**, or with **Add a member of staff**.

![The Staff page](/community/starter/school-school-staff.jpg)

Teachers and staff ask for leave in the app: sick, annual or other, with the days, a note and a photo or PDF of a document. Under **Leave requests**, approve or refuse each one with a note; they're told in the app, and approved days count as on leave. The school can also post news for teachers and staff only, which students and parents never see.

**Salaries** records pay by hand: each person's salary and allowances, the month's payslips, and each payment written down as paid in cash or by bank transfer. Nothing moves money through Yallapp. Each person sees their own payslip as a PDF in the app.

## The staff app

Teachers and staff can work in a second app, your app's name followed by Staff, next to the students' and parents' app. Under **Where your staff work**, choose **In the staff app (in your bundle)** or the main app. New projects start in the bundle: the main app is then for students and parents only, and the staff sign in to the staff app with the mobile number you added them with.

## Before the first day

- Add every route and its stops, and check them on the map.
- Ask each driver to start one practice trip.
- Tell parents to turn on notifications, so the bus's messages reach them.

Guide: [Yallapp Studio](/docs/yallapp-studio).`,
          ar: `## الحافلات وخطوطها

في **الحافلات وخطوطها**، اختر **إضافة خط** لكل خط: اسمه، والحافلة برقم لوحتها ومقاعدها، وسائق ومشرف من معلّميك وموظفيك، ومحطاته بالترتيب على الخريطة، من رابط خرائط ملصوق أو من إحداثيات، لكلٍّ منها موعد في رحلة الصباح ورحلة بعد الظهر. ثم ضع الطلاب على محطاتهم، فصلًا كاملًا في كل مرة إن شئت، في حدود مقاعد الحافلة.

![الحافلات وخطوطها](/community/starter/school-school-bus.jpg)

يبدأ السائق كل رحلة من التطبيق. وما دامت شاشة الرحلة مفتوحة، يرسل الهاتف موقع الحافلة، ويُنسى الموقع حين تنتهي الرحلة. ويسجّل السائق أو المشرف كل طالب: صعد، أو نزل، أو غائب. ويتابع أولياء الأمور الحافلة مباشرة على الخريطة مع محطة ابنهم والوقت المتبقي لوصول الحافلة إليها، ويُبلَّغون حين تقترب الحافلة (بالدقائق أو بالمسافة، كما تختار المدرسة) وحين يصعد ابنهم وينزل. وتعرض لك **الحافلات على الخريطة** الحافلات التي تسير الآن، وتحتفظ كل رحلة بسجلها.

## الموظفون

تسرد **الموظفون** كل من يعمل في المدرسة، معلّمين وموظفين آخرين، مع وظائفهم وساعات عملهم، وهل حضروا اليوم. أضفهم في **الأشخاص**، أو عبر **إضافة موظف**.

![صفحة الموظفين](/community/starter/school-school-staff.jpg)

يطلب المعلّمون والموظفون الإجازة من التطبيق: مرضية أو سنوية أو غيرها، مع الأيام وملاحظة وصورة أو ملف PDF لمستند. وتحت **طلبات الإجازة**، وافق على كل طلب أو ارفضه مع ملاحظة؛ فيُبلَّغون في التطبيق، وتُحسب الأيام الموافق عليها إجازة. ويمكن للمدرسة أيضًا نشر أخبار للمعلّمين والموظفين فقط، لا يراها الطلاب ولا أولياء الأمور أبدًا.

وتسجّل **الرواتب** الأجور يدويًا: راتب كل شخص وبدلاته، وقسائم رواتب الشهر، وكل دفعة تُدوَّن على أنها دُفعت نقدًا أو بتحويل بنكي. ولا تنتقل أي أموال عبر Yallapp. ويرى كل شخص قسيمة راتبه بصيغة PDF في التطبيق.

## تطبيق العاملين

يمكن للمعلّمين والموظفين العمل في تطبيق ثانٍ، يحمل اسم تطبيقك متبوعًا بكلمة Staff، بجانب تطبيق الطلاب وأولياء الأمور. وتحت **العاملين عندك بيشتغلوا فين**، اختر **في تطبيق العاملين (في باقتك)** أو التطبيق الرئيسي. وتبدأ المشاريع الجديدة في الباقة: فيصبح التطبيق الرئيسي حينها للطلاب وأولياء الأمور فقط، ويسجّل العاملون الدخول إلى تطبيق العاملين برقم الجوال الذي أضفتهم به.

## قبل اليوم الأول

- أضف كل خط ومحطاته، وتحقّق منها على الخريطة.
- اطلب من كل سائق بدء رحلة تجريبية واحدة.
- اطلب من أولياء الأمور تفعيل الإشعارات، لتصلهم رسائل الحافلة.

الدليل: [Yallapp Studio](/docs/yallapp-studio).`,
          tr: `## Servisler ve güzergâhlar

**Servisler ve güzergâhlar**'da her güzergâh için **Güzergâh ekle**'yi seçin: adı, plakası ve koltuklarıyla servis aracı, öğretmenlerinizden ve personelinizden bir şoför ve bir refakatçi ve yapıştırılmış bir harita bağlantısından ya da koordinatlardan, haritada sırasıyla durakları; her birinin sabah ve öğleden sonra seferinde bir saati olur. Ardından öğrencileri, aracın koltuk sayısı içinde, isterseniz bir seferde tüm sınıfı olmak üzere duraklarına yerleştirin.

![Servisler ve güzergâhlar](/community/starter/school-school-bus.jpg)

Şoför her seferi uygulamadan başlatır. Seferin ekranı açık olduğu sürece telefon servisin konumunu gönderir ve sefer bittiğinde konum unutulur. Şoför ya da refakatçi her öğrenciyi bindi, indi ya da yok olarak işaretler. Veliler servisi, çocuklarının durağı ve servisin oraya ne kadar sürede varacağıyla birlikte haritada canlı izler; servis yaklaştığında (okulun seçtiği gibi dakika ya da mesafe olarak) ve çocukları bindiğinde ve indiğinde bildirim alırlar. **Haritada servisler** size şu an yolda olan servisleri gösterir ve her sefer geçmişini saklar.

## Personel

**Personel**, okulda çalışan herkesi, öğretmenleri ve diğer personeli, görevleri ve saatleriyle ve bugün gelip gelmedikleriyle listeler. Onları **Kişiler**'de ya da **Personel ekle** ile ekleyin.

![Personel sayfası](/community/starter/school-school-staff.jpg)

Öğretmenler ve personel uygulamadan izin ister: hastalık, yıllık ya da diğer; günler, bir not ve bir belgenin fotoğrafı ya da PDF'iyle. **İzin talepleri** altında her birini bir notla onaylayın ya da reddedin; kendilerine uygulamada bildirilir ve onaylanan günler izinli sayılır. Okul ayrıca yalnızca öğretmenler ve personel için, öğrencilerin ve velilerin asla görmediği haberler paylaşabilir.

**Maaşlar** ödemeleri elle kaydeder: her kişinin maaşı ve ek ödemeleri, ayın bordroları ve nakit ya da banka havalesiyle ödendi olarak yazılan her ödeme. Yallapp üzerinden hiçbir para hareket etmez. Her kişi kendi bordrosunu uygulamada PDF olarak görür.

## Personel uygulaması

Öğretmenler ve personel, öğrenci ve veli uygulamasının yanında, uygulamanızın adı ve ardından Staff kelimesiyle anılan ikinci bir uygulamada çalışabilir. **Personeliniz nerede çalışır** altında **Personel uygulamasında (paketinizde)** ya da ana uygulamayı seçin. Yeni projeler paketle başlar: ana uygulama o zaman yalnızca öğrenciler ve veliler içindir ve personel, personel uygulamasına onları eklediğiniz cep numarasıyla giriş yapar.

## İlk günden önce

- Her güzergâhı ve duraklarını ekleyin ve haritada kontrol edin.
- Her şoförden bir deneme seferi başlatmasını isteyin.
- Servisin mesajları ulaşsın diye velilerden bildirimleri açmalarını isteyin.

Rehber: [Yallapp Studio](/docs/yallapp-studio).`,
        },
      },
    ],
    quiz: [
      {
        prompt: { en: "What does a student need to get a course's certificate?", ar: "ماذا يحتاج الطالب للحصول على شهادة الدورة؟", tr: "Bir öğrencinin bir kursun sertifikasını alması için ne gerekir?" },
        options: [
          { en: "To complete every lesson and pass every quiz", ar: "أن يُتمّ كل الدروس وينجح في كل الاختبارات", tr: "Tüm dersleri tamamlamak ve tüm sınavları geçmek" },
          { en: "To watch the first lesson only", ar: "أن يشاهد الدرس الأول فقط", tr: "Yalnızca ilk dersi izlemek" },
          { en: "To pay a certificate fee", ar: "أن يدفع رسوم الشهادة", tr: "Bir sertifika ücreti ödemek" },
        ],
        answer: 0,
      },
      {
        prompt: { en: "With card payments, how does the iPhone app show paid courses?", ar: "مع الدفع بالبطاقة، كيف يعرض تطبيق iPhone الدورات المدفوعة؟", tr: "Kartla ödemede iPhone uygulaması ücretli kursları nasıl gösterir?" },
        options: [
          { en: "With a card payment button", ar: "مع زر للدفع بالبطاقة", tr: "Kartla ödeme düğmesiyle" },
          { en: "With no purchase buttons", ar: "دون أي أزرار شراء", tr: "Hiçbir satın alma düğmesi olmadan" },
          { en: "As free courses", ar: "كدورات مجانية", tr: "Ücretsiz kurslar olarak" },
        ],
        answer: 1,
      },
      {
        prompt: {
          en: "In an academy with many teachers, what happens to a course a teacher sends for review?",
          ar: "في أكاديمية بمدرّسين كثيرين، ماذا يحدث للدورة التي يرسلها المدرّس للمراجعة؟",
          tr: "Çok eğitmenli bir akademide bir eğitmenin incelemeye gönderdiği kursa ne olur?",
        },
        options: [
          { en: "It's published at once", ar: "تُنشر فورًا", tr: "Hemen yayınlanır" },
          { en: "You publish it, or return it with a note, on Courses to review", ar: "تنشرها أو تعيدها مع ملاحظة في «دورات للمراجعة»", tr: "İncelenecek kurslar'da onu yayınlar ya da bir notla geri gönderirsiniz" },
          { en: "It's deleted", ar: "تُحذف", tr: "Silinir" },
        ],
        answer: 1,
      },
      {
        prompt: { en: "How often does the gate screen's code change?", ar: "كل كم يتغيّر رمز شاشة البوابة؟", tr: "Kapı ekranının kodu ne sıklıkla değişir?" },
        options: [
          { en: "Every 30 seconds", ar: "كل 30 ثانية", tr: "Her 30 saniyede" },
          { en: "Once a day", ar: "مرة في اليوم", tr: "Günde bir kez" },
          { en: "Never", ar: "لا يتغيّر أبدًا", tr: "Hiçbir zaman" },
        ],
        answer: 0,
      },
      {
        prompt: { en: "Who follows the school bus live on the map with their child's stop?", ar: "من يتابع الحافلة المدرسية مباشرة على الخريطة مع محطة ابنه؟", tr: "Okul servisini çocuğunun durağıyla birlikte haritada canlı kim izler?" },
        options: [
          { en: "Only the driver", ar: "السائق فقط", tr: "Yalnızca şoför" },
          { en: "The child's parents", ar: "أولياء أمر الطالب", tr: "Çocuğun velileri" },
          { en: "Every app user", ar: "كل مستخدمي التطبيق", tr: "Uygulamanın tüm kullanıcıları" },
        ],
        answer: 1,
      },
    ],
  },
];
