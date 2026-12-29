// ignore: unused_import
import 'package:intl/intl.dart' as intl;

import 'app_localizations.dart';

// ignore_for_file: type=lint

/// The translations for Russian (`ru`).
class AppLocalizationsRu extends AppLocalizations {
  AppLocalizationsRu([String locale = 'ru']) : super(locale);

  @override
  String get appName => 'Yallapp Community';

  @override
  String get commonComingSoon => 'Скоро';

  @override
  String get commonComingSoonBody =>
      'Мы над этим работаем. Появится в одном из обновлений.';

  @override
  String get commonOk => 'ОК';

  @override
  String get commonCancel => 'Отменить';

  @override
  String get commonSave => 'Сохранить';

  @override
  String get commonRetry => 'Повторить';

  @override
  String get commonClose => 'Закрыть';

  @override
  String get commonBack => 'Назад';

  @override
  String get commonSeeAll => 'Все';

  @override
  String get commonError => 'Что-то пошло не так. Повторите попытку.';

  @override
  String get commonOffline => 'Нет соединения. Проверьте интернет и повторите.';

  @override
  String get commonEmpty => 'Здесь пока пусто.';

  @override
  String get langTitle => 'Язык';

  @override
  String get langEnglish => 'English';

  @override
  String get langArabic => 'العربية';

  @override
  String get langTurkish => 'Türkçe';

  @override
  String get langFrench => 'Français';

  @override
  String get authHeadline1 => 'Создавайте приложения.';

  @override
  String get authHeadline2 => 'Создавайте вместе.';

  @override
  String get authPitch =>
      'Нас больше 18 000. Учитесь, спрашивайте\nи показывайте, что сделали.';

  @override
  String get authBubbleNour => 'Сегодня открыт мой магазин';

  @override
  String get authBubbleAccepted => 'Ответ принят';

  @override
  String get authBubblePoints => '+25 баллов';

  @override
  String get authBubbleChallenge => 'Зимний конкурс';

  @override
  String get authBubbleDays => 'Осталось 4 дня';

  @override
  String get authContinueApple => 'Продолжить с Apple';

  @override
  String get authContinueGoogle => 'Продолжить с Google';

  @override
  String get authContinueYallapp => 'Продолжить с Yallapp';

  @override
  String get authSignUpEmail => 'Регистрация по эл. почте';

  @override
  String get authAlreadyMember => 'Уже с нами?';

  @override
  String get authLogIn => 'Войти';

  @override
  String get authSignUpTitle => 'Создайте аккаунт';

  @override
  String get authSignUpLine =>
      'Учитесь, спрашивайте и показывайте свои приложения вместе с 18 000+ авторов.';

  @override
  String get authLogInTitle => 'С возвращением';

  @override
  String get authLogInLine => 'Войдите в аккаунт Community.';

  @override
  String get authName => 'Ваше имя';

  @override
  String get authEmail => 'Эл. почта';

  @override
  String get authPassword => 'Пароль';

  @override
  String get authCreateAccount => 'Создать аккаунт';

  @override
  String get authForgot => 'Забыли пароль?';

  @override
  String get authResetSent =>
      'Если аккаунт с этой почтой есть, ссылка для сброса уже в пути.';

  @override
  String get authResetTitle => 'Сброс пароля';

  @override
  String get authSendLink => 'Отправить ссылку';

  @override
  String get authNoAccount => 'Впервые здесь?';

  @override
  String get authOr => 'или';

  @override
  String get authNameNeeded => 'Введите имя.';

  @override
  String get authEmailInvalid => 'Введите правильный адрес эл. почты.';

  @override
  String get authPasswordShort => 'Минимум 8 символов.';

  @override
  String get authTerms =>
      'Продолжая, вы принимаете правила сообщества и политику конфиденциальности.';

  @override
  String get authProviderNotReady =>
      'Этот способ входа в этой сборке не настроен. Пока войдите по эл. почте.';

  @override
  String get tabHome => 'Главная';

  @override
  String get tabQa => 'Вопросы';

  @override
  String get tabCreate => 'Создать';

  @override
  String get tabLearn => 'Учиться';

  @override
  String get tabGroups => 'Группы';

  @override
  String get headerMenu => 'Меню';

  @override
  String get headerSearch => 'Поиск';

  @override
  String get headerMessages => 'Сообщения';

  @override
  String get headerNotifications => 'Уведомления';

  @override
  String get headerProfile => 'Ваш профиль';

  @override
  String get homeMorning => 'Доброе утро';

