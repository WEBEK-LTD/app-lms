// ignore: unused_import
import 'package:intl/intl.dart' as intl;

import 'app_localizations.dart';

// ignore_for_file: type=lint

/// The translations for Turkish (`tr`).
class AppLocalizationsTr extends AppLocalizations {
  AppLocalizationsTr([String locale = 'tr']) : super(locale);

  @override
  String get languageName => 'Türkçe';

  @override
  String get tabHome => 'Ana sayfa';

  @override
  String get tabCourses => 'Kurslar';

  @override
  String get tabMyCourses => 'Kurslarım';

  @override
  String get tabAccount => 'Hesap';

  @override
  String get tabShop => 'Mağaza';

  @override
  String get tabCart => 'Sepet';

  @override
  String get tabBook => 'Randevu al';

  @override
  String get tabAppointments => 'Randevular';

  @override
  String get tabFavorites => 'Favoriler';

  @override
  String get tabMessages => 'Mesajlar';

  @override
  String get loadingPage => 'Sayfa yükleniyor';

  @override
  String get pageEmptyTitle => 'Burada henüz bir şey yok';

  @override
  String get playVideo => 'Videoyu oynat';

  @override
  String get savedItem => 'Kaydedildi';

  @override
  String itemCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count öğe',
      one: '1 öğe',
    );
    return '$_temp0';
  }

  @override
  String get searchListingsHint => 'Yer veya ilan no.';

  @override
  String get filters => 'Filtreler';

  @override
  String filtersActive(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Filtreler, $count etkin',
      one: 'Filtreler, 1 etkin',
    );
    return '$_temp0';
  }

  @override
  String sortBy(String order) {
    return 'Sıralama: $order';
  }

  @override
  String get sortNewest => 'En yeni';

  @override
  String get sortPriceLowHigh => 'Fiyat: düşükten yükseğe';

  @override
  String get sortPriceHighLow => 'Fiyat: yüksekten düşüğe';

  @override
  String get sortLargest => 'Önce en büyük';

  @override
  String get filterAll => 'Tümü';

  @override
  String get filterAny => 'Farketmez';

  @override
  String get forSale => 'Satılık';

  @override
  String get forRent => 'Kiralık';

  @override
  String get featured => 'Öne çıkan';

  @override
  String get negotiable => 'Pazarlığa açık';

  @override
  String pricePerMonth(String price) {
    return '$price / ay';
  }

  @override
  String pricePerYear(String price) {
    return '$price / yıl';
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
      other: '$count yatak odası',
      one: '1 yatak odası',
    );
    return '$_temp0';
  }

  @override
  String bathroomsCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count banyo',
      one: '1 banyo',
    );
    return '$_temp0';
  }

  @override
  String get loadingListings => 'İlanlar yükleniyor';

  @override
  String get loadingMoreListings => 'Daha fazla ilan yükleniyor';

  @override
  String get noListingsTitle => 'İlan bulunamadı';

  @override
  String get noListingsMessage =>
      'Başka kelimeler veya daha az filtre deneyin.';

  @override
  String get propertyType => 'Mülk tipi';

  @override
  String get city => 'Şehir';

  @override
  String get district => 'İlçe';

  @override
  String get priceRange => 'Fiyat';

  @override
  String get areaRange => 'Alan';

  @override
  String get bedrooms => 'Yatak odası';

  @override
  String get bathrooms => 'Banyo';

  @override
  String get minimum => 'En az';

  @override
  String get maximum => 'En çok';

  @override
  String get reset => 'Sıfırla';

  @override
  String get showResults => 'Sonuçları göster';

  @override
  String get loadingListing => 'İlan yükleniyor';

  @override
  String listingReference(String reference) {
    return 'İlan no. $reference';
  }

  @override
  String get keyFacts => 'Temel bilgiler';

  @override
  String get factArea => 'Alan';

  @override
  String get factFloor => 'Kat';

  @override
  String get factYearBuilt => 'Yapım yılı';

  @override
  String get factFurnished => 'Eşyalı';

  @override
  String get yes => 'Evet';

  @override
  String get no => 'Hayır';

  @override
  String get features => 'Özellikler';

  @override
  String get description => 'Açıklama';

  @override
  String get watchVideo => 'Videoyu izle';

  @override
  String get location => 'Konum';

  @override
  String get openInMaps => 'Haritada aç';

  @override
  String get contactOffice => 'Ofisle iletişim';

  @override
  String get call => 'Ara';

  @override
  String get whatsapp => 'WhatsApp';

  @override
  String get email => 'E-posta';

  @override
  String get similarListings => 'Benzer ilanlar';

  @override
  String get messageOffice => 'Ofise mesaj gönder';

  @override
  String inquiryTemplate(String title) {
    return 'Merhaba, \"$title\" ilanıyla ilgileniyorum. Hâlâ müsait mi?';
  }

  @override
  String get writeMessage => 'Bir mesaj yazın';

  @override
  String get send => 'Gönder';

  @override
  String photoOf(int index, int total) {
    return 'Fotoğraf $index / $total';
  }

  @override
  String get saveToFavorites => 'Favorilere ekle';

  @override
  String get removeFromFavorites => 'Favorilerden çıkar';

  @override
  String get loadingFavorites => 'Favoriler yükleniyor';

  @override
  String get noFavoritesTitle => 'Henüz favori yok';

  @override
  String get noFavoritesMessage =>
      'Buraya kaydetmek için bir ilandaki kalbe dokunun.';

  @override
  String get browseListings => 'İlanlara göz at';

  @override
  String get favoritesSignInTitle => 'Beğendiğiniz evleri kaydedin';

  @override
  String get favoritesSignInMessage =>
      'Favorilerinizi tüm cihazlarınızda tutmak için giriş yapın.';

  @override
  String get messagesSignInTitle => 'Ofisle konuşun';

  @override
  String get messagesSignInMessage =>
      'Bir ilan hakkında ofise mesaj göndermek için giriş yapın.';

  @override
  String get signIn => 'Giriş yap';

  @override
  String get loadingMessages => 'Mesajlar yükleniyor';

  @override
  String get noMessagesTitle => 'Henüz mesaj yok';

  @override
  String get noMessagesMessage =>
      'Bir ilan hakkında gönderdiğiniz sorular burada görünür.';

  @override
  String unreadMessages(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count okunmamış mesaj',
      one: '1 okunmamış mesaj',
    );
    return '$_temp0';
  }

  @override
  String messageFromYou(String text) {
    return 'Siz: $text';
  }

  @override
  String messageFromOffice(String text) {
    return 'Ofis: $text';
  }

  @override
  String get conversationClosed => 'Bu görüşme kapatıldı.';

  @override
  String get progress => 'İlerleme';

  @override
  String get seeAll => 'Tümünü gör';

  @override
  String get loading => 'Yükleniyor';

  @override
  String get offlineTitle => 'Çevrimdışısınız';

  @override
  String get errorTitle => 'Bir şeyler ters gitti';

  @override
  String get tryAgain => 'Tekrar dene';

  @override
  String get cancel => 'Vazgeç';

  @override
  String durationMinutes(int minutes) {
    return '$minutes dk';
  }

  @override
  String durationHours(int hours) {
    return '$hours sa';
  }

  @override
  String durationHoursMinutes(int hours, int minutes) {
    return '$hours sa $minutes dk';
  }

  @override
  String get back => 'Geri';

  @override
  String tabPosition(String label, int index, int count) {
    return '$label, sekme $index / $count';
  }

  @override
  String get mainNavigation => 'Ana gezinme';

  @override
  String get sideMenuOpen => 'Menüyü aç';

  @override
  String tabWithCount(String label, int count) {
    return '$label, $count';
  }

  @override
  String get maintenanceTitle => 'Birazdan döneceğiz';

  @override
  String maintenanceMessage(String name) {
    return '$name güncelleniyor. Lütfen biraz sonra tekrar deneyin.';
  }

  @override
  String get updateRequiredTitle => 'Güncelleme gerekli';

  @override
  String updateRequiredMessage(String name) {
    return '$name uygulamasının yeni sürümü çıktı. Öğrenmeye devam etmek için uygulamayı güncelleyin.';
  }

  @override
  String updateRequiredMessageApp(String name) {
    return '$name uygulamasının yeni sürümü çıktı. Kullanmaya devam etmek için uygulamayı güncelleyin.';
  }

  @override
  String get updateNow => 'Şimdi güncelle';

  @override
  String get updateRecommendedTitle => 'Yeni bir sürüm hazır';

  @override
  String updateRecommendedMessage(String name) {
    return '$name uygulamasının daha yeni bir sürümü mağazada. Şimdi güncelleyin ya da devam edip daha sonra güncelleyin.';
  }

  @override
  String appPausedTitle(String name) {
    return '$name şu anda duraklatıldı';
  }

  @override
  String appPausedMessage(String name) {
    return '$name uygulamasının sahibi uygulamayı yeniden açabilir. Ayrıntılar için onlarla iletişime geçin veya daha sonra tekrar deneyin.';
  }

  @override
  String get trialEndedTitle => 'Ücretsiz deneme süresi sona erdi';

  @override
  String trialEndedMessage(String name) {
    return '$name, sahibi bir paket seçip ödemesini yapar yapmaz yeniden çalışır.';
  }

  @override
  String get trialEndedChoose => 'Paket seç';

  @override
  String contactOwner(String name) {
    return '$name ile iletişime geç';
  }

  @override
  String membersClosedTitle(String name) {
    return '$name şu anda yeni üye kabul etmiyor';
  }

  @override
  String membersClosedMessage(String name) {
    return 'Katılmak için $name ile iletişime geçin. Zaten bir hesabınız varsa, daha önce kullandığınız numarayla giriş yapın.';
  }

  @override
  String get connectionTitle => 'Bağlanamadık';

  @override
  String get done => 'Bitti';

  @override
  String get close => 'Kapat';

  @override
  String get videoQualityAuto => 'Otomatik';

  @override
  String get errorTimeout =>
      'Bağlantı zaman aşımına uğradı. İnternetinizi kontrol edip tekrar deneyin.';

  @override
  String get errorCancelled => 'İstek iptal edildi.';

  @override
  String get errorNetwork =>
      'Bağlanamadık. İnternetinizi kontrol edip tekrar deneyin.';

  @override
  String get error401 => 'Oturumunuz sona erdi. Lütfen tekrar giriş yapın.';

  @override
  String get error403 => 'Buna erişiminiz yok.';

  @override
  String get error404 => 'Aradığınızı bulamadık.';

  @override
  String get error429 =>
      'Çok fazla deneme. Lütfen biraz bekleyip tekrar deneyin.';

  @override
  String get error503 =>
      'Uygulama şu anda kullanılamıyor. Lütfen daha sonra tekrar deneyin.';

  @override
  String get errorGeneric => 'Bir şeyler ters gitti. Lütfen tekrar deneyin.';

  @override
  String get errorInvalidResponse => 'Uygulama okuyamadığı bir yanıt aldı.';

  @override
  String get errorPurchaseNotAllowed =>
      'Bu kurs henüz hesabınızda kullanılamıyor.';

  @override
  String get free => 'Ücretsiz';

  @override
  String get questionSingleChoice => 'Tek seçim';

  @override
  String get questionMultipleChoice => 'Çoktan seçmeli';

  @override
  String get questionTrueFalse => 'Doğru ya da yanlış';

  @override
  String get questionShortAnswer => 'Kısa cevap';

  @override
  String get questionOpenEnded => 'Açık uçlu cevap';

  @override
  String get questionFillInBlank => 'Boşluğu doldurun';

  @override
  String get questionOrdering => 'Sıralama';

  @override
  String get questionMatching => 'Eşleştirme';

  @override
  String get questionImageAnswer => 'Görselli cevap';

  @override
  String get questionOther => 'Soru';

  @override
  String get attemptPassed => 'Geçti';

  @override
  String get attemptFailed => 'Geçemedi';

  @override
  String get attemptPendingReview => 'İnceleme bekleniyor';

  @override
  String countryName(String code) {
    String _temp0 = intl.Intl.selectLogic(code, {
      'AF': 'Afganistan',
      'AL': 'Arnavutluk',
      'DZ': 'Cezayir',
      'AR': 'Arjantin',
      'AU': 'Avustralya',
      'AT': 'Avusturya',
      'AZ': 'Azerbaycan',
      'BH': 'Bahreyn',
      'BD': 'Bangladeş',
      'BE': 'Belçika',
      'BA': 'Bosna-Hersek',
      'BR': 'Brezilya',
      'BG': 'Bulgaristan',
      'CA': 'Kanada',
      'CN': 'Çin',
      'HR': 'Hırvatistan',
      'CY': 'Kıbrıs',
      'CZ': 'Çekya',
      'DK': 'Danimarka',
      'EG': 'Mısır',
      'FI': 'Finlandiya',
      'FR': 'Fransa',
      'GE': 'Gürcistan',
      'DE': 'Almanya',
      'GR': 'Yunanistan',
      'HU': 'Macaristan',
      'IN': 'Hindistan',
      'ID': 'Endonezya',
      'IR': 'İran',
      'IQ': 'Irak',
      'IE': 'İrlanda',
      'IT': 'İtalya',
      'JP': 'Japonya',
      'JO': 'Ürdün',
      'KZ': 'Kazakistan',
      'KE': 'Kenya',
      'XK': 'Kosova',
      'KW': 'Kuveyt',
      'KG': 'Kırgızistan',
      'LB': 'Lübnan',
      'LY': 'Libya',
      'MY': 'Malezya',
      'MX': 'Meksika',
      'MA': 'Fas',
      'NL': 'Hollanda',
      'NZ': 'Yeni Zelanda',
      'NG': 'Nijerya',
      'MK': 'Kuzey Makedonya',
      'NO': 'Norveç',
      'OM': 'Umman',
      'PK': 'Pakistan',
      'PS': 'Filistin',
      'PH': 'Filipinler',
      'PL': 'Polonya',
      'PT': 'Portekiz',
      'QA': 'Katar',
      'RO': 'Romanya',
      'RU': 'Rusya',
      'SA': 'Suudi Arabistan',
      'RS': 'Sırbistan',
      'SG': 'Singapur',
      'SO': 'Somali',
      'ZA': 'Güney Afrika',
      'KR': 'Güney Kore',
      'ES': 'İspanya',
      'SD': 'Sudan',
      'SE': 'İsveç',
      'CH': 'İsviçre',
      'SY': 'Suriye',
      'TN': 'Tunus',
      'TR': 'Türkiye',
      'TM': 'Türkmenistan',
      'UA': 'Ukrayna',
      'AE': 'Birleşik Arap Emirlikleri',
      'GB': 'Birleşik Krallık',
      'US': 'Amerika Birleşik Devletleri',
      'UZ': 'Özbekistan',
      'YE': 'Yemen',
      'other': '$code',
    });
    return '$_temp0';
  }

  @override
  String get pageNotFound => 'Bu sayfa mevcut değil';

  @override
  String get goHome => 'Ana sayfaya dön';

  @override
  String get profileSaved => 'Profil kaydedildi';

  @override
  String get editProfile => 'Profili düzenle';

  @override
  String get save => 'Kaydet';

  @override
  String get fullName => 'Ad soyad';

  @override
  String get enterName => 'Adınızı girin.';

  @override
  String get emailOptional => 'E-posta (isteğe bağlı)';

  @override
  String get enterValidEmail => 'Geçerli bir e-posta adresi girin.';

  @override
  String get enterEmail => 'E-postanızı girin.';

  @override
  String get enterCity => 'Şehrinizi girin.';

  @override
  String get cityOptional => 'Şehir (isteğe bağlı)';

  @override
  String get mobileNumber => 'Cep telefonu numarası';

  @override
  String get mobileNumberLocked =>
      'Cep telefonu numaranızla giriş yaptığınız için burada değiştirilemez.';

  @override
  String signOutDeviceTitle(String device) {
    return '$device cihazından çıkış yapılsın mı?';
  }

  @override
  String get signOutDeviceMessage =>
      'O cihazın tekrar giriş yapması için doğrulama kodu gerekecek.';

  @override
  String get signOut => 'Çıkış yap';

  @override
  String signOutDevice(String device) {
    return '$device cihazından çıkış yap';
  }

  @override
  String get registeredDevices => 'Kayıtlı cihazlar';

  @override
  String deviceLimit(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Bu hesapla $count cihaz kullanabilirsiniz.',
      one: 'Bu hesapla 1 cihaz kullanabilirsiniz.',
    );
    return '$_temp0';
  }

  @override
  String get deviceNoLimit =>
      'Bu hesabı istediğiniz kadar cihazda kullanabilirsiniz.';

  @override
  String devicesCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count cihaz',
      one: '1 cihaz',
    );
    return '$_temp0';
  }

  @override
  String thisDevice(String device) {
    return '$device (bu cihaz)';
  }

  @override
  String lastUsed(String date) {
    return 'Son kullanım $date';
  }

  @override
  String get myCertificates => 'Sertifikalarım';

  @override
  String get noCertificatesTitle => 'Henüz sertifika yok';

  @override
  String get noCertificatesMessage =>
      'Sertifikasını almak için bir kursu tamamlayın.';

  @override
  String get noQuizResultsTitle => 'Henüz sınav sonucu yok';

  @override
  String get noQuizResultsMessage => 'Sınav puanlarınız burada görünecek.';

  @override
  String get quizResults => 'Sınav sonuçları';

  @override
  String get justNow => 'Az önce';

  @override
  String minutesAgo(int minutes) {
    return '$minutes dk önce';
  }

  @override
  String hoursAgo(int hours) {
    return '$hours sa önce';
  }

  @override
  String get yesterday => 'Dün';

  @override
  String daysAgo(int days) {
    return '$days gün önce';
  }

  @override
  String get noNotificationsTitle => 'Henüz bildirim yok';

  @override
  String get noNotificationsMessage =>
      'Yeni dersler, duyurular ve sorularınızın yanıtları burada görünecek.';

  @override
  String get noNotificationsMessageStore =>
      'Siparişlerinizle ilgili güncellemeler, kampanyalar ve mağazadan haberler burada görünecek.';

  @override
  String get noNotificationsMessageFlowers =>
      'Siparişlerinizle ve teslimatlarıyla ilgili güncellemeler, kampanyalar ve mağazadan haberler burada görünecek.';

  @override
  String get noNotificationsMessageFood =>
      'Siparişlerinizle ilgili güncellemeler, kampanyalar ve haberler burada görünecek.';

  @override
  String get noNotificationsMessageBookings =>
      'Rezervasyon onayları, hatırlatmalar ve haberler burada görünecek.';

  @override
  String get noNotificationsMessageListings =>
      'Sorularınızın yanıtları, yeni ilanlar ve haberler burada görünecek.';

  @override
  String get noNotificationsMessageNews =>
      'Son dakika haberleri ve yeni yazılar burada görünecek.';

  @override
  String get noNotificationsMessageEvents =>
      'Bilet güncellemeleri, etkinlik hatırlatmaları ve haberler burada görünecek.';

  @override
  String get noNotificationsMessageDonations =>
      'Kampanya güncellemeleri ve haberler burada görünecek.';

  @override
  String get noNotificationsMessageDelivery =>
      'Gönderilerinizle ilgili güncellemeler ve haberler burada görünecek.';

  @override
  String get noNotificationsMessageRides =>
      'Yolculuklarınızla ilgili güncellemeler, kampanyalar ve haberler burada görünecek.';

  @override
  String get noNotificationsMessageTravel =>
      'Rezervasyonlarınız ve seyahatlerinizle ilgili güncellemeler, kampanyalar ve haberler burada görünecek.';

  @override
  String get noNotificationsMessageSchool =>
      'Duyurular, ödevler, notlar ve okuldan mesajlar burada görünecek.';

  @override
  String get notifications => 'Bildirimler';

  @override
  String get unread => 'Okunmadı';

  @override
  String get noOrdersTitle => 'Henüz sipariş yok';

  @override
  String get noOrdersMessage => 'Satın aldıklarınız burada görünür.';

  @override
  String get myOrders => 'Siparişlerim';

  @override
  String orderNumber(String number) {
    return 'Sipariş no. $number';
  }

  @override
  String lineQuantity(String name, int quantity) {
    return '$name × $quantity';
  }

  @override
  String get logOutTitle => 'Çıkış yapılsın mı?';

  @override
  String get logOutMessage =>
      'Tekrar giriş yapmak için doğrulama kodu gerekecek.';

  @override
  String get logOut => 'Çıkış yap';

  @override
  String get edit => 'Düzenle';

  @override
  String get giftStepFrom => 'Kimden';

  @override
  String get giftStepFor => 'Kime';

  @override
  String get giftStepWhen => 'Ne zaman';

  @override
  String get giftStepMessage => 'Mesaj';

  @override
  String get giftStepPay => 'Ödeme';

  @override
  String get giftCard => 'Kart';

  @override
  String get giftTo => 'Kime';

  @override
  String get giftFrom => 'Kimden';

  @override
  String get giftSomeone => 'Seni düşünen biri';

  @override
  String get giftArrives => 'Varış';

  @override
  String get shopping => 'Alışveriş';

  @override
  String get learning => 'Öğrenme';

  @override
  String get wishlist => 'İstek listesi';

  @override
  String get accountAndApp => 'Hesap ve uygulama';

  @override
  String get settings => 'Ayarlar';

  @override
  String get helpAndSupport => 'Yardım ve destek';

  @override
  String get privacyPolicy => 'Gizlilik Politikası';

  @override
  String get termsAndConditions => 'Şartlar ve Koşullar';

  @override
  String get deleteAccountTitle => 'Hesabınız silinsin mi?';

  @override
  String get deleteAccountMessage =>
      'Hesabınız, ilerlemeniz ve kayıtlarınız silinecek, tüm cihazlarda oturum kapatılacak. Bu işlem geri alınamaz.';

  @override
  String get deleteAccountMessageApp =>
      'Hesabınız ve bilgileri silinecek, tüm cihazlarda oturum kapatılacak. Bu işlem geri alınamaz.';

  @override
  String get deleteAccount => 'Hesabı sil';

  @override
  String get accountDeleted => 'Hesabınız silindi.';

  @override
  String get display => 'Görünüm';

  @override
  String get appearance => 'Tema';

  @override
  String get themeSystem => 'Sistem';

  @override
  String get themeLight => 'Açık';

  @override
  String get themeDark => 'Koyu';

  @override
  String get video => 'Video';

  @override
  String get defaultQuality => 'Varsayılan kalite';

  @override
  String get playbackSpeed => 'Oynatma hızı';

  @override
  String get autoplayNext => 'Sonraki dersi otomatik oynat';

  @override
  String get newsAndOffers => 'Haberler ve kampanyalar';

  @override
  String get notifyNewLessons => 'Kurslarımdaki yeni dersler';

  @override
  String get notifyAnnouncements => 'Eğitmen duyuruları';

  @override
  String get notifyDailyReminder => 'Günlük çalışma hatırlatıcısı';

  @override
  String get security => 'Güvenlik';

  @override
  String devicesUsed(int used, int limit) {
    return '$used / $limit';
  }

  @override
  String version(String version) {
    return 'Sürüm $version';
  }

  @override
  String get language => 'Dil';

  @override
  String get notNow => 'Şimdi değil';

  @override
  String get welcome => 'Hoş geldiniz';

  @override
  String get signInIntro =>
      'Cep telefonu numaranızla giriş yapın, size bir doğrulama kodu gönderelim.';

  @override
  String chooseCountryCode(String code) {
    return 'Ülke kodu $code. Ülke kodunu seçin';
  }

  @override
  String get sendCode => 'Kodu gönder';

  @override
  String get signInNewHere =>
      'Yeni misiniz? Doğrulamadan sonra adınızı soracak ve hesabınızı bu numarayla oluşturacağız.';

  @override
  String signInRegisteredOnly(String site) {
    return '$site sitesinde kayıtlı cep telefonu numaranızı kullanın.';
  }

  @override
  String tooManyAttemptsSeconds(int seconds) {
    return 'Çok fazla deneme. $seconds saniye sonra tekrar deneyin.';
  }

  @override
  String logoOf(String name) {
    return '$name logosu';
  }

  @override
  String legalAgreeBoth(String terms, String privacy) {
    return 'Devam ederek $terms ve $privacy metinlerini kabul etmiş olursunuz';
  }

  @override
  String legalAgreeOne(String document) {
    return 'Devam ederek $document metnini kabul etmiş olursunuz';
  }

  @override
  String get searchCountry => 'Ülke veya kod ara';

  @override
  String useCode(String code) {
    return '$code kullan';
  }

  @override
  String get codeExpired => 'Bu kodun süresi doldu. Yeni bir kod isteyin.';

  @override
  String get noAccountForNumber =>
      'Bu numarayla kayıtlı bir hesap yok. Lütfen akademiyle iletişime geçin.';

  @override
  String get noAccountForNumberApp =>
      'Bu numarayla kayıtlı bir hesap yok. Lütfen bizimle iletişime geçin.';

  @override
  String get noAccountForNumberSchool =>
      'Bu numarayla kayıtlı bir hesap yok. Lütfen okulla iletişime geçin.';

  @override
  String get newCodeSent => 'Size yeni bir kod gönderdik.';

  @override
  String get enterCode => 'Doğrulama kodunu girin';

  @override
  String codeSentTo(String number) {
    return '$number numarasına bir kod gönderdik';
  }

  @override
  String get changeNumber => 'Numarayı değiştir';

  @override
  String get signInWithPhone => 'Telefon';

  @override
  String get signInWithEmail => 'E-posta';

  @override
  String get signInMethodLabel => 'Giriş yöntemi';

  @override
  String get emailAddress => 'E-posta adresi';

  @override
  String get password => 'Şifre';

  @override
  String get forgotPassword => 'Şifrenizi mi unuttunuz?';

  @override
  String get signInIntroEmail =>
      'E-posta adresinizle giriş yapın, size bir doğrulama kodu gönderelim.';

  @override
  String get signInIntroPassword =>
      'Hesabınızın e-posta adresi ve şifresiyle giriş yapın.';

  @override
  String get signInNewHereEmail =>
      'Yeni misiniz? Doğrulamadan sonra adınızı soracak ve hesabınızı bu e-posta adresiyle oluşturacağız.';

  @override
  String signInPasswordAccountsOnly(String site) {
    return '$site üzerindeki hesabınızın e-posta adresini ve şifresini kullanın.';
  }

  @override
  String get changeEmail => 'E-postayı değiştir';

  @override
  String get noAccountForEmail => 'Bu e-posta adresiyle kayıtlı bir hesap yok.';

  @override
  String get invalidEmail => 'Geçerli bir e-posta adresi girin.';

  @override
  String resendCodeIn(String time) {
    return '$time sonra yeni kod isteyebilirsiniz';
  }

  @override
  String get sending => 'Gönderiliyor…';

  @override
  String get sendNewCode => 'Yeni kod gönder';

  @override
  String get verifyAndSignIn => 'Doğrula ve giriş yap';

  @override
  String codeFieldLabel(int length) {
    return 'Doğrulama kodu, $length haneli';
  }

  @override
  String get createYourAccount => 'Hesabınızı oluşturun';

  @override
  String signupIntro(String site) {
    return 'Numaranız doğrulandı. $site katılımını tamamlamak için adınızı yazın.';
  }

  @override
  String get createAccount => 'Hesap oluştur';

  @override
  String get loadingHome => 'Ana sayfa yükleniyor';

  @override
  String get goodMorning => 'Günaydın';

  @override
  String get goodAfternoon => 'İyi günler';

  @override
  String get goodEvening => 'İyi akşamlar';

  @override
  String get continueLearning => 'Öğrenmeye devam et';

  @override
  String get categories => 'Kategoriler';

  @override
  String get featuredCourses => 'Öne çıkan kurslar';

  @override
  String get latestCourses => 'En yeni kurslar';

  @override
  String notificationsUnread(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Bildirimler, $count okunmamış',
      one: 'Bildirimler, 1 okunmamış',
    );
    return '$_temp0';
  }

  @override
  String get announcement => 'Duyuru';

  @override
  String get searchForCourse => 'Kurs ara';

  @override
  String get welcomeBack => 'Tekrar hoş geldiniz,';

  @override
  String get whatToLearn => 'Ne öğrenmek istersiniz?';

  @override
  String get forYou => 'Sana özel';

  @override
  String get newCourses => 'Yeni';

  @override
  String get learn => 'Öğren';

  @override
  String get searchCourses => 'Kurslarda ara';

  @override
  String get newCoursesShowHere => 'Yeni kurslar burada görünecek.';

  @override
  String get noCoursesYet => 'Henüz kurs yok';

  @override
  String courseCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count kurs',
      one: '1 kurs',
    );
    return '$_temp0';
  }

  @override
  String lessonCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count ders',
      one: '1 ders',
    );
    return '$_temp0';
  }

  @override
  String questionCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count soru',
      one: '1 soru',
    );
    return '$_temp0';
  }

  @override
  String answerCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count cevap',
      one: '1 cevap',
    );
    return '$_temp0';
  }

  @override
  String ratingCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count puan',
      one: '1 puan',
    );
    return '$_temp0';
  }

  @override
  String reviewCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count yorum',
      one: '1 yorum',
    );
    return '$_temp0';
  }

  @override
  String starCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count yıldız',
      one: '1 yıldız',
    );
    return '$_temp0';
  }

  @override
  String get enrolled => 'Kayıtlı';

  @override
  String ratedOutOf5(String rating) {
    return '5 üzerinden $rating puan';
  }

  @override
  String continueCourseLabel(String title, int percent) {
    return '$title kursuna devam et, %$percent tamamlandı';
  }

  @override
  String continueCourseNextLabel(String title, int percent, String next) {
    return '$title kursuna devam et, %$percent tamamlandı, sıradaki: $next';
  }

  @override
  String lessonsDone(int done, int total) {
    return '$done / $total ders';
  }

  @override
  String get continueAction => 'Devam et';

  @override
  String get sortPopular => 'Popüler';

  @override
  String get sortAtoZ => 'A\'dan Z\'ye';

  @override
  String get allCourses => 'Tüm kurslar';

  @override
  String get searchCoursesHint => 'Kurs veya eğitmen adı';

  @override
  String get filtersAndSorting => 'Filtreler ve sıralama';

  @override
  String get paid => 'Ücretli';

  @override
  String removeFilter(String name) {
    return '$name  ×';
  }

  @override
  String get noCoursesFound => 'Kurs bulunamadı';

  @override
  String get noCoursesFoundFiltered =>
      'Farklı bir arama deneyin veya filtreleri temizleyin.';

  @override
  String get noCoursesPublished => 'Kurslar yayınlandığında burada görünecek.';

  @override
  String get clearFilters => 'Filtreleri temizle';

  @override
  String get loadMoreFailed => 'Daha fazlası yüklenemedi. Tekrar deneyin';

  @override
  String get loadingMoreCourses => 'Daha fazla kurs yükleniyor';

  @override
  String get sortByTitle => 'Sırala';

  @override
  String get category => 'Kategori';

  @override
  String get categoriesFailed => 'Kategoriler yüklenemedi.';

  @override
  String get showCourses => 'Kursları göster';

  @override
  String get enrollToOpen => 'Bu öğeyi açmak için kursa kaydolun.';

  @override
  String get assignmentsOnWebsite =>
      'Ödevler ve canlı dersler şimdilik web sitesinde.';

  @override
  String get enrolledMessage => 'Kaydınız tamam. İyi öğrenmeler!';

  @override
  String get checkout => 'Ödeme';

  @override
  String get checkoutFailed => 'Ödeme sayfası açılamadı.';

  @override
  String get loadingCourse => 'Kurs yükleniyor';

  @override
  String get overview => 'Genel bakış';

  @override
  String get curriculum => 'Müfredat';

  @override
  String get reviews => 'Yorumlar';

  @override
  String get questionsAndAnswers => 'Soru-Cevap';

  @override
  String get removeFromWishlist => 'İstek listesinden çıkar';

  @override
  String get addToWishlist => 'İstek listesine ekle';

  @override
  String get certificate => 'Sertifika';

  @override
  String get instructor => 'Eğitmen';

  @override
  String get noDescription => 'Henüz açıklama yok.';

  @override
  String get aboutInstructor => 'Eğitmen hakkında';

  @override
  String get courseLearn => 'Neler öğreneceksiniz';

  @override
  String get courseRequirements => 'Gereksinimler';

  @override
  String get courseAudience => 'Bu kurs kimler için';

  @override
  String get courseIncludes => 'Bu kursun içeriği';

  @override
  String studentCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count öğrenci',
      one: '1 öğrenci',
    );
    return '$_temp0';
  }

  @override
  String get curriculumEmpty => 'Müfredat burada görünecek.';

  @override
  String get loadingCurriculum => 'Müfredat yükleniyor';

  @override
  String get freePreviewLower => 'ücretsiz önizleme';

  @override
  String get lockedLower => 'kilitli';

  @override
  String get completedLower => 'tamamlandı';

  @override
  String get freePreview => 'Ücretsiz önizleme';

  @override
  String get enrollForFree => 'Ücretsiz kaydol';

  @override
  String get enrollNow => 'Hemen kaydol';

  @override
  String get coursePrice => 'Kurs ücreti';

  @override
  String get askQuestion => 'Soru sor';

  @override
  String get askQuestionHint => 'Bu kurs hakkında ne sormak istersiniz?';

  @override
  String get sendQuestion => 'Soruyu gönder';

  @override
  String get loadingQuestions => 'Sorular yükleniyor';

  @override
  String get noQuestionsTitle => 'Henüz soru yok';

  @override
  String get noQuestionsMessage =>
      'Eğitmene bu kursla ilgili her şeyi sorabilirsiniz.';

  @override
  String get loadingEllipsis => 'Yükleniyor…';

  @override
  String get showMoreQuestions => 'Daha fazla soru göster';

  @override
  String get noAnswersYet => 'Henüz cevap yok';

  @override
  String get writeReply => 'Bir yanıt yazın';

  @override
  String get sendReply => 'Yanıtı gönder';

  @override
  String get answerNotification =>
      'Eğitmen cevap verdiğinde bildirim alacaksınız.';

  @override
  String get loadingQuestion => 'Soru yükleniyor';

  @override
  String get writeReview => 'Yorum yaz';

  @override
  String get editReview => 'Yorumunu düzenle';

  @override
  String get reviewHint =>
      'Neyi beğendiniz? Ne daha iyi olabilirdi? (isteğe bağlı)';

  @override
  String get postReview => 'Yorumu yayınla';

  @override
  String get chooseRating => '1 ile 5 yıldız arasında bir puan seçin.';

  @override
  String get reviewPending =>
      'Teşekkürler! Yorumunuz akademi onayladığında görünecek.';

  @override
  String get reviewThanks => 'Yorumunuz için teşekkürler!';

  @override
  String get loadingReviews => 'Yorumlar yükleniyor';

  @override
  String get noReviewsBeFirst =>
      'Henüz yorum yok. Düşüncelerinizi ilk siz paylaşın.';

  @override
  String get noReviews => 'Henüz yorum yok.';

  @override
  String get showMoreReviews => 'Daha fazla yorum göster';

  @override
  String starsCount(int stars, int count) {
    return '$stars yıldız: $count';
  }

  @override
  String get reviewAwaitingApproval => 'Akademinin onayı bekleniyor.';

  @override
  String personYou(String name) {
    return '$name (siz)';
  }

  @override
  String ratingOutOf5(String rating) {
    return '5 üzerinden $rating';
  }

  @override
  String get inProgress => 'Devam eden';

  @override
  String get completed => 'Tamamlandı';

  @override
  String get noCoursesInProgress => 'Devam eden kurs yok';

  @override
  String get noCompletedCourses => 'Henüz tamamlanan kurs yok';

  @override
  String get noCoursesInProgressMessage =>
      'Kaydolduğunuz kurslar burada görünecek.';

  @override
  String get noCompletedCoursesMessage =>
      'Burada görmek için bir kursu bitirin.';

  @override
  String get browseCourses => 'Kurslara göz at';

  @override
  String courseProgressLabel(String title, int percent) {
    return '$title, %$percent tamamlandı';
  }

  @override
  String courseProgressNextLabel(String title, int percent, String next) {
    return '$title, %$percent tamamlandı, sıradaki: $next';
  }

  @override
  String nextItem(String title) {
    return 'Sıradaki: $title';
  }

  @override
  String get wishlistEmptyTitle => 'İstek listeniz boş';

  @override
  String get wishlistEmptyMessage =>
      'Burada tutmak için bir ürünün kalbine dokunun.';

  @override
  String get courseComplete => 'Kurs tamamlandı. Tebrikler!';

  @override
  String lessonComplete(int percent) {
    return 'Ders tamamlandı · kursun %$percent kadarı bitti';
  }

  @override
  String get keepWatching => 'İzlemeye devam et';

  @override
  String get watchMore =>
      'Bu dersi tamamlandı olarak işaretlemeden önce videonun daha fazlasını izleyin.';

  @override
  String watchAtLeast(int percent) {
    return 'Bu dersi tamamlandı olarak işaretlemeden önce videonun en az %$percent kadarını izleyin.';
  }

  @override
  String get ok => 'Tamam';

  @override
  String get loadingLesson => 'Ders yükleniyor';

  @override
  String get lessonLocked => 'Bu ders kilitli';

  @override
  String get lessonLockedEnroll => 'Bu dersi açmak için kursa kaydolun.';

  @override
  String get lessonLockedSignIn => 'Bu dersi açmak için giriş yapın.';

  @override
  String lessonPosition(int index, int total) {
    return 'Ders $index / $total';
  }

  @override
  String get lesson => 'Ders';

  @override
  String get lessons => 'Dersler';

  @override
  String get notes => 'Notlar';

  @override
  String get attachments => 'Ekler';

  @override
  String get noAttachments => 'Bu dersin eki yok.';

  @override
  String get previousLesson => 'Önceki ders';

  @override
  String get signInToTrack => 'İlerlemeyi takip etmek için giriş yapın';

  @override
  String get markComplete => 'Dersi tamamla';

  @override
  String get nextLesson => 'Sonraki ders';

  @override
  String get playingNow => 'şimdi oynatılıyor';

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
  String get videoFailed => 'Video oynatılamadı.';

  @override
  String get loadingVideo => 'Video yükleniyor';

  @override
  String get screenRecording =>
      'Ekran kaydı açık. İzlemeye devam etmek için kaydı durdurun.';

  @override
  String get videoUnavailable => 'Bu video kullanılamıyor.';

  @override
  String get pause => 'Duraklat';

  @override
  String get play => 'Oynat';

  @override
  String get playAgain => 'Yeniden oynat';

  @override
  String positionOf(String position, String duration) {
    return '$position / $duration';
  }

  @override
  String playbackSpeedIs(String speed) {
    return 'Oynatma hızı $speed';
  }

  @override
  String get exitFullScreen => 'Tam ekrandan çık';

  @override
  String get fullScreen => 'Tam ekran';

  @override
  String get back10Seconds => '10 saniye geri';

  @override
  String get forward10Seconds => '10 saniye ileri';

  @override
  String get captionsTurnOn => 'Altyazıları aç';

  @override
  String get captionsTurnOff => 'Altyazıları kapat';

  @override
  String get videoQuality => 'Video kalitesi';

  @override
  String get loadingEmbed => 'Gömülü içerik yükleniyor';

  @override
  String embedFrom(String host) {
    return '$host kaynaklı gömülü içerik';
  }

  @override
  String get openFullScreen => 'Tam ekran aç';

  @override
  String get interactive => 'Etkileşimli';

  @override
  String get embeddedContent => 'Gömülü içerik';

  @override
  String get opensFullScreen => 'Bu içerik tam ekranda açılır.';

  @override
  String get open => 'Aç';

  @override
  String get rotateScreen => 'Ekranı döndür';

  @override
  String get code => 'kod';

  @override
  String codeIn(String language) {
    return '$language kodu';
  }

  @override
  String get copyCode => 'Kodu kopyala';

  @override
  String get codeCopied => 'Kod kopyalandı';

  @override
  String get copy => 'Kopyala';

  @override
  String get answerTrue => 'Doğru';

  @override
  String get answerFalse => 'Yanlış';

  @override
  String get submitQuizTitle => 'Sınav gönderilsin mi?';

  @override
  String unansweredQuestions(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count soru henüz cevaplanmadı.',
      one: '1 soru henüz cevaplanmadı.',
    );
    return '$_temp0';
  }

  @override
  String get submit => 'Gönder';

  @override
  String get timeUp => 'Süre doldu. Cevaplarınız gönderildi.';

  @override
  String get leaveQuizTitle => 'Sınavdan çıkılsın mı?';

  @override
  String get leaveQuizMessage => 'Cevaplarınız gönderilmeyecek.';

  @override
  String get leave => 'Çık';

  @override
  String get closeQuiz => 'Sınavı kapat';

  @override
  String get loadingQuiz => 'Sınav yükleniyor';

  @override
  String timeLeft(String time) {
    return 'Kalan süre $time';
  }

  @override
  String get quizNoQuestions => 'Bu sınavda henüz soru yok';

  @override
  String questionPosition(int index, int total) {
    return 'Soru $index / $total';
  }

  @override
  String get previous => 'Önceki';

  @override
  String get submitQuiz => 'Sınavı gönder';

  @override
  String get nextQuestion => 'Sonraki soru';

  @override
  String timeLimit(String duration) {
    return '$duration süre sınırı';
  }

  @override
  String passMark(int percent) {
    return 'Geçme notu %$percent';
  }

  @override
  String get unlimitedAttempts => 'Sınırsız deneme';

  @override
  String attemptsUsed(int used, int allowed) {
    return '$allowed denemeden $used kullanıldı';
  }

  @override
  String get lastResult => 'Son sonuç';

  @override
  String get startQuiz => 'Sınava başla';

  @override
  String get startNewAttempt => 'Yeni bir deneme başlat';

  @override
  String get noAttemptsLeft =>
      'Bu sınav için tüm deneme haklarınızı kullandınız.';

  @override
  String get youPassed => 'Geçtiniz';

  @override
  String get notPassedThisTime => 'Bu sefer geçemediniz';

  @override
  String get submittedForReview => 'İncelemeye gönderildi';

  @override
  String yourScore(String score) {
    return 'Puanınız: %$score';
  }

  @override
  String passMarkColon(int percent) {
    return 'Geçme notu: %$percent';
  }

  @override
  String get instructorWillReview => 'Eğitmeniniz cevaplarınızı inceleyecek.';

  @override
  String get backToCourse => 'Kursa dön';

  @override
  String get questionNotSupported => 'Bu soru uygulamada gösterilemiyor.';

  @override
  String get answerBelow =>
      'Aşağıda cevaplayın. İlerlediğinizde cevabınız kaydedilir.';

  @override
  String get chooseAll => 'Uygun olanların hepsini seçin';

  @override
  String get chooseOne => 'Bir cevap seçin';

  @override
  String get quiz => 'Sınav';

  @override
  String get noDeliveryDays => 'Şu anda uygun teslimat günü yok.';

  @override
  String get deliveryDate => 'Teslimat tarihi';

  @override
  String get deliveryDateOptional => 'Teslimat tarihi (isteğe bağlı)';

  @override
  String get emptyCartTitle => 'Sepetiniz boşaltılsın mı?';

  @override
  String get emptyCartMessage => 'Sepetinizdeki her şey kaldırılacak.';

  @override
  String get emptyCart => 'Sepeti boşalt';

  @override
  String get orderPlaced => 'Teşekkürler! Siparişiniz alındı.';

  @override
  String get shopClosedTitle => 'Mağaza şu anda kapalı';

  @override
  String get tryLater => 'Lütfen daha sonra tekrar deneyin.';

  @override
  String get cartEmptyTitle => 'Sepetiniz boş';

  @override
  String get cartEmptyMessage => 'Eklediğiniz ürünler burada görünür.';

  @override
  String get startShopping => 'Alışverişe başla';

  @override
  String get choose => 'Seç';

  @override
  String get giftMessage => 'Hediye notu (isteğe bağlı)';

  @override
  String get giftMessageHint => 'Siparişinize ekleyeceğiz.';

  @override
  String get subtotal => 'Ara toplam';

  @override
  String get deliveryAndTaxes =>
      'Teslimat ve vergiler ödeme sırasında eklenir.';

  @override
  String get fixCartItems =>
      'Devam etmek için yukarıda işaretli ürünleri değiştirin veya kaldırın.';

  @override
  String get chooseDeliveryDate =>
      'Devam etmek için bir teslimat tarihi seçin.';

  @override
  String removeItem(String name) {
    return '$name ürününü kaldır';
  }

  @override
  String get customerReviewsShowHere => 'Müşteri yorumları burada görünür.';

  @override
  String get loadingProduct => 'Ürün yükleniyor';

  @override
  String get addedToCart => 'Sepete eklendi';

  @override
  String get cartFull => 'Sepetiniz dolu.';

  @override
  String get viewCart => 'Sepeti gör';

  @override
  String cartWithItems(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Sepet, $count ürün',
      one: 'Sepet, 1 ürün',
    );
    return '$_temp0';
  }

  @override
  String get youMayAlsoLike => 'Bunları da beğenebilirsiniz';

  @override
  String get addToCart => 'Sepete ekle';

  @override
  String chooseOptions(String options) {
    return '$options seçin';
  }

  @override
  String get notAvailableInOptions => 'Bu seçeneklerle mevcut değil';

  @override
  String get outOfStock => 'Stokta yok';

  @override
  String get notSoldInApp => 'Bu ürün uygulamada satılmıyor.';

  @override
  String get orderingNotOpen => 'Uygulamadan sipariş henüz açık değil.';

  @override
  String get optionsLower => 'seçenekleri';

  @override
  String get listAnd => ' ve ';

  @override
  String get productPhoto => 'Ürün fotoğrafı';

  @override
  String productPhotoOf(int index, int total) {
    return 'Ürün fotoğrafı $index / $total';
  }

  @override
  String get quantity => 'Adet';

  @override
  String get sortBestSelling => 'En çok satan';

  @override
  String get sortTopRated => 'En yüksek puanlı';

  @override
  String get sortName => 'Ad';

  @override
  String get searchProducts => 'Ürün ara';

  @override
  String get onSale => 'İndirimde';

  @override
  String get loadingProducts => 'Ürünler yükleniyor';

  @override
  String get noProductsTitle => 'Ürün bulunamadı';

  @override
  String get noProductsMessage => 'Başka bir arama veya kategori deneyin.';

  @override
  String get loadingMoreProducts => 'Daha fazla ürün yükleniyor';

  @override
  String get loadingShop => 'Mağaza yükleniyor';

  @override
  String get shopGettingReady => 'Mağaza hazırlanıyor';

  @override
  String get newProductsSoon => 'Yeni ürünler yakında burada görünecek.';

  @override
  String get newArrivals => 'Yeni gelenler';

  @override
  String get bestSellers => 'Çok satanlar';

  @override
  String get offer => 'Kampanya';

  @override
  String wasPrice(String price) {
    return 'önceki fiyat $price';
  }

  @override
  String get inStock => 'Stokta';

  @override
  String get onBackorder => 'Ön siparişle mevcut';

  @override
  String get onSaleLower => 'indirimde';

  @override
  String get outOfStockLower => 'stokta yok';

  @override
  String get sale => 'İndirim';

  @override
  String get fewer => 'Azalt';

  @override
  String quantityIs(int quantity) {
    return 'Adet $quantity';
  }

  @override
  String get more => 'Arttır';

  @override
  String get loadingAppointments => 'Randevular yükleniyor';

  @override
  String get noUpcomingAppointments => 'Yaklaşan randevu yok';

  @override
  String get noUpcomingAppointmentsMessage =>
      'Bir saat ayırtın, burada görünsün.';

  @override
  String get bookAppointment => 'Randevu al';

  @override
  String get noPastAppointments => 'Geçmiş randevu yok';

  @override
  String get upcoming => 'Yaklaşan';

  @override
  String get past => 'Geçmiş';

  @override
  String get cancelAppointmentTitle => 'Bu randevu iptal edilsin mi?';

  @override
  String get cancelAppointment => 'Randevuyu iptal et';

  @override
  String get appointmentCancelled => 'Randevunuz iptal edildi.';

  @override
  String get appointment => 'Randevu';

  @override
  String get loadingAppointment => 'Randevu yükleniyor';

  @override
  String get cancelling => 'İptal ediliyor';

  @override
  String withStaff(String name) {
    return '$name ile';
  }

  @override
  String withStaffLower(String name) {
    return '$name ile';
  }

  @override
  String get contactToChange =>
      'Değiştirmek veya iptal etmek için lütfen bizimle iletişime geçin.';

  @override
  String get tooLateToCancel =>
      'Uygulamadan iptal etmek için çok geç. Değiştirmek için lütfen bizimle iletişime geçin.';

  @override
  String cancelUpTo(String duration) {
    return 'Başlamadan $duration öncesine kadar iptal edebilirsiniz.';
  }

  @override
  String get gettingReady => 'Hazırlanıyor';

  @override
  String get servicesSoon =>
      'Ayırtabileceğiniz hizmetler yakında burada görünecek.';

  @override
  String get nextAppointment => 'Sıradaki randevunuz';

  @override
  String get services => 'Hizmetler';

  @override
  String get ourTeam => 'Ekibimiz';

  @override
  String get loadingService => 'Hizmet yükleniyor';

  @override
  String get appointmentBooked => 'Randevunuz alındı.';

  @override
  String get slotTaken =>
      'Bu saat az önce alındı. Lütfen başka bir saat seçin.';

  @override
  String get withTitle => 'Kiminle';

  @override
  String get chooseTime => 'Bir saat seçin';

  @override
  String get findingTimes => 'Boş saatler aranıyor';

  @override
  String bookSlot(String time) {
    return '$time için randevu al';
  }

  @override
  String dayAtTime(String day, String time) {
    return '$day, saat $time';
  }

  @override
  String get noTimesThisWeek => 'Bu hafta boş saat yok';

  @override
  String get tryAnotherWeek =>
      'Başka bir hafta veya müsait herhangi birini deneyin.';

  @override
  String get nextWeek => 'Sonraki hafta';

  @override
  String get previousWeek => 'Önceki hafta';

  @override
  String get noTimesThisDay => 'Bu günde boş saat yok.';

  @override
  String timesIn(String zone) {
    return 'Saatler $zone saatine göredir.';
  }

  @override
  String get anyone => 'Fark etmez';

  @override
  String freeTimeCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count boş saat',
      one: '1 boş saat',
    );
    return '$_temp0';
  }

  @override
  String get noFreeTimes => 'boş saat yok';

  @override
  String get confirmYourBooking => 'Randevunuzu onaylayın';

  @override
  String get anyoneAvailable => 'Müsait olan herhangi biri';

  @override
  String get noteForBusiness => 'İşletmeye not (isteğe bağlı)';

  @override
  String get confirmBooking => 'Randevuyu onayla';

  @override
  String get loadingServices => 'Hizmetler yükleniyor';

  @override
  String get noServicesYet => 'Henüz hizmet yok';

  @override
  String get noMatches => 'Sonuç yok';

  @override
  String get servicesShowHere =>
      'Ayırtabileceğiniz hizmetler burada görünecek.';

  @override
  String get tryAnotherWord => 'Başka bir kelime deneyin.';

  @override
  String get searchServices => 'Hizmet ara';

  @override
  String get previewTitle => 'Uygulama önizlemesi';

  @override
  String get previewInstalledAppOnly => 'Yüklü uygulamada kullanılabilir';

  @override
  String get previewWebPageNote =>
      'Gömülü videolar ve ödeme sayfaları gibi web sayfaları yüklü uygulamada açılır.';

  @override
  String get previewOpenInNewTab => 'Yeni sekmede aç';

  @override
  String get previewCheckoutNote =>
      'Sipariş ve ödeme yüklü uygulamada çalışır. Önizleme hiçbir zaman ödeme almaz.';

  @override
  String get previewSignInNote =>
      'Bu bir önizleme. Uygulamanızın mağaza inceleme numarası ve koduyla giriş yapın. Önizleme hiçbir zaman giriş kodu göndermez.';

  @override
  String get previewSignInUnavailable =>
      'Giriş yüklü uygulamada çalışır. Uygulamanızın sunucusu henüz önizlemeden giriş yapılmasını desteklemiyor.';

  @override
  String get previewNoLink => 'Önizlemeyi Yallapp panelinizden açın.';

  @override
  String get previewExpired =>
      'Bu önizleme bağlantısının süresi doldu. Önizlemeyi Yallapp panelinizden yeniden açın.';

  @override
  String get previewInvalid =>
      'Bu önizleme bağlantısı geçerli değil. Önizlemeyi Yallapp panelinizden açın.';

  @override
  String get previewUnreachable =>
      'Önizleme yüklenemedi. Bağlantınızı kontrol edip tekrar deneyin.';

  @override
  String get previewNoContent =>
      'Kurulumun Web sitesi adımında uygulamanızın içeriğinin nereden geleceğini seçin, sonra önizlemeyi yeniden yükleyin.';

  @override
  String get previewNoPlugin =>
      'WordPress sitenize Yallapp eklentisini kurun ve lisans anahtarınızı içinde etkinleştirin (WordPress menüsünde Yallapp), sonra önizlemeyi yeniden yükleyin.';

  @override
  String get previewBeingSetUp =>
      'Ekibimiz WordPress sitenizi kuruyor. Hazır olduğunda önizleme uygulamanızın içeriğini gösterir.';

  @override
  String previewApiBlocked(String origin) {
    return 'Önizleme uygulamanızın içeriğine ulaşamadı. Siteniz veya API\'niz başka adreslerden gelen istekleri engelliyorsa $origin adresine izin verin. Yallapp belgelerindeki Kendi API\'nizi bağlayın rehberi nasıl yapılacağını gösterir.';
  }

  @override
  String get wordingBusiness => 'İşletme';

  @override
  String get wordingCustomer => 'Müşteri';

  @override
  String get wordingClinic => 'Klinik';

  @override
  String get wordingPatient => 'Hasta';

  @override
  String get clinicDoctor => 'Doktor';

  @override
  String get clinicOurDoctors => 'Doktorlarımız';

  @override
  String get clinicVisits => 'Ziyaretler';

  @override
  String get clinicVisit => 'Ziyaret';

  @override
  String get clinicBookVisit => 'Ziyaret randevusu al';

  @override
  String get clinicNextVisit => 'Sıradaki ziyaretiniz';

  @override
  String get clinicNoUpcomingVisits => 'Yaklaşan ziyaret yok';

  @override
  String get clinicNoUpcomingVisitsMessage =>
      'Bir ziyaret randevusu alın, burada görünür.';

  @override
  String get clinicNoPastVisits => 'Geçmiş ziyaret yok';

  @override
  String get clinicLoadingVisits => 'Ziyaretler yükleniyor';

  @override
  String get clinicLoadingVisit => 'Ziyaret yükleniyor';

  @override
  String get clinicCancelVisit => 'Ziyareti iptal et';

  @override
  String get clinicCancelVisitTitle => 'Bu ziyaret iptal edilsin mi?';

  @override
  String get clinicVisitCancelled => 'Ziyaretiniz iptal edildi.';

  @override
  String get clinicVisitBooked => 'Ziyaret randevunuz alındı.';

  @override
  String get clinicAnyDoctor => 'Herhangi bir doktor';

  @override
  String get clinicAnyDoctorAvailable => 'Müsait herhangi bir doktor';

  @override
  String get clinicNoteForClinic => 'Klinik için not (isteğe bağlı)';

  @override
  String get clinicConfirmVisit => 'Ziyaretinizi onaylayın';

  @override
  String get intakeTitle => 'Birkaç soru';

  @override
  String intakeIntro(String business) {
    return 'Randevu almadan önce bunları yanıtlayın. Yanıtlarınızı yalnızca siz ve $business görür.';
  }

  @override
  String get intakeOptional => 'İsteğe bağlı';

  @override
  String get intakeRequired => 'Lütfen bunu yanıtlayın.';

  @override
  String get intakeChooseOne => 'Lütfen birini seçin.';

  @override
  String intakeTooLong(int max) {
    return 'Lütfen en fazla $max karakter kullanın.';
  }

  @override
  String get intakeChooseDate => 'Bir tarih seçin';

  @override
  String get yourAnswers => 'Yanıtlarınız';

  @override
  String answersPrivate(String business) {
    return 'Bu yanıtları yalnızca siz ve $business görür.';
  }

  @override
  String get staffSpecialties => 'Uzmanlık alanları';

  @override
  String get staffLanguages => 'Diller';

  @override
  String staffAbout(String name) {
    return '$name hakkında';
  }

  @override
  String get staffViewProfile => 'Profili gör';

  @override
  String get tabLatest => 'En yeni';

  @override
  String get tabSaved => 'Kaydedilenler';

  @override
  String get newsTopStories => 'Öne çıkanlar';

  @override
  String get newsLatest => 'En yeni';

  @override
  String get newsAll => 'Tümü';

  @override
  String get newsSearchHint => 'Makalelerde ara';

  @override
  String get loadingArticles => 'Makaleler yükleniyor';

  @override
  String get noArticlesTitle => 'Henüz makale yok';

  @override
  String get noArticlesMessage => 'Yeni makaleler burada görünecek.';

  @override
  String get noArticlesFoundTitle => 'Makale bulunamadı';

  @override
  String get noArticlesFoundMessage =>
      'Başka kelimeler veya başka bir bölüm deneyin.';

  @override
  String get noSavedTitle => 'Kaydedilen makale yok';

  @override
  String get noSavedMessage =>
      'Bir makaleyi burada tutmak ve daha sonra, bağlantı olmadan da okumak için yer imine dokunun.';

  @override
  String get browseArticles => 'Makalelere göz at';

  @override
  String get articleSave => 'Makaleyi kaydet';

  @override
  String get articleUnsave => 'Kaydedilenlerden çıkar';

  @override
  String get articleSavedMessage =>
      'Kaydedildi. Kaydedilenler\'de bulabilirsiniz.';

  @override
  String get articleShare => 'Paylaş';

  @override
  String articleBy(String author) {
    return 'Yazan: $author';
  }

  @override
  String get articleOpenOnSite => 'Web sitesinde oku';

  @override
  String get linkBlocked =>
      'Bu bağlantı uygulamanın dışında açılıyor, bu yüzden engellendi.';

  @override
  String get notifyBreakingNews => 'Son dakika haberleri';

  @override
  String get wordingRestaurant => 'Restoran';

  @override
  String get menuTitle => 'Menü';

  @override
  String get menuSearch => 'Menüde ara';

  @override
  String get menuBrowse => 'Menüye bak';

  @override
  String get menuEmptyTitle => 'Henüz yemek yok';

  @override
  String get menuEmptyMessage => 'Menü yakında burada olacak.';

  @override
  String get menuLoading => 'Menü yükleniyor';

  @override
  String get menuMore => 'Diğer';

  @override
  String get optionsRequired => 'Zorunlu';

  @override
  String get optionsOptional => 'İsteğe bağlı';

  @override
  String get optionsChooseOne => '1 tane seçin';

  @override
  String optionsChooseUpTo(int count) {
    return 'En fazla $count tane seçin';
  }

  @override
  String optionsChooseAtLeast(int count) {
    return 'En az $count tane seçin';
  }

  @override
  String optionsAddToCart(String price) {
    return 'Sepete ekle · $price';
  }

  @override
  String optionsMissing(String group) {
    return 'Seçin: $group';
  }

  @override
  String get optionsPriceNote => 'Son fiyat sepette onaylanır.';

  @override
  String get fulfilmentHow => 'Gel al veya teslimat';

  @override
  String get fulfilmentPickup => 'Gel al';

  @override
  String get fulfilmentDelivery => 'Teslimat';

  @override
  String fulfilmentPickupAt(String address) {
    return 'Teslim alma adresi: $address';
  }

  @override
  String get deliveryAddress => 'Teslimat adresi';

  @override
  String get deliveryAddressHint => 'Sokak, bina ve daire';

  @override
  String get deliveryDistrict => 'Semt';

  @override
  String get deliveryNotes => 'Kurye için not (isteğe bağlı)';

  @override
  String get deliveryFee => 'Teslimat ücreti';

  @override
  String deliveryMinimum(String amount) {
    return 'Teslimat için en az sipariş tutarı $amount.';
  }

  @override
  String get deliveryEnterAddress => 'Teslimat adresinizi girin.';

  @override
  String get orderTimeTitle => 'Ne zaman';

  @override
  String get orderAsap => 'En kısa sürede';

  @override
  String orderReadyIn(int minutes) {
    return 'Yaklaşık $minutes dakikada hazır';
  }

  @override
  String get orderLater => 'Daha sonraya planla';

  @override
  String get orderChooseTime => 'Bir saat seçin';

  @override
  String orderToday(String time) {
    return 'Bugün $time';
  }

  @override
  String orderTomorrow(String time) {
    return 'Yarın $time';
  }

  @override
  String closedNowOpensAt(String time) {
    return 'Şu an kapalı — $time açılıyor';
  }

  @override
  String get closedNow => 'Şu an kapalı';

  @override
  String get closedOrderLater => 'Daha sonrası için sipariş verebilirsiniz.';

  @override
  String get closedComeBack => 'Lütfen açık olduğumuzda sipariş verin.';

  @override
  String get fulfilmentReceived => 'Alındı';

  @override
  String get fulfilmentPreparing => 'Hazırlanıyor';

  @override
  String get fulfilmentReady => 'Hazır';

  @override
  String get fulfilmentReadyPickup => 'Teslim almaya hazır';

  @override
  String get fulfilmentOutForDelivery => 'Yolda';

  @override
  String get fulfilmentCompleted => 'Tamamlandı';

  @override
  String get fulfilmentCancelled => 'İptal edildi';

  @override
  String get orderCancelledMessage =>
      'Bu sipariş iptal edildi. Sorunuz varsa lütfen bizimle iletişime geçin.';

  @override
  String get orderPickupAsap => 'Gel al, en kısa sürede';

  @override
  String get orderDeliveryAsap => 'Teslimat, en kısa sürede';

  @override
  String orderPickupAt(String time) {
    return 'Gel al: $time';
  }

  @override
  String orderDeliveryAt(String time) {
    return 'Teslimat: $time';
  }

  @override
  String get orderUpdatesNote => 'Her adımda size bildirim göndereceğiz.';

  @override
  String get orderYourOrder => 'Siparişiniz';

  @override
  String get orderTotal => 'Toplam';

  @override
  String get loadingOrder => 'Siparişiniz yükleniyor';

  @override
  String get wordingGym => 'Spor salonu';

  @override
  String get wordingMember => 'Üye';

  @override
  String get fitnessCoach => 'Antrenör';

  @override
  String get fitnessOurCoaches => 'Antrenörlerimiz';

  @override
  String get fitnessAnyCoach => 'Fark etmez';

  @override
  String get fitnessAnyCoachAvailable => 'Müsait olan bir antrenör';

  @override
  String get classesTitle => 'Dersler';

  @override
  String get classesLoading => 'Dersler yükleniyor';

  @override
  String get classesNone => 'Bu gün ders yok';

  @override
  String get classesNoneMessage =>
      'Derslerini görmek için başka bir gün seçin.';

  @override
  String get classesNextClass => 'Sonraki derse bak';

  @override
  String get classesNoTimetable => 'Henüz ders yok';

  @override
  String classesNoTimetableMessage(String business) {
    return '$business derslerini henüz uygulamaya eklemedi.';
  }

  @override
  String classSpotsLeft(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count yer kaldı',
      one: '1 yer kaldı',
    );
    return '$_temp0';
  }

  @override
  String get classFull => 'Dolu';

  @override
  String get classCancelledLabel => 'İptal edildi';

  @override
  String get classBookedLabel => 'Yeriniz ayrıldı';

  @override
  String get classBook => 'Yer ayırt';

  @override
  String get classCancel => 'İptal et';

  @override
  String classBookName(String name) {
    return '$name için yer ayırt';
  }

  @override
  String classCancelName(String name) {
    return '$name dersindeki yerinizi iptal edin';
  }

  @override
  String get classCancelTitle => 'Yerinizi bırakmak istiyor musunuz?';

  @override
  String classCancelMessage(String name, String when) {
    return '$when tarihindeki $name. Yerinizi başka biri alabilir.';
  }

  @override
  String get classKeepSpot => 'Yerimi koru';

  @override
  String classBooked(String name) {
    return '$name için yeriniz ayrıldı.';
  }

  @override
  String get classSpotCancelled => 'Yeriniz artık boş.';

  @override
  String classWith(String name) {
    return '$name ile';
  }

  @override
  String get classSignInToBook => 'Yer ayırtmak için giriş yapın.';

  @override
  String get membershipTitle => 'Üyelik';

  @override
  String get membershipLoading => 'Üyeliğiniz yükleniyor';

  @override
  String get membershipMine => 'Üyeliğim';

  @override
  String get membershipNone => 'Henüz üyeliğiniz yok';

  @override
  String get membershipNoneMessage => 'Ders ayırtmak için bir plan seçin.';

  @override
  String get membershipSignIn =>
      'Üyeliğinizi görmek ve plan almak için giriş yapın.';

  @override
  String get membershipUnlimited => 'Sınırsız ders';

  @override
  String membershipClassesLeft(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count ders kaldı',
      one: '1 ders kaldı',
    );
    return '$_temp0';
  }

  @override
  String membershipClasses(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count ders',
      one: '1 ders',
    );
    return '$_temp0';
  }

  @override
  String membershipUntil(String date) {
    return '$date tarihine kadar';
  }

  @override
  String get membershipNoEnd => 'Bitiş tarihi yok';

  @override
  String get membershipEnded => 'Sona erdi';

  @override
  String get membershipCancelled => 'İptal edildi';

  @override
  String get membershipActive => 'Aktif';

  @override
  String get membershipPlans => 'Planlar';

  @override
  String get membershipNoPlans =>
      'Planlar şu anda uygulamada satışta değil. Geldiğinizde bize sorun.';

  @override
  String get membershipBuy => 'Satın al';

  @override
  String membershipBuyName(String name) {
    return '$name satın al';
  }

  @override
  String get membershipPerMonth => 'aylık';

  @override
  String get membershipPerQuarter => '3 ayda bir';

  @override
  String get membershipPerYear => 'yıllık';

  @override
  String get membershipPack => 'ders paketi';

  @override
  String get membershipBought => 'Üyeliğiniz aktif.';

  @override
  String get membershipSeePlans => 'Planları gör';

  @override
  String get classGiveBack => 'Yerimi bırak';

  @override
  String get tabEvents => 'Etkinlikler';

  @override
  String get tabTickets => 'Biletlerim';

  @override
  String get eventsSearchHint => 'Etkinlik ara';

  @override
  String get eventsAll => 'Tümü';

  @override
  String get eventsListView => 'Liste';

  @override
  String get eventsCalendarView => 'Takvim';

  @override
  String get loadingEvents => 'Etkinlikler yükleniyor';

  @override
  String get noEventsTitle => 'Henüz etkinlik yok';

  @override
  String get noEventsMessage => 'Yeni etkinlikler burada görünecek.';

  @override
  String get noEventsFoundTitle => 'Etkinlik bulunamadı';

  @override
  String get noEventsFoundMessage =>
      'Başka kelimeler ya da başka bir kategori deneyin.';

  @override
  String get noEventsOnDay => 'Bu gün etkinlik yok.';

  @override
  String get eventsPreviousMonth => 'Önceki ay';

  @override
  String get eventsNextMonth => 'Sonraki ay';

  @override
  String eventsOnDay(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count etkinlik',
      one: '1 etkinlik',
    );
    return '$_temp0';
  }

  @override
  String get eventOnline => 'Çevrim içi';

  @override
  String get eventSoldOut => 'Tükendi';

  @override
  String get eventCancelledBadge => 'İptal edildi';

  @override
  String get eventEndedBadge => 'Sona erdi';

  @override
  String eventSpotsLeft(int count) {
    return '$count kaldı';
  }

  @override
  String get eventCancelledMessage => 'Bu etkinlik iptal edildi.';

  @override
  String get eventEndedMessage => 'Bu etkinlik sona erdi.';

  @override
  String get eventAddToCalendar => 'Takvime ekle';

  @override
  String get eventShare => 'Paylaş';

  @override
  String get eventJoinOnline => 'Çevrim içi katıl';

  @override
  String get eventOnlineNote => 'Katılma bağlantısı biletinizde.';

  @override
  String eventOrganiser(String name) {
    return 'Düzenleyen: $name';
  }

  @override
  String get eventTicketsTitle => 'Biletler';

  @override
  String get eventNoTickets => 'Biletler henüz satışta değil.';

  @override
  String get eventGetTickets => 'Bilet al';

  @override
  String get eventBuyTickets => 'Bilet satın al';

  @override
  String get eventSalesEnded => 'Satış sona erdi';

  @override
  String eventSalesEnd(String date) {
    return 'Satış $date tarihinde bitiyor';
  }

  @override
  String get eventNotInApp => 'Uygulamada satılmıyor';

  @override
  String eventYourTickets(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count biletiniz var',
      one: '1 biletiniz var',
    );
    return '$_temp0';
  }

  @override
  String get eventSeeTickets => 'Biletlerimi gör';

  @override
  String get eventSeeEvent => 'Etkinliği gör';

  @override
  String get ticketsHowMany => 'Kaç bilet';

  @override
  String get ticketsNamesTitle => 'Her biletteki isim';

  @override
  String ticketNameLabel(int number) {
    return '$number. bilet';
  }

  @override
  String ticketsGetFree(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count ücretsiz bilet al',
      one: '1 ücretsiz bilet al',
    );
    return '$_temp0';
  }

  @override
  String get ticketsContinueToPayment => 'Ödemeye geç';

  @override
  String get ticketsIssuedMessage => 'Tamam. Biletleriniz Biletlerim\'de.';

  @override
  String get ticketsPaidMessage => 'Ödeme alındı. Biletleriniz Biletlerim\'de.';

  @override
  String get ticketsSignInTitle => 'Biletleriniz burada';

  @override
  String get ticketsSignInMessage =>
      'Biletlerinizi görmek ve girişte göstermek için oturum açın.';

  @override
  String get noTicketsTitle => 'Henüz biletiniz yok';

  @override
  String get noTicketsMessage =>
      'Aldığınız biletler girişte göstereceğiniz QR koduyla burada görünür.';

  @override
  String get browseEvents => 'Etkinliklere göz at';

  @override
  String get ticketsOfflineNote =>
      'Çevrim dışısınız: bunlar bu telefonda kayıtlı biletler.';

  @override
  String get ticketStatusValid => 'Geçerli';

  @override
  String get ticketStatusUsed => 'Kullanıldı';

  @override
  String get ticketStatusCancelled => 'İptal edildi';

  @override
  String get ticketStatusRefunded => 'İade edildi';

  @override
  String refundedAmount(String amount) {
    return '$amount iade edildi';
  }

  @override
  String ticketUsedAt(String time) {
    return 'Giriş yapıldı: $time';
  }

  @override
  String get ticketShowAtDoor => 'Bu kodu girişte gösterin';

  @override
  String get ticketCancel => 'Bileti iptal et';

  @override
  String get ticketCancelTitle => 'Bu bilet iptal edilsin mi?';

  @override
  String get ticketCancelMessage =>
      'Yeriniz yeniden satışa çıkar. Bu geri alınamaz.';

  @override
  String get ticketCancelledMessage => 'Bilet iptal edildi.';

  @override
  String ticketQrLabel(String name) {
    return '$name adına biletin QR kodu';
  }

  @override
  String get tabCampaigns => 'Kampanyalar';

  @override
  String get tabMyDonations => 'Bağışlarım';

  @override
  String get loadingCampaigns => 'Kampanyalar yükleniyor';

  @override
  String get noCampaignsTitle => 'Henüz kampanya yok';

  @override
  String get noCampaignsMessage => 'Kampanyalar burada görünecek.';

  @override
  String campaignRaisedOf(String raised, String goal) {
    return '$raised toplandı · Hedef $goal';
  }

  @override
  String campaignRaised(String raised) {
    return '$raised toplandı';
  }

  @override
  String campaignDonors(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count bağışçı',
      one: '1 bağışçı',
      zero: 'Henüz bağışçı yok',
    );
    return '$_temp0';
  }

  @override
  String get campaignGoalReached => 'Hedefe ulaşıldı';

  @override
  String get campaignEnded => 'Sona erdi';

  @override
  String campaignEndsOn(String date) {
    return 'Bitiş: $date';
  }

  @override
  String get donateTitle => 'Bağış yap';

  @override
  String get donateChooseAmount => 'Bir tutar seçin';

  @override
  String get donateOtherAmount => 'Başka bir tutar';

  @override
  String donateMinimum(String amount) {
    return 'En düşük bağış $amount.';
  }

  @override
  String get donateAmountInvalid => '250 gibi bir tutar girin.';

  @override
  String get donateChooseOne => 'Tutarlardan birini seçin.';

  @override
  String get donateOnce => 'Bir kez';

  @override
  String get donateMonthly => 'Her ay';

  @override
  String get donateAnonymous => 'İsimsiz bağış yap';

  @override
  String get donateAnonymousHint => 'Adınız kampanyada görünmez.';

  @override
  String get donateMessage => 'Mesaj (isteğe bağlı)';

  @override
  String get donateMessageHint => 'Bağışınızla birlikte görünecek birkaç söz';

  @override
  String donateButton(String amount) {
    return '$amount bağışla';
  }

  @override
  String get donateOnWebsite => 'Web sitemizde bağış yapın';

  @override
  String get donateOnWebsiteNote =>
      'Bağışınız tarayıcınızda, web sitemizde yapılır. İşiniz bitince uygulamaya dönün.';

  @override
  String get donateClosed =>
      'Bu kampanya sona erdi. Desteğiniz için teşekkürler.';

  @override
  String get donateThanks => 'Bağışınız için teşekkürler!';

  @override
  String get donateFailed => 'Bağış sayfası açılamadı. Lütfen tekrar deneyin.';

  @override
  String get donateSignInHint =>
      'Bağışlarınızı ve makbuzlarınızı uygulamada görmek için önce giriş yapın.';

  @override
  String get recentDonations => 'Son bağışlar';

  @override
  String get anonymousDonor => 'İsimsiz';

  @override
  String get loadingDonations => 'Bağışlar yükleniyor';

  @override
  String get myDonationsSignInTitle => 'Bağışlarınız';

  @override
  String get myDonationsSignInMessage =>
      'Bağışlarınızı ve makbuzlarını görmek için giriş yapın.';

  @override
  String get noDonationsTitle => 'Henüz bağış yok';

  @override
  String get noDonationsMessage =>
      'Giriş yapmışken yaptığınız bağışlar makbuzlarıyla birlikte burada görünür.';

  @override
  String get donationReceipt => 'Makbuz';

  @override
  String get downloadReceipt => 'Makbuzu indir';

  @override
  String get shipmentTitle => 'Gönderi';

  @override
  String shippedOnDate(String date) {
    return 'Kargoya verildi: $date';
  }

  @override
  String trackingNumberLine(String number) {
    return 'Takip numarası: $number';
  }

  @override
  String get copyTrackingNumber => 'Takip numarasını kopyala';

  @override
  String get trackingNumberCopied => 'Takip numarası kopyalandı.';

  @override
  String get trackShipment => 'Gönderiyi takip et';

  @override
  String waybillLine(String waybill) {
    return 'İrsaliye: $waybill';
  }

  @override
  String get openWaybill => 'İrsaliyeyi aç';

  @override
  String get donationSeeCampaign => 'Kampanyayı gör';

  @override
  String get notifyCampaignUpdates => 'Kampanya haberleri';

  @override
  String get pageOpenNow => 'Şu an açık';

  @override
  String get pageClosedDay => 'Kapalı';

  @override
  String get pageToday => 'Bugün';

  @override
  String get pageDirections => 'Yol tarifi';

  @override
  String get pageWebsite => 'Web sitesi';

  @override
  String get countdownDays => 'Gün';

  @override
  String get countdownHours => 'Saat';

  @override
  String get countdownMinutes => 'Dk';

  @override
  String get countdownSeconds => 'Sn';

  @override
  String get socialWhatsappChannel => 'WhatsApp kanalı';

  @override
  String ratingOutOfFive(int count) {
    return '5 üzerinden $count yıldız';
  }

  @override
  String slideOf(int index, int count) {
    return 'Slayt $index/$count';
  }

  @override
  String get privacyGroup => 'Gizlilik';

  @override
  String get shareUsageStatistics => 'Kullanım istatistiklerini paylaş';

  @override
  String shareUsageNote(String app) {
    return '$app, uygulamanın nasıl kullanıldığını, örneğin hangi ekranların ve öğelerin açıldığını görür. Adınız, telefon numaranız ve e-posta adresiniz asla gönderilmez.';
  }

  @override
  String get shareLink => 'Paylaş';

  @override
  String get sendCrashReports => 'Hata raporlarını gönder';

  @override
  String get sendCrashReportsHint =>
      'Bir sorun olduğunda uygulama, düzeltilebilmesi için ne olduğunu, sürümünü ve telefon türünü gönderir. Adınızı, numaranızı veya yazdıklarınızı asla göndermez.';

  @override
  String get downloadNeedsInternetVideo =>
      'Bu dersin videosu bir video sitesinden oynatılıyor, bu yüzden internet gerekiyor. Çevrimdışı izlemek için kaydedilemez.';

  @override
  String get downloadNeedsInternetPage =>
      'Bu ders bir web sayfası gösteriyor, bu yüzden internet gerekiyor. Çevrimdışı izlemek için kaydedilemez.';

  @override
  String get downloadsOff =>
      'Dersleri çevrimdışı izlemek için kaydetmek bu uygulamada yok.';

  @override
  String get downloadNotAvailable =>
      'Bu ders çevrimdışı izlemek için kaydedilemez.';

  @override
  String get downloadFailed => 'İndirme tamamlanmadı. Tekrar deneyin.';

  @override
  String get downloadWaitsForConnection => 'Bağlantı bekleniyor.';

  @override
  String downloadsSkipped(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other:
          '$count ders kaydedilmedi: videoları bir video sitesinden oynatılıyor, bu yüzden internet gerekiyor.',
      one: '1 ders kaydedilmedi: videosu bir video sitesinden oynatılıyor, bu yüzden internet gerekiyor.',
    );
    return '$_temp0';
  }

  @override
  String downloadsExpired(int days) {
    return 'Kaydettiğiniz dersler silindi: uygulama $days gün boyunca erişiminizi kontrol edemedi. İnternete bağlanıp yeniden kaydedin.';
  }

  @override
  String get downloadsTurnedOff =>
      'Kaydettiğiniz dersler silindi: ders kaydetme artık bu uygulamada yok.';

  @override
  String downloadsAccessEnded(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Erişiminiz sona erdiği için kaydedilen $count ders silindi.',
      one: 'Erişiminiz sona erdiği için kaydedilen 1 ders silindi.',
    );
    return '$_temp0';
  }

  @override
  String get downloadsNotificationRunning => 'Çevrimdışı için kaydediliyor';

  @override
  String get downloadsNotificationPaused => 'İndirme duraklatıldı';

  @override
  String get downloadsNotificationDone => 'Çevrimdışı için kaydedildi';

  @override
  String get downloadsNotificationDoneBody =>
      'Dersleriniz internetsiz izlemeye hazır.';

  @override
  String get downloadsNotificationFailed => 'İndirme başarısız oldu';

  @override
  String get downloads => 'İndirilenler';

  @override
  String get downloadLesson => 'Çevrimdışı için kaydet';

  @override
  String get downloadCourse => 'Kursu çevrimdışı için kaydet';

  @override
  String downloadSaving(int saved, int total) {
    return 'Çevrimdışı için kaydediliyor · $saved/$total';
  }

  @override
  String downloadSavingLesson(int percent) {
    return 'Çevrimdışı için kaydediliyor · %$percent';
  }

  @override
  String get downloadSaved => 'Çevrimdışı için kaydedildi';

  @override
  String downloadCourseSaved(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count ders çevrimdışı için kaydedildi',
      one: '1 ders çevrimdışı için kaydedildi',
    );
    return '$_temp0';
  }

  @override
  String get downloadQueued => 'İndirmeyi bekliyor';

  @override
  String get downloadPaused => 'Duraklatıldı';

  @override
  String get downloadPause => 'Duraklat';

  @override
  String get downloadResume => 'Sürdür';

  @override
  String get downloadRetry => 'Tekrar dene';

  @override
  String get downloadCancel => 'İndirmeyi iptal et';

  @override
  String get downloadDelete => 'Bu telefondan sil';

  @override
  String get downloadsDeleteAll => 'Tüm indirilenleri sil';

  @override
  String get downloadsDeleteAllConfirm =>
      'Kaydedilen tüm dersler bu telefondan silinsin mi? Bağlantınız varken yeniden kaydedebilirsiniz.';

  @override
  String get downloadsDeleteCourseConfirm =>
      'Bu kursun kaydedilen dersleri bu telefondan silinsin mi?';

  @override
  String get delete => 'Sil';

  @override
  String get downloadsStorage => 'Kullanılan alan';

  @override
  String get downloadsWifiOnly => 'Yalnızca Wi-Fi ile indir';

  @override
  String get downloadsWifiOnlyHint =>
      'Mobil verinizi korur: indirmeler Wi-Fi\'ye bağlanana kadar bekler.';

  @override
  String get downloadsEmptyTitle => 'Henüz indirilen yok';

  @override
  String get downloadsEmptyMessage =>
      'Bir dersi ya da kursun tamamını internetsiz izlemek ve okumak için kaydedin: kursta ya da derste Çevrimdışı için kaydet\'e dokunun.';

  @override
  String downloadsNote(int days) {
    return 'Kaydedilen dersler bu uygulamanın içinde şifreli tutulur, galerinizde ya da dosyalarınızda asla görünmez. Kursa erişiminiz sona erdiğinde ya da $days gün bağlantı olmadan geçtiğinde silinir.';
  }

  @override
  String downloadsKeptFor(int days) {
    String _temp0 = intl.Intl.pluralLogic(
      days,
      locale: localeName,
      other: 'Bağlantı olmadan $days gün daha saklanır',
      one: 'Bağlantı olmadan 1 gün daha saklanır',
    );
    return '$_temp0';
  }

  @override
  String get downloadsUnsupported =>
      'İndirmeler telefonunuzdaki uygulamada çalışır.';

  @override
  String get downloadStarted =>
      'Çevrimdışı için kaydediliyor. Uygulamayı kullanmaya devam edebilirsiniz.';

  @override
  String downloadCourseStarted(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count ders çevrimdışı için kaydediliyor.',
      one: '1 ders çevrimdışı için kaydediliyor.',
      zero: 'Açabildiğiniz tüm dersler zaten kaydedildi.',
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
      'Tamamlandı olarak işaretlendi. Tekrar çevrimiçi olduğunuzda gönderilecek.';

  @override
  String get reviewCourse => 'Kursu gözden geçir';

  @override
  String courseCompletedOn(String date) {
    return '$date tarihinde tamamlandı';
  }

  @override
  String get courseCompletedTitle => 'Bu kursu tamamladınız';

  @override
  String get viewCertificate => 'Sertifikayı görüntüle';

  @override
  String get startCourseAgain => 'Kursa yeniden başla';

  @override
  String get startCourseAgainTitle => 'Kursa yeniden başlansın mı?';

  @override
  String get startCourseAgainMessage =>
      'Bu kurstaki ilerlemeniz silinir: tamamladığınız dersler ve her videonun kaldığı yer. Kursa kayıtlı kalırsınız ve ilk dersten başlarsınız.';

  @override
  String get startCourseAgainConfirm => 'Yeniden başla';

  @override
  String completedCourseLabel(String title) {
    return '$title, tamamlandı';
  }

  @override
  String get screenProtected =>
      'Bu içerik korunuyor. Ekran kaydedilirken veya paylaşılırken gizlenir.';

  @override
  String get screenshotProtected =>
      'Bu içerik korunuyor: ekran görüntüsü alınamaz.';

  @override
  String get fileOpenFailed => 'Bu dosya açılamadı.';

  @override
  String get fileInAppOnly => 'Bu dosya burada gösterilemiyor';

  @override
  String get fileInAppOnlyMessage =>
      'Kurs dosyaları yalnızca uygulamanın içinde açılır; uygulama PDF, resim ve metin dosyalarını gösterir. Bu dosyayı eğitmeninizden PDF olarak isteyin.';

  @override
  String get fileInAppOnlyMessageApp =>
      'Bu dosya yalnızca uygulamanın içinde açılır; uygulama PDF, resim ve metin dosyalarını gösterir. Dosyayı PDF olarak isteyin.';

  @override
  String pageOf(int page, int total) {
    return 'Sayfa $page / $total';
  }

  @override
  String get coursePasswordTitle => 'Bu kursun bir şifresi var';

  @override
  String get coursePasswordWebsite =>
      'Şifresini web sitesinde girin. Kursa orada katıldığınızda burada da açılır.';

  @override
  String get coursePasswordInApp => 'Uygulamada açılamaz.';

  @override
  String get courseOpenOnWebsite => 'Web sitesinde aç';

  @override
  String get membershipShowAtDoor => 'Girişte bunu gösterin';

  @override
  String membershipQrLabel(String plan) {
    return '$plan üyeliğinizin QR kodu';
  }

  @override
  String get reviewReplyTitle => 'Akademinin yanıtı';

  @override
  String get reviewHiddenNote =>
      'Akademi gizledi. Yalnızca siz görebilirsiniz.';

  @override
  String get qnaHiddenNote =>
      'Akademi bunu gizledi. Yalnızca siz görebilirsiniz.';

  @override
  String get membershipFrozen => 'Donduruldu';

  @override
  String membershipFrozenUntil(String date) {
    return '$date tarihine kadar donduruldu';
  }

  @override
  String get membershipFrozenOpen => 'Dondurma kaldırılana kadar donduruldu';

  @override
  String membershipFreezesOn(String date) {
    return '$date tarihinden itibaren dondurulacak';
  }

  @override
  String get membershipFrozenAtDoor =>
      'Üyeliğiniz donduruldu; geri gelene kadar bu kodla giriş yapamazsınız.';

  @override
  String get tabChat => 'Sohbet';

  @override
  String get chatTitle => 'Sohbet';

  @override
  String get chatLoading => 'Sohbetler yükleniyor';

  @override
  String get chatEmptyTitle => 'Henüz sohbet yok';

  @override
  String get chatEmptyMessage => 'Sohbetleriniz burada görünür.';

  @override
  String chatSignInTitle(String business) {
    return '$business ile sohbet edin';
  }

  @override
  String get chatSignInMessage =>
      'Mesaj göndermek ve yanıtları burada almak için giriş yapın.';

  @override
  String get chatStart => 'Mesaj gönderin';

  @override
  String get chatCourseGroup => 'Kurs grubu';

  @override
  String chatMemberCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count üye',
      one: '1 üye',
    );
    return '$_temp0';
  }

  @override
  String get chatNoMessagesTitle => 'Merhaba deyin';

  @override
  String get chatNoMessagesMessage =>
      'Gönderdiğiniz ve aldığınız mesajlar burada görünür.';

  @override
  String get chatLoadingMessages => 'Mesajlar yükleniyor';

  @override
  String get chatOlder => 'Önceki mesajları göster';

  @override
  String get chatAttach => 'Ekle';

  @override
  String get chatGallery => 'Fotoğraf veya video';

  @override
  String get chatTakePhoto => 'Fotoğraf çek';

  @override
  String get chatRecordVideo => 'Video çek';

  @override
  String get chatChooseFile => 'Dosya';

  @override
  String get chatPhoto => 'Fotoğraf';

  @override
  String get chatVideo => 'Video';

  @override
  String get chatVoice => 'Sesli mesaj';

  @override
  String get chatFile => 'Dosya';

  @override
  String get chatRecord => 'Sesli mesaj kaydet';

  @override
  String chatRecording(String time) {
    return 'Kaydediliyor $time';
  }

  @override
  String get chatStopAndSend => 'Sesli mesajı gönder';

  @override
  String get chatMicDenied =>
      'Sesli mesaj kaydetmek için telefonunuzun ayarlarından mikrofona izin verin.';

  @override
  String get chatSending => 'Gönderiliyor';

  @override
  String chatUploading(int percent) {
    return 'Gönderiliyor %$percent';
  }

  @override
  String get chatNotSent => 'Gönderilmedi. Yeniden denemek için dokunun.';

  @override
  String get chatDeleted => 'Bu mesaj silindi.';

  @override
  String get chatDeleteMessage => 'Mesajı sil';

  @override
  String get chatDeleteConfirm => 'Bu mesaj herkes için silinsin mi?';

  @override
  String get chatReport => 'Bildir';

  @override
  String get chatReportTitle => 'Bu mesajı neden bildiriyorsunuz?';

  @override
  String get chatReportSpam => 'Spam';

  @override
  String get chatReportAbuse => 'Taciz veya hakaret';

  @override
  String get chatReportInappropriate => 'Uygunsuz içerik';

  @override
  String get chatReportOther => 'Başka bir sebep';

  @override
  String chatReported(String business) {
    return 'Teşekkürler. $business bunu inceleyecek.';
  }

  @override
  String get chatMembers => 'Üyeler';

  @override
  String get chatBlock => 'Engelle';

  @override
  String get chatUnblock => 'Engeli kaldır';

  @override
  String chatBlockTitle(String name) {
    return '$name engellensin mi?';
  }

  @override
  String chatBlockMessage(String name) {
    return '$name kişisinin mesajlarını hiçbir grupta görmeyeceksiniz. Kendisine bildirilmez.';
  }

  @override
  String get chatBlocked => 'Engellendi';

  @override
  String get chatCantSend =>
      'Bu sohbeti okuyabilirsiniz ancak mesaj gönderemezsiniz.';

  @override
  String get chatTooBig => 'Bu dosya göndermek için çok büyük.';

  @override
  String get chatStorageFull =>
      'Şu anda dosya gönderilemiyor. Yine de metin gönderebilirsiniz.';

  @override
  String get chatFileType =>
      'Bu tür bir dosya gönderilemez. Fotoğraf, video ya da PDF, Word, Excel, PowerPoint veya metin dosyası gönderin.';

  @override
  String get chatUnavailable => 'Sohbet şu anda kullanılamıyor.';

  @override
  String get chatUploadRefused => 'Dosya gönderilemedi. Tekrar deneyin.';

  @override
  String get chatUploadExpired =>
      'Dosyayı gönderme bağlantısının süresi doldu. Tekrar deneyin.';

  @override
  String get chatPlayVoice => 'Sesli mesajı oynat';

  @override
  String get chatPauseVoice => 'Sesli mesajı duraklat';

  @override
  String chatOpenFile(String name) {
    return '$name dosyasını aç';
  }

  @override
  String chatMessageFrom(String name, String text) {
    return '$name: $text';
  }

  @override
  String get chatMore => 'Daha fazla';

  @override
  String chatBlockPerson(String name) {
    return '$name kişisini engelle';
  }

  @override
  String opensOn(String date) {
    return '$date tarihinde açılır';
  }

  @override
  String accessUntil(String date) {
    return '$date tarihine kadar erişim';
  }

  @override
  String get siteMemberships => 'Üyeliklerim';

  @override
  String get siteMembershipsNoneTitle => 'Üyelik yok';

  @override
  String get siteMembershipsNoneMessage =>
      'Web sitemizdeki üyelikleriniz ve abonelikleriniz burada görünür.';

  @override
  String get siteMembershipsManaged => 'Üyelikler web sitemizden yönetilir.';

  @override
  String get siteMembershipActive => 'Etkin';

  @override
  String get siteMembershipOnHold => 'Beklemede';

  @override
  String get siteMembershipCancelled => 'İptal edildi';

  @override
  String siteMembershipRenews(String date) {
    return '$date tarihinde yenilenir';
  }

  @override
  String siteMembershipEnds(String date) {
    return '$date tarihinde sona erer';
  }

  @override
  String siteMembershipCourses(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count kurs',
      one: '1 kurs',
    );
    return '$_temp0';
  }

  @override
  String get courseMembershipTitle => 'Üyelere özel';

  @override
  String courseMembershipPlans(String plans) {
    return 'Bu kurs web sitemizdeki bir üyelikle birlikte gelir: $plans.';
  }

  @override
  String get courseMembershipAny =>
      'Bu kurs web sitemizdeki bir üyelikle birlikte gelir.';

  @override
  String get courseMembershipWebsite => 'Üyelikleri web sitesinde gör';

  @override
  String get couponHave => 'Kuponunuz mu var?';

  @override
  String get couponCode => 'Kupon kodu';

  @override
  String get couponApply => 'Uygula';

  @override
  String get couponRemove => 'Kuponu kaldır';

  @override
  String couponApplied(String code) {
    return '$code uygulandı';
  }

  @override
  String couponAtCheckout(String code) {
    return '$code ödeme adımında uygulanır.';
  }

  @override
  String couponNotApplied(String code) {
    return '$code geçerli değil.';
  }

  @override
  String get cartDiscount => 'İndirim';

  @override
  String get cartShipping => 'Kargo';

  @override
  String get cartTaxes => 'Vergiler';

  @override
  String get cartTotal => 'Toplam';

  @override
  String get plusShippingAtCheckout =>
      'Kargo ve vergiler ödeme adımında eklenir.';

  @override
  String get notifyOrderUpdates => 'Sipariş güncellemeleri';

  @override
  String get requestReturn => 'Bu siparişi iade et';

  @override
  String get returnReasonTitle => 'Neden iade ediyorsunuz?';

  @override
  String get returnReasonDamaged => 'Hasarlı geldi';

  @override
  String get returnReasonWrongItem => 'Yanlış ürün';

  @override
  String get returnReasonNotAsDescribed => 'Açıklandığı gibi değil';

  @override
  String get returnReasonNoLongerNeeded => 'Artık ihtiyacım yok';

  @override
  String get returnReasonOther => 'Başka bir neden';

  @override
  String get returnNote => 'Mağazaya not (isteğe bağlı)';

  @override
  String get returnNoteRequired => 'Mağazaya nedenini yazın';

  @override
  String get sendReturnRequest => 'Talebi gönder';

  @override
  String get returnRequested =>
      'İade talebi gönderildi. Mağaza buradan yanıtlayacak.';

  @override
  String get returnStatusRequested => 'İade talep edildi';

  @override
  String get returnStatusApproved => 'İade onaylandı';

  @override
  String get returnStatusDeclined => 'İade reddedildi';

  @override
  String returnShopReply(String reply) {
    return 'Mağaza: $reply';
  }

  @override
  String get myPoints => 'Puanlarım';

  @override
  String pointsBalance(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count puan',
      one: '1 puan',
    );
    return '$_temp0';
  }

  @override
  String pointsWorth(String value) {
    return 'Sonraki siparişlerinizde $value değerinde';
  }

  @override
  String pointsRule(String spend, String value) {
    return 'Ürünlere harcadığınız her $spend için 1 puan kazanın. Her puan $value değerindedir.';
  }

  @override
  String cartPointsFrom(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count puanınız olduğunda kullanın.',
      one: '1 puanınız olduğunda kullanın.',
    );
    return '$_temp0';
  }

  @override
  String cartUsePoints(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count puan kullan',
      one: '1 puan kullan',
    );
    return '$_temp0';
  }

  @override
  String cartPointsWorth(String value) {
    return 'Bu siparişten $value indirim';
  }

  @override
  String get cartPointsDiscount => 'Puanlar';

  @override
  String get pointsHistory => 'Geçmiş';

  @override
  String get pointsReasonEarned => 'Kazanıldı';

  @override
  String get pointsReasonUsed => 'Kullanıldı';

  @override
  String get pointsReasonGivenBack => 'İade edildi';

  @override
  String get pointsReasonTakenBack => 'Geri alındı';

  @override
  String get noPointsYet =>
      'Henüz puanınız yok. Siparişleriniz tamamlandığında puan kazanırsınız.';

  @override
  String orderPointsUsed(int count, String amount) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count puan kullanıldı: −$amount',
      one: '1 puan kullanıldı: −$amount',
    );
    return '$_temp0';
  }

  @override
  String orderPointsEarned(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count puan kazanıldı',
      one: '1 puan kazanıldı',
    );
    return '$_temp0';
  }

  @override
  String cartTaxIncluded(String amount, String tax) {
    return '$amount $tax dahil';
  }

  @override
  String payOutsideDue(String total, String date, String number) {
    return '$total tutarını $date tarihine kadar aşağıdaki gibi ödeyin ve ödemenizle birlikte $number sipariş numarasını belirtin. Mağaza, ödeme ulaştığında siparişinizi onaylar.';
  }

  @override
  String get pageFormSent => 'Gönderildi. Teşekkürler.';

  @override
  String get pageFormSignIn => 'Göndermek için giriş yapın';

  @override
  String get pageFormRequired => 'Bu alan zorunludur';

  @override
  String get pageFormInvalidEmail => 'Geçerli bir e-posta girin';

  @override
  String get pageFormInvalidPhone => 'Geçerli bir telefon numarası girin';

  @override
  String get pageFormInvalidNumber => 'Bir sayı girin';

  @override
  String get pageFormChooseOne => 'Birini seçin';

  @override
  String storePricePerMonth(String price) {
    return 'Aylık $price';
  }

  @override
  String storePricePerYear(String price) {
    return 'Yıllık $price';
  }

  @override
  String get storeSubscribe => 'Abone ol';

  @override
  String get storeMembershipSubscribe =>
      'Bu kursu açmak için bir üyeliğe abone olun.';

  @override
  String storeSubscriptionTerms(String store) {
    return 'Ödeme, satın almayı onayladığınızda $store hesabınızdan alınır. Abonelik, siz iptal edene kadar her dönem aynı fiyatla otomatik olarak yenilenir. Aboneliğinizi $store hesap ayarlarınızdan yönetebilir veya iptal edebilirsiniz.';
  }

  @override
  String get storeManageSubscription => 'Aboneliği yönet';

  @override
  String get storeRestorePurchases => 'Satın alımları geri yükle';

  @override
  String get storePurchasesGroup => 'Satın alımlar';

  @override
  String get storeRestored => 'Satın alımlarınız geri yüklendi.';

  @override
  String get storeRestoredNone =>
      'Bu hesap için geri yüklenecek satın alım yok.';

  @override
  String get storePending =>
      'Ödeme bekleniyor. Ödeme tamamlandığında erişiminiz açılır.';

  @override
  String get storeMembershipActive => 'Üyeliğiniz etkin.';

  @override
  String get storeRetryLater =>
      'Satın alımınız gerçekleşti. Şu anda onaylanamadı; otomatik olarak yeniden deneyeceğiz.';

  @override
  String get storeInvalidReceipt =>
      'Bu satın alım kullanılamadı. Ücret alındıysa bizimle iletişime geçin.';

  @override
  String get storePurchaseInUse =>
      'Bu satın alım bu uygulamadaki başka bir hesaba ait. Kullanmak için o hesapla giriş yapın.';

  @override
  String get storePurchaseEnded =>
      'Bu satın alımın süresi doldu veya iadesi yapıldı.';

  @override
  String get storePurchaseFailed => 'Satın alma tamamlanamadı. Tekrar deneyin.';

  @override
  String get storeUnavailable =>
      'Satın alma şu anda bu cihazda kullanılamıyor.';

  @override
  String get headerSearch => 'Ara';

  @override
  String get tabSend => 'Gönder';

  @override
  String get tabShipments => 'Gönderilerim';

  @override
  String get tabCourier => 'Kurye';

  @override
  String get sendTitle => 'Paket gönder';

  @override
  String get sendService => 'Hizmet';

  @override
  String get sendPickup => 'Alış';

  @override
  String get sendDropoff => 'Teslim';

  @override
  String get placeAddress => 'Adres';

  @override
  String get placeDetails => 'Bina, kat, tarif (isteğe bağlı)';

  @override
  String get placeUseMyLocation => 'Konumum';

  @override
  String get placePasteLink => 'Harita bağlantısı yapıştır';

  @override
  String get placeOnMap => 'Haritada';

  @override
  String get placeLocated => 'Konum belirlendi';

  @override
  String get placeNotLocated => 'Henüz konum yok (isteğe bağlı)';

  @override
  String get placeLocationNeeded =>
      'Bu yeri konumunuzla, bir harita bağlantısıyla veya haritada belirleyin: fiyat mesafeye göre.';

  @override
  String get placeRemoveLocation => 'Kaldır';

  @override
  String get pasteLinkTitle => 'Harita bağlantısını yapıştırın';

  @override
  String get pasteLinkHint =>
      'Bir Google Haritalar veya Apple Haritalar bağlantısı ya da WhatsApp\'ta paylaşılan bir konum';

  @override
  String get pasteLinkUse => 'Bu yeri kullan';

  @override
  String get pasteLinkFailed => 'Bu bağlantıda bir yer bulamadık.';

  @override
  String get locateOff => 'Telefonunuzun ayarlarından konumu açın.';

  @override
  String get locateDenied =>
      'Telefonunuzun ayarlarından uygulamanın konumunuzu kullanmasına izin verin.';

  @override
  String get locateFailed =>
      'Nerede olduğunuzu bulamadık. Yeniden deneyin veya yeri haritada belirleyin.';

  @override
  String get mapPickTitle => 'Haritayı yere kaydırın';

  @override
  String get mapPickConfirm => 'Bu yeri kullan';

  @override
  String get sendZone => 'Bölge';

  @override
  String get sendRecipient => 'Alıcı';

  @override
  String get recipientName => 'Ad';

  @override
  String get recipientPhone => 'Cep numarası';

  @override
  String get sendParcelSection => 'Paket';

  @override
  String get parcelSmall => 'Küçük';

  @override
  String get parcelMedium => 'Orta';

  @override
  String get parcelLarge => 'Büyük';

  @override
  String get parcelDescription => 'İçinde ne var (isteğe bağlı)';

  @override
  String get sendNotes => 'Kurye için notlar (isteğe bağlı)';

  @override
  String get sendPayment => 'Ödeme';

  @override
  String get payCash => 'Kuryeye nakit';

  @override
  String get payCard => 'Kart';

  @override
  String get sendPrice => 'Fiyat';

  @override
  String get sendPriceCalculating => 'Hesaplanıyor…';

  @override
  String get sendPriceMissing => 'Fiyatı görmek için iki adresi de girin.';

  @override
  String distanceKm(String km) {
    return '$km km';
  }

  @override
  String get sendButton => 'Paketi gönder';

  @override
  String get sendSignIn => 'Göndermek için giriş yapın';

  @override
  String get sendFillPlace => 'Alış ve teslim adreslerini girin.';

  @override
  String get sendFillRecipient => 'Alıcının adını ve cep numarasını girin.';

  @override
  String get sendSent => 'Gönderildi. Kurye yola çıkınca size haber vereceğiz.';

  @override
  String get sendPaid => 'Ödendi. Paketiniz bir kurye bekliyor.';

  @override
  String get loadingShipments => 'Gönderiler yükleniyor';

  @override
  String get noShipmentsTitle => 'Henüz gönderi yok';

  @override
  String get noShipmentsMessage =>
      'Gönderdiğiniz paketler her aşamasıyla burada görünür.';

  @override
  String get shipmentsSignInTitle => 'Gönderileriniz';

  @override
  String get shipmentsSignInMessage =>
      'Paket göndermek ve takip etmek için giriş yapın.';

  @override
  String shipmentHeading(String reference) {
    return '$reference gönderisi';
  }

  @override
  String get shipmentAwaitingPayment => 'Ödeme bekliyor';

  @override
  String get shipmentPending => 'Kurye bekliyor';

  @override
  String get shipmentAssigned => 'Kurye almaya geliyor';

  @override
  String get shipmentPickedUp => 'Alındı';

  @override
  String get shipmentOnTheWay => 'Yolda';

  @override
  String get shipmentDelivered => 'Teslim edildi';

  @override
  String get shipmentFailed => 'Teslim edilemedi';

  @override
  String get shipmentCancelled => 'İptal edildi';

  @override
  String get shipmentCourier => 'Kurye';

  @override
  String get callCourier => 'Ara';

  @override
  String get shipmentWaitingCourier => 'Paketiniz için bir kurye arıyoruz.';

  @override
  String trackingCourierAt(String time) {
    return 'Kuryenin $time konumu';
  }

  @override
  String get trackingOpenMap => 'Haritada aç';

  @override
  String get trackingNoPosition =>
      'Kurye konumunu paylaşınca nerede olduğunu göreceksiniz.';

  @override
  String get paymentPaid => 'Ödendi';

  @override
  String get paymentUnpaid => 'Henüz ödenmedi';

  @override
  String get payNow => 'Şimdi öde';

  @override
  String get cancelShipment => 'Gönderiyi iptal et';

  @override
  String get cancelShipmentConfirm => 'Bu gönderi iptal edilsin mi?';

  @override
  String get cancelShipmentYes => 'İptal et';

  @override
  String get keepIt => 'Kalsın';

  @override
  String get shipmentCancelledToast => 'İptal edildi.';

  @override
  String get shipmentStages => 'Aşamalar';

  @override
  String get directionsButton => 'Yol tarifi';

  @override
  String get courierTitle => 'Kurye';

  @override
  String get courierOnDuty => 'Görevde';

  @override
  String get courierOffDutyHint => 'Görev dışı: size yeni iş önerilmez.';

  @override
  String courierDeliveredToday(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Bugün $count teslimat',
      zero: 'Bugün henüz teslimat yok',
    );
    return '$_temp0';
  }

  @override
  String get courierMyJobs => 'İşlerim';

  @override
  String get courierWaiting => 'Bekleyen';

  @override
  String get courierDone => 'Biten';

  @override
  String get loadingJobs => 'İşler yükleniyor';

  @override
  String get noJobsTitle => 'Burada iş yok';

  @override
  String get noJobsMessage =>
      'Yeni işler burada görünür ve bildirim alırsınız.';

  @override
  String get noWaitingTitle => 'Bekleyen iş yok';

  @override
  String get noWaitingOffDuty => 'Bekleyen işleri görmek için göreve başlayın.';

  @override
  String get notCourierTitle => 'Kuryelerimiz için';

  @override
  String get notCourierMessage =>
      'Bu ekran şirketin kuryeleri içindir. Numaranızı eklemesini şirketten isteyin.';

  @override
  String get customerView => 'Müşteri görünümü';

  @override
  String get sharingLocation =>
      'Paket yoldayken ve bu ekran açıkken müşteri nerede olduğunuzu görür.';

  @override
  String jobTitle(String reference) {
    return '$reference işi';
  }

  @override
  String jobCollect(String amount) {
    return '$amount tahsil et';
  }

  @override
  String jobCollectBanner(String amount) {
    return 'Teslimatta $amount nakit tahsil edin.';
  }

  @override
  String get jobPaidByCard => 'Kartla ödendi: tahsil edilecek bir şey yok.';

  @override
  String get jobPhonesAfterTaking => 'Numaralar işi aldığınızda görünür.';

  @override
  String callSender(String name) {
    return '$name kişisini ara';
  }

  @override
  String callRecipient(String name) {
    return '$name kişisini ara';
  }

  @override
  String get jobTake => 'Bu işi al';

  @override
  String get jobTaken => 'İş sizin. Alış yerine gidin.';

  @override
  String get jobUpdated => 'Kaydedildi. Müşteriye haber verildi.';

  @override
  String get deliveredDone => 'Teslim edildi. Tebrikler.';

  @override
  String get stepPickedUp => 'Aldım';

  @override
  String get stepOnTheWay => 'Yoldayım';

  @override
  String get stepDelivered => 'Teslim edildi';

  @override
  String get stepFailed => 'Teslim edemedim';

  @override
  String get stepReleased => 'İşi geri ver';

  @override
  String get releaseConfirm =>
      'Bu iş geri verilsin mi? Başka bir kurye alacak.';

  @override
  String get failReasonTitle => 'Neden teslim edilemedi?';

  @override
  String get failReasonHint => 'Örneğin: kimse açmadı';

  @override
  String get failReasonSend => 'Gönder';

  @override
  String get courierMode => 'Kurye modu';

  @override
  String get tabRestaurants => 'Restoranlar';

  @override
  String get tabFoodOrders => 'Siparişlerim';

  @override
  String get tabRestaurantDesk => 'Restoran';

  @override
  String get restaurantMode => 'Restoran modu';

  @override
  String get restaurantsSearchHint => 'Restoran ve yemek ara';

  @override
  String get cuisineAll => 'Tümü';

  @override
  String get loadingRestaurants => 'Restoranlar yükleniyor';

  @override
  String get noRestaurantsTitle => 'Henüz restoran yok';

  @override
  String get noRestaurantsMessage =>
      'Başka bir arama ya da mutfak deneyin veya daha sonra tekrar bakın.';

  @override
  String get restaurantClosed => 'Kapalı';

  @override
  String restaurantOpensAt(String time) {
    return '$time açılır';
  }

  @override
  String get restaurantBusy => 'Şu an yoğun';

  @override
  String get restaurantNoDelivery => 'Size teslimat yapmıyor';

  @override
  String restaurantMinutes(int minutes) {
    return '$minutes dk';
  }

  @override
  String restaurantMinOrder(String amount) {
    return 'En az $amount';
  }

  @override
  String restaurantFee(String amount) {
    return 'Teslimat $amount';
  }

  @override
  String get dishSoldOut => 'Tükendi';

  @override
  String get dishPopular => 'Popüler';

  @override
  String get dishNote => 'Mutfak için not (isteğe bağlı)';

  @override
  String get foodAdded => 'Sepetinize eklendi.';

  @override
  String get cartReplaceTitle => 'Yeni sepet başlatılsın mı?';

  @override
  String cartReplaceMessage(String restaurant) {
    return 'Sepetinizde $restaurant yemekleri var. Bunu eklemek sepeti boşaltır.';
  }

  @override
  String get cartReplaceYes => 'Yeni sepet başlat';

  @override
  String foodViewCart(int count) {
    return 'Sepeti gör ($count)';
  }

  @override
  String get foodCartTitle => 'Siparişiniz';

  @override
  String get foodCartEmptyTitle => 'Sepetiniz boş';

  @override
  String get foodCartEmptyMessage => 'Bir restoran seçin ve yemek ekleyin.';

  @override
  String get foodDeliverTo => 'Teslimat adresi';

  @override
  String get foodSubtotal => 'Ara toplam';

  @override
  String get foodDeliveryFee => 'Teslimat';

  @override
  String get foodTotal => 'Toplam';

  @override
  String get foodTotalMissing => 'Toplamı görmek için adresi girin.';

  @override
  String get foodYourPhone => 'Kurye için cep telefonunuz';

  @override
  String get foodPlaceOrder => 'Siparişi ver';

  @override
  String get foodSignInToOrder => 'Sipariş için giriş yapın';

  @override
  String get foodFillAddress => 'Teslimat adresini girin.';

  @override
  String get foodFillPhone =>
      'Kuryenin sizi arayabilmesi için cep telefonunuzu girin.';

  @override
  String get foodOrderSent => 'Siparişiniz restorana gönderildi.';

  @override
  String get foodOrderPaid => 'Ödendi. Siparişiniz restorana gitti.';

  @override
  String foodEta(int minutes) {
    return 'Yaklaşık $minutes dk';
  }

  @override
  String get foodAwaitingPayment => 'Ödeme bekleniyor';

  @override
  String get foodPlaced => 'Restorana gönderildi';

  @override
  String get foodAccepted => 'Hazırlanıyor';

  @override
  String get foodReady => 'Kurye için hazır';

  @override
  String get foodPickedUp => 'Kurye aldı';

  @override
  String get foodOnTheWay => 'Yolda';

  @override
  String get foodDelivered => 'Teslim edildi';

  @override
  String get foodRejected => 'Kabul edilmedi';

  @override
  String get foodCancelled => 'İptal edildi';

  @override
  String get foodFailed => 'Teslim edilemedi';

  @override
  String foodOrderHeading(String reference) {
    return 'Sipariş $reference';
  }

  @override
  String foodReadyAt(String time) {
    return 'Yaklaşık $time hazır';
  }

  @override
  String get rejectClosing => 'Restoran kapanıyor';

  @override
  String get rejectTooBusy => 'Şu an çok yoğun';

  @override
  String get rejectItemUnavailable => 'Bir ürün yok';

  @override
  String get rejectOther => 'Başka bir neden';

  @override
  String get foodCancel => 'Siparişi iptal et';

  @override
  String get foodCancelConfirm => 'Bu sipariş iptal edilsin mi?';

  @override
  String get foodCancelledToast => 'Sipariş iptal edildi.';

  @override
  String get foodCallRestaurant => 'Restoranı ara';

  @override
  String get foodRestaurant => 'Restoran';

  @override
  String get foodDishes => 'Yemekler';

  @override
  String get foodWaitingRestaurant => 'Restoranın kabul etmesi bekleniyor.';

  @override
  String get foodRateTitle => 'Siparişinizi değerlendirin';

  @override
  String get rateRestaurant => 'Restoran';

  @override
  String get rateCourier => 'Kurye';

  @override
  String get rateComment =>
      'Eklemek istediğiniz bir şey var mı? (isteğe bağlı)';

  @override
  String get rateSend => 'Değerlendirmeyi gönder';

  @override
  String get rateThanks => 'Değerlendirdiğiniz için teşekkürler.';

  @override
  String get ratePickStars => 'Restoranın yıldızlarını seçin.';

  @override
  String foodRated(int stars) {
    return '5 üzerinden $stars verdiniz.';
  }

  @override
  String rateStar(int stars) {
    return '$stars yıldız';
  }

  @override
  String get loadingFoodOrders => 'Siparişleriniz yükleniyor';

  @override
  String get noFoodOrdersTitle => 'Henüz sipariş yok';

  @override
  String get noFoodOrdersMessage => 'Yemek siparişleriniz burada görünür.';

  @override
  String get foodOrderFood => 'Yemek sipariş et';

  @override
  String get foodOrdersSignInTitle => 'Siparişlerinizi görmek için giriş yapın';

  @override
  String get foodOrdersSignInMessage =>
      'Siparişleriniz ve nerede oldukları burada görünür.';

  @override
  String get deskNew => 'Yeni';

  @override
  String get deskPreparing => 'Hazırlanıyor';

  @override
  String get deskDone => 'Biten';

  @override
  String get deskAccepting => 'Sipariş alıyor';

  @override
  String deskPausedUntil(String time) {
    return '$time saatine kadar duraklatıldı';
  }

  @override
  String get deskClosedHours => 'Çalışma saatleri dışında kapalı';

  @override
  String deskToday(int count, String sales) {
    return 'Bugün: $count sipariş · $sales';
  }

  @override
  String get deskPause => 'Yeni siparişleri duraklat';

  @override
  String get deskPauseFor => 'Yeni siparişleri şu süre duraklat';

  @override
  String get deskOpenAgain => 'Yeniden sipariş al';

  @override
  String get notRestaurantTitle => 'Restoranlarımız için';

  @override
  String get notRestaurantMessage =>
      'Bu ekran, teslimat yaptığımız restoranların çalışanları içindir.';

  @override
  String get loadingRestaurantOrders => 'Siparişler yükleniyor';

  @override
  String get noRestaurantOrdersTitle => 'Burada sipariş yok';

  @override
  String get noRestaurantOrdersMessage =>
      'Yeni siparişler geldikçe burada görünür.';

  @override
  String get deskAccept => 'Kabul et';

  @override
  String get deskAcceptTitle => 'Kaç dakikada hazır olur?';

  @override
  String get deskAccepted => 'Kabul edildi. Müşteriye bildirildi.';

  @override
  String get deskReject => 'Alamıyoruz';

  @override
  String get deskRejectTitle => 'Neden alamıyorsunuz?';

  @override
  String get deskRejectNote => 'Müşteri için not (isteğe bağlı)';

  @override
  String get deskRejected => 'Reddedildi. Müşteriye bildirildi.';

  @override
  String get deskMarkReady => 'Kurye için hazır';

  @override
  String get deskMarkedReady => 'Hazır olarak işaretlendi.';

  @override
  String get deskCustomer => 'Müşteri';

  @override
  String get tabRide => 'Yolculuk';

  @override
  String get tabMyRides => 'Yolculuklarım';

  @override
  String get tabDriver => 'Sürücü';

  @override
  String get rideWhereTo => 'Nereye?';

  @override
  String get ridePickup => 'Alış noktası';

  @override
  String get rideDropoff => 'Bırakış noktası';

  @override
  String get rideMyLocation => 'Konumum';

  @override
  String get rideWhen => 'Ne zaman';

  @override
  String get rideNow => 'Şimdi';

  @override
  String get rideLater => 'Daha sonra';

  @override
  String rideScheduledFor(String time) {
    return 'Alış: $time';
  }

  @override
  String get rideChooseCar => 'Araç seçin';

  @override
  String get rideSignInForFares => 'Ücretleri görmek için giriş yapın.';

  @override
  String get rideFillPlaces =>
      'Alış ve bırakış noktalarını konumunuzla, bir harita bağlantısıyla veya haritada belirleyin.';

  @override
  String rideTrip(String km, int minutes) {
    return '$km km · yaklaşık $minutes dk';
  }

  @override
  String get rideMeteredNote => 'Son ücreti taksimetre belirler';

  @override
  String rideSeats(int seats) {
    return '$seats koltuk';
  }

  @override
  String ridePickupIn(int minutes) {
    return '$minutes dk uzakta';
  }

  @override
  String get rideNoneNearby => 'Şu an yakında araç yok';

  @override
  String rideDiscount(String amount) {
    return 'İndirim kodu: $amount indirim';
  }

  @override
  String ridePreviousFee(String amount) {
    return 'Son iptal ettiğiniz yolculuktan $amount dahil';
  }

  @override
  String get ridePromoCode => 'İndirim kodu (isteğe bağlı)';

  @override
  String get rideNotes => 'Sürücüye not';

  @override
  String get rideCardAfter => 'Yolculuk bitince kartla ödersiniz.';

  @override
  String get rideRequest => 'Yolculuk iste';

  @override
  String get rideBook => 'Yolculuğu ayır';

  @override
  String get rideScheduled => 'Ayrıldı';

  @override
  String get rideSearching => 'Sürücü aranıyor';

  @override
  String get rideAccepted => 'Sürücü yolda';

  @override
  String get rideArrived => 'Sürücü geldi';

  @override
  String get rideInProgress => 'Yolda';

  @override
  String get rideCompleted => 'Tamamlandı';

  @override
  String get rideCancelled => 'İptal edildi';

  @override
  String get rideNoDriver => 'Sürücü bulunamadı';

  @override
  String get rideSearchingHint => 'En yakın sürücülere soruyoruz.';

  @override
  String get rideArrivedHint => 'Sürücünüz alış noktasında bekliyor.';

  @override
  String get rideNoDriverHint =>
      'Hiçbir sürücü almadı. Birkaç dakika sonra yeniden deneyin.';

  @override
  String get rideTryAgain => 'Yeniden dene';

  @override
  String rideHeading(String reference) {
    return 'Yolculuk $reference';
  }

  @override
  String get ridePin => 'Kodunuz';

  @override
  String get ridePinHint => 'Araca bindiğinizde bu kodu sürücüye söyleyin.';

  @override
  String get rideCall => 'Ara';

  @override
  String rideDriverSeen(String time) {
    return 'Sürücünün $time konumu';
  }

  @override
  String get rideShare => 'Yolculuğu paylaş';

  @override
  String rideShareText(String url) {
    return 'Yolculuğumu takip et: $url';
  }

  @override
  String get rideSos => 'Acil durum';

  @override
  String get rideSosTitle => 'Acil arama';

  @override
  String rideSosMessage(String number) {
    return '$number aransın mı? Yalnızca acil durumda kullanın.';
  }

  @override
  String get rideSosCall => 'Şimdi ara';

  @override
  String get rideCancel => 'Yolculuğu iptal et';

  @override
  String get rideCancelConfirm => 'Neden iptal ediyorsunuz?';

  @override
  String rideCancelFeeNote(String fee, int minutes) {
    return 'Sürücü kabul ettikten $minutes dk sonra iptal etmek $fee tutar ve bir sonraki yolculuğunuza eklenir.';
  }

  @override
  String get rideReasonChangedPlans => 'Planlarım değişti';

  @override
  String get rideReasonDriverLate => 'Sürücü çok gecikti';

  @override
  String get rideReasonDriverAsked => 'Sürücü iptal etmemi istedi';

  @override
  String get rideReasonWrongPlace => 'Yanlış alış noktası';

  @override
  String get rideReasonOther => 'Başka bir neden';

  @override
  String get rideCancelledToast => 'Yolculuk iptal edildi.';

  @override
  String rideCancelledFee(String fee) {
    return 'Yolculuk iptal edildi. $fee bir sonraki yolculuğunuza eklenir.';
  }

  @override
  String get rideCancelledByYou => 'Siz iptal ettiniz';

  @override
  String get rideCancelledByCompany => 'Şirket iptal etti';

  @override
  String rideFeeCharged(String fee) {
    return 'Ücret: $fee';
  }

  @override
  String get rideFare => 'Ücret';

  @override
  String get rideFareEstimate => 'Tahmini ücret';

  @override
  String get ridePaid => 'Ödendi. Teşekkürler.';

  @override
  String get rideRateTitle => 'Sürücünüz nasıldı?';

  @override
  String rideRated(int stars) {
    return 'Sürücünüze 5 üzerinden $stars verdiniz.';
  }

  @override
  String get myRidesSignInTitle => 'Yolculuklarınızı görmek için giriş yapın';

  @override
  String get myRidesSignInMessage =>
      'Yolculuklarınız ve fişleri burada görünür.';

  @override
  String get loadingRides => 'Yolculuklar yükleniyor';

  @override
  String get noRidesTitle => 'Henüz yolculuk yok';

  @override
  String get noRidesMessage => 'Nereye gitmek istersiniz?';

  @override
  String get driverTitle => 'Sürücü';

  @override
  String get riderView => 'Yolcu görünümü';

  @override
  String get driverMode => 'Sürücü modu';

  @override
  String get notDriverTitle => 'Sürücülerimiz için';

  @override
  String get notDriverMessage =>
      'Bu ekran şirketin sürücüleri içindir. Numaranızı eklemesini şirketten isteyin.';

  @override
  String get driverOnline => 'Çevrimiçi';

  @override
  String get driverOfflineHint => 'Yolculuk almak için çevrimiçi olun.';

  @override
  String driverToday(int rides, String earned) {
    String _temp0 = intl.Intl.pluralLogic(
      rides,
      locale: localeName,
      other: 'Bugün $rides yolculuk · $earned',
      zero: 'Bugün henüz yolculuk yok',
    );
    return '$_temp0';
  }

  @override
  String get driverWaiting =>
      'Yolculuk bekleniyor. Bu ekranı açık tutun: çevrimiçiyken konumunuz paylaşılır.';

  @override
  String get driverSharing =>
      'Çevrimiçiyken ve bu ekran açıkken konumunuz şirketle ve yolcunuzla paylaşılır.';

  @override
  String get driverOffer => 'Yeni yolculuk';

  @override
  String driverSecondsLeft(int seconds) {
    return '$seconds sn';
  }

  @override
  String driverPickupKm(String km) {
    return 'Alış noktasına $km km';
  }

  @override
  String get driverAccept => 'Kabul et';

  @override
  String get driverDecline => 'Reddet';

  @override
  String get driverOpenRide => 'Mevcut yolculuğumu aç';

  @override
  String get driverCurrent => 'Güncel';

  @override
  String get driverDone => 'Biten';

  @override
  String get driverEarnings => 'Kazanç';

  @override
  String get driverNoRides => 'Burada yolculuk yok';

  @override
  String get driverNoRidesMessage => 'Aldığınız yolculuklar burada görünür.';

  @override
  String get earningsToday => 'Bugün';

  @override
  String get earningsWeek => 'Bu hafta';

  @override
  String get earningsMonth => 'Bu ay';

  @override
  String get earningsRides => 'Yolculuklar';

  @override
  String get earningsFares => 'Ücretler';

  @override
  String get earningsCash => 'Tahsil edilen nakit';

  @override
  String get earningsCompany => 'Şirketin payı';

  @override
  String get earningsEarned => 'Kazancınız';

  @override
  String earningsRidesCount(int count) {
    return '$count yolculuk';
  }

  @override
  String get driverArrived => 'Geldim';

  @override
  String get driverStart => 'Yolculuğu başlat';

  @override
  String get driverEnd => 'Yolculuğu bitir';

  @override
  String driverWaitingSince(String time) {
    return '$time saatinden beri bekleniyor';
  }

  @override
  String driverCollect(String amount) {
    return '$amount nakit tahsil edin.';
  }

  @override
  String get driverCardRide => 'Yolcu uygulamada kartla öder.';

  @override
  String get driverRider => 'Yolcu';

  @override
  String get driverPinTitle => 'Yolcunun kodu';

  @override
  String get driverPinHint => 'Yolcudan uygulamasındaki 4 haneli kodu isteyin.';

  @override
  String get driverCancelTitle => 'Bu yolculuk iptal edilsin mi?';

  @override
  String driverNoShowAfter(int minutes) {
    return 'Yolcu gelmezse vardıktan $minutes dk sonra iptal edebilirsiniz. Aksi halde yolculuk başka bir sürücüye geçer.';
  }

  @override
  String get driverCancelNoShowHint =>
      'Yolcu gelmedi: şirketin iptal ücreti yolcudan alınır.';

  @override
  String get driverCantMakeIt => 'Gidemiyorum';

  @override
  String get driverNoShow => 'Yolcu gelmedi';

  @override
  String get ridePayCash => 'Sürücüye nakit';

  @override
  String get teachersTitle => 'Eğitmenler';

  @override
  String get teachersSearch => 'Eğitmen veya konu ara';

  @override
  String get teachersEmpty => 'Burada henüz eğitmen yok';

  @override
  String get teachersAllSubjects => 'Tümü';

  @override
  String get teacherFeatured => 'Öne çıkan';

  @override
  String teacherCourseCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count kurs',
      zero: 'Henüz kurs yok',
    );
    return '$_temp0';
  }

  @override
  String teacherStudentCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count öğrenci',
    );
    return '$_temp0';
  }

  @override
  String teacherFollowerCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count takipçi',
    );
    return '$_temp0';
  }

  @override
  String get teacherFollow => 'Takip et';

  @override
  String get teacherFollowing => 'Takip ediliyor';

  @override
  String teacherFollowed(String name) {
    return '$name yeni bir kurs yayınladığında haberiniz olacak.';
  }

  @override
  String teacherCoursesTitle(String name) {
    return '$name kursları';
  }

  @override
  String teacherRate(String name) {
    return '$name eğitmenini değerlendir';
  }

  @override
  String get teacherRateHint =>
      'Değerlendirmek için kurslarından birine katılın.';

  @override
  String teacherRated(String name) {
    return '$name için değerlendirmeniz için teşekkürler!';
  }

  @override
  String get teacherYourRating => 'Değerlendirmeniz';

  @override
  String get teachersSeeAll => 'Tüm eğitmenleri gör';

  @override
  String get teachHere => 'Burada eğitmen ol';

  @override
  String get teachIntro =>
      'Akademiye kim olduğunuzu ve ne öğreteceğinizi anlatın. Yanıtı burada görünür.';

  @override
  String get teachName => 'Adınız';

  @override
  String get teachBio => 'Hakkınızda';

  @override
  String get teachBioHint => 'Deneyiminiz ve ne öğreteceğiniz';

  @override
  String get teachSubjects => 'Konular';

  @override
  String get teachSubjectsHint => 'Virgülle ayırın, örneğin Arapça, Dilbilgisi';

  @override
  String get teachSend => 'Başvuruyu gönder';

  @override
  String get teachPending =>
      'Başvurunuz gönderildi. Akademi burada yanıtlayacak.';

  @override
  String get teachApproved =>
      'Artık akademinin eğitmenlerindensiniz. Eğitmen sekmesini açın.';

  @override
  String get teachDeclined => 'Akademi başvurunuzu reddetti.';

  @override
  String teachNote(String note) {
    return 'Akademinin notu: $note';
  }

  @override
  String get teachApplyAgain => 'Tekrar başvur';

  @override
  String get tabTeacher => 'Eğitmen';

  @override
  String teacherShare(String percent) {
    return 'Payınız: %$percent';
  }

  @override
  String get teacherTabCourses => 'Kurslar';

  @override
  String get teacherTabQuestions => 'Sorular';

  @override
  String get teacherTabEarnings => 'Kazançlar';

  @override
  String get teacherNewCourse => 'Yeni kurs';

  @override
  String get teacherNoCourses =>
      'İlk kursunuzu başlatın, derslerini ekleyin ve incelemesi için akademiye gönderin.';

  @override
  String get stageDraft => 'Taslak';

  @override
  String get stageInReview => 'Akademide';

  @override
  String get stageReturned => 'Değişiklik gerekiyor';

  @override
  String get stagePublished => 'Yayında';

  @override
  String get stageHidden => 'Gizli';

  @override
  String get courseFieldTitle => 'Başlık';

  @override
  String get courseFieldDescription => 'Açıklama';

  @override
  String courseFieldPrice(String currency) {
    return 'Fiyat ($currency)';
  }

  @override
  String get courseFieldPriceHint => 'Ücretsiz kurs için 0';

  @override
  String get courseFieldLevel => 'Seviye';

  @override
  String get levelBeginner => 'Başlangıç';

  @override
  String get levelIntermediate => 'Orta';

  @override
  String get levelAdvanced => 'İleri';

  @override
  String get courseFieldCategory => 'Kategori';

  @override
  String get courseNoCategory => 'Yok';

  @override
  String get courseCreate => 'Kursu oluştur';

  @override
  String get courseSave => 'Değişiklikleri kaydet';

  @override
  String get courseEditDetails => 'Ayrıntıları düzenle';

  @override
  String get courseAddSection => 'Bölüm ekle';

  @override
  String get courseSectionTitle => 'Bölüm başlığı';

  @override
  String get courseAddLesson => 'Ders ekle';

  @override
  String get lessonFieldTitle => 'Ders başlığı';

  @override
  String get lessonFieldText => 'Metin (isteğe bağlı)';

  @override
  String get lessonFieldVideo => 'Video adresi (YouTube, Vimeo veya bağlantı)';

  @override
  String get lessonPickFile => 'Video veya PDF yükle';

  @override
  String lessonUploading(int percent) {
    return 'Yükleniyor… %$percent';
  }

  @override
  String get lessonFieldMinutes => 'Dakika olarak süre (isteğe bağlı)';

  @override
  String get lessonFieldPreview => 'Ücretsiz önizleme: katılmadan açılır';

  @override
  String get lessonNeedsContent => 'Bir video, PDF veya metin ekleyin.';

  @override
  String get lessonFileTooBig => 'Bu dosya çok büyük.';

  @override
  String get lessonFileType => 'MP4, MOV veya WebM bir video ya da PDF seçin.';

  @override
  String get lessonKindVideo => 'Video';

  @override
  String get lessonKindPdf => 'PDF';

  @override
  String get lessonKindText => 'Metin';

  @override
  String get lessonRemove => 'Dersi kaldır';

  @override
  String get courseSendForReview => 'İncelemeye gönder';

  @override
  String get courseSentForReview =>
      'Gönderildi. Akademi yayınlayacak veya neyin değişmesi gerektiğini söyleyecek.';

  @override
  String get courseInReviewNote => 'Akademi bu kursu inceliyor.';

  @override
  String get coursePublishedNote =>
      'Öğrenciler bu kursu görüyor. Yeni dersler hemen yayına girer.';

  @override
  String get teacherNoQuestions => 'Öğrencilerinizden henüz soru yok.';

  @override
  String get questionWaiting => 'Yanıtınızı bekliyor';

  @override
  String get questionAnswered => 'Yanıtlandı';

  @override
  String get periodLastMonth => 'Geçen ay';

  @override
  String get periodYear => 'Bu yıl';

  @override
  String teacherSold(int count, String amount) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count satış · $amount',
      zero: 'Satış yok',
    );
    return '$_temp0';
  }

  @override
  String teacherRefunds(String amount) {
    return 'İadeler: $amount';
  }

  @override
  String get teacherEarned => 'Payınız';

  @override
  String get teacherPaidBy =>
      'Akademinin ödeme sayfasındaki satışlar, iadeler düşülmüş olarak. Ödemenizi akademi yapar.';

  @override
  String get teacherEditProfile => 'Profilinizi düzenleyin';

  @override
  String get teacherProfileSaved => 'Kaydedildi.';

  @override
  String get tabSchool => 'Okul';

  @override
  String get tabClassroom => 'Sınıf';

  @override
  String get schoolSignInTitle => 'Okulunu görmek için giriş yap';

  @override
  String get schoolSignInMessage =>
      'Okula verdiğin cep telefonunu kullan. Veliler çocuklarının her birini görür.';

  @override
  String get schoolNotMemberTitle => 'Bu numara okulun listesinde yok';

  @override
  String get schoolNotMemberMessage =>
      'Okuldan giriş yaptığın numarayı eklemesini iste, sonra bu sekmeyi yeniden aç.';

  @override
  String get schoolNoStudents => 'Henüz öğrenci yok';

  @override
  String get schoolNoStudentsMessage =>
      'Okuldan çocuklarını numarana bağlamasını iste.';

  @override
  String get schoolForWorkersTitle => 'Bu sekme öğrenciler ve veliler için';

  @override
  String get schoolForStaffMessage =>
      'İş için gerekenler Personel sekmesinde: giriş ve çıkış, izinleriniz, personel duyuruları, takvim ve kütüphane.';

  @override
  String get schoolForTeachersMessage =>
      'İş için gerekenler Sınıf sekmesinde: sınıflarınız, giriş ve çıkış, takvim ve sınavlar.';

  @override
  String get schoolOpenStaff => 'Personel\'i aç';

  @override
  String get schoolOpenClassroom => 'Sınıf\'ı aç';

  @override
  String get schoolToday => 'Bugün';

  @override
  String schoolTodayDay(String day) {
    return 'Bugün, $day';
  }

  @override
  String get schoolNoLessonsToday => 'Bugün ders yok.';

  @override
  String get schoolEverything => 'Okulun';

  @override
  String get schoolHomework => 'Ödevler';

  @override
  String get schoolGrades => 'Notlar';

  @override
  String get schoolAttendance => 'Devam durumu';

  @override
  String get schoolTimetable => 'Ders programı';

  @override
  String get schoolFees => 'Ücretler';

  @override
  String get schoolNews => 'Okul duyuruları';

  @override
  String get schoolNoNews => 'Henüz duyuru yok.';

  @override
  String schoolRoom(String room) {
    return 'Derslik $room';
  }

  @override
  String get schoolNoTimetable => 'Henüz ders programı yok';

  @override
  String get schoolNoTimetableMessage =>
      'Okul haftanın derslerini ekler; burada görünür.';

  @override
  String feesDue(String amount) {
    return 'Ödenecek: $amount';
  }

  @override
  String get homeworkDue => 'Yapılacak';

  @override
  String get homeworkDone => 'Biten';

  @override
  String get homeworkNoneDue => 'Yapılacak bir şey yok. Aferin!';

  @override
  String get homeworkNoneDone => 'Burada henüz ödev yok.';

  @override
  String homeworkDueOn(String date) {
    return 'Teslim $date';
  }

  @override
  String get homeworkHandedIn => 'Teslim edildi';

  @override
  String get homeworkLate => 'Geç teslim edildi';

  @override
  String get homeworkYourWork => 'Teslim edilen';

  @override
  String get homeworkMark => 'Not';

  @override
  String get homeworkAnswer => 'Cevabın';

  @override
  String get homeworkAddPhoto => 'Fotoğraf çek';

  @override
  String get homeworkAddFile => 'PDF veya resim ekle';

  @override
  String get homeworkRemoveFile => 'Dosyayı kaldır';

  @override
  String get homeworkFileType =>
      'Bir fotoğraf (JPEG, PNG veya WebP) ya da PDF gönder.';

  @override
  String get homeworkFileTooBig =>
      'Bu dosya çok büyük: fotoğraflar en fazla 20 MB, PDF\'ler en fazla 200 MB.';

  @override
  String get homeworkNeedsSomething =>
      'Cevabını yaz ya da fotoğraf veya PDF ekle.';

  @override
  String get homeworkSend => 'Teslim et';

  @override
  String get homeworkSendAgain => 'Yeniden teslim et';

  @override
  String get homeworkSent => 'Teslim edildi. Öğretmenin şimdi görüyor.';

  @override
  String get gradesNone => 'Henüz not yok';

  @override
  String get gradesNoneMessage =>
      'Puanlar öğretmenler girdikçe burada görünür.';

  @override
  String get gradesComing => 'Yaklaşanlar';

  @override
  String get assessmentExam => 'Sınav';

  @override
  String get assessmentQuiz => 'Kısa sınav';

  @override
  String get assessmentAssignment => 'Ödev';

  @override
  String attendanceSince(String date) {
    return '$date tarihinden beri';
  }

  @override
  String get attendanceNone => 'Devamsızlık veya geç kalma yok. Böyle devam!';

  @override
  String get attendancePresent => 'Var';

  @override
  String get attendanceAbsent => 'Yok';

  @override
  String get attendanceLate => 'Geç';

  @override
  String get attendanceExcused => 'İzinli';

  @override
  String get feesNone => 'Ücret yok';

  @override
  String get feesNoneMessage =>
      'Okulun eklediği ücretler, her ödemenin makbuzuyla burada görünür.';

  @override
  String get feesStillDue => 'Kalan';

  @override
  String get feesPayAtSchool => 'Okulda öde; ödeme makbuzuyla burada görünür.';

  @override
  String get feeDue => 'Ödenecek';

  @override
  String feeDueOn(String date) {
    return 'Son ödeme $date';
  }

  @override
  String get feePaid => 'Ödendi';

  @override
  String feePaidOn(String date) {
    return '$date tarihinde ödendi';
  }

  @override
  String feePay(String amount) {
    return '$amount öde';
  }

  @override
  String get feePaidThanks => 'Ödendi. Makbuz burada.';

  @override
  String get feeReceipt => 'Makbuz';

  @override
  String get classroomNotTeacher => 'Okulun öğretmenleri için';

  @override
  String get classroomNotTeacherMessage =>
      'Okul öğretmenlerinin numaralarını ekler; onlarla giriş yaparlar ve sınıfları burada görünür.';

  @override
  String get classroomClasses => 'Sınıfların';

  @override
  String get classroomNoClasses =>
      'Henüz sınıf yok: okul seni ders programına ekler.';

  @override
  String get classroomYourClass => 'Sınıfın';

  @override
  String classroomStudents(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count öğrenci',
    );
    return '$_temp0';
  }

  @override
  String get classroomTakeAttendance => 'Yoklama';

  @override
  String get classroomWrite => 'Sınıfa yaz';

  @override
  String classroomWriteTo(String name) {
    return '$name sınıfına yaz';
  }

  @override
  String get classroomAssessments => 'Sınavlar ve puanlar';

  @override
  String get classroomGiveHomework => 'Ödev ver';

  @override
  String get classroomNoHomework => 'Henüz ödev verilmedi.';

  @override
  String get classroomNewAssessment => 'Yeni sınav veya kısa sınav';

  @override
  String get classroomNoAssessments => 'Henüz sınav veya kısa sınav yok.';

  @override
  String classroomHandedIn(int done, int total, int marked) {
    return '$total öğrenciden $done teslim etti · $marked notlandırıldı';
  }

  @override
  String classroomScored(int count, String max) {
    return '$count puanlandı · $max üzerinden';
  }

  @override
  String classroomOutOf(String max) {
    return '$max üzerinden';
  }

  @override
  String get classroomSubject => 'Ders';

  @override
  String get classroomTitle => 'Başlık';

  @override
  String get classroomInstructions => 'Açıklama (isteğe bağlı)';

  @override
  String get classroomDue => 'Teslim tarihi';

  @override
  String get classroomDate => 'Tarih';

  @override
  String get classroomChooseDay => 'Seç';

  @override
  String get classroomFullMark => 'Tam puan';

  @override
  String get classroomGive => 'Ver';

  @override
  String get classroomAdd => 'Ekle';

  @override
  String get classroomHomeworkMissing =>
      'Dersi seç, başlık yaz ve teslim gününü seç.';

  @override
  String get classroomHomeworkGiven =>
      'Verildi. Sınıf ve ailelerine bildirildi.';

  @override
  String get classroomAssessmentMissing =>
      'Dersi seç; başlığı, tam puanı ve günü yaz.';

  @override
  String get classroomMessage => 'Mesaj';

  @override
  String get classroomMessageMissing => 'Bir başlık ve mesajı yaz.';

  @override
  String get classroomMessageSent => 'Sınıfa ve ailelerine gönderildi.';

  @override
  String classroomAttendanceOf(String name) {
    return 'Yoklama: $name';
  }

  @override
  String get classroomNotTaken =>
      'Henüz alınmadı: sen değiştirene kadar herkes var.';

  @override
  String get classroomNoStudents => 'Bu sınıfta henüz öğrenci yok.';

  @override
  String get classroomSaveAttendance => 'Yoklamayı kaydet';

  @override
  String get classroomAttendanceSaved =>
      'Kaydedildi. Devamsız veya geç kalanların ailelerine bildirildi.';

  @override
  String get classroomNotHandedIn => 'Teslim edilmedi';

  @override
  String get classroomMarkHint => '9/10, A veya Pekiyi gibi';

  @override
  String get classroomFeedback => 'Geri bildirim (isteğe bağlı)';

  @override
  String get classroomMarkMissing => 'Notu yaz.';

  @override
  String get classroomSaveScores => 'Puanları kaydet';

  @override
  String get classroomScoresSaved =>
      'Kaydedildi. Yeni puanlar öğrencilere ve ailelere bildirildi.';

  @override
  String classroomScoreRange(String max) {
    return 'Puan 0 ile $max arasındadır.';
  }

  @override
  String taxiNearby(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Yakınında $count taksi',
      one: 'Yakınında 1 taksi',
      zero: 'Yakınında boş taksi yok',
    );
    return '$_temp0';
  }

  @override
  String taxiNearest(int minutes) {
    return 'en yakını $minutes dk uzakta';
  }

  @override
  String get taxiWhereFrom => 'Nereden?';

  @override
  String taxiFrom(String place) {
    return 'Nereden: $place';
  }

  @override
  String taxiTo(String place) {
    return 'Nereye: $place';
  }

  @override
  String taxiRequestType(String type) {
    return '$type çağır';
  }

  @override
  String taxiArrivingIn(int minutes) {
    return '$minutes dk içinde geliyor';
  }

  @override
  String get taxiLive => 'Canlı';

  @override
  String get taxiAvailable => 'Çağrılara açık';

  @override
  String get taxiSearchHint => 'Bir yer ara';

  @override
  String get taxiSearchNone => 'Yer bulunamadı. Başka kelimeler dene.';

  @override
  String get taxiChooseOnMap => 'Haritada seç';

  @override
  String get taxiOnMap => 'Haritada işaretlenen yer';

  @override
  String get taxiPlaceFailed => 'Bu yer kullanılamıyor. Başka bir yer seç.';

  @override
  String get assignmentTitle => 'Ödev';

  @override
  String assignmentOutOf(int points) {
    return '$points puan üzerinden';
  }

  @override
  String assignmentPassScore(int points) {
    return 'Geçme puanı: $points';
  }

  @override
  String get assignmentWaiting =>
      'Teslim edildi. Öğretmeninin notu bekleniyor.';

  @override
  String get assignmentReturned =>
      'Öğretmenin geri gönderdi. Düzenleyip yeniden teslim et.';

  @override
  String assignmentGraded(int score, int max) {
    return 'Not: $max üzerinden $score';
  }

  @override
  String get assignmentBelowPass => 'Geçme puanının altında.';

  @override
  String get assignmentFeedback => 'Öğretmeninin notu';

  @override
  String get liveClass => 'Canlı ders';

  @override
  String get liveClasses => 'Canlı dersler';

  @override
  String get liveUpcoming => 'Yaklaşan';

  @override
  String get livePast => 'Geçmiş';

  @override
  String get liveNow => 'Şu an';

  @override
  String get liveEnded => 'Bu canlı ders sona erdi.';

  @override
  String get liveJoin => 'Canlı derse katıl';

  @override
  String get liveJoinSoon => 'Başlamadan 15 dakika önce katılabilirsin.';

  @override
  String get liveStartsSoon => 'Birazdan başlıyor. Şimdi katılabilirsin.';

  @override
  String get liveRecording => 'Kaydı izle';

  @override
  String get liveNone => 'Yaklaşan canlı ders yok.';

  @override
  String get liveNonePast => 'Henüz geçmiş canlı ders yok.';

  @override
  String get lockedPreviousNotDone => 'Önce kursta bundan önce geleni bitir.';

  @override
  String get lockedAccessEnded => 'Bu kursa erişimin sona erdi.';

  @override
  String get afterPrevious => 'Öncekinden sonra';

  @override
  String get shortAnswerHint => 'Cevabını yaz';

  @override
  String get quizReviewTitle => 'Cevapların';

  @override
  String quizReviewYours(String answer) {
    return 'Cevabın: $answer';
  }

  @override
  String quizReviewRight(String answer) {
    return 'Doğru cevap: $answer';
  }

  @override
  String get quizReviewNone => 'Cevap yok';

  @override
  String get quizReviewCorrect => 'Doğru';

  @override
  String get quizReviewWrong => 'Yanlış';

  @override
  String get mapNotShown => 'Harita kullanılamıyor';

  @override
  String get placesHome => 'Ev';

  @override
  String get placesWork => 'İş';

  @override
  String get placesAddHome => 'Ev ekle';

  @override
  String get placesAddWork => 'İş ekle';

  @override
  String get placesSetHome => 'Evini ayarla';

  @override
  String get placesSetWork => 'İş yerini ayarla';

  @override
  String get placesRecent => 'Son gidilenler';

  @override
  String get placesNoSearch =>
      'Kayıtlı bir yer, konumun veya bir harita bağlantısı seç.';

  @override
  String get placeFromLink => 'Harita bağlantısından';

  @override
  String get rideAdjustPickup => 'Alış noktasını haritada ayarla';

  @override
  String get rideConfirmPickup => 'Alış noktasını onayla';

  @override
  String get rideMovePin => 'Haritayı alış noktana kaydır';

  @override
  String rideCarsNearby(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Yakınında $count araç',
      one: 'Yakınında 1 araç',
      zero: 'Yakınında boş araç yok',
    );
    return '$_temp0';
  }

  @override
  String taxiDropoffIn(int minutes) {
    return '$minutes dk içinde varış noktasında';
  }

  @override
  String get rideReceipt => 'Makbuz';

  @override
  String get navigateWith => 'Şununla yol tarifi al';

  @override
  String get navigateButton => 'Yol tarifi';

  @override
  String get navigateToPickup => 'Alış noktasına yol tarifi';

  @override
  String get navigateToDropoff => 'Varış noktasına yol tarifi';

  @override
  String trackingOnTheWayFrom(String place) {
    return '$place konumundan sana geliyor';
  }

  @override
  String trackingArrivesIn(int minutes) {
    return 'Yaklaşık $minutes dk içinde gelir';
  }

  @override
  String get certificatePdf => 'PDF\'i indir';

  @override
  String get certificateShare => 'Sertifikayı paylaş';

  @override
  String certificateShareText(String course, String url) {
    return '$course sertifikam: $url';
  }

  @override
  String cohortStarts(String cohort, String date) {
    return '$cohort · $date başlıyor';
  }

  @override
  String get teacherTabGrading => 'Ödevler';

  @override
  String get gradingToGrade => 'Notlandırılacak';

  @override
  String get gradingGraded => 'Notlandırıldı';

  @override
  String get gradingNone => 'Notlandırılacak bir şey yok. Harika!';

  @override
  String get gradingNoneGraded => 'Henüz notlandırılan bir şey yok.';

  @override
  String get gradingSentBackLabel => 'Geri gönderildi';

  @override
  String gradingScore(int max) {
    return 'Puan ($max üzerinden)';
  }

  @override
  String get gradingNote => 'Öğrenciye not';

  @override
  String get gradingSave => 'Notu kaydet';

  @override
  String get gradingSendBack => 'Yeniden denemesi için geri gönder';

  @override
  String get gradingSaved => 'Notlandırıldı. Öğrencin uygulamada görüyor.';

  @override
  String get gradingSentBack => 'Öğrencine geri gönderildi.';

  @override
  String get gradingNeedsNote =>
      'Geri göndermeden önce neyin değişmesi gerektiğini yaz.';

  @override
  String gradingScoreRange(int max) {
    return '0 ile $max arasında bir puan gir.';
  }

  @override
  String get reportCard => 'Karne';

  @override
  String reportPeriod(String from, String to) {
    return '$from – $to';
  }

  @override
  String get reportOverall => 'Genel';

  @override
  String reportAttendance(int present, int absent, int late, int excused) {
    return 'Devam: $present geldi, $absent gelmedi, $late geç, $excused izinli.';
  }

  @override
  String get reportCardNone => 'Bu dönemde henüz not yok.';

  @override
  String get classGradebook => 'Not defteri';

  @override
  String get gradebookNone => 'Bu sınıfta henüz öğrenci yok.';

  @override
  String get gradebookStudent => 'Öğrenci';

  @override
  String get gradebookAbsent => 'Gelmedi';

  @override
  String get liveCalendar => 'Takvim';

  @override
  String get liveNoneThisDay => 'Bu gün canlı ders yok.';

  @override
  String liveClassesCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count canlı ders',
    );
    return '$_temp0';
  }

  @override
  String get calendarPrevious => 'Önceki ay';

  @override
  String get calendarNext => 'Sonraki ay';

  @override
  String couponSaves(String discount, String total) {
    return '$discount indirim: $total ödersin.';
  }

  @override
  String get couponContinue => 'Kuponla devam et';

  @override
  String get couponWithout => 'Kuponsuz devam et';

  @override
  String get schoolCalendar => 'Takvim';

  @override
  String get schoolExams => 'Sınavlar';

  @override
  String get schoolBehaviour => 'Davranış';

  @override
  String get calendarMonth => 'Ay';

  @override
  String get calendarList => 'Liste';

  @override
  String get calendarNothingThisDay => 'Bu günde bir şey yok';

  @override
  String get calendarNothingAhead =>
      'Önümüzdeki haftalarda takvimde bir şey yok';

  @override
  String get calendarAllDay => 'Tüm gün';

  @override
  String get calendarDayOff => 'Okul yok';

  @override
  String get calendarExamDays => 'Sınav günleri';

  @override
  String get calendarExam => 'Sınav';

  @override
  String get calendarStaffOnly => 'Çalışanlar';

  @override
  String calendarDays(String from, String to) {
    return '$from - $to';
  }

  @override
  String calendarItems(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count öğe',
    );
    return '$_temp0';
  }

  @override
  String get examsComing => 'Yaklaşan';

  @override
  String get examsDone => 'Yapılan';

  @override
  String get examsNone => 'Programda henüz sınav yok';

  @override
  String get examsNoneMessage => 'Okul sınav programını burada yayınlar.';

  @override
  String examTime(String starts, String ends, int minutes) {
    return '$starts–$ends · $minutes dk';
  }

  @override
  String get behaviourPoints => 'Puan';

  @override
  String get behaviourMerits => 'Takdirler';

  @override
  String get behaviourNotes => 'Notlar';

  @override
  String get behaviourNone => 'Henüz takdir veya not yok';

  @override
  String get behaviourFromSchool => 'Okuldan';

  @override
  String behaviourPointsValue(String points) {
    return '$points puan';
  }

  @override
  String get behaviourWrite => 'Takdir veya not yaz';

  @override
  String behaviourFor(String name) {
    return '$name için';
  }

  @override
  String get behaviourCategory => 'Kategori';

  @override
  String get behaviourNoteHint => 'Aile için bir not (isteğe bağlı)';

  @override
  String get behaviourSaved => 'Kaydedildi. Aile uygulamada görür.';

  @override
  String get behaviourChooseCategory => 'Bir kategori seçin';

  @override
  String get behaviourTakeBack => 'Geri al';

  @override
  String get behaviourTakenBack => 'Geri alındı';

  @override
  String get behaviourLatest => 'En yeniler';

  @override
  String get behaviourNoCategories =>
      'Okul henüz davranış kategorisi belirlemedi';

  @override
  String classroomDayOff(String title) {
    return 'Okul yok: $title. Bu gün kimseye devamsızlık bildirilmez.';
  }

  @override
  String get schoolBus => 'Okul servisi';

  @override
  String get busMorningTrip => 'Sabah seferi';

  @override
  String get busAfternoonTrip => 'Öğleden sonra seferi';

  @override
  String busRouteLine(String route, String plate) {
    return '$route · $plate';
  }

  @override
  String busYourStop(String stop, String time) {
    return 'Durak: $stop, saat $time';
  }

  @override
  String get busNotStarted => 'Servis henüz yola çıkmadı.';

  @override
  String get busOnTheWay => 'Yolda';

  @override
  String busEtaMinutes(int minutes, String stop) {
    return '$stop durağına yaklaşık $minutes dk';
  }

  @override
  String get busWaitingPosition => 'Servisin konumu bekleniyor…';

  @override
  String get busEnded => 'Bu sefer bitti.';

  @override
  String busOnSince(String time) {
    return '$time itibarıyla serviste';
  }

  @override
  String busGotOffAt(String time) {
    return '$time saatinde indi';
  }

  @override
  String get busAbsentToday => 'Bu seferde gelmedi olarak işaretlendi';

  @override
  String busNoTrips(String name) {
    return '$name için servis yok';
  }

  @override
  String busNoTripsMessage(String name) {
    return 'Okul $name adlı öğrenciyi bir servis güzergâhına eklemedi.';
  }

  @override
  String get busStops => 'Duraklar';

  @override
  String get busDutyTitle => 'Servis görevi';

  @override
  String get busDutySubtitle => 'Güzergâhlarınız ve bugünkü seferler';

  @override
  String get busDriver => 'Şoför';

  @override
  String get busSupervisor => 'Rehber personel';

  @override
  String busStudents(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count öğrenci',
    );
    return '$_temp0';
  }

  @override
  String get busStart => 'Başlat';

  @override
  String get busOpenTrip => 'Aç';

  @override
  String get busDone => 'Bitti';

  @override
  String get busWaitingDriver => 'Bu seferi şoför başlatır.';

  @override
  String get busNoRoutes => 'Servis güzergâhı yok';

  @override
  String get busNoRoutesMessage =>
      'Okulun hiçbir servisini kullanmıyor ya da eşlik etmiyorsunuz.';

  @override
  String get busSharing =>
      'Bu ekran açıkken telefonunuz servisin konumunu paylaşır.';

  @override
  String get busLocationOff =>
      'Ailelerin servisi görebilmesi için konumu açın.';

  @override
  String get busMarkOn => 'Bindi';

  @override
  String get busMarkOff => 'İndi';

  @override
  String get busMarkAbsent => 'Gelmedi';

  @override
  String busCounts(int boarded, int off, int absent, int riders) {
    return '$boarded bindi · $off indi · $absent gelmedi · toplam $riders';
  }

  @override
  String get busEndTrip => 'Seferi bitir';

  @override
  String get busEndTitle => 'Sefer bitirilsin mi?';

  @override
  String get busEndMessage => 'Aileler servisi haritada artık görmez.';

  @override
  String busTripTitle(String route, String trip) {
    return '$route · $trip';
  }

  @override
  String get libraryTitle => 'Kütüphane';

  @override
  String get librarySearchHint => 'Başlık, yazar ya da ISBN';

  @override
  String get libraryAll => 'Tümü';

  @override
  String libraryAvailable(int count) {
    return 'Rafta $count';
  }

  @override
  String get libraryAllOut => 'Tüm kopyalar ödünçte';

  @override
  String get libraryEbook => 'E-kitap';

  @override
  String get libraryNoBooks => 'Kitap bulunamadı';

  @override
  String get libraryNoBooksMessage =>
      'Başka bir başlık, yazar ya da kategori deneyin.';

  @override
  String get libraryBorrowed => 'Ödünç alınan kitaplar';

  @override
  String libraryShelf(String shelf) {
    return 'Raf $shelf';
  }

  @override
  String libraryCopies(int available, int copies) {
    return '$copies kopyadan $available rafta';
  }

  @override
  String get libraryRead => 'E-kitabı oku';

  @override
  String get libraryReserve => 'Ayırt';

  @override
  String get libraryReserveFor => 'Kimin için ayırtılsın';

  @override
  String libraryReservedReady(String date) {
    return '$date tarihine kadar kütüphanede sizin için ayrıldı.';
  }

  @override
  String get libraryReservedWaiting =>
      'Ayırtıldı. Sizin için bir kopya ayrıldığında haber verilecek.';

  @override
  String libraryHoldReady(String name, String date) {
    return '$date tarihine kadar $name için ayrıldı';
  }

  @override
  String libraryHoldWaiting(String name) {
    return '$name bir kopya bekliyor';
  }

  @override
  String get libraryCancelHold => 'Ayırtmayı iptal et';

  @override
  String get libraryOutNow => 'Şu an ödünçte';

  @override
  String libraryDue(String date) {
    return 'Son gün $date';
  }

  @override
  String libraryOverdue(String date) {
    return '$date tarihinden beri gecikmiş';
  }

  @override
  String get libraryReservedSection => 'Ayırtılanlar';

  @override
  String get libraryReturned => 'Daha önce iade edilenler';

  @override
  String libraryReturnedOn(String date) {
    return 'İade $date';
  }

  @override
  String get libraryNoLoans => 'Ödünç kitap yok';

  @override
  String get libraryNoLoansMessage =>
      'Kütüphane masasında ödünç verilen kitaplar iade günleriyle burada görünür.';

  @override
  String libraryLoanDays(int days) {
    return 'Kitaplar $days günlüğüne ödünç verilir.';
  }

  @override
  String get libraryAbout => 'Kitap hakkında';

  @override
  String get schoolMessages => 'Mesajlar';

  @override
  String get schoolMessagesWithTeachers => 'Öğretmenlerinizle';

  @override
  String get schoolMessagesWithFamilies => 'Sınıflarınızın aileleriyle';

  @override
  String get schoolMessagesOff =>
      'Okulunuz öğretmenler ve aileler arasında mesajlaşmayı açmadı.';

  @override
  String get schoolMessagesOffice => 'Okul yönetimi';

  @override
  String get schoolMessagesOfficeHint => 'Okula istediğiniz zaman yazın.';

  @override
  String get schoolMessagesTeachers => 'Öğretmenler';

  @override
  String get schoolMessagesFamilies => 'Veliler ve öğrenciler';

  @override
  String schoolMessagesParentOf(String names) {
    return '$names velisi';
  }

  @override
  String get schoolMessagesClassTeacher => 'Sınıf öğretmeni';

  @override
  String get schoolMessagesTeacherFirst =>
      'İlk öğretmen yazar; sonra yanıt verebilirsiniz.';

  @override
  String schoolMessagesHours(String days, String from, String to) {
    return 'Mesajlar $days günleri $from ile $to arasında gönderilebilir.';
  }

  @override
  String schoolMessagesOpensAt(String when) {
    return '$when tarihinde yeniden yazabilirsiniz.';
  }

  @override
  String get schoolMessagesClosed => 'Okul bu konuşmayı kapattı.';

  @override
  String get schoolMessagesNotAllowed =>
      'Okul şu anda burada mesajlaşmaya izin vermiyor.';

  @override
  String get schoolMessagesTextOnly =>
      'Okul yalnızca metin mesajlarına izin veriyor.';

  @override
  String get schoolMessagesAdminReads =>
      'Okul yönetimi bu konuşmayı okuyabilir.';

  @override
  String get schoolMessagesPrivate =>
      'Bu konuşma gizlidir: okul onu yalnızca içindeki bir mesaj bildirilirse okur.';

  @override
  String get schoolMessagesNone => 'Henüz yazılacak kimse yok.';

  @override
  String get schoolMessagesWriteClass => 'Bir sınıfın tamamına yazın';

  @override
  String classMessageTitle(String name) {
    return '$name sınıfına yazın';
  }

  @override
  String get classMessageTo => 'Kime';

  @override
  String get classMessageParents => 'Veliler';

  @override
  String get classMessageStudents => 'Öğrenciler';

  @override
  String get classMessageFamilies => 'Veliler ve öğrenciler';

  @override
  String get classMessageHint =>
      'Herkes ayrı ayrı alır ve yanıtları yalnızca size döner.';

  @override
  String classMessageSent(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count kişiye gönderildi.',
      one: '1 kişiye gönderildi.',
    );
    return '$_temp0';
  }

  @override
  String classMessageNotInApp(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count kişi uygulamaya henüz giriş yapmadı.',
      one: '1 kişi uygulamaya henüz giriş yapmadı.',
    );
    return '$_temp0';
  }

  @override
  String get classMessageMissing => 'Önce mesajı yazın.';

  @override
  String get checkinTitle => 'Giriş ve çıkış';

  @override
  String get checkinButton => 'Giriş yap';

  @override
  String get checkoutButton => 'Çıkış yap';

  @override
  String get checkinCardTitle => 'Bugün okulda';

  @override
  String get checkinStateNotYet => 'Henüz giriş yapılmadı';

  @override
  String get checkinStateIn => 'Giriş yapıldı';

  @override
  String get checkinStateLeft => 'Çıkış yapıldı';

  @override
  String get checkinStateAbsent => 'Gelmedi';

  @override
  String get checkinStateExcused => 'İzinli';

  @override
  String get checkinStateLeave => 'İzinde';

  @override
  String get checkinStateOff => 'Okul günü değil';

  @override
  String checkinInAt(String time) {
    return 'Giriş $time';
  }

  @override
  String checkinOutAt(String time) {
    return 'Çıkış $time';
  }

  @override
  String get checkinLate => 'Geç';

  @override
  String get checkinLeftEarly => 'Erken çıktı';

  @override
  String checkinTimes(String starts, String ends, String late) {
    return '$starts–$ends · $late sonrası geç';
  }

  @override
  String get checkinCodeLabel => 'Kapı kodu';

  @override
  String get checkinCodeHint => 'Okulun kapıdaki ekranında görünen altı hane';

  @override
  String get checkinWithLocation => 'Konumumu kullan';

  @override
  String get checkinBothNote => 'Okulunuz kapı kodunu ve konumunuzu istiyor.';

  @override
  String get checkinLocating => 'Konumunuz bulunuyor…';

  @override
  String get checkinLocationOff =>
      'Giriş yapmak için telefonunuzun konumunu açın.';

  @override
  String get checkinLocationDenied =>
      'Giriş yapmak için uygulamanın konumunuzu kullanmasına izin verin.';

  @override
  String get checkinLocationFailed => 'Konumunuz bulunamadı. Tekrar deneyin.';

  @override
  String checkinDoneOnTime(String time) {
    return '$time itibarıyla zamanında giriş yapıldı.';
  }

  @override
  String checkinDoneLate(String time) {
    return '$time itibarıyla giriş yapıldı: geç.';
  }

  @override
  String checkinDoneOut(String time) {
    return '$time itibarıyla çıkış yapıldı.';
  }

  @override
  String checkinDoneEarly(String time) {
    return '$time itibarıyla, gün bitmeden çıkış yapıldı.';
  }

  @override
  String get checkinMonth => 'Bu ay';

  @override
  String get checkinCountPresent => 'Geldi';

  @override
  String get checkinCountAbsent => 'Gelmedi';

  @override
  String get checkinNoDays => 'Bu ay henüz okul günü yok.';

  @override
  String checkinCorrected(String reason) {
    return 'Okul düzeltti: $reason';
  }

  @override
  String get checkinOff => 'Okulunuz uygulamadan giriş kabul etmiyor.';

  @override
  String get checkinNotSchoolDay => 'Bugün okul günlerinizden biri değil.';

  @override
  String get checkinAtGate => 'Kapıda';

  @override
  String get tabStaff => 'Personel';

  @override
  String get staffNotStaff => 'Okulun personeli için';

  @override
  String get staffNotStaffMessage =>
      'Okul personelinin numaralarını ekler; onlarla giriş yaparlar ve işleri burada görünür.';

  @override
  String get staffWork => 'İşiniz';

  @override
  String staffDays(String days) {
    return 'Günler: $days';
  }

  @override
  String staffHours(String starts, String ends) {
    return 'Saatler: $starts–$ends';
  }

  @override
  String get staffDuties => 'Görevler';

  @override
  String get staffLeave => 'İzin talepleri';

  @override
  String get staffNews => 'Personel duyuruları';

  @override
  String get staffNoNews => 'Henüz personel duyurusu yok.';

  @override
  String get leaveAsk => 'İzin iste';

  @override
  String get leaveKind => 'İzin türü';

  @override
  String get leaveSick => 'Hastalık';

  @override
  String get leaveAnnual => 'Yıllık';

  @override
  String get leaveOther => 'Diğer';

  @override
  String get leaveFirstDay => 'İlk gün';

  @override
  String get leaveLastDay => 'Son gün';

  @override
  String get leaveNote => 'Not (isteğe bağlı)';

  @override
  String get leaveAddPhoto => 'Belge fotoğrafı';

  @override
  String get leaveAddFile => 'PDF';

  @override
  String get leaveSend => 'Talebi gönder';

  @override
  String get leaveSent => 'Gönderildi. Okul uygulamadan yanıt verir.';

  @override
  String get leaveNone => 'Henüz izin talebi yok.';

  @override
  String leaveDays(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count gün',
      one: '1 gün',
    );
    return '$_temp0';
  }

  @override
  String get leavePending => 'Bekliyor';

  @override
  String get leaveApproved => 'Onaylandı';

  @override
  String get leaveRefused => 'Onaylanmadı';

  @override
  String get leaveCancelled => 'Geri çekildi';

  @override
  String get leaveWithdraw => 'Geri çek';

  @override
  String leaveSchoolNote(String note) {
    return 'Okul: $note';
  }

  @override
  String leaveDates(String from, String to) {
    return '$from – $to';
  }

  @override
  String get leaveDatesOrder => 'Son gün, ilk günle aynı ya da sonra olmalı.';

  @override
  String get classroomSyllabus => 'Müfredat';

  @override
  String get syllabusNone => 'Bu şube için henüz müfredat yok';

  @override
  String get syllabusNoneMessage =>
      'Okul her dersin müfredatını yazar; yazınca burada görünür.';

  @override
  String syllabusCovered(int covered, int total, int percent) {
    return '$total konudan $covered tanesi işlendi (%$percent)';
  }

  @override
  String syllabusPlanned(int percent) {
    return 'Plan: bugüne kadar %$percent';
  }

  @override
  String syllabusBehind(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Plandan $count ders geride',
    );
    return '$_temp0';
  }

  @override
  String get syllabusOnPlan => 'Plana uygun';

  @override
  String get syllabusAhead => 'Plandan ileride';

  @override
  String syllabusPlanNow(String topic) {
    return 'Planda şimdi: $topic';
  }

  @override
  String syllabusDays(String from, String to) {
    return '$from – $to';
  }

  @override
  String syllabusCoveredOn(String date) {
    return '$date tarihinde işlendi';
  }

  @override
  String get syllabusNotCovered => 'Henüz işlenmedi';

  @override
  String get syllabusMarkCovered => 'İşlendi olarak işaretle';

  @override
  String get syllabusUnmark => 'İşlenmedi';

  @override
  String get syllabusCoveredDay => 'İşlendiği gün';

  @override
  String get syllabusNote => 'Not (isteğe bağlı)';

  @override
  String get classroomReports => 'Okula raporlar';

  @override
  String get classroomReportsHint =>
      'Öğrencileriniz ve şubeleriniz hakkında: taslaklar, gönderilenler, geri gönderilenler ve onaylananlar';

  @override
  String get reportsDrafts => 'Taslaklar';

  @override
  String get reportsSent => 'Gönderilenler';

  @override
  String get reportsReturned => 'Geri gönderilenler';

  @override
  String get reportsApproved => 'Onaylananlar';

  @override
  String get reportsNone => 'Burada rapor yok';

  @override
  String get reportsWrite => 'Rapor yaz';

  @override
  String get reportsTemplate => 'Şablon';

  @override
  String get reportsNoTemplates => 'Okul henüz rapor şablonlarını hazırlamadı.';

  @override
  String get reportsClass => 'Şube';

  @override
  String get reportsStudent => 'Öğrenci';

  @override
  String get reportsSubject => 'Ders (isteğe bağlı)';

  @override
  String get reportsNoSubject => 'Ders yok';

  @override
  String get reportsStart => 'Raporu başlat';

  @override
  String get reportsChooseMissing =>
      'Bir şablon, bir şube ve öğrenci raporu için öğrenciyi seçin.';

  @override
  String get reportsSaveDraft => 'Taslağı kaydet';

  @override
  String get reportsSend => 'Okula gönder';

  @override
  String get reportsNoteForSchool => 'Okula not (isteğe bağlı)';

  @override
  String get reportsDraftSaved => 'Taslak kaydedildi.';

  @override
  String get reportsSentDone => 'Okula gönderildi.';

  @override
  String get reportsDelete => 'Taslağı sil';

  @override
  String get reportsDeleteConfirm => 'Bu taslak silinsin mi?';

  @override
  String get reportsDeleted => 'Taslak silindi.';

  @override
  String get reportsRead => 'Okul okudu';

  @override
  String get reportsNotRead => 'Henüz okunmadı';

  @override
  String get reportsShared => 'Velilerle paylaşıldı';

  @override
  String get reportsFromSchool => 'Okul';

  @override
  String get reportsFromYou => 'Siz';

  @override
  String get reportsComments => 'Yorumlar';

  @override
  String get reportsLocked =>
      'Bu rapor okulda. Geri gönderirlerse değiştirebilirsiniz.';

  @override
  String get reportsReturnedBanner =>
      'Okul bunu değişiklik için geri gönderdi: yorumunu okuyun, raporu değiştirip yeniden gönderin.';

  @override
  String reportsRatingOf(int value) {
    return '5 üzerinden $value';
  }

  @override
  String reportsPeriod(String from, String to) {
    return '$from – $to';
  }

  @override
  String reportsRequiredMissing(String label) {
    return 'Göndermeden önce “$label” alanını doldurun.';
  }

  @override
  String get schoolReports => 'Öğretmen raporları';

  @override
  String get schoolReportsNone => 'Henüz paylaşılan rapor yok';

  @override
  String get schoolReportsNoneMessage =>
      'Okul çocuğunuz hakkında bir öğretmen raporu paylaştığında burada görünür.';

  @override
  String schoolReportsBy(String name) {
    return 'Yazan: $name';
  }

  @override
  String get schoolReportsParentsOnly =>
      'Okul bunları öğrencinin velileriyle paylaşır.';

  @override
  String get syllabusSaved => 'Kaydedildi.';

  @override
  String get bundles => 'Paketler';

  @override
  String bundleCourseCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count kurs',
      one: '1 kurs',
    );
    return '$_temp0';
  }

  @override
  String bundleInsteadOf(String price) {
    return '$price yerine';
  }

  @override
  String get bundlePrice => 'Paket fiyatı';

  @override
  String get bundleBuy => 'Paketi satın al';

  @override
  String get bundleCoursesIn => 'Bu paketteki kurslar';

  @override
  String bundleOwnedSome(int count) {
    return 'Bu kurslardan $count tanesi zaten sende: senin kalır, paket diğerlerini ekler.';
  }

  @override
  String get bundleOwned => 'Bu paketteki her kurs senin.';

  @override
  String get bundleEnrolled => 'Paketin her kursuna kaydoldun. İyi öğrenmeler!';

  @override
  String get bundleMyCourses => 'Kurslarıma git';

  @override
  String get bundleAlsoIn => 'Bir pakette de var';

  @override
  String get bundleNotSold => 'Bu paket uygulamada satın alınamaz.';

  @override
  String get loadingBundle => 'Paket yükleniyor…';

  @override
  String get couponFree => 'Kupon onu ücretsiz yapıyor: hiçbir şey ödemezsin.';

  @override
  String get couponEnrollFree => 'Ücretsiz kaydol';

  @override
  String get attemptAwaitingResults => 'Sonuç sınav kapanınca';

  @override
  String get learningPaths => 'Öğrenme yolları';

  @override
  String get noLearningPaths => 'Henüz öğrenme yolu yok';

  @override
  String pathProgress(int done, int total) {
    return '$total kursun $done tanesi tamamlandı';
  }

  @override
  String get pathInOrder => 'Bu kursları sırayla alın';

  @override
  String get pathLocked => 'Önceki kurstan sonra açılır';

  @override
  String get courseDoneLabel => 'Tamamlandı';

  @override
  String get prerequisitesTitle => 'Önce bu kursları bitirin';

  @override
  String get prerequisitesHint => 'Onları tamamlayınca kaydolabilirsiniz.';

  @override
  String finalScore(int score) {
    return 'Final puanı: %$score';
  }

  @override
  String finalScoreNeeded(int score, int min) {
    return 'Final puanı: %$score · tamamlamak için %$min gerekli';
  }

  @override
  String get achievementsTitle => 'Puanlar ve rozetler';

  @override
  String pointsCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count puan',
      one: '1 puan',
    );
    return '$_temp0';
  }

  @override
  String streakDays(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count günlük seri',
      one: '1 günlük seri',
    );
    return '$_temp0';
  }

  @override
  String bestStreak(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'En uzun seri: $count gün',
      one: 'En uzun seri: 1 gün',
    );
    return '$_temp0';
  }

  @override
  String get badgesTitle => 'Rozetler';

  @override
  String get badgeNotYet => 'Henüz değil';

  @override
  String get badgeFirstLesson => 'İlk ders';

  @override
  String get badgeFirstQuiz => 'İlk geçilen sınav';

  @override
  String get badgePerfectQuiz => 'Tam puanlı sınav';

  @override
  String get badgeFirstAssignment => 'İlk ödev';

  @override
  String get badgeStreak7 => '7 günlük seri';

  @override
  String get badgeCourseCompleted => 'Kurs tamamlandı';

  @override
  String get badgePathCompleted => 'Yol tamamlandı';

  @override
  String get badgePoints500 => '500 puan';

  @override
  String get leaderboardTitle => 'Liderlik tablosu';

  @override
  String get leaderboardCourse => 'Kurs';

  @override
  String get leaderboardCohort => 'Grubum';

  @override
  String leaderboardRank(int rank, int total) {
    return '$total kişi arasında $rank. sıradasınız';
  }

  @override
  String get leaderboardEmpty => 'Liderlik tablosunda henüz kimse yok';

  @override
  String get leaderboardPrivacy =>
      'Yalnızca adlar ve soyadının baş harfi görünür.';

  @override
  String get leaderboardYou => 'Siz';

  @override
  String get myNotes => 'Notlarım';

  @override
  String get notesTitle => 'Notlar';

  @override
  String get notesPrivate => 'Notlarınızı yalnızca siz görebilirsiniz.';

  @override
  String get noNotes => 'Henüz not yok';

  @override
  String get noteHint => 'Kendinize bir not yazın';

  @override
  String get addNote => 'Not ekle';

  @override
  String noteAt(String time) {
    return '$time anında';
  }

  @override
  String get editNote => 'Notu düzenle';

  @override
  String get deleteNote => 'Notu sil';

  @override
  String get bookmarkLesson => 'Yer imi ekle';

  @override
  String get removeBookmark => 'Yer imini kaldır';

  @override
  String get bookmarksTitle => 'Yer imleri';

  @override
  String get lessonDiscussion => 'Tartışma';

  @override
  String discussionCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count soru',
      one: '1 soru',
      zero: 'Henüz soru yok',
    );
    return '$_temp0';
  }

  @override
  String get askAboutLesson => 'Bu ders hakkında sorun';

  @override
  String get pinnedLabel => 'Sabitlendi';

  @override
  String get pinQuestion => 'Sabitle';

  @override
  String get unpinQuestion => 'Sabitlemeyi kaldır';

  @override
  String get deleteQuestion => 'Soruyu sil';

  @override
  String get deleteAnswer => 'Cevabı sil';

  @override
  String get deleteConfirm => 'Silinsin mi? Bu geri alınamaz.';

  @override
  String get examLabel => 'Sınav';

  @override
  String examOpensAt(String time) {
    return 'Açılış: $time';
  }

  @override
  String examClosesAt(String time) {
    return 'Kapanış: $time';
  }

  @override
  String get examNotOpen => 'Bu sınav henüz açılmadı';

  @override
  String get examClosed => 'Bu sınav kapandı';

  @override
  String get examResume => 'Sınava dön';

  @override
  String examResultsAt(String time) {
    return 'Sonucunuz $time tarihinde görünür';
  }

  @override
  String get examTimeUp => 'Süre doldu: cevaplarınız çok geç geldi.';

  @override
  String get examTimedHint => 'Uygulamadan çıksanız da süre işler.';

  @override
  String get rubricTitle => 'Değerlendirme ölçütleri';

  @override
  String rubricPoints(int points, int max) {
    return '$points / $max';
  }

  @override
  String rubricLevelPoints(String level, int points) {
    return '$level · $points';
  }

  @override
  String get rubricChooseAll => 'Her ölçüt için bir düzey seçin';

  @override
  String rubricTotal(int score, int max) {
    return 'Puan: $score / $max';
  }

  @override
  String tryOf(int attempt, int total) {
    return 'Deneme $attempt / $total';
  }

  @override
  String triesLeft(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count kez daha teslim edebilirsiniz.',
      one: 'Bir kez daha teslim edebilirsiniz.',
    );
    return '$_temp0';
  }

  @override
  String get handInAgain => 'Yeniden teslim et';

  @override
  String get tabParent => 'Veli';

  @override
  String get parentNotParentTitle => 'Okulun velileri için';

  @override
  String get parentNotParentMessage =>
      'Okul bu numarayı veli olarak eklemedi. Çocuklarınıza bağlaması için okula başvurun.';

  @override
  String get parentChildrenTitle => 'Çocuklarınız Veli sekmesinde';

  @override
  String get parentChildrenMessage =>
      'Her çocuğun günü, imzalanacak formlar, mazeretler ve onu kimin alacağı.';

  @override
  String get parentOpen => 'Veli sekmesini aç';

  @override
  String parentDayOff(String title) {
    return 'Bugün okul yok: $title';
  }

  @override
  String parentPicksUpToday(String name) {
    return 'Bugün alacak kişi: $name';
  }

  @override
  String get parentAtTheGate => 'Kapıda';

  @override
  String parentHomeworkDue(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count ödev teslim edilecek',
      zero: 'Teslim edilecek ödev yok',
    );
    return '$_temp0';
  }

  @override
  String get parentLatestGrades => 'Son notlar';

  @override
  String parentBehaviourPoints(int points) {
    return '$points puan';
  }

  @override
  String get parentLibraryBooks => 'Kütüphane kitapları';

  @override
  String parentBookDue(String date) {
    return 'İade $date';
  }

  @override
  String parentBookOverdue(String date) {
    return '$date tarihinden beri gecikmiş';
  }

  @override
  String get parentBusOnTheWay => 'Servis yolda';

  @override
  String get parentComing => 'Yaklaşanlar';

  @override
  String parentEverything(String name) {
    return '$name için her şey';
  }

  @override
  String get parentSlips => 'İzin formları';

  @override
  String parentSlipsWaiting(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count imza bekliyor',
      zero: 'İmzalanacak bir şey yok',
    );
    return '$_temp0';
  }

  @override
  String get parentExcuses => 'Devamsızlık mazeretleri';

  @override
  String get parentExcusesSubtitle => 'Bir ya da birkaç gün, nedeniyle';

  @override
  String get parentPickup => 'Kim alacak';

  @override
  String parentPickupPeople(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count kişi',
      zero: 'Henüz kimse yok',
    );
    return '$_temp0';
  }

  @override
  String parentReportsCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count paylaşıldı',
      zero: 'Henüz paylaşılan yok',
    );
    return '$_temp0';
  }

  @override
  String slipDue(String date) {
    return 'Son yanıt $date';
  }

  @override
  String get slipClosed => 'Kapandı';

  @override
  String slipFee(String note) {
    return 'Ücret: $note';
  }

  @override
  String get slipYes => 'Evet, kabul ediyorum';

  @override
  String get slipNo => 'Hayır';

  @override
  String slipSignedYes(String name) {
    return '$name evet diye imzaladı';
  }

  @override
  String slipSignedNo(String name) {
    return '$name reddetti';
  }

  @override
  String get slipNotAnswered => 'Yanıtlanmadı';

  @override
  String slipAgree(String child, String title) {
    return '$child katılabilir: $title.';
  }

  @override
  String slipDecline(String child, String title) {
    return '$child katılmayacak: $title.';
  }

  @override
  String get slipYourName => 'Adınız';

  @override
  String get slipSign => 'İmzala';

  @override
  String get slipSigned => 'İmzalandı. Okul yanıtınızı görüyor.';

  @override
  String get slipsNone => 'İzin formu yok.';

  @override
  String get slipNameNeeded => 'Adınızla imzalayın.';

  @override
  String get excuseNew => 'Mazeret bildir';

  @override
  String get excuseFirstDay => 'İlk gün';

  @override
  String get excuseLastDay => 'Son gün';

  @override
  String get excuseReason => 'Neden';

  @override
  String get excuseAddPhoto => 'Rapor fotoğrafı';

  @override
  String get excuseAddFile => 'PDF';

  @override
  String get excuseSend => 'Okula gönder';

  @override
  String get excuseSent => 'Gönderildi. Okul uygulamada yanıtlayacak.';

  @override
  String get excuseReasonNeeded => 'Nedeni yazın.';

  @override
  String get excusePending => 'Bekliyor';

  @override
  String get excuseAccepted => 'Mazeretli';

  @override
  String get excuseDeclined => 'Kabul edilmedi';

  @override
  String get excuseWithdrawn => 'Geri çekildi';

  @override
  String get excuseWithdraw => 'Geri çek';

  @override
  String get excusesNone => 'Gönderilmiş mazeret yok.';

  @override
  String excuseSchoolNote(String note) {
    return 'Okul: $note';
  }

  @override
  String pickupIntro(String name) {
    return '$name adlı çocuğu okuldan kimin alabileceği. Okul bu listeyi kapıda görür.';
  }

  @override
  String get pickupNone => 'Listede henüz kimse yok.';

  @override
  String get pickupAdd => 'Birini ekle';

  @override
  String get pickupName => 'Ad';

  @override
  String get pickupRelation => 'Yakınlık';

  @override
  String get pickupPhone => 'Telefon';

  @override
  String get pickupPhoto => 'Fotoğraf ekle';

  @override
  String get pickupRemove => 'Kaldır';

  @override
  String get pickupSaved => 'Kaydedildi. Okul listeyi görüyor.';

  @override
  String get pickupNameNeeded => 'Adını yazın.';

  @override
  String get pickupOneDay => 'Yalnızca bir gün';

  @override
  String get pickupOneDayIntro =>
      'Bir gün başka biri mi alacak? Okula söyleyin: o günün panosunda görür.';

  @override
  String get pickupDay => 'Gün';

  @override
  String get pickupNote => 'Okula not';

  @override
  String get pickupTell => 'Okula bildir';

  @override
  String get pickupTold => 'Okul bunu o günün panosunda görüyor.';

  @override
  String pickupNoteLine(String date, String name) {
    return '$date: $name';
  }

  @override
  String get pickupTakeBack => 'Geri al';

  @override
  String get staffPayslips => 'Bordrolarım';

  @override
  String get payslipsNone =>
      'Henüz bordro yok. Okul kesinleştirdiğinde burada görünür.';

  @override
  String get payslipsByHand =>
      'Okul maaşları elle kaydeder: nakit ya da banka havalesiyle öder ve buraya yazar.';

  @override
  String get payslipUnpaid => 'Henüz ödenmedi';

  @override
  String get payslipPartPaid => 'Kısmen ödendi';

  @override
  String get payslipPaid => 'Ödendi';

  @override
  String payslipNetLine(String amount) {
    return 'Net $amount';
  }

  @override
  String get payslipBase => 'Temel maaş';

  @override
  String get payslipBonus => 'Prim';

  @override
  String get payslipDeduction => 'Kesinti';

  @override
  String payslipAbsences(int count) {
    return 'Devamsızlık ($count)';
  }

  @override
  String payslipLateness(int count) {
    return 'Geç kalma ($count)';
  }

  @override
  String get payslipAdvance => 'Avans kesintisi';

  @override
  String get payslipGross => 'Brüt';

  @override
  String get payslipDeductions => 'Kesintiler';

  @override
  String get payslipNet => 'Net ödeme';

  @override
  String get payslipPaidSoFar => 'Ödenen';

  @override
  String get payslipLeft => 'Kalan';

  @override
  String get payslipPayments => 'Ödemeler';

  @override
  String payslipCash(String date) {
    return 'Nakit, $date';
  }

  @override
  String payslipBank(String date) {
    return 'Banka havalesi, $date';
  }

  @override
  String payslipDays(
    int working,
    int present,
    int absent,
    int late,
    int leave,
  ) {
    return '$working iş günü · $present geldi · $absent gelmedi · $late geç · $leave izinli';
  }

  @override
  String get payslipViewPdf => 'PDF\'i görüntüle';

  @override
  String get payslipDownloadPdf => 'PDF\'i indir';

  @override
  String get payslipAdvances => 'Avanslar';

  @override
  String payslipAdvanceLine(
    String amount,
    String date,
    String instalment,
    String left,
  ) {
    return '$date tarihinde $amount · ayda $instalment · kalan $left';
  }

  @override
  String get uniRegister => 'Döneme kaydol';

  @override
  String get uniTimetable => 'Ders programım';

  @override
  String get uniResults => 'Sonuçlar';

  @override
  String get uniTranscript => 'Transkript';

  @override
  String get uniStudyPlan => 'Ders planı';

  @override
  String get uniGpa => 'Ortalama';

  @override
  String uniCreditsOf(String earned, String required) {
    return '$required krediden $earned';
  }

  @override
  String uniCredits(String credits) {
    return '$credits kredi';
  }

  @override
  String uniAdvisor(String name) {
    return 'Danışman: $name';
  }

  @override
  String get uniNoProgram => 'Henüz program yok: üniversite ekleyecek.';

  @override
  String get uniStatusDraft => 'Gönderilmedi';

  @override
  String get uniStatusSubmitted => 'Danışmanında';

  @override
  String get uniStatusApproved => 'Onaylandı';

  @override
  String get uniStatusReturned => 'Geri gönderildi';

  @override
  String uniPhaseBefore(String date) {
    return 'Kayıt $date tarihinde açılır';
  }

  @override
  String uniPhaseOpen(String date) {
    return 'Kayıt $date tarihine kadar açık';
  }

  @override
  String uniPhaseDrop(String date) {
    return '$date tarihine kadar ders bırakabilirsin';
  }

  @override
  String get uniPhaseClosed => 'Bu dönemin kaydı kapandı';

  @override
  String uniCreditsRange(String taken, String min, String max) {
    return '$taken kredi · dönemde $min–$max';
  }

  @override
  String get uniMySections => 'Şubelerim';

  @override
  String get uniOffered => 'Açılan şubeler';

  @override
  String get uniAdd => 'Ekle';

  @override
  String get uniJoinWaitlist => 'Bekleme listesine katıl';

  @override
  String get uniDrop => 'Bırak';

  @override
  String uniDropConfirm(String course) {
    return '$course bırakılsın mı?';
  }

  @override
  String uniSeatsLeft(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count yer kaldı',
      one: '1 yer kaldı',
      zero: 'Dolu',
    );
    return '$_temp0';
  }

  @override
  String get uniEnrolPending => 'Onay bekliyor';

  @override
  String get uniEnrolEnrolled => 'Kayıtlı';

  @override
  String get uniEnrolWaitlisted => 'Bekleme listesi';

  @override
  String get uniSubmit => 'Danışmanıma gönder';

  @override
  String get uniSubmitted => 'Danışmanına gönderildi.';

  @override
  String uniAdvisorNote(String note) {
    return 'Danışmanın: $note';
  }

  @override
  String get uniReadOnly => 'Kaydı yalnızca öğrenci değiştirir.';

  @override
  String get uniNoSections => 'Bu dönemde henüz şube yok.';

  @override
  String get uniNoLectures => 'Bu dönem ders yok.';

  @override
  String get uniNoLecturesToday => 'Bugün ders yok.';

  @override
  String uniTermGpa(String gpa) {
    return 'Dönem ortalaması $gpa';
  }

  @override
  String get uniCumulative => 'Genel ortalama';

  @override
  String get uniNoResults => 'Henüz sonuç yok.';

  @override
  String get uniOpenPdf => 'PDF\'i aç';

  @override
  String get uniPlanDone => 'Tamamlandı';

  @override
  String get uniPlanInProgress => 'Devam ediyor';

  @override
  String get uniPlanLeft => 'Kaldı';

  @override
  String uniPlanCredits(
    String done,
    String inProgress,
    String left,
    String required,
  ) {
    return '$required krediden $done tamam · $inProgress devam · $left kaldı';
  }

  @override
  String uniYear(int year) {
    return '$year. yıl';
  }

  @override
  String get uniElective => 'Seçmeli';

  @override
  String uniStudents(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count öğrenci',
      one: '1 öğrenci',
    );
    return '$_temp0';
  }

  @override
  String get uniAdvisees => 'Danışmanlık öğrencilerim';

  @override
  String uniAdviseesWaiting(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Seni bekleyen $count kayıt',
      one: 'Seni bekleyen 1 kayıt',
      zero: 'Seni bekleyen yok',
    );
    return '$_temp0';
  }

  @override
  String get uniNoTeaching =>
      'Bu dönem şube yok: üniversite seni öğretim üyesi olarak ekler.';

  @override
  String get uniPublished => 'Sonuçlar yayımlandı';

  @override
  String get uniPublish => 'Sonuçları yayımla';

  @override
  String get uniPublishConfirm =>
      'Öğrenciler ve velileri notlarını görür ve bilgilendirilir.';

  @override
  String get uniSaveGrades => 'Notları kaydet';

  @override
  String get uniGradesSaved => 'Notlar kaydedildi.';

  @override
  String get uniResultsPublished => 'Yayımlandı. Öğrenciler bilgilendirildi.';

  @override
  String get uniMark => 'Puan (%)';

  @override
  String get uniGrade => 'Harf notu';

  @override
  String get uniNoGrade => 'Not yok';

  @override
  String get uniApprove => 'Onayla';

  @override
  String get uniSendBack => 'Geri gönder';

  @override
  String get uniNoteHint => 'Öğrenciye not (isteğe bağlı)';

  @override
  String get uniApproved => 'Onaylandı. Öğrenci bilgilendirildi.';

  @override
  String get uniSentBack => 'Geri gönderildi. Öğrenci bilgilendirildi.';

  @override
  String get uniNoAdvisees => 'Bu dönem danışmanlık yapılacak öğrenci yok.';

  @override
  String get uniAttendanceSaved => 'Yoklama kaydedildi.';

  @override
  String get hubSignInIntro =>
      'Teslimat yaptığınız şirketin eklediği cep telefonu numarası veya e-posta adresiyle giriş yapın.';

  @override
  String get hubCompaniesTitle => 'Şirketleriniz';

  @override
  String get hubCompaniesIntro => 'Şu anda teslimat yaptığınız şirketi seçin.';

  @override
  String get hubNoCompaniesTitle => 'Henüz şirket yok';

  @override
  String get hubNoCompaniesMessage =>
      'Henüz hiçbir şirket numaranızı veya e-postanızı Yallapp Courier\'da kurye olarak eklemedi. Teslimat yaptığınız şirketten eklemesini isteyin, sonra tekrar kontrol edin.';

  @override
  String get hubCheckAgain => 'Tekrar kontrol et';

  @override
  String hubJobsWaiting(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count iş bekliyor',
      zero: 'Bekleyen iş yok',
    );
    return '$_temp0';
  }

  @override
  String get hubOffDuty => 'Görev dışı';

  @override
  String get hubPaused => 'Şirket tarafından duraklatıldı';

  @override
  String hubPausedMessage(String company) {
    return '$company sizi kurye olarak duraklattı. Sizi yeniden açmalarını isteyin.';
  }

  @override
  String hubCompanyGone(String company) {
    return '$company artık şirketleriniz arasında değil.';
  }

  @override
  String hubSessionEnded(String company) {
    return '$company oturumunuz sona erdi. Listeden yeniden açın.';
  }

  @override
  String get hubCompanyGroup => 'Şirket';

  @override
  String get hubSwitchCompany => 'Şirket değiştir';

  @override
  String get hubSignOutMessage =>
      'Bu telefonda Yallapp Courier\'dan ve tüm şirketlerden çıkış yapılacak.';

  @override
  String hubOpening(String company) {
    return '$company açılıyor…';
  }

  @override
  String get hubDeleteAccount => 'Yallapp Courier hesabımı sil';

  @override
  String get hubDeleteAccountTitle => 'Yallapp Courier hesabınız silinsin mi?';

  @override
  String get hubDeleteAccountMessage =>
      'Tüm telefonlarda çıkış yapılacak ve tüm şirketlerdeki oturumlarınız sona erecek. Her şirket teslimatlarınızla ilgili kendi kayıtlarını tutar: sizi oradan kaldırmasını şirketten isteyin.';

  @override
  String get marketDeliverTo => 'Teslimat adresi';

  @override
  String get marketSearchHint => 'Restoran, yemek veya market';

  @override
  String marketEta(int min, int max) {
    return '$min–$max dk';
  }

  @override
  String get marketFreeDelivery => 'Ücretsiz teslimat';

  @override
  String marketDeliveryFee(String fee) {
    return '$fee teslimat';
  }

  @override
  String get marketOutsideArea => 'Teslimat alanı dışında';

  @override
  String get marketOutsideAreaBanner =>
      'Bu işletme adresinize teslimat yapmıyor.';

  @override
  String get marketOutsideAreaMessage =>
      'Bu işletme adresinize teslimat yapmıyor. Başka bir adres seçin ya da işletme sunuyorsa siparişi gelip alın.';

  @override
  String marketMinOrder(String amount) {
    return 'En az $amount';
  }

  @override
  String get marketClub => 'Kulüp';

  @override
  String get marketClubFree => 'Kulüp ile ücretsiz';

  @override
  String get marketJoinClub => 'Katıl';

  @override
  String get marketClubMember => 'Üyesiniz';

  @override
  String get marketBusy => 'Yoğun';

  @override
  String marketClosedOpens(String time) {
    return 'Kapalı · $time açılır';
  }

  @override
  String get marketClosed => 'Kapalı';

  @override
  String get marketOwnDelivery => 'Kendi teslimatı';

  @override
  String get marketLiveTracking => 'Canlı takip';

  @override
  String get marketSeeAll => 'Tümü';

  @override
  String get marketOrderAgain => 'Tekrar sipariş ver';

  @override
  String marketCode(String code) {
    return 'Kod $code';
  }

  @override
  String get marketAdd => 'Ekle';

  @override
  String get marketPerKg => '/ kg';

  @override
  String get marketSoldOut => 'Tükendi';

  @override
  String marketKm(String km) {
    return '$km km';
  }

  @override
  String marketSearchVendor(String name) {
    return '$name içinde ara';
  }

  @override
  String get marketViewBasket => 'Sepeti gör';

  @override
  String marketBasketItems(int count) {
    return '$count ürün';
  }

  @override
  String get marketSupportNote =>
      'Bir siparişle ilgili sorunuz mu var? Destek ekibimiz uygulamada her zaman yanıt verir.';

  @override
  String get marketChoices => 'Seçenekler';

  @override
  String marketRatingsCount(String count) {
    return '($count)';
  }

  @override
  String get marketAisles => 'Reyonlar';

  @override
  String get marketMenu => 'Menü';

  @override
  String get marketReviews => 'Değerlendirmeler';

  @override
  String get marketInfo => 'Bilgi';

  @override
  String marketHours(String hours) {
    String _temp0 = intl.Intl.selectLogic(hours, {
      'allDay': '24 saat açık',
      'other': 'Açık $hours',
    });
    return '$_temp0';
  }

  @override
  String get marketNew => 'Yeni';

  @override
  String get marketChooseAddress => 'Adresinizi seçin';

  @override
  String get marketPerGram => '/ g';

  @override
  String get marketPerLitre => '/ L';

  @override
  String get marketKindRestaurant => 'Yemek';

  @override
  String get marketKindGrocery => 'Market';

  @override
  String get marketKindShop => 'Mağazalar';

  @override
  String marketPlaces(int count) {
    return '$count yer';
  }

  @override
  String get marketNewBasketTitle => 'Yeni bir sepet başlatılsın mı?';

  @override
  String marketNewBasketMessage(String vendor) {
    return 'Sepetinizde $vendor ürünleri var. Bir sipariş tek bir yerden verilir, bu yüzden kaldırılacaklar.';
  }

  @override
  String get marketNewBasketConfirm => 'Yeni sepet';

  @override
  String get marketCheckoutTitle => 'Sepetiniz';

  @override
  String get marketEmptyBasketTitle => 'Sepetiniz boş';

  @override
  String get marketEmptyBasketMessage =>
      'Bir restorandan veya mağazadan yemek ya da ürün ekleyin.';

  @override
  String get marketBrowse => 'Göz at';

  @override
  String get marketDelivery => 'Teslimat';

  @override
  String get marketPickup => 'Gel al';

  @override
  String get marketDeliverHere => 'Teslimat adresi';

  @override
  String get marketUseMyLocation => 'Konumumu kullan';

  @override
  String get marketAddressDetails => 'Bina, kat, daire, bir işaret';

  @override
  String get marketNeedAddress => 'Önce teslimat yerini seçin.';

  @override
  String get marketWhen => 'Ne zaman';

  @override
  String get marketNow => 'En kısa sürede';

  @override
  String get marketLater => 'Planla';

  @override
  String marketScheduledFor(String time) {
    return '$time için';
  }

  @override
  String get marketCoupon => 'Kupon kodu';

  @override
  String get marketApply => 'Uygula';

  @override
  String get marketUseWallet => 'Cüzdan bakiyemi kullan';

  @override
  String get marketPayWith => 'Ödeme yöntemi';

  @override
  String get marketPayCash => 'Kapıda nakit';

  @override
  String get marketPayCashPickup => 'Teslim alırken nakit';

  @override
  String get marketPayCard => 'Kart';

  @override
  String get marketPayApplePay => 'Apple Pay';

  @override
  String get marketPayGooglePay => 'Google Pay';

  @override
  String get marketPayWallet => 'Cüzdan';

  @override
  String get marketNotes => 'Restoran veya mağaza için bir not';

  @override
  String get marketIfMissing => 'Yoksa';

  @override
  String get marketIfMissingSimilar => 'Benzeriyle değiştir';

  @override
  String get marketIfMissingRemove => 'Çıkar';

  @override
  String marketPlaceOrder(String total) {
    return 'Sipariş ver · $total';
  }

  @override
  String get marketPricing => 'Toplam hesaplanıyor…';

  @override
  String get marketOrderSent => 'Siparişiniz gönderildi.';

  @override
  String get marketOrderPaid =>
      'Ödendi. Siparişiniz restorana veya mağazaya iletiliyor.';

  @override
  String marketOrderTitle(String reference) {
    return 'Sipariş $reference';
  }

  @override
  String get marketStatusAwaitingPayment => 'Ödeme bekleniyor';

  @override
  String get marketStatusScheduled => 'Planlandı';

  @override
  String get marketStatusPlaced => 'Restorana veya mağazaya gönderildi';

  @override
  String get marketStatusAccepted => 'Hazırlanıyor';

  @override
  String get marketStatusPicking => 'Toplanıyor';

  @override
  String get marketStatusReady => 'Hazır';

  @override
  String get marketStatusOnTheWay => 'Yolda';

  @override
  String get marketStatusDelivered => 'Teslim edildi';

  @override
  String get marketStatusPickedUp => 'Teslim alındı';

  @override
  String get marketStatusRejected => 'Reddedildi';

  @override
  String get marketStatusCancelled => 'İptal edildi';

  @override
  String marketPickupCode(String code) {
    return 'Teslim alma kodu: $code';
  }

  @override
  String get marketCancelOrder => 'Siparişi iptal et';

  @override
  String get marketPayAgain => 'Şimdi öde';

  @override
  String get marketMyOrders => 'Siparişlerim';

  @override
  String get marketNoOrders => 'Henüz sipariş yok';

  @override
  String marketTrackingCourier(String name) {
    return '$name siparişinizi getiriyor';
  }

  @override
  String marketTrackingUpdated(String time) {
    return 'Güncellendi: $time';
  }

  @override
  String get marketVendorDelivers =>
      'Bu siparişi restoran veya mağaza kendisi teslim ediyor. Her adımı burada göreceksiniz.';

  @override
  String marketArrivesAt(String time) {
    return 'Yaklaşık $time gibi gelir';
  }

  @override
  String marketReadyAt(String time) {
    return 'Yaklaşık $time gibi hazır';
  }

  @override
  String get marketReportProblem => 'Sorun bildir';

  @override
  String get marketViewComplaint => 'Şikâyetiniz';

  @override
  String get marketComplaintWindow =>
      'Sipariş geldikten sonra 48 saate kadar sorun bildirebilirsiniz. Destek ekibimiz burada, uygulamada yanıtlar.';

  @override
  String marketComplaintTitle(String reference) {
    return 'Şikâyet $reference';
  }

  @override
  String get marketWhatHappened => 'Ne oldu?';

  @override
  String get marketReasonLate => 'Geç geldi';

  @override
  String get marketReasonMissingItems => 'Eksik ürünler vardı';

  @override
  String get marketReasonWrongItems => 'Yanlış ürünler';

  @override
  String get marketReasonQuality => 'Kalite iyi değildi';

  @override
  String get marketReasonDamaged => 'Hasarlı geldi';

  @override
  String get marketReasonNotDelivered => 'Hiç gelmedi';

  @override
  String get marketReasonChargedWrong => 'Yanlış ücret alındı';

  @override
  String get marketReasonCourier => 'Kurye hakkında';

  @override
  String get marketReasonOther => 'Başka bir şey';

  @override
  String get marketWhichItems => 'Hangi ürünler?';

  @override
  String get marketTellUs => 'Ne olduğunu anlatın';

  @override
  String get marketTellUsMore => 'En az birkaç kelime yazın.';

  @override
  String marketComplaintPhotos(int count) {
    return 'Fotoğraflar (5\'te $count)';
  }

  @override
  String get marketAddPhoto => 'Fotoğraf ekle';

  @override
  String get marketPhotoType =>
      '8 MB\'a kadar bir JPEG, PNG veya WebP fotoğraf seçin.';

  @override
  String get marketSendComplaint => 'Desteğe gönder';

  @override
  String get marketComplaintSent =>
      'Gönderildi. Destek ekibimiz burada yanıtlayacak.';

  @override
  String get marketComplaintOpen => 'Gönderildi';

  @override
  String get marketComplaintInReview => 'İnceleniyor';

  @override
  String get marketComplaintWaiting => 'Yanıtınız bekleniyor';

  @override
  String get marketComplaintResolved => 'Çözüldü';

  @override
  String get marketComplaintRejected => 'İade olmadan kapatıldı';

  @override
  String marketDecisionRefund(String amount) {
    return '$amount iade edildi';
  }

  @override
  String marketDecisionPartial(String amount) {
    return 'Kısmi iade: $amount';
  }

  @override
  String marketDecisionCompensation(String amount) {
    return 'Tazminat: $amount';
  }

  @override
  String get marketDecisionNone => 'İade yok';

  @override
  String get marketDecisionToPayment => 'Ödeme yaptığınız yönteme';

  @override
  String get marketDecisionToWallet => 'Cüzdanınıza eklendi';

  @override
  String marketDecisionToCoupon(String code) {
    return 'Kupon olarak: $code';
  }

  @override
  String get marketWriteToSupport => 'Desteğe yazın';

  @override
  String get marketSupport => 'Destek';

  @override
  String get marketYou => 'Siz';

  @override
  String get marketComplaintClosed => 'Bu şikâyet kapatıldı.';

  @override
  String get marketWallet => 'Cüzdan';

  @override
  String get marketWalletBalance => 'Bakiyeniz';

  @override
  String get marketWalletNote =>
      'Sonraki siparişlerinizde kullanın. Nakit olarak çekilemez.';

  @override
  String get marketWalletEmpty =>
      'İadeler ve destekten gelen krediler burada görünür.';

  @override
  String marketClubJoinWith(String price) {
    return 'Katıl · $price';
  }

  @override
  String get marketClubPerMonth => 'aylık';

  @override
  String get marketClubPerYear => 'yıllık';

  @override
  String marketClubActiveUntil(String date) {
    return '$date tarihine kadar üye';
  }

  @override
  String marketClubSaved(String amount) {
    return 'Şimdiye kadar tasarruf: $amount';
  }

  @override
  String get marketClubWaiting =>
      'Ödeme bekleniyor. Üyeliğiniz onaylandığında başlar.';

  @override
  String get marketClubPayAgain => 'Ödeme gerçekleşmedi. Tekrar deneyin.';

  @override
  String get marketClubNoRenew =>
      'Her dönem ayrı ödenir; hiçbir şey kendiliğinden yenilenmez.';

  @override
  String get marketClubJoined => 'Kulübe hoş geldiniz.';

  @override
  String get marketClubNone => 'Bu uygulamada henüz bir kulüp yok.';

  @override
  String get tabSearch => 'Ara';

  @override
  String get tabOrders => 'Siparişler';

  @override
  String get tabClub => 'Kulüp';

  @override
  String get marketSearchStart =>
      'Bir restoran, bir yemek ya da mağazalardan bir şey bul.';

  @override
  String get marketSearchTry => 'Şunlarla başla';

  @override
  String get marketSearchPlaces => 'Yerler';

  @override
  String get marketSearchItems => 'Yemekler ve ürünler';

  @override
  String marketSearchNone(String query) {
    return '“$query” için bir şey bulunamadı.';
  }

  @override
  String get marketListEmptyTitle => 'Yakınında henüz bir şey yok';

  @override
  String get marketListEmptyMessage =>
      'Başka bir adres dene ya da ana sayfada her şeye göz at.';

  @override
  String get tabVendor => 'İşletmem';

  @override
  String get tabVendorStock => 'Stok';

  @override
  String get notVendorTitle => 'İşletme çalışanları için';

  @override
  String get notVendorMessage =>
      'Uygulama sahibinin seni eklediği numara ya da e-postayla giriş yap.';

  @override
  String get vendorLater => 'Sonra';

  @override
  String get vendorPaused => 'Duraklatıldı: sipariş almıyor';

  @override
  String get vendorPauseUntilBack => 'Tekrar sipariş alana kadar';

  @override
  String get vendorPauseNote => 'İleri tarihli siparişler yine gelir.';

  @override
  String get vendorNoOrdersMessage =>
      'Yeni siparişler burada sesli uyarıyla görünür.';

  @override
  String vendorItems(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count ürün',
      one: '1 ürün',
    );
    return '$_temp0';
  }

  @override
  String get vendorItemsTitle => 'Ürünler';

  @override
  String vendorFor(String time) {
    return '$time için';
  }

  @override
  String vendorCollect(String amount) {
    return '$amount nakit tahsil edin';
  }

  @override
  String get vendorCustomerNotes => 'Müşterinin notları';

  @override
  String get vendorDeliverTo => 'Teslimat adresi';

  @override
  String get vendorNoContact =>
      'Müşteriyle ilgili her şey için uygulamanın destek ekibine yaz.';

  @override
  String get vendorRejectOutsideArea => 'Teslimat bölgemizin dışında';

  @override
  String get vendorHandToDriver => 'Kendi kuryemize verildi';

  @override
  String get vendorMarkDelivered => 'Teslim edildi';

  @override
  String get vendorHandToCustomer => 'Müşteri teslim aldı';

  @override
  String get vendorHandedOver => 'Sipariş güncellendi';

  @override
  String get vendorPickupCodeTitle => 'Müşterinin kodu';

  @override
  String get vendorPickupCode => '4 haneli kod';

  @override
  String get vendorStockSearch => 'Ürün ara';

  @override
  String get vendorOutOfStockOnly => 'Yalnızca stokta olmayanlar';

  @override
  String get vendorOutOfStock => 'Stokta yok';

  @override
  String get vendorStockEmpty => 'Ürün bulunamadı';

  @override
  String get vendorPickItems => 'Ürünleri topla';

  @override
  String get vendorPickAgain => 'Toplamayı değiştir';

  @override
  String get vendorPicked => 'Toplandı';

  @override
  String get vendorSubstituted => 'Değiştirildi';

  @override
  String get vendorMissing => 'Yok';

  @override
  String get vendorPickedCount => 'Adet';

  @override
  String vendorPickedWeight(String unit) {
    return 'Ağırlık ($unit)';
  }

  @override
  String vendorWeightTolerance(int percent) {
    return 'Siparişten en fazla %$percent fazla';
  }

  @override
  String get vendorIfMissingSimilar => 'Yoksa: benzer bir ürün';

  @override
  String get vendorIfMissingChosen => 'Yoksa: müşterinin seçtiği ürün';

  @override
  String get vendorIfMissingRemove => 'Yoksa: çıkarılsın';

  @override
  String get vendorBringChosen => 'Müşterinin seçtiği ürünü getirin.';

  @override
  String get vendorChooseSubstitute => 'Ürün seçin';

  @override
  String get vendorChangeSubstitute => 'Değiştir';

  @override
  String get vendorPickSave => 'Toplamayı kaydet';

  @override
  String get vendorPickSaved => 'Toplama kaydedildi';

  @override
  String vendorPickNeedsAmount(String item) {
    return '$item için topladığınız miktarı girin.';
  }

  @override
  String vendorPickNeedsSubstitute(String item) {
    return '$item yerine getireceğiniz ürünü seçin.';
  }

  @override
  String vendorLinePicked(String amount) {
    return 'Toplanan: $amount';
  }

  @override
  String vendorLineSubstituted(String item) {
    return 'Yerine: $item';
  }

  @override
  String get vendorStatementsTitle => 'Hesap özetleri';

  @override
  String get vendorPreviousMonth => 'Önceki ay';

  @override
  String get vendorNextMonth => 'Sonraki ay';

  @override
  String vendorStatementOrders(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count sipariş',
      one: '1 sipariş',
    );
    return '$_temp0';
  }

  @override
  String get vendorStatementEarns => 'Kazancınız';

  @override
  String get vendorStatementCommission => 'Uygulamanın komisyonu';

  @override
  String get vendorStatementDue => 'Size ödenecek';

  @override
  String get vendorStatementYouOwe => 'Uygulamaya borcunuz';

  @override
  String get vendorStatementEmpty => 'Bu ay teslim edilen sipariş yok';

  @override
  String get vendorStatementOrdersTitle => 'Siparişler';

  @override
  String vendorStatementDueEach(String amount) {
    return 'Size $amount';
  }

  @override
  String get vendorStatementAdjustments => 'İadeler ve tazminatlar';

  @override
  String vendorAdjustmentRefund(String reference) {
    return '$reference iadesi';
  }

  @override
  String vendorAdjustmentCompensation(String reference) {
    return '$reference tazminatı';
  }

  @override
  String get vendorPaidByYou => 'Sizin ödediğiniz';

  @override
  String get vendorPaidByApp => 'Uygulamanın ödediği';

  @override
  String get vendorComplaintsTitle => 'Şikayetler';

  @override
  String get vendorComplaintsEmptyTitle => 'Şikayet yok';

  @override
  String get vendorComplaintsEmptyMessage =>
      'Uygulama desteğinin sizinle paylaştığı şikayetler burada görünür.';

  @override
  String vendorComplaintOrder(String reference) {
    return 'Sipariş $reference';
  }

  @override
  String get schoolInStaffAppTitle => 'İşiniz personel uygulamasında';

  @override
  String get schoolInStaffAppMessage =>
      'Okulun öğretmenleri ve personeli okulun personel uygulamasını kullanır. Ona aynı numarayla giriş yapın.';

  @override
  String get staffAppOnlyMessage =>
      'Bu uygulama okulun öğretmenleri ve personeli içindir. Öğrenciler ve veliler okulun ana uygulamasını kullanır.';

  @override
  String get teacherAppOnly => 'Akademinin öğretmenleri için';

  @override
  String get teacherAppOnlyMessage =>
      'Bu uygulama akademinin öğretmenleri içindir. Öğrenciler akademinin ana uygulamasında öğrenir.';

  @override
  String marketLateShort(int minutes) {
    return '~$minutes dk gecikme';
  }

  @override
  String marketLateBanner(int minutes, String reason) {
    return 'Yaklaşık $minutes dk gecikme: $reason';
  }

  @override
  String get marketLateIncluded => 'Teslimat ve gel-al süreleri bunu içerir.';

  @override
  String get marketLateDemand => 'yoğun talep';

  @override
  String get marketLateCouriers => 'az kurye';

  @override
  String get marketLateWeather => 'hava durumu';

  @override
  String get vendorLate => 'Gecikme';

  @override
  String get vendorLateTitle => 'Gecikiyor musunuz?';

  @override
  String get vendorLateText =>
      'Sipariş almaya devam edin ve müşterilere daha uzun süreceğini söyleyin. Teslimat ve gel-al sürelerine ek dakikalar eklenir.';

  @override
  String get vendorLateMinutes => 'Ek süre';

  @override
  String vendorLateExtra(int minutes) {
    return '+$minutes dk';
  }

  @override
  String get vendorLateReason => 'Neden';

  @override
  String get vendorLateDemand => 'Yoğun talep';

  @override
  String get vendorLateCouriers => 'Az kurye';

  @override
  String get vendorLateWeather => 'Hava durumu';

  @override
  String get vendorLateOther => 'Başka bir neden';

  @override
  String get vendorLateNote => 'Kendi sözleriniz (müşteriler görür)';

  @override
  String get vendorLateFor => 'Süre';

  @override
  String vendorLateForMinutes(int minutes) {
    return '$minutes dk';
  }

  @override
  String vendorLateForHours(int hours) {
    return '$hours saat';
  }

  @override
  String get vendorLateUntilEnd => 'Ben bitirene kadar';

  @override
  String get vendorLateSet => 'Müşterilere bildir';

  @override
  String get vendorLateEnd => 'Gecikmeyi bitir';

  @override
  String vendorLateUntil(String time) {
    return '$time saatine kadar';
  }

  @override
  String get vendorHoursTitle => 'Saatler ve tatiller';

  @override
  String get vendorHoursNote =>
      'Değişiklikler uygulamada hemen görünür. Uygulamanın ekibi neyi değiştirdiğinizi görür ve eski haline getirebilir.';

  @override
  String get vendorHoursWeek => 'Her hafta';

  @override
  String get vendorHoursHint =>
      'Günde en fazla iki dönem. Saati olmayan gün kapalıdır; açılmadan önce kapanan bir saat gece yarısını geçer.';

  @override
  String get vendorHoursClosed => 'Kapalı';

  @override
  String get vendorHoursAdd => 'Saat ekle';

  @override
  String get vendorHoursRemove => 'Kaldır';

  @override
  String get vendorPrepTitle => 'Hazırlama süresi';

  @override
  String get vendorPrepHint =>
      'Bir siparişin genellikle ne kadar sürdüğü. Müşterilerin teslimat ve gel-al süreleri buradan başlar.';

  @override
  String get vendorDaysOff => 'Tatil günleri';

  @override
  String get vendorDaysOffHint =>
      'Bayramlar ve gün boyu kapalı olduğunuz diğer günler. Müşteriler sizi kapalı ve ne zaman yeniden açılacağınızı görür.';

  @override
  String get vendorDaysOffNone => 'Yaklaşan tatil günü yok.';

  @override
  String get vendorDaysOffAdd => 'Tatil ekle';

  @override
  String get vendorHoursSave => 'Kaydet';

  @override
  String get vendorHoursSaved => 'Kaydedildi. Müşteriler artık görüyor.';

  @override
  String get signInWithUsername => 'Kullanıcı adı';

  @override
  String get username => 'Kullanıcı adı';

  @override
  String get usernameHint =>
      'Harfle başlayan 3–30 harf, rakam, nokta veya alt çizgi.';

  @override
  String get enterUsername =>
      'Harfle başlayan, 3–30 harf, rakam, nokta veya alt çizgiden oluşan bir kullanıcı adı seçin.';

  @override
  String get signInIntroPasswordStudio => 'Şifrenizle giriş yapın.';

  @override
  String get forgotPasswordTitle => 'Şifrenizi mi unuttunuz?';

  @override
  String get forgotPasswordIntro =>
      'Hesabınızdaki e-posta adresini veya telefon numarasını girin. Yeni bir şifre belirlemeniz için size bir kod göndereceğiz.';

  @override
  String get newPasswordTitle => 'Yeni bir şifre seçin';

  @override
  String get newPassword => 'Yeni şifre';

  @override
  String get confirmPassword => 'Şifreyi tekrar yazın';

  @override
  String get passwordsDontMatch => 'Şifreler eşleşmiyor.';

  @override
  String get saveAndSignIn => 'Kaydet ve giriş yap';

  @override
  String get signInWithCodeInstead => 'Bunun yerine kodla giriş yap';

  @override
  String get signInWithPasswordInstead => 'Şifrenizle giriş yapın';

  @override
  String get createAnAccount => 'Hesap oluştur';

  @override
  String get newHereQuestion => 'Yeni misiniz?';

  @override
  String get createAccountIntroCode =>
      'Telefon numaranızı veya e-posta adresinizi doğrulamak için size bir kod göndereceğiz, ardından şifrenizi seçersiniz.';

  @override
  String get changePassword => 'Şifreyi değiştir';

  @override
  String get currentPassword => 'Mevcut şifre';

  @override
  String get enterCurrentPassword => 'Mevcut şifrenizi girin.';

  @override
  String get passwordChanged =>
      'Şifreniz değiştirildi. Diğer telefonlarınızda oturum kapatıldı.';

  @override
  String get showPassword => 'Şifreyi göster';

  @override
  String get hidePassword => 'Şifreyi gizle';

  @override
  String newPasswordIntro(int min) {
    return 'En az $min karakter kullanın. Diğer telefonlarınızda oturum kapatılacak.';
  }

  @override
  String passwordTooShort(int min) {
    return 'En az $min karakter';
  }

  @override
  String get accountMemberCard => 'Üyelik kartı';

  @override
  String accountPointsWorth(String value) {
    return 'Değeri $value';
  }

  @override
  String accountPointsToUse(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count puan daha topladığınızda kullanabilirsiniz',
    );
    return '$_temp0';
  }

  @override
  String studioGreetingMorning(String name) {
    return 'Günaydın $name';
  }

  @override
  String studioGreetingEvening(String name) {
    return 'İyi akşamlar $name';
  }

  @override
  String get studioGreetingMorningAlone => 'Günaydın';

  @override
  String get studioGreetingEveningAlone => 'İyi akşamlar';

  @override
  String learningLessonOf(int current, int total) {
    return 'Devam ediyor · $total dersten $current.';
  }

  @override
  String learningMinutesLeft(int minutes) {
    return '$minutes dk kaldı';
  }

  @override
  String get learningStreakTitle => 'Öğrenme serisi';

  @override
  String learningStreakDays(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'gün',
    );
    return '$_temp0';
  }

  @override
  String get learningLiveTitle => 'Canlı ders';

  @override
  String learningLiveNow(String time) {
    return 'Şimdi · $time';
  }

  @override
  String learningLiveInMinutes(int minutes, String time) {
    return '$minutes dk sonra · $time';
  }

  @override
  String learningLiveInHours(int hours, String time) {
    return '$hours sa sonra · $time';
  }

  @override
  String learningLiveOn(String day, String time) {
    return '$day · $time';
  }

  @override
  String get learningWeekTitle => 'Bu hafta';

  @override
  String learningWeekUp(int percent) {
    return 'Geçen haftaya göre +%$percent';
  }

  @override
  String learningWeekDown(int percent) {
    return 'Geçen haftaya göre −%$percent';
  }

  @override
  String learningHoursMinutes(int hours, int minutes) {
    return '$hours sa $minutes dk';
  }

  @override
  String learningMinutesOnly(int minutes) {
    return '$minutes dk';
  }

  @override
  String learningLessonShort(int current, int total) {
    return '$total dersten $current.';
  }

  @override
  String learningLiveAt(String time) {
    return 'CANLI · $time';
  }

  @override
  String get learningLiveNowShort => 'ŞİMDİ CANLI';

  @override
  String get learningStreakShort => 'Seri';

  @override
  String itemRating(String rating) {
    return '5 üzerinden $rating puan';
  }

  @override
  String get exploreSearchHint => 'Kurs, beceri veya öğretmen';

  @override
  String get freeCourses => 'Ücretsiz';

  @override
  String get courseBadgeNew => 'Yeni';

  @override
  String get courseBadgeBestseller => 'Çok satan';

  @override
  String get certifiedCertificate => 'Onaylı sertifika';

  @override
  String get aboutCourse => 'Kurs hakkında';

  @override
  String get courseQuestions => 'Sorular';

  @override
  String saveShare(int percent) {
    return '%$percent tasarruf';
  }

  @override
  String get joinNow => 'Hemen katıl';

  @override
  String lessonsDoneOf(int done, int total) {
    return '$total dersten $done';
  }

  @override
  String certificatesCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count sertifika',
    );
    return '$_temp0';
  }

  @override
  String get certificatesReady => 'İndirmeye hazır';

  @override
  String get myCoursesLearning => 'Öğreniliyor';

  @override
  String get myCoursesFinished => 'Tamamlanan';

  @override
  String get myCoursesSaved => 'Kaydedilenler';

  @override
  String statCourses(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'kurs',
    );
    return '$_temp0';
  }

  @override
  String statCertificates(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'sertifika',
    );
    return '$_temp0';
  }

  @override
  String statHours(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'saat',
    );
    return '$_temp0';
  }

  @override
  String get darkModeSwitch => 'Koyu mod';

  @override
  String get lessonFiles => 'Dosyalar';

  @override
  String get lessonOverview => 'Anlatım';

  @override
  String get upNext => 'Sıradaki';

  @override
  String get quizOpensAfter => 'Bu dersten sonra açılır';

  @override
  String get signInPhoneTitle => 'Telefonla giriş';

  @override
  String get signInEmailTitle => 'E-postayla giriş';

  @override
  String get signInCodeNote => 'Giriş için bir kod göndeririz, şifre gerekmez.';

  @override
  String get newAccountShort => 'Yeni hesap';

  @override
  String get signInCodeShort => 'Kod';

  @override
  String get emailShort => 'E-posta';

  @override
  String get verificationCodeTitle => 'Doğrulama kodu';

  @override
  String codeSentDigits(int count, String number) {
    return '$number numarasına $count haneli bir kod gönderdik';
  }

  @override
  String get didntGetCode => 'Gelmedi mi?';

  @override
  String get resendCode => 'Yeniden gönder';

  @override
  String get confirmAndSignIn => 'Onayla ve giriş yap';

  @override
  String get courseCartTitle => 'Sepet';

  @override
  String courseCartCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count kurs',
    );
    return '$_temp0';
  }

  @override
  String get courseCartEmpty => 'Seçtiğin kurslar burada görünür.';

  @override
  String get subtotalShort => 'Ara toplam';

  @override
  String payAmountSecurely(String amount) {
    return '$amount güvenle öde';
  }

  @override
  String get cardAtCheckout => 'Kartın güvenli ödeme sayfasında girilir';

  @override
  String get chooseCard => 'Bir kart seç';

  @override
  String get anotherCard => 'Ödeme sayfasında başka bir kart';

  @override
  String get webPageMediaRefused =>
      'Bu sayfanın kullanabilmesi için telefonunuzun ayarlarından kameraya ve mikrofona izin verin.';

  @override
  String get launchWelcome => 'Hoş geldiniz';

  @override
  String liveOrderPlaced(String place) {
    return 'Siparişiniz iletildi: $place';
  }

  @override
  String liveOrderCooking(String place, String dish) {
    return '$place $dish siparişinizi hazırlıyor';
  }

  @override
  String liveOrderReady(String dish) {
    return '$dish siparişiniz kuryeyi bekliyor';
  }

  @override
  String liveOrderOnTheWay(String dish) {
    return '$dish siparişiniz yolda';
  }

  @override
  String liveOrderPicking(String place) {
    return '$place siparişinizi hazırlıyor';
  }

  @override
  String liveMarketReady(String place) {
    return '$place siparişiniz hazır';
  }

  @override
  String liveMarketOnTheWay(String place) {
    return '$place siparişiniz yolda';
  }

  @override
  String get liveOrderMin => 'dk';

  @override
  String marketMinutes(String min) {
    return '$min dk';
  }

  @override
  String studioTrackWaiting(String reference) {
    return '$reference kurye bekliyor';
  }

  @override
  String studioTrackAssigned(String reference) {
    return '$reference kuryesine verildi';
  }

  @override
  String studioTrackPickedUp(String reference) {
    return '$reference alındı';
  }

  @override
  String studioTrackOnTheWay(String reference) {
    return '$reference yolda';
  }

  @override
  String studioTrackBringing(String courier, String place) {
    return '$courier, $place adresine getiriyor';
  }

  @override
  String studioTrackTo(String place) {
    return '$place adresine';
  }

  @override
  String get studioTrackButton => 'Takip et';

  @override
  String studioRideArriving(int minutes) {
    return '$minutes dk içinde geliyor';
  }

  @override
  String get studioRideComing => 'Sürücünüz geliyor';

  @override
  String get studioRideHere => 'Sürücünüz geldi';

  @override
  String studioRideOnBoard(String place) {
    return '$place yolunda';
  }

  @override
  String get studioRideSearching => 'Sürücünüz aranıyor';

  @override
  String studioRideCall(String name) {
    return 'Ara: $name';
  }

  @override
  String studioSchoolMorning(String name) {
    return 'Günaydın,\n$name ve ailesi';
  }

  @override
  String studioSchoolEvening(String name) {
    return 'İyi akşamlar,\n$name ve ailesi';
  }

  @override
  String studioSchoolCheckedIn(String name, String time) {
    return '$name okulda · giriş $time';
  }

  @override
  String studioSchoolLeft(String name, String time) {
    return '$name okuldan çıktı · $time';
  }

  @override
  String studioSchoolNotYet(String name) {
    return '$name henüz okula gelmedi';
  }

  @override
  String studioSchoolAway(String name) {
    return '$name bugün okulda değil';
  }

  @override
  String get studioSchoolOnTime => 'Zamanında · kapı';

  @override
  String get studioSchoolLate => 'Geç · kapı';

  @override
  String studioSchoolNow(String subject, String teacher) {
    return 'Şimdi · $teacher ile $subject';
  }

  @override
  String studioSchoolNowAlone(String subject) {
    return 'Şimdi · $subject';
  }

  @override
  String studioSchoolNext(String subject, String time) {
    return 'Sonra: $subject · $time';
  }

  @override
  String studioSchoolFirst(String subject, String time) {
    return 'İlk ders: $subject · $time';
  }

  @override
  String get studioSchoolLastLesson => 'Günün son dersi';

  @override
  String get studioSchoolLessonsOver => 'Bugünün dersleri bitti';

  @override
  String studioSchoolLessonsEnded(String time) {
    return 'Son ders bitti · $time';
  }

  @override
  String studioSchoolBusLeaves(String time) {
    return 'Eve dönüş servisi · $time';
  }

  @override
  String studioSchoolBusComing(String minutes) {
    return 'Servis yolda · $minutes dk';
  }

  @override
  String studioSchoolBusRoute(String route, String stop) {
    return '$route · $stop durağı';
  }

  @override
  String studioSchoolOnBus(String name) {
    return '$name serviste';
  }

  @override
  String get studioSchoolFollowBus => 'Servisi takip et';

  @override
  String get studioSchoolMinutes => 'dk';

  @override
  String get studioSchoolDayOff => 'Bugün okul yok';

  @override
  String get travelTabExplore => 'Keşfet';

  @override
  String get travelTabStays => 'Konaklama';

  @override
  String get travelTabFlights => 'Uçuşlar';

  @override
  String get travelTabTrips => 'Seyahatler';

  @override
  String get travelTabSaved => 'Kaydedilenler';

  @override
  String get travelTabBookings => 'Rezervasyonlar';

  @override
  String get travelTabAlerts => 'Alarmlar';

  @override
  String get travelTabSearch => 'Ara';

  @override
  String get travelTabHelp => 'Yardım';

  @override
  String get travelMorning => 'Günaydın';

  @override
  String get travelAfternoon => 'Tünaydın';

  @override
  String get travelEvening => 'İyi akşamlar';

  @override
  String travelGreeting(String part, String name) {
    return '$part, $name';
  }

  @override
  String get travelExploreTitle => 'Bir sonraki hikâye nerede başlıyor?';

  @override
  String get travelHeroPhoto => 'Gidilecek bir yer';

  @override
  String get travelStayFlight => 'Konaklama + Uçuş';

  @override
  String get travelFrom => 'Nereden';

  @override
  String get travelTo => 'Nereye';

  @override
  String get travelWhereTo => 'Nereye?';

  @override
  String get travelAnywhere => 'Her yer';

  @override
  String get travelDates => 'Tarihler';

  @override
  String travelDatesNights(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Tarihler · $count gece',
    );
    return '$_temp0';
  }

  @override
  String get travelTravellers => 'Yolcular';

  @override
  String get travelGuestsLabel => 'Misafirler';

  @override
  String get travelRoomsLabel => 'Odalar';

  @override
  String get travelTravellersLabel => 'Yolcular';

  @override
  String get travelPeopleLabel => 'Kişiler';

  @override
  String get travelNightsLabel => 'Geceler';

  @override
  String get travelFindTrip => 'Seyahatimi bul';

  @override
  String get travelSearchStays => 'Konaklama ara';

  @override
  String get travelSearchFlights => 'Uçuş ara';

  @override
  String get travelTogether => 'Uçuş + otel bir arada';

  @override
  String get travelOneBooking => 'tek rezervasyon, tek fiyat';

  @override
  String get travelTrending => 'Bu ayın gözdeleri';

  @override
  String get travelSeeAll => 'Tümünü gör';

  @override
  String travelTripFrom(String price) {
    return 'Konaklama + uçuş, en az $price';
  }

  @override
  String travelNightFrom(String price) {
    return 'Konaklama gecelik en az $price';
  }

  @override
  String travelHotelsCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count otel',
    );
    return '$_temp0';
  }

  @override
  String travelAlertDropped(String route, String amount) {
    return '$route fiyatı $amount düştü';
  }

  @override
  String travelAlertNow(String price) {
    return 'Alarmınız · şu an en düşük $price';
  }

  @override
  String get travelPriceAlerts => 'Fiyat alarmları';

  @override
  String get travelMember => 'Üye';

  @override
  String travelMemberPrices(int percent) {
    return 'Üye fiyatları · −%$percent';
  }

  @override
  String travelMemberOff(int percent) {
    return 'Üye fiyatı · −%$percent';
  }

  @override
  String get travelMemberPrice => 'Üye fiyatı';

  @override
  String get travelStaysTitle => 'Unutulmaz bir yerde';

  @override
  String get travelStaysTitleEnd => 'konaklayın.';

  @override
  String get travelFlightsTitle => 'Bütün gökyüzü,';

  @override
  String get travelFlightsTitleEnd => 'tek aramada.';

  @override
  String get travelAll => 'Tümü';

  @override
  String travelFeaturedIn(String city) {
    return 'Öne çıkan · $city';
  }

  @override
  String travelPerNight(String price) {
    return '$price / gece';
  }

  @override
  String get travelReturn => 'Gidiş-dönüş';

  @override
  String get travelOneWay => 'Tek yön';

  @override
  String get travelDepart => 'Gidiş';

  @override
  String get travelSwap => 'Değiştir';

  @override
  String get travelDirectOnly => 'Yalnızca aktarmasız';

  @override
  String travelAdults(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count yetişkin',
    );
    return '$_temp0';
  }

  @override
  String travelAdultsEconomy(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count yetişkin · Ekonomi',
    );
    return '$_temp0';
  }

  @override
  String travelGuests(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count misafir',
    );
    return '$_temp0';
  }

  @override
  String travelRooms(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count oda',
    );
    return '$_temp0';
  }

  @override
  String travelGuestsRooms(int guests, int rooms) {
    String _temp0 = intl.Intl.pluralLogic(
      rooms,
      locale: localeName,
      other: '$guests · $rooms oda',
    );
    return '$_temp0';
  }

  @override
  String travelPeople(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count kişi',
    );
    return '$_temp0';
  }

  @override
  String travelTravellersCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count yolcu',
    );
    return '$_temp0';
  }

  @override
  String travelNights(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count gece',
    );
    return '$_temp0';
  }

  @override
  String get travelPickDates => 'Fiyatları görmek için tarihlerinizi seçin.';

  @override
  String get travelLess => 'Azalt';

  @override
  String get travelMore => 'Artır';

  @override
  String get travelDone => 'Tamam';

  @override
  String get travelChoose => 'Seçin';

  @override
  String get travelSearchPlaces => 'Şehir veya havalimanı';

  @override
  String get travelNoPlaces => 'Eşleşen bir sonuç yok. Başka bir ad deneyin.';

  @override
  String get travelAmenityPool => 'Havuz';

  @override
  String get travelAmenitySpa => 'Spa';

  @override
  String get travelAmenityWifi => 'Ücretsiz Wi-Fi';

  @override
  String get travelAmenityBreakfast => 'Kahvaltı';

  @override
  String get travelAmenityShuttle => 'Havalimanı servisi';

  @override
  String get travelAmenityGym => 'Spor salonu';

  @override
  String get travelAmenityParking => 'Otopark';

  @override
  String get travelAmenityBeach => 'Plaj';

  @override
  String get travelAmenityRestaurant => 'Restoran';

  @override
  String get travelAmenityBar => 'Bar';

  @override
  String get travelAmenityAirConditioning => 'Klima';

  @override
  String get travelAmenityFamily => 'Aile odaları';

  @override
  String get travelAmenityPets => 'Evcil hayvan kabul edilir';

  @override
  String get travelAmenityAccessible => 'Erişilebilir';

  @override
  String get travelAmenityKitchen => 'Mutfak';

  @override
  String get travelAmenityView => 'Manzara';

  @override
  String get travelKindResort => 'Tatil köyü';

  @override
  String get travelKindBoutique => 'Butik otel';

  @override
  String get travelKindApartments => 'Daireler';

  @override
  String get travelKindVilla => 'Villa';

  @override
  String get travelKindHostel => 'Hostel';

  @override
  String get travelKindGuesthouse => 'Pansiyon';

  @override
  String get travelKindHotel => 'Otel';

  @override
  String get travelBoardBreakfast => 'Kahvaltı dahil';

  @override
  String get travelBoardHalf => 'Yarım pansiyon';

  @override
  String get travelBoardFull => 'Tam pansiyon';

  @override
  String get travelBoardAll => 'Her şey dahil';

  @override
  String get travelBoardRoomOnly => 'Yalnızca oda';

  @override
  String get travelStatusOnTime => 'Zamanında';

  @override
  String get travelStatusDelayed => 'Rötarlı';

  @override
  String get travelStatusBoarding => 'Biniş başladı';

  @override
  String get travelStatusDeparted => 'Kalktı';

  @override
  String get travelStatusLanded => 'İndi';

  @override
  String get travelStatusCancelled => 'İptal edildi';

  @override
  String get travelStatusScheduled => 'Planlandı';

  @override
  String get travelRequestLate => 'Geç varış';

  @override
  String get travelRequestEarly => 'Erken varış';

  @override
  String get travelRequestHighFloor => 'Yüksek kat';

  @override
  String get travelRequestQuiet => 'Sessiz oda';

  @override
  String get travelRequestPickup => 'Havalimanından karşılama';

  @override
  String get travelRequestTwin => 'İki ayrı yatak';

  @override
  String get travelRequestAccessible => 'Erişilebilir oda';

  @override
  String travelLineNights(int count, String unit) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count gece × $unit',
    );
    return '$_temp0';
  }

  @override
  String travelLineFare(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Ücret · $count yolcu',
    );
    return '$_temp0';
  }

  @override
  String get travelLineSeats => 'Koltuklar';

  @override
  String travelLineBags(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count ek bagaj',
    );
    return '$_temp0';
  }

  @override
  String travelLineMeals(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count yemek',
    );
    return '$_temp0';
  }

  @override
  String get travelLineTransfer => 'Havalimanı transferi';

  @override
  String get travelLineTaxes => 'Vergi ve harçlar';

  @override
  String get travelLineMember => 'Üye indirimi';

  @override
  String get travelLineBundle => 'Konaklama + uçuş indirimi';

  @override
  String get travelLineChangeFee => 'Değişiklik ücreti';

  @override
  String get travelSaveHotel => 'Kaydet';

  @override
  String get travelUnsave => 'Kaydedilenlerden çıkar';

  @override
  String get travelScoreExceptional => 'Olağanüstü';

  @override
  String get travelScoreSuperb => 'Harika';

  @override
  String get travelScoreVeryGood => 'Çok iyi';

  @override
  String get travelScoreGood => 'İyi';

  @override
  String get travelScorePleasant => 'Hoş';

  @override
  String travelReviews(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count değerlendirme',
    );
    return '$_temp0';
  }

  @override
  String travelStars(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count yıldız',
    );
    return '$_temp0';
  }

  @override
  String get travelFreeCancellation => 'Ücretsiz iptal';

  @override
  String travelNightsTaxes(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count gece, vergiler dahil',
    );
    return '$_temp0';
  }

  @override
  String travelNightsAtHotel(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count gece · otelde ödeme',
    );
    return '$_temp0';
  }

  @override
  String get travelANight => 'gecelik';

  @override
  String travelStaysCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count konaklama',
    );
    return '$_temp0';
  }

  @override
  String travelSortedBy(String sort) {
    return 'sıralama: $sort';
  }

  @override
  String get travelSort => 'Sırala';

  @override
  String get travelSortRecommended => 'Önerilen';

  @override
  String get travelSortPrice => 'En düşük fiyat';

  @override
  String get travelSortScore => 'Misafir puanı';

  @override
  String get travelSortStars => 'Yıldız';

  @override
  String get travelSuperbPlus => 'Harika 9+';

  @override
  String get travelShowMap => 'Harita';

  @override
  String get travelBackToList => 'Liste';

  @override
  String travelMapCount(int count, int nights) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count konaklama · $nights gecelik toplam',
    );
    return '$_temp0';
  }

  @override
  String travelPinNights(String price, int nights) {
    String _temp0 = intl.Intl.pluralLogic(
      nights,
      locale: localeName,
      other: '$price · $nights gece',
    );
    return '$_temp0';
  }

  @override
  String get travelView => 'Gör';

  @override
  String travelPhotosCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count fotoğraf',
    );
    return '$_temp0';
  }

  @override
  String travelQuoteBy(String name, String stayed) {
    return '$name · $stayed konakladı';
  }

  @override
  String get travelOverall => 'Genel';

  @override
  String get travelScoreStaff => 'Personel';

  @override
  String get travelScoreClean => 'Temizlik';

  @override
  String get travelScoreLocation => 'Konum';

  @override
  String get travelScoreValue => 'Fiyat/performans';

  @override
  String travelCheckInOut(String checkIn, String checkOut) {
    return 'Giriş: $checkIn · Çıkış: $checkOut';
  }

  @override
  String get travelChooseRoom => 'Oda seçin';

  @override
  String get travelChooseYourRoom => 'Odanızı seçin';

  @override
  String get travelFromANight => 'gecelik, başlayan';

  @override
  String travelSleeps(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count kişilik',
    );
    return '$_temp0';
  }

  @override
  String travelLeftAtPrice(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Bu fiyattan $count oda kaldı',
    );
    return '$_temp0';
  }

  @override
  String get travelMostChosen => 'En çok tercih edilen';

  @override
  String get travelSoldOut => 'Tarihleriniz için dolu';

  @override
  String get travelNoRooms => 'Bu tarihler için açık oda yok.';

  @override
  String get travelNonRefundable => 'İade edilemez';

  @override
  String travelFreeCancelUntil(String day) {
    return '$day tarihine kadar ücretsiz iptal';
  }

  @override
  String get travelPayNowOrAtHotel => 'Şimdi veya otelde ödeyin';

  @override
  String get travelPayAtHotel => 'Otelde öde';

  @override
  String get travelPayNow => 'Şimdi öde';

  @override
  String get travelReserve => 'Rezerve et';

  @override
  String get travelTotalPrice => 'Toplam fiyat';

  @override
  String get travelNoStays => 'Konaklama bulunamadı';

  @override
  String get travelNoStaysText => 'Başka tarihler veya daha az filtre deneyin.';

  @override
  String get travelNoSaved => 'Henüz kaydedilen yok';

  @override
  String get travelNoSavedText =>
      'Bir konaklamayı burada tutmak için kalbe dokunun.';

  @override
  String get travelSavedSignIn =>
      'Kaydettiğiniz konaklamaları görmek için giriş yapın';

  @override
  String get travelSavedSignInText =>
      'Kaydettiğiniz konaklamalar her telefonda sizinle.';

  @override
  String get travelMessageHotel => 'Otele mesaj gönder';

  @override
  String get travelDirect => 'Aktarmasız';

  @override
  String travelStops(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count aktarma',
    );
    return '$_temp0';
  }

  @override
  String travelStopsVia(int count, String via) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count aktarma · $via',
    );
    return '$_temp0';
  }

  @override
  String travelViaTime(String via, String time) {
    return '$via aktarmalı · $time';
  }

  @override
  String travelDuration(int hours, String minutes) {
    return '$hours sa $minutes dk';
  }

  @override
  String travelBothWays(String stops) {
    return 'her iki yönde $stops';
  }

  @override
  String get travelCalendar => 'Takvim';

  @override
  String get travelPriceGraph => 'Fiyat grafiği';

  @override
  String travelReturnPricesFor(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count kişi için gidiş-dönüş fiyatları · Ekonomi',
    );
    return '$_temp0';
  }

  @override
  String travelOneWayPricesFor(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count kişi için tek yön fiyatları · Ekonomi',
    );
    return '$_temp0';
  }

  @override
  String get travelPreviousMonth => 'Önceki ay';

  @override
  String get travelNextMonth => 'Sonraki ay';

  @override
  String get travelLowest => 'En düşük';

  @override
  String get travelAverage => 'Ortalama';

  @override
  String get travelHigher => 'Daha yüksek';

  @override
  String travelLeaveInstead(String day, String saving) {
    return 'Bunun yerine $day günü gidin, $saving tasarruf edin';
  }

  @override
  String travelSameNights(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Aynı $count gece',
    );
    return '$_temp0';
  }

  @override
  String travelFromPerPerson(String price) {
    return 'kişi başı en az $price';
  }

  @override
  String get travelShowFlights => 'Uçuşları göster';

  @override
  String get travelNoFlightsMonth => 'Bu ay uçuş yok';

  @override
  String get travelPricesAre => 'Tarihleriniz için fiyatlar';

  @override
  String get travelLow => 'düşük';

  @override
  String get travelHigh => 'yüksek';

  @override
  String get travelTypical => 'normal';

  @override
  String get travelForYourDates => 'seviyede';

  @override
  String travelUsually(String from, String to) {
    return 'Bu tarihler için genellikle $from–$to';
  }

  @override
  String get travelBest => 'En iyi';

  @override
  String get travelCheapest => 'En ucuz';

  @override
  String get travelFastest => 'En hızlı';

  @override
  String get travelTrack => 'Takip et';

  @override
  String get travelTracking => 'Fiyat düştüğünde size haber vereceğiz.';

  @override
  String get travelSignInToWatch => 'Fiyatları takip etmek için giriş yapın.';

  @override
  String get travelPerPerson => 'kişi başı';

  @override
  String get travelPerPersonReturn => 'kişi başı, gidiş-dönüş';

  @override
  String get travelFreeChanges => 'Ücretsiz değişiklik';

  @override
  String get travelCabinOnly => 'Yalnızca kabin bagajı';

  @override
  String travelCabinBag(int kg) {
    return 'Kabin + $kg kg bagaj';
  }

  @override
  String get travelNoFlights => 'Uçuş bulunamadı';

  @override
  String get travelNoFlightsText =>
      'Başka tarihler veya başka bir havalimanı deneyin.';

  @override
  String get travelOut => 'Gidiş';

  @override
  String get travelWifi => 'Wi-Fi';

  @override
  String get travelMeal => 'Yemek';

  @override
  String travelTerminal(String terminal) {
    return 'Terminal $terminal';
  }

  @override
  String get travelChooseFare => 'Tarifenizi seçin';

  @override
  String get travelBestValue => 'En iyi değer';

  @override
  String travelSeatsLeft(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count koltuk kaldı',
    );
    return '$_temp0';
  }

  @override
  String travelCabinKg(int kg) {
    return '$kg kg kabin bagajı';
  }

  @override
  String travelBagsKg(int count, int kg) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count kayıtlı bagaj · her biri $kg kg',
    );
    return '$_temp0';
  }

  @override
  String get travelNoCheckedBag => 'Kayıtlı bagaj yok';

  @override
  String travelChangeFor(String fee) {
    return '$fee karşılığında değişiklik';
  }

  @override
  String get travelNoChanges => 'Değişiklik yapılamaz';

  @override
  String get travelFullRefund => 'Tam iade';

  @override
  String get travelRefundAtFee => 'Ücret karşılığında iade';

  @override
  String get travelNoRefund => 'İade yok';

  @override
  String get travelAnySeat => 'Her koltuk dahil';

  @override
  String get travelStandardSeat => 'Standart koltuk dahil';

  @override
  String get travelSeatAtFee => 'Ücretli koltuk';

  @override
  String travelFareTravellers(String fare, int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$fare · $count yolcu',
    );
    return '$_temp0';
  }

  @override
  String get travelChooseSeats => 'Koltuk seçin';

  @override
  String get travelContinue => 'Devam';

  @override
  String get travelChooseFlightFirst => 'Önce bir uçuş seçin';

  @override
  String travelSeatsOn(String route) {
    return 'Koltuklar · $route';
  }

  @override
  String get travelSeatsAtAirport =>
      'Bu uçuşta koltuklar havalimanında verilir';

  @override
  String get travelFree => 'Boş';

  @override
  String get travelTaken => 'Dolu';

  @override
  String travelExtraLegroom(String price) {
    return 'Ekstra bacak mesafesi · $price';
  }

  @override
  String travelSeatTaken(String id) {
    return '$id, dolu';
  }

  @override
  String travelSeatExtra(String id) {
    return '$id, ekstra bacak mesafesi';
  }

  @override
  String travelSeatFee(String price) {
    return 'Bu tarifede koltuk seçimi $price';
  }

  @override
  String get travelSeatsNext =>
      'Bunu atlayabilirsiniz: koltuklar check-in\'de verilir.';

  @override
  String get travelBagsMeals => 'Bagaj ve yemek';

  @override
  String get travelBagsMealsText => 'Şimdi ekleyin, havalimanından daha uygun.';

  @override
  String get travelExtraBags => 'Ek kayıtlı bagaj';

  @override
  String travelExtraBagsText(int legs) {
    String _temp0 = intl.Intl.pluralLogic(
      legs,
      locale: localeName,
      other: 'Her uçuş için, bagaj başına',
    );
    return '$_temp0';
  }

  @override
  String get travelMeals => 'Yemekler';

  @override
  String travelMealsText(int legs) {
    String _temp0 = intl.Intl.pluralLogic(
      legs,
      locale: localeName,
      other: 'Her uçuşta sıcak yemek',
    );
    return '$_temp0';
  }

  @override
  String get travelAtAirport => 'Havalimanında';

  @override
  String get travelNoTripFlight =>
      'Bu tarihlerde uçuş yok. Başka tarihler deneyin.';

  @override
  String get travelNoTripStay => 'Bu tarihlerde o şehirde açık konaklama yok.';

  @override
  String get travelWatchTrip => 'Bu seyahatin fiyatını takip et';

  @override
  String get travelOnePrice => 'Tek fiyat';

  @override
  String travelOnePriceText(int count, int nights) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count yolcu · uçuşlar, $nights gecelik konaklama ve vergiler',
    );
    return '$_temp0';
  }

  @override
  String travelSave(String amount) {
    return '$amount tasarruf';
  }

  @override
  String get travelChange => 'Değiştir';

  @override
  String travelBagIncluded(int kg) {
    return '$kg kg bagaj dahil';
  }

  @override
  String get travelStay => 'Konaklama';

  @override
  String get travelTransfer => 'Havalimanı transferi';

  @override
  String travelTotalFor(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count yolcu için toplam',
    );
    return '$_temp0';
  }

  @override
  String get travelReserveTrip => 'Seyahati rezerve et';

  @override
  String get travelConfirmPay => 'Onayla ve öde';

  @override
  String get travelSecureCheckout => 'Güvenli ödeme';

  @override
  String get travelGuest => 'Misafir';

  @override
  String get travelTravellersAsPassport => 'Yolcular, pasaporttaki gibi';

  @override
  String get travelSavedTraveller => 'Kayıtlı';

  @override
  String travelFirstName(int n) {
    return 'Ad ($n. yolcu)';
  }

  @override
  String get travelLastName => 'Soyadı';

  @override
  String get travelNamesNeeded => 'Her yolcunun adını girin.';

  @override
  String get travelAtHotelText => 'Şimdi ödeme yok. Otelde ödersiniz.';

  @override
  String get travelPayNowText =>
      'Bir sonraki güvenli ödeme sayfasında ödersiniz.';

  @override
  String get travelConfirmAtHotel => 'Rezervasyonu onayla';

  @override
  String travelConfirmAndPay(String total) {
    return 'Onayla ve öde: $total';
  }

  @override
  String get travelTotal => 'Toplam';

  @override
  String travelFreeCancelUntilHotel(String day) {
    return '$day tarihine kadar ücretsiz iptal · tam iade';
  }

  @override
  String get travelBooked => 'Rezervasyon tamam. İyi yolculuklar!';

  @override
  String get travelTripsSignIn => 'Seyahatlerinizi görmek için giriş yapın';

  @override
  String get travelBookingsSignIn =>
      'Rezervasyonlarınızı görmek için giriş yapın';

  @override
  String get travelTripsSignInText =>
      'Rezervasyonlarınız, biniş kartlarınız ve değişiklikler tek yerde.';

  @override
  String get travelNoTrips => 'Henüz seyahat yok';

  @override
  String get travelNoTripsText =>
      'Rezervasyon yaptığınızda seyahatiniz burada görünür.';

  @override
  String get travelAwaitingPayment => 'Ödeme bekleniyor';

  @override
  String get travelCancelled => 'İptal edildi';

  @override
  String get travelCompleted => 'Tamamlandı';

  @override
  String get travelConfirmed => 'Onaylandı';

  @override
  String get travelCheckIn => 'Giriş';

  @override
  String get travelBack => 'Geri';

  @override
  String travelTripsUpcoming(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Sıradaki seyahatiniz · $count yaklaşan',
      one: 'Sıradaki seyahatiniz',
    );
    return '$_temp0';
  }

  @override
  String get travelManage => 'Rezervasyonu yönet';

  @override
  String travelStartsIn(int days, int hours) {
    String _temp0 = intl.Intl.pluralLogic(
      days,
      locale: localeName,
      other: '$days gün $hours saat sonra başlıyor',
      zero: '$hours saat sonra başlıyor',
    );
    return '$_temp0';
  }

  @override
  String travelPayDue(String amount) {
    return '$amount öde';
  }

  @override
  String get travelReviewStay => 'Konaklamanızı değerlendirin';

  @override
  String get travelTerminalLabel => 'Terminal';

  @override
  String get travelGate => 'Kapı';

  @override
  String get travelSeatsLabel => 'Koltuklar';

  @override
  String get travelBoards => 'Biniş';

  @override
  String get travelBoardingPasses => 'Biniş kartları';

  @override
  String get travelPassesLater => 'Uçuştan 48 saat önce açılır.';

  @override
  String travelPassOf(int n, int total) {
    return '$n / $total';
  }

  @override
  String travelGateStatus(String gate, String status) {
    return 'Kapı $gate · $status';
  }

  @override
  String get travelSeat => 'Koltuk';

  @override
  String get travelGroup => 'Grup';

  @override
  String get travelPassenger => 'Yolcu';

  @override
  String get travelClass => 'Tarife';

  @override
  String get travelPassCode => 'Biniş kartı kodu';

  @override
  String get travelWorksOffline => 'Çevrimdışı çalışır';

  @override
  String get travelKeptOffline =>
      'Bu telefonda saklandı: bağlantı olmadan da görünür.';

  @override
  String get travelChangeSeat => 'Koltuk değiştir';

  @override
  String travelPaid(String amount) {
    return 'Ödenen: $amount';
  }

  @override
  String travelDue(String amount) {
    return 'Ödenecek: $amount';
  }

  @override
  String travelRefund(String amount) {
    return 'İade: $amount';
  }

  @override
  String get travelChangeDates => 'Tarihleri değiştir';

  @override
  String get travelChangeDatesText => 'Yeni tarihlerde boşsa aynı oda.';

  @override
  String get travelChanged => 'Rezervasyonunuz değiştirildi.';

  @override
  String travelChangeSeatOn(String number) {
    return '$number uçuşunda koltuk değiştir';
  }

  @override
  String travelSeatsOf(String seats) {
    return 'Koltuklar: $seats';
  }

  @override
  String get travelCancelTitle => 'Bu rezervasyon iptal edilsin mi?';

  @override
  String get travelCancelNoRefund => 'Bu rezervasyonda iade yapılmaz.';

  @override
  String travelCancelRefund(String amount) {
    return '$amount iade edilecek.';
  }

  @override
  String get travelCancelBooking => 'Rezervasyonu iptal et';

  @override
  String get travelCancelledDone => 'Rezervasyonunuz iptal edildi.';

  @override
  String travelCancelledRefund(String amount) {
    return 'İptal edildi · $amount iade edildi';
  }

  @override
  String travelTravellerN(int n) {
    return '$n. yolcu';
  }

  @override
  String get travelTripCouple => 'Çift';

  @override
  String get travelTripFamily => 'Aile';

  @override
  String get travelTripFriends => 'Arkadaşlar';

  @override
  String get travelTripSolo => 'Tek başına';

  @override
  String get travelTripBusiness => 'İş';

  @override
  String get travelReviewWords => 'Diğer misafirler için birkaç söz';

  @override
  String get travelSendReview => 'Değerlendirmeyi gönder';

  @override
  String get travelThanksReview => 'Değerlendirmeniz için teşekkürler.';

  @override
  String get travelAlertsSignIn => 'Fiyatları takip etmek için giriş yapın';

  @override
  String get travelAlertsSignInText =>
      'Seçtiğiniz rotaları izler, fiyat düştüğünde size haber veririz.';

  @override
  String get travelAlertsEyebrow => 'Biz izleriz, siz dinlenin';

  @override
  String get travelNewAlert => 'Yeni';

  @override
  String get travelNoAlerts => 'Henüz fiyat alarmı yok';

  @override
  String get travelNoAlertsText =>
      'Bir rotayı takip edin, ucuzladığında haber verelim.';

  @override
  String travelAnywhereUnder(String price) {
    return '$price altında her yer';
  }

  @override
  String travelStayAndFlightTo(String city) {
    return '$city · konaklama + uçuş';
  }

  @override
  String travelFromCity(String city) {
    return 'Kalkış: $city';
  }

  @override
  String get travelAnyDates => 'herhangi bir tarih';

  @override
  String travelAnyDatesIn(String month) {
    return '$month içinde herhangi bir tarih';
  }

  @override
  String travelChangeSince(String change) {
    return 'şu ana kadar $change';
  }

  @override
  String get travelNothingOnSale => 'Şu anda satışta bir şey yok';

  @override
  String get travelFewSeatsAtPrice => 'Bu fiyattan az koltuk kaldı.';

  @override
  String get travelPriceDropped => 'Fiyat düştü.';

  @override
  String get travelWeWatch =>
      'Fiyatı her gün kontrol eder, düştüğünde haber veririz.';

  @override
  String get travelGoodTimeToBook => 'Rezervasyon için iyi bir zaman.';

  @override
  String get travelSeeTrip => 'Seyahati gör';

  @override
  String get travelSeeFlights => 'Uçuşları gör';

  @override
  String travelNewMatches(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count yeni',
      zero: 'Henüz yok',
    );
    return '$_temp0';
  }

  @override
  String get travelStopWatching => 'Takibi bırak';

  @override
  String get travelChooseRoute => 'Takip edilecek rotayı seçin.';

  @override
  String get travelChooseMax => 'Ödeyeceğiniz en yüksek tutarı girin.';

  @override
  String get travelAlertRoute => 'Rota';

  @override
  String get travelAlertTrip => 'Konaklama + uçuş';

  @override
  String get travelAlertAnywhere => 'Her yer';

  @override
  String travelMaxPrice(String currency) {
    return 'Ödeyeceğiniz en yüksek tutar ($currency)';
  }

  @override
  String get travelWhen => 'Ne zaman';

  @override
  String get travelWatchPrice => 'Fiyatı takip et';

  @override
  String get travelTravellersCabin => 'Yolcular ve kabin';

  @override
  String studioStoryOf(int index, int total) {
    return 'Hikâye $index / $total';
  }

  @override
  String get studioStoryOpen => 'Aç';

  @override
  String get studioTickerPaused => 'Durduruldu';

  @override
  String get studioVideoPlay => 'Videoyu oynat';

  @override
  String get studioVideoPause => 'Videoyu duraklat';

  @override
  String studioCompareLabel(String before, String after) {
    return 'Önce ve sonra: $before ve $after';
  }

  @override
  String get studioCompareHandle => 'Karşılaştırmak için sürükleyin';

  @override
  String get studioPremiumMonthly => 'Aylık';

  @override
  String get studioPremiumYearly => 'Yıllık';

  @override
  String get studioPremiumPerMonth => '/ ay';

  @override
  String get studioPremiumPerYear => '/ yıl';

  @override
  String get studioPremiumPopular => 'En popüler';

  @override
  String studioPremiumStars(int rating) {
    return '5 üzerinden $rating yıldız';
  }

  @override
  String studioPremiumProgress(String label, int value) {
    return '$label: yüzde $value';
  }

  @override
  String studioPremiumStep(int number, int count) {
    return '$count adımdan $number.';
  }

  @override
  String get studioPremiumCurrentStep => 'Şu anki adım';

  @override
  String get studioMapSign => 'TAKSİ';

  @override
  String studioMapMinutes(int minutes) {
    return '$minutes dk';
  }

  @override
  String get studioMapPickup => 'Biniş';

  @override
  String studioMapEta(String name, int minutes) {
    return '$name · $minutes dk';
  }

  @override
  String get studioTripNext => 'Sıradaki seyahatiniz';

  @override
  String studioTripIn(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count gün sonra',
      one: 'Yarın',
      zero: 'Bugün',
    );
    return '$_temp0';
  }

  @override
  String studioTripDaysTo(int count, String city) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'gün kaldı: $city',
    );
    return '$_temp0';
  }

  @override
  String studioTripStay(String nights, String hotel) {
    return '$hotel · $nights';
  }

  @override
  String get studioTripTransfer => 'Transfer';

  @override
  String get studioTripPass => 'Biniş kartı';

  @override
  String get studioMinutesShort => 'dk';

  @override
  String get studioTaxiNearestFree => 'En yakın boş taksi';

  @override
  String studioTaxisAroundLive(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Çevrenizde $count taksi, canlı',
    );
    return '$_temp0';
  }

  @override
  String studioTaxisFreeAround(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'boş taksi çevrenizde.',
    );
    return '$_temp0';
  }

  @override
  String get studioRideOnTheWayShort => 'Yolda';

  @override
  String studioTripVia(String via) {
    return '$via aktarmalı';
  }

  @override
  String get learningResumeLesson => 'Derse devam et';

  @override
  String learningPercentOfCourse(int percent) {
    return 'Kursun %$percent kadarı';
  }

  @override
  String get liveLookMinAway => 'dk kaldı';

  @override
  String get liveLookLive => 'Canlı';

  @override
  String liveLookStep(int step) {
    return '4 adımdan $step.';
  }

  @override
  String liveLookOnItsWayFrom(String place) {
    return '$place siparişi yolda';
  }

  @override
  String liveLookItems(int count) {
    return '$count ürün';
  }

  @override
  String liveLookHeading(String name, String place) {
    return '$name $place adresine gidiyor';
  }

  @override
  String get liveStatePlaced => 'Alındı';

  @override
  String get liveStateCooking => 'Hazırlanıyor';

  @override
  String get liveStatePacking => 'Hazırlanıyor';

  @override
  String get liveStateReady => 'Hazır';

  @override
  String get liveStateOnItsWay => 'Yolda';

  @override
  String get liveStatePickedUp => 'Teslim alındı';

  @override
  String get liveStateDelivered => 'Teslim edildi';

  @override
  String get liveStageCooking => 'Hazırlık';

  @override
  String get liveStagePacking => 'Hazırlık';

  @override
  String get liveStageFinding => 'Aranıyor';

  @override
  String get liveStageComing => 'Geliyor';

  @override
  String get liveStageHere => 'Geldi';

  @override
  String get liveStageOnBoard => 'Yolculukta';

  @override
  String courseLookStars(String rating) {
    return '5 üzerinden $rating yıldız';
  }

  @override
  String get courseLookResources => 'Kaynaklar';

  @override
  String get courseLookUpNext => 'Sıradaki';

  @override
  String get courseLookYouAreHere => 'Buradasınız';

  @override
  String get courseLookCompleted => 'Tamamlanan kurslar';

  @override
  String get courseLookCourseProgress => 'İlerlemeniz';

  @override
  String get courseLookAllReviews => 'Tüm değerlendirmeler';

  @override
  String get courseLookQuestions => 'Sorular ve cevaplar';

  @override
  String saleOff(int percent) {
    return '%$percent indirim';
  }

  @override
  String saleEndsIn(String time) {
    return '$time içinde bitiyor';
  }

  @override
  String saleLeft(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Son $count adet',
      one: 'Son 1 adet',
    );
    return '$_temp0';
  }

  @override
  String get saleSoldOut => 'Tükendi';

  @override
  String get flashSaleTitle => 'Flaş indirim';

  @override
  String get flashEndsIn => 'Bitmesine';

  @override
  String couponOff(String amount) {
    return '$amount indirim';
  }

  @override
  String couponMinOrder(String amount) {
    return '$amount ve üzeri siparişlerde';
  }

  @override
  String get deliveryWhen => 'Ne zaman ulaşsın?';

  @override
  String get deliveryToday => 'Bugün';

  @override
  String get deliveryTomorrow => 'Yarın';

  @override
  String get deliveryPickDate => 'Tarih seç';

  @override
  String deliveryOrderBy(String time) {
    return 'Bugün teslimat için saat $time\'e kadar sipariş verin';
  }

  @override
  String get deliveryTodayClosed => 'Bugün için siparişler kapandı.';

  @override
  String get deliveryTimeTitle => 'Teslimat saati';

  @override
  String get deliverySlotFull => 'Dolu';

  @override
  String get deliveryChooseTime => 'Devam etmek için bir teslimat saati seçin.';

  @override
  String get deliveryNoTimes =>
      'Bu günde teslimat saati kalmadı. Lütfen başka bir gün seçin.';

  @override
  String get giftFromTitle => 'Gönderen';

  @override
  String get giftToTitle => 'Alıcı';

  @override
  String get giftYourName => 'Adınız';

  @override
  String get giftYourPhone => 'Telefonunuz';

  @override
  String get giftYourEmail => 'E-postanız';

  @override
  String get giftRecipientName => 'Alıcının adı';

  @override
  String get giftRecipientPhone => 'Alıcının telefonu';

  @override
  String get giftAddress => 'Teslimat adresi';

  @override
  String get giftCountry => 'Ülke';

  @override
  String get giftCardTitle => 'Mesajınız';

  @override
  String get giftCardHint => 'Kendiniz yazın ya da hazır bir mesaja dokunun.';

  @override
  String get giftOccasion => 'Vesile';

  @override
  String get giftAnonymous => 'İsimsiz gönder';

  @override
  String get giftAnonymousHint => 'Kartta adınız görünmez.';

  @override
  String get giftSendToSomeone => 'Başka birine gönder';

  @override
  String get giftNeedSender =>
      'Devam etmek için adınızı, telefonunuzu ve e-postanızı ekleyin.';

  @override
  String get giftNeedRecipient =>
      'Devam etmek için alıcının adını, telefonunu ve adresini ekleyin.';

  @override
  String orderDeliveryOn(String date) {
    return 'Teslimat: $date';
  }

  @override
  String orderRecipient(String name) {
    return 'Alıcı: $name';
  }

  @override
  String get giftUseLocation => 'Teslimat için konumumu kullan';

  @override
  String get giftLocationFailed =>
      'Konumunuz bulunamadı. Lütfen tekrar deneyin.';

  @override
  String get addonsTitle => 'Biraz daha ekleyin';

  @override
  String get addonsHint => 'Hediyenizle birlikte gider';

  @override
  String addonWith(String name) {
    return '$name ile';
  }

  @override
  String addonAdd(String name) {
    return '$name ekle';
  }

  @override
  String salePercentBadge(int percent) {
    return '−%$percent';
  }

  @override
  String get deliveryPlaceTitle => 'Teslimat yeri';

  @override
  String get deliveryPinChoose => 'Teslimat yerini haritada işaretleyin';

  @override
  String get deliveryPinNoMapTitle => 'Bu mağazanın henüz haritası yok';

  @override
  String get deliveryPinNoMapMessage =>
      'Teslimat yeri, telefonunuzun şu anki konumu olacak. Yalnızca siparişin gideceği yerdeyseniz kullanın ya da mağazadan adresinize teslim etmesini isteyin.';

  @override
  String get deliveryPinUseHere => 'Bulunduğum yeri kullan';

  @override
  String get deliveryPinSet => 'Haritada işaretlendi';

  @override
  String get deliveryPinChange => 'Değiştir';

  @override
  String get deliveryNeedPlace => 'Teslimat yerini seçin.';

  @override
  String get deliveryNeedPin => 'Teslimat yerini haritada işaretleyin.';

  @override
  String get inAppPaidTitle => 'Sipariş verildi';

  @override
  String get inAppPaidBody =>
      'Ödemeniz alındı ve siparişiniz mağazaya iletildi. Siparişlerinizde bulabilirsiniz.';

  @override
  String get inAppConfirmingTitle => 'Ödeme alındı';

  @override
  String get inAppConfirmingBody =>
      'Ödemenizi aldık. Mağaza siparişinizi kısa süre içinde onaylayacak.';

  @override
  String get inAppNotPaidTitle => 'Ödeme tamamlanmadı';

  @override
  String get inAppNotPaidBody =>
      'Herhangi bir ücret alınmadı. Sepetiniz duruyor, yeniden deneyebilirsiniz.';

  @override
  String get inAppViewOrders => 'Siparişlerimi gör';

  @override
  String get inAppBackToCart => 'Sepete dön';

  @override
  String get inAppPayTitle => 'Ödeme';

  @override
  String get orderStagePreparing => 'Siparişiniz hazırlanıyor';

  @override
  String get orderStageShipped => 'Siparişiniz dağıtımda';

  @override
  String get orderStagePostponed => 'Teslimat ertelendi';

  @override
  String get orderStageFailed => 'Teslim edemedik';

  @override
  String get orderStageReturned => 'Sipariş mağazaya döndü';

  @override
  String get orderStageDelivered => 'Teslim edildi';

  @override
  String orderStageNewDay(String day) {
    return 'Yeni teslimat günü: $day';
  }

  @override
  String orderStageTryAgain(String day) {
    return '$day tekrar deneyeceğiz';
  }

  @override
  String orderStageCourier(String name) {
    return 'Kurye: $name';
  }

  @override
  String get orderStageCallCourier => 'Kuryeyi ara';

  @override
  String get orderStageFollow => 'Teslimatı takip et';

  @override
  String ratingReplyFrom(String business) {
    return '$business yanıtı';
  }

  @override
  String get currencyLabel => 'Para birimi';

  @override
  String currencyFromRegion(String currency) {
    return '$currency · bölgenizin';
  }

  @override
  String get currencyPickerHint =>
      'Fiyatlar günün kuruyla bu para biriminde de görünür. Ödeme sayfası aksini söylemedikçe mağazanın para birimiyle ödersiniz.';

  @override
  String get currencySearch => 'Para birimi ara';

  @override
  String get currencyShop => 'Mağazanın para birimi';

  @override
  String get currencyYourRegion => 'Bölgeniz';

  @override
  String get currencyAll => 'Tüm para birimleri';

  @override
  String get currencyNoMatch => 'Eşleşen para birimi yok.';

  @override
  String get currencyUseRegion => 'Bölgemin para birimini kullan';

  @override
  String approxPrice(String amount) {
    return '≈ $amount';
  }

  @override
  String youPayApprox(String converted, String total) {
    return '≈ $converted · ödeyeceğiniz $total';
  }

  @override
  String youPayIn(String total) {
    return 'Ödeyeceğiniz $total';
  }

  @override
  String youPayShopCurrency(String total, String currency) {
    return 'Ödeyeceğiniz $total: mağazanın kartla ödemesi $currency almıyor.';
  }

  @override
  String orderInYourCurrency(String total) {
    return 'Para biriminizde ≈ $total';
  }

  @override
  String orderPaidIn(String total) {
    return 'Ödenen $total';
  }

  @override
  String get orderDeliveryTitle => 'Teslimat';

  @override
  String orderDeliverySlot(String slot) {
    return '$slot, mağaza saatiyle';
  }

  @override
  String get orderRecipientTitle => 'Alıcı';

  @override
  String get orderAddressTitle => 'Adres';

  @override
  String get orderGiftTitle => 'Hediye kartı';

  @override
  String orderGiftFrom(String name) {
    return 'Gönderen: $name';
  }

  @override
  String get orderGiftAnonymous => 'İsimsiz gönderildi';

  @override
  String get orderSummaryTitle => 'Ödeme özeti';

  @override
  String orderCouponLine(String code) {
    return 'Kupon $code';
  }

  @override
  String get orderDiscountLine => 'İndirim';

  @override
  String orderPointsLine(int points) {
    return 'Puan ($points)';
  }

  @override
  String orderShippingTo(String zone) {
    return 'Teslimat: $zone';
  }

  @override
  String get orderSlotFee => 'Teslimat saati ücreti';

  @override
  String orderTaxIncluded(String tax) {
    return '$tax dahil';
  }

  @override
  String get bouquetTitle => 'Buketini oluştur';

  @override
  String get bouquetStepFlowers => 'Çiçekler';

  @override
  String get bouquetStepWrap => 'Ambalaj';

  @override
  String get bouquetStepCard => 'Kart';

  @override
  String get bouquetStepSummary => 'Buketiniz';

  @override
  String bouquetStepOf(int step, int count) {
    return 'Adım $step/$count';
  }

  @override
  String get bouquetFlowersLine => 'Çiçekleri dal dal seçin.';

  @override
  String get bouquetWrapLine => 'Nasıl ambalajlanacağını seçin.';

  @override
  String get bouquetCardLine => 'Kartı seçin ve mesajınızı yazın.';

  @override
  String get bouquetMessageOnlyLine => 'Kartın sözlerini yazın.';

  @override
  String bouquetStems(int count) {
    return '$count dal';
  }

  @override
  String bouquetStemsRange(int min, int max) {
    return '$min ile $max dal arası';
  }

  @override
  String bouquetNeedStems(int min) {
    return 'En az $min dal seçin.';
  }

  @override
  String bouquetMaxStems(int max) {
    return 'Bir bukette en çok $max dal olur.';
  }

  @override
  String get bouquetNoWrap => 'Ambalajsız';

  @override
  String get bouquetNoWrapLine => 'Dallar elle bağlanır.';

  @override
  String get bouquetChooseWrap => 'Devam etmek için bir ambalaj seçin.';

  @override
  String get bouquetNoCard => 'Kartsız';

  @override
  String get bouquetChooseCard => 'Devam etmek için bir kart seçin.';

  @override
  String get bouquetWriteMessage => 'Devam etmek için mesajınızı yazın.';

  @override
  String get bouquetSkipCard => 'Kartı atla';

  @override
  String get bouquetTotal => 'Buket toplamı';

  @override
  String get bouquetTotalNote => 'Toplamı mağaza sepetinizde onaylar.';

  @override
  String get bouquetSendFlowers => 'Çiçek gönder';

  @override
  String bouquetChange(String part) {
    return '$part değiştir';
  }

  @override
  String get bouquetUnavailable => 'Buketini oluştur şu anda kullanılamıyor.';

  @override
  String get bouquetShopInstead => 'Mağazaya git';

  @override
  String get bouquetInCart => 'Buketiniz sepette.';

  @override
  String get bouquetHeader => 'Buketiniz';

  @override
  String bouquetWrapPart(String name) {
    return 'Ambalaj: $name';
  }

  @override
  String bouquetCardPart(String name) {
    return 'Kart: $name';
  }

  @override
  String bouquetMessage(String message) {
    return '“$message”';
  }

  @override
  String get bouquetRemove => 'Buketi kaldır';

  @override
  String get paySheetWaitingTitle => 'Ödemeyi açılan pencerede tamamlayın';

  @override
  String get paySheetWaitingBody =>
      'Orada kartla, Apple Pay veya Google Pay ile ödeyin. Ödeme bitince buraya dönersiniz.';

  @override
  String get paySheetChecking => 'Ödemeniz kontrol ediliyor…';

  @override
  String get paySheetPendingTitle => 'Ödemeniz henüz onaylanmadı';

  @override
  String get paySheetPendingBody =>
      'Ödediyseniz birkaç dakika içinde onaylanır ve siparişiniz siparişlerinizde görünür. İkinci kez ödemeden önce yeniden kontrol edin.';

  @override
  String get paySheetNotPaidTitle => 'Henüz ödenmedi';

  @override
  String get paySheetNotPaidBody =>
      'Bu sipariş için herhangi bir ücret alınmadı. Şimdi ödeyebilir ya da kapatıp daha sonra dönebilirsiniz.';

  @override
  String get paySheetFailedBody =>
      'Ödeme gerçekleşmedi. Yeniden deneyebilirsiniz.';

  @override
  String get paySheetClosedTitle => 'Bu sipariş kapandı';

  @override
  String get paySheetClosedBody =>
      'Burada ödenecek bir şey kalmadı. Hâlâ istiyorsanız geri dönüp yeniden sipariş verin.';

  @override
  String get paySheetCheckFailedTitle => 'Ödemeniz kontrol edilemedi';

  @override
  String get paySheetCheckFailedBody =>
      'Bağlantınızı kontrol edip yeniden deneyin. Ödediyseniz siparişiniz güvende.';

  @override
  String get paySheetCheckAgain => 'Ödemeyi kontrol et';

  @override
  String get paySheetOpenAgain => 'Ödeme sayfasını aç';

  @override
  String get sizeGuide => 'Beden rehberi';

  @override
  String sizeChartIn(String unit) {
    return 'Beden tablosu ($unit)';
  }

  @override
  String get completeTheLook => 'Görünümü tamamla';

  @override
  String exchangeWithin(int days) {
    String _temp0 = intl.Intl.pluralLogic(
      days,
      locale: localeName,
      other: '$days gün içinde değişim veya iade',
      one: '1 gün içinde değişim veya iade',
    );
    return '$_temp0';
  }

  @override
  String optionSoldOut(String option) {
    return '$option, tükendi';
  }

  @override
  String categoryAllOf(String name) {
    return 'Tüm $name';
  }

  @override
  String categoryMenuRow(String name, String count) {
    return '$name, $count';
  }

  @override
  String get specsTitle => 'Teknik özellikler';

  @override
  String get specsAll => 'Tüm özellikler';

  @override
  String get specsFewer => 'Daha az özellik';

  @override
  String get compareAdd => 'Karşılaştır';

  @override
  String get compareAdded => 'Karşılaştırmada';

  @override
  String compareOpen(int count) {
    return 'Karşılaştır ($count)';
  }

  @override
  String get compareTitle => 'Karşılaştırma';

  @override
  String get compareFull => 'En fazla 3 ürün karşılaştırabilirsiniz';

  @override
  String get compareRemove => 'Karşılaştırmadan çıkar';

  @override
  String get compareEmpty =>
      'Yan yana karşılaştırmak için iki veya üç ürün ekleyin.';

  @override
  String get compareSpec => 'Özellik';

  @override
  String get accessoriesTitle => 'Bununla iyi gider';

  @override
  String accessoriesAdd(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count ürünü sepete ekle',
      one: '1 ürünü sepete ekle',
    );
    return '$_temp0';
  }

  @override
  String get installmentsSoon => 'Taksit yakında';

  @override
  String get tradeInTitle => 'Eski cihazınız ne kadar eder?';

  @override
  String get tradeInLine =>
      'Cihazınızı ve durumunu seçin, değerini saniyeler içinde görün.';

  @override
  String tradeInUpTo(String amount) {
    return '$amount değerine kadar';
  }

  @override
  String get tradeInCheck => 'Değerini hesapla';

  @override
  String get tradeInModel => 'Cihazınız';

  @override
  String get tradeInStorage => 'Depolama';

  @override
  String get tradeInCondition => 'Durumu';

  @override
  String get tradeInGradeLikeNew => 'Yeni gibi';

  @override
  String get tradeInGradeGood => 'İyi';

  @override
  String get tradeInGradeFair => 'Orta';

  @override
  String get tradeInGradeBroken => 'Ekranı kırık';

  @override
  String get tradeInEstimate => 'Tahmini değer';

  @override
  String get tradeInStart => 'Takası başlat';

  @override
  String get tradeInFinal =>
      'Son değer, mağaza cihazı inceledikten sonra belirlenir.';

  @override
  String get tradeInContact => 'Mağaza size nasıl ulaşsın?';

  @override
  String get tradeInName => 'Adınız';

  @override
  String get tradeInPhone => 'Cep telefonu';

  @override
  String get tradeInNote => 'Eklemek istedikleriniz (isteğe bağlı)';

  @override
  String get tradeInSend => 'Talebi gönder';

  @override
  String get tradeInSent => 'Talebinizi aldık';

  @override
  String tradeInSentLine(String model, String estimate) {
    return 'Mağaza $model ($estimate) için sizi arayacak.';
  }

  @override
  String get pcBuilderTitle => 'Bilgisayarını topla';

  @override
  String get pcBuilderLine => 'Her parçayı seçin; uyumunu biz kontrol ederiz.';

  @override
  String get pcBuilderStart => 'Toplamaya başla';

  @override
  String pcBuilderStep(int step, int count) {
    return 'Adım $step/$count';
  }

  @override
  String get pcBuilderSkip => 'Bu parçayı atla';

  @override
  String get pcBuilderNext => 'Sonraki parça';

  @override
  String get pcBuilderReview => 'Toplamayı gözden geçir';

  @override
  String get pcBuilderTotal => 'Toplam';

  @override
  String pcBuilderWatts(int watts) {
    return '$watts W gerekir';
  }

  @override
  String get pcBuilderAddAll => 'Toplamayı sepete ekle';

  @override
  String get pcBuilderAdded => 'Toplama sepetinizde';

  @override
  String get pcBuilderFits => 'Tüm parçalar uyumlu';

  @override
  String get pcBuilderEmpty => 'Burada henüz parça yok';

  @override
  String get pcBuilderOptional => 'İsteğe bağlı';

  @override
  String get pcPartCpu => 'İşlemci';

  @override
  String get pcPartBoard => 'Anakart';

  @override
  String get pcPartRam => 'Bellek';

  @override
  String get pcPartGpu => 'Ekran kartı';

  @override
  String get pcPartStorage => 'Depolama';

  @override
  String get pcPartCooler => 'Soğutucu';

  @override
  String get pcPartPsu => 'Güç kaynağı';

  @override
  String get pcPartCase => 'Kasa';

  @override
  String pcIssueSocket(String part) {
    return '$part soketine uymuyor';
  }

  @override
  String pcIssueMemory(String part) {
    return '$part bu bellek türünü desteklemiyor';
  }

  @override
  String pcIssuePower(int watts) {
    return 'Bu toplama için güç yetersiz ($watts W)';
  }

  @override
  String pcIssueSize(String part) {
    return '$part için küçük';
  }

  @override
  String get specFilterEmpty => 'Henüz eşleşen ürün yok';

  @override
  String get appointmentStatusApproved => 'Onaylandı';

  @override
  String get appointmentStatusPending => 'Beklemede';

  @override
  String get appointmentStatusCancelled => 'İptal edildi';

  @override
  String get appointmentStatusRejected => 'Reddedildi';

  @override
  String get appointmentStatusNoShow => 'Gelmedi';

  @override
  String get appointmentStatusCompleted => 'Tamamlandı';

  @override
  String get propertyTypeApartment => 'Daire';

  @override
  String get propertyTypeVilla => 'Villa';

  @override
  String get propertyTypeHouse => 'Müstakil ev';

  @override
  String get propertyTypeTownhouse => 'Sıra ev';

  @override
  String get propertyTypeDuplex => 'Dubleks';

  @override
  String get propertyTypePenthouse => 'Çatı katı dairesi';

  @override
  String get propertyTypeStudio => 'Stüdyo daire';

  @override
  String get propertyTypeChalet => 'Şale';

  @override
  String get propertyTypeLand => 'Arsa';

  @override
  String get propertyTypeOffice => 'Ofis';

  @override
  String get propertyTypeShop => 'Dükkân';

  @override
  String get propertyTypeWarehouse => 'Depo';

  @override
  String get propertyTypeBuilding => 'Bina';

  @override
  String get travelPower => 'Priz';

  @override
  String get travelEntertainment => 'Eğlence sistemi';

  @override
  String get travelLounge => 'Bekleme salonu';

  @override
  String get travelSeatsNotLoaded => 'Koltuklar yüklenemedi.';

  @override
  String get travelSeatsCantChange =>
      'Bu uçuşun koltukları uygulamadan değiştirilemez.';

  @override
  String get servicesNoneInCategory => 'Bu kategoride henüz hizmet yok';

  @override
  String get servicesNoneInCategoryText =>
      'Başka bir kategori seçin ya da tüm hizmetleri görün.';

  @override
  String get servicesSeeAll => 'Tüm hizmetleri gör';

  @override
  String get travelNoPaymentYet =>
      'Bu henüz uygulamada ödenemiyor. Otelde ödediğiniz bir konaklama seçin ya da bizimle iletişime geçin.';

  @override
  String get productDetailsTitle => 'Detaylar';

  @override
  String get productInfoIngredients => 'İçindekiler';

  @override
  String get productInfoHowToUse => 'Nasıl kullanılır';

  @override
  String get productInfoSafety => 'Güvenlik';

  @override
  String get productInfoMaterials => 'Malzemeler';

  @override
  String get productInfoCare => 'Bakım';

  @override
  String get productInfoInTheBox => 'Kutu içeriği';

  @override
  String get productBadgeGenuine => 'Orijinal ürün';

  @override
  String get productBadgeSafetyTested => 'Güvenlik testli';

  @override
  String get productBadgeOrganic => 'Organik';

  @override
  String get productBadgeHandmade => 'El yapımı';

  @override
  String get productBadgeCrueltyFree => 'Hayvanlar üzerinde test edilmedi';

  @override
  String get productBadgeGiftWrap => 'Hediye paketi mevcut';

  @override
  String productExpiry(String date) {
    return 'Son kullanma: $date';
  }

  @override
  String productAgeMonths(int from, int to) {
    return '$from–$to ay';
  }

  @override
  String productAgeYears(int from, int to) {
    return '$from–$to yaş';
  }

  @override
  String productAgeMixed(int from, int to) {
    return '$from ay–$to yaş';
  }

  @override
  String productAgePlusMonths(int from) {
    return '$from ay ve üzeri';
  }

  @override
  String productAgePlusYears(int from) {
    return '$from yaş ve üzeri';
  }

  @override
  String quizStep(int n, int total) {
    return 'Soru $n/$total';
  }

  @override
  String get quizAgain => 'Yeniden başla';

  @override
  String get quizResultTitle => 'Sonucunuz';

  @override
  String sizeFinderFits(String size) {
    return 'Uyan beden: $size';
  }

  @override
  String swatchChosen(String name) {
    return '$name, seçili';
  }

  @override
  String get productDimensions => 'Boyutlar';

  @override
  String get productMadeToOrder => 'Siparişe özel yapılır';

  @override
  String get deliverySlotsKept =>
      'Bu günü ve saati ödemeniz için saklayacağız.';

  @override
  String get deliverySlotsAssembly => 'Ekip, teslimat günü kurar.';

  @override
  String get deliverySlotsNone => 'Şu anda açık teslimat günü yok.';

  @override
  String get saveToWishlist => 'İstek listesine ekle';

  @override
  String get wishlistOnPhone =>
      'Kalpleriniz bu telefonda tutulur. Tüm telefonlarınızda olması için giriş yapın.';

  @override
  String get wishlistFailed =>
      'İstek listeniz değiştirilemedi. Yeniden deneyin.';

  @override
  String get reviewAddPhotos => 'Fotoğraf ekle';

  @override
  String reviewPhotosCount(int count, int max) {
    return '$count/$max fotoğraf';
  }

  @override
  String get reviewPhotoRemove => 'Bu fotoğrafı kaldır';

  @override
  String reviewPhotoTooBig(String size) {
    return 'Bu fotoğraf çok büyük. En fazla $size olanı seçin.';
  }

  @override
  String get reviewPhotoType => 'Bir fotoğraf seçin (JPEG, PNG veya WebP).';

  @override
  String get reviewOnlyBuyers =>
      'Bu ürünü satın alan müşteriler onu değerlendirebilir.';

  @override
  String reviewsSeeAll(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count değerlendirmenin tümünü gör',
      one: 'Değerlendirmeyi gör',
    );
    return '$_temp0';
  }

  @override
  String get reviewPhotosTitle => 'Müşteri fotoğrafları';

  @override
  String reviewPhotoOf(int n) {
    return 'Müşteri fotoğrafı $n';
  }

  @override
  String get notifyMeBack => 'Gelince haber ver';

  @override
  String get notifyMeWaiting => 'Gelince size haber vereceğiz';

  @override
  String get notifyMeStop => 'Haber verme';

  @override
  String get notifyMeSaved =>
      'Tamam. Yeniden stoka girdiğinde bildirim alacaksınız.';

  @override
  String get notifyMeSignIn => 'Geldiğinde haber almak için giriş yapın.';

  @override
  String get filterPrice => 'Fiyat';

  @override
  String get filterBrand => 'Marka';

  @override
  String filterPriceRange(String min, String max) {
    return '$min – $max';
  }

  @override
  String get filterOpen => 'Ürünleri filtrele';

  @override
  String get productBuyNow => 'Hemen al';

  @override
  String productPriceFrom(String price) {
    return 'Başlangıç fiyatı $price';
  }

  @override
  String get productDeliveryReturns => 'Teslimat ve iade';

  @override
  String get communityTabFeed => 'Topluluk';

  @override
  String get communityTabQuestions => 'Soru-Cevap';

  @override
  String get communityTabGroups => 'Gruplar';

  @override
  String get communityTabMessages => 'Mesajlar';

  @override
  String get communityTabProfile => 'Profil';

  @override
  String get communityFeedEmpty => 'Henüz gönderi yok';

  @override
  String get communityQuestionsEmpty => 'Henüz soru yok';

  @override
  String get communityGroupsEmpty => 'Henüz grup yok';

  @override
  String get communityMessagesEmpty => 'Henüz mesaj yok';

  @override
  String get communityPrivate => 'Özel';

  @override
  String get communityJoin => 'Katıl';

  @override
  String get communityJoined => 'Katıldınız';

  @override
  String get communityAccepted => 'Kabul edilen yanıt';

  @override
  String get communityUnread => 'Okunmadı';

  @override
  String get communityAnswerHint => 'Bir yanıt yazın';

  @override
  String get communityMessageHint => 'Bir mesaj yazın';

  @override
  String get communitySend => 'Gönder';

  @override
  String get communitySignInTitle => 'Katılmak için giriş yapın';

  @override
  String get communitySignInMessage =>
      'Giriş yaptığınızda profiliniz ve mesajlarınız burada olur.';

  @override
  String get communityAccount => 'Hesap ve ayarlar';

  @override
  String get noNotificationsMessageCommunity =>
      'Topluluktan yanıtlar, cevaplar, mesajlar ve haberler burada görünecek.';

  @override
  String communityAnswers(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count yanıt',
      zero: 'Yanıt yok',
    );
    return '$_temp0';
  }

  @override
  String communityComments(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count yorum',
      zero: 'Yorum yok',
    );
    return '$_temp0';
  }

  @override
  String communityMembers(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count üye',
    );
    return '$_temp0';
  }

  @override
  String learningNextShort(String title) {
    return 'Sıradaki · $title';
  }

  @override
  String learningDoneOf(int done, int total) {
    return '$total dersten $done tamamlandı';
  }

  @override
  String get learningResumeShort => 'Devam et';

  @override
  String mastheadMorning(String name) {
    return 'Günaydın, $name';
  }

  @override
  String mastheadAfternoon(String name) {
    return 'İyi günler, $name';
  }

  @override
  String mastheadEvening(String name) {
    return 'İyi akşamlar, $name';
  }

  @override
  String get mastheadWelcome => 'Hoş geldin';

  @override
  String get bandShow => 'Göster';

  @override
  String get bandHide => 'Gizle';

  @override
  String get bandForgot => 'Şifreni mi unuttun?';

  @override
  String get bandCreate => 'Hesap oluştur';

  @override
  String get sheetSearch => 'Kurslarda ara';

  @override
  String get sheetMostChosen => 'En çok seçilen';

  @override
  String get ledgerCertificates => 'Sertifikalar';

  @override
  String get ledgerInThisLesson => 'Bu derste';

  @override
  String get ledgerMarkDone => 'Tamamlandı olarak işaretle';

  @override
  String get notesNew => 'Yeni';

  @override
  String get notesEarlier => 'Daha önce';

  @override
  String get settingsAuto => 'Otomatik';

  @override
  String get searchRecent => 'Son aramalar';

  @override
  String get searchTry => 'Dene';

  @override
  String get searchClear => 'Aramayı temizle';

  @override
  String get searchNothing => 'Bir şey bulunamadı';

  @override
  String get searchNothingLine => 'Başka bir kelime ya da konu dene.';

  @override
  String searchResults(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count kurs',
      one: '1 kurs',
    );
    return '$_temp0';
  }

  @override
  String get signInAsReviewer => 'İnceleyici olarak giriş yap';

  @override
  String get showroomTabCars => 'Arabalar';

  @override
  String get showroomTabRent => 'Araba kirala';

  @override
  String get showroomTabBookings => 'Rezervasyonlar';

  @override
  String get showroomRentTitle => 'Kiralık arabalar';

  @override
  String get showroomSellYourCar => 'Arabanı sat';

  @override
  String get showroomSearchHint => 'Marka veya model ara';

  @override
  String get showroomLoadingCars => 'Arabalar yükleniyor';

  @override
  String get showroomNoCarsTitle => 'Eşleşen araba yok';

  @override
  String get showroomNoCarsMessage =>
      'Daha az filtre ya da başka bir arama deneyin.';

  @override
  String get showroomMake => 'Marka';

  @override
  String get showroomModel => 'Model';

  @override
  String get showroomBody => 'Kasa tipi';

  @override
  String get showroomFuel => 'Yakıt';

  @override
  String get showroomTransmission => 'Vites';

  @override
  String get showroomYear => 'Model yılı';

  @override
  String get showroomDailyRange => 'Günlük fiyat';

  @override
  String get showroomMileageUpTo => 'En fazla kilometre';

  @override
  String get showroomKmUnit => 'km';

  @override
  String get showroomSortYear => 'En yeni model yılı';

  @override
  String get showroomSortMileage => 'En düşük kilometre';

  @override
  String get showroomBodySedan => 'Sedan';

  @override
  String get showroomBodySuv => 'SUV';

  @override
  String get showroomBodyHatchback => 'Hatchback';

  @override
  String get showroomBodyCoupe => 'Coupé';

  @override
  String get showroomBodyConvertible => 'Cabrio';

  @override
  String get showroomBodyPickup => 'Pikap';

  @override
  String get showroomBodyVan => 'Van';

  @override
  String get showroomBodyWagon => 'Station wagon';

  @override
  String get showroomBodyMinivan => 'Minivan';

  @override
  String get showroomBodySports => 'Spor araba';

  @override
  String get showroomBodyClassic => 'Klasik';

  @override
  String get showroomFuelPetrol => 'Benzin';

  @override
  String get showroomFuelDiesel => 'Dizel';

  @override
  String get showroomFuelHybrid => 'Hibrit';

  @override
  String get showroomFuelPluginHybrid => 'Şarj edilebilir hibrit';

  @override
  String get showroomFuelElectric => 'Elektrikli';

  @override
  String get showroomFuelLpg => 'LPG';

  @override
  String get showroomAutomatic => 'Otomatik';

  @override
  String get showroomManual => 'Manuel';

  @override
  String get showroomDriveFwd => 'Önden çekiş';

  @override
  String get showroomDriveRwd => 'Arkadan itiş';

  @override
  String get showroomDriveAwd => 'Dört çeker';

  @override
  String get showroomForRent => 'Kiralık';

  @override
  String get showroomUsed => 'İkinci el';

  @override
  String get showroomNew => 'Sıfır';

  @override
  String get showroomReserved => 'Rezerve';

  @override
  String get showroomSold => 'Satıldı';

  @override
  String get showroomRented => 'Kirada';

  @override
  String showroomKm(String number) {
    return '$number km';
  }

  @override
  String get showroomPriceOnRequest => 'Fiyat için sorun';

  @override
  String showroomPerDay(String price) {
    return 'Günlüğü $price';
  }

  @override
  String showroomPerWeek(String price) {
    return 'Haftalığı $price';
  }

  @override
  String get showroomNegotiable => 'Pazarlık payı var';

  @override
  String get showroomFeatured => 'Öne çıkan';

  @override
  String get showroomSave => 'Arabayı kaydet';

  @override
  String get showroomUnsave => 'Kaydedilenlerden çıkar';

  @override
  String get showroomLoadingCar => 'Araba yükleniyor';

  @override
  String showroomStockNumber(String reference) {
    return 'İlan no. $reference';
  }

  @override
  String get showroomSpecs => 'Özellikler';

  @override
  String get showroomMileage => 'Kilometre';

  @override
  String get showroomDrive => 'Çekiş';

  @override
  String get showroomEngine => 'Motor';

  @override
  String get showroomPower => 'Güç';

  @override
  String showroomHorsepower(int power) {
    return '$power beygir';
  }

  @override
  String get showroomSeats => 'Koltuk';

  @override
  String get showroomDoors => 'Kapı';

  @override
  String get showroomColour => 'Renk';

  @override
  String get showroomWarranty => 'Garanti';

  @override
  String showroomMonths(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count ay',
      one: '1 ay',
    );
    return '$_temp0';
  }

  @override
  String get showroomFeatures => 'Donanım';

  @override
  String get showroomInspection => 'Ekspertiz';

  @override
  String showroomScore(int score) {
    return '100 üzerinden $score';
  }

  @override
  String showroomInspectedOn(String date) {
    return 'Ekspertiz tarihi: $date';
  }

  @override
  String get showroomSimilar => 'Benzer arabalar';

  @override
  String get showroomRentByCall => 'Bu arabayı kiralamak için galeriyi arayın.';

  @override
  String get showroomRentThis => 'Bu arabayı kirala';

  @override
  String get showroomBookTestDrive => 'Test sürüşü ayarla';

  @override
  String get showroomAsk => 'Sor';

  @override
  String get showroomFinanceTitle => 'Aylık ödemeler';

  @override
  String showroomPerMonth(String price) {
    return 'Aylık $price';
  }

  @override
  String showroomFinanceLine(String down, String percent, String rate) {
    return '$down peşinat (%$percent), yıllık %$rate';
  }

  @override
  String get showroomFinanceNote =>
      'Bu bir tahmindir, finansman teklifi değildir. Koşulları galeri onaylar.';

  @override
  String get showroomVisit => 'Galeriyi ziyaret edin';

  @override
  String showroomHours(String opens, String closes) {
    return 'Açık: $opens - $closes';
  }

  @override
  String showroomClosedOn(String days) {
    return 'Kapalı: $days';
  }

  @override
  String get showroomAskTitle => 'Galeriye sorun';

  @override
  String get showroomKindQuestion => 'Soru';

  @override
  String get showroomKindQuote => 'Fiyat teklifi';

  @override
  String get showroomKindCallBack => 'Beni arayın';

  @override
  String showroomInquiryTemplate(String car) {
    return 'Merhaba, $car ile ilgileniyorum. Hâlâ satışta mı?';
  }

  @override
  String get showroomWriteQuestion => 'Sorunuzu yazın.';

  @override
  String get showroomInquirySent => 'Gönderildi. Galeri size dönüş yapacak.';

  @override
  String get showroomYourPhone => 'Telefonunuz';

  @override
  String get showroomPhoneHelp => 'Galerinin sizi arayabilmesi için.';

  @override
  String get showroomYourDetails => 'Bilgileriniz';

  @override
  String get showroomNoteHint => 'Galeriye not (isteğe bağlı)';

  @override
  String get showroomRentOff => 'Kiralama sunulmuyor';

  @override
  String get showroomRentOffMessage =>
      'Bu galeri uygulamadan araba kiralamıyor.';

  @override
  String get showroomNotBookable => 'Şu an uygulamadan kiralanamıyor';

  @override
  String get showroomNotBookableMessage =>
      'Kiralamak için galeriyi arayıp sorun.';

  @override
  String get showroomLoadingDays => 'Boş günler yükleniyor';

  @override
  String get showroomChooseDays => 'Günlerinizi seçin';

  @override
  String get showroomTapPickup =>
      'Önce teslim alma, sonra iade gününe dokunun.';

  @override
  String get showroomTapReturn => 'Şimdi iade gününe dokunun.';

  @override
  String get showroomClosedThatDay => 'Galeri o gün kapalı.';

  @override
  String get showroomDaysTaken =>
      'Araba bu günlerin bazılarında dolu. Lütfen başka günler seçin.';

  @override
  String showroomDaysRule(int min, int max) {
    return '$min ile $max gün arası kiralayın.';
  }

  @override
  String get showroomPickupDay => 'Teslim alma';

  @override
  String get showroomReturnDay => 'İade';

  @override
  String get showroomTaken => 'Dolu';

  @override
  String get showroomClosed => 'Kapalı';

  @override
  String get showroomEarlierMonth => 'Önceki ay';

  @override
  String get showroomLaterMonth => 'Sonraki ay';

  @override
  String showroomDaysCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count gün',
      one: '1 gün',
    );
    return '$_temp0';
  }

  @override
  String get showroomPickupTime => 'Teslim alma saati';

  @override
  String get showroomDeliveryTime => 'Teslimat saati';

  @override
  String get showroomNoTimesToday =>
      'Bugün teslim alma saati kalmadı. Lütfen başka bir gün seçin.';

  @override
  String get showroomExtras => 'Ekstralar';

  @override
  String get showroomInsurance => 'Sigorta';

  @override
  String get showroomDelivery => 'Arabayı bana getirin';

  @override
  String get showroomFree => 'Ücretsiz';

  @override
  String get showroomDeliveryAddress => 'Teslimat adresi';

  @override
  String get showroomWriteAddress => 'Arabanın getirileceği adresi yazın.';

  @override
  String showroomRentAndPay(String amount) {
    return 'Kirala ve $amount öde';
  }

  @override
  String get showroomRentNow => 'Şimdi kirala';

  @override
  String get showroomRentalBooked => 'Kiralamanız ayrıldı.';

  @override
  String get showroomPaidMessage => 'Teşekkürler. Ödemeniz alındı.';

  @override
  String get showroomNotPaidMessage =>
      'Henüz ödenmedi. Arabayı tutmak için süre bitmeden ödeyin.';

  @override
  String get showroomPriceTitle => 'Fiyat';

  @override
  String get showroomRentLabel => 'Kira';

  @override
  String get showroomTotal => 'Toplam';

  @override
  String get showroomPayInApp => 'Uygulamada ödenir';

  @override
  String get showroomDepositNow => 'Uygulamada ödenen kapora';

  @override
  String get showroomAtPickup => 'Teslim alırken';

  @override
  String get showroomSecurityDeposit => 'Depozito';

  @override
  String showroomSecurityOnline(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other:
          'Şimdi uygulamada ödenir, iadeden sonra $count gün içinde geri verilir.',
      one: 'Şimdi uygulamada ödenir, iadeden sonra 1 gün içinde geri verilir.',
      zero: 'Şimdi uygulamada ödenir, iadede geri verilir.',
    );
    return '$_temp0';
  }

  @override
  String showroomSecurityAtShowroom(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other:
          'Teslim alırken galeride ödenir, iadeden sonra $count gün içinde geri verilir.',
      one: 'Teslim alırken galeride ödenir, iadeden sonra 1 gün içinde geri verilir.',
      zero: 'Teslim alırken galeride ödenir, iadede geri verilir.',
    );
    return '$_temp0';
  }

  @override
  String get showroomDueNow => 'Şimdi ödenecek';

  @override
  String showroomCancelHours(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Teslim almadan $count saat öncesine kadar ücretsiz iptal.',
      one: 'Teslim almadan 1 saat öncesine kadar ücretsiz iptal.',
    );
    return '$_temp0';
  }

  @override
  String get showroomRentalTerms => 'Kiralama koşulları';

  @override
  String get showroomRentalTitle => 'Kiralama';

  @override
  String get showroomLoadingRental => 'Kiralama yükleniyor';

  @override
  String showroomReference(String reference) {
    return 'Rezervasyon $reference';
  }

  @override
  String showroomPayBy(String time) {
    return 'Arabayı tutmak için $time öncesinde ödeyin.';
  }

  @override
  String showroomPayAmount(String amount) {
    return '$amount öde';
  }

  @override
  String get showroomCancelRental => 'Kiralamayı iptal et';

  @override
  String get showroomCancelRentalTitle => 'Bu kiralama iptal edilsin mi?';

  @override
  String get showroomCancelRentalMessage => 'Araba yeniden başkalarına açılır.';

  @override
  String get showroomCancelPaidMessage =>
      'İade, galerinin iptal koşullarına göre yapılır.';

  @override
  String get showroomRentalCancelled => 'Kiralama iptal edildi.';

  @override
  String get showroomCancelledByYou => 'Bu kiralamayı iptal ettiniz.';

  @override
  String get showroomCancelledUnpaid =>
      'Zamanında ödenmediği için iptal edildi.';

  @override
  String get showroomCancelledByShowroom => 'Galeri bu kiralamayı iptal etti.';

  @override
  String get showroomYourDays => 'Günleriniz';

  @override
  String get showroomBroughtOn => 'Size getirilir';

  @override
  String get showroomBroughtTo => 'Adres';

  @override
  String showroomDayAt(String day, String time) {
    return '$day, $time';
  }

  @override
  String get showroomIncluded => 'Dahil';

  @override
  String get showroomPayment => 'Ödeme';

  @override
  String get showroomState => 'Durum';

  @override
  String get showroomRefund => 'İade tutarı';

  @override
  String get showroomWhereToPickUp => 'Nereden teslim alınır';

  @override
  String get showroomBringLicence =>
      'Arabayı teslim alırken ehliyetinizi ve kimliğinizi getirin.';

  @override
  String get showroomAwaitingPayment => 'Ödeme bekleniyor';

  @override
  String get showroomConfirmed => 'Onaylandı';

  @override
  String get showroomPickedUp => 'Teslim alındı';

  @override
  String get showroomReturned => 'İade edildi';

  @override
  String get showroomCancelled => 'İptal edildi';

  @override
  String get showroomUnpaid => 'Ödenmedi';

  @override
  String get showroomDepositPaid => 'Kapora ödendi';

  @override
  String get showroomPaid => 'Ödendi';

  @override
  String get showroomRefundDue => 'İade yolda';

  @override
  String get showroomRefunded => 'İade edildi';

  @override
  String get showroomSecurityDue => 'Ödenecek';

  @override
  String get showroomSecurityHeld => 'Galeride tutuluyor';

  @override
  String get showroomSecurityReturnDue => 'Geri veriliyor';

  @override
  String get showroomSecurityReturned => 'Geri verildi';

  @override
  String get showroomTestDrivesOff => 'Test sürüşü sunulmuyor';

  @override
  String showroomTestDriveIntro(int minutes) {
    return 'Galeri ekibiyle yaklaşık $minutes dakikalık bir sürüş. Bir gün ve saat seçin, galeri onaylasın.';
  }

  @override
  String get showroomChooseDay => 'Gün';

  @override
  String get showroomChooseTime => 'Saat seçin';

  @override
  String get showroomNoTimesThatDay =>
      'O gün boş saat yok. Lütfen başka bir gün seçin.';

  @override
  String showroomBookAt(String day, String time) {
    return '$day, $time için ayarla';
  }

  @override
  String get showroomTestDriveBooked =>
      'Test sürüşü istendi. Galeri onaylayacak.';

  @override
  String get showroomTestDrive => 'Test sürüşü';

  @override
  String get showroomDetails => 'Ayrıntılar';

  @override
  String get showroomHowLong => 'Süre';

  @override
  String showroomMinutes(int minutes) {
    return '$minutes dk';
  }

  @override
  String get showroomTheirReply => 'Galerinin yanıtı';

  @override
  String get showroomCancelTestDrive => 'Test sürüşünü iptal et';

  @override
  String get showroomCancelTestDriveTitle => 'Bu test sürüşü iptal edilsin mi?';

  @override
  String get showroomCancelTestDriveMessage => 'Galeriye haber verilir.';

  @override
  String get showroomTestDriveCancelled => 'Test sürüşü iptal edildi.';

  @override
  String get showroomRentals => 'Kiralamalar';

  @override
  String get showroomTestDrives => 'Test sürüşleri';

  @override
  String get showroomCarsOffered => 'Sunulan arabalar';

  @override
  String get showroomInquiries => 'Sorular';

  @override
  String get showroomSignInTitle =>
      'Rezervasyonlarınızı görmek için giriş yapın';

  @override
  String get showroomSignInMessage =>
      'Kiralamalarınız, test sürüşleriniz, sunduğunuz arabalar ve sorularınız burada durur.';

  @override
  String get showroomNothingHere => 'Burada gösterilecek bir şey yok';

  @override
  String get showroomNoRentals => 'Henüz kiralama yok';

  @override
  String get showroomNoRentalsMessage =>
      'Kiraladığınız arabalar burada görünür.';

  @override
  String get showroomSeeCarsForRent => 'Kiralık arabalara bak';

  @override
  String showroomDayToDay(String from, String to) {
    return '$from - $to';
  }

  @override
  String get showroomNoTestDrives => 'Henüz test sürüşü yok';

  @override
  String get showroomNoTestDrivesMessage =>
      'Bir arabanın sayfasından ayarlayın.';

  @override
  String get showroomOfferAnother => 'Başka bir araba sun';

  @override
  String get showroomNoCarsOffered => 'Henüz araba sunmadınız';

  @override
  String get showroomNoCarsOfferedMessage =>
      'Arabanızı sunun, galeri size teklif versin.';

  @override
  String showroomOfferOf(String amount) {
    return 'Teklif: $amount';
  }

  @override
  String get showroomAskShowroom => 'Galeriye bir soru sorun';

  @override
  String get showroomNoInquiries => 'Henüz soru yok';

  @override
  String get showroomNoInquiriesMessage =>
      'Galeriye sorduğunuz sorular yanıtlarıyla burada görünür.';

  @override
  String get showroomCarOffered => 'Sunulan araba';

  @override
  String get showroomTheirOffer => 'Galerinin teklifi';

  @override
  String get showroomWhatYouSent => 'Gönderdikleriniz';

  @override
  String get showroomTrim => 'Donanım paketi';

  @override
  String get showroomAskingPrice => 'İstenen fiyat';

  @override
  String get showroomPhotos => 'Fotoğraflar';

  @override
  String get showroomInquiry => 'Soru';

  @override
  String get showroomYouAsked => 'Sorunuz';

  @override
  String get showroomNoReplyYet =>
      'Henüz yanıt yok. Galeri yakında yanıtlayacak.';

  @override
  String get showroomRequested => 'Galeri bekleniyor';

  @override
  String get showroomCompleted => 'Tamamlandı';

  @override
  String get showroomReceived => 'Alındı';

  @override
  String get showroomContacted => 'İletişime geçildi';

  @override
  String get showroomOfferMade => 'Teklif verildi';

  @override
  String get showroomBought => 'Galeri satın aldı';

  @override
  String get showroomDeclined => 'Reddedildi';

  @override
  String get showroomWaitingReply => 'Yanıt bekleniyor';

  @override
  String get showroomAnswered => 'Yanıtlandı';

  @override
  String get showroomClosedInquiry => 'Kapandı';

  @override
  String get showroomSellOff => 'Araba satışı sunulmuyor';

  @override
  String get showroomSellSignIn =>
      'Arabanızı galeriye sunmak için giriş yapın.';

  @override
  String get showroomSellIntro =>
      'Arabanızı anlatın ve fotoğraf ekleyin. Galeri inceleyip size teklif versin.';

  @override
  String get showroomYourCar => 'Arabanız';

  @override
  String get showroomRequired => 'Gerekli';

  @override
  String showroomYearRule(int year) {
    return '1950 ile $year arası bir yıl';
  }

  @override
  String get showroomMileageKm => 'Kilometre';

  @override
  String get showroomTrimOptional => 'Donanım paketi (isteğe bağlı)';

  @override
  String get showroomColourOptional => 'Renk (isteğe bağlı)';

  @override
  String showroomPhotosCount(int count, int max) {
    return 'Fotoğraflar ($count/$max)';
  }

  @override
  String get showroomAddPhoto => 'Fotoğraf ekle';

  @override
  String get showroomRemovePhoto => 'Fotoğrafı kaldır';

  @override
  String get showroomPhotoType =>
      'En fazla 8 MB büyüklüğünde bir JPEG, PNG veya WebP fotoğraf seçin.';

  @override
  String get showroomPriceAndContact => 'Fiyat ve iletişim';

  @override
  String showroomAskingOptional(String currency) {
    return 'İstediğiniz fiyat, $currency (isteğe bağlı)';
  }

  @override
  String get showroomAskingHelp =>
      'Galerinin teklifini almak için boş bırakın.';

  @override
  String get showroomNotesOptional =>
      'Araba hakkında başka bir şey (isteğe bağlı)';

  @override
  String showroomSendingPhotos(int index, int total) {
    return 'Fotoğraf gönderiliyor: $index/$total';
  }

  @override
  String get showroomSendOffer => 'Galeriye gönder';

  @override
  String get showroomOfferSent =>
      'Gönderildi. Galeri size bir teklifle dönecek.';

  @override
  String get showroomSavedSignIn => 'Araba kaydetmek için giriş yapın';

  @override
  String get showroomSavedSignInMessage =>
      'Kaydedilen arabalar tüm cihazlarınızda kalır.';

  @override
  String get showroomNoSaved => 'Henüz kaydedilen araba yok';

  @override
  String get showroomNoSavedMessage =>
      'Burada tutmak için bir arabadaki kalbe dokunun.';

  @override
  String get showroomBrowseCars => 'Arabalara göz at';

  @override
  String get noNotificationsMessageShowroom =>
      'Kiralamalarınız, test sürüşleriniz ve teklifleriniz hakkındaki haberler burada görünür.';

  @override
  String get showroomNotFound => 'Bunu bulamadık. Kaldırılmış olabilir.';

  @override
  String get boutiquesTitle => 'Butikler';

  @override
  String get boutiquesLoading => 'Butikler yükleniyor';

  @override
  String get boutiquesEmptyTitle => 'Henüz butik yok';

  @override
  String get boutiquesEmptyMessage => 'Mağazanın butikleri burada görünecek.';

  @override
  String boutiqueProductCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count ürün',
      one: '1 ürün',
      zero: 'Ürün yok',
    );
    return '$_temp0';
  }

  @override
  String boutiqueFrom(String name) {
    return 'Satıcı: $name';
  }

  @override
  String boutiqueOpen(String name) {
    return '$name butiğini aç';
  }

  @override
  String get boutiqueNoProductsTitle => 'Burada henüz ürün yok';

  @override
  String get boutiqueNoProductsMessage =>
      'Bu butik henüz ürün eklemedi. Yakında tekrar bakın.';

  @override
  String boutiqueSubtotal(String name, String amount) {
    return '$name: $amount';
  }

  @override
  String offerBuyGetFree(int buy, int get) {
    return '$buy alana $get bedava';
  }

  @override
  String offerBuyGetPercent(int buy, int get, int percent) {
    return '$buy alana $get %$percent indirimli';
  }

  @override
  String offerSaving(String offer, String amount) {
    return '$offer: $amount kazancınız';
  }

  @override
  String get wheelTitle => 'Çarkı çevirin';

  @override
  String get wheelBannerText =>
      'Bir sonraki siparişiniz için indirim kodu kazanın.';

  @override
  String get wheelBannerButton => 'Çevir';

  @override
  String get wheelRuleOnce =>
      'Tek çevirme hakkı. Her ödül, tek bir sipariş için indirim kodudur.';

  @override
  String get wheelRuleDay =>
      'Günde bir çevirme hakkı. Her ödül, tek bir sipariş için indirim kodudur.';

  @override
  String get wheelRuleWeek =>
      'Haftada bir çevirme hakkı. Her ödül, tek bir sipariş için indirim kodudur.';

  @override
  String get wheelSpin => 'Çevir';

  @override
  String get wheelSignIn => 'Çevirmek için giriş yapın';

  @override
  String wheelNextSpin(String when) {
    return 'Sonraki çevirme: $when';
  }

  @override
  String get wheelNoMoreSpins => 'Çevirme hakkınızı kullandınız.';

  @override
  String wheelWon(String label) {
    return 'Kazandınız: $label';
  }

  @override
  String get wheelNoPrizeTitle => 'Bu sefer ödül yok';

  @override
  String get wheelNoPrizeMessage => 'Katıldığınız için teşekkürler.';

  @override
  String wheelPercentOff(int percent) {
    return 'Siparişinizde %$percent indirim';
  }

  @override
  String wheelAmountOff(String amount) {
    return 'Siparişinizde $amount indirim';
  }

  @override
  String wheelMinOrder(String amount) {
    return '$amount ve üzeri siparişlerde';
  }

  @override
  String get wheelYourCode => 'Kodunuz';

  @override
  String wheelCodeUntil(String date) {
    return 'Tek sipariş için, $date tarihine kadar';
  }

  @override
  String get wheelCodeExpired => 'Bu kodun süresi doldu.';

  @override
  String get wheelCopy => 'Kopyala';

  @override
  String get wheelCopied => 'Kod kopyalandı';

  @override
  String get wheelUseInCart => 'Sepette kullan';

  @override
  String get wheelClosedTitle => 'Çark şu an duruyor';

  @override
  String get wheelClosedMessage =>
      'Şu anda çevrilecek bir çark yok. Yakında tekrar bakın.';

  @override
  String get wheelLastPrize => 'Son ödülünüz';

  @override
  String wheelSemantics(String labels) {
    return 'Ödül çarkı: $labels';
  }

  @override
  String get groupBuyTitle => 'Birlikte al';

  @override
  String groupPricePill(String price) {
    return 'Grup fiyatı $price';
  }

  @override
  String groupUsualPrice(String price) {
    return 'Normal fiyat $price';
  }

  @override
  String groupJoinedOf(int members, int size) {
    return '$size kişiden $members kişi katıldı';
  }

  @override
  String groupPlacesLeft(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count kişi kaldı',
      one: '1 kişi kaldı',
    );
    return '$_temp0';
  }

  @override
  String groupEndsIn(String time) {
    return 'Bitişe $time';
  }

  @override
  String groupStartHint(int size) {
    return 'Grubu başlatın. $size kişi katıldığında herkes bu fiyatı alır.';
  }

  @override
  String get groupHowItWorks =>
      'Katılmak ücretsizdir. Grup dolunca bu fiyattan, 24 saat içinde ödeyeceğiniz bir sipariş alırsınız. Zamanında dolmazsa hiçbir ücret alınmaz.';

  @override
  String get groupJoin => 'Gruba katıl';

  @override
  String get groupSignInToJoin => 'Katılmak için giriş yapın';

  @override
  String groupYouAreIn(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count ürünle gruptasınız',
      one: '1 ürünle gruptasınız',
    );
    return '$_temp0';
  }

  @override
  String get groupLeave => 'Gruptan ayrıl';

  @override
  String get groupJoinedMessage =>
      'Gruptasınız! Grup dolunca size haber vereceğiz.';

  @override
  String get groupLeftMessage => 'Gruptan ayrıldınız.';

  @override
  String get groupCompleteMessage =>
      'Grup doldu! Siparişinizi 24 saat içinde ödeyin.';

  @override
  String get groupInvite => 'Arkadaşlarını davet et';

  @override
  String get myGroups => 'Gruplarım';

  @override
  String get myGroupsEmptyTitle => 'Henüz grup yok';

  @override
  String get myGroupsEmptyMessage =>
      'Grup fiyatı olan bir üründe bir gruba katılın, burada görünür.';

  @override
  String get groupStatusOpen => 'Açık';

  @override
  String get groupStatusComplete => 'Tamamlandı';

  @override
  String get groupStatusFailed => 'Tamamlanmadı';

  @override
  String groupPay(String amount) {
    return '$amount öde';
  }

  @override
  String groupPayBy(String when) {
    return 'Son ödeme: $when';
  }

  @override
  String groupPaid(String number) {
    return 'Ödendi · sipariş $number';
  }

  @override
  String groupAwaitingPayment(String number) {
    return 'Sipariş $number: ödemenizin mağaza tarafından onaylanması bekleniyor.';
  }

  @override
  String get groupPayEnded => 'Ödeme süresi sona erdi.';

  @override
  String get groupOrderCancelled =>
      '24 saat içinde ödenmediği için sipariş iptal edildi.';

  @override
  String get groupSoldOut =>
      'Siparişiniz oluşturulmadan tükendi. Sizden ücret alınmadı.';

  @override
  String get groupUnavailable =>
      'Artık satışta değil, bu yüzden sipariş oluşturulmadı. Sizden ücret alınmadı.';

  @override
  String get groupFailedNote =>
      'Zamanında yeterli kişi katılmadı. Sizden ücret alınmadı.';

  @override
  String get groupPaidMessage => 'Ödendi. Teşekkürler!';

  @override
  String get groupNotPaidMessage =>
      'Henüz ödenmedi. Gruplarım\'dan ödeyebilirsiniz.';

  @override
  String groupProgressSemantics(int members, int size) {
    return 'Grup: $size kişiden $members kişi katıldı';
  }

  @override
  String get groupPlaceHint => 'Grup dolunca siparişiniz buraya gönderilir.';

  @override
  String get shopLiveTitle => 'Canlı alışveriş';

  @override
  String get shopLiveNowBadge => 'Şimdi canlı';

  @override
  String get shopLiveBannerText => 'İzleyin ve ürünleri biz gösterirken alın.';

  @override
  String get shopLiveBannerWatch => 'İzle';

  @override
  String shopLiveBannerNext(String when) {
    return 'Sonraki canlı yayın: $when';
  }

  @override
  String get shopLiveBannerDetails => 'Ayrıntılar';

  @override
  String get shopLiveStartsIn => 'Başlamasına kalan';

  @override
  String shopLiveStartsAt(String when) {
    return 'Başlangıç: $when';
  }

  @override
  String get shopLiveStartingSoon => 'Yakında başlıyor';

  @override
  String get shopLiveUnitDays => 'gün';

  @override
  String get shopLiveUnitHours => 'saat';

  @override
  String get shopLiveUnitMinutes => 'dk';

  @override
  String get shopLiveUnitSeconds => 'sn';

  @override
  String get shopLiveRemindMe => 'Bana hatırlat';

  @override
  String get shopLiveRemindSignIn => 'Hatırlatma için giriş yapın';

  @override
  String get shopLiveReminded => 'Size hatırlatacağız';

  @override
  String get shopLiveRemindedHint =>
      'Yayın başladığında bir bildirim alacaksınız.';

  @override
  String get shopLiveRemindOff => 'Hatırlatmayı kaldır';

  @override
  String get shopLiveNowShowing => 'Şu an gösterilen';

  @override
  String get shopLiveProducts => 'Bu yayında';

  @override
  String get shopLiveEndedTitle => 'Bu canlı yayın sona erdi';

  @override
  String get shopLiveEndedMessage =>
      'Yayındaki ürünleri yine de alabilirsiniz.';

  @override
  String get shopLiveCancelledTitle => 'Bu canlı yayın iptal edildi';

  @override
  String get shopLiveCancelledMessage =>
      'Bu yayın yapılmayacak. Ürünlerini yine de alabilirsiniz.';

  @override
  String shopLiveOpenOn(String platform) {
    return '$platform üzerinde aç';
  }

  @override
  String shopLiveVideoSemantics(String title) {
    return 'Canlı yayın videosu: $title';
  }

  @override
  String get shopLiveMissingTitle => 'Bu canlı yayın mevcut değil';

  @override
  String get shopLiveMissingMessage =>
      'Kaldırılmış olabilir. Bunun yerine mağazaya göz atın.';

  @override
  String get roadTabNow => 'Şimdi';

  @override
  String get roadTabJobs => 'İşler';

  @override
  String get roadTabDays => 'Günlerim';

  @override
  String get roadHeadingTo => 'Şu an gittiğiniz yer';

  @override
  String get roadPickUpFrom => 'Teslim alın';

  @override
  String get roadCollectCash => 'Nakit tahsil edin';

  @override
  String get roadNothingToCollect => 'Tahsilat yok';

  @override
  String get roadNewJobs => 'Yeni işler';

  @override
  String get roadCashToday => 'Bugünkü nakit';

  @override
  String get roadDeliveredToday => 'Bugün teslim edilen';

  @override
  String get roadCashCollected => 'Tahsil edilen nakit';

  @override
  String get roadDeliveries => 'Teslimatlar';

  @override
  String get roadDistance => 'Mesafe';

  @override
  String get roadKm => 'km';

  @override
  String get roadGoOnDuty => 'Göreve başla';

  @override
  String get roadOffTitle => 'Görevde değilsiniz';

  @override
  String get roadOffMessage => 'Dönene kadar size yeni iş teklif edilmez.';

  @override
  String get roadFreeTitle => 'Yol açık';

  @override
  String get roadFreeMessage =>
      'Şu anda işiniz yok. Yeni iş burada görünür ve bildirim alırsınız.';

  @override
  String get roadMine => 'Sizde';

  @override
  String get roadAssignedByCompany =>
      'İşleri size şirketiniz verir. Verildiğinde burada görünür.';

  @override
  String get roadNoneWaiting => 'Şu anda kurye bekleyen iş yok.';

  @override
  String get roadGoOnToSee => 'Bekleyen işleri görmek için göreve başlayın.';

  @override
  String get roadTake => 'İşi al';

  @override
  String get roadSlidePickedUp => 'Teslim alınca kaydırın';

  @override
  String get roadSlideOnTheWay => 'Yola çıkınca kaydırın';

  @override
  String get roadSlideDelivered => 'Teslim edince kaydırın';

  @override
  String get roadCall => 'Ara';

  @override
  String get roadDetails => 'İş ayrıntıları';

  @override
  String get roadStages => 'Şimdiye kadar olanlar';

  @override
  String get roadDone => 'Biten işler';

  @override
  String get roadNoneDone => 'Son 30 günde biten işleriniz burada görünür.';

  @override
  String get roadPeriodToday => 'Bugün';

  @override
  String get roadPeriodWeek => '7 gün';

  @override
  String get roadPeriodMonth => '30 gün';

  @override
  String get roadCashNote =>
      'Müşterilerin şirketiniz adına size nakit ödediği tutardır, ücretiniz değildir.';

  @override
  String get roadDeliveredTitle => 'Teslim edildi';

  @override
  String roadDeliveredCash(String amount) {
    return 'Bu işten şirketinize ait $amount nakit sizde.';
  }

  @override
  String get roadNext => 'Devam et';

  @override
  String roadContactCompany(String company) {
    return '$company ile iletişim';
  }

  @override
  String roadMoreJobs(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Sizde $count iş daha var',
      one: 'Sizde 1 iş daha var',
    );
    return '$_temp0';
  }

  @override
  String roadSince(String time) {
    return '$time itibarıyla';
  }

  @override
  String get roadMarkDelivered => 'Şimdi teslim edildi olarak işaretlensin mi?';

  @override
  String get roadMarkDeliveredMessage =>
      'Müşteriye paketinin teslim edildiği bildirilir.';

  @override
  String get roadRecenter => 'Tüm yolu göster';

  @override
  String get roadSignInTitle => 'Şirketlerinizle yoldasınız';

  @override
  String get roadPay => 'Ücretiniz';

  @override
  String get roadEarned => 'Kazandığınız';

  @override
  String get roadEarnedToday => 'Bugünkü kazanç';

  @override
  String get roadPayNote =>
      'Ücretiniz şirketinizin belirlediği tutarlarla hesaplanır ve size şirketiniz öder. Nakit şirketinize aittir.';

  @override
  String giftSentenceName(String name) {
    return '$name için çiçekler';
  }

  @override
  String giftSentenceOccasion(String words) {
    return '$words demek için';
  }

  @override
  String giftSentenceCity(String city) {
    return 'yer: $city';
  }

  @override
  String giftSentenceWhen(String when) {
    return 'teslimat $when';
  }

  @override
  String get giftSentenceNameHint => 'adı';

  @override
  String get giftSentenceOccasionHint => 'güzel bir söz';

  @override
  String get giftSentenceCityHint => 'şehir';

  @override
  String get giftSentenceWhenHint => 'seçtiğiniz gün';

  @override
  String get giftSentenceNameTitle => 'Çiçekler kime?';

  @override
  String get giftSentenceOccasionTitle => 'Ne söylemek istersiniz?';

  @override
  String get giftSentenceCityTitle => 'Nereye gidiyor?';

  @override
  String get giftSentenceWhenTitle => 'Ne zaman ulaşsın?';

  @override
  String get giftSentenceShow => 'Çiçekleri göster';

  @override
  String get giftSentenceKept => 'Yanıtlarınız siparişi sizin için doldurur.';

  @override
  String get giftPhraseLove => 'seni seviyorum';

  @override
  String get giftPhraseBirthday => 'iyi ki doğdun';

  @override
  String get giftPhraseAnniversary => 'nice mutlu yıllara';

  @override
  String get giftPhraseCongratulations => 'tebrikler';

  @override
  String get giftPhraseBaby => 'hoş geldin bebek';

  @override
  String get giftPhraseGetWell => 'geçmiş olsun';

  @override
  String get giftPhraseThanks => 'teşekkür ederim';

  @override
  String get giftPhraseSorry => 'özür dilerim';

  @override
  String get giftPhraseSympathy => 'yanındayım';

  @override
  String get giftPhraseEid => 'hayırlı bayramlar';

  @override
  String get giftPhraseMothers => 'anneler günün kutlu olsun';

  @override
  String giftCardWrites(String name) {
    return '$name için bir kart';
  }

  @override
  String get giftCardSomeone => 'sevdiğiniz biri';

  @override
  String get giftCardUse => 'Bu kartı kullan';

  @override
  String get giftCardAnother => 'Başka bir söz';

  @override
  String get giftCardKept => 'Siparişiniz için saklandı';

  @override
  String get showcaseTurnHint => 'Çiçeği çevirin: her yaprak bir buket';

  @override
  String get flowerRed => 'Kırmızı';

  @override
  String get flowerPink => 'Pembe';

  @override
  String get flowerOrange => 'Turuncu';

  @override
  String get flowerYellow => 'Sarı';

  @override
  String get flowerWhite => 'Beyaz';

  @override
  String get flowerPurple => 'Mor';

  @override
  String get flowerBlue => 'Mavi';

  @override
  String giftClock(int hours, int minutes) {
    return 'Bugün teslim için $hours sa $minutes dk içinde sipariş verin';
  }

  @override
  String flowerStems(int count) {
    return '$count dal';
  }

  @override
  String flowerEach(String price) {
    return 'dalı $price';
  }

  @override
  String get flowerShopTitle => 'Tüm buketler';

  @override
  String get flowerViewCards => 'Kartlar';

  @override
  String get flowerViewIndex => 'Dizin';

  @override
  String get realtyTabHome => 'Keşfet';

  @override
  String get realtyTabMine => 'Evim';

  @override
  String get realtyProjects => 'Projeler';

  @override
  String get realtyProperties => 'Gayrimenkuller';

  @override
  String realtyFrom(String price) {
    return '$price başlayan';
  }

  @override
  String get realtyAskPrice => 'Fiyat sorun';

  @override
  String get realtyForSale => 'Satılık';

  @override
  String get realtyForRent => 'Kiralık';

  @override
  String get realtyReadyNow => 'Şimdi hazır';

  @override
  String realtyHandover(String date) {
    return 'Teslim $date';
  }

  @override
  String realtyArea(String area) {
    return '$area m²';
  }

  @override
  String realtyAreaFeet(String area) {
    return '$area ft²';
  }

  @override
  String realtyFloor(String floor) {
    return '$floor. kat';
  }

  @override
  String get realtyGround => 'Zemin kat';

  @override
  String realtyUnit(String code) {
    return 'Daire $code';
  }

  @override
  String get realtyAvailable => 'Müsait';

  @override
  String get realtyReserved => 'Ayrıldı';

  @override
  String get realtySold => 'Satıldı';

  @override
  String get realtySeeProject => 'Projeyi keşfet';

  @override
  String get realtyPickFloor => 'Dairelerini görmek için bir kata dokunun';

  @override
  String get realtyModels => 'Daire tipleri';

  @override
  String get realtyFeatures => 'Özellikler';

  @override
  String get realtyAbout => 'Hakkında';

  @override
  String get realtyLocation => 'Konum';

  @override
  String get realtyOpenMap => 'Haritayı aç';

  @override
  String get realtyFloorPlan => 'Kat planı';

  @override
  String get realtyTour => 'İçini gezin';

  @override
  String get realtyTourHint => 'Çevrenize bakmak için sürükleyin';

  @override
  String get realtyVideo => 'Videoyu izle';

  @override
  String get realtyInstalments => 'Taksitleriniz';

  @override
  String get realtyDown => 'Peşinat';

  @override
  String realtyOverYears(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count yılda',
    );
    return '$_temp0';
  }

  @override
  String get realtyEvery1 => 'her ay';

  @override
  String get realtyEvery3 => 'her 3 ayda';

  @override
  String get realtyEvery6 => 'her 6 ayda';

  @override
  String get realtyEvery12 => 'her yıl';

  @override
  String get realtyPlanNote => 'Peşinat ve taksitlerin toplamı fiyata eşittir.';

  @override
  String get realtyBookVisit => 'Ziyaret ayırt';

  @override
  String get realtyAsk => 'Soru sorun';

  @override
  String get realtyAskHint => 'Ne öğrenmek istersiniz?';

  @override
  String get realtySend => 'Gönder';

  @override
  String get realtyAsked => 'Gönderildi. Ofis sizinle iletişime geçecek.';

  @override
  String get realtyChooseDay => 'Günü seçin';

  @override
  String get realtyChooseTime => 'Saati seçin';

  @override
  String get realtyNote => 'Bilmemiz gereken bir şey var mı? (isteğe bağlı)';

  @override
  String get realtyVisitBooked => 'Ziyaretiniz ayrıldı';

  @override
  String get realtyVisitBookedText => 'Ofis yakında onaylayacak.';

  @override
  String get realtyNoSlots =>
      'Şu anda uygun saat yok. Lütfen ofisle iletişime geçin.';

  @override
  String get realtyCall => 'Ara';

  @override
  String get realtySearchHint => 'Proje, semt veya daire no';

  @override
  String get realtyAny => 'Tümü';

  @override
  String get realtyBudget => 'Bütçe';

  @override
  String realtyUpTo(String price) {
    return 'En çok $price';
  }

  @override
  String get realtyKind => 'Tür';

  @override
  String get realtyBedroomsLabel => 'Yatak odası';

  @override
  String get realtyBathroomsLabel => 'Banyo';

  @override
  String get realtyAreaLabel => 'Alan';

  @override
  String get realtyPriceLabel => 'Fiyat';

  @override
  String get realtyFloorLabel => 'Kat';

  @override
  String realtyAtLeast(int count) {
    return '$count+';
  }

  @override
  String realtyShowHomes(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count daireyi göster',
      zero: 'Daire yok',
    );
    return '$_temp0';
  }

  @override
  String realtyAvailableCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count daire müsait',
      zero: 'Müsait daire yok',
    );
    return '$_temp0';
  }

  @override
  String realtyBedrooms(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count yatak odası',
    );
    return '$_temp0';
  }

  @override
  String get realtyClear => 'Temizle';

  @override
  String get realtyFilters => 'Filtrele';

  @override
  String get realtySortArea => 'Önce en geniş';

  @override
  String get realtyNothing => 'Sonuç yok';

  @override
  String get realtyNothingText => 'Aramanızı değiştirin ya da ofise sorun.';

  @override
  String get realtySavedEmpty => 'Henüz kayıt yok';

  @override
  String get realtySavedEmptyText =>
      'Burada saklamak ve karşılaştırmak için kalbe dokunun.';

  @override
  String get realtyCompare => 'Karşılaştır';

  @override
  String get realtyCompareText =>
      'Karşılaştırmak için iki veya üç daire seçin.';

  @override
  String get realtySave => 'Kaydet';

  @override
  String get realtyUnsave => 'Kayıtlardan çıkar';

  @override
  String get realtyVisits => 'Ziyaretlerim';

  @override
  String get realtyVisitRequested => 'Onay bekleniyor';

  @override
  String get realtyVisitConfirmed => 'Onaylandı';

  @override
  String get realtyVisitDone => 'Gezildi';

  @override
  String get realtyVisitMissed => 'Kaçırıldı';

  @override
  String get realtyVisitCancelled => 'İptal edildi';

  @override
  String get realtyCancelVisit => 'Ziyareti iptal et';

  @override
  String get realtyCancelVisitSure => 'Bu ziyaret iptal edilsin mi?';

  @override
  String realtyContract(String number) {
    return 'Sözleşme $number';
  }

  @override
  String get realtyContractRead => 'Oku ve onayla';

  @override
  String get realtyPaid => 'Ödenen';

  @override
  String get realtyLeft => 'Kalan';

  @override
  String realtyNextPayment(String amount, String date) {
    return 'Sonraki ödeme: $amount, $date';
  }

  @override
  String get realtyLate => 'Gecikti';

  @override
  String get realtyPayments => 'Ödemeler';

  @override
  String realtyInstalmentN(String n) {
    return '$n. taksit';
  }

  @override
  String get realtyTerms => 'Şartlar';

  @override
  String get realtyAgree => 'Sözleşmeyi okudum ve kabul ediyorum.';

  @override
  String get realtyFullName => 'Tam adınız';

  @override
  String get realtySign => 'Onayla ve imzala';

  @override
  String realtySigned(String date, String name) {
    return '$name imzaladı, $date';
  }

  @override
  String get realtySignedDone => 'İmzalandı. Yeni eviniz hayırlı olsun!';

  @override
  String get realtyMineEmpty => 'Ziyaretleriniz ve sözleşmeniz burada olacak';

  @override
  String get realtySignInText =>
      'Ziyaretlerinizi, sözleşmenizi ve ödemelerinizi takip etmek için giriş yapın.';

  @override
  String get realtyNoProjects => 'İlk projeler yolda';

  @override
  String get realtyOffice => 'Bize ulaşın';

  @override
  String get hsTabHome => 'Hizmetler';

  @override
  String get hsTabOrders => 'Taleplerim';

  @override
  String get hsTabWork => 'İşlerim';

  @override
  String get hsYourAddress => 'Adresiniz';

  @override
  String get hsSetAddress => 'Adresinizi belirleyin';

  @override
  String get hsChangeAddress => 'Adresi değiştir';

  @override
  String hsNearestJob(String job) {
    return 'En yakın $job';
  }

  @override
  String get hsNearYou => 'Size en yakın';

  @override
  String get hsTopRated => 'En yüksek puanlı';

  @override
  String get hsNew => 'Yeni';

  @override
  String hsMeters(String m) {
    return '$m m';
  }

  @override
  String get hsAway => 'uzaklık';

  @override
  String get hsNotServed => 'Bu adreste henüz hizmet vermiyoruz.';

  @override
  String get hsNobodyNear => 'Şu anda bu adresin yakınında müsait kimse yok.';

  @override
  String get hsConfirmAddress => 'Adresi onayla';

  @override
  String get hsMoveMap => 'Haritayı kapınıza getirin';

  @override
  String get hsSearchStreet => 'Sokak arayın';

  @override
  String get hsNoStreet => 'Bu isimde bir yer yok';

  @override
  String get hsDoor => 'Kat, daire veya tarif';

  @override
  String get hsWhatProblem => 'Sorun nedir?';

  @override
  String get hsWhichService => 'Neye ihtiyacınız var?';

  @override
  String get hsOtherProblem => 'Başka bir şey';

  @override
  String get hsDescribe => 'Birkaç kelimeyle anlatın';

  @override
  String get hsSend => 'Talebi gönder';

  @override
  String get hsAddPhoto => 'Fotoğraf ekle';

  @override
  String get hsCamera => 'Fotoğraf çek';

  @override
  String get hsGallery => 'Fotoğraflardan seç';

  @override
  String get hsNow => 'Şimdi';

  @override
  String get hsWhen => 'Ne zaman?';

  @override
  String get hsDayOver => 'Bugün için saat kalmadı. Başka bir gün seçin.';

  @override
  String hsFirstTo(String name) {
    return 'Önce $name alır';
  }

  @override
  String get hsCash => 'Nakit';

  @override
  String get hsCard => 'Kart';

  @override
  String hsAskFor(String name) {
    return '$name iste';
  }

  @override
  String get hsWorks => 'Önceki işten fotoğraf';

  @override
  String hsRatings(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count puan',
      zero: 'henüz puan yok',
    );
    return '$_temp0';
  }

  @override
  String hsJobs(int count) {
    return 'iş';
  }

  @override
  String hsPrices(int count) {
    return 'teklif';
  }

  @override
  String get hsAsking =>
      'Size en yakın kişilere sorduk. Fiyatları buraya gelecek.';

  @override
  String hsUntil(String time) {
    return 'Fiyatlar $time saatine kadar gelir';
  }

  @override
  String get hsTagNearest => 'Size en yakın';

  @override
  String get hsTagCheapest => 'En düşük fiyat';

  @override
  String get hsTagRated => 'En yüksek puanlı';

  @override
  String hsChoosePrice(String price) {
    return '$price seç';
  }

  @override
  String get hsArrival => 'Varış';

  @override
  String get hsWarranty => 'Garanti';

  @override
  String get hsPaying => 'İş sonrası ödeme';

  @override
  String hsDays(int count) {
    return '$count gün';
  }

  @override
  String hsMinutes(int count) {
    return 'dakika';
  }

  @override
  String get hsCancelRequest => 'Talebi iptal et';

  @override
  String get hsCancelSure => 'Talep iptal edilsin mi?';

  @override
  String get hsWaitingPrices => 'Fiyatlar bekleniyor';

  @override
  String hsChosen(String name) {
    return '$name hazırlanıyor';
  }

  @override
  String hsOnTheWay(String name) {
    return '$name yolda';
  }

  @override
  String hsArrived(String name) {
    return '$name kapıda';
  }

  @override
  String hsWorking(String name) {
    return '$name çalışıyor';
  }

  @override
  String get hsDone => 'Tamamlandı';

  @override
  String get hsCancelled => 'İptal edildi';

  @override
  String get hsExpired => 'Zamanında yanıt gelmedi';

  @override
  String get hsAskAgain => 'Tekrar sor';

  @override
  String get hsMessage => 'Mesaj';

  @override
  String get hsMessages => 'Mesajlar';

  @override
  String get hsMessagesEmpty =>
      'Yardımcı olacak her şeyi yazın: giriş, park yeri, kat.';

  @override
  String get hsMessagesClosed => 'İş bitti, bu yüzden konuşma kapandı.';

  @override
  String get hsWrite => 'Mesaj yazın';

  @override
  String hsHowWas(String name) {
    return '$name nasıldı?';
  }

  @override
  String get hsRateHint => 'Eklemek istediğiniz bir şey var mı? (isteğe bağlı)';

  @override
  String get hsSendRating => 'Puanı gönder';

  @override
  String get hsThanks => 'Teşekkürler';

  @override
  String hsPayNow(String price) {
    return '$price öde';
  }

  @override
  String get hsPaid => 'Ödendi';

  @override
  String get hsNotPaid => 'Henüz ödenmedi';

  @override
  String hsWarrantyUntil(String date) {
    return '$date tarihine kadar garantili';
  }

  @override
  String get hsWarrantyOver => 'Garanti süresi doldu';

  @override
  String get hsWarrantyJob => 'Garanti kapsamında ücretsiz';

  @override
  String get hsRepairAgain => 'Ücretsiz tekrar onar';

  @override
  String get hsRepairHint => 'Tekrar ne oldu?';

  @override
  String get hsComplain => 'Şikayette bulun';

  @override
  String get hsComplainHint => 'Şirkete ne olduğunu anlatın';

  @override
  String get hsComplaintSent => 'Şikayetiniz şirkete ulaştı';

  @override
  String get hsComplaintOpen => 'Şikayetiniz inceleniyor';

  @override
  String get hsComplaintReply => 'Şirketin yanıtı';

  @override
  String get hsCallCompany => 'Şirketi ara';

  @override
  String get hsOrdersEmpty => 'Talepleriniz garantisiyle burada olacak.';

  @override
  String get hsWorkWithUs => 'Bizimle çalışın';

  @override
  String get hsJoinTitle => 'Yakınınızda iş';

  @override
  String get hsJoinText =>
      'Yakınınızdakiler ister, siz fiyatınızı gönderirsiniz ve ne kadar uzağa gideceğinizi seçersiniz.';

  @override
  String get hsJoin => 'İş başvurusu yap';

  @override
  String get hsJoinAgain => 'Tekrar başvur';

  @override
  String get hsJoinClosed => 'Şu anda yeni kimse almıyoruz';

  @override
  String get hsJoinClosedText => 'Zaten bizimle çalışıyorsanız şirketi arayın.';

  @override
  String get hsWaiting => 'Belgelerinizi inceliyoruz';

  @override
  String get hsWaitingText => 'Başlayabileceğiniz zaman bildirim alacaksınız.';

  @override
  String get hsRefused => 'Başvurunuz kabul edilmedi';

  @override
  String get hsRefusedText =>
      'Gönderdiklerinizi değiştirip tekrar başvurabilirsiniz.';

  @override
  String get hsPaused => 'Hesabınız duraklatıldı';

  @override
  String get hsPausedText =>
      'Şirket duraklattı. Nedenini öğrenmek için arayın.';

  @override
  String get hsOnline => 'Talep alıyorum';

  @override
  String get hsOffline => 'Kapalı';

  @override
  String get hsNoneNear => 'Şu an yakınınızda talep yok';

  @override
  String get hsNoneNearText => 'Bir sonrakinde bildirim alacaksınız.';

  @override
  String get hsYouAreOff => 'Kapalısınız';

  @override
  String get hsYouAreOffText =>
      'Yukarıdan açın, yakınınızdaki talepler buraya gelsin.';

  @override
  String get hsWorkArea => 'Çalıştığınız yer';

  @override
  String get hsMoveMapWork => 'Haritayı çıkış noktanıza getirin';

  @override
  String get hsChooseOnMap => 'Haritadan seçin';

  @override
  String get hsOnMap => 'Haritada';

  @override
  String get hsMyPage => 'Sayfanız';

  @override
  String get hsAskedForYou => 'Sizi istedi';

  @override
  String get hsSendPrice => 'Fiyatınızı gönderin';

  @override
  String get hsChangePrice => 'Fiyatı değiştir';

  @override
  String get hsYourPrice => 'Fiyatınız';

  @override
  String hsYourPriceIs(String price) {
    return 'Fiyatınız: $price';
  }

  @override
  String get hsPriceSent => 'Fiyatınız müşteriye ulaştı';

  @override
  String get hsOfferNote => 'Müşteriye bir not (isteğe bağlı)';

  @override
  String get hsNone => 'Yok';

  @override
  String get hsPass => 'Bana uygun değil';

  @override
  String get hsWithdraw => 'Fiyatı geri çek';

  @override
  String get hsGo => 'Yoldayım';

  @override
  String get hsIAmThere => 'Kapıdayım';

  @override
  String get hsStart => 'İşe başla';

  @override
  String get hsStepDone => 'İş bitti';

  @override
  String get hsFinishSure => 'İş bitti mi?';

  @override
  String hsCollect(String price) {
    return '$price nakit alın';
  }

  @override
  String get hsCollected => 'Aldım, iş bitti';

  @override
  String get hsGiveBack => 'Bu işi yapamam';

  @override
  String get hsGiveBackSure => 'Bu iş bırakılsın mı? Müşteriye haber verilir.';

  @override
  String get hsDirections => 'Yol tarifi';

  @override
  String get hsStepNew => 'Yeni';

  @override
  String get hsStepWay => 'Yolda';

  @override
  String get hsStepThere => 'Kapıda';

  @override
  String get hsStepWorking => 'Çalışılıyor';

  @override
  String get hsYours => 'Bu işten payınız';

  @override
  String get hsNotRated => 'Müşteri henüz puanlamadı';

  @override
  String get hsYourPhoto => 'Fotoğrafınız';

  @override
  String get hsYourName => 'Adınız';

  @override
  String get hsWhatYouDo => 'Ne iş yaparsınız?';

  @override
  String get hsPapers => 'Belgeleriniz';

  @override
  String get hsPapersText =>
      'Kimliğinizi doğrulamak için yalnızca şirket görür.';

  @override
  String get hsAboutYou => 'Hakkınızda';

  @override
  String get hsAboutYouHint =>
      'Kaç yıldır çalıştığınız ve en iyi yaptığınız iş (isteğe bağlı)';

  @override
  String get hsSendApplication => 'Başvuruyu gönder';

  @override
  String get hsYourWorks => 'Fotoğraflarla işleriniz';

  @override
  String get hsSaid => 'İnsanlar ne dedi';

  @override
  String get hsJobsTitle => 'İşlerim';

  @override
  String get hsNoJobs =>
      'Planlanan bir şey yok. Müşterilerin size verdiği işler burada olacak.';

  @override
  String get hsPastJobs => 'Öncekiler';

  @override
  String get hsEarnings => 'Kazanç';

  @override
  String get hsOwedToYou => 'Şirketin size borcu';

  @override
  String get hsOwedText => 'Kartla ödenen işlerden payınız.';

  @override
  String get hsYouOwe => 'Şirkete borcunuz';

  @override
  String get hsYouOweText => 'Aldığınız nakitten şirketin payı.';

  @override
  String get hsToday => 'Bugün';

  @override
  String get hsWeek => '7 gün';

  @override
  String get hsMonth => '30 gün';

  @override
  String get hsRowJob => 'Kartla ödenen iş';

  @override
  String get hsRowShare => 'Nakit işten şirket payı';

  @override
  String get hsRowPaid => 'Size ödendi';

  @override
  String get hsRowGiven => 'Şirkete ödediniz';

  @override
  String get hsRowOther => 'Şirket düzeltmesi';
}
