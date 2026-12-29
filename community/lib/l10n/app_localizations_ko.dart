// ignore: unused_import
import 'package:intl/intl.dart' as intl;

import 'app_localizations.dart';

// ignore_for_file: type=lint

/// The translations for Korean (`ko`).
class AppLocalizationsKo extends AppLocalizations {
  AppLocalizationsKo([String locale = 'ko']) : super(locale);

  @override
  String get appName => 'Yallapp Community';

  @override
  String get commonComingSoon => '출시 예정';

  @override
  String get commonComingSoonBody => '지금 만들고 있어요. 다음 업데이트에서 만나요.';

  @override
  String get commonOk => '확인';

  @override
  String get commonCancel => '취소';

  @override
  String get commonSave => '저장';

  @override
  String get commonRetry => '다시 시도';

  @override
  String get commonClose => '닫기';

  @override
  String get commonBack => '뒤로';

  @override
  String get commonSeeAll => '전체 보기';

  @override
  String get commonError => '문제가 발생했어요. 다시 시도해 주세요.';

  @override
  String get commonOffline => '오프라인 상태예요. 연결을 확인하고 다시 시도해 주세요.';

  @override
  String get commonEmpty => '아직 아무것도 없어요.';

  @override
  String get langTitle => '언어';

  @override
  String get langEnglish => 'English';

  @override
  String get langArabic => 'العربية';

  @override
  String get langTurkish => 'Türkçe';

  @override
  String get langFrench => 'Français';

  @override
  String get authHeadline1 => '앱을 만들고,';

  @override
  String get authHeadline2 => '함께 만들어요.';

  @override
  String get authPitch => '18,000명 넘는 앱 제작자와 함께해요. 배우고, 묻고,\n만든 것을 보여 주세요.';

  @override
  String get authBubbleNour => '오늘 스토어를 열었어요';

  @override
  String get authBubbleAccepted => '채택된 답변';

  @override
  String get authBubblePoints => '+25 포인트';

  @override
  String get authBubbleChallenge => '겨울 챌린지';

  @override
  String get authBubbleDays => '4일 남음';

  @override
  String get authContinueApple => 'Apple로 계속하기';

  @override
  String get authContinueGoogle => 'Google로 계속하기';

  @override
  String get authContinueYallapp => 'Yallapp으로 계속하기';

  @override
  String get authSignUpEmail => '이메일로 가입';

  @override
  String get authAlreadyMember => '이미 회원이세요?';

  @override
  String get authLogIn => '로그인';

  @override
  String get authSignUpTitle => '계정 만들기';

  @override
  String get authSignUpLine => '18,000명 넘는 앱 제작자와 배우고, 묻고, 앱을 보여 주세요.';

  @override
  String get authLogInTitle => '다시 오신 걸 환영해요';

  @override
  String get authLogInLine => 'Community 계정으로 로그인하세요.';

  @override
  String get authName => '이름';

  @override
  String get authEmail => '이메일';

  @override
  String get authPassword => '비밀번호';

  @override
  String get authCreateAccount => '계정 만들기';

  @override
  String get authForgot => '비밀번호를 잊으셨나요?';

  @override
  String get authResetSent => '해당 이메일로 가입한 계정이 있으면 재설정 링크가 전송돼요.';

  @override
  String get authResetTitle => '비밀번호 재설정';

  @override
  String get authSendLink => '재설정 링크 보내기';

  @override
  String get authNoAccount => '처음이신가요?';

  @override
  String get authOr => '또는';

  @override
  String get authNameNeeded => '이름을 입력해 주세요.';

  @override
  String get authEmailInvalid => '올바른 이메일을 입력해 주세요.';

  @override
  String get authPasswordShort => '8자 이상 입력해 주세요.';

  @override
  String get authTerms => '계속하면 Community 규칙과 개인정보처리방침에 동의하는 것으로 간주돼요.';

  @override
  String get authProviderNotReady =>
      '이 빌드에는 이 로그인 방식이 설정되어 있지 않아요. 지금은 이메일을 이용해 주세요.';

  @override
  String get tabHome => '홈';

  @override
  String get tabQa => 'Q&A';

  @override
  String get tabCreate => '만들기';

  @override
  String get tabLearn => '학습';

  @override
  String get tabGroups => '그룹';

  @override
  String get headerMenu => '메뉴';

  @override
  String get headerSearch => '검색';