  @override
  String get homeAfternoon => 'Добрый день';

  @override
  String get homeEvening => 'Добрый вечер';

  @override
  String get homeRead => 'Читать';

  @override
  String get homeJoin => 'Участвовать';

  @override
  String get homeStartTutorial => 'Начать урок';

  @override
  String homeAnswers(int count) {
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
  String get homeTeam => 'Команда Yallapp';

  @override
  String get homeDays => 'дн.';

  @override
  String get homeHours => 'ч';

  @override
  String get homeMinutes => 'мин';

  @override
  String get homeStoryLive => 'Эфир в чт';

  @override
  String get homeStoryTutorial => 'Новый урок';

  @override
  String get homeStoryShowcase => 'Витрина';

  @override
  String get homeStoryTip => 'Совет дня';

  @override
  String get homeStoryNews => 'Что нового';

  @override
  String get homeFeedEmpty => 'Здесь появятся вопросы и уроки сообщества.';

  @override
  String get menuCommunity => 'Сообщество';

  @override
  String get menuHome => 'Главная';

  @override
  String get menuQa => 'Вопросы';

  @override
  String get menuTutorials => 'Уроки';

  @override
  String get menuAcademy => 'Академия';

  @override
  String get menuShowcase => 'Витрина';

  @override
  String get menuChallenges => 'Конкурсы';

  @override
  String get menuGroups => 'Группы';

  @override
  String get menuFriends => 'Друзья';

  @override
  String get menuPros => 'Профи';

  @override
  String get menuEvents => 'События';

  @override
  String get menuYourGroups => 'Ваши группы';

  @override
  String get menuGroupsSoon => 'Группы появятся в одном из обновлений.';

  @override
  String get menuLight => 'Светлая';

  @override
  String get menuDark => 'Тёмная';

  @override
  String get menuSaved => 'Сохранённые';

  @override
  String get menuSettings => 'Настройки';

  @override
  String get menuLogOut => 'Выйти';

  @override
  String menuPoints(int points) {
    final intl.NumberFormat pointsNumberFormat =
        intl.NumberFormat.decimalPattern(localeName);
    final String pointsString = pointsNumberFormat.format(points);

    return '$pointsString б.';
  }

  @override
  String get createTitle => 'Создать';

  @override
  String get createAsk => 'Задать вопрос';

  @override
  String get createAskLine =>
      'Получайте ответы от сообщества и команды Yallapp.';

  @override
  String get createShowcase => 'Показать приложение';

  @override
  String get createShowcaseLine => 'Покажите, что вы сделали в Yallapp.';

  @override
  String get createChallenge => 'Участвовать в конкурсе';

  @override
  String get createChallengeLine => 'Создавайте на заданную тему и побеждайте.';

  @override
  String get profileTitle => 'Профиль';

  @override
  String get profileEdit => 'Изменить профиль';

  @override
  String get profileFollowers => 'Подписчики';

  @override
  String get profileFollowing => 'Подписки';

  @override
  String get profileFriends => 'Друзья';

  @override
  String get profilePoints => 'Баллы';

  @override
  String get profileAnswers => 'Ответы';

  @override
  String get profileQuestions => 'Вопросы';

  @override
  String get profileBadges => 'Значки';

  @override
  String get profileNoBadges =>
      'Значков пока нет. Отвечайте, учите и создавайте, чтобы получить их.';

  @override
  String get profileBadgeGold => 'Pro-разработчик';

  @override
  String get profileBadgeGreen => 'Проверенный бизнес';

  @override
  String get profileBadgeBlue => 'Активный участник';

  @override
  String get profileSkills => 'Навыки';

  @override
  String get profileApps => 'Приложения на Yallapp';

  @override
  String get profileNoApps => 'Привязанных приложений пока нет.';

  @override
  String get profileLinkYallapp => 'Привязать аккаунт Yallapp';

  @override
  String get profileLinkLine => 'Покажите свои приложения и получайте значки.';

  @override
  String get profileLinkOpened =>
      'Подтвердите привязку на открывшейся странице и вернитесь.';

  @override
  String profileJoined(String date) {
    return 'С нами с $date';
  }

  @override
  String get profileBio => 'О себе';

  @override
  String get profileName => 'Название';

  @override
  String get profileUsername => 'Имя пользователя';

  @override
  String get profileAddSkill => 'Добавить навык';

  @override
  String get profileChangePhoto => 'Сменить фото';

  @override
  String get profileSaved => 'Профиль сохранён.';

  @override
  String get profileTeam => 'Команда Yallapp';

  @override
  String get socialFollow => 'Подписаться';

  @override
  String get socialFollowingState => 'Вы подписаны';

  @override
  String get socialFollowsYou => 'Ваш подписчик';

  @override
  String get socialAddFriend => 'Добавить в друзья';

  @override
  String get socialRequested => 'Заявка отправлена';

  @override
  String get socialAccept => 'Принять';

  @override
  String get socialDecline => 'Отклонить';

  @override
  String get socialFriendsState => 'Друзья';

  @override
  String get socialRemoveFriend => 'Удалить из друзей';

  @override
  String get socialCancelRequest => 'Отменить заявку';

  @override
  String get socialUnfollow => 'Отписаться';

  @override
  String get socialBlock => 'Заблокировать';

  @override
  String get socialUnblock => 'Разблокировать';

  @override
  String socialBlockConfirm(String name) {
    return 'Заблокировать $name? Ваши публикации и сообщения станут недоступны этому участнику, а вы не увидите его.';
  }

  @override
  String get socialBlockedNote => 'Этот участник у вас заблокирован.';

  @override
  String get socialReport => 'Пожаловаться';

  @override
  String get socialReportTitle => 'Почему вы жалуетесь?';

  @override
  String get socialReasonSpam => 'Спам или реклама';

  @override
  String get socialReasonHarassment => 'Оскорбления или травля';

  @override
  String get socialReasonHate => 'Язык вражды';

  @override
  String get socialReasonMisinformation => 'Ложная информация';

  @override
  String get socialReasonImpersonation => 'Выдаёт себя за другого';

  @override
  String get socialReasonInappropriate => 'Неприемлемый контент';

  @override
  String get socialReasonOther => 'Другое';

  @override
  String get socialReportNote => 'Хотите что-то добавить? (необязательно)';

  @override
  String get socialReportSend => 'Отправить жалобу';

  @override
  String get socialReportSent => 'Спасибо. Модераторы всё проверят.';

  @override
  String get socialFriendRequests => 'Заявки в друзья';

  @override
  String get socialNoRequests => 'Заявок в друзья нет.';

  @override
  String get socialNoFollowers => 'Подписчиков пока нет.';

  @override
  String get socialNoFollowing => 'Подписок пока нет.';

  @override
  String get socialNoFriends => 'Друзей пока нет.';

  @override
  String get socialMore => 'Больше';

  @override
  String get settingsTitle => 'Настройки';

  @override
  String get settingsAccount => 'Профиль';

  @override
  String get settingsAppearance => 'Оформление';

  @override
  String get settingsSystem => 'Как на телефоне';

  @override
  String get settingsLight => 'Светлая';

  @override
  String get settingsDark => 'Тёмная';

  @override
  String get settingsBlocked => 'Заблокированные';

  @override
  String get settingsNoBlocked => 'У вас нет заблокированных.';

  @override
  String get settingsYallapp => 'Аккаунт Yallapp';

  @override
  String get settingsLinked => 'Привязан';

  @override
  String get settingsNotLinked => 'Не привязан';

  @override
  String get settingsLink => 'Привязать';

  @override
  String get settingsUnlink => 'Отвязать';

  @override
  String get settingsUnlinkConfirm =>
      'Отвязать аккаунт Yallapp? Приложения исчезнут из профиля, а значки, которым они нужны, пропадут.';

  @override
  String get linkSuggestTitle => 'Нашли ваш аккаунт Yallapp. Привязать?';

  @override
  String linkSuggestNamed(String name) {
    return 'Нашли ваш аккаунт Yallapp, $name. Привязать?';
  }

  @override
  String get linkSuggestLine => 'Ваши приложения появятся в профиле.';

  @override
  String get linkSuggestLink => 'Привязать';

  @override
  String get linkSuggestDismiss => 'Скрыть';

  @override
  String get linkSuggestDone => 'Привязано к Yallapp.';

  @override
  String get settingsAbout => 'О нас';

  @override
  String get settingsPrivacy => 'Политика конфиденциальности';

  @override
  String settingsVersion(String version) {
    return 'Версия $version';
  }

  @override
  String get settingsLogOutConfirm =>
      'Выйти из Yallapp Community на этом телефоне?';

  @override
  String get savedEmpty => 'Здесь появятся сохранённые вопросы и уроки.';

  @override
  String get profileApply => 'Подать заявку';

  @override
  String get profileApplyLine =>
      'У вас 5+ приложений на Yallapp. Подайте заявку на значок Pro-разработчика.';

  @override
  String get commonShowMore => 'Показать ещё';

  @override
  String get settingsEmail => 'Эл. почта';

  @override
  String get settingsEmailUnconfirmed => 'Не подтверждено';

  @override
  String get settingsResend => 'Отправить ссылку снова';

  @override
  String get settingsResent => 'Отправлено. Проверьте почту.';

  @override
  String get settingsDeleteAccount => 'Удалить аккаунт';

  @override
  String get settingsDeleteLine =>
      'Профиль, подписки и друзья удалятся сразу. Вопросы и ответы останутся с подписью «Удалённый участник».';

  @override
  String get settingsDeletePassword => 'Ваш пароль';

  @override
  String get settingsDeleteConfirm => 'Удалить мой аккаунт';

  @override
  String get openingTag => 'Создавайте приложения. Вместе.';

  @override
  String get socialReasonMisleading => 'Вводит в заблуждение или мошенничество';

  @override
  String get qaTitle => 'Вопросы';

  @override
  String get qaAskQuestion => 'Задать вопрос';

  @override
  String qaViews(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count просмотра',
      many: '$count просмотров',
      few: '$count просмотра',
      one: '$count просмотр',
    );
    return '$_temp0';
  }

