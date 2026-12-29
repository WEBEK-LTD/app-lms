// ignore: unused_import
import 'package:intl/intl.dart' as intl;

import 'app_localizations.dart';

// ignore_for_file: type=lint

/// The translations for Ukrainian (`uk`).
class AppLocalizationsUk extends AppLocalizations {
  AppLocalizationsUk([String locale = 'uk']) : super(locale);

  @override
  String get appName => 'Спільнота Yallapp';

  @override
  String get commonComingSoon => 'Незабаром';

  @override
  String get commonComingSoonBody =>
      'Ми над цим працюємо. З’явиться в одному з наступних оновлень.';

  @override
  String get commonOk => 'OK';

  @override
  String get commonCancel => 'Скасувати';

  @override
  String get commonSave => 'Зберегти';

  @override
  String get commonRetry => 'Спробувати ще раз';

  @override
  String get commonClose => 'Закрити';

  @override
  String get commonBack => 'Назад';

  @override
  String get commonSeeAll => 'Усі';

  @override
  String get commonError => 'Щось пішло не так. Спробуйте ще раз.';

  @override
  String get commonOffline =>
      'Ви офлайн. Перевірте з’єднання та спробуйте ще раз.';

  @override
  String get commonEmpty => 'Тут поки нічого немає.';

  @override
  String get langTitle => 'Мова';

  @override
  String get langEnglish => 'English';

  @override
  String get langArabic => 'العربية';

  @override
  String get langTurkish => 'Türkçe';

  @override
  String get langFrench => 'Français';

  @override
  String get authHeadline1 => 'Створюйте застосунки.';

  @override
  String get authHeadline2 => 'Створюйте разом.';

  @override
  String get authPitch =>
      'Приєднуйтеся до 18 000+ творців застосунків. Навчайтеся, питайте\nй показуйте, що ви створили.';

  @override
  String get authBubbleNour => 'Сьогодні запущено мій магазин';

  @override
  String get authBubbleAccepted => 'Відповідь прийнято';

  @override
  String get authBubblePoints => '+25 балів';

  @override
  String get authBubbleChallenge => 'Зимовий челендж';

  @override
  String get authBubbleDays => 'Ще 4 дні';

  @override
  String get authContinueApple => 'Продовжити з Apple';

  @override
  String get authContinueGoogle => 'Продовжити з Google';

  @override
  String get authContinueYallapp => 'Продовжити з Yallapp';

  @override
  String get authSignUpEmail => 'Зареєструватися з ел. поштою';

  @override
  String get authAlreadyMember => 'Уже з нами?';

  @override
  String get authLogIn => 'Увійти';

  @override
  String get authSignUpTitle => 'Створіть акаунт';

  @override
  String get authSignUpLine =>
      'Навчайтеся, питайте й показуйте свої застосунки разом із 18 000+ творців.';

  @override
  String get authLogInTitle => 'З поверненням';

  @override
  String get authLogInLine => 'Увійдіть у свій акаунт Спільноти.';

  @override
  String get authName => 'Ваше ім’я';

  @override
  String get authEmail => 'Ел. пошта';

  @override
  String get authPassword => 'Пароль';

  @override
  String get authCreateAccount => 'Створити акаунт';

  @override
  String get authForgot => 'Забули пароль?';

  @override
  String get authResetSent =>
      'Якщо така пошта є в акаунті, посилання для скидання вже в дорозі.';

  @override
  String get authResetTitle => 'Скиньте пароль';

  @override
  String get authSendLink => 'Надіслати посилання';

  @override
  String get authNoAccount => 'Вперше тут?';

  @override
  String get authOr => 'або';

  @override
  String get authNameNeeded => 'Введіть своє ім’я.';

  @override
  String get authEmailInvalid => 'Введіть дійсну ел. адресу.';

  @override
  String get authPasswordShort => 'Щонайменше 8 символів.';

  @override
  String get authTerms =>
      'Продовжуючи, ви погоджуєтеся з правилами Спільноти та політикою конфіденційності.';

  @override
  String get authProviderNotReady =>
      'Такий вхід не налаштований у цій збірці. Поки скористайтеся поштою.';

  @override
  String get tabHome => 'Головна';

  @override
  String get tabQa => 'Запитання';

  @override
  String get tabCreate => 'Створити';

  @override
  String get tabLearn => 'Навчання';

  @override
  String get tabGroups => 'Групи';

  @override
  String get headerMenu => 'Меню';

  @override
  String get headerSearch => 'Пошук';

  @override
  String get headerMessages => 'Чати';

  @override
  String get headerNotifications => 'Сповіщення';

  @override
  String get headerProfile => 'Ваш профіль';

