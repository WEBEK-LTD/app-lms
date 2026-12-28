// ignore: unused_import
import 'package:intl/intl.dart' as intl;

import 'app_localizations.dart';

// ignore_for_file: type=lint

/// The translations for French (`fr`).
class AppLocalizationsFr extends AppLocalizations {
  AppLocalizationsFr([String locale = 'fr']) : super(locale);

  @override
  String get appName => 'Yallapp Community';

  @override
  String get commonComingSoon => 'Bientôt disponible';

  @override
  String get commonComingSoonBody =>
      'Nous y travaillons. Cela arrive dans une prochaine mise à jour.';

  @override
  String get commonOk => 'OK';

  @override
  String get commonCancel => 'Annuler';

  @override
  String get commonSave => 'Enregistrer';

  @override
  String get commonRetry => 'Réessayer';

  @override
  String get commonClose => 'Fermer';

  @override
  String get commonBack => 'Retour';

  @override
  String get commonSeeAll => 'Tout voir';

  @override
  String get commonError => 'Une erreur est survenue. Réessayez.';

  @override
  String get commonOffline =>
      'Vous êtes hors connexion. Vérifiez votre réseau et réessayez.';

  @override
  String get commonEmpty => 'Rien ici pour le moment.';

  @override
  String get langTitle => 'Langue';

  @override
  String get langEnglish => 'English';

  @override
  String get langArabic => 'العربية';

  @override
  String get langTurkish => 'Türkçe';

  @override
  String get langFrench => 'Français';

  @override
  String get authHeadline1 => 'Créez des applis.';

  @override
  String get authHeadline2 => 'Créez ensemble.';

  @override
  String get authPitch =>
      'Rejoignez 18 000+ créateurs d\'applis.\nApprenez, questionnez, partagez.';

  @override
  String get authBubbleNour => 'Boutique lancée aujourd\'hui';

  @override
  String get authBubbleAccepted => 'Réponse acceptée';

  @override
  String get authBubblePoints => '+25 points';

  @override
  String get authBubbleChallenge => 'Défi d\'hiver';

  @override
  String get authBubbleDays => 'Plus que 4 jours';

  @override
  String get authContinueApple => 'Continuer avec Apple';

  @override
  String get authContinueGoogle => 'Continuer avec Google';

  @override
  String get authContinueYallapp => 'Continuer avec Yallapp';

  @override
  String get authSignUpEmail => 'S\'inscrire par e-mail';

  @override
  String get authAlreadyMember => 'Déjà membre ?';

  @override
  String get authLogIn => 'Se connecter';

  @override
  String get authSignUpTitle => 'Créez votre compte';

  @override
  String get authSignUpLine =>
      'Apprenez, questionnez et montrez vos applis à 18 000+ créateurs.';

  @override
  String get authLogInTitle => 'Bon retour';

  @override
  String get authLogInLine => 'Connectez-vous à votre compte Community.';

  @override
  String get authName => 'Votre nom';

  @override
  String get authEmail => 'E-mail';

  @override
  String get authPassword => 'Mot de passe';

  @override
  String get authCreateAccount => 'Créer un compte';

  @override
  String get authForgot => 'Mot de passe oublié ?';

  @override
  String get authResetSent =>
      'Si un compte existe pour cet e-mail, un lien de réinitialisation est en route.';

  @override
  String get authResetTitle => 'Réinitialisez votre mot de passe';

  @override
  String get authSendLink => 'Envoyer le lien';

  @override
  String get authNoAccount => 'Pas encore de compte ?';

  @override
  String get authOr => 'ou';

  @override
  String get authNameNeeded => 'Saisissez votre nom.';

  @override
  String get authEmailInvalid => 'Saisissez un e-mail valide.';

  @override
  String get authPasswordShort => 'Utilisez au moins 8 caractères.';

  @override
  String get authTerms =>
      'En continuant, vous acceptez les règles de la communauté et la politique de confidentialité.';

  @override
  String get authProviderNotReady =>
      'Ce mode de connexion n\'est pas configuré dans cette version. Utilisez l\'e-mail pour le moment.';

  @override
  String get tabHome => 'Accueil';

  @override
  String get tabQa => 'Q&R';

  @override
  String get tabCreate => 'Créer';

  @override
  String get tabLearn => 'Apprendre';

  @override
  String get tabGroups => 'Groupes';

  @override
  String get headerMenu => 'Menu';

  @override
  String get headerSearch => 'Rechercher';

  @override
  String get headerMessages => 'Messages';

  @override
  String get headerNotifications => 'Notifications';

  @override
  String get headerProfile => 'Votre profil';

  @override
  String get homeMorning => 'Bonjour';

