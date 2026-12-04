import type { AppWord } from "../app-words";
import type { Field, Pack, PremiumDesignId } from "../premium-designs";

/**
 * 243 Each whole design's own voice for the kind (the Studio audit's #4: the
 * seven designs of a kind said the same words in other colours). Golden hour
 * keeps the kind's own words (pd…Kicker, Headline, Line, List in
 * app-words.ts); each other design says them its own way:
 * - Garden (fresh): everyday and light;
 * - After dark (evening): the evening, after work;
 * - Clear water (ocean): clear and easy;
 * - Editorial (classic): the house's own, considered;
 * - Bloom (rose): personal, for someone you love;
 * - Monochrome luxe (mono): terse, a word or two.
 * The kicker, the headline (a line break where it turns), the line under it
 * and the list's title, in English, Modern Standard Arabic and Turkish. No
 * number, price, rating or promise is made up: the facts stay the owner's.
 */

export const VOICE_FIELDS = ["Kicker", "Headline", "Line", "List"] as const satisfies readonly Field[];

type Said = readonly [kicker: string, headline: string, line: string, list: string];
type Voice = { en: Said; ar: Said; tr: Said };
export type VoiceDesign = Exclude<PremiumDesignId, "warm">;

export const DESIGN_VOICES: Partial<Record<Pack, Record<VoiceDesign, Voice>>> = {
  // An academy (the premium academy too).
  Ac: {
    fresh: {
      en: ["Learn something new", "A little every day\ngoes a long way", "Short lessons that fit into any day.", "Start here"],
      ar: ["تعلّم شيئًا جديدًا", "قليل كل يوم\nيصنع الكثير", "دروس قصيرة تناسب أي يوم.", "ابدأ رحلتك"],
      tr: ["Yeni bir şey öğrenin", "Her gün biraz,\nzamanla çok", "Her güne sığan kısa dersler.", "Buradan başlayın"],
    },
    evening: {
      en: ["After hours", "Your evenings,\nwell spent", "Learn after work, at the pace that suits you.", "Learn tonight"],
      ar: ["بعد العمل", "أمسياتك\nفي ما ينفعك", "تعلّم بعد العمل بالسرعة التي تناسبك.", "تعلّم الليلة"],
      tr: ["Mesaiden sonra", "Akşamlarınızı\ndeğerlendirin", "İşten sonra, size uyan hızda öğrenin.", "Bu akşam öğrenin"],
    },
    ocean: {
      en: ["Clear and simple", "Learn with\na clear path", "Every course laid out lesson by lesson.", "Our courses"],
      ar: ["واضح وبسيط", "تعلّم\nبطريق واضح", "كل دورة مرتّبة درسًا بعد درس.", "دوراتنا"],
      tr: ["Açık ve sade", "Net bir yolla\nöğrenin", "Her kurs ders ders düzenlenmiş.", "Kurslarımız"],
    },
    classic: {
      en: ["The academy", "Knowledge,\nwell taught", "Courses made with care, from the first lesson to the certificate.", "The course list"],
      ar: ["الأكاديمية", "علمٌ\nيُقدَّم بإتقان", "دورات أُعدّت بعناية، من الدرس الأول حتى الشهادة.", "قائمة الدورات"],
      tr: ["Akademi", "İyi öğretilmiş\nbilgi", "Özenle hazırlanmış kurslar, ilk dersten sertifikaya.", "Kurs listesi"],
    },
    rose: {
      en: ["Made for you", "Grow at\nyour own pace", "Learn what matters to you, one lesson at a time.", "Courses to love"],
      ar: ["صُمّم لك", "انمُ\nبالسرعة التي تناسبك", "تعلّم ما يهمك، درسًا بعد درس.", "دورات ستحبها"],
      tr: ["Sizin için", "Kendi hızınızda\nbüyüyün", "Sizin için önemli olanı ders ders öğrenin.", "Seveceğiniz kurslar"],
    },
    mono: {
      en: ["Learn", "Skills.\nNothing else.", "Courses. Lessons. Certificates.", "Index"],
      ar: ["تعلّم", "مهارات.\nولا شيء غيرها.", "دورات. دروس. شهادات.", "الفهرس"],
      tr: ["Öğren", "Beceriler.\nBaşka bir şey değil.", "Kurslar. Dersler. Sertifikalar.", "Dizin"],
    },
  },
  // An academy with many teachers.
  In: {
    fresh: {
      en: ["Find your teacher", "The right teacher\nmakes it easy", "Browse the teachers and start with the one who fits.", "Teachers' courses"],
      ar: ["اعثر على معلّمك", "المعلّم المناسب\nيجعل التعلّم سهلًا", "تصفّح المعلّمين وابدأ مع من يناسبك.", "دورات المعلّمين"],
      tr: ["Öğretmeninizi bulun", "Doğru öğretmen\nişi kolaylaştırır", "Öğretmenlere göz atın, size uyanla başlayın.", "Öğretmenlerin kursları"],
    },
    evening: {
      en: ["Learn in the evening", "Your teacher,\nafter work", "Evening lessons with teachers who know their craft.", "For the evening"],
      ar: ["تعلّم في المساء", "معلّمك\nبعد العمل", "دروس مسائية مع معلّمين يتقنون عملهم.", "للمساء"],
      tr: ["Akşam öğrenin", "Öğretmeniniz,\nişten sonra", "İşini bilen öğretmenlerle akşam dersleri.", "Akşam için"],
    },
    ocean: {
      en: ["Clear teaching", "Every teacher,\none place", "See who teaches what, then pick your course.", "Our courses"],
      ar: ["تعليم واضح", "كل المعلّمين\nفي مكان واحد", "اعرف من يدرّس ماذا، ثم اختر دورتك.", "دوراتنا"],
      tr: ["Açık öğretim", "Tüm öğretmenler\ntek yerde", "Kimin ne öğrettiğini görün, sonra kursunuzu seçin.", "Kurslarımız"],
    },
    classic: {
      en: ["The faculty", "Learn the craft\nfrom its people", "Each teacher, their courses and their way of teaching.", "The course list"],
      ar: ["هيئة التدريس", "تعلّم الحرفة\nمن أهلها", "كل معلّم ودوراته وطريقته في التدريس.", "قائمة الدورات"],
      tr: ["Öğretim kadrosu", "Zanaatı\nustasından öğrenin", "Her öğretmen, kursları ve öğretme biçimi.", "Kurs listesi"],
    },
    rose: {
      en: ["Your kind of teacher", "Learn with someone\nwho gets you", "Pick the teacher whose way suits you.", "Courses to love"],
      ar: ["معلّم يشبهك", "تعلّم مع من\nيفهمك", "اختر المعلّم الذي تناسبك طريقته.", "دورات ستحبها"],
      tr: ["Size göre öğretmen", "Sizi anlayan biriyle\nöğrenin", "Yöntemi size uyan öğretmeni seçin.", "Seveceğiniz kurslar"],
    },
    mono: {
      en: ["Teachers", "People first.\nThen courses.", "Teachers. Courses. Lessons.", "Index"],
      ar: ["المعلّمون", "الناس أولًا.\nثم الدورات.", "معلّمون. دورات. دروس.", "الفهرس"],
      tr: ["Öğretmenler", "Önce insanlar.\nSonra kurslar.", "Öğretmenler. Kurslar. Dersler.", "Dizin"],
    },
  },
  // A school.
  Sc: {
    fresh: {
      en: ["Good morning", "A bright start\nto every day", "The day's timetable and homework, ready each morning.", "Latest from school"],
      ar: ["صباح الخير", "بداية مشرقة\nلكل يوم", "جدول اليوم والواجبات جاهزة كل صباح.", "آخر أخبار المدرسة"],
      tr: ["Günaydın", "Her güne\nparlak bir başlangıç", "Günün ders programı ve ödevleri her sabah hazır.", "Okuldan son haberler"],
    },
    evening: {
      en: ["At the end of the day", "Catch up on\ntoday at school", "Homework, news and what comes next, after school.", "Today's news"],
      ar: ["في نهاية اليوم", "تابع ما جرى\nفي المدرسة اليوم", "الواجبات والأخبار وما هو قادم، بعد المدرسة.", "أخبار اليوم"],
      tr: ["Günün sonunda", "Bugün okulda\nneler oldu", "Okuldan sonra ödevler, haberler ve sırada olanlar.", "Bugünün haberleri"],
    },
    ocean: {
      en: ["Clear for parents", "Know what's\nhappening at school", "News, the timetable and homework, clearly in one place.", "News for parents"],
      ar: ["واضح لأولياء الأمور", "اعرف ما يجري\nفي المدرسة", "الأخبار والجدول والواجبات بوضوح في مكان واحد.", "أخبار لأولياء الأمور"],
      tr: ["Veliler için açık", "Okulda olup biteni\nbilin", "Haberler, ders programı ve ödevler tek yerde, açıkça.", "Veliler için haberler"],
    },
    classic: {
      en: ["The school journal", "Learning,\nday by day", "The school's news and notices, as they happen.", "From the journal"],
      ar: ["يوميات المدرسة", "التعلّم\nيومًا بعد يوم", "أخبار المدرسة وإعلاناتها أولًا بأول.", "من اليوميات"],
      tr: ["Okul günlüğü", "Gün be gün\nöğrenmek", "Okulun haberleri ve duyuruları, olduğu gibi.", "Günlükten"],
    },
    rose: {
      en: ["Close to your child", "Every step\nof their day", "Follow your child's day, from class to homework.", "News for families"],
      ar: ["قريب من طفلك", "كل خطوة\nفي يومه", "تابع يوم طفلك من الحصة إلى الواجب.", "أخبار للعائلات"],
      tr: ["Çocuğunuza yakın", "Gününün\nher adımı", "Çocuğunuzun gününü dersten ödeve takip edin.", "Aileler için haberler"],
    },
    mono: {
      en: ["School", "Today.\nTomorrow.", "News. Timetable. Homework.", "Index"],
      ar: ["المدرسة", "اليوم.\nوغدًا.", "أخبار. جدول. واجبات.", "الفهرس"],
      tr: ["Okul", "Bugün.\nYarın.", "Haberler. Program. Ödevler.", "Dizin"],
    },
  },
  // A store.
  St: {
    fresh: {
      en: ["Fresh in", "Everyday things,\nmade easy", "Find what you need and have it delivered.", "Shop now"],
      ar: ["وصل حديثًا", "أشياء كل يوم\nبسهولة", "اعثر على ما تحتاج إليه واطلب توصيله.", "تسوّق الآن"],
      tr: ["Yeni gelenler", "Her günün ihtiyaçları,\nkolayca", "İhtiyacınızı bulun, kapınıza gelsin.", "Hemen alışveriş"],
    },
    evening: {
      en: ["The evening edit", "Something special\nfor tonight", "A considered selection, ready when you are.", "Evening picks"],
      ar: ["اختيارات المساء", "شيء مميز\nلهذه الليلة", "تشكيلة مختارة بعناية، جاهزة متى شئت.", "مختارات المساء"],
      tr: ["Akşam seçkisi", "Bu akşam için\nözel bir şey", "Özenle seçilmiş ürünler, siz hazır olduğunuzda.", "Akşamın seçtikleri"],
    },
    ocean: {
      en: ["Easy shopping", "Shop with\npeace of mind", "Clear prices, and your order followed to the door.", "Our products"],
      ar: ["تسوّق بسهولة", "تسوّق\nبراحة بال", "أسعار واضحة، وطلبك تتابعه حتى الباب.", "منتجاتنا"],
      tr: ["Kolay alışveriş", "İçiniz rahat\nalışveriş yapın", "Açık fiyatlar ve kapıya kadar takip edilen sipariş.", "Ürünlerimiz"],
    },
    classic: {
      en: ["The shop", "Well made,\nwell chosen", "A selection worth keeping, one piece at a time.", "From the collection"],
      ar: ["المتجر", "صُنع بإتقان\nواختير بعناية", "تشكيلة تستحق الاقتناء، قطعة بعد قطعة.", "من التشكيلة"],
      tr: ["Mağaza", "İyi yapılmış,\niyi seçilmiş", "Saklamaya değer bir seçki, parça parça.", "Koleksiyondan"],
    },
    rose: {
      en: ["Little joys", "Treat yourself\nor someone you love", "Gifts and favourites, together in one place.", "Gift ideas"],
      ar: ["مسرّات صغيرة", "دلّل نفسك\nأو من تحب", "الهدايا والمفضّلات معًا في مكان واحد.", "أفكار للهدايا"],
      tr: ["Küçük mutluluklar", "Kendinizi ya da\nsevdiğinizi şımartın", "Hediyeler ve favoriler bir arada.", "Hediye fikirleri"],
    },
    mono: {
      en: ["Shop", "Less.\nBut better.", "Products. Cart. Delivery.", "Index"],
      ar: ["تسوّق", "أقل.\nلكن أفضل.", "منتجات. سلة. توصيل.", "الفهرس"],
      tr: ["Mağaza", "Daha az.\nAma daha iyi.", "Ürünler. Sepet. Teslimat.", "Dizin"],
    },
  },
  // A restaurant or café.
  Re: {
    fresh: {
      en: ["Today's kitchen", "Simple food,\ncooked fresh", "Order ahead and skip the wait.", "From our kitchen"],
      ar: ["مطبخ اليوم", "طعام بسيط\nيُطهى طازجًا", "اطلب مسبقًا ووفّر وقت الانتظار.", "من مطبخنا"],
      tr: ["Bugünün mutfağı", "Sade yemek,\ntaze pişmiş", "Önceden sipariş verin, beklemeyin.", "Mutfağımızdan"],
    },
    evening: {
      en: ["Dinner time", "Your table\nfor tonight", "Dinner for pickup or delivery, followed live.", "For dinner"],
      ar: ["وقت العشاء", "طاولتك\nلهذه الليلة", "العشاء للاستلام أو التوصيل، تتابعه مباشرة.", "للعشاء"],
      tr: ["Akşam yemeği vakti", "Bu akşam\nmasanız hazır", "Gel-al ya da teslimatla akşam yemeği, canlı takip.", "Akşam yemeği için"],
    },
    ocean: {
      en: ["Order with ease", "Your order,\nclear and simple", "Choose, pay and follow your order in one place.", "Our menu"],
      ar: ["اطلب بسهولة", "طلبك\nواضح وبسيط", "اختر وادفع وتابع طلبك في مكان واحد.", "قائمتنا"],
      tr: ["Kolay sipariş", "Siparişiniz,\nnet ve sade", "Seçin, ödeyin ve siparişinizi tek yerden takip edin.", "Menümüz"],
    },
    classic: {
      en: ["The house", "Recipes\nwe stand by", "Our dishes, made with care every time.", "The menu"],
      ar: ["البيت", "وصفات\nنعتزّ بها", "أطباقنا تُعدّ بعناية في كل مرة.", "القائمة"],
      tr: ["Ev", "Arkasında durduğumuz\ntarifler", "Yemeklerimiz her seferinde özenle hazırlanır.", "Menü"],
    },
    rose: {
      en: ["Made with love", "Something good\nfor someone you love", "Share a meal, picked up or delivered.", "Favourites to share"],
      ar: ["بكل حب", "شيء طيّب\nلمن تحب", "شارك وجبة، تستلمها أو تصلك.", "مفضّلات للمشاركة"],
      tr: ["Sevgiyle", "Sevdiğiniz biri için\ngüzel bir şey", "Bir yemeği paylaşın, gelip alın ya da gelsin.", "Paylaşmalık favoriler"],
    },
    mono: {
      en: ["Eat", "Cook.\nServe.\nRepeat.", "Menu. Order. Pickup.", "Index"],
      ar: ["كُل", "نطهو.\nنقدّم.\nونعيد.", "قائمة. طلب. استلام.", "الفهرس"],
      tr: ["Ye", "Pişir.\nSun.\nTekrarla.", "Menü. Sipariş. Gel-al.", "Dizin"],
    },
  },
  // Bookings.
  Bo: {
    fresh: {
      en: ["Easy booking", "Pick a time\nthat suits you", "See the free times and book the one you want.", "Book a service"],
      ar: ["حجز سهل", "اختر وقتًا\nيناسبك", "اطّلع على الأوقات المتاحة واحجز ما تريد.", "احجز خدمة"],
      tr: ["Kolay randevu", "Size uyan\nbir saat seçin", "Boş saatleri görün, istediğinizi ayırtın.", "Hizmet ayırtın"],
    },
    evening: {
      en: ["After work", "Your evening,\nbooked", "Book a time after work, in a few taps.", "For the evening"],
      ar: ["بعد العمل", "مساؤك\nمحجوز", "احجز موعدًا بعد العمل ببضع لمسات.", "للمساء"],
      tr: ["İşten sonra", "Akşamınız\nayrıldı", "İşten sonrası için birkaç dokunuşla randevu alın.", "Akşam için"],
    },
    ocean: {
      en: ["Clear times", "No calls,\nno waiting", "Every service with its times, clearly shown.", "All services"],
      ar: ["أوقات واضحة", "بلا اتصالات\nولا انتظار", "كل خدمة بأوقاتها، معروضة بوضوح.", "كل الخدمات"],
      tr: ["Net saatler", "Arama yok,\nbekleme yok", "Her hizmet saatleriyle, açıkça.", "Tüm hizmetler"],
    },
    classic: {
      en: ["By appointment", "Time,\nwell kept", "Book ahead and we keep your time for you.", "The services"],
      ar: ["بموعد مسبق", "وقتك\nمحفوظ", "احجز مسبقًا ونحفظ لك وقتك.", "الخدمات"],
      tr: ["Randevuyla", "Özenle\nkorunan zaman", "Önceden ayırtın, zamanınızı sizin için tutalım.", "Hizmetler"],
    },
    rose: {
      en: ["Time for you", "A moment\njust for you", "Book the time you deserve, whenever suits you.", "Treat yourself"],
      ar: ["وقت لك", "لحظة\nلك وحدك", "احجز الوقت الذي تستحقه متى ناسبك.", "دلّل نفسك"],
      tr: ["Size zaman", "Yalnızca sizin\nbir an", "Hak ettiğiniz zamanı size uyduğunda ayırtın.", "Kendinizi şımartın"],
    },
    mono: {
      en: ["Book", "Pick.\nBook.\nDone.", "Service. Time. Confirmed.", "Index"],
      ar: ["احجز", "اختر.\nاحجز.\nانتهى.", "خدمة. موعد. تأكيد.", "الفهرس"],
      tr: ["Ayırt", "Seç.\nAyırt.\nBitti.", "Hizmet. Saat. Onay.", "Dizin"],
    },
  },
  // Services and companies.
  Se: {
    fresh: {
      en: ["Simple service", "Tell us what\nyou need", "Ask for a service and follow it from start to finish.", "Our services"],
      ar: ["خدمة بسيطة", "أخبرنا\nبما تحتاج إليه", "اطلب خدمة وتابعها من البداية حتى النهاية.", "خدماتنا"],
      tr: ["Sade hizmet", "Neye ihtiyacınız\nolduğunu söyleyin", "Hizmet isteyin, baştan sona takip edin.", "Hizmetlerimiz"],
    },
    evening: {
      en: ["When you're free", "We work\naround your day", "Book a time that fits around your work.", "Book a time"],
      ar: ["حين تتفرّغ", "نعمل\nوفق يومك", "احجز وقتًا يناسب عملك.", "احجز وقتًا"],
      tr: ["Boş olduğunuzda", "Gününüze göre\nçalışırız", "İşinize uyan bir saat ayırtın.", "Saat ayırtın"],
    },
    ocean: {
      en: ["Clear from the start", "Know what\nhappens next", "Each service, its steps and your messages in one place.", "What we offer"],
      ar: ["واضح من البداية", "اعرف\nما يأتي بعد ذلك", "كل خدمة وخطواتها ورسائلك في مكان واحد.", "ما نقدّمه لك"],
      tr: ["Baştan net", "Sırada ne var,\nbilin", "Her hizmet, adımları ve mesajlarınız tek yerde.", "Sunduklarımız"],
    },
    classic: {
      en: ["The firm", "Work we\nput our name to", "Our services, each done with care.", "The services"],
      ar: ["الشركة", "عمل\nنضع عليه اسمنا", "خدماتنا، كلٌّ منها يُنجَز بعناية.", "الخدمات"],
      tr: ["Firma", "Adımızı\nkoyduğumuz iş", "Hizmetlerimiz, her biri özenle.", "Hizmetler"],
    },
    rose: {
      en: ["We're listening", "Here to help,\nyour way", "Tell us what matters to you and we'll take it from there.", "How we can help"],
      ar: ["نصغي إليك", "لمساعدتك\nبطريقتك", "أخبرنا بما يهمك ونتولّى الباقي.", "كيف نساعدك"],
      tr: ["Sizi dinliyoruz", "Size göre\nyardıma hazırız", "Sizin için önemli olanı söyleyin, gerisini biz üstlenelim.", "Nasıl yardımcı oluruz"],
    },
    mono: {
      en: ["Services", "Ask.\nWe do it.", "Services. Times. Messages.", "Index"],
      ar: ["الخدمات", "اطلب.\nوننجزه.", "خدمات. مواعيد. رسائل.", "الفهرس"],
      tr: ["Hizmetler", "İsteyin.\nBiz yapalım.", "Hizmetler. Saatler. Mesajlar.", "Dizin"],
    },
  },
  // Real estate.
  Es: {
    fresh: {
      en: ["New listings", "A fresh start,\nat home", "Browse the homes and save the ones you like.", "Just listed"],
      ar: ["عروض جديدة", "بداية جديدة\nفي بيتك", "تصفّح المنازل واحفظ ما يعجبك.", "أُضيف حديثًا"],
      tr: ["Yeni ilanlar", "Evde\nyeni bir başlangıç", "Evlere göz atın, beğendiklerinizi kaydedin.", "Yeni eklenenler"],
    },
    evening: {
      en: ["City lights", "Come home\nto the view", "Homes for the way you live, day and night.", "Homes to see"],
      ar: ["أضواء المدينة", "عُد إلى بيتٍ\nبإطلالة", "منازل تناسب حياتك، ليلًا ونهارًا.", "منازل للمعاينة"],
      tr: ["Şehir ışıkları", "Manzaralı\nbir eve dönün", "Yaşamınıza uygun evler, gece gündüz.", "Görülecek evler"],
    },
    ocean: {
      en: ["Clear listings", "See it clearly\nbefore you visit", "Photos, details and the place, before you call.", "Our listings"],
      ar: ["عروض واضحة", "اطّلع بوضوح\nقبل أن تزور", "الصور والتفاصيل والموقع قبل أن تتصل.", "عروضنا"],
      tr: ["Net ilanlar", "Ziyaretten önce\nnet görün", "Aramadan önce fotoğraflar, ayrıntılar ve konum.", "İlanlarımız"],
    },
    classic: {
      en: ["The portfolio", "Addresses\nof distinction", "A considered selection of homes and spaces.", "From the portfolio"],
      ar: ["المحفظة العقارية", "عناوين\nمميزة", "تشكيلة مختارة بعناية من المنازل والمساحات.", "من المحفظة"],
      tr: ["Portföy", "Seçkin\nadresler", "Özenle seçilmiş evler ve mekânlar.", "Portföyden"],
    },
    rose: {
      en: ["Feel at home", "A place\nto call yours", "Find the home where your story continues.", "Homes to love"],
      ar: ["كأنك في بيتك", "مكان\nتسمّيه بيتك", "اعثر على البيت الذي تكمل فيه حكايتك.", "منازل ستحبها"],
      tr: ["Evinizde hissedin", "Size ait\nbir yer", "Hikâyenizin süreceği evi bulun.", "Seveceğiniz evler"],
    },
    mono: {
      en: ["Homes", "Rooms.\nLight.\nAddress.", "Listings. Saved. Visits.", "Index"],
      ar: ["منازل", "غرف.\nضوء.\nعنوان.", "عروض. محفوظات. زيارات.", "الفهرس"],
      tr: ["Evler", "Odalar.\nIşık.\nAdres.", "İlanlar. Kayıtlılar. Ziyaretler.", "Dizin"],
    },
  },
  // News and blogs.
  Ne: {
    fresh: {
      en: ["This morning", "Start your day\ninformed", "The latest stories, short and easy to read.", "Fresh stories"],
      ar: ["هذا الصباح", "ابدأ يومك\nمطّلعًا", "آخر الأخبار، قصيرة وسهلة القراءة.", "أخبار جديدة"],
      tr: ["Bu sabah", "Güne\nhaberdar başlayın", "Son haberler, kısa ve kolay okunur.", "Yeni haberler"],
    },
    evening: {
      en: ["Tonight", "The day,\nin one read", "Catch up on what happened today.", "Today's stories"],
      ar: ["الليلة", "اليوم\nفي قراءة واحدة", "تابع ما جرى اليوم.", "أخبار اليوم"],
      tr: ["Bu akşam", "Günün özeti,\ntek okumada", "Bugün olanları yakalayın.", "Bugünün haberleri"],
    },
    ocean: {
      en: ["In brief", "News,\nclearly told", "Each story in plain words, with what matters first.", "Latest news"],
      ar: ["باختصار", "أخبار\nتُروى بوضوح", "كل خبر بكلمات بسيطة، والأهم أولًا.", "آخر الأخبار"],
      tr: ["Kısaca", "Açıkça\nanlatılan haberler", "Her haber sade bir dille, önemlisi önce.", "Son haberler"],
    },
    classic: {
      en: ["The edition", "Read it\nall the way through", "Stories worth your time, carefully written.", "In this edition"],
      ar: ["العدد", "اقرأه\nحتى آخره", "قصص تستحق وقتك، كُتبت بعناية.", "في هذا العدد"],
      tr: ["Sayı", "Sonuna kadar\nokuyun", "Zamanınıza değer, özenle yazılmış yazılar.", "Bu sayıda"],
    },
    rose: {
      en: ["For you", "Stories\nyou'll want to keep", "Read, save and come back to what you love.", "Stories to save"],
      ar: ["لك", "قصص\nسترغب في حفظها", "اقرأ واحفظ وعُد إلى ما تحب.", "قصص للحفظ"],
      tr: ["Sizin için", "Saklamak\nisteyeceğiniz yazılar", "Okuyun, kaydedin, sevdiğinize dönün.", "Saklanacak yazılar"],
    },
    mono: {
      en: ["News", "Read.\nSave.\nShare.", "Stories. Topics. Saved.", "Index"],
      ar: ["أخبار", "اقرأ.\nاحفظ.\nشارك.", "قصص. مواضيع. محفوظات.", "الفهرس"],
      tr: ["Haber", "Oku.\nKaydet.\nPaylaş.", "Yazılar. Konular. Kayıtlılar.", "Dizin"],
    },
  },
  // Events and tickets.
  Ev: {
    fresh: {
      en: ["This week", "Something\nto look forward to", "Find what's on and book your place.", "On this week"],
      ar: ["هذا الأسبوع", "شيء\nتتطلّع إليه", "اعرف ما يُقام واحجز مكانك.", "هذا الأسبوع"],
      tr: ["Bu hafta", "Heyecanla\nbeklenecek bir şey", "Neler olduğunu bulun, yerinizi ayırtın.", "Bu hafta"],
    },
    evening: {
      en: ["Tonight", "When the\nlights go down", "Your ticket for tonight, on your phone.", "Tonight and soon"],
      ar: ["الليلة", "حين\nتنطفئ الأضواء", "تذكرتك لهذه الليلة على هاتفك.", "الليلة وقريبًا"],
      tr: ["Bu gece", "Işıklar\nsöndüğünde", "Bu gecenin biletiniz telefonunuzda.", "Bu gece ve yakında"],
    },
    ocean: {
      en: ["Easy tickets", "Book once,\nwalk right in", "Your tickets kept safely in the app.", "Upcoming events"],
      ar: ["تذاكر سهلة", "احجز مرة\nوادخل مباشرة", "تذاكرك محفوظة بأمان في التطبيق.", "الفعاليات القادمة"],
      tr: ["Kolay bilet", "Bir kez ayırtın,\ndoğrudan girin", "Biletleriniz uygulamada güvende.", "Yaklaşan etkinlikler"],
    },
    classic: {
      en: ["The programme", "A season\nworth attending", "The full programme, one evening at a time.", "The programme"],
      ar: ["البرنامج", "موسم\nيستحق الحضور", "البرنامج كاملًا، أمسية بعد أمسية.", "البرنامج"],
      tr: ["Program", "Katılmaya değer\nbir sezon", "Programın tamamı, akşam akşam.", "Program"],
    },
    rose: {
      en: ["Bring someone", "Moments\nto share", "Book for you and the people you love.", "Go together"],
      ar: ["اصطحب أحدًا", "لحظات\nللمشاركة", "احجز لك ولمن تحب.", "اذهبوا معًا"],
      tr: ["Birini getirin", "Paylaşılacak\nanlar", "Kendiniz ve sevdikleriniz için ayırtın.", "Birlikte gidin"],
    },
    mono: {
      en: ["Events", "Date.\nPlace.\nTicket.", "Events. Tickets. Saved.", "Index"],
      ar: ["فعاليات", "تاريخ.\nمكان.\nتذكرة.", "فعاليات. تذاكر. محفوظات.", "الفهرس"],
      tr: ["Etkinlik", "Tarih.\nYer.\nBilet.", "Etkinlikler. Biletler. Kayıtlılar.", "Dizin"],
    },
  },
  // Charity and donations.
  Ch: {
    fresh: {
      en: ["Give today", "A little help\ngoes a long way", "Choose a campaign and give in a few taps.", "Campaigns to support"],
      ar: ["تبرّع اليوم", "القليل من العون\nيصنع فرقًا", "اختر حملة وتبرّع ببضع لمسات.", "حملات تستحق الدعم"],
      tr: ["Bugün bağış yapın", "Küçük bir yardım\nçok şey değiştirir", "Bir kampanya seçin, birkaç dokunuşla bağış yapın.", "Desteklenecek kampanyalar"],
    },
    evening: {
      en: ["End the day well", "Before you sleep,\ngive", "A moment tonight for someone who needs it.", "Tonight's campaigns"],
      ar: ["اختم يومك بخير", "قبل أن تنام\nتبرّع", "لحظة الليلة لمن يحتاج إليها.", "حملات الليلة"],
      tr: ["Günü iyi bitirin", "Uyumadan önce\nbağış yapın", "Bu gece, ihtiyacı olan biri için bir an.", "Bu gecenin kampanyaları"],
    },
    ocean: {
      en: ["Clear giving", "See where\nyour gift goes", "Every campaign and every gift, followed clearly.", "Every campaign"],
      ar: ["عطاء واضح", "اعرف أين\nتذهب تبرّعاتك", "كل حملة وكل تبرّع، تتابعه بوضوح.", "كل الحملات"],
      tr: ["Şeffaf bağış", "Bağışınızın\nnereye gittiğini görün", "Her kampanya ve her bağış açıkça takip edilir.", "Tüm kampanyalar"],
    },
    classic: {
      en: ["Our cause", "Kindness,\npassed on", "The work we do, and how you can be part of it.", "The campaigns"],
      ar: ["قضيتنا", "خيرٌ\nيتناقله الناس", "العمل الذي نقوم به، وكيف تكون جزءًا منه.", "الحملات"],
      tr: ["Davamız", "Elden ele\ngeçen iyilik", "Yaptığımız iş ve bir parçası olmanın yolu.", "Kampanyalar"],
    },
    rose: {
      en: ["From the heart", "Someone\nis counting on you", "Give in your name or in the name of someone you love.", "Give with love"],
      ar: ["من القلب", "أحدٌ\nينتظر عونك", "تبرّع باسمك أو باسم من تحب.", "تبرّع بحب"],
      tr: ["Yürekten", "Biri\nsize güveniyor", "Kendi adınıza ya da sevdiğiniz biri adına bağış yapın.", "Sevgiyle bağış"],
    },
    mono: {
      en: ["Give", "Give.\nFollow.\nRepeat.", "Campaigns. Gifts. Receipts.", "Index"],
      ar: ["تبرّع", "تبرّع.\nتابع.\nكرّر.", "حملات. تبرّعات. إيصالات.", "الفهرس"],
      tr: ["Bağış", "Bağışla.\nTakip et.\nTekrarla.", "Kampanyalar. Bağışlar. Makbuzlar.", "Dizin"],
    },
  },
  // Delivery and couriers.
  De: {
    fresh: {
      en: ["Same city, same day", "Send it\nthe easy way", "Book a pickup and follow your parcel to the door.", "Ways to send"],
      ar: ["المدينة نفسها، اليوم نفسه", "أرسلها\nبالطريقة السهلة", "احجز الاستلام وتابع طردك حتى الباب.", "طرق الإرسال"],
      tr: ["Aynı şehir, aynı gün", "Kolay yoldan\ngönderin", "Alım ayarlayın, kolinizi kapıya kadar takip edin.", "Gönderim yolları"],
    },
    evening: {
      en: ["Late pickups", "After hours,\nstill on the move", "Book a pickup that fits around your day.", "Send tonight"],
      ar: ["استلام متأخر", "بعد الدوام\nما زلنا نتحرّك", "احجز استلامًا يناسب يومك.", "أرسل الليلة"],
      tr: ["Geç alımlar", "Mesai sonrası da\nyoldayız", "Gününüze uyan bir alım ayırtın.", "Bu akşam gönderin"],
    },
    ocean: {
      en: ["Always in view", "Know where\nyour parcel is", "Every step of the delivery, shown clearly.", "Send a parcel"],
      ar: ["دائمًا أمام عينيك", "اعرف أين\nطردك الآن", "كل خطوة من التوصيل، معروضة بوضوح.", "أرسل طردًا"],
      tr: ["Hep gözünüzün önünde", "Koliniz nerede,\nbilin", "Teslimatın her adımı açıkça.", "Koli gönderin"],
    },
    classic: {
      en: ["The courier", "Handled\nwith care", "From your hands to theirs, as it should be.", "The services"],
      ar: ["المندوب", "يُسلَّم\nبعناية", "من يدك إلى يد المستلم، كما ينبغي.", "الخدمات"],
      tr: ["Kurye", "Özenle\nteslim", "Sizin elinizden onlarınkine, olması gerektiği gibi.", "Hizmetler"],
    },
    rose: {
      en: ["Send something kind", "For someone\nwaiting for it", "Send a parcel and know the moment it arrives.", "Send with care"],
      ar: ["أرسل شيئًا لطيفًا", "لمن\nينتظره", "أرسل طردًا واعرف لحظة وصوله.", "أرسل بعناية"],
      tr: ["Güzel bir şey gönderin", "Onu bekleyen\nbiri için", "Koli gönderin, vardığı anı bilin.", "Özenle gönderin"],
    },
    mono: {
      en: ["Send", "Pickup.\nRoute.\nDoor.", "Parcels. Tracking. Proof.", "Index"],
      ar: ["أرسل", "استلام.\nطريق.\nباب.", "طرود. تتبّع. إثبات.", "الفهرس"],
      tr: ["Gönder", "Alım.\nRota.\nKapı.", "Koliler. Takip. Kanıt.", "Dizin"],
    },
  },
  // Food delivery.
  Fo: {
    fresh: {
      en: ["Lunch is sorted", "Good food,\nno fuss", "Pick a restaurant, order and follow it live.", "Near you"],
      ar: ["الغداء جاهز", "طعام طيّب\nبلا عناء", "اختر مطعمًا واطلب وتابع طلبك مباشرة.", "بالقرب منك"],
      tr: ["Öğle yemeği hazır", "Zahmetsiz\nlezzet", "Bir restoran seçin, sipariş verin, canlı takip edin.", "Yakınınızda"],
    },
    evening: {
      en: ["Dinner in", "Tonight,\nlet someone else cook", "Dinner from the restaurants you like, to your door.", "For dinner"],
      ar: ["العشاء في البيت", "الليلة\nدع غيرك يطبخ", "العشاء من المطاعم التي تحبها حتى بابك.", "للعشاء"],
      tr: ["Akşam yemeği evde", "Bu akşam\nbaşkası pişirsin", "Sevdiğiniz restoranlardan akşam yemeği, kapınıza.", "Akşam yemeği için"],
    },
    ocean: {
      en: ["Order with ease", "Every restaurant,\none clear menu", "Compare, order and follow your food in one place.", "All restaurants"],
      ar: ["اطلب بسهولة", "كل المطاعم\nبقائمة واضحة", "قارن واطلب وتابع طعامك في مكان واحد.", "كل المطاعم"],
      tr: ["Kolay sipariş", "Tüm restoranlar,\nnet bir menü", "Karşılaştırın, sipariş verin, yemeğinizi tek yerden izleyin.", "Tüm restoranlar"],
    },
    classic: {
      en: ["The table", "Kitchens\nworth knowing", "The city's restaurants, chosen with care.", "The restaurants"],
      ar: ["المائدة", "مطابخ\nتستحق المعرفة", "مطاعم المدينة، مختارة بعناية.", "المطاعم"],
      tr: ["Sofra", "Tanımaya değer\nmutfaklar", "Şehrin restoranları, özenle seçilmiş.", "Restoranlar"],
    },
    rose: {
      en: ["Share a meal", "Food for\nthe people you love", "Order for the family and eat together.", "To share"],
      ar: ["شارك وجبة", "طعام\nلمن تحب", "اطلب للعائلة وتناولوا الطعام معًا.", "للمشاركة"],
      tr: ["Bir yemeği paylaşın", "Sevdikleriniz\niçin yemek", "Aile için sipariş verin, birlikte yiyin.", "Paylaşmalık"],
    },
    mono: {
      en: ["Eat", "Choose.\nOrder.\nEat.", "Restaurants. Orders. Delivery.", "Index"],
      ar: ["كُل", "اختر.\nاطلب.\nكُل.", "مطاعم. طلبات. توصيل.", "الفهرس"],
      tr: ["Ye", "Seç.\nSipariş ver.\nYe.", "Restoranlar. Siparişler. Teslimat.", "Dizin"],
    },
  },
  // A marketplace of shops and restaurants.
  Ma: {
    fresh: {
      en: ["Fresh every day", "The weekly shop,\ndone in minutes", "Fruit, bread and the rest, from the shops near you.", "Shops near you"],
      ar: ["طازج كل يوم", "تسوّق الأسبوع\nفي دقائق", "الفاكهة والخبز وغيرها من المتاجر القريبة منك.", "متاجر بالقرب منك"],
      tr: ["Her gün taze", "Haftalık alışveriş\ndakikalar içinde", "Meyve, ekmek ve dahası yakınınızdaki dükkânlardan.", "Yakındaki dükkânlar"],
    },
    evening: {
      en: ["Before you head home", "Tonight's shop,\nwaiting at home", "Order on your way and find it at your door.", "Open now"],
      ar: ["قبل أن تعود إلى البيت", "تسوّق الليلة\nينتظرك في البيت", "اطلب في طريقك وستجده عند بابك.", "مفتوح الآن"],
      tr: ["Eve dönmeden", "Bu akşamın alışverişi\nevde sizi bekler", "Yolda sipariş verin, kapınızda bulun.", "Şu an açık"],
    },
    ocean: {
      en: ["Clear prices", "Every shop,\none basket", "See what each shop has and order in one go.", "All places"],
      ar: ["أسعار واضحة", "كل المتاجر\nفي سلة واحدة", "اعرف ما لدى كل متجر واطلب دفعة واحدة.", "كل الأماكن"],
      tr: ["Net fiyatlar", "Tüm dükkânlar,\ntek sepet", "Her dükkânda ne olduğunu görün, tek seferde sipariş verin.", "Tüm yerler"],
    },
    classic: {
      en: ["The market", "The market,\nas it should be", "Shops and kitchens of the neighbourhood, in one place.", "From the market"],
      ar: ["السوق", "السوق\nكما ينبغي أن يكون", "متاجر الحي ومطابخه في مكان واحد.", "من السوق"],
      tr: ["Çarşı", "Olması gerektiği\ngibi bir çarşı", "Mahallenin dükkânları ve mutfakları tek yerde.", "Çarşıdan"],
    },
    rose: {
      en: ["For the family", "Everything\nthe house needs", "Order for the whole family, from the shops you trust.", "Family favourites"],
      ar: ["للعائلة", "كل ما\nيحتاج إليه البيت", "اطلب للعائلة كلها من المتاجر التي تثق بها.", "مفضّلات العائلة"],
      tr: ["Aile için", "Evin ihtiyacı olan\nher şey", "Güvendiğiniz dükkânlardan tüm aile için sipariş verin.", "Ailenin favorileri"],
    },
    mono: {
      en: ["Market", "Shops.\nBasket.\nDoor.", "Groceries. Food. Delivery.", "Index"],
      ar: ["السوق", "متاجر.\nسلة.\nباب.", "بقالة. طعام. توصيل.", "الفهرس"],
      tr: ["Pazar", "Dükkânlar.\nSepet.\nKapı.", "Market. Yemek. Teslimat.", "Dizin"],
    },
  },
  // Rides.
  Ri: {
    fresh: {
      en: ["Ready when you are", "Get there\nthe easy way", "Book a ride in a few taps.", "Choose your ride"],
      ar: ["جاهزون متى شئت", "صل إلى وجهتك\nبسهولة", "احجز رحلتك ببضع لمسات.", "اختر رحلتك"],
      tr: ["Siz hazır olduğunuzda", "Gideceğiniz yere\nkolayca varın", "Birkaç dokunuşla yolculuk ayırtın.", "Yolculuğunuzu seçin"],
    },
    evening: {
      en: ["Night rides", "Home safe,\nwhatever the hour", "Follow your driver on the map until you arrive.", "Ride tonight"],
      ar: ["رحلات الليل", "إلى البيت بأمان\nفي أي ساعة", "تابع سائقك على الخريطة حتى تصل.", "رحلة الليلة"],
      tr: ["Gece yolculukları", "Saat kaç olursa olsun\neve güvenle", "Varana kadar sürücünüzü haritada izleyin.", "Bu gece yolculuk"],
    },
    ocean: {
      en: ["Clear from the start", "See the price\nbefore you ride", "The fare, the driver and the route, before you go.", "Ride types"],
      ar: ["واضح من البداية", "اعرف السعر\nقبل أن تركب", "الأجرة والسائق والطريق قبل أن تنطلق.", "أنواع الرحلات"],
      tr: ["Baştan net", "Binmeden önce\nfiyatı görün", "Ücret, sürücü ve rota, yola çıkmadan önce.", "Yolculuk türleri"],
    },
    classic: {
      en: ["The journey", "Arrive\nin comfort", "A calm ride, from your door to theirs.", "The rides"],
      ar: ["الرحلة", "صل\nبراحة", "رحلة هادئة من بابك إلى وجهتك.", "الرحلات"],
      tr: ["Yolculuk", "Konforla\nvarın", "Kapınızdan varacağınız yere sakin bir yolculuk.", "Yolculuklar"],
    },
    rose: {
      en: ["Share your trip", "Someone knows\nyou're on your way", "Share your ride with the people who wait for you.", "Rides for you"],
      ar: ["شارك رحلتك", "هناك من يعرف\nأنك في الطريق", "شارك رحلتك مع من ينتظرك.", "رحلات لك"],
      tr: ["Yolculuğunuzu paylaşın", "Yolda olduğunuzu\nbiri biliyor", "Yolculuğunuzu sizi bekleyenlerle paylaşın.", "Size uygun yolculuklar"],
    },
    mono: {
      en: ["Ride", "From.\nTo.\nNow.", "Ride. Route. Fare.", "Index"],
      ar: ["رحلة", "من.\nإلى.\nالآن.", "رحلة. طريق. أجرة.", "الفهرس"],
      tr: ["Yolculuk", "Nereden.\nNereye.\nŞimdi.", "Yolculuk. Rota. Ücret.", "Dizin"],
    },
  },
  // A live taxi app (its places and list are the rides' words).
  Ta: {
    fresh: {
      en: ["Taxi on call", "Wave less,\nride more", "Ask for a taxi and see it come to you.", "Choose a taxi"],
      ar: ["تاكسي عند الطلب", "لوّح أقل\nوتنقّل أكثر", "اطلب تاكسي وشاهده يقترب منك.", "اختر سيارة"],
      tr: ["Çağrıyla taksi", "Daha az el sallayın,\ndaha çok gidin", "Taksi çağırın, size geldiğini görün.", "Taksi seçin"],
    },
    evening: {
      en: ["After dark", "A taxi home,\nlate or early", "The nearest taxi, followed live to your door.", "Taxi tonight"],
      ar: ["بعد حلول الظلام", "تاكسي إلى البيت\nمتأخرًا أو مبكرًا", "أقرب تاكسي، تتابعه مباشرة حتى بابك.", "تاكسي الليلة"],
      tr: ["Karanlıktan sonra", "Eve taksi,\ngeç ya da erken", "En yakın taksi, kapınıza kadar canlı takip.", "Bu gece taksi"],
    },
    ocean: {
      en: ["Live on the map", "Watch your taxi\narrive", "See where it is and when it gets to you.", "Taxi types"],
      ar: ["مباشرة على الخريطة", "شاهد التاكسي\nيصل إليك", "اعرف أين هو ومتى يصل إليك.", "أنواع السيارات"],
      tr: ["Haritada canlı", "Taksinizin\ngelişini izleyin", "Nerede olduğunu ve ne zaman geleceğini görün.", "Taksi türleri"],
    },
    classic: {
      en: ["The city's taxi", "The classic way\nacross town", "A taxi when you need one, the way it should be.", "The cars"],
      ar: ["تاكسي المدينة", "الطريقة الأصيلة\nللتنقّل في المدينة", "تاكسي حين تحتاج إليه، كما ينبغي.", "السيارات"],
      tr: ["Şehrin taksisi", "Şehirde\nklasik yolculuk", "İhtiyacınız olduğunda taksi, olması gerektiği gibi.", "Araçlar"],
    },
    rose: {
      en: ["Get home safe", "Someone\nwaits for you", "Share your taxi trip with family as you go.", "Rides for you"],
      ar: ["عُد بأمان", "هناك من\nينتظرك", "شارك رحلة التاكسي مع عائلتك أثناء الطريق.", "رحلات لك"],
      tr: ["Eve güvenle dönün", "Sizi bekleyen\nbiri var", "Taksi yolculuğunuzu yol boyunca ailenizle paylaşın.", "Size uygun yolculuklar"],
    },
    mono: {
      en: ["Taxi", "Call.\nRide.\nArrive.", "Taxi. Map. Fare.", "Index"],
      ar: ["تاكسي", "اطلب.\nاركب.\nصل.", "تاكسي. خريطة. أجرة.", "الفهرس"],
      tr: ["Taksi", "Çağır.\nBin.\nVar.", "Taksi. Harita. Ücret.", "Dizin"],
    },
  },
  // Travel.
  Tr: {
    fresh: {
      en: ["Weekend plans", "A short break,\nwell earned", "Find a stay and a flight for the days you have.", "Easy getaways"],
      ar: ["خطط نهاية الأسبوع", "استراحة قصيرة\nتستحقها", "اعثر على إقامة ورحلة جوية للأيام المتاحة لك.", "عطلات سهلة"],
      tr: ["Hafta sonu planları", "Hak edilmiş\nkısa bir mola", "Elinizdeki günler için konaklama ve uçuş bulun.", "Kolay kaçamaklar"],
    },
    evening: {
      en: ["City nights", "Where the night\ntakes you", "Stays in the heart of the city, booked in minutes.", "City stays"],
      ar: ["ليالي المدن", "حيث تأخذك\nالليلة", "إقامات في قلب المدينة، تُحجز في دقائق.", "إقامات في المدينة"],
      tr: ["Şehir geceleri", "Gecenin sizi\ngötürdüğü yer", "Şehrin kalbinde konaklamalar, dakikalar içinde.", "Şehirde konaklama"],
    },
    ocean: {
      en: ["By the sea", "Blue water,\nclear plans", "Stays and flights, with every detail shown.", "Stays by the sea"],
      ar: ["على البحر", "مياه زرقاء\nوخطط واضحة", "إقامات ورحلات جوية بكل التفاصيل.", "إقامات على البحر"],
      tr: ["Deniz kenarında", "Mavi su,\nnet planlar", "Tüm ayrıntılarıyla konaklama ve uçuşlar.", "Deniz kenarı konaklamalar"],
    },
    classic: {
      en: ["The journal", "Journeys\nworth writing down", "Places to stay and ways to get there, chosen with care.", "From the journal"],
      ar: ["دفتر الرحلات", "رحلات\nتستحق التدوين", "أماكن للإقامة وطرق للوصول، مختارة بعناية.", "من الدفتر"],
      tr: ["Seyahat defteri", "Yazmaya değer\nyolculuklar", "Kalacak yerler ve ulaşım yolları, özenle seçilmiş.", "Defterden"],
    },
    rose: {
      en: ["Travel together", "Trips to take\nwith the ones you love", "Plan a trip for two or for the whole family.", "Trips to share"],
      ar: ["سافروا معًا", "رحلات\nمع من تحب", "خطّط لرحلة لشخصين أو للعائلة كلها.", "رحلات للمشاركة"],
      tr: ["Birlikte gezin", "Sevdiklerinizle\nçıkılacak geziler", "İki kişilik ya da tüm aile için gezi planlayın.", "Paylaşılacak geziler"],
    },
    mono: {
      en: ["Travel", "Stay.\nFly.\nGo.", "Stays. Flights. Trips.", "Index"],
      ar: ["سفر", "أقم.\nطِر.\nانطلق.", "إقامات. رحلات جوية. رحلات.", "الفهرس"],
      tr: ["Seyahat", "Kal.\nUç.\nGit.", "Konaklama. Uçuşlar. Geziler.", "Dizin"],
    },
  },
};

