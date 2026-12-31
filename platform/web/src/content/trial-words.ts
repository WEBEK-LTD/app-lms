import type { Lang } from "@/i18n/config";

/**
 * 320 What the website says about the free trial of an account's first plan
 * (lib/billing/trial.ts), in every language and in one place: the plan
 * cards, the line under them, the questions on the pricing and FAQ pages,
 * the plans' guide and the sign-up page. Shown only while the team's setting
 * has days and clients pay by card through Stripe (lib/site-trial.ts):
 * at 0 days the website says nothing of it.
 *
 * `{days}` is `days` filled in ("7 days"). The `…Stores` texts say the trial's
 * one app file (the Android APK) and what waits for the first charge: left out
 * when the team opens the stores during the trial. The `…Stops` ones say what
 * the app does when the plan isn't paid at the trial's end.
 */
export interface TrialWords {
  /** The trial's length: "7 days". */
  days: string;
  /** On a plan's card, for the period it shows (`period`: its key); `{price}` is drawn in the visitor's currency. */
  card: string;
  /** On a card with an offer's code: the lowered price is the first one charged. */
  cardFirst: string;
  /** A plan's button. */
  start: string;
  /** Under the plans: two lines on a desktop. */
  note: string;
  noteStores: string;
  noteStops: string;
  /** On the sign-up page, after "Choose a plan when you're ready". */
  signUp: string;
  /** The question on the pricing and FAQ pages, and its answer (Markdown). */
  question: string;
  answer: string;
  answerStores: string;
  answerStops: string;
  answerOnce: string;
  /** The section of the plans' guide (Markdown). */
  guideTitle: string;
  guide: string;
  guideStores: string;
  guideStops: string;
  guideOnce: string;
}

