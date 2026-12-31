import type { StarterQuestion } from "./types";

/**
 * The team's official questions and answers on running a business on
 * Yallapp: multi-vendor apps, schools, academies, WordPress and imports,
 * Yallapp Business, Studio Market, plans and the team. Each answer follows
 * the /docs guide it links, checked against the roadmap's done items.
 */
export const QUESTIONS_BUSINESS: StarterQuestion[] = [
  {
    key: "marketplace-offers-complaints",
    section: "restaurants",
    tags: ["multi-vendor", "coupons", "complaints", "refunds"],
    title: {
      en: "In my multi-vendor app, who pays for coupons and offers, and how are complaints and refunds handled?",
      ar: "في تطبيقي متعدد البائعين، من يتحمّل تكلفة القسائم والعروض، وكيف تُعالَج الشكاوى والمبالغ المستردة؟",
      tr: "Çok satıcılı uygulamamda kuponları ve kampanyaları kim karşılar, şikâyetler ve iadeler nasıl yürür?",
    },
    body: {
      en: "Some of my restaurants want to run their own discounts, and customers sometimes complain about missing or wrong items. Who carries the cost of a discount or a refund, and where do I decide?",
      ar: "بعض مطاعمي تريد أن تقدّم خصوماتها الخاصة، وأحيانًا يشتكي العملاء من أصناف ناقصة أو خاطئة. من يتحمّل تكلفة الخصم أو المبلغ المسترد؟ وأين أتخذ القرار؟",
      tr: "Bazı restoranlarım kendi indirimlerini yapmak istiyor, müşteriler de zaman zaman eksik ya da yanlış ürünlerden şikâyet ediyor. Bir indirimin ya da iadenin maliyetini kim taşır ve kararı nerede veririm?",
    },
    answer: {
      en: `Every discount and every refund says who bears it, you or the place, and the statements put it on that side.

**Coupons and automatic offers**
1. Open **Offers & club** in your project's menu and select **New offer**.
2. Give it a code, or leave the code empty for an offer that applies by itself. Choose a percentage, an amount or free delivery, with a smallest order, limits, dates, and the places or products it applies to.
3. Under **Who bears it**, choose **You** or **The place**.

**The places' own coupons**
In the project's settings, **Let places create their own coupons** lets each place's owner and managers make coupons in their panel, for their own items only and always paid by the place. You can set the largest percentage they may give, and **Pause** any of their coupons in **Offers & club**; the place can't undo it.

**Complaints**
Customers can complain about an order from the moment it's placed until 48 hours after it arrives, with the reason, the items and photos.
1. Open **Complaints**. New ones wait under **Waiting on you**; select **Take it** to pick one up.
2. Talk with the customer beside it. **Share with the place** lets the place read the complaint and its decision.
3. Under **What you decide**, choose **Full refund**, **Part refund**, **Compensation** or **No refund**. A refund goes **Back to how they paid**, **To their wallet** or **As a coupon**, and **Who bears it** is you or the place. For no refund, write **What the customer reads**.
4. Select **Decide**. The customer sees the decision and its reason in the app.

The statements then show, for every place and period, who paid each discount, the refunds and compensations, and what is owed each way.

Guide: [Multi-vendor apps](/docs/multi-vendor).`,
      ar: `يحدد كل خصم وكل مبلغ مسترد من يتحمّله، أنت أو المكان، وتضعه كشوف الحساب على ذلك الطرف.

**القسائم والعروض التلقائية**
1. افتح **العروض والنادي** من قائمة مشروعك واختر **عرض جديد**.
2. أعطه رمزًا، أو اترك الرمز فارغًا لعرض يُطبَّق تلقائيًا. اختر نسبة مئوية أو مبلغًا أو توصيلًا مجانيًا، مع أقل قيمة للطلب، وحدود الاستخدام، والتواريخ، والأماكن أو المنتجات التي ينطبق عليها.
3. ضمن **من يتحمله** اختر **أنت** أو **المحل**.

**قسائم الأماكن الخاصة**
في إعدادات المشروع، يتيح خيار **السماح للمتاجر بإنشاء قسائمها الخاصة** لمالك كل مكان ومديريه إنشاء قسائم من لوحتهم، لأصنافهم فقط، ويتحمّلها المكان دائمًا. ويمكنك تحديد أعلى نسبة يُسمح لهم بها، و**إيقاف** أي قسيمة من قسائمهم في **العروض والنادي**؛ ولا يستطيع المكان التراجع عن ذلك.

**الشكاوى**
يمكن للعملاء تقديم شكوى على الطلب منذ لحظة إرساله حتى 48 ساعة بعد وصوله، مع السبب والأصناف والصور.
1. افتح **الشكاوى**. تنتظر الشكاوى الجديدة ضمن **بانتظار ردك**؛ اختر **أتولاها** لتتولى إحداها.
2. تحدّث مع العميل بجانبها. ويتيح **المشاركة مع المحل** للمكان قراءة الشكوى وقرارها.
3. ضمن **قرارك** اختر **استرداد كامل** أو **استرداد جزئي** أو **تعويض** أو **دون استرداد**. ويذهب المبلغ المسترد إلى **وسيلة الدفع نفسها** أو **محفظة العميل** أو يُمنح **قسيمة خصم**، ويكون **من يتحمله** أنت أو المكان. وعند عدم الاسترداد اكتب **ما يقرؤه العميل**.
4. اختر **اعتماد القرار**. يرى العميل القرار وسببه في التطبيق.

ثم تعرض كشوف الحساب، لكل مكان وكل فترة، من تحمّل كل خصم، والمبالغ المستردة والتعويضات، والمستحق لكل طرف.

الدليل: [التطبيقات متعددة المتاجر](/docs/multi-vendor).`,
      tr: `Her indirim ve her iade, onu kimin karşılayacağını söyler: siz ya da işletme; hesap dökümleri de onu o tarafa yazar.

**Kuponlar ve otomatik kampanyalar**
1. Projenizin menüsünde **Kampanyalar ve kulüp**'ü açın ve **Yeni kampanya**'yı seçin.
2. Bir kod verin ya da kendiliğinden uygulanan bir kampanya için kodu boş bırakın. Yüzde, tutar ya da ücretsiz teslimat seçin; en düşük sipariş tutarı, sınırlar, tarihler ve geçerli olduğu işletmeler ya da ürünlerle.
3. **Kim karşılar** altında **Siz** ya da **İşletme**'yi seçin.

**İşletmelerin kendi kuponları**
Projenin ayarlarında **Yerlerin kendi kuponlarını oluşturmasına izin ver**, her işletmenin sahibinin ve yöneticilerinin panellerinde, yalnızca kendi ürünleri için ve her zaman işletmenin karşıladığı kuponlar oluşturmasını sağlar. Verebilecekleri en yüksek yüzdeyi belirleyebilir, **Kampanyalar ve kulüp**'te kuponlarından herhangi birini **Duraklat** ile durdurabilirsiniz; işletme bunu geri alamaz.

**Şikâyetler**
Müşteriler bir sipariş için, verildiği andan ulaştıktan 48 saat sonrasına kadar, nedeni, ürünleri ve fotoğraflarıyla şikâyette bulunabilir.
1. **Şikâyetler**'i açın. Yeni şikâyetler **Sizi bekleyen** altında durur; birini almak için **Üstlen**'i seçin.
2. Yanında müşteriyle konuşun. **İşletmeyle paylaş**, işletmenin şikâyeti ve kararını okumasını sağlar.
3. **Kararınız** altında **Tam iade**, **Kısmi iade**, **Telafi** ya da **İade yok**'u seçin. İade **Ödediği yönteme**, **Cüzdanına** ya da **Kupon olarak** gider ve **Kim karşılar** siz ya da işletmedir. İade yoksa **Müşterinin okuyacağı** metni yazın.
4. **Karar ver**'i seçin. Müşteri kararı ve nedenini uygulamada görür.

Ardından hesap dökümleri her işletme ve dönem için her indirimi kimin karşıladığını, iadeleri ve telafileri ve iki tarafın birbirine borcunu gösterir.

Rehber: [Çok satıcılı uygulamalar](/docs/multi-vendor).`,
    },
  },
  {
    key: "school-parents-app",
    section: "studio",
    tags: ["schools", "parents", "studio"],
    title: {
      en: "What do parents see in my school's app, and how do I link them to their children?",
      ar: "ماذا يرى أولياء الأمور في تطبيق مدرستي، وكيف أربطهم بأبنائهم؟",
      tr: "Okulumun uygulamasında veliler neler görür ve onları çocuklarına nasıl bağlarım?",
    },
    body: {
      en: "We're moving our school to a Yallapp Studio app. How do parents get access, can one parent follow several children, and what can they do in the app?",
      ar: "ننقل مدرستنا إلى تطبيق على Yallapp Studio. كيف يحصل أولياء الأمور على الوصول؟ وهل يمكن لولي أمر واحد متابعة عدة أبناء؟ وماذا يستطيعون أن يفعلوا في التطبيق؟",
      tr: "Okulumuzu bir Yallapp Studio uygulamasına taşıyoruz. Veliler nasıl erişim alır, bir veli birden fazla çocuğu izleyebilir mi ve uygulamada neler yapabilirler?",
    },
    answer: {
      en: `Parents sign in with the mobile number you add for them, and follow all of their children from one account.

**Add parents and link their children**
1. Open **People** in your school project and select **Add a parent**.
2. Enter their name and mobile number, and under **Children** their children's student codes (or names), separated with commas.
3. For many at once, use **Add many from a file**: a CSV with the columns role, name, phone, email, class, code and children, then select **Import**. People already on your list are updated.

**What parents get**
Only parents ever see the Parent tab. They switch between their children and see each one's day: checked in and out at the gate, today's lessons, homework due, the latest grades, behaviour, the bus with its live link, library books and the calendar, with the fees and receipts, attendance and the teachers' reports you share.

**What the school sends them**
- **Permission slips**: **Send a slip** to a class, a grade or the whole school; parents sign yes or no in the app by the due date.
- **Absence excuses**: parents excuse an absence in the app with the reason and a photo or PDF of a note. You **Accept** or **Decline** it (a note is needed to decline), and they're told either way.
- **Buses & routes**: families follow the bus on the map and are told when it is near and when their child gets on and off. **When families are told the bus is near** sets minutes before it arrives or a distance from the stop.
- **Messages**: in **School settings**, **Teachers may write to** decides whether teachers write to parents, to parents and students, or to no one.

Guide: [Yallapp Studio](/docs/yallapp-studio).`,
      ar: `يسجّل أولياء الأمور الدخول برقم الجوال الذي تضيفه لهم، ويتابعون كل أبنائهم من حساب واحد.

**أضف أولياء الأمور واربطهم بأبنائهم**
1. افتح **الأشخاص** في مشروع مدرستك واختر **إضافة ولي أمر**.
2. أدخل الاسم ورقم الجوال، وضمن **الأبناء** رموز أبنائه الطلابية (أو أسماءهم) مفصولة بفواصل.
3. لإضافة كثيرين دفعة واحدة استخدم **إضافة الكثير من ملف**: ملف CSV بالأعمدة role وname وphone وemail وclass وcode وchildren، ثم اختر **استيراد**. ويُحدَّث من هم في قائمتك أصلًا.

**ما يحصل عليه أولياء الأمور**
لا يرى تبويب ولي الأمر إلا أولياء الأمور. ينتقلون بين أبنائهم ويرون يوم كل واحد منهم: الحضور والانصراف عند البوابة، ودروس اليوم، والواجبات المستحقة، وآخر الدرجات، والسلوك، والحافلة برابطها المباشر، وكتب المكتبة، والتقويم، مع الرسوم والإيصالات، والحضور، وتقارير المعلمين التي تشاركها.

**ما ترسله المدرسة إليهم**
- **أذونات الموافقة**: اختر **إرسال إذن** إلى فصل أو صف أو المدرسة كلها؛ ويوقّع أولياء الأمور بنعم أو لا في التطبيق قبل الموعد.
- **أعذار الغياب**: يقدّم أولياء الأمور عذر الغياب في التطبيق مع السبب وصورة أو ملف PDF لمستند. وتختار **قبول** أو **رفض** (ويلزم كتابة ملاحظة للرفض)، ويُبلَّغون في الحالتين.
- **الحافلات وخطوطها**: تتابع الأسر الحافلة على الخريطة، ويصلها إشعار حين تقترب وحين يصعد ابنها وينزل. ويحدد **متى تُبلَّغ الأسر باقتراب الحافلة** عددَ الدقائق قبل الوصول أو المسافة من المحطة.
- **الرسائل**: في **إعدادات المدرسة** يحدد **يستطيع المعلمون مراسلة** هل يراسل المعلمون أولياء الأمور، أو أولياء الأمور والطلاب، أو لا أحد.

الدليل: [Yallapp Studio](/docs/yallapp-studio).`,
      tr: `Veliler onlar için eklediğiniz cep telefonu numarasıyla giriş yapar ve tüm çocuklarını tek bir hesaptan izler.

**Velileri ekleyin ve çocuklarına bağlayın**
1. Okul projenizde **Kişiler**'i açın ve **Veli ekle**'yi seçin.
2. Adını ve cep telefonu numarasını, **Çocuklar** altında da çocuklarının öğrenci kodlarını (ya da adlarını) virgülle ayırarak girin.
3. Toplu eklemek için **Dosyadan toplu ekle**'yi kullanın: role, name, phone, email, class, code ve children sütunlarıyla bir CSV dosyası, ardından **İçe aktar**'ı seçin. Listenizde olan kişiler güncellenir.

**Velilerin gördükleri**
Veli sekmesini yalnızca veliler görür. Çocukları arasında geçiş yapar ve her birinin gününü görürler: kapıda giriş ve çıkış, bugünkü dersler, teslimi gelen ödevler, son notlar, davranış, canlı bağlantısıyla servis, kütüphane kitapları ve takvim; ayrıca ücretler ve makbuzlar, devam durumu ve paylaştığınız öğretmen raporları.

**Okulun onlara gönderdikleri**
- **İzin formları**: bir sınıfa, bir sınıf düzeyine ya da tüm okula **Form gönder** ile form gönderin; veliler son tarihe kadar uygulamada evet ya da hayır diye imzalar.
- **Devamsızlık mazeretleri**: veliler devamsızlığı uygulamada nedeniyle ve bir belgenin fotoğrafı ya da PDF'iyle bildirir. Siz **Kabul et** ya da **Reddet**'i seçersiniz (reddetmek için not gerekir); her iki durumda da bilgilendirilirler.
- **Servisler ve güzergâhlar**: aileler servisi haritada izler; servis yaklaştığında ve çocukları binip indiğinde bildirim alır. **Ailelere servisin yaklaştığı ne zaman bildirilsin**, varıştan önceki dakikaları ya da duraktan mesafeyi belirler.
- **Mesajlar**: **Okul ayarları**'nda **Öğretmenlerin yazabileceği kişiler**, öğretmenlerin velilere, velilere ve öğrencilere ya da kimseye yazmamasını belirler.

Rehber: [Yallapp Studio: uygulamanı özgürce tasarla](/docs/yallapp-studio).`,
    },
  },
  {
    key: "school-gate-staff-app",
    section: "studio",
    tags: ["schools", "check-in", "staff-app"],
    title: {
      en: "How do students and staff check in at the school gate, and what is the staff app?",
      ar: "كيف يسجّل الطلاب والموظفون حضورهم عند بوابة المدرسة، وما تطبيق العاملين؟",
      tr: "Öğrenciler ve personel okul kapısında nasıl giriş yapar, personel uygulaması nedir?",
    },
    body: {
      en: "We want students, teachers and staff to check in when they arrive, without buying card readers. How does the gate work, and can our teachers have an app of their own?",
      ar: "نريد أن يسجّل الطلاب والمعلمون والموظفون حضورهم عند وصولهم دون شراء أجهزة قراءة بطاقات. كيف تعمل البوابة؟ وهل يمكن أن يكون لمعلمينا تطبيق خاص بهم؟",
      tr: "Öğrencilerin, öğretmenlerin ve personelin kart okuyucu almadan, geldiklerinde giriş yapmasını istiyoruz. Kapı nasıl çalışır ve öğretmenlerimizin kendi uygulaması olabilir mi?",
    },
    answer: {
      en: `Everyone checks in from the app, with the code on your gate's screen or inside the school's area, as you choose. No card reader is needed.

**Set up check-in**
1. Open **Check-in settings** and turn on **Students, teachers and staff check in and out in the app**.
2. Under **How they check in**, choose **The gate's QR code (or its six digits)**, **Inside the school's area** or **Both: the gate's code, inside the area**. For the area, set the school's place and its **Area (metres around it)**.
3. Set the day's times: late and leaving early are counted from them. Tick **Tell parents when their child checks in and out, late or early** if you want it, then select **Save check-in settings**.

**At the gate**
Open the **Gate screen** on a screen at the school's gate. Its code changes every 30 seconds and is signed, so an old or copied code doesn't work. People type its six digits in the app. **Check-in** shows who came in and who left, and Yallapp Business shows the day at the gate on your phone.

**The staff app**
Your teachers, office staff and bus crews can have an app of their own in your bundle, with their screens only: attendance and check-in, homework, grades, messages with families, the bus, leave and payslips. Students and parents keep the main app.
1. In **App setup**, under **Where your staff work**, choose **In the staff app (in your bundle)**, or **In the main app** to keep them there.
2. On **Builds & downloads**, select **Start a staff app build**.

Staff sign in with the number the school added them with. On iPhone, they see their notifications inside the app. The leave they ask for in the app waits on **Staff**, where you **Approve** or **Refuse** each request.

Guides: [Yallapp Studio](/docs/yallapp-studio) and [Yallapp Business, the app for you](/docs/yallapp-business).`,
      ar: `يسجّل الجميع حضورهم من التطبيق، برمز شاشة البوابة أو داخل نطاق المدرسة، بحسب اختيارك. ولا حاجة إلى جهاز لقراءة البطاقات.

**اضبط تسجيل الحضور**
1. افتح **إعدادات الحضور** وفعّل **يسجّل الطلاب والمعلّمون والموظفون الحضور والانصراف في التطبيق**.
2. ضمن **طريقة تسجيل الحضور** اختر **رمز QR عند البوابة (أو أرقامه الستة)** أو **داخل نطاق المدرسة** أو **كلاهما: رمز البوابة وداخل النطاق**. وللنطاق حدّد مكان المدرسة و**النطاق (بالأمتار حوله)**.
3. اضبط أوقات اليوم، فمنها يُحسب التأخر والانصراف المبكر. وحدّد **إبلاغ أولياء الأمور عند حضور أبنائهم وانصرافهم، وعند التأخر أو الانصراف المبكر** إن أردت، ثم اختر **حفظ إعدادات الحضور**.

**عند البوابة**
افتح **شاشة البوابة** على شاشة عند بوابة المدرسة. يتغيّر رمزها كل 30 ثانية وهو موقَّع، فلا يعمل رمز قديم أو منسوخ. ويكتب الأشخاص أرقامه الستة في التطبيق. وتعرض صفحة **الحضور والانصراف** من حضر ومن انصرف، ويعرض Yallapp Business يوم البوابة على هاتفك.

**تطبيق العاملين**
يمكن أن يكون لمعلميك وموظفي الإدارة وطواقم الحافلات تطبيق خاص بهم ضمن باقتك، بشاشاتهم فقط: الحضور وتسجيله، والواجبات، والدرجات، والرسائل مع الأسر، والحافلة، والإجازات، وقسائم الرواتب. ويبقى التطبيق الرئيسي للطلاب وأولياء الأمور.
1. في **إعداد التطبيق**، ضمن **العاملين عندك بيشتغلوا فين**، اختر **في تطبيق العاملين (في باقتك)**، أو **في التطبيق الرئيسي** لإبقائهم فيه.
2. في **الإصدارات والتنزيلات** اختر **ابدأ إصدار لتطبيق العاملين**.

يسجّل العاملون الدخول بالرقم الذي أضافتهم به المدرسة. وعلى iPhone يرون إشعاراتهم داخل التطبيق. وتنتظر طلبات الإجازة التي يرسلونها من التطبيق في صفحة **الموظفون**، حيث تختار **موافقة** أو **رفض** لكل طلب.

الأدلة: [Yallapp Studio](/docs/yallapp-studio) و[Yallapp Business، التطبيق المخصّص لك](/docs/yallapp-business).`,
      tr: `Herkes, seçiminize göre kapı ekranındaki kodla ya da okulun alanı içinde, uygulamadan giriş yapar. Kart okuyucu gerekmez.

**Girişi ayarlayın**
1. **Giriş ayarları**'nı açın ve **Öğrenciler, öğretmenler ve personel uygulamadan giriş ve çıkış yapar**'ı açın.
2. **Nasıl giriş yapılır** altında **Kapının QR kodu (veya altı hanesi)**, **Okulun alanı içinde** ya da **İkisi birden: kapı kodu ve alan içinde**'yi seçin. Alan için okulun yerini ve **Alan (çevresindeki metre)** değerini belirleyin.
3. Günün saatlerini belirleyin: geç kalma ve erken çıkma bunlardan sayılır. İsterseniz **Çocukları giriş ve çıkış yaptığında, geç kaldığında ya da erken çıktığında velilere bildir**'i işaretleyin, ardından **Giriş ayarlarını kaydet**'i seçin.

**Kapıda**
**Kapı ekranı**'nı okul kapısındaki bir ekranda açın. Kodu her 30 saniyede değişir ve imzalıdır; eski ya da kopyalanmış bir kod çalışmaz. Kişiler altı hanesini uygulamaya yazar. **Giriş-çıkış** kimin gelip kimin çıktığını gösterir; Yallapp Business de kapıdaki günü telefonunuzda gösterir.

**Personel uygulaması**
Öğretmenleriniz, idari personeliniz ve servis ekipleriniz paketinizde yalnızca kendi ekranlarının olduğu bir uygulamaya sahip olabilir: yoklama ve giriş, ödevler, notlar, ailelerle mesajlar, servis, izinler ve maaş bordroları. Öğrenciler ve veliler ana uygulamayı kullanmaya devam eder.
1. **Uygulama kurulumu**'nda, **Personeliniz nerede çalışır** altında **Personel uygulamasında (paketinizde)**'yi ya da onları orada tutmak için **Ana uygulamada**'yı seçin.
2. **Derlemeler ve indirmeler**'de **Personel uygulaması derlemesi başlat**'ı seçin.

Personel, okulun onları eklediği numarayla giriş yapar. iPhone'da bildirimlerini uygulamanın içinde görürler. Uygulamadan istedikleri izinler **Personel** sayfasında bekler; orada her talebi **Onayla** ya da **Reddet** ile yanıtlarsınız.

Rehberler: [Yallapp Studio: uygulamanı özgürce tasarla](/docs/yallapp-studio) ve [Yallapp Business, size özel uygulama](/docs/yallapp-business).`,
    },
  },
  {
    key: "academy-courses-quizzes-certificates",
    section: "courses",
    tags: ["courses", "quizzes", "certificates", "academy"],
    title: {
      en: "How do I build a course with lessons, quizzes and a certificate in an Academy app without a website?",
      ar: "كيف أبني دورة بدروس واختبارات وشهادة في تطبيق أكاديمية بلا موقع إلكتروني؟",
      tr: "Web sitesi olmayan bir Akademi uygulamasında dersleri, sınavları ve sertifikası olan bir kursu nasıl kurarım?",
    },
    body: {
      en: "I teach online and have no website. I want my courses in the app with video lessons, a quiz at the end of each section and a certificate for students who finish. How do I set that up?",
      ar: "أدرّس عبر الإنترنت وليس لديّ موقع إلكتروني. أريد دوراتي في التطبيق بدروس فيديو، واختبار في نهاية كل قسم، وشهادة لمن يُتمّ الدورة. كيف أُعدّ ذلك؟",
      tr: "Çevrimiçi ders veriyorum ve web sitem yok. Kurslarımı uygulamada video derslerle, her bölümün sonunda bir sınavla ve bitirenlere bir sertifikayla sunmak istiyorum. Bunu nasıl kurarım?",
    },
    answer: {
      en: `Everything is on the **Courses** page, and what you change shows in the app right away.

**1. The course**
Select **Add course**: a title, a description, a cover image (PNG or JPEG, up to 2 MB, ideally 1280 × 720), a price (empty for a free course), an instructor, a level and categories. Keep **Students can see it** off while you're still working on it.

**2. Sections and lessons**
Open the course, select **Add section**, then **Add lesson**. A lesson has a video (from your Media library, YouTube, Vimeo or a video file's https address), text, and its length in minutes. **Free preview for everyone** lets anyone open it before enrolling, and **Opens after (days)** opens it some days after the student enrolls. A lesson can come with up to 10 files.

**3. Quizzes**
Open a section to add a quiz after its lessons, with a **Pass mark (%)** (70% by default), **Attempts** and a **Time limit (minutes)**. Write the questions as text: start each with \`Q:\`, then put each answer on its own line, with \`*\` before a right answer and \`-\` before a wrong one. Students see their score as soon as they send their answers; the right answers never reach the app.

**4. The certificate**
Turn on **Give a certificate to students who finish** in the course's details. Students who complete every lesson and pass every quiz get a certificate with their name, the course, the date and your app's logo and colour, ready to print or save as a PDF. Each has its own code, so anyone with the link can see it's real.

**5. Your students**
Under **Students**, **Progress and quiz results** shows each student's progress and best scores, and **Download CSV** gives the same list as a spreadsheet. For courses sold for a term, **Access for (days)** closes the course that many days after each student enrolls.

Guide: [Courses without a website](/docs/courses).`,
      ar: `كل شيء في صفحة **الدورات**، وما تغيّره يظهر في التطبيق فورًا.

**1. الدورة**
اختر **إضافة الدورة**: عنوانًا، ووصفًا، وصورة غلاف (PNG أو JPEG، حتى 2 ميغابايت، ويُفضّل 1280 × 720)، وسعرًا (فارغًا للدورة المجانية)، ومدرّبًا، ومستوى، وفئات. وأبقِ **يمكن للطلاب رؤيتها** متوقفًا ما دمت تعمل عليها.

**2. الأقسام والدروس**
افتح الدورة، واختر **إضافة القسم** ثم **إضافة الدرس**. للدرس فيديو (من مكتبة الوسائط أو YouTube أو Vimeo أو عنوان https لملف فيديو)، ونص، ومدته بالدقائق. ويتيح **معاينة مجانية للجميع** لأي شخص فتح الدرس قبل التسجيل، ويؤخّر **يُفتح بعد (أيام)** فتح الدرس عددًا من الأيام بعد تسجيل الطالب. ويمكن أن يرافق الدرس حتى 10 ملفات.

**3. الاختبارات**
افتح قسمًا لتضيف اختبارًا بعد دروسه، مع **درجة النجاح (%)** (70% افتراضيًا)، و**عدد المحاولات**، و**الوقت المسموح (بالدقائق)**. اكتب الأسئلة نصًا: ابدأ كل سؤال بـ \`Q:\`، ثم ضع كل إجابة في سطر مستقل، مع \`*\` قبل الإجابة الصحيحة و\`-\` قبل الخاطئة. يرى الطلاب نتيجتهم فور إرسال إجاباتهم، ولا تصل الإجابات الصحيحة إلى التطبيق أبدًا.

**4. الشهادة**
فعّل **منح شهادة للطلاب الذين يُتمّون الدورة** في تفاصيل الدورة. ويحصل من يُكمل كل الدروس وينجح في كل الاختبارات على شهادة باسمه واسم الدورة والتاريخ وشعار تطبيقك ولونه، جاهزة للطباعة أو الحفظ بصيغة PDF. ولكل شهادة رمزها الخاص، فيستطيع أي شخص لديه الرابط التحقق من صحتها.

**5. طلابك**
ضمن **الطلاب** تعرض **التقدّم ونتائج الاختبارات** تقدّم كل طالب وأفضل درجاته، ويعطيك **تنزيل CSV** القائمة نفسها جدولَ بيانات. وللدورات التي تُباع لفصل دراسي، يُغلق **مدة الوصول (بالأيام)** الدورة بعد ذلك العدد من الأيام من تسجيل كل طالب.

الدليل: [الدورات دون موقع إلكتروني](/docs/courses).`,
      tr: `Her şey **Kurslar** sayfasındadır ve değiştirdikleriniz uygulamada hemen görünür.

**1. Kurs**
**Kursu ekle**'yi seçin: bir başlık, açıklama, kapak görseli (PNG veya JPEG, en fazla 2 MB, ideali 1280 × 720), fiyat (ücretsiz kurs için boş), eğitmen, seviye ve kategoriler. Üzerinde çalışırken **Öğrenciler görebilir**'i kapalı tutun.

**2. Bölümler ve dersler**
Kursu açın, **Bölüm ekle**'yi, ardından **Dersi ekle**'yi seçin. Bir dersin videosu (Medya kitaplığınızdan, YouTube'dan, Vimeo'dan ya da bir video dosyasının https adresinden), metni ve dakika olarak süresi vardır. **Herkese ücretsiz önizleme**, herkesin dersi kayıt olmadan açmasını sağlar; **Açılma (gün sonra)** dersi öğrencinin kaydından birkaç gün sonra açar. Bir dersle birlikte en fazla 10 dosya verilebilir.

**3. Sınavlar**
Derslerinden sonra bir sınav eklemek için bir bölümü açın; **Geçme notu (%)** (varsayılan %70), **Deneme hakkı** ve **Süre (dakika)** ile. Soruları metin olarak yazın: her soruya \`Q:\` ile başlayın, sonra her cevabı kendi satırına, doğru cevabın önüne \`*\`, yanlışın önüne \`-\` koyarak yazın. Öğrenciler cevaplarını gönderir göndermez puanlarını görür; doğru cevaplar uygulamaya hiç ulaşmaz.

**4. Sertifika**
Kursun ayrıntılarında **Kursu bitiren öğrencilere sertifika ver**'i açın. Her dersi tamamlayıp her sınavı geçen öğrenciler adlarını, kursu, tarihi ve uygulamanızın logosu ile rengini taşıyan, yazdırmaya ya da PDF olarak kaydetmeye hazır bir sertifika alır. Her sertifikanın kendi kodu vardır; bağlantıya sahip herkes gerçek olduğunu görebilir.

**5. Öğrencileriniz**
**Öğrenciler** altında **İlerleme ve sınav sonuçları** her öğrencinin ilerlemesini ve en iyi puanlarını gösterir; **CSV indir** aynı listeyi tablo olarak verir. Bir dönem için satılan kurslarda **Erişim süresi (gün)**, kursu her öğrencinin kaydından o kadar gün sonra kapatır.

Rehber: [Web sitesi olmadan kurslar](/docs/courses).`,
    },
  },
  {
    key: "academy-selling-courses-iphone",
    section: "courses",
    tags: ["courses", "in-app-purchases", "iphone", "payments"],
    title: {
      en: "How do I sell paid courses in my app, and why does the iPhone app show no buy button?",
      ar: "كيف أبيع دورات مدفوعة في تطبيقي، ولماذا لا يظهر زر الشراء في تطبيق iPhone؟",
      tr: "Uygulamamda ücretli kursları nasıl satarım ve iPhone uygulamasında neden satın alma düğmesi yok?",
    },
    body: {
      en: "My Academy app has paid courses. Students on Android can pay by card, but on iPhone there's no way to buy. What may the iPhone app sell, and how do I sell my courses there too?",
      ar: "في تطبيق أكاديميتي دورات مدفوعة. يستطيع الطلاب على Android الدفع بالبطاقة، أما على iPhone فلا توجد طريقة للشراء. ما الذي يُسمح لتطبيق iPhone ببيعه؟ وكيف أبيع دوراتي هناك أيضًا؟",
      tr: "Akademi uygulamamda ücretli kurslar var. Android'deki öğrenciler kartla ödeyebiliyor ama iPhone'da satın almanın bir yolu yok. iPhone uygulaması neleri satabilir ve kurslarımı orada da nasıl satarım?",
    },
    answer: {
      en: `Apple's rules ask iPhone apps to sell digital content, such as courses, through the App Store's own payment. So the iPhone app shows no purchase buttons for courses until you turn on **In-app purchases**.

**Without in-app purchases**
- **Free courses**: students enroll from the app on Android and iOS.
- **Paid courses**: bought on Android through your card payment page, into your own payment account. On iPhone there are no purchase buttons; students who bought elsewhere still learn there. Paid orders appear on **Orders**.
- **Add a student by phone** on a course enrolls someone you sold to another way, once they have signed in to the app.

**With in-app purchases** (every plan but Starter, and every Studio plan)
1. Open **In-app purchases**.
2. Under **Selling in the app**, choose **Sell my courses and memberships in the app** and select **Save**.
3. Under **Your store accounts**, select **Check**. Yallapp uses the keys you saved for publishing.

Yallapp then makes a product for each paid course, and a monthly or yearly subscription for each membership plan, in your own Google Play and App Store accounts. Your app shows the buy buttons from its next version. Google and Apple pay you directly and keep their fee (15% to 30%, depending on your program with each store). A buyer on a new phone selects **Restore purchases** to get their purchases back.

**What else to know**
- Physical things and services, such as shop products, restaurant orders, appointments and tickets, keep your card payment page.
- A store's digital products, like a gift card, aren't sold in the iPhone app.
- With WordPress, memberships are sold on your website only, and the iPhone app never links to them.

Guides: [In-app purchases: courses and memberships through Google Play and the App Store](/docs/in-app-purchases) and [Courses without a website](/docs/courses).`,
      ar: `تطلب قواعد Apple من تطبيقات iPhone أن تبيع المحتوى الرقمي، مثل الدورات، عبر وسيلة الدفع الخاصة بـ App Store. لذلك لا يُظهر تطبيق iPhone أزرار شراء للدورات حتى تفعّل **الشراء داخل التطبيق**.

**من دون الشراء داخل التطبيق**
- **الدورات المجانية**: يسجّل الطلاب فيها من التطبيق على Android وiOS.
- **الدورات المدفوعة**: تُشترى على Android عبر صفحة الدفع بالبطاقة، إلى حساب الدفع الخاص بك. ولا توجد أزرار شراء على iPhone؛ ومن اشترى من مكان آخر يتعلّم هناك أيضًا. وتظهر الطلبات المدفوعة في **الطلبات**.
- يسجّل **إضافة طالب برقم الهاتف** في الدورة من بعت له بطريقة أخرى، بعد أن يكون قد سجّل الدخول إلى التطبيق مرة.

**مع الشراء داخل التطبيق** (في كل باقة عدا Starter، وفي كل باقات Studio)
1. افتح **الشراء داخل التطبيق**.
2. ضمن **البيع داخل التطبيق** اختر **بيع كورساتي وعضوياتي داخل التطبيق** ثم **حفظ**.
3. ضمن **حساباتك في المتاجر** اختر **فحص**. يستخدم Yallapp المفاتيح التي حفظتها للنشر.

ينشئ Yallapp بعد ذلك منتجًا لكل دورة مدفوعة، واشتراكًا شهريًا أو سنويًا لكل خطة عضوية، في حساباتك أنت على Google Play وApp Store. ويُظهر تطبيقك أزرار الشراء بدءًا من إصداره التالي. تدفع لك Google وApple مباشرة وتحتفظان برسومهما (من 15% إلى 30%، بحسب برنامجك لدى كل متجر). ويختار المشتري على هاتف جديد **استعادة المشتريات** ليستعيد مشترياته.

**ما ينبغي معرفته أيضًا**
- تبقى للأشياء المادية والخدمات، مثل منتجات المتجر وطلبات المطاعم والمواعيد والتذاكر، صفحة الدفع بالبطاقة.
- لا يبيع تطبيق iPhone المنتجات الرقمية للمتجر، مثل بطاقة الهدية.
- مع WordPress تُباع العضويات على موقعك فقط، ولا يربط تطبيق iPhone بها أبدًا.

الأدلة: [الشراء داخل التطبيق: الدورات والعضويات عبر Google Play وApp Store](/docs/in-app-purchases) و[الدورات دون موقع إلكتروني](/docs/courses).`,
      tr: `Apple'ın kuralları, iPhone uygulamalarının kurslar gibi dijital içeriği App Store'un kendi ödemesiyle satmasını ister. Bu yüzden iPhone uygulaması, **Uygulama içi satın alma**'yı açana kadar kurslar için satın alma düğmesi göstermez.

**Uygulama içi satın alma olmadan**
- **Ücretsiz kurslar**: öğrenciler Android ve iOS'ta uygulamadan kaydolur.
- **Ücretli kurslar**: Android'de kartla ödeme sayfanızdan, kendi ödeme hesabınıza satın alınır. iPhone'da satın alma düğmesi yoktur; başka yerden satın alan öğrenciler orada da öğrenir. Ödenen siparişler **Siparişler**'de görünür.
- Bir kurstaki **Telefonla öğrenci ekle**, başka bir yolla sattığınız kişiyi, uygulamaya bir kez giriş yapmışsa kaydeder.

**Uygulama içi satın almayla** (Starter dışındaki her pakette ve her Studio paketinde)
1. **Uygulama içi satın alma**'yı açın.
2. **Uygulamada satış** altında **Kurslarımı ve üyeliklerimi uygulamada sat**'ı seçin ve **Kaydet**'e basın.
3. **Mağaza hesaplarınız** altında **Kontrol et**'i seçin. Yallapp, yayın için kaydettiğiniz anahtarları kullanır.

Yallapp ardından kendi Google Play ve App Store hesaplarınızda her ücretli kurs için bir ürün, her üyelik planı için aylık ya da yıllık bir abonelik oluşturur. Uygulamanız satın alma düğmelerini bir sonraki sürümünden itibaren gösterir. Google ve Apple size doğrudan öder ve ücretlerini (her mağazadaki programınıza göre %15 ile %30 arası) alır. Yeni bir telefondaki alıcı, satın aldıklarını geri almak için **Satın alımları geri yükle**'yi seçer.

**Bilinmesi gerekenler**
- Mağaza ürünleri, restoran siparişleri, randevular ve biletler gibi fiziksel şeyler ve hizmetler kartla ödeme sayfanızda kalır.
- Bir mağazanın hediye kartı gibi dijital ürünleri iPhone uygulamasında satılmaz.
- WordPress'te üyelikler yalnızca web sitenizde satılır ve iPhone uygulaması onlara asla bağlantı vermez.

Rehberler: [Uygulama içi satın alma: Google Play ve App Store üzerinden kurslar ve üyelikler](/docs/in-app-purchases) ve [Web sitesi olmadan kurslar](/docs/courses).`,
    },
  },
  {
    key: "wordpress-plugin-install-license",
    section: "general",
    tags: ["wordpress", "plugin", "license", "woocommerce"],
    title: {
      en: "How do I install the Yallapp WordPress plugin and activate my license?",
      ar: "كيف أثبّت إضافة Yallapp على WordPress وأفعّل ترخيصي؟",
      tr: "Yallapp WordPress eklentisini nasıl kurarım ve lisansımı nasıl etkinleştiririm?",
    },
    body: {
      en: "My courses and my shop are on WordPress, with Tutor LMS and WooCommerce. Where do I get the plugin, how do I connect it to my app, and what happens if I move my site to a new domain?",
      ar: "دوراتي ومتجري على WordPress، باستخدام Tutor LMS وWooCommerce. من أين أحصل على الإضافة؟ وكيف أربطها بتطبيقي؟ وماذا يحدث إن نقلت موقعي إلى نطاق جديد؟",
      tr: "Kurslarım ve mağazam WordPress'te, Tutor LMS ve WooCommerce ile. Eklentiyi nereden alırım, uygulamama nasıl bağlarım ve sitemi yeni bir alan adına taşırsam ne olur?",
    },
    answer: {
      en: `The plugin connects your WordPress site to your app and serves its courses, products or bookings to it, live. You get it from your Yallapp dashboard, not from WordPress.org.

**Before you start**
WordPress 6.0 or later with PHP 7.4 or later, on https, and one of the supported plugins: Tutor LMS, LearnPress, LifterLMS, MasterStudy LMS, Sensei LMS, Masteriyo or LearnDash for courses; WooCommerce for a shop; Amelia, BookingPress or LatePoint for bookings.

**1. Download it**
Open **Plugins & themes** and select **Download** under **Yallapp plugin**. You get a .zip file: don't unzip it.

**2. Install it**
In WordPress admin, go to **Plugins › Add New Plugin › Upload Plugin**, choose the file, then select **Install Now** and **Activate**.

**3. Activate your license**
Copy your key (it looks like YALL-XXXX-XXXX-XXXX) from **License & plan**: it is there once the app's plan is active. In WordPress admin, open **Yallapp**, paste the key and select **Activate**. The plugin shows **Active** with your plan, and the **Compatibility status** card shows the course, shop and booking plugins it found.

**4. Connect your app**
In **App setup › Website**, choose **My WordPress site**, enter your site's https address and select **Save & continue**. The step shows whether the plugin is connected.

The plugin's settings (sign-in, purchases, video protection, the store app and more) apply in the app the next time it opens, without a new build. By default, Yallapp sends the sign-in codes on WhatsApp. The plugin updates from Yallapp while your plan is active.

**Moving to a new domain?** One license works on one website at a time. Deactivate it in the plugin on the old site, or release it from **License & plan**, then activate it on the new site.

Guides: [Install the WordPress plugin](/docs/wordpress-plugin) and [Activate your license](/docs/wordpress-license).`,
      ar: `تربط الإضافة موقع WordPress الخاص بك بتطبيقك وتقدّم له دوراته أو منتجاته أو حجوزاته مباشرةً. وتحصل عليها من لوحة تحكم Yallapp، لا من WordPress.org.

**قبل أن تبدأ**
WordPress 6.0 أو أحدث مع PHP 7.4 أو أحدث، عبر https، وإحدى الإضافات المدعومة: Tutor LMS أو LearnPress أو LifterLMS أو MasterStudy LMS أو Sensei LMS أو Masteriyo أو LearnDash للدورات؛ أو WooCommerce للمتجر؛ أو Amelia أو BookingPress أو LatePoint للحجوزات.

**1. نزّلها**
افتح **الإضافات والثيمات** واختر **تنزيل** تحت **إضافة Yallapp**. ستحصل على ملف zip: لا تفك ضغطه.

**2. ثبّتها**
في لوحة إدارة WordPress انتقل إلى **Plugins › Add New Plugin › Upload Plugin**، واختر الملف، ثم **Install Now** و**Activate**.

**3. فعّل ترخيصك**
انسخ مفتاحك (يشبه YALL-XXXX-XXXX-XXXX) من **الترخيص والباقة**: يظهر هناك بعد أن تصبح باقة التطبيق نشطة. وفي لوحة إدارة WordPress افتح **Yallapp** والصق المفتاح واختر **Activate**. تُظهر الإضافة **Active** مع باقتك، وتعرض بطاقة **Compatibility status** إضافات الدورات والمتجر والحجز التي وجدتها.

**4. اربط تطبيقك**
في **إعداد التطبيق › الموقع الإلكتروني** اختر **موقعي على WordPress**، وأدخل عنوان موقعك بـ https، ثم اختر **احفظ وكمّل**. وتُظهر الخطوة ما إذا كانت الإضافة متصلة.

تُطبَّق إعدادات الإضافة (تسجيل الدخول، والشراء، وحماية الفيديو، وتطبيق المتجر وغيرها) في التطبيق عند فتحه في المرة التالية، دون إصدار جديد. ويرسل Yallapp رموز تسجيل الدخول على WhatsApp افتراضيًا. وتتحدّث الإضافة من Yallapp ما دامت باقتك نشطة.

**تنقل موقعك إلى نطاق جديد؟** يعمل الترخيص الواحد على موقع واحد في كل مرة. ألغِ تفعيله في الإضافة على الموقع القديم، أو حرّره من **الترخيص والباقة**، ثم فعّله على الموقع الجديد.

الأدلة: [تثبيت إضافة WordPress](/docs/wordpress-plugin) و[تفعيل الترخيص](/docs/wordpress-license).`,
      tr: `Eklenti WordPress sitenizi uygulamanıza bağlar ve kurslarını, ürünlerini ya da randevularını uygulamaya canlı olarak sunar. Onu WordPress.org'dan değil, Yallapp panelinizden alırsınız.

**Başlamadan önce**
https üzerinde WordPress 6.0 veya üzeri ve PHP 7.4 veya üzeri, ayrıca desteklenen eklentilerden biri: kurslar için Tutor LMS, LearnPress, LifterLMS, MasterStudy LMS, Sensei LMS, Masteriyo veya LearnDash; mağaza için WooCommerce; randevular için Amelia, BookingPress veya LatePoint.

**1. İndirin**
**Eklentiler ve temalar** sayfasını açın ve **Yallapp eklentisi** altında **İndirin**'i seçin. Bir .zip dosyası alırsınız: arşivden çıkarmayın.

**2. Kurun**
WordPress yönetim panelinde **Plugins › Add New Plugin › Upload Plugin** bölümüne gidin, dosyayı seçin, ardından **Install Now** ve **Activate**'i seçin.

**3. Lisansınızı etkinleştirin**
Anahtarınızı (YALL-XXXX-XXXX-XXXX gibi görünür) **Lisans ve paket**'ten kopyalayın: uygulamanın paketi etkin olduğunda oradadır. WordPress yönetim panelinde **Yallapp**'ı açın, anahtarı yapıştırın ve **Activate**'i seçin. Eklenti paketinizle birlikte **Active** gösterir; **Compatibility status** kartı da bulduğu kurs, mağaza ve randevu eklentilerini gösterir.

**4. Uygulamanızı bağlayın**
**Uygulama kurulumu › Web sitesi**'nde **WordPress sitem**'i seçin, sitenizin https adresini girin ve **Kaydet ve devam et**'i seçin. Adım, eklentinin bağlı olup olmadığını gösterir.

Eklentinin ayarları (giriş, satın almalar, video koruması, mağaza uygulaması ve diğerleri) uygulama bir sonraki açılışında, yeni bir derleme olmadan uygulanır. Giriş kodlarını varsayılan olarak Yallapp WhatsApp'tan gönderir. Eklenti, paketiniz etkin olduğu sürece Yallapp'ten güncellenir.

**Yeni bir alan adına mı taşınıyorsunuz?** Bir lisans aynı anda tek bir web sitesinde çalışır. Eski sitedeki eklentide devre dışı bırakın ya da **Lisans ve paket**'ten serbest bırakın, ardından yeni sitede etkinleştirin.

Rehberler: [WordPress eklentisini kurun](/docs/wordpress-plugin) ve [Lisansınızı etkinleştirin](/docs/wordpress-license).`,
    },
  },
  {
    key: "import-products-file",
    section: "stores",
    tags: ["products", "import", "csv", "store"],
    title: {
      en: "Can I import my products from a spreadsheet instead of adding them one by one?",
      ar: "هل يمكنني استيراد منتجاتي من جدول بيانات بدل إضافتها واحدًا واحدًا؟",
      tr: "Ürünlerimi tek tek eklemek yerine bir tablodan içe aktarabilir miyim?",
    },
    body: {
      en: "I have a few hundred products in an Excel sheet and no website. Is there a way to bring them into my store app at once, with their prices, stock and pictures?",
      ar: "لديّ بضع مئات من المنتجات في ملف Excel وليس لديّ موقع إلكتروني. هل توجد طريقة لإدخالها إلى تطبيق متجري دفعة واحدة، بأسعارها ومخزونها وصورها؟",
      tr: "Bir Excel tablosunda birkaç yüz ürünüm var ve web sitem yok. Bunları fiyatları, stokları ve resimleriyle mağaza uygulamama tek seferde getirmenin bir yolu var mı?",
    },
    answer: {
      en: `Yes. A store without a website imports products from a CSV file, a product feed or a Google Sheet. The same import works for a restaurant's menu, services and courses.

**1. Prepare the file**
Save your Excel sheet as CSV, with the column names in the first row, in English, Turkish or Arabic. We read name, price, description, sale price, category, SKU, stock and image (a link to the picture); name and price are needed.

**2. Import it**
1. On **Products**, open the ⋯ menu and choose **Import**.
2. Under **A CSV file**, choose your file, or use **Or a link to a feed or a sheet**: a product feed (RSS or Atom, like Google Merchant Center's) or a Google Sheet shared with anyone who has the link.
3. Select **Check the file**. You see the columns found, the first rows, and the rows that will be left out, with why.
4. Select **Import**, which shows how many rows it will bring in.

A row that names a product you already have updates it; the others are added. Pictures that couldn't be added are counted, so you can add them on each product's page. Variations, like sizes and colours, are set on each product's page too.

**A Wix export works too**
In Wix, open Store Products and choose Export, then choose that CSV here. Its products, variations, options, pictures and categories come in, with no connection to your Wix site.

**In a multi-vendor app**
Each place imports its own catalog in its panel, from Excel, CSV, TSV, JSON or a Google Sheets export, up to 5 MB a file, and can add product photos as a ZIP of pictures named after each product's SKU or barcode.

What you import shows in the app right away, without a new build.

Guides: [Products, orders and shipping](/docs/store-orders), [No website: manage everything in Yallapp](/docs/no-website) and [Multi-vendor apps](/docs/multi-vendor).`,
      ar: `نعم. يستورد المتجر الذي ليس له موقع منتجاته من ملف CSV أو موجز منتجات أو جدول Google Sheets. ويعمل الاستيراد نفسه لقائمة طعام المطعم والخدمات والدورات.

**1. جهّز الملف**
احفظ جدول Excel بصيغة CSV، مع أسماء الأعمدة في الصف الأول، بالإنجليزية أو التركية أو العربية. نقرأ الاسم، والسعر، والوصف، وسعر الخصم، والفئة، ورمز المنتج (SKU)، والمخزون، والصورة (رابط الصورة)؛ والاسم والسعر مطلوبان.

**2. استورده**
1. في **المنتجات** افتح قائمة ⋯ واختر **الاستيراد**.
2. ضمن **ملف CSV** اختر ملفك، أو استخدم **أو رابط موجز أو جدول**: موجز منتجات (RSS أو Atom، مثل موجز Google Merchant Center) أو جدول Google Sheets مشارك مع كل من لديه الرابط.
3. اختر **افحص الملف**. سترى الأعمدة التي وُجدت، والصفوف الأولى، والصفوف التي لن تُستورد مع السبب.
4. اختر **استورد**، ويُظهر الزر عدد الصفوف التي سيُدخلها.

الصف الذي يسمّي منتجًا موجودًا لديك يحدّثه، وتُضاف البقية. وتُعَدّ الصور التي تعذّرت إضافتها لتضيفها من صفحة كل منتج. وتُضبط المتغيّرات، مثل المقاسات والألوان، من صفحة كل منتج أيضًا.

**ملف التصدير من Wix يعمل كذلك**
في Wix افتح Store Products واختر Export، ثم اختر ذلك الملف هنا. تدخل منتجاته ومتغيّراته وخياراته وصوره وفئاته، دون اتصال بموقعك على Wix.

**في التطبيق متعدد البائعين**
يستورد كل مكان كتالوجه من لوحته، من Excel أو CSV أو TSV أو JSON أو ملف مُصدَّر من Google Sheets، حتى 5 ميغابايت للملف، ويمكنه إضافة صور المنتجات ملفَّ ZIP بصور مسمّاة برمز SKU أو الباركود لكل منتج.

يظهر ما تستورده في التطبيق فورًا، دون إصدار جديد.

الأدلة: [المنتجات والطلبات والشحن](/docs/store-orders) و[من دون موقع إلكتروني: أدِر كل شيء في Yallapp](/docs/no-website) و[التطبيقات متعددة المتاجر](/docs/multi-vendor).`,
      tr: `Evet. Web sitesi olmayan bir mağaza ürünlerini bir CSV dosyasından, bir ürün akışından ya da bir Google Sheets tablosundan içe aktarır. Aynı içe aktarma bir restoranın menüsü, hizmetler ve kurslar için de çalışır.

**1. Dosyayı hazırlayın**
Excel tablonuzu, ilk satırda İngilizce, Türkçe ya da Arapça sütun adlarıyla CSV olarak kaydedin. Ad, fiyat, açıklama, indirimli fiyat, kategori, SKU, stok ve görseli (resmin bağlantısı) okuruz; ad ve fiyat gereklidir.

**2. İçe aktarın**
1. **Ürünler**'de ⋯ menüsünü açın ve **İçe aktar**'ı seçin.
2. **Bir CSV dosyası** altında dosyanızı seçin ya da **Ya da bir akışın veya tablonun bağlantısı**'nı kullanın: bir ürün akışı (Google Merchant Center'ınki gibi RSS ya da Atom) veya bağlantıya sahip herkesle paylaşılmış bir Google Sheets tablosu.
3. **Dosyayı kontrol et**'i seçin. Bulunan sütunları, ilk satırları ve nedeniyle birlikte dışarıda kalacak satırları görürsünüz.
4. Kaç satır getireceğini gösteren **İçe aktar** düğmesini seçin.

Elinizde olan bir ürünü adlandıran satır onu günceller; diğerleri eklenir. Eklenemeyen resimler sayılır, böylece onları her ürünün sayfasında ekleyebilirsiniz. Beden ve renk gibi varyasyonlar da her ürünün sayfasında ayarlanır.

**Wix dışa aktarımı da çalışır**
Wix'te Store Products'ı açıp Export'u seçin, ardından o CSV'yi burada seçin. Ürünleri, varyasyonları, seçenekleri, resimleri ve kategorileri Wix sitenize bağlantı olmadan gelir.

**Çok satıcılı bir uygulamada**
Her işletme kendi kataloğunu panelinden Excel, CSV, TSV, JSON ya da bir Google Sheets dışa aktarımından, dosya başına 5 MB'a kadar içe aktarır ve ürün fotoğraflarını her ürünün SKU'su ya da barkoduyla adlandırılmış resimlerden oluşan bir ZIP olarak ekleyebilir.

İçe aktardıklarınız uygulamada yeni bir derleme olmadan hemen görünür.

Rehberler: [Ürünler, siparişler ve kargo](/docs/store-orders), [Web sitesi olmadan: her şeyi Yallapp'te yönetin](/docs/no-website) ve [Çok satıcılı uygulamalar](/docs/multi-vendor).`,
    },
  },
  {
    key: "business-app-what-it-does",
    section: "general",
    tags: ["yallapp-business", "mobile", "orders", "team"],
    title: {
      en: "What is Yallapp Business, and what can I do from it on my phone?",
      ar: "ما Yallapp Business، وما الذي أستطيع فعله به من هاتفي؟",
      tr: "Yallapp Business nedir ve telefonumdan onunla neler yapabilirim?",
    },
    body: {
      en: "I'm not always at a computer. Can I run my app from my phone, answer orders and messages there, and can the people on my team use it too?",
      ar: "لست أمام الحاسوب دائمًا. هل أستطيع إدارة تطبيقي من هاتفي والرد على الطلبات والرسائل من هناك؟ وهل يستطيع أعضاء فريقي استخدامه أيضًا؟",
      tr: "Her zaman bilgisayar başında değilim. Uygulamamı telefonumdan yönetip siparişlere ve mesajlara oradan yanıt verebilir miyim, ekibimdeki kişiler de kullanabilir mi?",
    },
    answer: {
      en: `Yallapp Business is Yallapp's own app for the people who run an app on Yallapp: your dashboard on your phone, for Android phones and iPhones, on Google Play and the App Store. It works on the same account and the same data as the dashboard.

**Sign in**
Use your dashboard's email and password. If two-step sign-in is on, it also asks for the 6-digit code from your authenticator app, or a recovery code. Under **More**, you can turn on **Unlock with fingerprint or face**. The store links are under **Get Yallapp Business** on **Your phones** in the dashboard.

**What it shows**
- **Today**: today's numbers, and **Needs you now**: orders in progress, appointments to confirm, conversations and course questions waiting, and notices about your account.
- Orders to accept, move on and refund, with **Kitchen mode** for restaurants; appointments to confirm or move; a ticket scanner at the door; donations.
- Quick edits: prices, stock and availability, publishing courses and adding lessons, and uploads to your Media library.
- **Chat** and **Inbox**, your app's users, **Stats**, **Send a notification**, and your builds with their store status.
- Apps made in Yallapp Studio get their own tools: food orders, shipments, rides, a multi-vendor app's orders and complaints, and a school's day at the gate, excuses, reports and leave.

Nothing is bought or paid in it: **Manage on yallapp.com.tr** opens the website.

**Your team**
The people on your team sign in with their own email and password, and see only the screens and apps their role allows. If you have several apps, choose one at the top.

Guide: [Yallapp Business, the app for you](/docs/yallapp-business).`,
      ar: `Yallapp Business هو تطبيق Yallapp الخاص بمن يديرون تطبيقًا على Yallapp: لوحة تحكمك على هاتفك، لهواتف Android وiPhone، على Google Play وApp Store. ويعمل على الحساب نفسه والبيانات نفسها التي في لوحة التحكم.

**تسجيل الدخول**
استخدم البريد الإلكتروني وكلمة المرور الخاصين بلوحة التحكم. وإن كان تسجيل الدخول بخطوتين مفعّلًا، فسيطلب أيضًا الرمز المكوّن من 6 أرقام من تطبيق المصادقة، أو رمز استرداد. ومن **المزيد** يمكنك تفعيل **الفتح ببصمة الإصبع أو الوجه**. وروابط المتجرين موجودة ضمن **نزّل Yallapp Business** في صفحة **هواتفك** بلوحة التحكم.

**ما يعرضه**
- **اليوم**: أرقام اليوم، و**بحاجة إليك الآن**: الطلبات الجارية، والمواعيد التي تنتظر التأكيد، والمحادثات وأسئلة الدورات المنتظرة، وتنبيهات حسابك.
- الطلبات لقبولها وتحريكها واسترداد مبالغها، مع **وضع المطبخ** للمطاعم؛ والمواعيد لتأكيدها أو نقلها؛ وماسح للتذاكر عند الباب؛ والتبرعات.
- تعديلات سريعة: الأسعار والمخزون والتوفّر، ونشر الدورات وإضافة الدروس، ورفع الملفات إلى مكتبة الوسائط.
- **المحادثات** و**الرسائل**، ومستخدمو تطبيقك، و**الإحصاءات**، و**إرسال إشعار**، وإصداراتك مع حالتها في المتاجر.
- للتطبيقات المصنوعة في Yallapp Studio أدواتها الخاصة: طلبات الطعام، والشحنات، والرحلات، وطلبات التطبيق متعدد البائعين وشكاواه، ويوم المدرسة عند البوابة وأعذار الغياب والتقارير والإجازات.

لا يُشترى فيه شيء ولا يُدفع: يفتح **الإدارة من yallapp.com.tr** الموقع الإلكتروني.

**فريقك**
يسجّل أعضاء فريقك الدخول ببريدهم وكلمة مرورهم، ولا يرون إلا الشاشات والتطبيقات التي يسمح بها دورهم. وإن كان لديك عدة تطبيقات فاختر واحدًا في الأعلى.

الدليل: [Yallapp Business، التطبيق المخصّص لك](/docs/yallapp-business).`,
      tr: `Yallapp Business, Yallapp'te bir uygulama yöneten kişiler için Yallapp'in kendi uygulamasıdır: telefonunuzdaki paneliniz; Android telefonlar ve iPhone'lar için, Google Play'de ve App Store'da. Panelle aynı hesap ve aynı veriler üzerinde çalışır.

**Giriş yapın**
Panelinizin e-postasını ve şifresini kullanın. İki adımlı giriş açıksa doğrulama uygulamanızdaki 6 haneli kodu ya da bir kurtarma kodunu da ister. **Diğer** altında **Parmak izi veya yüzle aç**'ı açabilirsiniz. Mağaza bağlantıları panelde **Telefonlarınız** sayfasındaki **Yallapp Business'ı indirin** altındadır.

**Gösterdikleri**
- **Bugün**: bugünün rakamları ve **Şimdi sizi bekleyenler**: süren siparişler, onay bekleyen randevular, bekleyen sohbetler ve kurs soruları ve hesabınızla ilgili bildirimler.
- Kabul edilecek, ilerletilecek ve iade edilecek siparişler, restoranlar için **Mutfak modu**; onaylanacak ya da taşınacak randevular; kapıda bilet tarayıcı; bağışlar.
- Hızlı düzenlemeler: fiyatlar, stok ve satışta olma durumu, kursları yayınlamak ve ders eklemek, Medya kitaplığınıza yükleme.
- **Sohbet** ve **Gelen kutusu**, uygulamanızın kullanıcıları, **Analitik**, **Bildirim gönder** ve mağaza durumlarıyla derlemeleriniz.
- Yallapp Studio'da yapılan uygulamaların kendi araçları vardır: yemek siparişleri, gönderiler, yolculuklar, çok satıcılı bir uygulamanın siparişleri ve şikâyetleri, bir okulun kapıdaki günü, mazeretler, raporlar ve izinler.

İçinde hiçbir şey satın alınmaz ya da ödenmez: **yallapp.com.tr'de yönetin** web sitesini açar.

**Ekibiniz**
Ekibinizdeki kişiler kendi e-posta ve şifreleriyle giriş yapar ve yalnızca rollerinin izin verdiği ekranları ve uygulamaları görür. Birden fazla uygulamanız varsa üstten birini seçin.

Rehber: [Yallapp Business, size özel uygulama](/docs/yallapp-business).`,
    },
  },
  {
    key: "business-app-notifications-phones",
    section: "general",
    tags: ["yallapp-business", "notifications", "security"],
    title: {
      en: "How do I choose which notifications Yallapp Business sends me, and sign out a lost phone?",
      ar: "كيف أختار الإشعارات التي يرسلها لي Yallapp Business، وأسجّل الخروج من هاتف مفقود؟",
      tr: "Yallapp Business'ın bana hangi bildirimleri göndereceğini nasıl seçerim ve kaybolan bir telefonda oturumu nasıl kapatırım?",
    },
    body: {
      en: "I want my phone to tell me about new orders but not about every review. And one of our old phones was lost: how do I make sure it no longer gets our notifications or opens our account?",
      ar: "أريد أن يُعلمني هاتفي بالطلبات الجديدة لا بكل تقييم. كما فُقد أحد هواتفنا القديمة: كيف أتأكد أنه لم يعد يتلقى إشعاراتنا ولا يفتح حسابنا؟",
      tr: "Telefonumun bana yeni siparişleri bildirmesini ama her değerlendirmeyi bildirmemesini istiyorum. Ayrıca eski telefonlarımızdan biri kayboldu: artık bildirimlerimizi almadığından ve hesabımızı açmadığından nasıl emin olurum?",
    },
    answer: {
      en: `Each phone chooses its own notifications, and you can sign any phone out from the dashboard.

**Choose this phone's notifications**
After you sign in, Yallapp Business asks to send you notifications. Under **More › Notifications**, turn each kind on or off: **New orders**, **New bookings**, **New messages**, **Chat messages**, **New reviews**, **Payments**, **Builds**, **Updates from Yallapp** and **Account notices**. Apps made in Studio add **New food orders**, **Shipments without a courier**, complaints, **Smart alerts** and the **Morning brief**. Tap a notification to open its screen.

Account notices tell you about your plan ending, your storage, your app's users nearing your plan's limit, and your website, payment keys or notification keys failing their daily check.

The people on your team get the alerts of their own areas: a new order to those who work on orders, a chat message to those who work on chat.

**Sign out a phone**
1. In the dashboard, open **Your phones** under **Account**. Each phone shows its name, Android or iPhone, the app's version, when it signed in and was last used, and **Notifications on** when it gets them.
2. Select **Sign out** next to a phone you no longer use or don't recognise: it stops getting your notifications. **Sign out every phone** signs them all out.

The app lists the same phones under **More › Signed-in devices**.

**To be safe**
Changing your password also signs out every phone, and **Sign out everywhere** on **Your account** signs you out of the website and of every phone. Removing someone from your team signs them out at once.

Guides: [Yallapp Business, the app for you](/docs/yallapp-business) and [Your account and support](/docs/account-and-support).`,
      ar: `يختار كل هاتف إشعاراته بنفسه، ويمكنك تسجيل الخروج من أي هاتف عبر لوحة التحكم.

**اختر إشعارات هذا الهاتف**
بعد تسجيل الدخول يطلب Yallapp Business إذنًا بإرسال الإشعارات. ومن **المزيد › الإشعارات** فعّل كل نوع أو أوقفه: **الطلبات الجديدة**، و**الحجوزات الجديدة**، و**الرسائل الجديدة**، و**رسائل المحادثات**، و**تقييمات جديدة**، و**المدفوعات**، و**الإصدارات**، و**مستجدات Yallapp**، و**تنبيهات الحساب**. وتضيف التطبيقات المصنوعة في Studio **طلبات الطعام الجديدة**، و**شحنات بلا مندوب**، والشكاوى، و**التنبيهات الذكية**، و**ملخّص الصباح**. اضغط على الإشعار لفتح شاشته.

تُعلمك تنبيهات الحساب باقتراب انتهاء باقتك، وبمساحة التخزين، وباقتراب مستخدمي تطبيقك من حد باقتك، وبإخفاق موقعك أو مفاتيح الدفع أو مفاتيح الإشعارات في الفحص اليومي.

ويتلقى أعضاء فريقك تنبيهات مجالاتهم: الطلب الجديد لمن يعملون على الطلبات، ورسالة المحادثة لمن يعملون على المحادثات.

**سجّل الخروج من هاتف**
1. في لوحة التحكم افتح **هواتفك** ضمن **الحساب**. يظهر لكل هاتف اسمه، وهل هو Android أو iPhone، وإصدار التطبيق، ومتى سجّل الدخول ومتى استُخدم آخر مرة، و**الإشعارات مفعّلة** حين يتلقاها.
2. اختر **تسجيل الخروج** بجانب هاتف لم تعد تستخدمه أو لا تعرفه: فيتوقف عن تلقي إشعاراتك. ويُخرج **تسجيل الخروج من كل الهواتف** جميع الهواتف.

ويعرض التطبيق الهواتف نفسها ضمن **المزيد › الأجهزة المسجّل دخولها**.

**للاحتياط**
تغيير كلمة المرور يُخرج كل الهواتف أيضًا، ويُخرجك **تسجيل الخروج من كل مكان** في **حسابك** من الموقع ومن كل هاتف. وإزالة شخص من فريقك تُخرجه فورًا.

الأدلة: [Yallapp Business، التطبيق المخصّص لك](/docs/yallapp-business) و[حسابك والدعم](/docs/account-and-support).`,
      tr: `Her telefon kendi bildirimlerini seçer ve herhangi bir telefonun oturumunu panelden kapatabilirsiniz.

**Bu telefonun bildirimlerini seçin**
Giriş yaptıktan sonra Yallapp Business size bildirim göndermek için izin ister. **Diğer › Bildirimler** altında her türü açın ya da kapatın: **Yeni siparişler**, **Yeni randevular**, **Yeni mesajlar**, **Sohbet mesajları**, **Yeni değerlendirmeler**, **Ödemeler**, **Derlemeler**, **Yallapp'ten haberler** ve **Hesap bildirimleri**. Studio'da yapılan uygulamalar **Yeni yemek siparişleri**, **Kuryesiz gönderiler**, şikâyetler, **Akıllı uyarılar** ve **Sabah özeti**'ni ekler. Bir bildirime dokunarak ekranını açın.

Hesap bildirimleri paketinizin bitmek üzere olduğunu, depolama alanınızı, uygulama kullanıcılarınızın paketinizin sınırına yaklaştığını ve web sitenizin, ödeme anahtarlarınızın ya da bildirim anahtarlarınızın günlük kontrolden geçemediğini bildirir.

Ekibinizdeki kişiler kendi alanlarının uyarılarını alır: yeni bir sipariş siparişlerle çalışanlara, bir sohbet mesajı sohbetle çalışanlara.

**Bir telefonun oturumunu kapatın**
1. Panelde **Hesap** altında **Telefonlarınız**'ı açın. Her telefon adını, Android mi iPhone mu olduğunu, uygulamanın sürümünü, ne zaman giriş yaptığını ve en son ne zaman kullanıldığını, bildirim alıyorsa **Bildirimler açık** ibaresini gösterir.
2. Artık kullanmadığınız ya da tanımadığınız bir telefonun yanında **Oturumu kapat**'ı seçin: bildirimlerinizi almayı bırakır. **Tüm telefonlarda oturumu kapat** hepsini kapatır.

Uygulama aynı telefonları **Diğer › Oturum açık cihazlar** altında listeler.

**Güvende olmak için**
Şifrenizi değiştirmek de tüm telefonlarda oturumu kapatır; **Hesabınız**'daki **Her yerden çıkış yap** sizi web sitesinden ve tüm telefonlardan çıkarır. Birini ekibinizden çıkarmak onun oturumunu hemen kapatır.

Rehberler: [Yallapp Business, size özel uygulama](/docs/yallapp-business) ve [Hesabınız ve destek](/docs/account-and-support).`,
    },
  },
  {
    key: "studio-market-buy-apply",
    section: "design",
    tags: ["studio-market", "templates", "design"],
    title: {
      en: "How do I buy a template on Studio Market and apply it to my Studio app?",
      ar: "كيف أشتري قالبًا من ماركت Studio وأطبّقه على تطبيقي في Studio؟",
      tr: "Studio Market'ten nasıl şablon satın alır ve Studio uygulamama uygularım?",
    },
    body: {
      en: "I found a design I like on Studio Market. Can I see it on my own app before paying, what happens to my current design, and what happens when the plan I buy ends?",
      ar: "وجدت تصميمًا أعجبني في ماركت Studio. هل أستطيع رؤيته على تطبيقي قبل الدفع؟ وماذا يحدث لتصميمي الحالي؟ وماذا يحدث عند انتهاء المدة التي أشتريها؟",
      tr: "Studio Market'te beğendiğim bir tasarım buldum. Ödemeden önce kendi uygulamamda görebilir miyim, mevcut tasarımıma ne olur ve aldığım plan bittiğinde ne olur?",
    },
    answer: {
      en: `Studio Market sells and shares whole app designs made in Yallapp Studio, for your Studio apps. Open **Studio Market** in Studio's menu, or browse it on the website at [Studio Market](/templates).

**Choose and try**
Each template's page shows its pages in phones, light and dark, in each of its languages, with what's included, the app kinds it fits and each plan's price in US dollars. **Try the demo** opens every page, and **Preview it on my app first** shows it with your app's name, logo and entries. Yallapp's own Studio demos are there as free templates too.

**Buy and apply**
1. **Choose a plan**: 1, 3 or 6 months, 1 or 2 years, or lifetime, as the designer offers them. A free template is applied from its page in one step.
2. Choose the app it goes on, or **Apply it later**; enter a designer's code if you have one, and tick the box that there are no refunds.
3. Pay by card on the payment provider's secure page; Yallapp doesn't keep your card details. The template is put on your app and the receipt is emailed to you.

Your app's design before the template is kept, and when your app is live, the template's design is published at once.

**In My templates**
- **Back to the previous design** returns your app to the design it had before.
- **Switch app** moves the template to another of your apps of the same kind, once every 30 days; it keeps its end date.
- **Update** takes the designer's newer version, on an active plan, a free template or lifetime.
- **Renew**: nothing renews by itself. We remind you 14 days before the end and on the last day.

When a plan ends, the design either stays in your app without updates or your app goes back to its previous design, as the designer chose; the template's page says which before you buy. Templates are digital content applied at once, so they can't be refunded.

Guide: [Studio Market: buying, applying and selling templates](/docs/studio-market).`,
      ar: `يبيع ماركت Studio ويشارك تصاميم تطبيقات كاملة صُنعت في Yallapp Studio، لتطبيقاتك في Studio. افتح **ماركت Studio** من قائمة Studio، أو تصفّحه على الموقع في [ماركت Studio](/templates).

**اختر وجرّب**
تعرض صفحة كل قالب صفحاته داخل هواتف، بالوضعين الفاتح والداكن وبكل لغاته، مع ما يتضمنه، وأنواع التطبيقات التي تناسبه، وسعر كل مدة بالدولار الأمريكي. يفتح **جرّب الديمو** كل الصفحات، ويعرضه **شوفه على تطبيقي الأول** باسم تطبيقك وشعاره ومحتواه. وتوجد هناك أيضًا عروض Yallapp التجريبية في Studio قوالبَ مجانية.

**اشترِ وطبّق**
1. **اختار الباقة**: شهر أو 3 أو 6 أشهر، أو سنة أو سنتان، أو مدى الحياة، بحسب ما يعرضه المصمم. أما القالب المجاني فيُطبَّق من صفحته بخطوة واحدة.
2. اختر التطبيق الذي سيُطبَّق عليه، أو **طبّقه بعدين**؛ وأدخل رمز المصمم إن كان لديك، وحدّد المربع الذي يقرّ بعدم استرداد المبلغ.
3. ادفع بالبطاقة في صفحة مزوّد الدفع الآمنة؛ لا يحتفظ Yallapp ببيانات بطاقتك. يُطبَّق القالب على تطبيقك ويصلك الإيصال بالبريد الإلكتروني.

يُحفظ تصميم تطبيقك السابق للقالب، وإن كان تطبيقك منشورًا يُنشر تصميم القالب فورًا.

**في تمبلتاتي**
- يعيد **ارجع للتصميم القديم** تطبيقك إلى التصميم الذي كان عليه.
- ينقل **غيّر التطبيق** القالب إلى تطبيق آخر لديك من النوع نفسه، مرة كل 30 يومًا، مع بقاء تاريخ انتهائه.
- يأخذ **حدّث** الإصدار الأحدث من المصمم، مع مدة نشطة أو قالب مجاني أو مدى الحياة.
- **جدّد**: لا شيء يتجدد تلقائيًا. نذكّرك قبل النهاية بـ 14 يومًا وفي اليوم الأخير.

عند انتهاء المدة، إما أن يبقى التصميم في تطبيقك دون تحديثات، وإما أن يعود تطبيقك إلى تصميمه السابق، بحسب ما اختاره المصمم؛ وتذكر صفحة القالب ذلك قبل الشراء. والقوالب محتوى رقمي يُطبَّق فورًا، لذا لا يمكن استرداد ثمنها.

الدليل: [ماركت Studio: شراء القوالب وتطبيقها وبيعها](/docs/studio-market).`,
      tr: `Studio Market, Yallapp Studio'da yapılmış tüm uygulama tasarımlarını Studio uygulamalarınız için satar ve paylaşır. Studio'nun menüsünde **Studio Market**'i açın ya da web sitesinde [Studio Market](/templates) sayfasına göz atın.

**Seçin ve deneyin**
Her şablonun sayfası, sayfalarını telefonların içinde, açık ve koyu, her dilinde; neyin dahil olduğunu, uygun olduğu uygulama türlerini ve her planın ABD doları cinsinden fiyatını gösterir. **Demoyu dene** her sayfayı açar; **Önce uygulamamda gör** onu uygulamanızın adı, logosu ve içerikleriyle gösterir. Yallapp'in kendi Studio demoları da orada ücretsiz şablon olarak bulunur.

**Satın alın ve uygulayın**
1. **Bir plan seçin**: tasarımcının sunduğuna göre 1, 3 ya da 6 ay, 1 ya da 2 yıl veya ömür boyu. Ücretsiz bir şablon sayfasından tek adımda uygulanır.
2. Uygulanacağı uygulamayı ya da **Sonra uygula**'yı seçin; varsa bir tasarımcı kodu girin ve iade olmadığını onaylayan kutuyu işaretleyin.
3. Ödeme sağlayıcısının güvenli sayfasında kartla ödeyin; Yallapp kart bilgilerinizi saklamaz. Şablon uygulamanıza konur ve makbuz size e-postayla gönderilir.

Uygulamanızın şablondan önceki tasarımı saklanır; uygulamanız yayındaysa şablonun tasarımı hemen yayınlanır.

**Şablonlarım'da**
- **Önceki tasarıma dön**, uygulamanızı önceki tasarımına döndürür.
- **Uygulamayı değiştir**, şablonu aynı türdeki başka bir uygulamanıza 30 günde bir taşır; bitiş tarihi aynı kalır.
- **Güncelle**, etkin bir planda, ücretsiz bir şablonda ya da ömür boyu planda tasarımcının yeni sürümünü alır.
- **Yenile**: hiçbir şey kendiliğinden yenilenmez. Bitişten 14 gün önce ve son gün size hatırlatırız.

Bir plan bittiğinde tasarım ya güncellemesiz olarak uygulamanızda kalır ya da uygulamanız önceki tasarımına döner; bunu tasarımcı seçer ve şablonun sayfası satın almadan önce hangisi olduğunu söyler. Şablonlar hemen uygulanan dijital içerik olduğundan iade edilemez.

Rehber: [Studio Market: şablon satın almak, uygulamak ve satmak](/docs/studio-market).`,
    },
  },
  {
    key: "studio-market-sell-designs",
    section: "design",
    tags: ["studio-market", "designers", "earnings"],
    title: {
      en: "How can I sell my own app designs on Studio Market, and how am I paid?",
      ar: "كيف أبيع تصاميم تطبيقاتي على ماركت Studio، وكيف أحصل على أرباحي؟",
      tr: "Kendi uygulama tasarımlarımı Studio Market'te nasıl satarım ve bana nasıl ödeme yapılır?",
    },
    body: {
      en: "I design apps in Yallapp Studio for my clients. Can I publish my designs as templates on Studio Market, who sets the prices, and how do payouts work?",
      ar: "أصمّم تطبيقات في Yallapp Studio لعملائي. هل أستطيع نشر تصاميمي قوالبَ على ماركت Studio؟ ومن يحدد الأسعار؟ وكيف تُصرف الأرباح؟",
      tr: "Müşterilerim için Yallapp Studio'da uygulama tasarlıyorum. Tasarımlarımı Studio Market'te şablon olarak yayınlayabilir miyim, fiyatları kim belirler ve ödemeler nasıl işler?",
    },
    answer: {
      en: `Yes. Studio is free for designers, and you don't need an app or a plan of your own to design templates.

**1. Become a designer**
Select **Become a designer** on Studio Market: your name as buyers see it, your address, the country you're paid in, and the Studio Market designer terms, including Yallapp's 25% share.

**2. Publish a template**
In **Your designer area**, **Publish a template** has seven steps on one page: the Studio project, the title and description in each language, the pictures (your pages drawn as the app draws them), up to three app kinds and tags, the plans, what happens after a plan ends, and **Send for review** with a note to our team. Use only photos, fonts and icons you own or have the rights to, no other brand's names or logos, and no contact details or outside links in the screens.

Our team reviews a template the first time it's published: it goes from **In review** to **Published**, or back to you as **Changes requested** with our notes. Later updates go live without another review.

**3. Prices and discounts**
Set a price in US dollars for each plan you offer, from 1 to 10,000 dollars, or make the template free. Under **Discounts**, add **Price drops**, a **Flash sale** (up to 14 days, with a countdown) and **Coupon codes** you give out, each an amount or a percentage off. Nothing stacks: a buyer gets the better price, and a discounted price is never below 1 dollar.

**4. Earnings**
You always get exactly 75% of each sale: Yallapp's 25% includes taxes, the card payment fees and the transfer fees. Earnings are paid out on the 1st of every month for the sales paid up to the end of the month before, once your balance is USD 250 or more and the review of your details is complete; otherwise it carries over. Before your first payout, **Earnings** asks for your name as on your ID, your country, your ID and your bank details. You can publish before that.

Guide: [Studio Market: buying, applying and selling templates](/docs/studio-market).`,
      ar: `نعم. Studio مجاني للمصممين، ولا تحتاج إلى تطبيق أو باقة خاصة بك لتصميم القوالب.

**1. سجّل مصممًا**
اختر **ابدأ كمصمم** في ماركت Studio: اسمك كما يراه المشترون، وعنوانك، والبلد الذي تُصرف لك فيه الأرباح، وشروط المصممين في ماركت Studio، ومنها حصة Yallapp البالغة 25%.

**2. انشر قالبًا**
في **مساحة المصمم بتاعتك** يضم **انشر تمبلت** سبع خطوات في صفحة واحدة: مشروع Studio، والعنوان والوصف بكل لغة، والصور (صفحاتك مرسومة كما يرسمها التطبيق)، وحتى ثلاثة أنواع من التطبيقات والوسوم، والمدد، وما يحدث بعد انتهاء المدة، ثم **ابعته للمراجعة** مع ملاحظة لفريقنا. استخدم فقط الصور والخطوط والأيقونات التي تملكها أو تملك حقوقها، دون أسماء علامات تجارية أخرى أو شعاراتها، ودون بيانات تواصل أو روابط خارجية في الشاشات.

يراجع فريقنا القالب عند نشره أول مرة: فينتقل من **تحت المراجعة** إلى **منشور**، أو يعود إليك بحالة **مطلوب تعديلات** مع ملاحظاتنا. وتُنشر التحديثات اللاحقة دون مراجعة أخرى.

**3. الأسعار والخصومات**
حدّد سعرًا بالدولار الأمريكي لكل مدة تعرضها، من 1 إلى 10,000 دولار، أو اجعل القالب مجانيًا. ومن **الخصومات** أضف **تخفيضات الأسعار** و**عرض سريع** (حتى 14 يومًا، مع عدّاد تنازلي) و**أكواد الخصم** التي توزعها، وكل منها مبلغ أو نسبة. لا يُجمع خصمان: يحصل المشتري على السعر الأفضل، ولا يقل السعر بعد الخصم عن دولار واحد.

**4. الأرباح**
تحصل دائمًا على 75% بالضبط من كل عملية بيع: فحصة Yallapp البالغة 25% تشمل الضرائب ورسوم الدفع بالبطاقة ورسوم التحويل. وتُصرف الأرباح في اليوم الأول من كل شهر عن المبيعات المدفوعة حتى نهاية الشهر السابق، متى بلغ رصيدك 250 دولارًا أمريكيًا أو أكثر واكتملت مراجعة بياناتك؛ وإلا يُرحَّل الرصيد. وقبل أول صرف تطلب صفحة **أرباحك** اسمك كما في هويتك، وبلدك، وهويتك، وبياناتك المصرفية. ويمكنك النشر قبل ذلك.

الدليل: [ماركت Studio: شراء القوالب وتطبيقها وبيعها](/docs/studio-market).`,
      tr: `Evet. Studio tasarımcılar için ücretsizdir ve şablon tasarlamak için kendinize ait bir uygulamaya ya da pakete ihtiyacınız yoktur.

**1. Tasarımcı olun**
Studio Market'te **Tasarımcı olun**'u seçin: alıcıların göreceği adınız, adresiniz, ödeme aldığınız ülke ve Yallapp'in %25 payını da içeren Studio Market tasarımcı koşulları.

**2. Şablon yayınlayın**
**Tasarımcı alanınız**'da **Şablon yayınla** tek sayfada yedi adımdan oluşur: Studio projesi, her dilde başlık ve açıklama, resimler (sayfalarınız, uygulamanın çizdiği gibi), en fazla üç uygulama türü ve etiketler, planlar, bir plan bittikten sonra ne olacağı ve ekibimize bir notla **İncelemeye gönder**. Yalnızca sahibi olduğunuz ya da hakkına sahip olduğunuz fotoğrafları, yazı tiplerini ve simgeleri kullanın; ekranlarda başka markaların adları ya da logoları, iletişim bilgileri veya dış bağlantılar olmasın.

Ekibimiz bir şablonu ilk yayınlandığında inceler: şablon **İncelemede**'den **Yayında**'ya geçer ya da notlarımızla **Değişiklik istendi** olarak size döner. Sonraki güncellemeler yeniden incelenmeden yayına çıkar.

**3. Fiyatlar ve indirimler**
Sunduğunuz her plan için 1 ile 10.000 dolar arasında ABD doları cinsinden bir fiyat belirleyin ya da şablonu ücretsiz yapın. **İndirimler** altında **Fiyat düşüşleri**, bir **Flaş indirim** (geri sayımla en fazla 14 gün) ve dağıttığınız **Kupon kodları** ekleyin; her biri bir tutar ya da yüzde indirimidir. İndirimler birleşmez: alıcı daha iyi fiyatı alır ve indirimli fiyat asla 1 doların altına inmez.

**4. Kazançlar**
Her satışın her zaman tam %75'ini alırsınız: Yallapp'in %25'i vergileri, kartla ödeme ücretlerini ve transfer ücretlerini içerir. Kazançlar her ayın 1'inde, bir önceki ayın sonuna kadar ödenen satışlar için, bakiyeniz 250 USD veya üzerindeyse ve bilgilerinizin incelemesi tamamlandıysa ödenir; aksi hâlde bakiye bir sonraki aya devreder. İlk ödemenizden önce **Kazançlar**, kimliğinizdeki adınızı, ülkenizi, kimliğinizi ve banka bilgilerinizi ister. Bundan önce de yayın yapabilirsiniz.

Rehber: [Studio Market: şablon satın almak, uygulamak ve satmak](/docs/studio-market).`,
    },
  },
  {
    key: "plans-per-app-billing",
    section: "general",
    tags: ["plans", "billing", "account"],
    title: {
      en: "Does each app need its own plan, and what can I do before I pay?",
      ar: "هل يحتاج كل تطبيق إلى باقة خاصة به، وما الذي أستطيع فعله قبل الدفع؟",
      tr: "Her uygulamanın kendi paketi mi gerekir ve ödemeden önce neler yapabilirim?",
    },
    body: {
      en: "I signed up and I'm building two apps, a store and a delivery project in Yallapp Studio. Do I pay once for my account or for each app, and when do I actually need to pay?",
      ar: "سجّلت وأبني تطبيقين: متجرًا ومشروع توصيل في Yallapp Studio. هل أدفع مرة واحدة عن حسابي أم عن كل تطبيق؟ ومتى أحتاج إلى الدفع فعلًا؟",
      tr: "Kaydoldum ve iki uygulama yapıyorum: bir mağaza ve Yallapp Studio'da bir teslimat projesi. Hesabım için bir kez mi, yoksa her uygulama için mi öderim ve ne zaman gerçekten ödemem gerekir?",
    },
    answer: {
      en: `Your account is active from the moment you sign up. Each app has its own plan and price, and is renewed on its own.

**Before you pay**
You can set up your app, design it, add its content and try it on **Preview your app**. Building it, downloading its files and having us publish it need the app's own plan: a **Publish it for me** request reaches our team once the app's plan is paid for.

**Which plans**
- Regular apps are on the regular plans: Starter, Growth, Pro or Business.
- Projects made in Yallapp Studio are on Studio's own plans.

A Studio project can't be on a regular plan, and a regular app can't be on a Studio plan. The [pricing page](/pricing) has the current prices, what each plan includes and any free trial.

**Pay for an app**
1. Choose the app in the app menu at the top of your dashboard.
2. Open **Plan** (**License & plan** for apps on a WordPress site).
3. **What you pay for** shows the app's plan and what it uses. Choose a plan, enter a **Coupon code** and select **Apply** if you have one, then pay by card on the payment provider's secure page. Each receipt is under **Payments** on the same page. You can also arrange your payment with our team on WhatsApp.

**Renewals and changes**
A payment adds its period to the end of the current plan, so renewing early loses no days. We remind you 7 days and 1 day before an app's plan ends, and on the day it ends; then the app pauses until the plan is renewed. A higher plan starts at once, with the days left on your current plan credited; a lower one starts when the paid period ends.

**More apps**
Choose **Add an app** in the same menu. An account can hold up to 20 apps.

Guides: [Plans, billing and coupons](/docs/plans-and-billing) and [Several apps in one account](/docs/several-apps).`,
      ar: `يصبح حسابك نشطًا منذ لحظة التسجيل. ولكل تطبيق باقته وسعره، ويُجدَّد وحده.

**قبل الدفع**
يمكنك إعداد تطبيقك وتصميمه وإضافة محتواه وتجربته في **معاينة تطبيقك**. أما بناؤه وتنزيل ملفاته ونشرنا له فتحتاج إلى باقة خاصة بالتطبيق: إذ يصل طلب **انشره بدالي** إلى فريقنا بعد دفع باقة التطبيق.

**أي الباقات**
- التطبيقات العادية على الباقات العادية: Starter أو Growth أو Pro أو Business.
- المشاريع المصنوعة في Yallapp Studio على باقات Studio الخاصة.

لا يمكن أن يكون مشروع Studio على باقة عادية، ولا أن يكون تطبيق عادي على باقة Studio. وتعرض [صفحة الأسعار](/pricing) الأسعار الحالية وما تتضمنه كل باقة وأي فترة تجريبية مجانية.

**ادفع عن تطبيق**
1. اختر التطبيق من قائمة التطبيقات أعلى لوحة التحكم.
2. افتح **الباقة** (**الترخيص والباقة** للتطبيقات المبنية على موقع WordPress).
3. تعرض **إنت بتدفع على إيه** باقة التطبيق وما يستخدمه منها. اختر باقة، وأدخل **كود الخصم** واختر **طبّق** إن كان لديك، ثم ادفع بالبطاقة في صفحة مزوّد الدفع الآمنة. وتجد كل إيصال ضمن **المدفوعات** في الصفحة نفسها. ويمكنك أيضًا ترتيب الدفع مع فريقنا على WhatsApp.

**التجديد والتغيير**
يضيف كل دفع مدته إلى نهاية الباقة الحالية، فلا تخسر أيامًا إن جدّدت مبكرًا. نذكّرك قبل انتهاء باقة التطبيق بـ 7 أيام وبيوم واحد، وفي يوم انتهائها؛ ثم يتوقف التطبيق مؤقتًا حتى تُجدَّد الباقة. وتبدأ الباقة الأعلى فورًا مع احتساب الأيام المتبقية من باقتك الحالية، أما الأدنى فتبدأ عند انتهاء المدة المدفوعة.

**تطبيقات أخرى**
اختر **إضافة تطبيق** من القائمة نفسها. ويمكن أن يضم الحساب حتى 20 تطبيقًا.

الأدلة: [الباقات والفوترة والقسائم](/docs/plans-and-billing) و[عدة تطبيقات في حساب واحد](/docs/several-apps).`,
      tr: `Hesabınız kaydolduğunuz andan itibaren etkindir. Her uygulamanın kendi paketi ve fiyatı vardır ve kendi başına yenilenir.

**Ödemeden önce**
Uygulamanızı kurabilir, tasarlayabilir, içeriğini ekleyebilir ve **Uygulamanızı önizleyin**'de deneyebilirsiniz. Onu derlemek, dosyalarını indirmek ve bizim yayınlamamız için uygulamanın kendi paketi gerekir: bir **Benim için yayınlayın** talebi, uygulamanın paketi ödendiğinde ekibimize ulaşır.

**Hangi paketler**
- Normal uygulamalar normal paketlerdedir: Starter, Growth, Pro veya Business.
- Yallapp Studio'da yapılan projeler Studio'nun kendi paketlerindedir.

Bir Studio projesi normal bir pakette, normal bir uygulama da bir Studio paketinde olamaz. [Fiyatlandırma sayfası](/pricing) güncel fiyatları, her paketin neleri içerdiğini ve varsa ücretsiz denemeyi gösterir.

**Bir uygulama için ödeyin**
1. Panelinizin üstündeki uygulama menüsünden uygulamayı seçin.
2. **Paket**'i açın (WordPress sitesindeki uygulamalar için **Lisans ve paket**).
3. **Neye ödüyorsunuz**, uygulamanın paketini ve ondan ne kullandığını gösterir. Bir paket seçin, varsa **Kupon kodu** girip **Uygula**'yı seçin, ardından ödeme sağlayıcısının güvenli sayfasında kartla ödeyin. Her makbuz aynı sayfada **Ödemeler** altındadır. Ödemenizi WhatsApp'ta ekibimizle de ayarlayabilirsiniz.

**Yenilemeler ve değişiklikler**
Bir ödeme, süresini mevcut paketin sonuna ekler; erken yenilemek gün kaybettirmez. Bir uygulamanın paketi bitmeden 7 gün ve 1 gün önce ve bittiği gün size hatırlatırız; ardından uygulama, paket yenilenene kadar duraklar. Daha yüksek bir paket, mevcut paketinizde kalan günler hesaba katılarak hemen başlar; daha düşük bir paket ödenmiş süre bittiğinde başlar.

**Başka uygulamalar**
Aynı menüden **Uygulama ekle**'yi seçin. Bir hesapta en fazla 20 uygulama olabilir.

Rehberler: [Paketler, faturalandırma ve kuponlar](/docs/plans-and-billing) ve [Tek hesapta birden fazla uygulama](/docs/several-apps).`,
    },
  },
  {
    key: "team-members-and-support",
    section: "general",
    tags: ["team", "account", "support"],
    title: {
      en: "How do I give my staff access to the dashboard, and how do I reach Yallapp support?",
      ar: "كيف أمنح موظفيّ صلاحية الدخول إلى لوحة التحكم، وكيف أتواصل مع دعم Yallapp؟",
      tr: "Çalışanlarıma panele nasıl erişim veririm ve Yallapp desteğine nasıl ulaşırım?",
    },
    body: {
      en: "Two people help me with orders and products. I don't want to share my password with them. How do I invite them with limited access, and how do I get help from the Yallapp team?",
      ar: "يساعدني شخصان في الطلبات والمنتجات، ولا أريد مشاركة كلمة مروري معهما. كيف أدعوهما بصلاحيات محدودة؟ وكيف أحصل على مساعدة من فريق Yallapp؟",
      tr: "Siparişler ve ürünlerde bana iki kişi yardım ediyor. Şifremi onlarla paylaşmak istemiyorum. Onları sınırlı erişimle nasıl davet ederim ve Yallapp ekibinden nasıl yardım alırım?",
    },
    answer: {
      en: `Invite each person on **Team**, with only what they need; never share your own sign-in.

**Invite someone**
1. Open **Team** under **Account**. Only you, the owner, see this page.
2. Under **Invite someone**, enter their **Name** and **Email** and choose a **Role**:
   - **Manager**: everything except **License & plan**, payments, the team, and changing an app's type or where its content comes from.
   - **Staff**: only the areas you tick under **What Staff can work on**, such as **Orders & kitchen**, **Catalog & content**, **Chat** or **Analytics**. Never the app's settings.
3. If you have several apps, choose **All apps** or **Only these apps** under **Apps**.
4. Select **Send invitation**. We email them a link that works once, for 7 days. Links nobody has used yet are under **Invitations waiting**, with **Send again** and **Cancel**.

Each person signs in with their own email and password, on the website and in Yallapp Business, and sees only what their role allows.

**Change or remove access**
Under **People on the team**, **Change access** applies at once. **Remove**, then **Yes, remove**, signs them out at once, on the website and on every phone. **Activity** shows who did what.

**Getting help**
- **Support** in your dashboard opens WhatsApp, the fastest way to reach us. We have a number for customers in Egypt, one for customers in Türkiye and one for everywhere else; the dashboard opens the one for your account's country.
- Email, for anything you'd rather put in writing.
- The guides in /docs, for step-by-step answers.

Send us a screenshot and the step you're on. When you ask, our team can open your dashboard to help you; you'll see a bar at the top while they do.

Guides: [Your team](/docs/team) and [Your account and support](/docs/account-and-support).`,
      ar: `ادعُ كل شخص من صفحة **الفريق** بما يحتاج إليه فقط؛ ولا تشارك بيانات دخولك أبدًا.

**ادعُ شخصًا**
1. افتح **الفريق** ضمن **الحساب**. لا يرى هذه الصفحة إلا أنت، المالك.
2. ضمن **ادعُ شخصًا** أدخل **الاسم** و**البريد الإلكتروني** واختر **الدور**:
   - **مدير**: كل شيء عدا **الترخيص والباقة** والمدفوعات والفريق وتغيير نوع التطبيق أو مصدر محتواه.
   - **موظف**: المجالات التي تحددها فقط ضمن **ما يمكن للموظف العمل عليه**، مثل **الطلبات والمطبخ** و**الكتالوج والمحتوى** و**المحادثات** و**الإحصاءات**. ولا يصل أبدًا إلى إعدادات التطبيق.
3. إن كان لديك عدة تطبيقات فاختر **كل التطبيقات** أو **هذه التطبيقات فقط** ضمن **التطبيقات**.
4. اختر **أرسل الدعوة**. نرسل إليه بالبريد رابطًا يعمل مرة واحدة لمدة 7 أيام. وتجد الروابط التي لم تُستخدم بعد ضمن **دعوات بانتظار القبول**، مع **أرسلها مجددًا** و**إلغاء**.

يسجّل كل شخص الدخول ببريده وكلمة مروره، على الموقع وفي Yallapp Business، ولا يرى إلا ما يسمح به دوره.

**غيّر الصلاحيات أو أزِلها**
ضمن **أعضاء الفريق** يُطبَّق **تغيير الصلاحيات** فورًا. ويُخرجه **إزالة** ثم **نعم، أزِله** فورًا، من الموقع ومن كل هاتف. ويعرض **النشاط** من فعل ماذا.

**الحصول على المساعدة**
- يفتح **الدعم** في لوحة التحكم WhatsApp، وهو أسرع طريق للوصول إلينا. لدينا رقم لعملاء مصر ورقم لعملاء تركيا ورقم لباقي الدول، وتفتح لوحة التحكم الرقم المناسب لبلد حسابك.
- البريد الإلكتروني، لما تفضّل كتابته.
- الأدلة في /docs، لإجابات خطوة بخطوة.

أرسل إلينا لقطة شاشة والخطوة التي وصلت إليها. وعندما تطلب، يمكن لفريقنا فتح لوحة تحكمك لمساعدتك، وسترى شريطًا في الأعلى أثناء ذلك.

الأدلة: [فريقك](/docs/team) و[حسابك والدعم](/docs/account-and-support).`,
      tr: `Her kişiyi **Ekip** sayfasından, yalnızca ihtiyaç duyduğu erişimle davet edin; kendi giriş bilgilerinizi asla paylaşmayın.

**Birini davet edin**
1. **Hesap** altında **Ekip**'i açın. Bu sayfayı yalnızca siz, sahip olarak görürsünüz.
2. **Birini davet edin** altında **Ad** ve **E-posta**'yı girin ve bir **Rol** seçin:
   - **Yönetici**: **Lisans ve paket**, ödemeler, ekip ve bir uygulamanın türünü ya da içeriğinin nereden geldiğini değiştirmek dışında her şey.
   - **Personel**: yalnızca **Personelin çalışabileceği alanlar** altında işaretlediğiniz alanlar, örneğin **Siparişler ve mutfak**, **Katalog ve içerik**, **Sohbet** ya da **Analiz**. Uygulamanın ayarlarına asla erişemez.
3. Birden fazla uygulamanız varsa **Uygulamalar** altında **Tüm uygulamalar** ya da **Yalnızca bu uygulamalar**'ı seçin.
4. **Davet gönder**'i seçin. Ona bir kez ve 7 gün boyunca çalışan bir bağlantı e-postayla göndeririz. Henüz kullanılmamış bağlantılar **Bekleyen davetler** altında, **Yeniden gönder** ve **İptal et** ile birlikte durur.

Her kişi web sitesinde ve Yallapp Business'ta kendi e-posta ve şifresiyle giriş yapar ve yalnızca rolünün izin verdiklerini görür.

**Erişimi değiştirin ya da kaldırın**
**Ekipteki kişiler** altında **Erişimi değiştir** hemen uygulanır. **Çıkar**, ardından **Evet, çıkar**, kişinin web sitesindeki ve tüm telefonlardaki oturumunu hemen kapatır. **Etkinlik**, kimin ne yaptığını gösterir.

**Yardım almak**
- Paneldeki **Destek**, bize ulaşmanın en hızlı yolu olan WhatsApp'ı açar. Türkiye'deki müşteriler, Mısır'daki müşteriler ve diğer ülkeler için birer numaramız var; panel hesabınızın ülkesine uygun olanı açar.
- Yazılı iletmeyi tercih ettiğiniz her şey için e-posta.
- Adım adım yanıtlar için /docs'taki rehberler.

Bize bir ekran görüntüsü ve bulunduğunuz adımı gönderin. İstediğinizde ekibimiz size yardım etmek için panelinizi açabilir; bu sırada üstte bir çubuk görürsünüz.

Rehberler: [Ekibiniz](/docs/team) ve [Hesabınız ve destek](/docs/account-and-support).`,
    },
  },
];
