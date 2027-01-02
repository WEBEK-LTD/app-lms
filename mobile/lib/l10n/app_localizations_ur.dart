// ignore: unused_import
import 'package:intl/intl.dart' as intl;

import 'app_localizations.dart';

// ignore_for_file: type=lint

/// The translations for Urdu (`ur`).
class AppLocalizationsUr extends AppLocalizations {
  AppLocalizationsUr([String locale = 'ur']) : super(locale);

  @override
  String get languageName => 'اردو';

  @override
  String get tabHome => 'ہوم';

  @override
  String get tabCourses => 'کورسز';

  @override
  String get tabMyCourses => 'میرے کورسز';

  @override
  String get tabAccount => 'اکاؤنٹ';

  @override
  String get tabShop => 'دکان';

  @override
  String get tabCart => 'کارٹ';

  @override
  String get tabBook => 'بک کریں';

  @override
  String get tabAppointments => 'اپائنٹمنٹس';

  @override
  String get tabFavorites => 'پسندیدہ';

  @override
  String get tabMessages => 'پیغامات';

  @override
  String get loadingPage => 'صفحہ لوڈ ہو رہا ہے';

  @override
  String get pageEmptyTitle => 'ابھی یہاں کچھ نہیں';

  @override
  String get playVideo => 'ویڈیو چلائیں';

  @override
  String get savedItem => 'محفوظ ہو گیا';

  @override
  String itemCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count آئٹمز',
      one: '$count آئٹم',
    );
    return '$_temp0';
  }

  @override
  String get searchListingsHint => 'جگہ یا حوالہ';

  @override
  String get filters => 'فلٹرز';

  @override
  String filtersActive(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'فلٹرز، $count فعال',
      one: 'فلٹرز، $count فعال',
    );
    return '$_temp0';
  }

  @override
  String sortBy(String order) {
    return 'ترتیب: $order';
  }

  @override
  String get sortNewest => 'تازہ ترین';

  @override
  String get sortPriceLowHigh => 'قیمت: کم سے زیادہ';

  @override
  String get sortPriceHighLow => 'قیمت: زیادہ سے کم';

  @override
  String get sortLargest => 'بڑے پہلے';

  @override
  String get filterAll => 'سب';

  @override
  String get filterAny => 'کوئی بھی';

  @override
  String get forSale => 'برائے فروخت';

  @override
  String get forRent => 'کرائے کے لیے';

  @override
  String get featured => 'نمایاں';

  @override
  String get negotiable => 'قیمت پر بات ہو سکتی ہے';

  @override
  String pricePerMonth(String price) {
    return '$price / ماہانہ';
  }

  @override
  String pricePerYear(String price) {
    return '$price / سالانہ';
  }

  @override
  String areaSquareMetres(String area) {
    return '$area m²';
  }

  @override
  String areaSquareFeet(String area) {
    return '$area ft²';
  }

  @override
  String bedroomsCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count بیڈرومز',
      one: '$count بیڈروم',
    );
    return '$_temp0';
  }

  @override
  String bathroomsCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count باتھ رومز',
      one: '$count باتھ روم',
    );
    return '$_temp0';
  }

  @override
  String get loadingListings => 'لسٹنگز لوڈ ہو رہی ہیں';

  @override
  String get loadingMoreListings => 'مزید لسٹنگز لوڈ ہو رہی ہیں';

  @override
  String get noListingsTitle => 'کوئی لسٹنگ نہیں ملی';

  @override
  String get noListingsMessage => 'دوسرے الفاظ یا کم فلٹرز آزمائیں۔';

  @override
  String get propertyType => 'پراپرٹی کی قسم';

  @override
  String get city => 'شہر';

  @override
  String get district => 'علاقہ';

  @override
  String get priceRange => 'قیمت';

  @override
  String get areaRange => 'رقبہ';

  @override
  String get bedrooms => 'بیڈرومز';

  @override
  String get bathrooms => 'باتھ رومز';

  @override
  String get minimum => 'کم از کم';

  @override
  String get maximum => 'زیادہ سے زیادہ';

  @override
  String get reset => 'ری سیٹ';

  @override
  String get showResults => 'نتائج دکھائیں';

  @override
  String get loadingListing => 'لسٹنگ لوڈ ہو رہی ہے';

  @override
  String listingReference(String reference) {
    return 'حوالہ $reference';
  }

  @override
  String get keyFacts => 'اہم تفصیلات';

  @override
  String get factArea => 'رقبہ';

  @override
  String get factFloor => 'منزل';

  @override
  String get factYearBuilt => 'تعمیر کا سال';

  @override
  String get factFurnished => 'فرنشڈ';

  @override
  String get yes => 'ہاں';

  @override
  String get no => 'نہیں';

  @override
  String get features => 'خصوصیات';

  @override
  String get description => 'تفصیل';

  @override
  String get watchVideo => 'ویڈیو دیکھیں';

  @override
  String get location => 'مقام';

  @override
  String get openInMaps => 'نقشے میں کھولیں';

  @override
  String get contactOffice => 'دفتر سے رابطہ کریں';

  @override
  String get call => 'کال کریں';

  @override
  String get whatsapp => 'WhatsApp';

  @override
  String get email => 'ای میل';

  @override
  String get similarListings => 'ملتی جلتی لسٹنگز';

  @override
  String get messageOffice => 'دفتر کو پیغام بھیجیں';

  @override
  String inquiryTemplate(String title) {
    return 'السلام علیکم، مجھے \"$title\" میں دلچسپی ہے۔ کیا یہ ابھی دستیاب ہے؟';
  }

  @override
  String get writeMessage => 'پیغام لکھیں';

  @override
  String get send => 'بھیجیں';

  @override
  String photoOf(int index, int total) {
    return 'تصویر $index از $total';
  }

  @override
  String get saveToFavorites => 'پسندیدہ میں محفوظ کریں';

  @override
  String get removeFromFavorites => 'پسندیدہ سے ہٹائیں';

  @override
  String get loadingFavorites => 'پسندیدہ لوڈ ہو رہے ہیں';

  @override
  String get noFavoritesTitle => 'ابھی کوئی پسندیدہ نہیں';

  @override
  String get noFavoritesMessage =>
      'کسی لسٹنگ کو یہاں محفوظ کرنے کے لیے دل پر ٹیپ کریں۔';

  @override
  String get browseListings => 'لسٹنگز دیکھیں';

  @override
  String get favoritesSignInTitle => 'اپنے پسندیدہ گھر محفوظ کریں';

  @override
  String get favoritesSignInMessage =>
      'اپنے پسندیدہ تمام ڈیوائسز پر رکھنے کے لیے سائن ان کریں۔';

  @override
  String get messagesSignInTitle => 'دفتر سے بات کریں';

  @override
  String get messagesSignInMessage =>
      'کسی لسٹنگ کے بارے میں دفتر کو پیغام بھیجنے کے لیے سائن ان کریں۔';

  @override
  String get signIn => 'سائن ان کریں';

  @override
  String get loadingMessages => 'پیغامات لوڈ ہو رہے ہیں';

  @override
  String get noMessagesTitle => 'ابھی کوئی پیغام نہیں';

  @override
  String get noMessagesMessage =>
      'کسی لسٹنگ کے بارے میں بھیجے گئے سوالات یہاں نظر آتے ہیں۔';

  @override
  String unreadMessages(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count ان پڑھے پیغامات',
      one: '$count ان پڑھا پیغام',
    );
    return '$_temp0';
  }

  @override
  String messageFromYou(String text) {
    return 'آپ: $text';
  }

  @override
  String messageFromOffice(String text) {
    return 'دفتر: $text';
  }

  @override
  String get conversationClosed => 'یہ گفتگو بند ہو چکی ہے۔';

  @override
  String get progress => 'پیش رفت';

  @override
  String get seeAll => 'سب دیکھیں';

  @override
  String get loading => 'لوڈ ہو رہا ہے';

  @override
  String get offlineTitle => 'آپ آف لائن ہیں';

  @override
  String get errorTitle => 'کچھ غلط ہو گیا';

  @override
  String get tryAgain => 'دوبارہ کوشش کریں';

  @override
  String get cancel => 'منسوخ کریں';

  @override
  String durationMinutes(int minutes) {
    return '$minutes منٹ';
  }

  @override
  String durationHours(int hours) {
    return '$hours گھنٹے';
  }

  @override
  String durationHoursMinutes(int hours, int minutes) {
    return '$hours گھنٹے $minutes منٹ';
  }

  @override
  String get back => 'واپس';

  @override
  String tabPosition(String label, int index, int count) {
    return '$label، ٹیب $index از $count';
  }

  @override
  String get mainNavigation => 'مرکزی نیویگیشن';

  @override
  String get sideMenuOpen => 'مینو کھولیں';

  @override
  String tabWithCount(String label, int count) {
    return '$label, $count';
  }

  @override
  String get maintenanceTitle => 'ہم جلد واپس آئیں گے';

  @override
  String maintenanceMessage(String name) {
    return '$name کو اپ ڈیٹ کیا جا رہا ہے۔ تھوڑی دیر بعد دوبارہ کوشش کریں۔';
  }

  @override
  String get updateRequiredTitle => 'اپ ڈیٹ ضروری ہے';

  @override
  String updateRequiredMessage(String name) {
    return '$name کا نیا ورژن دستیاب ہے۔ سیکھنا جاری رکھنے کے لیے ایپ اپ ڈیٹ کریں۔';
  }

  @override
  String updateRequiredMessageApp(String name) {
    return '$name کا نیا ورژن دستیاب ہے۔ استعمال جاری رکھنے کے لیے ایپ اپ ڈیٹ کریں۔';
  }

  @override
  String get updateNow => 'ابھی اپ ڈیٹ کریں';

  @override
  String get updateRecommendedTitle => 'نیا ورژن تیار ہے';

  @override
  String updateRecommendedMessage(String name) {
    return '$name کا نیا ورژن اسٹور پر موجود ہے۔ ابھی اپ ڈیٹ کریں، یا جاری رکھیں اور بعد میں اپ ڈیٹ کریں۔';
  }

  @override
  String appPausedTitle(String name) {
    return '$name عارضی طور پر بند ہے';
  }

  @override
  String appPausedMessage(String name) {
    return '$name کے مالک اسے دوبارہ چالو کر سکتے ہیں۔ مزید معلومات کے لیے ان سے رابطہ کریں، یا بعد میں دوبارہ کوشش کریں۔';
  }

  @override
  String get trialEndedTitle => 'مفت آزمائشی مدت ختم ہو گئی ہے';

  @override
  String trialEndedMessage(String name) {
    return 'جیسے ہی $name کے مالک کوئی پلان منتخب کر کے اس کی ادائیگی کریں گے، یہ دوبارہ کام کرنے لگے گا۔';
  }

  @override
  String get trialEndedChoose => 'پلان منتخب کریں';

  @override
  String contactOwner(String name) {
    return '$name سے رابطہ کریں';
  }

  @override
  String membersClosedTitle(String name) {
    return '$name فی الحال نئے ممبر نہیں لے رہا';
  }

  @override
  String membersClosedMessage(String name) {
    return 'شامل ہونے کے بارے میں $name سے رابطہ کریں۔ اگر اکاؤنٹ پہلے سے موجود ہے تو اسی نمبر سے سائن ان کریں جو پہلے استعمال کیا تھا۔';
  }

  @override
  String get connectionTitle => 'رابطہ نہیں ہو سکا';

  @override
  String get done => 'ہو گیا';

  @override
  String get close => 'بند کریں';

  @override
  String get videoQualityAuto => 'خودکار';

  @override
  String get errorTimeout =>
      'کنکشن کا وقت ختم ہو گیا۔ اپنا انٹرنیٹ چیک کریں اور دوبارہ کوشش کریں۔';

  @override
  String get errorCancelled => 'درخواست منسوخ کر دی گئی۔';

  @override
  String get errorNetwork =>
      'رابطہ نہیں ہو سکا۔ اپنا انٹرنیٹ چیک کریں اور دوبارہ کوشش کریں۔';

  @override
  String get error401 => 'آپ کا سیشن ختم ہو گیا ہے۔ دوبارہ سائن ان کریں۔';

  @override
  String get error403 => 'آپ کو اس تک رسائی حاصل نہیں۔';

  @override
  String get error404 => 'جو آپ ڈھونڈ رہے تھے وہ ہمیں نہیں ملا۔';

  @override
  String get error429 =>
      'بہت زیادہ کوششیں ہو گئیں۔ ذرا انتظار کریں اور دوبارہ کوشش کریں۔';

  @override
  String get error503 => 'ایپ اس وقت دستیاب نہیں۔ بعد میں دوبارہ کوشش کریں۔';

  @override
  String get errorGeneric => 'کچھ غلط ہو گیا۔ دوبارہ کوشش کریں۔';

  @override
  String get errorInvalidResponse =>
      'ایپ کو ایسا جواب ملا جسے وہ پڑھ نہیں سکی۔';

  @override
  String get errorPurchaseNotAllowed =>
      'یہ کورس ابھی آپ کے اکاؤنٹ پر دستیاب نہیں۔';

  @override
  String get free => 'مفت';

  @override
  String get questionSingleChoice => 'ایک جواب والا سوال';

  @override
  String get questionMultipleChoice => 'کئی جوابات والا سوال';

  @override
  String get questionTrueFalse => 'درست یا غلط';

  @override
  String get questionShortAnswer => 'مختصر جواب';

  @override
  String get questionOpenEnded => 'کھلا جواب';

  @override
  String get questionFillInBlank => 'خالی جگہ پُر کریں';

  @override
  String get questionOrdering => 'ترتیب لگائیں';

  @override
  String get questionMatching => 'جوڑے ملائیں';

  @override
  String get questionImageAnswer => 'تصویری جواب';

  @override
  String get questionOther => 'سوال';

  @override
  String get attemptPassed => 'کامیاب';

  @override
  String get attemptFailed => 'ناکام';

  @override
  String get attemptPendingReview => 'جانچ کا انتظار ہے';

  @override
  String countryName(String code) {
    String _temp0 = intl.Intl.selectLogic(code, {
      'AF': 'افغانستان',
      'AL': 'البانیہ',
      'DZ': 'الجزائر',
      'AR': 'ارجنٹائن',
      'AU': 'آسٹریلیا',
      'AT': 'آسٹریا',
      'AZ': 'آذربائیجان',
      'BH': 'بحرین',
      'BD': 'بنگلہ دیش',
      'BE': 'بیلجیم',
      'BA': 'بوسنیا اور ہرزیگووینا',
      'BR': 'برازیل',
      'BG': 'بلغاریہ',
      'CA': 'کینیڈا',
      'CN': 'چین',
      'HR': 'کروشیا',
      'CY': 'قبرص',
      'CZ': 'چیکیا',
      'DK': 'ڈنمارک',
      'EG': 'مصر',
      'FI': 'فن لینڈ',
      'FR': 'فرانس',
      'GE': 'جارجیا',
      'DE': 'جرمنی',
      'GR': 'یونان',
      'HU': 'ہنگری',
      'IN': 'بھارت',
      'ID': 'انڈونیشیا',
      'IR': 'ایران',
      'IQ': 'عراق',
      'IE': 'آئرلینڈ',
      'IT': 'اٹلی',
      'JP': 'جاپان',
      'JO': 'اردن',
      'KZ': 'قازقستان',
      'KE': 'کینیا',
      'XK': 'کوسوو',
      'KW': 'کویت',
      'KG': 'کرغزستان',
      'LB': 'لبنان',
      'LY': 'لیبیا',
      'MY': 'ملائیشیا',
      'MX': 'میکسیکو',
      'MA': 'مراکش',
      'NL': 'نیدرلینڈز',
      'NZ': 'نیوزی لینڈ',
      'NG': 'نائجیریا',
      'MK': 'شمالی مقدونیہ',
      'NO': 'ناروے',
      'OM': 'عمان',
      'PK': 'پاکستان',
      'PS': 'فلسطین',
      'PH': 'فلپائن',
      'PL': 'پولینڈ',
      'PT': 'پرتگال',
      'QA': 'قطر',
      'RO': 'رومانیہ',
      'RU': 'روس',
      'SA': 'سعودی عرب',
      'RS': 'سربیا',
      'SG': 'سنگاپور',
      'SO': 'صومالیہ',
      'ZA': 'جنوبی افریقہ',
      'KR': 'جنوبی کوریا',
      'ES': 'اسپین',
      'SD': 'سوڈان',
      'SE': 'سویڈن',
      'CH': 'سوئٹزرلینڈ',
      'SY': 'شام',
      'TN': 'تیونس',
      'TR': 'ترکی',
      'TM': 'ترکمانستان',
      'UA': 'یوکرین',
      'AE': 'متحدہ عرب امارات',
      'GB': 'برطانیہ',
      'US': 'امریکہ',
      'UZ': 'ازبکستان',
      'YE': 'یمن',
      'other': '$code',
    });
    return '$_temp0';
  }

  @override
  String get pageNotFound => 'یہ صفحہ موجود نہیں';

  @override
  String get goHome => 'ہوم پر جائیں';

  @override
  String get profileSaved => 'پروفائل محفوظ ہو گئی';

  @override
  String get editProfile => 'پروفائل میں ترمیم کریں';

  @override
  String get save => 'محفوظ کریں';

  @override
  String get fullName => 'پورا نام';

  @override
  String get enterName => 'اپنا نام لکھیں۔';

  @override
  String get emailOptional => 'ای میل (اختیاری)';

  @override
  String get enterValidEmail => 'درست ای میل ایڈریس لکھیں۔';

  @override
  String get enterEmail => 'اپنی ای میل لکھیں۔';

  @override
  String get enterCity => 'اپنا شہر لکھیں۔';

  @override
  String get cityOptional => 'شہر (اختیاری)';

  @override
  String get mobileNumber => 'موبائل نمبر';

  @override
  String get mobileNumberLocked =>
      'سائن ان آپ کے موبائل نمبر سے ہوتا ہے، اس لیے اسے یہاں تبدیل نہیں کیا جا سکتا۔';

  @override
  String signOutDeviceTitle(String device) {
    return '$device کو سائن آؤٹ کریں؟';
  }

  @override
  String get signOutDeviceMessage =>
      'اس ڈیوائس پر دوبارہ سائن ان کرنے کے لیے تصدیقی کوڈ درکار ہو گا۔';

  @override
  String get signOut => 'سائن آؤٹ کریں';

  @override
  String signOutDevice(String device) {
    return '$device کو سائن آؤٹ کریں';
  }

  @override
  String get registeredDevices => 'رجسٹرڈ ڈیوائسز';

  @override
  String deviceLimit(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'اس اکاؤنٹ کے ساتھ $count ڈیوائسز استعمال ہو سکتی ہیں۔',
      one: 'اس اکاؤنٹ کے ساتھ $count ڈیوائس استعمال ہو سکتی ہے۔',
    );
    return '$_temp0';
  }

  @override
  String get deviceNoLimit =>
      'یہ اکاؤنٹ جتنی چاہیں ڈیوائسز پر استعمال ہو سکتا ہے۔';

  @override
  String devicesCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count ڈیوائسز',
      one: '$count ڈیوائس',
    );
    return '$_temp0';
  }

  @override
  String thisDevice(String device) {
    return '$device (یہ ڈیوائس)';
  }

  @override
  String lastUsed(String date) {
    return 'آخری استعمال $date';
  }

  @override
  String get myCertificates => 'میرے سرٹیفکیٹس';

  @override
  String get noCertificatesTitle => 'ابھی کوئی سرٹیفکیٹ نہیں';

  @override
  String get noCertificatesMessage =>
      'سرٹیفکیٹ حاصل کرنے کے لیے کورس مکمل کریں۔';

  @override
  String get noQuizResultsTitle => 'ابھی کوئی کوئز نتیجہ نہیں';

  @override
  String get noQuizResultsMessage => 'آپ کے کوئز اسکور یہاں نظر آئیں گے۔';

  @override
  String get quizResults => 'کوئز کے نتائج';

  @override
  String get justNow => 'ابھی ابھی';

  @override
  String minutesAgo(int minutes) {
    return '$minutes منٹ پہلے';
  }

  @override
  String hoursAgo(int hours) {
    return '$hours گھنٹے پہلے';
  }

  @override
  String get yesterday => 'کل';

  @override
  String daysAgo(int days) {
    return '$days دن پہلے';
  }

  @override
  String get noNotificationsTitle => 'ابھی کوئی اطلاع نہیں';

  @override
  String get noNotificationsMessage =>
      'نئے اسباق، اعلانات اور آپ کے سوالوں کے جوابات یہاں نظر آئیں گے۔';

  @override
  String get noNotificationsMessageStore =>
      'آپ کے آرڈرز کی اپ ڈیٹس، آفرز اور دکان کی خبریں یہاں نظر آئیں گی۔';

  @override
  String get noNotificationsMessageFlowers =>
      'آپ کے آرڈرز اور ان کی ڈیلیوری کی اپ ڈیٹس، آفرز اور دکان کی خبریں یہاں نظر آئیں گی۔';

  @override
  String get noNotificationsMessageFood =>
      'آپ کے آرڈرز کی اپ ڈیٹس، آفرز اور خبریں یہاں نظر آئیں گی۔';

  @override
  String get noNotificationsMessageBookings =>
      'بکنگ کی تصدیق، یاد دہانیاں اور خبریں یہاں نظر آئیں گی۔';

  @override
  String get noNotificationsMessageListings =>
      'آپ کی پوچھ گچھ کے جوابات، نئی لسٹنگز اور خبریں یہاں نظر آئیں گی۔';

  @override
  String get noNotificationsMessageNews =>
      'تازہ ترین خبریں اور نئے مضامین یہاں نظر آئیں گے۔';

  @override
  String get noNotificationsMessageEvents =>
      'ٹکٹ کی اپ ڈیٹس، ایونٹ کی یاد دہانیاں اور خبریں یہاں نظر آئیں گی۔';

  @override
  String get noNotificationsMessageDonations =>
      'مہم کی اپ ڈیٹس اور خبریں یہاں نظر آئیں گی۔';

  @override
  String get noNotificationsMessageDelivery =>
      'آپ کی شپمنٹس کی اپ ڈیٹس اور خبریں یہاں نظر آئیں گی۔';

  @override
  String get noNotificationsMessageRides =>
      'آپ کی سواریوں کی اپ ڈیٹس، آفرز اور خبریں یہاں نظر آئیں گی۔';

  @override
  String get noNotificationsMessageTravel =>
      'آپ کی بکنگز اور ٹرپس کی اپ ڈیٹس، آفرز اور خبریں یہاں نظر آئیں گی۔';

  @override
  String get noNotificationsMessageSchool =>
      'اسکول کے اعلانات، ہوم ورک، گریڈز اور پیغامات یہاں نظر آئیں گے۔';

  @override
  String get notifications => 'اطلاعات';

  @override
  String get unread => 'ان پڑھی';

  @override
  String get noOrdersTitle => 'ابھی کوئی آرڈر نہیں';

  @override
  String get noOrdersMessage => 'آپ کی خریداریاں یہاں نظر آتی ہیں۔';

  @override
  String get myOrders => 'میرے آرڈرز';

  @override
  String orderNumber(String number) {
    return 'آرڈر #$number';
  }

  @override
  String lineQuantity(String name, int quantity) {
    return '$name × $quantity';
  }

  @override
  String get logOutTitle => 'لاگ آؤٹ کریں؟';

  @override
  String get logOutMessage =>
      'دوبارہ سائن ان کرنے کے لیے تصدیقی کوڈ درکار ہو گا۔';

  @override
  String get logOut => 'لاگ آؤٹ کریں';

  @override
  String get edit => 'ترمیم کریں';

  @override
  String get giftStepFrom => 'منجانب';

  @override
  String get giftStepFor => 'بنام';

  @override
  String get giftStepWhen => 'کب';

  @override
  String get giftStepMessage => 'پیغام';

  @override
  String get giftStepPay => 'ادائیگی';

  @override
  String get giftCard => 'کارڈ';

  @override
  String get giftTo => 'بنام';

  @override
  String get giftFrom => 'منجانب';

  @override
  String get giftSomeone => 'آپ کا خیر خواہ';

  @override
  String get giftArrives => 'پہنچنے کی تاریخ';

  @override
  String get shopping => 'خریداری';

  @override
  String get learning => 'سیکھنا';

  @override
  String get wishlist => 'وش لسٹ';

  @override
  String get accountAndApp => 'اکاؤنٹ اور ایپ';

  @override
  String get settings => 'سیٹنگز';

  @override
  String get helpAndSupport => 'مدد اور سپورٹ';

  @override
  String get privacyPolicy => 'پرائیویسی پالیسی';

  @override
  String get termsAndConditions => 'شرائط و ضوابط';

  @override
  String get deleteAccountTitle => 'اپنا اکاؤنٹ حذف کریں؟';

  @override
  String get deleteAccountMessage =>
      'آپ کا اکاؤنٹ، پیش رفت اور اندراجات حذف ہو جائیں گے اور ہر ڈیوائس سائن آؤٹ ہو جائے گی۔ یہ واپس نہیں ہو سکتا۔';

  @override
  String get deleteAccountMessageApp =>
      'آپ کا اکاؤنٹ اور اس کی تفصیلات حذف ہو جائیں گی اور ہر ڈیوائس سائن آؤٹ ہو جائے گی۔ یہ واپس نہیں ہو سکتا۔';

  @override
  String get deleteAccount => 'اکاؤنٹ حذف کریں';

  @override
  String get accountDeleted => 'آپ کا اکاؤنٹ حذف کر دیا گیا۔';

  @override
  String get display => 'ڈسپلے';

  @override
  String get appearance => 'ظاہری شکل';

  @override
  String get themeSystem => 'سسٹم';

  @override
  String get themeLight => 'لائٹ';

  @override
  String get themeDark => 'ڈارک';

  @override
  String get video => 'ویڈیو';

  @override
  String get defaultQuality => 'ڈیفالٹ کوالٹی';

  @override
  String get playbackSpeed => 'پلے بیک رفتار';

  @override
  String get autoplayNext => 'اگلا سبق خودکار چلائیں';

  @override
  String get newsAndOffers => 'خبریں اور آفرز';

  @override
  String get notifyNewLessons => 'میرے کورسز کے نئے اسباق';

  @override
  String get notifyAnnouncements => 'انسٹرکٹر کے اعلانات';

  @override
  String get notifyDailyReminder => 'روزانہ پڑھائی کی یاد دہانی';

  @override
  String get security => 'سیکیورٹی';

  @override
  String devicesUsed(int used, int limit) {
    return '$limit میں سے $used';
  }

  @override
  String version(String version) {
    return 'ورژن $version';
  }

  @override
  String get language => 'زبان';

  @override
  String get notNow => 'ابھی نہیں';

  @override
  String get welcome => 'خوش آمدید';

  @override
  String get signInIntro =>
      'اپنے موبائل نمبر سے سائن ان کریں، ہم آپ کو تصدیقی کوڈ بھیجیں گے۔';

  @override
  String chooseCountryCode(String code) {
    return 'ملک کا کوڈ $code۔ ملک کا کوڈ منتخب کریں';
  }

  @override
  String get sendCode => 'کوڈ بھیجیں';

  @override
  String get signInNewHere =>
      'یہاں نئے ہیں؟ تصدیق کے بعد ہم آپ کا نام پوچھیں گے اور اس نمبر سے اکاؤنٹ بنا دیں گے۔';

  @override
  String signInRegisteredOnly(String site) {
    return '$site پر رجسٹرڈ موبائل نمبر استعمال کریں۔';
  }

  @override
  String tooManyAttemptsSeconds(int seconds) {
    return 'بہت زیادہ کوششیں ہو گئیں۔ $seconds سیکنڈ بعد دوبارہ کوشش کریں۔';
  }

  @override
  String logoOf(String name) {
    return '$name کا لوگو';
  }

  @override
  String legalAgreeBoth(String terms, String privacy) {
    return 'جاری رکھنے کا مطلب ہے کہ آپ $terms اور $privacy سے متفق ہیں';
  }

  @override
  String legalAgreeOne(String document) {
    return 'جاری رکھنے کا مطلب ہے کہ آپ $document سے متفق ہیں';
  }

  @override
  String get searchCountry => 'ملک یا کوڈ تلاش کریں';

  @override
  String useCode(String code) {
    return '$code استعمال کریں';
  }

  @override
  String get codeExpired => 'اس کوڈ کی میعاد ختم ہو گئی ہے۔ نیا کوڈ منگوائیں۔';

  @override
  String get noAccountForNumber =>
      'اس نمبر سے کوئی اکاؤنٹ نہیں۔ اکیڈمی سے رابطہ کریں۔';

  @override
  String get noAccountForNumberApp =>
      'اس نمبر سے کوئی اکاؤنٹ نہیں۔ ہم سے رابطہ کریں۔';

  @override
  String get noAccountForNumberSchool =>
      'اس نمبر سے کوئی اکاؤنٹ نہیں۔ اسکول سے رابطہ کریں۔';

  @override
  String get newCodeSent => 'ہم نے آپ کو نیا کوڈ بھیج دیا ہے۔';

  @override
  String get enterCode => 'تصدیقی کوڈ لکھیں';

  @override
  String codeSentTo(String number) {
    return 'ہم نے $number پر کوڈ بھیجا ہے';
  }

  @override
  String get changeNumber => 'نمبر تبدیل کریں';

  @override
  String get signInWithPhone => 'فون';

  @override
  String get signInWithEmail => 'ای میل';

  @override
  String get signInMethodLabel => 'سائن ان کا طریقہ';

  @override
  String get emailAddress => 'ای میل ایڈریس';

  @override
  String get password => 'پاس ورڈ';

  @override
  String get forgotPassword => 'پاس ورڈ بھول گئے؟';

  @override
  String get signInIntroEmail =>
      'اپنے ای میل ایڈریس سے سائن ان کریں، ہم آپ کو تصدیقی کوڈ بھیجیں گے۔';

  @override
  String get signInIntroPassword =>
      'اپنے اکاؤنٹ کے ای میل ایڈریس اور پاس ورڈ سے سائن ان کریں۔';

  @override
  String get signInNewHereEmail =>
      'یہاں نئے ہیں؟ تصدیق کے بعد ہم آپ کا نام پوچھیں گے اور اس ای میل ایڈریس سے اکاؤنٹ بنا دیں گے۔';

  @override
  String signInPasswordAccountsOnly(String site) {
    return '$site پر اپنے اکاؤنٹ کا ای میل ایڈریس اور پاس ورڈ استعمال کریں۔';
  }

  @override
  String get changeEmail => 'ای میل تبدیل کریں';

  @override
  String get noAccountForEmail => 'اس ای میل ایڈریس سے کوئی اکاؤنٹ نہیں۔';

  @override
  String get invalidEmail => 'درست ای میل ایڈریس لکھیں۔';

  @override
  String resendCodeIn(String time) {
    return 'آپ $time بعد نیا کوڈ منگوا سکتے ہیں';
  }

  @override
  String get sending => 'بھیجا جا رہا ہے…';

  @override
  String get sendNewCode => 'نیا کوڈ بھیجیں';

  @override
  String get verifyAndSignIn => 'تصدیق کریں اور سائن ان کریں';

  @override
  String codeFieldLabel(int length) {
    return 'تصدیقی کوڈ، $length ہندسے';
  }

  @override
  String get createYourAccount => 'اپنا اکاؤنٹ بنائیں';

  @override
  String signupIntro(String site) {
    return 'آپ کے نمبر کی تصدیق ہو گئی۔ $site میں شمولیت مکمل کرنے کے لیے اپنا نام بتائیں۔';
  }

  @override
  String get createAccount => 'اکاؤنٹ بنائیں';

  @override
  String get loadingHome => 'ہوم لوڈ ہو رہا ہے';

  @override
  String get goodMorning => 'صبح بخیر';

  @override
  String get goodAfternoon => 'دوپہر بخیر';

  @override
  String get goodEvening => 'شام بخیر';

  @override
  String get continueLearning => 'سیکھنا جاری رکھیں';

  @override
  String get categories => 'کیٹیگریز';

  @override
  String get featuredCourses => 'نمایاں کورسز';

  @override
  String get latestCourses => 'تازہ ترین کورسز';

  @override
  String notificationsUnread(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'اطلاعات، $count ان پڑھی',
      one: 'اطلاعات، $count ان پڑھی',
    );
    return '$_temp0';
  }

  @override
  String get announcement => 'اعلان';

  @override
  String get searchForCourse => 'کورس تلاش کریں';

  @override
  String get welcomeBack => 'خوش آمدید،';

  @override
  String get whatToLearn => 'آپ کیا سیکھنا چاہیں گے؟';

  @override
  String get forYou => 'آپ کے لیے';

  @override
  String get newCourses => 'نیا';

  @override
  String get learn => 'سیکھیں';

  @override
  String get searchCourses => 'کورسز تلاش کریں';

  @override
  String get newCoursesShowHere => 'نئے کورسز یہاں نظر آئیں گے۔';

  @override
  String get noCoursesYet => 'ابھی کوئی کورس نہیں';

  @override
  String courseCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count کورسز',
      one: '$count کورس',
    );
    return '$_temp0';
  }

  @override
  String lessonCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count اسباق',
      one: '$count سبق',
    );
    return '$_temp0';
  }

  @override
  String questionCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count سوالات',
      one: '$count سوال',
    );
    return '$_temp0';
  }

  @override
  String answerCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count جوابات',
      one: '$count جواب',
    );
    return '$_temp0';
  }

  @override
  String ratingCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count ریٹنگز',
      one: '$count ریٹنگ',
    );
    return '$_temp0';
  }

  @override
  String reviewCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count ریویوز',
      one: '$count ریویو',
    );
    return '$_temp0';
  }

  @override
  String starCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count ستارے',
      one: '$count ستارہ',
    );
    return '$_temp0';
  }

  @override
  String get enrolled => 'اندراج ہو چکا';

  @override
  String ratedOutOf5(String rating) {
    return 'ریٹنگ 5 میں سے $rating';
  }

  @override
  String continueCourseLabel(String title, int percent) {
    return '$title جاری رکھیں، $percent% مکمل';
  }

  @override
  String continueCourseNextLabel(String title, int percent, String next) {
    return '$title جاری رکھیں، $percent% مکمل، اگلا: $next';
  }

  @override
  String lessonsDone(int done, int total) {
    return '$total میں سے $done اسباق';
  }

  @override
  String get continueAction => 'جاری رکھیں';

  @override
  String get sortPopular => 'مقبول';

  @override
  String get sortAtoZ => 'A سے Z';

  @override
  String get allCourses => 'تمام کورسز';

  @override
  String get searchCoursesHint => 'کورس یا انسٹرکٹر کا نام';

  @override
  String get filtersAndSorting => 'فلٹرز اور ترتیب';

  @override
  String get paid => 'ادا شدہ';

  @override
  String removeFilter(String name) {
    return '$name  ×';
  }

  @override
  String get noCoursesFound => 'کوئی کورس نہیں ملا';

  @override
  String get noCoursesFoundFiltered =>
      'کوئی اور تلاش آزمائیں یا فلٹرز صاف کریں۔';

  @override
  String get noCoursesPublished => 'شائع ہونے پر کورسز یہاں نظر آئیں گے۔';

  @override
  String get clearFilters => 'فلٹرز صاف کریں';

  @override
  String get loadMoreFailed => 'مزید لوڈ نہیں ہو سکا۔ دوبارہ کوشش کریں';

  @override
  String get loadingMoreCourses => 'مزید کورسز لوڈ ہو رہے ہیں';

  @override
  String get sortByTitle => 'ترتیب دیں';

  @override
  String get category => 'کیٹیگری';

  @override
  String get categoriesFailed => 'کیٹیگریز لوڈ نہیں ہو سکیں۔';

  @override
  String get showCourses => 'کورسز دکھائیں';

  @override
  String get enrollToOpen => 'یہ آئٹم کھولنے کے لیے کورس میں اندراج کریں۔';

  @override
  String get assignmentsOnWebsite =>
      'اسائنمنٹس اور لائیو کلاسز فی الحال ویب سائٹ پر ہیں۔';

  @override
  String get enrolledMessage => 'آپ کا اندراج ہو گیا۔ پڑھائی مبارک!';

  @override
  String get checkout => 'چیک آؤٹ';

  @override
  String get checkoutFailed => 'چیک آؤٹ نہیں کھل سکا۔';

  @override
  String get loadingCourse => 'کورس لوڈ ہو رہا ہے';

  @override
  String get overview => 'جائزہ';

  @override
  String get curriculum => 'نصاب';

  @override
  String get reviews => 'ریویوز';

  @override
  String get questionsAndAnswers => 'سوال و جواب';

  @override
  String get removeFromWishlist => 'وش لسٹ سے ہٹائیں';

  @override
  String get addToWishlist => 'وش لسٹ میں شامل کریں';

  @override
  String get certificate => 'سرٹیفکیٹ';

  @override
  String get instructor => 'انسٹرکٹر';

  @override
  String get noDescription => 'ابھی کوئی تفصیل نہیں۔';

  @override
  String get aboutInstructor => 'انسٹرکٹر کے بارے میں';

  @override
  String get courseLearn => 'آپ کیا سیکھیں گے';

  @override
  String get courseRequirements => 'ضروری شرائط';

  @override
  String get courseAudience => 'یہ کورس کن کے لیے ہے';

  @override
  String get courseIncludes => 'اس کورس میں شامل ہے';

  @override
  String studentCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count طلبہ',
      one: '$count طالب علم',
    );
    return '$_temp0';
  }

  @override
  String get curriculumEmpty => 'نصاب یہاں نظر آئے گا۔';

  @override
  String get loadingCurriculum => 'نصاب لوڈ ہو رہا ہے';

  @override
  String get freePreviewLower => 'مفت پیش منظر';

  @override
  String get lockedLower => 'مقفل';

  @override
  String get completedLower => 'مکمل';

  @override
  String get freePreview => 'مفت پیش منظر';

  @override
  String get enrollForFree => 'مفت اندراج کریں';

  @override
  String get enrollNow => 'ابھی اندراج کریں';

  @override
  String get coursePrice => 'کورس کی قیمت';

  @override
  String get askQuestion => 'سوال پوچھیں';

  @override
  String get askQuestionHint => 'اس کورس کے بارے میں آپ کیا پوچھنا چاہیں گے؟';

  @override
  String get sendQuestion => 'سوال بھیجیں';

  @override
  String get loadingQuestions => 'سوالات لوڈ ہو رہے ہیں';

  @override
  String get noQuestionsTitle => 'ابھی کوئی سوال نہیں';

  @override
  String get noQuestionsMessage =>
      'اس کورس کے بارے میں انسٹرکٹر سے کچھ بھی پوچھیں۔';

  @override
  String get loadingEllipsis => 'لوڈ ہو رہا ہے…';

  @override
  String get showMoreQuestions => 'مزید سوالات دکھائیں';

  @override
  String get noAnswersYet => 'ابھی کوئی جواب نہیں';

  @override
  String get writeReply => 'جواب لکھیں';

  @override
  String get sendReply => 'جواب بھیجیں';

  @override
  String get answerNotification =>
      'انسٹرکٹر کے جواب دینے پر آپ کو اطلاع ملے گی۔';

  @override
  String get loadingQuestion => 'سوال لوڈ ہو رہا ہے';

  @override
  String get writeReview => 'ریویو لکھیں';

  @override
  String get editReview => 'اپنا ریویو تبدیل کریں';

  @override
  String get reviewHint => 'کیا پسند آیا؟ کیا بہتر ہو سکتا ہے؟ (اختیاری)';

  @override
  String get postReview => 'ریویو پوسٹ کریں';

  @override
  String get chooseRating => '1 سے 5 ستاروں تک ریٹنگ منتخب کریں۔';

  @override
  String get reviewPending =>
      'شکریہ! اکیڈمی کی منظوری کے بعد آپ کا ریویو نظر آئے گا۔';

  @override
  String get reviewThanks => 'آپ کے ریویو کا شکریہ!';

  @override
  String get loadingReviews => 'ریویوز لوڈ ہو رہے ہیں';

  @override
  String get noReviewsBeFirst =>
      'ابھی کوئی ریویو نہیں۔ سب سے پہلے اپنی رائے دیں۔';

  @override
  String get noReviews => 'ابھی کوئی ریویو نہیں۔';

  @override
  String get showMoreReviews => 'مزید ریویوز دکھائیں';

  @override
  String starsCount(int stars, int count) {
    return '$stars ستارے: $count';
  }

  @override
  String get reviewAwaitingApproval => 'اکیڈمی کی منظوری کا انتظار ہے۔';

  @override
  String personYou(String name) {
    return '$name (آپ)';
  }

  @override
  String ratingOutOf5(String rating) {
    return '5 میں سے $rating';
  }

  @override
  String get inProgress => 'جاری';

  @override
  String get completed => 'مکمل';

  @override
  String get noCoursesInProgress => 'کوئی جاری کورس نہیں';

  @override
  String get noCompletedCourses => 'ابھی کوئی مکمل کورس نہیں';

  @override
  String get noCoursesInProgressMessage =>
      'جن کورسز میں آپ اندراج کریں گے وہ یہاں نظر آئیں گے۔';

  @override
  String get noCompletedCoursesMessage => 'کورس مکمل ہونے پر یہاں نظر آئے گا۔';

  @override
  String get browseCourses => 'کورسز دیکھیں';

  @override
  String courseProgressLabel(String title, int percent) {
    return '$title، $percent% مکمل';
  }

  @override
  String courseProgressNextLabel(String title, int percent, String next) {
    return '$title، $percent% مکمل، اگلا: $next';
  }

  @override
  String nextItem(String title) {
    return 'اگلا: $title';
  }

  @override
  String get wishlistEmptyTitle => 'آپ کی وش لسٹ خالی ہے';

  @override
  String get wishlistEmptyMessage =>
      'کسی پروڈکٹ کو یہاں رکھنے کے لیے دل پر ٹیپ کریں۔';

  @override
  String get courseComplete => 'کورس مکمل۔ شاباش!';

  @override
  String lessonComplete(int percent) {
    return 'سبق مکمل · کورس کا $percent% ہو گیا';
  }

  @override
  String get keepWatching => 'دیکھتے رہیں';

  @override
  String get watchMore =>
      'اس سبق کو مکمل نشان زد کرنے سے پہلے ویڈیو کا مزید حصہ دیکھیں۔';

  @override
  String watchAtLeast(int percent) {
    return 'اس سبق کو مکمل نشان زد کرنے سے پہلے ویڈیو کا کم از کم $percent% دیکھیں۔';
  }

  @override
  String get ok => 'ٹھیک ہے';

  @override
  String get loadingLesson => 'سبق لوڈ ہو رہا ہے';

  @override
  String get lessonLocked => 'یہ سبق مقفل ہے';

  @override
  String get lessonLockedEnroll => 'یہ سبق کھولنے کے لیے کورس میں اندراج کریں۔';

  @override
  String get lessonLockedSignIn => 'یہ سبق کھولنے کے لیے سائن ان کریں۔';

  @override
  String lessonPosition(int index, int total) {
    return 'سبق $index از $total';
  }

  @override
  String get lesson => 'سبق';

  @override
  String get lessons => 'اسباق';

  @override
  String get notes => 'نوٹس';

  @override
  String get attachments => 'منسلکات';

  @override
  String get noAttachments => 'اس سبق میں کوئی منسلکہ فائل نہیں۔';

  @override
  String get previousLesson => 'پچھلا سبق';

  @override
  String get signInToTrack => 'پیش رفت دیکھنے کے لیے سائن ان کریں';

  @override
  String get markComplete => 'مکمل نشان زد کریں';

  @override
  String get nextLesson => 'اگلا سبق';

  @override
  String get playingNow => 'اب چل رہا ہے';

  @override
  String sizeBytes(int size) {
    return '$size B';
  }

  @override
  String sizeKilobytes(String size) {
    return '$size KB';
  }

  @override
  String sizeMegabytes(String size) {
    return '$size MB';
  }

  @override
  String get videoFailed => 'ویڈیو نہیں چل سکی۔';

  @override
  String get loadingVideo => 'ویڈیو لوڈ ہو رہی ہے';

  @override
  String get screenRecording =>
      'اسکرین ریکارڈنگ آن ہے۔ دیکھنا جاری رکھنے کے لیے ریکارڈنگ بند کریں۔';

  @override
  String get videoUnavailable => 'یہ ویڈیو دستیاب نہیں۔';

  @override
  String get pause => 'روکیں';

  @override
  String get play => 'چلائیں';

  @override
  String get playAgain => 'دوبارہ چلائیں';

  @override
  String positionOf(String position, String duration) {
    return '$duration میں سے $position';
  }

  @override
  String playbackSpeedIs(String speed) {
    return 'پلے بیک رفتار $speed';
  }

  @override
  String get exitFullScreen => 'فل اسکرین سے باہر نکلیں';

  @override
  String get fullScreen => 'فل اسکرین';

  @override
  String get back10Seconds => '10 سیکنڈ پیچھے';

  @override
  String get forward10Seconds => '10 سیکنڈ آگے';

  @override
  String get captionsTurnOn => 'کیپشنز آن کریں';

  @override
  String get captionsTurnOff => 'کیپشنز بند کریں';

  @override
  String get videoQuality => 'ویڈیو کوالٹی';

  @override
  String get loadingEmbed => 'شامل شدہ مواد لوڈ ہو رہا ہے';

  @override
  String embedFrom(String host) {
    return '$host کا شامل شدہ مواد';
  }

  @override
  String get openFullScreen => 'فل اسکرین میں کھولیں';

  @override
  String get interactive => 'انٹرایکٹو';

  @override
  String get embeddedContent => 'شامل شدہ مواد';

  @override
  String get opensFullScreen => 'یہ مواد فل اسکرین میں کھلتا ہے۔';

  @override
  String get open => 'کھولیں';

  @override
  String get rotateScreen => 'اسکرین گھمائیں';

  @override
  String get code => 'کوڈ';

  @override
  String codeIn(String language) {
    return '$language میں کوڈ';
  }

  @override
  String get copyCode => 'کوڈ کاپی کریں';

  @override
  String get codeCopied => 'کوڈ کاپی ہو گیا';

  @override
  String get copy => 'کاپی کریں';

  @override
  String get answerTrue => 'درست';

  @override
  String get answerFalse => 'غلط';

  @override
  String get submitQuizTitle => 'کوئز جمع کرائیں؟';

  @override
  String unansweredQuestions(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count سوالات کا ابھی جواب نہیں دیا گیا۔',
      one: '$count سوال کا ابھی جواب نہیں دیا گیا۔',
    );
    return '$_temp0';
  }

  @override
  String get submit => 'جمع کرائیں';

  @override
  String get timeUp => 'وقت ختم۔ آپ کے جوابات جمع ہو گئے۔';

  @override
  String get leaveQuizTitle => 'کوئز چھوڑیں؟';

  @override
  String get leaveQuizMessage => 'آپ کے جوابات جمع نہیں ہوں گے۔';

  @override
  String get leave => 'چھوڑیں';

  @override
  String get closeQuiz => 'کوئز بند کریں';

  @override
  String get loadingQuiz => 'کوئز لوڈ ہو رہا ہے';

  @override
  String timeLeft(String time) {
    return 'باقی وقت $time';
  }

  @override
  String get quizNoQuestions => 'اس کوئز میں ابھی کوئی سوال نہیں';

  @override
  String questionPosition(int index, int total) {
    return 'سوال $index از $total';
  }

  @override
  String get previous => 'پچھلا';

  @override
  String get submitQuiz => 'کوئز جمع کرائیں';

  @override
  String get nextQuestion => 'اگلا سوال';

  @override
  String timeLimit(String duration) {
    return 'وقت کی حد $duration';
  }

  @override
  String passMark(int percent) {
    return 'کامیابی کے نمبر $percent%';
  }

  @override
  String get unlimitedAttempts => 'لامحدود کوششیں';

  @override
  String attemptsUsed(int used, int allowed) {
    return '$allowed میں سے $used کوششیں استعمال ہوئیں';
  }

  @override
  String get lastResult => 'آخری نتیجہ';

  @override
  String get startQuiz => 'کوئز شروع کریں';

  @override
  String get startNewAttempt => 'نئی کوشش شروع کریں';

  @override
  String get noAttemptsLeft => 'اس کوئز کی آپ کی تمام کوششیں ختم ہو چکی ہیں۔';

  @override
  String get youPassed => 'آپ کامیاب ہو گئے';

  @override
  String get notPassedThisTime => 'اس بار کامیابی نہیں ملی';

  @override
  String get submittedForReview => 'جانچ کے لیے جمع ہو گیا';

  @override
  String yourScore(String score) {
    return 'آپ کا اسکور: $score%';
  }

  @override
  String passMarkColon(int percent) {
    return 'کامیابی کے نمبر: $percent%';
  }

  @override
  String get instructorWillReview => 'انسٹرکٹر آپ کے جوابات جانچیں گے۔';

  @override
  String get backToCourse => 'کورس پر واپس جائیں';

  @override
  String get questionNotSupported => 'یہ سوال ایپ میں نہیں دکھایا جا سکتا۔';

  @override
  String get answerBelow =>
      'نیچے جواب دیں۔ آگے بڑھنے پر آپ کا جواب محفوظ ہو جاتا ہے۔';

  @override
  String get chooseAll => 'تمام درست جوابات منتخب کریں';

  @override
  String get chooseOne => 'ایک جواب منتخب کریں';

  @override
  String get quiz => 'کوئز';

  @override
  String get noDeliveryDays => 'اس وقت ڈیلیوری کا کوئی دن دستیاب نہیں۔';

  @override
  String get deliveryDate => 'ڈیلیوری کی تاریخ';

  @override
  String get deliveryDateOptional => 'ڈیلیوری کی تاریخ (اختیاری)';

  @override
  String get emptyCartTitle => 'کارٹ خالی کریں؟';

  @override
  String get emptyCartMessage => 'آپ کے کارٹ کی ہر چیز ہٹا دی جائے گی۔';

  @override
  String get emptyCart => 'کارٹ خالی کریں';

  @override
  String get orderPlaced => 'شکریہ! آپ کا آرڈر دے دیا گیا ہے۔';

  @override
  String get shopClosedTitle => 'دکان اس وقت بند ہے';

  @override
  String get tryLater => 'بعد میں دوبارہ کوشش کریں۔';

  @override
  String get cartEmptyTitle => 'آپ کا کارٹ خالی ہے';

  @override
  String get cartEmptyMessage => 'شامل کی گئی پروڈکٹس یہاں نظر آتی ہیں۔';

  @override
  String get startShopping => 'خریداری شروع کریں';

  @override
  String get choose => 'منتخب کریں';

  @override
  String get giftMessage => 'تحفے کا پیغام (اختیاری)';

  @override
  String get giftMessageHint => 'ہم اسے آپ کے آرڈر میں شامل کر دیں گے۔';

  @override
  String get subtotal => 'ذیلی کل';

  @override
  String get deliveryAndTaxes => 'ڈیلیوری اور ٹیکس چیک آؤٹ پر شامل ہوں گے۔';

  @override
  String get fixCartItems =>
      'جاری رکھنے کے لیے اوپر نشان زد آئٹمز تبدیل کریں یا ہٹائیں۔';

  @override
  String get chooseDeliveryDate =>
      'جاری رکھنے کے لیے ڈیلیوری کی تاریخ منتخب کریں۔';

  @override
  String removeItem(String name) {
    return '$name ہٹائیں';
  }

  @override
  String get customerReviewsShowHere => 'گاہکوں کے ریویوز یہاں نظر آتے ہیں۔';

  @override
  String get loadingProduct => 'پروڈکٹ لوڈ ہو رہی ہے';

  @override
  String get addedToCart => 'کارٹ میں شامل ہو گیا';

  @override
  String get cartFull => 'آپ کا کارٹ بھر گیا ہے۔';

  @override
  String get viewCart => 'کارٹ دیکھیں';

  @override
  String cartWithItems(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'کارٹ، $count آئٹمز',
      one: 'کارٹ، $count آئٹم',
    );
    return '$_temp0';
  }

  @override
  String get youMayAlsoLike => 'آپ کو یہ بھی پسند آ سکتا ہے';

  @override
  String get addToCart => 'کارٹ میں ڈالیں';

  @override
  String chooseOptions(String options) {
    return '$options منتخب کریں';
  }

  @override
  String get notAvailableInOptions => 'ان آپشنز میں دستیاب نہیں';

  @override
  String get outOfStock => 'اسٹاک ختم';

  @override
  String get notSoldInApp => 'یہ آئٹم ایپ میں فروخت نہیں ہوتا۔';

  @override
  String get orderingNotOpen => 'ایپ میں آرڈر لینا ابھی شروع نہیں ہوا۔';

  @override
  String get optionsLower => 'آپشنز';

  @override
  String get listAnd => ' اور ';

  @override
  String get productPhoto => 'پروڈکٹ کی تصویر';

  @override
  String productPhotoOf(int index, int total) {
    return 'پروڈکٹ کی تصویر $index از $total';
  }

  @override
  String get quantity => 'تعداد';

  @override
  String get sortBestSelling => 'سب سے زیادہ بکنے والے';

  @override
  String get sortTopRated => 'اعلیٰ ریٹنگ';

  @override
  String get sortName => 'نام';

  @override
  String get searchProducts => 'پروڈکٹس تلاش کریں';

  @override
  String get onSale => 'سیل پر';

  @override
  String get loadingProducts => 'پروڈکٹس لوڈ ہو رہی ہیں';

  @override
  String get noProductsTitle => 'کوئی پروڈکٹ نہیں ملی';

  @override
  String get noProductsMessage => 'کوئی اور تلاش یا کیٹیگری آزمائیں۔';

  @override
  String get loadingMoreProducts => 'مزید پروڈکٹس لوڈ ہو رہی ہیں';

  @override
  String get loadingShop => 'دکان لوڈ ہو رہی ہے';

  @override
  String get shopGettingReady => 'دکان تیار ہو رہی ہے';

  @override
  String get newProductsSoon => 'نئی پروڈکٹس جلد یہاں نظر آئیں گی۔';

  @override
  String get newArrivals => 'نئی آمد';

  @override
  String get bestSellers => 'بیسٹ سیلرز';

  @override
  String get offer => 'آفر';

  @override
  String wasPrice(String price) {
    return 'پہلے $price';
  }

  @override
  String get inStock => 'اسٹاک میں موجود';

  @override
  String get onBackorder => 'پیشگی آرڈر پر دستیاب';

  @override
  String get onSaleLower => 'سیل پر';

  @override
  String get outOfStockLower => 'اسٹاک ختم';

  @override
  String get sale => 'سیل';

  @override
  String get fewer => 'کم';

  @override
  String quantityIs(int quantity) {
    return 'تعداد $quantity';
  }

  @override
  String get more => 'مزید';

  @override
  String get loadingAppointments => 'اپائنٹمنٹس لوڈ ہو رہی ہیں';

  @override
  String get noUpcomingAppointments => 'کوئی آنے والی اپائنٹمنٹ نہیں';

  @override
  String get noUpcomingAppointmentsMessage =>
      'وقت بک کریں اور وہ یہاں نظر آئے گا۔';

  @override
  String get bookAppointment => 'اپائنٹمنٹ بک کریں';

  @override
  String get noPastAppointments => 'کوئی پچھلی اپائنٹمنٹ نہیں';

  @override
  String get upcoming => 'آنے والی';

  @override
  String get past => 'پچھلی';

  @override
  String get cancelAppointmentTitle => 'یہ اپائنٹمنٹ منسوخ کریں؟';

  @override
  String get cancelAppointment => 'اپائنٹمنٹ منسوخ کریں';

  @override
  String get appointmentCancelled => 'آپ کی اپائنٹمنٹ منسوخ ہو گئی ہے۔';

  @override
  String get appointment => 'اپائنٹمنٹ';

  @override
  String get loadingAppointment => 'اپائنٹمنٹ لوڈ ہو رہی ہے';

  @override
  String get cancelling => 'منسوخ ہو رہی ہے';

  @override
  String withStaff(String name) {
    return '$name کے ساتھ';
  }

  @override
  String withStaffLower(String name) {
    return '$name کے ساتھ';
  }

  @override
  String get contactToChange =>
      'اسے تبدیل یا منسوخ کرنے کے لیے ہم سے رابطہ کریں۔';

  @override
  String get tooLateToCancel =>
      'ایپ میں منسوخ کرنے کا وقت گزر چکا ہے۔ تبدیلی کے لیے ہم سے رابطہ کریں۔';

  @override
  String cancelUpTo(String duration) {
    return 'شروع ہونے سے $duration پہلے تک منسوخ کیا جا سکتا ہے۔';
  }

  @override
  String get gettingReady => 'تیاری جاری ہے';

  @override
  String get servicesSoon =>
      'جن سروسز کو آپ بک کر سکتے ہیں وہ جلد یہاں نظر آئیں گی۔';

  @override
  String get nextAppointment => 'آپ کی اگلی اپائنٹمنٹ';

  @override
  String get services => 'سروسز';

  @override
  String get ourTeam => 'ہماری ٹیم';

  @override
  String get loadingService => 'سروس لوڈ ہو رہی ہے';

  @override
  String get appointmentBooked => 'آپ کی اپائنٹمنٹ بک ہو گئی ہے۔';

  @override
  String get slotTaken =>
      'یہ وقت ابھی کسی اور نے لے لیا۔ کوئی دوسرا وقت منتخب کریں۔';

  @override
  String get withTitle => 'کس کے ساتھ';

  @override
  String get chooseTime => 'وقت منتخب کریں';

  @override
  String get findingTimes => 'خالی اوقات تلاش ہو رہے ہیں';

  @override
  String bookSlot(String time) {
    return '$time بک کریں';
  }

  @override
  String dayAtTime(String day, String time) {
    return '$day کو $time';
  }

  @override
  String get noTimesThisWeek => 'اس ہفتے کوئی وقت خالی نہیں';

  @override
  String get tryAnotherWeek =>
      'کوئی اور ہفتہ، یا کسی بھی دستیاب شخص کو آزمائیں۔';

  @override
  String get nextWeek => 'اگلا ہفتہ';

  @override
  String get previousWeek => 'پچھلا ہفتہ';

  @override
  String get noTimesThisDay => 'اس دن کوئی وقت خالی نہیں۔';

  @override
  String timesIn(String zone) {
    return 'اوقات $zone کے مطابق ہیں۔';
  }

  @override
  String get anyone => 'کوئی بھی';

  @override
  String freeTimeCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count خالی اوقات',
      one: '$count خالی وقت',
    );
    return '$_temp0';
  }

  @override
  String get noFreeTimes => 'کوئی خالی وقت نہیں';

  @override
  String get confirmYourBooking => 'اپنی بکنگ کی تصدیق کریں';

  @override
  String get anyoneAvailable => 'کوئی بھی دستیاب';

  @override
  String get noteForBusiness => 'کاروبار کے لیے نوٹ (اختیاری)';

  @override
  String get confirmBooking => 'بکنگ کی تصدیق کریں';

  @override
  String get loadingServices => 'سروسز لوڈ ہو رہی ہیں';

  @override
  String get noServicesYet => 'ابھی کوئی سروس نہیں';

  @override
  String get noMatches => 'کوئی مماثلت نہیں';

  @override
  String get servicesShowHere =>
      'جن سروسز کو آپ بک کر سکتے ہیں وہ یہاں نظر آئیں گی۔';

  @override
  String get tryAnotherWord => 'کوئی اور لفظ آزمائیں۔';

  @override
  String get searchServices => 'سروسز تلاش کریں';

  @override
  String get previewTitle => 'ایپ کا پیش منظر';

  @override
  String get previewInstalledAppOnly => 'انسٹال شدہ ایپ میں دستیاب';

  @override
  String get previewWebPageNote =>
      'ویب کے صفحات، جیسے شامل ویڈیوز اور ادائیگی کے صفحات، انسٹال شدہ ایپ میں کھلتے ہیں۔';

  @override
  String get previewOpenInNewTab => 'نئے ٹیب میں کھولیں';

  @override
  String get previewCheckoutNote =>
      'چیک آؤٹ اور ادائیگیاں انسٹال شدہ ایپ میں کام کرتی ہیں۔ پیش منظر میں کبھی ادائیگی نہیں لی جاتی۔';

  @override
  String get previewSignInNote =>
      'یہ پیش منظر ہے۔ اپنی ایپ کے اسٹور ریویو نمبر اور اس کے کوڈ سے سائن ان کریں۔ پیش منظر کبھی سائن ان کوڈ نہیں بھیجتا۔';

  @override
  String get previewSignInUnavailable =>
      'سائن ان انسٹال شدہ ایپ میں کام کرتا ہے۔ آپ کی ایپ کا سرور ابھی پیش منظر سے لوگوں کو سائن ان نہیں کرا سکتا۔';

  @override
  String get previewNoLink => 'پیش منظر اپنے Yallapp ڈیش بورڈ سے کھولیں۔';

  @override
  String get previewExpired =>
      'پیش منظر کے اس لنک کی میعاد ختم ہو گئی ہے۔ اپنے Yallapp ڈیش بورڈ سے پیش منظر دوبارہ کھولیں۔';

  @override
  String get previewInvalid =>
      'پیش منظر کا یہ لنک درست نہیں۔ اپنے Yallapp ڈیش بورڈ سے پیش منظر کھولیں۔';

  @override
  String get previewUnreachable =>
      'پیش منظر لوڈ نہیں ہو سکا۔ اپنا کنکشن چیک کریں اور دوبارہ کوشش کریں۔';

  @override
  String get previewNoContent =>
      'سیٹ اپ کے ویب سائٹ مرحلے میں منتخب کریں کہ آپ کی ایپ کا مواد کہاں سے آئے، پھر پیش منظر دوبارہ لوڈ کریں۔';

  @override
  String get previewNoPlugin =>
      'اپنی WordPress سائٹ پر Yallapp پلگ ان انسٹال کریں اور اس میں اپنی لائسنس کلید فعال کریں (WordPress مینو میں Yallapp)، پھر پیش منظر دوبارہ لوڈ کریں۔';

  @override
  String get previewBeingSetUp =>
      'ہماری ٹیم آپ کی WordPress سائٹ تیار کر رہی ہے۔ تیار ہونے پر پیش منظر آپ کی ایپ کا مواد دکھائے گا۔';

  @override
  String previewApiBlocked(String origin) {
    return 'پیش منظر آپ کی ایپ کے مواد تک نہیں پہنچ سکا۔ اگر آپ کی سائٹ یا API دوسرے ایڈریسز کی درخواستیں روکتی ہے تو $origin کو اجازت دیں۔ Yallapp کی دستاویزات میں \"Connect your own API\" گائیڈ طریقہ بتاتی ہے۔';
  }

  @override
  String get wordingBusiness => 'کاروبار';

  @override
  String get wordingCustomer => 'گاہک';

  @override
  String get wordingClinic => 'کلینک';

  @override
  String get wordingPatient => 'مریض';

  @override
  String get clinicDoctor => 'ڈاکٹر';

  @override
  String get clinicOurDoctors => 'ہمارے ڈاکٹرز';

  @override
  String get clinicVisits => 'وزٹس';

  @override
  String get clinicVisit => 'وزٹ';

  @override
  String get clinicBookVisit => 'وزٹ بک کریں';

  @override
  String get clinicNextVisit => 'آپ کا اگلا وزٹ';

  @override
  String get clinicNoUpcomingVisits => 'کوئی آنے والا وزٹ نہیں';

  @override
  String get clinicNoUpcomingVisitsMessage =>
      'وزٹ بک کریں اور وہ یہاں نظر آئے گا۔';

  @override
  String get clinicNoPastVisits => 'کوئی پچھلا وزٹ نہیں';

  @override
  String get clinicLoadingVisits => 'وزٹس لوڈ ہو رہے ہیں';

  @override
  String get clinicLoadingVisit => 'وزٹ لوڈ ہو رہا ہے';

  @override
  String get clinicCancelVisit => 'وزٹ منسوخ کریں';

  @override
  String get clinicCancelVisitTitle => 'یہ وزٹ منسوخ کریں؟';

  @override
  String get clinicVisitCancelled => 'آپ کا وزٹ منسوخ ہو گیا ہے۔';

  @override
  String get clinicVisitBooked => 'آپ کا وزٹ بک ہو گیا ہے۔';

  @override
  String get clinicAnyDoctor => 'کوئی بھی ڈاکٹر';

  @override
  String get clinicAnyDoctorAvailable => 'کوئی بھی دستیاب ڈاکٹر';

  @override
  String get clinicNoteForClinic => 'کلینک کے لیے نوٹ (اختیاری)';

  @override
  String get clinicConfirmVisit => 'اپنے وزٹ کی تصدیق کریں';

  @override
  String get intakeTitle => 'چند سوالات';

  @override
  String intakeIntro(String business) {
    return 'بکنگ سے پہلے ان کے جواب دیں۔ آپ کے جوابات صرف آپ اور $business دیکھ سکتے ہیں۔';
  }

  @override
  String get intakeOptional => 'اختیاری';

  @override
  String get intakeRequired => 'اس کا جواب دیں۔';

  @override
  String get intakeChooseOne => 'ایک آپشن منتخب کریں۔';

  @override
  String intakeTooLong(int max) {
    return 'زیادہ سے زیادہ $max حروف استعمال کریں۔';
  }

  @override
  String get intakeChooseDate => 'تاریخ منتخب کریں';

  @override
  String get yourAnswers => 'آپ کے جوابات';

  @override
  String answersPrivate(String business) {
    return 'یہ جوابات صرف آپ اور $business دیکھ سکتے ہیں۔';
  }

  @override
  String get staffSpecialties => 'تخصصات';

  @override
  String get staffLanguages => 'زبانیں';

  @override
  String staffAbout(String name) {
    return '$name کے بارے میں';
  }

  @override
  String get staffViewProfile => 'پروفائل دیکھیں';

  @override
  String get tabLatest => 'تازہ ترین';

  @override
  String get tabSaved => 'محفوظ شدہ';

  @override
  String get newsTopStories => 'اہم خبریں';

  @override
  String get newsLatest => 'تازہ ترین';

  @override
  String get newsAll => 'سب';

  @override
  String get newsSearchHint => 'مضامین تلاش کریں';

  @override
  String get loadingArticles => 'مضامین لوڈ ہو رہے ہیں';

  @override
  String get noArticlesTitle => 'ابھی کوئی مضمون نہیں';

  @override
  String get noArticlesMessage => 'نئے مضامین یہاں نظر آئیں گے۔';

  @override
  String get noArticlesFoundTitle => 'کوئی مضمون نہیں ملا';

  @override
  String get noArticlesFoundMessage => 'دوسرے الفاظ یا کوئی اور سیکشن آزمائیں۔';

  @override
  String get noSavedTitle => 'کوئی محفوظ مضمون نہیں';

  @override
  String get noSavedMessage =>
      'کسی مضمون کو یہاں رکھنے اور بعد میں کنکشن کے بغیر بھی پڑھنے کے لیے بک مارک پر ٹیپ کریں۔';

  @override
  String get browseArticles => 'مضامین دیکھیں';

  @override
  String get articleSave => 'مضمون محفوظ کریں';

  @override
  String get articleUnsave => 'محفوظ شدہ سے ہٹائیں';

  @override
  String get articleSavedMessage => 'محفوظ ہو گیا۔ \"محفوظ شدہ\" میں دیکھیں۔';

  @override
  String get articleShare => 'شیئر کریں';

  @override
  String articleBy(String author) {
    return 'تحریر: $author';
  }

  @override
  String get articleOpenOnSite => 'ویب سائٹ پر پڑھیں';

  @override
  String get linkBlocked => 'یہ لنک ایپ سے باہر کھلتا ہے، اس لیے بلاک ہے۔';

  @override
  String get notifyBreakingNews => 'بریکنگ نیوز';

  @override
  String get wordingRestaurant => 'ریستوران';

  @override
  String get menuTitle => 'مینو';

  @override
  String get menuSearch => 'مینو میں تلاش کریں';

  @override
  String get menuBrowse => 'مینو دیکھیں';

  @override
  String get menuEmptyTitle => 'ابھی کوئی ڈش نہیں';

  @override
  String get menuEmptyMessage => 'مینو جلد یہاں ہو گا۔';

  @override
  String get menuLoading => 'مینو لوڈ ہو رہا ہے';

  @override
  String get menuMore => 'مزید';

  @override
  String get optionsRequired => 'ضروری';

  @override
  String get optionsOptional => 'اختیاری';

  @override
  String get optionsChooseOne => '1 منتخب کریں';

  @override
  String optionsChooseUpTo(int count) {
    return 'زیادہ سے زیادہ $count منتخب کریں';
  }

  @override
  String optionsChooseAtLeast(int count) {
    return 'کم از کم $count منتخب کریں';
  }

  @override
  String optionsAddToCart(String price) {
    return 'کارٹ میں ڈالیں · $price';
  }

  @override
  String optionsMissing(String group) {
    return 'منتخب کریں: $group';
  }

  @override
  String get optionsPriceNote => 'حتمی قیمت کارٹ میں طے ہوتی ہے۔';

  @override
  String get fulfilmentHow => 'پک اپ یا ڈیلیوری';

  @override
  String get fulfilmentPickup => 'پک اپ';

  @override
  String get fulfilmentDelivery => 'ڈیلیوری';

  @override
  String fulfilmentPickupAt(String address) {
    return '$address سے لے جائیں';
  }

  @override
  String get deliveryAddress => 'ڈیلیوری کا پتا';

  @override
  String get deliveryAddressHint => 'گلی، عمارت اور فلیٹ';

  @override
  String get deliveryDistrict => 'علاقہ';

  @override
  String get deliveryNotes => 'ڈیلیوری والے کے لیے نوٹ (اختیاری)';

  @override
  String get deliveryFee => 'ڈیلیوری فیس';

  @override
  String deliveryMinimum(String amount) {
    return 'ڈیلیوری کے لیے کم از کم آرڈر $amount ہے۔';
  }

  @override
  String get deliveryEnterAddress => 'اپنا ڈیلیوری کا پتا لکھیں۔';

  @override
  String get orderTimeTitle => 'کب';

  @override
  String get orderAsap => 'جتنی جلدی ہو سکے';

  @override
  String orderReadyIn(int minutes) {
    return 'تقریباً $minutes منٹ میں تیار';
  }

  @override
  String get orderLater => 'بعد کے لیے طے کریں';

  @override
  String get orderChooseTime => 'وقت منتخب کریں';

  @override
  String orderToday(String time) {
    return 'آج $time';
  }

  @override
  String orderTomorrow(String time) {
    return 'کل $time';
  }

  @override
  String closedNowOpensAt(String time) {
    return 'ابھی بند — $time پر کھلے گا';
  }

  @override
  String get closedNow => 'ابھی بند';

  @override
  String get closedOrderLater => 'بعد کے لیے آرڈر دیا جا سکتا ہے۔';

  @override
  String get closedComeBack => 'ہمارے کھلنے پر آرڈر دیں۔';

  @override
  String get fulfilmentReceived => 'موصول';

  @override
  String get fulfilmentPreparing => 'تیار ہو رہا ہے';

  @override
  String get fulfilmentReady => 'تیار';

  @override
  String get fulfilmentReadyPickup => 'پک اپ کے لیے تیار';

  @override
  String get fulfilmentOutForDelivery => 'ڈیلیوری کے لیے روانہ';

  @override
  String get fulfilmentCompleted => 'مکمل';

  @override
  String get fulfilmentCancelled => 'منسوخ';

  @override
  String get orderCancelledMessage =>
      'یہ آرڈر منسوخ کر دیا گیا۔ کوئی سوال ہو تو ہم سے رابطہ کریں۔';

  @override
  String get orderPickupAsap => 'پک اپ، جتنی جلدی ہو سکے';

  @override
  String get orderDeliveryAsap => 'ڈیلیوری، جتنی جلدی ہو سکے';

  @override
  String orderPickupAt(String time) {
    return '$time پر پک اپ';
  }

  @override
  String orderDeliveryAt(String time) {
    return '$time پر ڈیلیوری';
  }

  @override
  String get orderUpdatesNote => 'ہر مرحلے پر ہم آپ کو اطلاع بھیجیں گے۔';

  @override
  String get orderYourOrder => 'آپ کا آرڈر';

  @override
  String get orderTotal => 'کل رقم';

  @override
  String get loadingOrder => 'آپ کا آرڈر لوڈ ہو رہا ہے';

  @override
  String get wordingGym => 'جم';

  @override
  String get wordingMember => 'ممبر';

  @override
  String get fitnessCoach => 'کوچ';

  @override
  String get fitnessOurCoaches => 'ہمارے کوچز';

  @override
  String get fitnessAnyCoach => 'کوئی بھی کوچ';

  @override
  String get fitnessAnyCoachAvailable => 'کوئی بھی دستیاب کوچ';

  @override
  String get classesTitle => 'کلاسز';

  @override
  String get classesLoading => 'کلاسز لوڈ ہو رہی ہیں';

  @override
  String get classesNone => 'اس دن کوئی کلاس نہیں';

  @override
  String get classesNoneMessage =>
      'کلاسز دیکھنے کے لیے کوئی اور دن منتخب کریں۔';

  @override
  String get classesNextClass => 'اگلی کلاس دیکھیں';

  @override
  String get classesNoTimetable => 'ابھی کوئی کلاس نہیں';

  @override
  String classesNoTimetableMessage(String business) {
    return '$business نے ابھی ایپ میں اپنی کلاسز شامل نہیں کیں۔';
  }

  @override
  String classSpotsLeft(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count جگہیں باقی',
      one: '$count جگہ باقی',
    );
    return '$_temp0';
  }

  @override
  String get classFull => 'بھر گئی';

  @override
  String get classCancelledLabel => 'منسوخ';

  @override
  String get classBookedLabel => 'آپ کی بکنگ ہو چکی ہے';

  @override
  String get classBook => 'بک کریں';

  @override
  String get classCancel => 'منسوخ کریں';

  @override
  String classBookName(String name) {
    return '$name بک کریں';
  }

  @override
  String classCancelName(String name) {
    return '$name میں اپنی جگہ منسوخ کریں';
  }

  @override
  String get classCancelTitle => 'اپنی جگہ چھوڑ دیں؟';

  @override
  String classCancelMessage(String name, String when) {
    return '$when کو $name۔ آپ کی جگہ کوئی اور لے سکتا ہے۔';
  }

  @override
  String get classKeepSpot => 'میری جگہ رہنے دیں';

  @override
  String classBooked(String name) {
    return '$name کے لیے آپ کی بکنگ ہو گئی ہے۔';
  }

  @override
  String get classSpotCancelled => 'آپ کی جگہ دوبارہ خالی ہے۔';

  @override
  String classWith(String name) {
    return '$name کے ساتھ';
  }

  @override
  String get classSignInToBook => 'جگہ بک کرنے کے لیے سائن ان کریں۔';

  @override
  String get membershipTitle => 'ممبرشپ';

  @override
  String get membershipLoading => 'آپ کی ممبرشپ لوڈ ہو رہی ہے';

  @override
  String get membershipMine => 'میری ممبرشپ';

  @override
  String get membershipNone => 'ابھی کوئی ممبرشپ نہیں';

  @override
  String get membershipNoneMessage =>
      'کلاسز بک کرنے کے لیے کوئی پلان منتخب کریں۔';

  @override
  String get membershipSignIn =>
      'اپنی ممبرشپ دیکھنے اور پلان خریدنے کے لیے سائن ان کریں۔';

  @override
  String get membershipUnlimited => 'لامحدود کلاسز';

  @override
  String membershipClassesLeft(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count کلاسز باقی',
      one: '$count کلاس باقی',
    );
    return '$_temp0';
  }

  @override
  String membershipClasses(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count کلاسز',
      one: '$count کلاس',
    );
    return '$_temp0';
  }

  @override
  String membershipUntil(String date) {
    return '$date تک';
  }

  @override
  String get membershipNoEnd => 'کوئی اختتامی تاریخ نہیں';

  @override
  String get membershipEnded => 'ختم';

  @override
  String get membershipCancelled => 'منسوخ';

  @override
  String get membershipActive => 'فعال';

  @override
  String get membershipPlans => 'پلانز';

  @override
  String get membershipNoPlans =>
      'پلانز فی الحال ایپ میں فروخت نہیں ہوتے۔ آنے پر ہم سے پوچھیں۔';

  @override
  String get membershipBuy => 'خریدیں';

  @override
  String membershipBuyName(String name) {
    return '$name خریدیں';
  }

  @override
  String get membershipPerMonth => 'ماہانہ';

  @override
  String get membershipPerQuarter => 'ہر 3 ماہ بعد';

  @override
  String get membershipPerYear => 'سالانہ';

  @override
  String get membershipPack => 'کلاس پیک';

  @override
  String get membershipBought => 'آپ کی ممبرشپ فعال ہے۔';

  @override
  String get membershipSeePlans => 'پلانز دیکھیں';

  @override
  String get classGiveBack => 'میری جگہ چھوڑ دیں';

  @override
  String get tabEvents => 'ایونٹس';

  @override
  String get tabTickets => 'میرے ٹکٹ';

  @override
  String get eventsSearchHint => 'ایونٹس تلاش کریں';

  @override
  String get eventsAll => 'سب';

  @override
  String get eventsListView => 'فہرست';

  @override
  String get eventsCalendarView => 'کیلنڈر';

  @override
  String get loadingEvents => 'ایونٹس لوڈ ہو رہے ہیں';

  @override
  String get noEventsTitle => 'ابھی کچھ طے نہیں';

  @override
  String get noEventsMessage => 'نئے ایونٹس یہاں نظر آئیں گے۔';

  @override
  String get noEventsFoundTitle => 'کوئی ایونٹ نہیں ملا';

  @override
  String get noEventsFoundMessage => 'دوسرے الفاظ یا کوئی اور کیٹیگری آزمائیں۔';

  @override
  String get noEventsOnDay => 'اس دن کچھ طے نہیں۔';

  @override
  String get eventsPreviousMonth => 'پچھلا مہینہ';

  @override
  String get eventsNextMonth => 'اگلا مہینہ';

  @override
  String eventsOnDay(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count ایونٹس',
      one: '$count ایونٹ',
    );
    return '$_temp0';
  }

  @override
  String get eventOnline => 'آن لائن';

  @override
  String get eventSoldOut => 'سب ٹکٹ بک گئے';

  @override
  String get eventCancelledBadge => 'منسوخ';

  @override
  String get eventEndedBadge => 'ختم';

  @override
  String eventSpotsLeft(int count) {
    return '$count باقی';
  }

  @override
  String get eventCancelledMessage => 'یہ ایونٹ منسوخ ہو گیا ہے۔';

  @override
  String get eventEndedMessage => 'یہ ایونٹ ختم ہو چکا ہے۔';

  @override
  String get eventAddToCalendar => 'کیلنڈر میں شامل کریں';

  @override
  String get eventShare => 'شیئر کریں';

  @override
  String get eventJoinOnline => 'آن لائن شامل ہوں';

  @override
  String get eventOnlineNote => 'شامل ہونے کا لنک آپ کے ٹکٹ پر ہے۔';

  @override
  String eventOrganiser(String name) {
    return 'منجانب $name';
  }

  @override
  String get eventTicketsTitle => 'ٹکٹ';

  @override
  String get eventNoTickets => 'ٹکٹ ابھی جاری نہیں ہوئے۔';

  @override
  String get eventGetTickets => 'ٹکٹ حاصل کریں';

  @override
  String get eventBuyTickets => 'ٹکٹ خریدیں';

  @override
  String get eventSalesEnded => 'فروخت ختم';

  @override
  String eventSalesEnd(String date) {
    return 'فروخت $date کو ختم ہو گی';
  }

  @override
  String get eventNotInApp => 'ایپ میں فروخت نہیں ہوتا';

  @override
  String eventYourTickets(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'آپ کے پاس $count ٹکٹ ہیں',
      one: 'آپ کے پاس $count ٹکٹ ہے',
    );
    return '$_temp0';
  }

  @override
  String get eventSeeTickets => 'میرے ٹکٹ دیکھیں';

  @override
  String get eventSeeEvent => 'ایونٹ دیکھیں';

  @override
  String get ticketsHowMany => 'کتنے ٹکٹ';

  @override
  String get ticketsNamesTitle => 'ہر ٹکٹ پر نام';

  @override
  String ticketNameLabel(int number) {
    return 'ٹکٹ $number';
  }

  @override
  String ticketsGetFree(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count مفت ٹکٹ لیں',
      one: '$count مفت ٹکٹ لیں',
    );
    return '$_temp0';
  }

  @override
  String get ticketsContinueToPayment => 'ادائیگی کی طرف بڑھیں';

  @override
  String get ticketsIssuedMessage => 'ہو گیا۔ آپ کے ٹکٹ \"میرے ٹکٹ\" میں ہیں۔';

  @override
  String get ticketsPaidMessage =>
      'ادائیگی موصول ہو گئی۔ آپ کے ٹکٹ \"میرے ٹکٹ\" میں ہیں۔';

  @override
  String get ticketsSignInTitle => 'آپ کے ٹکٹ یہاں ہیں';

  @override
  String get ticketsSignInMessage =>
      'اپنے ٹکٹ دیکھنے اور دروازے پر دکھانے کے لیے سائن ان کریں۔';

  @override
  String get noTicketsTitle => 'ابھی کوئی ٹکٹ نہیں';

  @override
  String get noTicketsMessage =>
      'آپ کے حاصل کردہ ٹکٹ دروازے کے لیے QR کوڈ کے ساتھ یہاں نظر آتے ہیں۔';

  @override
  String get browseEvents => 'ایونٹس دیکھیں';

  @override
  String get ticketsOfflineNote =>
      'آپ آف لائن ہیں: یہ اس فون پر محفوظ ٹکٹ ہیں۔';

  @override
  String get ticketStatusValid => 'قابلِ استعمال';

  @override
  String get ticketStatusUsed => 'استعمال شدہ';

  @override
  String get ticketStatusCancelled => 'منسوخ';

  @override
  String get ticketStatusRefunded => 'رقم واپس ہو گئی';

  @override
  String refundedAmount(String amount) {
    return 'واپس کی گئی رقم $amount';
  }

  @override
  String ticketUsedAt(String time) {
    return '$time پر داخلہ ہوا';
  }

  @override
  String get ticketShowAtDoor => 'یہ کوڈ دروازے پر دکھائیں';

  @override
  String get ticketCancel => 'ٹکٹ منسوخ کریں';

  @override
  String get ticketCancelTitle => 'یہ ٹکٹ منسوخ کریں؟';

  @override
  String get ticketCancelMessage =>
      'آپ کی جگہ دوبارہ فروخت کے لیے رکھ دی جائے گی۔ یہ واپس نہیں ہو سکتا۔';

  @override
  String get ticketCancelledMessage => 'ٹکٹ منسوخ ہو گیا۔';

  @override
  String ticketQrLabel(String name) {
    return '$name کے ٹکٹ کا QR کوڈ';
  }

  @override
  String get tabCampaigns => 'مہمات';

  @override
  String get tabMyDonations => 'میرے عطیات';

  @override
  String get loadingCampaigns => 'مہمات لوڈ ہو رہی ہیں';

  @override
  String get noCampaignsTitle => 'ابھی کوئی مہم نہیں';

  @override
  String get noCampaignsMessage => 'مہمات یہاں نظر آئیں گی۔';

  @override
  String campaignRaisedOf(String raised, String goal) {
    return '$goal میں سے $raised';
  }

  @override
  String campaignRaised(String raised) {
    return '$raised جمع ہوئے';
  }

  @override
  String campaignDonors(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count عطیہ دہندگان',
      one: '$count عطیہ دہندہ',
      zero: 'ابھی کوئی عطیہ دہندہ نہیں',
    );
    return '$_temp0';
  }

  @override
  String get campaignGoalReached => 'ہدف پورا ہو گیا';

  @override
  String get campaignEnded => 'ختم';

  @override
  String campaignEndsOn(String date) {
    return '$date کو ختم ہو گی';
  }

  @override
  String get donateTitle => 'عطیہ دیں';

  @override
  String get donateChooseAmount => 'رقم منتخب کریں';

  @override
  String get donateOtherAmount => 'کوئی اور رقم';

  @override
  String donateMinimum(String amount) {
    return 'کم از کم عطیہ $amount ہے۔';
  }

  @override
  String get donateAmountInvalid => 'رقم لکھیں، جیسے 250۔';

  @override
  String get donateChooseOne => 'رقموں میں سے ایک منتخب کریں۔';

  @override
  String get donateOnce => 'ایک بار';

  @override
  String get donateMonthly => 'ماہانہ';

  @override
  String get donateAnonymous => 'گمنام طور پر دیں';

  @override
  String get donateAnonymousHint => 'مہم پر آپ کا نام ظاہر نہیں ہو گا۔';

  @override
  String get donateMessage => 'پیغام (اختیاری)';

  @override
  String get donateMessageHint =>
      'آپ کے عطیے کے ساتھ دکھائے جانے والے چند الفاظ';

  @override
  String donateButton(String amount) {
    return '$amount عطیہ دیں';
  }

  @override
  String get donateOnWebsite => 'ہماری ویب سائٹ پر عطیہ دیں';

  @override
  String get donateOnWebsiteNote =>
      'آپ کا عطیہ ہماری ویب سائٹ پر، آپ کے براؤزر میں ہوتا ہے۔ مکمل ہونے پر ایپ میں واپس آئیں۔';

  @override
  String get donateClosed => 'یہ مہم ختم ہو چکی ہے۔ آپ کے تعاون کا شکریہ۔';

  @override
  String get donateThanks => 'آپ کے عطیے کا شکریہ!';

  @override
  String get donateFailed => 'عطیے کا صفحہ نہیں کھل سکا۔ دوبارہ کوشش کریں۔';

  @override
  String get donateSignInHint =>
      'اپنے عطیات اور رسیدیں ایپ میں رکھنے کے لیے پہلے سائن ان کریں۔';

  @override
  String get recentDonations => 'حالیہ عطیات';

  @override
  String get anonymousDonor => 'گمنام';

  @override
  String get loadingDonations => 'عطیات لوڈ ہو رہے ہیں';

  @override
  String get myDonationsSignInTitle => 'آپ کے عطیات';

  @override
  String get myDonationsSignInMessage =>
      'اپنے عطیات اور ان کی رسیدیں دیکھنے کے لیے سائن ان کریں۔';

  @override
  String get noDonationsTitle => 'ابھی کوئی عطیہ نہیں';

  @override
  String get noDonationsMessage =>
      'سائن ان رہتے ہوئے دیے گئے عطیات اپنی رسیدوں کے ساتھ یہاں نظر آتے ہیں۔';

  @override
  String get donationReceipt => 'رسید';

  @override
  String get downloadReceipt => 'رسید ڈاؤن لوڈ کریں';

  @override
  String get shipmentTitle => 'پارسل';

  @override
  String shippedOnDate(String date) {
    return '$date کو روانہ ہوا';
  }

  @override
  String trackingNumberLine(String number) {
    return 'ٹریکنگ نمبر: $number';
  }

  @override
  String get copyTrackingNumber => 'ٹریکنگ نمبر کاپی کریں';

  @override
  String get trackingNumberCopied => 'ٹریکنگ نمبر کاپی ہو گیا۔';

  @override
  String get trackShipment => 'پارسل ٹریک کریں';

  @override
  String waybillLine(String waybill) {
    return 'وے بل: $waybill';
  }

  @override
  String get openWaybill => 'وے بل کھولیں';

  @override
  String get donationSeeCampaign => 'مہم دیکھیں';

  @override
  String get notifyCampaignUpdates => 'مہم کی اپ ڈیٹس';

  @override
  String get pageOpenNow => 'ابھی کھلا ہے';

  @override
  String get pageClosedDay => 'بند';

  @override
  String get pageToday => 'آج';

  @override
  String get pageDirections => 'راستہ دیکھیں';

  @override
  String get pageWebsite => 'ویب سائٹ';

  @override
  String get countdownDays => 'دن';

  @override
  String get countdownHours => 'گھنٹے';

  @override
  String get countdownMinutes => 'کم از کم';

  @override
  String get countdownSeconds => 'سیکنڈ';

  @override
  String get socialWhatsappChannel => 'WhatsApp چینل';

  @override
  String ratingOutOfFive(int count) {
    return '5 میں سے $count ستارے';
  }

  @override
  String slideOf(int index, int count) {
    return 'سلائیڈ $index از $count';
  }

  @override
  String get privacyGroup => 'پرائیویسی';

  @override
  String get shareUsageStatistics => 'استعمال کے اعدادوشمار شیئر کریں';

  @override
  String shareUsageNote(String app) {
    return 'اس سے $app کو پتا چلتا ہے کہ ایپ کیسے استعمال ہوتی ہے، مثلاً کون سی اسکرینیں اور آئٹمز کھولے جاتے ہیں۔ آپ کا نام، فون نمبر اور ای میل ایڈریس کبھی نہیں بھیجے جاتے۔';
  }

  @override
  String get shareLink => 'شیئر کریں';

  @override
  String get sendCrashReports => 'کریش رپورٹس بھیجیں';

  @override
  String get sendCrashReportsHint =>
      'کچھ خراب ہونے پر ایپ بتاتی ہے کہ کیا ہوا، اس کا ورژن اور فون کی قسم، تاکہ اسے ٹھیک کیا جا سکے۔ آپ کا نام، نمبر یا لکھا ہوا متن کبھی نہیں بھیجا جاتا۔';

  @override
  String get downloadNeedsInternetVideo =>
      'اس سبق کی ویڈیو کسی ویڈیو سائٹ سے چلتی ہے، اس لیے انٹرنیٹ درکار ہے۔ اسے آف لائن دیکھنے کے لیے محفوظ نہیں کیا جا سکتا۔';

  @override
  String get downloadNeedsInternetPage =>
      'یہ سبق ایک ویب صفحہ دکھاتا ہے، اس لیے انٹرنیٹ درکار ہے۔ اسے آف لائن دیکھنے کے لیے محفوظ نہیں کیا جا سکتا۔';

  @override
  String get downloadsOff =>
      'اس ایپ میں اسباق کو آف لائن دیکھنے کے لیے محفوظ کرنے کی سہولت نہیں۔';

  @override
  String get downloadNotAvailable =>
      'اس سبق کو آف لائن دیکھنے کے لیے محفوظ نہیں کیا جا سکتا۔';

  @override
  String get downloadFailed => 'ڈاؤن لوڈ مکمل نہیں ہوا۔ دوبارہ کوشش کریں۔';

  @override
  String get downloadWaitsForConnection => 'کنکشن کا انتظار ہے۔';

  @override
  String downloadsSkipped(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other:
          '$count اسباق محفوظ نہیں ہوئے: ان کی ویڈیوز کسی ویڈیو سائٹ سے چلتی ہیں، اس لیے انٹرنیٹ درکار ہے۔',
      one:
          '$count سبق محفوظ نہیں ہوا: اس کی ویڈیو کسی ویڈیو سائٹ سے چلتی ہے، اس لیے انٹرنیٹ درکار ہے۔',
    );
    return '$_temp0';
  }

  @override
  String downloadsExpired(int days) {
    return 'آپ کے محفوظ اسباق حذف کر دیے گئے: ایپ $days دن تک آپ کی رسائی چیک نہیں کر سکی۔ انٹرنیٹ سے جڑیں اور انہیں دوبارہ محفوظ کریں۔';
  }

  @override
  String get downloadsTurnedOff =>
      'آپ کے محفوظ اسباق حذف کر دیے گئے: اس ایپ میں اب اسباق محفوظ کرنے کی سہولت نہیں۔';

  @override
  String downloadsAccessEnded(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other:
          '$count محفوظ اسباق حذف کر دیے گئے کیونکہ ان تک آپ کی رسائی ختم ہو گئی۔',
      one:
          '$count محفوظ سبق حذف کر دیا گیا کیونکہ اس تک آپ کی رسائی ختم ہو گئی۔',
    );
    return '$_temp0';
  }

  @override
  String get downloadsNotificationRunning => 'آف لائن کے لیے محفوظ ہو رہا ہے';

  @override
  String get downloadsNotificationPaused => 'ڈاؤن لوڈ رکا ہوا ہے';

  @override
  String get downloadsNotificationDone => 'آف لائن کے لیے محفوظ';

  @override
  String get downloadsNotificationDoneBody =>
      'آپ کے اسباق انٹرنیٹ کے بغیر دیکھنے کے لیے تیار ہیں۔';

  @override
  String get downloadsNotificationFailed => 'ڈاؤن لوڈ ناکام';

  @override
  String get downloads => 'ڈاؤن لوڈز';

  @override
  String get downloadLesson => 'آف لائن کے لیے محفوظ کریں';

  @override
  String get downloadCourse => 'کورس آف لائن کے لیے محفوظ کریں';

  @override
  String downloadSaving(int saved, int total) {
    return 'آف لائن کے لیے محفوظ ہو رہا ہے · $total میں سے $saved';
  }

  @override
  String downloadSavingLesson(int percent) {
    return 'آف لائن کے لیے محفوظ ہو رہا ہے · $percent%';
  }

  @override
  String get downloadSaved => 'آف لائن کے لیے محفوظ';

  @override
  String downloadCourseSaved(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count اسباق آف لائن کے لیے محفوظ',
      one: '$count سبق آف لائن کے لیے محفوظ',
    );
    return '$_temp0';
  }

  @override
  String get downloadQueued => 'ڈاؤن لوڈ کا انتظار ہے';

  @override
  String get downloadPaused => 'رکا ہوا';

  @override
  String get downloadPause => 'روکیں';

  @override
  String get downloadResume => 'دوبارہ شروع کریں';

  @override
  String get downloadRetry => 'دوبارہ کوشش کریں';

  @override
  String get downloadCancel => 'ڈاؤن لوڈ منسوخ کریں';

  @override
  String get downloadDelete => 'اس فون سے حذف کریں';

  @override
  String get downloadsDeleteAll => 'تمام ڈاؤن لوڈز حذف کریں';

  @override
  String get downloadsDeleteAllConfirm =>
      'اس فون سے تمام محفوظ اسباق حذف کریں؟ کنکشن ہونے پر انہیں دوبارہ محفوظ کیا جا سکتا ہے۔';

  @override
  String get downloadsDeleteCourseConfirm =>
      'اس فون سے اس کورس کے محفوظ اسباق حذف کریں؟';

  @override
  String get delete => 'حذف کریں';

  @override
  String get downloadsStorage => 'استعمال شدہ اسٹوریج';

  @override
  String get downloadsWifiOnly => 'صرف Wi-Fi پر ڈاؤن لوڈ کریں';

  @override
  String get downloadsWifiOnlyHint =>
      'آپ کا موبائل ڈیٹا بچتا ہے: ڈاؤن لوڈز Wi-Fi ملنے تک انتظار کرتے ہیں۔';

  @override
  String get downloadsEmptyTitle => 'ابھی کوئی ڈاؤن لوڈ نہیں';

  @override
  String get downloadsEmptyMessage =>
      'انٹرنیٹ کے بغیر دیکھنے اور پڑھنے کے لیے کوئی سبق یا پورا کورس محفوظ کریں: کورس یا سبق پر \"آف لائن کے لیے محفوظ کریں\" تلاش کریں۔';

  @override
  String downloadsNote(int days) {
    return 'محفوظ اسباق اس ایپ کے اندر خفیہ کاری کے ساتھ رکھے جاتے ہیں، آپ کی گیلری یا فائلز میں کبھی نہیں۔ کورس تک آپ کی رسائی ختم ہونے پر، یا $days دن بغیر کنکشن کے رہنے پر، وہ حذف ہو جاتے ہیں۔';
  }

  @override
  String downloadsKeptFor(int days) {
    String _temp0 = intl.Intl.pluralLogic(
      days,
      locale: localeName,
      other: 'بغیر کنکشن کے مزید $days دن تک محفوظ رہے گا',
      one: 'بغیر کنکشن کے مزید $days دن تک محفوظ رہے گا',
    );
    return '$_temp0';
  }

  @override
  String get downloadsUnsupported =>
      'ڈاؤن لوڈز آپ کے فون کی ایپ میں کام کرتے ہیں۔';

  @override
  String get downloadStarted =>
      'آف لائن کے لیے محفوظ ہو رہا ہے۔ اس دوران ایپ استعمال کی جا سکتی ہے۔';

  @override
  String downloadCourseStarted(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count اسباق آف لائن کے لیے محفوظ ہو رہے ہیں۔',
      one: '$count سبق آف لائن کے لیے محفوظ ہو رہا ہے۔',
      zero: 'جو اسباق کھل سکتے ہیں وہ سب پہلے ہی محفوظ ہیں۔',
    );
    return '$_temp0';
  }

  @override
  String downloadCourseSize(String lessons, String size) {
    return '$lessons · $size';
  }

  @override
  String sizeGigabytes(String size) {
    return '$size GB';
  }

  @override
  String get lessonCompleteOffline =>
      'مکمل نشان زد ہو گیا۔ آن لائن ہونے پر بھیج دیا جائے گا۔';

  @override
  String get reviewCourse => 'کورس دہرائیں';

  @override
  String courseCompletedOn(String date) {
    return 'تکمیل کی تاریخ $date';
  }

  @override
  String get courseCompletedTitle => 'آپ نے یہ کورس مکمل کر لیا ہے';

  @override
  String get viewCertificate => 'سرٹیفکیٹ دیکھیں';

  @override
  String get startCourseAgain => 'کورس دوبارہ شروع کریں';

  @override
  String get startCourseAgainTitle => 'کورس دوبارہ شروع کریں؟';

  @override
  String get startCourseAgainMessage =>
      'اس کورس میں آپ کی پیش رفت صاف ہو جائے گی: مکمل کیے گئے اسباق اور ہر ویڈیو کا رکنے کا مقام۔ آپ کا اندراج برقرار رہے گا اور کورس پہلے سبق سے شروع ہو گا۔';

  @override
  String get startCourseAgainConfirm => 'دوبارہ شروع کریں';

  @override
  String completedCourseLabel(String title) {
    return '$title، مکمل';
  }

  @override
  String get screenProtected =>
      'یہ مواد محفوظ ہے۔ اسکرین ریکارڈ یا شیئر ہونے کے دوران یہ چھپا رہتا ہے۔';

  @override
  String get screenshotProtected =>
      'یہ مواد محفوظ ہے: اس کے اسکرین شاٹ لینے کی اجازت نہیں۔';

  @override
  String get fileOpenFailed => 'یہ فائل نہیں کھل سکی۔';

  @override
  String get fileInAppOnly => 'یہ فائل یہاں نہیں دکھائی جا سکتی';

  @override
  String get fileInAppOnlyMessage =>
      'کورس کی فائلیں صرف ایپ کے اندر کھلتی ہیں، جو PDF، تصاویر اور متن دکھاتی ہے۔ یہ فائل اپنے استاد سے PDF کی شکل میں مانگیں۔';

  @override
  String get fileInAppOnlyMessageApp =>
      'یہ فائل صرف ایپ کے اندر کھلتی ہے، جو PDF، تصاویر اور متن دکھاتی ہے۔ اسے PDF کی شکل میں مانگیں۔';

  @override
  String pageOf(int page, int total) {
    return 'صفحہ $page از $total';
  }

  @override
  String get coursePasswordTitle => 'اس کورس پر پاس ورڈ لگا ہے';

  @override
  String get coursePasswordWebsite =>
      'ویب سائٹ پر اس کا پاس ورڈ ڈالیں۔ وہاں کورس میں شامل ہونے کے بعد یہ یہاں بھی کھل جائے گا۔';

  @override
  String get coursePasswordInApp => 'یہ ایپ میں نہیں کھل سکتا۔';

  @override
  String get courseOpenOnWebsite => 'ویب سائٹ پر کھولیں';

  @override
  String get membershipShowAtDoor => 'یہ دروازے پر دکھائیں';

  @override
  String membershipQrLabel(String plan) {
    return 'آپ کی $plan ممبرشپ کا QR کوڈ';
  }

  @override
  String get reviewReplyTitle => 'اکیڈمی کا جواب';

  @override
  String get reviewHiddenNote =>
      'اکیڈمی نے چھپا دیا ہے۔ صرف آپ اسے دیکھ سکتے ہیں۔';

  @override
  String get qnaHiddenNote =>
      'اکیڈمی نے چھپا دیا ہے۔ صرف آپ اسے دیکھ سکتے ہیں۔';

  @override
  String get membershipFrozen => 'منجمد';

  @override
  String membershipFrozenUntil(String date) {
    return '$date تک منجمد';
  }

  @override
  String get membershipFrozenOpen => 'بحال ہونے تک منجمد';

  @override
  String membershipFreezesOn(String date) {
    return '$date سے منجمد';
  }

  @override
  String get membershipFrozenAtDoor =>
      'آپ کی ممبرشپ منجمد ہے، اس لیے بحال ہونے تک یہ کوڈ داخلہ نہیں دے گا۔';

  @override
  String get tabChat => 'چیٹ';

  @override
  String get chatTitle => 'چیٹ';

  @override
  String get chatLoading => 'چیٹس لوڈ ہو رہی ہیں';

  @override
  String get chatEmptyTitle => 'ابھی کوئی چیٹ نہیں';

  @override
  String get chatEmptyMessage => 'آپ کی چیٹس یہاں نظر آتی ہیں۔';

  @override
  String chatSignInTitle(String business) {
    return '$business سے چیٹ کریں';
  }

  @override
  String get chatSignInMessage =>
      'پیغامات بھیجنے اور جواب یہاں پانے کے لیے سائن ان کریں۔';

  @override
  String get chatStart => 'پیغام بھیجیں';

  @override
  String get chatCourseGroup => 'کورس گروپ';

  @override
  String chatMemberCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count ممبرز',
      one: '$count ممبر',
    );
    return '$_temp0';
  }

  @override
  String get chatNoMessagesTitle => 'سلام کہیں';

  @override
  String get chatNoMessagesMessage =>
      'آپ کے بھیجے اور موصول ہونے والے پیغامات یہاں نظر آتے ہیں۔';

  @override
  String get chatLoadingMessages => 'پیغامات لوڈ ہو رہے ہیں';

  @override
  String get chatOlder => 'پہلے کے پیغامات دکھائیں';

  @override
  String get chatAttach => 'منسلک کریں';

  @override
  String get chatGallery => 'تصویر یا ویڈیو';

  @override
  String get chatTakePhoto => 'تصویر کھینچیں';

  @override
  String get chatRecordVideo => 'ویڈیو ریکارڈ کریں';

  @override
  String get chatChooseFile => 'فائل';

  @override
  String get chatPhoto => 'تصویر';

  @override
  String get chatVideo => 'ویڈیو';

  @override
  String get chatVoice => 'صوتی پیغام';

  @override
  String get chatFile => 'فائل';

  @override
  String get chatRecord => 'صوتی پیغام ریکارڈ کریں';

  @override
  String chatRecording(String time) {
    return 'ریکارڈنگ $time';
  }

  @override
  String get chatStopAndSend => 'صوتی پیغام بھیجیں';

  @override
  String get chatMicDenied =>
      'صوتی پیغامات ریکارڈ کرنے کے لیے فون کی سیٹنگز میں مائیکروفون کی اجازت دیں۔';

  @override
  String get chatSending => 'بھیجا جا رہا ہے';

  @override
  String chatUploading(int percent) {
    return 'بھیجا جا رہا ہے $percent%';
  }

  @override
  String get chatNotSent => 'نہیں بھیجا گیا۔ دوبارہ کوشش کے لیے ٹیپ کریں۔';

  @override
  String get chatDeleted => 'یہ پیغام حذف کر دیا گیا۔';

  @override
  String get chatDeleteMessage => 'پیغام حذف کریں';

  @override
  String get chatDeleteConfirm => 'یہ پیغام سب کے لیے حذف کریں؟';

  @override
  String get chatReport => 'رپورٹ کریں';

  @override
  String get chatReportTitle => 'اس پیغام کو رپورٹ کرنے کی وجہ کیا ہے؟';

  @override
  String get chatReportSpam => 'اسپیم';

  @override
  String get chatReportAbuse => 'بدسلوکی یا ہراسانی';

  @override
  String get chatReportInappropriate => 'نامناسب مواد';

  @override
  String get chatReportOther => 'کوئی اور وجہ';

  @override
  String chatReported(String business) {
    return 'شکریہ۔ $business اسے دیکھ لے گا۔';
  }

  @override
  String get chatMembers => 'ممبرز';

  @override
  String get chatBlock => 'بلاک کریں';

  @override
  String get chatUnblock => 'ان بلاک کریں';

  @override
  String chatBlockTitle(String name) {
    return '$name کو بلاک کریں؟';
  }

  @override
  String chatBlockMessage(String name) {
    return '$name کے پیغامات کسی گروپ میں آپ کو نظر نہیں آئیں گے۔ انہیں اس کی خبر نہیں دی جائے گی۔';
  }

  @override
  String get chatBlocked => 'بلاک شدہ';

  @override
  String get chatCantSend =>
      'یہ چیٹ پڑھی جا سکتی ہے، مگر اس میں پیغام نہیں بھیجا جا سکتا۔';

  @override
  String get chatTooBig => 'یہ فائل بھیجنے کے لیے بہت بڑی ہے۔';

  @override
  String get chatStorageFull =>
      'اس وقت فائلیں نہیں بھیجی جا سکتیں۔ متن اب بھی بھیجا جا سکتا ہے۔';

  @override
  String get chatFileType =>
      'اس قسم کی فائل نہیں بھیجی جا سکتی۔ تصویر، ویڈیو، یا PDF، Word، Excel، PowerPoint یا ٹیکسٹ فائل بھیجیں۔';

  @override
  String get chatUnavailable => 'چیٹ ابھی دستیاب نہیں۔';

  @override
  String get chatUploadRefused => 'فائل نہیں بھیجی جا سکی۔ دوبارہ کوشش کریں۔';

  @override
  String get chatUploadExpired =>
      'فائل بھیجنے کے لنک کی میعاد ختم ہو گئی۔ دوبارہ کوشش کریں۔';

  @override
  String get chatPlayVoice => 'صوتی پیغام چلائیں';

  @override
  String get chatPauseVoice => 'صوتی پیغام روکیں';

  @override
  String chatOpenFile(String name) {
    return '$name کھولیں';
  }

  @override
  String chatMessageFrom(String name, String text) {
    return '$name: $text';
  }

  @override
  String get chatMore => 'مزید';

  @override
  String chatBlockPerson(String name) {
    return '$name کو بلاک کریں';
  }

  @override
  String opensOn(String date) {
    return '$date کو کھلے گا';
  }

  @override
  String accessUntil(String date) {
    return '$date تک رسائی';
  }

  @override
  String get siteMemberships => 'میری ممبرشپس';

  @override
  String get siteMembershipsNoneTitle => 'کوئی ممبرشپ نہیں';

  @override
  String get siteMembershipsNoneMessage =>
      'ہماری ویب سائٹ پر آپ کی ممبرشپس اور سبسکرپشنز یہاں نظر آتی ہیں۔';

  @override
  String get siteMembershipsManaged =>
      'ممبرشپس ہماری ویب سائٹ پر مینیج ہوتی ہیں۔';

  @override
  String get siteMembershipActive => 'فعال';

  @override
  String get siteMembershipOnHold => 'روکی ہوئی';

  @override
  String get siteMembershipCancelled => 'منسوخ';

  @override
  String siteMembershipRenews(String date) {
    return 'تجدید $date کو';
  }

  @override
  String siteMembershipEnds(String date) {
    return 'اختتام $date کو';
  }

  @override
  String siteMembershipCourses(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count کورسز',
      one: '$count کورس',
    );
    return '$_temp0';
  }

  @override
  String get courseMembershipTitle => 'ممبرز کے لیے';

  @override
  String courseMembershipPlans(String plans) {
    return 'یہ کورس ہماری ویب سائٹ کی ممبرشپ کے ساتھ آتا ہے: $plans۔';
  }

  @override
  String get courseMembershipAny =>
      'یہ کورس ہماری ویب سائٹ کی ممبرشپ کے ساتھ آتا ہے۔';

  @override
  String get courseMembershipWebsite => 'ویب سائٹ پر ممبرشپس دیکھیں';

  @override
  String get couponHave => 'کوپن ہے؟';

  @override
  String get couponCode => 'کوپن کوڈ';

  @override
  String get couponApply => 'لگائیں';

  @override
  String get couponRemove => 'کوپن ہٹائیں';

  @override
  String couponApplied(String code) {
    return '$code لگ گیا';
  }

  @override
  String couponAtCheckout(String code) {
    return '$code چیک آؤٹ پر لگے گا۔';
  }

  @override
  String couponNotApplied(String code) {
    return '$code لاگو نہیں ہوتا۔';
  }

  @override
  String get cartDiscount => 'رعایت';

  @override
  String get cartShipping => 'شپنگ';

  @override
  String get cartTaxes => 'ٹیکس';

  @override
  String get cartTotal => 'کل رقم';

  @override
  String get plusShippingAtCheckout => 'شپنگ اور ٹیکس چیک آؤٹ پر شامل ہوں گے۔';

  @override
  String get notifyOrderUpdates => 'آرڈر کی اپ ڈیٹس';

  @override
  String get requestReturn => 'یہ آرڈر واپس کریں';

  @override
  String get returnReasonTitle => 'واپسی کی وجہ کیا ہے؟';

  @override
  String get returnReasonDamaged => 'سامان خراب حالت میں پہنچا';

  @override
  String get returnReasonWrongItem => 'غلط آئٹم';

  @override
  String get returnReasonNotAsDescribed => 'تفصیل کے مطابق نہیں';

  @override
  String get returnReasonNoLongerNeeded => 'اب ضرورت نہیں';

  @override
  String get returnReasonOther => 'کوئی اور وجہ';

  @override
  String get returnNote => 'دکان کے لیے نوٹ (اختیاری)';

  @override
  String get returnNoteRequired => 'دکان کو وجہ بتائیں';

  @override
  String get sendReturnRequest => 'درخواست بھیجیں';

  @override
  String get returnRequested =>
      'واپسی کی درخواست بھیج دی گئی۔ دکان یہاں جواب دے گی۔';

  @override
  String get returnStatusRequested => 'واپسی کی درخواست کی گئی';

  @override
  String get returnStatusApproved => 'واپسی منظور';

  @override
  String get returnStatusDeclined => 'واپسی مسترد';

  @override
  String returnShopReply(String reply) {
    return 'دکان: $reply';
  }

  @override
  String get myPoints => 'میرے پوائنٹس';

  @override
  String pointsBalance(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count پوائنٹس',
      one: '$count پوائنٹ',
    );
    return '$_temp0';
  }

  @override
  String pointsWorth(String value) {
    return 'اگلے آرڈرز پر $value کی رعایت کے برابر';
  }

  @override
  String pointsRule(String spend, String value) {
    return 'پروڈکٹس پر خرچ کیے گئے ہر $spend پر 1 پوائنٹ کمائیں۔ ہر پوائنٹ کی قیمت $value ہے۔';
  }

  @override
  String cartPointsFrom(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count پوائنٹس ہونے پر انہیں استعمال کریں۔',
      one: '$count پوائنٹ ہونے پر انہیں استعمال کریں۔',
    );
    return '$_temp0';
  }

  @override
  String cartUsePoints(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count پوائنٹس استعمال کریں',
      one: '$count پوائنٹ استعمال کریں',
    );
    return '$_temp0';
  }

  @override
  String cartPointsWorth(String value) {
    return 'اس آرڈر پر $value کی رعایت';
  }

  @override
  String get cartPointsDiscount => 'پوائنٹس';

  @override
  String get pointsHistory => 'ہسٹری';

  @override
  String get pointsReasonEarned => 'کمائے';

  @override
  String get pointsReasonUsed => 'استعمال کیے';

  @override
  String get pointsReasonGivenBack => 'واپس ملے';

  @override
  String get pointsReasonTakenBack => 'واپس لیے گئے';

  @override
  String get noPointsYet =>
      'ابھی کوئی پوائنٹ نہیں۔ آرڈر مکمل ہونے پر پوائنٹ ملتے ہیں۔';

  @override
  String orderPointsUsed(int count, String amount) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count پوائنٹس استعمال ہوئے: −$amount',
      one: '$count پوائنٹ استعمال ہوا: −$amount',
    );
    return '$_temp0';
  }

  @override
  String orderPointsEarned(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count پوائنٹس کمائے',
      one: '$count پوائنٹ کمایا',
    );
    return '$_temp0';
  }

  @override
  String cartTaxIncluded(String amount, String tax) {
    return 'اس میں $amount $tax شامل ہے';
  }

  @override
  String payOutsideDue(String total, String date, String number) {
    return 'نیچے بتائے گئے طریقے سے $date تک $total ادا کریں، اور ادائیگی کے ساتھ آرڈر نمبر $number دیں۔ ادائیگی پہنچنے پر دکان آپ کے آرڈر کی تصدیق کرے گی۔';
  }

  @override
  String get pageFormSent => 'بھیج دیا گیا۔ شکریہ۔';

  @override
  String get pageFormSignIn => 'بھیجنے کے لیے سائن ان کریں';

  @override
  String get pageFormRequired => 'یہ خانہ بھرنا ضروری ہے';

  @override
  String get pageFormInvalidEmail => 'درست ای میل لکھیں';

  @override
  String get pageFormInvalidPhone => 'درست فون نمبر لکھیں';

  @override
  String get pageFormInvalidNumber => 'نمبر لکھیں';

  @override
  String get pageFormChooseOne => 'ایک منتخب کریں';

  @override
  String storePricePerMonth(String price) {
    return '$price / ماہانہ';
  }

  @override
  String storePricePerYear(String price) {
    return '$price / سالانہ';
  }

  @override
  String get storeSubscribe => 'سبسکرائب کریں';

  @override
  String get storeMembershipSubscribe =>
      'یہ کورس کھولنے کے لیے ممبرشپ سبسکرائب کریں۔';

  @override
  String storeSubscriptionTerms(String store) {
    return 'خریداری کی تصدیق کرنے پر رقم آپ کے $store اکاؤنٹ سے لی جاتی ہے۔ سبسکرپشن منسوخ کرنے تک ہر مدت کے بعد اسی قیمت پر خود بخود تجدید ہوتی ہے۔ اسے اپنے $store اکاؤنٹ کی سیٹنگز میں مینیج یا منسوخ کیا جا سکتا ہے۔';
  }

  @override
  String get storeManageSubscription => 'سبسکرپشن مینیج کریں';

  @override
  String get storeRestorePurchases => 'خریداریاں بحال کریں';

  @override
  String get storePurchasesGroup => 'خریداریاں';

  @override
  String get storeRestored => 'آپ کی خریداریاں بحال ہو گئیں۔';

  @override
  String get storeRestoredNone =>
      'اس اکاؤنٹ کے لیے بحال کرنے کو کوئی خریداری نہیں۔';

  @override
  String get storePending =>
      'ادائیگی کا انتظار ہے۔ ادائیگی مکمل ہونے پر رسائی مل جائے گی۔';

  @override
  String get storeMembershipActive => 'آپ کی ممبرشپ فعال ہے۔';

  @override
  String get storeRetryLater =>
      'آپ کی خریداری ہو گئی۔ ہم ابھی اس کی تصدیق نہیں کر سکے اور خود بخود دوبارہ کوشش کریں گے۔';

  @override
  String get storeInvalidReceipt =>
      'یہ خریداری استعمال نہیں ہو سکی۔ اگر رقم کٹی ہے تو ہم سے رابطہ کریں۔';

  @override
  String get storePurchaseInUse =>
      'یہ خریداری اس ایپ کے کسی اور اکاؤنٹ کی ہے۔ اسے استعمال کرنے کے لیے اس اکاؤنٹ سے سائن ان کریں۔';

  @override
  String get storePurchaseEnded =>
      'یہ خریداری ختم ہو چکی ہے یا اس کی رقم واپس ہو چکی ہے۔';

  @override
  String get storePurchaseFailed => 'خریداری مکمل نہیں ہوئی۔ دوبارہ کوشش کریں۔';

  @override
  String get storeUnavailable => 'اس ڈیوائس پر خریداری اس وقت دستیاب نہیں۔';

  @override
  String get headerSearch => 'تلاش کریں';

  @override
  String get tabSend => 'بھیجیں';

  @override
  String get tabShipments => 'میری شپمنٹس';

  @override
  String get tabCourier => 'کوریئر';

  @override
  String get sendTitle => 'پارسل بھیجیں';

  @override
  String get sendService => 'سروس';

  @override
  String get sendPickup => 'پک اپ';

  @override
  String get sendDropoff => 'ڈراپ آف';

  @override
  String get placeAddress => 'پتا';

  @override
  String get placeDetails => 'عمارت، منزل، قریبی نشانی (اختیاری)';

  @override
  String get placeUseMyLocation => 'میرا مقام';

  @override
  String get placePasteLink => 'میپس کا لنک پیسٹ کریں';

  @override
  String get placeOnMap => 'نقشے پر';

  @override
  String get placeLocated => 'مقام طے ہو گیا';

  @override
  String get placeNotLocated => 'ابھی کوئی مقام نہیں (اختیاری)';

  @override
  String get placeLocationNeeded =>
      'اپنے مقام، میپس لنک یا نقشے سے یہ جگہ طے کریں: قیمت فاصلے کے حساب سے ہے۔';

  @override
  String get placeRemoveLocation => 'ہٹائیں';

  @override
  String get pasteLinkTitle => 'میپس کا لنک پیسٹ کریں';

  @override
  String get pasteLinkHint =>
      'Google Maps یا Apple Maps کا لنک، یا WhatsApp پر شیئر کیا گیا مقام';

  @override
  String get pasteLinkUse => 'یہ جگہ استعمال کریں';

  @override
  String get pasteLinkFailed => 'اس لنک میں کوئی جگہ نہیں ملی۔';

  @override
  String get locateOff => 'فون کی سیٹنگز میں لوکیشن آن کریں۔';

  @override
  String get locateDenied =>
      'فون کی سیٹنگز میں ایپ کو اپنا مقام استعمال کرنے کی اجازت دیں۔';

  @override
  String get locateFailed =>
      'آپ کا مقام معلوم نہیں ہو سکا۔ دوبارہ کوشش کریں یا نقشے پر جگہ طے کریں۔';

  @override
  String get mapPickTitle => 'نقشہ اس جگہ تک لے جائیں';

  @override
  String get mapPickConfirm => 'یہ جگہ استعمال کریں';

  @override
  String get sendZone => 'علاقہ';

  @override
  String get sendRecipient => 'وصول کنندہ';

  @override
  String get recipientName => 'نام';

  @override
  String get recipientPhone => 'موبائل نمبر';

  @override
  String get sendParcelSection => 'پارسل';

  @override
  String get parcelSmall => 'چھوٹا';

  @override
  String get parcelMedium => 'درمیانہ';

  @override
  String get parcelLarge => 'بڑا';

  @override
  String get parcelDescription => 'اندر کیا ہے (اختیاری)';

  @override
  String get sendNotes => 'کوریئر کے لیے نوٹ (اختیاری)';

  @override
  String get sendPayment => 'ادائیگی';

  @override
  String get payCash => 'کوریئر کو نقد';

  @override
  String get payCard => 'کارڈ';

  @override
  String get sendPrice => 'قیمت';

  @override
  String get sendPriceCalculating => 'حساب ہو رہا ہے…';

  @override
  String get sendPriceMissing => 'قیمت دیکھنے کے لیے دونوں پتے لکھیں۔';

  @override
  String distanceKm(String km) {
    return '$km کلومیٹر';
  }

  @override
  String get sendButton => 'پارسل بھیجیں';

  @override
  String get sendSignIn => 'بھیجنے کے لیے سائن ان کریں';

  @override
  String get sendFillPlace => 'پک اپ اور ڈراپ آف کے پتے لکھیں۔';

  @override
  String get sendFillRecipient => 'وصول کنندہ کا نام اور موبائل نمبر لکھیں۔';

  @override
  String get sendSent =>
      'بھیج دیا گیا۔ کوریئر کے روانہ ہونے پر ہم آپ کو بتائیں گے۔';

  @override
  String get sendPaid => 'ادائیگی ہو گئی۔ آپ کا پارسل کوریئر کا منتظر ہے۔';

  @override
  String get loadingShipments => 'شپمنٹس لوڈ ہو رہی ہیں';

  @override
  String get noShipmentsTitle => 'ابھی کوئی شپمنٹ نہیں';

  @override
  String get noShipmentsMessage =>
      'آپ کے بھیجے گئے پارسل ہر مرحلے کے ساتھ یہاں نظر آتے ہیں۔';

  @override
  String get shipmentsSignInTitle => 'آپ کی شپمنٹس';

  @override
  String get shipmentsSignInMessage =>
      'پارسل بھیجنے اور ٹریک کرنے کے لیے سائن ان کریں۔';

  @override
  String shipmentHeading(String reference) {
    return 'شپمنٹ $reference';
  }

  @override
  String get shipmentAwaitingPayment => 'ادائیگی کا انتظار';

  @override
  String get shipmentPending => 'کوریئر کا انتظار';

  @override
  String get shipmentAssigned => 'کوریئر پارسل لینے آ رہا ہے';

  @override
  String get shipmentPickedUp => 'لے لیا گیا';

  @override
  String get shipmentOnTheWay => 'راستے میں';

  @override
  String get shipmentDelivered => 'پہنچا دیا گیا';

  @override
  String get shipmentFailed => 'پہنچایا نہیں جا سکا';

  @override
  String get shipmentCancelled => 'منسوخ';

  @override
  String get shipmentCourier => 'کوریئر';

  @override
  String get callCourier => 'کال کریں';

  @override
  String get shipmentWaitingCourier =>
      'ہم آپ کے پارسل کے لیے کوریئر ڈھونڈ رہے ہیں۔';

  @override
  String trackingCourierAt(String time) {
    return 'کوریئر کا مقام · $time';
  }

  @override
  String get trackingOpenMap => 'نقشے میں کھولیں';

  @override
  String get trackingNoPosition =>
      'کوریئر کے اپنا مقام شیئر کرنے پر وہ نظر آئے گا۔';

  @override
  String get paymentPaid => 'ادا شدہ';

  @override
  String get paymentUnpaid => 'ابھی ادائیگی نہیں ہوئی';

  @override
  String get payNow => 'ابھی ادا کریں';

  @override
  String get cancelShipment => 'شپمنٹ منسوخ کریں';

  @override
  String get cancelShipmentConfirm => 'یہ شپمنٹ منسوخ کریں؟';

  @override
  String get cancelShipmentYes => 'منسوخ کریں';

  @override
  String get keepIt => 'رہنے دیں';

  @override
  String get shipmentCancelledToast => 'منسوخ ہو گئی۔';

  @override
  String get shipmentStages => 'مراحل';

  @override
  String get directionsButton => 'راستہ دیکھیں';

  @override
  String get courierTitle => 'کوریئر';

  @override
  String get courierOnDuty => 'ڈیوٹی پر';

  @override
  String get courierOffDutyHint => 'ڈیوٹی سے باہر: آپ کو نئے کام نہیں ملیں گے۔';

  @override
  String courierDeliveredToday(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'آج $count پہنچائے گئے',
      one: 'آج $count پہنچایا گیا',
      zero: 'آج ابھی کچھ نہیں پہنچایا',
    );
    return '$_temp0';
  }

  @override
  String get courierMyJobs => 'میرے کام';

  @override
  String get courierWaiting => 'منتظر';

  @override
  String get courierDone => 'ہو گیا';

  @override
  String get loadingJobs => 'کام لوڈ ہو رہے ہیں';

  @override
  String get noJobsTitle => 'یہاں کوئی کام نہیں';

  @override
  String get noJobsMessage =>
      'نئے کام یہاں نظر آتے ہیں اور آپ کو اطلاع ملتی ہے۔';

  @override
  String get noWaitingTitle => 'کوئی کام منتظر نہیں';

  @override
  String get noWaitingOffDuty => 'منتظر کام دیکھنے کے لیے ڈیوٹی پر آئیں۔';

  @override
  String get notCourierTitle => 'ہمارے کوریئرز کے لیے';

  @override
  String get notCourierMessage =>
      'یہ اسکرین کمپنی کے کوریئرز کے لیے ہے۔ کمپنی سے اپنا نمبر شامل کرنے کو کہیں۔';

  @override
  String get customerView => 'کسٹمر ویو';

  @override
  String get sharingLocation =>
      'جب پارسل راستے میں ہو اور یہ اسکرین کھلی ہو، تو گاہک کو آپ کا مقام نظر آتا ہے۔';

  @override
  String jobTitle(String reference) {
    return 'کام $reference';
  }

  @override
  String jobCollect(String amount) {
    return '$amount وصول کریں';
  }

  @override
  String jobCollectBanner(String amount) {
    return 'ڈراپ آف پر $amount نقد وصول کریں۔';
  }

  @override
  String get jobPaidByCard => 'کارڈ سے ادائیگی ہو چکی: کچھ وصول نہیں کرنا۔';

  @override
  String get jobPhonesAfterTaking => 'نمبر کام لینے کے بعد نظر آئیں گے۔';

  @override
  String callSender(String name) {
    return '$name کو کال کریں';
  }

  @override
  String callRecipient(String name) {
    return '$name کو کال کریں';
  }

  @override
  String get jobTake => 'یہ کام لیں';

  @override
  String get jobTaken => 'یہ کام اب آپ کا ہے۔ پک اپ پر جائیں۔';

  @override
  String get jobUpdated => 'محفوظ ہو گیا۔ گاہک کو بتا دیا گیا۔';

  @override
  String get deliveredDone => 'پہنچا دیا گیا۔ شاباش۔';

  @override
  String get stepPickedUp => 'میں نے اٹھا لیا';

  @override
  String get stepOnTheWay => 'میں راستے میں ہوں';

  @override
  String get stepDelivered => 'پہنچا دیا گیا';

  @override
  String get stepFailed => 'پہنچا نہیں سکے';

  @override
  String get stepReleased => 'کام واپس کریں';

  @override
  String get releaseConfirm =>
      'یہ کام واپس کریں؟ کوئی اور کوریئر اسے لے لے گا۔';

  @override
  String get failReasonTitle => 'پہنچایا کیوں نہیں جا سکا؟';

  @override
  String get failReasonHint => 'مثلاً: کسی نے جواب نہیں دیا';

  @override
  String get failReasonSend => 'بھیجیں';

  @override
  String get courierMode => 'کوریئر موڈ';

  @override
  String get tabRestaurants => 'ریستوران';

  @override
  String get tabFoodOrders => 'میرے آرڈرز';

  @override
  String get tabRestaurantDesk => 'ریستوران';

  @override
  String get restaurantMode => 'ریستوران موڈ';

  @override
  String get restaurantsSearchHint => 'ریستوران اور ڈشز تلاش کریں';

  @override
  String get cuisineAll => 'سب';

  @override
  String get loadingRestaurants => 'ریستوران لوڈ ہو رہے ہیں';

  @override
  String get noRestaurantsTitle => 'ابھی یہاں کوئی ریستوران نہیں';

  @override
  String get noRestaurantsMessage =>
      'کوئی اور تلاش یا کھانے کی قسم آزمائیں، یا بعد میں آئیں۔';

  @override
  String get restaurantClosed => 'بند';

  @override
  String restaurantOpensAt(String time) {
    return '$time پر کھلے گا';
  }

  @override
  String get restaurantBusy => 'ابھی مصروف';

  @override
  String get restaurantNoDelivery => 'آپ کے پتے پر ڈیلیوری نہیں';

  @override
  String restaurantMinutes(int minutes) {
    return '$minutes منٹ';
  }

  @override
  String restaurantMinOrder(String amount) {
    return 'کم از کم $amount';
  }

  @override
  String restaurantFee(String amount) {
    return 'ڈیلیوری $amount';
  }

  @override
  String get dishSoldOut => 'ختم ہو گیا';

  @override
  String get dishPopular => 'مقبول';

  @override
  String get dishNote => 'کچن کے لیے نوٹ (اختیاری)';

  @override
  String get foodAdded => 'آپ کے کارٹ میں شامل ہو گیا۔';

  @override
  String get cartReplaceTitle => 'نیا کارٹ شروع کریں؟';

  @override
  String cartReplaceMessage(String restaurant) {
    return 'آپ کے کارٹ میں $restaurant کی ڈشز ہیں۔ یہ ڈش ڈالنے سے وہ ہٹ جائیں گی۔';
  }

  @override
  String get cartReplaceYes => 'نیا کارٹ شروع کریں';

  @override
  String foodViewCart(int count) {
    return 'کارٹ دیکھیں ($count)';
  }

  @override
  String get foodCartTitle => 'آپ کا آرڈر';

  @override
  String get foodCartEmptyTitle => 'آپ کا کارٹ خالی ہے';

  @override
  String get foodCartEmptyMessage => 'ریستوران منتخب کریں اور ڈشز شامل کریں۔';

  @override
  String get foodDeliverTo => 'ڈیلیوری کا پتا';

  @override
  String get foodSubtotal => 'ذیلی کل';

  @override
  String get foodDeliveryFee => 'ڈیلیوری';

  @override
  String get foodTotal => 'کل رقم';

  @override
  String get foodTotalMissing => 'کل رقم دیکھنے کے لیے پتا لکھیں۔';

  @override
  String get foodYourPhone => 'ڈیلیوری والے کے لیے آپ کا موبائل نمبر';

  @override
  String get foodPlaceOrder => 'آرڈر دیں';

  @override
  String get foodSignInToOrder => 'آرڈر کے لیے سائن ان کریں';

  @override
  String get foodFillAddress => 'ڈیلیوری کا پتا لکھیں۔';

  @override
  String get foodFillPhone =>
      'اپنا موبائل نمبر لکھیں تاکہ ڈیلیوری والا آپ کو کال کر سکے۔';

  @override
  String get foodOrderSent => 'آپ کا آرڈر ریستوران کو بھیج دیا گیا۔';

  @override
  String get foodOrderPaid =>
      'ادائیگی ہو گئی۔ آپ کا آرڈر ریستوران کو پہنچ گیا۔';

  @override
  String foodEta(int minutes) {
    return 'تقریباً $minutes منٹ';
  }

  @override
  String get foodAwaitingPayment => 'ادائیگی کا انتظار';

  @override
  String get foodPlaced => 'ریستوران کو بھیج دیا گیا';

  @override
  String get foodAccepted => 'تیار ہو رہا ہے';

  @override
  String get foodReady => 'ڈیلیوری والے کے لیے تیار';

  @override
  String get foodPickedUp => 'لے لیا گیا';

  @override
  String get foodOnTheWay => 'راستے میں';

  @override
  String get foodDelivered => 'پہنچا دیا گیا';

  @override
  String get foodRejected => 'قبول نہیں ہوا';

  @override
  String get foodCancelled => 'منسوخ';

  @override
  String get foodFailed => 'پہنچایا نہیں جا سکا';

  @override
  String foodOrderHeading(String reference) {
    return 'آرڈر $reference';
  }

  @override
  String foodReadyAt(String time) {
    return 'تقریباً $time تک تیار';
  }

  @override
  String get rejectClosing => 'ریستوران بند ہو رہا ہے';

  @override
  String get rejectTooBusy => 'ابھی بہت رش ہے';

  @override
  String get rejectItemUnavailable => 'کوئی چیز دستیاب نہیں';

  @override
  String get rejectOther => 'کوئی اور وجہ';

  @override
  String get foodCancel => 'آرڈر منسوخ کریں';

  @override
  String get foodCancelConfirm => 'یہ آرڈر منسوخ کریں؟';

  @override
  String get foodCancelledToast => 'آرڈر منسوخ ہو گیا۔';

  @override
  String get foodCallRestaurant => 'ریستوران کو کال کریں';

  @override
  String get foodRestaurant => 'ریستوران';

  @override
  String get foodDishes => 'ڈشز';

  @override
  String get foodWaitingRestaurant => 'ریستوران کی منظوری کا انتظار ہے۔';

  @override
  String get foodRateTitle => 'اپنے آرڈر کو ریٹ کریں';

  @override
  String get rateRestaurant => 'ریستوران';

  @override
  String get rateCourier => 'ڈیلیوری والا';

  @override
  String get rateComment => 'کچھ اور کہنا ہے؟ (اختیاری)';

  @override
  String get rateSend => 'ریٹنگ بھیجیں';

  @override
  String get rateThanks => 'ریٹنگ کا شکریہ۔';

  @override
  String get ratePickStars => 'ریستوران کے ستارے منتخب کریں۔';

  @override
  String foodRated(int stars) {
    return 'آپ نے 5 میں سے $stars ریٹنگ دی۔';
  }

  @override
  String rateStar(int stars) {
    return '$stars ستارے';
  }

  @override
  String get loadingFoodOrders => 'آپ کے آرڈرز لوڈ ہو رہے ہیں';

  @override
  String get noFoodOrdersTitle => 'ابھی کوئی آرڈر نہیں';

  @override
  String get noFoodOrdersMessage => 'آپ کے کھانے کے آرڈرز یہاں نظر آتے ہیں۔';

  @override
  String get foodOrderFood => 'کھانا آرڈر کریں';

  @override
  String get foodOrdersSignInTitle => 'اپنے آرڈرز دیکھنے کے لیے سائن ان کریں';

  @override
  String get foodOrdersSignInMessage =>
      'آپ کے آرڈرز اور وہ کہاں تک پہنچے، یہاں نظر آتا ہے۔';

  @override
  String get deskNew => 'نئے';

  @override
  String get deskPreparing => 'تیار ہو رہا ہے';

  @override
  String get deskDone => 'مکمل';

  @override
  String get deskAccepting => 'آرڈر لیے جا رہے ہیں';

  @override
  String deskPausedUntil(String time) {
    return '$time تک رکا ہوا';
  }

  @override
  String get deskClosedHours => 'اوقاتِ کار کے مطابق بند';

  @override
  String deskToday(int count, String sales) {
    return 'آج: $count آرڈر · $sales';
  }

  @override
  String get deskPause => 'نئے آرڈر روکیں';

  @override
  String get deskPauseFor => 'نئے آرڈر روکنے کی مدت';

  @override
  String get deskOpenAgain => 'دوبارہ آرڈر لیں';

  @override
  String get notRestaurantTitle => 'ہمارے ریستورانوں کے لیے';

  @override
  String get notRestaurantMessage =>
      'یہ اسکرین ان ریستورانوں کے عملے کے لیے ہے جن کی ہم ڈیلیوری کرتے ہیں۔';

  @override
  String get loadingRestaurantOrders => 'آرڈرز لوڈ ہو رہے ہیں';

  @override
  String get noRestaurantOrdersTitle => 'یہاں کوئی آرڈر نہیں';

  @override
  String get noRestaurantOrdersMessage => 'نئے آرڈر آتے ہی یہاں نظر آتے ہیں۔';

  @override
  String get deskAccept => 'قبول کریں';

  @override
  String get deskAcceptTitle => 'کتنے منٹ میں تیار ہو گا؟';

  @override
  String get deskAccepted => 'قبول ہو گیا۔ گاہک کو بتا دیا گیا۔';

  @override
  String get deskReject => 'نہیں لے سکتے';

  @override
  String get deskRejectTitle => 'آرڈر نہ لینے کی وجہ کیا ہے؟';

  @override
  String get deskRejectNote => 'گاہک کے لیے نوٹ (اختیاری)';

  @override
  String get deskRejected => 'آرڈر مسترد ہو گیا۔ گاہک کو بتا دیا گیا۔';

  @override
  String get deskMarkReady => 'ڈیلیوری والے کے لیے تیار';

  @override
  String get deskMarkedReady => 'تیار نشان زد ہو گیا۔';

  @override
  String get deskCustomer => 'گاہک';

  @override
  String get tabRide => 'سواری';

  @override
  String get tabMyRides => 'میری سواریاں';

  @override
  String get tabDriver => 'ڈرائیور';

  @override
  String get rideWhereTo => 'کہاں جانا ہے؟';

  @override
  String get ridePickup => 'پک اپ';

  @override
  String get rideDropoff => 'منزل';

  @override
  String get rideMyLocation => 'میرا مقام';

  @override
  String get rideWhen => 'کب';

  @override
  String get rideNow => 'ابھی';

  @override
  String get rideLater => 'بعد میں';

  @override
  String rideScheduledFor(String time) {
    return '$time پر پک اپ';
  }

  @override
  String get rideChooseCar => 'سواری منتخب کریں';

  @override
  String get rideSignInForFares => 'کرائے دیکھنے کے لیے سائن ان کریں۔';

  @override
  String get rideFillPlaces =>
      'اپنے مقام، میپس لنک یا نقشے سے پک اپ اور منزل طے کریں۔';

  @override
  String rideTrip(String km, int minutes) {
    return '$km کلومیٹر · تقریباً $minutes منٹ';
  }

  @override
  String get rideMeteredNote => 'حتمی کرایہ میٹر طے کرتا ہے';

  @override
  String rideSeats(int seats) {
    String _temp0 = intl.Intl.pluralLogic(
      seats,
      locale: localeName,
      other: '$seats سیٹیں',
      one: '$seats سیٹ',
    );
    return '$_temp0';
  }

  @override
  String ridePickupIn(int minutes) {
    return '$minutes منٹ دور';
  }

  @override
  String get rideNoneNearby => 'ابھی قریب کوئی گاڑی نہیں';

  @override
  String rideDiscount(String amount) {
    return 'پرومو کوڈ: $amount کی رعایت';
  }

  @override
  String ridePreviousFee(String amount) {
    return 'اس میں آپ کی پچھلی منسوخ سواری کے $amount شامل ہیں';
  }

  @override
  String get ridePromoCode => 'پرومو کوڈ (اختیاری)';

  @override
  String get rideNotes => 'ڈرائیور کے لیے نوٹ';

  @override
  String get rideCardAfter => 'سواری ختم ہونے پر کارڈ سے ادائیگی ہو گی۔';

  @override
  String get rideRequest => 'سواری منگوائیں';

  @override
  String get rideBook => 'سواری بک کریں';

  @override
  String get rideScheduled => 'بک ہو گئی';

  @override
  String get rideSearching => 'ڈرائیور تلاش ہو رہا ہے';

  @override
  String get rideAccepted => 'ڈرائیور راستے میں ہے';

  @override
  String get rideArrived => 'ڈرائیور پہنچ گیا ہے';

  @override
  String get rideInProgress => 'راستے میں';

  @override
  String get rideCompleted => 'مکمل';

  @override
  String get rideCancelled => 'منسوخ';

  @override
  String get rideNoDriver => 'کوئی ڈرائیور نہیں ملا';

  @override
  String get rideSearchingHint => 'ہم قریب ترین ڈرائیوروں سے پوچھ رہے ہیں۔';

  @override
  String get rideArrivedHint => 'آپ کا ڈرائیور پک اپ کی جگہ پر منتظر ہے۔';

  @override
  String get rideNoDriverHint =>
      'کسی ڈرائیور نے سواری نہیں لی۔ چند منٹ بعد دوبارہ کوشش کریں۔';

  @override
  String get rideTryAgain => 'دوبارہ کوشش کریں';

  @override
  String rideHeading(String reference) {
    return 'سواری $reference';
  }

  @override
  String get ridePin => 'آپ کا کوڈ';

  @override
  String get ridePinHint => 'گاڑی میں بیٹھتے وقت ڈرائیور کو یہ کوڈ بتائیں۔';

  @override
  String get rideCall => 'کال کریں';

  @override
  String rideDriverSeen(String time) {
    return '$time پر ڈرائیور کا مقام';
  }

  @override
  String get rideShare => 'سواری شیئر کریں';

  @override
  String rideShareText(String url) {
    return 'میری سواری ٹریک کریں: $url';
  }

  @override
  String get rideSos => 'ایمرجنسی';

  @override
  String get rideSosTitle => 'ایمرجنسی کال';

  @override
  String rideSosMessage(String number) {
    return '$number پر کال کریں؟ صرف ایمرجنسی میں استعمال کریں۔';
  }

  @override
  String get rideSosCall => 'ابھی کال کریں';

  @override
  String get rideCancel => 'سواری منسوخ کریں';

  @override
  String get rideCancelConfirm => 'منسوخی کی وجہ کیا ہے؟';

  @override
  String rideCancelFeeNote(String fee, int minutes) {
    return 'ڈرائیور کے قبول کرنے کے $minutes منٹ سے زیادہ بعد منسوخ کرنے پر $fee لگتے ہیں، جو اگلی سواری میں شامل ہوں گے۔';
  }

  @override
  String get rideReasonChangedPlans => 'میرا پلان بدل گیا';

  @override
  String get rideReasonDriverLate => 'ڈرائیور بہت دیر کر رہا ہے';

  @override
  String get rideReasonDriverAsked => 'ڈرائیور نے منسوخ کرنے کو کہا';

  @override
  String get rideReasonWrongPlace => 'پک اپ کی جگہ غلط ہے';

  @override
  String get rideReasonOther => 'کوئی اور وجہ';

  @override
  String get rideCancelledToast => 'سواری منسوخ ہو گئی۔';

  @override
  String rideCancelledFee(String fee) {
    return 'سواری منسوخ ہو گئی۔ $fee آپ کی اگلی سواری میں شامل ہوں گے۔';
  }

  @override
  String get rideCancelledByYou => 'آپ نے منسوخ کی';

  @override
  String get rideCancelledByCompany => 'کمپنی نے منسوخ کی';

  @override
  String rideFeeCharged(String fee) {
    return 'فیس: $fee';
  }

  @override
  String get rideFare => 'کرایہ';

  @override
  String get rideFareEstimate => 'تخمینی کرایہ';

  @override
  String get ridePaid => 'ادائیگی ہو گئی۔ شکریہ۔';

  @override
  String get rideRateTitle => 'آپ کا ڈرائیور کیسا رہا؟';

  @override
  String rideRated(int stars) {
    return 'آپ نے اپنے ڈرائیور کو 5 میں سے $stars ریٹنگ دی۔';
  }

  @override
  String get myRidesSignInTitle => 'اپنی سواریاں دیکھنے کے لیے سائن ان کریں';

  @override
  String get myRidesSignInMessage =>
      'آپ کی سواریاں اور ان کی رسیدیں یہاں نظر آتی ہیں۔';

  @override
  String get loadingRides => 'سواریاں لوڈ ہو رہی ہیں';

  @override
  String get noRidesTitle => 'ابھی کوئی سواری نہیں';

  @override
  String get noRidesMessage => 'آپ کہاں جانا چاہیں گے؟';

  @override
  String get driverTitle => 'ڈرائیور';

  @override
  String get riderView => 'مسافر ویو';

  @override
  String get driverMode => 'ڈرائیور موڈ';

  @override
  String get notDriverTitle => 'ہمارے ڈرائیوروں کے لیے';

  @override
  String get notDriverMessage =>
      'یہ اسکرین کمپنی کے ڈرائیوروں کے لیے ہے۔ کمپنی سے اپنا نمبر شامل کرنے کو کہیں۔';

  @override
  String get driverOnline => 'آن لائن';

  @override
  String get driverOfflineHint => 'سواریاں پانے کے لیے آن لائن ہوں۔';

  @override
  String driverToday(int rides, String earned) {
    String _temp0 = intl.Intl.pluralLogic(
      rides,
      locale: localeName,
      other: 'آج $rides سواریاں · $earned',
      one: 'آج $rides سواری · $earned',
      zero: 'آج ابھی کوئی سواری نہیں',
    );
    return '$_temp0';
  }

  @override
  String get driverWaiting =>
      'سواری کا انتظار ہے۔ یہ اسکرین کھلی رکھیں: آن لائن رہنے تک آپ کا مقام شیئر ہوتا ہے۔';

  @override
  String get driverSharing =>
      'جب آپ آن لائن ہوں اور یہ اسکرین کھلی ہو، تو آپ کا مقام کمپنی اور مسافر کے ساتھ شیئر ہوتا ہے۔';

  @override
  String get driverOffer => 'نئی سواری';

  @override
  String driverSecondsLeft(int seconds) {
    return '$seconds سیکنڈ';
  }

  @override
  String driverPickupKm(String km) {
    return 'پک اپ تک $km کلومیٹر';
  }

  @override
  String get driverAccept => 'قبول کریں';

  @override
  String get driverDecline => 'انکار کریں';

  @override
  String get driverOpenRide => 'میری موجودہ سواری کھولیں';

  @override
  String get driverCurrent => 'موجودہ';

  @override
  String get driverDone => 'مکمل';

  @override
  String get driverEarnings => 'کمائی';

  @override
  String get driverNoRides => 'یہاں کوئی سواری نہیں';

  @override
  String get driverNoRidesMessage => 'آپ کی لی ہوئی سواریاں یہاں نظر آتی ہیں۔';

  @override
  String get earningsToday => 'آج';

  @override
  String get earningsWeek => 'اس ہفتے';

  @override
  String get earningsMonth => 'اس مہینے';

  @override
  String get earningsRides => 'سواریاں';

  @override
  String get earningsFares => 'کرائے';

  @override
  String get earningsCash => 'وصول شدہ نقد';

  @override
  String get earningsCompany => 'کمپنی کا حصہ';

  @override
  String get earningsEarned => 'آپ کی کمائی';

  @override
  String earningsRidesCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count سواریاں',
      one: '$count سواری',
    );
    return '$_temp0';
  }

  @override
  String get driverArrived => 'پہنچ گئے';

  @override
  String get driverStart => 'سواری شروع کریں';

  @override
  String get driverEnd => 'سواری ختم کریں';

  @override
  String driverWaitingSince(String time) {
    return '$time سے منتظر';
  }

  @override
  String driverCollect(String amount) {
    return '$amount نقد وصول کریں۔';
  }

  @override
  String get driverCardRide => 'مسافر ایپ میں کارڈ سے ادائیگی کرتا ہے۔';

  @override
  String get driverRider => 'مسافر';

  @override
  String get driverPinTitle => 'مسافر کا کوڈ';

  @override
  String get driverPinHint =>
      'مسافر سے ان کی ایپ میں موجود 4 ہندسوں کا کوڈ پوچھیں۔';

  @override
  String get driverCancelTitle => 'یہ سواری منسوخ کریں؟';

  @override
  String driverNoShowAfter(int minutes) {
    return 'اگر مسافر نہ آئے تو پہنچنے کے $minutes منٹ بعد منسوخ کیا جا سکتا ہے۔ ورنہ سواری کسی اور ڈرائیور کو مل جائے گی۔';
  }

  @override
  String get driverCancelNoShowHint =>
      'مسافر نہیں آیا: کمپنی کی منسوخی فیس ان سے لی جائے گی۔';

  @override
  String get driverCantMakeIt => 'میرا آنا ممکن نہیں';

  @override
  String get driverNoShow => 'مسافر نہیں آیا';

  @override
  String get ridePayCash => 'ڈرائیور کو نقد';

  @override
  String get teachersTitle => 'اساتذہ';

  @override
  String get teachersSearch => 'اساتذہ یا مضامین تلاش کریں';

  @override
  String get teachersEmpty => 'ابھی یہاں کوئی استاد نہیں';

  @override
  String get teachersAllSubjects => 'سب';

  @override
  String get teacherFeatured => 'نمایاں';

  @override
  String teacherCourseCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count کورسز',
      one: '$count کورس',
      zero: 'ابھی کوئی کورس نہیں',
    );
    return '$_temp0';
  }

  @override
  String teacherStudentCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count طلبہ',
      one: '$count طالب علم',
    );
    return '$_temp0';
  }

  @override
  String teacherFollowerCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count فالوورز',
      one: '$count فالوور',
    );
    return '$_temp0';
  }

  @override
  String get teacherFollow => 'فالو کریں';

  @override
  String get teacherFollowing => 'فالو کر رہے ہیں';

  @override
  String teacherFollowed(String name) {
    return '$name کا نیا کورس آنے پر آپ کو خبر ملے گی۔';
  }

  @override
  String teacherCoursesTitle(String name) {
    return '$name کے کورسز';
  }

  @override
  String teacherRate(String name) {
    return '$name کو ریٹ کریں';
  }

  @override
  String get teacherRateHint => 'ریٹ کرنے کے لیے ان کے کسی کورس میں شامل ہوں۔';

  @override
  String teacherRated(String name) {
    return '$name کو ریٹ کرنے کا شکریہ!';
  }

  @override
  String get teacherYourRating => 'آپ کی ریٹنگ';

  @override
  String get teachersSeeAll => 'تمام اساتذہ دیکھیں';

  @override
  String get teachHere => 'یہاں پڑھائیں';

  @override
  String get teachIntro =>
      'اکیڈمی کو بتائیں کہ آپ کون ہیں اور کیا پڑھانا چاہیں گے۔ ان کا جواب یہاں نظر آئے گا۔';

  @override
  String get teachName => 'آپ کا نام';

  @override
  String get teachBio => 'آپ کے بارے میں';

  @override
  String get teachBioHint => 'آپ کا تجربہ، اور آپ کیا پڑھانا چاہیں گے';

  @override
  String get teachSubjects => 'مضامین';

  @override
  String get teachSubjectsHint => 'کاما سے الگ کریں، جیسے عربی، گرامر';

  @override
  String get teachSend => 'درخواست بھیجیں';

  @override
  String get teachPending =>
      'آپ کی درخواست بھیج دی گئی۔ اکیڈمی یہاں جواب دے گی۔';

  @override
  String get teachApproved =>
      'آپ اکیڈمی کے اساتذہ میں شامل ہیں۔ \"استاد\" ٹیب کھولیں۔';

  @override
  String get teachDeclined => 'اکیڈمی نے آپ کی درخواست مسترد کر دی۔';

  @override
  String teachNote(String note) {
    return 'اکیڈمی کا نوٹ: $note';
  }

  @override
  String get teachApplyAgain => 'دوبارہ درخواست دیں';

  @override
  String get tabTeacher => 'استاد';

  @override
  String teacherShare(String percent) {
    return 'آپ کا حصہ: $percent%';
  }

  @override
  String get teacherTabCourses => 'کورسز';

  @override
  String get teacherTabQuestions => 'سوالات';

  @override
  String get teacherTabEarnings => 'کمائی';

  @override
  String get teacherNewCourse => 'نیا کورس';

  @override
  String get teacherNoCourses =>
      'اپنا پہلا کورس شروع کریں، اس میں اسباق شامل کریں اور جائزے کے لیے اکیڈمی کو بھیجیں۔';

  @override
  String get stageDraft => 'ڈرافٹ';

  @override
  String get stageInReview => 'اکیڈمی کے پاس';

  @override
  String get stageReturned => 'تبدیلی درکار';

  @override
  String get stagePublished => 'شائع شدہ';

  @override
  String get stageHidden => 'پوشیدہ';

  @override
  String get courseFieldTitle => 'عنوان';

  @override
  String get courseFieldDescription => 'تفصیل';

  @override
  String courseFieldPrice(String currency) {
    return 'قیمت ($currency)';
  }

  @override
  String get courseFieldPriceHint => 'مفت کورس کے لیے 0';

  @override
  String get courseFieldLevel => 'سطح';

  @override
  String get levelBeginner => 'ابتدائی';

  @override
  String get levelIntermediate => 'درمیانی';

  @override
  String get levelAdvanced => 'اعلیٰ';

  @override
  String get courseFieldCategory => 'کیٹیگری';

  @override
  String get courseNoCategory => 'کوئی نہیں';

  @override
  String get courseCreate => 'کورس بنائیں';

  @override
  String get courseSave => 'تبدیلیاں محفوظ کریں';

  @override
  String get courseEditDetails => 'تفصیلات میں ترمیم کریں';

  @override
  String get courseAddSection => 'سیکشن شامل کریں';

  @override
  String get courseSectionTitle => 'سیکشن کا عنوان';

  @override
  String get courseAddLesson => 'سبق شامل کریں';

  @override
  String get lessonFieldTitle => 'سبق کا عنوان';

  @override
  String get lessonFieldText => 'متن (اختیاری)';

  @override
  String get lessonFieldVideo => 'ویڈیو کا پتا (YouTube، Vimeo یا کوئی لنک)';

  @override
  String get lessonPickFile => 'ویڈیو یا PDF اپ لوڈ کریں';

  @override
  String lessonUploading(int percent) {
    return 'اپ لوڈ ہو رہا ہے… $percent%';
  }

  @override
  String get lessonFieldMinutes => 'دورانیہ منٹوں میں (اختیاری)';

  @override
  String get lessonFieldPreview => 'مفت پیش منظر: شامل ہونے سے پہلے کھلتا ہے';

  @override
  String get lessonNeedsContent => 'ویڈیو، PDF یا کچھ متن شامل کریں۔';

  @override
  String get lessonFileTooBig => 'یہ فائل بہت بڑی ہے۔';

  @override
  String get lessonFileType => 'MP4، MOV یا WebM ویڈیو، یا PDF منتخب کریں۔';

  @override
  String get lessonKindVideo => 'ویڈیو';

  @override
  String get lessonKindPdf => 'PDF';

  @override
  String get lessonKindText => 'متن';

  @override
  String get lessonRemove => 'سبق ہٹائیں';

  @override
  String get courseSendForReview => 'جائزے کے لیے بھیجیں';

  @override
  String get courseSentForReview =>
      'بھیج دیا گیا۔ اکیڈمی اسے شائع کرے گی یا بتائے گی کہ کیا بدلنا ہے۔';

  @override
  String get courseInReviewNote => 'اکیڈمی اس کورس کا جائزہ لے رہی ہے۔';

  @override
  String get coursePublishedNote =>
      'طلبہ کو یہ کورس نظر آتا ہے۔ نئے اسباق فوراً لائیو ہو جاتے ہیں۔';

  @override
  String get teacherNoQuestions => 'ابھی آپ کے طلبہ کا کوئی سوال نہیں۔';

  @override
  String get questionWaiting => 'آپ کے منتظر';

  @override
  String get questionAnswered => 'جواب دیا جا چکا';

  @override
  String get periodLastMonth => 'پچھلا مہینہ';

  @override
  String get periodYear => 'اس سال';

  @override
  String teacherSold(int count, String amount) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count فروخت · $amount',
      one: '$count فروخت · $amount',
      zero: 'کچھ فروخت نہیں ہوا',
    );
    return '$_temp0';
  }

  @override
  String teacherRefunds(String amount) {
    return 'ریفنڈز: $amount';
  }

  @override
  String get teacherEarned => 'آپ کا حصہ';

  @override
  String get teacherPaidBy =>
      'اکیڈمی کے ادائیگی صفحے پر فروخت، ریفنڈز منہا کر کے۔ ادائیگی آپ کو اکیڈمی کرتی ہے۔';

  @override
  String get teacherEditProfile => 'اپنی پروفائل میں ترمیم کریں';

  @override
  String get teacherProfileSaved => 'محفوظ ہو گیا۔';

  @override
  String get tabSchool => 'اسکول';

  @override
  String get tabClassroom => 'کلاس روم';

  @override
  String get schoolSignInTitle => 'اپنا اسکول دیکھنے کے لیے سائن ان کریں';

  @override
  String get schoolSignInMessage =>
      'وہ موبائل نمبر استعمال کریں جو اسکول کو دیا تھا۔ والدین اپنے ہر بچے کو دیکھ سکتے ہیں۔';

  @override
  String get schoolNotMemberTitle => 'یہ نمبر اسکول کی فہرست میں نہیں';

  @override
  String get schoolNotMemberMessage =>
      'اسکول سے کہیں کہ جس نمبر سے سائن ان کیا ہے اسے شامل کرے، پھر یہ ٹیب دوبارہ کھولیں۔';

  @override
  String get schoolNoStudents => 'ابھی کوئی طالب علم نہیں';

  @override
  String get schoolNoStudentsMessage =>
      'اسکول سے کہیں کہ آپ کے بچوں کو آپ کے نمبر سے جوڑے۔';

  @override
  String get schoolForWorkersTitle => 'یہ ٹیب طلبہ اور والدین کے لیے ہے';

  @override
  String get schoolForStaffMessage =>
      'کام پر درکار ہر چیز \"عملہ\" ٹیب میں ہے: حاضری لگانا، آپ کی چھٹی، عملے کی خبریں، کیلنڈر اور لائبریری۔';

  @override
  String get schoolForTeachersMessage =>
      'کام پر درکار ہر چیز \"کلاس روم\" ٹیب میں ہے: آپ کی کلاسز، حاضری لگانا، کیلنڈر اور امتحانات۔';

  @override
  String get schoolOpenStaff => 'عملہ کھولیں';

  @override
  String get schoolOpenClassroom => 'کلاس روم کھولیں';

  @override
  String get schoolToday => 'آج';

  @override
  String schoolTodayDay(String day) {
    return 'آج، $day';
  }

  @override
  String get schoolNoLessonsToday => 'آج کوئی سبق نہیں۔';

  @override
  String get schoolEverything => 'آپ کا اسکول';

  @override
  String get schoolHomework => 'ہوم ورک';

  @override
  String get schoolGrades => 'گریڈز';

  @override
  String get schoolAttendance => 'حاضری';

  @override
  String get schoolTimetable => 'ٹائم ٹیبل';

  @override
  String get schoolFees => 'فیس';

  @override
  String get schoolNews => 'اسکول کی خبریں';

  @override
  String get schoolNoNews => 'ابھی کوئی خبر نہیں۔';

  @override
  String schoolRoom(String room) {
    return 'کمرہ $room';
  }

  @override
  String get schoolNoTimetable => 'ابھی کوئی ٹائم ٹیبل نہیں';

  @override
  String get schoolNoTimetableMessage =>
      'اسکول ہفتے کے اسباق شامل کرتا ہے؛ وہ یہاں نظر آتے ہیں۔';

  @override
  String feesDue(String amount) {
    return 'واجب الادا: $amount';
  }

  @override
  String get homeworkDue => 'کرنے کا کام';

  @override
  String get homeworkDone => 'مکمل';

  @override
  String get homeworkNoneDue => 'کرنے کو کچھ نہیں۔ شاباش!';

  @override
  String get homeworkNoneDone => 'ابھی یہاں کوئی ہوم ورک نہیں۔';

  @override
  String homeworkDueOn(String date) {
    return 'آخری تاریخ $date';
  }

  @override
  String get homeworkHandedIn => 'جمع ہو گیا';

  @override
  String get homeworkLate => 'تاخیر سے جمع ہوا';

  @override
  String get homeworkYourWork => 'جو جمع کرایا گیا';

  @override
  String get homeworkMark => 'نمبر';

  @override
  String get homeworkAnswer => 'آپ کا جواب';

  @override
  String get homeworkAddPhoto => 'تصویر کھینچیں';

  @override
  String get homeworkAddFile => 'PDF یا تصویر شامل کریں';

  @override
  String get homeworkRemoveFile => 'فائل ہٹائیں';

  @override
  String get homeworkFileType => 'تصویر (JPEG، PNG یا WebP) یا PDF بھیجیں۔';

  @override
  String get homeworkFileTooBig =>
      'یہ فائل بہت بڑی ہے: تصاویر 20 MB تک، PDF 200 MB تک۔';

  @override
  String get homeworkNeedsSomething =>
      'اپنا جواب لکھیں یا تصویر یا PDF شامل کریں۔';

  @override
  String get homeworkSend => 'جمع کرائیں';

  @override
  String get homeworkSendAgain => 'دوبارہ جمع کرائیں';

  @override
  String get homeworkSent => 'جمع ہو گیا۔ استاد کو اب نظر آ رہا ہے۔';

  @override
  String get gradesNone => 'ابھی کوئی گریڈ نہیں';

  @override
  String get gradesNoneMessage =>
      'اساتذہ کے درج کرنے پر اسکور یہاں نظر آتے ہیں۔';

  @override
  String get gradesComing => 'آنے والا';

  @override
  String get assessmentExam => 'امتحان';

  @override
  String get assessmentQuiz => 'کوئز';

  @override
  String get assessmentAssignment => 'اسائنمنٹ';

  @override
  String attendanceSince(String date) {
    return '$date سے';
  }

  @override
  String get attendanceNone =>
      'کوئی غیر حاضری یا تاخیر نہیں۔ ایسے ہی جاری رکھیں!';

  @override
  String get attendancePresent => 'حاضر';

  @override
  String get attendanceAbsent => 'غیر حاضر';

  @override
  String get attendanceLate => 'تاخیر';

  @override
  String get attendanceExcused => 'رخصت';

  @override
  String get feesNone => 'کوئی فیس نہیں';

  @override
  String get feesNoneMessage =>
      'اسکول کی شامل کردہ فیس یہاں نظر آتی ہے، ہر ادائیگی کی رسید کے ساتھ۔';

  @override
  String get feesStillDue => 'ابھی باقی';

  @override
  String get feesPayAtSchool =>
      'اسکول میں ادائیگی کریں؛ ادائیگی رسید کے ساتھ یہاں نظر آئے گی۔';

  @override
  String get feeDue => 'واجب الادا';

  @override
  String feeDueOn(String date) {
    return 'آخری تاریخ $date';
  }

  @override
  String get feePaid => 'ادا شدہ';

  @override
  String feePaidOn(String date) {
    return '$date کو ادا کیا گیا';
  }

  @override
  String feePay(String amount) {
    return '$amount ادا کریں';
  }

  @override
  String get feePaidThanks => 'ادائیگی ہو گئی۔ رسید یہاں ہے۔';

  @override
  String get feeReceipt => 'رسید';

  @override
  String get classroomNotTeacher => 'اسکول کے اساتذہ کے لیے';

  @override
  String get classroomNotTeacherMessage =>
      'اسکول اپنے اساتذہ کے نمبر شامل کرتا ہے؛ وہ ان سے سائن ان کرتے ہیں اور ان کی کلاسز یہاں نظر آتی ہیں۔';

  @override
  String get classroomClasses => 'آپ کی کلاسز';

  @override
  String get classroomNoClasses =>
      'ابھی کوئی کلاس نہیں: اسکول آپ کو اپنے ٹائم ٹیبل میں شامل کرتا ہے۔';

  @override
  String get classroomYourClass => 'آپ کی کلاس';

  @override
  String classroomStudents(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count طلبہ',
      one: '$count طالب علم',
    );
    return '$_temp0';
  }

  @override
  String get classroomTakeAttendance => 'حاضری';

  @override
  String get classroomWrite => 'کلاس کو لکھیں';

  @override
  String classroomWriteTo(String name) {
    return '$name کو لکھیں';
  }

  @override
  String get classroomAssessments => 'امتحانات اور اسکور';

  @override
  String get classroomGiveHomework => 'ہوم ورک دیں';

  @override
  String get classroomNoHomework => 'ابھی کوئی ہوم ورک نہیں دیا گیا۔';

  @override
  String get classroomNewAssessment => 'نیا امتحان یا کوئز';

  @override
  String get classroomNoAssessments => 'ابھی کوئی امتحان یا کوئز نہیں۔';

  @override
  String classroomHandedIn(int done, int total, int marked) {
    return '$total میں سے $done جمع · $marked چیک ہو گئے';
  }

  @override
  String classroomScored(int count, String max) {
    return '$count کے نمبر لگے · کل $max میں سے';
  }

  @override
  String classroomOutOf(String max) {
    return '$max میں سے';
  }

  @override
  String get classroomSubject => 'مضمون';

  @override
  String get classroomTitle => 'عنوان';

  @override
  String get classroomInstructions => 'ہدایات (اختیاری)';

  @override
  String get classroomDue => 'آخری تاریخ';

  @override
  String get classroomDate => 'تاریخ';

  @override
  String get classroomChooseDay => 'منتخب کریں';

  @override
  String get classroomFullMark => 'کل نمبر';

  @override
  String get classroomGive => 'دیں';

  @override
  String get classroomAdd => 'شامل کریں';

  @override
  String get classroomHomeworkMissing =>
      'مضمون منتخب کریں، عنوان لکھیں اور آخری دن چنیں۔';

  @override
  String get classroomHomeworkGiven =>
      'دے دیا گیا۔ کلاس اور ان کے گھر والوں کو بتا دیا گیا۔';

  @override
  String get classroomAssessmentMissing =>
      'مضمون منتخب کریں، اور عنوان، کل نمبر اور دن لکھیں۔';

  @override
  String get classroomMessage => 'پیغام';

  @override
  String get classroomMessageMissing => 'عنوان اور پیغام لکھیں۔';

  @override
  String get classroomMessageSent =>
      'کلاس اور ان کے گھر والوں کو بھیج دیا گیا۔';

  @override
  String classroomAttendanceOf(String name) {
    return 'حاضری: $name';
  }

  @override
  String get classroomNotTaken =>
      'ابھی حاضری نہیں لی گئی: تبدیل کرنے تک سب حاضر ہیں۔';

  @override
  String get classroomNoStudents => 'اس کلاس میں ابھی کوئی طالب علم نہیں۔';

  @override
  String get classroomSaveAttendance => 'حاضری محفوظ کریں';

  @override
  String get classroomAttendanceSaved =>
      'محفوظ ہو گیا۔ غیر حاضر یا تاخیر سے آنے والوں کے گھر والوں کو بتا دیا گیا۔';

  @override
  String get classroomNotHandedIn => 'جمع نہیں ہوا';

  @override
  String get classroomMarkHint => 'جیسے 9/10، A یا بہترین';

  @override
  String get classroomFeedback => 'رائے (اختیاری)';

  @override
  String get classroomMarkMissing => 'نمبر لکھیں۔';

  @override
  String get classroomSaveScores => 'اسکور محفوظ کریں';

  @override
  String get classroomScoresSaved =>
      'محفوظ ہو گیا۔ طلبہ اور گھر والوں کو نئے اسکور بتا دیے گئے۔';

  @override
  String classroomScoreRange(String max) {
    return 'اسکور 0 سے $max تک ہوتا ہے۔';
  }

  @override
  String taxiNearby(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'آپ کے قریب $count ٹیکسیاں',
      one: 'آپ کے قریب $count ٹیکسی',
      zero: 'آپ کے قریب کوئی خالی ٹیکسی نہیں',
    );
    return '$_temp0';
  }

  @override
  String taxiNearest(int minutes) {
    return 'قریب ترین $minutes منٹ دور';
  }

  @override
  String get taxiWhereFrom => 'کہاں سے؟';

  @override
  String taxiFrom(String place) {
    return 'کہاں سے: $place';
  }

  @override
  String taxiTo(String place) {
    return 'کہاں تک: $place';
  }

  @override
  String taxiRequestType(String type) {
    return '$type منگوائیں';
  }

  @override
  String taxiArrivingIn(int minutes) {
    return '$minutes منٹ میں پہنچ رہا ہے';
  }

  @override
  String get taxiLive => 'لائیو';

  @override
  String get taxiAvailable => 'درخواستوں کے لیے دستیاب';

  @override
  String get taxiSearchHint => 'کوئی جگہ تلاش کریں';

  @override
  String get taxiSearchNone => 'کوئی جگہ نہیں ملی۔ دوسرے الفاظ آزمائیں۔';

  @override
  String get taxiChooseOnMap => 'نقشے پر منتخب کریں';

  @override
  String get taxiOnMap => 'نقشے پر پن کیا گیا';

  @override
  String get taxiPlaceFailed =>
      'یہ جگہ استعمال نہیں ہو سکتی۔ کوئی اور منتخب کریں۔';

  @override
  String get assignmentTitle => 'اسائنمنٹ';

  @override
  String assignmentOutOf(int points) {
    return '$points پوائنٹس میں سے';
  }

  @override
  String assignmentPassScore(int points) {
    return 'کامیابی کا اسکور: $points';
  }

  @override
  String get assignmentWaiting => 'جمع ہو گیا۔ استاد کے گریڈ کا انتظار ہے۔';

  @override
  String get assignmentReturned =>
      'استاد نے واپس بھیجا ہے۔ تبدیلی کریں اور دوبارہ جمع کرائیں۔';

  @override
  String assignmentGraded(int score, int max) {
    return 'گریڈ ملا: $max میں سے $score';
  }

  @override
  String get assignmentBelowPass => 'کامیابی کے اسکور سے کم۔';

  @override
  String get assignmentFeedback => 'استاد کا نوٹ';

  @override
  String get liveClass => 'لائیو کلاس';

  @override
  String get liveClasses => 'لائیو کلاسز';

  @override
  String get liveUpcoming => 'آنے والی';

  @override
  String get livePast => 'پچھلی';

  @override
  String get liveNow => 'ابھی جاری';

  @override
  String get liveEnded => 'یہ لائیو کلاس ختم ہو چکی ہے۔';

  @override
  String get liveJoin => 'لائیو کلاس میں شامل ہوں';

  @override
  String get liveJoinSoon => 'شروع ہونے سے 15 منٹ پہلے شامل ہوا جا سکتا ہے۔';

  @override
  String get liveStartsSoon => 'جلد شروع ہو رہی ہے۔ ابھی شامل ہوں۔';

  @override
  String get liveRecording => 'ریکارڈنگ دیکھیں';

  @override
  String get liveNone => 'کوئی آنے والی لائیو کلاس نہیں۔';

  @override
  String get liveNonePast => 'ابھی کوئی پچھلی لائیو کلاس نہیں۔';

  @override
  String get lockedPreviousNotDone =>
      'پہلے کورس میں اس سے پہلے والی چیز مکمل کریں۔';

  @override
  String get lockedAccessEnded => 'اس کورس تک آپ کی رسائی ختم ہو گئی ہے۔';

  @override
  String get afterPrevious => 'پچھلے کے بعد';

  @override
  String get shortAnswerHint => 'اپنا جواب لکھیں';

  @override
  String get quizReviewTitle => 'آپ کے جوابات';

  @override
  String quizReviewYours(String answer) {
    return 'آپ کا جواب: $answer';
  }

  @override
  String quizReviewRight(String answer) {
    return 'درست جواب: $answer';
  }

  @override
  String get quizReviewNone => 'کوئی جواب نہیں';

  @override
  String get quizReviewCorrect => 'درست';

  @override
  String get quizReviewWrong => 'غلط';

  @override
  String get mapNotShown => 'نقشہ دستیاب نہیں';

  @override
  String get placesHome => 'گھر';

  @override
  String get placesWork => 'دفتر';

  @override
  String get placesAddHome => 'گھر کا پتا شامل کریں';

  @override
  String get placesAddWork => 'دفتر کا پتا شامل کریں';

  @override
  String get placesSetHome => 'اپنے گھر کا پتا طے کریں';

  @override
  String get placesSetWork => 'اپنے دفتر کا پتا طے کریں';

  @override
  String get placesRecent => 'حالیہ';

  @override
  String get placesNoSearch => 'محفوظ جگہ، اپنا مقام یا میپس لنک منتخب کریں۔';

  @override
  String get placeFromLink => 'میپس لنک سے';

  @override
  String get rideAdjustPickup => 'نقشے پر پک اپ درست کریں';

  @override
  String get rideConfirmPickup => 'پک اپ کی تصدیق کریں';

  @override
  String get rideMovePin => 'نقشہ اپنے پک اپ تک لے جائیں';

  @override
  String rideCarsNearby(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'آپ کے قریب $count گاڑیاں',
      one: 'آپ کے قریب $count گاڑی',
      zero: 'آپ کے قریب کوئی خالی گاڑی نہیں',
    );
    return '$_temp0';
  }

  @override
  String taxiDropoffIn(int minutes) {
    return '$minutes منٹ میں منزل پر';
  }

  @override
  String get rideReceipt => 'رسید';

  @override
  String get navigateWith => 'راستہ دکھانے والی ایپ';

  @override
  String get navigateButton => 'راستہ دیکھیں';

  @override
  String get navigateToPickup => 'پک اپ کا راستہ دیکھیں';

  @override
  String get navigateToDropoff => 'منزل کا راستہ دیکھیں';

  @override
  String trackingOnTheWayFrom(String place) {
    return '$place سے آپ کی طرف آ رہا ہے';
  }

  @override
  String trackingArrivesIn(int minutes) {
    return 'تقریباً $minutes منٹ میں پہنچے گا';
  }

  @override
  String get certificatePdf => 'PDF ڈاؤن لوڈ کریں';

  @override
  String get certificateShare => 'سرٹیفکیٹ شیئر کریں';

  @override
  String certificateShareText(String course, String url) {
    return '$course کا میرا سرٹیفکیٹ: $url';
  }

  @override
  String cohortStarts(String cohort, String date) {
    return '$cohort · آغاز $date';
  }

  @override
  String get teacherTabGrading => 'گریڈنگ';

  @override
  String get gradingToGrade => 'چیک کرنا باقی';

  @override
  String get gradingGraded => 'چیک شدہ';

  @override
  String get gradingNone => 'چیک کرنے کو کچھ نہیں۔ شاباش!';

  @override
  String get gradingNoneGraded => 'ابھی کچھ چیک نہیں ہوا۔';

  @override
  String get gradingSentBackLabel => 'واپس بھیجا گیا';

  @override
  String gradingScore(int max) {
    return 'اسکور ($max میں سے)';
  }

  @override
  String get gradingNote => 'طالب علم کے لیے نوٹ';

  @override
  String get gradingSave => 'گریڈ محفوظ کریں';

  @override
  String get gradingSendBack => 'دوبارہ کوشش کے لیے واپس بھیجیں';

  @override
  String get gradingSaved =>
      'گریڈ دے دیا گیا۔ طالب علم کو ایپ میں نظر آ رہا ہے۔';

  @override
  String get gradingSentBack => 'طالب علم کو واپس بھیج دیا گیا۔';

  @override
  String get gradingNeedsNote => 'واپس بھیجنے سے پہلے لکھیں کہ کیا بدلنا ہے۔';

  @override
  String gradingScoreRange(int max) {
    return '0 سے $max تک اسکور لکھیں۔';
  }

  @override
  String get reportCard => 'رپورٹ کارڈ';

  @override
  String reportPeriod(String from, String to) {
    return '$from سے $to تک';
  }

  @override
  String get reportOverall => 'مجموعی';

  @override
  String reportAttendance(int present, int absent, int late, int excused) {
    return 'حاضری: $present حاضر، $absent غیر حاضر، $late تاخیر، $excused رخصت۔';
  }

  @override
  String get reportCardNone => 'اس ٹرم میں ابھی کوئی اسکور نہیں۔';

  @override
  String get classGradebook => 'گریڈ بک';

  @override
  String get gradebookNone => 'اس کلاس میں ابھی کوئی طالب علم نہیں۔';

  @override
  String get gradebookStudent => 'طالب علم';

  @override
  String get gradebookAbsent => 'غیر حاضر';

  @override
  String get liveCalendar => 'کیلنڈر';

  @override
  String get liveNoneThisDay => 'اس دن کوئی لائیو کلاس نہیں۔';

  @override
  String liveClassesCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count لائیو کلاسز',
      one: '$count لائیو کلاس',
    );
    return '$_temp0';
  }

  @override
  String get calendarPrevious => 'پچھلا مہینہ';

  @override
  String get calendarNext => 'اگلا مہینہ';

  @override
  String couponSaves(String discount, String total) {
    return '$discount کی رعایت: آپ $total ادا کریں گے۔';
  }

  @override
  String get couponContinue => 'کوپن کے ساتھ جاری رکھیں';

  @override
  String get couponWithout => 'کوپن کے بغیر جاری رکھیں';

  @override
  String get schoolCalendar => 'کیلنڈر';

  @override
  String get schoolExams => 'امتحانات';

  @override
  String get schoolBehaviour => 'رویہ';

  @override
  String get calendarMonth => 'مہینہ';

  @override
  String get calendarList => 'فہرست';

  @override
  String get calendarNothingThisDay => 'اس دن کچھ نہیں';

  @override
  String get calendarNothingAhead => 'آنے والے ہفتوں میں کیلنڈر پر کچھ نہیں';

  @override
  String get calendarAllDay => 'پورا دن';

  @override
  String get calendarDayOff => 'اسکول بند';

  @override
  String get calendarExamDays => 'امتحان کے دن';

  @override
  String get calendarExam => 'امتحان';

  @override
  String get calendarStaffOnly => 'عملہ';

  @override
  String calendarDays(String from, String to) {
    return '$from سے $to تک';
  }

  @override
  String calendarItems(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count آئٹمز',
      one: '$count آئٹم',
    );
    return '$_temp0';
  }

  @override
  String get examsComing => 'آنے والے';

  @override
  String get examsDone => 'ختم';

  @override
  String get examsNone => 'ابھی ٹائم ٹیبل پر کوئی امتحان نہیں';

  @override
  String get examsNoneMessage =>
      'اسکول امتحانات کا ٹائم ٹیبل یہاں شائع کرتا ہے۔';

  @override
  String examTime(String starts, String ends, int minutes) {
    return '$starts–$ends · $minutes منٹ';
  }

  @override
  String get behaviourPoints => 'پوائنٹس';

  @override
  String get behaviourMerits => 'شاباشیاں';

  @override
  String get behaviourNotes => 'نوٹس';

  @override
  String get behaviourNone => 'ابھی کوئی شاباشی یا نوٹ نہیں';

  @override
  String get behaviourFromSchool => 'اسکول کی طرف سے';

  @override
  String behaviourPointsValue(String points) {
    return '$points پوائنٹس';
  }

  @override
  String get behaviourWrite => 'شاباشی یا نوٹ لکھیں';

  @override
  String behaviourFor(String name) {
    return '$name کے لیے';
  }

  @override
  String get behaviourCategory => 'کیٹیگری';

  @override
  String get behaviourNoteHint => 'گھر والوں کے لیے نوٹ (اختیاری)';

  @override
  String get behaviourSaved =>
      'محفوظ ہو گیا۔ گھر والوں کو ایپ میں نظر آ رہا ہے۔';

  @override
  String get behaviourChooseCategory => 'کیٹیگری منتخب کریں';

  @override
  String get behaviourTakeBack => 'واپس لیں';

  @override
  String get behaviourTakenBack => 'واپس لے لیا گیا';

  @override
  String get behaviourLatest => 'تازہ ترین';

  @override
  String get behaviourNoCategories =>
      'اسکول نے ابھی رویے کی کیٹیگریز طے نہیں کیں';

  @override
  String classroomDayOff(String title) {
    return 'اسکول بند: $title۔ اس دن کسی کو غیر حاضری کی اطلاع نہیں دی جاتی۔';
  }

  @override
  String get schoolBus => 'اسکول بس';

  @override
  String get busMorningTrip => 'صبح کا ٹرپ';

  @override
  String get busAfternoonTrip => 'دوپہر کا ٹرپ';

  @override
  String busRouteLine(String route, String plate) {
    return '$route · $plate';
  }

  @override
  String busYourStop(String stop, String time) {
    return 'اسٹاپ: $stop، $time بجے';
  }

  @override
  String get busNotStarted => 'بس ابھی روانہ نہیں ہوئی۔';

  @override
  String get busOnTheWay => 'راستے میں';

  @override
  String busEtaMinutes(int minutes, String stop) {
    return '$stop تک تقریباً $minutes منٹ';
  }

  @override
  String get busWaitingPosition => 'بس کے مقام کا انتظار ہے…';

  @override
  String get busEnded => 'یہ ٹرپ ختم ہو گیا ہے۔';

  @override
  String busOnSince(String time) {
    return '$time سے بس میں';
  }

  @override
  String busGotOffAt(String time) {
    return '$time پر اترے';
  }

  @override
  String get busAbsentToday => 'اس ٹرپ پر غیر حاضر نشان زد';

  @override
  String busNoTrips(String name) {
    return '$name کے لیے کوئی بس نہیں';
  }

  @override
  String busNoTripsMessage(String name) {
    return 'اسکول نے $name کو کسی بس روٹ میں شامل نہیں کیا۔';
  }

  @override
  String get busStops => 'اسٹاپس';

  @override
  String get busDutyTitle => 'بس ڈیوٹی';

  @override
  String get busDutySubtitle => 'آپ کے روٹ اور آج کے ٹرپ';

  @override
  String get busDriver => 'ڈرائیور';

  @override
  String get busSupervisor => 'نگران';

  @override
  String busStudents(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count طلبہ',
      one: '$count طالب علم',
    );
    return '$_temp0';
  }

  @override
  String get busStart => 'شروع کریں';

  @override
  String get busOpenTrip => 'کھولیں';

  @override
  String get busDone => 'ختم';

  @override
  String get busWaitingDriver => 'یہ ٹرپ ڈرائیور شروع کرتا ہے۔';

  @override
  String get busNoRoutes => 'کوئی بس روٹ نہیں';

  @override
  String get busNoRoutesMessage =>
      'آپ اسکول کی کوئی بس نہیں چلاتے اور نہ اس کی نگرانی کرتے ہیں۔';

  @override
  String get busSharing =>
      'یہ اسکرین کھلی رہنے تک آپ کا فون بس کا مقام شیئر کرتا ہے۔';

  @override
  String get busLocationOff => 'لوکیشن آن کریں تاکہ گھر والے بس دیکھ سکیں۔';

  @override
  String get busMarkOn => 'آن';

  @override
  String get busMarkOff => 'آف';

  @override
  String get busMarkAbsent => 'غیر حاضر';

  @override
  String busCounts(int boarded, int off, int absent, int riders) {
    return '$boarded سوار · $off اترے · $absent غیر حاضر · کل $riders';
  }

  @override
  String get busEndTrip => 'ٹرپ ختم کریں';

  @override
  String get busEndTitle => 'ٹرپ ختم کریں؟';

  @override
  String get busEndMessage => 'گھر والوں کو نقشے پر بس نظر آنا بند ہو جائے گی۔';

  @override
  String busTripTitle(String route, String trip) {
    return '$route · $trip';
  }

  @override
  String get libraryTitle => 'لائبریری';

  @override
  String get librarySearchHint => 'عنوان، مصنف یا ISBN';

  @override
  String get libraryAll => 'سب';

  @override
  String libraryAvailable(int count) {
    return 'شیلف پر $count';
  }

  @override
  String get libraryAllOut => 'تمام کاپیاں جاری ہو چکی ہیں';

  @override
  String get libraryEbook => 'ای بک';

  @override
  String get libraryNoBooks => 'کوئی کتاب نہیں ملی';

  @override
  String get libraryNoBooksMessage =>
      'کوئی اور عنوان، مصنف یا کیٹیگری آزمائیں۔';

  @override
  String get libraryBorrowed => 'ادھار لی گئی کتابیں';

  @override
  String libraryShelf(String shelf) {
    return 'شیلف $shelf';
  }

  @override
  String libraryCopies(int available, int copies) {
    return '$copies میں سے $available شیلف پر';
  }

  @override
  String get libraryRead => 'ای بک پڑھیں';

  @override
  String get libraryReserve => 'ریزرو کریں';

  @override
  String get libraryReserveFor => 'کس کے لیے ریزرو کریں';

  @override
  String libraryReservedReady(String date) {
    return '$date تک لائبریری میں آپ کے لیے رکھی گئی ہے۔';
  }

  @override
  String get libraryReservedWaiting =>
      'ریزرو ہو گئی۔ کاپی آپ کے لیے رکھے جانے پر آپ کو بتایا جائے گا۔';

  @override
  String libraryHoldReady(String name, String date) {
    return '$date تک $name کے لیے رکھی گئی';
  }

  @override
  String libraryHoldWaiting(String name) {
    return '$name کو کاپی کا انتظار ہے';
  }

  @override
  String get libraryCancelHold => 'ریزرویشن منسوخ کریں';

  @override
  String get libraryOutNow => 'اس وقت آپ کے پاس';

  @override
  String libraryDue(String date) {
    return 'واپسی کی تاریخ $date';
  }

  @override
  String libraryOverdue(String date) {
    return '$date سے تاخیر';
  }

  @override
  String get libraryReservedSection => 'ریزرو شدہ';

  @override
  String get libraryReturned => 'پہلے واپس کی گئیں';

  @override
  String libraryReturnedOn(String date) {
    return '$date کو واپس ہوئی';
  }

  @override
  String get libraryNoLoans => 'کوئی کتاب ادھار نہیں';

  @override
  String get libraryNoLoansMessage =>
      'لائبریری کے کاؤنٹر سے دی گئی کتابیں اپنی واپسی کی تاریخوں کے ساتھ یہاں نظر آتی ہیں۔';

  @override
  String libraryLoanDays(int days) {
    return 'کتابیں $days دن کے لیے دی جاتی ہیں۔';
  }

  @override
  String get libraryAbout => 'کتاب کے بارے میں';

  @override
  String get schoolMessages => 'پیغامات';

  @override
  String get schoolMessagesWithTeachers => 'اپنے اساتذہ کے ساتھ';

  @override
  String get schoolMessagesWithFamilies => 'اپنی کلاسز کے گھر والوں کے ساتھ';

  @override
  String get schoolMessagesOff =>
      'آپ کے اسکول نے اساتذہ اور گھر والوں کے درمیان پیغامات آن نہیں کیے۔';

  @override
  String get schoolMessagesOffice => 'اسکول انتظامیہ';

  @override
  String get schoolMessagesOfficeHint => 'اسکول کو کسی بھی وقت لکھیں۔';

  @override
  String get schoolMessagesTeachers => 'اساتذہ';

  @override
  String get schoolMessagesFamilies => 'والدین اور طلبہ';

  @override
  String schoolMessagesParentOf(String names) {
    return '$names کے والدین';
  }

  @override
  String get schoolMessagesClassTeacher => 'کلاس ٹیچر';

  @override
  String get schoolMessagesTeacherFirst =>
      'پہلے استاد لکھتے ہیں؛ پھر جواب دیا جا سکتا ہے۔';

  @override
  String schoolMessagesHours(String days, String from, String to) {
    return 'پیغامات $days کو، $from سے $to تک بھیجے جا سکتے ہیں۔';
  }

  @override
  String schoolMessagesOpensAt(String when) {
    return '$when کو دوبارہ لکھا جا سکتا ہے۔';
  }

  @override
  String get schoolMessagesClosed => 'اسکول نے یہ گفتگو بند کر دی۔';

  @override
  String get schoolMessagesNotAllowed =>
      'اسکول فی الحال یہاں پیغامات کی اجازت نہیں دیتا۔';

  @override
  String get schoolMessagesTextOnly =>
      'اسکول صرف ٹیکسٹ پیغامات کی اجازت دیتا ہے۔';

  @override
  String get schoolMessagesAdminReads => 'اسکول انتظامیہ یہ گفتگو پڑھ سکتی ہے۔';

  @override
  String get schoolMessagesPrivate =>
      'یہ گفتگو نجی ہے: اسکول اسے صرف تب پڑھتا ہے جب اس کا کوئی پیغام رپورٹ ہو۔';

  @override
  String get schoolMessagesNone => 'ابھی لکھنے کے لیے کوئی نہیں۔';

  @override
  String get schoolMessagesWriteClass => 'پوری کلاس کو لکھیں';

  @override
  String classMessageTitle(String name) {
    return '$name کو لکھیں';
  }

  @override
  String get classMessageTo => 'بھیجیں بنام';

  @override
  String get classMessageParents => 'والدین';

  @override
  String get classMessageStudents => 'طلبہ';

  @override
  String get classMessageFamilies => 'والدین اور طلبہ';

  @override
  String get classMessageHint =>
      'ہر ایک کو الگ الگ ملتا ہے، اور ان کے جواب صرف آپ تک آتے ہیں۔';

  @override
  String classMessageSent(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count لوگوں کو بھیج دیا گیا۔',
      one: '$count شخص کو بھیج دیا گیا۔',
    );
    return '$_temp0';
  }

  @override
  String classMessageNotInApp(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count لوگوں نے ابھی ایپ میں سائن ان نہیں کیا۔',
      one: '$count شخص نے ابھی ایپ میں سائن ان نہیں کیا۔',
    );
    return '$_temp0';
  }

  @override
  String get classMessageMissing => 'پہلے پیغام لکھیں۔';

  @override
  String get checkinTitle => 'حاضری لگائیں';

  @override
  String get checkinButton => 'آمد درج کریں';

  @override
  String get checkoutButton => 'روانگی درج کریں';

  @override
  String get checkinCardTitle => 'آج اسکول میں';

  @override
  String get checkinStateNotYet => 'ابھی آمد درج نہیں';

  @override
  String get checkinStateIn => 'آمد درج ہو گئی';

  @override
  String get checkinStateLeft => 'روانگی درج ہو گئی';

  @override
  String get checkinStateAbsent => 'غیر حاضر';

  @override
  String get checkinStateExcused => 'رخصت';

  @override
  String get checkinStateLeave => 'چھٹی پر';

  @override
  String get checkinStateOff => 'اسکول کا دن نہیں';

  @override
  String checkinInAt(String time) {
    return 'آمد $time';
  }

  @override
  String checkinOutAt(String time) {
    return 'روانگی $time';
  }

  @override
  String get checkinLate => 'تاخیر';

  @override
  String get checkinLeftEarly => 'جلدی چلے گئے';

  @override
  String checkinTimes(String starts, String ends, String late) {
    return '$starts–$ends · $late کے بعد تاخیر';
  }

  @override
  String get checkinCodeLabel => 'گیٹ کا کوڈ';

  @override
  String get checkinCodeHint =>
      'گیٹ پر اسکول کی اسکرین پر نظر آنے والے چھ ہندسے';

  @override
  String get checkinWithLocation => 'میرا مقام استعمال کریں';

  @override
  String get checkinBothNote =>
      'آپ کا اسکول گیٹ کا کوڈ اور آپ کا مقام مانگتا ہے۔';

  @override
  String get checkinLocating => 'آپ کا مقام معلوم کیا جا رہا ہے…';

  @override
  String get checkinLocationOff => 'آمد درج کرنے کے لیے فون کی لوکیشن آن کریں۔';

  @override
  String get checkinLocationDenied =>
      'آمد درج کرنے کے لیے ایپ کو اپنا مقام استعمال کرنے دیں۔';

  @override
  String get checkinLocationFailed =>
      'آپ کا مقام معلوم نہیں ہو سکا۔ دوبارہ کوشش کریں۔';

  @override
  String checkinDoneOnTime(String time) {
    return 'آمد $time پر درج ہوئی، وقت پر۔';
  }

  @override
  String checkinDoneLate(String time) {
    return 'آمد $time پر درج ہوئی: تاخیر۔';
  }

  @override
  String checkinDoneOut(String time) {
    return 'روانگی $time پر درج ہوئی۔';
  }

  @override
  String checkinDoneEarly(String time) {
    return 'روانگی $time پر درج ہوئی، دن ختم ہونے سے پہلے۔';
  }

  @override
  String get checkinMonth => 'اس مہینے';

  @override
  String get checkinCountPresent => 'حاضر';

  @override
  String get checkinCountAbsent => 'غیر حاضر';

  @override
  String get checkinNoDays => 'اس مہینے ابھی اسکول کا کوئی دن نہیں۔';

  @override
  String checkinCorrected(String reason) {
    return 'اسکول نے درست کیا: $reason';
  }

  @override
  String get checkinOff => 'آپ کا اسکول ایپ میں حاضری نہیں لیتا۔';

  @override
  String get checkinNotSchoolDay => 'آج آپ کے اسکول کے دنوں میں شامل نہیں۔';

  @override
  String get checkinAtGate => 'گیٹ پر';

  @override
  String get tabStaff => 'عملہ';

  @override
  String get staffNotStaff => 'اسکول کے عملے کے لیے';

  @override
  String get staffNotStaffMessage =>
      'اسکول اپنے عملے کے نمبر شامل کرتا ہے؛ وہ ان سے سائن ان کرتے ہیں اور ان کا کام یہاں نظر آتا ہے۔';

  @override
  String get staffWork => 'آپ کا کام';

  @override
  String staffDays(String days) {
    return 'دن: $days';
  }

  @override
  String staffHours(String starts, String ends) {
    return 'اوقات: $starts–$ends';
  }

  @override
  String get staffDuties => 'ذمہ داریاں';

  @override
  String get staffLeave => 'چھٹی کی درخواستیں';

  @override
  String get staffNews => 'عملے کی خبریں';

  @override
  String get staffNoNews => 'ابھی عملے کی کوئی خبر نہیں۔';

  @override
  String get leaveAsk => 'چھٹی مانگیں';

  @override
  String get leaveKind => 'چھٹی کی قسم';

  @override
  String get leaveSick => 'بیماری';

  @override
  String get leaveAnnual => 'سالانہ';

  @override
  String get leaveOther => 'دیگر';

  @override
  String get leaveFirstDay => 'پہلا دن';

  @override
  String get leaveLastDay => 'آخری دن';

  @override
  String get leaveNote => 'نوٹ (اختیاری)';

  @override
  String get leaveAddPhoto => 'دستاویز کی تصویر';

  @override
  String get leaveAddFile => 'PDF';

  @override
  String get leaveSend => 'درخواست بھیجیں';

  @override
  String get leaveSent => 'بھیج دی گئی۔ اسکول ایپ میں جواب دے گا۔';

  @override
  String get leaveNone => 'ابھی چھٹی کی کوئی درخواست نہیں۔';

  @override
  String leaveDays(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count دن',
      one: '$count دن',
    );
    return '$_temp0';
  }

  @override
  String get leavePending => 'منتظر';

  @override
  String get leaveApproved => 'منظور';

  @override
  String get leaveRefused => 'نامنظور';

  @override
  String get leaveCancelled => 'واپس لے لی گئی';

  @override
  String get leaveWithdraw => 'واپس لیں';

  @override
  String leaveSchoolNote(String note) {
    return 'اسکول: $note';
  }

  @override
  String leaveDates(String from, String to) {
    return '$from – $to';
  }

  @override
  String get leaveDatesOrder => 'آخری دن پہلے دن کے برابر یا اس کے بعد ہو۔';

  @override
  String get classroomSyllabus => 'سلیبس';

  @override
  String get syllabusNone => 'اس کلاس کا ابھی کوئی سلیبس نہیں';

  @override
  String get syllabusNoneMessage =>
      'اسکول ہر مضمون کا سلیبس لکھتا ہے۔ لکھنے کے بعد وہ یہاں نظر آتا ہے۔';

  @override
  String syllabusCovered(int covered, int total, int percent) {
    return '$total میں سے $covered مکمل ($percent%)';
  }

  @override
  String syllabusPlanned(int percent) {
    return 'منصوبہ: آج تک $percent%';
  }

  @override
  String syllabusBehind(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'منصوبے سے $count اسباق پیچھے',
      one: 'منصوبے سے $count سبق پیچھے',
    );
    return '$_temp0';
  }

  @override
  String get syllabusOnPlan => 'منصوبے کے مطابق';

  @override
  String get syllabusAhead => 'منصوبے سے آگے';

  @override
  String syllabusPlanNow(String topic) {
    return 'منصوبے کے مطابق اب: $topic';
  }

  @override
  String syllabusDays(String from, String to) {
    return '$from – $to';
  }

  @override
  String syllabusCoveredOn(String date) {
    return '$date کو مکمل ہوا';
  }

  @override
  String get syllabusNotCovered => 'ابھی مکمل نہیں ہوا';

  @override
  String get syllabusMarkCovered => 'مکمل نشان زد کریں';

  @override
  String get syllabusUnmark => 'مکمل نہیں';

  @override
  String get syllabusCoveredDay => 'مکمل ہونے کی تاریخ';

  @override
  String get syllabusNote => 'نوٹ (اختیاری)';

  @override
  String get classroomReports => 'اسکول کو رپورٹس';

  @override
  String get classroomReportsHint =>
      'آپ کے طلبہ اور کلاسز پر: ڈرافٹ، بھیجی گئی، واپس بھیجی گئی اور منظور شدہ';

  @override
  String get reportsDrafts => 'ڈرافٹ';

  @override
  String get reportsSent => 'بھیجی گئی';

  @override
  String get reportsReturned => 'واپس بھیجی گئی';

  @override
  String get reportsApproved => 'منظور شدہ';

  @override
  String get reportsNone => 'یہاں کوئی رپورٹ نہیں';

  @override
  String get reportsWrite => 'رپورٹ لکھیں';

  @override
  String get reportsTemplate => 'ٹیمپلیٹ';

  @override
  String get reportsNoTemplates => 'اسکول نے ابھی رپورٹ ٹیمپلیٹ نہیں بنائے۔';

  @override
  String get reportsClass => 'کلاس';

  @override
  String get reportsStudent => 'طالب علم';

  @override
  String get reportsSubject => 'مضمون (اختیاری)';

  @override
  String get reportsNoSubject => 'کوئی مضمون نہیں';

  @override
  String get reportsStart => 'رپورٹ شروع کریں';

  @override
  String get reportsChooseMissing =>
      'ٹیمپلیٹ، کلاس اور، طالب علم کی رپورٹ کے لیے، طالب علم منتخب کریں۔';

  @override
  String get reportsSaveDraft => 'ڈرافٹ محفوظ کریں';

  @override
  String get reportsSend => 'اسکول کو بھیجیں';

  @override
  String get reportsNoteForSchool => 'اسکول کے لیے نوٹ (اختیاری)';

  @override
  String get reportsDraftSaved => 'ڈرافٹ محفوظ ہو گیا۔';

  @override
  String get reportsSentDone => 'اسکول کو بھیج دیا گیا۔';

  @override
  String get reportsDelete => 'ڈرافٹ حذف کریں';

  @override
  String get reportsDeleteConfirm => 'یہ ڈرافٹ حذف کریں؟';

  @override
  String get reportsDeleted => 'ڈرافٹ حذف ہو گیا۔';

  @override
  String get reportsRead => 'اسکول نے پڑھ لی';

  @override
  String get reportsNotRead => 'ابھی نہیں پڑھی گئی';

  @override
  String get reportsShared => 'والدین کے ساتھ شیئر کی گئی';

  @override
  String get reportsFromSchool => 'اسکول';

  @override
  String get reportsFromYou => 'آپ';

  @override
  String get reportsComments => 'تبصرے';

  @override
  String get reportsLocked =>
      'یہ رپورٹ اسکول کے پاس ہے۔ اسکول کے واپس بھیجنے پر اسے بدلا جا سکتا ہے۔';

  @override
  String get reportsReturnedBanner =>
      'اسکول نے تبدیلیوں کے لیے یہ واپس بھیجی ہے: ان کا تبصرہ پڑھیں، رپورٹ بدلیں اور دوبارہ بھیجیں۔';

  @override
  String reportsRatingOf(int value) {
    return '5 میں سے $value';
  }

  @override
  String reportsPeriod(String from, String to) {
    return '$from – $to';
  }

  @override
  String reportsRequiredMissing(String label) {
    return 'بھیجنے سے پہلے “$label” بھریں۔';
  }

  @override
  String get schoolReports => 'اساتذہ کی رپورٹس';

  @override
  String get schoolReportsNone => 'ابھی کوئی رپورٹ شیئر نہیں ہوئی';

  @override
  String get schoolReportsNoneMessage =>
      'جب اسکول آپ کے بچے پر استاد کی رپورٹ شیئر کرے گا تو وہ یہاں نظر آئے گی۔';

  @override
  String schoolReportsBy(String name) {
    return 'منجانب $name';
  }

  @override
  String get schoolReportsParentsOnly =>
      'اسکول یہ رپورٹس طالب علم کے والدین کے ساتھ شیئر کرتا ہے۔';

  @override
  String get syllabusSaved => 'محفوظ ہو گیا۔';

  @override
  String get bundles => 'بنڈلز';

  @override
  String bundleCourseCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count کورسز',
      one: '$count کورس',
    );
    return '$_temp0';
  }

  @override
  String bundleInsteadOf(String price) {
    return '$price کے بجائے';
  }

  @override
  String get bundlePrice => 'بنڈل کی قیمت';

  @override
  String get bundleBuy => 'بنڈل خریدیں';

  @override
  String get bundleCoursesIn => 'اس بنڈل کے کورسز';

  @override
  String bundleOwnedSome(int count) {
    return 'ان میں سے $count کورسز آپ کے پاس پہلے ہی ہیں: وہ آپ کے ہی رہیں گے، بنڈل باقی کورسز شامل کرتا ہے۔';
  }

  @override
  String get bundleOwned => 'اس بنڈل کا ہر کورس آپ کے پاس ہے۔';

  @override
  String get bundleEnrolled => 'آپ بنڈل کے ہر کورس میں شامل ہیں۔ پڑھائی مبارک!';

  @override
  String get bundleMyCourses => '\"میرے کورسز\" پر جائیں';

  @override
  String get bundleAlsoIn => 'بنڈل میں بھی شامل';

  @override
  String get bundleNotSold => 'یہ بنڈل ایپ میں نہیں خریدا جا سکتا۔';

  @override
  String get loadingBundle => 'بنڈل لوڈ ہو رہا ہے…';

  @override
  String get couponFree => 'کوپن سے یہ مفت ہو جاتا ہے: کچھ ادا نہیں کرنا۔';

  @override
  String get couponEnrollFree => 'مفت اندراج کریں';

  @override
  String get attemptAwaitingResults => 'نتائج امتحان بند ہونے کے بعد';

  @override
  String get learningPaths => 'سیکھنے کے راستے';

  @override
  String get noLearningPaths => 'ابھی سیکھنے کا کوئی راستہ نہیں';

  @override
  String pathProgress(int done, int total) {
    return '$total میں سے $done کورسز مکمل';
  }

  @override
  String get pathInOrder => 'یہ کورسز اسی ترتیب سے کریں';

  @override
  String get pathLocked => 'پچھلے کورس کے بعد کھلے گا';

  @override
  String get courseDoneLabel => 'مکمل';

  @override
  String get prerequisitesTitle => 'پہلے یہ کورسز مکمل کریں';

  @override
  String get prerequisitesHint =>
      'انہیں مکمل کرنے کے بعد اندراج کیا جا سکتا ہے۔';

  @override
  String finalScore(int score) {
    return 'آخری اسکور: $score%';
  }

  @override
  String finalScoreNeeded(int score, int min) {
    return 'آخری اسکور: $score% · مکمل کرنے کے لیے $min% درکار';
  }

  @override
  String get achievementsTitle => 'پوائنٹس اور بیجز';

  @override
  String pointsCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count پوائنٹس',
      one: '$count پوائنٹ',
    );
    return '$_temp0';
  }

  @override
  String streakDays(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count دن کا تسلسل',
      one: '$count دن کا تسلسل',
    );
    return '$_temp0';
  }

  @override
  String bestStreak(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'بہترین تسلسل: $count دن',
      one: 'بہترین تسلسل: $count دن',
    );
    return '$_temp0';
  }

  @override
  String get badgesTitle => 'بیجز';

  @override
  String get badgeNotYet => 'ابھی نہیں';

  @override
  String get badgeFirstLesson => 'پہلا سبق';

  @override
  String get badgeFirstQuiz => 'پہلا کوئز کامیاب';

  @override
  String get badgePerfectQuiz => 'کامل کوئز';

  @override
  String get badgeFirstAssignment => 'پہلا اسائنمنٹ';

  @override
  String get badgeStreak7 => '7 دن کا تسلسل';

  @override
  String get badgeCourseCompleted => 'کورس مکمل';

  @override
  String get badgePathCompleted => 'راستہ مکمل';

  @override
  String get badgePoints500 => '500 پوائنٹس';

  @override
  String get leaderboardTitle => 'لیڈر بورڈ';

  @override
  String get leaderboardCourse => 'کورس';

  @override
  String get leaderboardCohort => 'میرا گروپ';

  @override
  String leaderboardRank(int rank, int total) {
    return '$total میں آپ #$rank پر ہیں';
  }

  @override
  String get leaderboardEmpty => 'لیڈر بورڈ پر ابھی کوئی نہیں';

  @override
  String get leaderboardPrivacy =>
      'صرف پہلا نام اور ایک ابتدائی حرف دکھایا جاتا ہے۔';

  @override
  String get leaderboardYou => 'آپ';

  @override
  String get myNotes => 'میرے نوٹس';

  @override
  String get notesTitle => 'نوٹس';

  @override
  String get notesPrivate => 'آپ کے نوٹس صرف آپ دیکھ سکتے ہیں۔';

  @override
  String get noNotes => 'ابھی کوئی نوٹ نہیں';

  @override
  String get noteHint => 'اپنے لیے نوٹ لکھیں';

  @override
  String get addNote => 'نوٹ شامل کریں';

  @override
  String noteAt(String time) {
    return '$time پر';
  }

  @override
  String get editNote => 'نوٹ میں ترمیم کریں';

  @override
  String get deleteNote => 'نوٹ حذف کریں';

  @override
  String get bookmarkLesson => 'بک مارک';

  @override
  String get removeBookmark => 'بک مارک ہٹائیں';

  @override
  String get bookmarksTitle => 'بک مارکس';

  @override
  String get lessonDiscussion => 'گفتگو';

  @override
  String discussionCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count سوالات',
      one: '$count سوال',
      zero: 'ابھی کوئی سوال نہیں',
    );
    return '$_temp0';
  }

  @override
  String get askAboutLesson => 'اس سبق کے بارے میں پوچھیں';

  @override
  String get pinnedLabel => 'پن کیا ہوا';

  @override
  String get pinQuestion => 'پن کریں';

  @override
  String get unpinQuestion => 'ان پن کریں';

  @override
  String get deleteQuestion => 'سوال حذف کریں';

  @override
  String get deleteAnswer => 'جواب حذف کریں';

  @override
  String get deleteConfirm => 'حذف کریں؟ یہ واپس نہیں ہو سکتا۔';

  @override
  String get examLabel => 'امتحان';

  @override
  String examOpensAt(String time) {
    return '$time کو کھلے گا';
  }

  @override
  String examClosesAt(String time) {
    return '$time کو بند ہو گا';
  }

  @override
  String get examNotOpen => 'یہ امتحان ابھی نہیں کھلا';

  @override
  String get examClosed => 'یہ امتحان بند ہو چکا ہے';

  @override
  String get examResume => 'امتحان پر واپس جائیں';

  @override
  String examResultsAt(String time) {
    return 'آپ کے نتائج $time کو نظر آئیں گے';
  }

  @override
  String get examTimeUp => 'وقت ختم ہو چکا تھا: آپ کے جوابات دیر سے پہنچے۔';

  @override
  String get examTimedHint => 'ایپ سے باہر جانے پر بھی وقت چلتا رہتا ہے۔';

  @override
  String get rubricTitle => 'جانچ کا معیار';

  @override
  String rubricPoints(int points, int max) {
    return '$max میں سے $points';
  }

  @override
  String rubricLevelPoints(String level, int points) {
    return '$level · $points';
  }

  @override
  String get rubricChooseAll => 'ہر معیار کے لیے ایک سطح منتخب کریں';

  @override
  String rubricTotal(int score, int max) {
    return 'اسکور: $max میں سے $score';
  }

  @override
  String tryOf(int attempt, int total) {
    return 'کوشش $attempt از $total';
  }

  @override
  String triesLeft(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count بار دوبارہ جمع کرایا جا سکتا ہے۔',
      one: '$count بار دوبارہ جمع کرایا جا سکتا ہے۔',
    );
    return '$_temp0';
  }

  @override
  String get handInAgain => 'دوبارہ جمع کرائیں';

  @override
  String get tabParent => 'سرپرست';

  @override
  String get parentNotParentTitle => 'اسکول کے والدین کے لیے';

  @override
  String get parentNotParentMessage =>
      'اسکول نے یہ نمبر والدین کے طور پر شامل نہیں کیا۔ اسکول سے کہیں کہ اسے آپ کے بچوں سے جوڑے۔';

  @override
  String get parentChildrenTitle => 'آپ کے بچے \"والدین\" ٹیب میں ہیں';

  @override
  String get parentChildrenMessage =>
      'ہر بچے کا دن، دستخط والی پرچیاں، غیر حاضری کی معذرت اور انہیں لینے کون آئے گا۔';

  @override
  String get parentOpen => '\"والدین\" ٹیب کھولیں';

  @override
  String parentDayOff(String title) {
    return 'آج اسکول بند: $title';
  }

  @override
  String parentPicksUpToday(String name) {
    return 'آج لینے آئیں گے: $name';
  }

  @override
  String get parentAtTheGate => 'گیٹ پر';

  @override
  String parentHomeworkDue(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count ہوم ورک باقی',
      one: '$count ہوم ورک باقی',
      zero: 'کوئی ہوم ورک باقی نہیں',
    );
    return '$_temp0';
  }

  @override
  String get parentLatestGrades => 'تازہ ترین گریڈز';

  @override
  String parentBehaviourPoints(int points) {
    return '$points پوائنٹس';
  }

  @override
  String get parentLibraryBooks => 'لائبریری کی کتابیں';

  @override
  String parentBookDue(String date) {
    return '$date تک واپس کریں';
  }

  @override
  String parentBookOverdue(String date) {
    return '$date سے تاخیر';
  }

  @override
  String get parentBusOnTheWay => 'بس راستے میں ہے';

  @override
  String get parentComing => 'آنے والا';

  @override
  String parentEverything(String name) {
    return '$name کے لیے سب کچھ';
  }

  @override
  String get parentSlips => 'اجازت نامے';

  @override
  String parentSlipsWaiting(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count پر دستخط باقی',
      one: '$count پر دستخط باقی',
      zero: 'دستخط کے لیے کچھ نہیں',
    );
    return '$_temp0';
  }

  @override
  String get parentExcuses => 'غیر حاضری کی معذرت';

  @override
  String get parentExcusesSubtitle => 'ایک یا کئی دن، وجہ کے ساتھ';

  @override
  String get parentPickup => 'لینے کون آتا ہے';

  @override
  String parentPickupPeople(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count لوگ',
      one: '$count شخص',
      zero: 'ابھی فہرست میں کوئی نہیں',
    );
    return '$_temp0';
  }

  @override
  String parentReportsCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count شیئر شدہ',
      one: '$count شیئر شدہ',
      zero: 'ابھی کچھ شیئر نہیں ہوا',
    );
    return '$_temp0';
  }

  @override
  String slipDue(String date) {
    return '$date تک جواب دیں';
  }

  @override
  String get slipClosed => 'بند';

  @override
  String slipFee(String note) {
    return 'فیس: $note';
  }

  @override
  String get slipYes => 'ہاں، مجھے منظور ہے';

  @override
  String get slipNo => 'نہیں';

  @override
  String slipSignedYes(String name) {
    return '$name نے ہاں میں دستخط کیے';
  }

  @override
  String slipSignedNo(String name) {
    return '$name نے انکار کیا';
  }

  @override
  String get slipNotAnswered => 'جواب نہیں دیا';

  @override
  String slipAgree(String child, String title) {
    return '$child شرکت کر سکتے ہیں: $title۔';
  }

  @override
  String slipDecline(String child, String title) {
    return '$child شرکت نہیں کریں گے: $title۔';
  }

  @override
  String get slipYourName => 'آپ کا نام';

  @override
  String get slipSign => 'دستخط کریں';

  @override
  String get slipSigned => 'دستخط ہو گئے۔ اسکول کو آپ کا جواب نظر آتا ہے۔';

  @override
  String get slipsNone => 'کوئی اجازت نامہ نہیں۔';

  @override
  String get slipNameNeeded => 'اپنے نام سے دستخط کریں۔';

  @override
  String get excuseNew => 'غیر حاضری کی معذرت کریں';

  @override
  String get excuseFirstDay => 'پہلا دن';

  @override
  String get excuseLastDay => 'آخری دن';

  @override
  String get excuseReason => 'وجہ';

  @override
  String get excuseAddPhoto => 'نوٹ کی تصویر';

  @override
  String get excuseAddFile => 'PDF';

  @override
  String get excuseSend => 'اسکول کو بھیجیں';

  @override
  String get excuseSent => 'بھیج دیا گیا۔ اسکول ایپ میں جواب دے گا۔';

  @override
  String get excuseReasonNeeded => 'وجہ لکھیں۔';

  @override
  String get excusePending => 'منتظر';

  @override
  String get excuseAccepted => 'معذرت منظور';

  @override
  String get excuseDeclined => 'قبول نہیں ہوا';

  @override
  String get excuseWithdrawn => 'واپس لے لی گئی';

  @override
  String get excuseWithdraw => 'واپس لیں';

  @override
  String get excusesNone => 'کوئی معذرت نہیں بھیجی گئی۔';

  @override
  String excuseSchoolNote(String note) {
    return 'اسکول: $note';
  }

  @override
  String pickupIntro(String name) {
    return '$name کو اسکول سے کون لے جا سکتا ہے۔ اسکول گیٹ پر یہ فہرست دیکھتا ہے۔';
  }

  @override
  String get pickupNone => 'ابھی فہرست میں کوئی نہیں۔';

  @override
  String get pickupAdd => 'کسی کو شامل کریں';

  @override
  String get pickupName => 'نام';

  @override
  String get pickupRelation => 'رشتہ';

  @override
  String get pickupPhone => 'فون';

  @override
  String get pickupPhoto => 'تصویر شامل کریں';

  @override
  String get pickupRemove => 'ہٹائیں';

  @override
  String get pickupSaved => 'محفوظ ہو گیا۔ اسکول کو فہرست نظر آتی ہے۔';

  @override
  String get pickupNameNeeded => 'ان کا نام لکھیں۔';

  @override
  String get pickupOneDay => 'صرف ایک دن کے لیے';

  @override
  String get pickupOneDayIntro =>
      'کسی دن کوئی اور لینے آئے گا؟ اسکول کو بتائیں: وہ اسے اس دن کے بورڈ پر دیکھے گا۔';

  @override
  String get pickupDay => 'دن';

  @override
  String get pickupNote => 'اسکول کے لیے نوٹ';

  @override
  String get pickupTell => 'اسکول کو بتائیں';

  @override
  String get pickupTold => 'اسکول اسے اس دن کے بورڈ پر دیکھتا ہے۔';

  @override
  String pickupNoteLine(String date, String name) {
    return '$date: $name';
  }

  @override
  String get pickupTakeBack => 'واپس لیں';

  @override
  String get staffPayslips => 'میری تنخواہ سلپس';

  @override
  String get payslipsNone =>
      'ابھی کوئی تنخواہ سلپ نہیں۔ اسکول کے حتمی کرنے پر وہ یہاں نظر آئیں گی۔';

  @override
  String get payslipsByHand =>
      'اسکول تنخواہیں خود درج کرتا ہے: وہ نقد یا بینک ٹرانسفر سے ادا کرتا ہے اور یہاں لکھ دیتا ہے۔';

  @override
  String get payslipUnpaid => 'ابھی ادا نہیں ہوئی';

  @override
  String get payslipPartPaid => 'جزوی ادا شدہ';

  @override
  String get payslipPaid => 'ادا شدہ';

  @override
  String payslipNetLine(String amount) {
    return 'خالص $amount';
  }

  @override
  String get payslipBase => 'بنیادی تنخواہ';

  @override
  String get payslipBonus => 'بونس';

  @override
  String get payslipDeduction => 'کٹوتی';

  @override
  String payslipAbsences(int count) {
    return 'غیر حاضریاں ($count)';
  }

  @override
  String payslipLateness(int count) {
    return 'تاخیر سے آمد ($count)';
  }

  @override
  String get payslipAdvance => 'واپس لی گئی پیشگی رقم';

  @override
  String get payslipGross => 'مجموعی تنخواہ';

  @override
  String get payslipDeductions => 'کٹوتیاں';

  @override
  String get payslipNet => 'خالص تنخواہ';

  @override
  String get payslipPaidSoFar => 'ادا شدہ';

  @override
  String get payslipLeft => 'ادا کرنا باقی';

  @override
  String get payslipPayments => 'ادائیگیاں';

  @override
  String payslipCash(String date) {
    return 'نقد، $date';
  }

  @override
  String payslipBank(String date) {
    return 'بینک ٹرانسفر، $date';
  }

  @override
  String payslipDays(
    int working,
    int present,
    int absent,
    int late,
    int leave,
  ) {
    return '$working کام کے دن · $present حاضر · $absent غیر حاضر · $late تاخیر · $leave چھٹی پر';
  }

  @override
  String get payslipViewPdf => 'PDF دیکھیں';

  @override
  String get payslipDownloadPdf => 'PDF ڈاؤن لوڈ کریں';

  @override
  String get payslipAdvances => 'پیشگی رقوم';

  @override
  String payslipAdvanceLine(
    String amount,
    String date,
    String instalment,
    String left,
  ) {
    return '$date کو $amount دیے گئے · ماہانہ $instalment · $left باقی';
  }

  @override
  String get uniRegister => 'ٹرم کے لیے رجسٹر کریں';

  @override
  String get uniTimetable => 'میرا ٹائم ٹیبل';

  @override
  String get uniResults => 'نتائج';

  @override
  String get uniTranscript => 'ٹرانسکرپٹ';

  @override
  String get uniStudyPlan => 'تعلیمی منصوبہ';

  @override
  String get uniGpa => 'GPA';

  @override
  String uniCreditsOf(String earned, String required) {
    return '$required میں سے $earned کریڈٹ';
  }

  @override
  String uniCredits(String credits) {
    return '$credits کریڈٹ';
  }

  @override
  String uniAdvisor(String name) {
    return 'مشیر: $name';
  }

  @override
  String get uniNoProgram =>
      'ابھی کوئی پروگرام نہیں: یونیورسٹی اسے شامل کرتی ہے۔';

  @override
  String get uniStatusDraft => 'نہیں بھیجا گیا';

  @override
  String get uniStatusSubmitted => 'آپ کے مشیر کے پاس';

  @override
  String get uniStatusApproved => 'منظور';

  @override
  String get uniStatusReturned => 'واپس بھیجا گیا';

  @override
  String uniPhaseBefore(String date) {
    return 'رجسٹریشن $date کو کھلے گی';
  }

  @override
  String uniPhaseOpen(String date) {
    return 'رجسٹریشن $date تک کھلی ہے';
  }

  @override
  String uniPhaseDrop(String date) {
    return '$date تک کورس چھوڑا جا سکتا ہے';
  }

  @override
  String get uniPhaseClosed => 'اس ٹرم کی رجسٹریشن بند ہے';

  @override
  String uniCreditsRange(String taken, String min, String max) {
    return '$taken کریڈٹ · ہر ٹرم $min سے $max';
  }

  @override
  String get uniMySections => 'میرے سیکشنز';

  @override
  String get uniOffered => 'دستیاب سیکشنز';

  @override
  String get uniAdd => 'شامل کریں';

  @override
  String get uniJoinWaitlist => 'ویٹنگ لسٹ میں شامل ہوں';

  @override
  String get uniDrop => 'چھوڑیں';

  @override
  String uniDropConfirm(String course) {
    return '$course چھوڑیں؟';
  }

  @override
  String uniSeatsLeft(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count سیٹیں باقی',
      one: '$count سیٹ باقی',
      zero: 'بھر گیا',
    );
    return '$_temp0';
  }

  @override
  String get uniEnrolPending => 'منظوری کا انتظار';

  @override
  String get uniEnrolEnrolled => 'اندراج ہو چکا';

  @override
  String get uniEnrolWaitlisted => 'ویٹنگ لسٹ';

  @override
  String get uniSubmit => 'اپنے مشیر کو بھیجیں';

  @override
  String get uniSubmitted => 'آپ کے مشیر کو بھیج دیا گیا۔';

  @override
  String uniAdvisorNote(String note) {
    return 'آپ کے مشیر: $note';
  }

  @override
  String get uniReadOnly => 'رجسٹریشن صرف طالب علم تبدیل کرتا ہے۔';

  @override
  String get uniNoSections => 'اس ٹرم میں ابھی کوئی سیکشن نہیں۔';

  @override
  String get uniNoLectures => 'اس ٹرم میں کوئی لیکچر نہیں۔';

  @override
  String get uniNoLecturesToday => 'آج کوئی لیکچر نہیں۔';

  @override
  String uniTermGpa(String gpa) {
    return 'ٹرم GPA $gpa';
  }

  @override
  String get uniCumulative => 'مجموعی GPA';

  @override
  String get uniNoResults => 'ابھی کوئی نتیجہ نہیں۔';

  @override
  String get uniOpenPdf => 'PDF کھولیں';

  @override
  String get uniPlanDone => 'مکمل';

  @override
  String get uniPlanInProgress => 'جاری';

  @override
  String get uniPlanLeft => 'باقی';

  @override
  String uniPlanCredits(
    String done,
    String inProgress,
    String left,
    String required,
  ) {
    return '$required کریڈٹ میں سے $done مکمل · $inProgress جاری · $left باقی';
  }

  @override
  String uniYear(int year) {
    return 'سال $year';
  }

  @override
  String get uniElective => 'اختیاری مضمون';

  @override
  String uniStudents(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count طلبہ',
      one: '$count طالب علم',
    );
    return '$_temp0';
  }

  @override
  String get uniAdvisees => 'میرے زیرِ مشورہ طلبہ';

  @override
  String uniAdviseesWaiting(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count رجسٹریشنز آپ کی منتظر ہیں',
      one: '$count رجسٹریشن آپ کی منتظر ہے',
      zero: 'آپ کے لیے کچھ منتظر نہیں',
    );
    return '$_temp0';
  }

  @override
  String get uniNoTeaching =>
      'اس ٹرم میں کوئی سیکشن نہیں: یونیورسٹی آپ کو لیکچرار کے طور پر شامل کرتی ہے۔';

  @override
  String get uniPublished => 'نتائج شائع ہو گئے';

  @override
  String get uniPublish => 'نتائج شائع کریں';

  @override
  String get uniPublishConfirm =>
      'طلبہ اور ان کے والدین اپنے گریڈ دیکھتے ہیں اور انہیں اطلاع دی جاتی ہے۔';

  @override
  String get uniSaveGrades => 'گریڈز محفوظ کریں';

  @override
  String get uniGradesSaved => 'گریڈز محفوظ ہو گئے۔';

  @override
  String get uniResultsPublished => 'شائع ہو گئے۔ طلبہ کو بتا دیا گیا۔';

  @override
  String get uniMark => 'نمبر (%)';

  @override
  String get uniGrade => 'گریڈ';

  @override
  String get uniNoGrade => 'کوئی گریڈ نہیں';

  @override
  String get uniApprove => 'منظور کریں';

  @override
  String get uniSendBack => 'واپس بھیجیں';

  @override
  String get uniNoteHint => 'طالب علم کے لیے نوٹ (اختیاری)';

  @override
  String get uniApproved => 'منظور ہو گیا۔ طالب علم کو بتا دیا گیا۔';

  @override
  String get uniSentBack => 'واپس بھیج دیا گیا۔ طالب علم کو بتا دیا گیا۔';

  @override
  String get uniNoAdvisees => 'اس ٹرم مشورے کے لیے کوئی طالب علم نہیں۔';

  @override
  String get uniAttendanceSaved => 'حاضری محفوظ ہو گئی۔';

  @override
  String get hubSignInIntro =>
      'جس کمپنی کے لیے ڈیلیوری کرتے ہیں اس کے شامل کردہ موبائل نمبر یا ای میل ایڈریس سے سائن ان کریں۔';

  @override
  String get hubCompaniesTitle => 'آپ کی کمپنیاں';

  @override
  String get hubCompaniesIntro =>
      'وہ کمپنی منتخب کریں جس کے لیے ابھی ڈیلیوری کر رہے ہیں۔';

  @override
  String get hubNoCompaniesTitle => 'ابھی کوئی کمپنی نہیں';

  @override
  String get hubNoCompaniesMessage =>
      'ابھی کسی کمپنی نے Yallapp Courier پر آپ کا نمبر یا ای میل کوریئر کے طور پر شامل نہیں کیا۔ جس کمپنی کے لیے ڈیلیوری کرتے ہیں اس سے شامل کرنے کو کہیں، پھر دوبارہ چیک کریں۔';

  @override
  String get hubCheckAgain => 'دوبارہ چیک کریں';

  @override
  String hubJobsWaiting(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count کام منتظر',
      one: '$count کام منتظر',
      zero: 'کوئی کام منتظر نہیں',
    );
    return '$_temp0';
  }

  @override
  String get hubOffDuty => 'ڈیوٹی سے باہر';

  @override
  String get hubPaused => 'کمپنی نے روک رکھا ہے';

  @override
  String hubPausedMessage(String company) {
    return '$company نے آپ کو بطور کوریئر روک دیا ہے۔ دوبارہ چالو کرنے کو ان سے کہیں۔';
  }

  @override
  String hubCompanyGone(String company) {
    return '$company اب آپ کی کمپنیوں میں شامل نہیں۔';
  }

  @override
  String hubSessionEnded(String company) {
    return '$company پر آپ کا سیشن ختم ہو گیا۔ فہرست سے دوبارہ کھولیں۔';
  }

  @override
  String get hubCompanyGroup => 'کمپنی';

  @override
  String get hubSwitchCompany => 'کمپنی بدلیں';

  @override
  String get hubSignOutMessage =>
      'آپ اس فون پر Yallapp Courier اور ہر کمپنی سے سائن آؤٹ ہو جائیں گے۔';

  @override
  String hubOpening(String company) {
    return '$company کھل رہی ہے…';
  }

  @override
  String get hubDeleteAccount => 'میرا Yallapp Courier اکاؤنٹ حذف کریں';

  @override
  String get hubDeleteAccountTitle => 'اپنا Yallapp Courier اکاؤنٹ حذف کریں؟';

  @override
  String get hubDeleteAccountMessage =>
      'آپ ہر فون سے سائن آؤٹ ہو جائیں گے اور ہر کمپنی پر آپ کے سیشن ختم ہو جائیں گے۔ ہر کمپنی آپ کی ڈیلیوریز کا اپنا ریکارڈ رکھتی ہے: وہاں سے ہٹانے کو کمپنی سے کہیں۔';

  @override
  String get marketDeliverTo => 'ڈیلیوری کا پتا';

  @override
  String get marketSearchHint => 'ریستوران، ڈشز یا راشن';

  @override
  String marketEta(int min, int max) {
    return '$min–$max منٹ';
  }

  @override
  String get marketFreeDelivery => 'مفت ڈیلیوری';

  @override
  String marketDeliveryFee(String fee) {
    return 'ڈیلیوری $fee';
  }

  @override
  String get marketOutsideArea => 'ڈیلیوری علاقے سے باہر';

  @override
  String get marketOutsideAreaBanner =>
      'یہ جگہ آپ کے پتے پر ڈیلیوری نہیں کرتی۔';

  @override
  String get marketOutsideAreaMessage =>
      'یہ جگہ آپ کے پتے پر ڈیلیوری نہیں کرتی۔ کوئی اور پتا منتخب کریں، یا اگر سہولت ہو تو آرڈر خود لے جائیں۔';

  @override
  String marketMinOrder(String amount) {
    return 'کم از کم $amount';
  }

  @override
  String get marketClub => 'کلب';

  @override
  String get marketClubFree => 'کلب کے ساتھ مفت';

  @override
  String get marketJoinClub => 'شامل ہوں';

  @override
  String get marketClubMember => 'آپ ممبر ہیں';

  @override
  String get marketBusy => 'مصروف';

  @override
  String marketClosedOpens(String time) {
    return 'بند · $time پر کھلے گا';
  }

  @override
  String get marketClosed => 'بند';

  @override
  String get marketOwnDelivery => 'اپنی ڈیلیوری';

  @override
  String get marketLiveTracking => 'لائیو ٹریکنگ';

  @override
  String get marketSeeAll => 'سب دیکھیں';

  @override
  String get marketOrderAgain => 'دوبارہ آرڈر کریں';

  @override
  String marketCode(String code) {
    return 'کوڈ $code';
  }

  @override
  String get marketAdd => 'شامل کریں';

  @override
  String get marketPerKg => '/ کلو';

  @override
  String get marketSoldOut => 'ختم ہو گیا';

  @override
  String marketKm(String km) {
    return '$km کلومیٹر';
  }

  @override
  String marketSearchVendor(String name) {
    return '$name میں تلاش کریں';
  }

  @override
  String get marketViewBasket => 'باسکٹ دیکھیں';

  @override
  String marketBasketItems(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count آئٹمز',
      one: '$count آئٹم',
    );
    return '$_temp0';
  }

  @override
  String get marketSupportNote =>
      'آرڈر کے بارے میں سوال ہے؟ ہماری سپورٹ ٹیم ایپ میں کسی بھی وقت جواب دیتی ہے۔';

  @override
  String get marketChoices => 'انتخاب';

  @override
  String marketRatingsCount(String count) {
    return '($count)';
  }

  @override
  String get marketAisles => 'سیکشنز';

  @override
  String get marketMenu => 'مینو';

  @override
  String get marketReviews => 'ریویوز';

  @override
  String get marketInfo => 'معلومات';

  @override
  String marketHours(String hours) {
    String _temp0 = intl.Intl.selectLogic(hours, {
      'allDay': '24 گھنٹے کھلا',
      'other': 'کھلا ہے $hours',
    });
    return '$_temp0';
  }

  @override
  String get marketNew => 'نیا';

  @override
  String get marketChooseAddress => 'اپنا پتا منتخب کریں';

  @override
  String get marketPerGram => '/ گرام';

  @override
  String get marketPerLitre => '/ لیٹر';

  @override
  String get marketKindRestaurant => 'کھانا';

  @override
  String get marketKindGrocery => 'مارکیٹ';

  @override
  String get marketKindShop => 'دکانیں';

  @override
  String marketPlaces(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count جگہیں',
      one: '$count جگہ',
    );
    return '$_temp0';
  }

  @override
  String get marketNewBasketTitle => 'نئی باسکٹ شروع کریں؟';

  @override
  String marketNewBasketMessage(String vendor) {
    return 'آپ کی باسکٹ میں $vendor کے آئٹمز ہیں۔ آرڈر ایک ہی جگہ سے ہوتا ہے، اس لیے وہ ہٹا دیے جائیں گے۔';
  }

  @override
  String get marketNewBasketConfirm => 'نئی باسکٹ';

  @override
  String get marketCheckoutTitle => 'آپ کی باسکٹ';

  @override
  String get marketEmptyBasketTitle => 'آپ کی باسکٹ خالی ہے';

  @override
  String get marketEmptyBasketMessage =>
      'کسی ریستوران یا دکان سے ڈشز یا پروڈکٹس شامل کریں۔';

  @override
  String get marketBrowse => 'دیکھیں';

  @override
  String get marketDelivery => 'ڈیلیوری';

  @override
  String get marketPickup => 'پک اپ';

  @override
  String get marketDeliverHere => 'ڈیلیوری کا پتا';

  @override
  String get marketUseMyLocation => 'میرا مقام استعمال کریں';

  @override
  String get marketAddressDetails => 'عمارت، منزل، فلیٹ، کوئی نشانی';

  @override
  String get marketNeedAddress => 'پہلے ڈیلیوری کی جگہ منتخب کریں۔';

  @override
  String get marketWhen => 'کب';

  @override
  String get marketNow => 'جتنی جلدی ہو سکے';

  @override
  String get marketLater => 'وقت طے کریں';

  @override
  String marketScheduledFor(String time) {
    return '$time کے لیے';
  }

  @override
  String get marketCoupon => 'کوپن کوڈ';

  @override
  String get marketApply => 'لگائیں';

  @override
  String get marketUseWallet => 'میرا والٹ بیلنس استعمال کریں';

  @override
  String get marketPayWith => 'ادائیگی کا طریقہ';

  @override
  String get marketPayCash => 'ڈیلیوری پر نقد';

  @override
  String get marketPayCashPickup => 'پک اپ پر نقد';

  @override
  String get marketPayCard => 'کارڈ';

  @override
  String get marketPayApplePay => 'Apple Pay';

  @override
  String get marketPayGooglePay => 'Google Pay';

  @override
  String get marketPayWallet => 'والٹ';

  @override
  String get marketNotes => 'ریستوران یا دکان کے لیے نوٹ';

  @override
  String get marketIfMissing => 'اگر دستیاب نہ ہو';

  @override
  String get marketIfMissingSimilar => 'ملتی جلتی چیز دے دیں';

  @override
  String get marketIfMissingRemove => 'ہٹا دیں';

  @override
  String marketPlaceOrder(String total) {
    return 'آرڈر دیں · $total';
  }

  @override
  String get marketPricing => 'کل رقم کا حساب ہو رہا ہے…';

  @override
  String get marketOrderSent => 'آپ کا آرڈر بھیج دیا گیا۔';

  @override
  String get marketOrderPaid =>
      'ادائیگی ہو گئی۔ آپ کا آرڈر ریستوران یا دکان کی طرف روانہ ہے۔';

  @override
  String marketOrderTitle(String reference) {
    return 'آرڈر $reference';
  }

  @override
  String get marketStatusAwaitingPayment => 'ادائیگی کا انتظار';

  @override
  String get marketStatusScheduled => 'شیڈول شدہ';

  @override
  String get marketStatusPlaced => 'ریستوران یا دکان کو بھیج دیا گیا';

  @override
  String get marketStatusAccepted => 'تیار ہو رہا ہے';

  @override
  String get marketStatusPicking => 'سامان چنا جا رہا ہے';

  @override
  String get marketStatusReady => 'تیار';

  @override
  String get marketStatusOnTheWay => 'راستے میں';

  @override
  String get marketStatusDelivered => 'پہنچا دیا گیا';

  @override
  String get marketStatusPickedUp => 'لے لیا گیا';

  @override
  String get marketStatusRejected => 'مسترد';

  @override
  String get marketStatusCancelled => 'منسوخ';

  @override
  String marketPickupCode(String code) {
    return 'پک اپ کوڈ: $code';
  }

  @override
  String get marketCancelOrder => 'آرڈر منسوخ کریں';

  @override
  String get marketPayAgain => 'ابھی ادا کریں';

  @override
  String get marketMyOrders => 'میرے آرڈرز';

  @override
  String get marketNoOrders => 'ابھی کوئی آرڈر نہیں';

  @override
  String marketTrackingCourier(String name) {
    return '$name آپ کا آرڈر لا رہے ہیں';
  }

  @override
  String marketTrackingUpdated(String time) {
    return 'اپ ڈیٹ $time';
  }

  @override
  String get marketVendorDelivers =>
      'ریستوران یا دکان یہ آرڈر خود پہنچاتی ہے۔ ہر مرحلہ یہاں نظر آئے گا۔';

  @override
  String marketArrivesAt(String time) {
    return 'تقریباً $time تک پہنچے گا';
  }

  @override
  String marketReadyAt(String time) {
    return 'تقریباً $time تک تیار';
  }

  @override
  String get marketReportProblem => 'مسئلہ رپورٹ کریں';

  @override
  String get marketViewComplaint => 'آپ کی شکایت';

  @override
  String get marketComplaintWindow =>
      'آرڈر پہنچنے کے 48 گھنٹے بعد تک مسئلہ رپورٹ کیا جا سکتا ہے۔ ہماری سپورٹ ٹیم یہیں ایپ میں جواب دیتی ہے۔';

  @override
  String marketComplaintTitle(String reference) {
    return 'شکایت $reference';
  }

  @override
  String get marketWhatHappened => 'کیا ہوا؟';

  @override
  String get marketReasonLate => 'دیر سے آیا';

  @override
  String get marketReasonMissingItems => 'کچھ چیزیں کم تھیں';

  @override
  String get marketReasonWrongItems => 'غلط چیزیں';

  @override
  String get marketReasonQuality => 'معیار ٹھیک نہیں تھا';

  @override
  String get marketReasonDamaged => 'خراب حالت میں پہنچا';

  @override
  String get marketReasonNotDelivered => 'پہنچا ہی نہیں';

  @override
  String get marketReasonChargedWrong => 'رقم غلط کاٹی گئی';

  @override
  String get marketReasonCourier => 'ڈیلیوری والے کے بارے میں';

  @override
  String get marketReasonOther => 'کوئی اور وجہ';

  @override
  String get marketWhichItems => 'کون سی چیزیں؟';

  @override
  String get marketTellUs => 'ہمیں بتائیں کیا ہوا';

  @override
  String get marketTellUsMore => 'کم از کم چند الفاظ لکھیں۔';

  @override
  String marketComplaintPhotos(int count) {
    return 'تصاویر (5 میں سے $count)';
  }

  @override
  String get marketAddPhoto => 'تصویر شامل کریں';

  @override
  String get marketPhotoType =>
      '8 MB تک کی JPEG، PNG یا WebP تصویر منتخب کریں۔';

  @override
  String get marketSendComplaint => 'سپورٹ کو بھیجیں';

  @override
  String get marketComplaintSent =>
      'بھیج دیا گیا۔ ہماری سپورٹ ٹیم یہاں جواب دے گی۔';

  @override
  String get marketComplaintOpen => 'بھیج دیا گیا';

  @override
  String get marketComplaintInReview => 'جائزہ جاری ہے';

  @override
  String get marketComplaintWaiting => 'آپ کے جواب کا انتظار';

  @override
  String get marketComplaintResolved => 'حل ہو گیا';

  @override
  String get marketComplaintRejected => 'ریفنڈ کے بغیر بند';

  @override
  String marketDecisionRefund(String amount) {
    return 'واپس کی گئی رقم $amount';
  }

  @override
  String marketDecisionPartial(String amount) {
    return 'جزوی ریفنڈ: $amount';
  }

  @override
  String marketDecisionCompensation(String amount) {
    return 'معاوضہ: $amount';
  }

  @override
  String get marketDecisionNone => 'کوئی ریفنڈ نہیں';

  @override
  String get marketDecisionToPayment => 'ادائیگی کے اسی طریقے پر واپس';

  @override
  String get marketDecisionToWallet => 'آپ کے والٹ میں شامل';

  @override
  String marketDecisionToCoupon(String code) {
    return 'کوپن کی صورت میں: $code';
  }

  @override
  String get marketWriteToSupport => 'سپورٹ کو لکھیں';

  @override
  String get marketSupport => 'سپورٹ';

  @override
  String get marketYou => 'آپ';

  @override
  String get marketComplaintClosed => 'یہ شکایت بند ہو چکی ہے۔';

  @override
  String get marketWallet => 'والٹ';

  @override
  String get marketWalletBalance => 'آپ کا بیلنس';

  @override
  String get marketWalletNote =>
      'اگلے آرڈرز پر استعمال کریں۔ نقد نہیں نکالا جا سکتا۔';

  @override
  String get marketWalletEmpty =>
      'ریفنڈز اور سپورٹ سے ملا کریڈٹ یہاں نظر آتا ہے۔';

  @override
  String marketClubJoinWith(String price) {
    return 'شامل ہوں · $price';
  }

  @override
  String get marketClubPerMonth => 'ماہانہ';

  @override
  String get marketClubPerYear => 'سالانہ';

  @override
  String marketClubActiveUntil(String date) {
    return '$date تک ممبر';
  }

  @override
  String marketClubSaved(String amount) {
    return 'اب تک بچت: $amount';
  }

  @override
  String get marketClubWaiting =>
      'ادائیگی کا انتظار ہے۔ تصدیق ہوتے ہی ممبرشپ شروع ہو گی۔';

  @override
  String get marketClubPayAgain => 'ادائیگی نہیں ہوئی۔ دوبارہ کوشش کریں۔';

  @override
  String get marketClubNoRenew =>
      'ہر مدت کی ادائیگی الگ ہوتی ہے؛ کچھ خود بخود تجدید نہیں ہوتا۔';

  @override
  String get marketClubJoined => 'کلب میں خوش آمدید۔';

  @override
  String get marketClubNone => 'اس ایپ میں ابھی کوئی کلب نہیں۔';

  @override
  String get tabSearch => 'تلاش';

  @override
  String get tabOrders => 'آرڈرز';

  @override
  String get tabClub => 'کلب';

  @override
  String get marketSearchStart =>
      'کوئی ریستوران، ڈش یا دکانوں کی کوئی چیز ڈھونڈیں۔';

  @override
  String get marketSearchTry => 'یہاں سے شروع کریں';

  @override
  String get marketSearchPlaces => 'جگہیں';

  @override
  String get marketSearchItems => 'ڈشز اور پروڈکٹس';

  @override
  String marketSearchNone(String query) {
    return '“$query” کے لیے کچھ نہیں ملا۔';
  }

  @override
  String get marketListEmptyTitle => 'ابھی آپ کے قریب یہاں کچھ نہیں';

  @override
  String get marketListEmptyMessage =>
      'کوئی اور پتا آزمائیں، یا ہوم پر سب کچھ دیکھیں۔';

  @override
  String get tabVendor => 'میرا اسٹور';

  @override
  String get tabVendorStock => 'اسٹاک';

  @override
  String get notVendorTitle => 'اسٹورز کے عملے کے لیے';

  @override
  String get notVendorMessage =>
      'اس نمبر یا ای میل سے سائن ان کریں جو ایپ کے مالک نے شامل کیا تھا۔';

  @override
  String get vendorLater => 'بعد میں';

  @override
  String get vendorPaused => 'رکا ہوا: آرڈر نہیں لیے جا رہے';

  @override
  String get vendorPauseUntilBack => 'جب تک دوبارہ آرڈر نہ لوں';

  @override
  String get vendorPauseNote => 'بعد کے آرڈر پھر بھی آتے ہیں۔';

  @override
  String get vendorNoOrdersMessage => 'نئے آرڈر آواز کے ساتھ یہاں نظر آتے ہیں۔';

  @override
  String vendorItems(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count آئٹمز',
      one: '$count آئٹم',
    );
    return '$_temp0';
  }

  @override
  String get vendorItemsTitle => 'آئٹمز';

  @override
  String vendorFor(String time) {
    return '$time کے لیے';
  }

  @override
  String vendorCollect(String amount) {
    return '$amount نقد وصول کریں';
  }

  @override
  String get vendorCustomerNotes => 'گاہک کے نوٹس';

  @override
  String get vendorDeliverTo => 'ڈیلیوری کا پتا';

  @override
  String get vendorNoContact =>
      'گاہک سے متعلق کسی بھی بات کے لیے ایپ سپورٹ کو لکھیں۔';

  @override
  String get vendorRejectOutsideArea => 'ہمارے ڈیلیوری علاقے سے باہر';

  @override
  String get vendorHandToDriver => 'ہمارے ڈرائیور کو دے دیا گیا';

  @override
  String get vendorMarkDelivered => 'پہنچا دیا گیا';

  @override
  String get vendorHandToCustomer => 'گاہک نے لے لیا';

  @override
  String get vendorHandedOver => 'آرڈر اپ ڈیٹ ہو گیا';

  @override
  String get vendorPickupCodeTitle => 'گاہک کا کوڈ';

  @override
  String get vendorPickupCode => '4 ہندسوں کا کوڈ';

  @override
  String get vendorStockSearch => 'آئٹمز تلاش کریں';

  @override
  String get vendorOutOfStockOnly => 'صرف ختم شدہ';

  @override
  String get vendorOutOfStock => 'اسٹاک ختم';

  @override
  String get vendorStockEmpty => 'کوئی آئٹم نہیں ملا';

  @override
  String get vendorPickItems => 'سامان چنیں';

  @override
  String get vendorPickAgain => 'چنا ہوا سامان تبدیل کریں';

  @override
  String get vendorPicked => 'چن لیا';

  @override
  String get vendorSubstituted => 'بدلا گیا';

  @override
  String get vendorMissing => 'موجود نہیں';

  @override
  String get vendorPickedCount => 'کتنے';

  @override
  String vendorPickedWeight(String unit) {
    return 'وزن ($unit میں)';
  }

  @override
  String vendorWeightTolerance(int percent) {
    return 'آرڈر سے $percent% تک زیادہ';
  }

  @override
  String get vendorIfMissingSimilar => 'اگر ختم ہو: ملتی جلتی چیز';

  @override
  String get vendorIfMissingChosen => 'اگر ختم ہو: گاہک کی منتخب کردہ چیز';

  @override
  String get vendorIfMissingRemove => 'اگر ختم ہو: چھوڑ دیں';

  @override
  String get vendorBringChosen => 'گاہک کی منتخب کردہ چیز لائیں۔';

  @override
  String get vendorChooseSubstitute => 'چیز منتخب کریں';

  @override
  String get vendorChangeSubstitute => 'تبدیل کریں';

  @override
  String get vendorPickSave => 'چنا ہوا سامان محفوظ کریں';

  @override
  String get vendorPickSaved => 'محفوظ ہو گیا';

  @override
  String vendorPickNeedsAmount(String item) {
    return '$item میں سے جو چنا ہے وہ لکھیں۔';
  }

  @override
  String vendorPickNeedsSubstitute(String item) {
    return '$item کی جگہ کیا لا رہے ہیں، منتخب کریں۔';
  }

  @override
  String vendorLinePicked(String amount) {
    return '$amount چنا گیا';
  }

  @override
  String vendorLineSubstituted(String item) {
    return 'اس کی جگہ: $item';
  }

  @override
  String get vendorStatementsTitle => 'حساب کے گوشوارے';

  @override
  String get vendorPreviousMonth => 'پچھلا مہینہ';

  @override
  String get vendorNextMonth => 'اگلا مہینہ';

  @override
  String vendorStatementOrders(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count آرڈرز',
      one: '$count آرڈر',
    );
    return '$_temp0';
  }

  @override
  String get vendorStatementEarns => 'آپ کی کمائی';

  @override
  String get vendorStatementCommission => 'ایپ کا کمیشن';

  @override
  String get vendorStatementDue => 'آپ کو ملنے ہیں';

  @override
  String get vendorStatementYouOwe => 'آپ پر ایپ کے واجبات';

  @override
  String get vendorStatementEmpty => 'اس مہینے کوئی پہنچایا گیا آرڈر نہیں';

  @override
  String get vendorStatementOrdersTitle => 'آرڈرز';

  @override
  String vendorStatementDueEach(String amount) {
    return 'آپ کو $amount';
  }

  @override
  String get vendorStatementAdjustments => 'ریفنڈز اور معاوضے';

  @override
  String vendorAdjustmentRefund(String reference) {
    return '$reference پر ریفنڈ';
  }

  @override
  String vendorAdjustmentCompensation(String reference) {
    return '$reference پر معاوضہ';
  }

  @override
  String get vendorPaidByYou => 'آپ نے ادا کیا';

  @override
  String get vendorPaidByApp => 'ایپ نے ادا کیا';

  @override
  String get vendorComplaintsTitle => 'شکایات';

  @override
  String get vendorComplaintsEmptyTitle => 'کوئی شکایت نہیں';

  @override
  String get vendorComplaintsEmptyMessage =>
      'ایپ سپورٹ جو شکایات آپ سے شیئر کرتی ہے وہ یہاں نظر آتی ہیں۔';

  @override
  String vendorComplaintOrder(String reference) {
    return 'آرڈر $reference';
  }

  @override
  String get schoolInStaffAppTitle => 'آپ کا کام عملے کی ایپ میں ہے';

  @override
  String get schoolInStaffAppMessage =>
      'اسکول کے اساتذہ اور عملہ اس کی عملہ ایپ استعمال کرتے ہیں۔ اسی نمبر سے اس میں سائن ان کریں۔';

  @override
  String get staffAppOnlyMessage =>
      'یہ ایپ اسکول کے اساتذہ اور عملے کے لیے ہے۔ طلبہ اور والدین اسکول کی مرکزی ایپ استعمال کرتے ہیں۔';

  @override
  String get teacherAppOnly => 'اکیڈمی کے اساتذہ کے لیے';

  @override
  String get teacherAppOnlyMessage =>
      'یہ ایپ اکیڈمی کے اساتذہ کے لیے ہے۔ طلبہ اکیڈمی کی مرکزی ایپ میں پڑھتے ہیں۔';

  @override
  String marketLateShort(int minutes) {
    return '~$minutes منٹ تاخیر';
  }

  @override
  String marketLateBanner(int minutes, String reason) {
    return 'تقریباً $minutes منٹ کی تاخیر: $reason';
  }

  @override
  String get marketLateIncluded => 'ڈیلیوری اور پک اپ کے اوقات میں یہ شامل ہے۔';

  @override
  String get marketLateDemand => 'زیادہ طلب';

  @override
  String get marketLateCouriers => 'کم کوریئر';

  @override
  String get marketLateWeather => 'موسم';

  @override
  String get vendorLate => 'تاخیر ہو رہی ہے';

  @override
  String get vendorLateTitle => 'تاخیر ہو رہی ہے؟';

  @override
  String get vendorLateText =>
      'آرڈر لیتے رہیں اور گاہکوں کو بتائیں کہ زیادہ وقت لگے گا۔ ان کے ڈیلیوری اور پک اپ اوقات میں اضافی منٹ شامل ہوں گے۔';

  @override
  String get vendorLateMinutes => 'اضافی وقت';

  @override
  String vendorLateExtra(int minutes) {
    return '+$minutes منٹ';
  }

  @override
  String get vendorLateReason => 'وجہ';

  @override
  String get vendorLateDemand => 'زیادہ طلب';

  @override
  String get vendorLateCouriers => 'کم کوریئر';

  @override
  String get vendorLateWeather => 'موسم';

  @override
  String get vendorLateOther => 'کوئی اور وجہ';

  @override
  String get vendorLateNote => 'آپ کے الفاظ (گاہک دیکھتے ہیں)';

  @override
  String get vendorLateFor => 'کتنی دیر کے لیے';

  @override
  String vendorLateForMinutes(int minutes) {
    return '$minutes منٹ';
  }

  @override
  String vendorLateForHours(int hours) {
    String _temp0 = intl.Intl.pluralLogic(
      hours,
      locale: localeName,
      other: '$hours گھنٹے',
      one: '$hours گھنٹہ',
    );
    return '$_temp0';
  }

  @override
  String get vendorLateUntilEnd => 'جب تک میں ختم نہ کروں';

  @override
  String get vendorLateSet => 'گاہکوں کو بتائیں';

  @override
  String get vendorLateEnd => 'تاخیر ختم کریں';

  @override
  String vendorLateUntil(String time) {
    return '$time تک';
  }

  @override
  String get vendorHoursTitle => 'اوقات اور چھٹیاں';

  @override
  String get vendorHoursNote =>
      'تبدیلیاں فوراً ایپ میں نظر آتی ہیں۔ ایپ کی ٹیم آپ کی تبدیلیاں دیکھتی ہے اور انہیں واپس کر سکتی ہے۔';

  @override
  String get vendorHoursWeek => 'ہر ہفتے';

  @override
  String get vendorHoursHint =>
      'دن میں دو دورانیے تک۔ جس دن کے اوقات نہ ہوں وہ بند ہے؛ جو بند ہونے کا وقت کھلنے سے پہلے ہو وہ آدھی رات کے بعد تک چلتا ہے۔';

  @override
  String get vendorHoursClosed => 'بند';

  @override
  String get vendorHoursAdd => 'اوقات شامل کریں';

  @override
  String get vendorHoursRemove => 'ہٹائیں';

  @override
  String get vendorPrepTitle => 'تیاری کا وقت';

  @override
  String get vendorPrepHint =>
      'عام طور پر ایک آرڈر میں کتنا وقت لگتا ہے۔ گاہکوں کے ڈیلیوری اور پک اپ اوقات اسی سے شروع ہوتے ہیں۔';

  @override
  String get vendorDaysOff => 'چھٹی کے دن';

  @override
  String get vendorDaysOffHint =>
      'تعطیلات اور دوسرے دن جب آپ پورا دن بند ہوں۔ گاہکوں کو آپ بند نظر آتے ہیں، اور یہ بھی کہ کب دوبارہ کھلیں گے۔';

  @override
  String get vendorDaysOffNone => 'کوئی آنے والی چھٹی نہیں۔';

  @override
  String get vendorDaysOffAdd => 'چھٹی کے دن شامل کریں';

  @override
  String get vendorHoursSave => 'محفوظ کریں';

  @override
  String get vendorHoursSaved => 'محفوظ ہو گیا۔ گاہکوں کو اب نظر آ رہا ہے۔';

  @override
  String get signInWithUsername => 'یوزر نیم';

  @override
  String get username => 'یوزر نیم';

  @override
  String get usernameHint =>
      '3 سے 30 حروف، ہندسے، نقطے یا انڈر اسکور، شروع میں حرف ہو۔';

  @override
  String get enterUsername =>
      '3 سے 30 حروف، ہندسوں، نقطوں یا انڈر اسکور پر مشتمل یوزر نیم منتخب کریں جو حرف سے شروع ہو۔';

  @override
  String get signInIntroPasswordStudio => 'اپنے پاس ورڈ سے سائن ان کریں۔';

  @override
  String get forgotPasswordTitle => 'پاس ورڈ بھول گئے؟';

  @override
  String get forgotPasswordIntro =>
      'اپنے اکاؤنٹ کا ای میل ایڈریس یا فون نمبر لکھیں۔ نیا پاس ورڈ بنانے کے لیے ہم آپ کو کوڈ بھیجیں گے۔';

  @override
  String get newPasswordTitle => 'نیا پاس ورڈ منتخب کریں';

  @override
  String get newPassword => 'نیا پاس ورڈ';

  @override
  String get confirmPassword => 'پاس ورڈ دوبارہ لکھیں';

  @override
  String get passwordsDontMatch => 'پاس ورڈ ایک جیسے نہیں۔';

  @override
  String get saveAndSignIn => 'محفوظ کریں اور سائن ان کریں';

  @override
  String get signInWithCodeInstead => 'اس کے بجائے کوڈ سے سائن ان کریں';

  @override
  String get signInWithPasswordInstead => 'اپنے پاس ورڈ سے سائن ان کریں';

  @override
  String get createAnAccount => 'اکاؤنٹ بنائیں';

  @override
  String get newHereQuestion => 'یہاں نئے ہیں؟';

  @override
  String get createAccountIntroCode =>
      'آپ کا فون نمبر یا ای میل ایڈریس چیک کرنے کے لیے ہم کوڈ بھیجیں گے، پھر آپ اپنا پاس ورڈ منتخب کریں گے۔';

  @override
  String get changePassword => 'پاس ورڈ تبدیل کریں';

  @override
  String get currentPassword => 'موجودہ پاس ورڈ';

  @override
  String get enterCurrentPassword => 'اپنا موجودہ پاس ورڈ لکھیں۔';

  @override
  String get passwordChanged =>
      'آپ کا پاس ورڈ تبدیل ہو گیا۔ آپ کے دوسرے فون سائن آؤٹ ہو گئے۔';

  @override
  String get showPassword => 'پاس ورڈ دکھائیں';

  @override
  String get hidePassword => 'پاس ورڈ چھپائیں';

  @override
  String newPasswordIntro(int min) {
    return 'کم از کم $min حروف استعمال کریں۔ آپ کے دوسرے فون سائن آؤٹ ہو جائیں گے۔';
  }

  @override
  String passwordTooShort(int min) {
    return 'کم از کم $min حروف';
  }

  @override
  String get accountMemberCard => 'ممبرشپ کارڈ';

  @override
  String accountPointsWorth(String value) {
    return '$value کے برابر';
  }

  @override
  String accountPointsToUse(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'بس $count پوائنٹس اور، پھر استعمال کر سکتے ہیں',
      one: 'بس $count پوائنٹ اور، پھر استعمال کر سکتے ہیں',
    );
    return '$_temp0';
  }

  @override
  String studioGreetingMorning(String name) {
    return 'صبح بخیر، $name';
  }

  @override
  String studioGreetingEvening(String name) {
    return 'شام بخیر، $name';
  }

  @override
  String get studioGreetingMorningAlone => 'صبح بخیر';

  @override
  String get studioGreetingEveningAlone => 'شام بخیر';

  @override
  String learningLessonOf(int current, int total) {
    return 'جاری · سبق $current از $total';
  }

  @override
  String learningMinutesLeft(int minutes) {
    return '$minutes منٹ باقی';
  }

  @override
  String get learningStreakTitle => 'سیکھنے کا تسلسل';

  @override
  String learningStreakDays(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'دن',
      one: 'دن',
    );
    return '$_temp0';
  }

  @override
  String get learningLiveTitle => 'لائیو کلاس';

  @override
  String learningLiveNow(String time) {
    return 'ابھی · $time';
  }

  @override
  String learningLiveInMinutes(int minutes, String time) {
    return '$minutes منٹ میں · $time';
  }

  @override
  String learningLiveInHours(int hours, String time) {
    return '$hours گھنٹے میں · $time';
  }

  @override
  String learningLiveOn(String day, String time) {
    return '$day · $time';
  }

  @override
  String get learningWeekTitle => 'اس ہفتے';

  @override
  String learningWeekUp(int percent) {
    return 'پچھلے ہفتے سے +$percent%';
  }

  @override
  String learningWeekDown(int percent) {
    return 'پچھلے ہفتے سے −$percent%';
  }

  @override
  String learningHoursMinutes(int hours, int minutes) {
    return '$hours گھنٹے $minutes منٹ';
  }

  @override
  String learningMinutesOnly(int minutes) {
    return '$minutes منٹ';
  }

  @override
  String learningLessonShort(int current, int total) {
    return 'سبق $current از $total';
  }

  @override
  String learningLiveAt(String time) {
    return '$time بجے لائیو';
  }

  @override
  String get learningLiveNowShort => 'ابھی لائیو';

  @override
  String get learningStreakShort => 'تسلسل';

  @override
  String itemRating(String rating) {
    return 'ریٹنگ 5 میں سے $rating';
  }

  @override
  String get exploreSearchHint => 'کورس، ہنر یا استاد';

  @override
  String get freeCourses => 'مفت';

  @override
  String get courseBadgeNew => 'نیا';

  @override
  String get courseBadgeBestseller => 'بیسٹ سیلر';

  @override
  String get certifiedCertificate => 'تصدیق شدہ سرٹیفکیٹ';

  @override
  String get aboutCourse => 'کورس کے بارے میں';

  @override
  String get courseQuestions => 'سوالات';

  @override
  String saveShare(int percent) {
    return '$percent% بچائیں';
  }

  @override
  String get joinNow => 'ابھی شامل ہوں';

  @override
  String lessonsDoneOf(int done, int total) {
    return '$total میں سے $done';
  }

  @override
  String certificatesCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count سرٹیفکیٹس',
      one: '$count سرٹیفکیٹ',
    );
    return '$_temp0';
  }

  @override
  String get certificatesReady => 'ڈاؤن لوڈ کے لیے تیار';

  @override
  String get myCoursesLearning => 'سیکھنا';

  @override
  String get myCoursesFinished => 'مکمل';

  @override
  String get myCoursesSaved => 'محفوظ شدہ';

  @override
  String statCourses(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'کورسز',
      one: 'کورس',
    );
    return '$_temp0';
  }

  @override
  String statCertificates(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'سرٹیفکیٹس',
      one: 'سرٹیفکیٹ',
    );
    return '$_temp0';
  }

  @override
  String statHours(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'گھنٹے',
      one: 'گھنٹہ',
    );
    return '$_temp0';
  }

  @override
  String get darkModeSwitch => 'ڈارک موڈ';

  @override
  String get lessonFiles => 'فائلیں';

  @override
  String get lessonOverview => 'جائزہ';

  @override
  String get upNext => 'اگلا';

  @override
  String get quizOpensAfter => 'اس سبق کے بعد کھلے گا';

  @override
  String get signInPhoneTitle => 'اپنے فون سے سائن ان کریں';

  @override
  String get signInEmailTitle => 'اپنی ای میل سے سائن ان کریں';

  @override
  String get signInCodeNote =>
      'ہم سائن ان کے لیے کوڈ بھیجتے ہیں، پاس ورڈ کی ضرورت نہیں۔';

  @override
  String get newAccountShort => 'نیا اکاؤنٹ';

  @override
  String get signInCodeShort => 'کوڈ';

  @override
  String get emailShort => 'ای میل';

  @override
  String get verificationCodeTitle => 'تصدیقی کوڈ';

  @override
  String codeSentDigits(int count, String number) {
    return 'ہم نے $number پر $count ہندسوں کا کوڈ بھیجا ہے';
  }

  @override
  String get didntGetCode => 'کوڈ نہیں ملا؟';

  @override
  String get resendCode => 'دوبارہ بھیجیں';

  @override
  String get confirmAndSignIn => 'تصدیق کریں اور سائن ان کریں';

  @override
  String get courseCartTitle => 'کارٹ';

  @override
  String courseCartCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count کورسز',
      one: '$count کورس',
    );
    return '$_temp0';
  }

  @override
  String get courseCartEmpty => 'آپ کے منتخب کردہ کورسز یہاں نظر آتے ہیں۔';

  @override
  String get subtotalShort => 'ذیلی کل';

  @override
  String payAmountSecurely(String amount) {
    return '$amount محفوظ طریقے سے ادا کریں';
  }

  @override
  String get cardAtCheckout => 'آپ کا کارڈ محفوظ چیک آؤٹ پر درج کیا جاتا ہے';

  @override
  String get chooseCard => 'کارڈ منتخب کریں';

  @override
  String get anotherCard => 'چیک آؤٹ پر کوئی اور کارڈ';

  @override
  String get webPageMediaRefused =>
      'فون کی سیٹنگز میں کیمرا اور مائیکروفون کی اجازت دیں تاکہ یہ صفحہ انہیں استعمال کر سکے۔';

  @override
  String get launchWelcome => 'خوش آمدید';

  @override
  String liveOrderPlaced(String place) {
    return 'آپ کا آرڈر $place کے پاس ہے';
  }

  @override
  String liveOrderCooking(String place, String dish) {
    return '$place میں آپ کی ڈش $dish تیار ہو رہی ہے';
  }

  @override
  String liveOrderReady(String dish) {
    return 'آپ کی ڈش $dish ڈیلیوری والے کے لیے تیار ہے';
  }

  @override
  String liveOrderOnTheWay(String dish) {
    return 'آپ کی ڈش $dish راستے میں ہے';
  }

  @override
  String liveOrderPicking(String place) {
    return '$place آپ کا آرڈر تیار کر رہا ہے';
  }

  @override
  String liveMarketReady(String place) {
    return '$place سے آپ کا آرڈر تیار ہے';
  }

  @override
  String liveMarketOnTheWay(String place) {
    return '$place سے آپ کا آرڈر راستے میں ہے';
  }

  @override
  String get liveOrderMin => 'منٹ';

  @override
  String marketMinutes(String min) {
    return '$min منٹ';
  }

  @override
  String studioTrackWaiting(String reference) {
    return '$reference کوریئر کا منتظر ہے';
  }

  @override
  String studioTrackAssigned(String reference) {
    return '$reference کو کوریئر مل گیا';
  }

  @override
  String studioTrackPickedUp(String reference) {
    return '$reference اٹھا لیا گیا';
  }

  @override
  String studioTrackOnTheWay(String reference) {
    return '$reference راستے میں ہے';
  }

  @override
  String studioTrackBringing(String courier, String place) {
    return '$courier اسے $place لا رہے ہیں';
  }

  @override
  String studioTrackTo(String place) {
    return '$place کی طرف';
  }

  @override
  String get studioTrackButton => 'ٹریک کریں';

  @override
  String studioRideArriving(int minutes) {
    return '$minutes منٹ میں پہنچ رہا ہے';
  }

  @override
  String get studioRideComing => 'آپ کا ڈرائیور آ رہا ہے';

  @override
  String get studioRideHere => 'آپ کا ڈرائیور پہنچ گیا ہے';

  @override
  String studioRideOnBoard(String place) {
    return '$place کی طرف راستے میں';
  }

  @override
  String get studioRideSearching => 'آپ کے لیے ڈرائیور تلاش ہو رہا ہے';

  @override
  String studioRideCall(String name) {
    return '$name کو کال کریں';
  }

  @override
  String studioSchoolMorning(String name) {
    return 'صبح بخیر،\n$name کے گھر والے';
  }

  @override
  String studioSchoolEvening(String name) {
    return 'شام بخیر،\n$name کے گھر والے';
  }

  @override
  String studioSchoolCheckedIn(String name, String time) {
    return '$name کی آمد $time پر';
  }

  @override
  String studioSchoolLeft(String name, String time) {
    return '$name کی روانگی $time پر';
  }

  @override
  String studioSchoolNotYet(String name) {
    return '$name ابھی اسکول نہیں پہنچے';
  }

  @override
  String studioSchoolAway(String name) {
    return '$name آج غیر حاضر ہیں';
  }

  @override
  String get studioSchoolOnTime => 'وقت پر · گیٹ';

  @override
  String get studioSchoolLate => 'تاخیر · گیٹ';

  @override
  String studioSchoolNow(String subject, String teacher) {
    return 'ابھی · $subject، $teacher کے ساتھ';
  }

  @override
  String studioSchoolNowAlone(String subject) {
    return 'ابھی · $subject';
  }

  @override
  String studioSchoolNext(String subject, String time) {
    return 'اگلا: $time پر $subject';
  }

  @override
  String studioSchoolFirst(String subject, String time) {
    return 'پہلا · $time پر $subject';
  }

  @override
  String get studioSchoolLastLesson => 'دن کا آخری سبق';

  @override
  String get studioSchoolLessonsOver => 'آج کے اسباق ختم';

  @override
  String studioSchoolLessonsEnded(String time) {
    return 'آخری سبق $time پر ختم ہوا';
  }

  @override
  String studioSchoolBusLeaves(String time) {
    return 'گھر کی بس $time پر روانہ ہو گی';
  }

  @override
  String studioSchoolBusComing(String minutes) {
    return 'بس راستے میں · $minutes منٹ';
  }

  @override
  String studioSchoolBusRoute(String route, String stop) {
    return '$route · اسٹاپ $stop';
  }

  @override
  String studioSchoolOnBus(String name) {
    return '$name بس میں ہے';
  }

  @override
  String get studioSchoolFollowBus => 'بس کو ٹریک کریں';

  @override
  String get studioSchoolMinutes => 'منٹ';

  @override
  String get studioSchoolDayOff => 'آج اسکول بند';

  @override
  String get travelTabExplore => 'دریافت کریں';

  @override
  String get travelTabStays => 'قیام';

  @override
  String get travelTabFlights => 'پروازیں';

  @override
  String get travelTabTrips => 'ٹرپس';

  @override
  String get travelTabSaved => 'محفوظ';

  @override
  String get travelTabBookings => 'بکنگز';

  @override
  String get travelTabAlerts => 'الرٹس';

  @override
  String get travelTabSearch => 'تلاش کریں';

  @override
  String get travelTabHelp => 'مدد';

  @override
  String get travelMorning => 'صبح بخیر';

  @override
  String get travelAfternoon => 'دوپہر بخیر';

  @override
  String get travelEvening => 'شام بخیر';

  @override
  String travelGreeting(String part, String name) {
    return '$part, $name';
  }

  @override
  String get travelExploreTitle => 'اگلی کہانی کہاں سے شروع ہو؟';

  @override
  String get travelHeroPhoto => 'سفر کی کوئی جگہ';

  @override
  String get travelStayFlight => 'قیام + پرواز';

  @override
  String get travelFrom => 'کہاں سے';

  @override
  String get travelTo => 'کہاں تک';

  @override
  String get travelWhereTo => 'کہاں جانا ہے؟';

  @override
  String get travelAnywhere => 'کہیں بھی';

  @override
  String get travelDates => 'تاریخیں';

  @override
  String travelDatesNights(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'تاریخیں · $count راتیں',
      one: 'تاریخیں · $count رات',
    );
    return '$_temp0';
  }

  @override
  String get travelTravellers => 'مسافر';

  @override
  String get travelGuestsLabel => 'مہمان';

  @override
  String get travelRoomsLabel => 'کمرے';

  @override
  String get travelTravellersLabel => 'مسافر';

  @override
  String get travelPeopleLabel => 'افراد';

  @override
  String get travelNightsLabel => 'راتیں';

  @override
  String get travelFindTrip => 'میرا ٹرپ ڈھونڈیں';

  @override
  String get travelSearchStays => 'قیام تلاش کریں';

  @override
  String get travelSearchFlights => 'پروازیں تلاش کریں';

  @override
  String get travelTogether => 'پرواز + ہوٹل ایک ساتھ';

  @override
  String get travelOneBooking => 'ایک بکنگ، ایک قیمت';

  @override
  String get travelTrending => 'اس مہینے کے مقبول';

  @override
  String get travelSeeAll => 'سب دیکھیں';

  @override
  String travelTripFrom(String price) {
    return 'قیام + پرواز $price سے';
  }

  @override
  String travelNightFrom(String price) {
    return 'قیام $price فی رات سے';
  }

  @override
  String travelHotelsCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count ہوٹلز',
      one: '$count ہوٹل',
    );
    return '$_temp0';
  }

  @override
  String travelAlertDropped(String route, String amount) {
    return '$route: $amount سستا ہوا';
  }

  @override
  String travelAlertNow(String price) {
    return 'آپ کا الرٹ · اب $price سے';
  }

  @override
  String get travelPriceAlerts => 'قیمت کے الرٹس';

  @override
  String get travelMember => 'ممبر';

  @override
  String travelMemberPrices(int percent) {
    return 'ممبر قیمتیں · −$percent%';
  }

  @override
  String travelMemberOff(int percent) {
    return 'ممبر قیمت · −$percent%';
  }

  @override
  String get travelMemberPrice => 'ممبر قیمت';

  @override
  String get travelStaysTitle => 'ایسی جگہ ٹھہریں';

  @override
  String get travelStaysTitleEnd => 'جو یاد رہ جائے۔';

  @override
  String get travelFlightsTitle => 'پورا آسمان،';

  @override
  String get travelFlightsTitleEnd => 'ایک تلاش میں۔';

  @override
  String get travelAll => 'سب';

  @override
  String travelFeaturedIn(String city) {
    return 'نمایاں · $city';
  }

  @override
  String travelPerNight(String price) {
    return '$price / رات';
  }

  @override
  String get travelReturn => 'آنا جانا';

  @override
  String get travelOneWay => 'صرف جانا';

  @override
  String get travelDepart => 'روانگی';

  @override
  String get travelSwap => 'ادل بدل کریں';

  @override
  String get travelDirectOnly => 'صرف براہِ راست';

  @override
  String travelAdults(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count بالغ',
      one: '$count بالغ',
    );
    return '$_temp0';
  }

  @override
  String travelAdultsEconomy(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count بالغ · اکانومی',
      one: '$count بالغ · اکانومی',
    );
    return '$_temp0';
  }

  @override
  String travelGuests(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count مہمان',
      one: '$count مہمان',
    );
    return '$_temp0';
  }

  @override
  String travelRooms(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count کمرے',
      one: '$count کمرہ',
    );
    return '$_temp0';
  }

  @override
  String travelGuestsRooms(int guests, int rooms) {
    String _temp0 = intl.Intl.pluralLogic(
      rooms,
      locale: localeName,
      other: '$guests · $rooms کمرے',
      one: '$guests · $rooms کمرہ',
    );
    return '$_temp0';
  }

  @override
  String travelPeople(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count افراد',
      one: '$count فرد',
    );
    return '$_temp0';
  }

  @override
  String travelTravellersCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count مسافر',
      one: '$count مسافر',
    );
    return '$_temp0';
  }

  @override
  String travelNights(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count راتیں',
      one: '$count رات',
    );
    return '$_temp0';
  }

  @override
  String get travelPickDates => 'قیمتیں دیکھنے کے لیے تاریخیں منتخب کریں۔';

  @override
  String get travelLess => 'کم';

  @override
  String get travelMore => 'مزید';

  @override
  String get travelDone => 'ہو گیا';

  @override
  String get travelChoose => 'منتخب کریں';

  @override
  String get travelSearchPlaces => 'شہر یا ہوائی اڈا';

  @override
  String get travelNoPlaces => 'کچھ نہیں ملا۔ کوئی اور نام آزمائیں۔';

  @override
  String get travelAmenityPool => 'سوئمنگ پول';

  @override
  String get travelAmenitySpa => 'اسپا';

  @override
  String get travelAmenityWifi => 'مفت Wi-Fi';

  @override
  String get travelAmenityBreakfast => 'ناشتہ';

  @override
  String get travelAmenityShuttle => 'ایئرپورٹ شٹل';

  @override
  String get travelAmenityGym => 'جم';

  @override
  String get travelAmenityParking => 'پارکنگ';

  @override
  String get travelAmenityBeach => 'ساحل';

  @override
  String get travelAmenityRestaurant => 'ریستوران';

  @override
  String get travelAmenityBar => 'بار';

  @override
  String get travelAmenityAirConditioning => 'ایئر کنڈیشننگ';

  @override
  String get travelAmenityFamily => 'فیملی کمرے';

  @override
  String get travelAmenityPets => 'پالتو جانوروں کی اجازت';

  @override
  String get travelAmenityAccessible => 'معذور دوست';

  @override
  String get travelAmenityKitchen => 'کچن';

  @override
  String get travelAmenityView => 'منظر';

  @override
  String get travelKindResort => 'ریزورٹ';

  @override
  String get travelKindBoutique => 'بوتیک ہوٹل';

  @override
  String get travelKindApartments => 'اپارٹمنٹس';

  @override
  String get travelKindVilla => 'ولا';

  @override
  String get travelKindHostel => 'ہاسٹل';

  @override
  String get travelKindGuesthouse => 'گیسٹ ہاؤس';

  @override
  String get travelKindHotel => 'ہوٹل';

  @override
  String get travelBoardBreakfast => 'ناشتہ شامل';

  @override
  String get travelBoardHalf => 'ہاف بورڈ';

  @override
  String get travelBoardFull => 'فل بورڈ';

  @override
  String get travelBoardAll => 'سب کچھ شامل';

  @override
  String get travelBoardRoomOnly => 'صرف کمرہ';

  @override
  String get travelStatusOnTime => 'وقت پر';

  @override
  String get travelStatusDelayed => 'تاخیر کا شکار';

  @override
  String get travelStatusBoarding => 'بورڈنگ';

  @override
  String get travelStatusDeparted => 'روانہ ہو چکی';

  @override
  String get travelStatusLanded => 'اتر چکی';

  @override
  String get travelStatusCancelled => 'منسوخ';

  @override
  String get travelStatusScheduled => 'شیڈول کے مطابق';

  @override
  String get travelRequestLate => 'دیر سے آمد';

  @override
  String get travelRequestEarly => 'جلد آمد';

  @override
  String get travelRequestHighFloor => 'اونچی منزل';

  @override
  String get travelRequestQuiet => 'پرسکون کمرہ';

  @override
  String get travelRequestPickup => 'ایئرپورٹ سے پک اپ';

  @override
  String get travelRequestTwin => 'دو الگ بیڈ';

  @override
  String get travelRequestAccessible => 'معذور دوست کمرہ';

  @override
  String travelLineNights(int count, String unit) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count راتیں × $unit',
      one: '$count رات × $unit',
    );
    return '$_temp0';
  }

  @override
  String travelLineFare(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'کرایہ · $count مسافر',
      one: 'کرایہ · $count مسافر',
    );
    return '$_temp0';
  }

  @override
  String get travelLineSeats => 'سیٹیں';

  @override
  String travelLineBags(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count اضافی بیگ',
      one: '$count اضافی بیگ',
    );
    return '$_temp0';
  }

  @override
  String travelLineMeals(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count کھانے',
      one: '$count کھانا',
    );
    return '$_temp0';
  }

  @override
  String get travelLineTransfer => 'ایئرپورٹ ٹرانسفر';

  @override
  String get travelLineTaxes => 'ٹیکس اور فیس';

  @override
  String get travelLineMember => 'ممبر قیمت';

  @override
  String get travelLineBundle => 'قیام + پرواز کی بچت';

  @override
  String get travelLineChangeFee => 'تبدیلی فیس';

  @override
  String get travelSaveHotel => 'محفوظ کریں';

  @override
  String get travelUnsave => 'محفوظ شدہ سے ہٹائیں';

  @override
  String get travelScoreExceptional => 'غیر معمولی';

  @override
  String get travelScoreSuperb => 'شاندار';

  @override
  String get travelScoreVeryGood => 'بہت اچھا';

  @override
  String get travelScoreGood => 'اچھا';

  @override
  String get travelScorePleasant => 'خوشگوار';

  @override
  String travelReviews(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count ریویوز',
      one: '$count ریویو',
    );
    return '$_temp0';
  }

  @override
  String travelStars(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count ستارے',
      one: '$count ستارہ',
    );
    return '$_temp0';
  }

  @override
  String get travelFreeCancellation => 'مفت منسوخی';

  @override
  String travelNightsTaxes(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count راتیں، ٹیکس شامل',
      one: '$count رات، ٹیکس شامل',
    );
    return '$_temp0';
  }

  @override
  String travelNightsAtHotel(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count راتیں · ادائیگی ہوٹل میں',
      one: '$count رات · ادائیگی ہوٹل میں',
    );
    return '$_temp0';
  }

  @override
  String get travelANight => 'فی رات';

  @override
  String travelStaysCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count قیام',
      one: '$count قیام',
      zero: 'کوئی قیام نہیں',
    );
    return '$_temp0';
  }

  @override
  String travelSortedBy(String sort) {
    return '$sort کے حساب سے ترتیب';
  }

  @override
  String get travelSort => 'ترتیب';

  @override
  String get travelSortRecommended => 'تجویز کردہ';

  @override
  String get travelSortPrice => 'سب سے کم قیمت';

  @override
  String get travelSortScore => 'مہمانوں کا اسکور';

  @override
  String get travelSortStars => 'ستارے';

  @override
  String get travelSuperbPlus => 'شاندار 9+';

  @override
  String get travelShowMap => 'نقشہ';

  @override
  String get travelBackToList => 'فہرست';

  @override
  String travelMapCount(int count, int nights) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count قیام · $nights راتوں کی کل قیمتیں',
      one: '$count قیام · $nights راتوں کی کل قیمت',
      zero: 'کوئی قیام نہیں',
    );
    return '$_temp0';
  }

  @override
  String travelPinNights(String price, int nights) {
    String _temp0 = intl.Intl.pluralLogic(
      nights,
      locale: localeName,
      other: '$price · $nights راتیں',
      one: '$price · $nights رات',
    );
    return '$_temp0';
  }

  @override
  String get travelView => 'دیکھیں';

  @override
  String travelPhotosCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count تصاویر',
      one: '$count تصویر',
    );
    return '$_temp0';
  }

  @override
  String travelQuoteBy(String name, String stayed) {
    return '$name · $stayed قیام کیا';
  }

  @override
  String get travelOverall => 'مجموعی';

  @override
  String get travelScoreStaff => 'عملہ';

  @override
  String get travelScoreClean => 'صفائی';

  @override
  String get travelScoreLocation => 'مقام';

  @override
  String get travelScoreValue => 'قیمت کے مقابلے میں معیار';

  @override
  String travelCheckInOut(String checkIn, String checkOut) {
    return 'چیک اِن $checkIn سے · چیک آؤٹ $checkOut تک';
  }

  @override
  String get travelChooseRoom => 'کمرہ منتخب کریں';

  @override
  String get travelChooseYourRoom => 'اپنا کمرہ منتخب کریں';

  @override
  String get travelFromANight => 'فی رات سے';

  @override
  String travelSleeps(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count افراد کی گنجائش',
      one: '$count فرد کی گنجائش',
    );
    return '$_temp0';
  }

  @override
  String travelLeftAtPrice(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'اس قیمت پر صرف $count باقی',
      one: 'اس قیمت پر صرف $count باقی',
    );
    return '$_temp0';
  }

  @override
  String get travelMostChosen => 'سب سے زیادہ منتخب';

  @override
  String get travelSoldOut => 'آپ کی تاریخوں کے لیے دستیاب نہیں';

  @override
  String get travelNoRooms => 'ان تاریخوں کے لیے کوئی کمرہ دستیاب نہیں۔';

  @override
  String get travelNonRefundable => 'ناقابلِ واپسی';

  @override
  String travelFreeCancelUntil(String day) {
    return '$day تک مفت منسوخی';
  }

  @override
  String get travelPayNowOrAtHotel => 'ابھی یا ہوٹل میں ادا کریں';

  @override
  String get travelPayAtHotel => 'ہوٹل میں ادائیگی';

  @override
  String get travelPayNow => 'ابھی ادا کریں';

  @override
  String get travelReserve => 'ریزرو کریں';

  @override
  String get travelTotalPrice => 'کل قیمت';

  @override
  String get travelNoStays => 'کوئی قیام نہیں ملا';

  @override
  String get travelNoStaysText => 'دوسری تاریخیں یا کم فلٹرز آزمائیں۔';

  @override
  String get travelNoSaved => 'ابھی کچھ محفوظ نہیں';

  @override
  String get travelNoSavedText =>
      'کسی قیام کو یہاں رکھنے کے لیے دل پر ٹیپ کریں۔';

  @override
  String get travelSavedSignIn => 'اپنے محفوظ قیام دیکھنے کے لیے سائن ان کریں';

  @override
  String get travelSavedSignInText =>
      'آپ کے محفوظ قیام ہر فون پر آپ کے ساتھ رہتے ہیں۔';

  @override
  String get travelMessageHotel => 'ہوٹل کو پیغام بھیجیں';

  @override
  String get travelDirect => 'براہِ راست';

  @override
  String travelStops(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count اسٹاپس',
      one: '$count اسٹاپ',
    );
    return '$_temp0';
  }

  @override
  String travelStopsVia(int count, String via) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count اسٹاپس · $via',
      one: '$count اسٹاپ · $via',
    );
    return '$_temp0';
  }

  @override
  String travelViaTime(String via, String time) {
    return 'بذریعہ $via · $time';
  }

  @override
  String travelDuration(int hours, String minutes) {
    return '$hours گھنٹے $minutes منٹ';
  }

  @override
  String travelBothWays(String stops) {
    return 'دونوں طرف $stops';
  }

  @override
  String get travelCalendar => 'کیلنڈر';

  @override
  String get travelPriceGraph => 'قیمت کا گراف';

  @override
  String travelReturnPricesFor(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count کے لیے آنے جانے کی قیمتیں · اکانومی',
      one: '$count کے لیے آنے جانے کی قیمتیں · اکانومی',
    );
    return '$_temp0';
  }

  @override
  String travelOneWayPricesFor(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count کے لیے صرف جانے کی قیمتیں · اکانومی',
      one: '$count کے لیے صرف جانے کی قیمتیں · اکانومی',
    );
    return '$_temp0';
  }

  @override
  String get travelPreviousMonth => 'پچھلا مہینہ';

  @override
  String get travelNextMonth => 'اگلا مہینہ';

  @override
  String get travelLowest => 'سب سے کم';

  @override
  String get travelAverage => 'اوسط';

  @override
  String get travelHigher => 'زیادہ';

  @override
  String travelLeaveInstead(String day, String saving) {
    return '$day کو روانہ ہوں اور $saving بچائیں';
  }

  @override
  String travelSameNights(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'اتنی ہی $count راتیں',
      one: 'اتنی ہی $count رات',
    );
    return '$_temp0';
  }

  @override
  String travelFromPerPerson(String price) {
    return 'فی فرد $price سے';
  }

  @override
  String get travelShowFlights => 'پروازیں دکھائیں';

  @override
  String get travelNoFlightsMonth => 'اس مہینے کوئی پرواز نہیں';

  @override
  String get travelPricesAre => 'قیمتیں';

  @override
  String get travelLow => 'کم';

  @override
  String get travelHigh => 'زیادہ';

  @override
  String get travelTypical => 'معمول کی';

  @override
  String get travelForYourDates => 'آپ کی تاریخوں کے لیے';

  @override
  String travelUsually(String from, String to) {
    return 'ان تاریخوں کے لیے عموماً $from–$to';
  }

  @override
  String get travelBest => 'بہترین';

  @override
  String get travelCheapest => 'سب سے سستی';

  @override
  String get travelFastest => 'سب سے تیز';

  @override
  String get travelTrack => 'ٹریک کریں';

  @override
  String get travelTracking => 'قیمت کم ہونے پر ہم آپ کو بتائیں گے۔';

  @override
  String get travelSignInToWatch => 'قیمتوں پر نظر رکھنے کے لیے سائن ان کریں۔';

  @override
  String get travelPerPerson => 'فی فرد';

  @override
  String get travelPerPersonReturn => 'فی فرد، آنا جانا';

  @override
  String get travelFreeChanges => 'مفت تبدیلیاں';

  @override
  String get travelCabinOnly => 'صرف کیبن بیگ';

  @override
  String travelCabinBag(int kg) {
    return 'کیبن + $kg kg بیگ';
  }

  @override
  String get travelNoFlights => 'کوئی پرواز نہیں ملی';

  @override
  String get travelNoFlightsText =>
      'دوسری تاریخیں یا کوئی اور ہوائی اڈا آزمائیں۔';

  @override
  String get travelOut => 'جانے کی پرواز';

  @override
  String get travelWifi => 'Wi-Fi';

  @override
  String get travelMeal => 'کھانا';

  @override
  String travelTerminal(String terminal) {
    return 'ٹرمینل $terminal';
  }

  @override
  String get travelChooseFare => 'اپنا کرایہ منتخب کریں';

  @override
  String get travelBestValue => 'بہترین قدر';

  @override
  String travelSeatsLeft(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count سیٹیں باقی',
      one: '$count سیٹ باقی',
    );
    return '$_temp0';
  }

  @override
  String travelCabinKg(int kg) {
    return 'کیبن بیگ $kg kg';
  }

  @override
  String travelBagsKg(int count, int kg) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count چیک اِن بیگ · ہر ایک $kg kg',
      one: '$count چیک اِن بیگ · $kg kg',
    );
    return '$_temp0';
  }

  @override
  String get travelNoCheckedBag => 'کوئی چیک اِن بیگ نہیں';

  @override
  String travelChangeFor(String fee) {
    return '$fee میں تبدیلی';
  }

  @override
  String get travelNoChanges => 'تبدیلی ممکن نہیں';

  @override
  String get travelFullRefund => 'مکمل ریفنڈ';

  @override
  String get travelRefundAtFee => 'فیس کے ساتھ ریفنڈ';

  @override
  String get travelNoRefund => 'کوئی ریفنڈ نہیں';

  @override
  String get travelAnySeat => 'کوئی بھی سیٹ شامل';

  @override
  String get travelStandardSeat => 'عام سیٹ شامل';

  @override
  String get travelSeatAtFee => 'سیٹ فیس کے ساتھ';

  @override
  String travelFareTravellers(String fare, int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$fare · $count مسافر',
      one: '$fare · $count مسافر',
    );
    return '$_temp0';
  }

  @override
  String get travelChooseSeats => 'سیٹیں منتخب کریں';

  @override
  String get travelContinue => 'جاری رکھیں';

  @override
  String get travelChooseFlightFirst => 'پہلے پرواز منتخب کریں';

  @override
  String travelSeatsOn(String route) {
    return 'سیٹیں · $route';
  }

  @override
  String get travelSeatsAtAirport =>
      'اس پرواز پر سیٹیں ہوائی اڈے پر دی جاتی ہیں';

  @override
  String get travelFree => 'خالی';

  @override
  String get travelTaken => 'بھری ہوئی';

  @override
  String travelExtraLegroom(String price) {
    return 'پاؤں کی زیادہ جگہ · $price';
  }

  @override
  String travelSeatTaken(String id) {
    return '$id، بھری ہوئی';
  }

  @override
  String travelSeatExtra(String id) {
    return '$id، پاؤں کی زیادہ جگہ';
  }

  @override
  String travelSeatFee(String price) {
    return 'اس کرائے پر سیٹ چننے کی قیمت $price ہے';
  }

  @override
  String get travelSeatsNext =>
      'یہ چھوڑا جا سکتا ہے: سیٹیں چیک اِن پر دی جاتی ہیں۔';

  @override
  String get travelBagsMeals => 'بیگ اور کھانا';

  @override
  String get travelBagsMealsText => 'ابھی شامل کریں، ہوائی اڈے سے کم قیمت پر۔';

  @override
  String get travelExtraBags => 'اضافی چیک اِن بیگ';

  @override
  String travelExtraBagsText(int legs) {
    String _temp0 = intl.Intl.pluralLogic(
      legs,
      locale: localeName,
      other: 'ہر پرواز کے لیے، فی بیگ',
      one: 'پرواز کے لیے، فی بیگ',
    );
    return '$_temp0';
  }

  @override
  String get travelMeals => 'کھانے';

  @override
  String travelMealsText(int legs) {
    String _temp0 = intl.Intl.pluralLogic(
      legs,
      locale: localeName,
      other: 'ہر پرواز پر گرم کھانا',
      one: 'پرواز پر گرم کھانا',
    );
    return '$_temp0';
  }

  @override
  String get travelAtAirport => 'ہوائی اڈے پر';

  @override
  String get travelNoTripFlight =>
      'ان تاریخوں پر کوئی پرواز نہیں۔ دوسری تاریخیں آزمائیں۔';

  @override
  String get travelNoTripStay =>
      'ان تاریخوں پر اس شہر میں کوئی قیام دستیاب نہیں۔';

  @override
  String get travelWatchTrip => 'اس ٹرپ کی قیمت پر نظر رکھیں';

  @override
  String get travelOnePrice => 'ایک قیمت';

  @override
  String travelOnePriceText(int count, int nights) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count مسافر · پروازیں، $nights راتوں کا قیام اور ٹیکس',
      one: '$count مسافر · پروازیں، $nights راتوں کا قیام اور ٹیکس',
    );
    return '$_temp0';
  }

  @override
  String travelSave(String amount) {
    return '$amount بچائیں';
  }

  @override
  String get travelChange => 'تبدیل کریں';

  @override
  String travelBagIncluded(int kg) {
    return '$kg kg بیگ شامل';
  }

  @override
  String get travelStay => 'قیام';

  @override
  String get travelTransfer => 'ایئرپورٹ ٹرانسفر';

  @override
  String travelTotalFor(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count مسافروں کے لیے کل',
      one: '$count مسافر کے لیے کل',
    );
    return '$_temp0';
  }

  @override
  String get travelReserveTrip => 'ٹرپ ریزرو کریں';

  @override
  String get travelConfirmPay => 'تصدیق کریں اور ادا کریں';

  @override
  String get travelSecureCheckout => 'محفوظ چیک آؤٹ';

  @override
  String get travelGuest => 'مہمان';

  @override
  String get travelTravellersAsPassport => 'مسافر، پاسپورٹ کے مطابق';

  @override
  String get travelSavedTraveller => 'محفوظ ہو گیا';

  @override
  String travelFirstName(int n) {
    return 'پہلا نام (مسافر $n)';
  }

  @override
  String get travelLastName => 'آخری نام';

  @override
  String get travelNamesNeeded => 'ہر مسافر کا نام لکھیں۔';

  @override
  String get travelAtHotelText =>
      'ابھی کچھ ادا نہیں کرنا۔ ادائیگی ہوٹل میں ہو گی۔';

  @override
  String get travelPayNowText =>
      'اگلے مرحلے میں محفوظ ادائیگی صفحے پر ادا کریں۔';

  @override
  String get travelConfirmAtHotel => 'بکنگ کی تصدیق کریں';

  @override
  String travelConfirmAndPay(String total) {
    return 'تصدیق کریں اور $total ادا کریں';
  }

  @override
  String get travelTotal => 'کل رقم';

  @override
  String travelFreeCancelUntilHotel(String day) {
    return '$day تک مفت منسوخی · مکمل ریفنڈ';
  }

  @override
  String get travelBooked => 'بک ہو گیا۔ سفر مبارک!';

  @override
  String get travelTripsSignIn => 'اپنے ٹرپس دیکھنے کے لیے سائن ان کریں';

  @override
  String get travelBookingsSignIn => 'اپنی بکنگز دیکھنے کے لیے سائن ان کریں';

  @override
  String get travelTripsSignInText =>
      'آپ کی بکنگز، بورڈنگ پاس اور تبدیلیاں، ایک ہی جگہ۔';

  @override
  String get travelNoTrips => 'ابھی کوئی ٹرپ نہیں';

  @override
  String get travelNoTripsText => 'بکنگ کرنے پر آپ کا ٹرپ یہاں نظر آئے گا۔';

  @override
  String get travelAwaitingPayment => 'ادائیگی کا انتظار';

  @override
  String get travelCancelled => 'منسوخ';

  @override
  String get travelCompleted => 'مکمل';

  @override
  String get travelConfirmed => 'تصدیق شدہ';

  @override
  String get travelCheckIn => 'چیک اِن';

  @override
  String get travelBack => 'واپس';

  @override
  String travelTripsUpcoming(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'آپ کا اگلا ٹرپ · $count آنے والے',
      one: 'آپ کا اگلا ٹرپ · $count آنے والا',
    );
    return '$_temp0';
  }

  @override
  String get travelManage => 'بکنگ مینیج کریں';

  @override
  String travelStartsIn(int days, int hours) {
    String _temp0 = intl.Intl.pluralLogic(
      days,
      locale: localeName,
      other: '$days دن، $hours گھنٹے میں شروع',
      one: '$days دن، $hours گھنٹے میں شروع',
      zero: '$hours گھنٹے میں شروع',
    );
    return '$_temp0';
  }

  @override
  String travelPayDue(String amount) {
    return '$amount ادا کریں';
  }

  @override
  String get travelReviewStay => 'اپنے قیام کا ریویو دیں';

  @override
  String get travelTerminalLabel => 'ٹرمینل';

  @override
  String get travelGate => 'گیٹ';

  @override
  String get travelSeatsLabel => 'سیٹیں';

  @override
  String get travelBoards => 'بورڈنگ';

  @override
  String get travelBoardingPasses => 'بورڈنگ پاسز';

  @override
  String get travelPassesLater => 'یہ پرواز سے 48 گھنٹے پہلے کھلتے ہیں۔';

  @override
  String travelPassOf(int n, int total) {
    return '$total میں سے $n';
  }

  @override
  String travelGateStatus(String gate, String status) {
    return 'گیٹ $gate · $status';
  }

  @override
  String get travelSeat => 'سیٹ';

  @override
  String get travelGroup => 'گروپ';

  @override
  String get travelPassenger => 'مسافر';

  @override
  String get travelClass => 'کرایہ';

  @override
  String get travelPassCode => 'بورڈنگ پاس کوڈ';

  @override
  String get travelWorksOffline => 'آف لائن بھی کام کرتا ہے';

  @override
  String get travelKeptOffline =>
      'اس فون پر محفوظ: کنکشن کے بغیر بھی نظر آتا ہے۔';

  @override
  String get travelChangeSeat => 'سیٹ تبدیل کریں';

  @override
  String travelPaid(String amount) {
    return 'ادا شدہ: $amount';
  }

  @override
  String travelDue(String amount) {
    return 'واجب الادا: $amount';
  }

  @override
  String travelRefund(String amount) {
    return 'ریفنڈ: $amount';
  }

  @override
  String get travelChangeDates => 'تاریخیں تبدیل کریں';

  @override
  String get travelChangeDatesText => 'وہی کمرہ، اگر نئی تاریخوں پر خالی ہو۔';

  @override
  String get travelChanged => 'آپ کی بکنگ تبدیل ہو گئی۔';

  @override
  String travelChangeSeatOn(String number) {
    return '$number پر سیٹیں تبدیل کریں';
  }

  @override
  String travelSeatsOf(String seats) {
    return 'سیٹیں: $seats';
  }

  @override
  String get travelCancelTitle => 'یہ بکنگ منسوخ کریں؟';

  @override
  String get travelCancelNoRefund => 'اس بکنگ پر کوئی ریفنڈ نہیں ملتا۔';

  @override
  String travelCancelRefund(String amount) {
    return 'آپ کو $amount واپس ملیں گے۔';
  }

  @override
  String get travelCancelBooking => 'بکنگ منسوخ کریں';

  @override
  String get travelCancelledDone => 'آپ کی بکنگ منسوخ ہو گئی۔';

  @override
  String travelCancelledRefund(String amount) {
    return 'منسوخ · $amount واپس';
  }

  @override
  String travelTravellerN(int n) {
    return 'مسافر $n';
  }

  @override
  String get travelTripCouple => 'جوڑا';

  @override
  String get travelTripFamily => 'خاندان';

  @override
  String get travelTripFriends => 'دوست';

  @override
  String get travelTripSolo => 'اکیلے';

  @override
  String get travelTripBusiness => 'کاروباری';

  @override
  String get travelReviewWords => 'دوسرے مہمانوں کے لیے چند الفاظ';

  @override
  String get travelSendReview => 'ریویو بھیجیں';

  @override
  String get travelThanksReview => 'آپ کے ریویو کا شکریہ۔';

  @override
  String get travelAlertsSignIn => 'قیمتوں پر نظر رکھنے کے لیے سائن ان کریں';

  @override
  String get travelAlertsSignInText =>
      'آپ کے چنے ہوئے روٹس پر ہم نظر رکھتے ہیں اور قیمت کم ہونے پر بتاتے ہیں۔';

  @override
  String get travelAlertsEyebrow => 'نظر ہماری، سکون آپ کا';

  @override
  String get travelNewAlert => 'نیا';

  @override
  String get travelNoAlerts => 'ابھی کوئی قیمت الرٹ نہیں';

  @override
  String get travelNoAlertsText =>
      'کسی روٹ پر نظر رکھیں، سستا ہونے پر ہم آپ کو بتائیں گے۔';

  @override
  String travelAnywhereUnder(String price) {
    return '$price سے کم میں کہیں بھی';
  }

  @override
  String travelStayAndFlightTo(String city) {
    return '$city · قیام + پرواز';
  }

  @override
  String travelFromCity(String city) {
    return '$city سے';
  }

  @override
  String get travelAnyDates => 'کوئی بھی تاریخ';

  @override
  String travelAnyDatesIn(String month) {
    return '$month کی کوئی بھی تاریخ';
  }

  @override
  String travelChangeSince(String change) {
    return 'اب تک $change';
  }

  @override
  String get travelNothingOnSale => 'ابھی کچھ دستیاب نہیں';

  @override
  String get travelFewSeatsAtPrice => 'اس قیمت پر چند ہی سیٹیں باقی۔';

  @override
  String get travelPriceDropped => 'قیمت کم ہو گئی۔';

  @override
  String get travelWeWatch =>
      'ہم ہر روز قیمت چیک کرتے ہیں اور کم ہونے پر آپ کو بتاتے ہیں۔';

  @override
  String get travelGoodTimeToBook => 'بک کرنے کا اچھا وقت۔';

  @override
  String get travelSeeTrip => 'ٹرپ دیکھیں';

  @override
  String get travelSeeFlights => 'پروازیں دیکھیں';

  @override
  String travelNewMatches(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count نئے',
      one: '$count نیا',
      zero: 'ابھی کوئی نہیں',
    );
    return '$_temp0';
  }

  @override
  String get travelStopWatching => 'نظر رکھنا بند کریں';

  @override
  String get travelChooseRoute => 'نظر رکھنے کے لیے روٹ منتخب کریں۔';

  @override
  String get travelChooseMax => 'زیادہ سے زیادہ کتنا ادا کریں گے، لکھیں۔';

  @override
  String get travelAlertRoute => 'روٹ';

  @override
  String get travelAlertTrip => 'قیام + پرواز';

  @override
  String get travelAlertAnywhere => 'کہیں بھی';

  @override
  String travelMaxPrice(String currency) {
    return 'زیادہ سے زیادہ ادائیگی ($currency)';
  }

  @override
  String get travelWhen => 'کب';

  @override
  String get travelWatchPrice => 'قیمت پر نظر رکھیں';

  @override
  String get travelTravellersCabin => 'مسافر اور کلاس';

  @override
  String studioStoryOf(int index, int total) {
    return 'اسٹوری $index از $total';
  }

  @override
  String get studioStoryOpen => 'کھولیں';

  @override
  String get studioTickerPaused => 'رکا ہوا';

  @override
  String get studioVideoPlay => 'ویڈیو چلائیں';

  @override
  String get studioVideoPause => 'ویڈیو روکیں';

  @override
  String studioCompareLabel(String before, String after) {
    return 'پہلے اور بعد میں: $before اور $after';
  }

  @override
  String get studioCompareHandle => 'موازنے کے لیے گھسیٹیں';

  @override
  String get studioPremiumMonthly => 'ماہانہ';

  @override
  String get studioPremiumYearly => 'سالانہ';

  @override
  String get studioPremiumPerMonth => '/ مہینہ';

  @override
  String get studioPremiumPerYear => '/ سال';

  @override
  String get studioPremiumPopular => 'سب سے مقبول';

  @override
  String studioPremiumStars(int rating) {
    return '5 میں سے $rating ستارے';
  }

  @override
  String studioPremiumProgress(String label, int value) {
    return '$label: $value فیصد';
  }

  @override
  String studioPremiumStep(int number, int count) {
    return '$count میں سے مرحلہ $number';
  }

  @override
  String get studioPremiumCurrentStep => 'موجودہ مرحلہ';

  @override
  String get studioMapSign => 'TAXI';

  @override
  String studioMapMinutes(int minutes) {
    return '$minutes منٹ';
  }

  @override
  String get studioMapPickup => 'پک اپ';

  @override
  String studioMapEta(String name, int minutes) {
    return '$name · $minutes منٹ';
  }

  @override
  String get studioTripNext => 'آپ کا اگلا ٹرپ';

  @override
  String studioTripIn(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count دن میں',
      one: '$count دن میں',
      zero: 'آج',
    );
    return '$_temp0';
  }

  @override
  String studioTripDaysTo(int count, String city) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'دن، $city جانے میں',
      one: 'دن، $city جانے میں',
    );
    return '$_temp0';
  }

  @override
  String studioTripStay(String nights, String hotel) {
    return '$hotel میں $nights';
  }

  @override
  String get studioTripTransfer => 'ٹرانسفر';

  @override
  String get studioTripPass => 'بورڈنگ';

  @override
  String get studioMinutesShort => 'منٹ';

  @override
  String get studioTaxiNearestFree => 'قریب ترین خالی ٹیکسی';

  @override
  String studioTaxisAroundLive(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'آپ کے آس پاس $count ٹیکسیاں، لائیو',
      one: 'آپ کے آس پاس $count ٹیکسی، لائیو',
    );
    return '$_temp0';
  }

  @override
  String studioTaxisFreeAround(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'خالی ٹیکسیاں آپ کے آس پاس۔',
      one: 'خالی ٹیکسی آپ کے آس پاس۔',
    );
    return '$_temp0';
  }

  @override
  String get studioRideOnTheWayShort => 'راستے میں';

  @override
  String studioTripVia(String via) {
    return 'بذریعہ $via';
  }

  @override
  String get learningResumeLesson => 'سبق دوبارہ شروع کریں';

  @override
  String learningPercentOfCourse(int percent) {
    return 'کورس کا $percent%';
  }

  @override
  String get liveLookMinAway => 'منٹ دور';

  @override
  String get liveLookLive => 'لائیو';

  @override
  String liveLookStep(int step) {
    return '4 میں سے مرحلہ $step';
  }

  @override
  String liveLookOnItsWayFrom(String place) {
    return '$place راستے میں ہے';
  }

  @override
  String liveLookItems(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count آئٹمز',
      one: '$count آئٹم',
    );
    return '$_temp0';
  }

  @override
  String liveLookHeading(String name, String place) {
    return '$place کی طرف $name جا رہے ہیں';
  }

  @override
  String get liveStatePlaced => 'آرڈر دیا گیا';

  @override
  String get liveStateCooking => 'تیار ہو رہا ہے';

  @override
  String get liveStatePacking => 'پیک ہو رہا ہے';

  @override
  String get liveStateReady => 'تیار';

  @override
  String get liveStateOnItsWay => 'راستے میں';

  @override
  String get liveStatePickedUp => 'لے لیا گیا';

  @override
  String get liveStateDelivered => 'پہنچا دیا گیا';

  @override
  String get liveStageCooking => 'پک رہا ہے';

  @override
  String get liveStagePacking => 'پیکنگ';

  @override
  String get liveStageFinding => 'تلاش';

  @override
  String get liveStageComing => 'آ رہا ہے';

  @override
  String get liveStageHere => 'پہنچ گیا';

  @override
  String get liveStageOnBoard => 'سوار';

  @override
  String courseLookStars(String rating) {
    return '5 میں سے $rating ستارے';
  }

  @override
  String get courseLookResources => 'وسائل';

  @override
  String get courseLookUpNext => 'اگلا';

  @override
  String get courseLookYouAreHere => 'آپ یہاں ہیں';

  @override
  String get courseLookCompleted => 'مکمل کورسز';

  @override
  String get courseLookCourseProgress => 'آپ کی پیش رفت';

  @override
  String get courseLookAllReviews => 'تمام ریویوز';

  @override
  String get courseLookQuestions => 'سوال و جواب';

  @override
  String saleOff(int percent) {
    return '$percent% رعایت';
  }

  @override
  String saleEndsIn(String time) {
    return '$time میں ختم';
  }

  @override
  String saleLeft(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'صرف $count باقی',
      one: 'صرف $count باقی',
    );
    return '$_temp0';
  }

  @override
  String get saleSoldOut => 'ختم ہو گیا';

  @override
  String get flashSaleTitle => 'فلیش سیل';

  @override
  String get flashEndsIn => 'ختم ہونے میں';

  @override
  String couponOff(String amount) {
    return '$amount کی رعایت';
  }

  @override
  String couponMinOrder(String amount) {
    return '$amount یا زیادہ کے آرڈرز پر';
  }

  @override
  String get deliveryWhen => 'کب پہنچنا چاہیے؟';

  @override
  String get deliveryToday => 'آج';

  @override
  String get deliveryTomorrow => 'کل';

  @override
  String get deliveryPickDate => 'تاریخ منتخب کریں';

  @override
  String deliveryOrderBy(String time) {
    return 'آج ڈیلیوری کے لیے $time تک آرڈر دیں';
  }

  @override
  String get deliveryTodayClosed => 'آج کے آرڈر بند ہو چکے ہیں۔';

  @override
  String get deliveryTimeTitle => 'ڈیلیوری کا وقت';

  @override
  String get deliverySlotFull => 'بھر گئی';

  @override
  String get deliveryChooseTime =>
      'جاری رکھنے کے لیے ڈیلیوری کا وقت منتخب کریں۔';

  @override
  String get deliveryNoTimes =>
      'اس دن ڈیلیوری کا کوئی وقت باقی نہیں۔ کوئی اور دن منتخب کریں۔';

  @override
  String get giftFromTitle => 'منجانب';

  @override
  String get giftToTitle => 'بنام';

  @override
  String get giftYourName => 'آپ کا نام';

  @override
  String get giftYourPhone => 'آپ کا فون';

  @override
  String get giftYourEmail => 'آپ کی ای میل';

  @override
  String get giftRecipientName => 'وصول کنندہ کا نام';

  @override
  String get giftRecipientPhone => 'وصول کنندہ کا فون';

  @override
  String get giftAddress => 'ڈیلیوری کا پتا';

  @override
  String get giftCountry => 'ملک';

  @override
  String get giftCardTitle => 'آپ کا پیغام';

  @override
  String get giftCardHint => 'اپنا پیغام لکھیں، یا تیار پیغام پر ٹیپ کریں۔';

  @override
  String get giftOccasion => 'موقع';

  @override
  String get giftAnonymous => 'گمنام بھیجیں';

  @override
  String get giftAnonymousHint => 'کارڈ پر آپ کا نام ظاہر نہیں ہو گا۔';

  @override
  String get giftSendToSomeone => 'کسی اور کو بھیجیں';

  @override
  String get giftNeedSender =>
      'جاری رکھنے کے لیے اپنا نام، فون اور ای میل لکھیں۔';

  @override
  String get giftNeedRecipient =>
      'جاری رکھنے کے لیے وصول کنندہ کا نام، فون اور پتا لکھیں۔';

  @override
  String orderDeliveryOn(String date) {
    return 'ڈیلیوری: $date';
  }

  @override
  String orderRecipient(String name) {
    return '$name کے لیے';
  }

  @override
  String get giftUseLocation => 'ڈیلیوری کے لیے میرا مقام استعمال کریں';

  @override
  String get giftLocationFailed =>
      'آپ کا مقام معلوم نہیں ہو سکا۔ دوبارہ کوشش کریں۔';

  @override
  String get addonsTitle => 'تھوڑا اور شامل کریں';

  @override
  String get addonsHint => 'آپ کے تحفے کے ساتھ جچے گا';

  @override
  String addonWith(String name) {
    return '$name کے ساتھ';
  }

  @override
  String addonAdd(String name) {
    return '$name شامل کریں';
  }

  @override
  String salePercentBadge(int percent) {
    return '−$percent%';
  }

  @override
  String get deliveryPlaceTitle => 'کہاں پہنچانا ہے';

  @override
  String get deliveryPinChoose => 'نقشے پر ڈیلیوری کی جگہ پن کریں';

  @override
  String get deliveryPinNoMapTitle => 'اس دکان کا ابھی کوئی نقشہ نہیں';

  @override
  String get deliveryPinNoMapMessage =>
      'ڈیلیوری کی جگہ وہ ہو گی جہاں آپ کا فون اس وقت ہے۔ اسے صرف تب استعمال کریں جب آپ اسی جگہ ہوں جہاں آرڈر جانا ہے، یا دکان سے اپنے پتے پر ڈیلیوری کرنے کو کہیں۔';

  @override
  String get deliveryPinUseHere => 'میرا موجودہ مقام استعمال کریں';

  @override
  String get deliveryPinSet => 'نقشے پر پن کیا گیا';

  @override
  String get deliveryPinChange => 'تبدیل کریں';

  @override
  String get deliveryNeedPlace => 'منتخب کریں کہ کہاں جانا ہے۔';

  @override
  String get deliveryNeedPin => 'نقشے پر پن کریں کہ کہاں جانا ہے۔';

  @override
  String get inAppPaidTitle => 'آرڈر دے دیا گیا';

  @override
  String get inAppPaidBody =>
      'آپ کی ادائیگی موصول ہو گئی اور آرڈر دکان کو پہنچ گیا۔ یہ آپ کے آرڈرز میں ملے گا۔';

  @override
  String get inAppConfirmingTitle => 'ادائیگی موصول ہو گئی';

  @override
  String get inAppConfirmingBody =>
      'ہمیں آپ کی ادائیگی مل گئی۔ دکان جلد آپ کے آرڈر کی تصدیق کرے گی۔';

  @override
  String get inAppNotPaidTitle => 'ادائیگی مکمل نہیں ہوئی';

  @override
  String get inAppNotPaidBody =>
      'کوئی رقم نہیں کٹی۔ آپ کا کارٹ محفوظ ہے، دوبارہ کوشش کی جا سکتی ہے۔';

  @override
  String get inAppViewOrders => 'میرے آرڈرز دیکھیں';

  @override
  String get inAppBackToCart => 'کارٹ پر واپس';

  @override
  String get inAppPayTitle => 'ادائیگی';

  @override
  String get orderStagePreparing => 'آپ کا آرڈر تیار ہو رہا ہے';

  @override
  String get orderStageShipped => 'ڈیلیوری کے لیے روانہ';

  @override
  String get orderStagePostponed => 'ڈیلیوری ملتوی';

  @override
  String get orderStageFailed => 'ہم پہنچا نہیں سکے';

  @override
  String get orderStageReturned => 'دکان پر واپس';

  @override
  String get orderStageDelivered => 'پہنچا دیا گیا';

  @override
  String orderStageNewDay(String day) {
    return 'ڈیلیوری کا نیا دن: $day';
  }

  @override
  String orderStageTryAgain(String day) {
    return 'ہم $day کو دوبارہ کوشش کریں گے';
  }

  @override
  String orderStageCourier(String name) {
    return 'ڈیلیوری والا: $name';
  }

  @override
  String get orderStageCallCourier => 'ڈیلیوری والے کو کال کریں';

  @override
  String get orderStageFollow => 'ڈیلیوری ٹریک کریں';

  @override
  String ratingReplyFrom(String business) {
    return '$business کا جواب';
  }

  @override
  String get currencyLabel => 'کرنسی';

  @override
  String currencyFromRegion(String currency) {
    return '$currency · آپ کے علاقے کی';
  }

  @override
  String get currencyPickerHint =>
      'قیمتیں دن کے ریٹ کے حساب سے اس کرنسی میں بھی دکھائی جاتی ہیں۔ چیک آؤٹ میں کچھ اور نہ لکھا ہو تو ادائیگی دکان کی کرنسی میں ہوتی ہے۔';

  @override
  String get currencySearch => 'کرنسی تلاش کریں';

  @override
  String get currencyShop => 'دکان کی کرنسی';

  @override
  String get currencyYourRegion => 'آپ کا علاقہ';

  @override
  String get currencyAll => 'تمام کرنسیاں';

  @override
  String get currencyNoMatch => 'کوئی کرنسی نہیں ملی۔';

  @override
  String get currencyUseRegion => 'میرے علاقے کی کرنسی استعمال کریں';

  @override
  String approxPrice(String amount) {
    return '≈ $amount';
  }

  @override
  String youPayApprox(String converted, String total) {
    return '≈ $converted · آپ $total ادا کریں گے';
  }

  @override
  String youPayIn(String total) {
    return 'آپ $total ادا کریں گے';
  }

  @override
  String youPayShopCurrency(String total, String currency) {
    return 'آپ $total ادا کریں گے: دکان کی کارڈ ادائیگی $currency قبول نہیں کرتی۔';
  }

  @override
  String orderInYourCurrency(String total) {
    return 'آپ کی کرنسی میں ≈ $total';
  }

  @override
  String orderPaidIn(String total) {
    return '$total ادا کیا';
  }

  @override
  String get orderDeliveryTitle => 'ڈیلیوری';

  @override
  String orderDeliverySlot(String slot) {
    return '$slot، دکان کے وقت کے مطابق';
  }

  @override
  String get orderRecipientTitle => 'وصول کنندہ';

  @override
  String get orderAddressTitle => 'پتا';

  @override
  String get orderGiftTitle => 'گفٹ کارڈ';

  @override
  String orderGiftFrom(String name) {
    return 'منجانب $name';
  }

  @override
  String get orderGiftAnonymous => 'گمنام بھیجا گیا';

  @override
  String get orderSummaryTitle => 'ادائیگی کا خلاصہ';

  @override
  String orderCouponLine(String code) {
    return 'کوپن $code';
  }

  @override
  String get orderDiscountLine => 'رعایت';

  @override
  String orderPointsLine(int points) {
    return 'پوائنٹس ($points)';
  }

  @override
  String orderShippingTo(String zone) {
    return '$zone تک ڈیلیوری';
  }

  @override
  String get orderSlotFee => 'ڈیلیوری وقت کی فیس';

  @override
  String orderTaxIncluded(String tax) {
    return '$tax شامل';
  }

  @override
  String get bouquetTitle => 'اپنا گلدستہ بنائیں';

  @override
  String get bouquetStepFlowers => 'پھول';

  @override
  String get bouquetStepWrap => 'ریپنگ';

  @override
  String get bouquetStepCard => 'کارڈ';

  @override
  String get bouquetStepSummary => 'آپ کا گلدستہ';

  @override
  String bouquetStepOf(int step, int count) {
    return '$count میں سے مرحلہ $step';
  }

  @override
  String get bouquetFlowersLine => 'ایک ایک ڈنڈی کر کے پھول منتخب کریں۔';

  @override
  String get bouquetWrapLine => 'منتخب کریں کہ کیسے لپیٹا جائے۔';

  @override
  String get bouquetCardLine => 'کارڈ منتخب کریں اور اپنا پیغام لکھیں۔';

  @override
  String get bouquetMessageOnlyLine => 'کارڈ کے لیے الفاظ لکھیں۔';

  @override
  String bouquetStems(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count ڈنڈیاں',
      one: '$count ڈنڈی',
    );
    return '$_temp0';
  }

  @override
  String bouquetStemsRange(int min, int max) {
    return '$min سے $max ڈنڈیاں';
  }

  @override
  String bouquetNeedStems(int min) {
    return 'کم از کم $min ڈنڈیاں منتخب کریں۔';
  }

  @override
  String bouquetMaxStems(int max) {
    return 'گلدستے میں زیادہ سے زیادہ $max ڈنڈیاں ہوتی ہیں۔';
  }

  @override
  String get bouquetNoWrap => 'بغیر ریپنگ';

  @override
  String get bouquetNoWrapLine => 'ہاتھ سے باندھی ہوئی ڈنڈیاں۔';

  @override
  String get bouquetChooseWrap => 'آگے بڑھنے کے لیے ریپنگ منتخب کریں۔';

  @override
  String get bouquetNoCard => 'بغیر کارڈ';

  @override
  String get bouquetChooseCard => 'آگے بڑھنے کے لیے کارڈ منتخب کریں۔';

  @override
  String get bouquetWriteMessage => 'آگے بڑھنے کے لیے اپنا پیغام لکھیں۔';

  @override
  String get bouquetSkipCard => 'کارڈ چھوڑ دیں';

  @override
  String get bouquetTotal => 'گلدستے کی کل رقم';

  @override
  String get bouquetTotalNote => 'دکان آپ کے کارٹ میں کل رقم کی تصدیق کرتی ہے۔';

  @override
  String get bouquetSendFlowers => 'پھول بھیجیں';

  @override
  String bouquetChange(String part) {
    return '$part تبدیل کریں';
  }

  @override
  String get bouquetUnavailable => '\"اپنا گلدستہ بنائیں\" ابھی دستیاب نہیں۔';

  @override
  String get bouquetShopInstead => 'دکان پر جائیں';

  @override
  String get bouquetInCart => 'آپ کا گلدستہ کارٹ میں ہے۔';

  @override
  String get bouquetHeader => 'آپ کا گلدستہ';

  @override
  String bouquetWrapPart(String name) {
    return 'ریپنگ: $name';
  }

  @override
  String bouquetCardPart(String name) {
    return 'کارڈ: $name';
  }

  @override
  String bouquetMessage(String message) {
    return '“$message”';
  }

  @override
  String get bouquetRemove => 'گلدستہ ہٹائیں';

  @override
  String get paySheetWaitingTitle => 'کھلنے والی ونڈو میں ادائیگی مکمل کریں';

  @override
  String get paySheetWaitingBody =>
      'وہاں کارڈ، Apple Pay یا Google Pay سے ادا کریں۔ مکمل ہونے پر آپ یہاں واپس آ جائیں گے۔';

  @override
  String get paySheetChecking => 'آپ کی ادائیگی چیک ہو رہی ہے…';

  @override
  String get paySheetPendingTitle => 'آپ کی ادائیگی کی ابھی تصدیق نہیں ہوئی';

  @override
  String get paySheetPendingBody =>
      'اگر ادائیگی ہو چکی ہے تو چند منٹ میں تصدیق ہو جائے گی اور آرڈر آپ کے آرڈرز میں نظر آئے گا۔ دوبارہ ادا کرنے سے پہلے پھر چیک کریں۔';

  @override
  String get paySheetNotPaidTitle => 'ابھی ادا نہیں ہوئی';

  @override
  String get paySheetNotPaidBody =>
      'اس آرڈر کی کوئی رقم نہیں کٹی۔ ابھی ادا کریں، یا بند کر کے بعد میں آئیں۔';

  @override
  String get paySheetFailedBody => 'ادائیگی نہیں ہوئی۔ دوبارہ کوشش کریں۔';

  @override
  String get paySheetClosedTitle => 'یہ آرڈر بند ہو چکا ہے';

  @override
  String get paySheetClosedBody =>
      'یہاں ادا کرنے کو کچھ نہیں۔ اب بھی چاہیے تو واپس جا کر دوبارہ چیک آؤٹ کریں۔';

  @override
  String get paySheetCheckFailedTitle => 'آپ کی ادائیگی چیک نہیں ہو سکی';

  @override
  String get paySheetCheckFailedBody =>
      'اپنا کنکشن چیک کریں اور دوبارہ کوشش کریں۔ اگر ادائیگی ہو چکی ہے تو آپ کا آرڈر محفوظ ہے۔';

  @override
  String get paySheetCheckAgain => 'ادائیگی چیک کریں';

  @override
  String get paySheetOpenAgain => 'ادائیگی کا صفحہ کھولیں';

  @override
  String get sizeGuide => 'سائز گائیڈ';

  @override
  String sizeChartIn(String unit) {
    return 'سائز چارٹ ($unit)';
  }

  @override
  String get completeTheLook => 'لُک مکمل کریں';

  @override
  String exchangeWithin(int days) {
    String _temp0 = intl.Intl.pluralLogic(
      days,
      locale: localeName,
      other: '$days دن کے اندر تبدیلی یا واپسی',
      one: '$days دن کے اندر تبدیلی یا واپسی',
    );
    return '$_temp0';
  }

  @override
  String optionSoldOut(String option) {
    return '$option، اسٹاک ختم';
  }

  @override
  String categoryAllOf(String name) {
    return 'تمام $name';
  }

  @override
  String categoryMenuRow(String name, String count) {
    return '$name, $count';
  }

  @override
  String get specsTitle => 'خصوصیات';

  @override
  String get specsAll => 'تمام خصوصیات';

  @override
  String get specsFewer => 'کم خصوصیات';

  @override
  String get compareAdd => 'موازنہ کریں';

  @override
  String get compareAdded => 'موازنے میں';

  @override
  String compareOpen(int count) {
    return 'موازنہ ($count)';
  }

  @override
  String get compareTitle => 'موازنہ';

  @override
  String get compareFull => 'زیادہ سے زیادہ 3 پروڈکٹس کا موازنہ کیا جا سکتا ہے';

  @override
  String get compareRemove => 'موازنے سے ہٹائیں';

  @override
  String get compareEmpty =>
      'ساتھ ساتھ موازنہ کرنے کے لیے دو یا تین پروڈکٹس شامل کریں۔';

  @override
  String get compareSpec => 'خصوصیت';

  @override
  String get accessoriesTitle => 'اس کے ساتھ مناسب';

  @override
  String accessoriesAdd(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'کارٹ میں $count آئٹمز ڈالیں',
      one: 'کارٹ میں $count آئٹم ڈالیں',
    );
    return '$_temp0';
  }

  @override
  String get installmentsSoon => 'اقساط جلد آ رہی ہیں';

  @override
  String get tradeInTitle => 'آپ کے پرانے ڈیوائس کی قیمت کیا ہے؟';

  @override
  String get tradeInLine =>
      'اپنا ڈیوائس اور اس کی حالت منتخب کریں اور سیکنڈوں میں قیمت دیکھیں۔';

  @override
  String tradeInUpTo(String amount) {
    return '$amount تک';
  }

  @override
  String get tradeInCheck => 'قیمت چیک کریں';

  @override
  String get tradeInModel => 'آپ کا ڈیوائس';

  @override
  String get tradeInStorage => 'اسٹوریج';

  @override
  String get tradeInCondition => 'حالت';

  @override
  String get tradeInGradeLikeNew => 'بالکل نیا جیسا';

  @override
  String get tradeInGradeGood => 'اچھی';

  @override
  String get tradeInGradeFair => 'مناسب';

  @override
  String get tradeInGradeBroken => 'ٹوٹی اسکرین';

  @override
  String get tradeInEstimate => 'تخمینی قیمت';

  @override
  String get tradeInStart => 'ٹریڈ اِن شروع کریں';

  @override
  String get tradeInFinal =>
      'حتمی قیمت دکان کے ڈیوائس چیک کرنے کے بعد طے ہوتی ہے۔';

  @override
  String get tradeInContact => 'دکان آپ سے کیسے رابطہ کرے؟';

  @override
  String get tradeInName => 'آپ کا نام';

  @override
  String get tradeInPhone => 'موبائل نمبر';

  @override
  String get tradeInNote => 'کچھ اور کہنا ہو تو (اختیاری)';

  @override
  String get tradeInSend => 'درخواست بھیجیں';

  @override
  String get tradeInSent => 'ہمیں آپ کی درخواست مل گئی';

  @override
  String tradeInSentLine(String model, String estimate) {
    return 'دکان آپ کے $model ($estimate) کے بارے میں آپ کو کال کرے گی۔';
  }

  @override
  String get pcBuilderTitle => 'اپنا PC بنائیں';

  @override
  String get pcBuilderLine =>
      'ہر پرزہ منتخب کریں؛ ہم چیک کرتے ہیں کہ وہ آپس میں فٹ ہوں۔';

  @override
  String get pcBuilderStart => 'بنانا شروع کریں';

  @override
  String pcBuilderStep(int step, int count) {
    return '$count میں سے مرحلہ $step';
  }

  @override
  String get pcBuilderSkip => 'یہ پرزہ چھوڑیں';

  @override
  String get pcBuilderNext => 'اگلا پرزہ';

  @override
  String get pcBuilderReview => 'بلڈ کا جائزہ لیں';

  @override
  String get pcBuilderTotal => 'بلڈ کی کل رقم';

  @override
  String pcBuilderWatts(int watts) {
    return '$watts W درکار';
  }

  @override
  String get pcBuilderAddAll => 'بلڈ کارٹ میں ڈالیں';

  @override
  String get pcBuilderAdded => 'بلڈ آپ کے کارٹ میں ہے';

  @override
  String get pcBuilderFits => 'ہر پرزہ فٹ ہے';

  @override
  String get pcBuilderEmpty => 'ابھی یہاں کوئی پرزہ نہیں';

  @override
  String get pcBuilderOptional => 'اختیاری';

  @override
  String get pcPartCpu => 'پروسیسر';

  @override
  String get pcPartBoard => 'مدر بورڈ';

  @override
  String get pcPartRam => 'میموری';

  @override
  String get pcPartGpu => 'گرافکس کارڈ';

  @override
  String get pcPartStorage => 'اسٹوریج';

  @override
  String get pcPartCooler => 'کولر';

  @override
  String get pcPartPsu => 'پاور سپلائی';

  @override
  String get pcPartCase => 'کیسنگ';

  @override
  String pcIssueSocket(String part) {
    return '$part کے ساکٹ میں فٹ نہیں ہوتا';
  }

  @override
  String pcIssueMemory(String part) {
    return '$part اس قسم کی میموری نہیں لیتا';
  }

  @override
  String pcIssuePower(int watts) {
    return 'اس بلڈ کے لیے پاور کم ہے ($watts W)';
  }

  @override
  String pcIssueSize(String part) {
    return '$part کے لیے بہت چھوٹا';
  }

  @override
  String get specFilterEmpty => 'ابھی اس سے ملتی کوئی چیز نہیں';

  @override
  String get appointmentStatusApproved => 'منظور';

  @override
  String get appointmentStatusPending => 'زیرِ التوا';

  @override
  String get appointmentStatusCancelled => 'منسوخ';

  @override
  String get appointmentStatusRejected => 'مسترد';

  @override
  String get appointmentStatusNoShow => 'نہیں آئے';

  @override
  String get appointmentStatusCompleted => 'مکمل';

  @override
  String get propertyTypeApartment => 'اپارٹمنٹ';

  @override
  String get propertyTypeVilla => 'ولا';

  @override
  String get propertyTypeHouse => 'گھر';

  @override
  String get propertyTypeTownhouse => 'ٹاؤن ہاؤس';

  @override
  String get propertyTypeDuplex => 'ڈوپلیکس';

  @override
  String get propertyTypePenthouse => 'پینٹ ہاؤس';

  @override
  String get propertyTypeStudio => 'اسٹوڈیو';

  @override
  String get propertyTypeChalet => 'شیلے';

  @override
  String get propertyTypeLand => 'زمین';

  @override
  String get propertyTypeOffice => 'دفتر';

  @override
  String get propertyTypeShop => 'دکان';

  @override
  String get propertyTypeWarehouse => 'گودام';

  @override
  String get propertyTypeBuilding => 'عمارت';

  @override
  String get travelPower => 'پاور ساکٹ';

  @override
  String get travelEntertainment => 'تفریح';

  @override
  String get travelLounge => 'لاؤنج';

  @override
  String get travelSeatsNotLoaded => 'سیٹیں لوڈ نہیں ہوئیں۔';

  @override
  String get travelSeatsCantChange =>
      'اس پرواز کی سیٹیں ایپ میں تبدیل نہیں ہو سکتیں۔';

  @override
  String get servicesNoneInCategory => 'اس کیٹیگری میں ابھی کوئی سروس نہیں';

  @override
  String get servicesNoneInCategoryText =>
      'کوئی اور کیٹیگری منتخب کریں، یا تمام سروسز دیکھیں۔';

  @override
  String get servicesSeeAll => 'تمام سروسز دیکھیں';

  @override
  String get travelNoPaymentYet =>
      'اس کی ادائیگی ابھی ایپ میں نہیں ہو سکتی۔ ہوٹل میں ادائیگی والا قیام منتخب کریں، یا ہم سے رابطہ کریں۔';

  @override
  String get productDetailsTitle => 'تفصیلات';

  @override
  String get productInfoIngredients => 'اجزا';

  @override
  String get productInfoHowToUse => 'طریقۂ استعمال';

  @override
  String get productInfoSafety => 'حفاظت';

  @override
  String get productInfoMaterials => 'میٹیریل';

  @override
  String get productInfoCare => 'دیکھ بھال';

  @override
  String get productInfoInTheBox => 'ڈبے میں';

  @override
  String get productBadgeGenuine => 'اصلی پروڈکٹ';

  @override
  String get productBadgeSafetyTested => 'حفاظتی جانچ شدہ';

  @override
  String get productBadgeOrganic => 'آرگینک';

  @override
  String get productBadgeHandmade => 'ہاتھ سے بنا';

  @override
  String get productBadgeCrueltyFree => 'جانوروں پر تجربہ نہیں کیا گیا';

  @override
  String get productBadgeGiftWrap => 'گفٹ ریپنگ دستیاب';

  @override
  String productExpiry(String date) {
    return '$date سے پہلے استعمال کریں';
  }

  @override
  String productAgeMonths(int from, int to) {
    return 'عمر $from–$to ماہ';
  }

  @override
  String productAgeYears(int from, int to) {
    String _temp0 = intl.Intl.pluralLogic(
      to,
      locale: localeName,
      other: 'عمر $from–$to سال',
      one: 'عمر $from–$to سال',
    );
    return '$_temp0';
  }

  @override
  String productAgeMixed(int from, int to) {
    String _temp0 = intl.Intl.pluralLogic(
      to,
      locale: localeName,
      other: 'عمر $from ماہ سے $to سال',
      one: 'عمر $from ماہ سے $to سال',
    );
    return '$_temp0';
  }

  @override
  String productAgePlusMonths(int from) {
    String _temp0 = intl.Intl.pluralLogic(
      from,
      locale: localeName,
      other: 'عمر $from ماہ اور اس سے زیادہ',
      one: 'عمر $from ماہ اور اس سے زیادہ',
    );
    return '$_temp0';
  }

  @override
  String productAgePlusYears(int from) {
    String _temp0 = intl.Intl.pluralLogic(
      from,
      locale: localeName,
      other: 'عمر $from سال اور اس سے زیادہ',
      one: 'عمر $from سال اور اس سے زیادہ',
    );
    return '$_temp0';
  }

  @override
  String quizStep(int n, int total) {
    return 'سوال $n از $total';
  }

  @override
  String get quizAgain => 'دوبارہ شروع کریں';

  @override
  String get quizResultTitle => 'آپ کا نتیجہ';

  @override
  String sizeFinderFits(String size) {
    return 'آپ کے لیے فٹ سائز: $size';
  }

  @override
  String swatchChosen(String name) {
    return '$name، منتخب';
  }

  @override
  String get productDimensions => 'ابعاد';

  @override
  String get productMadeToOrder => 'آرڈر پر تیار';

  @override
  String get deliverySlotsKept =>
      'ہم یہ دن اور وقت آپ کے چیک آؤٹ کے لیے رکھیں گے۔';

  @override
  String get deliverySlotsAssembly => 'ٹیم اسی دن اسے جوڑ کر لگاتی ہے۔';

  @override
  String get deliverySlotsNone => 'اس وقت ڈیلیوری کا کوئی دن کھلا نہیں۔';

  @override
  String get saveToWishlist => 'وش لسٹ میں محفوظ کریں';

  @override
  String get wishlistOnPhone =>
      'آپ کی پسند اس فون پر محفوظ ہے۔ تمام فونز پر رکھنے کے لیے سائن ان کریں۔';

  @override
  String get wishlistFailed =>
      'آپ کی وش لسٹ تبدیل نہیں ہو سکی۔ دوبارہ کوشش کریں۔';

  @override
  String get reviewAddPhotos => 'تصاویر شامل کریں';

  @override
  String reviewPhotosCount(int count, int max) {
    return '$max میں سے $count تصاویر';
  }

  @override
  String get reviewPhotoRemove => 'یہ تصویر ہٹائیں';

  @override
  String reviewPhotoTooBig(String size) {
    return 'یہ تصویر بہت بڑی ہے۔ $size تک کی تصویر منتخب کریں۔';
  }

  @override
  String get reviewPhotoType => 'تصویر منتخب کریں (JPEG، PNG یا WebP)۔';

  @override
  String get reviewOnlyBuyers =>
      'اس پروڈکٹ کو خریدنے والے گاہک اس کا ریویو دے سکتے ہیں۔';

  @override
  String reviewsSeeAll(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'تمام $count ریویوز دیکھیں',
      one: '$count ریویو دیکھیں',
    );
    return '$_temp0';
  }

  @override
  String get reviewPhotosTitle => 'گاہکوں کی تصاویر';

  @override
  String reviewPhotoOf(int n) {
    return 'گاہک کی تصویر $n';
  }

  @override
  String get notifyMeBack => 'دوبارہ آنے پر مجھے بتائیں';

  @override
  String get notifyMeWaiting => 'دوبارہ آنے پر ہم آپ کو بتائیں گے';

  @override
  String get notifyMeStop => 'مجھے نہ بتائیں';

  @override
  String get notifyMeSaved =>
      'ہو گیا۔ اسٹاک میں دوبارہ آنے پر آپ کو اطلاع ملے گی۔';

  @override
  String get notifyMeSignIn => 'دوبارہ آنے کی اطلاع کے لیے سائن ان کریں۔';

  @override
  String get filterPrice => 'قیمت';

  @override
  String get filterBrand => 'برانڈ';

  @override
  String filterPriceRange(String min, String max) {
    return '$min سے $max';
  }

  @override
  String get filterOpen => 'پروڈکٹس فلٹر کریں';

  @override
  String get productBuyNow => 'ابھی خریدیں';

  @override
  String productPriceFrom(String price) {
    return '$price سے';
  }

  @override
  String get productDeliveryReturns => 'ڈیلیوری اور واپسی';

  @override
  String get communityTabFeed => 'کمیونٹی';

  @override
  String get communityTabQuestions => 'سوال و جواب';

  @override
  String get communityTabGroups => 'گروپس';

  @override
  String get communityTabMessages => 'پیغامات';

  @override
  String get communityTabProfile => 'پروفائل';

  @override
  String get communityFeedEmpty => 'ابھی کوئی پوسٹ نہیں';

  @override
  String get communityQuestionsEmpty => 'ابھی کوئی سوال نہیں';

  @override
  String get communityGroupsEmpty => 'ابھی کوئی گروپ نہیں';

  @override
  String get communityMessagesEmpty => 'ابھی کوئی پیغام نہیں';

  @override
  String get communityPrivate => 'نجی';

  @override
  String get communityJoin => 'شامل ہوں';

  @override
  String get communityJoined => 'شامل ہو چکے';

  @override
  String get communityAccepted => 'منظور شدہ جواب';

  @override
  String get communityUnread => 'ان پڑھی';

  @override
  String get communityAnswerHint => 'جواب لکھیں';

  @override
  String get communityMessageHint => 'پیغام لکھیں';

  @override
  String get communitySend => 'بھیجیں';

  @override
  String get communitySignInTitle => 'حصہ لینے کے لیے سائن ان کریں';

  @override
  String get communitySignInMessage =>
      'سائن ان کرنے پر آپ کی پروفائل اور پیغامات یہاں ہوں گے۔';

  @override
  String get communityAccount => 'اکاؤنٹ اور سیٹنگز';

  @override
  String get noNotificationsMessageCommunity =>
      'کمیونٹی کے جوابات، پیغامات اور خبریں یہاں نظر آئیں گی۔';

  @override
  String communityAnswers(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count جوابات',
      one: '$count جواب',
      zero: 'کوئی جواب نہیں',
    );
    return '$_temp0';
  }

  @override
  String communityComments(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count تبصرے',
      one: '$count تبصرہ',
      zero: 'کوئی تبصرہ نہیں',
    );
    return '$_temp0';
  }

  @override
  String communityMembers(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count ممبرز',
      one: '$count ممبر',
    );
    return '$_temp0';
  }

  @override
  String learningNextShort(String title) {
    return 'اگلا · $title';
  }

  @override
  String learningDoneOf(int done, int total) {
    return '$total میں سے $done مکمل';
  }

  @override
  String get learningResumeShort => 'دوبارہ شروع کریں';

  @override
  String mastheadMorning(String name) {
    return 'صبح بخیر، $name';
  }

  @override
  String mastheadAfternoon(String name) {
    return 'دوپہر بخیر، $name';
  }

  @override
  String mastheadEvening(String name) {
    return 'شام بخیر، $name';
  }

  @override
  String get mastheadWelcome => 'خوش آمدید';

  @override
  String get bandShow => 'دکھائیں';

  @override
  String get bandHide => 'چھپائیں';

  @override
  String get bandForgot => 'پاس ورڈ بھول گئے؟';

  @override
  String get bandCreate => 'اکاؤنٹ بنائیں';

  @override
  String get sheetSearch => 'کورسز تلاش کریں';

  @override
  String get sheetMostChosen => 'سب سے زیادہ منتخب';

  @override
  String get ledgerCertificates => 'سرٹیفکیٹس';

  @override
  String get ledgerInThisLesson => 'اس سبق میں';

  @override
  String get ledgerMarkDone => 'مکمل نشان زد کریں';

  @override
  String get notesNew => 'نئے';

  @override
  String get notesEarlier => 'پہلے';

  @override
  String get settingsAuto => 'خودکار';

  @override
  String get searchRecent => 'حالیہ';

  @override
  String get searchTry => 'آزمائیں';

  @override
  String get searchClear => 'تلاش صاف کریں';

  @override
  String get searchNothing => 'کچھ نہیں ملا';

  @override
  String get searchNothingLine =>
      'کوئی اور لفظ، یا نیچے دیا کوئی مضمون آزمائیں۔';

  @override
  String searchResults(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count کورسز',
      one: '$count کورس',
    );
    return '$_temp0';
  }

  @override
  String get signInAsReviewer => 'بطور ریویور سائن ان کریں';

  @override
  String get showroomTabCars => 'گاڑیاں';

  @override
  String get showroomTabRent => 'گاڑی کرائے پر لیں';

  @override
  String get showroomTabBookings => 'بکنگز';

  @override
  String get showroomRentTitle => 'کرائے کی گاڑیاں';

  @override
  String get showroomSellYourCar => 'اپنی گاڑی بیچیں';

  @override
  String get showroomSearchHint => 'کمپنی یا ماڈل تلاش کریں';

  @override
  String get showroomLoadingCars => 'گاڑیاں لوڈ ہو رہی ہیں';

  @override
  String get showroomNoCarsTitle => 'کوئی گاڑی نہیں ملی';

  @override
  String get showroomNoCarsMessage => 'کم فلٹرز یا کوئی اور تلاش آزمائیں۔';

  @override
  String get showroomMake => 'کمپنی';

  @override
  String get showroomModel => 'ماڈل';

  @override
  String get showroomBody => 'باڈی کی قسم';

  @override
  String get showroomFuel => 'ایندھن';

  @override
  String get showroomTransmission => 'گیئر بکس';

  @override
  String get showroomYear => 'سال';

  @override
  String get showroomDailyRange => 'فی دن کرایہ';

  @override
  String get showroomMileageUpTo => 'زیادہ سے زیادہ مائلیج';

  @override
  String get showroomKmUnit => 'km';

  @override
  String get showroomSortYear => 'نیا ترین ماڈل سال';

  @override
  String get showroomSortMileage => 'سب سے کم مائلیج';

  @override
  String get showroomBodySedan => 'سیڈان';

  @override
  String get showroomBodySuv => 'SUV';

  @override
  String get showroomBodyHatchback => 'ہیچ بیک';

  @override
  String get showroomBodyCoupe => 'کوپے';

  @override
  String get showroomBodyConvertible => 'کنورٹیبل';

  @override
  String get showroomBodyPickup => 'پک اپ';

  @override
  String get showroomBodyVan => 'وین';

  @override
  String get showroomBodyWagon => 'اسٹیشن ویگن';

  @override
  String get showroomBodyMinivan => 'منی وین';

  @override
  String get showroomBodySports => 'اسپورٹس کار';

  @override
  String get showroomBodyClassic => 'کلاسک';

  @override
  String get showroomFuelPetrol => 'پیٹرول';

  @override
  String get showroomFuelDiesel => 'ڈیزل';

  @override
  String get showroomFuelHybrid => 'ہائبرڈ';

  @override
  String get showroomFuelPluginHybrid => 'پلگ اِن ہائبرڈ';

  @override
  String get showroomFuelElectric => 'الیکٹرک';

  @override
  String get showroomFuelLpg => 'LPG';

  @override
  String get showroomAutomatic => 'آٹومیٹک';

  @override
  String get showroomManual => 'مینوئل';

  @override
  String get showroomDriveFwd => 'فرنٹ وہیل ڈرائیو';

  @override
  String get showroomDriveRwd => 'ریئر وہیل ڈرائیو';

  @override
  String get showroomDriveAwd => 'آل وہیل ڈرائیو';

  @override
  String get showroomForRent => 'کرائے کے لیے';

  @override
  String get showroomUsed => 'استعمال شدہ';

  @override
  String get showroomNew => 'نئی';

  @override
  String get showroomReserved => 'ریزرو شدہ';

  @override
  String get showroomSold => 'فروخت ہو گئی';

  @override
  String get showroomRented => 'کرائے پر دی گئی';

  @override
  String showroomKm(String number) {
    return '$number km';
  }

  @override
  String get showroomPriceOnRequest => 'قیمت پوچھنے پر';

  @override
  String showroomPerDay(String price) {
    return '$price فی دن';
  }

  @override
  String showroomPerWeek(String price) {
    return '$price فی ہفتہ';
  }

  @override
  String get showroomNegotiable => 'قیمت پر بات ہو سکتی ہے';

  @override
  String get showroomFeatured => 'نمایاں';

  @override
  String get showroomSave => 'گاڑی محفوظ کریں';

  @override
  String get showroomUnsave => 'محفوظ شدہ سے ہٹائیں';

  @override
  String get showroomLoadingCar => 'گاڑی لوڈ ہو رہی ہے';

  @override
  String showroomStockNumber(String reference) {
    return 'اسٹاک نمبر $reference';
  }

  @override
  String get showroomSpecs => 'خصوصیات';

  @override
  String get showroomMileage => 'مائلیج';

  @override
  String get showroomDrive => 'ڈرائیو';

  @override
  String get showroomEngine => 'انجن';

  @override
  String get showroomPower => 'طاقت';

  @override
  String showroomHorsepower(int power) {
    return '$power hp';
  }

  @override
  String get showroomSeats => 'سیٹیں';

  @override
  String get showroomDoors => 'دروازے';

  @override
  String get showroomColour => 'رنگ';

  @override
  String get showroomWarranty => 'وارنٹی';

  @override
  String showroomMonths(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count ماہ',
      one: '$count ماہ',
    );
    return '$_temp0';
  }

  @override
  String get showroomFeatures => 'فیچرز';

  @override
  String get showroomInspection => 'معائنہ';

  @override
  String showroomScore(int score) {
    return '100 میں سے $score';
  }

  @override
  String showroomInspectedOn(String date) {
    return '$date کو معائنہ ہوا';
  }

  @override
  String get showroomSimilar => 'ملتی جلتی گاڑیاں';

  @override
  String get showroomRentByCall =>
      'یہ گاڑی کرائے پر لینے کے لیے شوروم کو کال کریں۔';

  @override
  String get showroomRentThis => 'یہ گاڑی کرائے پر لیں';

  @override
  String get showroomBookTestDrive => 'ٹیسٹ ڈرائیو بک کریں';

  @override
  String get showroomAsk => 'پوچھیں';

  @override
  String get showroomFinanceTitle => 'ماہانہ اقساط';

  @override
  String showroomPerMonth(String price) {
    return '$price ماہانہ';
  }

  @override
  String showroomFinanceLine(String down, String percent, String rate) {
    return '$down ایڈوانس ($percent%)، $rate% سالانہ';
  }

  @override
  String get showroomFinanceNote =>
      'یہ اندازہ ہے، فنانس کی پیشکش نہیں۔ شرائط کی تصدیق شوروم کرتا ہے۔';

  @override
  String get showroomVisit => 'شوروم تشریف لائیں';

  @override
  String showroomHours(String opens, String closes) {
    return '$opens سے $closes تک کھلا';
  }

  @override
  String showroomClosedOn(String days) {
    return '$days کو بند';
  }

  @override
  String get showroomAskTitle => 'شوروم سے پوچھیں';

  @override
  String get showroomKindQuestion => 'سوال';

  @override
  String get showroomKindQuote => 'قیمت معلوم کریں';

  @override
  String get showroomKindCallBack => 'مجھے واپس کال کریں';

  @override
  String showroomInquiryTemplate(String car) {
    return 'السلام علیکم، مجھے $car میں دلچسپی ہے۔ کیا یہ ابھی دستیاب ہے؟';
  }

  @override
  String get showroomWriteQuestion => 'اپنا سوال لکھیں۔';

  @override
  String get showroomInquirySent => 'بھیج دیا گیا۔ شوروم آپ سے رابطہ کرے گا۔';

  @override
  String get showroomYourPhone => 'آپ کا فون';

  @override
  String get showroomPhoneHelp => 'تاکہ شوروم آپ کو کال کر سکے۔';

  @override
  String get showroomYourDetails => 'آپ کی تفصیلات';

  @override
  String get showroomNoteHint => 'شوروم کے لیے نوٹ (اختیاری)';

  @override
  String get showroomRentOff => 'کرایہ کی سہولت نہیں';

  @override
  String get showroomRentOffMessage =>
      'یہ شوروم ایپ میں گاڑیاں کرائے پر نہیں دیتا۔';

  @override
  String get showroomNotBookable => 'ابھی ایپ میں کرائے پر نہیں لی جا سکتی';

  @override
  String get showroomNotBookableMessage =>
      'کرائے کے بارے میں پوچھنے کے لیے شوروم کو کال کریں۔';

  @override
  String get showroomLoadingDays => 'خالی دن لوڈ ہو رہے ہیں';

  @override
  String get showroomChooseDays => 'اپنے دن منتخب کریں';

  @override
  String get showroomTapPickup =>
      'گاڑی لینے کے دن پر، پھر واپسی کے دن پر ٹیپ کریں۔';

  @override
  String get showroomTapReturn => 'اب واپسی کے دن پر ٹیپ کریں۔';

  @override
  String get showroomClosedThatDay => 'شوروم اس دن بند ہوتا ہے۔';

  @override
  String get showroomDaysTaken =>
      'ان میں سے کچھ دنوں میں گاڑی بک ہے۔ دوسرے دن منتخب کریں۔';

  @override
  String showroomDaysRule(int min, int max) {
    return '$min سے $max دن کے لیے کرائے پر لیں۔';
  }

  @override
  String get showroomPickupDay => 'گاڑی لینا';

  @override
  String get showroomReturnDay => 'واپسی';

  @override
  String get showroomTaken => 'بک شدہ';

  @override
  String get showroomClosed => 'بند';

  @override
  String get showroomEarlierMonth => 'پچھلا مہینہ';

  @override
  String get showroomLaterMonth => 'اگلا مہینہ';

  @override
  String showroomDaysCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count دن',
      one: '$count دن',
    );
    return '$_temp0';
  }

  @override
  String get showroomPickupTime => 'گاڑی لینے کا وقت';

  @override
  String get showroomDeliveryTime => 'ڈیلیوری کا وقت';

  @override
  String get showroomNoTimesToday =>
      'آج گاڑی لینے کا کوئی وقت باقی نہیں۔ کوئی اور دن منتخب کریں۔';

  @override
  String get showroomExtras => 'اضافی چیزیں';

  @override
  String get showroomInsurance => 'انشورنس';

  @override
  String get showroomDelivery => 'گاڑی مجھ تک پہنچائیں';

  @override
  String get showroomFree => 'مفت';

  @override
  String get showroomDeliveryAddress => 'گاڑی پہنچانے کا پتا';

  @override
  String get showroomWriteAddress => 'وہ پتا لکھیں جہاں گاڑی لانی ہے۔';

  @override
  String showroomRentAndPay(String amount) {
    return 'کرائے پر لیں اور $amount ادا کریں';
  }

  @override
  String get showroomRentNow => 'ابھی کرائے پر لیں';

  @override
  String get showroomRentalBooked => 'آپ کا کرایہ بک ہو گیا۔';

  @override
  String get showroomPaidMessage => 'شکریہ۔ آپ کی ادائیگی ہو گئی۔';

  @override
  String get showroomNotPaidMessage =>
      'ابھی ادائیگی نہیں ہوئی۔ گاڑی رکھنے کے لیے ہولڈ ختم ہونے سے پہلے ادا کریں۔';

  @override
  String get showroomPriceTitle => 'قیمت';

  @override
  String get showroomRentLabel => 'کرایہ';

  @override
  String get showroomTotal => 'کل رقم';

  @override
  String get showroomPayInApp => 'ایپ میں ادا شدہ';

  @override
  String get showroomDepositNow => 'ڈپازٹ ایپ میں ادا شدہ';

  @override
  String get showroomAtPickup => 'گاڑی لیتے وقت';

  @override
  String get showroomSecurityDeposit => 'سیکیورٹی ڈپازٹ';

  @override
  String showroomSecurityOnline(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other:
          'ابھی ایپ میں ادا ہوتا ہے اور واپسی کے $count دن کے اندر لوٹا دیا جاتا ہے۔',
      one:
          'ابھی ایپ میں ادا ہوتا ہے اور واپسی کے $count دن کے اندر لوٹا دیا جاتا ہے۔',
      zero: 'ابھی ایپ میں ادا ہوتا ہے اور واپسی پر لوٹا دیا جاتا ہے۔',
    );
    return '$_temp0';
  }

  @override
  String showroomSecurityAtShowroom(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other:
          'گاڑی لیتے وقت شوروم میں ادا ہوتا ہے اور واپسی کے $count دن کے اندر لوٹا دیا جاتا ہے۔',
      one:
          'گاڑی لیتے وقت شوروم میں ادا ہوتا ہے اور واپسی کے $count دن کے اندر لوٹا دیا جاتا ہے۔',
      zero:
          'گاڑی لیتے وقت شوروم میں ادا ہوتا ہے اور واپسی پر لوٹا دیا جاتا ہے۔',
    );
    return '$_temp0';
  }

  @override
  String get showroomDueNow => 'ابھی واجب الادا';

  @override
  String showroomCancelHours(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'گاڑی لینے سے $count گھنٹے پہلے تک مفت منسوخی۔',
      one: 'گاڑی لینے سے $count گھنٹہ پہلے تک مفت منسوخی۔',
    );
    return '$_temp0';
  }

  @override
  String get showroomRentalTerms => 'کرائے کی شرائط';

  @override
  String get showroomRentalTitle => 'کرایہ';

  @override
  String get showroomLoadingRental => 'کرایہ لوڈ ہو رہا ہے';

  @override
  String showroomReference(String reference) {
    return 'بکنگ $reference';
  }

  @override
  String showroomPayBy(String time) {
    return 'گاڑی رکھنے کے لیے $time تک ادا کریں۔';
  }

  @override
  String showroomPayAmount(String amount) {
    return '$amount ادا کریں';
  }

  @override
  String get showroomCancelRental => 'کرایہ منسوخ کریں';

  @override
  String get showroomCancelRentalTitle => 'یہ کرایہ منسوخ کریں؟';

  @override
  String get showroomCancelRentalMessage =>
      'گاڑی دوسروں کے لیے دوبارہ دستیاب ہو جائے گی۔';

  @override
  String get showroomCancelPaidMessage =>
      'ریفنڈ شوروم کی منسوخی کی شرائط کے مطابق ہو گا۔';

  @override
  String get showroomRentalCancelled => 'کرایہ منسوخ ہو گیا۔';

  @override
  String get showroomCancelledByYou => 'آپ نے یہ کرایہ منسوخ کیا۔';

  @override
  String get showroomCancelledUnpaid =>
      'وقت پر ادائیگی نہ ہونے پر منسوخ ہو گیا۔';

  @override
  String get showroomCancelledByShowroom => 'شوروم نے یہ کرایہ منسوخ کیا۔';

  @override
  String get showroomYourDays => 'آپ کے دن';

  @override
  String get showroomBroughtOn => 'آپ تک پہنچائی گئی';

  @override
  String get showroomBroughtTo => 'پتا';

  @override
  String showroomDayAt(String day, String time) {
    return '$day کو $time';
  }

  @override
  String get showroomIncluded => 'شامل';

  @override
  String get showroomPayment => 'ادائیگی';

  @override
  String get showroomState => 'حالت';

  @override
  String get showroomRefund => 'ریفنڈ';

  @override
  String get showroomWhereToPickUp => 'کہاں سے لیں';

  @override
  String get showroomBringLicence =>
      'گاڑی لیتے وقت اپنا ڈرائیونگ لائسنس اور شناختی کارڈ لائیں۔';

  @override
  String get showroomAwaitingPayment => 'ادائیگی کا انتظار';

  @override
  String get showroomConfirmed => 'تصدیق شدہ';

  @override
  String get showroomPickedUp => 'لے لی گئی';

  @override
  String get showroomReturned => 'واپس ہو گئی';

  @override
  String get showroomCancelled => 'منسوخ';

  @override
  String get showroomUnpaid => 'ادائیگی نہیں ہوئی';

  @override
  String get showroomDepositPaid => 'ڈپازٹ ادا ہو گیا';

  @override
  String get showroomPaid => 'ادا شدہ';

  @override
  String get showroomRefundDue => 'ریفنڈ راستے میں ہے';

  @override
  String get showroomRefunded => 'رقم واپس ہو گئی';

  @override
  String get showroomSecurityDue => 'ادا کرنا ہے';

  @override
  String get showroomSecurityHeld => 'شوروم کے پاس';

  @override
  String get showroomSecurityReturnDue => 'واپس کیا جا رہا ہے';

  @override
  String get showroomSecurityReturned => 'واپس کر دیا گیا';

  @override
  String get showroomTestDrivesOff => 'ٹیسٹ ڈرائیو کی سہولت نہیں';

  @override
  String showroomTestDriveIntro(int minutes) {
    return 'شوروم کی ٹیم کے ساتھ تقریباً $minutes منٹ کی ڈرائیو۔ دن اور وقت منتخب کریں، شوروم اس کی تصدیق کرے گا۔';
  }

  @override
  String get showroomChooseDay => 'دن';

  @override
  String get showroomChooseTime => 'وقت منتخب کریں';

  @override
  String get showroomNoTimesThatDay =>
      'اس دن کوئی وقت خالی نہیں۔ کوئی اور دن منتخب کریں۔';

  @override
  String showroomBookAt(String day, String time) {
    return '$day کو $time پر بک کریں';
  }

  @override
  String get showroomTestDriveBooked =>
      'ٹیسٹ ڈرائیو کی درخواست بھیج دی گئی۔ شوروم اس کی تصدیق کرے گا۔';

  @override
  String get showroomTestDrive => 'ٹیسٹ ڈرائیو';

  @override
  String get showroomDetails => 'تفصیلات';

  @override
  String get showroomHowLong => 'کتنی دیر';

  @override
  String showroomMinutes(int minutes) {
    return '$minutes منٹ';
  }

  @override
  String get showroomTheirReply => 'شوروم کا جواب';

  @override
  String get showroomCancelTestDrive => 'ٹیسٹ ڈرائیو منسوخ کریں';

  @override
  String get showroomCancelTestDriveTitle => 'یہ ٹیسٹ ڈرائیو منسوخ کریں؟';

  @override
  String get showroomCancelTestDriveMessage => 'شوروم کو بتا دیا جائے گا۔';

  @override
  String get showroomTestDriveCancelled => 'ٹیسٹ ڈرائیو منسوخ ہو گئی۔';

  @override
  String get showroomRentals => 'کرائے';

  @override
  String get showroomTestDrives => 'ٹیسٹ ڈرائیوز';

  @override
  String get showroomCarsOffered => 'پیش کی گئی گاڑیاں';

  @override
  String get showroomInquiries => 'پوچھ گچھ';

  @override
  String get showroomSignInTitle => 'اپنی بکنگز دیکھنے کے لیے سائن ان کریں';

  @override
  String get showroomSignInMessage =>
      'آپ کے کرائے، ٹیسٹ ڈرائیوز، پیش کی گئی گاڑیاں اور پوچھ گچھ یہاں محفوظ ہیں۔';

  @override
  String get showroomNothingHere => 'یہاں دکھانے کو کچھ نہیں';

  @override
  String get showroomNoRentals => 'ابھی کوئی کرایہ نہیں';

  @override
  String get showroomNoRentalsMessage =>
      'آپ کی کرائے پر لی گئی گاڑیاں یہاں نظر آتی ہیں۔';

  @override
  String get showroomSeeCarsForRent => 'کرائے کی گاڑیاں دیکھیں';

  @override
  String showroomDayToDay(String from, String to) {
    return '$from سے $to تک';
  }

  @override
  String get showroomNoTestDrives => 'ابھی کوئی ٹیسٹ ڈرائیو نہیں';

  @override
  String get showroomNoTestDrivesMessage => 'گاڑی کے صفحے سے بک کریں۔';

  @override
  String get showroomOfferAnother => 'کوئی اور گاڑی پیش کریں';

  @override
  String get showroomNoCarsOffered => 'ابھی کوئی گاڑی پیش نہیں کی';

  @override
  String get showroomNoCarsOfferedMessage =>
      'اپنی گاڑی پیش کریں، شوروم آپ کو قیمت کی آفر دے گا۔';

  @override
  String showroomOfferOf(String amount) {
    return 'آفر: $amount';
  }

  @override
  String get showroomAskShowroom => 'شوروم سے سوال پوچھیں';

  @override
  String get showroomNoInquiries => 'ابھی کوئی پوچھ گچھ نہیں';

  @override
  String get showroomNoInquiriesMessage =>
      'شوروم سے پوچھے گئے سوالات اور ان کے جواب یہاں نظر آتے ہیں۔';

  @override
  String get showroomCarOffered => 'گاڑی پیش کی گئی';

  @override
  String get showroomTheirOffer => 'شوروم کی آفر';

  @override
  String get showroomWhatYouSent => 'آپ نے کیا بھیجا';

  @override
  String get showroomTrim => 'ویرینٹ';

  @override
  String get showroomAskingPrice => 'مانگی گئی قیمت';

  @override
  String get showroomPhotos => 'تصاویر';

  @override
  String get showroomInquiry => 'پوچھ گچھ';

  @override
  String get showroomYouAsked => 'آپ نے پوچھا';

  @override
  String get showroomNoReplyYet => 'ابھی کوئی جواب نہیں۔ شوروم جلد جواب دے گا۔';

  @override
  String get showroomRequested => 'شوروم کا انتظار';

  @override
  String get showroomCompleted => 'ہو گیا';

  @override
  String get showroomReceived => 'موصول';

  @override
  String get showroomContacted => 'رابطے میں';

  @override
  String get showroomOfferMade => 'آفر دی گئی';

  @override
  String get showroomBought => 'شوروم نے خرید لی';

  @override
  String get showroomDeclined => 'مسترد';

  @override
  String get showroomWaitingReply => 'جواب کا انتظار';

  @override
  String get showroomAnswered => 'جواب دیا گیا';

  @override
  String get showroomClosedInquiry => 'بند';

  @override
  String get showroomSellOff => 'گاڑی بیچنے کی سہولت نہیں';

  @override
  String get showroomSellSignIn =>
      'شوروم کو اپنی گاڑی پیش کرنے کے لیے سائن ان کریں۔';

  @override
  String get showroomSellIntro =>
      'اپنی گاڑی کے بارے میں بتائیں اور تصاویر شامل کریں۔ شوروم اسے دیکھ کر آپ کو آفر دے گا۔';

  @override
  String get showroomYourCar => 'آپ کی گاڑی';

  @override
  String get showroomRequired => 'ضروری';

  @override
  String showroomYearRule(int year) {
    return '1950 سے $year تک کا کوئی سال';
  }

  @override
  String get showroomMileageKm => 'مائلیج (km)';

  @override
  String get showroomTrimOptional => 'ویرینٹ (اختیاری)';

  @override
  String get showroomColourOptional => 'رنگ (اختیاری)';

  @override
  String showroomPhotosCount(int count, int max) {
    return 'تصاویر ($max میں سے $count)';
  }

  @override
  String get showroomAddPhoto => 'تصویر شامل کریں';

  @override
  String get showroomRemovePhoto => 'تصویر ہٹائیں';

  @override
  String get showroomPhotoType =>
      '8 MB تک کی JPEG، PNG یا WebP تصویر منتخب کریں۔';

  @override
  String get showroomPriceAndContact => 'قیمت اور رابطہ';

  @override
  String showroomAskingOptional(String currency) {
    return '$currency میں آپ کی قیمت (اختیاری)';
  }

  @override
  String get showroomAskingHelp => 'شوروم کی آفر لینے کے لیے خالی چھوڑ دیں۔';

  @override
  String get showroomNotesOptional => 'گاڑی کے بارے میں کچھ اور (اختیاری)';

  @override
  String showroomSendingPhotos(int index, int total) {
    return 'تصویر $index از $total بھیجی جا رہی ہے';
  }

  @override
  String get showroomSendOffer => 'شوروم کو بھیجیں';

  @override
  String get showroomOfferSent =>
      'بھیج دیا گیا۔ شوروم آفر کے ساتھ آپ سے رابطہ کرے گا۔';

  @override
  String get showroomSavedSignIn => 'گاڑیاں محفوظ کرنے کے لیے سائن ان کریں';

  @override
  String get showroomSavedSignInMessage =>
      'محفوظ گاڑیاں آپ کے تمام ڈیوائسز پر رہتی ہیں۔';

  @override
  String get showroomNoSaved => 'ابھی کوئی محفوظ گاڑی نہیں';

  @override
  String get showroomNoSavedMessage =>
      'کسی گاڑی کو یہاں رکھنے کے لیے دل پر ٹیپ کریں۔';

  @override
  String get showroomBrowseCars => 'گاڑیاں دیکھیں';

  @override
  String get noNotificationsMessageShowroom =>
      'آپ کے کرائے، ٹیسٹ ڈرائیوز اور آفرز کی خبریں یہاں نظر آئیں گی۔';

  @override
  String get showroomNotFound => 'ہمیں یہ نہیں ملا۔ شاید اسے ہٹا دیا گیا ہے۔';

  @override
  String get boutiquesTitle => 'بوتیک';

  @override
  String get boutiquesLoading => 'بوتیک لوڈ ہو رہے ہیں';

  @override
  String get boutiquesEmptyTitle => 'ابھی کوئی بوتیک نہیں';

  @override
  String get boutiquesEmptyMessage => 'اسٹور کے بوتیک یہاں نظر آئیں گے۔';

  @override
  String boutiqueProductCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count پروڈکٹس',
      one: '$count پروڈکٹ',
      zero: 'کوئی پروڈکٹ نہیں',
    );
    return '$_temp0';
  }

  @override
  String boutiqueFrom(String name) {
    return '$name کی جانب سے';
  }

  @override
  String boutiqueOpen(String name) {
    return '$name کھولیں';
  }

  @override
  String get boutiqueNoProductsTitle => 'ابھی یہاں کوئی پروڈکٹ نہیں';

  @override
  String get boutiqueNoProductsMessage =>
      'اس بوتیک نے ابھی کوئی پروڈکٹ شامل نہیں کی۔ جلد دوبارہ دیکھیں۔';

  @override
  String boutiqueSubtotal(String name, String amount) {
    return '$name: $amount';
  }

  @override
  String offerBuyGetFree(int buy, int get) {
    return '$buy خریدیں، $get مفت پائیں';
  }

  @override
  String offerBuyGetPercent(int buy, int get, int percent) {
    return '$buy خریدیں، $get پر $percent% رعایت پائیں';
  }

  @override
  String offerSaving(String offer, String amount) {
    return '$offer: آپ کی $amount کی بچت';
  }

  @override
  String get wheelTitle => 'وہیل گھمائیں';

  @override
  String get wheelBannerText => 'اگلے آرڈر کے لیے ڈسکاؤنٹ کوڈ جیتیں۔';

  @override
  String get wheelBannerButton => 'گھمائیں';

  @override
  String get wheelRuleOnce =>
      'ایک اسپن۔ ہر انعام ایک آرڈر کے لیے ڈسکاؤنٹ کوڈ ہے۔';

  @override
  String get wheelRuleDay =>
      'روزانہ ایک اسپن۔ ہر انعام ایک آرڈر کے لیے ڈسکاؤنٹ کوڈ ہے۔';

  @override
  String get wheelRuleWeek =>
      'ہر ہفتے ایک اسپن۔ ہر انعام ایک آرڈر کے لیے ڈسکاؤنٹ کوڈ ہے۔';

  @override
  String get wheelSpin => 'گھمائیں';

  @override
  String get wheelSignIn => 'گھمانے کے لیے سائن ان کریں';

  @override
  String wheelNextSpin(String when) {
    return 'اگلا اسپن: $when';
  }

  @override
  String get wheelNoMoreSpins => 'آپ کا اسپن ہو چکا ہے۔';

  @override
  String wheelWon(String label) {
    return 'آپ نے جیتا: $label';
  }

  @override
  String get wheelNoPrizeTitle => 'اس بار کوئی انعام نہیں';

  @override
  String get wheelNoPrizeMessage => 'کھیلنے کا شکریہ۔';

  @override
  String wheelPercentOff(int percent) {
    return 'آپ کے آرڈر پر $percent% رعایت';
  }

  @override
  String wheelAmountOff(String amount) {
    return 'آپ کے آرڈر پر $amount کی رعایت';
  }

  @override
  String wheelMinOrder(String amount) {
    return '$amount یا زیادہ کے آرڈرز پر';
  }

  @override
  String get wheelYourCode => 'آپ کا کوڈ';

  @override
  String wheelCodeUntil(String date) {
    return 'ایک آرڈر کے لیے، $date تک';
  }

  @override
  String get wheelCodeExpired => 'اس کوڈ کی میعاد ختم ہو گئی ہے۔';

  @override
  String get wheelCopy => 'کاپی کریں';

  @override
  String get wheelCopied => 'کوڈ کاپی ہو گیا';

  @override
  String get wheelUseInCart => 'کارٹ میں استعمال کریں';

  @override
  String get wheelClosedTitle => 'وہیل ابھی آرام میں ہے';

  @override
  String get wheelClosedMessage =>
      'اس وقت گھمانے کو کوئی وہیل نہیں۔ جلد دوبارہ دیکھیں۔';

  @override
  String get wheelLastPrize => 'آپ کا تازہ ترین انعام';

  @override
  String wheelSemantics(String labels) {
    return 'انعامی وہیل: $labels';
  }

  @override
  String get groupBuyTitle => 'مل کر خریدیں';

  @override
  String groupPricePill(String price) {
    return 'گروپ قیمت $price';
  }

  @override
  String groupUsualPrice(String price) {
    return 'عام قیمت $price';
  }

  @override
  String groupJoinedOf(int members, int size) {
    return '$size میں سے $members شامل ہو چکے';
  }

  @override
  String groupPlacesLeft(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'بس $count اور چاہئیں',
      one: 'بس $count اور چاہیے',
    );
    return '$_temp0';
  }

  @override
  String groupEndsIn(String time) {
    return '$time میں ختم';
  }

  @override
  String groupStartHint(int size) {
    return 'گروپ شروع کریں۔ $size لوگ شامل ہونے پر ہر ایک کو یہ قیمت ملے گی۔';
  }

  @override
  String get groupHowItWorks =>
      'شامل ہونا مفت ہے۔ گروپ پورا ہونے پر آپ کو اس قیمت کا آرڈر ملے گا جس کی ادائیگی 24 گھنٹوں میں کرنی ہو گی۔ وقت پر پورا نہ ہوا تو کوئی رقم نہیں کٹے گی۔';

  @override
  String get groupJoin => 'گروپ میں شامل ہوں';

  @override
  String get groupSignInToJoin => 'شامل ہونے کے لیے سائن ان کریں';

  @override
  String groupYouAreIn(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'آپ $count آئٹمز کے ساتھ گروپ میں ہیں',
      one: 'آپ $count آئٹم کے ساتھ گروپ میں ہیں',
    );
    return '$_temp0';
  }

  @override
  String get groupLeave => 'گروپ چھوڑیں';

  @override
  String get groupJoinedMessage =>
      'آپ شامل ہو گئے! گروپ پورا ہونے پر ہم آپ کو بتائیں گے۔';

  @override
  String get groupLeftMessage => 'آپ نے گروپ چھوڑ دیا۔';

  @override
  String get groupCompleteMessage =>
      'گروپ پورا ہو گیا! 24 گھنٹوں میں اپنا آرڈر ادا کریں۔';

  @override
  String get groupInvite => 'دوستوں کو دعوت دیں';

  @override
  String get myGroups => 'میرے گروپس';

  @override
  String get myGroupsEmptyTitle => 'ابھی کوئی گروپ نہیں';

  @override
  String get myGroupsEmptyMessage =>
      'گروپ قیمت والی کسی پروڈکٹ کے گروپ میں شامل ہوں، وہ یہاں نظر آئے گا۔';

  @override
  String get groupStatusOpen => 'کھلا';

  @override
  String get groupStatusComplete => 'مکمل';

  @override
  String get groupStatusFailed => 'پورا نہ ہوا';

  @override
  String groupPay(String amount) {
    return '$amount ادا کریں';
  }

  @override
  String groupPayBy(String when) {
    return '$when تک ادا کریں';
  }

  @override
  String groupPaid(String number) {
    return 'ادا شدہ · آرڈر $number';
  }

  @override
  String groupAwaitingPayment(String number) {
    return 'آرڈر $number: دکان کی جانب سے ادائیگی کی تصدیق کا انتظار ہے۔';
  }

  @override
  String get groupPayEnded => 'ادائیگی کا وقت ختم ہو چکا ہے۔';

  @override
  String get groupOrderCancelled =>
      '24 گھنٹوں میں ادائیگی نہ ہونے پر آرڈر منسوخ ہو گیا۔';

  @override
  String get groupSoldOut =>
      'آپ کا آرڈر بننے سے پہلے اسٹاک ختم ہو گیا۔ آپ سے کوئی رقم نہیں لی گئی۔';

  @override
  String get groupUnavailable =>
      'یہ اب دستیاب نہیں، اس لیے کوئی آرڈر نہیں بنا۔ آپ سے کوئی رقم نہیں لی گئی۔';

  @override
  String get groupFailedNote =>
      'وقت پر کافی لوگ شامل نہیں ہوئے۔ آپ سے کوئی رقم نہیں لی گئی۔';

  @override
  String get groupPaidMessage => 'ادائیگی ہو گئی۔ شکریہ!';

  @override
  String get groupNotPaidMessage =>
      'ابھی ادائیگی نہیں ہوئی۔ \"میرے گروپس\" سے ادا کریں۔';

  @override
  String groupProgressSemantics(int members, int size) {
    return 'گروپ: $size میں سے $members شامل';
  }

  @override
  String get groupPlaceHint => 'گروپ پورا ہونے پر آپ کا آرڈر یہاں پہنچے گا۔';

  @override
  String get shopLiveTitle => 'لائیو شاپنگ';

  @override
  String get shopLiveNowBadge => 'ابھی لائیو';

  @override
  String get shopLiveBannerText =>
      'دیکھیں اور دکھائی جانے والی پروڈکٹس خریدیں۔';

  @override
  String get shopLiveBannerWatch => 'دیکھیں';

  @override
  String shopLiveBannerNext(String when) {
    return 'اگلا لائیو: $when';
  }

  @override
  String get shopLiveBannerDetails => 'تفصیلات';

  @override
  String get shopLiveStartsIn => 'شروع ہونے میں';

  @override
  String shopLiveStartsAt(String when) {
    return '$when کو شروع ہو گا';
  }

  @override
  String get shopLiveStartingSoon => 'جلد شروع ہو رہا ہے';

  @override
  String get shopLiveUnitDays => 'دن';

  @override
  String get shopLiveUnitHours => 'گھنٹے';

  @override
  String get shopLiveUnitMinutes => 'منٹ';

  @override
  String get shopLiveUnitSeconds => 'سیکنڈ';

  @override
  String get shopLiveRemindMe => 'مجھے یاد دلائیں';

  @override
  String get shopLiveRemindSignIn => 'یاد دہانی کے لیے سائن ان کریں';

  @override
  String get shopLiveReminded => 'ہم آپ کو یاد دلائیں گے';

  @override
  String get shopLiveRemindedHint => 'شروع ہونے پر آپ کو اطلاع ملے گی۔';

  @override
  String get shopLiveRemindOff => 'مجھے یاد نہ دلائیں';

  @override
  String get shopLiveNowShowing => 'ابھی دکھایا جا رہا ہے';

  @override
  String get shopLiveProducts => 'اس لائیو میں';

  @override
  String get shopLiveEndedTitle => 'یہ لائیو ختم ہو چکا ہے';

  @override
  String get shopLiveEndedMessage => 'اس کی پروڈکٹس اب بھی خریدی جا سکتی ہیں۔';

  @override
  String get shopLiveCancelledTitle => 'یہ لائیو منسوخ ہو گیا';

  @override
  String get shopLiveCancelledMessage =>
      'یہ نہیں ہو گا۔ اس کی پروڈکٹس اب بھی خریدی جا سکتی ہیں۔';

  @override
  String shopLiveOpenOn(String platform) {
    return '$platform پر کھولیں';
  }

  @override
  String shopLiveVideoSemantics(String title) {
    return 'لائیو ویڈیو: $title';
  }

  @override
  String get shopLiveMissingTitle => 'یہ لائیو دستیاب نہیں';

  @override
  String get shopLiveMissingMessage =>
      'شاید اسے ہٹا دیا گیا ہے۔ اس کے بجائے دکان دیکھیں۔';

  @override
  String get roadTabNow => 'ابھی';

  @override
  String get roadTabJobs => 'کام';

  @override
  String get roadTabDays => 'میرے دن';

  @override
  String get roadHeadingTo => 'آپ جا رہے ہیں';

  @override
  String get roadPickUpFrom => 'یہاں سے اٹھائیں';

  @override
  String get roadCollectCash => 'نقد وصول کریں';

  @override
  String get roadNothingToCollect => 'کچھ وصول نہیں کرنا';

  @override
  String get roadNewJobs => 'نئے کام';

  @override
  String get roadCashToday => 'آج کا نقد';

  @override
  String get roadDeliveredToday => 'آج پہنچائے گئے';

  @override
  String get roadCashCollected => 'وصول شدہ نقد';

  @override
  String get roadDeliveries => 'ڈیلیوریز';

  @override
  String get roadDistance => 'فاصلہ';

  @override
  String get roadKm => 'km';

  @override
  String get roadGoOnDuty => 'ڈیوٹی پر آئیں';

  @override
  String get roadOffTitle => 'آپ ڈیوٹی سے باہر ہیں';

  @override
  String get roadOffMessage => 'واپس آنے تک آپ کو کوئی نیا کام نہیں ملے گا۔';

  @override
  String get roadFreeTitle => 'راستہ صاف ہے';

  @override
  String get roadFreeMessage =>
      'ابھی آپ کے پاس کوئی کام نہیں۔ نیا کام یہاں نظر آئے گا اور آپ کو اطلاع ملے گی۔';

  @override
  String get roadMine => 'آپ کے پاس';

  @override
  String get roadAssignedByCompany =>
      'کام آپ کی کمپنی دیتی ہے۔ دیتے ہی وہ یہاں نظر آتے ہیں۔';

  @override
  String get roadNoneWaiting => 'اس وقت کوئی کام کوریئر کا منتظر نہیں۔';

  @override
  String get roadGoOnToSee => 'منتظر کام دیکھنے کے لیے ڈیوٹی پر آئیں۔';

  @override
  String get roadTake => 'کام لیں';

  @override
  String get roadSlidePickedUp => 'اٹھانے کے بعد سلائیڈ کریں';

  @override
  String get roadSlideOnTheWay => 'روانہ ہوتے وقت سلائیڈ کریں';

  @override
  String get roadSlideDelivered => 'پہنچانے کے بعد سلائیڈ کریں';

  @override
  String get roadCall => 'کال کریں';

  @override
  String get roadDetails => 'کام کی تفصیلات';

  @override
  String get roadStages => 'اب تک کیا ہوا';

  @override
  String get roadDone => 'مکمل شدہ کام';

  @override
  String get roadNoneDone =>
      'آپ کے مکمل شدہ کام پچھلے 30 دن کے یہاں نظر آتے ہیں۔';

  @override
  String get roadPeriodToday => 'آج';

  @override
  String get roadPeriodWeek => '7 دن';

  @override
  String get roadPeriodMonth => '30 دن';

  @override
  String get roadCashNote =>
      'گاہکوں نے آپ کی کمپنی کے لیے جو نقد آپ کو دیا۔ یہ آپ کی تنخواہ نہیں۔';

  @override
  String get roadDeliveredTitle => 'پہنچا دیا گیا';

  @override
  String roadDeliveredCash(String amount) {
    return 'اس کام سے آپ کے پاس کمپنی کے $amount نقد ہیں۔';
  }

  @override
  String get roadNext => 'جاری رکھیں';

  @override
  String roadContactCompany(String company) {
    return '$company سے رابطہ کریں';
  }

  @override
  String roadMoreJobs(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'آپ کے پاس $count اور کام',
      one: 'آپ کے پاس $count اور کام',
    );
    return '$_temp0';
  }

  @override
  String roadSince(String time) {
    return '$time سے';
  }

  @override
  String get roadMarkDelivered => 'ابھی پہنچایا ہوا نشان زد کریں؟';

  @override
  String get roadMarkDeliveredMessage =>
      'گاہک کو بتایا جائے گا کہ ان کا پارسل پہنچ گیا۔';

  @override
  String get roadRecenter => 'پورا راستہ دکھائیں';

  @override
  String get roadSignInTitle => 'اپنی کمپنیوں کے ساتھ سڑک پر';

  @override
  String get roadPay => 'آپ کی تنخواہ';

  @override
  String get roadEarned => 'آپ نے کیا کمایا';

  @override
  String get roadEarnedToday => 'آج کی کمائی';

  @override
  String get roadPayNote =>
      'آپ کی تنخواہ آپ کی کمپنی کے ریٹس کے حساب سے گنی جاتی ہے، اور کمپنی آپ کو ادا کرتی ہے۔ نقد رقم کمپنی کی ہے۔';

  @override
  String giftSentenceName(String name) {
    return '$name کے لیے پھول';
  }

  @override
  String giftSentenceOccasion(String words) {
    return '$words کہنے کے لیے';
  }

  @override
  String giftSentenceCity(String city) {
    return '$city میں';
  }

  @override
  String giftSentenceWhen(String when) {
    return 'پہنچیں $when';
  }

  @override
  String get giftSentenceNameHint => 'نام';

  @override
  String get giftSentenceOccasionHint => 'کوئی پیاری بات';

  @override
  String get giftSentenceCityHint => 'شہر';

  @override
  String get giftSentenceWhenHint => 'آپ کے منتخب دن';

  @override
  String get giftSentenceNameTitle => 'پھول کس کے لیے ہیں؟';

  @override
  String get giftSentenceOccasionTitle => 'آپ کیا کہنا چاہیں گے؟';

  @override
  String get giftSentenceCityTitle => 'انہیں کہاں بھیجنا ہے؟';

  @override
  String get giftSentenceWhenTitle => 'یہ کب پہنچیں؟';

  @override
  String get giftSentenceShow => 'پھول دکھائیں';

  @override
  String get giftSentenceKept => 'آپ کے جوابات آرڈر کی تفصیل خود بھر دیتے ہیں۔';

  @override
  String get giftPhraseLove => 'محبت ہے آپ سے';

  @override
  String get giftPhraseBirthday => 'سالگرہ مبارک';

  @override
  String get giftPhraseAnniversary => 'شادی کی سالگرہ مبارک';

  @override
  String get giftPhraseCongratulations => 'مبارک ہو';

  @override
  String get giftPhraseBaby => 'ننھے مہمان خوش آمدید';

  @override
  String get giftPhraseGetWell => 'جلد صحت یاب ہوں';

  @override
  String get giftPhraseThanks => 'شکریہ';

  @override
  String get giftPhraseSorry => 'معذرت';

  @override
  String get giftPhraseSympathy => 'میں ساتھ ہوں';

  @override
  String get giftPhraseEid => 'عید مبارک';

  @override
  String get giftPhraseMothers => 'ماؤں کا دن مبارک';

  @override
  String giftCardWrites(String name) {
    return '$name کے لیے کارڈ';
  }

  @override
  String get giftCardSomeone => 'کسی اپنے';

  @override
  String get giftCardUse => 'یہ کارڈ استعمال کریں';

  @override
  String get giftCardAnother => 'کوئی اور جملہ';

  @override
  String get giftCardKept => 'آپ کے آرڈر کے لیے محفوظ';

  @override
  String get showcaseTurnHint => 'پھول گھمائیں: ہر پنکھڑی ایک گلدستہ ہے';

  @override
  String get flowerRed => 'سرخ';

  @override
  String get flowerPink => 'گلابی';

  @override
  String get flowerOrange => 'نارنجی';

  @override
  String get flowerYellow => 'پیلا';

  @override
  String get flowerWhite => 'سفید';

  @override
  String get flowerPurple => 'جامنی';

  @override
  String get flowerBlue => 'نیلا';

  @override
  String giftClock(int hours, int minutes) {
    return 'آج ڈیلیوری کے لیے $hours گھنٹے $minutes منٹ میں آرڈر کریں';
  }

  @override
  String flowerStems(int count) {
    return '$count پھول';
  }

  @override
  String flowerEach(String price) {
    return '$price فی پھول';
  }

  @override
  String get flowerShopTitle => 'تمام گلدستے';

  @override
  String get flowerViewCards => 'کارڈز';

  @override
  String get flowerViewIndex => 'فہرست';

  @override
  String get realtyTabHome => 'دیکھیں';

  @override
  String get realtyTabMine => 'میرا گھر';

  @override
  String get realtyProjects => 'پروجیکٹس';

  @override
  String get realtyProperties => 'جائیدادیں';

  @override
  String realtyFrom(String price) {
    return '$price سے';
  }

  @override
  String get realtyAskPrice => 'قیمت پوچھیں';

  @override
  String get realtyForSale => 'برائے فروخت';

  @override
  String get realtyForRent => 'کرائے کے لیے';

  @override
  String get realtyReadyNow => 'ابھی تیار';

  @override
  String realtyHandover(String date) {
    return 'حوالگی $date';
  }

  @override
  String realtyArea(String area) {
    return '$area مربع میٹر';
  }

  @override
  String realtyAreaFeet(String area) {
    return '$area مربع فٹ';
  }

  @override
  String realtyFloor(String floor) {
    return 'منزل $floor';
  }

  @override
  String get realtyGround => 'گراؤنڈ فلور';

  @override
  String realtyUnit(String code) {
    return 'گھر $code';
  }

  @override
  String get realtyAvailable => 'دستیاب';

  @override
  String get realtyReserved => 'محفوظ';

  @override
  String get realtySold => 'فروخت شدہ';

  @override
  String get realtySeeProject => 'پروجیکٹ دیکھیں';

  @override
  String get realtyPickFloor => 'گھر دیکھنے کے لیے منزل چنیں';

  @override
  String get realtyModels => 'گھروں کی اقسام';

  @override
  String get realtyFeatures => 'سہولیات';

  @override
  String get realtyAbout => 'تفصیل';

  @override
  String get realtyLocation => 'مقام';

  @override
  String get realtyOpenMap => 'نقشہ کھولیں';

  @override
  String get realtyFloorPlan => 'نقشۂ مکان';

  @override
  String get realtyTour => 'اندر سے دیکھیں';

  @override
  String get realtyTourHint => 'چاروں طرف دیکھنے کے لیے گھسیٹیں';

  @override
  String get realtyVideo => 'ویڈیو دیکھیں';

  @override
  String get realtyInstalments => 'آپ کی قسطیں';

  @override
  String get realtyDown => 'پیشگی ادائیگی';

  @override
  String realtyOverYears(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count سال میں',
    );
    return '$_temp0';
  }

  @override
  String get realtyEvery1 => 'ہر ماہ';

  @override
  String get realtyEvery3 => 'ہر 3 ماہ';

  @override
  String get realtyEvery6 => 'ہر 6 ماہ';

  @override
  String get realtyEvery12 => 'ہر سال';

  @override
  String get realtyPlanNote =>
      'پیشگی ادائیگی اور قسطوں کا مجموعہ قیمت کے برابر ہے۔';

  @override
  String get realtyBookVisit => 'وزٹ بک کریں';

  @override
  String get realtyAsk => 'سوال پوچھیں';

  @override
  String get realtyAskHint => 'آپ کیا جاننا چاہتے ہیں؟';

  @override
  String get realtySend => 'بھیجیں';

  @override
  String get realtyAsked => 'بھیج دیا گیا۔ دفتر آپ سے رابطہ کرے گا۔';

  @override
  String get realtyChooseDay => 'دن چنیں';

  @override
  String get realtyChooseTime => 'وقت چنیں';

  @override
  String get realtyNote => 'کچھ اور بتانا ہے؟ (اختیاری)';

  @override
  String get realtyVisitBooked => 'آپ کا وزٹ بک ہو گیا';

  @override
  String get realtyVisitBookedText => 'دفتر جلد تصدیق کرے گا۔';

  @override
  String get realtyNoSlots =>
      'ابھی کوئی وقت دستیاب نہیں۔ براہ کرم دفتر سے رابطہ کریں۔';

  @override
  String get realtyCall => 'کال کریں';

  @override
  String get realtySearchHint => 'پروجیکٹ، علاقہ یا گھر نمبر';

  @override
  String get realtyAny => 'سب';

  @override
  String get realtyBudget => 'بجٹ';

  @override
  String realtyUpTo(String price) {
    return '$price تک';
  }

  @override
  String get realtyKind => 'قسم';

  @override
  String get realtyBedroomsLabel => 'بیڈ رومز';

  @override
  String get realtyBathroomsLabel => 'باتھ رومز';

  @override
  String get realtyAreaLabel => 'رقبہ';

  @override
  String get realtyPriceLabel => 'قیمت';

  @override
  String get realtyFloorLabel => 'منزل';

  @override
  String realtyAtLeast(int count) {
    return '$count+';
  }

  @override
  String realtyShowHomes(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count گھر دکھائیں',
      zero: 'کوئی گھر نہیں',
    );
    return '$_temp0';
  }

  @override
  String realtyAvailableCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count گھر دستیاب',
      zero: 'کوئی دستیاب نہیں',
    );
    return '$_temp0';
  }

  @override
  String realtyBedrooms(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count بیڈ روم',
    );
    return '$_temp0';
  }

  @override
  String get realtyClear => 'صاف کریں';

  @override
  String get realtyFilters => 'فلٹر';

  @override
  String get realtySortArea => 'سب سے بڑا پہلے';

  @override
  String get realtyNothing => 'کچھ نہیں ملا';

  @override
  String get realtyNothingText => 'تلاش بدلیں یا دفتر سے پوچھیں۔';

  @override
  String get realtySavedEmpty => 'ابھی کچھ محفوظ نہیں';

  @override
  String get realtySavedEmptyText =>
      'گھر یہاں رکھنے اور موازنے کے لیے دل دبائیں۔';

  @override
  String get realtyCompare => 'موازنہ کریں';

  @override
  String get realtyCompareText => 'موازنے کے لیے دو یا تین گھر چنیں۔';

  @override
  String get realtySave => 'محفوظ کریں';

  @override
  String get realtyUnsave => 'محفوظ سے ہٹائیں';

  @override
  String get realtyVisits => 'میرے وزٹ';

  @override
  String get realtyVisitRequested => 'تصدیق باقی';

  @override
  String get realtyVisitConfirmed => 'تصدیق شدہ';

  @override
  String get realtyVisitDone => 'وزٹ ہو گیا';

  @override
  String get realtyVisitMissed => 'رہ گیا';

  @override
  String get realtyVisitCancelled => 'منسوخ';

  @override
  String get realtyCancelVisit => 'وزٹ منسوخ کریں';

  @override
  String get realtyCancelVisitSure => 'یہ وزٹ منسوخ کریں؟';

  @override
  String realtyContract(String number) {
    return 'معاہدہ $number';
  }

  @override
  String get realtyContractRead => 'پڑھیں اور اتفاق کریں';

  @override
  String get realtyPaid => 'ادا شدہ';

  @override
  String get realtyLeft => 'باقی';

  @override
  String realtyNextPayment(String amount, String date) {
    return 'اگلی ادائیگی: $amount، $date';
  }

  @override
  String get realtyLate => 'تاخیر';

  @override
  String get realtyPayments => 'ادائیگیاں';

  @override
  String realtyInstalmentN(String n) {
    return 'قسط $n';
  }

  @override
  String get realtyTerms => 'شرائط';

  @override
  String get realtyAgree => 'میں نے معاہدہ پڑھ لیا ہے اور متفق ہوں۔';

  @override
  String get realtyFullName => 'آپ کا پورا نام';

  @override
  String get realtySign => 'اتفاق اور دستخط';

  @override
  String realtySigned(String date, String name) {
    return '$name نے دستخط کیے، $date';
  }

  @override
  String get realtySignedDone => 'دستخط ہو گئے۔ نیا گھر مبارک ہو!';

  @override
  String get realtyMineEmpty => 'آپ کے وزٹ اور معاہدہ یہاں ہوں گے';

  @override
  String get realtySignInText =>
      'وزٹ، معاہدہ اور ادائیگیاں دیکھنے کے لیے سائن ان کریں۔';

  @override
  String get realtyNoProjects => 'پہلے پروجیکٹس جلد آ رہے ہیں';

  @override
  String get realtyOffice => 'ہم سے بات کریں';

  @override
  String get hsTabHome => 'خدمات';

  @override
  String get hsTabOrders => 'میری درخواستیں';

  @override
  String get hsTabWork => 'میرا کام';

  @override
  String get hsYourAddress => 'آپ کا پتہ';

  @override
  String get hsSetAddress => 'اپنا پتہ مقرر کریں';

  @override
  String get hsChangeAddress => 'پتہ بدلیں';

  @override
  String hsNearestJob(String job) {
    return 'قریب ترین $job';
  }

  @override
  String get hsNearYou => 'آپ کے قریب ترین';

  @override
  String get hsTopRated => 'سب سے زیادہ ریٹنگ';

  @override
  String get hsNew => 'نیا';

  @override
  String hsMeters(String m) {
    return '$m میٹر';
  }

  @override
  String get hsAway => 'دور';

  @override
  String get hsNotServed => 'ہم ابھی اس پتے پر کام نہیں کرتے۔';

  @override
  String get hsNobodyNear => 'ابھی اس پتے کے قریب کوئی دستیاب نہیں۔';

  @override
  String get hsConfirmAddress => 'پتے کی تصدیق کریں';

  @override
  String get hsMoveMap => 'نقشے کو اپنے دروازے تک لے جائیں';

  @override
  String get hsSearchStreet => 'گلی تلاش کریں';

  @override
  String get hsNoStreet => 'اس نام کی کوئی جگہ نہیں';

  @override
  String get hsDoor => 'منزل، فلیٹ یا نشانی';

  @override
  String get hsWhatProblem => 'کیا مسئلہ ہے؟';

  @override
  String get hsWhichService => 'آپ کو کیا چاہیے؟';

  @override
  String get hsOtherProblem => 'کچھ اور';

  @override
  String get hsDescribe => 'چند لفظوں میں بتائیں';

  @override
  String get hsSend => 'درخواست بھیجیں';

  @override
  String get hsAddPhoto => 'تصویر شامل کریں';

  @override
  String get hsCamera => 'تصویر لیں';

  @override
  String get hsGallery => 'تصاویر میں سے چنیں';

  @override
  String get hsNow => 'ابھی';

  @override
  String get hsWhen => 'کب؟';

  @override
  String get hsDayOver => 'آج کا وقت ختم۔ کوئی اور دن چنیں۔';

  @override
  String hsFirstTo(String name) {
    return 'پہلے $name کو ملے گی';
  }

  @override
  String get hsCash => 'نقد';

  @override
  String get hsCard => 'کارڈ';

  @override
  String hsAskFor(String name) {
    return '$name کو بلائیں';
  }

  @override
  String get hsWorks => 'پچھلے کام کی تصویر';

  @override
  String hsRatings(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count ریٹنگز',
      zero: 'ابھی کوئی ریٹنگ نہیں',
    );
    return '$_temp0';
  }

  @override
  String hsJobs(int count) {
    return 'کام';
  }

  @override
  String hsPrices(int count) {
    return 'قیمتیں';
  }

  @override
  String get hsAsking =>
      'ہم نے آپ کے قریب ترین لوگوں سے پوچھا ہے۔ ان کی قیمتیں یہاں آئیں گی۔';

  @override
  String hsUntil(String time) {
    return 'قیمتیں $time تک آئیں گی';
  }

  @override
  String get hsTagNearest => 'قریب ترین';

  @override
  String get hsTagCheapest => 'سب سے کم قیمت';

  @override
  String get hsTagRated => 'سب سے زیادہ ریٹنگ';

  @override
  String hsChoosePrice(String price) {
    return '$price چنیں';
  }

  @override
  String get hsArrival => 'پہنچیں گے';

  @override
  String get hsWarranty => 'وارنٹی';

  @override
  String get hsPaying => 'کام کے بعد ادائیگی';

  @override
  String hsDays(int count) {
    return '$count دن';
  }

  @override
  String hsMinutes(int count) {
    return 'منٹ';
  }

  @override
  String get hsCancelRequest => 'درخواست منسوخ کریں';

  @override
  String get hsCancelSure => 'یہ درخواست منسوخ کریں؟';

  @override
  String get hsWaitingPrices => 'قیمتوں کا انتظار';

  @override
  String hsChosen(String name) {
    return '$name تیار ہو رہے ہیں';
  }

  @override
  String hsOnTheWay(String name) {
    return '$name راستے میں ہیں';
  }

  @override
  String hsArrived(String name) {
    return '$name دروازے پر ہیں';
  }

  @override
  String hsWorking(String name) {
    return '$name کام کر رہے ہیں';
  }

  @override
  String get hsDone => 'کام مکمل';

  @override
  String get hsCancelled => 'منسوخ';

  @override
  String get hsExpired => 'وقت پر کسی نے جواب نہیں دیا';

  @override
  String get hsAskAgain => 'دوبارہ پوچھیں';

  @override
  String get hsMessage => 'پیغام';

  @override
  String get hsMessages => 'پیغامات';

  @override
  String get hsMessagesEmpty => 'جو مدد کرے لکھیں: دروازہ، پارکنگ، منزل۔';

  @override
  String get hsMessagesClosed => 'کام ختم ہو گیا، اس لیے گفتگو بند ہے۔';

  @override
  String get hsWrite => 'پیغام لکھیں';

  @override
  String hsHowWas(String name) {
    return '$name کا کام کیسا رہا؟';
  }

  @override
  String get hsRateHint => 'کچھ اور کہنا ہے؟ (اختیاری)';

  @override
  String get hsSendRating => 'ریٹنگ بھیجیں';

  @override
  String get hsThanks => 'شکریہ';

  @override
  String hsPayNow(String price) {
    return '$price ادا کریں';
  }

  @override
  String get hsPaid => 'ادا شدہ';

  @override
  String get hsNotPaid => 'ابھی ادا نہیں ہوا';

  @override
  String hsWarrantyUntil(String date) {
    return '$date تک وارنٹی میں';
  }

  @override
  String get hsWarrantyOver => 'وارنٹی ختم ہو گئی';

  @override
  String get hsWarrantyJob => 'وارنٹی میں مفت';

  @override
  String get hsRepairAgain => 'دوبارہ مفت ٹھیک کروائیں';

  @override
  String get hsRepairHint => 'دوبارہ کیا ہوا؟';

  @override
  String get hsComplain => 'شکایت درج کریں';

  @override
  String get hsComplainHint => 'کمپنی کو بتائیں کیا ہوا';

  @override
  String get hsComplaintSent => 'کمپنی کو آپ کی شکایت مل گئی';

  @override
  String get hsComplaintOpen => 'آپ کی شکایت دیکھی جا رہی ہے';

  @override
  String get hsComplaintReply => 'کمپنی کا جواب';

  @override
  String get hsCallCompany => 'کمپنی کو کال کریں';

  @override
  String get hsOrdersEmpty => 'آپ کی درخواستیں وارنٹی کے ساتھ یہاں ہوں گی۔';

  @override
  String get hsWorkWithUs => 'ہمارے ساتھ کام کریں';

  @override
  String get hsJoinTitle => 'اپنے قریب کام پائیں';

  @override
  String get hsJoinText =>
      'آپ کے قریب کے لوگ پوچھتے ہیں، آپ اپنی قیمت بھیجتے ہیں اور طے کرتے ہیں کہ کتنی دور جائیں گے۔';

  @override
  String get hsJoin => 'کام کے لیے درخواست دیں';

  @override
  String get hsJoinAgain => 'دوبارہ درخواست دیں';

  @override
  String get hsJoinClosed => 'ابھی ہم نئے لوگ نہیں لے رہے';

  @override
  String get hsJoinClosedText =>
      'اگر آپ پہلے سے کمپنی کے ساتھ کام کرتے ہیں تو کال کریں۔';

  @override
  String get hsWaiting => 'ہم آپ کے کاغذات دیکھ رہے ہیں';

  @override
  String get hsWaitingText => 'جب آپ شروع کر سکیں گے تو اطلاع ملے گی۔';

  @override
  String get hsRefused => 'آپ کی درخواست قبول نہیں ہوئی';

  @override
  String get hsRefusedText => 'آپ معلومات بدل کر دوبارہ درخواست دے سکتے ہیں۔';

  @override
  String get hsPaused => 'آپ کا اکاؤنٹ روک دیا گیا ہے';

  @override
  String get hsPausedText => 'کمپنی نے اسے روکا ہے۔ وجہ جاننے کے لیے کال کریں۔';

  @override
  String get hsOnline => 'درخواستیں لے رہے ہیں';

  @override
  String get hsOffline => 'بند';

  @override
  String get hsNoneNear => 'ابھی قریب کوئی درخواست نہیں';

  @override
  String get hsNoneNearText => 'اگلی آنے پر اطلاع ملے گی۔';

  @override
  String get hsYouAreOff => 'آپ بند ہیں';

  @override
  String get hsYouAreOffText =>
      'اوپر سے آن کریں، قریب کی درخواستیں یہاں آئیں گی۔';

  @override
  String get hsWorkArea => 'آپ کہاں کام کرتے ہیں';

  @override
  String get hsMoveMapWork => 'نقشے کو وہاں لے جائیں جہاں سے آپ نکلتے ہیں';

  @override
  String get hsChooseOnMap => 'نقشے پر چنیں';

  @override
  String get hsOnMap => 'نقشے پر';

  @override
  String get hsMyPage => 'آپ کا صفحہ';

  @override
  String get hsAskedForYou => 'آپ ہی کو بلایا ہے';

  @override
  String get hsSendPrice => 'اپنی قیمت بھیجیں';

  @override
  String get hsChangePrice => 'قیمت بدلیں';

  @override
  String get hsYourPrice => 'آپ کی قیمت';

  @override
  String hsYourPriceIs(String price) {
    return 'آپ کی قیمت: $price';
  }

  @override
  String get hsPriceSent => 'گاہک کو آپ کی قیمت مل گئی';

  @override
  String get hsOfferNote => 'گاہک کے لیے پیغام (اختیاری)';

  @override
  String get hsNone => 'کوئی نہیں';

  @override
  String get hsPass => 'میرے لیے نہیں';

  @override
  String get hsWithdraw => 'قیمت واپس لیں';

  @override
  String get hsGo => 'میں راستے میں ہوں';

  @override
  String get hsIAmThere => 'میں دروازے پر ہوں';

  @override
  String get hsStart => 'کام شروع کریں';

  @override
  String get hsStepDone => 'کام مکمل ہوا';

  @override
  String get hsFinishSure => 'کیا کام مکمل ہو گیا؟';

  @override
  String hsCollect(String price) {
    return '$price نقد لیں';
  }

  @override
  String get hsCollected => 'مل گئی، کام مکمل ہوا';

  @override
  String get hsGiveBack => 'میں یہ کام نہیں کر سکتا';

  @override
  String get hsGiveBackSure => 'یہ کام چھوڑیں؟ گاہک کو بتایا جائے گا۔';

  @override
  String get hsDirections => 'راستہ';

  @override
  String get hsStepNew => 'نیا';

  @override
  String get hsStepWay => 'راستے میں';

  @override
  String get hsStepThere => 'دروازے پر';

  @override
  String get hsStepWorking => 'کام جاری';

  @override
  String get hsYours => 'اس کام سے آپ کا حصہ';

  @override
  String get hsNotRated => 'گاہک نے ابھی ریٹنگ نہیں دی';

  @override
  String get hsYourPhoto => 'آپ کی تصویر';

  @override
  String get hsYourName => 'آپ کا نام';

  @override
  String get hsWhatYouDo => 'آپ کیا کام کرتے ہیں؟';

  @override
  String get hsPapers => 'آپ کے کاغذات';

  @override
  String get hsPapersText => 'شناخت کی جانچ کے لیے صرف کمپنی دیکھتی ہے۔';

  @override
  String get hsAboutYou => 'آپ کے بارے میں';

  @override
  String get hsAboutYouHint => 'کتنے سال کا کام اور آپ کی خاصیت (اختیاری)';

  @override
  String get hsSendApplication => 'درخواست بھیجیں';

  @override
  String get hsYourWorks => 'آپ کے کام کی تصاویر';

  @override
  String get hsSaid => 'لوگوں نے کیا کہا';

  @override
  String get hsJobsTitle => 'میرے کام';

  @override
  String get hsNoJobs => 'کچھ طے نہیں۔ گاہکوں کے دیے ہوئے کام یہاں ہوں گے۔';

  @override
  String get hsPastJobs => 'پچھلے';

  @override
  String get hsEarnings => 'کمائی';

  @override
  String get hsOwedToYou => 'کمپنی پر آپ کا بقایا';

  @override
  String get hsOwedText => 'کارڈ سے ادا کیے گئے کاموں میں آپ کا حصہ۔';

  @override
  String get hsYouOwe => 'آپ پر کمپنی کا بقایا';

  @override
  String get hsYouOweText => 'آپ کے وصول کردہ نقد میں اس کا حصہ۔';

  @override
  String get hsToday => 'آج';

  @override
  String get hsWeek => '7 دن';

  @override
  String get hsMonth => '30 دن';

  @override
  String get hsRowJob => 'کارڈ سے ادا شدہ کام';

  @override
  String get hsRowShare => 'نقد کام میں کمپنی کا حصہ';

  @override
  String get hsRowPaid => 'آپ کو ادا کیا گیا';

  @override
  String get hsRowGiven => 'آپ نے کمپنی کو ادا کیا';

  @override
  String get hsRowOther => 'کمپنی کی تبدیلی';
}