  @override
  String get homeMorning => 'Доброго ранку';

  @override
  String get homeAfternoon => 'Добрий день';

  @override
  String get homeEvening => 'Добрий вечір';

  @override
  String get homeRead => 'Читати';

  @override
  String get homeJoin => 'Приєднатися';

  @override
  String get homeStartTutorial => 'Почати урок';

  @override
  String homeAnswers(int count) {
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
  String get homeTeam => 'Команда Yallapp';

  @override
  String get homeDays => 'дн.';

  @override
  String get homeHours => 'год';

  @override
  String get homeMinutes => 'хв';

  @override
  String get homeStoryLive => 'Ефір у чт';

  @override
  String get homeStoryTutorial => 'Новий урок';

  @override
  String get homeStoryShowcase => 'Вітрина';

  @override
  String get homeStoryTip => 'Порада дня';

  @override
  String get homeStoryNews => 'Що нового';

  @override
  String get homeFeedEmpty => 'Тут з’являтимуться запитання й уроки спільноти.';

  @override
  String get menuCommunity => 'Спільнота';

  @override
  String get menuHome => 'Головна';

  @override
  String get menuQa => 'Запитання';

  @override
  String get menuTutorials => 'Уроки';

  @override
  String get menuAcademy => 'Академія';

  @override
  String get menuShowcase => 'Вітрина';

  @override
  String get menuChallenges => 'Челенджі';

  @override
  String get menuGroups => 'Групи';

  @override
  String get menuFriends => 'Друзі';

  @override
  String get menuPros => 'Профі';

  @override
  String get menuEvents => 'Події';

  @override
  String get menuYourGroups => 'Ваші групи';

  @override
  String get menuGroupsSoon =>
      'Групи з’являться в одному з наступних оновлень.';

  @override
  String get menuLight => 'Світле';

  @override
  String get menuDark => 'Темне';

  @override
  String get menuSaved => 'Збережені';

  @override
  String get menuSettings => 'Налаштування';

  @override
  String get menuLogOut => 'Вийти';

  @override
  String menuPoints(int points) {
    final intl.NumberFormat pointsNumberFormat =
        intl.NumberFormat.decimalPattern(localeName);
    final String pointsString = pointsNumberFormat.format(points);

    return '$pointsString бал.';
  }

  @override
  String get createTitle => 'Створити';

  @override
  String get createAsk => 'Поставити запитання';

  @override
  String get createAskLine =>
      'Отримуйте відповіді від спільноти та команди Yallapp.';

  @override
  String get createShowcase => 'Покажіть застосунок';

  @override
  String get createShowcaseLine => 'Поділіться тим, що створили з Yallapp.';

  @override
  String get createChallenge => 'Візьміть участь у челенджі';

  @override
  String get createChallengeLine => 'Створіть застосунок на тему й переможіть.';

  @override
  String get profileTitle => 'Профіль';

  @override
  String get profileEdit => 'Редагувати профіль';

  @override
  String get profileFollowers => 'Підписники';

  @override
  String get profileFollowing => 'Підписки';

  @override
  String get profileFriends => 'Друзі';

  @override
  String get profilePoints => 'Бали';

  @override
  String get profileAnswers => 'Відповіді';

  @override
  String get profileQuestions => 'Запитання';

  @override
  String get profileBadges => 'Відзнаки';

  @override
  String get profileNoBadges =>
      'Значків ще немає. Відповідайте, навчайте й створюйте, щоб їх отримати.';

  @override
  String get profileBadgeGold => 'Pro-розробник';

  @override
  String get profileBadgeGreen => 'Перевірений бізнес';

  @override
  String get profileBadgeBlue => 'Активний учасник';

  @override
  String get profileSkills => 'Навички';

  @override
  String get profileApps => 'Застосунки на Yallapp';

  @override
  String get profileNoApps => 'Ще немає пов’язаних застосунків.';

  @override
  String get profileLinkYallapp => 'Прив’яжіть акаунт Yallapp';

  @override
  String get profileLinkLine =>
      'Покажіть створені застосунки й отримуйте значки.';

  @override
  String get profileLinkOpened =>
      'Підтвердьте прив’язку на сторінці, що відкрилася, і поверніться.';

  @override
  String profileJoined(String date) {
    return 'З нами з $date';
  }

  @override
  String get profileBio => 'Про себе';

  @override
  String get profileName => 'Назва';

  @override
  String get profileUsername => 'Ім’я користувача';

  @override
  String get profileAddSkill => 'Додати навичку';

  @override
  String get profileChangePhoto => 'Змінити фото';

  @override
  String get profileSaved => 'Профіль збережено.';

  @override
  String get profileTeam => 'Команда Yallapp';

  @override
  String get socialFollow => 'Підписатися';

  @override
  String get socialFollowingState => 'Ви підписані';

  @override
  String get socialFollowsYou => 'Стежить за вами';

  @override
  String get socialAddFriend => 'Додати в друзі';

  @override
  String get socialRequested => 'Запит надіслано';

  @override
  String get socialAccept => 'Прийняти';

  @override
  String get socialDecline => 'Відхилити';

  @override
  String get socialFriendsState => 'Друзі';

  @override
  String get socialRemoveFriend => 'Видалити з друзів';

  @override
  String get socialCancelRequest => 'Скасувати запит';

  @override
  String get socialUnfollow => 'Відписатися';

  @override
  String get socialBlock => 'Заблокувати';

  @override
  String get socialUnblock => 'Розблокувати';

  @override
  String socialBlockConfirm(String name) {
    return 'Заблокувати $name? Ця людина не бачитиме ваших дописів і не зможе писати вам, а ви не бачитимете її.';
  }

  @override
  String get socialBlockedNote => 'Ви заблокували цього учасника.';

  @override
  String get socialReport => 'Поскаржитися';

  @override
  String get socialReportTitle => 'Чому ви скаржитеся?';

  @override
  String get socialReasonSpam => 'Спам або реклама';

  @override
  String get socialReasonHarassment => 'Цькування чи булінг';

  @override
  String get socialReasonHate => 'Мова ворожнечі';

  @override
  String get socialReasonMisinformation => 'Неправдива інформація';

  @override
  String get socialReasonImpersonation => 'Видавання себе за іншу людину';

  @override
  String get socialReasonInappropriate => 'Неприйнятний вміст';

  @override
  String get socialReasonOther => 'Інше';

  @override
  String get socialReportNote => 'Хочете щось додати? (необов’язково)';

  @override
  String get socialReportSend => 'Надіслати скаргу';

  @override
  String get socialReportSent => 'Дякуємо. Наші модератори її розглянуть.';

  @override
  String get socialFriendRequests => 'Запити в друзі';

  @override
  String get socialNoRequests => 'Запитів у друзі немає.';

  @override
  String get socialNoFollowers => 'Підписників поки немає.';

  @override
  String get socialNoFollowing => 'Ви поки ні на кого не підписані.';

  @override
  String get socialNoFriends => 'Друзів поки немає.';

  @override
  String get socialMore => 'Більше';

  @override
  String get settingsTitle => 'Налаштування';

  @override
  String get settingsAccount => 'Акаунт';

  @override
  String get settingsAppearance => 'Оформлення';

  @override
  String get settingsSystem => 'Як на телефоні';

  @override
  String get settingsLight => 'Світле';

  @override
  String get settingsDark => 'Темне';

  @override
  String get settingsBlocked => 'Заблоковані учасники';

  @override
  String get settingsNoBlocked => 'Ви нікого не заблокували.';

  @override
  String get settingsYallapp => 'Акаунт Yallapp';

  @override
  String get settingsLinked => 'Прив’язано';

  @override
  String get settingsNotLinked => 'Не прив’язано';

  @override
  String get settingsLink => 'Прив’язати';

  @override
  String get settingsUnlink => 'Відв’язати';

  @override
  String get settingsUnlinkConfirm =>
      'Відв’язати акаунт Yallapp? Ваші застосунки зникнуть із профілю, як і значки, для яких вони потрібні.';

  @override
  String get linkSuggestTitle =>
      'Ми знайшли ваш акаунт Yallapp. Прив’язати його?';

  @override
  String linkSuggestNamed(String name) {
    return 'Ми знайшли ваш акаунт Yallapp, $name. Прив’язати його?';
  }

  @override
  String get linkSuggestLine => 'Ваші застосунки з’являться в профілі.';

  @override
  String get linkSuggestLink => 'Прив’язати';

  @override
  String get linkSuggestDismiss => 'Не зараз';

  @override
  String get linkSuggestDone => 'Прив’язано до Yallapp.';

  @override
  String get settingsAbout => 'Про нас';

  @override
  String get settingsPrivacy => 'Політика конфіденційності';

  @override
  String settingsVersion(String version) {
    return 'Версія $version';
  }

  @override
  String get settingsLogOutConfirm =>
      'Вийти зі Спільноти Yallapp на цьому телефоні?';

  @override
  String get savedEmpty => 'Тут з’являться збережені запитання та уроки.';

  @override
  String get profileApply => 'Подати заявку';

  @override
  String get profileApplyLine =>
      'У вас понад 5 застосунків на Yallapp. Подайте заявку на значок Pro-розробника.';

  @override
  String get commonShowMore => 'Показати ще';

  @override
  String get settingsEmail => 'Ел. пошта';

  @override
  String get settingsEmailUnconfirmed => 'Не підтверджено';

  @override
  String get settingsResend => 'Надіслати посилання ще раз';

  @override
  String get settingsResent => 'Надіслано. Перевірте пошту.';

  @override
  String get settingsDeleteAccount => 'Видалити акаунт';

  @override
  String get settingsDeleteLine =>
      'Це одразу видалить ваш профіль, підписки та друзів. Ваші запитання й відповіді залишаться з позначкою «Видалений учасник».';

  @override
  String get settingsDeletePassword => 'Ваш пароль';

  @override
  String get settingsDeleteConfirm => 'Видалити мій акаунт';

  @override
  String get openingTag => 'Створюйте застосунки. Створюйте разом.';

  @override
  String get socialReasonMisleading => 'Оманливе або шахрайство';

  @override
  String get qaTitle => 'Запитання';

  @override
  String get qaAskQuestion => 'Поставити запитання';

  @override
  String qaViews(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count перегляду',
      many: '$count переглядів',
      few: '$count перегляди',
      one: '$count перегляд',
    );
    return '$_temp0';
  }

