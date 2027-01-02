// ignore: unused_import
import 'package:intl/intl.dart' as intl;

import 'app_localizations.dart';

// ignore_for_file: type=lint

/// The translations for Ukrainian (`uk`).
class AppLocalizationsUk extends AppLocalizations {
  AppLocalizationsUk([String locale = 'uk']) : super(locale);

  @override
  String get languageName => 'Українська';

  @override
  String get tabHome => 'Головна';

  @override
  String get tabCourses => 'Курси';

  @override
  String get tabMyCourses => 'Мої курси';

  @override
  String get tabAccount => 'Акаунт';

  @override
  String get tabShop => 'Магазин';

  @override
  String get tabCart => 'Кошик';

  @override
  String get tabBook => 'Запис';

  @override
  String get tabAppointments => 'Записи';

  @override
  String get tabFavorites => 'Обране';

  @override
  String get tabMessages => 'Чати';

  @override
  String get loadingPage => 'Завантаження сторінки';

  @override
  String get pageEmptyTitle => 'Тут поки порожньо';

  @override
  String get playVideo => 'Відтворити відео';

  @override
  String get savedItem => 'Збережено';

  @override
  String itemCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count товару',
      many: '$count товарів',
      few: '$count товари',
      one: '$count товар',
    );
    return '$_temp0';
  }

  @override
  String get searchListingsHint => 'Місце або номер';

  @override
  String get filters => 'Фільтри';

  @override
  String filtersActive(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Фільтри, $count активного',
      many: 'Фільтри, $count активних',
      few: 'Фільтри, $count активні',
      one: 'Фільтри, $count активний',
    );
    return '$_temp0';
  }

  @override
  String sortBy(String order) {
    return 'Сортування: $order';
  }

  @override
  String get sortNewest => 'Новинки';

  @override
  String get sortPriceLowHigh => 'Спочатку дешевші';

  @override
  String get sortPriceHighLow => 'Спочатку дорожчі';

  @override
  String get sortLargest => 'Спочатку більші';

  @override
  String get filterAll => 'Усі';

  @override
  String get filterAny => 'Будь-що';

  @override
  String get forSale => 'Продаж';

  @override
  String get forRent => 'Оренда';

  @override
  String get featured => 'Рекомендуємо';

  @override
  String get negotiable => 'Торг';

  @override
  String pricePerMonth(String price) {
    return '$price / міс.';
  }

  @override
  String pricePerYear(String price) {
    return '$price / рік';
  }

  @override
  String areaSquareMetres(String area) {
    return '$area м²';
  }

  @override
  String areaSquareFeet(String area) {
    return '$area фут²';
  }

  @override
  String bedroomsCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count спальні',
      many: '$count спалень',
      few: '$count спальні',
      one: '$count спальня',
    );
    return '$_temp0';
  }

  @override
  String bathroomsCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count санвузла',
      many: '$count санвузлів',
      few: '$count санвузли',
      one: '$count санвузол',
    );
    return '$_temp0';
  }

  @override
  String get loadingListings => 'Завантаження оголошень';

  @override
  String get loadingMoreListings => 'Завантажуємо ще оголошення';

  @override
  String get noListingsTitle => 'Оголошень не знайдено';

  @override
  String get noListingsMessage => 'Спробуйте інші слова або менше фільтрів.';

  @override
  String get propertyType => 'Тип нерухомості';

  @override
  String get city => 'Місто';

  @override
  String get district => 'Район';

  @override
  String get priceRange => 'Ціна';

  @override
  String get areaRange => 'Площа';

  @override
  String get bedrooms => 'Спальні';

  @override
  String get bathrooms => 'Санвузли';

  @override
  String get minimum => 'Мін.';

  @override
  String get maximum => 'Макс.';

  @override
  String get reset => 'Скинути';

  @override
  String get showResults => 'Показати';

  @override
  String get loadingListing => 'Завантаження оголошення';

  @override
  String listingReference(String reference) {
    return 'Арт. $reference';
  }

  @override
  String get keyFacts => 'Головне';

  @override
  String get factArea => 'Площа';

  @override
  String get factFloor => 'Поверх';

  @override
  String get factYearBuilt => 'Рік побудови';

  @override
  String get factFurnished => 'З меблями';

  @override
  String get yes => 'Так';

  @override
  String get no => 'Ні';

  @override
  String get features => 'Переваги';

  @override
  String get description => 'Опис';

  @override
  String get watchVideo => 'Дивитися відео';

  @override
  String get location => 'Розташування';

  @override
  String get openInMaps => 'Відкрити на карті';

  @override
  String get contactOffice => 'Зв’язатися з агенцією';

  @override
  String get call => 'Подзвонити';

  @override
  String get whatsapp => 'WhatsApp';

  @override
  String get email => 'Ел. пошта';

  @override
  String get similarListings => 'Схожі оголошення';

  @override
  String get messageOffice => 'Написати в агенцію';

  @override
  String inquiryTemplate(String title) {
    return 'Доброго дня, мене цікавить «$title». Пропозиція ще актуальна?';
  }

  @override
  String get writeMessage => 'Напишіть повідомлення';

  @override
  String get send => 'Надіслати';

  @override
  String photoOf(int index, int total) {
    return 'Фото $index із $total';
  }

  @override
  String get saveToFavorites => 'Додати в обране';

  @override
  String get removeFromFavorites => 'Прибрати з обраного';

  @override
  String get loadingFavorites => 'Завантаження обраного';

  @override
  String get noFavoritesTitle => 'В обраному поки порожньо';

  @override
  String get noFavoritesMessage =>
      'Торкніться сердечка на оголошенні, щоб зберегти його тут.';

  @override
  String get browseListings => 'Переглянути оголошення';

  @override
  String get favoritesSignInTitle => 'Зберігайте житло, яке сподобалося';

  @override
  String get favoritesSignInMessage =>
      'Увійдіть, щоб обране було на всіх ваших пристроях.';

  @override
  String get messagesSignInTitle => 'Напишіть в агенцію';

  @override
  String get messagesSignInMessage =>
      'Увійдіть, щоб написати агенції про оголошення.';

  @override
  String get signIn => 'Увійти';

  @override
  String get loadingMessages => 'Завантаження повідомлень';

  @override
  String get noMessagesTitle => 'Повідомлень поки немає';

  @override
  String get noMessagesMessage =>
      'Тут з’являтимуться ваші запитання щодо оголошень.';

  @override
  String unreadMessages(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count непрочитаного повідомлення',
      many: '$count непрочитаних повідомлень',
      few: '$count непрочитані повідомлення',
      one: '$count непрочитане повідомлення',
    );
    return '$_temp0';
  }

  @override
  String messageFromYou(String text) {
    return 'Ви: $text';
  }

  @override
  String messageFromOffice(String text) {
    return 'Агенція: $text';
  }

  @override
  String get conversationClosed => 'Цю розмову закрито.';

  @override
  String get progress => 'Прогрес';

  @override
  String get seeAll => 'Усі';

  @override
  String get loading => 'Завантаження';

  @override
  String get offlineTitle => 'Немає з’єднання';

  @override
  String get errorTitle => 'Щось пішло не так';

  @override
  String get tryAgain => 'Спробувати ще раз';

  @override
  String get cancel => 'Скасувати';

  @override
  String durationMinutes(int minutes) {
    return '$minutes хв';
  }

  @override
  String durationHours(int hours) {
    return '$hours год';
  }

  @override
  String durationHoursMinutes(int hours, int minutes) {
    return '$hours год $minutes хв';
  }

  @override
  String get back => 'Назад';

  @override
  String tabPosition(String label, int index, int count) {
    return '$label, вкладка $index із $count';
  }

  @override
  String get mainNavigation => 'Головна навігація';

  @override
  String get sideMenuOpen => 'Відкрити меню';

  @override
  String tabWithCount(String label, int count) {
    return '$label, $count';
  }

  @override
  String get maintenanceTitle => 'Ми скоро повернемося';

  @override
  String maintenanceMessage(String name) {
    return '$name зараз оновлюється. Спробуйте трохи пізніше.';
  }

  @override
  String get updateRequiredTitle => 'Потрібне оновлення';

  @override
  String updateRequiredMessage(String name) {
    return 'Вийшла нова версія $name. Оновіть застосунок, щоб навчатися далі.';
  }

  @override
  String updateRequiredMessageApp(String name) {
    return 'Вийшла нова версія $name. Оновіть застосунок, щоб користуватися ним далі.';
  }

  @override
  String get updateNow => 'Оновити зараз';

  @override
  String get updateRecommendedTitle => 'Нова версія вже готова';

  @override
  String updateRecommendedMessage(String name) {
    return 'У магазині застосунків є новіша версія $name. Оновіть зараз або продовжте й зробіть це пізніше.';
  }

  @override
  String appPausedTitle(String name) {
    return '$name тимчасово не працює';
  }

  @override
  String appPausedMessage(String name) {
    return 'Власник $name може відновити роботу. Зв’яжіться з ним, щоб дізнатися більше, або спробуйте пізніше.';
  }

  @override
  String get trialEndedTitle => 'Безкоштовний пробний період закінчився';

  @override
  String trialEndedMessage(String name) {
    return '$name знову запрацює, щойно власник вибере й оплатить тариф.';
  }

  @override
  String get trialEndedChoose => 'Вибрати тариф';

  @override
  String contactOwner(String name) {
    return 'Зв’язатися з $name';
  }

  @override
  String membersClosedTitle(String name) {
    return '$name зараз не приймає нових учасників';
  }

  @override
  String membersClosedMessage(String name) {
    return 'Зв’яжіться з $name, щоб дізнатися, як приєднатися. Якщо акаунт уже є, увійдіть з номером, який використовували раніше.';
  }

  @override
  String get connectionTitle => 'Не вдалося з’єднатися';

  @override
  String get done => 'Готово';

  @override
  String get close => 'Закрити';

  @override
  String get videoQualityAuto => 'Авто';

  @override
  String get errorTimeout =>
      'Час очікування минув. Перевірте інтернет і спробуйте ще раз.';

  @override
  String get errorCancelled => 'Запит скасовано.';

  @override
  String get errorNetwork =>
      'Не вдалося з’єднатися. Перевірте інтернет і спробуйте ще раз.';

  @override
  String get error401 => 'Сеанс завершено. Увійдіть знову.';

  @override
  String get error403 => 'У вас немає доступу.';

  @override
  String get error404 => 'Не вдалося знайти те, що ви шукали.';

  @override
  String get error429 => 'Забагато спроб. Зачекайте трохи й спробуйте знову.';

  @override
  String get error503 => 'Застосунок зараз недоступний. Спробуйте пізніше.';

  @override
  String get errorGeneric => 'Щось пішло не так. Спробуйте ще раз.';

  @override
  String get errorInvalidResponse =>
      'Застосунок отримав відповідь, яку не зміг прочитати.';

  @override
  String get errorPurchaseNotAllowed =>
      'Цей курс поки недоступний у вашому акаунті.';

  @override
  String get free => 'Безкоштовно';

  @override
  String get questionSingleChoice => 'Один варіант';

  @override
  String get questionMultipleChoice => 'Кілька варіантів';

  @override
  String get questionTrueFalse => 'Правда чи хибність';

  @override
  String get questionShortAnswer => 'Коротка відповідь';

  @override
  String get questionOpenEnded => 'Відкрита відповідь';

  @override
  String get questionFillInBlank => 'Заповнити пропуск';

  @override
  String get questionOrdering => 'Упорядкування';

  @override
  String get questionMatching => 'Відповідність';

  @override
  String get questionImageAnswer => 'Відповідь зображенням';

  @override
  String get questionOther => 'Запитання';

  @override
  String get attemptPassed => 'Складено';

  @override
  String get attemptFailed => 'Не складено';

  @override
  String get attemptPendingReview => 'Очікує перевірки';

  @override
  String countryName(String code) {
    String _temp0 = intl.Intl.selectLogic(code, {
      'AF': 'Афганістан',
      'AL': 'Албанія',
      'DZ': 'Алжир',
      'AR': 'Аргентина',
      'AU': 'Австралія',
      'AT': 'Австрія',
      'AZ': 'Азербайджан',
      'BH': 'Бахрейн',
      'BD': 'Бангладеш',
      'BE': 'Бельгія',
      'BA': 'Боснія і Герцеговина',
      'BR': 'Бразилія',
      'BG': 'Болгарія',
      'CA': 'Канада',
      'CN': 'Китай',
      'HR': 'Хорватія',
      'CY': 'Кіпр',
      'CZ': 'Чехія',
      'DK': 'Данія',
      'EG': 'Єгипет',
      'FI': 'Фінляндія',
      'FR': 'Франція',
      'GE': 'Грузія',
      'DE': 'Німеччина',
      'GR': 'Греція',
      'HU': 'Угорщина',
      'IN': 'Індія',
      'ID': 'Індонезія',
      'IR': 'Іран',
      'IQ': 'Ірак',
      'IE': 'Ірландія',
      'IT': 'Італія',
      'JP': 'Японія',
      'JO': 'Йорданія',
      'KZ': 'Казахстан',
      'KE': 'Кенія',
      'XK': 'Косово',
      'KW': 'Кувейт',
      'KG': 'Киргизстан',
      'LB': 'Ліван',
      'LY': 'Лівія',
      'MY': 'Малайзія',
      'MX': 'Мексика',
      'MA': 'Марокко',
      'NL': 'Нідерланди',
      'NZ': 'Нова Зеландія',
      'NG': 'Нігерія',
      'MK': 'Північна Македонія',
      'NO': 'Норвегія',
      'OM': 'Оман',
      'PK': 'Пакистан',
      'PS': 'Палестина',
      'PH': 'Філіппіни',
      'PL': 'Польща',
      'PT': 'Португалія',
      'QA': 'Катар',
      'RO': 'Румунія',
      'RU': 'Росія',
      'SA': 'Саудівська Аравія',
      'RS': 'Сербія',
      'SG': 'Сінгапур',
      'SO': 'Сомалі',
      'ZA': 'Південна Африка',
      'KR': 'Південна Корея',
      'ES': 'Іспанія',
      'SD': 'Судан',
      'SE': 'Швеція',
      'CH': 'Швейцарія',
      'SY': 'Сирія',
      'TN': 'Туніс',
      'TR': 'Туреччина',
      'TM': 'Туркменістан',
      'UA': 'Україна',
      'AE': 'Об’єднані Арабські Емірати',
      'GB': 'Велика Британія',
      'US': 'США',
      'UZ': 'Узбекистан',
      'YE': 'Ємен',
      'other': '$code',
    });
    return '$_temp0';
  }

  @override
  String get pageNotFound => 'Такої сторінки немає';

  @override
  String get goHome => 'На головну';

  @override
  String get profileSaved => 'Профіль збережено';

  @override
  String get editProfile => 'Редагувати профіль';

  @override
  String get save => 'Зберегти';

  @override
  String get fullName => 'Ім’я та прізвище';

  @override
  String get enterName => 'Введіть своє ім’я.';

  @override
  String get emailOptional => 'Ел. пошта (необов’язково)';

  @override
  String get enterValidEmail => 'Введіть дійсну ел. адресу.';

  @override
  String get enterEmail => 'Введіть свою ел. адресу.';

  @override
  String get enterCity => 'Введіть своє місто.';

  @override
  String get cityOptional => 'Місто (необов’язково)';

  @override
  String get mobileNumber => 'Номер телефону';

  @override
  String get mobileNumberLocked =>
      'Ви входите за номером телефону, тому змінити його тут не можна.';

  @override
  String signOutDeviceTitle(String device) {
    return 'Вийти на пристрої $device?';
  }

  @override
  String get signOutDeviceMessage =>
      'Щоб увійти на цьому пристрої знову, знадобиться код підтвердження.';

  @override
  String get signOut => 'Вийти';

  @override
  String signOutDevice(String device) {
    return 'Вийти на пристрої $device';
  }

  @override
  String get registeredDevices => 'Зареєстровані пристрої';

  @override
  String deviceLimit(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'З цим акаунтом можна користуватися $count пристроями.',
      many: 'З цим акаунтом можна користуватися $count пристроями.',
      few: 'З цим акаунтом можна користуватися $count пристроями.',
      one: 'З цим акаунтом можна користуватися $count пристроєм.',
    );
    return '$_temp0';
  }

  @override
  String get deviceNoLimit =>
      'Цим акаунтом можна користуватися на будь-якій кількості пристроїв.';

  @override
  String devicesCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count пристрою',
      many: '$count пристроїв',
      few: '$count пристрої',
      one: '$count пристрій',
    );
    return '$_temp0';
  }

  @override
  String thisDevice(String device) {
    return '$device (цей пристрій)';
  }

  @override
  String lastUsed(String date) {
    return 'Востаннє: $date';
  }

  @override
  String get myCertificates => 'Мої сертифікати';

  @override
  String get noCertificatesTitle => 'Сертифікатів поки немає';

  @override
  String get noCertificatesMessage =>
      'Завершіть курс, щоб отримати сертифікат.';

  @override
  String get noQuizResultsTitle => 'Результатів тестів поки немає';

  @override
  String get noQuizResultsMessage => 'Тут з’являться ваші бали за тести.';

  @override
  String get quizResults => 'Результати тестів';

  @override
  String get justNow => 'Щойно';

  @override
  String minutesAgo(int minutes) {
    return '$minutes хв тому';
  }

  @override
  String hoursAgo(int hours) {
    return '$hours год тому';
  }

  @override
  String get yesterday => 'Учора';

  @override
  String daysAgo(int days) {
    return '$days дн. тому';
  }

  @override
  String get noNotificationsTitle => 'Сповіщень поки немає';

  @override
  String get noNotificationsMessage =>
      'Тут з’являтимуться нові уроки, оголошення та відповіді на ваші запитання.';

  @override
  String get noNotificationsMessageStore =>
      'Тут з’являтимуться новини щодо ваших замовлень, пропозиції та новини магазину.';

  @override
  String get noNotificationsMessageFlowers =>
      'Тут з’являтимуться новини щодо ваших замовлень і доставки, пропозиції та новини магазину.';

  @override
  String get noNotificationsMessageFood =>
      'Тут з’являтимуться новини щодо ваших замовлень, пропозиції та інші новини.';

  @override
  String get noNotificationsMessageBookings =>
      'Тут з’являтимуться підтвердження записів, нагадування та новини.';

  @override
  String get noNotificationsMessageListings =>
      'Тут з’являтимуться відповіді на ваші запити, нові оголошення та новини.';

  @override
  String get noNotificationsMessageNews =>
      'Тут з’являтимуться термінові новини та нові статті.';

  @override
  String get noNotificationsMessageEvents =>
      'Тут з’являтимуться новини про квитки, нагадування про події та інші новини.';

  @override
  String get noNotificationsMessageDonations =>
      'Тут з’являтимуться новини про збори та інші повідомлення.';

  @override
  String get noNotificationsMessageDelivery =>
      'Тут з’являтимуться новини про ваші відправлення та інші повідомлення.';

  @override
  String get noNotificationsMessageRides =>
      'Тут з’являтимуться новини про ваші поїздки, пропозиції та інші повідомлення.';

  @override
  String get noNotificationsMessageTravel =>
      'Тут з’являтимуться новини про ваші бронювання й поїздки, пропозиції та інші повідомлення.';

  @override
  String get noNotificationsMessageSchool =>
      'Тут з’являтимуться оголошення, домашні завдання, оцінки та повідомлення зі школи.';

  @override
  String get notifications => 'Сповіщення';

  @override
  String get unread => 'Непрочитане';

  @override
  String get noOrdersTitle => 'Замовлень поки немає';

  @override
  String get noOrdersMessage => 'Тут з’являтимуться ваші покупки.';

  @override
  String get myOrders => 'Мої замовлення';

  @override
  String orderNumber(String number) {
    return 'Замовлення №$number';
  }

  @override
  String lineQuantity(String name, int quantity) {
    return '$name × $quantity';
  }

  @override
  String get logOutTitle => 'Вийти?';

  @override
  String get logOutMessage =>
      'Щоб увійти знову, знадобиться код підтвердження.';

  @override
  String get logOut => 'Вийти';

  @override
  String get edit => 'Змінити';

  @override
  String get giftStepFrom => 'Від';

  @override
  String get giftStepFor => 'Для';

  @override
  String get giftStepWhen => 'Коли';

  @override
  String get giftStepMessage => 'Повідомлення';

  @override
  String get giftStepPay => 'Оплата';

  @override
  String get giftCard => 'Листівка';

  @override
  String get giftTo => 'Кому';

  @override
  String get giftFrom => 'Від';

  @override
  String get giftSomeone => 'Людина, якій ви небайдужі';

  @override
  String get giftArrives => 'Прибуде';

  @override
  String get shopping => 'Покупки';

  @override
  String get learning => 'Навчання';

  @override
  String get wishlist => 'Обране';

  @override
  String get accountAndApp => 'Акаунт і застосунок';

  @override
  String get settings => 'Налаштування';

  @override
  String get helpAndSupport => 'Довідка й підтримка';

  @override
  String get privacyPolicy => 'Політика конфіденційності';

  @override
  String get termsAndConditions => 'Умови користування';

  @override
  String get deleteAccountTitle => 'Видалити акаунт?';

  @override
  String get deleteAccountMessage =>
      'Ваш акаунт, прогрес і записи на курси буде видалено, а на всіх пристроях виконано вихід. Це не можна скасувати.';

  @override
  String get deleteAccountMessageApp =>
      'Ваш акаунт і всі його дані буде видалено, а на всіх пристроях виконано вихід. Це не можна скасувати.';

  @override
  String get deleteAccount => 'Видалити акаунт';

  @override
  String get accountDeleted => 'Ваш акаунт видалено.';

  @override
  String get display => 'Екран';

  @override
  String get appearance => 'Оформлення';

  @override
  String get themeSystem => 'Як у системі';

  @override
  String get themeLight => 'Світле';

  @override
  String get themeDark => 'Темне';

  @override
  String get video => 'Відео';

  @override
  String get defaultQuality => 'Якість за замовчуванням';

  @override
  String get playbackSpeed => 'Швидкість відтворення';

  @override
  String get autoplayNext => 'Автоматично вмикати наступний урок';

  @override
  String get newsAndOffers => 'Новини та пропозиції';

  @override
  String get notifyNewLessons => 'Нові уроки в моїх курсах';

  @override
  String get notifyAnnouncements => 'Оголошення викладачів';

  @override
  String get notifyDailyReminder => 'Щоденне нагадування про навчання';

  @override
  String get security => 'Безпека';

  @override
  String devicesUsed(int used, int limit) {
    return '$used із $limit';
  }

  @override
  String version(String version) {
    return 'Версія $version';
  }

  @override
  String get language => 'Мова';

  @override
  String get notNow => 'Не зараз';

  @override
  String get welcome => 'Вітаємо';

  @override
  String get signInIntro =>
      'Увійдіть за номером телефону — ми надішлемо вам код підтвердження.';

  @override
  String chooseCountryCode(String code) {
    return 'Код країни $code. Виберіть код країни';
  }

  @override
  String get sendCode => 'Надіслати код';

  @override
  String get signInNewHere =>
      'Вперше тут? Після підтвердження ми запитаємо ваше ім’я та створимо акаунт із цим номером.';

  @override
  String signInRegisteredOnly(String site) {
    return 'Вкажіть номер телефону, зареєстрований у $site.';
  }

  @override
  String tooManyAttemptsSeconds(int seconds) {
    return 'Забагато спроб. Спробуйте знову через $seconds с.';
  }

  @override
  String logoOf(String name) {
    return 'Логотип $name';
  }

  @override
  String legalAgreeBoth(String terms, String privacy) {
    return 'Продовжуючи, ви погоджуєтеся з документами: $terms і $privacy';
  }

  @override
  String legalAgreeOne(String document) {
    return 'Продовжуючи, ви погоджуєтеся з документом: $document';
  }

  @override
  String get searchCountry => 'Пошук країни або коду';

  @override
  String useCode(String code) {
    return 'Вибрати $code';
  }

  @override
  String get codeExpired => 'Термін дії коду минув. Отримайте новий.';

  @override
  String get noAccountForNumber =>
      'Акаунта з таким номером немає. Зверніться до академії.';

  @override
  String get noAccountForNumberApp =>
      'Акаунта з таким номером немає. Зв’яжіться з нами.';

  @override
  String get noAccountForNumberSchool =>
      'Акаунта з таким номером немає. Зверніться до школи.';

  @override
  String get newCodeSent => 'Ми надіслали новий код.';

  @override
  String get enterCode => 'Введіть код підтвердження';

  @override
  String codeSentTo(String number) {
    return 'Ми надіслали код на номер $number';
  }

  @override
  String get changeNumber => 'Змінити номер';

  @override
  String get signInWithPhone => 'Телефон';

  @override
  String get signInWithEmail => 'Ел. пошта';

  @override
  String get signInMethodLabel => 'Увійти через';

  @override
  String get emailAddress => 'Ел. адреса';

  @override
  String get password => 'Пароль';

  @override
  String get forgotPassword => 'Забули пароль?';

  @override
  String get signInIntroEmail =>
      'Увійдіть за ел. адресою — ми надішлемо вам код підтвердження.';

  @override
  String get signInIntroPassword =>
      'Увійдіть за ел. адресою та паролем свого акаунта.';

  @override
  String get signInNewHereEmail =>
      'Вперше тут? Після підтвердження ми запитаємо ваше ім’я та створимо акаунт із цією ел. адресою.';

  @override
  String signInPasswordAccountsOnly(String site) {
    return 'Введіть ел. адресу та пароль вашого акаунта на $site.';
  }

  @override
  String get changeEmail => 'Змінити адресу';

  @override
  String get noAccountForEmail => 'Акаунта з такою ел. адресою немає.';

  @override
  String get invalidEmail => 'Введіть дійсну ел. адресу.';

  @override
  String resendCodeIn(String time) {
    return 'Новий код можна отримати через $time';
  }

  @override
  String get sending => 'Надсилаємо…';

  @override
  String get sendNewCode => 'Надіслати новий код';

  @override
  String get verifyAndSignIn => 'Підтвердити й увійти';

  @override
  String codeFieldLabel(int length) {
    return 'Код підтвердження, $length цифр';
  }

  @override
  String get createYourAccount => 'Створіть акаунт';

  @override
  String signupIntro(String site) {
    return 'Номер підтверджено. Напишіть своє ім’я, щоб завершити реєстрацію в $site.';
  }

  @override
  String get createAccount => 'Створити акаунт';

  @override
  String get loadingHome => 'Завантаження головної';

  @override
  String get goodMorning => 'Доброго ранку';

  @override
  String get goodAfternoon => 'Добрий день';

  @override
  String get goodEvening => 'Добрий вечір';

  @override
  String get continueLearning => 'Продовжити навчання';

  @override
  String get categories => 'Категорії';

  @override
  String get featuredCourses => 'Рекомендовані курси';

  @override
  String get latestCourses => 'Нові курси';

  @override
  String notificationsUnread(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Сповіщення, $count непрочитаного',
      many: 'Сповіщення, $count непрочитаних',
      few: 'Сповіщення, $count непрочитані',
      one: 'Сповіщення, $count непрочитане',
    );
    return '$_temp0';
  }

  @override
  String get announcement => 'Оголошення';

  @override
  String get searchForCourse => 'Знайти курс';

  @override
  String get welcomeBack => 'З поверненням,';

  @override
  String get whatToLearn => 'Чого хочете навчитися?';

  @override
  String get forYou => 'Для вас';

  @override
  String get newCourses => 'Нові';

  @override
  String get learn => 'Навчання';

  @override
  String get searchCourses => 'Пошук курсів';

  @override
  String get newCoursesShowHere => 'Тут з’являтимуться нові курси.';

  @override
  String get noCoursesYet => 'Курсів поки немає';

  @override
  String courseCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count курсу',
      many: '$count курсів',
      few: '$count курси',
      one: '$count курс',
    );
    return '$_temp0';
  }

  @override
  String lessonCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count уроку',
      many: '$count уроків',
      few: '$count уроки',
      one: '$count урок',
    );
    return '$_temp0';
  }

  @override
  String questionCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count запитання',
      many: '$count запитань',
      few: '$count запитання',
      one: '$count запитання',
    );
    return '$_temp0';
  }

  @override
  String answerCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count відповіді',
      many: '$count відповідей',
      few: '$count відповіді',
      one: '$count відповідь',
    );
    return '$_temp0';
  }

  @override
  String ratingCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count оцінки',
      many: '$count оцінок',
      few: '$count оцінки',
      one: '$count оцінка',
    );
    return '$_temp0';
  }

  @override
  String reviewCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count відгуку',
      many: '$count відгуків',
      few: '$count відгуки',
      one: '$count відгук',
    );
    return '$_temp0';
  }

  @override
  String starCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count зірки',
      many: '$count зірок',
      few: '$count зірки',
      one: '$count зірка',
    );
    return '$_temp0';
  }

  @override
  String get enrolled => 'Ви записані';

  @override
  String ratedOutOf5(String rating) {
    return 'Оцінка $rating із 5';
  }

  @override
  String continueCourseLabel(String title, int percent) {
    return 'Продовжити «$title», пройдено $percent%';
  }

  @override
  String continueCourseNextLabel(String title, int percent, String next) {
    return 'Продовжити «$title», пройдено $percent%, далі: $next';
  }

  @override
  String lessonsDone(int done, int total) {
    return 'Уроків: $done з $total';
  }

  @override
  String get continueAction => 'Продовжити';

  @override
  String get sortPopular => 'Популярні';

  @override
  String get sortAtoZ => 'Від А до Я';

  @override
  String get allCourses => 'Усі курси';

  @override
  String get searchCoursesHint => 'Назва курсу або викладач';

  @override
  String get filtersAndSorting => 'Фільтри й сортування';

  @override
  String get paid => 'Платні';

  @override
  String removeFilter(String name) {
    return '$name  ×';
  }

  @override
  String get noCoursesFound => 'Курсів не знайдено';

  @override
  String get noCoursesFoundFiltered =>
      'Спробуйте інший запит або очистьте фільтри.';

  @override
  String get noCoursesPublished => 'Курси з’являться тут після публікації.';

  @override
  String get clearFilters => 'Очистити фільтри';

  @override
  String get loadMoreFailed => 'Не вдалося завантажити. Спробуйте ще раз';

  @override
  String get loadingMoreCourses => 'Завантажуємо ще курси';

  @override
  String get sortByTitle => 'Сортувати';

  @override
  String get category => 'Категорія';

  @override
  String get categoriesFailed => 'Не вдалося завантажити категорії.';

  @override
  String get showCourses => 'Показати курси';

  @override
  String get enrollToOpen => 'Запишіться на курс, щоб відкрити цей матеріал.';

  @override
  String get assignmentsOnWebsite =>
      'Завдання й онлайн-заняття поки доступні лише на сайті.';

  @override
  String get enrolledMessage => 'Вас записано. Успіхів у навчанні!';

  @override
  String get checkout => 'Оформити';

  @override
  String get checkoutFailed => 'Не вдалося відкрити оформлення замовлення.';

  @override
  String get loadingCourse => 'Завантаження курсу';

  @override
  String get overview => 'Огляд';

  @override
  String get curriculum => 'Програма';

  @override
  String get reviews => 'Відгуки';

  @override
  String get questionsAndAnswers => 'Питання';

  @override
  String get removeFromWishlist => 'Прибрати з обраного';

  @override
  String get addToWishlist => 'Додати в обране';

  @override
  String get certificate => 'Сертифікат';

  @override
  String get instructor => 'Викладач';

  @override
  String get noDescription => 'Опису поки немає.';

  @override
  String get aboutInstructor => 'Про викладача';

  @override
  String get courseLearn => 'Чого ви навчитеся';

  @override
  String get courseRequirements => 'Вимоги';

  @override
  String get courseAudience => 'Для кого цей курс';

  @override
  String get courseIncludes => 'Курс містить';

  @override
  String studentCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count студента',
      many: '$count студентів',
      few: '$count студенти',
      one: '$count студент',
    );
    return '$_temp0';
  }

  @override
  String get curriculumEmpty => 'Тут з’явиться програма курсу.';

  @override
  String get loadingCurriculum => 'Завантаження програми';

  @override
  String get freePreviewLower => 'безкоштовний перегляд';

  @override
  String get lockedLower => 'заблоковано';

  @override
  String get completedLower => 'завершено';

  @override
  String get freePreview => 'Безкоштовний урок';

  @override
  String get enrollForFree => 'Записатися безкоштовно';

  @override
  String get enrollNow => 'Записатися';

  @override
  String get coursePrice => 'Ціна курсу';

  @override
  String get askQuestion => 'Поставити запитання';

  @override
  String get askQuestionHint => 'Що ви хочете запитати про цей курс?';

  @override
  String get sendQuestion => 'Надіслати запитання';

  @override
  String get loadingQuestions => 'Завантаження запитань';

  @override
  String get noQuestionsTitle => 'Запитань поки немає';

  @override
  String get noQuestionsMessage =>
      'Запитайте викладача про будь-що щодо курсу.';

  @override
  String get loadingEllipsis => 'Завантаження…';

  @override
  String get showMoreQuestions => 'Показати ще запитання';

  @override
  String get noAnswersYet => 'Відповідей поки немає';

  @override
  String get writeReply => 'Напишіть відповідь';

  @override
  String get sendReply => 'Надіслати відповідь';

  @override
  String get answerNotification =>
      'Коли викладач відповість, ви отримаєте сповіщення.';

  @override
  String get loadingQuestion => 'Завантаження запитання';

  @override
  String get writeReview => 'Написати відгук';

  @override
  String get editReview => 'Змінити відгук';

  @override
  String get reviewHint =>
      'Що вам сподобалося? Що можна покращити? (необов’язково)';

  @override
  String get postReview => 'Опублікувати';

  @override
  String get chooseRating => 'Виберіть оцінку від 1 до 5 зірок.';

  @override
  String get reviewPending =>
      'Дякуємо! Відгук з’явиться після схвалення академією.';

  @override
  String get reviewThanks => 'Дякуємо за відгук!';

  @override
  String get loadingReviews => 'Завантаження відгуків';

  @override
  String get noReviewsBeFirst =>
      'Відгуків поки немає. Поділіться враженнями першими.';

  @override
  String get noReviews => 'Відгуків поки немає.';

  @override
  String get showMoreReviews => 'Показати ще відгуки';

  @override
  String starsCount(int stars, int count) {
    return '$stars зір.: $count';
  }

  @override
  String get reviewAwaitingApproval => 'Очікує схвалення академією.';

  @override
  String personYou(String name) {
    return '$name (ви)';
  }

  @override
  String ratingOutOf5(String rating) {
    return '$rating з 5';
  }

  @override
  String get inProgress => 'Триває';

  @override
  String get completed => 'Завершено';

  @override
  String get noCoursesInProgress => 'Немає поточних курсів';

  @override
  String get noCompletedCourses => 'Завершених курсів поки немає';

  @override
  String get noCoursesInProgressMessage =>
      'Тут з’являтимуться курси, на які ви записалися.';

  @override
  String get noCompletedCoursesMessage =>
      'Завершіть курс, і він з’явиться тут.';

  @override
  String get browseCourses => 'Переглянути курси';

  @override
  String courseProgressLabel(String title, int percent) {
    return '$title, пройдено $percent%';
  }

  @override
  String courseProgressNextLabel(String title, int percent, String next) {
    return '$title, пройдено $percent%, далі: $next';
  }

  @override
  String nextItem(String title) {
    return 'Далі: $title';
  }

  @override
  String get wishlistEmptyTitle => 'В обраному поки порожньо';

  @override
  String get wishlistEmptyMessage =>
      'Торкніться сердечка на товарі, щоб зберегти його тут.';

  @override
  String get courseComplete => 'Курс завершено. Чудова робота!';

  @override
  String lessonComplete(int percent) {
    return 'Урок завершено · пройдено $percent% курсу';
  }

  @override
  String get keepWatching => 'Дивитися далі';

  @override
  String get watchMore =>
      'Перегляньте більше відео, перш ніж позначити урок завершеним.';

  @override
  String watchAtLeast(int percent) {
    return 'Перегляньте щонайменше $percent% відео, перш ніж позначити урок завершеним.';
  }

  @override
  String get ok => 'OK';

  @override
  String get loadingLesson => 'Завантаження уроку';

  @override
  String get lessonLocked => 'Цей урок заблоковано';

  @override
  String get lessonLockedEnroll => 'Запишіться на курс, щоб відкрити цей урок.';

  @override
  String get lessonLockedSignIn => 'Увійдіть, щоб відкрити урок.';

  @override
  String lessonPosition(int index, int total) {
    return 'Урок $index із $total';
  }

  @override
  String get lesson => 'Урок';

  @override
  String get lessons => 'Уроки';

  @override
  String get notes => 'Нотатки';

  @override
  String get attachments => 'Вкладення';

  @override
  String get noAttachments => 'В уроці немає вкладень.';

  @override
  String get previousLesson => 'Попередній урок';

  @override
  String get signInToTrack => 'Увійдіть, щоб зберігати прогрес';

  @override
  String get markComplete => 'Завершити';

  @override
  String get nextLesson => 'Наступний урок';

  @override
  String get playingNow => 'зараз відтворюється';

  @override
  String sizeBytes(int size) {
    return '$size Б';
  }

  @override
  String sizeKilobytes(String size) {
    return '$size КБ';
  }

  @override
  String sizeMegabytes(String size) {
    return '$size МБ';
  }

  @override
  String get videoFailed => 'Не вдалося відтворити відео.';

  @override
  String get loadingVideo => 'Завантаження відео';

  @override
  String get screenRecording =>
      'Увімкнено запис екрана. Зупиніть його, щоб дивитися далі.';

  @override
  String get videoUnavailable => 'Це відео недоступне.';

  @override
  String get pause => 'Пауза';

  @override
  String get play => 'Відтворити';

  @override
  String get playAgain => 'Переглянути знову';

  @override
  String positionOf(String position, String duration) {
    return '$position з $duration';
  }

  @override
  String playbackSpeedIs(String speed) {
    return 'Швидкість відтворення $speed';
  }

  @override
  String get exitFullScreen => 'Вийти з повного екрана';

  @override
  String get fullScreen => 'На весь екран';

  @override
  String get back10Seconds => 'Назад на 10 секунд';

  @override
  String get forward10Seconds => 'Уперед на 10 секунд';

  @override
  String get captionsTurnOn => 'Увімкнути субтитри';

  @override
  String get captionsTurnOff => 'Вимкнути субтитри';

  @override
  String get videoQuality => 'Якість відео';

  @override
  String get loadingEmbed => 'Завантаження вбудованого вмісту';

  @override
  String embedFrom(String host) {
    return 'Вбудований вміст із $host';
  }

  @override
  String get openFullScreen => 'Відкрити на весь екран';

  @override
  String get interactive => 'Інтерактив';

  @override
  String get embeddedContent => 'Вбудований вміст';

  @override
  String get opensFullScreen => 'Цей вміст відкривається на весь екран.';

  @override
  String get open => 'Відкрити';

  @override
  String get rotateScreen => 'Повернути екран';

  @override
  String get code => 'код';

  @override
  String codeIn(String language) {
    return 'Код мовою $language';
  }

  @override
  String get copyCode => 'Копіювати код';

  @override
  String get codeCopied => 'Код скопійовано';

  @override
  String get copy => 'Копіювати';

  @override
  String get answerTrue => 'Правда';

  @override
  String get answerFalse => 'Хибність';

  @override
  String get submitQuizTitle => 'Здати тест?';

  @override
  String unansweredQuestions(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'На $count запитання ще немає відповіді.',
      many: 'На $count запитань ще немає відповіді.',
      few: 'На $count запитання ще немає відповіді.',
      one: 'На $count запитання ще немає відповіді.',
    );
    return '$_temp0';
  }

  @override
  String get submit => 'Здати';

  @override
  String get timeUp => 'Час вийшов. Ваші відповіді надіслано.';

  @override
  String get leaveQuizTitle => 'Вийти з тесту?';

  @override
  String get leaveQuizMessage => 'Ваші відповіді не буде надіслано.';

  @override
  String get leave => 'Вийти';

  @override
  String get closeQuiz => 'Закрити тест';

  @override
  String get loadingQuiz => 'Завантаження тесту';

  @override
  String timeLeft(String time) {
    return 'Залишилося $time';
  }

  @override
  String get quizNoQuestions => 'У цьому тесті ще немає запитань';

  @override
  String questionPosition(int index, int total) {
    return 'Запитання $index із $total';
  }

  @override
  String get previous => 'Назад';

  @override
  String get submitQuiz => 'Здати тест';

  @override
  String get nextQuestion => 'Далі';

  @override
  String timeLimit(String duration) {
    return 'Обмеження часу: $duration';
  }

  @override
  String passMark(int percent) {
    return 'Прохідний бал $percent%';
  }

  @override
  String get unlimitedAttempts => 'Необмежена кількість спроб';

  @override
  String attemptsUsed(int used, int allowed) {
    return 'Використано спроб: $used з $allowed';
  }

  @override
  String get lastResult => 'Останній результат';

  @override
  String get startQuiz => 'Почати тест';

  @override
  String get startNewAttempt => 'Нова спроба';

  @override
  String get noAttemptsLeft => 'Ви використали всі спроби для цього тесту.';

  @override
  String get youPassed => 'Тест складено';

  @override
  String get notPassedThisTime => 'Цього разу не складено';

  @override
  String get submittedForReview => 'Надіслано на перевірку';

  @override
  String yourScore(String score) {
    return 'Ваш результат: $score%';
  }

  @override
  String passMarkColon(int percent) {
    return 'Прохідний бал: $percent%';
  }

  @override
  String get instructorWillReview => 'Викладач перевірить ваші відповіді.';

  @override
  String get backToCourse => 'Назад до курсу';

  @override
  String get questionNotSupported =>
      'Це запитання не можна показати в застосунку.';

  @override
  String get answerBelow =>
      'Відповідайте нижче. Відповідь зберігається, коли ви переходите далі.';

  @override
  String get chooseAll => 'Виберіть усі правильні варіанти';

  @override
  String get chooseOne => 'Виберіть одну відповідь';

  @override
  String get quiz => 'Тест';

  @override
  String get noDeliveryDays => 'Зараз немає доступних днів доставки.';

  @override
  String get deliveryDate => 'Дата доставки';

  @override
  String get deliveryDateOptional => 'Дата доставки (необов’язково)';

  @override
  String get emptyCartTitle => 'Очистити кошик?';

  @override
  String get emptyCartMessage => 'Усе з кошика буде видалено.';

  @override
  String get emptyCart => 'Очистити кошик';

  @override
  String get orderPlaced => 'Дякуємо! Ваше замовлення оформлено.';

  @override
  String get shopClosedTitle => 'Магазин зараз зачинений';

  @override
  String get tryLater => 'Спробуйте пізніше.';

  @override
  String get cartEmptyTitle => 'Ваш кошик порожній';

  @override
  String get cartEmptyMessage => 'Тут з’являтимуться додані товари.';

  @override
  String get startShopping => 'До покупок';

  @override
  String get choose => 'Вибрати';

  @override
  String get giftMessage => 'Привітання (необов’язково)';

  @override
  String get giftMessageHint => 'Ми додамо його до замовлення.';

  @override
  String get subtotal => 'Проміжна сума';

  @override
  String get deliveryAndTaxes =>
      'Доставка й податки додаються під час оформлення.';

  @override
  String get fixCartItems =>
      'Щоб продовжити, змініть або приберіть позначені вище товари.';

  @override
  String get chooseDeliveryDate => 'Виберіть дату доставки, щоб продовжити.';

  @override
  String removeItem(String name) {
    return 'Прибрати $name';
  }

  @override
  String get customerReviewsShowHere => 'Тут з’являтимуться відгуки покупців.';

  @override
  String get loadingProduct => 'Завантаження товару';

  @override
  String get addedToCart => 'Додано в кошик';

  @override
  String get cartFull => 'Ваш кошик заповнений.';

  @override
  String get viewCart => 'До кошика';

  @override
  String cartWithItems(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Кошик, $count товару',
      many: 'Кошик, $count товарів',
      few: 'Кошик, $count товари',
      one: 'Кошик, $count товар',
    );
    return '$_temp0';
  }

  @override
  String get youMayAlsoLike => 'Вам також сподобається';

  @override
  String get addToCart => 'Додати в кошик';

  @override
  String chooseOptions(String options) {
    return 'Виберіть: $options';
  }

  @override
  String get notAvailableInOptions => 'У такому варіанті немає';

  @override
  String get outOfStock => 'Немає в наявності';

  @override
  String get notSoldInApp => 'Цей товар не продається в застосунку.';

  @override
  String get orderingNotOpen => 'Замовлення в застосунку поки не відкрито.';

  @override
  String get optionsLower => 'параметри';

  @override
  String get listAnd => ' і ';

  @override
  String get productPhoto => 'Фото товару';

  @override
  String productPhotoOf(int index, int total) {
    return 'Фото товару $index із $total';
  }

  @override
  String get quantity => 'Кількість';

  @override
  String get sortBestSelling => 'Найпопулярніші';

  @override
  String get sortTopRated => 'Найкраща оцінка';

  @override
  String get sortName => 'Назва';

  @override
  String get searchProducts => 'Пошук товарів';

  @override
  String get onSale => 'Зі знижкою';

  @override
  String get loadingProducts => 'Завантаження товарів';

  @override
  String get noProductsTitle => 'Товарів не знайдено';

  @override
  String get noProductsMessage => 'Спробуйте інший запит або категорію.';

  @override
  String get loadingMoreProducts => 'Завантажуємо ще товари';

  @override
  String get loadingShop => 'Завантаження магазину';

  @override
  String get shopGettingReady => 'Магазин ще готується';

  @override
  String get newProductsSoon => 'Незабаром тут з’являться нові товари.';

  @override
  String get newArrivals => 'Новинки';

  @override
  String get bestSellers => 'Хіти продажів';

  @override
  String get offer => 'Акція';

  @override
  String wasPrice(String price) {
    return 'було $price';
  }

  @override
  String get inStock => 'В наявності';

  @override
  String get onBackorder => 'Під замовлення';

  @override
  String get onSaleLower => 'зі знижкою';

  @override
  String get outOfStockLower => 'немає в наявності';

  @override
  String get sale => 'Знижка';

  @override
  String get fewer => 'Менше';

  @override
  String quantityIs(int quantity) {
    return 'Кількість $quantity';
  }

  @override
  String get more => 'Більше';

  @override
  String get loadingAppointments => 'Завантаження записів';

  @override
  String get noUpcomingAppointments => 'Майбутніх записів немає';

  @override
  String get noUpcomingAppointmentsMessage =>
      'Запишіться на час — запис з’явиться тут.';

  @override
  String get bookAppointment => 'Записатися';

  @override
  String get noPastAppointments => 'Минулих записів немає';

  @override
  String get upcoming => 'Майбутні';

  @override
  String get past => 'Минулі';

  @override
  String get cancelAppointmentTitle => 'Скасувати цей запис?';

  @override
  String get cancelAppointment => 'Скасувати запис';

  @override
  String get appointmentCancelled => 'Ваш запис скасовано.';

  @override
  String get appointment => 'Запис';

  @override
  String get loadingAppointment => 'Завантаження запису';

  @override
  String get cancelling => 'Скасування';

  @override
  String withStaff(String name) {
    return 'Майстер: $name';
  }

  @override
  String withStaffLower(String name) {
    return 'майстер: $name';
  }

  @override
  String get contactToChange =>
      'Щоб змінити чи скасувати запис, зв’яжіться з нами.';

  @override
  String get tooLateToCancel =>
      'Скасувати в застосунку вже пізно. Щоб змінити запис, зв’яжіться з нами.';

  @override
  String cancelUpTo(String duration) {
    return 'Скасувати можна не пізніше ніж за $duration до початку.';
  }

  @override
  String get gettingReady => 'Готуємося';

  @override
  String get servicesSoon => 'Незабаром тут з’являться послуги для запису.';

  @override
  String get nextAppointment => 'Ваш наступний запис';

  @override
  String get services => 'Послуги';

  @override
  String get ourTeam => 'Наша команда';

  @override
  String get loadingService => 'Завантаження послуги';

  @override
  String get appointmentBooked => 'Вас записано.';

  @override
  String get slotTaken => 'Цей час щойно зайняли. Виберіть інший.';

  @override
  String get withTitle => 'Майстер';

  @override
  String get chooseTime => 'Виберіть час';

  @override
  String get findingTimes => 'Шукаємо вільний час';

  @override
  String bookSlot(String time) {
    return 'Записатися на $time';
  }

  @override
  String dayAtTime(String day, String time) {
    return '$day о $time';
  }

  @override
  String get noTimesThisWeek => 'Цього тижня вільного часу немає';

  @override
  String get tryAnotherWeek =>
      'Спробуйте інший тиждень або будь-якого вільного майстра.';

  @override
  String get nextWeek => 'Наступний тиждень';

  @override
  String get previousWeek => 'Попередній тиждень';

  @override
  String get noTimesThisDay => 'Цього дня вільного часу немає.';

  @override
  String timesIn(String zone) {
    return 'Час вказано за поясом $zone.';
  }

  @override
  String get anyone => 'Будь-хто';

  @override
  String freeTimeCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count вільної години',
      many: '$count вільних годин',
      few: '$count вільні години',
      one: '$count вільний час',
    );
    return '$_temp0';
  }

  @override
  String get noFreeTimes => 'немає вільного часу';

  @override
  String get confirmYourBooking => 'Підтвердьте запис';

  @override
  String get anyoneAvailable => 'Будь-хто з вільних';

  @override
  String get noteForBusiness => 'Примітка для закладу (необов’язково)';

  @override
  String get confirmBooking => 'Підтвердити запис';

  @override
  String get loadingServices => 'Завантаження послуг';

  @override
  String get noServicesYet => 'Послуг поки немає';

  @override
  String get noMatches => 'Нічого не знайдено';

  @override
  String get servicesShowHere => 'Тут з’являтимуться послуги для запису.';

  @override
  String get tryAnotherWord => 'Спробуйте інше слово.';

  @override
  String get searchServices => 'Пошук послуг';

  @override
  String get previewTitle => 'Перегляд застосунку';

  @override
  String get previewInstalledAppOnly => 'Доступно у встановленому застосунку';

  @override
  String get previewWebPageNote =>
      'Вебсторінки, як-от вбудовані відео та сторінки оплати, відкриваються у встановленому застосунку.';

  @override
  String get previewOpenInNewTab => 'Відкрити в новій вкладці';

  @override
  String get previewCheckoutNote =>
      'Оформлення замовлення й оплата працюють у встановленому застосунку. У режимі перегляду платежі не приймаються.';

  @override
  String get previewSignInNote =>
      'Це режим перегляду. Увійдіть за номером для перевірки в магазині застосунків і його кодом. Перегляд не надсилає кодів для входу.';

  @override
  String get previewSignInUnavailable =>
      'Вхід працює у встановленому застосунку. Сервер вашого застосунку поки не може авторизувати користувачів із перегляду.';

  @override
  String get previewNoLink => 'Відкрийте перегляд із панелі Yallapp.';

  @override
  String get previewExpired =>
      'Термін дії цього посилання на перегляд минув. Відкрийте перегляд знову з панелі Yallapp.';

  @override
  String get previewInvalid =>
      'Це посилання на перегляд недійсне. Відкрийте перегляд із панелі Yallapp.';

  @override
  String get previewUnreachable =>
      'Не вдалося завантажити перегляд. Перевірте з’єднання та спробуйте ще раз.';

  @override
  String get previewNoContent =>
      'Виберіть, звідки застосунок бере вміст, на кроці «Website» під час налаштування, а потім перезавантажте перегляд.';

  @override
  String get previewNoPlugin =>
      'Установіть плагін Yallapp на свій сайт WordPress і активуйте в ньому ліцензійний ключ (Yallapp у меню WordPress), а потім перезавантажте перегляд.';

  @override
  String get previewBeingSetUp =>
      'Наша команда налаштовує ваш сайт WordPress. Щойно все буде готово, у перегляді з’явиться вміст вашого застосунку.';

  @override
  String previewApiBlocked(String origin) {
    return 'Перегляду не вдалося отримати вміст вашого застосунку. Якщо ваш сайт або API блокує запити з інших адрес, дозвольте $origin. Як це зробити, описано в посібнику «Connect your own API» в документації Yallapp.';
  }

  @override
  String get wordingBusiness => 'Заклад';

  @override
  String get wordingCustomer => 'Клієнт';

  @override
  String get wordingClinic => 'Клініка';

  @override
  String get wordingPatient => 'Пацієнт';

  @override
  String get clinicDoctor => 'Лікар';

  @override
  String get clinicOurDoctors => 'Наші лікарі';

  @override
  String get clinicVisits => 'Візити';

  @override
  String get clinicVisit => 'Візит';

  @override
  String get clinicBookVisit => 'Записатися на візит';

  @override
  String get clinicNextVisit => 'Ваш наступний візит';

  @override
  String get clinicNoUpcomingVisits => 'Майбутніх візитів немає';

  @override
  String get clinicNoUpcomingVisitsMessage =>
      'Запишіться на візит — він з’явиться тут.';

  @override
  String get clinicNoPastVisits => 'Минулих візитів немає';

  @override
  String get clinicLoadingVisits => 'Завантаження візитів';

  @override
  String get clinicLoadingVisit => 'Завантаження візиту';

  @override
  String get clinicCancelVisit => 'Скасувати візит';

  @override
  String get clinicCancelVisitTitle => 'Скасувати цей візит?';

  @override
  String get clinicVisitCancelled => 'Ваш візит скасовано.';

  @override
  String get clinicVisitBooked => 'Вас записано на візит.';

  @override
  String get clinicAnyDoctor => 'Будь-який лікар';

  @override
  String get clinicAnyDoctorAvailable => 'Будь-який вільний лікар';

  @override
  String get clinicNoteForClinic => 'Примітка для клініки (необов’язково)';

  @override
  String get clinicConfirmVisit => 'Підтвердьте візит';

  @override
  String get intakeTitle => 'Кілька запитань';

  @override
  String intakeIntro(String business) {
    return 'Дайте відповідь перед записом. Ваші відповіді бачитимете лише ви та $business.';
  }

  @override
  String get intakeOptional => 'Необов’язково';

  @override
  String get intakeRequired => 'Дайте відповідь на це запитання.';

  @override
  String get intakeChooseOne => 'Виберіть один варіант.';

  @override
  String intakeTooLong(int max) {
    return 'Не більше $max символів.';
  }

  @override
  String get intakeChooseDate => 'Виберіть дату';

  @override
  String get yourAnswers => 'Ваші відповіді';

  @override
  String answersPrivate(String business) {
    return 'Ці відповіді бачите лише ви та $business.';
  }

  @override
  String get staffSpecialties => 'Спеціалізації';

  @override
  String get staffLanguages => 'Мови';

  @override
  String staffAbout(String name) {
    return 'Про $name';
  }

  @override
  String get staffViewProfile => 'Профіль';

  @override
  String get tabLatest => 'Свіжі';

  @override
  String get tabSaved => 'Збережені';

  @override
  String get newsTopStories => 'Головне';

  @override
  String get newsLatest => 'Свіжі';

  @override
  String get newsAll => 'Усі';

  @override
  String get newsSearchHint => 'Пошук статей';

  @override
  String get loadingArticles => 'Завантаження статей';

  @override
  String get noArticlesTitle => 'Статей поки немає';

  @override
  String get noArticlesMessage => 'Тут з’являтимуться нові статті.';

  @override
  String get noArticlesFoundTitle => 'Статей не знайдено';

  @override
  String get noArticlesFoundMessage => 'Спробуйте інші слова або інший розділ.';

  @override
  String get noSavedTitle => 'Збережених статей немає';

  @override
  String get noSavedMessage =>
      'Торкніться закладки на статті, щоб зберегти її тут і прочитати пізніше, навіть без інтернету.';

  @override
  String get browseArticles => 'Переглянути статті';

  @override
  String get articleSave => 'Зберегти статтю';

  @override
  String get articleUnsave => 'Прибрати зі збережених';

  @override
  String get articleSavedMessage => 'Збережено. Шукайте в розділі «Збережені».';

  @override
  String get articleShare => 'Поділитися';

  @override
  String articleBy(String author) {
    return 'Автор: $author';
  }

  @override
  String get articleOpenOnSite => 'Читати на сайті';

  @override
  String get linkBlocked =>
      'Це посилання веде за межі застосунку, тому його заблоковано.';

  @override
  String get notifyBreakingNews => 'Термінові новини';

  @override
  String get wordingRestaurant => 'Ресторан';

  @override
  String get menuTitle => 'Меню';

  @override
  String get menuSearch => 'Пошук у меню';

  @override
  String get menuBrowse => 'Переглянути меню';

  @override
  String get menuEmptyTitle => 'Страв поки немає';

  @override
  String get menuEmptyMessage => 'Меню незабаром з’явиться.';

  @override
  String get menuLoading => 'Завантаження меню';

  @override
  String get menuMore => 'Більше';

  @override
  String get optionsRequired => 'Обов’язково';

  @override
  String get optionsOptional => 'Необов’язково';

  @override
  String get optionsChooseOne => 'Виберіть 1';

  @override
  String optionsChooseUpTo(int count) {
    return 'Виберіть до $count';
  }

  @override
  String optionsChooseAtLeast(int count) {
    return 'Виберіть щонайменше $count';
  }

  @override
  String optionsAddToCart(String price) {
    return 'Додати в кошик · $price';
  }

  @override
  String optionsMissing(String group) {
    return 'Виберіть: $group';
  }

  @override
  String get optionsPriceNote => 'Остаточну ціну буде підтверджено в кошику.';

  @override
  String get fulfilmentHow => 'Самовивіз або доставка';

  @override
  String get fulfilmentPickup => 'Самовивіз';

  @override
  String get fulfilmentDelivery => 'Доставка';

  @override
  String fulfilmentPickupAt(String address) {
    return 'Забрати за адресою: $address';
  }

  @override
  String get deliveryAddress => 'Адреса доставки';

  @override
  String get deliveryAddressHint => 'Вулиця, будинок і квартира';

  @override
  String get deliveryDistrict => 'Район';

  @override
  String get deliveryNotes => 'Примітка для кур’єра (необов’язково)';

  @override
  String get deliveryFee => 'Вартість доставки';

  @override
  String deliveryMinimum(String amount) {
    return 'Мінімальне замовлення для доставки — $amount.';
  }

  @override
  String get deliveryEnterAddress => 'Введіть адресу доставки.';

  @override
  String get orderTimeTitle => 'Коли';

  @override
  String get orderAsap => 'Якнайшвидше';

  @override
  String orderReadyIn(int minutes) {
    return 'Буде готове приблизно за $minutes хв';
  }

  @override
  String get orderLater => 'Запланувати на пізніше';

  @override
  String get orderChooseTime => 'Виберіть час';

  @override
  String orderToday(String time) {
    return 'Сьогодні $time';
  }

  @override
  String orderTomorrow(String time) {
    return 'Завтра $time';
  }

  @override
  String closedNowOpensAt(String time) {
    return 'Зараз зачинено — відчиниться о $time';
  }

  @override
  String get closedNow => 'Зараз зачинено';

  @override
  String get closedOrderLater => 'Можна замовити на пізніше.';

  @override
  String get closedComeBack => 'Замовляйте, коли ми відчинені.';

  @override
  String get fulfilmentReceived => 'Отримано';

  @override
  String get fulfilmentPreparing => 'Готується';

  @override
  String get fulfilmentReady => 'Готово';

  @override
  String get fulfilmentReadyPickup => 'Можна забирати';

  @override
  String get fulfilmentOutForDelivery => 'Уже в дорозі';

  @override
  String get fulfilmentCompleted => 'Виконано';

  @override
  String get fulfilmentCancelled => 'Скасовано';

  @override
  String get orderCancelledMessage =>
      'Це замовлення скасовано. Якщо маєте запитання, зв’яжіться з нами.';

  @override
  String get orderPickupAsap => 'Самовивіз якнайшвидше';

  @override
  String get orderDeliveryAsap => 'Доставка якнайшвидше';

  @override
  String orderPickupAt(String time) {
    return 'Самовивіз о $time';
  }

  @override
  String orderDeliveryAt(String time) {
    return 'Доставка о $time';
  }

  @override
  String get orderUpdatesNote =>
      'Ми надсилатимемо сповіщення на кожному етапі.';

  @override
  String get orderYourOrder => 'Ваше замовлення';

  @override
  String get orderTotal => 'Усього';

  @override
  String get loadingOrder => 'Завантаження замовлення';

  @override
  String get wordingGym => 'Спортзал';

  @override
  String get wordingMember => 'Клієнт';

  @override
  String get fitnessCoach => 'Тренер';

  @override
  String get fitnessOurCoaches => 'Наші тренери';

  @override
  String get fitnessAnyCoach => 'Будь-який тренер';

  @override
  String get fitnessAnyCoachAvailable => 'Будь-який вільний тренер';

  @override
  String get classesTitle => 'Заняття';

  @override
  String get classesLoading => 'Завантаження занять';

  @override
  String get classesNone => 'Цього дня занять немає';

  @override
  String get classesNoneMessage => 'Виберіть інший день, щоб побачити заняття.';

  @override
  String get classesNextClass => 'Наступне заняття';

  @override
  String get classesNoTimetable => 'Занять поки немає';

  @override
  String classesNoTimetableMessage(String business) {
    return '$business ще не додає заняття в застосунок.';
  }

  @override
  String classSpotsLeft(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Залишилося $count місця',
      many: 'Залишилося $count місць',
      few: 'Залишилося $count місця',
      one: 'Залишилося $count місце',
    );
    return '$_temp0';
  }

  @override
  String get classFull => 'Місць немає';

  @override
  String get classCancelledLabel => 'Скасовано';

  @override
  String get classBookedLabel => 'Ви записані';

  @override
  String get classBook => 'Запис';

  @override
  String get classCancel => 'Скасувати';

  @override
  String classBookName(String name) {
    return 'Записатися: $name';
  }

  @override
  String classCancelName(String name) {
    return 'Скасувати запис на $name';
  }

  @override
  String get classCancelTitle => 'Звільнити місце?';

  @override
  String classCancelMessage(String name, String when) {
    return '$name, $when. Ваше місце зможе зайняти хтось інший.';
  }

  @override
  String get classKeepSpot => 'Залишити місце';

  @override
  String classBooked(String name) {
    return 'Вас записано на $name.';
  }

  @override
  String get classSpotCancelled => 'Ваше місце знову вільне.';

  @override
  String classWith(String name) {
    return 'майстер: $name';
  }

  @override
  String get classSignInToBook => 'Увійдіть, щоб записатися.';

  @override
  String get membershipTitle => 'Абонемент';

  @override
  String get membershipLoading => 'Завантаження абонемента';

  @override
  String get membershipMine => 'Мій абонемент';

  @override
  String get membershipNone => 'Абонемента поки немає';

  @override
  String get membershipNoneMessage =>
      'Виберіть тариф, щоб записуватися на заняття.';

  @override
  String get membershipSignIn =>
      'Увійдіть, щоб переглянути свій абонемент і придбати тариф.';

  @override
  String get membershipUnlimited => 'Необмежені заняття';

  @override
  String membershipClassesLeft(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Залишилося $count заняття',
      many: 'Залишилося $count занять',
      few: 'Залишилося $count заняття',
      one: 'Залишилося $count заняття',
    );
    return '$_temp0';
  }

  @override
  String membershipClasses(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count заняття',
      many: '$count занять',
      few: '$count заняття',
      one: '$count заняття',
    );
    return '$_temp0';
  }

  @override
  String membershipUntil(String date) {
    return 'До $date';
  }

  @override
  String get membershipNoEnd => 'Без дати завершення';

  @override
  String get membershipEnded => 'Завершено';

  @override
  String get membershipCancelled => 'Скасовано';

  @override
  String get membershipActive => 'Активний';

  @override
  String get membershipPlans => 'Тарифи';

  @override
  String get membershipNoPlans =>
      'Зараз тарифи не продаються в застосунку. Запитайте нас, коли завітаєте.';

  @override
  String get membershipBuy => 'Купити';

  @override
  String membershipBuyName(String name) {
    return 'Купити $name';
  }

  @override
  String get membershipPerMonth => 'на місяць';

  @override
  String get membershipPerQuarter => 'на 3 місяці';

  @override
  String get membershipPerYear => 'на рік';

  @override
  String get membershipPack => 'пакет занять';

  @override
  String get membershipBought => 'Ваш абонемент активний.';

  @override
  String get membershipSeePlans => 'Тарифи';

  @override
  String get classGiveBack => 'Звільнити моє місце';

  @override
  String get tabEvents => 'Події';

  @override
  String get tabTickets => 'Мої квитки';

  @override
  String get eventsSearchHint => 'Пошук подій';

  @override
  String get eventsAll => 'Усі';

  @override
  String get eventsListView => 'Список';

  @override
  String get eventsCalendarView => 'Календар';

  @override
  String get loadingEvents => 'Завантаження подій';

  @override
  String get noEventsTitle => 'Поки нічого не заплановано';

  @override
  String get noEventsMessage => 'Тут з’являтимуться нові події.';

  @override
  String get noEventsFoundTitle => 'Подій не знайдено';

  @override
  String get noEventsFoundMessage => 'Спробуйте інші слова або іншу категорію.';

  @override
  String get noEventsOnDay => 'Цього дня подій немає.';

  @override
  String get eventsPreviousMonth => 'Попередній місяць';

  @override
  String get eventsNextMonth => 'Наступний місяць';

  @override
  String eventsOnDay(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count події',
      many: '$count подій',
      few: '$count події',
      one: '$count подія',
    );
    return '$_temp0';
  }

  @override
  String get eventOnline => 'Онлайн';

  @override
  String get eventSoldOut => 'Квитки продано';

  @override
  String get eventCancelledBadge => 'Скасовано';

  @override
  String get eventEndedBadge => 'Завершено';

  @override
  String eventSpotsLeft(int count) {
    return 'Залишилося: $count';
  }

  @override
  String get eventCancelledMessage => 'Цю подію скасовано.';

  @override
  String get eventEndedMessage => 'Ця подія вже минула.';

  @override
  String get eventAddToCalendar => 'У календар';

  @override
  String get eventShare => 'Поділитися';

  @override
  String get eventJoinOnline => 'Приєднатися онлайн';

  @override
  String get eventOnlineNote => 'Посилання для участі є у вашому квитку.';

  @override
  String eventOrganiser(String name) {
    return 'Організатор: $name';
  }

  @override
  String get eventTicketsTitle => 'Квитки';

  @override
  String get eventNoTickets => 'Квитки ще не у продажу.';

  @override
  String get eventGetTickets => 'Отримати квитки';

  @override
  String get eventBuyTickets => 'Купити квитки';

  @override
  String get eventSalesEnded => 'Продаж завершено';

  @override
  String eventSalesEnd(String date) {
    return 'Продаж до $date';
  }

  @override
  String get eventNotInApp => 'Не продається в застосунку';

  @override
  String eventYourTickets(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'У вас $count квитка',
      many: 'У вас $count квитків',
      few: 'У вас $count квитки',
      one: 'У вас $count квиток',
    );
    return '$_temp0';
  }

  @override
  String get eventSeeTickets => 'Мої квитки';

  @override
  String get eventSeeEvent => 'До події';

  @override
  String get ticketsHowMany => 'Кількість квитків';

  @override
  String get ticketsNamesTitle => 'Ім’я на кожному квитку';

  @override
  String ticketNameLabel(int number) {
    return 'Квиток $number';
  }

  @override
  String ticketsGetFree(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Отримати $count безкоштовного квитка',
      many: 'Отримати $count безкоштовних квитків',
      few: 'Отримати $count безкоштовні квитки',
      one: 'Отримати $count безкоштовний квиток',
    );
    return '$_temp0';
  }

  @override
  String get ticketsContinueToPayment => 'До оплати';

  @override
  String get ticketsIssuedMessage =>
      'Готово. Ваші квитки — у розділі «Мої квитки».';

  @override
  String get ticketsPaidMessage =>
      'Оплату отримано. Ваші квитки — у розділі «Мої квитки».';

  @override
  String get ticketsSignInTitle => 'Тут живуть ваші квитки';

  @override
  String get ticketsSignInMessage =>
      'Увійдіть, щоб бачити квитки й показувати їх на вході.';

  @override
  String get noTicketsTitle => 'Квитків поки немає';

  @override
  String get noTicketsMessage =>
      'Отримані квитки з QR-кодом для входу з’являться тут.';

  @override
  String get browseEvents => 'Переглянути події';

  @override
  String get ticketsOfflineNote =>
      'Немає з’єднання: це квитки, збережені на телефоні.';

  @override
  String get ticketStatusValid => 'Дійсний';

  @override
  String get ticketStatusUsed => 'Використаний';

  @override
  String get ticketStatusCancelled => 'Скасовано';

  @override
  String get ticketStatusRefunded => 'Повернено';

  @override
  String refundedAmount(String amount) {
    return 'Повернено $amount';
  }

  @override
  String ticketUsedAt(String time) {
    return 'Вхід о $time';
  }

  @override
  String get ticketShowAtDoor => 'Покажіть цей код на вході';

  @override
  String get ticketCancel => 'Скасувати квиток';

  @override
  String get ticketCancelTitle => 'Скасувати цей квиток?';

  @override
  String get ticketCancelMessage =>
      'Ваше місце знову потрапить у продаж. Це не можна скасувати.';

  @override
  String get ticketCancelledMessage => 'Квиток скасовано.';

  @override
  String ticketQrLabel(String name) {
    return 'QR-код квитка: $name';
  }

  @override
  String get tabCampaigns => 'Збори';

  @override
  String get tabMyDonations => 'Мої пожертви';

  @override
  String get loadingCampaigns => 'Завантаження зборів';

  @override
  String get noCampaignsTitle => 'Зборів поки немає';

  @override
  String get noCampaignsMessage => 'Тут з’являтимуться збори.';

  @override
  String campaignRaisedOf(String raised, String goal) {
    return '$raised з $goal';
  }

  @override
  String campaignRaised(String raised) {
    return 'Зібрано $raised';
  }

  @override
  String campaignDonors(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count донора',
      many: '$count донорів',
      few: '$count донори',
      one: '$count донор',
      zero: 'Донорів поки немає',
    );
    return '$_temp0';
  }

  @override
  String get campaignGoalReached => 'Мету досягнуто';

  @override
  String get campaignEnded => 'Завершено';

  @override
  String campaignEndsOn(String date) {
    return 'До $date';
  }

  @override
  String get donateTitle => 'Пожертвувати';

  @override
  String get donateChooseAmount => 'Виберіть суму';

  @override
  String get donateOtherAmount => 'Інша сума';

  @override
  String donateMinimum(String amount) {
    return 'Мінімальна пожертва — $amount.';
  }

  @override
  String get donateAmountInvalid => 'Введіть суму, наприклад 250.';

  @override
  String get donateChooseOne => 'Виберіть одну із сум.';

  @override
  String get donateOnce => 'Разово';

  @override
  String get donateMonthly => 'Щомісяця';

  @override
  String get donateAnonymous => 'Пожертвувати анонімно';

  @override
  String get donateAnonymousHint =>
      'Ваше ім’я не відображатиметься на сторінці збору.';

  @override
  String get donateMessage => 'Повідомлення (необов’язково)';

  @override
  String get donateMessageHint =>
      'Кілька слів, які буде показано поруч із пожертвою';

  @override
  String donateButton(String amount) {
    return 'Пожертвувати $amount';
  }

  @override
  String get donateOnWebsite => 'Пожертвувати на сайті';

  @override
  String get donateOnWebsiteNote =>
      'Пожертву ви робите на нашому сайті в браузері. Коли закінчите, поверніться в застосунок.';

  @override
  String get donateClosed => 'Цей збір завершено. Дякуємо за підтримку.';

  @override
  String get donateThanks => 'Дякуємо за вашу пожертву!';

  @override
  String get donateFailed =>
      'Не вдалося відкрити сторінку пожертви. Спробуйте ще раз.';

  @override
  String get donateSignInHint =>
      'Спочатку увійдіть, щоб пожертви та квитанції зберігалися в застосунку.';

  @override
  String get recentDonations => 'Останні пожертви';

  @override
  String get anonymousDonor => 'Анонім';

  @override
  String get loadingDonations => 'Завантаження пожертв';

  @override
  String get myDonationsSignInTitle => 'Ваші пожертви';

  @override
  String get myDonationsSignInMessage =>
      'Увійдіть, щоб побачити свої пожертви та квитанції.';

  @override
  String get noDonationsTitle => 'Пожертв поки немає';

  @override
  String get noDonationsMessage =>
      'Тут з’являтимуться пожертви, зроблені після входу, разом із квитанціями.';

  @override
  String get donationReceipt => 'Квитанція';

  @override
  String get downloadReceipt => 'Завантажити квитанцію';

  @override
  String get shipmentTitle => 'Відправлення';

  @override
  String shippedOnDate(String date) {
    return 'Відправлено $date';
  }

  @override
  String trackingNumberLine(String number) {
    return 'Номер відстеження: $number';
  }

  @override
  String get copyTrackingNumber => 'Копіювати номер';

  @override
  String get trackingNumberCopied => 'Номер відстеження скопійовано.';

  @override
  String get trackShipment => 'Відстежити';

  @override
  String waybillLine(String waybill) {
    return 'Накладна: $waybill';
  }

  @override
  String get openWaybill => 'Відкрити накладну';

  @override
  String get donationSeeCampaign => 'До збору';

  @override
  String get notifyCampaignUpdates => 'Новини зборів';

  @override
  String get pageOpenNow => 'Відчинено';

  @override
  String get pageClosedDay => 'Зачинено';

  @override
  String get pageToday => 'Сьогодні';

  @override
  String get pageDirections => 'Маршрут';

  @override
  String get pageWebsite => 'Сайт';

  @override
  String get countdownDays => 'Дні';

  @override
  String get countdownHours => 'Години';

  @override
  String get countdownMinutes => 'Мін.';

  @override
  String get countdownSeconds => 'Сек';

  @override
  String get socialWhatsappChannel => 'Канал WhatsApp';

  @override
  String ratingOutOfFive(int count) {
    return '$count з 5 зірок';
  }

  @override
  String slideOf(int index, int count) {
    return 'Слайд $index із $count';
  }

  @override
  String get privacyGroup => 'Конфіденційність';

  @override
  String get shareUsageStatistics => 'Надсилати статистику використання';

  @override
  String shareUsageNote(String app) {
    return 'Допомагає $app зрозуміти, як користуються застосунком, наприклад які екрани й матеріали відкривають. Ваше ім’я, номер телефону та ел. адреса ніколи не надсилаються.';
  }

  @override
  String get shareLink => 'Поділитися';

  @override
  String get sendCrashReports => 'Надсилати звіти про збої';

  @override
  String get sendCrashReportsHint =>
      'Коли щось іде не так, застосунок надсилає опис помилки, свою версію та тип телефона, щоб це можна було виправити. Ваше ім’я, номер і введений текст не надсилаються ніколи.';

  @override
  String get downloadNeedsInternetVideo =>
      'Відео цього уроку відтворюється з відеосайту, тому потрібен інтернет. Зберегти його для перегляду офлайн не можна.';

  @override
  String get downloadNeedsInternetPage =>
      'У цьому уроці показано вебсторінку, тому потрібен інтернет. Зберегти його для перегляду офлайн не можна.';

  @override
  String get downloadsOff =>
      'У цьому застосунку збереження уроків для офлайн-перегляду недоступне.';

  @override
  String get downloadNotAvailable =>
      'Цей урок не можна зберегти для перегляду офлайн.';

  @override
  String get downloadFailed => 'Завантаження не завершилося. Спробуйте ще раз.';

  @override
  String get downloadWaitsForConnection => 'Очікуємо на з’єднання.';

  @override
  String downloadsSkipped(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other:
          '$count уроку не збережено: їхні відео відтворюються з відеосайту, тому потрібен інтернет.',
      many:
          '$count уроків не збережено: їхні відео відтворюються з відеосайту, тому потрібен інтернет.',
      few:
          '$count уроки не збережено: їхні відео відтворюються з відеосайту, тому потрібен інтернет.',
      one:
          '$count урок не збережено: його відео відтворюється з відеосайту, тому потрібен інтернет.',
    );
    return '$_temp0';
  }

  @override
  String downloadsExpired(int days) {
    return 'Збережені уроки видалено: застосунок не міг перевірити ваш доступ протягом $days дн. Підключіться до інтернету й збережіть їх знову.';
  }

  @override
  String get downloadsTurnedOff =>
      'Збережені уроки видалено: збереження уроків у цьому застосунку більше недоступне.';

  @override
  String downloadsAccessEnded(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count збереженого уроку видалено, бо доступ до них закінчився.',
      many: '$count збережених уроків видалено, бо доступ до них закінчився.',
      few: '$count збережені уроки видалено, бо доступ до них закінчився.',
      one: '$count збережений урок видалено, бо доступ до нього закінчився.',
    );
    return '$_temp0';
  }

  @override
  String get downloadsNotificationRunning => 'Зберігаємо офлайн';

  @override
  String get downloadsNotificationPaused => 'Завантаження призупинено';

  @override
  String get downloadsNotificationDone => 'Доступно офлайн';

  @override
  String get downloadsNotificationDoneBody =>
      'Уроки можна дивитися без інтернету.';

  @override
  String get downloadsNotificationFailed => 'Помилка завантаження';

  @override
  String get downloads => 'Завантаження';

  @override
  String get downloadLesson => 'Зберегти офлайн';

  @override
  String get downloadCourse => 'Зберегти курс офлайн';

  @override
  String downloadSaving(int saved, int total) {
    return 'Зберігаємо офлайн · $saved з $total';
  }

  @override
  String downloadSavingLesson(int percent) {
    return 'Зберігаємо офлайн · $percent%';
  }

  @override
  String get downloadSaved => 'Доступно офлайн';

  @override
  String downloadCourseSaved(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count уроку доступно офлайн',
      many: '$count уроків доступно офлайн',
      few: '$count уроки доступні офлайн',
      one: '$count урок доступний офлайн',
    );
    return '$_temp0';
  }

  @override
  String get downloadQueued => 'Очікує завантаження';

  @override
  String get downloadPaused => 'Призупинено';

  @override
  String get downloadPause => 'Пауза';

  @override
  String get downloadResume => 'Відновити';

  @override
  String get downloadRetry => 'Спробувати ще раз';

  @override
  String get downloadCancel => 'Скасувати завантаження';

  @override
  String get downloadDelete => 'Видалити з телефона';

  @override
  String get downloadsDeleteAll => 'Видалити всі завантаження';

  @override
  String get downloadsDeleteAllConfirm =>
      'Видалити всі збережені уроки з телефона? Їх можна буде зберегти знову, коли буде з’єднання.';

  @override
  String get downloadsDeleteCourseConfirm =>
      'Видалити з телефона збережені уроки цього курсу?';

  @override
  String get delete => 'Видалити';

  @override
  String get downloadsStorage => 'Зайнято пам’яті';

  @override
  String get downloadsWifiOnly => 'Завантажувати лише через Wi-Fi';

  @override
  String get downloadsWifiOnlyHint =>
      'Економить мобільний трафік: завантаження чекають, поки не буде Wi-Fi.';

  @override
  String get downloadsEmptyTitle => 'Завантажень поки немає';

  @override
  String get downloadsEmptyMessage =>
      'Збережіть урок чи весь курс, щоб дивитися й читати без інтернету: знайдіть «Зберегти офлайн» на курсі або уроці.';

  @override
  String downloadsNote(int days) {
    return 'Збережені уроки зберігаються зашифрованими всередині застосунку, ніколи в галереї чи файлах. Вони видаляються, коли доступ до курсу закінчується або після $days дн. без з’єднання.';
  }

  @override
  String downloadsKeptFor(int days) {
    String _temp0 = intl.Intl.pluralLogic(
      days,
      locale: localeName,
      other: 'Зберігатиметься ще $days дня без з’єднання',
      many: 'Зберігатиметься ще $days днів без з’єднання',
      few: 'Зберігатиметься ще $days дні без з’єднання',
      one: 'Зберігатиметься ще $days день без з’єднання',
    );
    return '$_temp0';
  }

  @override
  String get downloadsUnsupported =>
      'Завантаження працюють у застосунку на телефоні.';

  @override
  String get downloadStarted =>
      'Зберігаємо для офлайн-перегляду. Застосунком можна користуватися далі.';

  @override
  String downloadCourseStarted(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Зберігаємо $count уроку офлайн.',
      many: 'Зберігаємо $count уроків офлайн.',
      few: 'Зберігаємо $count уроки офлайн.',
      one: 'Зберігаємо $count урок офлайн.',
      zero: 'Усі доступні вам уроки вже збережено.',
    );
    return '$_temp0';
  }

  @override
  String downloadCourseSize(String lessons, String size) {
    return '$lessons · $size';
  }

  @override
  String sizeGigabytes(String size) {
    return '$size ГБ';
  }

  @override
  String get lessonCompleteOffline =>
      'Позначено завершеним. Надішлемо, коли з’явиться інтернет.';

  @override
  String get reviewCourse => 'Переглянути курс';

  @override
  String courseCompletedOn(String date) {
    return 'Завершено $date';
  }

  @override
  String get courseCompletedTitle => 'Ви завершили цей курс';

  @override
  String get viewCertificate => 'Переглянути сертифікат';

  @override
  String get startCourseAgain => 'Почати курс знову';

  @override
  String get startCourseAgainTitle => 'Почати курс знову?';

  @override
  String get startCourseAgainMessage =>
      'Ваш прогрес у цьому курсі буде очищено: завершені уроки та місця, де зупинилося кожне відео. Запис на курс залишиться, і ви почнете з першого уроку.';

  @override
  String get startCourseAgainConfirm => 'Почати знову';

  @override
  String completedCourseLabel(String title) {
    return '$title, завершено';
  }

  @override
  String get screenProtected =>
      'Цей вміст захищено. Він прихований, поки екран записується або транслюється.';

  @override
  String get screenshotProtected =>
      'Цей вміст захищено: знімки екрана заборонено.';

  @override
  String get fileOpenFailed => 'Не вдалося відкрити файл.';

  @override
  String get fileInAppOnly => 'Цей файл не можна показати тут';

  @override
  String get fileInAppOnlyMessage =>
      'Файли курсу відкриваються лише в застосунку, який показує PDF, зображення й текст. Попросіть викладача надати цей файл у PDF.';

  @override
  String get fileInAppOnlyMessageApp =>
      'Цей файл відкривається лише в застосунку, який показує PDF, зображення й текст. Попросіть надати його в PDF.';

  @override
  String pageOf(int page, int total) {
    return 'Сторінка $page з $total';
  }

  @override
  String get coursePasswordTitle => 'Цей курс захищено паролем';

  @override
  String get coursePasswordWebsite =>
      'Введіть пароль на сайті. Коли приєднаєтеся до курсу там, він відкриється й тут.';

  @override
  String get coursePasswordInApp => 'Його не можна відкрити в застосунку.';

  @override
  String get courseOpenOnWebsite => 'Відкрити на сайті';

  @override
  String get membershipShowAtDoor => 'Покажіть це на вході';

  @override
  String membershipQrLabel(String plan) {
    return 'QR-код вашого абонемента $plan';
  }

  @override
  String get reviewReplyTitle => 'Відповідь академії';

  @override
  String get reviewHiddenNote => 'Приховано академією. Бачите лише ви.';

  @override
  String get qnaHiddenNote => 'Приховано академією. Бачите лише ви.';

  @override
  String get membershipFrozen => 'Заморожено';

  @override
  String membershipFrozenUntil(String date) {
    return 'Заморожено до $date';
  }

  @override
  String get membershipFrozenOpen => 'Заморожено до розморожування';

  @override
  String membershipFreezesOn(String date) {
    return 'Заморожено з $date';
  }

  @override
  String get membershipFrozenAtDoor =>
      'Ваш абонемент заморожено, тож за цим кодом не пустять, доки його не відновлять.';

  @override
  String get tabChat => 'Чат';

  @override
  String get chatTitle => 'Чат';

  @override
  String get chatLoading => 'Завантаження чатів';

  @override
  String get chatEmptyTitle => 'Чатів поки немає';

  @override
  String get chatEmptyMessage => 'Тут з’являтимуться ваші чати.';

  @override
  String chatSignInTitle(String business) {
    return 'Чат із $business';
  }

  @override
  String get chatSignInMessage =>
      'Увійдіть, щоб надсилати повідомлення й отримувати відповіді тут.';

  @override
  String get chatStart => 'Надіслати повідомлення';

  @override
  String get chatCourseGroup => 'Група курсу';

  @override
  String chatMemberCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count учасника',
      many: '$count учасників',
      few: '$count учасники',
      one: '$count учасник',
    );
    return '$_temp0';
  }

  @override
  String get chatNoMessagesTitle => 'Привітайтеся';

  @override
  String get chatNoMessagesMessage =>
      'Тут з’являтимуться надіслані й отримані повідомлення.';

  @override
  String get chatLoadingMessages => 'Завантаження повідомлень';

  @override
  String get chatOlder => 'Показати попередні повідомлення';

  @override
  String get chatAttach => 'Прикріпити';

  @override
  String get chatGallery => 'Фото або відео';

  @override
  String get chatTakePhoto => 'Зробити фото';

  @override
  String get chatRecordVideo => 'Записати відео';

  @override
  String get chatChooseFile => 'Файл';

  @override
  String get chatPhoto => 'Фото';

  @override
  String get chatVideo => 'Відео';

  @override
  String get chatVoice => 'Голосове повідомлення';

  @override
  String get chatFile => 'Файл';

  @override
  String get chatRecord => 'Записати голосове повідомлення';

  @override
  String chatRecording(String time) {
    return 'Запис $time';
  }

  @override
  String get chatStopAndSend => 'Надіслати голосове';

  @override
  String get chatMicDenied =>
      'Щоб записувати голосові повідомлення, дозвольте доступ до мікрофона в налаштуваннях телефона.';

  @override
  String get chatSending => 'Надсилання';

  @override
  String chatUploading(int percent) {
    return 'Надсилання $percent%';
  }

  @override
  String get chatNotSent => 'Не надіслано. Торкніться, щоб повторити.';

  @override
  String get chatDeleted => 'Це повідомлення видалено.';

  @override
  String get chatDeleteMessage => 'Видалити повідомлення';

  @override
  String get chatDeleteConfirm => 'Видалити це повідомлення для всіх?';

  @override
  String get chatReport => 'Поскаржитися';

  @override
  String get chatReportTitle => 'Чому ви скаржитеся на це повідомлення?';

  @override
  String get chatReportSpam => 'Спам';

  @override
  String get chatReportAbuse => 'Образи або цькування';

  @override
  String get chatReportInappropriate => 'Неприйнятний вміст';

  @override
  String get chatReportOther => 'Інше';

  @override
  String chatReported(String business) {
    return 'Дякуємо. $business розгляне це.';
  }

  @override
  String get chatMembers => 'Учасники';

  @override
  String get chatBlock => 'Заблокувати';

  @override
  String get chatUnblock => 'Розблокувати';

  @override
  String chatBlockTitle(String name) {
    return 'Заблокувати $name?';
  }

  @override
  String chatBlockMessage(String name) {
    return 'Ви не бачитимете повідомлень від $name у жодній групі. Цю людину не повідомлять.';
  }

  @override
  String get chatBlocked => 'Заблоковано';

  @override
  String get chatCantSend =>
      'Цей чат можна читати, але писати в ньому не можна.';

  @override
  String get chatTooBig => 'Файл завеликий, щоб його надіслати.';

  @override
  String get chatStorageFull =>
      'Зараз файли не надсилаються. Текст надсилати можна.';

  @override
  String get chatFileType =>
      'Такий тип файлу не можна надіслати. Надішліть фото, відео або файл PDF, Word, Excel, PowerPoint чи текстовий.';

  @override
  String get chatUnavailable => 'Чат зараз недоступний.';

  @override
  String get chatUploadRefused =>
      'Не вдалося надіслати файл. Спробуйте ще раз.';

  @override
  String get chatUploadExpired =>
      'Термін дії посилання для надсилання файлу минув. Спробуйте ще раз.';

  @override
  String get chatPlayVoice => 'Відтворити голосове повідомлення';

  @override
  String get chatPauseVoice => 'Призупинити голосове повідомлення';

  @override
  String chatOpenFile(String name) {
    return 'Відкрити $name';
  }

  @override
  String chatMessageFrom(String name, String text) {
    return '$name: $text';
  }

  @override
  String get chatMore => 'Більше';

  @override
  String chatBlockPerson(String name) {
    return 'Заблокувати $name';
  }

  @override
  String opensOn(String date) {
    return 'Відкриється $date';
  }

  @override
  String accessUntil(String date) {
    return 'Доступ до $date';
  }

  @override
  String get siteMemberships => 'Мої абонементи';

  @override
  String get siteMembershipsNoneTitle => 'Абонементів немає';

  @override
  String get siteMembershipsNoneMessage =>
      'Тут відображаються абонементи й підписки, оформлені на нашому сайті.';

  @override
  String get siteMembershipsManaged =>
      'Керувати абонементами можна на нашому сайті.';

  @override
  String get siteMembershipActive => 'Активний';

  @override
  String get siteMembershipOnHold => 'Призупинено';

  @override
  String get siteMembershipCancelled => 'Скасовано';

  @override
  String siteMembershipRenews(String date) {
    return 'Поновлення $date';
  }

  @override
  String siteMembershipEnds(String date) {
    return 'Діє до $date';
  }

  @override
  String siteMembershipCourses(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count курсу',
      many: '$count курсів',
      few: '$count курси',
      one: '$count курс',
    );
    return '$_temp0';
  }

  @override
  String get courseMembershipTitle => 'Для учасників';

  @override
  String courseMembershipPlans(String plans) {
    return 'Цей курс входить в абонемент на нашому сайті: $plans.';
  }

  @override
  String get courseMembershipAny =>
      'Цей курс входить в абонемент на нашому сайті.';

  @override
  String get courseMembershipWebsite => 'Абонементи на сайті';

  @override
  String get couponHave => 'Маєте купон?';

  @override
  String get couponCode => 'Код купона';

  @override
  String get couponApply => 'Застосувати';

  @override
  String get couponRemove => 'Прибрати купон';

  @override
  String couponApplied(String code) {
    return '$code застосовано';
  }

  @override
  String couponAtCheckout(String code) {
    return '$code буде застосовано під час оформлення.';
  }

  @override
  String couponNotApplied(String code) {
    return '$code не застосовується.';
  }

  @override
  String get cartDiscount => 'Знижка';

  @override
  String get cartShipping => 'Доставка';

  @override
  String get cartTaxes => 'Податки';

  @override
  String get cartTotal => 'Усього';

  @override
  String get plusShippingAtCheckout =>
      'Доставка й податки додаються під час оформлення.';

  @override
  String get notifyOrderUpdates => 'Статус замовлень';

  @override
  String get requestReturn => 'Повернути замовлення';

  @override
  String get returnReasonTitle => 'Чому ви його повертаєте?';

  @override
  String get returnReasonDamaged => 'Прибуло пошкодженим';

  @override
  String get returnReasonWrongItem => 'Не той товар';

  @override
  String get returnReasonNotAsDescribed => 'Не відповідає опису';

  @override
  String get returnReasonNoLongerNeeded => 'Більше не потрібно';

  @override
  String get returnReasonOther => 'Інша причина';

  @override
  String get returnNote => 'Примітка для магазину (необов’язково)';

  @override
  String get returnNoteRequired => 'Напишіть магазину причину';

  @override
  String get sendReturnRequest => 'Надіслати запит';

  @override
  String get returnRequested =>
      'Запит на повернення надіслано. Магазин відповість тут.';

  @override
  String get returnStatusRequested => 'Запит на повернення';

  @override
  String get returnStatusApproved => 'Повернення схвалено';

  @override
  String get returnStatusDeclined => 'Повернення відхилено';

  @override
  String returnShopReply(String reply) {
    return 'Магазин: $reply';
  }

  @override
  String get myPoints => 'Мої бали';

  @override
  String pointsBalance(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count бала',
      many: '$count балів',
      few: '$count бали',
      one: '$count бал',
    );
    return '$_temp0';
  }

  @override
  String pointsWorth(String value) {
    return 'Знижка $value на наступні замовлення';
  }

  @override
  String pointsRule(String spend, String value) {
    return '1 бал за кожні $spend, витрачені на товари. Кожен бал вартий $value.';
  }

  @override
  String cartPointsFrom(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Використати їх можна, коли буде $count бала.',
      many: 'Використати їх можна, коли буде $count балів.',
      few: 'Використати їх можна, коли буде $count бали.',
      one: 'Використати їх можна, коли буде $count бал.',
    );
    return '$_temp0';
  }

  @override
  String cartUsePoints(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Використати $count бала',
      many: 'Використати $count балів',
      few: 'Використати $count бали',
      one: 'Використати $count бал',
    );
    return '$_temp0';
  }

  @override
  String cartPointsWorth(String value) {
    return 'Знижка $value на це замовлення';
  }

  @override
  String get cartPointsDiscount => 'Бали';

  @override
  String get pointsHistory => 'Історія';

  @override
  String get pointsReasonEarned => 'Нараховано';

  @override
  String get pointsReasonUsed => 'Використано';

  @override
  String get pointsReasonGivenBack => 'Повернено';

  @override
  String get pointsReasonTakenBack => 'Списано';

  @override
  String get noPointsYet =>
      'Балів поки немає. Вони нараховуються, коли замовлення виконано.';

  @override
  String orderPointsUsed(int count, String amount) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Використано $count бала: −$amount',
      many: 'Використано $count балів: −$amount',
      few: 'Використано $count бали: −$amount',
      one: 'Використано $count бал: −$amount',
    );
    return '$_temp0';
  }

  @override
  String orderPointsEarned(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Нараховано $count бала',
      many: 'Нараховано $count балів',
      few: 'Нараховано $count бали',
      one: 'Нараховано $count бал',
    );
    return '$_temp0';
  }

  @override
  String cartTaxIncluded(String amount, String tax) {
    return 'Зокрема $tax: $amount';
  }

  @override
  String payOutsideDue(String total, String date, String number) {
    return 'Сплатіть $total до $date, як показано нижче, і вкажіть у платежі номер замовлення $number. Магазин підтвердить замовлення, щойно надійде оплата.';
  }

  @override
  String get pageFormSent => 'Надіслано. Дякуємо.';

  @override
  String get pageFormSignIn => 'Увійти, щоб надіслати';

  @override
  String get pageFormRequired => 'Це поле обов’язкове';

  @override
  String get pageFormInvalidEmail => 'Введіть дійсну ел. адресу';

  @override
  String get pageFormInvalidPhone => 'Введіть дійсний номер телефону';

  @override
  String get pageFormInvalidNumber => 'Введіть число';

  @override
  String get pageFormChooseOne => 'Виберіть один варіант';

  @override
  String storePricePerMonth(String price) {
    return '$price / міс.';
  }

  @override
  String storePricePerYear(String price) {
    return '$price / рік';
  }

  @override
  String get storeSubscribe => 'Підписатися';

  @override
  String get storeMembershipSubscribe =>
      'Оформіть абонемент, щоб відкрити цей курс.';

  @override
  String storeSubscriptionTerms(String store) {
    return 'Оплата спишеться з вашого акаунта $store, коли ви підтвердите покупку. Підписка поновлюється автоматично за тією самою ціною щоперіоду, доки ви її не скасуєте. Керувати нею чи скасувати можна в налаштуваннях акаунта $store.';
  }

  @override
  String get storeManageSubscription => 'Керувати підпискою';

  @override
  String get storeRestorePurchases => 'Відновити покупки';

  @override
  String get storePurchasesGroup => 'Покупки';

  @override
  String get storeRestored => 'Покупки відновлено.';

  @override
  String get storeRestoredNone =>
      'Для цього акаунта немає покупок, які можна відновити.';

  @override
  String get storePending =>
      'Очікуємо на оплату. Доступ відкриється після завершення платежу.';

  @override
  String get storeMembershipActive => 'Ваш абонемент активний.';

  @override
  String get storeRetryLater =>
      'Покупка пройшла. Зараз не вдалося її підтвердити — спробуємо ще раз автоматично.';

  @override
  String get storeInvalidReceipt =>
      'Цю покупку не вдалося використати. Якщо гроші списано, зв’яжіться з нами.';

  @override
  String get storePurchaseInUse =>
      'Ця покупка належить іншому акаунту в цьому застосунку. Увійдіть у нього, щоб скористатися нею.';

  @override
  String get storePurchaseEnded =>
      'Ця покупка завершилася або кошти за неї повернуто.';

  @override
  String get storePurchaseFailed => 'Покупка не пройшла. Спробуйте ще раз.';

  @override
  String get storeUnavailable => 'Покупки зараз недоступні на цьому пристрої.';

  @override
  String get headerSearch => 'Пошук';

  @override
  String get tabSend => 'Надіслати';

  @override
  String get tabShipments => 'Мої відправлення';

  @override
  String get tabCourier => 'Кур’єр';

  @override
  String get sendTitle => 'Відправити посилку';

  @override
  String get sendService => 'Послуга';

  @override
  String get sendPickup => 'Забрати';

  @override
  String get sendDropoff => 'Доставити';

  @override
  String get placeAddress => 'Адреса';

  @override
  String get placeDetails => 'Будинок, поверх, орієнтир (необов’язково)';

  @override
  String get placeUseMyLocation => 'Моє місце';

  @override
  String get placePasteLink => 'Вставити посилання на карту';

  @override
  String get placeOnMap => 'На карті';

  @override
  String get placeLocated => 'Місце вказано';

  @override
  String get placeNotLocated => 'Місце не вказано (необов’язково)';

  @override
  String get placeLocationNeeded =>
      'Вкажіть це місце: своє розташування, посилання на карту або точку на карті. Ціна залежить від відстані.';

  @override
  String get placeRemoveLocation => 'Прибрати';

  @override
  String get pasteLinkTitle => 'Вставити посилання на карту';

  @override
  String get pasteLinkHint =>
      'Посилання Google Maps чи Apple Maps або геолокація з WhatsApp';

  @override
  String get pasteLinkUse => 'Вибрати це місце';

  @override
  String get pasteLinkFailed => 'У цьому посиланні не вдалося знайти місце.';

  @override
  String get locateOff => 'Увімкніть геолокацію в налаштуваннях телефона.';

  @override
  String get locateDenied =>
      'Дозвольте застосунку визначати ваше місце в налаштуваннях телефона.';

  @override
  String get locateFailed =>
      'Не вдалося визначити, де ви. Спробуйте ще раз або вкажіть місце на карті.';

  @override
  String get mapPickTitle => 'Пересуньте карту до потрібного місця';

  @override
  String get mapPickConfirm => 'Вибрати це місце';

  @override
  String get sendZone => 'Район';

  @override
  String get sendRecipient => 'Отримувач';

  @override
  String get recipientName => 'Назва';

  @override
  String get recipientPhone => 'Номер телефону';

  @override
  String get sendParcelSection => 'Посилка';

  @override
  String get parcelSmall => 'Мала';

  @override
  String get parcelMedium => 'Середня';

  @override
  String get parcelLarge => 'Велика';

  @override
  String get parcelDescription => 'Що всередині (необов’язково)';

  @override
  String get sendNotes => 'Примітки для кур’єра (необов’язково)';

  @override
  String get sendPayment => 'Оплата';

  @override
  String get payCash => 'Готівка кур’єру';

  @override
  String get payCard => 'Картка';

  @override
  String get sendPrice => 'Ціна';

  @override
  String get sendPriceCalculating => 'Розраховуємо…';

  @override
  String get sendPriceMissing => 'Введіть обидві адреси, щоб побачити ціну.';

  @override
  String distanceKm(String km) {
    return '$km км';
  }

  @override
  String get sendButton => 'Відправити посилку';

  @override
  String get sendSignIn => 'Увійти, щоб надіслати';

  @override
  String get sendFillPlace => 'Введіть адреси забору та доставки.';

  @override
  String get sendFillRecipient => 'Введіть ім’я та номер телефону отримувача.';

  @override
  String get sendSent => 'Надіслано. Повідомимо, коли кур’єр вирушить.';

  @override
  String get sendPaid => 'Оплачено. Посилка чекає на кур’єра.';

  @override
  String get loadingShipments => 'Завантаження відправлень';

  @override
  String get noShipmentsTitle => 'Відправлень поки немає';

  @override
  String get noShipmentsMessage =>
      'Тут з’являтимуться ваші посилки з усіма етапами.';

  @override
  String get shipmentsSignInTitle => 'Ваші відправлення';

  @override
  String get shipmentsSignInMessage =>
      'Увійдіть, щоб відправляти посилки та стежити за ними.';

  @override
  String shipmentHeading(String reference) {
    return 'Відправлення $reference';
  }

  @override
  String get shipmentAwaitingPayment => 'Очікує оплати';

  @override
  String get shipmentPending => 'Очікує кур’єра';

  @override
  String get shipmentAssigned => 'Кур’єр їде забирати';

  @override
  String get shipmentPickedUp => 'Забрано';

  @override
  String get shipmentOnTheWay => 'У дорозі';

  @override
  String get shipmentDelivered => 'Доставлено';

  @override
  String get shipmentFailed => 'Не вдалося доставити';

  @override
  String get shipmentCancelled => 'Скасовано';

  @override
  String get shipmentCourier => 'Кур’єр';

  @override
  String get callCourier => 'Подзвонити';

  @override
  String get shipmentWaitingCourier => 'Шукаємо кур’єра для вашої посилки.';

  @override
  String trackingCourierAt(String time) {
    return 'Де кур’єр · $time';
  }

  @override
  String get trackingOpenMap => 'Відкрити на карті';

  @override
  String get trackingNoPosition =>
      'Ви побачите, де кур’єр, коли він поділиться своїм місцем.';

  @override
  String get paymentPaid => 'Платні';

  @override
  String get paymentUnpaid => 'Ще не оплачено';

  @override
  String get payNow => 'Сплатити';

  @override
  String get cancelShipment => 'Скасувати відправлення';

  @override
  String get cancelShipmentConfirm => 'Скасувати це відправлення?';

  @override
  String get cancelShipmentYes => 'Так, скасувати';

  @override
  String get keepIt => 'Залишити';

  @override
  String get shipmentCancelledToast => 'Скасовано.';

  @override
  String get shipmentStages => 'Етапи';

  @override
  String get directionsButton => 'Маршрут';

  @override
  String get courierTitle => 'Кур’єр';

  @override
  String get courierOnDuty => 'На зміні';

  @override
  String get courierOffDutyHint =>
      'Ви не на зміні: нові замовлення не пропонуються.';

  @override
  String courierDeliveredToday(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count доставки сьогодні',
      many: '$count доставок сьогодні',
      few: '$count доставки сьогодні',
      one: '$count доставка сьогодні',
      zero: 'Сьогодні ще нічого не доставлено',
    );
    return '$_temp0';
  }

  @override
  String get courierMyJobs => 'Мої завдання';

  @override
  String get courierWaiting => 'Очікують';

  @override
  String get courierDone => 'Готово';

  @override
  String get loadingJobs => 'Завантаження завдань';

  @override
  String get noJobsTitle => 'Тут немає завдань';

  @override
  String get noJobsMessage =>
      'Тут з’являтимуться нові завдання, і ви отримаєте сповіщення.';

  @override
  String get noWaitingTitle => 'Немає завдань, що очікують';

  @override
  String get noWaitingOffDuty => 'Вийдіть на зміну, щоб бачити завдання.';

  @override
  String get notCourierTitle => 'Для наших кур’єрів';

  @override
  String get notCourierMessage =>
      'Цей екран — для кур’єрів компанії. Попросіть компанію додати ваш номер.';

  @override
  String get customerView => 'Режим клієнта';

  @override
  String get sharingLocation =>
      'Поки посилка в дорозі й цей екран відкритий, клієнт бачить, де ви.';

  @override
  String jobTitle(String reference) {
    return 'Завдання $reference';
  }

  @override
  String jobCollect(String amount) {
    return 'Отримати $amount';
  }

  @override
  String jobCollectBanner(String amount) {
    return 'Отримайте $amount готівкою під час доставки.';
  }

  @override
  String get jobPaidByCard => 'Сплачено карткою: нічого не брати.';

  @override
  String get jobPhonesAfterTaking =>
      'Номери з’являться, коли візьмете завдання.';

  @override
  String callSender(String name) {
    return 'Подзвонити $name';
  }

  @override
  String callRecipient(String name) {
    return 'Подзвонити $name';
  }

  @override
  String get jobTake => 'Взяти завдання';

  @override
  String get jobTaken => 'Завдання ваше. Їдьте забирати.';

  @override
  String get jobUpdated => 'Збережено. Клієнта повідомлено.';

  @override
  String get deliveredDone => 'Доставлено. Чудова робота.';

  @override
  String get stepPickedUp => 'Посилку забрано';

  @override
  String get stepOnTheWay => 'Я в дорозі';

  @override
  String get stepDelivered => 'Доставлено';

  @override
  String get stepFailed => 'Не вдалося доставити';

  @override
  String get stepReleased => 'Відмовитися від завдання';

  @override
  String get releaseConfirm =>
      'Відмовитися від цього завдання? Його візьме інший кур’єр.';

  @override
  String get failReasonTitle => 'Чому не вдалося доставити?';

  @override
  String get failReasonHint => 'Наприклад: ніхто не відповів';

  @override
  String get failReasonSend => 'Надіслати';

  @override
  String get courierMode => 'Режим кур’єра';

  @override
  String get tabRestaurants => 'Ресторани';

  @override
  String get tabFoodOrders => 'Мої замовлення';

  @override
  String get tabRestaurantDesk => 'Ресторан';

  @override
  String get restaurantMode => 'Режим ресторану';

  @override
  String get restaurantsSearchHint => 'Пошук ресторанів і страв';

  @override
  String get cuisineAll => 'Усі';

  @override
  String get loadingRestaurants => 'Завантаження ресторанів';

  @override
  String get noRestaurantsTitle => 'Тут поки немає ресторанів';

  @override
  String get noRestaurantsMessage =>
      'Спробуйте інший запит чи кухню або зайдіть пізніше.';

  @override
  String get restaurantClosed => 'Зачинено';

  @override
  String restaurantOpensAt(String time) {
    return 'Відчиниться о $time';
  }

  @override
  String get restaurantBusy => 'Багато замовлень';

  @override
  String get restaurantNoDelivery => 'Не доставляє до вас';

  @override
  String restaurantMinutes(int minutes) {
    return '$minutes хв';
  }

  @override
  String restaurantMinOrder(String amount) {
    return 'Мін. $amount';
  }

  @override
  String restaurantFee(String amount) {
    return 'Доставка $amount';
  }

  @override
  String get dishSoldOut => 'Закінчилося';

  @override
  String get dishPopular => 'Популярне';

  @override
  String get dishNote => 'Примітка для кухні (необов’язково)';

  @override
  String get foodAdded => 'Додано в кошик.';

  @override
  String get cartReplaceTitle => 'Почати новий кошик?';

  @override
  String cartReplaceMessage(String restaurant) {
    return 'У кошику є страви з $restaurant. Якщо додати цю, його буде очищено.';
  }

  @override
  String get cartReplaceYes => 'Новий кошик';

  @override
  String foodViewCart(int count) {
    return 'До кошика ($count)';
  }

  @override
  String get foodCartTitle => 'Ваше замовлення';

  @override
  String get foodCartEmptyTitle => 'Ваш кошик порожній';

  @override
  String get foodCartEmptyMessage => 'Виберіть ресторан і додайте страви.';

  @override
  String get foodDeliverTo => 'Доставити за адресою';

  @override
  String get foodSubtotal => 'Проміжна сума';

  @override
  String get foodDeliveryFee => 'Доставка';

  @override
  String get foodTotal => 'Усього';

  @override
  String get foodTotalMissing => 'Введіть адресу, щоб побачити суму.';

  @override
  String get foodYourPhone => 'Ваш номер телефону для кур’єра';

  @override
  String get foodPlaceOrder => 'Замовити';

  @override
  String get foodSignInToOrder => 'Увійти, щоб замовити';

  @override
  String get foodFillAddress => 'Введіть адресу доставки.';

  @override
  String get foodFillPhone =>
      'Введіть номер телефону, щоб кур’єр міг подзвонити.';

  @override
  String get foodOrderSent => 'Замовлення надіслано в ресторан.';

  @override
  String get foodOrderPaid => 'Оплачено. Замовлення передано в ресторан.';

  @override
  String foodEta(int minutes) {
    return 'Приблизно $minutes хв';
  }

  @override
  String get foodAwaitingPayment => 'Очікує оплати';

  @override
  String get foodPlaced => 'Надіслано в ресторан';

  @override
  String get foodAccepted => 'Готується';

  @override
  String get foodReady => 'Чекає на кур’єра';

  @override
  String get foodPickedUp => 'Забрано';

  @override
  String get foodOnTheWay => 'У дорозі';

  @override
  String get foodDelivered => 'Доставлено';

  @override
  String get foodRejected => 'Не прийнято';

  @override
  String get foodCancelled => 'Скасовано';

  @override
  String get foodFailed => 'Не вдалося доставити';

  @override
  String foodOrderHeading(String reference) {
    return 'Замовлення $reference';
  }

  @override
  String foodReadyAt(String time) {
    return 'Буде готове близько $time';
  }

  @override
  String get rejectClosing => 'Ресторан зачиняється';

  @override
  String get rejectTooBusy => 'Зараз забагато замовлень';

  @override
  String get rejectItemUnavailable => 'Чогось немає в наявності';

  @override
  String get rejectOther => 'Інша причина';

  @override
  String get foodCancel => 'Скасувати замовлення';

  @override
  String get foodCancelConfirm => 'Скасувати це замовлення?';

  @override
  String get foodCancelledToast => 'Замовлення скасовано.';

  @override
  String get foodCallRestaurant => 'Подзвонити в ресторан';

  @override
  String get foodRestaurant => 'Ресторан';

  @override
  String get foodDishes => 'Страви';

  @override
  String get foodWaitingRestaurant =>
      'Очікуємо, поки ресторан прийме замовлення.';

  @override
  String get foodRateTitle => 'Оцініть замовлення';

  @override
  String get rateRestaurant => 'Ресторан';

  @override
  String get rateCourier => 'Кур’єр';

  @override
  String get rateComment => 'Хочете щось додати? (необов’язково)';

  @override
  String get rateSend => 'Надіслати оцінку';

  @override
  String get rateThanks => 'Дякуємо за оцінку.';

  @override
  String get ratePickStars => 'Поставте зірки ресторану.';

  @override
  String foodRated(int stars) {
    return 'Ваша оцінка: $stars з 5.';
  }

  @override
  String rateStar(int stars) {
    return '$stars зір.';
  }

  @override
  String get loadingFoodOrders => 'Завантаження замовлень';

  @override
  String get noFoodOrdersTitle => 'Замовлень поки немає';

  @override
  String get noFoodOrdersMessage => 'Тут з’являтимуться ваші замовлення їжі.';

  @override
  String get foodOrderFood => 'Замовити їжу';

  @override
  String get foodOrdersSignInTitle => 'Увійдіть, щоб побачити замовлення';

  @override
  String get foodOrdersSignInMessage =>
      'Тут видно ваші замовлення та де вони зараз.';

  @override
  String get deskNew => 'Нові';

  @override
  String get deskPreparing => 'Готується';

  @override
  String get deskDone => 'Готові';

  @override
  String get deskAccepting => 'Приймаємо замовлення';

  @override
  String deskPausedUntil(String time) {
    return 'Пауза до $time';
  }

  @override
  String get deskClosedHours => 'Зачинено за графіком';

  @override
  String deskToday(int count, String sales) {
    return 'Сьогодні: замовлень $count · $sales';
  }

  @override
  String get deskPause => 'Призупинити нові замовлення';

  @override
  String get deskPauseFor => 'Призупинити нові замовлення на';

  @override
  String get deskOpenAgain => 'Знову приймати замовлення';

  @override
  String get notRestaurantTitle => 'Для наших ресторанів';

  @override
  String get notRestaurantMessage =>
      'Цей екран — для персоналу ресторанів, для яких ми доставляємо.';

  @override
  String get loadingRestaurantOrders => 'Завантаження замовлень';

  @override
  String get noRestaurantOrdersTitle => 'Тут немає замовлень';

  @override
  String get noRestaurantOrdersMessage =>
      'Нові замовлення з’являтимуться тут одразу.';

  @override
  String get deskAccept => 'Прийняти';

  @override
  String get deskAcceptTitle => 'Буде готове за скільки хвилин?';

  @override
  String get deskAccepted => 'Прийнято. Клієнта повідомлено.';

  @override
  String get deskReject => 'Не можу прийняти';

  @override
  String get deskRejectTitle => 'Чому ви не можете прийняти?';

  @override
  String get deskRejectNote => 'Примітка для клієнта (необов’язково)';

  @override
  String get deskRejected => 'Відхилено. Клієнта повідомлено.';

  @override
  String get deskMarkReady => 'Чекає на кур’єра';

  @override
  String get deskMarkedReady => 'Позначено як готове.';

  @override
  String get deskCustomer => 'Клієнт';

  @override
  String get tabRide => 'Поїздка';

  @override
  String get tabMyRides => 'Мої поїздки';

  @override
  String get tabDriver => 'Водій';

  @override
  String get rideWhereTo => 'Куди?';

  @override
  String get ridePickup => 'Посадка';

  @override
  String get rideDropoff => 'Висадка';

  @override
  String get rideMyLocation => 'Моє місце';

  @override
  String get rideWhen => 'Коли';

  @override
  String get rideNow => 'Зараз';

  @override
  String get rideLater => 'Пізніше';

  @override
  String rideScheduledFor(String time) {
    return 'Посадка о $time';
  }

  @override
  String get rideChooseCar => 'Виберіть авто';

  @override
  String get rideSignInForFares => 'Увійдіть, щоб побачити тарифи.';

  @override
  String get rideFillPlaces =>
      'Вкажіть місця посадки й висадки: своє розташування, посилання на карту або точку на карті.';

  @override
  String rideTrip(String km, int minutes) {
    return '$km км · близько $minutes хв';
  }

  @override
  String get rideMeteredNote => 'Остаточну вартість визначає лічильник';

  @override
  String rideSeats(int seats) {
    String _temp0 = intl.Intl.pluralLogic(
      seats,
      locale: localeName,
      other: '$seats місця',
      many: '$seats місць',
      few: '$seats місця',
      one: '$seats місце',
    );
    return '$_temp0';
  }

  @override
  String ridePickupIn(int minutes) {
    return 'За $minutes хв';
  }

  @override
  String get rideNoneNearby => 'Поруч немає вільних авто';

  @override
  String rideDiscount(String amount) {
    return 'Промокод: знижка $amount';
  }

  @override
  String ridePreviousFee(String amount) {
    return 'Включає $amount за минулу скасовану поїздку';
  }

  @override
  String get ridePromoCode => 'Промокод (необов’язково)';

  @override
  String get rideNotes => 'Примітка для водія';

  @override
  String get rideCardAfter => 'Оплата карткою після завершення поїздки.';

  @override
  String get rideRequest => 'Замовити поїздку';

  @override
  String get rideBook => 'Забронювати поїздку';

  @override
  String get rideScheduled => 'Заброньовано';

  @override
  String get rideSearching => 'Шукаємо водія';

  @override
  String get rideAccepted => 'Водій уже їде';

  @override
  String get rideArrived => 'Водій на місці';

  @override
  String get rideInProgress => 'У дорозі';

  @override
  String get rideCompleted => 'Виконано';

  @override
  String get rideCancelled => 'Скасовано';

  @override
  String get rideNoDriver => 'Водія не знайдено';

  @override
  String get rideSearchingHint => 'Питаємо найближчих водіїв.';

  @override
  String get rideArrivedHint => 'Водій чекає на місці посадки.';

  @override
  String get rideNoDriverHint =>
      'Жоден водій не взяв поїздку. Спробуйте за кілька хвилин.';

  @override
  String get rideTryAgain => 'Спробувати ще раз';

  @override
  String rideHeading(String reference) {
    return 'Поїздка $reference';
  }

  @override
  String get ridePin => 'Ваш код';

  @override
  String get ridePinHint => 'Назвіть водієві цей код під час посадки.';

  @override
  String get rideCall => 'Подзвонити';

  @override
  String rideDriverSeen(String time) {
    return 'Місцезнаходження водія о $time';
  }

  @override
  String get rideShare => 'Поділитися поїздкою';

  @override
  String rideShareText(String url) {
    return 'Стежте за моєю поїздкою: $url';
  }

  @override
  String get rideSos => 'Екстрений виклик';

  @override
  String get rideSosTitle => 'Екстрений виклик';

  @override
  String rideSosMessage(String number) {
    return 'Подзвонити $number? Лише в екстреному випадку.';
  }

  @override
  String get rideSosCall => 'Подзвонити';

  @override
  String get rideCancel => 'Скасувати поїздку';

  @override
  String get rideCancelConfirm => 'Чому ви скасовуєте?';

  @override
  String rideCancelFeeNote(String fee, int minutes) {
    return 'Скасування пізніше ніж за $minutes хв після того, як водій прийняв поїздку, коштує $fee; цю суму буде додано до наступної поїздки.';
  }

  @override
  String get rideReasonChangedPlans => 'Змінилися плани';

  @override
  String get rideReasonDriverLate => 'Водій їде занадто довго';

  @override
  String get rideReasonDriverAsked => 'Водій попросив скасувати';

  @override
  String get rideReasonWrongPlace => 'Неправильне місце посадки';

  @override
  String get rideReasonOther => 'Інше';

  @override
  String get rideCancelledToast => 'Поїздку скасовано.';

  @override
  String rideCancelledFee(String fee) {
    return 'Поїздку скасовано. $fee буде додано до наступної поїздки.';
  }

  @override
  String get rideCancelledByYou => 'Скасовано вами';

  @override
  String get rideCancelledByCompany => 'Скасовано компанією';

  @override
  String rideFeeCharged(String fee) {
    return 'Збір: $fee';
  }

  @override
  String get rideFare => 'Вартість';

  @override
  String get rideFareEstimate => 'Орієнтовна вартість';

  @override
  String get ridePaid => 'Оплачено. Дякуємо.';

  @override
  String get rideRateTitle => 'Як вам водій?';

  @override
  String rideRated(int stars) {
    return 'Ваша оцінка водієві: $stars з 5.';
  }

  @override
  String get myRidesSignInTitle => 'Увійдіть, щоб побачити поїздки';

  @override
  String get myRidesSignInMessage => 'Тут з’являтимуться поїздки та квитанції.';

  @override
  String get loadingRides => 'Завантаження поїздок';

  @override
  String get noRidesTitle => 'Поїздок поки немає';

  @override
  String get noRidesMessage => 'Куди поїдемо?';

  @override
  String get driverTitle => 'Водій';

  @override
  String get riderView => 'Режим пасажира';

  @override
  String get driverMode => 'Режим водія';

  @override
  String get notDriverTitle => 'Для наших водіїв';

  @override
  String get notDriverMessage =>
      'Цей екран — для водіїв компанії. Попросіть компанію додати ваш номер.';

  @override
  String get driverOnline => 'Онлайн';

  @override
  String get driverOfflineHint => 'Вийдіть на лінію, щоб отримувати поїздки.';

  @override
  String driverToday(int rides, String earned) {
    String _temp0 = intl.Intl.pluralLogic(
      rides,
      locale: localeName,
      other: '$rides поїздки сьогодні · $earned',
      many: '$rides поїздок сьогодні · $earned',
      few: '$rides поїздки сьогодні · $earned',
      one: '$rides поїздка сьогодні · $earned',
      zero: 'Сьогодні поїздок ще не було',
    );
    return '$_temp0';
  }

  @override
  String get driverWaiting =>
      'Очікуємо на поїздку. Не закривайте цей екран: поки ви на лінії, ваше місцезнаходження передається.';

  @override
  String get driverSharing =>
      'Поки ви на лінії й цей екран відкритий, ваше місцезнаходження бачать компанія та пасажир.';

  @override
  String get driverOffer => 'Нова поїздка';

  @override
  String driverSecondsLeft(int seconds) {
    return '$seconds с';
  }

  @override
  String driverPickupKm(String km) {
    return '$km км до посадки';
  }

  @override
  String get driverAccept => 'Прийняти';

  @override
  String get driverDecline => 'Відхилити';

  @override
  String get driverOpenRide => 'Відкрити поточну поїздку';

  @override
  String get driverCurrent => 'Поточна';

  @override
  String get driverDone => 'Готові';

  @override
  String get driverEarnings => 'Заробіток';

  @override
  String get driverNoRides => 'Тут немає поїздок';

  @override
  String get driverNoRidesMessage => 'Тут з’являтимуться ваші поїздки.';

  @override
  String get earningsToday => 'Сьогодні';

  @override
  String get earningsWeek => 'Цей тиждень';

  @override
  String get earningsMonth => 'Цей місяць';

  @override
  String get earningsRides => 'Поїздки';

  @override
  String get earningsFares => 'Вартість поїздок';

  @override
  String get earningsCash => 'Отримано готівкою';

  @override
  String get earningsCompany => 'Частка компанії';

  @override
  String get earningsEarned => 'Ваш заробіток';

  @override
  String earningsRidesCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count поїздки',
      many: '$count поїздок',
      few: '$count поїздки',
      one: '$count поїздка',
    );
    return '$_temp0';
  }

  @override
  String get driverArrived => 'Я на місці';

  @override
  String get driverStart => 'Почати поїздку';

  @override
  String get driverEnd => 'Завершити поїздку';

  @override
  String driverWaitingSince(String time) {
    return 'Очікування з $time';
  }

  @override
  String driverCollect(String amount) {
    return 'Отримайте $amount готівкою.';
  }

  @override
  String get driverCardRide => 'Пасажир платить карткою в застосунку.';

  @override
  String get driverRider => 'Пасажир';

  @override
  String get driverPinTitle => 'Код пасажира';

  @override
  String get driverPinHint =>
      'Попросіть пасажира назвати 4-значний код із застосунку.';

  @override
  String get driverCancelTitle => 'Скасувати цю поїздку?';

  @override
  String driverNoShowAfter(int minutes) {
    return 'Якщо пасажир не прийде, скасувати можна через $minutes хв після прибуття. Інакше поїздку отримає інший водій.';
  }

  @override
  String get driverCancelNoShowHint =>
      'Пасажир не прийшов: з нього буде стягнено збір компанії за скасування.';

  @override
  String get driverCantMakeIt => 'Не зможу приїхати';

  @override
  String get driverNoShow => 'Пасажир не прийшов';

  @override
  String get ridePayCash => 'Готівка водієві';

  @override
  String get teachersTitle => 'Викладачі';

  @override
  String get teachersSearch => 'Пошук викладачів і предметів';

  @override
  String get teachersEmpty => 'Тут поки немає викладачів';

  @override
  String get teachersAllSubjects => 'Усі';

  @override
  String get teacherFeatured => 'Рекомендуємо';

  @override
  String teacherCourseCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count курсу',
      many: '$count курсів',
      few: '$count курси',
      one: '$count курс',
      zero: 'Курсів поки немає',
    );
    return '$_temp0';
  }

  @override
  String teacherStudentCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count студента',
      many: '$count студентів',
      few: '$count студенти',
      one: '$count студент',
    );
    return '$_temp0';
  }

  @override
  String teacherFollowerCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count підписника',
      many: '$count підписників',
      few: '$count підписники',
      one: '$count підписник',
    );
    return '$_temp0';
  }

  @override
  String get teacherFollow => 'Підписатися';

  @override
  String get teacherFollowing => 'Ви підписані';

  @override
  String teacherFollowed(String name) {
    return 'Ви дізнаєтеся, коли $name опублікує новий курс.';
  }

  @override
  String teacherCoursesTitle(String name) {
    return 'Курси від $name';
  }

  @override
  String teacherRate(String name) {
    return 'Оцінити $name';
  }

  @override
  String get teacherRateHint =>
      'Щоб оцінити, запишіться на один із курсів цього викладача.';

  @override
  String teacherRated(String name) {
    return 'Дякуємо за оцінку для $name!';
  }

  @override
  String get teacherYourRating => 'Ваша оцінка';

  @override
  String get teachersSeeAll => 'Усі викладачі';

  @override
  String get teachHere => 'Викладати тут';

  @override
  String get teachIntro =>
      'Розкажіть академії, хто ви і що хотіли б викладати. Відповідь з’явиться тут.';

  @override
  String get teachName => 'Ваше ім’я';

  @override
  String get teachBio => 'Про вас';

  @override
  String get teachBioHint => 'Ваш досвід і що ви хотіли б викладати';

  @override
  String get teachSubjects => 'Предмети';

  @override
  String get teachSubjectsHint => 'Через кому, наприклад: арабська, граматика';

  @override
  String get teachSend => 'Надіслати заявку';

  @override
  String get teachPending => 'Заявку надіслано. Академія відповість тут.';

  @override
  String get teachApproved =>
      'Ви тепер викладач академії. Відкрийте вкладку «Викладач».';

  @override
  String get teachDeclined => 'Академія відхилила вашу заявку.';

  @override
  String teachNote(String note) {
    return 'Примітка академії: $note';
  }

  @override
  String get teachApplyAgain => 'Подати знову';

  @override
  String get tabTeacher => 'Викладач';

  @override
  String teacherShare(String percent) {
    return 'Ваша частка: $percent%';
  }

  @override
  String get teacherTabCourses => 'Курси';

  @override
  String get teacherTabQuestions => 'Запитання';

  @override
  String get teacherTabEarnings => 'Заробіток';

  @override
  String get teacherNewCourse => 'Новий курс';

  @override
  String get teacherNoCourses =>
      'Створіть перший курс, додайте уроки та надішліть його академії на перевірку.';

  @override
  String get stageDraft => 'Чернетка';

  @override
  String get stageInReview => 'В академії';

  @override
  String get stageReturned => 'Потрібні зміни';

  @override
  String get stagePublished => 'Опубліковано';

  @override
  String get stageHidden => 'Приховано';

  @override
  String get courseFieldTitle => 'Назва';

  @override
  String get courseFieldDescription => 'Опис';

  @override
  String courseFieldPrice(String currency) {
    return 'Ціна ($currency)';
  }

  @override
  String get courseFieldPriceHint => '0 — курс безкоштовний';

  @override
  String get courseFieldLevel => 'Рівень';

  @override
  String get levelBeginner => 'Початковий';

  @override
  String get levelIntermediate => 'Середній';

  @override
  String get levelAdvanced => 'Високий';

  @override
  String get courseFieldCategory => 'Категорія';

  @override
  String get courseNoCategory => 'Немає';

  @override
  String get courseCreate => 'Створити курс';

  @override
  String get courseSave => 'Зберегти зміни';

  @override
  String get courseEditDetails => 'Редагувати дані';

  @override
  String get courseAddSection => 'Додати розділ';

  @override
  String get courseSectionTitle => 'Назва розділу';

  @override
  String get courseAddLesson => 'Додати урок';

  @override
  String get lessonFieldTitle => 'Назва уроку';

  @override
  String get lessonFieldText => 'Текст (необов’язково)';

  @override
  String get lessonFieldVideo => 'Адреса відео (YouTube, Vimeo або посилання)';

  @override
  String get lessonPickFile => 'Завантажити відео чи PDF';

  @override
  String lessonUploading(int percent) {
    return 'Завантаження… $percent%';
  }

  @override
  String get lessonFieldMinutes => 'Тривалість у хвилинах (необов’язково)';

  @override
  String get lessonFieldPreview => 'Безкоштовний перегляд: доступний до запису';

  @override
  String get lessonNeedsContent => 'Додайте відео, PDF або текст.';

  @override
  String get lessonFileTooBig => 'Файл завеликий.';

  @override
  String get lessonFileType => 'Виберіть відео MP4, MOV чи WebM або PDF.';

  @override
  String get lessonKindVideo => 'Відео';

  @override
  String get lessonKindPdf => 'PDF';

  @override
  String get lessonKindText => 'Текст';

  @override
  String get lessonRemove => 'Видалити урок';

  @override
  String get courseSendForReview => 'На перевірку';

  @override
  String get courseSentForReview =>
      'Надіслано. Академія опублікує курс або напише, що змінити.';

  @override
  String get courseInReviewNote => 'Академія перевіряє цей курс.';

  @override
  String get coursePublishedNote =>
      'Студенти бачать цей курс. Нові уроки з’являються одразу.';

  @override
  String get teacherNoQuestions => 'Запитань від студентів поки немає.';

  @override
  String get questionWaiting => 'Чекають на вас';

  @override
  String get questionAnswered => 'З відповіддю';

  @override
  String get periodLastMonth => 'Минулий місяць';

  @override
  String get periodYear => 'Цей рік';

  @override
  String teacherSold(int count, String amount) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Продано $count · $amount',
      many: 'Продано $count · $amount',
      few: 'Продано $count · $amount',
      one: 'Продано $count · $amount',
      zero: 'Продажів немає',
    );
    return '$_temp0';
  }

  @override
  String teacherRefunds(String amount) {
    return 'Повернення: $amount';
  }

  @override
  String get teacherEarned => 'Ваша частка';

  @override
  String get teacherPaidBy =>
      'Продажі на сторінці оплати академії за вирахуванням повернень. Академія платить вам.';

  @override
  String get teacherEditProfile => 'Редагувати профіль';

  @override
  String get teacherProfileSaved => 'Збережено.';

  @override
  String get tabSchool => 'Школа';

  @override
  String get tabClassroom => 'Клас';

  @override
  String get schoolSignInTitle => 'Увійдіть, щоб побачити свою школу';

  @override
  String get schoolSignInMessage =>
      'Вкажіть номер телефону, який ви дали школі. Батьки бачать кожну свою дитину.';

  @override
  String get schoolNotMemberTitle => 'Цього номера немає в списку школи';

  @override
  String get schoolNotMemberMessage =>
      'Попросіть школу додати номер, з яким ви увійшли, а потім знову відкрийте цю вкладку.';

  @override
  String get schoolNoStudents => 'Учнів поки немає';

  @override
  String get schoolNoStudentsMessage =>
      'Попросіть школу прив’язати дітей до вашого номера.';

  @override
  String get schoolForWorkersTitle => 'Ця вкладка — для учнів і батьків';

  @override
  String get schoolForStaffMessage =>
      'Усе потрібне для роботи — у вкладці «Персонал»: відмітки приходу й виходу, відпустка, новини для персоналу, календар і бібліотека.';

  @override
  String get schoolForTeachersMessage =>
      'Усе потрібне для роботи — у вкладці «Клас»: ваші класи, відмітки приходу й виходу, календар та іспити.';

  @override
  String get schoolOpenStaff => 'До «Персоналу»';

  @override
  String get schoolOpenClassroom => 'До «Класу»';

  @override
  String get schoolToday => 'Сьогодні';

  @override
  String schoolTodayDay(String day) {
    return 'Сьогодні, $day';
  }

  @override
  String get schoolNoLessonsToday => 'Сьогодні уроків немає.';

  @override
  String get schoolEverything => 'Ваша школа';

  @override
  String get schoolHomework => 'Домашні завдання';

  @override
  String get schoolGrades => 'Оцінки';

  @override
  String get schoolAttendance => 'Відвідуваність';

  @override
  String get schoolTimetable => 'Розклад';

  @override
  String get schoolFees => 'Оплата';

  @override
  String get schoolNews => 'Новини школи';

  @override
  String get schoolNoNews => 'Новин поки немає.';

  @override
  String schoolRoom(String room) {
    return 'Кабінет $room';
  }

  @override
  String get schoolNoTimetable => 'Розкладу поки немає';

  @override
  String get schoolNoTimetableMessage =>
      'Школа додає уроки на тиждень — вони з’являться тут.';

  @override
  String feesDue(String amount) {
    return 'До сплати: $amount';
  }

  @override
  String get homeworkDue => 'Здати';

  @override
  String get homeworkDone => 'Виконані';

  @override
  String get homeworkNoneDue => 'Завдань немає. Чудова робота!';

  @override
  String get homeworkNoneDone => 'Домашніх завдань тут поки немає.';

  @override
  String homeworkDueOn(String date) {
    return 'Здати до $date';
  }

  @override
  String get homeworkHandedIn => 'Здано';

  @override
  String get homeworkLate => 'Здано із запізненням';

  @override
  String get homeworkYourWork => 'Що здано';

  @override
  String get homeworkMark => 'Оцінка';

  @override
  String get homeworkAnswer => 'Ваша відповідь';

  @override
  String get homeworkAddPhoto => 'Зробити фото';

  @override
  String get homeworkAddFile => 'Додати PDF або зображення';

  @override
  String get homeworkRemoveFile => 'Прибрати файл';

  @override
  String get homeworkFileType => 'Надішліть фото (JPEG, PNG чи WebP) або PDF.';

  @override
  String get homeworkFileTooBig =>
      'Файл завеликий: фото до 20 МБ, PDF до 200 МБ.';

  @override
  String get homeworkNeedsSomething =>
      'Напишіть відповідь або додайте фото чи PDF.';

  @override
  String get homeworkSend => 'Здати';

  @override
  String get homeworkSendAgain => 'Здати знову';

  @override
  String get homeworkSent => 'Здано. Учитель уже бачить.';

  @override
  String get gradesNone => 'Оцінок поки немає';

  @override
  String get gradesNoneMessage =>
      'Тут з’являтимуться бали, коли вчителі їх виставлять.';

  @override
  String get gradesComing => 'Незабаром';

  @override
  String get assessmentExam => 'Іспит';

  @override
  String get assessmentQuiz => 'Тест';

  @override
  String get assessmentAssignment => 'Завдання';

  @override
  String attendanceSince(String date) {
    return 'З $date';
  }

  @override
  String get attendanceNone => 'Жодного пропуску чи запізнення. Так тримати!';

  @override
  String get attendancePresent => 'Присутність';

  @override
  String get attendanceAbsent => 'Відсутність';

  @override
  String get attendanceLate => 'Запізнення';

  @override
  String get attendanceExcused => 'Поважна причина';

  @override
  String get feesNone => 'Платежів немає';

  @override
  String get feesNoneMessage =>
      'Тут з’являтимуться нараховані школою платежі з квитанцією за кожну оплату.';

  @override
  String get feesStillDue => 'Залишок до сплати';

  @override
  String get feesPayAtSchool =>
      'Сплатіть у школі — платіж з’явиться тут із квитанцією.';

  @override
  String get feeDue => 'До сплати';

  @override
  String feeDueOn(String date) {
    return 'Сплатити до $date';
  }

  @override
  String get feePaid => 'Платні';

  @override
  String feePaidOn(String date) {
    return 'Сплачено $date';
  }

  @override
  String feePay(String amount) {
    return 'Сплатити $amount';
  }

  @override
  String get feePaidThanks => 'Сплачено. Квитанція тут.';

  @override
  String get feeReceipt => 'Квитанція';

  @override
  String get classroomNotTeacher => 'Для вчителів школи';

  @override
  String get classroomNotTeacherMessage =>
      'Школа додає номери своїх учителів; вони входять із ними, і тут з’являються їхні класи.';

  @override
  String get classroomClasses => 'Ваші класи';

  @override
  String get classroomNoClasses =>
      'Класів поки немає: школа додасть вас до розкладу.';

  @override
  String get classroomYourClass => 'Ваш клас';

  @override
  String classroomStudents(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count учня',
      many: '$count учнів',
      few: '$count учні',
      one: '$count учень',
    );
    return '$_temp0';
  }

  @override
  String get classroomTakeAttendance => 'Відвідуваність';

  @override
  String get classroomWrite => 'Написати класу';

  @override
  String classroomWriteTo(String name) {
    return 'Написати $name';
  }

  @override
  String get classroomAssessments => 'Іспити та оцінки';

  @override
  String get classroomGiveHomework => 'Задати домашнє';

  @override
  String get classroomNoHomework => 'Домашнє ще не задано.';

  @override
  String get classroomNewAssessment => 'Новий іспит або тест';

  @override
  String get classroomNoAssessments => 'Іспитів і тестів поки немає.';

  @override
  String classroomHandedIn(int done, int total, int marked) {
    return 'Здали $done з $total · оцінено $marked';
  }

  @override
  String classroomScored(int count, String max) {
    return 'Оцінено: $count · максимум $max';
  }

  @override
  String classroomOutOf(String max) {
    return 'з $max';
  }

  @override
  String get classroomSubject => 'Предмет';

  @override
  String get classroomTitle => 'Назва';

  @override
  String get classroomInstructions => 'Інструкції (необов’язково)';

  @override
  String get classroomDue => 'Здати до';

  @override
  String get classroomDate => 'Дата';

  @override
  String get classroomChooseDay => 'Вибрати';

  @override
  String get classroomFullMark => 'Максимальний бал';

  @override
  String get classroomGive => 'Задати';

  @override
  String get classroomAdd => 'Додати';

  @override
  String get classroomHomeworkMissing =>
      'Виберіть предмет, напишіть назву та виберіть строк здачі.';

  @override
  String get classroomHomeworkGiven => 'Задано. Клас і батьків повідомлено.';

  @override
  String get classroomAssessmentMissing =>
      'Виберіть предмет і вкажіть назву, максимальний бал і день.';

  @override
  String get classroomMessage => 'Повідомлення';

  @override
  String get classroomMessageMissing => 'Напишіть тему та повідомлення.';

  @override
  String get classroomMessageSent => 'Надіслано класу та батькам.';

  @override
  String classroomAttendanceOf(String name) {
    return 'Відвідуваність: $name';
  }

  @override
  String get classroomNotTaken =>
      'Ще не відмічено: усі присутні, доки ви не зміните.';

  @override
  String get classroomNoStudents => 'У цьому класі ще немає учнів.';

  @override
  String get classroomSaveAttendance => 'Зберегти відвідуваність';

  @override
  String get classroomAttendanceSaved =>
      'Збережено. Батьків відсутніх і тих, хто запізнився, повідомлено.';

  @override
  String get classroomNotHandedIn => 'Не здано';

  @override
  String get classroomMarkHint => 'Наприклад, 9/10, A або «Відмінно»';

  @override
  String get classroomFeedback => 'Коментар (необов’язково)';

  @override
  String get classroomMarkMissing => 'Впишіть оцінку.';

  @override
  String get classroomSaveScores => 'Зберегти оцінки';

  @override
  String get classroomScoresSaved =>
      'Збережено. Учнів і батьків повідомлено про нові бали.';

  @override
  String classroomScoreRange(String max) {
    return 'Бал — від 0 до $max.';
  }

  @override
  String taxiNearby(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count таксі поруч',
      many: '$count таксі поруч',
      few: '$count таксі поруч',
      one: '$count таксі поруч',
      zero: 'Поруч немає вільних таксі',
    );
    return '$_temp0';
  }

  @override
  String taxiNearest(int minutes) {
    return 'найближче за $minutes хв';
  }

  @override
  String get taxiWhereFrom => 'Звідки?';

  @override
  String taxiFrom(String place) {
    return 'Звідки: $place';
  }

  @override
  String taxiTo(String place) {
    return 'Куди: $place';
  }

  @override
  String taxiRequestType(String type) {
    return 'Замовити $type';
  }

  @override
  String taxiArrivingIn(int minutes) {
    return 'Прибуде за $minutes хв';
  }

  @override
  String get taxiLive => 'Наживо';

  @override
  String get taxiAvailable => 'Приймаю замовлення';

  @override
  String get taxiSearchHint => 'Пошук місця';

  @override
  String get taxiSearchNone => 'Місць не знайдено. Спробуйте інші слова.';

  @override
  String get taxiChooseOnMap => 'Вибрати на карті';

  @override
  String get taxiOnMap => 'Позначено на карті';

  @override
  String get taxiPlaceFailed => 'Це місце використати не можна. Виберіть інше.';

  @override
  String get assignmentTitle => 'Завдання';

  @override
  String assignmentOutOf(int points) {
    return 'Із $points балів';
  }

  @override
  String assignmentPassScore(int points) {
    return 'Прохідний бал: $points';
  }

  @override
  String get assignmentWaiting => 'Здано. Чекаємо на оцінку вчителя.';

  @override
  String get assignmentReturned =>
      'Учитель повернув роботу. Виправте її та здайте знову.';

  @override
  String assignmentGraded(int score, int max) {
    return 'Оцінка: $score з $max';
  }

  @override
  String get assignmentBelowPass => 'Нижче прохідного бала.';

  @override
  String get assignmentFeedback => 'Примітка вчителя';

  @override
  String get liveClass => 'Онлайн-заняття';

  @override
  String get liveClasses => 'Онлайн-заняття';

  @override
  String get liveUpcoming => 'Незабаром';

  @override
  String get livePast => 'Минулі';

  @override
  String get liveNow => 'Триває зараз';

  @override
  String get liveEnded => 'Це онлайн-заняття завершено.';

  @override
  String get liveJoin => 'Приєднатися до заняття';

  @override
  String get liveJoinSoon => 'Приєднатися можна за 15 хвилин до початку.';

  @override
  String get liveStartsSoon => 'Скоро почнеться. Уже можна приєднатися.';

  @override
  String get liveRecording => 'Переглянути запис';

  @override
  String get liveNone => 'Найближчих онлайн-занять немає.';

  @override
  String get liveNonePast => 'Минулих онлайн-занять поки немає.';

  @override
  String get lockedPreviousNotDone =>
      'Спочатку пройдіть попередні матеріали курсу.';

  @override
  String get lockedAccessEnded => 'Ваш доступ до курсу закінчився.';

  @override
  String get afterPrevious => 'Після попереднього';

  @override
  String get shortAnswerHint => 'Напишіть відповідь';

  @override
  String get quizReviewTitle => 'Ваші відповіді';

  @override
  String quizReviewYours(String answer) {
    return 'Ваша відповідь: $answer';
  }

  @override
  String quizReviewRight(String answer) {
    return 'Правильна відповідь: $answer';
  }

  @override
  String get quizReviewNone => 'Без відповіді';

  @override
  String get quizReviewCorrect => 'Правильно';

  @override
  String get quizReviewWrong => 'Неправильно';

  @override
  String get mapNotShown => 'Карта недоступна';

  @override
  String get placesHome => 'Дім';

  @override
  String get placesWork => 'Робота';

  @override
  String get placesAddHome => 'Додати дім';

  @override
  String get placesAddWork => 'Додати роботу';

  @override
  String get placesSetHome => 'Вкажіть дім';

  @override
  String get placesSetWork => 'Вкажіть роботу';

  @override
  String get placesRecent => 'Нещодавні';

  @override
  String get placesNoSearch =>
      'Виберіть збережене місце, своє розташування або посилання на карту.';

  @override
  String get placeFromLink => 'З посилання на карту';

  @override
  String get rideAdjustPickup => 'Уточнити посадку на карті';

  @override
  String get rideConfirmPickup => 'Підтвердити посадку';

  @override
  String get rideMovePin => 'Пересуньте карту до місця посадки';

  @override
  String rideCarsNearby(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count авто поруч',
      many: '$count авто поруч',
      few: '$count авто поруч',
      one: '$count авто поруч',
      zero: 'Поруч немає вільних авто',
    );
    return '$_temp0';
  }

  @override
  String taxiDropoffIn(int minutes) {
    return 'На місці висадки за $minutes хв';
  }

  @override
  String get rideReceipt => 'Квитанція';

  @override
  String get navigateWith => 'Прокласти маршрут у';

  @override
  String get navigateButton => 'Маршрут';

  @override
  String get navigateToPickup => 'Маршрут до посадки';

  @override
  String get navigateToDropoff => 'Маршрут до висадки';

  @override
  String trackingOnTheWayFrom(String place) {
    return 'Їде від $place до вас';
  }

  @override
  String trackingArrivesIn(int minutes) {
    return 'Прибуде приблизно за $minutes хв';
  }

  @override
  String get certificatePdf => 'Завантажити PDF';

  @override
  String get certificateShare => 'Поділитися сертифікатом';

  @override
  String certificateShareText(String course, String url) {
    return 'Мій сертифікат за курс «$course»: $url';
  }

  @override
  String cohortStarts(String cohort, String date) {
    return '$cohort · старт $date';
  }

  @override
  String get teacherTabGrading => 'Оцінювання';

  @override
  String get gradingToGrade => 'На перевірку';

  @override
  String get gradingGraded => 'Оцінені';

  @override
  String get gradingNone => 'Перевіряти нічого. Чудова робота!';

  @override
  String get gradingNoneGraded => 'Поки нічого не оцінено.';

  @override
  String get gradingSentBackLabel => 'Повернено';

  @override
  String gradingScore(int max) {
    return 'Бал (з $max)';
  }

  @override
  String get gradingNote => 'Примітка учневі';

  @override
  String get gradingSave => 'Зберегти оцінку';

  @override
  String get gradingSendBack => 'Повернути на доопрацювання';

  @override
  String get gradingSaved => 'Оцінено. Учень бачить це в застосунку.';

  @override
  String get gradingSentBack => 'Повернено учневі.';

  @override
  String get gradingNeedsNote => 'Напишіть, що змінити, перш ніж повертати.';

  @override
  String gradingScoreRange(int max) {
    return 'Введіть бал від 0 до $max.';
  }

  @override
  String get reportCard => 'Табель';

  @override
  String reportPeriod(String from, String to) {
    return 'З $from до $to';
  }

  @override
  String get reportOverall => 'Загальний бал';

  @override
  String reportAttendance(int present, int absent, int late, int excused) {
    return 'Відвідуваність: присутність — $present, відсутність — $absent, запізнення — $late, поважні причини — $excused.';
  }

  @override
  String get reportCardNone => 'Оцінок за цей семестр поки немає.';

  @override
  String get classGradebook => 'Журнал оцінок';

  @override
  String get gradebookNone => 'У цьому класі ще немає учнів.';

  @override
  String get gradebookStudent => 'Учень';

  @override
  String get gradebookAbsent => 'Відсутність';

  @override
  String get liveCalendar => 'Календар';

  @override
  String get liveNoneThisDay => 'Цього дня онлайн-занять немає.';

  @override
  String liveClassesCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count онлайн-заняття',
      many: '$count онлайн-занять',
      few: '$count онлайн-заняття',
      one: '$count онлайн-заняття',
    );
    return '$_temp0';
  }

  @override
  String get calendarPrevious => 'Попередній місяць';

  @override
  String get calendarNext => 'Наступний місяць';

  @override
  String couponSaves(String discount, String total) {
    return 'Знижка $discount: ви платите $total.';
  }

  @override
  String get couponContinue => 'Продовжити з купоном';

  @override
  String get couponWithout => 'Продовжити без купона';

  @override
  String get schoolCalendar => 'Календар';

  @override
  String get schoolExams => 'Іспити';

  @override
  String get schoolBehaviour => 'Поведінка';

  @override
  String get calendarMonth => 'Місяць';

  @override
  String get calendarList => 'Список';

  @override
  String get calendarNothingThisDay => 'Цього дня нічого немає';

  @override
  String get calendarNothingAhead =>
      'Найближчими тижнями в календарі нічого немає';

  @override
  String get calendarAllDay => 'Увесь день';

  @override
  String get calendarDayOff => 'Вихідний';

  @override
  String get calendarExamDays => 'Дні іспитів';

  @override
  String get calendarExam => 'Іспит';

  @override
  String get calendarStaffOnly => 'Персонал';

  @override
  String calendarDays(String from, String to) {
    return 'З $from до $to';
  }

  @override
  String calendarItems(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count елемента',
      many: '$count елементів',
      few: '$count елементи',
      one: '$count елемент',
    );
    return '$_temp0';
  }

  @override
  String get examsComing => 'Майбутні';

  @override
  String get examsDone => 'Минулі';

  @override
  String get examsNone => 'Іспитів у розкладі поки немає';

  @override
  String get examsNoneMessage => 'Школа публікує тут розклад іспитів.';

  @override
  String examTime(String starts, String ends, int minutes) {
    return '$starts–$ends · $minutes хв';
  }

  @override
  String get behaviourPoints => 'Бали';

  @override
  String get behaviourMerits => 'Заслуги';

  @override
  String get behaviourNotes => 'Зауваження';

  @override
  String get behaviourNone => 'Заслуг і зауважень поки немає';

  @override
  String get behaviourFromSchool => 'Від школи';

  @override
  String behaviourPointsValue(String points) {
    return '$points балів';
  }

  @override
  String get behaviourWrite => 'Записати заслугу чи зауваження';

  @override
  String behaviourFor(String name) {
    return 'Для $name';
  }

  @override
  String get behaviourCategory => 'Категорія';

  @override
  String get behaviourNoteHint => 'Примітка для батьків (необов’язково)';

  @override
  String get behaviourSaved => 'Збережено. Батьки бачать це в застосунку.';

  @override
  String get behaviourChooseCategory => 'Виберіть категорію';

  @override
  String get behaviourTakeBack => 'Відкликати';

  @override
  String get behaviourTakenBack => 'Відкликано';

  @override
  String get behaviourLatest => 'Свіжі';

  @override
  String get behaviourNoCategories =>
      'Школа ще не створила категорії поведінки';

  @override
  String classroomDayOff(String title) {
    return 'Вихідний: $title. Про відсутність цього дня нікого не повідомляють.';
  }

  @override
  String get schoolBus => 'Шкільний автобус';

  @override
  String get busMorningTrip => 'Ранковий рейс';

  @override
  String get busAfternoonTrip => 'Денний рейс';

  @override
  String busRouteLine(String route, String plate) {
    return '$route · $plate';
  }

  @override
  String busYourStop(String stop, String time) {
    return 'Зупинка: $stop о $time';
  }

  @override
  String get busNotStarted => 'Автобус ще не виїхав.';

  @override
  String get busOnTheWay => 'У дорозі';

  @override
  String busEtaMinutes(int minutes, String stop) {
    return 'Приблизно $minutes хв до зупинки «$stop»';
  }

  @override
  String get busWaitingPosition => 'Очікуємо на місцезнаходження автобуса…';

  @override
  String get busEnded => 'Цей рейс завершено.';

  @override
  String busOnSince(String time) {
    return 'В автобусі з $time';
  }

  @override
  String busGotOffAt(String time) {
    return 'Вихід з автобуса о $time';
  }

  @override
  String get busAbsentToday => 'Відмічено відсутність на цьому рейсі';

  @override
  String busNoTrips(String name) {
    return 'Для $name немає автобуса';
  }

  @override
  String busNoTripsMessage(String name) {
    return 'Школа не додала $name до автобусного маршруту.';
  }

  @override
  String get busStops => 'Зупинки';

  @override
  String get busDutyTitle => 'Автобусні чергування';

  @override
  String get busDutySubtitle => 'Ваші маршрути й рейси на сьогодні';

  @override
  String get busDriver => 'Водій';

  @override
  String get busSupervisor => 'Супровідник';

  @override
  String busStudents(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count учня',
      many: '$count учнів',
      few: '$count учні',
      one: '$count учень',
    );
    return '$_temp0';
  }

  @override
  String get busStart => 'Почати';

  @override
  String get busOpenTrip => 'Відкрити';

  @override
  String get busDone => 'Завершено';

  @override
  String get busWaitingDriver => 'Цей рейс починає водій.';

  @override
  String get busNoRoutes => 'Автобусних маршрутів немає';

  @override
  String get busNoRoutesMessage =>
      'Ви не водите й не супроводжуєте жоден шкільний автобус.';

  @override
  String get busSharing =>
      'Поки цей екран відкритий, телефон передає місцезнаходження автобуса.';

  @override
  String get busLocationOff =>
      'Увімкніть геолокацію, щоб родини бачили автобус.';

  @override
  String get busMarkOn => 'Сів';

  @override
  String get busMarkOff => 'Вийшов';

  @override
  String get busMarkAbsent => 'Відсутність';

  @override
  String busCounts(int boarded, int off, int absent, int riders) {
    return 'Сіли: $boarded · вийшли: $off · відсутні: $absent · усього: $riders';
  }

  @override
  String get busEndTrip => 'Завершити рейс';

  @override
  String get busEndTitle => 'Завершити рейс?';

  @override
  String get busEndMessage => 'Родини перестануть бачити автобус на карті.';

  @override
  String busTripTitle(String route, String trip) {
    return '$route · $trip';
  }

  @override
  String get libraryTitle => 'Бібліотека';

  @override
  String get librarySearchHint => 'Назва, автор або ISBN';

  @override
  String get libraryAll => 'Усі';

  @override
  String libraryAvailable(int count) {
    return 'На полиці: $count';
  }

  @override
  String get libraryAllOut => 'Усі примірники видані';

  @override
  String get libraryEbook => 'Е-книга';

  @override
  String get libraryNoBooks => 'Книг не знайдено';

  @override
  String get libraryNoBooksMessage =>
      'Спробуйте іншу назву, автора чи категорію.';

  @override
  String get libraryBorrowed => 'Узяті книги';

  @override
  String libraryShelf(String shelf) {
    return 'Полиця $shelf';
  }

  @override
  String libraryCopies(int available, int copies) {
    return 'На полиці $available з $copies';
  }

  @override
  String get libraryRead => 'Читати е-книгу';

  @override
  String get libraryReserve => 'Зарезервувати';

  @override
  String get libraryReserveFor => 'Зарезервувати для';

  @override
  String libraryReservedReady(String date) {
    return 'Книгу відкладено для вас у бібліотеці до $date.';
  }

  @override
  String get libraryReservedWaiting =>
      'Зарезервовано. Повідомимо, коли для вас відкладуть примірник.';

  @override
  String libraryHoldReady(String name, String date) {
    return 'Відкладено для $name до $date';
  }

  @override
  String libraryHoldWaiting(String name) {
    return '$name чекає на примірник';
  }

  @override
  String get libraryCancelHold => 'Скасувати резерв';

  @override
  String get libraryOutNow => 'Зараз на руках';

  @override
  String libraryDue(String date) {
    return 'Повернути до $date';
  }

  @override
  String libraryOverdue(String date) {
    return 'Прострочено з $date';
  }

  @override
  String get libraryReservedSection => 'Зарезервовані';

  @override
  String get libraryReturned => 'Повернені раніше';

  @override
  String libraryReturnedOn(String date) {
    return 'Повернено $date';
  }

  @override
  String get libraryNoLoans => 'Узятих книг немає';

  @override
  String get libraryNoLoansMessage =>
      'Тут з’являтимуться книги, видані в бібліотеці, зі строками повернення.';

  @override
  String libraryLoanDays(int days) {
    return 'Книги видаються на $days дн.';
  }

  @override
  String get libraryAbout => 'Про книгу';

  @override
  String get schoolMessages => 'Чати';

  @override
  String get schoolMessagesWithTeachers => 'З учителями';

  @override
  String get schoolMessagesWithFamilies => 'З родинами ваших класів';

  @override
  String get schoolMessagesOff =>
      'Школа не увімкнула повідомлення між учителями та родинами.';

  @override
  String get schoolMessagesOffice => 'Адміністрація школи';

  @override
  String get schoolMessagesOfficeHint => 'Пишіть школі в будь-який час.';

  @override
  String get schoolMessagesTeachers => 'Викладачі';

  @override
  String get schoolMessagesFamilies => 'Батьки та учні';

  @override
  String schoolMessagesParentOf(String names) {
    return 'Батько чи мати: $names';
  }

  @override
  String get schoolMessagesClassTeacher => 'Класний керівник';

  @override
  String get schoolMessagesTeacherFirst =>
      'Спочатку пише вчитель, а потім ви зможете відповісти.';

  @override
  String schoolMessagesHours(String days, String from, String to) {
    return 'Повідомлення можна надсилати: $days, з $from до $to.';
  }

  @override
  String schoolMessagesOpensAt(String when) {
    return 'Ви зможете написати знову: $when.';
  }

  @override
  String get schoolMessagesClosed => 'Школа закрила цю розмову.';

  @override
  String get schoolMessagesNotAllowed =>
      'Зараз школа не дозволяє тут повідомлення.';

  @override
  String get schoolMessagesTextOnly =>
      'Школа дозволяє лише текстові повідомлення.';

  @override
  String get schoolMessagesAdminReads =>
      'Адміністрація школи може читати цю розмову.';

  @override
  String get schoolMessagesPrivate =>
      'Ця розмова приватна: школа читає її, лише якщо поскаржилися на повідомлення в ній.';

  @override
  String get schoolMessagesNone => 'Писати поки нікому.';

  @override
  String get schoolMessagesWriteClass => 'Написати всьому класу';

  @override
  String classMessageTitle(String name) {
    return 'Написати $name';
  }

  @override
  String get classMessageTo => 'Кому надіслати';

  @override
  String get classMessageParents => 'Батькам';

  @override
  String get classMessageStudents => 'Учням';

  @override
  String get classMessageFamilies => 'Батьки та учні';

  @override
  String get classMessageHint =>
      'Кожен отримає повідомлення окремо, а відповіді надходитимуть лише вам.';

  @override
  String classMessageSent(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Надіслано $count людям.',
      many: 'Надіслано $count людям.',
      few: 'Надіслано $count людям.',
      one: 'Надіслано $count людині.',
    );
    return '$_temp0';
  }

  @override
  String classMessageNotInApp(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count людини ще не входили в застосунок.',
      many: '$count людей ще не входили в застосунок.',
      few: '$count людини ще не входили в застосунок.',
      one: '$count людина ще не входила в застосунок.',
    );
    return '$_temp0';
  }

  @override
  String get classMessageMissing => 'Спочатку напишіть повідомлення.';

  @override
  String get checkinTitle => 'Прихід і вихід';

  @override
  String get checkinButton => 'Відмітити прихід';

  @override
  String get checkoutButton => 'Відмітити вихід';

  @override
  String get checkinCardTitle => 'Сьогодні в школі';

  @override
  String get checkinStateNotYet => 'Прихід ще не відмічено';

  @override
  String get checkinStateIn => 'Прихід відмічено';

  @override
  String get checkinStateLeft => 'Вихід відмічено';

  @override
  String get checkinStateAbsent => 'Відсутність';

  @override
  String get checkinStateExcused => 'Поважна причина';

  @override
  String get checkinStateLeave => 'У відпустці';

  @override
  String get checkinStateOff => 'Не навчальний день';

  @override
  String checkinInAt(String time) {
    return 'Прихід о $time';
  }

  @override
  String checkinOutAt(String time) {
    return 'Вихід о $time';
  }

  @override
  String get checkinLate => 'Запізнення';

  @override
  String get checkinLeftEarly => 'Ранній вихід';

  @override
  String checkinTimes(String starts, String ends, String late) {
    return '$starts–$ends · запізнення з $late';
  }

  @override
  String get checkinCodeLabel => 'Код із воріт';

  @override
  String get checkinCodeHint => 'Шість цифр на екрані школи біля воріт';

  @override
  String get checkinWithLocation => 'Використати моє місцезнаходження';

  @override
  String get checkinBothNote =>
      'Школа просить код із воріт і ваше місцезнаходження.';

  @override
  String get checkinLocating => 'Визначаємо ваше місцезнаходження…';

  @override
  String get checkinLocationOff =>
      'Увімкніть геолокацію на телефоні, щоб відмітитися.';

  @override
  String get checkinLocationDenied =>
      'Дозвольте застосунку визначати ваше місцезнаходження, щоб відмітитися.';

  @override
  String get checkinLocationFailed =>
      'Не вдалося визначити ваше місцезнаходження. Спробуйте ще раз.';

  @override
  String checkinDoneOnTime(String time) {
    return 'Прихід відмічено о $time, вчасно.';
  }

  @override
  String checkinDoneLate(String time) {
    return 'Прихід відмічено о $time: запізнення.';
  }

  @override
  String checkinDoneOut(String time) {
    return 'Вихід відмічено о $time.';
  }

  @override
  String checkinDoneEarly(String time) {
    return 'Вихід відмічено о $time, до кінця робочого дня.';
  }

  @override
  String get checkinMonth => 'Цей місяць';

  @override
  String get checkinCountPresent => 'Присутність';

  @override
  String get checkinCountAbsent => 'Відсутність';

  @override
  String get checkinNoDays => 'Цього місяця ще не було навчальних днів.';

  @override
  String checkinCorrected(String reason) {
    return 'Виправлено школою: $reason';
  }

  @override
  String get checkinOff => 'Ваша школа не приймає відмітки в застосунку.';

  @override
  String get checkinNotSchoolDay => 'Сьогодні не ваш навчальний день.';

  @override
  String get checkinAtGate => 'Біля воріт';

  @override
  String get tabStaff => 'Персонал';

  @override
  String get staffNotStaff => 'Для персоналу школи';

  @override
  String get staffNotStaffMessage =>
      'Школа додає номери співробітників; вони входять із ними, і тут з’являється їхня робота.';

  @override
  String get staffWork => 'Ваша робота';

  @override
  String staffDays(String days) {
    return 'Дні: $days';
  }

  @override
  String staffHours(String starts, String ends) {
    return 'Години: $starts–$ends';
  }

  @override
  String get staffDuties => 'Обов’язки';

  @override
  String get staffLeave => 'Заяви на відпустку';

  @override
  String get staffNews => 'Новини персоналу';

  @override
  String get staffNoNews => 'Новин для персоналу поки немає.';

  @override
  String get leaveAsk => 'Попросити відпустку';

  @override
  String get leaveKind => 'Тип відпустки';

  @override
  String get leaveSick => 'Лікарняний';

  @override
  String get leaveAnnual => 'Щорічна';

  @override
  String get leaveOther => 'Інше';

  @override
  String get leaveFirstDay => 'Перший день';

  @override
  String get leaveLastDay => 'Останній день';

  @override
  String get leaveNote => 'Примітка (необов’язково)';

  @override
  String get leaveAddPhoto => 'Фото документа';

  @override
  String get leaveAddFile => 'PDF';

  @override
  String get leaveSend => 'Надіслати заяву';

  @override
  String get leaveSent => 'Надіслано. Школа відповість у застосунку.';

  @override
  String get leaveNone => 'Заяв на відпустку поки немає.';

  @override
  String leaveDays(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count дня',
      many: '$count днів',
      few: '$count дні',
      one: '$count день',
    );
    return '$_temp0';
  }

  @override
  String get leavePending => 'Очікують';

  @override
  String get leaveApproved => 'Схвалено';

  @override
  String get leaveRefused => 'Не схвалено';

  @override
  String get leaveCancelled => 'Відкликано';

  @override
  String get leaveWithdraw => 'Відкликати';

  @override
  String leaveSchoolNote(String note) {
    return 'Школа: $note';
  }

  @override
  String leaveDates(String from, String to) {
    return '$from – $to';
  }

  @override
  String get leaveDatesOrder => 'Останній день не може бути раніше за перший.';

  @override
  String get classroomSyllabus => 'Навчальний план';

  @override
  String get syllabusNone => 'Для цього класу плану ще немає';

  @override
  String get syllabusNoneMessage =>
      'Школа складає план з кожного предмета. Він з’явиться тут, коли буде готовий.';

  @override
  String syllabusCovered(int covered, int total, int percent) {
    return 'Пройдено $covered з $total ($percent%)';
  }

  @override
  String syllabusPlanned(int percent) {
    return 'За планом: $percent% на сьогодні';
  }

  @override
  String syllabusBehind(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Відставання від плану на $count уроку',
      many: 'Відставання від плану на $count уроків',
      few: 'Відставання від плану на $count уроки',
      one: 'Відставання від плану на $count урок',
    );
    return '$_temp0';
  }

  @override
  String get syllabusOnPlan => 'За планом';

  @override
  String get syllabusAhead => 'Випереджає план';

  @override
  String syllabusPlanNow(String topic) {
    return 'Зараз за планом: $topic';
  }

  @override
  String syllabusDays(String from, String to) {
    return '$from – $to';
  }

  @override
  String syllabusCoveredOn(String date) {
    return 'Пройдено $date';
  }

  @override
  String get syllabusNotCovered => 'Ще не пройдено';

  @override
  String get syllabusMarkCovered => 'Позначити пройденим';

  @override
  String get syllabusUnmark => 'Не пройдено';

  @override
  String get syllabusCoveredDay => 'Пройдено';

  @override
  String get syllabusNote => 'Примітка (необов’язково)';

  @override
  String get classroomReports => 'Звіти школі';

  @override
  String get classroomReportsHint =>
      'Про ваших учнів і класи: чернетки, надіслані, повернені та схвалені';

  @override
  String get reportsDrafts => 'Чернетки';

  @override
  String get reportsSent => 'Надіслані';

  @override
  String get reportsReturned => 'Повернені';

  @override
  String get reportsApproved => 'Схвалені';

  @override
  String get reportsNone => 'Тут немає звітів';

  @override
  String get reportsWrite => 'Написати звіт';

  @override
  String get reportsTemplate => 'Шаблон';

  @override
  String get reportsNoTemplates => 'Школа ще не створила шаблони звітів.';

  @override
  String get reportsClass => 'Клас';

  @override
  String get reportsStudent => 'Учень';

  @override
  String get reportsSubject => 'Предмет (необов’язково)';

  @override
  String get reportsNoSubject => 'Без предмета';

  @override
  String get reportsStart => 'Почати звіт';

  @override
  String get reportsChooseMissing =>
      'Виберіть шаблон, клас і, для звіту про учня, самого учня.';

  @override
  String get reportsSaveDraft => 'Зберегти чернетку';

  @override
  String get reportsSend => 'Надіслати в школу';

  @override
  String get reportsNoteForSchool => 'Примітка для школи (необов’язково)';

  @override
  String get reportsDraftSaved => 'Чернетку збережено.';

  @override
  String get reportsSentDone => 'Надіслано в школу.';

  @override
  String get reportsDelete => 'Видалити чернетку';

  @override
  String get reportsDeleteConfirm => 'Видалити цю чернетку?';

  @override
  String get reportsDeleted => 'Чернетку видалено.';

  @override
  String get reportsRead => 'Прочитано школою';

  @override
  String get reportsNotRead => 'Ще не прочитано';

  @override
  String get reportsShared => 'Показано батькам';

  @override
  String get reportsFromSchool => 'Школа';

  @override
  String get reportsFromYou => 'Ви';

  @override
  String get reportsComments => 'Коментарі';

  @override
  String get reportsLocked =>
      'Звіт уже в школі. Змінити його можна, якщо його повернуть.';

  @override
  String get reportsReturnedBanner =>
      'Школа повернула звіт на доопрацювання: прочитайте коментар, змініть звіт і надішліть знову.';

  @override
  String reportsRatingOf(int value) {
    return '$value з 5';
  }

  @override
  String reportsPeriod(String from, String to) {
    return '$from – $to';
  }

  @override
  String reportsRequiredMissing(String label) {
    return 'Заповніть «$label» перед надсиланням.';
  }

  @override
  String get schoolReports => 'Звіти вчителів';

  @override
  String get schoolReportsNone => 'Опублікованих звітів поки немає';

  @override
  String get schoolReportsNoneMessage =>
      'Коли школа поділиться звітом учителя про вашу дитину, він з’явиться тут.';

  @override
  String schoolReportsBy(String name) {
    return 'Організатор: $name';
  }

  @override
  String get schoolReportsParentsOnly => 'Школа ділиться ними з батьками учня.';

  @override
  String get syllabusSaved => 'Збережено.';

  @override
  String get bundles => 'Набори';

  @override
  String bundleCourseCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count курсу',
      many: '$count курсів',
      few: '$count курси',
      one: '$count курс',
    );
    return '$_temp0';
  }

  @override
  String bundleInsteadOf(String price) {
    return 'Замість $price';
  }

  @override
  String get bundlePrice => 'Ціна набору';

  @override
  String get bundleBuy => 'Купити набір';

  @override
  String get bundleCoursesIn => 'Курси в цьому наборі';

  @override
  String bundleOwnedSome(int count) {
    return '$count із цих курсів уже ваші: вони залишаться у вас, а набір додасть решту.';
  }

  @override
  String get bundleOwned => 'Усі курси цього набору вже ваші.';

  @override
  String get bundleEnrolled =>
      'Вас записано на всі курси набору. Успіхів у навчанні!';

  @override
  String get bundleMyCourses => 'До «Моїх курсів»';

  @override
  String get bundleAlsoIn => 'Також у наборі';

  @override
  String get bundleNotSold => 'Цей набір не можна купити в застосунку.';

  @override
  String get loadingBundle => 'Завантаження набору…';

  @override
  String get couponFree => 'З купоном це безкоштовно: платити не потрібно.';

  @override
  String get couponEnrollFree => 'Записатися безкоштовно';

  @override
  String get attemptAwaitingResults => 'Результати після закриття іспиту';

  @override
  String get learningPaths => 'Навчальні траєкторії';

  @override
  String get noLearningPaths => 'Навчальних траєкторій поки немає';

  @override
  String pathProgress(int done, int total) {
    return 'Завершено курсів: $done з $total';
  }

  @override
  String get pathInOrder => 'Проходьте ці курси по черзі';

  @override
  String get pathLocked => 'Відкриється після попереднього курсу';

  @override
  String get courseDoneLabel => 'Завершено';

  @override
  String get prerequisitesTitle => 'Спочатку завершіть ці курси';

  @override
  String get prerequisitesHint => 'Записатися можна після їх завершення.';

  @override
  String finalScore(int score) {
    return 'Підсумковий бал: $score%';
  }

  @override
  String finalScoreNeeded(int score, int min) {
    return 'Підсумковий бал: $score% · для завершення потрібно $min%';
  }

  @override
  String get achievementsTitle => 'Бали та відзнаки';

  @override
  String pointsCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count бала',
      many: '$count балів',
      few: '$count бали',
      one: '$count бал',
    );
    return '$_temp0';
  }

  @override
  String streakDays(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Серія: $count дня',
      many: 'Серія: $count днів',
      few: 'Серія: $count дні',
      one: 'Серія: $count день',
    );
    return '$_temp0';
  }

  @override
  String bestStreak(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Найкраща серія: $count дня',
      many: 'Найкраща серія: $count днів',
      few: 'Найкраща серія: $count дні',
      one: 'Найкраща серія: $count день',
    );
    return '$_temp0';
  }

  @override
  String get badgesTitle => 'Відзнаки';

  @override
  String get badgeNotYet => 'Ще ні';

  @override
  String get badgeFirstLesson => 'Перший урок';

  @override
  String get badgeFirstQuiz => 'Перший складений тест';

  @override
  String get badgePerfectQuiz => 'Ідеальний тест';

  @override
  String get badgeFirstAssignment => 'Перше завдання';

  @override
  String get badgeStreak7 => '7 днів поспіль';

  @override
  String get badgeCourseCompleted => 'Курс завершено';

  @override
  String get badgePathCompleted => 'Траєкторію завершено';

  @override
  String get badgePoints500 => '500 балів';

  @override
  String get leaderboardTitle => 'Рейтинг';

  @override
  String get leaderboardCourse => 'Курс';

  @override
  String get leaderboardCohort => 'Мій потік';

  @override
  String leaderboardRank(int rank, int total) {
    return 'Ваше місце: #$rank з $total';
  }

  @override
  String get leaderboardEmpty => 'У рейтингу поки нікого немає';

  @override
  String get leaderboardPrivacy =>
      'Показуються лише імена та перша літера прізвища.';

  @override
  String get leaderboardYou => 'Ви';

  @override
  String get myNotes => 'Мої нотатки';

  @override
  String get notesTitle => 'Нотатки';

  @override
  String get notesPrivate => 'Ваші нотатки бачите лише ви.';

  @override
  String get noNotes => 'Нотаток поки немає';

  @override
  String get noteHint => 'Запишіть нотатку для себе';

  @override
  String get addNote => 'Додати нотатку';

  @override
  String noteAt(String time) {
    return 'На $time';
  }

  @override
  String get editNote => 'Змінити нотатку';

  @override
  String get deleteNote => 'Видалити нотатку';

  @override
  String get bookmarkLesson => 'Додати закладку';

  @override
  String get removeBookmark => 'Прибрати закладку';

  @override
  String get bookmarksTitle => 'Закладки';

  @override
  String get lessonDiscussion => 'Обговорення';

  @override
  String discussionCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count запитання',
      many: '$count запитань',
      few: '$count запитання',
      one: '$count запитання',
      zero: 'Запитань поки немає',
    );
    return '$_temp0';
  }

  @override
  String get askAboutLesson => 'Запитати про цей урок';

  @override
  String get pinnedLabel => 'Закріплено';

  @override
  String get pinQuestion => 'Закріпити';

  @override
  String get unpinQuestion => 'Відкріпити';

  @override
  String get deleteQuestion => 'Видалити запитання';

  @override
  String get deleteAnswer => 'Видалити відповідь';

  @override
  String get deleteConfirm => 'Видалити? Це не можна скасувати.';

  @override
  String get examLabel => 'Іспит';

  @override
  String examOpensAt(String time) {
    return 'Відкриється $time';
  }

  @override
  String examClosesAt(String time) {
    return 'Закриється $time';
  }

  @override
  String get examNotOpen => 'Іспит ще не відкрито';

  @override
  String get examClosed => 'Іспит закрито';

  @override
  String get examResume => 'Повернутися до іспиту';

  @override
  String examResultsAt(String time) {
    return 'Результати з’являться $time';
  }

  @override
  String get examTimeUp => 'Час вийшов: відповіді надійшли запізно.';

  @override
  String get examTimedHint => 'Час іде, навіть якщо ви вийдете із застосунку.';

  @override
  String get rubricTitle => 'Критерії оцінювання';

  @override
  String rubricPoints(int points, int max) {
    return '$points з $max';
  }

  @override
  String rubricLevelPoints(String level, int points) {
    return '$level · $points';
  }

  @override
  String get rubricChooseAll => 'Виберіть рівень для кожного критерію';

  @override
  String rubricTotal(int score, int max) {
    return 'Бал: $score з $max';
  }

  @override
  String tryOf(int attempt, int total) {
    return 'Спроба $attempt з $total';
  }

  @override
  String triesLeft(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Можна здати ще $count раза.',
      many: 'Можна здати ще $count разів.',
      few: 'Можна здати ще $count рази.',
      one: 'Можна здати ще $count раз.',
    );
    return '$_temp0';
  }

  @override
  String get handInAgain => 'Здати знову';

  @override
  String get tabParent => 'Батьки';

  @override
  String get parentNotParentTitle => 'Для батьків учнів';

  @override
  String get parentNotParentMessage =>
      'Школа не додала цей номер як номер батьків. Попросіть школу прив’язати його до ваших дітей.';

  @override
  String get parentChildrenTitle => 'Ваші діти — у вкладці «Батьки»';

  @override
  String get parentChildrenMessage =>
      'День кожної дитини, згоди на підпис, пропуски з поважної причини та хто її забирає.';

  @override
  String get parentOpen => 'Відкрити вкладку «Батьки»';

  @override
  String parentDayOff(String title) {
    return 'Сьогодні вихідний: $title';
  }

  @override
  String parentPicksUpToday(String name) {
    return 'Сьогодні забирає: $name';
  }

  @override
  String get parentAtTheGate => 'Біля воріт';

  @override
  String parentHomeworkDue(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count домашнього завдання',
      many: '$count домашніх завдань',
      few: '$count домашні завдання',
      one: '$count домашнє завдання',
      zero: 'Домашніх завдань немає',
    );
    return '$_temp0';
  }

  @override
  String get parentLatestGrades => 'Останні оцінки';

  @override
  String parentBehaviourPoints(int points) {
    return '$points балів';
  }

  @override
  String get parentLibraryBooks => 'Бібліотечні книги';

  @override
  String parentBookDue(String date) {
    return 'Повернути до $date';
  }

  @override
  String parentBookOverdue(String date) {
    return 'Прострочено з $date';
  }

  @override
  String get parentBusOnTheWay => 'Автобус уже в дорозі';

  @override
  String get parentComing => 'Незабаром';

  @override
  String parentEverything(String name) {
    return 'Усе про $name';
  }

  @override
  String get parentSlips => 'Згоди батьків';

  @override
  String parentSlipsWaiting(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count на підпис',
      many: '$count на підпис',
      few: '$count на підпис',
      one: '$count на підпис',
      zero: 'Нічого підписувати',
    );
    return '$_temp0';
  }

  @override
  String get parentExcuses => 'Пояснення пропусків';

  @override
  String get parentExcusesSubtitle => 'Один чи кілька днів із причиною';

  @override
  String get parentPickup => 'Хто забирає';

  @override
  String parentPickupPeople(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count людини',
      many: '$count людей',
      few: '$count людини',
      one: '$count людина',
      zero: 'Ще нікого не вказано',
    );
    return '$_temp0';
  }

  @override
  String parentReportsCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Опубліковано: $count',
      many: 'Опубліковано: $count',
      few: 'Опубліковано: $count',
      one: 'Опубліковано: $count',
      zero: 'Поки нічого не опубліковано',
    );
    return '$_temp0';
  }

  @override
  String slipDue(String date) {
    return 'Відповісти до $date';
  }

  @override
  String get slipClosed => 'Закрито';

  @override
  String slipFee(String note) {
    return 'Внесок: $note';
  }

  @override
  String get slipYes => 'Так, даю згоду';

  @override
  String get slipNo => 'Ні';

  @override
  String slipSignedYes(String name) {
    return 'Згода: $name';
  }

  @override
  String slipSignedNo(String name) {
    return 'Відмова: $name';
  }

  @override
  String get slipNotAnswered => 'Без відповіді';

  @override
  String slipAgree(String child, String title) {
    return '$child може брати участь: $title.';
  }

  @override
  String slipDecline(String child, String title) {
    return '$child не братиме участі: $title.';
  }

  @override
  String get slipYourName => 'Ваше ім’я';

  @override
  String get slipSign => 'Підписати';

  @override
  String get slipSigned => 'Підписано. Школа бачить вашу відповідь.';

  @override
  String get slipsNone => 'Згод на підпис немає.';

  @override
  String get slipNameNeeded => 'Підпишіться своїм іменем.';

  @override
  String get excuseNew => 'Пояснити пропуск';

  @override
  String get excuseFirstDay => 'Перший день';

  @override
  String get excuseLastDay => 'Останній день';

  @override
  String get excuseReason => 'Причина';

  @override
  String get excuseAddPhoto => 'Фото записки';

  @override
  String get excuseAddFile => 'PDF';

  @override
  String get excuseSend => 'Надіслати в школу';

  @override
  String get excuseSent => 'Надіслано. Школа відповість у застосунку.';

  @override
  String get excuseReasonNeeded => 'Напишіть причину.';

  @override
  String get excusePending => 'Очікують';

  @override
  String get excuseAccepted => 'Поважна причина';

  @override
  String get excuseDeclined => 'Не прийнято';

  @override
  String get excuseWithdrawn => 'Відкликано';

  @override
  String get excuseWithdraw => 'Відкликати';

  @override
  String get excusesNone => 'Пояснень не надсилали.';

  @override
  String excuseSchoolNote(String note) {
    return 'Школа: $note';
  }

  @override
  String pickupIntro(String name) {
    return 'Хто може забирати $name зі школи. Школа бачить цей список біля воріт.';
  }

  @override
  String get pickupNone => 'У списку поки нікого немає.';

  @override
  String get pickupAdd => 'Додати людину';

  @override
  String get pickupName => 'Назва';

  @override
  String get pickupRelation => 'Ким доводиться';

  @override
  String get pickupPhone => 'Телефон';

  @override
  String get pickupPhoto => 'Додати фото';

  @override
  String get pickupRemove => 'Прибрати';

  @override
  String get pickupSaved => 'Збережено. Школа бачить список.';

  @override
  String get pickupNameNeeded => 'Напишіть ім’я.';

  @override
  String get pickupOneDay => 'Лише на один день';

  @override
  String get pickupOneDayIntro =>
      'Якогось дня забирає хтось інший? Повідомте школу — вона побачить це в списку на той день.';

  @override
  String get pickupDay => 'День';

  @override
  String get pickupNote => 'Примітка для школи';

  @override
  String get pickupTell => 'Повідомити школу';

  @override
  String get pickupTold => 'Школа бачить це в списку на той день.';

  @override
  String pickupNoteLine(String date, String name) {
    return '$date: $name';
  }

  @override
  String get pickupTakeBack => 'Відкликати';

  @override
  String get staffPayslips => 'Мої розрахункові листки';

  @override
  String get payslipsNone =>
      'Розрахункових листків поки немає. Вони з’являться тут, коли школа їх затвердить.';

  @override
  String get payslipsByHand =>
      'Школа веде облік зарплат вручну: платить готівкою або переказом і записує це тут.';

  @override
  String get payslipUnpaid => 'Ще не виплачено';

  @override
  String get payslipPartPaid => 'Виплачено частково';

  @override
  String get payslipPaid => 'Виплачено';

  @override
  String payslipNetLine(String amount) {
    return 'На руки $amount';
  }

  @override
  String get payslipBase => 'Оклад';

  @override
  String get payslipBonus => 'Премія';

  @override
  String get payslipDeduction => 'Утримання';

  @override
  String payslipAbsences(int count) {
    return 'Пропуски ($count)';
  }

  @override
  String payslipLateness(int count) {
    return 'Запізнення ($count)';
  }

  @override
  String get payslipAdvance => 'Повернення авансу';

  @override
  String get payslipGross => 'Нараховано';

  @override
  String get payslipDeductions => 'Утримання';

  @override
  String get payslipNet => 'Сума на руки';

  @override
  String get payslipPaidSoFar => 'Платні';

  @override
  String get payslipLeft => 'Залишок до виплати';

  @override
  String get payslipPayments => 'Виплати';

  @override
  String payslipCash(String date) {
    return 'Готівка, $date';
  }

  @override
  String payslipBank(String date) {
    return 'Переказ, $date';
  }

  @override
  String payslipDays(
    int working,
    int present,
    int absent,
    int late,
    int leave,
  ) {
    return 'Робочих днів: $working · присутність: $present · відсутність: $absent · запізнення: $late · відпустка: $leave';
  }

  @override
  String get payslipViewPdf => 'Переглянути PDF';

  @override
  String get payslipDownloadPdf => 'Завантажити PDF';

  @override
  String get payslipAdvances => 'Аванси';

  @override
  String payslipAdvanceLine(
    String amount,
    String date,
    String instalment,
    String left,
  ) {
    return '$amount видано $date · $instalment щомісяця · залишок $left';
  }

  @override
  String get uniRegister => 'Реєстрація на семестр';

  @override
  String get uniTimetable => 'Мій розклад';

  @override
  String get uniResults => 'Результати';

  @override
  String get uniTranscript => 'Виписка з оцінками';

  @override
  String get uniStudyPlan => 'Навчальний план';

  @override
  String get uniGpa => 'Середній бал';

  @override
  String uniCreditsOf(String earned, String required) {
    return 'Кредитів: $earned з $required';
  }

  @override
  String uniCredits(String credits) {
    return 'Кредитів: $credits';
  }

  @override
  String uniAdvisor(String name) {
    return 'Куратор: $name';
  }

  @override
  String get uniNoProgram => 'Програми поки немає: університет її додасть.';

  @override
  String get uniStatusDraft => 'Не надіслано';

  @override
  String get uniStatusSubmitted => 'У куратора';

  @override
  String get uniStatusApproved => 'Схвалено';

  @override
  String get uniStatusReturned => 'Повернено';

  @override
  String uniPhaseBefore(String date) {
    return 'Реєстрація відкриється $date';
  }

  @override
  String uniPhaseOpen(String date) {
    return 'Реєстрація відкрита до $date';
  }

  @override
  String uniPhaseDrop(String date) {
    return 'Відмовитися від курсу можна до $date';
  }

  @override
  String get uniPhaseClosed => 'Реєстрацію на цей семестр закрито';

  @override
  String uniCreditsRange(String taken, String min, String max) {
    return 'Кредитів: $taken · від $min до $max за семестр';
  }

  @override
  String get uniMySections => 'Мої групи';

  @override
  String get uniOffered => 'Доступні групи';

  @override
  String get uniAdd => 'Додати';

  @override
  String get uniJoinWaitlist => 'У список очікування';

  @override
  String get uniDrop => 'Відмовитися';

  @override
  String uniDropConfirm(String course) {
    return 'Відмовитися від курсу $course?';
  }

  @override
  String uniSeatsLeft(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Залишилося $count місця',
      many: 'Залишилося $count місць',
      few: 'Залишилося $count місця',
      one: 'Залишилося $count місце',
      zero: 'Місць немає',
    );
    return '$_temp0';
  }

  @override
  String get uniEnrolPending => 'Очікує схвалення';

  @override
  String get uniEnrolEnrolled => 'Ви записані';

  @override
  String get uniEnrolWaitlisted => 'Список очікування';

  @override
  String get uniSubmit => 'Надіслати куратору';

  @override
  String get uniSubmitted => 'Надіслано куратору.';

  @override
  String uniAdvisorNote(String note) {
    return 'Ваш куратор: $note';
  }

  @override
  String get uniReadOnly => 'Реєстрацію змінює лише сам студент.';

  @override
  String get uniNoSections => 'У цьому семестрі поки немає груп.';

  @override
  String get uniNoLectures => 'У цьому семестрі немає лекцій.';

  @override
  String get uniNoLecturesToday => 'Сьогодні лекцій немає.';

  @override
  String uniTermGpa(String gpa) {
    return 'Середній бал за семестр: $gpa';
  }

  @override
  String get uniCumulative => 'Загальний середній бал';

  @override
  String get uniNoResults => 'Результатів поки немає.';

  @override
  String get uniOpenPdf => 'Відкрити PDF';

  @override
  String get uniPlanDone => 'Пройдено';

  @override
  String get uniPlanInProgress => 'Триває';

  @override
  String get uniPlanLeft => 'Залишилося';

  @override
  String uniPlanCredits(
    String done,
    String inProgress,
    String left,
    String required,
  ) {
    return 'Пройдено $done · триває $inProgress · залишилося $left з $required кредитів';
  }

  @override
  String uniYear(int year) {
    return '$year курс';
  }

  @override
  String get uniElective => 'Вибіркова';

  @override
  String uniStudents(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count студента',
      many: '$count студентів',
      few: '$count студенти',
      one: '$count студент',
    );
    return '$_temp0';
  }

  @override
  String get uniAdvisees => 'Мої підопічні';

  @override
  String uniAdviseesWaiting(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count реєстрації чекають на вас',
      many: '$count реєстрацій чекають на вас',
      few: '$count реєстрації чекають на вас',
      one: '$count реєстрація чекає на вас',
      zero: 'Нічого не чекає на вас',
    );
    return '$_temp0';
  }

  @override
  String get uniNoTeaching =>
      'У цьому семестрі груп немає: університет призначить вас викладачем.';

  @override
  String get uniPublished => 'Результати опубліковано';

  @override
  String get uniPublish => 'Опублікувати результати';

  @override
  String get uniPublishConfirm =>
      'Студенти та їхні батьки побачать оцінки й отримають сповіщення.';

  @override
  String get uniSaveGrades => 'Зберегти оцінки';

  @override
  String get uniGradesSaved => 'Оцінки збережено.';

  @override
  String get uniResultsPublished => 'Опубліковано. Студентів повідомлено.';

  @override
  String get uniMark => 'Бал (%)';

  @override
  String get uniGrade => 'Оцінка';

  @override
  String get uniNoGrade => 'Без оцінки';

  @override
  String get uniApprove => 'Схвалити';

  @override
  String get uniSendBack => 'Повернути';

  @override
  String get uniNoteHint => 'Примітка студенту (необов’язково)';

  @override
  String get uniApproved => 'Схвалено. Студента повідомлено.';

  @override
  String get uniSentBack => 'Повернено. Студента повідомлено.';

  @override
  String get uniNoAdvisees => 'У цьому семестрі у вас немає підопічних.';

  @override
  String get uniAttendanceSaved => 'Відвідуваність збережено.';

  @override
  String get hubSignInIntro =>
      'Увійдіть за номером телефону чи ел. адресою, які додала компанія, для якої ви доставляєте.';

  @override
  String get hubCompaniesTitle => 'Ваші компанії';

  @override
  String get hubCompaniesIntro =>
      'Виберіть компанію, для якої зараз доставляєте.';

  @override
  String get hubNoCompaniesTitle => 'Компаній поки немає';

  @override
  String get hubNoCompaniesMessage =>
      'Жодна компанія ще не додала ваш номер чи ел. адресу як кур’єра в Yallapp Courier. Попросіть компанію, для якої доставляєте, додати їх, а потім перевірте знову.';

  @override
  String get hubCheckAgain => 'Перевірити знову';

  @override
  String hubJobsWaiting(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count завдання очікують',
      many: '$count завдань очікують',
      few: '$count завдання очікують',
      one: '$count завдання очікує',
      zero: 'Немає завдань, що очікують',
    );
    return '$_temp0';
  }

  @override
  String get hubOffDuty => 'Не на зміні';

  @override
  String get hubPaused => 'Призупинено компанією';

  @override
  String hubPausedMessage(String company) {
    return '$company призупинила вашу роботу кур’єром. Попросіть відновити її.';
  }

  @override
  String hubCompanyGone(String company) {
    return '$company більше не входить до ваших компаній.';
  }

  @override
  String hubSessionEnded(String company) {
    return 'Ваш сеанс у $company завершено. Відкрийте компанію знову зі списку.';
  }

  @override
  String get hubCompanyGroup => 'Компанія';

  @override
  String get hubSwitchCompany => 'Змінити компанію';

  @override
  String get hubSignOutMessage =>
      'Ви вийдете з Yallapp Courier і з усіх компаній на цьому телефоні.';

  @override
  String hubOpening(String company) {
    return 'Відкриваємо $company…';
  }

  @override
  String get hubDeleteAccount => 'Видалити мій акаунт Yallapp Courier';

  @override
  String get hubDeleteAccountTitle => 'Видалити ваш акаунт Yallapp Courier?';

  @override
  String get hubDeleteAccountMessage =>
      'Ви вийдете на всіх телефонах, а сеанси в усіх компаніях завершаться. Кожна компанія зберігає власні записи про ваші доставки: попросіть компанію видалити вас у себе.';

  @override
  String get marketDeliverTo => 'Доставити за адресою';

  @override
  String get marketSearchHint => 'Ресторани, страви чи продукти';

  @override
  String marketEta(int min, int max) {
    return '$min–$max хв';
  }

  @override
  String get marketFreeDelivery => 'Безкоштовна доставка';

  @override
  String marketDeliveryFee(String fee) {
    return 'Доставка $fee';
  }

  @override
  String get marketOutsideArea => 'Поза зоною доставки';

  @override
  String get marketOutsideAreaBanner =>
      'Цей заклад не доставляє за вашою адресою.';

  @override
  String get marketOutsideAreaMessage =>
      'Цей заклад не доставляє за вашою адресою. Виберіть іншу адресу або заберіть замовлення самі, якщо заклад це пропонує.';

  @override
  String marketMinOrder(String amount) {
    return 'Мін. $amount';
  }

  @override
  String get marketClub => 'Клуб';

  @override
  String get marketClubFree => 'Безкоштовно з Клубом';

  @override
  String get marketJoinClub => 'Вступити';

  @override
  String get marketClubMember => 'Ви учасник клубу';

  @override
  String get marketBusy => 'Багато замовлень';

  @override
  String marketClosedOpens(String time) {
    return 'Зачинено · відчиниться о $time';
  }

  @override
  String get marketClosed => 'Зачинено';

  @override
  String get marketOwnDelivery => 'Власна доставка';

  @override
  String get marketLiveTracking => 'Відстеження наживо';

  @override
  String get marketSeeAll => 'Усі';

  @override
  String get marketOrderAgain => 'Замовити знову';

  @override
  String marketCode(String code) {
    return 'Код $code';
  }

  @override
  String get marketAdd => 'Додати';

  @override
  String get marketPerKg => '/ кг';

  @override
  String get marketSoldOut => 'Закінчилося';

  @override
  String marketKm(String km) {
    return '$km км';
  }

  @override
  String marketSearchVendor(String name) {
    return 'Пошук у $name';
  }

  @override
  String get marketViewBasket => 'Переглянути кошик';

  @override
  String marketBasketItems(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count товару',
      many: '$count товарів',
      few: '$count товари',
      one: '$count товар',
    );
    return '$_temp0';
  }

  @override
  String get marketSupportNote =>
      'Є запитання про замовлення? Наша служба підтримки відповідає в застосунку в будь-який час.';

  @override
  String get marketChoices => 'Варіанти';

  @override
  String marketRatingsCount(String count) {
    return '($count)';
  }

  @override
  String get marketAisles => 'Відділи';

  @override
  String get marketMenu => 'Меню';

  @override
  String get marketReviews => 'Відгуки';

  @override
  String get marketInfo => 'Інфо';

  @override
  String marketHours(String hours) {
    String _temp0 = intl.Intl.selectLogic(hours, {
      'allDay': 'Відчинено цілодобово',
      'other': 'Відчинено $hours',
    });
    return '$_temp0';
  }

  @override
  String get marketNew => 'Новинка';

  @override
  String get marketChooseAddress => 'Виберіть адресу';

  @override
  String get marketPerGram => '/ г';

  @override
  String get marketPerLitre => '/ л';

  @override
  String get marketKindRestaurant => 'Їжа';

  @override
  String get marketKindGrocery => 'Продукти';

  @override
  String get marketKindShop => 'Магазини';

  @override
  String marketPlaces(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count закладу',
      many: '$count закладів',
      few: '$count заклади',
      one: '$count заклад',
    );
    return '$_temp0';
  }

  @override
  String get marketNewBasketTitle => 'Почати новий кошик?';

  @override
  String marketNewBasketMessage(String vendor) {
    return 'У кошику є товари з $vendor. Замовлення може бути лише з одного закладу, тому їх буде прибрано.';
  }

  @override
  String get marketNewBasketConfirm => 'Новий кошик';

  @override
  String get marketCheckoutTitle => 'Ваш кошик';

  @override
  String get marketEmptyBasketTitle => 'Ваш кошик порожній';

  @override
  String get marketEmptyBasketMessage =>
      'Додайте страви чи товари з ресторану або магазину.';

  @override
  String get marketBrowse => 'Переглянути';

  @override
  String get marketDelivery => 'Доставка';

  @override
  String get marketPickup => 'Самовивіз';

  @override
  String get marketDeliverHere => 'Доставити за адресою';

  @override
  String get marketUseMyLocation => 'Використати моє місцезнаходження';

  @override
  String get marketAddressDetails => 'Будинок, поверх, квартира, орієнтир';

  @override
  String get marketNeedAddress => 'Спочатку виберіть, куди доставити.';

  @override
  String get marketWhen => 'Коли';

  @override
  String get marketNow => 'Якнайшвидше';

  @override
  String get marketLater => 'Запланувати';

  @override
  String marketScheduledFor(String time) {
    return 'На $time';
  }

  @override
  String get marketCoupon => 'Код купона';

  @override
  String get marketApply => 'Застосувати';

  @override
  String get marketUseWallet => 'Використати кошти з гаманця';

  @override
  String get marketPayWith => 'Спосіб оплати';

  @override
  String get marketPayCash => 'Оплата при отриманні';

  @override
  String get marketPayCashPickup => 'Готівкою під час самовивозу';

  @override
  String get marketPayCard => 'Картка';

  @override
  String get marketPayApplePay => 'Apple Pay';

  @override
  String get marketPayGooglePay => 'Google Pay';

  @override
  String get marketPayWallet => 'Гаманець';

  @override
  String get marketNotes => 'Примітка для ресторану чи магазину';

  @override
  String get marketIfMissing => 'Якщо товару немає';

  @override
  String get marketIfMissingSimilar => 'Замінити схожим';

  @override
  String get marketIfMissingRemove => 'Прибрати';

  @override
  String marketPlaceOrder(String total) {
    return 'Замовити · $total';
  }

  @override
  String get marketPricing => 'Рахуємо суму…';

  @override
  String get marketOrderSent => 'Замовлення надіслано.';

  @override
  String get marketOrderPaid =>
      'Оплачено. Замовлення вже прямує в ресторан чи магазин.';

  @override
  String marketOrderTitle(String reference) {
    return 'Замовлення $reference';
  }

  @override
  String get marketStatusAwaitingPayment => 'Очікує оплати';

  @override
  String get marketStatusScheduled => 'Заплановано';

  @override
  String get marketStatusPlaced => 'Надіслано в ресторан чи магазин';

  @override
  String get marketStatusAccepted => 'Готується';

  @override
  String get marketStatusPicking => 'Збирається';

  @override
  String get marketStatusReady => 'Готово';

  @override
  String get marketStatusOnTheWay => 'У дорозі';

  @override
  String get marketStatusDelivered => 'Доставлено';

  @override
  String get marketStatusPickedUp => 'Забрано';

  @override
  String get marketStatusRejected => 'Відхилено';

  @override
  String get marketStatusCancelled => 'Скасовано';

  @override
  String marketPickupCode(String code) {
    return 'Код отримання: $code';
  }

  @override
  String get marketCancelOrder => 'Скасувати замовлення';

  @override
  String get marketPayAgain => 'Сплатити';

  @override
  String get marketMyOrders => 'Мої замовлення';

  @override
  String get marketNoOrders => 'Замовлень поки немає';

  @override
  String marketTrackingCourier(String name) {
    return '$name везе ваше замовлення';
  }

  @override
  String marketTrackingUpdated(String time) {
    return 'Оновлено о $time';
  }

  @override
  String get marketVendorDelivers =>
      'Ресторан чи магазин доставляє це замовлення самостійно. Тут ви побачите кожен етап.';

  @override
  String marketArrivesAt(String time) {
    return 'Прибуде близько $time';
  }

  @override
  String marketReadyAt(String time) {
    return 'Буде готове близько $time';
  }

  @override
  String get marketReportProblem => 'Повідомити про проблему';

  @override
  String get marketViewComplaint => 'Ваша скарга';

  @override
  String get marketComplaintWindow =>
      'Повідомити про проблему можна протягом 48 годин після отримання замовлення. Служба підтримки відповідає тут, у застосунку.';

  @override
  String marketComplaintTitle(String reference) {
    return 'Скарга $reference';
  }

  @override
  String get marketWhatHappened => 'Що сталося?';

  @override
  String get marketReasonLate => 'Запізнення';

  @override
  String get marketReasonMissingItems => 'Бракує товарів';

  @override
  String get marketReasonWrongItems => 'Не ті товари';

  @override
  String get marketReasonQuality => 'Незадовільна якість';

  @override
  String get marketReasonDamaged => 'Прибуло пошкодженим';

  @override
  String get marketReasonNotDelivered => 'Замовлення не прибуло';

  @override
  String get marketReasonChargedWrong => 'Неправильно списано гроші';

  @override
  String get marketReasonCourier => 'Про кур’єра';

  @override
  String get marketReasonOther => 'Інше';

  @override
  String get marketWhichItems => 'Які товари?';

  @override
  String get marketTellUs => 'Розкажіть, що сталося';

  @override
  String get marketTellUsMore => 'Напишіть хоча б кілька слів.';

  @override
  String marketComplaintPhotos(int count) {
    return 'Фото ($count з 5)';
  }

  @override
  String get marketAddPhoto => 'Додати фото';

  @override
  String get marketPhotoType => 'Виберіть фото JPEG, PNG чи WebP до 8 МБ.';

  @override
  String get marketSendComplaint => 'Надіслати в підтримку';

  @override
  String get marketComplaintSent =>
      'Надіслано. Служба підтримки відповість тут.';

  @override
  String get marketComplaintOpen => 'Надіслано';

  @override
  String get marketComplaintInReview => 'Розглядається';

  @override
  String get marketComplaintWaiting => 'Очікує вашої відповіді';

  @override
  String get marketComplaintResolved => 'Вирішено';

  @override
  String get marketComplaintRejected => 'Закрито без повернення коштів';

  @override
  String marketDecisionRefund(String amount) {
    return 'Повернено $amount';
  }

  @override
  String marketDecisionPartial(String amount) {
    return 'Повернено частково: $amount';
  }

  @override
  String marketDecisionCompensation(String amount) {
    return 'Компенсація: $amount';
  }

  @override
  String get marketDecisionNone => 'Без повернення коштів';

  @override
  String get marketDecisionToPayment => 'Тим самим способом, яким ви платили';

  @override
  String get marketDecisionToWallet => 'Додано в гаманець';

  @override
  String marketDecisionToCoupon(String code) {
    return 'Купоном: $code';
  }

  @override
  String get marketWriteToSupport => 'Написати в підтримку';

  @override
  String get marketSupport => 'Підтримка';

  @override
  String get marketYou => 'Ви';

  @override
  String get marketComplaintClosed => 'Цю скаргу закрито.';

  @override
  String get marketWallet => 'Гаманець';

  @override
  String get marketWalletBalance => 'Ваш баланс';

  @override
  String get marketWalletNote =>
      'Використайте в наступних замовленнях. Зняти готівкою не можна.';

  @override
  String get marketWalletEmpty =>
      'Тут відображаються повернення коштів і бонуси від підтримки.';

  @override
  String marketClubJoinWith(String price) {
    return 'Вступити · $price';
  }

  @override
  String get marketClubPerMonth => 'на місяць';

  @override
  String get marketClubPerYear => 'на рік';

  @override
  String marketClubActiveUntil(String date) {
    return 'Учасник клубу до $date';
  }

  @override
  String marketClubSaved(String amount) {
    return 'Уже заощаджено: $amount';
  }

  @override
  String get marketClubWaiting =>
      'Очікуємо на оплату. Участь почнеться після підтвердження.';

  @override
  String get marketClubPayAgain => 'Оплата не пройшла. Спробуйте ще раз.';

  @override
  String get marketClubNoRenew =>
      'Кожен період оплачується окремо; нічого не поновлюється саме.';

  @override
  String get marketClubJoined => 'Ласкаво просимо в клуб.';

  @override
  String get marketClubNone => 'У цьому застосунку ще немає клубу.';

  @override
  String get tabSearch => 'Пошук';

  @override
  String get tabOrders => 'Замовлення';

  @override
  String get tabClub => 'Клуб';

  @override
  String get marketSearchStart =>
      'Знайдіть ресторан, страву чи щось із магазинів.';

  @override
  String get marketSearchTry => 'Почніть із';

  @override
  String get marketSearchPlaces => 'Заклади';

  @override
  String get marketSearchItems => 'Страви й товари';

  @override
  String marketSearchNone(String query) {
    return 'Нічого не знайдено за запитом «$query».';
  }

  @override
  String get marketListEmptyTitle => 'Поруч із вами поки нічого немає';

  @override
  String get marketListEmptyMessage =>
      'Спробуйте іншу адресу або перегляньте все на головній.';

  @override
  String get tabVendor => 'Мій магазин';

  @override
  String get tabVendorStock => 'Наявність';

  @override
  String get notVendorTitle => 'Для персоналу магазинів';

  @override
  String get notVendorMessage =>
      'Увійдіть із номером або ел. адресою, з якими вас додав власник застосунку.';

  @override
  String get vendorLater => 'Пізніше';

  @override
  String get vendorPaused => 'Пауза: замовлення не приймаються';

  @override
  String get vendorPauseUntilBack => 'Доки я знову не прийматиму замовлення';

  @override
  String get vendorPauseNote => 'Замовлення на пізніше все одно надходять.';

  @override
  String get vendorNoOrdersMessage =>
      'Нові замовлення з’являються тут зі звуковим сигналом.';

  @override
  String vendorItems(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count товару',
      many: '$count товарів',
      few: '$count товари',
      one: '$count товар',
    );
    return '$_temp0';
  }

  @override
  String get vendorItemsTitle => 'Товари';

  @override
  String vendorFor(String time) {
    return 'На $time';
  }

  @override
  String vendorCollect(String amount) {
    return 'Отримати $amount готівкою';
  }

  @override
  String get vendorCustomerNotes => 'Примітки клієнта';

  @override
  String get vendorDeliverTo => 'Доставити за адресою';

  @override
  String get vendorNoContact =>
      'З будь-яких питань про клієнта пишіть у підтримку застосунку.';

  @override
  String get vendorRejectOutsideArea => 'Поза нашою зоною доставки';

  @override
  String get vendorHandToDriver => 'Передано нашому водію';

  @override
  String get vendorMarkDelivered => 'Доставлено';

  @override
  String get vendorHandToCustomer => 'Клієнт забрав';

  @override
  String get vendorHandedOver => 'Замовлення оновлено';

  @override
  String get vendorPickupCodeTitle => 'Код клієнта';

  @override
  String get vendorPickupCode => '4-значний код';

  @override
  String get vendorStockSearch => 'Пошук товарів';

  @override
  String get vendorOutOfStockOnly => 'Лише відсутні';

  @override
  String get vendorOutOfStock => 'Немає в наявності';

  @override
  String get vendorStockEmpty => 'Товарів не знайдено';

  @override
  String get vendorPickItems => 'Зібрати товари';

  @override
  String get vendorPickAgain => 'Змінити збір';

  @override
  String get vendorPicked => 'Зібрано';

  @override
  String get vendorSubstituted => 'Замінено';

  @override
  String get vendorMissing => 'Немає';

  @override
  String get vendorPickedCount => 'Скільки';

  @override
  String vendorPickedWeight(String unit) {
    return 'Вага, $unit';
  }

  @override
  String vendorWeightTolerance(int percent) {
    return 'Щонайбільше на $percent% більше від замовленого';
  }

  @override
  String get vendorIfMissingSimilar => 'Якщо немає: схожий товар';

  @override
  String get vendorIfMissingChosen => 'Якщо немає: товар, вибраний клієнтом';

  @override
  String get vendorIfMissingRemove => 'Якщо немає: не класти';

  @override
  String get vendorBringChosen => 'Покладіть товар, вибраний клієнтом.';

  @override
  String get vendorChooseSubstitute => 'Вибрати товар';

  @override
  String get vendorChangeSubstitute => 'Змінити';

  @override
  String get vendorPickSave => 'Зберегти збір';

  @override
  String get vendorPickSaved => 'Збір збережено';

  @override
  String vendorPickNeedsAmount(String item) {
    return 'Введіть, скільки товару «$item» зібрано.';
  }

  @override
  String vendorPickNeedsSubstitute(String item) {
    return 'Виберіть, що покладете замість «$item».';
  }

  @override
  String vendorLinePicked(String amount) {
    return 'Зібрано $amount';
  }

  @override
  String vendorLineSubstituted(String item) {
    return 'Замість: $item';
  }

  @override
  String get vendorStatementsTitle => 'Звіти про розрахунки';

  @override
  String get vendorPreviousMonth => 'Попередній місяць';

  @override
  String get vendorNextMonth => 'Наступний місяць';

  @override
  String vendorStatementOrders(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count замовлення',
      many: '$count замовлень',
      few: '$count замовлення',
      one: '$count замовлення',
    );
    return '$_temp0';
  }

  @override
  String get vendorStatementEarns => 'Ваш заробіток';

  @override
  String get vendorStatementCommission => 'Комісія застосунку';

  @override
  String get vendorStatementDue => 'Вам належить';

  @override
  String get vendorStatementYouOwe => 'Ви винні застосунку';

  @override
  String get vendorStatementEmpty => 'Цього місяця доставлених замовлень немає';

  @override
  String get vendorStatementOrdersTitle => 'Замовлення';

  @override
  String vendorStatementDueEach(String amount) {
    return '$amount вам';
  }

  @override
  String get vendorStatementAdjustments => 'Повернення та компенсації';

  @override
  String vendorAdjustmentRefund(String reference) {
    return 'Повернення за $reference';
  }

  @override
  String vendorAdjustmentCompensation(String reference) {
    return 'Компенсація за $reference';
  }

  @override
  String get vendorPaidByYou => 'Оплачено вами';

  @override
  String get vendorPaidByApp => 'Оплачено застосунком';

  @override
  String get vendorComplaintsTitle => 'Скарги';

  @override
  String get vendorComplaintsEmptyTitle => 'Скарг немає';

  @override
  String get vendorComplaintsEmptyMessage =>
      'Тут відображаються скарги, якими з вами ділиться підтримка застосунку.';

  @override
  String vendorComplaintOrder(String reference) {
    return 'Замовлення $reference';
  }

  @override
  String get schoolInStaffAppTitle =>
      'Ваша робота — в застосунку для персоналу';

  @override
  String get schoolInStaffAppMessage =>
      'Учителі та персонал школи користуються окремим застосунком для персоналу. Увійдіть у нього з цим самим номером.';

  @override
  String get staffAppOnlyMessage =>
      'Цей застосунок — для вчителів і персоналу школи. Учні та батьки користуються основним застосунком школи.';

  @override
  String get teacherAppOnly => 'Для викладачів академії';

  @override
  String get teacherAppOnlyMessage =>
      'Цей застосунок — для викладачів академії. Студенти навчаються в основному застосунку академії.';

  @override
  String marketLateShort(int minutes) {
    return 'Затримка ~$minutes хв';
  }

  @override
  String marketLateBanner(int minutes, String reason) {
    return 'Затримка приблизно $minutes хв: $reason';
  }

  @override
  String get marketLateIncluded => 'Час доставки й самовивозу це враховує.';

  @override
  String get marketLateDemand => 'великий попит';

  @override
  String get marketLateCouriers => 'мало кур’єрів';

  @override
  String get marketLateWeather => 'погода';

  @override
  String get vendorLate => 'Затримка';

  @override
  String get vendorLateTitle => 'Затримуєтесь?';

  @override
  String get vendorLateText =>
      'Приймайте замовлення й попередьте клієнтів, що це займе більше часу. У часі доставки й самовивозу буде враховано додаткові хвилини.';

  @override
  String get vendorLateMinutes => 'Додатковий час';

  @override
  String vendorLateExtra(int minutes) {
    return '+$minutes хв';
  }

  @override
  String get vendorLateReason => 'Причина';

  @override
  String get vendorLateDemand => 'Великий попит';

  @override
  String get vendorLateCouriers => 'Мало кур’єрів';

  @override
  String get vendorLateWeather => 'Погода';

  @override
  String get vendorLateOther => 'Інше';

  @override
  String get vendorLateNote => 'Ваші слова (їх бачать клієнти)';

  @override
  String get vendorLateFor => 'Тривалість';

  @override
  String vendorLateForMinutes(int minutes) {
    return '$minutes хв';
  }

  @override
  String vendorLateForHours(int hours) {
    String _temp0 = intl.Intl.pluralLogic(
      hours,
      locale: localeName,
      other: '$hours години',
      many: '$hours годин',
      few: '$hours години',
      one: '$hours година',
    );
    return '$_temp0';
  }

  @override
  String get vendorLateUntilEnd => 'Доки я не скасую';

  @override
  String get vendorLateSet => 'Повідомити клієнтів';

  @override
  String get vendorLateEnd => 'Скасувати затримку';

  @override
  String vendorLateUntil(String time) {
    return 'До $time';
  }

  @override
  String get vendorHoursTitle => 'Графік і вихідні';

  @override
  String get vendorHoursNote =>
      'Зміни відразу видно в застосунку. Команда застосунку бачить, що ви змінили, і може повернути, як було.';

  @override
  String get vendorHoursWeek => 'Щотижня';

  @override
  String get vendorHoursHint =>
      'До двох проміжків на день. День без годин — вихідний; час, що закінчується раніше, ніж починається, переходить за північ.';

  @override
  String get vendorHoursClosed => 'Зачинено';

  @override
  String get vendorHoursAdd => 'Додати години';

  @override
  String get vendorHoursRemove => 'Прибрати';

  @override
  String get vendorPrepTitle => 'Час приготування';

  @override
  String get vendorPrepHint =>
      'Скільки зазвичай триває замовлення. Від цього рахується час доставки й самовивозу для клієнтів.';

  @override
  String get vendorDaysOff => 'Вихідні дні';

  @override
  String get vendorDaysOffHint =>
      'Свята та інші дні, коли ви зачинені весь день. Клієнти бачать, що зачинено і коли відчиниться.';

  @override
  String get vendorDaysOffNone => 'Запланованих вихідних немає.';

  @override
  String get vendorDaysOffAdd => 'Додати вихідні';

  @override
  String get vendorHoursSave => 'Зберегти';

  @override
  String get vendorHoursSaved => 'Збережено. Клієнти вже це бачать.';

  @override
  String get signInWithUsername => 'Ім’я користувача';

  @override
  String get username => 'Ім’я користувача';

  @override
  String get usernameHint =>
      'Від 3 до 30 літер, цифр, крапок або підкреслень; починається з літери.';

  @override
  String get enterUsername =>
      'Виберіть ім’я користувача: від 3 до 30 літер, цифр, крапок або підкреслень, починається з літери.';

  @override
  String get signInIntroPasswordStudio => 'Увійдіть із паролем.';

  @override
  String get forgotPasswordTitle => 'Забули пароль?';

  @override
  String get forgotPasswordIntro =>
      'Введіть ел. адресу чи номер телефону з вашого акаунта. Ми надішлемо код, щоб задати новий пароль.';

  @override
  String get newPasswordTitle => 'Придумайте новий пароль';

  @override
  String get newPassword => 'Новий пароль';

  @override
  String get confirmPassword => 'Повторіть пароль';

  @override
  String get passwordsDontMatch => 'Паролі не збігаються.';

  @override
  String get saveAndSignIn => 'Зберегти й увійти';

  @override
  String get signInWithCodeInstead => 'Увійти за кодом';

  @override
  String get signInWithPasswordInstead => 'Увійти з паролем';

  @override
  String get createAnAccount => 'Створити акаунт';

  @override
  String get newHereQuestion => 'Вперше тут?';

  @override
  String get createAccountIntroCode =>
      'Ми надішлемо код, щоб перевірити ваш номер чи ел. адресу, а потім ви придумаєте пароль.';

  @override
  String get changePassword => 'Змінити пароль';

  @override
  String get currentPassword => 'Поточний пароль';

  @override
  String get enterCurrentPassword => 'Введіть поточний пароль.';

  @override
  String get passwordChanged =>
      'Пароль змінено. На інших телефонах виконано вихід.';

  @override
  String get showPassword => 'Показати пароль';

  @override
  String get hidePassword => 'Сховати пароль';

  @override
  String newPasswordIntro(int min) {
    return 'Щонайменше $min символів. На інших телефонах буде виконано вихід.';
  }

  @override
  String passwordTooShort(int min) {
    return 'Щонайменше $min символів';
  }

  @override
  String get accountMemberCard => 'Клубна картка';

  @override
  String accountPointsWorth(String value) {
    return 'Вартість: $value';
  }

  @override
  String accountPointsToUse(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Ще $count бала — і їх можна використати',
      many: 'Ще $count балів — і їх можна використати',
      few: 'Ще $count бали — і їх можна використати',
      one: 'Ще $count бал — і їх можна використати',
    );
    return '$_temp0';
  }

  @override
  String studioGreetingMorning(String name) {
    return 'Доброго ранку, $name';
  }

  @override
  String studioGreetingEvening(String name) {
    return 'Добрий вечір, $name';
  }

  @override
  String get studioGreetingMorningAlone => 'Доброго ранку';

  @override
  String get studioGreetingEveningAlone => 'Добрий вечір';

  @override
  String learningLessonOf(int current, int total) {
    return 'Триває · урок $current з $total';
  }

  @override
  String learningMinutesLeft(int minutes) {
    return 'Залишилося $minutes хв';
  }

  @override
  String get learningStreakTitle => 'Серія навчання';

  @override
  String learningStreakDays(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'дня',
      many: 'днів',
      few: 'дні',
      one: 'день',
    );
    return '$_temp0';
  }

  @override
  String get learningLiveTitle => 'Онлайн-заняття';

  @override
  String learningLiveNow(String time) {
    return 'Зараз · $time';
  }

  @override
  String learningLiveInMinutes(int minutes, String time) {
    return 'За $minutes хв · $time';
  }

  @override
  String learningLiveInHours(int hours, String time) {
    return 'За $hours год · $time';
  }

  @override
  String learningLiveOn(String day, String time) {
    return '$day · $time';
  }

  @override
  String get learningWeekTitle => 'Цей тиждень';

  @override
  String learningWeekUp(int percent) {
    return '+$percent% до минулого тижня';
  }

  @override
  String learningWeekDown(int percent) {
    return '−$percent% до минулого тижня';
  }

  @override
  String learningHoursMinutes(int hours, int minutes) {
    return '$hours год $minutes хв';
  }

  @override
  String learningMinutesOnly(int minutes) {
    return '$minutes хв';
  }

  @override
  String learningLessonShort(int current, int total) {
    return 'Урок $current з $total';
  }

  @override
  String learningLiveAt(String time) {
    return 'НАЖИВО О $time';
  }

  @override
  String get learningLiveNowShort => 'НАЖИВО';

  @override
  String get learningStreakShort => 'Серія';

  @override
  String itemRating(String rating) {
    return 'Оцінка $rating з 5';
  }

  @override
  String get exploreSearchHint => 'Курс, навичка чи викладач';

  @override
  String get freeCourses => 'Безкоштовно';

  @override
  String get courseBadgeNew => 'Новинка';

  @override
  String get courseBadgeBestseller => 'Бестселер';

  @override
  String get certifiedCertificate => 'Офіційний сертифікат';

  @override
  String get aboutCourse => 'Про курс';

  @override
  String get courseQuestions => 'Запитання';

  @override
  String saveShare(int percent) {
    return '−$percent%';
  }

  @override
  String get joinNow => 'Записатися';

  @override
  String lessonsDoneOf(int done, int total) {
    return '$done з $total';
  }

  @override
  String certificatesCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count сертифіката',
      many: '$count сертифікатів',
      few: '$count сертифікати',
      one: '$count сертифікат',
    );
    return '$_temp0';
  }

  @override
  String get certificatesReady => 'Готові до завантаження';

  @override
  String get myCoursesLearning => 'Триває';

  @override
  String get myCoursesFinished => 'Завершені';

  @override
  String get myCoursesSaved => 'Збережені';

  @override
  String statCourses(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'курсу',
      many: 'курсів',
      few: 'курси',
      one: 'курс',
    );
    return '$_temp0';
  }

  @override
  String statCertificates(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'сертифіката',
      many: 'сертифікатів',
      few: 'сертифікати',
      one: 'сертифікат',
    );
    return '$_temp0';
  }

  @override
  String statHours(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'години',
      many: 'годин',
      few: 'години',
      one: 'година',
    );
    return '$_temp0';
  }

  @override
  String get darkModeSwitch => 'Темна тема';

  @override
  String get lessonFiles => 'Файли';

  @override
  String get lessonOverview => 'Огляд';

  @override
  String get upNext => 'Далі';

  @override
  String get quizOpensAfter => 'Відкриється після цього уроку';

  @override
  String get signInPhoneTitle => 'Увійдіть за номером телефону';

  @override
  String get signInEmailTitle => 'Увійдіть за ел. адресою';

  @override
  String get signInCodeNote => 'Надішлемо код для входу — без пароля.';

  @override
  String get newAccountShort => 'Новий акаунт';

  @override
  String get signInCodeShort => 'Код';

  @override
  String get emailShort => 'Ел. пошта';

  @override
  String get verificationCodeTitle => 'Код підтвердження';

  @override
  String codeSentDigits(int count, String number) {
    return 'Ми надіслали $count-значний код на номер $number';
  }

  @override
  String get didntGetCode => 'Код не прийшов?';

  @override
  String get resendCode => 'Надіслати ще раз';

  @override
  String get confirmAndSignIn => 'Підтвердити й увійти';

  @override
  String get courseCartTitle => 'Кошик';

  @override
  String courseCartCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count курсу',
      many: '$count курсів',
      few: '$count курси',
      one: '$count курс',
    );
    return '$_temp0';
  }

  @override
  String get courseCartEmpty => 'Тут з’являтимуться вибрані курси.';

  @override
  String get subtotalShort => 'Проміжна сума';

  @override
  String payAmountSecurely(String amount) {
    return 'Безпечно сплатити $amount';
  }

  @override
  String get cardAtCheckout =>
      'Дані картки вводяться на захищеній сторінці оплати';

  @override
  String get chooseCard => 'Вибрати картку';

  @override
  String get anotherCard => 'Інша картка на сторінці оплати';

  @override
  String get webPageMediaRefused =>
      'Дозвольте доступ до камери й мікрофона в налаштуваннях телефона, щоб ця сторінка могла ними користуватися.';

  @override
  String get launchWelcome => 'Вітаємо в';

  @override
  String liveOrderPlaced(String place) {
    return 'Ваше замовлення в $place';
  }

  @override
  String liveOrderCooking(String place, String dish) {
    return '$place: готуємо $dish';
  }

  @override
  String liveOrderReady(String dish) {
    return '$dish уже чекає на кур’єра';
  }

  @override
  String liveOrderOnTheWay(String dish) {
    return '$dish уже в дорозі';
  }

  @override
  String liveOrderPicking(String place) {
    return '$place збирає ваше замовлення';
  }

  @override
  String liveMarketReady(String place) {
    return 'Замовлення з $place готове';
  }

  @override
  String liveMarketOnTheWay(String place) {
    return 'Замовлення з $place вже в дорозі';
  }

  @override
  String get liveOrderMin => 'хв';

  @override
  String marketMinutes(String min) {
    return '$min хв';
  }

  @override
  String studioTrackWaiting(String reference) {
    return '$reference чекає на кур’єра';
  }

  @override
  String studioTrackAssigned(String reference) {
    return 'Для $reference є кур’єр';
  }

  @override
  String studioTrackPickedUp(String reference) {
    return '$reference: посилку забрано';
  }

  @override
  String studioTrackOnTheWay(String reference) {
    return '$reference у дорозі';
  }

  @override
  String studioTrackBringing(String courier, String place) {
    return '$courier везе посилку: $place';
  }

  @override
  String studioTrackTo(String place) {
    return 'Куди: $place';
  }

  @override
  String get studioTrackButton => 'Стежити';

  @override
  String studioRideArriving(int minutes) {
    return 'Прибуде за $minutes хв';
  }

  @override
  String get studioRideComing => 'Водій їде до вас';

  @override
  String get studioRideHere => 'Водій на місці';

  @override
  String studioRideOnBoard(String place) {
    return 'Їдемо: $place';
  }

  @override
  String get studioRideSearching => 'Шукаємо водія';

  @override
  String studioRideCall(String name) {
    return 'Подзвонити $name';
  }

  @override
  String studioSchoolMorning(String name) {
    return 'Доброго ранку,\nродино $name';
  }

  @override
  String studioSchoolEvening(String name) {
    return 'Добрий вечір,\nродино $name';
  }

  @override
  String studioSchoolCheckedIn(String name, String time) {
    return '$name: прихід о $time';
  }

  @override
  String studioSchoolLeft(String name, String time) {
    return '$name: вихід о $time';
  }

  @override
  String studioSchoolNotYet(String name) {
    return '$name ще не в школі';
  }

  @override
  String studioSchoolAway(String name) {
    return '$name: сьогодні відсутність';
  }

  @override
  String get studioSchoolOnTime => 'Вчасно · ворота';

  @override
  String get studioSchoolLate => 'Запізнення · ворота';

  @override
  String studioSchoolNow(String subject, String teacher) {
    return 'Зараз · $subject, учитель $teacher';
  }

  @override
  String studioSchoolNowAlone(String subject) {
    return 'Зараз · $subject';
  }

  @override
  String studioSchoolNext(String subject, String time) {
    return 'Далі: $subject о $time';
  }

  @override
  String studioSchoolFirst(String subject, String time) {
    return 'Перший урок · $subject о $time';
  }

  @override
  String get studioSchoolLastLesson => 'Останній урок на сьогодні';

  @override
  String get studioSchoolLessonsOver => 'Уроки на сьогодні закінчилися';

  @override
  String studioSchoolLessonsEnded(String time) {
    return 'Останній закінчився о $time';
  }

  @override
  String studioSchoolBusLeaves(String time) {
    return 'Автобус додому вирушає о $time';
  }

  @override
  String studioSchoolBusComing(String minutes) {
    return 'Автобус у дорозі · $minutes хв';
  }

  @override
  String studioSchoolBusRoute(String route, String stop) {
    return '$route · зупинка «$stop»';
  }

  @override
  String studioSchoolOnBus(String name) {
    return '$name в автобусі';
  }

  @override
  String get studioSchoolFollowBus => 'Стежити за автобусом';

  @override
  String get studioSchoolMinutes => 'хв';

  @override
  String get studioSchoolDayOff => 'Сьогодні вихідний';

  @override
  String get travelTabExplore => 'Огляд';

  @override
  String get travelTabStays => 'Житло';

  @override
  String get travelTabFlights => 'Авіаквитки';

  @override
  String get travelTabTrips => 'Подорожі';

  @override
  String get travelTabSaved => 'Обране';

  @override
  String get travelTabBookings => 'Броні';

  @override
  String get travelTabAlerts => 'Алерти';

  @override
  String get travelTabSearch => 'Пошук';

  @override
  String get travelTabHelp => 'Довідка';

  @override
  String get travelMorning => 'Доброго ранку';

  @override
  String get travelAfternoon => 'Добрий день';

  @override
  String get travelEvening => 'Добрий вечір';

  @override
  String travelGreeting(String part, String name) {
    return '$part, $name';
  }

  @override
  String get travelExploreTitle => 'Де почнеться наступна історія?';

  @override
  String get travelHeroPhoto => 'Місце для подорожі';

  @override
  String get travelStayFlight => 'Житло + переліт';

  @override
  String get travelFrom => 'Звідки';

  @override
  String get travelTo => 'Куди';

  @override
  String get travelWhereTo => 'Куди?';

  @override
  String get travelAnywhere => 'Будь-куди';

  @override
  String get travelDates => 'Дати';

  @override
  String travelDatesNights(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Дати · $count ночі',
      many: 'Дати · $count ночей',
      few: 'Дати · $count ночі',
      one: 'Дати · $count ніч',
    );
    return '$_temp0';
  }

  @override
  String get travelTravellers => 'Мандрівники';

  @override
  String get travelGuestsLabel => 'Гості';

  @override
  String get travelRoomsLabel => 'Номери';

  @override
  String get travelTravellersLabel => 'Мандрівники';

  @override
  String get travelPeopleLabel => 'Люди';

  @override
  String get travelNightsLabel => 'Ночі';

  @override
  String get travelFindTrip => 'Знайти подорож';

  @override
  String get travelSearchStays => 'Шукати житло';

  @override
  String get travelSearchFlights => 'Шукати квитки';

  @override
  String get travelTogether => 'Переліт і готель разом';

  @override
  String get travelOneBooking => 'одне бронювання, одна ціна';

  @override
  String get travelTrending => 'Популярне цього місяця';

  @override
  String get travelSeeAll => 'Усі';

  @override
  String travelTripFrom(String price) {
    return 'Житло + переліт від $price';
  }

  @override
  String travelNightFrom(String price) {
    return 'Житло від $price за ніч';
  }

  @override
  String travelHotelsCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count готелю',
      many: '$count готелів',
      few: '$count готелі',
      one: '$count готель',
    );
    return '$_temp0';
  }

  @override
  String travelAlertDropped(String route, String amount) {
    return '$route: дешевше на $amount';
  }

  @override
  String travelAlertNow(String price) {
    return 'Ваш алерт · тепер від $price';
  }

  @override
  String get travelPriceAlerts => 'Цінові алерти';

  @override
  String get travelMember => 'Клієнт';

  @override
  String travelMemberPrices(int percent) {
    return 'Ціни для учасників · −$percent%';
  }

  @override
  String travelMemberOff(int percent) {
    return 'Ціна для учасників · −$percent%';
  }

  @override
  String get travelMemberPrice => 'Ціна для учасників';

  @override
  String get travelStaysTitle => 'Зупиніться там, де';

  @override
  String get travelStaysTitleEnd => 'не забудеться.';

  @override
  String get travelFlightsTitle => 'Усе небо —';

  @override
  String get travelFlightsTitleEnd => 'в одному пошуку.';

  @override
  String get travelAll => 'Усі';

  @override
  String travelFeaturedIn(String city) {
    return 'Рекомендуємо · $city';
  }

  @override
  String travelPerNight(String price) {
    return '$price / ніч';
  }

  @override
  String get travelReturn => 'Туди й назад';

  @override
  String get travelOneWay => 'В один бік';

  @override
  String get travelDepart => 'Виліт';

  @override
  String get travelSwap => 'Поміняти';

  @override
  String get travelDirectOnly => 'Лише прямі';

  @override
  String travelAdults(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count дорослого',
      many: '$count дорослих',
      few: '$count дорослі',
      one: '$count дорослий',
    );
    return '$_temp0';
  }

  @override
  String travelAdultsEconomy(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count дорослого · Економ',
      many: '$count дорослих · Економ',
      few: '$count дорослі · Економ',
      one: '$count дорослий · Економ',
    );
    return '$_temp0';
  }

  @override
  String travelGuests(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count гостя',
      many: '$count гостей',
      few: '$count гості',
      one: '$count гість',
    );
    return '$_temp0';
  }

  @override
  String travelRooms(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count номера',
      many: '$count номерів',
      few: '$count номери',
      one: '$count номер',
    );
    return '$_temp0';
  }

  @override
  String travelGuestsRooms(int guests, int rooms) {
    String _temp0 = intl.Intl.pluralLogic(
      rooms,
      locale: localeName,
      other: '$guests · $rooms номера',
      many: '$guests · $rooms номерів',
      few: '$guests · $rooms номери',
      one: '$guests · $rooms номер',
    );
    return '$_temp0';
  }

  @override
  String travelPeople(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count людини',
      many: '$count людей',
      few: '$count людини',
      one: '$count людина',
    );
    return '$_temp0';
  }

  @override
  String travelTravellersCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count мандрівника',
      many: '$count мандрівників',
      few: '$count мандрівники',
      one: '$count мандрівник',
    );
    return '$_temp0';
  }

  @override
  String travelNights(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count ночі',
      many: '$count ночей',
      few: '$count ночі',
      one: '$count ніч',
    );
    return '$_temp0';
  }

  @override
  String get travelPickDates => 'Виберіть дати, щоб побачити ціни.';

  @override
  String get travelLess => 'Менше';

  @override
  String get travelMore => 'Більше';

  @override
  String get travelDone => 'Готово';

  @override
  String get travelChoose => 'Вибрати';

  @override
  String get travelSearchPlaces => 'Місто або аеропорт';

  @override
  String get travelNoPlaces => 'Нічого не знайдено. Спробуйте іншу назву.';

  @override
  String get travelAmenityPool => 'Басейн';

  @override
  String get travelAmenitySpa => 'Спа';

  @override
  String get travelAmenityWifi => 'Безкоштовний Wi-Fi';

  @override
  String get travelAmenityBreakfast => 'Сніданок';

  @override
  String get travelAmenityShuttle => 'Трансфер з аеропорту';

  @override
  String get travelAmenityGym => 'Спортзал';

  @override
  String get travelAmenityParking => 'Парковка';

  @override
  String get travelAmenityBeach => 'Пляж';

  @override
  String get travelAmenityRestaurant => 'Ресторан';

  @override
  String get travelAmenityBar => 'Бар';

  @override
  String get travelAmenityAirConditioning => 'Кондиціонер';

  @override
  String get travelAmenityFamily => 'Сімейні номери';

  @override
  String get travelAmenityPets => 'Можна з тваринами';

  @override
  String get travelAmenityAccessible => 'Доступне середовище';

  @override
  String get travelAmenityKitchen => 'Кухня';

  @override
  String get travelAmenityView => 'Краєвид';

  @override
  String get travelKindResort => 'Курортний готель';

  @override
  String get travelKindBoutique => 'Бутик-готель';

  @override
  String get travelKindApartments => 'Апартаменти';

  @override
  String get travelKindVilla => 'Вілла';

  @override
  String get travelKindHostel => 'Хостел';

  @override
  String get travelKindGuesthouse => 'Гостьовий будинок';

  @override
  String get travelKindHotel => 'Готель';

  @override
  String get travelBoardBreakfast => 'Сніданок включено';

  @override
  String get travelBoardHalf => 'Напівпансіон';

  @override
  String get travelBoardFull => 'Повний пансіон';

  @override
  String get travelBoardAll => 'Усе включено';

  @override
  String get travelBoardRoomOnly => 'Без харчування';

  @override
  String get travelStatusOnTime => 'Вчасно';

  @override
  String get travelStatusDelayed => 'Затримується';

  @override
  String get travelStatusBoarding => 'Посадка';

  @override
  String get travelStatusDeparted => 'Вилетів';

  @override
  String get travelStatusLanded => 'Прибув';

  @override
  String get travelStatusCancelled => 'Скасовано';

  @override
  String get travelStatusScheduled => 'За розкладом';

  @override
  String get travelRequestLate => 'Пізній заїзд';

  @override
  String get travelRequestEarly => 'Ранній заїзд';

  @override
  String get travelRequestHighFloor => 'Високий поверх';

  @override
  String get travelRequestQuiet => 'Тихий номер';

  @override
  String get travelRequestPickup => 'Зустріч в аеропорту';

  @override
  String get travelRequestTwin => 'Два окремі ліжка';

  @override
  String get travelRequestAccessible => 'Номер для людей з інвалідністю';

  @override
  String travelLineNights(int count, String unit) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count ночі × $unit',
      many: '$count ночей × $unit',
      few: '$count ночі × $unit',
      one: '$count ніч × $unit',
    );
    return '$_temp0';
  }

  @override
  String travelLineFare(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Тариф · $count мандрівника',
      many: 'Тариф · $count мандрівників',
      few: 'Тариф · $count мандрівники',
      one: 'Тариф · $count мандрівник',
    );
    return '$_temp0';
  }

  @override
  String get travelLineSeats => 'Місця';

  @override
  String travelLineBags(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count додаткової валізи',
      many: '$count додаткових валіз',
      few: '$count додаткові валізи',
      one: '$count додаткова валіза',
    );
    return '$_temp0';
  }

  @override
  String travelLineMeals(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count харчування',
      many: '$count харчувань',
      few: '$count харчування',
      one: '$count харчування',
    );
    return '$_temp0';
  }

  @override
  String get travelLineTransfer => 'Трансфер з аеропорту';

  @override
  String get travelLineTaxes => 'Податки та збори';

  @override
  String get travelLineMember => 'Ціна для учасників';

  @override
  String get travelLineBundle => 'Економія «житло + переліт»';

  @override
  String get travelLineChangeFee => 'Плата за зміну';

  @override
  String get travelSaveHotel => 'Зберегти';

  @override
  String get travelUnsave => 'Прибрати з обраного';

  @override
  String get travelScoreExceptional => 'Винятково';

  @override
  String get travelScoreSuperb => 'Чудово';

  @override
  String get travelScoreVeryGood => 'Дуже добре';

  @override
  String get travelScoreGood => 'Добре';

  @override
  String get travelScorePleasant => 'Приємно';

  @override
  String travelReviews(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count відгуку',
      many: '$count відгуків',
      few: '$count відгуки',
      one: '$count відгук',
    );
    return '$_temp0';
  }

  @override
  String travelStars(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count зірки',
      many: '$count зірок',
      few: '$count зірки',
      one: '$count зірка',
    );
    return '$_temp0';
  }

  @override
  String get travelFreeCancellation => 'Безкоштовне скасування';

  @override
  String travelNightsTaxes(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count ночі, з податками',
      many: '$count ночей, з податками',
      few: '$count ночі, з податками',
      one: '$count ніч, з податками',
    );
    return '$_temp0';
  }

  @override
  String travelNightsAtHotel(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count ночі · оплата в готелі',
      many: '$count ночей · оплата в готелі',
      few: '$count ночі · оплата в готелі',
      one: '$count ніч · оплата в готелі',
    );
    return '$_temp0';
  }

  @override
  String get travelANight => 'за ніч';

  @override
  String travelStaysCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count варіанта',
      many: '$count варіантів',
      few: '$count варіанти',
      one: '$count варіант',
      zero: 'Житла немає',
    );
    return '$_temp0';
  }

  @override
  String travelSortedBy(String sort) {
    return 'сортування: $sort';
  }

  @override
  String get travelSort => 'Сортувати';

  @override
  String get travelSortRecommended => 'Рекомендовані';

  @override
  String get travelSortPrice => 'Найнижча ціна';

  @override
  String get travelSortScore => 'Оцінка гостей';

  @override
  String get travelSortStars => 'Зірки';

  @override
  String get travelSuperbPlus => 'Чудово 9+';

  @override
  String get travelShowMap => 'Карта';

  @override
  String get travelBackToList => 'Список';

  @override
  String travelMapCount(int count, int nights) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count варіанта · суми за ночі: $nights',
      many: '$count варіантів · суми за ночі: $nights',
      few: '$count варіанти · суми за ночі: $nights',
      one: '$count варіант · суми за ночі: $nights',
      zero: 'Житла немає',
    );
    return '$_temp0';
  }

  @override
  String travelPinNights(String price, int nights) {
    String _temp0 = intl.Intl.pluralLogic(
      nights,
      locale: localeName,
      other: '$price · $nights ночі',
      many: '$price · $nights ночей',
      few: '$price · $nights ночі',
      one: '$price · $nights ніч',
    );
    return '$_temp0';
  }

  @override
  String get travelView => 'Дивитися';

  @override
  String travelPhotosCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count фото',
      many: '$count фото',
      few: '$count фото',
      one: '$count фото',
    );
    return '$_temp0';
  }

  @override
  String travelQuoteBy(String name, String stayed) {
    return '$name · проживання: $stayed';
  }

  @override
  String get travelOverall => 'Загалом';

  @override
  String get travelScoreStaff => 'Персонал';

  @override
  String get travelScoreClean => 'Чистота';

  @override
  String get travelScoreLocation => 'Розташування';

  @override
  String get travelScoreValue => 'Ціна та якість';

  @override
  String travelCheckInOut(String checkIn, String checkOut) {
    return 'Заїзд з $checkIn · виїзд до $checkOut';
  }

  @override
  String get travelChooseRoom => 'Вибрати номер';

  @override
  String get travelChooseYourRoom => 'Виберіть номер';

  @override
  String get travelFromANight => 'від, за ніч';

  @override
  String travelSleeps(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Для $count гостя',
      many: 'Для $count гостей',
      few: 'Для $count гостей',
      one: 'Для $count гостя',
    );
    return '$_temp0';
  }

  @override
  String travelLeftAtPrice(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'За цією ціною залишилося $count',
      many: 'За цією ціною залишилося $count',
      few: 'За цією ціною залишилося $count',
      one: 'За цією ціною залишився $count',
    );
    return '$_temp0';
  }

  @override
  String get travelMostChosen => 'Обирають найчастіше';

  @override
  String get travelSoldOut => 'Немає місць на ваші дати';

  @override
  String get travelNoRooms => 'На ці дати вільних номерів немає.';

  @override
  String get travelNonRefundable => 'Без повернення';

  @override
  String travelFreeCancelUntil(String day) {
    return 'Безкоштовне скасування до $day';
  }

  @override
  String get travelPayNowOrAtHotel => 'Сплатіть зараз або в готелі';

  @override
  String get travelPayAtHotel => 'Оплата в готелі';

  @override
  String get travelPayNow => 'Сплатити';

  @override
  String get travelReserve => 'Зарезервувати';

  @override
  String get travelTotalPrice => 'Загальна ціна';

  @override
  String get travelNoStays => 'Житла не знайдено';

  @override
  String get travelNoStaysText => 'Спробуйте інші дати або менше фільтрів.';

  @override
  String get travelNoSaved => 'В обраному поки порожньо';

  @override
  String get travelNoSavedText =>
      'Торкніться сердечка на житлі, щоб зберегти його тут.';

  @override
  String get travelSavedSignIn => 'Увійдіть, щоб побачити обране житло';

  @override
  String get travelSavedSignInText =>
      'Обране житло доступне на кожному вашому телефоні.';

  @override
  String get travelMessageHotel => 'Написати в готель';

  @override
  String get travelDirect => 'Прямий';

  @override
  String travelStops(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count пересадки',
      many: '$count пересадок',
      few: '$count пересадки',
      one: '$count пересадка',
    );
    return '$_temp0';
  }

  @override
  String travelStopsVia(int count, String via) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count пересадки · $via',
      many: '$count пересадок · $via',
      few: '$count пересадки · $via',
      one: '$count пересадка · $via',
    );
    return '$_temp0';
  }

  @override
  String travelViaTime(String via, String time) {
    return 'через $via · $time';
  }

  @override
  String travelDuration(int hours, String minutes) {
    return '$hours год $minutes хв';
  }

  @override
  String travelBothWays(String stops) {
    return '$stops в обидва боки';
  }

  @override
  String get travelCalendar => 'Календар';

  @override
  String get travelPriceGraph => 'Графік цін';

  @override
  String travelReturnPricesFor(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Ціни туди й назад за $count · Економ',
      many: 'Ціни туди й назад за $count · Економ',
      few: 'Ціни туди й назад за $count · Економ',
      one: 'Ціни туди й назад за $count · Економ',
    );
    return '$_temp0';
  }

  @override
  String travelOneWayPricesFor(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Ціни в один бік за $count · Економ',
      many: 'Ціни в один бік за $count · Економ',
      few: 'Ціни в один бік за $count · Економ',
      one: 'Ціни в один бік за $count · Економ',
    );
    return '$_temp0';
  }

  @override
  String get travelPreviousMonth => 'Попередній місяць';

  @override
  String get travelNextMonth => 'Наступний місяць';

  @override
  String get travelLowest => 'Найнижча';

  @override
  String get travelAverage => 'Середня';

  @override
  String get travelHigher => 'Вища';

  @override
  String travelLeaveInstead(String day, String saving) {
    return 'Виліт $day — економія $saving';
  }

  @override
  String travelSameNights(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Ті самі $count ночі',
      many: 'Ті самі $count ночей',
      few: 'Ті самі $count ночі',
      one: 'Та сама $count ніч',
    );
    return '$_temp0';
  }

  @override
  String travelFromPerPerson(String price) {
    return 'від $price з особи';
  }

  @override
  String get travelShowFlights => 'Показати рейси';

  @override
  String get travelNoFlightsMonth => 'Цього місяця рейсів немає';

  @override
  String get travelPricesAre => 'Ціни';

  @override
  String get travelLow => 'низькі';

  @override
  String get travelHigh => 'високі';

  @override
  String get travelTypical => 'звичайні';

  @override
  String get travelForYourDates => 'на ваші дати';

  @override
  String travelUsually(String from, String to) {
    return 'Зазвичай на ці дати $from–$to';
  }

  @override
  String get travelBest => 'Найкращі';

  @override
  String get travelCheapest => 'Найдешевші';

  @override
  String get travelFastest => 'Найшвидші';

  @override
  String get travelTrack => 'Стежити';

  @override
  String get travelTracking => 'Повідомимо, коли ціна знизиться.';

  @override
  String get travelSignInToWatch => 'Увійдіть, щоб стежити за цінами.';

  @override
  String get travelPerPerson => 'з особи';

  @override
  String get travelPerPersonReturn => 'з особи, туди й назад';

  @override
  String get travelFreeChanges => 'Безкоштовні зміни';

  @override
  String get travelCabinOnly => 'Лише ручна поклажа';

  @override
  String travelCabinBag(int kg) {
    return 'Ручна поклажа + валіза $kg кг';
  }

  @override
  String get travelNoFlights => 'Рейсів не знайдено';

  @override
  String get travelNoFlightsText => 'Спробуйте інші дати або інший аеропорт.';

  @override
  String get travelOut => 'Туди';

  @override
  String get travelWifi => 'Wi-Fi';

  @override
  String get travelMeal => 'Харчування';

  @override
  String travelTerminal(String terminal) {
    return 'Термінал $terminal';
  }

  @override
  String get travelChooseFare => 'Виберіть тариф';

  @override
  String get travelBestValue => 'Найкращий вибір';

  @override
  String travelSeatsLeft(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Залишилося $count місця',
      many: 'Залишилося $count місць',
      few: 'Залишилося $count місця',
      one: 'Залишилося $count місце',
    );
    return '$_temp0';
  }

  @override
  String travelCabinKg(int kg) {
    return 'Ручна поклажа $kg кг';
  }

  @override
  String travelBagsKg(int count, int kg) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count валізи в багаж · по $kg кг',
      many: '$count валіз у багаж · по $kg кг',
      few: '$count валізи в багаж · по $kg кг',
      one: '$count валіза в багаж · $kg кг',
    );
    return '$_temp0';
  }

  @override
  String get travelNoCheckedBag => 'Без багажу';

  @override
  String travelChangeFor(String fee) {
    return 'Зміна за $fee';
  }

  @override
  String get travelNoChanges => 'Без змін';

  @override
  String get travelFullRefund => 'Повне повернення';

  @override
  String get travelRefundAtFee => 'Повернення за плату';

  @override
  String get travelNoRefund => 'Без повернення';

  @override
  String get travelAnySeat => 'Будь-яке місце включено';

  @override
  String get travelStandardSeat => 'Стандартне місце включено';

  @override
  String get travelSeatAtFee => 'Місце за плату';

  @override
  String travelFareTravellers(String fare, int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$fare · $count мандрівника',
      many: '$fare · $count мандрівників',
      few: '$fare · $count мандрівники',
      one: '$fare · $count мандрівник',
    );
    return '$_temp0';
  }

  @override
  String get travelChooseSeats => 'Вибрати місця';

  @override
  String get travelContinue => 'Продовжити';

  @override
  String get travelChooseFlightFirst => 'Спочатку виберіть рейс';

  @override
  String travelSeatsOn(String route) {
    return 'Місця · $route';
  }

  @override
  String get travelSeatsAtAirport => 'На цьому рейсі місця видають в аеропорту';

  @override
  String get travelFree => 'Вільне';

  @override
  String get travelTaken => 'Зайняте';

  @override
  String travelExtraLegroom(String price) {
    return 'Більше місця для ніг · $price';
  }

  @override
  String travelSeatTaken(String id) {
    return '$id, зайняте';
  }

  @override
  String travelSeatExtra(String id) {
    return '$id, більше місця для ніг';
  }

  @override
  String travelSeatFee(String price) {
    return 'На цьому тарифі вибір місця коштує $price';
  }

  @override
  String get travelSeatsNext =>
      'Можна пропустити: місця видадуть під час реєстрації.';

  @override
  String get travelBagsMeals => 'Багаж і харчування';

  @override
  String get travelBagsMealsText => 'Додайте зараз — дешевше, ніж в аеропорту.';

  @override
  String get travelExtraBags => 'Додаткові валізи';

  @override
  String travelExtraBagsText(int legs) {
    String _temp0 = intl.Intl.pluralLogic(
      legs,
      locale: localeName,
      other: 'На кожен рейс, за валізу',
      many: 'На кожен рейс, за валізу',
      few: 'На кожен рейс, за валізу',
      one: 'На рейс, за валізу',
    );
    return '$_temp0';
  }

  @override
  String get travelMeals => 'Харчування';

  @override
  String travelMealsText(int legs) {
    String _temp0 = intl.Intl.pluralLogic(
      legs,
      locale: localeName,
      other: 'Гаряча страва на кожному рейсі',
      many: 'Гаряча страва на кожному рейсі',
      few: 'Гаряча страва на кожному рейсі',
      one: 'Гаряча страва на рейсі',
    );
    return '$_temp0';
  }

  @override
  String get travelAtAirport => 'В аеропорту';

  @override
  String get travelNoTripFlight =>
      'На ці дати рейсів немає. Спробуйте інші дати.';

  @override
  String get travelNoTripStay =>
      'У цьому місті на ці дати немає вільного житла.';

  @override
  String get travelWatchTrip => 'Стежити за ціною подорожі';

  @override
  String get travelOnePrice => 'Одна ціна';

  @override
  String travelOnePriceText(int count, int nights) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other:
          '$count мандрівника · переліт, проживання (ночей: $nights) і податки',
      many:
          '$count мандрівників · переліт, проживання (ночей: $nights) і податки',
      few:
          '$count мандрівники · переліт, проживання (ночей: $nights) і податки',
      one: '$count мандрівник · переліт, проживання (ночей: $nights) і податки',
    );
    return '$_temp0';
  }

  @override
  String travelSave(String amount) {
    return 'Економія $amount';
  }

  @override
  String get travelChange => 'Змінити';

  @override
  String travelBagIncluded(int kg) {
    return 'Валіза $kg кг включена';
  }

  @override
  String get travelStay => 'Житло';

  @override
  String get travelTransfer => 'Трансфер з аеропорту';

  @override
  String travelTotalFor(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Разом за $count мандрівника',
      many: 'Разом за $count мандрівників',
      few: 'Разом за $count мандрівників',
      one: 'Разом за $count мандрівника',
    );
    return '$_temp0';
  }

  @override
  String get travelReserveTrip => 'Забронювати подорож';

  @override
  String get travelConfirmPay => 'Підтвердити та сплатити';

  @override
  String get travelSecureCheckout => 'Безпечна оплата';

  @override
  String get travelGuest => 'Гість';

  @override
  String get travelTravellersAsPassport => 'Мандрівники, як у паспорті';

  @override
  String get travelSavedTraveller => 'Збережено';

  @override
  String travelFirstName(int n) {
    return 'Ім’я (мандрівник $n)';
  }

  @override
  String get travelLastName => 'Прізвище';

  @override
  String get travelNamesNeeded => 'Введіть ім’я кожного мандрівника.';

  @override
  String get travelAtHotelText => 'Зараз платити не потрібно. Оплата в готелі.';

  @override
  String get travelPayNowText => 'Далі ви сплатите на захищеній сторінці.';

  @override
  String get travelConfirmAtHotel => 'Підтвердити бронювання';

  @override
  String travelConfirmAndPay(String total) {
    return 'Підтвердити та сплатити $total';
  }

  @override
  String get travelTotal => 'Усього';

  @override
  String travelFreeCancelUntilHotel(String day) {
    return 'Безкоштовне скасування до $day · повне повернення';
  }

  @override
  String get travelBooked => 'Заброньовано. Щасливої подорожі!';

  @override
  String get travelTripsSignIn => 'Увійдіть, щоб побачити поїздки';

  @override
  String get travelBookingsSignIn => 'Увійдіть, щоб побачити броні';

  @override
  String get travelTripsSignInText =>
      'Ваші бронювання, посадкові талони та зміни — в одному місці.';

  @override
  String get travelNoTrips => 'Подорожей поки немає';

  @override
  String get travelNoTripsText => 'Коли забронюєте, подорож з’явиться тут.';

  @override
  String get travelAwaitingPayment => 'Очікує оплати';

  @override
  String get travelCancelled => 'Скасовано';

  @override
  String get travelCompleted => 'Завершено';

  @override
  String get travelConfirmed => 'Підтверджено';

  @override
  String get travelCheckIn => 'Реєстрація';

  @override
  String get travelBack => 'Назад';

  @override
  String travelTripsUpcoming(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Ваша наступна подорож · попереду $count',
      many: 'Ваша наступна подорож · попереду $count',
      few: 'Ваша наступна подорож · попереду $count',
      one: 'Ваша наступна подорож · $count',
    );
    return '$_temp0';
  }

  @override
  String get travelManage => 'Керувати бронюванням';

  @override
  String travelStartsIn(int days, int hours) {
    String _temp0 = intl.Intl.pluralLogic(
      days,
      locale: localeName,
      other: 'Почнеться за $days дня $hours год',
      many: 'Почнеться за $days днів $hours год',
      few: 'Почнеться за $days дні $hours год',
      one: 'Почнеться за $days день $hours год',
      zero: 'Почнеться за $hours год',
    );
    return '$_temp0';
  }

  @override
  String travelPayDue(String amount) {
    return 'Сплатити $amount';
  }

  @override
  String get travelReviewStay => 'Оцініть проживання';

  @override
  String get travelTerminalLabel => 'Термінал';

  @override
  String get travelGate => 'Вихід';

  @override
  String get travelSeatsLabel => 'Місця';

  @override
  String get travelBoards => 'Посадка';

  @override
  String get travelBoardingPasses => 'Посадкові талони';

  @override
  String get travelPassesLater => 'Відкриваються за 48 годин до вильоту.';

  @override
  String travelPassOf(int n, int total) {
    return '$n з $total';
  }

  @override
  String travelGateStatus(String gate, String status) {
    return 'Вихід $gate · $status';
  }

  @override
  String get travelSeat => 'Місце';

  @override
  String get travelGroup => 'Група';

  @override
  String get travelPassenger => 'Пасажир';

  @override
  String get travelClass => 'Вартість';

  @override
  String get travelPassCode => 'Код посадкового талона';

  @override
  String get travelWorksOffline => 'Працює офлайн';

  @override
  String get travelKeptOffline =>
      'Збережено на телефоні: відкривається без з’єднання.';

  @override
  String get travelChangeSeat => 'Змінити місце';

  @override
  String travelPaid(String amount) {
    return 'Сплачено: $amount';
  }

  @override
  String travelDue(String amount) {
    return 'До сплати: $amount';
  }

  @override
  String travelRefund(String amount) {
    return 'Повернення: $amount';
  }

  @override
  String get travelChangeDates => 'Змінити дати';

  @override
  String get travelChangeDatesText =>
      'Той самий номер, якщо він вільний на нові дати.';

  @override
  String get travelChanged => 'Бронювання змінено.';

  @override
  String travelChangeSeatOn(String number) {
    return 'Змінити місця на $number';
  }

  @override
  String travelSeatsOf(String seats) {
    return 'Місця: $seats';
  }

  @override
  String get travelCancelTitle => 'Скасувати це бронювання?';

  @override
  String get travelCancelNoRefund => 'За це бронювання кошти не повертаються.';

  @override
  String travelCancelRefund(String amount) {
    return 'Вам повернуть $amount.';
  }

  @override
  String get travelCancelBooking => 'Скасувати бронювання';

  @override
  String get travelCancelledDone => 'Бронювання скасовано.';

  @override
  String travelCancelledRefund(String amount) {
    return 'Скасовано · повернено $amount';
  }

  @override
  String travelTravellerN(int n) {
    return 'Мандрівник $n';
  }

  @override
  String get travelTripCouple => 'Пара';

  @override
  String get travelTripFamily => 'Сім’я';

  @override
  String get travelTripFriends => 'Друзі';

  @override
  String get travelTripSolo => 'Соло';

  @override
  String get travelTripBusiness => 'Бізнес';

  @override
  String get travelReviewWords => 'Кілька слів для інших гостей';

  @override
  String get travelSendReview => 'Надіслати відгук';

  @override
  String get travelThanksReview => 'Дякуємо за відгук.';

  @override
  String get travelAlertsSignIn => 'Увійдіть, щоб стежити за цінами';

  @override
  String get travelAlertsSignInText =>
      'Стежимо за вибраними напрямками та повідомляємо, коли ціна падає.';

  @override
  String get travelAlertsEyebrow => 'Ми стежимо, ви відпочиваєте';

  @override
  String get travelNewAlert => 'Новий';

  @override
  String get travelNoAlerts => 'Цінових алертів поки немає';

  @override
  String get travelNoAlertsText =>
      'Стежте за напрямком — повідомимо, коли подешевшає.';

  @override
  String travelAnywhereUnder(String price) {
    return 'Будь-куди до $price';
  }

  @override
  String travelStayAndFlightTo(String city) {
    return '$city · житло + переліт';
  }

  @override
  String travelFromCity(String city) {
    return 'З міста $city';
  }

  @override
  String get travelAnyDates => 'будь-які дати';

  @override
  String travelAnyDatesIn(String month) {
    return 'будь-які дати, $month';
  }

  @override
  String travelChangeSince(String change) {
    return '$change наразі';
  }

  @override
  String get travelNothingOnSale => 'Зараз нічого не продається';

  @override
  String get travelFewSeatsAtPrice => 'За цією ціною залишилося мало місць.';

  @override
  String get travelPriceDropped => 'Ціна знизилася.';

  @override
  String get travelWeWatch =>
      'Щодня перевіряємо ціну й повідомляємо, коли вона падає.';

  @override
  String get travelGoodTimeToBook => 'Зараз вигідно бронювати.';

  @override
  String get travelSeeTrip => 'Переглянути подорож';

  @override
  String get travelSeeFlights => 'Переглянути рейси';

  @override
  String travelNewMatches(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count нового',
      many: '$count нових',
      few: '$count нові',
      one: '$count новий',
      zero: 'Поки немає',
    );
    return '$_temp0';
  }

  @override
  String get travelStopWatching => 'Не стежити';

  @override
  String get travelChooseRoute => 'Виберіть напрямок для стеження.';

  @override
  String get travelChooseMax => 'Введіть максимальну ціну.';

  @override
  String get travelAlertRoute => 'Напрямок';

  @override
  String get travelAlertTrip => 'Житло + переліт';

  @override
  String get travelAlertAnywhere => 'Будь-куди';

  @override
  String travelMaxPrice(String currency) {
    return 'Максимальна ціна ($currency)';
  }

  @override
  String get travelWhen => 'Коли';

  @override
  String get travelWatchPrice => 'Стежити за ціною';

  @override
  String get travelTravellersCabin => 'Мандрівники та клас';

  @override
  String studioStoryOf(int index, int total) {
    return 'Історія $index із $total';
  }

  @override
  String get studioStoryOpen => 'Відкрити';

  @override
  String get studioTickerPaused => 'Призупинено';

  @override
  String get studioVideoPlay => 'Відтворити відео';

  @override
  String get studioVideoPause => 'Призупинити відео';

  @override
  String studioCompareLabel(String before, String after) {
    return 'До і після: $before та $after';
  }

  @override
  String get studioCompareHandle => 'Перетягніть, щоб порівняти';

  @override
  String get studioPremiumMonthly => 'Щомісяця';

  @override
  String get studioPremiumYearly => 'Щороку';

  @override
  String get studioPremiumPerMonth => '/ міс.';

  @override
  String get studioPremiumPerYear => '/ рік';

  @override
  String get studioPremiumPopular => 'Найпопулярніше';

  @override
  String studioPremiumStars(int rating) {
    return '$rating з 5 зірок';
  }

  @override
  String studioPremiumProgress(String label, int value) {
    return '$label: $value відсотків';
  }

  @override
  String studioPremiumStep(int number, int count) {
    return 'Крок $number з $count';
  }

  @override
  String get studioPremiumCurrentStep => 'Поточний крок';

  @override
  String get studioMapSign => 'TAXI';

  @override
  String studioMapMinutes(int minutes) {
    return '$minutes хв';
  }

  @override
  String get studioMapPickup => 'Подача';

  @override
  String studioMapEta(String name, int minutes) {
    return '$name · $minutes хв';
  }

  @override
  String get studioTripNext => 'Ваша наступна подорож';

  @override
  String studioTripIn(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Через $count дня',
      many: 'Через $count днів',
      few: 'Через $count дні',
      one: 'Через $count день',
      zero: 'Сьогодні',
    );
    return '$_temp0';
  }

  @override
  String studioTripDaysTo(int count, String city) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'дня до $city',
      many: 'днів до $city',
      few: 'дні до $city',
      one: 'день до $city',
    );
    return '$_temp0';
  }

  @override
  String studioTripStay(String nights, String hotel) {
    return '$hotel · $nights';
  }

  @override
  String get studioTripTransfer => 'Трансфер';

  @override
  String get studioTripPass => 'Посадковий';

  @override
  String get studioMinutesShort => 'хв';

  @override
  String get studioTaxiNearestFree => 'Найближче вільне таксі';

  @override
  String studioTaxisAroundLive(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count таксі поруч, наживо',
      many: '$count таксі поруч, наживо',
      few: '$count таксі поруч, наживо',
      one: '$count таксі поруч, наживо',
    );
    return '$_temp0';
  }

  @override
  String studioTaxisFreeAround(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'вільного таксі поруч.',
      many: 'вільних таксі поруч.',
      few: 'вільні таксі поруч.',
      one: 'вільне таксі поруч.',
    );
    return '$_temp0';
  }

  @override
  String get studioRideOnTheWayShort => 'У дорозі';

  @override
  String studioTripVia(String via) {
    return 'через $via';
  }

  @override
  String get learningResumeLesson => 'До уроку';

  @override
  String learningPercentOfCourse(int percent) {
    return '$percent% курсу';
  }

  @override
  String get liveLookMinAway => 'хв до прибуття';

  @override
  String get liveLookLive => 'Наживо';

  @override
  String liveLookStep(int step) {
    return 'крок $step з 4';
  }

  @override
  String liveLookOnItsWayFrom(String place) {
    return '$place уже в дорозі';
  }

  @override
  String liveLookItems(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count товару',
      many: '$count товарів',
      few: '$count товари',
      one: '$count товар',
    );
    return '$_temp0';
  }

  @override
  String liveLookHeading(String name, String place) {
    return '$name прямує: $place';
  }

  @override
  String get liveStatePlaced => 'Оформлено';

  @override
  String get liveStateCooking => 'Готується';

  @override
  String get liveStatePacking => 'Пакується';

  @override
  String get liveStateReady => 'Готово';

  @override
  String get liveStateOnItsWay => 'У дорозі';

  @override
  String get liveStatePickedUp => 'Забрано';

  @override
  String get liveStateDelivered => 'Доставлено';

  @override
  String get liveStageCooking => 'Готуємо';

  @override
  String get liveStagePacking => 'Пакуємо';

  @override
  String get liveStageFinding => 'Шукаємо';

  @override
  String get liveStageComing => 'Їде';

  @override
  String get liveStageHere => 'Тут';

  @override
  String get liveStageOnBoard => 'У салоні';

  @override
  String courseLookStars(String rating) {
    return '$rating з 5 зірок';
  }

  @override
  String get courseLookResources => 'Матеріали';

  @override
  String get courseLookUpNext => 'Далі';

  @override
  String get courseLookYouAreHere => 'Ви тут';

  @override
  String get courseLookCompleted => 'Завершені курси';

  @override
  String get courseLookCourseProgress => 'Ваш прогрес';

  @override
  String get courseLookAllReviews => 'Усі відгуки';

  @override
  String get courseLookQuestions => 'Запитання та відповіді';

  @override
  String saleOff(int percent) {
    return '−$percent%';
  }

  @override
  String saleEndsIn(String time) {
    return 'Закінчується через $time';
  }

  @override
  String saleLeft(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Залишилося лише $count',
      many: 'Залишилося лише $count',
      few: 'Залишилося лише $count',
      one: 'Залишився лише $count',
    );
    return '$_temp0';
  }

  @override
  String get saleSoldOut => 'Закінчилося';

  @override
  String get flashSaleTitle => 'Блискавичний розпродаж';

  @override
  String get flashEndsIn => 'До кінця';

  @override
  String couponOff(String amount) {
    return '−$amount';
  }

  @override
  String couponMinOrder(String amount) {
    return 'Для замовлень від $amount';
  }

  @override
  String get deliveryWhen => 'Коли доставити?';

  @override
  String get deliveryToday => 'Сьогодні';

  @override
  String get deliveryTomorrow => 'Завтра';

  @override
  String get deliveryPickDate => 'Вибрати дату';

  @override
  String deliveryOrderBy(String time) {
    return 'Замовте до $time, щоб отримати сьогодні';
  }

  @override
  String get deliveryTodayClosed =>
      'Замовлення на сьогодні вже не приймаються.';

  @override
  String get deliveryTimeTitle => 'Час доставки';

  @override
  String get deliverySlotFull => 'Місць немає';

  @override
  String get deliveryChooseTime => 'Виберіть час доставки, щоб продовжити.';

  @override
  String get deliveryNoTimes =>
      'На цей день вільного часу доставки не залишилося. Виберіть інший день.';

  @override
  String get giftFromTitle => 'Від';

  @override
  String get giftToTitle => 'Кому';

  @override
  String get giftYourName => 'Ваше ім’я';

  @override
  String get giftYourPhone => 'Ваш телефон';

  @override
  String get giftYourEmail => 'Ваша ел. пошта';

  @override
  String get giftRecipientName => 'Ім’я отримувача';

  @override
  String get giftRecipientPhone => 'Телефон отримувача';

  @override
  String get giftAddress => 'Адреса доставки';

  @override
  String get giftCountry => 'Країна';

  @override
  String get giftCardTitle => 'Ваше привітання';

  @override
  String get giftCardHint => 'Напишіть своє або торкніться готового тексту.';

  @override
  String get giftOccasion => 'Привід';

  @override
  String get giftAnonymous => 'Надіслати анонімно';

  @override
  String get giftAnonymousHint => 'На листівці не буде вашого імені.';

  @override
  String get giftSendToSomeone => 'Відправити іншій людині';

  @override
  String get giftNeedSender =>
      'Вкажіть своє ім’я, телефон і ел. пошту, щоб продовжити.';

  @override
  String get giftNeedRecipient =>
      'Вкажіть ім’я, телефон і адресу отримувача, щоб продовжити.';

  @override
  String orderDeliveryOn(String date) {
    return 'Доставка: $date';
  }

  @override
  String orderRecipient(String name) {
    return 'Для $name';
  }

  @override
  String get giftUseLocation => 'Доставити за моїм місцезнаходженням';

  @override
  String get giftLocationFailed =>
      'Не вдалося визначити ваше місцезнаходження. Спробуйте ще раз.';

  @override
  String get addonsTitle => 'Додайте ще дещо';

  @override
  String get addonsHint => 'Пасує до подарунка';

  @override
  String addonWith(String name) {
    return 'Майстер: $name';
  }

  @override
  String addonAdd(String name) {
    return 'Додати $name';
  }

  @override
  String salePercentBadge(int percent) {
    return '−$percent%';
  }

  @override
  String get deliveryPlaceTitle => 'Куди доставити';

  @override
  String get deliveryPinChoose => 'Позначте місце доставки на карті';

  @override
  String get deliveryPinNoMapTitle => 'У цього магазину ще немає карти';

  @override
  String get deliveryPinNoMapMessage =>
      'Місцем доставки буде те, де зараз ваш телефон. Використовуйте це, лише якщо ви там, куди йде замовлення, або попросіть магазин доставити за вашою адресою.';

  @override
  String get deliveryPinUseHere => 'Моє місцезнаходження';

  @override
  String get deliveryPinSet => 'Позначено на карті';

  @override
  String get deliveryPinChange => 'Змінити';

  @override
  String get deliveryNeedPlace => 'Виберіть, куди доставити.';

  @override
  String get deliveryNeedPin => 'Позначте на карті, куди доставити.';

  @override
  String get inAppPaidTitle => 'Замовлення оформлено';

  @override
  String get inAppPaidBody =>
      'Ми отримали оплату, а ваше замовлення передано в магазин. Ви знайдете його у своїх замовленнях.';

  @override
  String get inAppConfirmingTitle => 'Оплату отримано';

  @override
  String get inAppConfirmingBody =>
      'Ми отримали вашу оплату. Магазин невдовзі підтвердить замовлення.';

  @override
  String get inAppNotPaidTitle => 'Оплату не завершено';

  @override
  String get inAppNotPaidBody =>
      'Гроші не списано. Кошик збережено, тож можна спробувати ще раз.';

  @override
  String get inAppViewOrders => 'Мої замовлення';

  @override
  String get inAppBackToCart => 'Назад у кошик';

  @override
  String get inAppPayTitle => 'Оплата';

  @override
  String get orderStagePreparing => 'Ваше замовлення готується';

  @override
  String get orderStageShipped => 'Уже в дорозі';

  @override
  String get orderStagePostponed => 'Доставку перенесено';

  @override
  String get orderStageFailed => 'Не вдалося доставити';

  @override
  String get orderStageReturned => 'Повернулося в магазин';

  @override
  String get orderStageDelivered => 'Доставлено';

  @override
  String orderStageNewDay(String day) {
    return 'Новий день доставки: $day';
  }

  @override
  String orderStageTryAgain(String day) {
    return 'Спробуємо ще раз: $day';
  }

  @override
  String orderStageCourier(String name) {
    return 'Кур’єр: $name';
  }

  @override
  String get orderStageCallCourier => 'Подзвонити кур’єру';

  @override
  String get orderStageFollow => 'Стежити за доставкою';

  @override
  String ratingReplyFrom(String business) {
    return 'Відповідь від $business';
  }

  @override
  String get currencyLabel => 'Валюта';

  @override
  String currencyFromRegion(String currency) {
    return '$currency · валюта вашого регіону';
  }

  @override
  String get currencyPickerHint =>
      'Ціни також показуються в цій валюті за курсом дня. Ви платите у валюті магазину, якщо під час оформлення не вказано інше.';

  @override
  String get currencySearch => 'Пошук валюти';

  @override
  String get currencyShop => 'Валюта магазину';

  @override
  String get currencyYourRegion => 'Ваш регіон';

  @override
  String get currencyAll => 'Усі валюти';

  @override
  String get currencyNoMatch => 'Такої валюти не знайдено.';

  @override
  String get currencyUseRegion => 'Використовувати валюту мого регіону';

  @override
  String approxPrice(String amount) {
    return '≈ $amount';
  }

  @override
  String youPayApprox(String converted, String total) {
    return '≈ $converted · ви платите $total';
  }

  @override
  String youPayIn(String total) {
    return 'Ви платите $total';
  }

  @override
  String youPayShopCurrency(String total, String currency) {
    return 'Ви платите $total: оплата карткою в магазині не приймає $currency.';
  }

  @override
  String orderInYourCurrency(String total) {
    return '≈ $total у вашій валюті';
  }

  @override
  String orderPaidIn(String total) {
    return 'Сплачено $total';
  }

  @override
  String get orderDeliveryTitle => 'Доставка';

  @override
  String orderDeliverySlot(String slot) {
    return '$slot, за часом магазину';
  }

  @override
  String get orderRecipientTitle => 'Отримувач';

  @override
  String get orderAddressTitle => 'Адреса';

  @override
  String get orderGiftTitle => 'Подарункова картка';

  @override
  String orderGiftFrom(String name) {
    return 'Від: $name';
  }

  @override
  String get orderGiftAnonymous => 'Надіслано анонімно';

  @override
  String get orderSummaryTitle => 'Підсумок оплати';

  @override
  String orderCouponLine(String code) {
    return 'Купон $code';
  }

  @override
  String get orderDiscountLine => 'Знижка';

  @override
  String orderPointsLine(int points) {
    return 'Бали ($points)';
  }

  @override
  String orderShippingTo(String zone) {
    return 'Доставка: $zone';
  }

  @override
  String get orderSlotFee => 'Доплата за час доставки';

  @override
  String orderTaxIncluded(String tax) {
    return 'Зокрема $tax';
  }

  @override
  String get bouquetTitle => 'Зберіть свій букет';

  @override
  String get bouquetStepFlowers => 'Квіти';

  @override
  String get bouquetStepWrap => 'Пакування';

  @override
  String get bouquetStepCard => 'Картка';

  @override
  String get bouquetStepSummary => 'Ваш букет';

  @override
  String bouquetStepOf(int step, int count) {
    return 'Крок $step з $count';
  }

  @override
  String get bouquetFlowersLine => 'Вибирайте квіти поштучно.';

  @override
  String get bouquetWrapLine => 'Виберіть пакування.';

  @override
  String get bouquetCardLine => 'Виберіть листівку та напишіть привітання.';

  @override
  String get bouquetMessageOnlyLine => 'Напишіть текст для листівки.';

  @override
  String bouquetStems(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count квітки',
      many: '$count квіток',
      few: '$count квітки',
      one: '$count квітка',
    );
    return '$_temp0';
  }

  @override
  String bouquetStemsRange(int min, int max) {
    return 'Від $min до $max квіток';
  }

  @override
  String bouquetNeedStems(int min) {
    return 'Виберіть щонайменше $min квіток.';
  }

  @override
  String bouquetMaxStems(int max) {
    return 'У букеті щонайбільше $max квіток.';
  }

  @override
  String get bouquetNoWrap => 'Без пакування';

  @override
  String get bouquetNoWrapLine => 'Квіти, перев’язані вручну.';

  @override
  String get bouquetChooseWrap => 'Виберіть пакування, щоб продовжити.';

  @override
  String get bouquetNoCard => 'Без листівки';

  @override
  String get bouquetChooseCard => 'Виберіть листівку, щоб продовжити.';

  @override
  String get bouquetWriteMessage => 'Напишіть привітання, щоб продовжити.';

  @override
  String get bouquetSkipCard => 'Без листівки';

  @override
  String get bouquetTotal => 'Сума за букет';

  @override
  String get bouquetTotalNote => 'Магазин підтверджує суму в кошику.';

  @override
  String get bouquetSendFlowers => 'Надіслати квіти';

  @override
  String bouquetChange(String part) {
    return 'Змінити: $part';
  }

  @override
  String get bouquetUnavailable => 'Зібрати букет зараз не можна.';

  @override
  String get bouquetShopInstead => 'До магазину';

  @override
  String get bouquetInCart => 'Ваш букет у кошику.';

  @override
  String get bouquetHeader => 'Ваш букет';

  @override
  String bouquetWrapPart(String name) {
    return 'Пакування: $name';
  }

  @override
  String bouquetCardPart(String name) {
    return 'Листівка: $name';
  }

  @override
  String bouquetMessage(String message) {
    return '“$message”';
  }

  @override
  String get bouquetRemove => 'Прибрати букет';

  @override
  String get paySheetWaitingTitle => 'Завершіть оплату у вікні, що відкрилося';

  @override
  String get paySheetWaitingBody =>
      'Сплатіть там карткою, через Apple Pay або Google Pay. Після цього ви повернетеся сюди.';

  @override
  String get paySheetChecking => 'Перевіряємо оплату…';

  @override
  String get paySheetPendingTitle => 'Оплату ще не підтверджено';

  @override
  String get paySheetPendingBody =>
      'Якщо ви платили, підтвердження займе кілька хвилин, і замовлення з’явиться у ваших замовленнях. Перевірте ще раз, перш ніж платити вдруге.';

  @override
  String get paySheetNotPaidTitle => 'Ще не виплачено';

  @override
  String get paySheetNotPaidBody =>
      'Гроші за це замовлення не списано. Сплатіть зараз або закрийте та поверніться пізніше.';

  @override
  String get paySheetFailedBody => 'Оплата не пройшла. Спробуйте ще раз.';

  @override
  String get paySheetClosedTitle => 'Це замовлення закрито';

  @override
  String get paySheetClosedBody =>
      'Тут більше нічого платити. Поверніться й оформіть замовлення знову, якщо воно ще потрібне.';

  @override
  String get paySheetCheckFailedTitle => 'Не вдалося перевірити оплату';

  @override
  String get paySheetCheckFailedBody =>
      'Перевірте з’єднання та спробуйте ще раз. Якщо ви платили, ваше замовлення не загубиться.';

  @override
  String get paySheetCheckAgain => 'Перевірити оплату';

  @override
  String get paySheetOpenAgain => 'Відкрити сторінку оплати';

  @override
  String get sizeGuide => 'Таблиця розмірів';

  @override
  String sizeChartIn(String unit) {
    return 'Таблиця розмірів ($unit)';
  }

  @override
  String get completeTheLook => 'Доповніть образ';

  @override
  String exchangeWithin(int days) {
    String _temp0 = intl.Intl.pluralLogic(
      days,
      locale: localeName,
      other: 'Обмін або повернення протягом $days дня',
      many: 'Обмін або повернення протягом $days днів',
      few: 'Обмін або повернення протягом $days днів',
      one: 'Обмін або повернення протягом $days дня',
    );
    return '$_temp0';
  }

  @override
  String optionSoldOut(String option) {
    return '$option, немає в наявності';
  }

  @override
  String categoryAllOf(String name) {
    return 'Усе: $name';
  }

  @override
  String categoryMenuRow(String name, String count) {
    return '$name, $count';
  }

  @override
  String get specsTitle => 'Характеристики';

  @override
  String get specsAll => 'Усі характеристики';

  @override
  String get specsFewer => 'Менше характеристик';

  @override
  String get compareAdd => 'Порівняти';

  @override
  String get compareAdded => 'У порівнянні';

  @override
  String compareOpen(int count) {
    return 'Порівняти ($count)';
  }

  @override
  String get compareTitle => 'Порівняння';

  @override
  String get compareFull => 'Порівнювати можна до 3 товарів';

  @override
  String get compareRemove => 'Прибрати з порівняння';

  @override
  String get compareEmpty =>
      'Додайте два або три товари, щоб порівняти їх поруч.';

  @override
  String get compareSpec => 'Характеристика';

  @override
  String get accessoriesTitle => 'Пасує сюди';

  @override
  String accessoriesAdd(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Додати $count товару в кошик',
      many: 'Додати $count товарів у кошик',
      few: 'Додати $count товари в кошик',
      one: 'Додати $count товар у кошик',
    );
    return '$_temp0';
  }

  @override
  String get installmentsSoon => 'Оплата частинами незабаром';

  @override
  String get tradeInTitle => 'Скільки коштує ваш старий пристрій?';

  @override
  String get tradeInLine =>
      'Виберіть пристрій і його стан, щоб за секунди дізнатися вартість.';

  @override
  String tradeInUpTo(String amount) {
    return 'До $amount';
  }

  @override
  String get tradeInCheck => 'Оцінити пристрій';

  @override
  String get tradeInModel => 'Ваш пристрій';

  @override
  String get tradeInStorage => 'Пам’ять';

  @override
  String get tradeInCondition => 'Стан';

  @override
  String get tradeInGradeLikeNew => 'Як новий';

  @override
  String get tradeInGradeGood => 'Добрий';

  @override
  String get tradeInGradeFair => 'Задовільний';

  @override
  String get tradeInGradeBroken => 'Розбитий екран';

  @override
  String get tradeInEstimate => 'Орієнтовна вартість';

  @override
  String get tradeInStart => 'Здати в трейд-ін';

  @override
  String get tradeInFinal =>
      'Остаточну вартість визначать після огляду пристрою в магазині.';

  @override
  String get tradeInContact => 'Як магазину з вами зв’язатися?';

  @override
  String get tradeInName => 'Ваше ім’я';

  @override
  String get tradeInPhone => 'Номер телефону';

  @override
  String get tradeInNote => 'Хочете щось додати? (необов’язково)';

  @override
  String get tradeInSend => 'Надіслати запит';

  @override
  String get tradeInSent => 'Ми отримали ваш запит';

  @override
  String tradeInSentLine(String model, String estimate) {
    return 'Магазин подзвонить вам щодо $model ($estimate).';
  }

  @override
  String get pcBuilderTitle => 'Зберіть свій ПК';

  @override
  String get pcBuilderLine =>
      'Вибирайте комплектуючі — ми перевіримо, чи вони сумісні.';

  @override
  String get pcBuilderStart => 'Почати збирання';

  @override
  String pcBuilderStep(int step, int count) {
    return 'Крок $step з $count';
  }

  @override
  String get pcBuilderSkip => 'Пропустити';

  @override
  String get pcBuilderNext => 'Наступний компонент';

  @override
  String get pcBuilderReview => 'Переглянути збірку';

  @override
  String get pcBuilderTotal => 'Вартість збірки';

  @override
  String pcBuilderWatts(int watts) {
    return 'Потрібно $watts Вт';
  }

  @override
  String get pcBuilderAddAll => 'Додати збірку в кошик';

  @override
  String get pcBuilderAdded => 'Збірка в кошику';

  @override
  String get pcBuilderFits => 'Усі компоненти сумісні';

  @override
  String get pcBuilderEmpty => 'Тут поки немає компонентів';

  @override
  String get pcBuilderOptional => 'Необов’язково';

  @override
  String get pcPartCpu => 'Процесор';

  @override
  String get pcPartBoard => 'Материнська плата';

  @override
  String get pcPartRam => 'Оперативна пам’ять';

  @override
  String get pcPartGpu => 'Відеокарта';

  @override
  String get pcPartStorage => 'Пам’ять';

  @override
  String get pcPartCooler => 'Охолодження';

  @override
  String get pcPartPsu => 'Блок живлення';

  @override
  String get pcPartCase => 'Корпус';

  @override
  String pcIssueSocket(String part) {
    return 'Не підходить до сокета: $part';
  }

  @override
  String pcIssueMemory(String part) {
    return 'Не той тип пам’яті для: $part';
  }

  @override
  String pcIssuePower(int watts) {
    return 'Замало потужності для цієї збірки ($watts Вт)';
  }

  @override
  String pcIssueSize(String part) {
    return 'Замалий для: $part';
  }

  @override
  String get specFilterEmpty => 'Поки нічого не підходить';

  @override
  String get appointmentStatusApproved => 'Схвалено';

  @override
  String get appointmentStatusPending => 'Очікує';

  @override
  String get appointmentStatusCancelled => 'Скасовано';

  @override
  String get appointmentStatusRejected => 'Відхилено';

  @override
  String get appointmentStatusNoShow => 'Неявка';

  @override
  String get appointmentStatusCompleted => 'Завершено';

  @override
  String get propertyTypeApartment => 'Квартира';

  @override
  String get propertyTypeVilla => 'Вілла';

  @override
  String get propertyTypeHouse => 'Будинок';

  @override
  String get propertyTypeTownhouse => 'Таунхаус';

  @override
  String get propertyTypeDuplex => 'Дуплекс';

  @override
  String get propertyTypePenthouse => 'Пентхаус';

  @override
  String get propertyTypeStudio => 'Студія';

  @override
  String get propertyTypeChalet => 'Шале';

  @override
  String get propertyTypeLand => 'Земельна ділянка';

  @override
  String get propertyTypeOffice => 'Офіс';

  @override
  String get propertyTypeShop => 'Торгове приміщення';

  @override
  String get propertyTypeWarehouse => 'Склад';

  @override
  String get propertyTypeBuilding => 'Будівля';

  @override
  String get travelPower => 'Розетка';

  @override
  String get travelEntertainment => 'Розваги';

  @override
  String get travelLounge => 'Бізнес-зал';

  @override
  String get travelSeatsNotLoaded => 'Місця не завантажилися.';

  @override
  String get travelSeatsCantChange =>
      'Місця на цьому рейсі не можна змінити в застосунку.';

  @override
  String get servicesNoneInCategory => 'У цій категорії поки немає послуг';

  @override
  String get servicesNoneInCategoryText =>
      'Виберіть іншу категорію або перегляньте всі послуги.';

  @override
  String get servicesSeeAll => 'Усі послуги';

  @override
  String get travelNoPaymentYet =>
      'Це поки не можна оплатити в застосунку. Виберіть житло з оплатою в готелі або зв’яжіться з нами.';

  @override
  String get productDetailsTitle => 'Деталі';

  @override
  String get productInfoIngredients => 'Склад';

  @override
  String get productInfoHowToUse => 'Як користуватися';

  @override
  String get productInfoSafety => 'Безпека';

  @override
  String get productInfoMaterials => 'Матеріали';

  @override
  String get productInfoCare => 'Догляд';

  @override
  String get productInfoInTheBox => 'У комплекті';

  @override
  String get productBadgeGenuine => 'Оригінальний товар';

  @override
  String get productBadgeSafetyTested => 'Перевірено на безпеку';

  @override
  String get productBadgeOrganic => 'Органічне';

  @override
  String get productBadgeHandmade => 'Ручна робота';

  @override
  String get productBadgeCrueltyFree => 'Не тестується на тваринах';

  @override
  String get productBadgeGiftWrap => 'Є подарункове пакування';

  @override
  String productExpiry(String date) {
    return 'Вжити до $date';
  }

  @override
  String productAgeMonths(int from, int to) {
    return 'Вік $from–$to міс.';
  }

  @override
  String productAgeYears(int from, int to) {
    String _temp0 = intl.Intl.pluralLogic(
      to,
      locale: localeName,
      other: 'Вік $from–$to року',
      many: 'Вік $from–$to років',
      few: 'Вік $from–$to роки',
      one: 'Вік $from–$to рік',
    );
    return '$_temp0';
  }

  @override
  String productAgeMixed(int from, int to) {
    String _temp0 = intl.Intl.pluralLogic(
      to,
      locale: localeName,
      other: 'Від $from міс. до $to року',
      many: 'Від $from міс. до $to років',
      few: 'Від $from міс. до $to років',
      one: 'Від $from міс. до $to року',
    );
    return '$_temp0';
  }

  @override
  String productAgePlusMonths(int from) {
    String _temp0 = intl.Intl.pluralLogic(
      from,
      locale: localeName,
      other: 'Від $from місяця',
      many: 'Від $from місяців',
      few: 'Від $from місяців',
      one: 'Від $from місяця',
    );
    return '$_temp0';
  }

  @override
  String productAgePlusYears(int from) {
    String _temp0 = intl.Intl.pluralLogic(
      from,
      locale: localeName,
      other: 'Від $from року',
      many: 'Від $from років',
      few: 'Від $from років',
      one: 'Від $from року',
    );
    return '$_temp0';
  }

  @override
  String quizStep(int n, int total) {
    return 'Запитання $n з $total';
  }

  @override
  String get quizAgain => 'Почати знову';

  @override
  String get quizResultTitle => 'Ваш результат';

  @override
  String sizeFinderFits(String size) {
    return 'Ваш розмір: $size';
  }

  @override
  String swatchChosen(String name) {
    return '$name, вибрано';
  }

  @override
  String get productDimensions => 'Габарити';

  @override
  String get productMadeToOrder => 'Виготовляється на замовлення';

  @override
  String get deliverySlotsKept =>
      'Ми збережемо цей день і час для оформлення замовлення.';

  @override
  String get deliverySlotsAssembly => 'Команда все збере того ж дня.';

  @override
  String get deliverySlotsNone => 'Зараз немає відкритих днів доставки.';

  @override
  String get saveToWishlist => 'Додати в обране';

  @override
  String get wishlistOnPhone =>
      'Ваші вподобані зберігаються на цьому телефоні. Увійдіть, щоб вони були на всіх телефонах.';

  @override
  String get wishlistFailed => 'Не вдалося змінити обране. Спробуйте ще раз.';

  @override
  String get reviewAddPhotos => 'Додати фото';

  @override
  String reviewPhotosCount(int count, int max) {
    return 'Фото: $count з $max';
  }

  @override
  String get reviewPhotoRemove => 'Прибрати це фото';

  @override
  String reviewPhotoTooBig(String size) {
    return 'Фото завелике. Виберіть до $size.';
  }

  @override
  String get reviewPhotoType => 'Виберіть фото (JPEG, PNG чи WebP).';

  @override
  String get reviewOnlyBuyers => 'Відгук можуть залишити покупці цього товару.';

  @override
  String reviewsSeeAll(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Переглянути всі $count відгуку',
      many: 'Переглянути всі $count відгуків',
      few: 'Переглянути всі $count відгуки',
      one: 'Переглянути $count відгук',
    );
    return '$_temp0';
  }

  @override
  String get reviewPhotosTitle => 'Фото покупців';

  @override
  String reviewPhotoOf(int n) {
    return 'Фото покупця $n';
  }

  @override
  String get notifyMeBack => 'Повідомити про надходження';

  @override
  String get notifyMeWaiting => 'Ми повідомимо, коли з’явиться';

  @override
  String get notifyMeStop => 'Не повідомляти';

  @override
  String get notifyMeSaved =>
      'Готово. Ви отримаєте сповіщення, коли товар з’явиться в наявності.';

  @override
  String get notifyMeSignIn => 'Увійдіть, щоб дізнатися, коли з’явиться.';

  @override
  String get filterPrice => 'Ціна';

  @override
  String get filterBrand => 'Бренд';

  @override
  String filterPriceRange(String min, String max) {
    return 'Від $min до $max';
  }

  @override
  String get filterOpen => 'Фільтр товарів';

  @override
  String get productBuyNow => 'Купити зараз';

  @override
  String productPriceFrom(String price) {
    return 'Від $price';
  }

  @override
  String get productDeliveryReturns => 'Доставка та повернення';

  @override
  String get communityTabFeed => 'Спільнота';

  @override
  String get communityTabQuestions => 'Питання';

  @override
  String get communityTabGroups => 'Групи';

  @override
  String get communityTabMessages => 'Чати';

  @override
  String get communityTabProfile => 'Профіль';

  @override
  String get communityFeedEmpty => 'Дописів поки немає';

  @override
  String get communityQuestionsEmpty => 'Запитань поки немає';

  @override
  String get communityGroupsEmpty => 'Груп поки немає';

  @override
  String get communityMessagesEmpty => 'Повідомлень поки немає';

  @override
  String get communityPrivate => 'Приватна';

  @override
  String get communityJoin => 'Приєднатися';

  @override
  String get communityJoined => 'Ви в групі';

  @override
  String get communityAccepted => 'Прийнята відповідь';

  @override
  String get communityUnread => 'Непрочитане';

  @override
  String get communityAnswerHint => 'Написати відповідь';

  @override
  String get communityMessageHint => 'Напишіть повідомлення';

  @override
  String get communitySend => 'Надіслати';

  @override
  String get communitySignInTitle => 'Увійдіть, щоб брати участь';

  @override
  String get communitySignInMessage =>
      'Ваш профіль і повідомлення з’являться тут після входу.';

  @override
  String get communityAccount => 'Акаунт і налаштування';

  @override
  String get noNotificationsMessageCommunity =>
      'Тут з’являтимуться відповіді, повідомлення та новини спільноти.';

  @override
  String communityAnswers(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count відповіді',
      many: '$count відповідей',
      few: '$count відповіді',
      one: '$count відповідь',
      zero: 'Відповідей немає',
    );
    return '$_temp0';
  }

  @override
  String communityComments(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count коментаря',
      many: '$count коментарів',
      few: '$count коментарі',
      one: '$count коментар',
      zero: 'Коментарів немає',
    );
    return '$_temp0';
  }

  @override
  String communityMembers(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count учасника',
      many: '$count учасників',
      few: '$count учасники',
      one: '$count учасник',
    );
    return '$_temp0';
  }

  @override
  String learningNextShort(String title) {
    return 'Далі · $title';
  }

  @override
  String learningDoneOf(int done, int total) {
    return 'Виконано $done з $total';
  }

  @override
  String get learningResumeShort => 'Відновити';

  @override
  String mastheadMorning(String name) {
    return 'Доброго ранку, $name';
  }

  @override
  String mastheadAfternoon(String name) {
    return 'Добрий день, $name';
  }

  @override
  String mastheadEvening(String name) {
    return 'Добрий вечір, $name';
  }

  @override
  String get mastheadWelcome => 'Вітаємо';

  @override
  String get bandShow => 'Показати';

  @override
  String get bandHide => 'Сховати';

  @override
  String get bandForgot => 'Забули пароль?';

  @override
  String get bandCreate => 'Створити акаунт';

  @override
  String get sheetSearch => 'Пошук курсів';

  @override
  String get sheetMostChosen => 'Обирають найчастіше';

  @override
  String get ledgerCertificates => 'Сертифікати';

  @override
  String get ledgerInThisLesson => 'У цьому уроці';

  @override
  String get ledgerMarkDone => 'Позначити виконаним';

  @override
  String get notesNew => 'Нові';

  @override
  String get notesEarlier => 'Раніше';

  @override
  String get settingsAuto => 'Авто';

  @override
  String get searchRecent => 'Нещодавні';

  @override
  String get searchTry => 'Спробуйте';

  @override
  String get searchClear => 'Очистити пошук';

  @override
  String get searchNothing => 'Нічого не знайдено';

  @override
  String get searchNothingLine => 'Спробуйте інше слово або тему нижче.';

  @override
  String searchResults(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count курсу',
      many: '$count курсів',
      few: '$count курси',
      one: '$count курс',
    );
    return '$_temp0';
  }

  @override
  String get signInAsReviewer => 'Вхід для перевіряючих';

  @override
  String get showroomTabCars => 'Авто';

  @override
  String get showroomTabRent => 'Орендувати авто';

  @override
  String get showroomTabBookings => 'Броні';

  @override
  String get showroomRentTitle => 'Авто в оренду';

  @override
  String get showroomSellYourCar => 'Продати авто';

  @override
  String get showroomSearchHint => 'Пошук за маркою чи моделлю';

  @override
  String get showroomLoadingCars => 'Завантаження авто';

  @override
  String get showroomNoCarsTitle => 'Немає таких авто';

  @override
  String get showroomNoCarsMessage =>
      'Приберіть частину фільтрів або змініть запит.';

  @override
  String get showroomMake => 'Марка';

  @override
  String get showroomModel => 'Модель';

  @override
  String get showroomBody => 'Тип кузова';

  @override
  String get showroomFuel => 'Пальне';

  @override
  String get showroomTransmission => 'Коробка передач';

  @override
  String get showroomYear => 'Рік';

  @override
  String get showroomDailyRange => 'Ціна за день';

  @override
  String get showroomMileageUpTo => 'Пробіг до';

  @override
  String get showroomKmUnit => 'км';

  @override
  String get showroomSortYear => 'Новіші за роком';

  @override
  String get showroomSortMileage => 'Найменший пробіг';

  @override
  String get showroomBodySedan => 'Седан';

  @override
  String get showroomBodySuv => 'Позашляховик';

  @override
  String get showroomBodyHatchback => 'Хетчбек';

  @override
  String get showroomBodyCoupe => 'Купе';

  @override
  String get showroomBodyConvertible => 'Кабріолет';

  @override
  String get showroomBodyPickup => 'Пікап';

  @override
  String get showroomBodyVan => 'Фургон';

  @override
  String get showroomBodyWagon => 'Універсал';

  @override
  String get showroomBodyMinivan => 'Мінівен';

  @override
  String get showroomBodySports => 'Спорткар';

  @override
  String get showroomBodyClassic => 'Класика';

  @override
  String get showroomFuelPetrol => 'Бензин';

  @override
  String get showroomFuelDiesel => 'Дизель';

  @override
  String get showroomFuelHybrid => 'Гібрид';

  @override
  String get showroomFuelPluginHybrid => 'Плагін-гібрид';

  @override
  String get showroomFuelElectric => 'Електро';

  @override
  String get showroomFuelLpg => 'Газ (LPG)';

  @override
  String get showroomAutomatic => 'Автомат';

  @override
  String get showroomManual => 'Механіка';

  @override
  String get showroomDriveFwd => 'Передній привід';

  @override
  String get showroomDriveRwd => 'Задній привід';

  @override
  String get showroomDriveAwd => 'Повний привід';

  @override
  String get showroomForRent => 'Оренда';

  @override
  String get showroomUsed => 'Вживане';

  @override
  String get showroomNew => 'Нове';

  @override
  String get showroomReserved => 'Заброньовано';

  @override
  String get showroomSold => 'Продано';

  @override
  String get showroomRented => 'В оренді';

  @override
  String showroomKm(String number) {
    return '$number км';
  }

  @override
  String get showroomPriceOnRequest => 'Ціна за запитом';

  @override
  String showroomPerDay(String price) {
    return '$price за день';
  }

  @override
  String showroomPerWeek(String price) {
    return '$price за тиждень';
  }

  @override
  String get showroomNegotiable => 'Торг';

  @override
  String get showroomFeatured => 'Рекомендуємо';

  @override
  String get showroomSave => 'Зберегти';

  @override
  String get showroomUnsave => 'Прибрати з обраного';

  @override
  String get showroomLoadingCar => 'Завантаження авто';

  @override
  String showroomStockNumber(String reference) {
    return 'Склад № $reference';
  }

  @override
  String get showroomSpecs => 'Характеристики';

  @override
  String get showroomMileage => 'Пробіг';

  @override
  String get showroomDrive => 'Привід';

  @override
  String get showroomEngine => 'Двигун';

  @override
  String get showroomPower => 'Потужність';

  @override
  String showroomHorsepower(int power) {
    return '$power к. с.';
  }

  @override
  String get showroomSeats => 'Місця';

  @override
  String get showroomDoors => 'Двері';

  @override
  String get showroomColour => 'Колір';

  @override
  String get showroomWarranty => 'Гарантія';

  @override
  String showroomMonths(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count місяця',
      many: '$count місяців',
      few: '$count місяці',
      one: '$count місяць',
    );
    return '$_temp0';
  }

  @override
  String get showroomFeatures => 'Комплектація';

  @override
  String get showroomInspection => 'Техогляд';

  @override
  String showroomScore(int score) {
    return '$score зі 100';
  }

  @override
  String showroomInspectedOn(String date) {
    return 'Перевірено $date';
  }

  @override
  String get showroomSimilar => 'Схожі авто';

  @override
  String get showroomRentByCall =>
      'Подзвоніть в автосалон, щоб орендувати це авто.';

  @override
  String get showroomRentThis => 'Орендувати це авто';

  @override
  String get showroomBookTestDrive => 'Записатися на тест-драйв';

  @override
  String get showroomAsk => 'Запитати';

  @override
  String get showroomFinanceTitle => 'Щомісячні платежі';

  @override
  String showroomPerMonth(String price) {
    return '$price на місяць';
  }

  @override
  String showroomFinanceLine(String down, String percent, String rate) {
    return 'Перший внесок $down ($percent%), $rate% річних';
  }

  @override
  String get showroomFinanceNote =>
      'Це орієнтовний розрахунок, а не пропозиція кредиту. Умови підтверджує автосалон.';

  @override
  String get showroomVisit => 'Відвідати салон';

  @override
  String showroomHours(String opens, String closes) {
    return 'Відчинено з $opens до $closes';
  }

  @override
  String showroomClosedOn(String days) {
    return 'Вихідні: $days';
  }

  @override
  String get showroomAskTitle => 'Запитати в салоні';

  @override
  String get showroomKindQuestion => 'Запитання';

  @override
  String get showroomKindQuote => 'Розрахунок вартості';

  @override
  String get showroomKindCallBack => 'Передзвоніть мені';

  @override
  String showroomInquiryTemplate(String car) {
    return 'Доброго дня, мене цікавить $car. Авто ще продається?';
  }

  @override
  String get showroomWriteQuestion => 'Напишіть запитання.';

  @override
  String get showroomInquirySent => 'Надіслано. Автосалон зв’яжеться з вами.';

  @override
  String get showroomYourPhone => 'Ваш телефон';

  @override
  String get showroomPhoneHelp => 'Щоб салон міг вам подзвонити.';

  @override
  String get showroomYourDetails => 'Ваші дані';

  @override
  String get showroomNoteHint => 'Примітка для салону (необов’язково)';

  @override
  String get showroomRentOff => 'Оренда не пропонується';

  @override
  String get showroomRentOffMessage =>
      'Цей салон не здає авто в оренду через застосунок.';

  @override
  String get showroomNotBookable => 'Зараз не орендується в застосунку';

  @override
  String get showroomNotBookableMessage => 'Подзвоніть у салон щодо оренди.';

  @override
  String get showroomLoadingDays => 'Завантаження вільних днів';

  @override
  String get showroomChooseDays => 'Виберіть дні';

  @override
  String get showroomTapPickup =>
      'Торкніться дня отримання, а потім дня повернення.';

  @override
  String get showroomTapReturn => 'Тепер торкніться дня повернення.';

  @override
  String get showroomClosedThatDay => 'Того дня салон зачинений.';

  @override
  String get showroomDaysTaken =>
      'У деякі з цих днів авто зайняте. Виберіть інші.';

  @override
  String showroomDaysRule(int min, int max) {
    return 'Оренда від $min до $max днів.';
  }

  @override
  String get showroomPickupDay => 'Отримання';

  @override
  String get showroomReturnDay => 'Повернення';

  @override
  String get showroomTaken => 'Зайнято';

  @override
  String get showroomClosed => 'Зачинено';

  @override
  String get showroomEarlierMonth => 'Попередній місяць';

  @override
  String get showroomLaterMonth => 'Наступний місяць';

  @override
  String showroomDaysCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count дня',
      many: '$count днів',
      few: '$count дні',
      one: '$count день',
    );
    return '$_temp0';
  }

  @override
  String get showroomPickupTime => 'Час отримання';

  @override
  String get showroomDeliveryTime => 'Час доставки';

  @override
  String get showroomNoTimesToday =>
      'Сьогодні вільного часу отримання вже немає. Виберіть інший день.';

  @override
  String get showroomExtras => 'Додатково';

  @override
  String get showroomInsurance => 'Страхування';

  @override
  String get showroomDelivery => 'Доставити авто мені';

  @override
  String get showroomFree => 'Безкоштовно';

  @override
  String get showroomDeliveryAddress => 'Адреса доставки авто';

  @override
  String get showroomWriteAddress => 'Напишіть, куди доставити авто.';

  @override
  String showroomRentAndPay(String amount) {
    return 'Орендувати й сплатити $amount';
  }

  @override
  String get showroomRentNow => 'Орендувати';

  @override
  String get showroomRentalBooked => 'Оренду заброньовано.';

  @override
  String get showroomPaidMessage => 'Дякуємо. Оплата пройшла.';

  @override
  String get showroomNotPaidMessage =>
      'Ще не оплачено. Сплатіть, поки бронь не минула, щоб авто залишилося за вами.';

  @override
  String get showroomPriceTitle => 'Ціна';

  @override
  String get showroomRentLabel => 'Оренда';

  @override
  String get showroomTotal => 'Усього';

  @override
  String get showroomPayInApp => 'Сплачено в застосунку';

  @override
  String get showroomDepositNow => 'Завдаток сплачено в застосунку';

  @override
  String get showroomAtPickup => 'Під час отримання';

  @override
  String get showroomSecurityDeposit => 'Застава';

  @override
  String showroomSecurityOnline(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other:
          'Сплачується зараз у застосунку й повертається протягом $count дня після повернення авто.',
      many:
          'Сплачується зараз у застосунку й повертається протягом $count днів після повернення авто.',
      few:
          'Сплачується зараз у застосунку й повертається протягом $count днів після повернення авто.',
      one:
          'Сплачується зараз у застосунку й повертається протягом $count дня після повернення авто.',
      zero: 'Сплачується зараз у застосунку й повертається під час повернення авто.',
    );
    return '$_temp0';
  }

  @override
  String showroomSecurityAtShowroom(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other:
          'Сплачується в салоні під час отримання й повертається протягом $count дня після повернення авто.',
      many:
          'Сплачується в салоні під час отримання й повертається протягом $count днів після повернення авто.',
      few:
          'Сплачується в салоні під час отримання й повертається протягом $count днів після повернення авто.',
      one:
          'Сплачується в салоні під час отримання й повертається протягом $count дня після повернення авто.',
      zero: 'Сплачується в салоні під час отримання й повертається під час повернення авто.',
    );
    return '$_temp0';
  }

  @override
  String get showroomDueNow => 'Сплатити зараз';

  @override
  String showroomCancelHours(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Безкоштовне скасування за $count години до отримання.',
      many: 'Безкоштовне скасування за $count годин до отримання.',
      few: 'Безкоштовне скасування за $count години до отримання.',
      one: 'Безкоштовне скасування за $count годину до отримання.',
    );
    return '$_temp0';
  }

  @override
  String get showroomRentalTerms => 'Умови оренди';

  @override
  String get showroomRentalTitle => 'Оренда';

  @override
  String get showroomLoadingRental => 'Завантаження оренди';

  @override
  String showroomReference(String reference) {
    return 'Бронювання $reference';
  }

  @override
  String showroomPayBy(String time) {
    return 'Сплатіть до $time, щоб авто залишилося за вами.';
  }

  @override
  String showroomPayAmount(String amount) {
    return 'Сплатити $amount';
  }

  @override
  String get showroomCancelRental => 'Скасувати оренду';

  @override
  String get showroomCancelRentalTitle => 'Скасувати цю оренду?';

  @override
  String get showroomCancelRentalMessage =>
      'Авто знову стане доступним для інших.';

  @override
  String get showroomCancelPaidMessage =>
      'Повернення коштів — за умовами скасування салону.';

  @override
  String get showroomRentalCancelled => 'Оренду скасовано.';

  @override
  String get showroomCancelledByYou => 'Ви скасували цю оренду.';

  @override
  String get showroomCancelledUnpaid => 'Скасовано, бо вчасно не сплачено.';

  @override
  String get showroomCancelledByShowroom => 'Автосалон скасував цю оренду.';

  @override
  String get showroomYourDays => 'Ваші дні';

  @override
  String get showroomBroughtOn => 'Доставка авто';

  @override
  String get showroomBroughtTo => 'Адреса';

  @override
  String showroomDayAt(String day, String time) {
    return '$day о $time';
  }

  @override
  String get showroomIncluded => 'Включено';

  @override
  String get showroomPayment => 'Оплата';

  @override
  String get showroomState => 'Статус';

  @override
  String get showroomRefund => 'Повернення коштів';

  @override
  String get showroomWhereToPickUp => 'Де забрати';

  @override
  String get showroomBringLicence =>
      'Візьміть із собою водійське посвідчення та документ, що посвідчує особу.';

  @override
  String get showroomAwaitingPayment => 'Очікує оплати';

  @override
  String get showroomConfirmed => 'Підтверджено';

  @override
  String get showroomPickedUp => 'Отримано';

  @override
  String get showroomReturned => 'Повернено';

  @override
  String get showroomCancelled => 'Скасовано';

  @override
  String get showroomUnpaid => 'Не оплачено';

  @override
  String get showroomDepositPaid => 'Завдаток сплачено';

  @override
  String get showroomPaid => 'Платні';

  @override
  String get showroomRefundDue => 'Кошти повертаються';

  @override
  String get showroomRefunded => 'Повернено';

  @override
  String get showroomSecurityDue => 'До сплати';

  @override
  String get showroomSecurityHeld => 'Утримується салоном';

  @override
  String get showroomSecurityReturnDue => 'Повертається';

  @override
  String get showroomSecurityReturned => 'Повернено';

  @override
  String get showroomTestDrivesOff => 'Тест-драйв не пропонується';

  @override
  String showroomTestDriveIntro(int minutes) {
    return 'Поїздка приблизно на $minutes хв із командою салону. Виберіть день і час, а салон підтвердить.';
  }

  @override
  String get showroomChooseDay => 'День';

  @override
  String get showroomChooseTime => 'Виберіть час';

  @override
  String get showroomNoTimesThatDay =>
      'Того дня вільного часу немає. Виберіть інший день.';

  @override
  String showroomBookAt(String day, String time) {
    return 'Записатися: $day о $time';
  }

  @override
  String get showroomTestDriveBooked =>
      'Запит на тест-драйв надіслано. Салон підтвердить його.';

  @override
  String get showroomTestDrive => 'Тест-драйв';

  @override
  String get showroomDetails => 'Деталі';

  @override
  String get showroomHowLong => 'Тривалість';

  @override
  String showroomMinutes(int minutes) {
    return '$minutes хв';
  }

  @override
  String get showroomTheirReply => 'Відповідь салону';

  @override
  String get showroomCancelTestDrive => 'Скасувати тест-драйв';

  @override
  String get showroomCancelTestDriveTitle => 'Скасувати цей тест-драйв?';

  @override
  String get showroomCancelTestDriveMessage => 'Салон отримає сповіщення.';

  @override
  String get showroomTestDriveCancelled => 'Тест-драйв скасовано.';

  @override
  String get showroomRentals => 'Оренди';

  @override
  String get showroomTestDrives => 'Тест-драйви';

  @override
  String get showroomCarsOffered => 'Запропоновані авто';

  @override
  String get showroomInquiries => 'Звернення';

  @override
  String get showroomSignInTitle => 'Увійдіть, щоб побачити броні';

  @override
  String get showroomSignInMessage =>
      'Тут зберігаються ваші оренди, тест-драйви, запропоновані авто та звернення.';

  @override
  String get showroomNothingHere => 'Тут поки нічого показати';

  @override
  String get showroomNoRentals => 'Оренд поки немає';

  @override
  String get showroomNoRentalsMessage => 'Тут з’являтимуться орендовані авто.';

  @override
  String get showroomSeeCarsForRent => 'Авто в оренду';

  @override
  String showroomDayToDay(String from, String to) {
    return 'З $from до $to';
  }

  @override
  String get showroomNoTestDrives => 'Тест-драйвів поки немає';

  @override
  String get showroomNoTestDrivesMessage => 'Запишіться зі сторінки авто.';

  @override
  String get showroomOfferAnother => 'Запропонувати ще авто';

  @override
  String get showroomNoCarsOffered => 'Запропонованих авто поки немає';

  @override
  String get showroomNoCarsOfferedMessage =>
      'Запропонуйте своє авто, і салон зробить вам пропозицію.';

  @override
  String showroomOfferOf(String amount) {
    return 'Пропозиція: $amount';
  }

  @override
  String get showroomAskShowroom => 'Запитати в салоні';

  @override
  String get showroomNoInquiries => 'Звернень поки немає';

  @override
  String get showroomNoInquiriesMessage =>
      'Тут з’являтимуться ваші запитання до салону з відповідями.';

  @override
  String get showroomCarOffered => 'Запропоноване авто';

  @override
  String get showroomTheirOffer => 'Пропозиція салону';

  @override
  String get showroomWhatYouSent => 'Що ви надіслали';

  @override
  String get showroomTrim => 'Комплектація';

  @override
  String get showroomAskingPrice => 'Бажана ціна';

  @override
  String get showroomPhotos => 'Фото';

  @override
  String get showroomInquiry => 'Звернення';

  @override
  String get showroomYouAsked => 'Ви запитали';

  @override
  String get showroomNoReplyYet =>
      'Відповіді ще немає. Салон скоро відповість.';

  @override
  String get showroomRequested => 'Чекаємо на салон';

  @override
  String get showroomCompleted => 'Готово';

  @override
  String get showroomReceived => 'Отримано';

  @override
  String get showroomContacted => 'На зв’язку';

  @override
  String get showroomOfferMade => 'Є пропозиція';

  @override
  String get showroomBought => 'Куплено салоном';

  @override
  String get showroomDeclined => 'Відхилено';

  @override
  String get showroomWaitingReply => 'Очікує відповіді';

  @override
  String get showroomAnswered => 'Є відповідь';

  @override
  String get showroomClosedInquiry => 'Закрито';

  @override
  String get showroomSellOff => 'Продаж вашого авто не пропонується';

  @override
  String get showroomSellSignIn =>
      'Увійдіть, щоб запропонувати салону своє авто.';

  @override
  String get showroomSellIntro =>
      'Розкажіть про авто й додайте фото. Салон перегляне й зробить вам пропозицію.';

  @override
  String get showroomYourCar => 'Ваше авто';

  @override
  String get showroomRequired => 'Обов’язково';

  @override
  String showroomYearRule(int year) {
    return 'Рік від 1950 до $year';
  }

  @override
  String get showroomMileageKm => 'Пробіг (км)';

  @override
  String get showroomTrimOptional => 'Комплектація (необов’язково)';

  @override
  String get showroomColourOptional => 'Колір (необов’язково)';

  @override
  String showroomPhotosCount(int count, int max) {
    return 'Фото ($count з $max)';
  }

  @override
  String get showroomAddPhoto => 'Додати фото';

  @override
  String get showroomRemovePhoto => 'Прибрати фото';

  @override
  String get showroomPhotoType => 'Виберіть фото JPEG, PNG чи WebP до 8 МБ.';

  @override
  String get showroomPriceAndContact => 'Ціна та контакти';

  @override
  String showroomAskingOptional(String currency) {
    return 'Ваша ціна в $currency (необов’язково)';
  }

  @override
  String get showroomAskingHelp =>
      'Залиште порожнім, щоб отримати пропозицію салону.';

  @override
  String get showroomNotesOptional => 'Ще щось про авто (необов’язково)';

  @override
  String showroomSendingPhotos(int index, int total) {
    return 'Надсилаємо фото $index з $total';
  }

  @override
  String get showroomSendOffer => 'Надіслати в салон';

  @override
  String get showroomOfferSent =>
      'Надіслано. Салон зв’яжеться з вами з пропозицією.';

  @override
  String get showroomSavedSignIn => 'Увійдіть, щоб зберігати авто';

  @override
  String get showroomSavedSignInMessage =>
      'Збережені авто доступні на всіх ваших пристроях.';

  @override
  String get showroomNoSaved => 'Збережених авто поки немає';

  @override
  String get showroomNoSavedMessage =>
      'Торкніться сердечка на авто, щоб зберегти його тут.';

  @override
  String get showroomBrowseCars => 'Переглянути авто';

  @override
  String get noNotificationsMessageShowroom =>
      'Тут з’являтимуться новини про ваші оренди, тест-драйви та пропозиції.';

  @override
  String get showroomNotFound =>
      'Не вдалося це знайти. Можливо, його видалили.';

  @override
  String get boutiquesTitle => 'Бутики';

  @override
  String get boutiquesLoading => 'Завантаження бутиків';

  @override
  String get boutiquesEmptyTitle => 'Бутиків поки немає';

  @override
  String get boutiquesEmptyMessage => 'Тут з’являтимуться бутики магазину.';

  @override
  String boutiqueProductCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count товару',
      many: '$count товарів',
      few: '$count товари',
      one: '$count товар',
      zero: 'Товарів немає',
    );
    return '$_temp0';
  }

  @override
  String boutiqueFrom(String name) {
    return 'Від $name';
  }

  @override
  String boutiqueOpen(String name) {
    return 'Відкрити $name';
  }

  @override
  String get boutiqueNoProductsTitle => 'Тут поки немає товарів';

  @override
  String get boutiqueNoProductsMessage =>
      'У цьому бутику ще немає товарів. Загляньте пізніше.';

  @override
  String boutiqueSubtotal(String name, String amount) {
    return '$name: $amount';
  }

  @override
  String offerBuyGetFree(int buy, int get) {
    return 'Купіть $buy — отримайте $get безкоштовно';
  }

  @override
  String offerBuyGetPercent(int buy, int get, int percent) {
    return 'Купіть $buy — отримайте $get зі знижкою $percent%';
  }

  @override
  String offerSaving(String offer, String amount) {
    return '$offer: ви економите $amount';
  }

  @override
  String get wheelTitle => 'Крутіть колесо';

  @override
  String get wheelBannerText => 'Виграйте промокод на наступне замовлення.';

  @override
  String get wheelBannerButton => 'Крутити';

  @override
  String get wheelRuleOnce =>
      'Одна спроба. Кожен приз — промокод на одне замовлення.';

  @override
  String get wheelRuleDay =>
      'Одна спроба на день. Кожен приз — промокод на одне замовлення.';

  @override
  String get wheelRuleWeek =>
      'Одна спроба на тиждень. Кожен приз — промокод на одне замовлення.';

  @override
  String get wheelSpin => 'Крутити';

  @override
  String get wheelSignIn => 'Увійти, щоб крутити';

  @override
  String wheelNextSpin(String when) {
    return 'Наступна спроба: $when';
  }

  @override
  String get wheelNoMoreSpins => 'Свою спробу ви вже використали.';

  @override
  String wheelWon(String label) {
    return 'Ваш виграш: $label';
  }

  @override
  String get wheelNoPrizeTitle => 'Цього разу без призу';

  @override
  String get wheelNoPrizeMessage => 'Дякуємо за гру.';

  @override
  String wheelPercentOff(int percent) {
    return '−$percent% на ваше замовлення';
  }

  @override
  String wheelAmountOff(String amount) {
    return '−$amount на ваше замовлення';
  }

  @override
  String wheelMinOrder(String amount) {
    return 'Для замовлень від $amount';
  }

  @override
  String get wheelYourCode => 'Ваш код';

  @override
  String wheelCodeUntil(String date) {
    return 'На одне замовлення, до $date';
  }

  @override
  String get wheelCodeExpired => 'Термін дії коду минув.';

  @override
  String get wheelCopy => 'Копіювати';

  @override
  String get wheelCopied => 'Код скопійовано';

  @override
  String get wheelUseInCart => 'Застосувати в кошику';

  @override
  String get wheelClosedTitle => 'Колесо відпочиває';

  @override
  String get wheelClosedMessage =>
      'Зараз колесо недоступне. Загляньте пізніше.';

  @override
  String get wheelLastPrize => 'Ваш останній приз';

  @override
  String wheelSemantics(String labels) {
    return 'Колесо призів: $labels';
  }

  @override
  String get groupBuyTitle => 'Купуємо разом';

  @override
  String groupPricePill(String price) {
    return 'Групова ціна $price';
  }

  @override
  String groupUsualPrice(String price) {
    return 'Звичайна ціна $price';
  }

  @override
  String groupJoinedOf(int members, int size) {
    return 'Приєдналися $members із $size';
  }

  @override
  String groupPlacesLeft(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Потрібно ще $count людини',
      many: 'Потрібно ще $count людей',
      few: 'Потрібні ще $count людини',
      one: 'Потрібна ще $count людина',
    );
    return '$_temp0';
  }

  @override
  String groupEndsIn(String time) {
    return 'Закінчується через $time';
  }

  @override
  String groupStartHint(int size) {
    return 'Створіть групу. Коли приєднаються $size людей, кожен отримає цю ціну.';
  }

  @override
  String get groupHowItWorks =>
      'Приєднатися — безкоштовно. Коли група набереться, ви отримаєте замовлення за цією ціною, яке треба сплатити протягом 24 годин. Якщо група не набереться вчасно, гроші не спишуться.';

  @override
  String get groupJoin => 'Приєднатися';

  @override
  String get groupSignInToJoin => 'Увійти, щоб приєднатися';

  @override
  String groupYouAreIn(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Ви в групі: $count товару',
      many: 'Ви в групі: $count товарів',
      few: 'Ви в групі: $count товари',
      one: 'Ви в групі: $count товар',
    );
    return '$_temp0';
  }

  @override
  String get groupLeave => 'Вийти з групи';

  @override
  String get groupJoinedMessage =>
      'Ви в групі! Повідомимо, коли вона набереться.';

  @override
  String get groupLeftMessage => 'Ви вийшли з групи.';

  @override
  String get groupCompleteMessage =>
      'Група набралася! Сплатіть замовлення протягом 24 годин.';

  @override
  String get groupInvite => 'Запросити друзів';

  @override
  String get myGroups => 'Мої групи';

  @override
  String get myGroupsEmptyTitle => 'Груп поки немає';

  @override
  String get myGroupsEmptyMessage =>
      'Приєднайтеся до групи на товарі з груповою ціною — вона з’явиться тут.';

  @override
  String get groupStatusOpen => 'Відкрита';

  @override
  String get groupStatusComplete => 'Набрана';

  @override
  String get groupStatusFailed => 'Не набралася';

  @override
  String groupPay(String amount) {
    return 'Сплатити $amount';
  }

  @override
  String groupPayBy(String when) {
    return 'Сплатити до $when';
  }

  @override
  String groupPaid(String number) {
    return 'Оплачено · замовлення $number';
  }

  @override
  String groupAwaitingPayment(String number) {
    return 'Замовлення $number: чекаємо, поки магазин підтвердить вашу оплату.';
  }

  @override
  String get groupPayEnded => 'Час на оплату минув.';

  @override
  String get groupOrderCancelled =>
      'Не сплачено протягом 24 годин, тому замовлення скасовано.';

  @override
  String get groupSoldOut =>
      'Товар розкупили раніше, ніж створили ваше замовлення. Гроші не списано.';

  @override
  String get groupUnavailable =>
      'Товар більше недоступний, тому замовлення не створено. Гроші не списано.';

  @override
  String get groupFailedNote =>
      'Вчасно набралося замало людей. Гроші не списано.';

  @override
  String get groupPaidMessage => 'Оплачено. Дякуємо!';

  @override
  String get groupNotPaidMessage =>
      'Ще не оплачено. Сплатити можна в розділі «Мої групи».';

  @override
  String groupProgressSemantics(int members, int size) {
    return 'Група: приєдналися $members із $size';
  }

  @override
  String get groupPlaceHint =>
      'Замовлення з’явиться тут, коли група набереться.';

  @override
  String get shopLiveTitle => 'Покупки наживо';

  @override
  String get shopLiveNowBadge => 'Зараз наживо';

  @override
  String get shopLiveBannerText =>
      'Дивіться й купуйте товари, поки ми їх показуємо.';

  @override
  String get shopLiveBannerWatch => 'Дивитися';

  @override
  String shopLiveBannerNext(String when) {
    return 'Наступний ефір: $when';
  }

  @override
  String get shopLiveBannerDetails => 'Деталі';

  @override
  String get shopLiveStartsIn => 'Початок через';

  @override
  String shopLiveStartsAt(String when) {
    return 'Початок $when';
  }

  @override
  String get shopLiveStartingSoon => 'Скоро почнеться';

  @override
  String get shopLiveUnitDays => 'дн.';

  @override
  String get shopLiveUnitHours => 'год';

  @override
  String get shopLiveUnitMinutes => 'хв';

  @override
  String get shopLiveUnitSeconds => 'с';

  @override
  String get shopLiveRemindMe => 'Нагадати';

  @override
  String get shopLiveRemindSignIn => 'Увійти, щоб отримати нагадування';

  @override
  String get shopLiveReminded => 'Ми нагадаємо';

  @override
  String get shopLiveRemindedHint => 'Коли почнеться, ви отримаєте сповіщення.';

  @override
  String get shopLiveRemindOff => 'Не нагадувати';

  @override
  String get shopLiveNowShowing => 'Зараз показуємо';

  @override
  String get shopLiveProducts => 'У цьому ефірі';

  @override
  String get shopLiveEndedTitle => 'Цей ефір завершено';

  @override
  String get shopLiveEndedMessage => 'Товари з нього ще можна купити.';

  @override
  String get shopLiveCancelledTitle => 'Цей ефір скасовано';

  @override
  String get shopLiveCancelledMessage =>
      'Він не відбудеться. Товари з нього ще можна купити.';

  @override
  String shopLiveOpenOn(String platform) {
    return 'Відкрити в $platform';
  }

  @override
  String shopLiveVideoSemantics(String title) {
    return 'Відео ефіру: $title';
  }

  @override
  String get shopLiveMissingTitle => 'Цей ефір недоступний';

  @override
  String get shopLiveMissingMessage =>
      'Можливо, його видалили. Загляньте в магазин.';

  @override
  String get roadTabNow => 'Зараз';

  @override
  String get roadTabJobs => 'Завдання';

  @override
  String get roadTabDays => 'Мої дні';

  @override
  String get roadHeadingTo => 'Ви прямуєте до';

  @override
  String get roadPickUpFrom => 'Забрати в';

  @override
  String get roadCollectCash => 'Отримати готівкою';

  @override
  String get roadNothingToCollect => 'Нічого не брати';

  @override
  String get roadNewJobs => 'Нові завдання';

  @override
  String get roadCashToday => 'Готівка за сьогодні';

  @override
  String get roadDeliveredToday => 'Доставлено сьогодні';

  @override
  String get roadCashCollected => 'Отримано готівкою';

  @override
  String get roadDeliveries => 'Доставки';

  @override
  String get roadDistance => 'Відстань';

  @override
  String get roadKm => 'км';

  @override
  String get roadGoOnDuty => 'Вийти на зміну';

  @override
  String get roadOffTitle => 'Ви не на зміні';

  @override
  String get roadOffMessage =>
      'Нові завдання не пропонуються, доки ви не повернетеся.';

  @override
  String get roadFreeTitle => 'Дорога вільна';

  @override
  String get roadFreeMessage =>
      'Зараз у вас немає завдань. Нове з’явиться тут, і ви отримаєте сповіщення.';

  @override
  String get roadMine => 'У вас';

  @override
  String get roadAssignedByCompany =>
      'Завдання дає ваша компанія. Вони з’являться тут одразу.';

  @override
  String get roadNoneWaiting => 'Зараз жодне завдання не чекає на кур’єра.';

  @override
  String get roadGoOnToSee =>
      'Вийдіть на зміну, щоб бачити завдання, що очікують.';

  @override
  String get roadTake => 'Взяти завдання';

  @override
  String get roadSlidePickedUp => 'Проведіть, коли заберете';

  @override
  String get roadSlideOnTheWay => 'Проведіть, коли вирушите';

  @override
  String get roadSlideDelivered => 'Проведіть, коли доставите';

  @override
  String get roadCall => 'Подзвонити';

  @override
  String get roadDetails => 'Деталі завдання';

  @override
  String get roadStages => 'Що вже відбулося';

  @override
  String get roadDone => 'Завершені завдання';

  @override
  String get roadNoneDone => 'Тут видно завершені завдання за останні 30 днів.';

  @override
  String get roadPeriodToday => 'Сьогодні';

  @override
  String get roadPeriodWeek => '7 днів';

  @override
  String get roadPeriodMonth => '30 днів';

  @override
  String get roadCashNote =>
      'Гроші, які клієнти заплатили вам готівкою для вашої компанії. Це не ваша зарплата.';

  @override
  String get roadDeliveredTitle => 'Доставлено';

  @override
  String roadDeliveredCash(String amount) {
    return 'З цього завдання у вас $amount готівки вашої компанії.';
  }

  @override
  String get roadNext => 'Далі';

  @override
  String roadContactCompany(String company) {
    return 'Зв’язатися з $company';
  }

  @override
  String roadMoreJobs(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Ще $count завдання у вас',
      many: 'Ще $count завдань у вас',
      few: 'Ще $count завдання у вас',
      one: 'Ще $count завдання у вас',
    );
    return '$_temp0';
  }

  @override
  String roadSince(String time) {
    return 'З $time';
  }

  @override
  String get roadMarkDelivered => 'Позначити доставленим зараз?';

  @override
  String get roadMarkDeliveredMessage =>
      'Клієнт отримає повідомлення, що посилку доставлено.';

  @override
  String get roadRecenter => 'Показати весь маршрут';

  @override
  String get roadSignInTitle => 'У дорозі з вашими компаніями';

  @override
  String get roadPay => 'Ваша оплата';

  @override
  String get roadEarned => 'Що ви заробили';

  @override
  String get roadEarnedToday => 'Зароблено сьогодні';

  @override
  String get roadPayNote =>
      'Вашу оплату рахують за тарифами компанії, і платить її компанія. Готівка належить компанії.';

  @override
  String giftSentenceName(String name) {
    return 'Квіти для $name';
  }

  @override
  String giftSentenceOccasion(String words) {
    return 'щоб сказати $words';
  }

  @override
  String giftSentenceCity(String city) {
    return 'місто: $city';
  }

  @override
  String giftSentenceWhen(String when) {
    return 'доставка $when';
  }

  @override
  String get giftSentenceNameHint => 'ім’я';

  @override
  String get giftSentenceOccasionHint => 'теплі слова';

  @override
  String get giftSentenceCityHint => 'оберіть';

  @override
  String get giftSentenceWhenHint => 'в обраний день';

  @override
  String get giftSentenceNameTitle => 'Для кого квіти?';

  @override
  String get giftSentenceOccasionTitle => 'Що ви хочете сказати?';

  @override
  String get giftSentenceCityTitle => 'Куди їх доставити?';

  @override
  String get giftSentenceWhenTitle => 'Коли їх доставити?';

  @override
  String get giftSentenceShow => 'Показати квіти';

  @override
  String get giftSentenceKept => 'Ваші відповіді самі заповнять замовлення.';

  @override
  String get giftPhraseLove => 'я тебе кохаю';

  @override
  String get giftPhraseBirthday => 'з днем народження';

  @override
  String get giftPhraseAnniversary => 'з річницею';

  @override
  String get giftPhraseCongratulations => 'вітаю';

  @override
  String get giftPhraseBaby => 'вітаємо, маля';

  @override
  String get giftPhraseGetWell => 'одужуй';

  @override
  String get giftPhraseThanks => 'дякую';

  @override
  String get giftPhraseSorry => 'пробач мені';

  @override
  String get giftPhraseSympathy => 'я поруч';

  @override
  String get giftPhraseEid => 'Ід мубарак';

  @override
  String get giftPhraseMothers => 'з Днем матері';

  @override
  String giftCardWrites(String name) {
    return 'Листівка для $name';
  }

  @override
  String get giftCardSomeone => 'близької людини';

  @override
  String get giftCardUse => 'Обрати листівку';

  @override
  String get giftCardAnother => 'Інші слова';

  @override
  String get giftCardKept => 'Збережено для замовлення';

  @override
  String get showcaseTurnHint => 'Поверніть квітку: кожна пелюстка — букет';

  @override
  String get flowerRed => 'Червоний';

  @override
  String get flowerPink => 'Рожевий';

  @override
  String get flowerOrange => 'Помаранчевий';

  @override
  String get flowerYellow => 'Жовтий';

  @override
  String get flowerWhite => 'Білий';

  @override
  String get flowerPurple => 'Фіолетовий';

  @override
  String get flowerBlue => 'Синій';

  @override
  String giftClock(int hours, int minutes) {
    return 'Замовте за $hours год $minutes хв — доставимо сьогодні';
  }

  @override
  String flowerStems(int count) {
    return 'Стебел: $count';
  }

  @override
  String flowerEach(String price) {
    return '$price за стебло';
  }

  @override
  String get flowerShopTitle => 'Усі букети';

  @override
  String get flowerViewCards => 'Картки';

  @override
  String get flowerViewIndex => 'Покажчик';

  @override
  String get realtyTabHome => 'Огляд';

  @override
  String get realtyTabMine => 'Моя оселя';

  @override
  String get realtyProjects => 'Проєкти';

  @override
  String get realtyProperties => 'Об\'єкти';

  @override
  String realtyFrom(String price) {
    return 'Від $price';
  }

  @override
  String get realtyAskPrice => 'Ціна за запитом';

  @override
  String get realtyForSale => 'Продаж';

  @override
  String get realtyForRent => 'Оренда';

  @override
  String get realtyReadyNow => 'Готово до заселення';

  @override
  String realtyHandover(String date) {
    return 'Здача: $date';
  }

  @override
  String realtyArea(String area) {
    return '$area м²';
  }

  @override
  String realtyAreaFeet(String area) {
    return '$area фут²';
  }

  @override
  String realtyFloor(String floor) {
    return '$floor поверх';
  }

  @override
  String get realtyGround => 'Перший поверх';

  @override
  String realtyUnit(String code) {
    return 'Квартира $code';
  }

  @override
  String get realtyAvailable => 'Вільна';

  @override
  String get realtyReserved => 'Заброньована';

  @override
  String get realtySold => 'Продана';

  @override
  String get realtySeeProject => 'Переглянути проєкт';

  @override
  String get realtyPickFloor => 'Торкніться поверху, щоб побачити квартири';

  @override
  String get realtyModels => 'Планування';

  @override
  String get realtyFeatures => 'Переваги';

  @override
  String get realtyAbout => 'Опис';

  @override
  String get realtyLocation => 'Розташування';

  @override
  String get realtyOpenMap => 'Відкрити мапу';

  @override
  String get realtyFloorPlan => 'План квартири';

  @override
  String get realtyTour => 'Прогулянка всередині';

  @override
  String get realtyTourHint => 'Проведіть, щоб озирнутися';

  @override
  String get realtyVideo => 'Дивитися відео';

  @override
  String get realtyInstalments => 'Ваша розстрочка';

  @override
  String get realtyDown => 'Перший внесок';

  @override
  String realtyOverYears(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'На $count років',
      few: 'На $count роки',
      one: 'На $count рік',
    );
    return '$_temp0';
  }

  @override
  String get realtyEvery1 => 'на місяць';

  @override
  String get realtyEvery3 => 'раз на 3 місяці';

  @override
  String get realtyEvery6 => 'раз на 6 місяців';

  @override
  String get realtyEvery12 => 'на рік';

  @override
  String get realtyPlanNote => 'Внесок і платежі разом дорівнюють ціні.';

  @override
  String get realtyBookVisit => 'Записатися на перегляд';

  @override
  String get realtyAsk => 'Поставити запитання';

  @override
  String get realtyAskHint => 'Що ви хочете дізнатися?';

  @override
  String get realtySend => 'Надіслати';

  @override
  String get realtyAsked => 'Надіслано. Офіс зв\'яжеться з вами.';

  @override
  String get realtyChooseDay => 'Оберіть день';

  @override
  String get realtyChooseTime => 'Оберіть час';

  @override
  String get realtyNote => 'Щось додати? (необов\'язково)';

  @override
  String get realtyVisitBooked => 'Вас записано на перегляд';

  @override
  String get realtyVisitBookedText => 'Офіс невдовзі підтвердить.';

  @override
  String get realtyNoSlots =>
      'Зараз немає вільного часу. Зв\'яжіться з офісом.';

  @override
  String get realtyCall => 'Зателефонувати';

  @override
  String get realtySearchHint => 'Проєкт, район або номер';

  @override
  String get realtyAny => 'Усі';

  @override
  String get realtyBudget => 'Бюджет';

  @override
  String realtyUpTo(String price) {
    return 'До $price';
  }

  @override
  String get realtyKind => 'Тип';

  @override
  String get realtyBedroomsLabel => 'Спальні';

  @override
  String get realtyBathroomsLabel => 'Ванні';

  @override
  String get realtyAreaLabel => 'Площа';

  @override
  String get realtyPriceLabel => 'Ціна';

  @override
  String get realtyFloorLabel => 'Поверх';

  @override
  String realtyAtLeast(int count) {
    return '$count+';
  }

  @override
  String realtyShowHomes(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Показати $count варіантів',
      few: 'Показати $count варіанти',
      one: 'Показати $count варіант',
      zero: 'Нічого немає',
    );
    return '$_temp0';
  }

  @override
  String realtyAvailableCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count квартир вільно',
      few: '$count квартири вільні',
      one: '$count квартира вільна',
      zero: 'Вільних немає',
    );
    return '$_temp0';
  }

  @override
  String realtyBedrooms(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count спалень',
      few: '$count спальні',
      one: '$count спальня',
    );
    return '$_temp0';
  }

  @override
  String get realtyClear => 'Скинути';

  @override
  String get realtyFilters => 'Фільтр';

  @override
  String get realtySortArea => 'Спочатку більші';

  @override
  String get realtyNothing => 'Нічого не знайдено';

  @override
  String get realtyNothingText => 'Змініть пошук або запитайте офіс.';

  @override
  String get realtySavedEmpty => 'Поки нічого не збережено';

  @override
  String get realtySavedEmptyText =>
      'Торкніться серця, щоб зберегти й порівняти.';

  @override
  String get realtyCompare => 'Порівняти';

  @override
  String get realtyCompareText => 'Оберіть два чи три варіанти.';

  @override
  String get realtySave => 'Зберегти';

  @override
  String get realtyUnsave => 'Прибрати зі збережених';

  @override
  String get realtyVisits => 'Мої перегляди';

  @override
  String get realtyVisitRequested => 'Очікує підтвердження';

  @override
  String get realtyVisitConfirmed => 'Підтверджено';

  @override
  String get realtyVisitDone => 'Відбувся';

  @override
  String get realtyVisitMissed => 'Не відбувся';

  @override
  String get realtyVisitCancelled => 'Скасовано';

  @override
  String get realtyCancelVisit => 'Скасувати перегляд';

  @override
  String get realtyCancelVisitSure => 'Скасувати цей перегляд?';

  @override
  String realtyContract(String number) {
    return 'Договір $number';
  }

  @override
  String get realtyContractRead => 'Прочитати й погодитися';

  @override
  String get realtyPaid => 'Сплачено';

  @override
  String get realtyLeft => 'Залишилося';

  @override
  String realtyNextPayment(String amount, String date) {
    return 'Наступний платіж: $amount, $date';
  }

  @override
  String get realtyLate => 'Прострочено';

  @override
  String get realtyPayments => 'Платежі';

  @override
  String realtyInstalmentN(String n) {
    return 'Платіж $n';
  }

  @override
  String get realtyTerms => 'Умови';

  @override
  String get realtyAgree => 'Договір прочитано, умови прийнято.';

  @override
  String get realtyFullName => 'Ваше повне ім\'я';

  @override
  String get realtySign => 'Погодитися й підписати';

  @override
  String realtySigned(String date, String name) {
    return 'Підписано: $name, $date';
  }

  @override
  String get realtySignedDone => 'Підписано. Вітаємо з новою оселею!';

  @override
  String get realtyMineEmpty => 'Тут будуть ваші перегляди й договір';

  @override
  String get realtySignInText =>
      'Увійдіть, щоб бачити перегляди, договір і платежі.';

  @override
  String get realtyNoProjects => 'Перші проєкти незабаром';

  @override
  String get realtyOffice => 'Зв\'яжіться з нами';

  @override
  String get hsTabHome => 'Послуги';

  @override
  String get hsTabOrders => 'Мої заявки';

  @override
  String get hsTabWork => 'Моя робота';

  @override
  String get hsYourAddress => 'Ваша адреса';

  @override
  String get hsSetAddress => 'Вкажіть адресу';

  @override
  String get hsChangeAddress => 'Змінити адресу';

  @override
  String hsNearestJob(String job) {
    return '$job поруч з вами';
  }

  @override
  String get hsNearYou => 'Найближче до вас';

  @override
  String get hsTopRated => 'Найкращі за відгуками';

  @override
  String get hsNew => 'Новий';

  @override
  String hsMeters(String m) {
    return '$m м';
  }

  @override
  String get hsAway => 'відстань';

  @override
  String get hsNotServed => 'За цією адресою ми поки не працюємо.';

  @override
  String get hsNobodyNear => 'Зараз біля цієї адреси ніхто не вільний.';

  @override
  String get hsConfirmAddress => 'Підтвердити адресу';

  @override
  String get hsMoveMap => 'Пересуньте мапу до ваших дверей';

  @override
  String get hsSearchStreet => 'Знайти вулицю';

  @override
  String get hsNoStreet => 'Такого місця немає';

  @override
  String get hsDoor => 'Поверх, квартира або орієнтир';

  @override
  String get hsWhatProblem => 'Що сталося?';

  @override
  String get hsWhichService => 'Що вам потрібно?';

  @override
  String get hsOtherProblem => 'Інше';

  @override
  String get hsDescribe => 'Опишіть кількома словами';

  @override
  String get hsSend => 'Надіслати заявку';

  @override
  String get hsAddPhoto => 'Додати фото';

  @override
  String get hsCamera => 'Зробити знімок';

  @override
  String get hsGallery => 'Вибрати з фото';

  @override
  String get hsNow => 'Зараз';

  @override
  String get hsWhen => 'Коли?';

  @override
  String get hsDayOver => 'На сьогодні часу немає. Оберіть інший день.';

  @override
  String hsFirstTo(String name) {
    return 'Спершу її отримає $name';
  }

  @override
  String get hsCash => 'Готівкою';

  @override
  String get hsCard => 'Карткою';

  @override
  String hsAskFor(String name) {
    return 'Обрати: $name';
  }

  @override
  String get hsWorks => 'Фото попередньої роботи';

  @override
  String hsRatings(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count оцінки',
      many: '$count оцінок',
      few: '$count оцінки',
      one: '$count оцінка',
      zero: 'ще немає оцінок',
    );
    return '$_temp0';
  }

  @override
  String hsJobs(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'роботи',
      many: 'робіт',
      few: 'роботи',
      one: 'робота',
    );
    return '$_temp0';
  }

  @override
  String hsPrices(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'ціни',
      many: 'цін',
      few: 'ціни',
      one: 'ціна',
    );
    return '$_temp0';
  }

  @override
  String get hsAsking => 'Ми запитали найближчих. Їхні ціни з\'являться тут.';

  @override
  String hsUntil(String time) {
    return 'Ціни надходять до $time';
  }

  @override
  String get hsTagNearest => 'Найближче';

  @override
  String get hsTagCheapest => 'Найнижча ціна';

  @override
  String get hsTagRated => 'Найкращі відгуки';

  @override
  String hsChoosePrice(String price) {
    return 'Обрати $price';
  }

  @override
  String get hsArrival => 'Приїде за';

  @override
  String get hsWarranty => 'Гарантія';

  @override
  String get hsPaying => 'Оплата після';

  @override
  String hsDays(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count дня',
      many: '$count днів',
      few: '$count дні',
      one: '$count день',
    );
    return '$_temp0';
  }

  @override
  String hsMinutes(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'хвилини',
      many: 'хвилин',
      few: 'хвилини',
      one: 'хвилина',
    );
    return '$_temp0';
  }

  @override
  String get hsCancelRequest => 'Скасувати заявку';

  @override
  String get hsCancelSure => 'Скасувати заявку?';

  @override
  String get hsWaitingPrices => 'Чекаємо ціни';

  @override
  String hsChosen(String name) {
    return '$name збирається до вас';
  }

  @override
  String hsOnTheWay(String name) {
    return '$name у дорозі';
  }

  @override
  String hsArrived(String name) {
    return '$name біля дверей';
  }

  @override
  String hsWorking(String name) {
    return '$name працює';
  }

  @override
  String get hsDone => 'Готово';

  @override
  String get hsCancelled => 'Скасовано';

  @override
  String get hsExpired => 'Ніхто не відповів вчасно';

  @override
  String get hsAskAgain => 'Надіслати ще раз';

  @override
  String get hsMessage => 'Повідомлення';

  @override
  String get hsMessages => 'Повідомлення';

  @override
  String get hsMessagesEmpty =>
      'Напишіть, що допоможе: вхід, паркування, поверх.';

  @override
  String get hsMessagesClosed => 'Роботу завершено, листування закрито.';

  @override
  String get hsWrite => 'Напишіть повідомлення';

  @override
  String hsHowWas(String name) {
    return 'Як вам $name?';
  }

  @override
  String get hsRateHint => 'Хочете щось додати? (необов\'язково)';

  @override
  String get hsSendRating => 'Надіслати оцінку';

  @override
  String get hsThanks => 'Дякуємо';

  @override
  String hsPayNow(String price) {
    return 'Сплатити $price';
  }

  @override
  String get hsPaid => 'Сплачено';

  @override
  String get hsNotPaid => 'Ще не сплачено';

  @override
  String hsWarrantyUntil(String date) {
    return 'На гарантії до $date';
  }

  @override
  String get hsWarrantyOver => 'Гарантія закінчилася';

  @override
  String get hsWarrantyJob => 'Безкоштовно за гарантією';

  @override
  String get hsRepairAgain => 'Полагодити знову безкоштовно';

  @override
  String get hsRepairHint => 'Що сталося знову?';

  @override
  String get hsComplain => 'Подати скаргу';

  @override
  String get hsComplainHint => 'Розкажіть компанії, що сталося';

  @override
  String get hsComplaintSent => 'Компанія отримала вашу скаргу';

  @override
  String get hsComplaintOpen => 'Вашу скаргу розглядають';

  @override
  String get hsComplaintReply => 'Відповідь компанії';

  @override
  String get hsCallCompany => 'Зателефонувати в компанію';

  @override
  String get hsOrdersEmpty => 'Тут будуть ваші заявки та гарантії на них.';

  @override
  String get hsWorkWithUs => 'Працюйте з нами';

  @override
  String get hsJoinTitle => 'Робота поруч з вами';

  @override
  String get hsJoinText =>
      'Люди поруч залишають заявки, ви надсилаєте ціну й самі вирішуєте, як далеко їздити.';

  @override
  String get hsJoin => 'Подати заявку на роботу';

  @override
  String get hsJoinAgain => 'Подати заявку ще раз';

  @override
  String get hsJoinClosed => 'Зараз ми нікого не набираємо';

  @override
  String get hsJoinClosedText =>
      'Якщо ви вже працюєте з компанією, зателефонуйте їй.';

  @override
  String get hsWaiting => 'Перевіряємо ваші документи';

  @override
  String get hsWaitingText => 'Ми повідомимо, коли можна починати.';

  @override
  String get hsRefused => 'Вашу заявку не прийнято';

  @override
  String get hsRefusedText => 'Можна виправити дані й подати заявку ще раз.';

  @override
  String get hsPaused => 'Ваш обліковий запис призупинено';

  @override
  String get hsPausedText =>
      'Його призупинила компанія. Зателефонуйте, щоб дізнатися причину.';

  @override
  String get hsOnline => 'Приймаю заявки';

  @override
  String get hsOffline => 'Вимкнено';

  @override
  String get hsNoneNear => 'Зараз поруч немає заявок';

  @override
  String get hsNoneNearText => 'Ми повідомимо про наступну.';

  @override
  String get hsYouAreOff => 'Ви не приймаєте заявки';

  @override
  String get hsYouAreOffText =>
      'Увімкніть угорі, і заявки поруч з\'являться тут.';

  @override
  String get hsWorkArea => 'Де ви працюєте';

  @override
  String get hsMoveMapWork => 'Пересуньте мапу до місця, звідки виїжджаєте';

  @override
  String get hsChooseOnMap => 'Вибрати на мапі';

  @override
  String get hsOnMap => 'На мапі';

  @override
  String get hsMyPage => 'Ваша сторінка';

  @override
  String get hsAskedForYou => 'Хочуть саме вас';

  @override
  String get hsSendPrice => 'Надіслати ціну';

  @override
  String get hsChangePrice => 'Змінити ціну';

  @override
  String get hsYourPrice => 'Ваша ціна';

  @override
  String hsYourPriceIs(String price) {
    return 'Ваша ціна: $price';
  }

  @override
  String get hsPriceSent => 'Клієнт отримав вашу ціну';

  @override
  String get hsOfferNote => 'Кілька слів клієнту (необов\'язково)';

  @override
  String get hsNone => 'Немає';

  @override
  String get hsPass => 'Не для мене';

  @override
  String get hsWithdraw => 'Відкликати ціну';

  @override
  String get hsGo => 'Я в дорозі';

  @override
  String get hsIAmThere => 'Я біля дверей';

  @override
  String get hsStart => 'Почати роботу';

  @override
  String get hsStepDone => 'Роботу зроблено';

  @override
  String get hsFinishSure => 'Роботу завершено?';

  @override
  String hsCollect(String price) {
    return 'Отримайте $price готівкою';
  }

  @override
  String get hsCollected => 'Отримано, роботу зроблено';

  @override
  String get hsGiveBack => 'Не можу виконати';

  @override
  String get hsGiveBackSure => 'Відмовитися від роботи? Клієнта повідомлять.';

  @override
  String get hsDirections => 'Маршрут';

  @override
  String get hsStepNew => 'Нова';

  @override
  String get hsStepWay => 'У дорозі';

  @override
  String get hsStepThere => 'На місці';

  @override
  String get hsStepWorking => 'У роботі';

  @override
  String get hsYours => 'Ваша частка за цю роботу';

  @override
  String get hsNotRated => 'Клієнт ще не поставив оцінку';

  @override
  String get hsYourPhoto => 'Ваше фото';

  @override
  String get hsYourName => 'Ваше ім\'я';

  @override
  String get hsWhatYouDo => 'Що ви робите?';

  @override
  String get hsPapers => 'Ваші документи';

  @override
  String get hsPapersText =>
      'Їх бачить лише компанія, щоб перевірити вашу особу.';

  @override
  String get hsAboutYou => 'Про вас';

  @override
  String get hsAboutYouHint =>
      'Скільки років працюєте й що вмієте найкраще (необов\'язково)';

  @override
  String get hsSendApplication => 'Надіслати заявку';

  @override
  String get hsYourWorks => 'Ваші роботи на фото';

  @override
  String get hsSaid => 'Що кажуть люди';

  @override
  String get hsJobsTitle => 'Мої замовлення';

  @override
  String get hsNoJobs =>
      'Нічого не заплановано. Тут будуть замовлення клієнтів.';

  @override
  String get hsPastJobs => 'Раніше';

  @override
  String get hsEarnings => 'Заробіток';

  @override
  String get hsOwedToYou => 'Компанія винна вам';

  @override
  String get hsOwedText => 'Ваша частка за роботи, сплачені карткою.';

  @override
  String get hsYouOwe => 'Ви винні компанії';

  @override
  String get hsYouOweText => 'Її частка з отриманої вами готівки.';

  @override
  String get hsToday => 'Сьогодні';

  @override
  String get hsWeek => '7 днів';

  @override
  String get hsMonth => '30 днів';

  @override
  String get hsRowJob => 'Робота, сплачена карткою';

  @override
  String get hsRowShare => 'Частка компанії за роботу за готівку';

  @override
  String get hsRowPaid => 'Виплачено вам';

  @override
  String get hsRowGiven => 'Ви сплатили компанії';

  @override
  String get hsRowOther => 'Коригування компанії';
}
