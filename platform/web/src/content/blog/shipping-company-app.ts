import type { BlogPost } from "./types";

/** 322 What a courier or shipping company's app has to do for its customers, its couriers and its office, what to ask before choosing one, and how it is made in Yallapp Studio. */
export const shippingCompanyApp: BlogPost = {
  slug: "shipping-company-app",
  published: "2026-12-31",
  screen: "delivery-shipment",
  related: ["/solutions/delivery", "/yallapp-studio/delivery", "/docs/yallapp-courier", "/docs/yallapp-studio", "/pricing", "/demo/studio"],
  text: {
    en: {
      title: "Courier company app: what it needs and how to start",
      metaTitle: "An app for your courier company: what it needs",
      description: "What a courier company app needs: sending and tracking for customers, jobs and cash for couriers, prices and dispatch for the office, and what to ask first.",
      keyword: "courier company app",
      intro:
        "A courier company app needs three parts that work together: one where customers send and follow parcels, one where couriers take jobs and mark each step, and a dashboard where your office sets prices and gives out the work. Yallapp Studio makes all three for your company, under its own name. You don't need a website.",
      body: `## What does a courier company app need?

A small courier company can run on phone calls. They grow with the parcels, and they are always the same three: where is my parcel, what is the address, is the job done? An app answers each in its own place:

- **The customers' app**: send a parcel, see the price before confirming, follow it to the door.
- **The couriers' app**: the job, the way there, the cash to collect and the next button to tap.
- **The office's dashboard**: every shipment and every courier on duty.

Before you compare products, decide four things:

1. **How you price a delivery**: one price, by distance or by area.
2. **How customers pay**: in cash to the courier, by card, or both.
3. **Who gives out the jobs**: your team, or the first courier who accepts.
4. **How much customers see**: only the parcel's stages, or also the courier on a map.

## The customers' app: send a parcel and follow it

Sending a parcel takes five answers: the service, the pickup, the drop-off, the recipient and what's inside. The addresses are the hard part. In an app made with Yallapp, people search for a place by its name, tap **My location** or paste a maps link.

The price shows while they type, worked out by your rule. Then they pay in cash to the courier or by card. Card payments go through your own account with iyzico, Kashier, Fawaterk, Stripe or PayPal, and Yallapp takes no share: see [Card payments](/docs/card-payments).

They get a notification when the parcel is picked up, on the way and delivered. Every shipment stays under **My shipments**, where they can pay for one or cancel it.

## The couriers' app: jobs, steps and cash

A courier reads the screen in the street, so it should show little. With Yallapp, couriers:

- go on and off duty with one switch;
- see the jobs waiting and their own;
- mark each step: picked up, on the way, delivered, or couldn't deliver, with the reason;
- see the cash to collect on the job;
- call the sender or the receiver, and open directions in their maps app;
- hear about new jobs through notifications.

Ask about the "couldn't deliver" step in any app you look at. A reason tells the office what to do next. No reason means another phone call.

## The office: shipments, couriers and prices

**Shipments** lists every parcel sent from the app. You give one to a courier, move it to its next stage or cancel it. On **Couriers** you add people by mobile number or email and see who is on duty. **Delivery settings** holds your prices:

- **One price** for every delivery.
- **By distance**: a start price, a price per kilometre, and if you like a lowest price and a furthest distance.
- **By area**: each area you deliver to has its price.

A service, such as same-day or documents, can add its own amount to any of these.

> Distance is measured in a straight line between the two places, not along the road. Set your price per kilometre with that in mind.

Away from the desk, [Yallapp Business](/docs/yallapp-business), our app for owners, shows the shipments waiting and lets you give one to a courier from your phone, the closest on duty first.

## Should couriers use Yallapp Courier or an app of your own?

You choose in **Delivery settings**. Both do the same job.

**[Yallapp Courier](/yallapp-courier)** is our own app for couriers, shared by the companies on Yallapp that choose it. You add a courier, they download it, sign in with a code and pick your company. They see your name, your logo and your jobs only. You build and publish nothing for them. It is on Google Play now, and it's coming to the App Store.

**A courier app of your own** has your company's name and icon. It's built and published next to your customers' app, with its own store page. It depends on your plan.

Your customers' app never shows the couriers' screens. The steps for each side are in [Yallapp Courier for your couriers](/docs/yallapp-courier).

## When does the customer see the courier on the map?

Only while the parcel is on the way and the courier has the job open on their screen. The last position stays for 10 minutes. Nothing is shared when the courier's app is closed. The stages work without the map, and you can choose to show them alone.

Tell both sides before you launch: couriers are seen during a delivery and not after it, and the dot can stop while the parcel is still coming. It isn't a tool for watching staff all day. If that's what you need, look for a different product.

## What should you ask before you choose a system?

Ask these of any system, ours included:

- **Whose accounts?** With Yallapp, the app is published in your own Google Play and Apple accounts.
- **Is there a share of each delivery?** Yallapp takes none.
- **What is the cash on the job for?** In Yallapp it is the price of the delivery. If you also collect the price of the goods and pay it to shops, ask us before you start.
- **How does a parcel travel?** What we describe here goes from one door to another with one courier. For sorting centres, barcodes or several couriers per parcel, ask first.
- **What if the plan ends?** The app is paused until you renew.

A shop that brings its own orders to its customers may only need a [store app](/solutions/store). Food from many restaurants is another kind of project: see [the multi-vendor story](/yallapp-studio/multi-vendor).

## How do you start, and what do you pay for?

1. Look at the [Studio demo](/demo/studio), or read a parcel's day in [the delivery story](/yallapp-studio/delivery).
2. In Studio, choose **New project**, then **Delivery and couriers company**. Start from our demo, Sahm Express, or a blank page.
3. Set your prices, services and ways to pay in **Delivery settings**.
4. Choose where your couriers work, and add them.
5. Open your [developer accounts](/docs/developer-accounts) early: Google's and Apple's checks can take from a day to a few weeks.
6. Once your plan is active, send a test parcel yourself and have a courier deliver it.

A delivery app is a project in Yallapp Studio and needs the Studio App Business plan. You can design and try it before you choose a plan; publishing needs one. The fees for the Google and Apple accounts are paid to them, not to us. The prices are on [Pricing](/pricing).`,
      faq: [
        { q: "How much does a courier company app cost?", a: "You pay for a Yallapp Studio plan; delivery companies need Studio App Business. The Google Play and Apple developer accounts are paid to Google and Apple. The current prices are on our pricing page." },
        { q: "Do my couriers need an app of their own?", a: "No. They can work in Yallapp Courier, our app for the couriers of every company on Yallapp that chooses it, or in a courier app under your company's name. You choose in Delivery settings." },
        { q: "Can customers pay in cash?", a: "Yes. You can take cash to the courier, card payments into your own account, or both. The courier sees the amount to collect on the job." },
        { q: "Does the customer see the courier all the time?", a: "No. The courier is on the map only while the parcel is on the way and the job is open on their screen. The last position is shown for 10 minutes." },
        { q: "Do I need a website?", a: "No. A delivery company's shipments, couriers and prices are all managed in the project's dashboard." },
      ],
    },
    ar: {
      title: "برنامج شركة شحن وتوصيل: ما الذي تحتاج إليه، وكيف تبدأ؟",
      metaTitle: "برنامج شركة شحن وتوصيل: ما الذي تحتاج إليه؟",
      description: "ما الذي يحتاج إليه برنامج شركة شحن وتوصيل: تطبيق للعميل، وتطبيق للمندوب، ولوحة للأسعار وتوزيع الشحنات، مع أسئلة تطرحها قبل أن تختار وخطوات البدء.",
      keyword: "برنامج شركة شحن وتوصيل",
      intro:
        "يتكوّن أي برنامج شركة شحن وتوصيل من ثلاثة أجزاء تعمل معًا: تطبيق يرسل منه العميل طرده ويتابعه، وتطبيق يستلم فيه المندوب المهام ويسجّل كل خطوة، ولوحة تحكم يحدّد فيها المكتب الأسعار ويوزّع الشحنات. ويمكنك أن تصنعها كلها باسم شركتك في Yallapp Studio، دون أن يكون لديك موقع إلكتروني.",
      body: `## ما الذي يحتاج إليه برنامج شركة شحن وتوصيل؟

تستطيع شركة صغيرة أن تعمل بالمكالمات ومجموعة على WhatsApp. لكن المكالمات تزيد كلما زادت الشحنات، وهي دائمًا المكالمات الثلاث نفسها: العميل يسأل أين طرده، والمندوب يسأل عن العنوان، والمكتب يسأل هل سُلّمت الشحنة.

والتطبيق يجيب عن كلٍّ منها في مكانها:

- **تطبيق العميل**: يرسل الطرد، ويعرف السعر قبل أن يؤكّد، ويتابعه حتى الباب.
- **تطبيق المندوب**: المهمة، والطريق إليها، والمبلغ المطلوب تحصيله، والزر التالي.
- **لوحة المكتب**: كل الشحنات، وكل من في الخدمة من المناديب.

وقبل أن تقارن بين البرامج، احسم أربعة أمور يتوقف عليها كل ما بعدها:

1. **كيف تسعّر التوصيل؟** سعر واحد، أو حسب المسافة، أو حسب المنطقة.
2. **كيف يدفع العميل؟** نقدًا للمندوب، أو بالبطاقة، أو بالطريقتين.
3. **من يوزّع المهام؟** فريقك، أو يأخذها أول مندوب يقبلها.
4. **ماذا يرى العميل؟** مراحل الطرد فقط، أو المندوب على الخريطة أيضًا.

## تطبيق العميل: إرسال الطرد وتتبّعه

يحتاج إرسال الطرد إلى خمس إجابات: الخدمة، ومكان الاستلام، ومكان التسليم، والمستلم، وما في الطرد. وأصعبها العنوان، فانتبه إلى الطريقة التي يسأل بها أي تطبيق عنه. في التطبيق المصنوع على Yallapp يبحث العميل عن المكان باسمه، أو يضغط **موقعي**، أو يلصق رابط الخرائط الذي وصله على WhatsApp.

ويظهر السعر أثناء الكتابة محسوبًا بقاعدتك أنت. ثم يدفع العميل نقدًا للمندوب أو بالبطاقة. وتمرّ مدفوعات البطاقة عبر حسابك لدى Kashier أو Fawaterk في مصر، أو Stripe أو PayPal أو iyzico، ولا يأخذ Yallapp منها شيئًا: اطّلع على [المدفوعات بالبطاقة](/docs/card-payments).

ويصل إلى العميل إشعار حين يُستلم الطرد، وحين يصبح في الطريق، وحين يُسلَّم. وتبقى كل شحناته تحت **شحناتي**، ومنها يدفع قيمة شحنة أو يلغيها.

## تطبيق المندوب: المهام والخطوات والتحصيل النقدي

يقرأ المندوب الشاشة وهو في الشارع، فالأفضل أن تعرض القليل: أين يذهب، وكم يحصّل، وعلى ماذا يضغط بعد ذلك. ومع Yallapp يستطيع المندوب أن:

- يبدأ دوامه وينهيه بمفتاح واحد؛
- يرى المهام المنتظرة ومهامه هو؛
- يسجّل كل خطوة: تم الاستلام، في الطريق، تم التسليم، أو تعذّر التسليم مع السبب؛
- يرى المبلغ النقدي المطلوب تحصيله في المهمة نفسها؛
- يتصل بالمرسل أو المستلم، ويفتح الاتجاهات في تطبيق الخرائط؛
- يعرف بالمهام الجديدة من الإشعارات.

واسأل عن خطوة «تعذّر التسليم» في أي تطبيق تنظر فيه. فالشحنة التي عادت مع سبب مكتوب تخبر المكتب بما عليه فعله، والتي عادت دون سبب تبدأ مكالمة جديدة.

## لوحة الإدارة: توزيع الشحنات والأسعار

تعرض صفحة **الشحنات** كل طرد أُرسل من التطبيق، فتعطيه لمندوب، أو تنقله إلى المرحلة التالية، أو تلغيه. وفي **المناديب** تضيف كل مندوب برقم الجوال أو البريد الإلكتروني وترى من في الخدمة. أما الأسعار ففي **إعدادات التوصيل**:

- **سعر واحد** لكل توصيلة.
- **حسب المسافة**: سعر بداية، وسعر لكل كيلومتر، ومعهما إن شئت أقل سعر وأبعد مسافة.
- **حسب المنطقة**: لكل منطقة سعرها، كأن تختلف المعادي عن مدينة نصر، أو شمال الرياض عن جنوبها.

ويمكن لأي خدمة، مثل التوصيل في اليوم نفسه أو توصيل المستندات، أن تضيف مبلغها إلى السعر.

> تُقاس المسافة في خط مستقيم بين المكانين، لا على الطريق. فضع هذا في حسابك وأنت تحدّد سعر الكيلومتر.

ولست مضطرًا إلى الجلوس في المكتب: يعرض لك [Yallapp Business](/docs/yallapp-business)، تطبيقنا لأصحاب الأعمال، الشحنات المنتظرة على هاتفك، وتُسندها منه إلى مندوب، ويظهر الأقرب ممن في الخدمة أولًا.

## أين يعمل المناديب: Yallapp Courier أم تطبيق باسمك؟

كلاهما يؤدي العمل نفسه، وتختار بينهما من **إعدادات التوصيل**.

**[Yallapp Courier](/yallapp-courier)** تطبيقنا الخاص بالمناديب، وتشترك فيه الشركات التي تختاره على Yallapp. تضيف المندوب، فينزّل التطبيق ويسجّل الدخول برمز ويختار شركتك، ولا يرى إلا اسمك وشعارك ومهامك. لا تبني لمناديبك شيئًا ولا تنشره. ومن يعمل مع أكثر من شركة ينتقل بينها. وهو متاح الآن على Google Play، وقريبًا على App Store.

**تطبيق مناديب خاص بك** يحمل اسم شركتك وأيقونتها، ويُبنى ويُنشر بجانب تطبيق عملائك، وله صفحته في المتجر. وهذا يعني عملًا أكثر، ويتوقف على باقتك.

وفي الحالتين لا يعرض تطبيق عملائك شاشات المندوب أبدًا. وتجد خطوات الطرفين في دليل [Yallapp Courier لمناديبك](/docs/yallapp-courier).

## متى يرى العميل موقع المندوب على الخريطة؟

فقط حين يكون الطرد في الطريق وتكون المهمة مفتوحة على شاشة المندوب. ويبقى آخر موقع ظاهرًا 10 دقائق، ولا يُشارَك أي موقع حين يكون تطبيق المندوب مغلقًا. وتستمر مراحل الطرد في العمل دون الخريطة، ويمكنك أن تكتفي بالمراحل من البداية.

أخبر الطرفين بذلك قبل الإطلاق: المندوب يُرى أثناء التوصيل لا بعده، والنقطة على خريطة العميل قد تتوقف والطرد ما زال قادمًا.

ومعنى ذلك أيضًا أنه ليس أداة لمراقبة الموظفين طوال اليوم. فإن كان هذا ما تبحث عنه، فأنت تحتاج إلى برنامج من نوع آخر.

## ماذا تسأل قبل أن تختار أي برنامج؟

اطرح هذه الأسئلة على أي شركة، ونحن منها:

- **على حساب مَن يُنشر التطبيق؟** مع Yallapp يُنشر على حساباتك أنت لدى Google Play وApple.
- **هل تُؤخذ نسبة من كل توصيلة؟** لا يأخذ Yallapp أي نسبة.
- **ما المبلغ الذي يحصّله المندوب؟** المبلغ الظاهر في المهمة هو سعر التوصيل. فإن كنت تحصّل ثمن البضاعة أيضًا وتورّده إلى التجّار، فاكتبه احتياجًا مستقلًا واسألنا عنه قبل أن تبدأ.
- **كيف تسير الشحنة عندك؟** ما نصفه هنا ينتقل من باب إلى باب مع مندوب واحد. فإن كانت لديك مخازن فرز أو باركود أو أكثر من مندوب للشحنة الواحدة، فاسأل أولًا.
- **ماذا يحدث إن انتهت الباقة؟** يتوقف التطبيق مؤقتًا إلى أن تجدّد.

وتأكد أيضًا من أنك تحتاج إلى تطبيق شركة توصيل من الأساس. فالمتجر الذي يوصّل طلباته بنفسه قد يكفيه [تطبيق متجر](/solutions/store). أما توصيل الطعام من مطاعم كثيرة فمشروع من نوع آخر: اقرأ [قصة التطبيق متعدد المتاجر](/yallapp-studio/multi-vendor).

## كيف تبدأ، وممَّ تتكوّن التكلفة؟

1. شاهد [تجربة Studio](/demo/studio)، أو اقرأ يوم طرد واحد في [قصة التوصيل](/yallapp-studio/delivery).
2. في Studio اختر **مشروع جديد** ثم **شركة توصيل ومناديب**. وابدأ من قالب تطبيقنا التجريبي Sahm Express أو من صفحة فارغة.
3. حدّد أسعارك وخدماتك وطرق الدفع في **إعدادات التوصيل**.
4. اختر أين يعمل مناديبك، وأضفهم.
5. افتح [حسابات المطوّرين](/docs/developer-accounts) مبكرًا، فقد تستغرق مراجعات Google وApple من يوم إلى بضعة أسابيع.
6. بعد تفعيل باقتك، أرسل بنفسك طردًا تجريبيًا واطلب من أحد مناديبك أن يوصّله.

تطبيق التوصيل مشروع في Yallapp Studio، ويحتاج إلى باقة Studio App Business. ويمكنك أن تصمّمه وتجرّبه قبل أن تختار باقة، أما النشر فيحتاج إليها. ورسوم حسابات Google وApple تُدفع إليهما لا إلينا. وتجد الأسعار في صفحة [الأسعار](/pricing).`,
      faq: [
        { q: "كم تكلفة برنامج شركة شحن وتوصيل؟", a: "مع Yallapp تدفع مقابل باقة من باقات Yallapp Studio، وتحتاج شركات التوصيل إلى باقة Studio App Business. أما رسوم حسابات المطوّرين فتُدفع إلى Google وApple. وتجد الأسعار الحالية في صفحة الأسعار." },
        { q: "هل يحتاج مناديبي إلى تطبيق خاص بهم؟", a: "لا. يمكنهم العمل في Yallapp Courier، تطبيقنا لمناديب الشركات التي تختاره على Yallapp، أو في تطبيق مناديب باسم شركتك. وتختار ذلك من إعدادات التوصيل." },
        { q: "هل يمكن الدفع نقدًا عند التسليم؟", a: "نعم. تختار النقد للمندوب، أو البطاقة إلى حسابك، أو الطريقتين معًا. ويرى المندوب المبلغ المطلوب تحصيله في المهمة." },
        { q: "هل يرى العميل المندوب طوال الوقت؟", a: "لا. يظهر على الخريطة فقط حين يكون الطرد في الطريق وتكون المهمة مفتوحة على شاشة المندوب. ويبقى آخر موقع ظاهرًا 10 دقائق." },
        { q: "هل أحتاج إلى موقع إلكتروني؟", a: "لا. تُدار الشحنات والمناديب والأسعار كلها من لوحة تحكم المشروع." },
      ],
    },
    tr: {
      title: "Kurye takip uygulaması: kurye firmaları için rehber",
      metaTitle: "Kurye takip uygulaması: firmanız için rehber",
      description: "Kurye firmanız için uygulama seçmeden önce: müşteri, kurye ve ofis tarafında neler olmalı, konum ne zaman görünür, neyi sormalı ve nasıl başlamalısınız.",
      keyword: "kurye takip uygulaması",
      intro:
        "İyi bir kurye takip uygulaması üç tarafı birbirine bağlar: paket gönderen müşteriyi, işi alan kuryeyi ve işleri dağıtan ofisi. Yallapp Studio'da kurye firmanız için bunların üçünü de kendi adınızla yaparsınız; web siteniz olması gerekmez. Müşteri paketini aşama aşama izler, paket yoldayken kuryeyi haritada görür.",
      body: `## Kurye takip uygulaması neyi takip eder?

"Kurye takip" denince iki ayrı ihtiyaç anlaşılır. Biri personel takibidir: kurye gün boyu nerede? Diğeri teslimat takibidir: bu paket nerede, kimde, ne zaman teslim edildi? Bu yazı ikincisini anlatır. Yallapp'te konum yalnızca paket yoldayken paylaşılır. Kuryeyi gün boyu izleyen bir araç arıyorsanız size başka bir ürün gerekir.

Teslimat takibinde herkesin sorusu bellidir. Uygulama her birini kendi yerinde yanıtlar:

- **Müşteri uygulaması**: paketi gönderir, onaylamadan önce fiyatı görür, kapıya kadar izler.
- **Kurye uygulaması**: iş, yol, tahsil edilecek nakit ve basılacak bir sonraki düğme.
- **Ofisin paneli**: bütün gönderiler ve görevdeki bütün kuryeler.

Ürünleri karşılaştırmadan önce dört karar verin. Gerisi bunlara göre şekillenir:

1. **Teslimatı nasıl fiyatlandırıyorsunuz?** Tek fiyat, mesafeye göre ya da bölgeye göre.
2. **Müşteri nasıl ödüyor?** Kuryeye nakit, kartla ya da ikisiyle de.
3. **İşleri kim dağıtıyor?** Ekibiniz ya da kabul eden ilk kurye.
4. **Müşteri ne kadarını görüyor?** Yalnızca paketin aşamalarını ya da haritada kuryeyi de.

## Müşteri paketi nasıl gönderir ve izler?

Paket göndermek beş yanıt ister: hizmet, alış yeri, teslim yeri, alıcı ve paketin içeriği. Zor olan adrestir; bir uygulamaya bakarken önce adresi nasıl sorduğuna bakın. Yallapp ile yapılan uygulamada müşteri yeri adıyla arar, **Konumum**'a dokunur ya da WhatsApp'tan gelen harita bağlantısını yapıştırır.

Fiyat, o yazarken sizin kuralınızla hesaplanıp görünür. Ardından kuryeye nakit ya da kartla öder. Kart ödemeleri iyzico, Stripe, PayPal, Kashier veya Fawaterk'teki kendi hesabınıza geçer; Yallapp pay almaz. Ayrıntılar: [Kart ödemeleri](/docs/card-payments).

Paket alındığında, yola çıktığında ve teslim edildiğinde müşteriye bildirim gider. Bütün gönderileri **Gönderilerim**'de durur; bir gönderiyi oradan ödeyebilir ya da iptal edebilir.

## Kurye uygulamasında neler olmalı?

Kurye ekrana sokakta, iki iş arasında bakar. Ekran az şey göstermeli: nereye gideceğini, ne tahsil edeceğini, sonra neye basacağını. Yallapp'te kurye:

- tek düğmeyle göreve başlar ve görevi bitirir;
- bekleyen işleri ve kendi işlerini görür;
- her adımı işaretler: alındı, yolda, teslim edildi ya da nedeniyle birlikte teslim edilemedi;
- tahsil edilecek nakdi işin üzerinde görür;
- göndereni ya da alıcıyı arar, yol tarifini harita uygulamasında açar;
- yeni işleri bildirimle öğrenir.

Hangi uygulamaya bakarsanız bakın, "teslim edilemedi" adımını sorun. Neden yazılıysa ofis ne yapacağını bilir. Yazılı değilse yeni bir telefon görüşmesi başlar.

## Ofis: gönderiler, kuryeler ve fiyatlar

**Gönderiler**, uygulamadan gönderilen her paketi listeler. Bir paketi kuryeye verir, sonraki aşamaya geçirir ya da iptal edersiniz. **Kuryeler**'de her kuryeyi cep telefonu numarası ya da e-postayla ekler, kimin görevde olduğunu görürsünüz. Fiyatlar **Teslimat ayarları**'ndadır:

- **Tek fiyat**: her teslimat için aynı.
- **Mesafeye göre**: açılış fiyatı, kilometre başına fiyat, isterseniz en düşük fiyat ve en uzak mesafe.
- **Bölgeye göre**: her bölgenin kendi fiyatı. Örneğin Kadıköy başka, Beylikdüzü başka.

Aynı gün ya da evrak gibi bir hizmet, bu fiyatın üzerine kendi tutarını ekleyebilir.

> Mesafe, iki yer arasında kuş uçuşu ölçülür, yol üzerinden değil. Kilometre fiyatınızı belirlerken bunu hesaba katın.

Masa başında olmanız da gerekmez. İşletme sahipleri için uygulamamız [Yallapp Business](/docs/yallapp-business), bekleyen gönderileri telefonunuzda gösterir; bir gönderiyi, önce görevdeki en yakın kurye olmak üzere, oradan verirsiniz.

## Kuryeleriniz hangi uygulamada çalışmalı?

İki seçenek var ve ikisi de aynı işi görür. Seçimi **Teslimat ayarları**'nda yaparsınız.

**[Yallapp Courier](/yallapp-courier)**, kuryeler için kendi uygulamamızdır; Yallapp'te onu seçen firmalar ortak kullanır. Kuryeyi siz eklersiniz. O da uygulamayı indirir, gelen kodla giriş yapar ve firmanızı seçer. Yalnızca sizin adınızı, logonuzu ve işlerinizi görür. Kuryeleriniz için hiçbir şey derlemez, yayınlamazsınız. Birkaç firmaya çalışan kurye aralarında geçiş yapar. Şu anda Google Play'de, yakında App Store'da.

**Kendi kurye uygulamanız**, firmanızın adını ve simgesini taşır. Müşteri uygulamanızın yanında derlenip yayınlanır, mağazada kendi sayfası olur. Bakılacak bir uygulama daha demektir ve Studio paketinize bağlıdır.

İki durumda da müşteri uygulamanız kurye ekranlarını hiç göstermez. İki tarafın adımları [Kuryeleriniz için Yallapp Courier](/docs/yallapp-courier) rehberindedir.

## Müşteri kuryeyi haritada ne zaman görür?

Yalnızca paket yoldayken ve kurye o işi ekranında açık tutarken. Son konum 10 dakika kalır. Kuryenin uygulaması kapalıyken hiçbir şey paylaşılmaz. Aşamalar harita olmadan da çalışır; isterseniz baştan yalnızca aşamaları gösterirsiniz.

Uygulamayı açmadan önce bunu iki tarafa da anlatın. Kurye, teslimat sırasında göründüğünü, sonrasında görünmediğini bilsin. Müşteri de paket gelirken haritadaki noktanın durabileceğini bilsin.

## Bir sistem seçmeden önce neleri sormalısınız?

Bu soruları bize de, başkalarına da sorun:

- **Uygulama kimin hesabında yayınlanıyor?** Yallapp'te sizin Google Play ve Apple hesaplarınızda.
- **Her teslimattan pay alınıyor mu?** Yallapp almaz.
- **Kuryenin tahsil ettiği para neyin parası?** Yallapp'te işin üzerindeki tutar teslimatın fiyatıdır. Ürün bedelini de kapıda tahsil edip mağazalara ödüyorsanız bunu ayrı bir ihtiyaç olarak yazın ve başlamadan önce bize sorun.
- **Paket nasıl yol alıyor?** Burada anlattığımız, tek kuryeyle kapıdan kapıya teslimattır. Aktarma merkeziniz, barkodunuz ya da bir paket için birden fazla kuryeniz varsa önce sorun.
- **Ödemeyi bırakırsanız ne olur?** Yallapp'te siz yenileyene kadar uygulama duraklatılır.

Bir de gerçekten teslimat firması uygulamasına mı ihtiyacınız var, ona bakın. Kendi siparişini kendi götüren bir mağazaya [mağaza uygulaması](/solutions/store) yetebilir. Birçok restorandan yemek taşımak ise başka bir proje türüdür: [çok satıcılı uygulamanın hikâyesi](/yallapp-studio/multi-vendor).

## Nasıl başlarsınız, neye ödersiniz?

1. [Studio demosuna](/demo/studio) bakın ya da [teslimat hikâyesinde](/yallapp-studio/delivery) bir paketin gününü okuyun.
2. Studio'da **Yeni proje**'yi, ardından **Kargo ve kurye şirketi**'ni seçin. Demomuz Sahm Express'ten ya da boş bir sayfadan başlayın.
3. **Teslimat ayarları**'nda fiyatlarınızı, hizmetlerinizi ve ödeme yollarını belirleyin.
4. Kuryelerinizin nerede çalışacağını seçin ve onları ekleyin.
5. [Geliştirici hesaplarınızı](/docs/developer-accounts) erken açın: Google ve Apple'ın kontrolleri bir günden birkaç haftaya kadar sürebilir.
6. Studio paketiniz etkinleşince kendiniz bir deneme gönderisi oluşturun ve bir kuryenize teslim ettirin.

Teslimat uygulaması Yallapp Studio'da bir projedir ve Studio App Business paketini gerektirir. Projenizi paket seçmeden önce tasarlayıp deneyebilirsiniz; yayınlamak için paket gerekir. Google ve Apple hesaplarının ücretleri bize değil, onlara ödenir. Fiyatlar [Fiyatlar](/pricing) sayfasındadır.`,
      faq: [
        { q: "Kurye takip uygulamasının maliyeti nedir?", a: "Yallapp'te bir Yallapp Studio paketi için ödersiniz; teslimat şirketleri Studio App Business paketine ihtiyaç duyar. Geliştirici hesaplarının ücretleri Google'a ve Apple'a ödenir. Güncel fiyatlar fiyatlar sayfamızdadır." },
        { q: "Kuryelerimin kendi uygulaması olmak zorunda mı?", a: "Hayır. Yallapp'te onu seçen firmaların kuryeleri için uygulamamız olan Yallapp Courier'da ya da firmanızın adını taşıyan bir kurye uygulamasında çalışabilirler. Bunu Teslimat ayarları'nda seçersiniz." },
        { q: "Müşteri kapıda nakit ödeyebilir mi?", a: "Evet. Kuryeye nakit, kendi hesabınıza kartla ödeme ya da ikisini birden sunabilirsiniz. Kurye tahsil edeceği tutarı işin üzerinde görür." },
        { q: "Müşteri kuryeyi her zaman görür mü?", a: "Hayır. Kurye yalnızca paket yoldayken ve iş ekranında açıkken haritada görünür. Son konum 10 dakika gösterilir." },
        { q: "Web sitem olması gerekir mi?", a: "Hayır. Gönderiler, kuryeler ve fiyatlar projenin panelinden yönetilir." },
      ],
    },
  },
};