export const TRIAL_WORDS: Record<Lang, TrialWords> = {
  en: {
    days: "{count, plural, =1{1 day} other{{count} days}}",
    card: "{days} free, then {price} {period, select, 1{a month} 6{every 6 months} 12{a year} 24{every 2 years} other{every 3 years}}",
    cardFirst: "{days} free, then {price} for {period, select, 1{the first month} 6{the first 6 months} 12{the first year} 24{the first 2 years} other{the first 3 years}}",
    start: "Try {plan} free",
    note: "<b>{days} free, once per account:</b> add a card, and pay nothing if you cancel before the trial ends.",
    noteStores: "Until the first charge, you get only the Android APK, to try the app.",
    noteStops: "If the plan isn't paid then, the app stops until it is.",
    signUp: "The first plan you pay for by card starts with {days} free.",
    question: "How does the free trial work?",
    answer:
      "The first time your account pays for a plan, it starts with {days} free. You enter your card on Stripe's secure page, nothing is charged that day, and your plan starts at once. When the trial ends, the price of the period you chose is charged, and the plan renews on its own from then on. Cancel in your dashboard before the trial ends and you pay nothing.",
    answerStores:
      "During the trial you design and build your app, and its only file is the Android APK, to try it on a phone. Everything else opens with the first charge: the AAB, the iPhone files and TestFlight, publishing to any store, and the license codes your plan includes. Wait for it, or start the plan at once from your dashboard.",
    answerStops:
      "If the charge goes through, your app never stops. If the plan isn't paid when the trial ends, because you cancelled or the card was declined, the app stops working and shows that a plan has to be chosen and paid for. Once it's paid, the same app works again, with nothing to install again.",
    answerOnce: "The trial is once per account, for a plan paid by card for a month, 6 months, a year, 2 years or 3 years. A lifetime plan, add-ons and any other way to pay, such as a payment arranged with our team, have no trial.",
    guideTitle: "The free trial",
    guide: `The first time your account pays for a plan by card through Stripe, the plan starts with {days} free. It's the same on the app's plans and on Studio's, for every period that renews: 1, 6, 12, 24 or 36 months.

- You enter your card on Stripe's page. Nothing is charged that day, and your plan starts at once.
- When the trial ends, the price of the period you chose is charged and that period starts. The plan then renews on its own.
- To pay nothing, press **Cancel subscription** before the trial ends. Your plan runs to the end of the trial.
- With a coupon, the lowered price is the one charged when the trial ends.`,
    guideStores:
      "During the trial you design and build your app, and its only file is the Android **APK**, to try it on a phone. Everything else opens with the first charge: the **AAB**, the iPhone files and TestFlight, publishing to Google Play, the App Store and every other store, and the license codes and downloads your plan includes. You can also start the plan at once from your dashboard instead of waiting.",
    guideStops:
      "If the charge goes through when the trial ends, your app never stops. If the plan isn't paid then, because you cancelled or the card was declined, the app stops working and shows that a plan has to be chosen and paid for. Once it's paid, the same app works again: there's nothing to install again.",
    guideOnce: "The trial is once per account: another app, an upgrade or a second try starts without one. A lifetime plan, add-ons, storage packs and any other way to pay, such as a payment arranged with our team, have no trial.",
  },
  ar: {
    days: "{count, plural, =1{يوم واحد} =2{يومين} few{{count} أيام} other{{count} يومًا}}",
    card: "{days} مجانًا، ثم {price} {period, select, 1{شهريًا} 6{كل 6 أشهر} 12{سنويًا} 24{كل سنتين} other{كل 3 سنوات}}",
    cardFirst: "{days} مجانًا، ثم {price} {period, select, 1{للشهر الأول} 6{لأول 6 أشهر} 12{للسنة الأولى} 24{لأول سنتين} other{لأول 3 سنوات}}",
    start: "جرّب {plan} مجانًا",
    note: "<b>{days} مجانًا، مرة واحدة لكل حساب:</b> تضيف بطاقتك، ولا تدفع شيئًا إن ألغيت قبل انتهاء الفترة التجريبية.",
    noteStores: "وحتى تحصيل أول دفعة، تحصل على ملف APK لنظام Android فقط، لتجربة التطبيق.",
    noteStops: "وإن لم تُدفع الباقة حينها، يتوقف التطبيق حتى تُدفع.",
    signUp: "وأول باقة تدفع مقابلها بالبطاقة تبدأ بـ {days} مجانًا.",
    question: "كيف تعمل الفترة التجريبية المجانية؟",
    answer:
      "حين يدفع حسابك مقابل باقة لأول مرة، تبدأ الباقة بـ {days} مجانًا. تُدخل بيانات بطاقتك في صفحة Stripe الآمنة، ولا يُخصم أي مبلغ في ذلك اليوم، وتبدأ باقتك فورًا. وعند انتهاء الفترة التجريبية يُخصم سعر المدة التي اخترتها، ثم تتجدد الباقة تلقائيًا بعد ذلك. وإن ألغيت من لوحة التحكم قبل انتهائها فلن تدفع شيئًا.",
    answerStores:
      "خلال الفترة التجريبية تصمّم تطبيقك وتبنيه، وملفه الوحيد هو APK لنظام Android لتجربته على هاتف. ويُتاح كل ما عدا ذلك بعد تحصيل أول دفعة: ملف AAB، وملفات iPhone وTestFlight، والنشر في أي متجر، ورموز التراخيص التي تتضمنها باقتك. انتظرها، أو ابدأ الباقة فورًا من لوحة التحكم.",
    answerStops:
      "إن حُصّلت الدفعة، فلن يتوقف تطبيقك أبدًا. وإن لم تُدفع الباقة عند انتهاء الفترة التجريبية، لأنك ألغيت أو لأن البطاقة رُفضت، يتوقف التطبيق عن العمل ويُظهر أنه يلزم اختيار باقة ودفع قيمتها. وبعد الدفع يعود التطبيق نفسه إلى العمل، دون تثبيته من جديد.",
    answerOnce: "والفترة التجريبية مرة واحدة لكل حساب، لباقة تُدفع بالبطاقة لمدة شهر أو 6 أشهر أو سنة أو سنتين أو 3 سنوات. ولا تشمل الباقة مدى الحياة، ولا الإضافات، ولا أي طريقة أخرى للدفع، كالدفع بالترتيب مع فريقنا.",
    guideTitle: "الفترة التجريبية المجانية",
    guide: `حين يدفع حسابك بالبطاقة عبر Stripe مقابل باقة لأول مرة، تبدأ الباقة بـ {days} مجانًا. وينطبق ذلك على باقات التطبيق وباقات Studio على السواء، ولكل مدة تتجدد: 1 أو 6 أو 12 أو 24 أو 36 شهرًا.

- تُدخل بيانات بطاقتك في صفحة Stripe. لا يُخصم أي مبلغ في ذلك اليوم، وتبدأ باقتك فورًا.
- عند انتهاء الفترة التجريبية يُخصم سعر المدة التي اخترتها، وتبدأ تلك المدة. ثم تتجدد الباقة تلقائيًا.
- وحتى لا تدفع شيئًا، اضغط على **إلغاء الاشتراك** قبل انتهاء الفترة التجريبية. وتبقى باقتك سارية حتى نهايتها.
- ومع القسيمة، يُخصم السعر المخفّض عند انتهاء الفترة التجريبية.`,
    guideStores:
      "خلال الفترة التجريبية تصمّم تطبيقك وتبنيه، وملفه الوحيد هو **APK** لنظام Android لتجربته على هاتف. ويُتاح كل ما عدا ذلك بعد تحصيل أول دفعة: ملف **AAB**، وملفات iPhone وTestFlight، والنشر في Google Play وApp Store وكل متجر آخر، ورموز التراخيص والتنزيلات التي تتضمنها باقتك. ويمكنك أيضًا بدء الباقة فورًا من لوحة التحكم بدل الانتظار.",
    guideStops:
      "إن حُصّلت الدفعة عند انتهاء الفترة التجريبية، فلن يتوقف تطبيقك أبدًا. وإن لم تُدفع الباقة حينها، لأنك ألغيت أو لأن البطاقة رُفضت، يتوقف التطبيق عن العمل ويُظهر أنه يلزم اختيار باقة ودفع قيمتها. وبعد الدفع يعود التطبيق نفسه إلى العمل، ولا حاجة إلى تثبيته من جديد.",
    guideOnce: "والفترة التجريبية مرة واحدة لكل حساب: فأي تطبيق آخر أو ترقية أو محاولة ثانية تبدأ من دونها. ولا فترة تجريبية للباقة مدى الحياة، ولا للإضافات وحزم التخزين، ولا لأي طريقة أخرى للدفع، كالدفع بالترتيب مع فريقنا.",
  },
  tr: {
    days: "{count} gün",
    card: "{days} ücretsiz, ardından {period, select, 1{ayda} 6{6 ayda bir} 12{yılda} 24{2 yılda bir} other{3 yılda bir}} {price}",
    cardFirst: "{days} ücretsiz, ardından {period, select, 1{ilk ay} 6{ilk 6 ay} 12{ilk yıl} 24{ilk 2 yıl} other{ilk 3 yıl}} için {price}",
    start: "{plan} ile ücretsiz başlayın",
    note: "<b>{days} ücretsiz, her hesap için bir kez:</b> Kart ekleyin; deneme bitmeden iptal ederseniz hiçbir şey ödemezsiniz.",
    noteStores: "İlk tahsilata kadar, denemeniz için yalnızca Android APK'sı verilir.",
    noteStops: "Paket ödenmezse uygulama, ödenene kadar durur.",
    signUp: "Kartla ödediğiniz ilk paketin ilk {days}ü ücretsizdir.",
    question: "Ücretsiz deneme nasıl işler?",
    answer:
      "Hesabınız bir paket için ilk kez ödeme yaptığında ilk {days} ücretsizdir. Kartınızı Stripe'ın güvenli sayfasında girersiniz, o gün hiçbir ücret alınmaz ve paketiniz hemen başlar. Deneme bittiğinde seçtiğiniz dönemin ücreti alınır ve paket bundan sonra kendiliğinden yenilenir. Deneme bitmeden panelinizden iptal ederseniz hiçbir şey ödemezsiniz.",
    answerStores:
      "Deneme süresince uygulamanızı tasarlar ve derlersiniz; tek dosyası, bir telefonda denemeniz için Android APK'dır. Geri kalan her şey ilk tahsilatla açılır: AAB, iPhone dosyaları ve TestFlight, herhangi bir mağazada yayınlama ve paketinizin içerdiği lisans kodları. Bunu bekleyin ya da paketi panelinizden hemen başlatın.",
    answerStops:
      "Tahsilat gerçekleşirse uygulamanız hiç durmaz. İptal ettiğiniz veya kart reddedildiği için deneme bittiğinde paket ödenmemişse uygulama çalışmayı durdurur ve bir paket seçilip ödenmesi gerektiğini gösterir. Ödendiğinde aynı uygulama, yeniden yüklenmeden tekrar çalışır.",
    answerOnce: "Deneme her hesap için bir kezdir ve kartla ödenen 1 aylık, 6 aylık, 1 yıllık, 2 yıllık ve 3 yıllık paketlerde geçerlidir. Ömür boyu pakette, eklentilerde ve ekibimizle kararlaştırılan ödeme gibi diğer ödeme yollarında deneme yoktur.",
    guideTitle: "Ücretsiz deneme",
    guide: `Hesabınız bir paket için Stripe üzerinden kartla ilk kez ödeme yaptığında ilk {days} ücretsizdir. Bu, hem uygulamanın hem Studio'nun paketlerinde ve yenilenen her dönemde aynıdır: 1, 6, 12, 24 veya 36 ay.

- Kartınızı Stripe'ın sayfasında girersiniz. O gün hiçbir ücret alınmaz ve paketiniz hemen başlar.
- Deneme bittiğinde seçtiğiniz dönemin ücreti alınır ve o dönem başlar. Paket sonra kendiliğinden yenilenir.
- Hiçbir şey ödememek için deneme bitmeden **Aboneliği iptal et**'e basın. Paketiniz denemenin sonuna kadar devam eder.
- Kuponla, deneme bittiğinde indirimli fiyat alınır.`,
    guideStores:
      "Deneme süresince uygulamanızı tasarlar ve derlersiniz; tek dosyası, bir telefonda denemeniz için Android **APK**'dır. Geri kalan her şey ilk tahsilatla açılır: **AAB**, iPhone dosyaları ve TestFlight, Google Play, App Store ve diğer tüm mağazalarda yayınlama, paketinizin içerdiği lisans kodları ve indirmeler. Beklemek yerine paketi panelinizden hemen de başlatabilirsiniz.",
    guideStops:
      "Deneme bittiğinde tahsilat gerçekleşirse uygulamanız hiç durmaz. İptal ettiğiniz veya kart reddedildiği için paket o zaman ödenmezse uygulama çalışmayı durdurur ve bir paket seçilip ödenmesi gerektiğini gösterir. Ödendiğinde aynı uygulama tekrar çalışır; yeniden yüklemeniz gerekmez.",
    guideOnce: "Deneme her hesap için bir kezdir: başka bir uygulama, bir yükseltme veya ikinci bir deneme onsuz başlar. Ömür boyu pakette, eklentilerde, depolama paketlerinde ve ekibimizle kararlaştırılan ödeme gibi diğer ödeme yollarında deneme yoktur.",
  },
};
