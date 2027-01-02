// ignore: unused_import
import 'package:intl/intl.dart' as intl;

import 'app_localizations.dart';

// ignore_for_file: type=lint

/// The translations for Hindi (`hi`).
class AppLocalizationsHi extends AppLocalizations {
  AppLocalizationsHi([String locale = 'hi']) : super(locale);

  @override
  String get languageName => 'हिन्दी';

  @override
  String get tabHome => 'होम';

  @override
  String get tabCourses => 'कोर्स';

  @override
  String get tabMyCourses => 'मेरे कोर्स';

  @override
  String get tabAccount => 'अकाउंट';

  @override
  String get tabShop => 'शॉप';

  @override
  String get tabCart => 'कार्ट';

  @override
  String get tabBook => 'बुक करें';

  @override
  String get tabAppointments => 'अपॉइंटमेंट';

  @override
  String get tabFavorites => 'पसंदीदा';

  @override
  String get tabMessages => 'संदेश';

  @override
  String get loadingPage => 'पेज लोड हो रहा है';

  @override
  String get pageEmptyTitle => 'अभी यहाँ कुछ नहीं है';

  @override
  String get playVideo => 'वीडियो चलाएँ';

  @override
  String get savedItem => 'सेव हो गया';

  @override
  String itemCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count आइटम',
      one: '$count आइटम',
    );
    return '$_temp0';
  }

  @override
  String get searchListingsHint => 'जगह या रेफ़रेंस';

  @override
  String get filters => 'फ़िल्टर';

  @override
  String filtersActive(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'फ़िल्टर, $count लागू',
      one: 'फ़िल्टर, $count लागू',
    );
    return '$_temp0';
  }

  @override
  String sortBy(String order) {
    return 'क्रम: $order';
  }

  @override
  String get sortNewest => 'सबसे नए';

  @override
  String get sortPriceLowHigh => 'कीमत: कम से ज़्यादा';

  @override
  String get sortPriceHighLow => 'कीमत: ज़्यादा से कम';

  @override
  String get sortLargest => 'सबसे बड़े पहले';

  @override
  String get filterAll => 'सभी';

  @override
  String get filterAny => 'कोई भी';

  @override
  String get forSale => 'बिक्री के लिए';

  @override
  String get forRent => 'किराए के लिए';

  @override
  String get featured => 'खास';

  @override
  String get negotiable => 'मोलभाव संभव';

  @override
  String pricePerMonth(String price) {
    return '$price / महीना';
  }

  @override
  String pricePerYear(String price) {
    return '$price / साल';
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
      other: '$count बेडरूम',
      one: '$count बेडरूम',
    );
    return '$_temp0';
  }

  @override
  String bathroomsCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count बाथरूम',
      one: '$count बाथरूम',
    );
    return '$_temp0';
  }

  @override
  String get loadingListings => 'लिस्टिंग लोड हो रही हैं';

  @override
  String get loadingMoreListings => 'और लिस्टिंग लोड हो रही हैं';

  @override
  String get noListingsTitle => 'कोई लिस्टिंग नहीं मिली';

  @override
  String get noListingsMessage => 'दूसरे शब्द आज़माएँ या फ़िल्टर कम करें।';

  @override
  String get propertyType => 'प्रॉपर्टी का प्रकार';

  @override
  String get city => 'शहर';

  @override
  String get district => 'इलाका';

  @override
  String get priceRange => 'कीमत';

  @override
  String get areaRange => 'क्षेत्रफल';

  @override
  String get bedrooms => 'बेडरूम';

  @override
  String get bathrooms => 'बाथरूम';

  @override
  String get minimum => 'न्यूनतम';

  @override
  String get maximum => 'अधिकतम';

  @override
  String get reset => 'रीसेट करें';

  @override
  String get showResults => 'नतीजे देखें';

  @override
  String get loadingListing => 'लिस्टिंग लोड हो रही है';

  @override
  String listingReference(String reference) {
    return 'रेफ़. $reference';
  }

  @override
  String get keyFacts => 'मुख्य बातें';

  @override
  String get factArea => 'क्षेत्रफल';

  @override
  String get factFloor => 'मंज़िल';

  @override
  String get factYearBuilt => 'निर्माण वर्ष';

  @override
  String get factFurnished => 'फ़र्निश्ड';

  @override
  String get yes => 'हाँ';

  @override
  String get no => 'नहीं';

  @override
  String get features => 'खूबियाँ';

  @override
  String get description => 'विवरण';

  @override
  String get watchVideo => 'वीडियो देखें';

  @override
  String get location => 'लोकेशन';

  @override
  String get openInMaps => 'मैप में खोलें';

  @override
  String get contactOffice => 'ऑफ़िस से संपर्क करें';

  @override
  String get call => 'कॉल करें';

  @override
  String get whatsapp => 'WhatsApp';

  @override
  String get email => 'ईमेल';

  @override
  String get similarListings => 'मिलती-जुलती लिस्टिंग';

  @override
  String get messageOffice => 'ऑफ़िस को मैसेज करें';

  @override
  String inquiryTemplate(String title) {
    return 'नमस्ते, मुझे \"$title\" में दिलचस्पी है। क्या यह अभी भी उपलब्ध है?';
  }

  @override
  String get writeMessage => 'संदेश लिखें';

  @override
  String get send => 'भेजें';

  @override
  String photoOf(int index, int total) {
    return 'फ़ोटो $index/$total';
  }

  @override
  String get saveToFavorites => 'पसंदीदा में सेव करें';

  @override
  String get removeFromFavorites => 'पसंदीदा से हटाएँ';

  @override
  String get loadingFavorites => 'पसंदीदा लोड हो रहे हैं';

  @override
  String get noFavoritesTitle => 'अभी कोई पसंदीदा नहीं';

  @override
  String get noFavoritesMessage =>
      'किसी लिस्टिंग को यहाँ सेव करने के लिए उसके दिल पर टैप करें।';

  @override
  String get browseListings => 'लिस्टिंग देखें';

  @override
  String get favoritesSignInTitle => 'अपने पसंद के घर सेव करें';

  @override
  String get favoritesSignInMessage =>
      'अपने सभी डिवाइस पर पसंदीदा रखने के लिए साइन इन करें।';

  @override
  String get messagesSignInTitle => 'ऑफ़िस से बात करें';

  @override
  String get messagesSignInMessage =>
      'किसी लिस्टिंग के बारे में ऑफ़िस को मैसेज करने के लिए साइन इन करें।';

  @override
  String get signIn => 'साइन इन करें';

  @override
  String get loadingMessages => 'संदेश लोड हो रहे हैं';

  @override
  String get noMessagesTitle => 'अभी कोई संदेश नहीं';

  @override
  String get noMessagesMessage =>
      'लिस्टिंग के बारे में आपके भेजे सवाल यहाँ दिखेंगे।';

  @override
  String unreadMessages(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count बिना पढ़े संदेश',
      one: '$count बिना पढ़ा संदेश',
    );
    return '$_temp0';
  }

  @override
  String messageFromYou(String text) {
    return 'आप: $text';
  }

  @override
  String messageFromOffice(String text) {
    return 'ऑफ़िस: $text';
  }

  @override
  String get conversationClosed => 'यह बातचीत बंद हो चुकी है।';

  @override
  String get progress => 'प्रगति';

  @override
  String get seeAll => 'सभी देखें';

  @override
  String get loading => 'लोड हो रहा है';

  @override
  String get offlineTitle => 'आप ऑफ़लाइन हैं';

  @override
  String get errorTitle => 'कुछ गड़बड़ हो गई';

  @override
  String get tryAgain => 'फिर कोशिश करें';

  @override
  String get cancel => 'रद्द करें';

  @override
  String durationMinutes(int minutes) {
    return '$minutes मिनट';
  }

  @override
  String durationHours(int hours) {
    return '$hours घंटे';
  }

  @override
  String durationHoursMinutes(int hours, int minutes) {
    return '$hours घं $minutes मि';
  }

  @override
  String get back => 'वापस';

  @override
  String tabPosition(String label, int index, int count) {
    return '$label, टैब $index/$count';
  }

  @override
  String get mainNavigation => 'मुख्य नेविगेशन';

  @override
  String get sideMenuOpen => 'मेन्यू खोलें';

  @override
  String tabWithCount(String label, int count) {
    return '$label, $count';
  }

  @override
  String get maintenanceTitle => 'हम जल्द ही लौटेंगे';

  @override
  String maintenanceMessage(String name) {
    return '$name अपडेट हो रहा है। कृपया थोड़ी देर बाद फिर कोशिश करें।';
  }

  @override
  String get updateRequiredTitle => 'अपडेट ज़रूरी है';

  @override
  String updateRequiredMessage(String name) {
    return '$name का नया वर्ज़न उपलब्ध है। सीखना जारी रखने के लिए ऐप अपडेट करें।';
  }

  @override
  String updateRequiredMessageApp(String name) {
    return '$name का नया वर्ज़न उपलब्ध है। इस्तेमाल जारी रखने के लिए ऐप अपडेट करें।';
  }

  @override
  String get updateNow => 'अभी अपडेट करें';

  @override
  String get updateRecommendedTitle => 'नया वर्ज़न तैयार है';

  @override
  String updateRecommendedMessage(String name) {
    return '$name का नया वर्ज़न स्टोर पर है। अभी अपडेट करें, या जारी रखें और बाद में अपडेट करें।';
  }

  @override
  String appPausedTitle(String name) {
    return '$name अभी रुका हुआ है';
  }

  @override
  String appPausedMessage(String name) {
    return '$name के मालिक इसे दोबारा चालू कर सकते हैं। ज़्यादा जानने के लिए उनसे संपर्क करें, या बाद में फिर कोशिश करें।';
  }

  @override
  String get trialEndedTitle => 'मुफ़्त ट्रायल खत्म हो गया है';

  @override
  String trialEndedMessage(String name) {
    return 'जैसे ही $name के मालिक कोई प्लान चुनकर उसका भुगतान करेंगे, यह फिर से चलने लगेगा।';
  }

  @override
  String get trialEndedChoose => 'प्लान चुनें';

  @override
  String contactOwner(String name) {
    return '$name से संपर्क करें';
  }

  @override
  String membersClosedTitle(String name) {
    return '$name अभी नए सदस्य नहीं ले रहा है';
  }

  @override
  String membersClosedMessage(String name) {
    return 'जुड़ने के बारे में पूछने के लिए $name से संपर्क करें। अगर आपका अकाउंट पहले से है, तो उसी नंबर से साइन इन करें जो आपने पहले इस्तेमाल किया था।';
  }

  @override
  String get connectionTitle => 'कनेक्ट नहीं हो सका';

  @override
  String get done => 'हो गया';

  @override
  String get close => 'बंद करें';

  @override
  String get videoQualityAuto => 'ऑटो';

  @override
  String get errorTimeout =>
      'कनेक्शन का समय खत्म हो गया। अपना इंटरनेट जाँचें और फिर कोशिश करें।';

  @override
  String get errorCancelled => 'अनुरोध रद्द कर दिया गया।';

  @override
  String get errorNetwork =>
      'कनेक्ट नहीं हो सका। अपना इंटरनेट जाँचें और फिर कोशिश करें।';

  @override
  String get error401 => 'आपका सेशन खत्म हो गया है। कृपया फिर से साइन इन करें।';

  @override
  String get error403 => 'आपको इसका एक्सेस नहीं है।';

  @override
  String get error404 => 'आप जो ढूँढ रहे थे, वह हमें नहीं मिला।';

  @override
  String get error429 =>
      'बहुत ज़्यादा कोशिशें हो गईं। कृपया थोड़ा रुककर फिर कोशिश करें।';

  @override
  String get error503 => 'ऐप अभी उपलब्ध नहीं है। कृपया बाद में फिर कोशिश करें।';

  @override
  String get errorGeneric => 'कुछ गड़बड़ हो गई। कृपया फिर कोशिश करें।';

  @override
  String get errorInvalidResponse =>
      'ऐप को ऐसा जवाब मिला जिसे वह पढ़ नहीं सका।';

  @override
  String get errorPurchaseNotAllowed =>
      'यह कोर्स अभी आपके अकाउंट पर उपलब्ध नहीं है।';

  @override
  String get free => 'मुफ़्त';

  @override
  String get questionSingleChoice => 'एक विकल्प';

  @override
  String get questionMultipleChoice => 'कई विकल्प';

  @override
  String get questionTrueFalse => 'सही या गलत';

  @override
  String get questionShortAnswer => 'छोटा उत्तर';

  @override
  String get questionOpenEnded => 'खुला उत्तर';

  @override
  String get questionFillInBlank => 'खाली जगह भरें';

  @override
  String get questionOrdering => 'क्रम लगाना';

  @override
  String get questionMatching => 'मिलान';

  @override
  String get questionImageAnswer => 'तस्वीर वाला उत्तर';

  @override
  String get questionOther => 'सवाल';

  @override
  String get attemptPassed => 'पास';

  @override
  String get attemptFailed => 'पास नहीं';

  @override
  String get attemptPendingReview => 'जाँच बाकी है';

  @override
  String countryName(String code) {
    String _temp0 = intl.Intl.selectLogic(code, {
      'AF': 'अफ़गानिस्तान',
      'AL': 'अल्बानिया',
      'DZ': 'अल्जीरिया',
      'AR': 'अर्जेंटीना',
      'AU': 'ऑस्ट्रेलिया',
      'AT': 'ऑस्ट्रिया',
      'AZ': 'अज़रबैजान',
      'BH': 'बहरीन',
      'BD': 'बांग्लादेश',
      'BE': 'बेल्जियम',
      'BA': 'बोस्निया और हर्ज़ेगोविना',
      'BR': 'ब्राज़ील',
      'BG': 'बुल्गारिया',
      'CA': 'कनाडा',
      'CN': 'चीन',
      'HR': 'क्रोएशिया',
      'CY': 'साइप्रस',
      'CZ': 'चेकिया',
      'DK': 'डेनमार्क',
      'EG': 'मिस्र',
      'FI': 'फ़िनलैंड',
      'FR': 'फ़्रांस',
      'GE': 'जॉर्जिया',
      'DE': 'जर्मनी',
      'GR': 'ग्रीस',
      'HU': 'हंगरी',
      'IN': 'भारत',
      'ID': 'इंडोनेशिया',
      'IR': 'ईरान',
      'IQ': 'इराक़',
      'IE': 'आयरलैंड',
      'IT': 'इटली',
      'JP': 'जापान',
      'JO': 'जॉर्डन',
      'KZ': 'कज़ाख़स्तान',
      'KE': 'केन्या',
      'XK': 'कोसोवो',
      'KW': 'कुवैत',
      'KG': 'किर्गिज़स्तान',
      'LB': 'लेबनान',
      'LY': 'लीबिया',
      'MY': 'मलेशिया',
      'MX': 'मेक्सिको',
      'MA': 'मोरक्को',
      'NL': 'नीदरलैंड',
      'NZ': 'न्यूज़ीलैंड',
      'NG': 'नाइजीरिया',
      'MK': 'उत्तर मैसेडोनिया',
      'NO': 'नॉर्वे',
      'OM': 'ओमान',
      'PK': 'पाकिस्तान',
      'PS': 'फ़िलिस्तीन',
      'PH': 'फ़िलीपींस',
      'PL': 'पोलैंड',
      'PT': 'पुर्तगाल',
      'QA': 'क़तर',
      'RO': 'रोमानिया',
      'RU': 'रूस',
      'SA': 'सऊदी अरब',
      'RS': 'सर्बिया',
      'SG': 'सिंगापुर',
      'SO': 'सोमालिया',
      'ZA': 'दक्षिण अफ़्रीका',
      'KR': 'दक्षिण कोरिया',
      'ES': 'स्पेन',
      'SD': 'सूडान',
      'SE': 'स्वीडन',
      'CH': 'स्विट्ज़रलैंड',
      'SY': 'सीरिया',
      'TN': 'ट्यूनीशिया',
      'TR': 'तुर्की',
      'TM': 'तुर्कमेनिस्तान',
      'UA': 'यूक्रेन',
      'AE': 'संयुक्त अरब अमीरात',
      'GB': 'यूनाइटेड किंगडम',
      'US': 'अमेरिका',
      'UZ': 'उज़्बेकिस्तान',
      'YE': 'यमन',
      'other': '$code',
    });
    return '$_temp0';
  }

  @override
  String get pageNotFound => 'यह पेज मौजूद नहीं है';

  @override
  String get goHome => 'होम पर जाएँ';

  @override
  String get profileSaved => 'प्रोफ़ाइल सेव हो गई';

  @override
  String get editProfile => 'प्रोफ़ाइल बदलें';

  @override
  String get save => 'सेव करें';

  @override
  String get fullName => 'पूरा नाम';

  @override
  String get enterName => 'अपना नाम डालें।';

  @override
  String get emailOptional => 'ईमेल (वैकल्पिक)';

  @override
  String get enterValidEmail => 'सही ईमेल पता डालें।';

  @override
  String get enterEmail => 'अपना ईमेल डालें।';

  @override
  String get enterCity => 'अपना शहर डालें।';

  @override
  String get cityOptional => 'शहर (वैकल्पिक)';

  @override
  String get mobileNumber => 'मोबाइल नंबर';

  @override
  String get mobileNumberLocked =>
      'आप अपने मोबाइल नंबर से साइन इन करते हैं, इसलिए इसे यहाँ बदला नहीं जा सकता।';

  @override
  String signOutDeviceTitle(String device) {
    return '$device से साइन आउट करें?';
  }

  @override
  String get signOutDeviceMessage =>
      'उस डिवाइस पर दोबारा साइन इन करने के लिए वेरिफ़िकेशन कोड लगेगा।';

  @override
  String get signOut => 'साइन आउट करें';

  @override
  String signOutDevice(String device) {
    return '$device से साइन आउट करें';
  }

  @override
  String get registeredDevices => 'रजिस्टर किए गए डिवाइस';

  @override
  String deviceLimit(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'आप इस अकाउंट से $count डिवाइस इस्तेमाल कर सकते हैं।',
      one: 'आप इस अकाउंट से $count डिवाइस इस्तेमाल कर सकते हैं।',
    );
    return '$_temp0';
  }

  @override
  String get deviceNoLimit =>
      'आप इस अकाउंट को जितने चाहें उतने डिवाइस पर इस्तेमाल कर सकते हैं।';

  @override
  String devicesCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count डिवाइस',
      one: '$count डिवाइस',
    );
    return '$_temp0';
  }

  @override
  String thisDevice(String device) {
    return '$device (यह डिवाइस)';
  }

  @override
  String lastUsed(String date) {
    return 'आखिरी बार इस्तेमाल: $date';
  }

  @override
  String get myCertificates => 'मेरे सर्टिफ़िकेट';

  @override
  String get noCertificatesTitle => 'अभी कोई सर्टिफ़िकेट नहीं';

  @override
  String get noCertificatesMessage =>
      'कोर्स पूरा करें और उसका सर्टिफ़िकेट पाएँ।';

  @override
  String get noQuizResultsTitle => 'अभी कोई क्विज़ नतीजा नहीं';

  @override
  String get noQuizResultsMessage => 'आपके क्विज़ के स्कोर यहाँ दिखेंगे।';

  @override
  String get quizResults => 'क्विज़ के नतीजे';

  @override
  String get justNow => 'अभी-अभी';

  @override
  String minutesAgo(int minutes) {
    return '$minutes मिनट पहले';
  }

  @override
  String hoursAgo(int hours) {
    return '$hours घंटे पहले';
  }

  @override
  String get yesterday => 'कल';

  @override
  String daysAgo(int days) {
    return '$days दिन पहले';
  }

  @override
  String get noNotificationsTitle => 'अभी कोई नोटिफ़िकेशन नहीं';

  @override
  String get noNotificationsMessage =>
      'नए लेसन, घोषणाएँ और आपके सवालों के जवाब यहाँ दिखेंगे।';

  @override
  String get noNotificationsMessageStore =>
      'आपके ऑर्डर के अपडेट, ऑफ़र और शॉप की खबरें यहाँ दिखेंगी।';

  @override
  String get noNotificationsMessageFlowers =>
      'आपके ऑर्डर और डिलीवरी के अपडेट, ऑफ़र और शॉप की खबरें यहाँ दिखेंगी।';

  @override
  String get noNotificationsMessageFood =>
      'आपके ऑर्डर के अपडेट, ऑफ़र और खबरें यहाँ दिखेंगी।';

  @override
  String get noNotificationsMessageBookings =>
      'बुकिंग की पुष्टि, रिमाइंडर और खबरें यहाँ दिखेंगी।';

  @override
  String get noNotificationsMessageListings =>
      'आपकी पूछताछ के जवाब, नई लिस्टिंग और खबरें यहाँ दिखेंगी।';

  @override
  String get noNotificationsMessageNews =>
      'ब्रेकिंग न्यूज़ और नए लेख यहाँ दिखेंगे।';

  @override
  String get noNotificationsMessageEvents =>
      'टिकट के अपडेट, इवेंट रिमाइंडर और खबरें यहाँ दिखेंगी।';

  @override
  String get noNotificationsMessageDonations =>
      'अभियान के अपडेट और खबरें यहाँ दिखेंगी।';

  @override
  String get noNotificationsMessageDelivery =>
      'आपके शिपमेंट के अपडेट और खबरें यहाँ दिखेंगी।';

  @override
  String get noNotificationsMessageRides =>
      'आपकी राइड के अपडेट, ऑफ़र और खबरें यहाँ दिखेंगी।';

  @override
  String get noNotificationsMessageTravel =>
      'आपकी बुकिंग और ट्रिप के अपडेट, ऑफ़र और खबरें यहाँ दिखेंगी।';

  @override
  String get noNotificationsMessageSchool =>
      'स्कूल की घोषणाएँ, होमवर्क, अंक और संदेश यहाँ दिखेंगे।';

  @override
  String get notifications => 'नोटिफ़िकेशन';

  @override
  String get unread => 'बिना पढ़े';

  @override
  String get noOrdersTitle => 'अभी कोई ऑर्डर नहीं';

  @override
  String get noOrdersMessage => 'आपकी खरीदारी यहाँ दिखेगी।';

  @override
  String get myOrders => 'मेरे ऑर्डर';

  @override
  String orderNumber(String number) {
    return 'ऑर्डर #$number';
  }

  @override
  String lineQuantity(String name, int quantity) {
    return '$name × $quantity';
  }

  @override
  String get logOutTitle => 'लॉग आउट करें?';

  @override
  String get logOutMessage =>
      'दोबारा साइन इन करने के लिए आपको वेरिफ़िकेशन कोड चाहिए होगा।';

  @override
  String get logOut => 'लॉग आउट करें';

  @override
  String get edit => 'बदलें';

  @override
  String get giftStepFrom => 'किसकी ओर से';

  @override
  String get giftStepFor => 'किसके लिए';

  @override
  String get giftStepWhen => 'कब';

  @override
  String get giftStepMessage => 'संदेश';

  @override
  String get giftStepPay => 'पेमेंट करें';

  @override
  String get giftCard => 'कार्ड';

  @override
  String get giftTo => 'किसे';

  @override
  String get giftFrom => 'किसकी ओर से';

  @override
  String get giftSomeone => 'कोई जिसे आपकी परवाह है';

  @override
  String get giftArrives => 'पहुँचेगा';

  @override
  String get shopping => 'शॉपिंग';

  @override
  String get learning => 'पढ़ाई';

  @override
  String get wishlist => 'विशलिस्ट';

  @override
  String get accountAndApp => 'अकाउंट और ऐप';

  @override
  String get settings => 'सेटिंग';

  @override
  String get helpAndSupport => 'मदद और सहायता';

  @override
  String get privacyPolicy => 'प्राइवेसी पॉलिसी';

  @override
  String get termsAndConditions => 'नियम और शर्तें';

  @override
  String get deleteAccountTitle => 'अपना अकाउंट डिलीट करें?';

  @override
  String get deleteAccountMessage =>
      'आपका अकाउंट, प्रगति और एनरोलमेंट डिलीट हो जाएँगे और सभी डिवाइस साइन आउट हो जाएँगे। इसे वापस नहीं लिया जा सकता।';

  @override
  String get deleteAccountMessageApp =>
      'आपका अकाउंट और उसकी जानकारी डिलीट हो जाएगी और सभी डिवाइस साइन आउट हो जाएँगे। इसे वापस नहीं लिया जा सकता।';

  @override
  String get deleteAccount => 'अकाउंट डिलीट करें';

  @override
  String get accountDeleted => 'आपका अकाउंट डिलीट कर दिया गया।';

  @override
  String get display => 'डिस्प्ले';

  @override
  String get appearance => 'थीम';

  @override
  String get themeSystem => 'सिस्टम';

  @override
  String get themeLight => 'लाइट';

  @override
  String get themeDark => 'डार्क';

  @override
  String get video => 'वीडियो';

  @override
  String get defaultQuality => 'डिफ़ॉल्ट क्वालिटी';

  @override
  String get playbackSpeed => 'प्लेबैक स्पीड';

  @override
  String get autoplayNext => 'अगला लेसन अपने-आप चलाएँ';

  @override
  String get newsAndOffers => 'खबरें और ऑफ़र';

  @override
  String get notifyNewLessons => 'मेरे कोर्स के नए लेसन';

  @override
  String get notifyAnnouncements => 'इंस्ट्रक्टर की घोषणाएँ';

  @override
  String get notifyDailyReminder => 'रोज़ पढ़ाई का रिमाइंडर';

  @override
  String get security => 'सुरक्षा';

  @override
  String devicesUsed(int used, int limit) {
    return '$used/$limit';
  }

  @override
  String version(String version) {
    return 'वर्ज़न $version';
  }

  @override
  String get language => 'भाषा';

  @override
  String get notNow => 'अभी नहीं';

  @override
  String get welcome => 'स्वागत है';

  @override
  String get signInIntro =>
      'अपने मोबाइल नंबर से साइन इन करें, हम आपको वेरिफ़िकेशन कोड भेजेंगे।';

  @override
  String chooseCountryCode(String code) {
    return 'देश कोड $code. देश कोड चुनें';
  }

  @override
  String get sendCode => 'कोड भेजें';

  @override
  String get signInNewHere =>
      'नए हैं? वेरिफ़िकेशन के बाद हम आपका नाम पूछेंगे और इस नंबर से आपका अकाउंट बना देंगे।';

  @override
  String signInRegisteredOnly(String site) {
    return '$site पर रजिस्टर किया हुआ मोबाइल नंबर इस्तेमाल करें।';
  }

  @override
  String tooManyAttemptsSeconds(int seconds) {
    return 'बहुत ज़्यादा कोशिशें हो गईं। $seconds सेकंड बाद फिर कोशिश करें।';
  }

  @override
  String logoOf(String name) {
    return '$name का लोगो';
  }

  @override
  String legalAgreeBoth(String terms, String privacy) {
    return 'जारी रखकर आप $terms और $privacy से सहमत होते हैं';
  }

  @override
  String legalAgreeOne(String document) {
    return 'जारी रखकर आप $document से सहमत होते हैं';
  }

  @override
  String get searchCountry => 'देश या कोड खोजें';

  @override
  String useCode(String code) {
    return '$code इस्तेमाल करें';
  }

  @override
  String get codeExpired => 'इस कोड की समय-सीमा खत्म हो गई है। नया कोड मँगाएँ।';

  @override
  String get noAccountForNumber =>
      'इस नंबर से कोई अकाउंट नहीं है। कृपया अकादमी से संपर्क करें।';

  @override
  String get noAccountForNumberApp =>
      'इस नंबर से कोई अकाउंट नहीं है। कृपया हमसे संपर्क करें।';

  @override
  String get noAccountForNumberSchool =>
      'इस नंबर से कोई अकाउंट नहीं है। कृपया स्कूल से संपर्क करें।';

  @override
  String get newCodeSent => 'हमने आपको नया कोड भेज दिया है।';

  @override
  String get enterCode => 'वेरिफ़िकेशन कोड डालें';

  @override
  String codeSentTo(String number) {
    return 'हमने $number पर कोड भेजा है';
  }

  @override
  String get changeNumber => 'नंबर बदलें';

  @override
  String get signInWithPhone => 'फ़ोन';

  @override
  String get signInWithEmail => 'ईमेल';

  @override
  String get signInMethodLabel => 'इससे साइन इन करें';

  @override
  String get emailAddress => 'ईमेल पता';

  @override
  String get password => 'पासवर्ड';

  @override
  String get forgotPassword => 'पासवर्ड भूल गए?';

  @override
  String get signInIntroEmail =>
      'अपने ईमेल पते से साइन इन करें, हम आपको वेरिफ़िकेशन कोड भेजेंगे।';

  @override
  String get signInIntroPassword =>
      'अपने अकाउंट के ईमेल पते और पासवर्ड से साइन इन करें।';

  @override
  String get signInNewHereEmail =>
      'नए हैं? वेरिफ़िकेशन के बाद हम आपका नाम पूछेंगे और इस ईमेल पते से आपका अकाउंट बना देंगे।';

  @override
  String signInPasswordAccountsOnly(String site) {
    return '$site वाले अपने अकाउंट का ईमेल पता और पासवर्ड इस्तेमाल करें।';
  }

  @override
  String get changeEmail => 'ईमेल बदलें';

  @override
  String get noAccountForEmail => 'इस ईमेल पते से कोई अकाउंट नहीं है।';

  @override
  String get invalidEmail => 'सही ईमेल पता डालें।';

  @override
  String resendCodeIn(String time) {
    return 'आप $time बाद नया कोड मँगा सकते हैं';
  }

  @override
  String get sending => 'भेजा जा रहा है…';

  @override
  String get sendNewCode => 'नया कोड भेजें';

  @override
  String get verifyAndSignIn => 'वेरिफ़ाई करके साइन इन करें';

  @override
  String codeFieldLabel(int length) {
    return 'वेरिफ़िकेशन कोड, $length अंक';
  }

  @override
  String get createYourAccount => 'अपना अकाउंट बनाएँ';

  @override
  String signupIntro(String site) {
    return 'आपका नंबर वेरिफ़ाई हो गया है। $site से जुड़ने के लिए अपना नाम बताएँ।';
  }

  @override
  String get createAccount => 'अकाउंट बनाएँ';

  @override
  String get loadingHome => 'होम लोड हो रहा है';

  @override
  String get goodMorning => 'सुप्रभात';

  @override
  String get goodAfternoon => 'नमस्कार';

  @override
  String get goodEvening => 'शुभ संध्या';

  @override
  String get continueLearning => 'सीखना जारी रखें';

  @override
  String get categories => 'कैटेगरी';

  @override
  String get featuredCourses => 'खास कोर्स';

  @override
  String get latestCourses => 'नए कोर्स';

  @override
  String notificationsUnread(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'नोटिफ़िकेशन, $count बिना पढ़े',
      one: 'नोटिफ़िकेशन, $count बिना पढ़ा',
    );
    return '$_temp0';
  }

  @override
  String get announcement => 'घोषणा';

  @override
  String get searchForCourse => 'कोई कोर्स खोजें';

  @override
  String get welcomeBack => 'वापसी पर स्वागत है,';

  @override
  String get whatToLearn => 'आप क्या सीखना चाहेंगे?';

  @override
  String get forYou => 'आपके लिए';

  @override
  String get newCourses => 'नया';

  @override
  String get learn => 'सीखें';

  @override
  String get searchCourses => 'कोर्स खोजें';

  @override
  String get newCoursesShowHere => 'नए कोर्स यहाँ दिखेंगे।';

  @override
  String get noCoursesYet => 'अभी कोई कोर्स नहीं';

  @override
  String courseCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count कोर्स',
      one: '$count कोर्स',
    );
    return '$_temp0';
  }

  @override
  String lessonCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count लेसन',
      one: '$count लेसन',
    );
    return '$_temp0';
  }

  @override
  String questionCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count सवाल',
      one: '$count सवाल',
    );
    return '$_temp0';
  }

  @override
  String answerCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count जवाब',
      one: '$count जवाब',
    );
    return '$_temp0';
  }

  @override
  String ratingCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count रेटिंग',
      one: '$count रेटिंग',
    );
    return '$_temp0';
  }

  @override
  String reviewCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count रिव्यू',
      one: '$count रिव्यू',
    );
    return '$_temp0';
  }

  @override
  String starCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count स्टार',
      one: '$count स्टार',
    );
    return '$_temp0';
  }

  @override
  String get enrolled => 'एनरोल हो चुका';

  @override
  String ratedOutOf5(String rating) {
    return '5 में से $rating रेटिंग';
  }

  @override
  String continueCourseLabel(String title, int percent) {
    return '$title जारी रखें, $percent% पूरा';
  }

  @override
  String continueCourseNextLabel(String title, int percent, String next) {
    return '$title जारी रखें, $percent% पूरा, आगे: $next';
  }

  @override
  String lessonsDone(int done, int total) {
    return '$total में से $done लेसन';
  }

  @override
  String get continueAction => 'जारी रखें';

  @override
  String get sortPopular => 'लोकप्रिय';

  @override
  String get sortAtoZ => 'A से Z';

  @override
  String get allCourses => 'सभी कोर्स';

  @override
  String get searchCoursesHint => 'कोर्स या इंस्ट्रक्टर का नाम';

  @override
  String get filtersAndSorting => 'फ़िल्टर और क्रम';

  @override
  String get paid => 'पेड';

  @override
  String removeFilter(String name) {
    return '$name  ×';
  }

  @override
  String get noCoursesFound => 'कोई कोर्स नहीं मिला';

  @override
  String get noCoursesFoundFiltered => 'कुछ और खोजें या फ़िल्टर हटाएँ।';

  @override
  String get noCoursesPublished => 'कोर्स पब्लिश होने पर यहाँ दिखेंगे।';

  @override
  String get clearFilters => 'फ़िल्टर हटाएँ';

  @override
  String get loadMoreFailed => 'और लोड नहीं हो सका। फिर कोशिश करें';

  @override
  String get loadingMoreCourses => 'और कोर्स लोड हो रहे हैं';

  @override
  String get sortByTitle => 'क्रम';

  @override
  String get category => 'कैटेगरी';

  @override
  String get categoriesFailed => 'कैटेगरी लोड नहीं हो सकीं।';

  @override
  String get showCourses => 'कोर्स देखें';

  @override
  String get enrollToOpen => 'इसे खोलने के लिए इस कोर्स में एनरोल करें।';

  @override
  String get assignmentsOnWebsite =>
      'असाइनमेंट और लाइव क्लास अभी वेबसाइट पर हैं।';

  @override
  String get enrolledMessage => 'आप एनरोल हो गए हैं। सीखने का आनंद लें!';

  @override
  String get checkout => 'चेकआउट';

  @override
  String get checkoutFailed => 'चेकआउट नहीं खुल सका।';

  @override
  String get loadingCourse => 'कोर्स लोड हो रहा है';

  @override
  String get overview => 'एक नज़र में';

  @override
  String get curriculum => 'सिलेबस';

  @override
  String get reviews => 'रिव्यू';

  @override
  String get questionsAndAnswers => 'सवाल-जवाब';

  @override
  String get removeFromWishlist => 'विशलिस्ट से हटाएँ';

  @override
  String get addToWishlist => 'विशलिस्ट में जोड़ें';

  @override
  String get certificate => 'सर्टिफ़िकेट';

  @override
  String get instructor => 'इंस्ट्रक्टर';

  @override
  String get noDescription => 'अभी कोई विवरण नहीं।';

  @override
  String get aboutInstructor => 'इंस्ट्रक्टर के बारे में';

  @override
  String get courseLearn => 'आप क्या सीखेंगे';

  @override
  String get courseRequirements => 'ज़रूरी बातें';

  @override
  String get courseAudience => 'यह कोर्स किसके लिए है';

  @override
  String get courseIncludes => 'इस कोर्स में शामिल है';

  @override
  String studentCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count छात्र',
      one: '$count छात्र',
    );
    return '$_temp0';
  }

  @override
  String get curriculumEmpty => 'सिलेबस यहाँ दिखेगा।';

  @override
  String get loadingCurriculum => 'सिलेबस लोड हो रहा है';

  @override
  String get freePreviewLower => 'मुफ़्त प्रीव्यू';

  @override
  String get lockedLower => 'लॉक है';

  @override
  String get completedLower => 'पूरा हुआ';

  @override
  String get freePreview => 'मुफ़्त प्रीव्यू';

  @override
  String get enrollForFree => 'मुफ़्त एनरोल करें';

  @override
  String get enrollNow => 'अभी एनरोल करें';

  @override
  String get coursePrice => 'कोर्स की कीमत';

  @override
  String get askQuestion => 'सवाल पूछें';

  @override
  String get askQuestionHint => 'आप इस कोर्स के बारे में क्या पूछना चाहेंगे?';

  @override
  String get sendQuestion => 'सवाल भेजें';

  @override
  String get loadingQuestions => 'सवाल लोड हो रहे हैं';

  @override
  String get noQuestionsTitle => 'अभी कोई सवाल नहीं';

  @override
  String get noQuestionsMessage =>
      'इस कोर्स के बारे में इंस्ट्रक्टर से कुछ भी पूछें।';

  @override
  String get loadingEllipsis => 'लोड हो रहा है…';

  @override
  String get showMoreQuestions => 'और सवाल दिखाएँ';

  @override
  String get noAnswersYet => 'अभी कोई जवाब नहीं';

  @override
  String get writeReply => 'जवाब लिखें';

  @override
  String get sendReply => 'जवाब भेजें';

  @override
  String get answerNotification =>
      'इंस्ट्रक्टर के जवाब देने पर आपको नोटिफ़िकेशन मिलेगा।';

  @override
  String get loadingQuestion => 'सवाल लोड हो रहा है';

  @override
  String get writeReview => 'रिव्यू लिखें';

  @override
  String get editReview => 'अपना रिव्यू बदलें';

  @override
  String get reviewHint =>
      'आपको क्या पसंद आया? क्या बेहतर हो सकता है? (वैकल्पिक)';

  @override
  String get postReview => 'रिव्यू पोस्ट करें';

  @override
  String get chooseRating => '1 से 5 स्टार तक रेटिंग चुनें।';

  @override
  String get reviewPending =>
      'धन्यवाद! अकादमी की मंज़ूरी के बाद आपका रिव्यू दिखेगा।';

  @override
  String get reviewThanks => 'आपके रिव्यू के लिए धन्यवाद!';

  @override
  String get loadingReviews => 'रिव्यू लोड हो रहे हैं';

  @override
  String get noReviewsBeFirst =>
      'अभी कोई रिव्यू नहीं। सबसे पहले अपनी राय बताएँ।';

  @override
  String get noReviews => 'अभी कोई रिव्यू नहीं।';

  @override
  String get showMoreReviews => 'और रिव्यू दिखाएँ';

  @override
  String starsCount(int stars, int count) {
    return '$stars स्टार: $count';
  }

  @override
  String get reviewAwaitingApproval => 'अकादमी की मंज़ूरी का इंतज़ार है।';

  @override
  String personYou(String name) {
    return '$name (आप)';
  }

  @override
  String ratingOutOf5(String rating) {
    return '5 में से $rating';
  }

  @override
  String get inProgress => 'जारी';

  @override
  String get completed => 'पूरे हुए';

  @override
  String get noCoursesInProgress => 'कोई कोर्स जारी नहीं है';

  @override
  String get noCompletedCourses => 'अभी कोई कोर्स पूरा नहीं हुआ';

  @override
  String get noCoursesInProgressMessage => 'आपके एनरोल किए कोर्स यहाँ दिखेंगे।';

  @override
  String get noCompletedCoursesMessage =>
      'किसी कोर्स को यहाँ देखने के लिए उसे पूरा करें।';

  @override
  String get browseCourses => 'कोर्स देखें';

  @override
  String courseProgressLabel(String title, int percent) {
    return '$title, $percent% पूरा';
  }

  @override
  String courseProgressNextLabel(String title, int percent, String next) {
    return '$title, $percent% पूरा, आगे: $next';
  }

  @override
  String nextItem(String title) {
    return 'आगे: $title';
  }

  @override
  String get wishlistEmptyTitle => 'आपकी विशलिस्ट खाली है';

  @override
  String get wishlistEmptyMessage =>
      'किसी प्रोडक्ट को यहाँ रखने के लिए उसके दिल पर टैप करें।';

  @override
  String get courseComplete => 'कोर्स पूरा हुआ। शाबाश!';

  @override
  String lessonComplete(int percent) {
    return 'लेसन पूरा · कोर्स का $percent% हो गया';
  }

  @override
  String get keepWatching => 'देखते रहें';

  @override
  String get watchMore => 'इस लेसन को पूरा मार्क करने से पहले वीडियो और देखें।';

  @override
  String watchAtLeast(int percent) {
    return 'इस लेसन को पूरा मार्क करने से पहले कम से कम $percent% वीडियो देखें।';
  }

  @override
  String get ok => 'ठीक है';

  @override
  String get loadingLesson => 'लेसन लोड हो रहा है';

  @override
  String get lessonLocked => 'यह लेसन लॉक है';

  @override
  String get lessonLockedEnroll => 'यह लेसन खोलने के लिए कोर्स में एनरोल करें।';

  @override
  String get lessonLockedSignIn => 'यह लेसन खोलने के लिए साइन इन करें।';

  @override
  String lessonPosition(int index, int total) {
    return 'लेसन $index/$total';
  }

  @override
  String get lesson => 'लेसन';

  @override
  String get lessons => 'लेसन';

  @override
  String get notes => 'नोट्स';

  @override
  String get attachments => 'अटैचमेंट';

  @override
  String get noAttachments => 'इस लेसन में कोई अटैचमेंट नहीं है।';

  @override
  String get previousLesson => 'पिछला लेसन';

  @override
  String get signInToTrack => 'प्रगति ट्रैक करने के लिए साइन इन करें';

  @override
  String get markComplete => 'पूरा मार्क करें';

  @override
  String get nextLesson => 'अगला लेसन';

  @override
  String get playingNow => 'अभी चल रहा है';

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
  String get videoFailed => 'वीडियो नहीं चल सका।';

  @override
  String get loadingVideo => 'वीडियो लोड हो रहा है';

  @override
  String get screenRecording =>
      'स्क्रीन रिकॉर्डिंग चालू है। देखना जारी रखने के लिए रिकॉर्डिंग बंद करें।';

  @override
  String get videoUnavailable => 'यह वीडियो उपलब्ध नहीं है।';

  @override
  String get pause => 'रोकें';

  @override
  String get play => 'चलाएँ';

  @override
  String get playAgain => 'फिर से चलाएँ';

  @override
  String positionOf(String position, String duration) {
    return '$position/$duration';
  }

  @override
  String playbackSpeedIs(String speed) {
    return 'प्लेबैक स्पीड $speed';
  }

  @override
  String get exitFullScreen => 'फ़ुल स्क्रीन से बाहर निकलें';

  @override
  String get fullScreen => 'फ़ुल स्क्रीन';

  @override
  String get back10Seconds => '10 सेकंड पीछे';

  @override
  String get forward10Seconds => '10 सेकंड आगे';

  @override
  String get captionsTurnOn => 'कैप्शन चालू करें';

  @override
  String get captionsTurnOff => 'कैप्शन बंद करें';

  @override
  String get videoQuality => 'वीडियो क्वालिटी';

  @override
  String get loadingEmbed => 'एम्बेड किया गया कॉन्टेंट लोड हो रहा है';

  @override
  String embedFrom(String host) {
    return '$host से एम्बेड किया गया कॉन्टेंट';
  }

  @override
  String get openFullScreen => 'फ़ुल स्क्रीन में खोलें';

  @override
  String get interactive => 'इंटरैक्टिव';

  @override
  String get embeddedContent => 'एम्बेड किया गया कॉन्टेंट';

  @override
  String get opensFullScreen => 'यह कॉन्टेंट फ़ुल स्क्रीन में खुलता है।';

  @override
  String get open => 'खोलें';

  @override
  String get rotateScreen => 'स्क्रीन घुमाएँ';

  @override
  String get code => 'कोड';

  @override
  String codeIn(String language) {
    return '$language में कोड';
  }

  @override
  String get copyCode => 'कोड कॉपी करें';

  @override
  String get codeCopied => 'कोड कॉपी हो गया';

  @override
  String get copy => 'कॉपी करें';

  @override
  String get answerTrue => 'सही';

  @override
  String get answerFalse => 'गलत';

  @override
  String get submitQuizTitle => 'क्विज़ सबमिट करें?';

  @override
  String unansweredQuestions(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count सवालों के जवाब अभी बाकी हैं।',
      one: '$count सवाल का जवाब अभी बाकी है।',
    );
    return '$_temp0';
  }

  @override
  String get submit => 'सबमिट करें';

  @override
  String get timeUp => 'समय खत्म। आपके जवाब सबमिट हो गए।';

  @override
  String get leaveQuizTitle => 'क्विज़ छोड़ें?';

  @override
  String get leaveQuizMessage => 'आपके जवाब सबमिट नहीं होंगे।';

  @override
  String get leave => 'छोड़ें';

  @override
  String get closeQuiz => 'क्विज़ बंद करें';

  @override
  String get loadingQuiz => 'क्विज़ लोड हो रहा है';

  @override
  String timeLeft(String time) {
    return 'बाकी समय $time';
  }

  @override
  String get quizNoQuestions => 'इस क्विज़ में अभी कोई सवाल नहीं है';

  @override
  String questionPosition(int index, int total) {
    return 'सवाल $index/$total';
  }

  @override
  String get previous => 'पिछला';

  @override
  String get submitQuiz => 'क्विज़ सबमिट करें';

  @override
  String get nextQuestion => 'अगला सवाल';

  @override
  String timeLimit(String duration) {
    return 'समय सीमा $duration';
  }

  @override
  String passMark(int percent) {
    return 'पास होने के लिए $percent%';
  }

  @override
  String get unlimitedAttempts => 'असीमित प्रयास';

  @override
  String attemptsUsed(int used, int allowed) {
    return '$allowed में से $used प्रयास इस्तेमाल हुए';
  }

  @override
  String get lastResult => 'पिछला नतीजा';

  @override
  String get startQuiz => 'क्विज़ शुरू करें';

  @override
  String get startNewAttempt => 'नया प्रयास शुरू करें';

  @override
  String get noAttemptsLeft =>
      'आप इस क्विज़ के सभी प्रयास इस्तेमाल कर चुके हैं।';

  @override
  String get youPassed => 'आप पास हो गए';

  @override
  String get notPassedThisTime => 'इस बार पास नहीं हुए';

  @override
  String get submittedForReview => 'जाँच के लिए भेजा गया';

  @override
  String yourScore(String score) {
    return 'आपका स्कोर: $score%';
  }

  @override
  String passMarkColon(int percent) {
    return 'पास होने के लिए अंक: $percent%';
  }

  @override
  String get instructorWillReview => 'आपके इंस्ट्रक्टर आपके जवाब जाँचेंगे।';

  @override
  String get backToCourse => 'कोर्स पर वापस जाएँ';

  @override
  String get questionNotSupported => 'यह सवाल ऐप में नहीं दिखाया जा सकता।';

  @override
  String get answerBelow =>
      'नीचे जवाब दें। आगे बढ़ने पर आपका जवाब सेव हो जाता है।';

  @override
  String get chooseAll => 'लागू होने वाले सभी चुनें';

  @override
  String get chooseOne => 'एक जवाब चुनें';

  @override
  String get quiz => 'क्विज़';

  @override
  String get noDeliveryDays => 'अभी कोई डिलीवरी का दिन उपलब्ध नहीं है।';

  @override
  String get deliveryDate => 'डिलीवरी की तारीख';

  @override
  String get deliveryDateOptional => 'डिलीवरी की तारीख (वैकल्पिक)';

  @override
  String get emptyCartTitle => 'कार्ट खाली करें?';

  @override
  String get emptyCartMessage => 'आपके कार्ट का सारा सामान हट जाएगा।';

  @override
  String get emptyCart => 'कार्ट खाली करें';

  @override
  String get orderPlaced => 'धन्यवाद! आपका ऑर्डर हो गया है।';

  @override
  String get shopClosedTitle => 'शॉप अभी बंद है';

  @override
  String get tryLater => 'कृपया बाद में फिर कोशिश करें।';

  @override
  String get cartEmptyTitle => 'आपका कार्ट खाली है';

  @override
  String get cartEmptyMessage => 'आपके जोड़े प्रोडक्ट यहाँ दिखेंगे।';

  @override
  String get startShopping => 'खरीदारी शुरू करें';

  @override
  String get choose => 'चुनें';

  @override
  String get giftMessage => 'गिफ़्ट संदेश (वैकल्पिक)';

  @override
  String get giftMessageHint => 'हम इसे आपके ऑर्डर के साथ भेजेंगे।';

  @override
  String get subtotal => 'सबटोटल';

  @override
  String get deliveryAndTaxes => 'डिलीवरी और टैक्स चेकआउट पर जुड़ेंगे।';

  @override
  String get fixCartItems =>
      'जारी रखने के लिए ऊपर मार्क किए गए आइटम बदलें या हटाएँ।';

  @override
  String get chooseDeliveryDate => 'जारी रखने के लिए डिलीवरी की तारीख चुनें।';

  @override
  String removeItem(String name) {
    return '$name हटाएँ';
  }

  @override
  String get customerReviewsShowHere => 'ग्राहकों के रिव्यू यहाँ दिखेंगे।';

  @override
  String get loadingProduct => 'प्रोडक्ट लोड हो रहा है';

  @override
  String get addedToCart => 'कार्ट में डाल दिया गया';

  @override
  String get cartFull => 'आपका कार्ट भर गया है।';

  @override
  String get viewCart => 'कार्ट देखें';

  @override
  String cartWithItems(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'कार्ट, $count आइटम',
      one: 'कार्ट, $count आइटम',
    );
    return '$_temp0';
  }

  @override
  String get youMayAlsoLike => 'आपको ये भी पसंद आ सकते हैं';

  @override
  String get addToCart => 'कार्ट में डालें';

  @override
  String chooseOptions(String options) {
    return '$options चुनें';
  }

  @override
  String get notAvailableInOptions => 'इन विकल्पों में उपलब्ध नहीं';

  @override
  String get outOfStock => 'स्टॉक खत्म';

  @override
  String get notSoldInApp => 'यह आइटम ऐप में नहीं बेचा जाता।';

  @override
  String get orderingNotOpen => 'ऐप में ऑर्डर करना अभी शुरू नहीं हुआ है।';

  @override
  String get optionsLower => 'विकल्प';

  @override
  String get listAnd => ' और ';

  @override
  String get productPhoto => 'प्रोडक्ट की फ़ोटो';

  @override
  String productPhotoOf(int index, int total) {
    return 'प्रोडक्ट की फ़ोटो $index/$total';
  }

  @override
  String get quantity => 'मात्रा';

  @override
  String get sortBestSelling => 'सबसे ज़्यादा बिकने वाले';

  @override
  String get sortTopRated => 'टॉप रेटेड';

  @override
  String get sortName => 'नाम';

  @override
  String get searchProducts => 'प्रोडक्ट खोजें';

  @override
  String get onSale => 'सेल में';

  @override
  String get loadingProducts => 'प्रोडक्ट लोड हो रहे हैं';

  @override
  String get noProductsTitle => 'कोई प्रोडक्ट नहीं मिला';

  @override
  String get noProductsMessage => 'कुछ और खोजें या दूसरी कैटेगरी चुनें।';

  @override
  String get loadingMoreProducts => 'और प्रोडक्ट लोड हो रहे हैं';

  @override
  String get loadingShop => 'शॉप लोड हो रही है';

  @override
  String get shopGettingReady => 'शॉप तैयार हो रही है';

  @override
  String get newProductsSoon => 'नए प्रोडक्ट जल्द ही यहाँ दिखेंगे।';

  @override
  String get newArrivals => 'नए आए';

  @override
  String get bestSellers => 'बेस्टसेलर';

  @override
  String get offer => 'ऑफ़र';

  @override
  String wasPrice(String price) {
    return 'पहले $price';
  }

  @override
  String get inStock => 'स्टॉक में';

  @override
  String get onBackorder => 'बैकऑर्डर पर उपलब्ध';

  @override
  String get onSaleLower => 'सेल में';

  @override
  String get outOfStockLower => 'स्टॉक खत्म';

  @override
  String get sale => 'सेल';

  @override
  String get fewer => 'कम करें';

  @override
  String quantityIs(int quantity) {
    return 'मात्रा $quantity';
  }

  @override
  String get more => 'बढ़ाएँ';

  @override
  String get loadingAppointments => 'अपॉइंटमेंट लोड हो रहे हैं';

  @override
  String get noUpcomingAppointments => 'कोई आने वाली अपॉइंटमेंट नहीं';

  @override
  String get noUpcomingAppointmentsMessage =>
      'कोई समय बुक करें, वह यहाँ दिखेगा।';

  @override
  String get bookAppointment => 'अपॉइंटमेंट बुक करें';

  @override
  String get noPastAppointments => 'कोई पुरानी अपॉइंटमेंट नहीं';

  @override
  String get upcoming => 'आने वाली';

  @override
  String get past => 'पुरानी';

  @override
  String get cancelAppointmentTitle => 'यह अपॉइंटमेंट रद्द करें?';

  @override
  String get cancelAppointment => 'अपॉइंटमेंट रद्द करें';

  @override
  String get appointmentCancelled => 'आपकी अपॉइंटमेंट रद्द हो गई है।';

  @override
  String get appointment => 'अपॉइंटमेंट';

  @override
  String get loadingAppointment => 'अपॉइंटमेंट लोड हो रही है';

  @override
  String get cancelling => 'रद्द हो रहा है';

  @override
  String withStaff(String name) {
    return '$name के साथ';
  }

  @override
  String withStaffLower(String name) {
    return '$name के साथ';
  }

  @override
  String get contactToChange =>
      'इसे बदलने या रद्द करने के लिए कृपया हमसे संपर्क करें।';

  @override
  String get tooLateToCancel =>
      'ऐप में रद्द करने का समय निकल चुका है। बदलने के लिए कृपया हमसे संपर्क करें।';

  @override
  String cancelUpTo(String duration) {
    return 'आप शुरू होने से $duration पहले तक रद्द कर सकते हैं।';
  }

  @override
  String get gettingReady => 'तैयारी हो रही है';

  @override
  String get servicesSoon => 'बुक करने लायक सर्विस जल्द ही यहाँ दिखेंगी।';

  @override
  String get nextAppointment => 'आपकी अगली अपॉइंटमेंट';

  @override
  String get services => 'सर्विस';

  @override
  String get ourTeam => 'हमारी टीम';

  @override
  String get loadingService => 'सर्विस लोड हो रही है';

  @override
  String get appointmentBooked => 'आपकी अपॉइंटमेंट बुक हो गई है।';

  @override
  String get slotTaken => 'यह समय अभी-अभी बुक हो गया। कृपया कोई दूसरा चुनें।';

  @override
  String get withTitle => 'किसके साथ';

  @override
  String get chooseTime => 'समय चुनें';

  @override
  String get findingTimes => 'खाली समय ढूँढे जा रहे हैं';

  @override
  String bookSlot(String time) {
    return '$time बुक करें';
  }

  @override
  String dayAtTime(String day, String time) {
    return '$day, $time बजे';
  }

  @override
  String get noTimesThisWeek => 'इस हफ़्ते कोई खाली समय नहीं';

  @override
  String get tryAnotherWeek =>
      'कोई दूसरा हफ़्ता आज़माएँ, या जो भी उपलब्ध हो उसे चुनें।';

  @override
  String get nextWeek => 'अगला हफ़्ता';

  @override
  String get previousWeek => 'पिछला हफ़्ता';

  @override
  String get noTimesThisDay => 'इस दिन कोई खाली समय नहीं है।';

  @override
  String timesIn(String zone) {
    return 'समय $zone के अनुसार हैं।';
  }

  @override
  String get anyone => 'कोई भी';

  @override
  String freeTimeCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count खाली समय',
      one: '$count खाली समय',
    );
    return '$_temp0';
  }

  @override
  String get noFreeTimes => 'कोई खाली समय नहीं';

  @override
  String get confirmYourBooking => 'अपनी बुकिंग की पुष्टि करें';

  @override
  String get anyoneAvailable => 'जो भी उपलब्ध हो';

  @override
  String get noteForBusiness => 'बिज़नेस के लिए नोट (वैकल्पिक)';

  @override
  String get confirmBooking => 'बुकिंग की पुष्टि करें';

  @override
  String get loadingServices => 'सर्विस लोड हो रही हैं';

  @override
  String get noServicesYet => 'अभी कोई सर्विस नहीं';

  @override
  String get noMatches => 'कोई मेल नहीं मिला';

  @override
  String get servicesShowHere => 'बुक करने लायक सर्विस यहाँ दिखेंगी।';

  @override
  String get tryAnotherWord => 'कोई दूसरा शब्द आज़माएँ।';

  @override
  String get searchServices => 'सर्विस खोजें';

  @override
  String get previewTitle => 'ऐप प्रीव्यू';

  @override
  String get previewInstalledAppOnly => 'इंस्टॉल किए गए ऐप में उपलब्ध';

  @override
  String get previewWebPageNote =>
      'वेब के पेज, जैसे एम्बेड किए वीडियो और पेमेंट पेज, इंस्टॉल किए गए ऐप में खुलते हैं।';

  @override
  String get previewOpenInNewTab => 'नए टैब में खोलें';

  @override
  String get previewCheckoutNote =>
      'चेकआउट और पेमेंट इंस्टॉल किए गए ऐप में काम करते हैं। प्रीव्यू कभी पेमेंट नहीं लेता।';

  @override
  String get previewSignInNote =>
      'यह प्रीव्यू है। अपने ऐप के स्टोर रिव्यू नंबर और उसके कोड से साइन इन करें। प्रीव्यू कभी साइन-इन कोड नहीं भेजता।';

  @override
  String get previewSignInUnavailable =>
      'साइन इन इंस्टॉल किए गए ऐप में काम करता है। आपके ऐप का सर्वर अभी प्रीव्यू से लोगों को साइन इन नहीं कर सकता।';

  @override
  String get previewNoLink => 'प्रीव्यू अपने Yallapp डैशबोर्ड से खोलें।';

  @override
  String get previewExpired =>
      'यह प्रीव्यू लिंक पुराना हो गया है। अपने Yallapp डैशबोर्ड से प्रीव्यू दोबारा खोलें।';

  @override
  String get previewInvalid =>
      'यह प्रीव्यू लिंक सही नहीं है। अपने Yallapp डैशबोर्ड से प्रीव्यू खोलें।';

  @override
  String get previewUnreachable =>
      'प्रीव्यू लोड नहीं हो सका। अपना कनेक्शन जाँचें और फिर कोशिश करें।';

  @override
  String get previewNoContent =>
      'अपने सेटअप के वेबसाइट चरण में चुनें कि आपके ऐप का कॉन्टेंट कहाँ से आएगा, फिर प्रीव्यू दोबारा लोड करें।';

  @override
  String get previewNoPlugin =>
      'अपनी WordPress साइट पर Yallapp प्लगइन इंस्टॉल करें और उसमें अपनी लाइसेंस की एक्टिवेट करें (WordPress मेन्यू में Yallapp), फिर प्रीव्यू दोबारा लोड करें।';

  @override
  String get previewBeingSetUp =>
      'हमारी टीम आपकी WordPress साइट सेट कर रही है। तैयार होने पर प्रीव्यू आपके ऐप का कॉन्टेंट दिखाएगा।';

  @override
  String previewApiBlocked(String origin) {
    return 'प्रीव्यू आपके ऐप के कॉन्टेंट तक नहीं पहुँच सका। अगर आपकी साइट या API दूसरे पतों से आने वाले अनुरोध रोकती है, तो $origin को अनुमति दें। Yallapp डॉक्स की गाइड Connect your own API में तरीका बताया गया है।';
  }

  @override
  String get wordingBusiness => 'बिज़नेस';

  @override
  String get wordingCustomer => 'ग्राहक';

  @override
  String get wordingClinic => 'क्लिनिक';

  @override
  String get wordingPatient => 'मरीज़';

  @override
  String get clinicDoctor => 'डॉक्टर';

  @override
  String get clinicOurDoctors => 'हमारे डॉक्टर';

  @override
  String get clinicVisits => 'विज़िट';

  @override
  String get clinicVisit => 'विज़िट';

  @override
  String get clinicBookVisit => 'विज़िट बुक करें';

  @override
  String get clinicNextVisit => 'आपकी अगली विज़िट';

  @override
  String get clinicNoUpcomingVisits => 'कोई आने वाली विज़िट नहीं';

  @override
  String get clinicNoUpcomingVisitsMessage =>
      'विज़िट बुक करें, वह यहाँ दिखेगी।';

  @override
  String get clinicNoPastVisits => 'कोई पुरानी विज़िट नहीं';

  @override
  String get clinicLoadingVisits => 'विज़िट लोड हो रही हैं';

  @override
  String get clinicLoadingVisit => 'विज़िट लोड हो रही है';

  @override
  String get clinicCancelVisit => 'विज़िट रद्द करें';

  @override
  String get clinicCancelVisitTitle => 'यह विज़िट रद्द करें?';

  @override
  String get clinicVisitCancelled => 'आपकी विज़िट रद्द हो गई है।';

  @override
  String get clinicVisitBooked => 'आपकी विज़िट बुक हो गई है।';

  @override
  String get clinicAnyDoctor => 'कोई भी डॉक्टर';

  @override
  String get clinicAnyDoctorAvailable => 'जो भी डॉक्टर उपलब्ध हो';

  @override
  String get clinicNoteForClinic => 'क्लिनिक के लिए नोट (वैकल्पिक)';

  @override
  String get clinicConfirmVisit => 'अपनी विज़िट की पुष्टि करें';

  @override
  String get intakeTitle => 'कुछ सवाल';

  @override
  String intakeIntro(String business) {
    return 'बुक करने से पहले इनके जवाब दें। आपके जवाब सिर्फ़ आप और $business देख सकते हैं।';
  }

  @override
  String get intakeOptional => 'वैकल्पिक';

  @override
  String get intakeRequired => 'कृपया इसका जवाब दें।';

  @override
  String get intakeChooseOne => 'कृपया कोई एक चुनें।';

  @override
  String intakeTooLong(int max) {
    return 'कृपया ज़्यादा से ज़्यादा $max अक्षर लिखें।';
  }

  @override
  String get intakeChooseDate => 'तारीख चुनें';

  @override
  String get yourAnswers => 'आपके जवाब';

  @override
  String answersPrivate(String business) {
    return 'ये जवाब सिर्फ़ आप और $business देख सकते हैं।';
  }

  @override
  String get staffSpecialties => 'विशेषज्ञताएँ';

  @override
  String get staffLanguages => 'भाषाएँ';

  @override
  String staffAbout(String name) {
    return '$name के बारे में';
  }

  @override
  String get staffViewProfile => 'प्रोफ़ाइल देखें';

  @override
  String get tabLatest => 'ताज़ा';

  @override
  String get tabSaved => 'सेव किए गए';

  @override
  String get newsTopStories => 'बड़ी खबरें';

  @override
  String get newsLatest => 'ताज़ा';

  @override
  String get newsAll => 'सभी';

  @override
  String get newsSearchHint => 'लेख खोजें';

  @override
  String get loadingArticles => 'लेख लोड हो रहे हैं';

  @override
  String get noArticlesTitle => 'अभी कोई लेख नहीं';

  @override
  String get noArticlesMessage => 'नए लेख यहाँ दिखेंगे।';

  @override
  String get noArticlesFoundTitle => 'कोई लेख नहीं मिला';

  @override
  String get noArticlesFoundMessage =>
      'दूसरे शब्द या कोई दूसरा सेक्शन आज़माएँ।';

  @override
  String get noSavedTitle => 'कोई सेव किया लेख नहीं';

  @override
  String get noSavedMessage =>
      'किसी लेख को यहाँ रखने और बाद में बिना कनेक्शन के भी पढ़ने के लिए उसके बुकमार्क पर टैप करें।';

  @override
  String get browseArticles => 'लेख देखें';

  @override
  String get articleSave => 'लेख सेव करें';

  @override
  String get articleUnsave => 'सेव किए गए से हटाएँ';

  @override
  String get articleSavedMessage => 'सेव हो गया। इसे \"सेव किए गए\" में देखें।';

  @override
  String get articleShare => 'शेयर करें';

  @override
  String articleBy(String author) {
    return 'लेखक: $author';
  }

  @override
  String get articleOpenOnSite => 'वेबसाइट पर पढ़ें';

  @override
  String get linkBlocked =>
      'यह लिंक ऐप के बाहर खुलता है, इसलिए इसे रोका गया है।';

  @override
  String get notifyBreakingNews => 'ब्रेकिंग न्यूज़';

  @override
  String get wordingRestaurant => 'रेस्टोरेंट';

  @override
  String get menuTitle => 'मेन्यू';

  @override
  String get menuSearch => 'मेन्यू में खोजें';

  @override
  String get menuBrowse => 'मेन्यू देखें';

  @override
  String get menuEmptyTitle => 'अभी कोई डिश नहीं';

  @override
  String get menuEmptyMessage => 'मेन्यू जल्द ही यहाँ होगा।';

  @override
  String get menuLoading => 'मेन्यू लोड हो रहा है';

  @override
  String get menuMore => 'बढ़ाएँ';

  @override
  String get optionsRequired => 'ज़रूरी';

  @override
  String get optionsOptional => 'वैकल्पिक';

  @override
  String get optionsChooseOne => '1 चुनें';

  @override
  String optionsChooseUpTo(int count) {
    return '$count तक चुनें';
  }

  @override
  String optionsChooseAtLeast(int count) {
    return 'कम से कम $count चुनें';
  }

  @override
  String optionsAddToCart(String price) {
    return 'कार्ट में डालें · $price';
  }

  @override
  String optionsMissing(String group) {
    return '$group चुनें';
  }

  @override
  String get optionsPriceNote => 'अंतिम कीमत कार्ट में तय होती है।';

  @override
  String get fulfilmentHow => 'पिकअप या डिलीवरी';

  @override
  String get fulfilmentPickup => 'पिकअप';

  @override
  String get fulfilmentDelivery => 'डिलीवरी';

  @override
  String fulfilmentPickupAt(String address) {
    return '$address से पिकअप करें';
  }

  @override
  String get deliveryAddress => 'डिलीवरी का पता';

  @override
  String get deliveryAddressHint => 'गली, बिल्डिंग और फ़्लैट';

  @override
  String get deliveryDistrict => 'इलाका';

  @override
  String get deliveryNotes => 'राइडर के लिए नोट (वैकल्पिक)';

  @override
  String get deliveryFee => 'डिलीवरी शुल्क';

  @override
  String deliveryMinimum(String amount) {
    return 'डिलीवरी के लिए कम से कम ऑर्डर $amount का है।';
  }

  @override
  String get deliveryEnterAddress => 'अपना डिलीवरी पता डालें।';

  @override
  String get orderTimeTitle => 'कब';

  @override
  String get orderAsap => 'जल्द से जल्द';

  @override
  String orderReadyIn(int minutes) {
    return 'लगभग $minutes मिनट में तैयार';
  }

  @override
  String get orderLater => 'बाद के लिए तय करें';

  @override
  String get orderChooseTime => 'समय चुनें';

  @override
  String orderToday(String time) {
    return 'आज $time';
  }

  @override
  String orderTomorrow(String time) {
    return 'कल $time';
  }

  @override
  String closedNowOpensAt(String time) {
    return 'अभी बंद है — $time बजे खुलेगा';
  }

  @override
  String get closedNow => 'अभी बंद है';

  @override
  String get closedOrderLater => 'आप बाद के लिए ऑर्डर कर सकते हैं।';

  @override
  String get closedComeBack => 'कृपया हमारे खुले होने पर ऑर्डर करें।';

  @override
  String get fulfilmentReceived => 'मिल गया';

  @override
  String get fulfilmentPreparing => 'तैयार हो रहा है';

  @override
  String get fulfilmentReady => 'तैयार';

  @override
  String get fulfilmentReadyPickup => 'पिकअप के लिए तैयार';

  @override
  String get fulfilmentOutForDelivery => 'डिलीवरी के लिए निकल चुका';

  @override
  String get fulfilmentCompleted => 'पूरा हुआ';

  @override
  String get fulfilmentCancelled => 'रद्द हुआ';

  @override
  String get orderCancelledMessage =>
      'यह ऑर्डर रद्द कर दिया गया। कोई सवाल हो तो कृपया हमसे संपर्क करें।';

  @override
  String get orderPickupAsap => 'पिकअप, जल्द से जल्द';

  @override
  String get orderDeliveryAsap => 'डिलीवरी, जल्द से जल्द';

  @override
  String orderPickupAt(String time) {
    return '$time बजे पिकअप';
  }

  @override
  String orderDeliveryAt(String time) {
    return '$time बजे डिलीवरी';
  }

  @override
  String get orderUpdatesNote => 'हर चरण पर हम आपको नोटिफ़िकेशन भेजेंगे।';

  @override
  String get orderYourOrder => 'आपका ऑर्डर';

  @override
  String get orderTotal => 'कुल';

  @override
  String get loadingOrder => 'आपका ऑर्डर लोड हो रहा है';

  @override
  String get wordingGym => 'जिम';

  @override
  String get wordingMember => 'सदस्य';

  @override
  String get fitnessCoach => 'कोच';

  @override
  String get fitnessOurCoaches => 'हमारे कोच';

  @override
  String get fitnessAnyCoach => 'कोई भी कोच';

  @override
  String get fitnessAnyCoachAvailable => 'जो भी कोच खाली हो';

  @override
  String get classesTitle => 'क्लास';

  @override
  String get classesLoading => 'क्लास लोड हो रही हैं';

  @override
  String get classesNone => 'इस दिन कोई क्लास नहीं';

  @override
  String get classesNoneMessage => 'क्लास देखने के लिए कोई और दिन चुनें।';

  @override
  String get classesNextClass => 'अगली क्लास देखें';

  @override
  String get classesNoTimetable => 'अभी कोई क्लास नहीं';

  @override
  String classesNoTimetableMessage(String business) {
    return '$business ने अभी ऐप में अपनी क्लास नहीं जोड़ी हैं।';
  }

  @override
  String classSpotsLeft(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count जगहें बाकी',
      one: '$count जगह बाकी',
    );
    return '$_temp0';
  }

  @override
  String get classFull => 'फ़ुल';

  @override
  String get classCancelledLabel => 'रद्द';

  @override
  String get classBookedLabel => 'आपकी बुकिंग है';

  @override
  String get classBook => 'बुक करें';

  @override
  String get classCancel => 'रद्द करें';

  @override
  String classBookName(String name) {
    return '$name बुक करें';
  }

  @override
  String classCancelName(String name) {
    return '$name में अपनी जगह रद्द करें';
  }

  @override
  String get classCancelTitle => 'अपनी जगह छोड़ें?';

  @override
  String classCancelMessage(String name, String when) {
    return '$when को $name। आपकी जगह कोई और ले सकता है।';
  }

  @override
  String get classKeepSpot => 'मेरी जगह रहने दें';

  @override
  String classBooked(String name) {
    return '$name के लिए आपकी बुकिंग हो गई है।';
  }

  @override
  String get classSpotCancelled => 'आपकी जगह फिर से खाली है।';

  @override
  String classWith(String name) {
    return '$name के साथ';
  }

  @override
  String get classSignInToBook => 'जगह बुक करने के लिए साइन इन करें।';

  @override
  String get membershipTitle => 'मेंबरशिप';

  @override
  String get membershipLoading => 'आपकी मेंबरशिप लोड हो रही है';

  @override
  String get membershipMine => 'मेरी मेंबरशिप';

  @override
  String get membershipNone => 'अभी कोई मेंबरशिप नहीं';

  @override
  String get membershipNoneMessage => 'क्लास बुक करने के लिए कोई प्लान चुनें।';

  @override
  String get membershipSignIn =>
      'अपनी मेंबरशिप देखने और प्लान खरीदने के लिए साइन इन करें।';

  @override
  String get membershipUnlimited => 'असीमित क्लास';

  @override
  String membershipClassesLeft(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count क्लास बाकी',
      one: '$count क्लास बाकी',
    );
    return '$_temp0';
  }

  @override
  String membershipClasses(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count क्लास',
      one: '$count क्लास',
    );
    return '$_temp0';
  }

  @override
  String membershipUntil(String date) {
    return '$date तक';
  }

  @override
  String get membershipNoEnd => 'कोई अंतिम तारीख नहीं';

  @override
  String get membershipEnded => 'खत्म';

  @override
  String get membershipCancelled => 'रद्द';

  @override
  String get membershipActive => 'चालू';

  @override
  String get membershipPlans => 'प्लान';

  @override
  String get membershipNoPlans =>
      'प्लान अभी ऐप में नहीं बिक रहे। आने पर हमसे पूछें।';

  @override
  String get membershipBuy => 'खरीदें';

  @override
  String membershipBuyName(String name) {
    return '$name खरीदें';
  }

  @override
  String get membershipPerMonth => 'महीने का';

  @override
  String get membershipPerQuarter => 'हर 3 महीने';

  @override
  String get membershipPerYear => 'साल का';

  @override
  String get membershipPack => 'क्लास पैक';

  @override
  String get membershipBought => 'आपकी मेंबरशिप चालू है।';

  @override
  String get membershipSeePlans => 'प्लान देखें';

  @override
  String get classGiveBack => 'मेरी जगह छोड़ें';

  @override
  String get tabEvents => 'इवेंट';

  @override
  String get tabTickets => 'मेरे टिकट';

  @override
  String get eventsSearchHint => 'इवेंट खोजें';

  @override
  String get eventsAll => 'सभी';

  @override
  String get eventsListView => 'सूची';

  @override
  String get eventsCalendarView => 'कैलेंडर';

  @override
  String get loadingEvents => 'इवेंट लोड हो रहे हैं';

  @override
  String get noEventsTitle => 'अभी कुछ तय नहीं';

  @override
  String get noEventsMessage => 'नए इवेंट यहाँ दिखेंगे।';

  @override
  String get noEventsFoundTitle => 'कोई इवेंट नहीं मिला';

  @override
  String get noEventsFoundMessage => 'दूसरे शब्द या कोई दूसरी कैटेगरी आज़माएँ।';

  @override
  String get noEventsOnDay => 'इस दिन कुछ नहीं है।';

  @override
  String get eventsPreviousMonth => 'पिछला महीना';

  @override
  String get eventsNextMonth => 'अगला महीना';

  @override
  String eventsOnDay(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count इवेंट',
      one: '$count इवेंट',
    );
    return '$_temp0';
  }

  @override
  String get eventOnline => 'ऑनलाइन';

  @override
  String get eventSoldOut => 'सोल्ड आउट';

  @override
  String get eventCancelledBadge => 'रद्द';

  @override
  String get eventEndedBadge => 'खत्म';

  @override
  String eventSpotsLeft(int count) {
    return '$count बाकी';
  }

  @override
  String get eventCancelledMessage => 'यह इवेंट रद्द हो गया है।';

  @override
  String get eventEndedMessage => 'यह इवेंट खत्म हो चुका है।';

  @override
  String get eventAddToCalendar => 'कैलेंडर में जोड़ें';

  @override
  String get eventShare => 'शेयर करें';

  @override
  String get eventJoinOnline => 'ऑनलाइन जुड़ें';

  @override
  String get eventOnlineNote => 'जुड़ने का लिंक आपके टिकट पर है।';

  @override
  String eventOrganiser(String name) {
    return 'आयोजक: $name';
  }

  @override
  String get eventTicketsTitle => 'टिकट';

  @override
  String get eventNoTickets => 'टिकट अभी जारी नहीं हुए हैं।';

  @override
  String get eventGetTickets => 'टिकट पाएँ';

  @override
  String get eventBuyTickets => 'टिकट खरीदें';

  @override
  String get eventSalesEnded => 'बिक्री खत्म';

  @override
  String eventSalesEnd(String date) {
    return 'बिक्री $date को खत्म होगी';
  }

  @override
  String get eventNotInApp => 'ऐप में नहीं बिकता';

  @override
  String eventYourTickets(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'आपके पास $count टिकट हैं',
      one: 'आपके पास $count टिकट है',
    );
    return '$_temp0';
  }

  @override
  String get eventSeeTickets => 'मेरे टिकट देखें';

  @override
  String get eventSeeEvent => 'इवेंट देखें';

  @override
  String get ticketsHowMany => 'कितने टिकट';

  @override
  String get ticketsNamesTitle => 'हर टिकट पर नाम';

  @override
  String ticketNameLabel(int number) {
    return 'टिकट $number';
  }

  @override
  String ticketsGetFree(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count मुफ़्त टिकट पाएँ',
      one: '$count मुफ़्त टिकट पाएँ',
    );
    return '$_temp0';
  }

  @override
  String get ticketsContinueToPayment => 'पेमेंट पर जारी रखें';

  @override
  String get ticketsIssuedMessage => 'हो गया। आपके टिकट \"मेरे टिकट\" में हैं।';

  @override
  String get ticketsPaidMessage =>
      'पेमेंट मिल गया। आपके टिकट \"मेरे टिकट\" में हैं।';

  @override
  String get ticketsSignInTitle => 'आपके टिकट यहाँ रहते हैं';

  @override
  String get ticketsSignInMessage =>
      'अपने टिकट देखने और गेट पर दिखाने के लिए साइन इन करें।';

  @override
  String get noTicketsTitle => 'अभी कोई टिकट नहीं';

  @override
  String get noTicketsMessage =>
      'आपके लिए गए टिकट यहाँ गेट के QR कोड के साथ दिखेंगे।';

  @override
  String get browseEvents => 'इवेंट देखें';

  @override
  String get ticketsOfflineNote =>
      'आप ऑफ़लाइन हैं: ये इस फ़ोन पर सेव टिकट हैं।';

  @override
  String get ticketStatusValid => 'मान्य';

  @override
  String get ticketStatusUsed => 'इस्तेमाल हो चुका';

  @override
  String get ticketStatusCancelled => 'रद्द';

  @override
  String get ticketStatusRefunded => 'रिफ़ंड हो गया';

  @override
  String refundedAmount(String amount) {
    return '$amount रिफ़ंड हुआ';
  }

  @override
  String ticketUsedAt(String time) {
    return '$time पर चेक-इन हुआ';
  }

  @override
  String get ticketShowAtDoor => 'गेट पर यह कोड दिखाएँ';

  @override
  String get ticketCancel => 'टिकट रद्द करें';

  @override
  String get ticketCancelTitle => 'यह टिकट रद्द करें?';

  @override
  String get ticketCancelMessage =>
      'आपकी जगह फिर से बिक्री पर आ जाएगी। इसे वापस नहीं लिया जा सकता।';

  @override
  String get ticketCancelledMessage => 'टिकट रद्द हो गया।';

  @override
  String ticketQrLabel(String name) {
    return '$name के टिकट का QR कोड';
  }

  @override
  String get tabCampaigns => 'अभियान';

  @override
  String get tabMyDonations => 'मेरे दान';

  @override
  String get loadingCampaigns => 'अभियान लोड हो रहे हैं';

  @override
  String get noCampaignsTitle => 'अभी कोई अभियान नहीं';

  @override
  String get noCampaignsMessage => 'अभियान यहाँ दिखेंगे।';

  @override
  String campaignRaisedOf(String raised, String goal) {
    return '$goal में से $raised';
  }

  @override
  String campaignRaised(String raised) {
    return '$raised जमा हुए';
  }

  @override
  String campaignDonors(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count दानदाता',
      one: '$count दानदाता',
      zero: 'अभी कोई दानदाता नहीं',
    );
    return '$_temp0';
  }

  @override
  String get campaignGoalReached => 'लक्ष्य पूरा हुआ';

  @override
  String get campaignEnded => 'खत्म';

  @override
  String campaignEndsOn(String date) {
    return '$date को खत्म होगा';
  }

  @override
  String get donateTitle => 'दान करें';

  @override
  String get donateChooseAmount => 'राशि चुनें';

  @override
  String get donateOtherAmount => 'दूसरी राशि';

  @override
  String donateMinimum(String amount) {
    return 'सबसे कम दान $amount है।';
  }

  @override
  String get donateAmountInvalid => 'कोई राशि डालें, जैसे 250।';

  @override
  String get donateChooseOne => 'कोई एक राशि चुनें।';

  @override
  String get donateOnce => 'एक बार';

  @override
  String get donateMonthly => 'हर महीने';

  @override
  String get donateAnonymous => 'गुप्त रूप से दान करें';

  @override
  String get donateAnonymousHint => 'आपका नाम अभियान पर नहीं दिखेगा।';

  @override
  String get donateMessage => 'संदेश (वैकल्पिक)';

  @override
  String get donateMessageHint => 'आपके दान के साथ दिखने वाले कुछ शब्द';

  @override
  String donateButton(String amount) {
    return '$amount दान करें';
  }

  @override
  String get donateOnWebsite => 'हमारी वेबसाइट पर दान करें';

  @override
  String get donateOnWebsiteNote =>
      'आपका दान हमारी वेबसाइट पर, आपके ब्राउज़र में होता है। हो जाने पर ऐप में वापस आएँ।';

  @override
  String get donateClosed =>
      'यह अभियान खत्म हो गया है। आपके सहयोग के लिए धन्यवाद।';

  @override
  String get donateThanks => 'आपके दान के लिए धन्यवाद!';

  @override
  String get donateFailed => 'दान का पेज नहीं खुल सका। कृपया फिर कोशिश करें।';

  @override
  String get donateSignInHint =>
      'ऐप में अपने दान और रसीदें रखने के लिए पहले साइन इन करें।';

  @override
  String get recentDonations => 'हाल के दान';

  @override
  String get anonymousDonor => 'गुमनाम';

  @override
  String get loadingDonations => 'दान लोड हो रहे हैं';

  @override
  String get myDonationsSignInTitle => 'आपके दान';

  @override
  String get myDonationsSignInMessage =>
      'अपने दान और उनकी रसीदें देखने के लिए साइन इन करें।';

  @override
  String get noDonationsTitle => 'अभी कोई दान नहीं';

  @override
  String get noDonationsMessage =>
      'साइन इन रहकर किए गए आपके दान और उनकी रसीदें यहाँ दिखेंगी।';

  @override
  String get donationReceipt => 'रसीद';

  @override
  String get downloadReceipt => 'रसीद डाउनलोड करें';

  @override
  String get shipmentTitle => 'शिपमेंट';

  @override
  String shippedOnDate(String date) {
    return '$date को भेजा गया';
  }

  @override
  String trackingNumberLine(String number) {
    return 'ट्रैकिंग नंबर: $number';
  }

  @override
  String get copyTrackingNumber => 'ट्रैकिंग नंबर कॉपी करें';

  @override
  String get trackingNumberCopied => 'ट्रैकिंग नंबर कॉपी हो गया।';

  @override
  String get trackShipment => 'शिपमेंट ट्रैक करें';

  @override
  String waybillLine(String waybill) {
    return 'वेबिल: $waybill';
  }

  @override
  String get openWaybill => 'वेबिल खोलें';

  @override
  String get donationSeeCampaign => 'अभियान देखें';

  @override
  String get notifyCampaignUpdates => 'अभियान के अपडेट';

  @override
  String get pageOpenNow => 'अभी खुला है';

  @override
  String get pageClosedDay => 'बंद';

  @override
  String get pageToday => 'आज';

  @override
  String get pageDirections => 'रास्ता देखें';

  @override
  String get pageWebsite => 'वेबसाइट';

  @override
  String get countdownDays => 'दिन';

  @override
  String get countdownHours => 'घंटे';

  @override
  String get countdownMinutes => 'न्यूनतम';

  @override
  String get countdownSeconds => 'सेकंड';

  @override
  String get socialWhatsappChannel => 'WhatsApp चैनल';

  @override
  String ratingOutOfFive(int count) {
    return '5 में से $count स्टार';
  }

  @override
  String slideOf(int index, int count) {
    return 'स्लाइड $index/$count';
  }

  @override
  String get privacyGroup => 'प्राइवेसी';

  @override
  String get shareUsageStatistics => 'इस्तेमाल के आँकड़े शेयर करें';

  @override
  String shareUsageNote(String app) {
    return 'इससे $app को पता चलता है कि ऐप कैसे इस्तेमाल होता है, जैसे कौन-सी स्क्रीन और आइटम खोले जाते हैं। आपका नाम, फ़ोन नंबर और ईमेल पता कभी नहीं भेजा जाता।';
  }

  @override
  String get shareLink => 'शेयर करें';

  @override
  String get sendCrashReports => 'क्रैश रिपोर्ट भेजें';

  @override
  String get sendCrashReportsHint =>
      'कुछ गड़बड़ होने पर ऐप बताता है कि क्या हुआ, उसका वर्ज़न और फ़ोन का प्रकार, ताकि उसे ठीक किया जा सके। आपका नाम, नंबर या आपका लिखा कभी नहीं भेजा जाता।';

  @override
  String get downloadNeedsInternetVideo =>
      'इस लेसन का वीडियो किसी वीडियो साइट से चलता है, इसलिए इंटरनेट चाहिए। इसे ऑफ़लाइन देखने के लिए सेव नहीं किया जा सकता।';

  @override
  String get downloadNeedsInternetPage =>
      'इस लेसन में वेब पेज दिखता है, इसलिए इंटरनेट चाहिए। इसे ऑफ़लाइन देखने के लिए सेव नहीं किया जा सकता।';

  @override
  String get downloadsOff =>
      'इस ऐप में ऑफ़लाइन देखने के लिए लेसन सेव करना उपलब्ध नहीं है।';

  @override
  String get downloadNotAvailable =>
      'इस लेसन को ऑफ़लाइन देखने के लिए सेव नहीं किया जा सकता।';

  @override
  String get downloadFailed => 'डाउनलोड पूरा नहीं हुआ। फिर कोशिश करें।';

  @override
  String get downloadWaitsForConnection => 'कनेक्शन का इंतज़ार है।';

  @override
  String downloadsSkipped(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other:
          '$count लेसन सेव नहीं हुए: उनके वीडियो किसी वीडियो साइट से चलते हैं, इसलिए इंटरनेट चाहिए।',
      one:
          '$count लेसन सेव नहीं हुआ: उसका वीडियो किसी वीडियो साइट से चलता है, इसलिए इंटरनेट चाहिए।',
    );
    return '$_temp0';
  }

  @override
  String downloadsExpired(int days) {
    return 'आपके सेव किए लेसन डिलीट कर दिए गए: ऐप $days दिन तक आपका एक्सेस जाँच नहीं सका। इंटरनेट से कनेक्ट होकर उन्हें दोबारा सेव करें।';
  }

  @override
  String get downloadsTurnedOff =>
      'आपके सेव किए लेसन डिलीट कर दिए गए: इस ऐप में अब लेसन सेव करना उपलब्ध नहीं है।';

  @override
  String downloadsAccessEnded(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other:
          '$count सेव किए लेसन डिलीट कर दिए गए क्योंकि उन तक आपका एक्सेस खत्म हो गया।',
      one:
          '$count सेव किया लेसन डिलीट कर दिया गया क्योंकि उस तक आपका एक्सेस खत्म हो गया।',
    );
    return '$_temp0';
  }

  @override
  String get downloadsNotificationRunning => 'ऑफ़लाइन के लिए सेव हो रहा है';

  @override
  String get downloadsNotificationPaused => 'डाउनलोड रुका हुआ है';

  @override
  String get downloadsNotificationDone => 'ऑफ़लाइन के लिए सेव हो गया';

  @override
  String get downloadsNotificationDoneBody =>
      'आपके लेसन बिना इंटरनेट देखने के लिए तैयार हैं।';

  @override
  String get downloadsNotificationFailed => 'डाउनलोड नहीं हो सका';

  @override
  String get downloads => 'डाउनलोड';

  @override
  String get downloadLesson => 'ऑफ़लाइन के लिए सेव करें';

  @override
  String get downloadCourse => 'कोर्स ऑफ़लाइन के लिए सेव करें';

  @override
  String downloadSaving(int saved, int total) {
    return 'ऑफ़लाइन के लिए सेव हो रहा है · $total में से $saved';
  }

  @override
  String downloadSavingLesson(int percent) {
    return 'ऑफ़लाइन के लिए सेव हो रहा है · $percent%';
  }

  @override
  String get downloadSaved => 'ऑफ़लाइन के लिए सेव हो गया';

  @override
  String downloadCourseSaved(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count लेसन ऑफ़लाइन के लिए सेव हैं',
      one: '$count लेसन ऑफ़लाइन के लिए सेव है',
    );
    return '$_temp0';
  }

  @override
  String get downloadQueued => 'डाउनलोड का इंतज़ार है';

  @override
  String get downloadPaused => 'रुका हुआ';

  @override
  String get downloadPause => 'रोकें';

  @override
  String get downloadResume => 'फिर शुरू करें';

  @override
  String get downloadRetry => 'फिर कोशिश करें';

  @override
  String get downloadCancel => 'डाउनलोड रद्द करें';

  @override
  String get downloadDelete => 'इस फ़ोन से डिलीट करें';

  @override
  String get downloadsDeleteAll => 'सभी डाउनलोड डिलीट करें';

  @override
  String get downloadsDeleteAllConfirm =>
      'इस फ़ोन से सभी सेव किए लेसन डिलीट करें? कनेक्शन होने पर आप उन्हें दोबारा सेव कर सकते हैं।';

  @override
  String get downloadsDeleteCourseConfirm =>
      'इस कोर्स के सेव किए लेसन इस फ़ोन से डिलीट करें?';

  @override
  String get delete => 'डिलीट करें';

  @override
  String get downloadsStorage => 'इस्तेमाल हुई स्टोरेज';

  @override
  String get downloadsWifiOnly => 'सिर्फ़ Wi-Fi पर डाउनलोड करें';

  @override
  String get downloadsWifiOnlyHint =>
      'आपका मोबाइल डेटा बचाता है: डाउनलोड Wi-Fi मिलने तक रुके रहते हैं।';

  @override
  String get downloadsEmptyTitle => 'अभी कोई डाउनलोड नहीं';

  @override
  String get downloadsEmptyMessage =>
      'किसी लेसन या पूरे कोर्स को बिना इंटरनेट देखने-पढ़ने के लिए सेव करें: कोर्स या लेसन पर \"ऑफ़लाइन के लिए सेव करें\" ढूँढें।';

  @override
  String downloadsNote(int days) {
    return 'सेव किए लेसन इस ऐप के अंदर एन्क्रिप्ट रहते हैं, कभी आपकी गैलरी या फ़ाइलों में नहीं। कोर्स का एक्सेस खत्म होने पर, या $days दिन तक कनेक्शन न मिलने पर वे डिलीट हो जाते हैं।';
  }

  @override
  String downloadsKeptFor(int days) {
    String _temp0 = intl.Intl.pluralLogic(
      days,
      locale: localeName,
      other: 'बिना कनेक्शन $days दिन और रखा जाएगा',
      one: 'बिना कनेक्शन $days दिन और रखा जाएगा',
    );
    return '$_temp0';
  }

  @override
  String get downloadsUnsupported =>
      'डाउनलोड आपके फ़ोन के ऐप में काम करते हैं।';

  @override
  String get downloadStarted =>
      'ऑफ़लाइन के लिए सेव हो रहा है। आप ऐप इस्तेमाल करते रह सकते हैं।';

  @override
  String downloadCourseStarted(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count लेसन ऑफ़लाइन के लिए सेव हो रहे हैं।',
      one: '$count लेसन ऑफ़लाइन के लिए सेव हो रहा है।',
      zero: 'आपके खोलने लायक हर लेसन पहले से सेव है।',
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
      'पूरा मार्क हो गया। ऑनलाइन होने पर यह भेज दिया जाएगा।';

  @override
  String get reviewCourse => 'कोर्स दोहराएँ';

  @override
  String courseCompletedOn(String date) {
    return '$date को पूरा किया';
  }

  @override
  String get courseCompletedTitle => 'आपने यह कोर्स पूरा कर लिया है';

  @override
  String get viewCertificate => 'सर्टिफ़िकेट देखें';

  @override
  String get startCourseAgain => 'कोर्स दोबारा शुरू करें';

  @override
  String get startCourseAgainTitle => 'कोर्स दोबारा शुरू करें?';

  @override
  String get startCourseAgainMessage =>
      'इस कोर्स में आपकी प्रगति मिट जाएगी: आपके पूरे किए लेसन और हर वीडियो जहाँ रुका था। आप एनरोल रहेंगे और पहले लेसन से शुरू करेंगे।';

  @override
  String get startCourseAgainConfirm => 'फिर शुरू करें';

  @override
  String completedCourseLabel(String title) {
    return '$title, पूरा हुआ';
  }

  @override
  String get screenProtected =>
      'यह कॉन्टेंट सुरक्षित है। स्क्रीन रिकॉर्ड या शेयर होते समय यह छिपा रहता है।';

  @override
  String get screenshotProtected =>
      'यह कॉन्टेंट सुरक्षित है: इसके स्क्रीनशॉट की अनुमति नहीं है।';

  @override
  String get fileOpenFailed => 'यह फ़ाइल नहीं खुल सकी।';

  @override
  String get fileInAppOnly => 'यह फ़ाइल यहाँ नहीं दिखाई जा सकती';

  @override
  String get fileInAppOnlyMessage =>
      'कोर्स की फ़ाइलें सिर्फ़ ऐप के अंदर खुलती हैं, जो PDF, तस्वीरें और टेक्स्ट दिखाता है। अपने टीचर से यह फ़ाइल PDF के रूप में माँगें।';

  @override
  String get fileInAppOnlyMessageApp =>
      'यह फ़ाइल सिर्फ़ ऐप के अंदर खुलती है, जो PDF, तस्वीरें और टेक्स्ट दिखाता है। इसे PDF के रूप में माँगें।';

  @override
  String pageOf(int page, int total) {
    return 'पेज $page/$total';
  }

  @override
  String get coursePasswordTitle => 'इस कोर्स में पासवर्ड लगा है';

  @override
  String get coursePasswordWebsite =>
      'वेबसाइट पर इसका पासवर्ड डालें। वहाँ कोर्स से जुड़ने के बाद यह यहाँ भी खुलेगा।';

  @override
  String get coursePasswordInApp => 'इसे ऐप में नहीं खोला जा सकता।';

  @override
  String get courseOpenOnWebsite => 'वेबसाइट पर खोलें';

  @override
  String get membershipShowAtDoor => 'इसे गेट पर दिखाएँ';

  @override
  String membershipQrLabel(String plan) {
    return 'आपकी $plan मेंबरशिप का QR कोड';
  }

  @override
  String get reviewReplyTitle => 'अकादमी का जवाब';

  @override
  String get reviewHiddenNote =>
      'अकादमी ने इसे छिपा दिया है। इसे सिर्फ़ आप देख सकते हैं।';

  @override
  String get qnaHiddenNote =>
      'अकादमी ने इसे छिपा दिया है। इसे सिर्फ़ आप देख सकते हैं।';

  @override
  String get membershipFrozen => 'रोकी हुई';

  @override
  String membershipFrozenUntil(String date) {
    return '$date तक रोकी हुई';
  }

  @override
  String get membershipFrozenOpen => 'चालू किए जाने तक रोकी हुई';

  @override
  String membershipFreezesOn(String date) {
    return '$date से रोकी हुई';
  }

  @override
  String get membershipFrozenAtDoor =>
      'आपकी मेंबरशिप रोकी हुई है, इसलिए चालू होने तक इस कोड से एंट्री नहीं मिलेगी।';

  @override
  String get tabChat => 'चैट';

  @override
  String get chatTitle => 'चैट';

  @override
  String get chatLoading => 'चैट लोड हो रही हैं';

  @override
  String get chatEmptyTitle => 'अभी कोई चैट नहीं';

  @override
  String get chatEmptyMessage => 'आपकी चैट यहाँ दिखेंगी।';

  @override
  String chatSignInTitle(String business) {
    return '$business से चैट करें';
  }

  @override
  String get chatSignInMessage =>
      'संदेश भेजने और यहाँ जवाब पाने के लिए साइन इन करें।';

  @override
  String get chatStart => 'संदेश भेजें';

  @override
  String get chatCourseGroup => 'कोर्स ग्रुप';

  @override
  String chatMemberCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count सदस्य',
      one: '$count सदस्य',
    );
    return '$_temp0';
  }

  @override
  String get chatNoMessagesTitle => 'नमस्ते कहें';

  @override
  String get chatNoMessagesMessage => 'आपके भेजे और पाए संदेश यहाँ दिखेंगे।';

  @override
  String get chatLoadingMessages => 'संदेश लोड हो रहे हैं';

  @override
  String get chatOlder => 'पुराने संदेश दिखाएँ';

  @override
  String get chatAttach => 'अटैच करें';

  @override
  String get chatGallery => 'फ़ोटो या वीडियो';

  @override
  String get chatTakePhoto => 'फ़ोटो लें';

  @override
  String get chatRecordVideo => 'वीडियो रिकॉर्ड करें';

  @override
  String get chatChooseFile => 'फ़ाइल';

  @override
  String get chatPhoto => 'फ़ोटो';

  @override
  String get chatVideo => 'वीडियो';

  @override
  String get chatVoice => 'वॉइस मैसेज';

  @override
  String get chatFile => 'फ़ाइल';

  @override
  String get chatRecord => 'वॉइस मैसेज रिकॉर्ड करें';

  @override
  String chatRecording(String time) {
    return 'रिकॉर्डिंग $time';
  }

  @override
  String get chatStopAndSend => 'वॉइस मैसेज भेजें';

  @override
  String get chatMicDenied =>
      'वॉइस मैसेज रिकॉर्ड करने के लिए अपने फ़ोन की सेटिंग में माइक्रोफ़ोन की अनुमति दें।';

  @override
  String get chatSending => 'भेजा जा रहा है';

  @override
  String chatUploading(int percent) {
    return 'भेजा जा रहा है $percent%';
  }

  @override
  String get chatNotSent => 'नहीं भेजा गया। फिर कोशिश के लिए टैप करें।';

  @override
  String get chatDeleted => 'यह संदेश डिलीट कर दिया गया।';

  @override
  String get chatDeleteMessage => 'संदेश डिलीट करें';

  @override
  String get chatDeleteConfirm => 'यह संदेश सबके लिए डिलीट करें?';

  @override
  String get chatReport => 'रिपोर्ट करें';

  @override
  String get chatReportTitle => 'आप इस संदेश की रिपोर्ट क्यों कर रहे हैं?';

  @override
  String get chatReportSpam => 'स्पैम';

  @override
  String get chatReportAbuse => 'गाली-गलौज या उत्पीड़न';

  @override
  String get chatReportInappropriate => 'अनुचित कॉन्टेंट';

  @override
  String get chatReportOther => 'कुछ और';

  @override
  String chatReported(String business) {
    return 'धन्यवाद। $business इसकी जाँच करेगा।';
  }

  @override
  String get chatMembers => 'सदस्य';

  @override
  String get chatBlock => 'ब्लॉक करें';

  @override
  String get chatUnblock => 'अनब्लॉक करें';

  @override
  String chatBlockTitle(String name) {
    return '$name को ब्लॉक करें?';
  }

  @override
  String chatBlockMessage(String name) {
    return 'आपको किसी भी ग्रुप में $name के संदेश नहीं दिखेंगे। उन्हें बताया नहीं जाएगा।';
  }

  @override
  String get chatBlocked => 'ब्लॉक किया हुआ';

  @override
  String get chatCantSend =>
      'आप यह चैट पढ़ सकते हैं, पर इसमें संदेश नहीं भेज सकते।';

  @override
  String get chatTooBig => 'यह फ़ाइल भेजने के लिए बहुत बड़ी है।';

  @override
  String get chatStorageFull =>
      'अभी फ़ाइलें नहीं भेजी जा सकतीं। आप टेक्स्ट अभी भी भेज सकते हैं।';

  @override
  String get chatFileType =>
      'इस तरह की फ़ाइल नहीं भेजी जा सकती। फ़ोटो, वीडियो, या PDF, Word, Excel, PowerPoint या टेक्स्ट फ़ाइल भेजें।';

  @override
  String get chatUnavailable => 'चैट अभी उपलब्ध नहीं है।';

  @override
  String get chatUploadRefused => 'फ़ाइल नहीं भेजी जा सकी। फिर कोशिश करें।';

  @override
  String get chatUploadExpired =>
      'फ़ाइल भेजने के लिंक की समय-सीमा खत्म हो गई। फिर कोशिश करें।';

  @override
  String get chatPlayVoice => 'वॉइस मैसेज चलाएँ';

  @override
  String get chatPauseVoice => 'वॉइस मैसेज रोकें';

  @override
  String chatOpenFile(String name) {
    return '$name खोलें';
  }

  @override
  String chatMessageFrom(String name, String text) {
    return '$name: $text';
  }

  @override
  String get chatMore => 'बढ़ाएँ';

  @override
  String chatBlockPerson(String name) {
    return '$name को ब्लॉक करें';
  }

  @override
  String opensOn(String date) {
    return '$date को खुलेगा';
  }

  @override
  String accessUntil(String date) {
    return '$date तक एक्सेस';
  }

  @override
  String get siteMemberships => 'मेरी मेंबरशिप';

  @override
  String get siteMembershipsNoneTitle => 'कोई मेंबरशिप नहीं';

  @override
  String get siteMembershipsNoneMessage =>
      'हमारी वेबसाइट पर ली गई मेंबरशिप और सब्सक्रिप्शन यहाँ दिखते हैं।';

  @override
  String get siteMembershipsManaged =>
      'मेंबरशिप हमारी वेबसाइट पर मैनेज होती हैं।';

  @override
  String get siteMembershipActive => 'चालू';

  @override
  String get siteMembershipOnHold => 'रोकी हुई';

  @override
  String get siteMembershipCancelled => 'रद्द';

  @override
  String siteMembershipRenews(String date) {
    return '$date को रिन्यू होगी';
  }

  @override
  String siteMembershipEnds(String date) {
    return '$date को खत्म होगी';
  }

  @override
  String siteMembershipCourses(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count कोर्स',
      one: '$count कोर्स',
    );
    return '$_temp0';
  }

  @override
  String get courseMembershipTitle => 'सदस्यों के लिए';

  @override
  String courseMembershipPlans(String plans) {
    return 'यह कोर्स हमारी वेबसाइट की मेंबरशिप के साथ मिलता है: $plans।';
  }

  @override
  String get courseMembershipAny =>
      'यह कोर्स हमारी वेबसाइट की मेंबरशिप के साथ मिलता है।';

  @override
  String get courseMembershipWebsite => 'वेबसाइट पर मेंबरशिप देखें';

  @override
  String get couponHave => 'कूपन है?';

  @override
  String get couponCode => 'कूपन कोड';

  @override
  String get couponApply => 'लागू करें';

  @override
  String get couponRemove => 'कूपन हटाएँ';

  @override
  String couponApplied(String code) {
    return '$code लागू हो गया';
  }

  @override
  String couponAtCheckout(String code) {
    return '$code चेकआउट पर लागू होगा।';
  }

  @override
  String couponNotApplied(String code) {
    return '$code लागू नहीं होता।';
  }

  @override
  String get cartDiscount => 'छूट';

  @override
  String get cartShipping => 'शिपिंग';

  @override
  String get cartTaxes => 'टैक्स';

  @override
  String get cartTotal => 'कुल';

  @override
  String get plusShippingAtCheckout => 'चेकआउट पर शिपिंग और टैक्स जुड़ेंगे।';

  @override
  String get notifyOrderUpdates => 'ऑर्डर अपडेट';

  @override
  String get requestReturn => 'यह ऑर्डर रिटर्न करें';

  @override
  String get returnReasonTitle => 'आप इसे क्यों रिटर्न कर रहे हैं?';

  @override
  String get returnReasonDamaged => 'यह टूटा-फूटा पहुँचा';

  @override
  String get returnReasonWrongItem => 'गलत आइटम';

  @override
  String get returnReasonNotAsDescribed => 'जैसा बताया था वैसा नहीं';

  @override
  String get returnReasonNoLongerNeeded => 'अब ज़रूरत नहीं';

  @override
  String get returnReasonOther => 'कोई और वजह';

  @override
  String get returnNote => 'शॉप के लिए नोट (वैकल्पिक)';

  @override
  String get returnNoteRequired => 'शॉप को वजह बताएँ';

  @override
  String get sendReturnRequest => 'अनुरोध भेजें';

  @override
  String get returnRequested =>
      'रिटर्न का अनुरोध भेज दिया गया। शॉप यहाँ जवाब देगी।';

  @override
  String get returnStatusRequested => 'रिटर्न का अनुरोध किया गया';

  @override
  String get returnStatusApproved => 'रिटर्न मंज़ूर';

  @override
  String get returnStatusDeclined => 'रिटर्न नामंज़ूर';

  @override
  String returnShopReply(String reply) {
    return 'शॉप: $reply';
  }

  @override
  String get myPoints => 'मेरे पॉइंट';

  @override
  String pointsBalance(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count पॉइंट',
      one: '$count पॉइंट',
    );
    return '$_temp0';
  }

  @override
  String pointsWorth(String value) {
    return 'आपके अगले ऑर्डर पर $value की छूट के बराबर';
  }

  @override
  String pointsRule(String spend, String value) {
    return 'प्रोडक्ट पर खर्च किए हर $spend के लिए 1 पॉइंट पाएँ। हर पॉइंट की कीमत $value है।';
  }

  @override
  String cartPointsFrom(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count पॉइंट होने पर इन्हें इस्तेमाल करें।',
      one: '$count पॉइंट होने पर इन्हें इस्तेमाल करें।',
    );
    return '$_temp0';
  }

  @override
  String cartUsePoints(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count पॉइंट इस्तेमाल करें',
      one: '$count पॉइंट इस्तेमाल करें',
    );
    return '$_temp0';
  }

  @override
  String cartPointsWorth(String value) {
    return 'इस ऑर्डर पर $value की छूट';
  }

  @override
  String get cartPointsDiscount => 'पॉइंट';

  @override
  String get pointsHistory => 'हिस्ट्री';

  @override
  String get pointsReasonEarned => 'कमाए';

  @override
  String get pointsReasonUsed => 'इस्तेमाल किए';

  @override
  String get pointsReasonGivenBack => 'लौटाए गए';

  @override
  String get pointsReasonTakenBack => 'वापस लिए गए';

  @override
  String get noPointsYet =>
      'अभी कोई पॉइंट नहीं। ऑर्डर पूरा होने पर आपको पॉइंट मिलते हैं।';

  @override
  String orderPointsUsed(int count, String amount) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count पॉइंट इस्तेमाल हुए: −$amount',
      one: '$count पॉइंट इस्तेमाल हुआ: −$amount',
    );
    return '$_temp0';
  }

  @override
  String orderPointsEarned(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count पॉइंट कमाए',
      one: '$count पॉइंट कमाया',
    );
    return '$_temp0';
  }

  @override
  String cartTaxIncluded(String amount, String tax) {
    return '$amount $tax शामिल';
  }

  @override
  String payOutsideDue(String total, String date, String number) {
    return 'नीचे दिखाए तरीके से $date तक $total का पेमेंट करें और पेमेंट के साथ ऑर्डर नंबर $number दें। पेमेंट पहुँचते ही शॉप आपका ऑर्डर कन्फ़र्म करेगी।';
  }

  @override
  String get pageFormSent => 'भेज दिया गया। धन्यवाद।';

  @override
  String get pageFormSignIn => 'भेजने के लिए साइन इन करें';

  @override
  String get pageFormRequired => 'यह फ़ील्ड ज़रूरी है';

  @override
  String get pageFormInvalidEmail => 'सही ईमेल डालें';

  @override
  String get pageFormInvalidPhone => 'सही फ़ोन नंबर डालें';

  @override
  String get pageFormInvalidNumber => 'कोई संख्या डालें';

  @override
  String get pageFormChooseOne => 'एक चुनें';

  @override
  String storePricePerMonth(String price) {
    return '$price / महीना';
  }

  @override
  String storePricePerYear(String price) {
    return '$price / साल';
  }

  @override
  String get storeSubscribe => 'सब्सक्राइब करें';

  @override
  String get storeMembershipSubscribe =>
      'यह कोर्स खोलने के लिए मेंबरशिप सब्सक्राइब करें।';

  @override
  String storeSubscriptionTerms(String store) {
    return 'खरीद की पुष्टि करने पर पेमेंट आपके $store अकाउंट से लिया जाता है। रद्द करने तक सब्सक्रिप्शन हर अवधि में उसी कीमत पर अपने-आप रिन्यू होता है। इसे अपने $store अकाउंट की सेटिंग में मैनेज या रद्द कर सकते हैं।';
  }

  @override
  String get storeManageSubscription => 'सब्सक्रिप्शन मैनेज करें';

  @override
  String get storeRestorePurchases => 'खरीदारी रीस्टोर करें';

  @override
  String get storePurchasesGroup => 'खरीदारी';

  @override
  String get storeRestored => 'आपकी खरीदारी रीस्टोर हो गई।';

  @override
  String get storeRestoredNone =>
      'इस अकाउंट के लिए रीस्टोर करने लायक कोई खरीदारी नहीं है।';

  @override
  String get storePending =>
      'पेमेंट का इंतज़ार है। पेमेंट पूरा होने पर आपको एक्सेस मिल जाएगा।';

  @override
  String get storeMembershipActive => 'आपकी मेंबरशिप चालू है।';

  @override
  String get storeRetryLater =>
      'आपकी खरीद हो गई। अभी हम इसकी पुष्टि नहीं कर सके, अपने-आप दोबारा कोशिश करेंगे।';

  @override
  String get storeInvalidReceipt =>
      'यह खरीद इस्तेमाल नहीं हो सकी। अगर आपसे पैसे कटे हैं, तो हमसे संपर्क करें।';

  @override
  String get storePurchaseInUse =>
      'यह खरीद इस ऐप के किसी दूसरे अकाउंट की है। इसे इस्तेमाल करने के लिए उस अकाउंट से साइन इन करें।';

  @override
  String get storePurchaseEnded =>
      'यह खरीद खत्म हो चुकी है या इसका रिफ़ंड हो गया है।';

  @override
  String get storePurchaseFailed => 'खरीद पूरी नहीं हुई। फिर कोशिश करें।';

  @override
  String get storeUnavailable => 'इस डिवाइस पर अभी खरीदारी उपलब्ध नहीं है।';

  @override
  String get headerSearch => 'खोजें';

  @override
  String get tabSend => 'भेजें';

  @override
  String get tabShipments => 'मेरे शिपमेंट';

  @override
  String get tabCourier => 'कूरियर';

  @override
  String get sendTitle => 'पार्सल भेजें';

  @override
  String get sendService => 'सर्विस';

  @override
  String get sendPickup => 'पिकअप';

  @override
  String get sendDropoff => 'ड्रॉप';

  @override
  String get placeAddress => 'पता';

  @override
  String get placeDetails => 'बिल्डिंग, मंज़िल, लैंडमार्क (वैकल्पिक)';

  @override
  String get placeUseMyLocation => 'मेरी लोकेशन';

  @override
  String get placePasteLink => 'मैप लिंक पेस्ट करें';

  @override
  String get placeOnMap => 'मैप पर';

  @override
  String get placeLocated => 'लोकेशन सेट है';

  @override
  String get placeNotLocated => 'अभी कोई लोकेशन नहीं (वैकल्पिक)';

  @override
  String get placeLocationNeeded =>
      'इस जगह को अपनी लोकेशन, मैप लिंक या मैप से सेट करें: कीमत दूरी के हिसाब से है।';

  @override
  String get placeRemoveLocation => 'हटाएँ';

  @override
  String get pasteLinkTitle => 'मैप लिंक पेस्ट करें';

  @override
  String get pasteLinkHint =>
      'Google Maps या Apple Maps का लिंक, या WhatsApp पर शेयर की गई लोकेशन';

  @override
  String get pasteLinkUse => 'यह जगह चुनें';

  @override
  String get pasteLinkFailed => 'इस लिंक में कोई जगह नहीं मिली।';

  @override
  String get locateOff => 'अपने फ़ोन की सेटिंग में लोकेशन चालू करें।';

  @override
  String get locateDenied =>
      'अपने फ़ोन की सेटिंग में ऐप को लोकेशन इस्तेमाल करने की अनुमति दें।';

  @override
  String get locateFailed =>
      'आपकी लोकेशन नहीं मिल सकी। फिर कोशिश करें या जगह मैप पर सेट करें।';

  @override
  String get mapPickTitle => 'मैप को जगह पर ले जाएँ';

  @override
  String get mapPickConfirm => 'यह जगह चुनें';

  @override
  String get sendZone => 'इलाका';

  @override
  String get sendRecipient => 'पाने वाले';

  @override
  String get recipientName => 'नाम';

  @override
  String get recipientPhone => 'मोबाइल नंबर';

  @override
  String get sendParcelSection => 'पार्सल';

  @override
  String get parcelSmall => 'छोटा';

  @override
  String get parcelMedium => 'मीडियम';

  @override
  String get parcelLarge => 'बड़ा';

  @override
  String get parcelDescription => 'अंदर क्या है (वैकल्पिक)';

  @override
  String get sendNotes => 'राइडर के लिए नोट (वैकल्पिक)';

  @override
  String get sendPayment => 'पेमेंट';

  @override
  String get payCash => 'राइडर को कैश';

  @override
  String get payCard => 'कार्ड';

  @override
  String get sendPrice => 'कीमत';

  @override
  String get sendPriceCalculating => 'हिसाब लग रहा है…';

  @override
  String get sendPriceMissing => 'कीमत देखने के लिए दोनों पते डालें।';

  @override
  String distanceKm(String km) {
    return '$km किमी';
  }

  @override
  String get sendButton => 'पार्सल भेजें';

  @override
  String get sendSignIn => 'भेजने के लिए साइन इन करें';

  @override
  String get sendFillPlace => 'पिकअप और ड्रॉप के पते डालें।';

  @override
  String get sendFillRecipient => 'पाने वाले का नाम और मोबाइल नंबर डालें।';

  @override
  String get sendSent => 'भेज दिया गया। राइडर के निकलने पर हम आपको बताएँगे।';

  @override
  String get sendPaid => 'पेमेंट हो गया। आपका पार्सल राइडर के इंतज़ार में है।';

  @override
  String get loadingShipments => 'शिपमेंट लोड हो रहे हैं';

  @override
  String get noShipmentsTitle => 'अभी कोई शिपमेंट नहीं';

  @override
  String get noShipmentsMessage =>
      'आपके भेजे पार्सल यहाँ हर चरण के साथ दिखेंगे।';

  @override
  String get shipmentsSignInTitle => 'आपके शिपमेंट';

  @override
  String get shipmentsSignInMessage =>
      'पार्सल भेजने और ट्रैक करने के लिए साइन इन करें।';

  @override
  String shipmentHeading(String reference) {
    return 'शिपमेंट $reference';
  }

  @override
  String get shipmentAwaitingPayment => 'पेमेंट का इंतज़ार';

  @override
  String get shipmentPending => 'राइडर का इंतज़ार';

  @override
  String get shipmentAssigned => 'राइडर पिकअप के लिए आ रहा है';

  @override
  String get shipmentPickedUp => 'उठा लिया गया';

  @override
  String get shipmentOnTheWay => 'रास्ते में';

  @override
  String get shipmentDelivered => 'डिलीवर हो गया';

  @override
  String get shipmentFailed => 'डिलीवर नहीं हो सका';

  @override
  String get shipmentCancelled => 'रद्द';

  @override
  String get shipmentCourier => 'कूरियर';

  @override
  String get callCourier => 'कॉल करें';

  @override
  String get shipmentWaitingCourier =>
      'आपके पार्सल के लिए राइडर ढूँढा जा रहा है।';

  @override
  String trackingCourierAt(String time) {
    return 'राइडर की जगह · $time';
  }

  @override
  String get trackingOpenMap => 'मैप में खोलें';

  @override
  String get trackingNoPosition =>
      'राइडर के लोकेशन शेयर करने पर आप देख सकेंगे कि वह कहाँ है।';

  @override
  String get paymentPaid => 'पेड';

  @override
  String get paymentUnpaid => 'अभी पेमेंट नहीं हुआ';

  @override
  String get payNow => 'अभी पेमेंट करें';

  @override
  String get cancelShipment => 'शिपमेंट रद्द करें';

  @override
  String get cancelShipmentConfirm => 'यह शिपमेंट रद्द करें?';

  @override
  String get cancelShipmentYes => 'हाँ, रद्द करें';

  @override
  String get keepIt => 'नहीं, रहने दें';

  @override
  String get shipmentCancelledToast => 'रद्द हो गया।';

  @override
  String get shipmentStages => 'चरण';

  @override
  String get directionsButton => 'रास्ता देखें';

  @override
  String get courierTitle => 'कूरियर';

  @override
  String get courierOnDuty => 'ड्यूटी पर';

  @override
  String get courierOffDutyHint =>
      'ड्यूटी से बाहर: आपको नए काम नहीं दिए जाएँगे।';

  @override
  String courierDeliveredToday(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'आज $count डिलीवर हुए',
      one: 'आज $count डिलीवर हुआ',
      zero: 'आज अभी कोई डिलीवरी नहीं',
    );
    return '$_temp0';
  }

  @override
  String get courierMyJobs => 'मेरे काम';

  @override
  String get courierWaiting => 'इंतज़ार में';

  @override
  String get courierDone => 'हो गया';

  @override
  String get loadingJobs => 'काम लोड हो रहे हैं';

  @override
  String get noJobsTitle => 'यहाँ कोई काम नहीं';

  @override
  String get noJobsMessage => 'नए काम यहाँ दिखेंगे और आपको नोटिफ़िकेशन मिलेगा।';

  @override
  String get noWaitingTitle => 'कोई काम इंतज़ार में नहीं है';

  @override
  String get noWaitingOffDuty =>
      'इंतज़ार वाले काम देखने के लिए ड्यूटी पर जाएँ।';

  @override
  String get notCourierTitle => 'हमारे राइडर्स के लिए';

  @override
  String get notCourierMessage =>
      'यह स्क्रीन कंपनी के राइडर्स के लिए है। कंपनी से अपना नंबर जुड़वाएँ।';

  @override
  String get customerView => 'ग्राहक व्यू';

  @override
  String get sharingLocation =>
      'जब तक पार्सल रास्ते में है और यह स्क्रीन खुली है, उसका ग्राहक देखता है कि आप कहाँ हैं।';

  @override
  String jobTitle(String reference) {
    return 'काम $reference';
  }

  @override
  String jobCollect(String amount) {
    return '$amount वसूलें';
  }

  @override
  String jobCollectBanner(String amount) {
    return 'ड्रॉप पर $amount कैश लें।';
  }

  @override
  String get jobPaidByCard => 'कार्ड से पेमेंट हो चुका: कुछ वसूलना नहीं।';

  @override
  String get jobPhonesAfterTaking => 'काम लेने के बाद नंबर दिखेंगे।';

  @override
  String callSender(String name) {
    return '$name को कॉल करें';
  }

  @override
  String callRecipient(String name) {
    return '$name को कॉल करें';
  }

  @override
  String get jobTake => 'यह काम लें';

  @override
  String get jobTaken => 'यह काम आपका हुआ। पिकअप पर जाएँ।';

  @override
  String get jobUpdated => 'सेव हो गया। ग्राहक को बता दिया गया।';

  @override
  String get deliveredDone => 'डिलीवर हो गया। शाबाश।';

  @override
  String get stepPickedUp => 'मैंने उठा लिया';

  @override
  String get stepOnTheWay => 'मैं रास्ते में हूँ';

  @override
  String get stepDelivered => 'डिलीवर हो गया';

  @override
  String get stepFailed => 'डिलीवर नहीं हो सका';

  @override
  String get stepReleased => 'काम वापस करें';

  @override
  String get releaseConfirm => 'यह काम वापस करें? कोई दूसरा राइडर इसे ले लेगा।';

  @override
  String get failReasonTitle => 'यह डिलीवर क्यों नहीं हो सका?';

  @override
  String get failReasonHint => 'जैसे: किसी ने जवाब नहीं दिया';

  @override
  String get failReasonSend => 'भेजें';

  @override
  String get courierMode => 'राइडर मोड';

  @override
  String get tabRestaurants => 'रेस्टोरेंट';

  @override
  String get tabFoodOrders => 'मेरे ऑर्डर';

  @override
  String get tabRestaurantDesk => 'रेस्टोरेंट';

  @override
  String get restaurantMode => 'रेस्टोरेंट मोड';

  @override
  String get restaurantsSearchHint => 'रेस्टोरेंट और डिश खोजें';

  @override
  String get cuisineAll => 'सभी';

  @override
  String get loadingRestaurants => 'रेस्टोरेंट लोड हो रहे हैं';

  @override
  String get noRestaurantsTitle => 'अभी यहाँ कोई रेस्टोरेंट नहीं';

  @override
  String get noRestaurantsMessage =>
      'कुछ और खोजें या कोई दूसरा खाना चुनें, या बाद में आएँ।';

  @override
  String get restaurantClosed => 'बंद';

  @override
  String restaurantOpensAt(String time) {
    return '$time बजे खुलेगा';
  }

  @override
  String get restaurantBusy => 'अभी व्यस्त';

  @override
  String get restaurantNoDelivery => 'आपके यहाँ डिलीवरी नहीं';

  @override
  String restaurantMinutes(int minutes) {
    return '$minutes मिनट';
  }

  @override
  String restaurantMinOrder(String amount) {
    return 'कम से कम $amount';
  }

  @override
  String restaurantFee(String amount) {
    return 'डिलीवरी $amount';
  }

  @override
  String get dishSoldOut => 'खत्म हो गया';

  @override
  String get dishPopular => 'लोकप्रिय';

  @override
  String get dishNote => 'किचन के लिए नोट (वैकल्पिक)';

  @override
  String get foodAdded => 'आपके कार्ट में डाल दिया गया।';

  @override
  String get cartReplaceTitle => 'नया कार्ट शुरू करें?';

  @override
  String cartReplaceMessage(String restaurant) {
    return 'आपके कार्ट में $restaurant की डिश हैं। इसे डालने पर कार्ट खाली हो जाएगा।';
  }

  @override
  String get cartReplaceYes => 'नया कार्ट शुरू करें';

  @override
  String foodViewCart(int count) {
    return 'कार्ट देखें ($count)';
  }

  @override
  String get foodCartTitle => 'आपका ऑर्डर';

  @override
  String get foodCartEmptyTitle => 'आपका कार्ट खाली है';

  @override
  String get foodCartEmptyMessage => 'कोई रेस्टोरेंट चुनें और डिश जोड़ें।';

  @override
  String get foodDeliverTo => 'डिलीवरी का पता';

  @override
  String get foodSubtotal => 'सबटोटल';

  @override
  String get foodDeliveryFee => 'डिलीवरी';

  @override
  String get foodTotal => 'कुल';

  @override
  String get foodTotalMissing => 'कुल राशि देखने के लिए पता डालें।';

  @override
  String get foodYourPhone => 'आपका मोबाइल नंबर, राइडर के लिए';

  @override
  String get foodPlaceOrder => 'ऑर्डर करें';

  @override
  String get foodSignInToOrder => 'ऑर्डर करने के लिए साइन इन करें';

  @override
  String get foodFillAddress => 'डिलीवरी का पता डालें।';

  @override
  String get foodFillPhone =>
      'अपना मोबाइल नंबर डालें ताकि राइडर आपको कॉल कर सके।';

  @override
  String get foodOrderSent => 'आपका ऑर्डर रेस्टोरेंट को भेज दिया गया।';

  @override
  String get foodOrderPaid =>
      'पेमेंट हो गया। आपका ऑर्डर रेस्टोरेंट को भेज दिया गया।';

  @override
  String foodEta(int minutes) {
    return 'लगभग $minutes मिनट';
  }

  @override
  String get foodAwaitingPayment => 'पेमेंट का इंतज़ार';

  @override
  String get foodPlaced => 'रेस्टोरेंट को भेजा गया';

  @override
  String get foodAccepted => 'बन रहा है';

  @override
  String get foodReady => 'राइडर के लिए तैयार';

  @override
  String get foodPickedUp => 'उठा लिया गया';

  @override
  String get foodOnTheWay => 'रास्ते में';

  @override
  String get foodDelivered => 'डिलीवर हो गया';

  @override
  String get foodRejected => 'स्वीकार नहीं हुआ';

  @override
  String get foodCancelled => 'रद्द हुआ';

  @override
  String get foodFailed => 'डिलीवर नहीं हो सका';

  @override
  String foodOrderHeading(String reference) {
    return 'ऑर्डर $reference';
  }

  @override
  String foodReadyAt(String time) {
    return 'लगभग $time बजे तैयार';
  }

  @override
  String get rejectClosing => 'रेस्टोरेंट बंद हो रहा है';

  @override
  String get rejectTooBusy => 'अभी बहुत भीड़ है';

  @override
  String get rejectItemUnavailable => 'कोई चीज़ उपलब्ध नहीं है';

  @override
  String get rejectOther => 'कोई और वजह';

  @override
  String get foodCancel => 'ऑर्डर रद्द करें';

  @override
  String get foodCancelConfirm => 'यह ऑर्डर रद्द करें?';

  @override
  String get foodCancelledToast => 'ऑर्डर रद्द हो गया।';

  @override
  String get foodCallRestaurant => 'रेस्टोरेंट को कॉल करें';

  @override
  String get foodRestaurant => 'रेस्टोरेंट';

  @override
  String get foodDishes => 'डिश';

  @override
  String get foodWaitingRestaurant =>
      'रेस्टोरेंट के स्वीकार करने का इंतज़ार है।';

  @override
  String get foodRateTitle => 'अपने ऑर्डर को रेटिंग दें';

  @override
  String get rateRestaurant => 'रेस्टोरेंट';

  @override
  String get rateCourier => 'राइडर';

  @override
  String get rateComment => 'कुछ और कहना चाहेंगे? (वैकल्पिक)';

  @override
  String get rateSend => 'रेटिंग भेजें';

  @override
  String get rateThanks => 'रेटिंग देने के लिए धन्यवाद।';

  @override
  String get ratePickStars => 'रेस्टोरेंट के लिए स्टार चुनें।';

  @override
  String foodRated(int stars) {
    return 'आपने इसे 5 में से $stars रेटिंग दी।';
  }

  @override
  String rateStar(int stars) {
    return '$stars स्टार';
  }

  @override
  String get loadingFoodOrders => 'आपके ऑर्डर लोड हो रहे हैं';

  @override
  String get noFoodOrdersTitle => 'अभी कोई ऑर्डर नहीं';

  @override
  String get noFoodOrdersMessage => 'आपके खाने के ऑर्डर यहाँ दिखेंगे।';

  @override
  String get foodOrderFood => 'खाना ऑर्डर करें';

  @override
  String get foodOrdersSignInTitle => 'अपने ऑर्डर देखने के लिए साइन इन करें';

  @override
  String get foodOrdersSignInMessage =>
      'आपके ऑर्डर और वे कहाँ हैं, यहाँ दिखेगा।';

  @override
  String get deskNew => 'नए';

  @override
  String get deskPreparing => 'तैयार हो रहा है';

  @override
  String get deskDone => 'पूरे';

  @override
  String get deskAccepting => 'ऑर्डर ले रहे हैं';

  @override
  String deskPausedUntil(String time) {
    return '$time तक रुका';
  }

  @override
  String get deskClosedHours => 'खुलने के समय के अनुसार बंद';

  @override
  String deskToday(int count, String sales) {
    return 'आज: $count ऑर्डर · $sales';
  }

  @override
  String get deskPause => 'नए ऑर्डर रोकें';

  @override
  String get deskPauseFor => 'नए ऑर्डर कितनी देर के लिए रोकें';

  @override
  String get deskOpenAgain => 'ऑर्डर लेना फिर शुरू करें';

  @override
  String get notRestaurantTitle => 'हमारे रेस्टोरेंट के लिए';

  @override
  String get notRestaurantMessage =>
      'यह स्क्रीन उन रेस्टोरेंट के स्टाफ़ के लिए है जिनकी हम डिलीवरी करते हैं।';

  @override
  String get loadingRestaurantOrders => 'ऑर्डर लोड हो रहे हैं';

  @override
  String get noRestaurantOrdersTitle => 'यहाँ कोई ऑर्डर नहीं';

  @override
  String get noRestaurantOrdersMessage => 'नए ऑर्डर आते ही यहाँ दिखेंगे।';

  @override
  String get deskAccept => 'स्वीकार करें';

  @override
  String get deskAcceptTitle => 'कितने मिनट में तैयार होगा?';

  @override
  String get deskAccepted => 'स्वीकार कर लिया। ग्राहक को बता दिया गया।';

  @override
  String get deskReject => 'नहीं ले सकते';

  @override
  String get deskRejectTitle => 'आप इसे क्यों नहीं ले सकते?';

  @override
  String get deskRejectNote => 'ग्राहक के लिए नोट (वैकल्पिक)';

  @override
  String get deskRejected => 'मना कर दिया गया। ग्राहक को बता दिया गया।';

  @override
  String get deskMarkReady => 'राइडर के लिए तैयार';

  @override
  String get deskMarkedReady => 'तैयार मार्क कर दिया।';

  @override
  String get deskCustomer => 'ग्राहक';

  @override
  String get tabRide => 'राइड';

  @override
  String get tabMyRides => 'मेरी राइड';

  @override
  String get tabDriver => 'ड्राइवर';

  @override
  String get rideWhereTo => 'कहाँ जाना है?';

  @override
  String get ridePickup => 'पिकअप';

  @override
  String get rideDropoff => 'ड्रॉप';

  @override
  String get rideMyLocation => 'मेरी लोकेशन';

  @override
  String get rideWhen => 'कब';

  @override
  String get rideNow => 'अभी';

  @override
  String get rideLater => 'बाद में';

  @override
  String rideScheduledFor(String time) {
    return '$time बजे पिकअप';
  }

  @override
  String get rideChooseCar => 'गाड़ी चुनें';

  @override
  String get rideSignInForFares => 'किराया देखने के लिए साइन इन करें।';

  @override
  String get rideFillPlaces =>
      'पिकअप और ड्रॉप को अपनी लोकेशन, मैप लिंक या मैप से सेट करें।';

  @override
  String rideTrip(String km, int minutes) {
    return '$km किमी · लगभग $minutes मिनट';
  }

  @override
  String get rideMeteredNote => 'आखिरी किराया मीटर तय करता है';

  @override
  String rideSeats(int seats) {
    String _temp0 = intl.Intl.pluralLogic(
      seats,
      locale: localeName,
      other: '$seats सीटें',
      one: '$seats सीट',
    );
    return '$_temp0';
  }

  @override
  String ridePickupIn(int minutes) {
    return '$minutes मिनट दूर';
  }

  @override
  String get rideNoneNearby => 'अभी आस-पास कोई गाड़ी नहीं';

  @override
  String rideDiscount(String amount) {
    return 'प्रोमो कोड: $amount की छूट';
  }

  @override
  String ridePreviousFee(String amount) {
    return 'आपकी पिछली रद्द राइड के $amount शामिल हैं';
  }

  @override
  String get ridePromoCode => 'प्रोमो कोड (वैकल्पिक)';

  @override
  String get rideNotes => 'ड्राइवर के लिए नोट';

  @override
  String get rideCardAfter => 'राइड खत्म होने पर आप कार्ड से पेमेंट करते हैं।';

  @override
  String get rideRequest => 'राइड मँगाएँ';

  @override
  String get rideBook => 'राइड बुक करें';

  @override
  String get rideScheduled => 'बुक हो गई';

  @override
  String get rideSearching => 'ड्राइवर ढूँढा जा रहा है';

  @override
  String get rideAccepted => 'ड्राइवर रास्ते में है';

  @override
  String get rideArrived => 'ड्राइवर पहुँच गया है';

  @override
  String get rideInProgress => 'रास्ते में';

  @override
  String get rideCompleted => 'पूरा हुआ';

  @override
  String get rideCancelled => 'रद्द हुआ';

  @override
  String get rideNoDriver => 'कोई ड्राइवर नहीं मिला';

  @override
  String get rideSearchingHint => 'हम सबसे पास के ड्राइवरों से पूछ रहे हैं।';

  @override
  String get rideArrivedHint => 'आपका ड्राइवर पिकअप पर इंतज़ार कर रहा है।';

  @override
  String get rideNoDriverHint =>
      'किसी ड्राइवर ने राइड नहीं ली। कुछ मिनट बाद फिर कोशिश करें।';

  @override
  String get rideTryAgain => 'फिर कोशिश करें';

  @override
  String rideHeading(String reference) {
    return 'राइड $reference';
  }

  @override
  String get ridePin => 'आपका कोड';

  @override
  String get ridePinHint => 'गाड़ी में बैठते समय ड्राइवर को यह कोड बताएँ।';

  @override
  String get rideCall => 'कॉल करें';

  @override
  String rideDriverSeen(String time) {
    return '$time बजे ड्राइवर की जगह';
  }

  @override
  String get rideShare => 'राइड शेयर करें';

  @override
  String rideShareText(String url) {
    return 'मेरी राइड ट्रैक करें: $url';
  }

  @override
  String get rideSos => 'आपातकाल';

  @override
  String get rideSosTitle => 'इमरजेंसी कॉल';

  @override
  String rideSosMessage(String number) {
    return '$number पर कॉल करें? इसका इस्तेमाल सिर्फ़ आपात स्थिति में करें।';
  }

  @override
  String get rideSosCall => 'कॉल करें';

  @override
  String get rideCancel => 'राइड रद्द करें';

  @override
  String get rideCancelConfirm => 'आप क्यों रद्द कर रहे हैं?';

  @override
  String rideCancelFeeNote(String fee, int minutes) {
    return 'ड्राइवर के स्वीकार करने के $minutes मिनट बाद रद्द करने पर $fee लगता है, जो आपकी अगली राइड में जुड़ेगा।';
  }

  @override
  String get rideReasonChangedPlans => 'मेरा प्लान बदल गया';

  @override
  String get rideReasonDriverLate => 'ड्राइवर बहुत देर कर रहा है';

  @override
  String get rideReasonDriverAsked => 'ड्राइवर ने मुझसे रद्द करने को कहा';

  @override
  String get rideReasonWrongPlace => 'पिकअप की जगह गलत';

  @override
  String get rideReasonOther => 'कुछ और';

  @override
  String get rideCancelledToast => 'राइड रद्द हो गई।';

  @override
  String rideCancelledFee(String fee) {
    return 'राइड रद्द हो गई। $fee आपकी अगली राइड में जुड़ेगा।';
  }

  @override
  String get rideCancelledByYou => 'आपने रद्द की';

  @override
  String get rideCancelledByCompany => 'कंपनी ने रद्द की';

  @override
  String rideFeeCharged(String fee) {
    return 'शुल्क: $fee';
  }

  @override
  String get rideFare => 'किराया';

  @override
  String get rideFareEstimate => 'अनुमानित किराया';

  @override
  String get ridePaid => 'पेमेंट हो गया। धन्यवाद।';

  @override
  String get rideRateTitle => 'आपका ड्राइवर कैसा था?';

  @override
  String rideRated(int stars) {
    return 'आपने अपने ड्राइवर को 5 में से $stars रेटिंग दी।';
  }

  @override
  String get myRidesSignInTitle => 'अपनी राइड देखने के लिए साइन इन करें';

  @override
  String get myRidesSignInMessage => 'आपकी राइड और उनकी रसीदें यहाँ दिखेंगी।';

  @override
  String get loadingRides => 'राइड लोड हो रही हैं';

  @override
  String get noRidesTitle => 'अभी कोई राइड नहीं';

  @override
  String get noRidesMessage => 'आप कहाँ जाना चाहेंगे?';

  @override
  String get driverTitle => 'ड्राइवर';

  @override
  String get riderView => 'सवारी व्यू';

  @override
  String get driverMode => 'ड्राइवर मोड';

  @override
  String get notDriverTitle => 'हमारे ड्राइवरों के लिए';

  @override
  String get notDriverMessage =>
      'यह स्क्रीन कंपनी के ड्राइवरों के लिए है। कंपनी से अपना नंबर जुड़वाएँ।';

  @override
  String get driverOnline => 'ऑनलाइन';

  @override
  String get driverOfflineHint => 'राइड पाने के लिए ऑनलाइन जाएँ।';

  @override
  String driverToday(int rides, String earned) {
    String _temp0 = intl.Intl.pluralLogic(
      rides,
      locale: localeName,
      other: 'आज $rides राइड · $earned',
      one: 'आज $rides राइड · $earned',
      zero: 'आज अभी कोई राइड नहीं',
    );
    return '$_temp0';
  }

  @override
  String get driverWaiting =>
      'राइड का इंतज़ार है। यह स्क्रीन खुली रखें: ऑनलाइन रहने तक आपकी लोकेशन शेयर होती है।';

  @override
  String get driverSharing =>
      'जब तक आप ऑनलाइन हैं और यह स्क्रीन खुली है, आपकी लोकेशन कंपनी और आपकी सवारी के साथ शेयर होती है।';

  @override
  String get driverOffer => 'नई राइड';

  @override
  String driverSecondsLeft(int seconds) {
    return '$seconds से.';
  }

  @override
  String driverPickupKm(String km) {
    return 'पिकअप तक $km किमी';
  }

  @override
  String get driverAccept => 'स्वीकार करें';

  @override
  String get driverDecline => 'अस्वीकार करें';

  @override
  String get driverOpenRide => 'मेरी मौजूदा राइड खोलें';

  @override
  String get driverCurrent => 'मौजूदा';

  @override
  String get driverDone => 'पूरे';

  @override
  String get driverEarnings => 'कमाई';

  @override
  String get driverNoRides => 'यहाँ कोई राइड नहीं';

  @override
  String get driverNoRidesMessage => 'आपकी ली गई राइड यहाँ दिखेंगी।';

  @override
  String get earningsToday => 'आज';

  @override
  String get earningsWeek => 'इस हफ़्ते';

  @override
  String get earningsMonth => 'इस महीने';

  @override
  String get earningsRides => 'राइड';

  @override
  String get earningsFares => 'किराया';

  @override
  String get earningsCash => 'लिया गया कैश';

  @override
  String get earningsCompany => 'कंपनी का हिस्सा';

  @override
  String get earningsEarned => 'आपकी कमाई';

  @override
  String earningsRidesCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count राइड',
      one: '$count राइड',
    );
    return '$_temp0';
  }

  @override
  String get driverArrived => 'पहुँच गए';

  @override
  String get driverStart => 'राइड शुरू करें';

  @override
  String get driverEnd => 'राइड खत्म करें';

  @override
  String driverWaitingSince(String time) {
    return '$time से इंतज़ार';
  }

  @override
  String driverCollect(String amount) {
    return '$amount कैश लें।';
  }

  @override
  String get driverCardRide => 'सवारी ऐप में कार्ड से पेमेंट करती है।';

  @override
  String get driverRider => 'सवारी';

  @override
  String get driverPinTitle => 'सवारी का कोड';

  @override
  String get driverPinHint =>
      'सवारी से उनके ऐप में दिखा 4 अंकों का कोड माँगें।';

  @override
  String get driverCancelTitle => 'यह राइड रद्द करें?';

  @override
  String driverNoShowAfter(int minutes) {
    return 'अगर सवारी नहीं आती, तो पहुँचने के $minutes मिनट बाद आप रद्द कर सकते हैं। वरना राइड किसी और ड्राइवर को मिल जाएगी।';
  }

  @override
  String get driverCancelNoShowHint =>
      'सवारी नहीं आई: कंपनी का रद्द करने का शुल्क उनसे लिया जाएगा।';

  @override
  String get driverCantMakeIt => 'आना संभव नहीं';

  @override
  String get driverNoShow => 'सवारी नहीं आई';

  @override
  String get ridePayCash => 'ड्राइवर को कैश';

  @override
  String get teachersTitle => 'टीचर';

  @override
  String get teachersSearch => 'टीचर या विषय खोजें';

  @override
  String get teachersEmpty => 'अभी यहाँ कोई टीचर नहीं';

  @override
  String get teachersAllSubjects => 'सभी';

  @override
  String get teacherFeatured => 'खास';

  @override
  String teacherCourseCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count कोर्स',
      one: '$count कोर्स',
      zero: 'अभी कोई कोर्स नहीं',
    );
    return '$_temp0';
  }

  @override
  String teacherStudentCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count छात्र',
      one: '$count छात्र',
    );
    return '$_temp0';
  }

  @override
  String teacherFollowerCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count फ़ॉलोअर',
      one: '$count फ़ॉलोअर',
    );
    return '$_temp0';
  }

  @override
  String get teacherFollow => 'फ़ॉलो करें';

  @override
  String get teacherFollowing => 'फ़ॉलो कर रहे हैं';

  @override
  String teacherFollowed(String name) {
    return '$name के नया कोर्स पब्लिश करने पर आपको बताया जाएगा।';
  }

  @override
  String teacherCoursesTitle(String name) {
    return '$name के कोर्स';
  }

  @override
  String teacherRate(String name) {
    return '$name को रेटिंग दें';
  }

  @override
  String get teacherRateHint => 'रेटिंग देने के लिए उनके किसी कोर्स से जुड़ें।';

  @override
  String teacherRated(String name) {
    return '$name को रेटिंग देने के लिए धन्यवाद!';
  }

  @override
  String get teacherYourRating => 'आपकी रेटिंग';

  @override
  String get teachersSeeAll => 'सभी टीचर देखें';

  @override
  String get teachHere => 'यहाँ पढ़ाएँ';

  @override
  String get teachIntro =>
      'अकादमी को बताएँ कि आप कौन हैं और क्या पढ़ाएँगे। उनका जवाब यहाँ दिखेगा।';

  @override
  String get teachName => 'आपका नाम';

  @override
  String get teachBio => 'आपके बारे में';

  @override
  String get teachBioHint => 'आपका अनुभव, और आप क्या पढ़ाएँगे';

  @override
  String get teachSubjects => 'विषय';

  @override
  String get teachSubjectsHint => 'कॉमा से अलग करें, जैसे अरबी, व्याकरण';

  @override
  String get teachSend => 'आवेदन भेजें';

  @override
  String get teachPending => 'आपका आवेदन भेज दिया गया। अकादमी यहाँ जवाब देगी।';

  @override
  String get teachApproved => 'आप अकादमी के टीचर हैं। टीचर टैब खोलें।';

  @override
  String get teachDeclined => 'अकादमी ने आपका आवेदन अस्वीकार कर दिया।';

  @override
  String teachNote(String note) {
    return 'अकादमी का नोट: $note';
  }

  @override
  String get teachApplyAgain => 'दोबारा आवेदन करें';

  @override
  String get tabTeacher => 'टीचर';

  @override
  String teacherShare(String percent) {
    return 'आपका हिस्सा: $percent%';
  }

  @override
  String get teacherTabCourses => 'कोर्स';

  @override
  String get teacherTabQuestions => 'सवाल';

  @override
  String get teacherTabEarnings => 'कमाई';

  @override
  String get teacherNewCourse => 'नया कोर्स';

  @override
  String get teacherNoCourses =>
      'अपना पहला कोर्स शुरू करें, लेसन जोड़ें और जाँच के लिए अकादमी को भेजें।';

  @override
  String get stageDraft => 'ड्राफ़्ट';

  @override
  String get stageInReview => 'अकादमी के पास';

  @override
  String get stageReturned => 'बदलाव ज़रूरी';

  @override
  String get stagePublished => 'पब्लिश हो चुका';

  @override
  String get stageHidden => 'छिपा हुआ';

  @override
  String get courseFieldTitle => 'शीर्षक';

  @override
  String get courseFieldDescription => 'विवरण';

  @override
  String courseFieldPrice(String currency) {
    return 'कीमत ($currency)';
  }

  @override
  String get courseFieldPriceHint => 'मुफ़्त कोर्स के लिए 0';

  @override
  String get courseFieldLevel => 'लेवल';

  @override
  String get levelBeginner => 'शुरुआती';

  @override
  String get levelIntermediate => 'मध्यम';

  @override
  String get levelAdvanced => 'उन्नत';

  @override
  String get courseFieldCategory => 'कैटेगरी';

  @override
  String get courseNoCategory => 'कोई नहीं';

  @override
  String get courseCreate => 'कोर्स बनाएँ';

  @override
  String get courseSave => 'बदलाव सेव करें';

  @override
  String get courseEditDetails => 'जानकारी बदलें';

  @override
  String get courseAddSection => 'सेक्शन जोड़ें';

  @override
  String get courseSectionTitle => 'सेक्शन का शीर्षक';

  @override
  String get courseAddLesson => 'लेसन जोड़ें';

  @override
  String get lessonFieldTitle => 'लेसन का शीर्षक';

  @override
  String get lessonFieldText => 'टेक्स्ट (वैकल्पिक)';

  @override
  String get lessonFieldVideo => 'वीडियो का पता (YouTube, Vimeo या कोई लिंक)';

  @override
  String get lessonPickFile => 'वीडियो या PDF अपलोड करें';

  @override
  String lessonUploading(int percent) {
    return 'अपलोड हो रहा है… $percent%';
  }

  @override
  String get lessonFieldMinutes => 'लंबाई मिनट में (वैकल्पिक)';

  @override
  String get lessonFieldPreview => 'मुफ़्त प्रीव्यू: जुड़ने से पहले खुलता है';

  @override
  String get lessonNeedsContent => 'कोई वीडियो, PDF या कुछ टेक्स्ट जोड़ें।';

  @override
  String get lessonFileTooBig => 'यह फ़ाइल बहुत बड़ी है।';

  @override
  String get lessonFileType => 'MP4, MOV या WebM वीडियो, या कोई PDF चुनें।';

  @override
  String get lessonKindVideo => 'वीडियो';

  @override
  String get lessonKindPdf => 'PDF';

  @override
  String get lessonKindText => 'टेक्स्ट';

  @override
  String get lessonRemove => 'लेसन हटाएँ';

  @override
  String get courseSendForReview => 'जाँच के लिए भेजें';

  @override
  String get courseSentForReview =>
      'भेज दिया गया। अकादमी इसे पब्लिश करेगी या बताएगी कि क्या बदलना है।';

  @override
  String get courseInReviewNote => 'अकादमी इस कोर्स की जाँच कर रही है।';

  @override
  String get coursePublishedNote =>
      'छात्र यह कोर्स देखते हैं। नए लेसन तुरंत लाइव हो जाते हैं।';

  @override
  String get teacherNoQuestions => 'अभी छात्रों का कोई सवाल नहीं।';

  @override
  String get questionWaiting => 'आपके इंतज़ार में';

  @override
  String get questionAnswered => 'जवाब दिए गए';

  @override
  String get periodLastMonth => 'पिछला महीना';

  @override
  String get periodYear => 'इस साल';

  @override
  String teacherSold(int count, String amount) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count बिके · $amount',
      one: '$count बिका · $amount',
      zero: 'कुछ नहीं बिका',
    );
    return '$_temp0';
  }

  @override
  String teacherRefunds(String amount) {
    return 'रिफ़ंड: $amount';
  }

  @override
  String get teacherEarned => 'आपका हिस्सा';

  @override
  String get teacherPaidBy =>
      'अकादमी के पेमेंट पेज पर हुई बिक्री, रिफ़ंड घटाकर। पेमेंट आपको अकादमी करती है।';

  @override
  String get teacherEditProfile => 'अपनी प्रोफ़ाइल बदलें';

  @override
  String get teacherProfileSaved => 'सेव हो गया।';

  @override
  String get tabSchool => 'स्कूल';

  @override
  String get tabClassroom => 'क्लासरूम';

  @override
  String get schoolSignInTitle => 'अपना स्कूल देखने के लिए साइन इन करें';

  @override
  String get schoolSignInMessage =>
      'वही मोबाइल नंबर इस्तेमाल करें जो आपने स्कूल को दिया था। अभिभावकों को अपने हर बच्चे की जानकारी दिखती है।';

  @override
  String get schoolNotMemberTitle => 'यह नंबर स्कूल की सूची में नहीं है';

  @override
  String get schoolNotMemberMessage =>
      'स्कूल से वह नंबर जुड़वाएँ जिससे आपने साइन इन किया, फिर यह टैब दोबारा खोलें।';

  @override
  String get schoolNoStudents => 'अभी कोई छात्र नहीं';

  @override
  String get schoolNoStudentsMessage =>
      'स्कूल से अपने बच्चों को अपने नंबर से जुड़वाएँ।';

  @override
  String get schoolForWorkersTitle => 'यह टैब छात्रों और अभिभावकों के लिए है';

  @override
  String get schoolForStaffMessage =>
      'काम से जुड़ी चीज़ें स्टाफ़ टैब में हैं: चेक-इन और चेक-आउट, आपकी छुट्टी, स्टाफ़ की खबरें, कैलेंडर और लाइब्रेरी।';

  @override
  String get schoolForTeachersMessage =>
      'काम से जुड़ी चीज़ें क्लासरूम टैब में हैं: आपकी क्लास, चेक-इन और चेक-आउट, कैलेंडर और परीक्षाएँ।';

  @override
  String get schoolOpenStaff => 'स्टाफ़ खोलें';

  @override
  String get schoolOpenClassroom => 'क्लासरूम खोलें';

  @override
  String get schoolToday => 'आज';

  @override
  String schoolTodayDay(String day) {
    return 'आज, $day';
  }

  @override
  String get schoolNoLessonsToday => 'आज कोई लेसन नहीं।';

  @override
  String get schoolEverything => 'आपका स्कूल';

  @override
  String get schoolHomework => 'होमवर्क';

  @override
  String get schoolGrades => 'अंक';

  @override
  String get schoolAttendance => 'हाज़िरी';

  @override
  String get schoolTimetable => 'टाइम-टेबल';

  @override
  String get schoolFees => 'फ़ीस';

  @override
  String get schoolNews => 'स्कूल की खबरें';

  @override
  String get schoolNoNews => 'अभी कोई खबर नहीं।';

  @override
  String schoolRoom(String room) {
    return 'कमरा $room';
  }

  @override
  String get schoolNoTimetable => 'अभी कोई टाइम-टेबल नहीं';

  @override
  String get schoolNoTimetableMessage =>
      'स्कूल हफ़्ते के पीरियड जोड़ता है; वे यहाँ दिखेंगे।';

  @override
  String feesDue(String amount) {
    return 'बकाया: $amount';
  }

  @override
  String get homeworkDue => 'करना बाकी';

  @override
  String get homeworkDone => 'पूरे हुए';

  @override
  String get homeworkNoneDue => 'कुछ करना बाकी नहीं। शाबाश!';

  @override
  String get homeworkNoneDone => 'अभी यहाँ कोई होमवर्क नहीं।';

  @override
  String homeworkDueOn(String date) {
    return '$date तक जमा करें';
  }

  @override
  String get homeworkHandedIn => 'जमा किया';

  @override
  String get homeworkLate => 'देर से जमा किया';

  @override
  String get homeworkYourWork => 'जो जमा किया गया';

  @override
  String get homeworkMark => 'अंक';

  @override
  String get homeworkAnswer => 'आपका जवाब';

  @override
  String get homeworkAddPhoto => 'फ़ोटो लें';

  @override
  String get homeworkAddFile => 'PDF या तस्वीर जोड़ें';

  @override
  String get homeworkRemoveFile => 'फ़ाइल हटाएँ';

  @override
  String get homeworkFileType => 'कोई फ़ोटो (JPEG, PNG या WebP) या PDF भेजें।';

  @override
  String get homeworkFileTooBig =>
      'यह फ़ाइल बहुत बड़ी है: फ़ोटो 20 MB तक, PDF 200 MB तक।';

  @override
  String get homeworkNeedsSomething =>
      'अपना जवाब लिखें या फ़ोटो या PDF जोड़ें।';

  @override
  String get homeworkSend => 'जमा करें';

  @override
  String get homeworkSendAgain => 'दोबारा जमा करें';

  @override
  String get homeworkSent => 'जमा हो गया। आपके टीचर अब इसे देख सकते हैं।';

  @override
  String get gradesNone => 'अभी कोई अंक नहीं';

  @override
  String get gradesNoneMessage => 'टीचर के अंक डालने पर वे यहाँ दिखेंगे।';

  @override
  String get gradesComing => 'आगे आने वाला';

  @override
  String get assessmentExam => 'परीक्षा';

  @override
  String get assessmentQuiz => 'क्विज़';

  @override
  String get assessmentAssignment => 'असाइनमेंट';

  @override
  String attendanceSince(String date) {
    return '$date से';
  }

  @override
  String get attendanceNone => 'कोई गैरहाज़िरी या देरी नहीं। ऐसे ही जारी रखें!';

  @override
  String get attendancePresent => 'उपस्थित';

  @override
  String get attendanceAbsent => 'अनुपस्थित';

  @override
  String get attendanceLate => 'देर से';

  @override
  String get attendanceExcused => 'माफ़ी मिली';

  @override
  String get feesNone => 'कोई फ़ीस नहीं';

  @override
  String get feesNoneMessage =>
      'स्कूल की जोड़ी फ़ीस यहाँ दिखती है, हर पेमेंट की रसीद के साथ।';

  @override
  String get feesStillDue => 'बाकी रकम';

  @override
  String get feesPayAtSchool =>
      'स्कूल में पेमेंट करें; पेमेंट रसीद के साथ यहाँ दिखेगा।';

  @override
  String get feeDue => 'बकाया';

  @override
  String feeDueOn(String date) {
    return '$date तक जमा करें';
  }

  @override
  String get feePaid => 'पेड';

  @override
  String feePaidOn(String date) {
    return '$date को जमा किया';
  }

  @override
  String feePay(String amount) {
    return '$amount का पेमेंट करें';
  }

  @override
  String get feePaidThanks => 'पेमेंट हो गया। रसीद यहाँ है।';

  @override
  String get feeReceipt => 'रसीद';

  @override
  String get classroomNotTeacher => 'स्कूल के टीचरों के लिए';

  @override
  String get classroomNotTeacherMessage =>
      'स्कूल अपने टीचरों के नंबर जोड़ता है; वे उनसे साइन इन करते हैं और उनकी क्लास यहाँ दिखती हैं।';

  @override
  String get classroomClasses => 'आपकी क्लास';

  @override
  String get classroomNoClasses =>
      'अभी कोई क्लास नहीं: स्कूल आपको टाइम-टेबल में जोड़ता है।';

  @override
  String get classroomYourClass => 'आपकी क्लास';

  @override
  String classroomStudents(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count छात्र',
      one: '$count छात्र',
    );
    return '$_temp0';
  }

  @override
  String get classroomTakeAttendance => 'हाज़िरी';

  @override
  String get classroomWrite => 'पूरी क्लास को लिखें';

  @override
  String classroomWriteTo(String name) {
    return '$name को लिखें';
  }

  @override
  String get classroomAssessments => 'परीक्षाएँ और अंक';

  @override
  String get classroomGiveHomework => 'होमवर्क दें';

  @override
  String get classroomNoHomework => 'अभी कोई होमवर्क नहीं दिया गया।';

  @override
  String get classroomNewAssessment => 'नई परीक्षा या क्विज़';

  @override
  String get classroomNoAssessments => 'अभी कोई परीक्षा या क्विज़ नहीं।';

  @override
  String classroomHandedIn(int done, int total, int marked) {
    return '$total में से $done ने जमा किया · $marked जाँचे गए';
  }

  @override
  String classroomScored(int count, String max) {
    return '$count को अंक मिले · $max में से';
  }

  @override
  String classroomOutOf(String max) {
    return '$max में से';
  }

  @override
  String get classroomSubject => 'विषय';

  @override
  String get classroomTitle => 'शीर्षक';

  @override
  String get classroomInstructions => 'निर्देश (वैकल्पिक)';

  @override
  String get classroomDue => 'जमा करने की तारीख';

  @override
  String get classroomDate => 'तारीख';

  @override
  String get classroomChooseDay => 'चुनें';

  @override
  String get classroomFullMark => 'पूर्णांक';

  @override
  String get classroomGive => 'दें';

  @override
  String get classroomAdd => 'जोड़ें';

  @override
  String get classroomHomeworkMissing =>
      'विषय चुनें, शीर्षक लिखें और जमा करने का दिन चुनें।';

  @override
  String get classroomHomeworkGiven =>
      'दे दिया गया। क्लास और उनके परिवारों को बता दिया गया।';

  @override
  String get classroomAssessmentMissing =>
      'विषय चुनें, और शीर्षक, पूर्णांक और दिन लिखें।';

  @override
  String get classroomMessage => 'संदेश';

  @override
  String get classroomMessageMissing => 'शीर्षक और संदेश लिखें।';

  @override
  String get classroomMessageSent => 'क्लास और उनके परिवारों को भेज दिया गया।';

  @override
  String classroomAttendanceOf(String name) {
    return 'हाज़िरी: $name';
  }

  @override
  String get classroomNotTaken =>
      'अभी नहीं ली गई: आपके बदलने तक सब उपस्थित माने जाएँगे।';

  @override
  String get classroomNoStudents => 'इस क्लास में अभी कोई छात्र नहीं।';

  @override
  String get classroomSaveAttendance => 'हाज़िरी सेव करें';

  @override
  String get classroomAttendanceSaved =>
      'सेव हो गया। अनुपस्थित या देर से आए छात्रों के परिवारों को बता दिया गया।';

  @override
  String get classroomNotHandedIn => 'जमा नहीं किया';

  @override
  String get classroomMarkHint => 'जैसे 9/10, A या Excellent';

  @override
  String get classroomFeedback => 'फ़ीडबैक (वैकल्पिक)';

  @override
  String get classroomMarkMissing => 'अंक लिखें।';

  @override
  String get classroomSaveScores => 'अंक सेव करें';

  @override
  String get classroomScoresSaved =>
      'सेव हो गया। छात्रों और परिवारों को नए अंक बता दिए गए।';

  @override
  String classroomScoreRange(String max) {
    return 'अंक 0 से $max के बीच होते हैं।';
  }

  @override
  String taxiNearby(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'आपके पास $count टैक्सी',
      one: 'आपके पास $count टैक्सी',
      zero: 'आपके पास कोई खाली टैक्सी नहीं',
    );
    return '$_temp0';
  }

  @override
  String taxiNearest(int minutes) {
    return 'सबसे पास वाली $minutes मिनट दूर';
  }

  @override
  String get taxiWhereFrom => 'कहाँ से?';

  @override
  String taxiFrom(String place) {
    return 'कहाँ से: $place';
  }

  @override
  String taxiTo(String place) {
    return 'कहाँ तक: $place';
  }

  @override
  String taxiRequestType(String type) {
    return '$type मँगाएँ';
  }

  @override
  String taxiArrivingIn(int minutes) {
    return '$minutes मिनट में पहुँचेगा';
  }

  @override
  String get taxiLive => 'लाइव';

  @override
  String get taxiAvailable => 'अनुरोध के लिए उपलब्ध';

  @override
  String get taxiSearchHint => 'कोई जगह खोजें';

  @override
  String get taxiSearchNone => 'कोई जगह नहीं मिली। दूसरे शब्द आज़माएँ।';

  @override
  String get taxiChooseOnMap => 'मैप पर चुनें';

  @override
  String get taxiOnMap => 'मैप पर पिन किया गया';

  @override
  String get taxiPlaceFailed =>
      'यह जगह इस्तेमाल नहीं हो सकती। कोई दूसरी चुनें।';

  @override
  String get assignmentTitle => 'असाइनमेंट';

  @override
  String assignmentOutOf(int points) {
    return '$points अंकों में से';
  }

  @override
  String assignmentPassScore(int points) {
    return 'पास होने के अंक: $points';
  }

  @override
  String get assignmentWaiting => 'जमा हो गया। टीचर के अंक का इंतज़ार है।';

  @override
  String get assignmentReturned =>
      'आपके टीचर ने इसे वापस भेजा है। इसे सुधारकर दोबारा जमा करें।';

  @override
  String assignmentGraded(int score, int max) {
    return 'जाँच हो गई: $max में से $score';
  }

  @override
  String get assignmentBelowPass => 'पास होने के अंक से कम।';

  @override
  String get assignmentFeedback => 'आपके टीचर का नोट';

  @override
  String get liveClass => 'लाइव क्लास';

  @override
  String get liveClasses => 'लाइव क्लास';

  @override
  String get liveUpcoming => 'आने वाली';

  @override
  String get livePast => 'पुरानी';

  @override
  String get liveNow => 'अभी चल रही';

  @override
  String get liveEnded => 'यह लाइव क्लास खत्म हो गई है।';

  @override
  String get liveJoin => 'लाइव क्लास में जुड़ें';

  @override
  String get liveJoinSoon => 'शुरू होने से 15 मिनट पहले से आप जुड़ सकते हैं।';

  @override
  String get liveStartsSoon => 'जल्द शुरू होगी। आप अभी जुड़ सकते हैं।';

  @override
  String get liveRecording => 'रिकॉर्डिंग देखें';

  @override
  String get liveNone => 'कोई लाइव क्लास आने वाली नहीं।';

  @override
  String get liveNonePast => 'अभी कोई पुरानी लाइव क्लास नहीं।';

  @override
  String get lockedPreviousNotDone =>
      'पहले कोर्स में इससे पहले वाला हिस्सा पूरा करें।';

  @override
  String get lockedAccessEnded => 'इस कोर्स तक आपका एक्सेस खत्म हो गया है।';

  @override
  String get afterPrevious => 'पिछले वाले के बाद';

  @override
  String get shortAnswerHint => 'अपना जवाब लिखें';

  @override
  String get quizReviewTitle => 'आपके जवाब';

  @override
  String quizReviewYours(String answer) {
    return 'आपका जवाब: $answer';
  }

  @override
  String quizReviewRight(String answer) {
    return 'सही जवाब: $answer';
  }

  @override
  String get quizReviewNone => 'कोई जवाब नहीं';

  @override
  String get quizReviewCorrect => 'सही';

  @override
  String get quizReviewWrong => 'गलत';

  @override
  String get mapNotShown => 'मैप उपलब्ध नहीं';

  @override
  String get placesHome => 'घर';

  @override
  String get placesWork => 'ऑफ़िस';

  @override
  String get placesAddHome => 'घर जोड़ें';

  @override
  String get placesAddWork => 'ऑफ़िस जोड़ें';

  @override
  String get placesSetHome => 'अपना घर सेट करें';

  @override
  String get placesSetWork => 'अपना ऑफ़िस सेट करें';

  @override
  String get placesRecent => 'हाल के';

  @override
  String get placesNoSearch => 'कोई सेव जगह, अपनी लोकेशन या मैप लिंक चुनें।';

  @override
  String get placeFromLink => 'मैप लिंक से';

  @override
  String get rideAdjustPickup => 'मैप पर पिकअप ठीक करें';

  @override
  String get rideConfirmPickup => 'पिकअप कन्फ़र्म करें';

  @override
  String get rideMovePin => 'मैप को अपनी पिकअप जगह पर ले जाएँ';

  @override
  String rideCarsNearby(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'आपके पास $count गाड़ियाँ',
      one: 'आपके पास $count गाड़ी',
      zero: 'आपके पास कोई खाली गाड़ी नहीं',
    );
    return '$_temp0';
  }

  @override
  String taxiDropoffIn(int minutes) {
    return '$minutes मिनट में ड्रॉप पर';
  }

  @override
  String get rideReceipt => 'रसीद';

  @override
  String get navigateWith => 'इससे नेविगेट करें';

  @override
  String get navigateButton => 'नेविगेट करें';

  @override
  String get navigateToPickup => 'पिकअप तक नेविगेट करें';

  @override
  String get navigateToDropoff => 'ड्रॉप तक नेविगेट करें';

  @override
  String trackingOnTheWayFrom(String place) {
    return '$place से आपकी ओर आ रहा है';
  }

  @override
  String trackingArrivesIn(int minutes) {
    return 'लगभग $minutes मिनट में पहुँचेगा';
  }

  @override
  String get certificatePdf => 'PDF डाउनलोड करें';

  @override
  String get certificateShare => 'सर्टिफ़िकेट शेयर करें';

  @override
  String certificateShareText(String course, String url) {
    return '$course का मेरा सर्टिफ़िकेट: $url';
  }

  @override
  String cohortStarts(String cohort, String date) {
    return '$cohort · $date से शुरू';
  }

  @override
  String get teacherTabGrading => 'मूल्यांकन';

  @override
  String get gradingToGrade => 'जाँचना बाकी';

  @override
  String get gradingGraded => 'जाँचे गए';

  @override
  String get gradingNone => 'जाँचने को कुछ नहीं। शाबाश!';

  @override
  String get gradingNoneGraded => 'अभी कुछ नहीं जाँचा गया।';

  @override
  String get gradingSentBackLabel => 'वापस भेजा गया';

  @override
  String gradingScore(int max) {
    return 'स्कोर ($max में से)';
  }

  @override
  String get gradingNote => 'छात्र के लिए नोट';

  @override
  String get gradingSave => 'अंक सेव करें';

  @override
  String get gradingSendBack => 'दोबारा कोशिश के लिए वापस भेजें';

  @override
  String get gradingSaved => 'जाँच हो गई। आपका छात्र इसे ऐप में देख सकता है।';

  @override
  String get gradingSentBack => 'आपके छात्र को वापस भेज दिया गया।';

  @override
  String get gradingNeedsNote => 'वापस भेजने से पहले लिखें कि क्या बदलना है।';

  @override
  String gradingScoreRange(int max) {
    return '0 से $max तक का स्कोर डालें।';
  }

  @override
  String get reportCard => 'रिपोर्ट कार्ड';

  @override
  String reportPeriod(String from, String to) {
    return '$from से $to';
  }

  @override
  String get reportOverall => 'कुल औसत';

  @override
  String reportAttendance(int present, int absent, int late, int excused) {
    return 'हाज़िरी: $present उपस्थित, $absent अनुपस्थित, $late देर से, $excused माफ़ी।';
  }

  @override
  String get reportCardNone => 'इस टर्म में अभी कोई अंक नहीं।';

  @override
  String get classGradebook => 'ग्रेडबुक';

  @override
  String get gradebookNone => 'इस क्लास में अभी कोई छात्र नहीं।';

  @override
  String get gradebookStudent => 'छात्र';

  @override
  String get gradebookAbsent => 'अनुपस्थित';

  @override
  String get liveCalendar => 'कैलेंडर';

  @override
  String get liveNoneThisDay => 'इस दिन कोई लाइव क्लास नहीं।';

  @override
  String liveClassesCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count लाइव क्लास',
      one: '$count लाइव क्लास',
    );
    return '$_temp0';
  }

  @override
  String get calendarPrevious => 'पिछला महीना';

  @override
  String get calendarNext => 'अगला महीना';

  @override
  String couponSaves(String discount, String total) {
    return '$discount की छूट: आप $total देंगे।';
  }

  @override
  String get couponContinue => 'कूपन के साथ जारी रखें';

  @override
  String get couponWithout => 'बिना कूपन जारी रखें';

  @override
  String get schoolCalendar => 'कैलेंडर';

  @override
  String get schoolExams => 'परीक्षाएँ';

  @override
  String get schoolBehaviour => 'व्यवहार';

  @override
  String get calendarMonth => 'महीना';

  @override
  String get calendarList => 'सूची';

  @override
  String get calendarNothingThisDay => 'इस दिन कुछ नहीं';

  @override
  String get calendarNothingAhead => 'आने वाले हफ़्तों में कैलेंडर पर कुछ नहीं';

  @override
  String get calendarAllDay => 'पूरा दिन';

  @override
  String get calendarDayOff => 'स्कूल बंद';

  @override
  String get calendarExamDays => 'परीक्षा के दिन';

  @override
  String get calendarExam => 'परीक्षा';

  @override
  String get calendarStaffOnly => 'स्टाफ़';

  @override
  String calendarDays(String from, String to) {
    return '$from से $to';
  }

  @override
  String calendarItems(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count आइटम',
      one: '$count आइटम',
    );
    return '$_temp0';
  }

  @override
  String get examsComing => 'आने वाले';

  @override
  String get examsDone => 'बीत चुके';

  @override
  String get examsNone => 'टाइम-टेबल पर अभी कोई परीक्षा नहीं';

  @override
  String get examsNoneMessage =>
      'स्कूल परीक्षाओं का टाइम-टेबल यहाँ पब्लिश करता है।';

  @override
  String examTime(String starts, String ends, int minutes) {
    return '$starts–$ends · $minutes मिनट';
  }

  @override
  String get behaviourPoints => 'पॉइंट';

  @override
  String get behaviourMerits => 'मेरिट';

  @override
  String get behaviourNotes => 'नोट';

  @override
  String get behaviourNone => 'अभी कोई मेरिट या नोट नहीं';

  @override
  String get behaviourFromSchool => 'स्कूल की ओर से';

  @override
  String behaviourPointsValue(String points) {
    return '$points पॉइंट';
  }

  @override
  String get behaviourWrite => 'मेरिट या नोट लिखें';

  @override
  String behaviourFor(String name) {
    return '$name के लिए';
  }

  @override
  String get behaviourCategory => 'कैटेगरी';

  @override
  String get behaviourNoteHint => 'परिवार के लिए नोट (वैकल्पिक)';

  @override
  String get behaviourSaved => 'सेव हो गया। परिवार इसे ऐप में देखता है।';

  @override
  String get behaviourChooseCategory => 'कोई कैटेगरी चुनें';

  @override
  String get behaviourTakeBack => 'वापस लें';

  @override
  String get behaviourTakenBack => 'वापस लिया गया';

  @override
  String get behaviourLatest => 'ताज़ा';

  @override
  String get behaviourNoCategories =>
      'स्कूल ने अभी व्यवहार की कैटेगरी तय नहीं की हैं';

  @override
  String classroomDayOff(String title) {
    return 'स्कूल बंद: $title। इस दिन की गैरहाज़िरी की खबर किसी को नहीं भेजी जाती।';
  }

  @override
  String get schoolBus => 'स्कूल बस';

  @override
  String get busMorningTrip => 'सुबह की ट्रिप';

  @override
  String get busAfternoonTrip => 'दोपहर की ट्रिप';

  @override
  String busRouteLine(String route, String plate) {
    return '$route · $plate';
  }

  @override
  String busYourStop(String stop, String time) {
    return 'स्टॉप: $stop, $time बजे';
  }

  @override
  String get busNotStarted => 'बस अभी नहीं निकली।';

  @override
  String get busOnTheWay => 'रास्ते में';

  @override
  String busEtaMinutes(int minutes, String stop) {
    return '$stop तक लगभग $minutes मिनट';
  }

  @override
  String get busWaitingPosition => 'बस की लोकेशन का इंतज़ार है…';

  @override
  String get busEnded => 'यह ट्रिप खत्म हो गई है।';

  @override
  String busOnSince(String time) {
    return '$time से बस में';
  }

  @override
  String busGotOffAt(String time) {
    return '$time बजे उतरे';
  }

  @override
  String get busAbsentToday => 'इस ट्रिप में अनुपस्थित मार्क';

  @override
  String busNoTrips(String name) {
    return '$name के लिए कोई बस नहीं';
  }

  @override
  String busNoTripsMessage(String name) {
    return 'स्कूल ने $name को किसी बस रूट पर नहीं रखा है।';
  }

  @override
  String get busStops => 'स्टॉप';

  @override
  String get busDutyTitle => 'बस ड्यूटी';

  @override
  String get busDutySubtitle => 'आपके रूट और आज की ट्रिप';

  @override
  String get busDriver => 'ड्राइवर';

  @override
  String get busSupervisor => 'सुपरवाइज़र';

  @override
  String busStudents(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count छात्र',
      one: '$count छात्र',
    );
    return '$_temp0';
  }

  @override
  String get busStart => 'शुरू करें';

  @override
  String get busOpenTrip => 'खोलें';

  @override
  String get busDone => 'खत्म';

  @override
  String get busWaitingDriver => 'यह ट्रिप ड्राइवर शुरू करता है।';

  @override
  String get busNoRoutes => 'कोई बस रूट नहीं';

  @override
  String get busNoRoutesMessage =>
      'आप स्कूल की किसी बस को न चलाते हैं, न उसकी निगरानी करते हैं।';

  @override
  String get busSharing =>
      'यह स्क्रीन खुली रहने तक आपका फ़ोन बस की लोकेशन शेयर करता है।';

  @override
  String get busLocationOff => 'लोकेशन चालू करें ताकि परिवार बस देख सकें।';

  @override
  String get busMarkOn => 'चढ़े';

  @override
  String get busMarkOff => 'उतरे';

  @override
  String get busMarkAbsent => 'अनुपस्थित';

  @override
  String busCounts(int boarded, int off, int absent, int riders) {
    return '$boarded चढ़े · $off उतरे · $absent अनुपस्थित · कुल $riders';
  }

  @override
  String get busEndTrip => 'ट्रिप खत्म करें';

  @override
  String get busEndTitle => 'ट्रिप खत्म करें?';

  @override
  String get busEndMessage => 'परिवारों को मैप पर बस दिखना बंद हो जाएगा।';

  @override
  String busTripTitle(String route, String trip) {
    return '$route · $trip';
  }

  @override
  String get libraryTitle => 'लाइब्रेरी';

  @override
  String get librarySearchHint => 'शीर्षक, लेखक या ISBN';

  @override
  String get libraryAll => 'सभी';

  @override
  String libraryAvailable(int count) {
    return 'शेल्फ़ पर $count';
  }

  @override
  String get libraryAllOut => 'सभी कॉपियाँ बाहर हैं';

  @override
  String get libraryEbook => 'ई-बुक';

  @override
  String get libraryNoBooks => 'कोई किताब नहीं मिली';

  @override
  String get libraryNoBooksMessage =>
      'कोई दूसरा शीर्षक, लेखक या कैटेगरी आज़माएँ।';

  @override
  String get libraryBorrowed => 'उधार ली किताबें';

  @override
  String libraryShelf(String shelf) {
    return 'शेल्फ़ $shelf';
  }

  @override
  String libraryCopies(int available, int copies) {
    return '$copies में से $available शेल्फ़ पर';
  }

  @override
  String get libraryRead => 'ई-बुक पढ़ें';

  @override
  String get libraryReserve => 'रिज़र्व करें';

  @override
  String get libraryReserveFor => 'किसके लिए रिज़र्व करें';

  @override
  String libraryReservedReady(String date) {
    return '$date तक लाइब्रेरी में आपके लिए रखी है।';
  }

  @override
  String get libraryReservedWaiting =>
      'रिज़र्व हो गई। आपके लिए कॉपी रखी जाने पर आपको बताया जाएगा।';

  @override
  String libraryHoldReady(String name, String date) {
    return '$date तक $name के लिए रखी है';
  }

  @override
  String libraryHoldWaiting(String name) {
    return '$name को कॉपी का इंतज़ार है';
  }

  @override
  String get libraryCancelHold => 'रिज़र्वेशन रद्द करें';

  @override
  String get libraryOutNow => 'अभी बाहर';

  @override
  String libraryDue(String date) {
    return '$date तक लौटाएँ';
  }

  @override
  String libraryOverdue(String date) {
    return '$date से देरी';
  }

  @override
  String get libraryReservedSection => 'रिज़र्व';

  @override
  String get libraryReturned => 'पहले लौटाई';

  @override
  String libraryReturnedOn(String date) {
    return '$date को लौटाई';
  }

  @override
  String get libraryNoLoans => 'कोई किताब उधार नहीं';

  @override
  String get libraryNoLoansMessage =>
      'लाइब्रेरी के डेस्क से दी गई किताबें यहाँ लौटाने की तारीख के साथ दिखती हैं।';

  @override
  String libraryLoanDays(int days) {
    return 'किताबें $days दिन के लिए दी जाती हैं।';
  }

  @override
  String get libraryAbout => 'किताब के बारे में';

  @override
  String get schoolMessages => 'संदेश';

  @override
  String get schoolMessagesWithTeachers => 'आपके टीचरों के साथ';

  @override
  String get schoolMessagesWithFamilies => 'आपकी क्लास के परिवारों के साथ';

  @override
  String get schoolMessagesOff =>
      'आपके स्कूल ने टीचरों और परिवारों के बीच संदेश चालू नहीं किए हैं।';

  @override
  String get schoolMessagesOffice => 'स्कूल का प्रशासन';

  @override
  String get schoolMessagesOfficeHint => 'स्कूल को कभी भी लिखें।';

  @override
  String get schoolMessagesTeachers => 'टीचर';

  @override
  String get schoolMessagesFamilies => 'अभिभावक और छात्र';

  @override
  String schoolMessagesParentOf(String names) {
    return '$names के अभिभावक';
  }

  @override
  String get schoolMessagesClassTeacher => 'क्लास टीचर';

  @override
  String get schoolMessagesTeacherFirst =>
      'पहले टीचर लिखते हैं; फिर आप जवाब दे सकते हैं।';

  @override
  String schoolMessagesHours(String days, String from, String to) {
    return 'संदेश $days को, $from से $to तक भेजे जा सकते हैं।';
  }

  @override
  String schoolMessagesOpensAt(String when) {
    return 'आप $when को फिर लिख सकते हैं।';
  }

  @override
  String get schoolMessagesClosed => 'स्कूल ने यह बातचीत बंद कर दी है।';

  @override
  String get schoolMessagesNotAllowed =>
      'स्कूल अभी यहाँ संदेश भेजने की अनुमति नहीं देता।';

  @override
  String get schoolMessagesTextOnly =>
      'स्कूल सिर्फ़ टेक्स्ट संदेश की अनुमति देता है।';

  @override
  String get schoolMessagesAdminReads =>
      'स्कूल का प्रशासन यह बातचीत पढ़ सकता है।';

  @override
  String get schoolMessagesPrivate =>
      'यह बातचीत निजी है: स्कूल इसे तभी पढ़ता है जब इसके किसी संदेश की रिपोर्ट हो।';

  @override
  String get schoolMessagesNone => 'अभी लिखने के लिए कोई नहीं।';

  @override
  String get schoolMessagesWriteClass => 'पूरी क्लास को लिखें';

  @override
  String classMessageTitle(String name) {
    return '$name को लिखें';
  }

  @override
  String get classMessageTo => 'किसे भेजें';

  @override
  String get classMessageParents => 'अभिभावक';

  @override
  String get classMessageStudents => 'छात्र';

  @override
  String get classMessageFamilies => 'अभिभावक और छात्र';

  @override
  String get classMessageHint =>
      'हर किसी को अलग से मिलता है और उनके जवाब सिर्फ़ आपके पास आते हैं।';

  @override
  String classMessageSent(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count लोगों को भेजा गया।',
      one: '$count व्यक्ति को भेजा गया।',
    );
    return '$_temp0';
  }

  @override
  String classMessageNotInApp(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count लोगों ने अभी ऐप में साइन इन नहीं किया है।',
      one: '$count व्यक्ति ने अभी ऐप में साइन इन नहीं किया है।',
    );
    return '$_temp0';
  }

  @override
  String get classMessageMissing => 'पहले संदेश लिखें।';

  @override
  String get checkinTitle => 'चेक-इन और चेक-आउट';

  @override
  String get checkinButton => 'चेक-इन करें';

  @override
  String get checkoutButton => 'चेक-आउट करें';

  @override
  String get checkinCardTitle => 'आज स्कूल में';

  @override
  String get checkinStateNotYet => 'अभी चेक-इन नहीं हुआ';

  @override
  String get checkinStateIn => 'चेक-इन हो गया';

  @override
  String get checkinStateLeft => 'चेक-आउट हो गया';

  @override
  String get checkinStateAbsent => 'अनुपस्थित';

  @override
  String get checkinStateExcused => 'माफ़ी मिली';

  @override
  String get checkinStateLeave => 'छुट्टी पर';

  @override
  String get checkinStateOff => 'स्कूल का दिन नहीं';

  @override
  String checkinInAt(String time) {
    return '$time बजे आए';
  }

  @override
  String checkinOutAt(String time) {
    return '$time बजे गए';
  }

  @override
  String get checkinLate => 'देर से';

  @override
  String get checkinLeftEarly => 'जल्दी निकले';

  @override
  String checkinTimes(String starts, String ends, String late) {
    return '$starts–$ends · $late से देर';
  }

  @override
  String get checkinCodeLabel => 'गेट का कोड';

  @override
  String get checkinCodeHint => 'गेट पर स्कूल की स्क्रीन पर दिख रहे छह अंक';

  @override
  String get checkinWithLocation => 'मेरी लोकेशन इस्तेमाल करें';

  @override
  String get checkinBothNote =>
      'आपका स्कूल गेट का कोड और आपकी लोकेशन माँगता है।';

  @override
  String get checkinLocating => 'आपकी लोकेशन ढूँढी जा रही है…';

  @override
  String get checkinLocationOff =>
      'चेक-इन के लिए अपने फ़ोन की लोकेशन चालू करें।';

  @override
  String get checkinLocationDenied =>
      'चेक-इन के लिए ऐप को अपनी लोकेशन इस्तेमाल करने की अनुमति दें।';

  @override
  String get checkinLocationFailed =>
      'आपकी लोकेशन नहीं मिल सकी। फिर कोशिश करें।';

  @override
  String checkinDoneOnTime(String time) {
    return '$time बजे समय पर चेक-इन हुआ।';
  }

  @override
  String checkinDoneLate(String time) {
    return '$time बजे चेक-इन हुआ: देर से।';
  }

  @override
  String checkinDoneOut(String time) {
    return '$time बजे चेक-आउट हुआ।';
  }

  @override
  String checkinDoneEarly(String time) {
    return 'दिन खत्म होने से पहले, $time बजे चेक-आउट हुआ।';
  }

  @override
  String get checkinMonth => 'इस महीने';

  @override
  String get checkinCountPresent => 'उपस्थिति';

  @override
  String get checkinCountAbsent => 'अनुपस्थिति';

  @override
  String get checkinNoDays => 'इस महीने अभी स्कूल का कोई दिन नहीं।';

  @override
  String checkinCorrected(String reason) {
    return 'स्कूल ने सुधारा: $reason';
  }

  @override
  String get checkinOff => 'आपका स्कूल ऐप में चेक-इन नहीं लेता।';

  @override
  String get checkinNotSchoolDay => 'आज आपके स्कूल के दिनों में नहीं है।';

  @override
  String get checkinAtGate => 'गेट पर';

  @override
  String get tabStaff => 'स्टाफ़';

  @override
  String get staffNotStaff => 'स्कूल के स्टाफ़ के लिए';

  @override
  String get staffNotStaffMessage =>
      'स्कूल अपने स्टाफ़ के नंबर जोड़ता है; वे उनसे साइन इन करते हैं और उनका काम यहाँ दिखता है।';

  @override
  String get staffWork => 'आपका काम';

  @override
  String staffDays(String days) {
    return 'दिन: $days';
  }

  @override
  String staffHours(String starts, String ends) {
    return 'समय: $starts–$ends';
  }

  @override
  String get staffDuties => 'ड्यूटी';

  @override
  String get staffLeave => 'छुट्टी के आवेदन';

  @override
  String get staffNews => 'स्टाफ़ की खबरें';

  @override
  String get staffNoNews => 'अभी स्टाफ़ की कोई खबर नहीं।';

  @override
  String get leaveAsk => 'छुट्टी माँगें';

  @override
  String get leaveKind => 'छुट्टी का प्रकार';

  @override
  String get leaveSick => 'बीमारी';

  @override
  String get leaveAnnual => 'सालाना';

  @override
  String get leaveOther => 'अन्य';

  @override
  String get leaveFirstDay => 'पहला दिन';

  @override
  String get leaveLastDay => 'आखिरी दिन';

  @override
  String get leaveNote => 'नोट (वैकल्पिक)';

  @override
  String get leaveAddPhoto => 'किसी दस्तावेज़ की फ़ोटो';

  @override
  String get leaveAddFile => 'PDF';

  @override
  String get leaveSend => 'आवेदन भेजें';

  @override
  String get leaveSent => 'भेज दिया गया। स्कूल ऐप में जवाब देगा।';

  @override
  String get leaveNone => 'अभी कोई छुट्टी का आवेदन नहीं।';

  @override
  String leaveDays(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count दिन',
      one: '$count दिन',
    );
    return '$_temp0';
  }

  @override
  String get leavePending => 'इंतज़ार में';

  @override
  String get leaveApproved => 'मंज़ूर';

  @override
  String get leaveRefused => 'नामंज़ूर';

  @override
  String get leaveCancelled => 'वापस लिया गया';

  @override
  String get leaveWithdraw => 'वापस लें';

  @override
  String leaveSchoolNote(String note) {
    return 'स्कूल: $note';
  }

  @override
  String leaveDates(String from, String to) {
    return '$from – $to';
  }

  @override
  String get leaveDatesOrder => 'आखिरी दिन पहले दिन पर या उसके बाद होना चाहिए।';

  @override
  String get classroomSyllabus => 'पाठ्यक्रम';

  @override
  String get syllabusNone => 'इस क्लास का अभी कोई पाठ्यक्रम नहीं';

  @override
  String get syllabusNoneMessage =>
      'स्कूल हर विषय का पाठ्यक्रम लिखता है। लिखे जाने पर वह यहाँ दिखेगा।';

  @override
  String syllabusCovered(int covered, int total, int percent) {
    return '$total में से $covered पूरे ($percent%)';
  }

  @override
  String syllabusPlanned(int percent) {
    return 'योजना: आज तक $percent%';
  }

  @override
  String syllabusBehind(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'योजना से $count पाठ पीछे',
      one: 'योजना से $count पाठ पीछे',
    );
    return '$_temp0';
  }

  @override
  String get syllabusOnPlan => 'योजना के अनुसार';

  @override
  String get syllabusAhead => 'योजना से आगे';

  @override
  String syllabusPlanNow(String topic) {
    return 'अभी की योजना: $topic';
  }

  @override
  String syllabusDays(String from, String to) {
    return '$from – $to';
  }

  @override
  String syllabusCoveredOn(String date) {
    return '$date को पूरा किया';
  }

  @override
  String get syllabusNotCovered => 'अभी नहीं पढ़ाया';

  @override
  String get syllabusMarkCovered => 'पूरा मार्क करें';

  @override
  String get syllabusUnmark => 'नहीं पढ़ाया';

  @override
  String get syllabusCoveredDay => 'पढ़ाने की तारीख';

  @override
  String get syllabusNote => 'नोट (वैकल्पिक)';

  @override
  String get classroomReports => 'स्कूल को रिपोर्ट';

  @override
  String get classroomReportsHint =>
      'आपके छात्रों और क्लास पर: ड्राफ़्ट, भेजी गई, लौटाई गई और मंज़ूर';

  @override
  String get reportsDrafts => 'ड्राफ़्ट';

  @override
  String get reportsSent => 'भेजी गई';

  @override
  String get reportsReturned => 'लौटाई गई';

  @override
  String get reportsApproved => 'मंज़ूर';

  @override
  String get reportsNone => 'यहाँ कोई रिपोर्ट नहीं';

  @override
  String get reportsWrite => 'रिपोर्ट लिखें';

  @override
  String get reportsTemplate => 'टेम्पलेट';

  @override
  String get reportsNoTemplates =>
      'स्कूल ने अभी रिपोर्ट के टेम्पलेट नहीं बनाए हैं।';

  @override
  String get reportsClass => 'क्लास';

  @override
  String get reportsStudent => 'छात्र';

  @override
  String get reportsSubject => 'विषय (वैकल्पिक)';

  @override
  String get reportsNoSubject => 'कोई विषय नहीं';

  @override
  String get reportsStart => 'रिपोर्ट शुरू करें';

  @override
  String get reportsChooseMissing =>
      'कोई टेम्पलेट, क्लास और, छात्र पर रिपोर्ट हो तो, छात्र चुनें।';

  @override
  String get reportsSaveDraft => 'ड्राफ़्ट सेव करें';

  @override
  String get reportsSend => 'स्कूल को भेजें';

  @override
  String get reportsNoteForSchool => 'स्कूल के लिए नोट (वैकल्पिक)';

  @override
  String get reportsDraftSaved => 'ड्राफ़्ट सेव हो गया।';

  @override
  String get reportsSentDone => 'स्कूल को भेज दिया गया।';

  @override
  String get reportsDelete => 'ड्राफ़्ट डिलीट करें';

  @override
  String get reportsDeleteConfirm => 'यह ड्राफ़्ट डिलीट करें?';

  @override
  String get reportsDeleted => 'ड्राफ़्ट डिलीट हो गया।';

  @override
  String get reportsRead => 'स्कूल ने पढ़ ली';

  @override
  String get reportsNotRead => 'अभी नहीं पढ़ी गई';

  @override
  String get reportsShared => 'अभिभावकों से शेयर की गई';

  @override
  String get reportsFromSchool => 'स्कूल';

  @override
  String get reportsFromYou => 'आप';

  @override
  String get reportsComments => 'टिप्पणियाँ';

  @override
  String get reportsLocked =>
      'यह रिपोर्ट स्कूल के पास है। स्कूल के लौटाने पर आप इसे बदल सकते हैं।';

  @override
  String get reportsReturnedBanner =>
      'स्कूल ने इसे बदलाव के लिए लौटाया है: उनकी टिप्पणी पढ़ें, रिपोर्ट बदलें और दोबारा भेजें।';

  @override
  String reportsRatingOf(int value) {
    return '5 में से $value';
  }

  @override
  String reportsPeriod(String from, String to) {
    return '$from – $to';
  }

  @override
  String reportsRequiredMissing(String label) {
    return 'भेजने से पहले “$label” भरें।';
  }

  @override
  String get schoolReports => 'टीचरों की रिपोर्ट';

  @override
  String get schoolReportsNone => 'अभी कोई रिपोर्ट शेयर नहीं हुई';

  @override
  String get schoolReportsNoneMessage =>
      'स्कूल जब आपके बच्चे पर टीचर की रिपोर्ट शेयर करेगा, वह यहाँ दिखेगी।';

  @override
  String schoolReportsBy(String name) {
    return 'आयोजक: $name';
  }

  @override
  String get schoolReportsParentsOnly =>
      'स्कूल इन्हें छात्र के अभिभावकों से शेयर करता है।';

  @override
  String get syllabusSaved => 'सेव हो गया।';

  @override
  String get bundles => 'बंडल';

  @override
  String bundleCourseCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count कोर्स',
      one: '$count कोर्स',
    );
    return '$_temp0';
  }

  @override
  String bundleInsteadOf(String price) {
    return '$price की जगह';
  }

  @override
  String get bundlePrice => 'बंडल की कीमत';

  @override
  String get bundleBuy => 'बंडल खरीदें';

  @override
  String get bundleCoursesIn => 'इस बंडल के कोर्स';

  @override
  String bundleOwnedSome(int count) {
    return 'इनमें से $count कोर्स आपके पास पहले से हैं: वे आपके ही रहेंगे और बंडल बाकी कोर्स जोड़ देगा।';
  }

  @override
  String get bundleOwned => 'इस बंडल का हर कोर्स आपका है।';

  @override
  String get bundleEnrolled =>
      'आप बंडल के हर कोर्स में हैं। सीखने का आनंद लें!';

  @override
  String get bundleMyCourses => 'मेरे कोर्स पर जाएँ';

  @override
  String get bundleAlsoIn => 'बंडल में भी उपलब्ध';

  @override
  String get bundleNotSold => 'यह बंडल ऐप में नहीं खरीदा जा सकता।';

  @override
  String get loadingBundle => 'बंडल लोड हो रहा है…';

  @override
  String get couponFree => 'कूपन से यह मुफ़्त है: आपको कुछ नहीं देना।';

  @override
  String get couponEnrollFree => 'मुफ़्त एनरोल करें';

  @override
  String get attemptAwaitingResults => 'परीक्षा बंद होने के बाद नतीजे';

  @override
  String get learningPaths => 'लर्निंग पाथ';

  @override
  String get noLearningPaths => 'अभी कोई लर्निंग पाथ नहीं';

  @override
  String pathProgress(int done, int total) {
    return '$total में से $done कोर्स पूरे';
  }

  @override
  String get pathInOrder => 'ये कोर्स क्रम से करें';

  @override
  String get pathLocked => 'पिछले कोर्स के बाद खुलता है';

  @override
  String get courseDoneLabel => 'पूरे हुए';

  @override
  String get prerequisitesTitle => 'पहले ये कोर्स पूरे करें';

  @override
  String get prerequisitesHint =>
      'इन्हें पूरा करने के बाद आप एनरोल कर सकते हैं।';

  @override
  String finalScore(int score) {
    return 'अंतिम स्कोर: $score%';
  }

  @override
  String finalScoreNeeded(int score, int min) {
    return 'अंतिम स्कोर: $score% · पूरा करने के लिए $min% चाहिए';
  }

  @override
  String get achievementsTitle => 'पॉइंट और बैज';

  @override
  String pointsCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count पॉइंट',
      one: '$count पॉइंट',
    );
    return '$_temp0';
  }

  @override
  String streakDays(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count दिन की स्ट्रीक',
      one: '$count दिन की स्ट्रीक',
    );
    return '$_temp0';
  }

  @override
  String bestStreak(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'सबसे लंबी स्ट्रीक: $count दिन',
      one: 'सबसे लंबी स्ट्रीक: $count दिन',
    );
    return '$_temp0';
  }

  @override
  String get badgesTitle => 'बैज';

  @override
  String get badgeNotYet => 'अभी नहीं मिला';

  @override
  String get badgeFirstLesson => 'पहला लेसन';

  @override
  String get badgeFirstQuiz => 'पहला क्विज़ पास';

  @override
  String get badgePerfectQuiz => 'परफ़ेक्ट क्विज़';

  @override
  String get badgeFirstAssignment => 'पहला असाइनमेंट';

  @override
  String get badgeStreak7 => '7 दिन की स्ट्रीक';

  @override
  String get badgeCourseCompleted => 'कोर्स पूरा';

  @override
  String get badgePathCompleted => 'पाथ पूरा';

  @override
  String get badgePoints500 => '500 पॉइंट';

  @override
  String get leaderboardTitle => 'लीडरबोर्ड';

  @override
  String get leaderboardCourse => 'कोर्स';

  @override
  String get leaderboardCohort => 'मेरा बैच';

  @override
  String leaderboardRank(int rank, int total) {
    return '$total में आपकी रैंक #$rank';
  }

  @override
  String get leaderboardEmpty => 'अभी लीडरबोर्ड पर कोई नहीं';

  @override
  String get leaderboardPrivacy => 'सिर्फ़ पहला नाम और एक आद्याक्षर दिखता है।';

  @override
  String get leaderboardYou => 'आप';

  @override
  String get myNotes => 'मेरे नोट्स';

  @override
  String get notesTitle => 'नोट्स';

  @override
  String get notesPrivate => 'आपके नोट्स सिर्फ़ आप देख सकते हैं।';

  @override
  String get noNotes => 'अभी कोई नोट नहीं';

  @override
  String get noteHint => 'अपने लिए नोट लिखें';

  @override
  String get addNote => 'नोट जोड़ें';

  @override
  String noteAt(String time) {
    return '$time पर';
  }

  @override
  String get editNote => 'नोट बदलें';

  @override
  String get deleteNote => 'नोट डिलीट करें';

  @override
  String get bookmarkLesson => 'बुकमार्क करें';

  @override
  String get removeBookmark => 'बुकमार्क हटाएँ';

  @override
  String get bookmarksTitle => 'बुकमार्क';

  @override
  String get lessonDiscussion => 'चर्चा';

  @override
  String discussionCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count सवाल',
      one: '$count सवाल',
      zero: 'अभी कोई सवाल नहीं',
    );
    return '$_temp0';
  }

  @override
  String get askAboutLesson => 'इस लेसन के बारे में पूछें';

  @override
  String get pinnedLabel => 'पिन किया हुआ';

  @override
  String get pinQuestion => 'पिन करें';

  @override
  String get unpinQuestion => 'अनपिन करें';

  @override
  String get deleteQuestion => 'सवाल डिलीट करें';

  @override
  String get deleteAnswer => 'जवाब डिलीट करें';

  @override
  String get deleteConfirm => 'डिलीट करें? इसे वापस नहीं लिया जा सकता।';

  @override
  String get examLabel => 'परीक्षा';

  @override
  String examOpensAt(String time) {
    return '$time पर खुलेगा';
  }

  @override
  String examClosesAt(String time) {
    return '$time पर बंद होगा';
  }

  @override
  String get examNotOpen => 'यह परीक्षा अभी नहीं खुली है';

  @override
  String get examClosed => 'यह परीक्षा बंद हो चुकी है';

  @override
  String get examResume => 'परीक्षा पर वापस जाएँ';

  @override
  String examResultsAt(String time) {
    return 'आपके नतीजे $time को दिखेंगे';
  }

  @override
  String get examTimeUp => 'समय खत्म हो गया था: आपके जवाब देर से पहुँचे।';

  @override
  String get examTimedHint => 'ऐप छोड़ने पर भी समय चलता रहता है।';

  @override
  String get rubricTitle => 'मूल्यांकन के मापदंड';

  @override
  String rubricPoints(int points, int max) {
    return '$max में से $points';
  }

  @override
  String rubricLevelPoints(String level, int points) {
    return '$level · $points';
  }

  @override
  String get rubricChooseAll => 'हर मापदंड के लिए एक स्तर चुनें';

  @override
  String rubricTotal(int score, int max) {
    return 'स्कोर: $max में से $score';
  }

  @override
  String tryOf(int attempt, int total) {
    return 'प्रयास $attempt/$total';
  }

  @override
  String triesLeft(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'आप इसे $count बार और जमा कर सकते हैं।',
      one: 'आप इसे $count बार और जमा कर सकते हैं।',
    );
    return '$_temp0';
  }

  @override
  String get handInAgain => 'दोबारा जमा करें';

  @override
  String get tabParent => 'अभिभावक';

  @override
  String get parentNotParentTitle => 'स्कूल के अभिभावकों के लिए';

  @override
  String get parentNotParentMessage =>
      'स्कूल ने यह नंबर अभिभावक के रूप में नहीं जोड़ा है। स्कूल से इसे अपने बच्चों से जुड़वाएँ।';

  @override
  String get parentChildrenTitle => 'आपके बच्चे अभिभावक टैब में हैं';

  @override
  String get parentChildrenMessage =>
      'हर बच्चे का दिन, साइन करने की पर्चियाँ, गैरहाज़िरी की अर्ज़ी और उन्हें कौन लेने आता है।';

  @override
  String get parentOpen => 'अभिभावक टैब खोलें';

  @override
  String parentDayOff(String title) {
    return 'आज स्कूल बंद: $title';
  }

  @override
  String parentPicksUpToday(String name) {
    return 'आज लेने आएँगे: $name';
  }

  @override
  String get parentAtTheGate => 'गेट पर';

  @override
  String parentHomeworkDue(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count होमवर्क बाकी',
      one: '$count होमवर्क बाकी',
      zero: 'कोई होमवर्क बाकी नहीं',
    );
    return '$_temp0';
  }

  @override
  String get parentLatestGrades => 'हाल के अंक';

  @override
  String parentBehaviourPoints(int points) {
    return '$points पॉइंट';
  }

  @override
  String get parentLibraryBooks => 'लाइब्रेरी की किताबें';

  @override
  String parentBookDue(String date) {
    return '$date तक लौटाएँ';
  }

  @override
  String parentBookOverdue(String date) {
    return '$date से देरी';
  }

  @override
  String get parentBusOnTheWay => 'बस रास्ते में है';

  @override
  String get parentComing => 'आगे आने वाला';

  @override
  String parentEverything(String name) {
    return '$name के लिए सब कुछ';
  }

  @override
  String get parentSlips => 'अनुमति पर्चियाँ';

  @override
  String parentSlipsWaiting(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count पर साइन करना है',
      one: '$count पर साइन करना है',
      zero: 'साइन करने को कुछ नहीं',
    );
    return '$_temp0';
  }

  @override
  String get parentExcuses => 'गैरहाज़िरी की अर्ज़ी';

  @override
  String get parentExcusesSubtitle => 'एक या कई दिन, वजह के साथ';

  @override
  String get parentPickup => 'कौन लेने आता है';

  @override
  String parentPickupPeople(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count लोग',
      one: '$count व्यक्ति',
      zero: 'सूची में अभी कोई नहीं',
    );
    return '$_temp0';
  }

  @override
  String parentReportsCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count शेयर हुईं',
      one: '$count शेयर हुई',
      zero: 'अभी कुछ शेयर नहीं हुआ',
    );
    return '$_temp0';
  }

  @override
  String slipDue(String date) {
    return '$date तक जवाब दें';
  }

  @override
  String get slipClosed => 'बंद';

  @override
  String slipFee(String note) {
    return 'शुल्क: $note';
  }

  @override
  String get slipYes => 'हाँ, मैं सहमत हूँ';

  @override
  String get slipNo => 'नहीं';

  @override
  String slipSignedYes(String name) {
    return '$name ने हाँ पर साइन किया';
  }

  @override
  String slipSignedNo(String name) {
    return '$name ने मना किया';
  }

  @override
  String get slipNotAnswered => 'जवाब नहीं दिया';

  @override
  String slipAgree(String child, String title) {
    return '$child भाग ले सकता है: $title।';
  }

  @override
  String slipDecline(String child, String title) {
    return '$child भाग नहीं लेगा: $title।';
  }

  @override
  String get slipYourName => 'आपका नाम';

  @override
  String get slipSign => 'साइन करें';

  @override
  String get slipSigned => 'साइन हो गया। स्कूल आपका जवाब देख सकता है।';

  @override
  String get slipsNone => 'कोई अनुमति पर्ची नहीं।';

  @override
  String get slipNameNeeded => 'अपने नाम से साइन करें।';

  @override
  String get excuseNew => 'गैरहाज़िरी की अर्ज़ी दें';

  @override
  String get excuseFirstDay => 'पहला दिन';

  @override
  String get excuseLastDay => 'आखिरी दिन';

  @override
  String get excuseReason => 'वजह';

  @override
  String get excuseAddPhoto => 'पर्ची की फ़ोटो';

  @override
  String get excuseAddFile => 'PDF';

  @override
  String get excuseSend => 'स्कूल को भेजें';

  @override
  String get excuseSent => 'भेज दिया गया। स्कूल ऐप में जवाब देगा।';

  @override
  String get excuseReasonNeeded => 'वजह लिखें।';

  @override
  String get excusePending => 'इंतज़ार में';

  @override
  String get excuseAccepted => 'माफ़ी मिली';

  @override
  String get excuseDeclined => 'स्वीकार नहीं हुआ';

  @override
  String get excuseWithdrawn => 'वापस लिया गया';

  @override
  String get excuseWithdraw => 'वापस लें';

  @override
  String get excusesNone => 'कोई अर्ज़ी नहीं भेजी गई।';

  @override
  String excuseSchoolNote(String note) {
    return 'स्कूल: $note';
  }

  @override
  String pickupIntro(String name) {
    return 'स्कूल से $name को कौन ले जा सकता है। स्कूल यह सूची गेट पर देखता है।';
  }

  @override
  String get pickupNone => 'सूची में अभी कोई नहीं।';

  @override
  String get pickupAdd => 'किसी को जोड़ें';

  @override
  String get pickupName => 'नाम';

  @override
  String get pickupRelation => 'रिश्ता';

  @override
  String get pickupPhone => 'फ़ोन';

  @override
  String get pickupPhoto => 'फ़ोटो जोड़ें';

  @override
  String get pickupRemove => 'हटाएँ';

  @override
  String get pickupSaved => 'सेव हो गया। स्कूल यह सूची देख सकता है।';

  @override
  String get pickupNameNeeded => 'उनका नाम लिखें।';

  @override
  String get pickupOneDay => 'सिर्फ़ एक दिन के लिए';

  @override
  String get pickupOneDayIntro =>
      'किसी दिन कोई और लेने आएगा? स्कूल को बताएँ: उस दिन के बोर्ड पर उन्हें यह दिखेगा।';

  @override
  String get pickupDay => 'दिन';

  @override
  String get pickupNote => 'स्कूल के लिए नोट';

  @override
  String get pickupTell => 'स्कूल को बताएँ';

  @override
  String get pickupTold => 'स्कूल को यह उस दिन के बोर्ड पर दिखेगा।';

  @override
  String pickupNoteLine(String date, String name) {
    return '$date: $name';
  }

  @override
  String get pickupTakeBack => 'वापस लें';

  @override
  String get staffPayslips => 'मेरी सैलरी स्लिप';

  @override
  String get payslipsNone =>
      'अभी कोई सैलरी स्लिप नहीं। स्कूल के फ़ाइनल करने पर वे यहाँ दिखेंगी।';

  @override
  String get payslipsByHand =>
      'स्कूल सैलरी हाथ से दर्ज करता है: वह कैश या बैंक ट्रांसफ़र से देता है और यहाँ लिखता है।';

  @override
  String get payslipUnpaid => 'अभी भुगतान नहीं';

  @override
  String get payslipPartPaid => 'कुछ भुगतान हुआ';

  @override
  String get payslipPaid => 'भुगतान हो गया';

  @override
  String payslipNetLine(String amount) {
    return 'नेट $amount';
  }

  @override
  String get payslipBase => 'मूल वेतन';

  @override
  String get payslipBonus => 'बोनस';

  @override
  String get payslipDeduction => 'कटौती';

  @override
  String payslipAbsences(int count) {
    return 'गैरहाज़िरी ($count)';
  }

  @override
  String payslipLateness(int count) {
    return 'देर से आना ($count)';
  }

  @override
  String get payslipAdvance => 'वापस लिया गया एडवांस';

  @override
  String get payslipGross => 'कुल वेतन';

  @override
  String get payslipDeductions => 'कटौतियाँ';

  @override
  String get payslipNet => 'नेट सैलरी';

  @override
  String get payslipPaidSoFar => 'पेड';

  @override
  String get payslipLeft => 'बाकी भुगतान';

  @override
  String get payslipPayments => 'भुगतान';

  @override
  String payslipCash(String date) {
    return 'कैश, $date';
  }

  @override
  String payslipBank(String date) {
    return 'बैंक ट्रांसफ़र, $date';
  }

  @override
  String payslipDays(
    int working,
    int present,
    int absent,
    int late,
    int leave,
  ) {
    return '$working कार्य-दिवस · $present उपस्थित · $absent अनुपस्थित · $late देर से · $leave छुट्टी पर';
  }

  @override
  String get payslipViewPdf => 'PDF देखें';

  @override
  String get payslipDownloadPdf => 'PDF डाउनलोड करें';

  @override
  String get payslipAdvances => 'एडवांस';

  @override
  String payslipAdvanceLine(
    String amount,
    String date,
    String instalment,
    String left,
  ) {
    return '$date को $amount दिए · $instalment महीना · $left बाकी';
  }

  @override
  String get uniRegister => 'टर्म के लिए रजिस्टर करें';

  @override
  String get uniTimetable => 'मेरा टाइम-टेबल';

  @override
  String get uniResults => 'नतीजे';

  @override
  String get uniTranscript => 'ट्रांसक्रिप्ट';

  @override
  String get uniStudyPlan => 'स्टडी प्लान';

  @override
  String get uniGpa => 'GPA';

  @override
  String uniCreditsOf(String earned, String required) {
    return '$required में से $earned क्रेडिट';
  }

  @override
  String uniCredits(String credits) {
    return '$credits क्रेडिट';
  }

  @override
  String uniAdvisor(String name) {
    return 'सलाहकार: $name';
  }

  @override
  String get uniNoProgram =>
      'अभी कोई प्रोग्राम नहीं: यूनिवर्सिटी इसे जोड़ती है।';

  @override
  String get uniStatusDraft => 'नहीं भेजा गया';

  @override
  String get uniStatusSubmitted => 'आपके सलाहकार के पास';

  @override
  String get uniStatusApproved => 'मंज़ूर';

  @override
  String get uniStatusReturned => 'वापस भेजा गया';

  @override
  String uniPhaseBefore(String date) {
    return 'रजिस्ट्रेशन $date को खुलेगा';
  }

  @override
  String uniPhaseOpen(String date) {
    return 'रजिस्ट्रेशन $date तक खुला है';
  }

  @override
  String uniPhaseDrop(String date) {
    return 'आप $date तक कोर्स छोड़ सकते हैं';
  }

  @override
  String get uniPhaseClosed => 'इस टर्म का रजिस्ट्रेशन बंद हो चुका है';

  @override
  String uniCreditsRange(String taken, String min, String max) {
    return '$taken क्रेडिट · हर टर्म $min से $max';
  }

  @override
  String get uniMySections => 'मेरे सेक्शन';

  @override
  String get uniOffered => 'उपलब्ध सेक्शन';

  @override
  String get uniAdd => 'जोड़ें';

  @override
  String get uniJoinWaitlist => 'वेटिंग लिस्ट में जुड़ें';

  @override
  String get uniDrop => 'छोड़ें';

  @override
  String uniDropConfirm(String course) {
    return '$course छोड़ें?';
  }

  @override
  String uniSeatsLeft(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count सीटें बाकी',
      one: '$count सीट बाकी',
      zero: 'फ़ुल',
    );
    return '$_temp0';
  }

  @override
  String get uniEnrolPending => 'मंज़ूरी का इंतज़ार';

  @override
  String get uniEnrolEnrolled => 'एनरोल हो चुका';

  @override
  String get uniEnrolWaitlisted => 'वेटिंग लिस्ट';

  @override
  String get uniSubmit => 'मेरे सलाहकार को भेजें';

  @override
  String get uniSubmitted => 'आपके सलाहकार को भेज दिया गया।';

  @override
  String uniAdvisorNote(String note) {
    return 'आपके सलाहकार: $note';
  }

  @override
  String get uniReadOnly => 'रजिस्ट्रेशन सिर्फ़ छात्र बदल सकता है।';

  @override
  String get uniNoSections => 'इस टर्म में अभी कोई सेक्शन नहीं।';

  @override
  String get uniNoLectures => 'इस टर्म में कोई लेक्चर नहीं।';

  @override
  String get uniNoLecturesToday => 'आज कोई लेक्चर नहीं।';

  @override
  String uniTermGpa(String gpa) {
    return 'टर्म GPA $gpa';
  }

  @override
  String get uniCumulative => 'कुल GPA';

  @override
  String get uniNoResults => 'अभी कोई नतीजा नहीं।';

  @override
  String get uniOpenPdf => 'PDF खोलें';

  @override
  String get uniPlanDone => 'पूरे';

  @override
  String get uniPlanInProgress => 'जारी';

  @override
  String get uniPlanLeft => 'बाकी';

  @override
  String uniPlanCredits(
    String done,
    String inProgress,
    String left,
    String required,
  ) {
    return '$required क्रेडिट में से $done पूरे · $inProgress जारी · $left बाकी';
  }

  @override
  String uniYear(int year) {
    return 'साल $year';
  }

  @override
  String get uniElective => 'वैकल्पिक';

  @override
  String uniStudents(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count छात्र',
      one: '$count छात्र',
    );
    return '$_temp0';
  }

  @override
  String get uniAdvisees => 'मेरे सलाह वाले छात्र';

  @override
  String uniAdviseesWaiting(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count रजिस्ट्रेशन आपके इंतज़ार में हैं',
      one: '$count रजिस्ट्रेशन आपके इंतज़ार में है',
      zero: 'आपके इंतज़ार में कुछ नहीं',
    );
    return '$_temp0';
  }

  @override
  String get uniNoTeaching =>
      'इस टर्म में कोई सेक्शन नहीं: यूनिवर्सिटी आपको उनका लेक्चरर बनाकर जोड़ती है।';

  @override
  String get uniPublished => 'नतीजे जारी हो गए';

  @override
  String get uniPublish => 'नतीजे जारी करें';

  @override
  String get uniPublishConfirm =>
      'छात्र और उनके अभिभावक अंक देखते हैं और उन्हें बताया जाता है।';

  @override
  String get uniSaveGrades => 'अंक सेव करें';

  @override
  String get uniGradesSaved => 'अंक सेव हो गए।';

  @override
  String get uniResultsPublished => 'जारी हो गए। छात्रों को बता दिया गया।';

  @override
  String get uniMark => 'अंक (%)';

  @override
  String get uniGrade => 'ग्रेड';

  @override
  String get uniNoGrade => 'कोई ग्रेड नहीं';

  @override
  String get uniApprove => 'मंज़ूरी दें';

  @override
  String get uniSendBack => 'वापस भेजें';

  @override
  String get uniNoteHint => 'छात्र के लिए नोट (वैकल्पिक)';

  @override
  String get uniApproved => 'मंज़ूर। छात्र को बता दिया गया।';

  @override
  String get uniSentBack => 'वापस भेज दिया गया। छात्र को बता दिया गया।';

  @override
  String get uniNoAdvisees => 'इस टर्म में सलाह के लिए कोई छात्र नहीं।';

  @override
  String get uniAttendanceSaved => 'हाज़िरी सेव हो गई।';

  @override
  String get hubSignInIntro =>
      'उस मोबाइल नंबर या ईमेल पते से साइन इन करें जो आपकी डिलीवरी वाली कंपनी ने जोड़ा है।';

  @override
  String get hubCompaniesTitle => 'आपकी कंपनियाँ';

  @override
  String get hubCompaniesIntro =>
      'वह कंपनी चुनें जिसके लिए आप अभी डिलीवरी कर रहे हैं।';

  @override
  String get hubNoCompaniesTitle => 'अभी कोई कंपनी नहीं';

  @override
  String get hubNoCompaniesMessage =>
      'अभी किसी कंपनी ने Yallapp Courier पर आपका नंबर या ईमेल राइडर के रूप में नहीं जोड़ा है। अपनी डिलीवरी वाली कंपनी से जुड़वाएँ, फिर दोबारा देखें।';

  @override
  String get hubCheckAgain => 'दोबारा देखें';

  @override
  String hubJobsWaiting(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count काम इंतज़ार में',
      one: '$count काम इंतज़ार में',
      zero: 'कोई काम इंतज़ार में नहीं',
    );
    return '$_temp0';
  }

  @override
  String get hubOffDuty => 'ड्यूटी से बाहर';

  @override
  String get hubPaused => 'कंपनी ने रोका है';

  @override
  String hubPausedMessage(String company) {
    return '$company ने आपको राइडर के रूप में रोका है। दोबारा चालू करने को कहें।';
  }

  @override
  String hubCompanyGone(String company) {
    return '$company अब आपकी कंपनियों में नहीं है।';
  }

  @override
  String hubSessionEnded(String company) {
    return '$company पर आपका सेशन खत्म हो गया। इसे सूची से दोबारा खोलें।';
  }

  @override
  String get hubCompanyGroup => 'कंपनी';

  @override
  String get hubSwitchCompany => 'कंपनी बदलें';

  @override
  String get hubSignOutMessage =>
      'आप इस फ़ोन पर Yallapp Courier और हर कंपनी से साइन आउट हो जाएँगे।';

  @override
  String hubOpening(String company) {
    return '$company खुल रहा है…';
  }

  @override
  String get hubDeleteAccount => 'मेरा Yallapp Courier अकाउंट डिलीट करें';

  @override
  String get hubDeleteAccountTitle => 'अपना Yallapp Courier अकाउंट डिलीट करें?';

  @override
  String get hubDeleteAccountMessage =>
      'आप हर फ़ोन से साइन आउट हो जाएँगे और हर कंपनी के आपके सेशन खत्म हो जाएँगे। हर कंपनी आपकी डिलीवरी का अपना रिकॉर्ड रखती है: वहाँ से हटाने के लिए कंपनी से कहें।';

  @override
  String get marketDeliverTo => 'डिलीवरी का पता';

  @override
  String get marketSearchHint => 'रेस्टोरेंट, डिश या किराना';

  @override
  String marketEta(int min, int max) {
    return '$min–$max मिनट';
  }

  @override
  String get marketFreeDelivery => 'मुफ़्त डिलीवरी';

  @override
  String marketDeliveryFee(String fee) {
    return '$fee डिलीवरी';
  }

  @override
  String get marketOutsideArea => 'डिलीवरी इलाके से बाहर';

  @override
  String get marketOutsideAreaBanner => 'यह जगह आपके पते पर डिलीवरी नहीं करती।';

  @override
  String get marketOutsideAreaMessage =>
      'यह जगह आपके पते पर डिलीवरी नहीं करती। कोई दूसरा पता चुनें, या अगर यहाँ पिकअप मिलता है तो खुद ले आएँ।';

  @override
  String marketMinOrder(String amount) {
    return 'कम से कम $amount';
  }

  @override
  String get marketClub => 'क्लब';

  @override
  String get marketClubFree => 'क्लब के साथ मुफ़्त';

  @override
  String get marketJoinClub => 'जुड़ें';

  @override
  String get marketClubMember => 'आप सदस्य हैं';

  @override
  String get marketBusy => 'व्यस्त';

  @override
  String marketClosedOpens(String time) {
    return 'बंद · $time बजे खुलेगा';
  }

  @override
  String get marketClosed => 'बंद';

  @override
  String get marketOwnDelivery => 'खुद की डिलीवरी';

  @override
  String get marketLiveTracking => 'लाइव ट्रैकिंग';

  @override
  String get marketSeeAll => 'सभी देखें';

  @override
  String get marketOrderAgain => 'दोबारा ऑर्डर करें';

  @override
  String marketCode(String code) {
    return 'कोड $code';
  }

  @override
  String get marketAdd => 'जोड़ें';

  @override
  String get marketPerKg => '/ किग्रा';

  @override
  String get marketSoldOut => 'खत्म हो गया';

  @override
  String marketKm(String km) {
    return '$km किमी';
  }

  @override
  String marketSearchVendor(String name) {
    return '$name में खोजें';
  }

  @override
  String get marketViewBasket => 'बास्केट देखें';

  @override
  String marketBasketItems(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count आइटम',
      one: '$count आइटम',
    );
    return '$_temp0';
  }

  @override
  String get marketSupportNote =>
      'ऑर्डर के बारे में सवाल? हमारी सपोर्ट टीम कभी भी ऐप में जवाब देती है।';

  @override
  String get marketChoices => 'विकल्प';

  @override
  String marketRatingsCount(String count) {
    return '($count)';
  }

  @override
  String get marketAisles => 'गलियारे';

  @override
  String get marketMenu => 'मेन्यू';

  @override
  String get marketReviews => 'रिव्यू';

  @override
  String get marketInfo => 'जानकारी';

  @override
  String marketHours(String hours) {
    String _temp0 = intl.Intl.selectLogic(hours, {
      'allDay': '24 घंटे खुला',
      'other': '$hours खुला',
    });
    return '$_temp0';
  }

  @override
  String get marketNew => 'नया';

  @override
  String get marketChooseAddress => 'अपना पता चुनें';

  @override
  String get marketPerGram => '/ ग्रा';

  @override
  String get marketPerLitre => '/ ली';

  @override
  String get marketKindRestaurant => 'खाना';

  @override
  String get marketKindGrocery => 'किराना';

  @override
  String get marketKindShop => 'शॉप';

  @override
  String marketPlaces(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count जगहें',
      one: '$count जगह',
    );
    return '$_temp0';
  }

  @override
  String get marketNewBasketTitle => 'नई बास्केट शुरू करें?';

  @override
  String marketNewBasketMessage(String vendor) {
    return 'आपकी बास्केट में $vendor का सामान है। एक ऑर्डर एक ही जगह से होता है, इसलिए वह हट जाएगा।';
  }

  @override
  String get marketNewBasketConfirm => 'नई बास्केट';

  @override
  String get marketCheckoutTitle => 'आपकी बास्केट';

  @override
  String get marketEmptyBasketTitle => 'आपकी बास्केट खाली है';

  @override
  String get marketEmptyBasketMessage =>
      'किसी रेस्टोरेंट या शॉप से डिश या प्रोडक्ट जोड़ें।';

  @override
  String get marketBrowse => 'देखें';

  @override
  String get marketDelivery => 'डिलीवरी';

  @override
  String get marketPickup => 'पिकअप';

  @override
  String get marketDeliverHere => 'डिलीवरी का पता';

  @override
  String get marketUseMyLocation => 'मेरी लोकेशन इस्तेमाल करें';

  @override
  String get marketAddressDetails => 'बिल्डिंग, मंज़िल, फ़्लैट, कोई लैंडमार्क';

  @override
  String get marketNeedAddress => 'पहले चुनें कि कहाँ डिलीवर करना है।';

  @override
  String get marketWhen => 'कब';

  @override
  String get marketNow => 'जल्द से जल्द';

  @override
  String get marketLater => 'समय तय करें';

  @override
  String marketScheduledFor(String time) {
    return '$time के लिए';
  }

  @override
  String get marketCoupon => 'कूपन कोड';

  @override
  String get marketApply => 'लागू करें';

  @override
  String get marketUseWallet => 'मेरा वॉलेट बैलेंस इस्तेमाल करें';

  @override
  String get marketPayWith => 'इससे पेमेंट करें';

  @override
  String get marketPayCash => 'कैश ऑन डिलीवरी';

  @override
  String get marketPayCashPickup => 'पिकअप पर कैश';

  @override
  String get marketPayCard => 'कार्ड';

  @override
  String get marketPayApplePay => 'Apple Pay';

  @override
  String get marketPayGooglePay => 'Google Pay';

  @override
  String get marketPayWallet => 'वॉलेट';

  @override
  String get marketNotes => 'रेस्टोरेंट या शॉप के लिए नोट';

  @override
  String get marketIfMissing => 'अगर कुछ खत्म हो';

  @override
  String get marketIfMissingSimilar => 'मिलती-जुलती चीज़ दें';

  @override
  String get marketIfMissingRemove => 'हटा दें';

  @override
  String marketPlaceOrder(String total) {
    return 'ऑर्डर करें · $total';
  }

  @override
  String get marketPricing => 'कुल राशि निकाली जा रही है…';

  @override
  String get marketOrderSent => 'आपका ऑर्डर भेज दिया गया है।';

  @override
  String get marketOrderPaid =>
      'पेमेंट हो गया। आपका ऑर्डर रेस्टोरेंट या शॉप को भेज दिया गया है।';

  @override
  String marketOrderTitle(String reference) {
    return 'ऑर्डर $reference';
  }

  @override
  String get marketStatusAwaitingPayment => 'पेमेंट का इंतज़ार';

  @override
  String get marketStatusScheduled => 'तय समय पर';

  @override
  String get marketStatusPlaced => 'रेस्टोरेंट या शॉप को भेजा गया';

  @override
  String get marketStatusAccepted => 'बन रहा है';

  @override
  String get marketStatusPicking => 'सामान चुना जा रहा है';

  @override
  String get marketStatusReady => 'तैयार';

  @override
  String get marketStatusOnTheWay => 'रास्ते में';

  @override
  String get marketStatusDelivered => 'डिलीवर हो गया';

  @override
  String get marketStatusPickedUp => 'उठा लिया गया';

  @override
  String get marketStatusRejected => 'मना कर दिया गया';

  @override
  String get marketStatusCancelled => 'रद्द हुआ';

  @override
  String marketPickupCode(String code) {
    return 'पिकअप कोड: $code';
  }

  @override
  String get marketCancelOrder => 'ऑर्डर रद्द करें';

  @override
  String get marketPayAgain => 'अभी पेमेंट करें';

  @override
  String get marketMyOrders => 'मेरे ऑर्डर';

  @override
  String get marketNoOrders => 'अभी कोई ऑर्डर नहीं';

  @override
  String marketTrackingCourier(String name) {
    return '$name आपका ऑर्डर ला रहे हैं';
  }

  @override
  String marketTrackingUpdated(String time) {
    return '$time पर अपडेट';
  }

  @override
  String get marketVendorDelivers =>
      'रेस्टोरेंट या शॉप यह ऑर्डर खुद डिलीवर करती है। हर चरण आप यहाँ देखेंगे।';

  @override
  String marketArrivesAt(String time) {
    return 'लगभग $time बजे पहुँचेगा';
  }

  @override
  String marketReadyAt(String time) {
    return 'लगभग $time बजे तैयार';
  }

  @override
  String get marketReportProblem => 'समस्या बताएँ';

  @override
  String get marketViewComplaint => 'आपकी शिकायत';

  @override
  String get marketComplaintWindow =>
      'ऑर्डर पहुँचने के 48 घंटे बाद तक आप समस्या बता सकते हैं। हमारी सपोर्ट टीम यहीं ऐप में जवाब देती है।';

  @override
  String marketComplaintTitle(String reference) {
    return 'शिकायत $reference';
  }

  @override
  String get marketWhatHappened => 'क्या हुआ?';

  @override
  String get marketReasonLate => 'देर से पहुँचा';

  @override
  String get marketReasonMissingItems => 'कुछ आइटम नहीं थे';

  @override
  String get marketReasonWrongItems => 'गलत आइटम';

  @override
  String get marketReasonQuality => 'क्वालिटी ठीक नहीं थी';

  @override
  String get marketReasonDamaged => 'टूटा-फूटा पहुँचा';

  @override
  String get marketReasonNotDelivered => 'पहुँचा ही नहीं';

  @override
  String get marketReasonChargedWrong => 'गलत पैसे कटे';

  @override
  String get marketReasonCourier => 'राइडर के बारे में';

  @override
  String get marketReasonOther => 'कुछ और';

  @override
  String get marketWhichItems => 'कौन-से आइटम?';

  @override
  String get marketTellUs => 'बताएँ कि क्या हुआ';

  @override
  String get marketTellUsMore => 'कम से कम कुछ शब्द लिखें।';

  @override
  String marketComplaintPhotos(int count) {
    return 'फ़ोटो (5 में से $count)';
  }

  @override
  String get marketAddPhoto => 'फ़ोटो जोड़ें';

  @override
  String get marketPhotoType => '8 MB तक की JPEG, PNG या WebP फ़ोटो चुनें।';

  @override
  String get marketSendComplaint => 'सपोर्ट को भेजें';

  @override
  String get marketComplaintSent =>
      'भेज दिया गया। हमारी सपोर्ट टीम यहाँ जवाब देगी।';

  @override
  String get marketComplaintOpen => 'भेजी गई';

  @override
  String get marketComplaintInReview => 'जाँच हो रही है';

  @override
  String get marketComplaintWaiting => 'आपके जवाब का इंतज़ार';

  @override
  String get marketComplaintResolved => 'सुलझ गई';

  @override
  String get marketComplaintRejected => 'बिना रिफ़ंड बंद';

  @override
  String marketDecisionRefund(String amount) {
    return '$amount रिफ़ंड हुआ';
  }

  @override
  String marketDecisionPartial(String amount) {
    return 'आंशिक रिफ़ंड: $amount';
  }

  @override
  String marketDecisionCompensation(String amount) {
    return 'मुआवज़ा: $amount';
  }

  @override
  String get marketDecisionNone => 'कोई रिफ़ंड नहीं';

  @override
  String get marketDecisionToPayment => 'आपके पेमेंट के तरीके में वापस';

  @override
  String get marketDecisionToWallet => 'आपके वॉलेट में जोड़ा गया';

  @override
  String marketDecisionToCoupon(String code) {
    return 'कूपन के रूप में: $code';
  }

  @override
  String get marketWriteToSupport => 'सपोर्ट को लिखें';

  @override
  String get marketSupport => 'सपोर्ट';

  @override
  String get marketYou => 'आप';

  @override
  String get marketComplaintClosed => 'यह शिकायत बंद हो चुकी है।';

  @override
  String get marketWallet => 'वॉलेट';

  @override
  String get marketWalletBalance => 'आपका बैलेंस';

  @override
  String get marketWalletNote =>
      'इसे अपने अगले ऑर्डर पर इस्तेमाल करें। इसे कैश में नहीं निकाला जा सकता।';

  @override
  String get marketWalletEmpty =>
      'रिफ़ंड और सपोर्ट से मिला क्रेडिट यहाँ दिखता है।';

  @override
  String marketClubJoinWith(String price) {
    return 'जुड़ें · $price';
  }

  @override
  String get marketClubPerMonth => 'महीने का';

  @override
  String get marketClubPerYear => 'साल का';

  @override
  String marketClubActiveUntil(String date) {
    return '$date तक सदस्य';
  }

  @override
  String marketClubSaved(String amount) {
    return 'अब तक बचत: $amount';
  }

  @override
  String get marketClubWaiting =>
      'पेमेंट का इंतज़ार है। पुष्टि होते ही आपकी मेंबरशिप शुरू होगी।';

  @override
  String get marketClubPayAgain => 'पेमेंट नहीं हो सका। फिर कोशिश करें।';

  @override
  String get marketClubNoRenew =>
      'हर अवधि का पेमेंट अलग होता है; कुछ भी अपने-आप रिन्यू नहीं होता।';

  @override
  String get marketClubJoined => 'क्लब में आपका स्वागत है।';

  @override
  String get marketClubNone => 'इस ऐप में अभी कोई क्लब नहीं है।';

  @override
  String get tabSearch => 'खोज';

  @override
  String get tabOrders => 'ऑर्डर';

  @override
  String get tabClub => 'क्लब';

  @override
  String get marketSearchStart =>
      'कोई रेस्टोरेंट, डिश या शॉप की कोई चीज़ खोजें।';

  @override
  String get marketSearchTry => 'इनसे शुरू करें';

  @override
  String get marketSearchPlaces => 'जगहें';

  @override
  String get marketSearchItems => 'डिश और प्रोडक्ट';

  @override
  String marketSearchNone(String query) {
    return '“$query” के लिए कुछ नहीं मिला।';
  }

  @override
  String get marketListEmptyTitle => 'अभी आपके आस-पास कुछ नहीं';

  @override
  String get marketListEmptyMessage =>
      'कोई दूसरा पता आज़माएँ, या होम पर सब कुछ देखें।';

  @override
  String get tabVendor => 'मेरा स्टोर';

  @override
  String get tabVendorStock => 'स्टॉक';

  @override
  String get notVendorTitle => 'स्टोर के स्टाफ़ के लिए';

  @override
  String get notVendorMessage =>
      'उस नंबर या ईमेल से साइन इन करें जिससे ऐप के मालिक ने आपको जोड़ा है।';

  @override
  String get vendorLater => 'बाद में';

  @override
  String get vendorPaused => 'रुका हुआ: ऑर्डर नहीं ले रहे';

  @override
  String get vendorPauseUntilBack => 'जब तक मैं दोबारा ऑर्डर लेना शुरू न करूँ';

  @override
  String get vendorPauseNote => 'बाद के लिए ऑर्डर अब भी आएँगे।';

  @override
  String get vendorNoOrdersMessage => 'नए ऑर्डर आवाज़ के साथ यहाँ दिखते हैं।';

  @override
  String vendorItems(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count आइटम',
      one: '$count आइटम',
    );
    return '$_temp0';
  }

  @override
  String get vendorItemsTitle => 'आइटम';

  @override
  String vendorFor(String time) {
    return '$time के लिए';
  }

  @override
  String vendorCollect(String amount) {
    return '$amount कैश लें';
  }

  @override
  String get vendorCustomerNotes => 'ग्राहक के नोट';

  @override
  String get vendorDeliverTo => 'डिलीवरी का पता';

  @override
  String get vendorNoContact =>
      'ग्राहक से जुड़ी किसी भी बात के लिए ऐप के सपोर्ट को लिखें।';

  @override
  String get vendorRejectOutsideArea => 'हमारे डिलीवरी इलाके से बाहर';

  @override
  String get vendorHandToDriver => 'हमारे ड्राइवर को दिया';

  @override
  String get vendorMarkDelivered => 'डिलीवर हो गया';

  @override
  String get vendorHandToCustomer => 'ग्राहक ने खुद ले लिया';

  @override
  String get vendorHandedOver => 'ऑर्डर अपडेट हुआ';

  @override
  String get vendorPickupCodeTitle => 'ग्राहक का कोड';

  @override
  String get vendorPickupCode => '4 अंकों का कोड';

  @override
  String get vendorStockSearch => 'आइटम खोजें';

  @override
  String get vendorOutOfStockOnly => 'सिर्फ़ स्टॉक खत्म वाले';

  @override
  String get vendorOutOfStock => 'स्टॉक खत्म';

  @override
  String get vendorStockEmpty => 'कोई आइटम नहीं मिला';

  @override
  String get vendorPickItems => 'आइटम चुनें';

  @override
  String get vendorPickAgain => 'चुना हुआ सामान बदलें';

  @override
  String get vendorPicked => 'ले लिया';

  @override
  String get vendorSubstituted => 'बदला गया';

  @override
  String get vendorMissing => 'नहीं मिला';

  @override
  String get vendorPickedCount => 'कितने';

  @override
  String vendorPickedWeight(String unit) {
    return '$unit में वज़न';
  }

  @override
  String vendorWeightTolerance(int percent) {
    return 'ऑर्डर से $percent% तक ज़्यादा';
  }

  @override
  String get vendorIfMissingSimilar => 'न हो तो: मिलती-जुलती चीज़';

  @override
  String get vendorIfMissingChosen => 'न हो तो: ग्राहक की चुनी चीज़';

  @override
  String get vendorIfMissingRemove => 'न हो तो: छोड़ दें';

  @override
  String get vendorBringChosen => 'ग्राहक की चुनी चीज़ लाएँ।';

  @override
  String get vendorChooseSubstitute => 'आइटम चुनें';

  @override
  String get vendorChangeSubstitute => 'बदलें';

  @override
  String get vendorPickSave => 'चुनाव सेव करें';

  @override
  String get vendorPickSaved => 'चुनाव सेव हो गया';

  @override
  String vendorPickNeedsAmount(String item) {
    return 'दर्ज करें कि आपने $item कितना लिया।';
  }

  @override
  String vendorPickNeedsSubstitute(String item) {
    return 'चुनें कि $item की जगह आप क्या ला रहे हैं।';
  }

  @override
  String vendorLinePicked(String amount) {
    return '$amount लिया';
  }

  @override
  String vendorLineSubstituted(String item) {
    return 'इसकी जगह: $item';
  }

  @override
  String get vendorStatementsTitle => 'स्टेटमेंट';

  @override
  String get vendorPreviousMonth => 'पिछला महीना';

  @override
  String get vendorNextMonth => 'अगला महीना';

  @override
  String vendorStatementOrders(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count ऑर्डर',
      one: '$count ऑर्डर',
    );
    return '$_temp0';
  }

  @override
  String get vendorStatementEarns => 'आपकी कमाई';

  @override
  String get vendorStatementCommission => 'ऐप का कमीशन';

  @override
  String get vendorStatementDue => 'आपको मिलने वाली राशि';

  @override
  String get vendorStatementYouOwe => 'आप पर ऐप का बकाया';

  @override
  String get vendorStatementEmpty => 'इस महीने कोई डिलीवर ऑर्डर नहीं';

  @override
  String get vendorStatementOrdersTitle => 'ऑर्डर';

  @override
  String vendorStatementDueEach(String amount) {
    return 'आपको $amount';
  }

  @override
  String get vendorStatementAdjustments => 'रिफ़ंड और मुआवज़े';

  @override
  String vendorAdjustmentRefund(String reference) {
    return '$reference पर रिफ़ंड';
  }

  @override
  String vendorAdjustmentCompensation(String reference) {
    return '$reference पर मुआवज़ा';
  }

  @override
  String get vendorPaidByYou => 'आपने चुकाया';

  @override
  String get vendorPaidByApp => 'ऐप ने चुकाया';

  @override
  String get vendorComplaintsTitle => 'शिकायतें';

  @override
  String get vendorComplaintsEmptyTitle => 'कोई शिकायत नहीं';

  @override
  String get vendorComplaintsEmptyMessage =>
      'ऐप का सपोर्ट जो शिकायतें आपसे शेयर करता है, वे यहाँ दिखती हैं।';

  @override
  String vendorComplaintOrder(String reference) {
    return 'ऑर्डर $reference';
  }

  @override
  String get schoolInStaffAppTitle => 'आपका काम स्टाफ़ ऐप में है';

  @override
  String get schoolInStaffAppMessage =>
      'स्कूल के टीचर और स्टाफ़ उसका स्टाफ़ ऐप इस्तेमाल करते हैं। उसमें इसी नंबर से साइन इन करें।';

  @override
  String get staffAppOnlyMessage =>
      'यह ऐप स्कूल के टीचरों और स्टाफ़ के लिए है। छात्र और अभिभावक स्कूल का मुख्य ऐप इस्तेमाल करते हैं।';

  @override
  String get teacherAppOnly => 'अकादमी के टीचरों के लिए';

  @override
  String get teacherAppOnlyMessage =>
      'यह ऐप अकादमी के टीचरों के लिए है। छात्र अकादमी के मुख्य ऐप में पढ़ते हैं।';

  @override
  String marketLateShort(int minutes) {
    return '~$minutes मिनट की देरी';
  }

  @override
  String marketLateBanner(int minutes, String reason) {
    return 'लगभग $minutes मिनट की देरी: $reason';
  }

  @override
  String get marketLateIncluded => 'डिलीवरी और पिकअप के समय में यह शामिल है।';

  @override
  String get marketLateDemand => 'ज़्यादा माँग';

  @override
  String get marketLateCouriers => 'कम राइडर';

  @override
  String get marketLateWeather => 'मौसम';

  @override
  String get vendorLate => 'देरी हो रही है';

  @override
  String get vendorLateTitle => 'देरी हो रही है?';

  @override
  String get vendorLateText =>
      'ऑर्डर लेते रहें और ग्राहकों को बताएँ कि ज़्यादा समय लगेगा। उनके डिलीवरी और पिकअप के समय में अतिरिक्त मिनट शामिल होंगे।';

  @override
  String get vendorLateMinutes => 'अतिरिक्त समय';

  @override
  String vendorLateExtra(int minutes) {
    return '+$minutes मिनट';
  }

  @override
  String get vendorLateReason => 'क्यों';

  @override
  String get vendorLateDemand => 'ज़्यादा माँग';

  @override
  String get vendorLateCouriers => 'कम राइडर';

  @override
  String get vendorLateWeather => 'मौसम';

  @override
  String get vendorLateOther => 'कुछ और';

  @override
  String get vendorLateNote => 'आपके शब्द (ग्राहक इन्हें देखते हैं)';

  @override
  String get vendorLateFor => 'कितनी देर';

  @override
  String vendorLateForMinutes(int minutes) {
    return '$minutes मिनट';
  }

  @override
  String vendorLateForHours(int hours) {
    String _temp0 = intl.Intl.pluralLogic(
      hours,
      locale: localeName,
      other: '$hours घंटे',
      one: '$hours घंटा',
    );
    return '$_temp0';
  }

  @override
  String get vendorLateUntilEnd => 'जब तक मैं खत्म न करूँ';

  @override
  String get vendorLateSet => 'ग्राहकों को बताएँ';

  @override
  String get vendorLateEnd => 'देरी खत्म करें';

  @override
  String vendorLateUntil(String time) {
    return '$time तक';
  }

  @override
  String get vendorHoursTitle => 'समय और छुट्टियाँ';

  @override
  String get vendorHoursNote =>
      'बदलाव तुरंत ऐप में दिखते हैं। ऐप की टीम देखती है कि आपने क्या बदला और उसे वापस कर सकती है।';

  @override
  String get vendorHoursWeek => 'हर हफ़्ते';

  @override
  String get vendorHoursHint =>
      'दिन में दो अवधि तक। जिस दिन समय नहीं, वह दिन बंद है; खुलने से पहले बंद होने वाला समय आधी रात के बाद तक चलता है।';

  @override
  String get vendorHoursClosed => 'बंद';

  @override
  String get vendorHoursAdd => 'समय जोड़ें';

  @override
  String get vendorHoursRemove => 'हटाएँ';

  @override
  String get vendorPrepTitle => 'तैयारी का समय';

  @override
  String get vendorPrepHint =>
      'एक ऑर्डर में आम तौर पर कितना समय लगता है। ग्राहकों के डिलीवरी और पिकअप के समय इसी से शुरू होते हैं।';

  @override
  String get vendorDaysOff => 'छुट्टी के दिन';

  @override
  String get vendorDaysOffHint =>
      'त्योहार और दूसरे दिन जब आप पूरे दिन बंद रहते हैं। ग्राहकों को आप बंद दिखते हैं, और यह भी कि आप कब खुलेंगे।';

  @override
  String get vendorDaysOffNone => 'कोई आने वाली छुट्टी नहीं।';

  @override
  String get vendorDaysOffAdd => 'छुट्टी के दिन जोड़ें';

  @override
  String get vendorHoursSave => 'सेव करें';

  @override
  String get vendorHoursSaved => 'सेव हो गया। ग्राहक अब इसे देख सकते हैं।';

  @override
  String get signInWithUsername => 'यूज़रनेम';

  @override
  String get username => 'यूज़रनेम';

  @override
  String get usernameHint =>
      '3 से 30 अक्षर, अंक, डॉट या अंडरस्कोर, पहला अक्षर कोई लेटर हो।';

  @override
  String get enterUsername =>
      '3 से 30 अक्षर, अंक, डॉट या अंडरस्कोर वाला यूज़रनेम चुनें, जो किसी लेटर से शुरू हो।';

  @override
  String get signInIntroPasswordStudio => 'अपने पासवर्ड से साइन इन करें।';

  @override
  String get forgotPasswordTitle => 'पासवर्ड भूल गए?';

  @override
  String get forgotPasswordIntro =>
      'अपने अकाउंट का ईमेल पता या फ़ोन नंबर डालें। नया पासवर्ड बनाने के लिए हम आपको कोड भेजेंगे।';

  @override
  String get newPasswordTitle => 'नया पासवर्ड चुनें';

  @override
  String get newPassword => 'नया पासवर्ड';

  @override
  String get confirmPassword => 'पासवर्ड दोबारा लिखें';

  @override
  String get passwordsDontMatch => 'पासवर्ड मेल नहीं खाते।';

  @override
  String get saveAndSignIn => 'सेव करें और साइन इन करें';

  @override
  String get signInWithCodeInstead => 'इसकी जगह कोड से साइन इन करें';

  @override
  String get signInWithPasswordInstead => 'अपने पासवर्ड से साइन इन करें';

  @override
  String get createAnAccount => 'अकाउंट बनाएँ';

  @override
  String get newHereQuestion => 'नए हैं?';

  @override
  String get createAccountIntroCode =>
      'आपका फ़ोन नंबर या ईमेल पता जाँचने के लिए हम कोड भेजेंगे, फिर आप अपना पासवर्ड चुनें।';

  @override
  String get changePassword => 'पासवर्ड बदलें';

  @override
  String get currentPassword => 'मौजूदा पासवर्ड';

  @override
  String get enterCurrentPassword => 'अपना मौजूदा पासवर्ड डालें।';

  @override
  String get passwordChanged =>
      'आपका पासवर्ड बदल गया। आपके दूसरे फ़ोन साइन आउट कर दिए गए।';

  @override
  String get showPassword => 'पासवर्ड दिखाएँ';

  @override
  String get hidePassword => 'पासवर्ड छिपाएँ';

  @override
  String newPasswordIntro(int min) {
    return 'कम से कम $min अक्षर लिखें। आपके दूसरे फ़ोन साइन आउट हो जाएँगे।';
  }

  @override
  String passwordTooShort(int min) {
    return 'कम से कम $min अक्षर';
  }

  @override
  String get accountMemberCard => 'मेंबरशिप कार्ड';

  @override
  String accountPointsWorth(String value) {
    return 'कीमत $value';
  }

  @override
  String accountPointsToUse(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'बस $count पॉइंट और, फिर आप इन्हें इस्तेमाल कर सकेंगे',
      one: 'बस $count पॉइंट और, फिर आप इन्हें इस्तेमाल कर सकेंगे',
    );
    return '$_temp0';
  }

  @override
  String studioGreetingMorning(String name) {
    return 'सुप्रभात, $name';
  }

  @override
  String studioGreetingEvening(String name) {
    return 'शुभ संध्या, $name';
  }

  @override
  String get studioGreetingMorningAlone => 'सुप्रभात';

  @override
  String get studioGreetingEveningAlone => 'शुभ संध्या';

  @override
  String learningLessonOf(int current, int total) {
    return 'जारी · लेसन $current/$total';
  }

  @override
  String learningMinutesLeft(int minutes) {
    return '$minutes मिनट बाकी';
  }

  @override
  String get learningStreakTitle => 'सीखने की स्ट्रीक';

  @override
  String learningStreakDays(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'दिन',
      one: 'दिन',
    );
    return '$_temp0';
  }

  @override
  String get learningLiveTitle => 'लाइव क्लास';

  @override
  String learningLiveNow(String time) {
    return 'अभी · $time';
  }

  @override
  String learningLiveInMinutes(int minutes, String time) {
    return '$minutes मिनट में · $time';
  }

  @override
  String learningLiveInHours(int hours, String time) {
    return '$hours घंटे में · $time';
  }

  @override
  String learningLiveOn(String day, String time) {
    return '$day · $time';
  }

  @override
  String get learningWeekTitle => 'इस हफ़्ते';

  @override
  String learningWeekUp(int percent) {
    return 'पिछले हफ़्ते से +$percent%';
  }

  @override
  String learningWeekDown(int percent) {
    return 'पिछले हफ़्ते से −$percent%';
  }

  @override
  String learningHoursMinutes(int hours, int minutes) {
    return '$hours घं $minutes मि';
  }

  @override
  String learningMinutesOnly(int minutes) {
    return '$minutes मिनट';
  }

  @override
  String learningLessonShort(int current, int total) {
    return 'लेसन $current/$total';
  }

  @override
  String learningLiveAt(String time) {
    return '$time बजे लाइव';
  }

  @override
  String get learningLiveNowShort => 'अभी लाइव';

  @override
  String get learningStreakShort => 'स्ट्रीक';

  @override
  String itemRating(String rating) {
    return '5 में से $rating रेटिंग';
  }

  @override
  String get exploreSearchHint => 'कोर्स, स्किल या टीचर';

  @override
  String get freeCourses => 'मुफ़्त';

  @override
  String get courseBadgeNew => 'नया';

  @override
  String get courseBadgeBestseller => 'बेस्टसेलर';

  @override
  String get certifiedCertificate => 'प्रमाणित सर्टिफ़िकेट';

  @override
  String get aboutCourse => 'कोर्स के बारे में';

  @override
  String get courseQuestions => 'सवाल';

  @override
  String saveShare(int percent) {
    return '$percent% बचाएँ';
  }

  @override
  String get joinNow => 'अभी जुड़ें';

  @override
  String lessonsDoneOf(int done, int total) {
    return '$total में से $done';
  }

  @override
  String certificatesCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count सर्टिफ़िकेट',
      one: '$count सर्टिफ़िकेट',
    );
    return '$_temp0';
  }

  @override
  String get certificatesReady => 'डाउनलोड के लिए तैयार';

  @override
  String get myCoursesLearning => 'जारी';

  @override
  String get myCoursesFinished => 'पूरे हुए';

  @override
  String get myCoursesSaved => 'सेव किए गए';

  @override
  String statCourses(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'कोर्स',
      one: 'कोर्स',
    );
    return '$_temp0';
  }

  @override
  String statCertificates(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'सर्टिफ़िकेट',
      one: 'सर्टिफ़िकेट',
    );
    return '$_temp0';
  }

  @override
  String statHours(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'घंटे',
      one: 'घंटा',
    );
    return '$_temp0';
  }

  @override
  String get darkModeSwitch => 'डार्क मोड';

  @override
  String get lessonFiles => 'फ़ाइलें';

  @override
  String get lessonOverview => 'एक नज़र में';

  @override
  String get upNext => 'आगे';

  @override
  String get quizOpensAfter => 'इस लेसन के बाद खुलता है';

  @override
  String get signInPhoneTitle => 'अपने फ़ोन से साइन इन करें';

  @override
  String get signInEmailTitle => 'अपने ईमेल से साइन इन करें';

  @override
  String get signInCodeNote =>
      'साइन इन के लिए हम आपको कोड भेजते हैं, पासवर्ड नहीं चाहिए।';

  @override
  String get newAccountShort => 'नया अकाउंट';

  @override
  String get signInCodeShort => 'कोड';

  @override
  String get emailShort => 'ईमेल';

  @override
  String get verificationCodeTitle => 'वेरिफ़िकेशन कोड';

  @override
  String codeSentDigits(int count, String number) {
    return 'हमने $number पर $count अंकों का कोड भेजा है';
  }

  @override
  String get didntGetCode => 'कोड नहीं मिला?';

  @override
  String get resendCode => 'दोबारा भेजें';

  @override
  String get confirmAndSignIn => 'पुष्टि करें और साइन इन करें';

  @override
  String get courseCartTitle => 'कार्ट';

  @override
  String courseCartCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count कोर्स',
      one: '$count कोर्स',
    );
    return '$_temp0';
  }

  @override
  String get courseCartEmpty => 'आपके चुने कोर्स यहाँ दिखते हैं।';

  @override
  String get subtotalShort => 'सबटोटल';

  @override
  String payAmountSecurely(String amount) {
    return 'सुरक्षित तरीके से $amount का पेमेंट करें';
  }

  @override
  String get cardAtCheckout => 'आपका कार्ड सुरक्षित चेकआउट पर डाला जाता है';

  @override
  String get chooseCard => 'कार्ड चुनें';

  @override
  String get anotherCard => 'चेकआउट पर कोई दूसरा कार्ड';

  @override
  String get webPageMediaRefused =>
      'इस पेज को कैमरा और माइक्रोफ़ोन इस्तेमाल करने देने के लिए अपने फ़ोन की सेटिंग में अनुमति दें।';

  @override
  String get launchWelcome => 'स्वागत है';

  @override
  String liveOrderPlaced(String place) {
    return 'आपका ऑर्डर $place के पास है';
  }

  @override
  String liveOrderCooking(String place, String dish) {
    return '$place आपका $dish तैयार कर रहा है';
  }

  @override
  String liveOrderReady(String dish) {
    return 'आपका $dish राइडर के लिए तैयार है';
  }

  @override
  String liveOrderOnTheWay(String dish) {
    return 'आपका $dish रास्ते में है';
  }

  @override
  String liveOrderPicking(String place) {
    return '$place आपका ऑर्डर तैयार कर रहा है';
  }

  @override
  String liveMarketReady(String place) {
    return '$place से आपका ऑर्डर तैयार है';
  }

  @override
  String liveMarketOnTheWay(String place) {
    return '$place से आपका ऑर्डर रास्ते में है';
  }

  @override
  String get liveOrderMin => 'मिनट';

  @override
  String marketMinutes(String min) {
    return '$min मिनट';
  }

  @override
  String studioTrackWaiting(String reference) {
    return '$reference को राइडर का इंतज़ार है';
  }

  @override
  String studioTrackAssigned(String reference) {
    return '$reference को राइडर मिल गया';
  }

  @override
  String studioTrackPickedUp(String reference) {
    return '$reference उठा लिया गया';
  }

  @override
  String studioTrackOnTheWay(String reference) {
    return '$reference रास्ते में है';
  }

  @override
  String studioTrackBringing(String courier, String place) {
    return '$courier इसे $place ले जा रहे हैं';
  }

  @override
  String studioTrackTo(String place) {
    return '$place तक';
  }

  @override
  String get studioTrackButton => 'ट्रैक करें';

  @override
  String studioRideArriving(int minutes) {
    return '$minutes मिनट में पहुँचेगा';
  }

  @override
  String get studioRideComing => 'आपका ड्राइवर आ रहा है';

  @override
  String get studioRideHere => 'आपका ड्राइवर पहुँच गया';

  @override
  String studioRideOnBoard(String place) {
    return '$place के रास्ते में';
  }

  @override
  String get studioRideSearching => 'आपका ड्राइवर ढूँढा जा रहा है';

  @override
  String studioRideCall(String name) {
    return '$name को कॉल करें';
  }

  @override
  String studioSchoolMorning(String name) {
    return 'सुप्रभात,\n$name का परिवार';
  }

  @override
  String studioSchoolEvening(String name) {
    return 'शुभ संध्या,\n$name का परिवार';
  }

  @override
  String studioSchoolCheckedIn(String name, String time) {
    return '$name ने $time पर चेक-इन किया';
  }

  @override
  String studioSchoolLeft(String name, String time) {
    return '$name $time पर निकले';
  }

  @override
  String studioSchoolNotYet(String name) {
    return '$name अभी स्कूल नहीं पहुँचे';
  }

  @override
  String studioSchoolAway(String name) {
    return '$name आज नहीं आए';
  }

  @override
  String get studioSchoolOnTime => 'समय पर · गेट';

  @override
  String get studioSchoolLate => 'देर से · गेट';

  @override
  String studioSchoolNow(String subject, String teacher) {
    return 'अभी · $teacher के साथ $subject';
  }

  @override
  String studioSchoolNowAlone(String subject) {
    return 'अभी · $subject';
  }

  @override
  String studioSchoolNext(String subject, String time) {
    return 'आगे: $time बजे $subject';
  }

  @override
  String studioSchoolFirst(String subject, String time) {
    return 'पहला · $time बजे $subject';
  }

  @override
  String get studioSchoolLastLesson => 'दिन का आखिरी पीरियड';

  @override
  String get studioSchoolLessonsOver => 'आज के पीरियड खत्म हो गए';

  @override
  String studioSchoolLessonsEnded(String time) {
    return 'आखिरी पीरियड $time बजे खत्म हुआ';
  }

  @override
  String studioSchoolBusLeaves(String time) {
    return 'घर की बस $time बजे निकलेगी';
  }

  @override
  String studioSchoolBusComing(String minutes) {
    return 'बस रास्ते में · $minutes मिनट';
  }

  @override
  String studioSchoolBusRoute(String route, String stop) {
    return '$route · $stop स्टॉप';
  }

  @override
  String studioSchoolOnBus(String name) {
    return '$name बस में है';
  }

  @override
  String get studioSchoolFollowBus => 'बस को ट्रैक करें';

  @override
  String get studioSchoolMinutes => 'मिनट';

  @override
  String get studioSchoolDayOff => 'आज स्कूल बंद है';

  @override
  String get travelTabExplore => 'एक्सप्लोर';

  @override
  String get travelTabStays => 'होटल स्टे';

  @override
  String get travelTabFlights => 'फ़्लाइट';

  @override
  String get travelTabTrips => 'ट्रिप';

  @override
  String get travelTabSaved => 'सेव किए';

  @override
  String get travelTabBookings => 'बुकिंग';

  @override
  String get travelTabAlerts => 'अलर्ट';

  @override
  String get travelTabSearch => 'खोजें';

  @override
  String get travelTabHelp => 'मदद';

  @override
  String get travelMorning => 'सुप्रभात';

  @override
  String get travelAfternoon => 'नमस्कार';

  @override
  String get travelEvening => 'शुभ संध्या';

  @override
  String travelGreeting(String part, String name) {
    return '$part, $name';
  }

  @override
  String get travelExploreTitle => 'अगली कहानी कहाँ से शुरू होगी?';

  @override
  String get travelHeroPhoto => 'घूमने की जगह';

  @override
  String get travelStayFlight => 'स्टे + फ़्लाइट';

  @override
  String get travelFrom => 'कहाँ से';

  @override
  String get travelTo => 'कहाँ तक';

  @override
  String get travelWhereTo => 'कहाँ जाना है?';

  @override
  String get travelAnywhere => 'कहीं भी';

  @override
  String get travelDates => 'तारीखें';

  @override
  String travelDatesNights(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'तारीखें · $count रातें',
      one: 'तारीखें · $count रात',
    );
    return '$_temp0';
  }

  @override
  String get travelTravellers => 'यात्री';

  @override
  String get travelGuestsLabel => 'मेहमान';

  @override
  String get travelRoomsLabel => 'कमरे';

  @override
  String get travelTravellersLabel => 'यात्री';

  @override
  String get travelPeopleLabel => 'लोग';

  @override
  String get travelNightsLabel => 'रातें';

  @override
  String get travelFindTrip => 'मेरी ट्रिप खोजें';

  @override
  String get travelSearchStays => 'होटल खोजें';

  @override
  String get travelSearchFlights => 'फ़्लाइट खोजें';

  @override
  String get travelTogether => 'फ़्लाइट + होटल साथ में';

  @override
  String get travelOneBooking => 'एक बुकिंग, एक कीमत';

  @override
  String get travelTrending => 'इस महीने ट्रेंड में';

  @override
  String get travelSeeAll => 'सभी देखें';

  @override
  String travelTripFrom(String price) {
    return 'स्टे + फ़्लाइट $price से';
  }

  @override
  String travelNightFrom(String price) {
    return '$price प्रति रात से होटल';
  }

  @override
  String travelHotelsCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count होटल',
      one: '$count होटल',
    );
    return '$_temp0';
  }

  @override
  String travelAlertDropped(String route, String amount) {
    return '$route पर $amount सस्ता हुआ';
  }

  @override
  String travelAlertNow(String price) {
    return 'आपका अलर्ट · अब $price से';
  }

  @override
  String get travelPriceAlerts => 'प्राइस अलर्ट';

  @override
  String get travelMember => 'सदस्य';

  @override
  String travelMemberPrices(int percent) {
    return 'मेंबर कीमत · −$percent%';
  }

  @override
  String travelMemberOff(int percent) {
    return 'मेंबर कीमत · −$percent%';
  }

  @override
  String get travelMemberPrice => 'मेंबर कीमत';

  @override
  String get travelStaysTitle => 'ऐसी जगह ठहरें';

  @override
  String get travelStaysTitleEnd => 'जो याद रह जाए।';

  @override
  String get travelFlightsTitle => 'पूरा आसमान,';

  @override
  String get travelFlightsTitleEnd => 'एक ही खोज में।';

  @override
  String get travelAll => 'सभी';

  @override
  String travelFeaturedIn(String city) {
    return 'खास · $city';
  }

  @override
  String travelPerNight(String price) {
    return '$price / रात';
  }

  @override
  String get travelReturn => 'आना-जाना';

  @override
  String get travelOneWay => 'एक तरफ़';

  @override
  String get travelDepart => 'रवानगी';

  @override
  String get travelSwap => 'अदला-बदली';

  @override
  String get travelDirectOnly => 'सिर्फ़ डायरेक्ट';

  @override
  String travelAdults(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count वयस्क',
      one: '$count वयस्क',
    );
    return '$_temp0';
  }

  @override
  String travelAdultsEconomy(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count वयस्क · इकोनॉमी',
      one: '$count वयस्क · इकोनॉमी',
    );
    return '$_temp0';
  }

  @override
  String travelGuests(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count मेहमान',
      one: '$count मेहमान',
    );
    return '$_temp0';
  }

  @override
  String travelRooms(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count कमरे',
      one: '$count कमरा',
    );
    return '$_temp0';
  }

  @override
  String travelGuestsRooms(int guests, int rooms) {
    String _temp0 = intl.Intl.pluralLogic(
      rooms,
      locale: localeName,
      other: '$guests · $rooms कमरे',
      one: '$guests · $rooms कमरा',
    );
    return '$_temp0';
  }

  @override
  String travelPeople(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count लोग',
      one: '$count व्यक्ति',
    );
    return '$_temp0';
  }

  @override
  String travelTravellersCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count यात्री',
      one: '$count यात्री',
    );
    return '$_temp0';
  }

  @override
  String travelNights(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count रातें',
      one: '$count रात',
    );
    return '$_temp0';
  }

  @override
  String get travelPickDates => 'कीमतें देखने के लिए अपनी तारीखें चुनें।';

  @override
  String get travelLess => 'कम करें';

  @override
  String get travelMore => 'बढ़ाएँ';

  @override
  String get travelDone => 'हो गया';

  @override
  String get travelChoose => 'चुनें';

  @override
  String get travelSearchPlaces => 'शहर या एयरपोर्ट';

  @override
  String get travelNoPlaces => 'कुछ नहीं मिला। कोई दूसरा नाम आज़माएँ।';

  @override
  String get travelAmenityPool => 'पूल';

  @override
  String get travelAmenitySpa => 'स्पा';

  @override
  String get travelAmenityWifi => 'मुफ़्त Wi-Fi';

  @override
  String get travelAmenityBreakfast => 'नाश्ता';

  @override
  String get travelAmenityShuttle => 'एयरपोर्ट शटल';

  @override
  String get travelAmenityGym => 'जिम';

  @override
  String get travelAmenityParking => 'पार्किंग';

  @override
  String get travelAmenityBeach => 'बीच';

  @override
  String get travelAmenityRestaurant => 'रेस्टोरेंट';

  @override
  String get travelAmenityBar => 'बार';

  @override
  String get travelAmenityAirConditioning => 'एयर कंडीशनिंग';

  @override
  String get travelAmenityFamily => 'फ़ैमिली रूम';

  @override
  String get travelAmenityPets => 'पालतू जानवर ला सकते हैं';

  @override
  String get travelAmenityAccessible => 'व्हीलचेयर सुलभ';

  @override
  String get travelAmenityKitchen => 'किचन';

  @override
  String get travelAmenityView => 'व्यू';

  @override
  String get travelKindResort => 'रिज़ॉर्ट';

  @override
  String get travelKindBoutique => 'बुटीक होटल';

  @override
  String get travelKindApartments => 'अपार्टमेंट';

  @override
  String get travelKindVilla => 'विला';

  @override
  String get travelKindHostel => 'हॉस्टल';

  @override
  String get travelKindGuesthouse => 'गेस्टहाउस';

  @override
  String get travelKindHotel => 'होटल';

  @override
  String get travelBoardBreakfast => 'नाश्ता शामिल';

  @override
  String get travelBoardHalf => 'हाफ़ बोर्ड';

  @override
  String get travelBoardFull => 'फ़ुल बोर्ड';

  @override
  String get travelBoardAll => 'सब कुछ शामिल';

  @override
  String get travelBoardRoomOnly => 'सिर्फ़ कमरा';

  @override
  String get travelStatusOnTime => 'समय पर';

  @override
  String get travelStatusDelayed => 'लेट';

  @override
  String get travelStatusBoarding => 'बोर्डिंग';

  @override
  String get travelStatusDeparted => 'रवाना हो गई';

  @override
  String get travelStatusLanded => 'उतर गई';

  @override
  String get travelStatusCancelled => 'रद्द';

  @override
  String get travelStatusScheduled => 'तय समय पर';

  @override
  String get travelRequestLate => 'देर से आना';

  @override
  String get travelRequestEarly => 'जल्दी आना';

  @override
  String get travelRequestHighFloor => 'ऊँची मंज़िल';

  @override
  String get travelRequestQuiet => 'शांत कमरा';

  @override
  String get travelRequestPickup => 'एयरपोर्ट पिकअप';

  @override
  String get travelRequestTwin => 'ट्विन बेड';

  @override
  String get travelRequestAccessible => 'व्हीलचेयर सुलभ कमरा';

  @override
  String travelLineNights(int count, String unit) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count रातें × $unit',
      one: '$count रात × $unit',
    );
    return '$_temp0';
  }

  @override
  String travelLineFare(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'किराया · $count यात्री',
      one: 'किराया · $count यात्री',
    );
    return '$_temp0';
  }

  @override
  String get travelLineSeats => 'सीटें';

  @override
  String travelLineBags(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count अतिरिक्त बैग',
      one: '$count अतिरिक्त बैग',
    );
    return '$_temp0';
  }

  @override
  String travelLineMeals(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count मील',
      one: '$count मील',
    );
    return '$_temp0';
  }

  @override
  String get travelLineTransfer => 'एयरपोर्ट ट्रांसफ़र';

  @override
  String get travelLineTaxes => 'टैक्स और शुल्क';

  @override
  String get travelLineMember => 'मेंबर कीमत';

  @override
  String get travelLineBundle => 'स्टे + फ़्लाइट की बचत';

  @override
  String get travelLineChangeFee => 'बदलाव शुल्क';

  @override
  String get travelSaveHotel => 'सेव करें';

  @override
  String get travelUnsave => 'सेव किए से हटाएँ';

  @override
  String get travelScoreExceptional => 'लाजवाब';

  @override
  String get travelScoreSuperb => 'शानदार';

  @override
  String get travelScoreVeryGood => 'बहुत अच्छा';

  @override
  String get travelScoreGood => 'अच्छा';

  @override
  String get travelScorePleasant => 'ठीक-ठाक';

  @override
  String travelReviews(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count रिव्यू',
      one: '$count रिव्यू',
    );
    return '$_temp0';
  }

  @override
  String travelStars(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count स्टार',
      one: '$count स्टार',
    );
    return '$_temp0';
  }

  @override
  String get travelFreeCancellation => 'मुफ़्त कैंसलेशन';

  @override
  String travelNightsTaxes(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count रातें, टैक्स शामिल',
      one: '$count रात, टैक्स शामिल',
    );
    return '$_temp0';
  }

  @override
  String travelNightsAtHotel(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count रातें · होटल पर पेमेंट',
      one: '$count रात · होटल पर पेमेंट',
    );
    return '$_temp0';
  }

  @override
  String get travelANight => 'प्रति रात';

  @override
  String travelStaysCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count होटल',
      one: '$count होटल',
      zero: 'कोई होटल नहीं',
    );
    return '$_temp0';
  }

  @override
  String travelSortedBy(String sort) {
    return '$sort के क्रम में';
  }

  @override
  String get travelSort => 'क्रम';

  @override
  String get travelSortRecommended => 'सुझाए गए';

  @override
  String get travelSortPrice => 'सबसे कम कीमत';

  @override
  String get travelSortScore => 'मेहमानों की रेटिंग';

  @override
  String get travelSortStars => 'स्टार';

  @override
  String get travelSuperbPlus => 'शानदार 9+';

  @override
  String get travelShowMap => 'मैप';

  @override
  String get travelBackToList => 'सूची';

  @override
  String travelMapCount(int count, int nights) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count होटल · $nights रातों का कुल',
      one: '$count होटल · $nights रातों का कुल',
      zero: 'कोई होटल नहीं',
    );
    return '$_temp0';
  }

  @override
  String travelPinNights(String price, int nights) {
    String _temp0 = intl.Intl.pluralLogic(
      nights,
      locale: localeName,
      other: '$price · $nights रातें',
      one: '$price · $nights रात',
    );
    return '$_temp0';
  }

  @override
  String get travelView => 'देखें';

  @override
  String travelPhotosCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count फ़ोटो',
      one: '$count फ़ोटो',
    );
    return '$_temp0';
  }

  @override
  String travelQuoteBy(String name, String stayed) {
    return '$name · $stayed में ठहरे';
  }

  @override
  String get travelOverall => 'कुल';

  @override
  String get travelScoreStaff => 'स्टाफ़';

  @override
  String get travelScoreClean => 'साफ़-सफ़ाई';

  @override
  String get travelScoreLocation => 'लोकेशन';

  @override
  String get travelScoreValue => 'पैसा वसूल';

  @override
  String travelCheckInOut(String checkIn, String checkOut) {
    return 'चेक-इन $checkIn से · चेक-आउट $checkOut तक';
  }

  @override
  String get travelChooseRoom => 'कमरा चुनें';

  @override
  String get travelChooseYourRoom => 'अपना कमरा चुनें';

  @override
  String get travelFromANight => 'से शुरू, प्रति रात';

  @override
  String travelSleeps(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count लोगों के लिए',
      one: '$count व्यक्ति के लिए',
    );
    return '$_temp0';
  }

  @override
  String travelLeftAtPrice(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'इस कीमत पर $count बाकी',
      one: 'इस कीमत पर $count बाकी',
    );
    return '$_temp0';
  }

  @override
  String get travelMostChosen => 'सबसे ज़्यादा चुना गया';

  @override
  String get travelSoldOut => 'आपकी तारीखों के लिए सोल्ड आउट';

  @override
  String get travelNoRooms => 'इन तारीखों के लिए कोई कमरा खुला नहीं है।';

  @override
  String get travelNonRefundable => 'नॉन-रिफ़ंडेबल';

  @override
  String travelFreeCancelUntil(String day) {
    return '$day तक मुफ़्त कैंसलेशन';
  }

  @override
  String get travelPayNowOrAtHotel => 'अभी या होटल पर पेमेंट करें';

  @override
  String get travelPayAtHotel => 'होटल पर पेमेंट करें';

  @override
  String get travelPayNow => 'अभी पेमेंट करें';

  @override
  String get travelReserve => 'रिज़र्व करें';

  @override
  String get travelTotalPrice => 'कुल कीमत';

  @override
  String get travelNoStays => 'कोई होटल नहीं मिला';

  @override
  String get travelNoStaysText => 'दूसरी तारीखें आज़माएँ या फ़िल्टर कम करें।';

  @override
  String get travelNoSaved => 'अभी कुछ सेव नहीं किया';

  @override
  String get travelNoSavedText =>
      'किसी होटल को यहाँ रखने के लिए उसके दिल पर टैप करें।';

  @override
  String get travelSavedSignIn => 'अपने सेव किए होटल देखने के लिए साइन इन करें';

  @override
  String get travelSavedSignInText =>
      'आपके सेव किए होटल हर फ़ोन पर साथ रहते हैं।';

  @override
  String get travelMessageHotel => 'होटल को मैसेज करें';

  @override
  String get travelDirect => 'डायरेक्ट';

  @override
  String travelStops(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count स्टॉप',
      one: '$count स्टॉप',
    );
    return '$_temp0';
  }

  @override
  String travelStopsVia(int count, String via) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count स्टॉप · $via',
      one: '$count स्टॉप · $via',
    );
    return '$_temp0';
  }

  @override
  String travelViaTime(String via, String time) {
    return '$via होकर · $time';
  }

  @override
  String travelDuration(int hours, String minutes) {
    return '$hours घं $minutes मि';
  }

  @override
  String travelBothWays(String stops) {
    return 'दोनों तरफ़ $stops';
  }

  @override
  String get travelCalendar => 'कैलेंडर';

  @override
  String get travelPriceGraph => 'कीमत का ग्राफ़';

  @override
  String travelReturnPricesFor(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count के लिए आने-जाने की कीमतें · इकोनॉमी',
      one: '$count के लिए आने-जाने की कीमतें · इकोनॉमी',
    );
    return '$_temp0';
  }

  @override
  String travelOneWayPricesFor(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count के लिए एक तरफ़ की कीमतें · इकोनॉमी',
      one: '$count के लिए एक तरफ़ की कीमतें · इकोनॉमी',
    );
    return '$_temp0';
  }

  @override
  String get travelPreviousMonth => 'पिछला महीना';

  @override
  String get travelNextMonth => 'अगला महीना';

  @override
  String get travelLowest => 'सबसे कम';

  @override
  String get travelAverage => 'औसत';

  @override
  String get travelHigher => 'ज़्यादा';

  @override
  String travelLeaveInstead(String day, String saving) {
    return 'इसके बजाय $day को निकलें और $saving बचाएँ';
  }

  @override
  String travelSameNights(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'उतनी ही $count रातें',
      one: 'उतनी ही $count रात',
    );
    return '$_temp0';
  }

  @override
  String travelFromPerPerson(String price) {
    return '$price प्रति व्यक्ति से';
  }

  @override
  String get travelShowFlights => 'फ़्लाइट दिखाएँ';

  @override
  String get travelNoFlightsMonth => 'इस महीने कोई फ़्लाइट नहीं';

  @override
  String get travelPricesAre => 'कीमतें';

  @override
  String get travelLow => 'कम';

  @override
  String get travelHigh => 'ज़्यादा';

  @override
  String get travelTypical => 'सामान्य';

  @override
  String get travelForYourDates => 'आपकी तारीखों के लिए';

  @override
  String travelUsually(String from, String to) {
    return 'इन तारीखों के लिए आम तौर पर $from–$to';
  }

  @override
  String get travelBest => 'बेस्ट';

  @override
  String get travelCheapest => 'सबसे सस्ती';

  @override
  String get travelFastest => 'सबसे तेज़';

  @override
  String get travelTrack => 'ट्रैक करें';

  @override
  String get travelTracking => 'कीमत घटने पर हम आपको बताएँगे।';

  @override
  String get travelSignInToWatch => 'कीमतों पर नज़र रखने के लिए साइन इन करें।';

  @override
  String get travelPerPerson => 'प्रति व्यक्ति';

  @override
  String get travelPerPersonReturn => 'प्रति व्यक्ति, आना-जाना';

  @override
  String get travelFreeChanges => 'मुफ़्त बदलाव';

  @override
  String get travelCabinOnly => 'सिर्फ़ केबिन बैग';

  @override
  String travelCabinBag(int kg) {
    return 'केबिन + $kg किग्रा बैग';
  }

  @override
  String get travelNoFlights => 'कोई फ़्लाइट नहीं मिली';

  @override
  String get travelNoFlightsText => 'दूसरी तारीखें या दूसरा एयरपोर्ट आज़माएँ।';

  @override
  String get travelOut => 'जाने की';

  @override
  String get travelWifi => 'Wi-Fi';

  @override
  String get travelMeal => 'खाना';

  @override
  String travelTerminal(String terminal) {
    return 'टर्मिनल $terminal';
  }

  @override
  String get travelChooseFare => 'अपना किराया चुनें';

  @override
  String get travelBestValue => 'सबसे अच्छा सौदा';

  @override
  String travelSeatsLeft(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count सीटें बाकी',
      one: '$count सीट बाकी',
    );
    return '$_temp0';
  }

  @override
  String travelCabinKg(int kg) {
    return 'केबिन बैग $kg किग्रा';
  }

  @override
  String travelBagsKg(int count, int kg) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count चेक-इन बैग · हर एक $kg किग्रा',
      one: '$count चेक-इन बैग · $kg किग्रा',
    );
    return '$_temp0';
  }

  @override
  String get travelNoCheckedBag => 'चेक-इन बैग नहीं';

  @override
  String travelChangeFor(String fee) {
    return '$fee देकर बदलाव';
  }

  @override
  String get travelNoChanges => 'बदलाव नहीं';

  @override
  String get travelFullRefund => 'पूरा रिफ़ंड';

  @override
  String get travelRefundAtFee => 'शुल्क देकर रिफ़ंड';

  @override
  String get travelNoRefund => 'कोई रिफ़ंड नहीं';

  @override
  String get travelAnySeat => 'कोई भी सीट शामिल';

  @override
  String get travelStandardSeat => 'स्टैंडर्ड सीट शामिल';

  @override
  String get travelSeatAtFee => 'सीट के लिए शुल्क';

  @override
  String travelFareTravellers(String fare, int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$fare · $count यात्री',
      one: '$fare · $count यात्री',
    );
    return '$_temp0';
  }

  @override
  String get travelChooseSeats => 'सीटें चुनें';

  @override
  String get travelContinue => 'जारी रखें';

  @override
  String get travelChooseFlightFirst => 'पहले कोई फ़्लाइट चुनें';

  @override
  String travelSeatsOn(String route) {
    return 'सीटें · $route';
  }

  @override
  String get travelSeatsAtAirport =>
      'इस फ़्लाइट में सीटें एयरपोर्ट पर दी जाती हैं';

  @override
  String get travelFree => 'खाली';

  @override
  String get travelTaken => 'भरी हुई';

  @override
  String travelExtraLegroom(String price) {
    return 'ज़्यादा लेगरूम · $price';
  }

  @override
  String travelSeatTaken(String id) {
    return '$id, भरी हुई';
  }

  @override
  String travelSeatExtra(String id) {
    return '$id, ज़्यादा लेगरूम';
  }

  @override
  String travelSeatFee(String price) {
    return 'इस किराए पर सीट चुनने का $price लगता है';
  }

  @override
  String get travelSeatsNext =>
      'आप इसे छोड़ सकते हैं: चेक-इन पर सीटें दी जाती हैं।';

  @override
  String get travelBagsMeals => 'बैग और खाना';

  @override
  String get travelBagsMealsText => 'इन्हें अभी जोड़ें, एयरपोर्ट से सस्ते में।';

  @override
  String get travelExtraBags => 'अतिरिक्त चेक-इन बैग';

  @override
  String travelExtraBagsText(int legs) {
    String _temp0 = intl.Intl.pluralLogic(
      legs,
      locale: localeName,
      other: 'हर फ़्लाइट के लिए, प्रति बैग',
      one: 'इस फ़्लाइट के लिए, प्रति बैग',
    );
    return '$_temp0';
  }

  @override
  String get travelMeals => 'खाना';

  @override
  String travelMealsText(int legs) {
    String _temp0 = intl.Intl.pluralLogic(
      legs,
      locale: localeName,
      other: 'हर फ़्लाइट में गरम खाना',
      one: 'फ़्लाइट में गरम खाना',
    );
    return '$_temp0';
  }

  @override
  String get travelAtAirport => 'एयरपोर्ट पर';

  @override
  String get travelNoTripFlight =>
      'इन तारीखों पर कोई फ़्लाइट नहीं। दूसरी तारीखें आज़माएँ।';

  @override
  String get travelNoTripStay => 'इन तारीखों पर उस शहर में कोई होटल खुला नहीं।';

  @override
  String get travelWatchTrip => 'इस ट्रिप की कीमत पर नज़र रखें';

  @override
  String get travelOnePrice => 'एक कीमत';

  @override
  String travelOnePriceText(int count, int nights) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count यात्री · फ़्लाइट, $nights रात का स्टे और टैक्स',
      one: '$count यात्री · फ़्लाइट, $nights रात का स्टे और टैक्स',
    );
    return '$_temp0';
  }

  @override
  String travelSave(String amount) {
    return '$amount बचाएँ';
  }

  @override
  String get travelChange => 'बदलें';

  @override
  String travelBagIncluded(int kg) {
    return '$kg किग्रा बैग शामिल';
  }

  @override
  String get travelStay => 'स्टे';

  @override
  String get travelTransfer => 'एयरपोर्ट ट्रांसफ़र';

  @override
  String travelTotalFor(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count यात्रियों का कुल',
      one: '$count यात्री का कुल',
    );
    return '$_temp0';
  }

  @override
  String get travelReserveTrip => 'ट्रिप रिज़र्व करें';

  @override
  String get travelConfirmPay => 'पुष्टि करें और पेमेंट करें';

  @override
  String get travelSecureCheckout => 'सुरक्षित चेकआउट';

  @override
  String get travelGuest => 'मेहमान';

  @override
  String get travelTravellersAsPassport => 'यात्री, पासपोर्ट के अनुसार';

  @override
  String get travelSavedTraveller => 'सेव हो गया';

  @override
  String travelFirstName(int n) {
    return 'पहला नाम (यात्री $n)';
  }

  @override
  String get travelLastName => 'उपनाम';

  @override
  String get travelNamesNeeded => 'हर यात्री का नाम डालें।';

  @override
  String get travelAtHotelText =>
      'अभी कुछ नहीं देना। आप होटल पर पेमेंट करेंगे।';

  @override
  String get travelPayNowText => 'आगे आप सुरक्षित पेमेंट पेज पर पेमेंट करेंगे।';

  @override
  String get travelConfirmAtHotel => 'बुकिंग की पुष्टि करें';

  @override
  String travelConfirmAndPay(String total) {
    return 'पुष्टि करें और $total का पेमेंट करें';
  }

  @override
  String get travelTotal => 'कुल';

  @override
  String travelFreeCancelUntilHotel(String day) {
    return '$day तक मुफ़्त कैंसलेशन · पूरा रिफ़ंड';
  }

  @override
  String get travelBooked => 'बुक हो गया। आपकी यात्रा शुभ हो!';

  @override
  String get travelTripsSignIn => 'अपनी ट्रिप देखने के लिए साइन इन करें';

  @override
  String get travelBookingsSignIn => 'अपनी बुकिंग देखने के लिए साइन इन करें';

  @override
  String get travelTripsSignInText =>
      'आपकी बुकिंग, बोर्डिंग पास और बदलाव, एक ही जगह।';

  @override
  String get travelNoTrips => 'अभी कोई ट्रिप नहीं';

  @override
  String get travelNoTripsText => 'बुक करने पर आपकी ट्रिप यहाँ दिखेगी।';

  @override
  String get travelAwaitingPayment => 'पेमेंट का इंतज़ार';

  @override
  String get travelCancelled => 'रद्द हुआ';

  @override
  String get travelCompleted => 'पूरे हुए';

  @override
  String get travelConfirmed => 'कन्फ़र्म';

  @override
  String get travelCheckIn => 'चेक-इन';

  @override
  String get travelBack => 'वापस';

  @override
  String travelTripsUpcoming(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'आपकी अगली ट्रिप · $count आने वाली',
      one: 'आपकी अगली ट्रिप · $count आने वाली',
    );
    return '$_temp0';
  }

  @override
  String get travelManage => 'बुकिंग मैनेज करें';

  @override
  String travelStartsIn(int days, int hours) {
    String _temp0 = intl.Intl.pluralLogic(
      days,
      locale: localeName,
      other: '$days दिन, $hours घंटे में शुरू',
      one: '$days दिन, $hours घंटे में शुरू',
      zero: '$hours घंटे में शुरू',
    );
    return '$_temp0';
  }

  @override
  String travelPayDue(String amount) {
    return '$amount का पेमेंट करें';
  }

  @override
  String get travelReviewStay => 'अपने स्टे का रिव्यू दें';

  @override
  String get travelTerminalLabel => 'टर्मिनल';

  @override
  String get travelGate => 'गेट';

  @override
  String get travelSeatsLabel => 'सीटें';

  @override
  String get travelBoards => 'बोर्डिंग';

  @override
  String get travelBoardingPasses => 'बोर्डिंग पास';

  @override
  String get travelPassesLater => 'ये फ़्लाइट से 48 घंटे पहले खुलते हैं।';

  @override
  String travelPassOf(int n, int total) {
    return '$total में से $n';
  }

  @override
  String travelGateStatus(String gate, String status) {
    return 'गेट $gate · $status';
  }

  @override
  String get travelSeat => 'सीट';

  @override
  String get travelGroup => 'ग्रुप';

  @override
  String get travelPassenger => 'यात्री';

  @override
  String get travelClass => 'किराया';

  @override
  String get travelPassCode => 'बोर्डिंग पास कोड';

  @override
  String get travelWorksOffline => 'ऑफ़लाइन भी चलता है';

  @override
  String get travelKeptOffline =>
      'इस फ़ोन पर सेव: बिना कनेक्शन के भी दिखता है।';

  @override
  String get travelChangeSeat => 'सीट बदलें';

  @override
  String travelPaid(String amount) {
    return 'पेमेंट किया: $amount';
  }

  @override
  String travelDue(String amount) {
    return 'बकाया: $amount';
  }

  @override
  String travelRefund(String amount) {
    return 'रिफ़ंड: $amount';
  }

  @override
  String get travelChangeDates => 'तारीख बदलें';

  @override
  String get travelChangeDatesText => 'वही कमरा, अगर नई तारीखों पर खाली हो।';

  @override
  String get travelChanged => 'आपकी बुकिंग बदल दी गई है।';

  @override
  String travelChangeSeatOn(String number) {
    return '$number पर सीटें बदलें';
  }

  @override
  String travelSeatsOf(String seats) {
    return 'सीटें: $seats';
  }

  @override
  String get travelCancelTitle => 'यह बुकिंग रद्द करें?';

  @override
  String get travelCancelNoRefund => 'इस बुकिंग पर कोई रिफ़ंड नहीं मिलेगा।';

  @override
  String travelCancelRefund(String amount) {
    return 'आपको $amount वापस मिलेंगे।';
  }

  @override
  String get travelCancelBooking => 'बुकिंग रद्द करें';

  @override
  String get travelCancelledDone => 'आपकी बुकिंग रद्द हो गई है।';

  @override
  String travelCancelledRefund(String amount) {
    return 'रद्द · $amount रिफ़ंड हुआ';
  }

  @override
  String travelTravellerN(int n) {
    return 'यात्री $n';
  }

  @override
  String get travelTripCouple => 'कपल';

  @override
  String get travelTripFamily => 'परिवार';

  @override
  String get travelTripFriends => 'दोस्त';

  @override
  String get travelTripSolo => 'अकेले';

  @override
  String get travelTripBusiness => 'बिज़नेस';

  @override
  String get travelReviewWords => 'दूसरे मेहमानों के लिए कुछ शब्द';

  @override
  String get travelSendReview => 'रिव्यू भेजें';

  @override
  String get travelThanksReview => 'आपके रिव्यू के लिए धन्यवाद।';

  @override
  String get travelAlertsSignIn => 'कीमतों पर नज़र रखने के लिए साइन इन करें';

  @override
  String get travelAlertsSignInText =>
      'हम आपके चुने रूट पर नज़र रखते हैं और कीमत घटने पर बताते हैं।';

  @override
  String get travelAlertsEyebrow => 'हम नज़र रखें, आप आराम करें';

  @override
  String get travelNewAlert => 'नया बनाएँ';

  @override
  String get travelNoAlerts => 'अभी कोई प्राइस अलर्ट नहीं';

  @override
  String get travelNoAlertsText =>
      'किसी रूट पर नज़र रखें, सस्ता होने पर हम बताएँगे।';

  @override
  String travelAnywhereUnder(String price) {
    return '$price से कम में कहीं भी';
  }

  @override
  String travelStayAndFlightTo(String city) {
    return '$city · स्टे + फ़्लाइट';
  }

  @override
  String travelFromCity(String city) {
    return '$city से';
  }

  @override
  String get travelAnyDates => 'कोई भी तारीख';

  @override
  String travelAnyDatesIn(String month) {
    return '$month की कोई भी तारीख';
  }

  @override
  String travelChangeSince(String change) {
    return 'अब तक $change';
  }

  @override
  String get travelNothingOnSale => 'अभी कोई सेल नहीं';

  @override
  String get travelFewSeatsAtPrice => 'इस कीमत पर कुछ ही सीटें बाकी।';

  @override
  String get travelPriceDropped => 'कीमत घट गई।';

  @override
  String get travelWeWatch =>
      'हम रोज़ कीमत देखते हैं और घटने पर आपको बताते हैं।';

  @override
  String get travelGoodTimeToBook => 'बुक करने का अच्छा समय।';

  @override
  String get travelSeeTrip => 'ट्रिप देखें';

  @override
  String get travelSeeFlights => 'फ़्लाइट देखें';

  @override
  String travelNewMatches(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count नए',
      one: '$count नया',
      zero: 'अभी कोई नहीं',
    );
    return '$_temp0';
  }

  @override
  String get travelStopWatching => 'नज़र रखना बंद करें';

  @override
  String get travelChooseRoute => 'वह रूट चुनें जिस पर नज़र रखनी है।';

  @override
  String get travelChooseMax => 'आप ज़्यादा से ज़्यादा कितना देंगे, डालें।';

  @override
  String get travelAlertRoute => 'रूट';

  @override
  String get travelAlertTrip => 'स्टे + फ़्लाइट';

  @override
  String get travelAlertAnywhere => 'कहीं भी';

  @override
  String travelMaxPrice(String currency) {
    return 'ज़्यादा से ज़्यादा कीमत ($currency)';
  }

  @override
  String get travelWhen => 'कब';

  @override
  String get travelWatchPrice => 'कीमत पर नज़र रखें';

  @override
  String get travelTravellersCabin => 'यात्री और केबिन';

  @override
  String studioStoryOf(int index, int total) {
    return 'स्टोरी $index/$total';
  }

  @override
  String get studioStoryOpen => 'खोलें';

  @override
  String get studioTickerPaused => 'रुका हुआ';

  @override
  String get studioVideoPlay => 'वीडियो चलाएँ';

  @override
  String get studioVideoPause => 'वीडियो रोकें';

  @override
  String studioCompareLabel(String before, String after) {
    return 'पहले और बाद: $before और $after';
  }

  @override
  String get studioCompareHandle => 'तुलना के लिए खींचें';

  @override
  String get studioPremiumMonthly => 'हर महीने';

  @override
  String get studioPremiumYearly => 'सालाना';

  @override
  String get studioPremiumPerMonth => '/ महीना';

  @override
  String get studioPremiumPerYear => '/ साल';

  @override
  String get studioPremiumPopular => 'सबसे लोकप्रिय';

  @override
  String studioPremiumStars(int rating) {
    return '5 में से $rating स्टार';
  }

  @override
  String studioPremiumProgress(String label, int value) {
    return '$label: $value प्रतिशत';
  }

  @override
  String studioPremiumStep(int number, int count) {
    return 'चरण $number/$count';
  }

  @override
  String get studioPremiumCurrentStep => 'मौजूदा चरण';

  @override
  String get studioMapSign => 'TAXI';

  @override
  String studioMapMinutes(int minutes) {
    return '$minutes मिनट';
  }

  @override
  String get studioMapPickup => 'पिकअप';

  @override
  String studioMapEta(String name, int minutes) {
    return '$name · $minutes मिनट';
  }

  @override
  String get studioTripNext => 'आपकी अगली ट्रिप';

  @override
  String studioTripIn(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count दिन में',
      one: '$count दिन में',
      zero: 'आज',
    );
    return '$_temp0';
  }

  @override
  String studioTripDaysTo(int count, String city) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'दिन बाकी, $city के लिए',
      one: 'दिन बाकी, $city के लिए',
    );
    return '$_temp0';
  }

  @override
  String studioTripStay(String nights, String hotel) {
    return '$hotel में $nights';
  }

  @override
  String get studioTripTransfer => 'ट्रांसफ़र';

  @override
  String get studioTripPass => 'बोर्डिंग पास';

  @override
  String get studioMinutesShort => 'मिनट';

  @override
  String get studioTaxiNearestFree => 'सबसे पास की खाली टैक्सी';

  @override
  String studioTaxisAroundLive(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'आपके आस-पास $count टैक्सी, लाइव',
      one: 'आपके आस-पास $count टैक्सी, लाइव',
    );
    return '$_temp0';
  }

  @override
  String studioTaxisFreeAround(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'खाली टैक्सी आपके आस-पास।',
      one: 'खाली टैक्सी आपके आस-पास।',
    );
    return '$_temp0';
  }

  @override
  String get studioRideOnTheWayShort => 'रास्ते में';

  @override
  String studioTripVia(String via) {
    return '$via होकर';
  }

  @override
  String get learningResumeLesson => 'लेसन जारी रखें';

  @override
  String learningPercentOfCourse(int percent) {
    return 'कोर्स का $percent%';
  }

  @override
  String get liveLookMinAway => 'मिनट दूर';

  @override
  String get liveLookLive => 'लाइव';

  @override
  String liveLookStep(int step) {
    return 'चरण $step/4';
  }

  @override
  String liveLookOnItsWayFrom(String place) {
    return '$place रास्ते में है';
  }

  @override
  String liveLookItems(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count आइटम',
      one: '$count आइटम',
    );
    return '$_temp0';
  }

  @override
  String liveLookHeading(String name, String place) {
    return '$name $place की ओर जा रहे हैं';
  }

  @override
  String get liveStatePlaced => 'ऑर्डर हुआ';

  @override
  String get liveStateCooking => 'बन रहा है';

  @override
  String get liveStatePacking => 'पैक हो रहा है';

  @override
  String get liveStateReady => 'तैयार';

  @override
  String get liveStateOnItsWay => 'रास्ते में';

  @override
  String get liveStatePickedUp => 'उठा लिया गया';

  @override
  String get liveStateDelivered => 'डिलीवर हो गया';

  @override
  String get liveStageCooking => 'पक रहा है';

  @override
  String get liveStagePacking => 'पैकिंग';

  @override
  String get liveStageFinding => 'ढूँढ रहे हैं';

  @override
  String get liveStageComing => 'आ रहा है';

  @override
  String get liveStageHere => 'पहुँच गया';

  @override
  String get liveStageOnBoard => 'सवार';

  @override
  String courseLookStars(String rating) {
    return '5 में से $rating स्टार';
  }

  @override
  String get courseLookResources => 'संसाधन';

  @override
  String get courseLookUpNext => 'आगे';

  @override
  String get courseLookYouAreHere => 'आप यहाँ हैं';

  @override
  String get courseLookCompleted => 'पूरे किए कोर्स';

  @override
  String get courseLookCourseProgress => 'आपकी प्रगति';

  @override
  String get courseLookAllReviews => 'सभी रिव्यू';

  @override
  String get courseLookQuestions => 'सवाल और जवाब';

  @override
  String saleOff(int percent) {
    return '$percent% की छूट';
  }

  @override
  String saleEndsIn(String time) {
    return '$time में खत्म';
  }

  @override
  String saleLeft(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'सिर्फ़ $count बाकी',
      one: 'सिर्फ़ $count बाकी',
    );
    return '$_temp0';
  }

  @override
  String get saleSoldOut => 'खत्म हो गया';

  @override
  String get flashSaleTitle => 'फ़्लैश सेल';

  @override
  String get flashEndsIn => 'खत्म होने में';

  @override
  String couponOff(String amount) {
    return '$amount की छूट';
  }

  @override
  String couponMinOrder(String amount) {
    return '$amount या ज़्यादा के ऑर्डर पर';
  }

  @override
  String get deliveryWhen => 'कब पहुँचना चाहिए?';

  @override
  String get deliveryToday => 'आज';

  @override
  String get deliveryTomorrow => 'कल';

  @override
  String get deliveryPickDate => 'तारीख चुनें';

  @override
  String deliveryOrderBy(String time) {
    return 'आज डिलीवरी के लिए $time तक ऑर्डर करें';
  }

  @override
  String get deliveryTodayClosed => 'आज के ऑर्डर बंद हो चुके हैं।';

  @override
  String get deliveryTimeTitle => 'डिलीवरी का समय';

  @override
  String get deliverySlotFull => 'फ़ुल';

  @override
  String get deliveryChooseTime => 'जारी रखने के लिए डिलीवरी का समय चुनें।';

  @override
  String get deliveryNoTimes =>
      'इस दिन डिलीवरी का कोई समय बाकी नहीं। कृपया कोई दूसरा दिन चुनें।';

  @override
  String get giftFromTitle => 'किसकी ओर से';

  @override
  String get giftToTitle => 'किसे';

  @override
  String get giftYourName => 'आपका नाम';

  @override
  String get giftYourPhone => 'आपका फ़ोन';

  @override
  String get giftYourEmail => 'आपका ईमेल';

  @override
  String get giftRecipientName => 'पाने वाले का नाम';

  @override
  String get giftRecipientPhone => 'पाने वाले का फ़ोन';

  @override
  String get giftAddress => 'डिलीवरी का पता';

  @override
  String get giftCountry => 'देश';

  @override
  String get giftCardTitle => 'आपका संदेश';

  @override
  String get giftCardHint => 'खुद लिखें, या कोई तैयार संदेश चुनें।';

  @override
  String get giftOccasion => 'मौका';

  @override
  String get giftAnonymous => 'बिना नाम भेजें';

  @override
  String get giftAnonymousHint => 'कार्ड पर आपका नाम नहीं दिखेगा।';

  @override
  String get giftSendToSomeone => 'किसी और को भेजें';

  @override
  String get giftNeedSender => 'जारी रखने के लिए अपना नाम, फ़ोन और ईमेल डालें।';

  @override
  String get giftNeedRecipient =>
      'जारी रखने के लिए पाने वाले का नाम, फ़ोन और पता डालें।';

  @override
  String orderDeliveryOn(String date) {
    return 'डिलीवरी: $date';
  }

  @override
  String orderRecipient(String name) {
    return '$name के लिए';
  }

  @override
  String get giftUseLocation => 'डिलीवरी के लिए मेरी लोकेशन इस्तेमाल करें';

  @override
  String get giftLocationFailed =>
      'आपकी लोकेशन नहीं मिल सकी। कृपया फिर कोशिश करें।';

  @override
  String get addonsTitle => 'थोड़ा और जोड़ें';

  @override
  String get addonsHint => 'आपके गिफ़्ट के साथ';

  @override
  String addonWith(String name) {
    return '$name के साथ';
  }

  @override
  String addonAdd(String name) {
    return '$name जोड़ें';
  }

  @override
  String salePercentBadge(int percent) {
    return '−$percent%';
  }

  @override
  String get deliveryPlaceTitle => 'कहाँ पहुँचाना है';

  @override
  String get deliveryPinChoose => 'मैप पर डिलीवरी की जगह पिन करें';

  @override
  String get deliveryPinNoMapTitle => 'इस शॉप का अभी कोई मैप नहीं है';

  @override
  String get deliveryPinNoMapMessage =>
      'डिलीवरी की जगह वही होगी जहाँ अभी आपका फ़ोन है। इसे तभी इस्तेमाल करें जब आप उसी जगह हों जहाँ ऑर्डर जाना है, या शॉप से अपने पते पर डिलीवरी करने को कहें।';

  @override
  String get deliveryPinUseHere => 'मेरी लोकेशन इस्तेमाल करें';

  @override
  String get deliveryPinSet => 'मैप पर पिन किया गया';

  @override
  String get deliveryPinChange => 'बदलें';

  @override
  String get deliveryNeedPlace => 'चुनें कि कहाँ पहुँचाना है।';

  @override
  String get deliveryNeedPin => 'मैप पर पिन करें कि कहाँ पहुँचाना है।';

  @override
  String get inAppPaidTitle => 'ऑर्डर हो गया';

  @override
  String get inAppPaidBody =>
      'आपका पेमेंट मिल गया और आपका ऑर्डर शॉप को भेज दिया गया है। यह आपके ऑर्डर में दिखेगा।';

  @override
  String get inAppConfirmingTitle => 'पेमेंट मिल गया';

  @override
  String get inAppConfirmingBody =>
      'हमें आपका पेमेंट मिल गया। शॉप जल्द आपका ऑर्डर कन्फ़र्म करेगी।';

  @override
  String get inAppNotPaidTitle => 'पेमेंट पूरा नहीं हुआ';

  @override
  String get inAppNotPaidBody =>
      'कोई पैसा नहीं कटा। आपका कार्ट सेव है, आप फिर कोशिश कर सकते हैं।';

  @override
  String get inAppViewOrders => 'मेरे ऑर्डर देखें';

  @override
  String get inAppBackToCart => 'कार्ट पर वापस जाएँ';

  @override
  String get inAppPayTitle => 'पेमेंट';

  @override
  String get orderStagePreparing => 'आपका ऑर्डर तैयार हो रहा है';

  @override
  String get orderStageShipped => 'डिलीवरी के लिए निकल चुका';

  @override
  String get orderStagePostponed => 'डिलीवरी टल गई';

  @override
  String get orderStageFailed => 'हम डिलीवर नहीं कर सके';

  @override
  String get orderStageReturned => 'शॉप में वापस';

  @override
  String get orderStageDelivered => 'डिलीवर हो गया';

  @override
  String orderStageNewDay(String day) {
    return 'डिलीवरी का नया दिन: $day';
  }

  @override
  String orderStageTryAgain(String day) {
    return 'हम $day को फिर कोशिश करेंगे';
  }

  @override
  String orderStageCourier(String name) {
    return 'राइडर: $name';
  }

  @override
  String get orderStageCallCourier => 'राइडर को कॉल करें';

  @override
  String get orderStageFollow => 'डिलीवरी ट्रैक करें';

  @override
  String ratingReplyFrom(String business) {
    return '$business का जवाब';
  }

  @override
  String get currencyLabel => 'करेंसी';

  @override
  String currencyFromRegion(String currency) {
    return '$currency · आपके क्षेत्र की';
  }

  @override
  String get currencyPickerHint =>
      'कीमतें उस दिन के रेट से इस करेंसी में भी दिखती हैं। जब तक चेकआउट कुछ और न कहे, पेमेंट शॉप की करेंसी में होता है।';

  @override
  String get currencySearch => 'करेंसी खोजें';

  @override
  String get currencyShop => 'शॉप की करेंसी';

  @override
  String get currencyYourRegion => 'आपका क्षेत्र';

  @override
  String get currencyAll => 'सभी करेंसी';

  @override
  String get currencyNoMatch => 'कोई करेंसी नहीं मिली।';

  @override
  String get currencyUseRegion => 'मेरे क्षेत्र की करेंसी इस्तेमाल करें';

  @override
  String approxPrice(String amount) {
    return '≈ $amount';
  }

  @override
  String youPayApprox(String converted, String total) {
    return '≈ $converted · आप $total देंगे';
  }

  @override
  String youPayIn(String total) {
    return 'आप $total देंगे';
  }

  @override
  String youPayShopCurrency(String total, String currency) {
    return 'आप $total देंगे: शॉप का कार्ड पेमेंट $currency नहीं लेता।';
  }

  @override
  String orderInYourCurrency(String total) {
    return 'आपकी करेंसी में ≈ $total';
  }

  @override
  String orderPaidIn(String total) {
    return '$total का पेमेंट किया';
  }

  @override
  String get orderDeliveryTitle => 'डिलीवरी';

  @override
  String orderDeliverySlot(String slot) {
    return '$slot, शॉप के समय के अनुसार';
  }

  @override
  String get orderRecipientTitle => 'पाने वाले';

  @override
  String get orderAddressTitle => 'पता';

  @override
  String get orderGiftTitle => 'गिफ़्ट कार्ड';

  @override
  String orderGiftFrom(String name) {
    return '$name की ओर से';
  }

  @override
  String get orderGiftAnonymous => 'बिना नाम भेजा गया';

  @override
  String get orderSummaryTitle => 'पेमेंट का ब्योरा';

  @override
  String orderCouponLine(String code) {
    return 'कूपन $code';
  }

  @override
  String get orderDiscountLine => 'छूट';

  @override
  String orderPointsLine(int points) {
    return 'पॉइंट ($points)';
  }

  @override
  String orderShippingTo(String zone) {
    return '$zone में डिलीवरी';
  }

  @override
  String get orderSlotFee => 'डिलीवरी समय का शुल्क';

  @override
  String orderTaxIncluded(String tax) {
    return '$tax शामिल';
  }

  @override
  String get bouquetTitle => 'अपना गुलदस्ता बनाएँ';

  @override
  String get bouquetStepFlowers => 'फूल';

  @override
  String get bouquetStepWrap => 'रैपिंग';

  @override
  String get bouquetStepCard => 'कार्ड';

  @override
  String get bouquetStepSummary => 'आपका गुलदस्ता';

  @override
  String bouquetStepOf(int step, int count) {
    return 'चरण $step/$count';
  }

  @override
  String get bouquetFlowersLine => 'डंडी के हिसाब से फूल चुनें।';

  @override
  String get bouquetWrapLine => 'चुनें कि इसे कैसे लपेटा जाए।';

  @override
  String get bouquetCardLine => 'कार्ड चुनें और अपना संदेश लिखें।';

  @override
  String get bouquetMessageOnlyLine => 'कार्ड के लिए शब्द लिखें।';

  @override
  String bouquetStems(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count डंडियाँ',
      one: '$count डंडी',
    );
    return '$_temp0';
  }

  @override
  String bouquetStemsRange(int min, int max) {
    return '$min से $max डंडियाँ';
  }

  @override
  String bouquetNeedStems(int min) {
    return 'कम से कम $min डंडियाँ चुनें।';
  }

  @override
  String bouquetMaxStems(int max) {
    return 'एक गुलदस्ते में ज़्यादा से ज़्यादा $max डंडियाँ होती हैं।';
  }

  @override
  String get bouquetNoWrap => 'बिना रैपिंग';

  @override
  String get bouquetNoWrapLine => 'हाथ से बँधी डंडियाँ।';

  @override
  String get bouquetChooseWrap => 'आगे बढ़ने के लिए रैपिंग चुनें।';

  @override
  String get bouquetNoCard => 'बिना कार्ड';

  @override
  String get bouquetChooseCard => 'आगे बढ़ने के लिए कार्ड चुनें।';

  @override
  String get bouquetWriteMessage => 'आगे बढ़ने के लिए अपना संदेश लिखें।';

  @override
  String get bouquetSkipCard => 'कार्ड छोड़ें';

  @override
  String get bouquetTotal => 'गुलदस्ते का कुल';

  @override
  String get bouquetTotalNote => 'शॉप आपके कार्ट में कुल राशि तय करती है।';

  @override
  String get bouquetSendFlowers => 'फूल भेजें';

  @override
  String bouquetChange(String part) {
    return '$part बदलें';
  }

  @override
  String get bouquetUnavailable =>
      '\"अपना गुलदस्ता बनाएँ\" अभी उपलब्ध नहीं है।';

  @override
  String get bouquetShopInstead => 'शॉप पर जाएँ';

  @override
  String get bouquetInCart => 'आपका गुलदस्ता कार्ट में है।';

  @override
  String get bouquetHeader => 'आपका गुलदस्ता';

  @override
  String bouquetWrapPart(String name) {
    return 'रैपिंग: $name';
  }

  @override
  String bouquetCardPart(String name) {
    return 'कार्ड: $name';
  }

  @override
  String bouquetMessage(String message) {
    return '“$message”';
  }

  @override
  String get bouquetRemove => 'गुलदस्ता हटाएँ';

  @override
  String get paySheetWaitingTitle => 'खुली विंडो में पेमेंट पूरा करें';

  @override
  String get paySheetWaitingBody =>
      'वहाँ कार्ड, Apple Pay या Google Pay से पेमेंट करें। हो जाने पर आप यहाँ वापस आएँगे।';

  @override
  String get paySheetChecking => 'आपका पेमेंट जाँचा जा रहा है…';

  @override
  String get paySheetPendingTitle => 'आपका पेमेंट अभी कन्फ़र्म नहीं हुआ';

  @override
  String get paySheetPendingBody =>
      'अगर आपने पेमेंट किया है, तो कुछ मिनट में कन्फ़र्म हो जाएगा और ऑर्डर आपके ऑर्डर में दिखेगा। दोबारा पेमेंट से पहले फिर जाँचें।';

  @override
  String get paySheetNotPaidTitle => 'अभी भुगतान नहीं';

  @override
  String get paySheetNotPaidBody =>
      'इस ऑर्डर के लिए कोई पैसा नहीं कटा। आप अभी पेमेंट करें, या बंद करके बाद में आएँ।';

  @override
  String get paySheetFailedBody =>
      'पेमेंट नहीं हो सका। आप फिर कोशिश कर सकते हैं।';

  @override
  String get paySheetClosedTitle => 'यह ऑर्डर बंद हो चुका है';

  @override
  String get paySheetClosedBody =>
      'यहाँ और कुछ नहीं देना। अगर अब भी चाहिए तो वापस जाकर दोबारा चेकआउट करें।';

  @override
  String get paySheetCheckFailedTitle => 'हम आपका पेमेंट जाँच नहीं सके';

  @override
  String get paySheetCheckFailedBody =>
      'अपना कनेक्शन जाँचें और फिर कोशिश करें। अगर आपने पेमेंट किया है, तो आपका ऑर्डर सुरक्षित है।';

  @override
  String get paySheetCheckAgain => 'पेमेंट जाँचें';

  @override
  String get paySheetOpenAgain => 'पेमेंट पेज खोलें';

  @override
  String get sizeGuide => 'साइज़ गाइड';

  @override
  String sizeChartIn(String unit) {
    return 'साइज़ चार्ट ($unit)';
  }

  @override
  String get completeTheLook => 'पूरा लुक';

  @override
  String exchangeWithin(int days) {
    String _temp0 = intl.Intl.pluralLogic(
      days,
      locale: localeName,
      other: '$days दिन के अंदर एक्सचेंज या रिटर्न',
      one: '$days दिन के अंदर एक्सचेंज या रिटर्न',
    );
    return '$_temp0';
  }

  @override
  String optionSoldOut(String option) {
    return '$option, स्टॉक खत्म';
  }

  @override
  String categoryAllOf(String name) {
    return 'सभी $name';
  }

  @override
  String categoryMenuRow(String name, String count) {
    return '$name, $count';
  }

  @override
  String get specsTitle => 'स्पेसिफ़िकेशन';

  @override
  String get specsAll => 'सभी स्पेसिफ़िकेशन';

  @override
  String get specsFewer => 'कम स्पेसिफ़िकेशन';

  @override
  String get compareAdd => 'तुलना करें';

  @override
  String get compareAdded => 'तुलना में है';

  @override
  String compareOpen(int count) {
    return 'तुलना करें ($count)';
  }

  @override
  String get compareTitle => 'तुलना';

  @override
  String get compareFull => 'आप 3 प्रोडक्ट तक की तुलना कर सकते हैं';

  @override
  String get compareRemove => 'तुलना से हटाएँ';

  @override
  String get compareEmpty => 'साथ-साथ तुलना के लिए दो या तीन प्रोडक्ट जोड़ें।';

  @override
  String get compareSpec => 'स्पेसिफ़िकेशन';

  @override
  String get accessoriesTitle => 'इसके साथ जँचेगा';

  @override
  String accessoriesAdd(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count आइटम कार्ट में डालें',
      one: '$count आइटम कार्ट में डालें',
    );
    return '$_temp0';
  }

  @override
  String get installmentsSoon => 'किस्तें जल्द आ रही हैं';

  @override
  String get tradeInTitle => 'आपके पुराने डिवाइस की कीमत कितनी है?';

  @override
  String get tradeInLine =>
      'अपना डिवाइस और उसकी हालत चुनें, कुछ सेकंड में कीमत देखें।';

  @override
  String tradeInUpTo(String amount) {
    return '$amount तक';
  }

  @override
  String get tradeInCheck => 'कीमत देखें';

  @override
  String get tradeInModel => 'आपका डिवाइस';

  @override
  String get tradeInStorage => 'स्टोरेज';

  @override
  String get tradeInCondition => 'हालत';

  @override
  String get tradeInGradeLikeNew => 'नए जैसा';

  @override
  String get tradeInGradeGood => 'अच्छी';

  @override
  String get tradeInGradeFair => 'ठीक-ठाक';

  @override
  String get tradeInGradeBroken => 'टूटी स्क्रीन';

  @override
  String get tradeInEstimate => 'अनुमानित कीमत';

  @override
  String get tradeInStart => 'एक्सचेंज शुरू करें';

  @override
  String get tradeInFinal =>
      'अंतिम कीमत शॉप के डिवाइस जाँचने के बाद तय होती है।';

  @override
  String get tradeInContact => 'शॉप आपसे कैसे संपर्क करे?';

  @override
  String get tradeInName => 'आपका नाम';

  @override
  String get tradeInPhone => 'मोबाइल नंबर';

  @override
  String get tradeInNote => 'कुछ और जोड़ें (वैकल्पिक)';

  @override
  String get tradeInSend => 'अनुरोध भेजें';

  @override
  String get tradeInSent => 'आपका अनुरोध मिल गया';

  @override
  String tradeInSentLine(String model, String estimate) {
    return 'शॉप आपके $model ($estimate) के बारे में आपको कॉल करेगी।';
  }

  @override
  String get pcBuilderTitle => 'अपना PC बनाएँ';

  @override
  String get pcBuilderLine =>
      'हर पार्ट चुनें; हम जाँचते हैं कि वे आपस में फ़िट हों।';

  @override
  String get pcBuilderStart => 'बनाना शुरू करें';

  @override
  String pcBuilderStep(int step, int count) {
    return 'चरण $step/$count';
  }

  @override
  String get pcBuilderSkip => 'यह पार्ट छोड़ें';

  @override
  String get pcBuilderNext => 'अगला पार्ट';

  @override
  String get pcBuilderReview => 'बिल्ड देखें';

  @override
  String get pcBuilderTotal => 'बिल्ड का कुल';

  @override
  String pcBuilderWatts(int watts) {
    return '$watts W चाहिए';
  }

  @override
  String get pcBuilderAddAll => 'बिल्ड कार्ट में डालें';

  @override
  String get pcBuilderAdded => 'बिल्ड आपके कार्ट में है';

  @override
  String get pcBuilderFits => 'सभी पार्ट फ़िट हैं';

  @override
  String get pcBuilderEmpty => 'अभी यहाँ कोई पार्ट नहीं';

  @override
  String get pcBuilderOptional => 'वैकल्पिक';

  @override
  String get pcPartCpu => 'प्रोसेसर';

  @override
  String get pcPartBoard => 'मदरबोर्ड';

  @override
  String get pcPartRam => 'मेमोरी';

  @override
  String get pcPartGpu => 'ग्राफ़िक्स कार्ड';

  @override
  String get pcPartStorage => 'स्टोरेज';

  @override
  String get pcPartCooler => 'कूलर';

  @override
  String get pcPartPsu => 'पावर सप्लाई';

  @override
  String get pcPartCase => 'कैबिनेट';

  @override
  String pcIssueSocket(String part) {
    return '$part के सॉकेट में फ़िट नहीं';
  }

  @override
  String pcIssueMemory(String part) {
    return '$part जो मेमोरी लेता है, वह प्रकार नहीं';
  }

  @override
  String pcIssuePower(int watts) {
    return 'इस बिल्ड के लिए पावर कम है ($watts W)';
  }

  @override
  String pcIssueSize(String part) {
    return '$part के लिए बहुत छोटा';
  }

  @override
  String get specFilterEmpty => 'इससे अभी कुछ मेल नहीं खाता';

  @override
  String get appointmentStatusApproved => 'मंज़ूर';

  @override
  String get appointmentStatusPending => 'लंबित';

  @override
  String get appointmentStatusCancelled => 'रद्द';

  @override
  String get appointmentStatusRejected => 'अस्वीकृत';

  @override
  String get appointmentStatusNoShow => 'नहीं आए';

  @override
  String get appointmentStatusCompleted => 'पूरे हुए';

  @override
  String get propertyTypeApartment => 'अपार्टमेंट';

  @override
  String get propertyTypeVilla => 'विला';

  @override
  String get propertyTypeHouse => 'मकान';

  @override
  String get propertyTypeTownhouse => 'टाउनहाउस';

  @override
  String get propertyTypeDuplex => 'डुप्लेक्स';

  @override
  String get propertyTypePenthouse => 'पेंटहाउस';

  @override
  String get propertyTypeStudio => 'स्टूडियो';

  @override
  String get propertyTypeChalet => 'शैले';

  @override
  String get propertyTypeLand => 'ज़मीन';

  @override
  String get propertyTypeOffice => 'ऑफ़िस';

  @override
  String get propertyTypeShop => 'दुकान';

  @override
  String get propertyTypeWarehouse => 'गोदाम';

  @override
  String get propertyTypeBuilding => 'बिल्डिंग';

  @override
  String get travelPower => 'पावर आउटलेट';

  @override
  String get travelEntertainment => 'मनोरंजन';

  @override
  String get travelLounge => 'लाउंज';

  @override
  String get travelSeatsNotLoaded => 'सीटें लोड नहीं हुईं।';

  @override
  String get travelSeatsCantChange =>
      'इस फ़्लाइट की सीटें ऐप में नहीं बदली जा सकतीं।';

  @override
  String get servicesNoneInCategory => 'इस कैटेगरी में अभी कोई सर्विस नहीं';

  @override
  String get servicesNoneInCategoryText =>
      'कोई दूसरी कैटेगरी चुनें, या सभी सर्विस देखें।';

  @override
  String get servicesSeeAll => 'सभी सर्विस देखें';

  @override
  String get travelNoPaymentYet =>
      'इसका पेमेंट अभी ऐप में नहीं हो सकता। होटल पर पेमेंट वाला स्टे चुनें, या हमसे संपर्क करें।';

  @override
  String get productDetailsTitle => 'जानकारी';

  @override
  String get productInfoIngredients => 'सामग्री';

  @override
  String get productInfoHowToUse => 'इस्तेमाल का तरीका';

  @override
  String get productInfoSafety => 'सुरक्षा';

  @override
  String get productInfoMaterials => 'मटीरियल';

  @override
  String get productInfoCare => 'देखभाल';

  @override
  String get productInfoInTheBox => 'बॉक्स में क्या है';

  @override
  String get productBadgeGenuine => 'असली प्रोडक्ट';

  @override
  String get productBadgeSafetyTested => 'सुरक्षा जाँचा हुआ';

  @override
  String get productBadgeOrganic => 'ऑर्गेनिक';

  @override
  String get productBadgeHandmade => 'हाथ से बना';

  @override
  String get productBadgeCrueltyFree => 'जानवरों पर टेस्ट नहीं किया गया';

  @override
  String get productBadgeGiftWrap => 'गिफ़्ट रैपिंग उपलब्ध';

  @override
  String productExpiry(String date) {
    return '$date से पहले इस्तेमाल करें';
  }

  @override
  String productAgeMonths(int from, int to) {
    return 'उम्र $from–$to महीने';
  }

  @override
  String productAgeYears(int from, int to) {
    String _temp0 = intl.Intl.pluralLogic(
      to,
      locale: localeName,
      other: 'उम्र $from–$to साल',
      one: 'उम्र $from–$to साल',
    );
    return '$_temp0';
  }

  @override
  String productAgeMixed(int from, int to) {
    String _temp0 = intl.Intl.pluralLogic(
      to,
      locale: localeName,
      other: 'उम्र $from महीने से $to साल',
      one: 'उम्र $from महीने से $to साल',
    );
    return '$_temp0';
  }

  @override
  String productAgePlusMonths(int from) {
    String _temp0 = intl.Intl.pluralLogic(
      from,
      locale: localeName,
      other: 'उम्र $from महीने और उससे ऊपर',
      one: 'उम्र $from महीने और उससे ऊपर',
    );
    return '$_temp0';
  }

  @override
  String productAgePlusYears(int from) {
    String _temp0 = intl.Intl.pluralLogic(
      from,
      locale: localeName,
      other: 'उम्र $from साल और उससे ऊपर',
      one: 'उम्र $from साल और उससे ऊपर',
    );
    return '$_temp0';
  }

  @override
  String quizStep(int n, int total) {
    return 'सवाल $n/$total';
  }

  @override
  String get quizAgain => 'फिर शुरू करें';

  @override
  String get quizResultTitle => 'आपका नतीजा';

  @override
  String sizeFinderFits(String size) {
    return 'आपके लिए सही साइज़: $size';
  }

  @override
  String swatchChosen(String name) {
    return '$name, चुना हुआ';
  }

  @override
  String get productDimensions => 'माप';

  @override
  String get productMadeToOrder => 'ऑर्डर पर बनता है';

  @override
  String get deliverySlotsKept => 'हम यह दिन और समय आपके चेकआउट के लिए रखेंगे।';

  @override
  String get deliverySlotsAssembly => 'टीम उसी दिन इसे जोड़कर लगाती है।';

  @override
  String get deliverySlotsNone => 'अभी डिलीवरी का कोई दिन खुला नहीं है।';

  @override
  String get saveToWishlist => 'विशलिस्ट में सेव करें';

  @override
  String get wishlistOnPhone =>
      'आपके पसंद के निशान इस फ़ोन पर रहते हैं। सभी फ़ोन पर रखने के लिए साइन इन करें।';

  @override
  String get wishlistFailed =>
      'आपकी विशलिस्ट नहीं बदली जा सकी। फिर कोशिश करें।';

  @override
  String get reviewAddPhotos => 'फ़ोटो जोड़ें';

  @override
  String reviewPhotosCount(int count, int max) {
    return '$max में से $count फ़ोटो';
  }

  @override
  String get reviewPhotoRemove => 'यह फ़ोटो हटाएँ';

  @override
  String reviewPhotoTooBig(String size) {
    return 'यह फ़ोटो बहुत बड़ी है। $size तक की चुनें।';
  }

  @override
  String get reviewPhotoType => 'कोई फ़ोटो चुनें (JPEG, PNG या WebP)।';

  @override
  String get reviewOnlyBuyers =>
      'जिन ग्राहकों ने यह प्रोडक्ट खरीदा है, वे रिव्यू लिख सकते हैं।';

  @override
  String reviewsSeeAll(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'सभी $count रिव्यू देखें',
      one: '$count रिव्यू देखें',
    );
    return '$_temp0';
  }

  @override
  String get reviewPhotosTitle => 'ग्राहकों की फ़ोटो';

  @override
  String reviewPhotoOf(int n) {
    return 'ग्राहक की फ़ोटो $n';
  }

  @override
  String get notifyMeBack => 'वापस आने पर मुझे बताएँ';

  @override
  String get notifyMeWaiting => 'वापस आने पर हम आपको बताएँगे';

  @override
  String get notifyMeStop => 'मुझे न बताएँ';

  @override
  String get notifyMeSaved =>
      'हो गया। स्टॉक में आने पर आपको नोटिफ़िकेशन मिलेगा।';

  @override
  String get notifyMeSignIn => 'वापस आने की खबर पाने के लिए साइन इन करें।';

  @override
  String get filterPrice => 'कीमत';

  @override
  String get filterBrand => 'ब्रांड';

  @override
  String filterPriceRange(String min, String max) {
    return '$min से $max';
  }

  @override
  String get filterOpen => 'प्रोडक्ट फ़िल्टर करें';

  @override
  String get productBuyNow => 'अभी खरीदें';

  @override
  String productPriceFrom(String price) {
    return '$price से';
  }

  @override
  String get productDeliveryReturns => 'डिलीवरी और रिटर्न';

  @override
  String get communityTabFeed => 'कम्युनिटी';

  @override
  String get communityTabQuestions => 'सवाल-जवाब';

  @override
  String get communityTabGroups => 'ग्रुप';

  @override
  String get communityTabMessages => 'संदेश';

  @override
  String get communityTabProfile => 'प्रोफ़ाइल';

  @override
  String get communityFeedEmpty => 'अभी कोई पोस्ट नहीं';

  @override
  String get communityQuestionsEmpty => 'अभी कोई सवाल नहीं';

  @override
  String get communityGroupsEmpty => 'अभी कोई ग्रुप नहीं';

  @override
  String get communityMessagesEmpty => 'अभी कोई संदेश नहीं';

  @override
  String get communityPrivate => 'निजी';

  @override
  String get communityJoin => 'जुड़ें';

  @override
  String get communityJoined => 'जुड़ चुके';

  @override
  String get communityAccepted => 'स्वीकार किया गया जवाब';

  @override
  String get communityUnread => 'बिना पढ़े';

  @override
  String get communityAnswerHint => 'जवाब लिखें';

  @override
  String get communityMessageHint => 'संदेश लिखें';

  @override
  String get communitySend => 'भेजें';

  @override
  String get communitySignInTitle => 'हिस्सा लेने के लिए साइन इन करें';

  @override
  String get communitySignInMessage =>
      'साइन इन करने पर आपकी प्रोफ़ाइल और संदेश यहाँ दिखेंगे।';

  @override
  String get communityAccount => 'अकाउंट और सेटिंग';

  @override
  String get noNotificationsMessageCommunity =>
      'कम्युनिटी के रिप्लाई, जवाब, संदेश और खबरें यहाँ दिखेंगी।';

  @override
  String communityAnswers(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count जवाब',
      one: '$count जवाब',
      zero: 'कोई जवाब नहीं',
    );
    return '$_temp0';
  }

  @override
  String communityComments(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count कमेंट',
      one: '$count कमेंट',
      zero: 'कोई कमेंट नहीं',
    );
    return '$_temp0';
  }

  @override
  String communityMembers(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count सदस्य',
      one: '$count सदस्य',
    );
    return '$_temp0';
  }

  @override
  String learningNextShort(String title) {
    return 'आगे · $title';
  }

  @override
  String learningDoneOf(int done, int total) {
    return '$total में से $done पूरे';
  }

  @override
  String get learningResumeShort => 'फिर शुरू करें';

  @override
  String mastheadMorning(String name) {
    return 'सुप्रभात, $name';
  }

  @override
  String mastheadAfternoon(String name) {
    return 'नमस्कार, $name';
  }

  @override
  String mastheadEvening(String name) {
    return 'शुभ संध्या, $name';
  }

  @override
  String get mastheadWelcome => 'स्वागत है';

  @override
  String get bandShow => 'दिखाएँ';

  @override
  String get bandHide => 'छिपाएँ';

  @override
  String get bandForgot => 'पासवर्ड भूल गए?';

  @override
  String get bandCreate => 'अकाउंट बनाएँ';

  @override
  String get sheetSearch => 'कोर्स खोजें';

  @override
  String get sheetMostChosen => 'सबसे ज़्यादा चुना गया';

  @override
  String get ledgerCertificates => 'सर्टिफ़िकेट';

  @override
  String get ledgerInThisLesson => 'इस लेसन में';

  @override
  String get ledgerMarkDone => 'पूरा मार्क करें';

  @override
  String get notesNew => 'नए';

  @override
  String get notesEarlier => 'पहले के';

  @override
  String get settingsAuto => 'ऑटो';

  @override
  String get searchRecent => 'हाल के';

  @override
  String get searchTry => 'आज़माएँ';

  @override
  String get searchClear => 'खोज साफ़ करें';

  @override
  String get searchNothing => 'कुछ नहीं मिला';

  @override
  String get searchNothingLine =>
      'कोई दूसरा शब्द, या नीचे से कोई विषय आज़माएँ।';

  @override
  String searchResults(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count कोर्स',
      one: '$count कोर्स',
    );
    return '$_temp0';
  }

  @override
  String get signInAsReviewer => 'रिव्यूअर के रूप में साइन इन करें';

  @override
  String get showroomTabCars => 'कारें';

  @override
  String get showroomTabRent => 'कार किराए पर लें';

  @override
  String get showroomTabBookings => 'बुकिंग';

  @override
  String get showroomRentTitle => 'किराए की कारें';

  @override
  String get showroomSellYourCar => 'अपनी कार बेचें';

  @override
  String get showroomSearchHint => 'कंपनी या मॉडल खोजें';

  @override
  String get showroomLoadingCars => 'कारें लोड हो रही हैं';

  @override
  String get showroomNoCarsTitle => 'कोई कार मेल नहीं खाती';

  @override
  String get showroomNoCarsMessage => 'फ़िल्टर कम करें या कुछ और खोजें।';

  @override
  String get showroomMake => 'कंपनी';

  @override
  String get showroomModel => 'मॉडल';

  @override
  String get showroomBody => 'बॉडी टाइप';

  @override
  String get showroomFuel => 'ईंधन';

  @override
  String get showroomTransmission => 'गियरबॉक्स';

  @override
  String get showroomYear => 'साल';

  @override
  String get showroomDailyRange => 'प्रति दिन कीमत';

  @override
  String get showroomMileageUpTo => 'अधिकतम माइलेज';

  @override
  String get showroomKmUnit => 'किमी';

  @override
  String get showroomSortYear => 'सबसे नया मॉडल साल';

  @override
  String get showroomSortMileage => 'सबसे कम चली';

  @override
  String get showroomBodySedan => 'सेडान';

  @override
  String get showroomBodySuv => 'SUV';

  @override
  String get showroomBodyHatchback => 'हैचबैक';

  @override
  String get showroomBodyCoupe => 'कूपे';

  @override
  String get showroomBodyConvertible => 'कन्वर्टिबल';

  @override
  String get showroomBodyPickup => 'पिकअप';

  @override
  String get showroomBodyVan => 'वैन';

  @override
  String get showroomBodyWagon => 'एस्टेट';

  @override
  String get showroomBodyMinivan => 'मिनीवैन';

  @override
  String get showroomBodySports => 'स्पोर्ट्स कार';

  @override
  String get showroomBodyClassic => 'क्लासिक';

  @override
  String get showroomFuelPetrol => 'पेट्रोल';

  @override
  String get showroomFuelDiesel => 'डीज़ल';

  @override
  String get showroomFuelHybrid => 'हाइब्रिड';

  @override
  String get showroomFuelPluginHybrid => 'प्लग-इन हाइब्रिड';

  @override
  String get showroomFuelElectric => 'इलेक्ट्रिक';

  @override
  String get showroomFuelLpg => 'LPG';

  @override
  String get showroomAutomatic => 'ऑटोमैटिक';

  @override
  String get showroomManual => 'मैनुअल';

  @override
  String get showroomDriveFwd => 'फ़्रंट-व्हील ड्राइव';

  @override
  String get showroomDriveRwd => 'रियर-व्हील ड्राइव';

  @override
  String get showroomDriveAwd => 'ऑल-व्हील ड्राइव';

  @override
  String get showroomForRent => 'किराए के लिए';

  @override
  String get showroomUsed => 'पुरानी';

  @override
  String get showroomNew => 'नई';

  @override
  String get showroomReserved => 'रिज़र्व';

  @override
  String get showroomSold => 'बिक चुकी';

  @override
  String get showroomRented => 'किराए पर गई';

  @override
  String showroomKm(String number) {
    return '$number किमी';
  }

  @override
  String get showroomPriceOnRequest => 'कीमत पूछने पर';

  @override
  String showroomPerDay(String price) {
    return '$price प्रति दिन';
  }

  @override
  String showroomPerWeek(String price) {
    return '$price प्रति हफ़्ता';
  }

  @override
  String get showroomNegotiable => 'मोलभाव संभव';

  @override
  String get showroomFeatured => 'खास';

  @override
  String get showroomSave => 'कार सेव करें';

  @override
  String get showroomUnsave => 'सेव किए से हटाएँ';

  @override
  String get showroomLoadingCar => 'कार लोड हो रही है';

  @override
  String showroomStockNumber(String reference) {
    return 'स्टॉक नं. $reference';
  }

  @override
  String get showroomSpecs => 'स्पेसिफ़िकेशन';

  @override
  String get showroomMileage => 'माइलेज';

  @override
  String get showroomDrive => 'ड्राइव';

  @override
  String get showroomEngine => 'इंजन';

  @override
  String get showroomPower => 'पावर';

  @override
  String showroomHorsepower(int power) {
    return '$power hp';
  }

  @override
  String get showroomSeats => 'सीटें';

  @override
  String get showroomDoors => 'दरवाज़े';

  @override
  String get showroomColour => 'रंग';

  @override
  String get showroomWarranty => 'वारंटी';

  @override
  String showroomMonths(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count महीने',
      one: '$count महीना',
    );
    return '$_temp0';
  }

  @override
  String get showroomFeatures => 'खूबियाँ';

  @override
  String get showroomInspection => 'जाँच';

  @override
  String showroomScore(int score) {
    return '100 में से $score';
  }

  @override
  String showroomInspectedOn(String date) {
    return '$date को जाँच हुई';
  }

  @override
  String get showroomSimilar => 'मिलती-जुलती कारें';

  @override
  String get showroomRentByCall =>
      'यह कार किराए पर लेने के लिए शोरूम को कॉल करें।';

  @override
  String get showroomRentThis => 'यह कार किराए पर लें';

  @override
  String get showroomBookTestDrive => 'टेस्ट ड्राइव बुक करें';

  @override
  String get showroomAsk => 'पूछें';

  @override
  String get showroomFinanceTitle => 'मासिक किस्तें';

  @override
  String showroomPerMonth(String price) {
    return '$price प्रति महीना';
  }

  @override
  String showroomFinanceLine(String down, String percent, String rate) {
    return '$down डाउन ($percent%), $rate% सालाना';
  }

  @override
  String get showroomFinanceNote =>
      'यह अनुमान है, फ़ाइनेंस ऑफ़र नहीं। शर्तें शोरूम तय करता है।';

  @override
  String get showroomVisit => 'शोरूम आएँ';

  @override
  String showroomHours(String opens, String closes) {
    return '$opens से $closes तक खुला';
  }

  @override
  String showroomClosedOn(String days) {
    return '$days को बंद';
  }

  @override
  String get showroomAskTitle => 'शोरूम से पूछें';

  @override
  String get showroomKindQuestion => 'सवाल';

  @override
  String get showroomKindQuote => 'कीमत का कोटेशन';

  @override
  String get showroomKindCallBack => 'मुझे कॉल करें';

  @override
  String showroomInquiryTemplate(String car) {
    return 'नमस्ते, मुझे $car में दिलचस्पी है। क्या यह अभी भी उपलब्ध है?';
  }

  @override
  String get showroomWriteQuestion => 'अपना सवाल लिखें।';

  @override
  String get showroomInquirySent => 'भेज दिया गया। शोरूम आपसे संपर्क करेगा।';

  @override
  String get showroomYourPhone => 'आपका फ़ोन';

  @override
  String get showroomPhoneHelp => 'ताकि शोरूम आपको कॉल कर सके।';

  @override
  String get showroomYourDetails => 'आपकी जानकारी';

  @override
  String get showroomNoteHint => 'शोरूम के लिए नोट (वैकल्पिक)';

  @override
  String get showroomRentOff => 'किराए की सुविधा नहीं';

  @override
  String get showroomRentOffMessage =>
      'यह शोरूम ऐप में कारें किराए पर नहीं देता।';

  @override
  String get showroomNotBookable => 'अभी ऐप में किराए पर नहीं ली जा सकती';

  @override
  String get showroomNotBookableMessage =>
      'किराए के बारे में पूछने के लिए शोरूम को कॉल करें।';

  @override
  String get showroomLoadingDays => 'खाली दिन लोड हो रहे हैं';

  @override
  String get showroomChooseDays => 'अपने दिन चुनें';

  @override
  String get showroomTapPickup =>
      'पहले पिकअप का दिन, फिर लौटाने का दिन टैप करें।';

  @override
  String get showroomTapReturn => 'अब लौटाने का दिन टैप करें।';

  @override
  String get showroomClosedThatDay => 'उस दिन शोरूम बंद रहता है।';

  @override
  String get showroomDaysTaken =>
      'इनमें से कुछ दिन कार बुक है। कृपया दूसरे दिन चुनें।';

  @override
  String showroomDaysRule(int min, int max) {
    return 'इसे $min से $max दिन के लिए किराए पर लें।';
  }

  @override
  String get showroomPickupDay => 'पिकअप';

  @override
  String get showroomReturnDay => 'वापसी';

  @override
  String get showroomTaken => 'बुक है';

  @override
  String get showroomClosed => 'बंद';

  @override
  String get showroomEarlierMonth => 'पिछला महीना';

  @override
  String get showroomLaterMonth => 'अगला महीना';

  @override
  String showroomDaysCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count दिन',
      one: '$count दिन',
    );
    return '$_temp0';
  }

  @override
  String get showroomPickupTime => 'पिकअप का समय';

  @override
  String get showroomDeliveryTime => 'डिलीवरी का समय';

  @override
  String get showroomNoTimesToday =>
      'आज पिकअप का कोई समय बाकी नहीं। कृपया कोई दूसरा दिन चुनें।';

  @override
  String get showroomExtras => 'अतिरिक्त चीज़ें';

  @override
  String get showroomInsurance => 'बीमा';

  @override
  String get showroomDelivery => 'कार मेरे पास लाएँ';

  @override
  String get showroomFree => 'मुफ़्त';

  @override
  String get showroomDeliveryAddress => 'कार पहुँचाने का पता';

  @override
  String get showroomWriteAddress => 'वह पता लिखें जहाँ कार पहुँचानी है।';

  @override
  String showroomRentAndPay(String amount) {
    return 'किराए पर लें और $amount का पेमेंट करें';
  }

  @override
  String get showroomRentNow => 'किराए पर लें';

  @override
  String get showroomRentalBooked => 'आपकी रेंटल बुक हो गई है।';

  @override
  String get showroomPaidMessage => 'धन्यवाद। आपका पेमेंट हो गया।';

  @override
  String get showroomNotPaidMessage =>
      'अभी पेमेंट नहीं हुआ। कार रखने के लिए होल्ड खत्म होने से पहले पेमेंट करें।';

  @override
  String get showroomPriceTitle => 'कीमत';

  @override
  String get showroomRentLabel => 'किराया';

  @override
  String get showroomTotal => 'कुल';

  @override
  String get showroomPayInApp => 'ऐप में पेमेंट हो चुका';

  @override
  String get showroomDepositNow => 'ऐप में डिपॉज़िट दिया';

  @override
  String get showroomAtPickup => 'पिकअप पर';

  @override
  String get showroomSecurityDeposit => 'सिक्योरिटी डिपॉज़िट';

  @override
  String showroomSecurityOnline(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other:
          'अभी ऐप में लिया जाता है और वापसी के $count दिन के अंदर लौटा दिया जाता है।',
      one:
          'अभी ऐप में लिया जाता है और वापसी के $count दिन के अंदर लौटा दिया जाता है।',
      zero: 'अभी ऐप में लिया जाता है और वापसी पर लौटा दिया जाता है।',
    );
    return '$_temp0';
  }

  @override
  String showroomSecurityAtShowroom(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other:
          'पिकअप पर शोरूम में लिया जाता है और वापसी के $count दिन के अंदर लौटा दिया जाता है।',
      one:
          'पिकअप पर शोरूम में लिया जाता है और वापसी के $count दिन के अंदर लौटा दिया जाता है।',
      zero: 'पिकअप पर शोरूम में लिया जाता है और वापसी पर लौटा दिया जाता है।',
    );
    return '$_temp0';
  }

  @override
  String get showroomDueNow => 'अभी देना है';

  @override
  String showroomCancelHours(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'पिकअप से $count घंटे पहले तक मुफ़्त कैंसलेशन।',
      one: 'पिकअप से $count घंटा पहले तक मुफ़्त कैंसलेशन।',
    );
    return '$_temp0';
  }

  @override
  String get showroomRentalTerms => 'किराए की शर्तें';

  @override
  String get showroomRentalTitle => 'रेंटल';

  @override
  String get showroomLoadingRental => 'रेंटल लोड हो रही है';

  @override
  String showroomReference(String reference) {
    return 'बुकिंग $reference';
  }

  @override
  String showroomPayBy(String time) {
    return 'कार रखने के लिए $time तक पेमेंट करें।';
  }

  @override
  String showroomPayAmount(String amount) {
    return '$amount का पेमेंट करें';
  }

  @override
  String get showroomCancelRental => 'रेंटल रद्द करें';

  @override
  String get showroomCancelRentalTitle => 'यह रेंटल रद्द करें?';

  @override
  String get showroomCancelRentalMessage =>
      'कार दूसरों के लिए फिर से खाली हो जाएगी।';

  @override
  String get showroomCancelPaidMessage =>
      'रिफ़ंड शोरूम की कैंसलेशन शर्तों के अनुसार होता है।';

  @override
  String get showroomRentalCancelled => 'रेंटल रद्द हो गई।';

  @override
  String get showroomCancelledByYou => 'आपने यह रेंटल रद्द की।';

  @override
  String get showroomCancelledUnpaid =>
      'समय पर पेमेंट न होने के कारण रद्द हुई।';

  @override
  String get showroomCancelledByShowroom => 'शोरूम ने यह रेंटल रद्द की।';

  @override
  String get showroomYourDays => 'आपके दिन';

  @override
  String get showroomBroughtOn => 'आपके पास पहुँचाई जाएगी';

  @override
  String get showroomBroughtTo => 'पता';

  @override
  String showroomDayAt(String day, String time) {
    return '$day, $time बजे';
  }

  @override
  String get showroomIncluded => 'शामिल';

  @override
  String get showroomPayment => 'पेमेंट';

  @override
  String get showroomState => 'स्थिति';

  @override
  String get showroomRefund => 'रिफ़ंड';

  @override
  String get showroomWhereToPickUp => 'कहाँ से लें';

  @override
  String get showroomBringLicence =>
      'कार लेते समय अपना ड्राइविंग लाइसेंस और पहचान पत्र साथ लाएँ।';

  @override
  String get showroomAwaitingPayment => 'पेमेंट का इंतज़ार';

  @override
  String get showroomConfirmed => 'कन्फ़र्म';

  @override
  String get showroomPickedUp => 'ले ली गई';

  @override
  String get showroomReturned => 'लौटा दी गई';

  @override
  String get showroomCancelled => 'रद्द हुआ';

  @override
  String get showroomUnpaid => 'पेमेंट नहीं हुआ';

  @override
  String get showroomDepositPaid => 'डिपॉज़िट दिया';

  @override
  String get showroomPaid => 'पेड';

  @override
  String get showroomRefundDue => 'रिफ़ंड रास्ते में';

  @override
  String get showroomRefunded => 'रिफ़ंड हो गया';

  @override
  String get showroomSecurityDue => 'देना है';

  @override
  String get showroomSecurityHeld => 'शोरूम के पास है';

  @override
  String get showroomSecurityReturnDue => 'लौटाया जा रहा है';

  @override
  String get showroomSecurityReturned => 'लौटा दिया गया';

  @override
  String get showroomTestDrivesOff => 'टेस्ट ड्राइव उपलब्ध नहीं';

  @override
  String showroomTestDriveIntro(int minutes) {
    return 'शोरूम की टीम के साथ लगभग $minutes मिनट की ड्राइव। दिन और समय चुनें, शोरूम इसकी पुष्टि करेगा।';
  }

  @override
  String get showroomChooseDay => 'दिन';

  @override
  String get showroomChooseTime => 'समय चुनें';

  @override
  String get showroomNoTimesThatDay =>
      'उस दिन कोई खाली समय नहीं। कृपया कोई दूसरा दिन चुनें।';

  @override
  String showroomBookAt(String day, String time) {
    return '$day, $time बजे बुक करें';
  }

  @override
  String get showroomTestDriveBooked =>
      'टेस्ट ड्राइव का अनुरोध भेज दिया गया। शोरूम इसकी पुष्टि करेगा।';

  @override
  String get showroomTestDrive => 'टेस्ट ड्राइव';

  @override
  String get showroomDetails => 'जानकारी';

  @override
  String get showroomHowLong => 'कितनी देर';

  @override
  String showroomMinutes(int minutes) {
    return '$minutes मिनट';
  }

  @override
  String get showroomTheirReply => 'शोरूम का जवाब';

  @override
  String get showroomCancelTestDrive => 'टेस्ट ड्राइव रद्द करें';

  @override
  String get showroomCancelTestDriveTitle => 'यह टेस्ट ड्राइव रद्द करें?';

  @override
  String get showroomCancelTestDriveMessage => 'शोरूम को बता दिया जाएगा।';

  @override
  String get showroomTestDriveCancelled => 'टेस्ट ड्राइव रद्द हो गई।';

  @override
  String get showroomRentals => 'रेंटल';

  @override
  String get showroomTestDrives => 'टेस्ट ड्राइव';

  @override
  String get showroomCarsOffered => 'ऑफ़र की गई कारें';

  @override
  String get showroomInquiries => 'पूछताछ';

  @override
  String get showroomSignInTitle => 'अपनी बुकिंग देखने के लिए साइन इन करें';

  @override
  String get showroomSignInMessage =>
      'आपकी रेंटल, टेस्ट ड्राइव, ऑफ़र की गई कारें और पूछताछ यहाँ रहती हैं।';

  @override
  String get showroomNothingHere => 'यहाँ दिखाने को कुछ नहीं';

  @override
  String get showroomNoRentals => 'अभी कोई रेंटल नहीं';

  @override
  String get showroomNoRentalsMessage => 'आपकी किराए पर ली कारें यहाँ दिखेंगी।';

  @override
  String get showroomSeeCarsForRent => 'किराए की कारें देखें';

  @override
  String showroomDayToDay(String from, String to) {
    return '$from से $to';
  }

  @override
  String get showroomNoTestDrives => 'अभी कोई टेस्ट ड्राइव नहीं';

  @override
  String get showroomNoTestDrivesMessage => 'किसी कार के पेज से बुक करें।';

  @override
  String get showroomOfferAnother => 'एक और कार ऑफ़र करें';

  @override
  String get showroomNoCarsOffered => 'अभी कोई कार ऑफ़र नहीं की';

  @override
  String get showroomNoCarsOfferedMessage =>
      'अपनी कार ऑफ़र करें और शोरूम आपको ऑफ़र देगा।';

  @override
  String showroomOfferOf(String amount) {
    return 'ऑफ़र: $amount';
  }

  @override
  String get showroomAskShowroom => 'शोरूम से सवाल पूछें';

  @override
  String get showroomNoInquiries => 'अभी कोई पूछताछ नहीं';

  @override
  String get showroomNoInquiriesMessage =>
      'शोरूम से पूछे आपके सवाल उनके जवाबों के साथ यहाँ दिखेंगे।';

  @override
  String get showroomCarOffered => 'ऑफ़र की गई कार';

  @override
  String get showroomTheirOffer => 'शोरूम का ऑफ़र';

  @override
  String get showroomWhatYouSent => 'आपने जो भेजा';

  @override
  String get showroomTrim => 'ट्रिम';

  @override
  String get showroomAskingPrice => 'माँगी गई कीमत';

  @override
  String get showroomPhotos => 'फ़ोटो';

  @override
  String get showroomInquiry => 'पूछताछ';

  @override
  String get showroomYouAsked => 'आपने पूछा';

  @override
  String get showroomNoReplyYet => 'अभी कोई जवाब नहीं। शोरूम जल्द जवाब देगा।';

  @override
  String get showroomRequested => 'शोरूम का इंतज़ार';

  @override
  String get showroomCompleted => 'हो गया';

  @override
  String get showroomReceived => 'मिल गया';

  @override
  String get showroomContacted => 'संपर्क में';

  @override
  String get showroomOfferMade => 'ऑफ़र दिया गया';

  @override
  String get showroomBought => 'शोरूम ने खरीद ली';

  @override
  String get showroomDeclined => 'अस्वीकार';

  @override
  String get showroomWaitingReply => 'जवाब का इंतज़ार';

  @override
  String get showroomAnswered => 'जवाब मिल गया';

  @override
  String get showroomClosedInquiry => 'बंद';

  @override
  String get showroomSellOff => 'कार बेचने की सुविधा नहीं';

  @override
  String get showroomSellSignIn =>
      'शोरूम को अपनी कार ऑफ़र करने के लिए साइन इन करें।';

  @override
  String get showroomSellIntro =>
      'अपनी कार के बारे में बताएँ और फ़ोटो जोड़ें। शोरूम उसे देखकर आपको ऑफ़र देगा।';

  @override
  String get showroomYourCar => 'आपकी कार';

  @override
  String get showroomRequired => 'ज़रूरी';

  @override
  String showroomYearRule(int year) {
    return '1950 से $year के बीच का साल';
  }

  @override
  String get showroomMileageKm => 'माइलेज (किमी)';

  @override
  String get showroomTrimOptional => 'ट्रिम (वैकल्पिक)';

  @override
  String get showroomColourOptional => 'रंग (वैकल्पिक)';

  @override
  String showroomPhotosCount(int count, int max) {
    return 'फ़ोटो ($max में से $count)';
  }

  @override
  String get showroomAddPhoto => 'फ़ोटो जोड़ें';

  @override
  String get showroomRemovePhoto => 'फ़ोटो हटाएँ';

  @override
  String get showroomPhotoType => '8 MB तक की JPEG, PNG या WebP फ़ोटो चुनें।';

  @override
  String get showroomPriceAndContact => 'कीमत और संपर्क';

  @override
  String showroomAskingOptional(String currency) {
    return '$currency में आपकी कीमत (वैकल्पिक)';
  }

  @override
  String get showroomAskingHelp => 'शोरूम का ऑफ़र पाने के लिए इसे खाली छोड़ें।';

  @override
  String get showroomNotesOptional => 'कार के बारे में और कुछ (वैकल्पिक)';

  @override
  String showroomSendingPhotos(int index, int total) {
    return 'फ़ोटो भेजी जा रही है $index/$total';
  }

  @override
  String get showroomSendOffer => 'शोरूम को भेजें';

  @override
  String get showroomOfferSent =>
      'भेज दिया गया। शोरूम ऑफ़र के साथ आपसे संपर्क करेगा।';

  @override
  String get showroomSavedSignIn => 'कारें सेव करने के लिए साइन इन करें';

  @override
  String get showroomSavedSignInMessage =>
      'सेव की गई कारें आपके सभी डिवाइस पर रहती हैं।';

  @override
  String get showroomNoSaved => 'अभी कोई सेव कार नहीं';

  @override
  String get showroomNoSavedMessage =>
      'किसी कार को यहाँ रखने के लिए उसके दिल पर टैप करें।';

  @override
  String get showroomBrowseCars => 'कारें देखें';

  @override
  String get noNotificationsMessageShowroom =>
      'आपकी रेंटल, टेस्ट ड्राइव और ऑफ़र की खबरें यहाँ दिखेंगी।';

  @override
  String get showroomNotFound => 'यह नहीं मिला। शायद इसे हटा दिया गया है।';

  @override
  String get boutiquesTitle => 'बुटीक';

  @override
  String get boutiquesLoading => 'बुटीक लोड हो रहे हैं';

  @override
  String get boutiquesEmptyTitle => 'अभी कोई बुटीक नहीं';

  @override
  String get boutiquesEmptyMessage => 'स्टोर के बुटीक यहाँ दिखेंगे।';

  @override
  String boutiqueProductCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count प्रोडक्ट',
      one: '$count प्रोडक्ट',
      zero: 'कोई प्रोडक्ट नहीं',
    );
    return '$_temp0';
  }

  @override
  String boutiqueFrom(String name) {
    return '$name से';
  }

  @override
  String boutiqueOpen(String name) {
    return '$name खोलें';
  }

  @override
  String get boutiqueNoProductsTitle => 'अभी यहाँ कोई प्रोडक्ट नहीं';

  @override
  String get boutiqueNoProductsMessage =>
      'इस बुटीक ने अभी प्रोडक्ट नहीं जोड़े हैं। जल्द दोबारा देखें।';

  @override
  String boutiqueSubtotal(String name, String amount) {
    return '$name: $amount';
  }

  @override
  String offerBuyGetFree(int buy, int get) {
    return '$buy खरीदें, $get मुफ़्त पाएँ';
  }

  @override
  String offerBuyGetPercent(int buy, int get, int percent) {
    return '$buy खरीदें, $get पर $percent% की छूट पाएँ';
  }

  @override
  String offerSaving(String offer, String amount) {
    return '$offer: आपकी $amount की बचत';
  }

  @override
  String get wheelTitle => 'व्हील घुमाएँ';

  @override
  String get wheelBannerText => 'अपने अगले ऑर्डर के लिए डिस्काउंट कोड जीतें।';

  @override
  String get wheelBannerButton => 'घुमाएँ';

  @override
  String get wheelRuleOnce =>
      'एक बार घुमाएँ। हर इनाम एक ऑर्डर के लिए डिस्काउंट कोड है।';

  @override
  String get wheelRuleDay =>
      'दिन में एक बार घुमाएँ। हर इनाम एक ऑर्डर के लिए डिस्काउंट कोड है।';

  @override
  String get wheelRuleWeek =>
      'हफ़्ते में एक बार घुमाएँ। हर इनाम एक ऑर्डर के लिए डिस्काउंट कोड है।';

  @override
  String get wheelSpin => 'घुमाएँ';

  @override
  String get wheelSignIn => 'घुमाने के लिए साइन इन करें';

  @override
  String wheelNextSpin(String when) {
    return 'अगली बार: $when';
  }

  @override
  String get wheelNoMoreSpins => 'आप अपनी बारी ले चुके हैं।';

  @override
  String wheelWon(String label) {
    return 'आपने जीता: $label';
  }

  @override
  String get wheelNoPrizeTitle => 'इस बार कोई इनाम नहीं';

  @override
  String get wheelNoPrizeMessage => 'खेलने के लिए धन्यवाद।';

  @override
  String wheelPercentOff(int percent) {
    return 'आपके ऑर्डर पर $percent% की छूट';
  }

  @override
  String wheelAmountOff(String amount) {
    return 'आपके ऑर्डर पर $amount की छूट';
  }

  @override
  String wheelMinOrder(String amount) {
    return '$amount या ज़्यादा के ऑर्डर पर';
  }

  @override
  String get wheelYourCode => 'आपका कोड';

  @override
  String wheelCodeUntil(String date) {
    return 'एक ऑर्डर के लिए, $date तक';
  }

  @override
  String get wheelCodeExpired => 'इस कोड की समय-सीमा खत्म हो गई है।';

  @override
  String get wheelCopy => 'कॉपी करें';

  @override
  String get wheelCopied => 'कोड कॉपी हो गया';

  @override
  String get wheelUseInCart => 'कार्ट में इस्तेमाल करें';

  @override
  String get wheelClosedTitle => 'व्हील अभी आराम पर है';

  @override
  String get wheelClosedMessage =>
      'अभी घुमाने के लिए कोई व्हील नहीं है। जल्द दोबारा देखें।';

  @override
  String get wheelLastPrize => 'आपका हाल का इनाम';

  @override
  String wheelSemantics(String labels) {
    return 'इनाम व्हील: $labels';
  }

  @override
  String get groupBuyTitle => 'साथ खरीदें';

  @override
  String groupPricePill(String price) {
    return 'ग्रुप कीमत $price';
  }

  @override
  String groupUsualPrice(String price) {
    return 'आम कीमत $price';
  }

  @override
  String groupJoinedOf(int members, int size) {
    return '$size में से $members जुड़े';
  }

  @override
  String groupPlacesLeft(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'बस $count और',
      one: 'बस $count और',
    );
    return '$_temp0';
  }

  @override
  String groupEndsIn(String time) {
    return '$time में खत्म';
  }

  @override
  String groupStartHint(int size) {
    return 'ग्रुप शुरू करें। $size लोग जुड़ने पर हर किसी को यह कीमत मिलती है।';
  }

  @override
  String get groupHowItWorks =>
      'जुड़ना मुफ़्त है। ग्रुप पूरा होने पर आपको इस कीमत का ऑर्डर मिलता है, जिसका पेमेंट 24 घंटे में करना होता है। समय पर पूरा न हो तो कोई पैसा नहीं कटता।';

  @override
  String get groupJoin => 'ग्रुप में जुड़ें';

  @override
  String get groupSignInToJoin => 'जुड़ने के लिए साइन इन करें';

  @override
  String groupYouAreIn(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'आप $count आइटम के साथ ग्रुप में हैं',
      one: 'आप $count आइटम के साथ ग्रुप में हैं',
    );
    return '$_temp0';
  }

  @override
  String get groupLeave => 'ग्रुप छोड़ें';

  @override
  String get groupJoinedMessage =>
      'आप ग्रुप में हैं! ग्रुप पूरा होने पर हम बताएँगे।';

  @override
  String get groupLeftMessage => 'आपने ग्रुप छोड़ दिया।';

  @override
  String get groupCompleteMessage =>
      'ग्रुप पूरा हो गया! 24 घंटे में अपने ऑर्डर का पेमेंट करें।';

  @override
  String get groupInvite => 'दोस्तों को बुलाएँ';

  @override
  String get myGroups => 'मेरे ग्रुप';

  @override
  String get myGroupsEmptyTitle => 'अभी कोई ग्रुप नहीं';

  @override
  String get myGroupsEmptyMessage =>
      'ग्रुप कीमत वाले किसी प्रोडक्ट के ग्रुप में जुड़ें, वह यहाँ दिखेगा।';

  @override
  String get groupStatusOpen => 'खुला';

  @override
  String get groupStatusComplete => 'पूरा';

  @override
  String get groupStatusFailed => 'पूरा नहीं हुआ';

  @override
  String groupPay(String amount) {
    return '$amount का पेमेंट करें';
  }

  @override
  String groupPayBy(String when) {
    return '$when तक पेमेंट करें';
  }

  @override
  String groupPaid(String number) {
    return 'पेमेंट हो गया · ऑर्डर $number';
  }

  @override
  String groupAwaitingPayment(String number) {
    return 'ऑर्डर $number: शॉप के आपका पेमेंट कन्फ़र्म करने का इंतज़ार है।';
  }

  @override
  String get groupPayEnded => 'पेमेंट का समय खत्म हो गया।';

  @override
  String get groupOrderCancelled =>
      '24 घंटे में पेमेंट नहीं हुआ, इसलिए ऑर्डर रद्द हो गया।';

  @override
  String get groupSoldOut =>
      'आपका ऑर्डर बनने से पहले यह बिक गया। आपसे कोई पैसा नहीं लिया गया।';

  @override
  String get groupUnavailable =>
      'यह अब उपलब्ध नहीं है, इसलिए कोई ऑर्डर नहीं बना। आपसे कोई पैसा नहीं लिया गया।';

  @override
  String get groupFailedNote =>
      'समय पर पर्याप्त लोग नहीं जुड़े। आपसे कोई पैसा नहीं लिया गया।';

  @override
  String get groupPaidMessage => 'पेमेंट हो गया। धन्यवाद!';

  @override
  String get groupNotPaidMessage =>
      'अभी पेमेंट नहीं हुआ। आप \"मेरे ग्रुप\" से पेमेंट कर सकते हैं।';

  @override
  String groupProgressSemantics(int members, int size) {
    return 'ग्रुप: $size में से $members जुड़े';
  }

  @override
  String get groupPlaceHint => 'ग्रुप पूरा होने पर आपका ऑर्डर यहाँ आएगा।';

  @override
  String get shopLiveTitle => 'लाइव शॉपिंग';

  @override
  String get shopLiveNowBadge => 'अभी लाइव';

  @override
  String get shopLiveBannerText =>
      'देखें और हम जो प्रोडक्ट दिखाते हैं, उन्हें खरीदें।';

  @override
  String get shopLiveBannerWatch => 'देखें';

  @override
  String shopLiveBannerNext(String when) {
    return 'अगला लाइव: $when';
  }

  @override
  String get shopLiveBannerDetails => 'जानकारी';

  @override
  String get shopLiveStartsIn => 'शुरू होने में';

  @override
  String shopLiveStartsAt(String when) {
    return '$when को शुरू';
  }

  @override
  String get shopLiveStartingSoon => 'जल्द शुरू';

  @override
  String get shopLiveUnitDays => 'दिन';

  @override
  String get shopLiveUnitHours => 'घंटे';

  @override
  String get shopLiveUnitMinutes => 'मिनट';

  @override
  String get shopLiveUnitSeconds => 'से.';

  @override
  String get shopLiveRemindMe => 'मुझे याद दिलाएँ';

  @override
  String get shopLiveRemindSignIn => 'रिमाइंडर के लिए साइन इन करें';

  @override
  String get shopLiveReminded => 'हम आपको याद दिलाएँगे';

  @override
  String get shopLiveRemindedHint => 'शुरू होने पर आपको नोटिफ़िकेशन मिलेगा।';

  @override
  String get shopLiveRemindOff => 'याद न दिलाएँ';

  @override
  String get shopLiveNowShowing => 'अभी दिख रहा है';

  @override
  String get shopLiveProducts => 'इस लाइव में';

  @override
  String get shopLiveEndedTitle => 'यह लाइव खत्म हो गया है';

  @override
  String get shopLiveEndedMessage => 'इसके प्रोडक्ट अब भी खरीद सकते हैं।';

  @override
  String get shopLiveCancelledTitle => 'यह लाइव रद्द कर दिया गया';

  @override
  String get shopLiveCancelledMessage =>
      'यह नहीं होगा। इसके प्रोडक्ट अब भी खरीद सकते हैं।';

  @override
  String shopLiveOpenOn(String platform) {
    return '$platform पर खोलें';
  }

  @override
  String shopLiveVideoSemantics(String title) {
    return 'लाइव वीडियो: $title';
  }

  @override
  String get shopLiveMissingTitle => 'यह लाइव उपलब्ध नहीं है';

  @override
  String get shopLiveMissingMessage =>
      'शायद इसे हटा दिया गया है। इसकी जगह शॉप देखें।';

  @override
  String get roadTabNow => 'अभी';

  @override
  String get roadTabJobs => 'काम';

  @override
  String get roadTabDays => 'मेरे दिन';

  @override
  String get roadHeadingTo => 'आप जा रहे हैं';

  @override
  String get roadPickUpFrom => 'यहाँ से लें';

  @override
  String get roadCollectCash => 'कैश लें';

  @override
  String get roadNothingToCollect => 'कुछ वसूलना नहीं';

  @override
  String get roadNewJobs => 'नए काम';

  @override
  String get roadCashToday => 'आज का कैश';

  @override
  String get roadDeliveredToday => 'आज डिलीवर किए';

  @override
  String get roadCashCollected => 'लिया गया कैश';

  @override
  String get roadDeliveries => 'डिलीवरी';

  @override
  String get roadDistance => 'दूरी';

  @override
  String get roadKm => 'किमी';

  @override
  String get roadGoOnDuty => 'ड्यूटी पर जाएँ';

  @override
  String get roadOffTitle => 'आप ड्यूटी से बाहर हैं';

  @override
  String get roadOffMessage =>
      'ड्यूटी पर लौटने तक आपको नए काम नहीं दिए जाएँगे।';

  @override
  String get roadFreeTitle => 'रास्ता साफ़ है';

  @override
  String get roadFreeMessage =>
      'अभी आपके पास कोई काम नहीं। नया काम यहाँ दिखेगा और आपको नोटिफ़िकेशन मिलेगा।';

  @override
  String get roadMine => 'आपके पास';

  @override
  String get roadAssignedByCompany =>
      'काम आपकी कंपनी देती है। देते ही वे यहाँ दिखते हैं।';

  @override
  String get roadNoneWaiting => 'अभी कोई काम राइडर के इंतज़ार में नहीं है।';

  @override
  String get roadGoOnToSee => 'इंतज़ार वाले काम देखने के लिए ड्यूटी पर जाएँ।';

  @override
  String get roadTake => 'काम लें';

  @override
  String get roadSlidePickedUp => 'उठाने के बाद स्लाइड करें';

  @override
  String get roadSlideOnTheWay => 'निकलते समय स्लाइड करें';

  @override
  String get roadSlideDelivered => 'डिलीवर करने के बाद स्लाइड करें';

  @override
  String get roadCall => 'कॉल करें';

  @override
  String get roadDetails => 'काम की जानकारी';

  @override
  String get roadStages => 'अब तक क्या हुआ';

  @override
  String get roadDone => 'पूरे हुए काम';

  @override
  String get roadNoneDone => 'आपके पिछले 30 दिनों के पूरे काम यहाँ दिखते हैं।';

  @override
  String get roadPeriodToday => 'आज';

  @override
  String get roadPeriodWeek => '7 दिन';

  @override
  String get roadPeriodMonth => '30 दिन';

  @override
  String get roadCashNote =>
      'ग्राहकों ने आपको कैश में जो दिया, आपकी कंपनी के लिए। यह आपकी कमाई नहीं है।';

  @override
  String get roadDeliveredTitle => 'डिलीवर हो गया';

  @override
  String roadDeliveredCash(String amount) {
    return 'इस काम से आपके पास आपकी कंपनी का $amount कैश है।';
  }

  @override
  String get roadNext => 'जारी रखें';

  @override
  String roadContactCompany(String company) {
    return '$company से संपर्क करें';
  }

  @override
  String roadMoreJobs(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'आपके पास $count और काम',
      one: 'आपके पास $count और काम',
    );
    return '$_temp0';
  }

  @override
  String roadSince(String time) {
    return '$time से';
  }

  @override
  String get roadMarkDelivered => 'अभी डिलीवर मार्क करें?';

  @override
  String get roadMarkDeliveredMessage =>
      'ग्राहक को बताया जाएगा कि उनका पार्सल डिलीवर हो गया।';

  @override
  String get roadRecenter => 'पूरा रूट दिखाएँ';

  @override
  String get roadSignInTitle => 'आपकी कंपनियों के साथ सड़क पर';

  @override
  String get roadPay => 'आपका वेतन';

  @override
  String get roadEarned => 'आपने जो कमाया';

  @override
  String get roadEarnedToday => 'आज की कमाई';

  @override
  String get roadPayNote =>
      'आपका वेतन आपकी कंपनी की दरों से गिना जाता है और कंपनी ही आपको देती है। कैश आपकी कंपनी का है।';

  @override
  String giftSentenceName(String name) {
    return '$name के लिए फूल';
  }

  @override
  String giftSentenceOccasion(String words) {
    return '$words कहने के लिए';
  }

  @override
  String giftSentenceCity(String city) {
    return '$city में';
  }

  @override
  String giftSentenceWhen(String when) {
    return 'पहुँचें $when';
  }

  @override
  String get giftSentenceNameHint => 'नाम';

  @override
  String get giftSentenceOccasionHint => 'कुछ प्यारा';

  @override
  String get giftSentenceCityHint => 'शहर';

  @override
  String get giftSentenceWhenHint => 'आपके चुने दिन';

  @override
  String get giftSentenceNameTitle => 'फूल किसके लिए हैं?';

  @override
  String get giftSentenceOccasionTitle => 'आप क्या कहना चाहेंगे?';

  @override
  String get giftSentenceCityTitle => 'इन्हें कहाँ भेजना है?';

  @override
  String get giftSentenceWhenTitle => 'ये कब पहुँचें?';

  @override
  String get giftSentenceShow => 'फूल दिखाएँ';

  @override
  String get giftSentenceKept =>
      'आपके उत्तर ऑर्डर का विवरण अपने आप भर देते हैं।';

  @override
  String get giftPhraseLove => 'तुमसे प्यार है';

  @override
  String get giftPhraseBirthday => 'जन्मदिन मुबारक';

  @override
  String get giftPhraseAnniversary => 'सालगिरह मुबारक';

  @override
  String get giftPhraseCongratulations => 'बधाई हो';

  @override
  String get giftPhraseBaby => 'नन्हे मेहमान का स्वागत';

  @override
  String get giftPhraseGetWell => 'जल्दी ठीक हो जाओ';

  @override
  String get giftPhraseThanks => 'धन्यवाद';

  @override
  String get giftPhraseSorry => 'माफ़ करना';

  @override
  String get giftPhraseSympathy => 'मैं साथ हूँ';

  @override
  String get giftPhraseEid => 'ईद मुबारक';

  @override
  String get giftPhraseMothers => 'मातृ दिवस मुबारक';

  @override
  String giftCardWrites(String name) {
    return '$name के लिए कार्ड';
  }

  @override
  String get giftCardSomeone => 'किसी अपने';

  @override
  String get giftCardUse => 'यह कार्ड चुनें';

  @override
  String get giftCardAnother => 'दूसरी पंक्ति';

  @override
  String get giftCardKept => 'आपके ऑर्डर के लिए सहेजा गया';

  @override
  String get showcaseTurnHint => 'फूल घुमाएँ: हर पंखुड़ी एक गुलदस्ता है';

  @override
  String get flowerRed => 'लाल';

  @override
  String get flowerPink => 'गुलाबी';

  @override
  String get flowerOrange => 'नारंगी';

  @override
  String get flowerYellow => 'पीला';

  @override
  String get flowerWhite => 'सफ़ेद';

  @override
  String get flowerPurple => 'बैंगनी';

  @override
  String get flowerBlue => 'नीला';

  @override
  String giftClock(int hours, int minutes) {
    return 'आज डिलीवरी के लिए $hours घं $minutes मि में ऑर्डर करें';
  }

  @override
  String flowerStems(int count) {
    return '$count फूल';
  }

  @override
  String flowerEach(String price) {
    return '$price प्रति फूल';
  }

  @override
  String get flowerShopTitle => 'सभी गुलदस्ते';

  @override
  String get flowerViewCards => 'कार्ड';

  @override
  String get flowerViewIndex => 'सूची';

  @override
  String get realtyTabHome => 'देखें';

  @override
  String get realtyTabMine => 'मेरा घर';

  @override
  String get realtyProjects => 'प्रोजेक्ट';

  @override
  String get realtyProperties => 'संपत्तियाँ';

  @override
  String realtyFrom(String price) {
    return '$price से';
  }

  @override
  String get realtyAskPrice => 'कीमत पूछें';

  @override
  String get realtyForSale => 'बिक्री के लिए';

  @override
  String get realtyForRent => 'किराये के लिए';

  @override
  String get realtyReadyNow => 'अभी तैयार';

  @override
  String realtyHandover(String date) {
    return 'कब्ज़ा $date';
  }

  @override
  String realtyArea(String area) {
    return '$area वर्ग मी';
  }

  @override
  String realtyAreaFeet(String area) {
    return '$area वर्ग फ़ुट';
  }

  @override
  String realtyFloor(String floor) {
    return 'मंज़िल $floor';
  }

  @override
  String get realtyGround => 'भूतल';

  @override
  String realtyUnit(String code) {
    return 'घर $code';
  }

  @override
  String get realtyAvailable => 'उपलब्ध';

  @override
  String get realtyReserved => 'आरक्षित';

  @override
  String get realtySold => 'बिक चुका';

  @override
  String get realtySeeProject => 'प्रोजेक्ट देखें';

  @override
  String get realtyPickFloor => 'घर देखने के लिए मंज़िल चुनें';

  @override
  String get realtyModels => 'घर के प्रकार';

  @override
  String get realtyFeatures => 'सुविधाएँ';

  @override
  String get realtyAbout => 'विवरण';

  @override
  String get realtyLocation => 'स्थान';

  @override
  String get realtyOpenMap => 'नक्शा खोलें';

  @override
  String get realtyFloorPlan => 'फ़्लोर प्लान';

  @override
  String get realtyTour => 'अंदर से देखें';

  @override
  String get realtyTourHint => 'चारों ओर देखने के लिए खींचें';

  @override
  String get realtyVideo => 'वीडियो देखें';

  @override
  String get realtyInstalments => 'आपकी किस्तें';

  @override
  String get realtyDown => 'डाउन पेमेंट';

  @override
  String realtyOverYears(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count साल में',
    );
    return '$_temp0';
  }

  @override
  String get realtyEvery1 => 'हर महीने';

  @override
  String get realtyEvery3 => 'हर 3 महीने';

  @override
  String get realtyEvery6 => 'हर 6 महीने';

  @override
  String get realtyEvery12 => 'हर साल';

  @override
  String get realtyPlanNote => 'डाउन पेमेंट और किस्तें मिलाकर कीमत बनती है।';

  @override
  String get realtyBookVisit => 'विज़िट बुक करें';

  @override
  String get realtyAsk => 'सवाल पूछें';

  @override
  String get realtyAskHint => 'आप क्या जानना चाहते हैं?';

  @override
  String get realtySend => 'भेजें';

  @override
  String get realtyAsked => 'भेज दिया। कार्यालय आपसे संपर्क करेगा।';

  @override
  String get realtyChooseDay => 'दिन चुनें';

  @override
  String get realtyChooseTime => 'समय चुनें';

  @override
  String get realtyNote => 'कुछ और बताना है? (वैकल्पिक)';

  @override
  String get realtyVisitBooked => 'आपकी विज़िट बुक हो गई';

  @override
  String get realtyVisitBookedText => 'कार्यालय जल्द ही पुष्टि करेगा।';

  @override
  String get realtyNoSlots =>
      'अभी कोई समय उपलब्ध नहीं है। कृपया कार्यालय से संपर्क करें।';

  @override
  String get realtyCall => 'कॉल करें';

  @override
  String get realtySearchHint => 'प्रोजेक्ट, इलाका या घर नंबर';

  @override
  String get realtyAny => 'सभी';

  @override
  String get realtyBudget => 'बजट';

  @override
  String realtyUpTo(String price) {
    return '$price तक';
  }

  @override
  String get realtyKind => 'प्रकार';

  @override
  String get realtyBedroomsLabel => 'बेडरूम';

  @override
  String get realtyBathroomsLabel => 'बाथरूम';

  @override
  String get realtyAreaLabel => 'क्षेत्रफल';

  @override
  String get realtyPriceLabel => 'कीमत';

  @override
  String get realtyFloorLabel => 'मंज़िल';

  @override
  String realtyAtLeast(int count) {
    return '$count+';
  }

  @override
  String realtyShowHomes(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count घर दिखाएँ',
      zero: 'कोई घर नहीं',
    );
    return '$_temp0';
  }

  @override
  String realtyAvailableCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count घर उपलब्ध',
      zero: 'कोई उपलब्ध नहीं',
    );
    return '$_temp0';
  }

  @override
  String realtyBedrooms(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count बेडरूम',
    );
    return '$_temp0';
  }

  @override
  String get realtyClear => 'साफ़ करें';

  @override
  String get realtyFilters => 'फ़िल्टर';

  @override
  String get realtySortArea => 'सबसे बड़ा पहले';

  @override
  String get realtyNothing => 'कुछ नहीं मिला';

  @override
  String get realtyNothingText => 'खोज बदलें या कार्यालय से पूछें।';

  @override
  String get realtySavedEmpty => 'अभी कुछ सेव नहीं है';

  @override
  String get realtySavedEmptyText =>
      'घर को यहाँ रखने और तुलना के लिए दिल दबाएँ।';

  @override
  String get realtyCompare => 'तुलना करें';

  @override
  String get realtyCompareText => 'तुलना के लिए दो या तीन घर चुनें।';

  @override
  String get realtySave => 'सेव करें';

  @override
  String get realtyUnsave => 'सेव से हटाएँ';

  @override
  String get realtyVisits => 'मेरी विज़िट';

  @override
  String get realtyVisitRequested => 'पुष्टि बाकी';

  @override
  String get realtyVisitConfirmed => 'पुष्टि हो गई';

  @override
  String get realtyVisitDone => 'देख लिया';

  @override
  String get realtyVisitMissed => 'छूट गई';

  @override
  String get realtyVisitCancelled => 'रद्द';

  @override
  String get realtyCancelVisit => 'विज़िट रद्द करें';

  @override
  String get realtyCancelVisitSure => 'यह विज़िट रद्द करें?';

  @override
  String realtyContract(String number) {
    return 'अनुबंध $number';
  }

  @override
  String get realtyContractRead => 'पढ़ें और सहमति दें';

  @override
  String get realtyPaid => 'भुगतान किया';

  @override
  String get realtyLeft => 'बाकी';

  @override
  String realtyNextPayment(String amount, String date) {
    return 'अगला भुगतान: $amount, $date';
  }

  @override
  String get realtyLate => 'देर हो गई';

  @override
  String get realtyPayments => 'भुगतान';

  @override
  String realtyInstalmentN(String n) {
    return 'किस्त $n';
  }

  @override
  String get realtyTerms => 'शर्तें';

  @override
  String get realtyAgree => 'मैंने अनुबंध पढ़ लिया है और सहमत हूँ।';

  @override
  String get realtyFullName => 'आपका पूरा नाम';

  @override
  String get realtySign => 'सहमत और हस्ताक्षर';

  @override
  String realtySigned(String date, String name) {
    return '$name ने हस्ताक्षर किए, $date';
  }

  @override
  String get realtySignedDone => 'हस्ताक्षर हो गए। नए घर की बधाई!';

  @override
  String get realtyMineEmpty => 'आपकी विज़िट और अनुबंध यहाँ दिखेंगे';

  @override
  String get realtySignInText =>
      'विज़िट, अनुबंध और भुगतान देखने के लिए साइन इन करें।';

  @override
  String get realtyNoProjects => 'पहले प्रोजेक्ट जल्द आ रहे हैं';

  @override
  String get realtyOffice => 'हमसे बात करें';

  @override
  String get hsTabHome => 'सेवाएँ';

  @override
  String get hsTabOrders => 'मेरे अनुरोध';

  @override
  String get hsTabWork => 'मेरा काम';

  @override
  String get hsYourAddress => 'आपका पता';

  @override
  String get hsSetAddress => 'अपना पता चुनें';

  @override
  String get hsChangeAddress => 'पता बदलें';

  @override
  String hsNearestJob(String job) {
    return 'सबसे नज़दीकी $job';
  }

  @override
  String get hsNearYou => 'आपके सबसे पास';

  @override
  String get hsTopRated => 'सबसे अच्छी रेटिंग';

  @override
  String get hsNew => 'नया';

  @override
  String hsMeters(String m) {
    return '$m मी';
  }

  @override
  String get hsAway => 'दूर';

  @override
  String get hsNotServed => 'हम अभी इस पते पर सेवा नहीं देते।';

  @override
  String get hsNobodyNear => 'अभी इस पते के पास कोई उपलब्ध नहीं है।';

  @override
  String get hsConfirmAddress => 'पता पक्का करें';

  @override
  String get hsMoveMap => 'नक्शे को अपने दरवाज़े तक ले जाएँ';

  @override
  String get hsSearchStreet => 'सड़क खोजें';

  @override
  String get hsNoStreet => 'इस नाम की कोई जगह नहीं';

  @override
  String get hsDoor => 'मंज़िल, फ़्लैट या पहचान';

  @override
  String get hsWhatProblem => 'क्या समस्या है?';

  @override
  String get hsWhichService => 'आपको क्या चाहिए?';

  @override
  String get hsOtherProblem => 'कुछ और';

  @override
  String get hsDescribe => 'कुछ शब्दों में बताएँ';

  @override
  String get hsSend => 'अनुरोध भेजें';

  @override
  String get hsAddPhoto => 'फ़ोटो जोड़ें';

  @override
  String get hsCamera => 'फ़ोटो खींचें';

  @override
  String get hsGallery => 'फ़ोटो में से चुनें';

  @override
  String get hsNow => 'अभी';

  @override
  String get hsWhen => 'कब?';

  @override
  String get hsDayOver => 'आज का समय खत्म। दूसरा दिन चुनें।';

  @override
  String hsFirstTo(String name) {
    return 'पहले $name को मिलेगा';
  }

  @override
  String get hsCash => 'नकद';

  @override
  String get hsCard => 'कार्ड';

  @override
  String hsAskFor(String name) {
    return '$name को बुलाएँ';
  }

  @override
  String get hsWorks => 'पिछले काम की फ़ोटो';

  @override
  String hsRatings(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count रेटिंग',
      zero: 'अभी कोई रेटिंग नहीं',
    );
    return '$_temp0';
  }

  @override
  String hsJobs(int count) {
    return 'काम';
  }

  @override
  String hsPrices(int count) {
    return 'कीमतें';
  }

  @override
  String get hsAsking =>
      'हमने आपके सबसे पास वालों से पूछा है। उनकी कीमतें यहाँ आएँगी।';

  @override
  String hsUntil(String time) {
    return 'कीमतें $time तक आएँगी';
  }

  @override
  String get hsTagNearest => 'सबसे पास';

  @override
  String get hsTagCheapest => 'सबसे कम कीमत';

  @override
  String get hsTagRated => 'सबसे अच्छी रेटिंग';

  @override
  String hsChoosePrice(String price) {
    return '$price चुनें';
  }

  @override
  String get hsArrival => 'पहुँचेंगे';

  @override
  String get hsWarranty => 'वारंटी';

  @override
  String get hsPaying => 'काम के बाद भुगतान';

  @override
  String hsDays(int count) {
    return '$count दिन';
  }

  @override
  String hsMinutes(int count) {
    return 'मिनट';
  }

  @override
  String get hsCancelRequest => 'अनुरोध रद्द करें';

  @override
  String get hsCancelSure => 'यह अनुरोध रद्द करें?';

  @override
  String get hsWaitingPrices => 'कीमतों का इंतज़ार';

  @override
  String hsChosen(String name) {
    return '$name तैयार हो रहे हैं';
  }

  @override
  String hsOnTheWay(String name) {
    return '$name रास्ते में हैं';
  }

  @override
  String hsArrived(String name) {
    return '$name दरवाज़े पर हैं';
  }

  @override
  String hsWorking(String name) {
    return '$name काम कर रहे हैं';
  }

  @override
  String get hsDone => 'काम पूरा';

  @override
  String get hsCancelled => 'रद्द';

  @override
  String get hsExpired => 'समय पर किसी ने जवाब नहीं दिया';

  @override
  String get hsAskAgain => 'फिर से पूछें';

  @override
  String get hsMessage => 'संदेश';

  @override
  String get hsMessages => 'संदेश';

  @override
  String get hsMessagesEmpty => 'जो मदद करे वह लिखें: गेट, पार्किंग, मंज़िल।';

  @override
  String get hsMessagesClosed => 'काम पूरा हो गया है, इसलिए बातचीत बंद है।';

  @override
  String get hsWrite => 'संदेश लिखें';

  @override
  String hsHowWas(String name) {
    return '$name का काम कैसा रहा?';
  }

  @override
  String get hsRateHint => 'कुछ और कहना है? (वैकल्पिक)';

  @override
  String get hsSendRating => 'रेटिंग भेजें';

  @override
  String get hsThanks => 'धन्यवाद';

  @override
  String hsPayNow(String price) {
    return '$price चुकाएँ';
  }

  @override
  String get hsPaid => 'भुगतान हो गया';

  @override
  String get hsNotPaid => 'अभी भुगतान बाकी';

  @override
  String hsWarrantyUntil(String date) {
    return '$date तक वारंटी में';
  }

  @override
  String get hsWarrantyOver => 'वारंटी खत्म';

  @override
  String get hsWarrantyJob => 'वारंटी में मुफ़्त';

  @override
  String get hsRepairAgain => 'फिर से मुफ़्त ठीक करवाएँ';

  @override
  String get hsRepairHint => 'फिर क्या हुआ?';

  @override
  String get hsComplain => 'शिकायत करें';

  @override
  String get hsComplainHint => 'कंपनी को बताएँ क्या हुआ';

  @override
  String get hsComplaintSent => 'कंपनी को आपकी शिकायत मिल गई';

  @override
  String get hsComplaintOpen => 'आपकी शिकायत देखी जा रही है';

  @override
  String get hsComplaintReply => 'कंपनी का जवाब';

  @override
  String get hsCallCompany => 'कंपनी को कॉल करें';

  @override
  String get hsOrdersEmpty => 'आपके अनुरोध वारंटी के साथ यहाँ होंगे।';

  @override
  String get hsWorkWithUs => 'हमारे साथ काम करें';

  @override
  String get hsJoinTitle => 'अपने पास काम पाएँ';

  @override
  String get hsJoinText =>
      'आपके पास के लोग पूछते हैं, आप अपनी कीमत भेजते हैं और तय करते हैं कि कितनी दूर जाएँगे।';

  @override
  String get hsJoin => 'काम के लिए आवेदन करें';

  @override
  String get hsJoinAgain => 'फिर से आवेदन करें';

  @override
  String get hsJoinClosed => 'अभी हम नए लोग नहीं ले रहे';

  @override
  String get hsJoinClosedText =>
      'अगर आप पहले से कंपनी के साथ काम करते हैं तो कॉल करें।';

  @override
  String get hsWaiting => 'हम आपके काग़ज़ देख रहे हैं';

  @override
  String get hsWaitingText => 'शुरू करने का समय आने पर सूचना मिलेगी।';

  @override
  String get hsRefused => 'आपका आवेदन स्वीकार नहीं हुआ';

  @override
  String get hsRefusedText => 'आप जानकारी बदलकर फिर से आवेदन कर सकते हैं।';

  @override
  String get hsPaused => 'आपका खाता रोका गया है';

  @override
  String get hsPausedText =>
      'कंपनी ने इसे रोका है। कारण जानने के लिए कॉल करें।';

  @override
  String get hsOnline => 'अनुरोध ले रहे हैं';

  @override
  String get hsOffline => 'बंद';

  @override
  String get hsNoneNear => 'अभी पास में कोई अनुरोध नहीं';

  @override
  String get hsNoneNearText => 'अगला आने पर सूचना मिलेगी।';

  @override
  String get hsYouAreOff => 'आप बंद हैं';

  @override
  String get hsYouAreOffText => 'ऊपर चालू करें, पास के अनुरोध यहाँ आएँगे।';

  @override
  String get hsWorkArea => 'आप कहाँ काम करते हैं';

  @override
  String get hsMoveMapWork => 'नक्शे को वहाँ ले जाएँ जहाँ से आप निकलते हैं';

  @override
  String get hsChooseOnMap => 'नक्शे पर चुनें';

  @override
  String get hsOnMap => 'नक्शे पर';

  @override
  String get hsMyPage => 'आपका पेज';

  @override
  String get hsAskedForYou => 'आपको ही बुलाया है';

  @override
  String get hsSendPrice => 'अपनी कीमत भेजें';

  @override
  String get hsChangePrice => 'कीमत बदलें';

  @override
  String get hsYourPrice => 'आपकी कीमत';

  @override
  String hsYourPriceIs(String price) {
    return 'आपकी कीमत: $price';
  }

  @override
  String get hsPriceSent => 'ग्राहक को आपकी कीमत मिल गई';

  @override
  String get hsOfferNote => 'ग्राहक के लिए संदेश (वैकल्पिक)';

  @override
  String get hsNone => 'कोई नहीं';

  @override
  String get hsPass => 'मेरे लिए नहीं';

  @override
  String get hsWithdraw => 'कीमत वापस लें';

  @override
  String get hsGo => 'मैं रास्ते में हूँ';

  @override
  String get hsIAmThere => 'मैं दरवाज़े पर हूँ';

  @override
  String get hsStart => 'काम शुरू करें';

  @override
  String get hsStepDone => 'काम पूरा हुआ';

  @override
  String get hsFinishSure => 'क्या काम पूरा हो गया?';

  @override
  String hsCollect(String price) {
    return '$price नकद लें';
  }

  @override
  String get hsCollected => 'मिल गया, काम पूरा हुआ';

  @override
  String get hsGiveBack => 'मैं यह काम नहीं कर सकता';

  @override
  String get hsGiveBackSure => 'यह काम छोड़ें? ग्राहक को बताया जाएगा।';

  @override
  String get hsDirections => 'रास्ता';

  @override
  String get hsStepNew => 'नया';

  @override
  String get hsStepWay => 'रास्ते में';

  @override
  String get hsStepThere => 'दरवाज़े पर';

  @override
  String get hsStepWorking => 'काम जारी';

  @override
  String get hsYours => 'इस काम से आपका हिस्सा';

  @override
  String get hsNotRated => 'ग्राहक ने अभी रेटिंग नहीं दी';

  @override
  String get hsYourPhoto => 'आपकी फ़ोटो';

  @override
  String get hsYourName => 'आपका नाम';

  @override
  String get hsWhatYouDo => 'आप क्या काम करते हैं?';

  @override
  String get hsPapers => 'आपके काग़ज़';

  @override
  String get hsPapersText => 'पहचान जाँचने के लिए सिर्फ़ कंपनी देखती है।';

  @override
  String get hsAboutYou => 'आपके बारे में';

  @override
  String get hsAboutYouHint => 'कितने साल का काम और आपकी ख़ासियत (वैकल्पिक)';

  @override
  String get hsSendApplication => 'आवेदन भेजें';

  @override
  String get hsYourWorks => 'आपके काम की फ़ोटो';

  @override
  String get hsSaid => 'लोगों ने क्या कहा';

  @override
  String get hsJobsTitle => 'मेरे काम';

  @override
  String get hsNoJobs => 'कुछ तय नहीं है। ग्राहकों के दिए काम यहाँ होंगे।';

  @override
  String get hsPastJobs => 'पिछले';

  @override
  String get hsEarnings => 'कमाई';

  @override
  String get hsOwedToYou => 'कंपनी पर आपका बकाया';

  @override
  String get hsOwedText => 'कार्ड से चुकाए गए कामों में आपका हिस्सा।';

  @override
  String get hsYouOwe => 'आप पर कंपनी का बकाया';

  @override
  String get hsYouOweText => 'आपके लिए नकद में उसका हिस्सा।';

  @override
  String get hsToday => 'आज';

  @override
  String get hsWeek => '7 दिन';

  @override
  String get hsMonth => '30 दिन';

  @override
  String get hsRowJob => 'कार्ड से चुकाया काम';

  @override
  String get hsRowShare => 'नकद काम में कंपनी का हिस्सा';

  @override
  String get hsRowPaid => 'आपको भुगतान';

  @override
  String get hsRowGiven => 'आपने कंपनी को दिया';

  @override
  String get hsRowOther => 'कंपनी का बदलाव';
}
