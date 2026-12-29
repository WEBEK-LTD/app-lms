// ignore: unused_import
import 'package:intl/intl.dart' as intl;

import 'app_localizations.dart';

// ignore_for_file: type=lint

/// The translations for German (`de`).
class AppLocalizationsDe extends AppLocalizations {
  AppLocalizationsDe([String locale = 'de']) : super(locale);

  @override
  String get appName => 'Yallapp Community';

  @override
  String get commonComingSoon => 'Bald verfügbar';

  @override
  String get commonComingSoonBody =>
      'Daran arbeiten wir. Es kommt mit einem der nächsten Updates.';

  @override
  String get commonOk => 'OK';

  @override
  String get commonCancel => 'Abbrechen';

  @override
  String get commonSave => 'Speichern';

  @override
  String get commonRetry => 'Erneut versuchen';

  @override
  String get commonClose => 'Schließen';

  @override
  String get commonBack => 'Zurück';

  @override
  String get commonSeeAll => 'Alle ansehen';

  @override
  String get commonError => 'Etwas ist schiefgelaufen. Bitte erneut versuchen.';

  @override
  String get commonOffline =>
      'Sie sind offline. Prüfen Sie die Verbindung und versuchen Sie es erneut.';

  @override
  String get commonEmpty => 'Noch nichts hier.';

  @override
  String get langTitle => 'Sprache';

  @override
  String get langEnglish => 'English';

  @override
  String get langArabic => 'العربية';

  @override
  String get langTurkish => 'Türkçe';

  @override
  String get langFrench => 'Français';

  @override
  String get authHeadline1 => 'Apps bauen.';

  @override
  String get authHeadline2 => 'Gemeinsam bauen.';

  @override
  String get authPitch =>
      '18.000+ App-Macher sind dabei. Lernen, fragen\nund Gebautes zeigen.';

  @override
  String get authBubbleNour => 'Mein Shop ist heute gestartet';

  @override
  String get authBubbleAccepted => 'Antwort akzeptiert';

  @override
  String get authBubblePoints => '+25 Punkte';

  @override
  String get authBubbleChallenge => 'Winter-Challenge';

  @override
  String get authBubbleDays => 'Noch 4 Tage';

  @override
  String get authContinueApple => 'Mit Apple fortfahren';

  @override
  String get authContinueGoogle => 'Mit Google fortfahren';

  @override
  String get authContinueYallapp => 'Mit Yallapp fortfahren';

  @override
  String get authSignUpEmail => 'Mit E-Mail registrieren';

  @override
  String get authAlreadyMember => 'Schon Mitglied?';

  @override
  String get authLogIn => 'Anmelden';

  @override
  String get authSignUpTitle => 'Konto erstellen';

  @override
  String get authSignUpLine =>
      'Lernen, fragen und Apps zeigen mit 18.000+ App-Machern.';

  @override
  String get authLogInTitle => 'Willkommen zurück';

  @override
  String get authLogInLine => 'Melden Sie sich bei Ihrem Community-Konto an.';

  @override
  String get authName => 'Ihr Name';

  @override
  String get authEmail => 'E-Mail';

  @override
  String get authPassword => 'Passwort';

  @override
  String get authCreateAccount => 'Konto erstellen';

  @override
  String get authForgot => 'Passwort vergessen?';

  @override
  String get authResetSent =>
      'Falls es ein Konto mit dieser E-Mail gibt, ist ein Link zum Zurücksetzen unterwegs.';

  @override
  String get authResetTitle => 'Passwort zurücksetzen';

  @override
  String get authSendLink => 'Link senden';

  @override
  String get authNoAccount => 'Neu hier?';

  @override
  String get authOr => 'oder';

  @override
  String get authNameNeeded => 'Geben Sie Ihren Namen ein.';

  @override
  String get authEmailInvalid => 'Geben Sie eine gültige E-Mail ein.';

  @override
  String get authPasswordShort => 'Mindestens 8 Zeichen.';

  @override
  String get authTerms =>
      'Wenn Sie fortfahren, stimmen Sie den Community-Regeln und der Datenschutzerklärung zu.';

  @override
  String get authProviderNotReady =>
      'Diese Anmeldung ist in dieser Version nicht eingerichtet. Nutzen Sie vorerst E-Mail.';

  @override
  String get tabHome => 'Start';

  @override
  String get tabQa => 'Fragen';

  @override
  String get tabCreate => 'Erstellen';

  @override
  String get tabLearn => 'Lernen';

  @override
  String get tabGroups => 'Gruppen';

  @override
  String get headerMenu => 'Speisekarte';

  @override
  String get headerSearch => 'Suchen';

  @override
  String get headerMessages => 'Nachrichten';

  @override
  String get headerNotifications => 'Mitteilungen';

  @override
  String get headerProfile => 'Ihr Profil';

