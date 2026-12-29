// ignore: unused_import
import 'package:intl/intl.dart' as intl;

import 'app_localizations.dart';

// ignore_for_file: type=lint

/// The translations for Hindi (`hi`).
class AppLocalizationsHi extends AppLocalizations {
  AppLocalizationsHi([String locale = 'hi']) : super(locale);

  @override
  String get appName => 'Yallapp Community';

  @override
  String get commonComingSoon => 'जल्द आ रहा है';

  @override
  String get commonComingSoonBody =>
      'हम इसे बना रहे हैं। यह आने वाले किसी अपडेट में मिलेगा।';

  @override
  String get commonOk => 'ठीक है';

  @override
  String get commonCancel => 'रद्द करें';

  @override
  String get commonSave => 'सेव करें';

  @override
  String get commonRetry => 'फिर कोशिश करें';

  @override
  String get commonClose => 'बंद करें';

  @override
  String get commonBack => 'वापस';

  @override
  String get commonSeeAll => 'सभी देखें';

  @override
  String get commonError => 'कुछ गड़बड़ हो गई। फिर कोशिश करें।';

  @override
  String get commonOffline =>
      'आप ऑफ़लाइन हैं। अपना इंटरनेट जाँचें और फिर कोशिश करें।';

  @override
  String get commonEmpty => 'अभी यहाँ कुछ नहीं।';

  @override
  String get langTitle => 'भाषा';

  @override
  String get langEnglish => 'English';

  @override
  String get langArabic => 'العربية';

  @override
  String get langTurkish => 'Türkçe';

  @override
  String get langFrench => 'Français';

  @override
  String get authHeadline1 => 'ऐप बनाएँ।';

  @override
  String get authHeadline2 => 'साथ मिलकर बनाएँ।';

  @override
  String get authPitch =>
      '18,000+ ऐप बनाने वालों से जुड़ें। सीखें, पूछें,\nऔर अपना बनाया दिखाएँ।';

  @override
  String get authBubbleNour => 'आज मेरा स्टोर लॉन्च हुआ';

  @override
  String get authBubbleAccepted => 'जवाब स्वीकार हुआ';

  @override
  String get authBubblePoints => '+25 पॉइंट';

  @override
  String get authBubbleChallenge => 'विंटर चैलेंज';

  @override
  String get authBubbleDays => '4 दिन बाकी';

  @override
  String get authContinueApple => 'Apple से जारी रखें';

  @override
  String get authContinueGoogle => 'Google से जारी रखें';

  @override
  String get authContinueYallapp => 'Yallapp से जारी रखें';

  @override
  String get authSignUpEmail => 'ईमेल से साइन अप करें';

  @override
  String get authAlreadyMember => 'पहले से मेंबर हैं?';

  @override
  String get authLogIn => 'लॉग इन करें';

  @override
  String get authSignUpTitle => 'अपना अकाउंट बनाएँ';

  @override
  String get authSignUpLine =>
      '18,000+ ऐप बनाने वालों के साथ सीखें, पूछें और अपने ऐप दिखाएँ।';

  @override
  String get authLogInTitle => 'वापसी पर स्वागत है';

  @override
  String get authLogInLine => 'अपने Community अकाउंट में लॉग इन करें।';

  @override
  String get authName => 'आपका नाम';

  @override
  String get authEmail => 'ईमेल';

  @override
  String get authPassword => 'पासवर्ड';

  @override
  String get authCreateAccount => 'अकाउंट बनाएँ';

  @override
  String get authForgot => 'पासवर्ड भूल गए?';

  @override
  String get authResetSent =>
      'अगर इस ईमेल का अकाउंट है, तो रीसेट लिंक भेजा जा रहा है।';

  @override
  String get authResetTitle => 'अपना पासवर्ड रीसेट करें';

  @override
  String get authSendLink => 'रीसेट लिंक भेजें';

  @override
  String get authNoAccount => 'नए हैं?';

  @override
  String get authOr => 'या';

  @override
  String get authNameNeeded => 'अपना नाम डालें।';

  @override
  String get authEmailInvalid => 'सही ईमेल डालें।';

  @override
  String get authPasswordShort => 'कम से कम 8 अक्षर रखें।';

  @override
  String get authTerms =>
      'जारी रखकर आप Community के नियमों और प्राइवेसी पॉलिसी से सहमत होते हैं।';

  @override
  String get authProviderNotReady =>
      'यह साइन इन इस बिल्ड में सेट नहीं है। फ़िलहाल ईमेल इस्तेमाल करें।';

  @override
  String get tabHome => 'होम';

  @override
  String get tabQa => 'सवाल-जवाब';

  @override
  String get tabCreate => 'बनाएँ';

  @override
  String get tabLearn => 'सीखें';

  @override
  String get tabGroups => 'ग्रुप';

  @override
  String get headerMenu => 'मेन्यू';

  @override
  String get headerSearch => 'खोजें';

  @override
  String get headerMessages => 'संदेश';

  @override
  String get headerNotifications => 'नोटिफ़िकेशन';

  @override
  String get headerProfile => 'आपकी प्रोफ़ाइल';

  @override
  String get homeMorning => 'सुप्रभात';

  @override
  String get homeAfternoon => 'नमस्कार';

