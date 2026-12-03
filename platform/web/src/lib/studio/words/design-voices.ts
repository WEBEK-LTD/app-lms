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
      ar: ["تعلّم شيئًا جديدًا", "قليل كل يوم\nيصنع الكثير", "دروس قصيرة تناسب أي يوم.", "ابدأ من هنا"],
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
};