/**
 * 250 The Studio audit's #16: what the seven Yallapp designs say where the
 * kind's own words are the owner's [brackets] (a promise, a step, the about
 * line, an address), so their previews and an applied design read as a real
 * app. Neutral example words a Yallapp app can say of itself, in English,
 * Modern Standard Arabic and Turkish: no number, price, place, rating or
 * quote made up (the designs leave the quotes and the numbers out; the owner
 * writes their own). A ticker's lines are the three promises.
 */
export const DESIGN_SAMPLES: Partial<Record<AppWord, Record<"en" | "ar" | "tr", string>>> = {
  pdPromise1: { en: "Everything in one app", ar: "كل شيء في تطبيق واحد", tr: "Her şey tek uygulamada" },
  pdPromise2: { en: "What's new, as it happens", ar: "الجديد أولًا بأول", tr: "Yenilikler anında" },
  pdPromise3: { en: "Help a message away", ar: "المساعدة على بُعد رسالة", tr: "Yardım bir mesaj uzağınızda" },
  pdGeTicker: {
    en: "Everything in one app\nWhat's new, as it happens\nHelp a message away",
    ar: "كل شيء في تطبيق واحد\nالجديد أولًا بأول\nالمساعدة على بُعد رسالة",
    tr: "Her şey tek uygulamada\nYenilikler anında\nYardım bir mesaj uzağınızda",
  },
  pdGeStep1: { en: "Open the app", ar: "افتح التطبيق", tr: "Uygulamayı açın" },
  pdGeStep2: { en: "Find what you need", ar: "اعثر على ما تحتاج إليه", tr: "İhtiyacınızı bulun" },
  pdGeStep3: { en: "Stay in touch", ar: "ابقَ على تواصل", tr: "İletişimde kalın" },
  pdAboutLine: { en: "Get to know us and everything we offer.", ar: "تعرّف إلينا وإلى كل ما نقدّمه.", tr: "Bizi ve sunduğumuz her şeyi tanıyın." },
  pdMoNote: { en: "Made for the people we serve.", ar: "صُنع لمن نخدمهم.", tr: "Hizmet ettiğimiz insanlar için." },
  featureFastText: { en: "Everything in a few taps.", ar: "كل ما تحتاج إليه في بضع لمسات.", tr: "Her şey birkaç dokunuşta." },
  featureSafeText: { en: "Sign in securely to your own account.", ar: "سجّل الدخول بأمان إلى حسابك.", tr: "Kendi hesabınıza güvenle giriş yapın." },
  featureSupportText: { en: "Send us a message from the app.", ar: "راسلنا من داخل التطبيق.", tr: "Uygulamadan bize mesaj gönderin." },
  contactText: { en: "Visit us, or write to us with the form below.", ar: "زُرنا، أو راسلنا عبر النموذج أدناه.", tr: "Bizi ziyaret edin ya da aşağıdaki formla bize yazın." },
};
