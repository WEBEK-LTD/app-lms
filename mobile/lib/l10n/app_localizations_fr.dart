// ignore: unused_import
import 'package:intl/intl.dart' as intl;

import 'app_localizations.dart';

// ignore_for_file: type=lint

/// The translations for French (`fr`).
class AppLocalizationsFr extends AppLocalizations {
  AppLocalizationsFr([String locale = 'fr']) : super(locale);

  @override
  String get languageName => 'Français';

  @override
  String get tabHome => 'Accueil';

  @override
  String get tabCourses => 'Cours';

  @override
  String get tabMyCourses => 'Mes cours';

  @override
  String get tabAccount => 'Compte';

  @override
  String get tabShop => 'Boutique';

  @override
  String get tabCart => 'Panier';

  @override
  String get tabBook => 'Réserver';

  @override
  String get tabAppointments => 'Rendez-vous';

  @override
  String get tabFavorites => 'Favoris';

  @override
  String get tabMessages => 'Messages';

  @override
  String get loadingPage => 'Chargement de la page';

  @override
  String get pageEmptyTitle => 'Rien ici pour le moment';

  @override
  String get playVideo => 'Lire la vidéo';

  @override
  String get savedItem => 'Enregistré';

  @override
  String itemCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count articles',
      one: '$count article',
    );
    return '$_temp0';
  }

  @override
  String get searchListingsHint => 'Lieu ou référence';

  @override
  String get filters => 'Filtres';

  @override
  String filtersActive(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Filtres, $count actifs',
      one: 'Filtres, $count actif',
    );
    return '$_temp0';
  }

  @override
  String sortBy(String order) {
    return 'Tri : $order';
  }

  @override
  String get sortNewest => 'Nouveautés';

  @override
  String get sortPriceLowHigh => 'Prix croissant';

  @override
  String get sortPriceHighLow => 'Prix décroissant';

  @override
  String get sortLargest => 'Plus grandes surfaces';

  @override
  String get filterAll => 'Tout';

  @override
  String get filterAny => 'Indifférent';

  @override
  String get forSale => 'À vendre';

  @override
  String get forRent => 'À louer';

  @override
  String get featured => 'À la une';

  @override
  String get negotiable => 'Négociable';

  @override
  String pricePerMonth(String price) {
    return '$price / mois';
  }

  @override
  String pricePerYear(String price) {
    return '$price / an';
  }

  @override
  String areaSquareMetres(String area) {
    return '$area m²';
  }

  @override
  String areaSquareFeet(String area) {
    return '$area pi²';
  }

  @override
  String bedroomsCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count chambres',
      one: '$count chambre',
    );
    return '$_temp0';
  }

  @override
  String bathroomsCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count salles de bains',
      one: '$count salle de bains',
    );
    return '$_temp0';
  }

  @override
  String get loadingListings => 'Chargement des annonces';

  @override
  String get loadingMoreListings => 'Chargement d\'autres annonces';

  @override
  String get noListingsTitle => 'Aucune annonce trouvée';

  @override
  String get noListingsMessage => 'Essayez d\'autres mots ou moins de filtres.';

  @override
  String get propertyType => 'Type de bien';

  @override
  String get city => 'Ville';

  @override
  String get district => 'Quartier';

  @override
  String get priceRange => 'Prix';

  @override
  String get areaRange => 'Surface';

  @override
  String get bedrooms => 'Chambres';

  @override
  String get bathrooms => 'Salles de bain';

  @override
  String get minimum => 'Min';

  @override
  String get maximum => 'Max.';

  @override
  String get reset => 'Réinitialiser';

  @override
  String get showResults => 'Voir les résultats';

  @override
  String get loadingListing => 'Chargement de l\'annonce';

  @override
  String listingReference(String reference) {
    return 'Réf. $reference';
  }

  @override
  String get keyFacts => 'En bref';

  @override
  String get factArea => 'Surface';

  @override
  String get factFloor => 'Étage';

  @override
  String get factYearBuilt => 'Construction';

  @override
  String get factFurnished => 'Meublé';

  @override
  String get yes => 'Oui';

  @override
  String get no => 'Non';

  @override
  String get features => 'Caractéristiques';

  @override
  String get description => 'Description';

  @override
  String get watchVideo => 'Voir la vidéo';

  @override
  String get location => 'Emplacement';

  @override
  String get openInMaps => 'Ouvrir le plan';

  @override
  String get contactOffice => 'Contacter l\'agence';

  @override
  String get call => 'Appeler';

  @override
  String get whatsapp => 'WhatsApp';

  @override
  String get email => 'E-mail';

  @override
  String get similarListings => 'Annonces similaires';

  @override
  String get messageOffice => 'Écrire à l\'agence';

  @override
  String inquiryTemplate(String title) {
    return 'Bonjour, l\'annonce « $title » m\'intéresse. Est-ce toujours disponible ?';
  }

  @override
  String get writeMessage => 'Écrire un message';

  @override
  String get send => 'Envoyer';

  @override
  String photoOf(int index, int total) {
    return 'Photo $index sur $total';
  }

  @override
  String get saveToFavorites => 'Ajouter aux favoris';

  @override
  String get removeFromFavorites => 'Retirer des favoris';

  @override
  String get loadingFavorites => 'Chargement des favoris';

  @override
  String get noFavoritesTitle => 'Aucun favori pour l\'instant';

  @override
  String get noFavoritesMessage =>
      'Touchez le cœur d\'une annonce pour l\'enregistrer ici.';

  @override
  String get browseListings => 'Voir les annonces';

  @override
  String get favoritesSignInTitle => 'Gardez les biens qui vous plaisent';

  @override
  String get favoritesSignInMessage =>
      'Connectez-vous pour retrouver vos favoris sur tous vos appareils.';

  @override
  String get messagesSignInTitle => 'Parlez à l\'agence';

  @override
  String get messagesSignInMessage =>
      'Connectez-vous pour écrire à l\'agence au sujet d\'une annonce.';

  @override
  String get signIn => 'Se connecter';

  @override
  String get loadingMessages => 'Chargement des messages';

  @override
  String get noMessagesTitle => 'Aucun message pour l\'instant';

  @override
  String get noMessagesMessage =>
      'Vos questions sur les annonces apparaissent ici.';

  @override
  String unreadMessages(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count messages non lus',
      one: '$count message non lu',
    );
    return '$_temp0';
  }

  @override
  String messageFromYou(String text) {
    return 'Vous : $text';
  }

  @override
  String messageFromOffice(String text) {
    return 'Agence : $text';
  }

  @override
  String get conversationClosed => 'Cette conversation est close.';

  @override
  String get progress => 'Progression';

  @override
  String get seeAll => 'Tout voir';

  @override
  String get loading => 'Chargement';

  @override
  String get offlineTitle => 'Vous êtes hors connexion';

  @override
  String get errorTitle => 'Une erreur est survenue';

  @override
  String get tryAgain => 'Réessayer';

  @override
  String get cancel => 'Annuler';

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
  String get back => 'Retour';

  @override
  String tabPosition(String label, int index, int count) {
    return '$label, onglet $index sur $count';
  }

  @override
  String get mainNavigation => 'Navigation principale';

  @override
  String get sideMenuOpen => 'Ouvrir le menu';

  @override
  String tabWithCount(String label, int count) {
    return '$label, $count';
  }

  @override
  String get maintenanceTitle => 'Nous revenons très vite';

  @override
  String maintenanceMessage(String name) {
    return '$name est en cours de mise à jour. Réessayez dans un petit moment.';
  }

  @override
  String get updateRequiredTitle => 'Mise à jour requise';

  @override
  String updateRequiredMessage(String name) {
    return 'Une nouvelle version de $name est disponible. Mettez l\'appli à jour pour continuer à apprendre.';
  }

  @override
  String updateRequiredMessageApp(String name) {
    return 'Une nouvelle version de $name est disponible. Mettez l\'appli à jour pour continuer à l\'utiliser.';
  }

  @override
  String get updateNow => 'Mettre à jour';

  @override
  String get updateRecommendedTitle => 'Une nouvelle version est prête';

  @override
  String updateRecommendedMessage(String name) {
    return 'Une version plus récente de $name est disponible dans la boutique d\'applications. Mettez l\'appli à jour maintenant, ou continuez et faites-le plus tard.';
  }

  @override
  String appPausedTitle(String name) {
    return '$name est en pause';
  }

  @override
  String appPausedMessage(String name) {
    return 'Le propriétaire de $name peut réactiver l\'appli. Contactez-le pour en savoir plus, ou réessayez plus tard.';
  }

  @override
  String get trialEndedTitle => 'L\'essai gratuit est terminé';

  @override
  String trialEndedMessage(String name) {
    return '$name fonctionnera de nouveau dès que son propriétaire aura choisi et payé une formule.';
  }

  @override
  String get trialEndedChoose => 'Choisir une formule';

  @override
  String contactOwner(String name) {
    return 'Contacter $name';
  }

  @override
  String membersClosedTitle(String name) {
    return '$name n\'accepte pas de nouveaux membres pour le moment';
  }

  @override
  String membersClosedMessage(String name) {
    return 'Contactez $name pour savoir comment vous inscrire. Si vous avez déjà un compte, connectez-vous avec le numéro utilisé auparavant.';
  }

  @override
  String get connectionTitle => 'Connexion impossible';

  @override
  String get done => 'Terminé';

  @override
  String get close => 'Fermer';

  @override
  String get videoQualityAuto => 'Auto';

  @override
  String get errorTimeout =>
      'La connexion a expiré. Vérifiez votre accès à Internet et réessayez.';

  @override
  String get errorCancelled => 'La requête a été annulée.';

  @override
  String get errorNetwork =>
      'Connexion impossible. Vérifiez votre accès à Internet et réessayez.';

  @override
  String get error401 => 'Votre session a expiré. Reconnectez-vous.';

  @override
  String get error403 => 'Vous n\'avez pas accès à ce contenu.';

  @override
  String get error404 => 'Nous n\'avons pas trouvé ce que vous cherchiez.';

  @override
  String get error429 =>
      'Trop de tentatives. Patientez un instant et réessayez.';

  @override
  String get error503 =>
      'L\'application est indisponible pour le moment. Réessayez plus tard.';

  @override
  String get errorGeneric => 'Une erreur est survenue. Réessayez.';

  @override
  String get errorInvalidResponse =>
      'L\'application a reçu une réponse illisible.';

  @override
  String get errorPurchaseNotAllowed =>
      'Ce cours n\'est pas encore disponible sur votre compte.';

  @override
  String get free => 'Gratuit';

  @override
  String get questionSingleChoice => 'Choix unique';

  @override
  String get questionMultipleChoice => 'Choix multiple';

  @override
  String get questionTrueFalse => 'Vrai ou faux';

  @override
  String get questionShortAnswer => 'Réponse courte';

  @override
  String get questionOpenEnded => 'Réponse libre';

  @override
  String get questionFillInBlank => 'Texte à trous';

  @override
  String get questionOrdering => 'Classement';

  @override
  String get questionMatching => 'Association';

  @override
  String get questionImageAnswer => 'Réponse en image';

  @override
  String get questionOther => 'Question';

  @override
  String get attemptPassed => 'Réussi';

  @override
  String get attemptFailed => 'Non réussi';

  @override
  String get attemptPendingReview => 'En attente de correction';

  @override
  String countryName(String code) {
    String _temp0 = intl.Intl.selectLogic(code, {
      'AF': 'Afghanistan',
      'AL': 'Albanie',
      'DZ': 'Algérie',
      'AR': 'Argentine',
      'AU': 'Australie',
      'AT': 'Autriche',
      'AZ': 'Azerbaïdjan',
      'BH': 'Bahreïn',
      'BD': 'Bangladesh',
      'BE': 'Belgique',
      'BA': 'Bosnie-Herzégovine',
      'BR': 'Brésil',
      'BG': 'Bulgarie',
      'CA': 'Canada',
      'CN': 'Chine',
      'HR': 'Croatie',
      'CY': 'Chypre',
      'CZ': 'Tchéquie',
      'DK': 'Danemark',
      'EG': 'Égypte',
      'FI': 'Finlande',
      'FR': 'France',
      'GE': 'Géorgie',
      'DE': 'Allemagne',
      'GR': 'Grèce',
      'HU': 'Hongrie',
      'IN': 'Inde',
      'ID': 'Indonésie',
      'IR': 'Iran',
      'IQ': 'Irak',
      'IE': 'Irlande',
      'IT': 'Italie',
      'JP': 'Japon',
      'JO': 'Jordanie',
      'KZ': 'Kazakhstan',
      'KE': 'Kenya',
      'XK': 'Kosovo',
      'KW': 'Koweït',
      'KG': 'Kirghizistan',
      'LB': 'Liban',
      'LY': 'Libye',
      'MY': 'Malaisie',
      'MX': 'Mexique',
      'MA': 'Maroc',
      'NL': 'Pays-Bas',
      'NZ': 'Nouvelle-Zélande',
      'NG': 'Nigeria',
      'MK': 'Macédoine du Nord',
      'NO': 'Norvège',
      'OM': 'Oman',
      'PK': 'Pakistan',
      'PS': 'Palestine',
      'PH': 'Philippines',
      'PL': 'Pologne',
      'PT': 'Portugal',
      'QA': 'Qatar',
      'RO': 'Roumanie',
      'RU': 'Russie',
      'SA': 'Arabie saoudite',
      'RS': 'Serbie',
      'SG': 'Singapour',
      'SO': 'Somalie',
      'ZA': 'Afrique du Sud',
      'KR': 'Corée du Sud',
      'ES': 'Espagne',
      'SD': 'Soudan',
      'SE': 'Suède',
      'CH': 'Suisse',
      'SY': 'Syrie',
      'TN': 'Tunisie',
      'TR': 'Turquie',
      'TM': 'Turkménistan',
      'UA': 'Ukraine',
      'AE': 'Émirats arabes unis',
      'GB': 'Royaume-Uni',
      'US': 'États-Unis',
      'UZ': 'Ouzbékistan',
      'YE': 'Yémen',
      'other': '$code',
    });
    return '$_temp0';
  }

  @override
  String get pageNotFound => 'Cette page n\'existe pas';

  @override
  String get goHome => 'Aller à l\'accueil';

  @override
  String get profileSaved => 'Profil enregistré';

  @override
  String get editProfile => 'Modifier le profil';

  @override
  String get save => 'Enregistrer';

  @override
  String get fullName => 'Nom complet';

  @override
  String get enterName => 'Saisissez votre nom.';

  @override
  String get emailOptional => 'E-mail (facultatif)';

  @override
  String get enterValidEmail => 'Saisissez une adresse e-mail valide.';

  @override
  String get enterEmail => 'Saisissez votre adresse e-mail.';

  @override
  String get enterCity => 'Saisissez votre ville.';

  @override
  String get cityOptional => 'Ville (facultatif)';

  @override
  String get mobileNumber => 'Numéro de mobile';

  @override
  String get mobileNumberLocked =>
      'Votre numéro de mobile sert à vous connecter : il ne peut pas être modifié ici.';

  @override
  String signOutDeviceTitle(String device) {
    return 'Déconnecter $device ?';
  }

  @override
  String get signOutDeviceMessage =>
      'Cet appareil aura besoin d\'un code de vérification pour se reconnecter.';

  @override
  String get signOut => 'Se déconnecter';

  @override
  String signOutDevice(String device) {
    return 'Déconnecter $device';
  }

  @override
  String get registeredDevices => 'Appareils enregistrés';

  @override
  String deviceLimit(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Vous pouvez utiliser $count appareils avec ce compte.',
      one: 'Vous pouvez utiliser $count appareil avec ce compte.',
    );
    return '$_temp0';
  }

  @override
  String get deviceNoLimit =>
      'Vous pouvez utiliser ce compte sur autant d\'appareils que vous le souhaitez.';

  @override
  String devicesCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count appareils',
      one: '$count appareil',
    );
    return '$_temp0';
  }

  @override
  String thisDevice(String device) {
    return '$device (cet appareil)';
  }

  @override
  String lastUsed(String date) {
    return 'Dernière utilisation : $date';
  }

  @override
  String get myCertificates => 'Mes certificats';

  @override
  String get noCertificatesTitle => 'Aucun certificat pour le moment';

  @override
  String get noCertificatesMessage =>
      'Terminez un cours pour obtenir son certificat.';

  @override
  String get noQuizResultsTitle => 'Aucun résultat de quiz';

  @override
  String get noQuizResultsMessage => 'Vos scores aux quiz s\'afficheront ici.';

  @override
  String get quizResults => 'Résultats des quiz';

  @override
  String get justNow => 'À l\'instant';

  @override
  String minutesAgo(int minutes) {
    return 'Il y a $minutes min';
  }

  @override
  String hoursAgo(int hours) {
    return 'Il y a $hours h';
  }

  @override
  String get yesterday => 'Hier';

  @override
  String daysAgo(int days) {
    return 'Il y a $days jours';
  }

  @override
  String get noNotificationsTitle => 'Aucune notification';

  @override
  String get noNotificationsMessage =>
      'Les nouvelles leçons, les annonces et les réponses à vos questions s\'afficheront ici.';

  @override
  String get noNotificationsMessageStore =>
      'Le suivi de vos commandes, les offres et les actualités de la boutique s\'afficheront ici.';

  @override
  String get noNotificationsMessageFlowers =>
      'Le suivi de vos commandes et de leur livraison, les offres et les actualités de la boutique s\'afficheront ici.';

  @override
  String get noNotificationsMessageFood =>
      'Le suivi de vos commandes, les offres et les actualités s\'afficheront ici.';

  @override
  String get noNotificationsMessageBookings =>
      'Les confirmations de rendez-vous, les rappels et les actualités s\'afficheront ici.';

  @override
  String get noNotificationsMessageListings =>
      'Les réponses à vos demandes, les nouvelles annonces et les actualités s\'afficheront ici.';

  @override
  String get noNotificationsMessageNews =>
      'Les dernières infos et les nouveaux articles s\'afficheront ici.';

  @override
  String get noNotificationsMessageEvents =>
      'Les infos sur vos billets, les rappels d\'événements et les actualités s\'afficheront ici.';

  @override
  String get noNotificationsMessageDonations =>
      'Les nouvelles des collectes et les actualités s\'afficheront ici.';

  @override
  String get noNotificationsMessageDelivery =>
      'Le suivi de vos colis et les actualités s\'afficheront ici.';

  @override
  String get noNotificationsMessageRides =>
      'Le suivi de vos courses, les offres et les actualités s\'afficheront ici.';

  @override
  String get noNotificationsMessageTravel =>
      'Le suivi de vos réservations et voyages, les offres et les actualités s\'afficheront ici.';

  @override
  String get noNotificationsMessageSchool =>
      'Les annonces, devoirs, notes et messages de l\'école s\'afficheront ici.';

  @override
  String get notifications => 'Notifications';

  @override
  String get unread => 'Non lu';

  @override
  String get noOrdersTitle => 'Aucune commande';

  @override
  String get noOrdersMessage => 'Vos achats s\'affichent ici.';

  @override
  String get myOrders => 'Mes commandes';

  @override
  String orderNumber(String number) {
    return 'Commande n° $number';
  }

  @override
  String lineQuantity(String name, int quantity) {
    return '$name × $quantity';
  }

  @override
  String get logOutTitle => 'Se déconnecter ?';

  @override
  String get logOutMessage =>
      'Vous aurez besoin d\'un code de vérification pour vous reconnecter.';

  @override
  String get logOut => 'Se déconnecter';

  @override
  String get edit => 'Modifier';

  @override
  String get giftStepFrom => 'De';

  @override
  String get giftStepFor => 'Pour';

  @override
  String get giftStepWhen => 'Quand';

  @override
  String get giftStepMessage => 'Message';

  @override
  String get giftStepPay => 'Paiement';

  @override
  String get giftCard => 'La carte';

  @override
  String get giftTo => 'Pour';

  @override
  String get giftFrom => 'De';

  @override
  String get giftSomeone => 'Quelqu\'un qui pense à vous';

  @override
  String get giftArrives => 'Livraison';

  @override
  String get shopping => 'Achats';

  @override
  String get learning => 'Apprentissage';

  @override
  String get wishlist => 'Favoris';

  @override
  String get accountAndApp => 'Compte et appli';

  @override
  String get settings => 'Paramètres';

  @override
  String get helpAndSupport => 'Aide et assistance';

  @override
  String get privacyPolicy => 'Politique de confidentialité';

  @override
  String get termsAndConditions => 'Conditions générales';

  @override
  String get deleteAccountTitle => 'Supprimer votre compte ?';

  @override
  String get deleteAccountMessage =>
      'Votre compte, votre progression et vos inscriptions seront supprimés et tous les appareils déconnectés. Cette action est irréversible.';

  @override
  String get deleteAccountMessageApp =>
      'Votre compte et ses informations seront supprimés et tous les appareils déconnectés. Cette action est irréversible.';

  @override
  String get deleteAccount => 'Supprimer le compte';

  @override
  String get accountDeleted => 'Votre compte a été supprimé.';

  @override
  String get display => 'Affichage';

  @override
  String get appearance => 'Apparence';

  @override
  String get themeSystem => 'Système';

  @override
  String get themeLight => 'Clair';

  @override
  String get themeDark => 'Sombre';

  @override
  String get video => 'Vidéo';

  @override
  String get defaultQuality => 'Qualité par défaut';

  @override
  String get playbackSpeed => 'Vitesse de lecture';

  @override
  String get autoplayNext => 'Lecture auto de la leçon suivante';

  @override
  String get newsAndOffers => 'Actualités et offres';

  @override
  String get notifyNewLessons => 'Nouvelles leçons de mes cours';

  @override
  String get notifyAnnouncements => 'Annonces des formateurs';

  @override
  String get notifyDailyReminder => 'Rappel d\'étude quotidien';

  @override
  String get security => 'Sécurité';

  @override
  String devicesUsed(int used, int limit) {
    return '$used sur $limit';
  }

  @override
  String version(String version) {
    return 'Version $version';
  }

  @override
  String get language => 'Langue';

  @override
  String get notNow => 'Plus tard';

  @override
  String get welcome => 'Bienvenue';

  @override
  String get signInIntro =>
      'Connectez-vous avec votre numéro de mobile et nous vous enverrons un code de vérification.';

  @override
  String chooseCountryCode(String code) {
    return 'Indicatif $code. Choisir l\'indicatif du pays';
  }

  @override
  String get sendCode => 'Envoyer le code';

  @override
  String get signInNewHere =>
      'Première visite ? Après la vérification, nous vous demanderons votre nom et créerons votre compte avec ce numéro.';

  @override
  String signInRegisteredOnly(String site) {
    return 'Utilisez le numéro de mobile enregistré auprès de $site.';
  }

  @override
  String tooManyAttemptsSeconds(int seconds) {
    return 'Trop de tentatives. Réessayez dans $seconds secondes.';
  }

  @override
  String logoOf(String name) {
    return 'Logo $name';
  }

  @override
  String legalAgreeBoth(String terms, String privacy) {
    return 'En continuant, vous acceptez les $terms et la $privacy';
  }

  @override
  String legalAgreeOne(String document) {
    return 'En continuant, vous acceptez le document suivant : $document';
  }

  @override
  String get searchCountry => 'Rechercher un pays ou un indicatif';

  @override
  String useCode(String code) {
    return 'Utiliser $code';
  }

  @override
  String get codeExpired => 'Ce code a expiré. Demandez-en un nouveau.';

  @override
  String get noAccountForNumber =>
      'Aucun compte n\'est associé à ce numéro. Contactez l\'académie.';

  @override
  String get noAccountForNumberApp =>
      'Aucun compte n\'est associé à ce numéro. Contactez-nous.';

  @override
  String get noAccountForNumberSchool =>
      'Aucun compte n\'est associé à ce numéro. Contactez l\'école.';

  @override
  String get newCodeSent => 'Nous vous avons envoyé un nouveau code.';

  @override
  String get enterCode => 'Saisissez le code de vérification';

  @override
  String codeSentTo(String number) {
    return 'Nous avons envoyé un code au $number';
  }

  @override
  String get changeNumber => 'Changer de numéro';

  @override
  String get signInWithPhone => 'Téléphone';

  @override
  String get signInWithEmail => 'E-mail';

  @override
  String get signInMethodLabel => 'Se connecter avec';

  @override
  String get emailAddress => 'Adresse e-mail';

  @override
  String get password => 'Mot de passe';

  @override
  String get forgotPassword => 'Mot de passe oublié ?';

  @override
  String get signInIntroEmail =>
      'Connectez-vous avec votre adresse e-mail et nous vous enverrons un code de vérification.';

  @override
  String get signInIntroPassword =>
      'Connectez-vous avec l\'adresse e-mail et le mot de passe de votre compte.';

  @override
  String get signInNewHereEmail =>
      'Première visite ? Après la vérification, nous vous demanderons votre nom et créerons votre compte avec cette adresse e-mail.';

  @override
  String signInPasswordAccountsOnly(String site) {
    return 'Utilisez l\'adresse e-mail et le mot de passe de votre compte sur $site.';
  }

  @override
  String get changeEmail => 'Changer d\'e-mail';

  @override
  String get noAccountForEmail =>
      'Aucun compte n\'est associé à cette adresse e-mail.';

  @override
  String get invalidEmail => 'Saisissez une adresse e-mail valide.';

  @override
  String resendCodeIn(String time) {
    return 'Vous pourrez demander un nouveau code dans $time';
  }

  @override
  String get sending => 'Envoi…';

  @override
  String get sendNewCode => 'Envoyer un nouveau code';

  @override
  String get verifyAndSignIn => 'Vérifier et se connecter';

  @override
  String codeFieldLabel(int length) {
    return 'Code de vérification, $length chiffres';
  }

  @override
  String get createYourAccount => 'Créez votre compte';

  @override
  String signupIntro(String site) {
    return 'Votre numéro est vérifié. Indiquez-nous votre nom pour terminer votre inscription sur $site.';
  }

  @override
  String get createAccount => 'Créer un compte';

  @override
  String get loadingHome => 'Chargement de l\'accueil';

  @override
  String get goodMorning => 'Bonjour';

  @override
  String get goodAfternoon => 'Bon après-midi';

  @override
  String get goodEvening => 'Bonsoir';

  @override
  String get continueLearning => 'Reprendre l\'apprentissage';

  @override
  String get categories => 'Catégories';

  @override
  String get featuredCourses => 'Cours à la une';

  @override
  String get latestCourses => 'Derniers cours';

  @override
  String notificationsUnread(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Notifications, $count non lues',
      one: 'Notifications, $count non lue',
    );
    return '$_temp0';
  }

  @override
  String get announcement => 'Annonce';

  @override
  String get searchForCourse => 'Rechercher un cours';

  @override
  String get welcomeBack => 'Bon retour,';

  @override
  String get whatToLearn => 'Que voulez-vous apprendre ?';

  @override
  String get forYou => 'Pour vous';

  @override
  String get newCourses => 'Nouveautés';

  @override
  String get learn => 'Apprendre';

  @override
  String get searchCourses => 'Rechercher des cours';

  @override
  String get newCoursesShowHere => 'Les nouveaux cours apparaîtront ici.';

  @override
  String get noCoursesYet => 'Aucun cours pour l\'instant';

  @override
  String courseCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count cours',
      one: '$count cours',
    );
    return '$_temp0';
  }

  @override
  String lessonCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count leçons',
      one: '$count leçon',
    );
    return '$_temp0';
  }

  @override
  String questionCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count questions',
      one: '$count question',
    );
    return '$_temp0';
  }

  @override
  String answerCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count réponses',
      one: '$count réponse',
    );
    return '$_temp0';
  }

  @override
  String ratingCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count notes',
      one: '$count note',
    );
    return '$_temp0';
  }

  @override
  String reviewCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count avis',
      one: '$count avis',
    );
    return '$_temp0';
  }

  @override
  String starCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count étoiles',
      one: '$count étoile',
    );
    return '$_temp0';
  }

  @override
  String get enrolled => 'Inscription validée';

  @override
  String ratedOutOf5(String rating) {
    return 'Note : $rating sur 5';
  }

  @override
  String continueCourseLabel(String title, int percent) {
    return 'Continuer $title, $percent % terminé';
  }

  @override
  String continueCourseNextLabel(String title, int percent, String next) {
    return 'Continuer $title, $percent % terminé, à suivre : $next';
  }

  @override
  String lessonsDone(int done, int total) {
    return '$done leçons sur $total';
  }

  @override
  String get continueAction => 'Continuer';

  @override
  String get sortPopular => 'Populaires';

  @override
  String get sortAtoZ => 'De A à Z';

  @override
  String get allCourses => 'Tous les cours';

  @override
  String get searchCoursesHint => 'Cours ou formateur';

  @override
  String get filtersAndSorting => 'Filtres et tri';

  @override
  String get paid => 'Payé';

  @override
  String removeFilter(String name) {
    return '$name  ×';
  }

  @override
  String get noCoursesFound => 'Aucun cours trouvé';

  @override
  String get noCoursesFoundFiltered =>
      'Essayez une autre recherche ou effacez les filtres.';

  @override
  String get noCoursesPublished =>
      'Les cours apparaîtront ici dès leur publication.';

  @override
  String get clearFilters => 'Effacer les filtres';

  @override
  String get loadMoreFailed => 'Échec du chargement. Réessayez';

  @override
  String get loadingMoreCourses => 'Chargement d\'autres cours';

  @override
  String get sortByTitle => 'Trier par';

  @override
  String get category => 'Catégorie';

  @override
  String get categoriesFailed => 'Impossible de charger les catégories.';

  @override
  String get showCourses => 'Voir les cours';

  @override
  String get enrollToOpen =>
      'Inscrivez-vous à ce cours pour ouvrir cet élément.';

  @override
  String get assignmentsOnWebsite =>
      'Les travaux à rendre et les cours en direct sont sur le site pour l\'instant.';

  @override
  String get enrolledMessage =>
      'Votre inscription est validée. Bon apprentissage !';

  @override
  String get checkout => 'Valider la commande';

  @override
  String get checkoutFailed => 'Impossible d\'ouvrir la page de paiement.';

  @override
  String get loadingCourse => 'Chargement du cours';

  @override
  String get overview => 'Aperçu';

  @override
  String get curriculum => 'Programme';

  @override
  String get reviews => 'Avis';

  @override
  String get questionsAndAnswers => 'Q/R';

  @override
  String get removeFromWishlist => 'Retirer des favoris';

  @override
  String get addToWishlist => 'Ajouter aux favoris';

  @override
  String get certificate => 'Certificat';

  @override
  String get instructor => 'Formateur';

  @override
  String get noDescription => 'Pas encore de description.';

  @override
  String get aboutInstructor => 'Le formateur';

  @override
  String get courseLearn => 'Ce que vous apprendrez';

  @override
  String get courseRequirements => 'Prérequis';

  @override
  String get courseAudience => 'À qui s\'adresse ce cours';

  @override
  String get courseIncludes => 'Ce cours comprend';

  @override
  String studentCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count étudiants',
      one: '$count étudiant',
    );
    return '$_temp0';
  }

  @override
  String get curriculumEmpty => 'Le programme apparaîtra ici.';

  @override
  String get loadingCurriculum => 'Chargement du programme';

  @override
  String get freePreviewLower => 'aperçu gratuit';

  @override
  String get lockedLower => 'verrouillé';

  @override
  String get completedLower => 'terminé';

  @override
  String get freePreview => 'Aperçu gratuit';

  @override
  String get enrollForFree => 'S\'inscrire gratuitement';

  @override
  String get enrollNow => 'S\'inscrire';

  @override
  String get coursePrice => 'Prix du cours';

  @override
  String get askQuestion => 'Poser une question';

  @override
  String get askQuestionHint => 'Quelle est votre question sur ce cours ?';

  @override
  String get sendQuestion => 'Envoyer la question';

  @override
  String get loadingQuestions => 'Chargement des questions';

  @override
  String get noQuestionsTitle => 'Aucune question pour l\'instant';

  @override
  String get noQuestionsMessage =>
      'Posez vos questions sur ce cours au formateur.';

  @override
  String get loadingEllipsis => 'Chargement…';

  @override
  String get showMoreQuestions => 'Plus de questions';

  @override
  String get noAnswersYet => 'Pas encore de réponse';

  @override
  String get writeReply => 'Écrire une réponse';

  @override
  String get sendReply => 'Envoyer la réponse';

  @override
  String get answerNotification =>
      'Vous recevrez une notification quand le formateur répondra.';

  @override
  String get loadingQuestion => 'Chargement de la question';

  @override
  String get writeReview => 'Donner un avis';

  @override
  String get editReview => 'Modifier votre avis';

  @override
  String get reviewHint =>
      'Qu\'avez-vous aimé ? Qu\'est-ce qui pourrait être amélioré ? (facultatif)';

  @override
  String get postReview => 'Publier l\'avis';

  @override
  String get chooseRating => 'Choisissez une note de 1 à 5 étoiles.';

  @override
  String get reviewPending =>
      'Merci ! Votre avis apparaîtra dès que l\'académie l\'aura approuvé.';

  @override
  String get reviewThanks => 'Merci pour votre avis !';

  @override
  String get loadingReviews => 'Chargement des avis';

  @override
  String get noReviewsBeFirst =>
      'Aucun avis pour l\'instant. Donnez le vôtre en premier.';

  @override
  String get noReviews => 'Aucun avis pour le moment.';

  @override
  String get showMoreReviews => 'Plus d\'avis';

  @override
  String starsCount(int stars, int count) {
    return '$stars étoiles : $count';
  }

  @override
  String get reviewAwaitingApproval =>
      'En attente de l\'approbation de l\'académie.';

  @override
  String personYou(String name) {
    return '$name (vous)';
  }

  @override
  String ratingOutOf5(String rating) {
    return '$rating sur 5';
  }

  @override
  String get inProgress => 'En cours';

  @override
  String get completed => 'Terminé';

  @override
  String get noCoursesInProgress => 'Aucun cours en cours';

  @override
  String get noCompletedCourses => 'Aucun cours terminé';

  @override
  String get noCoursesInProgressMessage =>
      'Les cours auxquels vous vous inscrivez apparaîtront ici.';

  @override
  String get noCompletedCoursesMessage => 'Terminez un cours pour le voir ici.';

  @override
  String get browseCourses => 'Parcourir les cours';

  @override
  String courseProgressLabel(String title, int percent) {
    return '$title, $percent % terminé';
  }

  @override
  String courseProgressNextLabel(String title, int percent, String next) {
    return '$title, $percent % terminé, à suivre : $next';
  }

  @override
  String nextItem(String title) {
    return 'Suivant : $title';
  }

  @override
  String get wishlistEmptyTitle => 'Vous n\'avez pas encore de favoris';

  @override
  String get wishlistEmptyMessage =>
      'Touchez le cœur d\'un produit pour le garder ici.';

  @override
  String get courseComplete => 'Cours terminé. Bravo !';

  @override
  String lessonComplete(int percent) {
    return 'Leçon terminée · $percent % du cours effectué';
  }

  @override
  String get keepWatching => 'Continuer la vidéo';

  @override
  String get watchMore =>
      'Regardez davantage la vidéo avant de marquer la leçon comme terminée.';

  @override
  String watchAtLeast(int percent) {
    return 'Regardez au moins $percent % de la vidéo avant de marquer la leçon comme terminée.';
  }

  @override
  String get ok => 'OK';

  @override
  String get loadingLesson => 'Chargement de la leçon';

  @override
  String get lessonLocked => 'Cette leçon est verrouillée';

  @override
  String get lessonLockedEnroll =>
      'Inscrivez-vous au cours pour ouvrir cette leçon.';

  @override
  String get lessonLockedSignIn => 'Connectez-vous pour ouvrir cette leçon.';

  @override
  String lessonPosition(int index, int total) {
    return 'Leçon $index sur $total';
  }

  @override
  String get lesson => 'Leçon';

  @override
  String get lessons => 'Leçons';

  @override
  String get notes => 'Notes';

  @override
  String get attachments => 'Pièces jointes';

  @override
  String get noAttachments => 'Cette leçon n\'a pas de pièces jointes.';

  @override
  String get previousLesson => 'Leçon précédente';

  @override
  String get signInToTrack => 'Connectez-vous pour suivre vos progrès';

  @override
  String get markComplete => 'Marquer terminée';

  @override
  String get nextLesson => 'Leçon suivante';

  @override
  String get playingNow => 'en cours de lecture';

  @override
  String sizeBytes(int size) {
    return '$size o';
  }

  @override
  String sizeKilobytes(String size) {
    return '$size Ko';
  }

  @override
  String sizeMegabytes(String size) {
    return '$size Mo';
  }

  @override
  String get videoFailed => 'Impossible de lire la vidéo.';

  @override
  String get loadingVideo => 'Chargement de la vidéo';

  @override
  String get screenRecording =>
      'L\'enregistrement d\'écran est activé. Arrêtez-le pour continuer à regarder.';

  @override
  String get videoUnavailable => 'Cette vidéo n\'est pas disponible.';

  @override
  String get pause => 'Pause';

  @override
  String get play => 'Lire';

  @override
  String get playAgain => 'Revoir';

  @override
  String positionOf(String position, String duration) {
    return '$position sur $duration';
  }

  @override
  String playbackSpeedIs(String speed) {
    return 'Vitesse de lecture $speed';
  }

  @override
  String get exitFullScreen => 'Quitter le plein écran';

  @override
  String get fullScreen => 'Plein écran';

  @override
  String get back10Seconds => 'Reculer de 10 secondes';

  @override
  String get forward10Seconds => 'Avancer de 10 secondes';

  @override
  String get captionsTurnOn => 'Activer les sous-titres';

  @override
  String get captionsTurnOff => 'Désactiver les sous-titres';

  @override
  String get videoQuality => 'Qualité vidéo';

  @override
  String get loadingEmbed => 'Chargement du contenu intégré';

  @override
  String embedFrom(String host) {
    return 'Contenu intégré de $host';
  }

  @override
  String get openFullScreen => 'Ouvrir en plein écran';

  @override
  String get interactive => 'Interactif';

  @override
  String get embeddedContent => 'Contenu intégré';

  @override
  String get opensFullScreen => 'Ce contenu s\'ouvre en plein écran.';

  @override
  String get open => 'Ouvrir';

  @override
  String get rotateScreen => 'Pivoter l\'écran';

  @override
  String get code => 'code';

  @override
  String codeIn(String language) {
    return 'Code en $language';
  }

  @override
  String get copyCode => 'Copier le code';

  @override
  String get codeCopied => 'Code copié';

  @override
  String get copy => 'Copier';

  @override
  String get answerTrue => 'Vrai';

  @override
  String get answerFalse => 'Faux';

  @override
  String get submitQuizTitle => 'Envoyer le quiz ?';

  @override
  String unansweredQuestions(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count questions sont encore sans réponse.',
      one: '$count question est encore sans réponse.',
    );
    return '$_temp0';
  }

  @override
  String get submit => 'Envoyer';

  @override
  String get timeUp => 'Temps écoulé. Vos réponses ont été envoyées.';

  @override
  String get leaveQuizTitle => 'Quitter le quiz ?';

  @override
  String get leaveQuizMessage => 'Vos réponses ne seront pas envoyées.';

  @override
  String get leave => 'Quitter';

  @override
  String get closeQuiz => 'Fermer le quiz';

  @override
  String get loadingQuiz => 'Chargement du quiz';

  @override
  String timeLeft(String time) {
    return 'Temps restant $time';
  }

  @override
  String get quizNoQuestions => 'Ce quiz n\'a pas encore de questions';

  @override
  String questionPosition(int index, int total) {
    return 'Question $index sur $total';
  }

  @override
  String get previous => 'Précédent';

  @override
  String get submitQuiz => 'Envoyer le quiz';

  @override
  String get nextQuestion => 'Question suivante';

  @override
  String timeLimit(String duration) {
    return 'Durée limitée à $duration';
  }

  @override
  String passMark(int percent) {
    return 'Seuil de réussite $percent %';
  }

  @override
  String get unlimitedAttempts => 'Essais illimités';

  @override
  String attemptsUsed(int used, int allowed) {
    return 'Tentatives utilisées : $used sur $allowed';
  }

  @override
  String get lastResult => 'Dernier résultat';

  @override
  String get startQuiz => 'Commencer le quiz';

  @override
  String get startNewAttempt => 'Nouvel essai';

  @override
  String get noAttemptsLeft =>
      'Vous avez utilisé tous vos essais pour ce quiz.';

  @override
  String get youPassed => 'Quiz réussi';

  @override
  String get notPassedThisTime => 'Pas réussi cette fois';

  @override
  String get submittedForReview => 'Envoyé pour correction';

  @override
  String yourScore(String score) {
    return 'Votre score : $score %';
  }

  @override
  String passMarkColon(int percent) {
    return 'Seuil de réussite : $percent %';
  }

  @override
  String get instructorWillReview => 'Votre formateur corrigera vos réponses.';

  @override
  String get backToCourse => 'Retour au cours';

  @override
  String get questionNotSupported =>
      'Cette question ne peut pas s\'afficher dans l\'application.';

  @override
  String get answerBelow =>
      'Répondez ci-dessous. Votre réponse est enregistrée quand vous passez à la suite.';

  @override
  String get chooseAll => 'Choisissez toutes les bonnes réponses';

  @override
  String get chooseOne => 'Choisissez une réponse';

  @override
  String get quiz => 'Quiz';

  @override
  String get noDeliveryDays =>
      'Aucun jour de livraison n\'est disponible pour le moment.';

  @override
  String get deliveryDate => 'Date de livraison';

  @override
  String get deliveryDateOptional => 'Date de livraison (facultatif)';

  @override
  String get emptyCartTitle => 'Vider votre panier ?';

  @override
  String get emptyCartMessage =>
      'Tous les articles de votre panier seront retirés.';

  @override
  String get emptyCart => 'Vider le panier';

  @override
  String get orderPlaced => 'Merci ! Votre commande a bien été passée.';

  @override
  String get shopClosedTitle => 'La boutique est fermée pour le moment';

  @override
  String get tryLater => 'Réessayez plus tard.';

  @override
  String get cartEmptyTitle => 'Votre panier est vide';

  @override
  String get cartEmptyMessage =>
      'Les produits que vous ajoutez s\'affichent ici.';

  @override
  String get startShopping => 'Découvrir la boutique';

  @override
  String get choose => 'Choisir';

  @override
  String get giftMessage => 'Message cadeau (facultatif)';

  @override
  String get giftMessageHint => 'Nous l\'ajouterons à votre commande.';

  @override
  String get subtotal => 'Sous-total';

  @override
  String get deliveryAndTaxes =>
      'La livraison et les taxes sont ajoutées au moment du paiement.';

  @override
  String get fixCartItems =>
      'Modifiez ou retirez les articles signalés ci-dessus pour continuer.';

  @override
  String get chooseDeliveryDate =>
      'Choisissez une date de livraison pour continuer.';

  @override
  String removeItem(String name) {
    return 'Retirer $name';
  }

  @override
  String get customerReviewsShowHere =>
      'Les avis des clients s\'affichent ici.';

  @override
  String get loadingProduct => 'Chargement du produit';

  @override
  String get addedToCart => 'Ajouté au panier';

  @override
  String get cartFull => 'Votre panier est plein.';

  @override
  String get viewCart => 'Voir le panier';

  @override
  String cartWithItems(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Panier, $count articles',
      one: 'Panier, $count article',
    );
    return '$_temp0';
  }

  @override
  String get youMayAlsoLike => 'Vous aimerez aussi';

  @override
  String get addToCart => 'Ajouter au panier';

  @override
  String chooseOptions(String options) {
    return 'Choisir : $options';
  }

  @override
  String get notAvailableInOptions => 'Indisponible avec ces options';

  @override
  String get outOfStock => 'En rupture de stock';

  @override
  String get notSoldInApp => 'Cet article n\'est pas vendu dans l\'appli.';

  @override
  String get orderingNotOpen =>
      'La commande dans l\'appli n\'est pas encore ouverte.';

  @override
  String get optionsLower => 'options';

  @override
  String get listAnd => ' et ';

  @override
  String get productPhoto => 'Photo du produit';

  @override
  String productPhotoOf(int index, int total) {
    return 'Photo du produit $index sur $total';
  }

  @override
  String get quantity => 'Quantité';

  @override
  String get sortBestSelling => 'Meilleures ventes';

  @override
  String get sortTopRated => 'Mieux notés';

  @override
  String get sortName => 'Nom';

  @override
  String get searchProducts => 'Rechercher des produits';

  @override
  String get onSale => 'En promo';

  @override
  String get loadingProducts => 'Chargement des produits';

  @override
  String get noProductsTitle => 'Aucun produit trouvé';

  @override
  String get noProductsMessage => 'Essayez une autre recherche ou catégorie.';

  @override
  String get loadingMoreProducts => 'Chargement d\'autres produits';

  @override
  String get loadingShop => 'Chargement de la boutique';

  @override
  String get shopGettingReady => 'La boutique se prépare';

  @override
  String get newProductsSoon => 'De nouveaux produits arrivent bientôt.';

  @override
  String get newArrivals => 'Nouveautés';

  @override
  String get bestSellers => 'Meilleures ventes';

  @override
  String get offer => 'Offre';

  @override
  String wasPrice(String price) {
    return 'au lieu de $price';
  }

  @override
  String get inStock => 'En stock';

  @override
  String get onBackorder => 'Disponible sur commande';

  @override
  String get onSaleLower => 'en promo';

  @override
  String get outOfStockLower => 'en rupture de stock';

  @override
  String get sale => 'Promo';

  @override
  String get fewer => 'Moins';

  @override
  String quantityIs(int quantity) {
    return 'Quantité $quantity';
  }

  @override
  String get more => 'Plus';

  @override
  String get loadingAppointments => 'Chargement des rendez-vous';

  @override
  String get noUpcomingAppointments => 'Aucun rendez-vous à venir';

  @override
  String get noUpcomingAppointmentsMessage =>
      'Réservez un créneau et il s\'affichera ici.';

  @override
  String get bookAppointment => 'Prendre rendez-vous';

  @override
  String get noPastAppointments => 'Aucun rendez-vous passé';

  @override
  String get upcoming => 'À venir';

  @override
  String get past => 'Passés';

  @override
  String get cancelAppointmentTitle => 'Annuler ce rendez-vous ?';

  @override
  String get cancelAppointment => 'Annuler le rendez-vous';

  @override
  String get appointmentCancelled => 'Votre rendez-vous est annulé.';

  @override
  String get appointment => 'Rendez-vous';

  @override
  String get loadingAppointment => 'Chargement du rendez-vous';

  @override
  String get cancelling => 'Annulation';

  @override
  String withStaff(String name) {
    return 'Avec $name';
  }

  @override
  String withStaffLower(String name) {
    return 'avec $name';
  }

  @override
  String get contactToChange => 'Pour modifier ou annuler, contactez-nous.';

  @override
  String get tooLateToCancel =>
      'Il est trop tard pour annuler dans l\'application. Pour modifier, contactez-nous.';

  @override
  String cancelUpTo(String duration) {
    return 'Annulation possible jusqu\'à $duration avant le début.';
  }

  @override
  String get gettingReady => 'Préparation';

  @override
  String get servicesSoon =>
      'Les prestations à réserver apparaîtront bientôt ici.';

  @override
  String get nextAppointment => 'Votre prochain rendez-vous';

  @override
  String get services => 'Services';

  @override
  String get ourTeam => 'Notre équipe';

  @override
  String get loadingService => 'Chargement de la prestation';

  @override
  String get appointmentBooked => 'Votre rendez-vous est réservé.';

  @override
  String get slotTaken =>
      'Cet horaire vient d\'être pris. Choisissez-en un autre.';

  @override
  String get withTitle => 'Avec';

  @override
  String get chooseTime => 'Choisir une heure';

  @override
  String get findingTimes => 'Recherche des créneaux libres';

  @override
  String bookSlot(String time) {
    return 'Réserver $time';
  }

  @override
  String dayAtTime(String day, String time) {
    return '$day à $time';
  }

  @override
  String get noTimesThisWeek => 'Aucun créneau cette semaine';

  @override
  String get tryAnotherWeek =>
      'Essayez une autre semaine, ou toute personne disponible.';

  @override
  String get nextWeek => 'Semaine suivante';

  @override
  String get previousWeek => 'Semaine précédente';

  @override
  String get noTimesThisDay => 'Aucun créneau libre ce jour-là.';

  @override
  String timesIn(String zone) {
    return 'Heures affichées : fuseau $zone.';
  }

  @override
  String get anyone => 'Peu importe';

  @override
  String freeTimeCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count créneaux libres',
      one: '$count créneau libre',
    );
    return '$_temp0';
  }

  @override
  String get noFreeTimes => 'aucun créneau libre';

  @override
  String get confirmYourBooking => 'Confirmez votre réservation';

  @override
  String get anyoneAvailable => 'Toute personne disponible';

  @override
  String get noteForBusiness => 'Note pour l\'établissement (facultatif)';

  @override
  String get confirmBooking => 'Confirmer le rendez-vous';

  @override
  String get loadingServices => 'Chargement des prestations';

  @override
  String get noServicesYet => 'Aucune prestation pour l\'instant';

  @override
  String get noMatches => 'Aucun résultat';

  @override
  String get servicesShowHere => 'Les prestations à réserver apparaîtront ici.';

  @override
  String get tryAnotherWord => 'Essayez un autre mot.';

  @override
  String get searchServices => 'Rechercher des prestations';

  @override
  String get previewTitle => 'Aperçu de l\'appli';

  @override
  String get previewInstalledAppOnly =>
      'Disponible dans l\'application installée';

  @override
  String get previewWebPageNote =>
      'Les pages web, comme les vidéos intégrées et les pages de paiement, s\'ouvrent dans l\'application installée.';

  @override
  String get previewOpenInNewTab => 'Ouvrir dans un nouvel onglet';

  @override
  String get previewCheckoutNote =>
      'La commande et le paiement fonctionnent dans l\'application installée. L\'aperçu n\'encaisse jamais de paiement.';

  @override
  String get previewSignInNote =>
      'Ceci est un aperçu. Connectez-vous avec le numéro de test de votre appli destiné à la validation sur les stores et son code. L\'aperçu n\'envoie jamais de code de connexion.';

  @override
  String get previewSignInUnavailable =>
      'La connexion fonctionne dans l\'application installée. Le serveur de votre appli ne permet pas encore de se connecter depuis l\'aperçu.';

  @override
  String get previewNoLink =>
      'Ouvrez l\'aperçu depuis votre tableau de bord Yallapp.';

  @override
  String get previewExpired =>
      'Ce lien d\'aperçu a expiré. Rouvrez l\'aperçu depuis votre tableau de bord Yallapp.';

  @override
  String get previewInvalid =>
      'Ce lien d\'aperçu n\'est pas valide. Ouvrez l\'aperçu depuis votre tableau de bord Yallapp.';

  @override
  String get previewUnreachable =>
      'Impossible de charger l\'aperçu. Vérifiez votre connexion et réessayez.';

  @override
  String get previewNoContent =>
      'Choisissez la source du contenu de votre appli à l\'étape Site web de la configuration, puis rechargez l\'aperçu.';

  @override
  String get previewNoPlugin =>
      'Installez l\'extension Yallapp sur votre site WordPress et activez-y votre clé de licence (Yallapp dans le menu WordPress), puis rechargez l\'aperçu.';

  @override
  String get previewBeingSetUp =>
      'Notre équipe configure votre site WordPress. L\'aperçu affichera le contenu de votre appli dès qu\'il sera prêt.';

  @override
  String previewApiBlocked(String origin) {
    return 'L\'aperçu n\'a pas pu accéder au contenu de votre appli. Si votre site ou votre API bloque les requêtes venant d\'autres adresses, autorisez $origin. Le guide « Connect your own API » de la documentation Yallapp explique comment faire.';
  }

  @override
  String get wordingBusiness => 'Établissement';

  @override
  String get wordingCustomer => 'Client';

  @override
  String get wordingClinic => 'Clinique';

  @override
  String get wordingPatient => 'Patient';

  @override
  String get clinicDoctor => 'Médecin';

  @override
  String get clinicOurDoctors => 'Nos médecins';

  @override
  String get clinicVisits => 'Consultations';

  @override
  String get clinicVisit => 'Consultation';

  @override
  String get clinicBookVisit => 'Prendre rendez-vous';

  @override
  String get clinicNextVisit => 'Votre prochaine consultation';

  @override
  String get clinicNoUpcomingVisits => 'Aucune consultation à venir';

  @override
  String get clinicNoUpcomingVisitsMessage =>
      'Réservez une consultation et elle s\'affichera ici.';

  @override
  String get clinicNoPastVisits => 'Aucune consultation passée';

  @override
  String get clinicLoadingVisits => 'Chargement des consultations';

  @override
  String get clinicLoadingVisit => 'Chargement de la consultation';

  @override
  String get clinicCancelVisit => 'Annuler la consultation';

  @override
  String get clinicCancelVisitTitle => 'Annuler cette consultation ?';

  @override
  String get clinicVisitCancelled => 'Votre consultation est annulée.';

  @override
  String get clinicVisitBooked => 'Votre consultation est réservée.';

  @override
  String get clinicAnyDoctor => 'N\'importe quel médecin';

  @override
  String get clinicAnyDoctorAvailable => 'Tout médecin disponible';

  @override
  String get clinicNoteForClinic => 'Note pour la clinique (facultatif)';

  @override
  String get clinicConfirmVisit => 'Confirmez votre consultation';

  @override
  String get intakeTitle => 'Quelques questions';

  @override
  String intakeIntro(String business) {
    return 'Répondez avant de réserver. Seuls vous et $business voyez vos réponses.';
  }

  @override
  String get intakeOptional => 'Facultatif';

  @override
  String get intakeRequired => 'Répondez à cette question.';

  @override
  String get intakeChooseOne => 'Choisissez une option.';

  @override
  String intakeTooLong(int max) {
    return '$max caractères au maximum.';
  }

  @override
  String get intakeChooseDate => 'Choisir une date';

  @override
  String get yourAnswers => 'Vos réponses';

  @override
  String answersPrivate(String business) {
    return 'Seuls vous et $business voyez ces réponses.';
  }

  @override
  String get staffSpecialties => 'Spécialités';

  @override
  String get staffLanguages => 'Langues';

  @override
  String staffAbout(String name) {
    return 'À propos de $name';
  }

  @override
  String get staffViewProfile => 'Voir le profil';

  @override
  String get tabLatest => 'Récents';

  @override
  String get tabSaved => 'Enregistrés';

  @override
  String get newsTopStories => 'À la une';

  @override
  String get newsLatest => 'Récents';

  @override
  String get newsAll => 'Tout';

  @override
  String get newsSearchHint => 'Rechercher des articles';

  @override
  String get loadingArticles => 'Chargement des articles';

  @override
  String get noArticlesTitle => 'Aucun article pour l\'instant';

  @override
  String get noArticlesMessage => 'Les nouveaux articles apparaîtront ici.';

  @override
  String get noArticlesFoundTitle => 'Aucun article trouvé';

  @override
  String get noArticlesFoundMessage =>
      'Essayez d\'autres mots ou une autre rubrique.';

  @override
  String get noSavedTitle => 'Aucun article enregistré';

  @override
  String get noSavedMessage =>
      'Touchez le signet d\'un article pour le garder ici et le lire plus tard, même sans connexion.';

  @override
  String get browseArticles => 'Voir les articles';

  @override
  String get articleSave => 'Enregistrer l\'article';

  @override
  String get articleUnsave => 'Retirer des enregistrés';

  @override
  String get articleSavedMessage =>
      'Enregistré. Retrouvez-le dans Enregistrés.';

  @override
  String get articleShare => 'Partager';

  @override
  String articleBy(String author) {
    return 'Par $author';
  }

  @override
  String get articleOpenOnSite => 'Lire sur le site web';

  @override
  String get linkBlocked =>
      'Ce lien s\'ouvre hors de l\'appli, il est donc bloqué.';

  @override
  String get notifyBreakingNews => 'Infos de dernière minute';

  @override
  String get wordingRestaurant => 'Restaurant';

  @override
  String get menuTitle => 'Menu';

  @override
  String get menuSearch => 'Rechercher dans le menu';

  @override
  String get menuBrowse => 'Voir le menu';

  @override
  String get menuEmptyTitle => 'Aucun plat pour le moment';

  @override
  String get menuEmptyMessage => 'Le menu sera bientôt disponible.';

  @override
  String get menuLoading => 'Chargement du menu';

  @override
  String get menuMore => 'Plus';

  @override
  String get optionsRequired => 'Obligatoire';

  @override
  String get optionsOptional => 'Facultatif';

  @override
  String get optionsChooseOne => 'Choisissez-en 1';

  @override
  String optionsChooseUpTo(int count) {
    return 'Choisissez-en jusqu\'à $count';
  }

  @override
  String optionsChooseAtLeast(int count) {
    return 'Choisissez-en au moins $count';
  }

  @override
  String optionsAddToCart(String price) {
    return 'Ajouter au panier · $price';
  }

  @override
  String optionsMissing(String group) {
    return 'À choisir : $group';
  }

  @override
  String get optionsPriceNote => 'Le prix final est confirmé dans le panier.';

  @override
  String get fulfilmentHow => 'Retrait ou livraison';

  @override
  String get fulfilmentPickup => 'Retrait';

  @override
  String get fulfilmentDelivery => 'Livraison';

  @override
  String fulfilmentPickupAt(String address) {
    return 'Retrait : $address';
  }

  @override
  String get deliveryAddress => 'Adresse de livraison';

  @override
  String get deliveryAddressHint => 'Rue, immeuble et appartement';

  @override
  String get deliveryDistrict => 'Quartier';

  @override
  String get deliveryNotes => 'Note pour le livreur (facultatif)';

  @override
  String get deliveryFee => 'Frais de livraison';

  @override
  String deliveryMinimum(String amount) {
    return 'La commande minimum pour la livraison est de $amount.';
  }

  @override
  String get deliveryEnterAddress => 'Saisissez votre adresse de livraison.';

  @override
  String get orderTimeTitle => 'Quand';

  @override
  String get orderAsap => 'Dès que possible';

  @override
  String orderReadyIn(int minutes) {
    return 'Prête dans environ $minutes min';
  }

  @override
  String get orderLater => 'Programmer pour plus tard';

  @override
  String get orderChooseTime => 'Choisir une heure';

  @override
  String orderToday(String time) {
    return 'Aujourd\'hui $time';
  }

  @override
  String orderTomorrow(String time) {
    return 'Demain $time';
  }

  @override
  String closedNowOpensAt(String time) {
    return 'Fermé pour le moment — ouvre à $time';
  }

  @override
  String get closedNow => 'Fermé pour le moment';

  @override
  String get closedOrderLater => 'Vous pouvez commander pour plus tard.';

  @override
  String get closedComeBack => 'Commandez pendant nos heures d\'ouverture.';

  @override
  String get fulfilmentReceived => 'Reçue';

  @override
  String get fulfilmentPreparing => 'En préparation';

  @override
  String get fulfilmentReady => 'Prête';

  @override
  String get fulfilmentReadyPickup => 'Prête à être retirée';

  @override
  String get fulfilmentOutForDelivery => 'En cours de livraison';

  @override
  String get fulfilmentCompleted => 'Terminée';

  @override
  String get fulfilmentCancelled => 'Annulée';

  @override
  String get orderCancelledMessage =>
      'Cette commande a été annulée. Contactez-nous si vous avez des questions.';

  @override
  String get orderPickupAsap => 'Retrait dès que possible';

  @override
  String get orderDeliveryAsap => 'Livraison dès que possible';

  @override
  String orderPickupAt(String time) {
    return 'Retrait à $time';
  }

  @override
  String orderDeliveryAt(String time) {
    return 'Livraison à $time';
  }

  @override
  String get orderUpdatesNote =>
      'Nous vous enverrons une notification à chaque étape.';

  @override
  String get orderYourOrder => 'Votre commande';

  @override
  String get orderTotal => 'Total';

  @override
  String get loadingOrder => 'Chargement de votre commande';

  @override
  String get wordingGym => 'Salle de sport';

  @override
  String get wordingMember => 'Membre';

  @override
  String get fitnessCoach => 'Coach';

  @override
  String get fitnessOurCoaches => 'Nos coachs';

  @override
  String get fitnessAnyCoach => 'N\'importe quel coach';

  @override
  String get fitnessAnyCoachAvailable => 'Tout coach disponible';

  @override
  String get classesTitle => 'Cours';

  @override
  String get classesLoading => 'Chargement des cours';

  @override
  String get classesNone => 'Aucun cours ce jour-là';

  @override
  String get classesNoneMessage =>
      'Choisissez un autre jour pour voir ses cours.';

  @override
  String get classesNextClass => 'Voir le prochain cours';

  @override
  String get classesNoTimetable => 'Aucun cours pour l\'instant';

  @override
  String classesNoTimetableMessage(String business) {
    return '$business n\'a pas encore ajouté ses cours à l\'application.';
  }

  @override
  String classSpotsLeft(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count places restantes',
      one: '$count place restante',
    );
    return '$_temp0';
  }

  @override
  String get classFull => 'Complet';

  @override
  String get classCancelledLabel => 'Annulé';

  @override
  String get classBookedLabel => 'Place réservée';

  @override
  String get classBook => 'Réserver';

  @override
  String get classCancel => 'Annuler';

  @override
  String classBookName(String name) {
    return 'Réserver $name';
  }

  @override
  String classCancelName(String name) {
    return 'Annuler votre place pour $name';
  }

  @override
  String get classCancelTitle => 'Libérer votre place ?';

  @override
  String classCancelMessage(String name, String when) {
    return '$name, $when. Quelqu\'un d\'autre pourra prendre votre place.';
  }

  @override
  String get classKeepSpot => 'Garder ma place';

  @override
  String classBooked(String name) {
    return 'Votre place pour $name est réservée.';
  }

  @override
  String get classSpotCancelled => 'Votre place est de nouveau libre.';

  @override
  String classWith(String name) {
    return 'avec $name';
  }

  @override
  String get classSignInToBook => 'Connectez-vous pour réserver une place.';

  @override
  String get membershipTitle => 'Abonnement';

  @override
  String get membershipLoading => 'Chargement de votre abonnement';

  @override
  String get membershipMine => 'Mon abonnement';

  @override
  String get membershipNone => 'Pas encore d\'abonnement';

  @override
  String get membershipNoneMessage =>
      'Choisissez une formule pour réserver des cours.';

  @override
  String get membershipSignIn =>
      'Connectez-vous pour voir votre abonnement et acheter une formule.';

  @override
  String get membershipUnlimited => 'Cours illimités';

  @override
  String membershipClassesLeft(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count cours restants',
      one: '$count cours restant',
    );
    return '$_temp0';
  }

  @override
  String membershipClasses(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count cours',
      one: '$count cours',
    );
    return '$_temp0';
  }

  @override
  String membershipUntil(String date) {
    return 'Jusqu\'au $date';
  }

  @override
  String get membershipNoEnd => 'Sans date de fin';

  @override
  String get membershipEnded => 'Terminé';

  @override
  String get membershipCancelled => 'Annulé';

  @override
  String get membershipActive => 'Actif';

  @override
  String get membershipPlans => 'Formules';

  @override
  String get membershipNoPlans =>
      'Les formules ne sont pas en vente dans l\'application pour l\'instant. Demandez-nous sur place.';

  @override
  String get membershipBuy => 'Acheter';

  @override
  String membershipBuyName(String name) {
    return 'Acheter $name';
  }

  @override
  String get membershipPerMonth => 'par mois';

  @override
  String get membershipPerQuarter => 'tous les 3 mois';

  @override
  String get membershipPerYear => 'par an';

  @override
  String get membershipPack => 'carnet de cours';

  @override
  String get membershipBought => 'Votre abonnement est actif.';

  @override
  String get membershipSeePlans => 'Voir les formules';

  @override
  String get classGiveBack => 'Libérer ma place';

  @override
  String get tabEvents => 'Événements';

  @override
  String get tabTickets => 'Mes billets';

  @override
  String get eventsSearchHint => 'Rechercher des événements';

  @override
  String get eventsAll => 'Tout';

  @override
  String get eventsListView => 'Liste';

  @override
  String get eventsCalendarView => 'Calendrier';

  @override
  String get loadingEvents => 'Chargement des événements';

  @override
  String get noEventsTitle => 'Rien de prévu pour l\'instant';

  @override
  String get noEventsMessage => 'Les nouveaux événements apparaîtront ici.';

  @override
  String get noEventsFoundTitle => 'Aucun événement trouvé';

  @override
  String get noEventsFoundMessage =>
      'Essayez d\'autres mots ou une autre catégorie.';

  @override
  String get noEventsOnDay => 'Rien de prévu ce jour-là.';

  @override
  String get eventsPreviousMonth => 'Mois précédent';

  @override
  String get eventsNextMonth => 'Mois suivant';

  @override
  String eventsOnDay(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count événements',
      one: '$count événement',
    );
    return '$_temp0';
  }

  @override
  String get eventOnline => 'En ligne';

  @override
  String get eventSoldOut => 'Complet';

  @override
  String get eventCancelledBadge => 'Annulé';

  @override
  String get eventEndedBadge => 'Terminé';

  @override
  String eventSpotsLeft(int count) {
    return 'Reste : $count';
  }

  @override
  String get eventCancelledMessage => 'Cet événement est annulé.';

  @override
  String get eventEndedMessage => 'Cet événement est terminé.';

  @override
  String get eventAddToCalendar => 'Ajouter à l\'agenda';

  @override
  String get eventShare => 'Partager';

  @override
  String get eventJoinOnline => 'Rejoindre en ligne';

  @override
  String get eventOnlineNote => 'Le lien pour participer est sur votre billet.';

  @override
  String eventOrganiser(String name) {
    return 'Par $name';
  }

  @override
  String get eventTicketsTitle => 'Billets';

  @override
  String get eventNoTickets => 'Les billets ne sont pas encore en vente.';

  @override
  String get eventGetTickets => 'Obtenir des billets';

  @override
  String get eventBuyTickets => 'Acheter des billets';

  @override
  String get eventSalesEnded => 'Ventes closes';

  @override
  String eventSalesEnd(String date) {
    return 'Fin des ventes $date';
  }

  @override
  String get eventNotInApp => 'Non vendu dans l\'application';

  @override
  String eventYourTickets(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Vous avez $count billets',
      one: 'Vous avez $count billet',
    );
    return '$_temp0';
  }

  @override
  String get eventSeeTickets => 'Voir mes billets';

  @override
  String get eventSeeEvent => 'Voir l\'événement';

  @override
  String get ticketsHowMany => 'Nombre de billets';

  @override
  String get ticketsNamesTitle => 'Nom sur chaque billet';

  @override
  String ticketNameLabel(int number) {
    return 'Billet $number';
  }

  @override
  String ticketsGetFree(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Obtenir $count billets gratuits',
      one: 'Obtenir $count billet gratuit',
    );
    return '$_temp0';
  }

  @override
  String get ticketsContinueToPayment => 'Passer au paiement';

  @override
  String get ticketsIssuedMessage =>
      'C\'est fait. Vos billets sont dans Mes billets.';

  @override
  String get ticketsPaidMessage =>
      'Paiement reçu. Vos billets sont dans Mes billets.';

  @override
  String get ticketsSignInTitle => 'Vos billets sont ici';

  @override
  String get ticketsSignInMessage =>
      'Connectez-vous pour voir vos billets et les présenter à l\'entrée.';

  @override
  String get noTicketsTitle => 'Aucun billet pour l\'instant';

  @override
  String get noTicketsMessage =>
      'Vos billets apparaissent ici, avec un code QR pour l\'entrée.';

  @override
  String get browseEvents => 'Voir les événements';

  @override
  String get ticketsOfflineNote =>
      'Vous êtes hors connexion : voici les billets enregistrés sur ce téléphone.';

  @override
  String get ticketStatusValid => 'Valide';

  @override
  String get ticketStatusUsed => 'Utilisé';

  @override
  String get ticketStatusCancelled => 'Annulé';

  @override
  String get ticketStatusRefunded => 'Remboursé';

  @override
  String refundedAmount(String amount) {
    return 'Remboursé : $amount';
  }

  @override
  String ticketUsedAt(String time) {
    return 'Entrée validée $time';
  }

  @override
  String get ticketShowAtDoor => 'Présentez ce code à l\'entrée';

  @override
  String get ticketCancel => 'Annuler le billet';

  @override
  String get ticketCancelTitle => 'Annuler ce billet ?';

  @override
  String get ticketCancelMessage =>
      'Votre place sera remise en vente. Cette action est irréversible.';

  @override
  String get ticketCancelledMessage => 'Billet annulé.';

  @override
  String ticketQrLabel(String name) {
    return 'Code QR du billet de $name';
  }

  @override
  String get tabCampaigns => 'Collectes';

  @override
  String get tabMyDonations => 'Mes dons';

  @override
  String get loadingCampaigns => 'Chargement des collectes';

  @override
  String get noCampaignsTitle => 'Aucune collecte pour l\'instant';

  @override
  String get noCampaignsMessage => 'Les collectes apparaîtront ici.';

  @override
  String campaignRaisedOf(String raised, String goal) {
    return '$raised sur $goal';
  }

  @override
  String campaignRaised(String raised) {
    return '$raised collectés';
  }

  @override
  String campaignDonors(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count donateurs',
      one: '$count donateur',
      zero: 'Aucun donateur pour l\'instant',
    );
    return '$_temp0';
  }

  @override
  String get campaignGoalReached => 'Objectif atteint';

  @override
  String get campaignEnded => 'Terminée';

  @override
  String campaignEndsOn(String date) {
    return 'Fin le $date';
  }

  @override
  String get donateTitle => 'Faire un don';

  @override
  String get donateChooseAmount => 'Choisissez un montant';

  @override
  String get donateOtherAmount => 'Autre montant';

  @override
  String donateMinimum(String amount) {
    return 'Le don minimum est de $amount.';
  }

  @override
  String get donateAmountInvalid => 'Saisissez un montant, par exemple 250.';

  @override
  String get donateChooseOne => 'Choisissez l\'un des montants.';

  @override
  String get donateOnce => 'Une fois';

  @override
  String get donateMonthly => 'Mensuel';

  @override
  String get donateAnonymous => 'Donner anonymement';

  @override
  String get donateAnonymousHint =>
      'Votre nom n\'apparaîtra pas sur la collecte.';

  @override
  String get donateMessage => 'Message (facultatif)';

  @override
  String get donateMessageHint => 'Quelques mots affichés avec votre don';

  @override
  String donateButton(String amount) {
    return 'Donner $amount';
  }

  @override
  String get donateOnWebsite => 'Donner sur notre site';

  @override
  String get donateOnWebsiteNote =>
      'Le don se fait sur notre site, dans votre navigateur. Revenez dans l\'application une fois terminé.';

  @override
  String get donateClosed =>
      'Cette collecte est terminée. Merci pour votre soutien.';

  @override
  String get donateThanks => 'Merci pour votre don !';

  @override
  String get donateFailed => 'Impossible d\'ouvrir la page de don. Réessayez.';

  @override
  String get donateSignInHint =>
      'Connectez-vous d\'abord pour garder vos dons et reçus dans l\'application.';

  @override
  String get recentDonations => 'Dons récents';

  @override
  String get anonymousDonor => 'Anonyme';

  @override
  String get loadingDonations => 'Chargement des dons';

  @override
  String get myDonationsSignInTitle => 'Vos dons';

  @override
  String get myDonationsSignInMessage =>
      'Connectez-vous pour voir vos dons et leurs reçus.';

  @override
  String get noDonationsTitle => 'Aucun don pour l\'instant';

  @override
  String get noDonationsMessage =>
      'Les dons faits depuis votre compte apparaissent ici, avec leurs reçus.';

  @override
  String get donationReceipt => 'Reçu';

  @override
  String get downloadReceipt => 'Télécharger le reçu';

  @override
  String get shipmentTitle => 'Colis';

  @override
  String shippedOnDate(String date) {
    return 'Expédié le $date';
  }

  @override
  String trackingNumberLine(String number) {
    return 'Numéro de suivi : $number';
  }

  @override
  String get copyTrackingNumber => 'Copier le numéro de suivi';

  @override
  String get trackingNumberCopied => 'Numéro de suivi copié.';

  @override
  String get trackShipment => 'Suivre le colis';

  @override
  String waybillLine(String waybill) {
    return 'Bordereau : $waybill';
  }

  @override
  String get openWaybill => 'Ouvrir le bordereau';

  @override
  String get donationSeeCampaign => 'Voir la collecte';

  @override
  String get notifyCampaignUpdates => 'Nouvelles des collectes';

  @override
  String get pageOpenNow => 'Ouvert';

  @override
  String get pageClosedDay => 'Fermé';

  @override
  String get pageToday => 'Aujourd\'hui';

  @override
  String get pageDirections => 'Itinéraire';

  @override
  String get pageWebsite => 'Site web';

  @override
  String get countdownDays => 'Jours';

  @override
  String get countdownHours => 'Heures';

  @override
  String get countdownMinutes => 'Min';

  @override
  String get countdownSeconds => 'Sec';

  @override
  String get socialWhatsappChannel => 'Chaîne WhatsApp';

  @override
  String ratingOutOfFive(int count) {
    return '$count étoiles sur 5';
  }

  @override
  String slideOf(int index, int count) {
    return 'Diapositive $index sur $count';
  }

  @override
  String get privacyGroup => 'Confidentialité';

  @override
  String get shareUsageStatistics => 'Partager les statistiques d\'utilisation';

  @override
  String shareUsageNote(String app) {
    return 'Aide $app à comprendre comment l\'appli est utilisée, par exemple les écrans et articles consultés. Votre nom, votre numéro de téléphone et votre adresse e-mail ne sont jamais envoyés.';
  }

  @override
  String get shareLink => 'Partager';

  @override
  String get sendCrashReports => 'Envoyer les rapports de plantage';

  @override
  String get sendCrashReportsHint =>
      'En cas de problème, l\'application envoie ce qui s\'est passé, sa version et le type de téléphone, pour permettre la correction. Jamais votre nom, votre numéro ni ce que vous avez saisi.';

  @override
  String get downloadNeedsInternetVideo =>
      'La vidéo de cette leçon provient d\'un site vidéo et nécessite Internet. Impossible de l\'enregistrer pour la voir hors connexion.';

  @override
  String get downloadNeedsInternetPage =>
      'Cette leçon affiche une page web et nécessite Internet. Impossible de l\'enregistrer pour la voir hors connexion.';

  @override
  String get downloadsOff =>
      'L\'enregistrement des leçons hors connexion n\'est pas disponible dans cette application.';

  @override
  String get downloadNotAvailable =>
      'Cette leçon ne peut pas être enregistrée pour la voir hors connexion.';

  @override
  String get downloadFailed => 'Le téléchargement n\'a pas abouti. Réessayez.';

  @override
  String get downloadWaitsForConnection => 'En attente de connexion.';

  @override
  String downloadsSkipped(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other:
          '$count leçons n\'ont pas été enregistrées : leurs vidéos proviennent d\'un site vidéo et nécessitent Internet.',
      one:
          '$count leçon n\'a pas été enregistrée : sa vidéo provient d\'un site vidéo et nécessite Internet.',
    );
    return '$_temp0';
  }

  @override
  String downloadsExpired(int days) {
    return 'Vos leçons enregistrées ont été supprimées : l\'application n\'a pas pu vérifier votre accès pendant $days jours. Connectez-vous à Internet et enregistrez-les à nouveau.';
  }

  @override
  String get downloadsTurnedOff =>
      'Vos leçons enregistrées ont été supprimées : leur enregistrement n\'est plus disponible dans cette application.';

  @override
  String downloadsAccessEnded(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other:
          '$count leçons enregistrées ont été supprimées, car votre accès a pris fin.',
      one:
          '$count leçon enregistrée a été supprimée, car votre accès a pris fin.',
    );
    return '$_temp0';
  }

  @override
  String get downloadsNotificationRunning => 'Enregistrement hors connexion';

  @override
  String get downloadsNotificationPaused => 'Téléchargement en pause';

  @override
  String get downloadsNotificationDone => 'Disponible hors connexion';

  @override
  String get downloadsNotificationDoneBody =>
      'Vos leçons sont prêtes à être vues sans Internet.';

  @override
  String get downloadsNotificationFailed => 'Échec du téléchargement';

  @override
  String get downloads => 'Téléchargements';

  @override
  String get downloadLesson => 'Garder hors connexion';

  @override
  String get downloadCourse => 'Enregistrer le cours hors connexion';

  @override
  String downloadSaving(int saved, int total) {
    return 'Enregistrement hors connexion · $saved sur $total';
  }

  @override
  String downloadSavingLesson(int percent) {
    return 'Enregistrement hors connexion · $percent %';
  }

  @override
  String get downloadSaved => 'Disponible hors connexion';

  @override
  String downloadCourseSaved(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count leçons disponibles hors connexion',
      one: '$count leçon disponible hors connexion',
    );
    return '$_temp0';
  }

  @override
  String get downloadQueued => 'En attente de téléchargement';

  @override
  String get downloadPaused => 'En pause';

  @override
  String get downloadPause => 'Pause';

  @override
  String get downloadResume => 'Reprendre';

  @override
  String get downloadRetry => 'Réessayer';

  @override
  String get downloadCancel => 'Annuler le téléchargement';

  @override
  String get downloadDelete => 'Supprimer de ce téléphone';

  @override
  String get downloadsDeleteAll => 'Supprimer les téléchargements';

  @override
  String get downloadsDeleteAllConfirm =>
      'Supprimer toutes les leçons enregistrées sur ce téléphone ? Vous pourrez les enregistrer à nouveau avec une connexion.';

  @override
  String get downloadsDeleteCourseConfirm =>
      'Supprimer de ce téléphone les leçons enregistrées de ce cours ?';

  @override
  String get delete => 'Supprimer';

  @override
  String get downloadsStorage => 'Espace utilisé';

  @override
  String get downloadsWifiOnly => 'Télécharger en Wi-Fi uniquement';

  @override
  String get downloadsWifiOnlyHint =>
      'Économise vos données mobiles : les téléchargements attendent le Wi-Fi.';

  @override
  String get downloadsEmptyTitle => 'Aucun téléchargement';

  @override
  String get downloadsEmptyMessage =>
      'Enregistrez une leçon ou un cours entier pour le voir et le lire sans Internet : cherchez l\'option d\'enregistrement hors connexion sur un cours ou une leçon.';

  @override
  String downloadsNote(int days) {
    return 'Les leçons enregistrées restent chiffrées dans cette application, jamais dans votre galerie ni vos fichiers. Elles sont supprimées à la fin de votre accès au cours, ou après $days jours sans connexion.';
  }

  @override
  String downloadsKeptFor(int days) {
    String _temp0 = intl.Intl.pluralLogic(
      days,
      locale: localeName,
      other: 'Conservé encore $days jours sans connexion',
      one: 'Conservé encore $days jour sans connexion',
    );
    return '$_temp0';
  }

  @override
  String get downloadsUnsupported =>
      'Les téléchargements fonctionnent dans l\'application sur votre téléphone.';

  @override
  String get downloadStarted =>
      'Enregistrement hors connexion lancé. Vous pouvez continuer à utiliser l\'application.';

  @override
  String downloadCourseStarted(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Enregistrement de $count leçons hors connexion.',
      one: 'Enregistrement de $count leçon hors connexion.',
      zero: 'Toutes les leçons accessibles sont déjà enregistrées.',
    );
    return '$_temp0';
  }

  @override
  String downloadCourseSize(String lessons, String size) {
    return '$lessons · $size';
  }

  @override
  String sizeGigabytes(String size) {
    return '$size Go';
  }

  @override
  String get lessonCompleteOffline =>
      'Marquée terminée. L\'envoi se fera au retour de la connexion.';

  @override
  String get reviewCourse => 'Revoir le cours';

  @override
  String courseCompletedOn(String date) {
    return 'Terminé le $date';
  }

  @override
  String get courseCompletedTitle => 'Vous avez terminé ce cours';

  @override
  String get viewCertificate => 'Voir le certificat';

  @override
  String get startCourseAgain => 'Recommencer le cours';

  @override
  String get startCourseAgainTitle => 'Recommencer le cours ?';

  @override
  String get startCourseAgainMessage =>
      'Votre progression dans ce cours sera effacée : les leçons terminées et l\'endroit où chaque vidéo s\'est arrêtée. Votre inscription est conservée et vous repartez de la première leçon.';

  @override
  String get startCourseAgainConfirm => 'Recommencer';

  @override
  String completedCourseLabel(String title) {
    return '$title, terminé';
  }

  @override
  String get screenProtected =>
      'Ce contenu est protégé. Il est masqué pendant l\'enregistrement ou le partage d\'écran.';

  @override
  String get screenshotProtected =>
      'Ce contenu est protégé : les captures d\'écran ne sont pas autorisées.';

  @override
  String get fileOpenFailed => 'Impossible d\'ouvrir ce fichier.';

  @override
  String get fileInAppOnly => 'Ce fichier ne peut pas être affiché ici';

  @override
  String get fileInAppOnlyMessage =>
      'Les fichiers de cours s\'ouvrent uniquement dans l\'appli, qui affiche les PDF, les images et le texte. Demandez celui-ci en PDF à votre enseignant.';

  @override
  String get fileInAppOnlyMessageApp =>
      'Ce fichier s\'ouvre uniquement dans l\'appli, qui affiche les PDF, les images et le texte. Demandez-le en PDF.';

  @override
  String pageOf(int page, int total) {
    return 'Page $page sur $total';
  }

  @override
  String get coursePasswordTitle => 'Ce cours a un mot de passe';

  @override
  String get coursePasswordWebsite =>
      'Saisissez son mot de passe sur le site. Une fois le cours rejoint là-bas, il s\'ouvre aussi ici.';

  @override
  String get coursePasswordInApp =>
      'Impossible de l\'ouvrir dans l\'application.';

  @override
  String get courseOpenOnWebsite => 'Ouvrir sur le site';

  @override
  String get membershipShowAtDoor => 'Présentez-le à l\'entrée';

  @override
  String membershipQrLabel(String plan) {
    return 'Code QR de votre abonnement $plan';
  }

  @override
  String get reviewReplyTitle => 'Réponse de l\'académie';

  @override
  String get reviewHiddenNote =>
      'Masqué par l\'académie. Visible par vous uniquement.';

  @override
  String get qnaHiddenNote =>
      'Masqué par l\'académie. Visible par vous uniquement.';

  @override
  String get membershipFrozen => 'Suspendu';

  @override
  String membershipFrozenUntil(String date) {
    return 'Suspendu jusqu\'au $date';
  }

  @override
  String get membershipFrozenOpen => 'Suspendu jusqu\'à sa réactivation';

  @override
  String membershipFreezesOn(String date) {
    return 'Suspendu à partir du $date';
  }

  @override
  String get membershipFrozenAtDoor =>
      'Votre abonnement est suspendu : ce code ne vous donnera pas accès avant sa reprise.';

  @override
  String get tabChat => 'Discussion';

  @override
  String get chatTitle => 'Discussion';

  @override
  String get chatLoading => 'Chargement des discussions';

  @override
  String get chatEmptyTitle => 'Aucune discussion';

  @override
  String get chatEmptyMessage => 'Vos discussions s\'affichent ici.';

  @override
  String chatSignInTitle(String business) {
    return 'Discuter avec $business';
  }

  @override
  String get chatSignInMessage =>
      'Connectez-vous pour envoyer des messages et recevoir des réponses ici.';

  @override
  String get chatStart => 'Envoyer un message';

  @override
  String get chatCourseGroup => 'Groupe du cours';

  @override
  String chatMemberCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count membres',
      one: '$count membre',
    );
    return '$_temp0';
  }

  @override
  String get chatNoMessagesTitle => 'Dites bonjour';

  @override
  String get chatNoMessagesMessage =>
      'Les messages envoyés et reçus s\'affichent ici.';

  @override
  String get chatLoadingMessages => 'Chargement des messages';

  @override
  String get chatOlder => 'Afficher les messages précédents';

  @override
  String get chatAttach => 'Joindre';

  @override
  String get chatGallery => 'Photo ou vidéo';

  @override
  String get chatTakePhoto => 'Prendre une photo';

  @override
  String get chatRecordVideo => 'Filmer une vidéo';

  @override
  String get chatChooseFile => 'Fichier';

  @override
  String get chatPhoto => 'Photo';

  @override
  String get chatVideo => 'Vidéo';

  @override
  String get chatVoice => 'Message vocal';

  @override
  String get chatFile => 'Fichier';

  @override
  String get chatRecord => 'Enregistrer un message vocal';

  @override
  String chatRecording(String time) {
    return 'Enregistrement $time';
  }

  @override
  String get chatStopAndSend => 'Envoyer le message vocal';

  @override
  String get chatMicDenied =>
      'Autorisez le micro dans les réglages du téléphone pour enregistrer des messages vocaux.';

  @override
  String get chatSending => 'Envoi';

  @override
  String chatUploading(int percent) {
    return 'Envoi $percent %';
  }

  @override
  String get chatNotSent => 'Non envoyé. Touchez pour réessayer.';

  @override
  String get chatDeleted => 'Ce message a été supprimé.';

  @override
  String get chatDeleteMessage => 'Supprimer le message';

  @override
  String get chatDeleteConfirm => 'Supprimer ce message pour tout le monde ?';

  @override
  String get chatReport => 'Signaler';

  @override
  String get chatReportTitle => 'Pourquoi signalez-vous ce message ?';

  @override
  String get chatReportSpam => 'Spam';

  @override
  String get chatReportAbuse => 'Insultes ou harcèlement';

  @override
  String get chatReportInappropriate => 'Contenu inapproprié';

  @override
  String get chatReportOther => 'Autre raison';

  @override
  String chatReported(String business) {
    return 'Merci. $business va examiner votre signalement.';
  }

  @override
  String get chatMembers => 'Membres';

  @override
  String get chatBlock => 'Bloquer';

  @override
  String get chatUnblock => 'Débloquer';

  @override
  String chatBlockTitle(String name) {
    return 'Bloquer $name ?';
  }

  @override
  String chatBlockMessage(String name) {
    return 'Vous ne verrez plus les messages de $name dans aucun groupe. Cette personne n\'en sera pas informée.';
  }

  @override
  String get chatBlocked => 'Bloqué';

  @override
  String get chatCantSend =>
      'Vous pouvez lire cette discussion, mais pas y envoyer de messages.';

  @override
  String get chatTooBig => 'Ce fichier est trop volumineux pour être envoyé.';

  @override
  String get chatStorageFull =>
      'Impossible d\'envoyer des fichiers pour le moment. Vous pouvez toujours envoyer du texte.';

  @override
  String get chatFileType =>
      'Ce type de fichier ne peut pas être envoyé. Envoyez une photo, une vidéo ou un fichier PDF, Word, Excel, PowerPoint ou texte.';

  @override
  String get chatUnavailable =>
      'La discussion est indisponible pour le moment.';

  @override
  String get chatUploadRefused =>
      'Le fichier n\'a pas pu être envoyé. Réessayez.';

  @override
  String get chatUploadExpired =>
      'Le lien d\'envoi du fichier a expiré. Réessayez.';

  @override
  String get chatPlayVoice => 'Écouter le message vocal';

  @override
  String get chatPauseVoice => 'Mettre en pause le message vocal';

  @override
  String chatOpenFile(String name) {
    return 'Ouvrir $name';
  }

  @override
  String chatMessageFrom(String name, String text) {
    return '$name : $text';
  }

  @override
  String get chatMore => 'Plus';

  @override
  String chatBlockPerson(String name) {
    return 'Bloquer $name';
  }

  @override
  String opensOn(String date) {
    return 'Ouvre le $date';
  }

  @override
  String accessUntil(String date) {
    return 'Accès jusqu\'au $date';
  }

  @override
  String get siteMemberships => 'Mes abonnements';

  @override
  String get siteMembershipsNoneTitle => 'Aucun abonnement';

  @override
  String get siteMembershipsNoneMessage =>
      'Vos abonnements souscrits sur notre site web s\'affichent ici.';

  @override
  String get siteMembershipsManaged =>
      'Les abonnements se gèrent sur notre site web.';

  @override
  String get siteMembershipActive => 'Actif';

  @override
  String get siteMembershipOnHold => 'Suspendu';

  @override
  String get siteMembershipCancelled => 'Résilié';

  @override
  String siteMembershipRenews(String date) {
    return 'Renouvellement le $date';
  }

  @override
  String siteMembershipEnds(String date) {
    return 'Prend fin le $date';
  }

  @override
  String siteMembershipCourses(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count cours',
      one: '$count cours',
    );
    return '$_temp0';
  }

  @override
  String get courseMembershipTitle => 'Pour les abonnés';

  @override
  String courseMembershipPlans(String plans) {
    return 'Ce cours est inclus dans un abonnement sur notre site : $plans.';
  }

  @override
  String get courseMembershipAny =>
      'Ce cours est inclus dans un abonnement sur notre site.';

  @override
  String get courseMembershipWebsite => 'Voir les abonnements sur le site';

  @override
  String get couponHave => 'Un code promo ?';

  @override
  String get couponCode => 'Code promo';

  @override
  String get couponApply => 'Appliquer';

  @override
  String get couponRemove => 'Retirer le code promo';

  @override
  String couponApplied(String code) {
    return 'Code $code appliqué';
  }

  @override
  String couponAtCheckout(String code) {
    return 'Le code $code sera appliqué au paiement.';
  }

  @override
  String couponNotApplied(String code) {
    return 'Le code $code ne s\'applique pas.';
  }

  @override
  String get cartDiscount => 'Réduction';

  @override
  String get cartShipping => 'Livraison';

  @override
  String get cartTaxes => 'Taxes';

  @override
  String get cartTotal => 'Total';

  @override
  String get plusShippingAtCheckout =>
      'Livraison et taxes en sus, au paiement.';

  @override
  String get notifyOrderUpdates => 'Suivi des commandes';

  @override
  String get requestReturn => 'Retourner la commande';

  @override
  String get returnReasonTitle => 'Pourquoi ce retour ?';

  @override
  String get returnReasonDamaged => 'Arrivé endommagé';

  @override
  String get returnReasonWrongItem => 'Mauvais article';

  @override
  String get returnReasonNotAsDescribed => 'Non conforme à la description';

  @override
  String get returnReasonNoLongerNeeded => 'Je n\'en ai plus besoin';

  @override
  String get returnReasonOther => 'Autre raison';

  @override
  String get returnNote => 'Note pour la boutique (facultatif)';

  @override
  String get returnNoteRequired => 'Expliquez la raison à la boutique';

  @override
  String get sendReturnRequest => 'Envoyer la demande';

  @override
  String get returnRequested =>
      'Retour demandé. La boutique vous répondra ici.';

  @override
  String get returnStatusRequested => 'Retour demandé';

  @override
  String get returnStatusApproved => 'Retour accepté';

  @override
  String get returnStatusDeclined => 'Retour refusé';

  @override
  String returnShopReply(String reply) {
    return 'La boutique : $reply';
  }

  @override
  String get myPoints => 'Mes points';

  @override
  String pointsBalance(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count points',
      one: '$count point',
    );
    return '$_temp0';
  }

  @override
  String pointsWorth(String value) {
    return 'Soit $value de réduction sur vos prochaines commandes';
  }

  @override
  String pointsRule(String spend, String value) {
    return 'Gagnez 1 point par tranche de $spend d\'achat de produits. Chaque point vaut $value.';
  }

  @override
  String cartPointsFrom(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Utilisables dès que vous aurez $count points.',
      one: 'Utilisables dès que vous aurez $count point.',
    );
    return '$_temp0';
  }

  @override
  String cartUsePoints(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Utiliser $count points',
      one: 'Utiliser $count point',
    );
    return '$_temp0';
  }

  @override
  String cartPointsWorth(String value) {
    return '$value de réduction sur cette commande';
  }

  @override
  String get cartPointsDiscount => 'Points';

  @override
  String get pointsHistory => 'Historique';

  @override
  String get pointsReasonEarned => 'Gagnés';

  @override
  String get pointsReasonUsed => 'Utilisés';

  @override
  String get pointsReasonGivenBack => 'Recrédités';

  @override
  String get pointsReasonTakenBack => 'Retirés';

  @override
  String get noPointsYet =>
      'Aucun point pour le moment. Vous en gagnez quand vos commandes sont terminées.';

  @override
  String orderPointsUsed(int count, String amount) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count points utilisés : −$amount',
      one: '$count point utilisé : −$amount',
    );
    return '$_temp0';
  }

  @override
  String orderPointsEarned(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count points gagnés',
      one: '$count point gagné',
    );
    return '$_temp0';
  }

  @override
  String cartTaxIncluded(String amount, String tax) {
    return 'Dont $tax : $amount';
  }

  @override
  String payOutsideDue(String total, String date, String number) {
    return 'Payez $total avant le $date comme indiqué ci-dessous, en précisant le numéro de commande $number avec votre paiement. La boutique confirme votre commande dès réception du paiement.';
  }

  @override
  String get pageFormSent => 'Envoyé. Merci.';

  @override
  String get pageFormSignIn => 'Se connecter pour envoyer';

  @override
  String get pageFormRequired => 'Ce champ est obligatoire';

  @override
  String get pageFormInvalidEmail => 'Saisissez un e-mail valide';

  @override
  String get pageFormInvalidPhone => 'Saisissez un numéro de téléphone valide';

  @override
  String get pageFormInvalidNumber => 'Saisissez un nombre';

  @override
  String get pageFormChooseOne => 'Choisissez une option';

  @override
  String storePricePerMonth(String price) {
    return '$price / mois';
  }

  @override
  String storePricePerYear(String price) {
    return '$price / an';
  }

  @override
  String get storeSubscribe => 'S\'abonner';

  @override
  String get storeMembershipSubscribe =>
      'Prenez un abonnement pour ouvrir ce cours.';

  @override
  String storeSubscriptionTerms(String store) {
    return 'Le paiement est débité de votre compte $store à la confirmation de l\'achat. L\'abonnement se renouvelle automatiquement au même prix à chaque période jusqu\'à sa résiliation. Vous pouvez le gérer ou le résilier dans les paramètres de votre compte $store.';
  }

  @override
  String get storeManageSubscription => 'Gérer l\'abonnement';

  @override
  String get storeRestorePurchases => 'Restaurer les achats';

  @override
  String get storePurchasesGroup => 'Achats';

  @override
  String get storeRestored => 'Vos achats sont restaurés.';

  @override
  String get storeRestoredNone => 'Aucun achat à restaurer pour ce compte.';

  @override
  String get storePending =>
      'Paiement en attente. Vous aurez accès dès qu\'il sera finalisé.';

  @override
  String get storeMembershipActive => 'Votre abonnement est actif.';

  @override
  String get storeRetryLater =>
      'Votre achat a bien été effectué. Nous n\'avons pas pu le confirmer pour l\'instant et réessaierons automatiquement.';

  @override
  String get storeInvalidReceipt =>
      'Impossible d\'utiliser cet achat. Si vous avez été débité, contactez-nous.';

  @override
  String get storePurchaseInUse =>
      'Cet achat est lié à un autre compte dans cette appli. Connectez-vous à ce compte pour l\'utiliser.';

  @override
  String get storePurchaseEnded => 'Cet achat a expiré ou a été remboursé.';

  @override
  String get storePurchaseFailed => 'L\'achat n\'a pas abouti. Réessayez.';

  @override
  String get storeUnavailable =>
      'Les achats sont indisponibles sur cet appareil pour le moment.';

  @override
  String get headerSearch => 'Rechercher';

  @override
  String get tabSend => 'Envoyer';

  @override
  String get tabShipments => 'Mes colis';

  @override
  String get tabCourier => 'Livreur';

  @override
  String get sendTitle => 'Envoyer un colis';

  @override
  String get sendService => 'Service';

  @override
  String get sendPickup => 'Enlèvement';

  @override
  String get sendDropoff => 'Livraison';

  @override
  String get placeAddress => 'Adresse';

  @override
  String get placeDetails => 'Immeuble, étage, repère (facultatif)';

  @override
  String get placeUseMyLocation => 'Ma position';

  @override
  String get placePasteLink => 'Coller un lien Maps';

  @override
  String get placeOnMap => 'Sur la carte';

  @override
  String get placeLocated => 'Position définie';

  @override
  String get placeNotLocated => 'Pas encore de position (facultatif)';

  @override
  String get placeLocationNeeded =>
      'Indiquez ce lieu avec votre position, un lien Maps ou la carte : le prix dépend de la distance.';

  @override
  String get placeRemoveLocation => 'Retirer';

  @override
  String get pasteLinkTitle => 'Coller un lien Maps';

  @override
  String get pasteLinkHint =>
      'Un lien Google Maps ou Apple Plans, ou une position partagée sur WhatsApp';

  @override
  String get pasteLinkUse => 'Utiliser ce lieu';

  @override
  String get pasteLinkFailed => 'Aucun lieu trouvé dans ce lien.';

  @override
  String get locateOff =>
      'Activez la localisation dans les paramètres de votre téléphone.';

  @override
  String get locateDenied =>
      'Autorisez l\'application à utiliser votre position dans les paramètres de votre téléphone.';

  @override
  String get locateFailed =>
      'Impossible de vous localiser. Réessayez ou placez le lieu sur la carte.';

  @override
  String get mapPickTitle => 'Déplacez la carte jusqu\'au lieu';

  @override
  String get mapPickConfirm => 'Utiliser ce lieu';

  @override
  String get sendZone => 'Zone';

  @override
  String get sendRecipient => 'Destinataire';

  @override
  String get recipientName => 'Nom';

  @override
  String get recipientPhone => 'Numéro de mobile';

  @override
  String get sendParcelSection => 'Colis';

  @override
  String get parcelSmall => 'Petit';

  @override
  String get parcelMedium => 'Moyen';

  @override
  String get parcelLarge => 'Grand';

  @override
  String get parcelDescription => 'Contenu (facultatif)';

  @override
  String get sendNotes => 'Note pour le livreur (facultatif)';

  @override
  String get sendPayment => 'Paiement';

  @override
  String get payCash => 'Espèces au livreur';

  @override
  String get payCard => 'Carte';

  @override
  String get sendPrice => 'Prix';

  @override
  String get sendPriceCalculating => 'Calcul…';

  @override
  String get sendPriceMissing =>
      'Saisissez les deux adresses pour voir le prix.';

  @override
  String distanceKm(String km) {
    return '$km km';
  }

  @override
  String get sendButton => 'Envoyer le colis';

  @override
  String get sendSignIn => 'Se connecter pour envoyer';

  @override
  String get sendFillPlace =>
      'Saisissez les adresses d\'enlèvement et de livraison.';

  @override
  String get sendFillRecipient =>
      'Saisissez le nom et le numéro de mobile du destinataire.';

  @override
  String get sendSent =>
      'Envoyé. Nous vous préviendrons quand un livreur sera en route.';

  @override
  String get sendPaid => 'Payé. Votre colis attend un livreur.';

  @override
  String get loadingShipments => 'Chargement des envois';

  @override
  String get noShipmentsTitle => 'Aucun envoi pour l\'instant';

  @override
  String get noShipmentsMessage =>
      'Vos colis envoyés apparaissent ici, avec chaque étape.';

  @override
  String get shipmentsSignInTitle => 'Vos envois';

  @override
  String get shipmentsSignInMessage =>
      'Connectez-vous pour envoyer des colis et les suivre.';

  @override
  String shipmentHeading(String reference) {
    return 'Envoi $reference';
  }

  @override
  String get shipmentAwaitingPayment => 'En attente de paiement';

  @override
  String get shipmentPending => 'En attente d\'un livreur';

  @override
  String get shipmentAssigned => 'Livreur en route pour l\'enlèvement';

  @override
  String get shipmentPickedUp => 'Récupéré';

  @override
  String get shipmentOnTheWay => 'En route';

  @override
  String get shipmentDelivered => 'Livré';

  @override
  String get shipmentFailed => 'Échec de livraison';

  @override
  String get shipmentCancelled => 'Annulé';

  @override
  String get shipmentCourier => 'Livreur';

  @override
  String get callCourier => 'Appeler';

  @override
  String get shipmentWaitingCourier =>
      'Nous cherchons un livreur pour votre colis.';

  @override
  String trackingCourierAt(String time) {
    return 'Position du livreur · $time';
  }

  @override
  String get trackingOpenMap => 'Ouvrir le plan';

  @override
  String get trackingNoPosition =>
      'Vous verrez où est le livreur dès qu\'il partagera sa position.';

  @override
  String get paymentPaid => 'Payé';

  @override
  String get paymentUnpaid => 'Pas encore payé';

  @override
  String get payNow => 'Payer maintenant';

  @override
  String get cancelShipment => 'Annuler l\'envoi';

  @override
  String get cancelShipmentConfirm => 'Annuler cet envoi ?';

  @override
  String get cancelShipmentYes => 'Oui, annuler';

  @override
  String get keepIt => 'Non, garder';

  @override
  String get shipmentCancelledToast => 'Annulé.';

  @override
  String get shipmentStages => 'Étapes';

  @override
  String get directionsButton => 'Itinéraire';

  @override
  String get courierTitle => 'Livreur';

  @override
  String get courierOnDuty => 'En service';

  @override
  String get courierOffDutyHint =>
      'Hors service : aucune nouvelle mission ne vous est proposée.';

  @override
  String courierDeliveredToday(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count livraisons aujourd\'hui',
      one: '$count livraison aujourd\'hui',
      zero: 'Aucune livraison aujourd\'hui',
    );
    return '$_temp0';
  }

  @override
  String get courierMyJobs => 'Mes missions';

  @override
  String get courierWaiting => 'En attente';

  @override
  String get courierDone => 'Terminé';

  @override
  String get loadingJobs => 'Chargement des missions';

  @override
  String get noJobsTitle => 'Aucune mission ici';

  @override
  String get noJobsMessage =>
      'Les nouvelles missions apparaissent ici, avec une notification.';

  @override
  String get noWaitingTitle => 'Aucune mission en attente';

  @override
  String get noWaitingOffDuty =>
      'Passez en service pour voir les missions en attente.';

  @override
  String get notCourierTitle => 'Réservé à nos livreurs';

  @override
  String get notCourierMessage =>
      'Cet écran est destiné aux livreurs de l\'entreprise. Demandez-lui d\'ajouter votre numéro.';

  @override
  String get customerView => 'Vue client';

  @override
  String get sharingLocation =>
      'Tant qu\'un colis est en route et que cet écran est ouvert, son client voit où vous êtes.';

  @override
  String jobTitle(String reference) {
    return 'Mission $reference';
  }

  @override
  String jobCollect(String amount) {
    return 'Encaisser $amount';
  }

  @override
  String jobCollectBanner(String amount) {
    return 'Encaissez $amount en espèces à la livraison.';
  }

  @override
  String get jobPaidByCard => 'Payé par carte : rien à encaisser.';

  @override
  String get jobPhonesAfterTaking =>
      'Les numéros s\'affichent une fois la mission acceptée.';

  @override
  String callSender(String name) {
    return 'Appeler $name';
  }

  @override
  String callRecipient(String name) {
    return 'Appeler $name';
  }

  @override
  String get jobTake => 'Accepter la mission';

  @override
  String get jobTaken => 'Elle est à vous. Allez à l\'enlèvement.';

  @override
  String get jobUpdated => 'Enregistré. Le client est prévenu.';

  @override
  String get deliveredDone => 'Livré. Bravo.';

  @override
  String get stepPickedUp => 'Colis récupéré';

  @override
  String get stepOnTheWay => 'Je suis en route';

  @override
  String get stepDelivered => 'Livré';

  @override
  String get stepFailed => 'Livraison impossible';

  @override
  String get stepReleased => 'Rendre la mission';

  @override
  String get releaseConfirm =>
      'Rendre cette mission ? Un autre livreur la prendra.';

  @override
  String get failReasonTitle => 'Pourquoi la livraison est-elle impossible ?';

  @override
  String get failReasonHint => 'Ex. : personne n\'a répondu';

  @override
  String get failReasonSend => 'Envoyer';

  @override
  String get courierMode => 'Mode livreur';

  @override
  String get tabRestaurants => 'Restaurants';

  @override
  String get tabFoodOrders => 'Mes commandes';

  @override
  String get tabRestaurantDesk => 'Restaurant';

  @override
  String get restaurantMode => 'Mode restaurant';

  @override
  String get restaurantsSearchHint => 'Restaurants et plats';

  @override
  String get cuisineAll => 'Tout';

  @override
  String get loadingRestaurants => 'Chargement des restaurants';

  @override
  String get noRestaurantsTitle => 'Aucun restaurant pour l\'instant';

  @override
  String get noRestaurantsMessage =>
      'Essayez une autre recherche ou cuisine, ou revenez plus tard.';

  @override
  String get restaurantClosed => 'Fermé';

  @override
  String restaurantOpensAt(String time) {
    return 'Ouvre $time';
  }

  @override
  String get restaurantBusy => 'Très demandé';

  @override
  String get restaurantNoDelivery => 'Ne livre pas chez vous';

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
    return 'Livraison $amount';
  }

  @override
  String get dishSoldOut => 'Épuisé';

  @override
  String get dishPopular => 'Populaire';

  @override
  String get dishNote => 'Note pour la cuisine (facultatif)';

  @override
  String get foodAdded => 'Ajouté à votre panier.';

  @override
  String get cartReplaceTitle => 'Commencer un nouveau panier ?';

  @override
  String cartReplaceMessage(String restaurant) {
    return 'Votre panier contient des plats de $restaurant. Ajouter celui-ci le videra.';
  }

  @override
  String get cartReplaceYes => 'Nouveau panier';

  @override
  String foodViewCart(int count) {
    return 'Voir le panier ($count)';
  }

  @override
  String get foodCartTitle => 'Votre commande';

  @override
  String get foodCartEmptyTitle => 'Votre panier est vide';

  @override
  String get foodCartEmptyMessage =>
      'Choisissez un restaurant et ajoutez des plats.';

  @override
  String get foodDeliverTo => 'Livrer à';

  @override
  String get foodSubtotal => 'Sous-total';

  @override
  String get foodDeliveryFee => 'Livraison';

  @override
  String get foodTotal => 'Total';

  @override
  String get foodTotalMissing => 'Saisissez l\'adresse pour voir le total.';

  @override
  String get foodYourPhone => 'Votre numéro de mobile, pour le livreur';

  @override
  String get foodPlaceOrder => 'Commander';

  @override
  String get foodSignInToOrder => 'Se connecter pour commander';

  @override
  String get foodFillAddress => 'Saisissez l\'adresse de livraison.';

  @override
  String get foodFillPhone =>
      'Saisissez votre numéro de mobile pour que le livreur puisse vous appeler.';

  @override
  String get foodOrderSent => 'Votre commande a été envoyée au restaurant.';

  @override
  String get foodOrderPaid => 'Payé. Votre commande est partie au restaurant.';

  @override
  String foodEta(int minutes) {
    return 'Environ $minutes min';
  }

  @override
  String get foodAwaitingPayment => 'En attente de paiement';

  @override
  String get foodPlaced => 'Envoyée au restaurant';

  @override
  String get foodAccepted => 'En préparation';

  @override
  String get foodReady => 'Prête pour le livreur';

  @override
  String get foodPickedUp => 'Récupérée';

  @override
  String get foodOnTheWay => 'En route';

  @override
  String get foodDelivered => 'Livrée';

  @override
  String get foodRejected => 'Refusée';

  @override
  String get foodCancelled => 'Annulée';

  @override
  String get foodFailed => 'Échec de livraison';

  @override
  String foodOrderHeading(String reference) {
    return 'Commande $reference';
  }

  @override
  String foodReadyAt(String time) {
    return 'Prête vers $time';
  }

  @override
  String get rejectClosing => 'Le restaurant ferme';

  @override
  String get rejectTooBusy => 'Trop de commandes en ce moment';

  @override
  String get rejectItemUnavailable => 'Un article n\'est pas disponible';

  @override
  String get rejectOther => 'Autre raison';

  @override
  String get foodCancel => 'Annuler la commande';

  @override
  String get foodCancelConfirm => 'Annuler cette commande ?';

  @override
  String get foodCancelledToast => 'Commande annulée.';

  @override
  String get foodCallRestaurant => 'Appeler le restaurant';

  @override
  String get foodRestaurant => 'Restaurant';

  @override
  String get foodDishes => 'Plats';

  @override
  String get foodWaitingRestaurant =>
      'En attente de l\'acceptation du restaurant.';

  @override
  String get foodRateTitle => 'Notez votre commande';

  @override
  String get rateRestaurant => 'Le restaurant';

  @override
  String get rateCourier => 'Le livreur';

  @override
  String get rateComment => 'Un commentaire ? (facultatif)';

  @override
  String get rateSend => 'Envoyer la note';

  @override
  String get rateThanks => 'Merci pour votre note.';

  @override
  String get ratePickStars => 'Choisissez les étoiles du restaurant.';

  @override
  String foodRated(int stars) {
    return 'Votre note : $stars sur 5.';
  }

  @override
  String rateStar(int stars) {
    return '$stars étoiles';
  }

  @override
  String get loadingFoodOrders => 'Chargement de vos commandes';

  @override
  String get noFoodOrdersTitle => 'Aucune commande';

  @override
  String get noFoodOrdersMessage => 'Vos commandes de repas apparaissent ici.';

  @override
  String get foodOrderFood => 'Commander un repas';

  @override
  String get foodOrdersSignInTitle => 'Connectez-vous pour voir vos commandes';

  @override
  String get foodOrdersSignInMessage =>
      'Vos commandes et leur suivi apparaissent ici.';

  @override
  String get deskNew => 'Nouvelles';

  @override
  String get deskPreparing => 'En préparation';

  @override
  String get deskDone => 'Terminées';

  @override
  String get deskAccepting => 'Commandes ouvertes';

  @override
  String deskPausedUntil(String time) {
    return 'En pause jusqu\'à $time';
  }

  @override
  String get deskClosedHours => 'Fermé selon les horaires';

  @override
  String deskToday(int count, String sales) {
    return 'Aujourd\'hui : $count commandes · $sales';
  }

  @override
  String get deskPause => 'Suspendre les commandes';

  @override
  String get deskPauseFor => 'Suspendre les commandes pendant';

  @override
  String get deskOpenAgain => 'Reprendre les commandes';

  @override
  String get notRestaurantTitle => 'Réservé à nos restaurants';

  @override
  String get notRestaurantMessage =>
      'Cet écran est destiné à l\'équipe des restaurants pour lesquels nous livrons.';

  @override
  String get loadingRestaurantOrders => 'Chargement des commandes';

  @override
  String get noRestaurantOrdersTitle => 'Aucune commande ici';

  @override
  String get noRestaurantOrdersMessage =>
      'Les nouvelles commandes apparaissent ici dès leur arrivée.';

  @override
  String get deskAccept => 'Accepter';

  @override
  String get deskAcceptTitle => 'Prête dans combien de minutes ?';

  @override
  String get deskAccepted => 'Acceptée. Le client est prévenu.';

  @override
  String get deskReject => 'Refuser';

  @override
  String get deskRejectTitle => 'Pourquoi la refuser ?';

  @override
  String get deskRejectNote => 'Note pour le client (facultatif)';

  @override
  String get deskRejected => 'Refusée. Le client est prévenu.';

  @override
  String get deskMarkReady => 'Prête pour le livreur';

  @override
  String get deskMarkedReady => 'Marquée prête.';

  @override
  String get deskCustomer => 'Client';

  @override
  String get tabRide => 'Course';

  @override
  String get tabMyRides => 'Mes courses';

  @override
  String get tabDriver => 'Chauffeur';

  @override
  String get rideWhereTo => 'Où aller ?';

  @override
  String get ridePickup => 'Départ';

  @override
  String get rideDropoff => 'Arrivée';

  @override
  String get rideMyLocation => 'Ma position';

  @override
  String get rideWhen => 'Quand';

  @override
  String get rideNow => 'Maintenant';

  @override
  String get rideLater => 'Plus tard';

  @override
  String rideScheduledFor(String time) {
    return 'Départ à $time';
  }

  @override
  String get rideChooseCar => 'Choisissez un véhicule';

  @override
  String get rideSignInForFares => 'Connectez-vous pour voir les tarifs.';

  @override
  String get rideFillPlaces =>
      'Indiquez le départ et l\'arrivée avec votre position, un lien Maps ou la carte.';

  @override
  String rideTrip(String km, int minutes) {
    return '$km km · environ $minutes min';
  }

  @override
  String get rideMeteredNote => 'Le compteur fixe le tarif final';

  @override
  String rideSeats(int seats) {
    String _temp0 = intl.Intl.pluralLogic(
      seats,
      locale: localeName,
      other: '$seats places',
      one: '$seats place',
    );
    return '$_temp0';
  }

  @override
  String ridePickupIn(int minutes) {
    return 'À $minutes min';
  }

  @override
  String get rideNoneNearby => 'Aucune voiture à proximité';

  @override
  String rideDiscount(String amount) {
    return 'Code promo : $amount de réduction';
  }

  @override
  String ridePreviousFee(String amount) {
    return 'Inclut $amount de votre dernière course annulée';
  }

  @override
  String get ridePromoCode => 'Code promo (facultatif)';

  @override
  String get rideNotes => 'Note pour le chauffeur';

  @override
  String get rideCardAfter => 'Vous payez par carte à la fin de la course.';

  @override
  String get rideRequest => 'Demander une course';

  @override
  String get rideBook => 'Réserver la course';

  @override
  String get rideScheduled => 'Réservée';

  @override
  String get rideSearching => 'Recherche d\'un chauffeur';

  @override
  String get rideAccepted => 'Chauffeur en route';

  @override
  String get rideArrived => 'Le chauffeur est là';

  @override
  String get rideInProgress => 'En route';

  @override
  String get rideCompleted => 'Terminée';

  @override
  String get rideCancelled => 'Annulée';

  @override
  String get rideNoDriver => 'Aucun chauffeur trouvé';

  @override
  String get rideSearchingHint =>
      'Nous sollicitons les chauffeurs les plus proches.';

  @override
  String get rideArrivedHint =>
      'Votre chauffeur vous attend au point de départ.';

  @override
  String get rideNoDriverHint =>
      'Aucun chauffeur ne l\'a prise. Réessayez dans quelques minutes.';

  @override
  String get rideTryAgain => 'Réessayer';

  @override
  String rideHeading(String reference) {
    return 'Course $reference';
  }

  @override
  String get ridePin => 'Votre code';

  @override
  String get ridePinHint => 'Donnez ce code à votre chauffeur en montant.';

  @override
  String get rideCall => 'Appeler';

  @override
  String rideDriverSeen(String time) {
    return 'Position du chauffeur à $time';
  }

  @override
  String get rideShare => 'Partager la course';

  @override
  String rideShareText(String url) {
    return 'Suivez ma course : $url';
  }

  @override
  String get rideSos => 'Urgence';

  @override
  String get rideSosTitle => 'Appel d\'urgence';

  @override
  String rideSosMessage(String number) {
    return 'Appeler le $number ? Uniquement en cas d\'urgence.';
  }

  @override
  String get rideSosCall => 'Appeler';

  @override
  String get rideCancel => 'Annuler la course';

  @override
  String get rideCancelConfirm => 'Pourquoi annulez-vous ?';

  @override
  String rideCancelFeeNote(String fee, int minutes) {
    return 'Annuler plus de $minutes min après l\'acceptation d\'un chauffeur coûte $fee, ajoutés à votre prochaine course.';
  }

  @override
  String get rideReasonChangedPlans => 'Mes plans ont changé';

  @override
  String get rideReasonDriverLate => 'Le chauffeur met trop de temps';

  @override
  String get rideReasonDriverAsked => 'Le chauffeur m\'a demandé d\'annuler';

  @override
  String get rideReasonWrongPlace => 'Mauvais point de départ';

  @override
  String get rideReasonOther => 'Autre raison';

  @override
  String get rideCancelledToast => 'Course annulée.';

  @override
  String rideCancelledFee(String fee) {
    return 'Course annulée. $fee seront ajoutés à votre prochaine course.';
  }

  @override
  String get rideCancelledByYou => 'Annulée par vous';

  @override
  String get rideCancelledByCompany => 'Annulée par l\'entreprise';

  @override
  String rideFeeCharged(String fee) {
    return 'Frais : $fee';
  }

  @override
  String get rideFare => 'Tarif';

  @override
  String get rideFareEstimate => 'Tarif estimé';

  @override
  String get ridePaid => 'Payé. Merci.';

  @override
  String get rideRateTitle => 'Comment était votre chauffeur ?';

  @override
  String rideRated(int stars) {
    return 'Votre note au chauffeur : $stars sur 5.';
  }

  @override
  String get myRidesSignInTitle => 'Connectez-vous pour voir vos courses';

  @override
  String get myRidesSignInMessage =>
      'Vos courses et leurs reçus apparaissent ici.';

  @override
  String get loadingRides => 'Chargement des courses';

  @override
  String get noRidesTitle => 'Aucune course pour l\'instant';

  @override
  String get noRidesMessage => 'Où souhaitez-vous aller ?';

  @override
  String get driverTitle => 'Chauffeur';

  @override
  String get riderView => 'Vue passager';

  @override
  String get driverMode => 'Mode chauffeur';

  @override
  String get notDriverTitle => 'Réservé à nos chauffeurs';

  @override
  String get notDriverMessage =>
      'Cet écran est destiné aux chauffeurs de l\'entreprise. Demandez-lui d\'ajouter votre numéro.';

  @override
  String get driverOnline => 'En ligne';

  @override
  String get driverOfflineHint => 'Passez en ligne pour recevoir des courses.';

  @override
  String driverToday(int rides, String earned) {
    String _temp0 = intl.Intl.pluralLogic(
      rides,
      locale: localeName,
      other: '$rides courses aujourd\'hui · $earned',
      one: '$rides course aujourd\'hui · $earned',
      zero: 'Aucune course aujourd\'hui',
    );
    return '$_temp0';
  }

  @override
  String get driverWaiting =>
      'En attente d\'une course. Gardez cet écran ouvert : votre position est partagée tant que vous êtes en ligne.';

  @override
  String get driverSharing =>
      'Tant que vous êtes en ligne avec cet écran ouvert, votre position est partagée avec l\'entreprise et votre passager.';

  @override
  String get driverOffer => 'Nouvelle course';

  @override
  String driverSecondsLeft(int seconds) {
    return '$seconds s';
  }

  @override
  String driverPickupKm(String km) {
    return 'Départ à $km km';
  }

  @override
  String get driverAccept => 'Accepter';

  @override
  String get driverDecline => 'Refuser';

  @override
  String get driverOpenRide => 'Ouvrir ma course en cours';

  @override
  String get driverCurrent => 'En cours';

  @override
  String get driverDone => 'Terminées';

  @override
  String get driverEarnings => 'Revenus';

  @override
  String get driverNoRides => 'Aucune course ici';

  @override
  String get driverNoRidesMessage => 'Les courses acceptées apparaissent ici.';

  @override
  String get earningsToday => 'Aujourd\'hui';

  @override
  String get earningsWeek => 'Cette semaine';

  @override
  String get earningsMonth => 'Ce mois-ci';

  @override
  String get earningsRides => 'Courses';

  @override
  String get earningsFares => 'Tarifs';

  @override
  String get earningsCash => 'Espèces encaissées';

  @override
  String get earningsCompany => 'Part de l\'entreprise';

  @override
  String get earningsEarned => 'Vos gains';

  @override
  String earningsRidesCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count courses',
      one: '$count course',
    );
    return '$_temp0';
  }

  @override
  String get driverArrived => 'Je suis sur place';

  @override
  String get driverStart => 'Démarrer la course';

  @override
  String get driverEnd => 'Terminer la course';

  @override
  String driverWaitingSince(String time) {
    return 'En attente depuis $time';
  }

  @override
  String driverCollect(String amount) {
    return 'Encaissez $amount en espèces.';
  }

  @override
  String get driverCardRide =>
      'Le passager paie par carte dans l\'application.';

  @override
  String get driverRider => 'Passager';

  @override
  String get driverPinTitle => 'Code du passager';

  @override
  String get driverPinHint =>
      'Demandez au passager le code à 4 chiffres affiché dans son application.';

  @override
  String get driverCancelTitle => 'Annuler cette course ?';

  @override
  String driverNoShowAfter(int minutes) {
    return 'Si le passager ne vient pas, vous pouvez annuler $minutes min après votre arrivée. Sinon, la course passe à un autre chauffeur.';
  }

  @override
  String get driverCancelNoShowHint =>
      'Le passager n\'est pas venu : les frais d\'annulation de l\'entreprise lui sont facturés.';

  @override
  String get driverCantMakeIt => 'Je ne peux pas venir';

  @override
  String get driverNoShow => 'Passager absent';

  @override
  String get ridePayCash => 'Espèces au chauffeur';

  @override
  String get teachersTitle => 'Enseignants';

  @override
  String get teachersSearch => 'Formateurs ou matières';

  @override
  String get teachersEmpty => 'Aucun formateur pour l\'instant';

  @override
  String get teachersAllSubjects => 'Tout';

  @override
  String get teacherFeatured => 'À la une';

  @override
  String teacherCourseCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count cours',
      one: '$count cours',
      zero: 'Aucun cours pour l\'instant',
    );
    return '$_temp0';
  }

  @override
  String teacherStudentCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count étudiants',
      one: '$count étudiant',
    );
    return '$_temp0';
  }

  @override
  String teacherFollowerCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count abonnés',
      one: '$count abonné',
    );
    return '$_temp0';
  }

  @override
  String get teacherFollow => 'Suivre';

  @override
  String get teacherFollowing => 'Suivi';

  @override
  String teacherFollowed(String name) {
    return 'Nous vous préviendrons quand $name publiera un nouveau cours.';
  }

  @override
  String teacherCoursesTitle(String name) {
    return 'Les cours de $name';
  }

  @override
  String teacherRate(String name) {
    return 'Noter $name';
  }

  @override
  String get teacherRateHint =>
      'Suivez l\'un de ses cours pour pouvoir le noter.';

  @override
  String teacherRated(String name) {
    return 'Merci d\'avoir noté $name !';
  }

  @override
  String get teacherYourRating => 'Votre note';

  @override
  String get teachersSeeAll => 'Voir tous les enseignants';

  @override
  String get teachHere => 'Enseigner ici';

  @override
  String get teachIntro =>
      'Dites à l\'académie qui vous êtes et ce que vous enseigneriez. Sa réponse s\'affiche ici.';

  @override
  String get teachName => 'Votre nom';

  @override
  String get teachBio => 'Votre présentation';

  @override
  String get teachBioHint => 'Votre expérience et ce que vous enseigneriez';

  @override
  String get teachSubjects => 'Matières';

  @override
  String get teachSubjectsHint =>
      'Séparées par des virgules, ex. : arabe, grammaire';

  @override
  String get teachSend => 'Envoyer ma candidature';

  @override
  String get teachPending =>
      'Candidature envoyée. L\'académie vous répondra ici.';

  @override
  String get teachApproved =>
      'Vous faites partie des formateurs de l\'académie. Ouvrez l\'onglet Formateur.';

  @override
  String get teachDeclined => 'L\'académie n\'a pas retenu votre candidature.';

  @override
  String teachNote(String note) {
    return 'Note de l\'académie : $note';
  }

  @override
  String get teachApplyAgain => 'Postuler à nouveau';

  @override
  String get tabTeacher => 'Enseignant';

  @override
  String teacherShare(String percent) {
    return 'Votre part : $percent %';
  }

  @override
  String get teacherTabCourses => 'Cours';

  @override
  String get teacherTabQuestions => 'Questions';

  @override
  String get teacherTabEarnings => 'Revenus';

  @override
  String get teacherNewCourse => 'Nouveau cours';

  @override
  String get teacherNoCourses =>
      'Créez votre premier cours, ajoutez ses leçons et soumettez-le à l\'académie.';

  @override
  String get stageDraft => 'Brouillon';

  @override
  String get stageInReview => 'Chez l\'académie';

  @override
  String get stageReturned => 'À modifier';

  @override
  String get stagePublished => 'Publié';

  @override
  String get stageHidden => 'Masqué';

  @override
  String get courseFieldTitle => 'Titre';

  @override
  String get courseFieldDescription => 'Description';

  @override
  String courseFieldPrice(String currency) {
    return 'Prix ($currency)';
  }

  @override
  String get courseFieldPriceHint => '0 pour un cours gratuit';

  @override
  String get courseFieldLevel => 'Niveau';

  @override
  String get levelBeginner => 'Débutant';

  @override
  String get levelIntermediate => 'Intermédiaire';

  @override
  String get levelAdvanced => 'Avancé';

  @override
  String get courseFieldCategory => 'Catégorie';

  @override
  String get courseNoCategory => 'Aucune';

  @override
  String get courseCreate => 'Créer le cours';

  @override
  String get courseSave => 'Enregistrer';

  @override
  String get courseEditDetails => 'Modifier les infos';

  @override
  String get courseAddSection => 'Ajouter une section';

  @override
  String get courseSectionTitle => 'Titre de la section';

  @override
  String get courseAddLesson => 'Ajouter une leçon';

  @override
  String get lessonFieldTitle => 'Titre de la leçon';

  @override
  String get lessonFieldText => 'Texte (facultatif)';

  @override
  String get lessonFieldVideo =>
      'Adresse de la vidéo (YouTube, Vimeo ou un lien)';

  @override
  String get lessonPickFile => 'Importer une vidéo ou un PDF';

  @override
  String lessonUploading(int percent) {
    return 'Envoi… $percent %';
  }

  @override
  String get lessonFieldMinutes => 'Durée en minutes (facultatif)';

  @override
  String get lessonFieldPreview =>
      'Aperçu gratuit : visible avant l\'inscription';

  @override
  String get lessonNeedsContent => 'Ajoutez une vidéo, un PDF ou du texte.';

  @override
  String get lessonFileTooBig => 'Ce fichier est trop volumineux.';

  @override
  String get lessonFileType =>
      'Choisissez une vidéo MP4, MOV ou WebM, ou un PDF.';

  @override
  String get lessonKindVideo => 'Vidéo';

  @override
  String get lessonKindPdf => 'PDF';

  @override
  String get lessonKindText => 'Texte';

  @override
  String get lessonRemove => 'Supprimer la leçon';

  @override
  String get courseSendForReview => 'Soumettre';

  @override
  String get courseSentForReview =>
      'Envoyé. L\'académie le publiera ou vous dira quoi modifier.';

  @override
  String get courseInReviewNote => 'L\'académie examine ce cours.';

  @override
  String get coursePublishedNote =>
      'Les étudiants voient ce cours. Les nouvelles leçons sont en ligne aussitôt.';

  @override
  String get teacherNoQuestions => 'Pas encore de questions de vos étudiants.';

  @override
  String get questionWaiting => 'En attente de vous';

  @override
  String get questionAnswered => 'Répondues';

  @override
  String get periodLastMonth => 'Mois dernier';

  @override
  String get periodYear => 'Cette année';

  @override
  String teacherSold(int count, String amount) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count ventes · $amount',
      one: '$count vente · $amount',
      zero: 'Aucune vente',
    );
    return '$_temp0';
  }

  @override
  String teacherRefunds(String amount) {
    return 'Remboursements : $amount';
  }

  @override
  String get teacherEarned => 'Votre part';

  @override
  String get teacherPaidBy =>
      'Ventes sur la page de paiement de l\'académie, remboursements déduits. L\'académie vous paie.';

  @override
  String get teacherEditProfile => 'Modifier votre profil';

  @override
  String get teacherProfileSaved => 'Enregistré.';

  @override
  String get tabSchool => 'École';

  @override
  String get tabClassroom => 'Classe';

  @override
  String get schoolSignInTitle => 'Connectez-vous pour voir votre école';

  @override
  String get schoolSignInMessage =>
      'Utilisez le numéro de mobile donné à l\'école. Les parents voient chacun de leurs enfants.';

  @override
  String get schoolNotMemberTitle =>
      'Ce numéro n\'est pas sur la liste de l\'école';

  @override
  String get schoolNotMemberMessage =>
      'Demandez à l\'école d\'ajouter le numéro utilisé pour vous connecter, puis rouvrez cet onglet.';

  @override
  String get schoolNoStudents => 'Aucun élève pour l\'instant';

  @override
  String get schoolNoStudentsMessage =>
      'Demandez à l\'école d\'associer vos enfants à votre numéro.';

  @override
  String get schoolForWorkersTitle =>
      'Onglet réservé aux élèves et aux parents';

  @override
  String get schoolForStaffMessage =>
      'Vos outils de travail sont dans l\'onglet Personnel : pointage, congés, infos du personnel, calendrier et bibliothèque.';

  @override
  String get schoolForTeachersMessage =>
      'Vos outils de travail sont dans l\'onglet Classe : vos classes, le pointage, le calendrier et les examens.';

  @override
  String get schoolOpenStaff => 'Ouvrir Personnel';

  @override
  String get schoolOpenClassroom => 'Ouvrir Classe';

  @override
  String get schoolToday => 'Aujourd\'hui';

  @override
  String schoolTodayDay(String day) {
    return 'Aujourd\'hui, $day';
  }

  @override
  String get schoolNoLessonsToday => 'Pas de cours aujourd\'hui.';

  @override
  String get schoolEverything => 'Votre école';

  @override
  String get schoolHomework => 'Devoirs';

  @override
  String get schoolGrades => 'Notes';

  @override
  String get schoolAttendance => 'Présences';

  @override
  String get schoolTimetable => 'Emploi du temps';

  @override
  String get schoolFees => 'Frais';

  @override
  String get schoolNews => 'Actualités de l\'école';

  @override
  String get schoolNoNews => 'Aucune actualité.';

  @override
  String schoolRoom(String room) {
    return 'Salle $room';
  }

  @override
  String get schoolNoTimetable => 'Pas encore d\'emploi du temps';

  @override
  String get schoolNoTimetableMessage =>
      'L\'école ajoute les cours de la semaine ; ils s\'affichent ici.';

  @override
  String feesDue(String amount) {
    return 'À payer : $amount';
  }

  @override
  String get homeworkDue => 'À rendre';

  @override
  String get homeworkDone => 'Faits';

  @override
  String get homeworkNoneDue => 'Rien à faire. Bravo !';

  @override
  String get homeworkNoneDone => 'Aucun devoir ici pour l\'instant.';

  @override
  String homeworkDueOn(String date) {
    return 'Pour le $date';
  }

  @override
  String get homeworkHandedIn => 'Rendu';

  @override
  String get homeworkLate => 'Rendu en retard';

  @override
  String get homeworkYourWork => 'Travail rendu';

  @override
  String get homeworkMark => 'Note';

  @override
  String get homeworkAnswer => 'Votre réponse';

  @override
  String get homeworkAddPhoto => 'Prendre une photo';

  @override
  String get homeworkAddFile => 'Ajouter un PDF ou une image';

  @override
  String get homeworkRemoveFile => 'Retirer le fichier';

  @override
  String get homeworkFileType =>
      'Envoyez une photo (JPEG, PNG ou WebP) ou un PDF.';

  @override
  String get homeworkFileTooBig =>
      'Fichier trop lourd : photos jusqu\'à 20 MB, PDF jusqu\'à 200 MB.';

  @override
  String get homeworkNeedsSomething =>
      'Écrivez votre réponse ou ajoutez une photo ou un PDF.';

  @override
  String get homeworkSend => 'Rendre';

  @override
  String get homeworkSendAgain => 'Rendre à nouveau';

  @override
  String get homeworkSent => 'Rendu. Votre enseignant le voit dès maintenant.';

  @override
  String get gradesNone => 'Pas encore de notes';

  @override
  String get gradesNoneMessage =>
      'Les résultats s\'affichent ici dès que les enseignants les saisissent.';

  @override
  String get gradesComing => 'Prochainement';

  @override
  String get assessmentExam => 'Examen';

  @override
  String get assessmentQuiz => 'Quiz';

  @override
  String get assessmentAssignment => 'Devoir';

  @override
  String attendanceSince(String date) {
    return 'Depuis le $date';
  }

  @override
  String get attendanceNone =>
      'Aucune absence ni aucun retard. Continuez comme ça !';

  @override
  String get attendancePresent => 'Présent';

  @override
  String get attendanceAbsent => 'Absent';

  @override
  String get attendanceLate => 'En retard';

  @override
  String get attendanceExcused => 'Excusé';

  @override
  String get feesNone => 'Aucuns frais';

  @override
  String get feesNoneMessage =>
      'Les frais ajoutés par l\'école s\'affichent ici, avec un reçu pour chaque paiement.';

  @override
  String get feesStillDue => 'Reste à payer';

  @override
  String get feesPayAtSchool =>
      'Payez à l\'école ; le paiement s\'affiche ici avec son reçu.';

  @override
  String get feeDue => 'À payer';

  @override
  String feeDueOn(String date) {
    return 'À payer avant le $date';
  }

  @override
  String get feePaid => 'Payé';

  @override
  String feePaidOn(String date) {
    return 'Payé le $date';
  }

  @override
  String feePay(String amount) {
    return 'Payer $amount';
  }

  @override
  String get feePaidThanks => 'Paiement effectué. Le reçu est ici.';

  @override
  String get feeReceipt => 'Reçu';

  @override
  String get classroomNotTeacher => 'Réservé aux enseignants de l\'école';

  @override
  String get classroomNotTeacherMessage =>
      'L\'école ajoute les numéros de ses enseignants ; ils se connectent avec et leurs classes s\'affichent ici.';

  @override
  String get classroomClasses => 'Vos classes';

  @override
  String get classroomNoClasses =>
      'Aucune classe : l\'école doit vous ajouter à son emploi du temps.';

  @override
  String get classroomYourClass => 'Votre classe';

  @override
  String classroomStudents(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count élèves',
      one: '$count élève',
    );
    return '$_temp0';
  }

  @override
  String get classroomTakeAttendance => 'Présences';

  @override
  String get classroomWrite => 'Écrire à la classe';

  @override
  String classroomWriteTo(String name) {
    return 'Écrire à $name';
  }

  @override
  String get classroomAssessments => 'Examens et notes';

  @override
  String get classroomGiveHomework => 'Donner un devoir';

  @override
  String get classroomNoHomework => 'Aucun devoir donné.';

  @override
  String get classroomNewAssessment => 'Nouvel examen ou quiz';

  @override
  String get classroomNoAssessments => 'Aucun examen ni quiz.';

  @override
  String classroomHandedIn(int done, int total, int marked) {
    return '$done sur $total rendus · $marked notés';
  }

  @override
  String classroomScored(int count, String max) {
    return 'Notés : $count · sur $max';
  }

  @override
  String classroomOutOf(String max) {
    return 'sur $max';
  }

  @override
  String get classroomSubject => 'Matière';

  @override
  String get classroomTitle => 'Titre';

  @override
  String get classroomInstructions => 'Consignes (facultatif)';

  @override
  String get classroomDue => 'Pour le';

  @override
  String get classroomDate => 'Date';

  @override
  String get classroomChooseDay => 'Choisir';

  @override
  String get classroomFullMark => 'Barème';

  @override
  String get classroomGive => 'Donner';

  @override
  String get classroomAdd => 'Ajouter';

  @override
  String get classroomHomeworkMissing =>
      'Choisissez la matière, écrivez un titre et choisissez la date de remise.';

  @override
  String get classroomHomeworkGiven =>
      'Devoir donné. La classe et les familles sont prévenues.';

  @override
  String get classroomAssessmentMissing =>
      'Choisissez la matière, puis indiquez un titre, le barème et la date.';

  @override
  String get classroomMessage => 'Message';

  @override
  String get classroomMessageMissing => 'Écrivez un titre et le message.';

  @override
  String get classroomMessageSent => 'Envoyé à la classe et aux familles.';

  @override
  String classroomAttendanceOf(String name) {
    return 'Présences : $name';
  }

  @override
  String get classroomNotTaken =>
      'Appel non fait : tout le monde est présent tant que vous ne changez rien.';

  @override
  String get classroomNoStudents => 'Aucun élève dans cette classe.';

  @override
  String get classroomSaveAttendance => 'Enregistrer l\'appel';

  @override
  String get classroomAttendanceSaved =>
      'Enregistré. Les familles des absents et retardataires sont prévenues.';

  @override
  String get classroomNotHandedIn => 'Non rendu';

  @override
  String get classroomMarkHint => 'Ex. 9/10, A ou Excellent';

  @override
  String get classroomFeedback => 'Appréciation (facultatif)';

  @override
  String get classroomMarkMissing => 'Saisissez la note.';

  @override
  String get classroomSaveScores => 'Enregistrer les notes';

  @override
  String get classroomScoresSaved =>
      'Enregistré. Les élèves et les familles sont prévenus des nouvelles notes.';

  @override
  String classroomScoreRange(String max) {
    return 'La note va de 0 à $max.';
  }

  @override
  String taxiNearby(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count taxis près de vous',
      one: '$count taxi près de vous',
      zero: 'Aucun taxi libre près de vous',
    );
    return '$_temp0';
  }

  @override
  String taxiNearest(int minutes) {
    return 'le plus proche à $minutes min';
  }

  @override
  String get taxiWhereFrom => 'D\'où partir ?';

  @override
  String taxiFrom(String place) {
    return 'Départ : $place';
  }

  @override
  String taxiTo(String place) {
    return 'Arrivée : $place';
  }

  @override
  String taxiRequestType(String type) {
    return 'Commander $type';
  }

  @override
  String taxiArrivingIn(int minutes) {
    return 'Arrivée dans $minutes min';
  }

  @override
  String get taxiLive => 'En direct';

  @override
  String get taxiAvailable => 'Disponible pour les courses';

  @override
  String get taxiSearchHint => 'Rechercher un lieu';

  @override
  String get taxiSearchNone => 'Aucun lieu trouvé. Essayez d\'autres mots.';

  @override
  String get taxiChooseOnMap => 'Choisir sur la carte';

  @override
  String get taxiOnMap => 'Placé sur la carte';

  @override
  String get taxiPlaceFailed =>
      'Ce lieu ne peut pas être utilisé. Choisissez-en un autre.';

  @override
  String get assignmentTitle => 'Devoir';

  @override
  String assignmentOutOf(int points) {
    return 'Sur $points points';
  }

  @override
  String assignmentPassScore(int points) {
    return 'Note de passage : $points';
  }

  @override
  String get assignmentWaiting =>
      'Rendu. En attente de la note de votre enseignant.';

  @override
  String get assignmentReturned =>
      'Votre enseignant vous l\'a renvoyé. Modifiez-le et rendez-le à nouveau.';

  @override
  String assignmentGraded(int score, int max) {
    return 'Noté : $score sur $max';
  }

  @override
  String get assignmentBelowPass => 'Sous la note de passage.';

  @override
  String get assignmentFeedback => 'Remarque de votre enseignant';

  @override
  String get liveClass => 'Cours en direct';

  @override
  String get liveClasses => 'Cours en direct';

  @override
  String get liveUpcoming => 'À venir';

  @override
  String get livePast => 'Passés';

  @override
  String get liveNow => 'En cours';

  @override
  String get liveEnded => 'Ce cours en direct est terminé.';

  @override
  String get liveJoin => 'Rejoindre le direct';

  @override
  String get liveJoinSoon =>
      'Vous pourrez le rejoindre 15 minutes avant le début.';

  @override
  String get liveStartsSoon =>
      'Ça commence bientôt. Vous pouvez rejoindre le cours.';

  @override
  String get liveRecording => 'Voir l\'enregistrement';

  @override
  String get liveNone => 'Aucun cours en direct à venir.';

  @override
  String get liveNonePast => 'Aucun cours en direct passé.';

  @override
  String get lockedPreviousNotDone =>
      'Terminez d\'abord ce qui précède dans le cours.';

  @override
  String get lockedAccessEnded => 'Votre accès à ce cours a pris fin.';

  @override
  String get afterPrevious => 'Après le précédent';

  @override
  String get shortAnswerHint => 'Écrivez votre réponse';

  @override
  String get quizReviewTitle => 'Vos réponses';

  @override
  String quizReviewYours(String answer) {
    return 'Votre réponse : $answer';
  }

  @override
  String quizReviewRight(String answer) {
    return 'Bonne réponse : $answer';
  }

  @override
  String get quizReviewNone => 'Sans réponse';

  @override
  String get quizReviewCorrect => 'Juste';

  @override
  String get quizReviewWrong => 'Faux';

  @override
  String get mapNotShown => 'Carte indisponible';

  @override
  String get placesHome => 'Domicile';

  @override
  String get placesWork => 'Travail';

  @override
  String get placesAddHome => 'Ajouter domicile';

  @override
  String get placesAddWork => 'Ajouter travail';

  @override
  String get placesSetHome => 'Définir le domicile';

  @override
  String get placesSetWork => 'Définir le travail';

  @override
  String get placesRecent => 'Récents';

  @override
  String get placesNoSearch =>
      'Choisissez un lieu enregistré, votre position ou un lien de carte.';

  @override
  String get placeFromLink => 'Depuis un lien de carte';

  @override
  String get rideAdjustPickup => 'Ajuster le départ sur la carte';

  @override
  String get rideConfirmPickup => 'Confirmer le départ';

  @override
  String get rideMovePin => 'Déplacez la carte vers votre départ';

  @override
  String rideCarsNearby(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count voitures près de vous',
      one: '$count voiture près de vous',
      zero: 'Aucune voiture libre près de vous',
    );
    return '$_temp0';
  }

  @override
  String taxiDropoffIn(int minutes) {
    return 'Arrivée à destination dans $minutes min';
  }

  @override
  String get rideReceipt => 'Reçu';

  @override
  String get navigateWith => 'Naviguer avec';

  @override
  String get navigateButton => 'Itinéraire';

  @override
  String get navigateToPickup => 'Aller au point de départ';

  @override
  String get navigateToDropoff => 'Aller à la destination';

  @override
  String trackingOnTheWayFrom(String place) {
    return 'En route depuis $place vers vous';
  }

  @override
  String trackingArrivesIn(int minutes) {
    return 'Arrivée dans environ $minutes min';
  }

  @override
  String get certificatePdf => 'Télécharger le PDF';

  @override
  String get certificateShare => 'Partager le certificat';

  @override
  String certificateShareText(String course, String url) {
    return 'Mon certificat pour $course : $url';
  }

  @override
  String cohortStarts(String cohort, String date) {
    return '$cohort · début le $date';
  }

  @override
  String get teacherTabGrading => 'Notation';

  @override
  String get gradingToGrade => 'À noter';

  @override
  String get gradingGraded => 'Notés';

  @override
  String get gradingNone => 'Rien à noter. Bravo !';

  @override
  String get gradingNoneGraded => 'Rien de noté pour l\'instant.';

  @override
  String get gradingSentBackLabel => 'Renvoyé';

  @override
  String gradingScore(int max) {
    return 'Note (sur $max)';
  }

  @override
  String get gradingNote => 'Remarque pour l\'étudiant';

  @override
  String get gradingSave => 'Enregistrer la note';

  @override
  String get gradingSendBack => 'Renvoyer pour un autre essai';

  @override
  String get gradingSaved =>
      'Noté. Votre étudiant le voit dans l\'application.';

  @override
  String get gradingSentBack => 'Renvoyé à votre étudiant.';

  @override
  String get gradingNeedsNote =>
      'Indiquez ce qu\'il faut modifier avant de le renvoyer.';

  @override
  String gradingScoreRange(int max) {
    return 'Saisissez une note de 0 à $max.';
  }

  @override
  String get reportCard => 'Bulletin';

  @override
  String reportPeriod(String from, String to) {
    return 'Du $from au $to';
  }

  @override
  String get reportOverall => 'Moyenne générale';

  @override
  String reportAttendance(int present, int absent, int late, int excused) {
    return 'Présences : $present présent, $absent absent, $late en retard, $excused excusé.';
  }

  @override
  String get reportCardNone => 'Aucune note ce trimestre.';

  @override
  String get classGradebook => 'Carnet de notes';

  @override
  String get gradebookNone => 'Aucun élève dans cette classe.';

  @override
  String get gradebookStudent => 'Élève';

  @override
  String get gradebookAbsent => 'Absent';

  @override
  String get liveCalendar => 'Calendrier';

  @override
  String get liveNoneThisDay => 'Aucun cours en direct ce jour-là.';

  @override
  String liveClassesCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count cours en direct',
      one: '$count cours en direct',
    );
    return '$_temp0';
  }

  @override
  String get calendarPrevious => 'Mois précédent';

  @override
  String get calendarNext => 'Mois suivant';

  @override
  String couponSaves(String discount, String total) {
    return '$discount de réduction : vous payez $total.';
  }

  @override
  String get couponContinue => 'Continuer avec le code promo';

  @override
  String get couponWithout => 'Continuer sans code promo';

  @override
  String get schoolCalendar => 'Calendrier';

  @override
  String get schoolExams => 'Examens';

  @override
  String get schoolBehaviour => 'Comportement';

  @override
  String get calendarMonth => 'Mois';

  @override
  String get calendarList => 'Liste';

  @override
  String get calendarNothingThisDay => 'Rien ce jour-là';

  @override
  String get calendarNothingAhead =>
      'Rien au calendrier dans les prochaines semaines';

  @override
  String get calendarAllDay => 'Toute la journée';

  @override
  String get calendarDayOff => 'Pas d\'école';

  @override
  String get calendarExamDays => 'Jours d\'examen';

  @override
  String get calendarExam => 'Examen';

  @override
  String get calendarStaffOnly => 'Personnel';

  @override
  String calendarDays(String from, String to) {
    return 'Du $from au $to';
  }

  @override
  String calendarItems(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count éléments',
      one: '$count élément',
    );
    return '$_temp0';
  }

  @override
  String get examsComing => 'À venir';

  @override
  String get examsDone => 'Passés';

  @override
  String get examsNone => 'Aucun examen programmé';

  @override
  String get examsNoneMessage =>
      'L\'école publie ici le calendrier des examens.';

  @override
  String examTime(String starts, String ends, int minutes) {
    return '$starts–$ends · $minutes min';
  }

  @override
  String get behaviourPoints => 'Points';

  @override
  String get behaviourMerits => 'Mérites';

  @override
  String get behaviourNotes => 'Remarques';

  @override
  String get behaviourNone => 'Aucun mérite ni remarque';

  @override
  String get behaviourFromSchool => 'De l\'école';

  @override
  String behaviourPointsValue(String points) {
    return '$points points';
  }

  @override
  String get behaviourWrite => 'Ajouter un mérite ou une remarque';

  @override
  String behaviourFor(String name) {
    return 'Pour $name';
  }

  @override
  String get behaviourCategory => 'Catégorie';

  @override
  String get behaviourNoteHint => 'Un mot pour la famille (facultatif)';

  @override
  String get behaviourSaved =>
      'Enregistré. La famille le voit dans l\'application.';

  @override
  String get behaviourChooseCategory => 'Choisissez une catégorie';

  @override
  String get behaviourTakeBack => 'Retirer';

  @override
  String get behaviourTakenBack => 'Retiré';

  @override
  String get behaviourLatest => 'Récents';

  @override
  String get behaviourNoCategories =>
      'L\'école n\'a pas encore défini de catégories de comportement';

  @override
  String classroomDayOff(String title) {
    return 'Pas d\'école : $title. Aucune absence n\'est signalée ce jour-là.';
  }

  @override
  String get schoolBus => 'Bus scolaire';

  @override
  String get busMorningTrip => 'Trajet du matin';

  @override
  String get busAfternoonTrip => 'Trajet de l\'après-midi';

  @override
  String busRouteLine(String route, String plate) {
    return '$route · $plate';
  }

  @override
  String busYourStop(String stop, String time) {
    return 'Arrêt : $stop à $time';
  }

  @override
  String get busNotStarted => 'Le bus n\'est pas encore parti.';

  @override
  String get busOnTheWay => 'En route';

  @override
  String busEtaMinutes(int minutes, String stop) {
    return 'Environ $minutes min jusqu\'à $stop';
  }

  @override
  String get busWaitingPosition => 'En attente de la position du bus…';

  @override
  String get busEnded => 'Ce trajet est terminé.';

  @override
  String busOnSince(String time) {
    return 'Dans le bus depuis $time';
  }

  @override
  String busGotOffAt(String time) {
    return 'Descente à $time';
  }

  @override
  String get busAbsentToday => 'Absence signalée sur ce trajet';

  @override
  String busNoTrips(String name) {
    return 'Pas de bus pour $name';
  }

  @override
  String busNoTripsMessage(String name) {
    return 'L\'école n\'a inscrit $name sur aucune ligne de bus.';
  }

  @override
  String get busStops => 'Arrêts';

  @override
  String get busDutyTitle => 'Service de bus';

  @override
  String get busDutySubtitle => 'Vos lignes et les trajets du jour';

  @override
  String get busDriver => 'Chauffeur';

  @override
  String get busSupervisor => 'Accompagnateur';

  @override
  String busStudents(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count élèves',
      one: '$count élève',
    );
    return '$_temp0';
  }

  @override
  String get busStart => 'Démarrer';

  @override
  String get busOpenTrip => 'Ouvrir';

  @override
  String get busDone => 'Terminé';

  @override
  String get busWaitingDriver => 'C\'est le chauffeur qui démarre ce trajet.';

  @override
  String get busNoRoutes => 'Aucune ligne de bus';

  @override
  String get busNoRoutesMessage =>
      'Vous ne conduisez ni n\'accompagnez aucun bus de l\'école.';

  @override
  String get busSharing =>
      'Votre téléphone partage la position du bus tant que cet écran est ouvert.';

  @override
  String get busLocationOff =>
      'Activez la localisation pour que les familles voient le bus.';

  @override
  String get busMarkOn => 'Monté';

  @override
  String get busMarkOff => 'Descendu';

  @override
  String get busMarkAbsent => 'Absent';

  @override
  String busCounts(int boarded, int off, int absent, int riders) {
    return '$boarded montés · $off descendus · $absent absents · $riders au total';
  }

  @override
  String get busEndTrip => 'Terminer le trajet';

  @override
  String get busEndTitle => 'Terminer le trajet ?';

  @override
  String get busEndMessage =>
      'Les familles ne verront plus le bus sur la carte.';

  @override
  String busTripTitle(String route, String trip) {
    return '$route · $trip';
  }

  @override
  String get libraryTitle => 'Bibliothèque';

  @override
  String get librarySearchHint => 'Titre, auteur ou ISBN';

  @override
  String get libraryAll => 'Tout';

  @override
  String libraryAvailable(int count) {
    return '$count en rayon';
  }

  @override
  String get libraryAllOut => 'Tous les exemplaires sont sortis';

  @override
  String get libraryEbook => 'E-book';

  @override
  String get libraryNoBooks => 'Aucun livre trouvé';

  @override
  String get libraryNoBooksMessage =>
      'Essayez un autre titre, auteur ou catégorie.';

  @override
  String get libraryBorrowed => 'Livres empruntés';

  @override
  String libraryShelf(String shelf) {
    return 'Rayon $shelf';
  }

  @override
  String libraryCopies(int available, int copies) {
    return '$available sur $copies en rayon';
  }

  @override
  String get libraryRead => 'Lire l\'e-book';

  @override
  String get libraryReserve => 'Réserver';

  @override
  String get libraryReserveFor => 'Réserver pour';

  @override
  String libraryReservedReady(String date) {
    return 'Mis de côté pour vous à la bibliothèque jusqu\'au $date.';
  }

  @override
  String get libraryReservedWaiting =>
      'Réservé. Nous vous préviendrons dès qu\'un exemplaire sera mis de côté.';

  @override
  String libraryHoldReady(String name, String date) {
    return 'Mis de côté pour $name jusqu\'au $date';
  }

  @override
  String libraryHoldWaiting(String name) {
    return '$name attend un exemplaire';
  }

  @override
  String get libraryCancelHold => 'Annuler la réservation';

  @override
  String get libraryOutNow => 'En cours';

  @override
  String libraryDue(String date) {
    return 'À rendre le $date';
  }

  @override
  String libraryOverdue(String date) {
    return 'En retard depuis le $date';
  }

  @override
  String get libraryReservedSection => 'Réservés';

  @override
  String get libraryReturned => 'Déjà rendus';

  @override
  String libraryReturnedOn(String date) {
    return 'Rendu le $date';
  }

  @override
  String get libraryNoLoans => 'Aucun livre emprunté';

  @override
  String get libraryNoLoansMessage =>
      'Les livres prêtés au comptoir de la bibliothèque s\'affichent ici avec leur date de retour.';

  @override
  String libraryLoanDays(int days) {
    return 'Durée du prêt : $days jours.';
  }

  @override
  String get libraryAbout => 'À propos du livre';

  @override
  String get schoolMessages => 'Messages';

  @override
  String get schoolMessagesWithTeachers => 'Avec vos enseignants';

  @override
  String get schoolMessagesWithFamilies => 'Avec les familles de vos classes';

  @override
  String get schoolMessagesOff =>
      'Votre école n\'a pas activé les messages entre enseignants et familles.';

  @override
  String get schoolMessagesOffice => 'Administration de l\'école';

  @override
  String get schoolMessagesOfficeHint => 'Écrivez à l\'école à tout moment.';

  @override
  String get schoolMessagesTeachers => 'Enseignants';

  @override
  String get schoolMessagesFamilies => 'Parents et élèves';

  @override
  String schoolMessagesParentOf(String names) {
    return 'Parent de $names';
  }

  @override
  String get schoolMessagesClassTeacher => 'Professeur principal';

  @override
  String get schoolMessagesTeacherFirst =>
      'L\'enseignant écrit en premier ; vous pourrez ensuite répondre.';

  @override
  String schoolMessagesHours(String days, String from, String to) {
    return 'Envoi de messages possible : $days, de $from à $to.';
  }

  @override
  String schoolMessagesOpensAt(String when) {
    return 'Vous pourrez de nouveau écrire : $when.';
  }

  @override
  String get schoolMessagesClosed => 'L\'école a fermé cette discussion.';

  @override
  String get schoolMessagesNotAllowed =>
      'L\'école n\'autorise pas les messages ici pour le moment.';

  @override
  String get schoolMessagesTextOnly =>
      'L\'école autorise uniquement les messages texte.';

  @override
  String get schoolMessagesAdminReads =>
      'L\'administration de l\'école peut lire cette discussion.';

  @override
  String get schoolMessagesPrivate =>
      'Cette discussion est privée : l\'école ne la lit que si l\'un de ses messages est signalé.';

  @override
  String get schoolMessagesNone => 'Personne à qui écrire pour l\'instant.';

  @override
  String get schoolMessagesWriteClass => 'Écrire à toute une classe';

  @override
  String classMessageTitle(String name) {
    return 'Écrire à $name';
  }

  @override
  String get classMessageTo => 'Envoyer à';

  @override
  String get classMessageParents => 'Parents';

  @override
  String get classMessageStudents => 'Élèves';

  @override
  String get classMessageFamilies => 'Parents et élèves';

  @override
  String get classMessageHint =>
      'Chacun le reçoit individuellement, et les réponses ne parviennent qu\'à vous.';

  @override
  String classMessageSent(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Envoyé à $count personnes.',
      one: 'Envoyé à $count personne.',
    );
    return '$_temp0';
  }

  @override
  String classMessageNotInApp(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other:
          '$count personnes ne se sont pas encore connectées à l\'application.',
      one: '$count personne ne s\'est pas encore connectée à l\'application.',
    );
    return '$_temp0';
  }

  @override
  String get classMessageMissing => 'Écrivez d\'abord le message.';

  @override
  String get checkinTitle => 'Pointage';

  @override
  String get checkinButton => 'Pointer l\'arrivée';

  @override
  String get checkoutButton => 'Pointer le départ';

  @override
  String get checkinCardTitle => 'Aujourd\'hui à l\'école';

  @override
  String get checkinStateNotYet => 'Arrivée non pointée';

  @override
  String get checkinStateIn => 'Arrivée pointée';

  @override
  String get checkinStateLeft => 'Départ pointé';

  @override
  String get checkinStateAbsent => 'Absent';

  @override
  String get checkinStateExcused => 'Excusé';

  @override
  String get checkinStateLeave => 'En congé';

  @override
  String get checkinStateOff => 'Pas un jour d\'école';

  @override
  String checkinInAt(String time) {
    return 'Arrivée à $time';
  }

  @override
  String checkinOutAt(String time) {
    return 'Départ à $time';
  }

  @override
  String get checkinLate => 'En retard';

  @override
  String get checkinLeftEarly => 'Départ anticipé';

  @override
  String checkinTimes(String starts, String ends, String late) {
    return '$starts–$ends · retard dès $late';
  }

  @override
  String get checkinCodeLabel => 'Code du portail';

  @override
  String get checkinCodeHint =>
      'Les six chiffres affichés sur l\'écran de l\'école, au portail';

  @override
  String get checkinWithLocation => 'Utiliser ma position';

  @override
  String get checkinBothNote =>
      'Votre école demande le code du portail et votre position.';

  @override
  String get checkinLocating => 'Recherche de votre position…';

  @override
  String get checkinLocationOff =>
      'Activez la localisation du téléphone pour pointer.';

  @override
  String get checkinLocationDenied =>
      'Autorisez l\'application à utiliser votre position pour pointer.';

  @override
  String get checkinLocationFailed => 'Position introuvable. Réessayez.';

  @override
  String checkinDoneOnTime(String time) {
    return 'Arrivée pointée à $time, à l\'heure.';
  }

  @override
  String checkinDoneLate(String time) {
    return 'Arrivée pointée à $time : en retard.';
  }

  @override
  String checkinDoneOut(String time) {
    return 'Départ pointé à $time.';
  }

  @override
  String checkinDoneEarly(String time) {
    return 'Départ pointé à $time, avant la fin de la journée.';
  }

  @override
  String get checkinMonth => 'Ce mois-ci';

  @override
  String get checkinCountPresent => 'Présences';

  @override
  String get checkinCountAbsent => 'Absences';

  @override
  String get checkinNoDays => 'Aucun jour d\'école ce mois-ci pour l\'instant.';

  @override
  String checkinCorrected(String reason) {
    return 'Corrigé par l\'école : $reason';
  }

  @override
  String get checkinOff =>
      'Votre école n\'utilise pas le pointage dans l\'application.';

  @override
  String get checkinNotSchoolDay =>
      'Aujourd\'hui n\'est pas un de vos jours d\'école.';

  @override
  String get checkinAtGate => 'Au portail';

  @override
  String get tabStaff => 'Personnel';

  @override
  String get staffNotStaff => 'Réservé au personnel de l\'école';

  @override
  String get staffNotStaffMessage =>
      'L\'école ajoute les numéros de son personnel ; il se connecte avec et son travail s\'affiche ici.';

  @override
  String get staffWork => 'Votre travail';

  @override
  String staffDays(String days) {
    return 'Jours : $days';
  }

  @override
  String staffHours(String starts, String ends) {
    return 'Horaires : $starts–$ends';
  }

  @override
  String get staffDuties => 'Missions';

  @override
  String get staffLeave => 'Demandes de congé';

  @override
  String get staffNews => 'Infos du personnel';

  @override
  String get staffNoNews => 'Aucune info du personnel.';

  @override
  String get leaveAsk => 'Demander un congé';

  @override
  String get leaveKind => 'Type de congé';

  @override
  String get leaveSick => 'Maladie';

  @override
  String get leaveAnnual => 'Annuel';

  @override
  String get leaveOther => 'Autre';

  @override
  String get leaveFirstDay => 'Premier jour';

  @override
  String get leaveLastDay => 'Dernier jour';

  @override
  String get leaveNote => 'Note (facultatif)';

  @override
  String get leaveAddPhoto => 'Photo d\'un document';

  @override
  String get leaveAddFile => 'PDF';

  @override
  String get leaveSend => 'Envoyer la demande';

  @override
  String get leaveSent => 'Envoyée. L\'école répond dans l\'application.';

  @override
  String get leaveNone => 'Aucune demande de congé.';

  @override
  String leaveDays(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count jours',
      one: '$count jour',
    );
    return '$_temp0';
  }

  @override
  String get leavePending => 'En attente';

  @override
  String get leaveApproved => 'Approuvé';

  @override
  String get leaveRefused => 'Refusé';

  @override
  String get leaveCancelled => 'Retirée';

  @override
  String get leaveWithdraw => 'Retirer';

  @override
  String leaveSchoolNote(String note) {
    return 'L\'école : $note';
  }

  @override
  String leaveDates(String from, String to) {
    return '$from – $to';
  }

  @override
  String get leaveDatesOrder =>
      'Le dernier jour ne peut pas précéder le premier.';

  @override
  String get classroomSyllabus => 'Programme';

  @override
  String get syllabusNone => 'Pas encore de programme pour cette classe';

  @override
  String get syllabusNoneMessage =>
      'L\'école rédige le programme de chaque matière. Il s\'affiche ici une fois prêt.';

  @override
  String syllabusCovered(int covered, int total, int percent) {
    return '$covered sur $total traités ($percent %)';
  }

  @override
  String syllabusPlanned(int percent) {
    return 'Prévu : $percent % à ce jour';
  }

  @override
  String syllabusBehind(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count leçons de retard sur le programme',
      one: '$count leçon de retard sur le programme',
    );
    return '$_temp0';
  }

  @override
  String get syllabusOnPlan => 'Dans les temps';

  @override
  String get syllabusAhead => 'En avance';

  @override
  String syllabusPlanNow(String topic) {
    return 'Prévu en ce moment : $topic';
  }

  @override
  String syllabusDays(String from, String to) {
    return '$from – $to';
  }

  @override
  String syllabusCoveredOn(String date) {
    return 'Traité le $date';
  }

  @override
  String get syllabusNotCovered => 'Pas encore traité';

  @override
  String get syllabusMarkCovered => 'Marquer traité';

  @override
  String get syllabusUnmark => 'Non traité';

  @override
  String get syllabusCoveredDay => 'Traité le';

  @override
  String get syllabusNote => 'Note (facultatif)';

  @override
  String get classroomReports => 'Signalements à l\'école';

  @override
  String get classroomReportsHint =>
      'Sur vos élèves et classes : brouillons, envoyés, renvoyés et approuvés';

  @override
  String get reportsDrafts => 'Brouillons';

  @override
  String get reportsSent => 'Envoyés';

  @override
  String get reportsReturned => 'Renvoyés';

  @override
  String get reportsApproved => 'Approuvés';

  @override
  String get reportsNone => 'Aucun rapport ici';

  @override
  String get reportsWrite => 'Rédiger un rapport';

  @override
  String get reportsTemplate => 'Modèle';

  @override
  String get reportsNoTemplates =>
      'L\'école n\'a pas encore créé ses modèles de rapport.';

  @override
  String get reportsClass => 'Classe';

  @override
  String get reportsStudent => 'Élève';

  @override
  String get reportsSubject => 'Matière (facultatif)';

  @override
  String get reportsNoSubject => 'Aucune matière';

  @override
  String get reportsStart => 'Commencer le rapport';

  @override
  String get reportsChooseMissing =>
      'Choisissez un modèle, une classe et, pour un rapport sur un élève, l\'élève.';

  @override
  String get reportsSaveDraft => 'Enregistrer';

  @override
  String get reportsSend => 'Envoyer à l\'école';

  @override
  String get reportsNoteForSchool => 'Un mot pour l\'école (facultatif)';

  @override
  String get reportsDraftSaved => 'Brouillon enregistré.';

  @override
  String get reportsSentDone => 'Envoyé à l\'école.';

  @override
  String get reportsDelete => 'Supprimer le brouillon';

  @override
  String get reportsDeleteConfirm => 'Supprimer ce brouillon ?';

  @override
  String get reportsDeleted => 'Brouillon supprimé.';

  @override
  String get reportsRead => 'Lu par l\'école';

  @override
  String get reportsNotRead => 'Pas encore lu';

  @override
  String get reportsShared => 'Partagé avec les parents';

  @override
  String get reportsFromSchool => 'L\'école';

  @override
  String get reportsFromYou => 'Vous';

  @override
  String get reportsComments => 'Commentaires';

  @override
  String get reportsLocked =>
      'Ce rapport est entre les mains de l\'école. Vous pourrez le modifier si elle vous le renvoie.';

  @override
  String get reportsReturnedBanner =>
      'L\'école demande des modifications : lisez son commentaire, corrigez le rapport et renvoyez-le.';

  @override
  String reportsRatingOf(int value) {
    return '$value sur 5';
  }

  @override
  String reportsPeriod(String from, String to) {
    return '$from – $to';
  }

  @override
  String reportsRequiredMissing(String label) {
    return 'Remplissez « $label » avant d\'envoyer.';
  }

  @override
  String get schoolReports => 'Rapports des enseignants';

  @override
  String get schoolReportsNone => 'Aucun rapport partagé';

  @override
  String get schoolReportsNoneMessage =>
      'Quand l\'école partage un rapport d\'enseignant sur votre enfant, il s\'affiche ici.';

  @override
  String schoolReportsBy(String name) {
    return 'Par $name';
  }

  @override
  String get schoolReportsParentsOnly =>
      'L\'école les partage avec les parents de l\'élève.';

  @override
  String get syllabusSaved => 'Enregistré.';

  @override
  String get bundles => 'Packs';

  @override
  String bundleCourseCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count cours',
      one: '$count cours',
    );
    return '$_temp0';
  }

  @override
  String bundleInsteadOf(String price) {
    return 'Au lieu de $price';
  }

  @override
  String get bundlePrice => 'Prix du pack';

  @override
  String get bundleBuy => 'Acheter le pack';

  @override
  String get bundleCoursesIn => 'Cours inclus dans ce pack';

  @override
  String bundleOwnedSome(int count) {
    return 'Vous avez déjà $count de ces cours : vous les gardez, et le pack ajoute les autres.';
  }

  @override
  String get bundleOwned => 'Vous avez tous les cours de ce pack.';

  @override
  String get bundleEnrolled =>
      'Vous avez accès à tous les cours du pack. Bon apprentissage !';

  @override
  String get bundleMyCourses => 'Voir Mes cours';

  @override
  String get bundleAlsoIn => 'Aussi dans un pack';

  @override
  String get bundleNotSold =>
      'Ce pack ne peut pas être acheté dans l\'application.';

  @override
  String get loadingBundle => 'Chargement du pack…';

  @override
  String get couponFree =>
      'Le code promo le rend gratuit : vous ne payez rien.';

  @override
  String get couponEnrollFree => 'S\'inscrire gratuitement';

  @override
  String get attemptAwaitingResults => 'Résultats à la clôture de l\'examen';

  @override
  String get learningPaths => 'Parcours de formation';

  @override
  String get noLearningPaths => 'Aucun parcours pour l\'instant';

  @override
  String pathProgress(int done, int total) {
    return '$done cours terminés sur $total';
  }

  @override
  String get pathInOrder => 'Suivez ces cours dans l\'ordre';

  @override
  String get pathLocked => 'S\'ouvre après le cours précédent';

  @override
  String get courseDoneLabel => 'Terminé';

  @override
  String get prerequisitesTitle => 'Terminez d\'abord ces cours';

  @override
  String get prerequisitesHint =>
      'Vous pourrez vous inscrire après les avoir terminés.';

  @override
  String finalScore(int score) {
    return 'Note finale : $score %';
  }

  @override
  String finalScoreNeeded(int score, int min) {
    return 'Note finale : $score % · $min % requis pour terminer';
  }

  @override
  String get achievementsTitle => 'Points et badges';

  @override
  String pointsCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count points',
      one: '$count point',
    );
    return '$_temp0';
  }

  @override
  String streakDays(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Série de $count jours',
      one: 'Série de $count jour',
    );
    return '$_temp0';
  }

  @override
  String bestStreak(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Meilleure série : $count jours',
      one: 'Meilleure série : $count jour',
    );
    return '$_temp0';
  }

  @override
  String get badgesTitle => 'Badges';

  @override
  String get badgeNotYet => 'À obtenir';

  @override
  String get badgeFirstLesson => 'Première leçon';

  @override
  String get badgeFirstQuiz => 'Premier quiz réussi';

  @override
  String get badgePerfectQuiz => 'Quiz parfait';

  @override
  String get badgeFirstAssignment => 'Premier devoir';

  @override
  String get badgeStreak7 => '7 jours d\'affilée';

  @override
  String get badgeCourseCompleted => 'Cours terminé';

  @override
  String get badgePathCompleted => 'Parcours terminé';

  @override
  String get badgePoints500 => '500 points';

  @override
  String get leaderboardTitle => 'Classement';

  @override
  String get leaderboardCourse => 'Cours';

  @override
  String get leaderboardCohort => 'Ma promo';

  @override
  String leaderboardRank(int rank, int total) {
    return 'Vous êtes #$rank sur $total';
  }

  @override
  String get leaderboardEmpty => 'Personne au classement pour l\'instant';

  @override
  String get leaderboardPrivacy =>
      'Seuls les prénoms et une initiale sont affichés.';

  @override
  String get leaderboardYou => 'Vous';

  @override
  String get myNotes => 'Mes notes';

  @override
  String get notesTitle => 'Notes';

  @override
  String get notesPrivate => 'Vos notes ne sont visibles que par vous.';

  @override
  String get noNotes => 'Aucune note';

  @override
  String get noteHint => 'Écrivez une note pour vous';

  @override
  String get addNote => 'Ajouter une note';

  @override
  String noteAt(String time) {
    return 'À $time';
  }

  @override
  String get editNote => 'Modifier la note';

  @override
  String get deleteNote => 'Supprimer la note';

  @override
  String get bookmarkLesson => 'Ajouter un marque-page';

  @override
  String get removeBookmark => 'Retirer le marque-page';

  @override
  String get bookmarksTitle => 'Marque-pages';

  @override
  String get lessonDiscussion => 'Discussion';

  @override
  String discussionCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count questions',
      one: '$count question',
      zero: 'Aucune question pour l\'instant',
    );
    return '$_temp0';
  }

  @override
  String get askAboutLesson => 'Poser une question sur cette leçon';

  @override
  String get pinnedLabel => 'Épinglée';

  @override
  String get pinQuestion => 'Épingler';

  @override
  String get unpinQuestion => 'Désépingler';

  @override
  String get deleteQuestion => 'Supprimer la question';

  @override
  String get deleteAnswer => 'Supprimer la réponse';

  @override
  String get deleteConfirm => 'Supprimer ? Cette action est irréversible.';

  @override
  String get examLabel => 'Examen';

  @override
  String examOpensAt(String time) {
    return 'Ouvre : $time';
  }

  @override
  String examClosesAt(String time) {
    return 'Ferme : $time';
  }

  @override
  String get examNotOpen => 'Cet examen n\'est pas encore ouvert';

  @override
  String get examClosed => 'Cet examen est fermé';

  @override
  String get examResume => 'Reprendre l\'examen';

  @override
  String examResultsAt(String time) {
    return 'Vos résultats s\'afficheront : $time';
  }

  @override
  String get examTimeUp =>
      'Temps écoulé : vos réponses sont arrivées trop tard.';

  @override
  String get examTimedHint =>
      'Le temps continue de s\'écouler si vous quittez l\'application.';

  @override
  String get rubricTitle => 'Grille d\'évaluation';

  @override
  String rubricPoints(int points, int max) {
    return '$points sur $max';
  }

  @override
  String rubricLevelPoints(String level, int points) {
    return '$level · $points';
  }

  @override
  String get rubricChooseAll => 'Choisissez un niveau pour chaque critère';

  @override
  String rubricTotal(int score, int max) {
    return 'Note : $score sur $max';
  }

  @override
  String tryOf(int attempt, int total) {
    return 'Essai $attempt sur $total';
  }

  @override
  String triesLeft(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Vous pouvez le rendre encore $count fois.',
      one: 'Vous pouvez le rendre encore une fois.',
      zero: 'Vous ne pouvez plus le rendre.',
    );
    return '$_temp0';
  }

  @override
  String get handInAgain => 'Rendre à nouveau';

  @override
  String get tabParent => 'Parent';

  @override
  String get parentNotParentTitle => 'Réservé aux parents de l\'école';

  @override
  String get parentNotParentMessage =>
      'L\'école n\'a pas ajouté ce numéro comme parent. Demandez-lui de l\'associer à vos enfants.';

  @override
  String get parentChildrenTitle => 'Vos enfants sont dans l\'onglet Parent';

  @override
  String get parentChildrenMessage =>
      'La journée de chaque enfant, les autorisations à signer, les absences à excuser et qui vient les chercher.';

  @override
  String get parentOpen => 'Ouvrir l\'onglet Parent';

  @override
  String parentDayOff(String title) {
    return 'Pas d\'école aujourd\'hui : $title';
  }

  @override
  String parentPicksUpToday(String name) {
    return 'Sortie aujourd\'hui avec : $name';
  }

  @override
  String get parentAtTheGate => 'Au portail';

  @override
  String parentHomeworkDue(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count devoirs à rendre',
      one: '$count devoir à rendre',
      zero: 'Aucun devoir à rendre',
    );
    return '$_temp0';
  }

  @override
  String get parentLatestGrades => 'Dernières notes';

  @override
  String parentBehaviourPoints(int points) {
    return '$points points';
  }

  @override
  String get parentLibraryBooks => 'Livres de la bibliothèque';

  @override
  String parentBookDue(String date) {
    return 'À rendre le $date';
  }

  @override
  String parentBookOverdue(String date) {
    return 'En retard depuis le $date';
  }

  @override
  String get parentBusOnTheWay => 'Le bus est en route';

  @override
  String get parentComing => 'Prochainement';

  @override
  String parentEverything(String name) {
    return 'Tout sur $name';
  }

  @override
  String get parentSlips => 'Autorisations';

  @override
  String parentSlipsWaiting(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count à signer',
      one: '$count à signer',
      zero: 'Rien à signer',
    );
    return '$_temp0';
  }

  @override
  String get parentExcuses => 'Justificatifs d\'absence';

  @override
  String get parentExcusesSubtitle => 'Un ou plusieurs jours, avec le motif';

  @override
  String get parentPickup => 'Qui vient chercher';

  @override
  String parentPickupPeople(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count personnes',
      one: '$count personne',
      zero: 'Personne pour l\'instant',
    );
    return '$_temp0';
  }

  @override
  String parentReportsCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count partagés',
      one: '$count partagé',
      zero: 'Aucun partagé',
    );
    return '$_temp0';
  }

  @override
  String slipDue(String date) {
    return 'Répondre avant le $date';
  }

  @override
  String get slipClosed => 'Clôturée';

  @override
  String slipFee(String note) {
    return 'Frais : $note';
  }

  @override
  String get slipYes => 'Oui, j\'accepte';

  @override
  String get slipNo => 'Non';

  @override
  String slipSignedYes(String name) {
    return 'Accord signé par $name';
  }

  @override
  String slipSignedNo(String name) {
    return 'Refus signé par $name';
  }

  @override
  String get slipNotAnswered => 'Sans réponse';

  @override
  String slipAgree(String child, String title) {
    return '$child peut participer : $title.';
  }

  @override
  String slipDecline(String child, String title) {
    return '$child ne participera pas : $title.';
  }

  @override
  String get slipYourName => 'Votre nom';

  @override
  String get slipSign => 'Signer';

  @override
  String get slipSigned => 'Signé. L\'école voit votre réponse.';

  @override
  String get slipsNone => 'Aucune autorisation.';

  @override
  String get slipNameNeeded => 'Signez avec votre nom.';

  @override
  String get excuseNew => 'Excuser une absence';

  @override
  String get excuseFirstDay => 'Premier jour';

  @override
  String get excuseLastDay => 'Dernier jour';

  @override
  String get excuseReason => 'Motif';

  @override
  String get excuseAddPhoto => 'Photo d\'un mot';

  @override
  String get excuseAddFile => 'PDF';

  @override
  String get excuseSend => 'Envoyer à l\'école';

  @override
  String get excuseSent => 'Envoyé. L\'école répondra dans l\'application.';

  @override
  String get excuseReasonNeeded => 'Indiquez le motif.';

  @override
  String get excusePending => 'En attente';

  @override
  String get excuseAccepted => 'Excusée';

  @override
  String get excuseDeclined => 'Refusée';

  @override
  String get excuseWithdrawn => 'Retirée';

  @override
  String get excuseWithdraw => 'Retirer';

  @override
  String get excusesNone => 'Aucun justificatif envoyé.';

  @override
  String excuseSchoolNote(String note) {
    return 'L\'école : $note';
  }

  @override
  String pickupIntro(String name) {
    return 'Les personnes autorisées à venir chercher $name à l\'école. L\'école consulte cette liste au portail.';
  }

  @override
  String get pickupNone => 'Personne sur la liste pour l\'instant.';

  @override
  String get pickupAdd => 'Ajouter une personne';

  @override
  String get pickupName => 'Nom';

  @override
  String get pickupRelation => 'Lien';

  @override
  String get pickupPhone => 'Téléphone';

  @override
  String get pickupPhoto => 'Ajouter une photo';

  @override
  String get pickupRemove => 'Retirer';

  @override
  String get pickupSaved => 'Enregistré. L\'école voit la liste.';

  @override
  String get pickupNameNeeded => 'Indiquez son nom.';

  @override
  String get pickupOneDay => 'Pour un seul jour';

  @override
  String get pickupOneDayIntro =>
      'Quelqu\'un d\'autre vient un jour ? Prévenez l\'école : elle le voit sur le tableau de ce jour-là.';

  @override
  String get pickupDay => 'Jour';

  @override
  String get pickupNote => 'Mot pour l\'école';

  @override
  String get pickupTell => 'Prévenir l\'école';

  @override
  String get pickupTold => 'L\'école le voit sur le tableau de ce jour-là.';

  @override
  String pickupNoteLine(String date, String name) {
    return '$date : $name';
  }

  @override
  String get pickupTakeBack => 'Retirer';

  @override
  String get staffPayslips => 'Mes fiches de paie';

  @override
  String get payslipsNone =>
      'Aucune fiche de paie. Elles s\'affichent ici une fois validées par l\'école.';

  @override
  String get payslipsByHand =>
      'L\'école saisit les salaires à la main : elle paie en espèces ou par virement et le note ici.';

  @override
  String get payslipUnpaid => 'Pas encore payée';

  @override
  String get payslipPartPaid => 'Payée en partie';

  @override
  String get payslipPaid => 'Payée';

  @override
  String payslipNetLine(String amount) {
    return 'Net $amount';
  }

  @override
  String get payslipBase => 'Salaire de base';

  @override
  String get payslipBonus => 'Prime';

  @override
  String get payslipDeduction => 'Retenue';

  @override
  String payslipAbsences(int count) {
    return 'Absences ($count)';
  }

  @override
  String payslipLateness(int count) {
    return 'Retards ($count)';
  }

  @override
  String get payslipAdvance => 'Avance récupérée';

  @override
  String get payslipGross => 'Brut';

  @override
  String get payslipDeductions => 'Retenues';

  @override
  String get payslipNet => 'Net à payer';

  @override
  String get payslipPaidSoFar => 'Payé';

  @override
  String get payslipLeft => 'Reste à payer';

  @override
  String get payslipPayments => 'Paiements';

  @override
  String payslipCash(String date) {
    return 'Espèces, $date';
  }

  @override
  String payslipBank(String date) {
    return 'Virement, $date';
  }

  @override
  String payslipDays(
    int working,
    int present,
    int absent,
    int late,
    int leave,
  ) {
    return 'Jours ouvrés : $working · présences : $present · absences : $absent · retards : $late · congés : $leave';
  }

  @override
  String get payslipViewPdf => 'Voir le PDF';

  @override
  String get payslipDownloadPdf => 'Télécharger le PDF';

  @override
  String get payslipAdvances => 'Avances';

  @override
  String payslipAdvanceLine(
    String amount,
    String date,
    String instalment,
    String left,
  ) {
    return '$amount versés le $date · $instalment par mois · reste $left';
  }

  @override
  String get uniRegister => 'Inscription au semestre';

  @override
  String get uniTimetable => 'Mon emploi du temps';

  @override
  String get uniResults => 'Résultats';

  @override
  String get uniTranscript => 'Relevé de notes';

  @override
  String get uniStudyPlan => 'Plan d\'études';

  @override
  String get uniGpa => 'GPA';

  @override
  String uniCreditsOf(String earned, String required) {
    return '$earned crédits sur $required';
  }

  @override
  String uniCredits(String credits) {
    return '$credits crédits';
  }

  @override
  String uniAdvisor(String name) {
    return 'Conseiller : $name';
  }

  @override
  String get uniNoProgram =>
      'Aucun cursus pour l\'instant : l\'université l\'ajoutera.';

  @override
  String get uniStatusDraft => 'Non envoyée';

  @override
  String get uniStatusSubmitted => 'Chez votre conseiller';

  @override
  String get uniStatusApproved => 'Approuvée';

  @override
  String get uniStatusReturned => 'Renvoyée';

  @override
  String uniPhaseBefore(String date) {
    return 'Les inscriptions ouvrent le $date';
  }

  @override
  String uniPhaseOpen(String date) {
    return 'Inscriptions ouvertes jusqu\'au $date';
  }

  @override
  String uniPhaseDrop(String date) {
    return 'Abandon d\'un cours possible jusqu\'au $date';
  }

  @override
  String get uniPhaseClosed => 'Les inscriptions pour ce semestre sont closes';

  @override
  String uniCreditsRange(String taken, String min, String max) {
    return '$taken crédits · de $min à $max par semestre';
  }

  @override
  String get uniMySections => 'Mes sections';

  @override
  String get uniOffered => 'Sections proposées';

  @override
  String get uniAdd => 'Ajouter';

  @override
  String get uniJoinWaitlist => 'Rejoindre la liste d\'attente';

  @override
  String get uniDrop => 'Abandonner';

  @override
  String uniDropConfirm(String course) {
    return 'Abandonner $course ?';
  }

  @override
  String uniSeatsLeft(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count places restantes',
      one: '$count place restante',
      zero: 'Complet',
    );
    return '$_temp0';
  }

  @override
  String get uniEnrolPending => 'En attente d\'approbation';

  @override
  String get uniEnrolEnrolled => 'Inscription validée';

  @override
  String get uniEnrolWaitlisted => 'Liste d\'attente';

  @override
  String get uniSubmit => 'Envoyer à mon conseiller';

  @override
  String get uniSubmitted => 'Envoyé à votre conseiller.';

  @override
  String uniAdvisorNote(String note) {
    return 'Votre conseiller : $note';
  }

  @override
  String get uniReadOnly => 'Seul l\'étudiant peut modifier l\'inscription.';

  @override
  String get uniNoSections => 'Aucune section ce semestre pour l\'instant.';

  @override
  String get uniNoLectures => 'Aucun cours ce semestre.';

  @override
  String get uniNoLecturesToday => 'Pas de cours aujourd\'hui.';

  @override
  String uniTermGpa(String gpa) {
    return 'GPA du semestre : $gpa';
  }

  @override
  String get uniCumulative => 'GPA cumulé';

  @override
  String get uniNoResults => 'Pas encore de résultats.';

  @override
  String get uniOpenPdf => 'Ouvrir le PDF';

  @override
  String get uniPlanDone => 'Validés';

  @override
  String get uniPlanInProgress => 'En cours';

  @override
  String get uniPlanLeft => 'Restants';

  @override
  String uniPlanCredits(
    String done,
    String inProgress,
    String left,
    String required,
  ) {
    return '$done validés · $inProgress en cours · $left restants sur $required crédits';
  }

  @override
  String uniYear(int year) {
    return 'Année $year';
  }

  @override
  String get uniElective => 'Optionnel';

  @override
  String uniStudents(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count étudiants',
      one: '$count étudiant',
    );
    return '$_temp0';
  }

  @override
  String get uniAdvisees => 'Mes étudiants suivis';

  @override
  String uniAdviseesWaiting(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count inscriptions vous attendent',
      one: '$count inscription vous attend',
      zero: 'Rien ne vous attend',
    );
    return '$_temp0';
  }

  @override
  String get uniNoTeaching =>
      'Aucune section ce semestre : l\'université doit vous y ajouter comme enseignant.';

  @override
  String get uniPublished => 'Résultats publiés';

  @override
  String get uniPublish => 'Publier les résultats';

  @override
  String get uniPublishConfirm =>
      'Les étudiants et leurs parents voient les notes et sont prévenus.';

  @override
  String get uniSaveGrades => 'Enregistrer les notes';

  @override
  String get uniGradesSaved => 'Notes enregistrées.';

  @override
  String get uniResultsPublished => 'Publiés. Les étudiants sont prévenus.';

  @override
  String get uniMark => 'Note (%)';

  @override
  String get uniGrade => 'Note';

  @override
  String get uniNoGrade => 'Sans note';

  @override
  String get uniApprove => 'Approuver';

  @override
  String get uniSendBack => 'Renvoyer';

  @override
  String get uniNoteHint => 'Remarque pour l\'étudiant (facultatif)';

  @override
  String get uniApproved => 'Approuvée. L\'étudiant est prévenu.';

  @override
  String get uniSentBack => 'Renvoyée. L\'étudiant est prévenu.';

  @override
  String get uniNoAdvisees => 'Aucun étudiant à suivre ce semestre.';

  @override
  String get uniAttendanceSaved => 'Présences enregistrées.';

  @override
  String get hubSignInIntro =>
      'Connectez-vous avec le numéro de mobile ou l\'e-mail ajouté par l\'entreprise pour laquelle vous livrez.';

  @override
  String get hubCompaniesTitle => 'Vos entreprises';

  @override
  String get hubCompaniesIntro =>
      'Choisissez l\'entreprise pour laquelle vous livrez maintenant.';

  @override
  String get hubNoCompaniesTitle => 'Aucune entreprise';

  @override
  String get hubNoCompaniesMessage =>
      'Aucune entreprise n\'a encore ajouté votre numéro ou e-mail comme livreur sur Yallapp Courier. Demandez à l\'entreprise pour laquelle vous livrez de le faire, puis vérifiez à nouveau.';

  @override
  String get hubCheckAgain => 'Vérifier à nouveau';

  @override
  String hubJobsWaiting(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count missions en attente',
      one: '$count mission en attente',
      zero: 'Aucune mission en attente',
    );
    return '$_temp0';
  }

  @override
  String get hubOffDuty => 'Hors service';

  @override
  String get hubPaused => 'Suspension par l\'entreprise';

  @override
  String hubPausedMessage(String company) {
    return '$company a suspendu votre activité de livreur. Demandez-lui de la réactiver.';
  }

  @override
  String hubCompanyGone(String company) {
    return '$company ne fait plus partie de vos entreprises.';
  }

  @override
  String hubSessionEnded(String company) {
    return 'Votre session chez $company a expiré. Rouvrez-la depuis la liste.';
  }

  @override
  String get hubCompanyGroup => 'Entreprise';

  @override
  String get hubSwitchCompany => 'Changer d\'entreprise';

  @override
  String get hubSignOutMessage =>
      'Vous serez déconnecté de Yallapp Courier et de toutes les entreprises sur ce téléphone.';

  @override
  String hubOpening(String company) {
    return 'Ouverture de $company…';
  }

  @override
  String get hubDeleteAccount => 'Supprimer mon compte Yallapp Courier';

  @override
  String get hubDeleteAccountTitle =>
      'Supprimer votre compte Yallapp Courier ?';

  @override
  String get hubDeleteAccountMessage =>
      'La connexion sera fermée sur tous vos téléphones et vos sessions dans chaque entreprise prendront fin. Chaque entreprise conserve l\'historique de vos livraisons : demandez-lui de vous en retirer.';

  @override
  String get marketDeliverTo => 'Livrer à';

  @override
  String get marketSearchHint => 'Restaurants, plats ou courses';

  @override
  String marketEta(int min, int max) {
    return '$min–$max min';
  }

  @override
  String get marketFreeDelivery => 'Livraison offerte';

  @override
  String marketDeliveryFee(String fee) {
    return 'Livraison $fee';
  }

  @override
  String get marketOutsideArea => 'Hors zone de livraison';

  @override
  String get marketOutsideAreaBanner =>
      'Cet établissement ne livre pas chez vous.';

  @override
  String get marketOutsideAreaMessage =>
      'Cet établissement ne livre pas à votre adresse. Choisissez une autre adresse, ou retirez la commande sur place si c\'est proposé.';

  @override
  String marketMinOrder(String amount) {
    return 'Min. $amount';
  }

  @override
  String get marketClub => 'Club';

  @override
  String get marketClubFree => 'Offerte avec Club';

  @override
  String get marketJoinClub => 'S\'abonner';

  @override
  String get marketClubMember => 'Vous êtes membre';

  @override
  String get marketBusy => 'Très demandé';

  @override
  String marketClosedOpens(String time) {
    return 'Fermé · ouvre à $time';
  }

  @override
  String get marketClosed => 'Fermé';

  @override
  String get marketOwnDelivery => 'Livraison maison';

  @override
  String get marketLiveTracking => 'Suivi en direct';

  @override
  String get marketSeeAll => 'Tout voir';

  @override
  String get marketOrderAgain => 'Recommander';

  @override
  String marketCode(String code) {
    return 'Code $code';
  }

  @override
  String get marketAdd => 'Ajouter';

  @override
  String get marketPerKg => '/ kg';

  @override
  String get marketSoldOut => 'Épuisé';

  @override
  String marketKm(String km) {
    return '$km km';
  }

  @override
  String marketSearchVendor(String name) {
    return 'Rechercher dans $name';
  }

  @override
  String get marketViewBasket => 'Voir le panier';

  @override
  String marketBasketItems(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count articles',
      one: '$count article',
    );
    return '$_temp0';
  }

  @override
  String get marketSupportNote =>
      'Une question sur une commande ? Notre assistance répond dans l\'application, à tout moment.';

  @override
  String get marketChoices => 'Options';

  @override
  String marketRatingsCount(String count) {
    return '($count)';
  }

  @override
  String get marketAisles => 'Rayons';

  @override
  String get marketMenu => 'Menu';

  @override
  String get marketReviews => 'Avis';

  @override
  String get marketInfo => 'Infos';

  @override
  String marketHours(String hours) {
    String _temp0 = intl.Intl.selectLogic(hours, {
      'allDay': 'Ouvert 24 h/24',
      'other': 'Ouvert $hours',
    });
    return '$_temp0';
  }

  @override
  String get marketNew => 'Nouveau';

  @override
  String get marketChooseAddress => 'Choisissez votre adresse';

  @override
  String get marketPerGram => '/ g';

  @override
  String get marketPerLitre => '/ L';

  @override
  String get marketKindRestaurant => 'Repas';

  @override
  String get marketKindGrocery => 'Courses';

  @override
  String get marketKindShop => 'Boutiques';

  @override
  String marketPlaces(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count adresses',
      one: '$count adresse',
    );
    return '$_temp0';
  }

  @override
  String get marketNewBasketTitle => 'Commencer un nouveau panier ?';

  @override
  String marketNewBasketMessage(String vendor) {
    return 'Votre panier contient des articles de $vendor. Une commande vient d\'un seul établissement : ils seront retirés.';
  }

  @override
  String get marketNewBasketConfirm => 'Nouveau panier';

  @override
  String get marketCheckoutTitle => 'Votre panier';

  @override
  String get marketEmptyBasketTitle => 'Votre panier est vide';

  @override
  String get marketEmptyBasketMessage =>
      'Ajoutez des plats ou des produits d\'un restaurant ou d\'une boutique.';

  @override
  String get marketBrowse => 'Parcourir';

  @override
  String get marketDelivery => 'Livraison';

  @override
  String get marketPickup => 'Retrait';

  @override
  String get marketDeliverHere => 'Livrer à';

  @override
  String get marketUseMyLocation => 'Utiliser ma position';

  @override
  String get marketAddressDetails =>
      'Immeuble, étage, appartement, point de repère';

  @override
  String get marketNeedAddress => 'Choisissez d\'abord où livrer.';

  @override
  String get marketWhen => 'Quand';

  @override
  String get marketNow => 'Dès que possible';

  @override
  String get marketLater => 'Programmer';

  @override
  String marketScheduledFor(String time) {
    return 'Pour $time';
  }

  @override
  String get marketCoupon => 'Code promo';

  @override
  String get marketApply => 'Appliquer';

  @override
  String get marketUseWallet => 'Utiliser le solde de mon portefeuille';

  @override
  String get marketPayWith => 'Payer avec';

  @override
  String get marketPayCash => 'Paiement à la livraison';

  @override
  String get marketPayCashPickup => 'Espèces au retrait';

  @override
  String get marketPayCard => 'Carte';

  @override
  String get marketPayApplePay => 'Apple Pay';

  @override
  String get marketPayGooglePay => 'Google Pay';

  @override
  String get marketPayWallet => 'Portefeuille';

  @override
  String get marketNotes => 'Un mot pour le restaurant ou la boutique';

  @override
  String get marketIfMissing => 'En cas de rupture';

  @override
  String get marketIfMissingSimilar => 'Remplacer par un article similaire';

  @override
  String get marketIfMissingRemove => 'Retirer l\'article';

  @override
  String marketPlaceOrder(String total) {
    return 'Commander · $total';
  }

  @override
  String get marketPricing => 'Calcul du total…';

  @override
  String get marketOrderSent => 'Votre commande est envoyée.';

  @override
  String get marketOrderPaid =>
      'Paiement effectué. Votre commande est transmise au restaurant ou à la boutique.';

  @override
  String marketOrderTitle(String reference) {
    return 'Commande $reference';
  }

  @override
  String get marketStatusAwaitingPayment => 'En attente de paiement';

  @override
  String get marketStatusScheduled => 'Programmée';

  @override
  String get marketStatusPlaced => 'Envoyée au restaurant ou à la boutique';

  @override
  String get marketStatusAccepted => 'En préparation';

  @override
  String get marketStatusPicking => 'Collecte en cours';

  @override
  String get marketStatusReady => 'Prête';

  @override
  String get marketStatusOnTheWay => 'En route';

  @override
  String get marketStatusDelivered => 'Livrée';

  @override
  String get marketStatusPickedUp => 'Récupérée';

  @override
  String get marketStatusRejected => 'Refusée';

  @override
  String get marketStatusCancelled => 'Annulée';

  @override
  String marketPickupCode(String code) {
    return 'Code de retrait : $code';
  }

  @override
  String get marketCancelOrder => 'Annuler la commande';

  @override
  String get marketPayAgain => 'Payer maintenant';

  @override
  String get marketMyOrders => 'Mes commandes';

  @override
  String get marketNoOrders => 'Aucune commande';

  @override
  String marketTrackingCourier(String name) {
    return '$name vous apporte votre commande';
  }

  @override
  String marketTrackingUpdated(String time) {
    return 'Actualisé : $time';
  }

  @override
  String get marketVendorDelivers =>
      'Le restaurant ou la boutique livre lui-même cette commande. Chaque étape s\'affiche ici.';

  @override
  String marketArrivesAt(String time) {
    return 'Arrivée vers $time';
  }

  @override
  String marketReadyAt(String time) {
    return 'Prête vers $time';
  }

  @override
  String get marketReportProblem => 'Signaler un problème';

  @override
  String get marketViewComplaint => 'Votre réclamation';

  @override
  String get marketComplaintWindow =>
      'Vous pouvez signaler un problème jusqu\'à 48 heures après l\'arrivée de la commande. Notre assistance répond ici, dans l\'application.';

  @override
  String marketComplaintTitle(String reference) {
    return 'Réclamation $reference';
  }

  @override
  String get marketWhatHappened => 'Que s\'est-il passé ?';

  @override
  String get marketReasonLate => 'Arrivée en retard';

  @override
  String get marketReasonMissingItems => 'Articles manquants';

  @override
  String get marketReasonWrongItems => 'Mauvais articles';

  @override
  String get marketReasonQuality => 'Qualité insatisfaisante';

  @override
  String get marketReasonDamaged => 'Arrivée endommagée';

  @override
  String get marketReasonNotDelivered => 'Jamais arrivée';

  @override
  String get marketReasonChargedWrong => 'Montant débité incorrect';

  @override
  String get marketReasonCourier => 'Au sujet du livreur';

  @override
  String get marketReasonOther => 'Autre raison';

  @override
  String get marketWhichItems => 'Quels articles ?';

  @override
  String get marketTellUs => 'Racontez-nous ce qui s\'est passé';

  @override
  String get marketTellUsMore => 'Écrivez au moins quelques mots.';

  @override
  String marketComplaintPhotos(int count) {
    return 'Photos ($count sur 5)';
  }

  @override
  String get marketAddPhoto => 'Ajouter une photo';

  @override
  String get marketPhotoType =>
      'Choisissez une photo JPEG, PNG ou WebP de 8 MB maximum.';

  @override
  String get marketSendComplaint => 'Envoyer à l\'assistance';

  @override
  String get marketComplaintSent => 'Envoyée. Notre assistance répondra ici.';

  @override
  String get marketComplaintOpen => 'Envoyée';

  @override
  String get marketComplaintInReview => 'En cours d\'examen';

  @override
  String get marketComplaintWaiting => 'En attente de votre réponse';

  @override
  String get marketComplaintResolved => 'Résolue';

  @override
  String get marketComplaintRejected => 'Clôturée sans remboursement';

  @override
  String marketDecisionRefund(String amount) {
    return 'Remboursé : $amount';
  }

  @override
  String marketDecisionPartial(String amount) {
    return 'Remboursé en partie : $amount';
  }

  @override
  String marketDecisionCompensation(String amount) {
    return 'Dédommagement : $amount';
  }

  @override
  String get marketDecisionNone => 'Aucun remboursement';

  @override
  String get marketDecisionToPayment => 'Reversé sur votre moyen de paiement';

  @override
  String get marketDecisionToWallet => 'Ajouté à votre portefeuille';

  @override
  String marketDecisionToCoupon(String code) {
    return 'En code promo : $code';
  }

  @override
  String get marketWriteToSupport => 'Écrire à l\'assistance';

  @override
  String get marketSupport => 'Assistance';

  @override
  String get marketYou => 'Vous';

  @override
  String get marketComplaintClosed => 'Cette réclamation est clôturée.';

  @override
  String get marketWallet => 'Portefeuille';

  @override
  String get marketWalletBalance => 'Votre solde';

  @override
  String get marketWalletNote =>
      'Utilisez-le pour vos prochaines commandes. Il ne peut pas être retiré en espèces.';

  @override
  String get marketWalletEmpty =>
      'Les remboursements et avoirs de l\'assistance s\'affichent ici.';

  @override
  String marketClubJoinWith(String price) {
    return 'S\'abonner · $price';
  }

  @override
  String get marketClubPerMonth => 'par mois';

  @override
  String get marketClubPerYear => 'par an';

  @override
  String marketClubActiveUntil(String date) {
    return 'Membre jusqu\'au $date';
  }

  @override
  String marketClubSaved(String amount) {
    return 'Économisé à ce jour : $amount';
  }

  @override
  String get marketClubWaiting =>
      'En attente du paiement. Votre abonnement commence dès sa confirmation.';

  @override
  String get marketClubPayAgain => 'Le paiement n\'a pas abouti. Réessayez.';

  @override
  String get marketClubNoRenew =>
      'Chaque période se paie à part ; rien ne se renouvelle automatiquement.';

  @override
  String get marketClubJoined => 'Bienvenue au club.';

  @override
  String get marketClubNone =>
      'Il n\'y a pas encore de club dans cette application.';

  @override
  String get tabSearch => 'Recherche';

  @override
  String get tabOrders => 'Commandes';

  @override
  String get tabClub => 'Club';

  @override
  String get marketSearchStart =>
      'Trouvez un restaurant, un plat ou un produit des boutiques.';

  @override
  String get marketSearchTry => 'Commencez par';

  @override
  String get marketSearchPlaces => 'Adresses';

  @override
  String get marketSearchItems => 'Plats et produits';

  @override
  String marketSearchNone(String query) {
    return 'Aucun résultat pour « $query ».';
  }

  @override
  String get marketListEmptyTitle => 'Rien près de chez vous pour l\'instant';

  @override
  String get marketListEmptyMessage =>
      'Essayez une autre adresse, ou parcourez tout depuis l\'accueil.';

  @override
  String get tabVendor => 'Ma boutique';

  @override
  String get tabVendorStock => 'Stock';

  @override
  String get notVendorTitle => 'Réservé au personnel des boutiques';

  @override
  String get notVendorMessage =>
      'Connectez-vous avec le numéro ou l\'e-mail ajouté par le propriétaire de l\'application.';

  @override
  String get vendorLater => 'Plus tard';

  @override
  String get vendorPaused => 'En pause : commandes suspendues';

  @override
  String get vendorPauseUntilBack => 'Jusqu\'à la reprise des commandes';

  @override
  String get vendorPauseNote => 'Les commandes programmées arrivent toujours.';

  @override
  String get vendorNoOrdersMessage =>
      'Les nouvelles commandes s\'affichent ici avec un son.';

  @override
  String vendorItems(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count articles',
      one: '$count article',
    );
    return '$_temp0';
  }

  @override
  String get vendorItemsTitle => 'Articles';

  @override
  String vendorFor(String time) {
    return 'Pour $time';
  }

  @override
  String vendorCollect(String amount) {
    return 'Encaisser $amount en espèces';
  }

  @override
  String get vendorCustomerNotes => 'Remarques du client';

  @override
  String get vendorDeliverTo => 'Livrer à';

  @override
  String get vendorNoContact =>
      'Pour toute question sur le client, écrivez à l\'assistance de l\'application.';

  @override
  String get vendorRejectOutsideArea => 'Hors de notre zone de livraison';

  @override
  String get vendorHandToDriver => 'Remise à notre livreur';

  @override
  String get vendorMarkDelivered => 'Livrée';

  @override
  String get vendorHandToCustomer => 'Retirée par le client';

  @override
  String get vendorHandedOver => 'Commande mise à jour';

  @override
  String get vendorPickupCodeTitle => 'Le code du client';

  @override
  String get vendorPickupCode => 'Code à 4 chiffres';

  @override
  String get vendorStockSearch => 'Rechercher un article';

  @override
  String get vendorOutOfStockOnly => 'En rupture uniquement';

  @override
  String get vendorOutOfStock => 'En rupture de stock';

  @override
  String get vendorStockEmpty => 'Aucun article trouvé';

  @override
  String get vendorPickItems => 'Préparer les articles';

  @override
  String get vendorPickAgain => 'Modifier la préparation';

  @override
  String get vendorPicked => 'Préparé';

  @override
  String get vendorSubstituted => 'Remplacé';

  @override
  String get vendorMissing => 'Manquant';

  @override
  String get vendorPickedCount => 'Quantité';

  @override
  String vendorPickedWeight(String unit) {
    return 'Poids en $unit';
  }

  @override
  String vendorWeightTolerance(int percent) {
    return 'Jusqu\'à $percent % de plus que commandé';
  }

  @override
  String get vendorIfMissingSimilar => 'Si indisponible : un article similaire';

  @override
  String get vendorIfMissingChosen =>
      'Si indisponible : l\'article choisi par le client';

  @override
  String get vendorIfMissingRemove => 'Si indisponible : ne rien mettre';

  @override
  String get vendorBringChosen => 'Apportez l\'article choisi par le client.';

  @override
  String get vendorChooseSubstitute => 'Choisir l\'article';

  @override
  String get vendorChangeSubstitute => 'Modifier';

  @override
  String get vendorPickSave => 'Enregistrer la préparation';

  @override
  String get vendorPickSaved => 'Préparation enregistrée';

  @override
  String vendorPickNeedsAmount(String item) {
    return 'Saisissez la quantité préparée de $item.';
  }

  @override
  String vendorPickNeedsSubstitute(String item) {
    return 'Choisissez ce que vous apportez à la place de $item.';
  }

  @override
  String vendorLinePicked(String amount) {
    return 'Préparé : $amount';
  }

  @override
  String vendorLineSubstituted(String item) {
    return 'À la place : $item';
  }

  @override
  String get vendorStatementsTitle => 'Relevés';

  @override
  String get vendorPreviousMonth => 'Mois précédent';

  @override
  String get vendorNextMonth => 'Mois suivant';

  @override
  String vendorStatementOrders(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count commandes',
      one: '$count commande',
    );
    return '$_temp0';
  }

  @override
  String get vendorStatementEarns => 'Vos gains';

  @override
  String get vendorStatementCommission => 'Commission de l\'appli';

  @override
  String get vendorStatementDue => 'Montant à recevoir';

  @override
  String get vendorStatementYouOwe => 'Vous devez à l\'appli';

  @override
  String get vendorStatementEmpty => 'Aucune commande livrée ce mois-ci';

  @override
  String get vendorStatementOrdersTitle => 'Commandes';

  @override
  String vendorStatementDueEach(String amount) {
    return '$amount pour vous';
  }

  @override
  String get vendorStatementAdjustments => 'Remboursements et dédommagements';

  @override
  String vendorAdjustmentRefund(String reference) {
    return 'Remboursement sur $reference';
  }

  @override
  String vendorAdjustmentCompensation(String reference) {
    return 'Dédommagement sur $reference';
  }

  @override
  String get vendorPaidByYou => 'Payé par vous';

  @override
  String get vendorPaidByApp => 'Payé par l\'appli';

  @override
  String get vendorComplaintsTitle => 'Réclamations';

  @override
  String get vendorComplaintsEmptyTitle => 'Aucune réclamation';

  @override
  String get vendorComplaintsEmptyMessage =>
      'Les réclamations que l\'assistance de l\'appli vous transmet s\'affichent ici.';

  @override
  String vendorComplaintOrder(String reference) {
    return 'Commande $reference';
  }

  @override
  String get schoolInStaffAppTitle => 'Votre travail est dans l\'appli équipe';

  @override
  String get schoolInStaffAppMessage =>
      'Les enseignants et le personnel de l\'école utilisent l\'appli équipe. Connectez-vous avec ce même numéro.';

  @override
  String get staffAppOnlyMessage =>
      'Cette appli est réservée aux enseignants et au personnel de l\'école. Les élèves et les parents utilisent l\'appli principale de l\'école.';

  @override
  String get teacherAppOnly => 'Réservé aux formateurs';

  @override
  String get teacherAppOnlyMessage =>
      'Cette appli est réservée aux formateurs de l\'académie. Les étudiants apprennent dans l\'appli principale.';

  @override
  String marketLateShort(int minutes) {
    return '~$minutes min de retard';
  }

  @override
  String marketLateBanner(int minutes, String reason) {
    return 'Environ $minutes min de retard : $reason';
  }

  @override
  String get marketLateIncluded =>
      'Les heures de livraison et de retrait en tiennent compte.';

  @override
  String get marketLateDemand => 'forte demande';

  @override
  String get marketLateCouriers => 'peu de livreurs';

  @override
  String get marketLateWeather => 'la météo';

  @override
  String get vendorLate => 'En retard';

  @override
  String get vendorLateTitle => 'Du retard ?';

  @override
  String get vendorLateText =>
      'Continuez à prendre des commandes et prévenez les clients que c\'est plus long. Leurs heures de livraison et de retrait incluent les minutes en plus.';

  @override
  String get vendorLateMinutes => 'Temps en plus';

  @override
  String vendorLateExtra(int minutes) {
    return '+$minutes min';
  }

  @override
  String get vendorLateReason => 'Raison';

  @override
  String get vendorLateDemand => 'Forte demande';

  @override
  String get vendorLateCouriers => 'Peu de livreurs';

  @override
  String get vendorLateWeather => 'Météo';

  @override
  String get vendorLateOther => 'Autre raison';

  @override
  String get vendorLateNote => 'Votre message (visible par les clients)';

  @override
  String get vendorLateFor => 'Durée';

  @override
  String vendorLateForMinutes(int minutes) {
    return '$minutes min';
  }

  @override
  String vendorLateForHours(int hours) {
    String _temp0 = intl.Intl.pluralLogic(
      hours,
      locale: localeName,
      other: '$hours heures',
      one: '$hours heure',
    );
    return '$_temp0';
  }

  @override
  String get vendorLateUntilEnd => 'Jusqu\'à ce que j\'y mette fin';

  @override
  String get vendorLateSet => 'Prévenir les clients';

  @override
  String get vendorLateEnd => 'Mettre fin au retard';

  @override
  String vendorLateUntil(String time) {
    return 'Jusqu\'à $time';
  }

  @override
  String get vendorHoursTitle => 'Horaires et congés';

  @override
  String get vendorHoursNote =>
      'Les changements s\'affichent aussitôt dans l\'appli. L\'équipe de l\'appli voit vos modifications et peut les annuler.';

  @override
  String get vendorHoursWeek => 'Chaque semaine';

  @override
  String get vendorHoursHint =>
      'Jusqu\'à deux plages par jour. Un jour sans horaires est fermé ; une heure de fermeture antérieure à l\'ouverture passe minuit.';

  @override
  String get vendorHoursClosed => 'Fermé';

  @override
  String get vendorHoursAdd => 'Ajouter des horaires';

  @override
  String get vendorHoursRemove => 'Retirer';

  @override
  String get vendorPrepTitle => 'Temps de préparation';

  @override
  String get vendorPrepHint =>
      'La durée habituelle d\'une commande. Les heures de livraison et de retrait des clients en dépendent.';

  @override
  String get vendorDaysOff => 'Jours de congé';

  @override
  String get vendorDaysOffHint =>
      'Vacances et autres jours de fermeture complète. Les clients voient que vous êtes fermé, et quand vous rouvrez.';

  @override
  String get vendorDaysOffNone => 'Aucun jour de congé prévu.';

  @override
  String get vendorDaysOffAdd => 'Ajouter des congés';

  @override
  String get vendorHoursSave => 'Enregistrer';

  @override
  String get vendorHoursSaved =>
      'Enregistré. Les clients le voient dès maintenant.';

  @override
  String get signInWithUsername => 'Identifiant';

  @override
  String get username => 'Identifiant';

  @override
  String get usernameHint =>
      '3 à 30 lettres, chiffres, points ou tirets bas, en commençant par une lettre.';

  @override
  String get enterUsername =>
      'Choisissez un identifiant de 3 à 30 lettres, chiffres, points ou tirets bas, commençant par une lettre.';

  @override
  String get signInIntroPasswordStudio =>
      'Connectez-vous avec votre mot de passe.';

  @override
  String get forgotPasswordTitle => 'Mot de passe oublié ?';

  @override
  String get forgotPasswordIntro =>
      'Saisissez l\'e-mail ou le numéro de téléphone de votre compte. Nous vous enverrons un code pour définir un nouveau mot de passe.';

  @override
  String get newPasswordTitle => 'Choisissez un nouveau mot de passe';

  @override
  String get newPassword => 'Nouveau mot de passe';

  @override
  String get confirmPassword => 'Saisissez à nouveau le mot de passe';

  @override
  String get passwordsDontMatch => 'Les mots de passe ne correspondent pas.';

  @override
  String get saveAndSignIn => 'Enregistrer et se connecter';

  @override
  String get signInWithCodeInstead => 'Se connecter plutôt avec un code';

  @override
  String get signInWithPasswordInstead => 'Se connecter avec le mot de passe';

  @override
  String get createAnAccount => 'Créer un compte';

  @override
  String get newHereQuestion => 'Nouveau ici ?';

  @override
  String get createAccountIntroCode =>
      'Nous vous enverrons un code pour vérifier votre numéro de téléphone ou votre e-mail, puis vous choisirez votre mot de passe.';

  @override
  String get changePassword => 'Changer le mot de passe';

  @override
  String get currentPassword => 'Mot de passe actuel';

  @override
  String get enterCurrentPassword => 'Saisissez votre mot de passe actuel.';

  @override
  String get passwordChanged =>
      'Votre mot de passe a été modifié. Vos autres téléphones ont été déconnectés.';

  @override
  String get showPassword => 'Afficher le mot de passe';

  @override
  String get hidePassword => 'Masquer le mot de passe';

  @override
  String newPasswordIntro(int min) {
    return 'Utilisez au moins $min caractères. Vos autres téléphones seront déconnectés.';
  }

  @override
  String passwordTooShort(int min) {
    return 'Au moins $min caractères';
  }

  @override
  String get accountMemberCard => 'Carte de membre';

  @override
  String accountPointsWorth(String value) {
    return 'Valeur : $value';
  }

  @override
  String accountPointsToUse(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Encore $count points pour pouvoir les utiliser',
      one: 'Encore $count point pour pouvoir les utiliser',
    );
    return '$_temp0';
  }

  @override
  String studioGreetingMorning(String name) {
    return 'Bonjour, $name';
  }

  @override
  String studioGreetingEvening(String name) {
    return 'Bonsoir, $name';
  }

  @override
  String get studioGreetingMorningAlone => 'Bonjour';

  @override
  String get studioGreetingEveningAlone => 'Bonsoir';

  @override
  String learningLessonOf(int current, int total) {
    return 'En cours · leçon $current sur $total';
  }

  @override
  String learningMinutesLeft(int minutes) {
    return '$minutes min restantes';
  }

  @override
  String get learningStreakTitle => 'Série d\'apprentissage';

  @override
  String learningStreakDays(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'jours',
      one: 'jour',
    );
    return '$_temp0';
  }

  @override
  String get learningLiveTitle => 'Cours en direct';

  @override
  String learningLiveNow(String time) {
    return 'En cours · $time';
  }

  @override
  String learningLiveInMinutes(int minutes, String time) {
    return 'Dans $minutes min · $time';
  }

  @override
  String learningLiveInHours(int hours, String time) {
    return 'Dans $hours h · $time';
  }

  @override
  String learningLiveOn(String day, String time) {
    return '$day · $time';
  }

  @override
  String get learningWeekTitle => 'Cette semaine';

  @override
  String learningWeekUp(int percent) {
    return '+$percent % sur la semaine passée';
  }

  @override
  String learningWeekDown(int percent) {
    return '−$percent % sur la semaine passée';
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
    return 'Leçon $current sur $total';
  }

  @override
  String learningLiveAt(String time) {
    return 'DIRECT À $time';
  }

  @override
  String get learningLiveNowShort => 'EN DIRECT';

  @override
  String get learningStreakShort => 'Série';

  @override
  String itemRating(String rating) {
    return 'Noté $rating sur 5';
  }

  @override
  String get exploreSearchHint => 'Cours, compétence, formateur';

  @override
  String get freeCourses => 'Gratuit';

  @override
  String get courseBadgeNew => 'Nouveau';

  @override
  String get courseBadgeBestseller => 'Best-seller';

  @override
  String get certifiedCertificate => 'Certificat reconnu';

  @override
  String get aboutCourse => 'À propos du cours';

  @override
  String get courseQuestions => 'Questions';

  @override
  String saveShare(int percent) {
    return '−$percent %';
  }

  @override
  String get joinNow => 'S\'inscrire';

  @override
  String lessonsDoneOf(int done, int total) {
    return '$done sur $total';
  }

  @override
  String certificatesCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count certificats',
      one: '$count certificat',
    );
    return '$_temp0';
  }

  @override
  String get certificatesReady => 'Prêts à télécharger';

  @override
  String get myCoursesLearning => 'En cours';

  @override
  String get myCoursesFinished => 'Terminés';

  @override
  String get myCoursesSaved => 'Enregistrés';

  @override
  String statCourses(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'cours',
      one: 'cours',
    );
    return '$_temp0';
  }

  @override
  String statCertificates(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'certificats',
      one: 'certificat',
    );
    return '$_temp0';
  }

  @override
  String statHours(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'heures',
      one: 'heure',
    );
    return '$_temp0';
  }

  @override
  String get darkModeSwitch => 'Mode sombre';

  @override
  String get lessonFiles => 'Fichiers';

  @override
  String get lessonOverview => 'Aperçu';

  @override
  String get upNext => 'À suivre';

  @override
  String get quizOpensAfter => 'Accessible après cette leçon';

  @override
  String get signInPhoneTitle => 'Connexion par téléphone';

  @override
  String get signInEmailTitle => 'Connexion par e-mail';

  @override
  String get signInCodeNote =>
      'Nous vous envoyons un code de connexion, sans mot de passe.';

  @override
  String get newAccountShort => 'Nouveau compte';

  @override
  String get signInCodeShort => 'Code';

  @override
  String get emailShort => 'E-mail';

  @override
  String get verificationCodeTitle => 'Code de vérification';

  @override
  String codeSentDigits(int count, String number) {
    return 'Nous avons envoyé un code à $count chiffres au $number';
  }

  @override
  String get didntGetCode => 'Code non reçu ?';

  @override
  String get resendCode => 'Renvoyer';

  @override
  String get confirmAndSignIn => 'Confirmer et se connecter';

  @override
  String get courseCartTitle => 'Panier';

  @override
  String courseCartCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count cours',
      one: '$count cours',
    );
    return '$_temp0';
  }

  @override
  String get courseCartEmpty => 'Les cours choisis s\'affichent ici.';

  @override
  String get subtotalShort => 'Sous-total';

  @override
  String payAmountSecurely(String amount) {
    return 'Payer $amount en sécurité';
  }

  @override
  String get cardAtCheckout => 'Carte saisie sur la page de paiement sécurisée';

  @override
  String get chooseCard => 'Choisir une carte';

  @override
  String get anotherCard => 'Autre carte sur la page de paiement';

  @override
  String get webPageMediaRefused =>
      'Autorisez la caméra et le micro dans les paramètres de votre téléphone pour que cette page puisse les utiliser.';

  @override
  String get launchWelcome => 'Bienvenue chez';

  @override
  String liveOrderPlaced(String place) {
    return 'Votre commande est chez $place';
  }

  @override
  String liveOrderCooking(String place, String dish) {
    return '$place prépare votre $dish';
  }

  @override
  String liveOrderReady(String dish) {
    return '$dish : c\'est prêt pour le livreur';
  }

  @override
  String liveOrderOnTheWay(String dish) {
    return '$dish : c\'est en route';
  }

  @override
  String liveOrderPicking(String place) {
    return '$place prépare votre commande';
  }

  @override
  String liveMarketReady(String place) {
    return 'Votre commande chez $place est prête';
  }

  @override
  String liveMarketOnTheWay(String place) {
    return 'Votre commande de $place est en route';
  }

  @override
  String get liveOrderMin => 'min';

  @override
  String marketMinutes(String min) {
    return '$min min';
  }

  @override
  String studioTrackWaiting(String reference) {
    return '$reference attend un livreur';
  }

  @override
  String studioTrackAssigned(String reference) {
    return '$reference a son livreur';
  }

  @override
  String studioTrackPickedUp(String reference) {
    return '$reference : colis récupéré';
  }

  @override
  String studioTrackOnTheWay(String reference) {
    return '$reference est en route';
  }

  @override
  String studioTrackBringing(String courier, String place) {
    return '$courier l\'apporte à $place';
  }

  @override
  String studioTrackTo(String place) {
    return 'Vers $place';
  }

  @override
  String get studioTrackButton => 'Suivre';

  @override
  String studioRideArriving(int minutes) {
    return 'Arrivée dans $minutes min';
  }

  @override
  String get studioRideComing => 'Votre chauffeur arrive';

  @override
  String get studioRideHere => 'Votre chauffeur est là';

  @override
  String studioRideOnBoard(String place) {
    return 'En route vers $place';
  }

  @override
  String get studioRideSearching => 'Recherche d\'un chauffeur';

  @override
  String studioRideCall(String name) {
    return 'Appeler $name';
  }

  @override
  String studioSchoolMorning(String name) {
    return 'Bonjour,\nfamille de $name';
  }

  @override
  String studioSchoolEvening(String name) {
    return 'Bonsoir,\nfamille de $name';
  }

  @override
  String studioSchoolCheckedIn(String name, String time) {
    return 'Arrivée de $name à $time';
  }

  @override
  String studioSchoolLeft(String name, String time) {
    return 'Départ de $name à $time';
  }

  @override
  String studioSchoolNotYet(String name) {
    return '$name n\'est pas encore à l\'école';
  }

  @override
  String studioSchoolAway(String name) {
    return '$name est absent aujourd\'hui';
  }

  @override
  String get studioSchoolOnTime => 'À l\'heure · portail';

  @override
  String get studioSchoolLate => 'En retard · portail';

  @override
  String studioSchoolNow(String subject, String teacher) {
    return 'En cours · $subject avec $teacher';
  }

  @override
  String studioSchoolNowAlone(String subject) {
    return 'En cours · $subject';
  }

  @override
  String studioSchoolNext(String subject, String time) {
    return 'Ensuite : $subject à $time';
  }

  @override
  String studioSchoolFirst(String subject, String time) {
    return 'D\'abord · $subject à $time';
  }

  @override
  String get studioSchoolLastLesson => 'Dernier cours de la journée';

  @override
  String get studioSchoolLessonsOver =>
      'Les cours sont finis pour aujourd\'hui';

  @override
  String studioSchoolLessonsEnded(String time) {
    return 'Le dernier a fini à $time';
  }

  @override
  String studioSchoolBusLeaves(String time) {
    return 'Le bus du retour part à $time';
  }

  @override
  String studioSchoolBusComing(String minutes) {
    return 'Bus en route · $minutes min';
  }

  @override
  String studioSchoolBusRoute(String route, String stop) {
    return '$route · arrêt $stop';
  }

  @override
  String studioSchoolOnBus(String name) {
    return '$name est dans le bus';
  }

  @override
  String get studioSchoolFollowBus => 'Suivre le bus';

  @override
  String get studioSchoolMinutes => 'min';

  @override
  String get studioSchoolDayOff => 'Pas d\'école aujourd\'hui';

  @override
  String get travelTabExplore => 'Explorer';

  @override
  String get travelTabStays => 'Séjours';

  @override
  String get travelTabFlights => 'Vols';

  @override
  String get travelTabTrips => 'Voyages';

  @override
  String get travelTabSaved => 'Favoris';

  @override
  String get travelTabBookings => 'Réservations';

  @override
  String get travelTabAlerts => 'Alertes';

  @override
  String get travelTabSearch => 'Rechercher';

  @override
  String get travelTabHelp => 'Aide';

  @override
  String get travelMorning => 'Bonjour';

  @override
  String get travelAfternoon => 'Bon après-midi';

  @override
  String get travelEvening => 'Bonsoir';

  @override
  String travelGreeting(String part, String name) {
    return '$part, $name';
  }

  @override
  String get travelExploreTitle => 'Où commence la prochaine histoire ?';

  @override
  String get travelHeroPhoto => 'Une destination à découvrir';

  @override
  String get travelStayFlight => 'Séjour + vol';

  @override
  String get travelFrom => 'Départ';

  @override
  String get travelTo => 'Arrivée';

  @override
  String get travelWhereTo => 'Où aller ?';

  @override
  String get travelAnywhere => 'Partout';

  @override
  String get travelDates => 'Dates';

  @override
  String travelDatesNights(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Dates · $count nuits',
      one: 'Dates · $count nuit',
    );
    return '$_temp0';
  }

  @override
  String get travelTravellers => 'Voyageurs';

  @override
  String get travelGuestsLabel => 'Personnes';

  @override
  String get travelRoomsLabel => 'Chambres';

  @override
  String get travelTravellersLabel => 'Voyageurs';

  @override
  String get travelPeopleLabel => 'Personnes';

  @override
  String get travelNightsLabel => 'Nuits';

  @override
  String get travelFindTrip => 'Trouver mon voyage';

  @override
  String get travelSearchStays => 'Voir les séjours';

  @override
  String get travelSearchFlights => 'Rechercher des vols';

  @override
  String get travelTogether => 'Vol + hôtel ensemble';

  @override
  String get travelOneBooking => 'une réservation, un prix';

  @override
  String get travelTrending => 'Tendances du mois';

  @override
  String get travelSeeAll => 'Tout voir';

  @override
  String travelTripFrom(String price) {
    return 'Séjour + vol dès $price';
  }

  @override
  String travelNightFrom(String price) {
    return 'Séjours dès $price la nuit';
  }

  @override
  String travelHotelsCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count hôtels',
      one: '$count hôtel',
    );
    return '$_temp0';
  }

  @override
  String travelAlertDropped(String route, String amount) {
    return '$route : $amount de moins';
  }

  @override
  String travelAlertNow(String price) {
    return 'Votre alerte · dès $price';
  }

  @override
  String get travelPriceAlerts => 'Alertes prix';

  @override
  String get travelMember => 'Membre';

  @override
  String travelMemberPrices(int percent) {
    return 'Prix membres · −$percent %';
  }

  @override
  String travelMemberOff(int percent) {
    return 'Prix membre · −$percent %';
  }

  @override
  String get travelMemberPrice => 'Prix membre';

  @override
  String get travelStaysTitle => 'Vivez un séjour';

  @override
  String get travelStaysTitleEnd => 'inoubliable.';

  @override
  String get travelFlightsTitle => 'Tout le ciel,';

  @override
  String get travelFlightsTitleEnd => 'en une recherche.';

  @override
  String get travelAll => 'Tout';

  @override
  String travelFeaturedIn(String city) {
    return 'À la une · $city';
  }

  @override
  String travelPerNight(String price) {
    return '$price / nuit';
  }

  @override
  String get travelReturn => 'Aller-retour';

  @override
  String get travelOneWay => 'Aller simple';

  @override
  String get travelDepart => 'Départ';

  @override
  String get travelSwap => 'Inverser';

  @override
  String get travelDirectOnly => 'Directs seulement';

  @override
  String travelAdults(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count adultes',
      one: '$count adulte',
    );
    return '$_temp0';
  }

  @override
  String travelAdultsEconomy(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count adultes · Éco',
      one: '$count adulte · Éco',
    );
    return '$_temp0';
  }

  @override
  String travelGuests(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count personnes',
      one: '$count personne',
    );
    return '$_temp0';
  }

  @override
  String travelRooms(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count chambres',
      one: '$count chambre',
    );
    return '$_temp0';
  }

  @override
  String travelGuestsRooms(int guests, int rooms) {
    String _temp0 = intl.Intl.pluralLogic(
      rooms,
      locale: localeName,
      other: '$guests · $rooms chambres',
      one: '$guests · $rooms chambre',
    );
    return '$_temp0';
  }

  @override
  String travelPeople(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count personnes',
      one: '$count personne',
    );
    return '$_temp0';
  }

  @override
  String travelTravellersCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count voyageurs',
      one: '$count voyageur',
    );
    return '$_temp0';
  }

  @override
  String travelNights(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count nuits',
      one: '$count nuit',
    );
    return '$_temp0';
  }

  @override
  String get travelPickDates => 'Choisissez vos dates pour voir les prix.';

  @override
  String get travelLess => 'Moins';

  @override
  String get travelMore => 'Plus';

  @override
  String get travelDone => 'OK';

  @override
  String get travelChoose => 'Choisir';

  @override
  String get travelSearchPlaces => 'Ville ou aéroport';

  @override
  String get travelNoPlaces => 'Aucun résultat. Essayez un autre nom.';

  @override
  String get travelAmenityPool => 'Piscine';

  @override
  String get travelAmenitySpa => 'Spa';

  @override
  String get travelAmenityWifi => 'Wi-Fi gratuit';

  @override
  String get travelAmenityBreakfast => 'Petit-déjeuner';

  @override
  String get travelAmenityShuttle => 'Navette aéroport';

  @override
  String get travelAmenityGym => 'Salle de sport';

  @override
  String get travelAmenityParking => 'Parking';

  @override
  String get travelAmenityBeach => 'Plage';

  @override
  String get travelAmenityRestaurant => 'Restaurant';

  @override
  String get travelAmenityBar => 'Bar';

  @override
  String get travelAmenityAirConditioning => 'Climatisation';

  @override
  String get travelAmenityFamily => 'Chambres familiales';

  @override
  String get travelAmenityPets => 'Animaux acceptés';

  @override
  String get travelAmenityAccessible => 'Accès PMR';

  @override
  String get travelAmenityKitchen => 'Cuisine';

  @override
  String get travelAmenityView => 'Vue';

  @override
  String get travelKindResort => 'Complexe hôtelier';

  @override
  String get travelKindBoutique => 'Hôtel de charme';

  @override
  String get travelKindApartments => 'Appartements';

  @override
  String get travelKindVilla => 'Villa';

  @override
  String get travelKindHostel => 'Auberge de jeunesse';

  @override
  String get travelKindGuesthouse => 'Maison d\'hôtes';

  @override
  String get travelKindHotel => 'Hôtel';

  @override
  String get travelBoardBreakfast => 'Petit-déjeuner inclus';

  @override
  String get travelBoardHalf => 'Demi-pension';

  @override
  String get travelBoardFull => 'Pension complète';

  @override
  String get travelBoardAll => 'Tout compris';

  @override
  String get travelBoardRoomOnly => 'Sans repas';

  @override
  String get travelStatusOnTime => 'À l\'heure';

  @override
  String get travelStatusDelayed => 'Retardé';

  @override
  String get travelStatusBoarding => 'Embarquement';

  @override
  String get travelStatusDeparted => 'Parti';

  @override
  String get travelStatusLanded => 'Atterri';

  @override
  String get travelStatusCancelled => 'Annulé';

  @override
  String get travelStatusScheduled => 'Prévu';

  @override
  String get travelRequestLate => 'Arrivée tardive';

  @override
  String get travelRequestEarly => 'Arrivée anticipée';

  @override
  String get travelRequestHighFloor => 'Étage élevé';

  @override
  String get travelRequestQuiet => 'Chambre calme';

  @override
  String get travelRequestPickup => 'Accueil à l\'aéroport';

  @override
  String get travelRequestTwin => 'Lits jumeaux';

  @override
  String get travelRequestAccessible => 'Chambre PMR';

  @override
  String travelLineNights(int count, String unit) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count nuits × $unit',
      one: '$count nuit × $unit',
    );
    return '$_temp0';
  }

  @override
  String travelLineFare(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Tarif · $count voyageurs',
      one: 'Tarif · $count voyageur',
    );
    return '$_temp0';
  }

  @override
  String get travelLineSeats => 'Sièges';

  @override
  String travelLineBags(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count bagages en plus',
      one: '$count bagage en plus',
    );
    return '$_temp0';
  }

  @override
  String travelLineMeals(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count repas',
      one: '$count repas',
    );
    return '$_temp0';
  }

  @override
  String get travelLineTransfer => 'Transfert aéroport';

  @override
  String get travelLineTaxes => 'Taxes et frais';

  @override
  String get travelLineMember => 'Prix membre';

  @override
  String get travelLineBundle => 'Économie séjour + vol';

  @override
  String get travelLineChangeFee => 'Frais de modification';

  @override
  String get travelSaveHotel => 'Enregistrer';

  @override
  String get travelUnsave => 'Retirer des favoris';

  @override
  String get travelScoreExceptional => 'Exceptionnel';

  @override
  String get travelScoreSuperb => 'Superbe';

  @override
  String get travelScoreVeryGood => 'Très bien';

  @override
  String get travelScoreGood => 'Bien';

  @override
  String get travelScorePleasant => 'Agréable';

  @override
  String travelReviews(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count avis',
      one: '$count avis',
    );
    return '$_temp0';
  }

  @override
  String travelStars(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count étoiles',
      one: '$count étoile',
    );
    return '$_temp0';
  }

  @override
  String get travelFreeCancellation => 'Annulation gratuite';

  @override
  String travelNightsTaxes(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count nuits, taxes comprises',
      one: '$count nuit, taxes comprises',
    );
    return '$_temp0';
  }

  @override
  String travelNightsAtHotel(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count nuits · paiement à l\'hôtel',
      one: '$count nuit · paiement à l\'hôtel',
    );
    return '$_temp0';
  }

  @override
  String get travelANight => 'la nuit';

  @override
  String travelStaysCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count séjours',
      one: '$count séjour',
      zero: 'Aucun séjour',
    );
    return '$_temp0';
  }

  @override
  String travelSortedBy(String sort) {
    return 'tri : $sort';
  }

  @override
  String get travelSort => 'Trier';

  @override
  String get travelSortRecommended => 'Recommandés';

  @override
  String get travelSortPrice => 'Prix croissant';

  @override
  String get travelSortScore => 'Note des clients';

  @override
  String get travelSortStars => 'Étoiles';

  @override
  String get travelSuperbPlus => 'Superbe 9+';

  @override
  String get travelShowMap => 'Carte';

  @override
  String get travelBackToList => 'Liste';

  @override
  String travelMapCount(int count, int nights) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count séjours · total pour $nights nuits',
      one: '$count séjour · total pour $nights nuits',
      zero: 'Aucun séjour',
    );
    return '$_temp0';
  }

  @override
  String travelPinNights(String price, int nights) {
    String _temp0 = intl.Intl.pluralLogic(
      nights,
      locale: localeName,
      other: '$price · $nights nuits',
      one: '$price · $nights nuit',
    );
    return '$_temp0';
  }

  @override
  String get travelView => 'Voir';

  @override
  String travelPhotosCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count photos',
      one: '$count photo',
    );
    return '$_temp0';
  }

  @override
  String travelQuoteBy(String name, String stayed) {
    return '$name · séjour : $stayed';
  }

  @override
  String get travelOverall => 'Global';

  @override
  String get travelScoreStaff => 'Personnel';

  @override
  String get travelScoreClean => 'Propreté';

  @override
  String get travelScoreLocation => 'Emplacement';

  @override
  String get travelScoreValue => 'Rapport qualité-prix';

  @override
  String travelCheckInOut(String checkIn, String checkOut) {
    return 'Arrivée dès $checkIn · départ avant $checkOut';
  }

  @override
  String get travelChooseRoom => 'Choisir une chambre';

  @override
  String get travelChooseYourRoom => 'Choisissez votre chambre';

  @override
  String get travelFromANight => 'dès, la nuit';

  @override
  String travelSleeps(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count personnes',
      one: '$count personne',
    );
    return '$_temp0';
  }

  @override
  String travelLeftAtPrice(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Il en reste $count à ce prix',
      one: 'Il en reste $count à ce prix',
    );
    return '$_temp0';
  }

  @override
  String get travelMostChosen => 'Le plus choisi';

  @override
  String get travelSoldOut => 'Complet à vos dates';

  @override
  String get travelNoRooms => 'Aucune chambre disponible à ces dates.';

  @override
  String get travelNonRefundable => 'Non remboursable';

  @override
  String travelFreeCancelUntil(String day) {
    return 'Annulation gratuite jusqu\'au $day';
  }

  @override
  String get travelPayNowOrAtHotel => 'Payez maintenant ou à l\'hôtel';

  @override
  String get travelPayAtHotel => 'Payer à l\'hôtel';

  @override
  String get travelPayNow => 'Payer maintenant';

  @override
  String get travelReserve => 'Réserver';

  @override
  String get travelTotalPrice => 'Prix total';

  @override
  String get travelNoStays => 'Aucun séjour trouvé';

  @override
  String get travelNoStaysText =>
      'Essayez d\'autres dates ou moins de filtres.';

  @override
  String get travelNoSaved => 'Aucun favori pour l\'instant';

  @override
  String get travelNoSavedText =>
      'Touchez le cœur d\'un séjour pour le garder ici.';

  @override
  String get travelSavedSignIn => 'Connectez-vous pour voir vos favoris';

  @override
  String get travelSavedSignInText =>
      'Vos séjours favoris vous suivent sur tous vos téléphones.';

  @override
  String get travelMessageHotel => 'Écrire à l\'hôtel';

  @override
  String get travelDirect => 'Direct';

  @override
  String travelStops(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count escales',
      one: '$count escale',
    );
    return '$_temp0';
  }

  @override
  String travelStopsVia(int count, String via) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count escales · $via',
      one: '$count escale · $via',
    );
    return '$_temp0';
  }

  @override
  String travelViaTime(String via, String time) {
    return 'via $via · $time';
  }

  @override
  String travelDuration(int hours, String minutes) {
    return '$hours h $minutes min';
  }

  @override
  String travelBothWays(String stops) {
    return '$stops à l\'aller et au retour';
  }

  @override
  String get travelCalendar => 'Calendrier';

  @override
  String get travelPriceGraph => 'Courbe des prix';

  @override
  String travelReturnPricesFor(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Prix aller-retour pour $count · Éco',
      one: 'Prix aller-retour pour $count · Éco',
    );
    return '$_temp0';
  }

  @override
  String travelOneWayPricesFor(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Prix aller simple pour $count · Éco',
      one: 'Prix aller simple pour $count · Éco',
    );
    return '$_temp0';
  }

  @override
  String get travelPreviousMonth => 'Mois précédent';

  @override
  String get travelNextMonth => 'Mois suivant';

  @override
  String get travelLowest => 'Le plus bas';

  @override
  String get travelAverage => 'Moyen';

  @override
  String get travelHigher => 'Plus élevé';

  @override
  String travelLeaveInstead(String day, String saving) {
    return 'Partez plutôt le $day et économisez $saving';
  }

  @override
  String travelSameNights(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Mêmes $count nuits',
      one: 'Même nuit',
    );
    return '$_temp0';
  }

  @override
  String travelFromPerPerson(String price) {
    return 'dès $price par personne';
  }

  @override
  String get travelShowFlights => 'Voir les vols';

  @override
  String get travelNoFlightsMonth => 'Aucun vol ce mois-ci';

  @override
  String get travelPricesAre => 'Les prix sont';

  @override
  String get travelLow => 'bas';

  @override
  String get travelHigh => 'élevés';

  @override
  String get travelTypical => 'habituels';

  @override
  String get travelForYourDates => 'à vos dates';

  @override
  String travelUsually(String from, String to) {
    return 'Habituellement $from–$to à ces dates';
  }

  @override
  String get travelBest => 'Meilleur';

  @override
  String get travelCheapest => 'Moins cher';

  @override
  String get travelFastest => 'Plus rapide';

  @override
  String get travelTrack => 'Suivre';

  @override
  String get travelTracking => 'Nous vous préviendrons quand le prix baisse.';

  @override
  String get travelSignInToWatch => 'Connectez-vous pour suivre les prix.';

  @override
  String get travelPerPerson => 'par personne';

  @override
  String get travelPerPersonReturn => 'par personne, aller-retour';

  @override
  String get travelFreeChanges => 'Modifications gratuites';

  @override
  String get travelCabinOnly => 'Bagage cabine seul';

  @override
  String travelCabinBag(int kg) {
    return 'Cabine + bagage $kg kg';
  }

  @override
  String get travelNoFlights => 'Aucun vol trouvé';

  @override
  String get travelNoFlightsText =>
      'Essayez d\'autres dates ou un autre aéroport.';

  @override
  String get travelOut => 'Aller';

  @override
  String get travelWifi => 'Wi-Fi';

  @override
  String get travelMeal => 'Repas';

  @override
  String travelTerminal(String terminal) {
    return 'Terminal $terminal';
  }

  @override
  String get travelChooseFare => 'Choisissez votre tarif';

  @override
  String get travelBestValue => 'Meilleur choix';

  @override
  String travelSeatsLeft(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count sièges restants',
      one: '$count siège restant',
    );
    return '$_temp0';
  }

  @override
  String travelCabinKg(int kg) {
    return 'Bagage cabine $kg kg';
  }

  @override
  String travelBagsKg(int count, int kg) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count bagages en soute · $kg kg chacun',
      one: '$count bagage en soute · $kg kg',
    );
    return '$_temp0';
  }

  @override
  String get travelNoCheckedBag => 'Sans bagage en soute';

  @override
  String travelChangeFor(String fee) {
    return 'Modification : $fee';
  }

  @override
  String get travelNoChanges => 'Non modifiable';

  @override
  String get travelFullRefund => 'Remboursement intégral';

  @override
  String get travelRefundAtFee => 'Remboursement payant';

  @override
  String get travelNoRefund => 'Non remboursable';

  @override
  String get travelAnySeat => 'Siège au choix inclus';

  @override
  String get travelStandardSeat => 'Siège standard inclus';

  @override
  String get travelSeatAtFee => 'Siège payant';

  @override
  String travelFareTravellers(String fare, int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$fare · $count voyageurs',
      one: '$fare · $count voyageur',
    );
    return '$_temp0';
  }

  @override
  String get travelChooseSeats => 'Choisir les sièges';

  @override
  String get travelContinue => 'Continuer';

  @override
  String get travelChooseFlightFirst => 'Choisissez d\'abord un vol';

  @override
  String travelSeatsOn(String route) {
    return 'Sièges · $route';
  }

  @override
  String get travelSeatsAtAirport =>
      'Sur ce vol, les sièges sont attribués à l\'aéroport';

  @override
  String get travelFree => 'Libre';

  @override
  String get travelTaken => 'Occupé';

  @override
  String travelExtraLegroom(String price) {
    return 'Plus d\'espace jambes · $price';
  }

  @override
  String travelSeatTaken(String id) {
    return '$id, occupé';
  }

  @override
  String travelSeatExtra(String id) {
    return '$id, plus d\'espace pour les jambes';
  }

  @override
  String travelSeatFee(String price) {
    return 'Le choix du siège coûte $price avec ce tarif';
  }

  @override
  String get travelSeatsNext =>
      'Vous pouvez passer : les sièges sont attribués à l\'enregistrement.';

  @override
  String get travelBagsMeals => 'Bagages et repas';

  @override
  String get travelBagsMealsText =>
      'Ajoutez-les maintenant, moins cher qu\'à l\'aéroport.';

  @override
  String get travelExtraBags => 'Bagages en soute en plus';

  @override
  String travelExtraBagsText(int legs) {
    String _temp0 = intl.Intl.pluralLogic(
      legs,
      locale: localeName,
      other: 'Pour chaque vol, par bagage',
      one: 'Pour le vol, par bagage',
    );
    return '$_temp0';
  }

  @override
  String get travelMeals => 'Repas';

  @override
  String travelMealsText(int legs) {
    String _temp0 = intl.Intl.pluralLogic(
      legs,
      locale: localeName,
      other: 'Un repas chaud à chaque vol',
      one: 'Un repas chaud pendant le vol',
    );
    return '$_temp0';
  }

  @override
  String get travelAtAirport => 'À l\'aéroport';

  @override
  String get travelNoTripFlight =>
      'Aucun vol à ces dates. Essayez d\'autres dates.';

  @override
  String get travelNoTripStay =>
      'Aucun séjour disponible dans cette ville à ces dates.';

  @override
  String get travelWatchTrip => 'Suivre le prix de ce voyage';

  @override
  String get travelOnePrice => 'Un seul prix';

  @override
  String travelOnePriceText(int count, int nights) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count voyageurs · vols, séjour de $nights nuits et taxes',
      one: '$count voyageur · vols, séjour de $nights nuits et taxes',
    );
    return '$_temp0';
  }

  @override
  String travelSave(String amount) {
    return 'Économisez $amount';
  }

  @override
  String get travelChange => 'Modifier';

  @override
  String travelBagIncluded(int kg) {
    return 'Bagage $kg kg inclus';
  }

  @override
  String get travelStay => 'Séjour';

  @override
  String get travelTransfer => 'Transfert aéroport';

  @override
  String travelTotalFor(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Total pour $count voyageurs',
      one: 'Total pour $count voyageur',
    );
    return '$_temp0';
  }

  @override
  String get travelReserveTrip => 'Réserver le voyage';

  @override
  String get travelConfirmPay => 'Confirmer et payer';

  @override
  String get travelSecureCheckout => 'Paiement sécurisé';

  @override
  String get travelGuest => 'Client';

  @override
  String get travelTravellersAsPassport => 'Voyageurs, comme sur le passeport';

  @override
  String get travelSavedTraveller => 'Enregistré';

  @override
  String travelFirstName(int n) {
    return 'Prénom (voyageur $n)';
  }

  @override
  String get travelLastName => 'Nom';

  @override
  String get travelNamesNeeded => 'Saisissez le nom de chaque voyageur.';

  @override
  String get travelAtHotelText =>
      'Rien à payer maintenant. Vous payez à l\'hôtel.';

  @override
  String get travelPayNowText => 'Vous payez ensuite sur la page sécurisée.';

  @override
  String get travelConfirmAtHotel => 'Confirmer la réservation';

  @override
  String travelConfirmAndPay(String total) {
    return 'Confirmer et payer $total';
  }

  @override
  String get travelTotal => 'Total';

  @override
  String travelFreeCancelUntilHotel(String day) {
    return 'Annulation gratuite jusqu\'au $day · remboursement intégral';
  }

  @override
  String get travelBooked => 'C\'est réservé. Bon voyage !';

  @override
  String get travelTripsSignIn => 'Connectez-vous pour voir vos voyages';

  @override
  String get travelBookingsSignIn =>
      'Connectez-vous pour voir vos réservations';

  @override
  String get travelTripsSignInText =>
      'Vos réservations, cartes d\'embarquement et modifications, au même endroit.';

  @override
  String get travelNoTrips => 'Aucun voyage pour l\'instant';

  @override
  String get travelNoTripsText => 'Vos voyages réservés s\'affichent ici.';

  @override
  String get travelAwaitingPayment => 'En attente de paiement';

  @override
  String get travelCancelled => 'Annulée';

  @override
  String get travelCompleted => 'Terminé';

  @override
  String get travelConfirmed => 'Confirmée';

  @override
  String get travelCheckIn => 'Enregistrement';

  @override
  String get travelBack => 'Retour';

  @override
  String travelTripsUpcoming(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Prochain voyage · $count à venir',
      one: 'Votre prochain voyage',
    );
    return '$_temp0';
  }

  @override
  String get travelManage => 'Gérer la réservation';

  @override
  String travelStartsIn(int days, int hours) {
    String _temp0 = intl.Intl.pluralLogic(
      days,
      locale: localeName,
      other: 'Départ dans $days j et $hours h',
      one: 'Départ dans $days j et $hours h',
      zero: 'Départ dans $hours h',
    );
    return '$_temp0';
  }

  @override
  String travelPayDue(String amount) {
    return 'Payer $amount';
  }

  @override
  String get travelReviewStay => 'Évaluer votre séjour';

  @override
  String get travelTerminalLabel => 'Terminal';

  @override
  String get travelGate => 'Porte';

  @override
  String get travelSeatsLabel => 'Places';

  @override
  String get travelBoards => 'Embarquement';

  @override
  String get travelBoardingPasses => 'Cartes d\'embarquement';

  @override
  String get travelPassesLater => 'Disponibles 48 heures avant le vol.';

  @override
  String travelPassOf(int n, int total) {
    return '$n sur $total';
  }

  @override
  String travelGateStatus(String gate, String status) {
    return 'Porte $gate · $status';
  }

  @override
  String get travelSeat => 'Siège';

  @override
  String get travelGroup => 'Groupe';

  @override
  String get travelPassenger => 'Passager';

  @override
  String get travelClass => 'Tarif';

  @override
  String get travelPassCode => 'Code de la carte d\'embarquement';

  @override
  String get travelWorksOffline => 'Disponible hors connexion';

  @override
  String get travelKeptOffline =>
      'Gardée sur ce téléphone : visible sans connexion.';

  @override
  String get travelChangeSeat => 'Changer de siège';

  @override
  String travelPaid(String amount) {
    return 'Payé : $amount';
  }

  @override
  String travelDue(String amount) {
    return 'À payer : $amount';
  }

  @override
  String travelRefund(String amount) {
    return 'Remboursement : $amount';
  }

  @override
  String get travelChangeDates => 'Changer les dates';

  @override
  String get travelChangeDatesText =>
      'Même chambre, si elle est libre aux nouvelles dates.';

  @override
  String get travelChanged => 'Votre réservation est modifiée.';

  @override
  String travelChangeSeatOn(String number) {
    return 'Changer de siège sur le $number';
  }

  @override
  String travelSeatsOf(String seats) {
    return 'Sièges : $seats';
  }

  @override
  String get travelCancelTitle => 'Annuler cette réservation ?';

  @override
  String get travelCancelNoRefund =>
      'Rien n\'est remboursé pour cette réservation.';

  @override
  String travelCancelRefund(String amount) {
    return 'Vous serez remboursé de $amount.';
  }

  @override
  String get travelCancelBooking => 'Annuler la réservation';

  @override
  String get travelCancelledDone => 'Votre réservation est annulée.';

  @override
  String travelCancelledRefund(String amount) {
    return 'Annulée · $amount remboursés';
  }

  @override
  String travelTravellerN(int n) {
    return 'Voyageur $n';
  }

  @override
  String get travelTripCouple => 'En couple';

  @override
  String get travelTripFamily => 'En famille';

  @override
  String get travelTripFriends => 'Entre amis';

  @override
  String get travelTripSolo => 'En solo';

  @override
  String get travelTripBusiness => 'Affaires';

  @override
  String get travelReviewWords => 'Quelques mots pour les autres voyageurs';

  @override
  String get travelSendReview => 'Envoyer l\'avis';

  @override
  String get travelThanksReview => 'Merci pour votre avis.';

  @override
  String get travelAlertsSignIn => 'Connectez-vous pour suivre les prix';

  @override
  String get travelAlertsSignInText =>
      'Nous surveillons vos trajets et vous prévenons quand le prix baisse.';

  @override
  String get travelAlertsEyebrow => 'On veille, vous soufflez';

  @override
  String get travelNewAlert => 'Créer';

  @override
  String get travelNoAlerts => 'Aucune alerte de prix';

  @override
  String get travelNoAlertsText =>
      'Suivez un trajet et nous vous préviendrons quand il sera moins cher.';

  @override
  String travelAnywhereUnder(String price) {
    return 'Partout à moins de $price';
  }

  @override
  String travelStayAndFlightTo(String city) {
    return '$city · séjour + vol';
  }

  @override
  String travelFromCity(String city) {
    return 'Au départ de $city';
  }

  @override
  String get travelAnyDates => 'toutes dates';

  @override
  String travelAnyDatesIn(String month) {
    return 'toutes dates en $month';
  }

  @override
  String travelChangeSince(String change) {
    return '$change à ce jour';
  }

  @override
  String get travelNothingOnSale => 'Aucune offre en ce moment';

  @override
  String get travelFewSeatsAtPrice => 'Peu de places à ce prix.';

  @override
  String get travelPriceDropped => 'Le prix a baissé.';

  @override
  String get travelWeWatch =>
      'Nous vérifions le prix chaque jour et vous prévenons quand il baisse.';

  @override
  String get travelGoodTimeToBook => 'C\'est le moment de réserver.';

  @override
  String get travelSeeTrip => 'Voir le voyage';

  @override
  String get travelSeeFlights => 'Voir les vols';

  @override
  String travelNewMatches(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count nouveautés',
      one: '$count nouveauté',
      zero: 'Rien encore',
    );
    return '$_temp0';
  }

  @override
  String get travelStopWatching => 'Ne plus suivre';

  @override
  String get travelChooseRoute => 'Choisissez le trajet à suivre.';

  @override
  String get travelChooseMax => 'Saisissez votre prix maximum.';

  @override
  String get travelAlertRoute => 'Trajet';

  @override
  String get travelAlertTrip => 'Séjour + vol';

  @override
  String get travelAlertAnywhere => 'Partout';

  @override
  String travelMaxPrice(String currency) {
    return 'Prix maximum ($currency)';
  }

  @override
  String get travelWhen => 'Quand';

  @override
  String get travelWatchPrice => 'Suivre le prix';

  @override
  String get travelTravellersCabin => 'Voyageurs et classe';

  @override
  String studioStoryOf(int index, int total) {
    return 'Story $index sur $total';
  }

  @override
  String get studioStoryOpen => 'Ouvrir';

  @override
  String get studioTickerPaused => 'En pause';

  @override
  String get studioVideoPlay => 'Lire la vidéo';

  @override
  String get studioVideoPause => 'Mettre la vidéo en pause';

  @override
  String studioCompareLabel(String before, String after) {
    return 'Avant et après : $before et $after';
  }

  @override
  String get studioCompareHandle => 'Glissez pour comparer';

  @override
  String get studioPremiumMonthly => 'Mensuel';

  @override
  String get studioPremiumYearly => 'Annuel';

  @override
  String get studioPremiumPerMonth => '/ mois';

  @override
  String get studioPremiumPerYear => '/ an';

  @override
  String get studioPremiumPopular => 'Le plus choisi';

  @override
  String studioPremiumStars(int rating) {
    return '$rating étoiles sur 5';
  }

  @override
  String studioPremiumProgress(String label, int value) {
    return '$label : $value %';
  }

  @override
  String studioPremiumStep(int number, int count) {
    return 'Étape $number sur $count';
  }

  @override
  String get studioPremiumCurrentStep => 'Étape en cours';

  @override
  String get studioMapSign => 'TAXI';

  @override
  String studioMapMinutes(int minutes) {
    return '$minutes min';
  }

  @override
  String get studioMapPickup => 'Prise en charge';

  @override
  String studioMapEta(String name, int minutes) {
    return '$name · $minutes min';
  }

  @override
  String get studioTripNext => 'Votre prochain voyage';

  @override
  String studioTripIn(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Dans $count jours',
      one: 'Demain',
      zero: 'Aujourd\'hui',
    );
    return '$_temp0';
  }

  @override
  String studioTripDaysTo(int count, String city) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'jours avant $city',
      one: 'jour avant $city',
    );
    return '$_temp0';
  }

  @override
  String studioTripStay(String nights, String hotel) {
    return '$nights · $hotel';
  }

  @override
  String get studioTripTransfer => 'Transfert';

  @override
  String get studioTripPass => 'Embarquement';

  @override
  String get studioMinutesShort => 'min';

  @override
  String get studioTaxiNearestFree => 'Taxi libre le plus proche';

  @override
  String studioTaxisAroundLive(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count taxis autour de vous, en direct',
      one: '$count taxi autour de vous, en direct',
    );
    return '$_temp0';
  }

  @override
  String studioTaxisFreeAround(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'taxis libres autour de vous.',
      one: 'taxi libre autour de vous.',
    );
    return '$_temp0';
  }

  @override
  String get studioRideOnTheWayShort => 'En route';

  @override
  String studioTripVia(String via) {
    return 'via $via';
  }

  @override
  String get learningResumeLesson => 'Reprendre la leçon';

  @override
  String learningPercentOfCourse(int percent) {
    return '$percent % du cours';
  }

  @override
  String get liveLookMinAway => 'min restantes';

  @override
  String get liveLookLive => 'En direct';

  @override
  String liveLookStep(int step) {
    return 'étape $step sur 4';
  }

  @override
  String liveLookOnItsWayFrom(String place) {
    return '$place : en route';
  }

  @override
  String liveLookItems(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count articles',
      one: '$count article',
    );
    return '$_temp0';
  }

  @override
  String liveLookHeading(String name, String place) {
    return '$name se dirige vers $place';
  }

  @override
  String get liveStatePlaced => 'Passée';

  @override
  String get liveStateCooking => 'En préparation';

  @override
  String get liveStatePacking => 'En emballage';

  @override
  String get liveStateReady => 'Prête';

  @override
  String get liveStateOnItsWay => 'En route';

  @override
  String get liveStatePickedUp => 'Récupérée';

  @override
  String get liveStateDelivered => 'Livrée';

  @override
  String get liveStageCooking => 'Cuisine';

  @override
  String get liveStagePacking => 'Emballage';

  @override
  String get liveStageFinding => 'Recherche';

  @override
  String get liveStageComing => 'En route';

  @override
  String get liveStageHere => 'Arrivé';

  @override
  String get liveStageOnBoard => 'À bord';

  @override
  String courseLookStars(String rating) {
    return '$rating étoiles sur 5';
  }

  @override
  String get courseLookResources => 'Ressources';

  @override
  String get courseLookUpNext => 'À suivre';

  @override
  String get courseLookYouAreHere => 'Vous êtes ici';

  @override
  String get courseLookCompleted => 'Cours terminés';

  @override
  String get courseLookCourseProgress => 'Votre progression';

  @override
  String get courseLookAllReviews => 'Tous les avis';

  @override
  String get courseLookQuestions => 'Questions et réponses';

  @override
  String saleOff(int percent) {
    return '−$percent %';
  }

  @override
  String saleEndsIn(String time) {
    return 'Fin dans $time';
  }

  @override
  String saleLeft(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Plus que $count',
      one: 'Plus qu\'un seul',
      zero: 'Plus que 0',
    );
    return '$_temp0';
  }

  @override
  String get saleSoldOut => 'Épuisé';

  @override
  String get flashSaleTitle => 'Vente flash';

  @override
  String get flashEndsIn => 'Fin dans';

  @override
  String couponOff(String amount) {
    return '−$amount';
  }

  @override
  String couponMinOrder(String amount) {
    return 'Dès $amount d\'achat';
  }

  @override
  String get deliveryWhen => 'Quand la livrer ?';

  @override
  String get deliveryToday => 'Aujourd\'hui';

  @override
  String get deliveryTomorrow => 'Demain';

  @override
  String get deliveryPickDate => 'Choisir une date';

  @override
  String deliveryOrderBy(String time) {
    return 'Commandez avant $time pour une livraison aujourd\'hui';
  }

  @override
  String get deliveryTodayClosed =>
      'Les commandes pour aujourd\'hui sont closes.';

  @override
  String get deliveryTimeTitle => 'Heure de livraison';

  @override
  String get deliverySlotFull => 'Complet';

  @override
  String get deliveryChooseTime =>
      'Choisissez un créneau de livraison pour continuer.';

  @override
  String get deliveryNoTimes =>
      'Plus aucun créneau de livraison ce jour-là. Choisissez un autre jour.';

  @override
  String get giftFromTitle => 'De';

  @override
  String get giftToTitle => 'Pour';

  @override
  String get giftYourName => 'Votre nom';

  @override
  String get giftYourPhone => 'Votre téléphone';

  @override
  String get giftYourEmail => 'Votre e-mail';

  @override
  String get giftRecipientName => 'Nom du destinataire';

  @override
  String get giftRecipientPhone => 'Téléphone du destinataire';

  @override
  String get giftAddress => 'Adresse de livraison';

  @override
  String get giftCountry => 'Pays';

  @override
  String get giftCardTitle => 'Votre message';

  @override
  String get giftCardHint =>
      'Écrivez le vôtre ou touchez un message tout prêt.';

  @override
  String get giftOccasion => 'Occasion';

  @override
  String get giftAnonymous => 'Envoyer anonymement';

  @override
  String get giftAnonymousHint => 'Votre nom ne figurera pas sur la carte.';

  @override
  String get giftSendToSomeone => 'Envoyer à quelqu\'un d\'autre';

  @override
  String get giftNeedSender =>
      'Ajoutez votre nom, votre téléphone et votre e-mail pour continuer.';

  @override
  String get giftNeedRecipient =>
      'Ajoutez le nom, le téléphone et l\'adresse du destinataire pour continuer.';

  @override
  String orderDeliveryOn(String date) {
    return 'Livraison : $date';
  }

  @override
  String orderRecipient(String name) {
    return 'Pour $name';
  }

  @override
  String get giftUseLocation => 'Utiliser ma position pour la livraison';

  @override
  String get giftLocationFailed => 'Impossible de vous localiser. Réessayez.';

  @override
  String get addonsTitle => 'Un petit plus ?';

  @override
  String get addonsHint => 'Accompagne votre cadeau';

  @override
  String addonWith(String name) {
    return 'Avec $name';
  }

  @override
  String addonAdd(String name) {
    return 'Ajouter $name';
  }

  @override
  String salePercentBadge(int percent) {
    return '−$percent %';
  }

  @override
  String get deliveryPlaceTitle => 'Lieu de livraison';

  @override
  String get deliveryPinChoose => 'Placer le lieu de livraison sur la carte';

  @override
  String get deliveryPinNoMapTitle => 'Cette boutique n\'a pas encore de carte';

  @override
  String get deliveryPinNoMapMessage =>
      'Le lieu de livraison sera la position actuelle de votre téléphone. Utilisez-la seulement si vous êtes sur place, sinon demandez à la boutique de livrer à votre adresse.';

  @override
  String get deliveryPinUseHere => 'Utiliser ma position';

  @override
  String get deliveryPinSet => 'Placé sur la carte';

  @override
  String get deliveryPinChange => 'Modifier';

  @override
  String get deliveryNeedPlace => 'Choisissez le lieu de livraison.';

  @override
  String get deliveryNeedPin => 'Placez le lieu de livraison sur la carte.';

  @override
  String get inAppPaidTitle => 'Commande passée';

  @override
  String get inAppPaidBody =>
      'Votre paiement est reçu et votre commande est transmise à la boutique. Retrouvez-la dans vos commandes.';

  @override
  String get inAppConfirmingTitle => 'Paiement reçu';

  @override
  String get inAppConfirmingBody =>
      'Nous avons reçu votre paiement. La boutique confirmera votre commande sous peu.';

  @override
  String get inAppNotPaidTitle => 'Paiement non finalisé';

  @override
  String get inAppNotPaidBody =>
      'Rien n\'a été débité. Votre panier est conservé, vous pouvez réessayer.';

  @override
  String get inAppViewOrders => 'Voir mes commandes';

  @override
  String get inAppBackToCart => 'Retour au panier';

  @override
  String get inAppPayTitle => 'Paiement';

  @override
  String get orderStagePreparing => 'Votre commande est en préparation';

  @override
  String get orderStageShipped => 'En cours de livraison';

  @override
  String get orderStagePostponed => 'Livraison reportée';

  @override
  String get orderStageFailed => 'Nous n\'avons pas pu livrer';

  @override
  String get orderStageReturned => 'Retour à la boutique';

  @override
  String get orderStageDelivered => 'Livrée';

  @override
  String orderStageNewDay(String day) {
    return 'Nouveau jour de livraison : $day';
  }

  @override
  String orderStageTryAgain(String day) {
    return 'Nouvel essai : $day';
  }

  @override
  String orderStageCourier(String name) {
    return 'Livreur : $name';
  }

  @override
  String get orderStageCallCourier => 'Appeler le livreur';

  @override
  String get orderStageFollow => 'Suivre la livraison';

  @override
  String ratingReplyFrom(String business) {
    return 'Réponse de $business';
  }

  @override
  String get currencyLabel => 'Devise';

  @override
  String currencyFromRegion(String currency) {
    return '$currency · selon votre région';
  }

  @override
  String get currencyPickerHint =>
      'Les prix s\'affichent aussi dans cette devise, au cours du jour. Vous payez dans la devise de la boutique, sauf indication contraire au paiement.';

  @override
  String get currencySearch => 'Rechercher une devise';

  @override
  String get currencyShop => 'Devise de la boutique';

  @override
  String get currencyYourRegion => 'Votre région';

  @override
  String get currencyAll => 'Toutes les devises';

  @override
  String get currencyNoMatch => 'Aucune devise ne correspond.';

  @override
  String get currencyUseRegion => 'Utiliser la devise de ma région';

  @override
  String approxPrice(String amount) {
    return '≈ $amount';
  }

  @override
  String youPayApprox(String converted, String total) {
    return '≈ $converted · vous payez $total';
  }

  @override
  String youPayIn(String total) {
    return 'Vous payez $total';
  }

  @override
  String youPayShopCurrency(String total, String currency) {
    return 'Vous payez $total : le paiement par carte de la boutique n\'accepte pas la devise $currency.';
  }

  @override
  String orderInYourCurrency(String total) {
    return '≈ $total dans votre devise';
  }

  @override
  String orderPaidIn(String total) {
    return 'Payé : $total';
  }

  @override
  String get orderDeliveryTitle => 'Livraison';

  @override
  String orderDeliverySlot(String slot) {
    return '$slot, heure de la boutique';
  }

  @override
  String get orderRecipientTitle => 'Destinataire';

  @override
  String get orderAddressTitle => 'Adresse';

  @override
  String get orderGiftTitle => 'Carte cadeau';

  @override
  String orderGiftFrom(String name) {
    return 'De la part de $name';
  }

  @override
  String get orderGiftAnonymous => 'Envoyé anonymement';

  @override
  String get orderSummaryTitle => 'Récapitulatif du paiement';

  @override
  String orderCouponLine(String code) {
    return 'Code promo $code';
  }

  @override
  String get orderDiscountLine => 'Réduction';

  @override
  String orderPointsLine(int points) {
    return 'Points ($points)';
  }

  @override
  String orderShippingTo(String zone) {
    return 'Livraison : $zone';
  }

  @override
  String get orderSlotFee => 'Frais de créneau';

  @override
  String orderTaxIncluded(String tax) {
    return 'Dont $tax';
  }

  @override
  String get bouquetTitle => 'Composez votre bouquet';

  @override
  String get bouquetStepFlowers => 'Fleurs';

  @override
  String get bouquetStepWrap => 'Emballage';

  @override
  String get bouquetStepCard => 'Carte';

  @override
  String get bouquetStepSummary => 'Votre bouquet';

  @override
  String bouquetStepOf(int step, int count) {
    return 'Étape $step sur $count';
  }

  @override
  String get bouquetFlowersLine => 'Choisissez les fleurs à la tige.';

  @override
  String get bouquetWrapLine => 'Choisissez son emballage.';

  @override
  String get bouquetCardLine => 'Choisissez la carte et écrivez votre message.';

  @override
  String get bouquetMessageOnlyLine => 'Écrivez le texte de la carte.';

  @override
  String bouquetStems(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count tiges',
      one: '$count tige',
    );
    return '$_temp0';
  }

  @override
  String bouquetStemsRange(int min, int max) {
    return 'De $min à $max tiges';
  }

  @override
  String bouquetNeedStems(int min) {
    return 'Choisissez au moins $min tiges.';
  }

  @override
  String bouquetMaxStems(int max) {
    return 'Un bouquet compte au maximum $max tiges.';
  }

  @override
  String get bouquetNoWrap => 'Sans emballage';

  @override
  String get bouquetNoWrapLine => 'Les tiges liées à la main.';

  @override
  String get bouquetChooseWrap => 'Choisissez un emballage pour continuer.';

  @override
  String get bouquetNoCard => 'Sans carte';

  @override
  String get bouquetChooseCard => 'Choisissez une carte pour continuer.';

  @override
  String get bouquetWriteMessage => 'Écrivez votre message pour continuer.';

  @override
  String get bouquetSkipCard => 'Passer la carte';

  @override
  String get bouquetTotal => 'Total du bouquet';

  @override
  String get bouquetTotalNote =>
      'La boutique confirme le total dans votre panier.';

  @override
  String get bouquetSendFlowers => 'Offrir des fleurs';

  @override
  String bouquetChange(String part) {
    return 'Modifier : $part';
  }

  @override
  String get bouquetUnavailable =>
      'La composition de bouquet est indisponible pour le moment.';

  @override
  String get bouquetShopInstead => 'Aller à la boutique';

  @override
  String get bouquetInCart => 'Votre bouquet est dans le panier.';

  @override
  String get bouquetHeader => 'Votre bouquet';

  @override
  String bouquetWrapPart(String name) {
    return 'Emballage : $name';
  }

  @override
  String bouquetCardPart(String name) {
    return 'Carte : $name';
  }

  @override
  String bouquetMessage(String message) {
    return '« $message »';
  }

  @override
  String get bouquetRemove => 'Retirer le bouquet';

  @override
  String get paySheetWaitingTitle =>
      'Terminez le paiement dans la fenêtre ouverte';

  @override
  String get paySheetWaitingBody =>
      'Payez-y par carte, Apple Pay ou Google Pay. Vous reviendrez ici une fois le paiement effectué.';

  @override
  String get paySheetChecking => 'Vérification de votre paiement…';

  @override
  String get paySheetPendingTitle =>
      'Votre paiement n\'est pas encore confirmé';

  @override
  String get paySheetPendingBody =>
      'Si vous avez payé, la confirmation arrive en quelques minutes et la commande apparaît dans vos commandes. Vérifiez à nouveau avant de payer une seconde fois.';

  @override
  String get paySheetNotPaidTitle => 'Pas encore payée';

  @override
  String get paySheetNotPaidBody =>
      'Rien n\'a été débité pour cette commande. Vous pouvez payer maintenant, ou fermer et revenir plus tard.';

  @override
  String get paySheetFailedBody =>
      'Le paiement n\'a pas abouti. Vous pouvez réessayer.';

  @override
  String get paySheetClosedTitle => 'Cette commande est clôturée';

  @override
  String get paySheetClosedBody =>
      'Plus rien à payer ici. Si vous la voulez toujours, revenez en arrière et validez à nouveau la commande.';

  @override
  String get paySheetCheckFailedTitle =>
      'Impossible de vérifier votre paiement';

  @override
  String get paySheetCheckFailedBody =>
      'Vérifiez votre connexion et réessayez. Si vous avez payé, votre commande est en sécurité.';

  @override
  String get paySheetCheckAgain => 'Vérifier le paiement';

  @override
  String get paySheetOpenAgain => 'Ouvrir la page de paiement';

  @override
  String get sizeGuide => 'Guide des tailles';

  @override
  String sizeChartIn(String unit) {
    return 'Tableau des tailles ($unit)';
  }

  @override
  String get completeTheLook => 'Complétez le look';

  @override
  String exchangeWithin(int days) {
    String _temp0 = intl.Intl.pluralLogic(
      days,
      locale: localeName,
      other: 'Échange ou retour sous $days jours',
      one: 'Échange ou retour sous un jour',
    );
    return '$_temp0';
  }

  @override
  String optionSoldOut(String option) {
    return '$option, en rupture de stock';
  }

  @override
  String categoryAllOf(String name) {
    return 'Tout : $name';
  }

  @override
  String categoryMenuRow(String name, String count) {
    return '$name, $count';
  }

  @override
  String get specsTitle => 'Caractéristiques';

  @override
  String get specsAll => 'Toutes les caractéristiques';

  @override
  String get specsFewer => 'Moins de caractéristiques';

  @override
  String get compareAdd => 'Comparer';

  @override
  String get compareAdded => 'Ajouté';

  @override
  String compareOpen(int count) {
    return 'Comparer ($count)';
  }

  @override
  String get compareTitle => 'Comparatif';

  @override
  String get compareFull => 'Vous pouvez comparer jusqu\'à 3 produits';

  @override
  String get compareRemove => 'Retirer du comparatif';

  @override
  String get compareEmpty =>
      'Ajoutez deux ou trois produits pour les comparer côte à côte.';

  @override
  String get compareSpec => 'Caractéristique';

  @override
  String get accessoriesTitle => 'Pour l\'accompagner';

  @override
  String accessoriesAdd(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Ajouter $count articles au panier',
      one: 'Ajouter $count article au panier',
    );
    return '$_temp0';
  }

  @override
  String get installmentsSoon =>
      'Paiement en plusieurs fois bientôt disponible';

  @override
  String get tradeInTitle => 'Combien vaut votre ancien appareil ?';

  @override
  String get tradeInLine =>
      'Choisissez votre appareil et son état pour connaître sa valeur en quelques secondes.';

  @override
  String tradeInUpTo(String amount) {
    return 'Jusqu\'à $amount';
  }

  @override
  String get tradeInCheck => 'Estimer sa valeur';

  @override
  String get tradeInModel => 'Votre appareil';

  @override
  String get tradeInStorage => 'Stockage';

  @override
  String get tradeInCondition => 'État';

  @override
  String get tradeInGradeLikeNew => 'Comme neuf';

  @override
  String get tradeInGradeGood => 'Bon';

  @override
  String get tradeInGradeFair => 'Correct';

  @override
  String get tradeInGradeBroken => 'Écran cassé';

  @override
  String get tradeInEstimate => 'Valeur estimée';

  @override
  String get tradeInStart => 'Lancer la reprise';

  @override
  String get tradeInFinal =>
      'La valeur finale est fixée après vérification de l\'appareil par la boutique.';

  @override
  String get tradeInContact => 'Comment la boutique peut-elle vous joindre ?';

  @override
  String get tradeInName => 'Votre nom';

  @override
  String get tradeInPhone => 'Numéro de mobile';

  @override
  String get tradeInNote => 'Une précision ? (facultatif)';

  @override
  String get tradeInSend => 'Envoyer la demande';

  @override
  String get tradeInSent => 'Nous avons reçu votre demande';

  @override
  String tradeInSentLine(String model, String estimate) {
    return 'La boutique vous appellera au sujet de votre $model ($estimate).';
  }

  @override
  String get pcBuilderTitle => 'Montez votre PC';

  @override
  String get pcBuilderLine =>
      'Choisissez chaque composant ; nous vérifions leur compatibilité.';

  @override
  String get pcBuilderStart => 'Commencer le montage';

  @override
  String pcBuilderStep(int step, int count) {
    return 'Étape $step sur $count';
  }

  @override
  String get pcBuilderSkip => 'Passer ce composant';

  @override
  String get pcBuilderNext => 'Composant suivant';

  @override
  String get pcBuilderReview => 'Vérifier la configuration';

  @override
  String get pcBuilderTotal => 'Total de la configuration';

  @override
  String pcBuilderWatts(int watts) {
    return 'Nécessite $watts W';
  }

  @override
  String get pcBuilderAddAll => 'Ajouter la configuration au panier';

  @override
  String get pcBuilderAdded => 'La configuration est dans votre panier';

  @override
  String get pcBuilderFits => 'Tous les composants sont compatibles';

  @override
  String get pcBuilderEmpty => 'Aucun composant ici pour l\'instant';

  @override
  String get pcBuilderOptional => 'Facultatif';

  @override
  String get pcPartCpu => 'Processeur';

  @override
  String get pcPartBoard => 'Carte mère';

  @override
  String get pcPartRam => 'Mémoire';

  @override
  String get pcPartGpu => 'Carte graphique';

  @override
  String get pcPartStorage => 'Stockage';

  @override
  String get pcPartCooler => 'Refroidissement';

  @override
  String get pcPartPsu => 'Alimentation';

  @override
  String get pcPartCase => 'Boîtier';

  @override
  String pcIssueSocket(String part) {
    return 'Incompatible avec le socket du composant : $part';
  }

  @override
  String pcIssueMemory(String part) {
    return 'Type de mémoire non pris en charge par le composant : $part';
  }

  @override
  String pcIssuePower(int watts) {
    return 'Puissance insuffisante pour cette configuration ($watts W)';
  }

  @override
  String pcIssueSize(String part) {
    return 'Trop petit pour le composant : $part';
  }

  @override
  String get specFilterEmpty => 'Aucun résultat pour l\'instant';

  @override
  String get appointmentStatusApproved => 'Approuvé';

  @override
  String get appointmentStatusPending => 'En attente';

  @override
  String get appointmentStatusCancelled => 'Annulé';

  @override
  String get appointmentStatusRejected => 'Refusé';

  @override
  String get appointmentStatusNoShow => 'Absence';

  @override
  String get appointmentStatusCompleted => 'Terminé';

  @override
  String get propertyTypeApartment => 'Appartement';

  @override
  String get propertyTypeVilla => 'Villa';

  @override
  String get propertyTypeHouse => 'Maison';

  @override
  String get propertyTypeTownhouse => 'Maison de ville';

  @override
  String get propertyTypeDuplex => 'Duplex';

  @override
  String get propertyTypePenthouse => 'Penthouse';

  @override
  String get propertyTypeStudio => 'Studio';

  @override
  String get propertyTypeChalet => 'Chalet';

  @override
  String get propertyTypeLand => 'Terrain';

  @override
  String get propertyTypeOffice => 'Bureau';

  @override
  String get propertyTypeShop => 'Local commercial';

  @override
  String get propertyTypeWarehouse => 'Entrepôt';

  @override
  String get propertyTypeBuilding => 'Immeuble';

  @override
  String get travelPower => 'Prise électrique';

  @override
  String get travelEntertainment => 'Divertissement';

  @override
  String get travelLounge => 'Salon';

  @override
  String get travelSeatsNotLoaded => 'Les sièges n\'ont pas chargé.';

  @override
  String get travelSeatsCantChange =>
      'Les sièges de ce vol ne sont pas modifiables dans l\'appli.';

  @override
  String get servicesNoneInCategory => 'Aucun service dans cette catégorie';

  @override
  String get servicesNoneInCategoryText =>
      'Choisissez une autre catégorie ou voyez tous les services.';

  @override
  String get servicesSeeAll => 'Voir tous les services';

  @override
  String get travelNoPaymentYet =>
      'Le paiement dans l\'appli n\'est pas encore possible. Choisissez un séjour à payer à l\'hôtel ou contactez-nous.';

  @override
  String get productDetailsTitle => 'Détails';

  @override
  String get productInfoIngredients => 'Ingrédients';

  @override
  String get productInfoHowToUse => 'Mode d\'emploi';

  @override
  String get productInfoSafety => 'Sécurité';

  @override
  String get productInfoMaterials => 'Matières';

  @override
  String get productInfoCare => 'Entretien';

  @override
  String get productInfoInTheBox => 'Contenu de la boîte';

  @override
  String get productBadgeGenuine => 'Produit authentique';

  @override
  String get productBadgeSafetyTested => 'Sécurité testée';

  @override
  String get productBadgeOrganic => 'Bio';

  @override
  String get productBadgeHandmade => 'Fait main';

  @override
  String get productBadgeCrueltyFree => 'Non testé sur les animaux';

  @override
  String get productBadgeGiftWrap => 'Emballage cadeau disponible';

  @override
  String productExpiry(String date) {
    return 'À consommer de préférence avant le $date';
  }

  @override
  String productAgeMonths(int from, int to) {
    return 'De $from à $to mois';
  }

  @override
  String productAgeYears(int from, int to) {
    String _temp0 = intl.Intl.pluralLogic(
      to,
      locale: localeName,
      other: 'De $from à $to ans',
      one: 'De $from à $to an',
    );
    return '$_temp0';
  }

  @override
  String productAgeMixed(int from, int to) {
    String _temp0 = intl.Intl.pluralLogic(
      to,
      locale: localeName,
      other: 'De $from mois à $to ans',
      one: 'De $from mois à $to an',
    );
    return '$_temp0';
  }

  @override
  String productAgePlusMonths(int from) {
    String _temp0 = intl.Intl.pluralLogic(
      from,
      locale: localeName,
      other: 'Dès $from mois',
      one: 'Dès $from mois',
    );
    return '$_temp0';
  }

  @override
  String productAgePlusYears(int from) {
    String _temp0 = intl.Intl.pluralLogic(
      from,
      locale: localeName,
      other: 'Dès $from ans',
      one: 'Dès $from an',
    );
    return '$_temp0';
  }

  @override
  String quizStep(int n, int total) {
    return 'Question $n sur $total';
  }

  @override
  String get quizAgain => 'Recommencer';

  @override
  String get quizResultTitle => 'Votre résultat';

  @override
  String sizeFinderFits(String size) {
    return 'La taille qui vous va : $size';
  }

  @override
  String swatchChosen(String name) {
    return '$name, sélectionné';
  }

  @override
  String get productDimensions => 'Dimensions';

  @override
  String get productMadeToOrder => 'Fabriqué sur commande';

  @override
  String get deliverySlotsKept =>
      'Nous garderons ce jour et ce créneau pour votre commande.';

  @override
  String get deliverySlotsAssembly =>
      'L\'équipe assure le montage le jour même.';

  @override
  String get deliverySlotsNone =>
      'Aucun jour de livraison n\'est disponible pour le moment.';

  @override
  String get saveToWishlist => 'Ajouter aux favoris';

  @override
  String get wishlistOnPhone =>
      'Vos favoris sont gardés sur ce téléphone. Connectez-vous pour les retrouver sur tous vos téléphones.';

  @override
  String get wishlistFailed => 'Impossible de modifier vos favoris. Réessayez.';

  @override
  String get reviewAddPhotos => 'Ajouter des photos';

  @override
  String reviewPhotosCount(int count, int max) {
    return '$count photos sur $max';
  }

  @override
  String get reviewPhotoRemove => 'Retirer cette photo';

  @override
  String reviewPhotoTooBig(String size) {
    return 'Cette photo est trop lourde. Choisissez-en une de $size maximum.';
  }

  @override
  String get reviewPhotoType => 'Choisissez une photo (JPEG, PNG ou WebP).';

  @override
  String get reviewOnlyBuyers =>
      'Seuls les clients ayant acheté ce produit peuvent donner leur avis.';

  @override
  String reviewsSeeAll(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Voir les $count avis',
      one: 'Voir l\'avis',
    );
    return '$_temp0';
  }

  @override
  String get reviewPhotosTitle => 'Photos des clients';

  @override
  String reviewPhotoOf(int n) {
    return 'Photo client $n';
  }

  @override
  String get notifyMeBack => 'M\'avertir de son retour';

  @override
  String get notifyMeWaiting => 'Nous vous préviendrons de son retour';

  @override
  String get notifyMeStop => 'Ne plus m\'avertir';

  @override
  String get notifyMeSaved =>
      'C\'est noté. Vous recevrez une notification dès son retour en stock.';

  @override
  String get notifyMeSignIn => 'Connectez-vous pour être averti de son retour.';

  @override
  String get filterPrice => 'Prix';

  @override
  String get filterBrand => 'Marque';

  @override
  String filterPriceRange(String min, String max) {
    return 'De $min à $max';
  }

  @override
  String get filterOpen => 'Filtrer les produits';

  @override
  String get productBuyNow => 'Acheter';

  @override
  String productPriceFrom(String price) {
    return 'Dès $price';
  }

  @override
  String get productDeliveryReturns => 'Livraison et retours';

  @override
  String get communityTabFeed => 'Communauté';

  @override
  String get communityTabQuestions => 'Q/R';

  @override
  String get communityTabGroups => 'Groupes';

  @override
  String get communityTabMessages => 'Messages';

  @override
  String get communityTabProfile => 'Profil';

  @override
  String get communityFeedEmpty => 'Aucune publication pour l\'instant';

  @override
  String get communityQuestionsEmpty => 'Aucune question pour l\'instant';

  @override
  String get communityGroupsEmpty => 'Aucun groupe pour l\'instant';

  @override
  String get communityMessagesEmpty => 'Aucun message pour l\'instant';

  @override
  String get communityPrivate => 'Privé';

  @override
  String get communityJoin => 'Rejoindre';

  @override
  String get communityJoined => 'Membre';

  @override
  String get communityAccepted => 'Réponse acceptée';

  @override
  String get communityUnread => 'Non lu';

  @override
  String get communityAnswerHint => 'Écrire une réponse';

  @override
  String get communityMessageHint => 'Écrire un message';

  @override
  String get communitySend => 'Envoyer';

  @override
  String get communitySignInTitle => 'Connectez-vous pour participer';

  @override
  String get communitySignInMessage =>
      'Votre profil et vos messages apparaissent ici après connexion.';

  @override
  String get communityAccount => 'Compte et paramètres';

  @override
  String get noNotificationsMessageCommunity =>
      'Les réponses, messages et actualités de la communauté apparaîtront ici.';

  @override
  String communityAnswers(int count) {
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
  String communityComments(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count commentaires',
      one: '$count commentaire',
      zero: 'Aucun commentaire',
    );
    return '$_temp0';
  }

  @override
  String communityMembers(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count membres',
      one: '$count membre',
    );
    return '$_temp0';
  }

  @override
  String learningNextShort(String title) {
    return 'Ensuite · $title';
  }

  @override
  String learningDoneOf(int done, int total) {
    return '$done sur $total terminées';
  }

  @override
  String get learningResumeShort => 'Reprendre';

  @override
  String mastheadMorning(String name) {
    return 'Bonjour, $name';
  }

  @override
  String mastheadAfternoon(String name) {
    return 'Bon après-midi, $name';
  }

  @override
  String mastheadEvening(String name) {
    return 'Bonsoir, $name';
  }

  @override
  String get mastheadWelcome => 'Bienvenue';

  @override
  String get bandShow => 'Afficher';

  @override
  String get bandHide => 'Masquer';

  @override
  String get bandForgot => 'Mot de passe oublié ?';

  @override
  String get bandCreate => 'Créer un compte';

  @override
  String get sheetSearch => 'Rechercher des cours';

  @override
  String get sheetMostChosen => 'Le plus choisi';

  @override
  String get ledgerCertificates => 'Certificats';

  @override
  String get ledgerInThisLesson => 'Dans cette leçon';

  @override
  String get ledgerMarkDone => 'Marquer comme terminé';

  @override
  String get notesNew => 'Nouvelles';

  @override
  String get notesEarlier => 'Plus anciennes';

  @override
  String get settingsAuto => 'Auto';

  @override
  String get searchRecent => 'Récents';

  @override
  String get searchTry => 'Essayez';

  @override
  String get searchClear => 'Effacer la recherche';

  @override
  String get searchNothing => 'Aucun résultat';

  @override
  String get searchNothingLine =>
      'Essayez un autre mot ou un sujet ci-dessous.';

  @override
  String searchResults(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count cours',
      one: '$count cours',
    );
    return '$_temp0';
  }

  @override
  String get signInAsReviewer => 'Connexion évaluateur';

  @override
  String get showroomTabCars => 'Voitures';

  @override
  String get showroomTabRent => 'Louer une voiture';

  @override
  String get showroomTabBookings => 'Réservations';

  @override
  String get showroomRentTitle => 'Voitures à louer';

  @override
  String get showroomSellYourCar => 'Vendez votre voiture';

  @override
  String get showroomSearchHint => 'Marque ou modèle';

  @override
  String get showroomLoadingCars => 'Chargement des voitures';

  @override
  String get showroomNoCarsTitle => 'Aucune voiture trouvée';

  @override
  String get showroomNoCarsMessage =>
      'Essayez moins de filtres ou une autre recherche.';

  @override
  String get showroomMake => 'Marque';

  @override
  String get showroomModel => 'Modèle';

  @override
  String get showroomBody => 'Carrosserie';

  @override
  String get showroomFuel => 'Carburant';

  @override
  String get showroomTransmission => 'Boîte de vitesses';

  @override
  String get showroomYear => 'Année';

  @override
  String get showroomDailyRange => 'Prix par jour';

  @override
  String get showroomMileageUpTo => 'Kilométrage max.';

  @override
  String get showroomKmUnit => 'km';

  @override
  String get showroomSortYear => 'Modèles récents';

  @override
  String get showroomSortMileage => 'Moins de km';

  @override
  String get showroomBodySedan => 'Berline';

  @override
  String get showroomBodySuv => 'SUV';

  @override
  String get showroomBodyHatchback => 'Compacte';

  @override
  String get showroomBodyCoupe => 'Coupé';

  @override
  String get showroomBodyConvertible => 'Cabriolet';

  @override
  String get showroomBodyPickup => 'Pick-up';

  @override
  String get showroomBodyVan => 'Fourgon';

  @override
  String get showroomBodyWagon => 'Break';

  @override
  String get showroomBodyMinivan => 'Monospace';

  @override
  String get showroomBodySports => 'Sportive';

  @override
  String get showroomBodyClassic => 'Collection';

  @override
  String get showroomFuelPetrol => 'Essence';

  @override
  String get showroomFuelDiesel => 'Diesel';

  @override
  String get showroomFuelHybrid => 'Hybride';

  @override
  String get showroomFuelPluginHybrid => 'Hybride rechargeable';

  @override
  String get showroomFuelElectric => 'Électrique';

  @override
  String get showroomFuelLpg => 'GPL';

  @override
  String get showroomAutomatic => 'Automatique';

  @override
  String get showroomManual => 'Manuelle';

  @override
  String get showroomDriveFwd => 'Traction avant';

  @override
  String get showroomDriveRwd => 'Propulsion';

  @override
  String get showroomDriveAwd => 'Transmission intégrale';

  @override
  String get showroomForRent => 'À louer';

  @override
  String get showroomUsed => 'Occasion';

  @override
  String get showroomNew => 'Neuve';

  @override
  String get showroomReserved => 'Réservée';

  @override
  String get showroomSold => 'Vendue';

  @override
  String get showroomRented => 'Louée';

  @override
  String showroomKm(String number) {
    return '$number km';
  }

  @override
  String get showroomPriceOnRequest => 'Prix sur demande';

  @override
  String showroomPerDay(String price) {
    return '$price par jour';
  }

  @override
  String showroomPerWeek(String price) {
    return '$price par semaine';
  }

  @override
  String get showroomNegotiable => 'Négociable';

  @override
  String get showroomFeatured => 'À la une';

  @override
  String get showroomSave => 'Enregistrer';

  @override
  String get showroomUnsave => 'Retirer des favoris';

  @override
  String get showroomLoadingCar => 'Chargement de la voiture';

  @override
  String showroomStockNumber(String reference) {
    return 'Stock n° $reference';
  }

  @override
  String get showroomSpecs => 'Fiche technique';

  @override
  String get showroomMileage => 'Kilométrage';

  @override
  String get showroomDrive => 'Motricité';

  @override
  String get showroomEngine => 'Moteur';

  @override
  String get showroomPower => 'Puissance';

  @override
  String showroomHorsepower(int power) {
    return '$power ch';
  }

  @override
  String get showroomSeats => 'Places';

  @override
  String get showroomDoors => 'Portes';

  @override
  String get showroomColour => 'Couleur';

  @override
  String get showroomWarranty => 'Garantie';

  @override
  String showroomMonths(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count mois',
      one: '$count mois',
    );
    return '$_temp0';
  }

  @override
  String get showroomFeatures => 'Équipements';

  @override
  String get showroomInspection => 'Contrôle';

  @override
  String showroomScore(int score) {
    return '$score sur 100';
  }

  @override
  String showroomInspectedOn(String date) {
    return 'Contrôlée le $date';
  }

  @override
  String get showroomSimilar => 'Voitures similaires';

  @override
  String get showroomRentByCall =>
      'Appelez le showroom pour louer cette voiture.';

  @override
  String get showroomRentThis => 'Louer cette voiture';

  @override
  String get showroomBookTestDrive => 'Réserver un essai';

  @override
  String get showroomAsk => 'Demander';

  @override
  String get showroomFinanceTitle => 'Mensualités';

  @override
  String showroomPerMonth(String price) {
    return '$price par mois';
  }

  @override
  String showroomFinanceLine(String down, String percent, String rate) {
    return 'Apport $down ($percent %), $rate % par an';
  }

  @override
  String get showroomFinanceNote =>
      'Estimation, pas une offre de crédit. Le showroom confirme les conditions.';

  @override
  String get showroomVisit => 'Visiter le showroom';

  @override
  String showroomHours(String opens, String closes) {
    return 'Ouvert de $opens à $closes';
  }

  @override
  String showroomClosedOn(String days) {
    return 'Fermé : $days';
  }

  @override
  String get showroomAskTitle => 'Contacter le showroom';

  @override
  String get showroomKindQuestion => 'Question';

  @override
  String get showroomKindQuote => 'Devis';

  @override
  String get showroomKindCallBack => 'Rappelez-moi';

  @override
  String showroomInquiryTemplate(String car) {
    return 'Bonjour, la $car m\'intéresse. Est-elle toujours disponible ?';
  }

  @override
  String get showroomWriteQuestion => 'Rédigez votre question.';

  @override
  String get showroomInquirySent => 'Envoyé. Le showroom vous répondra.';

  @override
  String get showroomYourPhone => 'Votre téléphone';

  @override
  String get showroomPhoneHelp => 'Pour que le showroom puisse vous appeler.';

  @override
  String get showroomYourDetails => 'Vos coordonnées';

  @override
  String get showroomNoteHint => 'Note pour le showroom (facultatif)';

  @override
  String get showroomRentOff => 'Location non proposée';

  @override
  String get showroomRentOffMessage =>
      'Ce showroom ne loue pas de voitures dans l\'appli.';

  @override
  String get showroomNotBookable =>
      'Location indisponible dans l\'appli pour le moment';

  @override
  String get showroomNotBookableMessage => 'Appelez le showroom pour la louer.';

  @override
  String get showroomLoadingDays => 'Chargement des jours libres';

  @override
  String get showroomChooseDays => 'Choisissez vos jours';

  @override
  String get showroomTapPickup =>
      'Touchez le jour du retrait, puis celui du retour.';

  @override
  String get showroomTapReturn => 'Touchez maintenant le jour du retour.';

  @override
  String get showroomClosedThatDay => 'Le showroom est fermé ce jour-là.';

  @override
  String get showroomDaysTaken =>
      'La voiture est prise certains de ces jours. Choisissez-en d\'autres.';

  @override
  String showroomDaysRule(int min, int max) {
    return 'Location de $min à $max jours.';
  }

  @override
  String get showroomPickupDay => 'Retrait';

  @override
  String get showroomReturnDay => 'Retour';

  @override
  String get showroomTaken => 'Pris';

  @override
  String get showroomClosed => 'Fermé';

  @override
  String get showroomEarlierMonth => 'Mois précédent';

  @override
  String get showroomLaterMonth => 'Mois suivant';

  @override
  String showroomDaysCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count jours',
      one: '$count jour',
    );
    return '$_temp0';
  }

  @override
  String get showroomPickupTime => 'Heure de retrait';

  @override
  String get showroomDeliveryTime => 'Heure de livraison';

  @override
  String get showroomNoTimesToday =>
      'Plus d\'heure de retrait aujourd\'hui. Choisissez un autre jour.';

  @override
  String get showroomExtras => 'Options';

  @override
  String get showroomInsurance => 'Assurance';

  @override
  String get showroomDelivery => 'Me livrer la voiture';

  @override
  String get showroomFree => 'Gratuit';

  @override
  String get showroomDeliveryAddress => 'Adresse de livraison';

  @override
  String get showroomWriteAddress =>
      'Saisissez l\'adresse de livraison de la voiture.';

  @override
  String showroomRentAndPay(String amount) {
    return 'Louer et payer $amount';
  }

  @override
  String get showroomRentNow => 'Louer';

  @override
  String get showroomRentalBooked => 'Votre location est réservée.';

  @override
  String get showroomPaidMessage => 'Merci. Votre paiement est validé.';

  @override
  String get showroomNotPaidMessage =>
      'Pas encore payé. Payez avant la fin du blocage pour garder la voiture.';

  @override
  String get showroomPriceTitle => 'Prix';

  @override
  String get showroomRentLabel => 'Location';

  @override
  String get showroomTotal => 'Total';

  @override
  String get showroomPayInApp => 'Payé dans l\'appli';

  @override
  String get showroomDepositNow => 'Acompte payé dans l\'appli';

  @override
  String get showroomAtPickup => 'Au retrait';

  @override
  String get showroomSecurityDeposit => 'Caution';

  @override
  String showroomSecurityOnline(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other:
          'Payée maintenant dans l\'appli et rendue sous $count jours après le retour.',
      one:
          'Payée maintenant dans l\'appli et rendue sous $count jour après le retour.',
      zero: 'Payée maintenant dans l\'appli et rendue au retour.',
    );
    return '$_temp0';
  }

  @override
  String showroomSecurityAtShowroom(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other:
          'Payée au showroom au retrait et rendue sous $count jours après le retour.',
      one:
          'Payée au showroom au retrait et rendue sous $count jour après le retour.',
      zero: 'Payée au showroom au retrait et rendue au retour.',
    );
    return '$_temp0';
  }

  @override
  String get showroomDueNow => 'À payer maintenant';

  @override
  String showroomCancelHours(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Annulation gratuite jusqu\'à $count heures avant le retrait.',
      one: 'Annulation gratuite jusqu\'à $count heure avant le retrait.',
    );
    return '$_temp0';
  }

  @override
  String get showroomRentalTerms => 'Conditions de location';

  @override
  String get showroomRentalTitle => 'Location';

  @override
  String get showroomLoadingRental => 'Chargement de la location';

  @override
  String showroomReference(String reference) {
    return 'Réservation $reference';
  }

  @override
  String showroomPayBy(String time) {
    return 'Payez avant $time pour garder la voiture.';
  }

  @override
  String showroomPayAmount(String amount) {
    return 'Payer $amount';
  }

  @override
  String get showroomCancelRental => 'Annuler la location';

  @override
  String get showroomCancelRentalTitle => 'Annuler cette location ?';

  @override
  String get showroomCancelRentalMessage =>
      'La voiture redeviendra disponible.';

  @override
  String get showroomCancelPaidMessage =>
      'Tout remboursement suit les conditions d\'annulation du showroom.';

  @override
  String get showroomRentalCancelled => 'Location annulée.';

  @override
  String get showroomCancelledByYou => 'Vous avez annulé cette location.';

  @override
  String get showroomCancelledUnpaid => 'Annulée faute de paiement à temps.';

  @override
  String get showroomCancelledByShowroom =>
      'Le showroom a annulé cette location.';

  @override
  String get showroomYourDays => 'Vos jours';

  @override
  String get showroomBroughtOn => 'Livraison';

  @override
  String get showroomBroughtTo => 'Adresse';

  @override
  String showroomDayAt(String day, String time) {
    return '$day à $time';
  }

  @override
  String get showroomIncluded => 'Inclus';

  @override
  String get showroomPayment => 'Paiement';

  @override
  String get showroomState => 'Statut';

  @override
  String get showroomRefund => 'Remboursement';

  @override
  String get showroomWhereToPickUp => 'Lieu de retrait';

  @override
  String get showroomBringLicence =>
      'Apportez votre permis et une pièce d\'identité au retrait.';

  @override
  String get showroomAwaitingPayment => 'En attente de paiement';

  @override
  String get showroomConfirmed => 'Confirmée';

  @override
  String get showroomPickedUp => 'Retirée';

  @override
  String get showroomReturned => 'Rendue';

  @override
  String get showroomCancelled => 'Annulée';

  @override
  String get showroomUnpaid => 'Non payée';

  @override
  String get showroomDepositPaid => 'Acompte payé';

  @override
  String get showroomPaid => 'Payé';

  @override
  String get showroomRefundDue => 'Remboursement en cours';

  @override
  String get showroomRefunded => 'Remboursé';

  @override
  String get showroomSecurityDue => 'À payer';

  @override
  String get showroomSecurityHeld => 'Conservée par le showroom';

  @override
  String get showroomSecurityReturnDue => 'En cours de restitution';

  @override
  String get showroomSecurityReturned => 'Restituée';

  @override
  String get showroomTestDrivesOff => 'Essais non proposés';

  @override
  String showroomTestDriveIntro(int minutes) {
    return 'Un essai d\'environ $minutes minutes avec l\'équipe du showroom. Choisissez un jour et une heure, le showroom confirme.';
  }

  @override
  String get showroomChooseDay => 'Jour';

  @override
  String get showroomChooseTime => 'Choisir une heure';

  @override
  String get showroomNoTimesThatDay =>
      'Aucune heure libre ce jour-là. Choisissez un autre jour.';

  @override
  String showroomBookAt(String day, String time) {
    return 'Réserver $day à $time';
  }

  @override
  String get showroomTestDriveBooked =>
      'Essai demandé. Le showroom va le confirmer.';

  @override
  String get showroomTestDrive => 'Essai';

  @override
  String get showroomDetails => 'Détails';

  @override
  String get showroomHowLong => 'Durée';

  @override
  String showroomMinutes(int minutes) {
    return '$minutes min';
  }

  @override
  String get showroomTheirReply => 'Réponse du showroom';

  @override
  String get showroomCancelTestDrive => 'Annuler l\'essai';

  @override
  String get showroomCancelTestDriveTitle => 'Annuler cet essai ?';

  @override
  String get showroomCancelTestDriveMessage => 'Le showroom en sera informé.';

  @override
  String get showroomTestDriveCancelled => 'Essai annulé.';

  @override
  String get showroomRentals => 'Locations';

  @override
  String get showroomTestDrives => 'Essais';

  @override
  String get showroomCarsOffered => 'Voitures proposées';

  @override
  String get showroomInquiries => 'Demandes';

  @override
  String get showroomSignInTitle => 'Connectez-vous pour voir vos réservations';

  @override
  String get showroomSignInMessage =>
      'Vos locations, essais, voitures proposées et demandes sont ici.';

  @override
  String get showroomNothingHere => 'Rien à afficher ici';

  @override
  String get showroomNoRentals => 'Aucune location';

  @override
  String get showroomNoRentalsMessage =>
      'Les voitures que vous louez s\'affichent ici.';

  @override
  String get showroomSeeCarsForRent => 'Voir les voitures à louer';

  @override
  String showroomDayToDay(String from, String to) {
    return 'Du $from au $to';
  }

  @override
  String get showroomNoTestDrives => 'Aucun essai';

  @override
  String get showroomNoTestDrivesMessage =>
      'Réservez-en un depuis la page d\'une voiture.';

  @override
  String get showroomOfferAnother => 'Proposer une autre voiture';

  @override
  String get showroomNoCarsOffered => 'Aucune voiture proposée';

  @override
  String get showroomNoCarsOfferedMessage =>
      'Proposez votre voiture et le showroom vous fait une offre.';

  @override
  String showroomOfferOf(String amount) {
    return 'Offre : $amount';
  }

  @override
  String get showroomAskShowroom => 'Poser une question au showroom';

  @override
  String get showroomNoInquiries => 'Aucune demande';

  @override
  String get showroomNoInquiriesMessage =>
      'Vos questions au showroom s\'affichent ici avec ses réponses.';

  @override
  String get showroomCarOffered => 'Voiture proposée';

  @override
  String get showroomTheirOffer => 'Offre du showroom';

  @override
  String get showroomWhatYouSent => 'Votre envoi';

  @override
  String get showroomTrim => 'Finition';

  @override
  String get showroomAskingPrice => 'Prix demandé';

  @override
  String get showroomPhotos => 'Photos';

  @override
  String get showroomInquiry => 'Demande';

  @override
  String get showroomYouAsked => 'Votre question';

  @override
  String get showroomNoReplyYet =>
      'Pas encore de réponse. Le showroom vous répondra bientôt.';

  @override
  String get showroomRequested => 'En attente du showroom';

  @override
  String get showroomCompleted => 'Terminé';

  @override
  String get showroomReceived => 'Reçue';

  @override
  String get showroomContacted => 'En contact';

  @override
  String get showroomOfferMade => 'Offre faite';

  @override
  String get showroomBought => 'Achetée par le showroom';

  @override
  String get showroomDeclined => 'Refusée';

  @override
  String get showroomWaitingReply => 'En attente de réponse';

  @override
  String get showroomAnswered => 'Répondu';

  @override
  String get showroomClosedInquiry => 'Clôturée';

  @override
  String get showroomSellOff => 'Vente de voiture non proposée';

  @override
  String get showroomSellSignIn =>
      'Connectez-vous pour proposer votre voiture au showroom.';

  @override
  String get showroomSellIntro =>
      'Décrivez votre voiture et ajoutez des photos. Le showroom l\'examine et vous fait une offre.';

  @override
  String get showroomYourCar => 'Votre voiture';

  @override
  String get showroomRequired => 'Obligatoire';

  @override
  String showroomYearRule(int year) {
    return 'Une année de 1950 à $year';
  }

  @override
  String get showroomMileageKm => 'Kilométrage (km)';

  @override
  String get showroomTrimOptional => 'Finition (facultatif)';

  @override
  String get showroomColourOptional => 'Couleur (facultatif)';

  @override
  String showroomPhotosCount(int count, int max) {
    return 'Photos ($count sur $max)';
  }

  @override
  String get showroomAddPhoto => 'Ajouter une photo';

  @override
  String get showroomRemovePhoto => 'Retirer la photo';

  @override
  String get showroomPhotoType =>
      'Choisissez une photo JPEG, PNG ou WebP de 8 Mo maximum.';

  @override
  String get showroomPriceAndContact => 'Prix et contact';

  @override
  String showroomAskingOptional(String currency) {
    return 'Votre prix en $currency (facultatif)';
  }

  @override
  String get showroomAskingHelp =>
      'Laissez vide pour recevoir l\'offre du showroom.';

  @override
  String get showroomNotesOptional =>
      'Autres infos sur la voiture (facultatif)';

  @override
  String showroomSendingPhotos(int index, int total) {
    return 'Envoi de la photo $index sur $total';
  }

  @override
  String get showroomSendOffer => 'Envoyer au showroom';

  @override
  String get showroomOfferSent =>
      'Envoyé. Le showroom vous répondra avec une offre.';

  @override
  String get showroomSavedSignIn => 'Connectez-vous pour vos favoris';

  @override
  String get showroomSavedSignInMessage =>
      'Vos voitures favorites restent sur tous vos appareils.';

  @override
  String get showroomNoSaved => 'Aucune voiture en favori';

  @override
  String get showroomNoSavedMessage =>
      'Touchez le cœur d\'une voiture pour la garder ici.';

  @override
  String get showroomBrowseCars => 'Voir les voitures';

  @override
  String get noNotificationsMessageShowroom =>
      'Les nouvelles de vos locations, essais et offres s\'afficheront ici.';

  @override
  String get showroomNotFound =>
      'Introuvable. Ce contenu a peut-être été supprimé.';

  @override
  String get boutiquesTitle => 'Boutiques';

  @override
  String get boutiquesLoading => 'Chargement des boutiques';

  @override
  String get boutiquesEmptyTitle => 'Aucune boutique pour l\'instant';

  @override
  String get boutiquesEmptyMessage =>
      'Les boutiques du magasin s\'afficheront ici.';

  @override
  String boutiqueProductCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count produits',
      one: '$count produit',
      zero: 'Aucun produit',
    );
    return '$_temp0';
  }

  @override
  String boutiqueFrom(String name) {
    return 'De $name';
  }

  @override
  String boutiqueOpen(String name) {
    return 'Ouvrir $name';
  }

  @override
  String get boutiqueNoProductsTitle => 'Aucun produit pour l\'instant';

  @override
  String get boutiqueNoProductsMessage =>
      'Cette boutique n\'a pas encore ajouté de produits. Revenez bientôt.';

  @override
  String boutiqueSubtotal(String name, String amount) {
    return '$name : $amount';
  }

  @override
  String offerBuyGetFree(int buy, int get) {
    return 'Achetez $buy, recevez $get en cadeau';
  }

  @override
  String offerBuyGetPercent(int buy, int get, int percent) {
    return 'Achetez $buy, $get à −$percent %';
  }

  @override
  String offerSaving(String offer, String amount) {
    return '$offer : vous économisez $amount';
  }

  @override
  String get wheelTitle => 'Tournez la roue';

  @override
  String get wheelBannerText =>
      'Gagnez un code promo pour votre prochaine commande.';

  @override
  String get wheelBannerButton => 'Tourner';

  @override
  String get wheelRuleOnce =>
      'Un seul tour. Chaque lot est un code promo pour une commande.';

  @override
  String get wheelRuleDay =>
      'Un tour par jour. Chaque lot est un code promo pour une commande.';

  @override
  String get wheelRuleWeek =>
      'Un tour par semaine. Chaque lot est un code promo pour une commande.';

  @override
  String get wheelSpin => 'Tourner';

  @override
  String get wheelSignIn => 'Se connecter pour jouer';

  @override
  String wheelNextSpin(String when) {
    return 'Prochain tour : $when';
  }

  @override
  String get wheelNoMoreSpins => 'Vous avez déjà joué.';

  @override
  String wheelWon(String label) {
    return 'Vous avez gagné : $label';
  }

  @override
  String get wheelNoPrizeTitle => 'Pas de lot cette fois';

  @override
  String get wheelNoPrizeMessage => 'Merci d\'avoir joué.';

  @override
  String wheelPercentOff(int percent) {
    return '−$percent % sur votre commande';
  }

  @override
  String wheelAmountOff(String amount) {
    return '−$amount sur votre commande';
  }

  @override
  String wheelMinOrder(String amount) {
    return 'Dès $amount d\'achat';
  }

  @override
  String get wheelYourCode => 'Votre code';

  @override
  String wheelCodeUntil(String date) {
    return 'Pour une commande, jusqu\'au $date';
  }

  @override
  String get wheelCodeExpired => 'Ce code a expiré.';

  @override
  String get wheelCopy => 'Copier';

  @override
  String get wheelCopied => 'Code copié';

  @override
  String get wheelUseInCart => 'Utiliser au panier';

  @override
  String get wheelClosedTitle => 'La roue fait une pause';

  @override
  String get wheelClosedMessage =>
      'Aucune roue à tourner pour le moment. Revenez bientôt.';

  @override
  String get wheelLastPrize => 'Votre dernier lot';

  @override
  String wheelSemantics(String labels) {
    return 'Roue des lots : $labels';
  }

  @override
  String get groupBuyTitle => 'Achat groupé';

  @override
  String groupPricePill(String price) {
    return 'Prix groupé $price';
  }

  @override
  String groupUsualPrice(String price) {
    return 'Prix habituel $price';
  }

  @override
  String groupJoinedOf(int members, int size) {
    return '$members inscrits sur $size';
  }

  @override
  String groupPlacesLeft(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Plus que $count places',
      one: 'Plus qu\'une place',
      zero: 'Plus de place',
    );
    return '$_temp0';
  }

  @override
  String groupEndsIn(String time) {
    return 'Fin dans $time';
  }

  @override
  String groupStartHint(int size) {
    return 'Lancez le groupe. Dès $size participants, chacun obtient ce prix.';
  }

  @override
  String get groupHowItWorks =>
      'L\'inscription est gratuite. Une fois le groupe complet, vous recevez une commande à ce prix, à payer sous 24 heures. S\'il ne se remplit pas à temps, rien n\'est débité.';

  @override
  String get groupJoin => 'Rejoindre le groupe';

  @override
  String get groupSignInToJoin => 'Se connecter pour participer';

  @override
  String groupYouAreIn(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Vous êtes dans le groupe avec $count articles',
      one: 'Vous êtes dans le groupe avec $count article',
    );
    return '$_temp0';
  }

  @override
  String get groupLeave => 'Quitter le groupe';

  @override
  String get groupJoinedMessage =>
      'C\'est fait ! Nous vous préviendrons quand le groupe sera complet.';

  @override
  String get groupLeftMessage => 'Vous avez quitté le groupe.';

  @override
  String get groupCompleteMessage =>
      'Le groupe est complet ! Payez votre commande sous 24 heures.';

  @override
  String get groupInvite => 'Inviter des amis';

  @override
  String get myGroups => 'Mes groupes';

  @override
  String get myGroupsEmptyTitle => 'Aucun groupe pour l\'instant';

  @override
  String get myGroupsEmptyMessage =>
      'Rejoignez un groupe sur un produit à prix groupé et il s\'affichera ici.';

  @override
  String get groupStatusOpen => 'Ouvert';

  @override
  String get groupStatusComplete => 'Complet';

  @override
  String get groupStatusFailed => 'Non abouti';

  @override
  String groupPay(String amount) {
    return 'Payer $amount';
  }

  @override
  String groupPayBy(String when) {
    return 'À payer avant : $when';
  }

  @override
  String groupPaid(String number) {
    return 'Payé · commande $number';
  }

  @override
  String groupAwaitingPayment(String number) {
    return 'Commande $number : en attente de la confirmation de votre paiement par la boutique.';
  }

  @override
  String get groupPayEnded => 'Le délai de paiement est écoulé.';

  @override
  String get groupOrderCancelled =>
      'Non payée sous 24 heures, la commande a été annulée.';

  @override
  String get groupSoldOut =>
      'Le produit a été épuisé avant la création de votre commande. Rien n\'a été débité.';

  @override
  String get groupUnavailable =>
      'Le produit n\'est plus disponible, aucune commande n\'a donc été créée. Rien n\'a été débité.';

  @override
  String get groupFailedNote =>
      'Pas assez de participants à temps. Rien n\'a été débité.';

  @override
  String get groupPaidMessage => 'Paiement effectué. Merci !';

  @override
  String get groupNotPaidMessage =>
      'Pas encore payé. Vous pouvez payer depuis Mes groupes.';

  @override
  String groupProgressSemantics(int members, int size) {
    return 'Groupe : $members inscrits sur $size';
  }

  @override
  String get groupPlaceHint =>
      'Votre commande apparaîtra ici une fois le groupe complet.';

  @override
  String get shopLiveTitle => 'Shopping en direct';

  @override
  String get shopLiveNowBadge => 'En direct';

  @override
  String get shopLiveBannerText =>
      'Regardez et achetez les produits au fil de leur présentation.';

  @override
  String get shopLiveBannerWatch => 'Regarder';

  @override
  String shopLiveBannerNext(String when) {
    return 'Prochain direct : $when';
  }

  @override
  String get shopLiveBannerDetails => 'Détails';

  @override
  String get shopLiveStartsIn => 'Début dans';

  @override
  String shopLiveStartsAt(String when) {
    return 'Début : $when';
  }

  @override
  String get shopLiveStartingSoon => 'Bientôt';

  @override
  String get shopLiveUnitDays => 'jours';

  @override
  String get shopLiveUnitHours => 'heures';

  @override
  String get shopLiveUnitMinutes => 'min';

  @override
  String get shopLiveUnitSeconds => 's';

  @override
  String get shopLiveRemindMe => 'Me le rappeler';

  @override
  String get shopLiveRemindSignIn => 'Se connecter pour un rappel';

  @override
  String get shopLiveReminded => 'Rappel activé';

  @override
  String get shopLiveRemindedHint =>
      'Vous recevrez une notification au début du direct.';

  @override
  String get shopLiveRemindOff => 'Annuler le rappel';

  @override
  String get shopLiveNowShowing => 'À l\'écran';

  @override
  String get shopLiveProducts => 'Dans ce direct';

  @override
  String get shopLiveEndedTitle => 'Ce direct est terminé';

  @override
  String get shopLiveEndedMessage =>
      'Vous pouvez toujours acheter ses produits.';

  @override
  String get shopLiveCancelledTitle => 'Ce direct a été annulé';

  @override
  String get shopLiveCancelledMessage =>
      'Il n\'aura pas lieu. Vous pouvez toujours acheter ses produits.';

  @override
  String shopLiveOpenOn(String platform) {
    return 'Ouvrir sur $platform';
  }

  @override
  String shopLiveVideoSemantics(String title) {
    return 'La vidéo en direct : $title';
  }

  @override
  String get shopLiveMissingTitle => 'Ce direct n\'est pas disponible';

  @override
  String get shopLiveMissingMessage =>
      'Il a peut-être été retiré. Jetez plutôt un œil à la boutique.';

  @override
  String get roadTabNow => 'En cours';

  @override
  String get roadTabJobs => 'Courses';

  @override
  String get roadTabDays => 'Mes jours';

  @override
  String get roadHeadingTo => 'Vous allez à';

  @override
  String get roadPickUpFrom => 'Retrait chez';

  @override
  String get roadCollectCash => 'À encaisser en espèces';

  @override
  String get roadNothingToCollect => 'Rien à encaisser';

  @override
  String get roadNewJobs => 'Nouvelles courses';

  @override
  String get roadCashToday => 'Espèces du jour';

  @override
  String get roadDeliveredToday => 'Livrées ce jour';

  @override
  String get roadCashCollected => 'Espèces encaissées';

  @override
  String get roadDeliveries => 'Livraisons';

  @override
  String get roadDistance => 'Distance';

  @override
  String get roadKm => 'km';

  @override
  String get roadGoOnDuty => 'Prendre mon service';

  @override
  String get roadOffTitle => 'Vous êtes hors service';

  @override
  String get roadOffMessage =>
      'Aucune course ne vous est proposée avant votre reprise.';

  @override
  String get roadFreeTitle => 'La route est libre';

  @override
  String get roadFreeMessage =>
      'Aucune course en ce moment. La prochaine s\'affichera ici avec une notification.';

  @override
  String get roadMine => 'Avec vous';

  @override
  String get roadAssignedByCompany =>
      'Votre société vous attribue les courses. Elles s\'affichent ici aussitôt.';

  @override
  String get roadNoneWaiting => 'Aucune course n\'attend de livreur.';

  @override
  String get roadGoOnToSee =>
      'Prenez votre service pour voir les courses en attente.';

  @override
  String get roadTake => 'Prendre la course';

  @override
  String get roadSlidePickedUp => 'Glissez après le retrait';

  @override
  String get roadSlideOnTheWay => 'Glissez au départ';

  @override
  String get roadSlideDelivered => 'Glissez une fois livré';

  @override
  String get roadCall => 'Appeler';

  @override
  String get roadDetails => 'Détails de la course';

  @override
  String get roadStages => 'Déroulé jusqu\'ici';

  @override
  String get roadDone => 'Courses terminées';

  @override
  String get roadNoneDone =>
      'Vos courses terminées des 30 derniers jours s\'affichent ici.';

  @override
  String get roadPeriodToday => 'Aujourd\'hui';

  @override
  String get roadPeriodWeek => '7 jours';

  @override
  String get roadPeriodMonth => '30 jours';

  @override
  String get roadCashNote =>
      'Les espèces payées par les clients, pour votre société. Ce n\'est pas votre paie.';

  @override
  String get roadDeliveredTitle => 'Livrée';

  @override
  String roadDeliveredCash(String amount) {
    return 'Vous avez $amount en espèces de votre société pour cette course.';
  }

  @override
  String get roadNext => 'Continuer';

  @override
  String roadContactCompany(String company) {
    return 'Contacter $company';
  }

  @override
  String roadMoreJobs(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count autres courses avec vous',
      one: '$count autre course avec vous',
    );
    return '$_temp0';
  }

  @override
  String roadSince(String time) {
    return 'Depuis $time';
  }

  @override
  String get roadMarkDelivered => 'Marquer comme livrée ?';

  @override
  String get roadMarkDeliveredMessage =>
      'Le client est informé que son colis est livré.';

  @override
  String get roadRecenter => 'Voir tout l\'itinéraire';

  @override
  String get roadSignInTitle => 'Sur la route avec vos sociétés';

  @override
  String get roadPay => 'Votre paie';

  @override
  String get roadEarned => 'Vos gains';

  @override
  String get roadEarnedToday => 'Gagné aujourd\'hui';

  @override
  String get roadPayNote =>
      'Votre paie est calculée aux tarifs de votre société, qui vous la verse. Les espèces appartiennent à votre société.';

  @override
  String giftSentenceName(String name) {
    return 'Des fleurs pour $name';
  }

  @override
  String giftSentenceOccasion(String words) {
    return 'pour dire $words';
  }

  @override
  String giftSentenceCity(String city) {
    return 'à $city';
  }

  @override
  String giftSentenceWhen(String when) {
    return 'livrées $when';
  }

  @override
  String get giftSentenceNameHint => 'son nom';

  @override
  String get giftSentenceOccasionHint => 'un mot doux';

  @override
  String get giftSentenceCityHint => 'sa ville';

  @override
  String get giftSentenceWhenHint => 'le jour choisi';

  @override
  String get giftSentenceNameTitle => 'Pour qui sont les fleurs ?';

  @override
  String get giftSentenceOccasionTitle => 'Que souhaitez-vous dire ?';

  @override
  String get giftSentenceCityTitle => 'Où les livrer ?';

  @override
  String get giftSentenceWhenTitle => 'Quand doivent-elles arriver ?';

  @override
  String get giftSentenceShow => 'Voir les fleurs';

  @override
  String get giftSentenceKept =>
      'Vos réponses remplissent la commande pour vous.';

  @override
  String get giftPhraseLove => 'je t\'aime';

  @override
  String get giftPhraseBirthday => 'joyeux anniversaire';

  @override
  String get giftPhraseAnniversary => 'joyeux anniversaire à nous';

  @override
  String get giftPhraseCongratulations => 'félicitations';

  @override
  String get giftPhraseBaby => 'bienvenue, petit ange';

  @override
  String get giftPhraseGetWell => 'bon rétablissement';

  @override
  String get giftPhraseThanks => 'merci';

  @override
  String get giftPhraseSorry => 'pardon';

  @override
  String get giftPhraseSympathy => 'je pense à toi';

  @override
  String get giftPhraseEid => 'Aïd Moubarak';

  @override
  String get giftPhraseMothers => 'bonne fête maman';

  @override
  String giftCardWrites(String name) {
    return 'Une carte pour $name';
  }

  @override
  String get giftCardSomeone => 'quelqu\'un que vous aimez';

  @override
  String get giftCardUse => 'Utiliser cette carte';

  @override
  String get giftCardAnother => 'Un autre mot';

  @override
  String get giftCardKept => 'Gardée pour votre commande';

  @override
  String get showcaseTurnHint =>
      'Tournez la fleur : chaque pétale est un bouquet';

  @override
  String get flowerRed => 'Rouge';

  @override
  String get flowerPink => 'Rose';

  @override
  String get flowerOrange => 'Orange';

  @override
  String get flowerYellow => 'Jaune';

  @override
  String get flowerWhite => 'Blanc';

  @override
  String get flowerPurple => 'Violet';

  @override
  String get flowerBlue => 'Bleu';

  @override
  String giftClock(int hours, int minutes) {
    return 'Commandez dans les $hours h $minutes min pour une livraison aujourd\'hui';
  }

  @override
  String flowerStems(int count) {
    return '$count tiges';
  }

  @override
  String flowerEach(String price) {
    return '$price la tige';
  }

  @override
  String get flowerShopTitle => 'Tous les bouquets';

  @override
  String get flowerViewCards => 'Cartes';

  @override
  String get flowerViewIndex => 'Index';

  @override
  String get realtyTabHome => 'Explorer';

  @override
  String get realtyTabMine => 'Mon logement';

  @override
  String get realtyProjects => 'Programmes';

  @override
  String get realtyProperties => 'Biens';

  @override
  String realtyFrom(String price) {
    return 'À partir de $price';
  }

  @override
  String get realtyAskPrice => 'Prix sur demande';

  @override
  String get realtyForSale => 'À vendre';

  @override
  String get realtyForRent => 'À louer';

  @override
  String get realtyReadyNow => 'Prêt à habiter';

  @override
  String realtyHandover(String date) {
    return 'Livraison $date';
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
    return 'Étage $floor';
  }

  @override
  String get realtyGround => 'Rez-de-chaussée';

  @override
  String realtyUnit(String code) {
    return 'Logement $code';
  }

  @override
  String get realtyAvailable => 'Disponible';

  @override
  String get realtyReserved => 'Réservé';

  @override
  String get realtySold => 'Vendu';

  @override
  String get realtySeeProject => 'Découvrir le programme';

  @override
  String get realtyPickFloor => 'Touchez un étage pour voir ses logements';

  @override
  String get realtyModels => 'Types de logement';

  @override
  String get realtyFeatures => 'Atouts';

  @override
  String get realtyAbout => 'À propos';

  @override
  String get realtyLocation => 'Emplacement';

  @override
  String get realtyOpenMap => 'Ouvrir la carte';

  @override
  String get realtyFloorPlan => 'Plan';

  @override
  String get realtyTour => 'Visiter l\'intérieur';

  @override
  String get realtyTourHint => 'Glissez pour regarder autour de vous';

  @override
  String get realtyVideo => 'Voir la vidéo';

  @override
  String get realtyInstalments => 'Vos mensualités';

  @override
  String get realtyDown => 'Apport';

  @override
  String realtyOverYears(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Sur $count ans',
      one: 'Sur $count an',
    );
    return '$_temp0';
  }

  @override
  String get realtyEvery1 => 'par mois';

  @override
  String get realtyEvery3 => 'tous les 3 mois';

  @override
  String get realtyEvery6 => 'tous les 6 mois';

  @override
  String get realtyEvery12 => 'par an';

  @override
  String get realtyPlanNote => 'L\'apport et les échéances font le prix total.';

  @override
  String get realtyBookVisit => 'Réserver une visite';

  @override
  String get realtyAsk => 'Poser une question';

  @override
  String get realtyAskHint => 'Que souhaitez-vous savoir ?';

  @override
  String get realtySend => 'Envoyer';

  @override
  String get realtyAsked => 'Envoyé. L\'agence vous contactera.';

  @override
  String get realtyChooseDay => 'Choisissez le jour';

  @override
  String get realtyChooseTime => 'Choisissez l\'heure';

  @override
  String get realtyNote => 'Une précision ? (facultatif)';

  @override
  String get realtyVisitBooked => 'Votre visite est réservée';

  @override
  String get realtyVisitBookedText => 'L\'agence la confirmera bientôt.';

  @override
  String get realtyNoSlots =>
      'Aucun créneau pour le moment. Contactez l\'agence.';

  @override
  String get realtyCall => 'Appeler';

  @override
  String get realtySearchHint => 'Programme, quartier ou numéro';

  @override
  String get realtyAny => 'Tous';

  @override
  String get realtyBudget => 'Budget';

  @override
  String realtyUpTo(String price) {
    return 'Jusqu\'à $price';
  }

  @override
  String get realtyKind => 'Type';

  @override
  String get realtyBedroomsLabel => 'Chambres';

  @override
  String get realtyBathroomsLabel => 'Salles de bain';

  @override
  String get realtyAreaLabel => 'Surface';

  @override
  String get realtyPriceLabel => 'Prix';

  @override
  String get realtyFloorLabel => 'Étage';

  @override
  String realtyAtLeast(int count) {
    return '$count+';
  }

  @override
  String realtyShowHomes(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'Voir $count logements',
      one: 'Voir $count logement',
      zero: 'Aucun logement',
    );
    return '$_temp0';
  }

  @override
  String realtyAvailableCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count logements disponibles',
      one: '$count logement disponible',
      zero: 'Tout est pris',
    );
    return '$_temp0';
  }

  @override
  String realtyBedrooms(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count chambres',
      one: '$count chambre',
    );
    return '$_temp0';
  }

  @override
  String get realtyClear => 'Effacer';

  @override
  String get realtyFilters => 'Filtrer';

  @override
  String get realtySortArea => 'Plus grands d\'abord';

  @override
  String get realtyNothing => 'Aucun résultat';

  @override
  String get realtyNothingText =>
      'Modifiez votre recherche ou demandez à l\'agence.';

  @override
  String get realtySavedEmpty => 'Rien d\'enregistré';

  @override
  String get realtySavedEmptyText =>
      'Touchez le cœur pour garder un logement ici et comparer.';

  @override
  String get realtyCompare => 'Comparer';

  @override
  String get realtyCompareText => 'Choisissez deux ou trois logements.';

  @override
  String get realtySave => 'Enregistrer';

  @override
  String get realtyUnsave => 'Retirer des enregistrés';

  @override
  String get realtyVisits => 'Mes visites';

  @override
  String get realtyVisitRequested => 'En attente de confirmation';

  @override
  String get realtyVisitConfirmed => 'Confirmée';

  @override
  String get realtyVisitDone => 'Effectuée';

  @override
  String get realtyVisitMissed => 'Manquée';

  @override
  String get realtyVisitCancelled => 'Annulée';

  @override
  String get realtyCancelVisit => 'Annuler la visite';

  @override
  String get realtyCancelVisitSure => 'Annuler cette visite ?';

  @override
  String realtyContract(String number) {
    return 'Contrat $number';
  }

  @override
  String get realtyContractRead => 'Lire et accepter';

  @override
  String get realtyPaid => 'Payé';

  @override
  String get realtyLeft => 'Reste';

  @override
  String realtyNextPayment(String amount, String date) {
    return 'Prochaine échéance : $amount, $date';
  }

  @override
  String get realtyLate => 'En retard';

  @override
  String get realtyPayments => 'Échéancier';

  @override
  String realtyInstalmentN(String n) {
    return 'Échéance $n';
  }

  @override
  String get realtyTerms => 'Conditions';

  @override
  String get realtyAgree => 'J\'ai lu le contrat et je l\'accepte.';

  @override
  String get realtyFullName => 'Votre nom complet';

  @override
  String get realtySign => 'Accepter et signer';

  @override
  String realtySigned(String date, String name) {
    return 'Signé par $name, le $date';
  }

  @override
  String get realtySignedDone =>
      'Signé. Félicitations pour votre nouveau logement !';

  @override
  String get realtyMineEmpty => 'Vos visites et votre contrat seront ici';

  @override
  String get realtySignInText =>
      'Connectez-vous pour suivre vos visites, votre contrat et vos paiements.';

  @override
  String get realtyNoProjects => 'Les premiers programmes arrivent';

  @override
  String get realtyOffice => 'Nous contacter';

  @override
  String get hsTabHome => 'Services';

  @override
  String get hsTabOrders => 'Mes demandes';

  @override
  String get hsTabWork => 'Mon travail';

  @override
  String get hsYourAddress => 'Votre adresse';

  @override
  String get hsSetAddress => 'Indiquez votre adresse';

  @override
  String get hsChangeAddress => 'Changer d\'adresse';

  @override
  String hsNearestJob(String job) {
    return '$job le plus proche';
  }

  @override
  String get hsNearYou => 'Les plus proches';

  @override
  String get hsTopRated => 'Les mieux notés';

  @override
  String get hsNew => 'Nouveau';

  @override
  String hsMeters(String m) {
    return '$m m';
  }

  @override
  String get hsAway => 'de distance';

  @override
  String get hsNotServed => 'Nous n\'intervenons pas encore à cette adresse.';

  @override
  String get hsNobodyNear =>
      'Personne n\'est disponible près de cette adresse pour le moment.';

  @override
  String get hsConfirmAddress => 'Confirmer l\'adresse';

  @override
  String get hsMoveMap => 'Déplacez la carte jusqu\'à votre porte';

  @override
  String get hsSearchStreet => 'Chercher une rue';

  @override
  String get hsNoStreet => 'Aucun lieu de ce nom';

  @override
  String get hsDoor => 'Étage, appartement ou repère';

  @override
  String get hsWhatProblem => 'Quel est le problème ?';

  @override
  String get hsWhichService => 'De quoi avez-vous besoin ?';

  @override
  String get hsOtherProblem => 'Autre chose';

  @override
  String get hsDescribe => 'Décrivez-le en quelques mots';

  @override
  String get hsSend => 'Envoyer la demande';

  @override
  String get hsAddPhoto => 'Ajouter une photo';

  @override
  String get hsCamera => 'Prendre une photo';

  @override
  String get hsGallery => 'Choisir dans les photos';

  @override
  String get hsNow => 'Maintenant';

  @override
  String get hsWhen => 'Quand ?';

  @override
  String get hsDayOver => 'Plus rien aujourd\'hui. Choisissez un autre jour.';

  @override
  String hsFirstTo(String name) {
    return '$name la reçoit en premier';
  }

  @override
  String get hsCash => 'Espèces';

  @override
  String get hsCard => 'Carte';

  @override
  String hsAskFor(String name) {
    return 'Demander $name';
  }

  @override
  String get hsWorks => 'Photo d\'un travail précédent';

  @override
  String hsRatings(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count avis',
      one: 'avis',
      zero: 'pas encore d\'avis',
    );
    return '$_temp0';
  }

  @override
  String hsJobs(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'interventions',
      one: 'intervention',
    );
    return '$_temp0';
  }

  @override
  String hsPrices(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'offres',
      one: 'offre',
      zero: 'offre',
    );
    return '$_temp0';
  }

  @override
  String get hsAsking =>
      'Nous avons demandé aux plus proches. Leurs prix arriveront ici.';

  @override
  String hsUntil(String time) {
    return 'Les prix arrivent jusqu\'à $time';
  }

  @override
  String get hsTagNearest => 'Le plus proche';

  @override
  String get hsTagCheapest => 'Le moins cher';

  @override
  String get hsTagRated => 'Le mieux noté';

  @override
  String hsChoosePrice(String price) {
    return 'Choisir $price';
  }

  @override
  String get hsArrival => 'Arrive dans';

  @override
  String get hsWarranty => 'Garantie';

  @override
  String get hsPaying => 'Payé après';

  @override
  String hsDays(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count jours',
      one: '1 jour',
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
  String get hsCancelRequest => 'Annuler la demande';

  @override
  String get hsCancelSure => 'Annuler cette demande ?';

  @override
  String get hsWaitingPrices => 'En attente des prix';

  @override
  String hsChosen(String name) {
    return '$name se prépare';
  }

  @override
  String hsOnTheWay(String name) {
    return '$name est en route';
  }

  @override
  String hsArrived(String name) {
    return '$name est à la porte';
  }

  @override
  String hsWorking(String name) {
    return '$name est au travail';
  }

  @override
  String get hsDone => 'Terminé';

  @override
  String get hsCancelled => 'Annulée';

  @override
  String get hsExpired => 'Personne n\'a répondu à temps';

  @override
  String get hsAskAgain => 'Redemander';

  @override
  String get hsMessage => 'Message';

  @override
  String get hsMessages => 'Messages';

  @override
  String get hsMessagesEmpty =>
      'Écrivez ce qui peut aider : l\'entrée, le parking, l\'étage.';

  @override
  String get hsMessagesClosed =>
      'Le travail est terminé, la conversation est fermée.';

  @override
  String get hsWrite => 'Écrire un message';

  @override
  String hsHowWas(String name) {
    return 'Comment était $name ?';
  }

  @override
  String get hsRateHint => 'Quelque chose à ajouter ? (facultatif)';

  @override
  String get hsSendRating => 'Envoyer l\'avis';

  @override
  String get hsThanks => 'Merci';

  @override
  String hsPayNow(String price) {
    return 'Payer $price';
  }

  @override
  String get hsPaid => 'Payé';

  @override
  String get hsNotPaid => 'Pas encore payé';

  @override
  String hsWarrantyUntil(String date) {
    return 'Sous garantie jusqu\'au $date';
  }

  @override
  String get hsWarrantyOver => 'La garantie est terminée';

  @override
  String get hsWarrantyJob => 'Gratuit, sous garantie';

  @override
  String get hsRepairAgain => 'Réparer à nouveau, gratuitement';

  @override
  String get hsRepairHint => 'Que s\'est-il passé à nouveau ?';

  @override
  String get hsComplain => 'Déposer une réclamation';

  @override
  String get hsComplainHint => 'Dites à l\'entreprise ce qui s\'est passé';

  @override
  String get hsComplaintSent => 'L\'entreprise a reçu votre réclamation';

  @override
  String get hsComplaintOpen => 'Votre réclamation est en cours d\'examen';

  @override
  String get hsComplaintReply => 'La réponse de l\'entreprise';

  @override
  String get hsCallCompany => 'Appeler l\'entreprise';

  @override
  String get hsOrdersEmpty => 'Vos demandes seront ici, avec leur garantie.';

  @override
  String get hsWorkWithUs => 'Travaillez avec nous';

  @override
  String get hsJoinTitle => 'Du travail près de chez vous';

  @override
  String get hsJoinText =>
      'Les gens près de vous demandent, vous envoyez votre prix et choisissez jusqu\'où vous allez.';

  @override
  String get hsJoin => 'Postuler';

  @override
  String get hsJoinAgain => 'Postuler à nouveau';

  @override
  String get hsJoinClosed => 'Nous ne recrutons pas pour le moment';

  @override
  String get hsJoinClosedText =>
      'Appelez l\'entreprise si vous travaillez déjà avec elle.';

  @override
  String get hsWaiting => 'Nous vérifions vos documents';

  @override
  String get hsWaitingText =>
      'Vous recevrez une notification dès que vous pourrez commencer.';

  @override
  String get hsRefused => 'Votre candidature n\'a pas été acceptée';

  @override
  String get hsRefusedText =>
      'Vous pouvez modifier votre envoi et postuler à nouveau.';

  @override
  String get hsPaused => 'Votre compte est suspendu';

  @override
  String get hsPausedText =>
      'L\'entreprise l\'a suspendu. Appelez pour savoir pourquoi.';

  @override
  String get hsOnline => 'J\'accepte les demandes';

  @override
  String get hsOffline => 'Hors ligne';

  @override
  String get hsNoneNear => 'Aucune demande près de vous';

  @override
  String get hsNoneNearText => 'Vous recevrez une notification à la prochaine.';

  @override
  String get hsYouAreOff => 'Vous êtes hors ligne';

  @override
  String get hsYouAreOffText =>
      'Activez-le en haut et les demandes proches arriveront ici.';

  @override
  String get hsWorkArea => 'Votre zone de travail';

  @override
  String get hsMoveMapWork => 'Déplacez la carte vers votre point de départ';

  @override
  String get hsChooseOnMap => 'Choisir sur la carte';

  @override
  String get hsOnMap => 'Sur la carte';

  @override
  String get hsMyPage => 'Votre page';

  @override
  String get hsAskedForYou => 'Vous a demandé';

  @override
  String get hsSendPrice => 'Envoyer votre prix';

  @override
  String get hsChangePrice => 'Modifier votre prix';

  @override
  String get hsYourPrice => 'Votre prix';

  @override
  String hsYourPriceIs(String price) {
    return 'Votre prix : $price';
  }

  @override
  String get hsPriceSent => 'Le client a votre prix';

  @override
  String get hsOfferNote => 'Un mot au client (facultatif)';

  @override
  String get hsNone => 'Aucune';

  @override
  String get hsPass => 'Pas pour moi';

  @override
  String get hsWithdraw => 'Retirer le prix';

  @override
  String get hsGo => 'Je suis en route';

  @override
  String get hsIAmThere => 'Je suis à la porte';

  @override
  String get hsStart => 'Commencer le travail';

  @override
  String get hsStepDone => 'Le travail est terminé';

  @override
  String get hsFinishSure => 'Le travail est-il terminé ?';

  @override
  String hsCollect(String price) {
    return 'Encaissez $price en espèces';
  }

  @override
  String get hsCollected => 'C\'est encaissé, le travail est terminé';

  @override
  String get hsGiveBack => 'Je ne peux pas faire ce travail';

  @override
  String get hsGiveBackSure => 'Rendre ce travail ? Le client sera prévenu.';

  @override
  String get hsDirections => 'Itinéraire';

  @override
  String get hsStepNew => 'Nouveau';

  @override
  String get hsStepWay => 'En route';

  @override
  String get hsStepThere => 'À la porte';

  @override
  String get hsStepWorking => 'En cours';

  @override
  String get hsYours => 'Votre part pour ce travail';

  @override
  String get hsNotRated => 'Le client ne l\'a pas encore noté';

  @override
  String get hsYourPhoto => 'Votre photo';

  @override
  String get hsYourName => 'Votre nom';

  @override
  String get hsWhatYouDo => 'Que faites-vous ?';

  @override
  String get hsPapers => 'Vos documents';

  @override
  String get hsPapersText =>
      'Seule l\'entreprise les voit, pour vérifier votre identité.';

  @override
  String get hsAboutYou => 'À propos de vous';

  @override
  String get hsAboutYouHint =>
      'Vos années d\'expérience et ce que vous faites de mieux (facultatif)';

  @override
  String get hsSendApplication => 'Envoyer la candidature';

  @override
  String get hsYourWorks => 'Vos travaux en photos';

  @override
  String get hsSaid => 'Ce que les gens ont dit';

  @override
  String get hsJobsTitle => 'Mes interventions';

  @override
  String get hsNoJobs =>
      'Rien de prévu. Les travaux confiés par les clients seront ici.';

  @override
  String get hsPastJobs => 'Précédentes';

  @override
  String get hsEarnings => 'Gains';

  @override
  String get hsOwedToYou => 'L\'entreprise vous doit';

  @override
  String get hsOwedText => 'Votre part des travaux payés par carte.';

  @override
  String get hsYouOwe => 'Vous devez à l\'entreprise';

  @override
  String get hsYouOweText => 'Sa part des espèces que vous avez encaissées.';

  @override
  String get hsToday => 'Aujourd\'hui';

  @override
  String get hsWeek => '7 jours';

  @override
  String get hsMonth => '30 jours';

  @override
  String get hsRowJob => 'Travail payé par carte';

  @override
  String get hsRowShare => 'Part de l\'entreprise sur un travail en espèces';

  @override
  String get hsRowPaid => 'Versé à vous';

  @override
  String get hsRowGiven => 'Vous avez payé l\'entreprise';

  @override
  String get hsRowOther => 'Ajustement de l\'entreprise';
}