  @override
  String qaAnswerCount(int count) {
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
  String qaReplyCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count ответа',
      many: '$count ответов',
      few: '$count ответа',
      one: '$count ответ',
      zero: 'Ответить',
    );
    return '$_temp0';
  }

  @override
  String get qaAccepted => 'Принят';

  @override
  String get qaOfficial => 'Официально';

  @override
  String get qaJustNow => 'сейчас';

  @override
  String qaMinutes(int count) {
    return '$count мин';
  }

  @override
  String qaHours(int count) {
    return '$count ч';
  }

  @override
  String qaDays(int count) {
    return '$count дн.';
  }

  @override
  String qaAgo(String time) {
    return '$time назад';
  }

  @override
  String get qaSave => 'Сохранить';

  @override
  String get qaSaved => 'Сохранено';

  @override
  String get qaVoteUp => 'Голос за';

  @override
  String get qaVoteDown => 'Голос против';

  @override
  String get qaAccept => 'Принять этот ответ';

  @override
  String get qaUnaccept => 'Отменить принятие';

  @override
  String get qaWriteAnswer => 'Написать ответ';

  @override
  String get qaAnswerHint => 'Расскажите, что помогло вам…';

  @override
  String get qaPost => 'Опубликовать';

  @override
  String get qaReplyHint => 'Напишите ответ…';

  @override
  String get qaPending =>
      'Ждёт проверки. Другие увидят после одобрения модератором.';

  @override
  String qaTooShort(int count) {
    return 'Минимум символов: $count.';
  }

  @override
  String get qaOwnVote => 'За свою публикацию голосовать нельзя.';

  @override
  String get qaReport => 'Пожаловаться';

  @override
  String get qaRankNewcomer => 'Новичок';

  @override
  String get qaRankMember => 'Участник';

  @override
  String get qaRankContributor => 'Участник';

  @override
  String get qaRankExpert => 'Эксперт';

  @override
  String get qaRankPro => 'Профи';

  @override
  String get qaFilterAll => 'Все';

  @override
  String get qaFilterUnanswered => 'Без ответа';

  @override
  String get qaFilterAnswered => 'С ответом';

  @override
  String get qaFilterOfficial => 'Официальные ответы';

  @override
  String get qaFilterFollowing => 'Подписки';

  @override
  String get qaSortActive => 'Активные';

  @override
  String get qaSortNewest => 'Новые';

  @override
  String get qaSortVotes => 'Популярные';

  @override
  String get qaEmpty => 'Вопросов пока нет. Задайте первый.';

  @override
  String get qaAskTitleLabel => 'Ваш вопрос';

  @override
  String get qaAskTitleHint => 'Как мне…';

  @override
  String get qaAskBodyLabel => 'Подробности';

  @override
  String get qaAskBodyHint => 'Что вы хотите сделать и что уже пробовали?';

  @override
  String get qaAskSection => 'Раздел';

  @override
  String get qaAskTags => 'Теги (до 5)';

  @override
  String get qaAskLanguage => 'Язык';

  @override
  String get qaSimilarTitle => 'Уже спрашивали?';

  @override
  String get qaSimilarBody => 'Эти похожи на ваш. Возможно, ответ уже есть.';

  @override
  String get qaAskSend => 'Опубликовать вопрос';

  @override
  String get qaSearchHint => 'Поиск по вопросам и урокам';

  @override
  String qaSearchEmpty(String query) {
    return 'По запросу «$query» ничего не найдено.';
  }

  @override
  String get qaSearchQuestions => 'Вопросы';

  @override
  String get qaSearchTutorials => 'Уроки';

  @override
  String get tutTitle => 'Учиться';

  @override
  String get tutSubtitle => 'Официальные уроки команды Yallapp';

  @override
  String get tutArticle => 'Статья';

  @override
  String get tutVideo => 'Видео';

  @override
  String get tutAllKinds => 'Все';

  @override
  String get tutLevelBeginner => 'Начальный';

  @override
  String get tutLevelIntermediate => 'Средний';

  @override
  String get tutLevelAdvanced => 'Продвинутый';

  @override
  String get tutAnyLevel => 'Любой уровень';

  @override
  String get tutAnyLanguage => 'Любой язык';

  @override
  String tutMinRead(int count) {
    return '$count мин чтения';
  }

  @override
  String get tutWatch => 'Смотреть видео';

  @override
  String get tutOfficial => 'Официально';

  @override
  String get tutEmpty => 'Здесь пока нет уроков.';

  @override
  String get tutCannotOpen => 'Не удалось открыть видео.';

  @override
  String get verifyTitle => 'Pro-разработчик';

  @override
  String get verifyIntro =>
      'Золотой значок для тех, кто создал 5 или больше приложений в Yallapp. Шаблоны Studio Market учитываются.';

  @override
  String get verifyNotLinked =>
      'Сначала привяжите аккаунт Yallapp. Приложения берутся из него, поэтому считаются только ваши.';

  @override
  String get verifyLink => 'Привязать мой аккаунт Yallapp';

  @override
  String verifyProgress(int count, int needed) {
    return 'Приложений: $count из $needed';
  }

  @override
  String verifyNeedMore(int needed) {
    return 'Подать заявку можно, когда приложений в аккаунте Yallapp будет $needed.';
  }

  @override
  String get verifyHasGold =>
      'У вас статус Pro-разработчика. Золотой значок показывается рядом с именем.';

  @override
  String get verifyPending =>
      'Мы проверяем вашу заявку. Сообщим о любом решении.';

  @override
  String verifySentOn(String date) {
    return 'Отправлена $date';
  }

  @override
  String get verifyRejected => 'Прошлую заявку не одобрили.';

  @override
  String verifyReason(String reason) {
    return 'Причина: $reason';
  }

  @override
  String get verifyFullName => 'Полное имя (как в документе)';

  @override
  String get verifyIdProof => 'Подтверждение личности';

  @override
  String get verifyIdProofHint =>
      'Фото удостоверения личности или паспорта. Его видит только команда, проверяющая заявку.';

  @override
  String get verifyPickId => 'Выбрать фото';

  @override
  String get verifyChangeId => 'Изменить';

  @override
  String get verifyPortfolio => 'Ссылки на портфолио (до 5)';

  @override
  String get verifyAddLink => 'Добавить ссылку';

  @override
  String get verifyApps => 'Ваши приложения';

  @override
  String get verifyAppsFrom => 'Из привязанного аккаунта Yallapp';

  @override
  String get verifyTemplate => 'Шаблон';

  @override
  String get verifySend => 'Отправить заявку';

  @override
  String get verifyNameNeeded => 'Напишите полное имя.';

  @override
  String get verifyIdNeeded => 'Добавьте фото документа.';

  @override
  String get verifyBadLink => 'Ссылки начинаются с https://';

  @override
  String get verifySent => 'Отправлено. Сообщим, когда проверим.';

  @override
  String get notifTitle => 'Уведомления';

  @override
  String get notifMarkAll => 'Прочитать все';

  @override
  String get notifEmpty =>
      'Нового нет. Здесь появятся ответы, подписки и значки.';

  @override
  String get notifUnread => 'Непрочитанные';

  @override
  String get notifAll => 'Все';

  @override
  String get notifEmail => 'Писать мне на почту о';

  @override
  String get notifEmailBody =>
      'Уведомления всегда приходят сюда. Выберите, о чём ещё писать на почту.';

  @override
  String get notifKindAnswer => 'Ответы на мои вопросы';

  @override
  String get notifKindAccepted => 'Мой ответ принят';

  @override
  String get notifKindOfficial => 'Официальные ответы';

  @override
  String get notifKindFriend => 'Заявки в друзья';

  @override
  String get notifKindFollow => 'Новые подписчики';

  @override
  String get notifKindBadge => 'Значки';

  @override
  String get notifKindVerification => 'Моя заявка на проверку';

  @override
  String get notifKindOther => 'Другое';

  @override
  String get qaSearchMembers => 'Участники';

  @override
  String get qaSearchTags => 'Теги';

  @override
  String get qaAcceptShort => 'Принять';

  @override
  String get feedForYou => 'Для вас';

  @override
  String get feedLatest => 'Свежее';

  @override
  String get feedFollowing => 'Подписки';

  @override
  String get feedFollowingEmpty =>
      'Здесь появятся публикации участников, на которых вы подписаны.';

  @override
  String get postTitle => 'Публикация';

  @override
  String get postNew => 'Новая публикация';

  @override
  String get postHint => 'Поделитесь чем-нибудь с сообществом';

  @override
  String get postPublish => 'Опубликовать';

  @override
  String postPhotos(int n, int max) {
    return 'Фото $n/$max';
  }

  @override
  String get postVideo => 'Видео';

  @override
  String get postPickPoster => 'Выберите обложку';

  @override
  String get postVideoReady => 'Видео и обложка готовы';

  @override
  String get postPending => 'Ждёт проверки';

  @override
  String get postMore => 'Больше';

  @override
  String get postLike => 'Нравится';

  @override
  String get postComments => 'Комментарии';

  @override
  String get postShare => 'Поделиться';

  @override
  String get postSave => 'Сохранить';

  @override
  String get postDelete => 'Удалить';

  @override
  String get postDeleteConfirm => 'Удалить эту публикацию?';

  @override
  String get postReport => 'Пожаловаться';

  @override
  String get postLinkCopied => 'Ссылка скопирована';

  @override
  String get postNoComments => 'Комментариев пока нет. Будьте первыми.';

  @override
  String get postReply => 'Ответить';

  @override
  String postReplyingTo(String name) {
    return 'Ответ для $name';
  }

  @override
  String get postCommentHint => 'Написать комментарий';

  @override
  String get postSend => 'Отправить';

  @override
  String get postSaved => 'Сохранённые публикации';

  @override
  String get createPost => 'Написать публикацию';

  @override
  String get createPostLine => 'Текст, до 10 фото или видео';

  @override
  String get createStory => 'Добавить историю';

  @override
  String get createStoryLine => 'Фото или короткое видео на 24 часа';

  @override
  String get storyYours => 'Ваша история';

  @override
  String get storyAddPhoto => 'Фото';

  @override
  String get storyAddVideo => 'Короткое видео';

  @override
  String get storyAdded => 'Ваша история доступна 24 часа';

  @override
  String storyViews(int n) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: '$n просмотра',
      many: '$n просмотров',
      few: '$n просмотра',
      one: '$n просмотр',
    );
    return '$_temp0';
  }

  @override
  String get postSavedEmpty => 'Здесь появятся сохранённые публикации.';

  @override
  String get msgNew => 'Новое сообщение';

  @override
  String get msgEmpty =>
      'Переписок пока нет. Напишите участнику из его профиля или начните здесь.';

  @override
  String get msgDeleted => 'Сообщение удалено';

  @override
  String get msgPhoto => 'Фото';

  @override
  String get msgStart => 'Начать';

  @override
  String get msgGroupTitle => 'Название группы (необязательно)';

  @override
  String msgPickPeople(int n, int max) {
    return 'Выбрано $n из $max';
  }

  @override
  String get msgNotAllowed => 'Этому участнику нельзя написать.';

  @override
  String get msgHint => 'Сообщение';

  @override
  String get msgSeen => 'Просмотрено';

  @override
  String get msgMute => 'Отключить уведомления';

  @override
  String get msgUnmute => 'Включить уведомления';

  @override
  String get msgRename => 'Переименовать группу';

  @override
  String get msgReport => 'Пожаловаться на переписку';

  @override
  String get msgLeave => 'Выйти из группы';

  @override
  String get msgHide => 'Скрыть переписку';

  @override
  String get msgBlocked => 'В этой переписке нельзя ответить.';

  @override
  String get msgMessage => 'Написать';

  @override
  String get groupCreate => 'Новая группа';

  @override
  String get groupDiscover => 'Открыть';

  @override
  String get groupNoneYet => 'Вы пока не состоите ни в одной группе.';

  @override
  String get groupAll => 'Все группы';

  @override
  String groupMembers(int n) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: '$n участника',
      many: '$n участников',
      few: '$n участника',
      one: '$n участник',
    );
    return '$_temp0';
  }

  @override
  String get groupMembersTitle => 'Участники';

  @override
  String get groupName => 'Название';

  @override
  String get groupAbout => 'О чём эта группа';

  @override
  String get groupPrivate => 'Закрытая';

  @override
  String get groupPublic => 'Открытая';

  @override
  String get groupPrivateLine =>
      'Вступление по заявке; публикации видят только участники.';

  @override
  String get groupPublicLine => 'Любой может вступить и читать.';

  @override
  String get groupCreateNotAllowed =>
      'Создание групп для вашего аккаунта пока недоступно.';

  @override
  String get groupJoin => 'Вступить';

  @override
  String get groupAskToJoin => 'Подать заявку';

  @override
  String get groupRequested => 'Заявка отправлена';

  @override
  String get groupLeave => 'Выйти';

  @override
  String get groupOwnerMustTransfer =>
      'Перед выходом передайте группу другому участнику.';

  @override
  String get groupWrite => 'Написать в группу';

  @override
  String get groupJoinToRead =>
      'Это закрытая группа. Вступите, чтобы читать публикации.';

  @override
  String get groupNoPosts => 'Публикаций пока нет.';

  @override
  String get groupCover => 'Сменить обложку';

  @override
  String get groupRequests => 'Заявки на вступление';

  @override
  String get groupDecline => 'Отклонить';

  @override
  String get groupOwner => 'Владелец';

  @override
  String get groupModerator => 'Модератор';

  @override
  String get groupMakeModerator => 'Сделать модератором';

  @override
  String get groupMakeMember => 'Снять права модератора';

  @override
  String get groupHandOver => 'Передать группу';

  @override
  String get groupRemove => 'Удалить из группы';

  @override
  String get pushTitle => 'Push-уведомления';

  @override
  String get pushBody =>
      'Выберите, что присылать на телефон. Список в приложении и настройки почты не меняются.';

  @override
  String get pushOpen => 'Открыть';

  @override
  String get pushKindMessage => 'Сообщения';

  @override
  String get pushKindComment => 'Комментарии к моим публикациям';

  @override
  String get pushKindReply => 'Ответы на мои комментарии';

  @override
  String get pushKindLike => 'Лайки моих публикаций';

  @override
  String get pushKindGroup => 'Заявки и приглашения в группы';

  @override
  String get showcaseTitle => 'Витрина';

  @override
  String get showcaseAll => 'Все';

  @override
  String get showcaseNewest => 'Новые';

  @override
  String get showcaseMostLiked => 'Популярные';

  @override
  String get showcaseTypeStore => 'Магазины';

  @override
  String get showcaseTypeAcademy => 'Академии';

  @override
  String get showcaseTypeBooking => 'Брони';

  @override
  String get showcaseMadeWith => 'Сделано в Yallapp';

  @override
  String get showcaseLike => 'Нравится';

  @override
  String get showcaseLiked => 'Понравилось';

  @override
  String get showcaseAppStore => 'App Store';

  @override
  String get showcasePlay => 'Google Play';

  @override
  String get showcaseWebsite => 'Сайт';

  @override
  String get showcaseEmpty => 'Здесь пока нет приложений.';

  @override
  String get academyTitle => 'Академия';

  @override
  String get academyLocked => 'Заблокирован';

  @override
  String get academyLockedNote =>
      'Этот курс пока не открыт для вашего аккаунта.';

  @override
  String get academyFree => 'Открыт';

  @override
  String get academyComplete => 'Отметить выполненным';

  @override
  String get academyDone => 'Готово';

  @override
  String get academyWatch => 'Смотреть урок';

  @override
  String get academyCertificate => 'Ваш сертификат';

  @override
  String get academyEmpty => 'Курсов пока нет.';

  @override
  String get challengesTitle => 'Конкурсы';

  @override
  String get challengeUpcoming => 'Скоро';

  @override
  String get challengeOpen => 'Открыта';

  @override
  String get challengeVoting => 'Голосование';

  @override
  String get challengeClosed => 'Завершён';

  @override
  String get challengeRules => 'Правила';

  @override
  String get challengeEntriesTitle => 'Работы';

  @override
  String get challengeWinners => 'Победители';

  @override
  String get challengeVote => 'Голосовать';

  @override
  String get challengeVoted => 'Голос отдан';

  @override
  String get challengeEnter => 'Участвовать по ссылке';

  @override
  String get challengeEnterHint => 'Ссылка на ваше приложение';

  @override
  String get challengeEntered => 'Участие принято';

  @override
  String get challengeSend => 'Отправить';

  @override
  String get challengeEmpty => 'Сейчас конкурсов нет.';

  @override
  String get challengeCardTitle => 'Конкурс недели';

  @override
  String get boardTitle => 'Рейтинг';

  @override
  String get boardWeek => 'Эта неделя';

  @override
  String get boardAll => 'За всё время';

  @override
  String get prosTitle => 'Профи';

  @override
  String get proAvailable => 'Свободен';

  @override
  String get proBusy => 'Занят';

  @override
  String get proUnavailable => 'Не берёт заказы';

  @override
  String get proAvailableOnly => 'Свободны сейчас';

  @override
  String get proServices => 'Услуги';

  @override
  String get proPortfolio => 'Портфолио';

  @override
  String get proSkills => 'Навыки';

  @override
  String get proHire => 'Предложить работу';

  @override
  String get proHireHint => 'Что вам нужно? Минимум 10 символов.';

  @override
  String get proHireSent => 'Отправлено. Переписка со специалистом открыта.';

  @override
  String get proDirect =>
      'О работе и условиях вы договариваетесь со специалистом напрямую.';

  @override
  String get prosEmpty => 'Профи пока нет.';

  @override
  String get jobsTitle => 'Вакансии';

  @override
  String get jobRemote => 'Удалённо';

  @override
  String get jobFullTime => 'Полная занятость';

  @override
  String get jobPartTime => 'Частичная занятость';

  @override
  String get jobContract => 'Контракт';

  @override
  String get jobFreelance => 'Фриланс';

  @override
  String get jobInternship => 'Стажировка';

  @override
  String get jobApply => 'Подать заявку';

  @override
  String get jobApplyHint => 'Ваше сообщение. Минимум 10 символов.';

  @override
  String get jobApplied => 'Отклик отправлен';

  @override
  String get jobApplicantsTitle => 'Кандидаты';

  @override
  String get jobsEmpty => 'Сейчас вакансий нет.';

  @override
  String get eventsTitle => 'События';

  @override
  String get eventAll => 'Все';

  @override
  String get eventLive => 'В эфире';

  @override
  String get eventLiveNow => 'Сейчас в эфире';

  @override
  String get eventOnline => 'Онлайн';

  @override
  String get eventInPerson => 'Очно';

  @override
  String get eventFree => 'Бесплатно';

  @override
  String get eventRsvp => 'Пойду';

  @override
  String get eventGoing => 'Буду';

  @override
  String get eventNotGoing => 'Не пойду';

  @override
  String get eventCalendar => 'Добавить в календарь';

  @override
  String get eventJoin => 'Вступить';

  @override
  String get eventWatch => 'Смотреть';

  @override
  String get eventReplay => 'Смотреть запись';

  @override
  String get eventCancelled => 'Отменено';

  @override
  String get eventComments => 'Комментарии';

  @override
  String get eventCommentHint => 'Напишите что-нибудь';

  @override
  String get eventsEmpty => 'Ближайших мероприятий нет.';

  @override
  String showcaseLikes(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count лайка',
      many: '$count лайков',
      few: '$count лайка',
      one: '$count лайк',
    );
    return '$_temp0';
  }

  @override
  String academyLessons(int count) {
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
  String academyMinutes(int count) {
    return '$count мин';
  }

  @override
  String academyProgress(int count) {
    return 'Пройдено $count%';
  }

  @override
  String challengeEntries(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count работы',
      many: '$count работ',
      few: '$count работы',
      one: '$count работа',
    );
    return '$_temp0';
  }

  @override
  String challengeReward(int count) {
    return 'Баллы: $count';
  }

  @override
  String challengeVotes(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count голоса',
      many: '$count голосов',
      few: '$count голоса',
      one: '$count голос',
    );
    return '$_temp0';
  }

  @override
  String boardPoints(int count) {
    return '$count б.';
  }

  @override
  String proReviews(int count) {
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
  String proDone(int count) {
    return 'Пройдено: $count';
  }

  @override
  String jobApplicants(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count кандидата',
      many: '$count кандидатов',
      few: '$count кандидата',
      one: '$count кандидат',
    );
    return '$_temp0';
  }

  @override
  String eventGoingCount(int count) {
    return 'Участников: $count';
  }

  @override
  String boardYou(int rank, int points) {
    return 'Вы: №$rank · $points б.';
  }

  @override
  String jobBudget(String budget) {
    return 'Бюджет: $budget';
  }

  @override
  String challengeEnds(String date) {
    return 'Окончание: $date';
  }

  @override
  String get profilePosts => 'Публикации';
}
