// ignore: unused_import
import 'package:intl/intl.dart' as intl;

import 'app_localizations.dart';

// ignore_for_file: type=lint

/// The translations for English (`en`).
class AppLocalizationsEn extends AppLocalizations {
  AppLocalizationsEn([String locale = 'en']) : super(locale);

  @override
  String get languageName => 'English';

  @override
  String get tabHome => 'Home';

  @override
  String get tabCourses => 'Courses';

  @override
  String get tabMyCourses => 'My courses';

  @override
  String get tabAccount => 'Account';

  @override
  String get tabShop => 'Shop';

  @override
  String get tabCart => 'Cart';

  @override
  String get tabBook => 'Book';

  @override
  String get tabAppointments => 'Appointments';

  @override
  String get tabFavorites => 'Favorites';

  @override
  String get tabMessages => 'Messages';

  @override
  String get loadingPage => 'Loading page';

  @override
  String get pageEmptyTitle => 'Nothing here yet';

  @override
  String get playVideo => 'Play video';

  @override
  String get savedItem => 'Saved';

  @override
  String itemCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count items',
      one: '1 item',
    );
    return '$_temp0';
  }

  @override
  String get searchListingsHint => 'Place or reference';

  @override
  String get filters => 'Filters';

  @override
  String filtersActive(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Filters, $count active',
      one: 'Filters, 1 active',
    );
    return '$_temp0';
  }

  @override
  String sortBy(String order) {
    return 'Sort: $order';
  }

  @override
  String get sortNewest => 'Newest';

  @override
  String get sortPriceLowHigh => 'Price: low to high';

  @override
  String get sortPriceHighLow => 'Price: high to low';

  @override
  String get sortLargest => 'Largest first';

  @override
  String get filterAll => 'All';

  @override
  String get filterAny => 'Any';

  @override
  String get forSale => 'For sale';

  @override
  String get forRent => 'For rent';

  @override
  String get featured => 'Featured';

  @override
  String get negotiable => 'Negotiable';

  @override
  String pricePerMonth(String price) {
    return '$price / month';
  }

  @override
  String pricePerYear(String price) {
    return '$price / year';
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
      other: '$count bedrooms',
      one: '1 bedroom',
    );
    return '$_temp0';
  }

  @override
  String bathroomsCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count bathrooms',
      one: '1 bathroom',
    );
    return '$_temp0';
  }

  @override
  String get loadingListings => 'Loading listings';

  @override
  String get loadingMoreListings => 'Loading more listings';

  @override
  String get noListingsTitle => 'No listings found';

  @override
  String get noListingsMessage => 'Try other words or fewer filters.';

  @override
  String get propertyType => 'Property type';

  @override
  String get city => 'City';

  @override
  String get district => 'District';

  @override
  String get priceRange => 'Price';

  @override
  String get areaRange => 'Area';

  @override
  String get bedrooms => 'Bedrooms';

  @override
  String get bathrooms => 'Bathrooms';

  @override
  String get minimum => 'Min';

  @override
  String get maximum => 'Max';

  @override
  String get reset => 'Reset';

  @override
  String get showResults => 'Show results';

  @override
  String get loadingListing => 'Loading listing';

  @override
  String listingReference(String reference) {
    return 'Ref. $reference';
  }

  @override
  String get keyFacts => 'Key facts';

  @override
  String get factArea => 'Area';

  @override
  String get factFloor => 'Floor';

  @override
  String get factYearBuilt => 'Year built';

  @override
  String get factFurnished => 'Furnished';

  @override
  String get yes => 'Yes';

  @override
  String get no => 'No';

  @override
  String get features => 'Features';

  @override
  String get description => 'Description';

  @override
  String get watchVideo => 'Watch the video';

  @override
  String get location => 'Location';

  @override
  String get openInMaps => 'Open in maps';

  @override
  String get contactOffice => 'Contact the office';

  @override
  String get call => 'Call';

  @override
  String get whatsapp => 'WhatsApp';

  @override
  String get email => 'Email';

  @override
  String get similarListings => 'Similar listings';

  @override
  String get messageOffice => 'Message the office';

  @override
  String inquiryTemplate(String title) {
    return 'Hello, I am interested in \"$title\". Is it still available?';
  }

  @override
  String get writeMessage => 'Write a message';

  @override
  String get send => 'Send';

  @override
  String photoOf(int index, int total) {
    return 'Photo $index of $total';
  }

  @override
  String get saveToFavorites => 'Save to favorites';

  @override
  String get removeFromFavorites => 'Remove from favorites';

  @override
  String get loadingFavorites => 'Loading favorites';

  @override
  String get noFavoritesTitle => 'No favorites yet';

  @override
  String get noFavoritesMessage =>
      'Tap the heart on a listing to save it here.';

  @override
  String get browseListings => 'Browse listings';

  @override
  String get favoritesSignInTitle => 'Save the homes you like';

  @override
  String get favoritesSignInMessage =>
      'Sign in to keep your favorites on all your devices.';

  @override
  String get messagesSignInTitle => 'Talk to the office';

  @override
  String get messagesSignInMessage =>
      'Sign in to message the office about a listing.';

  @override
  String get signIn => 'Sign in';

  @override
  String get loadingMessages => 'Loading messages';

  @override
  String get noMessagesTitle => 'No messages yet';

  @override
  String get noMessagesMessage =>
      'Questions you send about a listing show up here.';

  @override
  String unreadMessages(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count unread messages',
      one: '1 unread message',
    );
    return '$_temp0';
  }

  @override
  String messageFromYou(String text) {
    return 'You: $text';
  }

  @override
  String messageFromOffice(String text) {
    return 'Office: $text';
  }

  @override
  String get conversationClosed => 'This conversation is closed.';

  @override
  String get progress => 'Progress';

  @override
  String get seeAll => 'See all';

  @override
  String get loading => 'Loading';

  @override
  String get offlineTitle => 'You\'re offline';

  @override
  String get errorTitle => 'Something went wrong';

  @override
  String get tryAgain => 'Try again';

  @override
  String get cancel => 'Cancel';

  @override
  String durationMinutes(int minutes) {
    return '$minutes min';
  }

  @override
  String durationHours(int hours) {
    return '$hours h';
  }

  @override
  String durationHoursMinutes(int hours, int minutes) {
    return '$hours h $minutes min';
  }

  @override
  String get back => 'Back';

  @override
  String tabPosition(String label, int index, int count) {
    return '$label, tab $index of $count';
  }

  @override
  String get mainNavigation => 'Main navigation';

  @override
  String get sideMenuOpen => 'Open the menu';

  @override
  String tabWithCount(String label, int count) {
    return '$label, $count';
  }

  @override
  String get maintenanceTitle => 'We\'ll be right back';

  @override
  String maintenanceMessage(String name) {
    return '$name is being updated. Please try again in a little while.';
  }

  @override
  String get updateRequiredTitle => 'Update required';

  @override
  String updateRequiredMessage(String name) {
    return 'A new version of $name is available. Update the app to keep learning.';
  }

  @override
  String updateRequiredMessageApp(String name) {
    return 'A new version of $name is available. Update the app to keep using it.';
  }

  @override
  String get updateNow => 'Update now';

  @override
  String get updateRecommendedTitle => 'A new version is ready';

  @override
  String updateRecommendedMessage(String name) {
    return 'A newer version of $name is on the store. Update now, or carry on and update later.';
  }

  @override
  String appPausedTitle(String name) {
    return '$name is paused';
  }

  @override
  String appPausedMessage(String name) {
    return 'The owner of $name can bring it back. Contact them to find out more, or try again later.';
  }

  @override
  String get trialEndedTitle => 'The free trial has ended';

  @override
  String trialEndedMessage(String name) {
    return '$name works again as soon as its owner chooses a plan and pays for it.';
  }

  @override
  String get trialEndedChoose => 'Choose a plan';

  @override
  String contactOwner(String name) {
    return 'Contact $name';
  }

  @override
  String membersClosedTitle(String name) {
    return '$name isn\'t taking new members right now';
  }

  @override
  String membersClosedMessage(String name) {
    return 'Contact $name to ask about joining. If you already have an account, sign in with the number you used before.';
  }

  @override
  String get connectionTitle => 'We couldn\'t connect';

  @override
  String get done => 'Done';

  @override
  String get close => 'Close';

  @override
  String get videoQualityAuto => 'Auto';

  @override
  String get errorTimeout =>
      'The connection timed out. Check your internet and try again.';

  @override
  String get errorCancelled => 'The request was cancelled.';

  @override
  String get errorNetwork =>
      'We couldn\'t connect. Check your internet and try again.';

  @override
  String get error401 => 'Your session has ended. Please sign in again.';

  @override
  String get error403 => 'You don\'t have access to this.';

  @override
  String get error404 => 'We couldn\'t find what you were looking for.';

  @override
  String get error429 =>
      'Too many attempts. Please wait a moment and try again.';

  @override
  String get error503 =>
      'The app is unavailable right now. Please try again later.';

  @override
  String get errorGeneric => 'Something went wrong. Please try again.';

  @override
  String get errorInvalidResponse =>
      'The app received a response it couldn\'t read.';

  @override
  String get errorPurchaseNotAllowed =>
      'This course isn\'t available on your account yet.';

  @override
  String get free => 'Free';

  @override
  String get questionSingleChoice => 'Single choice';

  @override
  String get questionMultipleChoice => 'Multiple choice';

  @override
  String get questionTrueFalse => 'True or false';

  @override
  String get questionShortAnswer => 'Short answer';

  @override
  String get questionOpenEnded => 'Open answer';

  @override
  String get questionFillInBlank => 'Fill in the blank';

  @override
  String get questionOrdering => 'Ordering';

  @override
  String get questionMatching => 'Matching';

  @override
  String get questionImageAnswer => 'Image answer';

  @override
  String get questionOther => 'Question';

  @override
  String get attemptPassed => 'Passed';

  @override
  String get attemptFailed => 'Not passed';

  @override
  String get attemptPendingReview => 'Waiting for review';

  @override
  String countryName(String code) {
    String _temp0 = intl.Intl.selectLogic(code, {
      'AF': 'Afghanistan',
      'AL': 'Albania',
      'DZ': 'Algeria',
      'AR': 'Argentina',
      'AU': 'Australia',
      'AT': 'Austria',
      'AZ': 'Azerbaijan',
      'BH': 'Bahrain',
      'BD': 'Bangladesh',
      'BE': 'Belgium',
      'BA': 'Bosnia and Herzegovina',
      'BR': 'Brazil',
      'BG': 'Bulgaria',
      'CA': 'Canada',
      'CN': 'China',
      'HR': 'Croatia',
      'CY': 'Cyprus',
      'CZ': 'Czechia',
      'DK': 'Denmark',
      'EG': 'Egypt',
      'FI': 'Finland',
      'FR': 'France',
      'GE': 'Georgia',
      'DE': 'Germany',
      'GR': 'Greece',
      'HU': 'Hungary',
      'IN': 'India',
      'ID': 'Indonesia',
      'IR': 'Iran',
      'IQ': 'Iraq',
      'IE': 'Ireland',
      'IT': 'Italy',
      'JP': 'Japan',
      'JO': 'Jordan',
      'KZ': 'Kazakhstan',
      'KE': 'Kenya',
      'XK': 'Kosovo',
      'KW': 'Kuwait',
      'KG': 'Kyrgyzstan',
      'LB': 'Lebanon',
      'LY': 'Libya',
      'MY': 'Malaysia',
      'MX': 'Mexico',
      'MA': 'Morocco',
      'NL': 'Netherlands',
      'NZ': 'New Zealand',
      'NG': 'Nigeria',
      'MK': 'North Macedonia',
      'NO': 'Norway',
      'OM': 'Oman',
      'PK': 'Pakistan',
      'PS': 'Palestine',
      'PH': 'Philippines',
      'PL': 'Poland',
      'PT': 'Portugal',
      'QA': 'Qatar',
      'RO': 'Romania',
      'RU': 'Russia',
      'SA': 'Saudi Arabia',
      'RS': 'Serbia',
      'SG': 'Singapore',
      'SO': 'Somalia',
      'ZA': 'South Africa',
      'KR': 'South Korea',
      'ES': 'Spain',
      'SD': 'Sudan',
      'SE': 'Sweden',
      'CH': 'Switzerland',
      'SY': 'Syria',
      'TN': 'Tunisia',
      'TR': 'Turkey',
      'TM': 'Turkmenistan',
      'UA': 'Ukraine',
      'AE': 'United Arab Emirates',
      'GB': 'United Kingdom',
      'US': 'United States',
      'UZ': 'Uzbekistan',
      'YE': 'Yemen',
      'other': '$code',
    });
    return '$_temp0';
  }

  @override
  String get pageNotFound => 'This page doesn\'t exist';

  @override
  String get goHome => 'Go home';

  @override
  String get profileSaved => 'Profile saved';

  @override
  String get editProfile => 'Edit profile';

  @override
  String get save => 'Save';

  @override
  String get fullName => 'Full name';

  @override
  String get enterName => 'Enter your name.';

  @override
  String get emailOptional => 'Email (optional)';

  @override
  String get enterValidEmail => 'Enter a valid email address.';

  @override
  String get enterEmail => 'Enter your email.';

  @override
  String get enterCity => 'Enter your city.';

  @override
  String get cityOptional => 'City (optional)';

  @override
  String get mobileNumber => 'Mobile number';

  @override
  String get mobileNumberLocked =>
      'Your mobile number is how you sign in, so it can’t be changed here.';

  @override
  String signOutDeviceTitle(String device) {
    return 'Sign out $device?';
  }

  @override
  String get signOutDeviceMessage =>
      'That device will need a verification code to sign in again.';

  @override
  String get signOut => 'Sign out';

  @override
  String signOutDevice(String device) {
    return 'Sign out $device';
  }

  @override
  String get registeredDevices => 'Registered devices';

  @override
  String deviceLimit(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'You can use $count devices with this account.',
      one: 'You can use 1 device with this account.',
    );
    return '$_temp0';
  }

  @override
  String get deviceNoLimit =>
      'You can use this account on as many devices as you like.';

  @override
  String devicesCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count devices',
      one: '1 device',
    );
    return '$_temp0';
  }

  @override
  String thisDevice(String device) {
    return '$device (this device)';
  }

  @override
  String lastUsed(String date) {
    return 'Last used $date';
  }

  @override
  String get myCertificates => 'My certificates';

  @override
  String get noCertificatesTitle => 'No certificates yet';

  @override
  String get noCertificatesMessage =>
      'Complete a course to earn its certificate.';

  @override
  String get noQuizResultsTitle => 'No quiz results yet';

  @override
  String get noQuizResultsMessage => 'Your quiz scores will show up here.';

  @override
  String get quizResults => 'Quiz results';

  @override
  String get justNow => 'Just now';

  @override
  String minutesAgo(int minutes) {
    return '$minutes min ago';
  }

  @override
  String hoursAgo(int hours) {
    return '$hours h ago';
  }

  @override
  String get yesterday => 'Yesterday';

  @override
  String daysAgo(int days) {
    return '$days days ago';
  }

  @override
  String get noNotificationsTitle => 'No notifications yet';

  @override
  String get noNotificationsMessage =>
      'New lessons, announcements and answers to your questions will show up here.';

  @override
  String get noNotificationsMessageStore =>
      'Updates on your orders, offers and news from the shop will show up here.';

  @override
  String get noNotificationsMessageFlowers =>
      'Updates on your orders and their delivery, offers and news from the shop will show up here.';

  @override
  String get noNotificationsMessageFood =>
      'Updates on your orders, offers and news will show up here.';

  @override
  String get noNotificationsMessageBookings =>
      'Booking confirmations, reminders and news will show up here.';

  @override
  String get noNotificationsMessageListings =>
      'Replies to your enquiries, new listings and news will show up here.';

  @override
  String get noNotificationsMessageNews =>
      'Breaking news and new articles will show up here.';

  @override
  String get noNotificationsMessageEvents =>
      'Ticket updates, event reminders and news will show up here.';

  @override
  String get noNotificationsMessageDonations =>
      'Campaign updates and news will show up here.';

  @override
  String get noNotificationsMessageDelivery =>
      'Updates on your shipments and news will show up here.';

  @override
  String get noNotificationsMessageRides =>
      'Updates on your rides, offers and news will show up here.';

  @override
  String get noNotificationsMessageTravel =>
      'Updates on your bookings and trips, offers and news will show up here.';

  @override
  String get noNotificationsMessageSchool =>
      'Announcements, homework, grades and messages from the school will show up here.';

  @override
  String get notifications => 'Notifications';

  @override
  String get unread => 'Unread';

  @override
  String get noOrdersTitle => 'No orders yet';

  @override
  String get noOrdersMessage => 'Your purchases show up here.';

  @override
  String get myOrders => 'My orders';

  @override
  String orderNumber(String number) {
    return 'Order #$number';
  }

  @override
  String lineQuantity(String name, int quantity) {
    return '$name × $quantity';
  }

  @override
  String get logOutTitle => 'Log out?';

  @override
  String get logOutMessage =>
      'You\'ll need a verification code to sign in again.';

  @override
  String get logOut => 'Log out';

  @override
  String get edit => 'Edit';

  @override
  String get giftStepFrom => 'From';

  @override
  String get giftStepFor => 'For';

  @override
  String get giftStepWhen => 'When';

  @override
  String get giftStepMessage => 'Message';

  @override
  String get giftStepPay => 'Pay';

  @override
  String get giftCard => 'The card';

  @override
  String get giftTo => 'To';

  @override
  String get giftFrom => 'From';

  @override
  String get giftSomeone => 'Someone who cares';

  @override
  String get giftArrives => 'Arrives';

  @override
  String get shopping => 'Shopping';

  @override
  String get learning => 'Learning';

  @override
  String get wishlist => 'Wishlist';

  @override
  String get accountAndApp => 'Account & app';

  @override
  String get settings => 'Settings';

  @override
  String get helpAndSupport => 'Help & support';

  @override
  String get privacyPolicy => 'Privacy Policy';

  @override
  String get termsAndConditions => 'Terms & Conditions';

  @override
  String get deleteAccountTitle => 'Delete your account?';

  @override
  String get deleteAccountMessage =>
      'Your account, progress and enrollments will be deleted and every device signed out. This can’t be undone.';

  @override
  String get deleteAccountMessageApp =>
      'Your account and its details will be deleted and every device signed out. This can’t be undone.';

  @override
  String get deleteAccount => 'Delete account';

  @override
  String get accountDeleted => 'Your account was deleted.';

  @override
  String get display => 'Display';

  @override
  String get appearance => 'Appearance';

  @override
  String get themeSystem => 'System';

  @override
  String get themeLight => 'Light';

  @override
  String get themeDark => 'Dark';

  @override
  String get video => 'Video';

  @override
  String get defaultQuality => 'Default quality';

  @override
  String get playbackSpeed => 'Playback speed';

  @override
  String get autoplayNext => 'Autoplay next lesson';

  @override
  String get newsAndOffers => 'News and offers';

  @override
  String get notifyNewLessons => 'New lessons in my courses';

  @override
  String get notifyAnnouncements => 'Instructor announcements';

  @override
  String get notifyDailyReminder => 'Daily study reminder';

  @override
  String get security => 'Security';

  @override
  String devicesUsed(int used, int limit) {
    return '$used of $limit';
  }

  @override
  String version(String version) {
    return 'Version $version';
  }

  @override
  String get language => 'Language';

  @override
  String get notNow => 'Not now';

  @override
  String get welcome => 'Welcome';

  @override
  String get signInIntro =>
      'Sign in with your mobile number and we\'ll send you a verification code.';

  @override
  String chooseCountryCode(String code) {
    return 'Country code $code. Choose country code';
  }

  @override
  String get sendCode => 'Send code';

  @override
  String get signInNewHere =>
      'New here? We\'ll ask for your name after verification and create your account with this number.';

  @override
  String signInRegisteredOnly(String site) {
    return 'Use the mobile number registered with $site.';
  }

  @override
  String tooManyAttemptsSeconds(int seconds) {
    return 'Too many attempts. Try again in $seconds seconds.';
  }

  @override
  String logoOf(String name) {
    return '$name logo';
  }

  @override
  String legalAgreeBoth(String terms, String privacy) {
    return 'By continuing, you agree to the $terms and $privacy';
  }

  @override
  String legalAgreeOne(String document) {
    return 'By continuing, you agree to the $document';
  }

  @override
  String get searchCountry => 'Search country or code';

  @override
  String useCode(String code) {
    return 'Use $code';
  }

  @override
  String get codeExpired => 'This code has expired. Request a new one.';

  @override
  String get noAccountForNumber =>
      'There\'s no account with this number. Please contact the academy.';

  @override
  String get noAccountForNumberApp =>
      'There\'s no account with this number. Please contact us.';

  @override
  String get noAccountForNumberSchool =>
      'There\'s no account with this number. Please contact the school.';

  @override
  String get newCodeSent => 'We sent you a new code.';

  @override
  String get enterCode => 'Enter verification code';

  @override
  String codeSentTo(String number) {
    return 'We sent a code to $number';
  }

  @override
  String get changeNumber => 'Change number';

  @override
  String get signInWithPhone => 'Phone';

  @override
  String get signInWithEmail => 'Email';

  @override
  String get signInMethodLabel => 'Sign in with';

  @override
  String get emailAddress => 'Email address';

  @override
  String get password => 'Password';

  @override
  String get forgotPassword => 'Forgot your password?';

  @override
  String get signInIntroEmail =>
      'Sign in with your email address and we\'ll send you a verification code.';

  @override
  String get signInIntroPassword =>
      'Sign in with the email address and password of your account.';

  @override
  String get signInNewHereEmail =>
      'New here? We\'ll ask for your name after verification and create your account with this email address.';

  @override
  String signInPasswordAccountsOnly(String site) {
    return 'Use the email address and password of your account on $site.';
  }

  @override
  String get changeEmail => 'Change email';

  @override
  String get noAccountForEmail =>
      'There\'s no account with this email address.';

  @override
  String get invalidEmail => 'Enter a valid email address.';

  @override
  String resendCodeIn(String time) {
    return 'You can request a new code in $time';
  }

  @override
  String get sending => 'Sending…';

  @override
  String get sendNewCode => 'Send a new code';

  @override
  String get verifyAndSignIn => 'Verify & sign in';

  @override
  String codeFieldLabel(int length) {
    return 'Verification code, $length digits';
  }

  @override
  String get createYourAccount => 'Create your account';

  @override
  String signupIntro(String site) {
    return 'Your number is verified. Tell us your name to finish joining $site.';
  }

  @override
  String get createAccount => 'Create account';

  @override
  String get loadingHome => 'Loading home';

  @override
  String get goodMorning => 'Good morning';

  @override
  String get goodAfternoon => 'Good afternoon';

  @override
  String get goodEvening => 'Good evening';

  @override
  String get continueLearning => 'Continue learning';

  @override
  String get categories => 'Categories';

  @override
  String get featuredCourses => 'Featured courses';

  @override
  String get latestCourses => 'Latest courses';

  @override
  String notificationsUnread(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Notifications, $count unread',
      one: 'Notifications, 1 unread',
    );
    return '$_temp0';
  }

  @override
  String get announcement => 'Announcement';

  @override
  String get searchForCourse => 'Search for a course';

  @override
  String get welcomeBack => 'Welcome back,';

  @override
  String get whatToLearn => 'What do you want to learn?';

  @override
  String get forYou => 'For you';

  @override
  String get newCourses => 'New';

  @override
  String get learn => 'Learn';

  @override
  String get searchCourses => 'Search courses';

  @override
  String get newCoursesShowHere => 'New courses will show up here.';

  @override
  String get noCoursesYet => 'No courses yet';

  @override
  String courseCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count courses',
      one: '1 course',
    );
    return '$_temp0';
  }

  @override
  String lessonCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count lessons',
      one: '1 lesson',
    );
    return '$_temp0';
  }

  @override
  String questionCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count questions',
      one: '1 question',
    );
    return '$_temp0';
  }

  @override
  String answerCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count answers',
      one: '1 answer',
    );
    return '$_temp0';
  }

  @override
  String ratingCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count ratings',
      one: '1 rating',
    );
    return '$_temp0';
  }

  @override
  String reviewCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count reviews',
      one: '1 review',
    );
    return '$_temp0';
  }

  @override
  String starCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count stars',
      one: '1 star',
    );
    return '$_temp0';
  }

  @override
  String get enrolled => 'Enrolled';

  @override
  String ratedOutOf5(String rating) {
    return 'Rated $rating of 5';
  }

  @override
  String continueCourseLabel(String title, int percent) {
    return 'Continue $title, $percent% complete';
  }

  @override
  String continueCourseNextLabel(String title, int percent, String next) {
    return 'Continue $title, $percent% complete, next: $next';
  }

  @override
  String lessonsDone(int done, int total) {
    return '$done of $total lessons';
  }

  @override
  String get continueAction => 'Continue';

  @override
  String get sortPopular => 'Popular';

  @override
  String get sortAtoZ => 'A to Z';

  @override
  String get allCourses => 'All courses';

  @override
  String get searchCoursesHint => 'Course or instructor name';

  @override
  String get filtersAndSorting => 'Filters and sorting';

  @override
  String get paid => 'Paid';

  @override
  String removeFilter(String name) {
    return '$name  ×';
  }

  @override
  String get noCoursesFound => 'No courses found';

  @override
  String get noCoursesFoundFiltered =>
      'Try a different search or clear the filters.';

  @override
  String get noCoursesPublished =>
      'Courses will show up here when they are published.';

  @override
  String get clearFilters => 'Clear filters';

  @override
  String get loadMoreFailed => 'Couldn\'t load more. Try again';

  @override
  String get loadingMoreCourses => 'Loading more courses';

  @override
  String get sortByTitle => 'Sort by';

  @override
  String get category => 'Category';

  @override
  String get categoriesFailed => 'Categories couldn\'t be loaded.';

  @override
  String get showCourses => 'Show courses';

  @override
  String get enrollToOpen => 'Enroll in this course to open this item.';

  @override
  String get assignmentsOnWebsite =>
      'Assignments and live classes are on the website for now.';

  @override
  String get enrolledMessage => 'You\'re enrolled. Happy learning!';

  @override
  String get checkout => 'Checkout';

  @override
  String get checkoutFailed => 'The checkout couldn\'t be opened.';

  @override
  String get loadingCourse => 'Loading course';

  @override
  String get overview => 'Overview';

  @override
  String get curriculum => 'Curriculum';

  @override
  String get reviews => 'Reviews';

  @override
  String get questionsAndAnswers => 'Q&A';

  @override
  String get removeFromWishlist => 'Remove from wishlist';

  @override
  String get addToWishlist => 'Add to wishlist';

  @override
  String get certificate => 'Certificate';

  @override
  String get instructor => 'Instructor';

  @override
  String get noDescription => 'No description yet.';

  @override
  String get aboutInstructor => 'About the instructor';

  @override
  String get courseLearn => 'What you\'ll learn';

  @override
  String get courseRequirements => 'Requirements';

  @override
  String get courseAudience => 'Who this course is for';

  @override
  String get courseIncludes => 'This course includes';

  @override
  String studentCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count students',
      one: '1 student',
    );
    return '$_temp0';
  }

  @override
  String get curriculumEmpty => 'The curriculum will appear here.';

  @override
  String get loadingCurriculum => 'Loading curriculum';

  @override
  String get freePreviewLower => 'free preview';

  @override
  String get lockedLower => 'locked';

  @override
  String get completedLower => 'completed';

  @override
  String get freePreview => 'Free preview';

  @override
  String get enrollForFree => 'Enroll for free';

  @override
  String get enrollNow => 'Enroll now';

  @override
  String get coursePrice => 'Course price';

  @override
  String get askQuestion => 'Ask a question';

  @override
  String get askQuestionHint => 'What would you like to ask about this course?';

  @override
  String get sendQuestion => 'Send question';

  @override
  String get loadingQuestions => 'Loading questions';

  @override
  String get noQuestionsTitle => 'No questions yet';

  @override
  String get noQuestionsMessage =>
      'Ask the instructor anything about this course.';

  @override
  String get loadingEllipsis => 'Loading…';

  @override
  String get showMoreQuestions => 'Show more questions';

  @override
  String get noAnswersYet => 'No answers yet';

  @override
  String get writeReply => 'Write a reply';

  @override
  String get sendReply => 'Send reply';

  @override
  String get answerNotification =>
      'You\'ll get a notification when the instructor answers.';

  @override
  String get loadingQuestion => 'Loading question';

  @override
  String get writeReview => 'Write a review';

  @override
  String get editReview => 'Edit your review';

  @override
  String get reviewHint =>
      'What did you like? What could be better? (optional)';

  @override
  String get postReview => 'Post review';

  @override
  String get chooseRating => 'Choose a rating from 1 to 5 stars.';

  @override
  String get reviewPending =>
      'Thanks! Your review will appear once the academy approves it.';

  @override
  String get reviewThanks => 'Thanks for your review!';

  @override
  String get loadingReviews => 'Loading reviews';

  @override
  String get noReviewsBeFirst =>
      'No reviews yet. Be the first to share what you think.';

  @override
  String get noReviews => 'No reviews yet.';

  @override
  String get showMoreReviews => 'Show more reviews';

  @override
  String starsCount(int stars, int count) {
    return '$stars stars: $count';
  }

  @override
  String get reviewAwaitingApproval => 'Waiting for the academy to approve it.';

  @override
  String personYou(String name) {
    return '$name (you)';
  }

  @override
  String ratingOutOf5(String rating) {
    return '$rating out of 5';
  }

  @override
  String get inProgress => 'In progress';

  @override
  String get completed => 'Completed';

  @override
  String get noCoursesInProgress => 'No courses in progress';

  @override
  String get noCompletedCourses => 'No completed courses yet';

  @override
  String get noCoursesInProgressMessage =>
      'Courses you enroll in will show up here.';

  @override
  String get noCompletedCoursesMessage => 'Finish a course to see it here.';

  @override
  String get browseCourses => 'Browse courses';

  @override
  String courseProgressLabel(String title, int percent) {
    return '$title, $percent% complete';
  }

  @override
  String courseProgressNextLabel(String title, int percent, String next) {
    return '$title, $percent% complete, next: $next';
  }

  @override
  String nextItem(String title) {
    return 'Next: $title';
  }

  @override
  String get wishlistEmptyTitle => 'Your wishlist is empty';

  @override
  String get wishlistEmptyMessage =>
      'Tap the heart on a product to keep it here.';

  @override
  String get courseComplete => 'Course complete. Well done!';

  @override
  String lessonComplete(int percent) {
    return 'Lesson complete · $percent% of the course done';
  }

  @override
  String get keepWatching => 'Keep watching';

  @override
  String get watchMore =>
      'Watch more of the video before marking this lesson complete.';

  @override
  String watchAtLeast(int percent) {
    return 'Watch at least $percent% of the video before marking this lesson complete.';
  }

  @override
  String get ok => 'OK';

  @override
  String get loadingLesson => 'Loading lesson';

  @override
  String get lessonLocked => 'This lesson is locked';

  @override
  String get lessonLockedEnroll => 'Enroll in the course to open this lesson.';

  @override
  String get lessonLockedSignIn => 'Sign in to open this lesson.';

  @override
  String lessonPosition(int index, int total) {
    return 'Lesson $index of $total';
  }

  @override
  String get lesson => 'Lesson';

  @override
  String get lessons => 'Lessons';

  @override
  String get notes => 'Notes';

  @override
  String get attachments => 'Attachments';

  @override
  String get noAttachments => 'This lesson has no attachments.';

  @override
  String get previousLesson => 'Previous lesson';

  @override
  String get signInToTrack => 'Sign in to track progress';

  @override
  String get markComplete => 'Mark complete';

  @override
  String get nextLesson => 'Next lesson';

  @override
  String get playingNow => 'playing now';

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
  String get videoFailed => 'The video couldn\'t be played.';

  @override
  String get loadingVideo => 'Loading video';

  @override
  String get screenRecording =>
      'Screen recording is on. Stop recording to keep watching.';

  @override
  String get videoUnavailable => 'This video isn\'t available.';

  @override
  String get pause => 'Pause';

  @override
  String get play => 'Play';

  @override
  String get playAgain => 'Play again';

  @override
  String positionOf(String position, String duration) {
    return '$position of $duration';
  }

  @override
  String playbackSpeedIs(String speed) {
    return 'Playback speed $speed';
  }

  @override
  String get exitFullScreen => 'Exit full screen';

  @override
  String get fullScreen => 'Full screen';

  @override
  String get back10Seconds => 'Back 10 seconds';

  @override
  String get forward10Seconds => 'Forward 10 seconds';

  @override
  String get captionsTurnOn => 'Turn captions on';

  @override
  String get captionsTurnOff => 'Turn captions off';

  @override
  String get videoQuality => 'Video quality';

  @override
  String get loadingEmbed => 'Loading embedded content';

  @override
  String embedFrom(String host) {
    return 'Embedded content from $host';
  }

  @override
  String get openFullScreen => 'Open full screen';

  @override
  String get interactive => 'Interactive';

  @override
  String get embeddedContent => 'Embedded content';

  @override
  String get opensFullScreen => 'This content opens in full screen.';

  @override
  String get open => 'Open';

  @override
  String get rotateScreen => 'Rotate screen';

  @override
  String get code => 'code';

  @override
  String codeIn(String language) {
    return 'Code in $language';
  }

  @override
  String get copyCode => 'Copy code';

  @override
  String get codeCopied => 'Code copied';

  @override
  String get copy => 'Copy';

  @override
  String get answerTrue => 'True';

  @override
  String get answerFalse => 'False';

  @override
  String get submitQuizTitle => 'Submit the quiz?';

  @override
  String unansweredQuestions(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count questions have no answer yet.',
      one: '1 question has no answer yet.',
    );
    return '$_temp0';
  }

  @override
  String get submit => 'Submit';

  @override
  String get timeUp => 'Time\'s up. Your answers were submitted.';

  @override
  String get leaveQuizTitle => 'Leave the quiz?';

  @override
  String get leaveQuizMessage => 'Your answers won\'t be submitted.';

  @override
  String get leave => 'Leave';

  @override
  String get closeQuiz => 'Close quiz';

  @override
  String get loadingQuiz => 'Loading quiz';

  @override
  String timeLeft(String time) {
    return 'Time left $time';
  }

  @override
  String get quizNoQuestions => 'This quiz has no questions yet';

  @override
  String questionPosition(int index, int total) {
    return 'Question $index of $total';
  }

  @override
  String get previous => 'Previous';

  @override
  String get submitQuiz => 'Submit quiz';

  @override
  String get nextQuestion => 'Next question';

  @override
  String timeLimit(String duration) {
    return '$duration time limit';
  }

  @override
  String passMark(int percent) {
    return 'Pass mark $percent%';
  }

  @override
  String get unlimitedAttempts => 'Unlimited attempts';

  @override
  String attemptsUsed(int used, int allowed) {
    return '$used of $allowed attempts used';
  }

  @override
  String get lastResult => 'Last result';

  @override
  String get startQuiz => 'Start quiz';

  @override
  String get startNewAttempt => 'Start a new attempt';

  @override
  String get noAttemptsLeft => 'You\'ve used all your attempts for this quiz.';

  @override
  String get youPassed => 'You passed';

  @override
  String get notPassedThisTime => 'Not passed this time';

  @override
  String get submittedForReview => 'Submitted for review';

  @override
  String yourScore(String score) {
    return 'Your score: $score%';
  }

  @override
  String passMarkColon(int percent) {
    return 'Pass mark: $percent%';
  }

  @override
  String get instructorWillReview =>
      'Your instructor will review your answers.';

  @override
  String get backToCourse => 'Back to the course';

  @override
  String get questionNotSupported =>
      'This question can\'t be shown in the app.';

  @override
  String get answerBelow =>
      'Answer below. Your answer is saved when you move on.';

  @override
  String get chooseAll => 'Choose all that apply';

  @override
  String get chooseOne => 'Choose one answer';

  @override
  String get quiz => 'Quiz';

  @override
  String get noDeliveryDays =>
      'There are no delivery days available right now.';

  @override
  String get deliveryDate => 'Delivery date';

  @override
  String get deliveryDateOptional => 'Delivery date (optional)';

  @override
  String get emptyCartTitle => 'Empty your cart?';

  @override
  String get emptyCartMessage => 'Everything in your cart will be removed.';

  @override
  String get emptyCart => 'Empty cart';

  @override
  String get orderPlaced => 'Thank you! Your order has been placed.';

  @override
  String get shopClosedTitle => 'The shop is closed right now';

  @override
  String get tryLater => 'Please try again later.';

  @override
  String get cartEmptyTitle => 'Your cart is empty';

  @override
  String get cartEmptyMessage => 'Products you add show up here.';

  @override
  String get startShopping => 'Start shopping';

  @override
  String get choose => 'Choose';

  @override
  String get giftMessage => 'Gift message (optional)';

  @override
  String get giftMessageHint => 'We will add it to your order.';

  @override
  String get subtotal => 'Subtotal';

  @override
  String get deliveryAndTaxes => 'Delivery and taxes are added at checkout.';

  @override
  String get fixCartItems =>
      'Change or remove the items marked above to continue.';

  @override
  String get chooseDeliveryDate => 'Choose a delivery date to continue.';

  @override
  String removeItem(String name) {
    return 'Remove $name';
  }

  @override
  String get customerReviewsShowHere => 'Reviews from customers show up here.';

  @override
  String get loadingProduct => 'Loading product';

  @override
  String get addedToCart => 'Added to cart';

  @override
  String get cartFull => 'Your cart is full.';

  @override
  String get viewCart => 'View cart';

  @override
  String cartWithItems(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Cart, $count items',
      one: 'Cart, 1 item',
    );
    return '$_temp0';
  }

  @override
  String get youMayAlsoLike => 'You may also like';

  @override
  String get addToCart => 'Add to cart';

  @override
  String chooseOptions(String options) {
    return 'Choose $options';
  }

  @override
  String get notAvailableInOptions => 'Not available in these options';

  @override
  String get outOfStock => 'Out of stock';

  @override
  String get notSoldInApp => 'This item isn\'t sold in the app.';

  @override
  String get orderingNotOpen => 'Ordering in the app isn\'t open yet.';

  @override
  String get optionsLower => 'options';

  @override
  String get listAnd => ' and ';

  @override
  String get productPhoto => 'Product photo';

  @override
  String productPhotoOf(int index, int total) {
    return 'Product photo $index of $total';
  }

  @override
  String get quantity => 'Quantity';

  @override
  String get sortBestSelling => 'Best selling';

  @override
  String get sortTopRated => 'Top rated';

  @override
  String get sortName => 'Name';

  @override
  String get searchProducts => 'Search products';

  @override
  String get onSale => 'On sale';

  @override
  String get loadingProducts => 'Loading products';

  @override
  String get noProductsTitle => 'No products found';

  @override
  String get noProductsMessage => 'Try another search or category.';

  @override
  String get loadingMoreProducts => 'Loading more products';

  @override
  String get loadingShop => 'Loading the shop';

  @override
  String get shopGettingReady => 'The shop is getting ready';

  @override
  String get newProductsSoon => 'New products will show up here soon.';

  @override
  String get newArrivals => 'New arrivals';

  @override
  String get bestSellers => 'Best sellers';

  @override
  String get offer => 'Offer';

  @override
  String wasPrice(String price) {
    return 'was $price';
  }

  @override
  String get inStock => 'In stock';

  @override
  String get onBackorder => 'Available on backorder';

  @override
  String get onSaleLower => 'on sale';

  @override
  String get outOfStockLower => 'out of stock';

  @override
  String get sale => 'Sale';

  @override
  String get fewer => 'Fewer';

  @override
  String quantityIs(int quantity) {
    return 'Quantity $quantity';
  }

  @override
  String get more => 'More';

  @override
  String get loadingAppointments => 'Loading appointments';

  @override
  String get noUpcomingAppointments => 'No upcoming appointments';

  @override
  String get noUpcomingAppointmentsMessage =>
      'Book a time and it shows up here.';

  @override
  String get bookAppointment => 'Book an appointment';

  @override
  String get noPastAppointments => 'No past appointments';

  @override
  String get upcoming => 'Upcoming';

  @override
  String get past => 'Past';

  @override
  String get cancelAppointmentTitle => 'Cancel this appointment?';

  @override
  String get cancelAppointment => 'Cancel appointment';

  @override
  String get appointmentCancelled => 'Your appointment is cancelled.';

  @override
  String get appointment => 'Appointment';

  @override
  String get loadingAppointment => 'Loading appointment';

  @override
  String get cancelling => 'Cancelling';

  @override
  String withStaff(String name) {
    return 'With $name';
  }

  @override
  String withStaffLower(String name) {
    return 'with $name';
  }

  @override
  String get contactToChange => 'To change or cancel it, please contact us.';

  @override
  String get tooLateToCancel =>
      'It\'s too late to cancel in the app. To change it, please contact us.';

  @override
  String cancelUpTo(String duration) {
    return 'You can cancel up to $duration before it starts.';
  }

  @override
  String get gettingReady => 'Getting ready';

  @override
  String get servicesSoon => 'Services you can book will show up here soon.';

  @override
  String get nextAppointment => 'Your next appointment';

  @override
  String get services => 'Services';

  @override
  String get ourTeam => 'Our team';

  @override
  String get loadingService => 'Loading service';

  @override
  String get appointmentBooked => 'Your appointment is booked.';

  @override
  String get slotTaken =>
      'This time was just taken. Please choose another one.';

  @override
  String get withTitle => 'With';

  @override
  String get chooseTime => 'Choose a time';

  @override
  String get findingTimes => 'Finding free times';

  @override
  String bookSlot(String time) {
    return 'Book $time';
  }

  @override
  String dayAtTime(String day, String time) {
    return '$day at $time';
  }

  @override
  String get noTimesThisWeek => 'No free times this week';

  @override
  String get tryAnotherWeek => 'Try another week, or anyone available.';

  @override
  String get nextWeek => 'Next week';

  @override
  String get previousWeek => 'Previous week';

  @override
  String get noTimesThisDay => 'No free times on this day.';

  @override
  String timesIn(String zone) {
    return 'Times are in $zone time.';
  }

  @override
  String get anyone => 'Anyone';

  @override
  String freeTimeCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count free times',
      one: '1 free time',
    );
    return '$_temp0';
  }

  @override
  String get noFreeTimes => 'no free times';

  @override
  String get confirmYourBooking => 'Confirm your booking';

  @override
  String get anyoneAvailable => 'Anyone available';

  @override
  String get noteForBusiness => 'Note for the business (optional)';

  @override
  String get confirmBooking => 'Confirm booking';

  @override
  String get loadingServices => 'Loading services';

  @override
  String get noServicesYet => 'No services yet';

  @override
  String get noMatches => 'No matches';

  @override
  String get servicesShowHere => 'Services you can book will show up here.';

  @override
  String get tryAnotherWord => 'Try another word.';

  @override
  String get searchServices => 'Search services';

  @override
  String get previewTitle => 'App preview';

  @override
  String get previewInstalledAppOnly => 'Available in the installed app';

  @override
  String get previewWebPageNote =>
      'Pages from the web, such as embedded videos and payment pages, open in the installed app.';

  @override
  String get previewOpenInNewTab => 'Open in a new tab';

  @override
  String get previewCheckoutNote =>
      'Checkout and payments work in the installed app. The preview never takes payments.';

  @override
  String get previewSignInNote =>
      'This is a preview. Sign in with your app\'s store review number and its code. The preview never sends sign-in codes.';

  @override
  String get previewSignInUnavailable =>
      'Signing in works in the installed app. Your app\'s server can\'t sign people in from the preview yet.';

  @override
  String get previewNoLink => 'Open the preview from your Yallapp dashboard.';

  @override
  String get previewExpired =>
      'This preview link has expired. Open the preview again from your Yallapp dashboard.';

  @override
  String get previewInvalid =>
      'This preview link isn\'t valid. Open the preview from your Yallapp dashboard.';

  @override
  String get previewUnreachable =>
      'The preview couldn\'t load. Check your connection and try again.';

  @override
  String get previewNoContent =>
      'Choose where your app\'s content comes from on the Website step of your setup, then reload the preview.';

  @override
  String get previewNoPlugin =>
      'Install the Yallapp plugin on your WordPress site and activate your license key in it (Yallapp in the WordPress menu), then reload the preview.';

  @override
  String get previewBeingSetUp =>
      'Our team is setting up your WordPress site. The preview shows your app\'s content once it\'s ready.';

  @override
  String previewApiBlocked(String origin) {
    return 'The preview couldn\'t reach your app\'s content. If your site or API blocks requests from other addresses, allow $origin. The guide Connect your own API in the Yallapp docs shows how.';
  }

  @override
  String get wordingBusiness => 'Business';

  @override
  String get wordingCustomer => 'Customer';

  @override
  String get wordingClinic => 'Clinic';

  @override
  String get wordingPatient => 'Patient';

  @override
  String get clinicDoctor => 'Doctor';

  @override
  String get clinicOurDoctors => 'Our doctors';

  @override
  String get clinicVisits => 'Visits';

  @override
  String get clinicVisit => 'Visit';

  @override
  String get clinicBookVisit => 'Book a visit';

  @override
  String get clinicNextVisit => 'Your next visit';

  @override
  String get clinicNoUpcomingVisits => 'No upcoming visits';

  @override
  String get clinicNoUpcomingVisitsMessage =>
      'Book a visit and it shows up here.';

  @override
  String get clinicNoPastVisits => 'No past visits';

  @override
  String get clinicLoadingVisits => 'Loading visits';

  @override
  String get clinicLoadingVisit => 'Loading visit';

  @override
  String get clinicCancelVisit => 'Cancel visit';

  @override
  String get clinicCancelVisitTitle => 'Cancel this visit?';

  @override
  String get clinicVisitCancelled => 'Your visit is cancelled.';

  @override
  String get clinicVisitBooked => 'Your visit is booked.';

  @override
  String get clinicAnyDoctor => 'Any doctor';

  @override
  String get clinicAnyDoctorAvailable => 'Any available doctor';

  @override
  String get clinicNoteForClinic => 'Note for the clinic (optional)';

  @override
  String get clinicConfirmVisit => 'Confirm your visit';

  @override
  String get intakeTitle => 'A few questions';

  @override
  String intakeIntro(String business) {
    return 'Answer these before you book. Only you and $business see your answers.';
  }

  @override
  String get intakeOptional => 'Optional';

  @override
  String get intakeRequired => 'Please answer this.';

  @override
  String get intakeChooseOne => 'Please choose one.';

  @override
  String intakeTooLong(int max) {
    return 'Please use at most $max characters.';
  }

  @override
  String get intakeChooseDate => 'Choose a date';

  @override
  String get yourAnswers => 'Your answers';

  @override
  String answersPrivate(String business) {
    return 'Only you and $business see these answers.';
  }

  @override
  String get staffSpecialties => 'Specialties';

  @override
  String get staffLanguages => 'Languages';

  @override
  String staffAbout(String name) {
    return 'About $name';
  }

  @override
  String get staffViewProfile => 'View profile';

  @override
  String get tabLatest => 'Latest';

  @override
  String get tabSaved => 'Saved';

  @override
  String get newsTopStories => 'Top stories';

  @override
  String get newsLatest => 'Latest';

  @override
  String get newsAll => 'All';

  @override
  String get newsSearchHint => 'Search articles';

  @override
  String get loadingArticles => 'Loading articles';

  @override
  String get noArticlesTitle => 'No articles yet';

  @override
  String get noArticlesMessage => 'New articles will show here.';

  @override
  String get noArticlesFoundTitle => 'No articles found';

  @override
  String get noArticlesFoundMessage => 'Try other words or another section.';

  @override
  String get noSavedTitle => 'No saved articles';

  @override
  String get noSavedMessage =>
      'Tap the bookmark on an article to keep it here and read it later, even without a connection.';

  @override
  String get browseArticles => 'Browse articles';

  @override
  String get articleSave => 'Save article';

  @override
  String get articleUnsave => 'Remove from saved';

  @override
  String get articleSavedMessage => 'Saved. Find it under Saved.';

  @override
  String get articleShare => 'Share';

  @override
  String articleBy(String author) {
    return 'By $author';
  }

  @override
  String get articleOpenOnSite => 'Read on the website';

  @override
  String get linkBlocked =>
      'This link opens outside the app, so it\'s blocked.';

  @override
  String get notifyBreakingNews => 'Breaking news';

  @override
  String get wordingRestaurant => 'Restaurant';

  @override
  String get menuTitle => 'Menu';

  @override
  String get menuSearch => 'Search the menu';

  @override
  String get menuBrowse => 'See the menu';

  @override
  String get menuEmptyTitle => 'No dishes yet';

  @override
  String get menuEmptyMessage => 'The menu will be here soon.';

  @override
  String get menuLoading => 'Loading the menu';

  @override
  String get menuMore => 'More';

  @override
  String get optionsRequired => 'Required';

  @override
  String get optionsOptional => 'Optional';

  @override
  String get optionsChooseOne => 'Choose 1';

  @override
  String optionsChooseUpTo(int count) {
    return 'Choose up to $count';
  }

  @override
  String optionsChooseAtLeast(int count) {
    return 'Choose at least $count';
  }

  @override
  String optionsAddToCart(String price) {
    return 'Add to cart · $price';
  }

  @override
  String optionsMissing(String group) {
    return 'Choose: $group';
  }

  @override
  String get optionsPriceNote => 'The final price is confirmed in the cart.';

  @override
  String get fulfilmentHow => 'Pickup or delivery';

  @override
  String get fulfilmentPickup => 'Pickup';

  @override
  String get fulfilmentDelivery => 'Delivery';

  @override
  String fulfilmentPickupAt(String address) {
    return 'Pick up at $address';
  }

  @override
  String get deliveryAddress => 'Delivery address';

  @override
  String get deliveryAddressHint => 'Street, building and flat';

  @override
  String get deliveryDistrict => 'District';

  @override
  String get deliveryNotes => 'Note for the courier (optional)';

  @override
  String get deliveryFee => 'Delivery fee';

  @override
  String deliveryMinimum(String amount) {
    return 'The minimum order for delivery is $amount.';
  }

  @override
  String get deliveryEnterAddress => 'Enter your delivery address.';

  @override
  String get orderTimeTitle => 'When';

  @override
  String get orderAsap => 'As soon as possible';

  @override
  String orderReadyIn(int minutes) {
    return 'Ready in about $minutes min';
  }

  @override
  String get orderLater => 'Schedule for later';

  @override
  String get orderChooseTime => 'Choose a time';

  @override
  String orderToday(String time) {
    return 'Today $time';
  }

  @override
  String orderTomorrow(String time) {
    return 'Tomorrow $time';
  }

  @override
  String closedNowOpensAt(String time) {
    return 'Closed now — opens at $time';
  }

  @override
  String get closedNow => 'Closed now';

  @override
  String get closedOrderLater => 'You can order for later.';

  @override
  String get closedComeBack => 'Please order when we\'re open.';

  @override
  String get fulfilmentReceived => 'Received';

  @override
  String get fulfilmentPreparing => 'Preparing';

  @override
  String get fulfilmentReady => 'Ready';

  @override
  String get fulfilmentReadyPickup => 'Ready for pickup';

  @override
  String get fulfilmentOutForDelivery => 'Out for delivery';

  @override
  String get fulfilmentCompleted => 'Completed';

  @override
  String get fulfilmentCancelled => 'Cancelled';

  @override
  String get orderCancelledMessage =>
      'This order was cancelled. Please contact us if you have any questions.';

  @override
  String get orderPickupAsap => 'Pickup, as soon as possible';

  @override
  String get orderDeliveryAsap => 'Delivery, as soon as possible';

  @override
  String orderPickupAt(String time) {
    return 'Pickup at $time';
  }

  @override
  String orderDeliveryAt(String time) {
    return 'Delivery at $time';
  }

  @override
  String get orderUpdatesNote => 'We\'ll send you a notification at each step.';

  @override
  String get orderYourOrder => 'Your order';

  @override
  String get orderTotal => 'Total';

  @override
  String get loadingOrder => 'Loading your order';

  @override
  String get wordingGym => 'Gym';

  @override
  String get wordingMember => 'Member';

  @override
  String get fitnessCoach => 'Coach';

  @override
  String get fitnessOurCoaches => 'Our coaches';

  @override
  String get fitnessAnyCoach => 'Any coach';

  @override
  String get fitnessAnyCoachAvailable => 'Any coach who\'s free';

  @override
  String get classesTitle => 'Classes';

  @override
  String get classesLoading => 'Loading classes';

  @override
  String get classesNone => 'No classes this day';

  @override
  String get classesNoneMessage => 'Pick another day to see its classes.';

  @override
  String get classesNextClass => 'See the next class';

  @override
  String get classesNoTimetable => 'No classes yet';

  @override
  String classesNoTimetableMessage(String business) {
    return '$business hasn\'t added its classes to the app yet.';
  }

  @override
  String classSpotsLeft(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count spots left',
      one: '1 spot left',
    );
    return '$_temp0';
  }

  @override
  String get classFull => 'Full';

  @override
  String get classCancelledLabel => 'Cancelled';

  @override
  String get classBookedLabel => 'You\'re booked';

  @override
  String get classBook => 'Book';

  @override
  String get classCancel => 'Cancel';

  @override
  String classBookName(String name) {
    return 'Book $name';
  }

  @override
  String classCancelName(String name) {
    return 'Cancel your spot in $name';
  }

  @override
  String get classCancelTitle => 'Give back your spot?';

  @override
  String classCancelMessage(String name, String when) {
    return '$name on $when. Someone else can take your spot.';
  }

  @override
  String get classKeepSpot => 'Keep my spot';

  @override
  String classBooked(String name) {
    return 'You\'re booked for $name.';
  }

  @override
  String get classSpotCancelled => 'Your spot is free again.';

  @override
  String classWith(String name) {
    return 'with $name';
  }

  @override
  String get classSignInToBook => 'Sign in to book a spot.';

  @override
  String get membershipTitle => 'Membership';

  @override
  String get membershipLoading => 'Loading your membership';

  @override
  String get membershipMine => 'My membership';

  @override
  String get membershipNone => 'No membership yet';

  @override
  String get membershipNoneMessage => 'Choose a plan to book classes.';

  @override
  String get membershipSignIn =>
      'Sign in to see your membership and buy a plan.';

  @override
  String get membershipUnlimited => 'Unlimited classes';

  @override
  String membershipClassesLeft(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count classes left',
      one: '1 class left',
    );
    return '$_temp0';
  }

  @override
  String membershipClasses(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count classes',
      one: '1 class',
    );
    return '$_temp0';
  }

  @override
  String membershipUntil(String date) {
    return 'Until $date';
  }

  @override
  String get membershipNoEnd => 'No end date';

  @override
  String get membershipEnded => 'Ended';

  @override
  String get membershipCancelled => 'Cancelled';

  @override
  String get membershipActive => 'Active';

  @override
  String get membershipPlans => 'Plans';

  @override
  String get membershipNoPlans =>
      'Plans aren\'t on sale in the app right now. Ask us when you come in.';

  @override
  String get membershipBuy => 'Buy';

  @override
  String membershipBuyName(String name) {
    return 'Buy $name';
  }

  @override
  String get membershipPerMonth => 'a month';

  @override
  String get membershipPerQuarter => 'every 3 months';

  @override
  String get membershipPerYear => 'a year';

  @override
  String get membershipPack => 'class pack';

  @override
  String get membershipBought => 'Your membership is active.';

  @override
  String get membershipSeePlans => 'See plans';

  @override
  String get classGiveBack => 'Give back my spot';

  @override
  String get tabEvents => 'Events';

  @override
  String get tabTickets => 'My tickets';

  @override
  String get eventsSearchHint => 'Search events';

  @override
  String get eventsAll => 'All';

  @override
  String get eventsListView => 'List';

  @override
  String get eventsCalendarView => 'Calendar';

  @override
  String get loadingEvents => 'Loading events';

  @override
  String get noEventsTitle => 'Nothing on yet';

  @override
  String get noEventsMessage => 'New events will show here.';

  @override
  String get noEventsFoundTitle => 'No events found';

  @override
  String get noEventsFoundMessage => 'Try other words or another category.';

  @override
  String get noEventsOnDay => 'Nothing on this day.';

  @override
  String get eventsPreviousMonth => 'Previous month';

  @override
  String get eventsNextMonth => 'Next month';

  @override
  String eventsOnDay(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count events',
      one: '1 event',
    );
    return '$_temp0';
  }

  @override
  String get eventOnline => 'Online';

  @override
  String get eventSoldOut => 'Sold out';

  @override
  String get eventCancelledBadge => 'Cancelled';

  @override
  String get eventEndedBadge => 'Ended';

  @override
  String eventSpotsLeft(int count) {
    return '$count left';
  }

  @override
  String get eventCancelledMessage => 'This event is cancelled.';

  @override
  String get eventEndedMessage => 'This event has ended.';

  @override
  String get eventAddToCalendar => 'Add to calendar';

  @override
  String get eventShare => 'Share';

  @override
  String get eventJoinOnline => 'Join online';

  @override
  String get eventOnlineNote => 'The link to join is on your ticket.';

  @override
  String eventOrganiser(String name) {
    return 'By $name';
  }

  @override
  String get eventTicketsTitle => 'Tickets';

  @override
  String get eventNoTickets => 'Tickets aren\'t out yet.';

  @override
  String get eventGetTickets => 'Get tickets';

  @override
  String get eventBuyTickets => 'Buy tickets';

  @override
  String get eventSalesEnded => 'Sales ended';

  @override
  String eventSalesEnd(String date) {
    return 'Sales end $date';
  }

  @override
  String get eventNotInApp => 'Not sold in the app';

  @override
  String eventYourTickets(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'You have $count tickets',
      one: 'You have 1 ticket',
    );
    return '$_temp0';
  }

  @override
  String get eventSeeTickets => 'See my tickets';

  @override
  String get eventSeeEvent => 'See the event';

  @override
  String get ticketsHowMany => 'How many tickets';

  @override
  String get ticketsNamesTitle => 'Name on each ticket';

  @override
  String ticketNameLabel(int number) {
    return 'Ticket $number';
  }

  @override
  String ticketsGetFree(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Get $count free tickets',
      one: 'Get 1 free ticket',
    );
    return '$_temp0';
  }

  @override
  String get ticketsContinueToPayment => 'Continue to payment';

  @override
  String get ticketsIssuedMessage => 'Done. Your tickets are under My tickets.';

  @override
  String get ticketsPaidMessage =>
      'Payment received. Your tickets are under My tickets.';

  @override
  String get ticketsSignInTitle => 'Your tickets live here';

  @override
  String get ticketsSignInMessage =>
      'Sign in to see your tickets and show them at the door.';

  @override
  String get noTicketsTitle => 'No tickets yet';

  @override
  String get noTicketsMessage =>
      'Tickets you get show here, with a QR code for the door.';

  @override
  String get browseEvents => 'Browse events';

  @override
  String get ticketsOfflineNote =>
      'You\'re offline: these are the tickets saved on this phone.';

  @override
  String get ticketStatusValid => 'Valid';

  @override
  String get ticketStatusUsed => 'Used';

  @override
  String get ticketStatusCancelled => 'Cancelled';

  @override
  String get ticketStatusRefunded => 'Refunded';

  @override
  String refundedAmount(String amount) {
    return 'Refunded $amount';
  }

  @override
  String ticketUsedAt(String time) {
    return 'Checked in $time';
  }

  @override
  String get ticketShowAtDoor => 'Show this code at the door';

  @override
  String get ticketCancel => 'Cancel ticket';

  @override
  String get ticketCancelTitle => 'Cancel this ticket?';

  @override
  String get ticketCancelMessage =>
      'Your place goes back on sale. You can\'t undo this.';

  @override
  String get ticketCancelledMessage => 'Ticket cancelled.';

  @override
  String ticketQrLabel(String name) {
    return 'QR code of the ticket for $name';
  }

  @override
  String get tabCampaigns => 'Campaigns';

  @override
  String get tabMyDonations => 'My donations';

  @override
  String get loadingCampaigns => 'Loading campaigns';

  @override
  String get noCampaignsTitle => 'No campaigns yet';

  @override
  String get noCampaignsMessage => 'Campaigns will show here.';

  @override
  String campaignRaisedOf(String raised, String goal) {
    return '$raised of $goal';
  }

  @override
  String campaignRaised(String raised) {
    return '$raised raised';
  }

  @override
  String campaignDonors(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count donors',
      one: '1 donor',
      zero: 'No donors yet',
    );
    return '$_temp0';
  }

  @override
  String get campaignGoalReached => 'Goal reached';

  @override
  String get campaignEnded => 'Ended';

  @override
  String campaignEndsOn(String date) {
    return 'Ends $date';
  }

  @override
  String get donateTitle => 'Donate';

  @override
  String get donateChooseAmount => 'Choose an amount';

  @override
  String get donateOtherAmount => 'Other amount';

  @override
  String donateMinimum(String amount) {
    return 'The smallest donation is $amount.';
  }

  @override
  String get donateAmountInvalid => 'Enter an amount, like 250.';

  @override
  String get donateChooseOne => 'Choose one of the amounts.';

  @override
  String get donateOnce => 'Once';

  @override
  String get donateMonthly => 'Monthly';

  @override
  String get donateAnonymous => 'Give anonymously';

  @override
  String get donateAnonymousHint => 'Your name won\'t show on the campaign.';

  @override
  String get donateMessage => 'Message (optional)';

  @override
  String get donateMessageHint => 'A few words shown with your donation';

  @override
  String donateButton(String amount) {
    return 'Donate $amount';
  }

  @override
  String get donateOnWebsite => 'Donate on our website';

  @override
  String get donateOnWebsiteNote =>
      'Your donation is made on our website, in your browser. Come back to the app when you\'re done.';

  @override
  String get donateClosed =>
      'This campaign has ended. Thank you for your support.';

  @override
  String get donateThanks => 'Thank you for your donation!';

  @override
  String get donateFailed =>
      'The donation page couldn\'t open. Please try again.';

  @override
  String get donateSignInHint =>
      'Sign in first to keep your donations and receipts in the app.';

  @override
  String get recentDonations => 'Recent donations';

  @override
  String get anonymousDonor => 'Anonymous';

  @override
  String get loadingDonations => 'Loading donations';

  @override
  String get myDonationsSignInTitle => 'Your donations';

  @override
  String get myDonationsSignInMessage =>
      'Sign in to see your donations and their receipts.';

  @override
  String get noDonationsTitle => 'No donations yet';

  @override
  String get noDonationsMessage =>
      'Donations you make while signed in show here, with their receipts.';

  @override
  String get donationReceipt => 'Receipt';

  @override
  String get downloadReceipt => 'Download receipt';

  @override
  String get shipmentTitle => 'Shipment';

  @override
  String shippedOnDate(String date) {
    return 'Shipped $date';
  }

  @override
  String trackingNumberLine(String number) {
    return 'Tracking number: $number';
  }

  @override
  String get copyTrackingNumber => 'Copy tracking number';

  @override
  String get trackingNumberCopied => 'Tracking number copied.';

  @override
  String get trackShipment => 'Track shipment';

  @override
  String waybillLine(String waybill) {
    return 'Waybill: $waybill';
  }

  @override
  String get openWaybill => 'Open the waybill';

  @override
  String get donationSeeCampaign => 'See the campaign';

  @override
  String get notifyCampaignUpdates => 'Campaign updates';

  @override
  String get pageOpenNow => 'Open now';

  @override
  String get pageClosedDay => 'Closed';

  @override
  String get pageToday => 'Today';

  @override
  String get pageDirections => 'Directions';

  @override
  String get pageWebsite => 'Website';

  @override
  String get countdownDays => 'Days';

  @override
  String get countdownHours => 'Hours';

  @override
  String get countdownMinutes => 'Min';

  @override
  String get countdownSeconds => 'Sec';

  @override
  String get socialWhatsappChannel => 'WhatsApp channel';

  @override
  String ratingOutOfFive(int count) {
    return '$count out of 5 stars';
  }

  @override
  String slideOf(int index, int count) {
    return 'Slide $index of $count';
  }

  @override
  String get privacyGroup => 'Privacy';

  @override
  String get shareUsageStatistics => 'Share usage statistics';

  @override
  String shareUsageNote(String app) {
    return 'Helps $app see how the app is used, like which screens and items are opened. Your name, phone number and email address are never sent.';
  }

  @override
  String get shareLink => 'Share';

  @override
  String get sendCrashReports => 'Send crash reports';

  @override
  String get sendCrashReportsHint =>
      'When something goes wrong, the app sends what happened, its version and the kind of phone, so it can be fixed. Never your name, number or what you typed.';

  @override
  String get downloadNeedsInternetVideo =>
      'This lesson\'s video plays from a video site, so it needs the internet. It can\'t be saved for offline viewing.';

  @override
  String get downloadNeedsInternetPage =>
      'This lesson shows a web page, so it needs the internet. It can\'t be saved for offline viewing.';

  @override
  String get downloadsOff =>
      'Saving lessons for offline viewing isn\'t available in this app.';

  @override
  String get downloadNotAvailable =>
      'This lesson can\'t be saved for offline viewing.';

  @override
  String get downloadFailed => 'The download didn\'t finish. Try again.';

  @override
  String get downloadWaitsForConnection => 'Waiting for a connection.';

  @override
  String downloadsSkipped(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other:
          '$count lessons weren\'t saved: their videos play from a video site, so they need the internet.',
      one: '1 lesson wasn\'t saved: its video plays from a video site, so it needs the internet.',
    );
    return '$_temp0';
  }

  @override
  String downloadsExpired(int days) {
    return 'Your saved lessons were deleted: the app couldn\'t check your access for $days days. Connect to the internet and save them again.';
  }

  @override
  String get downloadsTurnedOff =>
      'Your saved lessons were deleted: saving lessons is no longer available in this app.';

  @override
  String downloadsAccessEnded(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other:
          '$count saved lessons were deleted because your access to them ended.',
      one: '1 saved lesson was deleted because your access to it ended.',
    );
    return '$_temp0';
  }

  @override
  String get downloadsNotificationRunning => 'Saving for offline';

  @override
  String get downloadsNotificationPaused => 'Download paused';

  @override
  String get downloadsNotificationDone => 'Saved for offline';

  @override
  String get downloadsNotificationDoneBody =>
      'Your lessons are ready to watch without the internet.';

  @override
  String get downloadsNotificationFailed => 'Download failed';

  @override
  String get downloads => 'Downloads';

  @override
  String get downloadLesson => 'Save for offline';

  @override
  String get downloadCourse => 'Save course for offline';

  @override
  String downloadSaving(int saved, int total) {
    return 'Saving for offline · $saved of $total';
  }

  @override
  String downloadSavingLesson(int percent) {
    return 'Saving for offline · $percent%';
  }

  @override
  String get downloadSaved => 'Saved for offline';

  @override
  String downloadCourseSaved(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count lessons saved for offline',
      one: '1 lesson saved for offline',
    );
    return '$_temp0';
  }

  @override
  String get downloadQueued => 'Waiting to download';

  @override
  String get downloadPaused => 'Paused';

  @override
  String get downloadPause => 'Pause';

  @override
  String get downloadResume => 'Resume';

  @override
  String get downloadRetry => 'Try again';

  @override
  String get downloadCancel => 'Cancel download';

  @override
  String get downloadDelete => 'Delete from this phone';

  @override
  String get downloadsDeleteAll => 'Delete all downloads';

  @override
  String get downloadsDeleteAllConfirm =>
      'Delete every saved lesson from this phone? You can save them again with a connection.';

  @override
  String get downloadsDeleteCourseConfirm =>
      'Delete this course\'s saved lessons from this phone?';

  @override
  String get delete => 'Delete';

  @override
  String get downloadsStorage => 'Storage used';

  @override
  String get downloadsWifiOnly => 'Download on Wi-Fi only';

  @override
  String get downloadsWifiOnlyHint =>
      'Saves your mobile data: downloads wait until you\'re on Wi-Fi.';

  @override
  String get downloadsEmptyTitle => 'No downloads yet';

  @override
  String get downloadsEmptyMessage =>
      'Save a lesson or a whole course to watch and read it without the internet: look for Save for offline on a course or a lesson.';

  @override
  String downloadsNote(int days) {
    return 'Saved lessons are kept encrypted inside this app, never in your gallery or files. They\'re deleted when your access to the course ends, or after $days days without a connection.';
  }

  @override
  String downloadsKeptFor(int days) {
    String _temp0 = intl.Intl.pluralLogic(
      days,
      locale: localeName,
      other: 'Kept for $days more days without a connection',
      one: 'Kept for 1 more day without a connection',
    );
    return '$_temp0';
  }

  @override
  String get downloadsUnsupported => 'Downloads work in the app on your phone.';

  @override
  String get downloadStarted =>
      'Saving for offline. You can keep using the app.';

  @override
  String downloadCourseStarted(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Saving $count lessons for offline.',
      one: 'Saving 1 lesson for offline.',
      zero: 'Every lesson you can open is already saved.',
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
      'Marked complete. It\'s sent when you\'re back online.';

  @override
  String get reviewCourse => 'Review course';

  @override
  String courseCompletedOn(String date) {
    return 'Completed on $date';
  }

  @override
  String get courseCompletedTitle => 'You\'ve completed this course';

  @override
  String get viewCertificate => 'View certificate';

  @override
  String get startCourseAgain => 'Start the course again';

  @override
  String get startCourseAgainTitle => 'Start the course again?';

  @override
  String get startCourseAgainMessage =>
      'Your progress in this course is cleared: the lessons you completed and where each video stopped. You stay enrolled and start from the first lesson.';

  @override
  String get startCourseAgainConfirm => 'Start again';

  @override
  String completedCourseLabel(String title) {
    return '$title, completed';
  }

  @override
  String get screenProtected =>
      'This content is protected. It\'s hidden while the screen is recorded or shared.';

  @override
  String get screenshotProtected =>
      'This content is protected: screenshots of it aren\'t allowed.';

  @override
  String get fileOpenFailed => 'This file couldn\'t be opened.';

  @override
  String get fileInAppOnly => 'This file can\'t be shown here';

  @override
  String get fileInAppOnlyMessage =>
      'Course files open only inside the app, which shows PDFs, pictures and text. Ask your teacher for this one as a PDF.';

  @override
  String get fileInAppOnlyMessageApp =>
      'This file opens only inside the app, which shows PDFs, pictures and text. Ask for it as a PDF.';

  @override
  String pageOf(int page, int total) {
    return 'Page $page of $total';
  }

  @override
  String get coursePasswordTitle => 'This course has a password';

  @override
  String get coursePasswordWebsite =>
      'Enter its password on the website. Once you\'ve joined the course there, it opens here too.';

  @override
  String get coursePasswordInApp => 'It can\'t be opened in the app.';

  @override
  String get courseOpenOnWebsite => 'Open on the website';

  @override
  String get membershipShowAtDoor => 'Show this at the door';

  @override
  String membershipQrLabel(String plan) {
    return 'QR code of your $plan membership';
  }

  @override
  String get reviewReplyTitle => 'Reply from the academy';

  @override
  String get reviewHiddenNote => 'Hidden by the academy. Only you can see it.';

  @override
  String get qnaHiddenNote => 'Hidden by the academy. Only you can see it.';

  @override
  String get membershipFrozen => 'Frozen';

  @override
  String membershipFrozenUntil(String date) {
    return 'Frozen until $date';
  }

  @override
  String get membershipFrozenOpen => 'Frozen until it\'s unfrozen';

  @override
  String membershipFreezesOn(String date) {
    return 'Frozen from $date';
  }

  @override
  String get membershipFrozenAtDoor =>
      'Your membership is frozen, so this code won\'t let you in until it\'s back.';

  @override
  String get tabChat => 'Chat';

  @override
  String get chatTitle => 'Chat';

  @override
  String get chatLoading => 'Loading chats';

  @override
  String get chatEmptyTitle => 'No chats yet';

  @override
  String get chatEmptyMessage => 'Your chats show up here.';

  @override
  String chatSignInTitle(String business) {
    return 'Chat with $business';
  }

  @override
  String get chatSignInMessage =>
      'Sign in to send messages and get answers here.';

  @override
  String get chatStart => 'Send a message';

  @override
  String get chatCourseGroup => 'Course group';

  @override
  String chatMemberCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count members',
      one: '1 member',
    );
    return '$_temp0';
  }

  @override
  String get chatNoMessagesTitle => 'Say hello';

  @override
  String get chatNoMessagesMessage =>
      'Messages you send and receive show up here.';

  @override
  String get chatLoadingMessages => 'Loading messages';

  @override
  String get chatOlder => 'Show earlier messages';

  @override
  String get chatAttach => 'Attach';

  @override
  String get chatGallery => 'Photo or video';

  @override
  String get chatTakePhoto => 'Take a photo';

  @override
  String get chatRecordVideo => 'Record a video';

  @override
  String get chatChooseFile => 'File';

  @override
  String get chatPhoto => 'Photo';

  @override
  String get chatVideo => 'Video';

  @override
  String get chatVoice => 'Voice message';

  @override
  String get chatFile => 'File';

  @override
  String get chatRecord => 'Record a voice message';

  @override
  String chatRecording(String time) {
    return 'Recording $time';
  }

  @override
  String get chatStopAndSend => 'Send voice message';

  @override
  String get chatMicDenied =>
      'Allow the microphone in your phone\'s settings to record voice messages.';

  @override
  String get chatSending => 'Sending';

  @override
  String chatUploading(int percent) {
    return 'Sending $percent%';
  }

  @override
  String get chatNotSent => 'Not sent. Tap to try again.';

  @override
  String get chatDeleted => 'This message was deleted.';

  @override
  String get chatDeleteMessage => 'Delete message';

  @override
  String get chatDeleteConfirm => 'Delete this message for everyone?';

  @override
  String get chatReport => 'Report';

  @override
  String get chatReportTitle => 'Why are you reporting this message?';

  @override
  String get chatReportSpam => 'Spam';

  @override
  String get chatReportAbuse => 'Abuse or harassment';

  @override
  String get chatReportInappropriate => 'Inappropriate content';

  @override
  String get chatReportOther => 'Something else';

  @override
  String chatReported(String business) {
    return 'Thanks. $business will look into it.';
  }

  @override
  String get chatMembers => 'Members';

  @override
  String get chatBlock => 'Block';

  @override
  String get chatUnblock => 'Unblock';

  @override
  String chatBlockTitle(String name) {
    return 'Block $name?';
  }

  @override
  String chatBlockMessage(String name) {
    return 'You won\'t see $name\'s messages in any group. They won\'t be told.';
  }

  @override
  String get chatBlocked => 'Blocked';

  @override
  String get chatCantSend =>
      'You can read this chat, but you can\'t send messages in it.';

  @override
  String get chatTooBig => 'This file is too big to send.';

  @override
  String get chatStorageFull =>
      'Files can\'t be sent right now. You can still send text.';

  @override
  String get chatFileType =>
      'This kind of file can\'t be sent. Send a photo, a video, or a PDF, Word, Excel, PowerPoint or text file.';

  @override
  String get chatUnavailable => 'Chat isn\'t available right now.';

  @override
  String get chatUploadRefused => 'The file couldn\'t be sent. Try again.';

  @override
  String get chatUploadExpired =>
      'The link for sending the file ran out. Try again.';

  @override
  String get chatPlayVoice => 'Play voice message';

  @override
  String get chatPauseVoice => 'Pause voice message';

  @override
  String chatOpenFile(String name) {
    return 'Open $name';
  }

  @override
  String chatMessageFrom(String name, String text) {
    return '$name: $text';
  }

  @override
  String get chatMore => 'More';

  @override
  String chatBlockPerson(String name) {
    return 'Block $name';
  }

  @override
  String opensOn(String date) {
    return 'Opens $date';
  }

  @override
  String accessUntil(String date) {
    return 'Access until $date';
  }

  @override
  String get siteMemberships => 'My memberships';

  @override
  String get siteMembershipsNoneTitle => 'No memberships';

  @override
  String get siteMembershipsNoneMessage =>
      'Memberships and subscriptions you have on our website show here.';

  @override
  String get siteMembershipsManaged =>
      'Memberships are managed on our website.';

  @override
  String get siteMembershipActive => 'Active';

  @override
  String get siteMembershipOnHold => 'On hold';

  @override
  String get siteMembershipCancelled => 'Cancelled';

  @override
  String siteMembershipRenews(String date) {
    return 'Renews on $date';
  }

  @override
  String siteMembershipEnds(String date) {
    return 'Ends on $date';
  }

  @override
  String siteMembershipCourses(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count courses',
      one: '1 course',
    );
    return '$_temp0';
  }

  @override
  String get courseMembershipTitle => 'For members';

  @override
  String courseMembershipPlans(String plans) {
    return 'This course comes with a membership on our website: $plans.';
  }

  @override
  String get courseMembershipAny =>
      'This course comes with a membership on our website.';

  @override
  String get courseMembershipWebsite => 'See memberships on the website';

  @override
  String get couponHave => 'Have a coupon?';

  @override
  String get couponCode => 'Coupon code';

  @override
  String get couponApply => 'Apply';

  @override
  String get couponRemove => 'Remove coupon';

  @override
  String couponApplied(String code) {
    return '$code applied';
  }

  @override
  String couponAtCheckout(String code) {
    return '$code is applied at checkout.';
  }

  @override
  String couponNotApplied(String code) {
    return '$code doesn\'t apply.';
  }

  @override
  String get cartDiscount => 'Discount';

  @override
  String get cartShipping => 'Shipping';

  @override
  String get cartTaxes => 'Taxes';

  @override
  String get cartTotal => 'Total';

  @override
  String get plusShippingAtCheckout => 'Plus shipping and taxes at checkout.';

  @override
  String get notifyOrderUpdates => 'Order updates';

  @override
  String get requestReturn => 'Return this order';

  @override
  String get returnReasonTitle => 'Why are you returning it?';

  @override
  String get returnReasonDamaged => 'It arrived damaged';

  @override
  String get returnReasonWrongItem => 'Wrong item';

  @override
  String get returnReasonNotAsDescribed => 'Not as described';

  @override
  String get returnReasonNoLongerNeeded => 'No longer needed';

  @override
  String get returnReasonOther => 'Another reason';

  @override
  String get returnNote => 'Note for the shop (optional)';

  @override
  String get returnNoteRequired => 'Tell the shop why';

  @override
  String get sendReturnRequest => 'Send request';

  @override
  String get returnRequested => 'Return requested. The shop will answer here.';

  @override
  String get returnStatusRequested => 'Return requested';

  @override
  String get returnStatusApproved => 'Return approved';

  @override
  String get returnStatusDeclined => 'Return declined';

  @override
  String returnShopReply(String reply) {
    return 'The shop: $reply';
  }

  @override
  String get myPoints => 'My points';

  @override
  String pointsBalance(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count points',
      one: '1 point',
    );
    return '$_temp0';
  }

  @override
  String pointsWorth(String value) {
    return 'Worth $value off your next orders';
  }

  @override
  String pointsRule(String spend, String value) {
    return 'Earn 1 point for every $spend you spend on products. Each point is worth $value.';
  }

  @override
  String cartPointsFrom(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Use them once you have $count points.',
      one: 'Use them once you have 1 point.',
    );
    return '$_temp0';
  }

  @override
  String cartUsePoints(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Use $count points',
      one: 'Use 1 point',
    );
    return '$_temp0';
  }

  @override
  String cartPointsWorth(String value) {
    return '$value off this order';
  }

  @override
  String get cartPointsDiscount => 'Points';

  @override
  String get pointsHistory => 'History';

  @override
  String get pointsReasonEarned => 'Earned';

  @override
  String get pointsReasonUsed => 'Used';

  @override
  String get pointsReasonGivenBack => 'Given back';

  @override
  String get pointsReasonTakenBack => 'Taken back';

  @override
  String get noPointsYet =>
      'No points yet. You earn them when your orders are completed.';

  @override
  String orderPointsUsed(int count, String amount) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count points used: −$amount',
      one: '1 point used: −$amount',
    );
    return '$_temp0';
  }

  @override
  String orderPointsEarned(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count points earned',
      one: '1 point earned',
    );
    return '$_temp0';
  }

  @override
  String cartTaxIncluded(String amount, String tax) {
    return 'Includes $amount $tax';
  }

  @override
  String payOutsideDue(String total, String date, String number) {
    return 'Pay $total by $date as shown below, and give the order number $number with your payment. The shop confirms your order once the payment arrives.';
  }

  @override
  String get pageFormSent => 'Sent. Thank you.';

  @override
  String get pageFormSignIn => 'Sign in to send';

  @override
  String get pageFormRequired => 'This field is required';

  @override
  String get pageFormInvalidEmail => 'Enter a valid email';

  @override
  String get pageFormInvalidPhone => 'Enter a valid phone number';

  @override
  String get pageFormInvalidNumber => 'Enter a number';

  @override
  String get pageFormChooseOne => 'Choose one';

  @override
  String storePricePerMonth(String price) {
    return '$price / month';
  }

  @override
  String storePricePerYear(String price) {
    return '$price / year';
  }

  @override
  String get storeSubscribe => 'Subscribe';

  @override
  String get storeMembershipSubscribe =>
      'Subscribe to a membership to open this course.';

  @override
  String storeSubscriptionTerms(String store) {
    return 'Payment is charged to your $store account when you confirm the purchase. The subscription renews automatically at the same price each period until you cancel it. You can manage or cancel it in your $store account settings.';
  }

  @override
  String get storeManageSubscription => 'Manage subscription';

  @override
  String get storeRestorePurchases => 'Restore purchases';

  @override
  String get storePurchasesGroup => 'Purchases';

  @override
  String get storeRestored => 'Your purchases are restored.';

  @override
  String get storeRestoredNone =>
      'There are no purchases to restore for this account.';

  @override
  String get storePending =>
      'Waiting for payment. You\'ll get access once the payment is complete.';

  @override
  String get storeMembershipActive => 'Your membership is active.';

  @override
  String get storeRetryLater =>
      'Your purchase went through. We couldn\'t confirm it just now and will try again automatically.';

  @override
  String get storeInvalidReceipt =>
      'This purchase couldn\'t be used. If you were charged, contact us.';

  @override
  String get storePurchaseInUse =>
      'This purchase belongs to another account in this app. Sign in with that account to use it.';

  @override
  String get storePurchaseEnded => 'This purchase has ended or was refunded.';

  @override
  String get storePurchaseFailed =>
      'The purchase didn\'t go through. Try again.';

  @override
  String get storeUnavailable =>
      'Purchases aren\'t available on this device right now.';

  @override
  String get headerSearch => 'Search';

  @override
  String get tabSend => 'Send';

  @override
  String get tabShipments => 'My shipments';

  @override
  String get tabCourier => 'Courier';

  @override
  String get sendTitle => 'Send a parcel';

  @override
  String get sendService => 'Service';

  @override
  String get sendPickup => 'Pickup';

  @override
  String get sendDropoff => 'Drop-off';

  @override
  String get placeAddress => 'Address';

  @override
  String get placeDetails => 'Building, floor, landmark (optional)';

  @override
  String get placeUseMyLocation => 'My location';

  @override
  String get placePasteLink => 'Paste a maps link';

  @override
  String get placeOnMap => 'On the map';

  @override
  String get placeLocated => 'Location set';

  @override
  String get placeNotLocated => 'No location yet (optional)';

  @override
  String get placeLocationNeeded =>
      'Set this place with your location, a maps link or the map: the price is by distance.';

  @override
  String get placeRemoveLocation => 'Remove';

  @override
  String get pasteLinkTitle => 'Paste a maps link';

  @override
  String get pasteLinkHint =>
      'A Google Maps or Apple Maps link, or a location shared on WhatsApp';

  @override
  String get pasteLinkUse => 'Use this place';

  @override
  String get pasteLinkFailed => 'We couldn\'t find a place in this link.';

  @override
  String get locateOff => 'Turn on location in your phone\'s settings.';

  @override
  String get locateDenied =>
      'Allow the app to use your location in your phone\'s settings.';

  @override
  String get locateFailed =>
      'We couldn\'t find where you are. Try again or set the place on the map.';

  @override
  String get mapPickTitle => 'Move the map to the place';

  @override
  String get mapPickConfirm => 'Use this place';

  @override
  String get sendZone => 'Area';

  @override
  String get sendRecipient => 'Recipient';

  @override
  String get recipientName => 'Name';

  @override
  String get recipientPhone => 'Mobile number';

  @override
  String get sendParcelSection => 'Parcel';

  @override
  String get parcelSmall => 'Small';

  @override
  String get parcelMedium => 'Medium';

  @override
  String get parcelLarge => 'Large';

  @override
  String get parcelDescription => 'What\'s inside (optional)';

  @override
  String get sendNotes => 'Notes for the courier (optional)';

  @override
  String get sendPayment => 'Payment';

  @override
  String get payCash => 'Cash to the courier';

  @override
  String get payCard => 'Card';

  @override
  String get sendPrice => 'Price';

  @override
  String get sendPriceCalculating => 'Calculating…';

  @override
  String get sendPriceMissing => 'Enter both addresses to see the price.';

  @override
  String distanceKm(String km) {
    return '$km km';
  }

  @override
  String get sendButton => 'Send the parcel';

  @override
  String get sendSignIn => 'Sign in to send';

  @override
  String get sendFillPlace => 'Enter the pickup and drop-off addresses.';

  @override
  String get sendFillRecipient =>
      'Enter the recipient\'s name and mobile number.';

  @override
  String get sendSent => 'Sent. We\'ll tell you when a courier is on the way.';

  @override
  String get sendPaid => 'Paid. Your parcel is waiting for a courier.';

  @override
  String get loadingShipments => 'Loading shipments';

  @override
  String get noShipmentsTitle => 'No shipments yet';

  @override
  String get noShipmentsMessage =>
      'Parcels you send show here, with each stage.';

  @override
  String get shipmentsSignInTitle => 'Your shipments';

  @override
  String get shipmentsSignInMessage =>
      'Sign in to send parcels and follow them.';

  @override
  String shipmentHeading(String reference) {
    return 'Shipment $reference';
  }

  @override
  String get shipmentAwaitingPayment => 'Waiting for payment';

  @override
  String get shipmentPending => 'Waiting for a courier';

  @override
  String get shipmentAssigned => 'Courier on the way to pick up';

  @override
  String get shipmentPickedUp => 'Picked up';

  @override
  String get shipmentOnTheWay => 'On the way';

  @override
  String get shipmentDelivered => 'Delivered';

  @override
  String get shipmentFailed => 'Couldn\'t be delivered';

  @override
  String get shipmentCancelled => 'Cancelled';

  @override
  String get shipmentCourier => 'Courier';

  @override
  String get callCourier => 'Call';

  @override
  String get shipmentWaitingCourier =>
      'We\'re finding a courier for your parcel.';

  @override
  String trackingCourierAt(String time) {
    return 'The courier\'s position at $time';
  }

  @override
  String get trackingOpenMap => 'Open in maps';

  @override
  String get trackingNoPosition =>
      'You\'ll see where the courier is once they share their position.';

  @override
  String get paymentPaid => 'Paid';

  @override
  String get paymentUnpaid => 'Not paid yet';

  @override
  String get payNow => 'Pay now';

  @override
  String get cancelShipment => 'Cancel the shipment';

  @override
  String get cancelShipmentConfirm => 'Cancel this shipment?';

  @override
  String get cancelShipmentYes => 'Cancel it';

  @override
  String get keepIt => 'Keep it';

  @override
  String get shipmentCancelledToast => 'Cancelled.';

  @override
  String get shipmentStages => 'Stages';

  @override
  String get directionsButton => 'Directions';

  @override
  String get courierTitle => 'Courier';

  @override
  String get courierOnDuty => 'On duty';

  @override
  String get courierOffDutyHint => 'Off duty: you\'re not offered new jobs.';

  @override
  String courierDeliveredToday(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count delivered today',
      one: '1 delivered today',
      zero: 'Nothing delivered today yet',
    );
    return '$_temp0';
  }

  @override
  String get courierMyJobs => 'My jobs';

  @override
  String get courierWaiting => 'Waiting';

  @override
  String get courierDone => 'Done';

  @override
  String get loadingJobs => 'Loading jobs';

  @override
  String get noJobsTitle => 'No jobs here';

  @override
  String get noJobsMessage => 'New jobs show here, and you get a notification.';

  @override
  String get noWaitingTitle => 'No jobs are waiting';

  @override
  String get noWaitingOffDuty => 'Go on duty to see waiting jobs.';

  @override
  String get notCourierTitle => 'For our couriers';

  @override
  String get notCourierMessage =>
      'This screen is for the company\'s couriers. Ask the company to add your number.';

  @override
  String get customerView => 'Customer view';

  @override
  String get sharingLocation =>
      'While a parcel is on the way and this screen is open, its customer sees where you are.';

  @override
  String jobTitle(String reference) {
    return 'Job $reference';
  }

  @override
  String jobCollect(String amount) {
    return 'Collect $amount';
  }

  @override
  String jobCollectBanner(String amount) {
    return 'Collect $amount in cash at the drop-off.';
  }

  @override
  String get jobPaidByCard => 'Paid by card: nothing to collect.';

  @override
  String get jobPhonesAfterTaking => 'The numbers show once you take the job.';

  @override
  String callSender(String name) {
    return 'Call $name';
  }

  @override
  String callRecipient(String name) {
    return 'Call $name';
  }

  @override
  String get jobTake => 'Take this job';

  @override
  String get jobTaken => 'It\'s yours. Go to the pickup.';

  @override
  String get jobUpdated => 'Saved. The customer was told.';

  @override
  String get deliveredDone => 'Delivered. Well done.';

  @override
  String get stepPickedUp => 'I picked it up';

  @override
  String get stepOnTheWay => 'On my way';

  @override
  String get stepDelivered => 'Delivered';

  @override
  String get stepFailed => 'Couldn\'t deliver';

  @override
  String get stepReleased => 'Give the job back';

  @override
  String get releaseConfirm =>
      'Give this job back? Another courier will take it.';

  @override
  String get failReasonTitle => 'Why couldn\'t it be delivered?';

  @override
  String get failReasonHint => 'Like: nobody answered';

  @override
  String get failReasonSend => 'Send';

  @override
  String get courierMode => 'Courier mode';

  @override
  String get tabRestaurants => 'Restaurants';

  @override
  String get tabFoodOrders => 'My orders';

  @override
  String get tabRestaurantDesk => 'Restaurant';

  @override
  String get restaurantMode => 'Restaurant mode';

  @override
  String get restaurantsSearchHint => 'Search restaurants and dishes';

  @override
  String get cuisineAll => 'All';

  @override
  String get loadingRestaurants => 'Loading restaurants';

  @override
  String get noRestaurantsTitle => 'No restaurants here yet';

  @override
  String get noRestaurantsMessage =>
      'Try another search or cuisine, or come back later.';

  @override
  String get restaurantClosed => 'Closed';

  @override
  String restaurantOpensAt(String time) {
    return 'Opens $time';
  }

  @override
  String get restaurantBusy => 'Busy now';

  @override
  String get restaurantNoDelivery => 'Doesn\'t deliver to you';

  @override
  String restaurantMinutes(int minutes) {
    return '$minutes min';
  }

  @override
  String restaurantMinOrder(String amount) {
    return 'Min. $amount';
  }

  @override
  String restaurantFee(String amount) {
    return 'Delivery $amount';
  }

  @override
  String get dishSoldOut => 'Sold out';

  @override
  String get dishPopular => 'Popular';

  @override
  String get dishNote => 'Note for the kitchen (optional)';

  @override
  String get foodAdded => 'Added to your cart.';

  @override
  String get cartReplaceTitle => 'Start a new cart?';

  @override
  String cartReplaceMessage(String restaurant) {
    return 'Your cart has dishes from $restaurant. Adding this one empties it.';
  }

  @override
  String get cartReplaceYes => 'Start a new cart';

  @override
  String foodViewCart(int count) {
    return 'View cart ($count)';
  }

  @override
  String get foodCartTitle => 'Your order';

  @override
  String get foodCartEmptyTitle => 'Your cart is empty';

  @override
  String get foodCartEmptyMessage => 'Choose a restaurant and add dishes.';

  @override
  String get foodDeliverTo => 'Deliver to';

  @override
  String get foodSubtotal => 'Subtotal';

  @override
  String get foodDeliveryFee => 'Delivery';

  @override
  String get foodTotal => 'Total';

  @override
  String get foodTotalMissing => 'Enter the address to see the total.';

  @override
  String get foodYourPhone => 'Your mobile number, for the courier';

  @override
  String get foodPlaceOrder => 'Place order';

  @override
  String get foodSignInToOrder => 'Sign in to order';

  @override
  String get foodFillAddress => 'Enter the delivery address.';

  @override
  String get foodFillPhone =>
      'Enter your mobile number so the courier can call you.';

  @override
  String get foodOrderSent => 'Your order was sent to the restaurant.';

  @override
  String get foodOrderPaid => 'Paid. Your order went to the restaurant.';

  @override
  String foodEta(int minutes) {
    return 'About $minutes min';
  }

  @override
  String get foodAwaitingPayment => 'Waiting for payment';

  @override
  String get foodPlaced => 'Sent to the restaurant';

  @override
  String get foodAccepted => 'Being prepared';

  @override
  String get foodReady => 'Ready for the courier';

  @override
  String get foodPickedUp => 'Picked up';

  @override
  String get foodOnTheWay => 'On the way';

  @override
  String get foodDelivered => 'Delivered';

  @override
  String get foodRejected => 'Not accepted';

  @override
  String get foodCancelled => 'Cancelled';

  @override
  String get foodFailed => 'Couldn\'t be delivered';

  @override
  String foodOrderHeading(String reference) {
    return 'Order $reference';
  }

  @override
  String foodReadyAt(String time) {
    return 'Ready around $time';
  }

  @override
  String get rejectClosing => 'The restaurant is closing';

  @override
  String get rejectTooBusy => 'Too busy right now';

  @override
  String get rejectItemUnavailable => 'Something isn\'t available';

  @override
  String get rejectOther => 'Another reason';

  @override
  String get foodCancel => 'Cancel order';

  @override
  String get foodCancelConfirm => 'Cancel this order?';

  @override
  String get foodCancelledToast => 'Order cancelled.';

  @override
  String get foodCallRestaurant => 'Call the restaurant';

  @override
  String get foodRestaurant => 'Restaurant';

  @override
  String get foodDishes => 'Dishes';

  @override
  String get foodWaitingRestaurant =>
      'Waiting for the restaurant to accept it.';

  @override
  String get foodRateTitle => 'Rate your order';

  @override
  String get rateRestaurant => 'The restaurant';

  @override
  String get rateCourier => 'The courier';

  @override
  String get rateComment => 'Anything to add? (optional)';

  @override
  String get rateSend => 'Send rating';

  @override
  String get rateThanks => 'Thanks for rating.';

  @override
  String get ratePickStars => 'Choose the restaurant\'s stars.';

  @override
  String foodRated(int stars) {
    return 'You rated it $stars out of 5.';
  }

  @override
  String rateStar(int stars) {
    return '$stars stars';
  }

  @override
  String get loadingFoodOrders => 'Loading your orders';

  @override
  String get noFoodOrdersTitle => 'No orders yet';

  @override
  String get noFoodOrdersMessage => 'Your food orders show here.';

  @override
  String get foodOrderFood => 'Order food';

  @override
  String get foodOrdersSignInTitle => 'Sign in to see your orders';

  @override
  String get foodOrdersSignInMessage =>
      'Your orders and where they are show here.';

  @override
  String get deskNew => 'New';

  @override
  String get deskPreparing => 'Preparing';

  @override
  String get deskDone => 'Done';

  @override
  String get deskAccepting => 'Taking orders';

  @override
  String deskPausedUntil(String time) {
    return 'Paused until $time';
  }

  @override
  String get deskClosedHours => 'Closed by its opening hours';

  @override
  String deskToday(int count, String sales) {
    return 'Today: $count orders · $sales';
  }

  @override
  String get deskPause => 'Pause new orders';

  @override
  String get deskPauseFor => 'Pause new orders for';

  @override
  String get deskOpenAgain => 'Take orders again';

  @override
  String get notRestaurantTitle => 'For our restaurants';

  @override
  String get notRestaurantMessage =>
      'This screen is for the staff of the restaurants we deliver for.';

  @override
  String get loadingRestaurantOrders => 'Loading orders';

  @override
  String get noRestaurantOrdersTitle => 'No orders here';

  @override
  String get noRestaurantOrdersMessage =>
      'New orders show here as they come in.';

  @override
  String get deskAccept => 'Accept';

  @override
  String get deskAcceptTitle => 'Ready in how many minutes?';

  @override
  String get deskAccepted => 'Accepted. The customer was told.';

  @override
  String get deskReject => 'Can\'t take it';

  @override
  String get deskRejectTitle => 'Why can\'t you take it?';

  @override
  String get deskRejectNote => 'Note for the customer (optional)';

  @override
  String get deskRejected => 'Turned down. The customer was told.';

  @override
  String get deskMarkReady => 'Ready for the courier';

  @override
  String get deskMarkedReady => 'Marked ready.';

  @override
  String get deskCustomer => 'Customer';

  @override
  String get tabRide => 'Ride';

  @override
  String get tabMyRides => 'My rides';

  @override
  String get tabDriver => 'Driver';

  @override
  String get rideWhereTo => 'Where to?';

  @override
  String get ridePickup => 'Pickup';

  @override
  String get rideDropoff => 'Drop-off';

  @override
  String get rideMyLocation => 'My location';

  @override
  String get rideWhen => 'When';

  @override
  String get rideNow => 'Now';

  @override
  String get rideLater => 'Later';

  @override
  String rideScheduledFor(String time) {
    return 'Pickup at $time';
  }

  @override
  String get rideChooseCar => 'Choose a ride';

  @override
  String get rideSignInForFares => 'Sign in to see the fares.';

  @override
  String get rideFillPlaces =>
      'Set the pickup and the drop-off with your location, a maps link or the map.';

  @override
  String rideTrip(String km, int minutes) {
    return '$km km · about $minutes min';
  }

  @override
  String get rideMeteredNote => 'The meter sets the final fare';

  @override
  String rideSeats(int seats) {
    String _temp0 = intl.Intl.pluralLogic(
      seats,
      locale: localeName,
      other: '$seats seats',
      one: '1 seat',
    );
    return '$_temp0';
  }

  @override
  String ridePickupIn(int minutes) {
    return '$minutes min away';
  }

  @override
  String get rideNoneNearby => 'No car nearby now';

  @override
  String rideDiscount(String amount) {
    return 'Promo code: $amount off';
  }

  @override
  String ridePreviousFee(String amount) {
    return 'Includes $amount from your last cancelled ride';
  }

  @override
  String get ridePromoCode => 'Promo code (optional)';

  @override
  String get rideNotes => 'Note for the driver';

  @override
  String get rideCardAfter => 'You pay by card once the ride ends.';

  @override
  String get rideRequest => 'Request a ride';

  @override
  String get rideBook => 'Book the ride';

  @override
  String get rideScheduled => 'Booked';

  @override
  String get rideSearching => 'Looking for a driver';

  @override
  String get rideAccepted => 'Driver on the way';

  @override
  String get rideArrived => 'Driver is here';

  @override
  String get rideInProgress => 'On the way';

  @override
  String get rideCompleted => 'Completed';

  @override
  String get rideCancelled => 'Cancelled';

  @override
  String get rideNoDriver => 'No driver found';

  @override
  String get rideSearchingHint => 'We\'re asking the nearest drivers.';

  @override
  String get rideArrivedHint => 'Your driver is waiting at the pickup.';

  @override
  String get rideNoDriverHint =>
      'No driver took it. Try again in a few minutes.';

  @override
  String get rideTryAgain => 'Try again';

  @override
  String rideHeading(String reference) {
    return 'Ride $reference';
  }

  @override
  String get ridePin => 'Your code';

  @override
  String get ridePinHint => 'Tell your driver this code when you get in.';

  @override
  String get rideCall => 'Call';

  @override
  String rideDriverSeen(String time) {
    return 'Driver\'s position at $time';
  }

  @override
  String get rideShare => 'Share the ride';

  @override
  String rideShareText(String url) {
    return 'Follow my ride: $url';
  }

  @override
  String get rideSos => 'Emergency';

  @override
  String get rideSosTitle => 'Emergency call';

  @override
  String rideSosMessage(String number) {
    return 'Call $number? Use it only in an emergency.';
  }

  @override
  String get rideSosCall => 'Call now';

  @override
  String get rideCancel => 'Cancel the ride';

  @override
  String get rideCancelConfirm => 'Why are you cancelling?';

  @override
  String rideCancelFeeNote(String fee, int minutes) {
    return 'Cancelling more than $minutes min after a driver accepted costs $fee, added to your next ride.';
  }

  @override
  String get rideReasonChangedPlans => 'My plans changed';

  @override
  String get rideReasonDriverLate => 'The driver is taking too long';

  @override
  String get rideReasonDriverAsked => 'The driver asked me to cancel';

  @override
  String get rideReasonWrongPlace => 'Wrong pickup place';

  @override
  String get rideReasonOther => 'Something else';

  @override
  String get rideCancelledToast => 'Ride cancelled.';

  @override
  String rideCancelledFee(String fee) {
    return 'Ride cancelled. $fee is added to your next ride.';
  }

  @override
  String get rideCancelledByYou => 'You cancelled it';

  @override
  String get rideCancelledByCompany => 'Cancelled by the company';

  @override
  String rideFeeCharged(String fee) {
    return 'Fee: $fee';
  }

  @override
  String get rideFare => 'Fare';

  @override
  String get rideFareEstimate => 'Estimated fare';

  @override
  String get ridePaid => 'Paid. Thank you.';

  @override
  String get rideRateTitle => 'How was your driver?';

  @override
  String rideRated(int stars) {
    return 'You rated your driver $stars out of 5.';
  }

  @override
  String get myRidesSignInTitle => 'Sign in to see your rides';

  @override
  String get myRidesSignInMessage => 'Your rides and their receipts show here.';

  @override
  String get loadingRides => 'Loading the rides';

  @override
  String get noRidesTitle => 'No rides yet';

  @override
  String get noRidesMessage => 'Where would you like to go?';

  @override
  String get driverTitle => 'Driver';

  @override
  String get riderView => 'Rider view';

  @override
  String get driverMode => 'Driver mode';

  @override
  String get notDriverTitle => 'For our drivers';

  @override
  String get notDriverMessage =>
      'This screen is for the company\'s drivers. Ask the company to add your number.';

  @override
  String get driverOnline => 'Online';

  @override
  String get driverOfflineHint => 'Go online to get rides.';

  @override
  String driverToday(int rides, String earned) {
    String _temp0 = intl.Intl.pluralLogic(
      rides,
      locale: localeName,
      other: '$rides rides today · $earned',
      one: '1 ride today · $earned',
      zero: 'No rides today yet',
    );
    return '$_temp0';
  }

  @override
  String get driverWaiting =>
      'Waiting for a ride. Keep this screen open: your position is shared while you are online.';

  @override
  String get driverSharing =>
      'While you are online and this screen is open, your position is shared with the company and your rider.';

  @override
  String get driverOffer => 'New ride';

  @override
  String driverSecondsLeft(int seconds) {
    return '$seconds s';
  }

  @override
  String driverPickupKm(String km) {
    return '$km km to the pickup';
  }

  @override
  String get driverAccept => 'Accept';

  @override
  String get driverDecline => 'Decline';

  @override
  String get driverOpenRide => 'Open my current ride';

  @override
  String get driverCurrent => 'Current';

  @override
  String get driverDone => 'Done';

  @override
  String get driverEarnings => 'Earnings';

  @override
  String get driverNoRides => 'No rides here';

  @override
  String get driverNoRidesMessage => 'Rides you take show here.';

  @override
  String get earningsToday => 'Today';

  @override
  String get earningsWeek => 'This week';

  @override
  String get earningsMonth => 'This month';

  @override
  String get earningsRides => 'Rides';

  @override
  String get earningsFares => 'Fares';

  @override
  String get earningsCash => 'Cash collected';

  @override
  String get earningsCompany => 'Company\'s share';

  @override
  String get earningsEarned => 'You made';

  @override
  String earningsRidesCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count rides',
      one: '1 ride',
    );
    return '$_temp0';
  }

  @override
  String get driverArrived => 'I\'ve arrived';

  @override
  String get driverStart => 'Start the ride';

  @override
  String get driverEnd => 'End the ride';

  @override
  String driverWaitingSince(String time) {
    return 'Waiting since $time';
  }

  @override
  String driverCollect(String amount) {
    return 'Collect $amount in cash.';
  }

  @override
  String get driverCardRide => 'The rider pays by card in the app.';

  @override
  String get driverRider => 'Rider';

  @override
  String get driverPinTitle => 'Rider\'s code';

  @override
  String get driverPinHint =>
      'Ask the rider for the 4-digit code in their app.';

  @override
  String get driverCancelTitle => 'Cancel this ride?';

  @override
  String driverNoShowAfter(int minutes) {
    return 'If the rider doesn\'t come, you can cancel $minutes min after arriving. Otherwise the ride goes to another driver.';
  }

  @override
  String get driverCancelNoShowHint =>
      'The rider didn\'t come: the company\'s cancellation fee is charged to them.';

  @override
  String get driverCantMakeIt => 'I can\'t make it';

  @override
  String get driverNoShow => 'The rider didn\'t come';

  @override
  String get ridePayCash => 'Cash to the driver';

  @override
  String get teachersTitle => 'Teachers';

  @override
  String get teachersSearch => 'Search teachers or subjects';

  @override
  String get teachersEmpty => 'No teachers here yet';

  @override
  String get teachersAllSubjects => 'All';

  @override
  String get teacherFeatured => 'Featured';

  @override
  String teacherCourseCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count courses',
      one: '1 course',
      zero: 'No courses yet',
    );
    return '$_temp0';
  }

  @override
  String teacherStudentCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count students',
      one: '1 student',
    );
    return '$_temp0';
  }

  @override
  String teacherFollowerCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count followers',
      one: '1 follower',
    );
    return '$_temp0';
  }

  @override
  String get teacherFollow => 'Follow';

  @override
  String get teacherFollowing => 'Following';

  @override
  String teacherFollowed(String name) {
    return 'You\'ll hear when $name publishes a new course.';
  }

  @override
  String teacherCoursesTitle(String name) {
    return 'Courses by $name';
  }

  @override
  String teacherRate(String name) {
    return 'Rate $name';
  }

  @override
  String get teacherRateHint => 'Join one of their courses to rate them.';

  @override
  String teacherRated(String name) {
    return 'Thanks for rating $name!';
  }

  @override
  String get teacherYourRating => 'Your rating';

  @override
  String get teachersSeeAll => 'See all teachers';

  @override
  String get teachHere => 'Teach here';

  @override
  String get teachIntro =>
      'Tell the academy who you are and what you\'d teach. Its answer shows here.';

  @override
  String get teachName => 'Your name';

  @override
  String get teachBio => 'About you';

  @override
  String get teachBioHint => 'Your experience, and what you would teach';

  @override
  String get teachSubjects => 'Subjects';

  @override
  String get teachSubjectsHint => 'Separated by commas, like Arabic, Grammar';

  @override
  String get teachSend => 'Send application';

  @override
  String get teachPending =>
      'Your application was sent. The academy will answer here.';

  @override
  String get teachApproved =>
      'You\'re one of the academy\'s teachers. Open the Teacher tab.';

  @override
  String get teachDeclined => 'The academy declined your application.';

  @override
  String teachNote(String note) {
    return 'The academy\'s note: $note';
  }

  @override
  String get teachApplyAgain => 'Apply again';

  @override
  String get tabTeacher => 'Teacher';

  @override
  String teacherShare(String percent) {
    return 'Your share: $percent%';
  }

  @override
  String get teacherTabCourses => 'Courses';

  @override
  String get teacherTabQuestions => 'Questions';

  @override
  String get teacherTabEarnings => 'Earnings';

  @override
  String get teacherNewCourse => 'New course';

  @override
  String get teacherNoCourses =>
      'Start your first course, add its lessons and send it to the academy for review.';

  @override
  String get stageDraft => 'Draft';

  @override
  String get stageInReview => 'With the academy';

  @override
  String get stageReturned => 'Needs changes';

  @override
  String get stagePublished => 'Published';

  @override
  String get stageHidden => 'Hidden';

  @override
  String get courseFieldTitle => 'Title';

  @override
  String get courseFieldDescription => 'Description';

  @override
  String courseFieldPrice(String currency) {
    return 'Price ($currency)';
  }

  @override
  String get courseFieldPriceHint => '0 for a free course';

  @override
  String get courseFieldLevel => 'Level';

  @override
  String get levelBeginner => 'Beginner';

  @override
  String get levelIntermediate => 'Intermediate';

  @override
  String get levelAdvanced => 'Advanced';

  @override
  String get courseFieldCategory => 'Category';

  @override
  String get courseNoCategory => 'None';

  @override
  String get courseCreate => 'Create course';

  @override
  String get courseSave => 'Save changes';

  @override
  String get courseEditDetails => 'Edit details';

  @override
  String get courseAddSection => 'Add a section';

  @override
  String get courseSectionTitle => 'Section title';

  @override
  String get courseAddLesson => 'Add a lesson';

  @override
  String get lessonFieldTitle => 'Lesson title';

  @override
  String get lessonFieldText => 'Text (optional)';

  @override
  String get lessonFieldVideo => 'Video address (YouTube, Vimeo or a link)';

  @override
  String get lessonPickFile => 'Upload a video or PDF';

  @override
  String lessonUploading(int percent) {
    return 'Uploading… $percent%';
  }

  @override
  String get lessonFieldMinutes => 'Length in minutes (optional)';

  @override
  String get lessonFieldPreview => 'Free preview: open before joining';

  @override
  String get lessonNeedsContent => 'Add a video, a PDF or some text.';

  @override
  String get lessonFileTooBig => 'This file is too big.';

  @override
  String get lessonFileType => 'Choose an MP4, MOV or WebM video, or a PDF.';

  @override
  String get lessonKindVideo => 'Video';

  @override
  String get lessonKindPdf => 'PDF';

  @override
  String get lessonKindText => 'Text';

  @override
  String get lessonRemove => 'Remove the lesson';

  @override
  String get courseSendForReview => 'Send for review';

  @override
  String get courseSentForReview =>
      'Sent. The academy will publish it or tell you what to change.';

  @override
  String get courseInReviewNote => 'The academy is checking this course.';

  @override
  String get coursePublishedNote =>
      'Students see this course. New lessons go live at once.';

  @override
  String get teacherNoQuestions => 'No questions from your students yet.';

  @override
  String get questionWaiting => 'Waiting for you';

  @override
  String get questionAnswered => 'Answered';

  @override
  String get periodLastMonth => 'Last month';

  @override
  String get periodYear => 'This year';

  @override
  String teacherSold(int count, String amount) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count sold · $amount',
      one: '1 sold · $amount',
      zero: 'Nothing sold',
    );
    return '$_temp0';
  }

  @override
  String teacherRefunds(String amount) {
    return 'Refunds: $amount';
  }

  @override
  String get teacherEarned => 'Your share';

  @override
  String get teacherPaidBy =>
      'Sales on the academy\'s payment page, less refunds. The academy pays you.';

  @override
  String get teacherEditProfile => 'Edit your profile';

  @override
  String get teacherProfileSaved => 'Saved.';

  @override
  String get tabSchool => 'School';

  @override
  String get tabClassroom => 'Classroom';

  @override
  String get schoolSignInTitle => 'Sign in to see your school';

  @override
  String get schoolSignInMessage =>
      'Use the mobile number you gave the school. Parents see each of their children.';

  @override
  String get schoolNotMemberTitle => 'This number isn\'t on the school\'s list';

  @override
  String get schoolNotMemberMessage =>
      'Ask the school to add the number you signed in with, then open this tab again.';

  @override
  String get schoolNoStudents => 'No student yet';

  @override
  String get schoolNoStudentsMessage =>
      'Ask the school to link your children to your number.';

  @override
  String get schoolForWorkersTitle => 'This tab is for students and parents';

  @override
  String get schoolForStaffMessage =>
      'What you need at work is in the Staff tab: checking in and out, your leave, the staff\'s news, the calendar and the library.';

  @override
  String get schoolForTeachersMessage =>
      'What you need at work is in the Classroom tab: your classes, checking in and out, the calendar and the exams.';

  @override
  String get schoolOpenStaff => 'Open Staff';

  @override
  String get schoolOpenClassroom => 'Open Classroom';

  @override
  String get schoolToday => 'Today';

  @override
  String schoolTodayDay(String day) {
    return 'Today, $day';
  }

  @override
  String get schoolNoLessonsToday => 'No lessons today.';

  @override
  String get schoolEverything => 'Your school';

  @override
  String get schoolHomework => 'Homework';

  @override
  String get schoolGrades => 'Grades';

  @override
  String get schoolAttendance => 'Attendance';

  @override
  String get schoolTimetable => 'Timetable';

  @override
  String get schoolFees => 'Fees';

  @override
  String get schoolNews => 'School news';

  @override
  String get schoolNoNews => 'No news yet.';

  @override
  String schoolRoom(String room) {
    return 'Room $room';
  }

  @override
  String get schoolNoTimetable => 'No timetable yet';

  @override
  String get schoolNoTimetableMessage =>
      'The school adds the week\'s lessons; they show here.';

  @override
  String feesDue(String amount) {
    return 'Due: $amount';
  }

  @override
  String get homeworkDue => 'To do';

  @override
  String get homeworkDone => 'Done';

  @override
  String get homeworkNoneDue => 'Nothing to do. Well done!';

  @override
  String get homeworkNoneDone => 'No homework here yet.';

  @override
  String homeworkDueOn(String date) {
    return 'Due $date';
  }

  @override
  String get homeworkHandedIn => 'Handed in';

  @override
  String get homeworkLate => 'Handed in late';

  @override
  String get homeworkYourWork => 'What was handed in';

  @override
  String get homeworkMark => 'Mark';

  @override
  String get homeworkAnswer => 'Your answer';

  @override
  String get homeworkAddPhoto => 'Take a photo';

  @override
  String get homeworkAddFile => 'Add a PDF or a picture';

  @override
  String get homeworkRemoveFile => 'Remove the file';

  @override
  String get homeworkFileType => 'Send a photo (JPEG, PNG or WebP) or a PDF.';

  @override
  String get homeworkFileTooBig =>
      'This file is too big: photos up to 20 MB, PDFs up to 200 MB.';

  @override
  String get homeworkNeedsSomething =>
      'Write your answer or add a photo or a PDF.';

  @override
  String get homeworkSend => 'Hand in';

  @override
  String get homeworkSendAgain => 'Hand in again';

  @override
  String get homeworkSent => 'Handed in. Your teacher sees it now.';

  @override
  String get gradesNone => 'No grades yet';

  @override
  String get gradesNoneMessage => 'Scores show here as teachers enter them.';

  @override
  String get gradesComing => 'Coming up';

  @override
  String get assessmentExam => 'Exam';

  @override
  String get assessmentQuiz => 'Quiz';

  @override
  String get assessmentAssignment => 'Assignment';

  @override
  String attendanceSince(String date) {
    return 'Since $date';
  }

  @override
  String get attendanceNone => 'No absences or late days. Keep it up!';

  @override
  String get attendancePresent => 'Present';

  @override
  String get attendanceAbsent => 'Absent';

  @override
  String get attendanceLate => 'Late';

  @override
  String get attendanceExcused => 'Excused';

  @override
  String get feesNone => 'No fees';

  @override
  String get feesNoneMessage =>
      'Fees the school adds show here, with a receipt for each payment.';

  @override
  String get feesStillDue => 'Still due';

  @override
  String get feesPayAtSchool =>
      'Pay at the school; the payment shows here with its receipt.';

  @override
  String get feeDue => 'Due';

  @override
  String feeDueOn(String date) {
    return 'Due by $date';
  }

  @override
  String get feePaid => 'Paid';

  @override
  String feePaidOn(String date) {
    return 'Paid on $date';
  }

  @override
  String feePay(String amount) {
    return 'Pay $amount';
  }

  @override
  String get feePaidThanks => 'Paid. The receipt is here.';

  @override
  String get feeReceipt => 'Receipt';

  @override
  String get classroomNotTeacher => 'For the school\'s teachers';

  @override
  String get classroomNotTeacherMessage =>
      'The school adds its teachers\' numbers; they sign in with them and their classes show here.';

  @override
  String get classroomClasses => 'Your classes';

  @override
  String get classroomNoClasses =>
      'No classes yet: the school adds you to its timetable.';

  @override
  String get classroomYourClass => 'Your class';

  @override
  String classroomStudents(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count students',
      one: '1 student',
    );
    return '$_temp0';
  }

  @override
  String get classroomTakeAttendance => 'Attendance';

  @override
  String get classroomWrite => 'Write to the class';

  @override
  String classroomWriteTo(String name) {
    return 'Write to $name';
  }

  @override
  String get classroomAssessments => 'Exams and scores';

  @override
  String get classroomGiveHomework => 'Give homework';

  @override
  String get classroomNoHomework => 'No homework given yet.';

  @override
  String get classroomNewAssessment => 'New exam or quiz';

  @override
  String get classroomNoAssessments => 'No exams or quizzes yet.';

  @override
  String classroomHandedIn(int done, int total, int marked) {
    return '$done of $total handed in · $marked marked';
  }

  @override
  String classroomScored(int count, String max) {
    return '$count scored · out of $max';
  }

  @override
  String classroomOutOf(String max) {
    return 'out of $max';
  }

  @override
  String get classroomSubject => 'Subject';

  @override
  String get classroomTitle => 'Title';

  @override
  String get classroomInstructions => 'Instructions (optional)';

  @override
  String get classroomDue => 'Due';

  @override
  String get classroomDate => 'Date';

  @override
  String get classroomChooseDay => 'Choose';

  @override
  String get classroomFullMark => 'Full mark';

  @override
  String get classroomGive => 'Give';

  @override
  String get classroomAdd => 'Add';

  @override
  String get classroomHomeworkMissing =>
      'Choose the subject, write a title and choose the due day.';

  @override
  String get classroomHomeworkGiven =>
      'Given. The class and their families were told.';

  @override
  String get classroomAssessmentMissing =>
      'Choose the subject, and write a title, the full mark and the day.';

  @override
  String get classroomMessage => 'Message';

  @override
  String get classroomMessageMissing => 'Write a title and the message.';

  @override
  String get classroomMessageSent => 'Sent to the class and their families.';

  @override
  String classroomAttendanceOf(String name) {
    return 'Attendance: $name';
  }

  @override
  String get classroomNotTaken =>
      'Not taken yet: everyone is present until you change it.';

  @override
  String get classroomNoStudents => 'No students in this class yet.';

  @override
  String get classroomSaveAttendance => 'Save attendance';

  @override
  String get classroomAttendanceSaved =>
      'Saved. Families of those absent or late were told.';

  @override
  String get classroomNotHandedIn => 'Not handed in';

  @override
  String get classroomMarkHint => 'Like 9/10, A or Excellent';

  @override
  String get classroomFeedback => 'Feedback (optional)';

  @override
  String get classroomMarkMissing => 'Write the mark.';

  @override
  String get classroomSaveScores => 'Save scores';

  @override
  String get classroomScoresSaved =>
      'Saved. Students and families were told of new scores.';

  @override
  String classroomScoreRange(String max) {
    return 'A score is from 0 to $max.';
  }

  @override
  String taxiNearby(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count taxis near you',
      one: '1 taxi near you',
      zero: 'No free taxis near you',
    );
    return '$_temp0';
  }

  @override
  String taxiNearest(int minutes) {
    return 'the nearest $minutes min away';
  }

  @override
  String get taxiWhereFrom => 'Where from?';

  @override
  String taxiFrom(String place) {
    return 'From: $place';
  }

  @override
  String taxiTo(String place) {
    return 'To: $place';
  }

  @override
  String taxiRequestType(String type) {
    return 'Request $type';
  }

  @override
  String taxiArrivingIn(int minutes) {
    return 'Arriving in $minutes min';
  }

  @override
  String get taxiLive => 'Live';

  @override
  String get taxiAvailable => 'Available for requests';

  @override
  String get taxiSearchHint => 'Search for a place';

  @override
  String get taxiSearchNone => 'No places found. Try other words.';

  @override
  String get taxiChooseOnMap => 'Choose on the map';

  @override
  String get taxiOnMap => 'Pinned on the map';

  @override
  String get taxiPlaceFailed => 'This place can\'t be used. Choose another.';

  @override
  String get assignmentTitle => 'Assignment';

  @override
  String assignmentOutOf(int points) {
    return 'Out of $points points';
  }

  @override
  String assignmentPassScore(int points) {
    return 'Pass score: $points';
  }

  @override
  String get assignmentWaiting =>
      'Handed in. Waiting for your teacher\'s grade.';

  @override
  String get assignmentReturned =>
      'Your teacher sent it back. Change it and hand it in again.';

  @override
  String assignmentGraded(int score, int max) {
    return 'Graded: $score of $max';
  }

  @override
  String get assignmentBelowPass => 'Below the pass score.';

  @override
  String get assignmentFeedback => 'Your teacher\'s note';

  @override
  String get liveClass => 'Live class';

  @override
  String get liveClasses => 'Live classes';

  @override
  String get liveUpcoming => 'Coming up';

  @override
  String get livePast => 'Past';

  @override
  String get liveNow => 'On now';

  @override
  String get liveEnded => 'This live class is over.';

  @override
  String get liveJoin => 'Join the live class';

  @override
  String get liveJoinSoon => 'You can join from 15 minutes before it starts.';

  @override
  String get liveStartsSoon => 'Starts soon. You can join now.';

  @override
  String get liveRecording => 'Watch the recording';

  @override
  String get liveNone => 'No live classes coming up.';

  @override
  String get liveNonePast => 'No past live classes yet.';

  @override
  String get lockedPreviousNotDone =>
      'Finish what comes before it in the course first.';

  @override
  String get lockedAccessEnded => 'Your access to this course has ended.';

  @override
  String get afterPrevious => 'After the one before';

  @override
  String get shortAnswerHint => 'Write your answer';

  @override
  String get quizReviewTitle => 'Your answers';

  @override
  String quizReviewYours(String answer) {
    return 'Your answer: $answer';
  }

  @override
  String quizReviewRight(String answer) {
    return 'Right answer: $answer';
  }

  @override
  String get quizReviewNone => 'No answer';

  @override
  String get quizReviewCorrect => 'Right';

  @override
  String get quizReviewWrong => 'Wrong';

  @override
  String get mapNotShown => 'Map not available';

  @override
  String get placesHome => 'Home';

  @override
  String get placesWork => 'Work';

  @override
  String get placesAddHome => 'Add home';

  @override
  String get placesAddWork => 'Add work';

  @override
  String get placesSetHome => 'Set your home';

  @override
  String get placesSetWork => 'Set your work';

  @override
  String get placesRecent => 'Recent';

  @override
  String get placesNoSearch =>
      'Choose a saved place, your position or a maps link.';

  @override
  String get placeFromLink => 'From a maps link';

  @override
  String get rideAdjustPickup => 'Adjust the pickup on the map';

  @override
  String get rideConfirmPickup => 'Confirm pickup';

  @override
  String get rideMovePin => 'Move the map to your pickup';

  @override
  String rideCarsNearby(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count cars near you',
      one: '1 car near you',
      zero: 'No free cars near you',
    );
    return '$_temp0';
  }

  @override
  String taxiDropoffIn(int minutes) {
    return 'At the drop-off in $minutes min';
  }

  @override
  String get rideReceipt => 'Receipt';

  @override
  String get navigateWith => 'Navigate with';

  @override
  String get navigateButton => 'Navigate';

  @override
  String get navigateToPickup => 'Navigate to the pickup';

  @override
  String get navigateToDropoff => 'Navigate to the drop-off';

  @override
  String trackingOnTheWayFrom(String place) {
    return 'On the way from $place to you';
  }

  @override
  String trackingArrivesIn(int minutes) {
    return 'Arrives in about $minutes min';
  }

  @override
  String get certificatePdf => 'Download the PDF';

  @override
  String get certificateShare => 'Share the certificate';

  @override
  String certificateShareText(String course, String url) {
    return 'My certificate for $course: $url';
  }

  @override
  String cohortStarts(String cohort, String date) {
    return '$cohort · starts $date';
  }

  @override
  String get teacherTabGrading => 'Grading';

  @override
  String get gradingToGrade => 'To grade';

  @override
  String get gradingGraded => 'Graded';

  @override
  String get gradingNone => 'Nothing to grade. Well done!';

  @override
  String get gradingNoneGraded => 'Nothing graded yet.';

  @override
  String get gradingSentBackLabel => 'Sent back';

  @override
  String gradingScore(int max) {
    return 'Score (out of $max)';
  }

  @override
  String get gradingNote => 'Note to the student';

  @override
  String get gradingSave => 'Save the grade';

  @override
  String get gradingSendBack => 'Send back for another try';

  @override
  String get gradingSaved => 'Graded. Your student sees it in the app.';

  @override
  String get gradingSentBack => 'Sent back to your student.';

  @override
  String get gradingNeedsNote => 'Write what to change before sending it back.';

  @override
  String gradingScoreRange(int max) {
    return 'Enter a score from 0 to $max.';
  }

  @override
  String get reportCard => 'Report card';

  @override
  String reportPeriod(String from, String to) {
    return '$from to $to';
  }

  @override
  String get reportOverall => 'Overall';

  @override
  String reportAttendance(int present, int absent, int late, int excused) {
    return 'Attendance: $present present, $absent absent, $late late, $excused excused.';
  }

  @override
  String get reportCardNone => 'No scores in this term yet.';

  @override
  String get classGradebook => 'Gradebook';

  @override
  String get gradebookNone => 'No students in this class yet.';

  @override
  String get gradebookStudent => 'Student';

  @override
  String get gradebookAbsent => 'Absent';

  @override
  String get liveCalendar => 'Calendar';

  @override
  String get liveNoneThisDay => 'No live class on this day.';

  @override
  String liveClassesCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count live classes',
      one: '1 live class',
    );
    return '$_temp0';
  }

  @override
  String get calendarPrevious => 'Previous month';

  @override
  String get calendarNext => 'Next month';

  @override
  String couponSaves(String discount, String total) {
    return '$discount off: you pay $total.';
  }

  @override
  String get couponContinue => 'Continue with the coupon';

  @override
  String get couponWithout => 'Continue without a coupon';

  @override
  String get schoolCalendar => 'Calendar';

  @override
  String get schoolExams => 'Exams';

  @override
  String get schoolBehaviour => 'Behaviour';

  @override
  String get calendarMonth => 'Month';

  @override
  String get calendarList => 'List';

  @override
  String get calendarNothingThisDay => 'Nothing on this day';

  @override
  String get calendarNothingAhead =>
      'Nothing on the calendar in the coming weeks';

  @override
  String get calendarAllDay => 'All day';

  @override
  String get calendarDayOff => 'No school';

  @override
  String get calendarExamDays => 'Exam days';

  @override
  String get calendarExam => 'Exam';

  @override
  String get calendarStaffOnly => 'Staff';

  @override
  String calendarDays(String from, String to) {
    return '$from to $to';
  }

  @override
  String calendarItems(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count items',
      one: '1 item',
    );
    return '$_temp0';
  }

  @override
  String get examsComing => 'Coming';

  @override
  String get examsDone => 'Done';

  @override
  String get examsNone => 'No exams on the timetable yet';

  @override
  String get examsNoneMessage =>
      'The school publishes the exams\' timetable here.';

  @override
  String examTime(String starts, String ends, int minutes) {
    return '$starts–$ends · $minutes min';
  }

  @override
  String get behaviourPoints => 'Points';

  @override
  String get behaviourMerits => 'Merits';

  @override
  String get behaviourNotes => 'Notes';

  @override
  String get behaviourNone => 'No merits or notes yet';

  @override
  String get behaviourFromSchool => 'From the school';

  @override
  String behaviourPointsValue(String points) {
    return '$points points';
  }

  @override
  String get behaviourWrite => 'Write a merit or a note';

  @override
  String behaviourFor(String name) {
    return 'For $name';
  }

  @override
  String get behaviourCategory => 'Category';

  @override
  String get behaviourNoteHint => 'A note for the family (optional)';

  @override
  String get behaviourSaved => 'Saved. The family sees it in the app.';

  @override
  String get behaviourChooseCategory => 'Choose a category';

  @override
  String get behaviourTakeBack => 'Take back';

  @override
  String get behaviourTakenBack => 'Taken back';

  @override
  String get behaviourLatest => 'Latest';

  @override
  String get behaviourNoCategories =>
      'The school hasn\'t set behaviour categories yet';

  @override
  String classroomDayOff(String title) {
    return 'No school: $title. Nobody is told of an absence on this day.';
  }

  @override
  String get schoolBus => 'School bus';

  @override
  String get busMorningTrip => 'Morning trip';

  @override
  String get busAfternoonTrip => 'Afternoon trip';

  @override
  String busRouteLine(String route, String plate) {
    return '$route · $plate';
  }

  @override
  String busYourStop(String stop, String time) {
    return 'Stop: $stop at $time';
  }

  @override
  String get busNotStarted => 'The bus hasn\'t left yet.';

  @override
  String get busOnTheWay => 'On its way';

  @override
  String busEtaMinutes(int minutes, String stop) {
    return 'About $minutes min to $stop';
  }

  @override
  String get busWaitingPosition => 'Waiting for the bus\'s position…';

  @override
  String get busEnded => 'This trip has ended.';

  @override
  String busOnSince(String time) {
    return 'On the bus since $time';
  }

  @override
  String busGotOffAt(String time) {
    return 'Got off at $time';
  }

  @override
  String get busAbsentToday => 'Marked absent on this trip';

  @override
  String busNoTrips(String name) {
    return 'No bus for $name';
  }

  @override
  String busNoTripsMessage(String name) {
    return 'The school hasn\'t put $name on a bus route.';
  }

  @override
  String get busStops => 'Stops';

  @override
  String get busDutyTitle => 'Bus duty';

  @override
  String get busDutySubtitle => 'Your routes and today\'s trips';

  @override
  String get busDriver => 'Driver';

  @override
  String get busSupervisor => 'Supervisor';

  @override
  String busStudents(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count students',
      one: '1 student',
    );
    return '$_temp0';
  }

  @override
  String get busStart => 'Start';

  @override
  String get busOpenTrip => 'Open';

  @override
  String get busDone => 'Ended';

  @override
  String get busWaitingDriver => 'The driver starts this trip.';

  @override
  String get busNoRoutes => 'No bus routes';

  @override
  String get busNoRoutesMessage =>
      'You don\'t drive or supervise any of the school\'s buses.';

  @override
  String get busSharing =>
      'Your phone shares the bus\'s position while this screen is open.';

  @override
  String get busLocationOff => 'Turn on location so families can see the bus.';

  @override
  String get busMarkOn => 'On';

  @override
  String get busMarkOff => 'Off';

  @override
  String get busMarkAbsent => 'Absent';

  @override
  String busCounts(int boarded, int off, int absent, int riders) {
    return '$boarded on · $off off · $absent absent · $riders in all';
  }

  @override
  String get busEndTrip => 'End the trip';

  @override
  String get busEndTitle => 'End the trip?';

  @override
  String get busEndMessage => 'Families stop seeing the bus on the map.';

  @override
  String busTripTitle(String route, String trip) {
    return '$route · $trip';
  }

  @override
  String get libraryTitle => 'Library';

  @override
  String get librarySearchHint => 'Title, author or ISBN';

  @override
  String get libraryAll => 'All';

  @override
  String libraryAvailable(int count) {
    return '$count on the shelf';
  }

  @override
  String get libraryAllOut => 'All copies are out';

  @override
  String get libraryEbook => 'E-book';

  @override
  String get libraryNoBooks => 'No books found';

  @override
  String get libraryNoBooksMessage => 'Try another title, author or category.';

  @override
  String get libraryBorrowed => 'Borrowed books';

  @override
  String libraryShelf(String shelf) {
    return 'Shelf $shelf';
  }

  @override
  String libraryCopies(int available, int copies) {
    return '$available of $copies on the shelf';
  }

  @override
  String get libraryRead => 'Read the e-book';

  @override
  String get libraryReserve => 'Reserve';

  @override
  String get libraryReserveFor => 'Reserve it for';

  @override
  String libraryReservedReady(String date) {
    return 'Held for you at the library until $date.';
  }

  @override
  String get libraryReservedWaiting =>
      'Reserved. You\'ll be told when a copy is held for you.';

  @override
  String libraryHoldReady(String name, String date) {
    return 'Held for $name until $date';
  }

  @override
  String libraryHoldWaiting(String name) {
    return '$name is waiting for a copy';
  }

  @override
  String get libraryCancelHold => 'Cancel the reservation';

  @override
  String get libraryOutNow => 'Out now';

  @override
  String libraryDue(String date) {
    return 'Due $date';
  }

  @override
  String libraryOverdue(String date) {
    return 'Overdue since $date';
  }

  @override
  String get libraryReservedSection => 'Reserved';

  @override
  String get libraryReturned => 'Returned before';

  @override
  String libraryReturnedOn(String date) {
    return 'Returned $date';
  }

  @override
  String get libraryNoLoans => 'No books borrowed';

  @override
  String get libraryNoLoansMessage =>
      'Books lent at the library\'s desk show here with their due dates.';

  @override
  String libraryLoanDays(int days) {
    return 'Books are lent for $days days.';
  }

  @override
  String get libraryAbout => 'About the book';

  @override
  String get schoolMessages => 'Messages';

  @override
  String get schoolMessagesWithTeachers => 'With your teachers';

  @override
  String get schoolMessagesWithFamilies => 'With your classes\' families';

  @override
  String get schoolMessagesOff =>
      'Your school hasn\'t turned on messages between teachers and families.';

  @override
  String get schoolMessagesOffice => 'The school\'s administration';

  @override
  String get schoolMessagesOfficeHint => 'Write to the school at any time.';

  @override
  String get schoolMessagesTeachers => 'Teachers';

  @override
  String get schoolMessagesFamilies => 'Parents and students';

  @override
  String schoolMessagesParentOf(String names) {
    return 'Parent of $names';
  }

  @override
  String get schoolMessagesClassTeacher => 'Class teacher';

  @override
  String get schoolMessagesTeacherFirst =>
      'The teacher writes first; you can answer then.';

  @override
  String schoolMessagesHours(String days, String from, String to) {
    return 'Messages can be sent on $days, $from to $to.';
  }

  @override
  String schoolMessagesOpensAt(String when) {
    return 'You can write again on $when.';
  }

  @override
  String get schoolMessagesClosed => 'The school closed this conversation.';

  @override
  String get schoolMessagesNotAllowed =>
      'The school doesn\'t allow messages here now.';

  @override
  String get schoolMessagesTextOnly => 'The school allows text messages only.';

  @override
  String get schoolMessagesAdminReads =>
      'The school\'s administration can read this conversation.';

  @override
  String get schoolMessagesPrivate =>
      'This conversation is private: the school reads it only if a message in it is reported.';

  @override
  String get schoolMessagesNone => 'No one to write to yet.';

  @override
  String get schoolMessagesWriteClass => 'Write to a whole class';

  @override
  String classMessageTitle(String name) {
    return 'Write to $name';
  }

  @override
  String get classMessageTo => 'Send to';

  @override
  String get classMessageParents => 'Parents';

  @override
  String get classMessageStudents => 'Students';

  @override
  String get classMessageFamilies => 'Parents and students';

  @override
  String get classMessageHint =>
      'Each one gets it on their own, and their answers come back to you only.';

  @override
  String classMessageSent(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Sent to $count people.',
      one: 'Sent to 1 person.',
    );
    return '$_temp0';
  }

  @override
  String classMessageNotInApp(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count people haven\'t signed in to the app yet.',
      one: '1 person hasn\'t signed in to the app yet.',
    );
    return '$_temp0';
  }

  @override
  String get classMessageMissing => 'Write the message first.';

  @override
  String get checkinTitle => 'Check in and out';

  @override
  String get checkinButton => 'Check in';

  @override
  String get checkoutButton => 'Check out';

  @override
  String get checkinCardTitle => 'Today at school';

  @override
  String get checkinStateNotYet => 'Not checked in yet';

  @override
  String get checkinStateIn => 'Checked in';

  @override
  String get checkinStateLeft => 'Checked out';

  @override
  String get checkinStateAbsent => 'Absent';

  @override
  String get checkinStateExcused => 'Excused';

  @override
  String get checkinStateLeave => 'On leave';

  @override
  String get checkinStateOff => 'Not a school day';

  @override
  String checkinInAt(String time) {
    return 'In at $time';
  }

  @override
  String checkinOutAt(String time) {
    return 'Out at $time';
  }

  @override
  String get checkinLate => 'Late';

  @override
  String get checkinLeftEarly => 'Left early';

  @override
  String checkinTimes(String starts, String ends, String late) {
    return '$starts–$ends · late from $late';
  }

  @override
  String get checkinCodeLabel => 'The gate\'s code';

  @override
  String get checkinCodeHint =>
      'The six digits on the school\'s screen at the gate';

  @override
  String get checkinWithLocation => 'Use my location';

  @override
  String get checkinBothNote =>
      'Your school asks for the gate\'s code and your location.';

  @override
  String get checkinLocating => 'Finding your location…';

  @override
  String get checkinLocationOff =>
      'Turn on your phone\'s location to check in.';

  @override
  String get checkinLocationDenied =>
      'Allow the app to use your location to check in.';

  @override
  String get checkinLocationFailed =>
      'Your location couldn\'t be found. Try again.';

  @override
  String checkinDoneOnTime(String time) {
    return 'Checked in at $time, on time.';
  }

  @override
  String checkinDoneLate(String time) {
    return 'Checked in at $time: late.';
  }

  @override
  String checkinDoneOut(String time) {
    return 'Checked out at $time.';
  }

  @override
  String checkinDoneEarly(String time) {
    return 'Checked out at $time, before the end of the day.';
  }

  @override
  String get checkinMonth => 'This month';

  @override
  String get checkinCountPresent => 'Present';

  @override
  String get checkinCountAbsent => 'Absent';

  @override
  String get checkinNoDays => 'No school days this month yet.';

  @override
  String checkinCorrected(String reason) {
    return 'Corrected by the school: $reason';
  }

  @override
  String get checkinOff => 'Your school doesn\'t take check-ins in the app.';

  @override
  String get checkinNotSchoolDay => 'Today isn\'t one of your school days.';

  @override
  String get checkinAtGate => 'At the gate';

  @override
  String get tabStaff => 'Staff';

  @override
  String get staffNotStaff => 'For the school\'s staff';

  @override
  String get staffNotStaffMessage =>
      'The school adds its staff\'s numbers; they sign in with them and their work shows here.';

  @override
  String get staffWork => 'Your work';

  @override
  String staffDays(String days) {
    return 'Days: $days';
  }

  @override
  String staffHours(String starts, String ends) {
    return 'Hours: $starts–$ends';
  }

  @override
  String get staffDuties => 'Duties';

  @override
  String get staffLeave => 'Leave requests';

  @override
  String get staffNews => 'Staff news';

  @override
  String get staffNoNews => 'No staff news yet.';

  @override
  String get leaveAsk => 'Ask for leave';

  @override
  String get leaveKind => 'Kind of leave';

  @override
  String get leaveSick => 'Sick';

  @override
  String get leaveAnnual => 'Annual';

  @override
  String get leaveOther => 'Other';

  @override
  String get leaveFirstDay => 'First day';

  @override
  String get leaveLastDay => 'Last day';

  @override
  String get leaveNote => 'Note (optional)';

  @override
  String get leaveAddPhoto => 'Photo of a document';

  @override
  String get leaveAddFile => 'PDF';

  @override
  String get leaveSend => 'Send the request';

  @override
  String get leaveSent => 'Sent. The school answers in the app.';

  @override
  String get leaveNone => 'No leave requests yet.';

  @override
  String leaveDays(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count days',
      one: '1 day',
    );
    return '$_temp0';
  }

  @override
  String get leavePending => 'Waiting';

  @override
  String get leaveApproved => 'Approved';

  @override
  String get leaveRefused => 'Not approved';

  @override
  String get leaveCancelled => 'Withdrawn';

  @override
  String get leaveWithdraw => 'Withdraw';

  @override
  String leaveSchoolNote(String note) {
    return 'The school: $note';
  }

  @override
  String leaveDates(String from, String to) {
    return '$from – $to';
  }

  @override
  String get leaveDatesOrder => 'The last day is on or after the first.';

  @override
  String get classroomSyllabus => 'Syllabus';

  @override
  String get syllabusNone => 'No syllabus for this class yet';

  @override
  String get syllabusNoneMessage =>
      'The school writes each subject\'s syllabus. It shows here once it does.';

  @override
  String syllabusCovered(int covered, int total, int percent) {
    return '$covered of $total covered ($percent%)';
  }

  @override
  String syllabusPlanned(int percent) {
    return 'The plan: $percent% by today';
  }

  @override
  String syllabusBehind(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Behind the plan by $count lessons',
      one: 'Behind the plan by 1 lesson',
    );
    return '$_temp0';
  }

  @override
  String get syllabusOnPlan => 'On plan';

  @override
  String get syllabusAhead => 'Ahead of the plan';

  @override
  String syllabusPlanNow(String topic) {
    return 'The plan now: $topic';
  }

  @override
  String syllabusDays(String from, String to) {
    return '$from – $to';
  }

  @override
  String syllabusCoveredOn(String date) {
    return 'Covered on $date';
  }

  @override
  String get syllabusNotCovered => 'Not covered yet';

  @override
  String get syllabusMarkCovered => 'Mark covered';

  @override
  String get syllabusUnmark => 'Not covered';

  @override
  String get syllabusCoveredDay => 'Covered on';

  @override
  String get syllabusNote => 'Note (optional)';

  @override
  String get classroomReports => 'Reports to the school';

  @override
  String get classroomReportsHint =>
      'On your students and classes: drafts, sent, sent back and approved';

  @override
  String get reportsDrafts => 'Drafts';

  @override
  String get reportsSent => 'Sent';

  @override
  String get reportsReturned => 'Sent back';

  @override
  String get reportsApproved => 'Approved';

  @override
  String get reportsNone => 'No reports here';

  @override
  String get reportsWrite => 'Write a report';

  @override
  String get reportsTemplate => 'Template';

  @override
  String get reportsNoTemplates =>
      'The school hasn\'t made its report templates yet.';

  @override
  String get reportsClass => 'Class';

  @override
  String get reportsStudent => 'Student';

  @override
  String get reportsSubject => 'Subject (optional)';

  @override
  String get reportsNoSubject => 'No subject';

  @override
  String get reportsStart => 'Start the report';

  @override
  String get reportsChooseMissing =>
      'Choose a template, a class and, for a report on a student, the student.';

  @override
  String get reportsSaveDraft => 'Save draft';

  @override
  String get reportsSend => 'Send to the school';

  @override
  String get reportsNoteForSchool => 'A note for the school (optional)';

  @override
  String get reportsDraftSaved => 'Draft saved.';

  @override
  String get reportsSentDone => 'Sent to the school.';

  @override
  String get reportsDelete => 'Delete draft';

  @override
  String get reportsDeleteConfirm => 'Delete this draft?';

  @override
  String get reportsDeleted => 'Draft deleted.';

  @override
  String get reportsRead => 'Read by the school';

  @override
  String get reportsNotRead => 'Not read yet';

  @override
  String get reportsShared => 'Shared with the parents';

  @override
  String get reportsFromSchool => 'The school';

  @override
  String get reportsFromYou => 'You';

  @override
  String get reportsComments => 'Comments';

  @override
  String get reportsLocked =>
      'This report is with the school. You can change it if they send it back.';

  @override
  String get reportsReturnedBanner =>
      'The school sent this back for changes: read its comment, change the report and send it again.';

  @override
  String reportsRatingOf(int value) {
    return '$value out of 5';
  }

  @override
  String reportsPeriod(String from, String to) {
    return '$from – $to';
  }

  @override
  String reportsRequiredMissing(String label) {
    return 'Fill in “$label” before sending.';
  }

  @override
  String get schoolReports => 'Teachers\' reports';

  @override
  String get schoolReportsNone => 'No reports shared yet';

  @override
  String get schoolReportsNoneMessage =>
      'When the school shares a teacher\'s report on your child, it shows here.';

  @override
  String schoolReportsBy(String name) {
    return 'By $name';
  }

  @override
  String get schoolReportsParentsOnly =>
      'The school shares these with the student\'s parents.';

  @override
  String get syllabusSaved => 'Saved.';

  @override
  String get bundles => 'Bundles';

  @override
  String bundleCourseCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count courses',
      one: '1 course',
    );
    return '$_temp0';
  }

  @override
  String bundleInsteadOf(String price) {
    return 'Instead of $price';
  }

  @override
  String get bundlePrice => 'Bundle price';

  @override
  String get bundleBuy => 'Buy the bundle';

  @override
  String get bundleCoursesIn => 'Courses in this bundle';

  @override
  String bundleOwnedSome(int count) {
    return 'You have $count of these courses already: they stay yours, and the bundle adds the others.';
  }

  @override
  String get bundleOwned => 'Every course in this bundle is yours.';

  @override
  String get bundleEnrolled =>
      'You\'re in every course of the bundle. Happy learning!';

  @override
  String get bundleMyCourses => 'Go to My courses';

  @override
  String get bundleAlsoIn => 'Also in a bundle';

  @override
  String get bundleNotSold => 'This bundle can\'t be bought in the app.';

  @override
  String get loadingBundle => 'Loading the bundle…';

  @override
  String get couponFree => 'The coupon makes it free: you pay nothing.';

  @override
  String get couponEnrollFree => 'Enroll for free';

  @override
  String get attemptAwaitingResults => 'Results after the exam closes';

  @override
  String get learningPaths => 'Learning paths';

  @override
  String get noLearningPaths => 'No learning paths yet';

  @override
  String pathProgress(int done, int total) {
    return '$done of $total courses completed';
  }

  @override
  String get pathInOrder => 'Take these courses in order';

  @override
  String get pathLocked => 'Opens after the course before it';

  @override
  String get courseDoneLabel => 'Completed';

  @override
  String get prerequisitesTitle => 'Finish these courses first';

  @override
  String get prerequisitesHint => 'You can enrol once you\'ve completed them.';

  @override
  String finalScore(int score) {
    return 'Final score: $score%';
  }

  @override
  String finalScoreNeeded(int score, int min) {
    return 'Final score: $score% · $min% needed to complete it';
  }

  @override
  String get achievementsTitle => 'Points and badges';

  @override
  String pointsCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count points',
      one: '1 point',
    );
    return '$_temp0';
  }

  @override
  String streakDays(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count-day streak',
      one: '1-day streak',
    );
    return '$_temp0';
  }

  @override
  String bestStreak(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Best streak: $count days',
      one: 'Best streak: 1 day',
    );
    return '$_temp0';
  }

  @override
  String get badgesTitle => 'Badges';

  @override
  String get badgeNotYet => 'Not yet';

  @override
  String get badgeFirstLesson => 'First lesson';

  @override
  String get badgeFirstQuiz => 'First quiz passed';

  @override
  String get badgePerfectQuiz => 'Perfect quiz';

  @override
  String get badgeFirstAssignment => 'First assignment';

  @override
  String get badgeStreak7 => '7-day streak';

  @override
  String get badgeCourseCompleted => 'Course completed';

  @override
  String get badgePathCompleted => 'Path completed';

  @override
  String get badgePoints500 => '500 points';

  @override
  String get leaderboardTitle => 'Leaderboard';

  @override
  String get leaderboardCourse => 'Course';

  @override
  String get leaderboardCohort => 'My cohort';

  @override
  String leaderboardRank(int rank, int total) {
    return 'You\'re #$rank of $total';
  }

  @override
  String get leaderboardEmpty => 'No one on the leaderboard yet';

  @override
  String get leaderboardPrivacy => 'Only first names and an initial are shown.';

  @override
  String get leaderboardYou => 'You';

  @override
  String get myNotes => 'My notes';

  @override
  String get notesTitle => 'Notes';

  @override
  String get notesPrivate => 'Only you can see your notes.';

  @override
  String get noNotes => 'No notes yet';

  @override
  String get noteHint => 'Write a note for yourself';

  @override
  String get addNote => 'Add note';

  @override
  String noteAt(String time) {
    return 'At $time';
  }

  @override
  String get editNote => 'Edit note';

  @override
  String get deleteNote => 'Delete note';

  @override
  String get bookmarkLesson => 'Bookmark';

  @override
  String get removeBookmark => 'Remove bookmark';

  @override
  String get bookmarksTitle => 'Bookmarks';

  @override
  String get lessonDiscussion => 'Discussion';

  @override
  String discussionCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count questions',
      one: '1 question',
      zero: 'No questions yet',
    );
    return '$_temp0';
  }

  @override
  String get askAboutLesson => 'Ask about this lesson';

  @override
  String get pinnedLabel => 'Pinned';

  @override
  String get pinQuestion => 'Pin';

  @override
  String get unpinQuestion => 'Unpin';

  @override
  String get deleteQuestion => 'Delete question';

  @override
  String get deleteAnswer => 'Delete answer';

  @override
  String get deleteConfirm => 'Delete it? This can\'t be undone.';

  @override
  String get examLabel => 'Exam';

  @override
  String examOpensAt(String time) {
    return 'Opens $time';
  }

  @override
  String examClosesAt(String time) {
    return 'Closes $time';
  }

  @override
  String get examNotOpen => 'This exam isn\'t open yet';

  @override
  String get examClosed => 'This exam has closed';

  @override
  String get examResume => 'Back to the exam';

  @override
  String examResultsAt(String time) {
    return 'Your results show on $time';
  }

  @override
  String get examTimeUp => 'The time was over: your answers came too late.';

  @override
  String get examTimedHint => 'The time keeps running if you leave the app.';

  @override
  String get rubricTitle => 'Rubric';

  @override
  String rubricPoints(int points, int max) {
    return '$points of $max';
  }

  @override
  String rubricLevelPoints(String level, int points) {
    return '$level · $points';
  }

  @override
  String get rubricChooseAll => 'Choose a level for each criterion';

  @override
  String rubricTotal(int score, int max) {
    return 'Score: $score of $max';
  }

  @override
  String tryOf(int attempt, int total) {
    return 'Try $attempt of $total';
  }

  @override
  String triesLeft(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'You can hand it in again $count times.',
      one: 'You can hand it in again once.',
    );
    return '$_temp0';
  }

  @override
  String get handInAgain => 'Hand in again';

  @override
  String get tabParent => 'Parent';

  @override
  String get parentNotParentTitle => 'For the school\'s parents';

  @override
  String get parentNotParentMessage =>
      'The school hasn\'t added this number as a parent. Ask the school to link it to your children.';

  @override
  String get parentChildrenTitle => 'Your children are in the Parent tab';

  @override
  String get parentChildrenMessage =>
      'Each child\'s day, the slips to sign, absences to excuse and who picks them up.';

  @override
  String get parentOpen => 'Open the Parent tab';

  @override
  String parentDayOff(String title) {
    return 'No school today: $title';
  }

  @override
  String parentPicksUpToday(String name) {
    return 'Picks up today: $name';
  }

  @override
  String get parentAtTheGate => 'At the gate';

  @override
  String parentHomeworkDue(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count homework due',
      one: '1 homework due',
      zero: 'No homework due',
    );
    return '$_temp0';
  }

  @override
  String get parentLatestGrades => 'Latest grades';

  @override
  String parentBehaviourPoints(int points) {
    return '$points points';
  }

  @override
  String get parentLibraryBooks => 'Library books';

  @override
  String parentBookDue(String date) {
    return 'Due back $date';
  }

  @override
  String parentBookOverdue(String date) {
    return 'Overdue since $date';
  }

  @override
  String get parentBusOnTheWay => 'The bus is on its way';

  @override
  String get parentComing => 'Coming up';

  @override
  String parentEverything(String name) {
    return 'Everything for $name';
  }

  @override
  String get parentSlips => 'Permission slips';

  @override
  String parentSlipsWaiting(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count to sign',
      one: '1 to sign',
      zero: 'Nothing to sign',
    );
    return '$_temp0';
  }

  @override
  String get parentExcuses => 'Absence excuses';

  @override
  String get parentExcusesSubtitle => 'A day or several, with the reason';

  @override
  String get parentPickup => 'Who picks up';

  @override
  String parentPickupPeople(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count people',
      one: '1 person',
      zero: 'No one listed yet',
    );
    return '$_temp0';
  }

  @override
  String parentReportsCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count shared',
      one: '1 shared',
      zero: 'None shared yet',
    );
    return '$_temp0';
  }

  @override
  String slipDue(String date) {
    return 'Answer by $date';
  }

  @override
  String get slipClosed => 'Closed';

  @override
  String slipFee(String note) {
    return 'Fee: $note';
  }

  @override
  String get slipYes => 'Yes, I agree';

  @override
  String get slipNo => 'No';

  @override
  String slipSignedYes(String name) {
    return 'Signed yes by $name';
  }

  @override
  String slipSignedNo(String name) {
    return 'Declined by $name';
  }

  @override
  String get slipNotAnswered => 'Not answered';

  @override
  String slipAgree(String child, String title) {
    return '$child may take part: $title.';
  }

  @override
  String slipDecline(String child, String title) {
    return '$child won\'t take part: $title.';
  }

  @override
  String get slipYourName => 'Your name';

  @override
  String get slipSign => 'Sign';

  @override
  String get slipSigned => 'Signed. The school sees your answer.';

  @override
  String get slipsNone => 'No permission slips.';

  @override
  String get slipNameNeeded => 'Sign with your name.';

  @override
  String get excuseNew => 'Excuse an absence';

  @override
  String get excuseFirstDay => 'First day';

  @override
  String get excuseLastDay => 'Last day';

  @override
  String get excuseReason => 'Reason';

  @override
  String get excuseAddPhoto => 'Photo of a note';

  @override
  String get excuseAddFile => 'PDF';

  @override
  String get excuseSend => 'Send to the school';

  @override
  String get excuseSent => 'Sent. The school will answer in the app.';

  @override
  String get excuseReasonNeeded => 'Write the reason.';

  @override
  String get excusePending => 'Waiting';

  @override
  String get excuseAccepted => 'Excused';

  @override
  String get excuseDeclined => 'Not accepted';

  @override
  String get excuseWithdrawn => 'Withdrawn';

  @override
  String get excuseWithdraw => 'Withdraw';

  @override
  String get excusesNone => 'No excuses sent.';

  @override
  String excuseSchoolNote(String note) {
    return 'The school: $note';
  }

  @override
  String pickupIntro(String name) {
    return 'Who may pick $name up from school. The school sees this list at the gate.';
  }

  @override
  String get pickupNone => 'No one on the list yet.';

  @override
  String get pickupAdd => 'Add someone';

  @override
  String get pickupName => 'Name';

  @override
  String get pickupRelation => 'Relation';

  @override
  String get pickupPhone => 'Phone';

  @override
  String get pickupPhoto => 'Add a photo';

  @override
  String get pickupRemove => 'Remove';

  @override
  String get pickupSaved => 'Saved. The school sees the list.';

  @override
  String get pickupNameNeeded => 'Write their name.';

  @override
  String get pickupOneDay => 'Just for one day';

  @override
  String get pickupOneDayIntro =>
      'Someone else picks up on a day? Tell the school: it sees it on that day\'s board.';

  @override
  String get pickupDay => 'Day';

  @override
  String get pickupNote => 'Note for the school';

  @override
  String get pickupTell => 'Tell the school';

  @override
  String get pickupTold => 'The school sees it on that day\'s board.';

  @override
  String pickupNoteLine(String date, String name) {
    return '$date: $name';
  }

  @override
  String get pickupTakeBack => 'Take back';

  @override
  String get staffPayslips => 'My payslips';

  @override
  String get payslipsNone =>
      'No payslips yet. They show here once the school makes them final.';

  @override
  String get payslipsByHand =>
      'The school records salaries by hand: it pays in cash or by bank transfer and writes it down here.';

  @override
  String get payslipUnpaid => 'Not paid yet';

  @override
  String get payslipPartPaid => 'Partly paid';

  @override
  String get payslipPaid => 'Paid';

  @override
  String payslipNetLine(String amount) {
    return 'Net $amount';
  }

  @override
  String get payslipBase => 'Base salary';

  @override
  String get payslipBonus => 'Bonus';

  @override
  String get payslipDeduction => 'Deduction';

  @override
  String payslipAbsences(int count) {
    return 'Absences ($count)';
  }

  @override
  String payslipLateness(int count) {
    return 'Late arrivals ($count)';
  }

  @override
  String get payslipAdvance => 'Advance taken back';

  @override
  String get payslipGross => 'Gross';

  @override
  String get payslipDeductions => 'Deductions';

  @override
  String get payslipNet => 'Net pay';

  @override
  String get payslipPaidSoFar => 'Paid';

  @override
  String get payslipLeft => 'Left to pay';

  @override
  String get payslipPayments => 'Payments';

  @override
  String payslipCash(String date) {
    return 'Cash, $date';
  }

  @override
  String payslipBank(String date) {
    return 'Bank transfer, $date';
  }

  @override
  String payslipDays(
    int working,
    int present,
    int absent,
    int late,
    int leave,
  ) {
    return '$working working days · $present present · $absent absent · $late late · $leave on leave';
  }

  @override
  String get payslipViewPdf => 'View the PDF';

  @override
  String get payslipDownloadPdf => 'Download the PDF';

  @override
  String get payslipAdvances => 'Advances';

  @override
  String payslipAdvanceLine(
    String amount,
    String date,
    String instalment,
    String left,
  ) {
    return '$amount given on $date · $instalment a month · $left left';
  }

  @override
  String get uniRegister => 'Register for the term';

  @override
  String get uniTimetable => 'My timetable';

  @override
  String get uniResults => 'Results';

  @override
  String get uniTranscript => 'Transcript';

  @override
  String get uniStudyPlan => 'Study plan';

  @override
  String get uniGpa => 'GPA';

  @override
  String uniCreditsOf(String earned, String required) {
    return '$earned of $required credits';
  }

  @override
  String uniCredits(String credits) {
    return '$credits credits';
  }

  @override
  String uniAdvisor(String name) {
    return 'Advisor: $name';
  }

  @override
  String get uniNoProgram => 'No program yet: the university adds it.';

  @override
  String get uniStatusDraft => 'Not sent';

  @override
  String get uniStatusSubmitted => 'With your advisor';

  @override
  String get uniStatusApproved => 'Approved';

  @override
  String get uniStatusReturned => 'Sent back';

  @override
  String uniPhaseBefore(String date) {
    return 'Registration opens on $date';
  }

  @override
  String uniPhaseOpen(String date) {
    return 'Registration is open until $date';
  }

  @override
  String uniPhaseDrop(String date) {
    return 'You can drop a course until $date';
  }

  @override
  String get uniPhaseClosed => 'Registration for this term is closed';

  @override
  String uniCreditsRange(String taken, String min, String max) {
    return '$taken credits · $min to $max a term';
  }

  @override
  String get uniMySections => 'My sections';

  @override
  String get uniOffered => 'Sections offered';

  @override
  String get uniAdd => 'Add';

  @override
  String get uniJoinWaitlist => 'Join the waiting list';

  @override
  String get uniDrop => 'Drop';

  @override
  String uniDropConfirm(String course) {
    return 'Drop $course?';
  }

  @override
  String uniSeatsLeft(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count seats left',
      one: '1 seat left',
      zero: 'Full',
    );
    return '$_temp0';
  }

  @override
  String get uniEnrolPending => 'Waiting for approval';

  @override
  String get uniEnrolEnrolled => 'Enrolled';

  @override
  String get uniEnrolWaitlisted => 'Waiting list';

  @override
  String get uniSubmit => 'Send to my advisor';

  @override
  String get uniSubmitted => 'Sent to your advisor.';

  @override
  String uniAdvisorNote(String note) {
    return 'Your advisor: $note';
  }

  @override
  String get uniReadOnly => 'Only the student changes the registration.';

  @override
  String get uniNoSections => 'No sections in this term yet.';

  @override
  String get uniNoLectures => 'No lectures this term.';

  @override
  String get uniNoLecturesToday => 'No lectures today.';

  @override
  String uniTermGpa(String gpa) {
    return 'Term GPA $gpa';
  }

  @override
  String get uniCumulative => 'Cumulative GPA';

  @override
  String get uniNoResults => 'No results yet.';

  @override
  String get uniOpenPdf => 'Open the PDF';

  @override
  String get uniPlanDone => 'Done';

  @override
  String get uniPlanInProgress => 'In progress';

  @override
  String get uniPlanLeft => 'Left';

  @override
  String uniPlanCredits(
    String done,
    String inProgress,
    String left,
    String required,
  ) {
    return '$done done · $inProgress in progress · $left left of $required credits';
  }

  @override
  String uniYear(int year) {
    return 'Year $year';
  }

  @override
  String get uniElective => 'Elective';

  @override
  String uniStudents(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count students',
      one: '1 student',
    );
    return '$_temp0';
  }

  @override
  String get uniAdvisees => 'My advisees';

  @override
  String uniAdviseesWaiting(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count registrations wait for you',
      one: '1 registration waits for you',
      zero: 'Nothing waits for you',
    );
    return '$_temp0';
  }

  @override
  String get uniNoTeaching =>
      'No sections this term: the university adds you as their lecturer.';

  @override
  String get uniPublished => 'Results published';

  @override
  String get uniPublish => 'Publish results';

  @override
  String get uniPublishConfirm =>
      'The students and their parents see their grades and are told.';

  @override
  String get uniSaveGrades => 'Save grades';

  @override
  String get uniGradesSaved => 'Grades saved.';

  @override
  String get uniResultsPublished => 'Published. The students were told.';

  @override
  String get uniMark => 'Mark (%)';

  @override
  String get uniGrade => 'Grade';

  @override
  String get uniNoGrade => 'No grade';

  @override
  String get uniApprove => 'Approve';

  @override
  String get uniSendBack => 'Send back';

  @override
  String get uniNoteHint => 'Note to the student (optional)';

  @override
  String get uniApproved => 'Approved. The student was told.';

  @override
  String get uniSentBack => 'Sent back. The student was told.';

  @override
  String get uniNoAdvisees => 'No students to advise this term.';

  @override
  String get uniAttendanceSaved => 'Attendance saved.';

  @override
  String get hubSignInIntro =>
      'Sign in with the mobile number or email address the company you deliver for added.';

  @override
  String get hubCompaniesTitle => 'Your companies';

  @override
  String get hubCompaniesIntro =>
      'Pick the company you\'re delivering for now.';

  @override
  String get hubNoCompaniesTitle => 'No companies yet';

  @override
  String get hubNoCompaniesMessage =>
      'No company has added your number or email as a courier on Yallapp Courier yet. Ask the company you deliver for to add it, then check again.';

  @override
  String get hubCheckAgain => 'Check again';

  @override
  String hubJobsWaiting(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count jobs waiting',
      one: '1 job waiting',
      zero: 'No jobs waiting',
    );
    return '$_temp0';
  }

  @override
  String get hubOffDuty => 'Off duty';

  @override
  String get hubPaused => 'Paused by the company';

  @override
  String hubPausedMessage(String company) {
    return '$company has paused you as a courier. Ask them to turn you back on.';
  }

  @override
  String hubCompanyGone(String company) {
    return '$company isn\'t one of your companies any more.';
  }

  @override
  String hubSessionEnded(String company) {
    return 'Your session at $company ended. Open it again from the list.';
  }

  @override
  String get hubCompanyGroup => 'Company';

  @override
  String get hubSwitchCompany => 'Switch company';

  @override
  String get hubSignOutMessage =>
      'You\'ll be signed out of Yallapp Courier and every company on this phone.';

  @override
  String hubOpening(String company) {
    return 'Opening $company…';
  }

  @override
  String get hubDeleteAccount => 'Delete my Yallapp Courier account';

  @override
  String get hubDeleteAccountTitle => 'Delete your Yallapp Courier account?';

  @override
  String get hubDeleteAccountMessage =>
      'You\'ll be signed out on every phone and your sessions at every company will end. Each company keeps its own records of your deliveries: ask the company to remove you there.';

  @override
  String get marketDeliverTo => 'Deliver to';

  @override
  String get marketSearchHint => 'Restaurants, dishes or groceries';

  @override
  String marketEta(int min, int max) {
    return '$min–$max min';
  }

  @override
  String get marketFreeDelivery => 'Free delivery';

  @override
  String marketDeliveryFee(String fee) {
    return '$fee delivery';
  }

  @override
  String get marketOutsideArea => 'Outside delivery area';

  @override
  String get marketOutsideAreaBanner =>
      'This place doesn\'t deliver to your address.';

  @override
  String get marketOutsideAreaMessage =>
      'This place doesn\'t deliver to your address. Choose another address, or pick the order up if the place offers it.';

  @override
  String marketMinOrder(String amount) {
    return 'Min. $amount';
  }

  @override
  String get marketClub => 'Club';

  @override
  String get marketClubFree => 'Free with Club';

  @override
  String get marketJoinClub => 'Join';

  @override
  String get marketClubMember => 'You\'re a member';

  @override
  String get marketBusy => 'Busy';

  @override
  String marketClosedOpens(String time) {
    return 'Closed · opens $time';
  }

  @override
  String get marketClosed => 'Closed';

  @override
  String get marketOwnDelivery => 'Own delivery';

  @override
  String get marketLiveTracking => 'Live tracking';

  @override
  String get marketSeeAll => 'See all';

  @override
  String get marketOrderAgain => 'Order again';

  @override
  String marketCode(String code) {
    return 'Code $code';
  }

  @override
  String get marketAdd => 'Add';

  @override
  String get marketPerKg => '/ kg';

  @override
  String get marketSoldOut => 'Sold out';

  @override
  String marketKm(String km) {
    return '$km km';
  }

  @override
  String marketSearchVendor(String name) {
    return 'Search $name';
  }

  @override
  String get marketViewBasket => 'View basket';

  @override
  String marketBasketItems(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count items',
      one: '1 item',
    );
    return '$_temp0';
  }

  @override
  String get marketSupportNote =>
      'Questions about an order? Our support team answers in the app, any time.';

  @override
  String get marketChoices => 'Choices';

  @override
  String marketRatingsCount(String count) {
    return '($count)';
  }

  @override
  String get marketAisles => 'Aisles';

  @override
  String get marketMenu => 'Menu';

  @override
  String get marketReviews => 'Reviews';

  @override
  String get marketInfo => 'Info';

  @override
  String marketHours(String hours) {
    String _temp0 = intl.Intl.selectLogic(hours, {
      'allDay': 'Open 24 hours',
      'other': 'Open $hours',
    });
    return '$_temp0';
  }

  @override
  String get marketNew => 'New';

  @override
  String get marketChooseAddress => 'Choose your address';

  @override
  String get marketPerGram => '/ g';

  @override
  String get marketPerLitre => '/ L';

  @override
  String get marketKindRestaurant => 'Food';

  @override
  String get marketKindGrocery => 'Market';

  @override
  String get marketKindShop => 'Shops';

  @override
  String marketPlaces(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count places',
      one: '1 place',
    );
    return '$_temp0';
  }

  @override
  String get marketNewBasketTitle => 'Start a new basket?';

  @override
  String marketNewBasketMessage(String vendor) {
    return 'Your basket has items from $vendor. An order is from one place, so they\'ll be removed.';
  }

  @override
  String get marketNewBasketConfirm => 'New basket';

  @override
  String get marketCheckoutTitle => 'Your basket';

  @override
  String get marketEmptyBasketTitle => 'Your basket is empty';

  @override
  String get marketEmptyBasketMessage =>
      'Add dishes or products from a restaurant or a shop.';

  @override
  String get marketBrowse => 'Browse';

  @override
  String get marketDelivery => 'Delivery';

  @override
  String get marketPickup => 'Pick up';

  @override
  String get marketDeliverHere => 'Deliver to';

  @override
  String get marketUseMyLocation => 'Use my location';

  @override
  String get marketAddressDetails => 'Building, floor, flat, a landmark';

  @override
  String get marketNeedAddress => 'Choose where to deliver first.';

  @override
  String get marketWhen => 'When';

  @override
  String get marketNow => 'As soon as possible';

  @override
  String get marketLater => 'Schedule';

  @override
  String marketScheduledFor(String time) {
    return 'For $time';
  }

  @override
  String get marketCoupon => 'Coupon code';

  @override
  String get marketApply => 'Apply';

  @override
  String get marketUseWallet => 'Use my wallet balance';

  @override
  String get marketPayWith => 'Pay with';

  @override
  String get marketPayCash => 'Cash on delivery';

  @override
  String get marketPayCashPickup => 'Cash at pickup';

  @override
  String get marketPayCard => 'Card';

  @override
  String get marketPayApplePay => 'Apple Pay';

  @override
  String get marketPayGooglePay => 'Google Pay';

  @override
  String get marketPayWallet => 'Wallet';

  @override
  String get marketNotes => 'A note for the restaurant or the shop';

  @override
  String get marketIfMissing => 'If it\'s out';

  @override
  String get marketIfMissingSimilar => 'Replace with a similar one';

  @override
  String get marketIfMissingRemove => 'Remove it';

  @override
  String marketPlaceOrder(String total) {
    return 'Place order · $total';
  }

  @override
  String get marketPricing => 'Working out the total…';

  @override
  String get marketOrderSent => 'Your order is sent.';

  @override
  String get marketOrderPaid =>
      'Paid. Your order is on its way to the restaurant or the shop.';

  @override
  String marketOrderTitle(String reference) {
    return 'Order $reference';
  }

  @override
  String get marketStatusAwaitingPayment => 'Waiting for payment';

  @override
  String get marketStatusScheduled => 'Scheduled';

  @override
  String get marketStatusPlaced => 'Sent to the restaurant or the shop';

  @override
  String get marketStatusAccepted => 'Being prepared';

  @override
  String get marketStatusPicking => 'Being picked';

  @override
  String get marketStatusReady => 'Ready';

  @override
  String get marketStatusOnTheWay => 'On the way';

  @override
  String get marketStatusDelivered => 'Delivered';

  @override
  String get marketStatusPickedUp => 'Picked up';

  @override
  String get marketStatusRejected => 'Turned down';

  @override
  String get marketStatusCancelled => 'Cancelled';

  @override
  String marketPickupCode(String code) {
    return 'Pick-up code: $code';
  }

  @override
  String get marketCancelOrder => 'Cancel order';

  @override
  String get marketPayAgain => 'Pay now';

  @override
  String get marketMyOrders => 'My orders';

  @override
  String get marketNoOrders => 'No orders yet';

  @override
  String marketTrackingCourier(String name) {
    return '$name is bringing your order';
  }

  @override
  String marketTrackingUpdated(String time) {
    return 'Updated $time';
  }

  @override
  String get marketVendorDelivers =>
      'The restaurant or the shop delivers this order itself. You\'ll see each step here.';

  @override
  String marketArrivesAt(String time) {
    return 'Arrives around $time';
  }

  @override
  String marketReadyAt(String time) {
    return 'Ready around $time';
  }

  @override
  String get marketReportProblem => 'Report a problem';

  @override
  String get marketViewComplaint => 'Your complaint';

  @override
  String get marketComplaintWindow =>
      'You can report a problem until 48 hours after the order arrives. Our support team answers here in the app.';

  @override
  String marketComplaintTitle(String reference) {
    return 'Complaint $reference';
  }

  @override
  String get marketWhatHappened => 'What happened?';

  @override
  String get marketReasonLate => 'It came late';

  @override
  String get marketReasonMissingItems => 'Items were missing';

  @override
  String get marketReasonWrongItems => 'Wrong items';

  @override
  String get marketReasonQuality => 'The quality wasn\'t right';

  @override
  String get marketReasonDamaged => 'It arrived damaged';

  @override
  String get marketReasonNotDelivered => 'It never arrived';

  @override
  String get marketReasonChargedWrong => 'I was charged wrong';

  @override
  String get marketReasonCourier => 'About the courier';

  @override
  String get marketReasonOther => 'Something else';

  @override
  String get marketWhichItems => 'Which items?';

  @override
  String get marketTellUs => 'Tell us what happened';

  @override
  String get marketTellUsMore => 'Write at least a few words.';

  @override
  String marketComplaintPhotos(int count) {
    return 'Photos ($count of 5)';
  }

  @override
  String get marketAddPhoto => 'Add a photo';

  @override
  String get marketPhotoType => 'Choose a JPEG, PNG or WebP photo up to 8 MB.';

  @override
  String get marketSendComplaint => 'Send to support';

  @override
  String get marketComplaintSent => 'Sent. Our support team will answer here.';

  @override
  String get marketComplaintOpen => 'Sent';

  @override
  String get marketComplaintInReview => 'Being reviewed';

  @override
  String get marketComplaintWaiting => 'Waiting for your reply';

  @override
  String get marketComplaintResolved => 'Resolved';

  @override
  String get marketComplaintRejected => 'Closed without a refund';

  @override
  String marketDecisionRefund(String amount) {
    return 'Refunded $amount';
  }

  @override
  String marketDecisionPartial(String amount) {
    return 'Partly refunded: $amount';
  }

  @override
  String marketDecisionCompensation(String amount) {
    return 'Compensation: $amount';
  }

  @override
  String get marketDecisionNone => 'No refund';

  @override
  String get marketDecisionToPayment => 'Back to how you paid';

  @override
  String get marketDecisionToWallet => 'Added to your wallet';

  @override
  String marketDecisionToCoupon(String code) {
    return 'As a coupon: $code';
  }

  @override
  String get marketWriteToSupport => 'Write to support';

  @override
  String get marketSupport => 'Support';

  @override
  String get marketYou => 'You';

  @override
  String get marketComplaintClosed => 'This complaint is closed.';

  @override
  String get marketWallet => 'Wallet';

  @override
  String get marketWalletBalance => 'Your balance';

  @override
  String get marketWalletNote =>
      'Use it on your next orders. It can\'t be taken out as cash.';

  @override
  String get marketWalletEmpty => 'Refunds and credit from support show here.';

  @override
  String marketClubJoinWith(String price) {
    return 'Join · $price';
  }

  @override
  String get marketClubPerMonth => 'a month';

  @override
  String get marketClubPerYear => 'a year';

  @override
  String marketClubActiveUntil(String date) {
    return 'Member until $date';
  }

  @override
  String marketClubSaved(String amount) {
    return 'Saved so far: $amount';
  }

  @override
  String get marketClubWaiting =>
      'Waiting for the payment. Your membership starts once it\'s confirmed.';

  @override
  String get marketClubPayAgain => 'The payment didn\'t go through. Try again.';

  @override
  String get marketClubNoRenew =>
      'Each period is paid on its own; nothing renews by itself.';

  @override
  String get marketClubJoined => 'Welcome to the club.';

  @override
  String get marketClubNone => 'There\'s no club in this app yet.';

  @override
  String get tabSearch => 'Search';

  @override
  String get tabOrders => 'Orders';

  @override
  String get tabClub => 'Club';

  @override
  String get marketSearchStart =>
      'Find a restaurant, a dish or something from the shops.';

  @override
  String get marketSearchTry => 'Start with';

  @override
  String get marketSearchPlaces => 'Places';

  @override
  String get marketSearchItems => 'Dishes and products';

  @override
  String marketSearchNone(String query) {
    return 'Nothing found for “$query”.';
  }

  @override
  String get marketListEmptyTitle => 'Nothing here near you yet';

  @override
  String get marketListEmptyMessage =>
      'Try another address, or look at everything on the home.';

  @override
  String get tabVendor => 'My store';

  @override
  String get tabVendorStock => 'Stock';

  @override
  String get notVendorTitle => 'For the stores\' staff';

  @override
  String get notVendorMessage =>
      'Sign in with the number or email the app\'s owner added you with.';

  @override
  String get vendorLater => 'Later';

  @override
  String get vendorPaused => 'Paused: not taking orders';

  @override
  String get vendorPauseUntilBack => 'Until I take orders again';

  @override
  String get vendorPauseNote => 'Orders for later still come.';

  @override
  String get vendorNoOrdersMessage => 'New orders show here with a sound.';

  @override
  String vendorItems(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count items',
      one: '1 item',
    );
    return '$_temp0';
  }

  @override
  String get vendorItemsTitle => 'Items';

  @override
  String vendorFor(String time) {
    return 'For $time';
  }

  @override
  String vendorCollect(String amount) {
    return 'Collect $amount in cash';
  }

  @override
  String get vendorCustomerNotes => 'The customer\'s notes';

  @override
  String get vendorDeliverTo => 'Deliver to';

  @override
  String get vendorNoContact =>
      'For anything about the customer, write to the app\'s support.';

  @override
  String get vendorRejectOutsideArea => 'Outside our delivery area';

  @override
  String get vendorHandToDriver => 'Given to our driver';

  @override
  String get vendorMarkDelivered => 'Delivered';

  @override
  String get vendorHandToCustomer => 'Picked up by the customer';

  @override
  String get vendorHandedOver => 'Order updated';

  @override
  String get vendorPickupCodeTitle => 'The customer\'s code';

  @override
  String get vendorPickupCode => '4-digit code';

  @override
  String get vendorStockSearch => 'Search items';

  @override
  String get vendorOutOfStockOnly => 'Out of stock only';

  @override
  String get vendorOutOfStock => 'Out of stock';

  @override
  String get vendorStockEmpty => 'No items found';

  @override
  String get vendorPickItems => 'Pick the items';

  @override
  String get vendorPickAgain => 'Change the picking';

  @override
  String get vendorPicked => 'Picked';

  @override
  String get vendorSubstituted => 'Swapped';

  @override
  String get vendorMissing => 'Missing';

  @override
  String get vendorPickedCount => 'How many';

  @override
  String vendorPickedWeight(String unit) {
    return 'Weight in $unit';
  }

  @override
  String vendorWeightTolerance(int percent) {
    return 'Up to $percent% more than ordered';
  }

  @override
  String get vendorIfMissingSimilar => 'If it\'s out: a similar item';

  @override
  String get vendorIfMissingChosen =>
      'If it\'s out: the item the customer chose';

  @override
  String get vendorIfMissingRemove => 'If it\'s out: leave it out';

  @override
  String get vendorBringChosen => 'Bring the item the customer chose.';

  @override
  String get vendorChooseSubstitute => 'Choose the item';

  @override
  String get vendorChangeSubstitute => 'Change';

  @override
  String get vendorPickSave => 'Save the picking';

  @override
  String get vendorPickSaved => 'Picking saved';

  @override
  String vendorPickNeedsAmount(String item) {
    return 'Enter what you picked of $item.';
  }

  @override
  String vendorPickNeedsSubstitute(String item) {
    return 'Choose what you\'re bringing instead of $item.';
  }

  @override
  String vendorLinePicked(String amount) {
    return 'Picked $amount';
  }

  @override
  String vendorLineSubstituted(String item) {
    return 'Instead: $item';
  }

  @override
  String get vendorStatementsTitle => 'Statements';

  @override
  String get vendorPreviousMonth => 'Previous month';

  @override
  String get vendorNextMonth => 'Next month';

  @override
  String vendorStatementOrders(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count orders',
      one: '1 order',
    );
    return '$_temp0';
  }

  @override
  String get vendorStatementEarns => 'You earn';

  @override
  String get vendorStatementCommission => 'The app\'s commission';

  @override
  String get vendorStatementDue => 'Due to you';

  @override
  String get vendorStatementYouOwe => 'You owe the app';

  @override
  String get vendorStatementEmpty => 'No delivered orders this month';

  @override
  String get vendorStatementOrdersTitle => 'Orders';

  @override
  String vendorStatementDueEach(String amount) {
    return '$amount to you';
  }

  @override
  String get vendorStatementAdjustments => 'Refunds and compensations';

  @override
  String vendorAdjustmentRefund(String reference) {
    return 'Refund on $reference';
  }

  @override
  String vendorAdjustmentCompensation(String reference) {
    return 'Compensation on $reference';
  }

  @override
  String get vendorPaidByYou => 'Paid by you';

  @override
  String get vendorPaidByApp => 'Paid by the app';

  @override
  String get vendorComplaintsTitle => 'Complaints';

  @override
  String get vendorComplaintsEmptyTitle => 'No complaints';

  @override
  String get vendorComplaintsEmptyMessage =>
      'Complaints the app\'s support shares with you show here.';

  @override
  String vendorComplaintOrder(String reference) {
    return 'Order $reference';
  }

  @override
  String get schoolInStaffAppTitle => 'Your work is in the staff app';

  @override
  String get schoolInStaffAppMessage =>
      'The school\'s teachers and staff use its staff app. Sign in to it with this same number.';

  @override
  String get staffAppOnlyMessage =>
      'This app is for the school\'s teachers and staff. Students and parents use the school\'s main app.';

  @override
  String get teacherAppOnly => 'For the academy\'s teachers';

  @override
  String get teacherAppOnlyMessage =>
      'This app is for the academy\'s teachers. Students learn in the academy\'s main app.';

  @override
  String marketLateShort(int minutes) {
    return '~$minutes min late';
  }

  @override
  String marketLateBanner(int minutes, String reason) {
    return 'Running about $minutes min late: $reason';
  }

  @override
  String get marketLateIncluded => 'Delivery and pick-up times include it.';

  @override
  String get marketLateDemand => 'high demand';

  @override
  String get marketLateCouriers => 'few couriers';

  @override
  String get marketLateWeather => 'the weather';

  @override
  String get vendorLate => 'Running late';

  @override
  String get vendorLateTitle => 'Running late?';

  @override
  String get vendorLateText =>
      'Keep taking orders and tell customers it takes longer. Their delivery and pick-up times include the extra minutes.';

  @override
  String get vendorLateMinutes => 'Extra time';

  @override
  String vendorLateExtra(int minutes) {
    return '+$minutes min';
  }

  @override
  String get vendorLateReason => 'Why';

  @override
  String get vendorLateDemand => 'High demand';

  @override
  String get vendorLateCouriers => 'Few couriers';

  @override
  String get vendorLateWeather => 'Weather';

  @override
  String get vendorLateOther => 'Something else';

  @override
  String get vendorLateNote => 'Your words (customers see them)';

  @override
  String get vendorLateFor => 'For';

  @override
  String vendorLateForMinutes(int minutes) {
    return '$minutes min';
  }

  @override
  String vendorLateForHours(int hours) {
    String _temp0 = intl.Intl.pluralLogic(
      hours,
      locale: localeName,
      other: '$hours hours',
      one: '1 hour',
    );
    return '$_temp0';
  }

  @override
  String get vendorLateUntilEnd => 'Until I end it';

  @override
  String get vendorLateSet => 'Tell customers';

  @override
  String get vendorLateEnd => 'End the delay';

  @override
  String vendorLateUntil(String time) {
    return 'Until $time';
  }

  @override
  String get vendorHoursTitle => 'Hours & days off';

  @override
  String get vendorHoursNote =>
      'Changes show in the app at once. The app\'s team sees what you changed and can put it back.';

  @override
  String get vendorHoursWeek => 'Every week';

  @override
  String get vendorHoursHint =>
      'Up to two periods a day. A day without hours is closed; a time that closes before it opens runs past midnight.';

  @override
  String get vendorHoursClosed => 'Closed';

  @override
  String get vendorHoursAdd => 'Add hours';

  @override
  String get vendorHoursRemove => 'Remove';

  @override
  String get vendorPrepTitle => 'Preparation time';

  @override
  String get vendorPrepHint =>
      'How long an order usually takes. Customers\' delivery and pick-up times start from it.';

  @override
  String get vendorDaysOff => 'Days off';

  @override
  String get vendorDaysOffHint =>
      'Holidays and other days you\'re closed all day. Customers see you closed, and when you open again.';

  @override
  String get vendorDaysOffNone => 'No days off coming up.';

  @override
  String get vendorDaysOffAdd => 'Add days off';

  @override
  String get vendorHoursSave => 'Save';

  @override
  String get vendorHoursSaved => 'Saved. Customers see it now.';

  @override
  String get signInWithUsername => 'Username';

  @override
  String get username => 'Username';

  @override
  String get usernameHint =>
      '3 to 30 letters, digits, dots or underscores, starting with a letter.';

  @override
  String get enterUsername =>
      'Choose a username of 3 to 30 letters, digits, dots or underscores, starting with a letter.';

  @override
  String get signInIntroPasswordStudio => 'Sign in with your password.';

  @override
  String get forgotPasswordTitle => 'Forgot your password?';

  @override
  String get forgotPasswordIntro =>
      'Enter the email address or phone number on your account. We\'ll send you a code to set a new password.';

  @override
  String get newPasswordTitle => 'Choose a new password';

  @override
  String get newPassword => 'New password';

  @override
  String get confirmPassword => 'Type the password again';

  @override
  String get passwordsDontMatch => 'The passwords don\'t match.';

  @override
  String get saveAndSignIn => 'Save and sign in';

  @override
  String get signInWithCodeInstead => 'Sign in with a code instead';

  @override
  String get signInWithPasswordInstead => 'Sign in with your password';

  @override
  String get createAnAccount => 'Create an account';

  @override
  String get newHereQuestion => 'New here?';

  @override
  String get createAccountIntroCode =>
      'We\'ll send you a code to check your phone number or email address, then you choose your password.';

  @override
  String get changePassword => 'Change password';

  @override
  String get currentPassword => 'Current password';

  @override
  String get enterCurrentPassword => 'Enter your current password.';

  @override
  String get passwordChanged =>
      'Your password was changed. Your other phones were signed out.';

  @override
  String get showPassword => 'Show password';

  @override
  String get hidePassword => 'Hide password';

  @override
  String newPasswordIntro(int min) {
    return 'Use at least $min characters. Your other phones will be signed out.';
  }

  @override
  String passwordTooShort(int min) {
    return 'At least $min characters';
  }

  @override
  String get accountMemberCard => 'Membership card';

  @override
  String accountPointsWorth(String value) {
    return 'Worth $value';
  }

  @override
  String accountPointsToUse(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count more points and you can use them',
      one: '1 more point and you can use them',
    );
    return '$_temp0';
  }

  @override
  String studioGreetingMorning(String name) {
    return 'Good morning, $name';
  }

  @override
  String studioGreetingEvening(String name) {
    return 'Good evening, $name';
  }

  @override
  String get studioGreetingMorningAlone => 'Good morning';

  @override
  String get studioGreetingEveningAlone => 'Good evening';

  @override
  String learningLessonOf(int current, int total) {
    return 'In progress · lesson $current of $total';
  }

  @override
  String learningMinutesLeft(int minutes) {
    return '$minutes min left';
  }

  @override
  String get learningStreakTitle => 'Learning streak';

  @override
  String learningStreakDays(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'days',
      one: 'day',
    );
    return '$_temp0';
  }

  @override
  String get learningLiveTitle => 'Live class';

  @override
  String learningLiveNow(String time) {
    return 'Now · $time';
  }

  @override
  String learningLiveInMinutes(int minutes, String time) {
    return 'In $minutes min · $time';
  }

  @override
  String learningLiveInHours(int hours, String time) {
    return 'In $hours h · $time';
  }

  @override
  String learningLiveOn(String day, String time) {
    return '$day · $time';
  }

  @override
  String get learningWeekTitle => 'This week';

  @override
  String learningWeekUp(int percent) {
    return '+$percent% on last week';
  }

  @override
  String learningWeekDown(int percent) {
    return '−$percent% on last week';
  }

  @override
  String learningHoursMinutes(int hours, int minutes) {
    return '$hours h $minutes min';
  }

  @override
  String learningMinutesOnly(int minutes) {
    return '$minutes min';
  }

  @override
  String learningLessonShort(int current, int total) {
    return 'Lesson $current of $total';
  }

  @override
  String learningLiveAt(String time) {
    return 'LIVE AT $time';
  }

  @override
  String get learningLiveNowShort => 'LIVE NOW';

  @override
  String get learningStreakShort => 'Streak';

  @override
  String itemRating(String rating) {
    return 'Rated $rating out of 5';
  }

  @override
  String get exploreSearchHint => 'Course, skill or teacher';

  @override
  String get freeCourses => 'Free';

  @override
  String get courseBadgeNew => 'New';

  @override
  String get courseBadgeBestseller => 'Bestseller';

  @override
  String get certifiedCertificate => 'Certified certificate';

  @override
  String get aboutCourse => 'About the course';

  @override
  String get courseQuestions => 'Questions';

  @override
  String saveShare(int percent) {
    return 'Save $percent%';
  }

  @override
  String get joinNow => 'Join now';

  @override
  String lessonsDoneOf(int done, int total) {
    return '$done of $total';
  }

  @override
  String certificatesCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count certificates',
      one: '1 certificate',
    );
    return '$_temp0';
  }

  @override
  String get certificatesReady => 'Ready to download';

  @override
  String get myCoursesLearning => 'Learning';

  @override
  String get myCoursesFinished => 'Completed';

  @override
  String get myCoursesSaved => 'Saved';

  @override
  String statCourses(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'courses',
      one: 'course',
    );
    return '$_temp0';
  }

  @override
  String statCertificates(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'certificates',
      one: 'certificate',
    );
    return '$_temp0';
  }

  @override
  String statHours(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'hours',
      one: 'hour',
    );
    return '$_temp0';
  }

  @override
  String get darkModeSwitch => 'Dark mode';

  @override
  String get lessonFiles => 'Files';

  @override
  String get lessonOverview => 'Overview';

  @override
  String get upNext => 'Next';

  @override
  String get quizOpensAfter => 'Opens after this lesson';

  @override
  String get signInPhoneTitle => 'Sign in with your phone';

  @override
  String get signInEmailTitle => 'Sign in with your email';

  @override
  String get signInCodeNote => 'We send you a code to sign in, no password.';

  @override
  String get newAccountShort => 'New account';

  @override
  String get signInCodeShort => 'Code';

  @override
  String get emailShort => 'Email';

  @override
  String get verificationCodeTitle => 'Verification code';

  @override
  String codeSentDigits(int count, String number) {
    return 'We sent a $count-digit code to $number';
  }

  @override
  String get didntGetCode => 'Didn\'t get it?';

  @override
  String get resendCode => 'Resend';

  @override
  String get confirmAndSignIn => 'Confirm and sign in';

  @override
  String get courseCartTitle => 'Cart';

  @override
  String courseCartCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count courses',
      one: '1 course',
    );
    return '$_temp0';
  }

  @override
  String get courseCartEmpty => 'The courses you choose show up here.';

  @override
  String get subtotalShort => 'Subtotal';

  @override
  String payAmountSecurely(String amount) {
    return 'Pay $amount securely';
  }

  @override
  String get cardAtCheckout => 'Your card is entered on the secure checkout';

  @override
  String get chooseCard => 'Choose a card';

  @override
  String get anotherCard => 'Another card on the checkout';

  @override
  String get webPageMediaRefused =>
      'Allow the camera and microphone in your phone\'s settings so this page can use them.';

  @override
  String get launchWelcome => 'Welcome to';

  @override
  String liveOrderPlaced(String place) {
    return 'Your order is with $place';
  }

  @override
  String liveOrderCooking(String place, String dish) {
    return '$place is preparing your $dish';
  }

  @override
  String liveOrderReady(String dish) {
    return 'Your $dish is ready for the courier';
  }

  @override
  String liveOrderOnTheWay(String dish) {
    return 'Your $dish is on its way';
  }

  @override
  String liveOrderPicking(String place) {
    return '$place is getting your order ready';
  }

  @override
  String liveMarketReady(String place) {
    return 'Your order from $place is ready';
  }

  @override
  String liveMarketOnTheWay(String place) {
    return 'Your order from $place is on its way';
  }

  @override
  String get liveOrderMin => 'min';

  @override
  String marketMinutes(String min) {
    return '$min min';
  }

  @override
  String studioTrackWaiting(String reference) {
    return '$reference is waiting for a courier';
  }

  @override
  String studioTrackAssigned(String reference) {
    return '$reference has its courier';
  }

  @override
  String studioTrackPickedUp(String reference) {
    return '$reference is picked up';
  }

  @override
  String studioTrackOnTheWay(String reference) {
    return '$reference is on the way';
  }

  @override
  String studioTrackBringing(String courier, String place) {
    return '$courier is bringing it to $place';
  }

  @override
  String studioTrackTo(String place) {
    return 'To $place';
  }

  @override
  String get studioTrackButton => 'Track';

  @override
  String studioRideArriving(int minutes) {
    return 'Arriving in $minutes min';
  }

  @override
  String get studioRideComing => 'Your driver is coming';

  @override
  String get studioRideHere => 'Your driver is here';

  @override
  String studioRideOnBoard(String place) {
    return 'On the way to $place';
  }

  @override
  String get studioRideSearching => 'Finding your driver';

  @override
  String studioRideCall(String name) {
    return 'Call $name';
  }

  @override
  String studioSchoolMorning(String name) {
    return 'Good morning,\n$name\'s family';
  }

  @override
  String studioSchoolEvening(String name) {
    return 'Good evening,\n$name\'s family';
  }

  @override
  String studioSchoolCheckedIn(String name, String time) {
    return '$name checked in at $time';
  }

  @override
  String studioSchoolLeft(String name, String time) {
    return '$name left at $time';
  }

  @override
  String studioSchoolNotYet(String name) {
    return '$name isn\'t at school yet';
  }

  @override
  String studioSchoolAway(String name) {
    return '$name is away today';
  }

  @override
  String get studioSchoolOnTime => 'On time · the gate';

  @override
  String get studioSchoolLate => 'Late · the gate';

  @override
  String studioSchoolNow(String subject, String teacher) {
    return 'Now · $subject with $teacher';
  }

  @override
  String studioSchoolNowAlone(String subject) {
    return 'Now · $subject';
  }

  @override
  String studioSchoolNext(String subject, String time) {
    return 'Next: $subject at $time';
  }

  @override
  String studioSchoolFirst(String subject, String time) {
    return 'First · $subject at $time';
  }

  @override
  String get studioSchoolLastLesson => 'The day\'s last lesson';

  @override
  String get studioSchoolLessonsOver => 'Lessons are over for today';

  @override
  String studioSchoolLessonsEnded(String time) {
    return 'The last ended at $time';
  }

  @override
  String studioSchoolBusLeaves(String time) {
    return 'Bus home leaves $time';
  }

  @override
  String studioSchoolBusComing(String minutes) {
    return 'Bus on its way · $minutes min';
  }

  @override
  String studioSchoolBusRoute(String route, String stop) {
    return '$route · $stop stop';
  }

  @override
  String studioSchoolOnBus(String name) {
    return '$name is on the bus';
  }

  @override
  String get studioSchoolFollowBus => 'Follow the bus';

  @override
  String get studioSchoolMinutes => 'min';

  @override
  String get studioSchoolDayOff => 'No school today';

  @override
  String get travelTabExplore => 'Explore';

  @override
  String get travelTabStays => 'Stays';

  @override
  String get travelTabFlights => 'Flights';

  @override
  String get travelTabTrips => 'Trips';

  @override
  String get travelTabSaved => 'Saved';

  @override
  String get travelTabBookings => 'Bookings';

  @override
  String get travelTabAlerts => 'Alerts';

  @override
  String get travelTabSearch => 'Search';

  @override
  String get travelTabHelp => 'Help';

  @override
  String get travelMorning => 'Good morning';

  @override
  String get travelAfternoon => 'Good afternoon';

  @override
  String get travelEvening => 'Good evening';

  @override
  String travelGreeting(String part, String name) {
    return '$part, $name';
  }

  @override
  String get travelExploreTitle => 'Where does the next story begin?';

  @override
  String get travelHeroPhoto => 'A place to travel to';

  @override
  String get travelStayFlight => 'Stay + Flight';

  @override
  String get travelFrom => 'From';

  @override
  String get travelTo => 'To';

  @override
  String get travelWhereTo => 'Where to?';

  @override
  String get travelAnywhere => 'Anywhere';

  @override
  String get travelDates => 'Dates';

  @override
  String travelDatesNights(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Dates · $count nights',
      one: 'Dates · 1 night',
    );
    return '$_temp0';
  }

  @override
  String get travelTravellers => 'Travellers';

  @override
  String get travelGuestsLabel => 'Guests';

  @override
  String get travelRoomsLabel => 'Rooms';

  @override
  String get travelTravellersLabel => 'Travellers';

  @override
  String get travelPeopleLabel => 'People';

  @override
  String get travelNightsLabel => 'Nights';

  @override
  String get travelFindTrip => 'Find my trip';

  @override
  String get travelSearchStays => 'Search stays';

  @override
  String get travelSearchFlights => 'Search flights';

  @override
  String get travelTogether => 'Flight + hotel together';

  @override
  String get travelOneBooking => 'one booking, one price';

  @override
  String get travelTrending => 'Trending this month';

  @override
  String get travelSeeAll => 'See all';

  @override
  String travelTripFrom(String price) {
    return 'Stay + flight from $price';
  }

  @override
  String travelNightFrom(String price) {
    return 'Stays from $price a night';
  }

  @override
  String travelHotelsCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count hotels',
      one: '1 hotel',
    );
    return '$_temp0';
  }

  @override
  String travelAlertDropped(String route, String amount) {
    return '$route dropped $amount';
  }

  @override
  String travelAlertNow(String price) {
    return 'Your alert · now from $price';
  }

  @override
  String get travelPriceAlerts => 'Price alerts';

  @override
  String get travelMember => 'Member';

  @override
  String travelMemberPrices(int percent) {
    return 'Member prices · −$percent%';
  }

  @override
  String travelMemberOff(int percent) {
    return 'Member price · −$percent%';
  }

  @override
  String get travelMemberPrice => 'Member price';

  @override
  String get travelStaysTitle => 'Stay somewhere';

  @override
  String get travelStaysTitleEnd => 'unforgettable.';

  @override
  String get travelFlightsTitle => 'The whole sky,';

  @override
  String get travelFlightsTitleEnd => 'one search.';

  @override
  String get travelAll => 'All';

  @override
  String travelFeaturedIn(String city) {
    return 'Featured · $city';
  }

  @override
  String travelPerNight(String price) {
    return '$price / night';
  }

  @override
  String get travelReturn => 'Return';

  @override
  String get travelOneWay => 'One way';

  @override
  String get travelDepart => 'Depart';

  @override
  String get travelSwap => 'Swap';

  @override
  String get travelDirectOnly => 'Direct only';

  @override
  String travelAdults(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count adults',
      one: '1 adult',
    );
    return '$_temp0';
  }

  @override
  String travelAdultsEconomy(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count adults · Economy',
      one: '1 adult · Economy',
    );
    return '$_temp0';
  }

  @override
  String travelGuests(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count guests',
      one: '1 guest',
    );
    return '$_temp0';
  }

  @override
  String travelRooms(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count rooms',
      one: '1 room',
    );
    return '$_temp0';
  }

  @override
  String travelGuestsRooms(int guests, int rooms) {
    String _temp0 = intl.Intl.pluralLogic(
      rooms,
      locale: localeName,
      other: '$guests · $rooms rooms',
      one: '$guests · 1 room',
    );
    return '$_temp0';
  }

  @override
  String travelPeople(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count people',
      one: '1 person',
    );
    return '$_temp0';
  }

  @override
  String travelTravellersCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count travellers',
      one: '1 traveller',
    );
    return '$_temp0';
  }

  @override
  String travelNights(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count nights',
      one: '1 night',
    );
    return '$_temp0';
  }

  @override
  String get travelPickDates => 'Choose your dates to see the prices.';

  @override
  String get travelLess => 'Fewer';

  @override
  String get travelMore => 'More';

  @override
  String get travelDone => 'Done';

  @override
  String get travelChoose => 'Choose';

  @override
  String get travelSearchPlaces => 'City or airport';

  @override
  String get travelNoPlaces => 'Nothing matches. Try another name.';

  @override
  String get travelAmenityPool => 'Pool';

  @override
  String get travelAmenitySpa => 'Spa';

  @override
  String get travelAmenityWifi => 'Free Wi-Fi';

  @override
  String get travelAmenityBreakfast => 'Breakfast';

  @override
  String get travelAmenityShuttle => 'Airport shuttle';

  @override
  String get travelAmenityGym => 'Gym';

  @override
  String get travelAmenityParking => 'Parking';

  @override
  String get travelAmenityBeach => 'Beach';

  @override
  String get travelAmenityRestaurant => 'Restaurant';

  @override
  String get travelAmenityBar => 'Bar';

  @override
  String get travelAmenityAirConditioning => 'Air conditioning';

  @override
  String get travelAmenityFamily => 'Family rooms';

  @override
  String get travelAmenityPets => 'Pets allowed';

  @override
  String get travelAmenityAccessible => 'Accessible';

  @override
  String get travelAmenityKitchen => 'Kitchen';

  @override
  String get travelAmenityView => 'View';

  @override
  String get travelKindResort => 'Resort';

  @override
  String get travelKindBoutique => 'Boutique hotel';

  @override
  String get travelKindApartments => 'Apartments';

  @override
  String get travelKindVilla => 'Villa';

  @override
  String get travelKindHostel => 'Hostel';

  @override
  String get travelKindGuesthouse => 'Guesthouse';

  @override
  String get travelKindHotel => 'Hotel';

  @override
  String get travelBoardBreakfast => 'Breakfast included';

  @override
  String get travelBoardHalf => 'Half board';

  @override
  String get travelBoardFull => 'Full board';

  @override
  String get travelBoardAll => 'All inclusive';

  @override
  String get travelBoardRoomOnly => 'Room only';

  @override
  String get travelStatusOnTime => 'On time';

  @override
  String get travelStatusDelayed => 'Delayed';

  @override
  String get travelStatusBoarding => 'Boarding';

  @override
  String get travelStatusDeparted => 'Departed';

  @override
  String get travelStatusLanded => 'Landed';

  @override
  String get travelStatusCancelled => 'Cancelled';

  @override
  String get travelStatusScheduled => 'Scheduled';

  @override
  String get travelRequestLate => 'Late arrival';

  @override
  String get travelRequestEarly => 'Early arrival';

  @override
  String get travelRequestHighFloor => 'High floor';

  @override
  String get travelRequestQuiet => 'Quiet room';

  @override
  String get travelRequestPickup => 'Airport pickup';

  @override
  String get travelRequestTwin => 'Twin beds';

  @override
  String get travelRequestAccessible => 'Accessible room';

  @override
  String travelLineNights(int count, String unit) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count nights × $unit',
      one: '1 night × $unit',
    );
    return '$_temp0';
  }

  @override
  String travelLineFare(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Fare · $count travellers',
      one: 'Fare · 1 traveller',
    );
    return '$_temp0';
  }

  @override
  String get travelLineSeats => 'Seats';

  @override
  String travelLineBags(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count extra bags',
      one: '1 extra bag',
    );
    return '$_temp0';
  }

  @override
  String travelLineMeals(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count meals',
      one: '1 meal',
    );
    return '$_temp0';
  }

  @override
  String get travelLineTransfer => 'Airport transfer';

  @override
  String get travelLineTaxes => 'Taxes and fees';

  @override
  String get travelLineMember => 'Member price';

  @override
  String get travelLineBundle => 'Stay + flight saving';

  @override
  String get travelLineChangeFee => 'Change fee';

  @override
  String get travelSaveHotel => 'Save';

  @override
  String get travelUnsave => 'Remove from saved';

  @override
  String get travelScoreExceptional => 'Exceptional';

  @override
  String get travelScoreSuperb => 'Superb';

  @override
  String get travelScoreVeryGood => 'Very good';

  @override
  String get travelScoreGood => 'Good';

  @override
  String get travelScorePleasant => 'Pleasant';

  @override
  String travelReviews(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count reviews',
      one: '1 review',
    );
    return '$_temp0';
  }

  @override
  String travelStars(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count stars',
      one: '1 star',
    );
    return '$_temp0';
  }

  @override
  String get travelFreeCancellation => 'Free cancellation';

  @override
  String travelNightsTaxes(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count nights, taxes included',
      one: '1 night, taxes included',
    );
    return '$_temp0';
  }

  @override
  String travelNightsAtHotel(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count nights · pay at the hotel',
      one: '1 night · pay at the hotel',
    );
    return '$_temp0';
  }

  @override
  String get travelANight => 'a night';

  @override
  String travelStaysCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count stays',
      one: '1 stay',
      zero: 'No stays',
    );
    return '$_temp0';
  }

  @override
  String travelSortedBy(String sort) {
    return 'sorted by $sort';
  }

  @override
  String get travelSort => 'Sort';

  @override
  String get travelSortRecommended => 'Recommended';

  @override
  String get travelSortPrice => 'Lowest price';

  @override
  String get travelSortScore => 'Guest score';

  @override
  String get travelSortStars => 'Stars';

  @override
  String get travelSuperbPlus => 'Superb 9+';

  @override
  String get travelShowMap => 'Map';

  @override
  String get travelBackToList => 'List';

  @override
  String travelMapCount(int count, int nights) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count stays · $nights-night totals',
      one: '1 stay · $nights-night totals',
      zero: 'No stays',
    );
    return '$_temp0';
  }

  @override
  String travelPinNights(String price, int nights) {
    String _temp0 = intl.Intl.pluralLogic(
      nights,
      locale: localeName,
      other: '$price · $nights nights',
      one: '$price · 1 night',
    );
    return '$_temp0';
  }

  @override
  String get travelView => 'View';

  @override
  String travelPhotosCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count photos',
      one: '1 photo',
    );
    return '$_temp0';
  }

  @override
  String travelQuoteBy(String name, String stayed) {
    return '$name · stayed $stayed';
  }

  @override
  String get travelOverall => 'Overall';

  @override
  String get travelScoreStaff => 'Staff';

  @override
  String get travelScoreClean => 'Cleanliness';

  @override
  String get travelScoreLocation => 'Location';

  @override
  String get travelScoreValue => 'Value for money';

  @override
  String travelCheckInOut(String checkIn, String checkOut) {
    return 'Check-in from $checkIn · check-out by $checkOut';
  }

  @override
  String get travelChooseRoom => 'Choose a room';

  @override
  String get travelChooseYourRoom => 'Choose your room';

  @override
  String get travelFromANight => 'from, a night';

  @override
  String travelSleeps(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Sleeps $count',
      one: 'Sleeps 1',
    );
    return '$_temp0';
  }

  @override
  String travelLeftAtPrice(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count left at this price',
      one: '1 left at this price',
    );
    return '$_temp0';
  }

  @override
  String get travelMostChosen => 'Most chosen';

  @override
  String get travelSoldOut => 'Sold out for your dates';

  @override
  String get travelNoRooms => 'No rooms are open for these dates.';

  @override
  String get travelNonRefundable => 'Non-refundable';

  @override
  String travelFreeCancelUntil(String day) {
    return 'Free cancellation until $day';
  }

  @override
  String get travelPayNowOrAtHotel => 'Pay now or at the hotel';

  @override
  String get travelPayAtHotel => 'Pay at the hotel';

  @override
  String get travelPayNow => 'Pay now';

  @override
  String get travelReserve => 'Reserve';

  @override
  String get travelTotalPrice => 'Total price';

  @override
  String get travelNoStays => 'No stays found';

  @override
  String get travelNoStaysText => 'Try other dates or fewer filters.';

  @override
  String get travelNoSaved => 'Nothing saved yet';

  @override
  String get travelNoSavedText => 'Tap the heart on a stay to keep it here.';

  @override
  String get travelSavedSignIn => 'Sign in to see your saved stays';

  @override
  String get travelSavedSignInText =>
      'Your saved stays follow you on every phone.';

  @override
  String get travelMessageHotel => 'Message the hotel';

  @override
  String get travelDirect => 'Direct';

  @override
  String travelStops(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count stops',
      one: '1 stop',
    );
    return '$_temp0';
  }

  @override
  String travelStopsVia(int count, String via) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count stops · $via',
      one: '1 stop · $via',
    );
    return '$_temp0';
  }

  @override
  String travelViaTime(String via, String time) {
    return 'via $via · $time';
  }

  @override
  String travelDuration(int hours, String minutes) {
    return '${hours}h ${minutes}m';
  }

  @override
  String travelBothWays(String stops) {
    return '$stops both ways';
  }

  @override
  String get travelCalendar => 'Calendar';

  @override
  String get travelPriceGraph => 'Price graph';

  @override
  String travelReturnPricesFor(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Return prices for $count · Economy',
      one: 'Return prices for 1 · Economy',
    );
    return '$_temp0';
  }

  @override
  String travelOneWayPricesFor(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'One-way prices for $count · Economy',
      one: 'One-way prices for 1 · Economy',
    );
    return '$_temp0';
  }

  @override
  String get travelPreviousMonth => 'Previous month';

  @override
  String get travelNextMonth => 'Next month';

  @override
  String get travelLowest => 'Lowest';

  @override
  String get travelAverage => 'Average';

  @override
  String get travelHigher => 'Higher';

  @override
  String travelLeaveInstead(String day, String saving) {
    return 'Leave $day instead and save $saving';
  }

  @override
  String travelSameNights(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Same $count nights',
      one: 'Same night',
    );
    return '$_temp0';
  }

  @override
  String travelFromPerPerson(String price) {
    return 'from $price per person';
  }

  @override
  String get travelShowFlights => 'Show flights';

  @override
  String get travelNoFlightsMonth => 'No flights this month';

  @override
  String get travelPricesAre => 'Prices are';

  @override
  String get travelLow => 'low';

  @override
  String get travelHigh => 'high';

  @override
  String get travelTypical => 'typical';

  @override
  String get travelForYourDates => 'for your dates';

  @override
  String travelUsually(String from, String to) {
    return 'Usually $from–$to for these dates';
  }

  @override
  String get travelBest => 'Best';

  @override
  String get travelCheapest => 'Cheapest';

  @override
  String get travelFastest => 'Fastest';

  @override
  String get travelTrack => 'Track';

  @override
  String get travelTracking => 'We\'ll tell you when the price drops.';

  @override
  String get travelSignInToWatch => 'Sign in to watch prices.';

  @override
  String get travelPerPerson => 'per person';

  @override
  String get travelPerPersonReturn => 'per person, return';

  @override
  String get travelFreeChanges => 'Free changes';

  @override
  String get travelCabinOnly => 'Cabin bag only';

  @override
  String travelCabinBag(int kg) {
    return 'Cabin + $kg kg bag';
  }

  @override
  String get travelNoFlights => 'No flights found';

  @override
  String get travelNoFlightsText => 'Try other dates or another airport.';

  @override
  String get travelOut => 'Outbound';

  @override
  String get travelWifi => 'Wi-Fi';

  @override
  String get travelMeal => 'Meal';

  @override
  String travelTerminal(String terminal) {
    return 'Terminal $terminal';
  }

  @override
  String get travelChooseFare => 'Choose your fare';

  @override
  String get travelBestValue => 'Best value';

  @override
  String travelSeatsLeft(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count seats left',
      one: '1 seat left',
    );
    return '$_temp0';
  }

  @override
  String travelCabinKg(int kg) {
    return 'Cabin bag $kg kg';
  }

  @override
  String travelBagsKg(int count, int kg) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count checked bags · $kg kg each',
      one: '1 checked bag · $kg kg',
    );
    return '$_temp0';
  }

  @override
  String get travelNoCheckedBag => 'No checked bag';

  @override
  String travelChangeFor(String fee) {
    return 'Changes for $fee';
  }

  @override
  String get travelNoChanges => 'No changes';

  @override
  String get travelFullRefund => 'Full refund';

  @override
  String get travelRefundAtFee => 'Refund for a fee';

  @override
  String get travelNoRefund => 'No refund';

  @override
  String get travelAnySeat => 'Any seat included';

  @override
  String get travelStandardSeat => 'Standard seat included';

  @override
  String get travelSeatAtFee => 'Seat for a fee';

  @override
  String travelFareTravellers(String fare, int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$fare · $count travellers',
      one: '$fare · 1 traveller',
    );
    return '$_temp0';
  }

  @override
  String get travelChooseSeats => 'Choose seats';

  @override
  String get travelContinue => 'Continue';

  @override
  String get travelChooseFlightFirst => 'Choose a flight first';

  @override
  String travelSeatsOn(String route) {
    return 'Seats · $route';
  }

  @override
  String get travelSeatsAtAirport =>
      'Seats are given at the airport on this flight';

  @override
  String get travelFree => 'Free';

  @override
  String get travelTaken => 'Taken';

  @override
  String travelExtraLegroom(String price) {
    return 'Extra legroom · $price';
  }

  @override
  String travelSeatTaken(String id) {
    return '$id, taken';
  }

  @override
  String travelSeatExtra(String id) {
    return '$id, extra legroom';
  }

  @override
  String travelSeatFee(String price) {
    return 'Choosing a seat costs $price on this fare';
  }

  @override
  String get travelSeatsNext =>
      'You can skip this: seats are given at check-in.';

  @override
  String get travelBagsMeals => 'Bags and meals';

  @override
  String get travelBagsMealsText =>
      'Add them now, for less than at the airport.';

  @override
  String get travelExtraBags => 'Extra checked bags';

  @override
  String travelExtraBagsText(int legs) {
    String _temp0 = intl.Intl.pluralLogic(
      legs,
      locale: localeName,
      other: 'For each flight, per bag',
      one: 'For the flight, per bag',
    );
    return '$_temp0';
  }

  @override
  String get travelMeals => 'Meals';

  @override
  String travelMealsText(int legs) {
    String _temp0 = intl.Intl.pluralLogic(
      legs,
      locale: localeName,
      other: 'A hot meal on each flight',
      one: 'A hot meal on the flight',
    );
    return '$_temp0';
  }

  @override
  String get travelAtAirport => 'At the airport';

  @override
  String get travelNoTripFlight => 'No flight on these dates. Try other dates.';

  @override
  String get travelNoTripStay => 'No stay open in that city on these dates.';

  @override
  String get travelWatchTrip => 'Watch this trip\'s price';

  @override
  String get travelOnePrice => 'One price';

  @override
  String travelOnePriceText(int count, int nights) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count travellers · flights, $nights-night stay and taxes',
      one: '1 traveller · flights, $nights-night stay and taxes',
    );
    return '$_temp0';
  }

  @override
  String travelSave(String amount) {
    return 'Save $amount';
  }

  @override
  String get travelChange => 'Change';

  @override
  String travelBagIncluded(int kg) {
    return '$kg kg bag included';
  }

  @override
  String get travelStay => 'Stay';

  @override
  String get travelTransfer => 'Airport transfer';

  @override
  String travelTotalFor(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Total for $count travellers',
      one: 'Total for 1 traveller',
    );
    return '$_temp0';
  }

  @override
  String get travelReserveTrip => 'Reserve trip';

  @override
  String get travelConfirmPay => 'Confirm and pay';

  @override
  String get travelSecureCheckout => 'Secure checkout';

  @override
  String get travelGuest => 'Guest';

  @override
  String get travelTravellersAsPassport => 'Travellers, as on the passport';

  @override
  String get travelSavedTraveller => 'Saved';

  @override
  String travelFirstName(int n) {
    return 'First name (traveller $n)';
  }

  @override
  String get travelLastName => 'Last name';

  @override
  String get travelNamesNeeded => 'Enter every traveller\'s name.';

  @override
  String get travelAtHotelText => 'Nothing to pay now. You pay at the hotel.';

  @override
  String get travelPayNowText => 'You pay on the secure payment page next.';

  @override
  String get travelConfirmAtHotel => 'Confirm booking';

  @override
  String travelConfirmAndPay(String total) {
    return 'Confirm and pay $total';
  }

  @override
  String get travelTotal => 'Total';

  @override
  String travelFreeCancelUntilHotel(String day) {
    return 'Free cancellation until $day · full refund';
  }

  @override
  String get travelBooked => 'Booked. Have a good trip!';

  @override
  String get travelTripsSignIn => 'Sign in to see your trips';

  @override
  String get travelBookingsSignIn => 'Sign in to see your bookings';

  @override
  String get travelTripsSignInText =>
      'Your bookings, boarding passes and changes, in one place.';

  @override
  String get travelNoTrips => 'No trips yet';

  @override
  String get travelNoTripsText => 'When you book, your trip shows here.';

  @override
  String get travelAwaitingPayment => 'Awaiting payment';

  @override
  String get travelCancelled => 'Cancelled';

  @override
  String get travelCompleted => 'Completed';

  @override
  String get travelConfirmed => 'Confirmed';

  @override
  String get travelCheckIn => 'Check-in';

  @override
  String get travelBack => 'Back';

  @override
  String travelTripsUpcoming(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Your next trip · $count coming up',
      one: 'Your next trip',
    );
    return '$_temp0';
  }

  @override
  String get travelManage => 'Manage booking';

  @override
  String travelStartsIn(int days, int hours) {
    String _temp0 = intl.Intl.pluralLogic(
      days,
      locale: localeName,
      other: 'Starts in $days days, $hours h',
      one: 'Starts in 1 day, $hours h',
      zero: 'Starts in $hours h',
    );
    return '$_temp0';
  }

  @override
  String travelPayDue(String amount) {
    return 'Pay $amount';
  }

  @override
  String get travelReviewStay => 'Review your stay';

  @override
  String get travelTerminalLabel => 'Terminal';

  @override
  String get travelGate => 'Gate';

  @override
  String get travelSeatsLabel => 'Seats';

  @override
  String get travelBoards => 'Boards';

  @override
  String get travelBoardingPasses => 'Boarding passes';

  @override
  String get travelPassesLater => 'They open 48 hours before the flight.';

  @override
  String travelPassOf(int n, int total) {
    return '$n of $total';
  }

  @override
  String travelGateStatus(String gate, String status) {
    return 'Gate $gate · $status';
  }

  @override
  String get travelSeat => 'Seat';

  @override
  String get travelGroup => 'Group';

  @override
  String get travelPassenger => 'Passenger';

  @override
  String get travelClass => 'Fare';

  @override
  String get travelPassCode => 'Boarding pass code';

  @override
  String get travelWorksOffline => 'Works offline';

  @override
  String get travelKeptOffline =>
      'Kept on this phone: it shows without a connection.';

  @override
  String get travelChangeSeat => 'Change seat';

  @override
  String travelPaid(String amount) {
    return 'Paid: $amount';
  }

  @override
  String travelDue(String amount) {
    return 'Due: $amount';
  }

  @override
  String travelRefund(String amount) {
    return 'Refund: $amount';
  }

  @override
  String get travelChangeDates => 'Change dates';

  @override
  String get travelChangeDatesText =>
      'Same room, if it is free on the new dates.';

  @override
  String get travelChanged => 'Your booking is changed.';

  @override
  String travelChangeSeatOn(String number) {
    return 'Change seats on $number';
  }

  @override
  String travelSeatsOf(String seats) {
    return 'Seats: $seats';
  }

  @override
  String get travelCancelTitle => 'Cancel this booking?';

  @override
  String get travelCancelNoRefund => 'Nothing is refunded on this booking.';

  @override
  String travelCancelRefund(String amount) {
    return 'You\'ll get $amount back.';
  }

  @override
  String get travelCancelBooking => 'Cancel booking';

  @override
  String get travelCancelledDone => 'Your booking is cancelled.';

  @override
  String travelCancelledRefund(String amount) {
    return 'Cancelled · $amount refunded';
  }

  @override
  String travelTravellerN(int n) {
    return 'Traveller $n';
  }

  @override
  String get travelTripCouple => 'Couple';

  @override
  String get travelTripFamily => 'Family';

  @override
  String get travelTripFriends => 'Friends';

  @override
  String get travelTripSolo => 'Solo';

  @override
  String get travelTripBusiness => 'Business';

  @override
  String get travelReviewWords => 'A few words for other guests';

  @override
  String get travelSendReview => 'Send review';

  @override
  String get travelThanksReview => 'Thank you for your review.';

  @override
  String get travelAlertsSignIn => 'Sign in to watch prices';

  @override
  String get travelAlertsSignInText =>
      'We watch the routes you choose and tell you when the price drops.';

  @override
  String get travelAlertsEyebrow => 'We watch, you relax';

  @override
  String get travelNewAlert => 'New';

  @override
  String get travelNoAlerts => 'No price alerts yet';

  @override
  String get travelNoAlertsText =>
      'Watch a route and we\'ll tell you when it gets cheaper.';

  @override
  String travelAnywhereUnder(String price) {
    return 'Anywhere under $price';
  }

  @override
  String travelStayAndFlightTo(String city) {
    return '$city · stay + flight';
  }

  @override
  String travelFromCity(String city) {
    return 'From $city';
  }

  @override
  String get travelAnyDates => 'any dates';

  @override
  String travelAnyDatesIn(String month) {
    return 'any dates in $month';
  }

  @override
  String travelChangeSince(String change) {
    return '$change so far';
  }

  @override
  String get travelNothingOnSale => 'Nothing on sale right now';

  @override
  String get travelFewSeatsAtPrice => 'Few seats left at this price.';

  @override
  String get travelPriceDropped => 'The price went down.';

  @override
  String get travelWeWatch =>
      'We check the price every day and tell you when it drops.';

  @override
  String get travelGoodTimeToBook => 'Good time to book.';

  @override
  String get travelSeeTrip => 'See the trip';

  @override
  String get travelSeeFlights => 'See flights';

  @override
  String travelNewMatches(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count new',
      one: '1 new',
      zero: 'None yet',
    );
    return '$_temp0';
  }

  @override
  String get travelStopWatching => 'Stop watching';

  @override
  String get travelChooseRoute => 'Choose the route to watch.';

  @override
  String get travelChooseMax => 'Enter the most you\'d pay.';

  @override
  String get travelAlertRoute => 'Route';

  @override
  String get travelAlertTrip => 'Stay + flight';

  @override
  String get travelAlertAnywhere => 'Anywhere';

  @override
  String travelMaxPrice(String currency) {
    return 'Most you\'d pay ($currency)';
  }

  @override
  String get travelWhen => 'When';

  @override
  String get travelWatchPrice => 'Watch the price';

  @override
  String get travelTravellersCabin => 'Travellers and cabin';

  @override
  String studioStoryOf(int index, int total) {
    return 'Story $index of $total';
  }

  @override
  String get studioStoryOpen => 'Open';

  @override
  String get studioTickerPaused => 'Paused';

  @override
  String get studioVideoPlay => 'Play the video';

  @override
  String get studioVideoPause => 'Pause the video';

  @override
  String studioCompareLabel(String before, String after) {
    return 'Before and after: $before and $after';
  }

  @override
  String get studioCompareHandle => 'Drag to compare';

  @override
  String get studioPremiumMonthly => 'Monthly';

  @override
  String get studioPremiumYearly => 'Yearly';

  @override
  String get studioPremiumPerMonth => '/ month';

  @override
  String get studioPremiumPerYear => '/ year';

  @override
  String get studioPremiumPopular => 'Most popular';

  @override
  String studioPremiumStars(int rating) {
    return '$rating out of 5 stars';
  }

  @override
  String studioPremiumProgress(String label, int value) {
    return '$label: $value percent';
  }

  @override
  String studioPremiumStep(int number, int count) {
    return 'Step $number of $count';
  }

  @override
  String get studioPremiumCurrentStep => 'Current step';

  @override
  String get studioMapSign => 'TAXI';

  @override
  String studioMapMinutes(int minutes) {
    return '$minutes min';
  }

  @override
  String get studioMapPickup => 'Pickup';

  @override
  String studioMapEta(String name, int minutes) {
    return '$name · $minutes min';
  }

  @override
  String get studioTripNext => 'Your next trip';

  @override
  String studioTripIn(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'In $count days',
      one: 'Tomorrow',
      zero: 'Today',
    );
    return '$_temp0';
  }

  @override
  String studioTripDaysTo(int count, String city) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'days to $city',
      one: 'day to $city',
    );
    return '$_temp0';
  }

  @override
  String studioTripStay(String nights, String hotel) {
    return '$nights at $hotel';
  }

  @override
  String get studioTripTransfer => 'Transfer';

  @override
  String get studioTripPass => 'Boarding pass';

  @override
  String get studioMinutesShort => 'min';

  @override
  String get studioTaxiNearestFree => 'Nearest free taxi';

  @override
  String studioTaxisAroundLive(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count taxis around you, live',
      one: '1 taxi around you, live',
    );
    return '$_temp0';
  }

  @override
  String studioTaxisFreeAround(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'free taxis around you.',
      one: 'free taxi around you.',
    );
    return '$_temp0';
  }

  @override
  String get studioRideOnTheWayShort => 'On the way';

  @override
  String studioTripVia(String via) {
    return 'via $via';
  }

  @override
  String get learningResumeLesson => 'Resume lesson';

  @override
  String learningPercentOfCourse(int percent) {
    return '$percent% of the course';
  }

  @override
  String get liveLookMinAway => 'min away';

  @override
  String get liveLookLive => 'Live';

  @override
  String liveLookStep(int step) {
    return 'step $step of 4';
  }

  @override
  String liveLookOnItsWayFrom(String place) {
    return '$place is on the way';
  }

  @override
  String liveLookItems(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count items',
      one: '1 item',
    );
    return '$_temp0';
  }

  @override
  String liveLookHeading(String name, String place) {
    return '$name is heading to $place';
  }

  @override
  String get liveStatePlaced => 'Placed';

  @override
  String get liveStateCooking => 'Being prepared';

  @override
  String get liveStatePacking => 'Being packed';

  @override
  String get liveStateReady => 'Ready';

  @override
  String get liveStateOnItsWay => 'On its way';

  @override
  String get liveStatePickedUp => 'Picked up';

  @override
  String get liveStateDelivered => 'Delivered';

  @override
  String get liveStageCooking => 'Cooking';

  @override
  String get liveStagePacking => 'Packing';

  @override
  String get liveStageFinding => 'Finding';

  @override
  String get liveStageComing => 'Coming';

  @override
  String get liveStageHere => 'Here';

  @override
  String get liveStageOnBoard => 'On board';

  @override
  String courseLookStars(String rating) {
    return '$rating out of 5 stars';
  }

  @override
  String get courseLookResources => 'Resources';

  @override
  String get courseLookUpNext => 'Up next';

  @override
  String get courseLookYouAreHere => 'You\'re here';

  @override
  String get courseLookCompleted => 'Completed courses';

  @override
  String get courseLookCourseProgress => 'Your progress';

  @override
  String get courseLookAllReviews => 'All reviews';

  @override
  String get courseLookQuestions => 'Questions and answers';

  @override
  String saleOff(int percent) {
    return '$percent% off';
  }

  @override
  String saleEndsIn(String time) {
    return 'Ends in $time';
  }

  @override
  String saleLeft(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Only $count left',
      one: 'Only 1 left',
    );
    return '$_temp0';
  }

  @override
  String get saleSoldOut => 'Sold out';

  @override
  String get flashSaleTitle => 'Flash sale';

  @override
  String get flashEndsIn => 'Ends in';

  @override
  String couponOff(String amount) {
    return '$amount off';
  }

  @override
  String couponMinOrder(String amount) {
    return 'On orders of $amount or more';
  }

  @override
  String get deliveryWhen => 'When should it arrive?';

  @override
  String get deliveryToday => 'Today';

  @override
  String get deliveryTomorrow => 'Tomorrow';

  @override
  String get deliveryPickDate => 'Pick a date';

  @override
  String deliveryOrderBy(String time) {
    return 'Order by $time for delivery today';
  }

  @override
  String get deliveryTodayClosed => 'Orders for today have closed.';

  @override
  String get deliveryTimeTitle => 'Delivery time';

  @override
  String get deliverySlotFull => 'Full';

  @override
  String get deliveryChooseTime => 'Choose a delivery time to continue.';

  @override
  String get deliveryNoTimes =>
      'No delivery times are left on this day. Please choose another day.';

  @override
  String get giftFromTitle => 'From';

  @override
  String get giftToTitle => 'To';

  @override
  String get giftYourName => 'Your name';

  @override
  String get giftYourPhone => 'Your phone';

  @override
  String get giftYourEmail => 'Your email';

  @override
  String get giftRecipientName => 'Recipient\'s name';

  @override
  String get giftRecipientPhone => 'Recipient\'s phone';

  @override
  String get giftAddress => 'Delivery address';

  @override
  String get giftCountry => 'Country';

  @override
  String get giftCardTitle => 'Your message';

  @override
  String get giftCardHint => 'Write your own, or tap a ready message.';

  @override
  String get giftOccasion => 'Occasion';

  @override
  String get giftAnonymous => 'Send anonymously';

  @override
  String get giftAnonymousHint => 'The card won\'t show your name.';

  @override
  String get giftSendToSomeone => 'Send it to someone else';

  @override
  String get giftNeedSender => 'Add your name, phone and email to continue.';

  @override
  String get giftNeedRecipient =>
      'Add the recipient\'s name, phone and address to continue.';

  @override
  String orderDeliveryOn(String date) {
    return 'Delivery: $date';
  }

  @override
  String orderRecipient(String name) {
    return 'For $name';
  }

  @override
  String get giftUseLocation => 'Use my location for the delivery';

  @override
  String get giftLocationFailed =>
      'Your location couldn\'t be found. Please try again.';

  @override
  String get addonsTitle => 'Add a little more';

  @override
  String get addonsHint => 'Goes with your gift';

  @override
  String addonWith(String name) {
    return 'With $name';
  }

  @override
  String addonAdd(String name) {
    return 'Add $name';
  }

  @override
  String salePercentBadge(int percent) {
    return '−$percent%';
  }

  @override
  String get deliveryPlaceTitle => 'Where it goes';

  @override
  String get deliveryPinChoose => 'Pin the delivery place on the map';

  @override
  String get deliveryPinNoMapTitle => 'This shop has no map yet';

  @override
  String get deliveryPinNoMapMessage =>
      'The delivery place will be where your phone is now. Use it only if you\'re at the place the order goes, or ask the shop to deliver to your address.';

  @override
  String get deliveryPinUseHere => 'Use where I am';

  @override
  String get deliveryPinSet => 'Pinned on the map';

  @override
  String get deliveryPinChange => 'Change';

  @override
  String get deliveryNeedPlace => 'Choose where it goes.';

  @override
  String get deliveryNeedPin => 'Pin where it goes on the map.';

  @override
  String get inAppPaidTitle => 'Order placed';

  @override
  String get inAppPaidBody =>
      'Your payment is received and your order is placed with the shop. You\'ll find it in your orders.';

  @override
  String get inAppConfirmingTitle => 'Payment received';

  @override
  String get inAppConfirmingBody =>
      'We received your payment. The shop will confirm your order shortly.';

  @override
  String get inAppNotPaidTitle => 'Payment not completed';

  @override
  String get inAppNotPaidBody =>
      'Nothing was charged. Your cart is kept, so you can try again.';

  @override
  String get inAppViewOrders => 'View my orders';

  @override
  String get inAppBackToCart => 'Back to cart';

  @override
  String get inAppPayTitle => 'Payment';

  @override
  String get orderStagePreparing => 'Your order is being prepared';

  @override
  String get orderStageShipped => 'Out for delivery';

  @override
  String get orderStagePostponed => 'Delivery postponed';

  @override
  String get orderStageFailed => 'We couldn\'t deliver';

  @override
  String get orderStageReturned => 'Back at the shop';

  @override
  String get orderStageDelivered => 'Delivered';

  @override
  String orderStageNewDay(String day) {
    return 'New delivery day: $day';
  }

  @override
  String orderStageTryAgain(String day) {
    return 'We\'ll try again on $day';
  }

  @override
  String orderStageCourier(String name) {
    return 'Courier: $name';
  }

  @override
  String get orderStageCallCourier => 'Call the courier';

  @override
  String get orderStageFollow => 'Follow the delivery';

  @override
  String ratingReplyFrom(String business) {
    return 'Reply from $business';
  }

  @override
  String get currencyLabel => 'Currency';

  @override
  String currencyFromRegion(String currency) {
    return '$currency · your region\'s';
  }

  @override
  String get currencyPickerHint =>
      'Prices also show in this currency, at the day\'s rate. You pay in the shop\'s currency unless the checkout says otherwise.';

  @override
  String get currencySearch => 'Search currencies';

  @override
  String get currencyShop => 'The shop\'s currency';

  @override
  String get currencyYourRegion => 'Your region';

  @override
  String get currencyAll => 'All currencies';

  @override
  String get currencyNoMatch => 'No currency matches.';

  @override
  String get currencyUseRegion => 'Use my region\'s currency';

  @override
  String approxPrice(String amount) {
    return '≈ $amount';
  }

  @override
  String youPayApprox(String converted, String total) {
    return '≈ $converted · you pay $total';
  }

  @override
  String youPayIn(String total) {
    return 'You pay $total';
  }

  @override
  String youPayShopCurrency(String total, String currency) {
    return 'You pay $total: the shop\'s card payment doesn\'t take $currency.';
  }

  @override
  String orderInYourCurrency(String total) {
    return '≈ $total in your currency';
  }

  @override
  String orderPaidIn(String total) {
    return 'Paid $total';
  }

  @override
  String get orderDeliveryTitle => 'Delivery';

  @override
  String orderDeliverySlot(String slot) {
    return '$slot, the shop\'s time';
  }

  @override
  String get orderRecipientTitle => 'Recipient';

  @override
  String get orderAddressTitle => 'Address';

  @override
  String get orderGiftTitle => 'Gift card';

  @override
  String orderGiftFrom(String name) {
    return 'From $name';
  }

  @override
  String get orderGiftAnonymous => 'Sent anonymously';

  @override
  String get orderSummaryTitle => 'Payment summary';

  @override
  String orderCouponLine(String code) {
    return 'Coupon $code';
  }

  @override
  String get orderDiscountLine => 'Discount';

  @override
  String orderPointsLine(int points) {
    return 'Points ($points)';
  }

  @override
  String orderShippingTo(String zone) {
    return 'Delivery to $zone';
  }

  @override
  String get orderSlotFee => 'Delivery time fee';

  @override
  String orderTaxIncluded(String tax) {
    return 'Includes $tax';
  }

  @override
  String get bouquetTitle => 'Build your bouquet';

  @override
  String get bouquetStepFlowers => 'Flowers';

  @override
  String get bouquetStepWrap => 'Wrap';

  @override
  String get bouquetStepCard => 'Card';

  @override
  String get bouquetStepSummary => 'Your bouquet';

  @override
  String bouquetStepOf(int step, int count) {
    return 'Step $step of $count';
  }

  @override
  String get bouquetFlowersLine => 'Choose the flowers by the stem.';

  @override
  String get bouquetWrapLine => 'Choose how it is wrapped.';

  @override
  String get bouquetCardLine => 'Choose the card and write your message.';

  @override
  String get bouquetMessageOnlyLine => 'Write the words for the card.';

  @override
  String bouquetStems(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count stems',
      one: '1 stem',
    );
    return '$_temp0';
  }

  @override
  String bouquetStemsRange(int min, int max) {
    return 'From $min to $max stems';
  }

  @override
  String bouquetNeedStems(int min) {
    return 'Choose at least $min stems.';
  }

  @override
  String bouquetMaxStems(int max) {
    return 'A bouquet has at most $max stems.';
  }

  @override
  String get bouquetNoWrap => 'No wrap';

  @override
  String get bouquetNoWrapLine => 'The stems tied by hand.';

  @override
  String get bouquetChooseWrap => 'Choose a wrap to go on.';

  @override
  String get bouquetNoCard => 'No card';

  @override
  String get bouquetChooseCard => 'Choose a card to go on.';

  @override
  String get bouquetWriteMessage => 'Write your message to go on.';

  @override
  String get bouquetSkipCard => 'Skip the card';

  @override
  String get bouquetTotal => 'Bouquet total';

  @override
  String get bouquetTotalNote => 'The shop confirms the total in your cart.';

  @override
  String get bouquetSendFlowers => 'Send flowers';

  @override
  String bouquetChange(String part) {
    return 'Change $part';
  }

  @override
  String get bouquetUnavailable =>
      'Build your bouquet isn\'t available right now.';

  @override
  String get bouquetShopInstead => 'Go to the shop';

  @override
  String get bouquetInCart => 'Your bouquet is in the cart.';

  @override
  String get bouquetHeader => 'Your bouquet';

  @override
  String bouquetWrapPart(String name) {
    return 'Wrap: $name';
  }

  @override
  String bouquetCardPart(String name) {
    return 'Card: $name';
  }

  @override
  String bouquetMessage(String message) {
    return '“$message”';
  }

  @override
  String get bouquetRemove => 'Remove the bouquet';

  @override
  String get paySheetWaitingTitle => 'Finish paying in the window that opened';

  @override
  String get paySheetWaitingBody =>
      'Pay there by card, Apple Pay or Google Pay. You come back here once it\'s done.';

  @override
  String get paySheetChecking => 'Checking your payment…';

  @override
  String get paySheetPendingTitle => 'Your payment isn\'t confirmed yet';

  @override
  String get paySheetPendingBody =>
      'If you paid, it\'s confirmed within a few minutes and your order shows in your orders. Check again before paying a second time.';

  @override
  String get paySheetNotPaidTitle => 'Not paid yet';

  @override
  String get paySheetNotPaidBody =>
      'Nothing was charged for this order. You can pay now, or close and come back later.';

  @override
  String get paySheetFailedBody =>
      'The payment didn\'t go through. You can try again.';

  @override
  String get paySheetClosedTitle => 'This order is closed';

  @override
  String get paySheetClosedBody =>
      'Nothing more to pay here. Go back and check out again if you still want it.';

  @override
  String get paySheetCheckFailedTitle => 'We couldn\'t check your payment';

  @override
  String get paySheetCheckFailedBody =>
      'Check your connection and try again. If you paid, your order is safe.';

  @override
  String get paySheetCheckAgain => 'Check payment';

  @override
  String get paySheetOpenAgain => 'Open the payment page';

  @override
  String get sizeGuide => 'Size guide';

  @override
  String sizeChartIn(String unit) {
    return 'Size chart ($unit)';
  }

  @override
  String get completeTheLook => 'Complete the look';

  @override
  String exchangeWithin(int days) {
    String _temp0 = intl.Intl.pluralLogic(
      days,
      locale: localeName,
      other: 'Exchange or return within $days days',
      one: 'Exchange or return within a day',
    );
    return '$_temp0';
  }

  @override
  String optionSoldOut(String option) {
    return '$option, out of stock';
  }

  @override
  String categoryAllOf(String name) {
    return 'All $name';
  }

  @override
  String categoryMenuRow(String name, String count) {
    return '$name, $count';
  }

  @override
  String get specsTitle => 'Specifications';

  @override
  String get specsAll => 'All specifications';

  @override
  String get specsFewer => 'Fewer specifications';

  @override
  String get compareAdd => 'Compare';

  @override
  String get compareAdded => 'In compare';

  @override
  String compareOpen(int count) {
    return 'Compare ($count)';
  }

  @override
  String get compareTitle => 'Compare';

  @override
  String get compareFull => 'You can compare up to 3 products';

  @override
  String get compareRemove => 'Remove from compare';

  @override
  String get compareEmpty =>
      'Add two or three products to compare them side by side.';

  @override
  String get compareSpec => 'Specification';

  @override
  String get accessoriesTitle => 'Goes with it';

  @override
  String accessoriesAdd(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Add $count items to the cart',
      one: 'Add 1 item to the cart',
    );
    return '$_temp0';
  }

  @override
  String get installmentsSoon => 'Installments coming soon';

  @override
  String get tradeInTitle => 'What is your old device worth?';

  @override
  String get tradeInLine =>
      'Pick your device and its condition to see its value in seconds.';

  @override
  String tradeInUpTo(String amount) {
    return 'Up to $amount';
  }

  @override
  String get tradeInCheck => 'Check its value';

  @override
  String get tradeInModel => 'Your device';

  @override
  String get tradeInStorage => 'Storage';

  @override
  String get tradeInCondition => 'Condition';

  @override
  String get tradeInGradeLikeNew => 'Like new';

  @override
  String get tradeInGradeGood => 'Good';

  @override
  String get tradeInGradeFair => 'Fair';

  @override
  String get tradeInGradeBroken => 'Broken screen';

  @override
  String get tradeInEstimate => 'Estimated value';

  @override
  String get tradeInStart => 'Start trade-in';

  @override
  String get tradeInFinal =>
      'The final value is set once the shop checks the device.';

  @override
  String get tradeInContact => 'How can the shop reach you?';

  @override
  String get tradeInName => 'Your name';

  @override
  String get tradeInPhone => 'Mobile number';

  @override
  String get tradeInNote => 'Anything to add (optional)';

  @override
  String get tradeInSend => 'Send request';

  @override
  String get tradeInSent => 'We received your request';

  @override
  String tradeInSentLine(String model, String estimate) {
    return 'The shop will call you about your $model ($estimate).';
  }

  @override
  String get pcBuilderTitle => 'Build your PC';

  @override
  String get pcBuilderLine =>
      'Choose each part; we check that they fit together.';

  @override
  String get pcBuilderStart => 'Start building';

  @override
  String pcBuilderStep(int step, int count) {
    return 'Step $step of $count';
  }

  @override
  String get pcBuilderSkip => 'Skip this part';

  @override
  String get pcBuilderNext => 'Next part';

  @override
  String get pcBuilderReview => 'Review the build';

  @override
  String get pcBuilderTotal => 'Build total';

  @override
  String pcBuilderWatts(int watts) {
    return 'Needs $watts W';
  }

  @override
  String get pcBuilderAddAll => 'Add the build to the cart';

  @override
  String get pcBuilderAdded => 'The build is in your cart';

  @override
  String get pcBuilderFits => 'Every part fits';

  @override
  String get pcBuilderEmpty => 'No parts here yet';

  @override
  String get pcBuilderOptional => 'Optional';

  @override
  String get pcPartCpu => 'Processor';

  @override
  String get pcPartBoard => 'Motherboard';

  @override
  String get pcPartRam => 'Memory';

  @override
  String get pcPartGpu => 'Graphics card';

  @override
  String get pcPartStorage => 'Storage';

  @override
  String get pcPartCooler => 'Cooler';

  @override
  String get pcPartPsu => 'Power supply';

  @override
  String get pcPartCase => 'Case';

  @override
  String pcIssueSocket(String part) {
    return 'Doesn\'t fit the socket of the $part';
  }

  @override
  String pcIssueMemory(String part) {
    return 'Not the memory type the $part takes';
  }

  @override
  String pcIssuePower(int watts) {
    return 'Too little power for this build ($watts W)';
  }

  @override
  String pcIssueSize(String part) {
    return 'Too small for the $part';
  }

  @override
  String get specFilterEmpty => 'Nothing matches this yet';

  @override
  String get appointmentStatusApproved => 'Approved';

  @override
  String get appointmentStatusPending => 'Pending';

  @override
  String get appointmentStatusCancelled => 'Cancelled';

  @override
  String get appointmentStatusRejected => 'Rejected';

  @override
  String get appointmentStatusNoShow => 'No-show';

  @override
  String get appointmentStatusCompleted => 'Completed';

  @override
  String get propertyTypeApartment => 'Apartment';

  @override
  String get propertyTypeVilla => 'Villa';

  @override
  String get propertyTypeHouse => 'House';

  @override
  String get propertyTypeTownhouse => 'Townhouse';

  @override
  String get propertyTypeDuplex => 'Duplex';

  @override
  String get propertyTypePenthouse => 'Penthouse';

  @override
  String get propertyTypeStudio => 'Studio';

  @override
  String get propertyTypeChalet => 'Chalet';

  @override
  String get propertyTypeLand => 'Land';

  @override
  String get propertyTypeOffice => 'Office';

  @override
  String get propertyTypeShop => 'Shop';

  @override
  String get propertyTypeWarehouse => 'Warehouse';

  @override
  String get propertyTypeBuilding => 'Building';

  @override
  String get travelPower => 'Power outlet';

  @override
  String get travelEntertainment => 'Entertainment';

  @override
  String get travelLounge => 'Lounge';

  @override
  String get travelSeatsNotLoaded => 'The seats didn\'t load.';

  @override
  String get travelSeatsCantChange =>
      'This flight\'s seats can\'t be changed in the app.';

  @override
  String get servicesNoneInCategory => 'No services in this category yet';

  @override
  String get servicesNoneInCategoryText =>
      'Choose another category, or see every service.';

  @override
  String get servicesSeeAll => 'See all services';

  @override
  String get travelNoPaymentYet =>
      'This can\'t be paid in the app yet. Choose a stay you pay at the hotel, or contact us.';

  @override
  String get productDetailsTitle => 'Details';

  @override
  String get productInfoIngredients => 'Ingredients';

  @override
  String get productInfoHowToUse => 'How to use';

  @override
  String get productInfoSafety => 'Safety';

  @override
  String get productInfoMaterials => 'Materials';

  @override
  String get productInfoCare => 'Care';

  @override
  String get productInfoInTheBox => 'In the box';

  @override
  String get productBadgeGenuine => 'Genuine product';

  @override
  String get productBadgeSafetyTested => 'Safety tested';

  @override
  String get productBadgeOrganic => 'Organic';

  @override
  String get productBadgeHandmade => 'Handmade';

  @override
  String get productBadgeCrueltyFree => 'Not tested on animals';

  @override
  String get productBadgeGiftWrap => 'Gift wrapping available';

  @override
  String productExpiry(String date) {
    return 'Best before $date';
  }

  @override
  String productAgeMonths(int from, int to) {
    return 'Ages $from–$to months';
  }

  @override
  String productAgeYears(int from, int to) {
    String _temp0 = intl.Intl.pluralLogic(
      to,
      locale: localeName,
      other: 'Ages $from–$to years',
      one: 'Ages $from–$to year',
    );
    return '$_temp0';
  }

  @override
  String productAgeMixed(int from, int to) {
    String _temp0 = intl.Intl.pluralLogic(
      to,
      locale: localeName,
      other: 'Ages $from months to $to years',
      one: 'Ages $from months to $to year',
    );
    return '$_temp0';
  }

  @override
  String productAgePlusMonths(int from) {
    String _temp0 = intl.Intl.pluralLogic(
      from,
      locale: localeName,
      other: 'Ages $from months and up',
      one: 'Ages 1 month and up',
    );
    return '$_temp0';
  }

  @override
  String productAgePlusYears(int from) {
    String _temp0 = intl.Intl.pluralLogic(
      from,
      locale: localeName,
      other: 'Ages $from years and up',
      one: 'Ages 1 year and up',
    );
    return '$_temp0';
  }

  @override
  String quizStep(int n, int total) {
    return 'Question $n of $total';
  }

  @override
  String get quizAgain => 'Start again';

  @override
  String get quizResultTitle => 'Your result';

  @override
  String sizeFinderFits(String size) {
    return 'The size that fits: $size';
  }

  @override
  String swatchChosen(String name) {
    return '$name, chosen';
  }

  @override
  String get productDimensions => 'Dimensions';

  @override
  String get productMadeToOrder => 'Made to order';

  @override
  String get deliverySlotsKept =>
      'We\'ll keep this day and time for your checkout.';

  @override
  String get deliverySlotsAssembly => 'The team assembles it on the day.';

  @override
  String get deliverySlotsNone => 'No delivery days are open right now.';

  @override
  String get saveToWishlist => 'Save to wishlist';

  @override
  String get wishlistOnPhone =>
      'Your hearts are kept on this phone. Sign in to keep them on all your phones.';

  @override
  String get wishlistFailed => 'Your wishlist couldn\'t be changed. Try again.';

  @override
  String get reviewAddPhotos => 'Add photos';

  @override
  String reviewPhotosCount(int count, int max) {
    return '$count of $max photos';
  }

  @override
  String get reviewPhotoRemove => 'Remove this photo';

  @override
  String reviewPhotoTooBig(String size) {
    return 'This photo is too big. Choose one up to $size.';
  }

  @override
  String get reviewPhotoType => 'Choose a photo (JPEG, PNG or WebP).';

  @override
  String get reviewOnlyBuyers =>
      'Customers who bought this product can review it.';

  @override
  String reviewsSeeAll(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'See all $count reviews',
      one: 'See the review',
    );
    return '$_temp0';
  }

  @override
  String get reviewPhotosTitle => 'Photos from customers';

  @override
  String reviewPhotoOf(int n) {
    return 'Customer photo $n';
  }

  @override
  String get notifyMeBack => 'Notify me when it\'s back';

  @override
  String get notifyMeWaiting => 'We\'ll tell you when it\'s back';

  @override
  String get notifyMeStop => 'Don\'t notify me';

  @override
  String get notifyMeSaved =>
      'Done. You\'ll get a notification when it\'s back in stock.';

  @override
  String get notifyMeSignIn => 'Sign in to be told when it\'s back.';

  @override
  String get filterPrice => 'Price';

  @override
  String get filterBrand => 'Brand';

  @override
  String filterPriceRange(String min, String max) {
    return '$min to $max';
  }

  @override
  String get filterOpen => 'Filter the products';

  @override
  String get productBuyNow => 'Buy now';

  @override
  String productPriceFrom(String price) {
    return 'From $price';
  }

  @override
  String get productDeliveryReturns => 'Delivery & returns';

  @override
  String get communityTabFeed => 'Community';

  @override
  String get communityTabQuestions => 'Q&A';

  @override
  String get communityTabGroups => 'Groups';

  @override
  String get communityTabMessages => 'Messages';

  @override
  String get communityTabProfile => 'Profile';

  @override
  String get communityFeedEmpty => 'No posts yet';

  @override
  String get communityQuestionsEmpty => 'No questions yet';

  @override
  String get communityGroupsEmpty => 'No groups yet';

  @override
  String get communityMessagesEmpty => 'No messages yet';

  @override
  String get communityPrivate => 'Private';

  @override
  String get communityJoin => 'Join';

  @override
  String get communityJoined => 'Joined';

  @override
  String get communityAccepted => 'Accepted answer';

  @override
  String get communityUnread => 'Unread';

  @override
  String get communityAnswerHint => 'Write an answer';

  @override
  String get communityMessageHint => 'Write a message';

  @override
  String get communitySend => 'Send';

  @override
  String get communitySignInTitle => 'Sign in to take part';

  @override
  String get communitySignInMessage =>
      'Your profile and messages are here once you sign in.';

  @override
  String get communityAccount => 'Account and settings';

  @override
  String get noNotificationsMessageCommunity =>
      'Replies, answers, messages and news from the community will show up here.';

  @override
  String communityAnswers(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count answers',
      one: '1 answer',
      zero: 'No answers',
    );
    return '$_temp0';
  }

  @override
  String communityComments(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count comments',
      one: '1 comment',
      zero: 'No comments',
    );
    return '$_temp0';
  }

  @override
  String communityMembers(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count members',
      one: '1 member',
    );
    return '$_temp0';
  }

  @override
  String learningNextShort(String title) {
    return 'Next · $title';
  }

  @override
  String learningDoneOf(int done, int total) {
    return '$done of $total done';
  }

  @override
  String get learningResumeShort => 'Resume';

  @override
  String mastheadMorning(String name) {
    return 'Good morning, $name';
  }

  @override
  String mastheadAfternoon(String name) {
    return 'Good afternoon, $name';
  }

  @override
  String mastheadEvening(String name) {
    return 'Good evening, $name';
  }

  @override
  String get mastheadWelcome => 'Welcome';

  @override
  String get bandShow => 'Show';

  @override
  String get bandHide => 'Hide';

  @override
  String get bandForgot => 'Forgot password?';

  @override
  String get bandCreate => 'Create account';

  @override
  String get sheetSearch => 'Search courses';

  @override
  String get sheetMostChosen => 'Most chosen';

  @override
  String get ledgerCertificates => 'Certificates';

  @override
  String get ledgerInThisLesson => 'In this lesson';

  @override
  String get ledgerMarkDone => 'Mark as done';

  @override
  String get notesNew => 'New';

  @override
  String get notesEarlier => 'Earlier';

  @override
  String get settingsAuto => 'Auto';

  @override
  String get searchRecent => 'Recent';

  @override
  String get searchTry => 'Try';

  @override
  String get searchClear => 'Clear search';

  @override
  String get searchNothing => 'Nothing found';

  @override
  String get searchNothingLine => 'Try another word, or a subject below.';

  @override
  String searchResults(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count courses',
      one: '1 course',
    );
    return '$_temp0';
  }

  @override
  String get signInAsReviewer => 'Sign in as reviewer';

  @override
  String get showroomTabCars => 'Cars';

  @override
  String get showroomTabRent => 'Rent a car';

  @override
  String get showroomTabBookings => 'Bookings';

  @override
  String get showroomRentTitle => 'Cars for rent';

  @override
  String get showroomSellYourCar => 'Sell your car';

  @override
  String get showroomSearchHint => 'Search make or model';

  @override
  String get showroomLoadingCars => 'Loading cars';

  @override
  String get showroomNoCarsTitle => 'No cars match';

  @override
  String get showroomNoCarsMessage => 'Try fewer filters or another search.';

  @override
  String get showroomMake => 'Make';

  @override
  String get showroomModel => 'Model';

  @override
  String get showroomBody => 'Body type';

  @override
  String get showroomFuel => 'Fuel';

  @override
  String get showroomTransmission => 'Gearbox';

  @override
  String get showroomYear => 'Year';

  @override
  String get showroomDailyRange => 'Price a day';

  @override
  String get showroomMileageUpTo => 'Mileage up to';

  @override
  String get showroomKmUnit => 'km';

  @override
  String get showroomSortYear => 'Newest model year';

  @override
  String get showroomSortMileage => 'Lowest mileage';

  @override
  String get showroomBodySedan => 'Sedan';

  @override
  String get showroomBodySuv => 'SUV';

  @override
  String get showroomBodyHatchback => 'Hatchback';

  @override
  String get showroomBodyCoupe => 'Coupé';

  @override
  String get showroomBodyConvertible => 'Convertible';

  @override
  String get showroomBodyPickup => 'Pickup';

  @override
  String get showroomBodyVan => 'Van';

  @override
  String get showroomBodyWagon => 'Estate';

  @override
  String get showroomBodyMinivan => 'Minivan';

  @override
  String get showroomBodySports => 'Sports car';

  @override
  String get showroomBodyClassic => 'Classic';

  @override
  String get showroomFuelPetrol => 'Petrol';

  @override
  String get showroomFuelDiesel => 'Diesel';

  @override
  String get showroomFuelHybrid => 'Hybrid';

  @override
  String get showroomFuelPluginHybrid => 'Plug-in hybrid';

  @override
  String get showroomFuelElectric => 'Electric';

  @override
  String get showroomFuelLpg => 'LPG';

  @override
  String get showroomAutomatic => 'Automatic';

  @override
  String get showroomManual => 'Manual';

  @override
  String get showroomDriveFwd => 'Front-wheel drive';

  @override
  String get showroomDriveRwd => 'Rear-wheel drive';

  @override
  String get showroomDriveAwd => 'All-wheel drive';

  @override
  String get showroomForRent => 'For rent';

  @override
  String get showroomUsed => 'Used';

  @override
  String get showroomNew => 'New';

  @override
  String get showroomReserved => 'Reserved';

  @override
  String get showroomSold => 'Sold';

  @override
  String get showroomRented => 'Rented out';

  @override
  String showroomKm(String number) {
    return '$number km';
  }

  @override
  String get showroomPriceOnRequest => 'Price on request';

  @override
  String showroomPerDay(String price) {
    return '$price a day';
  }

  @override
  String showroomPerWeek(String price) {
    return '$price a week';
  }

  @override
  String get showroomNegotiable => 'Negotiable';

  @override
  String get showroomFeatured => 'Featured';

  @override
  String get showroomSave => 'Save car';

  @override
  String get showroomUnsave => 'Remove from saved';

  @override
  String get showroomLoadingCar => 'Loading the car';

  @override
  String showroomStockNumber(String reference) {
    return 'Stock no. $reference';
  }

  @override
  String get showroomSpecs => 'Specifications';

  @override
  String get showroomMileage => 'Mileage';

  @override
  String get showroomDrive => 'Drive';

  @override
  String get showroomEngine => 'Engine';

  @override
  String get showroomPower => 'Power';

  @override
  String showroomHorsepower(int power) {
    return '$power hp';
  }

  @override
  String get showroomSeats => 'Seats';

  @override
  String get showroomDoors => 'Doors';

  @override
  String get showroomColour => 'Colour';

  @override
  String get showroomWarranty => 'Warranty';

  @override
  String showroomMonths(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count months',
      one: '1 month',
    );
    return '$_temp0';
  }

  @override
  String get showroomFeatures => 'Features';

  @override
  String get showroomInspection => 'Inspection';

  @override
  String showroomScore(int score) {
    return '$score of 100';
  }

  @override
  String showroomInspectedOn(String date) {
    return 'Inspected on $date';
  }

  @override
  String get showroomSimilar => 'Similar cars';

  @override
  String get showroomRentByCall => 'Call the showroom to rent this car.';

  @override
  String get showroomRentThis => 'Rent this car';

  @override
  String get showroomBookTestDrive => 'Book a test drive';

  @override
  String get showroomAsk => 'Ask';

  @override
  String get showroomFinanceTitle => 'Monthly payments';

  @override
  String showroomPerMonth(String price) {
    return '$price a month';
  }

  @override
  String showroomFinanceLine(String down, String percent, String rate) {
    return '$down down ($percent%), $rate% a year';
  }

  @override
  String get showroomFinanceNote =>
      'An estimate, not a finance offer. The showroom confirms the terms.';

  @override
  String get showroomVisit => 'Visit the showroom';

  @override
  String showroomHours(String opens, String closes) {
    return 'Open $opens to $closes';
  }

  @override
  String showroomClosedOn(String days) {
    return 'Closed on $days';
  }

  @override
  String get showroomAskTitle => 'Ask the showroom';

  @override
  String get showroomKindQuestion => 'Question';

  @override
  String get showroomKindQuote => 'Price quote';

  @override
  String get showroomKindCallBack => 'Call me back';

  @override
  String showroomInquiryTemplate(String car) {
    return 'Hello, I\'m interested in the $car. Is it still available?';
  }

  @override
  String get showroomWriteQuestion => 'Write your question.';

  @override
  String get showroomInquirySent => 'Sent. The showroom will get back to you.';

  @override
  String get showroomYourPhone => 'Your phone';

  @override
  String get showroomPhoneHelp => 'So the showroom can call you.';

  @override
  String get showroomYourDetails => 'Your details';

  @override
  String get showroomNoteHint => 'Note for the showroom (optional)';

  @override
  String get showroomRentOff => 'Renting isn\'t offered';

  @override
  String get showroomRentOffMessage =>
      'This showroom doesn\'t rent cars in the app.';

  @override
  String get showroomNotBookable => 'Can\'t be rented in the app right now';

  @override
  String get showroomNotBookableMessage =>
      'Call the showroom to ask about renting it.';

  @override
  String get showroomLoadingDays => 'Loading free days';

  @override
  String get showroomChooseDays => 'Choose your days';

  @override
  String get showroomTapPickup => 'Tap the pick-up day, then the return day.';

  @override
  String get showroomTapReturn => 'Now tap the return day.';

  @override
  String get showroomClosedThatDay => 'The showroom is closed that day.';

  @override
  String get showroomDaysTaken =>
      'The car is taken on some of those days. Please choose others.';

  @override
  String showroomDaysRule(int min, int max) {
    return 'Rent it for $min to $max days.';
  }

  @override
  String get showroomPickupDay => 'Pick-up';

  @override
  String get showroomReturnDay => 'Return';

  @override
  String get showroomTaken => 'Taken';

  @override
  String get showroomClosed => 'Closed';

  @override
  String get showroomEarlierMonth => 'Previous month';

  @override
  String get showroomLaterMonth => 'Next month';

  @override
  String showroomDaysCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count days',
      one: '1 day',
    );
    return '$_temp0';
  }

  @override
  String get showroomPickupTime => 'Pick-up time';

  @override
  String get showroomDeliveryTime => 'Delivery time';

  @override
  String get showroomNoTimesToday =>
      'No pick-up times left today. Please choose another day.';

  @override
  String get showroomExtras => 'Extras';

  @override
  String get showroomInsurance => 'Insurance';

  @override
  String get showroomDelivery => 'Bring the car to me';

  @override
  String get showroomFree => 'Free';

  @override
  String get showroomDeliveryAddress => 'Address to bring it to';

  @override
  String get showroomWriteAddress => 'Write the address to bring the car to.';

  @override
  String showroomRentAndPay(String amount) {
    return 'Rent and pay $amount';
  }

  @override
  String get showroomRentNow => 'Rent now';

  @override
  String get showroomRentalBooked => 'Your rental is booked.';

  @override
  String get showroomPaidMessage => 'Thank you. Your payment went through.';

  @override
  String get showroomNotPaidMessage =>
      'Not paid yet. Pay before the hold ends to keep the car.';

  @override
  String get showroomPriceTitle => 'Price';

  @override
  String get showroomRentLabel => 'Rent';

  @override
  String get showroomTotal => 'Total';

  @override
  String get showroomPayInApp => 'Paid in the app';

  @override
  String get showroomDepositNow => 'Deposit paid in the app';

  @override
  String get showroomAtPickup => 'At pick-up';

  @override
  String get showroomSecurityDeposit => 'Security deposit';

  @override
  String showroomSecurityOnline(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other:
          'Paid now in the app and given back within $count days of the return.',
      one: 'Paid now in the app and given back within 1 day of the return.',
      zero: 'Paid now in the app and given back at the return.',
    );
    return '$_temp0';
  }

  @override
  String showroomSecurityAtShowroom(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other:
          'Paid at the showroom at pick-up and given back within $count days of the return.',
      one: 'Paid at the showroom at pick-up and given back within 1 day of the return.',
      zero: 'Paid at the showroom at pick-up and given back at the return.',
    );
    return '$_temp0';
  }

  @override
  String get showroomDueNow => 'Due now';

  @override
  String showroomCancelHours(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Free cancellation up to $count hours before pick-up.',
      one: 'Free cancellation up to 1 hour before pick-up.',
    );
    return '$_temp0';
  }

  @override
  String get showroomRentalTerms => 'Rental terms';

  @override
  String get showroomRentalTitle => 'Rental';

  @override
  String get showroomLoadingRental => 'Loading the rental';

  @override
  String showroomReference(String reference) {
    return 'Booking $reference';
  }

  @override
  String showroomPayBy(String time) {
    return 'Pay by $time to keep the car.';
  }

  @override
  String showroomPayAmount(String amount) {
    return 'Pay $amount';
  }

  @override
  String get showroomCancelRental => 'Cancel rental';

  @override
  String get showroomCancelRentalTitle => 'Cancel this rental?';

  @override
  String get showroomCancelRentalMessage =>
      'The car will be free for others again.';

  @override
  String get showroomCancelPaidMessage =>
      'Any refund follows the showroom\'s cancellation terms.';

  @override
  String get showroomRentalCancelled => 'Rental cancelled.';

  @override
  String get showroomCancelledByYou => 'You cancelled this rental.';

  @override
  String get showroomCancelledUnpaid =>
      'Cancelled because it wasn\'t paid in time.';

  @override
  String get showroomCancelledByShowroom =>
      'The showroom cancelled this rental.';

  @override
  String get showroomYourDays => 'Your days';

  @override
  String get showroomBroughtOn => 'Brought to you';

  @override
  String get showroomBroughtTo => 'Address';

  @override
  String showroomDayAt(String day, String time) {
    return '$day at $time';
  }

  @override
  String get showroomIncluded => 'Included';

  @override
  String get showroomPayment => 'Payment';

  @override
  String get showroomState => 'State';

  @override
  String get showroomRefund => 'Refund';

  @override
  String get showroomWhereToPickUp => 'Where to pick it up';

  @override
  String get showroomBringLicence =>
      'Bring your driving licence and ID when you pick up the car.';

  @override
  String get showroomAwaitingPayment => 'Waiting for payment';

  @override
  String get showroomConfirmed => 'Confirmed';

  @override
  String get showroomPickedUp => 'Picked up';

  @override
  String get showroomReturned => 'Returned';

  @override
  String get showroomCancelled => 'Cancelled';

  @override
  String get showroomUnpaid => 'Not paid';

  @override
  String get showroomDepositPaid => 'Deposit paid';

  @override
  String get showroomPaid => 'Paid';

  @override
  String get showroomRefundDue => 'Refund on its way';

  @override
  String get showroomRefunded => 'Refunded';

  @override
  String get showroomSecurityDue => 'To pay';

  @override
  String get showroomSecurityHeld => 'Held by the showroom';

  @override
  String get showroomSecurityReturnDue => 'Being given back';

  @override
  String get showroomSecurityReturned => 'Given back';

  @override
  String get showroomTestDrivesOff => 'Test drives aren\'t offered';

  @override
  String showroomTestDriveIntro(int minutes) {
    return 'A drive of about $minutes minutes with the showroom\'s team. Choose a day and a time, and the showroom confirms it.';
  }

  @override
  String get showroomChooseDay => 'Day';

  @override
  String get showroomChooseTime => 'Choose a time';

  @override
  String get showroomNoTimesThatDay =>
      'No free times that day. Please choose another day.';

  @override
  String showroomBookAt(String day, String time) {
    return 'Book $day at $time';
  }

  @override
  String get showroomTestDriveBooked =>
      'Test drive requested. The showroom will confirm it.';

  @override
  String get showroomTestDrive => 'Test drive';

  @override
  String get showroomDetails => 'Details';

  @override
  String get showroomHowLong => 'How long';

  @override
  String showroomMinutes(int minutes) {
    return '$minutes min';
  }

  @override
  String get showroomTheirReply => 'The showroom\'s reply';

  @override
  String get showroomCancelTestDrive => 'Cancel test drive';

  @override
  String get showroomCancelTestDriveTitle => 'Cancel this test drive?';

  @override
  String get showroomCancelTestDriveMessage => 'The showroom will be told.';

  @override
  String get showroomTestDriveCancelled => 'Test drive cancelled.';

  @override
  String get showroomRentals => 'Rentals';

  @override
  String get showroomTestDrives => 'Test drives';

  @override
  String get showroomCarsOffered => 'Cars offered';

  @override
  String get showroomInquiries => 'Inquiries';

  @override
  String get showroomSignInTitle => 'Sign in to see your bookings';

  @override
  String get showroomSignInMessage =>
      'Your rentals, test drives, cars offered and inquiries are kept here.';

  @override
  String get showroomNothingHere => 'Nothing to show here';

  @override
  String get showroomNoRentals => 'No rentals yet';

  @override
  String get showroomNoRentalsMessage => 'Cars you rent show here.';

  @override
  String get showroomSeeCarsForRent => 'See cars for rent';

  @override
  String showroomDayToDay(String from, String to) {
    return '$from to $to';
  }

  @override
  String get showroomNoTestDrives => 'No test drives yet';

  @override
  String get showroomNoTestDrivesMessage => 'Book one from a car\'s page.';

  @override
  String get showroomOfferAnother => 'Offer another car';

  @override
  String get showroomNoCarsOffered => 'No cars offered yet';

  @override
  String get showroomNoCarsOfferedMessage =>
      'Offer your car and the showroom makes you an offer.';

  @override
  String showroomOfferOf(String amount) {
    return 'Offer: $amount';
  }

  @override
  String get showroomAskShowroom => 'Ask the showroom a question';

  @override
  String get showroomNoInquiries => 'No inquiries yet';

  @override
  String get showroomNoInquiriesMessage =>
      'Questions you ask the showroom show here with its answers.';

  @override
  String get showroomCarOffered => 'Car offered';

  @override
  String get showroomTheirOffer => 'The showroom\'s offer';

  @override
  String get showroomWhatYouSent => 'What you sent';

  @override
  String get showroomTrim => 'Trim';

  @override
  String get showroomAskingPrice => 'Asking price';

  @override
  String get showroomPhotos => 'Photos';

  @override
  String get showroomInquiry => 'Inquiry';

  @override
  String get showroomYouAsked => 'You asked';

  @override
  String get showroomNoReplyYet =>
      'No reply yet. The showroom will answer soon.';

  @override
  String get showroomRequested => 'Waiting for the showroom';

  @override
  String get showroomCompleted => 'Done';

  @override
  String get showroomReceived => 'Received';

  @override
  String get showroomContacted => 'In touch';

  @override
  String get showroomOfferMade => 'Offer made';

  @override
  String get showroomBought => 'Bought by the showroom';

  @override
  String get showroomDeclined => 'Declined';

  @override
  String get showroomWaitingReply => 'Waiting for a reply';

  @override
  String get showroomAnswered => 'Answered';

  @override
  String get showroomClosedInquiry => 'Closed';

  @override
  String get showroomSellOff => 'Selling your car isn\'t offered';

  @override
  String get showroomSellSignIn => 'Sign in to offer your car to the showroom.';

  @override
  String get showroomSellIntro =>
      'Tell us about your car and add photos. The showroom looks at it and makes you an offer.';

  @override
  String get showroomYourCar => 'Your car';

  @override
  String get showroomRequired => 'Required';

  @override
  String showroomYearRule(int year) {
    return 'A year from 1950 to $year';
  }

  @override
  String get showroomMileageKm => 'Mileage (km)';

  @override
  String get showroomTrimOptional => 'Trim (optional)';

  @override
  String get showroomColourOptional => 'Colour (optional)';

  @override
  String showroomPhotosCount(int count, int max) {
    return 'Photos ($count of $max)';
  }

  @override
  String get showroomAddPhoto => 'Add a photo';

  @override
  String get showroomRemovePhoto => 'Remove photo';

  @override
  String get showroomPhotoType =>
      'Choose a JPEG, PNG or WebP photo up to 8 MB.';

  @override
  String get showroomPriceAndContact => 'Price and contact';

  @override
  String showroomAskingOptional(String currency) {
    return 'Your price in $currency (optional)';
  }

  @override
  String get showroomAskingHelp =>
      'Leave it empty to get the showroom\'s offer.';

  @override
  String get showroomNotesOptional => 'Anything else about the car (optional)';

  @override
  String showroomSendingPhotos(int index, int total) {
    return 'Sending photo $index of $total';
  }

  @override
  String get showroomSendOffer => 'Send to the showroom';

  @override
  String get showroomOfferSent =>
      'Sent. The showroom will get back to you with an offer.';

  @override
  String get showroomSavedSignIn => 'Sign in to save cars';

  @override
  String get showroomSavedSignInMessage =>
      'Saved cars stay on all your devices.';

  @override
  String get showroomNoSaved => 'No saved cars yet';

  @override
  String get showroomNoSavedMessage =>
      'Tap the heart on a car to keep it here.';

  @override
  String get showroomBrowseCars => 'Browse cars';

  @override
  String get noNotificationsMessageShowroom =>
      'News about your rentals, test drives and offers will show here.';

  @override
  String get showroomNotFound =>
      'We couldn\'t find this. It may have been removed.';

  @override
  String get boutiquesTitle => 'Boutiques';

  @override
  String get boutiquesLoading => 'Loading boutiques';

  @override
  String get boutiquesEmptyTitle => 'No boutiques yet';

  @override
  String get boutiquesEmptyMessage => 'The store\'s boutiques will show here.';

  @override
  String boutiqueProductCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count products',
      one: '1 product',
      zero: 'No products',
    );
    return '$_temp0';
  }

  @override
  String boutiqueFrom(String name) {
    return 'From $name';
  }

  @override
  String boutiqueOpen(String name) {
    return 'Open $name';
  }

  @override
  String get boutiqueNoProductsTitle => 'No products here yet';

  @override
  String get boutiqueNoProductsMessage =>
      'This boutique hasn\'t added products yet. Check back soon.';

  @override
  String boutiqueSubtotal(String name, String amount) {
    return '$name: $amount';
  }

  @override
  String offerBuyGetFree(int buy, int get) {
    return 'Buy $buy, get $get free';
  }

  @override
  String offerBuyGetPercent(int buy, int get, int percent) {
    return 'Buy $buy, get $get at $percent% off';
  }

  @override
  String offerSaving(String offer, String amount) {
    return '$offer: you save $amount';
  }

  @override
  String get wheelTitle => 'Spin the wheel';

  @override
  String get wheelBannerText => 'Win a discount code for your next order.';

  @override
  String get wheelBannerButton => 'Spin';

  @override
  String get wheelRuleOnce =>
      'One spin. Every prize is a discount code for one order.';

  @override
  String get wheelRuleDay =>
      'One spin a day. Every prize is a discount code for one order.';

  @override
  String get wheelRuleWeek =>
      'One spin a week. Every prize is a discount code for one order.';

  @override
  String get wheelSpin => 'Spin';

  @override
  String get wheelSignIn => 'Sign in to spin';

  @override
  String wheelNextSpin(String when) {
    return 'Next spin: $when';
  }

  @override
  String get wheelNoMoreSpins => 'You\'ve had your spin.';

  @override
  String wheelWon(String label) {
    return 'You won: $label';
  }

  @override
  String get wheelNoPrizeTitle => 'No prize this time';

  @override
  String get wheelNoPrizeMessage => 'Thanks for playing.';

  @override
  String wheelPercentOff(int percent) {
    return '$percent% off your order';
  }

  @override
  String wheelAmountOff(String amount) {
    return '$amount off your order';
  }

  @override
  String wheelMinOrder(String amount) {
    return 'On orders of $amount or more';
  }

  @override
  String get wheelYourCode => 'Your code';

  @override
  String wheelCodeUntil(String date) {
    return 'For one order, until $date';
  }

  @override
  String get wheelCodeExpired => 'This code has expired.';

  @override
  String get wheelCopy => 'Copy';

  @override
  String get wheelCopied => 'Code copied';

  @override
  String get wheelUseInCart => 'Use in cart';

  @override
  String get wheelClosedTitle => 'The wheel is resting';

  @override
  String get wheelClosedMessage =>
      'There\'s no wheel to spin right now. Check back soon.';

  @override
  String get wheelLastPrize => 'Your latest prize';

  @override
  String wheelSemantics(String labels) {
    return 'Prize wheel: $labels';
  }

  @override
  String get groupBuyTitle => 'Buy together';

  @override
  String groupPricePill(String price) {
    return 'Group price $price';
  }

  @override
  String groupUsualPrice(String price) {
    return 'Usual price $price';
  }

  @override
  String groupJoinedOf(int members, int size) {
    return '$members of $size joined';
  }

  @override
  String groupPlacesLeft(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count more to go',
      one: '1 more to go',
    );
    return '$_temp0';
  }

  @override
  String groupEndsIn(String time) {
    return 'Ends in $time';
  }

  @override
  String groupStartHint(int size) {
    return 'Start the group. When $size people join, each one gets this price.';
  }

  @override
  String get groupHowItWorks =>
      'Joining is free. When the group is full, you get an order at this price to pay within 24 hours. If it doesn\'t fill in time, nothing is charged.';

  @override
  String get groupJoin => 'Join the group';

  @override
  String get groupSignInToJoin => 'Sign in to join';

  @override
  String groupYouAreIn(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'You\'re in the group with $count items',
      one: 'You\'re in the group with 1 item',
    );
    return '$_temp0';
  }

  @override
  String get groupLeave => 'Leave the group';

  @override
  String get groupJoinedMessage =>
      'You\'re in! We\'ll tell you when the group is full.';

  @override
  String get groupLeftMessage => 'You left the group.';

  @override
  String get groupCompleteMessage =>
      'The group is full! Pay your order within 24 hours.';

  @override
  String get groupInvite => 'Invite friends';

  @override
  String get myGroups => 'My groups';

  @override
  String get myGroupsEmptyTitle => 'No groups yet';

  @override
  String get myGroupsEmptyMessage =>
      'Join a group on a product with a group price, and it shows here.';

  @override
  String get groupStatusOpen => 'Open';

  @override
  String get groupStatusComplete => 'Complete';

  @override
  String get groupStatusFailed => 'Didn\'t complete';

  @override
  String groupPay(String amount) {
    return 'Pay $amount';
  }

  @override
  String groupPayBy(String when) {
    return 'Pay by $when';
  }

  @override
  String groupPaid(String number) {
    return 'Paid · order $number';
  }

  @override
  String groupAwaitingPayment(String number) {
    return 'Order $number: waiting for the shop to confirm your payment.';
  }

  @override
  String get groupPayEnded => 'The time to pay has ended.';

  @override
  String get groupOrderCancelled =>
      'Not paid within 24 hours, so the order was cancelled.';

  @override
  String get groupSoldOut =>
      'It sold out before your order was made. You weren\'t charged.';

  @override
  String get groupUnavailable =>
      'It isn\'t available any more, so no order was made. You weren\'t charged.';

  @override
  String get groupFailedNote =>
      'Not enough people joined in time. You weren\'t charged.';

  @override
  String get groupPaidMessage => 'Paid. Thank you!';

  @override
  String get groupNotPaidMessage => 'Not paid yet. You can pay from My groups.';

  @override
  String groupProgressSemantics(int members, int size) {
    return 'Group: $members of $size joined';
  }

  @override
  String get groupPlaceHint => 'Your order goes here once the group is full.';

  @override
  String get shopLiveTitle => 'Live shopping';

  @override
  String get shopLiveNowBadge => 'Live now';

  @override
  String get shopLiveBannerText =>
      'Watch and shop the products as we show them.';

  @override
  String get shopLiveBannerWatch => 'Watch';

  @override
  String shopLiveBannerNext(String when) {
    return 'Next live: $when';
  }

  @override
  String get shopLiveBannerDetails => 'Details';

  @override
  String get shopLiveStartsIn => 'Starts in';

  @override
  String shopLiveStartsAt(String when) {
    return 'Starts $when';
  }

  @override
  String get shopLiveStartingSoon => 'Starting soon';

  @override
  String get shopLiveUnitDays => 'days';

  @override
  String get shopLiveUnitHours => 'hours';

  @override
  String get shopLiveUnitMinutes => 'min';

  @override
  String get shopLiveUnitSeconds => 'sec';

  @override
  String get shopLiveRemindMe => 'Remind me';

  @override
  String get shopLiveRemindSignIn => 'Sign in to be reminded';

  @override
  String get shopLiveReminded => 'We\'ll remind you';

  @override
  String get shopLiveRemindedHint =>
      'You\'ll get a notification when it starts.';

  @override
  String get shopLiveRemindOff => 'Don\'t remind me';

  @override
  String get shopLiveNowShowing => 'Now showing';

  @override
  String get shopLiveProducts => 'In this live';

  @override
  String get shopLiveEndedTitle => 'This live has ended';

  @override
  String get shopLiveEndedMessage => 'You can still shop the products from it.';

  @override
  String get shopLiveCancelledTitle => 'This live was cancelled';

  @override
  String get shopLiveCancelledMessage =>
      'It won\'t take place. You can still shop its products.';

  @override
  String shopLiveOpenOn(String platform) {
    return 'Open on $platform';
  }

  @override
  String shopLiveVideoSemantics(String title) {
    return 'The live video: $title';
  }

  @override
  String get shopLiveMissingTitle => 'This live isn\'t available';

  @override
  String get shopLiveMissingMessage =>
      'It may have been removed. Have a look at the shop instead.';

  @override
  String get roadTabNow => 'Now';

  @override
  String get roadTabJobs => 'Jobs';

  @override
  String get roadTabDays => 'My days';

  @override
  String get roadHeadingTo => 'You\'re heading to';

  @override
  String get roadPickUpFrom => 'Pick up from';

  @override
  String get roadCollectCash => 'Collect in cash';

  @override
  String get roadNothingToCollect => 'Nothing to collect';

  @override
  String get roadNewJobs => 'New jobs';

  @override
  String get roadCashToday => 'Cash today';

  @override
  String get roadDeliveredToday => 'Delivered today';

  @override
  String get roadCashCollected => 'Cash collected';

  @override
  String get roadDeliveries => 'Deliveries';

  @override
  String get roadDistance => 'Distance';

  @override
  String get roadKm => 'km';

  @override
  String get roadGoOnDuty => 'Go on duty';

  @override
  String get roadOffTitle => 'You\'re off duty';

  @override
  String get roadOffMessage =>
      'No new jobs are offered to you until you\'re back on.';

  @override
  String get roadFreeTitle => 'The road is clear';

  @override
  String get roadFreeMessage =>
      'You have no jobs right now. A new one shows here and you get a notification.';

  @override
  String get roadMine => 'With you';

  @override
  String get roadAssignedByCompany =>
      'Your company gives you the jobs. They show here as soon as it does.';

  @override
  String get roadNoneWaiting => 'No job is waiting for a courier now.';

  @override
  String get roadGoOnToSee => 'Go on duty to see the jobs waiting.';

  @override
  String get roadTake => 'Take the job';

  @override
  String get roadSlidePickedUp => 'Slide once picked up';

  @override
  String get roadSlideOnTheWay => 'Slide when you set off';

  @override
  String get roadSlideDelivered => 'Slide once delivered';

  @override
  String get roadCall => 'Call';

  @override
  String get roadDetails => 'Job details';

  @override
  String get roadStages => 'What happened so far';

  @override
  String get roadDone => 'Finished jobs';

  @override
  String get roadNoneDone =>
      'Your finished jobs show here, for the last 30 days.';

  @override
  String get roadPeriodToday => 'Today';

  @override
  String get roadPeriodWeek => '7 days';

  @override
  String get roadPeriodMonth => '30 days';

  @override
  String get roadCashNote =>
      'What customers paid you in cash, for your company. It isn\'t your pay.';

  @override
  String get roadDeliveredTitle => 'Delivered';

  @override
  String roadDeliveredCash(String amount) {
    return 'You have $amount of your company\'s cash from this job.';
  }

  @override
  String get roadNext => 'Carry on';

  @override
  String roadContactCompany(String company) {
    return 'Contact $company';
  }

  @override
  String roadMoreJobs(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count more jobs with you',
      one: '1 more job with you',
    );
    return '$_temp0';
  }

  @override
  String roadSince(String time) {
    return 'Since $time';
  }

  @override
  String get roadMarkDelivered => 'Mark as delivered now?';

  @override
  String get roadMarkDeliveredMessage =>
      'The customer is told their parcel was delivered.';

  @override
  String get roadRecenter => 'Show the whole route';

  @override
  String get roadSignInTitle => 'On the road with your companies';

  @override
  String get roadPay => 'Your pay';

  @override
  String get roadEarned => 'What you earned';

  @override
  String get roadEarnedToday => 'Earned today';

  @override
  String get roadPayNote =>
      'Your pay is counted by your company\'s rates, and your company pays it to you. The cash belongs to your company.';

  @override
  String giftSentenceName(String name) {
    return 'Flowers for $name';
  }

  @override
  String giftSentenceOccasion(String words) {
    return 'to say $words';
  }

  @override
  String giftSentenceCity(String city) {
    return 'in $city';
  }

  @override
  String giftSentenceWhen(String when) {
    return 'arriving $when';
  }

  @override
  String get giftSentenceNameHint => 'their name';

  @override
  String get giftSentenceOccasionHint => 'something kind';

  @override
  String get giftSentenceCityHint => 'their city';

  @override
  String get giftSentenceWhenHint => 'on a day you pick';

  @override
  String get giftSentenceNameTitle => 'Who are the flowers for?';

  @override
  String get giftSentenceOccasionTitle => 'What would you like to say?';

  @override
  String get giftSentenceCityTitle => 'Where are they going?';

  @override
  String get giftSentenceWhenTitle => 'When should they arrive?';

  @override
  String get giftSentenceShow => 'Show me the flowers';

  @override
  String get giftSentenceKept => 'Your answers fill in the checkout for you.';

  @override
  String get giftPhraseLove => 'I love you';

  @override
  String get giftPhraseBirthday => 'happy birthday';

  @override
  String get giftPhraseAnniversary => 'happy anniversary';

  @override
  String get giftPhraseCongratulations => 'congratulations';

  @override
  String get giftPhraseBaby => 'welcome, little one';

  @override
  String get giftPhraseGetWell => 'get well soon';

  @override
  String get giftPhraseThanks => 'thank you';

  @override
  String get giftPhraseSorry => 'I’m sorry';

  @override
  String get giftPhraseSympathy => 'I’m with you';

  @override
  String get giftPhraseEid => 'a blessed Eid';

  @override
  String get giftPhraseMothers => 'happy Mother’s Day';

  @override
  String giftCardWrites(String name) {
    return 'A card for $name';
  }

  @override
  String get giftCardSomeone => 'someone you love';

  @override
  String get giftCardUse => 'Use this card';

  @override
  String get giftCardAnother => 'Another line';

  @override
  String get giftCardKept => 'Kept for your checkout';

  @override
  String get showcaseTurnHint => 'Turn the flower: every petal is a bouquet';

  @override
  String get flowerRed => 'Red';

  @override
  String get flowerPink => 'Pink';

  @override
  String get flowerOrange => 'Orange';

  @override
  String get flowerYellow => 'Yellow';

  @override
  String get flowerWhite => 'White';

  @override
  String get flowerPurple => 'Purple';

  @override
  String get flowerBlue => 'Blue';

  @override
  String giftClock(int hours, int minutes) {
    return 'Order within $hours h $minutes min for delivery today';
  }

  @override
  String flowerStems(int count) {
    return '$count stems';
  }

  @override
  String flowerEach(String price) {
    return '$price a stem';
  }

  @override
  String get flowerShopTitle => 'All bouquets';

  @override
  String get flowerViewCards => 'Cards';

  @override
  String get flowerViewIndex => 'Index';

  @override
  String get realtyTabHome => 'Explore';

  @override
  String get realtyTabMine => 'My home';

  @override
  String get realtyProjects => 'Projects';

  @override
  String get realtyProperties => 'Properties';

  @override
  String realtyFrom(String price) {
    return 'From $price';
  }

  @override
  String get realtyAskPrice => 'Ask for the price';

  @override
  String get realtyForSale => 'For sale';

  @override
  String get realtyForRent => 'For rent';

  @override
  String get realtyReadyNow => 'Ready now';

  @override
  String realtyHandover(String date) {
    return 'Handover $date';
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
    return 'Floor $floor';
  }

  @override
  String get realtyGround => 'Ground floor';

  @override
  String realtyUnit(String code) {
    return 'Home $code';
  }

  @override
  String get realtyAvailable => 'Available';

  @override
  String get realtyReserved => 'Reserved';

  @override
  String get realtySold => 'Sold';

  @override
  String get realtySeeProject => 'Explore the project';

  @override
  String get realtyPickFloor => 'Tap a floor to see its homes';

  @override
  String get realtyModels => 'Kinds of home';

  @override
  String get realtyFeatures => 'Features';

  @override
  String get realtyAbout => 'About';

  @override
  String get realtyLocation => 'Location';

  @override
  String get realtyOpenMap => 'Open the map';

  @override
  String get realtyFloorPlan => 'Floor plan';

  @override
  String get realtyTour => 'Walk through it';

  @override
  String get realtyTourHint => 'Drag to look around';

  @override
  String get realtyVideo => 'Watch the video';

  @override
  String get realtyInstalments => 'Your instalments';

  @override
  String get realtyDown => 'Down payment';

  @override
  String realtyOverYears(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Over $count years',
      one: 'Over $count year',
    );
    return '$_temp0';
  }

  @override
  String get realtyEvery1 => 'every month';

  @override
  String get realtyEvery3 => 'every 3 months';

  @override
  String get realtyEvery6 => 'every 6 months';

  @override
  String get realtyEvery12 => 'every year';

  @override
  String get realtyPlanNote =>
      'The down payment and the instalments add up to the price.';

  @override
  String get realtyBookVisit => 'Book a visit';

  @override
  String get realtyAsk => 'Ask a question';

  @override
  String get realtyAskHint => 'What would you like to know?';

  @override
  String get realtySend => 'Send';

  @override
  String get realtyAsked => 'Sent. The office will contact you.';

  @override
  String get realtyChooseDay => 'Choose the day';

  @override
  String get realtyChooseTime => 'Choose the time';

  @override
  String get realtyNote => 'Anything we should know? (optional)';

  @override
  String get realtyVisitBooked => 'Your visit is booked';

  @override
  String get realtyVisitBookedText => 'The office will confirm it soon.';

  @override
  String get realtyNoSlots =>
      'No times are open right now. Please contact the office.';

  @override
  String get realtyCall => 'Call';

  @override
  String get realtySearchHint => 'Project, area or home number';

  @override
  String get realtyAny => 'Any';

  @override
  String get realtyBudget => 'Budget';

  @override
  String realtyUpTo(String price) {
    return 'Up to $price';
  }

  @override
  String get realtyKind => 'Type';

  @override
  String get realtyBedroomsLabel => 'Bedrooms';

  @override
  String get realtyBathroomsLabel => 'Bathrooms';

  @override
  String get realtyAreaLabel => 'Area';

  @override
  String get realtyPriceLabel => 'Price';

  @override
  String get realtyFloorLabel => 'Floor';

  @override
  String realtyAtLeast(int count) {
    return '$count+';
  }

  @override
  String realtyShowHomes(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Show $count homes',
      one: 'Show $count home',
      zero: 'No homes',
    );
    return '$_temp0';
  }

  @override
  String realtyAvailableCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count homes available',
      one: '$count home available',
      zero: 'All taken',
    );
    return '$_temp0';
  }

  @override
  String realtyBedrooms(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count bedrooms',
      one: '$count bedroom',
    );
    return '$_temp0';
  }

  @override
  String get realtyClear => 'Clear';

  @override
  String get realtyFilters => 'Filter';

  @override
  String get realtySortArea => 'Largest first';

  @override
  String get realtyNothing => 'Nothing matches';

  @override
  String get realtyNothingText =>
      'Change what you look for, or ask the office.';

  @override
  String get realtySavedEmpty => 'Nothing saved yet';

  @override
  String get realtySavedEmptyText =>
      'Tap the heart on a home to keep it here and compare.';

  @override
  String get realtyCompare => 'Compare';

  @override
  String get realtyCompareText => 'Choose two or three homes to compare.';

  @override
  String get realtySave => 'Save';

  @override
  String get realtyUnsave => 'Remove from saved';

  @override
  String get realtyVisits => 'My visits';

  @override
  String get realtyVisitRequested => 'Waiting for confirmation';

  @override
  String get realtyVisitConfirmed => 'Confirmed';

  @override
  String get realtyVisitDone => 'Visited';

  @override
  String get realtyVisitMissed => 'Missed';

  @override
  String get realtyVisitCancelled => 'Cancelled';

  @override
  String get realtyCancelVisit => 'Cancel the visit';

  @override
  String get realtyCancelVisitSure => 'Cancel this visit?';

  @override
  String realtyContract(String number) {
    return 'Contract $number';
  }

  @override
  String get realtyContractRead => 'Read and agree';

  @override
  String get realtyPaid => 'Paid';

  @override
  String get realtyLeft => 'Left';

  @override
  String realtyNextPayment(String amount, String date) {
    return 'Next payment: $amount, $date';
  }

  @override
  String get realtyLate => 'Overdue';

  @override
  String get realtyPayments => 'Payments';

  @override
  String realtyInstalmentN(String n) {
    return 'Instalment $n';
  }

  @override
  String get realtyTerms => 'Terms';

  @override
  String get realtyAgree => 'I have read the contract and I agree to it.';

  @override
  String get realtyFullName => 'Your full name';

  @override
  String get realtySign => 'Agree and sign';

  @override
  String realtySigned(String date, String name) {
    return 'Signed by $name, $date';
  }

  @override
  String get realtySignedDone => 'Signed. Congratulations on your new home!';

  @override
  String get realtyMineEmpty => 'Your visits and your contract will be here';

  @override
  String get realtySignInText =>
      'Sign in to follow your visits, your contract and your payments.';

  @override
  String get realtyNoProjects => 'The first projects are on their way';

  @override
  String get realtyOffice => 'Talk to us';

  @override
  String get hsTabHome => 'Services';

  @override
  String get hsTabOrders => 'My requests';

  @override
  String get hsTabWork => 'My work';

  @override
  String get hsYourAddress => 'Your address';

  @override
  String get hsSetAddress => 'Set your address';

  @override
  String get hsChangeAddress => 'Change address';

  @override
  String hsNearestJob(String job) {
    return 'Nearest $job';
  }

  @override
  String get hsNearYou => 'Nearest to you';

  @override
  String get hsTopRated => 'Highest rated';

  @override
  String get hsNew => 'New';

  @override
  String hsMeters(String m) {
    return '$m m';
  }

  @override
  String get hsAway => 'away';

  @override
  String get hsNotServed => 'We don\'t work at this address yet.';

  @override
  String get hsNobodyNear => 'Nobody is free near this address right now.';

  @override
  String get hsConfirmAddress => 'Confirm address';

  @override
  String get hsMoveMap => 'Move the map to your door';

  @override
  String get hsSearchStreet => 'Search for a street';

  @override
  String get hsNoStreet => 'No place by that name';

  @override
  String get hsDoor => 'Floor, apartment or a landmark';

  @override
  String get hsWhatProblem => 'What\'s the problem?';

  @override
  String get hsWhichService => 'What do you need?';

  @override
  String get hsOtherProblem => 'Something else';

  @override
  String get hsDescribe => 'Describe it in a few words';

  @override
  String get hsSend => 'Send request';

  @override
  String get hsAddPhoto => 'Add a photo';

  @override
  String get hsCamera => 'Take a photo';

  @override
  String get hsGallery => 'Choose from photos';

  @override
  String get hsNow => 'Now';

  @override
  String get hsWhen => 'When?';

  @override
  String get hsDayOver => 'Nothing left today. Choose another day.';

  @override
  String hsFirstTo(String name) {
    return '$name gets it first';
  }

  @override
  String get hsCash => 'Cash';

  @override
  String get hsCard => 'Card';

  @override
  String hsAskFor(String name) {
    return 'Ask for $name';
  }

  @override
  String get hsWorks => 'Photo of earlier work';

  @override
  String hsRatings(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count ratings',
      one: 'rating',
      zero: 'no ratings yet',
    );
    return '$_temp0';
  }

  @override
  String hsJobs(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'jobs',
      one: 'job',
    );
    return '$_temp0';
  }

  @override
  String hsPrices(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'prices',
      one: 'price',
    );
    return '$_temp0';
  }

  @override
  String get hsAsking =>
      'We\'ve asked the nearest to you. Their prices will come here.';

  @override
  String hsUntil(String time) {
    return 'Prices come in until $time';
  }

  @override
  String get hsTagNearest => 'Nearest to you';

  @override
  String get hsTagCheapest => 'Lowest price';

  @override
  String get hsTagRated => 'Highest rated';

  @override
  String hsChoosePrice(String price) {
    return 'Choose $price';
  }

  @override
  String get hsArrival => 'Arrives in';

  @override
  String get hsWarranty => 'Warranty';

  @override
  String get hsPaying => 'Paid after';

  @override
  String hsDays(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count days',
      one: '1 day',
    );
    return '$_temp0';
  }

  @override
  String hsMinutes(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'minutes',
      one: 'minute',
    );
    return '$_temp0';
  }

  @override
  String get hsCancelRequest => 'Cancel request';

  @override
  String get hsCancelSure => 'Cancel this request?';

  @override
  String get hsWaitingPrices => 'Waiting for prices';

  @override
  String hsChosen(String name) {
    return '$name is getting ready';
  }

  @override
  String hsOnTheWay(String name) {
    return '$name is on the way';
  }

  @override
  String hsArrived(String name) {
    return '$name is at the door';
  }

  @override
  String hsWorking(String name) {
    return '$name is working';
  }

  @override
  String get hsDone => 'Done';

  @override
  String get hsCancelled => 'Cancelled';

  @override
  String get hsExpired => 'No one answered in time';

  @override
  String get hsAskAgain => 'Ask again';

  @override
  String get hsMessage => 'Message';

  @override
  String get hsMessages => 'Messages';

  @override
  String get hsMessagesEmpty =>
      'Write anything that helps: the gate, parking, the floor.';

  @override
  String get hsMessagesClosed =>
      'This job is over, so the conversation is closed.';

  @override
  String get hsWrite => 'Write a message';

  @override
  String hsHowWas(String name) {
    return 'How was $name?';
  }

  @override
  String get hsRateHint => 'Anything to add? (optional)';

  @override
  String get hsSendRating => 'Send rating';

  @override
  String get hsThanks => 'Thank you';

  @override
  String hsPayNow(String price) {
    return 'Pay $price';
  }

  @override
  String get hsPaid => 'Paid';

  @override
  String get hsNotPaid => 'Not paid yet';

  @override
  String hsWarrantyUntil(String date) {
    return 'Under warranty until $date';
  }

  @override
  String get hsWarrantyOver => 'The warranty is over';

  @override
  String get hsWarrantyJob => 'Free, under warranty';

  @override
  String get hsRepairAgain => 'Repair it again, free';

  @override
  String get hsRepairHint => 'What happened again?';

  @override
  String get hsComplain => 'File a complaint';

  @override
  String get hsComplainHint => 'Tell the company what happened';

  @override
  String get hsComplaintSent => 'The company has your complaint';

  @override
  String get hsComplaintOpen => 'Your complaint is being looked at';

  @override
  String get hsComplaintReply => 'The company\'s answer';

  @override
  String get hsCallCompany => 'Call the company';

  @override
  String get hsOrdersEmpty =>
      'What you ask for will be here, with its warranty.';

  @override
  String get hsWorkWithUs => 'Work with us';

  @override
  String get hsJoinTitle => 'Get work near you';

  @override
  String get hsJoinText =>
      'People near you ask, you send your price, and you choose how far you go.';

  @override
  String get hsJoin => 'Apply to work';

  @override
  String get hsJoinAgain => 'Apply again';

  @override
  String get hsJoinClosed => 'We aren\'t taking anyone new now';

  @override
  String get hsJoinClosedText =>
      'Call the company if you already work with it.';

  @override
  String get hsWaiting => 'We\'re checking your papers';

  @override
  String get hsWaitingText => 'You\'ll get a notification when you can start.';

  @override
  String get hsRefused => 'Your application wasn\'t accepted';

  @override
  String get hsRefusedText => 'You can change what you sent and apply again.';

  @override
  String get hsPaused => 'Your account is paused';

  @override
  String get hsPausedText => 'The company paused it. Call to know why.';

  @override
  String get hsOnline => 'Taking requests';

  @override
  String get hsOffline => 'Off';

  @override
  String get hsNoneNear => 'No requests near you now';

  @override
  String get hsNoneNearText => 'You\'ll get a notification with the next one.';

  @override
  String get hsYouAreOff => 'You\'re off';

  @override
  String get hsYouAreOffText =>
      'Turn it on above and the requests near you come here.';

  @override
  String get hsWorkArea => 'Where you work';

  @override
  String get hsMoveMapWork => 'Move the map to where you start from';

  @override
  String get hsChooseOnMap => 'Choose on the map';

  @override
  String get hsOnMap => 'On the map';

  @override
  String get hsMyPage => 'Your page';

  @override
  String get hsAskedForYou => 'Asked for you';

  @override
  String get hsSendPrice => 'Send your price';

  @override
  String get hsChangePrice => 'Change your price';

  @override
  String get hsYourPrice => 'Your price';

  @override
  String hsYourPriceIs(String price) {
    return 'Your price: $price';
  }

  @override
  String get hsPriceSent => 'The customer has your price';

  @override
  String get hsOfferNote => 'A word to the customer (optional)';

  @override
  String get hsNone => 'None';

  @override
  String get hsPass => 'Not for me';

  @override
  String get hsWithdraw => 'Take the price back';

  @override
  String get hsGo => 'I\'m on my way';

  @override
  String get hsIAmThere => 'I\'m at the door';

  @override
  String get hsStart => 'Start the work';

  @override
  String get hsStepDone => 'The work is done';

  @override
  String get hsFinishSure => 'Is the work finished?';

  @override
  String hsCollect(String price) {
    return 'Take $price in cash';
  }

  @override
  String get hsCollected => 'I have it, the work is done';

  @override
  String get hsGiveBack => 'I can\'t do this job';

  @override
  String get hsGiveBackSure => 'Give this job back? The customer is told.';

  @override
  String get hsDirections => 'Directions';

  @override
  String get hsStepNew => 'New';

  @override
  String get hsStepWay => 'On the way';

  @override
  String get hsStepThere => 'At the door';

  @override
  String get hsStepWorking => 'Working';

  @override
  String get hsYours => 'Yours from this job';

  @override
  String get hsNotRated => 'The customer hasn\'t rated it yet';

  @override
  String get hsYourPhoto => 'Your photo';

  @override
  String get hsYourName => 'Your name';

  @override
  String get hsWhatYouDo => 'What do you do?';

  @override
  String get hsPapers => 'Your papers';

  @override
  String get hsPapersText =>
      'Only the company sees them, to check who you are.';

  @override
  String get hsAboutYou => 'About you';

  @override
  String get hsAboutYouHint =>
      'Your years of work and what you do best (optional)';

  @override
  String get hsSendApplication => 'Send application';

  @override
  String get hsYourWorks => 'Your work in photos';

  @override
  String get hsSaid => 'What people said';

  @override
  String get hsJobsTitle => 'My jobs';

  @override
  String get hsNoJobs =>
      'Nothing is planned. The jobs customers give you will be here.';

  @override
  String get hsPastJobs => 'Before';

  @override
  String get hsEarnings => 'Earnings';

  @override
  String get hsOwedToYou => 'The company owes you';

  @override
  String get hsOwedText => 'Your part of the jobs paid by card.';

  @override
  String get hsYouOwe => 'You owe the company';

  @override
  String get hsYouOweText => 'Its share of the cash you took.';

  @override
  String get hsToday => 'Today';

  @override
  String get hsWeek => '7 days';

  @override
  String get hsMonth => '30 days';

  @override
  String get hsRowJob => 'A job paid by card';

  @override
  String get hsRowShare => 'The company\'s share of a cash job';

  @override
  String get hsRowPaid => 'Paid to you';

  @override
  String get hsRowGiven => 'You paid the company';

  @override
  String get hsRowOther => 'Changed by the company';
}
