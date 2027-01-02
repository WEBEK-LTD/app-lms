// ignore: unused_import
import 'package:intl/intl.dart' as intl;

import 'app_localizations.dart';

// ignore_for_file: type=lint

/// The translations for Russian (`ru`).
class AppLocalizationsRu extends AppLocalizations {
  AppLocalizationsRu([String locale = 'ru']) : super(locale);

  @override
  String get languageName => 'Русский';

  @override
  String get tabHome => 'Главная';

  @override
  String get tabCourses => 'Курсы';

  @override
  String get tabMyCourses => 'Обучение';

  @override
  String get tabAccount => 'Профиль';

  @override
  String get tabShop => 'Магазин';

  @override
  String get tabCart => 'Корзина';

  @override
  String get tabBook => 'Запись';

  @override
  String get tabAppointments => 'Записи';

  @override
  String get tabFavorites => 'Избранное';

  @override
  String get tabMessages => 'Сообщения';

  @override
  String get loadingPage => 'Загрузка страницы';

  @override
  String get pageEmptyTitle => 'Здесь пока пусто';

  @override
  String get playVideo => 'Смотреть видео';

  @override
  String get savedItem => 'Сохранено';

  @override
  String itemCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count товара',
      many: '$count товаров',
      few: '$count товара',
      one: '$count товар',
    );
    return '$_temp0';
  }

  @override
  String get searchListingsHint => 'Место или ориентир';

  @override
  String get filters => 'Фильтры';

  @override
  String filtersActive(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Фильтры: $count активных',
      many: 'Фильтры: $count активных',
      few: 'Фильтры: $count активных',
      one: 'Фильтры: $count активный',
    );
    return '$_temp0';
  }

  @override
  String sortBy(String order) {
    return 'Сортировка: $order';
  }

  @override
  String get sortNewest => 'Новинки';

  @override
  String get sortPriceLowHigh => 'Сначала дешевле';

  @override
  String get sortPriceHighLow => 'Сначала дороже';

  @override
  String get sortLargest => 'Сначала большие';

  @override
  String get filterAll => 'Все';

  @override
  String get filterAny => 'Любой';

  @override
  String get forSale => 'Продажа';

  @override
  String get forRent => 'Аренда';

  @override
  String get featured => 'Рекомендуем';

  @override
  String get negotiable => 'Торг уместен';

  @override
  String pricePerMonth(String price) {
    return '$price / мес.';
  }

  @override
  String pricePerYear(String price) {
    return '$price / год';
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
      other: '$count спальни',
      many: '$count спален',
      few: '$count спальни',
      one: '$count спальня',
    );
    return '$_temp0';
  }

  @override
  String bathroomsCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count санузла',
      many: '$count санузлов',
      few: '$count санузла',
      one: '$count санузел',
    );
    return '$_temp0';
  }

  @override
  String get loadingListings => 'Загрузка объявлений';

  @override
  String get loadingMoreListings => 'Загружаем ещё объявления';

  @override
  String get noListingsTitle => 'Объявления не найдены';

  @override
  String get noListingsMessage => 'Измените запрос или уберите часть фильтров.';

  @override
  String get propertyType => 'Тип недвижимости';

  @override
  String get city => 'Город';

  @override
  String get district => 'Район';

  @override
  String get priceRange => 'Цена';

  @override
  String get areaRange => 'Площадь';

  @override
  String get bedrooms => 'Спальни';

  @override
  String get bathrooms => 'Санузлы';

  @override
  String get minimum => 'От';

  @override
  String get maximum => 'До';

  @override
  String get reset => 'Сбросить';

  @override
  String get showResults => 'Показать результаты';

  @override
  String get loadingListing => 'Загрузка объявления';

  @override
  String listingReference(String reference) {
    return 'Объект $reference';
  }

  @override
  String get keyFacts => 'Главное';

  @override
  String get factArea => 'Площадь';

  @override
  String get factFloor => 'Этаж';

  @override
  String get factYearBuilt => 'Год постройки';

  @override
  String get factFurnished => 'С мебелью';

  @override
  String get yes => 'Да';

  @override
  String get no => 'Нет';

  @override
  String get features => 'Особенности';

  @override
  String get description => 'Описание';

  @override
  String get watchVideo => 'Смотреть видео';

  @override
  String get location => 'Расположение';

  @override
  String get openInMaps => 'Открыть на карте';

  @override
  String get contactOffice => 'Связаться с агентством';

  @override
  String get call => 'Позвонить';

  @override
  String get whatsapp => 'WhatsApp';

  @override
  String get email => 'Эл. почта';

  @override
  String get similarListings => 'Похожие объявления';

  @override
  String get messageOffice => 'Написать в агентство';

  @override
  String inquiryTemplate(String title) {
    return 'Здравствуйте! Меня интересует «$title». Это предложение ещё актуально?';
  }

  @override
  String get writeMessage => 'Напишите сообщение';

  @override
  String get send => 'Отправить';

  @override
  String photoOf(int index, int total) {
    return 'Фото $index из $total';
  }

  @override
  String get saveToFavorites => 'Добавить в избранное';

  @override
  String get removeFromFavorites => 'Убрать из избранного';

  @override
  String get loadingFavorites => 'Загрузка избранного';

  @override
  String get noFavoritesTitle => 'В избранном пока пусто';

  @override
  String get noFavoritesMessage =>
      'Нажмите на сердечко в объявлении, чтобы сохранить его здесь.';

  @override
  String get browseListings => 'Смотреть объявления';

  @override
  String get favoritesSignInTitle => 'Сохраняйте понравившееся жильё';

  @override
  String get favoritesSignInMessage =>
      'Войдите, чтобы избранное было на всех ваших устройствах.';

  @override
  String get messagesSignInTitle => 'Напишите в агентство';

  @override
  String get messagesSignInMessage =>
      'Войдите, чтобы написать агентству по объявлению.';

  @override
  String get signIn => 'Войти';

  @override
  String get loadingMessages => 'Загрузка сообщений';

  @override
  String get noMessagesTitle => 'Сообщений пока нет';

  @override
  String get noMessagesMessage => 'Здесь появятся ваши вопросы по объявлениям.';

  @override
  String unreadMessages(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count непрочитанного сообщения',
      many: '$count непрочитанных сообщений',
      few: '$count непрочитанных сообщения',
      one: '$count непрочитанное сообщение',
    );
    return '$_temp0';
  }

  @override
  String messageFromYou(String text) {
    return 'Вы: $text';
  }

  @override
  String messageFromOffice(String text) {
    return 'Агентство: $text';
  }

  @override
  String get conversationClosed => 'Эта переписка закрыта.';

  @override
  String get progress => 'Прогресс';

  @override
  String get seeAll => 'Все';

  @override
  String get loading => 'Загрузка';

  @override
  String get offlineTitle => 'Нет подключения к интернету';

  @override
  String get errorTitle => 'Что-то пошло не так';

  @override
  String get tryAgain => 'Повторить';

  @override
  String get cancel => 'Отменить';

  @override
  String durationMinutes(int minutes) {
    return '$minutes мин';
  }

  @override
  String durationHours(int hours) {
    return '$hours ч';
  }

  @override
  String durationHoursMinutes(int hours, int minutes) {
    return '$hours ч $minutes мин';
  }

  @override
  String get back => 'Назад';

  @override
  String tabPosition(String label, int index, int count) {
    return '$label, вкладка $index из $count';
  }

  @override
  String get mainNavigation => 'Главное меню';

  @override
  String get sideMenuOpen => 'Открыть меню';

  @override
  String tabWithCount(String label, int count) {
    return '$label, $count';
  }

  @override
  String get maintenanceTitle => 'Скоро вернёмся';

  @override
  String maintenanceMessage(String name) {
    return 'Приложение $name обновляется. Повторите попытку чуть позже.';
  }

  @override
  String get updateRequiredTitle => 'Нужно обновление';

  @override
  String updateRequiredMessage(String name) {
    return 'Вышла новая версия приложения $name. Обновите его, чтобы продолжить учиться.';
  }

  @override
  String updateRequiredMessageApp(String name) {
    return 'Вышла новая версия приложения $name. Обновите его, чтобы продолжить пользоваться.';
  }

  @override
  String get updateNow => 'Обновить';

  @override
  String get updateRecommendedTitle => 'Доступна новая версия';

  @override
  String updateRecommendedMessage(String name) {
    return 'В магазине приложений есть новая версия $name. Обновите сейчас или продолжайте и обновите позже.';
  }

  @override
  String appPausedTitle(String name) {
    return '$name: работа приостановлена';
  }

  @override
  String appPausedMessage(String name) {
    return 'Возобновить работу $name может только владелец. Свяжитесь с ним, чтобы узнать подробности, или зайдите позже.';
  }

  @override
  String get trialEndedTitle => 'Бесплатный пробный период закончился';

  @override
  String trialEndedMessage(String name) {
    return '$name снова заработает, как только владелец выберет и оплатит тариф.';
  }

  @override
  String get trialEndedChoose => 'Выбрать тариф';

  @override
  String contactOwner(String name) {
    return 'Связаться с $name';
  }

  @override
  String membersClosedTitle(String name) {
    return '$name сейчас не принимает новых участников';
  }

  @override
  String membersClosedMessage(String name) {
    return 'Чтобы узнать о вступлении, свяжитесь с $name. Если у вас уже есть аккаунт, войдите с тем номером, который использовали раньше.';
  }

  @override
  String get connectionTitle => 'Нет соединения';

  @override
  String get done => 'Готово';

  @override
  String get close => 'Закрыть';

  @override
  String get videoQualityAuto => 'Авто';

  @override
  String get errorTimeout =>
      'Время ожидания истекло. Проверьте интернет и повторите попытку.';

  @override
  String get errorCancelled => 'Запрос отменён.';

  @override
  String get errorNetwork =>
      'Не удалось подключиться. Проверьте интернет и повторите попытку.';

  @override
  String get error401 => 'Сеанс завершён. Войдите снова.';

  @override
  String get error403 => 'У вас нет доступа к этому разделу.';

  @override
  String get error404 => 'Мы не нашли то, что вы искали.';

  @override
  String get error429 =>
      'Слишком много попыток. Подождите немного и повторите.';

  @override
  String get error503 => 'Приложение сейчас недоступно.';

  @override
  String get errorGeneric => 'Что-то пошло не так. Повторите попытку.';

  @override
  String get errorInvalidResponse =>
      'Приложение получило ответ, который не удалось прочитать.';

  @override
  String get errorPurchaseNotAllowed =>
      'Этот курс пока недоступен в вашем аккаунте.';

  @override
  String get free => 'Бесплатно';

  @override
  String get questionSingleChoice => 'Один вариант';

  @override
  String get questionMultipleChoice => 'Несколько вариантов';

  @override
  String get questionTrueFalse => 'Верно или неверно';

  @override
  String get questionShortAnswer => 'Краткий ответ';

  @override
  String get questionOpenEnded => 'Развёрнутый ответ';

  @override
  String get questionFillInBlank => 'Заполнить пропуск';

  @override
  String get questionOrdering => 'Порядок';

  @override
  String get questionMatching => 'Соответствие';

  @override
  String get questionImageAnswer => 'Ответ изображением';

  @override
  String get questionOther => 'Вопрос';

  @override
  String get attemptPassed => 'Сдано';

  @override
  String get attemptFailed => 'Не сдано';

  @override
  String get attemptPendingReview => 'На проверке';

  @override
  String countryName(String code) {
    String _temp0 = intl.Intl.selectLogic(code, {
      'AF': 'Афганистан',
      'AL': 'Албания',
      'DZ': 'Алжир',
      'AR': 'Аргентина',
      'AU': 'Австралия',
      'AT': 'Австрия',
      'AZ': 'Азербайджан',
      'BH': 'Бахрейн',
      'BD': 'Бангладеш',
      'BE': 'Бельгия',
      'BA': 'Босния и Герцеговина',
      'BR': 'Бразилия',
      'BG': 'Болгария',
      'CA': 'Канада',
      'CN': 'Китай',
      'HR': 'Хорватия',
      'CY': 'Кипр',
      'CZ': 'Чехия',
      'DK': 'Дания',
      'EG': 'Египет',
      'FI': 'Финляндия',
      'FR': 'Франция',
      'GE': 'Грузия',
      'DE': 'Германия',
      'GR': 'Греция',
      'HU': 'Венгрия',
      'IN': 'Индия',
      'ID': 'Индонезия',
      'IR': 'Иран',
      'IQ': 'Ирак',
      'IE': 'Ирландия',
      'IT': 'Италия',
      'JP': 'Япония',
      'JO': 'Иордания',
      'KZ': 'Казахстан',
      'KE': 'Кения',
      'XK': 'Косово',
      'KW': 'Кувейт',
      'KG': 'Киргизия',
      'LB': 'Ливан',
      'LY': 'Ливия',
      'MY': 'Малайзия',
      'MX': 'Мексика',
      'MA': 'Марокко',
      'NL': 'Нидерланды',
      'NZ': 'Новая Зеландия',
      'NG': 'Нигерия',
      'MK': 'Северная Македония',
      'NO': 'Норвегия',
      'OM': 'Оман',
      'PK': 'Пакистан',
      'PS': 'Палестина',
      'PH': 'Филиппины',
      'PL': 'Польша',
      'PT': 'Португалия',
      'QA': 'Катар',
      'RO': 'Румыния',
      'RU': 'Россия',
      'SA': 'Саудовская Аравия',
      'RS': 'Сербия',
      'SG': 'Сингапур',
      'SO': 'Сомали',
      'ZA': 'ЮАР',
      'KR': 'Южная Корея',
      'ES': 'Испания',
      'SD': 'Судан',
      'SE': 'Швеция',
      'CH': 'Швейцария',
      'SY': 'Сирия',
      'TN': 'Тунис',
      'TR': 'Турция',
      'TM': 'Туркменистан',
      'UA': 'Украина',
      'AE': 'ОАЭ',
      'GB': 'Великобритания',
      'US': 'США',
      'UZ': 'Узбекистан',
      'YE': 'Йемен',
      'other': '$code',
    });
    return '$_temp0';
  }

  @override
  String get pageNotFound => 'Такой страницы нет';

  @override
  String get goHome => 'На главную';

  @override
  String get profileSaved => 'Профиль сохранён';

  @override
  String get editProfile => 'Изменить профиль';

  @override
  String get save => 'Сохранить';

  @override
  String get fullName => 'Имя и фамилия';

  @override
  String get enterName => 'Введите имя.';

  @override
  String get emailOptional => 'Эл. почта (необязательно)';

  @override
  String get enterValidEmail => 'Введите правильный адрес эл. почты.';

  @override
  String get enterEmail => 'Введите эл. почту.';

  @override
  String get enterCity => 'Введите город.';

  @override
  String get cityOptional => 'Город (необязательно)';

  @override
  String get mobileNumber => 'Номер телефона';

  @override
  String get mobileNumberLocked =>
      'По этому номеру вы входите в аккаунт, поэтому здесь его изменить нельзя.';

  @override
  String signOutDeviceTitle(String device) {
    return 'Выйти на устройстве $device?';
  }

  @override
  String get signOutDeviceMessage =>
      'Чтобы снова войти на этом устройстве, понадобится код подтверждения.';

  @override
  String get signOut => 'Выйти';

  @override
  String signOutDevice(String device) {
    return 'Выйти на устройстве $device';
  }

  @override
  String get registeredDevices => 'Ваши устройства';

  @override
  String deviceLimit(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'С этим аккаунтом можно использовать $count устройства.',
      many: 'С этим аккаунтом можно использовать $count устройств.',
      few: 'С этим аккаунтом можно использовать $count устройства.',
      one: 'С этим аккаунтом можно использовать $count устройство.',
    );
    return '$_temp0';
  }

  @override
  String get deviceNoLimit =>
      'Этот аккаунт можно использовать на любом количестве устройств.';

  @override
  String devicesCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count устройства',
      many: '$count устройств',
      few: '$count устройства',
      one: '$count устройство',
    );
    return '$_temp0';
  }

  @override
  String thisDevice(String device) {
    return '$device (это устройство)';
  }

  @override
  String lastUsed(String date) {
    return 'Последний вход: $date';
  }

  @override
  String get myCertificates => 'Мои сертификаты';

  @override
  String get noCertificatesTitle => 'Сертификатов пока нет';

  @override
  String get noCertificatesMessage =>
      'Пройдите курс, чтобы получить сертификат.';

  @override
  String get noQuizResultsTitle => 'Результатов тестов пока нет';

  @override
  String get noQuizResultsMessage => 'Здесь появятся ваши баллы за тесты.';

  @override
  String get quizResults => 'Результаты тестов';

  @override
  String get justNow => 'Только что';

  @override
  String minutesAgo(int minutes) {
    return '$minutes мин назад';
  }

  @override
  String hoursAgo(int hours) {
    return '$hours ч назад';
  }

  @override
  String get yesterday => 'Вчера';

  @override
  String daysAgo(int days) {
    return '$days дн. назад';
  }

  @override
  String get noNotificationsTitle => 'Уведомлений пока нет';

  @override
  String get noNotificationsMessage =>
      'Здесь появятся новые уроки, объявления и ответы на ваши вопросы.';

  @override
  String get noNotificationsMessageStore =>
      'Здесь появятся новости о ваших заказах, акции и сообщения магазина.';

  @override
  String get noNotificationsMessageFlowers =>
      'Здесь появятся новости о заказах и доставке, акции и сообщения магазина.';

  @override
  String get noNotificationsMessageFood =>
      'Здесь появятся новости о заказах, акции и объявления.';

  @override
  String get noNotificationsMessageBookings =>
      'Здесь появятся подтверждения записи, напоминания и новости.';

  @override
  String get noNotificationsMessageListings =>
      'Здесь появятся ответы на ваши запросы, новые объявления и новости.';

  @override
  String get noNotificationsMessageNews =>
      'Здесь появятся срочные новости и новые статьи.';

  @override
  String get noNotificationsMessageEvents =>
      'Здесь появятся сведения о билетах, напоминания о событиях и новости.';

  @override
  String get noNotificationsMessageDonations =>
      'Здесь появятся новости о сборах и другие новости.';

  @override
  String get noNotificationsMessageDelivery =>
      'Здесь появятся новости о ваших отправлениях и другие новости.';

  @override
  String get noNotificationsMessageRides =>
      'Здесь появятся сведения о поездках, акции и новости.';

  @override
  String get noNotificationsMessageTravel =>
      'Здесь появятся сведения о ваших бронированиях и поездках, акции и новости.';

  @override
  String get noNotificationsMessageSchool =>
      'Здесь появятся объявления, домашние задания, оценки и сообщения от школы.';

  @override
  String get notifications => 'Уведомления';

  @override
  String get unread => 'Непрочитанные';

  @override
  String get noOrdersTitle => 'Заказов пока нет';

  @override
  String get noOrdersMessage => 'Здесь появятся ваши покупки.';

  @override
  String get myOrders => 'Мои заказы';

  @override
  String orderNumber(String number) {
    return 'Заказ № $number';
  }

  @override
  String lineQuantity(String name, int quantity) {
    return '$name × $quantity';
  }

  @override
  String get logOutTitle => 'Выйти из аккаунта?';

  @override
  String get logOutMessage =>
      'Чтобы снова войти, понадобится код подтверждения.';

  @override
  String get logOut => 'Выйти';

  @override
  String get edit => 'Изменить';

  @override
  String get giftStepFrom => 'От кого';

  @override
  String get giftStepFor => 'Кому';

  @override
  String get giftStepWhen => 'Когда';

  @override
  String get giftStepMessage => 'Сообщение';

  @override
  String get giftStepPay => 'Оплата';

  @override
  String get giftCard => 'Открытка';

  @override
  String get giftTo => 'Кому';

  @override
  String get giftFrom => 'От кого';

  @override
  String get giftSomeone => 'Тот, кто заботится о вас';

  @override
  String get giftArrives => 'Доставим';

  @override
  String get shopping => 'Покупки';

  @override
  String get learning => 'Обучение';

  @override
  String get wishlist => 'Избранное';

  @override
  String get accountAndApp => 'Аккаунт и приложение';

  @override
  String get settings => 'Настройки';

  @override
  String get helpAndSupport => 'Помощь и поддержка';

  @override
  String get privacyPolicy => 'Политика конфиденциальности';

  @override
  String get termsAndConditions => 'Условия использования';

  @override
  String get deleteAccountTitle => 'Удалить аккаунт?';

  @override
  String get deleteAccountMessage =>
      'Аккаунт, прогресс и записи на курсы будут удалены, а на всех устройствах будет выполнен выход. Отменить это нельзя.';

  @override
  String get deleteAccountMessageApp =>
      'Аккаунт и все его данные будут удалены, а на всех устройствах будет выполнен выход. Отменить это нельзя.';

  @override
  String get deleteAccount => 'Удалить аккаунт';

  @override
  String get accountDeleted => 'Ваш аккаунт удалён.';

  @override
  String get display => 'Экран';

  @override
  String get appearance => 'Оформление';

  @override
  String get themeSystem => 'Системная';

  @override
  String get themeLight => 'Светлая';

  @override
  String get themeDark => 'Тёмная';

  @override
  String get video => 'Видео';

  @override
  String get defaultQuality => 'Качество по умолчанию';

  @override
  String get playbackSpeed => 'Скорость воспроизведения';

  @override
  String get autoplayNext => 'Автозапуск следующего урока';

  @override
  String get newsAndOffers => 'Новости и акции';

  @override
  String get notifyNewLessons => 'Новые уроки в моих курсах';

  @override
  String get notifyAnnouncements => 'Объявления преподавателей';

  @override
  String get notifyDailyReminder => 'Ежедневное напоминание об учёбе';

  @override
  String get security => 'Безопасность';

  @override
  String devicesUsed(int used, int limit) {
    return '$used из $limit';
  }

  @override
  String version(String version) {
    return 'Версия $version';
  }

  @override
  String get language => 'Язык';

  @override
  String get notNow => 'Не сейчас';

  @override
  String get welcome => 'Добро пожаловать';

  @override
  String get signInIntro =>
      'Войдите по номеру телефона — мы пришлём код подтверждения.';

  @override
  String chooseCountryCode(String code) {
    return 'Код страны $code. Выберите код страны';
  }

  @override
  String get sendCode => 'Получить код';

  @override
  String get signInNewHere =>
      'Впервые здесь? После подтверждения мы спросим имя и создадим аккаунт с этим номером.';

  @override
  String signInRegisteredOnly(String site) {
    return 'Используйте номер телефона, зарегистрированный на $site.';
  }

  @override
  String tooManyAttemptsSeconds(int seconds) {
    return 'Слишком много попыток. Повторите через $seconds сек.';
  }

  @override
  String logoOf(String name) {
    return 'Логотип $name';
  }

  @override
  String legalAgreeBoth(String terms, String privacy) {
    return 'Продолжая, вы принимаете $terms и $privacy';
  }

  @override
  String legalAgreeOne(String document) {
    return 'Продолжая, вы принимаете $document';
  }

  @override
  String get searchCountry => 'Поиск страны или кода';

  @override
  String useCode(String code) {
    return 'Использовать $code';
  }

  @override
  String get codeExpired => 'Срок действия кода истёк. Запросите новый.';

  @override
  String get noAccountForNumber =>
      'Аккаунта с этим номером нет. Обратитесь в академию.';

  @override
  String get noAccountForNumberApp =>
      'Аккаунта с этим номером нет. Свяжитесь с нами.';

  @override
  String get noAccountForNumberSchool =>
      'Аккаунта с этим номером нет. Обратитесь в школу.';

  @override
  String get newCodeSent => 'Мы отправили новый код.';

  @override
  String get enterCode => 'Введите код подтверждения';

  @override
  String codeSentTo(String number) {
    return 'Мы отправили код на $number';
  }

  @override
  String get changeNumber => 'Изменить номер';

  @override
  String get signInWithPhone => 'Телефон';

  @override
  String get signInWithEmail => 'Эл. почта';

  @override
  String get signInMethodLabel => 'Войти через';

  @override
  String get emailAddress => 'Адрес эл. почты';

  @override
  String get password => 'Пароль';

  @override
  String get forgotPassword => 'Забыли пароль?';

  @override
  String get signInIntroEmail =>
      'Войдите по эл. почте — мы пришлём код подтверждения.';

  @override
  String get signInIntroPassword =>
      'Войдите с эл. почтой и паролем вашего аккаунта.';

  @override
  String get signInNewHereEmail =>
      'Впервые здесь? После подтверждения мы спросим имя и создадим аккаунт с этим адресом эл. почты.';

  @override
  String signInPasswordAccountsOnly(String site) {
    return 'Используйте эл. почту и пароль вашего аккаунта на $site.';
  }

  @override
  String get changeEmail => 'Изменить эл. почту';

  @override
  String get noAccountForEmail => 'Аккаунта с этим адресом эл. почты нет.';

  @override
  String get invalidEmail => 'Введите правильный адрес эл. почты.';

  @override
  String resendCodeIn(String time) {
    return 'Новый код можно запросить через $time';
  }

  @override
  String get sending => 'Отправка…';

  @override
  String get sendNewCode => 'Отправить новый код';

  @override
  String get verifyAndSignIn => 'Подтвердить и войти';

  @override
  String codeFieldLabel(int length) {
    return 'Код подтверждения, цифр: $length';
  }

  @override
  String get createYourAccount => 'Создайте аккаунт';

  @override
  String signupIntro(String site) {
    return 'Номер подтверждён. Напишите, как вас зовут, чтобы завершить регистрацию в $site.';
  }

  @override
  String get createAccount => 'Создать аккаунт';

  @override
  String get loadingHome => 'Загрузка главной';

  @override
  String get goodMorning => 'Доброе утро';

  @override
  String get goodAfternoon => 'Добрый день';

  @override
  String get goodEvening => 'Добрый вечер';

  @override
  String get continueLearning => 'Продолжить обучение';

  @override
  String get categories => 'Категории';

  @override
  String get featuredCourses => 'Рекомендуемые курсы';

  @override
  String get latestCourses => 'Новые курсы';

  @override
  String notificationsUnread(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Уведомления: $count непрочитанного',
      many: 'Уведомления: $count непрочитанных',
      few: 'Уведомления: $count непрочитанных',
      one: 'Уведомления: $count непрочитанное',
    );
    return '$_temp0';
  }

  @override
  String get announcement => 'Объявление';

  @override
  String get searchForCourse => 'Найти курс';

  @override
  String get welcomeBack => 'С возвращением,';

  @override
  String get whatToLearn => 'Чему хотите научиться?';

  @override
  String get forYou => 'Для вас';

  @override
  String get newCourses => 'Новинки';

  @override
  String get learn => 'Учиться';

  @override
  String get searchCourses => 'Поиск курсов';

  @override
  String get newCoursesShowHere => 'Здесь появятся новые курсы.';

  @override
  String get noCoursesYet => 'Курсов пока нет';

  @override
  String courseCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count курса',
      many: '$count курсов',
      few: '$count курса',
      one: '$count курс',
    );
    return '$_temp0';
  }

  @override
  String lessonCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count урока',
      many: '$count уроков',
      few: '$count урока',
      one: '$count урок',
    );
    return '$_temp0';
  }

  @override
  String questionCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count вопроса',
      many: '$count вопросов',
      few: '$count вопроса',
      one: '$count вопрос',
    );
    return '$_temp0';
  }

  @override
  String answerCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count ответа',
      many: '$count ответов',
      few: '$count ответа',
      one: '$count ответ',
    );
    return '$_temp0';
  }

  @override
  String ratingCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count оценки',
      many: '$count оценок',
      few: '$count оценки',
      one: '$count оценка',
    );
    return '$_temp0';
  }

  @override
  String reviewCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count отзыва',
      many: '$count отзывов',
      few: '$count отзыва',
      one: '$count отзыв',
    );
    return '$_temp0';
  }

  @override
  String starCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count звезды',
      many: '$count звёзд',
      few: '$count звезды',
      one: '$count звезда',
    );
    return '$_temp0';
  }

  @override
  String get enrolled => 'Вы записаны';

  @override
  String ratedOutOf5(String rating) {
    return 'Оценка $rating из 5';
  }

  @override
  String continueCourseLabel(String title, int percent) {
    return 'Продолжить «$title», пройдено $percent%';
  }

  @override
  String continueCourseNextLabel(String title, int percent, String next) {
    return 'Продолжить «$title», пройдено $percent%, далее: $next';
  }

  @override
  String lessonsDone(int done, int total) {
    return 'Уроки: $done из $total';
  }

  @override
  String get continueAction => 'Продолжить';

  @override
  String get sortPopular => 'Популярные';

  @override
  String get sortAtoZ => 'По алфавиту';

  @override
  String get allCourses => 'Все курсы';

  @override
  String get searchCoursesHint => 'Название курса или преподаватель';

  @override
  String get filtersAndSorting => 'Фильтры и сортировка';

  @override
  String get paid => 'Платные';

  @override
  String removeFilter(String name) {
    return '$name  ×';
  }

  @override
  String get noCoursesFound => 'Курсы не найдены';

  @override
  String get noCoursesFoundFiltered => 'Измените запрос или сбросьте фильтры.';

  @override
  String get noCoursesPublished => 'Здесь появятся опубликованные курсы.';

  @override
  String get clearFilters => 'Сбросить фильтры';

  @override
  String get loadMoreFailed => 'Не удалось загрузить ещё. Повторить';

  @override
  String get loadingMoreCourses => 'Загружаем ещё курсы';

  @override
  String get sortByTitle => 'Сортировка';

  @override
  String get category => 'Категория';

  @override
  String get categoriesFailed => 'Не удалось загрузить категории.';

  @override
  String get showCourses => 'Показать курсы';

  @override
  String get enrollToOpen => 'Запишитесь на курс, чтобы открыть этот материал.';

  @override
  String get assignmentsOnWebsite =>
      'Задания и онлайн-занятия пока доступны только на сайте.';

  @override
  String get enrolledMessage => 'Вы записаны. Приятной учёбы!';

  @override
  String get checkout => 'Оформить заказ';

  @override
  String get checkoutFailed => 'Не удалось открыть оформление заказа.';

  @override
  String get loadingCourse => 'Загрузка курса';

  @override
  String get overview => 'Обзор';

  @override
  String get curriculum => 'Программа';

  @override
  String get reviews => 'Отзывы';

  @override
  String get questionsAndAnswers => 'Вопросы и ответы';

  @override
  String get removeFromWishlist => 'Убрать из избранного';

  @override
  String get addToWishlist => 'Добавить в избранное';

  @override
  String get certificate => 'Сертификат';

  @override
  String get instructor => 'Преподаватель';

  @override
  String get noDescription => 'Описания пока нет.';

  @override
  String get aboutInstructor => 'О преподавателе';

  @override
  String get courseLearn => 'Чему вы научитесь';

  @override
  String get courseRequirements => 'Что нужно знать и иметь';

  @override
  String get courseAudience => 'Для кого этот курс';

  @override
  String get courseIncludes => 'Что входит в курс';

  @override
  String studentCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count ученика',
      many: '$count учеников',
      few: '$count ученика',
      one: '$count ученик',
    );
    return '$_temp0';
  }

  @override
  String get curriculumEmpty => 'Здесь появится программа курса.';

  @override
  String get loadingCurriculum => 'Загрузка программы';

  @override
  String get freePreviewLower => 'бесплатный просмотр';

  @override
  String get lockedLower => 'закрыто';

  @override
  String get completedLower => 'пройдено';

  @override
  String get freePreview => 'Бесплатный просмотр';

  @override
  String get enrollForFree => 'Записаться бесплатно';

  @override
  String get enrollNow => 'Записаться';

  @override
  String get coursePrice => 'Стоимость курса';

  @override
  String get askQuestion => 'Задать вопрос';

  @override
  String get askQuestionHint => 'Что вы хотите спросить об этом курсе?';

  @override
  String get sendQuestion => 'Отправить вопрос';

  @override
  String get loadingQuestions => 'Загрузка вопросов';

  @override
  String get noQuestionsTitle => 'Вопросов пока нет';

  @override
  String get noQuestionsMessage =>
      'Спросите преподавателя о чём угодно по этому курсу.';

  @override
  String get loadingEllipsis => 'Загрузка…';

  @override
  String get showMoreQuestions => 'Показать ещё вопросы';

  @override
  String get noAnswersYet => 'Ответов пока нет';

  @override
  String get writeReply => 'Напишите ответ';

  @override
  String get sendReply => 'Отправить ответ';

  @override
  String get answerNotification =>
      'Мы пришлём уведомление, когда преподаватель ответит.';

  @override
  String get loadingQuestion => 'Загрузка вопроса';

  @override
  String get writeReview => 'Оставить отзыв';

  @override
  String get editReview => 'Изменить отзыв';

  @override
  String get reviewHint =>
      'Что понравилось? Что можно улучшить? (необязательно)';

  @override
  String get postReview => 'Опубликовать отзыв';

  @override
  String get chooseRating => 'Поставьте оценку от 1 до 5 звёзд.';

  @override
  String get reviewPending =>
      'Спасибо! Отзыв появится после одобрения академией.';

  @override
  String get reviewThanks => 'Спасибо за отзыв!';

  @override
  String get loadingReviews => 'Загрузка отзывов';

  @override
  String get noReviewsBeFirst =>
      'Отзывов пока нет. Поделитесь мнением первыми.';

  @override
  String get noReviews => 'Отзывов пока нет.';

  @override
  String get showMoreReviews => 'Показать ещё отзывы';

  @override
  String starsCount(int stars, int count) {
    return 'Оценка $stars зв.: $count';
  }

  @override
  String get reviewAwaitingApproval => 'Ждёт одобрения академии.';

  @override
  String personYou(String name) {
    return '$name (вы)';
  }

  @override
  String ratingOutOf5(String rating) {
    return '$rating из 5';
  }

  @override
  String get inProgress => 'Проходите';

  @override
  String get completed => 'Пройденные';

  @override
  String get noCoursesInProgress => 'Нет курсов в процессе';

  @override
  String get noCompletedCourses => 'Пройденных курсов пока нет';

  @override
  String get noCoursesInProgressMessage =>
      'Здесь появятся курсы, на которые вы запишетесь.';

  @override
  String get noCompletedCoursesMessage =>
      'Завершите курс, и он появится здесь.';

  @override
  String get browseCourses => 'Смотреть курсы';

  @override
  String courseProgressLabel(String title, int percent) {
    return '$title, пройдено $percent%';
  }

  @override
  String courseProgressNextLabel(String title, int percent, String next) {
    return '$title, пройдено $percent%, далее: $next';
  }

  @override
  String nextItem(String title) {
    return 'Далее: $title';
  }

  @override
  String get wishlistEmptyTitle => 'В избранном пока пусто';

  @override
  String get wishlistEmptyMessage =>
      'Нажмите на сердечко у товара, чтобы сохранить его здесь.';

  @override
  String get courseComplete => 'Курс пройден. Отличная работа!';

  @override
  String lessonComplete(int percent) {
    return 'Урок пройден · пройдено $percent% курса';
  }

  @override
  String get keepWatching => 'Продолжить просмотр';

  @override
  String get watchMore =>
      'Посмотрите видео дальше, прежде чем отмечать урок пройденным.';

  @override
  String watchAtLeast(int percent) {
    return 'Посмотрите не менее $percent% видео, прежде чем отмечать урок пройденным.';
  }

  @override
  String get ok => 'ОК';

  @override
  String get loadingLesson => 'Загрузка урока';

  @override
  String get lessonLocked => 'Этот урок закрыт';

  @override
  String get lessonLockedEnroll =>
      'Запишитесь на курс, чтобы открыть этот урок.';

  @override
  String get lessonLockedSignIn => 'Войдите, чтобы открыть этот урок.';

  @override
  String lessonPosition(int index, int total) {
    return 'Урок $index из $total';
  }

  @override
  String get lesson => 'Урок';

  @override
  String get lessons => 'Уроки';

  @override
  String get notes => 'Заметки';

  @override
  String get attachments => 'Вложения';

  @override
  String get noAttachments => 'В этом уроке нет вложений.';

  @override
  String get previousLesson => 'Предыдущий урок';

  @override
  String get signInToTrack => 'Войдите, чтобы отслеживать прогресс';

  @override
  String get markComplete => 'Отметить пройденным';

  @override
  String get nextLesson => 'Следующий урок';

  @override
  String get playingNow => 'сейчас воспроизводится';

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
  String get videoFailed => 'Не удалось воспроизвести видео.';

  @override
  String get loadingVideo => 'Загрузка видео';

  @override
  String get screenRecording =>
      'Идёт запись экрана. Остановите запись, чтобы продолжить просмотр.';

  @override
  String get videoUnavailable => 'Это видео недоступно.';

  @override
  String get pause => 'Пауза';

  @override
  String get play => 'Воспроизвести';

  @override
  String get playAgain => 'Смотреть ещё раз';

  @override
  String positionOf(String position, String duration) {
    return '$position из $duration';
  }

  @override
  String playbackSpeedIs(String speed) {
    return 'Скорость воспроизведения $speed';
  }

  @override
  String get exitFullScreen => 'Выйти из полноэкранного режима';

  @override
  String get fullScreen => 'На весь экран';

  @override
  String get back10Seconds => 'Назад на 10 секунд';

  @override
  String get forward10Seconds => 'Вперёд на 10 секунд';

  @override
  String get captionsTurnOn => 'Включить субтитры';

  @override
  String get captionsTurnOff => 'Выключить субтитры';

  @override
  String get videoQuality => 'Качество видео';

  @override
  String get loadingEmbed => 'Загрузка встроенного контента';

  @override
  String embedFrom(String host) {
    return 'Встроенный контент с $host';
  }

  @override
  String get openFullScreen => 'Открыть на весь экран';

  @override
  String get interactive => 'Интерактив';

  @override
  String get embeddedContent => 'Встроенный контент';

  @override
  String get opensFullScreen => 'Этот материал открывается на весь экран.';

  @override
  String get open => 'Открыть';

  @override
  String get rotateScreen => 'Повернуть экран';

  @override
  String get code => 'код';

  @override
  String codeIn(String language) {
    return 'Код на $language';
  }

  @override
  String get copyCode => 'Скопировать код';

  @override
  String get codeCopied => 'Код скопирован';

  @override
  String get copy => 'Копировать';

  @override
  String get answerTrue => 'Верно';

  @override
  String get answerFalse => 'Неверно';

  @override
  String get submitQuizTitle => 'Отправить тест?';

  @override
  String unansweredQuestions(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count вопроса ещё без ответа.',
      many: '$count вопросов ещё без ответа.',
      few: '$count вопроса ещё без ответа.',
      one: '$count вопрос ещё без ответа.',
    );
    return '$_temp0';
  }

  @override
  String get submit => 'Отправить';

  @override
  String get timeUp => 'Время вышло. Ваши ответы отправлены.';

  @override
  String get leaveQuizTitle => 'Выйти из теста?';

  @override
  String get leaveQuizMessage => 'Ваши ответы не будут отправлены.';

  @override
  String get leave => 'Выйти';

  @override
  String get closeQuiz => 'Закрыть тест';

  @override
  String get loadingQuiz => 'Загрузка теста';

  @override
  String timeLeft(String time) {
    return 'Осталось времени: $time';
  }

  @override
  String get quizNoQuestions => 'В этом тесте пока нет вопросов';

  @override
  String questionPosition(int index, int total) {
    return 'Вопрос $index из $total';
  }

  @override
  String get previous => 'Назад';

  @override
  String get submitQuiz => 'Отправить тест';

  @override
  String get nextQuestion => 'Следующий вопрос';

  @override
  String timeLimit(String duration) {
    return 'Ограничение по времени: $duration';
  }

  @override
  String passMark(int percent) {
    return 'Проходной балл $percent%';
  }

  @override
  String get unlimitedAttempts => 'Попытки без ограничений';

  @override
  String attemptsUsed(int used, int allowed) {
    return 'Использовано попыток: $used из $allowed';
  }

  @override
  String get lastResult => 'Последний результат';

  @override
  String get startQuiz => 'Начать тест';

  @override
  String get startNewAttempt => 'Пройти ещё раз';

  @override
  String get noAttemptsLeft => 'Попытки для этого теста закончились.';

  @override
  String get youPassed => 'Тест сдан';

  @override
  String get notPassedThisTime => 'В этот раз не сдано';

  @override
  String get submittedForReview => 'Отправлено на проверку';

  @override
  String yourScore(String score) {
    return 'Ваш результат: $score%';
  }

  @override
  String passMarkColon(int percent) {
    return 'Проходной балл: $percent%';
  }

  @override
  String get instructorWillReview => 'Преподаватель проверит ваши ответы.';

  @override
  String get backToCourse => 'Вернуться к курсу';

  @override
  String get questionNotSupported =>
      'Этот вопрос нельзя показать в приложении.';

  @override
  String get answerBelow =>
      'Ответьте ниже. Ответ сохранится, когда вы перейдёте дальше.';

  @override
  String get chooseAll => 'Выберите все подходящие варианты';

  @override
  String get chooseOne => 'Выберите один вариант';

  @override
  String get quiz => 'Тест';

  @override
  String get noDeliveryDays => 'Сейчас нет доступных дней доставки.';

  @override
  String get deliveryDate => 'Дата доставки';

  @override
  String get deliveryDateOptional => 'Дата доставки (необязательно)';

  @override
  String get emptyCartTitle => 'Очистить корзину?';

  @override
  String get emptyCartMessage => 'Всё из корзины будет удалено.';

  @override
  String get emptyCart => 'Очистить корзину';

  @override
  String get orderPlaced => 'Спасибо! Ваш заказ оформлен.';

  @override
  String get shopClosedTitle => 'Магазин сейчас закрыт';

  @override
  String get tryLater => 'Попробуйте позже.';

  @override
  String get cartEmptyTitle => 'Ваша корзина пуста';

  @override
  String get cartEmptyMessage => 'Здесь появятся добавленные товары.';

  @override
  String get startShopping => 'Начать покупки';

  @override
  String get choose => 'Выбрать';

  @override
  String get giftMessage => 'Открытка с пожеланием (необязательно)';

  @override
  String get giftMessageHint => 'Мы приложим её к заказу.';

  @override
  String get subtotal => 'Сумма товаров';

  @override
  String get deliveryAndTaxes =>
      'Доставка и налоги рассчитываются при оформлении.';

  @override
  String get fixCartItems =>
      'Измените или удалите отмеченные выше товары, чтобы продолжить.';

  @override
  String get chooseDeliveryDate => 'Выберите дату доставки, чтобы продолжить.';

  @override
  String removeItem(String name) {
    return 'Удалить $name';
  }

  @override
  String get customerReviewsShowHere => 'Здесь появятся отзывы покупателей.';

  @override
  String get loadingProduct => 'Загрузка товара';

  @override
  String get addedToCart => 'Добавлено в корзину';

  @override
  String get cartFull => 'Корзина заполнена.';

  @override
  String get viewCart => 'В корзину';

  @override
  String cartWithItems(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Корзина: $count товара',
      many: 'Корзина: $count товаров',
      few: 'Корзина: $count товара',
      one: 'Корзина: $count товар',
    );
    return '$_temp0';
  }

  @override
  String get youMayAlsoLike => 'Вам может понравиться';

  @override
  String get addToCart => 'В корзину';

  @override
  String chooseOptions(String options) {
    return 'Выберите: $options';
  }

  @override
  String get notAvailableInOptions => 'Нет в таком варианте';

  @override
  String get outOfStock => 'Нет в наличии';

  @override
  String get notSoldInApp => 'Этот товар не продаётся в приложении.';

  @override
  String get orderingNotOpen => 'Заказы в приложении пока не принимаются.';

  @override
  String get optionsLower => 'варианты';

  @override
  String get listAnd => ' и ';

  @override
  String get productPhoto => 'Фото товара';

  @override
  String productPhotoOf(int index, int total) {
    return 'Фото товара $index из $total';
  }

  @override
  String get quantity => 'Количество';

  @override
  String get sortBestSelling => 'Хиты продаж';

  @override
  String get sortTopRated => 'С высоким рейтингом';

  @override
  String get sortName => 'Название';

  @override
  String get searchProducts => 'Поиск товаров';

  @override
  String get onSale => 'Со скидкой';

  @override
  String get loadingProducts => 'Загрузка товаров';

  @override
  String get noProductsTitle => 'Товары не найдены';

  @override
  String get noProductsMessage => 'Попробуйте другой запрос или категорию.';

  @override
  String get loadingMoreProducts => 'Загружаем ещё товары';

  @override
  String get loadingShop => 'Загрузка магазина';

  @override
  String get shopGettingReady => 'Магазин готовится к открытию';

  @override
  String get newProductsSoon => 'Скоро здесь появятся новые товары.';

  @override
  String get newArrivals => 'Новинки';

  @override
  String get bestSellers => 'Хиты продаж';

  @override
  String get offer => 'Предложение';

  @override
  String wasPrice(String price) {
    return 'было $price';
  }

  @override
  String get inStock => 'В наличии';

  @override
  String get onBackorder => 'Доступно под заказ';

  @override
  String get onSaleLower => 'со скидкой';

  @override
  String get outOfStockLower => 'нет в наличии';

  @override
  String get sale => 'Скидка';

  @override
  String get fewer => 'Меньше';

  @override
  String quantityIs(int quantity) {
    return 'Количество: $quantity';
  }

  @override
  String get more => 'Больше';

  @override
  String get loadingAppointments => 'Загрузка записей';

  @override
  String get noUpcomingAppointments => 'Нет предстоящих записей';

  @override
  String get noUpcomingAppointmentsMessage =>
      'Запишитесь на удобное время, и запись появится здесь.';

  @override
  String get bookAppointment => 'Записаться на приём';

  @override
  String get noPastAppointments => 'Прошлых записей нет';

  @override
  String get upcoming => 'Предстоящие';

  @override
  String get past => 'Прошедшие';

  @override
  String get cancelAppointmentTitle => 'Отменить эту запись?';

  @override
  String get cancelAppointment => 'Отменить запись';

  @override
  String get appointmentCancelled => 'Ваша запись отменена.';

  @override
  String get appointment => 'Запись';

  @override
  String get loadingAppointment => 'Загрузка записи';

  @override
  String get cancelling => 'Отмена';

  @override
  String withStaff(String name) {
    return 'Мастер: $name';
  }

  @override
  String withStaffLower(String name) {
    return 'мастер: $name';
  }

  @override
  String get contactToChange =>
      'Чтобы изменить или отменить запись, свяжитесь с нами.';

  @override
  String get tooLateToCancel =>
      'Отменить в приложении уже нельзя. Чтобы изменить запись, свяжитесь с нами.';

  @override
  String cancelUpTo(String duration) {
    return 'Отменить можно не позднее чем за $duration до начала.';
  }

  @override
  String get gettingReady => 'Всё готовится';

  @override
  String get servicesSoon =>
      'Скоро здесь появятся услуги, на которые можно записаться.';

  @override
  String get nextAppointment => 'Ваша следующая запись';

  @override
  String get services => 'Услуги';

  @override
  String get ourTeam => 'Наша команда';

  @override
  String get loadingService => 'Загрузка услуги';

  @override
  String get appointmentBooked => 'Вы записаны.';

  @override
  String get slotTaken => 'Это время только что заняли. Выберите другое.';

  @override
  String get withTitle => 'Мастер';

  @override
  String get chooseTime => 'Выберите время';

  @override
  String get findingTimes => 'Ищем свободное время';

  @override
  String bookSlot(String time) {
    return 'Записаться на $time';
  }

  @override
  String dayAtTime(String day, String time) {
    return '$day в $time';
  }

  @override
  String get noTimesThisWeek => 'На этой неделе нет свободного времени';

  @override
  String get tryAnotherWeek =>
      'Выберите другую неделю или любого свободного специалиста.';

  @override
  String get nextWeek => 'Следующая неделя';

  @override
  String get previousWeek => 'Предыдущая неделя';

  @override
  String get noTimesThisDay => 'В этот день нет свободного времени.';

  @override
  String timesIn(String zone) {
    return 'Время указано по часовому поясу $zone.';
  }

  @override
  String get anyone => 'Любой';

  @override
  String freeTimeCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count свободного окна',
      many: '$count свободных окон',
      few: '$count свободных окна',
      one: '$count свободное окно',
    );
    return '$_temp0';
  }

  @override
  String get noFreeTimes => 'нет свободного времени';

  @override
  String get confirmYourBooking => 'Подтвердите запись';

  @override
  String get anyoneAvailable => 'Любой свободный';

  @override
  String get noteForBusiness => 'Комментарий для компании (необязательно)';

  @override
  String get confirmBooking => 'Подтвердить запись';

  @override
  String get loadingServices => 'Загрузка услуг';

  @override
  String get noServicesYet => 'Услуг пока нет';

  @override
  String get noMatches => 'Ничего не найдено';

  @override
  String get servicesShowHere =>
      'Здесь появятся услуги, на которые можно записаться.';

  @override
  String get tryAnotherWord => 'Попробуйте другое слово.';

  @override
  String get searchServices => 'Поиск услуг';

  @override
  String get previewTitle => 'Предпросмотр приложения';

  @override
  String get previewInstalledAppOnly => 'Доступно в установленном приложении';

  @override
  String get previewWebPageNote =>
      'Веб-страницы, например встроенные видео и страницы оплаты, открываются в установленном приложении.';

  @override
  String get previewOpenInNewTab => 'Открыть в новой вкладке';

  @override
  String get previewCheckoutNote =>
      'Оформление заказа и оплата работают в установленном приложении. В предпросмотре деньги не списываются.';

  @override
  String get previewSignInNote =>
      'Это предпросмотр. Войдите с номером и кодом, указанными для проверки магазином приложений. Коды входа в предпросмотре не отправляются.';

  @override
  String get previewSignInUnavailable =>
      'Вход работает в установленном приложении. Сервер вашего приложения пока не может выполнять вход из предпросмотра.';

  @override
  String get previewNoLink =>
      'Откройте предпросмотр из панели управления Yallapp.';

  @override
  String get previewExpired =>
      'Срок действия ссылки предпросмотра истёк. Откройте предпросмотр снова из панели управления Yallapp.';

  @override
  String get previewInvalid =>
      'Эта ссылка предпросмотра недействительна. Откройте предпросмотр из панели управления Yallapp.';

  @override
  String get previewUnreachable =>
      'Не удалось загрузить предпросмотр. Проверьте подключение и повторите попытку.';

  @override
  String get previewNoContent =>
      'Выберите на шаге «Сайт» в настройке, откуда берётся контент приложения, и перезагрузите предпросмотр.';

  @override
  String get previewNoPlugin =>
      'Установите плагин Yallapp на сайт WordPress и активируйте в нём лицензионный ключ (Yallapp в меню WordPress), затем перезагрузите предпросмотр.';

  @override
  String get previewBeingSetUp =>
      'Наша команда настраивает ваш сайт на WordPress. Как только он будет готов, в предпросмотре появится контент приложения.';

  @override
  String previewApiBlocked(String origin) {
    return 'Предпросмотр не смог получить контент приложения. Если ваш сайт или API блокирует запросы с других адресов, разрешите $origin. Как это сделать, описано в руководстве «Connect your own API» в документации Yallapp.';
  }

  @override
  String get wordingBusiness => 'Компания';

  @override
  String get wordingCustomer => 'Клиент';

  @override
  String get wordingClinic => 'Клиника';

  @override
  String get wordingPatient => 'Пациент';

  @override
  String get clinicDoctor => 'Врач';

  @override
  String get clinicOurDoctors => 'Наши врачи';

  @override
  String get clinicVisits => 'Приёмы';

  @override
  String get clinicVisit => 'Приём';

  @override
  String get clinicBookVisit => 'Записаться на приём';

  @override
  String get clinicNextVisit => 'Ваш следующий приём';

  @override
  String get clinicNoUpcomingVisits => 'Нет предстоящих приёмов';

  @override
  String get clinicNoUpcomingVisitsMessage =>
      'Запишитесь на приём, и он появится здесь.';

  @override
  String get clinicNoPastVisits => 'Прошлых приёмов нет';

  @override
  String get clinicLoadingVisits => 'Загрузка приёмов';

  @override
  String get clinicLoadingVisit => 'Загрузка приёма';

  @override
  String get clinicCancelVisit => 'Отменить приём';

  @override
  String get clinicCancelVisitTitle => 'Отменить этот приём?';

  @override
  String get clinicVisitCancelled => 'Ваш приём отменён.';

  @override
  String get clinicVisitBooked => 'Вы записаны на приём.';

  @override
  String get clinicAnyDoctor => 'Любой врач';

  @override
  String get clinicAnyDoctorAvailable => 'Любой свободный врач';

  @override
  String get clinicNoteForClinic => 'Комментарий для клиники (необязательно)';

  @override
  String get clinicConfirmVisit => 'Подтвердите запись на приём';

  @override
  String get intakeTitle => 'Несколько вопросов';

  @override
  String intakeIntro(String business) {
    return 'Ответьте на них перед записью. Ваши ответы видите только вы и $business.';
  }

  @override
  String get intakeOptional => 'Необязательно';

  @override
  String get intakeRequired => 'Ответьте, пожалуйста, на этот вопрос.';

  @override
  String get intakeChooseOne => 'Выберите один вариант.';

  @override
  String intakeTooLong(int max) {
    return 'Не больше $max символов.';
  }

  @override
  String get intakeChooseDate => 'Выберите дату';

  @override
  String get yourAnswers => 'Ваши ответы';

  @override
  String answersPrivate(String business) {
    return 'Эти ответы видите только вы и $business.';
  }

  @override
  String get staffSpecialties => 'Специальности';

  @override
  String get staffLanguages => 'Языки';

  @override
  String staffAbout(String name) {
    return 'О специалисте $name';
  }

  @override
  String get staffViewProfile => 'Открыть профиль';

  @override
  String get tabLatest => 'Свежее';

  @override
  String get tabSaved => 'Сохранённые';

  @override
  String get newsTopStories => 'Главное';

  @override
  String get newsLatest => 'Свежее';

  @override
  String get newsAll => 'Все';

  @override
  String get newsSearchHint => 'Поиск статей';

  @override
  String get loadingArticles => 'Загрузка статей';

  @override
  String get noArticlesTitle => 'Статей пока нет';

  @override
  String get noArticlesMessage => 'Здесь появятся новые статьи.';

  @override
  String get noArticlesFoundTitle => 'Статьи не найдены';

  @override
  String get noArticlesFoundMessage => 'Попробуйте другой запрос или раздел.';

  @override
  String get noSavedTitle => 'Нет сохранённых статей';

  @override
  String get noSavedMessage =>
      'Нажмите на закладку в статье, чтобы сохранить её и читать позже даже без интернета.';

  @override
  String get browseArticles => 'Смотреть статьи';

  @override
  String get articleSave => 'Сохранить статью';

  @override
  String get articleUnsave => 'Убрать из сохранённых';

  @override
  String get articleSavedMessage => 'Сохранено. Ищите в разделе «Сохранённые».';

  @override
  String get articleShare => 'Поделиться';

  @override
  String articleBy(String author) {
    return 'Автор: $author';
  }

  @override
  String get articleOpenOnSite => 'Читать на сайте';

  @override
  String get linkBlocked =>
      'Эта ссылка ведёт за пределы приложения, поэтому заблокирована.';

  @override
  String get notifyBreakingNews => 'Срочные новости';

  @override
  String get wordingRestaurant => 'Ресторан';

  @override
  String get menuTitle => 'Меню';

  @override
  String get menuSearch => 'Поиск по меню';

  @override
  String get menuBrowse => 'Открыть меню';

  @override
  String get menuEmptyTitle => 'Блюд пока нет';

  @override
  String get menuEmptyMessage => 'Меню скоро появится.';

  @override
  String get menuLoading => 'Загрузка меню';

  @override
  String get menuMore => 'Больше';

  @override
  String get optionsRequired => 'Обязательно';

  @override
  String get optionsOptional => 'Необязательно';

  @override
  String get optionsChooseOne => 'Выберите 1';

  @override
  String optionsChooseUpTo(int count) {
    return 'Выберите не более $count';
  }

  @override
  String optionsChooseAtLeast(int count) {
    return 'Выберите не менее $count';
  }

  @override
  String optionsAddToCart(String price) {
    return 'В корзину · $price';
  }

  @override
  String optionsMissing(String group) {
    return 'Выберите: $group';
  }

  @override
  String get optionsPriceNote => 'Окончательная цена — в корзине.';

  @override
  String get fulfilmentHow => 'Самовывоз или доставка';

  @override
  String get fulfilmentPickup => 'Самовывоз';

  @override
  String get fulfilmentDelivery => 'Доставка';

  @override
  String fulfilmentPickupAt(String address) {
    return 'Забрать по адресу: $address';
  }

  @override
  String get deliveryAddress => 'Адрес доставки';

  @override
  String get deliveryAddressHint => 'Улица, дом и квартира';

  @override
  String get deliveryDistrict => 'Район';

  @override
  String get deliveryNotes => 'Комментарий для курьера (необязательно)';

  @override
  String get deliveryFee => 'Стоимость доставки';

  @override
  String deliveryMinimum(String amount) {
    return 'Минимальный заказ для доставки — $amount.';
  }

  @override
  String get deliveryEnterAddress => 'Введите адрес доставки.';

  @override
  String get orderTimeTitle => 'Когда';

  @override
  String get orderAsap => 'Как можно скорее';

  @override
  String orderReadyIn(int minutes) {
    return 'Будет готов примерно через $minutes мин';
  }

  @override
  String get orderLater => 'Заказать ко времени';

  @override
  String get orderChooseTime => 'Выберите время';

  @override
  String orderToday(String time) {
    return 'Сегодня $time';
  }

  @override
  String orderTomorrow(String time) {
    return 'Завтра $time';
  }

  @override
  String closedNowOpensAt(String time) {
    return 'Сейчас закрыто — откроется в $time';
  }

  @override
  String get closedNow => 'Сейчас закрыто';

  @override
  String get closedOrderLater => 'Можно оформить заказ на потом.';

  @override
  String get closedComeBack => 'Сделайте заказ, когда мы будем открыты.';

  @override
  String get fulfilmentReceived => 'Принят';

  @override
  String get fulfilmentPreparing => 'Готовится';

  @override
  String get fulfilmentReady => 'Готов';

  @override
  String get fulfilmentReadyPickup => 'Готов к выдаче';

  @override
  String get fulfilmentOutForDelivery => 'Передан курьеру';

  @override
  String get fulfilmentCompleted => 'Выполнен';

  @override
  String get fulfilmentCancelled => 'Отменён';

  @override
  String get orderCancelledMessage =>
      'Этот заказ отменён. Если есть вопросы, свяжитесь с нами.';

  @override
  String get orderPickupAsap => 'Самовывоз, как можно скорее';

  @override
  String get orderDeliveryAsap => 'Доставка, как можно скорее';

  @override
  String orderPickupAt(String time) {
    return 'Самовывоз в $time';
  }

  @override
  String orderDeliveryAt(String time) {
    return 'Доставка в $time';
  }

  @override
  String get orderUpdatesNote => 'Мы пришлём уведомление на каждом этапе.';

  @override
  String get orderYourOrder => 'Ваш заказ';

  @override
  String get orderTotal => 'Итого';

  @override
  String get loadingOrder => 'Загрузка заказа';

  @override
  String get wordingGym => 'Фитнес-клуб';

  @override
  String get wordingMember => 'Участник';

  @override
  String get fitnessCoach => 'Тренер';

  @override
  String get fitnessOurCoaches => 'Наши тренеры';

  @override
  String get fitnessAnyCoach => 'Любой тренер';

  @override
  String get fitnessAnyCoachAvailable => 'Любой свободный тренер';

  @override
  String get classesTitle => 'Занятия';

  @override
  String get classesLoading => 'Загрузка занятий';

  @override
  String get classesNone => 'В этот день занятий нет';

  @override
  String get classesNoneMessage =>
      'Выберите другой день, чтобы увидеть занятия.';

  @override
  String get classesNextClass => 'К следующему занятию';

  @override
  String get classesNoTimetable => 'Занятий пока нет';

  @override
  String classesNoTimetableMessage(String business) {
    return 'Занятия $business пока не появились в приложении.';
  }

  @override
  String classSpotsLeft(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Осталось $count места',
      many: 'Осталось $count мест',
      few: 'Осталось $count места',
      one: 'Осталось $count место',
    );
    return '$_temp0';
  }

  @override
  String get classFull => 'Мест нет';

  @override
  String get classCancelledLabel => 'Отменено';

  @override
  String get classBookedLabel => 'Вы записаны';

  @override
  String get classBook => 'Запись';

  @override
  String get classCancel => 'Отменить';

  @override
  String classBookName(String name) {
    return 'Записаться: $name';
  }

  @override
  String classCancelName(String name) {
    return 'Отменить запись на «$name»';
  }

  @override
  String get classCancelTitle => 'Освободить место?';

  @override
  String classCancelMessage(String name, String when) {
    return '«$name», $when. Ваше место сможет занять другой человек.';
  }

  @override
  String get classKeepSpot => 'Оставить место за мной';

  @override
  String classBooked(String name) {
    return 'Вы записаны на «$name».';
  }

  @override
  String get classSpotCancelled => 'Ваше место снова свободно.';

  @override
  String classWith(String name) {
    return 'мастер: $name';
  }

  @override
  String get classSignInToBook => 'Войдите, чтобы записаться.';

  @override
  String get membershipTitle => 'Абонемент';

  @override
  String get membershipLoading => 'Загрузка абонемента';

  @override
  String get membershipMine => 'Мой абонемент';

  @override
  String get membershipNone => 'Абонемента пока нет';

  @override
  String get membershipNoneMessage =>
      'Выберите тариф, чтобы записываться на занятия.';

  @override
  String get membershipSignIn =>
      'Войдите, чтобы увидеть абонемент и купить тариф.';

  @override
  String get membershipUnlimited => 'Безлимитные занятия';

  @override
  String membershipClassesLeft(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Осталось $count занятия',
      many: 'Осталось $count занятий',
      few: 'Осталось $count занятия',
      one: 'Осталось $count занятие',
    );
    return '$_temp0';
  }

  @override
  String membershipClasses(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count занятия',
      many: '$count занятий',
      few: '$count занятия',
      one: '$count занятие',
    );
    return '$_temp0';
  }

  @override
  String membershipUntil(String date) {
    return 'До $date';
  }

  @override
  String get membershipNoEnd => 'Без даты окончания';

  @override
  String get membershipEnded => 'Закончился';

  @override
  String get membershipCancelled => 'Отменено';

  @override
  String get membershipActive => 'Активен';

  @override
  String get membershipPlans => 'Тарифы';

  @override
  String get membershipNoPlans =>
      'Тарифы сейчас не продаются в приложении. Спросите нас при посещении.';

  @override
  String get membershipBuy => 'Купить';

  @override
  String membershipBuyName(String name) {
    return 'Купить «$name»';
  }

  @override
  String get membershipPerMonth => 'в месяц';

  @override
  String get membershipPerQuarter => 'каждые 3 месяца';

  @override
  String get membershipPerYear => 'в год';

  @override
  String get membershipPack => 'пакет занятий';

  @override
  String get membershipBought => 'Ваш абонемент активен.';

  @override
  String get membershipSeePlans => 'Смотреть тарифы';

  @override
  String get classGiveBack => 'Освободить моё место';

  @override
  String get tabEvents => 'События';

  @override
  String get tabTickets => 'Мои билеты';

  @override
  String get eventsSearchHint => 'Поиск событий';

  @override
  String get eventsAll => 'Все';

  @override
  String get eventsListView => 'Список';

  @override
  String get eventsCalendarView => 'Календарь';

  @override
  String get loadingEvents => 'Загрузка событий';

  @override
  String get noEventsTitle => 'Пока ничего не запланировано';

  @override
  String get noEventsMessage => 'Здесь появятся новые события.';

  @override
  String get noEventsFoundTitle => 'События не найдены';

  @override
  String get noEventsFoundMessage => 'Попробуйте другой запрос или категорию.';

  @override
  String get noEventsOnDay => 'В этот день ничего нет.';

  @override
  String get eventsPreviousMonth => 'Предыдущий месяц';

  @override
  String get eventsNextMonth => 'Следующий месяц';

  @override
  String eventsOnDay(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count события',
      many: '$count событий',
      few: '$count события',
      one: '$count событие',
    );
    return '$_temp0';
  }

  @override
  String get eventOnline => 'Онлайн';

  @override
  String get eventSoldOut => 'Билетов нет';

  @override
  String get eventCancelledBadge => 'Отменено';

  @override
  String get eventEndedBadge => 'Закончился';

  @override
  String eventSpotsLeft(int count) {
    return 'Осталось: $count';
  }

  @override
  String get eventCancelledMessage => 'Событие отменено.';

  @override
  String get eventEndedMessage => 'Событие завершилось.';

  @override
  String get eventAddToCalendar => 'Добавить в календарь';

  @override
  String get eventShare => 'Поделиться';

  @override
  String get eventJoinOnline => 'Подключиться онлайн';

  @override
  String get eventOnlineNote => 'Ссылка для подключения указана в билете.';

  @override
  String eventOrganiser(String name) {
    return 'Организатор: $name';
  }

  @override
  String get eventTicketsTitle => 'Билеты';

  @override
  String get eventNoTickets => 'Билеты ещё не в продаже.';

  @override
  String get eventGetTickets => 'Получить билеты';

  @override
  String get eventBuyTickets => 'Купить билеты';

  @override
  String get eventSalesEnded => 'Продажи завершены';

  @override
  String eventSalesEnd(String date) {
    return 'Продажи до $date';
  }

  @override
  String get eventNotInApp => 'Не продаётся в приложении';

  @override
  String eventYourTickets(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'У вас $count билета',
      many: 'У вас $count билетов',
      few: 'У вас $count билета',
      one: 'У вас $count билет',
    );
    return '$_temp0';
  }

  @override
  String get eventSeeTickets => 'Мои билеты';

  @override
  String get eventSeeEvent => 'Открыть событие';

  @override
  String get ticketsHowMany => 'Сколько билетов';

  @override
  String get ticketsNamesTitle => 'Имя на каждом билете';

  @override
  String ticketNameLabel(int number) {
    return 'Билет $number';
  }

  @override
  String ticketsGetFree(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Получить $count бесплатного билета',
      many: 'Получить $count бесплатных билетов',
      few: 'Получить $count бесплатных билета',
      one: 'Получить $count бесплатный билет',
    );
    return '$_temp0';
  }

  @override
  String get ticketsContinueToPayment => 'Перейти к оплате';

  @override
  String get ticketsIssuedMessage =>
      'Готово. Билеты лежат в разделе «Мои билеты».';

  @override
  String get ticketsPaidMessage =>
      'Оплата получена. Билеты лежат в разделе «Мои билеты».';

  @override
  String get ticketsSignInTitle => 'Здесь хранятся ваши билеты';

  @override
  String get ticketsSignInMessage =>
      'Войдите, чтобы увидеть билеты и показать их на входе.';

  @override
  String get noTicketsTitle => 'Билетов пока нет';

  @override
  String get noTicketsMessage =>
      'Здесь появятся ваши билеты с QR-кодом для входа.';

  @override
  String get browseEvents => 'Смотреть события';

  @override
  String get ticketsOfflineNote =>
      'Нет интернета: это билеты, сохранённые на этом телефоне.';

  @override
  String get ticketStatusValid => 'Действителен';

  @override
  String get ticketStatusUsed => 'Использован';

  @override
  String get ticketStatusCancelled => 'Отменено';

  @override
  String get ticketStatusRefunded => 'Деньги возвращены';

  @override
  String refundedAmount(String amount) {
    return 'Возвращено: $amount';
  }

  @override
  String ticketUsedAt(String time) {
    return 'Проход отмечен: $time';
  }

  @override
  String get ticketShowAtDoor => 'Покажите этот код на входе';

  @override
  String get ticketCancel => 'Отменить билет';

  @override
  String get ticketCancelTitle => 'Отменить этот билет?';

  @override
  String get ticketCancelMessage =>
      'Ваше место снова поступит в продажу. Отменить это действие будет нельзя.';

  @override
  String get ticketCancelledMessage => 'Билет отменён.';

  @override
  String ticketQrLabel(String name) {
    return 'QR-код билета на имя $name';
  }

  @override
  String get tabCampaigns => 'Сборы';

  @override
  String get tabMyDonations => 'Мои пожертвования';

  @override
  String get loadingCampaigns => 'Загрузка сборов';

  @override
  String get noCampaignsTitle => 'Сборов пока нет';

  @override
  String get noCampaignsMessage => 'Здесь появятся сборы.';

  @override
  String campaignRaisedOf(String raised, String goal) {
    return '$raised из $goal';
  }

  @override
  String campaignRaised(String raised) {
    return 'Собрано $raised';
  }

  @override
  String campaignDonors(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count жертвователя',
      many: '$count жертвователей',
      few: '$count жертвователя',
      one: '$count жертвователь',
      zero: 'Пока нет жертвователей',
    );
    return '$_temp0';
  }

  @override
  String get campaignGoalReached => 'Цель достигнута';

  @override
  String get campaignEnded => 'Завершён';

  @override
  String campaignEndsOn(String date) {
    return 'Завершится $date';
  }

  @override
  String get donateTitle => 'Пожертвовать';

  @override
  String get donateChooseAmount => 'Выберите сумму';

  @override
  String get donateOtherAmount => 'Другая сумма';

  @override
  String donateMinimum(String amount) {
    return 'Минимальное пожертвование — $amount.';
  }

  @override
  String get donateAmountInvalid => 'Введите сумму, например 250.';

  @override
  String get donateChooseOne => 'Выберите одну из сумм.';

  @override
  String get donateOnce => 'Разово';

  @override
  String get donateMonthly => 'Ежемесячно';

  @override
  String get donateAnonymous => 'Пожертвовать анонимно';

  @override
  String get donateAnonymousHint =>
      'Ваше имя не будет показано на странице сбора.';

  @override
  String get donateMessage => 'Сообщение (необязательно)';

  @override
  String get donateMessageHint => 'Несколько слов рядом с вашим пожертвованием';

  @override
  String donateButton(String amount) {
    return 'Пожертвовать $amount';
  }

  @override
  String get donateOnWebsite => 'Пожертвовать на сайте';

  @override
  String get donateOnWebsiteNote =>
      'Пожертвование оформляется на нашем сайте, в браузере. Когда закончите, вернитесь в приложение.';

  @override
  String get donateClosed => 'Этот сбор завершён. Спасибо за поддержку.';

  @override
  String get donateThanks => 'Спасибо за пожертвование!';

  @override
  String get donateFailed =>
      'Не удалось открыть страницу пожертвования. Повторите попытку.';

  @override
  String get donateSignInHint =>
      'Сначала войдите, чтобы пожертвования и квитанции сохранялись в приложении.';

  @override
  String get recentDonations => 'Недавние пожертвования';

  @override
  String get anonymousDonor => 'Аноним';

  @override
  String get loadingDonations => 'Загрузка пожертвований';

  @override
  String get myDonationsSignInTitle => 'Ваши пожертвования';

  @override
  String get myDonationsSignInMessage =>
      'Войдите, чтобы увидеть свои пожертвования и квитанции.';

  @override
  String get noDonationsTitle => 'Пожертвований пока нет';

  @override
  String get noDonationsMessage =>
      'Здесь появятся пожертвования, сделанные после входа в аккаунт, вместе с квитанциями.';

  @override
  String get donationReceipt => 'Квитанция';

  @override
  String get downloadReceipt => 'Скачать квитанцию';

  @override
  String get shipmentTitle => 'Отправление';

  @override
  String shippedOnDate(String date) {
    return 'Отправлено $date';
  }

  @override
  String trackingNumberLine(String number) {
    return 'Трек-номер: $number';
  }

  @override
  String get copyTrackingNumber => 'Скопировать трек-номер';

  @override
  String get trackingNumberCopied => 'Трек-номер скопирован.';

  @override
  String get trackShipment => 'Отследить посылку';

  @override
  String waybillLine(String waybill) {
    return 'Накладная: $waybill';
  }

  @override
  String get openWaybill => 'Открыть накладную';

  @override
  String get donationSeeCampaign => 'Открыть сбор';

  @override
  String get notifyCampaignUpdates => 'Новости сборов';

  @override
  String get pageOpenNow => 'Открыто';

  @override
  String get pageClosedDay => 'Закрыто';

  @override
  String get pageToday => 'Сегодня';

  @override
  String get pageDirections => 'Маршрут';

  @override
  String get pageWebsite => 'Сайт';

  @override
  String get countdownDays => 'Дн.';

  @override
  String get countdownHours => 'Час.';

  @override
  String get countdownMinutes => 'От';

  @override
  String get countdownSeconds => 'Сек.';

  @override
  String get socialWhatsappChannel => 'Канал в WhatsApp';

  @override
  String ratingOutOfFive(int count) {
    return '$count из 5 звёзд';
  }

  @override
  String slideOf(int index, int count) {
    return 'Слайд $index из $count';
  }

  @override
  String get privacyGroup => 'Конфиденциальность';

  @override
  String get shareUsageStatistics => 'Передавать статистику использования';

  @override
  String shareUsageNote(String app) {
    return 'Помогает $app понимать, как пользуются приложением: например, какие экраны и товары открывают. Ваше имя, телефон и эл. почта не передаются.';
  }

  @override
  String get shareLink => 'Поделиться';

  @override
  String get sendCrashReports => 'Отправлять отчёты о сбоях';

  @override
  String get sendCrashReportsHint =>
      'Если что-то идёт не так, приложение отправляет описание сбоя, свою версию и тип телефона, чтобы это исправили. Ваше имя, номер и введённый текст не передаются никогда.';

  @override
  String get downloadNeedsInternetVideo =>
      'Видео этого урока воспроизводится с видеосайта, поэтому нужен интернет. Его нельзя сохранить для просмотра офлайн.';

  @override
  String get downloadNeedsInternetPage =>
      'В этом уроке открывается веб-страница, поэтому нужен интернет. Его нельзя сохранить для просмотра офлайн.';

  @override
  String get downloadsOff =>
      'Сохранение уроков для просмотра офлайн в этом приложении недоступно.';

  @override
  String get downloadNotAvailable =>
      'Этот урок нельзя сохранить для просмотра офлайн.';

  @override
  String get downloadFailed => 'Загрузка не завершилась. Повторите попытку.';

  @override
  String get downloadWaitsForConnection => 'Ожидание подключения.';

  @override
  String downloadsSkipped(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other:
          '$count урока не сохранены: их видео воспроизводится с видеосайта, нужен интернет.',
      many:
          '$count уроков не сохранены: их видео воспроизводится с видеосайта, нужен интернет.',
      few:
          '$count урока не сохранены: их видео воспроизводится с видеосайта, нужен интернет.',
      one:
          '$count урок не сохранён: его видео воспроизводится с видеосайта, нужен интернет.',
    );
    return '$_temp0';
  }

  @override
  String downloadsExpired(int days) {
    return 'Сохранённые уроки удалены: приложение не могло проверить ваш доступ $days дн. Подключитесь к интернету и сохраните их снова.';
  }

  @override
  String get downloadsTurnedOff =>
      'Сохранённые уроки удалены: сохранять уроки в этом приложении больше нельзя.';

  @override
  String downloadsAccessEnded(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other:
          'Удалено $count сохранённого урока, потому что доступ к ним закончился.',
      many:
          'Удалены $count сохранённых уроков, потому что доступ к ним закончился.',
      few:
          'Удалены $count сохранённых урока, потому что доступ к ним закончился.',
      one:
          'Удалён $count сохранённый урок, потому что доступ к нему закончился.',
    );
    return '$_temp0';
  }

  @override
  String get downloadsNotificationRunning => 'Сохранение для офлайна';

  @override
  String get downloadsNotificationPaused => 'Загрузка приостановлена';

  @override
  String get downloadsNotificationDone => 'Доступно офлайн';

  @override
  String get downloadsNotificationDoneBody =>
      'Уроки готовы: их можно смотреть без интернета.';

  @override
  String get downloadsNotificationFailed => 'Не удалось скачать';

  @override
  String get downloads => 'Загрузки';

  @override
  String get downloadLesson => 'Сохранить для офлайна';

  @override
  String get downloadCourse => 'Сохранить курс для офлайна';

  @override
  String downloadSaving(int saved, int total) {
    return 'Сохранение для офлайна · $saved из $total';
  }

  @override
  String downloadSavingLesson(int percent) {
    return 'Сохранение для офлайна · $percent%';
  }

  @override
  String get downloadSaved => 'Доступно офлайн';

  @override
  String downloadCourseSaved(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count урока сохранены для офлайна',
      many: '$count уроков сохранены для офлайна',
      few: '$count урока сохранены для офлайна',
      one: '$count урок сохранён для офлайна',
    );
    return '$_temp0';
  }

  @override
  String get downloadQueued => 'Ожидает скачивания';

  @override
  String get downloadPaused => 'Пауза';

  @override
  String get downloadPause => 'Пауза';

  @override
  String get downloadResume => 'Продолжить';

  @override
  String get downloadRetry => 'Повторить';

  @override
  String get downloadCancel => 'Отменить загрузку';

  @override
  String get downloadDelete => 'Удалить с этого телефона';

  @override
  String get downloadsDeleteAll => 'Удалить все загрузки';

  @override
  String get downloadsDeleteAllConfirm =>
      'Удалить все сохранённые уроки с этого телефона? Их можно снова сохранить при наличии интернета.';

  @override
  String get downloadsDeleteCourseConfirm =>
      'Удалить сохранённые уроки этого курса с этого телефона?';

  @override
  String get delete => 'Удалить';

  @override
  String get downloadsStorage => 'Занято памяти';

  @override
  String get downloadsWifiOnly => 'Скачивать только по Wi-Fi';

  @override
  String get downloadsWifiOnlyHint =>
      'Экономит мобильный трафик: скачивание начнётся, когда будет Wi-Fi.';

  @override
  String get downloadsEmptyTitle => 'Загрузок пока нет';

  @override
  String get downloadsEmptyMessage =>
      'Сохраните урок или весь курс, чтобы смотреть и читать без интернета: нажмите «Сохранить для офлайна» в курсе или уроке.';

  @override
  String downloadsNote(int days) {
    return 'Сохранённые уроки хранятся в зашифрованном виде внутри приложения, а не в галерее или файлах. Они удаляются, когда заканчивается доступ к курсу или после $days дн. без подключения.';
  }

  @override
  String downloadsKeptFor(int days) {
    String _temp0 = intl.Intl.pluralLogic(
      days,
      locale: localeName,
      other: 'Хранятся ещё $days дня без подключения',
      many: 'Хранятся ещё $days дней без подключения',
      few: 'Хранятся ещё $days дня без подключения',
      one: 'Хранятся ещё $days день без подключения',
    );
    return '$_temp0';
  }

  @override
  String get downloadsUnsupported =>
      'Загрузки работают в приложении на телефоне.';

  @override
  String get downloadStarted =>
      'Сохраняем для офлайна. Приложением можно пользоваться.';

  @override
  String downloadCourseStarted(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Сохраняем $count урока для офлайна.',
      many: 'Сохраняем $count уроков для офлайна.',
      few: 'Сохраняем $count урока для офлайна.',
      one: 'Сохраняем $count урок для офлайна.',
      zero: 'Все доступные вам уроки уже сохранены.',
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
      'Отмечено пройденным. Отправим, когда появится интернет.';

  @override
  String get reviewCourse => 'Повторить курс';

  @override
  String courseCompletedOn(String date) {
    return 'Пройден $date';
  }

  @override
  String get courseCompletedTitle => 'Вы прошли этот курс';

  @override
  String get viewCertificate => 'Открыть сертификат';

  @override
  String get startCourseAgain => 'Пройти курс заново';

  @override
  String get startCourseAgainTitle => 'Пройти курс заново?';

  @override
  String get startCourseAgainMessage =>
      'Прогресс по курсу сбросится: пройденные уроки и места, где вы остановились в видео. Запись на курс сохранится, а начнёте вы с первого урока.';

  @override
  String get startCourseAgainConfirm => 'Начать заново';

  @override
  String completedCourseLabel(String title) {
    return '$title, пройдено';
  }

  @override
  String get screenProtected =>
      'Материал защищён. Во время записи или трансляции экрана он скрыт.';

  @override
  String get screenshotProtected =>
      'Материал защищён: делать скриншоты нельзя.';

  @override
  String get fileOpenFailed => 'Не удалось открыть этот файл.';

  @override
  String get fileInAppOnly => 'Этот файл нельзя показать здесь';

  @override
  String get fileInAppOnlyMessage =>
      'Файлы курса открываются только внутри приложения, которое показывает PDF, изображения и текст. Попросите преподавателя прислать этот файл в PDF.';

  @override
  String get fileInAppOnlyMessageApp =>
      'Этот файл открывается только внутри приложения, которое показывает PDF, изображения и текст. Попросите прислать его в PDF.';

  @override
  String pageOf(int page, int total) {
    return 'Страница $page из $total';
  }

  @override
  String get coursePasswordTitle => 'Этот курс защищён паролем';

  @override
  String get coursePasswordWebsite =>
      'Введите пароль на сайте. После того как вы присоединитесь к курсу там, он откроется и здесь.';

  @override
  String get coursePasswordInApp => 'Его нельзя открыть в приложении.';

  @override
  String get courseOpenOnWebsite => 'Открыть на сайте';

  @override
  String get membershipShowAtDoor => 'Покажите это на входе';

  @override
  String membershipQrLabel(String plan) {
    return 'QR-код вашего абонемента «$plan»';
  }

  @override
  String get reviewReplyTitle => 'Ответ академии';

  @override
  String get reviewHiddenNote => 'Скрыто академией. Видно только вам.';

  @override
  String get qnaHiddenNote => 'Скрыто академией. Видно только вам.';

  @override
  String get membershipFrozen => 'Заморожен';

  @override
  String membershipFrozenUntil(String date) {
    return 'Заморожен до $date';
  }

  @override
  String get membershipFrozenOpen => 'Заморожен до разморозки';

  @override
  String membershipFreezesOn(String date) {
    return 'Заморозка с $date';
  }

  @override
  String get membershipFrozenAtDoor =>
      'Ваш абонемент заморожен, поэтому по этому коду не пройти, пока заморозка не закончится.';

  @override
  String get tabChat => 'Чат';

  @override
  String get chatTitle => 'Чат';

  @override
  String get chatLoading => 'Загрузка чатов';

  @override
  String get chatEmptyTitle => 'Чатов пока нет';

  @override
  String get chatEmptyMessage => 'Здесь появятся ваши чаты.';

  @override
  String chatSignInTitle(String business) {
    return 'Чат с $business';
  }

  @override
  String get chatSignInMessage =>
      'Войдите, чтобы писать сообщения и получать ответы.';

  @override
  String get chatStart => 'Отправить сообщение';

  @override
  String get chatCourseGroup => 'Группа курса';

  @override
  String chatMemberCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count участника',
      many: '$count участников',
      few: '$count участника',
      one: '$count участник',
    );
    return '$_temp0';
  }

  @override
  String get chatNoMessagesTitle => 'Поздоровайтесь';

  @override
  String get chatNoMessagesMessage => 'Здесь появится ваша переписка.';

  @override
  String get chatLoadingMessages => 'Загрузка сообщений';

  @override
  String get chatOlder => 'Показать более ранние сообщения';

  @override
  String get chatAttach => 'Прикрепить';

  @override
  String get chatGallery => 'Фото или видео';

  @override
  String get chatTakePhoto => 'Сделать фото';

  @override
  String get chatRecordVideo => 'Снять видео';

  @override
  String get chatChooseFile => 'Файл';

  @override
  String get chatPhoto => 'Фото';

  @override
  String get chatVideo => 'Видео';

  @override
  String get chatVoice => 'Голосовое сообщение';

  @override
  String get chatFile => 'Файл';

  @override
  String get chatRecord => 'Записать голосовое сообщение';

  @override
  String chatRecording(String time) {
    return 'Запись $time';
  }

  @override
  String get chatStopAndSend => 'Отправить голосовое сообщение';

  @override
  String get chatMicDenied =>
      'Разрешите доступ к микрофону в настройках телефона, чтобы записывать голосовые сообщения.';

  @override
  String get chatSending => 'Отправка';

  @override
  String chatUploading(int percent) {
    return 'Отправка $percent%';
  }

  @override
  String get chatNotSent => 'Не отправлено. Нажмите, чтобы повторить.';

  @override
  String get chatDeleted => 'Это сообщение удалено.';

  @override
  String get chatDeleteMessage => 'Удалить сообщение';

  @override
  String get chatDeleteConfirm => 'Удалить это сообщение у всех?';

  @override
  String get chatReport => 'Пожаловаться';

  @override
  String get chatReportTitle => 'Почему вы жалуетесь на это сообщение?';

  @override
  String get chatReportSpam => 'Спам';

  @override
  String get chatReportAbuse => 'Оскорбления или травля';

  @override
  String get chatReportInappropriate => 'Неприемлемый контент';

  @override
  String get chatReportOther => 'Другое';

  @override
  String chatReported(String business) {
    return 'Спасибо. $business разберётся.';
  }

  @override
  String get chatMembers => 'Участники';

  @override
  String get chatBlock => 'Заблокировать';

  @override
  String get chatUnblock => 'Разблокировать';

  @override
  String chatBlockTitle(String name) {
    return 'Заблокировать $name?';
  }

  @override
  String chatBlockMessage(String name) {
    return 'Вы не будете видеть сообщения $name ни в одной группе. Этот человек об этом не узнает.';
  }

  @override
  String get chatBlocked => 'В блокировке';

  @override
  String get chatCantSend =>
      'Вы можете читать этот чат, но не можете в нём писать.';

  @override
  String get chatTooBig => 'Файл слишком большой для отправки.';

  @override
  String get chatStorageFull =>
      'Сейчас нельзя отправлять файлы. Можно отправить текст.';

  @override
  String get chatFileType =>
      'Этот тип файла отправить нельзя. Отправьте фото, видео или файл PDF, Word, Excel, PowerPoint или текстовый.';

  @override
  String get chatUnavailable => 'Чат сейчас недоступен.';

  @override
  String get chatUploadRefused =>
      'Не удалось отправить файл. Повторите попытку.';

  @override
  String get chatUploadExpired =>
      'Ссылка для отправки файла устарела. Повторите попытку.';

  @override
  String get chatPlayVoice => 'Прослушать голосовое сообщение';

  @override
  String get chatPauseVoice => 'Приостановить голосовое сообщение';

  @override
  String chatOpenFile(String name) {
    return 'Открыть $name';
  }

  @override
  String chatMessageFrom(String name, String text) {
    return '$name: $text';
  }

  @override
  String get chatMore => 'Больше';

  @override
  String chatBlockPerson(String name) {
    return 'Заблокировать $name';
  }

  @override
  String opensOn(String date) {
    return 'Откроется $date';
  }

  @override
  String accessUntil(String date) {
    return 'Доступ до $date';
  }

  @override
  String get siteMemberships => 'Мои подписки';

  @override
  String get siteMembershipsNoneTitle => 'Нет подписок';

  @override
  String get siteMembershipsNoneMessage =>
      'Здесь появятся абонементы и подписки, оформленные на нашем сайте.';

  @override
  String get siteMembershipsManaged =>
      'Управление подписками — на нашем сайте.';

  @override
  String get siteMembershipActive => 'Активен';

  @override
  String get siteMembershipOnHold => 'Приостановлена';

  @override
  String get siteMembershipCancelled => 'Отменена';

  @override
  String siteMembershipRenews(String date) {
    return 'Продление $date';
  }

  @override
  String siteMembershipEnds(String date) {
    return 'Закончится $date';
  }

  @override
  String siteMembershipCourses(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count курса',
      many: '$count курсов',
      few: '$count курса',
      one: '$count курс',
    );
    return '$_temp0';
  }

  @override
  String get courseMembershipTitle => 'Для подписчиков';

  @override
  String courseMembershipPlans(String plans) {
    return 'Этот курс входит в подписку на нашем сайте: $plans.';
  }

  @override
  String get courseMembershipAny =>
      'Этот курс входит в подписку на нашем сайте.';

  @override
  String get courseMembershipWebsite => 'Смотреть подписки на сайте';

  @override
  String get couponHave => 'Есть промокод?';

  @override
  String get couponCode => 'Промокод';

  @override
  String get couponApply => 'Применить';

  @override
  String get couponRemove => 'Убрать промокод';

  @override
  String couponApplied(String code) {
    return 'Промокод $code применён';
  }

  @override
  String couponAtCheckout(String code) {
    return '$code применяется при оформлении заказа.';
  }

  @override
  String couponNotApplied(String code) {
    return 'Промокод $code не действует.';
  }

  @override
  String get cartDiscount => 'Скидка';

  @override
  String get cartShipping => 'Доставка';

  @override
  String get cartTaxes => 'Налоги';

  @override
  String get cartTotal => 'Итого';

  @override
  String get plusShippingAtCheckout => 'Плюс доставка и налоги при оформлении.';

  @override
  String get notifyOrderUpdates => 'Статус заказов';

  @override
  String get requestReturn => 'Вернуть заказ';

  @override
  String get returnReasonTitle => 'Почему вы возвращаете заказ?';

  @override
  String get returnReasonDamaged => 'Пришёл повреждённым';

  @override
  String get returnReasonWrongItem => 'Прислали не то';

  @override
  String get returnReasonNotAsDescribed => 'Не соответствует описанию';

  @override
  String get returnReasonNoLongerNeeded => 'Больше не нужен';

  @override
  String get returnReasonOther => 'Другая причина';

  @override
  String get returnNote => 'Комментарий для магазина (необязательно)';

  @override
  String get returnNoteRequired => 'Расскажите магазину причину';

  @override
  String get sendReturnRequest => 'Отправить запрос';

  @override
  String get returnRequested => 'Возврат запрошен. Магазин ответит здесь.';

  @override
  String get returnStatusRequested => 'Запрошен возврат';

  @override
  String get returnStatusApproved => 'Возврат одобрен';

  @override
  String get returnStatusDeclined => 'В возврате отказано';

  @override
  String returnShopReply(String reply) {
    return 'Магазин: $reply';
  }

  @override
  String get myPoints => 'Мои баллы';

  @override
  String pointsBalance(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count балла',
      many: '$count баллов',
      few: '$count балла',
      one: '$count балл',
    );
    return '$_temp0';
  }

  @override
  String pointsWorth(String value) {
    return 'Скидка $value на следующие заказы';
  }

  @override
  String pointsRule(String spend, String value) {
    return 'Получайте 1 балл за каждые $spend, потраченные на товары. Один балл равен $value.';
  }

  @override
  String cartPointsFrom(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Баллы можно тратить, когда наберётся $count балла.',
      many: 'Баллы можно тратить, когда наберётся $count баллов.',
      few: 'Баллы можно тратить, когда наберётся $count балла.',
      one: 'Баллы можно тратить, когда наберётся $count балл.',
    );
    return '$_temp0';
  }

  @override
  String cartUsePoints(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Списать $count балла',
      many: 'Списать $count баллов',
      few: 'Списать $count балла',
      one: 'Списать $count балл',
    );
    return '$_temp0';
  }

  @override
  String cartPointsWorth(String value) {
    return 'Скидка $value на этот заказ';
  }

  @override
  String get cartPointsDiscount => 'Баллы';

  @override
  String get pointsHistory => 'История';

  @override
  String get pointsReasonEarned => 'Начислено';

  @override
  String get pointsReasonUsed => 'Списано';

  @override
  String get pointsReasonGivenBack => 'Возвращено';

  @override
  String get pointsReasonTakenBack => 'Отозвано';

  @override
  String get noPointsYet =>
      'Баллов пока нет. Они начисляются после выполнения заказов.';

  @override
  String orderPointsUsed(int count, String amount) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Списано $count балла: −$amount',
      many: 'Списано $count баллов: −$amount',
      few: 'Списано $count балла: −$amount',
      one: 'Списан $count балл: −$amount',
    );
    return '$_temp0';
  }

  @override
  String orderPointsEarned(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Начислено $count балла',
      many: 'Начислено $count баллов',
      few: 'Начислено $count балла',
      one: 'Начислен $count балл',
    );
    return '$_temp0';
  }

  @override
  String cartTaxIncluded(String amount, String tax) {
    return 'В том числе $tax: $amount';
  }

  @override
  String payOutsideDue(String total, String date, String number) {
    return 'Оплатите $total до $date, как указано ниже, и укажите при оплате номер заказа $number. Магазин подтвердит заказ, когда поступит оплата.';
  }

  @override
  String get pageFormSent => 'Отправлено. Спасибо.';

  @override
  String get pageFormSignIn => 'Войдите, чтобы отправить';

  @override
  String get pageFormRequired => 'Обязательное поле';

  @override
  String get pageFormInvalidEmail => 'Введите правильный адрес эл. почты';

  @override
  String get pageFormInvalidPhone => 'Введите правильный номер телефона';

  @override
  String get pageFormInvalidNumber => 'Введите число';

  @override
  String get pageFormChooseOne => 'Выберите один вариант';

  @override
  String storePricePerMonth(String price) {
    return '$price / мес.';
  }

  @override
  String storePricePerYear(String price) {
    return '$price / год';
  }

  @override
  String get storeSubscribe => 'Оформить подписку';

  @override
  String get storeMembershipSubscribe =>
      'Оформите подписку, чтобы открыть этот курс.';

  @override
  String storeSubscriptionTerms(String store) {
    return 'Оплата списывается с вашего аккаунта $store после подтверждения покупки. Подписка автоматически продлевается по той же цене каждый период, пока вы её не отмените. Управлять подпиской и отменить её можно в настройках аккаунта $store.';
  }

  @override
  String get storeManageSubscription => 'Управление подпиской';

  @override
  String get storeRestorePurchases => 'Восстановить покупки';

  @override
  String get storePurchasesGroup => 'Покупки';

  @override
  String get storeRestored => 'Покупки восстановлены.';

  @override
  String get storeRestoredNone =>
      'Для этого аккаунта нет покупок, которые можно восстановить.';

  @override
  String get storePending =>
      'Ожидаем оплату. Доступ откроется после завершения платежа.';

  @override
  String get storeMembershipActive => 'Ваш абонемент активен.';

  @override
  String get storeRetryLater =>
      'Покупка прошла. Подтвердить её сейчас не удалось, мы попробуем ещё раз автоматически.';

  @override
  String get storeInvalidReceipt =>
      'Эту покупку не удалось использовать. Если деньги списаны, свяжитесь с нами.';

  @override
  String get storePurchaseInUse =>
      'Эта покупка принадлежит другому аккаунту в приложении. Войдите в него, чтобы пользоваться ею.';

  @override
  String get storePurchaseEnded =>
      'Эта покупка закончилась или деньги за неё возвращены.';

  @override
  String get storePurchaseFailed => 'Покупка не прошла. Повторите попытку.';

  @override
  String get storeUnavailable =>
      'Покупки на этом устройстве сейчас недоступны.';

  @override
  String get headerSearch => 'Поиск';

  @override
  String get tabSend => 'Отправить';

  @override
  String get tabShipments => 'Мои посылки';

  @override
  String get tabCourier => 'Курьер';

  @override
  String get sendTitle => 'Отправить посылку';

  @override
  String get sendService => 'Услуга';

  @override
  String get sendPickup => 'Забор посылки';

  @override
  String get sendDropoff => 'Вручение';

  @override
  String get placeAddress => 'Адрес';

  @override
  String get placeDetails => 'Подъезд, этаж, ориентир (необязательно)';

  @override
  String get placeUseMyLocation => 'Моё местоположение';

  @override
  String get placePasteLink => 'Вставить ссылку с карты';

  @override
  String get placeOnMap => 'На карте';

  @override
  String get placeLocated => 'Место указано';

  @override
  String get placeNotLocated => 'Место пока не указано (необязательно)';

  @override
  String get placeLocationNeeded =>
      'Укажите это место через своё местоположение, ссылку или карту: цена зависит от расстояния.';

  @override
  String get placeRemoveLocation => 'Удалить';

  @override
  String get pasteLinkTitle => 'Вставить ссылку с карты';

  @override
  String get pasteLinkHint =>
      'Ссылка Google Maps или Apple Maps либо геопозиция, отправленная в WhatsApp';

  @override
  String get pasteLinkUse => 'Выбрать это место';

  @override
  String get pasteLinkFailed => 'Не удалось найти место по этой ссылке.';

  @override
  String get locateOff => 'Включите геолокацию в настройках телефона.';

  @override
  String get locateDenied =>
      'Разрешите приложению доступ к геопозиции в настройках телефона.';

  @override
  String get locateFailed =>
      'Не удалось определить, где вы. Повторите попытку или отметьте место на карте.';

  @override
  String get mapPickTitle => 'Переместите карту к нужному месту';

  @override
  String get mapPickConfirm => 'Выбрать это место';

  @override
  String get sendZone => 'Зона';

  @override
  String get sendRecipient => 'Получатель';

  @override
  String get recipientName => 'Название';

  @override
  String get recipientPhone => 'Номер телефона';

  @override
  String get sendParcelSection => 'Посылка';

  @override
  String get parcelSmall => 'Маленькая';

  @override
  String get parcelMedium => 'Средняя';

  @override
  String get parcelLarge => 'Большая';

  @override
  String get parcelDescription => 'Что внутри (необязательно)';

  @override
  String get sendNotes => 'Комментарий для курьера (необязательно)';

  @override
  String get sendPayment => 'Оплата';

  @override
  String get payCash => 'Наличными курьеру';

  @override
  String get payCard => 'Картой';

  @override
  String get sendPrice => 'Цена';

  @override
  String get sendPriceCalculating => 'Считаем…';

  @override
  String get sendPriceMissing => 'Введите оба адреса, чтобы увидеть цену.';

  @override
  String distanceKm(String km) {
    return '$km км';
  }

  @override
  String get sendButton => 'Отправить посылку';

  @override
  String get sendSignIn => 'Войдите, чтобы отправить';

  @override
  String get sendFillPlace => 'Введите адреса забора и вручения.';

  @override
  String get sendFillRecipient => 'Введите имя и номер телефона получателя.';

  @override
  String get sendSent => 'Отправлено. Сообщим, когда курьер выедет.';

  @override
  String get sendPaid => 'Оплачено. Посылка ждёт курьера.';

  @override
  String get loadingShipments => 'Загрузка отправлений';

  @override
  String get noShipmentsTitle => 'Отправлений пока нет';

  @override
  String get noShipmentsMessage =>
      'Здесь появятся ваши посылки со всеми этапами.';

  @override
  String get shipmentsSignInTitle => 'Ваши отправления';

  @override
  String get shipmentsSignInMessage =>
      'Войдите, чтобы отправлять посылки и отслеживать их.';

  @override
  String shipmentHeading(String reference) {
    return 'Отправление $reference';
  }

  @override
  String get shipmentAwaitingPayment => 'Ждёт оплаты';

  @override
  String get shipmentPending => 'Ждёт курьера';

  @override
  String get shipmentAssigned => 'Курьер едет за посылкой';

  @override
  String get shipmentPickedUp => 'Забрана';

  @override
  String get shipmentOnTheWay => 'В пути';

  @override
  String get shipmentDelivered => 'Доставлена';

  @override
  String get shipmentFailed => 'Не удалось доставить';

  @override
  String get shipmentCancelled => 'Отменено';

  @override
  String get shipmentCourier => 'Курьер';

  @override
  String get callCourier => 'Позвонить';

  @override
  String get shipmentWaitingCourier => 'Ищем курьера для вашей посылки.';

  @override
  String trackingCourierAt(String time) {
    return 'Где курьер · $time';
  }

  @override
  String get trackingOpenMap => 'Открыть на карте';

  @override
  String get trackingNoPosition =>
      'Вы увидите, где курьер, когда он поделится местоположением.';

  @override
  String get paymentPaid => 'Платные';

  @override
  String get paymentUnpaid => 'Ещё не оплачено';

  @override
  String get payNow => 'Оплатить';

  @override
  String get cancelShipment => 'Отменить отправление';

  @override
  String get cancelShipmentConfirm => 'Отменить это отправление?';

  @override
  String get cancelShipmentYes => 'Отменить';

  @override
  String get keepIt => 'Оставить';

  @override
  String get shipmentCancelledToast => 'Отменено.';

  @override
  String get shipmentStages => 'Этапы';

  @override
  String get directionsButton => 'Маршрут';

  @override
  String get courierTitle => 'Курьер';

  @override
  String get courierOnDuty => 'На смене';

  @override
  String get courierOffDutyHint =>
      'Вы не на смене: новые заказы не предлагаются.';

  @override
  String courierDeliveredToday(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Сегодня доставлено: $count',
      many: 'Сегодня доставлено: $count',
      few: 'Сегодня доставлено: $count',
      one: 'Сегодня доставлено: $count',
      zero: 'Сегодня пока без доставок',
    );
    return '$_temp0';
  }

  @override
  String get courierMyJobs => 'Мои задания';

  @override
  String get courierWaiting => 'Ожидают';

  @override
  String get courierDone => 'Готово';

  @override
  String get loadingJobs => 'Загрузка заданий';

  @override
  String get noJobsTitle => 'Здесь нет заданий';

  @override
  String get noJobsMessage =>
      'Новые задания появятся здесь, и вам придёт уведомление.';

  @override
  String get noWaitingTitle => 'Ожидающих заданий нет';

  @override
  String get noWaitingOffDuty =>
      'Выйдите на смену, чтобы увидеть ожидающие задания.';

  @override
  String get notCourierTitle => 'Для наших курьеров';

  @override
  String get notCourierMessage =>
      'Этот экран для курьеров компании. Попросите компанию добавить ваш номер.';

  @override
  String get customerView => 'Режим клиента';

  @override
  String get sharingLocation =>
      'Пока посылка в пути и этот экран открыт, клиент видит, где вы.';

  @override
  String jobTitle(String reference) {
    return 'Задание $reference';
  }

  @override
  String jobCollect(String amount) {
    return 'Получить $amount';
  }

  @override
  String jobCollectBanner(String amount) {
    return 'При вручении получите $amount наличными.';
  }

  @override
  String get jobPaidByCard => 'Оплачено картой: деньги брать не нужно.';

  @override
  String get jobPhonesAfterTaking =>
      'Номера появятся, когда вы возьмёте задание.';

  @override
  String callSender(String name) {
    return 'Позвонить $name';
  }

  @override
  String callRecipient(String name) {
    return 'Позвонить $name';
  }

  @override
  String get jobTake => 'Взять задание';

  @override
  String get jobTaken => 'Задание ваше. Поезжайте за посылкой.';

  @override
  String get jobUpdated => 'Сохранено. Клиент уведомлён.';

  @override
  String get deliveredDone => 'Доставлено. Отличная работа.';

  @override
  String get stepPickedUp => 'Посылка у меня';

  @override
  String get stepOnTheWay => 'Еду';

  @override
  String get stepDelivered => 'Доставлена';

  @override
  String get stepFailed => 'Не удалось доставить';

  @override
  String get stepReleased => 'Вернуть задание';

  @override
  String get releaseConfirm =>
      'Вернуть это задание? Его возьмёт другой курьер.';

  @override
  String get failReasonTitle => 'Почему не удалось доставить?';

  @override
  String get failReasonHint => 'Например: никто не открыл';

  @override
  String get failReasonSend => 'Отправить';

  @override
  String get courierMode => 'Режим курьера';

  @override
  String get tabRestaurants => 'Рестораны';

  @override
  String get tabFoodOrders => 'Мои заказы';

  @override
  String get tabRestaurantDesk => 'Ресторан';

  @override
  String get restaurantMode => 'Режим ресторана';

  @override
  String get restaurantsSearchHint => 'Поиск ресторанов и блюд';

  @override
  String get cuisineAll => 'Все';

  @override
  String get loadingRestaurants => 'Загрузка ресторанов';

  @override
  String get noRestaurantsTitle => 'Здесь пока нет ресторанов';

  @override
  String get noRestaurantsMessage =>
      'Попробуйте другой запрос или кухню или зайдите позже.';

  @override
  String get restaurantClosed => 'Закрыто';

  @override
  String restaurantOpensAt(String time) {
    return 'Откроется $time';
  }

  @override
  String get restaurantBusy => 'Много заказов';

  @override
  String get restaurantNoDelivery => 'Не доставляет к вам';

  @override
  String restaurantMinutes(int minutes) {
    return '$minutes мин';
  }

  @override
  String restaurantMinOrder(String amount) {
    return 'Мин. $amount';
  }

  @override
  String restaurantFee(String amount) {
    return 'Доставка $amount';
  }

  @override
  String get dishSoldOut => 'Закончилось';

  @override
  String get dishPopular => 'Популярное';

  @override
  String get dishNote => 'Комментарий для кухни (необязательно)';

  @override
  String get foodAdded => 'Добавлено в корзину.';

  @override
  String get cartReplaceTitle => 'Начать новую корзину?';

  @override
  String cartReplaceMessage(String restaurant) {
    return 'В корзине блюда из «$restaurant». Если добавить это, корзина очистится.';
  }

  @override
  String get cartReplaceYes => 'Новая корзина';

  @override
  String foodViewCart(int count) {
    return 'Корзина ($count)';
  }

  @override
  String get foodCartTitle => 'Ваш заказ';

  @override
  String get foodCartEmptyTitle => 'Ваша корзина пуста';

  @override
  String get foodCartEmptyMessage => 'Выберите ресторан и добавьте блюда.';

  @override
  String get foodDeliverTo => 'Доставить по адресу';

  @override
  String get foodSubtotal => 'Сумма товаров';

  @override
  String get foodDeliveryFee => 'Доставка';

  @override
  String get foodTotal => 'Итого';

  @override
  String get foodTotalMissing => 'Введите адрес, чтобы увидеть сумму.';

  @override
  String get foodYourPhone => 'Ваш номер телефона для курьера';

  @override
  String get foodPlaceOrder => 'Оформить заказ';

  @override
  String get foodSignInToOrder => 'Войдите, чтобы заказать';

  @override
  String get foodFillAddress => 'Введите адрес доставки.';

  @override
  String get foodFillPhone =>
      'Введите номер телефона, чтобы курьер мог позвонить.';

  @override
  String get foodOrderSent => 'Заказ отправлен в ресторан.';

  @override
  String get foodOrderPaid => 'Оплачено. Заказ отправлен в ресторан.';

  @override
  String foodEta(int minutes) {
    return 'Около $minutes мин';
  }

  @override
  String get foodAwaitingPayment => 'Ждёт оплаты';

  @override
  String get foodPlaced => 'Отправлен в ресторан';

  @override
  String get foodAccepted => 'Готовится';

  @override
  String get foodReady => 'Готов для курьера';

  @override
  String get foodPickedUp => 'Забран';

  @override
  String get foodOnTheWay => 'В пути';

  @override
  String get foodDelivered => 'Доставлен';

  @override
  String get foodRejected => 'Не принят';

  @override
  String get foodCancelled => 'Отменён';

  @override
  String get foodFailed => 'Не удалось доставить';

  @override
  String foodOrderHeading(String reference) {
    return 'Заказ $reference';
  }

  @override
  String foodReadyAt(String time) {
    return 'Будет готов около $time';
  }

  @override
  String get rejectClosing => 'Ресторан закрывается';

  @override
  String get rejectTooBusy => 'Сейчас слишком много заказов';

  @override
  String get rejectItemUnavailable => 'Чего-то нет в наличии';

  @override
  String get rejectOther => 'Другая причина';

  @override
  String get foodCancel => 'Отменить заказ';

  @override
  String get foodCancelConfirm => 'Отменить этот заказ?';

  @override
  String get foodCancelledToast => 'Заказ отменён.';

  @override
  String get foodCallRestaurant => 'Позвонить в ресторан';

  @override
  String get foodRestaurant => 'Ресторан';

  @override
  String get foodDishes => 'Блюда';

  @override
  String get foodWaitingRestaurant => 'Ждём, когда ресторан примет заказ.';

  @override
  String get foodRateTitle => 'Оцените заказ';

  @override
  String get rateRestaurant => 'Ресторан';

  @override
  String get rateCourier => 'Курьер';

  @override
  String get rateComment => 'Хотите что-то добавить? (необязательно)';

  @override
  String get rateSend => 'Отправить оценку';

  @override
  String get rateThanks => 'Спасибо за оценку.';

  @override
  String get ratePickStars => 'Поставьте ресторану звёзды.';

  @override
  String foodRated(int stars) {
    return 'Ваша оценка: $stars из 5.';
  }

  @override
  String rateStar(int stars) {
    return '$stars зв.';
  }

  @override
  String get loadingFoodOrders => 'Загрузка заказов';

  @override
  String get noFoodOrdersTitle => 'Заказов пока нет';

  @override
  String get noFoodOrdersMessage => 'Здесь появятся ваши заказы еды.';

  @override
  String get foodOrderFood => 'Заказать еду';

  @override
  String get foodOrdersSignInTitle => 'Войдите, чтобы увидеть заказы';

  @override
  String get foodOrdersSignInMessage =>
      'Здесь появятся ваши заказы и их статус.';

  @override
  String get deskNew => 'Новые';

  @override
  String get deskPreparing => 'Готовится';

  @override
  String get deskDone => 'Завершённые';

  @override
  String get deskAccepting => 'Принимаем заказы';

  @override
  String deskPausedUntil(String time) {
    return 'Пауза до $time';
  }

  @override
  String get deskClosedHours => 'Закрыто по графику';

  @override
  String deskToday(int count, String sales) {
    return 'Сегодня: заказов $count · $sales';
  }

  @override
  String get deskPause => 'Приостановить приём заказов';

  @override
  String get deskPauseFor => 'Приостановить приём заказов на';

  @override
  String get deskOpenAgain => 'Возобновить приём';

  @override
  String get notRestaurantTitle => 'Для наших ресторанов';

  @override
  String get notRestaurantMessage =>
      'Этот экран для сотрудников ресторанов, чьи заказы мы доставляем.';

  @override
  String get loadingRestaurantOrders => 'Загрузка заказов';

  @override
  String get noRestaurantOrdersTitle => 'Здесь нет заказов';

  @override
  String get noRestaurantOrdersMessage =>
      'Новые заказы появляются здесь по мере поступления.';

  @override
  String get deskAccept => 'Принять';

  @override
  String get deskAcceptTitle => 'Через сколько минут будет готов?';

  @override
  String get deskAccepted => 'Принято. Клиент уведомлён.';

  @override
  String get deskReject => 'Отклонить';

  @override
  String get deskRejectTitle => 'Почему вы не можете принять заказ?';

  @override
  String get deskRejectNote => 'Комментарий для клиента (необязательно)';

  @override
  String get deskRejected => 'Отклонено. Клиент уведомлён.';

  @override
  String get deskMarkReady => 'Готов для курьера';

  @override
  String get deskMarkedReady => 'Отмечен готовым.';

  @override
  String get deskCustomer => 'Клиент';

  @override
  String get tabRide => 'Поездка';

  @override
  String get tabMyRides => 'Мои поездки';

  @override
  String get tabDriver => 'Водитель';

  @override
  String get rideWhereTo => 'Куда едем?';

  @override
  String get ridePickup => 'Откуда';

  @override
  String get rideDropoff => 'Куда';

  @override
  String get rideMyLocation => 'Моё местоположение';

  @override
  String get rideWhen => 'Когда';

  @override
  String get rideNow => 'Сейчас';

  @override
  String get rideLater => 'Позже';

  @override
  String rideScheduledFor(String time) {
    return 'Подача в $time';
  }

  @override
  String get rideChooseCar => 'Выберите машину';

  @override
  String get rideSignInForFares => 'Войдите, чтобы увидеть цены.';

  @override
  String get rideFillPlaces =>
      'Укажите место посадки и высадки через своё местоположение, ссылку или карту.';

  @override
  String rideTrip(String km, int minutes) {
    return '$km км · около $minutes мин';
  }

  @override
  String get rideMeteredNote => 'Итоговую стоимость покажет счётчик';

  @override
  String rideSeats(int seats) {
    String _temp0 = intl.Intl.pluralLogic(
      seats,
      locale: localeName,
      other: '$seats места',
      many: '$seats мест',
      few: '$seats места',
      one: '$seats место',
    );
    return '$_temp0';
  }

  @override
  String ridePickupIn(int minutes) {
    return 'Через $minutes мин';
  }

  @override
  String get rideNoneNearby => 'Сейчас рядом нет машин';

  @override
  String rideDiscount(String amount) {
    return 'Промокод: скидка $amount';
  }

  @override
  String ridePreviousFee(String amount) {
    return 'Включает $amount за прошлую отменённую поездку';
  }

  @override
  String get ridePromoCode => 'Промокод (необязательно)';

  @override
  String get rideNotes => 'Комментарий водителю';

  @override
  String get rideCardAfter => 'Оплата картой после поездки.';

  @override
  String get rideRequest => 'Заказать поездку';

  @override
  String get rideBook => 'Забронировать поездку';

  @override
  String get rideScheduled => 'Забронирована';

  @override
  String get rideSearching => 'Ищем водителя';

  @override
  String get rideAccepted => 'Водитель едет к вам';

  @override
  String get rideArrived => 'Водитель на месте';

  @override
  String get rideInProgress => 'В пути';

  @override
  String get rideCompleted => 'Выполнен';

  @override
  String get rideCancelled => 'Отменён';

  @override
  String get rideNoDriver => 'Водитель не найден';

  @override
  String get rideSearchingHint => 'Спрашиваем ближайших водителей.';

  @override
  String get rideArrivedHint => 'Водитель ждёт вас на месте посадки.';

  @override
  String get rideNoDriverHint =>
      'Никто из водителей не взял заказ. Повторите через несколько минут.';

  @override
  String get rideTryAgain => 'Повторить';

  @override
  String rideHeading(String reference) {
    return 'Поездка $reference';
  }

  @override
  String get ridePin => 'Ваш код';

  @override
  String get ridePinHint =>
      'Назовите этот код водителю, когда сядете в машину.';

  @override
  String get rideCall => 'Позвонить';

  @override
  String rideDriverSeen(String time) {
    return 'Где был водитель в $time';
  }

  @override
  String get rideShare => 'Поделиться поездкой';

  @override
  String rideShareText(String url) {
    return 'Следите за моей поездкой: $url';
  }

  @override
  String get rideSos => 'Экстренный вызов';

  @override
  String get rideSosTitle => 'Экстренный вызов';

  @override
  String rideSosMessage(String number) {
    return 'Позвонить по номеру $number? Только в экстренном случае.';
  }

  @override
  String get rideSosCall => 'Позвонить';

  @override
  String get rideCancel => 'Отменить поездку';

  @override
  String get rideCancelConfirm => 'Почему вы отменяете?';

  @override
  String rideCancelFeeNote(String fee, int minutes) {
    return 'Отмена позже чем через $minutes мин после того, как водитель принял заказ, стоит $fee: сумма добавится к следующей поездке.';
  }

  @override
  String get rideReasonChangedPlans => 'Планы изменились';

  @override
  String get rideReasonDriverLate => 'Водитель слишком долго едет';

  @override
  String get rideReasonDriverAsked => 'Водитель попросил отменить';

  @override
  String get rideReasonWrongPlace => 'Неверное место посадки';

  @override
  String get rideReasonOther => 'Другое';

  @override
  String get rideCancelledToast => 'Поездка отменена.';

  @override
  String rideCancelledFee(String fee) {
    return 'Поездка отменена. $fee добавится к следующей поездке.';
  }

  @override
  String get rideCancelledByYou => 'Отменена вами';

  @override
  String get rideCancelledByCompany => 'Отменена компанией';

  @override
  String rideFeeCharged(String fee) {
    return 'Сбор: $fee';
  }

  @override
  String get rideFare => 'Стоимость';

  @override
  String get rideFareEstimate => 'Примерная стоимость';

  @override
  String get ridePaid => 'Оплачено. Спасибо.';

  @override
  String get rideRateTitle => 'Как вам водитель?';

  @override
  String rideRated(int stars) {
    return 'Ваша оценка водителю: $stars из 5.';
  }

  @override
  String get myRidesSignInTitle => 'Войдите, чтобы увидеть поездки';

  @override
  String get myRidesSignInMessage => 'Здесь появятся ваши поездки и чеки.';

  @override
  String get loadingRides => 'Загрузка поездок';

  @override
  String get noRidesTitle => 'Поездок пока нет';

  @override
  String get noRidesMessage => 'Куда хотите поехать?';

  @override
  String get driverTitle => 'Водитель';

  @override
  String get riderView => 'Режим пассажира';

  @override
  String get driverMode => 'Режим водителя';

  @override
  String get notDriverTitle => 'Для наших водителей';

  @override
  String get notDriverMessage =>
      'Этот экран для водителей компании. Попросите компанию добавить ваш номер.';

  @override
  String get driverOnline => 'Онлайн';

  @override
  String get driverOfflineHint => 'Выйдите на линию, чтобы получать заказы.';

  @override
  String driverToday(int rides, String earned) {
    String _temp0 = intl.Intl.pluralLogic(
      rides,
      locale: localeName,
      other: 'Сегодня $rides поездки · $earned',
      many: 'Сегодня $rides поездок · $earned',
      few: 'Сегодня $rides поездки · $earned',
      one: 'Сегодня $rides поездка · $earned',
      zero: 'Сегодня пока без поездок',
    );
    return '$_temp0';
  }

  @override
  String get driverWaiting =>
      'Ждём заказ. Не закрывайте этот экран: пока вы на линии, ваше местоположение передаётся.';

  @override
  String get driverSharing =>
      'Пока вы на линии и этот экран открыт, ваше местоположение видят компания и пассажир.';

  @override
  String get driverOffer => 'Новый заказ';

  @override
  String driverSecondsLeft(int seconds) {
    return '$seconds с';
  }

  @override
  String driverPickupKm(String km) {
    return '$km км до пассажира';
  }

  @override
  String get driverAccept => 'Принять';

  @override
  String get driverDecline => 'Отклонить';

  @override
  String get driverOpenRide => 'Открыть текущую поездку';

  @override
  String get driverCurrent => 'Текущие';

  @override
  String get driverDone => 'Завершённые';

  @override
  String get driverEarnings => 'Заработок';

  @override
  String get driverNoRides => 'Здесь нет поездок';

  @override
  String get driverNoRidesMessage => 'Здесь появятся ваши заказы.';

  @override
  String get earningsToday => 'Сегодня';

  @override
  String get earningsWeek => 'Эта неделя';

  @override
  String get earningsMonth => 'Этот месяц';

  @override
  String get earningsRides => 'Поездки';

  @override
  String get earningsFares => 'Стоимость поездок';

  @override
  String get earningsCash => 'Получено наличными';

  @override
  String get earningsCompany => 'Доля компании';

  @override
  String get earningsEarned => 'Ваш заработок';

  @override
  String earningsRidesCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count поездки',
      many: '$count поездок',
      few: '$count поездки',
      one: '$count поездка',
    );
    return '$_temp0';
  }

  @override
  String get driverArrived => 'Я на месте';

  @override
  String get driverStart => 'Начать поездку';

  @override
  String get driverEnd => 'Завершить поездку';

  @override
  String driverWaitingSince(String time) {
    return 'Ожидание с $time';
  }

  @override
  String driverCollect(String amount) {
    return 'Возьмите $amount наличными.';
  }

  @override
  String get driverCardRide => 'Пассажир платит картой в приложении.';

  @override
  String get driverRider => 'Пассажир';

  @override
  String get driverPinTitle => 'Код пассажира';

  @override
  String get driverPinHint =>
      'Спросите у пассажира 4-значный код из приложения.';

  @override
  String get driverCancelTitle => 'Отменить эту поездку?';

  @override
  String driverNoShowAfter(int minutes) {
    return 'Если пассажир не выходит, отменить можно через $minutes мин после прибытия. Иначе заказ перейдёт другому водителю.';
  }

  @override
  String get driverCancelNoShowHint =>
      'Пассажир не вышел: с него взимается сбор компании за отмену.';

  @override
  String get driverCantMakeIt => 'Не смогу приехать';

  @override
  String get driverNoShow => 'Пассажир не вышел';

  @override
  String get ridePayCash => 'Наличными водителю';

  @override
  String get teachersTitle => 'Преподаватели';

  @override
  String get teachersSearch => 'Преподаватель или предмет';

  @override
  String get teachersEmpty => 'Здесь пока нет преподавателей';

  @override
  String get teachersAllSubjects => 'Все';

  @override
  String get teacherFeatured => 'Рекомендуем';

  @override
  String teacherCourseCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count курса',
      many: '$count курсов',
      few: '$count курса',
      one: '$count курс',
      zero: 'Курсов пока нет',
    );
    return '$_temp0';
  }

  @override
  String teacherStudentCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count ученика',
      many: '$count учеников',
      few: '$count ученика',
      one: '$count ученик',
    );
    return '$_temp0';
  }

  @override
  String teacherFollowerCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count подписчика',
      many: '$count подписчиков',
      few: '$count подписчика',
      one: '$count подписчик',
    );
    return '$_temp0';
  }

  @override
  String get teacherFollow => 'Подписаться';

  @override
  String get teacherFollowing => 'Вы подписаны';

  @override
  String teacherFollowed(String name) {
    return 'Мы сообщим, когда $name опубликует новый курс.';
  }

  @override
  String teacherCoursesTitle(String name) {
    return 'Курсы: $name';
  }

  @override
  String teacherRate(String name) {
    return 'Оценить: $name';
  }

  @override
  String get teacherRateHint =>
      'Запишитесь на один из курсов этого преподавателя, чтобы поставить оценку.';

  @override
  String teacherRated(String name) {
    return 'Спасибо за оценку преподавателя $name!';
  }

  @override
  String get teacherYourRating => 'Ваша оценка';

  @override
  String get teachersSeeAll => 'Все преподаватели';

  @override
  String get teachHere => 'Преподавать у нас';

  @override
  String get teachIntro =>
      'Расскажите академии о себе и о том, что хотите преподавать. Ответ появится здесь.';

  @override
  String get teachName => 'Ваше имя';

  @override
  String get teachBio => 'О себе';

  @override
  String get teachBioHint => 'Ваш опыт и что вы хотели бы преподавать';

  @override
  String get teachSubjects => 'Предметы';

  @override
  String get teachSubjectsHint =>
      'Через запятую, например: арабский, грамматика';

  @override
  String get teachSend => 'Отправить заявку';

  @override
  String get teachPending => 'Заявка отправлена. Академия ответит здесь.';

  @override
  String get teachApproved =>
      'Вы преподаватель академии. Откройте вкладку «Преподаватель».';

  @override
  String get teachDeclined => 'Академия отклонила вашу заявку.';

  @override
  String teachNote(String note) {
    return 'Комментарий академии: $note';
  }

  @override
  String get teachApplyAgain => 'Подать снова';

  @override
  String get tabTeacher => 'Преподаватель';

  @override
  String teacherShare(String percent) {
    return 'Ваша доля: $percent%';
  }

  @override
  String get teacherTabCourses => 'Курсы';

  @override
  String get teacherTabQuestions => 'Вопросы';

  @override
  String get teacherTabEarnings => 'Заработок';

  @override
  String get teacherNewCourse => 'Новый курс';

  @override
  String get teacherNoCourses =>
      'Создайте первый курс, добавьте уроки и отправьте на проверку в академию.';

  @override
  String get stageDraft => 'Черновик';

  @override
  String get stageInReview => 'На проверке';

  @override
  String get stageReturned => 'Нужны правки';

  @override
  String get stagePublished => 'Опубликован';

  @override
  String get stageHidden => 'Скрыт';

  @override
  String get courseFieldTitle => 'Название';

  @override
  String get courseFieldDescription => 'Описание';

  @override
  String courseFieldPrice(String currency) {
    return 'Цена ($currency)';
  }

  @override
  String get courseFieldPriceHint => '0 — бесплатный курс';

  @override
  String get courseFieldLevel => 'Уровень';

  @override
  String get levelBeginner => 'Начальный';

  @override
  String get levelIntermediate => 'Средний';

  @override
  String get levelAdvanced => 'Продвинутый';

  @override
  String get courseFieldCategory => 'Категория';

  @override
  String get courseNoCategory => 'Нет';

  @override
  String get courseCreate => 'Создать курс';

  @override
  String get courseSave => 'Сохранить';

  @override
  String get courseEditDetails => 'Изменить данные';

  @override
  String get courseAddSection => 'Добавить раздел';

  @override
  String get courseSectionTitle => 'Название раздела';

  @override
  String get courseAddLesson => 'Добавить урок';

  @override
  String get lessonFieldTitle => 'Название урока';

  @override
  String get lessonFieldText => 'Текст (необязательно)';

  @override
  String get lessonFieldVideo => 'Адрес видео (YouTube, Vimeo или ссылка)';

  @override
  String get lessonPickFile => 'Загрузить видео или PDF';

  @override
  String lessonUploading(int percent) {
    return 'Загрузка… $percent%';
  }

  @override
  String get lessonFieldMinutes => 'Длительность в минутах (необязательно)';

  @override
  String get lessonFieldPreview =>
      'Бесплатный просмотр: открыт до записи на курс';

  @override
  String get lessonNeedsContent => 'Добавьте видео, PDF или текст.';

  @override
  String get lessonFileTooBig => 'Файл слишком большой.';

  @override
  String get lessonFileType => 'Выберите видео MP4, MOV, WebM или PDF.';

  @override
  String get lessonKindVideo => 'Видео';

  @override
  String get lessonKindPdf => 'PDF';

  @override
  String get lessonKindText => 'Текст';

  @override
  String get lessonRemove => 'Удалить урок';

  @override
  String get courseSendForReview => 'Отправить на проверку';

  @override
  String get courseSentForReview =>
      'Отправлено. Академия опубликует курс или напишет, что исправить.';

  @override
  String get courseInReviewNote => 'Академия проверяет этот курс.';

  @override
  String get coursePublishedNote =>
      'Ученики видят этот курс. Новые уроки публикуются сразу.';

  @override
  String get teacherNoQuestions => 'Вопросов от учеников пока нет.';

  @override
  String get questionWaiting => 'Ждут ответа';

  @override
  String get questionAnswered => 'С ответом';

  @override
  String get periodLastMonth => 'Прошлый месяц';

  @override
  String get periodYear => 'Этот год';

  @override
  String teacherSold(int count, String amount) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Продано: $count · $amount',
      many: 'Продано: $count · $amount',
      few: 'Продано: $count · $amount',
      one: 'Продано: $count · $amount',
      zero: 'Продаж нет',
    );
    return '$_temp0';
  }

  @override
  String teacherRefunds(String amount) {
    return 'Возвраты: $amount';
  }

  @override
  String get teacherEarned => 'Ваша доля';

  @override
  String get teacherPaidBy =>
      'Продажи на странице оплаты академии за вычетом возвратов. Академия выплачивает вам деньги.';

  @override
  String get teacherEditProfile => 'Изменить профиль';

  @override
  String get teacherProfileSaved => 'Сохранено.';

  @override
  String get tabSchool => 'Школа';

  @override
  String get tabClassroom => 'Класс';

  @override
  String get schoolSignInTitle => 'Войдите, чтобы увидеть свою школу';

  @override
  String get schoolSignInMessage =>
      'Используйте номер телефона, который вы дали школе. Родители видят каждого своего ребёнка.';

  @override
  String get schoolNotMemberTitle => 'Этого номера нет в списке школы';

  @override
  String get schoolNotMemberMessage =>
      'Попросите школу добавить номер, с которым вы вошли, и откройте вкладку снова.';

  @override
  String get schoolNoStudents => 'Учеников пока нет';

  @override
  String get schoolNoStudentsMessage =>
      'Попросите школу привязать ваших детей к вашему номеру.';

  @override
  String get schoolForWorkersTitle => 'Эта вкладка для учеников и родителей';

  @override
  String get schoolForStaffMessage =>
      'Всё для работы — во вкладке «Персонал»: отметки о приходе и уходе, отпуск, новости для сотрудников, календарь и библиотека.';

  @override
  String get schoolForTeachersMessage =>
      'Всё для работы — во вкладке «Класс»: ваши классы, отметки о приходе и уходе, календарь и экзамены.';

  @override
  String get schoolOpenStaff => 'Открыть «Персонал»';

  @override
  String get schoolOpenClassroom => 'Открыть «Класс»';

  @override
  String get schoolToday => 'Сегодня';

  @override
  String schoolTodayDay(String day) {
    return 'Сегодня, $day';
  }

  @override
  String get schoolNoLessonsToday => 'Сегодня уроков нет.';

  @override
  String get schoolEverything => 'Ваша школа';

  @override
  String get schoolHomework => 'Домашние задания';

  @override
  String get schoolGrades => 'Оценки';

  @override
  String get schoolAttendance => 'Посещаемость';

  @override
  String get schoolTimetable => 'Расписание';

  @override
  String get schoolFees => 'Оплата учёбы';

  @override
  String get schoolNews => 'Новости школы';

  @override
  String get schoolNoNews => 'Новостей пока нет.';

  @override
  String schoolRoom(String room) {
    return 'Кабинет $room';
  }

  @override
  String get schoolNoTimetable => 'Расписания пока нет';

  @override
  String get schoolNoTimetableMessage =>
      'Школа добавит уроки на неделю, и они появятся здесь.';

  @override
  String feesDue(String amount) {
    return 'К оплате: $amount';
  }

  @override
  String get homeworkDue => 'Задано';

  @override
  String get homeworkDone => 'Сделано';

  @override
  String get homeworkNoneDue => 'Заданий нет. Отлично!';

  @override
  String get homeworkNoneDone => 'Здесь пока нет домашних заданий.';

  @override
  String homeworkDueOn(String date) {
    return 'Сдать до $date';
  }

  @override
  String get homeworkHandedIn => 'Сдано';

  @override
  String get homeworkLate => 'Сдано с опозданием';

  @override
  String get homeworkYourWork => 'Сданная работа';

  @override
  String get homeworkMark => 'Оценка';

  @override
  String get homeworkAnswer => 'Ваш ответ';

  @override
  String get homeworkAddPhoto => 'Сделать фото';

  @override
  String get homeworkAddFile => 'Добавить PDF или изображение';

  @override
  String get homeworkRemoveFile => 'Убрать файл';

  @override
  String get homeworkFileType => 'Отправьте фото (JPEG, PNG или WebP) или PDF.';

  @override
  String get homeworkFileTooBig =>
      'Файл слишком большой: фото до 20 МБ, PDF до 200 МБ.';

  @override
  String get homeworkNeedsSomething =>
      'Напишите ответ или добавьте фото или PDF.';

  @override
  String get homeworkSend => 'Сдать';

  @override
  String get homeworkSendAgain => 'Сдать ещё раз';

  @override
  String get homeworkSent => 'Сдано. Преподаватель это видит.';

  @override
  String get gradesNone => 'Оценок пока нет';

  @override
  String get gradesNoneMessage =>
      'Здесь появятся баллы, когда преподаватели их выставят.';

  @override
  String get gradesComing => 'Скоро';

  @override
  String get assessmentExam => 'Экзамен';

  @override
  String get assessmentQuiz => 'Тест';

  @override
  String get assessmentAssignment => 'Задание';

  @override
  String attendanceSince(String date) {
    return 'С $date';
  }

  @override
  String get attendanceNone => 'Ни пропусков, ни опозданий. Так держать!';

  @override
  String get attendancePresent => 'Присутствует';

  @override
  String get attendanceAbsent => 'Отсутствует';

  @override
  String get attendanceLate => 'Опоздание';

  @override
  String get attendanceExcused => 'Уважительная причина';

  @override
  String get feesNone => 'Платежей нет';

  @override
  String get feesNoneMessage =>
      'Здесь появятся платежи, добавленные школой, и квитанция за каждую оплату.';

  @override
  String get feesStillDue => 'Осталось оплатить';

  @override
  String get feesPayAtSchool =>
      'Оплатите в школе: платёж появится здесь вместе с квитанцией.';

  @override
  String get feeDue => 'К оплате';

  @override
  String feeDueOn(String date) {
    return 'Оплатить до $date';
  }

  @override
  String get feePaid => 'Платные';

  @override
  String feePaidOn(String date) {
    return 'Оплачено $date';
  }

  @override
  String feePay(String amount) {
    return 'Оплатить $amount';
  }

  @override
  String get feePaidThanks => 'Оплачено. Квитанция здесь.';

  @override
  String get feeReceipt => 'Квитанция';

  @override
  String get classroomNotTeacher => 'Для преподавателей школы';

  @override
  String get classroomNotTeacherMessage =>
      'Школа добавляет номера преподавателей: они входят с ними, и их классы появляются здесь.';

  @override
  String get classroomClasses => 'Ваши классы';

  @override
  String get classroomNoClasses =>
      'Классов пока нет: школа ещё не добавила вас в расписание.';

  @override
  String get classroomYourClass => 'Ваш класс';

  @override
  String classroomStudents(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count ученика',
      many: '$count учеников',
      few: '$count ученика',
      one: '$count ученик',
    );
    return '$_temp0';
  }

  @override
  String get classroomTakeAttendance => 'Посещаемость';

  @override
  String get classroomWrite => 'Написать классу';

  @override
  String classroomWriteTo(String name) {
    return 'Написать: $name';
  }

  @override
  String get classroomAssessments => 'Экзамены и баллы';

  @override
  String get classroomGiveHomework => 'Задать домашнее задание';

  @override
  String get classroomNoHomework => 'Домашних заданий пока не задано.';

  @override
  String get classroomNewAssessment => 'Новый экзамен или тест';

  @override
  String get classroomNoAssessments => 'Экзаменов и тестов пока нет.';

  @override
  String classroomHandedIn(int done, int total, int marked) {
    return 'Сдано: $done из $total · проверено: $marked';
  }

  @override
  String classroomScored(int count, String max) {
    return 'Оценено: $count · максимум $max';
  }

  @override
  String classroomOutOf(String max) {
    return 'из $max';
  }

  @override
  String get classroomSubject => 'Предмет';

  @override
  String get classroomTitle => 'Название';

  @override
  String get classroomInstructions => 'Инструкции (необязательно)';

  @override
  String get classroomDue => 'Срок сдачи';

  @override
  String get classroomDate => 'Дата';

  @override
  String get classroomChooseDay => 'Выбрать';

  @override
  String get classroomFullMark => 'Максимальный балл';

  @override
  String get classroomGive => 'Задать';

  @override
  String get classroomAdd => 'Добавить';

  @override
  String get classroomHomeworkMissing =>
      'Выберите предмет, напишите название и укажите срок сдачи.';

  @override
  String get classroomHomeworkGiven => 'Задано. Класс и родители уведомлены.';

  @override
  String get classroomAssessmentMissing =>
      'Выберите предмет, напишите название, максимальный балл и дату.';

  @override
  String get classroomMessage => 'Сообщение';

  @override
  String get classroomMessageMissing => 'Напишите заголовок и сообщение.';

  @override
  String get classroomMessageSent => 'Отправлено классу и родителям.';

  @override
  String classroomAttendanceOf(String name) {
    return 'Посещаемость: $name';
  }

  @override
  String get classroomNotTaken =>
      'Ещё не отмечена: все присутствуют, пока вы не измените.';

  @override
  String get classroomNoStudents => 'В этом классе пока нет учеников.';

  @override
  String get classroomSaveAttendance => 'Сохранить посещаемость';

  @override
  String get classroomAttendanceSaved =>
      'Сохранено. Родители отсутствующих и опоздавших уведомлены.';

  @override
  String get classroomNotHandedIn => 'Не сдано';

  @override
  String get classroomMarkHint => 'Например: 9/10, А или «Отлично»';

  @override
  String get classroomFeedback => 'Отзыв (необязательно)';

  @override
  String get classroomMarkMissing => 'Поставьте оценку.';

  @override
  String get classroomSaveScores => 'Сохранить баллы';

  @override
  String get classroomScoresSaved =>
      'Сохранено. Ученики и родители узнали о новых баллах.';

  @override
  String classroomScoreRange(String max) {
    return 'Балл — от 0 до $max.';
  }

  @override
  String taxiNearby(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count такси рядом',
      many: '$count такси рядом',
      few: '$count такси рядом',
      one: '$count такси рядом',
      zero: 'Рядом нет свободных такси',
    );
    return '$_temp0';
  }

  @override
  String taxiNearest(int minutes) {
    return 'ближайшее в $minutes мин';
  }

  @override
  String get taxiWhereFrom => 'Откуда?';

  @override
  String taxiFrom(String place) {
    return 'Откуда: $place';
  }

  @override
  String taxiTo(String place) {
    return 'Куда: $place';
  }

  @override
  String taxiRequestType(String type) {
    return 'Заказать: $type';
  }

  @override
  String taxiArrivingIn(int minutes) {
    return 'Будет через $minutes мин';
  }

  @override
  String get taxiLive => 'Прямо сейчас';

  @override
  String get taxiAvailable => 'Принимаю заказы';

  @override
  String get taxiSearchHint => 'Поиск места';

  @override
  String get taxiSearchNone => 'Ничего не найдено. Попробуйте другой запрос.';

  @override
  String get taxiChooseOnMap => 'Выбрать на карте';

  @override
  String get taxiOnMap => 'Отмечено на карте';

  @override
  String get taxiPlaceFailed =>
      'Это место нельзя использовать. Выберите другое.';

  @override
  String get assignmentTitle => 'Задание';

  @override
  String assignmentOutOf(int points) {
    return 'Из $points баллов';
  }

  @override
  String assignmentPassScore(int points) {
    return 'Проходной балл: $points';
  }

  @override
  String get assignmentWaiting => 'Сдано. Ждём оценки преподавателя.';

  @override
  String get assignmentReturned =>
      'Преподаватель вернул работу. Исправьте и сдайте снова.';

  @override
  String assignmentGraded(int score, int max) {
    return 'Оценка: $score из $max';
  }

  @override
  String get assignmentBelowPass => 'Ниже проходного балла.';

  @override
  String get assignmentFeedback => 'Комментарий преподавателя';

  @override
  String get liveClass => 'Онлайн-занятие';

  @override
  String get liveClasses => 'Онлайн-занятия';

  @override
  String get liveUpcoming => 'Скоро';

  @override
  String get livePast => 'Прошедшие';

  @override
  String get liveNow => 'Сейчас идёт';

  @override
  String get liveEnded => 'Это онлайн-занятие закончилось.';

  @override
  String get liveJoin => 'Подключиться к занятию';

  @override
  String get liveJoinSoon => 'Подключиться можно за 15 минут до начала.';

  @override
  String get liveStartsSoon => 'Скоро начнётся. Можно подключаться.';

  @override
  String get liveRecording => 'Смотреть запись';

  @override
  String get liveNone => 'Ближайших онлайн-занятий нет.';

  @override
  String get liveNonePast => 'Прошедших онлайн-занятий пока нет.';

  @override
  String get lockedPreviousNotDone =>
      'Сначала пройдите то, что идёт раньше в курсе.';

  @override
  String get lockedAccessEnded => 'Ваш доступ к этому курсу закончился.';

  @override
  String get afterPrevious => 'После предыдущего';

  @override
  String get shortAnswerHint => 'Напишите ответ';

  @override
  String get quizReviewTitle => 'Ваши ответы';

  @override
  String quizReviewYours(String answer) {
    return 'Ваш ответ: $answer';
  }

  @override
  String quizReviewRight(String answer) {
    return 'Правильный ответ: $answer';
  }

  @override
  String get quizReviewNone => 'Нет ответа';

  @override
  String get quizReviewCorrect => 'Верно';

  @override
  String get quizReviewWrong => 'Неверно';

  @override
  String get mapNotShown => 'Карта недоступна';

  @override
  String get placesHome => 'Дом';

  @override
  String get placesWork => 'Работа';

  @override
  String get placesAddHome => 'Добавить дом';

  @override
  String get placesAddWork => 'Добавить работу';

  @override
  String get placesSetHome => 'Указать дом';

  @override
  String get placesSetWork => 'Указать работу';

  @override
  String get placesRecent => 'Недавние';

  @override
  String get placesNoSearch =>
      'Выберите сохранённое место, своё местоположение или ссылку с карты.';

  @override
  String get placeFromLink => 'По ссылке с карты';

  @override
  String get rideAdjustPickup => 'Уточнить место посадки на карте';

  @override
  String get rideConfirmPickup => 'Подтвердить место посадки';

  @override
  String get rideMovePin => 'Переместите карту к месту посадки';

  @override
  String rideCarsNearby(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count машины рядом',
      many: '$count машин рядом',
      few: '$count машины рядом',
      one: '$count машина рядом',
      zero: 'Рядом нет свободных машин',
    );
    return '$_temp0';
  }

  @override
  String taxiDropoffIn(int minutes) {
    return 'На месте высадки через $minutes мин';
  }

  @override
  String get rideReceipt => 'Квитанция';

  @override
  String get navigateWith => 'Навигация через';

  @override
  String get navigateButton => 'Маршрут';

  @override
  String get navigateToPickup => 'Ехать к пассажиру';

  @override
  String get navigateToDropoff => 'Ехать к месту высадки';

  @override
  String trackingOnTheWayFrom(String place) {
    return 'Едет к вам от $place';
  }

  @override
  String trackingArrivesIn(int minutes) {
    return 'Приедет примерно через $minutes мин';
  }

  @override
  String get certificatePdf => 'Скачать PDF';

  @override
  String get certificateShare => 'Поделиться сертификатом';

  @override
  String certificateShareText(String course, String url) {
    return 'Мой сертификат по курсу «$course»: $url';
  }

  @override
  String cohortStarts(String cohort, String date) {
    return '$cohort · начало $date';
  }

  @override
  String get teacherTabGrading => 'Проверка работ';

  @override
  String get gradingToGrade => 'Ждут проверки';

  @override
  String get gradingGraded => 'Проверенные';

  @override
  String get gradingNone => 'Проверять нечего. Отлично!';

  @override
  String get gradingNoneGraded => 'Пока ничего не проверено.';

  @override
  String get gradingSentBackLabel => 'Возвращено';

  @override
  String gradingScore(int max) {
    return 'Оценка (из $max)';
  }

  @override
  String get gradingNote => 'Комментарий ученику';

  @override
  String get gradingSave => 'Сохранить оценку';

  @override
  String get gradingSendBack => 'Вернуть на доработку';

  @override
  String get gradingSaved => 'Оценено. Ученик видит оценку в приложении.';

  @override
  String get gradingSentBack => 'Возвращено ученику.';

  @override
  String get gradingNeedsNote =>
      'Напишите, что исправить, прежде чем возвращать.';

  @override
  String gradingScoreRange(int max) {
    return 'Введите оценку от 0 до $max.';
  }

  @override
  String get reportCard => 'Табель';

  @override
  String reportPeriod(String from, String to) {
    return '$from — $to';
  }

  @override
  String get reportOverall => 'Общий итог';

  @override
  String reportAttendance(int present, int absent, int late, int excused) {
    return 'Посещаемость: присутствий — $present, пропусков — $absent, опозданий — $late, по уважительной причине — $excused.';
  }

  @override
  String get reportCardNone => 'В этом периоде оценок пока нет.';

  @override
  String get classGradebook => 'Журнал оценок';

  @override
  String get gradebookNone => 'В этом классе пока нет учеников.';

  @override
  String get gradebookStudent => 'Ученик';

  @override
  String get gradebookAbsent => 'Отсутствует';

  @override
  String get liveCalendar => 'Календарь';

  @override
  String get liveNoneThisDay => 'В этот день нет онлайн-занятий.';

  @override
  String liveClassesCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count онлайн-занятия',
      many: '$count онлайн-занятий',
      few: '$count онлайн-занятия',
      one: '$count онлайн-занятие',
    );
    return '$_temp0';
  }

  @override
  String get calendarPrevious => 'Предыдущий месяц';

  @override
  String get calendarNext => 'Следующий месяц';

  @override
  String couponSaves(String discount, String total) {
    return 'Скидка $discount: к оплате $total.';
  }

  @override
  String get couponContinue => 'Продолжить с промокодом';

  @override
  String get couponWithout => 'Продолжить без промокода';

  @override
  String get schoolCalendar => 'Календарь';

  @override
  String get schoolExams => 'Экзамены';

  @override
  String get schoolBehaviour => 'Поведение';

  @override
  String get calendarMonth => 'Месяц';

  @override
  String get calendarList => 'Список';

  @override
  String get calendarNothingThisDay => 'В этот день ничего нет';

  @override
  String get calendarNothingAhead =>
      'В ближайшие недели в календаре ничего нет';

  @override
  String get calendarAllDay => 'Весь день';

  @override
  String get calendarDayOff => 'Занятий в школе нет';

  @override
  String get calendarExamDays => 'Дни экзаменов';

  @override
  String get calendarExam => 'Экзамен';

  @override
  String get calendarStaffOnly => 'Персонал';

  @override
  String calendarDays(String from, String to) {
    return '$from — $to';
  }

  @override
  String calendarItems(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count записи',
      many: '$count записей',
      few: '$count записи',
      one: '$count запись',
    );
    return '$_temp0';
  }

  @override
  String get examsComing => 'Предстоящие';

  @override
  String get examsDone => 'Прошедшие';

  @override
  String get examsNone => 'В расписании пока нет экзаменов';

  @override
  String get examsNoneMessage => 'Школа опубликует расписание экзаменов здесь.';

  @override
  String examTime(String starts, String ends, int minutes) {
    return '$starts–$ends · $minutes мин';
  }

  @override
  String get behaviourPoints => 'Баллы';

  @override
  String get behaviourMerits => 'Поощрения';

  @override
  String get behaviourNotes => 'Замечания';

  @override
  String get behaviourNone => 'Пока нет поощрений и замечаний';

  @override
  String get behaviourFromSchool => 'От школы';

  @override
  String behaviourPointsValue(String points) {
    return 'Баллы: $points';
  }

  @override
  String get behaviourWrite => 'Добавить поощрение или замечание';

  @override
  String behaviourFor(String name) {
    return 'Для: $name';
  }

  @override
  String get behaviourCategory => 'Категория';

  @override
  String get behaviourNoteHint => 'Записка родителям (необязательно)';

  @override
  String get behaviourSaved => 'Сохранено. Родители видят это в приложении.';

  @override
  String get behaviourChooseCategory => 'Выберите категорию';

  @override
  String get behaviourTakeBack => 'Отозвать';

  @override
  String get behaviourTakenBack => 'Отозвано';

  @override
  String get behaviourLatest => 'Свежее';

  @override
  String get behaviourNoCategories => 'Школа ещё не задала категории поведения';

  @override
  String classroomDayOff(String title) {
    return 'Занятий нет: $title. Об отсутствии в этот день никого не уведомляют.';
  }

  @override
  String get schoolBus => 'Школьный автобус';

  @override
  String get busMorningTrip => 'Утренний рейс';

  @override
  String get busAfternoonTrip => 'Дневной рейс';

  @override
  String busRouteLine(String route, String plate) {
    return '$route · $plate';
  }

  @override
  String busYourStop(String stop, String time) {
    return 'Остановка: $stop в $time';
  }

  @override
  String get busNotStarted => 'Автобус ещё не выехал.';

  @override
  String get busOnTheWay => 'В пути';

  @override
  String busEtaMinutes(int minutes, String stop) {
    return 'Около $minutes мин до остановки $stop';
  }

  @override
  String get busWaitingPosition => 'Ждём, где находится автобус…';

  @override
  String get busEnded => 'Этот рейс завершён.';

  @override
  String busOnSince(String time) {
    return 'В автобусе с $time';
  }

  @override
  String busGotOffAt(String time) {
    return 'Выход из автобуса в $time';
  }

  @override
  String get busAbsentToday => 'На этом рейсе отмечено отсутствие';

  @override
  String busNoTrips(String name) {
    return 'Для $name нет автобуса';
  }

  @override
  String busNoTripsMessage(String name) {
    return 'Школа не назначила $name на автобусный маршрут.';
  }

  @override
  String get busStops => 'Остановки';

  @override
  String get busDutyTitle => 'Автобусное дежурство';

  @override
  String get busDutySubtitle => 'Ваши маршруты и сегодняшние рейсы';

  @override
  String get busDriver => 'Водитель';

  @override
  String get busSupervisor => 'Сопровождающий';

  @override
  String busStudents(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count ученика',
      many: '$count учеников',
      few: '$count ученика',
      one: '$count ученик',
    );
    return '$_temp0';
  }

  @override
  String get busStart => 'Начать';

  @override
  String get busOpenTrip => 'Открыть';

  @override
  String get busDone => 'Закончился';

  @override
  String get busWaitingDriver => 'Этот рейс начинает водитель.';

  @override
  String get busNoRoutes => 'Нет автобусных маршрутов';

  @override
  String get busNoRoutesMessage =>
      'Вы не водите и не сопровождаете школьные автобусы.';

  @override
  String get busSharing =>
      'Пока этот экран открыт, ваш телефон передаёт местоположение автобуса.';

  @override
  String get busLocationOff =>
      'Включите геолокацию, чтобы семьи видели автобус.';

  @override
  String get busMarkOn => 'Вошёл';

  @override
  String get busMarkOff => 'Вышел';

  @override
  String get busMarkAbsent => 'Отсутствует';

  @override
  String busCounts(int boarded, int off, int absent, int riders) {
    return 'Вошли: $boarded · вышли: $off · нет: $absent · всего: $riders';
  }

  @override
  String get busEndTrip => 'Завершить рейс';

  @override
  String get busEndTitle => 'Завершить рейс?';

  @override
  String get busEndMessage => 'Семьи перестанут видеть автобус на карте.';

  @override
  String busTripTitle(String route, String trip) {
    return '$route · $trip';
  }

  @override
  String get libraryTitle => 'Библиотека';

  @override
  String get librarySearchHint => 'Название, автор или ISBN';

  @override
  String get libraryAll => 'Все';

  @override
  String libraryAvailable(int count) {
    return 'В наличии: $count';
  }

  @override
  String get libraryAllOut => 'Все экземпляры на руках';

  @override
  String get libraryEbook => 'Электронная книга';

  @override
  String get libraryNoBooks => 'Книги не найдены';

  @override
  String get libraryNoBooksMessage =>
      'Попробуйте другое название, автора или категорию.';

  @override
  String get libraryBorrowed => 'Взятые книги';

  @override
  String libraryShelf(String shelf) {
    return 'Полка $shelf';
  }

  @override
  String libraryCopies(int available, int copies) {
    return 'В наличии $available из $copies';
  }

  @override
  String get libraryRead => 'Читать электронную книгу';

  @override
  String get libraryReserve => 'Забронировать';

  @override
  String get libraryReserveFor => 'Забронировать для';

  @override
  String libraryReservedReady(String date) {
    return 'Отложена для вас в библиотеке до $date.';
  }

  @override
  String get libraryReservedWaiting =>
      'Забронировано. Мы сообщим, когда для вас отложат экземпляр.';

  @override
  String libraryHoldReady(String name, String date) {
    return 'Отложена для $name до $date';
  }

  @override
  String libraryHoldWaiting(String name) {
    return '$name ждёт экземпляр';
  }

  @override
  String get libraryCancelHold => 'Отменить бронь';

  @override
  String get libraryOutNow => 'На руках';

  @override
  String libraryDue(String date) {
    return 'Вернуть до $date';
  }

  @override
  String libraryOverdue(String date) {
    return 'Просрочено с $date';
  }

  @override
  String get libraryReservedSection => 'Забронированные';

  @override
  String get libraryReturned => 'Возвращённые ранее';

  @override
  String libraryReturnedOn(String date) {
    return 'Возвращена $date';
  }

  @override
  String get libraryNoLoans => 'Нет взятых книг';

  @override
  String get libraryNoLoansMessage =>
      'Здесь появятся книги, выданные в библиотеке, и сроки их возврата.';

  @override
  String libraryLoanDays(int days) {
    return 'Книги выдаются на $days дн.';
  }

  @override
  String get libraryAbout => 'О книге';

  @override
  String get schoolMessages => 'Сообщения';

  @override
  String get schoolMessagesWithTeachers => 'С вашими преподавателями';

  @override
  String get schoolMessagesWithFamilies => 'С семьями ваших классов';

  @override
  String get schoolMessagesOff =>
      'Ваша школа не включила переписку между учителями и семьями.';

  @override
  String get schoolMessagesOffice => 'Администрация школы';

  @override
  String get schoolMessagesOfficeHint => 'Пишите в школу в любое время.';

  @override
  String get schoolMessagesTeachers => 'Преподаватели';

  @override
  String get schoolMessagesFamilies => 'Родители и ученики';

  @override
  String schoolMessagesParentOf(String names) {
    return 'Родитель: $names';
  }

  @override
  String get schoolMessagesClassTeacher => 'Классный руководитель';

  @override
  String get schoolMessagesTeacherFirst =>
      'Первым пишет учитель, после этого вы сможете отвечать.';

  @override
  String schoolMessagesHours(String days, String from, String to) {
    return 'Сообщения можно отправлять: $days, с $from до $to.';
  }

  @override
  String schoolMessagesOpensAt(String when) {
    return 'Снова писать можно будет $when.';
  }

  @override
  String get schoolMessagesClosed => 'Школа закрыла эту переписку.';

  @override
  String get schoolMessagesNotAllowed =>
      'Школа сейчас не разрешает писать здесь.';

  @override
  String get schoolMessagesTextOnly =>
      'Школа разрешает только текстовые сообщения.';

  @override
  String get schoolMessagesAdminReads =>
      'Администрация школы может читать эту переписку.';

  @override
  String get schoolMessagesPrivate =>
      'Это личная переписка: школа прочтёт её, только если на сообщение пожалуются.';

  @override
  String get schoolMessagesNone => 'Пока некому писать.';

  @override
  String get schoolMessagesWriteClass => 'Написать всему классу';

  @override
  String classMessageTitle(String name) {
    return 'Написать: $name';
  }

  @override
  String get classMessageTo => 'Кому отправить';

  @override
  String get classMessageParents => 'Родители';

  @override
  String get classMessageStudents => 'Ученики';

  @override
  String get classMessageFamilies => 'Родители и ученики';

  @override
  String get classMessageHint =>
      'Каждый получит сообщение отдельно, а ответы увидите только вы.';

  @override
  String classMessageSent(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Отправлено $count человека.',
      many: 'Отправлено $count людям.',
      few: 'Отправлено $count людям.',
      one: 'Отправлено $count человеку.',
    );
    return '$_temp0';
  }

  @override
  String classMessageNotInApp(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count человека ещё не входили в приложение.',
      many: '$count человек ещё не входили в приложение.',
      few: '$count человека ещё не входили в приложение.',
      one: '$count человек ещё не входил в приложение.',
    );
    return '$_temp0';
  }

  @override
  String get classMessageMissing => 'Сначала напишите сообщение.';

  @override
  String get checkinTitle => 'Приход и уход';

  @override
  String get checkinButton => 'Отметить приход';

  @override
  String get checkoutButton => 'Отметить уход';

  @override
  String get checkinCardTitle => 'Сегодня в школе';

  @override
  String get checkinStateNotYet => 'Приход ещё не отмечен';

  @override
  String get checkinStateIn => 'Приход отмечен';

  @override
  String get checkinStateLeft => 'Уход отмечен';

  @override
  String get checkinStateAbsent => 'Отсутствует';

  @override
  String get checkinStateExcused => 'Уважительная причина';

  @override
  String get checkinStateLeave => 'В отпуске';

  @override
  String get checkinStateOff => 'Нерабочий день';

  @override
  String checkinInAt(String time) {
    return 'Приход в $time';
  }

  @override
  String checkinOutAt(String time) {
    return 'Уход в $time';
  }

  @override
  String get checkinLate => 'Опоздание';

  @override
  String get checkinLeftEarly => 'Ранний уход';

  @override
  String checkinTimes(String starts, String ends, String late) {
    return '$starts–$ends · опоздание после $late';
  }

  @override
  String get checkinCodeLabel => 'Код на воротах';

  @override
  String get checkinCodeHint => 'Шесть цифр на экране школы у ворот';

  @override
  String get checkinWithLocation => 'Использовать моё местоположение';

  @override
  String get checkinBothNote =>
      'Школа просит код с ворот и ваше местоположение.';

  @override
  String get checkinLocating => 'Определяем местоположение…';

  @override
  String get checkinLocationOff =>
      'Включите геолокацию на телефоне, чтобы отметить приход.';

  @override
  String get checkinLocationDenied =>
      'Разрешите приложению доступ к местоположению, чтобы отметить приход.';

  @override
  String get checkinLocationFailed =>
      'Не удалось определить местоположение. Повторите попытку.';

  @override
  String checkinDoneOnTime(String time) {
    return 'Приход отмечен в $time, вовремя.';
  }

  @override
  String checkinDoneLate(String time) {
    return 'Приход отмечен в $time: с опозданием.';
  }

  @override
  String checkinDoneOut(String time) {
    return 'Уход отмечен в $time.';
  }

  @override
  String checkinDoneEarly(String time) {
    return 'Уход отмечен в $time, до окончания дня.';
  }

  @override
  String get checkinMonth => 'Этот месяц';

  @override
  String get checkinCountPresent => 'Присутствия';

  @override
  String get checkinCountAbsent => 'Пропуски';

  @override
  String get checkinNoDays => 'В этом месяце учебных дней ещё не было.';

  @override
  String checkinCorrected(String reason) {
    return 'Исправлено школой: $reason';
  }

  @override
  String get checkinOff => 'Ваша школа не принимает отметки в приложении.';

  @override
  String get checkinNotSchoolDay => 'Сегодня у вас нерабочий день.';

  @override
  String get checkinAtGate => 'У ворот';

  @override
  String get tabStaff => 'Персонал';

  @override
  String get staffNotStaff => 'Для сотрудников школы';

  @override
  String get staffNotStaffMessage =>
      'Школа добавляет номера сотрудников: они входят с ними, и их работа появляется здесь.';

  @override
  String get staffWork => 'Ваша работа';

  @override
  String staffDays(String days) {
    return 'Дни: $days';
  }

  @override
  String staffHours(String starts, String ends) {
    return 'Часы: $starts–$ends';
  }

  @override
  String get staffDuties => 'Дежурства';

  @override
  String get staffLeave => 'Заявки на отпуск';

  @override
  String get staffNews => 'Новости для сотрудников';

  @override
  String get staffNoNews => 'Новостей для сотрудников пока нет.';

  @override
  String get leaveAsk => 'Попросить отпуск';

  @override
  String get leaveKind => 'Вид отсутствия';

  @override
  String get leaveSick => 'Больничный';

  @override
  String get leaveAnnual => 'Ежегодный отпуск';

  @override
  String get leaveOther => 'Другое';

  @override
  String get leaveFirstDay => 'Первый день';

  @override
  String get leaveLastDay => 'Последний день';

  @override
  String get leaveNote => 'Комментарий (необязательно)';

  @override
  String get leaveAddPhoto => 'Фото документа';

  @override
  String get leaveAddFile => 'PDF';

  @override
  String get leaveSend => 'Отправить заявку';

  @override
  String get leaveSent => 'Отправлено. Школа ответит в приложении.';

  @override
  String get leaveNone => 'Заявок пока нет.';

  @override
  String leaveDays(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count дня',
      many: '$count дней',
      few: '$count дня',
      one: '$count день',
    );
    return '$_temp0';
  }

  @override
  String get leavePending => 'Ожидают';

  @override
  String get leaveApproved => 'Одобрена';

  @override
  String get leaveRefused => 'Не одобрена';

  @override
  String get leaveCancelled => 'Отозвана';

  @override
  String get leaveWithdraw => 'Отозвать';

  @override
  String leaveSchoolNote(String note) {
    return 'Школа: $note';
  }

  @override
  String leaveDates(String from, String to) {
    return '$from – $to';
  }

  @override
  String get leaveDatesOrder => 'Последний день не может быть раньше первого.';

  @override
  String get classroomSyllabus => 'Программа';

  @override
  String get syllabusNone => 'Программы для этого класса пока нет';

  @override
  String get syllabusNoneMessage =>
      'Школа составляет программу по каждому предмету. Она появится здесь, когда будет готова.';

  @override
  String syllabusCovered(int covered, int total, int percent) {
    return 'Пройдено $covered из $total ($percent%)';
  }

  @override
  String syllabusPlanned(int percent) {
    return 'По плану: $percent% к сегодняшнему дню';
  }

  @override
  String syllabusBehind(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Отставание от плана: $count урока',
      many: 'Отставание от плана: $count уроков',
      few: 'Отставание от плана: $count урока',
      one: 'Отставание от плана: $count урок',
    );
    return '$_temp0';
  }

  @override
  String get syllabusOnPlan => 'По плану';

  @override
  String get syllabusAhead => 'С опережением';

  @override
  String syllabusPlanNow(String topic) {
    return 'Сейчас по плану: $topic';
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
  String get syllabusNotCovered => 'Ещё не пройдено';

  @override
  String get syllabusMarkCovered => 'Отметить пройденным';

  @override
  String get syllabusUnmark => 'Не пройдено';

  @override
  String get syllabusCoveredDay => 'Дата прохождения';

  @override
  String get syllabusNote => 'Комментарий (необязательно)';

  @override
  String get classroomReports => 'Отчёты для школы';

  @override
  String get classroomReportsHint =>
      'О ваших учениках и классах: черновики, отправленные, возвращённые и одобренные';

  @override
  String get reportsDrafts => 'Черновики';

  @override
  String get reportsSent => 'Отправленные';

  @override
  String get reportsReturned => 'Возвращённые';

  @override
  String get reportsApproved => 'Одобренные';

  @override
  String get reportsNone => 'Здесь нет отчётов';

  @override
  String get reportsWrite => 'Написать отчёт';

  @override
  String get reportsTemplate => 'Шаблон';

  @override
  String get reportsNoTemplates => 'Школа ещё не подготовила шаблоны отчётов.';

  @override
  String get reportsClass => 'Класс';

  @override
  String get reportsStudent => 'Ученик';

  @override
  String get reportsSubject => 'Предмет (необязательно)';

  @override
  String get reportsNoSubject => 'Без предмета';

  @override
  String get reportsStart => 'Начать отчёт';

  @override
  String get reportsChooseMissing =>
      'Выберите шаблон и класс, а для отчёта об ученике — ещё и ученика.';

  @override
  String get reportsSaveDraft => 'Сохранить черновик';

  @override
  String get reportsSend => 'Отправить в школу';

  @override
  String get reportsNoteForSchool => 'Комментарий для школы (необязательно)';

  @override
  String get reportsDraftSaved => 'Черновик сохранён.';

  @override
  String get reportsSentDone => 'Отправлено в школу.';

  @override
  String get reportsDelete => 'Удалить черновик';

  @override
  String get reportsDeleteConfirm => 'Удалить этот черновик?';

  @override
  String get reportsDeleted => 'Черновик удалён.';

  @override
  String get reportsRead => 'Прочитано школой';

  @override
  String get reportsNotRead => 'Ещё не прочитано';

  @override
  String get reportsShared => 'Показано родителям';

  @override
  String get reportsFromSchool => 'Школа';

  @override
  String get reportsFromYou => 'Вы';

  @override
  String get reportsComments => 'Комментарии';

  @override
  String get reportsLocked =>
      'Этот отчёт в школе. Изменить его можно, если его вернут.';

  @override
  String get reportsReturnedBanner =>
      'Школа вернула отчёт на доработку: прочтите комментарий, исправьте и отправьте снова.';

  @override
  String reportsRatingOf(int value) {
    return '$value из 5';
  }

  @override
  String reportsPeriod(String from, String to) {
    return '$from – $to';
  }

  @override
  String reportsRequiredMissing(String label) {
    return 'Заполните «$label» перед отправкой.';
  }

  @override
  String get schoolReports => 'Отчёты преподавателей';

  @override
  String get schoolReportsNone => 'Отчётов пока нет';

  @override
  String get schoolReportsNoneMessage =>
      'Когда школа поделится отчётом преподавателя о вашем ребёнке, он появится здесь.';

  @override
  String schoolReportsBy(String name) {
    return 'Организатор: $name';
  }

  @override
  String get schoolReportsParentsOnly =>
      'Школа показывает их родителям ученика.';

  @override
  String get syllabusSaved => 'Сохранено.';

  @override
  String get bundles => 'Наборы курсов';

  @override
  String bundleCourseCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count курса',
      many: '$count курсов',
      few: '$count курса',
      one: '$count курс',
    );
    return '$_temp0';
  }

  @override
  String bundleInsteadOf(String price) {
    return 'Вместо $price';
  }

  @override
  String get bundlePrice => 'Цена набора';

  @override
  String get bundleBuy => 'Купить набор';

  @override
  String get bundleCoursesIn => 'Курсы в наборе';

  @override
  String bundleOwnedSome(int count) {
    return 'У вас уже есть курсов из набора: $count. Они остаются вашими, а набор добавит остальные.';
  }

  @override
  String get bundleOwned => 'Все курсы этого набора уже ваши.';

  @override
  String get bundleEnrolled =>
      'Вы записаны на все курсы набора. Приятной учёбы!';

  @override
  String get bundleMyCourses => 'К моим курсам';

  @override
  String get bundleAlsoIn => 'Также входит в набор';

  @override
  String get bundleNotSold => 'Этот набор нельзя купить в приложении.';

  @override
  String get loadingBundle => 'Загрузка набора…';

  @override
  String get couponFree => 'С промокодом это бесплатно: платить не нужно.';

  @override
  String get couponEnrollFree => 'Записаться бесплатно';

  @override
  String get attemptAwaitingResults => 'Результаты после окончания экзамена';

  @override
  String get learningPaths => 'Учебные программы';

  @override
  String get noLearningPaths => 'Учебных программ пока нет';

  @override
  String pathProgress(int done, int total) {
    return 'Пройдено курсов: $done из $total';
  }

  @override
  String get pathInOrder => 'Проходите эти курсы по порядку';

  @override
  String get pathLocked => 'Откроется после предыдущего курса';

  @override
  String get courseDoneLabel => 'Пройденные';

  @override
  String get prerequisitesTitle => 'Сначала пройдите эти курсы';

  @override
  String get prerequisitesHint =>
      'Записаться можно после того, как вы их пройдёте.';

  @override
  String finalScore(int score) {
    return 'Итоговый балл: $score%';
  }

  @override
  String finalScoreNeeded(int score, int min) {
    return 'Итоговый балл: $score% · для завершения нужно $min%';
  }

  @override
  String get achievementsTitle => 'Баллы и значки';

  @override
  String pointsCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count балла',
      many: '$count баллов',
      few: '$count балла',
      one: '$count балл',
    );
    return '$_temp0';
  }

  @override
  String streakDays(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count дня подряд',
      many: '$count дней подряд',
      few: '$count дня подряд',
      one: '$count день подряд',
    );
    return '$_temp0';
  }

  @override
  String bestStreak(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Лучшая серия: $count дня',
      many: 'Лучшая серия: $count дней',
      few: 'Лучшая серия: $count дня',
      one: 'Лучшая серия: $count день',
    );
    return '$_temp0';
  }

  @override
  String get badgesTitle => 'Значки';

  @override
  String get badgeNotYet => 'Ещё нет';

  @override
  String get badgeFirstLesson => 'Первый урок';

  @override
  String get badgeFirstQuiz => 'Первый сданный тест';

  @override
  String get badgePerfectQuiz => 'Тест без ошибок';

  @override
  String get badgeFirstAssignment => 'Первое задание';

  @override
  String get badgeStreak7 => '7 дней подряд';

  @override
  String get badgeCourseCompleted => 'Курс пройден';

  @override
  String get badgePathCompleted => 'Программа пройдена';

  @override
  String get badgePoints500 => '500 баллов';

  @override
  String get leaderboardTitle => 'Рейтинг';

  @override
  String get leaderboardCourse => 'Курс';

  @override
  String get leaderboardCohort => 'Мой поток';

  @override
  String leaderboardRank(int rank, int total) {
    return 'Вы на $rank-м месте из $total';
  }

  @override
  String get leaderboardEmpty => 'В рейтинге пока никого нет';

  @override
  String get leaderboardPrivacy =>
      'Показываются только имя и первая буква фамилии.';

  @override
  String get leaderboardYou => 'Вы';

  @override
  String get myNotes => 'Мои заметки';

  @override
  String get notesTitle => 'Заметки';

  @override
  String get notesPrivate => 'Ваши заметки видите только вы.';

  @override
  String get noNotes => 'Заметок пока нет';

  @override
  String get noteHint => 'Напишите заметку для себя';

  @override
  String get addNote => 'Добавить заметку';

  @override
  String noteAt(String time) {
    return 'На $time';
  }

  @override
  String get editNote => 'Изменить заметку';

  @override
  String get deleteNote => 'Удалить заметку';

  @override
  String get bookmarkLesson => 'Добавить закладку';

  @override
  String get removeBookmark => 'Убрать закладку';

  @override
  String get bookmarksTitle => 'Закладки';

  @override
  String get lessonDiscussion => 'Обсуждение';

  @override
  String discussionCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count вопроса',
      many: '$count вопросов',
      few: '$count вопроса',
      one: '$count вопрос',
      zero: 'Вопросов пока нет',
    );
    return '$_temp0';
  }

  @override
  String get askAboutLesson => 'Спросить об этом уроке';

  @override
  String get pinnedLabel => 'Закреплено';

  @override
  String get pinQuestion => 'Закрепить';

  @override
  String get unpinQuestion => 'Открепить';

  @override
  String get deleteQuestion => 'Удалить вопрос';

  @override
  String get deleteAnswer => 'Удалить ответ';

  @override
  String get deleteConfirm => 'Удалить? Отменить это будет нельзя.';

  @override
  String get examLabel => 'Экзамен';

  @override
  String examOpensAt(String time) {
    return 'Откроется $time';
  }

  @override
  String examClosesAt(String time) {
    return 'Закроется $time';
  }

  @override
  String get examNotOpen => 'Этот экзамен ещё не открыт';

  @override
  String get examClosed => 'Этот экзамен закрыт';

  @override
  String get examResume => 'Вернуться к экзамену';

  @override
  String examResultsAt(String time) {
    return 'Результаты появятся $time';
  }

  @override
  String get examTimeUp => 'Время вышло: ответы пришли слишком поздно.';

  @override
  String get examTimedHint => 'Время идёт, даже если вы выйдете из приложения.';

  @override
  String get rubricTitle => 'Критерии оценки';

  @override
  String rubricPoints(int points, int max) {
    return '$points из $max';
  }

  @override
  String rubricLevelPoints(String level, int points) {
    return '$level · $points';
  }

  @override
  String get rubricChooseAll => 'Выберите уровень по каждому критерию';

  @override
  String rubricTotal(int score, int max) {
    return 'Оценка: $score из $max';
  }

  @override
  String tryOf(int attempt, int total) {
    return 'Попытка $attempt из $total';
  }

  @override
  String triesLeft(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Сдать ещё раз можно $count раза.',
      many: 'Сдать ещё раз можно $count раз.',
      few: 'Сдать ещё раз можно $count раза.',
      one: 'Сдать ещё раз можно $count раз.',
    );
    return '$_temp0';
  }

  @override
  String get handInAgain => 'Сдать ещё раз';

  @override
  String get tabParent => 'Родитель';

  @override
  String get parentNotParentTitle => 'Для родителей учеников';

  @override
  String get parentNotParentMessage =>
      'Школа не добавила этот номер как родительский. Попросите школу привязать его к вашим детям.';

  @override
  String get parentChildrenTitle => 'Ваши дети — во вкладке «Родитель»';

  @override
  String get parentChildrenMessage =>
      'День каждого ребёнка, согласия на подпись, объяснения пропусков и кто забирает.';

  @override
  String get parentOpen => 'Открыть вкладку «Родитель»';

  @override
  String parentDayOff(String title) {
    return 'Сегодня занятий нет: $title';
  }

  @override
  String parentPicksUpToday(String name) {
    return 'Сегодня забирает: $name';
  }

  @override
  String get parentAtTheGate => 'У ворот';

  @override
  String parentHomeworkDue(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count домашнего задания',
      many: '$count домашних заданий',
      few: '$count домашних задания',
      one: '$count домашнее задание',
      zero: 'Домашних заданий нет',
    );
    return '$_temp0';
  }

  @override
  String get parentLatestGrades => 'Последние оценки';

  @override
  String parentBehaviourPoints(int points) {
    return 'Баллы: $points';
  }

  @override
  String get parentLibraryBooks => 'Книги из библиотеки';

  @override
  String parentBookDue(String date) {
    return 'Вернуть до $date';
  }

  @override
  String parentBookOverdue(String date) {
    return 'Просрочено с $date';
  }

  @override
  String get parentBusOnTheWay => 'Автобус в пути';

  @override
  String get parentComing => 'Скоро';

  @override
  String parentEverything(String name) {
    return 'Всё о $name';
  }

  @override
  String get parentSlips => 'Согласия';

  @override
  String parentSlipsWaiting(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'На подпись: $count',
      many: 'На подпись: $count',
      few: 'На подпись: $count',
      one: 'На подпись: $count',
      zero: 'Подписывать нечего',
    );
    return '$_temp0';
  }

  @override
  String get parentExcuses => 'Объяснения пропусков';

  @override
  String get parentExcusesSubtitle => 'Один или несколько дней с причиной';

  @override
  String get parentPickup => 'Кто забирает';

  @override
  String parentPickupPeople(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count человека',
      many: '$count человек',
      few: '$count человека',
      one: '$count человек',
      zero: 'Пока никого нет',
    );
    return '$_temp0';
  }

  @override
  String parentReportsCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Доступно: $count',
      many: 'Доступно: $count',
      few: 'Доступно: $count',
      one: 'Доступно: $count',
      zero: 'Пока ничего нет',
    );
    return '$_temp0';
  }

  @override
  String slipDue(String date) {
    return 'Ответить до $date';
  }

  @override
  String get slipClosed => 'Закрыто';

  @override
  String slipFee(String note) {
    return 'Плата: $note';
  }

  @override
  String get slipYes => 'Да, разрешаю';

  @override
  String get slipNo => 'Нет';

  @override
  String slipSignedYes(String name) {
    return 'Согласие подписано: $name';
  }

  @override
  String slipSignedNo(String name) {
    return 'Отказ подписан: $name';
  }

  @override
  String get slipNotAnswered => 'Без ответа';

  @override
  String slipAgree(String child, String title) {
    return '$child участвует: $title.';
  }

  @override
  String slipDecline(String child, String title) {
    return '$child не участвует: $title.';
  }

  @override
  String get slipYourName => 'Ваше имя';

  @override
  String get slipSign => 'Подписать';

  @override
  String get slipSigned => 'Подписано. Школа видит ваш ответ.';

  @override
  String get slipsNone => 'Согласий нет.';

  @override
  String get slipNameNeeded => 'Подпишите своим именем.';

  @override
  String get excuseNew => 'Объяснить пропуск';

  @override
  String get excuseFirstDay => 'Первый день';

  @override
  String get excuseLastDay => 'Последний день';

  @override
  String get excuseReason => 'Причина';

  @override
  String get excuseAddPhoto => 'Фото записки';

  @override
  String get excuseAddFile => 'PDF';

  @override
  String get excuseSend => 'Отправить в школу';

  @override
  String get excuseSent => 'Отправлено. Школа ответит в приложении.';

  @override
  String get excuseReasonNeeded => 'Напишите причину.';

  @override
  String get excusePending => 'Ожидают';

  @override
  String get excuseAccepted => 'Принято';

  @override
  String get excuseDeclined => 'Не принят';

  @override
  String get excuseWithdrawn => 'Отозвана';

  @override
  String get excuseWithdraw => 'Отозвать';

  @override
  String get excusesNone => 'Объяснения не отправлялись.';

  @override
  String excuseSchoolNote(String note) {
    return 'Школа: $note';
  }

  @override
  String pickupIntro(String name) {
    return 'Кто может забирать $name из школы. Школа видит этот список на входе.';
  }

  @override
  String get pickupNone => 'В списке пока никого нет.';

  @override
  String get pickupAdd => 'Добавить человека';

  @override
  String get pickupName => 'Название';

  @override
  String get pickupRelation => 'Кем приходится';

  @override
  String get pickupPhone => 'Телефон';

  @override
  String get pickupPhoto => 'Добавить фото';

  @override
  String get pickupRemove => 'Удалить';

  @override
  String get pickupSaved => 'Сохранено. Школа видит список.';

  @override
  String get pickupNameNeeded => 'Напишите имя.';

  @override
  String get pickupOneDay => 'Только на один день';

  @override
  String get pickupOneDayIntro =>
      'В какой-то день заберёт другой человек? Сообщите школе: она увидит это в списке на этот день.';

  @override
  String get pickupDay => 'День';

  @override
  String get pickupNote => 'Сообщение для школы';

  @override
  String get pickupTell => 'Сообщить школе';

  @override
  String get pickupTold => 'Школа увидит это в списке на этот день.';

  @override
  String pickupNoteLine(String date, String name) {
    return '$date: $name';
  }

  @override
  String get pickupTakeBack => 'Отозвать';

  @override
  String get staffPayslips => 'Мои расчётные листки';

  @override
  String get payslipsNone =>
      'Расчётных листков пока нет. Они появятся, когда школа их утвердит.';

  @override
  String get payslipsByHand =>
      'Школа учитывает зарплату вручную: платит наличными или переводом и записывает это здесь.';

  @override
  String get payslipUnpaid => 'Ещё не выплачено';

  @override
  String get payslipPartPaid => 'Выплачено частично';

  @override
  String get payslipPaid => 'Выплачено';

  @override
  String payslipNetLine(String amount) {
    return 'На руки $amount';
  }

  @override
  String get payslipBase => 'Оклад';

  @override
  String get payslipBonus => 'Премия';

  @override
  String get payslipDeduction => 'Удержание';

  @override
  String payslipAbsences(int count) {
    return 'Пропуски ($count)';
  }

  @override
  String payslipLateness(int count) {
    return 'Опоздания ($count)';
  }

  @override
  String get payslipAdvance => 'Возврат аванса';

  @override
  String get payslipGross => 'Начислено';

  @override
  String get payslipDeductions => 'Удержания';

  @override
  String get payslipNet => 'Сумма на руки';

  @override
  String get payslipPaidSoFar => 'Платные';

  @override
  String get payslipLeft => 'Осталось выплатить';

  @override
  String get payslipPayments => 'Выплаты';

  @override
  String payslipCash(String date) {
    return 'Наличными, $date';
  }

  @override
  String payslipBank(String date) {
    return 'Переводом, $date';
  }

  @override
  String payslipDays(
    int working,
    int present,
    int absent,
    int late,
    int leave,
  ) {
    return 'Рабочих дней: $working · присутствие: $present · пропуски: $absent · опоздания: $late · отпуск: $leave';
  }

  @override
  String get payslipViewPdf => 'Открыть PDF';

  @override
  String get payslipDownloadPdf => 'Скачать PDF';

  @override
  String get payslipAdvances => 'Авансы';

  @override
  String payslipAdvanceLine(
    String amount,
    String date,
    String instalment,
    String left,
  ) {
    return '$amount, выдано $date · $instalment в месяц · осталось $left';
  }

  @override
  String get uniRegister => 'Запись на семестр';

  @override
  String get uniTimetable => 'Моё расписание';

  @override
  String get uniResults => 'Результаты';

  @override
  String get uniTranscript => 'Выписка оценок';

  @override
  String get uniStudyPlan => 'Учебный план';

  @override
  String get uniGpa => 'GPA';

  @override
  String uniCreditsOf(String earned, String required) {
    return 'Кредиты: $earned из $required';
  }

  @override
  String uniCredits(String credits) {
    return 'Кредиты: $credits';
  }

  @override
  String uniAdvisor(String name) {
    return 'Куратор: $name';
  }

  @override
  String get uniNoProgram => 'Программы пока нет: её добавит университет.';

  @override
  String get uniStatusDraft => 'Не отправлено';

  @override
  String get uniStatusSubmitted => 'У куратора';

  @override
  String get uniStatusApproved => 'Одобрено';

  @override
  String get uniStatusReturned => 'Возвращено';

  @override
  String uniPhaseBefore(String date) {
    return 'Запись открывается $date';
  }

  @override
  String uniPhaseOpen(String date) {
    return 'Запись открыта до $date';
  }

  @override
  String uniPhaseDrop(String date) {
    return 'Отказаться от курса можно до $date';
  }

  @override
  String get uniPhaseClosed => 'Запись на этот семестр закрыта';

  @override
  String uniCreditsRange(String taken, String min, String max) {
    return 'Кредиты: $taken · от $min до $max за семестр';
  }

  @override
  String get uniMySections => 'Мои группы';

  @override
  String get uniOffered => 'Доступные группы';

  @override
  String get uniAdd => 'Добавить';

  @override
  String get uniJoinWaitlist => 'Встать в лист ожидания';

  @override
  String get uniDrop => 'Отказаться';

  @override
  String uniDropConfirm(String course) {
    return 'Отказаться от курса «$course»?';
  }

  @override
  String uniSeatsLeft(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Осталось $count места',
      many: 'Осталось $count мест',
      few: 'Осталось $count места',
      one: 'Осталось $count место',
      zero: 'Мест нет',
    );
    return '$_temp0';
  }

  @override
  String get uniEnrolPending => 'Ждёт одобрения';

  @override
  String get uniEnrolEnrolled => 'Вы записаны';

  @override
  String get uniEnrolWaitlisted => 'Лист ожидания';

  @override
  String get uniSubmit => 'Отправить куратору';

  @override
  String get uniSubmitted => 'Отправлено куратору.';

  @override
  String uniAdvisorNote(String note) {
    return 'Ваш куратор: $note';
  }

  @override
  String get uniReadOnly => 'Изменить регистрацию может только студент.';

  @override
  String get uniNoSections => 'В этом семестре пока нет групп.';

  @override
  String get uniNoLectures => 'В этом семестре нет лекций.';

  @override
  String get uniNoLecturesToday => 'Сегодня лекций нет.';

  @override
  String uniTermGpa(String gpa) {
    return 'GPA за семестр: $gpa';
  }

  @override
  String get uniCumulative => 'Общий GPA';

  @override
  String get uniNoResults => 'Результатов пока нет.';

  @override
  String get uniOpenPdf => 'Открыть PDF';

  @override
  String get uniPlanDone => 'Сданы';

  @override
  String get uniPlanInProgress => 'Проходите';

  @override
  String get uniPlanLeft => 'Осталось';

  @override
  String uniPlanCredits(
    String done,
    String inProgress,
    String left,
    String required,
  ) {
    return 'Сдано: $done · в процессе: $inProgress · осталось $left из $required кредитов';
  }

  @override
  String uniYear(int year) {
    return '$year-й курс';
  }

  @override
  String get uniElective => 'По выбору';

  @override
  String uniStudents(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count ученика',
      many: '$count учеников',
      few: '$count ученика',
      one: '$count ученик',
    );
    return '$_temp0';
  }

  @override
  String get uniAdvisees => 'Мои подопечные';

  @override
  String uniAdviseesWaiting(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Вас ждут $count заявки',
      many: 'Вас ждут $count заявок',
      few: 'Вас ждут $count заявки',
      one: 'Вас ждёт $count заявка',
      zero: 'Вас ничего не ждёт',
    );
    return '$_temp0';
  }

  @override
  String get uniNoTeaching =>
      'В этом семестре групп нет: университет добавляет вас как преподавателя.';

  @override
  String get uniPublished => 'Результаты опубликованы';

  @override
  String get uniPublish => 'Опубликовать результаты';

  @override
  String get uniPublishConfirm =>
      'Студенты и их родители увидят оценки и получат уведомление.';

  @override
  String get uniSaveGrades => 'Сохранить оценки';

  @override
  String get uniGradesSaved => 'Оценки сохранены.';

  @override
  String get uniResultsPublished => 'Опубликовано. Студенты уведомлены.';

  @override
  String get uniMark => 'Балл (%)';

  @override
  String get uniGrade => 'Оценка';

  @override
  String get uniNoGrade => 'Без оценки';

  @override
  String get uniApprove => 'Одобрить';

  @override
  String get uniSendBack => 'Вернуть';

  @override
  String get uniNoteHint => 'Комментарий студенту (необязательно)';

  @override
  String get uniApproved => 'Одобрено. Студент уведомлён.';

  @override
  String get uniSentBack => 'Возвращено. Студент уведомлён.';

  @override
  String get uniNoAdvisees =>
      'В этом семестре нет студентов под вашим кураторством.';

  @override
  String get uniAttendanceSaved => 'Посещаемость сохранена.';

  @override
  String get hubSignInIntro =>
      'Войдите с номером телефона или эл. почтой, которые добавила компания, для которой вы доставляете.';

  @override
  String get hubCompaniesTitle => 'Ваши компании';

  @override
  String get hubCompaniesIntro =>
      'Выберите компанию, для которой сейчас доставляете.';

  @override
  String get hubNoCompaniesTitle => 'Компаний пока нет';

  @override
  String get hubNoCompaniesMessage =>
      'Ни одна компания пока не добавила ваш номер или эл. почту как курьера в Yallapp Courier. Попросите компанию, для которой вы доставляете, добавить их и проверьте снова.';

  @override
  String get hubCheckAgain => 'Проверить снова';

  @override
  String hubJobsWaiting(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count задания ждут',
      many: '$count заданий ждут',
      few: '$count задания ждут',
      one: '$count задание ждёт',
      zero: 'Заданий нет',
    );
    return '$_temp0';
  }

  @override
  String get hubOffDuty => 'Не на смене';

  @override
  String get hubPaused => 'Приостановлено компанией';

  @override
  String hubPausedMessage(String company) {
    return 'Компания $company приостановила вашу работу курьером. Попросите снова вас подключить.';
  }

  @override
  String hubCompanyGone(String company) {
    return '$company больше не входит в ваши компании.';
  }

  @override
  String hubSessionEnded(String company) {
    return 'Сеанс в $company завершён. Откройте его снова из списка.';
  }

  @override
  String get hubCompanyGroup => 'Компания';

  @override
  String get hubSwitchCompany => 'Сменить компанию';

  @override
  String get hubSignOutMessage =>
      'Вы выйдете из Yallapp Courier и всех компаний на этом телефоне.';

  @override
  String hubOpening(String company) {
    return 'Открываем $company…';
  }

  @override
  String get hubDeleteAccount => 'Удалить мой аккаунт Yallapp Courier';

  @override
  String get hubDeleteAccountTitle => 'Удалить ваш аккаунт Yallapp Courier?';

  @override
  String get hubDeleteAccountMessage =>
      'Вы выйдете на всех телефонах, а сеансы во всех компаниях завершатся. Каждая компания хранит свои данные о ваших доставках: попросите компанию удалить вас там.';

  @override
  String get marketDeliverTo => 'Доставить по адресу';

  @override
  String get marketSearchHint => 'Рестораны, блюда или продукты';

  @override
  String marketEta(int min, int max) {
    return '$min–$max мин';
  }

  @override
  String get marketFreeDelivery => 'Бесплатная доставка';

  @override
  String marketDeliveryFee(String fee) {
    return 'Доставка $fee';
  }

  @override
  String get marketOutsideArea => 'Вне зоны доставки';

  @override
  String get marketOutsideAreaBanner =>
      'Это заведение не доставляет по вашему адресу.';

  @override
  String get marketOutsideAreaMessage =>
      'Это заведение не доставляет по вашему адресу. Выберите другой адрес или заберите заказ сами, если это возможно.';

  @override
  String marketMinOrder(String amount) {
    return 'Мин. $amount';
  }

  @override
  String get marketClub => 'Клуб';

  @override
  String get marketClubFree => 'Бесплатно с Клубом';

  @override
  String get marketJoinClub => 'Вступить';

  @override
  String get marketClubMember => 'Вы участник';

  @override
  String get marketBusy => 'Много заказов';

  @override
  String marketClosedOpens(String time) {
    return 'Закрыто · откроется в $time';
  }

  @override
  String get marketClosed => 'Закрыто';

  @override
  String get marketOwnDelivery => 'Своя доставка';

  @override
  String get marketLiveTracking => 'Отслеживание онлайн';

  @override
  String get marketSeeAll => 'Все';

  @override
  String get marketOrderAgain => 'Повторить заказ';

  @override
  String marketCode(String code) {
    return 'Код $code';
  }

  @override
  String get marketAdd => 'Добавить';

  @override
  String get marketPerKg => '/ кг';

  @override
  String get marketSoldOut => 'Закончилось';

  @override
  String marketKm(String km) {
    return '$km км';
  }

  @override
  String marketSearchVendor(String name) {
    return 'Поиск в $name';
  }

  @override
  String get marketViewBasket => 'Открыть корзину';

  @override
  String marketBasketItems(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count товара',
      many: '$count товаров',
      few: '$count товара',
      one: '$count товар',
    );
    return '$_temp0';
  }

  @override
  String get marketSupportNote =>
      'Вопросы о заказе? Служба поддержки отвечает в приложении в любое время.';

  @override
  String get marketChoices => 'Варианты';

  @override
  String marketRatingsCount(String count) {
    return '($count)';
  }

  @override
  String get marketAisles => 'Отделы';

  @override
  String get marketMenu => 'Меню';

  @override
  String get marketReviews => 'Отзывы';

  @override
  String get marketInfo => 'Инфо';

  @override
  String marketHours(String hours) {
    String _temp0 = intl.Intl.selectLogic(hours, {
      'allDay': 'Круглосуточно',
      'other': 'Открыто $hours',
    });
    return '$_temp0';
  }

  @override
  String get marketNew => 'Новое';

  @override
  String get marketChooseAddress => 'Выберите адрес';

  @override
  String get marketPerGram => '/ г';

  @override
  String get marketPerLitre => '/ л';

  @override
  String get marketKindRestaurant => 'Еда';

  @override
  String get marketKindGrocery => 'Продукты';

  @override
  String get marketKindShop => 'Магазины';

  @override
  String marketPlaces(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count заведения',
      many: '$count заведений',
      few: '$count заведения',
      one: '$count заведение',
    );
    return '$_temp0';
  }

  @override
  String get marketNewBasketTitle => 'Начать новую корзину?';

  @override
  String marketNewBasketMessage(String vendor) {
    return 'В корзине есть товары из $vendor. Один заказ — из одного места, поэтому они будут удалены.';
  }

  @override
  String get marketNewBasketConfirm => 'Новая корзина';

  @override
  String get marketCheckoutTitle => 'Ваша корзина';

  @override
  String get marketEmptyBasketTitle => 'Ваша корзина пуста';

  @override
  String get marketEmptyBasketMessage =>
      'Добавьте блюда или товары из ресторана или магазина.';

  @override
  String get marketBrowse => 'Смотреть';

  @override
  String get marketDelivery => 'Доставка';

  @override
  String get marketPickup => 'Самовывоз';

  @override
  String get marketDeliverHere => 'Доставить по адресу';

  @override
  String get marketUseMyLocation => 'Использовать моё местоположение';

  @override
  String get marketAddressDetails => 'Подъезд, этаж, квартира, ориентир';

  @override
  String get marketNeedAddress => 'Сначала выберите, куда доставить.';

  @override
  String get marketWhen => 'Когда';

  @override
  String get marketNow => 'Как можно скорее';

  @override
  String get marketLater => 'Запланировать';

  @override
  String marketScheduledFor(String time) {
    return 'На $time';
  }

  @override
  String get marketCoupon => 'Промокод';

  @override
  String get marketApply => 'Применить';

  @override
  String get marketUseWallet => 'Списать с баланса кошелька';

  @override
  String get marketPayWith => 'Способ оплаты';

  @override
  String get marketPayCash => 'Оплата при получении';

  @override
  String get marketPayCashPickup => 'Наличными при самовывозе';

  @override
  String get marketPayCard => 'Картой';

  @override
  String get marketPayApplePay => 'Apple Pay';

  @override
  String get marketPayGooglePay => 'Google Pay';

  @override
  String get marketPayWallet => 'Кошелёк';

  @override
  String get marketNotes => 'Комментарий для ресторана или магазина';

  @override
  String get marketIfMissing => 'Если чего-то нет';

  @override
  String get marketIfMissingSimilar => 'Заменить похожим';

  @override
  String get marketIfMissingRemove => 'Убрать из заказа';

  @override
  String marketPlaceOrder(String total) {
    return 'Заказать · $total';
  }

  @override
  String get marketPricing => 'Считаем сумму…';

  @override
  String get marketOrderSent => 'Ваш заказ отправлен.';

  @override
  String get marketOrderPaid =>
      'Оплачено. Ваш заказ отправлен в ресторан или магазин.';

  @override
  String marketOrderTitle(String reference) {
    return 'Заказ $reference';
  }

  @override
  String get marketStatusAwaitingPayment => 'Ждёт оплаты';

  @override
  String get marketStatusScheduled => 'Запланирован';

  @override
  String get marketStatusPlaced => 'Отправлен в ресторан или магазин';

  @override
  String get marketStatusAccepted => 'Готовится';

  @override
  String get marketStatusPicking => 'Собирается';

  @override
  String get marketStatusReady => 'Готов';

  @override
  String get marketStatusOnTheWay => 'В пути';

  @override
  String get marketStatusDelivered => 'Доставлен';

  @override
  String get marketStatusPickedUp => 'Забран';

  @override
  String get marketStatusRejected => 'Отклонён';

  @override
  String get marketStatusCancelled => 'Отменён';

  @override
  String marketPickupCode(String code) {
    return 'Код получения: $code';
  }

  @override
  String get marketCancelOrder => 'Отменить заказ';

  @override
  String get marketPayAgain => 'Оплатить';

  @override
  String get marketMyOrders => 'Мои заказы';

  @override
  String get marketNoOrders => 'Заказов пока нет';

  @override
  String marketTrackingCourier(String name) {
    return '$name везёт ваш заказ';
  }

  @override
  String marketTrackingUpdated(String time) {
    return 'Обновлено $time';
  }

  @override
  String get marketVendorDelivers =>
      'Этот заказ доставляет сам ресторан или магазин. Все этапы вы увидите здесь.';

  @override
  String marketArrivesAt(String time) {
    return 'Прибудет около $time';
  }

  @override
  String marketReadyAt(String time) {
    return 'Будет готов около $time';
  }

  @override
  String get marketReportProblem => 'Сообщить о проблеме';

  @override
  String get marketViewComplaint => 'Ваша жалоба';

  @override
  String get marketComplaintWindow =>
      'Сообщить о проблеме можно в течение 48 часов после доставки. Служба поддержки ответит здесь, в приложении.';

  @override
  String marketComplaintTitle(String reference) {
    return 'Жалоба $reference';
  }

  @override
  String get marketWhatHappened => 'Что случилось?';

  @override
  String get marketReasonLate => 'Опоздали с доставкой';

  @override
  String get marketReasonMissingItems => 'Не хватает позиций';

  @override
  String get marketReasonWrongItems => 'Привезли не то';

  @override
  String get marketReasonQuality => 'Плохое качество';

  @override
  String get marketReasonDamaged => 'Заказ повреждён';

  @override
  String get marketReasonNotDelivered => 'Заказ не привезли';

  @override
  String get marketReasonChargedWrong => 'Неверно списали деньги';

  @override
  String get marketReasonCourier => 'О курьере';

  @override
  String get marketReasonOther => 'Другое';

  @override
  String get marketWhichItems => 'Какие позиции?';

  @override
  String get marketTellUs => 'Расскажите, что случилось';

  @override
  String get marketTellUsMore => 'Напишите хотя бы пару слов.';

  @override
  String marketComplaintPhotos(int count) {
    return 'Фото ($count из 5)';
  }

  @override
  String get marketAddPhoto => 'Добавить фото';

  @override
  String get marketPhotoType => 'Выберите фото JPEG, PNG или WebP до 8 МБ.';

  @override
  String get marketSendComplaint => 'Отправить в поддержку';

  @override
  String get marketComplaintSent =>
      'Отправлено. Служба поддержки ответит здесь.';

  @override
  String get marketComplaintOpen => 'Отправлена';

  @override
  String get marketComplaintInReview => 'Рассматривается';

  @override
  String get marketComplaintWaiting => 'Ждёт вашего ответа';

  @override
  String get marketComplaintResolved => 'Решена';

  @override
  String get marketComplaintRejected => 'Закрыта без возврата денег';

  @override
  String marketDecisionRefund(String amount) {
    return 'Возвращено: $amount';
  }

  @override
  String marketDecisionPartial(String amount) {
    return 'Возвращено частично: $amount';
  }

  @override
  String marketDecisionCompensation(String amount) {
    return 'Компенсация: $amount';
  }

  @override
  String get marketDecisionNone => 'Без возврата денег';

  @override
  String get marketDecisionToPayment =>
      'Возврат тем же способом, которым вы платили';

  @override
  String get marketDecisionToWallet => 'Зачислено в кошелёк';

  @override
  String marketDecisionToCoupon(String code) {
    return 'Купоном: $code';
  }

  @override
  String get marketWriteToSupport => 'Написать в поддержку';

  @override
  String get marketSupport => 'Поддержка';

  @override
  String get marketYou => 'Вы';

  @override
  String get marketComplaintClosed => 'Эта жалоба закрыта.';

  @override
  String get marketWallet => 'Кошелёк';

  @override
  String get marketWalletBalance => 'Ваш баланс';

  @override
  String get marketWalletNote =>
      'Потратьте его на следующие заказы. Вывести наличными нельзя.';

  @override
  String get marketWalletEmpty =>
      'Здесь появятся возвраты и начисления от поддержки.';

  @override
  String marketClubJoinWith(String price) {
    return 'Вступить · $price';
  }

  @override
  String get marketClubPerMonth => 'в месяц';

  @override
  String get marketClubPerYear => 'в год';

  @override
  String marketClubActiveUntil(String date) {
    return 'Участие до $date';
  }

  @override
  String marketClubSaved(String amount) {
    return 'Уже сэкономлено: $amount';
  }

  @override
  String get marketClubWaiting =>
      'Ждём оплату. Участие начнётся после её подтверждения.';

  @override
  String get marketClubPayAgain => 'Платёж не прошёл. Повторите попытку.';

  @override
  String get marketClubNoRenew =>
      'Каждый период оплачивается отдельно, автопродления нет.';

  @override
  String get marketClubJoined => 'Добро пожаловать в клуб.';

  @override
  String get marketClubNone => 'В этом приложении пока нет клуба.';

  @override
  String get tabSearch => 'Поиск';

  @override
  String get tabOrders => 'Заказы';

  @override
  String get tabClub => 'Клуб';

  @override
  String get marketSearchStart =>
      'Найдите ресторан, блюдо или что-нибудь из магазинов.';

  @override
  String get marketSearchTry => 'Начните с';

  @override
  String get marketSearchPlaces => 'Заведения';

  @override
  String get marketSearchItems => 'Блюда и товары';

  @override
  String marketSearchNone(String query) {
    return 'По запросу «$query» ничего не найдено.';
  }

  @override
  String get marketListEmptyTitle => 'Рядом с вами пока ничего нет';

  @override
  String get marketListEmptyMessage =>
      'Попробуйте другой адрес или посмотрите всё на главной.';

  @override
  String get tabVendor => 'Мой магазин';

  @override
  String get tabVendorStock => 'Наличие';

  @override
  String get notVendorTitle => 'Для сотрудников магазинов';

  @override
  String get notVendorMessage =>
      'Войдите с номером или эл. почтой, с которыми вас добавил владелец приложения.';

  @override
  String get vendorLater => 'Позже';

  @override
  String get vendorPaused => 'Пауза: заказы не принимаются';

  @override
  String get vendorPauseUntilBack => 'Пока не возобновлю приём';

  @override
  String get vendorPauseNote => 'Заказы на потом всё равно поступают.';

  @override
  String get vendorNoOrdersMessage =>
      'Новые заказы появляются здесь со звуком.';

  @override
  String vendorItems(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count товара',
      many: '$count товаров',
      few: '$count товара',
      one: '$count товар',
    );
    return '$_temp0';
  }

  @override
  String get vendorItemsTitle => 'Позиции';

  @override
  String vendorFor(String time) {
    return 'На $time';
  }

  @override
  String vendorCollect(String amount) {
    return 'Получить $amount наличными';
  }

  @override
  String get vendorCustomerNotes => 'Комментарий клиента';

  @override
  String get vendorDeliverTo => 'Доставить по адресу';

  @override
  String get vendorNoContact =>
      'По любым вопросам о клиенте пишите в поддержку приложения.';

  @override
  String get vendorRejectOutsideArea => 'Вне нашей зоны доставки';

  @override
  String get vendorHandToDriver => 'Передан нашему водителю';

  @override
  String get vendorMarkDelivered => 'Доставлен';

  @override
  String get vendorHandToCustomer => 'Клиент забрал';

  @override
  String get vendorHandedOver => 'Заказ обновлён';

  @override
  String get vendorPickupCodeTitle => 'Код клиента';

  @override
  String get vendorPickupCode => '4-значный код';

  @override
  String get vendorStockSearch => 'Поиск товаров';

  @override
  String get vendorOutOfStockOnly => 'Только отсутствующие';

  @override
  String get vendorOutOfStock => 'Нет в наличии';

  @override
  String get vendorStockEmpty => 'Товары не найдены';

  @override
  String get vendorPickItems => 'Собрать заказ';

  @override
  String get vendorPickAgain => 'Изменить сборку';

  @override
  String get vendorPicked => 'Собрано';

  @override
  String get vendorSubstituted => 'Заменено';

  @override
  String get vendorMissing => 'Нет';

  @override
  String get vendorPickedCount => 'Сколько';

  @override
  String vendorPickedWeight(String unit) {
    return 'Вес, $unit';
  }

  @override
  String vendorWeightTolerance(int percent) {
    return 'До $percent% больше заказанного';
  }

  @override
  String get vendorIfMissingSimilar => 'Если нет: похожий товар';

  @override
  String get vendorIfMissingChosen => 'Если нет: товар, выбранный клиентом';

  @override
  String get vendorIfMissingRemove => 'Если нет: не добавлять';

  @override
  String get vendorBringChosen => 'Привезите товар, выбранный клиентом.';

  @override
  String get vendorChooseSubstitute => 'Выбрать товар';

  @override
  String get vendorChangeSubstitute => 'Изменить';

  @override
  String get vendorPickSave => 'Сохранить сборку';

  @override
  String get vendorPickSaved => 'Сборка сохранена';

  @override
  String vendorPickNeedsAmount(String item) {
    return 'Укажите, сколько собрано: $item.';
  }

  @override
  String vendorPickNeedsSubstitute(String item) {
    return 'Выберите, что везёте вместо: $item.';
  }

  @override
  String vendorLinePicked(String amount) {
    return 'Собрано: $amount';
  }

  @override
  String vendorLineSubstituted(String item) {
    return 'Вместо этого: $item';
  }

  @override
  String get vendorStatementsTitle => 'Отчёты по выплатам';

  @override
  String get vendorPreviousMonth => 'Предыдущий месяц';

  @override
  String get vendorNextMonth => 'Следующий месяц';

  @override
  String vendorStatementOrders(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count заказа',
      many: '$count заказов',
      few: '$count заказа',
      one: '$count заказ',
    );
    return '$_temp0';
  }

  @override
  String get vendorStatementEarns => 'Ваш доход';

  @override
  String get vendorStatementCommission => 'Комиссия приложения';

  @override
  String get vendorStatementDue => 'Причитается вам';

  @override
  String get vendorStatementYouOwe => 'Ваш долг приложению';

  @override
  String get vendorStatementEmpty => 'В этом месяце нет доставленных заказов';

  @override
  String get vendorStatementOrdersTitle => 'Заказы';

  @override
  String vendorStatementDueEach(String amount) {
    return 'Вам: $amount';
  }

  @override
  String get vendorStatementAdjustments => 'Возвраты и компенсации';

  @override
  String vendorAdjustmentRefund(String reference) {
    return 'Возврат по $reference';
  }

  @override
  String vendorAdjustmentCompensation(String reference) {
    return 'Компенсация по $reference';
  }

  @override
  String get vendorPaidByYou => 'Оплачено вами';

  @override
  String get vendorPaidByApp => 'Оплачено приложением';

  @override
  String get vendorComplaintsTitle => 'Жалобы';

  @override
  String get vendorComplaintsEmptyTitle => 'Жалоб нет';

  @override
  String get vendorComplaintsEmptyMessage =>
      'Здесь появятся жалобы, которые вам передаст поддержка приложения.';

  @override
  String vendorComplaintOrder(String reference) {
    return 'Заказ $reference';
  }

  @override
  String get schoolInStaffAppTitle =>
      'Вся ваша работа — в приложении для сотрудников';

  @override
  String get schoolInStaffAppMessage =>
      'Учителя и сотрудники школы пользуются приложением для персонала. Войдите в него с этим же номером.';

  @override
  String get staffAppOnlyMessage =>
      'Это приложение для учителей и сотрудников школы. Ученики и родители пользуются основным приложением школы.';

  @override
  String get teacherAppOnly => 'Для преподавателей академии';

  @override
  String get teacherAppOnlyMessage =>
      'Это приложение для преподавателей академии. Ученики занимаются в основном приложении академии.';

  @override
  String marketLateShort(int minutes) {
    return 'Задержка ~$minutes мин';
  }

  @override
  String marketLateBanner(int minutes, String reason) {
    return 'Задерживаемся примерно на $minutes мин: $reason';
  }

  @override
  String get marketLateIncluded =>
      'Время доставки и получения учитывает задержку.';

  @override
  String get marketLateDemand => 'большой спрос';

  @override
  String get marketLateCouriers => 'мало курьеров';

  @override
  String get marketLateWeather => 'погода';

  @override
  String get vendorLate => 'Задержка';

  @override
  String get vendorLateTitle => 'Задерживаетесь?';

  @override
  String get vendorLateText =>
      'Продолжайте принимать заказы и предупредите клиентов, что ждать дольше. Их время доставки и получения будет с запасом.';

  @override
  String get vendorLateMinutes => 'Дополнительное время';

  @override
  String vendorLateExtra(int minutes) {
    return '+$minutes мин';
  }

  @override
  String get vendorLateReason => 'Причина';

  @override
  String get vendorLateDemand => 'Большой спрос';

  @override
  String get vendorLateCouriers => 'Мало курьеров';

  @override
  String get vendorLateWeather => 'Погода';

  @override
  String get vendorLateOther => 'Другое';

  @override
  String get vendorLateNote => 'Своими словами (увидят клиенты)';

  @override
  String get vendorLateFor => 'На какой срок';

  @override
  String vendorLateForMinutes(int minutes) {
    return '$minutes мин';
  }

  @override
  String vendorLateForHours(int hours) {
    String _temp0 = intl.Intl.pluralLogic(
      hours,
      locale: localeName,
      other: '$hours часа',
      many: '$hours часов',
      few: '$hours часа',
      one: '$hours час',
    );
    return '$_temp0';
  }

  @override
  String get vendorLateUntilEnd => 'Пока не отменю';

  @override
  String get vendorLateSet => 'Сообщить клиентам';

  @override
  String get vendorLateEnd => 'Завершить задержку';

  @override
  String vendorLateUntil(String time) {
    return 'До $time';
  }

  @override
  String get vendorHoursTitle => 'Часы и выходные';

  @override
  String get vendorHoursNote =>
      'Изменения сразу видны в приложении. Команда приложения видит, что вы изменили, и может вернуть всё назад.';

  @override
  String get vendorHoursWeek => 'Каждую неделю';

  @override
  String get vendorHoursHint =>
      'До двух интервалов в день. День без часов — выходной; если время закрытия раньше открытия, работа идёт после полуночи.';

  @override
  String get vendorHoursClosed => 'Закрыто';

  @override
  String get vendorHoursAdd => 'Добавить часы';

  @override
  String get vendorHoursRemove => 'Удалить';

  @override
  String get vendorPrepTitle => 'Время приготовления';

  @override
  String get vendorPrepHint =>
      'Сколько обычно занимает заказ. От этого считается время доставки и получения для клиентов.';

  @override
  String get vendorDaysOff => 'Нерабочие дни';

  @override
  String get vendorDaysOffHint =>
      'Праздники и другие дни, когда вы закрыты весь день. Клиенты увидят, что вы закрыты и когда откроетесь.';

  @override
  String get vendorDaysOffNone => 'Нерабочих дней не запланировано.';

  @override
  String get vendorDaysOffAdd => 'Добавить нерабочие дни';

  @override
  String get vendorHoursSave => 'Сохранить';

  @override
  String get vendorHoursSaved => 'Сохранено. Клиенты уже это видят.';

  @override
  String get signInWithUsername => 'Имя пользователя';

  @override
  String get username => 'Имя пользователя';

  @override
  String get usernameHint =>
      'От 3 до 30 букв, цифр, точек или подчёркиваний; первая — буква.';

  @override
  String get enterUsername =>
      'Выберите имя пользователя из 3–30 букв, цифр, точек или подчёркиваний; первая — буква.';

  @override
  String get signInIntroPasswordStudio => 'Войдите с паролем.';

  @override
  String get forgotPasswordTitle => 'Забыли пароль?';

  @override
  String get forgotPasswordIntro =>
      'Введите эл. почту или телефон вашего аккаунта. Мы пришлём код, чтобы задать новый пароль.';

  @override
  String get newPasswordTitle => 'Придумайте новый пароль';

  @override
  String get newPassword => 'Новый пароль';

  @override
  String get confirmPassword => 'Введите пароль ещё раз';

  @override
  String get passwordsDontMatch => 'Пароли не совпадают.';

  @override
  String get saveAndSignIn => 'Сохранить и войти';

  @override
  String get signInWithCodeInstead => 'Войти по коду';

  @override
  String get signInWithPasswordInstead => 'Войти с паролем';

  @override
  String get createAnAccount => 'Создать аккаунт';

  @override
  String get newHereQuestion => 'Впервые здесь?';

  @override
  String get createAccountIntroCode =>
      'Мы пришлём код для проверки телефона или эл. почты, а затем вы придумаете пароль.';

  @override
  String get changePassword => 'Сменить пароль';

  @override
  String get currentPassword => 'Текущий пароль';

  @override
  String get enterCurrentPassword => 'Введите текущий пароль.';

  @override
  String get passwordChanged =>
      'Пароль изменён. На других телефонах выполнен выход.';

  @override
  String get showPassword => 'Показать пароль';

  @override
  String get hidePassword => 'Скрыть пароль';

  @override
  String newPasswordIntro(int min) {
    return 'Не менее $min символов. На других телефонах будет выполнен выход.';
  }

  @override
  String passwordTooShort(int min) {
    return 'Не менее $min символов';
  }

  @override
  String get accountMemberCard => 'Карта участника';

  @override
  String accountPointsWorth(String value) {
    return 'На сумму $value';
  }

  @override
  String accountPointsToUse(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Ещё $count балла — и их можно тратить',
      many: 'Ещё $count баллов — и их можно тратить',
      few: 'Ещё $count балла — и их можно тратить',
      one: 'Ещё $count балл — и их можно тратить',
    );
    return '$_temp0';
  }

  @override
  String studioGreetingMorning(String name) {
    return 'Доброе утро, $name';
  }

  @override
  String studioGreetingEvening(String name) {
    return 'Добрый вечер, $name';
  }

  @override
  String get studioGreetingMorningAlone => 'Доброе утро';

  @override
  String get studioGreetingEveningAlone => 'Добрый вечер';

  @override
  String learningLessonOf(int current, int total) {
    return 'Проходите · урок $current из $total';
  }

  @override
  String learningMinutesLeft(int minutes) {
    return 'осталось $minutes мин';
  }

  @override
  String get learningStreakTitle => 'Серия занятий';

  @override
  String learningStreakDays(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'дня',
      many: 'дней',
      few: 'дня',
      one: 'день',
    );
    return '$_temp0';
  }

  @override
  String get learningLiveTitle => 'Онлайн-занятие';

  @override
  String learningLiveNow(String time) {
    return 'Сейчас · $time';
  }

  @override
  String learningLiveInMinutes(int minutes, String time) {
    return 'Через $minutes мин · $time';
  }

  @override
  String learningLiveInHours(int hours, String time) {
    return 'Через $hours ч · $time';
  }

  @override
  String learningLiveOn(String day, String time) {
    return '$day · $time';
  }

  @override
  String get learningWeekTitle => 'Эта неделя';

  @override
  String learningWeekUp(int percent) {
    return '+$percent% к прошлой неделе';
  }

  @override
  String learningWeekDown(int percent) {
    return '−$percent% к прошлой неделе';
  }

  @override
  String learningHoursMinutes(int hours, int minutes) {
    return '$hours ч $minutes мин';
  }

  @override
  String learningMinutesOnly(int minutes) {
    return '$minutes мин';
  }

  @override
  String learningLessonShort(int current, int total) {
    return 'Урок $current из $total';
  }

  @override
  String learningLiveAt(String time) {
    return 'ЭФИР В $time';
  }

  @override
  String get learningLiveNowShort => 'В ЭФИРЕ';

  @override
  String get learningStreakShort => 'Серия';

  @override
  String itemRating(String rating) {
    return 'Оценка $rating из 5';
  }

  @override
  String get exploreSearchHint => 'Курс, навык или преподаватель';

  @override
  String get freeCourses => 'Бесплатно';

  @override
  String get courseBadgeNew => 'Новое';

  @override
  String get courseBadgeBestseller => 'Бестселлер';

  @override
  String get certifiedCertificate => 'Официальный сертификат';

  @override
  String get aboutCourse => 'О курсе';

  @override
  String get courseQuestions => 'Вопросы';

  @override
  String saveShare(int percent) {
    return '−$percent%';
  }

  @override
  String get joinNow => 'Записаться';

  @override
  String lessonsDoneOf(int done, int total) {
    return '$done из $total';
  }

  @override
  String certificatesCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count сертификата',
      many: '$count сертификатов',
      few: '$count сертификата',
      one: '$count сертификат',
    );
    return '$_temp0';
  }

  @override
  String get certificatesReady => 'Можно скачать';

  @override
  String get myCoursesLearning => 'В процессе';

  @override
  String get myCoursesFinished => 'Пройдено';

  @override
  String get myCoursesSaved => 'Сохранённые';

  @override
  String statCourses(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'курса',
      many: 'курсов',
      few: 'курса',
      one: 'курс',
    );
    return '$_temp0';
  }

  @override
  String statCertificates(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'сертификата',
      many: 'сертификатов',
      few: 'сертификата',
      one: 'сертификат',
    );
    return '$_temp0';
  }

  @override
  String statHours(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'часа',
      many: 'часов',
      few: 'часа',
      one: 'час',
    );
    return '$_temp0';
  }

  @override
  String get darkModeSwitch => 'Тёмная тема';

  @override
  String get lessonFiles => 'Файлы';

  @override
  String get lessonOverview => 'Обзор';

  @override
  String get upNext => 'Далее';

  @override
  String get quizOpensAfter => 'Откроется после этого урока';

  @override
  String get signInPhoneTitle => 'Вход по телефону';

  @override
  String get signInEmailTitle => 'Вход по эл. почте';

  @override
  String get signInCodeNote => 'Мы пришлём код для входа — пароль не нужен.';

  @override
  String get newAccountShort => 'Новый аккаунт';

  @override
  String get signInCodeShort => 'Код';

  @override
  String get emailShort => 'Эл. почта';

  @override
  String get verificationCodeTitle => 'Код подтверждения';

  @override
  String codeSentDigits(int count, String number) {
    return 'Мы отправили код из $count цифр на $number';
  }

  @override
  String get didntGetCode => 'Не получили код?';

  @override
  String get resendCode => 'Отправить ещё раз';

  @override
  String get confirmAndSignIn => 'Подтвердить и войти';

  @override
  String get courseCartTitle => 'Корзина';

  @override
  String courseCartCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count курса',
      many: '$count курсов',
      few: '$count курса',
      one: '$count курс',
    );
    return '$_temp0';
  }

  @override
  String get courseCartEmpty => 'Здесь появятся выбранные вами курсы.';

  @override
  String get subtotalShort => 'Сумма товаров';

  @override
  String payAmountSecurely(String amount) {
    return 'Оплатить $amount безопасно';
  }

  @override
  String get cardAtCheckout => 'Карта вводится на защищённой странице оплаты';

  @override
  String get chooseCard => 'Выбрать карту';

  @override
  String get anotherCard => 'Другая карта на странице оплаты';

  @override
  String get webPageMediaRefused =>
      'Разрешите доступ к камере и микрофону в настройках телефона, чтобы эта страница могла ими пользоваться.';

  @override
  String get launchWelcome => 'Добро пожаловать в';

  @override
  String liveOrderPlaced(String place) {
    return 'Ваш заказ в «$place»';
  }

  @override
  String liveOrderCooking(String place, String dish) {
    return '«$place» готовит ваше блюдо: $dish';
  }

  @override
  String liveOrderReady(String dish) {
    return 'Готово для курьера: $dish';
  }

  @override
  String liveOrderOnTheWay(String dish) {
    return 'Уже в пути: $dish';
  }

  @override
  String liveOrderPicking(String place) {
    return '«$place» собирает ваш заказ';
  }

  @override
  String liveMarketReady(String place) {
    return 'Ваш заказ из «$place» готов';
  }

  @override
  String liveMarketOnTheWay(String place) {
    return 'Ваш заказ из «$place» в пути';
  }

  @override
  String get liveOrderMin => 'мин';

  @override
  String marketMinutes(String min) {
    return '$min мин';
  }

  @override
  String studioTrackWaiting(String reference) {
    return '$reference: ждём курьера';
  }

  @override
  String studioTrackAssigned(String reference) {
    return '$reference: курьер назначен';
  }

  @override
  String studioTrackPickedUp(String reference) {
    return '$reference: посылка забрана';
  }

  @override
  String studioTrackOnTheWay(String reference) {
    return '$reference: в пути';
  }

  @override
  String studioTrackBringing(String courier, String place) {
    return '$courier везёт посылку: $place';
  }

  @override
  String studioTrackTo(String place) {
    return 'Куда: $place';
  }

  @override
  String get studioTrackButton => 'Отследить';

  @override
  String studioRideArriving(int minutes) {
    return 'Будет через $minutes мин';
  }

  @override
  String get studioRideComing => 'Водитель едет к вам';

  @override
  String get studioRideHere => 'Водитель на месте';

  @override
  String studioRideOnBoard(String place) {
    return 'В пути: $place';
  }

  @override
  String get studioRideSearching => 'Ищем водителя';

  @override
  String studioRideCall(String name) {
    return 'Позвонить $name';
  }

  @override
  String studioSchoolMorning(String name) {
    return 'Доброе утро,\nсемья $name';
  }

  @override
  String studioSchoolEvening(String name) {
    return 'Добрый вечер,\nсемья $name';
  }

  @override
  String studioSchoolCheckedIn(String name, String time) {
    return '$name: приход в $time';
  }

  @override
  String studioSchoolLeft(String name, String time) {
    return '$name: уход в $time';
  }

  @override
  String studioSchoolNotYet(String name) {
    return '$name: в школе пока нет';
  }

  @override
  String studioSchoolAway(String name) {
    return '$name: сегодня отсутствует';
  }

  @override
  String get studioSchoolOnTime => 'Вовремя · вход';

  @override
  String get studioSchoolLate => 'Опоздание · вход';

  @override
  String studioSchoolNow(String subject, String teacher) {
    return 'Сейчас · $subject, $teacher';
  }

  @override
  String studioSchoolNowAlone(String subject) {
    return 'Сейчас · $subject';
  }

  @override
  String studioSchoolNext(String subject, String time) {
    return 'Далее: $subject в $time';
  }

  @override
  String studioSchoolFirst(String subject, String time) {
    return 'Первый урок · $subject в $time';
  }

  @override
  String get studioSchoolLastLesson => 'Последний урок дня';

  @override
  String get studioSchoolLessonsOver => 'Уроки на сегодня закончились';

  @override
  String studioSchoolLessonsEnded(String time) {
    return 'Последний закончился в $time';
  }

  @override
  String studioSchoolBusLeaves(String time) {
    return 'Автобус домой уходит в $time';
  }

  @override
  String studioSchoolBusComing(String minutes) {
    return 'Автобус в пути · $minutes мин';
  }

  @override
  String studioSchoolBusRoute(String route, String stop) {
    return '$route · остановка $stop';
  }

  @override
  String studioSchoolOnBus(String name) {
    return '$name в автобусе';
  }

  @override
  String get studioSchoolFollowBus => 'Следить за автобусом';

  @override
  String get studioSchoolMinutes => 'мин';

  @override
  String get studioSchoolDayOff => 'Сегодня занятий нет';

  @override
  String get travelTabExplore => 'Обзор';

  @override
  String get travelTabStays => 'Жильё';

  @override
  String get travelTabFlights => 'Рейсы';

  @override
  String get travelTabTrips => 'Поездки';

  @override
  String get travelTabSaved => 'Избранное';

  @override
  String get travelTabBookings => 'Брони';

  @override
  String get travelTabAlerts => 'Оповещения';

  @override
  String get travelTabSearch => 'Поиск';

  @override
  String get travelTabHelp => 'Помощь';

  @override
  String get travelMorning => 'Доброе утро';

  @override
  String get travelAfternoon => 'Добрый день';

  @override
  String get travelEvening => 'Добрый вечер';

  @override
  String travelGreeting(String part, String name) {
    return '$part, $name';
  }

  @override
  String get travelExploreTitle => 'Где начнётся новая история?';

  @override
  String get travelHeroPhoto => 'Место, куда поехать';

  @override
  String get travelStayFlight => 'Отель + перелёт';

  @override
  String get travelFrom => 'Откуда';

  @override
  String get travelTo => 'Куда';

  @override
  String get travelWhereTo => 'Куда едем?';

  @override
  String get travelAnywhere => 'Куда угодно';

  @override
  String get travelDates => 'Даты';

  @override
  String travelDatesNights(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Даты · $count ночи',
      many: 'Даты · $count ночей',
      few: 'Даты · $count ночи',
      one: 'Даты · $count ночь',
    );
    return '$_temp0';
  }

  @override
  String get travelTravellers => 'Путешественники';

  @override
  String get travelGuestsLabel => 'Гости';

  @override
  String get travelRoomsLabel => 'Номера';

  @override
  String get travelTravellersLabel => 'Путешественники';

  @override
  String get travelPeopleLabel => 'Люди';

  @override
  String get travelNightsLabel => 'Ночи';

  @override
  String get travelFindTrip => 'Найти поездку';

  @override
  String get travelSearchStays => 'Найти жильё';

  @override
  String get travelSearchFlights => 'Найти рейсы';

  @override
  String get travelTogether => 'Перелёт + отель вместе';

  @override
  String get travelOneBooking => 'одна бронь, одна цена';

  @override
  String get travelTrending => 'Популярное в этом месяце';

  @override
  String get travelSeeAll => 'Все';

  @override
  String travelTripFrom(String price) {
    return 'Отель + перелёт от $price';
  }

  @override
  String travelNightFrom(String price) {
    return 'Жильё от $price за ночь';
  }

  @override
  String travelHotelsCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count отеля',
      many: '$count отелей',
      few: '$count отеля',
      one: '$count отель',
    );
    return '$_temp0';
  }

  @override
  String travelAlertDropped(String route, String amount) {
    return '$route: дешевле на $amount';
  }

  @override
  String travelAlertNow(String price) {
    return 'Ваше оповещение · теперь от $price';
  }

  @override
  String get travelPriceAlerts => 'Оповещения о ценах';

  @override
  String get travelMember => 'Участник';

  @override
  String travelMemberPrices(int percent) {
    return 'Цены для участников · −$percent%';
  }

  @override
  String travelMemberOff(int percent) {
    return 'Цена для участников · −$percent%';
  }

  @override
  String get travelMemberPrice => 'Цена для участников';

  @override
  String get travelStaysTitle => 'Отдых, который';

  @override
  String get travelStaysTitleEnd => 'не забудется.';

  @override
  String get travelFlightsTitle => 'Всё небо —';

  @override
  String get travelFlightsTitleEnd => 'в одном поиске.';

  @override
  String get travelAll => 'Все';

  @override
  String travelFeaturedIn(String city) {
    return 'Рекомендуем · $city';
  }

  @override
  String travelPerNight(String price) {
    return '$price / ночь';
  }

  @override
  String get travelReturn => 'Туда и обратно';

  @override
  String get travelOneWay => 'В одну сторону';

  @override
  String get travelDepart => 'Вылет';

  @override
  String get travelSwap => 'Поменять местами';

  @override
  String get travelDirectOnly => 'Только прямые';

  @override
  String travelAdults(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count взрослого',
      many: '$count взрослых',
      few: '$count взрослых',
      one: '$count взрослый',
    );
    return '$_temp0';
  }

  @override
  String travelAdultsEconomy(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count взрослого · эконом',
      many: '$count взрослых · эконом',
      few: '$count взрослых · эконом',
      one: '$count взрослый · эконом',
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
      few: '$count гостя',
      one: '$count гость',
    );
    return '$_temp0';
  }

  @override
  String travelRooms(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count номера',
      many: '$count номеров',
      few: '$count номера',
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
      many: '$guests · $rooms номеров',
      few: '$guests · $rooms номера',
      one: '$guests · $rooms номер',
    );
    return '$_temp0';
  }

  @override
  String travelPeople(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count человека',
      many: '$count человек',
      few: '$count человека',
      one: '$count человек',
    );
    return '$_temp0';
  }

  @override
  String travelTravellersCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count путешественника',
      many: '$count путешественников',
      few: '$count путешественника',
      one: '$count путешественник',
    );
    return '$_temp0';
  }

  @override
  String travelNights(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count ночи',
      many: '$count ночей',
      few: '$count ночи',
      one: '$count ночь',
    );
    return '$_temp0';
  }

  @override
  String get travelPickDates => 'Выберите даты, чтобы увидеть цены.';

  @override
  String get travelLess => 'Меньше';

  @override
  String get travelMore => 'Больше';

  @override
  String get travelDone => 'Готово';

  @override
  String get travelChoose => 'Выбрать';

  @override
  String get travelSearchPlaces => 'Город или аэропорт';

  @override
  String get travelNoPlaces => 'Ничего не найдено. Попробуйте другое название.';

  @override
  String get travelAmenityPool => 'Бассейн';

  @override
  String get travelAmenitySpa => 'Спа';

  @override
  String get travelAmenityWifi => 'Бесплатный Wi-Fi';

  @override
  String get travelAmenityBreakfast => 'Завтрак';

  @override
  String get travelAmenityShuttle => 'Трансфер из аэропорта';

  @override
  String get travelAmenityGym => 'Фитнес-клуб';

  @override
  String get travelAmenityParking => 'Парковка';

  @override
  String get travelAmenityBeach => 'Пляж';

  @override
  String get travelAmenityRestaurant => 'Ресторан';

  @override
  String get travelAmenityBar => 'Бар';

  @override
  String get travelAmenityAirConditioning => 'Кондиционер';

  @override
  String get travelAmenityFamily => 'Семейные номера';

  @override
  String get travelAmenityPets => 'Можно с животными';

  @override
  String get travelAmenityAccessible => 'Доступная среда';

  @override
  String get travelAmenityKitchen => 'Кухня';

  @override
  String get travelAmenityView => 'Вид';

  @override
  String get travelKindResort => 'Курортный отель';

  @override
  String get travelKindBoutique => 'Бутик-отель';

  @override
  String get travelKindApartments => 'Апартаменты';

  @override
  String get travelKindVilla => 'Вилла';

  @override
  String get travelKindHostel => 'Хостел';

  @override
  String get travelKindGuesthouse => 'Гостевой дом';

  @override
  String get travelKindHotel => 'Отель';

  @override
  String get travelBoardBreakfast => 'Завтрак включён';

  @override
  String get travelBoardHalf => 'Полупансион';

  @override
  String get travelBoardFull => 'Полный пансион';

  @override
  String get travelBoardAll => 'Всё включено';

  @override
  String get travelBoardRoomOnly => 'Без питания';

  @override
  String get travelStatusOnTime => 'По расписанию';

  @override
  String get travelStatusDelayed => 'Задержан';

  @override
  String get travelStatusBoarding => 'Посадка';

  @override
  String get travelStatusDeparted => 'Вылетел';

  @override
  String get travelStatusLanded => 'Приземлился';

  @override
  String get travelStatusCancelled => 'Отменено';

  @override
  String get travelStatusScheduled => 'Запланирован';

  @override
  String get travelRequestLate => 'Поздний заезд';

  @override
  String get travelRequestEarly => 'Ранний заезд';

  @override
  String get travelRequestHighFloor => 'Высокий этаж';

  @override
  String get travelRequestQuiet => 'Тихий номер';

  @override
  String get travelRequestPickup => 'Встреча в аэропорту';

  @override
  String get travelRequestTwin => 'Две односпальные кровати';

  @override
  String get travelRequestAccessible => 'Номер для людей с инвалидностью';

  @override
  String travelLineNights(int count, String unit) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count ночи × $unit',
      many: '$count ночей × $unit',
      few: '$count ночи × $unit',
      one: '$count ночь × $unit',
    );
    return '$_temp0';
  }

  @override
  String travelLineFare(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Тариф · $count путешественника',
      many: 'Тариф · $count путешественников',
      few: 'Тариф · $count путешественника',
      one: 'Тариф · $count путешественник',
    );
    return '$_temp0';
  }

  @override
  String get travelLineSeats => 'Места';

  @override
  String travelLineBags(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count доп. места багажа',
      many: '$count доп. мест багажа',
      few: '$count доп. места багажа',
      one: '$count доп. место багажа',
    );
    return '$_temp0';
  }

  @override
  String travelLineMeals(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count питания',
      many: '$count питаний',
      few: '$count питания',
      one: '$count питание',
    );
    return '$_temp0';
  }

  @override
  String get travelLineTransfer => 'Трансфер из аэропорта';

  @override
  String get travelLineTaxes => 'Налоги и сборы';

  @override
  String get travelLineMember => 'Цена для участников';

  @override
  String get travelLineBundle => 'Выгода «отель + перелёт»';

  @override
  String get travelLineChangeFee => 'Плата за изменение';

  @override
  String get travelSaveHotel => 'Сохранить';

  @override
  String get travelUnsave => 'Убрать из избранного';

  @override
  String get travelScoreExceptional => 'Великолепно';

  @override
  String get travelScoreSuperb => 'Превосходно';

  @override
  String get travelScoreVeryGood => 'Очень хорошо';

  @override
  String get travelScoreGood => 'Хорошо';

  @override
  String get travelScorePleasant => 'Приятно';

  @override
  String travelReviews(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count отзыва',
      many: '$count отзывов',
      few: '$count отзыва',
      one: '$count отзыв',
    );
    return '$_temp0';
  }

  @override
  String travelStars(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count звезды',
      many: '$count звёзд',
      few: '$count звезды',
      one: '$count звезда',
    );
    return '$_temp0';
  }

  @override
  String get travelFreeCancellation => 'Бесплатная отмена';

  @override
  String travelNightsTaxes(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count ночи, налоги включены',
      many: '$count ночей, налоги включены',
      few: '$count ночи, налоги включены',
      one: '$count ночь, налоги включены',
    );
    return '$_temp0';
  }

  @override
  String travelNightsAtHotel(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count ночи · оплата в отеле',
      many: '$count ночей · оплата в отеле',
      few: '$count ночи · оплата в отеле',
      one: '$count ночь · оплата в отеле',
    );
    return '$_temp0';
  }

  @override
  String get travelANight => 'за ночь';

  @override
  String travelStaysCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count варианта',
      many: '$count вариантов',
      few: '$count варианта',
      one: '$count вариант',
      zero: 'Нет вариантов',
    );
    return '$_temp0';
  }

  @override
  String travelSortedBy(String sort) {
    return 'сортировка: $sort';
  }

  @override
  String get travelSort => 'Сортировать';

  @override
  String get travelSortRecommended => 'Рекомендуемые';

  @override
  String get travelSortPrice => 'Сначала дешёвые';

  @override
  String get travelSortScore => 'Оценка гостей';

  @override
  String get travelSortStars => 'Звёзды';

  @override
  String get travelSuperbPlus => 'Превосходно 9+';

  @override
  String get travelShowMap => 'Карта';

  @override
  String get travelBackToList => 'Список';

  @override
  String travelMapCount(int count, int nights) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count варианта · цены за $nights ноч.',
      many: '$count вариантов · цены за $nights ноч.',
      few: '$count варианта · цены за $nights ноч.',
      one: '$count вариант · цены за $nights ноч.',
      zero: 'Нет вариантов',
    );
    return '$_temp0';
  }

  @override
  String travelPinNights(String price, int nights) {
    String _temp0 = intl.Intl.pluralLogic(
      nights,
      locale: localeName,
      other: '$price · $nights ночи',
      many: '$price · $nights ночей',
      few: '$price · $nights ночи',
      one: '$price · $nights ночь',
    );
    return '$_temp0';
  }

  @override
  String get travelView => 'Открыть';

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
    return '$name · проживание: $stayed';
  }

  @override
  String get travelOverall => 'Общая';

  @override
  String get travelScoreStaff => 'Персонал';

  @override
  String get travelScoreClean => 'Чистота';

  @override
  String get travelScoreLocation => 'Расположение';

  @override
  String get travelScoreValue => 'Цена и качество';

  @override
  String travelCheckInOut(String checkIn, String checkOut) {
    return 'Заезд с $checkIn · выезд до $checkOut';
  }

  @override
  String get travelChooseRoom => 'Выбрать номер';

  @override
  String get travelChooseYourRoom => 'Выберите номер';

  @override
  String get travelFromANight => 'от, за ночь';

  @override
  String travelSleeps(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Мест для сна: $count',
      many: 'Мест для сна: $count',
      few: 'Мест для сна: $count',
      one: 'Мест для сна: $count',
    );
    return '$_temp0';
  }

  @override
  String travelLeftAtPrice(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'По этой цене осталось $count',
      many: 'По этой цене осталось $count',
      few: 'По этой цене осталось $count',
      one: 'По этой цене остался $count',
    );
    return '$_temp0';
  }

  @override
  String get travelMostChosen => 'Выбирают чаще всего';

  @override
  String get travelSoldOut => 'Нет мест на ваши даты';

  @override
  String get travelNoRooms => 'На эти даты нет свободных номеров.';

  @override
  String get travelNonRefundable => 'Без возврата';

  @override
  String travelFreeCancelUntil(String day) {
    return 'Бесплатная отмена до $day';
  }

  @override
  String get travelPayNowOrAtHotel => 'Оплатить сейчас или в отеле';

  @override
  String get travelPayAtHotel => 'Оплата в отеле';

  @override
  String get travelPayNow => 'Оплатить';

  @override
  String get travelReserve => 'Забронировать';

  @override
  String get travelTotalPrice => 'Общая стоимость';

  @override
  String get travelNoStays => 'Жильё не найдено';

  @override
  String get travelNoStaysText => 'Измените даты или уберите часть фильтров.';

  @override
  String get travelNoSaved => 'Пока ничего не сохранено';

  @override
  String get travelNoSavedText =>
      'Нажмите на сердечко, чтобы сохранить вариант здесь.';

  @override
  String get travelSavedSignIn => 'Войдите, чтобы увидеть сохранённое жильё';

  @override
  String get travelSavedSignInText =>
      'Сохранённое жильё доступно на любом телефоне.';

  @override
  String get travelMessageHotel => 'Написать в отель';

  @override
  String get travelDirect => 'Прямой';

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
    return '$hours ч $minutes мин';
  }

  @override
  String travelBothWays(String stops) {
    return '$stops в обе стороны';
  }

  @override
  String get travelCalendar => 'Календарь';

  @override
  String get travelPriceGraph => 'График цен';

  @override
  String travelReturnPricesFor(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Цены туда-обратно за $count · эконом',
      many: 'Цены туда-обратно за $count · эконом',
      few: 'Цены туда-обратно за $count · эконом',
      one: 'Цены туда-обратно за $count · эконом',
    );
    return '$_temp0';
  }

  @override
  String travelOneWayPricesFor(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Цены в одну сторону за $count · эконом',
      many: 'Цены в одну сторону за $count · эконом',
      few: 'Цены в одну сторону за $count · эконом',
      one: 'Цены в одну сторону за $count · эконом',
    );
    return '$_temp0';
  }

  @override
  String get travelPreviousMonth => 'Предыдущий месяц';

  @override
  String get travelNextMonth => 'Следующий месяц';

  @override
  String get travelLowest => 'Минимальная';

  @override
  String get travelAverage => 'Средняя';

  @override
  String get travelHigher => 'Выше средней';

  @override
  String travelLeaveInstead(String day, String saving) {
    return 'Вылетите $day и сэкономьте $saving';
  }

  @override
  String travelSameNights(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Тоже $count ночи',
      many: 'Тоже $count ночей',
      few: 'Тоже $count ночи',
      one: 'Тоже $count ночь',
    );
    return '$_temp0';
  }

  @override
  String travelFromPerPerson(String price) {
    return 'от $price с человека';
  }

  @override
  String get travelShowFlights => 'Показать рейсы';

  @override
  String get travelNoFlightsMonth => 'В этом месяце рейсов нет';

  @override
  String get travelPricesAre => 'Цены';

  @override
  String get travelLow => 'низкие';

  @override
  String get travelHigh => 'высокие';

  @override
  String get travelTypical => 'обычные';

  @override
  String get travelForYourDates => 'на ваши даты';

  @override
  String travelUsually(String from, String to) {
    return 'Обычно $from–$to на эти даты';
  }

  @override
  String get travelBest => 'Лучшие';

  @override
  String get travelCheapest => 'Дешевле';

  @override
  String get travelFastest => 'Быстрее';

  @override
  String get travelTrack => 'Отследить';

  @override
  String get travelTracking => 'Мы сообщим, когда цена снизится.';

  @override
  String get travelSignInToWatch => 'Войдите, чтобы следить за ценами.';

  @override
  String get travelPerPerson => 'с человека';

  @override
  String get travelPerPersonReturn => 'с человека, туда и обратно';

  @override
  String get travelFreeChanges => 'Бесплатное изменение';

  @override
  String get travelCabinOnly => 'Только ручная кладь';

  @override
  String travelCabinBag(int kg) {
    return 'Ручная кладь + багаж $kg кг';
  }

  @override
  String get travelNoFlights => 'Рейсы не найдены';

  @override
  String get travelNoFlightsText => 'Попробуйте другие даты или аэропорт.';

  @override
  String get travelOut => 'Туда';

  @override
  String get travelWifi => 'Wi-Fi';

  @override
  String get travelMeal => 'Питание';

  @override
  String travelTerminal(String terminal) {
    return 'Терминал $terminal';
  }

  @override
  String get travelChooseFare => 'Выберите тариф';

  @override
  String get travelBestValue => 'Выгоднее всего';

  @override
  String travelSeatsLeft(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Осталось $count места',
      many: 'Осталось $count мест',
      few: 'Осталось $count места',
      one: 'Осталось $count место',
    );
    return '$_temp0';
  }

  @override
  String travelCabinKg(int kg) {
    return 'Ручная кладь $kg кг';
  }

  @override
  String travelBagsKg(int count, int kg) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count места багажа по $kg кг',
      many: '$count мест багажа по $kg кг',
      few: '$count места багажа по $kg кг',
      one: '$count место багажа · $kg кг',
    );
    return '$_temp0';
  }

  @override
  String get travelNoCheckedBag => 'Без багажа';

  @override
  String travelChangeFor(String fee) {
    return 'Изменение за $fee';
  }

  @override
  String get travelNoChanges => 'Без изменений';

  @override
  String get travelFullRefund => 'Полный возврат денег';

  @override
  String get travelRefundAtFee => 'Возврат за плату';

  @override
  String get travelNoRefund => 'Без возврата';

  @override
  String get travelAnySeat => 'Любое место включено';

  @override
  String get travelStandardSeat => 'Стандартное место включено';

  @override
  String get travelSeatAtFee => 'Место за плату';

  @override
  String travelFareTravellers(String fare, int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$fare · $count путешественника',
      many: '$fare · $count путешественников',
      few: '$fare · $count путешественника',
      one: '$fare · $count путешественник',
    );
    return '$_temp0';
  }

  @override
  String get travelChooseSeats => 'Выбрать места';

  @override
  String get travelContinue => 'Продолжить';

  @override
  String get travelChooseFlightFirst => 'Сначала выберите рейс';

  @override
  String travelSeatsOn(String route) {
    return 'Места · $route';
  }

  @override
  String get travelSeatsAtAirport => 'На этом рейсе места выдаются в аэропорту';

  @override
  String get travelFree => 'Свободно';

  @override
  String get travelTaken => 'Занято';

  @override
  String travelExtraLegroom(String price) {
    return 'Больше места для ног · $price';
  }

  @override
  String travelSeatTaken(String id) {
    return '$id, занято';
  }

  @override
  String travelSeatExtra(String id) {
    return '$id, больше места для ног';
  }

  @override
  String travelSeatFee(String price) {
    return 'Выбор места по этому тарифу стоит $price';
  }

  @override
  String get travelSeatsNext =>
      'Это можно пропустить: места выдаются при регистрации.';

  @override
  String get travelBagsMeals => 'Багаж и питание';

  @override
  String get travelBagsMealsText =>
      'Добавьте сейчас — дешевле, чем в аэропорту.';

  @override
  String get travelExtraBags => 'Дополнительный багаж';

  @override
  String travelExtraBagsText(int legs) {
    String _temp0 = intl.Intl.pluralLogic(
      legs,
      locale: localeName,
      other: 'За каждый перелёт, за одно место',
      many: 'За каждый перелёт, за одно место',
      few: 'За каждый перелёт, за одно место',
      one: 'За перелёт, за одно место',
    );
    return '$_temp0';
  }

  @override
  String get travelMeals => 'Питание';

  @override
  String travelMealsText(int legs) {
    String _temp0 = intl.Intl.pluralLogic(
      legs,
      locale: localeName,
      other: 'Горячее питание на каждом рейсе',
      many: 'Горячее питание на каждом рейсе',
      few: 'Горячее питание на каждом рейсе',
      one: 'Горячее питание на борту',
    );
    return '$_temp0';
  }

  @override
  String get travelAtAirport => 'В аэропорту';

  @override
  String get travelNoTripFlight => 'На эти даты нет рейсов. Выберите другие.';

  @override
  String get travelNoTripStay => 'В этом городе нет жилья на эти даты.';

  @override
  String get travelWatchTrip => 'Следить за ценой поездки';

  @override
  String get travelOnePrice => 'Одна цена';

  @override
  String travelOnePriceText(int count, int nights) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other:
          '$count путешественника · перелёт, проживание ($nights ноч.) и налоги',
      many:
          '$count путешественников · перелёт, проживание ($nights ноч.) и налоги',
      few:
          '$count путешественника · перелёт, проживание ($nights ноч.) и налоги',
      one:
          '$count путешественник · перелёт, проживание ($nights ноч.) и налоги',
    );
    return '$_temp0';
  }

  @override
  String travelSave(String amount) {
    return 'Экономия $amount';
  }

  @override
  String get travelChange => 'Изменить';

  @override
  String travelBagIncluded(int kg) {
    return 'Багаж $kg кг включён';
  }

  @override
  String get travelStay => 'Проживание';

  @override
  String get travelTransfer => 'Трансфер из аэропорта';

  @override
  String travelTotalFor(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Итого за $count путешественника',
      many: 'Итого за $count путешественников',
      few: 'Итого за $count путешественников',
      one: 'Итого за $count путешественника',
    );
    return '$_temp0';
  }

  @override
  String get travelReserveTrip => 'Забронировать поездку';

  @override
  String get travelConfirmPay => 'Подтвердить и оплатить';

  @override
  String get travelSecureCheckout => 'Безопасная оплата';

  @override
  String get travelGuest => 'Гость';

  @override
  String get travelTravellersAsPassport => 'Путешественники, как в паспорте';

  @override
  String get travelSavedTraveller => 'Сохранено';

  @override
  String travelFirstName(int n) {
    return 'Имя (путешественник $n)';
  }

  @override
  String get travelLastName => 'Фамилия';

  @override
  String get travelNamesNeeded => 'Введите имена всех путешественников.';

  @override
  String get travelAtHotelText => 'Сейчас платить не нужно. Оплата в отеле.';

  @override
  String get travelPayNowText => 'Дальше вы оплатите на защищённой странице.';

  @override
  String get travelConfirmAtHotel => 'Подтвердить бронь';

  @override
  String travelConfirmAndPay(String total) {
    return 'Подтвердить и оплатить $total';
  }

  @override
  String get travelTotal => 'Итого';

  @override
  String travelFreeCancelUntilHotel(String day) {
    return 'Бесплатная отмена до $day · полный возврат';
  }

  @override
  String get travelBooked => 'Забронировано. Хорошей поездки!';

  @override
  String get travelTripsSignIn => 'Войдите, чтобы увидеть поездки';

  @override
  String get travelBookingsSignIn => 'Войдите, чтобы увидеть брони';

  @override
  String get travelTripsSignInText =>
      'Ваши брони, посадочные талоны и изменения — в одном месте.';

  @override
  String get travelNoTrips => 'Поездок пока нет';

  @override
  String get travelNoTripsText =>
      'Когда вы что-то забронируете, поездка появится здесь.';

  @override
  String get travelAwaitingPayment => 'Ждёт оплаты';

  @override
  String get travelCancelled => 'Отменён';

  @override
  String get travelCompleted => 'Пройденные';

  @override
  String get travelConfirmed => 'Подтверждена';

  @override
  String get travelCheckIn => 'Регистрация';

  @override
  String get travelBack => 'Назад';

  @override
  String travelTripsUpcoming(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Ваша следующая поездка · впереди $count',
      many: 'Ваша следующая поездка · впереди $count',
      few: 'Ваша следующая поездка · впереди $count',
      one: 'Ваша следующая поездка · впереди $count',
    );
    return '$_temp0';
  }

  @override
  String get travelManage => 'Управление бронью';

  @override
  String travelStartsIn(int days, int hours) {
    String _temp0 = intl.Intl.pluralLogic(
      days,
      locale: localeName,
      other: 'Начало через $days дня $hours ч',
      many: 'Начало через $days дней $hours ч',
      few: 'Начало через $days дня $hours ч',
      one: 'Начало через $days день $hours ч',
      zero: 'Начало через $hours ч',
    );
    return '$_temp0';
  }

  @override
  String travelPayDue(String amount) {
    return 'Оплатить $amount';
  }

  @override
  String get travelReviewStay => 'Оцените проживание';

  @override
  String get travelTerminalLabel => 'Терминал';

  @override
  String get travelGate => 'Выход';

  @override
  String get travelSeatsLabel => 'Места';

  @override
  String get travelBoards => 'Посадка с';

  @override
  String get travelBoardingPasses => 'Посадочные талоны';

  @override
  String get travelPassesLater => 'Открываются за 48 часов до вылета.';

  @override
  String travelPassOf(int n, int total) {
    return '$n из $total';
  }

  @override
  String travelGateStatus(String gate, String status) {
    return 'Выход $gate · $status';
  }

  @override
  String get travelSeat => 'Место';

  @override
  String get travelGroup => 'Группа';

  @override
  String get travelPassenger => 'Пассажир';

  @override
  String get travelClass => 'Стоимость';

  @override
  String get travelPassCode => 'Код посадочного талона';

  @override
  String get travelWorksOffline => 'Работает офлайн';

  @override
  String get travelKeptOffline =>
      'Хранится на этом телефоне и открывается без интернета.';

  @override
  String get travelChangeSeat => 'Сменить место';

  @override
  String travelPaid(String amount) {
    return 'Оплачено: $amount';
  }

  @override
  String travelDue(String amount) {
    return 'К оплате: $amount';
  }

  @override
  String travelRefund(String amount) {
    return 'Возврат: $amount';
  }

  @override
  String get travelChangeDates => 'Изменить даты';

  @override
  String get travelChangeDatesText =>
      'Тот же номер, если он свободен на новые даты.';

  @override
  String get travelChanged => 'Бронь изменена.';

  @override
  String travelChangeSeatOn(String number) {
    return 'Сменить места на рейсе $number';
  }

  @override
  String travelSeatsOf(String seats) {
    return 'Места: $seats';
  }

  @override
  String get travelCancelTitle => 'Отменить эту бронь?';

  @override
  String get travelCancelNoRefund => 'По этой брони деньги не возвращаются.';

  @override
  String travelCancelRefund(String amount) {
    return 'Вам вернут $amount.';
  }

  @override
  String get travelCancelBooking => 'Отменить бронь';

  @override
  String get travelCancelledDone => 'Бронь отменена.';

  @override
  String travelCancelledRefund(String amount) {
    return 'Отменено · возвращено $amount';
  }

  @override
  String travelTravellerN(int n) {
    return 'Путешественник $n';
  }

  @override
  String get travelTripCouple => 'Пара';

  @override
  String get travelTripFamily => 'Семья';

  @override
  String get travelTripFriends => 'Друзья';

  @override
  String get travelTripSolo => 'Соло';

  @override
  String get travelTripBusiness => 'Командировка';

  @override
  String get travelReviewWords => 'Несколько слов для других гостей';

  @override
  String get travelSendReview => 'Отправить отзыв';

  @override
  String get travelThanksReview => 'Спасибо за отзыв.';

  @override
  String get travelAlertsSignIn => 'Войдите, чтобы следить за ценами';

  @override
  String get travelAlertsSignInText =>
      'Мы следим за выбранными маршрутами и сообщим, когда цена снизится.';

  @override
  String get travelAlertsEyebrow => 'Мы следим — вы отдыхаете';

  @override
  String get travelNewAlert => 'Новое';

  @override
  String get travelNoAlerts => 'Оповещений о ценах пока нет';

  @override
  String get travelNoAlertsText =>
      'Добавьте маршрут, и мы сообщим, когда он подешевеет.';

  @override
  String travelAnywhereUnder(String price) {
    return 'Куда угодно дешевле $price';
  }

  @override
  String travelStayAndFlightTo(String city) {
    return '$city · отель + перелёт';
  }

  @override
  String travelFromCity(String city) {
    return 'Из города $city';
  }

  @override
  String get travelAnyDates => 'любые даты';

  @override
  String travelAnyDatesIn(String month) {
    return 'любые даты, $month';
  }

  @override
  String travelChangeSince(String change) {
    return '$change на сегодня';
  }

  @override
  String get travelNothingOnSale => 'Сейчас ничего не продаётся';

  @override
  String get travelFewSeatsAtPrice => 'По этой цене осталось мало мест.';

  @override
  String get travelPriceDropped => 'Цена снизилась.';

  @override
  String get travelWeWatch =>
      'Мы проверяем цену каждый день и сообщим, когда она снизится.';

  @override
  String get travelGoodTimeToBook => 'Самое время бронировать.';

  @override
  String get travelSeeTrip => 'Открыть поездку';

  @override
  String get travelSeeFlights => 'Смотреть рейсы';

  @override
  String travelNewMatches(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count новых',
      many: '$count новых',
      few: '$count новых',
      one: '$count новое',
      zero: 'Пока ничего нет',
    );
    return '$_temp0';
  }

  @override
  String get travelStopWatching => 'Не следить';

  @override
  String get travelChooseRoute => 'Выберите маршрут для отслеживания.';

  @override
  String get travelChooseMax => 'Укажите максимальную цену.';

  @override
  String get travelAlertRoute => 'Маршрут';

  @override
  String get travelAlertTrip => 'Отель + перелёт';

  @override
  String get travelAlertAnywhere => 'Куда угодно';

  @override
  String travelMaxPrice(String currency) {
    return 'Максимальная цена ($currency)';
  }

  @override
  String get travelWhen => 'Когда';

  @override
  String get travelWatchPrice => 'Следить за ценой';

  @override
  String get travelTravellersCabin => 'Путешественники и класс';

  @override
  String studioStoryOf(int index, int total) {
    return 'История $index из $total';
  }

  @override
  String get studioStoryOpen => 'Открыть';

  @override
  String get studioTickerPaused => 'Пауза';

  @override
  String get studioVideoPlay => 'Воспроизвести видео';

  @override
  String get studioVideoPause => 'Приостановить видео';

  @override
  String studioCompareLabel(String before, String after) {
    return 'До и после: $before и $after';
  }

  @override
  String get studioCompareHandle => 'Потяните, чтобы сравнить';

  @override
  String get studioPremiumMonthly => 'Ежемесячно';

  @override
  String get studioPremiumYearly => 'На год';

  @override
  String get studioPremiumPerMonth => '/ мес.';

  @override
  String get studioPremiumPerYear => '/ год';

  @override
  String get studioPremiumPopular => 'Самый популярный';

  @override
  String studioPremiumStars(int rating) {
    return '$rating из 5 звёзд';
  }

  @override
  String studioPremiumProgress(String label, int value) {
    return '$label: $value процентов';
  }

  @override
  String studioPremiumStep(int number, int count) {
    return 'Шаг $number из $count';
  }

  @override
  String get studioPremiumCurrentStep => 'Текущий шаг';

  @override
  String get studioMapSign => 'TAXI';

  @override
  String studioMapMinutes(int minutes) {
    return '$minutes мин';
  }

  @override
  String get studioMapPickup => 'Подача';

  @override
  String studioMapEta(String name, int minutes) {
    return '$name · $minutes мин';
  }

  @override
  String get studioTripNext => 'Ваша следующая поездка';

  @override
  String studioTripIn(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Через $count дня',
      many: 'Через $count дней',
      few: 'Через $count дня',
      one: 'Через $count день',
      zero: 'Сегодня',
    );
    return '$_temp0';
  }

  @override
  String studioTripDaysTo(int count, String city) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'дня до: $city',
      many: 'дней до: $city',
      few: 'дня до: $city',
      one: 'день до: $city',
    );
    return '$_temp0';
  }

  @override
  String studioTripStay(String nights, String hotel) {
    return '$nights · $hotel';
  }

  @override
  String get studioTripTransfer => 'Трансфер';

  @override
  String get studioTripPass => 'Посадочный';

  @override
  String get studioMinutesShort => 'мин';

  @override
  String get studioTaxiNearestFree => 'Ближайшее свободное такси';

  @override
  String studioTaxisAroundLive(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count такси рядом, в реальном времени',
      many: '$count такси рядом, в реальном времени',
      few: '$count такси рядом, в реальном времени',
      one: '$count такси рядом, в реальном времени',
    );
    return '$_temp0';
  }

  @override
  String studioTaxisFreeAround(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'свободных такси рядом.',
      many: 'свободных такси рядом.',
      few: 'свободных такси рядом.',
      one: 'свободное такси рядом.',
    );
    return '$_temp0';
  }

  @override
  String get studioRideOnTheWayShort => 'В пути';

  @override
  String studioTripVia(String via) {
    return 'через $via';
  }

  @override
  String get learningResumeLesson => 'Продолжить урок';

  @override
  String learningPercentOfCourse(int percent) {
    return '$percent% курса';
  }

  @override
  String get liveLookMinAway => 'мин до прибытия';

  @override
  String get liveLookLive => 'Прямо сейчас';

  @override
  String liveLookStep(int step) {
    return 'шаг $step из 4';
  }

  @override
  String liveLookOnItsWayFrom(String place) {
    return '$place: уже в пути';
  }

  @override
  String liveLookItems(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count товара',
      many: '$count товаров',
      few: '$count товара',
      one: '$count товар',
    );
    return '$_temp0';
  }

  @override
  String liveLookHeading(String name, String place) {
    return '$name едет: $place';
  }

  @override
  String get liveStatePlaced => 'Оформлен';

  @override
  String get liveStateCooking => 'Готовится';

  @override
  String get liveStatePacking => 'Упаковывается';

  @override
  String get liveStateReady => 'Готов';

  @override
  String get liveStateOnItsWay => 'В пути';

  @override
  String get liveStatePickedUp => 'Забран';

  @override
  String get liveStateDelivered => 'Доставлен';

  @override
  String get liveStageCooking => 'Готовится';

  @override
  String get liveStagePacking => 'Упаковка';

  @override
  String get liveStageFinding => 'Поиск';

  @override
  String get liveStageComing => 'В пути';

  @override
  String get liveStageHere => 'На месте';

  @override
  String get liveStageOnBoard => 'В машине';

  @override
  String courseLookStars(String rating) {
    return '$rating из 5 звёзд';
  }

  @override
  String get courseLookResources => 'Материалы';

  @override
  String get courseLookUpNext => 'Далее';

  @override
  String get courseLookYouAreHere => 'Вы здесь';

  @override
  String get courseLookCompleted => 'Пройденные курсы';

  @override
  String get courseLookCourseProgress => 'Ваш прогресс';

  @override
  String get courseLookAllReviews => 'Все отзывы';

  @override
  String get courseLookQuestions => 'Вопросы и ответы';

  @override
  String saleOff(int percent) {
    return '−$percent%';
  }

  @override
  String saleEndsIn(String time) {
    return 'До конца $time';
  }

  @override
  String saleLeft(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Осталось всего $count',
      many: 'Осталось всего $count',
      few: 'Осталось всего $count',
      one: 'Остался всего $count',
    );
    return '$_temp0';
  }

  @override
  String get saleSoldOut => 'Закончилось';

  @override
  String get flashSaleTitle => 'Распродажа';

  @override
  String get flashEndsIn => 'До конца';

  @override
  String couponOff(String amount) {
    return '−$amount';
  }

  @override
  String couponMinOrder(String amount) {
    return 'При заказе от $amount';
  }

  @override
  String get deliveryWhen => 'Когда доставить?';

  @override
  String get deliveryToday => 'Сегодня';

  @override
  String get deliveryTomorrow => 'Завтра';

  @override
  String get deliveryPickDate => 'Выбрать дату';

  @override
  String deliveryOrderBy(String time) {
    return 'Закажите до $time, чтобы получить сегодня';
  }

  @override
  String get deliveryTodayClosed => 'Приём заказов на сегодня закрыт.';

  @override
  String get deliveryTimeTitle => 'Время доставки';

  @override
  String get deliverySlotFull => 'Мест нет';

  @override
  String get deliveryChooseTime => 'Выберите время доставки, чтобы продолжить.';

  @override
  String get deliveryNoTimes =>
      'В этот день свободного времени доставки не осталось. Выберите другой день.';

  @override
  String get giftFromTitle => 'От кого';

  @override
  String get giftToTitle => 'Кому';

  @override
  String get giftYourName => 'Ваше имя';

  @override
  String get giftYourPhone => 'Ваш телефон';

  @override
  String get giftYourEmail => 'Ваша эл. почта';

  @override
  String get giftRecipientName => 'Имя получателя';

  @override
  String get giftRecipientPhone => 'Телефон получателя';

  @override
  String get giftAddress => 'Адрес доставки';

  @override
  String get giftCountry => 'Страна';

  @override
  String get giftCardTitle => 'Ваше сообщение';

  @override
  String get giftCardHint => 'Напишите свой текст или выберите готовый.';

  @override
  String get giftOccasion => 'Повод';

  @override
  String get giftAnonymous => 'Отправить анонимно';

  @override
  String get giftAnonymousHint => 'В открытке не будет вашего имени.';

  @override
  String get giftSendToSomeone => 'Отправить другому человеку';

  @override
  String get giftNeedSender =>
      'Добавьте имя, телефон и эл. почту, чтобы продолжить.';

  @override
  String get giftNeedRecipient =>
      'Добавьте имя, телефон и адрес получателя, чтобы продолжить.';

  @override
  String orderDeliveryOn(String date) {
    return 'Доставка: $date';
  }

  @override
  String orderRecipient(String name) {
    return 'Для: $name';
  }

  @override
  String get giftUseLocation => 'Доставить по моему местоположению';

  @override
  String get giftLocationFailed =>
      'Не удалось определить ваше местоположение. Повторите попытку.';

  @override
  String get addonsTitle => 'Добавить что-нибудь ещё';

  @override
  String get addonsHint => 'Дополнит подарок';

  @override
  String addonWith(String name) {
    return 'Мастер: $name';
  }

  @override
  String addonAdd(String name) {
    return 'Добавить $name';
  }

  @override
  String salePercentBadge(int percent) {
    return '−$percent%';
  }

  @override
  String get deliveryPlaceTitle => 'Куда доставить';

  @override
  String get deliveryPinChoose => 'Отметить место доставки на карте';

  @override
  String get deliveryPinNoMapTitle => 'У этого магазина пока нет карты';

  @override
  String get deliveryPinNoMapMessage =>
      'Местом доставки станет то, где сейчас ваш телефон. Выбирайте это, только если вы там, куда нужно доставить, или попросите магазин доставить по вашему адресу.';

  @override
  String get deliveryPinUseHere => 'Где я сейчас';

  @override
  String get deliveryPinSet => 'Отмечено на карте';

  @override
  String get deliveryPinChange => 'Изменить';

  @override
  String get deliveryNeedPlace => 'Выберите, куда доставить.';

  @override
  String get deliveryNeedPin => 'Отметьте место доставки на карте.';

  @override
  String get inAppPaidTitle => 'Заказ оформлен';

  @override
  String get inAppPaidBody =>
      'Оплата получена, заказ передан в магазин. Он появится в ваших заказах.';

  @override
  String get inAppConfirmingTitle => 'Оплата получена';

  @override
  String get inAppConfirmingBody =>
      'Мы получили вашу оплату. Магазин скоро подтвердит заказ.';

  @override
  String get inAppNotPaidTitle => 'Оплата не завершена';

  @override
  String get inAppNotPaidBody =>
      'Деньги не списаны. Корзина сохранена, можно попробовать ещё раз.';

  @override
  String get inAppViewOrders => 'Мои заказы';

  @override
  String get inAppBackToCart => 'Вернуться в корзину';

  @override
  String get inAppPayTitle => 'Оплата';

  @override
  String get orderStagePreparing => 'Ваш заказ готовится';

  @override
  String get orderStageShipped => 'Передан курьеру';

  @override
  String get orderStagePostponed => 'Доставка перенесена';

  @override
  String get orderStageFailed => 'Не удалось доставить';

  @override
  String get orderStageReturned => 'Вернулся в магазин';

  @override
  String get orderStageDelivered => 'Доставлен';

  @override
  String orderStageNewDay(String day) {
    return 'Новый день доставки: $day';
  }

  @override
  String orderStageTryAgain(String day) {
    return 'Повторим доставку $day';
  }

  @override
  String orderStageCourier(String name) {
    return 'Курьер: $name';
  }

  @override
  String get orderStageCallCourier => 'Позвонить курьеру';

  @override
  String get orderStageFollow => 'Следить за доставкой';

  @override
  String ratingReplyFrom(String business) {
    return 'Ответ от $business';
  }

  @override
  String get currencyLabel => 'Валюта';

  @override
  String currencyFromRegion(String currency) {
    return '$currency · для вашего региона';
  }

  @override
  String get currencyPickerHint =>
      'Цены также показываются в этой валюте по курсу на сегодня. Платите вы в валюте магазина, если при оформлении не указано иное.';

  @override
  String get currencySearch => 'Поиск валюты';

  @override
  String get currencyShop => 'Валюта магазина';

  @override
  String get currencyYourRegion => 'Ваш регион';

  @override
  String get currencyAll => 'Все валюты';

  @override
  String get currencyNoMatch => 'Такой валюты нет.';

  @override
  String get currencyUseRegion => 'Использовать валюту моего региона';

  @override
  String approxPrice(String amount) {
    return '≈ $amount';
  }

  @override
  String youPayApprox(String converted, String total) {
    return '≈ $converted · к оплате $total';
  }

  @override
  String youPayIn(String total) {
    return 'К оплате $total';
  }

  @override
  String youPayShopCurrency(String total, String currency) {
    return 'К оплате $total: оплата картой в магазине не принимает $currency.';
  }

  @override
  String orderInYourCurrency(String total) {
    return '≈ $total в вашей валюте';
  }

  @override
  String orderPaidIn(String total) {
    return 'Оплачено $total';
  }

  @override
  String get orderDeliveryTitle => 'Доставка';

  @override
  String orderDeliverySlot(String slot) {
    return '$slot, время магазина';
  }

  @override
  String get orderRecipientTitle => 'Получатель';

  @override
  String get orderAddressTitle => 'Адрес';

  @override
  String get orderGiftTitle => 'Подарочная карта';

  @override
  String orderGiftFrom(String name) {
    return 'От $name';
  }

  @override
  String get orderGiftAnonymous => 'Отправлено анонимно';

  @override
  String get orderSummaryTitle => 'Итоги оплаты';

  @override
  String orderCouponLine(String code) {
    return 'Промокод $code';
  }

  @override
  String get orderDiscountLine => 'Скидка';

  @override
  String orderPointsLine(int points) {
    return 'Баллы ($points)';
  }

  @override
  String orderShippingTo(String zone) {
    return 'Доставка: $zone';
  }

  @override
  String get orderSlotFee => 'Плата за время доставки';

  @override
  String orderTaxIncluded(String tax) {
    return 'В том числе $tax';
  }

  @override
  String get bouquetTitle => 'Соберите букет';

  @override
  String get bouquetStepFlowers => 'Цветы';

  @override
  String get bouquetStepWrap => 'Упаковка';

  @override
  String get bouquetStepCard => 'Картой';

  @override
  String get bouquetStepSummary => 'Ваш букет';

  @override
  String bouquetStepOf(int step, int count) {
    return 'Шаг $step из $count';
  }

  @override
  String get bouquetFlowersLine => 'Выберите цветы поштучно.';

  @override
  String get bouquetWrapLine => 'Выберите оформление.';

  @override
  String get bouquetCardLine => 'Выберите открытку и напишите сообщение.';

  @override
  String get bouquetMessageOnlyLine => 'Напишите текст для открытки.';

  @override
  String bouquetStems(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count цветка',
      many: '$count цветков',
      few: '$count цветка',
      one: '$count цветок',
    );
    return '$_temp0';
  }

  @override
  String bouquetStemsRange(int min, int max) {
    return 'От $min до $max цветков';
  }

  @override
  String bouquetNeedStems(int min) {
    return 'Выберите не менее $min цветков.';
  }

  @override
  String bouquetMaxStems(int max) {
    return 'В букете не больше $max цветков.';
  }

  @override
  String get bouquetNoWrap => 'Без упаковки';

  @override
  String get bouquetNoWrapLine => 'Стебли, перевязанные вручную.';

  @override
  String get bouquetChooseWrap => 'Выберите упаковку, чтобы продолжить.';

  @override
  String get bouquetNoCard => 'Без открытки';

  @override
  String get bouquetChooseCard => 'Выберите открытку, чтобы продолжить.';

  @override
  String get bouquetWriteMessage => 'Напишите сообщение, чтобы продолжить.';

  @override
  String get bouquetSkipCard => 'Без открытки';

  @override
  String get bouquetTotal => 'Стоимость букета';

  @override
  String get bouquetTotalNote => 'Итоговую сумму магазин подтвердит в корзине.';

  @override
  String get bouquetSendFlowers => 'Отправить цветы';

  @override
  String bouquetChange(String part) {
    return 'Изменить: $part';
  }

  @override
  String get bouquetUnavailable => 'Сборка букета сейчас недоступна.';

  @override
  String get bouquetShopInstead => 'Перейти в магазин';

  @override
  String get bouquetInCart => 'Букет в корзине.';

  @override
  String get bouquetHeader => 'Ваш букет';

  @override
  String bouquetWrapPart(String name) {
    return 'Упаковка: $name';
  }

  @override
  String bouquetCardPart(String name) {
    return 'Открытка: $name';
  }

  @override
  String bouquetMessage(String message) {
    return '“$message”';
  }

  @override
  String get bouquetRemove => 'Удалить букет';

  @override
  String get paySheetWaitingTitle => 'Завершите оплату в открывшемся окне';

  @override
  String get paySheetWaitingBody =>
      'Оплатите там картой, через Apple Pay или Google Pay. После этого вы вернётесь сюда.';

  @override
  String get paySheetChecking => 'Проверяем оплату…';

  @override
  String get paySheetPendingTitle => 'Оплата ещё не подтверждена';

  @override
  String get paySheetPendingBody =>
      'Если вы оплатили, подтверждение придёт через несколько минут, и заказ появится в ваших заказах. Проверьте ещё раз, прежде чем платить повторно.';

  @override
  String get paySheetNotPaidTitle => 'Ещё не выплачено';

  @override
  String get paySheetNotPaidBody =>
      'За этот заказ деньги не списаны. Можно оплатить сейчас или закрыть и вернуться позже.';

  @override
  String get paySheetFailedBody =>
      'Платёж не прошёл. Можно попробовать ещё раз.';

  @override
  String get paySheetClosedTitle => 'Этот заказ закрыт';

  @override
  String get paySheetClosedBody =>
      'Платить здесь больше не нужно. Если всё ещё хотите купить, вернитесь и оформите заказ заново.';

  @override
  String get paySheetCheckFailedTitle => 'Не удалось проверить оплату';

  @override
  String get paySheetCheckFailedBody =>
      'Проверьте подключение и повторите попытку. Если вы оплатили, с заказом всё в порядке.';

  @override
  String get paySheetCheckAgain => 'Проверить оплату';

  @override
  String get paySheetOpenAgain => 'Открыть страницу оплаты';

  @override
  String get sizeGuide => 'Таблица размеров';

  @override
  String sizeChartIn(String unit) {
    return 'Размерная сетка ($unit)';
  }

  @override
  String get completeTheLook => 'Дополните образ';

  @override
  String exchangeWithin(int days) {
    String _temp0 = intl.Intl.pluralLogic(
      days,
      locale: localeName,
      other: 'Обмен или возврат в течение $days дня',
      many: 'Обмен или возврат в течение $days дней',
      few: 'Обмен или возврат в течение $days дней',
      one: 'Обмен или возврат в течение $days дня',
    );
    return '$_temp0';
  }

  @override
  String optionSoldOut(String option) {
    return '$option, нет в наличии';
  }

  @override
  String categoryAllOf(String name) {
    return 'Всё: $name';
  }

  @override
  String categoryMenuRow(String name, String count) {
    return '$name, $count';
  }

  @override
  String get specsTitle => 'Характеристики';

  @override
  String get specsAll => 'Все характеристики';

  @override
  String get specsFewer => 'Скрыть характеристики';

  @override
  String get compareAdd => 'Сравнить';

  @override
  String get compareAdded => 'В сравнении';

  @override
  String compareOpen(int count) {
    return 'Сравнить ($count)';
  }

  @override
  String get compareTitle => 'Сравнение';

  @override
  String get compareFull => 'Можно сравнить до 3 товаров';

  @override
  String get compareRemove => 'Убрать из сравнения';

  @override
  String get compareEmpty => 'Добавьте два или три товара, чтобы сравнить их.';

  @override
  String get compareSpec => 'Характеристика';

  @override
  String get accessoriesTitle => 'Подойдёт к этому';

  @override
  String accessoriesAdd(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Добавить $count товара в корзину',
      many: 'Добавить $count товаров в корзину',
      few: 'Добавить $count товара в корзину',
      one: 'Добавить $count товар в корзину',
    );
    return '$_temp0';
  }

  @override
  String get installmentsSoon => 'Скоро — оплата частями';

  @override
  String get tradeInTitle => 'Сколько стоит ваше старое устройство?';

  @override
  String get tradeInLine =>
      'Выберите устройство и его состояние — оценка за пару секунд.';

  @override
  String tradeInUpTo(String amount) {
    return 'До $amount';
  }

  @override
  String get tradeInCheck => 'Оценить';

  @override
  String get tradeInModel => 'Ваше устройство';

  @override
  String get tradeInStorage => 'Память';

  @override
  String get tradeInCondition => 'Состояние';

  @override
  String get tradeInGradeLikeNew => 'Как новое';

  @override
  String get tradeInGradeGood => 'Хорошее';

  @override
  String get tradeInGradeFair => 'Удовлетворительное';

  @override
  String get tradeInGradeBroken => 'Разбит экран';

  @override
  String get tradeInEstimate => 'Примерная стоимость';

  @override
  String get tradeInStart => 'Начать обмен';

  @override
  String get tradeInFinal =>
      'Окончательная сумма определяется после проверки устройства в магазине.';

  @override
  String get tradeInContact => 'Как магазину с вами связаться?';

  @override
  String get tradeInName => 'Ваше имя';

  @override
  String get tradeInPhone => 'Номер телефона';

  @override
  String get tradeInNote => 'Что-нибудь добавить (необязательно)';

  @override
  String get tradeInSend => 'Отправить запрос';

  @override
  String get tradeInSent => 'Мы получили вашу заявку';

  @override
  String tradeInSentLine(String model, String estimate) {
    return 'Магазин позвонит вам по поводу $model ($estimate).';
  }

  @override
  String get pcBuilderTitle => 'Соберите свой ПК';

  @override
  String get pcBuilderLine =>
      'Выбирайте комплектующие, а мы проверим совместимость.';

  @override
  String get pcBuilderStart => 'Начать сборку';

  @override
  String pcBuilderStep(int step, int count) {
    return 'Шаг $step из $count';
  }

  @override
  String get pcBuilderSkip => 'Пропустить';

  @override
  String get pcBuilderNext => 'Следующая деталь';

  @override
  String get pcBuilderReview => 'Проверить сборку';

  @override
  String get pcBuilderTotal => 'Стоимость сборки';

  @override
  String pcBuilderWatts(int watts) {
    return 'Нужно $watts Вт';
  }

  @override
  String get pcBuilderAddAll => 'Добавить сборку в корзину';

  @override
  String get pcBuilderAdded => 'Сборка в корзине';

  @override
  String get pcBuilderFits => 'Все детали совместимы';

  @override
  String get pcBuilderEmpty => 'Здесь пока нет деталей';

  @override
  String get pcBuilderOptional => 'Необязательно';

  @override
  String get pcPartCpu => 'Процессор';

  @override
  String get pcPartBoard => 'Материнская плата';

  @override
  String get pcPartRam => 'Оперативная память';

  @override
  String get pcPartGpu => 'Видеокарта';

  @override
  String get pcPartStorage => 'Память';

  @override
  String get pcPartCooler => 'Охлаждение';

  @override
  String get pcPartPsu => 'Блок питания';

  @override
  String get pcPartCase => 'Корпус';

  @override
  String pcIssueSocket(String part) {
    return 'Не подходит к сокету компонента $part';
  }

  @override
  String pcIssueMemory(String part) {
    return 'Этот тип памяти не поддерживает $part';
  }

  @override
  String pcIssuePower(int watts) {
    return 'Мощности не хватает для этой сборки ($watts Вт)';
  }

  @override
  String pcIssueSize(String part) {
    return 'Слишком мало для компонента $part';
  }

  @override
  String get specFilterEmpty => 'Пока ничего подходящего';

  @override
  String get appointmentStatusApproved => 'Одобрена';

  @override
  String get appointmentStatusPending => 'Ожидает';

  @override
  String get appointmentStatusCancelled => 'Отменено';

  @override
  String get appointmentStatusRejected => 'Отклонено';

  @override
  String get appointmentStatusNoShow => 'Неявка';

  @override
  String get appointmentStatusCompleted => 'Пройденные';

  @override
  String get propertyTypeApartment => 'Квартира';

  @override
  String get propertyTypeVilla => 'Вилла';

  @override
  String get propertyTypeHouse => 'Дом';

  @override
  String get propertyTypeTownhouse => 'Таунхаус';

  @override
  String get propertyTypeDuplex => 'Дуплекс';

  @override
  String get propertyTypePenthouse => 'Пентхаус';

  @override
  String get propertyTypeStudio => 'Студия';

  @override
  String get propertyTypeChalet => 'Шале';

  @override
  String get propertyTypeLand => 'Участок';

  @override
  String get propertyTypeOffice => 'Офис';

  @override
  String get propertyTypeShop => 'Торговое помещение';

  @override
  String get propertyTypeWarehouse => 'Склад';

  @override
  String get propertyTypeBuilding => 'Здание';

  @override
  String get travelPower => 'Розетка';

  @override
  String get travelEntertainment => 'Развлечения';

  @override
  String get travelLounge => 'Зал ожидания';

  @override
  String get travelSeatsNotLoaded => 'Не удалось загрузить места.';

  @override
  String get travelSeatsCantChange =>
      'Места на этом рейсе нельзя изменить в приложении.';

  @override
  String get servicesNoneInCategory => 'В этой категории пока нет услуг';

  @override
  String get servicesNoneInCategoryText =>
      'Выберите другую категорию или посмотрите все услуги.';

  @override
  String get servicesSeeAll => 'Все услуги';

  @override
  String get travelNoPaymentYet =>
      'Это пока нельзя оплатить в приложении. Выберите жильё с оплатой в отеле или свяжитесь с нами.';

  @override
  String get productDetailsTitle => 'Подробности';

  @override
  String get productInfoIngredients => 'Состав';

  @override
  String get productInfoHowToUse => 'Как использовать';

  @override
  String get productInfoSafety => 'Безопасность';

  @override
  String get productInfoMaterials => 'Материалы';

  @override
  String get productInfoCare => 'Уход';

  @override
  String get productInfoInTheBox => 'В комплекте';

  @override
  String get productBadgeGenuine => 'Оригинальный товар';

  @override
  String get productBadgeSafetyTested => 'Проверено на безопасность';

  @override
  String get productBadgeOrganic => 'Органик';

  @override
  String get productBadgeHandmade => 'Ручная работа';

  @override
  String get productBadgeCrueltyFree => 'Не тестируется на животных';

  @override
  String get productBadgeGiftWrap => 'Есть подарочная упаковка';

  @override
  String productExpiry(String date) {
    return 'Годен до $date';
  }

  @override
  String productAgeMonths(int from, int to) {
    return 'Возраст $from–$to мес.';
  }

  @override
  String productAgeYears(int from, int to) {
    String _temp0 = intl.Intl.pluralLogic(
      to,
      locale: localeName,
      other: 'Возраст $from–$to года',
      many: 'Возраст $from–$to лет',
      few: 'Возраст $from–$to лет',
      one: 'Возраст $from–$to года',
    );
    return '$_temp0';
  }

  @override
  String productAgeMixed(int from, int to) {
    String _temp0 = intl.Intl.pluralLogic(
      to,
      locale: localeName,
      other: 'Возраст от $from мес. до $to года',
      many: 'Возраст от $from мес. до $to лет',
      few: 'Возраст от $from мес. до $to лет',
      one: 'Возраст от $from мес. до $to года',
    );
    return '$_temp0';
  }

  @override
  String productAgePlusMonths(int from) {
    String _temp0 = intl.Intl.pluralLogic(
      from,
      locale: localeName,
      other: 'От $from месяца',
      many: 'От $from месяцев',
      few: 'От $from месяцев',
      one: 'От $from месяца',
    );
    return '$_temp0';
  }

  @override
  String productAgePlusYears(int from) {
    String _temp0 = intl.Intl.pluralLogic(
      from,
      locale: localeName,
      other: 'От $from года',
      many: 'От $from лет',
      few: 'От $from лет',
      one: 'От $from года',
    );
    return '$_temp0';
  }

  @override
  String quizStep(int n, int total) {
    return 'Вопрос $n из $total';
  }

  @override
  String get quizAgain => 'Начать заново';

  @override
  String get quizResultTitle => 'Ваш результат';

  @override
  String sizeFinderFits(String size) {
    return 'Вам подойдёт размер $size';
  }

  @override
  String swatchChosen(String name) {
    return '$name, выбрано';
  }

  @override
  String get productDimensions => 'Размеры';

  @override
  String get productMadeToOrder => 'Изготавливается на заказ';

  @override
  String get deliverySlotsKept =>
      'Мы сохраним этот день и время для оформления.';

  @override
  String get deliverySlotsAssembly => 'Команда соберёт всё в этот же день.';

  @override
  String get deliverySlotsNone => 'Сейчас нет свободных дней доставки.';

  @override
  String get saveToWishlist => 'Добавить в избранное';

  @override
  String get wishlistOnPhone =>
      'Сердечки хранятся на этом телефоне. Войдите, чтобы они были на всех ваших телефонах.';

  @override
  String get wishlistFailed =>
      'Не удалось изменить избранное. Повторите попытку.';

  @override
  String get reviewAddPhotos => 'Добавить фото';

  @override
  String reviewPhotosCount(int count, int max) {
    return 'Фото: $count из $max';
  }

  @override
  String get reviewPhotoRemove => 'Убрать это фото';

  @override
  String reviewPhotoTooBig(String size) {
    return 'Фото слишком большое. Выберите файл до $size.';
  }

  @override
  String get reviewPhotoType => 'Выберите фото (JPEG, PNG или WebP).';

  @override
  String get reviewOnlyBuyers =>
      'Оставить отзыв могут покупатели этого товара.';

  @override
  String reviewsSeeAll(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Посмотреть все $count отзыва',
      many: 'Посмотреть все $count отзывов',
      few: 'Посмотреть все $count отзыва',
      one: 'Посмотреть $count отзыв',
    );
    return '$_temp0';
  }

  @override
  String get reviewPhotosTitle => 'Фото покупателей';

  @override
  String reviewPhotoOf(int n) {
    return 'Фото покупателя $n';
  }

  @override
  String get notifyMeBack => 'Сообщить о поступлении';

  @override
  String get notifyMeWaiting => 'Мы сообщим о поступлении';

  @override
  String get notifyMeStop => 'Не сообщать';

  @override
  String get notifyMeSaved =>
      'Готово. Вы получите уведомление, когда товар появится.';

  @override
  String get notifyMeSignIn => 'Войдите, чтобы узнать о поступлении.';

  @override
  String get filterPrice => 'Цена';

  @override
  String get filterBrand => 'Бренд';

  @override
  String filterPriceRange(String min, String max) {
    return 'От $min до $max';
  }

  @override
  String get filterOpen => 'Фильтр товаров';

  @override
  String get productBuyNow => 'Купить сейчас';

  @override
  String productPriceFrom(String price) {
    return 'От $price';
  }

  @override
  String get productDeliveryReturns => 'Доставка и возврат';

  @override
  String get communityTabFeed => 'Сообщество';

  @override
  String get communityTabQuestions => 'Вопросы и ответы';

  @override
  String get communityTabGroups => 'Группы';

  @override
  String get communityTabMessages => 'Сообщения';

  @override
  String get communityTabProfile => 'Профиль';

  @override
  String get communityFeedEmpty => 'Публикаций пока нет';

  @override
  String get communityQuestionsEmpty => 'Вопросов пока нет';

  @override
  String get communityGroupsEmpty => 'Групп пока нет';

  @override
  String get communityMessagesEmpty => 'Сообщений пока нет';

  @override
  String get communityPrivate => 'Закрытая';

  @override
  String get communityJoin => 'Вступить';

  @override
  String get communityJoined => 'Вы в группе';

  @override
  String get communityAccepted => 'Принятый ответ';

  @override
  String get communityUnread => 'Непрочитанные';

  @override
  String get communityAnswerHint => 'Написать ответ';

  @override
  String get communityMessageHint => 'Напишите сообщение';

  @override
  String get communitySend => 'Отправить';

  @override
  String get communitySignInTitle => 'Войдите, чтобы участвовать';

  @override
  String get communitySignInMessage =>
      'Ваш профиль и сообщения появятся здесь после входа.';

  @override
  String get communityAccount => 'Аккаунт и настройки';

  @override
  String get noNotificationsMessageCommunity =>
      'Здесь появятся ответы, сообщения и новости сообщества.';

  @override
  String communityAnswers(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count ответа',
      many: '$count ответов',
      few: '$count ответа',
      one: '$count ответ',
      zero: 'Нет ответов',
    );
    return '$_temp0';
  }

  @override
  String communityComments(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count комментария',
      many: '$count комментариев',
      few: '$count комментария',
      one: '$count комментарий',
      zero: 'Нет комментариев',
    );
    return '$_temp0';
  }

  @override
  String communityMembers(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count участника',
      many: '$count участников',
      few: '$count участника',
      one: '$count участник',
    );
    return '$_temp0';
  }

  @override
  String learningNextShort(String title) {
    return 'Далее · $title';
  }

  @override
  String learningDoneOf(int done, int total) {
    return 'Выполнено: $done из $total';
  }

  @override
  String get learningResumeShort => 'Продолжить';

  @override
  String mastheadMorning(String name) {
    return 'Доброе утро, $name';
  }

  @override
  String mastheadAfternoon(String name) {
    return 'Добрый день, $name';
  }

  @override
  String mastheadEvening(String name) {
    return 'Добрый вечер, $name';
  }

  @override
  String get mastheadWelcome => 'Добро пожаловать';

  @override
  String get bandShow => 'Показать';

  @override
  String get bandHide => 'Скрыть';

  @override
  String get bandForgot => 'Забыли пароль?';

  @override
  String get bandCreate => 'Создать аккаунт';

  @override
  String get sheetSearch => 'Поиск курсов';

  @override
  String get sheetMostChosen => 'Выбирают чаще всего';

  @override
  String get ledgerCertificates => 'Сертификаты';

  @override
  String get ledgerInThisLesson => 'В этом уроке';

  @override
  String get ledgerMarkDone => 'Отметить выполненным';

  @override
  String get notesNew => 'Новые';

  @override
  String get notesEarlier => 'Ранее';

  @override
  String get settingsAuto => 'Авто';

  @override
  String get searchRecent => 'Недавние';

  @override
  String get searchTry => 'Попробуйте';

  @override
  String get searchClear => 'Очистить поиск';

  @override
  String get searchNothing => 'Ничего не найдено';

  @override
  String get searchNothingLine => 'Попробуйте другое слово или предмет ниже.';

  @override
  String searchResults(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count курса',
      many: '$count курсов',
      few: '$count курса',
      one: '$count курс',
    );
    return '$_temp0';
  }

  @override
  String get signInAsReviewer => 'Вход для проверяющих';

  @override
  String get showroomTabCars => 'Автомобили';

  @override
  String get showroomTabRent => 'Арендовать авто';

  @override
  String get showroomTabBookings => 'Брони';

  @override
  String get showroomRentTitle => 'Авто в аренду';

  @override
  String get showroomSellYourCar => 'Продать свой автомобиль';

  @override
  String get showroomSearchHint => 'Марка или модель';

  @override
  String get showroomLoadingCars => 'Загрузка автомобилей';

  @override
  String get showroomNoCarsTitle => 'Подходящих авто нет';

  @override
  String get showroomNoCarsMessage =>
      'Уберите часть фильтров или измените запрос.';

  @override
  String get showroomMake => 'Марка';

  @override
  String get showroomModel => 'Модель';

  @override
  String get showroomBody => 'Тип кузова';

  @override
  String get showroomFuel => 'Топливо';

  @override
  String get showroomTransmission => 'Коробка передач';

  @override
  String get showroomYear => 'Год выпуска';

  @override
  String get showroomDailyRange => 'Цена за сутки';

  @override
  String get showroomMileageUpTo => 'Пробег до';

  @override
  String get showroomKmUnit => 'км';

  @override
  String get showroomSortYear => 'Сначала новее';

  @override
  String get showroomSortMileage => 'Меньший пробег';

  @override
  String get showroomBodySedan => 'Седан';

  @override
  String get showroomBodySuv => 'Внедорожник';

  @override
  String get showroomBodyHatchback => 'Хэтчбек';

  @override
  String get showroomBodyCoupe => 'Купе';

  @override
  String get showroomBodyConvertible => 'Кабриолет';

  @override
  String get showroomBodyPickup => 'Пикап';

  @override
  String get showroomBodyVan => 'Фургон';

  @override
  String get showroomBodyWagon => 'Универсал';

  @override
  String get showroomBodyMinivan => 'Минивэн';

  @override
  String get showroomBodySports => 'Спорткар';

  @override
  String get showroomBodyClassic => 'Классика';

  @override
  String get showroomFuelPetrol => 'Бензин';

  @override
  String get showroomFuelDiesel => 'Дизель';

  @override
  String get showroomFuelHybrid => 'Гибрид';

  @override
  String get showroomFuelPluginHybrid => 'Подзаряжаемый гибрид';

  @override
  String get showroomFuelElectric => 'Электро';

  @override
  String get showroomFuelLpg => 'Газ (LPG)';

  @override
  String get showroomAutomatic => 'Автомат';

  @override
  String get showroomManual => 'Механика';

  @override
  String get showroomDriveFwd => 'Передний привод';

  @override
  String get showroomDriveRwd => 'Задний привод';

  @override
  String get showroomDriveAwd => 'Полный привод';

  @override
  String get showroomForRent => 'Аренда';

  @override
  String get showroomUsed => 'С пробегом';

  @override
  String get showroomNew => 'Новый';

  @override
  String get showroomReserved => 'Забронирован';

  @override
  String get showroomSold => 'Продан';

  @override
  String get showroomRented => 'Сдан в аренду';

  @override
  String showroomKm(String number) {
    return '$number км';
  }

  @override
  String get showroomPriceOnRequest => 'Цена по запросу';

  @override
  String showroomPerDay(String price) {
    return '$price в сутки';
  }

  @override
  String showroomPerWeek(String price) {
    return '$price в неделю';
  }

  @override
  String get showroomNegotiable => 'Торг уместен';

  @override
  String get showroomFeatured => 'Рекомендуем';

  @override
  String get showroomSave => 'Сохранить';

  @override
  String get showroomUnsave => 'Убрать из избранного';

  @override
  String get showroomLoadingCar => 'Загрузка автомобиля';

  @override
  String showroomStockNumber(String reference) {
    return 'Номер в наличии: $reference';
  }

  @override
  String get showroomSpecs => 'Характеристики';

  @override
  String get showroomMileage => 'Пробег';

  @override
  String get showroomDrive => 'Привод';

  @override
  String get showroomEngine => 'Двигатель';

  @override
  String get showroomPower => 'Мощность';

  @override
  String showroomHorsepower(int power) {
    return '$power л. с.';
  }

  @override
  String get showroomSeats => 'Места';

  @override
  String get showroomDoors => 'Двери';

  @override
  String get showroomColour => 'Цвет';

  @override
  String get showroomWarranty => 'Гарантия';

  @override
  String showroomMonths(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count месяца',
      many: '$count месяцев',
      few: '$count месяца',
      one: '$count месяц',
    );
    return '$_temp0';
  }

  @override
  String get showroomFeatures => 'Оснащение';

  @override
  String get showroomInspection => 'Диагностика';

  @override
  String showroomScore(int score) {
    return '$score из 100';
  }

  @override
  String showroomInspectedOn(String date) {
    return 'Проверен $date';
  }

  @override
  String get showroomSimilar => 'Похожие автомобили';

  @override
  String get showroomRentByCall =>
      'Позвоните в салон, чтобы арендовать этот автомобиль.';

  @override
  String get showroomRentThis => 'Арендовать это авто';

  @override
  String get showroomBookTestDrive => 'Записаться на тест-драйв';

  @override
  String get showroomAsk => 'Спросить';

  @override
  String get showroomFinanceTitle => 'Ежемесячные платежи';

  @override
  String showroomPerMonth(String price) {
    return '$price в месяц';
  }

  @override
  String showroomFinanceLine(String down, String percent, String rate) {
    return 'Первый взнос $down ($percent%), $rate% годовых';
  }

  @override
  String get showroomFinanceNote =>
      'Это расчёт, а не предложение кредита. Условия подтверждает автосалон.';

  @override
  String get showroomVisit => 'Посетить салон';

  @override
  String showroomHours(String opens, String closes) {
    return 'Открыто с $opens до $closes';
  }

  @override
  String showroomClosedOn(String days) {
    return 'Выходные: $days';
  }

  @override
  String get showroomAskTitle => 'Спросить в салоне';

  @override
  String get showroomKindQuestion => 'Вопрос';

  @override
  String get showroomKindQuote => 'Расчёт цены';

  @override
  String get showroomKindCallBack => 'Перезвоните мне';

  @override
  String showroomInquiryTemplate(String car) {
    return 'Здравствуйте! Меня интересует $car. Автомобиль ещё в продаже?';
  }

  @override
  String get showroomWriteQuestion => 'Напишите вопрос.';

  @override
  String get showroomInquirySent => 'Отправлено. Салон свяжется с вами.';

  @override
  String get showroomYourPhone => 'Ваш телефон';

  @override
  String get showroomPhoneHelp => 'Чтобы салон мог вам позвонить.';

  @override
  String get showroomYourDetails => 'Ваши данные';

  @override
  String get showroomNoteHint => 'Комментарий для салона (необязательно)';

  @override
  String get showroomRentOff => 'Аренда не предлагается';

  @override
  String get showroomRentOffMessage =>
      'Этот салон не сдаёт автомобили в аренду через приложение.';

  @override
  String get showroomNotBookable => 'Сейчас нельзя арендовать в приложении';

  @override
  String get showroomNotBookableMessage =>
      'Позвоните в салон, чтобы узнать об аренде.';

  @override
  String get showroomLoadingDays => 'Загрузка свободных дней';

  @override
  String get showroomChooseDays => 'Выберите дни';

  @override
  String get showroomTapPickup =>
      'Нажмите день получения, затем день возврата.';

  @override
  String get showroomTapReturn => 'Теперь нажмите день возврата.';

  @override
  String get showroomClosedThatDay => 'В этот день салон закрыт.';

  @override
  String get showroomDaysTaken =>
      'В некоторые из этих дней автомобиль занят. Выберите другие.';

  @override
  String showroomDaysRule(int min, int max) {
    return 'Срок аренды — от $min до $max дн.';
  }

  @override
  String get showroomPickupDay => 'Получение';

  @override
  String get showroomReturnDay => 'Возврат';

  @override
  String get showroomTaken => 'Занято';

  @override
  String get showroomClosed => 'Закрыто';

  @override
  String get showroomEarlierMonth => 'Предыдущий месяц';

  @override
  String get showroomLaterMonth => 'Следующий месяц';

  @override
  String showroomDaysCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count дня',
      many: '$count дней',
      few: '$count дня',
      one: '$count день',
    );
    return '$_temp0';
  }

  @override
  String get showroomPickupTime => 'Время получения';

  @override
  String get showroomDeliveryTime => 'Время доставки';

  @override
  String get showroomNoTimesToday =>
      'На сегодня времени для получения не осталось. Выберите другой день.';

  @override
  String get showroomExtras => 'Дополнения';

  @override
  String get showroomInsurance => 'Страховка';

  @override
  String get showroomDelivery => 'Подать машину ко мне';

  @override
  String get showroomFree => 'Бесплатно';

  @override
  String get showroomDeliveryAddress => 'Куда подать';

  @override
  String get showroomWriteAddress => 'Напишите адрес, куда подать машину.';

  @override
  String showroomRentAndPay(String amount) {
    return 'Арендовать и оплатить $amount';
  }

  @override
  String get showroomRentNow => 'Арендовать';

  @override
  String get showroomRentalBooked => 'Аренда забронирована.';

  @override
  String get showroomPaidMessage => 'Спасибо. Оплата прошла.';

  @override
  String get showroomNotPaidMessage =>
      'Ещё не оплачено. Оплатите до окончания брони, чтобы сохранить автомобиль.';

  @override
  String get showroomPriceTitle => 'Цена';

  @override
  String get showroomRentLabel => 'Аренда';

  @override
  String get showroomTotal => 'Итого';

  @override
  String get showroomPayInApp => 'Оплачено в приложении';

  @override
  String get showroomDepositNow => 'Залог оплачен в приложении';

  @override
  String get showroomAtPickup => 'При получении';

  @override
  String get showroomSecurityDeposit => 'Страховой депозит';

  @override
  String showroomSecurityOnline(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other:
          'Оплачивается сейчас в приложении и возвращается в течение $count дня после сдачи.',
      many:
          'Оплачивается сейчас в приложении и возвращается в течение $count дней после сдачи.',
      few:
          'Оплачивается сейчас в приложении и возвращается в течение $count дней после сдачи.',
      one:
          'Оплачивается сейчас в приложении и возвращается в течение $count дня после сдачи.',
      zero: 'Оплачивается сейчас в приложении и возвращается при сдаче автомобиля.',
    );
    return '$_temp0';
  }

  @override
  String showroomSecurityAtShowroom(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other:
          'Оплачивается в салоне при получении и возвращается в течение $count дня после сдачи.',
      many:
          'Оплачивается в салоне при получении и возвращается в течение $count дней после сдачи.',
      few:
          'Оплачивается в салоне при получении и возвращается в течение $count дней после сдачи.',
      one:
          'Оплачивается в салоне при получении и возвращается в течение $count дня после сдачи.',
      zero: 'Оплачивается в салоне при получении и возвращается при сдаче автомобиля.',
    );
    return '$_temp0';
  }

  @override
  String get showroomDueNow => 'К оплате сейчас';

  @override
  String showroomCancelHours(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Бесплатная отмена не позднее чем за $count часа до получения.',
      many: 'Бесплатная отмена не позднее чем за $count часов до получения.',
      few: 'Бесплатная отмена не позднее чем за $count часа до получения.',
      one: 'Бесплатная отмена не позднее чем за $count час до получения.',
    );
    return '$_temp0';
  }

  @override
  String get showroomRentalTerms => 'Условия аренды';

  @override
  String get showroomRentalTitle => 'Аренда';

  @override
  String get showroomLoadingRental => 'Загрузка аренды';

  @override
  String showroomReference(String reference) {
    return 'Бронь $reference';
  }

  @override
  String showroomPayBy(String time) {
    return 'Оплатите до $time, чтобы сохранить автомобиль.';
  }

  @override
  String showroomPayAmount(String amount) {
    return 'Оплатить $amount';
  }

  @override
  String get showroomCancelRental => 'Отменить аренду';

  @override
  String get showroomCancelRentalTitle => 'Отменить эту аренду?';

  @override
  String get showroomCancelRentalMessage =>
      'Автомобиль снова станет доступен другим.';

  @override
  String get showroomCancelPaidMessage =>
      'Возврат денег — по условиям отмены салона.';

  @override
  String get showroomRentalCancelled => 'Аренда отменена.';

  @override
  String get showroomCancelledByYou => 'Вы отменили эту аренду.';

  @override
  String get showroomCancelledUnpaid =>
      'Отменено: оплата не поступила вовремя.';

  @override
  String get showroomCancelledByShowroom => 'Салон отменил эту аренду.';

  @override
  String get showroomYourDays => 'Ваши дни';

  @override
  String get showroomBroughtOn => 'Подача автомобиля';

  @override
  String get showroomBroughtTo => 'Адрес';

  @override
  String showroomDayAt(String day, String time) {
    return '$day в $time';
  }

  @override
  String get showroomIncluded => 'Включено';

  @override
  String get showroomPayment => 'Оплата';

  @override
  String get showroomState => 'Статус';

  @override
  String get showroomRefund => 'Возврат денег';

  @override
  String get showroomWhereToPickUp => 'Где забрать';

  @override
  String get showroomBringLicence =>
      'Возьмите водительские права и удостоверение личности при получении автомобиля.';

  @override
  String get showroomAwaitingPayment => 'Ждёт оплаты';

  @override
  String get showroomConfirmed => 'Подтверждена';

  @override
  String get showroomPickedUp => 'Получен';

  @override
  String get showroomReturned => 'Возвращён';

  @override
  String get showroomCancelled => 'Отменён';

  @override
  String get showroomUnpaid => 'Не оплачено';

  @override
  String get showroomDepositPaid => 'Залог оплачен';

  @override
  String get showroomPaid => 'Платные';

  @override
  String get showroomRefundDue => 'Деньги возвращаются';

  @override
  String get showroomRefunded => 'Деньги возвращены';

  @override
  String get showroomSecurityDue => 'К оплате';

  @override
  String get showroomSecurityHeld => 'Удерживается салоном';

  @override
  String get showroomSecurityReturnDue => 'Возвращается';

  @override
  String get showroomSecurityReturned => 'Возвращён';

  @override
  String get showroomTestDrivesOff => 'Тест-драйвы не предлагаются';

  @override
  String showroomTestDriveIntro(int minutes) {
    return 'Поездка около $minutes минут с сотрудником салона. Выберите день и время, а салон подтвердит.';
  }

  @override
  String get showroomChooseDay => 'День';

  @override
  String get showroomChooseTime => 'Выберите время';

  @override
  String get showroomNoTimesThatDay =>
      'В этот день нет свободного времени. Выберите другой.';

  @override
  String showroomBookAt(String day, String time) {
    return 'Записаться: $day в $time';
  }

  @override
  String get showroomTestDriveBooked =>
      'Заявка на тест-драйв отправлена. Салон подтвердит её.';

  @override
  String get showroomTestDrive => 'Тест-драйв';

  @override
  String get showroomDetails => 'Подробности';

  @override
  String get showroomHowLong => 'Длительность';

  @override
  String showroomMinutes(int minutes) {
    return '$minutes мин';
  }

  @override
  String get showroomTheirReply => 'Ответ салона';

  @override
  String get showroomCancelTestDrive => 'Отменить тест-драйв';

  @override
  String get showroomCancelTestDriveTitle => 'Отменить этот тест-драйв?';

  @override
  String get showroomCancelTestDriveMessage => 'Салон получит уведомление.';

  @override
  String get showroomTestDriveCancelled => 'Тест-драйв отменён.';

  @override
  String get showroomRentals => 'Аренды';

  @override
  String get showroomTestDrives => 'Тест-драйвы';

  @override
  String get showroomCarsOffered => 'Предложенные авто';

  @override
  String get showroomInquiries => 'Вопросы';

  @override
  String get showroomSignInTitle => 'Войдите, чтобы увидеть брони';

  @override
  String get showroomSignInMessage =>
      'Здесь хранятся ваши аренды, тест-драйвы, предложенные авто и вопросы.';

  @override
  String get showroomNothingHere => 'Здесь пока ничего нет';

  @override
  String get showroomNoRentals => 'Аренд пока нет';

  @override
  String get showroomNoRentalsMessage =>
      'Здесь появятся арендованные автомобили.';

  @override
  String get showroomSeeCarsForRent => 'Авто в аренду';

  @override
  String showroomDayToDay(String from, String to) {
    return '$from — $to';
  }

  @override
  String get showroomNoTestDrives => 'Тест-драйвов пока нет';

  @override
  String get showroomNoTestDrivesMessage =>
      'Запишитесь на странице автомобиля.';

  @override
  String get showroomOfferAnother => 'Предложить ещё один авто';

  @override
  String get showroomNoCarsOffered => 'Вы пока не предлагали автомобили';

  @override
  String get showroomNoCarsOfferedMessage =>
      'Предложите свой автомобиль, и салон назовёт цену.';

  @override
  String showroomOfferOf(String amount) {
    return 'Предложение: $amount';
  }

  @override
  String get showroomAskShowroom => 'Задать вопрос салону';

  @override
  String get showroomNoInquiries => 'Вопросов пока нет';

  @override
  String get showroomNoInquiriesMessage =>
      'Здесь появятся ваши вопросы салону и его ответы.';

  @override
  String get showroomCarOffered => 'Предложенный автомобиль';

  @override
  String get showroomTheirOffer => 'Предложение салона';

  @override
  String get showroomWhatYouSent => 'Что вы отправили';

  @override
  String get showroomTrim => 'Комплектация';

  @override
  String get showroomAskingPrice => 'Желаемая цена';

  @override
  String get showroomPhotos => 'Фото';

  @override
  String get showroomInquiry => 'Обращение';

  @override
  String get showroomYouAsked => 'Ваш вопрос';

  @override
  String get showroomNoReplyYet => 'Ответа пока нет. Салон скоро ответит.';

  @override
  String get showroomRequested => 'Ждём салон';

  @override
  String get showroomCompleted => 'Готово';

  @override
  String get showroomReceived => 'Принят';

  @override
  String get showroomContacted => 'Связались';

  @override
  String get showroomOfferMade => 'Есть предложение';

  @override
  String get showroomBought => 'Куплен салоном';

  @override
  String get showroomDeclined => 'Отклонено';

  @override
  String get showroomWaitingReply => 'Ждёт ответа';

  @override
  String get showroomAnswered => 'Отвечено';

  @override
  String get showroomClosedInquiry => 'Закрыто';

  @override
  String get showroomSellOff => 'Продажа своего автомобиля не предлагается';

  @override
  String get showroomSellSignIn =>
      'Войдите, чтобы предложить свой автомобиль салону.';

  @override
  String get showroomSellIntro =>
      'Расскажите о своём автомобиле и добавьте фото. Салон изучит его и сделает предложение.';

  @override
  String get showroomYourCar => 'Ваш автомобиль';

  @override
  String get showroomRequired => 'Обязательно';

  @override
  String showroomYearRule(int year) {
    return 'Год от 1950 до $year';
  }

  @override
  String get showroomMileageKm => 'Пробег (км)';

  @override
  String get showroomTrimOptional => 'Комплектация (необязательно)';

  @override
  String get showroomColourOptional => 'Цвет (необязательно)';

  @override
  String showroomPhotosCount(int count, int max) {
    return 'Фото ($count из $max)';
  }

  @override
  String get showroomAddPhoto => 'Добавить фото';

  @override
  String get showroomRemovePhoto => 'Убрать фото';

  @override
  String get showroomPhotoType => 'Выберите фото JPEG, PNG или WebP до 8 МБ.';

  @override
  String get showroomPriceAndContact => 'Цена и контакты';

  @override
  String showroomAskingOptional(String currency) {
    return 'Ваша цена в $currency (необязательно)';
  }

  @override
  String get showroomAskingHelp =>
      'Оставьте пустым, чтобы салон предложил свою цену.';

  @override
  String get showroomNotesOptional =>
      'Что ещё стоит знать об авто (необязательно)';

  @override
  String showroomSendingPhotos(int index, int total) {
    return 'Отправка фото $index из $total';
  }

  @override
  String get showroomSendOffer => 'Отправить в салон';

  @override
  String get showroomOfferSent =>
      'Отправлено. Салон свяжется с вами с предложением.';

  @override
  String get showroomSavedSignIn => 'Войдите, чтобы сохранять авто';

  @override
  String get showroomSavedSignInMessage =>
      'Сохранённые автомобили доступны на всех ваших устройствах.';

  @override
  String get showroomNoSaved => 'Сохранённых авто пока нет';

  @override
  String get showroomNoSavedMessage =>
      'Нажмите на сердечко у автомобиля, чтобы сохранить его здесь.';

  @override
  String get showroomBrowseCars => 'Смотреть авто';

  @override
  String get noNotificationsMessageShowroom =>
      'Здесь появятся новости об аренде, тест-драйвах и предложениях.';

  @override
  String get showroomNotFound =>
      'Ничего не найдено. Возможно, это уже удалили.';

  @override
  String get boutiquesTitle => 'Бутики';

  @override
  String get boutiquesLoading => 'Загрузка бутиков';

  @override
  String get boutiquesEmptyTitle => 'Бутиков пока нет';

  @override
  String get boutiquesEmptyMessage => 'Здесь появятся бутики магазина.';

  @override
  String boutiqueProductCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count товара',
      many: '$count товаров',
      few: '$count товара',
      one: '$count товар',
      zero: 'Нет товаров',
    );
    return '$_temp0';
  }

  @override
  String boutiqueFrom(String name) {
    return 'От $name';
  }

  @override
  String boutiqueOpen(String name) {
    return 'Открыть $name';
  }

  @override
  String get boutiqueNoProductsTitle => 'Здесь пока нет товаров';

  @override
  String get boutiqueNoProductsMessage =>
      'Этот бутик ещё не добавил товары. Загляните позже.';

  @override
  String boutiqueSubtotal(String name, String amount) {
    return '$name: $amount';
  }

  @override
  String offerBuyGetFree(int buy, int get) {
    return 'Купите $buy, получите $get бесплатно';
  }

  @override
  String offerBuyGetPercent(int buy, int get, int percent) {
    return 'Купите $buy, получите $get со скидкой $percent%';
  }

  @override
  String offerSaving(String offer, String amount) {
    return '$offer: ваша экономия $amount';
  }

  @override
  String get wheelTitle => 'Крутите колесо';

  @override
  String get wheelBannerText => 'Выиграйте промокод на следующий заказ.';

  @override
  String get wheelBannerButton => 'Крутить';

  @override
  String get wheelRuleOnce =>
      'Одна попытка. Каждый приз — промокод на один заказ.';

  @override
  String get wheelRuleDay =>
      'Одна попытка в день. Каждый приз — промокод на один заказ.';

  @override
  String get wheelRuleWeek =>
      'Одна попытка в неделю. Каждый приз — промокод на один заказ.';

  @override
  String get wheelSpin => 'Крутить';

  @override
  String get wheelSignIn => 'Войти и крутить';

  @override
  String wheelNextSpin(String when) {
    return 'Следующая попытка: $when';
  }

  @override
  String get wheelNoMoreSpins => 'Вы уже крутили колесо.';

  @override
  String wheelWon(String label) {
    return 'Ваш выигрыш: $label';
  }

  @override
  String get wheelNoPrizeTitle => 'В этот раз без приза';

  @override
  String get wheelNoPrizeMessage => 'Спасибо за участие.';

  @override
  String wheelPercentOff(int percent) {
    return '−$percent% на заказ';
  }

  @override
  String wheelAmountOff(String amount) {
    return '−$amount на заказ';
  }

  @override
  String wheelMinOrder(String amount) {
    return 'При заказе от $amount';
  }

  @override
  String get wheelYourCode => 'Ваш код';

  @override
  String wheelCodeUntil(String date) {
    return 'На один заказ, до $date';
  }

  @override
  String get wheelCodeExpired => 'Срок действия кода истёк.';

  @override
  String get wheelCopy => 'Копировать';

  @override
  String get wheelCopied => 'Код скопирован';

  @override
  String get wheelUseInCart => 'Использовать в корзине';

  @override
  String get wheelClosedTitle => 'Колесо отдыхает';

  @override
  String get wheelClosedMessage => 'Сейчас крутить нечего. Загляните позже.';

  @override
  String get wheelLastPrize => 'Ваш последний приз';

  @override
  String wheelSemantics(String labels) {
    return 'Колесо призов: $labels';
  }

  @override
  String get groupBuyTitle => 'Покупаем вместе';

  @override
  String groupPricePill(String price) {
    return 'Групповая цена $price';
  }

  @override
  String groupUsualPrice(String price) {
    return 'Обычная цена $price';
  }

  @override
  String groupJoinedOf(int members, int size) {
    return 'Участников: $members из $size';
  }

  @override
  String groupPlacesLeft(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Нужно ещё $count участника',
      many: 'Нужно ещё $count участников',
      few: 'Нужно ещё $count участника',
      one: 'Нужен ещё $count участник',
    );
    return '$_temp0';
  }

  @override
  String groupEndsIn(String time) {
    return 'До конца $time';
  }

  @override
  String groupStartHint(int size) {
    return 'Начните группу. Когда наберётся $size человек, каждый получит эту цену.';
  }

  @override
  String get groupHowItWorks =>
      'Вступить можно бесплатно. Когда группа наберётся, вы получите заказ по этой цене, который нужно оплатить за 24 часа. Если группа не наберётся вовремя, деньги не спишутся.';

  @override
  String get groupJoin => 'Вступить в группу';

  @override
  String get groupSignInToJoin => 'Войти и участвовать';

  @override
  String groupYouAreIn(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Вы в группе: $count товара',
      many: 'Вы в группе: $count товаров',
      few: 'Вы в группе: $count товара',
      one: 'Вы в группе: $count товар',
    );
    return '$_temp0';
  }

  @override
  String get groupLeave => 'Выйти из группы';

  @override
  String get groupJoinedMessage => 'Вы в группе! Сообщим, когда она наберётся.';

  @override
  String get groupLeftMessage => 'Вы вышли из группы.';

  @override
  String get groupCompleteMessage =>
      'Группа набрана! Оплатите заказ за 24 часа.';

  @override
  String get groupInvite => 'Пригласить друзей';

  @override
  String get myGroups => 'Мои группы';

  @override
  String get myGroupsEmptyTitle => 'Групп пока нет';

  @override
  String get myGroupsEmptyMessage =>
      'Вступите в группу у товара с групповой ценой, и она появится здесь.';

  @override
  String get groupStatusOpen => 'Открыта';

  @override
  String get groupStatusComplete => 'Набрана';

  @override
  String get groupStatusFailed => 'Не набрана';

  @override
  String groupPay(String amount) {
    return 'Оплатить $amount';
  }

  @override
  String groupPayBy(String when) {
    return 'Оплатить до $when';
  }

  @override
  String groupPaid(String number) {
    return 'Оплачено · заказ $number';
  }

  @override
  String groupAwaitingPayment(String number) {
    return 'Заказ $number: ждём, пока магазин подтвердит вашу оплату.';
  }

  @override
  String get groupPayEnded => 'Время на оплату истекло.';

  @override
  String get groupOrderCancelled =>
      'Заказ отменён: оплата не поступила за 24 часа.';

  @override
  String get groupSoldOut =>
      'Товар закончился раньше, чем оформили заказ. Деньги не списаны.';

  @override
  String get groupUnavailable =>
      'Товар больше недоступен, поэтому заказ не оформлен. Деньги не списаны.';

  @override
  String get groupFailedNote =>
      'Вовремя не набралось достаточно участников. Деньги не списаны.';

  @override
  String get groupPaidMessage => 'Оплачено. Спасибо!';

  @override
  String get groupNotPaidMessage =>
      'Ещё не оплачено. Оплатить можно в разделе «Мои группы».';

  @override
  String groupProgressSemantics(int members, int size) {
    return 'Группа: участников $members из $size';
  }

  @override
  String get groupPlaceHint =>
      'Ваш заказ появится здесь, когда группа наберётся.';

  @override
  String get shopLiveTitle => 'Покупки в прямом эфире';

  @override
  String get shopLiveNowBadge => 'Сейчас в эфире';

  @override
  String get shopLiveBannerText =>
      'Смотрите эфир и покупайте товары, которые мы показываем.';

  @override
  String get shopLiveBannerWatch => 'Смотреть';

  @override
  String shopLiveBannerNext(String when) {
    return 'Следующий эфир: $when';
  }

  @override
  String get shopLiveBannerDetails => 'Подробности';

  @override
  String get shopLiveStartsIn => 'До начала';

  @override
  String shopLiveStartsAt(String when) {
    return 'Начало $when';
  }

  @override
  String get shopLiveStartingSoon => 'Скоро начнётся';

  @override
  String get shopLiveUnitDays => 'дн.';

  @override
  String get shopLiveUnitHours => 'ч';

  @override
  String get shopLiveUnitMinutes => 'мин';

  @override
  String get shopLiveUnitSeconds => 'сек';

  @override
  String get shopLiveRemindMe => 'Напомнить';

  @override
  String get shopLiveRemindSignIn => 'Войти для напоминания';

  @override
  String get shopLiveReminded => 'Напомним вам';

  @override
  String get shopLiveRemindedHint =>
      'Вы получите уведомление, когда эфир начнётся.';

  @override
  String get shopLiveRemindOff => 'Не напоминать';

  @override
  String get shopLiveNowShowing => 'Сейчас показывают';

  @override
  String get shopLiveProducts => 'Товары эфира';

  @override
  String get shopLiveEndedTitle => 'Эфир завершён';

  @override
  String get shopLiveEndedMessage => 'Товары из него всё ещё можно купить.';

  @override
  String get shopLiveCancelledTitle => 'Эфир отменён';

  @override
  String get shopLiveCancelledMessage =>
      'Он не состоится. Его товары всё ещё можно купить.';

  @override
  String shopLiveOpenOn(String platform) {
    return 'Открыть на $platform';
  }

  @override
  String shopLiveVideoSemantics(String title) {
    return 'Видеотрансляция: $title';
  }

  @override
  String get shopLiveMissingTitle => 'Этот эфир недоступен';

  @override
  String get shopLiveMissingMessage =>
      'Возможно, его удалили. Загляните в магазин.';

  @override
  String get roadTabNow => 'Сейчас';

  @override
  String get roadTabJobs => 'Заказы';

  @override
  String get roadTabDays => 'Мои дни';

  @override
  String get roadHeadingTo => 'Вы едете';

  @override
  String get roadPickUpFrom => 'Забрать у';

  @override
  String get roadCollectCash => 'Получить наличными';

  @override
  String get roadNothingToCollect => 'Получать нечего';

  @override
  String get roadNewJobs => 'Новые заказы';

  @override
  String get roadCashToday => 'Наличные за сегодня';

  @override
  String get roadDeliveredToday => 'Доставлено сегодня';

  @override
  String get roadCashCollected => 'Получено наличными';

  @override
  String get roadDeliveries => 'Доставки';

  @override
  String get roadDistance => 'Расстояние';

  @override
  String get roadKm => 'км';

  @override
  String get roadGoOnDuty => 'Выйти на смену';

  @override
  String get roadOffTitle => 'Вы не на смене';

  @override
  String get roadOffMessage =>
      'Новые заказы не предлагаются, пока вы не вернётесь на смену.';

  @override
  String get roadFreeTitle => 'Дорога свободна';

  @override
  String get roadFreeMessage =>
      'Сейчас у вас нет заказов. Новый появится здесь, и придёт уведомление.';

  @override
  String get roadMine => 'У вас';

  @override
  String get roadAssignedByCompany =>
      'Заказы даёт ваша компания. Они появятся здесь, как только она их назначит.';

  @override
  String get roadNoneWaiting => 'Сейчас нет заказов, ждущих курьера.';

  @override
  String get roadGoOnToSee =>
      'Выйдите на смену, чтобы видеть ожидающие заказы.';

  @override
  String get roadTake => 'Взять заказ';

  @override
  String get roadSlidePickedUp => 'Проведите, когда заберёте';

  @override
  String get roadSlideOnTheWay => 'Проведите, когда выедете';

  @override
  String get roadSlideDelivered => 'Проведите, когда доставите';

  @override
  String get roadCall => 'Позвонить';

  @override
  String get roadDetails => 'Детали заказа';

  @override
  String get roadStages => 'Что уже произошло';

  @override
  String get roadDone => 'Завершённые заказы';

  @override
  String get roadNoneDone =>
      'Здесь появятся завершённые заказы за последние 30 дней.';

  @override
  String get roadPeriodToday => 'Сегодня';

  @override
  String get roadPeriodWeek => '7 дней';

  @override
  String get roadPeriodMonth => '30 дней';

  @override
  String get roadCashNote =>
      'Наличные, которые клиенты отдали вам для компании. Это не ваш заработок.';

  @override
  String get roadDeliveredTitle => 'Доставлен';

  @override
  String roadDeliveredCash(String amount) {
    return 'У вас $amount наличных компании по этому заказу.';
  }

  @override
  String get roadNext => 'Продолжить';

  @override
  String roadContactCompany(String company) {
    return 'Связаться с $company';
  }

  @override
  String roadMoreJobs(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Ещё $count заказа у вас',
      many: 'Ещё $count заказов у вас',
      few: 'Ещё $count заказа у вас',
      one: 'Ещё $count заказ у вас',
    );
    return '$_temp0';
  }

  @override
  String roadSince(String time) {
    return 'С $time';
  }

  @override
  String get roadMarkDelivered => 'Отметить как доставленный?';

  @override
  String get roadMarkDeliveredMessage =>
      'Клиенту сообщат, что посылка доставлена.';

  @override
  String get roadRecenter => 'Показать весь маршрут';

  @override
  String get roadSignInTitle => 'На дороге с вашими компаниями';

  @override
  String get roadPay => 'Ваша оплата';

  @override
  String get roadEarned => 'Ваш заработок';

  @override
  String get roadEarnedToday => 'Заработано сегодня';

  @override
  String get roadPayNote =>
      'Ваш заработок считается по тарифам компании, и платит его вам она. Наличные принадлежат компании.';

  @override
  String giftSentenceName(String name) {
    return 'Цветы для $name';
  }

  @override
  String giftSentenceOccasion(String words) {
    return 'чтобы сказать $words';
  }

  @override
  String giftSentenceCity(String city) {
    return 'город: $city';
  }

  @override
  String giftSentenceWhen(String when) {
    return 'доставка $when';
  }

  @override
  String get giftSentenceNameHint => 'имя';

  @override
  String get giftSentenceOccasionHint => 'тёплые слова';

  @override
  String get giftSentenceCityHint => 'выберите';

  @override
  String get giftSentenceWhenHint => 'в выбранный день';

  @override
  String get giftSentenceNameTitle => 'Для кого цветы?';

  @override
  String get giftSentenceOccasionTitle => 'Что вы хотите сказать?';

  @override
  String get giftSentenceCityTitle => 'Куда их доставить?';

  @override
  String get giftSentenceWhenTitle => 'Когда их доставить?';

  @override
  String get giftSentenceShow => 'Показать цветы';

  @override
  String get giftSentenceKept => 'Ваши ответы сами заполнят заказ.';

  @override
  String get giftPhraseLove => 'я тебя люблю';

  @override
  String get giftPhraseBirthday => 'с днём рождения';

  @override
  String get giftPhraseAnniversary => 'с годовщиной';

  @override
  String get giftPhraseCongratulations => 'поздравляю';

  @override
  String get giftPhraseBaby => 'добро пожаловать, малыш';

  @override
  String get giftPhraseGetWell => 'выздоравливай';

  @override
  String get giftPhraseThanks => 'спасибо';

  @override
  String get giftPhraseSorry => 'прошу прощения';

  @override
  String get giftPhraseSympathy => 'я рядом';

  @override
  String get giftPhraseEid => 'Ид мубарак';

  @override
  String get giftPhraseMothers => 'с Днём матери';

  @override
  String giftCardWrites(String name) {
    return 'Открытка для $name';
  }

  @override
  String get giftCardSomeone => 'близкого человека';

  @override
  String get giftCardUse => 'Выбрать открытку';

  @override
  String get giftCardAnother => 'Другие слова';

  @override
  String get giftCardKept => 'Сохранено для заказа';

  @override
  String get showcaseTurnHint => 'Поверните цветок: каждый лепесток — букет';

  @override
  String get flowerRed => 'Красный';

  @override
  String get flowerPink => 'Розовый';

  @override
  String get flowerOrange => 'Оранжевый';

  @override
  String get flowerYellow => 'Жёлтый';

  @override
  String get flowerWhite => 'Белый';

  @override
  String get flowerPurple => 'Фиолетовый';

  @override
  String get flowerBlue => 'Синий';

  @override
  String giftClock(int hours, int minutes) {
    return 'Закажите за $hours ч $minutes мин — доставим сегодня';
  }

  @override
  String flowerStems(int count) {
    return 'Стеблей: $count';
  }

  @override
  String flowerEach(String price) {
    return '$price за стебель';
  }

  @override
  String get flowerShopTitle => 'Все букеты';

  @override
  String get flowerViewCards => 'Карточки';

  @override
  String get flowerViewIndex => 'Указатель';

  @override
  String get realtyTabHome => 'Обзор';

  @override
  String get realtyTabMine => 'Мой дом';

  @override
  String get realtyProjects => 'Проекты';

  @override
  String get realtyProperties => 'Объекты';

  @override
  String realtyFrom(String price) {
    return 'От $price';
  }

  @override
  String get realtyAskPrice => 'Цена по запросу';

  @override
  String get realtyForSale => 'Продажа';

  @override
  String get realtyForRent => 'Аренда';

  @override
  String get realtyReadyNow => 'Готово к заселению';

  @override
  String realtyHandover(String date) {
    return 'Сдача: $date';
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
    return '$floor этаж';
  }

  @override
  String get realtyGround => 'Первый этаж';

  @override
  String realtyUnit(String code) {
    return 'Квартира $code';
  }

  @override
  String get realtyAvailable => 'Свободна';

  @override
  String get realtyReserved => 'Забронирована';

  @override
  String get realtySold => 'Продана';

  @override
  String get realtySeeProject => 'Смотреть проект';

  @override
  String get realtyPickFloor => 'Нажмите на этаж, чтобы увидеть квартиры';

  @override
  String get realtyModels => 'Планировки';

  @override
  String get realtyFeatures => 'Преимущества';

  @override
  String get realtyAbout => 'Описание';

  @override
  String get realtyLocation => 'Расположение';

  @override
  String get realtyOpenMap => 'Открыть карту';

  @override
  String get realtyFloorPlan => 'План квартиры';

  @override
  String get realtyTour => 'Прогулка внутри';

  @override
  String get realtyTourHint => 'Проведите, чтобы осмотреться';

  @override
  String get realtyVideo => 'Смотреть видео';

  @override
  String get realtyInstalments => 'Ваша рассрочка';

  @override
  String get realtyDown => 'Первый взнос';

  @override
  String realtyOverYears(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'На $count лет',
      few: 'На $count года',
      one: 'На $count год',
    );
    return '$_temp0';
  }

  @override
  String get realtyEvery1 => 'в месяц';

  @override
  String get realtyEvery3 => 'раз в 3 месяца';

  @override
  String get realtyEvery6 => 'раз в 6 месяцев';

  @override
  String get realtyEvery12 => 'в год';

  @override
  String get realtyPlanNote => 'Взнос и платежи в сумме равны цене.';

  @override
  String get realtyBookVisit => 'Записаться на просмотр';

  @override
  String get realtyAsk => 'Задать вопрос';

  @override
  String get realtyAskHint => 'Что вы хотите узнать?';

  @override
  String get realtySend => 'Отправить';

  @override
  String get realtyAsked => 'Отправлено. Офис свяжется с вами.';

  @override
  String get realtyChooseDay => 'Выберите день';

  @override
  String get realtyChooseTime => 'Выберите время';

  @override
  String get realtyNote => 'Что-то добавить? (необязательно)';

  @override
  String get realtyVisitBooked => 'Вы записаны на просмотр';

  @override
  String get realtyVisitBookedText => 'Офис скоро подтвердит.';

  @override
  String get realtyNoSlots =>
      'Сейчас нет свободного времени. Свяжитесь с офисом.';

  @override
  String get realtyCall => 'Позвонить';

  @override
  String get realtySearchHint => 'Проект, район или номер';

  @override
  String get realtyAny => 'Все';

  @override
  String get realtyBudget => 'Бюджет';

  @override
  String realtyUpTo(String price) {
    return 'До $price';
  }

  @override
  String get realtyKind => 'Тип';

  @override
  String get realtyBedroomsLabel => 'Спальни';

  @override
  String get realtyBathroomsLabel => 'Ванные';

  @override
  String get realtyAreaLabel => 'Площадь';

  @override
  String get realtyPriceLabel => 'Цена';

  @override
  String get realtyFloorLabel => 'Этаж';

  @override
  String realtyAtLeast(int count) {
    return '$count+';
  }

  @override
  String realtyShowHomes(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Показать $count вариантов',
      few: 'Показать $count варианта',
      one: 'Показать $count вариант',
      zero: 'Ничего нет',
    );
    return '$_temp0';
  }

  @override
  String realtyAvailableCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count квартир свободно',
      few: '$count квартиры свободны',
      one: '$count квартира свободна',
      zero: 'Свободных нет',
    );
    return '$_temp0';
  }

  @override
  String realtyBedrooms(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count спален',
      few: '$count спальни',
      one: '$count спальня',
    );
    return '$_temp0';
  }

  @override
  String get realtyClear => 'Сбросить';

  @override
  String get realtyFilters => 'Фильтр';

  @override
  String get realtySortArea => 'Сначала большие';

  @override
  String get realtyNothing => 'Ничего не найдено';

  @override
  String get realtyNothingText => 'Измените поиск или спросите офис.';

  @override
  String get realtySavedEmpty => 'Пока ничего не сохранено';

  @override
  String get realtySavedEmptyText =>
      'Нажмите на сердечко, чтобы сохранить и сравнить.';

  @override
  String get realtyCompare => 'Сравнить';

  @override
  String get realtyCompareText => 'Выберите два или три варианта.';

  @override
  String get realtySave => 'Сохранить';

  @override
  String get realtyUnsave => 'Убрать из сохранённых';

  @override
  String get realtyVisits => 'Мои просмотры';

  @override
  String get realtyVisitRequested => 'Ожидает подтверждения';

  @override
  String get realtyVisitConfirmed => 'Подтверждено';

  @override
  String get realtyVisitDone => 'Состоялся';

  @override
  String get realtyVisitMissed => 'Не состоялся';

  @override
  String get realtyVisitCancelled => 'Отменён';

  @override
  String get realtyCancelVisit => 'Отменить просмотр';

  @override
  String get realtyCancelVisitSure => 'Отменить этот просмотр?';

  @override
  String realtyContract(String number) {
    return 'Договор $number';
  }

  @override
  String get realtyContractRead => 'Прочитать и согласиться';

  @override
  String get realtyPaid => 'Оплачено';

  @override
  String get realtyLeft => 'Осталось';

  @override
  String realtyNextPayment(String amount, String date) {
    return 'Следующий платёж: $amount, $date';
  }

  @override
  String get realtyLate => 'Просрочен';

  @override
  String get realtyPayments => 'Платежи';

  @override
  String realtyInstalmentN(String n) {
    return 'Платёж $n';
  }

  @override
  String get realtyTerms => 'Условия';

  @override
  String get realtyAgree => 'Я прочитал(а) договор и согласен(на).';

  @override
  String get realtyFullName => 'Ваше полное имя';

  @override
  String get realtySign => 'Согласиться и подписать';

  @override
  String realtySigned(String date, String name) {
    return 'Подписано: $name, $date';
  }

  @override
  String get realtySignedDone => 'Подписано. Поздравляем с новым домом!';

  @override
  String get realtyMineEmpty => 'Здесь будут ваши просмотры и договор';

  @override
  String get realtySignInText =>
      'Войдите, чтобы видеть просмотры, договор и платежи.';

  @override
  String get realtyNoProjects => 'Первые проекты скоро появятся';

  @override
  String get realtyOffice => 'Свяжитесь с нами';

  @override
  String get hsTabHome => 'Услуги';

  @override
  String get hsTabOrders => 'Мои заявки';

  @override
  String get hsTabWork => 'Моя работа';

  @override
  String get hsYourAddress => 'Ваш адрес';

  @override
  String get hsSetAddress => 'Укажите адрес';

  @override
  String get hsChangeAddress => 'Изменить адрес';

  @override
  String hsNearestJob(String job) {
    return '$job рядом с вами';
  }

  @override
  String get hsNearYou => 'Ближе всего к вам';

  @override
  String get hsTopRated => 'Лучшие по отзывам';

  @override
  String get hsNew => 'Новый';

  @override
  String hsMeters(String m) {
    return '$m м';
  }

  @override
  String get hsAway => 'расстояние';

  @override
  String get hsNotServed => 'По этому адресу мы пока не работаем.';

  @override
  String get hsNobodyNear => 'Сейчас рядом с этим адресом никто не свободен.';

  @override
  String get hsConfirmAddress => 'Подтвердить адрес';

  @override
  String get hsMoveMap => 'Передвиньте карту к вашей двери';

  @override
  String get hsSearchStreet => 'Найти улицу';

  @override
  String get hsNoStreet => 'Такого места нет';

  @override
  String get hsDoor => 'Этаж, квартира или ориентир';

  @override
  String get hsWhatProblem => 'Что случилось?';

  @override
  String get hsWhichService => 'Что вам нужно?';

  @override
  String get hsOtherProblem => 'Другое';

  @override
  String get hsDescribe => 'Опишите в нескольких словах';

  @override
  String get hsSend => 'Отправить заявку';

  @override
  String get hsAddPhoto => 'Добавить фото';

  @override
  String get hsCamera => 'Сделать снимок';

  @override
  String get hsGallery => 'Выбрать из фото';

  @override
  String get hsNow => 'Сейчас';

  @override
  String get hsWhen => 'Когда?';

  @override
  String get hsDayOver => 'На сегодня времени нет. Выберите другой день.';

  @override
  String hsFirstTo(String name) {
    return 'Сначала её получит $name';
  }

  @override
  String get hsCash => 'Наличными';

  @override
  String get hsCard => 'Картой';

  @override
  String hsAskFor(String name) {
    return 'Выбрать: $name';
  }

  @override
  String get hsWorks => 'Фото прошлой работы';

  @override
  String hsRatings(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count оценки',
      many: '$count оценок',
      few: '$count оценки',
      one: '$count оценка',
      zero: 'пока нет оценок',
    );
    return '$_temp0';
  }

  @override
  String hsJobs(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'работы',
      many: 'работ',
      few: 'работы',
      one: 'работа',
    );
    return '$_temp0';
  }

  @override
  String hsPrices(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'цены',
      many: 'цен',
      few: 'цены',
      one: 'цена',
    );
    return '$_temp0';
  }

  @override
  String get hsAsking =>
      'Мы спросили тех, кто ближе всего. Их цены появятся здесь.';

  @override
  String hsUntil(String time) {
    return 'Цены приходят до $time';
  }

  @override
  String get hsTagNearest => 'Ближе всех';

  @override
  String get hsTagCheapest => 'Самая низкая цена';

  @override
  String get hsTagRated => 'Лучшие отзывы';

  @override
  String hsChoosePrice(String price) {
    return 'Выбрать $price';
  }

  @override
  String get hsArrival => 'Приедет через';

  @override
  String get hsWarranty => 'Гарантия';

  @override
  String get hsPaying => 'Оплата после';

  @override
  String hsDays(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count дня',
      many: '$count дней',
      few: '$count дня',
      one: '$count день',
    );
    return '$_temp0';
  }

  @override
  String hsMinutes(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'минуты',
      many: 'минут',
      few: 'минуты',
      one: 'минута',
    );
    return '$_temp0';
  }

  @override
  String get hsCancelRequest => 'Отменить заявку';

  @override
  String get hsCancelSure => 'Отменить заявку?';

  @override
  String get hsWaitingPrices => 'Ждём цены';

  @override
  String hsChosen(String name) {
    return '$name собирается к вам';
  }

  @override
  String hsOnTheWay(String name) {
    return '$name в пути';
  }

  @override
  String hsArrived(String name) {
    return '$name у двери';
  }

  @override
  String hsWorking(String name) {
    return '$name работает';
  }

  @override
  String get hsDone => 'Готово';

  @override
  String get hsCancelled => 'Отменено';

  @override
  String get hsExpired => 'Никто не ответил вовремя';

  @override
  String get hsAskAgain => 'Отправить снова';

  @override
  String get hsMessage => 'Сообщение';

  @override
  String get hsMessages => 'Сообщения';

  @override
  String get hsMessagesEmpty => 'Напишите, что поможет: вход, парковка, этаж.';

  @override
  String get hsMessagesClosed => 'Работа закончена, переписка закрыта.';

  @override
  String get hsWrite => 'Напишите сообщение';

  @override
  String hsHowWas(String name) {
    return 'Как вам $name?';
  }

  @override
  String get hsRateHint => 'Хотите что-то добавить? (необязательно)';

  @override
  String get hsSendRating => 'Отправить оценку';

  @override
  String get hsThanks => 'Спасибо';

  @override
  String hsPayNow(String price) {
    return 'Оплатить $price';
  }

  @override
  String get hsPaid => 'Оплачено';

  @override
  String get hsNotPaid => 'Ещё не оплачено';

  @override
  String hsWarrantyUntil(String date) {
    return 'На гарантии до $date';
  }

  @override
  String get hsWarrantyOver => 'Гарантия закончилась';

  @override
  String get hsWarrantyJob => 'Бесплатно по гарантии';

  @override
  String get hsRepairAgain => 'Исправить снова бесплатно';

  @override
  String get hsRepairHint => 'Что случилось снова?';

  @override
  String get hsComplain => 'Подать жалобу';

  @override
  String get hsComplainHint => 'Расскажите компании, что случилось';

  @override
  String get hsComplaintSent => 'Компания получила вашу жалобу';

  @override
  String get hsComplaintOpen => 'Вашу жалобу рассматривают';

  @override
  String get hsComplaintReply => 'Ответ компании';

  @override
  String get hsCallCompany => 'Позвонить в компанию';

  @override
  String get hsOrdersEmpty => 'Здесь будут ваши заявки и гарантии на них.';

  @override
  String get hsWorkWithUs => 'Работайте с нами';

  @override
  String get hsJoinTitle => 'Работа рядом с вами';

  @override
  String get hsJoinText =>
      'Люди рядом оставляют заявки, вы отправляете цену и сами решаете, как далеко ездить.';

  @override
  String get hsJoin => 'Подать заявку на работу';

  @override
  String get hsJoinAgain => 'Подать заявку снова';

  @override
  String get hsJoinClosed => 'Сейчас мы никого не набираем';

  @override
  String get hsJoinClosedText =>
      'Если вы уже работаете с компанией, позвоните ей.';

  @override
  String get hsWaiting => 'Проверяем ваши документы';

  @override
  String get hsWaitingText => 'Мы сообщим, когда можно начинать.';

  @override
  String get hsRefused => 'Ваша заявка не принята';

  @override
  String get hsRefusedText => 'Можно исправить данные и подать заявку снова.';

  @override
  String get hsPaused => 'Ваш аккаунт приостановлен';

  @override
  String get hsPausedText =>
      'Его приостановила компания. Позвоните, чтобы узнать причину.';

  @override
  String get hsOnline => 'Принимаю заявки';

  @override
  String get hsOffline => 'Выключено';

  @override
  String get hsNoneNear => 'Сейчас рядом нет заявок';

  @override
  String get hsNoneNearText => 'Мы сообщим о следующей.';

  @override
  String get hsYouAreOff => 'Вы не принимаете заявки';

  @override
  String get hsYouAreOffText =>
      'Включите вверху, и заявки рядом появятся здесь.';

  @override
  String get hsWorkArea => 'Где вы работаете';

  @override
  String get hsMoveMapWork => 'Передвиньте карту к месту, откуда выезжаете';

  @override
  String get hsChooseOnMap => 'Выбрать на карте';

  @override
  String get hsOnMap => 'На карте';

  @override
  String get hsMyPage => 'Ваша страница';

  @override
  String get hsAskedForYou => 'Хотят именно вас';

  @override
  String get hsSendPrice => 'Отправить цену';

  @override
  String get hsChangePrice => 'Изменить цену';

  @override
  String get hsYourPrice => 'Ваша цена';

  @override
  String hsYourPriceIs(String price) {
    return 'Ваша цена: $price';
  }

  @override
  String get hsPriceSent => 'Клиент получил вашу цену';

  @override
  String get hsOfferNote => 'Пара слов клиенту (необязательно)';

  @override
  String get hsNone => 'Нет';

  @override
  String get hsPass => 'Не для меня';

  @override
  String get hsWithdraw => 'Отозвать цену';

  @override
  String get hsGo => 'Я в пути';

  @override
  String get hsIAmThere => 'Я у двери';

  @override
  String get hsStart => 'Начать работу';

  @override
  String get hsStepDone => 'Работа готова';

  @override
  String get hsFinishSure => 'Работа закончена?';

  @override
  String hsCollect(String price) {
    return 'Получите $price наличными';
  }

  @override
  String get hsCollected => 'Получено, работа готова';

  @override
  String get hsGiveBack => 'Не могу выполнить';

  @override
  String get hsGiveBackSure => 'Отказаться от работы? Клиенту сообщат.';

  @override
  String get hsDirections => 'Маршрут';

  @override
  String get hsStepNew => 'Новая';

  @override
  String get hsStepWay => 'В пути';

  @override
  String get hsStepThere => 'На месте';

  @override
  String get hsStepWorking => 'В работе';

  @override
  String get hsYours => 'Ваша доля за эту работу';

  @override
  String get hsNotRated => 'Клиент ещё не поставил оценку';

  @override
  String get hsYourPhoto => 'Ваше фото';

  @override
  String get hsYourName => 'Ваше имя';

  @override
  String get hsWhatYouDo => 'Что вы делаете?';

  @override
  String get hsPapers => 'Ваши документы';

  @override
  String get hsPapersText =>
      'Их видит только компания, чтобы проверить вашу личность.';

  @override
  String get hsAboutYou => 'О вас';

  @override
  String get hsAboutYouHint =>
      'Сколько лет работаете и что умеете лучше всего (необязательно)';

  @override
  String get hsSendApplication => 'Отправить заявку';

  @override
  String get hsYourWorks => 'Ваши работы на фото';

  @override
  String get hsSaid => 'Что говорят люди';

  @override
  String get hsJobsTitle => 'Мои заказы';

  @override
  String get hsNoJobs =>
      'Ничего не запланировано. Здесь будут заказы клиентов.';

  @override
  String get hsPastJobs => 'Раньше';

  @override
  String get hsEarnings => 'Заработок';

  @override
  String get hsOwedToYou => 'Компания должна вам';

  @override
  String get hsOwedText => 'Ваша доля за работы, оплаченные картой.';

  @override
  String get hsYouOwe => 'Вы должны компании';

  @override
  String get hsYouOweText => 'Её доля из полученных вами наличных.';

  @override
  String get hsToday => 'Сегодня';

  @override
  String get hsWeek => '7 дней';

  @override
  String get hsMonth => '30 дней';

  @override
  String get hsRowJob => 'Работа, оплаченная картой';

  @override
  String get hsRowShare => 'Доля компании за работу за наличные';

  @override
  String get hsRowPaid => 'Выплачено вам';

  @override
  String get hsRowGiven => 'Вы заплатили компании';

  @override
  String get hsRowOther => 'Корректировка компании';
}