  @override
  String get homeMorning => 'Guten Morgen';

  @override
  String get homeAfternoon => 'Guten Tag';

  @override
  String get homeEvening => 'Guten Abend';

  @override
  String get homeRead => 'Lesen';

  @override
  String get homeJoin => 'Jetzt beitreten';

  @override
  String get homeStartTutorial => 'Tutorial starten';

  @override
  String homeAnswers(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count Antworten',
      one: '$count Antwort',
    );
    return '$_temp0';
  }

  @override
  String get homeTeam => 'Yallapp-Team';

  @override
  String get homeDays => 'Tage';

  @override
  String get homeHours => 'Std.';

  @override
  String get homeMinutes => 'Min.';

  @override
  String get homeStoryLive => 'Live Do.';

  @override
  String get homeStoryTutorial => 'Neues Tutorial';

  @override
  String get homeStoryShowcase => 'Schaufenster';

  @override
  String get homeStoryTip => 'Tipp des Tages';

  @override
  String get homeStoryNews => 'Neuigkeiten';

  @override
  String get homeFeedEmpty =>
      'Fragen und Tutorials aus der Community erscheinen hier.';

  @override
  String get menuCommunity => 'Community';

  @override
  String get menuHome => 'Start';

  @override
  String get menuQa => 'Fragen';

  @override
  String get menuTutorials => 'Tutorials';

  @override
  String get menuAcademy => 'Akademie';

  @override
  String get menuShowcase => 'Schaufenster';

  @override
  String get menuChallenges => 'Challenges';

  @override
  String get menuGroups => 'Gruppen';

  @override
  String get menuFriends => 'Freunde';

  @override
  String get menuPros => 'Profis';

  @override
  String get menuEvents => 'Events';

  @override
  String get menuYourGroups => 'Ihre Gruppen';

  @override
  String get menuGroupsSoon => 'Gruppen kommen mit einem der nächsten Updates.';

  @override
  String get menuLight => 'Hell';

  @override
  String get menuDark => 'Dunkel';

  @override
  String get menuSaved => 'Gespeichert';

  @override
  String get menuSettings => 'Einstellungen';

  @override
  String get menuLogOut => 'Abmelden';

  @override
  String menuPoints(int points) {
    final intl.NumberFormat pointsNumberFormat =
        intl.NumberFormat.decimalPattern(localeName);
    final String pointsString = pointsNumberFormat.format(points);

    return '$pointsString Pkt.';
  }

  @override
  String get createTitle => 'Erstellen';

  @override
  String get createAsk => 'Frage stellen';

  @override
  String get createAskLine =>
      'Antworten von der Community und dem Yallapp-Team erhalten.';

  @override
  String get createShowcase => 'App zeigen';

  @override
  String get createShowcaseLine =>
      'Teilen Sie, was Sie mit Yallapp gebaut haben.';

  @override
  String get createChallenge => 'Bei Challenge mitmachen';

  @override
  String get createChallengeLine => 'Zu einem Thema bauen und gewinnen.';

  @override
  String get profileTitle => 'Profil';

  @override
  String get profileEdit => 'Profil bearbeiten';

  @override
  String get profileFollowers => 'Follower';

  @override
  String get profileFollowing => 'Folge ich';

  @override
  String get profileFriends => 'Freunde';

  @override
  String get profilePoints => 'Punkte';

  @override
  String get profileAnswers => 'Antworten';

  @override
  String get profileQuestions => 'Fragen';

  @override
  String get profileBadges => 'Abzeichen';

  @override
  String get profileNoBadges =>
      'Noch keine Abzeichen. Antworten, erklären und bauen, um welche zu verdienen.';

  @override
  String get profileBadgeGold => 'Pro Developer';

  @override
  String get profileBadgeGreen => 'Verifiziertes Unternehmen';

  @override
  String get profileBadgeBlue => 'Aktives Mitglied';

  @override
  String get profileSkills => 'Fähigkeiten';

  @override
  String get profileApps => 'Apps auf Yallapp';

  @override
  String get profileNoApps => 'Noch keine Apps verknüpft.';

  @override
  String get profileLinkYallapp => 'Yallapp-Konto verknüpfen';

  @override
  String get profileLinkLine =>
      'Zeigen Sie Ihre Apps und sichern Sie sich Abzeichen.';

  @override
  String get profileLinkOpened =>
      'Bestätigen Sie die Verknüpfung auf der geöffneten Seite und kommen Sie zurück.';

  @override
  String profileJoined(String date) {
    return 'Dabei seit $date';
  }

  @override
  String get profileBio => 'Über mich';

  @override
  String get profileName => 'Name';

  @override
  String get profileUsername => 'Benutzername';

  @override
  String get profileAddSkill => 'Fähigkeit hinzufügen';

  @override
  String get profileChangePhoto => 'Foto ändern';

  @override
  String get profileSaved => 'Profil gespeichert.';

  @override
  String get profileTeam => 'Yallapp-Team';

  @override
  String get socialFollow => 'Folgen';

  @override
  String get socialFollowingState => 'Gefolgt';

  @override
  String get socialFollowsYou => 'Folgt Ihnen';

  @override
  String get socialAddFriend => 'Als Freund hinzufügen';

  @override
  String get socialRequested => 'Angefragt';

  @override
  String get socialAccept => 'Annehmen';

  @override
  String get socialDecline => 'Ablehnen';

  @override
  String get socialFriendsState => 'Freunde';

  @override
  String get socialRemoveFriend => 'Freund entfernen';

  @override
  String get socialCancelRequest => 'Anfrage zurückziehen';

  @override
  String get socialUnfollow => 'Entfolgen';

  @override
  String get socialBlock => 'Blockieren';

  @override
  String get socialUnblock => 'Entsperren';

  @override
  String socialBlockConfirm(String name) {
    return '$name blockieren? Die Person sieht Ihre Beiträge nicht, kann Ihnen nicht schreiben, und Sie sehen ihre nicht.';
  }

  @override
  String get socialBlockedNote => 'Sie haben dieses Mitglied blockiert.';

  @override
  String get socialReport => 'Melden';

  @override
  String get socialReportTitle => 'Warum melden Sie das?';

  @override
  String get socialReasonSpam => 'Spam oder Werbung';

  @override
  String get socialReasonHarassment => 'Belästigung oder Mobbing';

  @override
  String get socialReasonHate => 'Hassrede';

  @override
  String get socialReasonMisinformation => 'Falsche Informationen';

  @override
  String get socialReasonImpersonation => 'Gibt sich als jemand anderes aus';

  @override
  String get socialReasonInappropriate => 'Unangemessener Inhalt';

  @override
  String get socialReasonOther => 'Etwas anderes';

  @override
  String get socialReportNote => 'Möchten Sie noch etwas sagen? (optional)';

  @override
  String get socialReportSend => 'Meldung senden';

  @override
  String get socialReportSent => 'Danke. Unsere Moderation prüft es.';

  @override
  String get socialFriendRequests => 'Freundschaftsanfragen';

  @override
  String get socialNoRequests => 'Keine Freundschaftsanfragen.';

  @override
  String get socialNoFollowers => 'Noch keine Follower.';

  @override
  String get socialNoFollowing => 'Folgt noch niemandem.';

  @override
  String get socialNoFriends => 'Noch keine Freunde.';

  @override
  String get socialMore => 'Mehr';

  @override
  String get settingsTitle => 'Einstellungen';

  @override
  String get settingsAccount => 'Konto';

  @override
  String get settingsAppearance => 'Erscheinungsbild';

  @override
  String get settingsSystem => 'Wie das Handy';

  @override
  String get settingsLight => 'Hell';

  @override
  String get settingsDark => 'Dunkel';

  @override
  String get settingsBlocked => 'Blockierte Mitglieder';

  @override
  String get settingsNoBlocked => 'Sie haben niemanden blockiert.';

  @override
  String get settingsYallapp => 'Yallapp-Konto';

  @override
  String get settingsLinked => 'Verknüpft';

  @override
  String get settingsNotLinked => 'Nicht verknüpft';

  @override
  String get settingsLink => 'Verknüpfen';

  @override
  String get settingsUnlink => 'Trennen';

  @override
  String get settingsUnlinkConfirm =>
      'Yallapp-Konto trennen? Ihre Apps verschwinden aus dem Profil, ebenso Abzeichen, die sie brauchen.';

  @override
  String get linkSuggestTitle =>
      'Wir haben Ihr Yallapp-Konto gefunden. Verknüpfen?';

  @override
  String linkSuggestNamed(String name) {
    return 'Wir haben Ihr Yallapp-Konto gefunden, $name. Verknüpfen?';
  }

  @override
  String get linkSuggestLine => 'Ihre Apps erscheinen dann in Ihrem Profil.';

  @override
  String get linkSuggestLink => 'Verknüpfen';

  @override
  String get linkSuggestDismiss => 'Ausblenden';

  @override
  String get linkSuggestDone => 'Mit Yallapp verknüpft.';

  @override
  String get settingsAbout => 'Über uns';

  @override
  String get settingsPrivacy => 'Datenschutzerklärung';

  @override
  String settingsVersion(String version) {
    return 'Version $version';
  }

  @override
  String get settingsLogOutConfirm =>
      'Auf diesem Handy von Yallapp Community abmelden?';

  @override
  String get savedEmpty => 'Gespeicherte Fragen und Tutorials erscheinen hier.';

  @override
  String get profileApply => 'Bewerben';

  @override
  String get profileApplyLine =>
      'Sie haben 5+ Apps auf Yallapp. Beantragen Sie das Abzeichen Pro Developer.';

  @override
  String get commonShowMore => 'Mehr anzeigen';

  @override
  String get settingsEmail => 'E-Mail';

  @override
  String get settingsEmailUnconfirmed => 'Nicht bestätigt';

  @override
  String get settingsResend => 'Link erneut senden';

  @override
  String get settingsResent => 'Gesendet. Sehen Sie in Ihr Postfach.';

  @override
  String get settingsDeleteAccount => 'Konto löschen';

  @override
  String get settingsDeleteLine =>
      'Profil, Follows und Freunde werden sofort gelöscht. Fragen und Antworten bleiben, unter „Gelöschtes Mitglied“.';

  @override
  String get settingsDeletePassword => 'Ihr Passwort';

  @override
  String get settingsDeleteConfirm => 'Mein Konto löschen';

  @override
  String get openingTag => 'Apps bauen. Gemeinsam bauen.';

  @override
  String get socialReasonMisleading => 'Irreführend oder Betrug';

  @override
  String get qaTitle => 'Fragen';

  @override
  String get qaAskQuestion => 'Frage stellen';

  @override
  String qaViews(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count Aufrufe',
      one: '$count Aufruf',
    );
    return '$_temp0';
  }

  @override
  String qaAnswerCount(int count) {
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
  String qaReplyCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count Antworten',
      one: '$count Antwort',
      zero: 'Antworten',
    );
    return '$_temp0';
  }

  @override
  String get qaAccepted => 'Angenommen';

  @override
  String get qaOfficial => 'Offiziell';

  @override
  String get qaJustNow => 'jetzt';

  @override
  String qaMinutes(int count) {
    return '$count Min.';
  }

  @override
  String qaHours(int count) {
    return '$count Std.';
  }

  @override
  String qaDays(int count) {
    return '$count T.';
  }

  @override
  String qaAgo(String time) {
    return 'vor $time';
  }

  @override
  String get qaSave => 'Speichern';

  @override
  String get qaSaved => 'Gespeichert';

  @override
  String get qaVoteUp => 'Positiv bewerten';

  @override
  String get qaVoteDown => 'Negativ bewerten';

  @override
  String get qaAccept => 'Antwort akzeptieren';

  @override
  String get qaUnaccept => 'Akzeptieren zurücknehmen';

  @override
  String get qaWriteAnswer => 'Antwort schreiben';

  @override
  String get qaAnswerHint => 'Teilen Sie, was bei Ihnen funktioniert hat …';

  @override
  String get qaPost => 'Posten';

  @override
  String get qaReplyHint => 'Antwort schreiben …';

  @override
  String get qaPending =>
      'Wartet auf Prüfung. Sichtbar für andere nach Freigabe durch die Moderation.';

  @override
  String qaTooShort(int count) {
    return 'Mindestens $count Zeichen.';
  }

  @override
  String get qaOwnVote => 'Eigene Beiträge können Sie nicht bewerten.';

  @override
  String get qaReport => 'Melden';

  @override
  String get qaRankNewcomer => 'Neuling';

  @override
  String get qaRankMember => 'Mitglied';

  @override
  String get qaRankContributor => 'Mitwirkende';

  @override
  String get qaRankExpert => 'Experte';

  @override
  String get qaRankPro => 'Pro';

  @override
  String get qaFilterAll => 'Alle';

  @override
  String get qaFilterUnanswered => 'Offen';

  @override
  String get qaFilterAnswered => 'Beantwortet';

  @override
  String get qaFilterOfficial => 'Offizielle Antworten';

  @override
  String get qaFilterFollowing => 'Folge ich';

  @override
  String get qaSortActive => 'Aktiv';

  @override
  String get qaSortNewest => 'Neueste';

  @override
  String get qaSortVotes => 'Meiste Stimmen';

  @override
  String get qaEmpty => 'Noch keine Fragen. Stellen Sie die erste.';

  @override
  String get qaAskTitleLabel => 'Ihre Frage';

  @override
  String get qaAskTitleHint => 'Wie kann ich …';

  @override
  String get qaAskBodyLabel => 'Details';

  @override
  String get qaAskBodyHint =>
      'Was möchten Sie erreichen, und was haben Sie versucht?';

  @override
  String get qaAskSection => 'Bereich';

  @override
  String get qaAskTags => 'Tags (bis zu 5)';

  @override
  String get qaAskLanguage => 'Sprache';

  @override
  String get qaSimilarTitle => 'Schon gefragt?';

  @override
  String get qaSimilarBody =>
      'Diese klingen ähnlich. Vielleicht steht Ihre Antwort schon da.';

  @override
  String get qaAskSend => 'Frage posten';

  @override
  String get qaSearchHint => 'Fragen und Tutorials suchen';

  @override
  String qaSearchEmpty(String query) {
    return 'Nichts zu „$query“ gefunden.';
  }

  @override
  String get qaSearchQuestions => 'Fragen';

  @override
  String get qaSearchTutorials => 'Tutorials';

  @override
  String get tutTitle => 'Lernen';

  @override
  String get tutSubtitle => 'Offizielle Tutorials vom Yallapp-Team';

  @override
  String get tutArticle => 'Artikel';

  @override
  String get tutVideo => 'Video';

  @override
  String get tutAllKinds => 'Alle';

  @override
  String get tutLevelBeginner => 'Anfänger';

  @override
  String get tutLevelIntermediate => 'Mittelstufe';

  @override
  String get tutLevelAdvanced => 'Fortgeschritten';

  @override
  String get tutAnyLevel => 'Jedes Niveau';

  @override
  String get tutAnyLanguage => 'Jede Sprache';

  @override
  String tutMinRead(int count) {
    return '$count Min. Lesezeit';
  }

  @override
  String get tutWatch => 'Video ansehen';

  @override
  String get tutOfficial => 'Offiziell';

  @override
  String get tutEmpty => 'Noch keine Tutorials.';

  @override
  String get tutCannotOpen => 'Das Video ließ sich nicht öffnen.';

  @override
  String get verifyTitle => 'Pro Developer';

  @override
  String get verifyIntro =>
      'Das goldene Abzeichen für Mitglieder, die 5 oder mehr Apps mit Yallapp gebaut haben. Vorlagen aus Studio Market zählen.';

  @override
  String get verifyNotLinked =>
      'Verknüpfen Sie zuerst Ihr Yallapp-Konto. Ihre Apps kommen daher, nur eigene zählen.';

  @override
  String get verifyLink => 'Mein Yallapp-Konto verknüpfen';

  @override
  String verifyProgress(int count, int needed) {
    return '$count von $needed Apps';
  }

  @override
  String verifyNeedMore(int needed) {
    return 'Beantragen können Sie, sobald Ihr Yallapp-Konto $needed Apps hat.';
  }

  @override
  String get verifyHasGold =>
      'Sie sind Pro Developer. Das goldene Abzeichen steht neben Ihrem Namen.';

  @override
  String get verifyPending =>
      'Wir prüfen Ihre Anfrage und geben Ihnen Bescheid.';

  @override
  String verifySentOn(String date) {
    return 'Gesendet am $date';
  }

  @override
  String get verifyRejected => 'Ihre letzte Anfrage wurde nicht bewilligt.';

  @override
  String verifyReason(String reason) {
    return 'Grund: $reason';
  }

  @override
  String get verifyFullName => 'Vollständiger Name (wie im Ausweis)';

  @override
  String get verifyIdProof => 'Identitätsnachweis';

  @override
  String get verifyIdProofHint =>
      'Foto Ihres Ausweises oder Passes. Nur das prüfende Team sieht es.';

  @override
  String get verifyPickId => 'Foto wählen';

  @override
  String get verifyChangeId => 'Ändern';

  @override
  String get verifyPortfolio => 'Portfolio-Links (bis zu 5)';

  @override
  String get verifyAddLink => 'Link hinzufügen';

  @override
  String get verifyApps => 'Ihre Apps';

  @override
  String get verifyAppsFrom => 'Aus Ihrem verknüpften Yallapp-Konto';

  @override
  String get verifyTemplate => 'Vorlage';

  @override
  String get verifySend => 'Anfrage senden';

  @override
  String get verifyNameNeeded => 'Geben Sie Ihren vollständigen Namen ein.';

  @override
  String get verifyIdNeeded => 'Fügen Sie ein Ausweisfoto hinzu.';

  @override
  String get verifyBadLink => 'Links beginnen mit https://';

  @override
  String get verifySent => 'Gesendet. Wir melden uns nach der Prüfung.';

  @override
  String get notifTitle => 'Mitteilungen';

  @override
  String get notifMarkAll => 'Alle als gelesen';

  @override
  String get notifEmpty =>
      'Nichts Neues. Antworten, Follower und Abzeichen erscheinen hier.';

  @override
  String get notifUnread => 'Ungelesen';

  @override
  String get notifAll => 'Alle';

  @override
  String get notifEmail => 'E-Mail bei';

  @override
  String get notifEmailBody =>
      'Mitteilungen erscheinen immer hier. Wählen Sie, welche auch per E-Mail kommen.';

  @override
  String get notifKindAnswer => 'Antworten auf meine Fragen';

  @override
  String get notifKindAccepted => 'Meine Antwort akzeptiert';

  @override
  String get notifKindOfficial => 'Offizielle Antworten';

  @override
  String get notifKindFriend => 'Freundschaftsanfragen';

  @override
  String get notifKindFollow => 'Neue Follower';

  @override
  String get notifKindBadge => 'Abzeichen';

  @override
  String get notifKindVerification => 'Meine Verifizierungsanfrage';

  @override
  String get notifKindOther => 'Sonstiges';

  @override
  String get qaSearchMembers => 'Mitglieder';

  @override
  String get qaSearchTags => 'Tags';

  @override
  String get qaAcceptShort => 'Annehmen';

  @override
  String get feedForYou => 'Für Sie';

  @override
  String get feedLatest => 'Neueste';

  @override
  String get feedFollowing => 'Folge ich';

  @override
  String get feedFollowingEmpty =>
      'Beiträge gefolgter Mitglieder erscheinen hier.';

  @override
  String get postTitle => 'Posten';

  @override
  String get postNew => 'Neuer Beitrag';

  @override
  String get postHint => 'Teilen Sie etwas mit der Community';

  @override
  String get postPublish => 'Posten';

  @override
  String postPhotos(int n, int max) {
    return 'Fotos $n/$max';
  }

  @override
  String get postVideo => 'Video';

  @override
  String get postPickPoster => 'Titelbild wählen';

  @override
  String get postVideoReady => 'Video und Titelbild bereit';

  @override
  String get postPending => 'Wartet auf Prüfung';

  @override
  String get postMore => 'Mehr';

  @override
  String get postLike => 'Gefällt mir';

  @override
  String get postComments => 'Kommentare';

  @override
  String get postShare => 'Teilen';

  @override
  String get postSave => 'Speichern';

  @override
  String get postDelete => 'Löschen';

  @override
  String get postDeleteConfirm => 'Diesen Beitrag löschen?';

  @override
  String get postReport => 'Melden';

  @override
  String get postLinkCopied => 'Link kopiert';

  @override
  String get postNoComments =>
      'Noch keine Kommentare. Schreiben Sie den ersten.';

  @override
  String get postReply => 'Antworten';

  @override
  String postReplyingTo(String name) {
    return 'Antwort an $name';
  }

  @override
  String get postCommentHint => 'Kommentar schreiben';

  @override
  String get postSend => 'Senden';

  @override
  String get postSaved => 'Gespeicherte Beiträge';

  @override
  String get createPost => 'Beitrag schreiben';

  @override
  String get createPostLine => 'Text, bis zu 10 Fotos oder ein Video';

  @override
  String get createStory => 'Story hinzufügen';

  @override
  String get createStoryLine => 'Foto oder kurzes Video für 24 Stunden';

  @override
  String get storyYours => 'Ihre Story';

  @override
  String get storyAddPhoto => 'Foto';

  @override
  String get storyAddVideo => 'Kurzvideo';

  @override
  String get storyAdded => 'Ihre Story ist 24 Stunden online';

  @override
  String storyViews(int n) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: '$n Aufrufe',
      one: '$n Aufruf',
    );
    return '$_temp0';
  }

  @override
  String get postSavedEmpty => 'Gespeicherte Beiträge erscheinen hier.';

  @override
  String get msgNew => 'Neue Nachricht';

  @override
  String get msgEmpty =>
      'Noch keine Unterhaltungen. Schreiben Sie ein Mitglied über dessen Profil an oder starten Sie hier.';

  @override
  String get msgDeleted => 'Nachricht gelöscht';

  @override
  String get msgPhoto => 'Foto';

  @override
  String get msgStart => 'Start';

  @override
  String get msgGroupTitle => 'Gruppenname (optional)';

  @override
  String msgPickPeople(int n, int max) {
    return '$n von $max gewählt';
  }

  @override
  String get msgNotAllowed => 'Sie können diesem Mitglied nicht schreiben.';

  @override
  String get msgHint => 'Nachricht';

  @override
  String get msgSeen => 'Gesehen';

  @override
  String get msgMute => 'Stummschalten';

  @override
  String get msgUnmute => 'Mitteilungen einschalten';

  @override
  String get msgRename => 'Gruppe umbenennen';

  @override
  String get msgReport => 'Unterhaltung melden';

  @override
  String get msgLeave => 'Gruppe verlassen';

  @override
  String get msgHide => 'Unterhaltung ausblenden';

  @override
  String get msgBlocked => 'Auf diese Unterhaltung können Sie nicht antworten.';

  @override
  String get msgMessage => 'Nachricht';

  @override
  String get groupCreate => 'Neue Gruppe';

  @override
  String get groupDiscover => 'Entdecken';

  @override
  String get groupNoneYet => 'Sie sind noch in keiner Gruppe.';

  @override
  String get groupAll => 'Alle Gruppen';

  @override
  String groupMembers(int n) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: '$n Mitglieder',
      one: '$n Mitglied',
    );
    return '$_temp0';
  }

  @override
  String get groupMembersTitle => 'Mitglieder';

  @override
  String get groupName => 'Name';

  @override
  String get groupAbout => 'Worum geht es in der Gruppe?';

  @override
  String get groupPrivate => 'Privat';

  @override
  String get groupPublic => 'Öffentlich';

  @override
  String get groupPrivateLine =>
      'Beitritt auf Anfrage; nur Mitglieder sehen die Beiträge.';

  @override
  String get groupPublicLine => 'Alle können beitreten und mitlesen.';

  @override
  String get groupCreateNotAllowed =>
      'Ihr Konto kann noch keine Gruppen erstellen.';

  @override
  String get groupJoin => 'Beitreten';

  @override
  String get groupAskToJoin => 'Beitritt anfragen';

  @override
  String get groupRequested => 'Angefragt';

  @override
  String get groupLeave => 'Verlassen';

  @override
  String get groupOwnerMustTransfer =>
      'Übergeben Sie die Gruppe vor dem Verlassen an ein anderes Mitglied.';

  @override
  String get groupWrite => 'In der Gruppe schreiben';

  @override
  String get groupJoinToRead =>
      'Diese Gruppe ist privat. Treten Sie bei, um Beiträge zu lesen.';

  @override
  String get groupNoPosts => 'Noch keine Beiträge.';

  @override
  String get groupCover => 'Titelbild ändern';

  @override
  String get groupRequests => 'Beitrittsanfragen';

  @override
  String get groupDecline => 'Ablehnen';

  @override
  String get groupOwner => 'Inhaber';

  @override
  String get groupModerator => 'Moderation';

  @override
  String get groupMakeModerator => 'Zur Moderation ernennen';

  @override
  String get groupMakeMember => 'Wieder zum Mitglied machen';

  @override
  String get groupHandOver => 'Gruppe übergeben';

  @override
  String get groupRemove => 'Aus der Gruppe entfernen';

  @override
  String get pushTitle => 'Push-Mitteilungen';

  @override
  String get pushBody =>
      'Wählen Sie, was Ihr Handy erreicht. Die Liste in der App und Ihre E-Mail-Auswahl bleiben gleich.';

  @override
  String get pushOpen => 'Öffnen';

  @override
  String get pushKindMessage => 'Nachrichten';

  @override
  String get pushKindComment => 'Kommentare zu meinen Beiträgen';

  @override
  String get pushKindReply => 'Antworten auf meine Kommentare';

  @override
  String get pushKindLike => '„Gefällt mir“ für meine Beiträge';

  @override
  String get pushKindGroup => 'Gruppenanfragen und -einladungen';

  @override
  String get showcaseTitle => 'Schaufenster';

  @override
  String get showcaseAll => 'Alle';

  @override
  String get showcaseNewest => 'Neueste';

  @override
  String get showcaseMostLiked => 'Am beliebtesten';

  @override
  String get showcaseTypeStore => 'Shops';

  @override
  String get showcaseTypeAcademy => 'Akademien';

  @override
  String get showcaseTypeBooking => 'Buchungen';

  @override
  String get showcaseMadeWith => 'Erstellt mit Yallapp';

  @override
  String get showcaseLike => 'Gefällt mir';

  @override
  String get showcaseLiked => 'Gefällt mir';

  @override
  String get showcaseAppStore => 'App Store';

  @override
  String get showcasePlay => 'Google Play';

  @override
  String get showcaseWebsite => 'Website';

  @override
  String get showcaseEmpty => 'Noch keine Apps.';

  @override
  String get academyTitle => 'Akademie';

  @override
  String get academyLocked => 'Gesperrt';

  @override
  String get academyLockedNote =>
      'Dieser Kurs ist in Ihrem Konto noch nicht freigeschaltet.';

  @override
  String get academyFree => 'Öffnen';

  @override
  String get academyComplete => 'Als erledigt markieren';

  @override
  String get academyDone => 'Fertig';

  @override
  String get academyWatch => 'Lektion ansehen';

  @override
  String get academyCertificate => 'Ihr Zertifikat';

  @override
  String get academyEmpty => 'Noch keine Kurse.';

  @override
  String get challengesTitle => 'Challenges';

  @override
  String get challengeUpcoming => 'Demnächst';

  @override
  String get challengeOpen => 'Offen';

  @override
  String get challengeVoting => 'Abstimmung';

  @override
  String get challengeClosed => 'Geschlossen';

  @override
  String get challengeRules => 'Regeln';

  @override
  String get challengeEntriesTitle => 'Beiträge';

  @override
  String get challengeWinners => 'Gewinner';

  @override
  String get challengeVote => 'Abstimmen';

  @override
  String get challengeVoted => 'Abgestimmt';

  @override
  String get challengeEnter => 'Mit Link teilnehmen';

  @override
  String get challengeEnterHint => 'Link zu Ihrer App';

  @override
  String get challengeEntered => 'Sie nehmen teil';

  @override
  String get challengeSend => 'Senden';

  @override
  String get challengeEmpty => 'Zurzeit keine Challenges.';

  @override
  String get challengeCardTitle => 'Challenge der Woche';

  @override
  String get boardTitle => 'Bestenliste';

  @override
  String get boardWeek => 'Diese Woche';

  @override
  String get boardAll => 'Gesamtzeit';

  @override
  String get prosTitle => 'Profis';

  @override
  String get proAvailable => 'Verfügbar';

  @override
  String get proBusy => 'Beschäftigt';

  @override
  String get proUnavailable => 'Nimmt keine Aufträge an';

  @override
  String get proAvailableOnly => 'Jetzt verfügbar';

  @override
  String get proServices => 'Leistungen';

  @override
  String get proPortfolio => 'Portfolio';

  @override
  String get proSkills => 'Fähigkeiten';

  @override
  String get proHire => 'Auftragsanfrage senden';

  @override
  String get proHireHint => 'Was brauchen Sie? Mindestens 10 Zeichen.';

  @override
  String get proHireSent => 'Gesendet. Ihr Chat mit dem Profi ist offen.';

  @override
  String get proDirect =>
      'Arbeit und Bedingungen vereinbaren Sie direkt mit dem Profi.';

  @override
  String get prosEmpty => 'Noch keine Profis.';

  @override
  String get jobsTitle => 'Jobs';

  @override
  String get jobRemote => 'Remote';

  @override
  String get jobFullTime => 'Vollzeit';

  @override
  String get jobPartTime => 'Teilzeit';

  @override
  String get jobContract => 'Befristet';

  @override
  String get jobFreelance => 'Freelance';

  @override
  String get jobInternship => 'Praktikum';

  @override
  String get jobApply => 'Bewerben';

  @override
  String get jobApplyHint => 'Ihre Nachricht. Mindestens 10 Zeichen.';

  @override
  String get jobApplied => 'Sie haben sich beworben';

  @override
  String get jobApplicantsTitle => 'Bewerbungen';

  @override
  String get jobsEmpty => 'Zurzeit keine Jobs.';

  @override
  String get eventsTitle => 'Events';

  @override
  String get eventAll => 'Alle';

  @override
  String get eventLive => 'Live';

  @override
  String get eventLiveNow => 'Jetzt live';

  @override
  String get eventOnline => 'Online';

  @override
  String get eventInPerson => 'Vor Ort';

  @override
  String get eventFree => 'Kostenlos';

  @override
  String get eventRsvp => 'Ich bin dabei';

  @override
  String get eventGoing => 'Dabei';

  @override
  String get eventNotGoing => 'Nicht dabei';

  @override
  String get eventCalendar => 'Zum Kalender hinzufügen';

  @override
  String get eventJoin => 'Beitreten';

  @override
  String get eventWatch => 'Ansehen';

  @override
  String get eventReplay => 'Aufzeichnung ansehen';

  @override
  String get eventCancelled => 'Abgesagt';

  @override
  String get eventComments => 'Kommentare';

  @override
  String get eventCommentHint => 'Sagen Sie etwas';

  @override
  String get eventsEmpty => 'Keine anstehenden Events.';

  @override
  String showcaseLikes(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count „Gefällt mir“',
      one: '$count „Gefällt mir“',
    );
    return '$_temp0';
  }

  @override
  String academyLessons(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count Lektionen',
      one: '$count Lektion',
    );
    return '$_temp0';
  }

  @override
  String academyMinutes(int count) {
    return '$count Min.';
  }

  @override
  String academyProgress(int count) {
    return '$count % erledigt';
  }

  @override
  String challengeEntries(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count Beiträge',
      one: '$count Beitrag',
    );
    return '$_temp0';
  }

  @override
  String challengeReward(int count) {
    return '$count Punkte';
  }

  @override
  String challengeVotes(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count Stimmen',
      one: '$count Stimme',
    );
    return '$_temp0';
  }

  @override
  String boardPoints(int count) {
    return '$count Pkt.';
  }

  @override
  String proReviews(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count Rezensionen',
      one: '$count Rezension',
    );
    return '$_temp0';
  }

  @override
  String proDone(int count) {
    return '$count erledigt';
  }

  @override
  String jobApplicants(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count Bewerbungen',
      one: '$count Bewerbung',
    );
    return '$_temp0';
  }

  @override
  String eventGoingCount(int count) {
    return '$count dabei';
  }

  @override
  String boardYou(int rank, int points) {
    return 'Sie: Nr. $rank · $points Pkt.';
  }

  @override
  String jobBudget(String budget) {
    return 'Budget: $budget';
  }

  @override
  String challengeEnds(String date) {
    return 'Endet am $date';
  }

  @override
  String get profilePosts => 'Beiträge';
}
