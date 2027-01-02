// ignore: unused_import
import 'package:intl/intl.dart' as intl;

import 'app_localizations.dart';

// ignore_for_file: type=lint

/// The translations for German (`de`).
class AppLocalizationsDe extends AppLocalizations {
  AppLocalizationsDe([String locale = 'de']) : super(locale);

  @override
  String get languageName => 'Deutsch';

  @override
  String get tabHome => 'Start';

  @override
  String get tabCourses => 'Kurse';

  @override
  String get tabMyCourses => 'Meine Kurse';

  @override
  String get tabAccount => 'Konto';

  @override
  String get tabShop => 'Shop';

  @override
  String get tabCart => 'Warenkorb';

  @override
  String get tabBook => 'Buchen';

  @override
  String get tabAppointments => 'Termine';

  @override
  String get tabFavorites => 'Favoriten';

  @override
  String get tabMessages => 'Nachrichten';

  @override
  String get loadingPage => 'Seite wird geladen';

  @override
  String get pageEmptyTitle => 'Noch nichts vorhanden';

  @override
  String get playVideo => 'Video abspielen';

  @override
  String get savedItem => 'Gespeichert';

  @override
  String itemCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count Artikel',
      one: '$count Artikel',
    );
    return '$_temp0';
  }

  @override
  String get searchListingsHint => 'Ort oder Referenz';

  @override
  String get filters => 'Filter';

  @override
  String filtersActive(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Filter, $count aktiv',
      one: 'Filter, $count aktiv',
    );
    return '$_temp0';
  }

  @override
  String sortBy(String order) {
    return 'Sortierung: $order';
  }

  @override
  String get sortNewest => 'Neueste';

  @override
  String get sortPriceLowHigh => 'Preis aufsteigend';

  @override
  String get sortPriceHighLow => 'Preis absteigend';

  @override
  String get sortLargest => 'Größte zuerst';

  @override
  String get filterAll => 'Alle';

  @override
  String get filterAny => 'Beliebig';

  @override
  String get forSale => 'Zu verkaufen';

  @override
  String get forRent => 'Zu vermieten';

  @override
  String get featured => 'Empfohlen';

  @override
  String get negotiable => 'Verhandelbar';

  @override
  String pricePerMonth(String price) {
    return '$price / Monat';
  }

  @override
  String pricePerYear(String price) {
    return '$price / Jahr';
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
      other: '$count Schlafzimmer',
      one: '$count Schlafzimmer',
    );
    return '$_temp0';
  }

  @override
  String bathroomsCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count Badezimmer',
      one: '$count Badezimmer',
    );
    return '$_temp0';
  }

  @override
  String get loadingListings => 'Angebote werden geladen';

  @override
  String get loadingMoreListings => 'Weitere Angebote werden geladen';

  @override
  String get noListingsTitle => 'Keine Angebote gefunden';

  @override
  String get noListingsMessage =>
      'Versuchen Sie andere Wörter oder weniger Filter.';

  @override
  String get propertyType => 'Objektart';

  @override
  String get city => 'Stadt';

  @override
  String get district => 'Stadtteil';

  @override
  String get priceRange => 'Preis';

  @override
  String get areaRange => 'Fläche';

  @override
  String get bedrooms => 'Schlafzimmer';

  @override
  String get bathrooms => 'Badezimmer';

  @override
  String get minimum => 'Min.';

  @override
  String get maximum => 'Max.';

  @override
  String get reset => 'Zurücksetzen';

  @override
  String get showResults => 'Ergebnisse anzeigen';

  @override
  String get loadingListing => 'Angebot wird geladen';

  @override
  String listingReference(String reference) {
    return 'Ref. $reference';
  }

  @override
  String get keyFacts => 'Eckdaten';

  @override
  String get factArea => 'Fläche';

  @override
  String get factFloor => 'Etage';

  @override
  String get factYearBuilt => 'Baujahr';

  @override
  String get factFurnished => 'Möbliert';

  @override
  String get yes => 'Ja';

  @override
  String get no => 'Nein';

  @override
  String get features => 'Ausstattung';

  @override
  String get description => 'Beschreibung';

  @override
  String get watchVideo => 'Video ansehen';

  @override
  String get location => 'Lage';

  @override
  String get openInMaps => 'In Karten öffnen';

  @override
  String get contactOffice => 'Büro kontaktieren';

  @override
  String get call => 'Anrufen';

  @override
  String get whatsapp => 'WhatsApp';

  @override
  String get email => 'E-Mail';

  @override
  String get similarListings => 'Ähnliche Angebote';

  @override
  String get messageOffice => 'Büro anschreiben';

  @override
  String inquiryTemplate(String title) {
    return 'Hallo, ich interessiere mich für „$title“. Ist das Angebot noch verfügbar?';
  }

  @override
  String get writeMessage => 'Nachricht schreiben';

  @override
  String get send => 'Senden';

  @override
  String photoOf(int index, int total) {
    return 'Foto $index von $total';
  }

  @override
  String get saveToFavorites => 'Zu Favoriten hinzufügen';

  @override
  String get removeFromFavorites => 'Aus Favoriten entfernen';

  @override
  String get loadingFavorites => 'Favoriten werden geladen';

  @override
  String get noFavoritesTitle => 'Noch keine Favoriten';

  @override
  String get noFavoritesMessage =>
      'Tippen Sie bei einem Angebot auf das Herz, um es hier zu speichern.';

  @override
  String get browseListings => 'Angebote ansehen';

  @override
  String get favoritesSignInTitle => 'Speichern Sie Ihre Lieblingsimmobilien';

  @override
  String get favoritesSignInMessage =>
      'Melden Sie sich an, um Ihre Favoriten auf allen Geräten zu haben.';

  @override
  String get messagesSignInTitle => 'Sprechen Sie mit dem Büro';

  @override
  String get messagesSignInMessage =>
      'Melden Sie sich an, um dem Büro zu einem Angebot zu schreiben.';

  @override
  String get signIn => 'Anmelden';

  @override
  String get loadingMessages => 'Nachrichten werden geladen';

  @override
  String get noMessagesTitle => 'Noch keine Nachrichten';

  @override
  String get noMessagesMessage => 'Ihre Fragen zu Angeboten erscheinen hier.';

  @override
  String unreadMessages(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count ungelesene Nachrichten',
      one: '$count ungelesene Nachricht',
    );
    return '$_temp0';
  }

  @override
  String messageFromYou(String text) {
    return 'Sie: $text';
  }

  @override
  String messageFromOffice(String text) {
    return 'Büro: $text';
  }

  @override
  String get conversationClosed => 'Diese Unterhaltung ist beendet.';

  @override
  String get progress => 'Fortschritt';

  @override
  String get seeAll => 'Alle ansehen';

  @override
  String get loading => 'Wird geladen';

  @override
  String get offlineTitle => 'Sie sind offline';

  @override
  String get errorTitle => 'Etwas ist schiefgelaufen';

  @override
  String get tryAgain => 'Erneut versuchen';

  @override
  String get cancel => 'Abbrechen';

  @override
  String durationMinutes(int minutes) {
    return '$minutes Min.';
  }

  @override
  String durationHours(int hours) {
    return '$hours Std.';
  }

  @override
  String durationHoursMinutes(int hours, int minutes) {
    return '$hours h $minutes min';
  }

  @override
  String get back => 'Zurück';

  @override
  String tabPosition(String label, int index, int count) {
    return '$label, Tab $index von $count';
  }

  @override
  String get mainNavigation => 'Hauptnavigation';

  @override
  String get sideMenuOpen => 'Menü öffnen';

  @override
  String tabWithCount(String label, int count) {
    return '$label, $count';
  }

  @override
  String get maintenanceTitle => 'Wir sind gleich zurück';

  @override
  String maintenanceMessage(String name) {
    return '$name wird gerade aktualisiert. Bitte versuchen Sie es in Kürze noch einmal.';
  }

  @override
  String get updateRequiredTitle => 'Update erforderlich';

  @override
  String updateRequiredMessage(String name) {
    return 'Eine neue Version von $name ist verfügbar. Aktualisieren Sie die App, um weiterzulernen.';
  }

  @override
  String updateRequiredMessageApp(String name) {
    return 'Eine neue Version von $name ist verfügbar. Aktualisieren Sie die App, um sie weiter zu nutzen.';
  }

  @override
  String get updateNow => 'Jetzt aktualisieren';

  @override
  String get updateRecommendedTitle => 'Eine neue Version ist da';

  @override
  String updateRecommendedMessage(String name) {
    return 'Eine neuere Version von $name ist im Store. Jetzt aktualisieren oder weitermachen und später aktualisieren.';
  }

  @override
  String appPausedTitle(String name) {
    return '$name ist pausiert';
  }

  @override
  String appPausedMessage(String name) {
    return 'Der Inhaber von $name kann die App wieder aktivieren. Nehmen Sie Kontakt auf, um mehr zu erfahren, oder versuchen Sie es später.';
  }

  @override
  String get trialEndedTitle => 'Die kostenlose Testphase ist beendet';

  @override
  String trialEndedMessage(String name) {
    return '$name funktioniert wieder, sobald der Inhaber einen Tarif wählt und bezahlt.';
  }

  @override
  String get trialEndedChoose => 'Tarif wählen';

  @override
  String contactOwner(String name) {
    return '$name kontaktieren';
  }

  @override
  String membersClosedTitle(String name) {
    return '$name nimmt derzeit keine neuen Mitglieder auf';
  }

  @override
  String membersClosedMessage(String name) {
    return 'Wenden Sie sich an $name, um nach einer Aufnahme zu fragen. Wenn Sie bereits ein Konto haben, melden Sie sich mit Ihrer bisherigen Nummer an.';
  }

  @override
  String get connectionTitle => 'Keine Verbindung möglich';

  @override
  String get done => 'Fertig';

  @override
  String get close => 'Schließen';

  @override
  String get videoQualityAuto => 'Auto';

  @override
  String get errorTimeout =>
      'Zeitüberschreitung bei der Verbindung. Prüfen Sie Ihr Internet und versuchen Sie es erneut.';

  @override
  String get errorCancelled => 'Die Anfrage wurde abgebrochen.';

  @override
  String get errorNetwork =>
      'Keine Verbindung möglich. Prüfen Sie Ihr Internet und versuchen Sie es erneut.';

  @override
  String get error401 =>
      'Ihre Sitzung ist abgelaufen. Bitte melden Sie sich erneut an.';

  @override
  String get error403 => 'Sie haben darauf keinen Zugriff.';

  @override
  String get error404 => 'Wir konnten nicht finden, wonach Sie gesucht haben.';

  @override
  String get error429 =>
      'Zu viele Versuche. Bitte warten Sie kurz und versuchen Sie es erneut.';

  @override
  String get error503 =>
      'Die App ist gerade nicht verfügbar. Bitte versuchen Sie es später noch einmal.';

  @override
  String get errorGeneric =>
      'Etwas ist schiefgelaufen. Bitte versuchen Sie es erneut.';

  @override
  String get errorInvalidResponse =>
      'Die App hat eine Antwort erhalten, die sie nicht lesen konnte.';

  @override
  String get errorPurchaseNotAllowed =>
      'Dieser Kurs ist in Ihrem Konto noch nicht verfügbar.';

  @override
  String get free => 'Kostenlos';

  @override
  String get questionSingleChoice => 'Einfachauswahl';

  @override
  String get questionMultipleChoice => 'Mehrfachauswahl';

  @override
  String get questionTrueFalse => 'Richtig oder falsch';

  @override
  String get questionShortAnswer => 'Kurzantwort';

  @override
  String get questionOpenEnded => 'Freie Antwort';

  @override
  String get questionFillInBlank => 'Lückentext';

  @override
  String get questionOrdering => 'Reihenfolge';

  @override
  String get questionMatching => 'Zuordnung';

  @override
  String get questionImageAnswer => 'Bildantwort';

  @override
  String get questionOther => 'Frage';

  @override
  String get attemptPassed => 'Bestanden';

  @override
  String get attemptFailed => 'Nicht bestanden';

  @override
  String get attemptPendingReview => 'Wird geprüft';

  @override
  String countryName(String code) {
    String _temp0 = intl.Intl.selectLogic(code, {
      'AF': 'Afghanistan',
      'AL': 'Albanien',
      'DZ': 'Algerien',
      'AR': 'Argentinien',
      'AU': 'Australien',
      'AT': 'Österreich',
      'AZ': 'Aserbaidschan',
      'BH': 'Bahrain',
      'BD': 'Bangladesch',
      'BE': 'Belgien',
      'BA': 'Bosnien und Herzegowina',
      'BR': 'Brasilien',
      'BG': 'Bulgarien',
      'CA': 'Kanada',
      'CN': 'China',
      'HR': 'Kroatien',
      'CY': 'Zypern',
      'CZ': 'Tschechien',
      'DK': 'Dänemark',
      'EG': 'Ägypten',
      'FI': 'Finnland',
      'FR': 'Frankreich',
      'GE': 'Georgien',
      'DE': 'Deutschland',
      'GR': 'Griechenland',
      'HU': 'Ungarn',
      'IN': 'Indien',
      'ID': 'Indonesien',
      'IR': 'Iran',
      'IQ': 'Irak',
      'IE': 'Irland',
      'IT': 'Italien',
      'JP': 'Japan',
      'JO': 'Jordanien',
      'KZ': 'Kasachstan',
      'KE': 'Kenia',
      'XK': 'Kosovo',
      'KW': 'Kuwait',
      'KG': 'Kirgisistan',
      'LB': 'Libanon',
      'LY': 'Libyen',
      'MY': 'Malaysia',
      'MX': 'Mexiko',
      'MA': 'Marokko',
      'NL': 'Niederlande',
      'NZ': 'Neuseeland',
      'NG': 'Nigeria',
      'MK': 'Nordmazedonien',
      'NO': 'Norwegen',
      'OM': 'Oman',
      'PK': 'Pakistan',
      'PS': 'Palästina',
      'PH': 'Philippinen',
      'PL': 'Polen',
      'PT': 'Portugal',
      'QA': 'Katar',
      'RO': 'Rumänien',
      'RU': 'Russland',
      'SA': 'Saudi-Arabien',
      'RS': 'Serbien',
      'SG': 'Singapur',
      'SO': 'Somalia',
      'ZA': 'Südafrika',
      'KR': 'Südkorea',
      'ES': 'Spanien',
      'SD': 'Sudan',
      'SE': 'Schweden',
      'CH': 'Schweiz',
      'SY': 'Syrien',
      'TN': 'Tunesien',
      'TR': 'Türkei',
      'TM': 'Turkmenistan',
      'UA': 'Ukraine',
      'AE': 'Vereinigte Arabische Emirate',
      'GB': 'Vereinigtes Königreich',
      'US': 'Vereinigte Staaten',
      'UZ': 'Usbekistan',
      'YE': 'Jemen',
      'other': '$code',
    });
    return '$_temp0';
  }

  @override
  String get pageNotFound => 'Diese Seite gibt es nicht';

  @override
  String get goHome => 'Zum Start';

  @override
  String get profileSaved => 'Profil gespeichert';

  @override
  String get editProfile => 'Profil bearbeiten';

  @override
  String get save => 'Speichern';

  @override
  String get fullName => 'Vollständiger Name';

  @override
  String get enterName => 'Geben Sie Ihren Namen ein.';

  @override
  String get emailOptional => 'E-Mail (optional)';

  @override
  String get enterValidEmail => 'Geben Sie eine gültige E-Mail-Adresse ein.';

  @override
  String get enterEmail => 'Geben Sie Ihre E-Mail ein.';

  @override
  String get enterCity => 'Geben Sie Ihre Stadt ein.';

  @override
  String get cityOptional => 'Stadt (optional)';

  @override
  String get mobileNumber => 'Handynummer';

  @override
  String get mobileNumberLocked =>
      'Mit Ihrer Handynummer melden Sie sich an, daher kann sie hier nicht geändert werden.';

  @override
  String signOutDeviceTitle(String device) {
    return '$device abmelden?';
  }

  @override
  String get signOutDeviceMessage =>
      'Dieses Gerät benötigt zur erneuten Anmeldung einen Bestätigungscode.';

  @override
  String get signOut => 'Abmelden';

  @override
  String signOutDevice(String device) {
    return '$device abmelden';
  }

  @override
  String get registeredDevices => 'Registrierte Geräte';

  @override
  String deviceLimit(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Sie können mit diesem Konto $count Geräte nutzen.',
      one: 'Sie können mit diesem Konto $count Gerät nutzen.',
    );
    return '$_temp0';
  }

  @override
  String get deviceNoLimit =>
      'Sie können dieses Konto auf beliebig vielen Geräten nutzen.';

  @override
  String devicesCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count Geräte',
      one: '$count Gerät',
    );
    return '$_temp0';
  }

  @override
  String thisDevice(String device) {
    return '$device (dieses Gerät)';
  }

  @override
  String lastUsed(String date) {
    return 'Zuletzt genutzt: $date';
  }

  @override
  String get myCertificates => 'Meine Zertifikate';

  @override
  String get noCertificatesTitle => 'Noch keine Zertifikate';

  @override
  String get noCertificatesMessage =>
      'Schließen Sie einen Kurs ab, um sein Zertifikat zu erhalten.';

  @override
  String get noQuizResultsTitle => 'Noch keine Quiz-Ergebnisse';

  @override
  String get noQuizResultsMessage => 'Ihre Quiz-Ergebnisse erscheinen hier.';

  @override
  String get quizResults => 'Quiz-Ergebnisse';

  @override
  String get justNow => 'Gerade eben';

  @override
  String minutesAgo(int minutes) {
    return 'vor $minutes Min.';
  }

  @override
  String hoursAgo(int hours) {
    return 'vor $hours Std.';
  }

  @override
  String get yesterday => 'Gestern';

  @override
  String daysAgo(int days) {
    return 'vor $days Tagen';
  }

  @override
  String get noNotificationsTitle => 'Noch keine Mitteilungen';

  @override
  String get noNotificationsMessage =>
      'Neue Lektionen, Ankündigungen und Antworten auf Ihre Fragen erscheinen hier.';

  @override
  String get noNotificationsMessageStore =>
      'Neuigkeiten zu Ihren Bestellungen, Angebote und News aus dem Shop erscheinen hier.';

  @override
  String get noNotificationsMessageFlowers =>
      'Neuigkeiten zu Bestellungen und Lieferung, Angebote und News aus dem Shop erscheinen hier.';

  @override
  String get noNotificationsMessageFood =>
      'Neuigkeiten zu Ihren Bestellungen, Angebote und News erscheinen hier.';

  @override
  String get noNotificationsMessageBookings =>
      'Buchungsbestätigungen, Erinnerungen und News erscheinen hier.';

  @override
  String get noNotificationsMessageListings =>
      'Antworten auf Ihre Anfragen, neue Angebote und News erscheinen hier.';

  @override
  String get noNotificationsMessageNews =>
      'Eilmeldungen und neue Artikel erscheinen hier.';

  @override
  String get noNotificationsMessageEvents =>
      'Ticket-Infos, Event-Erinnerungen und News erscheinen hier.';

  @override
  String get noNotificationsMessageDonations =>
      'Neues zu Spendenaktionen und News erscheinen hier.';

  @override
  String get noNotificationsMessageDelivery =>
      'Neues zu Ihren Sendungen und News erscheinen hier.';

  @override
  String get noNotificationsMessageRides =>
      'Neues zu Ihren Fahrten, Angebote und News erscheinen hier.';

  @override
  String get noNotificationsMessageTravel =>
      'Neues zu Ihren Buchungen und Reisen, Angebote und News erscheinen hier.';

  @override
  String get noNotificationsMessageSchool =>
      'Ankündigungen, Hausaufgaben, Noten und Nachrichten der Schule erscheinen hier.';

  @override
  String get notifications => 'Mitteilungen';

  @override
  String get unread => 'Ungelesen';

  @override
  String get noOrdersTitle => 'Noch keine Bestellungen';

  @override
  String get noOrdersMessage => 'Ihre Einkäufe erscheinen hier.';

  @override
  String get myOrders => 'Meine Bestellungen';

  @override
  String orderNumber(String number) {
    return 'Bestellung Nr. $number';
  }

  @override
  String lineQuantity(String name, int quantity) {
    return '$name × $quantity';
  }

  @override
  String get logOutTitle => 'Abmelden?';

  @override
  String get logOutMessage =>
      'Zur erneuten Anmeldung benötigen Sie einen Bestätigungscode.';

  @override
  String get logOut => 'Abmelden';

  @override
  String get edit => 'Bearbeiten';

  @override
  String get giftStepFrom => 'Von';

  @override
  String get giftStepFor => 'Für';

  @override
  String get giftStepWhen => 'Wann';

  @override
  String get giftStepMessage => 'Nachricht';

  @override
  String get giftStepPay => 'Bezahlen';

  @override
  String get giftCard => 'Die Karte';

  @override
  String get giftTo => 'An';

  @override
  String get giftFrom => 'Von';

  @override
  String get giftSomeone => 'Jemand, der an Sie denkt';

  @override
  String get giftArrives => 'Ankunft';

  @override
  String get shopping => 'Einkaufen';

  @override
  String get learning => 'Lernen';

  @override
  String get wishlist => 'Wunschliste';

  @override
  String get accountAndApp => 'Konto & App';

  @override
  String get settings => 'Einstellungen';

  @override
  String get helpAndSupport => 'Hilfe & Support';

  @override
  String get privacyPolicy => 'Datenschutzerklärung';

  @override
  String get termsAndConditions => 'AGB';

  @override
  String get deleteAccountTitle => 'Konto löschen?';

  @override
  String get deleteAccountMessage =>
      'Ihr Konto, Ihr Fortschritt und Ihre Einschreibungen werden gelöscht und alle Geräte abgemeldet. Das kann nicht rückgängig gemacht werden.';

  @override
  String get deleteAccountMessageApp =>
      'Ihr Konto und alle zugehörigen Daten werden gelöscht und alle Geräte abgemeldet. Das kann nicht rückgängig gemacht werden.';

  @override
  String get deleteAccount => 'Konto löschen';

  @override
  String get accountDeleted => 'Ihr Konto wurde gelöscht.';

  @override
  String get display => 'Anzeige';

  @override
  String get appearance => 'Erscheinungsbild';

  @override
  String get themeSystem => 'System';

  @override
  String get themeLight => 'Hell';

  @override
  String get themeDark => 'Dunkel';

  @override
  String get video => 'Video';

  @override
  String get defaultQuality => 'Standardqualität';

  @override
  String get playbackSpeed => 'Wiedergabetempo';

  @override
  String get autoplayNext => 'Nächste Lektion automatisch abspielen';

  @override
  String get newsAndOffers => 'News und Angebote';

  @override
  String get notifyNewLessons => 'Neue Lektionen in meinen Kursen';

  @override
  String get notifyAnnouncements => 'Ankündigungen der Lehrkraft';

  @override
  String get notifyDailyReminder => 'Tägliche Lernerinnerung';

  @override
  String get security => 'Sicherheit';

  @override
  String devicesUsed(int used, int limit) {
    return '$used von $limit';
  }

  @override
  String version(String version) {
    return 'Version $version';
  }

  @override
  String get language => 'Sprache';

  @override
  String get notNow => 'Jetzt nicht';

  @override
  String get welcome => 'Willkommen';

  @override
  String get signInIntro =>
      'Melden Sie sich mit Ihrer Handynummer an, wir senden Ihnen einen Bestätigungscode.';

  @override
  String chooseCountryCode(String code) {
    return 'Ländervorwahl $code. Vorwahl auswählen';
  }

  @override
  String get sendCode => 'Code senden';

  @override
  String get signInNewHere =>
      'Neu hier? Nach der Bestätigung fragen wir nach Ihrem Namen und erstellen Ihr Konto mit dieser Nummer.';

  @override
  String signInRegisteredOnly(String site) {
    return 'Nutzen Sie die bei $site registrierte Handynummer.';
  }

  @override
  String tooManyAttemptsSeconds(int seconds) {
    return 'Zu viele Versuche. Versuchen Sie es in $seconds Sekunden erneut.';
  }

  @override
  String logoOf(String name) {
    return 'Logo von $name';
  }

  @override
  String legalAgreeBoth(String terms, String privacy) {
    return 'Wenn Sie fortfahren, stimmen Sie den $terms und der $privacy zu';
  }

  @override
  String legalAgreeOne(String document) {
    return 'Wenn Sie fortfahren, akzeptieren Sie: $document';
  }

  @override
  String get searchCountry => 'Land oder Vorwahl suchen';

  @override
  String useCode(String code) {
    return '$code verwenden';
  }

  @override
  String get codeExpired =>
      'Dieser Code ist abgelaufen. Fordern Sie einen neuen an.';

  @override
  String get noAccountForNumber =>
      'Zu dieser Nummer gibt es kein Konto. Bitte wenden Sie sich an die Akademie.';

  @override
  String get noAccountForNumberApp =>
      'Zu dieser Nummer gibt es kein Konto. Bitte kontaktieren Sie uns.';

  @override
  String get noAccountForNumberSchool =>
      'Zu dieser Nummer gibt es kein Konto. Bitte wenden Sie sich an die Schule.';

  @override
  String get newCodeSent => 'Wir haben Ihnen einen neuen Code gesendet.';

  @override
  String get enterCode => 'Bestätigungscode eingeben';

  @override
  String codeSentTo(String number) {
    return 'Wir haben einen Code an $number gesendet';
  }

  @override
  String get changeNumber => 'Nummer ändern';

  @override
  String get signInWithPhone => 'Telefon';

  @override
  String get signInWithEmail => 'E-Mail';

  @override
  String get signInMethodLabel => 'Anmelden mit';

  @override
  String get emailAddress => 'E-Mail-Adresse';

  @override
  String get password => 'Passwort';

  @override
  String get forgotPassword => 'Passwort vergessen?';

  @override
  String get signInIntroEmail =>
      'Melden Sie sich mit Ihrer E-Mail-Adresse an, wir senden Ihnen einen Bestätigungscode.';

  @override
  String get signInIntroPassword =>
      'Melden Sie sich mit E-Mail-Adresse und Passwort Ihres Kontos an.';

  @override
  String get signInNewHereEmail =>
      'Neu hier? Nach der Bestätigung fragen wir nach Ihrem Namen und erstellen Ihr Konto mit dieser E-Mail-Adresse.';

  @override
  String signInPasswordAccountsOnly(String site) {
    return 'Nutzen Sie E-Mail-Adresse und Passwort Ihres Kontos bei $site.';
  }

  @override
  String get changeEmail => 'E-Mail ändern';

  @override
  String get noAccountForEmail =>
      'Zu dieser E-Mail-Adresse gibt es kein Konto.';

  @override
  String get invalidEmail => 'Geben Sie eine gültige E-Mail-Adresse ein.';

  @override
  String resendCodeIn(String time) {
    return 'Neuen Code anfordern in $time';
  }

  @override
  String get sending => 'Wird gesendet …';

  @override
  String get sendNewCode => 'Neuen Code senden';

  @override
  String get verifyAndSignIn => 'Bestätigen & anmelden';

  @override
  String codeFieldLabel(int length) {
    return 'Bestätigungscode, $length Ziffern';
  }

  @override
  String get createYourAccount => 'Konto erstellen';

  @override
  String signupIntro(String site) {
    return 'Ihre Nummer ist bestätigt. Nennen Sie uns Ihren Namen, um die Anmeldung bei $site abzuschließen.';
  }

  @override
  String get createAccount => 'Konto erstellen';

  @override
  String get loadingHome => 'Start wird geladen';

  @override
  String get goodMorning => 'Guten Morgen';

  @override
  String get goodAfternoon => 'Guten Tag';

  @override
  String get goodEvening => 'Guten Abend';

  @override
  String get continueLearning => 'Weiterlernen';

  @override
  String get categories => 'Kategorien';

  @override
  String get featuredCourses => 'Empfohlene Kurse';

  @override
  String get latestCourses => 'Neueste Kurse';

  @override
  String notificationsUnread(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Mitteilungen, $count ungelesen',
      one: 'Mitteilungen, $count ungelesen',
    );
    return '$_temp0';
  }

  @override
  String get announcement => 'Ankündigung';

  @override
  String get searchForCourse => 'Kurs suchen';

  @override
  String get welcomeBack => 'Willkommen zurück,';

  @override
  String get whatToLearn => 'Was möchten Sie lernen?';

  @override
  String get forYou => 'Für Sie';

  @override
  String get newCourses => 'Neu';

  @override
  String get learn => 'Lernen';

  @override
  String get searchCourses => 'Kurse suchen';

  @override
  String get newCoursesShowHere => 'Neue Kurse erscheinen hier.';

  @override
  String get noCoursesYet => 'Noch keine Kurse';

  @override
  String courseCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count Kurse',
      one: '$count Kurs',
    );
    return '$_temp0';
  }

  @override
  String lessonCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count Lektionen',
      one: '$count Lektion',
    );
    return '$_temp0';
  }

  @override
  String questionCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count Fragen',
      one: '$count Frage',
    );
    return '$_temp0';
  }

  @override
  String answerCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count Antworten',
      one: '$count Antwort',
    );
    return '$_temp0';
  }

  @override
  String ratingCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count Bewertungen',
      one: '$count Bewertung',
    );
    return '$_temp0';
  }

  @override
  String reviewCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count Rezensionen',
      one: '$count Rezension',
    );
    return '$_temp0';
  }

  @override
  String starCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count Sterne',
      one: '$count Stern',
    );
    return '$_temp0';
  }

  @override
  String get enrolled => 'Eingeschrieben';

  @override
  String ratedOutOf5(String rating) {
    return 'Bewertet mit $rating von 5';
  }

  @override
  String continueCourseLabel(String title, int percent) {
    return '$title fortsetzen, $percent % abgeschlossen';
  }

  @override
  String continueCourseNextLabel(String title, int percent, String next) {
    return '$title fortsetzen, $percent % abgeschlossen, als Nächstes: $next';
  }

  @override
  String lessonsDone(int done, int total) {
    return '$done von $total Lektionen';
  }

  @override
  String get continueAction => 'Weiter';

  @override
  String get sortPopular => 'Beliebt';

  @override
  String get sortAtoZ => 'A bis Z';

  @override
  String get allCourses => 'Alle Kurse';

  @override
  String get searchCoursesHint => 'Kurs oder Lehrkraft';

  @override
  String get filtersAndSorting => 'Filter und Sortierung';

  @override
  String get paid => 'Kostenpflichtig';

  @override
  String removeFilter(String name) {
    return '$name  ×';
  }

  @override
  String get noCoursesFound => 'Keine Kurse gefunden';

  @override
  String get noCoursesFoundFiltered =>
      'Suchen Sie anders oder löschen Sie die Filter.';

  @override
  String get noCoursesPublished =>
      'Kurse erscheinen hier, sobald sie veröffentlicht sind.';

  @override
  String get clearFilters => 'Filter löschen';

  @override
  String get loadMoreFailed => 'Mehr laden fehlgeschlagen. Erneut versuchen';

  @override
  String get loadingMoreCourses => 'Weitere Kurse werden geladen';

  @override
  String get sortByTitle => 'Sortieren nach';

  @override
  String get category => 'Kategorie';

  @override
  String get categoriesFailed => 'Kategorien konnten nicht geladen werden.';

  @override
  String get showCourses => 'Kurse anzeigen';

  @override
  String get enrollToOpen =>
      'Schreiben Sie sich in diesen Kurs ein, um das zu öffnen.';

  @override
  String get assignmentsOnWebsite =>
      'Aufgaben und Live-Unterricht gibt es derzeit auf der Website.';

  @override
  String get enrolledMessage =>
      'Sie sind eingeschrieben. Viel Spaß beim Lernen!';

  @override
  String get checkout => 'Kasse';

  @override
  String get checkoutFailed => 'Die Kasse konnte nicht geöffnet werden.';

  @override
  String get loadingCourse => 'Kurs wird geladen';

  @override
  String get overview => 'Überblick';

  @override
  String get curriculum => 'Lehrplan';

  @override
  String get reviews => 'Rezensionen';

  @override
  String get questionsAndAnswers => 'Fragen';

  @override
  String get removeFromWishlist => 'Von der Wunschliste entfernen';

  @override
  String get addToWishlist => 'Zur Wunschliste hinzufügen';

  @override
  String get certificate => 'Zertifikat';

  @override
  String get instructor => 'Lehrkraft';

  @override
  String get noDescription => 'Noch keine Beschreibung.';

  @override
  String get aboutInstructor => 'Über die Lehrkraft';

  @override
  String get courseLearn => 'Das lernen Sie';

  @override
  String get courseRequirements => 'Voraussetzungen';

  @override
  String get courseAudience => 'Für wen der Kurs ist';

  @override
  String get courseIncludes => 'Dieser Kurs enthält';

  @override
  String studentCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count Teilnehmer',
      one: '$count Teilnehmer',
    );
    return '$_temp0';
  }

  @override
  String get curriculumEmpty => 'Der Lehrplan erscheint hier.';

  @override
  String get loadingCurriculum => 'Lehrplan wird geladen';

  @override
  String get freePreviewLower => 'kostenlose Vorschau';

  @override
  String get lockedLower => 'gesperrt';

  @override
  String get completedLower => 'abgeschlossen';

  @override
  String get freePreview => 'Kostenlose Vorschau';

  @override
  String get enrollForFree => 'Kostenlos einschreiben';

  @override
  String get enrollNow => 'Jetzt einschreiben';

  @override
  String get coursePrice => 'Kurspreis';

  @override
  String get askQuestion => 'Frage stellen';

  @override
  String get askQuestionHint => 'Was möchten Sie zu diesem Kurs fragen?';

  @override
  String get sendQuestion => 'Frage senden';

  @override
  String get loadingQuestions => 'Fragen werden geladen';

  @override
  String get noQuestionsTitle => 'Noch keine Fragen';

  @override
  String get noQuestionsMessage =>
      'Fragen Sie die Lehrkraft alles zu diesem Kurs.';

  @override
  String get loadingEllipsis => 'Wird geladen …';

  @override
  String get showMoreQuestions => 'Mehr Fragen anzeigen';

  @override
  String get noAnswersYet => 'Noch keine Antworten';

  @override
  String get writeReply => 'Antwort schreiben';

  @override
  String get sendReply => 'Antwort senden';

  @override
  String get answerNotification =>
      'Sie erhalten eine Mitteilung, wenn die Lehrkraft antwortet.';

  @override
  String get loadingQuestion => 'Frage wird geladen';

  @override
  String get writeReview => 'Rezension schreiben';

  @override
  String get editReview => 'Rezension bearbeiten';

  @override
  String get reviewHint =>
      'Was hat Ihnen gefallen? Was könnte besser sein? (optional)';

  @override
  String get postReview => 'Rezension posten';

  @override
  String get chooseRating => 'Wählen Sie 1 bis 5 Sterne.';

  @override
  String get reviewPending =>
      'Danke! Ihre Rezension erscheint, sobald die Akademie sie freigegeben hat.';

  @override
  String get reviewThanks => 'Danke für Ihre Rezension!';

  @override
  String get loadingReviews => 'Rezensionen werden geladen';

  @override
  String get noReviewsBeFirst =>
      'Noch keine Rezensionen. Teilen Sie als Erste Ihre Meinung.';

  @override
  String get noReviews => 'Noch keine Rezensionen.';

  @override
  String get showMoreReviews => 'Mehr Rezensionen anzeigen';

  @override
  String starsCount(int stars, int count) {
    return '$stars Sterne: $count';
  }

  @override
  String get reviewAwaitingApproval => 'Wartet auf die Freigabe der Akademie.';

  @override
  String personYou(String name) {
    return '$name (Sie)';
  }

  @override
  String ratingOutOf5(String rating) {
    return '$rating von 5';
  }

  @override
  String get inProgress => 'Läuft';

  @override
  String get completed => 'Abgeschlossen';

  @override
  String get noCoursesInProgress => 'Keine laufenden Kurse';

  @override
  String get noCompletedCourses => 'Noch keine abgeschlossenen Kurse';

  @override
  String get noCoursesInProgressMessage => 'Ihre Kurse erscheinen hier.';

  @override
  String get noCompletedCoursesMessage =>
      'Schließen Sie einen Kurs ab, um ihn hier zu sehen.';

  @override
  String get browseCourses => 'Kurse ansehen';

  @override
  String courseProgressLabel(String title, int percent) {
    return '$title, $percent % abgeschlossen';
  }

  @override
  String courseProgressNextLabel(String title, int percent, String next) {
    return '$title, $percent % abgeschlossen, als Nächstes: $next';
  }

  @override
  String nextItem(String title) {
    return 'Als Nächstes: $title';
  }

  @override
  String get wishlistEmptyTitle => 'Ihre Wunschliste ist leer';

  @override
  String get wishlistEmptyMessage =>
      'Tippen Sie bei einem Produkt auf das Herz, um es hier zu behalten.';

  @override
  String get courseComplete => 'Kurs abgeschlossen. Gut gemacht!';

  @override
  String lessonComplete(int percent) {
    return 'Lektion abgeschlossen · $percent % des Kurses geschafft';
  }

  @override
  String get keepWatching => 'Weiter ansehen';

  @override
  String get watchMore =>
      'Sehen Sie mehr vom Video, bevor Sie die Lektion als abgeschlossen markieren.';

  @override
  String watchAtLeast(int percent) {
    return 'Sehen Sie mindestens $percent % des Videos, bevor Sie die Lektion als abgeschlossen markieren.';
  }

  @override
  String get ok => 'OK';

  @override
  String get loadingLesson => 'Lektion wird geladen';

  @override
  String get lessonLocked => 'Diese Lektion ist gesperrt';

  @override
  String get lessonLockedEnroll =>
      'Schreiben Sie sich in den Kurs ein, um diese Lektion zu öffnen.';

  @override
  String get lessonLockedSignIn =>
      'Melden Sie sich an, um diese Lektion zu öffnen.';

  @override
  String lessonPosition(int index, int total) {
    return 'Lektion $index von $total';
  }

  @override
  String get lesson => 'Lektion';

  @override
  String get lessons => 'Lektionen';

  @override
  String get notes => 'Notizen';

  @override
  String get attachments => 'Anhänge';

  @override
  String get noAttachments => 'Diese Lektion hat keine Anhänge.';

  @override
  String get previousLesson => 'Vorherige Lektion';

  @override
  String get signInToTrack => 'Anmelden, um Fortschritt zu speichern';

  @override
  String get markComplete => 'Als erledigt markieren';

  @override
  String get nextLesson => 'Nächste Lektion';

  @override
  String get playingNow => 'läuft gerade';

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
  String get videoFailed => 'Das Video konnte nicht abgespielt werden.';

  @override
  String get loadingVideo => 'Video wird geladen';

  @override
  String get screenRecording =>
      'Die Bildschirmaufnahme läuft. Beenden Sie sie, um weiterzusehen.';

  @override
  String get videoUnavailable => 'Dieses Video ist nicht verfügbar.';

  @override
  String get pause => 'Pause';

  @override
  String get play => 'Abspielen';

  @override
  String get playAgain => 'Erneut abspielen';

  @override
  String positionOf(String position, String duration) {
    return '$position von $duration';
  }

  @override
  String playbackSpeedIs(String speed) {
    return 'Wiedergabetempo $speed';
  }

  @override
  String get exitFullScreen => 'Vollbild beenden';

  @override
  String get fullScreen => 'Vollbild';

  @override
  String get back10Seconds => '10 Sekunden zurück';

  @override
  String get forward10Seconds => '10 Sekunden vor';

  @override
  String get captionsTurnOn => 'Untertitel einschalten';

  @override
  String get captionsTurnOff => 'Untertitel ausschalten';

  @override
  String get videoQuality => 'Videoqualität';

  @override
  String get loadingEmbed => 'Eingebettete Inhalte werden geladen';

  @override
  String embedFrom(String host) {
    return 'Eingebettete Inhalte von $host';
  }

  @override
  String get openFullScreen => 'Im Vollbild öffnen';

  @override
  String get interactive => 'Interaktiv';

  @override
  String get embeddedContent => 'Eingebettete Inhalte';

  @override
  String get opensFullScreen => 'Dieser Inhalt öffnet sich im Vollbild.';

  @override
  String get open => 'Öffnen';

  @override
  String get rotateScreen => 'Bildschirm drehen';

  @override
  String get code => 'Code';

  @override
  String codeIn(String language) {
    return 'Code in $language';
  }

  @override
  String get copyCode => 'Code kopieren';

  @override
  String get codeCopied => 'Code kopiert';

  @override
  String get copy => 'Kopieren';

  @override
  String get answerTrue => 'Richtig';

  @override
  String get answerFalse => 'Falsch';

  @override
  String get submitQuizTitle => 'Quiz abgeben?';

  @override
  String unansweredQuestions(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count Fragen sind noch unbeantwortet.',
      one: '$count Frage ist noch unbeantwortet.',
    );
    return '$_temp0';
  }

  @override
  String get submit => 'Abgeben';

  @override
  String get timeUp => 'Die Zeit ist um. Ihre Antworten wurden abgegeben.';

  @override
  String get leaveQuizTitle => 'Quiz verlassen?';

  @override
  String get leaveQuizMessage => 'Ihre Antworten werden nicht abgegeben.';

  @override
  String get leave => 'Verlassen';

  @override
  String get closeQuiz => 'Quiz schließen';

  @override
  String get loadingQuiz => 'Quiz wird geladen';

  @override
  String timeLeft(String time) {
    return 'Restzeit $time';
  }

  @override
  String get quizNoQuestions => 'Dieses Quiz hat noch keine Fragen';

  @override
  String questionPosition(int index, int total) {
    return 'Frage $index von $total';
  }

  @override
  String get previous => 'Zurück';

  @override
  String get submitQuiz => 'Quiz abgeben';

  @override
  String get nextQuestion => 'Nächste Frage';

  @override
  String timeLimit(String duration) {
    return '$duration Zeitlimit';
  }

  @override
  String passMark(int percent) {
    return 'Bestehensgrenze $percent %';
  }

  @override
  String get unlimitedAttempts => 'Unbegrenzte Versuche';

  @override
  String attemptsUsed(int used, int allowed) {
    return '$used von $allowed Versuchen genutzt';
  }

  @override
  String get lastResult => 'Letztes Ergebnis';

  @override
  String get startQuiz => 'Quiz starten';

  @override
  String get startNewAttempt => 'Neuen Versuch starten';

  @override
  String get noAttemptsLeft =>
      'Sie haben alle Versuche für dieses Quiz genutzt.';

  @override
  String get youPassed => 'Bestanden';

  @override
  String get notPassedThisTime => 'Diesmal nicht bestanden';

  @override
  String get submittedForReview => 'Zur Prüfung abgegeben';

  @override
  String yourScore(String score) {
    return 'Ihr Ergebnis: $score %';
  }

  @override
  String passMarkColon(int percent) {
    return 'Bestehensgrenze: $percent %';
  }

  @override
  String get instructorWillReview => 'Die Lehrkraft prüft Ihre Antworten.';

  @override
  String get backToCourse => 'Zurück zum Kurs';

  @override
  String get questionNotSupported =>
      'Diese Frage kann in der App nicht angezeigt werden.';

  @override
  String get answerBelow =>
      'Antworten Sie unten. Ihre Antwort wird beim Weitergehen gespeichert.';

  @override
  String get chooseAll => 'Alle zutreffenden auswählen';

  @override
  String get chooseOne => 'Eine Antwort wählen';

  @override
  String get quiz => 'Quiz';

  @override
  String get noDeliveryDays => 'Derzeit sind keine Liefertage verfügbar.';

  @override
  String get deliveryDate => 'Lieferdatum';

  @override
  String get deliveryDateOptional => 'Lieferdatum (optional)';

  @override
  String get emptyCartTitle => 'Warenkorb leeren?';

  @override
  String get emptyCartMessage => 'Alles in Ihrem Warenkorb wird entfernt.';

  @override
  String get emptyCart => 'Warenkorb leeren';

  @override
  String get orderPlaced => 'Vielen Dank! Ihre Bestellung ist eingegangen.';

  @override
  String get shopClosedTitle => 'Der Shop ist gerade geschlossen';

  @override
  String get tryLater => 'Bitte versuchen Sie es später noch einmal.';

  @override
  String get cartEmptyTitle => 'Ihr Warenkorb ist leer';

  @override
  String get cartEmptyMessage => 'Hinzugefügte Produkte erscheinen hier.';

  @override
  String get startShopping => 'Jetzt einkaufen';

  @override
  String get choose => 'Wählen';

  @override
  String get giftMessage => 'Grußbotschaft (optional)';

  @override
  String get giftMessageHint => 'Wir fügen sie Ihrer Bestellung bei.';

  @override
  String get subtotal => 'Zwischensumme';

  @override
  String get deliveryAndTaxes =>
      'Versand und Steuern werden an der Kasse berechnet.';

  @override
  String get fixCartItems =>
      'Ändern oder entfernen Sie die oben markierten Artikel, um fortzufahren.';

  @override
  String get chooseDeliveryDate =>
      'Wählen Sie ein Lieferdatum, um fortzufahren.';

  @override
  String removeItem(String name) {
    return '$name entfernen';
  }

  @override
  String get customerReviewsShowHere => 'Kundenbewertungen erscheinen hier.';

  @override
  String get loadingProduct => 'Produkt wird geladen';

  @override
  String get addedToCart => 'Zum Warenkorb hinzugefügt';

  @override
  String get cartFull => 'Ihr Warenkorb ist voll.';

  @override
  String get viewCart => 'Warenkorb ansehen';

  @override
  String cartWithItems(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Warenkorb, $count Artikel',
      one: 'Warenkorb, $count Artikel',
    );
    return '$_temp0';
  }

  @override
  String get youMayAlsoLike => 'Das könnte Ihnen auch gefallen';

  @override
  String get addToCart => 'In den Warenkorb';

  @override
  String chooseOptions(String options) {
    return '$options wählen';
  }

  @override
  String get notAvailableInOptions => 'In dieser Ausführung nicht verfügbar';

  @override
  String get outOfStock => 'Nicht vorrätig';

  @override
  String get notSoldInApp => 'Dieser Artikel wird nicht in der App verkauft.';

  @override
  String get orderingNotOpen => 'Bestellen in der App ist noch nicht möglich.';

  @override
  String get optionsLower => 'Optionen';

  @override
  String get listAnd => ' und ';

  @override
  String get productPhoto => 'Produktfoto';

  @override
  String productPhotoOf(int index, int total) {
    return 'Produktfoto $index von $total';
  }

  @override
  String get quantity => 'Menge';

  @override
  String get sortBestSelling => 'Meistverkauft';

  @override
  String get sortTopRated => 'Bestbewertet';

  @override
  String get sortName => 'Name';

  @override
  String get searchProducts => 'Produkte suchen';

  @override
  String get onSale => 'Im Angebot';

  @override
  String get loadingProducts => 'Produkte werden geladen';

  @override
  String get noProductsTitle => 'Keine Produkte gefunden';

  @override
  String get noProductsMessage =>
      'Versuchen Sie eine andere Suche oder Kategorie.';

  @override
  String get loadingMoreProducts => 'Weitere Produkte werden geladen';

  @override
  String get loadingShop => 'Shop wird geladen';

  @override
  String get shopGettingReady => 'Der Shop wird eingerichtet';

  @override
  String get newProductsSoon => 'Neue Produkte erscheinen hier in Kürze.';

  @override
  String get newArrivals => 'Neuheiten';

  @override
  String get bestSellers => 'Bestseller';

  @override
  String get offer => 'Angebot';

  @override
  String wasPrice(String price) {
    return 'vorher $price';
  }

  @override
  String get inStock => 'Vorrätig';

  @override
  String get onBackorder => 'Nachbestellbar';

  @override
  String get onSaleLower => 'im Angebot';

  @override
  String get outOfStockLower => 'nicht vorrätig';

  @override
  String get sale => 'Sale';

  @override
  String get fewer => 'Weniger';

  @override
  String quantityIs(int quantity) {
    return 'Menge $quantity';
  }

  @override
  String get more => 'Mehr';

  @override
  String get loadingAppointments => 'Termine werden geladen';

  @override
  String get noUpcomingAppointments => 'Keine anstehenden Termine';

  @override
  String get noUpcomingAppointmentsMessage =>
      'Buchen Sie eine Zeit, dann erscheint sie hier.';

  @override
  String get bookAppointment => 'Termin buchen';

  @override
  String get noPastAppointments => 'Keine früheren Termine';

  @override
  String get upcoming => 'Anstehend';

  @override
  String get past => 'Vergangen';

  @override
  String get cancelAppointmentTitle => 'Diesen Termin absagen?';

  @override
  String get cancelAppointment => 'Termin absagen';

  @override
  String get appointmentCancelled => 'Ihr Termin ist abgesagt.';

  @override
  String get appointment => 'Termin';

  @override
  String get loadingAppointment => 'Termin wird geladen';

  @override
  String get cancelling => 'Wird abgesagt';

  @override
  String withStaff(String name) {
    return 'Bei $name';
  }

  @override
  String withStaffLower(String name) {
    return 'bei $name';
  }

  @override
  String get contactToChange =>
      'Zum Ändern oder Absagen kontaktieren Sie uns bitte.';

  @override
  String get tooLateToCancel =>
      'Zum Absagen in der App ist es zu spät. Für Änderungen kontaktieren Sie uns bitte.';

  @override
  String cancelUpTo(String duration) {
    return 'Sie können bis $duration vor Beginn absagen.';
  }

  @override
  String get gettingReady => 'Wird vorbereitet';

  @override
  String get servicesSoon => 'Buchbare Leistungen erscheinen hier in Kürze.';

  @override
  String get nextAppointment => 'Ihr nächster Termin';

  @override
  String get services => 'Leistungen';

  @override
  String get ourTeam => 'Unser Team';

  @override
  String get loadingService => 'Leistung wird geladen';

  @override
  String get appointmentBooked => 'Ihr Termin ist gebucht.';

  @override
  String get slotTaken =>
      'Diese Zeit wurde gerade vergeben. Bitte wählen Sie eine andere.';

  @override
  String get withTitle => 'Bei';

  @override
  String get chooseTime => 'Zeit wählen';

  @override
  String get findingTimes => 'Freie Zeiten werden gesucht';

  @override
  String bookSlot(String time) {
    return '$time buchen';
  }

  @override
  String dayAtTime(String day, String time) {
    return '$day um $time';
  }

  @override
  String get noTimesThisWeek => 'Diese Woche keine freien Zeiten';

  @override
  String get tryAnotherWeek =>
      'Versuchen Sie eine andere Woche oder „Beliebig“.';

  @override
  String get nextWeek => 'Nächste Woche';

  @override
  String get previousWeek => 'Vorherige Woche';

  @override
  String get noTimesThisDay => 'An diesem Tag keine freien Zeiten.';

  @override
  String timesIn(String zone) {
    return 'Zeitangaben in der Zeitzone $zone.';
  }

  @override
  String get anyone => 'Beliebig';

  @override
  String freeTimeCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count freie Zeiten',
      one: '$count freie Zeit',
    );
    return '$_temp0';
  }

  @override
  String get noFreeTimes => 'keine freien Zeiten';

  @override
  String get confirmYourBooking => 'Buchung bestätigen';

  @override
  String get anyoneAvailable => 'Wer gerade frei ist';

  @override
  String get noteForBusiness => 'Hinweis für den Anbieter (optional)';

  @override
  String get confirmBooking => 'Buchung bestätigen';

  @override
  String get loadingServices => 'Leistungen werden geladen';

  @override
  String get noServicesYet => 'Noch keine Leistungen';

  @override
  String get noMatches => 'Keine Treffer';

  @override
  String get servicesShowHere => 'Buchbare Leistungen erscheinen hier.';

  @override
  String get tryAnotherWord => 'Versuchen Sie ein anderes Wort.';

  @override
  String get searchServices => 'Leistungen suchen';

  @override
  String get previewTitle => 'App-Vorschau';

  @override
  String get previewInstalledAppOnly => 'Verfügbar in der installierten App';

  @override
  String get previewWebPageNote =>
      'Webseiten, etwa eingebettete Videos und Zahlungsseiten, öffnen sich in der installierten App.';

  @override
  String get previewOpenInNewTab => 'In neuem Tab öffnen';

  @override
  String get previewCheckoutNote =>
      'Kasse und Zahlungen funktionieren in der installierten App. Die Vorschau nimmt nie Zahlungen an.';

  @override
  String get previewSignInNote =>
      'Dies ist eine Vorschau. Melden Sie sich mit der Store-Prüfnummer Ihrer App und dem zugehörigen Code an. Die Vorschau sendet nie Anmeldecodes.';

  @override
  String get previewSignInUnavailable =>
      'Die Anmeldung funktioniert in der installierten App. Der Server Ihrer App kann aus der Vorschau noch niemanden anmelden.';

  @override
  String get previewNoLink =>
      'Öffnen Sie die Vorschau über Ihr Yallapp-Dashboard.';

  @override
  String get previewExpired =>
      'Dieser Vorschaulink ist abgelaufen. Öffnen Sie die Vorschau erneut über Ihr Yallapp-Dashboard.';

  @override
  String get previewInvalid =>
      'Dieser Vorschaulink ist ungültig. Öffnen Sie die Vorschau über Ihr Yallapp-Dashboard.';

  @override
  String get previewUnreachable =>
      'Die Vorschau konnte nicht geladen werden. Prüfen Sie Ihre Verbindung und versuchen Sie es erneut.';

  @override
  String get previewNoContent =>
      'Wählen Sie im Schritt „Website“ Ihrer Einrichtung, woher die Inhalte Ihrer App kommen, und laden Sie dann die Vorschau neu.';

  @override
  String get previewNoPlugin =>
      'Installieren Sie das Yallapp-Plugin auf Ihrer WordPress-Website, aktivieren Sie darin Ihren Lizenzschlüssel (Yallapp im WordPress-Menü) und laden Sie dann die Vorschau neu.';

  @override
  String get previewBeingSetUp =>
      'Unser Team richtet Ihre WordPress-Website ein. Sobald sie fertig ist, zeigt die Vorschau die Inhalte Ihrer App.';

  @override
  String previewApiBlocked(String origin) {
    return 'Die Vorschau konnte die Inhalte Ihrer App nicht erreichen. Wenn Ihre Website oder API Anfragen von anderen Adressen blockiert, erlauben Sie $origin. Wie das geht, zeigt die Anleitung „Eigene API verbinden“ in der Yallapp-Doku.';
  }

  @override
  String get wordingBusiness => 'Unternehmen';

  @override
  String get wordingCustomer => 'Kunde';

  @override
  String get wordingClinic => 'Praxis';

  @override
  String get wordingPatient => 'Patient';

  @override
  String get clinicDoctor => 'Arzt';

  @override
  String get clinicOurDoctors => 'Unsere Ärzte';

  @override
  String get clinicVisits => 'Besuche';

  @override
  String get clinicVisit => 'Besuch';

  @override
  String get clinicBookVisit => 'Besuch buchen';

  @override
  String get clinicNextVisit => 'Ihr nächster Besuch';

  @override
  String get clinicNoUpcomingVisits => 'Keine anstehenden Besuche';

  @override
  String get clinicNoUpcomingVisitsMessage =>
      'Buchen Sie einen Besuch, dann erscheint er hier.';

  @override
  String get clinicNoPastVisits => 'Keine früheren Besuche';

  @override
  String get clinicLoadingVisits => 'Besuche werden geladen';

  @override
  String get clinicLoadingVisit => 'Besuch wird geladen';

  @override
  String get clinicCancelVisit => 'Besuch absagen';

  @override
  String get clinicCancelVisitTitle => 'Diesen Besuch absagen?';

  @override
  String get clinicVisitCancelled => 'Ihr Besuch ist abgesagt.';

  @override
  String get clinicVisitBooked => 'Ihr Besuch ist gebucht.';

  @override
  String get clinicAnyDoctor => 'Egal welcher Arzt';

  @override
  String get clinicAnyDoctorAvailable => 'Wer gerade frei ist';

  @override
  String get clinicNoteForClinic => 'Hinweis für die Praxis (optional)';

  @override
  String get clinicConfirmVisit => 'Besuch bestätigen';

  @override
  String get intakeTitle => 'Ein paar Fragen';

  @override
  String intakeIntro(String business) {
    return 'Bitte vor der Buchung beantworten. Nur Sie und $business sehen Ihre Antworten.';
  }

  @override
  String get intakeOptional => 'Optional';

  @override
  String get intakeRequired => 'Bitte beantworten Sie dies.';

  @override
  String get intakeChooseOne => 'Bitte wählen Sie eine Option.';

  @override
  String intakeTooLong(int max) {
    return 'Bitte höchstens $max Zeichen verwenden.';
  }

  @override
  String get intakeChooseDate => 'Datum wählen';

  @override
  String get yourAnswers => 'Ihre Antworten';

  @override
  String answersPrivate(String business) {
    return 'Nur Sie und $business sehen diese Antworten.';
  }

  @override
  String get staffSpecialties => 'Fachgebiete';

  @override
  String get staffLanguages => 'Sprachen';

  @override
  String staffAbout(String name) {
    return 'Über $name';
  }

  @override
  String get staffViewProfile => 'Profil ansehen';

  @override
  String get tabLatest => 'Neueste';

  @override
  String get tabSaved => 'Gespeichert';

  @override
  String get newsTopStories => 'Top-Meldungen';

  @override
  String get newsLatest => 'Neueste';

  @override
  String get newsAll => 'Alle';

  @override
  String get newsSearchHint => 'Artikel suchen';

  @override
  String get loadingArticles => 'Artikel werden geladen';

  @override
  String get noArticlesTitle => 'Noch keine Artikel';

  @override
  String get noArticlesMessage => 'Neue Artikel erscheinen hier.';

  @override
  String get noArticlesFoundTitle => 'Keine Artikel gefunden';

  @override
  String get noArticlesFoundMessage =>
      'Versuchen Sie andere Wörter oder ein anderes Ressort.';

  @override
  String get noSavedTitle => 'Keine gespeicherten Artikel';

  @override
  String get noSavedMessage =>
      'Tippen Sie bei einem Artikel auf das Lesezeichen, um ihn hier zu behalten und später zu lesen – auch ohne Verbindung.';

  @override
  String get browseArticles => 'Artikel ansehen';

  @override
  String get articleSave => 'Artikel speichern';

  @override
  String get articleUnsave => 'Aus Gespeicherten entfernen';

  @override
  String get articleSavedMessage =>
      'Gespeichert. Sie finden es unter „Gespeichert“.';

  @override
  String get articleShare => 'Teilen';

  @override
  String articleBy(String author) {
    return 'Von $author';
  }

  @override
  String get articleOpenOnSite => 'Auf der Website lesen';

  @override
  String get linkBlocked =>
      'Dieser Link öffnet sich außerhalb der App und ist daher gesperrt.';

  @override
  String get notifyBreakingNews => 'Eilmeldung';

  @override
  String get wordingRestaurant => 'Restaurant';

  @override
  String get menuTitle => 'Speisekarte';

  @override
  String get menuSearch => 'Speisekarte durchsuchen';

  @override
  String get menuBrowse => 'Zur Speisekarte';

  @override
  String get menuEmptyTitle => 'Noch keine Gerichte';

  @override
  String get menuEmptyMessage => 'Die Speisekarte ist bald da.';

  @override
  String get menuLoading => 'Speisekarte wird geladen';

  @override
  String get menuMore => 'Mehr';

  @override
  String get optionsRequired => 'Pflichtfeld';

  @override
  String get optionsOptional => 'Optional';

  @override
  String get optionsChooseOne => '1 auswählen';

  @override
  String optionsChooseUpTo(int count) {
    return 'Bis zu $count wählen';
  }

  @override
  String optionsChooseAtLeast(int count) {
    return 'Mindestens $count wählen';
  }

  @override
  String optionsAddToCart(String price) {
    return 'In den Warenkorb · $price';
  }

  @override
  String optionsMissing(String group) {
    return 'Auswählen: $group';
  }

  @override
  String get optionsPriceNote => 'Der Endpreis wird im Warenkorb bestätigt.';

  @override
  String get fulfilmentHow => 'Abholung oder Lieferung';

  @override
  String get fulfilmentPickup => 'Abholung';

  @override
  String get fulfilmentDelivery => 'Lieferung';

  @override
  String fulfilmentPickupAt(String address) {
    return 'Abholung: $address';
  }

  @override
  String get deliveryAddress => 'Lieferadresse';

  @override
  String get deliveryAddressHint => 'Straße, Haus und Wohnung';

  @override
  String get deliveryDistrict => 'Stadtteil';

  @override
  String get deliveryNotes => 'Hinweis für den Kurier (optional)';

  @override
  String get deliveryFee => 'Liefergebühr';

  @override
  String deliveryMinimum(String amount) {
    return 'Der Mindestbestellwert für Lieferungen ist $amount.';
  }

  @override
  String get deliveryEnterAddress => 'Geben Sie Ihre Lieferadresse ein.';

  @override
  String get orderTimeTitle => 'Wann';

  @override
  String get orderAsap => 'So bald wie möglich';

  @override
  String orderReadyIn(int minutes) {
    return 'Fertig in ca. $minutes Min.';
  }

  @override
  String get orderLater => 'Für später planen';

  @override
  String get orderChooseTime => 'Zeit wählen';

  @override
  String orderToday(String time) {
    return 'Heute $time';
  }

  @override
  String orderTomorrow(String time) {
    return 'Morgen $time';
  }

  @override
  String closedNowOpensAt(String time) {
    return 'Geschlossen – öffnet um $time';
  }

  @override
  String get closedNow => 'Geschlossen';

  @override
  String get closedOrderLater => 'Sie können für später bestellen.';

  @override
  String get closedComeBack =>
      'Bitte bestellen Sie während der Öffnungszeiten.';

  @override
  String get fulfilmentReceived => 'Eingegangen';

  @override
  String get fulfilmentPreparing => 'In Zubereitung';

  @override
  String get fulfilmentReady => 'Fertig';

  @override
  String get fulfilmentReadyPickup => 'Abholbereit';

  @override
  String get fulfilmentOutForDelivery => 'Unterwegs';

  @override
  String get fulfilmentCompleted => 'Abgeschlossen';

  @override
  String get fulfilmentCancelled => 'Storniert';

  @override
  String get orderCancelledMessage =>
      'Diese Bestellung wurde storniert. Bei Fragen kontaktieren Sie uns bitte.';

  @override
  String get orderPickupAsap => 'Abholung, so bald wie möglich';

  @override
  String get orderDeliveryAsap => 'Lieferung, so bald wie möglich';

  @override
  String orderPickupAt(String time) {
    return 'Abholung um $time';
  }

  @override
  String orderDeliveryAt(String time) {
    return 'Lieferung um $time';
  }

  @override
  String get orderUpdatesNote => 'Wir benachrichtigen Sie bei jedem Schritt.';

  @override
  String get orderYourOrder => 'Ihre Bestellung';

  @override
  String get orderTotal => 'Gesamt';

  @override
  String get loadingOrder => 'Ihre Bestellung wird geladen';

  @override
  String get wordingGym => 'Fitnessstudio';

  @override
  String get wordingMember => 'Mitglied';

  @override
  String get fitnessCoach => 'Trainer';

  @override
  String get fitnessOurCoaches => 'Unsere Trainer';

  @override
  String get fitnessAnyCoach => 'Beliebiger Trainer';

  @override
  String get fitnessAnyCoachAvailable => 'Wer gerade frei ist';

  @override
  String get classesTitle => 'Kurse';

  @override
  String get classesLoading => 'Kurse werden geladen';

  @override
  String get classesNone => 'Keine Kurse an diesem Tag';

  @override
  String get classesNoneMessage =>
      'Wählen Sie einen anderen Tag, um Kurse zu sehen.';

  @override
  String get classesNextClass => 'Nächsten Kurs ansehen';

  @override
  String get classesNoTimetable => 'Noch keine Kurse';

  @override
  String classesNoTimetableMessage(String business) {
    return '$business hat noch keine Kurse in der App eingetragen.';
  }

  @override
  String classSpotsLeft(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Noch $count Plätze frei',
      one: 'Noch $count Platz frei',
    );
    return '$_temp0';
  }

  @override
  String get classFull => 'Voll';

  @override
  String get classCancelledLabel => 'Abgesagt';

  @override
  String get classBookedLabel => 'Sie sind angemeldet';

  @override
  String get classBook => 'Buchen';

  @override
  String get classCancel => 'Abbrechen';

  @override
  String classBookName(String name) {
    return '$name buchen';
  }

  @override
  String classCancelName(String name) {
    return 'Platz in $name absagen';
  }

  @override
  String get classCancelTitle => 'Platz freigeben?';

  @override
  String classCancelMessage(String name, String when) {
    return '$name am $when. Jemand anderes kann Ihren Platz übernehmen.';
  }

  @override
  String get classKeepSpot => 'Platz behalten';

  @override
  String classBooked(String name) {
    return 'Sie sind für $name angemeldet.';
  }

  @override
  String get classSpotCancelled => 'Ihr Platz ist wieder frei.';

  @override
  String classWith(String name) {
    return 'bei $name';
  }

  @override
  String get classSignInToBook =>
      'Melden Sie sich an, um einen Platz zu buchen.';

  @override
  String get membershipTitle => 'Mitgliedschaft';

  @override
  String get membershipLoading => 'Ihre Mitgliedschaft wird geladen';

  @override
  String get membershipMine => 'Meine Mitgliedschaft';

  @override
  String get membershipNone => 'Noch keine Mitgliedschaft';

  @override
  String get membershipNoneMessage =>
      'Wählen Sie einen Tarif, um Kurse zu buchen.';

  @override
  String get membershipSignIn =>
      'Melden Sie sich an, um Ihre Mitgliedschaft zu sehen und einen Tarif zu kaufen.';

  @override
  String get membershipUnlimited => 'Unbegrenzt Kurse';

  @override
  String membershipClassesLeft(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Noch $count Kurse übrig',
      one: 'Noch $count Kurs übrig',
    );
    return '$_temp0';
  }

  @override
  String membershipClasses(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count Kurse',
      one: '$count Kurs',
    );
    return '$_temp0';
  }

  @override
  String membershipUntil(String date) {
    return 'Bis $date';
  }

  @override
  String get membershipNoEnd => 'Ohne Enddatum';

  @override
  String get membershipEnded => 'Abgelaufen';

  @override
  String get membershipCancelled => 'Abgesagt';

  @override
  String get membershipActive => 'Aktiv';

  @override
  String get membershipPlans => 'Tarife';

  @override
  String get membershipNoPlans =>
      'Tarife werden derzeit nicht in der App verkauft. Fragen Sie uns vor Ort.';

  @override
  String get membershipBuy => 'Kaufen';

  @override
  String membershipBuyName(String name) {
    return '$name kaufen';
  }

  @override
  String get membershipPerMonth => 'pro Monat';

  @override
  String get membershipPerQuarter => 'alle 3 Monate';

  @override
  String get membershipPerYear => 'pro Jahr';

  @override
  String get membershipPack => 'Mehrfachkarte';

  @override
  String get membershipBought => 'Ihre Mitgliedschaft ist aktiv.';

  @override
  String get membershipSeePlans => 'Tarife ansehen';

  @override
  String get classGiveBack => 'Meinen Platz freigeben';

  @override
  String get tabEvents => 'Events';

  @override
  String get tabTickets => 'Meine Tickets';

  @override
  String get eventsSearchHint => 'Events suchen';

  @override
  String get eventsAll => 'Alle';

  @override
  String get eventsListView => 'Liste';

  @override
  String get eventsCalendarView => 'Kalender';

  @override
  String get loadingEvents => 'Events werden geladen';

  @override
  String get noEventsTitle => 'Noch nichts geplant';

  @override
  String get noEventsMessage => 'Neue Events erscheinen hier.';

  @override
  String get noEventsFoundTitle => 'Keine Events gefunden';

  @override
  String get noEventsFoundMessage =>
      'Versuchen Sie andere Wörter oder eine andere Kategorie.';

  @override
  String get noEventsOnDay => 'An diesem Tag ist nichts geplant.';

  @override
  String get eventsPreviousMonth => 'Vorheriger Monat';

  @override
  String get eventsNextMonth => 'Nächster Monat';

  @override
  String eventsOnDay(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count Events',
      one: '$count Event',
    );
    return '$_temp0';
  }

  @override
  String get eventOnline => 'Online';

  @override
  String get eventSoldOut => 'Ausverkauft';

  @override
  String get eventCancelledBadge => 'Abgesagt';

  @override
  String get eventEndedBadge => 'Abgelaufen';

  @override
  String eventSpotsLeft(int count) {
    return 'Noch $count';
  }

  @override
  String get eventCancelledMessage => 'Dieses Event wurde abgesagt.';

  @override
  String get eventEndedMessage => 'Dieses Event ist vorbei.';

  @override
  String get eventAddToCalendar => 'Zum Kalender hinzufügen';

  @override
  String get eventShare => 'Teilen';

  @override
  String get eventJoinOnline => 'Online teilnehmen';

  @override
  String get eventOnlineNote => 'Der Teilnahmelink steht auf Ihrem Ticket.';

  @override
  String eventOrganiser(String name) {
    return 'Von $name';
  }

  @override
  String get eventTicketsTitle => 'Tickets';

  @override
  String get eventNoTickets => 'Noch keine Tickets erhältlich.';

  @override
  String get eventGetTickets => 'Tickets sichern';

  @override
  String get eventBuyTickets => 'Tickets kaufen';

  @override
  String get eventSalesEnded => 'Verkauf beendet';

  @override
  String eventSalesEnd(String date) {
    return 'Verkauf endet am $date';
  }

  @override
  String get eventNotInApp => 'Nicht in der App erhältlich';

  @override
  String eventYourTickets(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Sie haben $count Tickets',
      one: 'Sie haben $count Ticket',
    );
    return '$_temp0';
  }

  @override
  String get eventSeeTickets => 'Meine Tickets ansehen';

  @override
  String get eventSeeEvent => 'Zum Event';

  @override
  String get ticketsHowMany => 'Anzahl Tickets';

  @override
  String get ticketsNamesTitle => 'Name auf jedem Ticket';

  @override
  String ticketNameLabel(int number) {
    return 'Ticket $number';
  }

  @override
  String ticketsGetFree(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count Gratistickets sichern',
      one: '$count Gratisticket sichern',
    );
    return '$_temp0';
  }

  @override
  String get ticketsContinueToPayment => 'Weiter zur Zahlung';

  @override
  String get ticketsIssuedMessage =>
      'Fertig. Ihre Tickets finden Sie unter „Meine Tickets“.';

  @override
  String get ticketsPaidMessage =>
      'Zahlung eingegangen. Ihre Tickets finden Sie unter „Meine Tickets“.';

  @override
  String get ticketsSignInTitle => 'Hier sind Ihre Tickets';

  @override
  String get ticketsSignInMessage =>
      'Melden Sie sich an, um Ihre Tickets zu sehen und am Einlass zu zeigen.';

  @override
  String get noTicketsTitle => 'Noch keine Tickets';

  @override
  String get noTicketsMessage =>
      'Ihre Tickets erscheinen hier, mit QR-Code für den Einlass.';

  @override
  String get browseEvents => 'Events ansehen';

  @override
  String get ticketsOfflineNote =>
      'Sie sind offline: Dies sind die auf diesem Telefon gespeicherten Tickets.';

  @override
  String get ticketStatusValid => 'Gültig';

  @override
  String get ticketStatusUsed => 'Benutzt';

  @override
  String get ticketStatusCancelled => 'Abgesagt';

  @override
  String get ticketStatusRefunded => 'Erstattet';

  @override
  String refundedAmount(String amount) {
    return '$amount erstattet';
  }

  @override
  String ticketUsedAt(String time) {
    return 'Eingecheckt um $time';
  }

  @override
  String get ticketShowAtDoor => 'Zeigen Sie diesen Code am Einlass';

  @override
  String get ticketCancel => 'Ticket stornieren';

  @override
  String get ticketCancelTitle => 'Dieses Ticket stornieren?';

  @override
  String get ticketCancelMessage =>
      'Ihr Platz geht zurück in den Verkauf. Das kann nicht rückgängig gemacht werden.';

  @override
  String get ticketCancelledMessage => 'Ticket storniert.';

  @override
  String ticketQrLabel(String name) {
    return 'QR-Code des Tickets für $name';
  }

  @override
  String get tabCampaigns => 'Spendenaktionen';

  @override
  String get tabMyDonations => 'Meine Spenden';

  @override
  String get loadingCampaigns => 'Spendenaktionen werden geladen';

  @override
  String get noCampaignsTitle => 'Noch keine Spendenaktionen';

  @override
  String get noCampaignsMessage => 'Spendenaktionen erscheinen hier.';

  @override
  String campaignRaisedOf(String raised, String goal) {
    return '$raised von $goal';
  }

  @override
  String campaignRaised(String raised) {
    return '$raised gesammelt';
  }

  @override
  String campaignDonors(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count Spender',
      one: '$count Spender',
      zero: 'Noch keine Spenden',
    );
    return '$_temp0';
  }

  @override
  String get campaignGoalReached => 'Ziel erreicht';

  @override
  String get campaignEnded => 'Beendet';

  @override
  String campaignEndsOn(String date) {
    return 'Endet am $date';
  }

  @override
  String get donateTitle => 'Spenden';

  @override
  String get donateChooseAmount => 'Betrag wählen';

  @override
  String get donateOtherAmount => 'Anderer Betrag';

  @override
  String donateMinimum(String amount) {
    return 'Die kleinste Spende ist $amount.';
  }

  @override
  String get donateAmountInvalid => 'Geben Sie einen Betrag ein, z. B. 250.';

  @override
  String get donateChooseOne => 'Wählen Sie einen der Beträge.';

  @override
  String get donateOnce => 'Einmalig';

  @override
  String get donateMonthly => 'Monatlich';

  @override
  String get donateAnonymous => 'Anonym spenden';

  @override
  String get donateAnonymousHint =>
      'Ihr Name erscheint nicht bei der Spendenaktion.';

  @override
  String get donateMessage => 'Nachricht (optional)';

  @override
  String get donateMessageHint => 'Ein paar Worte zu Ihrer Spende';

  @override
  String donateButton(String amount) {
    return '$amount spenden';
  }

  @override
  String get donateOnWebsite => 'Auf unserer Website spenden';

  @override
  String get donateOnWebsiteNote =>
      'Ihre Spende erfolgt auf unserer Website in Ihrem Browser. Kommen Sie danach zur App zurück.';

  @override
  String get donateClosed =>
      'Diese Spendenaktion ist beendet. Danke für Ihre Unterstützung.';

  @override
  String get donateThanks => 'Vielen Dank für Ihre Spende!';

  @override
  String get donateFailed =>
      'Die Spendenseite konnte nicht geöffnet werden. Bitte versuchen Sie es erneut.';

  @override
  String get donateSignInHint =>
      'Melden Sie sich zuerst an, um Spenden und Belege in der App zu behalten.';

  @override
  String get recentDonations => 'Letzte Spenden';

  @override
  String get anonymousDonor => 'Anonym';

  @override
  String get loadingDonations => 'Spenden werden geladen';

  @override
  String get myDonationsSignInTitle => 'Ihre Spenden';

  @override
  String get myDonationsSignInMessage =>
      'Melden Sie sich an, um Ihre Spenden und Belege zu sehen.';

  @override
  String get noDonationsTitle => 'Noch keine Spenden';

  @override
  String get noDonationsMessage =>
      'Spenden, die Sie angemeldet tätigen, erscheinen hier mit Beleg.';

  @override
  String get donationReceipt => 'Beleg';

  @override
  String get downloadReceipt => 'Beleg herunterladen';

  @override
  String get shipmentTitle => 'Sendung';

  @override
  String shippedOnDate(String date) {
    return 'Versendet am $date';
  }

  @override
  String trackingNumberLine(String number) {
    return 'Sendungsnummer: $number';
  }

  @override
  String get copyTrackingNumber => 'Sendungsnummer kopieren';

  @override
  String get trackingNumberCopied => 'Sendungsnummer kopiert.';

  @override
  String get trackShipment => 'Sendung verfolgen';

  @override
  String waybillLine(String waybill) {
    return 'Frachtbrief: $waybill';
  }

  @override
  String get openWaybill => 'Frachtbrief öffnen';

  @override
  String get donationSeeCampaign => 'Zur Spendenaktion';

  @override
  String get notifyCampaignUpdates => 'Neues zur Aktion';

  @override
  String get pageOpenNow => 'Jetzt geöffnet';

  @override
  String get pageClosedDay => 'Geschlossen';

  @override
  String get pageToday => 'Heute';

  @override
  String get pageDirections => 'Route';

  @override
  String get pageWebsite => 'Website';

  @override
  String get countdownDays => 'Tage';

  @override
  String get countdownHours => 'Std.';

  @override
  String get countdownMinutes => 'Min.';

  @override
  String get countdownSeconds => 'Sek.';

  @override
  String get socialWhatsappChannel => 'WhatsApp-Kanal';

  @override
  String ratingOutOfFive(int count) {
    return '$count von 5 Sternen';
  }

  @override
  String slideOf(int index, int count) {
    return 'Folie $index von $count';
  }

  @override
  String get privacyGroup => 'Datenschutz';

  @override
  String get shareUsageStatistics => 'Nutzungsstatistiken teilen';

  @override
  String shareUsageNote(String app) {
    return 'Hilft $app zu sehen, wie die App genutzt wird, etwa welche Seiten und Artikel geöffnet werden. Name, Telefonnummer und E-Mail-Adresse werden nie gesendet.';
  }

  @override
  String get shareLink => 'Teilen';

  @override
  String get sendCrashReports => 'Absturzberichte senden';

  @override
  String get sendCrashReportsHint =>
      'Wenn etwas schiefgeht, sendet die App, was passiert ist, ihre Version und die Art des Telefons, damit der Fehler behoben werden kann. Nie Name, Nummer oder Eingaben.';

  @override
  String get downloadNeedsInternetVideo =>
      'Das Video dieser Lektion läuft über eine Videoplattform und braucht daher Internet. Es kann nicht offline gespeichert werden.';

  @override
  String get downloadNeedsInternetPage =>
      'Diese Lektion zeigt eine Webseite und braucht daher Internet. Sie kann nicht offline gespeichert werden.';

  @override
  String get downloadsOff =>
      'Lektionen offline speichern ist in dieser App nicht verfügbar.';

  @override
  String get downloadNotAvailable =>
      'Diese Lektion kann nicht offline gespeichert werden.';

  @override
  String get downloadFailed =>
      'Der Download wurde nicht abgeschlossen. Versuchen Sie es erneut.';

  @override
  String get downloadWaitsForConnection => 'Warten auf Verbindung.';

  @override
  String downloadsSkipped(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other:
          '$count Lektionen wurden nicht gespeichert: Ihre Videos laufen über eine Videoplattform und brauchen Internet.',
      one:
          '$count Lektion wurde nicht gespeichert: Ihr Video läuft über eine Videoplattform und braucht Internet.',
    );
    return '$_temp0';
  }

  @override
  String downloadsExpired(int days) {
    return 'Ihre gespeicherten Lektionen wurden gelöscht: Die App konnte Ihren Zugriff seit $days Tagen nicht prüfen. Verbinden Sie sich mit dem Internet und speichern Sie sie erneut.';
  }

  @override
  String get downloadsTurnedOff =>
      'Ihre gespeicherten Lektionen wurden gelöscht: Offline speichern ist in dieser App nicht mehr verfügbar.';

  @override
  String downloadsAccessEnded(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other:
          '$count gespeicherte Lektionen wurden gelöscht, weil Ihr Zugriff darauf beendet ist.',
      one:
          '$count gespeicherte Lektion wurde gelöscht, weil Ihr Zugriff darauf beendet ist.',
    );
    return '$_temp0';
  }

  @override
  String get downloadsNotificationRunning => 'Wird offline gespeichert';

  @override
  String get downloadsNotificationPaused => 'Download pausiert';

  @override
  String get downloadsNotificationDone => 'Offline gespeichert';

  @override
  String get downloadsNotificationDoneBody =>
      'Ihre Lektionen können jetzt ohne Internet angesehen werden.';

  @override
  String get downloadsNotificationFailed => 'Download fehlgeschlagen';

  @override
  String get downloads => 'Downloads';

  @override
  String get downloadLesson => 'Offline speichern';

  @override
  String get downloadCourse => 'Kurs offline speichern';

  @override
  String downloadSaving(int saved, int total) {
    return 'Offline-Speichern · $saved von $total';
  }

  @override
  String downloadSavingLesson(int percent) {
    return 'Offline-Speichern · $percent %';
  }

  @override
  String get downloadSaved => 'Offline gespeichert';

  @override
  String downloadCourseSaved(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count Lektionen offline gespeichert',
      one: '$count Lektion offline gespeichert',
    );
    return '$_temp0';
  }

  @override
  String get downloadQueued => 'Wartet auf Download';

  @override
  String get downloadPaused => 'Pausiert';

  @override
  String get downloadPause => 'Pause';

  @override
  String get downloadResume => 'Fortsetzen';

  @override
  String get downloadRetry => 'Erneut versuchen';

  @override
  String get downloadCancel => 'Download abbrechen';

  @override
  String get downloadDelete => 'Von diesem Telefon löschen';

  @override
  String get downloadsDeleteAll => 'Alle Downloads löschen';

  @override
  String get downloadsDeleteAllConfirm =>
      'Alle gespeicherten Lektionen von diesem Telefon löschen? Mit Verbindung können Sie sie erneut speichern.';

  @override
  String get downloadsDeleteCourseConfirm =>
      'Gespeicherte Lektionen dieses Kurses von diesem Telefon löschen?';

  @override
  String get delete => 'Löschen';

  @override
  String get downloadsStorage => 'Belegter Speicher';

  @override
  String get downloadsWifiOnly => 'Nur über WLAN laden';

  @override
  String get downloadsWifiOnlyHint =>
      'Schont Ihr Datenvolumen: Downloads warten, bis Sie im WLAN sind.';

  @override
  String get downloadsEmptyTitle => 'Noch keine Downloads';

  @override
  String get downloadsEmptyMessage =>
      'Speichern Sie eine Lektion oder einen ganzen Kurs, um ohne Internet zu sehen und zu lesen: Suchen Sie bei einem Kurs oder einer Lektion nach „Offline speichern“.';

  @override
  String downloadsNote(int days) {
    return 'Gespeicherte Lektionen bleiben verschlüsselt in dieser App, nie in Ihrer Galerie oder Ihren Dateien. Sie werden gelöscht, wenn Ihr Kurszugriff endet oder nach $days Tagen ohne Verbindung.';
  }

  @override
  String downloadsKeptFor(int days) {
    String _temp0 = intl.Intl.pluralLogic(
      days,
      locale: localeName,
      other: 'Noch $days Tage ohne Verbindung gespeichert',
      one: 'Noch $days Tag ohne Verbindung gespeichert',
    );
    return '$_temp0';
  }

  @override
  String get downloadsUnsupported =>
      'Downloads funktionieren in der App auf Ihrem Telefon.';

  @override
  String get downloadStarted =>
      'Wird offline gespeichert. Sie können die App weiter nutzen.';

  @override
  String downloadCourseStarted(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count Lektionen werden offline gespeichert.',
      one: '$count Lektion wird offline gespeichert.',
      zero: 'Alle Lektionen, die Sie öffnen können, sind bereits gespeichert.',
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
      'Als erledigt markiert. Wird gesendet, sobald Sie wieder online sind.';

  @override
  String get reviewCourse => 'Kurs wiederholen';

  @override
  String courseCompletedOn(String date) {
    return 'Abgeschlossen am $date';
  }

  @override
  String get courseCompletedTitle => 'Sie haben diesen Kurs abgeschlossen';

  @override
  String get viewCertificate => 'Zertifikat ansehen';

  @override
  String get startCourseAgain => 'Kurs neu beginnen';

  @override
  String get startCourseAgainTitle => 'Kurs neu beginnen?';

  @override
  String get startCourseAgainMessage =>
      'Ihr Fortschritt in diesem Kurs wird gelöscht: abgeschlossene Lektionen und Stellen in Videos. Sie bleiben eingeschrieben und beginnen bei der ersten Lektion.';

  @override
  String get startCourseAgainConfirm => 'Neu beginnen';

  @override
  String completedCourseLabel(String title) {
    return '$title, abgeschlossen';
  }

  @override
  String get screenProtected =>
      'Dieser Inhalt ist geschützt. Er wird ausgeblendet, während der Bildschirm aufgenommen oder geteilt wird.';

  @override
  String get screenshotProtected =>
      'Dieser Inhalt ist geschützt: Screenshots sind nicht erlaubt.';

  @override
  String get fileOpenFailed => 'Diese Datei konnte nicht geöffnet werden.';

  @override
  String get fileInAppOnly => 'Diese Datei kann hier nicht angezeigt werden';

  @override
  String get fileInAppOnlyMessage =>
      'Kursdateien öffnen sich nur in der App, die PDFs, Bilder und Text anzeigt. Bitten Sie Ihre Lehrkraft um ein PDF.';

  @override
  String get fileInAppOnlyMessageApp =>
      'Diese Datei öffnet sich nur in der App, die PDFs, Bilder und Text anzeigt. Bitten Sie um ein PDF.';

  @override
  String pageOf(int page, int total) {
    return 'Seite $page von $total';
  }

  @override
  String get coursePasswordTitle => 'Dieser Kurs hat ein Passwort';

  @override
  String get coursePasswordWebsite =>
      'Geben Sie das Passwort auf der Website ein. Sobald Sie dort dem Kurs beigetreten sind, öffnet er sich auch hier.';

  @override
  String get coursePasswordInApp => 'Er kann nicht in der App geöffnet werden.';

  @override
  String get courseOpenOnWebsite => 'Auf der Website öffnen';

  @override
  String get membershipShowAtDoor => 'Am Einlass vorzeigen';

  @override
  String membershipQrLabel(String plan) {
    return 'QR-Code Ihrer $plan-Mitgliedschaft';
  }

  @override
  String get reviewReplyTitle => 'Antwort der Akademie';

  @override
  String get reviewHiddenNote =>
      'Von der Akademie ausgeblendet. Nur Sie sehen dies.';

  @override
  String get qnaHiddenNote =>
      'Von der Akademie ausgeblendet. Nur Sie sehen dies.';

  @override
  String get membershipFrozen => 'Pausiert';

  @override
  String membershipFrozenUntil(String date) {
    return 'Pausiert bis $date';
  }

  @override
  String get membershipFrozenOpen => 'Pausiert bis zur Reaktivierung';

  @override
  String membershipFreezesOn(String date) {
    return 'Pausiert ab $date';
  }

  @override
  String get membershipFrozenAtDoor =>
      'Ihre Mitgliedschaft ist pausiert, daher gilt dieser Code erst wieder danach.';

  @override
  String get tabChat => 'Chat';

  @override
  String get chatTitle => 'Chat';

  @override
  String get chatLoading => 'Chats werden geladen';

  @override
  String get chatEmptyTitle => 'Noch keine Chats';

  @override
  String get chatEmptyMessage => 'Ihre Chats erscheinen hier.';

  @override
  String chatSignInTitle(String business) {
    return 'Chat mit $business';
  }

  @override
  String get chatSignInMessage =>
      'Melden Sie sich an, um hier Nachrichten zu senden und Antworten zu erhalten.';

  @override
  String get chatStart => 'Nachricht senden';

  @override
  String get chatCourseGroup => 'Kursgruppe';

  @override
  String chatMemberCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count Mitglieder',
      one: '$count Mitglied',
    );
    return '$_temp0';
  }

  @override
  String get chatNoMessagesTitle => 'Sag Hallo';

  @override
  String get chatNoMessagesMessage =>
      'Gesendete und empfangene Nachrichten erscheinen hier.';

  @override
  String get chatLoadingMessages => 'Nachrichten werden geladen';

  @override
  String get chatOlder => 'Frühere Nachrichten anzeigen';

  @override
  String get chatAttach => 'Anhängen';

  @override
  String get chatGallery => 'Foto oder Video';

  @override
  String get chatTakePhoto => 'Foto aufnehmen';

  @override
  String get chatRecordVideo => 'Video aufnehmen';

  @override
  String get chatChooseFile => 'Datei';

  @override
  String get chatPhoto => 'Foto';

  @override
  String get chatVideo => 'Video';

  @override
  String get chatVoice => 'Sprachnachricht';

  @override
  String get chatFile => 'Datei';

  @override
  String get chatRecord => 'Sprachnachricht aufnehmen';

  @override
  String chatRecording(String time) {
    return 'Aufnahme $time';
  }

  @override
  String get chatStopAndSend => 'Sprachnachricht senden';

  @override
  String get chatMicDenied =>
      'Erlauben Sie in den Telefoneinstellungen das Mikrofon, um Sprachnachrichten aufzunehmen.';

  @override
  String get chatSending => 'Wird gesendet';

  @override
  String chatUploading(int percent) {
    return 'Wird gesendet $percent %';
  }

  @override
  String get chatNotSent => 'Nicht gesendet. Zum Wiederholen tippen.';

  @override
  String get chatDeleted => 'Diese Nachricht wurde gelöscht.';

  @override
  String get chatDeleteMessage => 'Nachricht löschen';

  @override
  String get chatDeleteConfirm => 'Diese Nachricht für alle löschen?';

  @override
  String get chatReport => 'Melden';

  @override
  String get chatReportTitle => 'Warum melden Sie diese Nachricht?';

  @override
  String get chatReportSpam => 'Spam';

  @override
  String get chatReportAbuse => 'Beleidigung oder Belästigung';

  @override
  String get chatReportInappropriate => 'Unangemessener Inhalt';

  @override
  String get chatReportOther => 'Etwas anderes';

  @override
  String chatReported(String business) {
    return 'Danke. $business prüft das.';
  }

  @override
  String get chatMembers => 'Mitglieder';

  @override
  String get chatBlock => 'Blockieren';

  @override
  String get chatUnblock => 'Entsperren';

  @override
  String chatBlockTitle(String name) {
    return '$name blockieren?';
  }

  @override
  String chatBlockMessage(String name) {
    return 'Sie sehen dann in keiner Gruppe mehr Nachrichten von $name. Die Person erfährt davon nichts.';
  }

  @override
  String get chatBlocked => 'Blockiert';

  @override
  String get chatCantSend =>
      'Sie können diesen Chat lesen, aber nichts darin senden.';

  @override
  String get chatTooBig => 'Diese Datei ist zu groß zum Senden.';

  @override
  String get chatStorageFull =>
      'Dateien können gerade nicht gesendet werden. Text geht weiterhin.';

  @override
  String get chatFileType =>
      'Dieser Dateityp kann nicht gesendet werden. Senden Sie ein Foto, ein Video oder eine PDF-, Word-, Excel-, PowerPoint- oder Textdatei.';

  @override
  String get chatUnavailable => 'Der Chat ist gerade nicht verfügbar.';

  @override
  String get chatUploadRefused =>
      'Die Datei konnte nicht gesendet werden. Versuchen Sie es erneut.';

  @override
  String get chatUploadExpired =>
      'Der Link zum Senden der Datei ist abgelaufen. Versuchen Sie es erneut.';

  @override
  String get chatPlayVoice => 'Sprachnachricht abspielen';

  @override
  String get chatPauseVoice => 'Sprachnachricht pausieren';

  @override
  String chatOpenFile(String name) {
    return '$name öffnen';
  }

  @override
  String chatMessageFrom(String name, String text) {
    return '$name: $text';
  }

  @override
  String get chatMore => 'Mehr';

  @override
  String chatBlockPerson(String name) {
    return '$name blockieren';
  }

  @override
  String opensOn(String date) {
    return 'Öffnet am $date';
  }

  @override
  String accessUntil(String date) {
    return 'Zugriff bis $date';
  }

  @override
  String get siteMemberships => 'Meine Mitgliedschaften';

  @override
  String get siteMembershipsNoneTitle => 'Keine Mitgliedschaften';

  @override
  String get siteMembershipsNoneMessage =>
      'Mitgliedschaften und Abos von unserer Website erscheinen hier.';

  @override
  String get siteMembershipsManaged =>
      'Mitgliedschaften werden auf unserer Website verwaltet.';

  @override
  String get siteMembershipActive => 'Aktiv';

  @override
  String get siteMembershipOnHold => 'Ausgesetzt';

  @override
  String get siteMembershipCancelled => 'Gekündigt';

  @override
  String siteMembershipRenews(String date) {
    return 'Verlängert sich am $date';
  }

  @override
  String siteMembershipEnds(String date) {
    return 'Endet am $date';
  }

  @override
  String siteMembershipCourses(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count Kurse',
      one: '$count Kurs',
    );
    return '$_temp0';
  }

  @override
  String get courseMembershipTitle => 'Für Mitglieder';

  @override
  String courseMembershipPlans(String plans) {
    return 'Dieser Kurs ist in einer Mitgliedschaft auf unserer Website enthalten: $plans.';
  }

  @override
  String get courseMembershipAny =>
      'Dieser Kurs ist in einer Mitgliedschaft auf unserer Website enthalten.';

  @override
  String get courseMembershipWebsite =>
      'Mitgliedschaften auf der Website ansehen';

  @override
  String get couponHave => 'Haben Sie einen Gutschein?';

  @override
  String get couponCode => 'Gutscheincode';

  @override
  String get couponApply => 'Einlösen';

  @override
  String get couponRemove => 'Gutschein entfernen';

  @override
  String couponApplied(String code) {
    return '$code eingelöst';
  }

  @override
  String couponAtCheckout(String code) {
    return '$code wird an der Kasse angewendet.';
  }

  @override
  String couponNotApplied(String code) {
    return '$code ist nicht anwendbar.';
  }

  @override
  String get cartDiscount => 'Rabatt';

  @override
  String get cartShipping => 'Versand';

  @override
  String get cartTaxes => 'Steuern';

  @override
  String get cartTotal => 'Gesamt';

  @override
  String get plusShippingAtCheckout =>
      'Zzgl. Versand und Steuern an der Kasse.';

  @override
  String get notifyOrderUpdates => 'Bestell-Updates';

  @override
  String get requestReturn => 'Bestellung zurücksenden';

  @override
  String get returnReasonTitle => 'Warum senden Sie sie zurück?';

  @override
  String get returnReasonDamaged => 'Beschädigt angekommen';

  @override
  String get returnReasonWrongItem => 'Falscher Artikel';

  @override
  String get returnReasonNotAsDescribed => 'Nicht wie beschrieben';

  @override
  String get returnReasonNoLongerNeeded => 'Nicht mehr benötigt';

  @override
  String get returnReasonOther => 'Anderer Grund';

  @override
  String get returnNote => 'Hinweis an den Shop (optional)';

  @override
  String get returnNoteRequired => 'Sagen Sie dem Shop, warum';

  @override
  String get sendReturnRequest => 'Anfrage senden';

  @override
  String get returnRequested =>
      'Rücksendung angefragt. Der Shop antwortet hier.';

  @override
  String get returnStatusRequested => 'Rücksendung angefragt';

  @override
  String get returnStatusApproved => 'Rücksendung genehmigt';

  @override
  String get returnStatusDeclined => 'Rücksendung abgelehnt';

  @override
  String returnShopReply(String reply) {
    return 'Der Shop: $reply';
  }

  @override
  String get myPoints => 'Meine Punkte';

  @override
  String pointsBalance(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count Punkte',
      one: '$count Punkt',
    );
    return '$_temp0';
  }

  @override
  String pointsWorth(String value) {
    return '$value Rabatt auf Ihre nächsten Bestellungen wert';
  }

  @override
  String pointsRule(String spend, String value) {
    return 'Sie erhalten 1 Punkt je $spend Produktumsatz. Jeder Punkt ist $value wert.';
  }

  @override
  String cartPointsFrom(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Einlösbar ab $count Punkten.',
      one: 'Einlösbar ab $count Punkt.',
    );
    return '$_temp0';
  }

  @override
  String cartUsePoints(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count Punkte einlösen',
      one: '$count Punkt einlösen',
    );
    return '$_temp0';
  }

  @override
  String cartPointsWorth(String value) {
    return '$value Rabatt auf diese Bestellung';
  }

  @override
  String get cartPointsDiscount => 'Punkte';

  @override
  String get pointsHistory => 'Verlauf';

  @override
  String get pointsReasonEarned => 'Gesammelt';

  @override
  String get pointsReasonUsed => 'Eingelöst';

  @override
  String get pointsReasonGivenBack => 'Zurückgegeben';

  @override
  String get pointsReasonTakenBack => 'Zurückgenommen';

  @override
  String get noPointsYet =>
      'Noch keine Punkte. Sie erhalten sie, wenn Ihre Bestellungen abgeschlossen sind.';

  @override
  String orderPointsUsed(int count, String amount) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count Punkte eingelöst: −$amount',
      one: '$count Punkt eingelöst: −$amount',
    );
    return '$_temp0';
  }

  @override
  String orderPointsEarned(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count Punkte gesammelt',
      one: '$count Punkt gesammelt',
    );
    return '$_temp0';
  }

  @override
  String cartTaxIncluded(String amount, String tax) {
    return 'Enthält $amount $tax';
  }

  @override
  String payOutsideDue(String total, String date, String number) {
    return 'Zahlen Sie $total bis $date wie unten beschrieben und geben Sie dabei die Bestellnummer $number an. Der Shop bestätigt Ihre Bestellung nach Zahlungseingang.';
  }

  @override
  String get pageFormSent => 'Gesendet. Vielen Dank.';

  @override
  String get pageFormSignIn => 'Zum Senden anmelden';

  @override
  String get pageFormRequired => 'Dies ist ein Pflichtfeld';

  @override
  String get pageFormInvalidEmail => 'Gültige E-Mail eingeben';

  @override
  String get pageFormInvalidPhone => 'Gültige Telefonnummer eingeben';

  @override
  String get pageFormInvalidNumber => 'Zahl eingeben';

  @override
  String get pageFormChooseOne => 'Bitte wählen';

  @override
  String storePricePerMonth(String price) {
    return '$price / Monat';
  }

  @override
  String storePricePerYear(String price) {
    return '$price / Jahr';
  }

  @override
  String get storeSubscribe => 'Abonnieren';

  @override
  String get storeMembershipSubscribe =>
      'Schließen Sie ein Abo ab, um diesen Kurs zu öffnen.';

  @override
  String storeSubscriptionTerms(String store) {
    return 'Die Zahlung wird bei Kaufbestätigung über Ihr $store-Konto abgebucht. Das Abo verlängert sich je Zeitraum automatisch zum selben Preis, bis Sie es kündigen. Verwalten oder kündigen können Sie es in den Kontoeinstellungen von $store.';
  }

  @override
  String get storeManageSubscription => 'Abo verwalten';

  @override
  String get storeRestorePurchases => 'Käufe wiederherstellen';

  @override
  String get storePurchasesGroup => 'Käufe';

  @override
  String get storeRestored => 'Ihre Käufe wurden wiederhergestellt.';

  @override
  String get storeRestoredNone =>
      'Für dieses Konto gibt es keine Käufe zum Wiederherstellen.';

  @override
  String get storePending =>
      'Warten auf Zahlung. Sie erhalten Zugriff, sobald die Zahlung abgeschlossen ist.';

  @override
  String get storeMembershipActive => 'Ihre Mitgliedschaft ist aktiv.';

  @override
  String get storeRetryLater =>
      'Ihr Kauf war erfolgreich. Wir konnten ihn noch nicht bestätigen und versuchen es automatisch erneut.';

  @override
  String get storeInvalidReceipt =>
      'Dieser Kauf kann nicht genutzt werden. Falls Ihnen etwas berechnet wurde, kontaktieren Sie uns.';

  @override
  String get storePurchaseInUse =>
      'Dieser Kauf gehört zu einem anderen Konto in dieser App. Melden Sie sich mit diesem Konto an, um ihn zu nutzen.';

  @override
  String get storePurchaseEnded =>
      'Dieser Kauf ist beendet oder wurde erstattet.';

  @override
  String get storePurchaseFailed =>
      'Der Kauf ist fehlgeschlagen. Versuchen Sie es erneut.';

  @override
  String get storeUnavailable =>
      'Käufe sind auf diesem Gerät gerade nicht möglich.';

  @override
  String get headerSearch => 'Suchen';

  @override
  String get tabSend => 'Senden';

  @override
  String get tabShipments => 'Meine Sendungen';

  @override
  String get tabCourier => 'Kurier';

  @override
  String get sendTitle => 'Paket senden';

  @override
  String get sendService => 'Service';

  @override
  String get sendPickup => 'Abholung';

  @override
  String get sendDropoff => 'Zustellung';

  @override
  String get placeAddress => 'Adresse';

  @override
  String get placeDetails => 'Gebäude, Etage, Orientierungspunkt (optional)';

  @override
  String get placeUseMyLocation => 'Mein Standort';

  @override
  String get placePasteLink => 'Kartenlink einfügen';

  @override
  String get placeOnMap => 'Auf der Karte';

  @override
  String get placeLocated => 'Ort festgelegt';

  @override
  String get placeNotLocated => 'Noch kein Ort (optional)';

  @override
  String get placeLocationNeeded =>
      'Legen Sie diesen Ort per Standort, Kartenlink oder Karte fest: Der Preis richtet sich nach der Entfernung.';

  @override
  String get placeRemoveLocation => 'Entfernen';

  @override
  String get pasteLinkTitle => 'Kartenlink einfügen';

  @override
  String get pasteLinkHint =>
      'Ein Link von Google Maps oder Apple Karten oder ein per WhatsApp geteilter Standort';

  @override
  String get pasteLinkUse => 'Diesen Ort verwenden';

  @override
  String get pasteLinkFailed => 'Wir konnten in diesem Link keinen Ort finden.';

  @override
  String get locateOff =>
      'Aktivieren Sie den Standort in den Telefoneinstellungen.';

  @override
  String get locateDenied =>
      'Erlauben Sie der App in den Telefoneinstellungen, Ihren Standort zu nutzen.';

  @override
  String get locateFailed =>
      'Wir konnten Ihren Standort nicht ermitteln. Versuchen Sie es erneut oder wählen Sie den Ort auf der Karte.';

  @override
  String get mapPickTitle => 'Karte zum Ort verschieben';

  @override
  String get mapPickConfirm => 'Diesen Ort verwenden';

  @override
  String get sendZone => 'Gebiet';

  @override
  String get sendRecipient => 'Empfänger';

  @override
  String get recipientName => 'Name';

  @override
  String get recipientPhone => 'Handynummer';

  @override
  String get sendParcelSection => 'Paket';

  @override
  String get parcelSmall => 'Klein';

  @override
  String get parcelMedium => 'Mittel';

  @override
  String get parcelLarge => 'Groß';

  @override
  String get parcelDescription => 'Inhalt (optional)';

  @override
  String get sendNotes => 'Hinweise für den Kurier (optional)';

  @override
  String get sendPayment => 'Zahlung';

  @override
  String get payCash => 'Bar an den Kurier';

  @override
  String get payCard => 'Karte';

  @override
  String get sendPrice => 'Preis';

  @override
  String get sendPriceCalculating => 'Wird berechnet …';

  @override
  String get sendPriceMissing =>
      'Geben Sie beide Adressen ein, um den Preis zu sehen.';

  @override
  String distanceKm(String km) {
    return '$km km';
  }

  @override
  String get sendButton => 'Paket senden';

  @override
  String get sendSignIn => 'Zum Senden anmelden';

  @override
  String get sendFillPlace => 'Geben Sie Abhol- und Zustelladresse ein.';

  @override
  String get sendFillRecipient =>
      'Geben Sie Name und Handynummer des Empfängers ein.';

  @override
  String get sendSent =>
      'Gesendet. Wir sagen Bescheid, wenn ein Kurier unterwegs ist.';

  @override
  String get sendPaid => 'Bezahlt. Ihr Paket wartet auf einen Kurier.';

  @override
  String get loadingShipments => 'Sendungen werden geladen';

  @override
  String get noShipmentsTitle => 'Noch keine Sendungen';

  @override
  String get noShipmentsMessage =>
      'Ihre Pakete erscheinen hier mit jedem Schritt.';

  @override
  String get shipmentsSignInTitle => 'Ihre Sendungen';

  @override
  String get shipmentsSignInMessage =>
      'Melden Sie sich an, um Pakete zu senden und zu verfolgen.';

  @override
  String shipmentHeading(String reference) {
    return 'Sendung $reference';
  }

  @override
  String get shipmentAwaitingPayment => 'Wartet auf Zahlung';

  @override
  String get shipmentPending => 'Wartet auf Kurier';

  @override
  String get shipmentAssigned => 'Kurier unterwegs zur Abholung';

  @override
  String get shipmentPickedUp => 'Abgeholt';

  @override
  String get shipmentOnTheWay => 'Unterwegs';

  @override
  String get shipmentDelivered => 'Zugestellt';

  @override
  String get shipmentFailed => 'Zustellung nicht möglich';

  @override
  String get shipmentCancelled => 'Abgesagt';

  @override
  String get shipmentCourier => 'Kurier';

  @override
  String get callCourier => 'Anrufen';

  @override
  String get shipmentWaitingCourier => 'Wir suchen einen Kurier für Ihr Paket.';

  @override
  String trackingCourierAt(String time) {
    return 'Position des Kuriers · $time';
  }

  @override
  String get trackingOpenMap => 'In Karten öffnen';

  @override
  String get trackingNoPosition =>
      'Sie sehen den Kurier, sobald er seinen Standort teilt.';

  @override
  String get paymentPaid => 'Kostenpflichtig';

  @override
  String get paymentUnpaid => 'Noch nicht bezahlt';

  @override
  String get payNow => 'Jetzt bezahlen';

  @override
  String get cancelShipment => 'Sendung stornieren';

  @override
  String get cancelShipmentConfirm => 'Diese Sendung stornieren?';

  @override
  String get cancelShipmentYes => 'Stornieren';

  @override
  String get keepIt => 'Behalten';

  @override
  String get shipmentCancelledToast => 'Storniert.';

  @override
  String get shipmentStages => 'Schritte';

  @override
  String get directionsButton => 'Route';

  @override
  String get courierTitle => 'Kurier';

  @override
  String get courierOnDuty => 'Im Dienst';

  @override
  String get courierOffDutyHint =>
      'Außer Dienst: Sie erhalten keine neuen Aufträge.';

  @override
  String courierDeliveredToday(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Heute $count zugestellt',
      one: 'Heute $count zugestellt',
      zero: 'Heute noch nichts zugestellt',
    );
    return '$_temp0';
  }

  @override
  String get courierMyJobs => 'Meine Aufträge';

  @override
  String get courierWaiting => 'Wartend';

  @override
  String get courierDone => 'Fertig';

  @override
  String get loadingJobs => 'Aufträge werden geladen';

  @override
  String get noJobsTitle => 'Keine Aufträge';

  @override
  String get noJobsMessage =>
      'Neue Aufträge erscheinen hier und Sie werden benachrichtigt.';

  @override
  String get noWaitingTitle => 'Keine wartenden Aufträge';

  @override
  String get noWaitingOffDuty =>
      'Gehen Sie in den Dienst, um wartende Aufträge zu sehen.';

  @override
  String get notCourierTitle => 'Für unsere Kuriere';

  @override
  String get notCourierMessage =>
      'Dieser Bereich ist für die Kuriere des Unternehmens. Bitten Sie das Unternehmen, Ihre Nummer hinzuzufügen.';

  @override
  String get customerView => 'Kundenansicht';

  @override
  String get sharingLocation =>
      'Solange ein Paket unterwegs und dieser Bildschirm offen ist, sieht die Kundschaft Ihren Standort.';

  @override
  String jobTitle(String reference) {
    return 'Auftrag $reference';
  }

  @override
  String jobCollect(String amount) {
    return '$amount kassieren';
  }

  @override
  String jobCollectBanner(String amount) {
    return 'Kassieren Sie $amount bar bei der Zustellung.';
  }

  @override
  String get jobPaidByCard => 'Per Karte bezahlt: nichts zu kassieren.';

  @override
  String get jobPhonesAfterTaking =>
      'Die Nummern erscheinen, sobald Sie den Auftrag annehmen.';

  @override
  String callSender(String name) {
    return '$name anrufen';
  }

  @override
  String callRecipient(String name) {
    return '$name anrufen';
  }

  @override
  String get jobTake => 'Auftrag annehmen';

  @override
  String get jobTaken => 'Ihr Auftrag. Fahren Sie zur Abholung.';

  @override
  String get jobUpdated => 'Gespeichert. Der Kunde wurde informiert.';

  @override
  String get deliveredDone => 'Zugestellt. Gut gemacht.';

  @override
  String get stepPickedUp => 'Ich habe es abgeholt';

  @override
  String get stepOnTheWay => 'Ich bin unterwegs';

  @override
  String get stepDelivered => 'Zugestellt';

  @override
  String get stepFailed => 'Nicht zustellbar';

  @override
  String get stepReleased => 'Auftrag zurückgeben';

  @override
  String get releaseConfirm =>
      'Auftrag zurückgeben? Ein anderer Kurier übernimmt ihn.';

  @override
  String get failReasonTitle => 'Warum konnte nicht zugestellt werden?';

  @override
  String get failReasonHint => 'Zum Beispiel: niemand hat geöffnet';

  @override
  String get failReasonSend => 'Senden';

  @override
  String get courierMode => 'Kuriermodus';

  @override
  String get tabRestaurants => 'Restaurants';

  @override
  String get tabFoodOrders => 'Meine Bestellungen';

  @override
  String get tabRestaurantDesk => 'Restaurant';

  @override
  String get restaurantMode => 'Restaurantmodus';

  @override
  String get restaurantsSearchHint => 'Restaurants und Gerichte suchen';

  @override
  String get cuisineAll => 'Alle';

  @override
  String get loadingRestaurants => 'Restaurants werden geladen';

  @override
  String get noRestaurantsTitle => 'Noch keine Restaurants';

  @override
  String get noRestaurantsMessage =>
      'Andere Suche oder Küche wählen oder später wiederkommen.';

  @override
  String get restaurantClosed => 'Geschlossen';

  @override
  String restaurantOpensAt(String time) {
    return 'Öffnet um $time';
  }

  @override
  String get restaurantBusy => 'Gerade ausgelastet';

  @override
  String get restaurantNoDelivery => 'Liefert nicht zu Ihnen';

  @override
  String restaurantMinutes(int minutes) {
    return '$minutes Min.';
  }

  @override
  String restaurantMinOrder(String amount) {
    return 'Mind. $amount';
  }

  @override
  String restaurantFee(String amount) {
    return 'Lieferung $amount';
  }

  @override
  String get dishSoldOut => 'Ausverkauft';

  @override
  String get dishPopular => 'Beliebt';

  @override
  String get dishNote => 'Hinweis für die Küche (optional)';

  @override
  String get foodAdded => 'Zum Warenkorb hinzugefügt.';

  @override
  String get cartReplaceTitle => 'Neuen Warenkorb beginnen?';

  @override
  String cartReplaceMessage(String restaurant) {
    return 'Ihr Warenkorb enthält Gerichte von $restaurant. Dieses Gericht leert ihn.';
  }

  @override
  String get cartReplaceYes => 'Neuen Warenkorb beginnen';

  @override
  String foodViewCart(int count) {
    return 'Warenkorb ansehen ($count)';
  }

  @override
  String get foodCartTitle => 'Ihre Bestellung';

  @override
  String get foodCartEmptyTitle => 'Ihr Warenkorb ist leer';

  @override
  String get foodCartEmptyMessage => 'Wählen Sie ein Restaurant und Gerichte.';

  @override
  String get foodDeliverTo => 'Liefern an';

  @override
  String get foodSubtotal => 'Zwischensumme';

  @override
  String get foodDeliveryFee => 'Lieferung';

  @override
  String get foodTotal => 'Gesamt';

  @override
  String get foodTotalMissing =>
      'Geben Sie die Adresse ein, um die Summe zu sehen.';

  @override
  String get foodYourPhone => 'Ihre Handynummer für den Kurier';

  @override
  String get foodPlaceOrder => 'Bestellen';

  @override
  String get foodSignInToOrder => 'Zum Bestellen anmelden';

  @override
  String get foodFillAddress => 'Geben Sie die Lieferadresse ein.';

  @override
  String get foodFillPhone =>
      'Geben Sie Ihre Handynummer ein, damit der Kurier Sie anrufen kann.';

  @override
  String get foodOrderSent =>
      'Ihre Bestellung wurde an das Restaurant gesendet.';

  @override
  String get foodOrderPaid => 'Bezahlt. Ihre Bestellung ist beim Restaurant.';

  @override
  String foodEta(int minutes) {
    return 'Ca. $minutes Min.';
  }

  @override
  String get foodAwaitingPayment => 'Wartet auf Zahlung';

  @override
  String get foodPlaced => 'An das Restaurant gesendet';

  @override
  String get foodAccepted => 'Wird zubereitet';

  @override
  String get foodReady => 'Bereit für den Kurier';

  @override
  String get foodPickedUp => 'Abgeholt';

  @override
  String get foodOnTheWay => 'Unterwegs';

  @override
  String get foodDelivered => 'Geliefert';

  @override
  String get foodRejected => 'Nicht angenommen';

  @override
  String get foodCancelled => 'Storniert';

  @override
  String get foodFailed => 'Zustellung nicht möglich';

  @override
  String foodOrderHeading(String reference) {
    return 'Bestellung $reference';
  }

  @override
  String foodReadyAt(String time) {
    return 'Fertig gegen $time';
  }

  @override
  String get rejectClosing => 'Das Restaurant schließt gerade';

  @override
  String get rejectTooBusy => 'Gerade zu viel los';

  @override
  String get rejectItemUnavailable => 'Etwas ist nicht verfügbar';

  @override
  String get rejectOther => 'Anderer Grund';

  @override
  String get foodCancel => 'Bestellung stornieren';

  @override
  String get foodCancelConfirm => 'Diese Bestellung stornieren?';

  @override
  String get foodCancelledToast => 'Bestellung storniert.';

  @override
  String get foodCallRestaurant => 'Restaurant anrufen';

  @override
  String get foodRestaurant => 'Restaurant';

  @override
  String get foodDishes => 'Gerichte';

  @override
  String get foodWaitingRestaurant =>
      'Wartet auf die Annahme durch das Restaurant.';

  @override
  String get foodRateTitle => 'Bestellung bewerten';

  @override
  String get rateRestaurant => 'Das Restaurant';

  @override
  String get rateCourier => 'Der Kurier';

  @override
  String get rateComment => 'Möchten Sie noch etwas sagen? (optional)';

  @override
  String get rateSend => 'Bewertung senden';

  @override
  String get rateThanks => 'Danke für Ihre Bewertung.';

  @override
  String get ratePickStars => 'Wählen Sie Sterne für das Restaurant.';

  @override
  String foodRated(int stars) {
    return 'Ihre Bewertung: $stars von 5.';
  }

  @override
  String rateStar(int stars) {
    return '$stars Sterne';
  }

  @override
  String get loadingFoodOrders => 'Ihre Bestellungen werden geladen';

  @override
  String get noFoodOrdersTitle => 'Noch keine Bestellungen';

  @override
  String get noFoodOrdersMessage => 'Ihre Essensbestellungen erscheinen hier.';

  @override
  String get foodOrderFood => 'Essen bestellen';

  @override
  String get foodOrdersSignInTitle =>
      'Melden Sie sich an, um Ihre Bestellungen zu sehen';

  @override
  String get foodOrdersSignInMessage =>
      'Ihre Bestellungen und ihr Status erscheinen hier.';

  @override
  String get deskNew => 'Neu';

  @override
  String get deskPreparing => 'In Zubereitung';

  @override
  String get deskDone => 'Erledigt';

  @override
  String get deskAccepting => 'Nimmt Bestellungen an';

  @override
  String deskPausedUntil(String time) {
    return 'Pausiert bis $time';
  }

  @override
  String get deskClosedHours => 'Laut Öffnungszeiten geschlossen';

  @override
  String deskToday(int count, String sales) {
    return 'Heute: $count Bestellungen · $sales';
  }

  @override
  String get deskPause => 'Neue Bestellungen pausieren';

  @override
  String get deskPauseFor => 'Neue Bestellungen pausieren für';

  @override
  String get deskOpenAgain => 'Wieder Bestellungen annehmen';

  @override
  String get notRestaurantTitle => 'Für unsere Restaurants';

  @override
  String get notRestaurantMessage =>
      'Dieser Bereich ist für das Personal der Restaurants, für die wir liefern.';

  @override
  String get loadingRestaurantOrders => 'Bestellungen werden geladen';

  @override
  String get noRestaurantOrdersTitle => 'Keine Bestellungen';

  @override
  String get noRestaurantOrdersMessage =>
      'Neue Bestellungen erscheinen hier, sobald sie eingehen.';

  @override
  String get deskAccept => 'Annehmen';

  @override
  String get deskAcceptTitle => 'In wie vielen Minuten fertig?';

  @override
  String get deskAccepted => 'Angenommen. Der Kunde wurde informiert.';

  @override
  String get deskReject => 'Nicht möglich';

  @override
  String get deskRejectTitle => 'Warum geht es nicht?';

  @override
  String get deskRejectNote => 'Hinweis für den Kunden (optional)';

  @override
  String get deskRejected => 'Abgelehnt. Der Kunde wurde informiert.';

  @override
  String get deskMarkReady => 'Bereit für den Kurier';

  @override
  String get deskMarkedReady => 'Als fertig markiert.';

  @override
  String get deskCustomer => 'Kunde';

  @override
  String get tabRide => 'Fahrt';

  @override
  String get tabMyRides => 'Meine Fahrten';

  @override
  String get tabDriver => 'Fahrer';

  @override
  String get rideWhereTo => 'Wohin?';

  @override
  String get ridePickup => 'Abholort';

  @override
  String get rideDropoff => 'Ziel';

  @override
  String get rideMyLocation => 'Mein Standort';

  @override
  String get rideWhen => 'Wann';

  @override
  String get rideNow => 'Jetzt';

  @override
  String get rideLater => 'Später';

  @override
  String rideScheduledFor(String time) {
    return 'Abholung um $time';
  }

  @override
  String get rideChooseCar => 'Fahrt wählen';

  @override
  String get rideSignInForFares =>
      'Melden Sie sich an, um die Preise zu sehen.';

  @override
  String get rideFillPlaces =>
      'Legen Sie Abholort und Ziel per Standort, Kartenlink oder Karte fest.';

  @override
  String rideTrip(String km, int minutes) {
    return '$km km · ca. $minutes Min.';
  }

  @override
  String get rideMeteredNote => 'Das Taxameter bestimmt den Endpreis';

  @override
  String rideSeats(int seats) {
    String _temp0 = intl.Intl.pluralLogic(
      seats,
      locale: localeName,
      other: '$seats Sitze',
      one: '$seats Sitz',
    );
    return '$_temp0';
  }

  @override
  String ridePickupIn(int minutes) {
    return '$minutes Min. entfernt';
  }

  @override
  String get rideNoneNearby => 'Gerade kein Auto in der Nähe';

  @override
  String rideDiscount(String amount) {
    return 'Aktionscode: $amount Rabatt';
  }

  @override
  String ridePreviousFee(String amount) {
    return 'Enthält $amount aus Ihrer letzten stornierten Fahrt';
  }

  @override
  String get ridePromoCode => 'Aktionscode (optional)';

  @override
  String get rideNotes => 'Hinweis für den Fahrer';

  @override
  String get rideCardAfter => 'Sie zahlen per Karte nach der Fahrt.';

  @override
  String get rideRequest => 'Fahrt anfragen';

  @override
  String get rideBook => 'Fahrt buchen';

  @override
  String get rideScheduled => 'Gebucht';

  @override
  String get rideSearching => 'Fahrer wird gesucht';

  @override
  String get rideAccepted => 'Fahrer unterwegs';

  @override
  String get rideArrived => 'Fahrer ist da';

  @override
  String get rideInProgress => 'Unterwegs';

  @override
  String get rideCompleted => 'Abgeschlossen';

  @override
  String get rideCancelled => 'Storniert';

  @override
  String get rideNoDriver => 'Kein Fahrer gefunden';

  @override
  String get rideSearchingHint => 'Wir fragen die nächsten Fahrer an.';

  @override
  String get rideArrivedHint => 'Ihr Fahrer wartet am Abholort.';

  @override
  String get rideNoDriverHint =>
      'Kein Fahrer hat angenommen. Versuchen Sie es in ein paar Minuten erneut.';

  @override
  String get rideTryAgain => 'Erneut versuchen';

  @override
  String rideHeading(String reference) {
    return 'Fahrt $reference';
  }

  @override
  String get ridePin => 'Ihr Code';

  @override
  String get ridePinHint =>
      'Nennen Sie dem Fahrer beim Einsteigen diesen Code.';

  @override
  String get rideCall => 'Anrufen';

  @override
  String rideDriverSeen(String time) {
    return 'Position des Fahrers um $time';
  }

  @override
  String get rideShare => 'Fahrt teilen';

  @override
  String rideShareText(String url) {
    return 'Verfolge meine Fahrt: $url';
  }

  @override
  String get rideSos => 'Notfall';

  @override
  String get rideSosTitle => 'Notruf';

  @override
  String rideSosMessage(String number) {
    return '$number anrufen? Nur im Notfall nutzen.';
  }

  @override
  String get rideSosCall => 'Jetzt anrufen';

  @override
  String get rideCancel => 'Fahrt stornieren';

  @override
  String get rideCancelConfirm => 'Warum stornieren Sie?';

  @override
  String rideCancelFeeNote(String fee, int minutes) {
    return 'Stornieren mehr als $minutes Min. nach Annahme durch den Fahrer kostet $fee, berechnet bei Ihrer nächsten Fahrt.';
  }

  @override
  String get rideReasonChangedPlans => 'Meine Pläne haben sich geändert';

  @override
  String get rideReasonDriverLate => 'Der Fahrer braucht zu lange';

  @override
  String get rideReasonDriverAsked => 'Der Fahrer bat um Stornierung';

  @override
  String get rideReasonWrongPlace => 'Falscher Abholort';

  @override
  String get rideReasonOther => 'Etwas anderes';

  @override
  String get rideCancelledToast => 'Fahrt storniert.';

  @override
  String rideCancelledFee(String fee) {
    return 'Fahrt storniert. $fee wird bei Ihrer nächsten Fahrt berechnet.';
  }

  @override
  String get rideCancelledByYou => 'Von Ihnen storniert';

  @override
  String get rideCancelledByCompany => 'Vom Unternehmen storniert';

  @override
  String rideFeeCharged(String fee) {
    return 'Gebühr: $fee';
  }

  @override
  String get rideFare => 'Fahrpreis';

  @override
  String get rideFareEstimate => 'Geschätzter Fahrpreis';

  @override
  String get ridePaid => 'Bezahlt. Vielen Dank.';

  @override
  String get rideRateTitle => 'Wie war Ihr Fahrer?';

  @override
  String rideRated(int stars) {
    return 'Ihre Bewertung für den Fahrer: $stars von 5.';
  }

  @override
  String get myRidesSignInTitle =>
      'Melden Sie sich an, um Ihre Fahrten zu sehen';

  @override
  String get myRidesSignInMessage => 'Ihre Fahrten und Belege erscheinen hier.';

  @override
  String get loadingRides => 'Fahrten werden geladen';

  @override
  String get noRidesTitle => 'Noch keine Fahrten';

  @override
  String get noRidesMessage => 'Wohin möchten Sie?';

  @override
  String get driverTitle => 'Fahrer';

  @override
  String get riderView => 'Fahrgastansicht';

  @override
  String get driverMode => 'Fahrermodus';

  @override
  String get notDriverTitle => 'Für unsere Fahrer';

  @override
  String get notDriverMessage =>
      'Dieser Bereich ist für die Fahrer des Unternehmens. Bitten Sie das Unternehmen, Ihre Nummer hinzuzufügen.';

  @override
  String get driverOnline => 'Online';

  @override
  String get driverOfflineHint => 'Gehen Sie online, um Fahrten zu erhalten.';

  @override
  String driverToday(int rides, String earned) {
    String _temp0 = intl.Intl.pluralLogic(
      rides,
      locale: localeName,
      other: 'Heute $rides Fahrten · $earned',
      one: 'Heute $rides Fahrt · $earned',
      zero: 'Heute noch keine Fahrten',
    );
    return '$_temp0';
  }

  @override
  String get driverWaiting =>
      'Warten auf eine Fahrt. Lassen Sie diesen Bildschirm offen: Ihr Standort wird geteilt, solange Sie online sind.';

  @override
  String get driverSharing =>
      'Solange Sie online sind und dieser Bildschirm offen ist, wird Ihr Standort mit dem Unternehmen und dem Fahrgast geteilt.';

  @override
  String get driverOffer => 'Neue Fahrt';

  @override
  String driverSecondsLeft(int seconds) {
    return '$seconds s';
  }

  @override
  String driverPickupKm(String km) {
    return '$km km bis zur Abholung';
  }

  @override
  String get driverAccept => 'Annehmen';

  @override
  String get driverDecline => 'Ablehnen';

  @override
  String get driverOpenRide => 'Aktuelle Fahrt öffnen';

  @override
  String get driverCurrent => 'Aktuell';

  @override
  String get driverDone => 'Erledigt';

  @override
  String get driverEarnings => 'Verdienst';

  @override
  String get driverNoRides => 'Keine Fahrten';

  @override
  String get driverNoRidesMessage => 'Ihre Fahrten erscheinen hier.';

  @override
  String get earningsToday => 'Heute';

  @override
  String get earningsWeek => 'Diese Woche';

  @override
  String get earningsMonth => 'Diesen Monat';

  @override
  String get earningsRides => 'Fahrten';

  @override
  String get earningsFares => 'Fahrpreise';

  @override
  String get earningsCash => 'Bar kassiert';

  @override
  String get earningsCompany => 'Anteil des Unternehmens';

  @override
  String get earningsEarned => 'Ihr Verdienst';

  @override
  String earningsRidesCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count Fahrten',
      one: '$count Fahrt',
    );
    return '$_temp0';
  }

  @override
  String get driverArrived => 'Ich bin da';

  @override
  String get driverStart => 'Fahrt starten';

  @override
  String get driverEnd => 'Fahrt beenden';

  @override
  String driverWaitingSince(String time) {
    return 'Wartet seit $time';
  }

  @override
  String driverCollect(String amount) {
    return 'Kassieren Sie $amount bar.';
  }

  @override
  String get driverCardRide => 'Der Fahrgast zahlt per Karte in der App.';

  @override
  String get driverRider => 'Fahrgast';

  @override
  String get driverPinTitle => 'Code des Fahrgasts';

  @override
  String get driverPinHint =>
      'Fragen Sie den Fahrgast nach dem 4-stelligen Code in seiner App.';

  @override
  String get driverCancelTitle => 'Diese Fahrt stornieren?';

  @override
  String driverNoShowAfter(int minutes) {
    return 'Kommt der Fahrgast nicht, können Sie $minutes Min. nach Ankunft stornieren. Sonst geht die Fahrt an einen anderen Fahrer.';
  }

  @override
  String get driverCancelNoShowHint =>
      'Der Fahrgast ist nicht gekommen: Die Stornogebühr des Unternehmens wird berechnet.';

  @override
  String get driverCantMakeIt => 'Ich schaffe es nicht';

  @override
  String get driverNoShow => 'Fahrgast ist nicht gekommen';

  @override
  String get ridePayCash => 'Bar an den Fahrer';

  @override
  String get teachersTitle => 'Lehrkräfte';

  @override
  String get teachersSearch => 'Lehrkräfte oder Fächer suchen';

  @override
  String get teachersEmpty => 'Noch keine Lehrkräfte';

  @override
  String get teachersAllSubjects => 'Alle';

  @override
  String get teacherFeatured => 'Empfohlen';

  @override
  String teacherCourseCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count Kurse',
      one: '$count Kurs',
      zero: 'Noch keine Kurse',
    );
    return '$_temp0';
  }

  @override
  String teacherStudentCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count Teilnehmer',
      one: '$count Teilnehmer',
    );
    return '$_temp0';
  }

  @override
  String teacherFollowerCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count Follower',
      one: '$count Follower',
    );
    return '$_temp0';
  }

  @override
  String get teacherFollow => 'Folgen';

  @override
  String get teacherFollowing => 'Gefolgt';

  @override
  String teacherFollowed(String name) {
    return 'Sie erfahren es, wenn $name einen neuen Kurs veröffentlicht.';
  }

  @override
  String teacherCoursesTitle(String name) {
    return 'Kurse von $name';
  }

  @override
  String teacherRate(String name) {
    return '$name bewerten';
  }

  @override
  String get teacherRateHint =>
      'Nehmen Sie an einem Kurs teil, um zu bewerten.';

  @override
  String teacherRated(String name) {
    return 'Danke für Ihre Bewertung von $name!';
  }

  @override
  String get teacherYourRating => 'Ihre Bewertung';

  @override
  String get teachersSeeAll => 'Alle Lehrkräfte ansehen';

  @override
  String get teachHere => 'Hier unterrichten';

  @override
  String get teachIntro =>
      'Sagen Sie der Akademie, wer Sie sind und was Sie unterrichten möchten. Die Antwort erscheint hier.';

  @override
  String get teachName => 'Ihr Name';

  @override
  String get teachBio => 'Über Sie';

  @override
  String get teachBioHint => 'Ihre Erfahrung und was Sie unterrichten möchten';

  @override
  String get teachSubjects => 'Fächer';

  @override
  String get teachSubjectsHint =>
      'Mit Kommas getrennt, z. B. Arabisch, Grammatik';

  @override
  String get teachSend => 'Bewerbung senden';

  @override
  String get teachPending =>
      'Ihre Bewerbung wurde gesendet. Die Akademie antwortet hier.';

  @override
  String get teachApproved =>
      'Sie gehören zu den Lehrkräften der Akademie. Öffnen Sie den Tab „Lehren“.';

  @override
  String get teachDeclined => 'Die Akademie hat Ihre Bewerbung abgelehnt.';

  @override
  String teachNote(String note) {
    return 'Notiz der Akademie: $note';
  }

  @override
  String get teachApplyAgain => 'Erneut bewerben';

  @override
  String get tabTeacher => 'Lehren';

  @override
  String teacherShare(String percent) {
    return 'Ihr Anteil: $percent %';
  }

  @override
  String get teacherTabCourses => 'Kurse';

  @override
  String get teacherTabQuestions => 'Fragen';

  @override
  String get teacherTabEarnings => 'Verdienst';

  @override
  String get teacherNewCourse => 'Neuer Kurs';

  @override
  String get teacherNoCourses =>
      'Erstellen Sie Ihren ersten Kurs, fügen Sie Lektionen hinzu und senden Sie ihn zur Prüfung an die Akademie.';

  @override
  String get stageDraft => 'Entwurf';

  @override
  String get stageInReview => 'Bei der Akademie';

  @override
  String get stageReturned => 'Änderungen nötig';

  @override
  String get stagePublished => 'Veröffentlicht';

  @override
  String get stageHidden => 'Ausgeblendet';

  @override
  String get courseFieldTitle => 'Titel';

  @override
  String get courseFieldDescription => 'Beschreibung';

  @override
  String courseFieldPrice(String currency) {
    return 'Preis ($currency)';
  }

  @override
  String get courseFieldPriceHint => '0 für einen kostenlosen Kurs';

  @override
  String get courseFieldLevel => 'Niveau';

  @override
  String get levelBeginner => 'Anfänger';

  @override
  String get levelIntermediate => 'Mittelstufe';

  @override
  String get levelAdvanced => 'Fortgeschritten';

  @override
  String get courseFieldCategory => 'Kategorie';

  @override
  String get courseNoCategory => 'Keines';

  @override
  String get courseCreate => 'Kurs erstellen';

  @override
  String get courseSave => 'Änderungen speichern';

  @override
  String get courseEditDetails => 'Details bearbeiten';

  @override
  String get courseAddSection => 'Abschnitt hinzufügen';

  @override
  String get courseSectionTitle => 'Abschnittstitel';

  @override
  String get courseAddLesson => 'Lektion hinzufügen';

  @override
  String get lessonFieldTitle => 'Lektionstitel';

  @override
  String get lessonFieldText => 'Text (optional)';

  @override
  String get lessonFieldVideo => 'Videoadresse (YouTube, Vimeo oder Link)';

  @override
  String get lessonPickFile => 'Video oder PDF hochladen';

  @override
  String lessonUploading(int percent) {
    return 'Wird hochgeladen … $percent %';
  }

  @override
  String get lessonFieldMinutes => 'Dauer in Minuten (optional)';

  @override
  String get lessonFieldPreview =>
      'Kostenlose Vorschau: vor der Einschreibung offen';

  @override
  String get lessonNeedsContent =>
      'Fügen Sie ein Video, ein PDF oder Text hinzu.';

  @override
  String get lessonFileTooBig => 'Diese Datei ist zu groß.';

  @override
  String get lessonFileType =>
      'Wählen Sie ein MP4-, MOV- oder WebM-Video oder ein PDF.';

  @override
  String get lessonKindVideo => 'Video';

  @override
  String get lessonKindPdf => 'PDF';

  @override
  String get lessonKindText => 'Text';

  @override
  String get lessonRemove => 'Lektion entfernen';

  @override
  String get courseSendForReview => 'Zur Prüfung senden';

  @override
  String get courseSentForReview =>
      'Gesendet. Die Akademie veröffentlicht ihn oder sagt Ihnen, was zu ändern ist.';

  @override
  String get courseInReviewNote => 'Die Akademie prüft diesen Kurs.';

  @override
  String get coursePublishedNote =>
      'Teilnehmende sehen diesen Kurs. Neue Lektionen sind sofort online.';

  @override
  String get teacherNoQuestions => 'Noch keine Fragen von Ihren Teilnehmenden.';

  @override
  String get questionWaiting => 'Wartet auf Sie';

  @override
  String get questionAnswered => 'Beantwortet';

  @override
  String get periodLastMonth => 'Letzten Monat';

  @override
  String get periodYear => 'Dieses Jahr';

  @override
  String teacherSold(int count, String amount) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count verkauft · $amount',
      one: '$count verkauft · $amount',
      zero: 'Nichts verkauft',
    );
    return '$_temp0';
  }

  @override
  String teacherRefunds(String amount) {
    return 'Erstattungen: $amount';
  }

  @override
  String get teacherEarned => 'Ihr Anteil';

  @override
  String get teacherPaidBy =>
      'Verkäufe über die Zahlungsseite der Akademie, abzüglich Erstattungen. Die Akademie bezahlt Sie.';

  @override
  String get teacherEditProfile => 'Profil bearbeiten';

  @override
  String get teacherProfileSaved => 'Gespeichert.';

  @override
  String get tabSchool => 'Schule';

  @override
  String get tabClassroom => 'Unterricht';

  @override
  String get schoolSignInTitle => 'Melden Sie sich an, um Ihre Schule zu sehen';

  @override
  String get schoolSignInMessage =>
      'Nutzen Sie die Handynummer, die Sie der Schule gegeben haben. Eltern sehen jedes ihrer Kinder.';

  @override
  String get schoolNotMemberTitle =>
      'Diese Nummer steht nicht auf der Liste der Schule';

  @override
  String get schoolNotMemberMessage =>
      'Bitten Sie die Schule, Ihre Anmeldenummer hinzuzufügen, und öffnen Sie diesen Tab erneut.';

  @override
  String get schoolNoStudents => 'Noch kein Schüler';

  @override
  String get schoolNoStudentsMessage =>
      'Bitten Sie die Schule, Ihre Kinder mit Ihrer Nummer zu verknüpfen.';

  @override
  String get schoolForWorkersTitle => 'Dieser Tab ist für Schüler und Eltern';

  @override
  String get schoolForStaffMessage =>
      'Was Sie für die Arbeit brauchen, finden Sie im Tab „Personal“: Ein- und Auschecken, Urlaub, Neuigkeiten, Kalender und Bibliothek.';

  @override
  String get schoolForTeachersMessage =>
      'Was Sie für die Arbeit brauchen, finden Sie im Tab „Unterricht“: Ihre Klassen, Ein- und Auschecken, Kalender und Prüfungen.';

  @override
  String get schoolOpenStaff => 'Personal öffnen';

  @override
  String get schoolOpenClassroom => 'Unterricht öffnen';

  @override
  String get schoolToday => 'Heute';

  @override
  String schoolTodayDay(String day) {
    return 'Heute, $day';
  }

  @override
  String get schoolNoLessonsToday => 'Heute kein Unterricht.';

  @override
  String get schoolEverything => 'Ihre Schule';

  @override
  String get schoolHomework => 'Hausaufgaben';

  @override
  String get schoolGrades => 'Noten';

  @override
  String get schoolAttendance => 'Anwesenheit';

  @override
  String get schoolTimetable => 'Stundenplan';

  @override
  String get schoolFees => 'Gebühren';

  @override
  String get schoolNews => 'Schulnews';

  @override
  String get schoolNoNews => 'Noch keine Neuigkeiten.';

  @override
  String schoolRoom(String room) {
    return 'Raum $room';
  }

  @override
  String get schoolNoTimetable => 'Noch kein Stundenplan';

  @override
  String get schoolNoTimetableMessage =>
      'Die Schule trägt die Stunden der Woche ein; sie erscheinen hier.';

  @override
  String feesDue(String amount) {
    return 'Offen: $amount';
  }

  @override
  String get homeworkDue => 'Zu erledigen';

  @override
  String get homeworkDone => 'Erledigt';

  @override
  String get homeworkNoneDue => 'Nichts zu tun. Gut gemacht!';

  @override
  String get homeworkNoneDone => 'Noch keine Hausaufgaben.';

  @override
  String homeworkDueOn(String date) {
    return 'Abgabe bis $date';
  }

  @override
  String get homeworkHandedIn => 'Abgegeben';

  @override
  String get homeworkLate => 'Zu spät abgegeben';

  @override
  String get homeworkYourWork => 'Abgegebene Arbeit';

  @override
  String get homeworkMark => 'Note';

  @override
  String get homeworkAnswer => 'Ihre Antwort';

  @override
  String get homeworkAddPhoto => 'Foto aufnehmen';

  @override
  String get homeworkAddFile => 'PDF oder Bild hinzufügen';

  @override
  String get homeworkRemoveFile => 'Datei entfernen';

  @override
  String get homeworkFileType =>
      'Senden Sie ein Foto (JPEG, PNG oder WebP) oder ein PDF.';

  @override
  String get homeworkFileTooBig =>
      'Diese Datei ist zu groß: Fotos bis 20 MB, PDFs bis 200 MB.';

  @override
  String get homeworkNeedsSomething =>
      'Schreiben Sie Ihre Antwort oder fügen Sie ein Foto oder PDF hinzu.';

  @override
  String get homeworkSend => 'Abgeben';

  @override
  String get homeworkSendAgain => 'Erneut abgeben';

  @override
  String get homeworkSent => 'Abgegeben. Ihre Lehrkraft sieht es jetzt.';

  @override
  String get gradesNone => 'Noch keine Noten';

  @override
  String get gradesNoneMessage =>
      'Ergebnisse erscheinen hier, sobald die Lehrkräfte sie eintragen.';

  @override
  String get gradesComing => 'Demnächst';

  @override
  String get assessmentExam => 'Prüfung';

  @override
  String get assessmentQuiz => 'Quiz';

  @override
  String get assessmentAssignment => 'Aufgabe';

  @override
  String attendanceSince(String date) {
    return 'Seit $date';
  }

  @override
  String get attendanceNone => 'Keine Fehltage oder Verspätungen. Weiter so!';

  @override
  String get attendancePresent => 'Anwesend';

  @override
  String get attendanceAbsent => 'Abwesend';

  @override
  String get attendanceLate => 'Verspätet';

  @override
  String get attendanceExcused => 'Entschuldigt';

  @override
  String get feesNone => 'Keine Gebühren';

  @override
  String get feesNoneMessage =>
      'Gebühren der Schule erscheinen hier, mit einem Beleg für jede Zahlung.';

  @override
  String get feesStillDue => 'Noch offen';

  @override
  String get feesPayAtSchool =>
      'Zahlen Sie in der Schule; die Zahlung erscheint hier mit Beleg.';

  @override
  String get feeDue => 'Fällig';

  @override
  String feeDueOn(String date) {
    return 'Fällig bis $date';
  }

  @override
  String get feePaid => 'Kostenpflichtig';

  @override
  String feePaidOn(String date) {
    return 'Bezahlt am $date';
  }

  @override
  String feePay(String amount) {
    return '$amount bezahlen';
  }

  @override
  String get feePaidThanks => 'Bezahlt. Der Beleg ist hier.';

  @override
  String get feeReceipt => 'Beleg';

  @override
  String get classroomNotTeacher => 'Für die Lehrkräfte der Schule';

  @override
  String get classroomNotTeacherMessage =>
      'Die Schule trägt die Nummern der Lehrkräfte ein; damit melden sie sich an und sehen hier ihre Klassen.';

  @override
  String get classroomClasses => 'Ihre Klassen';

  @override
  String get classroomNoClasses =>
      'Noch keine Klassen: Die Schule trägt Sie in ihren Stundenplan ein.';

  @override
  String get classroomYourClass => 'Ihre Klasse';

  @override
  String classroomStudents(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count Schüler',
      one: '$count Schüler',
    );
    return '$_temp0';
  }

  @override
  String get classroomTakeAttendance => 'Anwesenheit';

  @override
  String get classroomWrite => 'An die Klasse schreiben';

  @override
  String classroomWriteTo(String name) {
    return 'An $name schreiben';
  }

  @override
  String get classroomAssessments => 'Prüfungen und Noten';

  @override
  String get classroomGiveHomework => 'Hausaufgabe aufgeben';

  @override
  String get classroomNoHomework => 'Noch keine Hausaufgaben aufgegeben.';

  @override
  String get classroomNewAssessment => 'Neue Prüfung oder Quiz';

  @override
  String get classroomNoAssessments => 'Noch keine Prüfungen oder Quiz.';

  @override
  String classroomHandedIn(int done, int total, int marked) {
    return '$done von $total abgegeben · $marked benotet';
  }

  @override
  String classroomScored(int count, String max) {
    return '$count bewertet · von $max';
  }

  @override
  String classroomOutOf(String max) {
    return 'von $max';
  }

  @override
  String get classroomSubject => 'Fach';

  @override
  String get classroomTitle => 'Titel';

  @override
  String get classroomInstructions => 'Anweisungen (optional)';

  @override
  String get classroomDue => 'Abgabe';

  @override
  String get classroomDate => 'Datum';

  @override
  String get classroomChooseDay => 'Wählen';

  @override
  String get classroomFullMark => 'Höchstpunktzahl';

  @override
  String get classroomGive => 'Aufgeben';

  @override
  String get classroomAdd => 'Hinzufügen';

  @override
  String get classroomHomeworkMissing =>
      'Wählen Sie das Fach, geben Sie einen Titel ein und wählen Sie den Abgabetag.';

  @override
  String get classroomHomeworkGiven =>
      'Aufgegeben. Klasse und Familien wurden informiert.';

  @override
  String get classroomAssessmentMissing =>
      'Wählen Sie das Fach und geben Sie Titel, Höchstpunktzahl und Tag ein.';

  @override
  String get classroomMessage => 'Nachricht';

  @override
  String get classroomMessageMissing =>
      'Geben Sie einen Titel und die Nachricht ein.';

  @override
  String get classroomMessageSent =>
      'An die Klasse und ihre Familien gesendet.';

  @override
  String classroomAttendanceOf(String name) {
    return 'Anwesenheit: $name';
  }

  @override
  String get classroomNotTaken =>
      'Noch nicht erfasst: Alle gelten als anwesend, bis Sie es ändern.';

  @override
  String get classroomNoStudents => 'Noch keine Schüler in dieser Klasse.';

  @override
  String get classroomSaveAttendance => 'Anwesenheit speichern';

  @override
  String get classroomAttendanceSaved =>
      'Gespeichert. Familien von Fehlenden oder Verspäteten wurden informiert.';

  @override
  String get classroomNotHandedIn => 'Nicht abgegeben';

  @override
  String get classroomMarkHint => 'Z. B. 9/10, A oder Sehr gut';

  @override
  String get classroomFeedback => 'Feedback (optional)';

  @override
  String get classroomMarkMissing => 'Geben Sie die Note ein.';

  @override
  String get classroomSaveScores => 'Noten speichern';

  @override
  String get classroomScoresSaved =>
      'Gespeichert. Schüler und Familien wurden über neue Noten informiert.';

  @override
  String classroomScoreRange(String max) {
    return 'Eine Punktzahl liegt zwischen 0 und $max.';
  }

  @override
  String taxiNearby(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count Taxis in Ihrer Nähe',
      one: '$count Taxi in Ihrer Nähe',
      zero: 'Keine freien Taxis in Ihrer Nähe',
    );
    return '$_temp0';
  }

  @override
  String taxiNearest(int minutes) {
    return 'das nächste $minutes Min. entfernt';
  }

  @override
  String get taxiWhereFrom => 'Von wo?';

  @override
  String taxiFrom(String place) {
    return 'Von: $place';
  }

  @override
  String taxiTo(String place) {
    return 'Nach: $place';
  }

  @override
  String taxiRequestType(String type) {
    return '$type anfragen';
  }

  @override
  String taxiArrivingIn(int minutes) {
    return 'Ankunft in $minutes Min.';
  }

  @override
  String get taxiLive => 'Live';

  @override
  String get taxiAvailable => 'Für Anfragen verfügbar';

  @override
  String get taxiSearchHint => 'Ort suchen';

  @override
  String get taxiSearchNone =>
      'Keine Orte gefunden. Versuchen Sie andere Wörter.';

  @override
  String get taxiChooseOnMap => 'Auf der Karte wählen';

  @override
  String get taxiOnMap => 'Auf der Karte markiert';

  @override
  String get taxiPlaceFailed =>
      'Dieser Ort kann nicht verwendet werden. Wählen Sie einen anderen.';

  @override
  String get assignmentTitle => 'Aufgabe';

  @override
  String assignmentOutOf(int points) {
    return 'Von $points Punkten';
  }

  @override
  String assignmentPassScore(int points) {
    return 'Bestehensgrenze: $points';
  }

  @override
  String get assignmentWaiting =>
      'Abgegeben. Warten auf die Bewertung Ihrer Lehrkraft.';

  @override
  String get assignmentReturned =>
      'Ihre Lehrkraft hat es zurückgeschickt. Ändern Sie es und geben Sie es erneut ab.';

  @override
  String assignmentGraded(int score, int max) {
    return 'Bewertet: $score von $max';
  }

  @override
  String get assignmentBelowPass => 'Unter der Bestehensgrenze.';

  @override
  String get assignmentFeedback => 'Notiz Ihrer Lehrkraft';

  @override
  String get liveClass => 'Live-Unterricht';

  @override
  String get liveClasses => 'Live-Unterricht';

  @override
  String get liveUpcoming => 'Demnächst';

  @override
  String get livePast => 'Vergangen';

  @override
  String get liveNow => 'Läuft jetzt';

  @override
  String get liveEnded => 'Dieser Live-Termin ist vorbei.';

  @override
  String get liveJoin => 'Am Live-Termin teilnehmen';

  @override
  String get liveJoinSoon => 'Sie können ab 15 Minuten vor Beginn beitreten.';

  @override
  String get liveStartsSoon => 'Beginnt bald. Sie können jetzt beitreten.';

  @override
  String get liveRecording => 'Aufzeichnung ansehen';

  @override
  String get liveNone => 'Keine anstehenden Live-Termine.';

  @override
  String get liveNonePast => 'Noch keine früheren Live-Termine.';

  @override
  String get lockedPreviousNotDone =>
      'Schließen Sie zuerst das Vorherige im Kurs ab.';

  @override
  String get lockedAccessEnded => 'Ihr Zugriff auf diesen Kurs ist beendet.';

  @override
  String get afterPrevious => 'Nach dem vorherigen';

  @override
  String get shortAnswerHint => 'Antwort schreiben';

  @override
  String get quizReviewTitle => 'Ihre Antworten';

  @override
  String quizReviewYours(String answer) {
    return 'Ihre Antwort: $answer';
  }

  @override
  String quizReviewRight(String answer) {
    return 'Richtige Antwort: $answer';
  }

  @override
  String get quizReviewNone => 'Keine Antwort';

  @override
  String get quizReviewCorrect => 'Richtig';

  @override
  String get quizReviewWrong => 'Falsch';

  @override
  String get mapNotShown => 'Karte nicht verfügbar';

  @override
  String get placesHome => 'Zuhause';

  @override
  String get placesWork => 'Arbeit';

  @override
  String get placesAddHome => 'Zuhause hinzufügen';

  @override
  String get placesAddWork => 'Arbeit hinzufügen';

  @override
  String get placesSetHome => 'Zuhause festlegen';

  @override
  String get placesSetWork => 'Arbeitsort festlegen';

  @override
  String get placesRecent => 'Zuletzt';

  @override
  String get placesNoSearch =>
      'Wählen Sie einen gespeicherten Ort, Ihren Standort oder einen Kartenlink.';

  @override
  String get placeFromLink => 'Aus Kartenlink';

  @override
  String get rideAdjustPickup => 'Abholort auf der Karte anpassen';

  @override
  String get rideConfirmPickup => 'Abholort bestätigen';

  @override
  String get rideMovePin => 'Karte zum Abholort verschieben';

  @override
  String rideCarsNearby(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count Autos in Ihrer Nähe',
      one: '$count Auto in Ihrer Nähe',
      zero: 'Keine freien Autos in Ihrer Nähe',
    );
    return '$_temp0';
  }

  @override
  String taxiDropoffIn(int minutes) {
    return 'Am Ziel in $minutes Min.';
  }

  @override
  String get rideReceipt => 'Beleg';

  @override
  String get navigateWith => 'Navigieren mit';

  @override
  String get navigateButton => 'Navigieren';

  @override
  String get navigateToPickup => 'Zum Abholort navigieren';

  @override
  String get navigateToDropoff => 'Zum Ziel navigieren';

  @override
  String trackingOnTheWayFrom(String place) {
    return 'Unterwegs von $place zu Ihnen';
  }

  @override
  String trackingArrivesIn(int minutes) {
    return 'Ankunft in ca. $minutes Min.';
  }

  @override
  String get certificatePdf => 'PDF herunterladen';

  @override
  String get certificateShare => 'Zertifikat teilen';

  @override
  String certificateShareText(String course, String url) {
    return 'Mein Zertifikat für $course: $url';
  }

  @override
  String cohortStarts(String cohort, String date) {
    return '$cohort · Start $date';
  }

  @override
  String get teacherTabGrading => 'Bewertung';

  @override
  String get gradingToGrade => 'Zu bewerten';

  @override
  String get gradingGraded => 'Bewertet';

  @override
  String get gradingNone => 'Nichts zu bewerten. Gut gemacht!';

  @override
  String get gradingNoneGraded => 'Noch nichts bewertet.';

  @override
  String get gradingSentBackLabel => 'Zurückgeschickt';

  @override
  String gradingScore(int max) {
    return 'Punkte (von $max)';
  }

  @override
  String get gradingNote => 'Notiz für den Schüler';

  @override
  String get gradingSave => 'Bewertung speichern';

  @override
  String get gradingSendBack => 'Zur Überarbeitung zurückschicken';

  @override
  String get gradingSaved => 'Bewertet. Ihr Schüler sieht es in der App.';

  @override
  String get gradingSentBack => 'An Ihren Schüler zurückgeschickt.';

  @override
  String get gradingNeedsNote =>
      'Schreiben Sie vor dem Zurückschicken, was geändert werden soll.';

  @override
  String gradingScoreRange(int max) {
    return 'Geben Sie eine Punktzahl von 0 bis $max ein.';
  }

  @override
  String get reportCard => 'Zeugnis';

  @override
  String reportPeriod(String from, String to) {
    return '$from bis $to';
  }

  @override
  String get reportOverall => 'Gesamt';

  @override
  String reportAttendance(int present, int absent, int late, int excused) {
    return 'Anwesenheit: $present anwesend, $absent abwesend, $late verspätet, $excused entschuldigt.';
  }

  @override
  String get reportCardNone => 'Noch keine Noten in diesem Halbjahr.';

  @override
  String get classGradebook => 'Notenbuch';

  @override
  String get gradebookNone => 'Noch keine Schüler in dieser Klasse.';

  @override
  String get gradebookStudent => 'Schüler';

  @override
  String get gradebookAbsent => 'Abwesend';

  @override
  String get liveCalendar => 'Kalender';

  @override
  String get liveNoneThisDay => 'Kein Live-Termin an diesem Tag.';

  @override
  String liveClassesCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count Live-Termine',
      one: '$count Live-Termin',
    );
    return '$_temp0';
  }

  @override
  String get calendarPrevious => 'Vorheriger Monat';

  @override
  String get calendarNext => 'Nächster Monat';

  @override
  String couponSaves(String discount, String total) {
    return '$discount Rabatt: Sie zahlen $total.';
  }

  @override
  String get couponContinue => 'Mit Gutschein fortfahren';

  @override
  String get couponWithout => 'Ohne Gutschein fortfahren';

  @override
  String get schoolCalendar => 'Kalender';

  @override
  String get schoolExams => 'Prüfungen';

  @override
  String get schoolBehaviour => 'Verhalten';

  @override
  String get calendarMonth => 'Monat';

  @override
  String get calendarList => 'Liste';

  @override
  String get calendarNothingThisDay => 'Nichts an diesem Tag';

  @override
  String get calendarNothingAhead =>
      'Keine Kalendereinträge in den nächsten Wochen';

  @override
  String get calendarAllDay => 'Ganztägig';

  @override
  String get calendarDayOff => 'Schulfrei';

  @override
  String get calendarExamDays => 'Prüfungstage';

  @override
  String get calendarExam => 'Prüfung';

  @override
  String get calendarStaffOnly => 'Personal';

  @override
  String calendarDays(String from, String to) {
    return '$from bis $to';
  }

  @override
  String calendarItems(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count Einträge',
      one: '$count Eintrag',
    );
    return '$_temp0';
  }

  @override
  String get examsComing => 'Anstehend';

  @override
  String get examsDone => 'Erledigt';

  @override
  String get examsNone => 'Noch keine Prüfungen geplant';

  @override
  String get examsNoneMessage =>
      'Die Schule veröffentlicht den Prüfungsplan hier.';

  @override
  String examTime(String starts, String ends, int minutes) {
    return '$starts–$ends · $minutes Min.';
  }

  @override
  String get behaviourPoints => 'Punkte';

  @override
  String get behaviourMerits => 'Lob';

  @override
  String get behaviourNotes => 'Notizen';

  @override
  String get behaviourNone => 'Noch kein Lob und keine Notizen';

  @override
  String get behaviourFromSchool => 'Von der Schule';

  @override
  String behaviourPointsValue(String points) {
    return '$points Punkte';
  }

  @override
  String get behaviourWrite => 'Lob oder Notiz schreiben';

  @override
  String behaviourFor(String name) {
    return 'Für $name';
  }

  @override
  String get behaviourCategory => 'Kategorie';

  @override
  String get behaviourNoteHint => 'Notiz an die Familie (optional)';

  @override
  String get behaviourSaved => 'Gespeichert. Die Familie sieht es in der App.';

  @override
  String get behaviourChooseCategory => 'Kategorie wählen';

  @override
  String get behaviourTakeBack => 'Zurücknehmen';

  @override
  String get behaviourTakenBack => 'Zurückgenommen';

  @override
  String get behaviourLatest => 'Neueste';

  @override
  String get behaviourNoCategories =>
      'Die Schule hat noch keine Verhaltenskategorien festgelegt';

  @override
  String classroomDayOff(String title) {
    return 'Schulfrei: $title. An diesem Tag wird niemand über Abwesenheit informiert.';
  }

  @override
  String get schoolBus => 'Schulbus';

  @override
  String get busMorningTrip => 'Hinfahrt';

  @override
  String get busAfternoonTrip => 'Rückfahrt';

  @override
  String busRouteLine(String route, String plate) {
    return '$route · $plate';
  }

  @override
  String busYourStop(String stop, String time) {
    return 'Haltestelle: $stop um $time';
  }

  @override
  String get busNotStarted => 'Der Bus ist noch nicht losgefahren.';

  @override
  String get busOnTheWay => 'Unterwegs';

  @override
  String busEtaMinutes(int minutes, String stop) {
    return 'Ca. $minutes Min. bis $stop';
  }

  @override
  String get busWaitingPosition => 'Warten auf die Busposition …';

  @override
  String get busEnded => 'Diese Fahrt ist beendet.';

  @override
  String busOnSince(String time) {
    return 'Im Bus seit $time';
  }

  @override
  String busGotOffAt(String time) {
    return 'Ausgestiegen um $time';
  }

  @override
  String get busAbsentToday => 'Bei dieser Fahrt als abwesend markiert';

  @override
  String busNoTrips(String name) {
    return 'Kein Bus für $name';
  }

  @override
  String busNoTripsMessage(String name) {
    return 'Die Schule hat $name noch keiner Buslinie zugeordnet.';
  }

  @override
  String get busStops => 'Haltestellen';

  @override
  String get busDutyTitle => 'Busdienst';

  @override
  String get busDutySubtitle => 'Ihre Linien und heutigen Fahrten';

  @override
  String get busDriver => 'Fahrer';

  @override
  String get busSupervisor => 'Aufsicht';

  @override
  String busStudents(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count Schüler',
      one: '$count Schüler',
    );
    return '$_temp0';
  }

  @override
  String get busStart => 'Starten';

  @override
  String get busOpenTrip => 'Öffnen';

  @override
  String get busDone => 'Abgelaufen';

  @override
  String get busWaitingDriver => 'Der Fahrer startet diese Fahrt.';

  @override
  String get busNoRoutes => 'Keine Buslinien';

  @override
  String get busNoRoutesMessage =>
      'Sie fahren oder beaufsichtigen keinen Schulbus.';

  @override
  String get busSharing =>
      'Ihr Telefon teilt die Busposition, solange dieser Bildschirm offen ist.';

  @override
  String get busLocationOff =>
      'Aktivieren Sie den Standort, damit Familien den Bus sehen.';

  @override
  String get busMarkOn => 'An';

  @override
  String get busMarkOff => 'Aus';

  @override
  String get busMarkAbsent => 'Abwesend';

  @override
  String busCounts(int boarded, int off, int absent, int riders) {
    return '$boarded an Bord · $off ausgestiegen · $absent abwesend · $riders insgesamt';
  }

  @override
  String get busEndTrip => 'Fahrt beenden';

  @override
  String get busEndTitle => 'Fahrt beenden?';

  @override
  String get busEndMessage =>
      'Familien sehen den Bus dann nicht mehr auf der Karte.';

  @override
  String busTripTitle(String route, String trip) {
    return '$route · $trip';
  }

  @override
  String get libraryTitle => 'Bibliothek';

  @override
  String get librarySearchHint => 'Titel, Autor oder ISBN';

  @override
  String get libraryAll => 'Alle';

  @override
  String libraryAvailable(int count) {
    return '$count im Regal';
  }

  @override
  String get libraryAllOut => 'Alle Exemplare sind verliehen';

  @override
  String get libraryEbook => 'E-Book';

  @override
  String get libraryNoBooks => 'Keine Bücher gefunden';

  @override
  String get libraryNoBooksMessage =>
      'Versuchen Sie einen anderen Titel, Autor oder eine andere Kategorie.';

  @override
  String get libraryBorrowed => 'Ausgeliehene Bücher';

  @override
  String libraryShelf(String shelf) {
    return 'Regal $shelf';
  }

  @override
  String libraryCopies(int available, int copies) {
    return '$available von $copies im Regal';
  }

  @override
  String get libraryRead => 'E-Book lesen';

  @override
  String get libraryReserve => 'Reservieren';

  @override
  String get libraryReserveFor => 'Reservieren für';

  @override
  String libraryReservedReady(String date) {
    return 'In der Bibliothek bis $date für Sie zurückgelegt.';
  }

  @override
  String get libraryReservedWaiting =>
      'Reserviert. Sie erfahren, wenn ein Exemplar für Sie bereitliegt.';

  @override
  String libraryHoldReady(String name, String date) {
    return 'Für $name bis $date zurückgelegt';
  }

  @override
  String libraryHoldWaiting(String name) {
    return '$name wartet auf ein Exemplar';
  }

  @override
  String get libraryCancelHold => 'Reservierung stornieren';

  @override
  String get libraryOutNow => 'Ausgeliehen';

  @override
  String libraryDue(String date) {
    return 'Rückgabe $date';
  }

  @override
  String libraryOverdue(String date) {
    return 'Überfällig seit $date';
  }

  @override
  String get libraryReservedSection => 'Reserviert';

  @override
  String get libraryReturned => 'Früher zurückgegeben';

  @override
  String libraryReturnedOn(String date) {
    return 'Zurückgegeben am $date';
  }

  @override
  String get libraryNoLoans => 'Keine Bücher ausgeliehen';

  @override
  String get libraryNoLoansMessage =>
      'An der Bibliothekstheke ausgeliehene Bücher erscheinen hier mit Rückgabedatum.';

  @override
  String libraryLoanDays(int days) {
    return 'Die Leihfrist beträgt $days Tage.';
  }

  @override
  String get libraryAbout => 'Über das Buch';

  @override
  String get schoolMessages => 'Nachrichten';

  @override
  String get schoolMessagesWithTeachers => 'Mit Ihren Lehrkräften';

  @override
  String get schoolMessagesWithFamilies => 'Mit den Familien Ihrer Klassen';

  @override
  String get schoolMessagesOff =>
      'Ihre Schule hat Nachrichten zwischen Lehrkräften und Familien nicht aktiviert.';

  @override
  String get schoolMessagesOffice => 'Die Schulverwaltung';

  @override
  String get schoolMessagesOfficeHint => 'Schreiben Sie der Schule jederzeit.';

  @override
  String get schoolMessagesTeachers => 'Lehrkräfte';

  @override
  String get schoolMessagesFamilies => 'Eltern und Schüler';

  @override
  String schoolMessagesParentOf(String names) {
    return 'Elternteil von $names';
  }

  @override
  String get schoolMessagesClassTeacher => 'Klassenlehrkraft';

  @override
  String get schoolMessagesTeacherFirst =>
      'Die Lehrkraft schreibt zuerst; dann können Sie antworten.';

  @override
  String schoolMessagesHours(String days, String from, String to) {
    return 'Nachrichten können $days von $from bis $to gesendet werden.';
  }

  @override
  String schoolMessagesOpensAt(String when) {
    return 'Sie können wieder $when schreiben.';
  }

  @override
  String get schoolMessagesClosed =>
      'Die Schule hat diese Unterhaltung geschlossen.';

  @override
  String get schoolMessagesNotAllowed =>
      'Die Schule erlaubt hier derzeit keine Nachrichten.';

  @override
  String get schoolMessagesTextOnly =>
      'Die Schule erlaubt nur Textnachrichten.';

  @override
  String get schoolMessagesAdminReads =>
      'Die Schulverwaltung kann diese Unterhaltung lesen.';

  @override
  String get schoolMessagesPrivate =>
      'Diese Unterhaltung ist privat: Die Schule liest sie nur, wenn eine Nachricht darin gemeldet wird.';

  @override
  String get schoolMessagesNone => 'Noch niemand zum Anschreiben.';

  @override
  String get schoolMessagesWriteClass => 'An eine ganze Klasse schreiben';

  @override
  String classMessageTitle(String name) {
    return 'An $name schreiben';
  }

  @override
  String get classMessageTo => 'Senden an';

  @override
  String get classMessageParents => 'Eltern';

  @override
  String get classMessageStudents => 'Schüler';

  @override
  String get classMessageFamilies => 'Eltern und Schüler';

  @override
  String get classMessageHint =>
      'Alle erhalten sie einzeln, und die Antworten kommen nur bei Ihnen an.';

  @override
  String classMessageSent(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'An $count Personen gesendet.',
      one: 'An $count Person gesendet.',
    );
    return '$_temp0';
  }

  @override
  String classMessageNotInApp(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count Personen haben sich noch nicht in der App angemeldet.',
      one: '$count Person hat sich noch nicht in der App angemeldet.',
    );
    return '$_temp0';
  }

  @override
  String get classMessageMissing => 'Schreiben Sie zuerst die Nachricht.';

  @override
  String get checkinTitle => 'Ein- und auschecken';

  @override
  String get checkinButton => 'Einchecken';

  @override
  String get checkoutButton => 'Auschecken';

  @override
  String get checkinCardTitle => 'Heute in der Schule';

  @override
  String get checkinStateNotYet => 'Noch nicht eingecheckt';

  @override
  String get checkinStateIn => 'Eingecheckt';

  @override
  String get checkinStateLeft => 'Ausgecheckt';

  @override
  String get checkinStateAbsent => 'Abwesend';

  @override
  String get checkinStateExcused => 'Entschuldigt';

  @override
  String get checkinStateLeave => 'Im Urlaub';

  @override
  String get checkinStateOff => 'Kein Schultag';

  @override
  String checkinInAt(String time) {
    return 'Gekommen um $time';
  }

  @override
  String checkinOutAt(String time) {
    return 'Gegangen um $time';
  }

  @override
  String get checkinLate => 'Verspätet';

  @override
  String get checkinLeftEarly => 'Früher gegangen';

  @override
  String checkinTimes(String starts, String ends, String late) {
    return '$starts–$ends · verspätet ab $late';
  }

  @override
  String get checkinCodeLabel => 'Code am Tor';

  @override
  String get checkinCodeHint =>
      'Die sechs Ziffern auf dem Schulbildschirm am Tor';

  @override
  String get checkinWithLocation => 'Meinen Standort verwenden';

  @override
  String get checkinBothNote =>
      'Ihre Schule verlangt den Code am Tor und Ihren Standort.';

  @override
  String get checkinLocating => 'Ihr Standort wird ermittelt …';

  @override
  String get checkinLocationOff =>
      'Aktivieren Sie den Standort Ihres Telefons zum Einchecken.';

  @override
  String get checkinLocationDenied =>
      'Erlauben Sie der App, Ihren Standort zum Einchecken zu nutzen.';

  @override
  String get checkinLocationFailed =>
      'Ihr Standort wurde nicht gefunden. Versuchen Sie es erneut.';

  @override
  String checkinDoneOnTime(String time) {
    return 'Um $time eingecheckt, pünktlich.';
  }

  @override
  String checkinDoneLate(String time) {
    return 'Um $time eingecheckt: verspätet.';
  }

  @override
  String checkinDoneOut(String time) {
    return 'Um $time ausgecheckt.';
  }

  @override
  String checkinDoneEarly(String time) {
    return 'Um $time ausgecheckt, vor Schulschluss.';
  }

  @override
  String get checkinMonth => 'Diesen Monat';

  @override
  String get checkinCountPresent => 'Anwesend';

  @override
  String get checkinCountAbsent => 'Abwesend';

  @override
  String get checkinNoDays => 'Diesen Monat noch keine Schultage.';

  @override
  String checkinCorrected(String reason) {
    return 'Von der Schule korrigiert: $reason';
  }

  @override
  String get checkinOff => 'Ihre Schule nutzt kein Einchecken in der App.';

  @override
  String get checkinNotSchoolDay => 'Heute ist keiner Ihrer Schultage.';

  @override
  String get checkinAtGate => 'Am Tor';

  @override
  String get tabStaff => 'Personal';

  @override
  String get staffNotStaff => 'Für das Schulpersonal';

  @override
  String get staffNotStaffMessage =>
      'Die Schule trägt die Nummern ihres Personals ein; damit melden sie sich an und sehen hier ihre Arbeit.';

  @override
  String get staffWork => 'Ihre Arbeit';

  @override
  String staffDays(String days) {
    return 'Tage: $days';
  }

  @override
  String staffHours(String starts, String ends) {
    return 'Arbeitszeit: $starts–$ends';
  }

  @override
  String get staffDuties => 'Dienste';

  @override
  String get staffLeave => 'Urlaubsanträge';

  @override
  String get staffNews => 'Neues für das Team';

  @override
  String get staffNoNews => 'Noch keine Neuigkeiten.';

  @override
  String get leaveAsk => 'Urlaub beantragen';

  @override
  String get leaveKind => 'Art des Urlaubs';

  @override
  String get leaveSick => 'Krank';

  @override
  String get leaveAnnual => 'Jahresurlaub';

  @override
  String get leaveOther => 'Sonstiges';

  @override
  String get leaveFirstDay => 'Erster Tag';

  @override
  String get leaveLastDay => 'Letzter Tag';

  @override
  String get leaveNote => 'Notiz (optional)';

  @override
  String get leaveAddPhoto => 'Foto eines Dokuments';

  @override
  String get leaveAddFile => 'PDF';

  @override
  String get leaveSend => 'Antrag senden';

  @override
  String get leaveSent => 'Gesendet. Die Schule antwortet in der App.';

  @override
  String get leaveNone => 'Noch keine Urlaubsanträge.';

  @override
  String leaveDays(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count Tage',
      one: '$count Tag',
    );
    return '$_temp0';
  }

  @override
  String get leavePending => 'Wartend';

  @override
  String get leaveApproved => 'Genehmigt';

  @override
  String get leaveRefused => 'Nicht genehmigt';

  @override
  String get leaveCancelled => 'Zurückgezogen';

  @override
  String get leaveWithdraw => 'Zurückziehen';

  @override
  String leaveSchoolNote(String note) {
    return 'Die Schule: $note';
  }

  @override
  String leaveDates(String from, String to) {
    return '$from – $to';
  }

  @override
  String get leaveDatesOrder => 'Der letzte Tag liegt am oder nach dem ersten.';

  @override
  String get classroomSyllabus => 'Lehrplan';

  @override
  String get syllabusNone => 'Noch kein Lehrplan für diese Klasse';

  @override
  String get syllabusNoneMessage =>
      'Die Schule schreibt den Lehrplan jedes Fachs. Dann erscheint er hier.';

  @override
  String syllabusCovered(int covered, int total, int percent) {
    return '$covered von $total behandelt ($percent %)';
  }

  @override
  String syllabusPlanned(int percent) {
    return 'Plan: $percent % bis heute';
  }

  @override
  String syllabusBehind(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count Stunden hinter dem Plan',
      one: '$count Stunde hinter dem Plan',
    );
    return '$_temp0';
  }

  @override
  String get syllabusOnPlan => 'Im Plan';

  @override
  String get syllabusAhead => 'Dem Plan voraus';

  @override
  String syllabusPlanNow(String topic) {
    return 'Laut Plan jetzt: $topic';
  }

  @override
  String syllabusDays(String from, String to) {
    return '$from – $to';
  }

  @override
  String syllabusCoveredOn(String date) {
    return 'Behandelt am $date';
  }

  @override
  String get syllabusNotCovered => 'Noch nicht behandelt';

  @override
  String get syllabusMarkCovered => 'Als behandelt markieren';

  @override
  String get syllabusUnmark => 'Nicht behandelt';

  @override
  String get syllabusCoveredDay => 'Behandelt am';

  @override
  String get syllabusNote => 'Notiz (optional)';

  @override
  String get classroomReports => 'Berichte an die Schule';

  @override
  String get classroomReportsHint =>
      'Über Ihre Schüler und Klassen: Entwürfe, gesendet, zurückgeschickt und genehmigt';

  @override
  String get reportsDrafts => 'Entwürfe';

  @override
  String get reportsSent => 'Gesendet';

  @override
  String get reportsReturned => 'Zurückgeschickt';

  @override
  String get reportsApproved => 'Genehmigt';

  @override
  String get reportsNone => 'Keine Berichte';

  @override
  String get reportsWrite => 'Bericht schreiben';

  @override
  String get reportsTemplate => 'Vorlage';

  @override
  String get reportsNoTemplates =>
      'Die Schule hat noch keine Berichtsvorlagen erstellt.';

  @override
  String get reportsClass => 'Klasse';

  @override
  String get reportsStudent => 'Schüler';

  @override
  String get reportsSubject => 'Fach (optional)';

  @override
  String get reportsNoSubject => 'Kein Fach';

  @override
  String get reportsStart => 'Bericht beginnen';

  @override
  String get reportsChooseMissing =>
      'Wählen Sie Vorlage, Klasse und bei Schülerberichten den Schüler.';

  @override
  String get reportsSaveDraft => 'Entwurf speichern';

  @override
  String get reportsSend => 'An die Schule senden';

  @override
  String get reportsNoteForSchool => 'Notiz an die Schule (optional)';

  @override
  String get reportsDraftSaved => 'Entwurf gespeichert.';

  @override
  String get reportsSentDone => 'An die Schule gesendet.';

  @override
  String get reportsDelete => 'Entwurf löschen';

  @override
  String get reportsDeleteConfirm => 'Diesen Entwurf löschen?';

  @override
  String get reportsDeleted => 'Entwurf gelöscht.';

  @override
  String get reportsRead => 'Von der Schule gelesen';

  @override
  String get reportsNotRead => 'Noch nicht gelesen';

  @override
  String get reportsShared => 'Mit den Eltern geteilt';

  @override
  String get reportsFromSchool => 'Die Schule';

  @override
  String get reportsFromYou => 'Sie';

  @override
  String get reportsComments => 'Kommentare';

  @override
  String get reportsLocked =>
      'Dieser Bericht liegt bei der Schule. Sie können ihn ändern, wenn er zurückkommt.';

  @override
  String get reportsReturnedBanner =>
      'Die Schule hat ihn zur Änderung zurückgeschickt: Lesen Sie den Kommentar, ändern Sie den Bericht und senden Sie ihn erneut.';

  @override
  String reportsRatingOf(int value) {
    return '$value von 5';
  }

  @override
  String reportsPeriod(String from, String to) {
    return '$from – $to';
  }

  @override
  String reportsRequiredMissing(String label) {
    return 'Füllen Sie vor dem Senden „$label“ aus.';
  }

  @override
  String get schoolReports => 'Berichte der Lehrkräfte';

  @override
  String get schoolReportsNone => 'Noch keine geteilten Berichte';

  @override
  String get schoolReportsNoneMessage =>
      'Teilt die Schule einen Bericht zu Ihrem Kind, erscheint er hier.';

  @override
  String schoolReportsBy(String name) {
    return 'Von $name';
  }

  @override
  String get schoolReportsParentsOnly =>
      'Die Schule teilt diese mit den Eltern des Schülers.';

  @override
  String get syllabusSaved => 'Gespeichert.';

  @override
  String get bundles => 'Kurspakete';

  @override
  String bundleCourseCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count Kurse',
      one: '$count Kurs',
    );
    return '$_temp0';
  }

  @override
  String bundleInsteadOf(String price) {
    return 'Statt $price';
  }

  @override
  String get bundlePrice => 'Paketpreis';

  @override
  String get bundleBuy => 'Paket kaufen';

  @override
  String get bundleCoursesIn => 'Kurse in diesem Paket';

  @override
  String bundleOwnedSome(int count) {
    return '$count dieser Kurse haben Sie bereits: Sie behalten sie, das Paket ergänzt die übrigen.';
  }

  @override
  String get bundleOwned => 'Alle Kurse in diesem Paket gehören Ihnen.';

  @override
  String get bundleEnrolled =>
      'Sie sind in allen Kursen des Pakets. Viel Spaß beim Lernen!';

  @override
  String get bundleMyCourses => 'Zu Meine Kurse';

  @override
  String get bundleAlsoIn => 'Auch in einem Paket';

  @override
  String get bundleNotSold =>
      'Dieses Paket kann nicht in der App gekauft werden.';

  @override
  String get loadingBundle => 'Paket wird geladen …';

  @override
  String get couponFree => 'Mit dem Gutschein kostenlos: Sie zahlen nichts.';

  @override
  String get couponEnrollFree => 'Kostenlos einschreiben';

  @override
  String get attemptAwaitingResults => 'Ergebnisse nach Ende der Prüfung';

  @override
  String get learningPaths => 'Lernpfade';

  @override
  String get noLearningPaths => 'Noch keine Lernpfade';

  @override
  String pathProgress(int done, int total) {
    return '$done von $total Kursen abgeschlossen';
  }

  @override
  String get pathInOrder => 'Absolvieren Sie die Kurse in dieser Reihenfolge';

  @override
  String get pathLocked => 'Öffnet nach dem vorherigen Kurs';

  @override
  String get courseDoneLabel => 'Abgeschlossen';

  @override
  String get prerequisitesTitle => 'Schließen Sie zuerst diese Kurse ab';

  @override
  String get prerequisitesHint => 'Danach können Sie sich einschreiben.';

  @override
  String finalScore(int score) {
    return 'Endergebnis: $score %';
  }

  @override
  String finalScoreNeeded(int score, int min) {
    return 'Endergebnis: $score % · $min % zum Abschluss nötig';
  }

  @override
  String get achievementsTitle => 'Punkte und Abzeichen';

  @override
  String pointsCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count Punkte',
      one: '$count Punkt',
    );
    return '$_temp0';
  }

  @override
  String streakDays(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count Tage in Folge',
      one: '$count Tag in Folge',
    );
    return '$_temp0';
  }

  @override
  String bestStreak(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Beste Serie: $count Tage',
      one: 'Beste Serie: $count Tag',
    );
    return '$_temp0';
  }

  @override
  String get badgesTitle => 'Abzeichen';

  @override
  String get badgeNotYet => 'Noch nicht';

  @override
  String get badgeFirstLesson => 'Erste Lektion';

  @override
  String get badgeFirstQuiz => 'Erstes Quiz bestanden';

  @override
  String get badgePerfectQuiz => 'Perfektes Quiz';

  @override
  String get badgeFirstAssignment => 'Erste Aufgabe';

  @override
  String get badgeStreak7 => '7 Tage in Folge';

  @override
  String get badgeCourseCompleted => 'Kurs abgeschlossen';

  @override
  String get badgePathCompleted => 'Lernpfad abgeschlossen';

  @override
  String get badgePoints500 => '500 Punkte';

  @override
  String get leaderboardTitle => 'Bestenliste';

  @override
  String get leaderboardCourse => 'Kurs';

  @override
  String get leaderboardCohort => 'Meine Kohorte';

  @override
  String leaderboardRank(int rank, int total) {
    return 'Sie sind #$rank von $total';
  }

  @override
  String get leaderboardEmpty => 'Noch niemand auf der Bestenliste';

  @override
  String get leaderboardPrivacy => 'Angezeigt werden nur Vorname und Initiale.';

  @override
  String get leaderboardYou => 'Sie';

  @override
  String get myNotes => 'Meine Notizen';

  @override
  String get notesTitle => 'Notizen';

  @override
  String get notesPrivate => 'Nur Sie sehen Ihre Notizen.';

  @override
  String get noNotes => 'Noch keine Notizen';

  @override
  String get noteHint => 'Notiz für sich selbst schreiben';

  @override
  String get addNote => 'Notiz hinzufügen';

  @override
  String noteAt(String time) {
    return 'Bei $time';
  }

  @override
  String get editNote => 'Notiz bearbeiten';

  @override
  String get deleteNote => 'Notiz löschen';

  @override
  String get bookmarkLesson => 'Lesezeichen';

  @override
  String get removeBookmark => 'Lesezeichen entfernen';

  @override
  String get bookmarksTitle => 'Lesezeichen';

  @override
  String get lessonDiscussion => 'Diskussion';

  @override
  String discussionCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count Fragen',
      one: '$count Frage',
      zero: 'Noch keine Fragen',
    );
    return '$_temp0';
  }

  @override
  String get askAboutLesson => 'Frage zu dieser Lektion stellen';

  @override
  String get pinnedLabel => 'Angepinnt';

  @override
  String get pinQuestion => 'Anpinnen';

  @override
  String get unpinQuestion => 'Lösen';

  @override
  String get deleteQuestion => 'Frage löschen';

  @override
  String get deleteAnswer => 'Antwort löschen';

  @override
  String get deleteConfirm =>
      'Löschen? Das kann nicht rückgängig gemacht werden.';

  @override
  String get examLabel => 'Prüfung';

  @override
  String examOpensAt(String time) {
    return 'Öffnet $time';
  }

  @override
  String examClosesAt(String time) {
    return 'Endet $time';
  }

  @override
  String get examNotOpen => 'Diese Prüfung ist noch nicht offen';

  @override
  String get examClosed => 'Diese Prüfung ist beendet';

  @override
  String get examResume => 'Zurück zur Prüfung';

  @override
  String examResultsAt(String time) {
    return 'Ihre Ergebnisse erscheinen am $time';
  }

  @override
  String get examTimeUp => 'Die Zeit war um: Ihre Antworten kamen zu spät.';

  @override
  String get examTimedHint =>
      'Die Zeit läuft weiter, wenn Sie die App verlassen.';

  @override
  String get rubricTitle => 'Bewertungsraster';

  @override
  String rubricPoints(int points, int max) {
    return '$points von $max';
  }

  @override
  String rubricLevelPoints(String level, int points) {
    return '$level · $points';
  }

  @override
  String get rubricChooseAll => 'Wählen Sie je Kriterium eine Stufe';

  @override
  String rubricTotal(int score, int max) {
    return 'Punkte: $score von $max';
  }

  @override
  String tryOf(int attempt, int total) {
    return 'Versuch $attempt von $total';
  }

  @override
  String triesLeft(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Sie können noch $count-mal erneut abgeben.',
      one: 'Sie können noch $count-mal erneut abgeben.',
    );
    return '$_temp0';
  }

  @override
  String get handInAgain => 'Erneut abgeben';

  @override
  String get tabParent => 'Elternteil';

  @override
  String get parentNotParentTitle => 'Für die Eltern der Schule';

  @override
  String get parentNotParentMessage =>
      'Die Schule hat diese Nummer nicht als Elternnummer hinterlegt. Bitten Sie die Schule, sie mit Ihren Kindern zu verknüpfen.';

  @override
  String get parentChildrenTitle => 'Ihre Kinder finden Sie im Tab „Eltern“';

  @override
  String get parentChildrenMessage =>
      'Der Tag jedes Kindes, Zettel zum Unterschreiben, Entschuldigungen und wer es abholt.';

  @override
  String get parentOpen => 'Tab „Eltern“ öffnen';

  @override
  String parentDayOff(String title) {
    return 'Heute schulfrei: $title';
  }

  @override
  String parentPicksUpToday(String name) {
    return 'Holt heute ab: $name';
  }

  @override
  String get parentAtTheGate => 'Am Tor';

  @override
  String parentHomeworkDue(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count Hausaufgaben fällig',
      one: '$count Hausaufgabe fällig',
      zero: 'Keine Hausaufgaben fällig',
    );
    return '$_temp0';
  }

  @override
  String get parentLatestGrades => 'Neueste Noten';

  @override
  String parentBehaviourPoints(int points) {
    return '$points Punkte';
  }

  @override
  String get parentLibraryBooks => 'Bibliotheksbücher';

  @override
  String parentBookDue(String date) {
    return 'Rückgabe bis $date';
  }

  @override
  String parentBookOverdue(String date) {
    return 'Überfällig seit $date';
  }

  @override
  String get parentBusOnTheWay => 'Der Bus ist unterwegs';

  @override
  String get parentComing => 'Demnächst';

  @override
  String parentEverything(String name) {
    return 'Alles zu $name';
  }

  @override
  String get parentSlips => 'Einverständniserklärungen';

  @override
  String parentSlipsWaiting(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count zu unterschreiben',
      one: '$count zu unterschreiben',
      zero: 'Nichts zu unterschreiben',
    );
    return '$_temp0';
  }

  @override
  String get parentExcuses => 'Entschuldigungen';

  @override
  String get parentExcusesSubtitle => 'Ein Tag oder mehrere, mit Grund';

  @override
  String get parentPickup => 'Wer abholt';

  @override
  String parentPickupPeople(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count Personen',
      one: '$count Person',
      zero: 'Noch niemand eingetragen',
    );
    return '$_temp0';
  }

  @override
  String parentReportsCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count geteilt',
      one: '$count geteilt',
      zero: 'Noch keine geteilt',
    );
    return '$_temp0';
  }

  @override
  String slipDue(String date) {
    return 'Antwort bis $date';
  }

  @override
  String get slipClosed => 'Geschlossen';

  @override
  String slipFee(String note) {
    return 'Gebühr: $note';
  }

  @override
  String get slipYes => 'Ja, ich bin einverstanden';

  @override
  String get slipNo => 'Nein';

  @override
  String slipSignedYes(String name) {
    return 'Zugestimmt von $name';
  }

  @override
  String slipSignedNo(String name) {
    return 'Abgelehnt von $name';
  }

  @override
  String get slipNotAnswered => 'Nicht beantwortet';

  @override
  String slipAgree(String child, String title) {
    return '$child darf teilnehmen: $title.';
  }

  @override
  String slipDecline(String child, String title) {
    return '$child nimmt nicht teil: $title.';
  }

  @override
  String get slipYourName => 'Ihr Name';

  @override
  String get slipSign => 'Unterschreiben';

  @override
  String get slipSigned => 'Unterschrieben. Die Schule sieht Ihre Antwort.';

  @override
  String get slipsNone => 'Keine Einverständniserklärungen.';

  @override
  String get slipNameNeeded => 'Unterschreiben Sie mit Ihrem Namen.';

  @override
  String get excuseNew => 'Fehlen entschuldigen';

  @override
  String get excuseFirstDay => 'Erster Tag';

  @override
  String get excuseLastDay => 'Letzter Tag';

  @override
  String get excuseReason => 'Grund';

  @override
  String get excuseAddPhoto => 'Foto einer Bescheinigung';

  @override
  String get excuseAddFile => 'PDF';

  @override
  String get excuseSend => 'An die Schule senden';

  @override
  String get excuseSent => 'Gesendet. Die Schule antwortet in der App.';

  @override
  String get excuseReasonNeeded => 'Geben Sie den Grund an.';

  @override
  String get excusePending => 'Wartend';

  @override
  String get excuseAccepted => 'Entschuldigt';

  @override
  String get excuseDeclined => 'Nicht angenommen';

  @override
  String get excuseWithdrawn => 'Zurückgezogen';

  @override
  String get excuseWithdraw => 'Zurückziehen';

  @override
  String get excusesNone => 'Noch keine Entschuldigungen gesendet.';

  @override
  String excuseSchoolNote(String note) {
    return 'Die Schule: $note';
  }

  @override
  String pickupIntro(String name) {
    return 'Wer $name von der Schule abholen darf. Die Schule sieht diese Liste am Tor.';
  }

  @override
  String get pickupNone => 'Noch niemand auf der Liste.';

  @override
  String get pickupAdd => 'Person hinzufügen';

  @override
  String get pickupName => 'Name';

  @override
  String get pickupRelation => 'Beziehung';

  @override
  String get pickupPhone => 'Telefon';

  @override
  String get pickupPhoto => 'Foto hinzufügen';

  @override
  String get pickupRemove => 'Entfernen';

  @override
  String get pickupSaved => 'Gespeichert. Die Schule sieht die Liste.';

  @override
  String get pickupNameNeeded => 'Geben Sie den Namen ein.';

  @override
  String get pickupOneDay => 'Nur für einen Tag';

  @override
  String get pickupOneDayIntro =>
      'Holt an einem Tag jemand anderes ab? Sagen Sie es der Schule: Sie sieht es an diesem Tag.';

  @override
  String get pickupDay => 'Tag';

  @override
  String get pickupNote => 'Notiz an die Schule';

  @override
  String get pickupTell => 'Schule informieren';

  @override
  String get pickupTold => 'Die Schule sieht es an diesem Tag.';

  @override
  String pickupNoteLine(String date, String name) {
    return '$date: $name';
  }

  @override
  String get pickupTakeBack => 'Zurücknehmen';

  @override
  String get staffPayslips => 'Meine Gehaltsabrechnungen';

  @override
  String get payslipsNone =>
      'Noch keine Abrechnungen. Sie erscheinen, sobald die Schule sie abschließt.';

  @override
  String get payslipsByHand =>
      'Die Schule erfasst Gehälter von Hand: Sie zahlt bar oder per Überweisung und trägt es hier ein.';

  @override
  String get payslipUnpaid => 'Noch nicht bezahlt';

  @override
  String get payslipPartPaid => 'Teilweise bezahlt';

  @override
  String get payslipPaid => 'Bezahlt';

  @override
  String payslipNetLine(String amount) {
    return 'Netto $amount';
  }

  @override
  String get payslipBase => 'Grundgehalt';

  @override
  String get payslipBonus => 'Bonus';

  @override
  String get payslipDeduction => 'Abzug';

  @override
  String payslipAbsences(int count) {
    return 'Fehltage ($count)';
  }

  @override
  String payslipLateness(int count) {
    return 'Verspätungen ($count)';
  }

  @override
  String get payslipAdvance => 'Vorschuss verrechnet';

  @override
  String get payslipGross => 'Brutto';

  @override
  String get payslipDeductions => 'Abzüge';

  @override
  String get payslipNet => 'Nettogehalt';

  @override
  String get payslipPaidSoFar => 'Kostenpflichtig';

  @override
  String get payslipLeft => 'Noch offen';

  @override
  String get payslipPayments => 'Zahlungen';

  @override
  String payslipCash(String date) {
    return 'Bar, $date';
  }

  @override
  String payslipBank(String date) {
    return 'Überweisung, $date';
  }

  @override
  String payslipDays(
    int working,
    int present,
    int absent,
    int late,
    int leave,
  ) {
    return '$working Arbeitstage · $present anwesend · $absent abwesend · $late verspätet · $leave im Urlaub';
  }

  @override
  String get payslipViewPdf => 'PDF ansehen';

  @override
  String get payslipDownloadPdf => 'PDF herunterladen';

  @override
  String get payslipAdvances => 'Vorschüsse';

  @override
  String payslipAdvanceLine(
    String amount,
    String date,
    String instalment,
    String left,
  ) {
    return '$amount am $date erhalten · $instalment pro Monat · $left offen';
  }

  @override
  String get uniRegister => 'Für das Semester anmelden';

  @override
  String get uniTimetable => 'Mein Stundenplan';

  @override
  String get uniResults => 'Ergebnisse';

  @override
  String get uniTranscript => 'Leistungsnachweis';

  @override
  String get uniStudyPlan => 'Studienplan';

  @override
  String get uniGpa => 'Notendurchschnitt';

  @override
  String uniCreditsOf(String earned, String required) {
    return '$earned von $required Credits';
  }

  @override
  String uniCredits(String credits) {
    return '$credits Credits';
  }

  @override
  String uniAdvisor(String name) {
    return 'Studienberatung: $name';
  }

  @override
  String get uniNoProgram =>
      'Noch kein Studiengang: Die Universität trägt ihn ein.';

  @override
  String get uniStatusDraft => 'Nicht gesendet';

  @override
  String get uniStatusSubmitted => 'Bei der Studienberatung';

  @override
  String get uniStatusApproved => 'Genehmigt';

  @override
  String get uniStatusReturned => 'Zurückgeschickt';

  @override
  String uniPhaseBefore(String date) {
    return 'Anmeldung ab $date';
  }

  @override
  String uniPhaseOpen(String date) {
    return 'Anmeldung offen bis $date';
  }

  @override
  String uniPhaseDrop(String date) {
    return 'Sie können einen Kurs bis $date abwählen';
  }

  @override
  String get uniPhaseClosed =>
      'Die Anmeldung für dieses Semester ist geschlossen';

  @override
  String uniCreditsRange(String taken, String min, String max) {
    return '$taken Credits · $min bis $max pro Semester';
  }

  @override
  String get uniMySections => 'Meine Kurse';

  @override
  String get uniOffered => 'Angebotene Kurse';

  @override
  String get uniAdd => 'Hinzufügen';

  @override
  String get uniJoinWaitlist => 'Auf die Warteliste';

  @override
  String get uniDrop => 'Abwählen';

  @override
  String uniDropConfirm(String course) {
    return '$course abwählen?';
  }

  @override
  String uniSeatsLeft(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Noch $count Plätze',
      one: 'Noch $count Platz',
      zero: 'Voll',
    );
    return '$_temp0';
  }

  @override
  String get uniEnrolPending => 'Wartet auf Genehmigung';

  @override
  String get uniEnrolEnrolled => 'Eingeschrieben';

  @override
  String get uniEnrolWaitlisted => 'Warteliste';

  @override
  String get uniSubmit => 'An die Studienberatung senden';

  @override
  String get uniSubmitted => 'An die Studienberatung gesendet.';

  @override
  String uniAdvisorNote(String note) {
    return 'Studienberatung: $note';
  }

  @override
  String get uniReadOnly => 'Nur der Studierende ändert die Anmeldung.';

  @override
  String get uniNoSections => 'Noch keine Kurse in diesem Semester.';

  @override
  String get uniNoLectures => 'Keine Vorlesungen in diesem Semester.';

  @override
  String get uniNoLecturesToday => 'Heute keine Vorlesungen.';

  @override
  String uniTermGpa(String gpa) {
    return 'Semesterschnitt $gpa';
  }

  @override
  String get uniCumulative => 'Gesamtschnitt';

  @override
  String get uniNoResults => 'Noch keine Ergebnisse.';

  @override
  String get uniOpenPdf => 'PDF öffnen';

  @override
  String get uniPlanDone => 'Erledigt';

  @override
  String get uniPlanInProgress => 'Läuft';

  @override
  String get uniPlanLeft => 'Offen';

  @override
  String uniPlanCredits(
    String done,
    String inProgress,
    String left,
    String required,
  ) {
    return '$done erledigt · $inProgress laufend · $left offen von $required Credits';
  }

  @override
  String uniYear(int year) {
    return 'Jahr $year';
  }

  @override
  String get uniElective => 'Wahlfach';

  @override
  String uniStudents(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count Teilnehmer',
      one: '$count Teilnehmer',
    );
    return '$_temp0';
  }

  @override
  String get uniAdvisees => 'Meine Beratungsstudierenden';

  @override
  String uniAdviseesWaiting(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count Anmeldungen warten auf Sie',
      one: '$count Anmeldung wartet auf Sie',
      zero: 'Nichts wartet auf Sie',
    );
    return '$_temp0';
  }

  @override
  String get uniNoTeaching =>
      'Keine Kurse in diesem Semester: Die Universität trägt Sie als Dozent ein.';

  @override
  String get uniPublished => 'Ergebnisse veröffentlicht';

  @override
  String get uniPublish => 'Ergebnisse veröffentlichen';

  @override
  String get uniPublishConfirm =>
      'Studierende und ihre Eltern sehen die Noten und werden informiert.';

  @override
  String get uniSaveGrades => 'Noten speichern';

  @override
  String get uniGradesSaved => 'Noten gespeichert.';

  @override
  String get uniResultsPublished =>
      'Veröffentlicht. Die Studierenden wurden informiert.';

  @override
  String get uniMark => 'Punkte (%)';

  @override
  String get uniGrade => 'Note';

  @override
  String get uniNoGrade => 'Keine Note';

  @override
  String get uniApprove => 'Genehmigen';

  @override
  String get uniSendBack => 'Zurückschicken';

  @override
  String get uniNoteHint => 'Notiz an den Studierenden (optional)';

  @override
  String get uniApproved => 'Genehmigt. Der Studierende wurde informiert.';

  @override
  String get uniSentBack =>
      'Zurückgeschickt. Der Studierende wurde informiert.';

  @override
  String get uniNoAdvisees =>
      'In diesem Semester keine Studierenden zu beraten.';

  @override
  String get uniAttendanceSaved => 'Anwesenheit gespeichert.';

  @override
  String get hubSignInIntro =>
      'Melden Sie sich mit der Handynummer oder E-Mail-Adresse an, die Ihr Lieferunternehmen hinterlegt hat.';

  @override
  String get hubCompaniesTitle => 'Ihre Unternehmen';

  @override
  String get hubCompaniesIntro =>
      'Wählen Sie das Unternehmen, für das Sie jetzt liefern.';

  @override
  String get hubNoCompaniesTitle => 'Noch keine Unternehmen';

  @override
  String get hubNoCompaniesMessage =>
      'Noch kein Unternehmen hat Ihre Nummer oder E-Mail als Kurier bei Yallapp Courier hinzugefügt. Bitten Sie Ihr Lieferunternehmen darum und prüfen Sie dann erneut.';

  @override
  String get hubCheckAgain => 'Erneut prüfen';

  @override
  String hubJobsWaiting(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count Aufträge warten',
      one: '$count Auftrag wartet',
      zero: 'Keine wartenden Aufträge',
    );
    return '$_temp0';
  }

  @override
  String get hubOffDuty => 'Außer Dienst';

  @override
  String get hubPaused => 'Vom Unternehmen pausiert';

  @override
  String hubPausedMessage(String company) {
    return '$company hat Sie als Kurier pausiert. Bitten Sie um Reaktivierung.';
  }

  @override
  String hubCompanyGone(String company) {
    return '$company gehört nicht mehr zu Ihren Unternehmen.';
  }

  @override
  String hubSessionEnded(String company) {
    return 'Ihre Sitzung bei $company ist abgelaufen. Öffnen Sie sie erneut in der Liste.';
  }

  @override
  String get hubCompanyGroup => 'Unternehmen';

  @override
  String get hubSwitchCompany => 'Unternehmen wechseln';

  @override
  String get hubSignOutMessage =>
      'Sie werden von Yallapp Courier und allen Unternehmen auf diesem Telefon abgemeldet.';

  @override
  String hubOpening(String company) {
    return '$company wird geöffnet …';
  }

  @override
  String get hubDeleteAccount => 'Mein Yallapp-Courier-Konto löschen';

  @override
  String get hubDeleteAccountTitle => 'Yallapp-Courier-Konto löschen?';

  @override
  String get hubDeleteAccountMessage =>
      'Sie werden auf allen Telefonen abgemeldet und alle Sitzungen bei Unternehmen enden. Jedes Unternehmen behält eigene Aufzeichnungen Ihrer Lieferungen: Bitten Sie es, Sie dort zu entfernen.';

  @override
  String get marketDeliverTo => 'Liefern an';

  @override
  String get marketSearchHint => 'Restaurants, Gerichte oder Lebensmittel';

  @override
  String marketEta(int min, int max) {
    return '$min–$max Min.';
  }

  @override
  String get marketFreeDelivery => 'Gratis-Lieferung';

  @override
  String marketDeliveryFee(String fee) {
    return '$fee Lieferung';
  }

  @override
  String get marketOutsideArea => 'Außerhalb des Liefergebiets';

  @override
  String get marketOutsideAreaBanner =>
      'Dieser Anbieter liefert nicht an Ihre Adresse.';

  @override
  String get marketOutsideAreaMessage =>
      'Dieser Anbieter liefert nicht an Ihre Adresse. Wählen Sie eine andere oder holen Sie ab, falls angeboten.';

  @override
  String marketMinOrder(String amount) {
    return 'Mind. $amount';
  }

  @override
  String get marketClub => 'Club';

  @override
  String get marketClubFree => 'Gratis mit Club';

  @override
  String get marketJoinClub => 'Beitreten';

  @override
  String get marketClubMember => 'Sie sind Mitglied';

  @override
  String get marketBusy => 'Ausgelastet';

  @override
  String marketClosedOpens(String time) {
    return 'Geschlossen · öffnet $time';
  }

  @override
  String get marketClosed => 'Geschlossen';

  @override
  String get marketOwnDelivery => 'Eigene Lieferung';

  @override
  String get marketLiveTracking => 'Live-Verfolgung';

  @override
  String get marketSeeAll => 'Alle ansehen';

  @override
  String get marketOrderAgain => 'Erneut bestellen';

  @override
  String marketCode(String code) {
    return 'Code $code';
  }

  @override
  String get marketAdd => 'Hinzufügen';

  @override
  String get marketPerKg => '/ kg';

  @override
  String get marketSoldOut => 'Ausverkauft';

  @override
  String marketKm(String km) {
    return '$km km';
  }

  @override
  String marketSearchVendor(String name) {
    return '$name durchsuchen';
  }

  @override
  String get marketViewBasket => 'Korb ansehen';

  @override
  String marketBasketItems(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count Artikel',
      one: '$count Artikel',
    );
    return '$_temp0';
  }

  @override
  String get marketSupportNote =>
      'Fragen zu einer Bestellung? Unser Support antwortet jederzeit in der App.';

  @override
  String get marketChoices => 'Auswahl';

  @override
  String marketRatingsCount(String count) {
    return '($count)';
  }

  @override
  String get marketAisles => 'Abteilungen';

  @override
  String get marketMenu => 'Speisekarte';

  @override
  String get marketReviews => 'Rezensionen';

  @override
  String get marketInfo => 'Infos';

  @override
  String marketHours(String hours) {
    String _temp0 = intl.Intl.selectLogic(hours, {
      'allDay': '24 Stunden geöffnet',
      'other': 'Geöffnet $hours',
    });
    return '$_temp0';
  }

  @override
  String get marketNew => 'Neu';

  @override
  String get marketChooseAddress => 'Adresse wählen';

  @override
  String get marketPerGram => '/ g';

  @override
  String get marketPerLitre => '/ L';

  @override
  String get marketKindRestaurant => 'Essen';

  @override
  String get marketKindGrocery => 'Markt';

  @override
  String get marketKindShop => 'Shops';

  @override
  String marketPlaces(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count Anbieter',
      one: '$count Anbieter',
    );
    return '$_temp0';
  }

  @override
  String get marketNewBasketTitle => 'Neuen Korb beginnen?';

  @override
  String marketNewBasketMessage(String vendor) {
    return 'Ihr Korb enthält Artikel von $vendor. Eine Bestellung geht an einen Anbieter, daher werden sie entfernt.';
  }

  @override
  String get marketNewBasketConfirm => 'Neuer Korb';

  @override
  String get marketCheckoutTitle => 'Ihr Korb';

  @override
  String get marketEmptyBasketTitle => 'Ihr Korb ist leer';

  @override
  String get marketEmptyBasketMessage =>
      'Fügen Sie Gerichte oder Produkte eines Restaurants oder Shops hinzu.';

  @override
  String get marketBrowse => 'Stöbern';

  @override
  String get marketDelivery => 'Lieferung';

  @override
  String get marketPickup => 'Abholen';

  @override
  String get marketDeliverHere => 'Liefern an';

  @override
  String get marketUseMyLocation => 'Meinen Standort verwenden';

  @override
  String get marketAddressDetails =>
      'Gebäude, Etage, Wohnung, Orientierungspunkt';

  @override
  String get marketNeedAddress => 'Wählen Sie zuerst die Lieferadresse.';

  @override
  String get marketWhen => 'Wann';

  @override
  String get marketNow => 'So bald wie möglich';

  @override
  String get marketLater => 'Planen';

  @override
  String marketScheduledFor(String time) {
    return 'Für $time';
  }

  @override
  String get marketCoupon => 'Gutscheincode';

  @override
  String get marketApply => 'Einlösen';

  @override
  String get marketUseWallet => 'Guthaben verwenden';

  @override
  String get marketPayWith => 'Bezahlen mit';

  @override
  String get marketPayCash => 'Barzahlung bei Lieferung';

  @override
  String get marketPayCashPickup => 'Bar bei Abholung';

  @override
  String get marketPayCard => 'Karte';

  @override
  String get marketPayApplePay => 'Apple Pay';

  @override
  String get marketPayGooglePay => 'Google Pay';

  @override
  String get marketPayWallet => 'Guthaben';

  @override
  String get marketNotes => 'Hinweis für das Restaurant oder den Shop';

  @override
  String get marketIfMissing => 'Falls ausverkauft';

  @override
  String get marketIfMissingSimilar => 'Durch Ähnliches ersetzen';

  @override
  String get marketIfMissingRemove => 'Entfernen';

  @override
  String marketPlaceOrder(String total) {
    return 'Bestellen · $total';
  }

  @override
  String get marketPricing => 'Summe wird berechnet …';

  @override
  String get marketOrderSent => 'Ihre Bestellung ist gesendet.';

  @override
  String get marketOrderPaid =>
      'Bezahlt. Ihre Bestellung ist unterwegs an das Restaurant oder den Shop.';

  @override
  String marketOrderTitle(String reference) {
    return 'Bestellung $reference';
  }

  @override
  String get marketStatusAwaitingPayment => 'Wartet auf Zahlung';

  @override
  String get marketStatusScheduled => 'Geplant';

  @override
  String get marketStatusPlaced => 'An Restaurant oder Shop gesendet';

  @override
  String get marketStatusAccepted => 'Wird zubereitet';

  @override
  String get marketStatusPicking => 'Wird zusammengestellt';

  @override
  String get marketStatusReady => 'Fertig';

  @override
  String get marketStatusOnTheWay => 'Unterwegs';

  @override
  String get marketStatusDelivered => 'Geliefert';

  @override
  String get marketStatusPickedUp => 'Abgeholt';

  @override
  String get marketStatusRejected => 'Abgelehnt';

  @override
  String get marketStatusCancelled => 'Storniert';

  @override
  String marketPickupCode(String code) {
    return 'Abholcode: $code';
  }

  @override
  String get marketCancelOrder => 'Bestellung stornieren';

  @override
  String get marketPayAgain => 'Jetzt bezahlen';

  @override
  String get marketMyOrders => 'Meine Bestellungen';

  @override
  String get marketNoOrders => 'Noch keine Bestellungen';

  @override
  String marketTrackingCourier(String name) {
    return '$name bringt Ihre Bestellung';
  }

  @override
  String marketTrackingUpdated(String time) {
    return 'Aktualisiert $time';
  }

  @override
  String get marketVendorDelivers =>
      'Restaurant oder Shop liefert selbst. Sie sehen hier jeden Schritt.';

  @override
  String marketArrivesAt(String time) {
    return 'Ankunft gegen $time';
  }

  @override
  String marketReadyAt(String time) {
    return 'Fertig gegen $time';
  }

  @override
  String get marketReportProblem => 'Problem melden';

  @override
  String get marketViewComplaint => 'Ihre Reklamation';

  @override
  String get marketComplaintWindow =>
      'Sie können bis 48 Stunden nach Lieferung ein Problem melden. Unser Support antwortet hier in der App.';

  @override
  String marketComplaintTitle(String reference) {
    return 'Reklamation $reference';
  }

  @override
  String get marketWhatHappened => 'Was ist passiert?';

  @override
  String get marketReasonLate => 'Kam zu spät';

  @override
  String get marketReasonMissingItems => 'Artikel fehlten';

  @override
  String get marketReasonWrongItems => 'Falsche Artikel';

  @override
  String get marketReasonQuality => 'Qualität nicht in Ordnung';

  @override
  String get marketReasonDamaged => 'Beschädigt angekommen';

  @override
  String get marketReasonNotDelivered => 'Nie angekommen';

  @override
  String get marketReasonChargedWrong => 'Falsch abgerechnet';

  @override
  String get marketReasonCourier => 'Zum Kurier';

  @override
  String get marketReasonOther => 'Etwas anderes';

  @override
  String get marketWhichItems => 'Welche Artikel?';

  @override
  String get marketTellUs => 'Erzählen Sie uns, was passiert ist';

  @override
  String get marketTellUsMore => 'Schreiben Sie mindestens ein paar Worte.';

  @override
  String marketComplaintPhotos(int count) {
    return 'Fotos ($count von 5)';
  }

  @override
  String get marketAddPhoto => 'Foto hinzufügen';

  @override
  String get marketPhotoType =>
      'Wählen Sie ein JPEG-, PNG- oder WebP-Foto bis 8 MB.';

  @override
  String get marketSendComplaint => 'An den Support senden';

  @override
  String get marketComplaintSent => 'Gesendet. Unser Support antwortet hier.';

  @override
  String get marketComplaintOpen => 'Gesendet';

  @override
  String get marketComplaintInReview => 'Wird geprüft';

  @override
  String get marketComplaintWaiting => 'Wartet auf Ihre Antwort';

  @override
  String get marketComplaintResolved => 'Gelöst';

  @override
  String get marketComplaintRejected => 'Ohne Erstattung geschlossen';

  @override
  String marketDecisionRefund(String amount) {
    return '$amount erstattet';
  }

  @override
  String marketDecisionPartial(String amount) {
    return 'Teilweise erstattet: $amount';
  }

  @override
  String marketDecisionCompensation(String amount) {
    return 'Entschädigung: $amount';
  }

  @override
  String get marketDecisionNone => 'Keine Erstattung';

  @override
  String get marketDecisionToPayment => 'Zurück auf Ihre Zahlungsart';

  @override
  String get marketDecisionToWallet => 'Ihrem Guthaben gutgeschrieben';

  @override
  String marketDecisionToCoupon(String code) {
    return 'Als Gutschein: $code';
  }

  @override
  String get marketWriteToSupport => 'An den Support schreiben';

  @override
  String get marketSupport => 'Support';

  @override
  String get marketYou => 'Sie';

  @override
  String get marketComplaintClosed => 'Diese Reklamation ist abgeschlossen.';

  @override
  String get marketWallet => 'Guthaben';

  @override
  String get marketWalletBalance => 'Ihr Guthaben';

  @override
  String get marketWalletNote =>
      'Für Ihre nächsten Bestellungen. Keine Barauszahlung möglich.';

  @override
  String get marketWalletEmpty =>
      'Erstattungen und Gutschriften des Supports erscheinen hier.';

  @override
  String marketClubJoinWith(String price) {
    return 'Beitreten · $price';
  }

  @override
  String get marketClubPerMonth => 'pro Monat';

  @override
  String get marketClubPerYear => 'pro Jahr';

  @override
  String marketClubActiveUntil(String date) {
    return 'Mitglied bis $date';
  }

  @override
  String marketClubSaved(String amount) {
    return 'Bisher gespart: $amount';
  }

  @override
  String get marketClubWaiting =>
      'Warten auf die Zahlung. Die Mitgliedschaft beginnt nach Bestätigung.';

  @override
  String get marketClubPayAgain =>
      'Die Zahlung ist fehlgeschlagen. Versuchen Sie es erneut.';

  @override
  String get marketClubNoRenew =>
      'Jeder Zeitraum wird einzeln bezahlt; nichts verlängert sich automatisch.';

  @override
  String get marketClubJoined => 'Willkommen im Club.';

  @override
  String get marketClubNone => 'In dieser App gibt es noch keinen Club.';

  @override
  String get tabSearch => 'Suchen';

  @override
  String get tabOrders => 'Bestellungen';

  @override
  String get tabClub => 'Club';

  @override
  String get marketSearchStart =>
      'Restaurant, Gericht oder etwas aus den Shops finden.';

  @override
  String get marketSearchTry => 'Beginnen mit';

  @override
  String get marketSearchPlaces => 'Anbieter';

  @override
  String get marketSearchItems => 'Gerichte und Produkte';

  @override
  String marketSearchNone(String query) {
    return 'Nichts zu „$query“ gefunden.';
  }

  @override
  String get marketListEmptyTitle => 'Noch nichts in Ihrer Nähe';

  @override
  String get marketListEmptyMessage =>
      'Versuchen Sie eine andere Adresse oder alles auf der Startseite.';

  @override
  String get tabVendor => 'Mein Geschäft';

  @override
  String get tabVendorStock => 'Bestand';

  @override
  String get notVendorTitle => 'Für das Geschäftspersonal';

  @override
  String get notVendorMessage =>
      'Melden Sie sich mit der Nummer oder E-Mail an, mit der der App-Inhaber Sie hinzugefügt hat.';

  @override
  String get vendorLater => 'Später';

  @override
  String get vendorPaused => 'Pausiert: keine Bestellungen';

  @override
  String get vendorPauseUntilBack => 'Bis ich wieder annehme';

  @override
  String get vendorPauseNote => 'Vorbestellungen kommen weiterhin.';

  @override
  String get vendorNoOrdersMessage =>
      'Neue Bestellungen erscheinen hier mit Ton.';

  @override
  String vendorItems(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count Artikel',
      one: '$count Artikel',
    );
    return '$_temp0';
  }

  @override
  String get vendorItemsTitle => 'Artikel';

  @override
  String vendorFor(String time) {
    return 'Für $time';
  }

  @override
  String vendorCollect(String amount) {
    return '$amount bar kassieren';
  }

  @override
  String get vendorCustomerNotes => 'Notizen des Kunden';

  @override
  String get vendorDeliverTo => 'Liefern an';

  @override
  String get vendorNoContact =>
      'Bei Fragen zum Kunden schreiben Sie dem Support der App.';

  @override
  String get vendorRejectOutsideArea => 'Außerhalb unseres Liefergebiets';

  @override
  String get vendorHandToDriver => 'An unseren Fahrer übergeben';

  @override
  String get vendorMarkDelivered => 'Geliefert';

  @override
  String get vendorHandToCustomer => 'Vom Kunden abgeholt';

  @override
  String get vendorHandedOver => 'Bestellung aktualisiert';

  @override
  String get vendorPickupCodeTitle => 'Code des Kunden';

  @override
  String get vendorPickupCode => '4-stelliger Code';

  @override
  String get vendorStockSearch => 'Artikel suchen';

  @override
  String get vendorOutOfStockOnly => 'Nur ausverkaufte';

  @override
  String get vendorOutOfStock => 'Nicht vorrätig';

  @override
  String get vendorStockEmpty => 'Keine Artikel gefunden';

  @override
  String get vendorPickItems => 'Artikel zusammenstellen';

  @override
  String get vendorPickAgain => 'Zusammenstellung ändern';

  @override
  String get vendorPicked => 'Genommen';

  @override
  String get vendorSubstituted => 'Ersetzt';

  @override
  String get vendorMissing => 'Fehlt';

  @override
  String get vendorPickedCount => 'Wie viele';

  @override
  String vendorPickedWeight(String unit) {
    return 'Gewicht in $unit';
  }

  @override
  String vendorWeightTolerance(int percent) {
    return 'Bis zu $percent % mehr als bestellt';
  }

  @override
  String get vendorIfMissingSimilar => 'Falls ausverkauft: ähnlicher Artikel';

  @override
  String get vendorIfMissingChosen =>
      'Falls ausverkauft: vom Kunden gewählter Artikel';

  @override
  String get vendorIfMissingRemove => 'Falls ausverkauft: weglassen';

  @override
  String get vendorBringChosen =>
      'Bringen Sie den vom Kunden gewählten Artikel.';

  @override
  String get vendorChooseSubstitute => 'Artikel wählen';

  @override
  String get vendorChangeSubstitute => 'Ändern';

  @override
  String get vendorPickSave => 'Zusammenstellung speichern';

  @override
  String get vendorPickSaved => 'Zusammenstellung gespeichert';

  @override
  String vendorPickNeedsAmount(String item) {
    return 'Geben Sie ein, wie viel Sie von $item genommen haben.';
  }

  @override
  String vendorPickNeedsSubstitute(String item) {
    return 'Wählen Sie, was Sie statt $item bringen.';
  }

  @override
  String vendorLinePicked(String amount) {
    return 'Genommen: $amount';
  }

  @override
  String vendorLineSubstituted(String item) {
    return 'Stattdessen: $item';
  }

  @override
  String get vendorStatementsTitle => 'Abrechnungen';

  @override
  String get vendorPreviousMonth => 'Vorheriger Monat';

  @override
  String get vendorNextMonth => 'Nächster Monat';

  @override
  String vendorStatementOrders(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count Bestellungen',
      one: '$count Bestellung',
    );
    return '$_temp0';
  }

  @override
  String get vendorStatementEarns => 'Ihr Verdienst';

  @override
  String get vendorStatementCommission => 'Provision der App';

  @override
  String get vendorStatementDue => 'Ihnen zustehend';

  @override
  String get vendorStatementYouOwe => 'Sie schulden der App';

  @override
  String get vendorStatementEmpty =>
      'Diesen Monat keine gelieferten Bestellungen';

  @override
  String get vendorStatementOrdersTitle => 'Bestellungen';

  @override
  String vendorStatementDueEach(String amount) {
    return '$amount an Sie';
  }

  @override
  String get vendorStatementAdjustments => 'Erstattungen und Entschädigungen';

  @override
  String vendorAdjustmentRefund(String reference) {
    return 'Erstattung zu $reference';
  }

  @override
  String vendorAdjustmentCompensation(String reference) {
    return 'Entschädigung zu $reference';
  }

  @override
  String get vendorPaidByYou => 'Von Ihnen bezahlt';

  @override
  String get vendorPaidByApp => 'Von der App bezahlt';

  @override
  String get vendorComplaintsTitle => 'Reklamationen';

  @override
  String get vendorComplaintsEmptyTitle => 'Keine Reklamationen';

  @override
  String get vendorComplaintsEmptyMessage =>
      'Reklamationen, die der Support der App mit Ihnen teilt, erscheinen hier.';

  @override
  String vendorComplaintOrder(String reference) {
    return 'Bestellung $reference';
  }

  @override
  String get schoolInStaffAppTitle => 'Ihre Arbeit ist in der Team-App';

  @override
  String get schoolInStaffAppMessage =>
      'Lehrkräfte und Personal der Schule nutzen die Team-App. Melden Sie sich dort mit derselben Nummer an.';

  @override
  String get staffAppOnlyMessage =>
      'Diese App ist für Lehrkräfte und Personal der Schule. Schüler und Eltern nutzen die Haupt-App der Schule.';

  @override
  String get teacherAppOnly => 'Für die Lehrkräfte der Akademie';

  @override
  String get teacherAppOnlyMessage =>
      'Diese App ist für die Lehrkräfte der Akademie. Teilnehmende lernen in der Haupt-App der Akademie.';

  @override
  String marketLateShort(int minutes) {
    return '~$minutes Min. verspätet';
  }

  @override
  String marketLateBanner(int minutes, String reason) {
    return 'Ca. $minutes Min. Verspätung: $reason';
  }

  @override
  String get marketLateIncluded =>
      'Liefer- und Abholzeiten berücksichtigen das.';

  @override
  String get marketLateDemand => 'hohe Nachfrage';

  @override
  String get marketLateCouriers => 'wenige Kuriere';

  @override
  String get marketLateWeather => 'das Wetter';

  @override
  String get vendorLate => 'Verspätung';

  @override
  String get vendorLateTitle => 'Verspätung?';

  @override
  String get vendorLateText =>
      'Nehmen Sie weiter an und informieren Sie Kunden, dass es länger dauert. Ihre Liefer- und Abholzeiten enthalten die Zusatzminuten.';

  @override
  String get vendorLateMinutes => 'Zusätzliche Zeit';

  @override
  String vendorLateExtra(int minutes) {
    return '+$minutes Min.';
  }

  @override
  String get vendorLateReason => 'Grund';

  @override
  String get vendorLateDemand => 'Hohe Nachfrage';

  @override
  String get vendorLateCouriers => 'Wenige Kuriere';

  @override
  String get vendorLateWeather => 'Wetter';

  @override
  String get vendorLateOther => 'Etwas anderes';

  @override
  String get vendorLateNote => 'Eigener Text (Kunden sehen ihn)';

  @override
  String get vendorLateFor => 'Für';

  @override
  String vendorLateForMinutes(int minutes) {
    return '$minutes Min.';
  }

  @override
  String vendorLateForHours(int hours) {
    String _temp0 = intl.Intl.pluralLogic(
      hours,
      locale: localeName,
      other: '$hours Stunden',
      one: '$hours Stunde',
    );
    return '$_temp0';
  }

  @override
  String get vendorLateUntilEnd => 'Bis ich es beende';

  @override
  String get vendorLateSet => 'Kunden informieren';

  @override
  String get vendorLateEnd => 'Verspätung beenden';

  @override
  String vendorLateUntil(String time) {
    return 'Bis $time';
  }

  @override
  String get vendorHoursTitle => 'Öffnungszeiten & freie Tage';

  @override
  String get vendorHoursNote =>
      'Änderungen erscheinen sofort in der App. Das App-Team sieht sie und kann sie zurücksetzen.';

  @override
  String get vendorHoursWeek => 'Jede Woche';

  @override
  String get vendorHoursHint =>
      'Bis zu zwei Zeiten pro Tag. Ein Tag ohne Zeiten ist geschlossen; endet eine Zeit vor Beginn, geht sie über Mitternacht.';

  @override
  String get vendorHoursClosed => 'Geschlossen';

  @override
  String get vendorHoursAdd => 'Zeiten hinzufügen';

  @override
  String get vendorHoursRemove => 'Entfernen';

  @override
  String get vendorPrepTitle => 'Zubereitungszeit';

  @override
  String get vendorPrepHint =>
      'Wie lange eine Bestellung meist dauert. Liefer- und Abholzeiten beginnen damit.';

  @override
  String get vendorDaysOff => 'Freie Tage';

  @override
  String get vendorDaysOffHint =>
      'Feiertage und andere ganztägig geschlossene Tage. Kunden sehen „Geschlossen“ und wann Sie wieder öffnen.';

  @override
  String get vendorDaysOffNone => 'Keine freien Tage geplant.';

  @override
  String get vendorDaysOffAdd => 'Freie Tage hinzufügen';

  @override
  String get vendorHoursSave => 'Speichern';

  @override
  String get vendorHoursSaved => 'Gespeichert. Kunden sehen es jetzt.';

  @override
  String get signInWithUsername => 'Benutzername';

  @override
  String get username => 'Benutzername';

  @override
  String get usernameHint =>
      '3 bis 30 Buchstaben, Ziffern, Punkte oder Unterstriche, beginnend mit einem Buchstaben.';

  @override
  String get enterUsername =>
      'Wählen Sie einen Benutzernamen aus 3 bis 30 Buchstaben, Ziffern, Punkten oder Unterstrichen, beginnend mit einem Buchstaben.';

  @override
  String get signInIntroPasswordStudio =>
      'Melden Sie sich mit Ihrem Passwort an.';

  @override
  String get forgotPasswordTitle => 'Passwort vergessen?';

  @override
  String get forgotPasswordIntro =>
      'Geben Sie E-Mail-Adresse oder Telefonnummer Ihres Kontos ein. Wir senden Ihnen einen Code für ein neues Passwort.';

  @override
  String get newPasswordTitle => 'Neues Passwort wählen';

  @override
  String get newPassword => 'Neues Passwort';

  @override
  String get confirmPassword => 'Passwort wiederholen';

  @override
  String get passwordsDontMatch => 'Die Passwörter stimmen nicht überein.';

  @override
  String get saveAndSignIn => 'Speichern und anmelden';

  @override
  String get signInWithCodeInstead => 'Stattdessen mit Code anmelden';

  @override
  String get signInWithPasswordInstead => 'Mit Passwort anmelden';

  @override
  String get createAnAccount => 'Konto erstellen';

  @override
  String get newHereQuestion => 'Neu hier?';

  @override
  String get createAccountIntroCode =>
      'Wir senden Ihnen einen Code zur Prüfung Ihrer Nummer oder E-Mail-Adresse, dann wählen Sie Ihr Passwort.';

  @override
  String get changePassword => 'Passwort ändern';

  @override
  String get currentPassword => 'Aktuelles Passwort';

  @override
  String get enterCurrentPassword => 'Geben Sie Ihr aktuelles Passwort ein.';

  @override
  String get passwordChanged =>
      'Ihr Passwort wurde geändert. Ihre anderen Telefone wurden abgemeldet.';

  @override
  String get showPassword => 'Passwort anzeigen';

  @override
  String get hidePassword => 'Passwort verbergen';

  @override
  String newPasswordIntro(int min) {
    return 'Verwenden Sie mindestens $min Zeichen. Ihre anderen Telefone werden abgemeldet.';
  }

  @override
  String passwordTooShort(int min) {
    return 'Mindestens $min Zeichen';
  }

  @override
  String get accountMemberCard => 'Mitgliedskarte';

  @override
  String accountPointsWorth(String value) {
    return 'Wert: $value';
  }

  @override
  String accountPointsToUse(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Noch $count Punkte, dann können Sie sie einlösen',
      one: 'Noch $count Punkt, dann können Sie sie einlösen',
    );
    return '$_temp0';
  }

  @override
  String studioGreetingMorning(String name) {
    return 'Guten Morgen, $name';
  }

  @override
  String studioGreetingEvening(String name) {
    return 'Guten Abend, $name';
  }

  @override
  String get studioGreetingMorningAlone => 'Guten Morgen';

  @override
  String get studioGreetingEveningAlone => 'Guten Abend';

  @override
  String learningLessonOf(int current, int total) {
    return 'Läuft · Lektion $current von $total';
  }

  @override
  String learningMinutesLeft(int minutes) {
    return 'Noch $minutes Min.';
  }

  @override
  String get learningStreakTitle => 'Lernserie';

  @override
  String learningStreakDays(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Tage',
      one: 'Tag',
    );
    return '$_temp0';
  }

  @override
  String get learningLiveTitle => 'Live-Unterricht';

  @override
  String learningLiveNow(String time) {
    return 'Jetzt · $time';
  }

  @override
  String learningLiveInMinutes(int minutes, String time) {
    return 'In $minutes Min. · $time';
  }

  @override
  String learningLiveInHours(int hours, String time) {
    return 'In $hours Std. · $time';
  }

  @override
  String learningLiveOn(String day, String time) {
    return '$day · $time';
  }

  @override
  String get learningWeekTitle => 'Diese Woche';

  @override
  String learningWeekUp(int percent) {
    return '+$percent % zur Vorwoche';
  }

  @override
  String learningWeekDown(int percent) {
    return '−$percent % zur Vorwoche';
  }

  @override
  String learningHoursMinutes(int hours, int minutes) {
    return '$hours h $minutes min';
  }

  @override
  String learningMinutesOnly(int minutes) {
    return '$minutes Min.';
  }

  @override
  String learningLessonShort(int current, int total) {
    return 'Lektion $current von $total';
  }

  @override
  String learningLiveAt(String time) {
    return 'LIVE UM $time';
  }

  @override
  String get learningLiveNowShort => 'JETZT LIVE';

  @override
  String get learningStreakShort => 'Serie';

  @override
  String itemRating(String rating) {
    return 'Bewertet mit $rating von 5';
  }

  @override
  String get exploreSearchHint => 'Kurs, Thema oder Lehrkraft';

  @override
  String get freeCourses => 'Kostenlos';

  @override
  String get courseBadgeNew => 'Neu';

  @override
  String get courseBadgeBestseller => 'Bestseller';

  @override
  String get certifiedCertificate => 'Anerkanntes Zertifikat';

  @override
  String get aboutCourse => 'Über den Kurs';

  @override
  String get courseQuestions => 'Fragen';

  @override
  String saveShare(int percent) {
    return '$percent % sparen';
  }

  @override
  String get joinNow => 'Jetzt beitreten';

  @override
  String lessonsDoneOf(int done, int total) {
    return '$done von $total';
  }

  @override
  String certificatesCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count Zertifikate',
      one: '$count Zertifikat',
    );
    return '$_temp0';
  }

  @override
  String get certificatesReady => 'Zum Download bereit';

  @override
  String get myCoursesLearning => 'Lernen';

  @override
  String get myCoursesFinished => 'Abgeschlossen';

  @override
  String get myCoursesSaved => 'Gespeichert';

  @override
  String statCourses(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Kurse',
      one: 'Kurs',
    );
    return '$_temp0';
  }

  @override
  String statCertificates(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Zertifikate',
      one: 'Zertifikat',
    );
    return '$_temp0';
  }

  @override
  String statHours(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Stunden',
      one: 'Stunde',
    );
    return '$_temp0';
  }

  @override
  String get darkModeSwitch => 'Dunkelmodus';

  @override
  String get lessonFiles => 'Dateien';

  @override
  String get lessonOverview => 'Überblick';

  @override
  String get upNext => 'Weiter';

  @override
  String get quizOpensAfter => 'Öffnet nach dieser Lektion';

  @override
  String get signInPhoneTitle => 'Mit Telefon anmelden';

  @override
  String get signInEmailTitle => 'Mit E-Mail anmelden';

  @override
  String get signInCodeNote =>
      'Wir senden Ihnen einen Code zur Anmeldung, ohne Passwort.';

  @override
  String get newAccountShort => 'Neues Konto';

  @override
  String get signInCodeShort => 'Code';

  @override
  String get emailShort => 'E-Mail';

  @override
  String get verificationCodeTitle => 'Bestätigungscode';

  @override
  String codeSentDigits(int count, String number) {
    return 'Wir haben einen $count-stelligen Code an $number gesendet';
  }

  @override
  String get didntGetCode => 'Nicht erhalten?';

  @override
  String get resendCode => 'Erneut senden';

  @override
  String get confirmAndSignIn => 'Bestätigen und anmelden';

  @override
  String get courseCartTitle => 'Warenkorb';

  @override
  String courseCartCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count Kurse',
      one: '$count Kurs',
    );
    return '$_temp0';
  }

  @override
  String get courseCartEmpty => 'Ihre gewählten Kurse erscheinen hier.';

  @override
  String get subtotalShort => 'Zwischensumme';

  @override
  String payAmountSecurely(String amount) {
    return '$amount sicher bezahlen';
  }

  @override
  String get cardAtCheckout => 'Ihre Karte geben Sie an der sicheren Kasse ein';

  @override
  String get chooseCard => 'Karte wählen';

  @override
  String get anotherCard => 'Andere Karte an der Kasse';

  @override
  String get webPageMediaRefused =>
      'Erlauben Sie Kamera und Mikrofon in den Telefoneinstellungen, damit diese Seite sie nutzen kann.';

  @override
  String get launchWelcome => 'Willkommen bei';

  @override
  String liveOrderPlaced(String place) {
    return 'Ihre Bestellung ist bei $place';
  }

  @override
  String liveOrderCooking(String place, String dish) {
    return '$place bereitet Ihr Gericht „$dish“ zu';
  }

  @override
  String liveOrderReady(String dish) {
    return '„$dish“ ist bereit für den Kurier';
  }

  @override
  String liveOrderOnTheWay(String dish) {
    return '„$dish“ ist unterwegs';
  }

  @override
  String liveOrderPicking(String place) {
    return '$place macht Ihre Bestellung fertig';
  }

  @override
  String liveMarketReady(String place) {
    return 'Ihre Bestellung von $place ist fertig';
  }

  @override
  String liveMarketOnTheWay(String place) {
    return 'Ihre Bestellung von $place ist unterwegs';
  }

  @override
  String get liveOrderMin => 'Min.';

  @override
  String marketMinutes(String min) {
    return '$min Min.';
  }

  @override
  String studioTrackWaiting(String reference) {
    return '$reference wartet auf einen Kurier';
  }

  @override
  String studioTrackAssigned(String reference) {
    return '$reference hat einen Kurier';
  }

  @override
  String studioTrackPickedUp(String reference) {
    return '$reference wurde abgeholt';
  }

  @override
  String studioTrackOnTheWay(String reference) {
    return '$reference ist unterwegs';
  }

  @override
  String studioTrackBringing(String courier, String place) {
    return '$courier bringt es nach $place';
  }

  @override
  String studioTrackTo(String place) {
    return 'Nach $place';
  }

  @override
  String get studioTrackButton => 'Verfolgen';

  @override
  String studioRideArriving(int minutes) {
    return 'Ankunft in $minutes Min.';
  }

  @override
  String get studioRideComing => 'Ihr Fahrer kommt';

  @override
  String get studioRideHere => 'Ihr Fahrer ist da';

  @override
  String studioRideOnBoard(String place) {
    return 'Unterwegs nach $place';
  }

  @override
  String get studioRideSearching => 'Fahrer wird gesucht';

  @override
  String studioRideCall(String name) {
    return '$name anrufen';
  }

  @override
  String studioSchoolMorning(String name) {
    return 'Guten Morgen,\nFamilie von $name';
  }

  @override
  String studioSchoolEvening(String name) {
    return 'Guten Abend,\nFamilie von $name';
  }

  @override
  String studioSchoolCheckedIn(String name, String time) {
    return '$name hat um $time eingecheckt';
  }

  @override
  String studioSchoolLeft(String name, String time) {
    return '$name ging um $time';
  }

  @override
  String studioSchoolNotYet(String name) {
    return '$name ist noch nicht in der Schule';
  }

  @override
  String studioSchoolAway(String name) {
    return '$name fehlt heute';
  }

  @override
  String get studioSchoolOnTime => 'Pünktlich · am Tor';

  @override
  String get studioSchoolLate => 'Verspätet · am Tor';

  @override
  String studioSchoolNow(String subject, String teacher) {
    return 'Jetzt · $subject bei $teacher';
  }

  @override
  String studioSchoolNowAlone(String subject) {
    return 'Jetzt · $subject';
  }

  @override
  String studioSchoolNext(String subject, String time) {
    return 'Als Nächstes: $subject um $time';
  }

  @override
  String studioSchoolFirst(String subject, String time) {
    return 'Zuerst · $subject um $time';
  }

  @override
  String get studioSchoolLastLesson => 'Letzte Stunde des Tages';

  @override
  String get studioSchoolLessonsOver => 'Der Unterricht ist für heute vorbei';

  @override
  String studioSchoolLessonsEnded(String time) {
    return 'Die letzte endete um $time';
  }

  @override
  String studioSchoolBusLeaves(String time) {
    return 'Bus heimwärts um $time';
  }

  @override
  String studioSchoolBusComing(String minutes) {
    return 'Bus unterwegs · $minutes Min.';
  }

  @override
  String studioSchoolBusRoute(String route, String stop) {
    return '$route · Haltestelle $stop';
  }

  @override
  String studioSchoolOnBus(String name) {
    return '$name ist im Bus';
  }

  @override
  String get studioSchoolFollowBus => 'Bus verfolgen';

  @override
  String get studioSchoolMinutes => 'Min.';

  @override
  String get studioSchoolDayOff => 'Heute schulfrei';

  @override
  String get travelTabExplore => 'Entdecken';

  @override
  String get travelTabStays => 'Unterkünfte';

  @override
  String get travelTabFlights => 'Flüge';

  @override
  String get travelTabTrips => 'Reisen';

  @override
  String get travelTabSaved => 'Gemerkt';

  @override
  String get travelTabBookings => 'Buchungen';

  @override
  String get travelTabAlerts => 'Alarme';

  @override
  String get travelTabSearch => 'Suchen';

  @override
  String get travelTabHelp => 'Hilfe';

  @override
  String get travelMorning => 'Guten Morgen';

  @override
  String get travelAfternoon => 'Guten Tag';

  @override
  String get travelEvening => 'Guten Abend';

  @override
  String travelGreeting(String part, String name) {
    return '$part, $name';
  }

  @override
  String get travelExploreTitle => 'Wo beginnt die nächste Geschichte?';

  @override
  String get travelHeroPhoto => 'Ein Reiseziel';

  @override
  String get travelStayFlight => 'Hotel + Flug';

  @override
  String get travelFrom => 'Von';

  @override
  String get travelTo => 'Nach';

  @override
  String get travelWhereTo => 'Wohin?';

  @override
  String get travelAnywhere => 'Überallhin';

  @override
  String get travelDates => 'Daten';

  @override
  String travelDatesNights(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Daten · $count Nächte',
      one: 'Daten · $count Nacht',
    );
    return '$_temp0';
  }

  @override
  String get travelTravellers => 'Reisende';

  @override
  String get travelGuestsLabel => 'Gäste';

  @override
  String get travelRoomsLabel => 'Zimmer';

  @override
  String get travelTravellersLabel => 'Reisende';

  @override
  String get travelPeopleLabel => 'Personen';

  @override
  String get travelNightsLabel => 'Nächte';

  @override
  String get travelFindTrip => 'Reise finden';

  @override
  String get travelSearchStays => 'Unterkünfte suchen';

  @override
  String get travelSearchFlights => 'Flüge suchen';

  @override
  String get travelTogether => 'Flug + Hotel zusammen';

  @override
  String get travelOneBooking => 'eine Buchung, ein Preis';

  @override
  String get travelTrending => 'Trends diesen Monat';

  @override
  String get travelSeeAll => 'Alle ansehen';

  @override
  String travelTripFrom(String price) {
    return 'Hotel + Flug ab $price';
  }

  @override
  String travelNightFrom(String price) {
    return 'Unterkünfte ab $price pro Nacht';
  }

  @override
  String travelHotelsCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count Hotels',
      one: '$count Hotel',
    );
    return '$_temp0';
  }

  @override
  String travelAlertDropped(String route, String amount) {
    return '$route um $amount gefallen';
  }

  @override
  String travelAlertNow(String price) {
    return 'Ihr Alarm · jetzt ab $price';
  }

  @override
  String get travelPriceAlerts => 'Preisalarme';

  @override
  String get travelMember => 'Mitglied';

  @override
  String travelMemberPrices(int percent) {
    return 'Mitgliederpreise · −$percent %';
  }

  @override
  String travelMemberOff(int percent) {
    return 'Mitgliederpreis · −$percent %';
  }

  @override
  String get travelMemberPrice => 'Mitgliederpreis';

  @override
  String get travelStaysTitle => 'Übernachten Sie';

  @override
  String get travelStaysTitleEnd => 'unvergesslich.';

  @override
  String get travelFlightsTitle => 'Der ganze Himmel,';

  @override
  String get travelFlightsTitleEnd => 'eine Suche.';

  @override
  String get travelAll => 'Alle';

  @override
  String travelFeaturedIn(String city) {
    return 'Empfohlen · $city';
  }

  @override
  String travelPerNight(String price) {
    return '$price / Nacht';
  }

  @override
  String get travelReturn => 'Hin und zurück';

  @override
  String get travelOneWay => 'Nur Hinflug';

  @override
  String get travelDepart => 'Hinflug';

  @override
  String get travelSwap => 'Tauschen';

  @override
  String get travelDirectOnly => 'Nur direkt';

  @override
  String travelAdults(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count Erwachsene',
      one: '$count Erwachsener',
    );
    return '$_temp0';
  }

  @override
  String travelAdultsEconomy(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count Erwachsene · Economy',
      one: '$count Erwachsener · Economy',
    );
    return '$_temp0';
  }

  @override
  String travelGuests(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count Gäste',
      one: '$count Gast',
    );
    return '$_temp0';
  }

  @override
  String travelRooms(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count Zimmer',
      one: '$count Zimmer',
    );
    return '$_temp0';
  }

  @override
  String travelGuestsRooms(int guests, int rooms) {
    String _temp0 = intl.Intl.pluralLogic(
      rooms,
      locale: localeName,
      other: '$guests · $rooms Zimmer',
      one: '$guests · $rooms Zimmer',
    );
    return '$_temp0';
  }

  @override
  String travelPeople(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count Personen',
      one: '$count Person',
    );
    return '$_temp0';
  }

  @override
  String travelTravellersCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count Reisende',
      one: '$count Reisender',
    );
    return '$_temp0';
  }

  @override
  String travelNights(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count Nächte',
      one: '$count Nacht',
    );
    return '$_temp0';
  }

  @override
  String get travelPickDates => 'Wählen Sie Daten, um Preise zu sehen.';

  @override
  String get travelLess => 'Weniger';

  @override
  String get travelMore => 'Mehr';

  @override
  String get travelDone => 'Fertig';

  @override
  String get travelChoose => 'Wählen';

  @override
  String get travelSearchPlaces => 'Stadt oder Flughafen';

  @override
  String get travelNoPlaces =>
      'Nichts gefunden. Versuchen Sie einen anderen Namen.';

  @override
  String get travelAmenityPool => 'Pool';

  @override
  String get travelAmenitySpa => 'Spa';

  @override
  String get travelAmenityWifi => 'Gratis-WLAN';

  @override
  String get travelAmenityBreakfast => 'Frühstück';

  @override
  String get travelAmenityShuttle => 'Flughafenshuttle';

  @override
  String get travelAmenityGym => 'Fitnessstudio';

  @override
  String get travelAmenityParking => 'Parkplatz';

  @override
  String get travelAmenityBeach => 'Strand';

  @override
  String get travelAmenityRestaurant => 'Restaurant';

  @override
  String get travelAmenityBar => 'Bar';

  @override
  String get travelAmenityAirConditioning => 'Klimaanlage';

  @override
  String get travelAmenityFamily => 'Familienzimmer';

  @override
  String get travelAmenityPets => 'Haustiere erlaubt';

  @override
  String get travelAmenityAccessible => 'Barrierefrei';

  @override
  String get travelAmenityKitchen => 'Küche';

  @override
  String get travelAmenityView => 'Aussicht';

  @override
  String get travelKindResort => 'Resort';

  @override
  String get travelKindBoutique => 'Boutiquehotel';

  @override
  String get travelKindApartments => 'Apartments';

  @override
  String get travelKindVilla => 'Villa';

  @override
  String get travelKindHostel => 'Hostel';

  @override
  String get travelKindGuesthouse => 'Pension';

  @override
  String get travelKindHotel => 'Hotel';

  @override
  String get travelBoardBreakfast => 'Frühstück inklusive';

  @override
  String get travelBoardHalf => 'Halbpension';

  @override
  String get travelBoardFull => 'Vollpension';

  @override
  String get travelBoardAll => 'All-inclusive';

  @override
  String get travelBoardRoomOnly => 'Nur Übernachtung';

  @override
  String get travelStatusOnTime => 'Pünktlich';

  @override
  String get travelStatusDelayed => 'Verspätet';

  @override
  String get travelStatusBoarding => 'Boarding';

  @override
  String get travelStatusDeparted => 'Abgeflogen';

  @override
  String get travelStatusLanded => 'Gelandet';

  @override
  String get travelStatusCancelled => 'Abgesagt';

  @override
  String get travelStatusScheduled => 'Geplant';

  @override
  String get travelRequestLate => 'Späte Ankunft';

  @override
  String get travelRequestEarly => 'Frühe Ankunft';

  @override
  String get travelRequestHighFloor => 'Obere Etage';

  @override
  String get travelRequestQuiet => 'Ruhiges Zimmer';

  @override
  String get travelRequestPickup => 'Abholung am Flughafen';

  @override
  String get travelRequestTwin => 'Zwei Einzelbetten';

  @override
  String get travelRequestAccessible => 'Barrierefreies Zimmer';

  @override
  String travelLineNights(int count, String unit) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count Nächte × $unit',
      one: '$count Nacht × $unit',
    );
    return '$_temp0';
  }

  @override
  String travelLineFare(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Flugpreis · $count Reisende',
      one: 'Flugpreis · $count Reisender',
    );
    return '$_temp0';
  }

  @override
  String get travelLineSeats => 'Sitzplätze';

  @override
  String travelLineBags(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count Zusatzgepäckstücke',
      one: '$count Zusatzgepäckstück',
    );
    return '$_temp0';
  }

  @override
  String travelLineMeals(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count Mahlzeiten',
      one: '$count Mahlzeit',
    );
    return '$_temp0';
  }

  @override
  String get travelLineTransfer => 'Flughafentransfer';

  @override
  String get travelLineTaxes => 'Steuern und Gebühren';

  @override
  String get travelLineMember => 'Mitgliederpreis';

  @override
  String get travelLineBundle => 'Ersparnis Hotel + Flug';

  @override
  String get travelLineChangeFee => 'Umbuchungsgebühr';

  @override
  String get travelSaveHotel => 'Speichern';

  @override
  String get travelUnsave => 'Aus Gemerkten entfernen';

  @override
  String get travelScoreExceptional => 'Außergewöhnlich';

  @override
  String get travelScoreSuperb => 'Hervorragend';

  @override
  String get travelScoreVeryGood => 'Sehr gut';

  @override
  String get travelScoreGood => 'Gut';

  @override
  String get travelScorePleasant => 'Angenehm';

  @override
  String travelReviews(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count Rezensionen',
      one: '$count Rezension',
    );
    return '$_temp0';
  }

  @override
  String travelStars(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count Sterne',
      one: '$count Stern',
    );
    return '$_temp0';
  }

  @override
  String get travelFreeCancellation => 'Kostenlos stornierbar';

  @override
  String travelNightsTaxes(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count Nächte, inkl. Steuern',
      one: '$count Nacht, inkl. Steuern',
    );
    return '$_temp0';
  }

  @override
  String travelNightsAtHotel(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count Nächte · im Hotel zahlen',
      one: '$count Nacht · im Hotel zahlen',
    );
    return '$_temp0';
  }

  @override
  String get travelANight => 'pro Nacht';

  @override
  String travelStaysCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count Unterkünfte',
      one: '$count Unterkunft',
      zero: 'Keine Unterkünfte',
    );
    return '$_temp0';
  }

  @override
  String travelSortedBy(String sort) {
    return 'sortiert nach $sort';
  }

  @override
  String get travelSort => 'Sortieren';

  @override
  String get travelSortRecommended => 'Empfohlen';

  @override
  String get travelSortPrice => 'Niedrigster Preis';

  @override
  String get travelSortScore => 'Gästebewertung';

  @override
  String get travelSortStars => 'Sterne';

  @override
  String get travelSuperbPlus => 'Hervorragend 9+';

  @override
  String get travelShowMap => 'Karte';

  @override
  String get travelBackToList => 'Liste';

  @override
  String travelMapCount(int count, int nights) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count Unterkünfte · Preise für $nights Nächte',
      one: '$count Unterkunft · Preise für $nights Nächte',
      zero: 'Keine Unterkünfte',
    );
    return '$_temp0';
  }

  @override
  String travelPinNights(String price, int nights) {
    String _temp0 = intl.Intl.pluralLogic(
      nights,
      locale: localeName,
      other: '$price · $nights Nächte',
      one: '$price · $nights Nacht',
    );
    return '$_temp0';
  }

  @override
  String get travelView => 'Ansehen';

  @override
  String travelPhotosCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count Fotos',
      one: '$count Foto',
    );
    return '$_temp0';
  }

  @override
  String travelQuoteBy(String name, String stayed) {
    return '$name · Aufenthalt $stayed';
  }

  @override
  String get travelOverall => 'Gesamt';

  @override
  String get travelScoreStaff => 'Personal';

  @override
  String get travelScoreClean => 'Sauberkeit';

  @override
  String get travelScoreLocation => 'Lage';

  @override
  String get travelScoreValue => 'Preis-Leistung';

  @override
  String travelCheckInOut(String checkIn, String checkOut) {
    return 'Check-in ab $checkIn · Check-out bis $checkOut';
  }

  @override
  String get travelChooseRoom => 'Zimmer wählen';

  @override
  String get travelChooseYourRoom => 'Wählen Sie Ihr Zimmer';

  @override
  String get travelFromANight => 'ab, pro Nacht';

  @override
  String travelSleeps(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Für $count Personen',
      one: 'Für $count Person',
    );
    return '$_temp0';
  }

  @override
  String travelLeftAtPrice(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Noch $count zu diesem Preis',
      one: 'Noch $count zu diesem Preis',
    );
    return '$_temp0';
  }

  @override
  String get travelMostChosen => 'Am beliebtesten';

  @override
  String get travelSoldOut => 'Für Ihre Daten ausgebucht';

  @override
  String get travelNoRooms => 'Für diese Daten sind keine Zimmer frei.';

  @override
  String get travelNonRefundable => 'Nicht erstattbar';

  @override
  String travelFreeCancelUntil(String day) {
    return 'Kostenlos stornierbar bis $day';
  }

  @override
  String get travelPayNowOrAtHotel => 'Jetzt oder im Hotel zahlen';

  @override
  String get travelPayAtHotel => 'Im Hotel zahlen';

  @override
  String get travelPayNow => 'Jetzt bezahlen';

  @override
  String get travelReserve => 'Reservieren';

  @override
  String get travelTotalPrice => 'Gesamtpreis';

  @override
  String get travelNoStays => 'Keine Unterkünfte gefunden';

  @override
  String get travelNoStaysText =>
      'Versuchen Sie andere Daten oder weniger Filter.';

  @override
  String get travelNoSaved => 'Noch nichts gemerkt';

  @override
  String get travelNoSavedText =>
      'Tippen Sie bei einer Unterkunft auf das Herz, um sie hier zu behalten.';

  @override
  String get travelSavedSignIn => 'Melden Sie sich an, um Gemerktes zu sehen';

  @override
  String get travelSavedSignInText =>
      'Ihre gemerkten Unterkünfte sind auf jedem Telefon dabei.';

  @override
  String get travelMessageHotel => 'Dem Hotel schreiben';

  @override
  String get travelDirect => 'Direkt';

  @override
  String travelStops(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count Zwischenstopps',
      one: '$count Zwischenstopp',
    );
    return '$_temp0';
  }

  @override
  String travelStopsVia(int count, String via) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count Stopps · $via',
      one: '$count Stopp · $via',
    );
    return '$_temp0';
  }

  @override
  String travelViaTime(String via, String time) {
    return 'über $via · $time';
  }

  @override
  String travelDuration(int hours, String minutes) {
    return '$hours Std. $minutes Min.';
  }

  @override
  String travelBothWays(String stops) {
    return '$stops hin und zurück';
  }

  @override
  String get travelCalendar => 'Kalender';

  @override
  String get travelPriceGraph => 'Preisgrafik';

  @override
  String travelReturnPricesFor(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Hin- und Rückflug für $count · Economy',
      one: 'Hin- und Rückflug für $count · Economy',
    );
    return '$_temp0';
  }

  @override
  String travelOneWayPricesFor(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Hinflugpreise für $count · Economy',
      one: 'Hinflugpreise für $count · Economy',
    );
    return '$_temp0';
  }

  @override
  String get travelPreviousMonth => 'Vorheriger Monat';

  @override
  String get travelNextMonth => 'Nächster Monat';

  @override
  String get travelLowest => 'Niedrigster';

  @override
  String get travelAverage => 'Durchschnitt';

  @override
  String get travelHigher => 'Höher';

  @override
  String travelLeaveInstead(String day, String saving) {
    return 'Fliegen Sie $day und sparen Sie $saving';
  }

  @override
  String travelSameNights(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Dieselben $count Nächte',
      one: 'Dieselbe $count Nacht',
    );
    return '$_temp0';
  }

  @override
  String travelFromPerPerson(String price) {
    return 'ab $price pro Person';
  }

  @override
  String get travelShowFlights => 'Flüge anzeigen';

  @override
  String get travelNoFlightsMonth => 'Diesen Monat keine Flüge';

  @override
  String get travelPricesAre => 'Die Preise sind';

  @override
  String get travelLow => 'niedrig';

  @override
  String get travelHigh => 'hoch';

  @override
  String get travelTypical => 'normal';

  @override
  String get travelForYourDates => 'für Ihre Daten';

  @override
  String travelUsually(String from, String to) {
    return 'Üblich sind $from–$to für diese Daten';
  }

  @override
  String get travelBest => 'Beste';

  @override
  String get travelCheapest => 'Günstigste';

  @override
  String get travelFastest => 'Schnellste';

  @override
  String get travelTrack => 'Verfolgen';

  @override
  String get travelTracking => 'Wir sagen Bescheid, wenn der Preis fällt.';

  @override
  String get travelSignInToWatch => 'Zum Beobachten von Preisen anmelden.';

  @override
  String get travelPerPerson => 'pro Person';

  @override
  String get travelPerPersonReturn => 'pro Person, hin und zurück';

  @override
  String get travelFreeChanges => 'Kostenlos umbuchen';

  @override
  String get travelCabinOnly => 'Nur Handgepäck';

  @override
  String travelCabinBag(int kg) {
    return 'Handgepäck + $kg-kg-Koffer';
  }

  @override
  String get travelNoFlights => 'Keine Flüge gefunden';

  @override
  String get travelNoFlightsText =>
      'Versuchen Sie andere Daten oder einen anderen Flughafen.';

  @override
  String get travelOut => 'Hinflug';

  @override
  String get travelWifi => 'WLAN';

  @override
  String get travelMeal => 'Mahlzeit';

  @override
  String travelTerminal(String terminal) {
    return 'Terminal $terminal';
  }

  @override
  String get travelChooseFare => 'Tarif wählen';

  @override
  String get travelBestValue => 'Bester Wert';

  @override
  String travelSeatsLeft(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Noch $count Sitze',
      one: 'Noch $count Sitz',
    );
    return '$_temp0';
  }

  @override
  String travelCabinKg(int kg) {
    return 'Handgepäck $kg kg';
  }

  @override
  String travelBagsKg(int count, int kg) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count Aufgabegepäckstücke · je $kg kg',
      one: '$count Aufgabegepäck · $kg kg',
    );
    return '$_temp0';
  }

  @override
  String get travelNoCheckedBag => 'Kein Aufgabegepäck';

  @override
  String travelChangeFor(String fee) {
    return 'Umbuchung für $fee';
  }

  @override
  String get travelNoChanges => 'Keine Umbuchung';

  @override
  String get travelFullRefund => 'Volle Erstattung';

  @override
  String get travelRefundAtFee => 'Erstattung gegen Gebühr';

  @override
  String get travelNoRefund => 'Keine Erstattung';

  @override
  String get travelAnySeat => 'Jeder Sitzplatz inklusive';

  @override
  String get travelStandardSeat => 'Standardsitz inklusive';

  @override
  String get travelSeatAtFee => 'Sitzplatz gegen Gebühr';

  @override
  String travelFareTravellers(String fare, int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$fare · $count Reisende',
      one: '$fare · $count Reisender',
    );
    return '$_temp0';
  }

  @override
  String get travelChooseSeats => 'Sitzplätze wählen';

  @override
  String get travelContinue => 'Weiter';

  @override
  String get travelChooseFlightFirst => 'Wählen Sie zuerst einen Flug';

  @override
  String travelSeatsOn(String route) {
    return 'Sitzplätze · $route';
  }

  @override
  String get travelSeatsAtAirport =>
      'Bei diesem Flug werden Plätze am Flughafen vergeben';

  @override
  String get travelFree => 'Frei';

  @override
  String get travelTaken => 'Belegt';

  @override
  String travelExtraLegroom(String price) {
    return 'Mehr Beinfreiheit · $price';
  }

  @override
  String travelSeatTaken(String id) {
    return '$id, belegt';
  }

  @override
  String travelSeatExtra(String id) {
    return '$id, mehr Beinfreiheit';
  }

  @override
  String travelSeatFee(String price) {
    return 'Die Sitzplatzwahl kostet in diesem Tarif $price';
  }

  @override
  String get travelSeatsNext =>
      'Sie können dies überspringen: Plätze gibt es beim Check-in.';

  @override
  String get travelBagsMeals => 'Gepäck und Mahlzeiten';

  @override
  String get travelBagsMealsText => 'Jetzt buchen, günstiger als am Flughafen.';

  @override
  String get travelExtraBags => 'Zusätzliches Aufgabegepäck';

  @override
  String travelExtraBagsText(int legs) {
    String _temp0 = intl.Intl.pluralLogic(
      legs,
      locale: localeName,
      other: 'Je Flug, je Gepäckstück',
      one: 'Für den Flug, je Gepäckstück',
    );
    return '$_temp0';
  }

  @override
  String get travelMeals => 'Mahlzeiten';

  @override
  String travelMealsText(int legs) {
    String _temp0 = intl.Intl.pluralLogic(
      legs,
      locale: localeName,
      other: 'Warme Mahlzeit auf jedem Flug',
      one: 'Warme Mahlzeit auf dem Flug',
    );
    return '$_temp0';
  }

  @override
  String get travelAtAirport => 'Am Flughafen';

  @override
  String get travelNoTripFlight =>
      'An diesen Daten kein Flug. Versuchen Sie andere.';

  @override
  String get travelNoTripStay =>
      'An diesen Daten keine Unterkunft in der Stadt frei.';

  @override
  String get travelWatchTrip => 'Preis dieser Reise beobachten';

  @override
  String get travelOnePrice => 'Ein Preis';

  @override
  String travelOnePriceText(int count, int nights) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count Reisende · Flüge, $nights Nächte und Steuern',
      one: '$count Reisender · Flüge, $nights Nächte und Steuern',
    );
    return '$_temp0';
  }

  @override
  String travelSave(String amount) {
    return '$amount sparen';
  }

  @override
  String get travelChange => 'Ändern';

  @override
  String travelBagIncluded(int kg) {
    return '$kg-kg-Koffer inklusive';
  }

  @override
  String get travelStay => 'Unterkunft';

  @override
  String get travelTransfer => 'Flughafentransfer';

  @override
  String travelTotalFor(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Gesamt für $count Reisende',
      one: 'Gesamt für $count Reisenden',
    );
    return '$_temp0';
  }

  @override
  String get travelReserveTrip => 'Reise reservieren';

  @override
  String get travelConfirmPay => 'Bestätigen und zahlen';

  @override
  String get travelSecureCheckout => 'Sichere Kasse';

  @override
  String get travelGuest => 'Gast';

  @override
  String get travelTravellersAsPassport => 'Reisende, wie im Reisepass';

  @override
  String get travelSavedTraveller => 'Gespeichert';

  @override
  String travelFirstName(int n) {
    return 'Vorname (Reisender $n)';
  }

  @override
  String get travelLastName => 'Nachname';

  @override
  String get travelNamesNeeded => 'Geben Sie die Namen aller Reisenden ein.';

  @override
  String get travelAtHotelText =>
      'Jetzt nichts zu zahlen. Sie zahlen im Hotel.';

  @override
  String get travelPayNowText =>
      'Als Nächstes zahlen Sie auf der sicheren Zahlungsseite.';

  @override
  String get travelConfirmAtHotel => 'Buchung bestätigen';

  @override
  String travelConfirmAndPay(String total) {
    return 'Bestätigen und $total zahlen';
  }

  @override
  String get travelTotal => 'Gesamt';

  @override
  String travelFreeCancelUntilHotel(String day) {
    return 'Kostenlos stornierbar bis $day · volle Erstattung';
  }

  @override
  String get travelBooked => 'Gebucht. Gute Reise!';

  @override
  String get travelTripsSignIn => 'Melden Sie sich an, um Ihre Reisen zu sehen';

  @override
  String get travelBookingsSignIn =>
      'Melden Sie sich an, um Ihre Buchungen zu sehen';

  @override
  String get travelTripsSignInText =>
      'Buchungen, Bordkarten und Änderungen an einem Ort.';

  @override
  String get travelNoTrips => 'Noch keine Reisen';

  @override
  String get travelNoTripsText => 'Nach der Buchung erscheint Ihre Reise hier.';

  @override
  String get travelAwaitingPayment => 'Zahlung ausstehend';

  @override
  String get travelCancelled => 'Storniert';

  @override
  String get travelCompleted => 'Abgeschlossen';

  @override
  String get travelConfirmed => 'Bestätigt';

  @override
  String get travelCheckIn => 'Check-in';

  @override
  String get travelBack => 'Zurück';

  @override
  String travelTripsUpcoming(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Ihre nächste Reise · $count anstehend',
      one: 'Ihre nächste Reise · $count anstehend',
    );
    return '$_temp0';
  }

  @override
  String get travelManage => 'Buchung verwalten';

  @override
  String travelStartsIn(int days, int hours) {
    String _temp0 = intl.Intl.pluralLogic(
      days,
      locale: localeName,
      other: 'Beginnt in $days Tagen, $hours Std.',
      one: 'Beginnt in $days Tag, $hours Std.',
      zero: 'Beginnt in $hours Std.',
    );
    return '$_temp0';
  }

  @override
  String travelPayDue(String amount) {
    return '$amount bezahlen';
  }

  @override
  String get travelReviewStay => 'Aufenthalt bewerten';

  @override
  String get travelTerminalLabel => 'Terminal';

  @override
  String get travelGate => 'Gate';

  @override
  String get travelSeatsLabel => 'Plätze';

  @override
  String get travelBoards => 'Boarding';

  @override
  String get travelBoardingPasses => 'Bordkarten';

  @override
  String get travelPassesLater => 'Sie öffnen 48 Stunden vor dem Flug.';

  @override
  String travelPassOf(int n, int total) {
    return '$n von $total';
  }

  @override
  String travelGateStatus(String gate, String status) {
    return 'Gate $gate · $status';
  }

  @override
  String get travelSeat => 'Sitz';

  @override
  String get travelGroup => 'Gruppe';

  @override
  String get travelPassenger => 'Passagier';

  @override
  String get travelClass => 'Fahrpreis';

  @override
  String get travelPassCode => 'Bordkartencode';

  @override
  String get travelWorksOffline => 'Funktioniert offline';

  @override
  String get travelKeptOffline =>
      'Auf diesem Telefon gespeichert: auch ohne Verbindung sichtbar.';

  @override
  String get travelChangeSeat => 'Sitz ändern';

  @override
  String travelPaid(String amount) {
    return 'Bezahlt: $amount';
  }

  @override
  String travelDue(String amount) {
    return 'Offen: $amount';
  }

  @override
  String travelRefund(String amount) {
    return 'Erstattung: $amount';
  }

  @override
  String get travelChangeDates => 'Daten ändern';

  @override
  String get travelChangeDatesText =>
      'Gleiches Zimmer, falls an den neuen Daten frei.';

  @override
  String get travelChanged => 'Ihre Buchung wurde geändert.';

  @override
  String travelChangeSeatOn(String number) {
    return 'Sitze auf $number ändern';
  }

  @override
  String travelSeatsOf(String seats) {
    return 'Sitzplätze: $seats';
  }

  @override
  String get travelCancelTitle => 'Diese Buchung stornieren?';

  @override
  String get travelCancelNoRefund =>
      'Für diese Buchung gibt es keine Erstattung.';

  @override
  String travelCancelRefund(String amount) {
    return 'Sie erhalten $amount zurück.';
  }

  @override
  String get travelCancelBooking => 'Buchung stornieren';

  @override
  String get travelCancelledDone => 'Ihre Buchung ist storniert.';

  @override
  String travelCancelledRefund(String amount) {
    return 'Storniert · $amount erstattet';
  }

  @override
  String travelTravellerN(int n) {
    return 'Reisender $n';
  }

  @override
  String get travelTripCouple => 'Paar';

  @override
  String get travelTripFamily => 'Familie';

  @override
  String get travelTripFriends => 'Freunde';

  @override
  String get travelTripSolo => 'Allein';

  @override
  String get travelTripBusiness => 'Geschäftlich';

  @override
  String get travelReviewWords => 'Ein paar Worte für andere Gäste';

  @override
  String get travelSendReview => 'Rezension senden';

  @override
  String get travelThanksReview => 'Vielen Dank für Ihre Rezension.';

  @override
  String get travelAlertsSignIn => 'Zum Beobachten von Preisen anmelden';

  @override
  String get travelAlertsSignInText =>
      'Wir beobachten Ihre Strecken und melden, wenn der Preis fällt.';

  @override
  String get travelAlertsEyebrow => 'Wir beobachten, Sie entspannen';

  @override
  String get travelNewAlert => 'Neu';

  @override
  String get travelNoAlerts => 'Noch keine Preisalarme';

  @override
  String get travelNoAlertsText =>
      'Beobachten Sie eine Strecke, wir melden, wenn sie günstiger wird.';

  @override
  String travelAnywhereUnder(String price) {
    return 'Überallhin unter $price';
  }

  @override
  String travelStayAndFlightTo(String city) {
    return '$city · Hotel + Flug';
  }

  @override
  String travelFromCity(String city) {
    return 'Ab $city';
  }

  @override
  String get travelAnyDates => 'beliebige Daten';

  @override
  String travelAnyDatesIn(String month) {
    return 'beliebige Daten im $month';
  }

  @override
  String travelChangeSince(String change) {
    return '$change bisher';
  }

  @override
  String get travelNothingOnSale => 'Gerade nichts im Angebot';

  @override
  String get travelFewSeatsAtPrice => 'Nur noch wenige Plätze zu diesem Preis.';

  @override
  String get travelPriceDropped => 'Der Preis ist gesunken.';

  @override
  String get travelWeWatch =>
      'Wir prüfen den Preis täglich und melden, wenn er fällt.';

  @override
  String get travelGoodTimeToBook => 'Guter Zeitpunkt zum Buchen.';

  @override
  String get travelSeeTrip => 'Reise ansehen';

  @override
  String get travelSeeFlights => 'Flüge ansehen';

  @override
  String travelNewMatches(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count neu',
      one: '$count neu',
      zero: 'Noch keine',
    );
    return '$_temp0';
  }

  @override
  String get travelStopWatching => 'Nicht mehr beobachten';

  @override
  String get travelChooseRoute => 'Wählen Sie die Strecke zum Beobachten.';

  @override
  String get travelChooseMax => 'Geben Sie Ihren Höchstpreis ein.';

  @override
  String get travelAlertRoute => 'Strecke';

  @override
  String get travelAlertTrip => 'Hotel + Flug';

  @override
  String get travelAlertAnywhere => 'Überallhin';

  @override
  String travelMaxPrice(String currency) {
    return 'Höchstpreis ($currency)';
  }

  @override
  String get travelWhen => 'Wann';

  @override
  String get travelWatchPrice => 'Preis beobachten';

  @override
  String get travelTravellersCabin => 'Reisende und Klasse';

  @override
  String studioStoryOf(int index, int total) {
    return 'Story $index von $total';
  }

  @override
  String get studioStoryOpen => 'Öffnen';

  @override
  String get studioTickerPaused => 'Pausiert';

  @override
  String get studioVideoPlay => 'Video abspielen';

  @override
  String get studioVideoPause => 'Video pausieren';

  @override
  String studioCompareLabel(String before, String after) {
    return 'Vorher und nachher: $before und $after';
  }

  @override
  String get studioCompareHandle => 'Zum Vergleichen ziehen';

  @override
  String get studioPremiumMonthly => 'Monatlich';

  @override
  String get studioPremiumYearly => 'Jährlich';

  @override
  String get studioPremiumPerMonth => '/ Monat';

  @override
  String get studioPremiumPerYear => '/ Jahr';

  @override
  String get studioPremiumPopular => 'Am beliebtesten';

  @override
  String studioPremiumStars(int rating) {
    return '$rating von 5 Sternen';
  }

  @override
  String studioPremiumProgress(String label, int value) {
    return '$label: $value Prozent';
  }

  @override
  String studioPremiumStep(int number, int count) {
    return 'Schritt $number von $count';
  }

  @override
  String get studioPremiumCurrentStep => 'Aktueller Schritt';

  @override
  String get studioMapSign => 'TAXI';

  @override
  String studioMapMinutes(int minutes) {
    return '$minutes Min.';
  }

  @override
  String get studioMapPickup => 'Abholung';

  @override
  String studioMapEta(String name, int minutes) {
    return '$name · $minutes Min.';
  }

  @override
  String get studioTripNext => 'Ihre nächste Reise';

  @override
  String studioTripIn(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'In $count Tagen',
      one: 'In $count Tag',
      zero: 'Heute',
    );
    return '$_temp0';
  }

  @override
  String studioTripDaysTo(int count, String city) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Tage bis $city',
      one: 'Tag bis $city',
    );
    return '$_temp0';
  }

  @override
  String studioTripStay(String nights, String hotel) {
    return '$nights im $hotel';
  }

  @override
  String get studioTripTransfer => 'Transfer';

  @override
  String get studioTripPass => 'Bordkarte';

  @override
  String get studioMinutesShort => 'Min.';

  @override
  String get studioTaxiNearestFree => 'Nächstes freies Taxi';

  @override
  String studioTaxisAroundLive(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count Taxis in Ihrer Nähe, live',
      one: '$count Taxi in Ihrer Nähe, live',
    );
    return '$_temp0';
  }

  @override
  String studioTaxisFreeAround(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'freie Taxis in Ihrer Nähe.',
      one: 'freies Taxi in Ihrer Nähe.',
    );
    return '$_temp0';
  }

  @override
  String get studioRideOnTheWayShort => 'Unterwegs';

  @override
  String studioTripVia(String via) {
    return 'über $via';
  }

  @override
  String get learningResumeLesson => 'Lektion fortsetzen';

  @override
  String learningPercentOfCourse(int percent) {
    return '$percent % des Kurses';
  }

  @override
  String get liveLookMinAway => 'Min. entfernt';

  @override
  String get liveLookLive => 'Live';

  @override
  String liveLookStep(int step) {
    return 'Schritt $step von 4';
  }

  @override
  String liveLookOnItsWayFrom(String place) {
    return '$place ist unterwegs';
  }

  @override
  String liveLookItems(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count Artikel',
      one: '$count Artikel',
    );
    return '$_temp0';
  }

  @override
  String liveLookHeading(String name, String place) {
    return '$name ist unterwegs nach $place';
  }

  @override
  String get liveStatePlaced => 'Aufgegeben';

  @override
  String get liveStateCooking => 'Wird zubereitet';

  @override
  String get liveStatePacking => 'Wird gepackt';

  @override
  String get liveStateReady => 'Fertig';

  @override
  String get liveStateOnItsWay => 'Unterwegs';

  @override
  String get liveStatePickedUp => 'Abgeholt';

  @override
  String get liveStateDelivered => 'Geliefert';

  @override
  String get liveStageCooking => 'Wird gekocht';

  @override
  String get liveStagePacking => 'Verpacken';

  @override
  String get liveStageFinding => 'Suche läuft';

  @override
  String get liveStageComing => 'Kommt';

  @override
  String get liveStageHere => 'Da';

  @override
  String get liveStageOnBoard => 'An Bord';

  @override
  String courseLookStars(String rating) {
    return '$rating von 5 Sternen';
  }

  @override
  String get courseLookResources => 'Materialien';

  @override
  String get courseLookUpNext => 'Als Nächstes';

  @override
  String get courseLookYouAreHere => 'Sie sind hier';

  @override
  String get courseLookCompleted => 'Abgeschlossene Kurse';

  @override
  String get courseLookCourseProgress => 'Ihr Fortschritt';

  @override
  String get courseLookAllReviews => 'Alle Rezensionen';

  @override
  String get courseLookQuestions => 'Fragen und Antworten';

  @override
  String saleOff(int percent) {
    return '$percent % Rabatt';
  }

  @override
  String saleEndsIn(String time) {
    return 'Endet in $time';
  }

  @override
  String saleLeft(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Nur noch $count',
      one: 'Nur noch $count',
    );
    return '$_temp0';
  }

  @override
  String get saleSoldOut => 'Ausverkauft';

  @override
  String get flashSaleTitle => 'Blitzangebot';

  @override
  String get flashEndsIn => 'Endet in';

  @override
  String couponOff(String amount) {
    return '$amount Rabatt';
  }

  @override
  String couponMinOrder(String amount) {
    return 'Ab $amount Bestellwert';
  }

  @override
  String get deliveryWhen => 'Wann soll es ankommen?';

  @override
  String get deliveryToday => 'Heute';

  @override
  String get deliveryTomorrow => 'Morgen';

  @override
  String get deliveryPickDate => 'Datum wählen';

  @override
  String deliveryOrderBy(String time) {
    return 'Bestellen Sie bis $time für Lieferung heute';
  }

  @override
  String get deliveryTodayClosed => 'Bestellschluss für heute ist vorbei.';

  @override
  String get deliveryTimeTitle => 'Lieferzeit';

  @override
  String get deliverySlotFull => 'Voll';

  @override
  String get deliveryChooseTime =>
      'Wählen Sie eine Lieferzeit, um fortzufahren.';

  @override
  String get deliveryNoTimes =>
      'An diesem Tag sind keine Lieferzeiten mehr frei. Bitte wählen Sie einen anderen.';

  @override
  String get giftFromTitle => 'Von';

  @override
  String get giftToTitle => 'An';

  @override
  String get giftYourName => 'Ihr Name';

  @override
  String get giftYourPhone => 'Ihr Telefon';

  @override
  String get giftYourEmail => 'Ihre E-Mail';

  @override
  String get giftRecipientName => 'Name des Empfängers';

  @override
  String get giftRecipientPhone => 'Telefon des Empfängers';

  @override
  String get giftAddress => 'Lieferadresse';

  @override
  String get giftCountry => 'Land';

  @override
  String get giftCardTitle => 'Ihre Nachricht';

  @override
  String get giftCardHint =>
      'Schreiben Sie selbst oder tippen Sie auf eine Vorlage.';

  @override
  String get giftOccasion => 'Anlass';

  @override
  String get giftAnonymous => 'Anonym senden';

  @override
  String get giftAnonymousHint => 'Die Karte zeigt Ihren Namen nicht.';

  @override
  String get giftSendToSomeone => 'An jemand anderen senden';

  @override
  String get giftNeedSender =>
      'Geben Sie Name, Telefon und E-Mail ein, um fortzufahren.';

  @override
  String get giftNeedRecipient =>
      'Geben Sie Name, Telefon und Adresse des Empfängers ein, um fortzufahren.';

  @override
  String orderDeliveryOn(String date) {
    return 'Lieferung: $date';
  }

  @override
  String orderRecipient(String name) {
    return 'Für $name';
  }

  @override
  String get giftUseLocation => 'Meinen Standort für die Lieferung nutzen';

  @override
  String get giftLocationFailed =>
      'Ihr Standort wurde nicht gefunden. Bitte versuchen Sie es erneut.';

  @override
  String get addonsTitle => 'Noch etwas dazu';

  @override
  String get addonsHint => 'Passt zu Ihrem Geschenk';

  @override
  String addonWith(String name) {
    return 'Bei $name';
  }

  @override
  String addonAdd(String name) {
    return '$name hinzufügen';
  }

  @override
  String salePercentBadge(int percent) {
    return '−$percent%';
  }

  @override
  String get deliveryPlaceTitle => 'Wohin es geht';

  @override
  String get deliveryPinChoose => 'Lieferort auf der Karte markieren';

  @override
  String get deliveryPinNoMapTitle => 'Dieser Shop hat noch keine Karte';

  @override
  String get deliveryPinNoMapMessage =>
      'Der Lieferort ist dann der aktuelle Standort Ihres Telefons. Nutzen Sie das nur, wenn Sie dort sind, wohin die Bestellung geht, oder bitten Sie den Shop, an Ihre Adresse zu liefern.';

  @override
  String get deliveryPinUseHere => 'Meinen Standort nehmen';

  @override
  String get deliveryPinSet => 'Auf der Karte markiert';

  @override
  String get deliveryPinChange => 'Ändern';

  @override
  String get deliveryNeedPlace => 'Wählen Sie den Lieferort.';

  @override
  String get deliveryNeedPin => 'Markieren Sie den Lieferort auf der Karte.';

  @override
  String get inAppPaidTitle => 'Bestellung aufgegeben';

  @override
  String get inAppPaidBody =>
      'Ihre Zahlung ist eingegangen und Ihre Bestellung beim Shop. Sie finden sie unter Ihren Bestellungen.';

  @override
  String get inAppConfirmingTitle => 'Zahlung eingegangen';

  @override
  String get inAppConfirmingBody =>
      'Wir haben Ihre Zahlung erhalten. Der Shop bestätigt Ihre Bestellung in Kürze.';

  @override
  String get inAppNotPaidTitle => 'Zahlung nicht abgeschlossen';

  @override
  String get inAppNotPaidBody =>
      'Es wurde nichts abgebucht. Ihr Warenkorb bleibt erhalten.';

  @override
  String get inAppViewOrders => 'Meine Bestellungen ansehen';

  @override
  String get inAppBackToCart => 'Zurück zum Warenkorb';

  @override
  String get inAppPayTitle => 'Zahlung';

  @override
  String get orderStagePreparing => 'Ihre Bestellung wird vorbereitet';

  @override
  String get orderStageShipped => 'Unterwegs';

  @override
  String get orderStagePostponed => 'Lieferung verschoben';

  @override
  String get orderStageFailed => 'Zustellung nicht möglich';

  @override
  String get orderStageReturned => 'Zurück im Shop';

  @override
  String get orderStageDelivered => 'Geliefert';

  @override
  String orderStageNewDay(String day) {
    return 'Neuer Liefertag: $day';
  }

  @override
  String orderStageTryAgain(String day) {
    return 'Neuer Versuch am $day';
  }

  @override
  String orderStageCourier(String name) {
    return 'Kurier: $name';
  }

  @override
  String get orderStageCallCourier => 'Kurier anrufen';

  @override
  String get orderStageFollow => 'Lieferung verfolgen';

  @override
  String ratingReplyFrom(String business) {
    return 'Antwort von $business';
  }

  @override
  String get currencyLabel => 'Währung';

  @override
  String currencyFromRegion(String currency) {
    return '$currency · die Ihrer Region';
  }

  @override
  String get currencyPickerHint =>
      'Preise erscheinen auch in dieser Währung, zum Tageskurs. Sie zahlen in der Währung des Shops, sofern die Kasse nichts anderes angibt.';

  @override
  String get currencySearch => 'Währungen suchen';

  @override
  String get currencyShop => 'Währung des Shops';

  @override
  String get currencyYourRegion => 'Ihre Region';

  @override
  String get currencyAll => 'Alle Währungen';

  @override
  String get currencyNoMatch => 'Keine passende Währung.';

  @override
  String get currencyUseRegion => 'Währung meiner Region verwenden';

  @override
  String approxPrice(String amount) {
    return '≈ $amount';
  }

  @override
  String youPayApprox(String converted, String total) {
    return '≈ $converted · Sie zahlen $total';
  }

  @override
  String youPayIn(String total) {
    return 'Sie zahlen $total';
  }

  @override
  String youPayShopCurrency(String total, String currency) {
    return 'Sie zahlen $total: Die Kartenzahlung des Shops nimmt keine $currency.';
  }

  @override
  String orderInYourCurrency(String total) {
    return '≈ $total in Ihrer Währung';
  }

  @override
  String orderPaidIn(String total) {
    return '$total bezahlt';
  }

  @override
  String get orderDeliveryTitle => 'Lieferung';

  @override
  String orderDeliverySlot(String slot) {
    return '$slot, Ortszeit des Shops';
  }

  @override
  String get orderRecipientTitle => 'Empfänger';

  @override
  String get orderAddressTitle => 'Adresse';

  @override
  String get orderGiftTitle => 'Geschenkkarte';

  @override
  String orderGiftFrom(String name) {
    return 'Von $name';
  }

  @override
  String get orderGiftAnonymous => 'Anonym gesendet';

  @override
  String get orderSummaryTitle => 'Zahlungsübersicht';

  @override
  String orderCouponLine(String code) {
    return 'Gutschein $code';
  }

  @override
  String get orderDiscountLine => 'Rabatt';

  @override
  String orderPointsLine(int points) {
    return 'Punkte ($points)';
  }

  @override
  String orderShippingTo(String zone) {
    return 'Lieferung nach $zone';
  }

  @override
  String get orderSlotFee => 'Gebühr für Lieferzeit';

  @override
  String orderTaxIncluded(String tax) {
    return 'Enthält $tax';
  }

  @override
  String get bouquetTitle => 'Strauß zusammenstellen';

  @override
  String get bouquetStepFlowers => 'Blumen';

  @override
  String get bouquetStepWrap => 'Verpackung';

  @override
  String get bouquetStepCard => 'Karte';

  @override
  String get bouquetStepSummary => 'Ihr Strauß';

  @override
  String bouquetStepOf(int step, int count) {
    return 'Schritt $step von $count';
  }

  @override
  String get bouquetFlowersLine => 'Wählen Sie die Blumen stielweise.';

  @override
  String get bouquetWrapLine => 'Wählen Sie die Verpackung.';

  @override
  String get bouquetCardLine =>
      'Wählen Sie die Karte und schreiben Sie Ihre Nachricht.';

  @override
  String get bouquetMessageOnlyLine => 'Schreiben Sie die Worte für die Karte.';

  @override
  String bouquetStems(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count Stiele',
      one: '$count Stiel',
    );
    return '$_temp0';
  }

  @override
  String bouquetStemsRange(int min, int max) {
    return 'Von $min bis $max Stiele';
  }

  @override
  String bouquetNeedStems(int min) {
    return 'Wählen Sie mindestens $min Stiele.';
  }

  @override
  String bouquetMaxStems(int max) {
    return 'Ein Strauß hat höchstens $max Stiele.';
  }

  @override
  String get bouquetNoWrap => 'Ohne Verpackung';

  @override
  String get bouquetNoWrapLine => 'Die Stiele, von Hand gebunden.';

  @override
  String get bouquetChooseWrap =>
      'Wählen Sie eine Verpackung, um fortzufahren.';

  @override
  String get bouquetNoCard => 'Ohne Karte';

  @override
  String get bouquetChooseCard => 'Wählen Sie eine Karte, um fortzufahren.';

  @override
  String get bouquetWriteMessage =>
      'Schreiben Sie Ihre Nachricht, um fortzufahren.';

  @override
  String get bouquetSkipCard => 'Ohne Karte weiter';

  @override
  String get bouquetTotal => 'Summe Strauß';

  @override
  String get bouquetTotalNote => 'Der Shop bestätigt die Summe im Warenkorb.';

  @override
  String get bouquetSendFlowers => 'Blumen senden';

  @override
  String bouquetChange(String part) {
    return '$part ändern';
  }

  @override
  String get bouquetUnavailable =>
      'Der Strauß-Baukasten ist gerade nicht verfügbar.';

  @override
  String get bouquetShopInstead => 'Zum Shop';

  @override
  String get bouquetInCart => 'Ihr Strauß ist im Warenkorb.';

  @override
  String get bouquetHeader => 'Ihr Strauß';

  @override
  String bouquetWrapPart(String name) {
    return 'Verpackung: $name';
  }

  @override
  String bouquetCardPart(String name) {
    return 'Karte: $name';
  }

  @override
  String bouquetMessage(String message) {
    return '“$message”';
  }

  @override
  String get bouquetRemove => 'Strauß entfernen';

  @override
  String get paySheetWaitingTitle =>
      'Zahlung im geöffneten Fenster abschließen';

  @override
  String get paySheetWaitingBody =>
      'Zahlen Sie dort per Karte, Apple Pay oder Google Pay. Danach kommen Sie hierher zurück.';

  @override
  String get paySheetChecking => 'Zahlung wird geprüft …';

  @override
  String get paySheetPendingTitle => 'Ihre Zahlung ist noch nicht bestätigt';

  @override
  String get paySheetPendingBody =>
      'Falls Sie bezahlt haben, wird sie in wenigen Minuten bestätigt und Ihre Bestellung erscheint unter Bestellungen. Prüfen Sie vor erneutem Zahlen.';

  @override
  String get paySheetNotPaidTitle => 'Noch nicht bezahlt';

  @override
  String get paySheetNotPaidBody =>
      'Für diese Bestellung wurde nichts abgebucht. Sie können jetzt zahlen oder später wiederkommen.';

  @override
  String get paySheetFailedBody =>
      'Die Zahlung ist fehlgeschlagen. Sie können es erneut versuchen.';

  @override
  String get paySheetClosedTitle => 'Diese Bestellung ist abgeschlossen';

  @override
  String get paySheetClosedBody =>
      'Hier ist nichts mehr zu zahlen. Bei Bedarf gehen Sie erneut zur Kasse.';

  @override
  String get paySheetCheckFailedTitle => 'Zahlung konnte nicht geprüft werden';

  @override
  String get paySheetCheckFailedBody =>
      'Prüfen Sie Ihre Verbindung. Falls Sie bezahlt haben, ist Ihre Bestellung sicher.';

  @override
  String get paySheetCheckAgain => 'Zahlung prüfen';

  @override
  String get paySheetOpenAgain => 'Zahlungsseite öffnen';

  @override
  String get sizeGuide => 'Größenberater';

  @override
  String sizeChartIn(String unit) {
    return 'Größentabelle ($unit)';
  }

  @override
  String get completeTheLook => 'Look vervollständigen';

  @override
  String exchangeWithin(int days) {
    String _temp0 = intl.Intl.pluralLogic(
      days,
      locale: localeName,
      other: 'Umtausch oder Rückgabe innerhalb von $days Tagen',
      one: 'Umtausch oder Rückgabe innerhalb von $days Tag',
    );
    return '$_temp0';
  }

  @override
  String optionSoldOut(String option) {
    return '$option, nicht vorrätig';
  }

  @override
  String categoryAllOf(String name) {
    return 'Alles von $name';
  }

  @override
  String categoryMenuRow(String name, String count) {
    return '$name, $count';
  }

  @override
  String get specsTitle => 'Technische Daten';

  @override
  String get specsAll => 'Alle Daten';

  @override
  String get specsFewer => 'Weniger Daten';

  @override
  String get compareAdd => 'Vergleichen';

  @override
  String get compareAdded => 'Im Vergleich';

  @override
  String compareOpen(int count) {
    return 'Vergleichen ($count)';
  }

  @override
  String get compareTitle => 'Vergleichen';

  @override
  String get compareFull => 'Sie können bis zu 3 Produkte vergleichen';

  @override
  String get compareRemove => 'Aus Vergleich entfernen';

  @override
  String get compareEmpty =>
      'Fügen Sie zwei oder drei Produkte hinzu, um sie nebeneinander zu vergleichen.';

  @override
  String get compareSpec => 'Merkmal';

  @override
  String get accessoriesTitle => 'Passt dazu';

  @override
  String accessoriesAdd(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count Artikel in den Warenkorb',
      one: '$count Artikel in den Warenkorb',
    );
    return '$_temp0';
  }

  @override
  String get installmentsSoon => 'Ratenzahlung bald verfügbar';

  @override
  String get tradeInTitle => 'Was ist Ihr altes Gerät wert?';

  @override
  String get tradeInLine =>
      'Wählen Sie Gerät und Zustand und sehen Sie den Wert in Sekunden.';

  @override
  String tradeInUpTo(String amount) {
    return 'Bis zu $amount';
  }

  @override
  String get tradeInCheck => 'Wert prüfen';

  @override
  String get tradeInModel => 'Ihr Gerät';

  @override
  String get tradeInStorage => 'Speicher';

  @override
  String get tradeInCondition => 'Zustand';

  @override
  String get tradeInGradeLikeNew => 'Wie neu';

  @override
  String get tradeInGradeGood => 'Gut';

  @override
  String get tradeInGradeFair => 'Akzeptabel';

  @override
  String get tradeInGradeBroken => 'Display defekt';

  @override
  String get tradeInEstimate => 'Geschätzter Wert';

  @override
  String get tradeInStart => 'Inzahlungnahme starten';

  @override
  String get tradeInFinal =>
      'Der Endwert steht fest, sobald der Shop das Gerät geprüft hat.';

  @override
  String get tradeInContact => 'Wie kann der Shop Sie erreichen?';

  @override
  String get tradeInName => 'Ihr Name';

  @override
  String get tradeInPhone => 'Handynummer';

  @override
  String get tradeInNote => 'Noch etwas? (optional)';

  @override
  String get tradeInSend => 'Anfrage senden';

  @override
  String get tradeInSent => 'Wir haben Ihre Anfrage erhalten';

  @override
  String tradeInSentLine(String model, String estimate) {
    return 'Der Shop ruft Sie zu Ihrem $model ($estimate) an.';
  }

  @override
  String get pcBuilderTitle => 'PC zusammenstellen';

  @override
  String get pcBuilderLine =>
      'Wählen Sie jedes Teil; wir prüfen, ob alles passt.';

  @override
  String get pcBuilderStart => 'Los geht’s';

  @override
  String pcBuilderStep(int step, int count) {
    return 'Schritt $step von $count';
  }

  @override
  String get pcBuilderSkip => 'Teil überspringen';

  @override
  String get pcBuilderNext => 'Nächstes Teil';

  @override
  String get pcBuilderReview => 'Konfiguration prüfen';

  @override
  String get pcBuilderTotal => 'Gesamtsumme';

  @override
  String pcBuilderWatts(int watts) {
    return 'Braucht $watts W';
  }

  @override
  String get pcBuilderAddAll => 'Konfiguration in den Warenkorb';

  @override
  String get pcBuilderAdded => 'Die Konfiguration ist im Warenkorb';

  @override
  String get pcBuilderFits => 'Alle Teile passen';

  @override
  String get pcBuilderEmpty => 'Noch keine Teile';

  @override
  String get pcBuilderOptional => 'Optional';

  @override
  String get pcPartCpu => 'Prozessor';

  @override
  String get pcPartBoard => 'Mainboard';

  @override
  String get pcPartRam => 'Arbeitsspeicher';

  @override
  String get pcPartGpu => 'Grafikkarte';

  @override
  String get pcPartStorage => 'Speicher';

  @override
  String get pcPartCooler => 'Kühler';

  @override
  String get pcPartPsu => 'Netzteil';

  @override
  String get pcPartCase => 'Gehäuse';

  @override
  String pcIssueSocket(String part) {
    return 'Passt nicht in den Sockel: $part';
  }

  @override
  String pcIssueMemory(String part) {
    return 'Falscher Speichertyp für: $part';
  }

  @override
  String pcIssuePower(int watts) {
    return 'Zu wenig Leistung für diese Konfiguration ($watts W)';
  }

  @override
  String pcIssueSize(String part) {
    return 'Zu klein für: $part';
  }

  @override
  String get specFilterEmpty => 'Noch nichts Passendes';

  @override
  String get appointmentStatusApproved => 'Genehmigt';

  @override
  String get appointmentStatusPending => 'Ausstehend';

  @override
  String get appointmentStatusCancelled => 'Abgesagt';

  @override
  String get appointmentStatusRejected => 'Abgelehnt';

  @override
  String get appointmentStatusNoShow => 'Nicht erschienen';

  @override
  String get appointmentStatusCompleted => 'Abgeschlossen';

  @override
  String get propertyTypeApartment => 'Wohnung';

  @override
  String get propertyTypeVilla => 'Villa';

  @override
  String get propertyTypeHouse => 'Haus';

  @override
  String get propertyTypeTownhouse => 'Reihenhaus';

  @override
  String get propertyTypeDuplex => 'Maisonette';

  @override
  String get propertyTypePenthouse => 'Penthouse';

  @override
  String get propertyTypeStudio => 'Studio';

  @override
  String get propertyTypeChalet => 'Chalet';

  @override
  String get propertyTypeLand => 'Grundstück';

  @override
  String get propertyTypeOffice => 'Büro';

  @override
  String get propertyTypeShop => 'Ladenlokal';

  @override
  String get propertyTypeWarehouse => 'Lagerhalle';

  @override
  String get propertyTypeBuilding => 'Gebäude';

  @override
  String get travelPower => 'Steckdose';

  @override
  String get travelEntertainment => 'Unterhaltung';

  @override
  String get travelLounge => 'Lounge';

  @override
  String get travelSeatsNotLoaded => 'Die Sitzplätze wurden nicht geladen.';

  @override
  String get travelSeatsCantChange =>
      'Die Sitze dieses Flugs können nicht in der App geändert werden.';

  @override
  String get servicesNoneInCategory =>
      'Noch keine Leistungen in dieser Kategorie';

  @override
  String get servicesNoneInCategoryText =>
      'Wählen Sie eine andere Kategorie oder sehen Sie alle Leistungen.';

  @override
  String get servicesSeeAll => 'Alle Leistungen ansehen';

  @override
  String get travelNoPaymentYet =>
      'Dies kann noch nicht in der App bezahlt werden. Wählen Sie eine Unterkunft mit Zahlung im Hotel oder kontaktieren Sie uns.';

  @override
  String get productDetailsTitle => 'Details';

  @override
  String get productInfoIngredients => 'Zutaten';

  @override
  String get productInfoHowToUse => 'Anwendung';

  @override
  String get productInfoSafety => 'Sicherheit';

  @override
  String get productInfoMaterials => 'Materialien';

  @override
  String get productInfoCare => 'Pflege';

  @override
  String get productInfoInTheBox => 'Lieferumfang';

  @override
  String get productBadgeGenuine => 'Originalprodukt';

  @override
  String get productBadgeSafetyTested => 'Sicherheitsgeprüft';

  @override
  String get productBadgeOrganic => 'Bio';

  @override
  String get productBadgeHandmade => 'Handgemacht';

  @override
  String get productBadgeCrueltyFree => 'Ohne Tierversuche';

  @override
  String get productBadgeGiftWrap => 'Geschenkverpackung möglich';

  @override
  String productExpiry(String date) {
    return 'Mindestens haltbar bis $date';
  }

  @override
  String productAgeMonths(int from, int to) {
    return '$from–$to Monate';
  }

  @override
  String productAgeYears(int from, int to) {
    String _temp0 = intl.Intl.pluralLogic(
      to,
      locale: localeName,
      other: '$from–$to Jahre',
      one: '$from–$to Jahr',
    );
    return '$_temp0';
  }

  @override
  String productAgeMixed(int from, int to) {
    String _temp0 = intl.Intl.pluralLogic(
      to,
      locale: localeName,
      other: '$from Monate bis $to Jahre',
      one: '$from Monate bis $to Jahr',
    );
    return '$_temp0';
  }

  @override
  String productAgePlusMonths(int from) {
    String _temp0 = intl.Intl.pluralLogic(
      from,
      locale: localeName,
      other: 'Ab $from Monaten',
      one: 'Ab $from Monat',
    );
    return '$_temp0';
  }

  @override
  String productAgePlusYears(int from) {
    String _temp0 = intl.Intl.pluralLogic(
      from,
      locale: localeName,
      other: 'Ab $from Jahren',
      one: 'Ab $from Jahr',
    );
    return '$_temp0';
  }

  @override
  String quizStep(int n, int total) {
    return 'Frage $n von $total';
  }

  @override
  String get quizAgain => 'Neu beginnen';

  @override
  String get quizResultTitle => 'Ihr Ergebnis';

  @override
  String sizeFinderFits(String size) {
    return 'Passende Größe: $size';
  }

  @override
  String swatchChosen(String name) {
    return '$name, ausgewählt';
  }

  @override
  String get productDimensions => 'Maße';

  @override
  String get productMadeToOrder => 'Auf Bestellung gefertigt';

  @override
  String get deliverySlotsKept =>
      'Wir merken uns Tag und Uhrzeit für die Kasse.';

  @override
  String get deliverySlotsAssembly => 'Das Team baut es am selben Tag auf.';

  @override
  String get deliverySlotsNone => 'Gerade sind keine Liefertage verfügbar.';

  @override
  String get saveToWishlist => 'Auf die Wunschliste';

  @override
  String get wishlistOnPhone =>
      'Ihre Herzen sind auf diesem Telefon gespeichert. Melden Sie sich an, um sie auf allen Telefonen zu haben.';

  @override
  String get wishlistFailed =>
      'Die Wunschliste konnte nicht geändert werden. Versuchen Sie es erneut.';

  @override
  String get reviewAddPhotos => 'Fotos hinzufügen';

  @override
  String reviewPhotosCount(int count, int max) {
    return '$count von $max Fotos';
  }

  @override
  String get reviewPhotoRemove => 'Dieses Foto entfernen';

  @override
  String reviewPhotoTooBig(String size) {
    return 'Dieses Foto ist zu groß. Wählen Sie eines bis $size.';
  }

  @override
  String get reviewPhotoType => 'Wählen Sie ein Foto (JPEG, PNG oder WebP).';

  @override
  String get reviewOnlyBuyers =>
      'Wer dieses Produkt gekauft hat, kann es bewerten.';

  @override
  String reviewsSeeAll(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Alle $count Rezensionen ansehen',
      one: '$count Rezension ansehen',
    );
    return '$_temp0';
  }

  @override
  String get reviewPhotosTitle => 'Fotos von Kunden';

  @override
  String reviewPhotoOf(int n) {
    return 'Kundenfoto $n';
  }

  @override
  String get notifyMeBack => 'Benachrichtigen, wenn verfügbar';

  @override
  String get notifyMeWaiting => 'Wir melden, wenn es wieder da ist';

  @override
  String get notifyMeStop => 'Nicht benachrichtigen';

  @override
  String get notifyMeSaved =>
      'Erledigt. Sie werden benachrichtigt, sobald es wieder vorrätig ist.';

  @override
  String get notifyMeSignIn =>
      'Melden Sie sich an, um benachrichtigt zu werden.';

  @override
  String get filterPrice => 'Preis';

  @override
  String get filterBrand => 'Marke';

  @override
  String filterPriceRange(String min, String max) {
    return '$min bis $max';
  }

  @override
  String get filterOpen => 'Produkte filtern';

  @override
  String get productBuyNow => 'Sofort kaufen';

  @override
  String productPriceFrom(String price) {
    return 'Ab $price';
  }

  @override
  String get productDeliveryReturns => 'Lieferung & Rückgabe';

  @override
  String get communityTabFeed => 'Community';

  @override
  String get communityTabQuestions => 'Fragen';

  @override
  String get communityTabGroups => 'Gruppen';

  @override
  String get communityTabMessages => 'Nachrichten';

  @override
  String get communityTabProfile => 'Profil';

  @override
  String get communityFeedEmpty => 'Noch keine Beiträge';

  @override
  String get communityQuestionsEmpty => 'Noch keine Fragen';

  @override
  String get communityGroupsEmpty => 'Noch keine Gruppen';

  @override
  String get communityMessagesEmpty => 'Noch keine Nachrichten';

  @override
  String get communityPrivate => 'Privat';

  @override
  String get communityJoin => 'Beitreten';

  @override
  String get communityJoined => 'Beigetreten';

  @override
  String get communityAccepted => 'Akzeptierte Antwort';

  @override
  String get communityUnread => 'Ungelesen';

  @override
  String get communityAnswerHint => 'Antwort schreiben';

  @override
  String get communityMessageHint => 'Nachricht schreiben';

  @override
  String get communitySend => 'Senden';

  @override
  String get communitySignInTitle => 'Zum Mitmachen anmelden';

  @override
  String get communitySignInMessage =>
      'Profil und Nachrichten finden Sie hier nach der Anmeldung.';

  @override
  String get communityAccount => 'Konto und Einstellungen';

  @override
  String get noNotificationsMessageCommunity =>
      'Antworten, Nachrichten und Neues aus der Community erscheinen hier.';

  @override
  String communityAnswers(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count Antworten',
      one: '$count Antwort',
      zero: 'Keine Antworten',
    );
    return '$_temp0';
  }

  @override
  String communityComments(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count Kommentare',
      one: '$count Kommentar',
      zero: 'Keine Kommentare',
    );
    return '$_temp0';
  }

  @override
  String communityMembers(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count Mitglieder',
      one: '$count Mitglied',
    );
    return '$_temp0';
  }

  @override
  String learningNextShort(String title) {
    return 'Als Nächstes · $title';
  }

  @override
  String learningDoneOf(int done, int total) {
    return '$done von $total erledigt';
  }

  @override
  String get learningResumeShort => 'Fortsetzen';

  @override
  String mastheadMorning(String name) {
    return 'Guten Morgen, $name';
  }

  @override
  String mastheadAfternoon(String name) {
    return 'Guten Tag, $name';
  }

  @override
  String mastheadEvening(String name) {
    return 'Guten Abend, $name';
  }

  @override
  String get mastheadWelcome => 'Willkommen';

  @override
  String get bandShow => 'Anzeigen';

  @override
  String get bandHide => 'Ausblenden';

  @override
  String get bandForgot => 'Passwort vergessen?';

  @override
  String get bandCreate => 'Konto erstellen';

  @override
  String get sheetSearch => 'Kurse suchen';

  @override
  String get sheetMostChosen => 'Am beliebtesten';

  @override
  String get ledgerCertificates => 'Zertifikate';

  @override
  String get ledgerInThisLesson => 'In dieser Lektion';

  @override
  String get ledgerMarkDone => 'Als erledigt markieren';

  @override
  String get notesNew => 'Neu';

  @override
  String get notesEarlier => 'Früher';

  @override
  String get settingsAuto => 'Auto';

  @override
  String get searchRecent => 'Zuletzt';

  @override
  String get searchTry => 'Testen';

  @override
  String get searchClear => 'Suche löschen';

  @override
  String get searchNothing => 'Nichts gefunden';

  @override
  String get searchNothingLine =>
      'Versuchen Sie ein anderes Wort oder ein Thema unten.';

  @override
  String searchResults(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count Kurse',
      one: '$count Kurs',
    );
    return '$_temp0';
  }

  @override
  String get signInAsReviewer => 'Als Prüfer anmelden';

  @override
  String get showroomTabCars => 'Autos';

  @override
  String get showroomTabRent => 'Auto mieten';

  @override
  String get showroomTabBookings => 'Buchungen';

  @override
  String get showroomRentTitle => 'Mietwagen';

  @override
  String get showroomSellYourCar => 'Auto verkaufen';

  @override
  String get showroomSearchHint => 'Marke oder Modell suchen';

  @override
  String get showroomLoadingCars => 'Autos werden geladen';

  @override
  String get showroomNoCarsTitle => 'Keine passenden Autos';

  @override
  String get showroomNoCarsMessage =>
      'Versuchen Sie weniger Filter oder eine andere Suche.';

  @override
  String get showroomMake => 'Marke';

  @override
  String get showroomModel => 'Modell';

  @override
  String get showroomBody => 'Karosserie';

  @override
  String get showroomFuel => 'Kraftstoff';

  @override
  String get showroomTransmission => 'Getriebe';

  @override
  String get showroomYear => 'Baujahr';

  @override
  String get showroomDailyRange => 'Tagespreis';

  @override
  String get showroomMileageUpTo => 'Kilometerstand bis';

  @override
  String get showroomKmUnit => 'km';

  @override
  String get showroomSortYear => 'Neuestes Modelljahr';

  @override
  String get showroomSortMileage => 'Wenigste Kilometer';

  @override
  String get showroomBodySedan => 'Limousine';

  @override
  String get showroomBodySuv => 'SUV';

  @override
  String get showroomBodyHatchback => 'Schrägheck';

  @override
  String get showroomBodyCoupe => 'Coupé';

  @override
  String get showroomBodyConvertible => 'Cabrio';

  @override
  String get showroomBodyPickup => 'Pick-up';

  @override
  String get showroomBodyVan => 'Transporter';

  @override
  String get showroomBodyWagon => 'Kombi';

  @override
  String get showroomBodyMinivan => 'Van';

  @override
  String get showroomBodySports => 'Sportwagen';

  @override
  String get showroomBodyClassic => 'Oldtimer';

  @override
  String get showroomFuelPetrol => 'Benzin';

  @override
  String get showroomFuelDiesel => 'Diesel';

  @override
  String get showroomFuelHybrid => 'Hybrid';

  @override
  String get showroomFuelPluginHybrid => 'Plug-in-Hybrid';

  @override
  String get showroomFuelElectric => 'Elektro';

  @override
  String get showroomFuelLpg => 'Autogas';

  @override
  String get showroomAutomatic => 'Automatik';

  @override
  String get showroomManual => 'Schaltgetriebe';

  @override
  String get showroomDriveFwd => 'Frontantrieb';

  @override
  String get showroomDriveRwd => 'Heckantrieb';

  @override
  String get showroomDriveAwd => 'Allradantrieb';

  @override
  String get showroomForRent => 'Zu vermieten';

  @override
  String get showroomUsed => 'Gebraucht';

  @override
  String get showroomNew => 'Neu';

  @override
  String get showroomReserved => 'Reserviert';

  @override
  String get showroomSold => 'Verkauft';

  @override
  String get showroomRented => 'Vermietet';

  @override
  String showroomKm(String number) {
    return '$number km';
  }

  @override
  String get showroomPriceOnRequest => 'Preis auf Anfrage';

  @override
  String showroomPerDay(String price) {
    return '$price pro Tag';
  }

  @override
  String showroomPerWeek(String price) {
    return '$price pro Woche';
  }

  @override
  String get showroomNegotiable => 'Verhandelbar';

  @override
  String get showroomFeatured => 'Empfohlen';

  @override
  String get showroomSave => 'Auto merken';

  @override
  String get showroomUnsave => 'Aus Gemerkten entfernen';

  @override
  String get showroomLoadingCar => 'Auto wird geladen';

  @override
  String showroomStockNumber(String reference) {
    return 'Bestandsnr. $reference';
  }

  @override
  String get showroomSpecs => 'Technische Daten';

  @override
  String get showroomMileage => 'Kilometerstand';

  @override
  String get showroomDrive => 'Antrieb';

  @override
  String get showroomEngine => 'Motor';

  @override
  String get showroomPower => 'Leistung';

  @override
  String showroomHorsepower(int power) {
    return '$power PS';
  }

  @override
  String get showroomSeats => 'Sitzplätze';

  @override
  String get showroomDoors => 'Türen';

  @override
  String get showroomColour => 'Farbe';

  @override
  String get showroomWarranty => 'Garantie';

  @override
  String showroomMonths(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count Monate',
      one: '$count Monat',
    );
    return '$_temp0';
  }

  @override
  String get showroomFeatures => 'Ausstattung';

  @override
  String get showroomInspection => 'Prüfung';

  @override
  String showroomScore(int score) {
    return '$score von 100';
  }

  @override
  String showroomInspectedOn(String date) {
    return 'Geprüft am $date';
  }

  @override
  String get showroomSimilar => 'Ähnliche Autos';

  @override
  String get showroomRentByCall =>
      'Rufen Sie das Autohaus an, um dieses Auto zu mieten.';

  @override
  String get showroomRentThis => 'Dieses Auto mieten';

  @override
  String get showroomBookTestDrive => 'Probefahrt buchen';

  @override
  String get showroomAsk => 'Fragen';

  @override
  String get showroomFinanceTitle => 'Monatsraten';

  @override
  String showroomPerMonth(String price) {
    return '$price pro Monat';
  }

  @override
  String showroomFinanceLine(String down, String percent, String rate) {
    return '$down Anzahlung ($percent %), $rate % pro Jahr';
  }

  @override
  String get showroomFinanceNote =>
      'Eine Schätzung, kein Finanzierungsangebot. Das Autohaus bestätigt die Konditionen.';

  @override
  String get showroomVisit => 'Autohaus besuchen';

  @override
  String showroomHours(String opens, String closes) {
    return 'Geöffnet $opens bis $closes';
  }

  @override
  String showroomClosedOn(String days) {
    return 'Ruhetage: $days';
  }

  @override
  String get showroomAskTitle => 'Autohaus fragen';

  @override
  String get showroomKindQuestion => 'Frage';

  @override
  String get showroomKindQuote => 'Preisangebot';

  @override
  String get showroomKindCallBack => 'Rückruf';

  @override
  String showroomInquiryTemplate(String car) {
    return 'Hallo, ich interessiere mich für den $car. Ist er noch verfügbar?';
  }

  @override
  String get showroomWriteQuestion => 'Schreiben Sie Ihre Frage.';

  @override
  String get showroomInquirySent =>
      'Gesendet. Das Autohaus meldet sich bei Ihnen.';

  @override
  String get showroomYourPhone => 'Ihr Telefon';

  @override
  String get showroomPhoneHelp => 'Damit das Autohaus Sie anrufen kann.';

  @override
  String get showroomYourDetails => 'Ihre Angaben';

  @override
  String get showroomNoteHint => 'Hinweis für das Autohaus (optional)';

  @override
  String get showroomRentOff => 'Keine Vermietung';

  @override
  String get showroomRentOffMessage =>
      'Dieses Autohaus vermietet nicht über die App.';

  @override
  String get showroomNotBookable => 'Derzeit nicht in der App mietbar';

  @override
  String get showroomNotBookableMessage =>
      'Rufen Sie das Autohaus an, um nach einer Miete zu fragen.';

  @override
  String get showroomLoadingDays => 'Freie Tage werden geladen';

  @override
  String get showroomChooseDays => 'Tage wählen';

  @override
  String get showroomTapPickup =>
      'Tippen Sie auf den Abhol- und dann auf den Rückgabetag.';

  @override
  String get showroomTapReturn => 'Jetzt den Rückgabetag antippen.';

  @override
  String get showroomClosedThatDay =>
      'An diesem Tag hat das Autohaus geschlossen.';

  @override
  String get showroomDaysTaken =>
      'Das Auto ist an einigen dieser Tage vergeben. Bitte wählen Sie andere.';

  @override
  String showroomDaysRule(int min, int max) {
    return 'Mietdauer: $min bis $max Tage.';
  }

  @override
  String get showroomPickupDay => 'Abholung';

  @override
  String get showroomReturnDay => 'Rückgabe';

  @override
  String get showroomTaken => 'Belegt';

  @override
  String get showroomClosed => 'Geschlossen';

  @override
  String get showroomEarlierMonth => 'Vorheriger Monat';

  @override
  String get showroomLaterMonth => 'Nächster Monat';

  @override
  String showroomDaysCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count Tage',
      one: '$count Tag',
    );
    return '$_temp0';
  }

  @override
  String get showroomPickupTime => 'Abholzeit';

  @override
  String get showroomDeliveryTime => 'Lieferzeit';

  @override
  String get showroomNoTimesToday =>
      'Heute keine Abholzeiten mehr. Bitte wählen Sie einen anderen Tag.';

  @override
  String get showroomExtras => 'Extras';

  @override
  String get showroomInsurance => 'Versicherung';

  @override
  String get showroomDelivery => 'Auto zu mir bringen';

  @override
  String get showroomFree => 'Kostenlos';

  @override
  String get showroomDeliveryAddress => 'Lieferadresse für das Auto';

  @override
  String get showroomWriteAddress =>
      'Geben Sie die Adresse an, zu der das Auto kommen soll.';

  @override
  String showroomRentAndPay(String amount) {
    return 'Mieten und $amount zahlen';
  }

  @override
  String get showroomRentNow => 'Jetzt mieten';

  @override
  String get showroomRentalBooked => 'Ihre Miete ist gebucht.';

  @override
  String get showroomPaidMessage =>
      'Vielen Dank. Ihre Zahlung war erfolgreich.';

  @override
  String get showroomNotPaidMessage =>
      'Noch nicht bezahlt. Zahlen Sie vor Ablauf der Reservierung, um das Auto zu behalten.';

  @override
  String get showroomPriceTitle => 'Preis';

  @override
  String get showroomRentLabel => 'Mieten';

  @override
  String get showroomTotal => 'Gesamt';

  @override
  String get showroomPayInApp => 'In der App bezahlt';

  @override
  String get showroomDepositNow => 'Kaution in der App bezahlt';

  @override
  String get showroomAtPickup => 'Bei Abholung';

  @override
  String get showroomSecurityDeposit => 'Kaution';

  @override
  String showroomSecurityOnline(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other:
          'Jetzt in der App bezahlt und innerhalb von $count Tagen nach Rückgabe erstattet.',
      one:
          'Jetzt in der App bezahlt und innerhalb von $count Tag nach Rückgabe erstattet.',
      zero: 'Jetzt in der App bezahlt und bei Rückgabe erstattet.',
    );
    return '$_temp0';
  }

  @override
  String showroomSecurityAtShowroom(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other:
          'Bei Abholung im Autohaus bezahlt und innerhalb von $count Tagen nach Rückgabe erstattet.',
      one:
          'Bei Abholung im Autohaus bezahlt und innerhalb von $count Tag nach Rückgabe erstattet.',
      zero: 'Bei Abholung im Autohaus bezahlt und bei Rückgabe erstattet.',
    );
    return '$_temp0';
  }

  @override
  String get showroomDueNow => 'Jetzt fällig';

  @override
  String showroomCancelHours(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Kostenlos stornierbar bis $count Stunden vor Abholung.',
      one: 'Kostenlos stornierbar bis $count Stunde vor Abholung.',
    );
    return '$_temp0';
  }

  @override
  String get showroomRentalTerms => 'Mietbedingungen';

  @override
  String get showroomRentalTitle => 'Miete';

  @override
  String get showroomLoadingRental => 'Miete wird geladen';

  @override
  String showroomReference(String reference) {
    return 'Buchung $reference';
  }

  @override
  String showroomPayBy(String time) {
    return 'Zahlen Sie bis $time, um das Auto zu behalten.';
  }

  @override
  String showroomPayAmount(String amount) {
    return '$amount bezahlen';
  }

  @override
  String get showroomCancelRental => 'Miete stornieren';

  @override
  String get showroomCancelRentalTitle => 'Diese Miete stornieren?';

  @override
  String get showroomCancelRentalMessage =>
      'Das Auto wird wieder für andere frei.';

  @override
  String get showroomCancelPaidMessage =>
      'Eine Erstattung richtet sich nach den Stornobedingungen des Autohauses.';

  @override
  String get showroomRentalCancelled => 'Miete storniert.';

  @override
  String get showroomCancelledByYou => 'Sie haben diese Miete storniert.';

  @override
  String get showroomCancelledUnpaid =>
      'Storniert, weil nicht rechtzeitig bezahlt wurde.';

  @override
  String get showroomCancelledByShowroom =>
      'Das Autohaus hat diese Miete storniert.';

  @override
  String get showroomYourDays => 'Ihre Tage';

  @override
  String get showroomBroughtOn => 'Zu Ihnen gebracht';

  @override
  String get showroomBroughtTo => 'Adresse';

  @override
  String showroomDayAt(String day, String time) {
    return '$day um $time';
  }

  @override
  String get showroomIncluded => 'Inklusive';

  @override
  String get showroomPayment => 'Zahlung';

  @override
  String get showroomState => 'Status';

  @override
  String get showroomRefund => 'Erstattung';

  @override
  String get showroomWhereToPickUp => 'Abholort';

  @override
  String get showroomBringLicence =>
      'Bringen Sie Führerschein und Ausweis zur Abholung mit.';

  @override
  String get showroomAwaitingPayment => 'Wartet auf Zahlung';

  @override
  String get showroomConfirmed => 'Bestätigt';

  @override
  String get showroomPickedUp => 'Abgeholt';

  @override
  String get showroomReturned => 'Zurückgegeben';

  @override
  String get showroomCancelled => 'Storniert';

  @override
  String get showroomUnpaid => 'Nicht bezahlt';

  @override
  String get showroomDepositPaid => 'Kaution bezahlt';

  @override
  String get showroomPaid => 'Kostenpflichtig';

  @override
  String get showroomRefundDue => 'Erstattung unterwegs';

  @override
  String get showroomRefunded => 'Erstattet';

  @override
  String get showroomSecurityDue => 'Zu zahlen';

  @override
  String get showroomSecurityHeld => 'Beim Autohaus hinterlegt';

  @override
  String get showroomSecurityReturnDue => 'Wird zurückgezahlt';

  @override
  String get showroomSecurityReturned => 'Zurückgezahlt';

  @override
  String get showroomTestDrivesOff => 'Keine Probefahrten';

  @override
  String showroomTestDriveIntro(int minutes) {
    return 'Eine Fahrt von etwa $minutes Minuten mit dem Team des Autohauses. Wählen Sie Tag und Zeit, das Autohaus bestätigt.';
  }

  @override
  String get showroomChooseDay => 'Tag';

  @override
  String get showroomChooseTime => 'Zeit wählen';

  @override
  String get showroomNoTimesThatDay =>
      'An diesem Tag keine freien Zeiten. Bitte wählen Sie einen anderen.';

  @override
  String showroomBookAt(String day, String time) {
    return '$day um $time buchen';
  }

  @override
  String get showroomTestDriveBooked =>
      'Probefahrt angefragt. Das Autohaus bestätigt sie.';

  @override
  String get showroomTestDrive => 'Probefahrt';

  @override
  String get showroomDetails => 'Details';

  @override
  String get showroomHowLong => 'Dauer';

  @override
  String showroomMinutes(int minutes) {
    return '$minutes Min.';
  }

  @override
  String get showroomTheirReply => 'Antwort des Autohauses';

  @override
  String get showroomCancelTestDrive => 'Probefahrt absagen';

  @override
  String get showroomCancelTestDriveTitle => 'Diese Probefahrt absagen?';

  @override
  String get showroomCancelTestDriveMessage => 'Das Autohaus wird informiert.';

  @override
  String get showroomTestDriveCancelled => 'Probefahrt abgesagt.';

  @override
  String get showroomRentals => 'Mieten';

  @override
  String get showroomTestDrives => 'Probefahrten';

  @override
  String get showroomCarsOffered => 'Angebotene Autos';

  @override
  String get showroomInquiries => 'Anfragen';

  @override
  String get showroomSignInTitle =>
      'Melden Sie sich an, um Ihre Buchungen zu sehen';

  @override
  String get showroomSignInMessage =>
      'Ihre Mieten, Probefahrten, angebotenen Autos und Anfragen finden Sie hier.';

  @override
  String get showroomNothingHere => 'Nichts anzuzeigen';

  @override
  String get showroomNoRentals => 'Noch keine Mieten';

  @override
  String get showroomNoRentalsMessage => 'Gemietete Autos erscheinen hier.';

  @override
  String get showroomSeeCarsForRent => 'Mietwagen ansehen';

  @override
  String showroomDayToDay(String from, String to) {
    return '$from bis $to';
  }

  @override
  String get showroomNoTestDrives => 'Noch keine Probefahrten';

  @override
  String get showroomNoTestDrivesMessage =>
      'Buchen Sie eine auf der Seite eines Autos.';

  @override
  String get showroomOfferAnother => 'Weiteres Auto anbieten';

  @override
  String get showroomNoCarsOffered => 'Noch keine Autos angeboten';

  @override
  String get showroomNoCarsOfferedMessage =>
      'Bieten Sie Ihr Auto an, das Autohaus macht Ihnen ein Angebot.';

  @override
  String showroomOfferOf(String amount) {
    return 'Angebot: $amount';
  }

  @override
  String get showroomAskShowroom => 'Dem Autohaus eine Frage stellen';

  @override
  String get showroomNoInquiries => 'Noch keine Anfragen';

  @override
  String get showroomNoInquiriesMessage =>
      'Ihre Fragen an das Autohaus erscheinen hier mit den Antworten.';

  @override
  String get showroomCarOffered => 'Auto angeboten';

  @override
  String get showroomTheirOffer => 'Angebot des Autohauses';

  @override
  String get showroomWhatYouSent => 'Ihre Angaben';

  @override
  String get showroomTrim => 'Ausstattungslinie';

  @override
  String get showroomAskingPrice => 'Wunschpreis';

  @override
  String get showroomPhotos => 'Fotos';

  @override
  String get showroomInquiry => 'Anfrage';

  @override
  String get showroomYouAsked => 'Ihre Frage';

  @override
  String get showroomNoReplyYet =>
      'Noch keine Antwort. Das Autohaus antwortet bald.';

  @override
  String get showroomRequested => 'Wartet auf das Autohaus';

  @override
  String get showroomCompleted => 'Fertig';

  @override
  String get showroomReceived => 'Eingegangen';

  @override
  String get showroomContacted => 'In Kontakt';

  @override
  String get showroomOfferMade => 'Angebot gemacht';

  @override
  String get showroomBought => 'Vom Autohaus gekauft';

  @override
  String get showroomDeclined => 'Abgelehnt';

  @override
  String get showroomWaitingReply => 'Wartet auf Antwort';

  @override
  String get showroomAnswered => 'Beantwortet';

  @override
  String get showroomClosedInquiry => 'Geschlossen';

  @override
  String get showroomSellOff => 'Kein Autoankauf';

  @override
  String get showroomSellSignIn =>
      'Melden Sie sich an, um dem Autohaus Ihr Auto anzubieten.';

  @override
  String get showroomSellIntro =>
      'Erzählen Sie von Ihrem Auto und fügen Sie Fotos hinzu. Das Autohaus prüft es und macht Ihnen ein Angebot.';

  @override
  String get showroomYourCar => 'Ihr Auto';

  @override
  String get showroomRequired => 'Pflichtfeld';

  @override
  String showroomYearRule(int year) {
    return 'Ein Jahr zwischen 1950 und $year';
  }

  @override
  String get showroomMileageKm => 'Kilometerstand (km)';

  @override
  String get showroomTrimOptional => 'Ausstattungslinie (optional)';

  @override
  String get showroomColourOptional => 'Farbe (optional)';

  @override
  String showroomPhotosCount(int count, int max) {
    return 'Fotos ($count von $max)';
  }

  @override
  String get showroomAddPhoto => 'Foto hinzufügen';

  @override
  String get showroomRemovePhoto => 'Foto entfernen';

  @override
  String get showroomPhotoType =>
      'Wählen Sie ein JPEG-, PNG- oder WebP-Foto bis 8 MB.';

  @override
  String get showroomPriceAndContact => 'Preis und Kontakt';

  @override
  String showroomAskingOptional(String currency) {
    return 'Ihr Preis in $currency (optional)';
  }

  @override
  String get showroomAskingHelp =>
      'Leer lassen, um ein Angebot des Autohauses zu erhalten.';

  @override
  String get showroomNotesOptional => 'Sonstiges zum Auto (optional)';

  @override
  String showroomSendingPhotos(int index, int total) {
    return 'Foto $index von $total wird gesendet';
  }

  @override
  String get showroomSendOffer => 'An das Autohaus senden';

  @override
  String get showroomOfferSent =>
      'Gesendet. Das Autohaus meldet sich mit einem Angebot.';

  @override
  String get showroomSavedSignIn => 'Melden Sie sich an, um Autos zu merken';

  @override
  String get showroomSavedSignInMessage =>
      'Gemerkte Autos bleiben auf allen Geräten.';

  @override
  String get showroomNoSaved => 'Noch keine gemerkten Autos';

  @override
  String get showroomNoSavedMessage =>
      'Tippen Sie bei einem Auto auf das Herz, um es hier zu behalten.';

  @override
  String get showroomBrowseCars => 'Autos ansehen';

  @override
  String get noNotificationsMessageShowroom =>
      'Neues zu Mieten, Probefahrten und Angeboten erscheint hier.';

  @override
  String get showroomNotFound =>
      'Wir konnten das nicht finden. Vielleicht wurde es entfernt.';

  @override
  String get boutiquesTitle => 'Boutiquen';

  @override
  String get boutiquesLoading => 'Boutiquen werden geladen';

  @override
  String get boutiquesEmptyTitle => 'Noch keine Boutiquen';

  @override
  String get boutiquesEmptyMessage =>
      'Die Boutiquen des Stores erscheinen hier.';

  @override
  String boutiqueProductCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count Produkte',
      one: '$count Produkt',
      zero: 'Keine Produkte',
    );
    return '$_temp0';
  }

  @override
  String boutiqueFrom(String name) {
    return 'Von $name';
  }

  @override
  String boutiqueOpen(String name) {
    return '$name öffnen';
  }

  @override
  String get boutiqueNoProductsTitle => 'Noch keine Produkte';

  @override
  String get boutiqueNoProductsMessage =>
      'Diese Boutique hat noch keine Produkte. Schauen Sie bald wieder vorbei.';

  @override
  String boutiqueSubtotal(String name, String amount) {
    return '$name: $amount';
  }

  @override
  String offerBuyGetFree(int buy, int get) {
    return '$buy kaufen, $get gratis dazu';
  }

  @override
  String offerBuyGetPercent(int buy, int get, int percent) {
    return '$buy kaufen, $get mit $percent % Rabatt dazu';
  }

  @override
  String offerSaving(String offer, String amount) {
    return '$offer: Sie sparen $amount';
  }

  @override
  String get wheelTitle => 'Glücksrad drehen';

  @override
  String get wheelBannerText =>
      'Gewinnen Sie einen Rabattcode für Ihre nächste Bestellung.';

  @override
  String get wheelBannerButton => 'Drehen';

  @override
  String get wheelRuleOnce =>
      'Ein Dreh. Jeder Preis ist ein Rabattcode für eine Bestellung.';

  @override
  String get wheelRuleDay =>
      'Ein Dreh pro Tag. Jeder Preis ist ein Rabattcode für eine Bestellung.';

  @override
  String get wheelRuleWeek =>
      'Ein Dreh pro Woche. Jeder Preis ist ein Rabattcode für eine Bestellung.';

  @override
  String get wheelSpin => 'Drehen';

  @override
  String get wheelSignIn => 'Zum Drehen anmelden';

  @override
  String wheelNextSpin(String when) {
    return 'Nächster Dreh: $when';
  }

  @override
  String get wheelNoMoreSpins => 'Sie haben schon gedreht.';

  @override
  String wheelWon(String label) {
    return 'Ihr Gewinn: $label';
  }

  @override
  String get wheelNoPrizeTitle => 'Diesmal kein Gewinn';

  @override
  String get wheelNoPrizeMessage => 'Danke fürs Mitmachen.';

  @override
  String wheelPercentOff(int percent) {
    return '$percent % Rabatt auf Ihre Bestellung';
  }

  @override
  String wheelAmountOff(String amount) {
    return '$amount Rabatt auf Ihre Bestellung';
  }

  @override
  String wheelMinOrder(String amount) {
    return 'Ab $amount Bestellwert';
  }

  @override
  String get wheelYourCode => 'Ihr Code';

  @override
  String wheelCodeUntil(String date) {
    return 'Für eine Bestellung, bis $date';
  }

  @override
  String get wheelCodeExpired => 'Dieser Code ist abgelaufen.';

  @override
  String get wheelCopy => 'Kopieren';

  @override
  String get wheelCopied => 'Code kopiert';

  @override
  String get wheelUseInCart => 'Im Warenkorb nutzen';

  @override
  String get wheelClosedTitle => 'Das Rad macht Pause';

  @override
  String get wheelClosedMessage =>
      'Gerade gibt es kein Glücksrad. Schauen Sie bald wieder vorbei.';

  @override
  String get wheelLastPrize => 'Ihr letzter Gewinn';

  @override
  String wheelSemantics(String labels) {
    return 'Glücksrad: $labels';
  }

  @override
  String get groupBuyTitle => 'Zusammen kaufen';

  @override
  String groupPricePill(String price) {
    return 'Gruppenpreis $price';
  }

  @override
  String groupUsualPrice(String price) {
    return 'Normalpreis $price';
  }

  @override
  String groupJoinedOf(int members, int size) {
    return '$members von $size dabei';
  }

  @override
  String groupPlacesLeft(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Noch $count fehlen',
      one: 'Noch $count fehlt',
    );
    return '$_temp0';
  }

  @override
  String groupEndsIn(String time) {
    return 'Endet in $time';
  }

  @override
  String groupStartHint(int size) {
    return 'Starten Sie die Gruppe. Bei $size Personen bekommt jede diesen Preis.';
  }

  @override
  String get groupHowItWorks =>
      'Beitreten ist kostenlos. Ist die Gruppe voll, erhalten Sie eine Bestellung zu diesem Preis, zahlbar binnen 24 Stunden. Wird sie nicht rechtzeitig voll, wird nichts abgebucht.';

  @override
  String get groupJoin => 'Gruppe beitreten';

  @override
  String get groupSignInToJoin => 'Zum Beitreten anmelden';

  @override
  String groupYouAreIn(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Sie sind mit $count Artikeln in der Gruppe',
      one: 'Sie sind mit $count Artikel in der Gruppe',
    );
    return '$_temp0';
  }

  @override
  String get groupLeave => 'Gruppe verlassen';

  @override
  String get groupJoinedMessage =>
      'Sie sind dabei! Wir melden, wenn die Gruppe voll ist.';

  @override
  String get groupLeftMessage => 'Sie haben die Gruppe verlassen.';

  @override
  String get groupCompleteMessage =>
      'Die Gruppe ist voll! Zahlen Sie Ihre Bestellung binnen 24 Stunden.';

  @override
  String get groupInvite => 'Freunde einladen';

  @override
  String get myGroups => 'Meine Gruppen';

  @override
  String get myGroupsEmptyTitle => 'Noch keine Gruppen';

  @override
  String get myGroupsEmptyMessage =>
      'Treten Sie bei einem Produkt mit Gruppenpreis einer Gruppe bei, dann erscheint sie hier.';

  @override
  String get groupStatusOpen => 'Offen';

  @override
  String get groupStatusComplete => 'Vollständig';

  @override
  String get groupStatusFailed => 'Nicht zustande gekommen';

  @override
  String groupPay(String amount) {
    return '$amount bezahlen';
  }

  @override
  String groupPayBy(String when) {
    return 'Zahlen bis $when';
  }

  @override
  String groupPaid(String number) {
    return 'Bezahlt · Bestellung $number';
  }

  @override
  String groupAwaitingPayment(String number) {
    return 'Bestellung $number: wartet auf die Zahlungsbestätigung des Shops.';
  }

  @override
  String get groupPayEnded => 'Die Zahlungsfrist ist abgelaufen.';

  @override
  String get groupOrderCancelled =>
      'Nicht binnen 24 Stunden bezahlt, daher wurde die Bestellung storniert.';

  @override
  String get groupSoldOut =>
      'Ausverkauft, bevor Ihre Bestellung erstellt war. Ihnen wurde nichts berechnet.';

  @override
  String get groupUnavailable =>
      'Nicht mehr verfügbar, daher gab es keine Bestellung. Ihnen wurde nichts berechnet.';

  @override
  String get groupFailedNote =>
      'Nicht rechtzeitig genug Teilnehmer. Ihnen wurde nichts berechnet.';

  @override
  String get groupPaidMessage => 'Bezahlt. Vielen Dank!';

  @override
  String get groupNotPaidMessage =>
      'Noch nicht bezahlt. Sie können unter „Meine Gruppen“ zahlen.';

  @override
  String groupProgressSemantics(int members, int size) {
    return 'Gruppe: $members von $size dabei';
  }

  @override
  String get groupPlaceHint =>
      'Ihre Bestellung erscheint hier, sobald die Gruppe voll ist.';

  @override
  String get shopLiveTitle => 'Live-Shopping';

  @override
  String get shopLiveNowBadge => 'Jetzt live';

  @override
  String get shopLiveBannerText =>
      'Zuschauen und Produkte kaufen, während wir sie zeigen.';

  @override
  String get shopLiveBannerWatch => 'Ansehen';

  @override
  String shopLiveBannerNext(String when) {
    return 'Nächstes Live: $when';
  }

  @override
  String get shopLiveBannerDetails => 'Details';

  @override
  String get shopLiveStartsIn => 'Beginnt in';

  @override
  String shopLiveStartsAt(String when) {
    return 'Beginnt $when';
  }

  @override
  String get shopLiveStartingSoon => 'Beginnt gleich';

  @override
  String get shopLiveUnitDays => 'Tage';

  @override
  String get shopLiveUnitHours => 'Std.';

  @override
  String get shopLiveUnitMinutes => 'Min.';

  @override
  String get shopLiveUnitSeconds => 'Sek.';

  @override
  String get shopLiveRemindMe => 'Erinnern';

  @override
  String get shopLiveRemindSignIn => 'Zum Erinnern anmelden';

  @override
  String get shopLiveReminded => 'Wir erinnern Sie';

  @override
  String get shopLiveRemindedHint => 'Sie werden zum Start benachrichtigt.';

  @override
  String get shopLiveRemindOff => 'Nicht erinnern';

  @override
  String get shopLiveNowShowing => 'Jetzt gezeigt';

  @override
  String get shopLiveProducts => 'In diesem Live';

  @override
  String get shopLiveEndedTitle => 'Dieses Live ist beendet';

  @override
  String get shopLiveEndedMessage =>
      'Die Produkte daraus können Sie noch kaufen.';

  @override
  String get shopLiveCancelledTitle => 'Dieses Live wurde abgesagt';

  @override
  String get shopLiveCancelledMessage =>
      'Es findet nicht statt. Die Produkte können Sie trotzdem kaufen.';

  @override
  String shopLiveOpenOn(String platform) {
    return 'Auf $platform öffnen';
  }

  @override
  String shopLiveVideoSemantics(String title) {
    return 'Das Livevideo: $title';
  }

  @override
  String get shopLiveMissingTitle => 'Dieses Live ist nicht verfügbar';

  @override
  String get shopLiveMissingMessage =>
      'Vielleicht wurde es entfernt. Schauen Sie stattdessen in den Shop.';

  @override
  String get roadTabNow => 'Jetzt';

  @override
  String get roadTabJobs => 'Aufträge';

  @override
  String get roadTabDays => 'Meine Tage';

  @override
  String get roadHeadingTo => 'Ihr nächstes Ziel';

  @override
  String get roadPickUpFrom => 'Abholen bei';

  @override
  String get roadCollectCash => 'Bar kassieren';

  @override
  String get roadNothingToCollect => 'Nichts zu kassieren';

  @override
  String get roadNewJobs => 'Neue Aufträge';

  @override
  String get roadCashToday => 'Bargeld heute';

  @override
  String get roadDeliveredToday => 'Heute zugestellt';

  @override
  String get roadCashCollected => 'Bar kassiert';

  @override
  String get roadDeliveries => 'Zustellungen';

  @override
  String get roadDistance => 'Entfernung';

  @override
  String get roadKm => 'km';

  @override
  String get roadGoOnDuty => 'Dienst beginnen';

  @override
  String get roadOffTitle => 'Sie sind außer Dienst';

  @override
  String get roadOffMessage =>
      'Sie erhalten keine neuen Aufträge, bis Sie wieder im Dienst sind.';

  @override
  String get roadFreeTitle => 'Freie Bahn';

  @override
  String get roadFreeMessage =>
      'Gerade keine Aufträge. Ein neuer erscheint hier und Sie werden benachrichtigt.';

  @override
  String get roadMine => 'Bei Ihnen';

  @override
  String get roadAssignedByCompany =>
      'Ihr Unternehmen gibt Ihnen die Aufträge. Sie erscheinen dann hier.';

  @override
  String get roadNoneWaiting => 'Gerade wartet kein Auftrag auf einen Kurier.';

  @override
  String get roadGoOnToSee =>
      'Gehen Sie in den Dienst, um wartende Aufträge zu sehen.';

  @override
  String get roadTake => 'Auftrag annehmen';

  @override
  String get roadSlidePickedUp => 'Nach Abholung schieben';

  @override
  String get roadSlideOnTheWay => 'Beim Losfahren schieben';

  @override
  String get roadSlideDelivered => 'Nach Zustellung schieben';

  @override
  String get roadCall => 'Anrufen';

  @override
  String get roadDetails => 'Auftragsdetails';

  @override
  String get roadStages => 'Bisheriger Verlauf';

  @override
  String get roadDone => 'Erledigte Aufträge';

  @override
  String get roadNoneDone =>
      'Erledigte Aufträge der letzten 30 Tage erscheinen hier.';

  @override
  String get roadPeriodToday => 'Heute';

  @override
  String get roadPeriodWeek => '7 Tage';

  @override
  String get roadPeriodMonth => '30 Tage';

  @override
  String get roadCashNote =>
      'Was Kunden Ihnen bar für Ihr Unternehmen gezahlt haben. Das ist nicht Ihr Lohn.';

  @override
  String get roadDeliveredTitle => 'Geliefert';

  @override
  String roadDeliveredCash(String amount) {
    return 'Aus diesem Auftrag haben Sie $amount Bargeld Ihres Unternehmens.';
  }

  @override
  String get roadNext => 'Weitermachen';

  @override
  String roadContactCompany(String company) {
    return '$company kontaktieren';
  }

  @override
  String roadMoreJobs(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Noch $count Aufträge bei Ihnen',
      one: 'Noch $count Auftrag bei Ihnen',
    );
    return '$_temp0';
  }

  @override
  String roadSince(String time) {
    return 'Seit $time';
  }

  @override
  String get roadMarkDelivered => 'Jetzt als zugestellt markieren?';

  @override
  String get roadMarkDeliveredMessage =>
      'Der Kunde erfährt, dass sein Paket zugestellt wurde.';

  @override
  String get roadRecenter => 'Ganze Route anzeigen';

  @override
  String get roadSignInTitle => 'Unterwegs für Ihre Unternehmen';

  @override
  String get roadPay => 'Ihr Lohn';

  @override
  String get roadEarned => 'Ihr Verdienst';

  @override
  String get roadEarnedToday => 'Heute verdient';

  @override
  String get roadPayNote =>
      'Ihr Lohn richtet sich nach den Sätzen Ihres Unternehmens, das ihn auszahlt. Das Bargeld gehört dem Unternehmen.';

  @override
  String giftSentenceName(String name) {
    return 'Blumen für $name';
  }

  @override
  String giftSentenceOccasion(String words) {
    return 'um $words zu sagen';
  }

  @override
  String giftSentenceCity(String city) {
    return 'in $city';
  }

  @override
  String giftSentenceWhen(String when) {
    return 'Lieferung $when';
  }

  @override
  String get giftSentenceNameHint => 'Name';

  @override
  String get giftSentenceOccasionHint => 'etwas Liebes';

  @override
  String get giftSentenceCityHint => 'Ort';

  @override
  String get giftSentenceWhenHint => 'am Wunschtag';

  @override
  String get giftSentenceNameTitle => 'Für wen sind die Blumen?';

  @override
  String get giftSentenceOccasionTitle => 'Was möchten Sie sagen?';

  @override
  String get giftSentenceCityTitle => 'Wohin sollen sie gehen?';

  @override
  String get giftSentenceWhenTitle => 'Wann sollen sie ankommen?';

  @override
  String get giftSentenceShow => 'Blumen ansehen';

  @override
  String get giftSentenceKept =>
      'Ihre Antworten füllen die Bestellung für Sie aus.';

  @override
  String get giftPhraseLove => 'ich liebe dich';

  @override
  String get giftPhraseBirthday => 'alles Gute zum Geburtstag';

  @override
  String get giftPhraseAnniversary => 'alles Gute zum Jahrestag';

  @override
  String get giftPhraseCongratulations => 'herzlichen Glückwunsch';

  @override
  String get giftPhraseBaby => 'willkommen, kleiner Schatz';

  @override
  String get giftPhraseGetWell => 'gute Besserung';

  @override
  String get giftPhraseThanks => 'danke';

  @override
  String get giftPhraseSorry => 'es tut mir leid';

  @override
  String get giftPhraseSympathy => 'ich bin bei dir';

  @override
  String get giftPhraseEid => 'Eid Mubarak';

  @override
  String get giftPhraseMothers => 'alles Liebe zum Muttertag';

  @override
  String giftCardWrites(String name) {
    return 'Eine Karte für $name';
  }

  @override
  String get giftCardSomeone => 'jemand Besonderen';

  @override
  String get giftCardUse => 'Diese Karte nehmen';

  @override
  String get giftCardAnother => 'Anderer Text';

  @override
  String get giftCardKept => 'Für Ihre Bestellung gemerkt';

  @override
  String get showcaseTurnHint => 'Drehen Sie die Blume: jedes Blatt ein Strauß';

  @override
  String get flowerRed => 'Rot';

  @override
  String get flowerPink => 'Rosa';

  @override
  String get flowerOrange => 'Orange';

  @override
  String get flowerYellow => 'Gelb';

  @override
  String get flowerWhite => 'Weiß';

  @override
  String get flowerPurple => 'Lila';

  @override
  String get flowerBlue => 'Blau';

  @override
  String giftClock(int hours, int minutes) {
    return 'Noch $hours Std. $minutes Min. für die Lieferung heute';
  }

  @override
  String flowerStems(int count) {
    return '$count Stiele';
  }

  @override
  String flowerEach(String price) {
    return '$price pro Stiel';
  }

  @override
  String get flowerShopTitle => 'Alle Sträuße';

  @override
  String get flowerViewCards => 'Karten';

  @override
  String get flowerViewIndex => 'Index';

  @override
  String get realtyTabHome => 'Entdecken';

  @override
  String get realtyTabMine => 'Mein Zuhause';

  @override
  String get realtyProjects => 'Projekte';

  @override
  String get realtyProperties => 'Immobilien';

  @override
  String realtyFrom(String price) {
    return 'Ab $price';
  }

  @override
  String get realtyAskPrice => 'Preis auf Anfrage';

  @override
  String get realtyForSale => 'Zu verkaufen';

  @override
  String get realtyForRent => 'Zu vermieten';

  @override
  String get realtyReadyNow => 'Bezugsfertig';

  @override
  String realtyHandover(String date) {
    return 'Übergabe $date';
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
    return '$floor. Etage';
  }

  @override
  String get realtyGround => 'Erdgeschoss';

  @override
  String realtyUnit(String code) {
    return 'Wohnung $code';
  }

  @override
  String get realtyAvailable => 'Verfügbar';

  @override
  String get realtyReserved => 'Reserviert';

  @override
  String get realtySold => 'Verkauft';

  @override
  String get realtySeeProject => 'Projekt entdecken';

  @override
  String get realtyPickFloor => 'Tippen Sie auf eine Etage';

  @override
  String get realtyModels => 'Wohnungstypen';

  @override
  String get realtyFeatures => 'Ausstattung';

  @override
  String get realtyAbout => 'Beschreibung';

  @override
  String get realtyLocation => 'Lage';

  @override
  String get realtyOpenMap => 'Karte öffnen';

  @override
  String get realtyFloorPlan => 'Grundriss';

  @override
  String get realtyTour => 'Rundgang starten';

  @override
  String get realtyTourHint => 'Ziehen, um sich umzusehen';

  @override
  String get realtyVideo => 'Video ansehen';

  @override
  String get realtyInstalments => 'Ihre Raten';

  @override
  String get realtyDown => 'Anzahlung';

  @override
  String realtyOverYears(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Über $count Jahre',
      one: 'Über $count Jahr',
    );
    return '$_temp0';
  }

  @override
  String get realtyEvery1 => 'pro Monat';

  @override
  String get realtyEvery3 => 'alle 3 Monate';

  @override
  String get realtyEvery6 => 'alle 6 Monate';

  @override
  String get realtyEvery12 => 'pro Jahr';

  @override
  String get realtyPlanNote =>
      'Anzahlung und Raten ergeben zusammen den Preis.';

  @override
  String get realtyBookVisit => 'Besichtigung buchen';

  @override
  String get realtyAsk => 'Frage stellen';

  @override
  String get realtyAskHint => 'Was möchten Sie wissen?';

  @override
  String get realtySend => 'Senden';

  @override
  String get realtyAsked => 'Gesendet. Das Büro meldet sich bei Ihnen.';

  @override
  String get realtyChooseDay => 'Tag wählen';

  @override
  String get realtyChooseTime => 'Uhrzeit wählen';

  @override
  String get realtyNote => 'Noch etwas? (optional)';

  @override
  String get realtyVisitBooked => 'Besichtigung gebucht';

  @override
  String get realtyVisitBookedText => 'Das Büro bestätigt sie in Kürze.';

  @override
  String get realtyNoSlots =>
      'Derzeit keine freien Termine. Bitte kontaktieren Sie das Büro.';

  @override
  String get realtyCall => 'Anrufen';

  @override
  String get realtySearchHint => 'Projekt, Lage oder Nummer';

  @override
  String get realtyAny => 'Alle';

  @override
  String get realtyBudget => 'Budget';

  @override
  String realtyUpTo(String price) {
    return 'Bis $price';
  }

  @override
  String get realtyKind => 'Art';

  @override
  String get realtyBedroomsLabel => 'Schlafzimmer';

  @override
  String get realtyBathroomsLabel => 'Badezimmer';

  @override
  String get realtyAreaLabel => 'Fläche';

  @override
  String get realtyPriceLabel => 'Preis';

  @override
  String get realtyFloorLabel => 'Etage';

  @override
  String realtyAtLeast(int count) {
    return '$count+';
  }

  @override
  String realtyShowHomes(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count Wohnungen zeigen',
      one: '$count Wohnung zeigen',
      zero: 'Keine Wohnungen',
    );
    return '$_temp0';
  }

  @override
  String realtyAvailableCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count Wohnungen frei',
      one: '$count Wohnung frei',
      zero: 'Alle vergeben',
    );
    return '$_temp0';
  }

  @override
  String realtyBedrooms(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count Schlafzimmer',
    );
    return '$_temp0';
  }

  @override
  String get realtyClear => 'Zurücksetzen';

  @override
  String get realtyFilters => 'Filtern';

  @override
  String get realtySortArea => 'Größte zuerst';

  @override
  String get realtyNothing => 'Keine Treffer';

  @override
  String get realtyNothingText =>
      'Ändern Sie die Suche oder fragen Sie das Büro.';

  @override
  String get realtySavedEmpty => 'Noch nichts gespeichert';

  @override
  String get realtySavedEmptyText =>
      'Tippen Sie auf das Herz, um Wohnungen zu merken und zu vergleichen.';

  @override
  String get realtyCompare => 'Vergleichen';

  @override
  String get realtyCompareText => 'Wählen Sie zwei oder drei Wohnungen.';

  @override
  String get realtySave => 'Merken';

  @override
  String get realtyUnsave => 'Nicht mehr merken';

  @override
  String get realtyVisits => 'Meine Besichtigungen';

  @override
  String get realtyVisitRequested => 'Wartet auf Bestätigung';

  @override
  String get realtyVisitConfirmed => 'Bestätigt';

  @override
  String get realtyVisitDone => 'Besichtigt';

  @override
  String get realtyVisitMissed => 'Verpasst';

  @override
  String get realtyVisitCancelled => 'Storniert';

  @override
  String get realtyCancelVisit => 'Besichtigung absagen';

  @override
  String get realtyCancelVisitSure => 'Diese Besichtigung absagen?';

  @override
  String realtyContract(String number) {
    return 'Vertrag $number';
  }

  @override
  String get realtyContractRead => 'Lesen und zustimmen';

  @override
  String get realtyPaid => 'Bezahlt';

  @override
  String get realtyLeft => 'Offen';

  @override
  String realtyNextPayment(String amount, String date) {
    return 'Nächste Zahlung: $amount, $date';
  }

  @override
  String get realtyLate => 'Überfällig';

  @override
  String get realtyPayments => 'Zahlungen';

  @override
  String realtyInstalmentN(String n) {
    return 'Rate $n';
  }

  @override
  String get realtyTerms => 'Bedingungen';

  @override
  String get realtyAgree => 'Ich habe den Vertrag gelesen und stimme zu.';

  @override
  String get realtyFullName => 'Ihr vollständiger Name';

  @override
  String get realtySign => 'Zustimmen und unterschreiben';

  @override
  String realtySigned(String date, String name) {
    return 'Unterschrieben von $name, $date';
  }

  @override
  String get realtySignedDone =>
      'Unterschrieben. Glückwunsch zum neuen Zuhause!';

  @override
  String get realtyMineEmpty =>
      'Hier finden Sie Besichtigungen und Ihren Vertrag';

  @override
  String get realtySignInText =>
      'Melden Sie sich an, um Besichtigungen, Vertrag und Zahlungen zu verfolgen.';

  @override
  String get realtyNoProjects => 'Die ersten Projekte kommen bald';

  @override
  String get realtyOffice => 'Kontakt';

  @override
  String get hsTabHome => 'Dienste';

  @override
  String get hsTabOrders => 'Meine Anfragen';

  @override
  String get hsTabWork => 'Meine Arbeit';

  @override
  String get hsYourAddress => 'Ihre Adresse';

  @override
  String get hsSetAddress => 'Adresse festlegen';

  @override
  String get hsChangeAddress => 'Adresse ändern';

  @override
  String hsNearestJob(String job) {
    return '$job in Ihrer Nähe';
  }

  @override
  String get hsNearYou => 'In Ihrer Nähe';

  @override
  String get hsTopRated => 'Am besten bewertet';

  @override
  String get hsNew => 'Neu';

  @override
  String hsMeters(String m) {
    return '$m m';
  }

  @override
  String get hsAway => 'entfernt';

  @override
  String get hsNotServed => 'An dieser Adresse arbeiten wir noch nicht.';

  @override
  String get hsNobodyNear =>
      'Gerade ist niemand in der Nähe dieser Adresse frei.';

  @override
  String get hsConfirmAddress => 'Adresse bestätigen';

  @override
  String get hsMoveMap => 'Karte bis zu Ihrer Tür ziehen';

  @override
  String get hsSearchStreet => 'Straße suchen';

  @override
  String get hsNoStreet => 'Kein Ort mit diesem Namen';

  @override
  String get hsDoor => 'Etage, Wohnung oder Hinweis';

  @override
  String get hsWhatProblem => 'Was ist das Problem?';

  @override
  String get hsWhichService => 'Was brauchen Sie?';

  @override
  String get hsOtherProblem => 'Etwas anderes';

  @override
  String get hsDescribe => 'Beschreiben Sie es kurz';

  @override
  String get hsSend => 'Anfrage senden';

  @override
  String get hsAddPhoto => 'Foto hinzufügen';

  @override
  String get hsCamera => 'Foto aufnehmen';

  @override
  String get hsGallery => 'Aus Fotos wählen';

  @override
  String get hsNow => 'Jetzt';

  @override
  String get hsWhen => 'Wann?';

  @override
  String get hsDayOver =>
      'Heute ist nichts mehr frei. Wählen Sie einen anderen Tag.';

  @override
  String hsFirstTo(String name) {
    return '$name bekommt sie zuerst';
  }

  @override
  String get hsCash => 'Bar';

  @override
  String get hsCard => 'Karte';

  @override
  String hsAskFor(String name) {
    return '$name anfragen';
  }

  @override
  String get hsWorks => 'Foto einer früheren Arbeit';

  @override
  String hsRatings(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count Bewertungen',
      one: 'Bewertung',
      zero: 'noch keine Bewertung',
    );
    return '$_temp0';
  }

  @override
  String hsJobs(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Aufträge',
      one: 'Auftrag',
    );
    return '$_temp0';
  }

  @override
  String hsPrices(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Angebote',
      one: 'Angebot',
    );
    return '$_temp0';
  }

  @override
  String get hsAsking =>
      'Wir haben die Nächsten gefragt. Ihre Preise erscheinen hier.';

  @override
  String hsUntil(String time) {
    return 'Preise kommen bis $time';
  }

  @override
  String get hsTagNearest => 'Am nächsten';

  @override
  String get hsTagCheapest => 'Niedrigster Preis';

  @override
  String get hsTagRated => 'Am besten bewertet';

  @override
  String hsChoosePrice(String price) {
    return '$price wählen';
  }

  @override
  String get hsArrival => 'Kommt in';

  @override
  String get hsWarranty => 'Garantie';

  @override
  String get hsPaying => 'Zahlung danach';

  @override
  String hsDays(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count Tage',
      one: '1 Tag',
    );
    return '$_temp0';
  }

  @override
  String hsMinutes(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Minuten',
      one: 'Minute',
    );
    return '$_temp0';
  }

  @override
  String get hsCancelRequest => 'Anfrage stornieren';

  @override
  String get hsCancelSure => 'Diese Anfrage stornieren?';

  @override
  String get hsWaitingPrices => 'Wartet auf Preise';

  @override
  String hsChosen(String name) {
    return '$name macht sich bereit';
  }

  @override
  String hsOnTheWay(String name) {
    return '$name ist unterwegs';
  }

  @override
  String hsArrived(String name) {
    return '$name steht vor der Tür';
  }

  @override
  String hsWorking(String name) {
    return '$name arbeitet';
  }

  @override
  String get hsDone => 'Erledigt';

  @override
  String get hsCancelled => 'Storniert';

  @override
  String get hsExpired => 'Niemand hat rechtzeitig geantwortet';

  @override
  String get hsAskAgain => 'Erneut anfragen';

  @override
  String get hsMessage => 'Nachricht';

  @override
  String get hsMessages => 'Nachrichten';

  @override
  String get hsMessagesEmpty =>
      'Schreiben Sie, was hilft: Eingang, Parkplatz, Etage.';

  @override
  String get hsMessagesClosed =>
      'Der Auftrag ist beendet, die Unterhaltung ist geschlossen.';

  @override
  String get hsWrite => 'Nachricht schreiben';

  @override
  String hsHowWas(String name) {
    return 'Wie war $name?';
  }

  @override
  String get hsRateHint => 'Noch etwas? (optional)';

  @override
  String get hsSendRating => 'Bewertung senden';

  @override
  String get hsThanks => 'Danke';

  @override
  String hsPayNow(String price) {
    return '$price bezahlen';
  }

  @override
  String get hsPaid => 'Bezahlt';

  @override
  String get hsNotPaid => 'Noch nicht bezahlt';

  @override
  String hsWarrantyUntil(String date) {
    return 'Garantie bis $date';
  }

  @override
  String get hsWarrantyOver => 'Die Garantie ist abgelaufen';

  @override
  String get hsWarrantyJob => 'Kostenlos, mit Garantie';

  @override
  String get hsRepairAgain => 'Kostenlos nachbessern';

  @override
  String get hsRepairHint => 'Was ist wieder passiert?';

  @override
  String get hsComplain => 'Beschwerde einreichen';

  @override
  String get hsComplainHint => 'Erzählen Sie der Firma, was passiert ist';

  @override
  String get hsComplaintSent => 'Die Firma hat Ihre Beschwerde';

  @override
  String get hsComplaintOpen => 'Ihre Beschwerde wird geprüft';

  @override
  String get hsComplaintReply => 'Antwort der Firma';

  @override
  String get hsCallCompany => 'Firma anrufen';

  @override
  String get hsOrdersEmpty => 'Ihre Anfragen stehen hier, mit ihrer Garantie.';

  @override
  String get hsWorkWithUs => 'Arbeiten Sie mit uns';

  @override
  String get hsJoinTitle => 'Arbeit in Ihrer Nähe';

  @override
  String get hsJoinText =>
      'Menschen in Ihrer Nähe fragen an, Sie senden Ihren Preis und bestimmen, wie weit Sie fahren.';

  @override
  String get hsJoin => 'Bewerben';

  @override
  String get hsJoinAgain => 'Erneut bewerben';

  @override
  String get hsJoinClosed => 'Zurzeit nehmen wir niemanden auf';

  @override
  String get hsJoinClosedText =>
      'Rufen Sie die Firma an, wenn Sie schon für sie arbeiten.';

  @override
  String get hsWaiting => 'Wir prüfen Ihre Unterlagen';

  @override
  String get hsWaitingText =>
      'Sie erhalten eine Mitteilung, sobald Sie anfangen können.';

  @override
  String get hsRefused => 'Ihre Bewerbung wurde nicht angenommen';

  @override
  String get hsRefusedText =>
      'Sie können Ihre Angaben ändern und sich erneut bewerben.';

  @override
  String get hsPaused => 'Ihr Konto ist pausiert';

  @override
  String get hsPausedText =>
      'Die Firma hat es pausiert. Rufen Sie an, um den Grund zu erfahren.';

  @override
  String get hsOnline => 'Nehme Anfragen an';

  @override
  String get hsOffline => 'Aus';

  @override
  String get hsNoneNear => 'Gerade keine Anfragen in der Nähe';

  @override
  String get hsNoneNearText => 'Bei der nächsten erhalten Sie eine Mitteilung.';

  @override
  String get hsYouAreOff => 'Sie sind offline';

  @override
  String get hsYouAreOffText =>
      'Schalten Sie es oben ein, dann kommen die Anfragen hierher.';

  @override
  String get hsWorkArea => 'Ihr Arbeitsgebiet';

  @override
  String get hsMoveMapWork => 'Karte zu Ihrem Startort ziehen';

  @override
  String get hsChooseOnMap => 'Auf der Karte wählen';

  @override
  String get hsOnMap => 'Auf der Karte';

  @override
  String get hsMyPage => 'Ihre Seite';

  @override
  String get hsAskedForYou => 'Hat nach Ihnen gefragt';

  @override
  String get hsSendPrice => 'Preis senden';

  @override
  String get hsChangePrice => 'Preis ändern';

  @override
  String get hsYourPrice => 'Ihr Preis';

  @override
  String hsYourPriceIs(String price) {
    return 'Ihr Preis: $price';
  }

  @override
  String get hsPriceSent => 'Der Kunde hat Ihren Preis';

  @override
  String get hsOfferNote => 'Ein Wort an den Kunden (optional)';

  @override
  String get hsNone => 'Keine';

  @override
  String get hsPass => 'Nichts für mich';

  @override
  String get hsWithdraw => 'Preis zurückziehen';

  @override
  String get hsGo => 'Ich bin unterwegs';

  @override
  String get hsIAmThere => 'Ich bin da';

  @override
  String get hsStart => 'Arbeit beginnen';

  @override
  String get hsStepDone => 'Die Arbeit ist fertig';

  @override
  String get hsFinishSure => 'Ist die Arbeit fertig?';

  @override
  String hsCollect(String price) {
    return '$price bar kassieren';
  }

  @override
  String get hsCollected => 'Erhalten, die Arbeit ist fertig';

  @override
  String get hsGiveBack => 'Ich kann den Auftrag nicht machen';

  @override
  String get hsGiveBackSure =>
      'Auftrag zurückgeben? Der Kunde wird informiert.';

  @override
  String get hsDirections => 'Route';

  @override
  String get hsStepNew => 'Neu';

  @override
  String get hsStepWay => 'Unterwegs';

  @override
  String get hsStepThere => 'Vor Ort';

  @override
  String get hsStepWorking => 'In Arbeit';

  @override
  String get hsYours => 'Ihr Anteil an diesem Auftrag';

  @override
  String get hsNotRated => 'Der Kunde hat noch nicht bewertet';

  @override
  String get hsYourPhoto => 'Ihr Foto';

  @override
  String get hsYourName => 'Ihr Name';

  @override
  String get hsWhatYouDo => 'Was machen Sie?';

  @override
  String get hsPapers => 'Ihre Unterlagen';

  @override
  String get hsPapersText =>
      'Nur die Firma sieht sie, um Ihre Identität zu prüfen.';

  @override
  String get hsAboutYou => 'Über Sie';

  @override
  String get hsAboutYouHint =>
      'Ihre Berufsjahre und was Sie am besten können (optional)';

  @override
  String get hsSendApplication => 'Bewerbung senden';

  @override
  String get hsYourWorks => 'Ihre Arbeiten in Fotos';

  @override
  String get hsSaid => 'Was Kunden sagen';

  @override
  String get hsJobsTitle => 'Meine Aufträge';

  @override
  String get hsNoJobs =>
      'Nichts geplant. Die Aufträge Ihrer Kunden stehen hier.';

  @override
  String get hsPastJobs => 'Frühere';

  @override
  String get hsEarnings => 'Einnahmen';

  @override
  String get hsOwedToYou => 'Die Firma schuldet Ihnen';

  @override
  String get hsOwedText => 'Ihr Anteil an den per Karte bezahlten Aufträgen.';

  @override
  String get hsYouOwe => 'Sie schulden der Firma';

  @override
  String get hsYouOweText => 'Ihr Anteil am Bargeld, das Sie kassiert haben.';

  @override
  String get hsToday => 'Heute';

  @override
  String get hsWeek => '7 Tage';

  @override
  String get hsMonth => '30 Tage';

  @override
  String get hsRowJob => 'Auftrag per Karte bezahlt';

  @override
  String get hsRowShare => 'Anteil der Firma an einem Barauftrag';

  @override
  String get hsRowPaid => 'An Sie gezahlt';

  @override
  String get hsRowGiven => 'Sie haben an die Firma gezahlt';

  @override
  String get hsRowOther => 'Korrektur der Firma';
}