  @override
  String qaAnswerCount(int count) {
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
  String qaReplyCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count відповіді',
      many: '$count відповідей',
      few: '$count відповіді',
      one: '$count відповідь',
      zero: 'Відповісти',
    );
    return '$_temp0';
  }

  @override
  String get qaAccepted => 'Прийнято';

  @override
  String get qaOfficial => 'Офіційно';

  @override
  String get qaJustNow => 'щойно';

  @override
  String qaMinutes(int count) {
    return '$count хв';
  }

  @override
  String qaHours(int count) {
    return '$count год';
  }

  @override
  String qaDays(int count) {
    return '$count дн.';
  }

  @override
  String qaAgo(String time) {
    return '$time тому';
  }

  @override
  String get qaSave => 'Зберегти';

  @override
  String get qaSaved => 'Збережено';

  @override
  String get qaVoteUp => 'Голосувати за';

  @override
  String get qaVoteDown => 'Голосувати проти';

  @override
  String get qaAccept => 'Прийняти цю відповідь';

  @override
  String get qaUnaccept => 'Скасувати прийняття';

  @override
  String get qaWriteAnswer => 'Написати відповідь';

  @override
  String get qaAnswerHint => 'Поділіться тим, що спрацювало у вас…';

  @override
  String get qaPost => 'Опублікувати';

  @override
  String get qaReplyHint => 'Напишіть відповідь…';

  @override
  String get qaPending =>
      'Чекає на перевірку. Інші побачать після схвалення модератором.';

  @override
  String qaTooShort(int count) {
    return 'Напишіть щонайменше $count симв.';
  }

  @override
  String get qaOwnVote => 'Не можна голосувати за власний допис.';

  @override
  String get qaReport => 'Поскаржитися';

  @override
  String get qaRankNewcomer => 'Новачок';

  @override
  String get qaRankMember => 'Клієнт';

  @override
  String get qaRankContributor => 'Учасник';

  @override
  String get qaRankExpert => 'Експерт';

  @override
  String get qaRankPro => 'Профі';

  @override
  String get qaFilterAll => 'Усі';

  @override
  String get qaFilterUnanswered => 'Без відповіді';

  @override
  String get qaFilterAnswered => 'З відповіддю';

  @override
  String get qaFilterOfficial => 'Офіційні відповіді';

  @override
  String get qaFilterFollowing => 'Відстежувані';

  @override
  String get qaSortActive => 'Активні';

  @override
  String get qaSortNewest => 'Найновіші';

  @override
  String get qaSortVotes => 'За голосами';

  @override
  String get qaEmpty => 'Запитань ще немає. Поставте перше.';

  @override
  String get qaAskTitleLabel => 'Ваше запитання';

  @override
  String get qaAskTitleHint => 'Як мені…';

  @override
  String get qaAskBodyLabel => 'Деталі';

  @override
  String get qaAskBodyHint => 'Чого ви хочете досягти й що вже пробували?';

  @override
  String get qaAskSection => 'Розділ';

  @override
  String get qaAskTags => 'Теги (до 5)';

  @override
  String get qaAskLanguage => 'Мова';

  @override
  String get qaSimilarTitle => 'Уже запитували?';

  @override
  String get qaSimilarBody =>
      'Ці схожі на ваше. Можливо, в одному вже є відповідь.';

  @override
  String get qaAskSend => 'Опублікувати запитання';

  @override
  String get qaSearchHint => 'Шукати запитання та уроки';

  @override
  String qaSearchEmpty(String query) {
    return 'За запитом «$query» нічого немає.';
  }

  @override
  String get qaSearchQuestions => 'Запитання';

  @override
  String get qaSearchTutorials => 'Уроки';

  @override
  String get tutTitle => 'Навчання';

  @override
  String get tutSubtitle => 'Офіційні уроки від команди Yallapp';

  @override
  String get tutArticle => 'Стаття';

  @override
  String get tutVideo => 'Відео';

  @override
  String get tutAllKinds => 'Усі';

  @override
  String get tutLevelBeginner => 'Початковий';

  @override
  String get tutLevelIntermediate => 'Середній';

  @override
  String get tutLevelAdvanced => 'Високий';

  @override
  String get tutAnyLevel => 'Будь-який рівень';

  @override
  String get tutAnyLanguage => 'Будь-яка мова';

  @override
  String tutMinRead(int count) {
    return '$count хв читання';
  }

  @override
  String get tutWatch => 'Дивитися відео';

  @override
  String get tutOfficial => 'Офіційно';

  @override
  String get tutEmpty => 'Тут ще немає уроків.';

  @override
  String get tutCannotOpen => 'Не вдалося відкрити відео.';

  @override
  String get verifyTitle => 'Pro-розробник';

  @override
  String get verifyIntro =>
      'Золотий значок для учасників, які створили 5 або більше застосунків з Yallapp. Шаблони Studio Market враховуються.';

  @override
  String get verifyNotLinked =>
      'Спершу прив’яжіть акаунт Yallapp. Застосунки беруться з нього, тому враховуються лише ваші.';

  @override
  String get verifyLink => 'Прив’язати мій акаунт Yallapp';

  @override
  String verifyProgress(int count, int needed) {
    return 'Застосунків: $count з $needed';
  }

  @override
  String verifyNeedMore(int needed) {
    return 'Подати заявку можна, коли в акаунті Yallapp буде застосунків: $needed.';
  }

  @override
  String get verifyHasGold =>
      'Ви Pro-розробник. Золотий значок показується біля вашого імені.';

  @override
  String get verifyPending =>
      'Ми розглядаємо вашу заявку. Повідомимо про будь-яке рішення.';

  @override
  String verifySentOn(String date) {
    return 'Надіслано $date';
  }

  @override
  String get verifyRejected => 'Ваш попередній запит не схвалено.';

  @override
  String verifyReason(String reason) {
    return 'Причина: $reason';
  }

  @override
  String get verifyFullName => 'Повне ім’я (як у документі)';

  @override
  String get verifyIdProof => 'Посвідчення особи';

  @override
  String get verifyIdProofHint =>
      'Фото вашого посвідчення особи або паспорта. Його бачить лише команда, яка розглядає заявку.';

  @override
  String get verifyPickId => 'Виберіть фото';

  @override
  String get verifyChangeId => 'Змінити';

  @override
  String get verifyPortfolio => 'Посилання на портфоліо (до 5)';

  @override
  String get verifyAddLink => 'Додати посилання';

  @override
  String get verifyApps => 'Ваші застосунки';

  @override
  String get verifyAppsFrom => 'З вашого прив’язаного акаунта Yallapp';

  @override
  String get verifyTemplate => 'Шаблон';

  @override
  String get verifySend => 'Надіслати запит';

  @override
  String get verifyNameNeeded => 'Напишіть своє повне ім’я.';

  @override
  String get verifyIdNeeded => 'Додайте фото посвідчення.';

  @override
  String get verifyBadLink => 'Посилання починаються з https://';

  @override
  String get verifySent => 'Надіслано. Повідомимо, коли перевіримо.';

  @override
  String get notifTitle => 'Сповіщення';

  @override
  String get notifMarkAll => 'Позначити все прочитаним';

  @override
  String get notifEmpty =>
      'Нічого нового. Тут з’являються відповіді, підписки та значки.';

  @override
  String get notifUnread => 'Непрочитані';

  @override
  String get notifAll => 'Усі';

  @override
  String get notifEmail => 'Надсилати на пошту про';

  @override
  String get notifEmailBody =>
      'Сповіщення завжди показуються тут. Виберіть, які надсилати також на пошту.';

  @override
  String get notifKindAnswer => 'Відповіді на мої запитання';

  @override
  String get notifKindAccepted => 'Мою відповідь прийнято';

  @override
  String get notifKindOfficial => 'Офіційні відповіді';

  @override
  String get notifKindFriend => 'Запити в друзі';

  @override
  String get notifKindFollow => 'Нові підписники';

  @override
  String get notifKindBadge => 'Відзнаки';

  @override
  String get notifKindVerification => 'Мій запит на перевірку';

  @override
  String get notifKindOther => 'Інше';

  @override
  String get qaSearchMembers => 'Учасники';

  @override
  String get qaSearchTags => 'Теги';

  @override
  String get qaAcceptShort => 'Прийняти';

  @override
  String get feedForYou => 'Для вас';

  @override
  String get feedLatest => 'Свіжі';

  @override
  String get feedFollowing => 'Підписки';

  @override
  String get feedFollowingEmpty =>
      'Тут з’являються дописи учасників, на яких ви підписані.';

  @override
  String get postTitle => 'Допис';

  @override
  String get postNew => 'Новий допис';

  @override
  String get postHint => 'Поділіться чимось зі спільнотою';

  @override
  String get postPublish => 'Опублікувати';

  @override
  String postPhotos(int n, int max) {
    return 'Фото $n/$max';
  }

  @override
  String get postVideo => 'Відео';

  @override
  String get postPickPoster => 'Виберіть фото обкладинки';

  @override
  String get postVideoReady => 'Відео та обкладинка готові';

  @override
  String get postPending => 'Чекає на перевірку';

  @override
  String get postMore => 'Більше';

  @override
  String get postLike => 'Подобається';

  @override
  String get postComments => 'Коментарі';

  @override
  String get postShare => 'Поділитися';

  @override
  String get postSave => 'Зберегти';

  @override
  String get postDelete => 'Видалити';

  @override
  String get postDeleteConfirm => 'Видалити цей допис?';

  @override
  String get postReport => 'Поскаржитися';

  @override
  String get postLinkCopied => 'Посилання скопійовано';

  @override
  String get postNoComments => 'Коментарів ще немає. Будьте першими.';

  @override
  String get postReply => 'Відповісти';

  @override
  String postReplyingTo(String name) {
    return 'Відповідь для $name';
  }

  @override
  String get postCommentHint => 'Напишіть коментар';

  @override
  String get postSend => 'Надіслати';

  @override
  String get postSaved => 'Збережені дописи';

  @override
  String get createPost => 'Написати допис';

  @override
  String get createPostLine => 'Текст, до 10 фото або відео';

  @override
  String get createStory => 'Додати сторіз';

  @override
  String get createStoryLine => 'Фото чи коротке відео на 24 години';

  @override
  String get storyYours => 'Ваша сторіз';

  @override
  String get storyAddPhoto => 'Фото';

  @override
  String get storyAddVideo => 'Коротке відео';

  @override
  String get storyAdded => 'Ваша сторіз буде доступна 24 години';

  @override
  String storyViews(int n) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: '$n перегляду',
      many: '$n переглядів',
      few: '$n перегляди',
      one: '$n перегляд',
    );
    return '$_temp0';
  }

  @override
  String get postSavedEmpty => 'Тут з’являються збережені дописи.';

  @override
  String get msgNew => 'Нове повідомлення';

  @override
  String get msgEmpty =>
      'Розмов поки немає. Напишіть учаснику з його профілю або почніть тут.';

  @override
  String get msgDeleted => 'Повідомлення видалено';

  @override
  String get msgPhoto => 'Фото';

  @override
  String get msgStart => 'Почати';

  @override
  String get msgGroupTitle => 'Назва групи (необов’язково)';

  @override
  String msgPickPeople(int n, int max) {
    return 'Вибрано $n з $max';
  }

  @override
  String get msgNotAllowed => 'Ви не можете писати цьому учаснику.';

  @override
  String get msgHint => 'Повідомлення';

  @override
  String get msgSeen => 'Переглянуто';

  @override
  String get msgMute => 'Вимкнути сповіщення';

  @override
  String get msgUnmute => 'Увімкнути сповіщення';

  @override
  String get msgRename => 'Перейменувати групу';

  @override
  String get msgReport => 'Поскаржитися на розмову';

  @override
  String get msgLeave => 'Вийти з групи';

  @override
  String get msgHide => 'Приховати розмову';

  @override
  String get msgBlocked => 'Ви не можете відповісти в цій розмові.';

  @override
  String get msgMessage => 'Написати';

  @override
  String get groupCreate => 'Нова група';

  @override
  String get groupDiscover => 'Відкрити';

  @override
  String get groupNoneYet => 'Ви ще не приєдналися до жодної групи.';

  @override
  String get groupAll => 'Усі групи';

  @override
  String groupMembers(int n) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: '$n учасника',
      many: '$n учасників',
      few: '$n учасники',
      one: '$n учасник',
    );
    return '$_temp0';
  }

  @override
  String get groupMembersTitle => 'Учасники';

  @override
  String get groupName => 'Назва';

  @override
  String get groupAbout => 'Про що група';

  @override
  String get groupPrivate => 'Приватна';

  @override
  String get groupPublic => 'Публічна';

  @override
  String get groupPrivateLine =>
      'Учасники вступають за запитом; дописи бачать лише вони.';

  @override
  String get groupPublicLine => 'Приєднатися й читати може кожен.';

  @override
  String get groupCreateNotAllowed =>
      'Створення груп поки недоступне для вашого акаунта.';

  @override
  String get groupJoin => 'Приєднатися';

  @override
  String get groupAskToJoin => 'Подати запит';

  @override
  String get groupRequested => 'Запит надіслано';

  @override
  String get groupLeave => 'Вийти';

  @override
  String get groupOwnerMustTransfer =>
      'Перш ніж вийти, передайте групу іншому учаснику.';

  @override
  String get groupWrite => 'Написати в групі';

  @override
  String get groupJoinToRead =>
      'Це приватна група. Приєднайтеся, щоб читати дописи.';

  @override
  String get groupNoPosts => 'Дописів ще немає.';

  @override
  String get groupCover => 'Змінити обкладинку';

  @override
  String get groupRequests => 'Запити на вступ';

  @override
  String get groupDecline => 'Відхилити';

  @override
  String get groupOwner => 'Власник';

  @override
  String get groupModerator => 'Модератор';

  @override
  String get groupMakeModerator => 'Призначити модератором';

  @override
  String get groupMakeMember => 'Зробити звичайним учасником';

  @override
  String get groupHandOver => 'Передати групу';

  @override
  String get groupRemove => 'Видалити з групи';

  @override
  String get pushTitle => 'Push-сповіщення';

  @override
  String get pushBody =>
      'Виберіть, що надходить на телефон. Список у застосунку та вибір листів не змінюються.';

  @override
  String get pushOpen => 'Відкрити';

  @override
  String get pushKindMessage => 'Чати';

  @override
  String get pushKindComment => 'Коментарі до моїх дописів';

  @override
  String get pushKindReply => 'Відповіді на мої коментарі';

  @override
  String get pushKindLike => 'Вподобання моїх дописів';

  @override
  String get pushKindGroup => 'Запити та запрошення в групи';

  @override
  String get showcaseTitle => 'Вітрина';

  @override
  String get showcaseAll => 'Усі';

  @override
  String get showcaseNewest => 'Найновіші';

  @override
  String get showcaseMostLiked => 'Найпопулярніші';

  @override
  String get showcaseTypeStore => 'Магазини';

  @override
  String get showcaseTypeAcademy => 'Академії';

  @override
  String get showcaseTypeBooking => 'Броні';

  @override
  String get showcaseMadeWith => 'Створено з Yallapp';

  @override
  String get showcaseLike => 'Подобається';

  @override
  String get showcaseLiked => 'Вподобано';

  @override
  String get showcaseAppStore => 'App Store';

  @override
  String get showcasePlay => 'Google Play';

  @override
  String get showcaseWebsite => 'Сайт';

  @override
  String get showcaseEmpty => 'Тут ще немає застосунків.';

  @override
  String get academyTitle => 'Академія';

  @override
  String get academyLocked => 'Заблоковано';

  @override
  String get academyLockedNote => 'Цей курс ще не відкрито для вашого акаунта.';

  @override
  String get academyFree => 'Відкрито';

  @override
  String get academyComplete => 'Позначити виконаним';

  @override
  String get academyDone => 'Готово';

  @override
  String get academyWatch => 'Дивитися урок';

  @override
  String get academyCertificate => 'Ваш сертифікат';

  @override
  String get academyEmpty => 'Курсів ще немає.';

  @override
  String get challengesTitle => 'Челенджі';

  @override
  String get challengeUpcoming => 'Незабаром';

  @override
  String get challengeOpen => 'Відкрита';

  @override
  String get challengeVoting => 'Голосування';

  @override
  String get challengeClosed => 'Завершено';

  @override
  String get challengeRules => 'Правила';

  @override
  String get challengeEntriesTitle => 'Роботи';

  @override
  String get challengeWinners => 'Переможці';

  @override
  String get challengeVote => 'Голосувати';

  @override
  String get challengeVoted => 'Проголосовано';

  @override
  String get challengeEnter => 'Взяти участь за посиланням';

  @override
  String get challengeEnterHint => 'Посилання на ваш застосунок';

  @override
  String get challengeEntered => 'Ви берете участь';

  @override
  String get challengeSend => 'Надіслати';

  @override
  String get challengeEmpty => 'Зараз немає челенджів.';

  @override
  String get challengeCardTitle => 'Челендж тижня';

  @override
  String get boardTitle => 'Рейтинг';

  @override
  String get boardWeek => 'Цей тиждень';

  @override
  String get boardAll => 'За весь час';

  @override
  String get prosTitle => 'Профі';

  @override
  String get proAvailable => 'Доступний';

  @override
  String get proBusy => 'Зайнятий';

  @override
  String get proUnavailable => 'Не приймає замовлення';

  @override
  String get proAvailableOnly => 'Доступні зараз';

  @override
  String get proServices => 'Послуги';

  @override
  String get proPortfolio => 'Портфоліо';

  @override
  String get proSkills => 'Навички';

  @override
  String get proHire => 'Запропонувати роботу';

  @override
  String get proHireHint => 'Що вам потрібно? Щонайменше 10 символів.';

  @override
  String get proHireSent => 'Надіслано. Розмову з фахівцем відкрито.';

  @override
  String get proDirect => 'Про роботу й умови ви домовляєтеся з фахівцем самі.';

  @override
  String get prosEmpty => 'Профі поки немає.';

  @override
  String get jobsTitle => 'Вакансії';

  @override
  String get jobRemote => 'Віддалено';

  @override
  String get jobFullTime => 'Повна зайнятість';

  @override
  String get jobPartTime => 'Часткова зайнятість';

  @override
  String get jobContract => 'Контракт';

  @override
  String get jobFreelance => 'Фриланс';

  @override
  String get jobInternship => 'Стажування';

  @override
  String get jobApply => 'Подати заявку';

  @override
  String get jobApplyHint => 'Ваше повідомлення. Щонайменше 10 символів.';

  @override
  String get jobApplied => 'Ви відгукнулися';

  @override
  String get jobApplicantsTitle => 'Кандидати';

  @override
  String get jobsEmpty => 'Зараз немає вакансій.';

  @override
  String get eventsTitle => 'Події';

  @override
  String get eventAll => 'Усі';

  @override
  String get eventLive => 'Наживо';

  @override
  String get eventLiveNow => 'Зараз наживо';

  @override
  String get eventOnline => 'Онлайн';

  @override
  String get eventInPerson => 'Офлайн';

  @override
  String get eventFree => 'Безкоштовно';

  @override
  String get eventRsvp => 'Я піду';

  @override
  String get eventGoing => 'Буду';

  @override
  String get eventNotGoing => 'Не буду';

  @override
  String get eventCalendar => 'У календар';

  @override
  String get eventJoin => 'Приєднатися';

  @override
  String get eventWatch => 'Дивитися';

  @override
  String get eventReplay => 'Дивитися запис';

  @override
  String get eventCancelled => 'Скасовано';

  @override
  String get eventComments => 'Коментарі';

  @override
  String get eventCommentHint => 'Напишіть щось';

  @override
  String get eventsEmpty => 'Найближчих подій немає.';

  @override
  String showcaseLikes(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count вподобання',
      many: '$count вподобань',
      few: '$count вподобання',
      one: '$count вподобання',
    );
    return '$_temp0';
  }

  @override
  String academyLessons(int count) {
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
  String academyMinutes(int count) {
    return '$count хв';
  }

  @override
  String academyProgress(int count) {
    return 'Виконано $count%';
  }

  @override
  String challengeEntries(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count роботи',
      many: '$count робіт',
      few: '$count роботи',
      one: '$count робота',
    );
    return '$_temp0';
  }

  @override
  String challengeReward(int count) {
    return 'Балів: $count';
  }

  @override
  String challengeVotes(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count голосу',
      many: '$count голосів',
      few: '$count голоси',
      one: '$count голос',
    );
    return '$_temp0';
  }

  @override
  String boardPoints(int count) {
    return '$count бал.';
  }

  @override
  String proReviews(int count) {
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
  String proDone(int count) {
    return 'Виконано: $count';
  }

  @override
  String jobApplicants(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count кандидата',
      many: '$count кандидатів',
      few: '$count кандидати',
      one: '$count кандидат',
    );
    return '$_temp0';
  }

  @override
  String eventGoingCount(int count) {
    return 'Підуть: $count';
  }

  @override
  String boardYou(int rank, int points) {
    return 'Ви: №$rank · $points бал.';
  }

  @override
  String jobBudget(String budget) {
    return 'Бюджет: $budget';
  }

  @override
  String challengeEnds(String date) {
    return 'Завершення: $date';
  }

  @override
  String get profilePosts => 'Дописи';
}