  @override
  String get homeAfternoon => 'Bon après-midi';

  @override
  String get homeEvening => 'Bonsoir';

  @override
  String get homeRead => 'Lire';

  @override
  String get homeJoin => 'Participer';

  @override
  String get homeStartTutorial => 'Voir le tutoriel';

  @override
  String homeAnswers(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count réponses',
      one: '$count réponse',
    );
    return '$_temp0';
  }

  @override
  String get homeTeam => 'Équipe Yallapp';

  @override
  String get homeDays => 'jours';

  @override
  String get homeHours => 'h';

  @override
  String get homeMinutes => 'min';

  @override
  String get homeStoryLive => 'Direct jeu.';

  @override
  String get homeStoryTutorial => 'Nouveau tuto';

  @override
  String get homeStoryShowcase => 'Vitrine';

  @override
  String get homeStoryTip => 'Astuce du jour';

  @override
  String get homeStoryNews => 'Nouveautés';

  @override
  String get homeFeedEmpty =>
      'Les questions et tutoriels de la communauté s\'affichent ici.';

  @override
  String get menuCommunity => 'Communauté';

  @override
  String get menuHome => 'Accueil';

  @override
  String get menuQa => 'Q&R';

  @override
  String get menuTutorials => 'Tutoriels';

  @override
  String get menuAcademy => 'Académie';

  @override
  String get menuShowcase => 'Vitrine';

  @override
  String get menuChallenges => 'Défis';

  @override
  String get menuGroups => 'Groupes';

  @override
  String get menuFriends => 'Amis';

  @override
  String get menuPros => 'Pros';

  @override
  String get menuEvents => 'Événements';

  @override
  String get menuYourGroups => 'Vos groupes';

  @override
  String get menuGroupsSoon =>
      'Les groupes arrivent dans une prochaine mise à jour.';

  @override
  String get menuLight => 'Clair';

  @override
  String get menuDark => 'Sombre';

  @override
  String get menuSaved => 'Enregistrés';

  @override
  String get menuSettings => 'Paramètres';

  @override
  String get menuLogOut => 'Se déconnecter';

  @override
  String menuPoints(int points) {
    final intl.NumberFormat pointsNumberFormat =
        intl.NumberFormat.decimalPattern(localeName);
    final String pointsString = pointsNumberFormat.format(points);

    return '$pointsString pts';
  }

  @override
  String get createTitle => 'Créer';

  @override
  String get createAsk => 'Poser une question';

  @override
  String get createAskLine =>
      'Obtenez des réponses de la communauté et de l\'équipe Yallapp.';

  @override
  String get createShowcase => 'Montrer votre appli';

  @override
  String get createShowcaseLine =>
      'Partagez ce que vous avez créé avec Yallapp.';

  @override
  String get createChallenge => 'Relever un défi';

  @override
  String get createChallengeLine => 'Créez sur un thème et gagnez.';

  @override
  String get profileTitle => 'Profil';

  @override
  String get profileEdit => 'Modifier le profil';

  @override
  String get profileFollowers => 'Abonnés';

  @override
  String get profileFollowing => 'Abonnements';

  @override
  String get profileFriends => 'Amis';

  @override
  String get profilePoints => 'Points';

  @override
  String get profileAnswers => 'Réponses';

  @override
  String get profileQuestions => 'Questions';

  @override
  String get profileBadges => 'Badges';

  @override
  String get profileNoBadges =>
      'Aucun badge pour le moment. Répondez, enseignez et créez pour en gagner.';

  @override
  String get profileBadgeGold => 'Développeur Pro';

  @override
  String get profileBadgeGreen => 'Entreprise vérifiée';

  @override
  String get profileBadgeBlue => 'Membre actif';

  @override
  String get profileSkills => 'Compétences';

  @override
  String get profileApps => 'Applis sur Yallapp';

  @override
  String get profileNoApps => 'Aucune appli associée pour le moment.';

  @override
  String get profileLinkYallapp => 'Associer votre compte Yallapp';

  @override
  String get profileLinkLine =>
      'Montrez les applis que vous avez créées et décrochez des badges.';

  @override
  String get profileLinkOpened =>
      'Confirmez l\'association sur la page ouverte, puis revenez.';

  @override
  String profileJoined(String date) {
    return 'Inscription : $date';
  }

  @override
  String get profileBio => 'Bio';

  @override
  String get profileName => 'Nom';

  @override
  String get profileUsername => 'Nom d\'utilisateur';

  @override
  String get profileAddSkill => 'Ajouter une compétence';

  @override
  String get profileChangePhoto => 'Changer la photo';

  @override
  String get profileSaved => 'Profil enregistré.';

  @override
  String get profileTeam => 'Équipe Yallapp';

  @override
  String get socialFollow => 'Suivre';

  @override
  String get socialFollowingState => 'Suivi';

  @override
  String get socialFollowsYou => 'Vous suit';

  @override
  String get socialAddFriend => 'Ajouter en ami';

  @override
  String get socialRequested => 'Demande envoyée';

  @override
  String get socialAccept => 'Accepter';

  @override
  String get socialDecline => 'Refuser';

  @override
  String get socialFriendsState => 'Amis';

  @override
  String get socialRemoveFriend => 'Retirer des amis';

  @override
  String get socialCancelRequest => 'Annuler la demande';

  @override
  String get socialUnfollow => 'Ne plus suivre';

  @override
  String get socialBlock => 'Bloquer';

  @override
  String get socialUnblock => 'Débloquer';

  @override
  String socialBlockConfirm(String name) {
    return 'Bloquer $name ? Cette personne ne verra plus vos publications et ne pourra plus vous écrire, et vous ne verrez plus les siennes.';
  }

  @override
  String get socialBlockedNote => 'Vous avez bloqué ce membre.';

  @override
  String get socialReport => 'Signaler';

  @override
  String get socialReportTitle => 'Pourquoi ce signalement ?';

  @override
  String get socialReasonSpam => 'Spam ou publicité';

  @override
  String get socialReasonHarassment => 'Harcèlement ou intimidation';

  @override
  String get socialReasonHate => 'Discours haineux';

  @override
  String get socialReasonMisinformation => 'Fausses informations';

  @override
  String get socialReasonImpersonation => 'Usurpation d\'identité';

  @override
  String get socialReasonInappropriate => 'Contenu inapproprié';

  @override
  String get socialReasonOther => 'Autre chose';

  @override
  String get socialReportNote => 'Quelque chose à ajouter ? (facultatif)';

  @override
  String get socialReportSend => 'Envoyer';

  @override
  String get socialReportSent => 'Merci. Nos modérateurs vont l\'examiner.';

  @override
  String get socialFriendRequests => 'Demandes d\'ami';

  @override
  String get socialNoRequests => 'Aucune demande d\'ami.';

  @override
  String get socialNoFollowers => 'Aucun abonné pour le moment.';

  @override
  String get socialNoFollowing => 'Aucun abonnement pour le moment.';

  @override
  String get socialNoFriends => 'Aucun ami pour le moment.';

  @override
  String get socialMore => 'Plus';

  @override
  String get settingsTitle => 'Paramètres';

  @override
  String get settingsAccount => 'Compte';

  @override
  String get settingsAppearance => 'Apparence';

  @override
  String get settingsSystem => 'Réglage du téléphone';

  @override
  String get settingsLight => 'Clair';

  @override
  String get settingsDark => 'Sombre';

  @override
  String get settingsBlocked => 'Membres bloqués';

  @override
  String get settingsNoBlocked => 'Vous n\'avez bloqué personne.';

  @override
  String get settingsYallapp => 'Compte Yallapp';

  @override
  String get settingsLinked => 'Associé';

  @override
  String get settingsNotLinked => 'Non associé';

  @override
  String get settingsLink => 'Associer';

  @override
  String get settingsUnlink => 'Dissocier';

  @override
  String get settingsUnlinkConfirm =>
      'Dissocier votre compte Yallapp ? Vos applis quitteront votre profil, et les badges qui en dépendent seront retirés.';

  @override
  String get linkSuggestTitle =>
      'Nous avons trouvé votre compte Yallapp. L\'associer ?';

  @override
  String linkSuggestNamed(String name) {
    return 'Nous avons trouvé votre compte Yallapp, $name. L\'associer ?';
  }

  @override
  String get linkSuggestLine => 'Vos applis s\'afficheront sur votre profil.';

  @override
  String get linkSuggestLink => 'Associer';

  @override
  String get linkSuggestDismiss => 'Ignorer';

  @override
  String get linkSuggestDone => 'Associé à Yallapp.';

  @override
  String get settingsAbout => 'À propos';

  @override
  String get settingsPrivacy => 'Politique de confidentialité';

  @override
  String settingsVersion(String version) {
    return 'Version $version';
  }

  @override
  String get settingsLogOutConfirm =>
      'Se déconnecter de Yallapp Community sur ce téléphone ?';

  @override
  String get savedEmpty =>
      'Les questions et tutoriels que vous enregistrez s\'affichent ici.';

  @override
  String get profileApply => 'Postuler';

  @override
  String get profileApplyLine =>
      'Vous avez 5 applis ou plus sur Yallapp. Demandez le badge Développeur Pro.';

  @override
  String get commonShowMore => 'Afficher plus';

  @override
  String get settingsEmail => 'E-mail';

  @override
  String get settingsEmailUnconfirmed => 'Non confirmé';

  @override
  String get settingsResend => 'Renvoyer le lien';

  @override
  String get settingsResent => 'Envoyé. Consultez votre boîte de réception.';

  @override
  String get settingsDeleteAccount => 'Supprimer le compte';

  @override
  String get settingsDeleteLine =>
      'Votre profil, vos abonnements et vos amis sont supprimés immédiatement. Vos questions et réponses restent, au nom de « Membre supprimé ».';

  @override
  String get settingsDeletePassword => 'Votre mot de passe';

  @override
  String get settingsDeleteConfirm => 'Supprimer mon compte';

  @override
  String get openingTag => 'Créez des applis. Créez ensemble.';

  @override
  String get socialReasonMisleading => 'Trompeur ou arnaque';

  @override
  String get qaTitle => 'Q&R';

  @override
  String get qaAskQuestion => 'Poser une question';

  @override
  String qaViews(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count vues',
      one: '$count vue',
    );
    return '$_temp0';
  }

  @override
  String qaAnswerCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count réponses',
      one: '$count réponse',
      zero: 'Aucune réponse',
    );
    return '$_temp0';
  }

  @override
  String qaReplyCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count réponses',
      one: '$count réponse',
      zero: 'Répondre',
    );
    return '$_temp0';
  }

  @override
  String get qaAccepted => 'Acceptée';

  @override
  String get qaOfficial => 'Officiel';

  @override
  String get qaJustNow => 'à l\'instant';

  @override
  String qaMinutes(int count) {
    return '$count min';
  }

  @override
  String qaHours(int count) {
    return '$count h';
  }

  @override
  String qaDays(int count) {
    return '$count j';
  }

  @override
  String qaAgo(String time) {
    return 'il y a $time';
  }

  @override
  String get qaSave => 'Enregistrer';

  @override
  String get qaSaved => 'Enregistré';

  @override
  String get qaVoteUp => 'Voter pour';

  @override
  String get qaVoteDown => 'Voter contre';

  @override
  String get qaAccept => 'Accepter cette réponse';

  @override
  String get qaUnaccept => 'Ne plus accepter';

  @override
  String get qaWriteAnswer => 'Rédiger une réponse';

  @override
  String get qaAnswerHint => 'Partagez ce qui a marché pour vous…';

  @override
  String get qaPost => 'Publier';

  @override
  String get qaReplyHint => 'Écrivez une réponse…';

  @override
  String get qaPending =>
      'En attente de validation. Visible par les autres après approbation d\'un modérateur.';

  @override
  String qaTooShort(int count) {
    return 'Écrivez au moins $count caractères.';
  }

  @override
  String get qaOwnVote =>
      'Vous ne pouvez pas voter pour votre propre publication.';

  @override
  String get qaReport => 'Signaler';

  @override
  String get qaRankNewcomer => 'Débutant';

  @override
  String get qaRankMember => 'Membre';

  @override
  String get qaRankContributor => 'Contributeur';

  @override
  String get qaRankExpert => 'Expert';

  @override
  String get qaRankPro => 'Pro';

  @override
  String get qaFilterAll => 'Tout';

  @override
  String get qaFilterUnanswered => 'Sans réponse';

  @override
  String get qaFilterAnswered => 'Avec réponse';

  @override
  String get qaFilterOfficial => 'Réponses officielles';

  @override
  String get qaFilterFollowing => 'Suivies';

  @override
  String get qaSortActive => 'Actives';

  @override
  String get qaSortNewest => 'Récentes';

  @override
  String get qaSortVotes => 'Plus votées';

  @override
  String get qaEmpty =>
      'Aucune question ici pour le moment. Posez la première.';

  @override
  String get qaAskTitleLabel => 'Votre question';

  @override
  String get qaAskTitleHint => 'Comment faire pour…';

  @override
  String get qaAskBodyLabel => 'Détails';

  @override
  String get qaAskBodyHint =>
      'Que cherchez-vous à faire, et qu\'avez-vous essayé ?';

  @override
  String get qaAskSection => 'Rubrique';

  @override
  String get qaAskTags => 'Tags (5 maximum)';

  @override
  String get qaAskLanguage => 'Langue';

  @override
  String get qaSimilarTitle => 'Déjà posée ?';

  @override
  String get qaSimilarBody =>
      'Ces questions ressemblent à la vôtre. L\'une d\'elles contient peut-être déjà votre réponse.';

  @override
  String get qaAskSend => 'Publier la question';

  @override
  String get qaSearchHint => 'Chercher questions et tutoriels';

  @override
  String qaSearchEmpty(String query) {
    return 'Aucun résultat pour « $query ».';
  }

  @override
  String get qaSearchQuestions => 'Questions';

  @override
  String get qaSearchTutorials => 'Tutoriels';

  @override
  String get tutTitle => 'Apprendre';

  @override
  String get tutSubtitle => 'Les tutoriels officiels de l\'équipe Yallapp';

  @override
  String get tutArticle => 'Article';

  @override
  String get tutVideo => 'Vidéo';

  @override
  String get tutAllKinds => 'Tout';

  @override
  String get tutLevelBeginner => 'Débutant';

  @override
  String get tutLevelIntermediate => 'Intermédiaire';

  @override
  String get tutLevelAdvanced => 'Avancé';

  @override
  String get tutAnyLevel => 'Tous niveaux';

  @override
  String get tutAnyLanguage => 'Toutes les langues';

  @override
  String tutMinRead(int count) {
    return '$count min de lecture';
  }

  @override
  String get tutWatch => 'Regarder la vidéo';

  @override
  String get tutOfficial => 'Officiel';

  @override
  String get tutEmpty => 'Aucun tutoriel ici pour le moment.';

  @override
  String get tutCannotOpen => 'Impossible d\'ouvrir la vidéo.';

  @override
  String get verifyTitle => 'Développeur Pro';

  @override
  String get verifyIntro =>
      'Le badge doré des membres ayant créé 5 applis ou plus avec Yallapp. Les modèles du Studio Market comptent.';

  @override
  String get verifyNotLinked =>
      'Associez d\'abord votre compte Yallapp. Vos applis en proviennent, donc seules les vôtres comptent.';

  @override
  String get verifyLink => 'Associer mon compte Yallapp';

  @override
  String verifyProgress(int count, int needed) {
    return '$count applis sur $needed';
  }

  @override
  String verifyNeedMore(int needed) {
    return 'Vous pourrez postuler quand votre compte Yallapp aura $needed applis.';
  }

  @override
  String get verifyHasGold =>
      'Vous avez le titre Développeur Pro. Le badge doré s\'affiche à côté de votre nom.';

  @override
  String get verifyPending =>
      'Nous examinons votre demande. Nous vous informerons dans tous les cas.';

  @override
  String verifySentOn(String date) {
    return 'Envoyée le $date';
  }

  @override
  String get verifyRejected => 'Votre dernière demande n\'a pas été approuvée.';

  @override
  String verifyReason(String reason) {
    return 'Motif : $reason';
  }

  @override
  String get verifyFullName =>
      'Nom complet (comme sur votre pièce d\'identité)';

  @override
  String get verifyIdProof => 'Justificatif d\'identité';

  @override
  String get verifyIdProofHint =>
      'Une photo de votre carte d\'identité ou passeport. Seule l\'équipe qui examine votre demande la voit.';

  @override
  String get verifyPickId => 'Choisir une photo';

  @override
  String get verifyChangeId => 'Changer';

  @override
  String get verifyPortfolio => 'Liens portfolio (5 maximum)';

  @override
  String get verifyAddLink => 'Ajouter un lien';

  @override
  String get verifyApps => 'Vos applis';

  @override
  String get verifyAppsFrom => 'Depuis votre compte Yallapp associé';

  @override
  String get verifyTemplate => 'Modèle';

  @override
  String get verifySend => 'Envoyer ma demande';

  @override
  String get verifyNameNeeded => 'Indiquez votre nom complet.';

  @override
  String get verifyIdNeeded => 'Ajoutez une photo de votre pièce d\'identité.';

  @override
  String get verifyBadLink => 'Les liens commencent par https://';

  @override
  String get verifySent => 'Envoyée. Nous vous informerons après examen.';

  @override
  String get notifTitle => 'Notifications';

  @override
  String get notifMarkAll => 'Tout marquer comme lu';

  @override
  String get notifEmpty =>
      'Rien de nouveau. Réponses, abonnements et badges s\'affichent ici.';

  @override
  String get notifUnread => 'Non lues';

  @override
  String get notifAll => 'Toutes';

  @override
  String get notifEmail => 'M\'envoyer un e-mail pour';

  @override
  String get notifEmailBody =>
      'Les notifications s\'affichent toujours ici. Choisissez celles à recevoir aussi par e-mail.';

  @override
  String get notifKindAnswer => 'Réponses à mes questions';

  @override
  String get notifKindAccepted => 'Ma réponse acceptée';

  @override
  String get notifKindOfficial => 'Réponses officielles';

  @override
  String get notifKindFriend => 'Demandes d\'ami';

  @override
  String get notifKindFollow => 'Nouveaux abonnés';

  @override
  String get notifKindBadge => 'Badges';

  @override
  String get notifKindVerification => 'Ma demande de vérification';

  @override
  String get notifKindOther => 'Autre';

  @override
  String get qaSearchMembers => 'Membres';

  @override
  String get qaSearchTags => 'Tags';

  @override
  String get qaAcceptShort => 'Accepter';

  @override
  String get feedForYou => 'Pour vous';

  @override
  String get feedLatest => 'Récents';

  @override
  String get feedFollowing => 'Abonnements';

  @override
  String get feedFollowingEmpty =>
      'Les publications des membres que vous suivez s\'affichent ici.';

  @override
  String get postTitle => 'Publication';

  @override
  String get postNew => 'Nouvelle publication';

  @override
  String get postHint => 'Partagez quelque chose avec la communauté';

  @override
  String get postPublish => 'Publier';

  @override
  String postPhotos(int n, int max) {
    return 'Photos $n/$max';
  }

  @override
  String get postVideo => 'Vidéo';

  @override
  String get postPickPoster => 'Choisir une image de couverture';

  @override
  String get postVideoReady => 'Vidéo et couverture prêtes';

  @override
  String get postPending => 'En attente de validation';

  @override
  String get postMore => 'Plus';

  @override
  String get postLike => 'J\'aime';

  @override
  String get postComments => 'Commentaires';

  @override
  String get postShare => 'Partager';

  @override
  String get postSave => 'Enregistrer';

  @override
  String get postDelete => 'Supprimer';

  @override
  String get postDeleteConfirm => 'Supprimer cette publication ?';

  @override
  String get postReport => 'Signaler';

  @override
  String get postLinkCopied => 'Lien copié';

  @override
  String get postNoComments =>
      'Aucun commentaire pour le moment. Lancez la discussion.';

  @override
  String get postReply => 'Répondre';

  @override
  String postReplyingTo(String name) {
    return 'Réponse à $name';
  }

  @override
  String get postCommentHint => 'Écrire un commentaire';

  @override
  String get postSend => 'Envoyer';

  @override
  String get postSaved => 'Publications enregistrées';

  @override
  String get createPost => 'Rédiger une publication';

  @override
  String get createPostLine => 'Du texte, jusqu\'à 10 photos ou une vidéo';

  @override
  String get createStory => 'Ajouter une story';

  @override
  String get createStoryLine => 'Une photo ou courte vidéo pendant 24 heures';

  @override
  String get storyYours => 'Votre story';

  @override
  String get storyAddPhoto => 'Photo';

  @override
  String get storyAddVideo => 'Courte vidéo';

  @override
  String get storyAdded => 'Votre story est en ligne pour 24 heures';

  @override
  String storyViews(int n) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: '$n vues',
      one: '$n vue',
    );
    return '$_temp0';
  }

  @override
  String get postSavedEmpty =>
      'Les publications que vous enregistrez s\'affichent ici.';

  @override
  String get msgNew => 'Nouveau message';

  @override
  String get msgEmpty =>
      'Aucune conversation pour le moment. Écrivez à un membre depuis son profil ou commencez ici.';

  @override
  String get msgDeleted => 'Message supprimé';

  @override
  String get msgPhoto => 'Photo';

  @override
  String get msgStart => 'Commencer';

  @override
  String get msgGroupTitle => 'Nom du groupe (facultatif)';

  @override
  String msgPickPeople(int n, int max) {
    return 'Sélection : $n sur $max';
  }

  @override
  String get msgNotAllowed => 'Vous ne pouvez pas écrire à ce membre.';

  @override
  String get msgHint => 'Message';

  @override
  String get msgSeen => 'Vu';

  @override
  String get msgMute => 'Couper les notifications';

  @override
  String get msgUnmute => 'Activer les notifications';

  @override
  String get msgRename => 'Renommer le groupe';

  @override
  String get msgReport => 'Signaler la conversation';

  @override
  String get msgLeave => 'Quitter le groupe';

  @override
  String get msgHide => 'Masquer la conversation';

  @override
  String get msgBlocked => 'Vous ne pouvez pas répondre à cette conversation.';

  @override
  String get msgMessage => 'Écrire';

  @override
  String get groupCreate => 'Nouveau groupe';

  @override
  String get groupDiscover => 'Découvrir';

  @override
  String get groupNoneYet => 'Vous n\'avez pas encore rejoint de groupe.';

  @override
  String get groupAll => 'Tous les groupes';

  @override
  String groupMembers(int n) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: '$n membres',
      one: '$n membre',
    );
    return '$_temp0';
  }

  @override
  String get groupMembersTitle => 'Membres';

  @override
  String get groupName => 'Nom';

  @override
  String get groupAbout => 'Le sujet du groupe';

  @override
  String get groupPrivate => 'Privé';

  @override
  String get groupPublic => 'Public';

  @override
  String get groupPrivateLine =>
      'On y entre sur demande ; seuls les membres voient les publications.';

  @override
  String get groupPublicLine => 'Tout le monde peut le rejoindre et le lire.';

  @override
  String get groupCreateNotAllowed =>
      'La création de groupes n\'est pas encore ouverte à votre compte.';

  @override
  String get groupJoin => 'Rejoindre';

  @override
  String get groupAskToJoin => 'Demander à rejoindre';

  @override
  String get groupRequested => 'Demande envoyée';

  @override
  String get groupLeave => 'Quitter';

  @override
  String get groupOwnerMustTransfer =>
      'Confiez le groupe à un autre membre avant de le quitter.';

  @override
  String get groupWrite => 'Écrire dans le groupe';

  @override
  String get groupJoinToRead =>
      'Ce groupe est privé. Rejoignez-le pour lire ses publications.';

  @override
  String get groupNoPosts => 'Aucune publication pour le moment.';

  @override
  String get groupCover => 'Changer la couverture';

  @override
  String get groupRequests => 'Demandes d\'adhésion';

  @override
  String get groupDecline => 'Refuser';

  @override
  String get groupOwner => 'Propriétaire';

  @override
  String get groupModerator => 'Modérateur';

  @override
  String get groupMakeModerator => 'Nommer modérateur';

  @override
  String get groupMakeMember => 'Repasser simple membre';

  @override
  String get groupHandOver => 'Céder le groupe';

  @override
  String get groupRemove => 'Retirer du groupe';

  @override
  String get pushTitle => 'Notifications push';

  @override
  String get pushBody =>
      'Choisissez ce qui arrive sur votre téléphone. La liste dans l\'appli et vos choix d\'e-mail ne changent pas.';

  @override
  String get pushOpen => 'Ouvrir';

  @override
  String get pushKindMessage => 'Messages';

  @override
  String get pushKindComment => 'Commentaires sur mes publications';

  @override
  String get pushKindReply => 'Réponses à mes commentaires';

  @override
  String get pushKindLike => 'J\'aime sur mes publications';

  @override
  String get pushKindGroup => 'Demandes et invitations de groupe';

  @override
  String get showcaseTitle => 'Vitrine';

  @override
  String get showcaseAll => 'Tout';

  @override
  String get showcaseNewest => 'Récentes';

  @override
  String get showcaseMostLiked => 'Les plus aimées';

  @override
  String get showcaseTypeStore => 'Boutiques';

  @override
  String get showcaseTypeAcademy => 'Académies';

  @override
  String get showcaseTypeBooking => 'Réservations';

  @override
  String get showcaseMadeWith => 'Créé avec Yallapp';

  @override
  String get showcaseLike => 'J\'aime';

  @override
  String get showcaseLiked => 'Aimé';

  @override
  String get showcaseAppStore => 'App Store';

  @override
  String get showcasePlay => 'Google Play';

  @override
  String get showcaseWebsite => 'Site web';

  @override
  String get showcaseEmpty => 'Aucune appli ici pour le moment.';

  @override
  String get academyTitle => 'Académie';

  @override
  String get academyLocked => 'Verrouillé';

  @override
  String get academyLockedNote =>
      'Ce cours n\'est pas encore ouvert sur votre compte.';

  @override
  String get academyFree => 'Disponible';

  @override
  String get academyComplete => 'Marquer comme terminé';

  @override
  String get academyDone => 'Terminé';

  @override
  String get academyWatch => 'Regarder la leçon';

  @override
  String get academyCertificate => 'Votre certificat';

  @override
  String get academyEmpty => 'Aucun cours pour le moment.';

  @override
  String get challengesTitle => 'Défis';

  @override
  String get challengeUpcoming => 'À venir';

  @override
  String get challengeOpen => 'Ouvert';

  @override
  String get challengeVoting => 'Vote en cours';

  @override
  String get challengeClosed => 'Clos';

  @override
  String get challengeRules => 'Règlement';

  @override
  String get challengeEntriesTitle => 'Participations';

  @override
  String get challengeWinners => 'Gagnants';

  @override
  String get challengeVote => 'Voter';

  @override
  String get challengeVoted => 'Voté';

  @override
  String get challengeEnter => 'Participer avec un lien';

  @override
  String get challengeEnterHint => 'Lien vers votre appli';

  @override
  String get challengeEntered => 'Participation envoyée';

  @override
  String get challengeSend => 'Envoyer';

  @override
  String get challengeEmpty => 'Aucun défi en ce moment.';

  @override
  String get challengeCardTitle => 'Le défi de la semaine';

  @override
  String get boardTitle => 'Classement';

  @override
  String get boardWeek => 'Cette semaine';

  @override
  String get boardAll => 'Depuis le début';

  @override
  String get prosTitle => 'Pros';

  @override
  String get proAvailable => 'Disponible';

  @override
  String get proBusy => 'Occupé';

  @override
  String get proUnavailable => 'Ne prend pas de missions';

  @override
  String get proAvailableOnly => 'Disponibles';

  @override
  String get proServices => 'Services';

  @override
  String get proPortfolio => 'Portfolio';

  @override
  String get proSkills => 'Compétences';

  @override
  String get proHire => 'Proposer une mission';

  @override
  String get proHireHint =>
      'De quoi avez-vous besoin ? Au moins 10 caractères.';

  @override
  String get proHireSent =>
      'Envoyée. Votre conversation avec le pro est ouverte.';

  @override
  String get proDirect =>
      'Vous convenez directement avec le pro du travail et des conditions.';

  @override
  String get prosEmpty => 'Aucun pro pour le moment.';

  @override
  String get jobsTitle => 'Emplois';

  @override
  String get jobRemote => 'À distance';

  @override
  String get jobFullTime => 'Temps plein';

  @override
  String get jobPartTime => 'Temps partiel';

  @override
  String get jobContract => 'Contrat';

  @override
  String get jobFreelance => 'Freelance';

  @override
  String get jobInternship => 'Stage';

  @override
  String get jobApply => 'Postuler';

  @override
  String get jobApplyHint => 'Votre message. Au moins 10 caractères.';

  @override
  String get jobApplied => 'Candidature envoyée';

  @override
  String get jobApplicantsTitle => 'Candidats';

  @override
  String get jobsEmpty => 'Aucune offre en ce moment.';

  @override
  String get eventsTitle => 'Événements';

  @override
  String get eventAll => 'Tout';

  @override
  String get eventLive => 'Direct';

  @override
  String get eventLiveNow => 'En direct';

  @override
  String get eventOnline => 'En ligne';

  @override
  String get eventInPerson => 'En présentiel';

  @override
  String get eventFree => 'Gratuit';

  @override
  String get eventRsvp => 'Je participe';

  @override
  String get eventGoing => 'J\'y serai';

  @override
  String get eventNotGoing => 'Je n\'y vais pas';

  @override
  String get eventCalendar => 'Ajouter à l\'agenda';

  @override
  String get eventJoin => 'Rejoindre';

  @override
  String get eventWatch => 'Regarder';

  @override
  String get eventReplay => 'Voir la rediffusion';

  @override
  String get eventCancelled => 'Annulé';

  @override
  String get eventComments => 'Commentaires';

  @override
  String get eventCommentHint => 'Dites quelque chose';

  @override
  String get eventsEmpty => 'Aucun événement à venir.';

  @override
  String showcaseLikes(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count j\'aime',
      one: '$count j\'aime',
    );
    return '$_temp0';
  }

  @override
  String academyLessons(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count leçons',
      one: '$count leçon',
    );
    return '$_temp0';
  }

  @override
  String academyMinutes(int count) {
    return '$count min';
  }

  @override
  String academyProgress(int count) {
    return 'Terminé à $count %';
  }

  @override
  String challengeEntries(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count participations',
      one: '$count participation',
    );
    return '$_temp0';
  }

  @override
  String challengeReward(int count) {
    return '$count points';
  }

  @override
  String challengeVotes(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count votes',
      one: '$count vote',
    );
    return '$_temp0';
  }

  @override
  String boardPoints(int count) {
    return '$count pts';
  }

  @override
  String proReviews(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count avis',
      one: '$count avis',
    );
    return '$_temp0';
  }

  @override
  String proDone(int count) {
    return 'Terminées : $count';
  }

  @override
  String jobApplicants(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count candidats',
      one: '$count candidat',
    );
    return '$_temp0';
  }

  @override
  String eventGoingCount(int count) {
    return 'Participants : $count';
  }

  @override
  String boardYou(int rank, int points) {
    return 'Vous : n° $rank · $points pts';
  }

  @override
  String jobBudget(String budget) {
    return 'Budget : $budget';
  }

  @override
  String challengeEnds(String date) {
    return 'Fin : $date';
  }

  @override
  String get profilePosts => 'Publications';
}