  @override
  String get homeEvening => 'शुभ संध्या';

  @override
  String get homeRead => 'पढ़ें';

  @override
  String get homeJoin => 'अभी जुड़ें';

  @override
  String get homeStartTutorial => 'ट्यूटोरियल शुरू करें';

  @override
  String homeAnswers(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count जवाब',
      one: '$count जवाब',
    );
    return '$_temp0';
  }

  @override
  String get homeTeam => 'Yallapp टीम';

  @override
  String get homeDays => 'दिन';

  @override
  String get homeHours => 'घंटे';

  @override
  String get homeMinutes => 'मिनट';

  @override
  String get homeStoryLive => 'गुरु को लाइव';

  @override
  String get homeStoryTutorial => 'नया ट्यूटोरियल';

  @override
  String get homeStoryShowcase => 'शोकेस';

  @override
  String get homeStoryTip => 'आज का टिप';

  @override
  String get homeStoryNews => 'नया क्या है';

  @override
  String get homeFeedEmpty => 'कम्युनिटी के सवाल और ट्यूटोरियल यहाँ दिखते हैं।';

  @override
  String get menuCommunity => 'कम्युनिटी';

  @override
  String get menuHome => 'होम';

  @override
  String get menuQa => 'सवाल-जवाब';

  @override
  String get menuTutorials => 'ट्यूटोरियल';

  @override
  String get menuAcademy => 'अकादमी';

  @override
  String get menuShowcase => 'शोकेस';

  @override
  String get menuChallenges => 'चैलेंज';

  @override
  String get menuGroups => 'ग्रुप';

  @override
  String get menuFriends => 'दोस्त';

  @override
  String get menuPros => 'प्रो';

  @override
  String get menuEvents => 'इवेंट';

  @override
  String get menuYourGroups => 'आपके ग्रुप';

  @override
  String get menuGroupsSoon => 'ग्रुप आने वाले अपडेट में मिलेंगे।';

  @override
  String get menuLight => 'लाइट';

  @override
  String get menuDark => 'डार्क';

  @override
  String get menuSaved => 'सेव किए गए';

  @override
  String get menuSettings => 'सेटिंग';

  @override
  String get menuLogOut => 'लॉग आउट करें';

  @override
  String menuPoints(int points) {
    final intl.NumberFormat pointsNumberFormat =
        intl.NumberFormat.decimalPattern(localeName);
    final String pointsString = pointsNumberFormat.format(points);

    return '$pointsString पॉइंट';
  }

  @override
  String get createTitle => 'बनाएँ';

  @override
  String get createAsk => 'सवाल पूछें';

  @override
  String get createAskLine => 'कम्युनिटी और Yallapp टीम से जवाब पाएँ।';

  @override
  String get createShowcase => 'अपना ऐप दिखाएँ';

  @override
  String get createShowcaseLine => 'Yallapp से आपने जो बनाया, उसे शेयर करें।';

  @override
  String get createChallenge => 'चैलेंज में शामिल हों';

  @override
  String get createChallengeLine => 'थीम पर बनाएँ और जीतें।';

  @override
  String get profileTitle => 'प्रोफ़ाइल';

  @override
  String get profileEdit => 'प्रोफ़ाइल बदलें';

  @override
  String get profileFollowers => 'फ़ॉलोअर';

  @override
  String get profileFollowing => 'फ़ॉलो कर रहे';

  @override
  String get profileFriends => 'दोस्त';

  @override
  String get profilePoints => 'पॉइंट';

  @override
  String get profileAnswers => 'जवाब';

  @override
  String get profileQuestions => 'सवाल';

  @override
  String get profileBadges => 'बैज';

  @override
  String get profileNoBadges =>
      'अभी कोई बैज नहीं। इन्हें पाने के लिए जवाब दें, सिखाएँ और बनाएँ।';

  @override
  String get profileBadgeGold => 'प्रो डेवलपर';

  @override
  String get profileBadgeGreen => 'वेरिफ़ाइड बिज़नेस';

  @override
  String get profileBadgeBlue => 'एक्टिव मेंबर';

  @override
  String get profileSkills => 'स्किल';

  @override
  String get profileApps => 'Yallapp पर ऐप';

  @override
  String get profileNoApps => 'अभी कोई ऐप लिंक नहीं।';

  @override
  String get profileLinkYallapp => 'अपना Yallapp अकाउंट लिंक करें';

  @override
  String get profileLinkLine => 'अपने बनाए ऐप दिखाएँ और बैज के पात्र बनें।';

  @override
  String get profileLinkOpened =>
      'खुले पेज पर लिंक की पुष्टि करें, फिर वापस आएँ।';

  @override
  String profileJoined(String date) {
    return '$date को जुड़े';
  }

  @override
  String get profileBio => 'बायो';

  @override
  String get profileName => 'नाम';

  @override
  String get profileUsername => 'यूज़रनेम';

  @override
  String get profileAddSkill => 'स्किल जोड़ें';

  @override
  String get profileChangePhoto => 'फ़ोटो बदलें';

  @override
  String get profileSaved => 'प्रोफ़ाइल सेव हो गई।';

  @override
  String get profileTeam => 'Yallapp टीम';

  @override
  String get socialFollow => 'फ़ॉलो करें';

  @override
  String get socialFollowingState => 'फ़ॉलो कर रहे हैं';

  @override
  String get socialFollowsYou => 'आपको फ़ॉलो करते हैं';

  @override
  String get socialAddFriend => 'दोस्त बनाएँ';

  @override
  String get socialRequested => 'रिक्वेस्ट भेजी';

  @override
  String get socialAccept => 'स्वीकार करें';

  @override
  String get socialDecline => 'अस्वीकार करें';

  @override
  String get socialFriendsState => 'दोस्त';

  @override
  String get socialRemoveFriend => 'दोस्ती हटाएँ';

  @override
  String get socialCancelRequest => 'रिक्वेस्ट रद्द करें';

  @override
  String get socialUnfollow => 'अनफ़ॉलो करें';

  @override
  String get socialBlock => 'ब्लॉक करें';

  @override
  String get socialUnblock => 'अनब्लॉक करें';

  @override
  String socialBlockConfirm(String name) {
    return '$name को ब्लॉक करें? वे आपके पोस्ट नहीं देख सकेंगे, न आपको संदेश भेज सकेंगे, और आपको उनके नहीं दिखेंगे।';
  }

  @override
  String get socialBlockedNote => 'आपने इस मेंबर को ब्लॉक किया है।';

  @override
  String get socialReport => 'रिपोर्ट करें';

  @override
  String get socialReportTitle => 'रिपोर्ट करने की वजह क्या है?';

  @override
  String get socialReasonSpam => 'स्पैम या विज्ञापन';

  @override
  String get socialReasonHarassment => 'उत्पीड़न या धमकाना';

  @override
  String get socialReasonHate => 'नफ़रत भरी बातें';

  @override
  String get socialReasonMisinformation => 'गलत जानकारी';

  @override
  String get socialReasonImpersonation => 'किसी और का रूप धरना';

  @override
  String get socialReasonInappropriate => 'अनुचित कॉन्टेंट';

  @override
  String get socialReasonOther => 'कुछ और';

  @override
  String get socialReportNote => 'कुछ और जोड़ना है? (वैकल्पिक)';

  @override
  String get socialReportSend => 'रिपोर्ट भेजें';

  @override
  String get socialReportSent => 'धन्यवाद। हमारे मॉडरेटर इसे देखेंगे।';

  @override
  String get socialFriendRequests => 'दोस्ती की रिक्वेस्ट';

  @override
  String get socialNoRequests => 'कोई रिक्वेस्ट नहीं।';

  @override
  String get socialNoFollowers => 'अभी कोई फ़ॉलोअर नहीं।';

  @override
  String get socialNoFollowing => 'अभी किसी को फ़ॉलो नहीं कर रहे।';

  @override
  String get socialNoFriends => 'अभी कोई दोस्त नहीं।';

  @override
  String get socialMore => 'बढ़ाएँ';

  @override
  String get settingsTitle => 'सेटिंग';

  @override
  String get settingsAccount => 'अकाउंट';

  @override
  String get settingsAppearance => 'थीम';

  @override
  String get settingsSystem => 'फ़ोन की सेटिंग';

  @override
  String get settingsLight => 'लाइट';

  @override
  String get settingsDark => 'डार्क';

  @override
  String get settingsBlocked => 'ब्लॉक किए मेंबर';

  @override
  String get settingsNoBlocked => 'आपने किसी को ब्लॉक नहीं किया है।';

  @override
  String get settingsYallapp => 'Yallapp अकाउंट';

  @override
  String get settingsLinked => 'लिंक है';

  @override
  String get settingsNotLinked => 'लिंक नहीं';

  @override
  String get settingsLink => 'लिंक करें';

  @override
  String get settingsUnlink => 'अनलिंक करें';

  @override
  String get settingsUnlinkConfirm =>
      'अपना Yallapp अकाउंट अनलिंक करें? आपके ऐप प्रोफ़ाइल से हट जाएँगे, और उन पर आधारित बैज भी।';

  @override
  String get linkSuggestTitle => 'हमें आपका Yallapp अकाउंट मिला। लिंक करें?';

  @override
  String linkSuggestNamed(String name) {
    return '$name, हमें आपका Yallapp अकाउंट मिला। लिंक करें?';
  }

  @override
  String get linkSuggestLine => 'आपके ऐप आपकी प्रोफ़ाइल पर दिखेंगे।';

  @override
  String get linkSuggestLink => 'लिंक करें';

  @override
  String get linkSuggestDismiss => 'हटाएँ';

  @override
  String get linkSuggestDone => 'Yallapp से लिंक हो गया।';

  @override
  String get settingsAbout => 'जानकारी';

  @override
  String get settingsPrivacy => 'प्राइवेसी पॉलिसी';

  @override
  String settingsVersion(String version) {
    return 'वर्ज़न $version';
  }

  @override
  String get settingsLogOutConfirm =>
      'इस फ़ोन पर Yallapp Community से लॉग आउट करें?';

  @override
  String get savedEmpty => 'आपके सेव किए सवाल और ट्यूटोरियल यहाँ दिखते हैं।';

  @override
  String get profileApply => 'अप्लाई करें';

  @override
  String get profileApplyLine =>
      'Yallapp पर आपके 5+ ऐप हैं। प्रो डेवलपर बैज के लिए अप्लाई करें।';

  @override
  String get commonShowMore => 'और दिखाएँ';

  @override
  String get settingsEmail => 'ईमेल';

  @override
  String get settingsEmailUnconfirmed => 'पुष्टि नहीं हुई';

  @override
  String get settingsResend => 'लिंक फिर भेजें';

  @override
  String get settingsResent => 'भेज दिया। अपना इनबॉक्स देखें।';

  @override
  String get settingsDeleteAccount => 'अकाउंट डिलीट करें';

  @override
  String get settingsDeleteLine =>
      'इससे आपकी प्रोफ़ाइल, फ़ॉलो और दोस्त तुरंत डिलीट हो जाएँगे। आपके सवाल और जवाब “डिलीट किया मेंबर” के नाम से रहेंगे।';

  @override
  String get settingsDeletePassword => 'आपका पासवर्ड';

  @override
  String get settingsDeleteConfirm => 'मेरा अकाउंट डिलीट करें';

  @override
  String get openingTag => 'ऐप बनाएँ। साथ मिलकर बनाएँ।';

  @override
  String get socialReasonMisleading => 'भ्रामक या धोखाधड़ी';

  @override
  String get qaTitle => 'सवाल-जवाब';

  @override
  String get qaAskQuestion => 'सवाल पूछें';

  @override
  String qaViews(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count व्यू',
      one: '$count व्यू',
    );
    return '$_temp0';
  }

  @override
  String qaAnswerCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count जवाब',
      one: '$count जवाब',
      zero: 'कोई जवाब नहीं',
    );
    return '$_temp0';
  }

  @override
  String qaReplyCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count जवाब',
      one: '$count जवाब',
      zero: 'जवाब दें',
    );
    return '$_temp0';
  }

  @override
  String get qaAccepted => 'स्वीकार';

  @override
  String get qaOfficial => 'आधिकारिक';

  @override
  String get qaJustNow => 'अभी';

  @override
  String qaMinutes(int count) {
    return '$count मि';
  }

  @override
  String qaHours(int count) {
    return '$count घं';
  }

  @override
  String qaDays(int count) {
    return '$count दिन';
  }

  @override
  String qaAgo(String time) {
    return '$time पहले';
  }

  @override
  String get qaSave => 'सेव करें';

  @override
  String get qaSaved => 'सेव हो गया';

  @override
  String get qaVoteUp => 'ऊपर वोट करें';

  @override
  String get qaVoteDown => 'नीचे वोट करें';

  @override
  String get qaAccept => 'यह जवाब स्वीकार करें';

  @override
  String get qaUnaccept => 'स्वीकृति हटाएँ';

  @override
  String get qaWriteAnswer => 'जवाब लिखें';

  @override
  String get qaAnswerHint => 'बताएँ कि आपके लिए क्या काम आया…';

  @override
  String get qaPost => 'पोस्ट करें';

  @override
  String get qaReplyHint => 'जवाब लिखें…';

  @override
  String get qaPending =>
      'जाँच बाकी है। मॉडरेटर की मंज़ूरी के बाद दूसरों को दिखेगा।';

  @override
  String qaTooShort(int count) {
    return 'कम से कम $count अक्षर लिखें।';
  }

  @override
  String get qaOwnVote => 'आप अपनी पोस्ट पर वोट नहीं कर सकते।';

  @override
  String get qaReport => 'रिपोर्ट करें';

  @override
  String get qaRankNewcomer => 'नया सदस्य';

  @override
  String get qaRankMember => 'सदस्य';

  @override
  String get qaRankContributor => 'योगदानकर्ता';

  @override
  String get qaRankExpert => 'एक्सपर्ट';

  @override
  String get qaRankPro => 'प्रो';

  @override
  String get qaFilterAll => 'सभी';

  @override
  String get qaFilterUnanswered => 'बिना जवाब';

  @override
  String get qaFilterAnswered => 'जवाब मिला';

  @override
  String get qaFilterOfficial => 'आधिकारिक जवाब';

  @override
  String get qaFilterFollowing => 'फ़ॉलो कर रहे';

  @override
  String get qaSortActive => 'एक्टिव';

  @override
  String get qaSortNewest => 'सबसे नए';

  @override
  String get qaSortVotes => 'सबसे ज़्यादा वोट';

  @override
  String get qaEmpty => 'अभी कोई सवाल नहीं। सबसे पहले आप पूछें।';

  @override
  String get qaAskTitleLabel => 'आपका सवाल';

  @override
  String get qaAskTitleHint => 'मैं कैसे…';

  @override
  String get qaAskBodyLabel => 'जानकारी';

  @override
  String get qaAskBodyHint =>
      'आप क्या करने की कोशिश में हैं, और अब तक क्या आज़माया?';

  @override
  String get qaAskSection => 'सेक्शन';

  @override
  String get qaAskTags => 'टैग (5 तक)';

  @override
  String get qaAskLanguage => 'भाषा';

  @override
  String get qaSimilarTitle => 'पहले पूछा जा चुका?';

  @override
  String get qaSimilarBody =>
      'ये आपके सवाल जैसे लगते हैं। हो सकता है किसी में आपका जवाब हो।';

  @override
  String get qaAskSend => 'सवाल पोस्ट करें';

  @override
  String get qaSearchHint => 'सवाल और ट्यूटोरियल खोजें';

  @override
  String qaSearchEmpty(String query) {
    return '“$query” से कुछ नहीं मिला।';
  }

  @override
  String get qaSearchQuestions => 'सवाल';

  @override
  String get qaSearchTutorials => 'ट्यूटोरियल';

  @override
  String get tutTitle => 'सीखें';

  @override
  String get tutSubtitle => 'Yallapp टीम के आधिकारिक ट्यूटोरियल';

  @override
  String get tutArticle => 'लेख';

  @override
  String get tutVideo => 'वीडियो';

  @override
  String get tutAllKinds => 'सभी';

  @override
  String get tutLevelBeginner => 'शुरुआती';

  @override
  String get tutLevelIntermediate => 'मध्यम';

  @override
  String get tutLevelAdvanced => 'उन्नत';

  @override
  String get tutAnyLevel => 'कोई भी स्तर';

  @override
  String get tutAnyLanguage => 'कोई भी भाषा';

  @override
  String tutMinRead(int count) {
    return '$count मिनट की पढ़ाई';
  }

  @override
  String get tutWatch => 'वीडियो देखें';

  @override
  String get tutOfficial => 'आधिकारिक';

  @override
  String get tutEmpty => 'अभी यहाँ कोई ट्यूटोरियल नहीं।';

  @override
  String get tutCannotOpen => 'वीडियो नहीं खुल सका।';

  @override
  String get verifyTitle => 'प्रो डेवलपर';

  @override
  String get verifyIntro =>
      'Yallapp से 5 या ज़्यादा ऐप बनाने वाले मेंबर के लिए गोल्ड बैज। Studio Market टेम्पलेट भी गिने जाते हैं।';

  @override
  String get verifyNotLinked =>
      'पहले अपना Yallapp अकाउंट लिंक करें। आपके ऐप वहीं से आते हैं, इसलिए सिर्फ़ आपके अपने ऐप गिने जाते हैं।';

  @override
  String get verifyLink => 'मेरा Yallapp अकाउंट लिंक करें';

  @override
  String verifyProgress(int count, int needed) {
    return '$needed में से $count ऐप';
  }

  @override
  String verifyNeedMore(int needed) {
    return 'आपके Yallapp अकाउंट में $needed ऐप होने पर आप अप्लाई कर सकते हैं।';
  }

  @override
  String get verifyHasGold =>
      'आप प्रो डेवलपर हैं। आपके नाम के साथ गोल्ड बैज दिखता है।';

  @override
  String get verifyPending =>
      'हम आपकी रिक्वेस्ट देख रहे हैं। नतीजा जो भी हो, आपको बताएँगे।';

  @override
  String verifySentOn(String date) {
    return '$date को भेजी';
  }

  @override
  String get verifyRejected => 'आपकी पिछली रिक्वेस्ट मंज़ूर नहीं हुई।';

  @override
  String verifyReason(String reason) {
    return 'वजह: $reason';
  }

  @override
  String get verifyFullName => 'पूरा नाम (जैसा आपकी ID पर है)';

  @override
  String get verifyIdProof => 'पहचान प्रमाण';

  @override
  String get verifyIdProofHint =>
      'आपके ID कार्ड या पासपोर्ट की फ़ोटो। इसे सिर्फ़ आपकी रिक्वेस्ट देखने वाली टीम देखती है।';

  @override
  String get verifyPickId => 'फ़ोटो चुनें';

  @override
  String get verifyChangeId => 'बदलें';

  @override
  String get verifyPortfolio => 'पोर्टफ़ोलियो लिंक (5 तक)';

  @override
  String get verifyAddLink => 'लिंक जोड़ें';

  @override
  String get verifyApps => 'आपके ऐप';

  @override
  String get verifyAppsFrom => 'आपके लिंक किए Yallapp अकाउंट से';

  @override
  String get verifyTemplate => 'टेम्पलेट';

  @override
  String get verifySend => 'मेरा अनुरोध भेजें';

  @override
  String get verifyNameNeeded => 'अपना पूरा नाम लिखें।';

  @override
  String get verifyIdNeeded => 'अपनी ID की फ़ोटो जोड़ें।';

  @override
  String get verifyBadLink => 'लिंक https:// से शुरू होते हैं';

  @override
  String get verifySent => 'भेज दिया। जाँच होने पर आपको बताएँगे।';

  @override
  String get notifTitle => 'नोटिफ़िकेशन';

  @override
  String get notifMarkAll => 'सब पढ़ा हुआ करें';

  @override
  String get notifEmpty => 'कुछ नया नहीं। जवाब, फ़ॉलो और बैज यहाँ दिखते हैं।';

  @override
  String get notifUnread => 'बिना पढ़े';

  @override
  String get notifAll => 'सभी';

  @override
  String get notifEmail => 'मुझे इनके लिए ईमेल करें';

  @override
  String get notifEmailBody =>
      'नोटिफ़िकेशन हमेशा यहाँ दिखते हैं। चुनें कि कौन से ईमेल से भी आएँ।';

  @override
  String get notifKindAnswer => 'मेरे सवालों के जवाब';

  @override
  String get notifKindAccepted => 'मेरा जवाब स्वीकार होना';

  @override
  String get notifKindOfficial => 'आधिकारिक जवाब';

  @override
  String get notifKindFriend => 'दोस्ती की रिक्वेस्ट';

  @override
  String get notifKindFollow => 'नए फ़ॉलोअर';

  @override
  String get notifKindBadge => 'बैज';

  @override
  String get notifKindVerification => 'मेरी वेरिफ़िकेशन रिक्वेस्ट';

  @override
  String get notifKindOther => 'अन्य';

  @override
  String get qaSearchMembers => 'सदस्य';

  @override
  String get qaSearchTags => 'टैग';

  @override
  String get qaAcceptShort => 'स्वीकार करें';

  @override
  String get feedForYou => 'आपके लिए';

  @override
  String get feedLatest => 'ताज़ा';

  @override
  String get feedFollowing => 'फ़ॉलो कर रहे';

  @override
  String get feedFollowingEmpty =>
      'जिन्हें आप फ़ॉलो करते हैं, उनके पोस्ट यहाँ दिखते हैं।';

  @override
  String get postTitle => 'पोस्ट';

  @override
  String get postNew => 'नई पोस्ट';

  @override
  String get postHint => 'कम्युनिटी के साथ कुछ शेयर करें';

  @override
  String get postPublish => 'पोस्ट करें';

  @override
  String postPhotos(int n, int max) {
    return 'फ़ोटो $n/$max';
  }

  @override
  String get postVideo => 'वीडियो';

  @override
  String get postPickPoster => 'कवर फ़ोटो चुनें';

  @override
  String get postVideoReady => 'वीडियो और कवर तैयार';

  @override
  String get postPending => 'जाँच बाकी';

  @override
  String get postMore => 'बढ़ाएँ';

  @override
  String get postLike => 'लाइक करें';

  @override
  String get postComments => 'टिप्पणियाँ';

  @override
  String get postShare => 'शेयर करें';

  @override
  String get postSave => 'सेव करें';

  @override
  String get postDelete => 'डिलीट करें';

  @override
  String get postDeleteConfirm => 'यह पोस्ट डिलीट करें?';

  @override
  String get postReport => 'रिपोर्ट करें';

  @override
  String get postLinkCopied => 'लिंक कॉपी हो गया';

  @override
  String get postNoComments => 'अभी कोई कमेंट नहीं। सबसे पहले आप लिखें।';

  @override
  String get postReply => 'जवाब दें';

  @override
  String postReplyingTo(String name) {
    return '$name को जवाब';
  }

  @override
  String get postCommentHint => 'कमेंट लिखें';

  @override
  String get postSend => 'भेजें';

  @override
  String get postSaved => 'सेव किए पोस्ट';

  @override
  String get createPost => 'पोस्ट लिखें';

  @override
  String get createPostLine => 'टेक्स्ट, 10 तक फ़ोटो या एक वीडियो';

  @override
  String get createStory => 'स्टोरी जोड़ें';

  @override
  String get createStoryLine => '24 घंटे के लिए एक फ़ोटो या छोटा वीडियो';

  @override
  String get storyYours => 'आपकी स्टोरी';

  @override
  String get storyAddPhoto => 'फ़ोटो';

  @override
  String get storyAddVideo => 'छोटा वीडियो';

  @override
  String get storyAdded => 'आपकी स्टोरी 24 घंटे तक दिखेगी';

  @override
  String storyViews(int n) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: '$n व्यू',
      one: '$n व्यू',
    );
    return '$_temp0';
  }

  @override
  String get postSavedEmpty => 'आपके सेव किए पोस्ट यहाँ दिखते हैं।';

  @override
  String get msgNew => 'नया संदेश';

  @override
  String get msgEmpty =>
      'अभी कोई बातचीत नहीं। किसी मेंबर की प्रोफ़ाइल से लिखें, या यहाँ शुरू करें।';

  @override
  String get msgDeleted => 'संदेश डिलीट हो गया';

  @override
  String get msgPhoto => 'फ़ोटो';

  @override
  String get msgStart => 'शुरू करें';

  @override
  String get msgGroupTitle => 'ग्रुप का नाम (वैकल्पिक)';

  @override
  String msgPickPeople(int n, int max) {
    return '$max में से $n चुने';
  }

  @override
  String get msgNotAllowed => 'आप इस मेंबर को संदेश नहीं भेज सकते।';

  @override
  String get msgHint => 'संदेश';

  @override
  String get msgSeen => 'देखा गया';

  @override
  String get msgMute => 'नोटिफ़िकेशन म्यूट करें';

  @override
  String get msgUnmute => 'नोटिफ़िकेशन चालू करें';

  @override
  String get msgRename => 'ग्रुप का नाम बदलें';

  @override
  String get msgReport => 'बातचीत की रिपोर्ट करें';

  @override
  String get msgLeave => 'ग्रुप छोड़ें';

  @override
  String get msgHide => 'बातचीत छिपाएँ';

  @override
  String get msgBlocked => 'आप इस बातचीत में जवाब नहीं दे सकते।';

  @override
  String get msgMessage => 'संदेश भेजें';

  @override
  String get groupCreate => 'नया ग्रुप';

  @override
  String get groupDiscover => 'खोजें';

  @override
  String get groupNoneYet => 'आप अभी किसी ग्रुप में शामिल नहीं हैं।';

  @override
  String get groupAll => 'सभी ग्रुप';

  @override
  String groupMembers(int n) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: '$n मेंबर',
      one: '$n मेंबर',
    );
    return '$_temp0';
  }

  @override
  String get groupMembersTitle => 'सदस्य';

  @override
  String get groupName => 'नाम';

  @override
  String get groupAbout => 'ग्रुप किस बारे में है';

  @override
  String get groupPrivate => 'निजी';

  @override
  String get groupPublic => 'पब्लिक';

  @override
  String get groupPrivateLine =>
      'मेंबर रिक्वेस्ट से जुड़ते हैं; पोस्ट सिर्फ़ उन्हें दिखते हैं।';

  @override
  String get groupPublicLine => 'कोई भी जुड़ और पढ़ सकता है।';

  @override
  String get groupCreateNotAllowed =>
      'आपके अकाउंट के लिए ग्रुप बनाना अभी चालू नहीं है।';

  @override
  String get groupJoin => 'जुड़ें';

  @override
  String get groupAskToJoin => 'जुड़ने की रिक्वेस्ट करें';

  @override
  String get groupRequested => 'रिक्वेस्ट भेजी';

  @override
  String get groupLeave => 'छोड़ें';

  @override
  String get groupOwnerMustTransfer =>
      'छोड़ने से पहले ग्रुप किसी और मेंबर को सौंपें।';

  @override
  String get groupWrite => 'ग्रुप में लिखें';

  @override
  String get groupJoinToRead =>
      'यह ग्रुप प्राइवेट है। पोस्ट पढ़ने के लिए जुड़ें।';

  @override
  String get groupNoPosts => 'अभी कोई पोस्ट नहीं।';

  @override
  String get groupCover => 'कवर बदलें';

  @override
  String get groupRequests => 'जुड़ने की रिक्वेस्ट';

  @override
  String get groupDecline => 'अस्वीकार करें';

  @override
  String get groupOwner => 'मालिक';

  @override
  String get groupModerator => 'मॉडरेटर';

  @override
  String get groupMakeModerator => 'मॉडरेटर बनाएँ';

  @override
  String get groupMakeMember => 'फिर सामान्य मेंबर बनाएँ';

  @override
  String get groupHandOver => 'ग्रुप सौंपें';

  @override
  String get groupRemove => 'ग्रुप से हटाएँ';

  @override
  String get pushTitle => 'पुश नोटिफ़िकेशन';

  @override
  String get pushBody =>
      'चुनें कि आपके फ़ोन पर क्या पहुँचे। ऐप की लिस्ट और ईमेल की पसंद वैसी ही रहेगी।';

  @override
  String get pushOpen => 'खोलें';

  @override
  String get pushKindMessage => 'संदेश';

  @override
  String get pushKindComment => 'मेरे पोस्ट पर कमेंट';

  @override
  String get pushKindReply => 'मेरे कमेंट पर जवाब';

  @override
  String get pushKindLike => 'मेरे पोस्ट पर लाइक';

  @override
  String get pushKindGroup => 'ग्रुप रिक्वेस्ट और निमंत्रण';

  @override
  String get showcaseTitle => 'शोकेस';

  @override
  String get showcaseAll => 'सभी';

  @override
  String get showcaseNewest => 'सबसे नए';

  @override
  String get showcaseMostLiked => 'सबसे ज़्यादा पसंद';

  @override
  String get showcaseTypeStore => 'शॉप';

  @override
  String get showcaseTypeAcademy => 'अकादमियाँ';

  @override
  String get showcaseTypeBooking => 'बुकिंग';

  @override
  String get showcaseMadeWith => 'Yallapp से बना';

  @override
  String get showcaseLike => 'लाइक करें';

  @override
  String get showcaseLiked => 'लाइक किया';

  @override
  String get showcaseAppStore => 'App Store';

  @override
  String get showcasePlay => 'Google Play';

  @override
  String get showcaseWebsite => 'वेबसाइट';

  @override
  String get showcaseEmpty => 'अभी यहाँ कोई ऐप नहीं।';

  @override
  String get academyTitle => 'अकादमी';

  @override
  String get academyLocked => 'लॉक';

  @override
  String get academyLockedNote => 'यह कोर्स अभी आपके अकाउंट पर खुला नहीं है।';

  @override
  String get academyFree => 'खुला';

  @override
  String get academyComplete => 'पूरा मार्क करें';

  @override
  String get academyDone => 'हो गया';

  @override
  String get academyWatch => 'लेसन देखें';

  @override
  String get academyCertificate => 'आपका सर्टिफ़िकेट';

  @override
  String get academyEmpty => 'अभी कोई कोर्स नहीं।';

  @override
  String get challengesTitle => 'चैलेंज';

  @override
  String get challengeUpcoming => 'आने वाली';

  @override
  String get challengeOpen => 'खुला';

  @override
  String get challengeVoting => 'वोटिंग जारी';

  @override
  String get challengeClosed => 'बंद';

  @override
  String get challengeRules => 'नियम';

  @override
  String get challengeEntriesTitle => 'एंट्री';

  @override
  String get challengeWinners => 'विजेता';

  @override
  String get challengeVote => 'वोट करें';

  @override
  String get challengeVoted => 'वोट दिया';

  @override
  String get challengeEnter => 'लिंक से हिस्सा लें';

  @override
  String get challengeEnterHint => 'आपके ऐप का लिंक';

  @override
  String get challengeEntered => 'आपकी एंट्री हो गई';

  @override
  String get challengeSend => 'भेजें';

  @override
  String get challengeEmpty => 'अभी कोई चैलेंज नहीं।';

  @override
  String get challengeCardTitle => 'इस हफ़्ते का चैलेंज';

  @override
  String get boardTitle => 'लीडरबोर्ड';

  @override
  String get boardWeek => 'इस हफ़्ते';

  @override
  String get boardAll => 'अब तक';

  @override
  String get prosTitle => 'प्रो';

  @override
  String get proAvailable => 'उपलब्ध';

  @override
  String get proBusy => 'व्यस्त';

  @override
  String get proUnavailable => 'काम नहीं ले रहे';

  @override
  String get proAvailableOnly => 'अभी उपलब्ध';

  @override
  String get proServices => 'सर्विस';

  @override
  String get proPortfolio => 'पोर्टफ़ोलियो';

  @override
  String get proSkills => 'स्किल';

  @override
  String get proHire => 'काम का प्रस्ताव भेजें';

  @override
  String get proHireHint => 'आपको क्या चाहिए? कम से कम 10 अक्षर।';

  @override
  String get proHireSent => 'भेज दिया। प्रो के साथ आपकी बातचीत खुली है।';

  @override
  String get proDirect => 'काम और शर्तें आप और प्रो आपस में तय करते हैं।';

  @override
  String get prosEmpty => 'अभी कोई प्रो नहीं।';

  @override
  String get jobsTitle => 'नौकरियाँ';

  @override
  String get jobRemote => 'रिमोट';

  @override
  String get jobFullTime => 'फ़ुल टाइम';

  @override
  String get jobPartTime => 'पार्ट टाइम';

  @override
  String get jobContract => 'कॉन्ट्रैक्ट';

  @override
  String get jobFreelance => 'फ़्रीलांस';

  @override
  String get jobInternship => 'इंटर्नशिप';

  @override
  String get jobApply => 'अप्लाई करें';

  @override
  String get jobApplyHint => 'आपका संदेश। कम से कम 10 अक्षर।';

  @override
  String get jobApplied => 'आपने अप्लाई किया';

  @override
  String get jobApplicantsTitle => 'आवेदक';

  @override
  String get jobsEmpty => 'अभी कोई नौकरी नहीं।';

  @override
  String get eventsTitle => 'इवेंट';

  @override
  String get eventAll => 'सभी';

  @override
  String get eventLive => 'लाइव';

  @override
  String get eventLiveNow => 'अभी लाइव';

  @override
  String get eventOnline => 'ऑनलाइन';

  @override
  String get eventInPerson => 'आमने-सामने';

  @override
  String get eventFree => 'मुफ़्त';

  @override
  String get eventRsvp => 'मुझे आना है';

  @override
  String get eventGoing => 'शामिल';

  @override
  String get eventNotGoing => 'नहीं आना';

  @override
  String get eventCalendar => 'कैलेंडर में जोड़ें';

  @override
  String get eventJoin => 'जुड़ें';

  @override
  String get eventWatch => 'देखें';

  @override
  String get eventReplay => 'रीप्ले देखें';

  @override
  String get eventCancelled => 'रद्द';

  @override
  String get eventComments => 'टिप्पणियाँ';

  @override
  String get eventCommentHint => 'कुछ कहें';

  @override
  String get eventsEmpty => 'कोई आने वाला इवेंट नहीं।';

  @override
  String showcaseLikes(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count लाइक',
      one: '$count लाइक',
    );
    return '$_temp0';
  }

  @override
  String academyLessons(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count लेसन',
      one: '$count लेसन',
    );
    return '$_temp0';
  }

  @override
  String academyMinutes(int count) {
    return '$count मिनट';
  }

  @override
  String academyProgress(int count) {
    return '$count% पूरा';
  }

  @override
  String challengeEntries(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count एंट्री',
      one: '$count एंट्री',
    );
    return '$_temp0';
  }

  @override
  String challengeReward(int count) {
    return '$count पॉइंट';
  }

  @override
  String challengeVotes(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count वोट',
      one: '$count वोट',
    );
    return '$_temp0';
  }

  @override
  String boardPoints(int count) {
    return '$count पॉइंट';
  }

  @override
  String proReviews(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count रिव्यू',
      one: '$count रिव्यू',
    );
    return '$_temp0';
  }

  @override
  String proDone(int count) {
    return '$count पूरे';
  }

  @override
  String jobApplicants(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count आवेदक',
      one: '$count आवेदक',
    );
    return '$_temp0';
  }

  @override
  String eventGoingCount(int count) {
    return '$count आ रहे हैं';
  }

  @override
  String boardYou(int rank, int points) {
    return 'आप: #$rank · $points पॉइंट';
  }

  @override
  String jobBudget(String budget) {
    return 'बजट: $budget';
  }

  @override
  String challengeEnds(String date) {
    return '$date को खत्म';
  }

  @override
  String get profilePosts => 'पोस्ट';
}
