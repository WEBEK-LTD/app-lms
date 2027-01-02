// ignore: unused_import
import 'package:intl/intl.dart' as intl;

import 'app_localizations.dart';

// ignore_for_file: type=lint

/// The translations for Korean (`ko`).
class AppLocalizationsKo extends AppLocalizations {
  AppLocalizationsKo([String locale = 'ko']) : super(locale);

  @override
  String get languageName => '한국어';

  @override
  String get tabHome => '홈';

  @override
  String get tabCourses => '강좌';

  @override
  String get tabMyCourses => '내 강좌';

  @override
  String get tabAccount => '마이';

  @override
  String get tabShop => '스토어';

  @override
  String get tabCart => '장바구니';

  @override
  String get tabBook => '예약';

  @override
  String get tabAppointments => '예약 내역';

  @override
  String get tabFavorites => '찜';

  @override
  String get tabMessages => '메시지';

  @override
  String get loadingPage => '페이지 불러오는 중';

  @override
  String get pageEmptyTitle => '아직 아무것도 없어요';

  @override
  String get playVideo => '동영상 재생';

  @override
  String get savedItem => '저장됨';

  @override
  String itemCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '상품 $count개',
    );
    return '$_temp0';
  }

  @override
  String get searchListingsHint => '장소 또는 매물 번호';

  @override
  String get filters => '필터';

  @override
  String filtersActive(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '필터, $count개 적용됨',
    );
    return '$_temp0';
  }

  @override
  String sortBy(String order) {
    return '정렬: $order';
  }

  @override
  String get sortNewest => '최신순';

  @override
  String get sortPriceLowHigh => '낮은 가격순';

  @override
  String get sortPriceHighLow => '높은 가격순';

  @override
  String get sortLargest => '넓은 면적순';

  @override
  String get filterAll => '전체';

  @override
  String get filterAny => '상관없음';

  @override
  String get forSale => '매매';

  @override
  String get forRent => '임대';

  @override
  String get featured => '추천';

  @override
  String get negotiable => '가격 협의 가능';

  @override
  String pricePerMonth(String price) {
    return '월 $price';
  }

  @override
  String pricePerYear(String price) {
    return '연 $price';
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
      other: '침실 $count개',
    );
    return '$_temp0';
  }

  @override
  String bathroomsCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '욕실 $count개',
    );
    return '$_temp0';
  }

  @override
  String get loadingListings => '매물 불러오는 중';

  @override
  String get loadingMoreListings => '매물 더 불러오는 중';

  @override
  String get noListingsTitle => '매물이 없어요';

  @override
  String get noListingsMessage => '다른 검색어를 입력하거나 필터를 줄여 보세요.';

  @override
  String get propertyType => '매물 유형';

  @override
  String get city => '도시';

  @override
  String get district => '지역';

  @override
  String get priceRange => '가격';

  @override
  String get areaRange => '면적';

  @override
  String get bedrooms => '침실';

  @override
  String get bathrooms => '욕실';

  @override
  String get minimum => '최소';

  @override
  String get maximum => '최대';

  @override
  String get reset => '초기화';

  @override
  String get showResults => '결과 보기';

  @override
  String get loadingListing => '매물 불러오는 중';

  @override
  String listingReference(String reference) {
    return '매물 번호 $reference';
  }

  @override
  String get keyFacts => '핵심 정보';

  @override
  String get factArea => '면적';

  @override
  String get factFloor => '층';

  @override
  String get factYearBuilt => '건축 연도';

  @override
  String get factFurnished => '가구 완비';

  @override
  String get yes => '예';

  @override
  String get no => '아니요';

  @override
  String get features => '특징';

  @override
  String get description => '상세 설명';

  @override
  String get watchVideo => '동영상 보기';

  @override
  String get location => '위치';

  @override
  String get openInMaps => '지도에서 열기';

  @override
  String get contactOffice => '중개사무소에 문의';

  @override
  String get call => '전화';

  @override
  String get whatsapp => 'WhatsApp';

  @override
  String get email => '이메일';

  @override
  String get similarListings => '비슷한 매물';

  @override
  String get messageOffice => '중개사무소에 메시지';

  @override
  String inquiryTemplate(String title) {
    return '안녕하세요, \"$title\" 매물에 관심이 있어요. 아직 거래 가능한가요?';
  }

  @override
  String get writeMessage => '메시지를 입력하세요';

  @override
  String get send => '보내기';

  @override
  String photoOf(int index, int total) {
    return '사진 $index/$total';
  }

  @override
  String get saveToFavorites => '찜하기';

  @override
  String get removeFromFavorites => '찜 해제';

  @override
  String get loadingFavorites => '찜 목록 불러오는 중';

  @override
  String get noFavoritesTitle => '아직 찜한 항목이 없어요';

  @override
  String get noFavoritesMessage => '매물의 하트를 누르면 여기에 저장돼요.';

  @override
  String get browseListings => '매물 둘러보기';

  @override
  String get favoritesSignInTitle => '마음에 드는 집을 저장하세요';

  @override
  String get favoritesSignInMessage => '로그인하면 모든 기기에서 찜 목록을 볼 수 있어요.';

  @override
  String get messagesSignInTitle => '중개사무소와 상담하기';

  @override
  String get messagesSignInMessage => '로그인하고 매물에 대해 문의해 보세요.';

  @override
  String get signIn => '로그인';

  @override
  String get loadingMessages => '메시지 불러오는 중';

  @override
  String get noMessagesTitle => '아직 메시지가 없어요';

  @override
  String get noMessagesMessage => '매물에 대해 보낸 문의가 여기에 표시돼요.';

  @override
  String unreadMessages(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '읽지 않은 메시지 $count개',
    );
    return '$_temp0';
  }

  @override
  String messageFromYou(String text) {
    return '나: $text';
  }

  @override
  String messageFromOffice(String text) {
    return '중개사무소: $text';
  }

  @override
  String get conversationClosed => '종료된 대화예요.';

  @override
  String get progress => '진행률';

  @override
  String get seeAll => '전체 보기';

  @override
  String get loading => '불러오는 중';

  @override
  String get offlineTitle => '오프라인 상태예요';

  @override
  String get errorTitle => '문제가 발생했어요';

  @override
  String get tryAgain => '다시 시도';

  @override
  String get cancel => '취소';

  @override
  String durationMinutes(int minutes) {
    return '$minutes분';
  }

  @override
  String durationHours(int hours) {
    return '$hours시간';
  }

  @override
  String durationHoursMinutes(int hours, int minutes) {
    return '$hours시간 $minutes분';
  }

  @override
  String get back => '뒤로';

  @override
  String tabPosition(String label, int index, int count) {
    return '$label, 탭 $count개 중 $index번째';
  }

  @override
  String get mainNavigation => '주요 메뉴';

  @override
  String get sideMenuOpen => '메뉴 열기';

  @override
  String tabWithCount(String label, int count) {
    return '$label, $count';
  }

  @override
  String get maintenanceTitle => '곧 돌아올게요';

  @override
  String maintenanceMessage(String name) {
    return '$name을(를) 업데이트하고 있어요. 잠시 후 다시 시도해 주세요.';
  }

  @override
  String get updateRequiredTitle => '업데이트 필요';

  @override
  String updateRequiredMessage(String name) {
    return '$name의 새 버전이 나왔어요. 계속 학습하려면 앱을 업데이트해 주세요.';
  }

  @override
  String updateRequiredMessageApp(String name) {
    return '$name의 새 버전이 나왔어요. 계속 이용하려면 앱을 업데이트해 주세요.';
  }

  @override
  String get updateNow => '지금 업데이트';

  @override
  String get updateRecommendedTitle => '새 버전이 준비됐어요';

  @override
  String updateRecommendedMessage(String name) {
    return '스토어에 $name의 최신 버전이 있어요. 지금 업데이트하거나, 계속 이용하고 나중에 업데이트하세요.';
  }

  @override
  String appPausedTitle(String name) {
    return '$name 일시 중지됨';
  }

  @override
  String appPausedMessage(String name) {
    return '$name은(는) 운영자가 다시 열 수 있어요. 자세한 내용은 운영자에게 문의하거나 나중에 다시 시도해 주세요.';
  }

  @override
  String get trialEndedTitle => '무료 체험이 종료되었어요';

  @override
  String trialEndedMessage(String name) {
    return '$name의 운영자가 요금제를 선택하고 결제하면 바로 다시 사용할 수 있어요.';
  }

  @override
  String get trialEndedChoose => '요금제 선택';

  @override
  String contactOwner(String name) {
    return '$name에 문의';
  }

  @override
  String membersClosedTitle(String name) {
    return '$name은(는) 지금 신규 회원을 받지 않아요';
  }

  @override
  String membersClosedMessage(String name) {
    return '가입 문의는 $name에 해 주세요. 이미 계정이 있다면 전에 사용한 번호로 로그인하세요.';
  }

  @override
  String get connectionTitle => '연결할 수 없어요';

  @override
  String get done => '완료';

  @override
  String get close => '닫기';

  @override
  String get videoQualityAuto => '자동';

  @override
  String get errorTimeout => '연결 시간이 초과됐어요. 인터넷 연결을 확인하고 다시 시도해 주세요.';

  @override
  String get errorCancelled => '요청이 취소됐어요.';

  @override
  String get errorNetwork => '연결할 수 없어요. 인터넷 연결을 확인하고 다시 시도해 주세요.';

  @override
  String get error401 => '로그인이 만료됐어요. 다시 로그인해 주세요.';

  @override
  String get error403 => '접근 권한이 없어요.';

  @override
  String get error404 => '찾으시는 내용이 없어요.';

  @override
  String get error429 => '시도 횟수가 너무 많아요. 잠시 후 다시 시도해 주세요.';

  @override
  String get error503 => '지금은 앱을 이용할 수 없어요. 나중에 다시 시도해 주세요.';

  @override
  String get errorGeneric => '문제가 발생했어요. 다시 시도해 주세요.';

  @override
  String get errorInvalidResponse => '앱이 읽을 수 없는 응답을 받았어요.';

  @override
  String get errorPurchaseNotAllowed => '이 강좌는 아직 내 계정에서 이용할 수 없어요.';

  @override
  String get free => '무료';

  @override
  String get questionSingleChoice => '단일 선택';

  @override
  String get questionMultipleChoice => '복수 선택';

  @override
  String get questionTrueFalse => '참/거짓';

  @override
  String get questionShortAnswer => '단답형';

  @override
  String get questionOpenEnded => '서술형';

  @override
  String get questionFillInBlank => '빈칸 채우기';

  @override
  String get questionOrdering => '순서 맞추기';

  @override
  String get questionMatching => '짝 맞추기';

  @override
  String get questionImageAnswer => '이미지 답변';

  @override
  String get questionOther => '문제';

  @override
  String get attemptPassed => '합격';

  @override
  String get attemptFailed => '불합격';

  @override
  String get attemptPendingReview => '채점 대기 중';

  @override
  String countryName(String code) {
    String _temp0 = intl.Intl.selectLogic(code, {
      'AF': '아프가니스탄',
      'AL': '알바니아',
      'DZ': '알제리',
      'AR': '아르헨티나',
      'AU': '호주',
      'AT': '오스트리아',
      'AZ': '아제르바이잔',
      'BH': '바레인',
      'BD': '방글라데시',
      'BE': '벨기에',
      'BA': '보스니아 헤르체고비나',
      'BR': '브라질',
      'BG': '불가리아',
      'CA': '캐나다',
      'CN': '중국',
      'HR': '크로아티아',
      'CY': '키프로스',
      'CZ': '체코',
      'DK': '덴마크',
      'EG': '이집트',
      'FI': '핀란드',
      'FR': '프랑스',
      'GE': '조지아',
      'DE': '독일',
      'GR': '그리스',
      'HU': '헝가리',
      'IN': '인도',
      'ID': '인도네시아',
      'IR': '이란',
      'IQ': '이라크',
      'IE': '아일랜드',
      'IT': '이탈리아',
      'JP': '일본',
      'JO': '요르단',
      'KZ': '카자흐스탄',
      'KE': '케냐',
      'XK': '코소보',
      'KW': '쿠웨이트',
      'KG': '키르기스스탄',
      'LB': '레바논',
      'LY': '리비아',
      'MY': '말레이시아',
      'MX': '멕시코',
      'MA': '모로코',
      'NL': '네덜란드',
      'NZ': '뉴질랜드',
      'NG': '나이지리아',
      'MK': '북마케도니아',
      'NO': '노르웨이',
      'OM': '오만',
      'PK': '파키스탄',
      'PS': '팔레스타인',
      'PH': '필리핀',
      'PL': '폴란드',
      'PT': '포르투갈',
      'QA': '카타르',
      'RO': '루마니아',
      'RU': '러시아',
      'SA': '사우디아라비아',
      'RS': '세르비아',
      'SG': '싱가포르',
      'SO': '소말리아',
      'ZA': '남아프리카 공화국',
      'KR': '대한민국',
      'ES': '스페인',
      'SD': '수단',
      'SE': '스웨덴',
      'CH': '스위스',
      'SY': '시리아',
      'TN': '튀니지',
      'TR': '튀르키예',
      'TM': '투르크메니스탄',
      'UA': '우크라이나',
      'AE': '아랍에미리트',
      'GB': '영국',
      'US': '미국',
      'UZ': '우즈베키스탄',
      'YE': '예멘',
      'other': '$code',
    });
    return '$_temp0';
  }

  @override
  String get pageNotFound => '존재하지 않는 페이지예요';

  @override
  String get goHome => '홈으로 가기';

  @override
  String get profileSaved => '프로필이 저장됐어요';

  @override
  String get editProfile => '프로필 수정';

  @override
  String get save => '저장';

  @override
  String get fullName => '이름';

  @override
  String get enterName => '이름을 입력해 주세요.';

  @override
  String get emailOptional => '이메일(선택)';

  @override
  String get enterValidEmail => '올바른 이메일 주소를 입력해 주세요.';

  @override
  String get enterEmail => '이메일을 입력해 주세요.';

  @override
  String get enterCity => '도시를 입력해 주세요.';

  @override
  String get cityOptional => '도시(선택)';

  @override
  String get mobileNumber => '휴대폰 번호';

  @override
  String get mobileNumberLocked => '휴대폰 번호는 로그인에 사용되므로 여기에서 변경할 수 없어요.';

  @override
  String signOutDeviceTitle(String device) {
    return '$device에서 로그아웃할까요?';
  }

  @override
  String get signOutDeviceMessage => '해당 기기에서 다시 로그인하려면 인증번호가 필요해요.';

  @override
  String get signOut => '로그아웃';

  @override
  String signOutDevice(String device) {
    return '$device 로그아웃';
  }

  @override
  String get registeredDevices => '등록된 기기';

  @override
  String deviceLimit(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '이 계정으로 기기 $count대를 사용할 수 있어요.',
    );
    return '$_temp0';
  }

  @override
  String get deviceNoLimit => '이 계정은 원하는 만큼 여러 기기에서 사용할 수 있어요.';

  @override
  String devicesCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '기기 $count대',
    );
    return '$_temp0';
  }

  @override
  String thisDevice(String device) {
    return '$device (이 기기)';
  }

  @override
  String lastUsed(String date) {
    return '마지막 사용: $date';
  }

  @override
  String get myCertificates => '내 수료증';

  @override
  String get noCertificatesTitle => '아직 수료증이 없어요';

  @override
  String get noCertificatesMessage => '강좌를 완료하면 수료증을 받을 수 있어요.';

  @override
  String get noQuizResultsTitle => '아직 퀴즈 결과가 없어요';

  @override
  String get noQuizResultsMessage => '퀴즈 점수가 여기에 표시돼요.';

  @override
  String get quizResults => '퀴즈 결과';

  @override
  String get justNow => '방금';

  @override
  String minutesAgo(int minutes) {
    return '$minutes분 전';
  }

  @override
  String hoursAgo(int hours) {
    return '$hours시간 전';
  }

  @override
  String get yesterday => '어제';

  @override
  String daysAgo(int days) {
    return '$days일 전';
  }

  @override
  String get noNotificationsTitle => '아직 알림이 없어요';

  @override
  String get noNotificationsMessage => '새 강의, 공지, 질문 답변이 여기에 표시돼요.';

  @override
  String get noNotificationsMessageStore => '주문 소식, 혜택, 스토어의 새 소식이 여기에 표시돼요.';

  @override
  String get noNotificationsMessageFlowers =>
      '주문 및 배송 소식, 혜택, 스토어의 새 소식이 여기에 표시돼요.';

  @override
  String get noNotificationsMessageFood => '주문 소식, 혜택, 새 소식이 여기에 표시돼요.';

  @override
  String get noNotificationsMessageBookings => '예약 확인, 리마인더, 새 소식이 여기에 표시돼요.';

  @override
  String get noNotificationsMessageListings => '문의 답변, 새 매물, 새 소식이 여기에 표시돼요.';

  @override
  String get noNotificationsMessageNews => '속보와 새 기사가 여기에 표시돼요.';

  @override
  String get noNotificationsMessageEvents => '티켓 소식, 이벤트 리마인더, 새 소식이 여기에 표시돼요.';

  @override
  String get noNotificationsMessageDonations => '캠페인 소식과 새 소식이 여기에 표시돼요.';

  @override
  String get noNotificationsMessageDelivery => '배송 소식과 새 소식이 여기에 표시돼요.';

  @override
  String get noNotificationsMessageRides => '택시 이용 소식, 혜택, 새 소식이 여기에 표시돼요.';

  @override
  String get noNotificationsMessageTravel => '예약 및 여행 소식, 혜택, 새 소식이 여기에 표시돼요.';

  @override
  String get noNotificationsMessageSchool => '학교의 공지, 숙제, 성적, 메시지가 여기에 표시돼요.';

  @override
  String get notifications => '알림';

  @override
  String get unread => '읽지 않음';

  @override
  String get noOrdersTitle => '아직 주문이 없어요';

  @override
  String get noOrdersMessage => '구매 내역이 여기에 표시돼요.';

  @override
  String get myOrders => '내 주문';

  @override
  String orderNumber(String number) {
    return '주문 #$number';
  }

  @override
  String lineQuantity(String name, int quantity) {
    return '$name × $quantity';
  }

  @override
  String get logOutTitle => '로그아웃할까요?';

  @override
  String get logOutMessage => '다시 로그인하려면 인증번호가 필요해요.';

  @override
  String get logOut => '로그아웃';

  @override
  String get edit => '수정';

  @override
  String get giftStepFrom => '보내는 사람';

  @override
  String get giftStepFor => '받는 사람';

  @override
  String get giftStepWhen => '일시';

  @override
  String get giftStepMessage => '메시지';

  @override
  String get giftStepPay => '결제';

  @override
  String get giftCard => '카드';

  @override
  String get giftTo => '받는 분';

  @override
  String get giftFrom => '보내는 사람';

  @override
  String get giftSomeone => '마음을 전하는 누군가';

  @override
  String get giftArrives => '도착';

  @override
  String get shopping => '쇼핑';

  @override
  String get learning => '학습';

  @override
  String get wishlist => '찜 목록';

  @override
  String get accountAndApp => '계정 및 앱';

  @override
  String get settings => '설정';

  @override
  String get helpAndSupport => '도움말 및 지원';

  @override
  String get privacyPolicy => '개인정보처리방침';

  @override
  String get termsAndConditions => '이용약관';

  @override
  String get deleteAccountTitle => '계정을 삭제할까요?';

  @override
  String get deleteAccountMessage =>
      '계정, 학습 진도, 수강 내역이 삭제되고 모든 기기에서 로그아웃돼요. 되돌릴 수 없어요.';

  @override
  String get deleteAccountMessageApp =>
      '계정과 계정 정보가 삭제되고 모든 기기에서 로그아웃돼요. 되돌릴 수 없어요.';

  @override
  String get deleteAccount => '계정 삭제';

  @override
  String get accountDeleted => '계정이 삭제됐어요.';

  @override
  String get display => '화면';

  @override
  String get appearance => '테마';

  @override
  String get themeSystem => '시스템 설정';

  @override
  String get themeLight => '라이트';

  @override
  String get themeDark => '다크';

  @override
  String get video => '동영상';

  @override
  String get defaultQuality => '기본 화질';

  @override
  String get playbackSpeed => '재생 속도';

  @override
  String get autoplayNext => '다음 강의 자동 재생';

  @override
  String get newsAndOffers => '새 소식 및 혜택';

  @override
  String get notifyNewLessons => '내 강좌의 새 강의';

  @override
  String get notifyAnnouncements => '강사 공지';

  @override
  String get notifyDailyReminder => '매일 학습 리마인더';

  @override
  String get security => '보안';

  @override
  String devicesUsed(int used, int limit) {
    return '$used/$limit';
  }

  @override
  String version(String version) {
    return '버전 $version';
  }

  @override
  String get language => '언어';

  @override
  String get notNow => '나중에';

  @override
  String get welcome => '환영해요';

  @override
  String get signInIntro => '휴대폰 번호로 로그인하면 인증번호를 보내 드려요.';

  @override
  String chooseCountryCode(String code) {
    return '국가 번호 $code. 국가 번호 선택';
  }

  @override
  String get sendCode => '인증번호 받기';

  @override
  String get signInNewHere => '처음이신가요? 인증 후 이름을 입력하면 이 번호로 계정이 만들어져요.';

  @override
  String signInRegisteredOnly(String site) {
    return '$site에 등록한 휴대폰 번호를 사용해 주세요.';
  }

  @override
  String tooManyAttemptsSeconds(int seconds) {
    return '시도 횟수가 너무 많아요. $seconds초 후에 다시 시도해 주세요.';
  }

  @override
  String logoOf(String name) {
    return '$name 로고';
  }

  @override
  String legalAgreeBoth(String terms, String privacy) {
    return '계속하면 $terms 및 $privacy에 동의하는 것으로 간주돼요';
  }

  @override
  String legalAgreeOne(String document) {
    return '계속하면 $document에 동의하는 것으로 간주돼요';
  }

  @override
  String get searchCountry => '국가 또는 번호 검색';

  @override
  String useCode(String code) {
    return '$code 사용';
  }

  @override
  String get codeExpired => '인증번호가 만료됐어요. 새로 요청해 주세요.';

  @override
  String get noAccountForNumber => '이 번호로 등록된 계정이 없어요. 아카데미에 문의해 주세요.';

  @override
  String get noAccountForNumberApp => '이 번호로 등록된 계정이 없어요. 저희에게 문의해 주세요.';

  @override
  String get noAccountForNumberSchool => '이 번호로 등록된 계정이 없어요. 학교에 문의해 주세요.';

  @override
  String get newCodeSent => '새 인증번호를 보냈어요.';

  @override
  String get enterCode => '인증번호 입력';

  @override
  String codeSentTo(String number) {
    return '$number(으)로 인증번호를 보냈어요';
  }

  @override
  String get changeNumber => '번호 변경';

  @override
  String get signInWithPhone => '휴대폰';

  @override
  String get signInWithEmail => '이메일';

  @override
  String get signInMethodLabel => '로그인 방법';

  @override
  String get emailAddress => '이메일 주소';

  @override
  String get password => '비밀번호';

  @override
  String get forgotPassword => '비밀번호를 잊으셨나요?';

  @override
  String get signInIntroEmail => '이메일 주소로 로그인하면 인증번호를 보내 드려요.';

  @override
  String get signInIntroPassword => '계정의 이메일 주소와 비밀번호로 로그인하세요.';

  @override
  String get signInNewHereEmail => '처음이신가요? 인증 후 이름을 입력하면 이 이메일 주소로 계정이 만들어져요.';

  @override
  String signInPasswordAccountsOnly(String site) {
    return '$site 계정의 이메일 주소와 비밀번호를 사용해 주세요.';
  }

  @override
  String get changeEmail => '이메일 변경';

  @override
  String get noAccountForEmail => '이 이메일 주소로 등록된 계정이 없어요.';

  @override
  String get invalidEmail => '올바른 이메일 주소를 입력해 주세요.';

  @override
  String resendCodeIn(String time) {
    return '$time 후에 인증번호를 다시 요청할 수 있어요';
  }

  @override
  String get sending => '보내는 중…';

  @override
  String get sendNewCode => '인증번호 다시 받기';

  @override
  String get verifyAndSignIn => '인증하고 로그인';

  @override
  String codeFieldLabel(int length) {
    return '인증번호 $length자리';
  }

  @override
  String get createYourAccount => '계정 만들기';

  @override
  String signupIntro(String site) {
    return '번호가 인증됐어요. 이름을 알려 주시면 $site 가입이 끝나요.';
  }

  @override
  String get createAccount => '계정 만들기';

  @override
  String get loadingHome => '홈 불러오는 중';

  @override
  String get goodMorning => '좋은 아침이에요';

  @override
  String get goodAfternoon => '좋은 오후예요';

  @override
  String get goodEvening => '좋은 저녁이에요';

  @override
  String get continueLearning => '이어서 학습하기';

  @override
  String get categories => '카테고리';

  @override
  String get featuredCourses => '추천 강좌';

  @override
  String get latestCourses => '최신 강좌';

  @override
  String notificationsUnread(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '알림, 읽지 않음 $count개',
    );
    return '$_temp0';
  }

  @override
  String get announcement => '공지';

  @override
  String get searchForCourse => '강좌 검색';

  @override
  String get welcomeBack => '다시 만나 반가워요,';

  @override
  String get whatToLearn => '무엇을 배우고 싶으세요?';

  @override
  String get forYou => '맞춤 추천';

  @override
  String get newCourses => '신규';

  @override
  String get learn => '학습';

  @override
  String get searchCourses => '강좌 검색';

  @override
  String get newCoursesShowHere => '새 강좌가 여기에 표시돼요.';

  @override
  String get noCoursesYet => '아직 강좌가 없어요';

  @override
  String courseCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '강좌 $count개',
    );
    return '$_temp0';
  }

  @override
  String lessonCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '강의 $count개',
    );
    return '$_temp0';
  }

  @override
  String questionCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '문제 $count개',
    );
    return '$_temp0';
  }

  @override
  String answerCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '답변 $count개',
    );
    return '$_temp0';
  }

  @override
  String ratingCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '평가 $count개',
    );
    return '$_temp0';
  }

  @override
  String reviewCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '리뷰 $count개',
    );
    return '$_temp0';
  }

  @override
  String starCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '별 $count개',
    );
    return '$_temp0';
  }

  @override
  String get enrolled => '수강 중';

  @override
  String ratedOutOf5(String rating) {
    return '평점 5점 만점에 $rating점';
  }

  @override
  String continueCourseLabel(String title, int percent) {
    return '$title 이어서 학습, $percent% 완료';
  }

  @override
  String continueCourseNextLabel(String title, int percent, String next) {
    return '$title 이어서 학습, $percent% 완료, 다음: $next';
  }

  @override
  String lessonsDone(int done, int total) {
    return '강의 $total개 중 $done개 완료';
  }

  @override
  String get continueAction => '계속';

  @override
  String get sortPopular => '인기';

  @override
  String get sortAtoZ => '가나다순';

  @override
  String get allCourses => '전체 강좌';

  @override
  String get searchCoursesHint => '강좌 또는 강사 이름';

  @override
  String get filtersAndSorting => '필터 및 정렬';

  @override
  String get paid => '유료';

  @override
  String removeFilter(String name) {
    return '$name  ×';
  }

  @override
  String get noCoursesFound => '강좌가 없어요';

  @override
  String get noCoursesFoundFiltered => '다른 검색어를 입력하거나 필터를 지워 보세요.';

  @override
  String get noCoursesPublished => '강좌가 공개되면 여기에 표시돼요.';

  @override
  String get clearFilters => '필터 지우기';

  @override
  String get loadMoreFailed => '더 불러오지 못했어요. 다시 시도';

  @override
  String get loadingMoreCourses => '강좌 더 불러오는 중';

  @override
  String get sortByTitle => '정렬 기준';

  @override
  String get category => '카테고리';

  @override
  String get categoriesFailed => '카테고리를 불러오지 못했어요.';

  @override
  String get showCourses => '강좌 보기';

  @override
  String get enrollToOpen => '이 항목을 열려면 강좌를 수강 신청하세요.';

  @override
  String get assignmentsOnWebsite => '과제와 라이브 수업은 현재 웹사이트에서만 이용할 수 있어요.';

  @override
  String get enrolledMessage => '수강 신청이 완료됐어요. 즐겁게 배워 보세요!';

  @override
  String get checkout => '결제하기';

  @override
  String get checkoutFailed => '결제 화면을 열 수 없어요.';

  @override
  String get loadingCourse => '강좌 불러오는 중';

  @override
  String get overview => '개요';

  @override
  String get curriculum => '커리큘럼';

  @override
  String get reviews => '리뷰';

  @override
  String get questionsAndAnswers => 'Q&A';

  @override
  String get removeFromWishlist => '찜 목록에서 삭제';

  @override
  String get addToWishlist => '찜하기';

  @override
  String get certificate => '수료증';

  @override
  String get instructor => '강사';

  @override
  String get noDescription => '아직 설명이 없어요.';

  @override
  String get aboutInstructor => '강사 소개';

  @override
  String get courseLearn => '배우게 될 내용';

  @override
  String get courseRequirements => '수강 전 필요 사항';

  @override
  String get courseAudience => '이런 분께 추천해요';

  @override
  String get courseIncludes => '강좌 구성';

  @override
  String studentCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '수강생 $count명',
    );
    return '$_temp0';
  }

  @override
  String get curriculumEmpty => '커리큘럼이 여기에 표시될 예정이에요.';

  @override
  String get loadingCurriculum => '커리큘럼 불러오는 중';

  @override
  String get freePreviewLower => '무료 미리보기';

  @override
  String get lockedLower => '잠김';

  @override
  String get completedLower => '완료';

  @override
  String get freePreview => '무료 미리보기';

  @override
  String get enrollForFree => '무료 수강 신청';

  @override
  String get enrollNow => '지금 수강 신청';

  @override
  String get coursePrice => '수강료';

  @override
  String get askQuestion => '질문하기';

  @override
  String get askQuestionHint => '이 강좌에 대해 무엇이 궁금하세요?';

  @override
  String get sendQuestion => '질문 보내기';

  @override
  String get loadingQuestions => '질문 불러오는 중';

  @override
  String get noQuestionsTitle => '아직 질문이 없어요';

  @override
  String get noQuestionsMessage => '이 강좌에 대해 강사에게 무엇이든 물어보세요.';

  @override
  String get loadingEllipsis => '불러오는 중…';

  @override
  String get showMoreQuestions => '질문 더 보기';

  @override
  String get noAnswersYet => '아직 답변이 없어요';

  @override
  String get writeReply => '답글 작성';

  @override
  String get sendReply => '답글 보내기';

  @override
  String get answerNotification => '강사가 답변하면 알림을 보내 드려요.';

  @override
  String get loadingQuestion => '질문 불러오는 중';

  @override
  String get writeReview => '리뷰 작성';

  @override
  String get editReview => '내 리뷰 수정';

  @override
  String get reviewHint => '어떤 점이 좋았나요? 아쉬운 점은요? (선택)';

  @override
  String get postReview => '리뷰 등록';

  @override
  String get chooseRating => '별점을 1~5개 중에서 선택해 주세요.';

  @override
  String get reviewPending => '감사합니다! 아카데미에서 승인하면 리뷰가 표시돼요.';

  @override
  String get reviewThanks => '리뷰를 남겨 주셔서 감사해요!';

  @override
  String get loadingReviews => '리뷰 불러오는 중';

  @override
  String get noReviewsBeFirst => '아직 리뷰가 없어요. 첫 번째 리뷰를 남겨 보세요.';

  @override
  String get noReviews => '아직 리뷰가 없어요.';

  @override
  String get showMoreReviews => '리뷰 더 보기';

  @override
  String starsCount(int stars, int count) {
    return '별 $stars개: $count';
  }

  @override
  String get reviewAwaitingApproval => '아카데미의 승인을 기다리고 있어요.';

  @override
  String personYou(String name) {
    return '$name (나)';
  }

  @override
  String ratingOutOf5(String rating) {
    return '5점 만점에 $rating점';
  }

  @override
  String get inProgress => '학습 중';

  @override
  String get completed => '완료';

  @override
  String get noCoursesInProgress => '학습 중인 강좌가 없어요';

  @override
  String get noCompletedCourses => '아직 완료한 강좌가 없어요';

  @override
  String get noCoursesInProgressMessage => '수강 신청한 강좌가 여기에 표시돼요.';

  @override
  String get noCompletedCoursesMessage => '강좌를 끝내면 여기에 표시돼요.';

  @override
  String get browseCourses => '강좌 둘러보기';

  @override
  String courseProgressLabel(String title, int percent) {
    return '$title, $percent% 완료';
  }

  @override
  String courseProgressNextLabel(String title, int percent, String next) {
    return '$title, $percent% 완료, 다음: $next';
  }

  @override
  String nextItem(String title) {
    return '다음: $title';
  }

  @override
  String get wishlistEmptyTitle => '찜 목록이 비어 있어요';

  @override
  String get wishlistEmptyMessage => '상품의 하트를 누르면 여기에 담겨요.';

  @override
  String get courseComplete => '강좌를 완료했어요. 수고하셨어요!';

  @override
  String lessonComplete(int percent) {
    return '강의 완료 · 강좌의 $percent% 완료';
  }

  @override
  String get keepWatching => '계속 시청';

  @override
  String get watchMore => '동영상을 더 시청한 후 강의를 완료 처리해 주세요.';

  @override
  String watchAtLeast(int percent) {
    return '동영상을 $percent% 이상 시청해야 강의를 완료 처리할 수 있어요.';
  }

  @override
  String get ok => '확인';

  @override
  String get loadingLesson => '강의 불러오는 중';

  @override
  String get lessonLocked => '잠긴 강의예요';

  @override
  String get lessonLockedEnroll => '이 강의를 열려면 강좌를 수강 신청하세요.';

  @override
  String get lessonLockedSignIn => '로그인하고 강의를 열어 보세요.';

  @override
  String lessonPosition(int index, int total) {
    return '강의 $index/$total';
  }

  @override
  String get lesson => '강의';

  @override
  String get lessons => '강의';

  @override
  String get notes => '노트';

  @override
  String get attachments => '첨부파일';

  @override
  String get noAttachments => '이 강의에는 첨부파일이 없어요.';

  @override
  String get previousLesson => '이전 강의';

  @override
  String get signInToTrack => '로그인하고 진도 기록하기';

  @override
  String get markComplete => '완료 표시';

  @override
  String get nextLesson => '다음 강의';

  @override
  String get playingNow => '재생 중';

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
  String get videoFailed => '동영상을 재생할 수 없어요.';

  @override
  String get loadingVideo => '동영상 불러오는 중';

  @override
  String get screenRecording => '화면 녹화 중이에요. 계속 시청하려면 녹화를 중지하세요.';

  @override
  String get videoUnavailable => '이 동영상은 이용할 수 없어요.';

  @override
  String get pause => '일시정지';

  @override
  String get play => '재생';

  @override
  String get playAgain => '다시 재생';

  @override
  String positionOf(String position, String duration) {
    return '$duration 중 $position';
  }

  @override
  String playbackSpeedIs(String speed) {
    return '재생 속도 $speed';
  }

  @override
  String get exitFullScreen => '전체 화면 종료';

  @override
  String get fullScreen => '전체 화면';

  @override
  String get back10Seconds => '10초 뒤로';

  @override
  String get forward10Seconds => '10초 앞으로';

  @override
  String get captionsTurnOn => '자막 켜기';

  @override
  String get captionsTurnOff => '자막 끄기';

  @override
  String get videoQuality => '화질';

  @override
  String get loadingEmbed => '삽입된 콘텐츠 불러오는 중';

  @override
  String embedFrom(String host) {
    return '$host의 삽입 콘텐츠';
  }

  @override
  String get openFullScreen => '전체 화면으로 열기';

  @override
  String get interactive => '인터랙티브';

  @override
  String get embeddedContent => '삽입된 콘텐츠';

  @override
  String get opensFullScreen => '이 콘텐츠는 전체 화면으로 열려요.';

  @override
  String get open => '열기';

  @override
  String get rotateScreen => '화면 회전';

  @override
  String get code => '코드';

  @override
  String codeIn(String language) {
    return '$language 코드';
  }

  @override
  String get copyCode => '코드 복사';

  @override
  String get codeCopied => '코드가 복사됐어요';

  @override
  String get copy => '복사';

  @override
  String get answerTrue => '참';

  @override
  String get answerFalse => '거짓';

  @override
  String get submitQuizTitle => '퀴즈를 제출할까요?';

  @override
  String unansweredQuestions(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '아직 답하지 않은 문제가 $count개 있어요.',
    );
    return '$_temp0';
  }

  @override
  String get submit => '제출';

  @override
  String get timeUp => '시간이 끝났어요. 답안이 제출됐어요.';

  @override
  String get leaveQuizTitle => '퀴즈에서 나갈까요?';

  @override
  String get leaveQuizMessage => '답안이 제출되지 않아요.';

  @override
  String get leave => '나가기';

  @override
  String get closeQuiz => '퀴즈 닫기';

  @override
  String get loadingQuiz => '퀴즈 불러오는 중';

  @override
  String timeLeft(String time) {
    return '남은 시간 $time';
  }

  @override
  String get quizNoQuestions => '이 퀴즈에는 아직 문제가 없어요';

  @override
  String questionPosition(int index, int total) {
    return '문제 $index/$total';
  }

  @override
  String get previous => '이전';

  @override
  String get submitQuiz => '퀴즈 제출';

  @override
  String get nextQuestion => '다음 문제';

  @override
  String timeLimit(String duration) {
    return '제한 시간 $duration';
  }

  @override
  String passMark(int percent) {
    return '합격 기준 $percent%';
  }

  @override
  String get unlimitedAttempts => '응시 횟수 무제한';

  @override
  String attemptsUsed(int used, int allowed) {
    return '$allowed회 중 $used회 응시함';
  }

  @override
  String get lastResult => '지난 결과';

  @override
  String get startQuiz => '퀴즈 시작';

  @override
  String get startNewAttempt => '다시 응시하기';

  @override
  String get noAttemptsLeft => '이 퀴즈의 응시 횟수를 모두 사용했어요.';

  @override
  String get youPassed => '합격했어요';

  @override
  String get notPassedThisTime => '이번에는 불합격이에요';

  @override
  String get submittedForReview => '채점을 위해 제출됨';

  @override
  String yourScore(String score) {
    return '내 점수: $score%';
  }

  @override
  String passMarkColon(int percent) {
    return '합격 기준: $percent%';
  }

  @override
  String get instructorWillReview => '강사가 답안을 채점할 거예요.';

  @override
  String get backToCourse => '강좌로 돌아가기';

  @override
  String get questionNotSupported => '이 문제는 앱에서 표시할 수 없어요.';

  @override
  String get answerBelow => '아래에 답해 주세요. 다음으로 넘어가면 답안이 저장돼요.';

  @override
  String get chooseAll => '해당하는 것을 모두 선택하세요';

  @override
  String get chooseOne => '하나를 선택하세요';

  @override
  String get quiz => '퀴즈';

  @override
  String get noDeliveryDays => '지금은 선택할 수 있는 배송일이 없어요.';

  @override
  String get deliveryDate => '배송일';

  @override
  String get deliveryDateOptional => '배송일(선택)';

  @override
  String get emptyCartTitle => '장바구니를 비울까요?';

  @override
  String get emptyCartMessage => '장바구니의 모든 상품이 삭제돼요.';

  @override
  String get emptyCart => '장바구니 비우기';

  @override
  String get orderPlaced => '감사합니다! 주문이 접수됐어요.';

  @override
  String get shopClosedTitle => '지금은 영업 중이 아니에요';

  @override
  String get tryLater => '나중에 다시 시도해 주세요.';

  @override
  String get cartEmptyTitle => '장바구니가 비어 있어요';

  @override
  String get cartEmptyMessage => '담은 상품이 여기에 표시돼요.';

  @override
  String get startShopping => '쇼핑 시작하기';

  @override
  String get choose => '선택';

  @override
  String get giftMessage => '선물 메시지(선택)';

  @override
  String get giftMessageHint => '주문에 함께 넣어 드려요.';

  @override
  String get subtotal => '상품 금액';

  @override
  String get deliveryAndTaxes => '배송비와 세금은 결제 시 추가돼요.';

  @override
  String get fixCartItems => '계속하려면 위에 표시된 상품을 변경하거나 삭제해 주세요.';

  @override
  String get chooseDeliveryDate => '계속하려면 배송일을 선택해 주세요.';

  @override
  String removeItem(String name) {
    return '$name 삭제';
  }

  @override
  String get customerReviewsShowHere => '고객 리뷰가 여기에 표시돼요.';

  @override
  String get loadingProduct => '상품 불러오는 중';

  @override
  String get addedToCart => '장바구니에 담았어요';

  @override
  String get cartFull => '장바구니가 가득 찼어요.';

  @override
  String get viewCart => '장바구니 보기';

  @override
  String cartWithItems(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '장바구니, 상품 $count개',
    );
    return '$_temp0';
  }

  @override
  String get youMayAlsoLike => '이런 상품은 어때요';

  @override
  String get addToCart => '장바구니 담기';

  @override
  String chooseOptions(String options) {
    return '$options 선택';
  }

  @override
  String get notAvailableInOptions => '선택한 옵션으로는 구매할 수 없어요';

  @override
  String get outOfStock => '품절';

  @override
  String get notSoldInApp => '이 상품은 앱에서 판매하지 않아요.';

  @override
  String get orderingNotOpen => '앱 주문은 아직 준비 중이에요.';

  @override
  String get optionsLower => '옵션';

  @override
  String get listAnd => ' 및 ';

  @override
  String get productPhoto => '상품 사진';

  @override
  String productPhotoOf(int index, int total) {
    return '상품 사진 $index/$total';
  }

  @override
  String get quantity => '수량';

  @override
  String get sortBestSelling => '판매량순';

  @override
  String get sortTopRated => '평점 높은순';

  @override
  String get sortName => '이름순';

  @override
  String get searchProducts => '상품 검색';

  @override
  String get onSale => '할인 중';

  @override
  String get loadingProducts => '상품 불러오는 중';

  @override
  String get noProductsTitle => '상품이 없어요';

  @override
  String get noProductsMessage => '다른 검색어나 카테고리를 선택해 보세요.';

  @override
  String get loadingMoreProducts => '상품 더 불러오는 중';

  @override
  String get loadingShop => '스토어 불러오는 중';

  @override
  String get shopGettingReady => '스토어를 준비하고 있어요';

  @override
  String get newProductsSoon => '곧 새 상품이 여기에 표시돼요.';

  @override
  String get newArrivals => '신상품';

  @override
  String get bestSellers => '베스트셀러';

  @override
  String get offer => '특가';

  @override
  String wasPrice(String price) {
    return '정가 $price';
  }

  @override
  String get inStock => '재고 있음';

  @override
  String get onBackorder => '예약 주문 가능';

  @override
  String get onSaleLower => '할인 중';

  @override
  String get outOfStockLower => '품절';

  @override
  String get sale => '세일';

  @override
  String get fewer => '빼기';

  @override
  String quantityIs(int quantity) {
    return '수량 $quantity';
  }

  @override
  String get more => '더하기';

  @override
  String get loadingAppointments => '예약 불러오는 중';

  @override
  String get noUpcomingAppointments => '예정된 예약이 없어요';

  @override
  String get noUpcomingAppointmentsMessage => '시간을 예약하면 여기에 표시돼요.';

  @override
  String get bookAppointment => '예약하기';

  @override
  String get noPastAppointments => '지난 예약이 없어요';

  @override
  String get upcoming => '예정';

  @override
  String get past => '지난 내역';

  @override
  String get cancelAppointmentTitle => '예약을 취소할까요?';

  @override
  String get cancelAppointment => '예약 취소';

  @override
  String get appointmentCancelled => '예약이 취소됐어요.';

  @override
  String get appointment => '예약';

  @override
  String get loadingAppointment => '예약 불러오는 중';

  @override
  String get cancelling => '취소 중';

  @override
  String withStaff(String name) {
    return '담당: $name';
  }

  @override
  String withStaffLower(String name) {
    return '담당 $name';
  }

  @override
  String get contactToChange => '변경이나 취소는 저희에게 문의해 주세요.';

  @override
  String get tooLateToCancel => '앱에서 취소하기에는 너무 늦었어요. 변경하려면 문의해 주세요.';

  @override
  String cancelUpTo(String duration) {
    return '시작 $duration 전까지 취소할 수 있어요.';
  }

  @override
  String get gettingReady => '준비 중이에요';

  @override
  String get servicesSoon => '곧 예약 가능한 서비스가 여기에 표시돼요.';

  @override
  String get nextAppointment => '다음 예약';

  @override
  String get services => '서비스';

  @override
  String get ourTeam => '팀 소개';

  @override
  String get loadingService => '서비스 불러오는 중';

  @override
  String get appointmentBooked => '예약이 완료됐어요.';

  @override
  String get slotTaken => '방금 다른 분이 이 시간을 예약했어요. 다른 시간을 선택해 주세요.';

  @override
  String get withTitle => '담당자';

  @override
  String get chooseTime => '시간 선택';

  @override
  String get findingTimes => '예약 가능 시간 찾는 중';

  @override
  String bookSlot(String time) {
    return '$time 예약';
  }

  @override
  String dayAtTime(String day, String time) {
    return '$day $time';
  }

  @override
  String get noTimesThisWeek => '이번 주에는 예약 가능한 시간이 없어요';

  @override
  String get tryAnotherWeek => '다른 주를 선택하거나 담당자를 상관없음으로 해 보세요.';

  @override
  String get nextWeek => '다음 주';

  @override
  String get previousWeek => '이전 주';

  @override
  String get noTimesThisDay => '이 날은 예약 가능한 시간이 없어요.';

  @override
  String timesIn(String zone) {
    return '시간은 $zone 기준이에요.';
  }

  @override
  String get anyone => '상관없음';

  @override
  String freeTimeCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '예약 가능 시간 $count개',
    );
    return '$_temp0';
  }

  @override
  String get noFreeTimes => '예약 가능 시간 없음';

  @override
  String get confirmYourBooking => '예약 확인';

  @override
  String get anyoneAvailable => '가능한 담당자 누구나';

  @override
  String get noteForBusiness => '업체에 남길 메모(선택)';

  @override
  String get confirmBooking => '예약 확정';

  @override
  String get loadingServices => '서비스 불러오는 중';

  @override
  String get noServicesYet => '아직 서비스가 없어요';

  @override
  String get noMatches => '검색 결과 없음';

  @override
  String get servicesShowHere => '예약 가능한 서비스가 여기에 표시돼요.';

  @override
  String get tryAnotherWord => '다른 검색어를 입력해 보세요.';

  @override
  String get searchServices => '서비스 검색';

  @override
  String get previewTitle => '앱 미리보기';

  @override
  String get previewInstalledAppOnly => '설치한 앱에서 이용 가능';

  @override
  String get previewWebPageNote => '삽입 동영상, 결제 페이지 같은 웹 페이지는 설치한 앱에서 열려요.';

  @override
  String get previewOpenInNewTab => '새 탭에서 열기';

  @override
  String get previewCheckoutNote => '결제는 설치한 앱에서 작동해요. 미리보기에서는 결제되지 않아요.';

  @override
  String get previewSignInNote =>
      '미리보기예요. 앱의 스토어 심사용 번호와 코드로 로그인하세요. 미리보기에서는 인증번호를 보내지 않아요.';

  @override
  String get previewSignInUnavailable =>
      '로그인은 설치한 앱에서 작동해요. 미리보기에서는 아직 앱 서버를 통해 로그인할 수 없어요.';

  @override
  String get previewNoLink => 'Yallapp 대시보드에서 미리보기를 열어 주세요.';

  @override
  String get previewExpired => '미리보기 링크가 만료됐어요. Yallapp 대시보드에서 다시 열어 주세요.';

  @override
  String get previewInvalid =>
      '유효하지 않은 미리보기 링크예요. Yallapp 대시보드에서 미리보기를 열어 주세요.';

  @override
  String get previewUnreachable => '미리보기를 불러오지 못했어요. 연결을 확인하고 다시 시도해 주세요.';

  @override
  String get previewNoContent =>
      '설정의 ‘웹사이트’ 단계에서 앱 콘텐츠를 가져올 곳을 선택한 다음 미리보기를 새로고침하세요.';

  @override
  String get previewNoPlugin =>
      'WordPress 사이트에 Yallapp 플러그인을 설치하고 플러그인(WordPress 메뉴의 Yallapp)에서 라이선스 키를 활성화한 다음 미리보기를 새로고침하세요.';

  @override
  String get previewBeingSetUp =>
      '저희 팀이 WordPress 사이트를 설정하고 있어요. 준비가 끝나면 미리보기에 앱 콘텐츠가 표시돼요.';

  @override
  String previewApiBlocked(String origin) {
    return '미리보기가 앱 콘텐츠에 연결하지 못했어요. 사이트나 API에서 다른 주소의 요청을 차단한다면 $origin을(를) 허용해 주세요. Yallapp 문서의 ‘Connect your own API’ 가이드에서 방법을 확인할 수 있어요.';
  }

  @override
  String get wordingBusiness => '업체';

  @override
  String get wordingCustomer => '고객';

  @override
  String get wordingClinic => '병원';

  @override
  String get wordingPatient => '환자';

  @override
  String get clinicDoctor => '의사';

  @override
  String get clinicOurDoctors => '의료진';

  @override
  String get clinicVisits => '진료';

  @override
  String get clinicVisit => '진료';

  @override
  String get clinicBookVisit => '진료 예약';

  @override
  String get clinicNextVisit => '다음 진료';

  @override
  String get clinicNoUpcomingVisits => '예정된 진료가 없어요';

  @override
  String get clinicNoUpcomingVisitsMessage => '진료를 예약하면 여기에 표시돼요.';

  @override
  String get clinicNoPastVisits => '지난 진료가 없어요';

  @override
  String get clinicLoadingVisits => '진료 내역 불러오는 중';

  @override
  String get clinicLoadingVisit => '진료 정보 불러오는 중';

  @override
  String get clinicCancelVisit => '진료 예약 취소';

  @override
  String get clinicCancelVisitTitle => '진료 예약을 취소할까요?';

  @override
  String get clinicVisitCancelled => '진료 예약이 취소됐어요.';

  @override
  String get clinicVisitBooked => '진료 예약이 완료됐어요.';

  @override
  String get clinicAnyDoctor => '의사 상관없음';

  @override
  String get clinicAnyDoctorAvailable => '진료 가능한 의사 누구나';

  @override
  String get clinicNoteForClinic => '병원에 남길 메모(선택)';

  @override
  String get clinicConfirmVisit => '진료 예약 확인';

  @override
  String get intakeTitle => '몇 가지 질문';

  @override
  String intakeIntro(String business) {
    return '예약 전에 답해 주세요. 답변은 본인과 $business만 볼 수 있어요.';
  }

  @override
  String get intakeOptional => '선택 사항';

  @override
  String get intakeRequired => '답변해 주세요.';

  @override
  String get intakeChooseOne => '하나를 선택해 주세요.';

  @override
  String intakeTooLong(int max) {
    return '$max자 이내로 입력해 주세요.';
  }

  @override
  String get intakeChooseDate => '날짜 선택';

  @override
  String get yourAnswers => '내 답변';

  @override
  String answersPrivate(String business) {
    return '답변은 본인과 $business만 볼 수 있어요.';
  }

  @override
  String get staffSpecialties => '전문 분야';

  @override
  String get staffLanguages => '사용 언어';

  @override
  String staffAbout(String name) {
    return '$name 소개';
  }

  @override
  String get staffViewProfile => '프로필 보기';

  @override
  String get tabLatest => '최신';

  @override
  String get tabSaved => '저장됨';

  @override
  String get newsTopStories => '주요 뉴스';

  @override
  String get newsLatest => '최신';

  @override
  String get newsAll => '전체';

  @override
  String get newsSearchHint => '기사 검색';

  @override
  String get loadingArticles => '기사 불러오는 중';

  @override
  String get noArticlesTitle => '아직 기사가 없어요';

  @override
  String get noArticlesMessage => '새 기사가 여기에 표시돼요.';

  @override
  String get noArticlesFoundTitle => '기사를 찾을 수 없어요';

  @override
  String get noArticlesFoundMessage => '다른 검색어나 섹션을 선택해 보세요.';

  @override
  String get noSavedTitle => '저장한 기사가 없어요';

  @override
  String get noSavedMessage => '기사의 북마크를 누르면 여기에 저장되어 인터넷 연결 없이도 나중에 읽을 수 있어요.';

  @override
  String get browseArticles => '기사 둘러보기';

  @override
  String get articleSave => '기사 저장';

  @override
  String get articleUnsave => '저장 목록에서 삭제';

  @override
  String get articleSavedMessage => '저장했어요. ‘저장됨’에서 확인하세요.';

  @override
  String get articleShare => '공유';

  @override
  String articleBy(String author) {
    return '$author 작성';
  }

  @override
  String get articleOpenOnSite => '웹사이트에서 읽기';

  @override
  String get linkBlocked => '이 링크는 앱 밖에서 열리므로 차단됐어요.';

  @override
  String get notifyBreakingNews => '속보';

  @override
  String get wordingRestaurant => '식당';

  @override
  String get menuTitle => '메뉴';

  @override
  String get menuSearch => '메뉴 검색';

  @override
  String get menuBrowse => '메뉴 보기';

  @override
  String get menuEmptyTitle => '아직 메뉴가 없어요';

  @override
  String get menuEmptyMessage => '곧 메뉴가 올라올 거예요.';

  @override
  String get menuLoading => '메뉴 불러오는 중';

  @override
  String get menuMore => '더하기';

  @override
  String get optionsRequired => '필수';

  @override
  String get optionsOptional => '선택 사항';

  @override
  String get optionsChooseOne => '1개 선택';

  @override
  String optionsChooseUpTo(int count) {
    return '최대 $count개 선택';
  }

  @override
  String optionsChooseAtLeast(int count) {
    return '최소 $count개 선택';
  }

  @override
  String optionsAddToCart(String price) {
    return '장바구니 담기 · $price';
  }

  @override
  String optionsMissing(String group) {
    return '선택해 주세요: $group';
  }

  @override
  String get optionsPriceNote => '최종 금액은 장바구니에서 확인돼요.';

  @override
  String get fulfilmentHow => '픽업 또는 배달';

  @override
  String get fulfilmentPickup => '픽업';

  @override
  String get fulfilmentDelivery => '배달';

  @override
  String fulfilmentPickupAt(String address) {
    return '$address에서 픽업';
  }

  @override
  String get deliveryAddress => '배달 주소';

  @override
  String get deliveryAddressHint => '도로명, 건물, 호수';

  @override
  String get deliveryDistrict => '지역';

  @override
  String get deliveryNotes => '배달 기사에게 남길 메모(선택)';

  @override
  String get deliveryFee => '배달비';

  @override
  String deliveryMinimum(String amount) {
    return '배달 최소 주문 금액은 $amount이에요.';
  }

  @override
  String get deliveryEnterAddress => '배달 주소를 입력해 주세요.';

  @override
  String get orderTimeTitle => '일시';

  @override
  String get orderAsap => '최대한 빨리';

  @override
  String orderReadyIn(int minutes) {
    return '약 $minutes분 후 준비 완료';
  }

  @override
  String get orderLater => '예약 주문';

  @override
  String get orderChooseTime => '시간 선택';

  @override
  String orderToday(String time) {
    return '오늘 $time';
  }

  @override
  String orderTomorrow(String time) {
    return '내일 $time';
  }

  @override
  String closedNowOpensAt(String time) {
    return '영업 종료 — $time에 열어요';
  }

  @override
  String get closedNow => '지금은 영업 종료';

  @override
  String get closedOrderLater => '나중 시간으로 주문할 수 있어요.';

  @override
  String get closedComeBack => '영업 시간에 주문해 주세요.';

  @override
  String get fulfilmentReceived => '접수됨';

  @override
  String get fulfilmentPreparing => '준비 중';

  @override
  String get fulfilmentReady => '준비 완료';

  @override
  String get fulfilmentReadyPickup => '픽업 준비 완료';

  @override
  String get fulfilmentOutForDelivery => '배달 중';

  @override
  String get fulfilmentCompleted => '완료';

  @override
  String get fulfilmentCancelled => '취소됨';

  @override
  String get orderCancelledMessage => '취소된 주문이에요. 궁금한 점은 문의해 주세요.';

  @override
  String get orderPickupAsap => '픽업, 최대한 빨리';

  @override
  String get orderDeliveryAsap => '배달, 최대한 빨리';

  @override
  String orderPickupAt(String time) {
    return '$time 픽업';
  }

  @override
  String orderDeliveryAt(String time) {
    return '$time 배달';
  }

  @override
  String get orderUpdatesNote => '단계마다 알림을 보내 드릴게요.';

  @override
  String get orderYourOrder => '주문 내역';

  @override
  String get orderTotal => '합계';

  @override
  String get loadingOrder => '주문 불러오는 중';

  @override
  String get wordingGym => '헬스장';

  @override
  String get wordingMember => '회원';

  @override
  String get fitnessCoach => '코치';

  @override
  String get fitnessOurCoaches => '코치진';

  @override
  String get fitnessAnyCoach => '코치 상관없음';

  @override
  String get fitnessAnyCoachAvailable => '가능한 코치 누구나';

  @override
  String get classesTitle => '수업';

  @override
  String get classesLoading => '수업 불러오는 중';

  @override
  String get classesNone => '이 날은 수업이 없어요';

  @override
  String get classesNoneMessage => '다른 날짜를 선택해 수업을 확인하세요.';

  @override
  String get classesNextClass => '다음 수업 보기';

  @override
  String get classesNoTimetable => '아직 수업이 없어요';

  @override
  String classesNoTimetableMessage(String business) {
    return '$business에서 아직 앱에 수업을 등록하지 않았어요.';
  }

  @override
  String classSpotsLeft(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count자리 남음',
    );
    return '$_temp0';
  }

  @override
  String get classFull => '마감';

  @override
  String get classCancelledLabel => '취소됨';

  @override
  String get classBookedLabel => '예약됨';

  @override
  String get classBook => '예약';

  @override
  String get classCancel => '취소';

  @override
  String classBookName(String name) {
    return '$name 예약';
  }

  @override
  String classCancelName(String name) {
    return '$name 예약 취소';
  }

  @override
  String get classCancelTitle => '자리를 취소할까요?';

  @override
  String classCancelMessage(String name, String when) {
    return '$when $name 수업이에요. 취소하면 다른 분이 이 자리를 예약할 수 있어요.';
  }

  @override
  String get classKeepSpot => '자리 유지';

  @override
  String classBooked(String name) {
    return '$name 예약이 완료됐어요.';
  }

  @override
  String get classSpotCancelled => '자리가 취소됐어요.';

  @override
  String classWith(String name) {
    return '담당 $name';
  }

  @override
  String get classSignInToBook => '로그인하고 자리를 예약하세요.';

  @override
  String get membershipTitle => '멤버십';

  @override
  String get membershipLoading => '멤버십 불러오는 중';

  @override
  String get membershipMine => '내 멤버십';

  @override
  String get membershipNone => '아직 멤버십이 없어요';

  @override
  String get membershipNoneMessage => '수업을 예약하려면 요금제를 선택하세요.';

  @override
  String get membershipSignIn => '로그인하고 멤버십을 확인하거나 요금제를 구매하세요.';

  @override
  String get membershipUnlimited => '무제한 수업';

  @override
  String membershipClassesLeft(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '수업 $count회 남음',
    );
    return '$_temp0';
  }

  @override
  String membershipClasses(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '수업 $count회',
    );
    return '$_temp0';
  }

  @override
  String membershipUntil(String date) {
    return '$date까지';
  }

  @override
  String get membershipNoEnd => '종료일 없음';

  @override
  String get membershipEnded => '종료됨';

  @override
  String get membershipCancelled => '취소됨';

  @override
  String get membershipActive => '이용 중';

  @override
  String get membershipPlans => '요금제';

  @override
  String get membershipNoPlans => '지금은 앱에서 요금제를 판매하지 않아요. 방문 시 문의해 주세요.';

  @override
  String get membershipBuy => '구매';

  @override
  String membershipBuyName(String name) {
    return '$name 구매';
  }

  @override
  String get membershipPerMonth => '매월';

  @override
  String get membershipPerQuarter => '3개월마다';

  @override
  String get membershipPerYear => '매년';

  @override
  String get membershipPack => '횟수권';

  @override
  String get membershipBought => '멤버십이 활성화됐어요.';

  @override
  String get membershipSeePlans => '요금제 보기';

  @override
  String get classGiveBack => '내 자리 취소';

  @override
  String get tabEvents => '이벤트';

  @override
  String get tabTickets => '내 티켓';

  @override
  String get eventsSearchHint => '이벤트 검색';

  @override
  String get eventsAll => '전체';

  @override
  String get eventsListView => '목록';

  @override
  String get eventsCalendarView => '캘린더';

  @override
  String get loadingEvents => '이벤트 불러오는 중';

  @override
  String get noEventsTitle => '아직 예정된 일정이 없어요';

  @override
  String get noEventsMessage => '새 이벤트가 여기에 표시돼요.';

  @override
  String get noEventsFoundTitle => '이벤트가 없어요';

  @override
  String get noEventsFoundMessage => '다른 검색어나 카테고리를 선택해 보세요.';

  @override
  String get noEventsOnDay => '이 날은 일정이 없어요.';

  @override
  String get eventsPreviousMonth => '이전 달';

  @override
  String get eventsNextMonth => '다음 달';

  @override
  String eventsOnDay(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '이벤트 $count개',
    );
    return '$_temp0';
  }

  @override
  String get eventOnline => '온라인';

  @override
  String get eventSoldOut => '매진';

  @override
  String get eventCancelledBadge => '취소됨';

  @override
  String get eventEndedBadge => '종료됨';

  @override
  String eventSpotsLeft(int count) {
    return '$count장 남음';
  }

  @override
  String get eventCancelledMessage => '취소된 이벤트예요.';

  @override
  String get eventEndedMessage => '종료된 이벤트예요.';

  @override
  String get eventAddToCalendar => '캘린더에 추가';

  @override
  String get eventShare => '공유';

  @override
  String get eventJoinOnline => '온라인 참여';

  @override
  String get eventOnlineNote => '참여 링크는 티켓에 있어요.';

  @override
  String eventOrganiser(String name) {
    return '주최: $name';
  }

  @override
  String get eventTicketsTitle => '티켓';

  @override
  String get eventNoTickets => '아직 티켓이 오픈되지 않았어요.';

  @override
  String get eventGetTickets => '티켓 받기';

  @override
  String get eventBuyTickets => '티켓 구매';

  @override
  String get eventSalesEnded => '판매 종료';

  @override
  String eventSalesEnd(String date) {
    return '$date 판매 종료';
  }

  @override
  String get eventNotInApp => '앱에서 판매하지 않음';

  @override
  String eventYourTickets(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '티켓 $count장이 있어요',
    );
    return '$_temp0';
  }

  @override
  String get eventSeeTickets => '내 티켓 보기';

  @override
  String get eventSeeEvent => '이벤트 보기';

  @override
  String get ticketsHowMany => '티켓 수량';

  @override
  String get ticketsNamesTitle => '티켓별 이름';

  @override
  String ticketNameLabel(int number) {
    return '티켓 $number';
  }

  @override
  String ticketsGetFree(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '무료 티켓 $count장 받기',
    );
    return '$_temp0';
  }

  @override
  String get ticketsContinueToPayment => '결제하러 가기';

  @override
  String get ticketsIssuedMessage => '완료됐어요. ‘내 티켓’에서 확인하세요.';

  @override
  String get ticketsPaidMessage => '결제가 완료됐어요. ‘내 티켓’에서 확인하세요.';

  @override
  String get ticketsSignInTitle => '티켓이 여기에 모여요';

  @override
  String get ticketsSignInMessage => '로그인하고 티켓을 확인한 뒤 입장 시 보여 주세요.';

  @override
  String get noTicketsTitle => '아직 티켓이 없어요';

  @override
  String get noTicketsMessage => '받은 티켓이 입장용 QR 코드와 함께 여기에 표시돼요.';

  @override
  String get browseEvents => '이벤트 둘러보기';

  @override
  String get ticketsOfflineNote => '오프라인 상태예요. 이 휴대폰에 저장된 티켓이에요.';

  @override
  String get ticketStatusValid => '사용 가능';

  @override
  String get ticketStatusUsed => '사용 완료';

  @override
  String get ticketStatusCancelled => '취소됨';

  @override
  String get ticketStatusRefunded => '환불됨';

  @override
  String refundedAmount(String amount) {
    return '$amount 환불됨';
  }

  @override
  String ticketUsedAt(String time) {
    return '$time 입장';
  }

  @override
  String get ticketShowAtDoor => '입장 시 이 코드를 보여 주세요';

  @override
  String get ticketCancel => '티켓 취소';

  @override
  String get ticketCancelTitle => '티켓을 취소할까요?';

  @override
  String get ticketCancelMessage => '내 자리가 다시 판매돼요. 되돌릴 수 없어요.';

  @override
  String get ticketCancelledMessage => '티켓이 취소됐어요.';

  @override
  String ticketQrLabel(String name) {
    return '$name 님 티켓의 QR 코드';
  }

  @override
  String get tabCampaigns => '캠페인';

  @override
  String get tabMyDonations => '내 기부';

  @override
  String get loadingCampaigns => '캠페인 불러오는 중';

  @override
  String get noCampaignsTitle => '아직 캠페인이 없어요';

  @override
  String get noCampaignsMessage => '캠페인이 여기에 표시돼요.';

  @override
  String campaignRaisedOf(String raised, String goal) {
    return '목표 $goal 중 $raised';
  }

  @override
  String campaignRaised(String raised) {
    return '$raised 모금';
  }

  @override
  String campaignDonors(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '기부자 $count명',
      zero: '아직 기부자가 없어요',
    );
    return '$_temp0';
  }

  @override
  String get campaignGoalReached => '목표 달성';

  @override
  String get campaignEnded => '종료';

  @override
  String campaignEndsOn(String date) {
    return '$date 종료';
  }

  @override
  String get donateTitle => '기부하기';

  @override
  String get donateChooseAmount => '금액 선택';

  @override
  String get donateOtherAmount => '직접 입력';

  @override
  String donateMinimum(String amount) {
    return '최소 기부 금액은 $amount이에요.';
  }

  @override
  String get donateAmountInvalid => '금액을 입력해 주세요. 예: 250';

  @override
  String get donateChooseOne => '금액 중 하나를 선택해 주세요.';

  @override
  String get donateOnce => '일시 기부';

  @override
  String get donateMonthly => '정기 기부(매월)';

  @override
  String get donateAnonymous => '익명으로 기부';

  @override
  String get donateAnonymousHint => '캠페인에 이름이 표시되지 않아요.';

  @override
  String get donateMessage => '메시지(선택)';

  @override
  String get donateMessageHint => '기부와 함께 보여 줄 짧은 메시지';

  @override
  String donateButton(String amount) {
    return '$amount 기부하기';
  }

  @override
  String get donateOnWebsite => '웹사이트에서 기부';

  @override
  String get donateOnWebsiteNote =>
      '기부는 브라우저를 통해 웹사이트에서 진행돼요. 완료한 후 앱으로 돌아와 주세요.';

  @override
  String get donateClosed => '종료된 캠페인이에요. 후원해 주셔서 감사합니다.';

  @override
  String get donateThanks => '기부해 주셔서 감사합니다!';

  @override
  String get donateFailed => '기부 페이지를 열 수 없어요. 다시 시도해 주세요.';

  @override
  String get donateSignInHint => '먼저 로그인하면 기부 내역과 영수증이 앱에 보관돼요.';

  @override
  String get recentDonations => '최근 기부';

  @override
  String get anonymousDonor => '익명';

  @override
  String get loadingDonations => '기부 내역 불러오는 중';

  @override
  String get myDonationsSignInTitle => '내 기부 내역';

  @override
  String get myDonationsSignInMessage => '로그인하고 기부 내역과 영수증을 확인하세요.';

  @override
  String get noDonationsTitle => '아직 기부 내역이 없어요';

  @override
  String get noDonationsMessage => '로그인한 상태에서 한 기부가 영수증과 함께 여기에 표시돼요.';

  @override
  String get donationReceipt => '영수증';

  @override
  String get downloadReceipt => '영수증 다운로드';

  @override
  String get shipmentTitle => '배송';

  @override
  String shippedOnDate(String date) {
    return '$date 발송';
  }

  @override
  String trackingNumberLine(String number) {
    return '운송장 번호: $number';
  }

  @override
  String get copyTrackingNumber => '운송장 번호 복사';

  @override
  String get trackingNumberCopied => '운송장 번호를 복사했어요.';

  @override
  String get trackShipment => '배송 조회';

  @override
  String waybillLine(String waybill) {
    return '운송장: $waybill';
  }

  @override
  String get openWaybill => '운송장 열기';

  @override
  String get donationSeeCampaign => '캠페인 보기';

  @override
  String get notifyCampaignUpdates => '캠페인 소식';

  @override
  String get pageOpenNow => '지금 영업 중';

  @override
  String get pageClosedDay => '영업 종료';

  @override
  String get pageToday => '오늘';

  @override
  String get pageDirections => '길찾기';

  @override
  String get pageWebsite => '웹사이트';

  @override
  String get countdownDays => '일';

  @override
  String get countdownHours => '시간';

  @override
  String get countdownMinutes => '최소';

  @override
  String get countdownSeconds => '초';

  @override
  String get socialWhatsappChannel => 'WhatsApp 채널';

  @override
  String ratingOutOfFive(int count) {
    return '별 5개 중 $count개';
  }

  @override
  String slideOf(int index, int count) {
    return '슬라이드 $index/$count';
  }

  @override
  String get privacyGroup => '개인정보';

  @override
  String get shareUsageStatistics => '사용 통계 공유';

  @override
  String shareUsageNote(String app) {
    return '어떤 화면과 항목을 여는지 등 $app 앱의 이용 방식을 파악하는 데 도움이 돼요. 이름, 전화번호, 이메일 주소는 절대 전송되지 않아요.';
  }

  @override
  String get shareLink => '공유';

  @override
  String get sendCrashReports => '오류 보고 보내기';

  @override
  String get sendCrashReportsHint =>
      '문제가 생기면 앱이 발생한 상황, 앱 버전, 휴대폰 종류를 보내 문제를 고칠 수 있게 해요. 이름, 번호, 입력한 내용은 절대 보내지 않아요.';

  @override
  String get downloadNeedsInternetVideo =>
      '이 강의의 동영상은 동영상 사이트에서 재생되므로 인터넷이 필요해요. 오프라인용으로 저장할 수 없어요.';

  @override
  String get downloadNeedsInternetPage =>
      '이 강의는 웹 페이지를 보여 주므로 인터넷이 필요해요. 오프라인용으로 저장할 수 없어요.';

  @override
  String get downloadsOff => '이 앱에서는 강의를 오프라인용으로 저장할 수 없어요.';

  @override
  String get downloadNotAvailable => '이 강의는 오프라인용으로 저장할 수 없어요.';

  @override
  String get downloadFailed => '다운로드가 완료되지 않았어요. 다시 시도해 주세요.';

  @override
  String get downloadWaitsForConnection => '연결을 기다리는 중이에요.';

  @override
  String downloadsSkipped(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '강의 $count개는 동영상 사이트에서 재생되어 인터넷이 필요하므로 저장되지 않았어요.',
    );
    return '$_temp0';
  }

  @override
  String downloadsExpired(int days) {
    return '$days일 동안 앱이 수강 권한을 확인하지 못해 저장한 강의가 삭제됐어요. 인터넷에 연결한 후 다시 저장해 주세요.';
  }

  @override
  String get downloadsTurnedOff => '이 앱에서 강의 저장 기능이 중단되어 저장한 강의가 삭제됐어요.';

  @override
  String downloadsAccessEnded(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '수강 권한이 종료되어 저장한 강의 $count개가 삭제됐어요.',
    );
    return '$_temp0';
  }

  @override
  String get downloadsNotificationRunning => '오프라인용으로 저장 중';

  @override
  String get downloadsNotificationPaused => '다운로드 일시정지됨';

  @override
  String get downloadsNotificationDone => '오프라인용으로 저장됨';

  @override
  String get downloadsNotificationDoneBody => '이제 인터넷 없이도 강의를 볼 수 있어요.';

  @override
  String get downloadsNotificationFailed => '다운로드 실패';

  @override
  String get downloads => '다운로드';

  @override
  String get downloadLesson => '오프라인용으로 저장';

  @override
  String get downloadCourse => '강좌를 오프라인용으로 저장';

  @override
  String downloadSaving(int saved, int total) {
    return '오프라인용으로 저장 중 · $saved/$total';
  }

  @override
  String downloadSavingLesson(int percent) {
    return '오프라인용으로 저장 중 · $percent%';
  }

  @override
  String get downloadSaved => '오프라인용으로 저장됨';

  @override
  String downloadCourseSaved(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '강의 $count개 오프라인 저장됨',
    );
    return '$_temp0';
  }

  @override
  String get downloadQueued => '다운로드 대기 중';

  @override
  String get downloadPaused => '일시정지됨';

  @override
  String get downloadPause => '일시정지';

  @override
  String get downloadResume => '이어받기';

  @override
  String get downloadRetry => '다시 시도';

  @override
  String get downloadCancel => '다운로드 취소';

  @override
  String get downloadDelete => '이 휴대폰에서 삭제';

  @override
  String get downloadsDeleteAll => '모든 다운로드 삭제';

  @override
  String get downloadsDeleteAllConfirm =>
      '이 휴대폰에 저장한 강의를 모두 삭제할까요? 인터넷에 연결하면 다시 저장할 수 있어요.';

  @override
  String get downloadsDeleteCourseConfirm => '이 휴대폰에서 이 강좌의 저장한 강의를 삭제할까요?';

  @override
  String get delete => '삭제';

  @override
  String get downloadsStorage => '사용 중인 저장 공간';

  @override
  String get downloadsWifiOnly => 'Wi-Fi에서만 다운로드';

  @override
  String get downloadsWifiOnlyHint =>
      '모바일 데이터를 아낄 수 있어요. Wi-Fi에 연결될 때까지 다운로드를 기다려요.';

  @override
  String get downloadsEmptyTitle => '아직 다운로드한 항목이 없어요';

  @override
  String get downloadsEmptyMessage =>
      '강의나 강좌 전체를 저장하면 인터넷 없이 보고 읽을 수 있어요. 강좌나 강의에서 ‘오프라인용으로 저장’을 찾아보세요.';

  @override
  String downloadsNote(int days) {
    return '저장한 강의는 암호화되어 앱 안에만 보관되며, 갤러리나 파일에는 저장되지 않아요. 수강 권한이 끝나거나 $days일 동안 인터넷에 연결하지 않으면 삭제돼요.';
  }

  @override
  String downloadsKeptFor(int days) {
    String _temp0 = intl.Intl.pluralLogic(
      days,
      locale: localeName,
      other: '연결 없이 $days일 더 보관돼요',
    );
    return '$_temp0';
  }

  @override
  String get downloadsUnsupported => '다운로드는 휴대폰 앱에서 이용할 수 있어요.';

  @override
  String get downloadStarted => '오프라인용으로 저장 중이에요. 앱은 계속 사용할 수 있어요.';

  @override
  String downloadCourseStarted(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '강의 $count개를 오프라인용으로 저장하는 중이에요.',
      zero: '열 수 있는 강의가 모두 저장돼 있어요.',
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
  String get lessonCompleteOffline => '완료로 표시했어요. 인터넷에 다시 연결되면 전송돼요.';

  @override
  String get reviewCourse => '강좌 복습';

  @override
  String courseCompletedOn(String date) {
    return '$date 완료';
  }

  @override
  String get courseCompletedTitle => '강좌를 완료했어요';

  @override
  String get viewCertificate => '수료증 보기';

  @override
  String get startCourseAgain => '처음부터 다시 수강';

  @override
  String get startCourseAgainTitle => '처음부터 다시 수강할까요?';

  @override
  String get startCourseAgainMessage =>
      '완료한 강의와 동영상 시청 위치 등 이 강좌의 진도가 초기화돼요. 수강 상태는 유지되며 첫 강의부터 시작해요.';

  @override
  String get startCourseAgainConfirm => '다시 시작';

  @override
  String completedCourseLabel(String title) {
    return '$title, 완료';
  }

  @override
  String get screenProtected => '보호되는 콘텐츠예요. 화면을 녹화하거나 공유하는 동안에는 숨겨져요.';

  @override
  String get screenshotProtected => '보호되는 콘텐츠라 스크린샷을 찍을 수 없어요.';

  @override
  String get fileOpenFailed => '파일을 열 수 없어요.';

  @override
  String get fileInAppOnly => '이 파일은 여기에서 표시할 수 없어요';

  @override
  String get fileInAppOnlyMessage =>
      '강좌 파일은 PDF, 이미지, 텍스트를 보여 주는 앱 안에서만 열려요. 선생님께 PDF로 요청해 주세요.';

  @override
  String get fileInAppOnlyMessageApp =>
      '이 파일은 PDF, 이미지, 텍스트를 보여 주는 앱 안에서만 열려요. PDF로 요청해 주세요.';

  @override
  String pageOf(int page, int total) {
    return '$page/$total 페이지';
  }

  @override
  String get coursePasswordTitle => '비밀번호가 있는 강좌예요';

  @override
  String get coursePasswordWebsite =>
      '웹사이트에서 비밀번호를 입력하세요. 웹사이트에서 강좌에 참여하면 여기에서도 열려요.';

  @override
  String get coursePasswordInApp => '앱에서는 열 수 없어요.';

  @override
  String get courseOpenOnWebsite => '웹사이트에서 열기';

  @override
  String get membershipShowAtDoor => '입장 시 보여 주세요';

  @override
  String membershipQrLabel(String plan) {
    return '$plan 멤버십 QR 코드';
  }

  @override
  String get reviewReplyTitle => '아카데미의 답변';

  @override
  String get reviewHiddenNote => '아카데미에서 숨긴 내용이에요. 본인만 볼 수 있어요.';

  @override
  String get qnaHiddenNote => '아카데미에서 숨긴 내용이에요. 본인만 볼 수 있어요.';

  @override
  String get membershipFrozen => '일시정지됨';

  @override
  String membershipFrozenUntil(String date) {
    return '$date까지 일시정지';
  }

  @override
  String get membershipFrozenOpen => '해제할 때까지 일시정지';

  @override
  String membershipFreezesOn(String date) {
    return '$date부터 일시정지';
  }

  @override
  String get membershipFrozenAtDoor => '멤버십이 일시정지되어 해제될 때까지 이 코드로 입장할 수 없어요.';

  @override
  String get tabChat => '채팅';

  @override
  String get chatTitle => '채팅';

  @override
  String get chatLoading => '채팅 불러오는 중';

  @override
  String get chatEmptyTitle => '아직 채팅이 없어요';

  @override
  String get chatEmptyMessage => '채팅이 여기에 표시돼요.';

  @override
  String chatSignInTitle(String business) {
    return '$business와(과) 채팅';
  }

  @override
  String get chatSignInMessage => '로그인하고 메시지를 보내 답변을 받아 보세요.';

  @override
  String get chatStart => '메시지 보내기';

  @override
  String get chatCourseGroup => '강좌 그룹';

  @override
  String chatMemberCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '멤버 $count명',
    );
    return '$_temp0';
  }

  @override
  String get chatNoMessagesTitle => '인사를 건네 보세요';

  @override
  String get chatNoMessagesMessage => '주고받은 메시지가 여기에 표시돼요.';

  @override
  String get chatLoadingMessages => '메시지 불러오는 중';

  @override
  String get chatOlder => '이전 메시지 보기';

  @override
  String get chatAttach => '첨부';

  @override
  String get chatGallery => '사진 또는 동영상';

  @override
  String get chatTakePhoto => '사진 찍기';

  @override
  String get chatRecordVideo => '동영상 촬영';

  @override
  String get chatChooseFile => '파일';

  @override
  String get chatPhoto => '사진';

  @override
  String get chatVideo => '동영상';

  @override
  String get chatVoice => '음성 메시지';

  @override
  String get chatFile => '파일';

  @override
  String get chatRecord => '음성 메시지 녹음';

  @override
  String chatRecording(String time) {
    return '녹음 중 $time';
  }

  @override
  String get chatStopAndSend => '음성 메시지 보내기';

  @override
  String get chatMicDenied => '음성 메시지를 녹음하려면 휴대폰 설정에서 마이크를 허용해 주세요.';

  @override
  String get chatSending => '보내는 중';

  @override
  String chatUploading(int percent) {
    return '보내는 중 $percent%';
  }

  @override
  String get chatNotSent => '전송 실패. 눌러서 다시 시도하세요.';

  @override
  String get chatDeleted => '삭제된 메시지예요.';

  @override
  String get chatDeleteMessage => '메시지 삭제';

  @override
  String get chatDeleteConfirm => '모두에게서 이 메시지를 삭제할까요?';

  @override
  String get chatReport => '신고';

  @override
  String get chatReportTitle => '이 메시지를 신고하는 이유가 뭔가요?';

  @override
  String get chatReportSpam => '스팸';

  @override
  String get chatReportAbuse => '욕설 또는 괴롭힘';

  @override
  String get chatReportInappropriate => '부적절한 콘텐츠';

  @override
  String get chatReportOther => '기타';

  @override
  String chatReported(String business) {
    return '감사합니다. $business에서 확인할게요.';
  }

  @override
  String get chatMembers => '멤버';

  @override
  String get chatBlock => '차단';

  @override
  String get chatUnblock => '차단 해제';

  @override
  String chatBlockTitle(String name) {
    return '$name 님을 차단할까요?';
  }

  @override
  String chatBlockMessage(String name) {
    return '어떤 그룹에서도 $name 님의 메시지가 보이지 않아요. 상대방에게는 알리지 않아요.';
  }

  @override
  String get chatBlocked => '차단됨';

  @override
  String get chatCantSend => '이 채팅은 읽을 수만 있고 메시지는 보낼 수 없어요.';

  @override
  String get chatTooBig => '파일이 너무 커서 보낼 수 없어요.';

  @override
  String get chatStorageFull => '지금은 파일을 보낼 수 없어요. 텍스트는 보낼 수 있어요.';

  @override
  String get chatFileType =>
      '보낼 수 없는 파일 형식이에요. 사진, 동영상, PDF, Word, Excel, PowerPoint 또는 텍스트 파일을 보내 주세요.';

  @override
  String get chatUnavailable => '지금은 채팅을 이용할 수 없어요.';

  @override
  String get chatUploadRefused => '파일을 보내지 못했어요. 다시 시도해 주세요.';

  @override
  String get chatUploadExpired => '파일 전송 링크가 만료됐어요. 다시 시도해 주세요.';

  @override
  String get chatPlayVoice => '음성 메시지 재생';

  @override
  String get chatPauseVoice => '음성 메시지 일시정지';

  @override
  String chatOpenFile(String name) {
    return '$name 열기';
  }

  @override
  String chatMessageFrom(String name, String text) {
    return '$name: $text';
  }

  @override
  String get chatMore => '더하기';

  @override
  String chatBlockPerson(String name) {
    return '$name 차단';
  }

  @override
  String opensOn(String date) {
    return '$date 오픈';
  }

  @override
  String accessUntil(String date) {
    return '$date까지 이용 가능';
  }

  @override
  String get siteMemberships => '내 멤버십';

  @override
  String get siteMembershipsNoneTitle => '멤버십이 없어요';

  @override
  String get siteMembershipsNoneMessage => '웹사이트에서 가입한 멤버십과 구독이 여기에 표시돼요.';

  @override
  String get siteMembershipsManaged => '멤버십은 웹사이트에서 관리해요.';

  @override
  String get siteMembershipActive => '이용 중';

  @override
  String get siteMembershipOnHold => '보류 중';

  @override
  String get siteMembershipCancelled => '해지됨';

  @override
  String siteMembershipRenews(String date) {
    return '$date 갱신';
  }

  @override
  String siteMembershipEnds(String date) {
    return '$date 종료';
  }

  @override
  String siteMembershipCourses(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '강좌 $count개',
    );
    return '$_temp0';
  }

  @override
  String get courseMembershipTitle => '회원 전용';

  @override
  String courseMembershipPlans(String plans) {
    return '이 강좌는 웹사이트의 멤버십($plans)에 포함돼 있어요.';
  }

  @override
  String get courseMembershipAny => '이 강좌는 웹사이트의 멤버십에 포함돼 있어요.';

  @override
  String get courseMembershipWebsite => '웹사이트에서 멤버십 보기';

  @override
  String get couponHave => '쿠폰이 있나요?';

  @override
  String get couponCode => '쿠폰 코드';

  @override
  String get couponApply => '적용';

  @override
  String get couponRemove => '쿠폰 삭제';

  @override
  String couponApplied(String code) {
    return '$code 적용됨';
  }

  @override
  String couponAtCheckout(String code) {
    return '$code은(는) 결제 시 적용돼요.';
  }

  @override
  String couponNotApplied(String code) {
    return '$code은(는) 적용되지 않아요.';
  }

  @override
  String get cartDiscount => '할인';

  @override
  String get cartShipping => '배송비';

  @override
  String get cartTaxes => '세금';

  @override
  String get cartTotal => '합계';

  @override
  String get plusShippingAtCheckout => '결제 시 배송비와 세금이 추가돼요.';

  @override
  String get notifyOrderUpdates => '주문 알림';

  @override
  String get requestReturn => '반품하기';

  @override
  String get returnReasonTitle => '반품 사유가 뭔가요?';

  @override
  String get returnReasonDamaged => '파손된 상태로 도착했어요';

  @override
  String get returnReasonWrongItem => '다른 상품이 왔어요';

  @override
  String get returnReasonNotAsDescribed => '설명과 달라요';

  @override
  String get returnReasonNoLongerNeeded => '더 이상 필요 없어요';

  @override
  String get returnReasonOther => '기타 사유';

  @override
  String get returnNote => '스토어에 남길 메모(선택)';

  @override
  String get returnNoteRequired => '스토어에 사유를 알려 주세요';

  @override
  String get sendReturnRequest => '요청 보내기';

  @override
  String get returnRequested => '반품을 요청했어요. 스토어의 답변이 여기에 표시돼요.';

  @override
  String get returnStatusRequested => '반품 요청됨';

  @override
  String get returnStatusApproved => '반품 승인됨';

  @override
  String get returnStatusDeclined => '반품 거절됨';

  @override
  String returnShopReply(String reply) {
    return '스토어: $reply';
  }

  @override
  String get myPoints => '내 포인트';

  @override
  String pointsBalance(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count포인트',
    );
    return '$_temp0';
  }

  @override
  String pointsWorth(String value) {
    return '다음 주문에서 $value 할인 가능';
  }

  @override
  String pointsRule(String spend, String value) {
    return '상품 구매 금액 $spend당 1포인트가 적립돼요. 1포인트의 가치는 $value이에요.';
  }

  @override
  String cartPointsFrom(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count포인트부터 사용할 수 있어요.',
    );
    return '$_temp0';
  }

  @override
  String cartUsePoints(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count포인트 사용',
    );
    return '$_temp0';
  }

  @override
  String cartPointsWorth(String value) {
    return '이번 주문 $value 할인';
  }

  @override
  String get cartPointsDiscount => '포인트';

  @override
  String get pointsHistory => '내역';

  @override
  String get pointsReasonEarned => '적립';

  @override
  String get pointsReasonUsed => '사용';

  @override
  String get pointsReasonGivenBack => '반환';

  @override
  String get pointsReasonTakenBack => '회수';

  @override
  String get noPointsYet => '아직 포인트가 없어요. 주문이 완료되면 적립돼요.';

  @override
  String orderPointsUsed(int count, String amount) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count포인트 사용: −$amount',
    );
    return '$_temp0';
  }

  @override
  String orderPointsEarned(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count포인트 적립',
    );
    return '$_temp0';
  }

  @override
  String cartTaxIncluded(String amount, String tax) {
    return '$tax $amount 포함';
  }

  @override
  String payOutsideDue(String total, String date, String number) {
    return '아래 안내에 따라 $date까지 $total을(를) 결제하고, 결제 시 주문 번호 $number을(를) 알려 주세요. 결제가 확인되면 스토어에서 주문을 확정해요.';
  }

  @override
  String get pageFormSent => '보냈어요. 감사합니다.';

  @override
  String get pageFormSignIn => '로그인하고 보내기';

  @override
  String get pageFormRequired => '필수 입력 항목이에요';

  @override
  String get pageFormInvalidEmail => '올바른 이메일을 입력해 주세요';

  @override
  String get pageFormInvalidPhone => '올바른 전화번호를 입력해 주세요';

  @override
  String get pageFormInvalidNumber => '숫자를 입력해 주세요';

  @override
  String get pageFormChooseOne => '하나를 선택하세요';

  @override
  String storePricePerMonth(String price) {
    return '월 $price';
  }

  @override
  String storePricePerYear(String price) {
    return '연 $price';
  }

  @override
  String get storeSubscribe => '구독하기';

  @override
  String get storeMembershipSubscribe => '이 강좌를 열려면 멤버십을 구독하세요.';

  @override
  String storeSubscriptionTerms(String store) {
    return '구매를 확정하면 $store 계정으로 결제돼요. 구독은 해지할 때까지 매 주기 같은 가격으로 자동 갱신돼요. $store 계정 설정에서 관리하거나 해지할 수 있어요.';
  }

  @override
  String get storeManageSubscription => '구독 관리';

  @override
  String get storeRestorePurchases => '구매 복원';

  @override
  String get storePurchasesGroup => '구매';

  @override
  String get storeRestored => '구매 내역이 복원됐어요.';

  @override
  String get storeRestoredNone => '이 계정에는 복원할 구매 내역이 없어요.';

  @override
  String get storePending => '결제를 기다리는 중이에요. 결제가 완료되면 이용할 수 있어요.';

  @override
  String get storeMembershipActive => '멤버십이 활성화됐어요.';

  @override
  String get storeRetryLater => '구매는 완료됐지만 지금은 확인하지 못했어요. 자동으로 다시 시도할게요.';

  @override
  String get storeInvalidReceipt => '이 구매는 사용할 수 없어요. 결제가 됐다면 문의해 주세요.';

  @override
  String get storePurchaseInUse =>
      '이 구매는 이 앱의 다른 계정에 속해 있어요. 해당 계정으로 로그인해 이용하세요.';

  @override
  String get storePurchaseEnded => '이 구매는 만료됐거나 환불됐어요.';

  @override
  String get storePurchaseFailed => '구매가 완료되지 않았어요. 다시 시도해 주세요.';

  @override
  String get storeUnavailable => '지금은 이 기기에서 구매할 수 없어요.';

  @override
  String get headerSearch => '검색';

  @override
  String get tabSend => '보내기';

  @override
  String get tabShipments => '내 배송';

  @override
  String get tabCourier => '퀵배송';

  @override
  String get sendTitle => '택배 보내기';

  @override
  String get sendService => '서비스';

  @override
  String get sendPickup => '픽업';

  @override
  String get sendDropoff => '도착지';

  @override
  String get placeAddress => '주소';

  @override
  String get placeDetails => '건물, 층, 주변 랜드마크(선택)';

  @override
  String get placeUseMyLocation => '내 위치';

  @override
  String get placePasteLink => '지도 링크 붙여넣기';

  @override
  String get placeOnMap => '지도에서';

  @override
  String get placeLocated => '위치 설정됨';

  @override
  String get placeNotLocated => '아직 위치 없음(선택)';

  @override
  String get placeLocationNeeded =>
      '거리에 따라 요금이 정해지므로 내 위치, 지도 링크 또는 지도로 장소를 설정해 주세요.';

  @override
  String get placeRemoveLocation => '삭제';

  @override
  String get pasteLinkTitle => '지도 링크 붙여넣기';

  @override
  String get pasteLinkHint =>
      'Google Maps 또는 Apple Maps 링크, 또는 WhatsApp으로 공유받은 위치';

  @override
  String get pasteLinkUse => '이 장소 사용';

  @override
  String get pasteLinkFailed => '링크에서 장소를 찾지 못했어요.';

  @override
  String get locateOff => '휴대폰 설정에서 위치를 켜 주세요.';

  @override
  String get locateDenied => '휴대폰 설정에서 앱의 위치 사용을 허용해 주세요.';

  @override
  String get locateFailed => '현재 위치를 찾지 못했어요. 다시 시도하거나 지도에서 설정해 주세요.';

  @override
  String get mapPickTitle => '지도를 움직여 장소를 맞추세요';

  @override
  String get mapPickConfirm => '이 장소 사용';

  @override
  String get sendZone => '지역';

  @override
  String get sendRecipient => '받는 분';

  @override
  String get recipientName => '이름순';

  @override
  String get recipientPhone => '휴대폰 번호';

  @override
  String get sendParcelSection => '택배';

  @override
  String get parcelSmall => '소형';

  @override
  String get parcelMedium => '중형';

  @override
  String get parcelLarge => '대형';

  @override
  String get parcelDescription => '내용물(선택)';

  @override
  String get sendNotes => '배달 기사에게 남길 메모(선택)';

  @override
  String get sendPayment => '결제';

  @override
  String get payCash => '기사에게 현금 결제';

  @override
  String get payCard => '카드';

  @override
  String get sendPrice => '가격';

  @override
  String get sendPriceCalculating => '계산 중…';

  @override
  String get sendPriceMissing => '두 주소를 모두 입력하면 요금을 확인할 수 있어요.';

  @override
  String distanceKm(String km) {
    return '$km km';
  }

  @override
  String get sendButton => '택배 보내기';

  @override
  String get sendSignIn => '로그인하고 보내기';

  @override
  String get sendFillPlace => '픽업 주소와 도착지 주소를 입력해 주세요.';

  @override
  String get sendFillRecipient => '받는 분의 이름과 휴대폰 번호를 입력해 주세요.';

  @override
  String get sendSent => '접수됐어요. 기사가 출발하면 알려 드릴게요.';

  @override
  String get sendPaid => '결제가 완료됐어요. 택배가 배달 기사를 기다리고 있어요.';

  @override
  String get loadingShipments => '배송 불러오는 중';

  @override
  String get noShipmentsTitle => '아직 배송이 없어요';

  @override
  String get noShipmentsMessage => '보낸 택배가 진행 단계와 함께 여기에 표시돼요.';

  @override
  String get shipmentsSignInTitle => '내 배송';

  @override
  String get shipmentsSignInMessage => '로그인하고 택배를 보내고 조회하세요.';

  @override
  String shipmentHeading(String reference) {
    return '배송 $reference';
  }

  @override
  String get shipmentAwaitingPayment => '결제 대기 중';

  @override
  String get shipmentPending => '배달 기사 배정 대기 중';

  @override
  String get shipmentAssigned => '기사가 픽업하러 가는 중';

  @override
  String get shipmentPickedUp => '픽업 완료';

  @override
  String get shipmentOnTheWay => '이동 중';

  @override
  String get shipmentDelivered => '배송 완료';

  @override
  String get shipmentFailed => '배송 실패';

  @override
  String get shipmentCancelled => '취소됨';

  @override
  String get shipmentCourier => '퀵배송';

  @override
  String get callCourier => '전화';

  @override
  String get shipmentWaitingCourier => '택배를 맡을 배달 기사를 찾고 있어요.';

  @override
  String trackingCourierAt(String time) {
    return '기사 위치 · $time';
  }

  @override
  String get trackingOpenMap => '지도에서 열기';

  @override
  String get trackingNoPosition => '기사가 위치를 공유하면 현재 위치를 볼 수 있어요.';

  @override
  String get paymentPaid => '유료';

  @override
  String get paymentUnpaid => '미결제';

  @override
  String get payNow => '지금 결제';

  @override
  String get cancelShipment => '배송 취소';

  @override
  String get cancelShipmentConfirm => '배송을 취소할까요?';

  @override
  String get cancelShipmentYes => '취소하기';

  @override
  String get keepIt => '유지하기';

  @override
  String get shipmentCancelledToast => '취소됐어요.';

  @override
  String get shipmentStages => '진행 단계';

  @override
  String get directionsButton => '길찾기';

  @override
  String get courierTitle => '퀵배송';

  @override
  String get courierOnDuty => '근무 중';

  @override
  String get courierOffDutyHint => '근무 종료: 새 배달 요청을 받지 않아요.';

  @override
  String courierDeliveredToday(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '오늘 $count건 배송 완료',
      zero: '오늘 아직 배송 완료 없음',
    );
    return '$_temp0';
  }

  @override
  String get courierMyJobs => '내 배달';

  @override
  String get courierWaiting => '대기';

  @override
  String get courierDone => '완료';

  @override
  String get loadingJobs => '배달 건 불러오는 중';

  @override
  String get noJobsTitle => '배달 건이 없어요';

  @override
  String get noJobsMessage => '새 배달 건이 여기에 표시되고 알림이 와요.';

  @override
  String get noWaitingTitle => '대기 중인 배달 건이 없어요';

  @override
  String get noWaitingOffDuty => '대기 중인 배달 건을 보려면 근무를 시작하세요.';

  @override
  String get notCourierTitle => '배달 기사용';

  @override
  String get notCourierMessage =>
      '이 화면은 회사 소속 배달 기사 전용이에요. 회사에 번호 등록을 요청해 주세요.';

  @override
  String get customerView => '고객 화면';

  @override
  String get sharingLocation => '배송 중에 이 화면이 열려 있으면 고객이 내 위치를 볼 수 있어요.';

  @override
  String jobTitle(String reference) {
    return '배달 $reference';
  }

  @override
  String jobCollect(String amount) {
    return '$amount 수금';
  }

  @override
  String jobCollectBanner(String amount) {
    return '도착지에서 현금 $amount을(를) 받으세요.';
  }

  @override
  String get jobPaidByCard => '카드 결제 완료: 받을 금액이 없어요.';

  @override
  String get jobPhonesAfterTaking => '번호는 배달을 수락하면 표시돼요.';

  @override
  String callSender(String name) {
    return '$name 님에게 전화';
  }

  @override
  String callRecipient(String name) {
    return '$name 님에게 전화';
  }

  @override
  String get jobTake => '이 배달 수락';

  @override
  String get jobTaken => '배달이 배정됐어요. 픽업 장소로 가세요.';

  @override
  String get jobUpdated => '저장했어요. 고객에게 알렸어요.';

  @override
  String get deliveredDone => '배송 완료. 수고하셨어요.';

  @override
  String get stepPickedUp => '픽업했어요';

  @override
  String get stepOnTheWay => '가는 중';

  @override
  String get stepDelivered => '배송 완료';

  @override
  String get stepFailed => '배송하지 못함';

  @override
  String get stepReleased => '배달 반납';

  @override
  String get releaseConfirm => '이 배달을 반납할까요? 다른 기사가 맡게 돼요.';

  @override
  String get failReasonTitle => '왜 배송하지 못했나요?';

  @override
  String get failReasonHint => '예: 아무도 받지 않음';

  @override
  String get failReasonSend => '보내기';

  @override
  String get courierMode => '배달 기사 모드';

  @override
  String get tabRestaurants => '식당';

  @override
  String get tabFoodOrders => '내 주문';

  @override
  String get tabRestaurantDesk => '식당';

  @override
  String get restaurantMode => '식당 모드';

  @override
  String get restaurantsSearchHint => '식당·메뉴 검색';

  @override
  String get cuisineAll => '전체';

  @override
  String get loadingRestaurants => '식당 불러오는 중';

  @override
  String get noRestaurantsTitle => '아직 등록된 식당이 없어요';

  @override
  String get noRestaurantsMessage => '다른 검색어나 음식 종류를 선택하거나 나중에 다시 확인해 주세요.';

  @override
  String get restaurantClosed => '영업 종료';

  @override
  String restaurantOpensAt(String time) {
    return '$time 오픈';
  }

  @override
  String get restaurantBusy => '지금 주문 폭주';

  @override
  String get restaurantNoDelivery => '배달 불가 지역';

  @override
  String restaurantMinutes(int minutes) {
    return '$minutes분';
  }

  @override
  String restaurantMinOrder(String amount) {
    return '최소 $amount';
  }

  @override
  String restaurantFee(String amount) {
    return '배달비 $amount';
  }

  @override
  String get dishSoldOut => '품절';

  @override
  String get dishPopular => '인기';

  @override
  String get dishNote => '주방에 남길 메모(선택)';

  @override
  String get foodAdded => '장바구니에 담았어요.';

  @override
  String get cartReplaceTitle => '장바구니를 새로 시작할까요?';

  @override
  String cartReplaceMessage(String restaurant) {
    return '장바구니에 $restaurant의 메뉴가 있어요. 이 메뉴를 담으면 기존 메뉴가 삭제돼요.';
  }

  @override
  String get cartReplaceYes => '새 장바구니 시작';

  @override
  String foodViewCart(int count) {
    return '장바구니 보기 ($count)';
  }

  @override
  String get foodCartTitle => '주문 내역';

  @override
  String get foodCartEmptyTitle => '장바구니가 비어 있어요';

  @override
  String get foodCartEmptyMessage => '식당을 선택하고 메뉴를 담으세요.';

  @override
  String get foodDeliverTo => '배달 주소';

  @override
  String get foodSubtotal => '상품 금액';

  @override
  String get foodDeliveryFee => '배달';

  @override
  String get foodTotal => '합계';

  @override
  String get foodTotalMissing => '주소를 입력하면 총액이 표시돼요.';

  @override
  String get foodYourPhone => '배달 기사용 휴대폰 번호';

  @override
  String get foodPlaceOrder => '주문하기';

  @override
  String get foodSignInToOrder => '로그인하고 주문';

  @override
  String get foodFillAddress => '배달 주소를 입력해 주세요.';

  @override
  String get foodFillPhone => '배달 기사가 연락할 수 있도록 휴대폰 번호를 입력해 주세요.';

  @override
  String get foodOrderSent => '식당에 주문을 보냈어요.';

  @override
  String get foodOrderPaid => '결제 완료. 식당에 주문이 전달됐어요.';

  @override
  String foodEta(int minutes) {
    return '약 $minutes분';
  }

  @override
  String get foodAwaitingPayment => '결제 대기 중';

  @override
  String get foodPlaced => '식당에 전달됨';

  @override
  String get foodAccepted => '조리 중';

  @override
  String get foodReady => '배달 기사 대기 중';

  @override
  String get foodPickedUp => '픽업 완료';

  @override
  String get foodOnTheWay => '이동 중';

  @override
  String get foodDelivered => '배달 완료';

  @override
  String get foodRejected => '주문 거절';

  @override
  String get foodCancelled => '취소됨';

  @override
  String get foodFailed => '배송 실패';

  @override
  String foodOrderHeading(String reference) {
    return '주문 $reference';
  }

  @override
  String foodReadyAt(String time) {
    return '$time경 준비 완료';
  }

  @override
  String get rejectClosing => '식당 영업 마감 중';

  @override
  String get rejectTooBusy => '지금 너무 바빠요';

  @override
  String get rejectItemUnavailable => '품절된 메뉴가 있어요';

  @override
  String get rejectOther => '기타 사유';

  @override
  String get foodCancel => '주문 취소';

  @override
  String get foodCancelConfirm => '주문을 취소할까요?';

  @override
  String get foodCancelledToast => '주문이 취소됐어요.';

  @override
  String get foodCallRestaurant => '식당에 전화';

  @override
  String get foodRestaurant => '식당';

  @override
  String get foodDishes => '메뉴';

  @override
  String get foodWaitingRestaurant => '식당의 주문 수락을 기다리고 있어요.';

  @override
  String get foodRateTitle => '주문 평가하기';

  @override
  String get rateRestaurant => '식당';

  @override
  String get rateCourier => '배달 기사';

  @override
  String get rateComment => '더 남길 말이 있나요? (선택)';

  @override
  String get rateSend => '평가 보내기';

  @override
  String get rateThanks => '평가해 주셔서 감사해요.';

  @override
  String get ratePickStars => '식당 별점을 선택해 주세요.';

  @override
  String foodRated(int stars) {
    return '별 5개 중 $stars개를 주셨어요.';
  }

  @override
  String rateStar(int stars) {
    return '별 $stars개';
  }

  @override
  String get loadingFoodOrders => '주문 내역 불러오는 중';

  @override
  String get noFoodOrdersTitle => '아직 주문이 없어요';

  @override
  String get noFoodOrdersMessage => '음식 주문 내역이 여기에 표시돼요.';

  @override
  String get foodOrderFood => '음식 주문';

  @override
  String get foodOrdersSignInTitle => '로그인하고 주문 내역 확인';

  @override
  String get foodOrdersSignInMessage => '주문 내역과 배달 현황이 여기에 표시돼요.';

  @override
  String get deskNew => '신규';

  @override
  String get deskPreparing => '준비 중';

  @override
  String get deskDone => '완료';

  @override
  String get deskAccepting => '주문 접수 중';

  @override
  String deskPausedUntil(String time) {
    return '$time까지 일시 중지';
  }

  @override
  String get deskClosedHours => '영업시간 외';

  @override
  String deskToday(int count, String sales) {
    return '오늘: 주문 $count건 · $sales';
  }

  @override
  String get deskPause => '신규 주문 일시 중지';

  @override
  String get deskPauseFor => '신규 주문 중지 시간';

  @override
  String get deskOpenAgain => '주문 다시 받기';

  @override
  String get notRestaurantTitle => '제휴 식당용';

  @override
  String get notRestaurantMessage => '이 화면은 배달 제휴 식당 직원 전용이에요.';

  @override
  String get loadingRestaurantOrders => '주문 불러오는 중';

  @override
  String get noRestaurantOrdersTitle => '주문이 없어요';

  @override
  String get noRestaurantOrdersMessage => '새 주문이 들어오면 여기에 표시돼요.';

  @override
  String get deskAccept => '수락';

  @override
  String get deskAcceptTitle => '몇 분 후에 준비되나요?';

  @override
  String get deskAccepted => '수락했어요. 고객에게 알렸어요.';

  @override
  String get deskReject => '받을 수 없음';

  @override
  String get deskRejectTitle => '주문을 받을 수 없는 이유가 뭔가요?';

  @override
  String get deskRejectNote => '고객에게 남길 메모(선택)';

  @override
  String get deskRejected => '거절했어요. 고객에게 알렸어요.';

  @override
  String get deskMarkReady => '배달 기사 대기 중';

  @override
  String get deskMarkedReady => '준비 완료로 표시했어요.';

  @override
  String get deskCustomer => '고객';

  @override
  String get tabRide => '택시';

  @override
  String get tabMyRides => '내 이용 내역';

  @override
  String get tabDriver => '기사';

  @override
  String get rideWhereTo => '어디로 갈까요?';

  @override
  String get ridePickup => '출발지';

  @override
  String get rideDropoff => '도착지';

  @override
  String get rideMyLocation => '내 위치';

  @override
  String get rideWhen => '일시';

  @override
  String get rideNow => '지금';

  @override
  String get rideLater => '나중에';

  @override
  String rideScheduledFor(String time) {
    return '$time 탑승';
  }

  @override
  String get rideChooseCar => '차량 선택';

  @override
  String get rideSignInForFares => '로그인하고 요금을 확인하세요.';

  @override
  String get rideFillPlaces => '내 위치, 지도 링크 또는 지도로 출발지와 도착지를 설정하세요.';

  @override
  String rideTrip(String km, int minutes) {
    return '$km km · 약 $minutes분';
  }

  @override
  String get rideMeteredNote => '최종 요금은 미터기 기준이에요';

  @override
  String rideSeats(int seats) {
    String _temp0 = intl.Intl.pluralLogic(
      seats,
      locale: localeName,
      other: '$seats인승',
    );
    return '$_temp0';
  }

  @override
  String ridePickupIn(int minutes) {
    return '$minutes분 거리';
  }

  @override
  String get rideNoneNearby => '지금 주변에 차량이 없어요';

  @override
  String rideDiscount(String amount) {
    return '프로모션 코드: $amount 할인';
  }

  @override
  String ridePreviousFee(String amount) {
    return '지난번 취소한 호출 요금 $amount 포함';
  }

  @override
  String get ridePromoCode => '프로모션 코드(선택)';

  @override
  String get rideNotes => '기사에게 남길 메모';

  @override
  String get rideCardAfter => '이용이 끝나면 카드로 결제해요.';

  @override
  String get rideRequest => '택시 호출';

  @override
  String get rideBook => '호출하기';

  @override
  String get rideScheduled => '호출 완료';

  @override
  String get rideSearching => '기사를 찾는 중';

  @override
  String get rideAccepted => '기사가 오는 중';

  @override
  String get rideArrived => '기사가 도착했어요';

  @override
  String get rideInProgress => '이동 중';

  @override
  String get rideCompleted => '완료';

  @override
  String get rideCancelled => '취소됨';

  @override
  String get rideNoDriver => '기사를 찾지 못했어요';

  @override
  String get rideSearchingHint => '가까운 기사에게 요청하고 있어요.';

  @override
  String get rideArrivedHint => '기사가 출발지에서 기다리고 있어요.';

  @override
  String get rideNoDriverHint => '수락한 기사가 없어요. 몇 분 후 다시 시도해 주세요.';

  @override
  String get rideTryAgain => '다시 시도';

  @override
  String rideHeading(String reference) {
    return '이용 $reference';
  }

  @override
  String get ridePin => '내 코드';

  @override
  String get ridePinHint => '탑승할 때 기사에게 이 코드를 알려 주세요.';

  @override
  String get rideCall => '전화';

  @override
  String rideDriverSeen(String time) {
    return '$time 기준 기사 위치';
  }

  @override
  String get rideShare => '이동 경로 공유';

  @override
  String rideShareText(String url) {
    return '내 이동 경로를 확인해 주세요: $url';
  }

  @override
  String get rideSos => '긴급 상황';

  @override
  String get rideSosTitle => '긴급 전화';

  @override
  String rideSosMessage(String number) {
    return '$number에 전화할까요? 긴급 상황에만 사용하세요.';
  }

  @override
  String get rideSosCall => '지금 전화';

  @override
  String get rideCancel => '호출 취소';

  @override
  String get rideCancelConfirm => '취소하는 이유가 뭔가요?';

  @override
  String rideCancelFeeNote(String fee, int minutes) {
    return '기사 수락 후 $minutes분이 지나 취소하면 수수료 $fee이(가) 다음 이용 요금에 추가돼요.';
  }

  @override
  String get rideReasonChangedPlans => '일정이 바뀌었어요';

  @override
  String get rideReasonDriverLate => '기사가 너무 늦어요';

  @override
  String get rideReasonDriverAsked => '기사가 취소를 요청했어요';

  @override
  String get rideReasonWrongPlace => '출발지를 잘못 설정했어요';

  @override
  String get rideReasonOther => '기타';

  @override
  String get rideCancelledToast => '호출이 취소됐어요.';

  @override
  String rideCancelledFee(String fee) {
    return '호출이 취소됐어요. $fee이(가) 다음 이용 요금에 추가돼요.';
  }

  @override
  String get rideCancelledByYou => '직접 취소함';

  @override
  String get rideCancelledByCompany => '회사에서 취소함';

  @override
  String rideFeeCharged(String fee) {
    return '수수료: $fee';
  }

  @override
  String get rideFare => '요금';

  @override
  String get rideFareEstimate => '예상 요금';

  @override
  String get ridePaid => '결제 완료. 감사합니다.';

  @override
  String get rideRateTitle => '기사님은 어땠나요?';

  @override
  String rideRated(int stars) {
    return '기사에게 별 5개 중 $stars개를 주셨어요.';
  }

  @override
  String get myRidesSignInTitle => '로그인하고 이용 내역 확인';

  @override
  String get myRidesSignInMessage => '이용 내역과 영수증이 여기에 표시돼요.';

  @override
  String get loadingRides => '이용 내역 불러오는 중';

  @override
  String get noRidesTitle => '아직 이용 내역이 없어요';

  @override
  String get noRidesMessage => '어디로 가시나요?';

  @override
  String get driverTitle => '기사';

  @override
  String get riderView => '승객 화면';

  @override
  String get driverMode => '기사 모드';

  @override
  String get notDriverTitle => '기사용';

  @override
  String get notDriverMessage => '이 화면은 회사 소속 기사 전용이에요. 회사에 번호 등록을 요청해 주세요.';

  @override
  String get driverOnline => '온라인';

  @override
  String get driverOfflineHint => '호출을 받으려면 온라인으로 전환하세요.';

  @override
  String driverToday(int rides, String earned) {
    String _temp0 = intl.Intl.pluralLogic(
      rides,
      locale: localeName,
      other: '오늘 $rides건 운행 · $earned',
      zero: '오늘 아직 운행 없음',
    );
    return '$_temp0';
  }

  @override
  String get driverWaiting => '호출을 기다리는 중이에요. 이 화면을 켜 두세요. 온라인 상태에서는 위치가 공유돼요.';

  @override
  String get driverSharing => '온라인 상태에서 이 화면이 열려 있으면 회사와 승객에게 위치가 공유돼요.';

  @override
  String get driverOffer => '새 호출';

  @override
  String driverSecondsLeft(int seconds) {
    return '$seconds초';
  }

  @override
  String driverPickupKm(String km) {
    return '출발지까지 $km km';
  }

  @override
  String get driverAccept => '수락';

  @override
  String get driverDecline => '거절';

  @override
  String get driverOpenRide => '현재 운행 열기';

  @override
  String get driverCurrent => '현재';

  @override
  String get driverDone => '완료';

  @override
  String get driverEarnings => '수입';

  @override
  String get driverNoRides => '운행이 없어요';

  @override
  String get driverNoRidesMessage => '운행한 내역이 여기에 표시돼요.';

  @override
  String get earningsToday => '오늘';

  @override
  String get earningsWeek => '이번 주';

  @override
  String get earningsMonth => '이번 달';

  @override
  String get earningsRides => '운행';

  @override
  String get earningsFares => '요금';

  @override
  String get earningsCash => '현금 수령액';

  @override
  String get earningsCompany => '회사 몫';

  @override
  String get earningsEarned => '내 수입';

  @override
  String earningsRidesCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '운행 $count건',
    );
    return '$_temp0';
  }

  @override
  String get driverArrived => '도착했어요';

  @override
  String get driverStart => '운행 시작';

  @override
  String get driverEnd => '운행 종료';

  @override
  String driverWaitingSince(String time) {
    return '$time부터 대기 중';
  }

  @override
  String driverCollect(String amount) {
    return '현금 $amount을(를) 받으세요.';
  }

  @override
  String get driverCardRide => '승객이 앱에서 카드로 결제해요.';

  @override
  String get driverRider => '승객';

  @override
  String get driverPinTitle => '승객 코드';

  @override
  String get driverPinHint => '승객에게 앱의 4자리 코드를 확인하세요.';

  @override
  String get driverCancelTitle => '이 운행을 취소할까요?';

  @override
  String driverNoShowAfter(int minutes) {
    return '승객이 오지 않으면 도착 $minutes분 후 취소할 수 있어요. 그렇지 않으면 다른 기사에게 배정돼요.';
  }

  @override
  String get driverCancelNoShowHint => '승객 미탑승: 회사의 취소 수수료가 승객에게 청구돼요.';

  @override
  String get driverCantMakeIt => '갈 수 없어요';

  @override
  String get driverNoShow => '승객이 오지 않았어요';

  @override
  String get ridePayCash => '기사에게 현금 결제';

  @override
  String get teachersTitle => '선생님';

  @override
  String get teachersSearch => '선생님 또는 과목 검색';

  @override
  String get teachersEmpty => '아직 등록된 선생님이 없어요';

  @override
  String get teachersAllSubjects => '전체';

  @override
  String get teacherFeatured => '추천';

  @override
  String teacherCourseCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '강좌 $count개',
      zero: '아직 강좌 없음',
    );
    return '$_temp0';
  }

  @override
  String teacherStudentCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '수강생 $count명',
    );
    return '$_temp0';
  }

  @override
  String teacherFollowerCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '팔로워 $count명',
    );
    return '$_temp0';
  }

  @override
  String get teacherFollow => '팔로우';

  @override
  String get teacherFollowing => '팔로잉';

  @override
  String teacherFollowed(String name) {
    return '$name 님이 새 강좌를 공개하면 알려 드릴게요.';
  }

  @override
  String teacherCoursesTitle(String name) {
    return '$name 님의 강좌';
  }

  @override
  String teacherRate(String name) {
    return '$name 님 평가';
  }

  @override
  String get teacherRateHint => '강좌를 하나 수강해야 평가할 수 있어요.';

  @override
  String teacherRated(String name) {
    return '$name 님을 평가해 주셔서 감사해요!';
  }

  @override
  String get teacherYourRating => '내 평점';

  @override
  String get teachersSeeAll => '모든 선생님 보기';

  @override
  String get teachHere => '강사 지원';

  @override
  String get teachIntro => '자신을 소개하고 어떤 것을 가르칠지 아카데미에 알려 주세요. 답변이 여기에 표시돼요.';

  @override
  String get teachName => '이름';

  @override
  String get teachBio => '자기소개';

  @override
  String get teachBioHint => '경력과 가르치고 싶은 내용';

  @override
  String get teachSubjects => '과목';

  @override
  String get teachSubjectsHint => '쉼표로 구분해 주세요. 예: 아랍어, 문법';

  @override
  String get teachSend => '지원서 보내기';

  @override
  String get teachPending => '지원서를 보냈어요. 아카데미의 답변이 여기에 표시돼요.';

  @override
  String get teachApproved => '아카데미의 강사예요. ‘강사’ 탭을 열어 주세요.';

  @override
  String get teachDeclined => '아카데미에서 지원을 반려했어요.';

  @override
  String teachNote(String note) {
    return '아카데미의 메모: $note';
  }

  @override
  String get teachApplyAgain => '다시 지원';

  @override
  String get tabTeacher => '강사';

  @override
  String teacherShare(String percent) {
    return '내 몫: $percent%';
  }

  @override
  String get teacherTabCourses => '강좌';

  @override
  String get teacherTabQuestions => '질문';

  @override
  String get teacherTabEarnings => '수입';

  @override
  String get teacherNewCourse => '새 강좌';

  @override
  String get teacherNoCourses => '첫 강좌를 만들고 강의를 추가한 뒤 아카데미에 검토를 요청하세요.';

  @override
  String get stageDraft => '임시 저장';

  @override
  String get stageInReview => '아카데미 검토 중';

  @override
  String get stageReturned => '수정 필요';

  @override
  String get stagePublished => '공개됨';

  @override
  String get stageHidden => '숨김';

  @override
  String get courseFieldTitle => '제목';

  @override
  String get courseFieldDescription => '상세 설명';

  @override
  String courseFieldPrice(String currency) {
    return '가격 ($currency)';
  }

  @override
  String get courseFieldPriceHint => '무료 강좌는 0 입력';

  @override
  String get courseFieldLevel => '난이도';

  @override
  String get levelBeginner => '초급';

  @override
  String get levelIntermediate => '중급';

  @override
  String get levelAdvanced => '고급';

  @override
  String get courseFieldCategory => '카테고리';

  @override
  String get courseNoCategory => '없음';

  @override
  String get courseCreate => '강좌 만들기';

  @override
  String get courseSave => '변경 사항 저장';

  @override
  String get courseEditDetails => '정보 수정';

  @override
  String get courseAddSection => '섹션 추가';

  @override
  String get courseSectionTitle => '섹션 제목';

  @override
  String get courseAddLesson => '강의 추가';

  @override
  String get lessonFieldTitle => '강의 제목';

  @override
  String get lessonFieldText => '텍스트(선택)';

  @override
  String get lessonFieldVideo => '동영상 주소(YouTube, Vimeo 또는 링크)';

  @override
  String get lessonPickFile => '동영상 또는 PDF 업로드';

  @override
  String lessonUploading(int percent) {
    return '업로드 중… $percent%';
  }

  @override
  String get lessonFieldMinutes => '길이(분, 선택)';

  @override
  String get lessonFieldPreview => '무료 미리보기: 수강 신청 전에 열람 가능';

  @override
  String get lessonNeedsContent => '동영상, PDF 또는 텍스트를 추가해 주세요.';

  @override
  String get lessonFileTooBig => '파일이 너무 커요.';

  @override
  String get lessonFileType => 'MP4, MOV, WebM 동영상 또는 PDF를 선택해 주세요.';

  @override
  String get lessonKindVideo => '동영상';

  @override
  String get lessonKindPdf => 'PDF';

  @override
  String get lessonKindText => '텍스트';

  @override
  String get lessonRemove => '강의 삭제';

  @override
  String get courseSendForReview => '검토 요청';

  @override
  String get courseSentForReview => '보냈어요. 아카데미에서 공개하거나 수정할 점을 알려 줄 거예요.';

  @override
  String get courseInReviewNote => '아카데미에서 이 강좌를 검토하고 있어요.';

  @override
  String get coursePublishedNote => '수강생에게 공개된 강좌예요. 새 강의는 바로 반영돼요.';

  @override
  String get teacherNoQuestions => '아직 수강생의 질문이 없어요.';

  @override
  String get questionWaiting => '답변 대기';

  @override
  String get questionAnswered => '답변 완료';

  @override
  String get periodLastMonth => '지난달';

  @override
  String get periodYear => '올해';

  @override
  String teacherSold(int count, String amount) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count건 판매 · $amount',
      zero: '판매 없음',
    );
    return '$_temp0';
  }

  @override
  String teacherRefunds(String amount) {
    return '환불: $amount';
  }

  @override
  String get teacherEarned => '내 몫';

  @override
  String get teacherPaidBy => '아카데미 결제 페이지 판매액에서 환불을 뺀 금액이에요. 아카데미에서 지급해요.';

  @override
  String get teacherEditProfile => '프로필 수정';

  @override
  String get teacherProfileSaved => '저장했어요.';

  @override
  String get tabSchool => '학교';

  @override
  String get tabClassroom => '교실';

  @override
  String get schoolSignInTitle => '로그인하고 학교 정보 확인';

  @override
  String get schoolSignInMessage =>
      '학교에 등록한 휴대폰 번호를 사용해 주세요. 학부모는 자녀별로 확인할 수 있어요.';

  @override
  String get schoolNotMemberTitle => '학교 명단에 없는 번호예요';

  @override
  String get schoolNotMemberMessage => '로그인한 번호를 학교에 등록 요청한 뒤 이 탭을 다시 열어 주세요.';

  @override
  String get schoolNoStudents => '아직 학생이 없어요';

  @override
  String get schoolNoStudentsMessage => '학교에 내 번호와 자녀를 연결해 달라고 요청해 주세요.';

  @override
  String get schoolForWorkersTitle => '학생과 학부모용 탭이에요';

  @override
  String get schoolForStaffMessage =>
      '업무에 필요한 기능은 ‘교직원’ 탭에 있어요. 출퇴근 체크, 휴가, 교직원 소식, 일정, 도서관을 이용하세요.';

  @override
  String get schoolForTeachersMessage =>
      '업무에 필요한 기능은 ‘교실’ 탭에 있어요. 담당 수업, 출퇴근 체크, 일정, 시험을 확인하세요.';

  @override
  String get schoolOpenStaff => '교직원 탭 열기';

  @override
  String get schoolOpenClassroom => '교실 탭 열기';

  @override
  String get schoolToday => '오늘';

  @override
  String schoolTodayDay(String day) {
    return '오늘, $day';
  }

  @override
  String get schoolNoLessonsToday => '오늘은 수업이 없어요.';

  @override
  String get schoolEverything => '내 학교';

  @override
  String get schoolHomework => '숙제';

  @override
  String get schoolGrades => '성적';

  @override
  String get schoolAttendance => '출결';

  @override
  String get schoolTimetable => '시간표';

  @override
  String get schoolFees => '학비';

  @override
  String get schoolNews => '학교 소식';

  @override
  String get schoolNoNews => '아직 소식이 없어요.';

  @override
  String schoolRoom(String room) {
    return '$room호';
  }

  @override
  String get schoolNoTimetable => '아직 시간표가 없어요';

  @override
  String get schoolNoTimetableMessage => '학교에서 주간 수업을 등록하면 여기에 표시돼요.';

  @override
  String feesDue(String amount) {
    return '납부액: $amount';
  }

  @override
  String get homeworkDue => '할 일';

  @override
  String get homeworkDone => '완료';

  @override
  String get homeworkNoneDue => '할 일이 없어요. 잘했어요!';

  @override
  String get homeworkNoneDone => '아직 숙제가 없어요.';

  @override
  String homeworkDueOn(String date) {
    return '$date까지';
  }

  @override
  String get homeworkHandedIn => '제출함';

  @override
  String get homeworkLate => '늦게 제출함';

  @override
  String get homeworkYourWork => '제출한 내용';

  @override
  String get homeworkMark => '점수';

  @override
  String get homeworkAnswer => '내 답안';

  @override
  String get homeworkAddPhoto => '사진 찍기';

  @override
  String get homeworkAddFile => 'PDF 또는 이미지 추가';

  @override
  String get homeworkRemoveFile => '파일 삭제';

  @override
  String get homeworkFileType => '사진(JPEG, PNG, WebP) 또는 PDF를 보내 주세요.';

  @override
  String get homeworkFileTooBig => '파일이 너무 커요. 사진은 20 MB, PDF는 200 MB까지예요.';

  @override
  String get homeworkNeedsSomething => '답안을 작성하거나 사진 또는 PDF를 추가해 주세요.';

  @override
  String get homeworkSend => '제출';

  @override
  String get homeworkSendAgain => '다시 제출';

  @override
  String get homeworkSent => '제출했어요. 선생님이 바로 확인할 수 있어요.';

  @override
  String get gradesNone => '아직 성적이 없어요';

  @override
  String get gradesNoneMessage => '선생님이 입력한 점수가 여기에 표시돼요.';

  @override
  String get gradesComing => '예정';

  @override
  String get assessmentExam => '시험';

  @override
  String get assessmentQuiz => '퀴즈';

  @override
  String get assessmentAssignment => '과제';

  @override
  String attendanceSince(String date) {
    return '$date부터';
  }

  @override
  String get attendanceNone => '결석이나 지각이 없어요. 계속 이렇게 해요!';

  @override
  String get attendancePresent => '출석';

  @override
  String get attendanceAbsent => '결석';

  @override
  String get attendanceLate => '지각';

  @override
  String get attendanceExcused => '인정 결석';

  @override
  String get feesNone => '학비 내역이 없어요';

  @override
  String get feesNoneMessage => '학교에서 등록한 학비와 납부별 영수증이 여기에 표시돼요.';

  @override
  String get feesStillDue => '미납액';

  @override
  String get feesPayAtSchool => '학교에서 납부하면 영수증과 함께 여기에 표시돼요.';

  @override
  String get feeDue => '납부 예정';

  @override
  String feeDueOn(String date) {
    return '$date까지 납부';
  }

  @override
  String get feePaid => '유료';

  @override
  String feePaidOn(String date) {
    return '$date 납부';
  }

  @override
  String feePay(String amount) {
    return '$amount 납부';
  }

  @override
  String get feePaidThanks => '납부 완료. 영수증이 여기에 있어요.';

  @override
  String get feeReceipt => '영수증';

  @override
  String get classroomNotTeacher => '학교 선생님용';

  @override
  String get classroomNotTeacherMessage =>
      '학교에서 선생님 번호를 등록하면 그 번호로 로그인해 담당 수업을 볼 수 있어요.';

  @override
  String get classroomClasses => '담당 수업';

  @override
  String get classroomNoClasses => '아직 수업이 없어요. 학교에서 시간표에 추가해야 해요.';

  @override
  String get classroomYourClass => '우리 반';

  @override
  String classroomStudents(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '학생 $count명',
    );
    return '$_temp0';
  }

  @override
  String get classroomTakeAttendance => '출결';

  @override
  String get classroomWrite => '반 전체에 메시지';

  @override
  String classroomWriteTo(String name) {
    return '$name 님에게 메시지';
  }

  @override
  String get classroomAssessments => '시험 및 점수';

  @override
  String get classroomGiveHomework => '숙제 내기';

  @override
  String get classroomNoHomework => '아직 낸 숙제가 없어요.';

  @override
  String get classroomNewAssessment => '새 시험 또는 퀴즈';

  @override
  String get classroomNoAssessments => '아직 시험이나 퀴즈가 없어요.';

  @override
  String classroomHandedIn(int done, int total, int marked) {
    return '$total명 중 $done명 제출 · $marked명 채점';
  }

  @override
  String classroomScored(int count, String max) {
    return '$count명 채점 · 만점 $max';
  }

  @override
  String classroomOutOf(String max) {
    return '만점 $max';
  }

  @override
  String get classroomSubject => '과목';

  @override
  String get classroomTitle => '제목';

  @override
  String get classroomInstructions => '안내 사항(선택)';

  @override
  String get classroomDue => '마감일';

  @override
  String get classroomDate => '날짜';

  @override
  String get classroomChooseDay => '선택';

  @override
  String get classroomFullMark => '만점';

  @override
  String get classroomGive => '내기';

  @override
  String get classroomAdd => '추가';

  @override
  String get classroomHomeworkMissing => '과목을 선택하고 제목과 마감일을 입력해 주세요.';

  @override
  String get classroomHomeworkGiven => '숙제를 냈어요. 반 학생과 가족에게 알렸어요.';

  @override
  String get classroomAssessmentMissing => '과목을 선택하고 제목, 만점, 날짜를 입력해 주세요.';

  @override
  String get classroomMessage => '메시지';

  @override
  String get classroomMessageMissing => '제목과 메시지를 입력해 주세요.';

  @override
  String get classroomMessageSent => '반 학생과 가족에게 보냈어요.';

  @override
  String classroomAttendanceOf(String name) {
    return '출결: $name';
  }

  @override
  String get classroomNotTaken => '아직 체크하지 않았어요. 변경하기 전까지 모두 출석이에요.';

  @override
  String get classroomNoStudents => '아직 이 반에 학생이 없어요.';

  @override
  String get classroomSaveAttendance => '출결 저장';

  @override
  String get classroomAttendanceSaved => '저장했어요. 결석·지각 학생의 가족에게 알렸어요.';

  @override
  String get classroomNotHandedIn => '미제출';

  @override
  String get classroomMarkHint => '예: 9/10, A, 매우 잘함';

  @override
  String get classroomFeedback => '피드백(선택)';

  @override
  String get classroomMarkMissing => '점수를 입력해 주세요.';

  @override
  String get classroomSaveScores => '점수 저장';

  @override
  String get classroomScoresSaved => '저장했어요. 학생과 가족에게 새 점수를 알렸어요.';

  @override
  String classroomScoreRange(String max) {
    return '점수는 0~$max 사이예요.';
  }

  @override
  String taxiNearby(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '주변 택시 $count대',
      zero: '주변에 빈 택시가 없어요',
    );
    return '$_temp0';
  }

  @override
  String taxiNearest(int minutes) {
    return '가장 가까운 택시 $minutes분 거리';
  }

  @override
  String get taxiWhereFrom => '어디에서 출발할까요?';

  @override
  String taxiFrom(String place) {
    return '출발: $place';
  }

  @override
  String taxiTo(String place) {
    return '도착: $place';
  }

  @override
  String taxiRequestType(String type) {
    return '$type 호출';
  }

  @override
  String taxiArrivingIn(int minutes) {
    return '$minutes분 후 도착';
  }

  @override
  String get taxiLive => '실시간';

  @override
  String get taxiAvailable => '호출 가능';

  @override
  String get taxiSearchHint => '장소 검색';

  @override
  String get taxiSearchNone => '장소를 찾지 못했어요. 다른 검색어를 입력해 보세요.';

  @override
  String get taxiChooseOnMap => '지도에서 선택';

  @override
  String get taxiOnMap => '지도에 표시한 위치';

  @override
  String get taxiPlaceFailed => '이 장소는 사용할 수 없어요. 다른 곳을 선택해 주세요.';

  @override
  String get assignmentTitle => '과제';

  @override
  String assignmentOutOf(int points) {
    return '$points점 만점';
  }

  @override
  String assignmentPassScore(int points) {
    return '합격 점수: $points';
  }

  @override
  String get assignmentWaiting => '제출했어요. 선생님의 채점을 기다리고 있어요.';

  @override
  String get assignmentReturned => '선생님이 돌려보냈어요. 수정해서 다시 제출하세요.';

  @override
  String assignmentGraded(int score, int max) {
    return '채점 결과: $max점 중 $score점';
  }

  @override
  String get assignmentBelowPass => '합격 점수에 못 미쳐요.';

  @override
  String get assignmentFeedback => '선생님의 메모';

  @override
  String get liveClass => '라이브 수업';

  @override
  String get liveClasses => '라이브 수업';

  @override
  String get liveUpcoming => '예정';

  @override
  String get livePast => '지난 내역';

  @override
  String get liveNow => '진행 중';

  @override
  String get liveEnded => '종료된 라이브 수업이에요.';

  @override
  String get liveJoin => '라이브 수업 참여';

  @override
  String get liveJoinSoon => '시작 15분 전부터 참여할 수 있어요.';

  @override
  String get liveStartsSoon => '곧 시작해요. 지금 참여할 수 있어요.';

  @override
  String get liveRecording => '녹화 영상 보기';

  @override
  String get liveNone => '예정된 라이브 수업이 없어요.';

  @override
  String get liveNonePast => '아직 지난 라이브 수업이 없어요.';

  @override
  String get lockedPreviousNotDone => '강좌에서 앞 단계를 먼저 완료해 주세요.';

  @override
  String get lockedAccessEnded => '이 강좌의 수강 기간이 끝났어요.';

  @override
  String get afterPrevious => '이전 항목 완료 후';

  @override
  String get shortAnswerHint => '답안을 작성하세요';

  @override
  String get quizReviewTitle => '내 답변';

  @override
  String quizReviewYours(String answer) {
    return '내 답: $answer';
  }

  @override
  String quizReviewRight(String answer) {
    return '정답: $answer';
  }

  @override
  String get quizReviewNone => '답 없음';

  @override
  String get quizReviewCorrect => '정답';

  @override
  String get quizReviewWrong => '오답';

  @override
  String get mapNotShown => '지도를 사용할 수 없어요';

  @override
  String get placesHome => '집';

  @override
  String get placesWork => '회사';

  @override
  String get placesAddHome => '집 추가';

  @override
  String get placesAddWork => '회사 추가';

  @override
  String get placesSetHome => '집 설정';

  @override
  String get placesSetWork => '회사 설정';

  @override
  String get placesRecent => '최근';

  @override
  String get placesNoSearch => '저장한 장소, 현재 위치 또는 지도 링크를 선택하세요.';

  @override
  String get placeFromLink => '지도 링크로';

  @override
  String get rideAdjustPickup => '지도에서 출발지 조정';

  @override
  String get rideConfirmPickup => '출발지 확인';

  @override
  String get rideMovePin => '지도를 움직여 출발지를 맞추세요';

  @override
  String rideCarsNearby(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '주변 차량 $count대',
      zero: '주변에 빈 차량이 없어요',
    );
    return '$_temp0';
  }

  @override
  String taxiDropoffIn(int minutes) {
    return '$minutes분 후 도착지 도착';
  }

  @override
  String get rideReceipt => '영수증';

  @override
  String get navigateWith => '길 안내 앱';

  @override
  String get navigateButton => '길 안내';

  @override
  String get navigateToPickup => '출발지로 길 안내';

  @override
  String get navigateToDropoff => '도착지로 길 안내';

  @override
  String trackingOnTheWayFrom(String place) {
    return '$place에서 오는 중';
  }

  @override
  String trackingArrivesIn(int minutes) {
    return '약 $minutes분 후 도착';
  }

  @override
  String get certificatePdf => 'PDF 다운로드';

  @override
  String get certificateShare => '수료증 공유';

  @override
  String certificateShareText(String course, String url) {
    return '$course 수료증이에요: $url';
  }

  @override
  String cohortStarts(String cohort, String date) {
    return '$cohort · $date 시작';
  }

  @override
  String get teacherTabGrading => '채점';

  @override
  String get gradingToGrade => '채점 대기';

  @override
  String get gradingGraded => '채점 완료';

  @override
  String get gradingNone => '채점할 것이 없어요. 수고하셨어요!';

  @override
  String get gradingNoneGraded => '아직 채점한 항목이 없어요.';

  @override
  String get gradingSentBackLabel => '돌려보냄';

  @override
  String gradingScore(int max) {
    return '점수 ($max점 만점)';
  }

  @override
  String get gradingNote => '학생에게 남길 메모';

  @override
  String get gradingSave => '채점 저장';

  @override
  String get gradingSendBack => '다시 제출하도록 돌려보내기';

  @override
  String get gradingSaved => '채점했어요. 학생이 앱에서 확인할 수 있어요.';

  @override
  String get gradingSentBack => '학생에게 돌려보냈어요.';

  @override
  String get gradingNeedsNote => '돌려보내기 전에 수정할 점을 적어 주세요.';

  @override
  String gradingScoreRange(int max) {
    return '0~$max 사이의 점수를 입력해 주세요.';
  }

  @override
  String get reportCard => '성적표';

  @override
  String reportPeriod(String from, String to) {
    return '$from ~ $to';
  }

  @override
  String get reportOverall => '종합';

  @override
  String reportAttendance(int present, int absent, int late, int excused) {
    return '출결: 출석 $present, 결석 $absent, 지각 $late, 인정 결석 $excused.';
  }

  @override
  String get reportCardNone => '이번 학기에는 아직 점수가 없어요.';

  @override
  String get classGradebook => '성적부';

  @override
  String get gradebookNone => '아직 이 반에 학생이 없어요.';

  @override
  String get gradebookStudent => '학생';

  @override
  String get gradebookAbsent => '결석';

  @override
  String get liveCalendar => '캘린더';

  @override
  String get liveNoneThisDay => '이 날은 라이브 수업이 없어요.';

  @override
  String liveClassesCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '라이브 수업 $count개',
    );
    return '$_temp0';
  }

  @override
  String get calendarPrevious => '이전 달';

  @override
  String get calendarNext => '다음 달';

  @override
  String couponSaves(String discount, String total) {
    return '$discount 할인: 결제 금액 $total.';
  }

  @override
  String get couponContinue => '쿠폰 적용하고 계속';

  @override
  String get couponWithout => '쿠폰 없이 계속';

  @override
  String get schoolCalendar => '캘린더';

  @override
  String get schoolExams => '시험';

  @override
  String get schoolBehaviour => '생활 태도';

  @override
  String get calendarMonth => '월';

  @override
  String get calendarList => '목록';

  @override
  String get calendarNothingThisDay => '이 날은 일정이 없어요';

  @override
  String get calendarNothingAhead => '앞으로 몇 주간 일정이 없어요';

  @override
  String get calendarAllDay => '하루 종일';

  @override
  String get calendarDayOff => '휴교';

  @override
  String get calendarExamDays => '시험일';

  @override
  String get calendarExam => '시험';

  @override
  String get calendarStaffOnly => '교직원';

  @override
  String calendarDays(String from, String to) {
    return '$from ~ $to';
  }

  @override
  String calendarItems(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count개 항목',
    );
    return '$_temp0';
  }

  @override
  String get examsComing => '예정';

  @override
  String get examsDone => '완료';

  @override
  String get examsNone => '아직 시험 시간표에 시험이 없어요';

  @override
  String get examsNoneMessage => '학교에서 시험 시간표를 여기에 게시해요.';

  @override
  String examTime(String starts, String ends, int minutes) {
    return '$starts–$ends · $minutes분';
  }

  @override
  String get behaviourPoints => '포인트';

  @override
  String get behaviourMerits => '칭찬·상점';

  @override
  String get behaviourNotes => '메모';

  @override
  String get behaviourNone => '아직 칭찬이나 메모가 없어요';

  @override
  String get behaviourFromSchool => '학교에서';

  @override
  String behaviourPointsValue(String points) {
    return '$points점';
  }

  @override
  String get behaviourWrite => '칭찬 또는 메모 작성';

  @override
  String behaviourFor(String name) {
    return '$name 학생';
  }

  @override
  String get behaviourCategory => '카테고리';

  @override
  String get behaviourNoteHint => '가족에게 남길 메모(선택)';

  @override
  String get behaviourSaved => '저장했어요. 가족이 앱에서 볼 수 있어요.';

  @override
  String get behaviourChooseCategory => '카테고리 선택';

  @override
  String get behaviourTakeBack => '회수';

  @override
  String get behaviourTakenBack => '회수됨';

  @override
  String get behaviourLatest => '최신';

  @override
  String get behaviourNoCategories => '학교에서 아직 생활 태도 항목을 설정하지 않았어요';

  @override
  String classroomDayOff(String title) {
    return '휴교: $title. 이 날은 결석 알림이 가지 않아요.';
  }

  @override
  String get schoolBus => '통학 버스';

  @override
  String get busMorningTrip => '등교 운행';

  @override
  String get busAfternoonTrip => '하교 운행';

  @override
  String busRouteLine(String route, String plate) {
    return '$route · $plate';
  }

  @override
  String busYourStop(String stop, String time) {
    return '정류장: $stop, $time';
  }

  @override
  String get busNotStarted => '버스가 아직 출발하지 않았어요.';

  @override
  String get busOnTheWay => '이동 중';

  @override
  String busEtaMinutes(int minutes, String stop) {
    return '$stop까지 약 $minutes분';
  }

  @override
  String get busWaitingPosition => '버스 위치를 기다리는 중…';

  @override
  String get busEnded => '운행이 종료됐어요.';

  @override
  String busOnSince(String time) {
    return '$time부터 버스 탑승 중';
  }

  @override
  String busGotOffAt(String time) {
    return '$time 하차';
  }

  @override
  String get busAbsentToday => '이번 운행 결석 처리';

  @override
  String busNoTrips(String name) {
    return '$name 학생의 버스가 없어요';
  }

  @override
  String busNoTripsMessage(String name) {
    return '학교에서 $name 학생을 버스 노선에 배정하지 않았어요.';
  }

  @override
  String get busStops => '정류장';

  @override
  String get busDutyTitle => '버스 근무';

  @override
  String get busDutySubtitle => '담당 노선과 오늘의 운행';

  @override
  String get busDriver => '기사';

  @override
  String get busSupervisor => '동승 선생님';

  @override
  String busStudents(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '학생 $count명',
    );
    return '$_temp0';
  }

  @override
  String get busStart => '출발';

  @override
  String get busOpenTrip => '열기';

  @override
  String get busDone => '종료됨';

  @override
  String get busWaitingDriver => '이 운행은 기사가 시작해요.';

  @override
  String get busNoRoutes => '버스 노선이 없어요';

  @override
  String get busNoRoutesMessage => '담당하는 통학 버스가 없어요.';

  @override
  String get busSharing => '이 화면이 열려 있는 동안 휴대폰이 버스 위치를 공유해요.';

  @override
  String get busLocationOff => '가족이 버스를 볼 수 있도록 위치를 켜 주세요.';

  @override
  String get busMarkOn => '켜짐';

  @override
  String get busMarkOff => '꺼짐';

  @override
  String get busMarkAbsent => '결석';

  @override
  String busCounts(int boarded, int off, int absent, int riders) {
    return '탑승 $boarded · 하차 $off · 결석 $absent · 전체 $riders';
  }

  @override
  String get busEndTrip => '운행 종료';

  @override
  String get busEndTitle => '운행을 종료할까요?';

  @override
  String get busEndMessage => '가족의 지도에서 버스가 더 이상 보이지 않아요.';

  @override
  String busTripTitle(String route, String trip) {
    return '$route · $trip';
  }

  @override
  String get libraryTitle => '도서관';

  @override
  String get librarySearchHint => '제목, 저자 또는 ISBN';

  @override
  String get libraryAll => '전체';

  @override
  String libraryAvailable(int count) {
    return '대출 가능 $count권';
  }

  @override
  String get libraryAllOut => '모두 대출 중';

  @override
  String get libraryEbook => '전자책';

  @override
  String get libraryNoBooks => '도서를 찾지 못했어요';

  @override
  String get libraryNoBooksMessage => '다른 제목, 저자 또는 카테고리를 검색해 보세요.';

  @override
  String get libraryBorrowed => '대출한 도서';

  @override
  String libraryShelf(String shelf) {
    return '서가 $shelf';
  }

  @override
  String libraryCopies(int available, int copies) {
    return '$copies권 중 $available권 대출 가능';
  }

  @override
  String get libraryRead => '전자책 읽기';

  @override
  String get libraryReserve => '예약';

  @override
  String get libraryReserveFor => '예약 대상';

  @override
  String libraryReservedReady(String date) {
    return '$date까지 도서관에서 보관해요.';
  }

  @override
  String get libraryReservedWaiting => '예약했어요. 도서가 준비되면 알려 드릴게요.';

  @override
  String libraryHoldReady(String name, String date) {
    return '$date까지 $name 님을 위해 보관 중';
  }

  @override
  String libraryHoldWaiting(String name) {
    return '$name 님이 대기 중';
  }

  @override
  String get libraryCancelHold => '예약 취소';

  @override
  String get libraryOutNow => '대출 중';

  @override
  String libraryDue(String date) {
    return '반납 예정 $date';
  }

  @override
  String libraryOverdue(String date) {
    return '$date부터 연체';
  }

  @override
  String get libraryReservedSection => '예약됨';

  @override
  String get libraryReturned => '반납 이력';

  @override
  String libraryReturnedOn(String date) {
    return '$date 반납';
  }

  @override
  String get libraryNoLoans => '대출한 도서가 없어요';

  @override
  String get libraryNoLoansMessage => '도서관 데스크에서 빌린 책이 반납일과 함께 여기에 표시돼요.';

  @override
  String libraryLoanDays(int days) {
    return '도서 대출 기간은 $days일이에요.';
  }

  @override
  String get libraryAbout => '도서 소개';

  @override
  String get schoolMessages => '메시지';

  @override
  String get schoolMessagesWithTeachers => '선생님과';

  @override
  String get schoolMessagesWithFamilies => '담당 반 가족과';

  @override
  String get schoolMessagesOff => '학교에서 선생님과 가족 간 메시지를 아직 켜지 않았어요.';

  @override
  String get schoolMessagesOffice => '학교 행정실';

  @override
  String get schoolMessagesOfficeHint => '언제든지 학교에 메시지를 보낼 수 있어요.';

  @override
  String get schoolMessagesTeachers => '선생님';

  @override
  String get schoolMessagesFamilies => '학부모와 학생';

  @override
  String schoolMessagesParentOf(String names) {
    return '$names 학부모';
  }

  @override
  String get schoolMessagesClassTeacher => '담임 선생님';

  @override
  String get schoolMessagesTeacherFirst => '선생님이 먼저 메시지를 보낸 후에 답할 수 있어요.';

  @override
  String schoolMessagesHours(String days, String from, String to) {
    return '메시지는 $days $from~$to에 보낼 수 있어요.';
  }

  @override
  String schoolMessagesOpensAt(String when) {
    return '$when에 다시 보낼 수 있어요.';
  }

  @override
  String get schoolMessagesClosed => '학교에서 이 대화를 종료했어요.';

  @override
  String get schoolMessagesNotAllowed => '지금은 학교에서 메시지를 허용하지 않아요.';

  @override
  String get schoolMessagesTextOnly => '학교에서 텍스트 메시지만 허용해요.';

  @override
  String get schoolMessagesAdminReads => '학교 행정실에서 이 대화를 볼 수 있어요.';

  @override
  String get schoolMessagesPrivate => '비공개 대화예요. 대화 속 메시지가 신고된 경우에만 학교에서 확인해요.';

  @override
  String get schoolMessagesNone => '아직 메시지를 보낼 상대가 없어요.';

  @override
  String get schoolMessagesWriteClass => '반 전체에 보내기';

  @override
  String classMessageTitle(String name) {
    return '$name 님에게 메시지';
  }

  @override
  String get classMessageTo => '받는 대상';

  @override
  String get classMessageParents => '학부모';

  @override
  String get classMessageStudents => '학생';

  @override
  String get classMessageFamilies => '학부모와 학생';

  @override
  String get classMessageHint => '각자 따로 받으며, 답장은 본인에게만 와요.';

  @override
  String classMessageSent(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count명에게 보냈어요.',
    );
    return '$_temp0';
  }

  @override
  String classMessageNotInApp(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count명이 아직 앱에 로그인하지 않았어요.',
    );
    return '$_temp0';
  }

  @override
  String get classMessageMissing => '먼저 메시지를 작성해 주세요.';

  @override
  String get checkinTitle => '출퇴근 체크';

  @override
  String get checkinButton => '출근 체크';

  @override
  String get checkoutButton => '퇴근 체크';

  @override
  String get checkinCardTitle => '오늘의 학교';

  @override
  String get checkinStateNotYet => '아직 도착 전';

  @override
  String get checkinStateIn => '도착함';

  @override
  String get checkinStateLeft => '나감';

  @override
  String get checkinStateAbsent => '결석';

  @override
  String get checkinStateExcused => '인정 결석';

  @override
  String get checkinStateLeave => '휴가 중';

  @override
  String get checkinStateOff => '수업일 아님';

  @override
  String checkinInAt(String time) {
    return '도착 $time';
  }

  @override
  String checkinOutAt(String time) {
    return '나감 $time';
  }

  @override
  String get checkinLate => '지각';

  @override
  String get checkinLeftEarly => '조퇴';

  @override
  String checkinTimes(String starts, String ends, String late) {
    return '$starts–$ends · $late부터 지각';
  }

  @override
  String get checkinCodeLabel => '교문 코드';

  @override
  String get checkinCodeHint => '교문의 학교 화면에 표시된 6자리 숫자';

  @override
  String get checkinWithLocation => '내 위치 사용';

  @override
  String get checkinBothNote => '교문 코드와 위치가 필요해요.';

  @override
  String get checkinLocating => '위치를 확인하는 중…';

  @override
  String get checkinLocationOff => '체크하려면 휴대폰 위치를 켜 주세요.';

  @override
  String get checkinLocationDenied => '체크하려면 앱의 위치 사용을 허용해 주세요.';

  @override
  String get checkinLocationFailed => '위치를 찾지 못했어요. 다시 시도해 주세요.';

  @override
  String checkinDoneOnTime(String time) {
    return '$time에 출근 체크했어요. 정시예요.';
  }

  @override
  String checkinDoneLate(String time) {
    return '$time에 출근 체크했어요: 지각.';
  }

  @override
  String checkinDoneOut(String time) {
    return '$time에 퇴근 체크했어요.';
  }

  @override
  String checkinDoneEarly(String time) {
    return '$time에 퇴근 체크했어요. 일과 종료 전이에요.';
  }

  @override
  String get checkinMonth => '이번 달';

  @override
  String get checkinCountPresent => '출석';

  @override
  String get checkinCountAbsent => '결석';

  @override
  String get checkinNoDays => '이번 달에는 아직 수업일이 없어요.';

  @override
  String checkinCorrected(String reason) {
    return '학교에서 정정: $reason';
  }

  @override
  String get checkinOff => '학교에서 앱 출퇴근 체크를 받지 않아요.';

  @override
  String get checkinNotSchoolDay => '오늘은 근무일이 아니에요.';

  @override
  String get checkinAtGate => '교문에서';

  @override
  String get tabStaff => '교직원';

  @override
  String get staffNotStaff => '학교 교직원용';

  @override
  String get staffNotStaffMessage =>
      '학교에서 교직원 번호를 등록하면 그 번호로 로그인해 업무를 볼 수 있어요.';

  @override
  String get staffWork => '내 업무';

  @override
  String staffDays(String days) {
    return '요일: $days';
  }

  @override
  String staffHours(String starts, String ends) {
    return '시간: $starts–$ends';
  }

  @override
  String get staffDuties => '담당 업무';

  @override
  String get staffLeave => '휴가 신청';

  @override
  String get staffNews => '교직원 소식';

  @override
  String get staffNoNews => '아직 교직원 소식이 없어요.';

  @override
  String get leaveAsk => '휴가 신청';

  @override
  String get leaveKind => '휴가 종류';

  @override
  String get leaveSick => '병가';

  @override
  String get leaveAnnual => '연차';

  @override
  String get leaveOther => '기타';

  @override
  String get leaveFirstDay => '시작일';

  @override
  String get leaveLastDay => '종료일';

  @override
  String get leaveNote => '메모(선택)';

  @override
  String get leaveAddPhoto => '서류 사진';

  @override
  String get leaveAddFile => 'PDF';

  @override
  String get leaveSend => '신청 보내기';

  @override
  String get leaveSent => '보냈어요. 학교의 답변이 앱에 표시돼요.';

  @override
  String get leaveNone => '아직 휴가 신청이 없어요.';

  @override
  String leaveDays(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count일',
    );
    return '$_temp0';
  }

  @override
  String get leavePending => '대기';

  @override
  String get leaveApproved => '승인됨';

  @override
  String get leaveRefused => '미승인';

  @override
  String get leaveCancelled => '철회됨';

  @override
  String get leaveWithdraw => '철회';

  @override
  String leaveSchoolNote(String note) {
    return '학교: $note';
  }

  @override
  String leaveDates(String from, String to) {
    return '$from – $to';
  }

  @override
  String get leaveDatesOrder => '종료일은 시작일 이후여야 해요.';

  @override
  String get classroomSyllabus => '수업 계획서';

  @override
  String get syllabusNone => '아직 이 반의 수업 계획서가 없어요';

  @override
  String get syllabusNoneMessage => '학교에서 과목별 수업 계획서를 작성하면 여기에 표시돼요.';

  @override
  String syllabusCovered(int covered, int total, int percent) {
    return '$total개 중 $covered개 진행 ($percent%)';
  }

  @override
  String syllabusPlanned(int percent) {
    return '계획: 오늘까지 $percent%';
  }

  @override
  String syllabusBehind(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '계획보다 $count차시 뒤처짐',
    );
    return '$_temp0';
  }

  @override
  String get syllabusOnPlan => '계획대로';

  @override
  String get syllabusAhead => '계획보다 앞섬';

  @override
  String syllabusPlanNow(String topic) {
    return '현재 계획: $topic';
  }

  @override
  String syllabusDays(String from, String to) {
    return '$from – $to';
  }

  @override
  String syllabusCoveredOn(String date) {
    return '$date에 진행';
  }

  @override
  String get syllabusNotCovered => '아직 진행 전';

  @override
  String get syllabusMarkCovered => '진행 완료 표시';

  @override
  String get syllabusUnmark => '미진행';

  @override
  String get syllabusCoveredDay => '진행일';

  @override
  String get syllabusNote => '메모(선택)';

  @override
  String get classroomReports => '학교 보고서';

  @override
  String get classroomReportsHint => '담당 학생과 반에 대한 보고서: 임시 저장, 보냄, 반려, 승인';

  @override
  String get reportsDrafts => '임시 저장';

  @override
  String get reportsSent => '보냄';

  @override
  String get reportsReturned => '반려';

  @override
  String get reportsApproved => '승인됨';

  @override
  String get reportsNone => '보고서가 없어요';

  @override
  String get reportsWrite => '보고서 작성';

  @override
  String get reportsTemplate => '양식';

  @override
  String get reportsNoTemplates => '학교에서 아직 보고서 양식을 만들지 않았어요.';

  @override
  String get reportsClass => '반';

  @override
  String get reportsStudent => '학생';

  @override
  String get reportsSubject => '과목(선택)';

  @override
  String get reportsNoSubject => '과목 없음';

  @override
  String get reportsStart => '보고서 시작';

  @override
  String get reportsChooseMissing => '양식과 반을 선택하고, 학생 보고서라면 학생도 선택하세요.';

  @override
  String get reportsSaveDraft => '임시 저장';

  @override
  String get reportsSend => '학교로 보내기';

  @override
  String get reportsNoteForSchool => '학교에 남길 메모(선택)';

  @override
  String get reportsDraftSaved => '임시 저장했어요.';

  @override
  String get reportsSentDone => '학교로 보냈어요.';

  @override
  String get reportsDelete => '임시 저장 삭제';

  @override
  String get reportsDeleteConfirm => '이 임시 저장을 삭제할까요?';

  @override
  String get reportsDeleted => '임시 저장을 삭제했어요.';

  @override
  String get reportsRead => '학교에서 읽음';

  @override
  String get reportsNotRead => '아직 읽지 않음';

  @override
  String get reportsShared => '학부모에게 공유됨';

  @override
  String get reportsFromSchool => '학교';

  @override
  String get reportsFromYou => '나';

  @override
  String get reportsComments => '댓글';

  @override
  String get reportsLocked => '학교에서 검토 중인 보고서예요. 반려되면 수정할 수 있어요.';

  @override
  String get reportsReturnedBanner =>
      '학교에서 수정을 요청했어요. 댓글을 읽고 보고서를 수정해 다시 보내 주세요.';

  @override
  String reportsRatingOf(int value) {
    return '5점 만점에 $value점';
  }

  @override
  String reportsPeriod(String from, String to) {
    return '$from – $to';
  }

  @override
  String reportsRequiredMissing(String label) {
    return '보내기 전에 “$label” 항목을 작성해 주세요.';
  }

  @override
  String get schoolReports => '선생님 보고서';

  @override
  String get schoolReportsNone => '아직 공유된 보고서가 없어요';

  @override
  String get schoolReportsNoneMessage => '학교에서 자녀에 대한 선생님 보고서를 공유하면 여기에 표시돼요.';

  @override
  String schoolReportsBy(String name) {
    return '주최: $name';
  }

  @override
  String get schoolReportsParentsOnly => '학교에서 학생의 학부모에게 공유해요.';

  @override
  String get syllabusSaved => '저장했어요.';

  @override
  String get bundles => '패키지';

  @override
  String bundleCourseCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '강좌 $count개',
    );
    return '$_temp0';
  }

  @override
  String bundleInsteadOf(String price) {
    return '정가 $price';
  }

  @override
  String get bundlePrice => '패키지 가격';

  @override
  String get bundleBuy => '패키지 구매';

  @override
  String get bundleCoursesIn => '패키지에 포함된 강좌';

  @override
  String bundleOwnedSome(int count) {
    return '이 중 $count개 강좌는 이미 수강 중이에요. 해당 강좌는 그대로 유지되고 패키지로 나머지가 추가돼요.';
  }

  @override
  String get bundleOwned => '패키지의 모든 강좌를 이미 수강 중이에요.';

  @override
  String get bundleEnrolled => '패키지의 모든 강좌를 수강 중이에요. 즐겁게 배워 보세요!';

  @override
  String get bundleMyCourses => '내 강좌로 가기';

  @override
  String get bundleAlsoIn => '패키지에도 포함';

  @override
  String get bundleNotSold => '이 패키지는 앱에서 구매할 수 없어요.';

  @override
  String get loadingBundle => '패키지 불러오는 중…';

  @override
  String get couponFree => '쿠폰 적용으로 무료예요. 결제 금액이 없어요.';

  @override
  String get couponEnrollFree => '무료 수강 신청';

  @override
  String get attemptAwaitingResults => '시험 마감 후 결과 공개';

  @override
  String get learningPaths => '학습 경로';

  @override
  String get noLearningPaths => '아직 학습 경로가 없어요';

  @override
  String pathProgress(int done, int total) {
    return '강좌 $total개 중 $done개 완료';
  }

  @override
  String get pathInOrder => '강좌를 순서대로 수강하세요';

  @override
  String get pathLocked => '이전 강좌 완료 후 열려요';

  @override
  String get courseDoneLabel => '완료';

  @override
  String get prerequisitesTitle => '먼저 이 강좌들을 완료하세요';

  @override
  String get prerequisitesHint => '완료하면 수강 신청할 수 있어요.';

  @override
  String finalScore(int score) {
    return '최종 점수: $score%';
  }

  @override
  String finalScoreNeeded(int score, int min) {
    return '최종 점수: $score% · 수료하려면 $min% 필요';
  }

  @override
  String get achievementsTitle => '포인트와 배지';

  @override
  String pointsCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count포인트',
    );
    return '$_temp0';
  }

  @override
  String streakDays(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count일 연속',
    );
    return '$_temp0';
  }

  @override
  String bestStreak(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '최장 연속: $count일',
    );
    return '$_temp0';
  }

  @override
  String get badgesTitle => '배지';

  @override
  String get badgeNotYet => '아직';

  @override
  String get badgeFirstLesson => '첫 강의';

  @override
  String get badgeFirstQuiz => '첫 퀴즈 합격';

  @override
  String get badgePerfectQuiz => '퀴즈 만점';

  @override
  String get badgeFirstAssignment => '첫 과제';

  @override
  String get badgeStreak7 => '7일 연속';

  @override
  String get badgeCourseCompleted => '강좌 완료';

  @override
  String get badgePathCompleted => '학습 경로 완료';

  @override
  String get badgePoints500 => '500포인트';

  @override
  String get leaderboardTitle => '순위표';

  @override
  String get leaderboardCourse => '강좌';

  @override
  String get leaderboardCohort => '내 기수';

  @override
  String leaderboardRank(int rank, int total) {
    return '$total명 중 #$rank위예요';
  }

  @override
  String get leaderboardEmpty => '아직 순위표에 아무도 없어요';

  @override
  String get leaderboardPrivacy => '이름과 성의 첫 글자만 표시돼요.';

  @override
  String get leaderboardYou => '나';

  @override
  String get myNotes => '내 노트';

  @override
  String get notesTitle => '노트';

  @override
  String get notesPrivate => '노트는 본인만 볼 수 있어요.';

  @override
  String get noNotes => '아직 노트가 없어요';

  @override
  String get noteHint => '나를 위한 메모를 남겨 보세요';

  @override
  String get addNote => '노트 추가';

  @override
  String noteAt(String time) {
    return '$time 지점';
  }

  @override
  String get editNote => '노트 수정';

  @override
  String get deleteNote => '노트 삭제';

  @override
  String get bookmarkLesson => '북마크';

  @override
  String get removeBookmark => '북마크 해제';

  @override
  String get bookmarksTitle => '북마크';

  @override
  String get lessonDiscussion => '토론';

  @override
  String discussionCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '질문 $count개',
      zero: '아직 질문이 없어요',
    );
    return '$_temp0';
  }

  @override
  String get askAboutLesson => '이 강의에 대해 질문하기';

  @override
  String get pinnedLabel => '고정됨';

  @override
  String get pinQuestion => '고정';

  @override
  String get unpinQuestion => '고정 해제';

  @override
  String get deleteQuestion => '질문 삭제';

  @override
  String get deleteAnswer => '답변 삭제';

  @override
  String get deleteConfirm => '삭제할까요? 되돌릴 수 없어요.';

  @override
  String get examLabel => '시험';

  @override
  String examOpensAt(String time) {
    return '$time 오픈';
  }

  @override
  String examClosesAt(String time) {
    return '$time 마감';
  }

  @override
  String get examNotOpen => '아직 시험이 열리지 않았어요';

  @override
  String get examClosed => '마감된 시험이에요';

  @override
  String get examResume => '시험으로 돌아가기';

  @override
  String examResultsAt(String time) {
    return '결과는 $time에 공개돼요';
  }

  @override
  String get examTimeUp => '시간이 끝나서 답안이 늦게 도착했어요.';

  @override
  String get examTimedHint => '앱에서 나가도 시간은 계속 흘러요.';

  @override
  String get rubricTitle => '채점 기준표';

  @override
  String rubricPoints(int points, int max) {
    return '$max점 중 $points점';
  }

  @override
  String rubricLevelPoints(String level, int points) {
    return '$level · $points';
  }

  @override
  String get rubricChooseAll => '각 기준의 수준을 선택하세요';

  @override
  String rubricTotal(int score, int max) {
    return '점수: $max점 중 $score점';
  }

  @override
  String tryOf(int attempt, int total) {
    return '$total회 중 $attempt회차';
  }

  @override
  String triesLeft(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count번 더 제출할 수 있어요.',
    );
    return '$_temp0';
  }

  @override
  String get handInAgain => '다시 제출';

  @override
  String get tabParent => '학부모';

  @override
  String get parentNotParentTitle => '학부모용';

  @override
  String get parentNotParentMessage =>
      '학교에서 이 번호를 학부모로 등록하지 않았어요. 학교에 자녀와 연결해 달라고 요청해 주세요.';

  @override
  String get parentChildrenTitle => '자녀 정보는 ‘학부모’ 탭에 있어요';

  @override
  String get parentChildrenMessage =>
      '자녀의 하루, 서명할 가정통신문, 결석 사유 제출, 하교 보호자를 확인하세요.';

  @override
  String get parentOpen => '학부모 탭 열기';

  @override
  String parentDayOff(String title) {
    return '오늘 휴교: $title';
  }

  @override
  String parentPicksUpToday(String name) {
    return '오늘 하교 보호자: $name';
  }

  @override
  String get parentAtTheGate => '교문에서';

  @override
  String parentHomeworkDue(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '마감 숙제 $count개',
      zero: '마감 숙제 없음',
    );
    return '$_temp0';
  }

  @override
  String get parentLatestGrades => '최근 성적';

  @override
  String parentBehaviourPoints(int points) {
    return '$points점';
  }

  @override
  String get parentLibraryBooks => '도서관 도서';

  @override
  String parentBookDue(String date) {
    return '$date 반납';
  }

  @override
  String parentBookOverdue(String date) {
    return '$date부터 연체';
  }

  @override
  String get parentBusOnTheWay => '버스가 오는 중이에요';

  @override
  String get parentComing => '예정';

  @override
  String parentEverything(String name) {
    return '$name 학생의 모든 정보';
  }

  @override
  String get parentSlips => '동의서';

  @override
  String parentSlipsWaiting(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '서명 필요 $count건',
      zero: '서명할 것 없음',
    );
    return '$_temp0';
  }

  @override
  String get parentExcuses => '결석 사유서';

  @override
  String get parentExcusesSubtitle => '하루 또는 여러 날, 사유와 함께';

  @override
  String get parentPickup => '하교 보호자';

  @override
  String parentPickupPeople(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count명',
      zero: '등록된 사람 없음',
    );
    return '$_temp0';
  }

  @override
  String parentReportsCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count건 공유됨',
      zero: '공유된 것 없음',
    );
    return '$_temp0';
  }

  @override
  String slipDue(String date) {
    return '$date까지 답변';
  }

  @override
  String get slipClosed => '마감';

  @override
  String slipFee(String note) {
    return '비용: $note';
  }

  @override
  String get slipYes => '네, 동의합니다';

  @override
  String get slipNo => '아니요';

  @override
  String slipSignedYes(String name) {
    return '$name 님이 동의함';
  }

  @override
  String slipSignedNo(String name) {
    return '$name 님이 거절함';
  }

  @override
  String get slipNotAnswered => '미답변';

  @override
  String slipAgree(String child, String title) {
    return '$child 학생 참여: $title.';
  }

  @override
  String slipDecline(String child, String title) {
    return '$child 학생 불참: $title.';
  }

  @override
  String get slipYourName => '이름';

  @override
  String get slipSign => '서명';

  @override
  String get slipSigned => '서명했어요. 학교에서 답변을 확인해요.';

  @override
  String get slipsNone => '동의서가 없어요.';

  @override
  String get slipNameNeeded => '이름으로 서명해 주세요.';

  @override
  String get excuseNew => '결석 사유 제출';

  @override
  String get excuseFirstDay => '시작일';

  @override
  String get excuseLastDay => '종료일';

  @override
  String get excuseReason => '사유';

  @override
  String get excuseAddPhoto => '사유서 사진';

  @override
  String get excuseAddFile => 'PDF';

  @override
  String get excuseSend => '학교로 보내기';

  @override
  String get excuseSent => '보냈어요. 학교의 답변이 앱에 표시돼요.';

  @override
  String get excuseReasonNeeded => '사유를 작성해 주세요.';

  @override
  String get excusePending => '대기';

  @override
  String get excuseAccepted => '인정 결석';

  @override
  String get excuseDeclined => '주문 거절';

  @override
  String get excuseWithdrawn => '철회됨';

  @override
  String get excuseWithdraw => '철회';

  @override
  String get excusesNone => '보낸 사유서가 없어요.';

  @override
  String excuseSchoolNote(String note) {
    return '학교: $note';
  }

  @override
  String pickupIntro(String name) {
    return '$name 학생을 학교에서 데려갈 수 있는 사람이에요. 학교에서 교문에서 이 목록을 확인해요.';
  }

  @override
  String get pickupNone => '아직 등록된 사람이 없어요.';

  @override
  String get pickupAdd => '사람 추가';

  @override
  String get pickupName => '이름순';

  @override
  String get pickupRelation => '관계';

  @override
  String get pickupPhone => '휴대폰';

  @override
  String get pickupPhoto => '사진 추가';

  @override
  String get pickupRemove => '삭제';

  @override
  String get pickupSaved => '저장했어요. 학교에서 목록을 확인해요.';

  @override
  String get pickupNameNeeded => '이름을 적어 주세요.';

  @override
  String get pickupOneDay => '하루만';

  @override
  String get pickupOneDayIntro => '다른 사람이 데려가는 날이 있나요? 학교에 알려 주면 당일 현황판에 표시돼요.';

  @override
  String get pickupDay => '날짜';

  @override
  String get pickupNote => '학교에 남길 메모';

  @override
  String get pickupTell => '학교에 알리기';

  @override
  String get pickupTold => '학교에서 당일 현황판으로 확인해요.';

  @override
  String pickupNoteLine(String date, String name) {
    return '$date: $name';
  }

  @override
  String get pickupTakeBack => '회수';

  @override
  String get staffPayslips => '내 급여 명세서';

  @override
  String get payslipsNone => '아직 급여 명세서가 없어요. 학교에서 확정하면 여기에 표시돼요.';

  @override
  String get payslipsByHand => '학교는 급여를 직접 기록해요. 현금이나 계좌 이체로 지급한 뒤 여기에 적어요.';

  @override
  String get payslipUnpaid => '미지급';

  @override
  String get payslipPartPaid => '일부 지급';

  @override
  String get payslipPaid => '지급 완료';

  @override
  String payslipNetLine(String amount) {
    return '실수령 $amount';
  }

  @override
  String get payslipBase => '기본급';

  @override
  String get payslipBonus => '상여';

  @override
  String get payslipDeduction => '공제';

  @override
  String payslipAbsences(int count) {
    return '결근 ($count)';
  }

  @override
  String payslipLateness(int count) {
    return '지각 ($count)';
  }

  @override
  String get payslipAdvance => '가불 회수';

  @override
  String get payslipGross => '총급여';

  @override
  String get payslipDeductions => '공제액';

  @override
  String get payslipNet => '실수령액';

  @override
  String get payslipPaidSoFar => '유료';

  @override
  String get payslipLeft => '미지급액';

  @override
  String get payslipPayments => '지급 내역';

  @override
  String payslipCash(String date) {
    return '현금, $date';
  }

  @override
  String payslipBank(String date) {
    return '계좌 이체, $date';
  }

  @override
  String payslipDays(
    int working,
    int present,
    int absent,
    int late,
    int leave,
  ) {
    return '근무일 $working · 출근 $present · 결근 $absent · 지각 $late · 휴가 $leave';
  }

  @override
  String get payslipViewPdf => 'PDF 보기';

  @override
  String get payslipDownloadPdf => 'PDF 다운로드';

  @override
  String get payslipAdvances => '가불금';

  @override
  String payslipAdvanceLine(
    String amount,
    String date,
    String instalment,
    String left,
  ) {
    return '$date에 $amount 지급 · 월 $instalment · 잔액 $left';
  }

  @override
  String get uniRegister => '학기 수강 신청';

  @override
  String get uniTimetable => '내 시간표';

  @override
  String get uniResults => '성적 결과';

  @override
  String get uniTranscript => '성적 증명서';

  @override
  String get uniStudyPlan => '이수 계획';

  @override
  String get uniGpa => '평점';

  @override
  String uniCreditsOf(String earned, String required) {
    return '$required학점 중 $earned학점';
  }

  @override
  String uniCredits(String credits) {
    return '$credits학점';
  }

  @override
  String uniAdvisor(String name) {
    return '지도교수: $name';
  }

  @override
  String get uniNoProgram => '아직 교육과정이 없어요. 대학에서 추가해요.';

  @override
  String get uniStatusDraft => '미제출';

  @override
  String get uniStatusSubmitted => '지도교수 검토 중';

  @override
  String get uniStatusApproved => '승인됨';

  @override
  String get uniStatusReturned => '반려';

  @override
  String uniPhaseBefore(String date) {
    return '$date에 수강 신청 시작';
  }

  @override
  String uniPhaseOpen(String date) {
    return '$date까지 수강 신청 가능';
  }

  @override
  String uniPhaseDrop(String date) {
    return '$date까지 수강 취소 가능';
  }

  @override
  String get uniPhaseClosed => '이번 학기 수강 신청이 마감됐어요';

  @override
  String uniCreditsRange(String taken, String min, String max) {
    return '$taken학점 · 학기당 $min~$max학점';
  }

  @override
  String get uniMySections => '내 분반';

  @override
  String get uniOffered => '개설 분반';

  @override
  String get uniAdd => '추가';

  @override
  String get uniJoinWaitlist => '대기 신청';

  @override
  String get uniDrop => '수강 취소';

  @override
  String uniDropConfirm(String course) {
    return '$course 수강을 취소할까요?';
  }

  @override
  String uniSeatsLeft(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count자리 남음',
      zero: '마감',
    );
    return '$_temp0';
  }

  @override
  String get uniEnrolPending => '승인 대기 중';

  @override
  String get uniEnrolEnrolled => '수강 중';

  @override
  String get uniEnrolWaitlisted => '대기 명단';

  @override
  String get uniSubmit => '지도교수에게 보내기';

  @override
  String get uniSubmitted => '지도교수에게 보냈어요.';

  @override
  String uniAdvisorNote(String note) {
    return '지도교수: $note';
  }

  @override
  String get uniReadOnly => '수강 신청은 학생만 변경할 수 있어요.';

  @override
  String get uniNoSections => '이번 학기에는 아직 분반이 없어요.';

  @override
  String get uniNoLectures => '이번 학기에는 강의가 없어요.';

  @override
  String get uniNoLecturesToday => '오늘은 강의가 없어요.';

  @override
  String uniTermGpa(String gpa) {
    return '학기 평점 $gpa';
  }

  @override
  String get uniCumulative => '누적 평점';

  @override
  String get uniNoResults => '아직 결과가 없어요.';

  @override
  String get uniOpenPdf => 'PDF 열기';

  @override
  String get uniPlanDone => '완료';

  @override
  String get uniPlanInProgress => '학습 중';

  @override
  String get uniPlanLeft => '남음';

  @override
  String uniPlanCredits(
    String done,
    String inProgress,
    String left,
    String required,
  ) {
    return '$required학점 중 $done 완료 · $inProgress 수강 중 · $left 남음';
  }

  @override
  String uniYear(int year) {
    return '$year학년';
  }

  @override
  String get uniElective => '선택 과목';

  @override
  String uniStudents(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '수강생 $count명',
    );
    return '$_temp0';
  }

  @override
  String get uniAdvisees => '지도 학생';

  @override
  String uniAdviseesWaiting(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '수강 신청 $count건이 대기 중이에요',
      zero: '대기 중인 건이 없어요',
    );
    return '$_temp0';
  }

  @override
  String get uniNoTeaching => '이번 학기 담당 분반이 없어요. 대학에서 담당 교수로 지정해요.';

  @override
  String get uniPublished => '성적 공개됨';

  @override
  String get uniPublish => '성적 공개';

  @override
  String get uniPublishConfirm => '학생과 학부모가 성적을 확인하고 알림을 받아요.';

  @override
  String get uniSaveGrades => '성적 저장';

  @override
  String get uniGradesSaved => '성적을 저장했어요.';

  @override
  String get uniResultsPublished => '공개했어요. 학생에게 알렸어요.';

  @override
  String get uniMark => '점수 (%)';

  @override
  String get uniGrade => '등급';

  @override
  String get uniNoGrade => '등급 없음';

  @override
  String get uniApprove => '승인';

  @override
  String get uniSendBack => '반려';

  @override
  String get uniNoteHint => '학생에게 남길 메모(선택)';

  @override
  String get uniApproved => '승인했어요. 학생에게 알렸어요.';

  @override
  String get uniSentBack => '반려했어요. 학생에게 알렸어요.';

  @override
  String get uniNoAdvisees => '이번 학기에는 지도할 학생이 없어요.';

  @override
  String get uniAttendanceSaved => '출결을 저장했어요.';

  @override
  String get hubSignInIntro => '배달 회사에 등록된 휴대폰 번호 또는 이메일 주소로 로그인하세요.';

  @override
  String get hubCompaniesTitle => '내 회사';

  @override
  String get hubCompaniesIntro => '지금 배달할 회사를 선택하세요.';

  @override
  String get hubNoCompaniesTitle => '아직 회사가 없어요';

  @override
  String get hubNoCompaniesMessage =>
      '아직 내 번호나 이메일을 Yallapp Courier에 배달 기사로 등록한 회사가 없어요. 배달 회사에 등록을 요청한 뒤 다시 확인해 주세요.';

  @override
  String get hubCheckAgain => '다시 확인';

  @override
  String hubJobsWaiting(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '배달 $count건 대기 중',
      zero: '대기 중인 배달 없음',
    );
    return '$_temp0';
  }

  @override
  String get hubOffDuty => '근무 종료';

  @override
  String get hubPaused => '회사에서 일시 정지함';

  @override
  String hubPausedMessage(String company) {
    return '$company에서 배달 기사 계정을 일시 정지했어요. 다시 켜 달라고 요청해 주세요.';
  }

  @override
  String hubCompanyGone(String company) {
    return '$company은(는) 더 이상 소속 회사가 아니에요.';
  }

  @override
  String hubSessionEnded(String company) {
    return '$company 로그인이 만료됐어요. 목록에서 다시 열어 주세요.';
  }

  @override
  String get hubCompanyGroup => '회사';

  @override
  String get hubSwitchCompany => '회사 전환';

  @override
  String get hubSignOutMessage => 'Yallapp Courier와 이 휴대폰의 모든 회사에서 로그아웃돼요.';

  @override
  String hubOpening(String company) {
    return '$company 여는 중…';
  }

  @override
  String get hubDeleteAccount => 'Yallapp Courier 계정 삭제';

  @override
  String get hubDeleteAccountTitle => 'Yallapp Courier 계정을 삭제할까요?';

  @override
  String get hubDeleteAccountMessage =>
      '모든 휴대폰에서 로그아웃되고 모든 회사의 로그인이 종료돼요. 배달 기록은 각 회사가 보관하니, 해당 회사에 삭제를 요청해 주세요.';

  @override
  String get marketDeliverTo => '배달 주소';

  @override
  String get marketSearchHint => '식당, 메뉴, 식료품';

  @override
  String marketEta(int min, int max) {
    return '$min–$max분';
  }

  @override
  String get marketFreeDelivery => '무료 배달';

  @override
  String marketDeliveryFee(String fee) {
    return '배달비 $fee';
  }

  @override
  String get marketOutsideArea => '배달 불가 지역';

  @override
  String get marketOutsideAreaBanner => '이 가게는 해당 주소로 배달하지 않아요.';

  @override
  String get marketOutsideAreaMessage =>
      '이 가게는 해당 주소로 배달하지 않아요. 다른 주소를 선택하거나, 픽업이 가능하면 직접 가져가세요.';

  @override
  String marketMinOrder(String amount) {
    return '최소 $amount';
  }

  @override
  String get marketClub => '클럽';

  @override
  String get marketClubFree => '클럽 회원 무료';

  @override
  String get marketJoinClub => '가입';

  @override
  String get marketClubMember => '회원이에요';

  @override
  String get marketBusy => '주문 많음';

  @override
  String marketClosedOpens(String time) {
    return '영업 종료 · $time 오픈';
  }

  @override
  String get marketClosed => '영업 종료';

  @override
  String get marketOwnDelivery => '자체 배달';

  @override
  String get marketLiveTracking => '실시간 위치';

  @override
  String get marketSeeAll => '전체 보기';

  @override
  String get marketOrderAgain => '다시 주문';

  @override
  String marketCode(String code) {
    return '코드 $code';
  }

  @override
  String get marketAdd => '추가';

  @override
  String get marketPerKg => '/ kg';

  @override
  String get marketSoldOut => '품절';

  @override
  String marketKm(String km) {
    return '$km km';
  }

  @override
  String marketSearchVendor(String name) {
    return '$name 검색';
  }

  @override
  String get marketViewBasket => '장바구니 보기';

  @override
  String marketBasketItems(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '상품 $count개',
    );
    return '$_temp0';
  }

  @override
  String get marketSupportNote => '주문 관련 문의가 있나요? 고객센터가 언제든지 앱에서 답변해 드려요.';

  @override
  String get marketChoices => '옵션';

  @override
  String marketRatingsCount(String count) {
    return '($count)';
  }

  @override
  String get marketAisles => '코너';

  @override
  String get marketMenu => '메뉴';

  @override
  String get marketReviews => '리뷰';

  @override
  String get marketInfo => '정보';

  @override
  String marketHours(String hours) {
    String _temp0 = intl.Intl.selectLogic(hours, {
      'allDay': '24시간 영업',
      'other': '영업시간 $hours',
    });
    return '$_temp0';
  }

  @override
  String get marketNew => '신규';

  @override
  String get marketChooseAddress => '주소 선택';

  @override
  String get marketPerGram => '/ g';

  @override
  String get marketPerLitre => '/ L';

  @override
  String get marketKindRestaurant => '음식';

  @override
  String get marketKindGrocery => '마켓';

  @override
  String get marketKindShop => '상점';

  @override
  String marketPlaces(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count곳',
    );
    return '$_temp0';
  }

  @override
  String get marketNewBasketTitle => '장바구니를 새로 시작할까요?';

  @override
  String marketNewBasketMessage(String vendor) {
    return '장바구니에 $vendor의 상품이 있어요. 한 주문은 한 곳에서만 가능하므로 기존 상품이 삭제돼요.';
  }

  @override
  String get marketNewBasketConfirm => '새 장바구니';

  @override
  String get marketCheckoutTitle => '내 장바구니';

  @override
  String get marketEmptyBasketTitle => '장바구니가 비어 있어요';

  @override
  String get marketEmptyBasketMessage => '식당의 메뉴나 상점의 상품을 담아 보세요.';

  @override
  String get marketBrowse => '둘러보기';

  @override
  String get marketDelivery => '배달';

  @override
  String get marketPickup => '픽업';

  @override
  String get marketDeliverHere => '배달 주소';

  @override
  String get marketUseMyLocation => '내 위치 사용';

  @override
  String get marketAddressDetails => '건물, 층, 호수, 주변 랜드마크';

  @override
  String get marketNeedAddress => '먼저 배달 받을 곳을 선택하세요.';

  @override
  String get marketWhen => '일시';

  @override
  String get marketNow => '최대한 빨리';

  @override
  String get marketLater => '예약';

  @override
  String marketScheduledFor(String time) {
    return '$time 수령';
  }

  @override
  String get marketCoupon => '쿠폰 코드';

  @override
  String get marketApply => '적용';

  @override
  String get marketUseWallet => '지갑 잔액 사용';

  @override
  String get marketPayWith => '결제 수단';

  @override
  String get marketPayCash => '만나서 현금 결제';

  @override
  String get marketPayCashPickup => '픽업 시 현금 결제';

  @override
  String get marketPayCard => '카드';

  @override
  String get marketPayApplePay => 'Apple Pay';

  @override
  String get marketPayGooglePay => 'Google Pay';

  @override
  String get marketPayWallet => '지갑';

  @override
  String get marketNotes => '식당·상점에 남길 메모';

  @override
  String get marketIfMissing => '품절인 경우';

  @override
  String get marketIfMissingSimilar => '비슷한 상품으로 대체';

  @override
  String get marketIfMissingRemove => '빼기';

  @override
  String marketPlaceOrder(String total) {
    return '주문하기 · $total';
  }

  @override
  String get marketPricing => '총액 계산 중…';

  @override
  String get marketOrderSent => '주문을 보냈어요.';

  @override
  String get marketOrderPaid => '결제 완료. 주문이 식당·상점으로 전달되고 있어요.';

  @override
  String marketOrderTitle(String reference) {
    return '주문 $reference';
  }

  @override
  String get marketStatusAwaitingPayment => '결제 대기 중';

  @override
  String get marketStatusScheduled => '예약 주문';

  @override
  String get marketStatusPlaced => '식당·상점에 전달됨';

  @override
  String get marketStatusAccepted => '조리 중';

  @override
  String get marketStatusPicking => '상품 담는 중';

  @override
  String get marketStatusReady => '준비 완료';

  @override
  String get marketStatusOnTheWay => '이동 중';

  @override
  String get marketStatusDelivered => '배달 완료';

  @override
  String get marketStatusPickedUp => '픽업 완료';

  @override
  String get marketStatusRejected => '거절됨';

  @override
  String get marketStatusCancelled => '취소됨';

  @override
  String marketPickupCode(String code) {
    return '픽업 코드: $code';
  }

  @override
  String get marketCancelOrder => '주문 취소';

  @override
  String get marketPayAgain => '지금 결제';

  @override
  String get marketMyOrders => '내 주문';

  @override
  String get marketNoOrders => '아직 주문이 없어요';

  @override
  String marketTrackingCourier(String name) {
    return '$name 님이 주문을 배달하고 있어요';
  }

  @override
  String marketTrackingUpdated(String time) {
    return '$time 업데이트';
  }

  @override
  String get marketVendorDelivers => '이 주문은 식당·상점에서 직접 배달해요. 단계별 상황이 여기에 표시돼요.';

  @override
  String marketArrivesAt(String time) {
    return '$time경 도착';
  }

  @override
  String marketReadyAt(String time) {
    return '$time경 준비 완료';
  }

  @override
  String get marketReportProblem => '문제 신고';

  @override
  String get marketViewComplaint => '내 불편 접수';

  @override
  String get marketComplaintWindow =>
      '주문 도착 후 48시간까지 문제를 신고할 수 있어요. 고객센터가 앱에서 답변해 드려요.';

  @override
  String marketComplaintTitle(String reference) {
    return '불편 접수 $reference';
  }

  @override
  String get marketWhatHappened => '어떤 문제가 있었나요?';

  @override
  String get marketReasonLate => '늦게 도착했어요';

  @override
  String get marketReasonMissingItems => '빠진 상품이 있어요';

  @override
  String get marketReasonWrongItems => '다른 상품이 왔어요';

  @override
  String get marketReasonQuality => '품질이 좋지 않아요';

  @override
  String get marketReasonDamaged => '파손된 상태로 왔어요';

  @override
  String get marketReasonNotDelivered => '도착하지 않았어요';

  @override
  String get marketReasonChargedWrong => '결제 금액이 잘못됐어요';

  @override
  String get marketReasonCourier => '배달 기사 관련';

  @override
  String get marketReasonOther => '기타';

  @override
  String get marketWhichItems => '어떤 상품인가요?';

  @override
  String get marketTellUs => '상황을 알려 주세요';

  @override
  String get marketTellUsMore => '몇 글자 이상 적어 주세요.';

  @override
  String marketComplaintPhotos(int count) {
    return '사진 (5장 중 $count장)';
  }

  @override
  String get marketAddPhoto => '사진 추가';

  @override
  String get marketPhotoType => '8 MB 이하의 JPEG, PNG, WebP 사진을 선택해 주세요.';

  @override
  String get marketSendComplaint => '고객센터로 보내기';

  @override
  String get marketComplaintSent => '보냈어요. 고객센터의 답변이 여기에 표시돼요.';

  @override
  String get marketComplaintOpen => '보냄';

  @override
  String get marketComplaintInReview => '검토 중';

  @override
  String get marketComplaintWaiting => '답변이 필요해요';

  @override
  String get marketComplaintResolved => '해결됨';

  @override
  String get marketComplaintRejected => '환불 없이 종료';

  @override
  String marketDecisionRefund(String amount) {
    return '$amount 환불됨';
  }

  @override
  String marketDecisionPartial(String amount) {
    return '부분 환불: $amount';
  }

  @override
  String marketDecisionCompensation(String amount) {
    return '보상: $amount';
  }

  @override
  String get marketDecisionNone => '환불 없음';

  @override
  String get marketDecisionToPayment => '원결제 수단으로 환불';

  @override
  String get marketDecisionToWallet => '지갑에 적립';

  @override
  String marketDecisionToCoupon(String code) {
    return '쿠폰으로 지급: $code';
  }

  @override
  String get marketWriteToSupport => '고객센터에 메시지';

  @override
  String get marketSupport => '고객센터';

  @override
  String get marketYou => '나';

  @override
  String get marketComplaintClosed => '종료된 불편 접수예요.';

  @override
  String get marketWallet => '지갑';

  @override
  String get marketWalletBalance => '잔액';

  @override
  String get marketWalletNote => '다음 주문에 사용하세요. 현금으로 인출할 수 없어요.';

  @override
  String get marketWalletEmpty => '환불 및 고객센터 적립금이 여기에 표시돼요.';

  @override
  String marketClubJoinWith(String price) {
    return '가입 · $price';
  }

  @override
  String get marketClubPerMonth => '매월';

  @override
  String get marketClubPerYear => '매년';

  @override
  String marketClubActiveUntil(String date) {
    return '$date까지 회원';
  }

  @override
  String marketClubSaved(String amount) {
    return '지금까지 절약: $amount';
  }

  @override
  String get marketClubWaiting => '결제를 기다리는 중이에요. 확인되면 멤버십이 시작돼요.';

  @override
  String get marketClubPayAgain => '결제가 완료되지 않았어요. 다시 시도해 주세요.';

  @override
  String get marketClubNoRenew => '기간별로 따로 결제하며, 자동 갱신되지 않아요.';

  @override
  String get marketClubJoined => '클럽에 오신 것을 환영해요.';

  @override
  String get marketClubNone => '이 앱에는 아직 클럽이 없어요.';

  @override
  String get tabSearch => '검색';

  @override
  String get tabOrders => '주문 내역';

  @override
  String get tabClub => '클럽';

  @override
  String get marketSearchStart => '식당, 메뉴, 상점 상품을 검색해 보세요.';

  @override
  String get marketSearchTry => '먼저 둘러보기';

  @override
  String get marketSearchPlaces => '가게';

  @override
  String get marketSearchItems => '메뉴와 상품';

  @override
  String marketSearchNone(String query) {
    return '“$query” 검색 결과가 없어요.';
  }

  @override
  String get marketListEmptyTitle => '아직 주변에 등록된 곳이 없어요';

  @override
  String get marketListEmptyMessage => '다른 주소를 입력하거나 홈에서 전체를 둘러보세요.';

  @override
  String get tabVendor => '내 가게';

  @override
  String get tabVendorStock => '재고';

  @override
  String get notVendorTitle => '가게 직원용';

  @override
  String get notVendorMessage => '앱 운영자가 등록한 번호 또는 이메일로 로그인하세요.';

  @override
  String get vendorLater => '나중에';

  @override
  String get vendorPaused => '일시 중지: 주문 받지 않음';

  @override
  String get vendorPauseUntilBack => '주문을 다시 받을 때까지';

  @override
  String get vendorPauseNote => '예약 주문은 계속 들어와요.';

  @override
  String get vendorNoOrdersMessage => '새 주문이 알림음과 함께 여기에 표시돼요.';

  @override
  String vendorItems(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '상품 $count개',
    );
    return '$_temp0';
  }

  @override
  String get vendorItemsTitle => '상품';

  @override
  String vendorFor(String time) {
    return '$time 수령';
  }

  @override
  String vendorCollect(String amount) {
    return '현금 $amount 수금';
  }

  @override
  String get vendorCustomerNotes => '고객 메모';

  @override
  String get vendorDeliverTo => '배달 주소';

  @override
  String get vendorNoContact => '고객 관련 사항은 앱 고객센터에 문의하세요.';

  @override
  String get vendorRejectOutsideArea => '배달 지역 밖';

  @override
  String get vendorHandToDriver => '당사 기사에게 전달됨';

  @override
  String get vendorMarkDelivered => '배달 완료';

  @override
  String get vendorHandToCustomer => '고객이 픽업함';

  @override
  String get vendorHandedOver => '주문이 업데이트됐어요';

  @override
  String get vendorPickupCodeTitle => '고객 코드';

  @override
  String get vendorPickupCode => '4자리 코드';

  @override
  String get vendorStockSearch => '상품 검색';

  @override
  String get vendorOutOfStockOnly => '품절만 보기';

  @override
  String get vendorOutOfStock => '품절';

  @override
  String get vendorStockEmpty => '상품이 없어요';

  @override
  String get vendorPickItems => '상품 담기';

  @override
  String get vendorPickAgain => '담은 내용 변경';

  @override
  String get vendorPicked => '담음';

  @override
  String get vendorSubstituted => '대체함';

  @override
  String get vendorMissing => '없음';

  @override
  String get vendorPickedCount => '개수';

  @override
  String vendorPickedWeight(String unit) {
    return '무게 ($unit)';
  }

  @override
  String vendorWeightTolerance(int percent) {
    return '주문보다 최대 $percent% 초과 가능';
  }

  @override
  String get vendorIfMissingSimilar => '품절 시: 비슷한 상품';

  @override
  String get vendorIfMissingChosen => '품절 시: 고객이 선택한 상품';

  @override
  String get vendorIfMissingRemove => '품절 시: 제외';

  @override
  String get vendorBringChosen => '고객이 선택한 상품을 담으세요.';

  @override
  String get vendorChooseSubstitute => '상품 선택';

  @override
  String get vendorChangeSubstitute => '변경';

  @override
  String get vendorPickSave => '담은 내용 저장';

  @override
  String get vendorPickSaved => '저장했어요';

  @override
  String vendorPickNeedsAmount(String item) {
    return '$item 담은 양을 입력하세요.';
  }

  @override
  String vendorPickNeedsSubstitute(String item) {
    return '$item 대신 담을 상품을 선택하세요.';
  }

  @override
  String vendorLinePicked(String amount) {
    return '$amount 담음';
  }

  @override
  String vendorLineSubstituted(String item) {
    return '대체: $item';
  }

  @override
  String get vendorStatementsTitle => '정산 내역';

  @override
  String get vendorPreviousMonth => '이전 달';

  @override
  String get vendorNextMonth => '다음 달';

  @override
  String vendorStatementOrders(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '주문 $count건',
    );
    return '$_temp0';
  }

  @override
  String get vendorStatementEarns => '내 수익';

  @override
  String get vendorStatementCommission => '앱 수수료';

  @override
  String get vendorStatementDue => '받을 금액';

  @override
  String get vendorStatementYouOwe => '앱에 낼 금액';

  @override
  String get vendorStatementEmpty => '이번 달에 배달 완료된 주문이 없어요';

  @override
  String get vendorStatementOrdersTitle => '주문 내역';

  @override
  String vendorStatementDueEach(String amount) {
    return '받을 금액 $amount';
  }

  @override
  String get vendorStatementAdjustments => '환불 및 보상';

  @override
  String vendorAdjustmentRefund(String reference) {
    return '$reference 환불';
  }

  @override
  String vendorAdjustmentCompensation(String reference) {
    return '$reference 보상';
  }

  @override
  String get vendorPaidByYou => '가게 부담';

  @override
  String get vendorPaidByApp => '앱 부담';

  @override
  String get vendorComplaintsTitle => '불편 접수';

  @override
  String get vendorComplaintsEmptyTitle => '불편 접수가 없어요';

  @override
  String get vendorComplaintsEmptyMessage => '앱 고객센터에서 공유한 불편 접수가 여기에 표시돼요.';

  @override
  String vendorComplaintOrder(String reference) {
    return '주문 $reference';
  }

  @override
  String get schoolInStaffAppTitle => '업무는 교직원 앱에서 해요';

  @override
  String get schoolInStaffAppMessage =>
      '학교 선생님과 교직원은 교직원 앱을 사용해요. 같은 번호로 로그인하세요.';

  @override
  String get staffAppOnlyMessage =>
      '학교 선생님과 교직원용 앱이에요. 학생과 학부모는 학교 메인 앱을 사용하세요.';

  @override
  String get teacherAppOnly => '아카데미 강사용';

  @override
  String get teacherAppOnlyMessage => '아카데미 강사용 앱이에요. 수강생은 아카데미 메인 앱에서 학습해요.';

  @override
  String marketLateShort(int minutes) {
    return '약 $minutes분 지연';
  }

  @override
  String marketLateBanner(int minutes, String reason) {
    return '약 $minutes분 지연 중: $reason';
  }

  @override
  String get marketLateIncluded => '배달 및 픽업 시간에 반영돼요.';

  @override
  String get marketLateDemand => '주문 폭주';

  @override
  String get marketLateCouriers => '배달 기사 부족';

  @override
  String get marketLateWeather => '날씨';

  @override
  String get vendorLate => '지연 중';

  @override
  String get vendorLateTitle => '늦어지고 있나요?';

  @override
  String get vendorLateText =>
      '주문은 계속 받고 고객에게 더 오래 걸린다고 알려요. 배달 및 픽업 시간에 추가 시간이 반영돼요.';

  @override
  String get vendorLateMinutes => '추가 시간';

  @override
  String vendorLateExtra(int minutes) {
    return '+$minutes분';
  }

  @override
  String get vendorLateReason => '사유';

  @override
  String get vendorLateDemand => '주문 폭주';

  @override
  String get vendorLateCouriers => '배달 기사 부족';

  @override
  String get vendorLateWeather => '날씨';

  @override
  String get vendorLateOther => '기타';

  @override
  String get vendorLateNote => '직접 입력 (고객에게 보여요)';

  @override
  String get vendorLateFor => '적용 시간';

  @override
  String vendorLateForMinutes(int minutes) {
    return '$minutes분';
  }

  @override
  String vendorLateForHours(int hours) {
    String _temp0 = intl.Intl.pluralLogic(
      hours,
      locale: localeName,
      other: '$hours시간',
    );
    return '$_temp0';
  }

  @override
  String get vendorLateUntilEnd => '직접 끝낼 때까지';

  @override
  String get vendorLateSet => '고객에게 알리기';

  @override
  String get vendorLateEnd => '지연 종료';

  @override
  String vendorLateUntil(String time) {
    return '$time까지';
  }

  @override
  String get vendorHoursTitle => '영업시간 및 휴무일';

  @override
  String get vendorHoursNote =>
      '변경 사항은 앱에 바로 반영돼요. 앱 운영팀이 변경 내용을 보고 되돌릴 수 있어요.';

  @override
  String get vendorHoursWeek => '매주';

  @override
  String get vendorHoursHint =>
      '하루 최대 2개 시간대예요. 시간이 없는 날은 휴무이며, 마감 시간이 시작 시간보다 이르면 자정을 넘겨 영업해요.';

  @override
  String get vendorHoursClosed => '영업 종료';

  @override
  String get vendorHoursAdd => '시간 추가';

  @override
  String get vendorHoursRemove => '삭제';

  @override
  String get vendorPrepTitle => '조리·준비 시간';

  @override
  String get vendorPrepHint =>
      '보통 주문 준비에 걸리는 시간이에요. 고객의 배달 및 픽업 시간이 이 시간을 기준으로 계산돼요.';

  @override
  String get vendorDaysOff => '휴무일';

  @override
  String get vendorDaysOffHint =>
      '공휴일 등 하루 종일 쉬는 날이에요. 고객에게 휴무와 다시 여는 날이 표시돼요.';

  @override
  String get vendorDaysOffNone => '예정된 휴무일이 없어요.';

  @override
  String get vendorDaysOffAdd => '휴무일 추가';

  @override
  String get vendorHoursSave => '저장';

  @override
  String get vendorHoursSaved => '저장했어요. 고객에게 바로 표시돼요.';

  @override
  String get signInWithUsername => '아이디';

  @override
  String get username => '아이디';

  @override
  String get usernameHint => '영문자로 시작하는 3~30자의 영문자, 숫자, 점, 밑줄.';

  @override
  String get enterUsername => '영문자로 시작하는 3~30자의 영문자, 숫자, 점, 밑줄로 아이디를 만들어 주세요.';

  @override
  String get signInIntroPasswordStudio => '비밀번호로 로그인하세요.';

  @override
  String get forgotPasswordTitle => '비밀번호를 잊으셨나요?';

  @override
  String get forgotPasswordIntro =>
      '계정의 이메일 주소나 전화번호를 입력하세요. 새 비밀번호를 설정할 인증번호를 보내 드려요.';

  @override
  String get newPasswordTitle => '새 비밀번호 설정';

  @override
  String get newPassword => '새 비밀번호';

  @override
  String get confirmPassword => '비밀번호 다시 입력';

  @override
  String get passwordsDontMatch => '비밀번호가 일치하지 않아요.';

  @override
  String get saveAndSignIn => '저장하고 로그인';

  @override
  String get signInWithCodeInstead => '인증번호로 로그인';

  @override
  String get signInWithPasswordInstead => '비밀번호로 로그인';

  @override
  String get createAnAccount => '계정 만들기';

  @override
  String get newHereQuestion => '처음이신가요?';

  @override
  String get createAccountIntroCode =>
      '인증번호를 보내 전화번호나 이메일 주소를 확인한 뒤 비밀번호를 설정해요.';

  @override
  String get changePassword => '비밀번호 변경';

  @override
  String get currentPassword => '현재 비밀번호';

  @override
  String get enterCurrentPassword => '현재 비밀번호를 입력해 주세요.';

  @override
  String get passwordChanged => '비밀번호가 변경됐어요. 다른 휴대폰에서는 로그아웃됐어요.';

  @override
  String get showPassword => '비밀번호 표시';

  @override
  String get hidePassword => '비밀번호 숨기기';

  @override
  String newPasswordIntro(int min) {
    return '$min자 이상 입력하세요. 다른 휴대폰에서는 로그아웃돼요.';
  }

  @override
  String passwordTooShort(int min) {
    return '$min자 이상';
  }

  @override
  String get accountMemberCard => '회원 카드';

  @override
  String accountPointsWorth(String value) {
    return '$value 상당';
  }

  @override
  String accountPointsToUse(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count포인트만 더 모으면 사용할 수 있어요',
    );
    return '$_temp0';
  }

  @override
  String studioGreetingMorning(String name) {
    return '좋은 아침이에요, $name 님';
  }

  @override
  String studioGreetingEvening(String name) {
    return '좋은 저녁이에요, $name 님';
  }

  @override
  String get studioGreetingMorningAlone => '좋은 아침이에요';

  @override
  String get studioGreetingEveningAlone => '좋은 저녁이에요';

  @override
  String learningLessonOf(int current, int total) {
    return '학습 중 · $total개 중 $current번째 강의';
  }

  @override
  String learningMinutesLeft(int minutes) {
    return '$minutes분 남음';
  }

  @override
  String get learningStreakTitle => '연속 학습';

  @override
  String learningStreakDays(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '일',
    );
    return '$_temp0';
  }

  @override
  String get learningLiveTitle => '라이브 수업';

  @override
  String learningLiveNow(String time) {
    return '지금 · $time';
  }

  @override
  String learningLiveInMinutes(int minutes, String time) {
    return '$minutes분 후 · $time';
  }

  @override
  String learningLiveInHours(int hours, String time) {
    return '$hours시간 후 · $time';
  }

  @override
  String learningLiveOn(String day, String time) {
    return '$day · $time';
  }

  @override
  String get learningWeekTitle => '이번 주';

  @override
  String learningWeekUp(int percent) {
    return '지난주 대비 +$percent%';
  }

  @override
  String learningWeekDown(int percent) {
    return '지난주 대비 −$percent%';
  }

  @override
  String learningHoursMinutes(int hours, int minutes) {
    return '$hours시간 $minutes분';
  }

  @override
  String learningMinutesOnly(int minutes) {
    return '$minutes분';
  }

  @override
  String learningLessonShort(int current, int total) {
    return '강의 $current/$total';
  }

  @override
  String learningLiveAt(String time) {
    return '$time 라이브';
  }

  @override
  String get learningLiveNowShort => '지금 라이브';

  @override
  String get learningStreakShort => '연속 학습';

  @override
  String itemRating(String rating) {
    return '5점 만점에 $rating점';
  }

  @override
  String get exploreSearchHint => '강좌, 기술 또는 강사';

  @override
  String get freeCourses => '무료';

  @override
  String get courseBadgeNew => '신규';

  @override
  String get courseBadgeBestseller => '베스트셀러';

  @override
  String get certifiedCertificate => '공인 수료증';

  @override
  String get aboutCourse => '강좌 소개';

  @override
  String get courseQuestions => '질문';

  @override
  String saveShare(int percent) {
    return '$percent% 절약';
  }

  @override
  String get joinNow => '지금 가입';

  @override
  String lessonsDoneOf(int done, int total) {
    return '$done/$total';
  }

  @override
  String certificatesCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '수료증 $count개',
    );
    return '$_temp0';
  }

  @override
  String get certificatesReady => '다운로드 가능';

  @override
  String get myCoursesLearning => '학습 중';

  @override
  String get myCoursesFinished => '완료';

  @override
  String get myCoursesSaved => '저장됨';

  @override
  String statCourses(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '강좌',
    );
    return '$_temp0';
  }

  @override
  String statCertificates(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '수료증',
    );
    return '$_temp0';
  }

  @override
  String statHours(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '시간',
    );
    return '$_temp0';
  }

  @override
  String get darkModeSwitch => '다크 모드';

  @override
  String get lessonFiles => '파일';

  @override
  String get lessonOverview => '개요';

  @override
  String get upNext => '다음';

  @override
  String get quizOpensAfter => '이 강의 후에 열려요';

  @override
  String get signInPhoneTitle => '휴대폰으로 로그인';

  @override
  String get signInEmailTitle => '이메일로 로그인';

  @override
  String get signInCodeNote => '비밀번호 없이 로그인할 수 있도록 인증번호를 보내 드려요.';

  @override
  String get newAccountShort => '새 계정';

  @override
  String get signInCodeShort => '코드';

  @override
  String get emailShort => '이메일';

  @override
  String get verificationCodeTitle => '인증번호';

  @override
  String codeSentDigits(int count, String number) {
    return '$number(으)로 $count자리 인증번호를 보냈어요';
  }

  @override
  String get didntGetCode => '인증번호를 못 받으셨나요?';

  @override
  String get resendCode => '재전송';

  @override
  String get confirmAndSignIn => '확인하고 로그인';

  @override
  String get courseCartTitle => '장바구니';

  @override
  String courseCartCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '강좌 $count개',
    );
    return '$_temp0';
  }

  @override
  String get courseCartEmpty => '선택한 강좌가 여기에 표시돼요.';

  @override
  String get subtotalShort => '상품 금액';

  @override
  String payAmountSecurely(String amount) {
    return '$amount 안전 결제';
  }

  @override
  String get cardAtCheckout => '카드 정보는 보안 결제 페이지에서 입력해요';

  @override
  String get chooseCard => '카드 선택';

  @override
  String get anotherCard => '결제 페이지에서 다른 카드 사용';

  @override
  String get webPageMediaRefused =>
      '이 페이지에서 사용할 수 있도록 휴대폰 설정에서 카메라와 마이크를 허용해 주세요.';

  @override
  String get launchWelcome => '환영합니다';

  @override
  String liveOrderPlaced(String place) {
    return '$place에 주문이 접수됐어요';
  }

  @override
  String liveOrderCooking(String place, String dish) {
    return '$place에서 $dish을(를) 준비하고 있어요';
  }

  @override
  String liveOrderReady(String dish) {
    return '$dish이(가) 배달 기사를 기다리고 있어요';
  }

  @override
  String liveOrderOnTheWay(String dish) {
    return '$dish이(가) 가는 중이에요';
  }

  @override
  String liveOrderPicking(String place) {
    return '$place에서 주문을 준비하고 있어요';
  }

  @override
  String liveMarketReady(String place) {
    return '$place의 주문이 준비됐어요';
  }

  @override
  String liveMarketOnTheWay(String place) {
    return '$place의 주문이 가는 중이에요';
  }

  @override
  String get liveOrderMin => '분';

  @override
  String marketMinutes(String min) {
    return '$min분';
  }

  @override
  String studioTrackWaiting(String reference) {
    return '$reference: 배달 기사 배정 대기 중';
  }

  @override
  String studioTrackAssigned(String reference) {
    return '$reference: 배달 기사 배정됨';
  }

  @override
  String studioTrackPickedUp(String reference) {
    return '$reference: 픽업 완료';
  }

  @override
  String studioTrackOnTheWay(String reference) {
    return '$reference: 이동 중';
  }

  @override
  String studioTrackBringing(String courier, String place) {
    return '$courier 님이 $place(으)로 배달하고 있어요';
  }

  @override
  String studioTrackTo(String place) {
    return '목적지: $place';
  }

  @override
  String get studioTrackButton => '조회';

  @override
  String studioRideArriving(int minutes) {
    return '$minutes분 후 도착';
  }

  @override
  String get studioRideComing => '기사가 오고 있어요';

  @override
  String get studioRideHere => '기사가 도착했어요';

  @override
  String studioRideOnBoard(String place) {
    return '$place(으)로 가는 중';
  }

  @override
  String get studioRideSearching => '기사를 찾는 중';

  @override
  String studioRideCall(String name) {
    return '$name 님에게 전화';
  }

  @override
  String studioSchoolMorning(String name) {
    return '좋은 아침이에요,\n$name 가족';
  }

  @override
  String studioSchoolEvening(String name) {
    return '좋은 저녁이에요,\n$name 가족';
  }

  @override
  String studioSchoolCheckedIn(String name, String time) {
    return '$name 학생이 $time에 등교했어요';
  }

  @override
  String studioSchoolLeft(String name, String time) {
    return '$name 학생이 $time에 하교했어요';
  }

  @override
  String studioSchoolNotYet(String name) {
    return '$name 학생은 아직 등교 전이에요';
  }

  @override
  String studioSchoolAway(String name) {
    return '$name 학생은 오늘 결석이에요';
  }

  @override
  String get studioSchoolOnTime => '정시 · 교문';

  @override
  String get studioSchoolLate => '지각 · 교문';

  @override
  String studioSchoolNow(String subject, String teacher) {
    return '지금 · $subject, $teacher 선생님';
  }

  @override
  String studioSchoolNowAlone(String subject) {
    return '지금 · $subject';
  }

  @override
  String studioSchoolNext(String subject, String time) {
    return '다음: $time $subject';
  }

  @override
  String studioSchoolFirst(String subject, String time) {
    return '첫 수업 · $time $subject';
  }

  @override
  String get studioSchoolLastLesson => '오늘의 마지막 수업';

  @override
  String get studioSchoolLessonsOver => '오늘 수업이 끝났어요';

  @override
  String studioSchoolLessonsEnded(String time) {
    return '마지막 수업은 $time에 끝났어요';
  }

  @override
  String studioSchoolBusLeaves(String time) {
    return '하교 버스 $time 출발';
  }

  @override
  String studioSchoolBusComing(String minutes) {
    return '버스 오는 중 · $minutes분';
  }

  @override
  String studioSchoolBusRoute(String route, String stop) {
    return '$route · $stop 정류장';
  }

  @override
  String studioSchoolOnBus(String name) {
    return '$name 학생이 버스에 탔어요';
  }

  @override
  String get studioSchoolFollowBus => '버스 위치 보기';

  @override
  String get studioSchoolMinutes => '분';

  @override
  String get studioSchoolDayOff => '오늘은 학교가 쉬어요';

  @override
  String get travelTabExplore => '탐색';

  @override
  String get travelTabStays => '숙소';

  @override
  String get travelTabFlights => '항공';

  @override
  String get travelTabTrips => '여행';

  @override
  String get travelTabSaved => '저장됨';

  @override
  String get travelTabBookings => '예약 내역';

  @override
  String get travelTabAlerts => '가격 알림';

  @override
  String get travelTabSearch => '검색';

  @override
  String get travelTabHelp => '도움말';

  @override
  String get travelMorning => '좋은 아침이에요';

  @override
  String get travelAfternoon => '좋은 오후예요';

  @override
  String get travelEvening => '좋은 저녁이에요';

  @override
  String travelGreeting(String part, String name) {
    return '$part, $name';
  }

  @override
  String get travelExploreTitle => '다음 이야기는 어디에서 시작될까요?';

  @override
  String get travelHeroPhoto => '떠나고 싶은 곳';

  @override
  String get travelStayFlight => '숙소 + 항공';

  @override
  String get travelFrom => '출발';

  @override
  String get travelTo => '도착';

  @override
  String get travelWhereTo => '어디로 갈까요?';

  @override
  String get travelAnywhere => '어디든';

  @override
  String get travelDates => '날짜';

  @override
  String travelDatesNights(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '날짜 · $count박',
    );
    return '$_temp0';
  }

  @override
  String get travelTravellers => '여행객';

  @override
  String get travelGuestsLabel => '투숙객';

  @override
  String get travelRoomsLabel => '객실';

  @override
  String get travelTravellersLabel => '여행객';

  @override
  String get travelPeopleLabel => '인원';

  @override
  String get travelNightsLabel => '숙박 수';

  @override
  String get travelFindTrip => '여행 찾기';

  @override
  String get travelSearchStays => '숙소 검색';

  @override
  String get travelSearchFlights => '항공권 검색';

  @override
  String get travelTogether => '항공 + 호텔을 한 번에';

  @override
  String get travelOneBooking => '한 번의 예약, 하나의 가격';

  @override
  String get travelTrending => '이번 달 인기 여행지';

  @override
  String get travelSeeAll => '전체 보기';

  @override
  String travelTripFrom(String price) {
    return '숙소 + 항공 $price부터';
  }

  @override
  String travelNightFrom(String price) {
    return '1박 $price부터';
  }

  @override
  String travelHotelsCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '호텔 $count곳',
    );
    return '$_temp0';
  }

  @override
  String travelAlertDropped(String route, String amount) {
    return '$route $amount 인하';
  }

  @override
  String travelAlertNow(String price) {
    return '가격 알림 · 현재 $price부터';
  }

  @override
  String get travelPriceAlerts => '가격 알림';

  @override
  String get travelMember => '회원';

  @override
  String travelMemberPrices(int percent) {
    return '회원가 · −$percent%';
  }

  @override
  String travelMemberOff(int percent) {
    return '회원가 · −$percent%';
  }

  @override
  String get travelMemberPrice => '회원가';

  @override
  String get travelStaysTitle => '잊지 못할 곳에서';

  @override
  String get travelStaysTitleEnd => '머물러 보세요.';

  @override
  String get travelFlightsTitle => '하늘길 전체를';

  @override
  String get travelFlightsTitleEnd => '한 번의 검색으로.';

  @override
  String get travelAll => '전체';

  @override
  String travelFeaturedIn(String city) {
    return '추천 · $city';
  }

  @override
  String travelPerNight(String price) {
    return '$price / 1박';
  }

  @override
  String get travelReturn => '왕복';

  @override
  String get travelOneWay => '편도';

  @override
  String get travelDepart => '가는 날';

  @override
  String get travelSwap => '바꾸기';

  @override
  String get travelDirectOnly => '직항만';

  @override
  String travelAdults(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '성인 $count명',
    );
    return '$_temp0';
  }

  @override
  String travelAdultsEconomy(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '성인 $count명 · 일반석',
    );
    return '$_temp0';
  }

  @override
  String travelGuests(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '투숙객 $count명',
    );
    return '$_temp0';
  }

  @override
  String travelRooms(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '객실 $count개',
    );
    return '$_temp0';
  }

  @override
  String travelGuestsRooms(int guests, int rooms) {
    String _temp0 = intl.Intl.pluralLogic(
      rooms,
      locale: localeName,
      other: '$guests · 객실 $rooms개',
    );
    return '$_temp0';
  }

  @override
  String travelPeople(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count명',
    );
    return '$_temp0';
  }

  @override
  String travelTravellersCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '여행객 $count명',
    );
    return '$_temp0';
  }

  @override
  String travelNights(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count박',
    );
    return '$_temp0';
  }

  @override
  String get travelPickDates => '날짜를 선택하면 가격이 표시돼요.';

  @override
  String get travelLess => '빼기';

  @override
  String get travelMore => '더하기';

  @override
  String get travelDone => '완료';

  @override
  String get travelChoose => '선택';

  @override
  String get travelSearchPlaces => '도시 또는 공항';

  @override
  String get travelNoPlaces => '검색 결과가 없어요. 다른 이름을 입력해 보세요.';

  @override
  String get travelAmenityPool => '수영장';

  @override
  String get travelAmenitySpa => '스파';

  @override
  String get travelAmenityWifi => '무료 Wi-Fi';

  @override
  String get travelAmenityBreakfast => '조식';

  @override
  String get travelAmenityShuttle => '공항 셔틀';

  @override
  String get travelAmenityGym => '헬스장';

  @override
  String get travelAmenityParking => '주차장';

  @override
  String get travelAmenityBeach => '해변';

  @override
  String get travelAmenityRestaurant => '식당';

  @override
  String get travelAmenityBar => '바';

  @override
  String get travelAmenityAirConditioning => '에어컨';

  @override
  String get travelAmenityFamily => '가족 객실';

  @override
  String get travelAmenityPets => '반려동물 동반 가능';

  @override
  String get travelAmenityAccessible => '장애인 편의시설';

  @override
  String get travelAmenityKitchen => '주방';

  @override
  String get travelAmenityView => '전망';

  @override
  String get travelKindResort => '리조트';

  @override
  String get travelKindBoutique => '부티크 호텔';

  @override
  String get travelKindApartments => '아파트형 숙소';

  @override
  String get travelKindVilla => '빌라';

  @override
  String get travelKindHostel => '호스텔';

  @override
  String get travelKindGuesthouse => '게스트하우스';

  @override
  String get travelKindHotel => '호텔';

  @override
  String get travelBoardBreakfast => '조식 포함';

  @override
  String get travelBoardHalf => '조식·석식 포함';

  @override
  String get travelBoardFull => '삼시 세끼 포함';

  @override
  String get travelBoardAll => '올 인클루시브';

  @override
  String get travelBoardRoomOnly => '객실만';

  @override
  String get travelStatusOnTime => '정시';

  @override
  String get travelStatusDelayed => '지연';

  @override
  String get travelStatusBoarding => '탑승 중';

  @override
  String get travelStatusDeparted => '출발함';

  @override
  String get travelStatusLanded => '착륙함';

  @override
  String get travelStatusCancelled => '취소됨';

  @override
  String get travelStatusScheduled => '예정';

  @override
  String get travelRequestLate => '늦은 도착';

  @override
  String get travelRequestEarly => '이른 도착';

  @override
  String get travelRequestHighFloor => '고층';

  @override
  String get travelRequestQuiet => '조용한 객실';

  @override
  String get travelRequestPickup => '공항 픽업';

  @override
  String get travelRequestTwin => '트윈 침대';

  @override
  String get travelRequestAccessible => '장애인 객실';

  @override
  String travelLineNights(int count, String unit) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count박 × $unit',
    );
    return '$_temp0';
  }

  @override
  String travelLineFare(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '운임 · 여행객 $count명',
    );
    return '$_temp0';
  }

  @override
  String get travelLineSeats => '좌석';

  @override
  String travelLineBags(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '추가 수하물 $count개',
    );
    return '$_temp0';
  }

  @override
  String travelLineMeals(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '기내식 $count개',
    );
    return '$_temp0';
  }

  @override
  String get travelLineTransfer => '공항 이동';

  @override
  String get travelLineTaxes => '세금 및 수수료';

  @override
  String get travelLineMember => '회원가';

  @override
  String get travelLineBundle => '숙소 + 항공 할인';

  @override
  String get travelLineChangeFee => '변경 수수료';

  @override
  String get travelSaveHotel => '저장';

  @override
  String get travelUnsave => '저장 목록에서 삭제';

  @override
  String get travelScoreExceptional => '최고';

  @override
  String get travelScoreSuperb => '훌륭해요';

  @override
  String get travelScoreVeryGood => '매우 좋음';

  @override
  String get travelScoreGood => '좋음';

  @override
  String get travelScorePleasant => '만족';

  @override
  String travelReviews(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '리뷰 $count개',
    );
    return '$_temp0';
  }

  @override
  String travelStars(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count성급',
    );
    return '$_temp0';
  }

  @override
  String get travelFreeCancellation => '무료 취소';

  @override
  String travelNightsTaxes(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count박, 세금 포함',
    );
    return '$_temp0';
  }

  @override
  String travelNightsAtHotel(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count박 · 호텔에서 결제',
    );
    return '$_temp0';
  }

  @override
  String get travelANight => '1박';

  @override
  String travelStaysCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '숙소 $count곳',
      zero: '숙소 없음',
    );
    return '$_temp0';
  }

  @override
  String travelSortedBy(String sort) {
    return '$sort 정렬';
  }

  @override
  String get travelSort => '정렬';

  @override
  String get travelSortRecommended => '추천순';

  @override
  String get travelSortPrice => '낮은 가격순';

  @override
  String get travelSortScore => '투숙객 평점';

  @override
  String get travelSortStars => '성급';

  @override
  String get travelSuperbPlus => '최고 9+';

  @override
  String get travelShowMap => '지도';

  @override
  String get travelBackToList => '목록';

  @override
  String travelMapCount(int count, int nights) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '숙소 $count곳 · $nights박 총액',
      zero: '숙소 없음',
    );
    return '$_temp0';
  }

  @override
  String travelPinNights(String price, int nights) {
    String _temp0 = intl.Intl.pluralLogic(
      nights,
      locale: localeName,
      other: '$price · $nights박',
    );
    return '$_temp0';
  }

  @override
  String get travelView => '보기';

  @override
  String travelPhotosCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '사진 $count장',
    );
    return '$_temp0';
  }

  @override
  String travelQuoteBy(String name, String stayed) {
    return '$name · $stayed 투숙';
  }

  @override
  String get travelOverall => '종합';

  @override
  String get travelScoreStaff => '교직원';

  @override
  String get travelScoreClean => '청결도';

  @override
  String get travelScoreLocation => '위치';

  @override
  String get travelScoreValue => '가격 대비 만족도';

  @override
  String travelCheckInOut(String checkIn, String checkOut) {
    return '체크인 $checkIn부터 · 체크아웃 $checkOut까지';
  }

  @override
  String get travelChooseRoom => '객실 선택';

  @override
  String get travelChooseYourRoom => '객실을 선택하세요';

  @override
  String get travelFromANight => '1박 최저가';

  @override
  String travelSleeps(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '최대 $count명',
    );
    return '$_temp0';
  }

  @override
  String travelLeftAtPrice(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '이 가격 객실 $count개 남음',
    );
    return '$_temp0';
  }

  @override
  String get travelMostChosen => '가장 많이 선택';

  @override
  String get travelSoldOut => '선택한 날짜는 매진이에요';

  @override
  String get travelNoRooms => '이 날짜에는 예약 가능한 객실이 없어요.';

  @override
  String get travelNonRefundable => '환불 불가';

  @override
  String travelFreeCancelUntil(String day) {
    return '$day까지 무료 취소';
  }

  @override
  String get travelPayNowOrAtHotel => '지금 또는 호텔에서 결제';

  @override
  String get travelPayAtHotel => '호텔에서 결제';

  @override
  String get travelPayNow => '지금 결제';

  @override
  String get travelReserve => '예약';

  @override
  String get travelTotalPrice => '총 금액';

  @override
  String get travelNoStays => '숙소를 찾지 못했어요';

  @override
  String get travelNoStaysText => '다른 날짜를 선택하거나 필터를 줄여 보세요.';

  @override
  String get travelNoSaved => '아직 저장한 숙소가 없어요';

  @override
  String get travelNoSavedText => '숙소의 하트를 누르면 여기에 저장돼요.';

  @override
  String get travelSavedSignIn => '로그인하고 저장한 숙소 보기';

  @override
  String get travelSavedSignInText => '저장한 숙소는 모든 휴대폰에서 볼 수 있어요.';

  @override
  String get travelMessageHotel => '호텔에 메시지';

  @override
  String get travelDirect => '직항';

  @override
  String travelStops(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '경유 $count회',
    );
    return '$_temp0';
  }

  @override
  String travelStopsVia(int count, String via) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '경유 $count회 · $via',
    );
    return '$_temp0';
  }

  @override
  String travelViaTime(String via, String time) {
    return '$via 경유 · $time';
  }

  @override
  String travelDuration(int hours, String minutes) {
    return '$hours시간 $minutes분';
  }

  @override
  String travelBothWays(String stops) {
    return '왕복 $stops';
  }

  @override
  String get travelCalendar => '캘린더';

  @override
  String get travelPriceGraph => '가격 그래프';

  @override
  String travelReturnPricesFor(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count명 왕복 요금 · 일반석',
    );
    return '$_temp0';
  }

  @override
  String travelOneWayPricesFor(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count명 편도 요금 · 일반석',
    );
    return '$_temp0';
  }

  @override
  String get travelPreviousMonth => '이전 달';

  @override
  String get travelNextMonth => '다음 달';

  @override
  String get travelLowest => '최저';

  @override
  String get travelAverage => '평균';

  @override
  String get travelHigher => '높음';

  @override
  String travelLeaveInstead(String day, String saving) {
    return '$day에 출발하면 $saving 절약';
  }

  @override
  String travelSameNights(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '같은 $count박',
    );
    return '$_temp0';
  }

  @override
  String travelFromPerPerson(String price) {
    return '1인당 $price부터';
  }

  @override
  String get travelShowFlights => '항공편 보기';

  @override
  String get travelNoFlightsMonth => '이번 달에는 항공편이 없어요';

  @override
  String get travelPricesAre => '이 날짜의 가격은';

  @override
  String get travelLow => '낮은 편';

  @override
  String get travelHigh => '높은 편';

  @override
  String get travelTypical => '보통';

  @override
  String get travelForYourDates => '이에요';

  @override
  String travelUsually(String from, String to) {
    return '이 날짜의 평소 가격은 $from~$to';
  }

  @override
  String get travelBest => '추천';

  @override
  String get travelCheapest => '최저가';

  @override
  String get travelFastest => '최단 시간';

  @override
  String get travelTrack => '조회';

  @override
  String get travelTracking => '가격이 내려가면 알려 드릴게요.';

  @override
  String get travelSignInToWatch => '로그인하고 가격 알림 받기';

  @override
  String get travelPerPerson => '1인당';

  @override
  String get travelPerPersonReturn => '1인당 왕복';

  @override
  String get travelFreeChanges => '무료 변경';

  @override
  String get travelCabinOnly => '기내 수하물만';

  @override
  String travelCabinBag(int kg) {
    return '기내 + 위탁 수하물 $kg kg';
  }

  @override
  String get travelNoFlights => '항공편을 찾지 못했어요';

  @override
  String get travelNoFlightsText => '다른 날짜나 공항을 선택해 보세요.';

  @override
  String get travelOut => '가는 편';

  @override
  String get travelWifi => 'Wi-Fi';

  @override
  String get travelMeal => '기내식';

  @override
  String travelTerminal(String terminal) {
    return '$terminal 터미널';
  }

  @override
  String get travelChooseFare => '운임 선택';

  @override
  String get travelBestValue => '가성비 최고';

  @override
  String travelSeatsLeft(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count석 남음',
    );
    return '$_temp0';
  }

  @override
  String travelCabinKg(int kg) {
    return '기내 수하물 $kg kg';
  }

  @override
  String travelBagsKg(int count, int kg) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '위탁 수하물 $count개 · 각 $kg kg',
    );
    return '$_temp0';
  }

  @override
  String get travelNoCheckedBag => '위탁 수하물 없음';

  @override
  String travelChangeFor(String fee) {
    return '변경 수수료 $fee';
  }

  @override
  String get travelNoChanges => '변경 불가';

  @override
  String get travelFullRefund => '전액 환불';

  @override
  String get travelRefundAtFee => '수수료 차감 후 환불';

  @override
  String get travelNoRefund => '환불 불가';

  @override
  String get travelAnySeat => '모든 좌석 선택 포함';

  @override
  String get travelStandardSeat => '일반 좌석 선택 포함';

  @override
  String get travelSeatAtFee => '좌석 선택 유료';

  @override
  String travelFareTravellers(String fare, int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$fare · 여행객 $count명',
    );
    return '$_temp0';
  }

  @override
  String get travelChooseSeats => '좌석 선택';

  @override
  String get travelContinue => '계속';

  @override
  String get travelChooseFlightFirst => '먼저 항공편을 선택하세요';

  @override
  String travelSeatsOn(String route) {
    return '좌석 · $route';
  }

  @override
  String get travelSeatsAtAirport => '이 항공편은 공항에서 좌석을 배정해요';

  @override
  String get travelFree => '무료';

  @override
  String get travelTaken => '선택 불가';

  @override
  String travelExtraLegroom(String price) {
    return '넓은 좌석 · $price';
  }

  @override
  String travelSeatTaken(String id) {
    return '$id, 선택 불가';
  }

  @override
  String travelSeatExtra(String id) {
    return '$id, 넓은 좌석';
  }

  @override
  String travelSeatFee(String price) {
    return '이 운임의 좌석 선택 요금은 $price이에요';
  }

  @override
  String get travelSeatsNext => '건너뛰어도 돼요. 체크인 때 좌석이 배정돼요.';

  @override
  String get travelBagsMeals => '수하물 및 기내식';

  @override
  String get travelBagsMealsText => '지금 추가하면 공항보다 저렴해요.';

  @override
  String get travelExtraBags => '추가 위탁 수하물';

  @override
  String travelExtraBagsText(int legs) {
    String _temp0 = intl.Intl.pluralLogic(
      legs,
      locale: localeName,
      other: '항공편마다, 수하물 1개당',
    );
    return '$_temp0';
  }

  @override
  String get travelMeals => '기내식';

  @override
  String travelMealsText(int legs) {
    String _temp0 = intl.Intl.pluralLogic(
      legs,
      locale: localeName,
      other: '각 항공편 따뜻한 식사',
    );
    return '$_temp0';
  }

  @override
  String get travelAtAirport => '공항에서';

  @override
  String get travelNoTripFlight => '이 날짜에는 항공편이 없어요. 다른 날짜를 선택해 보세요.';

  @override
  String get travelNoTripStay => '이 날짜에 해당 도시에 예약 가능한 숙소가 없어요.';

  @override
  String get travelWatchTrip => '이 여행 가격 알림 받기';

  @override
  String get travelOnePrice => '하나의 가격';

  @override
  String travelOnePriceText(int count, int nights) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '여행객 $count명 · 항공, $nights박 숙박, 세금',
    );
    return '$_temp0';
  }

  @override
  String travelSave(String amount) {
    return '$amount 절약';
  }

  @override
  String get travelChange => '변경';

  @override
  String travelBagIncluded(int kg) {
    return '$kg kg 수하물 포함';
  }

  @override
  String get travelStay => '숙소';

  @override
  String get travelTransfer => '공항 이동';

  @override
  String travelTotalFor(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '여행객 $count명 총액',
    );
    return '$_temp0';
  }

  @override
  String get travelReserveTrip => '여행 예약';

  @override
  String get travelConfirmPay => '확인 및 결제';

  @override
  String get travelSecureCheckout => '보안 결제';

  @override
  String get travelGuest => '투숙객';

  @override
  String get travelTravellersAsPassport => '여행객 (여권과 동일하게)';

  @override
  String get travelSavedTraveller => '저장됨';

  @override
  String travelFirstName(int n) {
    return '이름 (여행객 $n)';
  }

  @override
  String get travelLastName => '성';

  @override
  String get travelNamesNeeded => '모든 여행객의 이름을 입력해 주세요.';

  @override
  String get travelAtHotelText => '지금 결제할 금액이 없어요. 호텔에서 결제해요.';

  @override
  String get travelPayNowText => '다음 단계의 보안 결제 페이지에서 결제해요.';

  @override
  String get travelConfirmAtHotel => '예약 확정';

  @override
  String travelConfirmAndPay(String total) {
    return '$total 확인 및 결제';
  }

  @override
  String get travelTotal => '합계';

  @override
  String travelFreeCancelUntilHotel(String day) {
    return '$day까지 무료 취소 · 전액 환불';
  }

  @override
  String get travelBooked => '예약 완료. 즐거운 여행 되세요!';

  @override
  String get travelTripsSignIn => '로그인하고 내 여행 보기';

  @override
  String get travelBookingsSignIn => '로그인하고 예약 내역 보기';

  @override
  String get travelTripsSignInText => '예약, 탑승권, 변경 사항을 한곳에서 확인하세요.';

  @override
  String get travelNoTrips => '아직 여행이 없어요';

  @override
  String get travelNoTripsText => '예약하면 여행이 여기에 표시돼요.';

  @override
  String get travelAwaitingPayment => '결제 대기';

  @override
  String get travelCancelled => '취소됨';

  @override
  String get travelCompleted => '완료';

  @override
  String get travelConfirmed => '확정됨';

  @override
  String get travelCheckIn => '체크인';

  @override
  String get travelBack => '뒤로';

  @override
  String travelTripsUpcoming(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '다음 여행 · $count건 예정',
    );
    return '$_temp0';
  }

  @override
  String get travelManage => '예약 관리';

  @override
  String travelStartsIn(int days, int hours) {
    String _temp0 = intl.Intl.pluralLogic(
      days,
      locale: localeName,
      other: '$days일 $hours시간 후 시작',
      zero: '$hours시간 후 시작',
    );
    return '$_temp0';
  }

  @override
  String travelPayDue(String amount) {
    return '$amount 납부';
  }

  @override
  String get travelReviewStay => '숙박 후기 남기기';

  @override
  String get travelTerminalLabel => '터미널';

  @override
  String get travelGate => '탑승구';

  @override
  String get travelSeatsLabel => '좌석';

  @override
  String get travelBoards => '탑승 시작';

  @override
  String get travelBoardingPasses => '탑승권';

  @override
  String get travelPassesLater => '출발 48시간 전에 열려요.';

  @override
  String travelPassOf(int n, int total) {
    return '$total개 중 $n번째';
  }

  @override
  String travelGateStatus(String gate, String status) {
    return '탑승구 $gate · $status';
  }

  @override
  String get travelSeat => '좌석';

  @override
  String get travelGroup => '그룹';

  @override
  String get travelPassenger => '탑승객';

  @override
  String get travelClass => '요금';

  @override
  String get travelPassCode => '탑승권 코드';

  @override
  String get travelWorksOffline => '오프라인에서도 사용 가능';

  @override
  String get travelKeptOffline => '이 휴대폰에 저장되어 인터넷 없이도 표시돼요.';

  @override
  String get travelChangeSeat => '좌석 변경';

  @override
  String travelPaid(String amount) {
    return '결제 금액: $amount';
  }

  @override
  String travelDue(String amount) {
    return '납부액: $amount';
  }

  @override
  String travelRefund(String amount) {
    return '환불: $amount';
  }

  @override
  String get travelChangeDates => '날짜 변경';

  @override
  String get travelChangeDatesText => '새 날짜에 객실이 비어 있으면 같은 객실로 예약돼요.';

  @override
  String get travelChanged => '예약이 변경됐어요.';

  @override
  String travelChangeSeatOn(String number) {
    return '$number 좌석 변경';
  }

  @override
  String travelSeatsOf(String seats) {
    return '좌석: $seats';
  }

  @override
  String get travelCancelTitle => '이 예약을 취소할까요?';

  @override
  String get travelCancelNoRefund => '이 예약은 환불되지 않아요.';

  @override
  String travelCancelRefund(String amount) {
    return '$amount을(를) 환불받아요.';
  }

  @override
  String get travelCancelBooking => '예약 취소';

  @override
  String get travelCancelledDone => '예약이 취소됐어요.';

  @override
  String travelCancelledRefund(String amount) {
    return '취소됨 · $amount 환불';
  }

  @override
  String travelTravellerN(int n) {
    return '여행객 $n';
  }

  @override
  String get travelTripCouple => '커플';

  @override
  String get travelTripFamily => '가족';

  @override
  String get travelTripFriends => '친구';

  @override
  String get travelTripSolo => '혼자';

  @override
  String get travelTripBusiness => '출장';

  @override
  String get travelReviewWords => '다른 투숙객에게 남길 한마디';

  @override
  String get travelSendReview => '리뷰 보내기';

  @override
  String get travelThanksReview => '리뷰를 남겨 주셔서 감사해요.';

  @override
  String get travelAlertsSignIn => '로그인하고 가격 알림 받기';

  @override
  String get travelAlertsSignInText => '선택한 노선을 지켜보다가 가격이 내려가면 알려 드려요.';

  @override
  String get travelAlertsEyebrow => '가격은 저희가 볼게요';

  @override
  String get travelNewAlert => '신규';

  @override
  String get travelNoAlerts => '아직 가격 알림이 없어요';

  @override
  String get travelNoAlertsText => '노선 알림을 설정하면 저렴해질 때 알려 드려요.';

  @override
  String travelAnywhereUnder(String price) {
    return '$price 이하 어디든';
  }

  @override
  String travelStayAndFlightTo(String city) {
    return '$city · 숙소 + 항공';
  }

  @override
  String travelFromCity(String city) {
    return '$city 출발';
  }

  @override
  String get travelAnyDates => '날짜 무관';

  @override
  String travelAnyDatesIn(String month) {
    return '$month 중 아무 날';
  }

  @override
  String travelChangeSince(String change) {
    return '지금까지 $change';
  }

  @override
  String get travelNothingOnSale => '지금은 특가가 없어요';

  @override
  String get travelFewSeatsAtPrice => '이 가격의 좌석이 얼마 남지 않았어요.';

  @override
  String get travelPriceDropped => '가격이 내렸어요.';

  @override
  String get travelWeWatch => '매일 가격을 확인해 내려가면 알려 드려요.';

  @override
  String get travelGoodTimeToBook => '지금이 예약 적기예요.';

  @override
  String get travelSeeTrip => '여행 보기';

  @override
  String get travelSeeFlights => '항공편 보기';

  @override
  String travelNewMatches(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '새 알림 $count개',
      zero: '아직 없음',
    );
    return '$_temp0';
  }

  @override
  String get travelStopWatching => '알림 해제';

  @override
  String get travelChooseRoute => '알림 받을 노선을 선택하세요.';

  @override
  String get travelChooseMax => '지불할 수 있는 최대 금액을 입력하세요.';

  @override
  String get travelAlertRoute => '노선';

  @override
  String get travelAlertTrip => '숙소 + 항공';

  @override
  String get travelAlertAnywhere => '어디든';

  @override
  String travelMaxPrice(String currency) {
    return '최대 금액 ($currency)';
  }

  @override
  String get travelWhen => '일시';

  @override
  String get travelWatchPrice => '가격 알림 받기';

  @override
  String get travelTravellersCabin => '여행객 및 좌석 등급';

  @override
  String studioStoryOf(int index, int total) {
    return '스토리 $index/$total';
  }

  @override
  String get studioStoryOpen => '열기';

  @override
  String get studioTickerPaused => '일시정지됨';

  @override
  String get studioVideoPlay => '동영상 재생';

  @override
  String get studioVideoPause => '동영상 일시정지';

  @override
  String studioCompareLabel(String before, String after) {
    return '전후 비교: $before 그리고 $after';
  }

  @override
  String get studioCompareHandle => '드래그해서 비교';

  @override
  String get studioPremiumMonthly => '정기 기부(매월)';

  @override
  String get studioPremiumYearly => '연간';

  @override
  String get studioPremiumPerMonth => '/ 월';

  @override
  String get studioPremiumPerYear => '/ 년';

  @override
  String get studioPremiumPopular => '가장 인기';

  @override
  String studioPremiumStars(int rating) {
    return '별 5개 중 $rating개';
  }

  @override
  String studioPremiumProgress(String label, int value) {
    return '$label: $value퍼센트';
  }

  @override
  String studioPremiumStep(int number, int count) {
    return '$count단계 중 $number단계';
  }

  @override
  String get studioPremiumCurrentStep => '현재 단계';

  @override
  String get studioMapSign => 'TAXI';

  @override
  String studioMapMinutes(int minutes) {
    return '$minutes분';
  }

  @override
  String get studioMapPickup => '탑승 위치';

  @override
  String studioMapEta(String name, int minutes) {
    return '$name · $minutes분';
  }

  @override
  String get studioTripNext => '다음 여행';

  @override
  String studioTripIn(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count일 후',
      zero: '오늘',
    );
    return '$_temp0';
  }

  @override
  String studioTripDaysTo(int count, String city) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '일 후 $city',
    );
    return '$_temp0';
  }

  @override
  String studioTripStay(String nights, String hotel) {
    return '$hotel에서 $nights';
  }

  @override
  String get studioTripTransfer => '이동 서비스';

  @override
  String get studioTripPass => '탑승권';

  @override
  String get studioMinutesShort => '분';

  @override
  String get studioTaxiNearestFree => '가장 가까운 빈 택시';

  @override
  String studioTaxisAroundLive(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '주변 택시 $count대, 실시간',
    );
    return '$_temp0';
  }

  @override
  String studioTaxisFreeAround(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '대의 빈 택시가 주변에 있어요.',
    );
    return '$_temp0';
  }

  @override
  String get studioRideOnTheWayShort => '이동 중';

  @override
  String studioTripVia(String via) {
    return '$via 경유';
  }

  @override
  String get learningResumeLesson => '강의 이어 보기';

  @override
  String learningPercentOfCourse(int percent) {
    return '강좌의 $percent%';
  }

  @override
  String get liveLookMinAway => '분 거리';

  @override
  String get liveLookLive => '실시간';

  @override
  String liveLookStep(int step) {
    return '4단계 중 $step단계';
  }

  @override
  String liveLookOnItsWayFrom(String place) {
    return '$place에서 오는 중';
  }

  @override
  String liveLookItems(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '상품 $count개',
    );
    return '$_temp0';
  }

  @override
  String liveLookHeading(String name, String place) {
    return '$name 님이 $place(으)로 가고 있어요';
  }

  @override
  String get liveStatePlaced => '주문 접수';

  @override
  String get liveStateCooking => '조리 중';

  @override
  String get liveStatePacking => '포장 중';

  @override
  String get liveStateReady => '준비 완료';

  @override
  String get liveStateOnItsWay => '이동 중';

  @override
  String get liveStatePickedUp => '픽업 완료';

  @override
  String get liveStateDelivered => '배달 완료';

  @override
  String get liveStageCooking => '조리 중';

  @override
  String get liveStagePacking => '포장 중';

  @override
  String get liveStageFinding => '찾는 중';

  @override
  String get liveStageComing => '오는 중';

  @override
  String get liveStageHere => '도착';

  @override
  String get liveStageOnBoard => '탑승 중';

  @override
  String courseLookStars(String rating) {
    return '별 5개 중 $rating개';
  }

  @override
  String get courseLookResources => '자료';

  @override
  String get courseLookUpNext => '다음 순서';

  @override
  String get courseLookYouAreHere => '현재 위치';

  @override
  String get courseLookCompleted => '완료한 강좌';

  @override
  String get courseLookCourseProgress => '내 진도';

  @override
  String get courseLookAllReviews => '전체 리뷰';

  @override
  String get courseLookQuestions => '질문과 답변';

  @override
  String saleOff(int percent) {
    return '$percent% 할인';
  }

  @override
  String saleEndsIn(String time) {
    return '$time 후 종료';
  }

  @override
  String saleLeft(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count개만 남음',
    );
    return '$_temp0';
  }

  @override
  String get saleSoldOut => '품절';

  @override
  String get flashSaleTitle => '타임 세일';

  @override
  String get flashEndsIn => '남은 시간';

  @override
  String couponOff(String amount) {
    return '$amount 할인';
  }

  @override
  String couponMinOrder(String amount) {
    return '$amount 이상 주문 시';
  }

  @override
  String get deliveryWhen => '언제 도착할까요?';

  @override
  String get deliveryToday => '오늘';

  @override
  String get deliveryTomorrow => '내일';

  @override
  String get deliveryPickDate => '날짜 선택';

  @override
  String deliveryOrderBy(String time) {
    return '$time까지 주문하면 오늘 배송';
  }

  @override
  String get deliveryTodayClosed => '오늘 주문이 마감됐어요.';

  @override
  String get deliveryTimeTitle => '배송 시간';

  @override
  String get deliverySlotFull => '마감';

  @override
  String get deliveryChooseTime => '계속하려면 배송 시간을 선택해 주세요.';

  @override
  String get deliveryNoTimes => '이 날짜에는 남은 배송 시간이 없어요. 다른 날을 선택해 주세요.';

  @override
  String get giftFromTitle => '보내는 사람';

  @override
  String get giftToTitle => '받는 분';

  @override
  String get giftYourName => '이름';

  @override
  String get giftYourPhone => '내 전화번호';

  @override
  String get giftYourEmail => '내 이메일';

  @override
  String get giftRecipientName => '받는 분 이름';

  @override
  String get giftRecipientPhone => '받는 분 전화번호';

  @override
  String get giftAddress => '배달 주소';

  @override
  String get giftCountry => '국가';

  @override
  String get giftCardTitle => '카드 메시지';

  @override
  String get giftCardHint => '직접 쓰거나 추천 문구를 눌러 보세요.';

  @override
  String get giftOccasion => '어떤 날인가요';

  @override
  String get giftAnonymous => '익명으로 보내기';

  @override
  String get giftAnonymousHint => '카드에 이름이 표시되지 않아요.';

  @override
  String get giftSendToSomeone => '다른 사람에게 보내기';

  @override
  String get giftNeedSender => '계속하려면 이름, 전화번호, 이메일을 입력해 주세요.';

  @override
  String get giftNeedRecipient => '계속하려면 받는 분의 이름, 전화번호, 주소를 입력해 주세요.';

  @override
  String orderDeliveryOn(String date) {
    return '배송: $date';
  }

  @override
  String orderRecipient(String name) {
    return '$name 학생';
  }

  @override
  String get giftUseLocation => '배송지로 내 위치 사용';

  @override
  String get giftLocationFailed => '위치를 찾지 못했어요. 다시 시도해 주세요.';

  @override
  String get addonsTitle => '조금 더 담아 보세요';

  @override
  String get addonsHint => '선물과 함께';

  @override
  String addonWith(String name) {
    return '담당: $name';
  }

  @override
  String addonAdd(String name) {
    return '$name 추가';
  }

  @override
  String salePercentBadge(int percent) {
    return '−$percent%';
  }

  @override
  String get deliveryPlaceTitle => '배송지';

  @override
  String get deliveryPinChoose => '지도에 배송지 표시';

  @override
  String get deliveryPinNoMapTitle => '이 스토어에는 아직 지도가 없어요';

  @override
  String get deliveryPinNoMapMessage =>
      '배송지는 지금 휴대폰이 있는 위치로 설정돼요. 주문을 받을 장소에 있을 때만 사용하고, 그렇지 않으면 스토어에 주소로 배송을 요청하세요.';

  @override
  String get deliveryPinUseHere => '현재 위치 사용';

  @override
  String get deliveryPinSet => '지도에 표시한 위치';

  @override
  String get deliveryPinChange => '변경';

  @override
  String get deliveryNeedPlace => '배송지를 선택해 주세요.';

  @override
  String get deliveryNeedPin => '지도에 배송지를 표시해 주세요.';

  @override
  String get inAppPaidTitle => '주문 완료';

  @override
  String get inAppPaidBody => '결제가 확인되어 스토어에 주문이 접수됐어요. 주문 내역에서 확인할 수 있어요.';

  @override
  String get inAppConfirmingTitle => '결제 완료';

  @override
  String get inAppConfirmingBody => '결제가 확인됐어요. 스토어에서 곧 주문을 확정해요.';

  @override
  String get inAppNotPaidTitle => '결제가 완료되지 않았어요';

  @override
  String get inAppNotPaidBody => '결제되지 않았어요. 장바구니는 그대로 있으니 다시 시도하세요.';

  @override
  String get inAppViewOrders => '내 주문 보기';

  @override
  String get inAppBackToCart => '장바구니로 돌아가기';

  @override
  String get inAppPayTitle => '결제';

  @override
  String get orderStagePreparing => '주문 상품을 준비하고 있어요';

  @override
  String get orderStageShipped => '배달 중';

  @override
  String get orderStagePostponed => '배송 연기';

  @override
  String get orderStageFailed => '배송하지 못했어요';

  @override
  String get orderStageReturned => '스토어로 반송됨';

  @override
  String get orderStageDelivered => '배달 완료';

  @override
  String orderStageNewDay(String day) {
    return '새 배송일: $day';
  }

  @override
  String orderStageTryAgain(String day) {
    return '$day에 다시 배송할게요';
  }

  @override
  String orderStageCourier(String name) {
    return '배달 기사: $name';
  }

  @override
  String get orderStageCallCourier => '배달 기사에게 전화';

  @override
  String get orderStageFollow => '배송 조회';

  @override
  String ratingReplyFrom(String business) {
    return '$business의 답변';
  }

  @override
  String get currencyLabel => '통화';

  @override
  String currencyFromRegion(String currency) {
    return '$currency · 내 지역 통화';
  }

  @override
  String get currencyPickerHint =>
      '당일 환율로 환산한 가격도 함께 표시돼요. 결제 페이지에 별도 안내가 없으면 스토어 통화로 결제돼요.';

  @override
  String get currencySearch => '통화 검색';

  @override
  String get currencyShop => '스토어 통화';

  @override
  String get currencyYourRegion => '내 지역';

  @override
  String get currencyAll => '모든 통화';

  @override
  String get currencyNoMatch => '일치하는 통화가 없어요.';

  @override
  String get currencyUseRegion => '내 지역 통화 사용';

  @override
  String approxPrice(String amount) {
    return '≈ $amount';
  }

  @override
  String youPayApprox(String converted, String total) {
    return '≈ $converted · 결제 금액 $total';
  }

  @override
  String youPayIn(String total) {
    return '결제 금액 $total';
  }

  @override
  String youPayShopCurrency(String total, String currency) {
    return '결제 금액 $total: 스토어의 카드 결제는 $currency을(를) 지원하지 않아요.';
  }

  @override
  String orderInYourCurrency(String total) {
    return '내 통화로 ≈ $total';
  }

  @override
  String orderPaidIn(String total) {
    return '$total 결제함';
  }

  @override
  String get orderDeliveryTitle => '배달';

  @override
  String orderDeliverySlot(String slot) {
    return '$slot, 스토어 시간 기준';
  }

  @override
  String get orderRecipientTitle => '받는 분';

  @override
  String get orderAddressTitle => '주소';

  @override
  String get orderGiftTitle => '기프트 카드';

  @override
  String orderGiftFrom(String name) {
    return '보내는 사람: $name';
  }

  @override
  String get orderGiftAnonymous => '익명 발송';

  @override
  String get orderSummaryTitle => '결제 내역';

  @override
  String orderCouponLine(String code) {
    return '쿠폰 $code';
  }

  @override
  String get orderDiscountLine => '할인';

  @override
  String orderPointsLine(int points) {
    return '포인트 ($points)';
  }

  @override
  String orderShippingTo(String zone) {
    return '$zone 배송';
  }

  @override
  String get orderSlotFee => '배송 시간 지정비';

  @override
  String orderTaxIncluded(String tax) {
    return '$tax 포함';
  }

  @override
  String get bouquetTitle => '꽃다발 만들기';

  @override
  String get bouquetStepFlowers => '꽃';

  @override
  String get bouquetStepWrap => '포장';

  @override
  String get bouquetStepCard => '카드';

  @override
  String get bouquetStepSummary => '나의 꽃다발';

  @override
  String bouquetStepOf(int step, int count) {
    return '$count단계 중 $step단계';
  }

  @override
  String get bouquetFlowersLine => '꽃을 송이 단위로 골라 보세요.';

  @override
  String get bouquetWrapLine => '포장 방식을 선택하세요.';

  @override
  String get bouquetCardLine => '카드를 고르고 메시지를 작성하세요.';

  @override
  String get bouquetMessageOnlyLine => '카드에 담을 말을 적어 주세요.';

  @override
  String bouquetStems(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count송이',
    );
    return '$_temp0';
  }

  @override
  String bouquetStemsRange(int min, int max) {
    return '$min~$max송이';
  }

  @override
  String bouquetNeedStems(int min) {
    return '$min송이 이상 골라 주세요.';
  }

  @override
  String bouquetMaxStems(int max) {
    return '꽃다발은 최대 $max송이까지예요.';
  }

  @override
  String get bouquetNoWrap => '포장 안 함';

  @override
  String get bouquetNoWrapLine => '손으로 묶은 꽃다발이에요.';

  @override
  String get bouquetChooseWrap => '계속하려면 포장을 선택해 주세요.';

  @override
  String get bouquetNoCard => '카드 없음';

  @override
  String get bouquetChooseCard => '계속하려면 카드를 선택해 주세요.';

  @override
  String get bouquetWriteMessage => '계속하려면 메시지를 작성해 주세요.';

  @override
  String get bouquetSkipCard => '카드 건너뛰기';

  @override
  String get bouquetTotal => '꽃다발 합계';

  @override
  String get bouquetTotalNote => '스토어에서 장바구니의 총액을 확정해요.';

  @override
  String get bouquetSendFlowers => '꽃 보내기';

  @override
  String bouquetChange(String part) {
    return '$part 변경';
  }

  @override
  String get bouquetUnavailable => '지금은 꽃다발 만들기를 이용할 수 없어요.';

  @override
  String get bouquetShopInstead => '스토어로 가기';

  @override
  String get bouquetInCart => '꽃다발을 장바구니에 담았어요.';

  @override
  String get bouquetHeader => '나의 꽃다발';

  @override
  String bouquetWrapPart(String name) {
    return '포장: $name';
  }

  @override
  String bouquetCardPart(String name) {
    return '카드: $name';
  }

  @override
  String bouquetMessage(String message) {
    return '“$message”';
  }

  @override
  String get bouquetRemove => '꽃다발 삭제';

  @override
  String get paySheetWaitingTitle => '열린 창에서 결제를 완료해 주세요';

  @override
  String get paySheetWaitingBody =>
      '그곳에서 카드, Apple Pay 또는 Google Pay로 결제하세요. 완료되면 여기로 돌아와요.';

  @override
  String get paySheetChecking => '결제를 확인하는 중…';

  @override
  String get paySheetPendingTitle => '아직 결제가 확인되지 않았어요';

  @override
  String get paySheetPendingBody =>
      '결제했다면 몇 분 안에 확인되고 주문 내역에 표시돼요. 다시 결제하기 전에 한 번 더 확인해 주세요.';

  @override
  String get paySheetNotPaidTitle => '미지급';

  @override
  String get paySheetNotPaidBody =>
      '이 주문은 결제되지 않았어요. 지금 결제하거나 닫고 나중에 다시 올 수 있어요.';

  @override
  String get paySheetFailedBody => '결제가 완료되지 않았어요. 다시 시도할 수 있어요.';

  @override
  String get paySheetClosedTitle => '종료된 주문이에요';

  @override
  String get paySheetClosedBody =>
      '여기서 더 결제할 것은 없어요. 여전히 원하시면 돌아가서 다시 결제해 주세요.';

  @override
  String get paySheetCheckFailedTitle => '결제를 확인하지 못했어요';

  @override
  String get paySheetCheckFailedBody => '연결을 확인하고 다시 시도해 주세요. 결제했다면 주문은 안전해요.';

  @override
  String get paySheetCheckAgain => '결제 확인';

  @override
  String get paySheetOpenAgain => '결제 페이지 열기';

  @override
  String get sizeGuide => '사이즈 가이드';

  @override
  String sizeChartIn(String unit) {
    return '사이즈 표 ($unit)';
  }

  @override
  String get completeTheLook => '함께 코디해 보세요';

  @override
  String exchangeWithin(int days) {
    String _temp0 = intl.Intl.pluralLogic(
      days,
      locale: localeName,
      other: '$days일 이내 교환·반품 가능',
    );
    return '$_temp0';
  }

  @override
  String optionSoldOut(String option) {
    return '$option, 품절';
  }

  @override
  String categoryAllOf(String name) {
    return '$name 전체';
  }

  @override
  String categoryMenuRow(String name, String count) {
    return '$name, $count';
  }

  @override
  String get specsTitle => '제품 사양';

  @override
  String get specsAll => '전체 사양 보기';

  @override
  String get specsFewer => '사양 접기';

  @override
  String get compareAdd => '비교';

  @override
  String get compareAdded => '비교함에 있음';

  @override
  String compareOpen(int count) {
    return '비교 ($count)';
  }

  @override
  String get compareTitle => '비교';

  @override
  String get compareFull => '상품은 최대 3개까지 비교할 수 있어요';

  @override
  String get compareRemove => '비교함에서 빼기';

  @override
  String get compareEmpty => '상품을 2~3개 담으면 나란히 비교할 수 있어요.';

  @override
  String get compareSpec => '사양';

  @override
  String get accessoriesTitle => '함께 쓰면 좋아요';

  @override
  String accessoriesAdd(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '상품 $count개 장바구니 담기',
    );
    return '$_temp0';
  }

  @override
  String get installmentsSoon => '할부 결제 출시 예정';

  @override
  String get tradeInTitle => '쓰던 기기, 얼마일까요?';

  @override
  String get tradeInLine => '기기와 상태를 선택하면 몇 초 만에 가격을 확인할 수 있어요.';

  @override
  String tradeInUpTo(String amount) {
    return '최대 $amount';
  }

  @override
  String get tradeInCheck => '가격 확인';

  @override
  String get tradeInModel => '내 기기';

  @override
  String get tradeInStorage => '저장 용량';

  @override
  String get tradeInCondition => '상태';

  @override
  String get tradeInGradeLikeNew => '새것 같음';

  @override
  String get tradeInGradeGood => '좋음';

  @override
  String get tradeInGradeFair => '보통';

  @override
  String get tradeInGradeBroken => '화면 파손';

  @override
  String get tradeInEstimate => '예상 가격';

  @override
  String get tradeInStart => '보상 판매 신청';

  @override
  String get tradeInFinal => '최종 가격은 스토어에서 기기를 확인한 후 정해져요.';

  @override
  String get tradeInContact => '스토어에서 어떻게 연락드리면 될까요?';

  @override
  String get tradeInName => '이름';

  @override
  String get tradeInPhone => '휴대폰 번호';

  @override
  String get tradeInNote => '추가로 남길 말(선택)';

  @override
  String get tradeInSend => '요청 보내기';

  @override
  String get tradeInSent => '신청이 접수됐어요';

  @override
  String tradeInSentLine(String model, String estimate) {
    return '$model($estimate) 건으로 스토어에서 전화드릴게요.';
  }

  @override
  String get pcBuilderTitle => 'PC 조립하기';

  @override
  String get pcBuilderLine => '부품을 하나씩 고르면 호환되는지 확인해 드려요.';

  @override
  String get pcBuilderStart => '조립 시작';

  @override
  String pcBuilderStep(int step, int count) {
    return '$count단계 중 $step단계';
  }

  @override
  String get pcBuilderSkip => '이 부품 건너뛰기';

  @override
  String get pcBuilderNext => '다음 부품';

  @override
  String get pcBuilderReview => '구성 확인';

  @override
  String get pcBuilderTotal => '구성 합계';

  @override
  String pcBuilderWatts(int watts) {
    return '$watts W 필요';
  }

  @override
  String get pcBuilderAddAll => '구성을 장바구니에 담기';

  @override
  String get pcBuilderAdded => '구성이 장바구니에 담겼어요';

  @override
  String get pcBuilderFits => '모든 부품이 호환돼요';

  @override
  String get pcBuilderEmpty => '아직 부품이 없어요';

  @override
  String get pcBuilderOptional => '선택 사항';

  @override
  String get pcPartCpu => '프로세서';

  @override
  String get pcPartBoard => '메인보드';

  @override
  String get pcPartRam => '메모리';

  @override
  String get pcPartGpu => '그래픽 카드';

  @override
  String get pcPartStorage => '저장 용량';

  @override
  String get pcPartCooler => '쿨러';

  @override
  String get pcPartPsu => '파워 서플라이';

  @override
  String get pcPartCase => '케이스';

  @override
  String pcIssueSocket(String part) {
    return '$part의 소켓과 맞지 않아요';
  }

  @override
  String pcIssueMemory(String part) {
    return '$part이(가) 지원하는 메모리 유형이 아니에요';
  }

  @override
  String pcIssuePower(int watts) {
    return '이 구성에는 전력이 부족해요 ($watts W)';
  }

  @override
  String pcIssueSize(String part) {
    return '$part에 비해 너무 작아요';
  }

  @override
  String get specFilterEmpty => '아직 맞는 항목이 없어요';

  @override
  String get appointmentStatusApproved => '승인됨';

  @override
  String get appointmentStatusPending => '대기 중';

  @override
  String get appointmentStatusCancelled => '취소됨';

  @override
  String get appointmentStatusRejected => '거절됨';

  @override
  String get appointmentStatusNoShow => '노쇼';

  @override
  String get appointmentStatusCompleted => '완료';

  @override
  String get propertyTypeApartment => '아파트';

  @override
  String get propertyTypeVilla => '빌라';

  @override
  String get propertyTypeHouse => '단독주택';

  @override
  String get propertyTypeTownhouse => '타운하우스';

  @override
  String get propertyTypeDuplex => '복층';

  @override
  String get propertyTypePenthouse => '펜트하우스';

  @override
  String get propertyTypeStudio => '원룸';

  @override
  String get propertyTypeChalet => '별장';

  @override
  String get propertyTypeLand => '토지';

  @override
  String get propertyTypeOffice => '사무실';

  @override
  String get propertyTypeShop => '상가';

  @override
  String get propertyTypeWarehouse => '창고';

  @override
  String get propertyTypeBuilding => '건물';

  @override
  String get travelPower => '콘센트';

  @override
  String get travelEntertainment => '엔터테인먼트';

  @override
  String get travelLounge => '라운지';

  @override
  String get travelSeatsNotLoaded => '좌석을 불러오지 못했어요.';

  @override
  String get travelSeatsCantChange => '이 항공편의 좌석은 앱에서 변경할 수 없어요.';

  @override
  String get servicesNoneInCategory => '아직 이 카테고리에 서비스가 없어요';

  @override
  String get servicesNoneInCategoryText => '다른 카테고리를 선택하거나 전체 서비스를 확인하세요.';

  @override
  String get servicesSeeAll => '전체 서비스 보기';

  @override
  String get travelNoPaymentYet => '아직 앱에서 결제할 수 없어요. 호텔 결제 숙소를 선택하거나 문의해 주세요.';

  @override
  String get productDetailsTitle => '상세 정보';

  @override
  String get productInfoIngredients => '성분';

  @override
  String get productInfoHowToUse => '사용 방법';

  @override
  String get productInfoSafety => '안전 정보';

  @override
  String get productInfoMaterials => '소재';

  @override
  String get productInfoCare => '관리 방법';

  @override
  String get productInfoInTheBox => '구성품';

  @override
  String get productBadgeGenuine => '정품';

  @override
  String get productBadgeSafetyTested => '안전성 검사 완료';

  @override
  String get productBadgeOrganic => '유기농';

  @override
  String get productBadgeHandmade => '핸드메이드';

  @override
  String get productBadgeCrueltyFree => '동물 실험 안 함';

  @override
  String get productBadgeGiftWrap => '선물 포장 가능';

  @override
  String productExpiry(String date) {
    return '$date까지 사용 권장';
  }

  @override
  String productAgeMonths(int from, int to) {
    return '$from~$to개월';
  }

  @override
  String productAgeYears(int from, int to) {
    String _temp0 = intl.Intl.pluralLogic(
      to,
      locale: localeName,
      other: '$from~$to세',
    );
    return '$_temp0';
  }

  @override
  String productAgeMixed(int from, int to) {
    String _temp0 = intl.Intl.pluralLogic(
      to,
      locale: localeName,
      other: '$from개월~$to세',
    );
    return '$_temp0';
  }

  @override
  String productAgePlusMonths(int from) {
    String _temp0 = intl.Intl.pluralLogic(
      from,
      locale: localeName,
      other: '$from개월 이상',
    );
    return '$_temp0';
  }

  @override
  String productAgePlusYears(int from) {
    String _temp0 = intl.Intl.pluralLogic(
      from,
      locale: localeName,
      other: '$from세 이상',
    );
    return '$_temp0';
  }

  @override
  String quizStep(int n, int total) {
    return '질문 $n/$total';
  }

  @override
  String get quizAgain => '다시 시작';

  @override
  String get quizResultTitle => '결과';

  @override
  String sizeFinderFits(String size) {
    return '맞는 사이즈: $size';
  }

  @override
  String swatchChosen(String name) {
    return '$name, 선택됨';
  }

  @override
  String get productDimensions => '크기';

  @override
  String get productMadeToOrder => '주문 제작';

  @override
  String get deliverySlotsKept => '결제할 때까지 이 날짜와 시간을 유지해 드려요.';

  @override
  String get deliverySlotsAssembly => '당일에 저희 팀이 조립해요.';

  @override
  String get deliverySlotsNone => '지금은 배송 가능한 날짜가 없어요.';

  @override
  String get saveToWishlist => '찜하기';

  @override
  String get wishlistOnPhone => '찜 목록은 이 휴대폰에 저장돼요. 로그인하면 모든 휴대폰에서 볼 수 있어요.';

  @override
  String get wishlistFailed => '찜 목록을 변경하지 못했어요. 다시 시도해 주세요.';

  @override
  String get reviewAddPhotos => '사진 추가';

  @override
  String reviewPhotosCount(int count, int max) {
    return '사진 $count/$max장';
  }

  @override
  String get reviewPhotoRemove => '사진 삭제';

  @override
  String reviewPhotoTooBig(String size) {
    return '사진이 너무 커요. $size 이하로 선택해 주세요.';
  }

  @override
  String get reviewPhotoType => '사진(JPEG, PNG, WebP)을 선택해 주세요.';

  @override
  String get reviewOnlyBuyers => '이 상품을 구매한 고객만 리뷰를 쓸 수 있어요.';

  @override
  String reviewsSeeAll(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '리뷰 $count개 모두 보기',
    );
    return '$_temp0';
  }

  @override
  String get reviewPhotosTitle => '고객 사진';

  @override
  String reviewPhotoOf(int n) {
    return '고객 사진 $n';
  }

  @override
  String get notifyMeBack => '재입고 알림 신청';

  @override
  String get notifyMeWaiting => '재입고되면 알려 드릴게요';

  @override
  String get notifyMeStop => '알림 취소';

  @override
  String get notifyMeSaved => '완료됐어요. 재입고되면 알림을 보내 드릴게요.';

  @override
  String get notifyMeSignIn => '로그인하고 재입고 알림을 받으세요.';

  @override
  String get filterPrice => '가격';

  @override
  String get filterBrand => '브랜드';

  @override
  String filterPriceRange(String min, String max) {
    return '$min~$max';
  }

  @override
  String get filterOpen => '상품 필터';

  @override
  String get productBuyNow => '바로 구매';

  @override
  String productPriceFrom(String price) {
    return '$price부터';
  }

  @override
  String get productDeliveryReturns => '배송 및 반품';

  @override
  String get communityTabFeed => '커뮤니티';

  @override
  String get communityTabQuestions => 'Q&A';

  @override
  String get communityTabGroups => '그룹';

  @override
  String get communityTabMessages => '메시지';

  @override
  String get communityTabProfile => '프로필';

  @override
  String get communityFeedEmpty => '아직 게시글이 없어요';

  @override
  String get communityQuestionsEmpty => '아직 질문이 없어요';

  @override
  String get communityGroupsEmpty => '아직 그룹이 없어요';

  @override
  String get communityMessagesEmpty => '아직 메시지가 없어요';

  @override
  String get communityPrivate => '비공개';

  @override
  String get communityJoin => '가입';

  @override
  String get communityJoined => '가입함';

  @override
  String get communityAccepted => '채택된 답변';

  @override
  String get communityUnread => '읽지 않음';

  @override
  String get communityAnswerHint => '답변 작성';

  @override
  String get communityMessageHint => '메시지를 입력하세요';

  @override
  String get communitySend => '보내기';

  @override
  String get communitySignInTitle => '로그인하고 참여하기';

  @override
  String get communitySignInMessage => '로그인하면 프로필과 메시지를 볼 수 있어요.';

  @override
  String get communityAccount => '계정 및 설정';

  @override
  String get noNotificationsMessageCommunity =>
      '커뮤니티의 답글, 답변, 메시지, 새 소식이 여기에 표시돼요.';

  @override
  String communityAnswers(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '답변 $count개',
      zero: '답변 없음',
    );
    return '$_temp0';
  }

  @override
  String communityComments(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '댓글 $count개',
      zero: '댓글 없음',
    );
    return '$_temp0';
  }

  @override
  String communityMembers(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '멤버 $count명',
    );
    return '$_temp0';
  }

  @override
  String learningNextShort(String title) {
    return '다음 · $title';
  }

  @override
  String learningDoneOf(int done, int total) {
    return '$total개 중 $done개 완료';
  }

  @override
  String get learningResumeShort => '이어받기';

  @override
  String mastheadMorning(String name) {
    return '좋은 아침이에요, $name 님';
  }

  @override
  String mastheadAfternoon(String name) {
    return '좋은 오후예요, $name 님';
  }

  @override
  String mastheadEvening(String name) {
    return '좋은 저녁이에요, $name 님';
  }

  @override
  String get mastheadWelcome => '환영해요';

  @override
  String get bandShow => '표시';

  @override
  String get bandHide => '숨기기';

  @override
  String get bandForgot => '비밀번호를 잊으셨나요?';

  @override
  String get bandCreate => '계정 만들기';

  @override
  String get sheetSearch => '강좌 검색';

  @override
  String get sheetMostChosen => '가장 많이 선택';

  @override
  String get ledgerCertificates => '수료증';

  @override
  String get ledgerInThisLesson => '이 강의에서';

  @override
  String get ledgerMarkDone => '완료로 표시';

  @override
  String get notesNew => '신규';

  @override
  String get notesEarlier => '이전';

  @override
  String get settingsAuto => '자동';

  @override
  String get searchRecent => '최근';

  @override
  String get searchTry => '해 보기';

  @override
  String get searchClear => '검색어 지우기';

  @override
  String get searchNothing => '검색 결과가 없어요';

  @override
  String get searchNothingLine => '다른 검색어를 입력하거나 아래 과목을 선택해 보세요.';

  @override
  String searchResults(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '강좌 $count개',
    );
    return '$_temp0';
  }

  @override
  String get signInAsReviewer => '심사자로 로그인';

  @override
  String get showroomTabCars => '자동차';

  @override
  String get showroomTabRent => '렌터카';

  @override
  String get showroomTabBookings => '예약 내역';

  @override
  String get showroomRentTitle => '렌트 차량';

  @override
  String get showroomSellYourCar => '내 차 팔기';

  @override
  String get showroomSearchHint => '제조사 또는 모델 검색';

  @override
  String get showroomLoadingCars => '차량 불러오는 중';

  @override
  String get showroomNoCarsTitle => '일치하는 차량이 없어요';

  @override
  String get showroomNoCarsMessage => '필터를 줄이거나 다른 검색어를 입력해 보세요.';

  @override
  String get showroomMake => '제조사';

  @override
  String get showroomModel => '모델';

  @override
  String get showroomBody => '차종';

  @override
  String get showroomFuel => '연료';

  @override
  String get showroomTransmission => '변속기';

  @override
  String get showroomYear => '연식';

  @override
  String get showroomDailyRange => '1일 요금';

  @override
  String get showroomMileageUpTo => '주행거리 이하';

  @override
  String get showroomKmUnit => 'km';

  @override
  String get showroomSortYear => '최신 연식순';

  @override
  String get showroomSortMileage => '주행거리 짧은순';

  @override
  String get showroomBodySedan => '세단';

  @override
  String get showroomBodySuv => 'SUV';

  @override
  String get showroomBodyHatchback => '해치백';

  @override
  String get showroomBodyCoupe => '쿠페';

  @override
  String get showroomBodyConvertible => '컨버터블';

  @override
  String get showroomBodyPickup => '픽업트럭';

  @override
  String get showroomBodyVan => '밴';

  @override
  String get showroomBodyWagon => '왜건';

  @override
  String get showroomBodyMinivan => '미니밴';

  @override
  String get showroomBodySports => '스포츠카';

  @override
  String get showroomBodyClassic => '클래식카';

  @override
  String get showroomFuelPetrol => '가솔린';

  @override
  String get showroomFuelDiesel => '디젤';

  @override
  String get showroomFuelHybrid => '하이브리드';

  @override
  String get showroomFuelPluginHybrid => '플러그인 하이브리드';

  @override
  String get showroomFuelElectric => '전기';

  @override
  String get showroomFuelLpg => 'LPG';

  @override
  String get showroomAutomatic => '자동';

  @override
  String get showroomManual => '수동';

  @override
  String get showroomDriveFwd => '전륜구동';

  @override
  String get showroomDriveRwd => '후륜구동';

  @override
  String get showroomDriveAwd => '사륜구동';

  @override
  String get showroomForRent => '임대';

  @override
  String get showroomUsed => '중고';

  @override
  String get showroomNew => '신차';

  @override
  String get showroomReserved => '예약됨';

  @override
  String get showroomSold => '판매 완료';

  @override
  String get showroomRented => '렌트 중';

  @override
  String showroomKm(String number) {
    return '$number km';
  }

  @override
  String get showroomPriceOnRequest => '가격 문의';

  @override
  String showroomPerDay(String price) {
    return '1일 $price';
  }

  @override
  String showroomPerWeek(String price) {
    return '1주 $price';
  }

  @override
  String get showroomNegotiable => '가격 협의 가능';

  @override
  String get showroomFeatured => '추천';

  @override
  String get showroomSave => '차량 저장';

  @override
  String get showroomUnsave => '저장 목록에서 삭제';

  @override
  String get showroomLoadingCar => '차량 불러오는 중';

  @override
  String showroomStockNumber(String reference) {
    return '관리 번호 $reference';
  }

  @override
  String get showroomSpecs => '제원';

  @override
  String get showroomMileage => '주행거리';

  @override
  String get showroomDrive => '구동 방식';

  @override
  String get showroomEngine => '엔진';

  @override
  String get showroomPower => '출력';

  @override
  String showroomHorsepower(int power) {
    return '$power hp';
  }

  @override
  String get showroomSeats => '좌석';

  @override
  String get showroomDoors => '도어';

  @override
  String get showroomColour => '색상';

  @override
  String get showroomWarranty => '보증';

  @override
  String showroomMonths(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count개월',
    );
    return '$_temp0';
  }

  @override
  String get showroomFeatures => '특징';

  @override
  String get showroomInspection => '차량 점검';

  @override
  String showroomScore(int score) {
    return '100점 중 $score점';
  }

  @override
  String showroomInspectedOn(String date) {
    return '$date 점검';
  }

  @override
  String get showroomSimilar => '비슷한 차량';

  @override
  String get showroomRentByCall => '렌트하려면 전시장에 전화해 주세요.';

  @override
  String get showroomRentThis => '이 차 렌트';

  @override
  String get showroomBookTestDrive => '시승 예약';

  @override
  String get showroomAsk => '문의';

  @override
  String get showroomFinanceTitle => '월 납입금';

  @override
  String showroomPerMonth(String price) {
    return '월 $price';
  }

  @override
  String showroomFinanceLine(String down, String percent, String rate) {
    return '선수금 $down ($percent%), 연 $rate%';
  }

  @override
  String get showroomFinanceNote => '예상 금액이며 금융 상품 제안이 아니에요. 조건은 전시장에서 확정해요.';

  @override
  String get showroomVisit => '전시장 방문';

  @override
  String showroomHours(String opens, String closes) {
    return '$opens~$closes 영업';
  }

  @override
  String showroomClosedOn(String days) {
    return '$days 휴무';
  }

  @override
  String get showroomAskTitle => '전시장에 문의';

  @override
  String get showroomKindQuestion => '문제';

  @override
  String get showroomKindQuote => '견적 요청';

  @override
  String get showroomKindCallBack => '전화 요청';

  @override
  String showroomInquiryTemplate(String car) {
    return '안녕하세요, $car에 관심이 있어요. 아직 구매 가능한가요?';
  }

  @override
  String get showroomWriteQuestion => '문의 내용을 적어 주세요.';

  @override
  String get showroomInquirySent => '보냈어요. 전시장에서 연락드릴 거예요.';

  @override
  String get showroomYourPhone => '내 전화번호';

  @override
  String get showroomPhoneHelp => '전시장에서 전화드릴 수 있도록 입력해 주세요.';

  @override
  String get showroomYourDetails => '내 정보';

  @override
  String get showroomNoteHint => '전시장에 남길 메모(선택)';

  @override
  String get showroomRentOff => '렌트 서비스가 없어요';

  @override
  String get showroomRentOffMessage => '이 전시장은 앱에서 차량을 렌트하지 않아요.';

  @override
  String get showroomNotBookable => '지금은 앱에서 렌트할 수 없어요';

  @override
  String get showroomNotBookableMessage => '렌트 문의는 전시장에 전화해 주세요.';

  @override
  String get showroomLoadingDays => '예약 가능 날짜 불러오는 중';

  @override
  String get showroomChooseDays => '날짜를 선택하세요';

  @override
  String get showroomTapPickup => '인수일을 누른 다음 반납일을 누르세요.';

  @override
  String get showroomTapReturn => '이제 반납일을 누르세요.';

  @override
  String get showroomClosedThatDay => '전시장 휴무일이에요.';

  @override
  String get showroomDaysTaken => '일부 날짜에 차량이 이미 예약돼 있어요. 다른 날짜를 선택해 주세요.';

  @override
  String showroomDaysRule(int min, int max) {
    return '$min~$max일 렌트 가능해요.';
  }

  @override
  String get showroomPickupDay => '인수';

  @override
  String get showroomReturnDay => '반납';

  @override
  String get showroomTaken => '예약 불가';

  @override
  String get showroomClosed => '영업 종료';

  @override
  String get showroomEarlierMonth => '이전 달';

  @override
  String get showroomLaterMonth => '다음 달';

  @override
  String showroomDaysCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count일',
    );
    return '$_temp0';
  }

  @override
  String get showroomPickupTime => '인수 시간';

  @override
  String get showroomDeliveryTime => '배송 시간';

  @override
  String get showroomNoTimesToday => '오늘 남은 인수 시간이 없어요. 다른 날을 선택해 주세요.';

  @override
  String get showroomExtras => '추가 옵션';

  @override
  String get showroomInsurance => '보험';

  @override
  String get showroomDelivery => '차량 가져다주기';

  @override
  String get showroomFree => '무료';

  @override
  String get showroomDeliveryAddress => '차량을 받을 주소';

  @override
  String get showroomWriteAddress => '차량을 받을 주소를 적어 주세요.';

  @override
  String showroomRentAndPay(String amount) {
    return '$amount 결제하고 렌트';
  }

  @override
  String get showroomRentNow => '지금 렌트';

  @override
  String get showroomRentalBooked => '렌트 예약이 완료됐어요.';

  @override
  String get showroomPaidMessage => '감사합니다. 결제가 완료됐어요.';

  @override
  String get showroomNotPaidMessage => '아직 결제 전이에요. 차량 확보 시간이 끝나기 전에 결제해 주세요.';

  @override
  String get showroomPriceTitle => '가격';

  @override
  String get showroomRentLabel => '렌트';

  @override
  String get showroomTotal => '합계';

  @override
  String get showroomPayInApp => '앱에서 결제함';

  @override
  String get showroomDepositNow => '앱에서 보증금 결제함';

  @override
  String get showroomAtPickup => '인수 시 결제';

  @override
  String get showroomSecurityDeposit => '보증금';

  @override
  String showroomSecurityOnline(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '지금 앱에서 결제하고 반납 후 $count일 이내에 돌려받아요.',
      zero: '지금 앱에서 결제하고 반납 시 돌려받아요.',
    );
    return '$_temp0';
  }

  @override
  String showroomSecurityAtShowroom(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '인수 시 전시장에서 결제하고 반납 후 $count일 이내에 돌려받아요.',
      zero: '인수 시 전시장에서 결제하고 반납 시 돌려받아요.',
    );
    return '$_temp0';
  }

  @override
  String get showroomDueNow => '지금 결제';

  @override
  String showroomCancelHours(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '인수 $count시간 전까지 무료 취소.',
    );
    return '$_temp0';
  }

  @override
  String get showroomRentalTerms => '렌트 약관';

  @override
  String get showroomRentalTitle => '렌트';

  @override
  String get showroomLoadingRental => '렌트 정보 불러오는 중';

  @override
  String showroomReference(String reference) {
    return '예약 $reference';
  }

  @override
  String showroomPayBy(String time) {
    return '차량을 확보하려면 $time까지 결제해 주세요.';
  }

  @override
  String showroomPayAmount(String amount) {
    return '$amount 납부';
  }

  @override
  String get showroomCancelRental => '렌트 취소';

  @override
  String get showroomCancelRentalTitle => '렌트를 취소할까요?';

  @override
  String get showroomCancelRentalMessage => '차량은 다른 고객이 다시 예약할 수 있게 돼요.';

  @override
  String get showroomCancelPaidMessage => '환불은 전시장의 취소 규정에 따라요.';

  @override
  String get showroomRentalCancelled => '렌트가 취소됐어요.';

  @override
  String get showroomCancelledByYou => '직접 취소한 렌트예요.';

  @override
  String get showroomCancelledUnpaid => '기한 내에 결제하지 않아 취소됐어요.';

  @override
  String get showroomCancelledByShowroom => '전시장에서 취소한 렌트예요.';

  @override
  String get showroomYourDays => '이용 날짜';

  @override
  String get showroomBroughtOn => '원하는 곳으로 배달';

  @override
  String get showroomBroughtTo => '주소';

  @override
  String showroomDayAt(String day, String time) {
    return '$day $time';
  }

  @override
  String get showroomIncluded => '포함';

  @override
  String get showroomPayment => '결제';

  @override
  String get showroomState => '상태';

  @override
  String get showroomRefund => '환불';

  @override
  String get showroomWhereToPickUp => '인수 장소';

  @override
  String get showroomBringLicence => '차량을 인수할 때 운전면허증과 신분증을 지참해 주세요.';

  @override
  String get showroomAwaitingPayment => '결제 대기 중';

  @override
  String get showroomConfirmed => '확정됨';

  @override
  String get showroomPickedUp => '인수 완료';

  @override
  String get showroomReturned => '반납 완료';

  @override
  String get showroomCancelled => '취소됨';

  @override
  String get showroomUnpaid => '미결제';

  @override
  String get showroomDepositPaid => '보증금 결제됨';

  @override
  String get showroomPaid => '유료';

  @override
  String get showroomRefundDue => '환불 진행 중';

  @override
  String get showroomRefunded => '환불됨';

  @override
  String get showroomSecurityDue => '결제 필요';

  @override
  String get showroomSecurityHeld => '전시장 보관 중';

  @override
  String get showroomSecurityReturnDue => '반환 중';

  @override
  String get showroomSecurityReturned => '반환 완료';

  @override
  String get showroomTestDrivesOff => '시승 서비스가 없어요';

  @override
  String showroomTestDriveIntro(int minutes) {
    return '전시장 직원과 함께 약 $minutes분간 시승해요. 날짜와 시간을 선택하면 전시장에서 확정해요.';
  }

  @override
  String get showroomChooseDay => '날짜';

  @override
  String get showroomChooseTime => '시간 선택';

  @override
  String get showroomNoTimesThatDay => '이 날은 예약 가능한 시간이 없어요. 다른 날을 선택해 주세요.';

  @override
  String showroomBookAt(String day, String time) {
    return '$day $time 예약';
  }

  @override
  String get showroomTestDriveBooked => '시승을 신청했어요. 전시장에서 확정할 거예요.';

  @override
  String get showroomTestDrive => '시승';

  @override
  String get showroomDetails => '상세 정보';

  @override
  String get showroomHowLong => '소요 시간';

  @override
  String showroomMinutes(int minutes) {
    return '$minutes분';
  }

  @override
  String get showroomTheirReply => '전시장의 답변';

  @override
  String get showroomCancelTestDrive => '시승 취소';

  @override
  String get showroomCancelTestDriveTitle => '시승을 취소할까요?';

  @override
  String get showroomCancelTestDriveMessage => '전시장에 알려져요.';

  @override
  String get showroomTestDriveCancelled => '시승이 취소됐어요.';

  @override
  String get showroomRentals => '렌트';

  @override
  String get showroomTestDrives => '시승';

  @override
  String get showroomCarsOffered => '판매 신청 차량';

  @override
  String get showroomInquiries => '문의';

  @override
  String get showroomSignInTitle => '로그인하고 예약 내역 보기';

  @override
  String get showroomSignInMessage => '렌트, 시승, 판매 신청, 문의 내역이 여기에 보관돼요.';

  @override
  String get showroomNothingHere => '표시할 내용이 없어요';

  @override
  String get showroomNoRentals => '아직 렌트 내역이 없어요';

  @override
  String get showroomNoRentalsMessage => '렌트한 차량이 여기에 표시돼요.';

  @override
  String get showroomSeeCarsForRent => '렌트 차량 보기';

  @override
  String showroomDayToDay(String from, String to) {
    return '$from ~ $to';
  }

  @override
  String get showroomNoTestDrives => '아직 시승 내역이 없어요';

  @override
  String get showroomNoTestDrivesMessage => '차량 페이지에서 예약해 보세요.';

  @override
  String get showroomOfferAnother => '다른 차 판매 신청';

  @override
  String get showroomNoCarsOffered => '아직 판매 신청한 차량이 없어요';

  @override
  String get showroomNoCarsOfferedMessage => '차를 등록하면 전시장에서 매입가를 제안해요.';

  @override
  String showroomOfferOf(String amount) {
    return '제안가: $amount';
  }

  @override
  String get showroomAskShowroom => '전시장에 질문하기';

  @override
  String get showroomNoInquiries => '아직 문의가 없어요';

  @override
  String get showroomNoInquiriesMessage => '전시장에 보낸 질문과 답변이 여기에 표시돼요.';

  @override
  String get showroomCarOffered => '판매 신청 차량';

  @override
  String get showroomTheirOffer => '전시장의 제안';

  @override
  String get showroomWhatYouSent => '보낸 내용';

  @override
  String get showroomTrim => '트림';

  @override
  String get showroomAskingPrice => '희망 가격';

  @override
  String get showroomPhotos => '사진';

  @override
  String get showroomInquiry => '문의';

  @override
  String get showroomYouAsked => '내 문의';

  @override
  String get showroomNoReplyYet => '아직 답변이 없어요. 전시장에서 곧 답변드려요.';

  @override
  String get showroomRequested => '전시장 답변 대기 중';

  @override
  String get showroomCompleted => '완료';

  @override
  String get showroomReceived => '접수됨';

  @override
  String get showroomContacted => '연락 중';

  @override
  String get showroomOfferMade => '제안 도착';

  @override
  String get showroomBought => '전시장에서 매입함';

  @override
  String get showroomDeclined => '거절됨';

  @override
  String get showroomWaitingReply => '답변 대기 중';

  @override
  String get showroomAnswered => '답변 완료';

  @override
  String get showroomClosedInquiry => '마감';

  @override
  String get showroomSellOff => '내 차 팔기 서비스가 없어요';

  @override
  String get showroomSellSignIn => '로그인하고 전시장에 내 차를 판매 신청하세요.';

  @override
  String get showroomSellIntro => '차량 정보와 사진을 등록하면 전시장에서 확인 후 가격을 제안해요.';

  @override
  String get showroomYourCar => '내 차';

  @override
  String get showroomRequired => '필수';

  @override
  String showroomYearRule(int year) {
    return '1950~$year 사이의 연도';
  }

  @override
  String get showroomMileageKm => '주행거리 (km)';

  @override
  String get showroomTrimOptional => '트림(선택)';

  @override
  String get showroomColourOptional => '색상(선택)';

  @override
  String showroomPhotosCount(int count, int max) {
    return '사진 ($count/$max)';
  }

  @override
  String get showroomAddPhoto => '사진 추가';

  @override
  String get showroomRemovePhoto => '사진 삭제';

  @override
  String get showroomPhotoType => '8 MB 이하의 JPEG, PNG, WebP 사진을 선택해 주세요.';

  @override
  String get showroomPriceAndContact => '가격 및 연락처';

  @override
  String showroomAskingOptional(String currency) {
    return '희망 가격, $currency (선택)';
  }

  @override
  String get showroomAskingHelp => '비워 두면 전시장의 제안을 받을 수 있어요.';

  @override
  String get showroomNotesOptional => '차량에 대해 더 알릴 내용(선택)';

  @override
  String showroomSendingPhotos(int index, int total) {
    return '사진 전송 중 $index/$total';
  }

  @override
  String get showroomSendOffer => '전시장에 보내기';

  @override
  String get showroomOfferSent => '보냈어요. 전시장에서 제안과 함께 연락드릴 거예요.';

  @override
  String get showroomSavedSignIn => '로그인하고 차량 저장하기';

  @override
  String get showroomSavedSignInMessage => '저장한 차량은 모든 기기에서 볼 수 있어요.';

  @override
  String get showroomNoSaved => '아직 저장한 차량이 없어요';

  @override
  String get showroomNoSavedMessage => '차량의 하트를 누르면 여기에 저장돼요.';

  @override
  String get showroomBrowseCars => '차량 둘러보기';

  @override
  String get noNotificationsMessageShowroom => '렌트, 시승, 제안 소식이 여기에 표시돼요.';

  @override
  String get showroomNotFound => '찾을 수 없어요. 삭제됐을 수 있어요.';

  @override
  String get boutiquesTitle => '부티크';

  @override
  String get boutiquesLoading => '부티크 불러오는 중';

  @override
  String get boutiquesEmptyTitle => '아직 부티크가 없어요';

  @override
  String get boutiquesEmptyMessage => '스토어의 부티크가 여기에 표시돼요.';

  @override
  String boutiqueProductCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '상품 $count개',
      zero: '상품 없음',
    );
    return '$_temp0';
  }

  @override
  String boutiqueFrom(String name) {
    return '$name';
  }

  @override
  String boutiqueOpen(String name) {
    return '$name 열기';
  }

  @override
  String get boutiqueNoProductsTitle => '아직 상품이 없어요';

  @override
  String get boutiqueNoProductsMessage => '이 부티크에는 아직 상품이 없어요. 곧 다시 확인해 주세요.';

  @override
  String boutiqueSubtotal(String name, String amount) {
    return '$name: $amount';
  }

  @override
  String offerBuyGetFree(int buy, int get) {
    return '$buy개 구매 시 $get개 무료';
  }

  @override
  String offerBuyGetPercent(int buy, int get, int percent) {
    return '$buy개 구매 시 $get개 $percent% 할인';
  }

  @override
  String offerSaving(String offer, String amount) {
    return '$offer: $amount 절약';
  }

  @override
  String get wheelTitle => '룰렛 돌리기';

  @override
  String get wheelBannerText => '다음 주문에 쓸 할인 코드를 받아 보세요.';

  @override
  String get wheelBannerButton => '돌리기';

  @override
  String get wheelRuleOnce => '기회는 한 번. 모든 경품은 주문 1건에 쓰는 할인 코드예요.';

  @override
  String get wheelRuleDay => '하루에 한 번. 모든 경품은 주문 1건에 쓰는 할인 코드예요.';

  @override
  String get wheelRuleWeek => '일주일에 한 번. 모든 경품은 주문 1건에 쓰는 할인 코드예요.';

  @override
  String get wheelSpin => '돌리기';

  @override
  String get wheelSignIn => '로그인하고 돌리기';

  @override
  String wheelNextSpin(String when) {
    return '다음 기회: $when';
  }

  @override
  String get wheelNoMoreSpins => '이미 참여했어요.';

  @override
  String wheelWon(String label) {
    return '당첨: $label';
  }

  @override
  String get wheelNoPrizeTitle => '이번에는 당첨되지 않았어요';

  @override
  String get wheelNoPrizeMessage => '참여해 주셔서 감사해요.';

  @override
  String wheelPercentOff(int percent) {
    return '주문 $percent% 할인';
  }

  @override
  String wheelAmountOff(String amount) {
    return '주문 $amount 할인';
  }

  @override
  String wheelMinOrder(String amount) {
    return '$amount 이상 주문 시';
  }

  @override
  String get wheelYourCode => '내 코드';

  @override
  String wheelCodeUntil(String date) {
    return '주문 1건, $date까지';
  }

  @override
  String get wheelCodeExpired => '만료된 코드예요.';

  @override
  String get wheelCopy => '복사';

  @override
  String get wheelCopied => '코드가 복사됐어요';

  @override
  String get wheelUseInCart => '장바구니에 적용';

  @override
  String get wheelClosedTitle => '룰렛이 쉬는 중이에요';

  @override
  String get wheelClosedMessage => '지금은 돌릴 룰렛이 없어요. 곧 다시 확인해 주세요.';

  @override
  String get wheelLastPrize => '최근 당첨 내역';

  @override
  String wheelSemantics(String labels) {
    return '경품 룰렛: $labels';
  }

  @override
  String get groupBuyTitle => '함께 구매';

  @override
  String groupPricePill(String price) {
    return '공동구매가 $price';
  }

  @override
  String groupUsualPrice(String price) {
    return '정상가 $price';
  }

  @override
  String groupJoinedOf(int members, int size) {
    return '$size명 중 $members명 참여';
  }

  @override
  String groupPlacesLeft(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count명 더 필요',
    );
    return '$_temp0';
  }

  @override
  String groupEndsIn(String time) {
    return '$time 후 종료';
  }

  @override
  String groupStartHint(int size) {
    return '그룹을 시작해 보세요. $size명이 모이면 모두 이 가격에 구매해요.';
  }

  @override
  String get groupHowItWorks =>
      '참여는 무료예요. 인원이 다 차면 이 가격의 주문이 생성되며 24시간 안에 결제하면 돼요. 기한 내에 모이지 않으면 결제되지 않아요.';

  @override
  String get groupJoin => '그룹 참여';

  @override
  String get groupSignInToJoin => '로그인하고 참여';

  @override
  String groupYouAreIn(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '상품 $count개로 그룹에 참여 중이에요',
    );
    return '$_temp0';
  }

  @override
  String get groupLeave => '그룹 나가기';

  @override
  String get groupJoinedMessage => '참여 완료! 인원이 다 차면 알려 드릴게요.';

  @override
  String get groupLeftMessage => '그룹에서 나갔어요.';

  @override
  String get groupCompleteMessage => '그룹 인원이 다 찼어요! 24시간 안에 결제해 주세요.';

  @override
  String get groupInvite => '친구 초대';

  @override
  String get myGroups => '내 공동구매';

  @override
  String get myGroupsEmptyTitle => '아직 그룹이 없어요';

  @override
  String get myGroupsEmptyMessage => '공동구매가가 있는 상품의 그룹에 참여하면 여기에 표시돼요.';

  @override
  String get groupStatusOpen => '모집 중';

  @override
  String get groupStatusComplete => '성사됨';

  @override
  String get groupStatusFailed => '성사 실패';

  @override
  String groupPay(String amount) {
    return '$amount 납부';
  }

  @override
  String groupPayBy(String when) {
    return '$when까지 결제';
  }

  @override
  String groupPaid(String number) {
    return '결제 완료 · 주문 $number';
  }

  @override
  String groupAwaitingPayment(String number) {
    return '주문 $number: 스토어의 결제 확인을 기다리고 있어요.';
  }

  @override
  String get groupPayEnded => '결제 기한이 지났어요.';

  @override
  String get groupOrderCancelled => '24시간 안에 결제하지 않아 주문이 취소됐어요.';

  @override
  String get groupSoldOut => '주문이 생성되기 전에 품절됐어요. 결제되지 않았어요.';

  @override
  String get groupUnavailable => '더 이상 판매하지 않아 주문이 생성되지 않았어요. 결제되지 않았어요.';

  @override
  String get groupFailedNote => '기한 내에 인원이 모이지 않았어요. 결제되지 않았어요.';

  @override
  String get groupPaidMessage => '결제 완료. 감사합니다!';

  @override
  String get groupNotPaidMessage => '아직 결제 전이에요. ‘내 공동구매’에서 결제할 수 있어요.';

  @override
  String groupProgressSemantics(int members, int size) {
    return '그룹: $size명 중 $members명 참여';
  }

  @override
  String get groupPlaceHint => '인원이 다 차면 주문이 여기에 표시돼요.';

  @override
  String get shopLiveTitle => '라이브 쇼핑';

  @override
  String get shopLiveNowBadge => '지금 라이브';

  @override
  String get shopLiveBannerText => '라이브로 소개하는 상품을 보면서 구매하세요.';

  @override
  String get shopLiveBannerWatch => '시청';

  @override
  String shopLiveBannerNext(String when) {
    return '다음 라이브: $when';
  }

  @override
  String get shopLiveBannerDetails => '상세 정보';

  @override
  String get shopLiveStartsIn => '시작까지';

  @override
  String shopLiveStartsAt(String when) {
    return '$when 시작';
  }

  @override
  String get shopLiveStartingSoon => '곧 시작';

  @override
  String get shopLiveUnitDays => '일';

  @override
  String get shopLiveUnitHours => '시간';

  @override
  String get shopLiveUnitMinutes => '분';

  @override
  String get shopLiveUnitSeconds => '초';

  @override
  String get shopLiveRemindMe => '알림 받기';

  @override
  String get shopLiveRemindSignIn => '로그인하고 알림 받기';

  @override
  String get shopLiveReminded => '알려 드릴게요';

  @override
  String get shopLiveRemindedHint => '시작하면 알림을 보내 드려요.';

  @override
  String get shopLiveRemindOff => '알림 끄기';

  @override
  String get shopLiveNowShowing => '지금 소개 중';

  @override
  String get shopLiveProducts => '이번 라이브 상품';

  @override
  String get shopLiveEndedTitle => '라이브가 종료됐어요';

  @override
  String get shopLiveEndedMessage => '소개된 상품은 계속 구매할 수 있어요.';

  @override
  String get shopLiveCancelledTitle => '취소된 라이브예요';

  @override
  String get shopLiveCancelledMessage => '라이브는 진행되지 않지만 상품은 구매할 수 있어요.';

  @override
  String shopLiveOpenOn(String platform) {
    return '$platform에서 열기';
  }

  @override
  String shopLiveVideoSemantics(String title) {
    return '라이브 영상: $title';
  }

  @override
  String get shopLiveMissingTitle => '이 라이브는 볼 수 없어요';

  @override
  String get shopLiveMissingMessage => '삭제됐을 수 있어요. 대신 스토어를 둘러보세요.';

  @override
  String get roadTabNow => '지금';

  @override
  String get roadTabJobs => '배달';

  @override
  String get roadTabDays => '내 근무';

  @override
  String get roadHeadingTo => '이동 중인 곳';

  @override
  String get roadPickUpFrom => '픽업 장소';

  @override
  String get roadCollectCash => '현금 수금';

  @override
  String get roadNothingToCollect => '수금할 금액 없음';

  @override
  String get roadNewJobs => '새 배달';

  @override
  String get roadCashToday => '오늘 현금';

  @override
  String get roadDeliveredToday => '오늘 배달 완료';

  @override
  String get roadCashCollected => '현금 수령액';

  @override
  String get roadDeliveries => '배달 건수';

  @override
  String get roadDistance => '거리';

  @override
  String get roadKm => 'km';

  @override
  String get roadGoOnDuty => '근무 시작';

  @override
  String get roadOffTitle => '근무 종료 상태예요';

  @override
  String get roadOffMessage => '다시 근무를 시작할 때까지 새 배달 요청이 오지 않아요.';

  @override
  String get roadFreeTitle => '지금은 한가해요';

  @override
  String get roadFreeMessage => '지금은 배달이 없어요. 새 배달이 여기에 표시되고 알림이 와요.';

  @override
  String get roadMine => '내가 가진 배달';

  @override
  String get roadAssignedByCompany => '회사에서 배달을 배정해요. 배정되면 바로 여기에 표시돼요.';

  @override
  String get roadNoneWaiting => '지금 배달 기사를 기다리는 건이 없어요.';

  @override
  String get roadGoOnToSee => '대기 중인 배달을 보려면 근무를 시작하세요.';

  @override
  String get roadTake => '배달 수락';

  @override
  String get roadSlidePickedUp => '픽업 후 밀기';

  @override
  String get roadSlideOnTheWay => '출발할 때 밀기';

  @override
  String get roadSlideDelivered => '배달 후 밀기';

  @override
  String get roadCall => '전화';

  @override
  String get roadDetails => '배달 상세';

  @override
  String get roadStages => '지금까지의 진행 상황';

  @override
  String get roadDone => '완료한 배달';

  @override
  String get roadNoneDone => '최근 30일 동안 완료한 배달이 여기에 표시돼요.';

  @override
  String get roadPeriodToday => '오늘';

  @override
  String get roadPeriodWeek => '7일';

  @override
  String get roadPeriodMonth => '30일';

  @override
  String get roadCashNote => '회사를 대신해 고객에게 받은 현금이에요. 급여가 아니에요.';

  @override
  String get roadDeliveredTitle => '배달 완료';

  @override
  String roadDeliveredCash(String amount) {
    return '이 배달에서 받은 회사 현금 $amount을(를) 가지고 있어요.';
  }

  @override
  String get roadNext => '계속하기';

  @override
  String roadContactCompany(String company) {
    return '$company에 연락';
  }

  @override
  String roadMoreJobs(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '배달 $count건 더 있음',
    );
    return '$_temp0';
  }

  @override
  String roadSince(String time) {
    return '$time부터';
  }

  @override
  String get roadMarkDelivered => '지금 배달 완료로 표시할까요?';

  @override
  String get roadMarkDeliveredMessage => '고객에게 택배가 배달됐다고 알려요.';

  @override
  String get roadRecenter => '전체 경로 보기';

  @override
  String get roadSignInTitle => '소속 회사와 함께 달리는 길';

  @override
  String get roadPay => '내 급여';

  @override
  String get roadEarned => '번 금액';

  @override
  String get roadEarnedToday => '오늘 번 금액';

  @override
  String get roadPayNote => '급여는 회사 기준으로 계산되며 회사에서 지급해요. 현금은 회사의 돈이에요.';

  @override
  String giftSentenceName(String name) {
    return '$name에게 보내는 꽃';
  }

  @override
  String giftSentenceOccasion(String words) {
    return '$words 전하는 마음';
  }

  @override
  String giftSentenceCity(String city) {
    return '$city(으)로';
  }

  @override
  String giftSentenceWhen(String when) {
    return '$when 도착';
  }

  @override
  String get giftSentenceNameHint => '이름';

  @override
  String get giftSentenceOccasionHint => '따뜻한 한마디';

  @override
  String get giftSentenceCityHint => '도시';

  @override
  String get giftSentenceWhenHint => '원하는 날';

  @override
  String get giftSentenceNameTitle => '누구에게 보내는 꽃인가요?';

  @override
  String get giftSentenceOccasionTitle => '어떤 말을 전하고 싶으세요?';

  @override
  String get giftSentenceCityTitle => '어디로 보낼까요?';

  @override
  String get giftSentenceWhenTitle => '언제 도착하면 좋을까요?';

  @override
  String get giftSentenceShow => '꽃 보기';

  @override
  String get giftSentenceKept => '답변이 주문서에 자동으로 입력됩니다.';

  @override
  String get giftPhraseLove => '사랑해요';

  @override
  String get giftPhraseBirthday => '생일 축하해요';

  @override
  String get giftPhraseAnniversary => '기념일 축하해요';

  @override
  String get giftPhraseCongratulations => '축하해요';

  @override
  String get giftPhraseBaby => '아가야 반가워';

  @override
  String get giftPhraseGetWell => '빨리 나으세요';

  @override
  String get giftPhraseThanks => '고마워요';

  @override
  String get giftPhraseSorry => '미안해요';

  @override
  String get giftPhraseSympathy => '곁에 있을게요';

  @override
  String get giftPhraseEid => '이드 무바라크';

  @override
  String get giftPhraseMothers => '어머니날 축하해요';

  @override
  String giftCardWrites(String name) {
    return '$name에게 쓰는 카드';
  }

  @override
  String get giftCardSomeone => '소중한 사람';

  @override
  String get giftCardUse => '이 카드 사용';

  @override
  String get giftCardAnother => '다른 문구';

  @override
  String get giftCardKept => '주문을 위해 저장했어요';

  @override
  String get showcaseTurnHint => '꽃을 돌려 보세요: 꽃잎마다 꽃다발이 있어요';

  @override
  String get flowerRed => '빨강';

  @override
  String get flowerPink => '분홍';

  @override
  String get flowerOrange => '주황';

  @override
  String get flowerYellow => '노랑';

  @override
  String get flowerWhite => '하양';

  @override
  String get flowerPurple => '보라';

  @override
  String get flowerBlue => '파랑';

  @override
  String giftClock(int hours, int minutes) {
    return '$hours시간 $minutes분 안에 주문하면 오늘 도착';
  }

  @override
  String flowerStems(int count) {
    return '$count송이';
  }

  @override
  String flowerEach(String price) {
    return '송이당 $price';
  }

  @override
  String get flowerShopTitle => '모든 꽃다발';

  @override
  String get flowerViewCards => '카드';

  @override
  String get flowerViewIndex => '색인';

  @override
  String get realtyTabHome => '둘러보기';

  @override
  String get realtyTabMine => '내 집';

  @override
  String get realtyProjects => '프로젝트';

  @override
  String get realtyProperties => '매물';

  @override
  String realtyFrom(String price) {
    return '$price부터';
  }

  @override
  String get realtyAskPrice => '가격 문의';

  @override
  String get realtyForSale => '매매';

  @override
  String get realtyForRent => '임대';

  @override
  String get realtyReadyNow => '즉시 입주';

  @override
  String realtyHandover(String date) {
    return '$date 입주';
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
    return '$floor층';
  }

  @override
  String get realtyGround => '1층';

  @override
  String realtyUnit(String code) {
    return '$code호';
  }

  @override
  String get realtyAvailable => '선택 가능';

  @override
  String get realtyReserved => '예약됨';

  @override
  String get realtySold => '판매 완료';

  @override
  String get realtySeeProject => '프로젝트 보기';

  @override
  String get realtyPickFloor => '층을 눌러 집을 확인하세요';

  @override
  String get realtyModels => '평면 유형';

  @override
  String get realtyFeatures => '특징';

  @override
  String get realtyAbout => '소개';

  @override
  String get realtyLocation => '위치';

  @override
  String get realtyOpenMap => '지도 열기';

  @override
  String get realtyFloorPlan => '평면도';

  @override
  String get realtyTour => '내부 둘러보기';

  @override
  String get realtyTourHint => '드래그해서 둘러보세요';

  @override
  String get realtyVideo => '영상 보기';

  @override
  String get realtyInstalments => '할부 계산';

  @override
  String get realtyDown => '계약금';

  @override
  String realtyOverYears(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count년',
    );
    return '$_temp0';
  }

  @override
  String get realtyEvery1 => '매월';

  @override
  String get realtyEvery3 => '3개월마다';

  @override
  String get realtyEvery6 => '6개월마다';

  @override
  String get realtyEvery12 => '매년';

  @override
  String get realtyPlanNote => '계약금과 할부금의 합은 가격과 같습니다.';

  @override
  String get realtyBookVisit => '방문 예약';

  @override
  String get realtyAsk => '질문하기';

  @override
  String get realtyAskHint => '무엇이 궁금하세요?';

  @override
  String get realtySend => '보내기';

  @override
  String get realtyAsked => '보냈습니다. 사무실에서 연락드리겠습니다.';

  @override
  String get realtyChooseDay => '날짜 선택';

  @override
  String get realtyChooseTime => '시간 선택';

  @override
  String get realtyNote => '전할 말씀이 있나요? (선택)';

  @override
  String get realtyVisitBooked => '방문이 예약되었습니다';

  @override
  String get realtyVisitBookedText => '사무실에서 곧 확정해 드립니다.';

  @override
  String get realtyNoSlots => '지금은 가능한 시간이 없습니다. 사무실에 문의해 주세요.';

  @override
  String get realtyCall => '전화';

  @override
  String get realtySearchHint => '프로젝트, 지역 또는 호수';

  @override
  String get realtyAny => '전체';

  @override
  String get realtyBudget => '예산';

  @override
  String realtyUpTo(String price) {
    return '$price까지';
  }

  @override
  String get realtyKind => '종류';

  @override
  String get realtyBedroomsLabel => '침실';

  @override
  String get realtyBathroomsLabel => '욕실';

  @override
  String get realtyAreaLabel => '면적';

  @override
  String get realtyPriceLabel => '가격';

  @override
  String get realtyFloorLabel => '층';

  @override
  String realtyAtLeast(int count) {
    return '$count+';
  }

  @override
  String realtyShowHomes(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count개 집 보기',
      zero: '집 없음',
    );
    return '$_temp0';
  }

  @override
  String realtyAvailableCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count개 선택 가능',
      zero: '남은 집 없음',
    );
    return '$_temp0';
  }

  @override
  String realtyBedrooms(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '침실 $count개',
    );
    return '$_temp0';
  }

  @override
  String get realtyClear => '초기화';

  @override
  String get realtyFilters => '필터';

  @override
  String get realtySortArea => '넓은 순';

  @override
  String get realtyNothing => '결과가 없습니다';

  @override
  String get realtyNothingText => '조건을 바꾸거나 사무실에 문의하세요.';

  @override
  String get realtySavedEmpty => '저장한 집이 없습니다';

  @override
  String get realtySavedEmptyText => '하트를 눌러 저장하고 비교하세요.';

  @override
  String get realtyCompare => '비교';

  @override
  String get realtyCompareText => '비교할 집을 2~3개 선택하세요.';

  @override
  String get realtySave => '저장';

  @override
  String get realtyUnsave => '저장 해제';

  @override
  String get realtyVisits => '내 방문';

  @override
  String get realtyVisitRequested => '확인 대기 중';

  @override
  String get realtyVisitConfirmed => '확정';

  @override
  String get realtyVisitDone => '방문 완료';

  @override
  String get realtyVisitMissed => '방문하지 않음';

  @override
  String get realtyVisitCancelled => '취소됨';

  @override
  String get realtyCancelVisit => '방문 취소';

  @override
  String get realtyCancelVisitSure => '이 방문을 취소할까요?';

  @override
  String realtyContract(String number) {
    return '계약서 $number';
  }

  @override
  String get realtyContractRead => '읽고 동의하기';

  @override
  String get realtyPaid => '납부';

  @override
  String get realtyLeft => '남음';

  @override
  String realtyNextPayment(String amount, String date) {
    return '다음 납부: $amount, $date';
  }

  @override
  String get realtyLate => '연체';

  @override
  String get realtyPayments => '납부 일정';

  @override
  String realtyInstalmentN(String n) {
    return '$n회차';
  }

  @override
  String get realtyTerms => '약관';

  @override
  String get realtyAgree => '계약서를 읽었으며 동의합니다.';

  @override
  String get realtyFullName => '성명';

  @override
  String get realtySign => '동의하고 서명';

  @override
  String realtySigned(String date, String name) {
    return '$name 서명, $date';
  }

  @override
  String get realtySignedDone => '서명했습니다. 새 집을 축하드립니다!';

  @override
  String get realtyMineEmpty => '방문과 계약서가 여기에 표시됩니다';

  @override
  String get realtySignInText => '로그인하면 방문, 계약서, 납부를 확인할 수 있습니다.';

  @override
  String get realtyNoProjects => '첫 프로젝트가 곧 공개됩니다';

  @override
  String get realtyOffice => '문의하기';

  @override
  String get hsTabHome => '서비스';

  @override
  String get hsTabOrders => '내 요청';

  @override
  String get hsTabWork => '내 작업';

  @override
  String get hsYourAddress => '내 주소';

  @override
  String get hsSetAddress => '주소 설정';

  @override
  String get hsChangeAddress => '주소 변경';

  @override
  String hsNearestJob(String job) {
    return '가장 가까운 $job';
  }

  @override
  String get hsNearYou => '가장 가까운 기사';

  @override
  String get hsTopRated => '평점이 높은 기사';

  @override
  String get hsNew => '신규';

  @override
  String hsMeters(String m) {
    return '${m}m';
  }

  @override
  String get hsAway => '거리';

  @override
  String get hsNotServed => '아직 이 주소는 서비스 지역이 아닙니다.';

  @override
  String get hsNobodyNear => '지금 이 주소 근처에 가능한 기사가 없습니다.';

  @override
  String get hsConfirmAddress => '주소 확인';

  @override
  String get hsMoveMap => '지도를 현관 앞으로 옮기세요';

  @override
  String get hsSearchStreet => '거리 검색';

  @override
  String get hsNoStreet => '해당 이름의 장소가 없습니다';

  @override
  String get hsDoor => '층, 호수 또는 위치 안내';

  @override
  String get hsWhatProblem => '어떤 문제인가요?';

  @override
  String get hsWhichService => '무엇이 필요하세요?';

  @override
  String get hsOtherProblem => '기타';

  @override
  String get hsDescribe => '간단히 설명해 주세요';

  @override
  String get hsSend => '요청 보내기';

  @override
  String get hsAddPhoto => '사진 추가';

  @override
  String get hsCamera => '사진 찍기';

  @override
  String get hsGallery => '사진에서 선택';

  @override
  String get hsNow => '지금';

  @override
  String get hsWhen => '언제인가요?';

  @override
  String get hsDayOver => '오늘은 마감되었습니다. 다른 날을 선택하세요.';

  @override
  String hsFirstTo(String name) {
    return '$name님에게 먼저 전달됩니다';
  }

  @override
  String get hsCash => '현금';

  @override
  String get hsCard => '카드';

  @override
  String hsAskFor(String name) {
    return '$name님에게 요청';
  }

  @override
  String get hsWorks => '이전 작업 사진';

  @override
  String hsRatings(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '평가 $count개',
      zero: '아직 평가 없음',
    );
    return '$_temp0';
  }

  @override
  String hsJobs(int count) {
    return '건의 작업';
  }

  @override
  String hsPrices(int count) {
    return '건의 견적';
  }

  @override
  String get hsAsking => '가까운 기사들에게 요청했습니다. 견적이 여기에 표시됩니다.';

  @override
  String hsUntil(String time) {
    return '견적은 $time까지 도착합니다';
  }

  @override
  String get hsTagNearest => '가장 가까움';

  @override
  String get hsTagCheapest => '최저가';

  @override
  String get hsTagRated => '최고 평점';

  @override
  String hsChoosePrice(String price) {
    return '$price 선택';
  }

  @override
  String get hsArrival => '도착까지';

  @override
  String get hsWarranty => '보증';

  @override
  String get hsPaying => '작업 후 결제';

  @override
  String hsDays(int count) {
    return '$count일';
  }

  @override
  String hsMinutes(int count) {
    return '분';
  }

  @override
  String get hsCancelRequest => '요청 취소';

  @override
  String get hsCancelSure => '이 요청을 취소할까요?';

  @override
  String get hsWaitingPrices => '견적 대기 중';

  @override
  String hsChosen(String name) {
    return '$name님이 준비 중입니다';
  }

  @override
  String hsOnTheWay(String name) {
    return '$name님이 오고 있습니다';
  }

  @override
  String hsArrived(String name) {
    return '$name님이 도착했습니다';
  }

  @override
  String hsWorking(String name) {
    return '$name님이 작업 중입니다';
  }

  @override
  String get hsDone => '완료';

  @override
  String get hsCancelled => '취소됨';

  @override
  String get hsExpired => '제시간에 응답이 없었습니다';

  @override
  String get hsAskAgain => '다시 요청';

  @override
  String get hsMessage => '메시지';

  @override
  String get hsMessages => '메시지';

  @override
  String get hsMessagesEmpty => '출입구, 주차, 층 등 도움이 될 내용을 적어 주세요.';

  @override
  String get hsMessagesClosed => '작업이 끝나 대화가 종료되었습니다.';

  @override
  String get hsWrite => '메시지 입력';

  @override
  String hsHowWas(String name) {
    return '$name님은 어떠셨나요?';
  }

  @override
  String get hsRateHint => '덧붙일 말씀이 있나요? (선택)';

  @override
  String get hsSendRating => '평가 보내기';

  @override
  String get hsThanks => '감사합니다';

  @override
  String hsPayNow(String price) {
    return '$price 결제';
  }

  @override
  String get hsPaid => '결제 완료';

  @override
  String get hsNotPaid => '미결제';

  @override
  String hsWarrantyUntil(String date) {
    return '$date까지 보증';
  }

  @override
  String get hsWarrantyOver => '보증 기간이 끝났습니다';

  @override
  String get hsWarrantyJob => '보증으로 무료';

  @override
  String get hsRepairAgain => '무료로 다시 수리';

  @override
  String get hsRepairHint => '어떤 문제가 다시 생겼나요?';

  @override
  String get hsComplain => '불만 접수';

  @override
  String get hsComplainHint => '무슨 일이 있었는지 회사에 알려주세요';

  @override
  String get hsComplaintSent => '회사에 불만이 접수되었습니다';

  @override
  String get hsComplaintOpen => '불만을 확인하고 있습니다';

  @override
  String get hsComplaintReply => '회사의 답변';

  @override
  String get hsCallCompany => '회사에 전화';

  @override
  String get hsOrdersEmpty => '요청과 보증이 여기에 표시됩니다.';

  @override
  String get hsWorkWithUs => '함께 일하기';

  @override
  String get hsJoinTitle => '가까운 곳의 일감';

  @override
  String get hsJoinText => '가까운 사람들이 요청하면 견적을 보내고, 얼마나 멀리 갈지는 직접 정합니다.';

  @override
  String get hsJoin => '지원하기';

  @override
  String get hsJoinAgain => '다시 지원하기';

  @override
  String get hsJoinClosed => '지금은 새로 모집하지 않습니다';

  @override
  String get hsJoinClosedText => '이미 함께 일하고 있다면 회사에 전화하세요.';

  @override
  String get hsWaiting => '서류를 확인하고 있습니다';

  @override
  String get hsWaitingText => '시작할 수 있을 때 알려 드립니다.';

  @override
  String get hsRefused => '지원이 승인되지 않았습니다';

  @override
  String get hsRefusedText => '내용을 수정해 다시 지원할 수 있습니다.';

  @override
  String get hsPaused => '계정이 일시 중지되었습니다';

  @override
  String get hsPausedText => '회사가 중지했습니다. 이유는 전화로 확인하세요.';

  @override
  String get hsOnline => '요청 받는 중';

  @override
  String get hsOffline => '꺼짐';

  @override
  String get hsNoneNear => '지금 가까운 요청이 없습니다';

  @override
  String get hsNoneNearText => '다음 요청이 오면 알려 드립니다.';

  @override
  String get hsYouAreOff => '요청을 받지 않는 중';

  @override
  String get hsYouAreOffText => '위에서 켜면 가까운 요청이 여기에 표시됩니다.';

  @override
  String get hsWorkArea => '작업 지역';

  @override
  String get hsMoveMapWork => '지도를 출발 지점으로 옮기세요';

  @override
  String get hsChooseOnMap => '지도에서 선택';

  @override
  String get hsOnMap => '지도에서 선택됨';

  @override
  String get hsMyPage => '내 페이지';

  @override
  String get hsAskedForYou => '회원님을 지명했습니다';

  @override
  String get hsSendPrice => '견적 보내기';

  @override
  String get hsChangePrice => '견적 수정';

  @override
  String get hsYourPrice => '견적 금액';

  @override
  String hsYourPriceIs(String price) {
    return '내 견적: $price';
  }

  @override
  String get hsPriceSent => '고객에게 견적을 보냈습니다';

  @override
  String get hsOfferNote => '고객에게 한마디 (선택)';

  @override
  String get hsNone => '없음';

  @override
  String get hsPass => '넘기기';

  @override
  String get hsWithdraw => '견적 취소';

  @override
  String get hsGo => '출발합니다';

  @override
  String get hsIAmThere => '도착했습니다';

  @override
  String get hsStart => '작업 시작';

  @override
  String get hsStepDone => '작업 완료';

  @override
  String get hsFinishSure => '작업이 끝났나요?';

  @override
  String hsCollect(String price) {
    return '현금 $price을 받으세요';
  }

  @override
  String get hsCollected => '받았습니다, 작업 완료';

  @override
  String get hsGiveBack => '이 일을 할 수 없습니다';

  @override
  String get hsGiveBackSure => '이 일을 포기할까요? 고객에게 알립니다.';

  @override
  String get hsDirections => '길찾기';

  @override
  String get hsStepNew => '신규';

  @override
  String get hsStepWay => '이동 중';

  @override
  String get hsStepThere => '도착';

  @override
  String get hsStepWorking => '작업 중';

  @override
  String get hsYours => '이 일에서 내 몫';

  @override
  String get hsNotRated => '고객이 아직 평가하지 않았습니다';

  @override
  String get hsYourPhoto => '내 사진';

  @override
  String get hsYourName => '이름';

  @override
  String get hsWhatYouDo => '어떤 일을 하시나요?';

  @override
  String get hsPapers => '서류';

  @override
  String get hsPapersText => '본인 확인을 위해 회사만 봅니다.';

  @override
  String get hsAboutYou => '소개';

  @override
  String get hsAboutYouHint => '경력과 가장 잘하는 일 (선택)';

  @override
  String get hsSendApplication => '지원서 보내기';

  @override
  String get hsYourWorks => '작업 사진';

  @override
  String get hsSaid => '고객 후기';

  @override
  String get hsJobsTitle => '내 일감';

  @override
  String get hsNoJobs => '예정된 일이 없습니다. 고객이 맡긴 일이 여기에 표시됩니다.';

  @override
  String get hsPastJobs => '지난 일감';

  @override
  String get hsEarnings => '수입';

  @override
  String get hsOwedToYou => '회사에서 받을 금액';

  @override
  String get hsOwedText => '카드로 결제된 일의 내 몫입니다.';

  @override
  String get hsYouOwe => '회사에 낼 금액';

  @override
  String get hsYouOweText => '받은 현금 중 회사 몫입니다.';

  @override
  String get hsToday => '오늘';

  @override
  String get hsWeek => '7일';

  @override
  String get hsMonth => '30일';

  @override
  String get hsRowJob => '카드로 결제된 일';

  @override
  String get hsRowShare => '현금 일감의 회사 몫';

  @override
  String get hsRowPaid => '지급됨';

  @override
  String get hsRowGiven => '회사에 납부함';

  @override
  String get hsRowOther => '회사 조정';
}