  @override
  String get headerMessages => '메시지';

  @override
  String get headerNotifications => '알림';

  @override
  String get headerProfile => '내 프로필';

  @override
  String get homeMorning => '좋은 아침이에요';

  @override
  String get homeAfternoon => '좋은 오후예요';

  @override
  String get homeEvening => '좋은 저녁이에요';

  @override
  String get homeRead => '읽기';

  @override
  String get homeJoin => '참여하기';

  @override
  String get homeStartTutorial => '튜토리얼 시작';

  @override
  String homeAnswers(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '답변 $count개',
    );
    return '$_temp0';
  }

  @override
  String get homeTeam => 'Yallapp 팀';

  @override
  String get homeDays => '일';

  @override
  String get homeHours => '시간';

  @override
  String get homeMinutes => '분';

  @override
  String get homeStoryLive => '목 라이브';

  @override
  String get homeStoryTutorial => '새 튜토리얼';

  @override
  String get homeStoryShowcase => '쇼케이스';

  @override
  String get homeStoryTip => '오늘의 팁';

  @override
  String get homeStoryNews => '새로운 소식';

  @override
  String get homeFeedEmpty => '커뮤니티의 질문과 튜토리얼이 여기에 표시돼요.';

  @override
  String get menuCommunity => '커뮤니티';

  @override
  String get menuHome => '홈';

  @override
  String get menuQa => 'Q&A';

  @override
  String get menuTutorials => '튜토리얼';

  @override
  String get menuAcademy => '아카데미';

  @override
  String get menuShowcase => '쇼케이스';

  @override
  String get menuChallenges => '챌린지';

  @override
  String get menuGroups => '그룹';

  @override
  String get menuFriends => '친구';

  @override
  String get menuPros => '프로';

  @override
  String get menuEvents => '이벤트';

  @override
  String get menuYourGroups => '내 그룹';

  @override
  String get menuGroupsSoon => '그룹은 다음 업데이트에서 만나요.';

  @override
  String get menuLight => '라이트';

  @override
  String get menuDark => '다크';

  @override
  String get menuSaved => '저장됨';

  @override
  String get menuSettings => '설정';

  @override
  String get menuLogOut => '로그아웃';

  @override
  String menuPoints(int points) {
    final intl.NumberFormat pointsNumberFormat =
        intl.NumberFormat.decimalPattern(localeName);
    final String pointsString = pointsNumberFormat.format(points);

    return '$pointsString점';
  }

  @override
  String get createTitle => '만들기';

  @override
  String get createAsk => '질문하기';

  @override
  String get createAskLine => '커뮤니티와 Yallapp 팀의 답변을 받아 보세요.';

  @override
  String get createShowcase => '내 앱 소개';

  @override
  String get createShowcaseLine => 'Yallapp으로 만든 것을 공유하세요.';

  @override
  String get createChallenge => '챌린지 참여';

  @override
  String get createChallengeLine => '주제에 맞춰 만들고 상을 받으세요.';

  @override
  String get profileTitle => '프로필';

  @override
  String get profileEdit => '프로필 수정';

  @override
  String get profileFollowers => '팔로워';

  @override
  String get profileFollowing => '팔로잉';

  @override
  String get profileFriends => '친구';

  @override
  String get profilePoints => '포인트';

  @override
  String get profileAnswers => '답변';

  @override
  String get profileQuestions => '질문';

  @override
  String get profileBadges => '배지';

  @override
  String get profileNoBadges => '아직 배지가 없어요. 답변하고, 가르치고, 만들어서 받아 보세요.';

  @override
  String get profileBadgeGold => '프로 개발자';

  @override
  String get profileBadgeGreen => '인증 사업체';

  @override
  String get profileBadgeBlue => '우수 활동 회원';

  @override
  String get profileSkills => '보유 기술';

  @override
  String get profileApps => 'Yallapp 앱';

  @override
  String get profileNoApps => '아직 연결된 앱이 없어요.';

  @override
  String get profileLinkYallapp => 'Yallapp 계정 연결';

  @override
  String get profileLinkLine => '만든 앱을 보여 주고 배지 자격을 얻으세요.';

  @override
  String get profileLinkOpened => '열린 페이지에서 연결을 확인한 뒤 돌아오세요.';

  @override
  String profileJoined(String date) {
    return '$date 가입';
  }

  @override
  String get profileBio => '소개';

  @override
  String get profileName => '이름순';

  @override
  String get profileUsername => '사용자 이름';

  @override
  String get profileAddSkill => '기술 추가';

  @override
  String get profileChangePhoto => '사진 변경';

  @override
  String get profileSaved => '프로필이 저장됐어요.';

  @override
  String get profileTeam => 'Yallapp 팀';

  @override
  String get socialFollow => '팔로우';

  @override
  String get socialFollowingState => '팔로잉';

  @override
  String get socialFollowsYou => '나를 팔로우함';

  @override
  String get socialAddFriend => '친구 추가';

  @override
  String get socialRequested => '요청함';

  @override
  String get socialAccept => '수락';

  @override
  String get socialDecline => '거절';

  @override
  String get socialFriendsState => '친구';

  @override
  String get socialRemoveFriend => '친구 삭제';

  @override
  String get socialCancelRequest => '요청 취소';

  @override
  String get socialUnfollow => '언팔로우';

  @override
  String get socialBlock => '차단';

  @override
  String get socialUnblock => '차단 해제';

  @override
  String socialBlockConfirm(String name) {
    return '$name님을 차단할까요? 상대는 내 게시물을 보거나 메시지를 보낼 수 없고, 나도 상대의 게시물을 볼 수 없어요.';
  }

  @override
  String get socialBlockedNote => '이 회원을 차단했어요.';

  @override
  String get socialReport => '신고';

  @override
  String get socialReportTitle => '신고 사유가 무엇인가요?';

  @override
  String get socialReasonSpam => '스팸 또는 광고';

  @override
  String get socialReasonHarassment => '괴롭힘 또는 따돌림';

  @override
  String get socialReasonHate => '혐오 발언';

  @override
  String get socialReasonMisinformation => '허위 정보';

  @override
  String get socialReasonImpersonation => '다른 사람 사칭';

  @override
  String get socialReasonInappropriate => '부적절한 콘텐츠';

  @override
  String get socialReasonOther => '기타';

  @override
  String get socialReportNote => '추가로 알려 주실 내용(선택)';

  @override
  String get socialReportSend => '신고하기';

  @override
  String get socialReportSent => '감사합니다. 운영팀이 검토할게요.';

  @override
  String get socialFriendRequests => '친구 요청';

  @override
  String get socialNoRequests => '친구 요청이 없어요.';

  @override
  String get socialNoFollowers => '아직 팔로워가 없어요.';

  @override
  String get socialNoFollowing => '아직 팔로우하는 사람이 없어요.';

  @override
  String get socialNoFriends => '아직 친구가 없어요.';

  @override
  String get socialMore => '더하기';

  @override
  String get settingsTitle => '설정';

  @override
  String get settingsAccount => '마이';

  @override
  String get settingsAppearance => '테마';

  @override
  String get settingsSystem => '휴대폰 설정';

  @override
  String get settingsLight => '라이트';

  @override
  String get settingsDark => '다크';

  @override
  String get settingsBlocked => '차단한 회원';

  @override
  String get settingsNoBlocked => '차단한 사람이 없어요.';

  @override
  String get settingsYallapp => 'Yallapp 계정';

  @override
  String get settingsLinked => '연결됨';

  @override
  String get settingsNotLinked => '연결 안 됨';

  @override
  String get settingsLink => '연결';

  @override
  String get settingsUnlink => '연결 해제';

  @override
  String get settingsUnlinkConfirm =>
      'Yallapp 계정 연결을 해제할까요? 프로필에서 내 앱이 사라지고, 앱이 필요한 배지도 없어져요.';

  @override
  String get linkSuggestTitle => 'Yallapp 계정을 찾았어요. 연결할까요?';

  @override
  String linkSuggestNamed(String name) {
    return '$name님, Yallapp 계정을 찾았어요. 연결할까요?';
  }

  @override
  String get linkSuggestLine => '내 앱이 프로필에 표시돼요.';

  @override
  String get linkSuggestLink => '연결';

  @override
  String get linkSuggestDismiss => '닫기';

  @override
  String get linkSuggestDone => 'Yallapp에 연결됐어요.';

  @override
  String get settingsAbout => '소개';

  @override
  String get settingsPrivacy => '개인정보처리방침';

  @override
  String settingsVersion(String version) {
    return '버전 $version';
  }

  @override
  String get settingsLogOutConfirm => '이 휴대폰에서 Yallapp Community를 로그아웃할까요?';

  @override
  String get savedEmpty => '저장한 질문과 튜토리얼이 여기에 표시돼요.';

  @override
  String get profileApply => '지원하기';

  @override
  String get profileApplyLine => 'Yallapp에 앱이 5개 이상 있어요. 프로 개발자 배지를 신청해 보세요.';

  @override
  String get commonShowMore => '더 보기';

  @override
  String get settingsEmail => '이메일';

  @override
  String get settingsEmailUnconfirmed => '미인증';

  @override
  String get settingsResend => '링크 다시 보내기';

  @override
  String get settingsResent => '보냈어요. 받은편지함을 확인해 주세요.';

  @override
  String get settingsDeleteAccount => '계정 삭제';

  @override
  String get settingsDeleteLine =>
      '프로필, 팔로우, 친구가 바로 삭제돼요. 질문과 답변은 남고 ‘삭제된 회원’으로 표시돼요.';

  @override
  String get settingsDeletePassword => '내 비밀번호';

  @override
  String get settingsDeleteConfirm => '내 계정 삭제';

  @override
  String get openingTag => '앱을 만들고, 함께 만들어요.';

  @override
  String get socialReasonMisleading => '오해 소지 또는 사기';

  @override
  String get qaTitle => 'Q&A';

  @override
  String get qaAskQuestion => '질문하기';

  @override
  String qaViews(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '조회 $count회',
    );
    return '$_temp0';
  }

  @override
  String qaAnswerCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '답변 $count개',
      zero: '답변 없음',
    );
    return '$_temp0';
  }

  @override
  String qaReplyCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '답글 $count개',
      zero: '답글 달기',
    );
    return '$_temp0';
  }

  @override
  String get qaAccepted => '수락됨';

  @override
  String get qaOfficial => '공식';

  @override
  String get qaJustNow => '방금';

  @override
  String qaMinutes(int count) {
    return '$count분';
  }

  @override
  String qaHours(int count) {
    return '$count시간';
  }

  @override
  String qaDays(int count) {
    return '$count일';
  }

  @override
  String qaAgo(String time) {
    return '$time 전';
  }

  @override
  String get qaSave => '저장';

  @override
  String get qaSaved => '저장됨';

  @override
  String get qaVoteUp => '추천';

  @override
  String get qaVoteDown => '비추천';

  @override
  String get qaAccept => '이 답변 채택';

  @override
  String get qaUnaccept => '채택 취소';

  @override
  String get qaWriteAnswer => '답변 작성';

  @override
  String get qaAnswerHint => '도움이 됐던 방법을 공유해 주세요…';

  @override
  String get qaPost => '게시';

  @override
  String get qaReplyHint => '답글을 입력하세요…';

  @override
  String get qaPending => '검토 대기 중이에요. 운영자가 승인하면 다른 사람에게 표시돼요.';

  @override
  String qaTooShort(int count) {
    return '$count자 이상 입력해 주세요.';
  }

  @override
  String get qaOwnVote => '내 게시물에는 투표할 수 없어요.';

  @override
  String get qaReport => '신고';

  @override
  String get qaRankNewcomer => '새내기';

  @override
  String get qaRankMember => '회원';

  @override
  String get qaRankContributor => '기여자';

  @override
  String get qaRankExpert => '전문가';

  @override
  String get qaRankPro => '프로';

  @override
  String get qaFilterAll => '전체';

  @override
  String get qaFilterUnanswered => '답변 없음';

  @override
  String get qaFilterAnswered => '답변 완료';

  @override
  String get qaFilterOfficial => '공식 답변';

  @override
  String get qaFilterFollowing => '팔로잉';

  @override
  String get qaSortActive => '활발한 순';

  @override
  String get qaSortNewest => '최신순';

  @override
  String get qaSortVotes => '추천순';

  @override
  String get qaEmpty => '아직 질문이 없어요. 첫 질문을 남겨 보세요.';

  @override
  String get qaAskTitleLabel => '내 질문';

  @override
  String get qaAskTitleHint => '어떻게 하면…';

  @override
  String get qaAskBodyLabel => '상세 정보';

  @override
  String get qaAskBodyHint => '무엇을 하려고 하고, 지금까지 무엇을 해 봤나요?';

  @override
  String get qaAskSection => '게시판';

  @override
  String get qaAskTags => '태그(최대 5개)';

  @override
  String get qaAskLanguage => '언어';

  @override
  String get qaSimilarTitle => '이미 올라온 질문인가요?';

  @override
  String get qaSimilarBody => '비슷한 질문이에요. 여기에 답이 있을 수 있어요.';

  @override
  String get qaAskSend => '질문 올리기';

  @override
  String get qaSearchHint => '질문과 튜토리얼 검색';

  @override
  String qaSearchEmpty(String query) {
    return '‘$query’에 대한 검색 결과가 없어요.';
  }

  @override
  String get qaSearchQuestions => '질문';

  @override
  String get qaSearchTutorials => '튜토리얼';

  @override
  String get tutTitle => '학습';

  @override
  String get tutSubtitle => 'Yallapp 팀의 공식 튜토리얼';

  @override
  String get tutArticle => '아티클';

  @override
  String get tutVideo => '동영상';

  @override
  String get tutAllKinds => '전체';

  @override
  String get tutLevelBeginner => '초급';

  @override
  String get tutLevelIntermediate => '중급';

  @override
  String get tutLevelAdvanced => '고급';

  @override
  String get tutAnyLevel => '모든 수준';

  @override
  String get tutAnyLanguage => '모든 언어';

  @override
  String tutMinRead(int count) {
    return '$count분 분량';
  }

  @override
  String get tutWatch => '동영상 보기';

  @override
  String get tutOfficial => '공식';

  @override
  String get tutEmpty => '아직 튜토리얼이 없어요.';

  @override
  String get tutCannotOpen => '동영상을 열 수 없어요.';

  @override
  String get verifyTitle => '프로 개발자';

  @override
  String get verifyIntro =>
      'Yallapp으로 앱을 5개 이상 만든 회원에게 주는 골드 배지예요. Studio Market 템플릿도 포함돼요.';

  @override
  String get verifyNotLinked =>
      '먼저 Yallapp 계정을 연결하세요. 앱은 계정에서 가져오므로 내 앱만 인정돼요.';

  @override
  String get verifyLink => '내 Yallapp 계정 연결';

  @override
  String verifyProgress(int count, int needed) {
    return '앱 $needed개 중 $count개';
  }

  @override
  String verifyNeedMore(int needed) {
    return 'Yallapp 계정에 앱이 $needed개 있으면 신청할 수 있어요.';
  }

  @override
  String get verifyHasGold => '프로 개발자예요. 이름 옆에 골드 배지가 표시돼요.';

  @override
  String get verifyPending => '신청을 검토하고 있어요. 결과는 어느 쪽이든 알려 드릴게요.';

  @override
  String verifySentOn(String date) {
    return '$date 신청';
  }

  @override
  String get verifyRejected => '지난 신청은 승인되지 않았어요.';

  @override
  String verifyReason(String reason) {
    return '사유: $reason';
  }

  @override
  String get verifyFullName => '성명(신분증과 동일하게)';

  @override
  String get verifyIdProof => '신분 증명';

  @override
  String get verifyIdProofHint => '신분증 또는 여권 사진. 신청을 검토하는 팀만 볼 수 있어요.';

  @override
  String get verifyPickId => '사진 선택';

  @override
  String get verifyChangeId => '변경';

  @override
  String get verifyPortfolio => '포트폴리오 링크(최대 5개)';

  @override
  String get verifyAddLink => '링크 추가';

  @override
  String get verifyApps => '내 앱';

  @override
  String get verifyAppsFrom => '연결된 Yallapp 계정에서';

  @override
  String get verifyTemplate => '양식';

  @override
  String get verifySend => '요청 보내기';

  @override
  String get verifyNameNeeded => '성명을 입력해 주세요.';

  @override
  String get verifyIdNeeded => '신분증 사진을 추가해 주세요.';

  @override
  String get verifyBadLink => '링크는 https://로 시작해야 해요';

  @override
  String get verifySent => '보냈어요. 검토가 끝나면 알려 드릴게요.';

  @override
  String get notifTitle => '알림';

  @override
  String get notifMarkAll => '모두 읽음';

  @override
  String get notifEmpty => '새 소식이 없어요. 답변, 팔로우, 배지가 여기에 표시돼요.';

  @override
  String get notifUnread => '읽지 않음';

  @override
  String get notifAll => '전체';

  @override
  String get notifEmail => '이메일로 받을 항목';

  @override
  String get notifEmailBody => '알림은 항상 여기에 표시돼요. 이메일로도 받을 항목을 선택하세요.';

  @override
  String get notifKindAnswer => '내 질문에 달린 답변';

  @override
  String get notifKindAccepted => '채택된 내 답변';

  @override
  String get notifKindOfficial => '공식 답변';

  @override
  String get notifKindFriend => '친구 요청';

  @override
  String get notifKindFollow => '새 팔로워';

  @override
  String get notifKindBadge => '배지';

  @override
  String get notifKindVerification => '내 인증 신청';

  @override
  String get notifKindOther => '기타';

  @override
  String get qaSearchMembers => '멤버';

  @override
  String get qaSearchTags => '태그';

  @override
  String get qaAcceptShort => '수락';

  @override
  String get feedForYou => '맞춤 추천';

  @override
  String get feedLatest => '최신';

  @override
  String get feedFollowing => '팔로잉';

  @override
  String get feedFollowingEmpty => '팔로우하는 회원의 게시물이 여기에 표시돼요.';

  @override
  String get postTitle => '게시물';

  @override
  String get postNew => '새 게시물';

  @override
  String get postHint => '커뮤니티와 나눠 보세요';

  @override
  String get postPublish => '게시';

  @override
  String postPhotos(int n, int max) {
    return '사진 $n/$max';
  }

  @override
  String get postVideo => '동영상';

  @override
  String get postPickPoster => '커버 사진 선택';

  @override
  String get postVideoReady => '동영상과 커버 준비 완료';

  @override
  String get postPending => '검토 대기 중';

  @override
  String get postMore => '더하기';

  @override
  String get postLike => '좋아요';

  @override
  String get postComments => '댓글';

  @override
  String get postShare => '공유';

  @override
  String get postSave => '저장';

  @override
  String get postDelete => '삭제';

  @override
  String get postDeleteConfirm => '이 게시물을 삭제할까요?';

  @override
  String get postReport => '신고';

  @override
  String get postLinkCopied => '링크를 복사했어요';

  @override
  String get postNoComments => '아직 댓글이 없어요. 첫 댓글을 남겨 보세요.';

  @override
  String get postReply => '답글 달기';

  @override
  String postReplyingTo(String name) {
    return '$name님에게 답글';
  }

  @override
  String get postCommentHint => '댓글 쓰기';

  @override
  String get postSend => '보내기';

  @override
  String get postSaved => '저장한 게시물';

  @override
  String get createPost => '게시물 쓰기';

  @override
  String get createPostLine => '글, 사진 최대 10장 또는 동영상';

  @override
  String get createStory => '스토리 추가';

  @override
  String get createStoryLine => '24시간 공개되는 사진이나 짧은 동영상';

  @override
  String get storyYours => '내 스토리';

  @override
  String get storyAddPhoto => '사진';

  @override
  String get storyAddVideo => '짧은 동영상';

  @override
  String get storyAdded => '스토리가 24시간 동안 공개돼요';

  @override
  String storyViews(int n) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: '조회 $n회',
    );
    return '$_temp0';
  }

  @override
  String get postSavedEmpty => '저장한 게시물이 여기에 표시돼요.';

  @override
  String get msgNew => '새 메시지';

  @override
  String get msgEmpty => '아직 대화가 없어요. 회원 프로필에서 메시지를 보내거나 여기에서 시작하세요.';

  @override
  String get msgDeleted => '삭제된 메시지';

  @override
  String get msgPhoto => '사진';

  @override
  String get msgStart => '시작';

  @override
  String get msgGroupTitle => '그룹 이름(선택)';

  @override
  String msgPickPeople(int n, int max) {
    return '$max명 중 $n명 선택';
  }

  @override
  String get msgNotAllowed => '이 회원에게는 메시지를 보낼 수 없어요.';

  @override
  String get msgHint => '메시지';

  @override
  String get msgSeen => '읽음';

  @override
  String get msgMute => '알림 끄기';

  @override
  String get msgUnmute => '알림 켜기';

  @override
  String get msgRename => '그룹 이름 변경';

  @override
  String get msgReport => '대화 신고';

  @override
  String get msgLeave => '그룹 나가기';

  @override
  String get msgHide => '대화 숨기기';

  @override
  String get msgBlocked => '이 대화에는 답장할 수 없어요.';

  @override
  String get msgMessage => '메시지';

  @override
  String get groupCreate => '새 그룹';

  @override
  String get groupDiscover => '둘러보기';

  @override
  String get groupNoneYet => '아직 가입한 그룹이 없어요.';

  @override
  String get groupAll => '전체 그룹';

  @override
  String groupMembers(int n) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: '멤버 $n명',
    );
    return '$_temp0';
  }

  @override
  String get groupMembersTitle => '멤버';

  @override
  String get groupName => '이름순';

  @override
  String get groupAbout => '그룹 소개';

  @override
  String get groupPrivate => '비공개';

  @override
  String get groupPublic => '공개';

  @override
  String get groupPrivateLine => '가입 신청 후 승인된 멤버만 게시물을 볼 수 있어요.';

  @override
  String get groupPublicLine => '누구나 가입하고 읽을 수 있어요.';

  @override
  String get groupCreateNotAllowed => '아직 내 계정으로는 그룹을 만들 수 없어요.';

  @override
  String get groupJoin => '가입';

  @override
  String get groupAskToJoin => '가입 신청';

  @override
  String get groupRequested => '요청함';

  @override
  String get groupLeave => '나가기';

  @override
  String get groupOwnerMustTransfer => '나가기 전에 다른 멤버에게 그룹을 넘겨 주세요.';

  @override
  String get groupWrite => '그룹에 글쓰기';

  @override
  String get groupJoinToRead => '비공개 그룹이에요. 가입하면 게시물을 볼 수 있어요.';

  @override
  String get groupNoPosts => '아직 게시물이 없어요.';

  @override
  String get groupCover => '커버 변경';

  @override
  String get groupRequests => '가입 신청 목록';

  @override
  String get groupDecline => '거절';

  @override
  String get groupOwner => '대표';

  @override
  String get groupModerator => '운영자';

  @override
  String get groupMakeModerator => '운영자로 지정';

  @override
  String get groupMakeMember => '일반 멤버로 변경';

  @override
  String get groupHandOver => '그룹 넘기기';

  @override
  String get groupRemove => '그룹에서 내보내기';

  @override
  String get pushTitle => '푸시 알림';

  @override
  String get pushBody => '휴대폰으로 받을 알림을 선택하세요. 앱 알림 목록과 이메일 설정은 그대로예요.';

  @override
  String get pushOpen => '열기';

  @override
  String get pushKindMessage => '메시지';

  @override
  String get pushKindComment => '내 게시물의 댓글';

  @override
  String get pushKindReply => '내 댓글의 답글';

  @override
  String get pushKindLike => '내 게시물의 좋아요';

  @override
  String get pushKindGroup => '그룹 신청 및 초대';

  @override
  String get showcaseTitle => '쇼케이스';

  @override
  String get showcaseAll => '전체';

  @override
  String get showcaseNewest => '최신순';

  @override
  String get showcaseMostLiked => '좋아요순';

  @override
  String get showcaseTypeStore => '상점';

  @override
  String get showcaseTypeAcademy => '아카데미';

  @override
  String get showcaseTypeBooking => '예약 내역';

  @override
  String get showcaseMadeWith => 'Yallapp으로 제작';

  @override
  String get showcaseLike => '좋아요';

  @override
  String get showcaseLiked => '좋아요함';

  @override
  String get showcaseAppStore => 'App Store';

  @override
  String get showcasePlay => 'Google Play';

  @override
  String get showcaseWebsite => '웹사이트';

  @override
  String get showcaseEmpty => '아직 앱이 없어요.';

  @override
  String get academyTitle => '아카데미';

  @override
  String get academyLocked => '잠김';

  @override
  String get academyLockedNote => '아직 내 계정에서 열리지 않은 강좌예요.';

  @override
  String get academyFree => '수강 가능';

  @override
  String get academyComplete => '완료로 표시';

  @override
  String get academyDone => '완료';

  @override
  String get academyWatch => '강의 보기';

  @override
  String get academyCertificate => '내 수료증';

  @override
  String get academyEmpty => '아직 강좌가 없어요.';

  @override
  String get challengesTitle => '챌린지';

  @override
  String get challengeUpcoming => '예정';

  @override
  String get challengeOpen => '모집 중';

  @override
  String get challengeVoting => '투표 중';

  @override
  String get challengeClosed => '마감';

  @override
  String get challengeRules => '규칙';

  @override
  String get challengeEntriesTitle => '참가작';

  @override
  String get challengeWinners => '우승자';

  @override
  String get challengeVote => '투표';

  @override
  String get challengeVoted => '투표함';

  @override
  String get challengeEnter => '링크로 참가';

  @override
  String get challengeEnterHint => '내 앱 링크';

  @override
  String get challengeEntered => '참가했어요';

  @override
  String get challengeSend => '보내기';

  @override
  String get challengeEmpty => '지금은 진행 중인 챌린지가 없어요.';

  @override
  String get challengeCardTitle => '이번 주 챌린지';

  @override
  String get boardTitle => '순위표';

  @override
  String get boardWeek => '이번 주';

  @override
  String get boardAll => '전체 기간';

  @override
  String get prosTitle => '프로';

  @override
  String get proAvailable => '작업 가능';

  @override
  String get proBusy => '바쁨';

  @override
  String get proUnavailable => '작업 받지 않음';

  @override
  String get proAvailableOnly => '바로 가능';

  @override
  String get proServices => '서비스';

  @override
  String get proPortfolio => '포트폴리오';

  @override
  String get proSkills => '보유 기술';

  @override
  String get proHire => '작업 의뢰 보내기';

  @override
  String get proHireHint => '어떤 작업이 필요하세요? 10자 이상 입력해 주세요.';

  @override
  String get proHireSent => '보냈어요. 프로와의 대화가 열렸어요.';

  @override
  String get proDirect => '작업 내용과 조건은 프로와 직접 협의하세요.';

  @override
  String get prosEmpty => '아직 프로가 없어요.';

  @override
  String get jobsTitle => '채용';

  @override
  String get jobRemote => '원격';

  @override
  String get jobFullTime => '정규직';

  @override
  String get jobPartTime => '파트타임';

  @override
  String get jobContract => '계약직';

  @override
  String get jobFreelance => '프리랜서';

  @override
  String get jobInternship => '인턴';

  @override
  String get jobApply => '지원하기';

  @override
  String get jobApplyHint => '메시지를 입력하세요. 10자 이상.';

  @override
  String get jobApplied => '지원 완료';

  @override
  String get jobApplicantsTitle => '지원자';

  @override
  String get jobsEmpty => '지금은 채용 공고가 없어요.';

  @override
  String get eventsTitle => '이벤트';

  @override
  String get eventAll => '전체';

  @override
  String get eventLive => '라이브';

  @override
  String get eventLiveNow => '지금 라이브';

  @override
  String get eventOnline => '온라인';

  @override
  String get eventInPerson => '오프라인';

  @override
  String get eventFree => '무료';

  @override
  String get eventRsvp => '참석할게요';

  @override
  String get eventGoing => '참석';

  @override
  String get eventNotGoing => '불참';

  @override
  String get eventCalendar => '캘린더에 추가';

  @override
  String get eventJoin => '가입';

  @override
  String get eventWatch => '시청';

  @override
  String get eventReplay => '다시보기';

  @override
  String get eventCancelled => '취소됨';

  @override
  String get eventComments => '댓글';

  @override
  String get eventCommentHint => '한마디 남기기';

  @override
  String get eventsEmpty => '예정된 이벤트가 없어요.';

  @override
  String showcaseLikes(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '좋아요 $count개',
    );
    return '$_temp0';
  }

  @override
  String academyLessons(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '강의 $count개',
    );
    return '$_temp0';
  }

  @override
  String academyMinutes(int count) {
    return '$count분';
  }

  @override
  String academyProgress(int count) {
    return '$count% 완료';
  }

  @override
  String challengeEntries(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '참가작 $count개',
    );
    return '$_temp0';
  }

  @override
  String challengeReward(int count) {
    return '$count점';
  }

  @override
  String challengeVotes(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count표',
    );
    return '$_temp0';
  }

  @override
  String boardPoints(int count) {
    return '$count점';
  }

  @override
  String proReviews(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '리뷰 $count개',
    );
    return '$_temp0';
  }

  @override
  String proDone(int count) {
    return '$count개 완료';
  }

  @override
  String jobApplicants(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '지원자 $count명',
    );
    return '$_temp0';
  }

  @override
  String eventGoingCount(int count) {
    return '$count명 참석';
  }

  @override
  String boardYou(int rank, int points) {
    return '내 순위: #$rank · $points점';
  }

  @override
  String jobBudget(String budget) {
    return '예산: $budget';
  }

  @override
  String challengeEnds(String date) {
    return '$date 종료';
  }

  @override
  String get profilePosts => '게시물';
}
