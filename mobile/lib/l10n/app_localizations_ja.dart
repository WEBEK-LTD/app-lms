// ignore: unused_import
import 'package:intl/intl.dart' as intl;

import 'app_localizations.dart';

// ignore_for_file: type=lint

/// The translations for Japanese (`ja`).
class AppLocalizationsJa extends AppLocalizations {
  AppLocalizationsJa([String locale = 'ja']) : super(locale);

  @override
  String get languageName => '日本語';

  @override
  String get tabHome => 'ホーム';

  @override
  String get tabCourses => 'コース';

  @override
  String get tabMyCourses => 'マイコース';

  @override
  String get tabAccount => 'アカウント';

  @override
  String get tabShop => 'ショップ';

  @override
  String get tabCart => 'カート';

  @override
  String get tabBook => '予約';

  @override
  String get tabAppointments => '予約一覧';

  @override
  String get tabFavorites => 'お気に入り';

  @override
  String get tabMessages => 'メッセージ';

  @override
  String get loadingPage => 'ページを読み込み中';

  @override
  String get pageEmptyTitle => 'まだ何もありません';

  @override
  String get playVideo => '動画を再生';

  @override
  String get savedItem => '保存しました';

  @override
  String itemCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count点',
    );
    return '$_temp0';
  }

  @override
  String get searchListingsHint => '場所または物件番号';

  @override
  String get filters => '絞り込み';

  @override
  String filtersActive(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '絞り込み（$count件適用中）',
    );
    return '$_temp0';
  }

  @override
  String sortBy(String order) {
    return '並び替え：$order';
  }

  @override
  String get sortNewest => '新着順';

  @override
  String get sortPriceLowHigh => '価格の安い順';

  @override
  String get sortPriceHighLow => '価格の高い順';

  @override
  String get sortLargest => '面積の広い順';

  @override
  String get filterAll => 'すべて';

  @override
  String get filterAny => '指定なし';

  @override
  String get forSale => '売買';

  @override
  String get forRent => '賃貸';

  @override
  String get featured => 'おすすめ';

  @override
  String get negotiable => '価格相談可';

  @override
  String pricePerMonth(String price) {
    return '$price／月';
  }

  @override
  String pricePerYear(String price) {
    return '$price／年';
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
      other: '寝室$count室',
    );
    return '$_temp0';
  }

  @override
  String bathroomsCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '浴室$count室',
    );
    return '$_temp0';
  }

  @override
  String get loadingListings => '物件を読み込み中';

  @override
  String get loadingMoreListings => '他の物件を読み込み中';

  @override
  String get noListingsTitle => '物件が見つかりません';

  @override
  String get noListingsMessage => '別のキーワードを試すか、条件を減らしてください。';

  @override
  String get propertyType => '物件種別';

  @override
  String get city => '市区町村';

  @override
  String get district => '地区';

  @override
  String get priceRange => '価格';

  @override
  String get areaRange => '面積';

  @override
  String get bedrooms => '寝室';

  @override
  String get bathrooms => '浴室';

  @override
  String get minimum => '下限';

  @override
  String get maximum => '上限';

  @override
  String get reset => 'リセット';

  @override
  String get showResults => '結果を表示';

  @override
  String get loadingListing => '物件を読み込み中';

  @override
  String listingReference(String reference) {
    return '物件番号 $reference';
  }

  @override
  String get keyFacts => '物件概要';

  @override
  String get factArea => '面積';

  @override
  String get factFloor => '階';

  @override
  String get factYearBuilt => '築年';

  @override
  String get factFurnished => '家具付き';

  @override
  String get yes => 'はい';

  @override
  String get no => 'いいえ';

  @override
  String get features => '特徴・設備';

  @override
  String get description => '説明';

  @override
  String get watchVideo => '動画を見る';

  @override
  String get location => '所在地';

  @override
  String get openInMaps => '地図で開く';

  @override
  String get contactOffice => '不動産会社に連絡';

  @override
  String get call => '電話する';

  @override
  String get whatsapp => 'WhatsApp';

  @override
  String get email => 'メール';

  @override
  String get similarListings => '類似の物件';

  @override
  String get messageOffice => '不動産会社にメッセージ';

  @override
  String inquiryTemplate(String title) {
    return '「$title」に興味があります。まだ空いていますか？';
  }

  @override
  String get writeMessage => 'メッセージを入力';

  @override
  String get send => '送信';

  @override
  String photoOf(int index, int total) {
    return '写真 $index／$total';
  }

  @override
  String get saveToFavorites => 'お気に入りに追加';

  @override
  String get removeFromFavorites => 'お気に入りから削除';

  @override
  String get loadingFavorites => 'お気に入りを読み込み中';

  @override
  String get noFavoritesTitle => 'お気に入りはまだありません';

  @override
  String get noFavoritesMessage => '物件のハートをタップすると、ここに保存されます。';

  @override
  String get browseListings => '物件を見る';

  @override
  String get favoritesSignInTitle => '気になる物件を保存';

  @override
  String get favoritesSignInMessage => 'ログインすると、どの端末でもお気に入りを利用できます。';

  @override
  String get messagesSignInTitle => '不動産会社に相談';

  @override
  String get messagesSignInMessage => '物件についてメッセージを送るにはログインしてください。';

  @override
  String get signIn => 'ログイン';

  @override
  String get loadingMessages => 'メッセージを読み込み中';

  @override
  String get noMessagesTitle => 'メッセージはまだありません';

  @override
  String get noMessagesMessage => '物件についての質問はここに表示されます。';

  @override
  String unreadMessages(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '未読メッセージ$count件',
    );
    return '$_temp0';
  }

  @override
  String messageFromYou(String text) {
    return '自分：$text';
  }

  @override
  String messageFromOffice(String text) {
    return '不動産会社：$text';
  }

  @override
  String get conversationClosed => 'この会話は終了しました。';

  @override
  String get progress => '進捗';

  @override
  String get seeAll => 'すべて見る';

  @override
  String get loading => '読み込み中';

  @override
  String get offlineTitle => 'オフラインです';

  @override
  String get errorTitle => '問題が発生しました';

  @override
  String get tryAgain => '再試行';

  @override
  String get cancel => 'キャンセル';

  @override
  String durationMinutes(int minutes) {
    return '$minutes分';
  }

  @override
  String durationHours(int hours) {
    return '$hours時間';
  }

  @override
  String durationHoursMinutes(int hours, int minutes) {
    return '$hours時間$minutes分';
  }

  @override
  String get back => '戻る';

  @override
  String tabPosition(String label, int index, int count) {
    return '$label、タブ $index／$count';
  }

  @override
  String get mainNavigation => 'メインナビゲーション';

  @override
  String get sideMenuOpen => 'メニューを開く';

  @override
  String tabWithCount(String label, int count) {
    return '$label, $count';
  }

  @override
  String get maintenanceTitle => 'まもなく再開します';

  @override
  String maintenanceMessage(String name) {
    return '$nameは現在更新中です。しばらくしてからもう一度お試しください。';
  }

  @override
  String get updateRequiredTitle => 'アップデートが必要です';

  @override
  String updateRequiredMessage(String name) {
    return '$nameの新しいバージョンがあります。学習を続けるにはアプリを更新してください。';
  }

  @override
  String updateRequiredMessageApp(String name) {
    return '$nameの新しいバージョンがあります。引き続き利用するにはアプリを更新してください。';
  }

  @override
  String get updateNow => '今すぐ更新';

  @override
  String get updateRecommendedTitle => '新しいバージョンがあります';

  @override
  String updateRecommendedMessage(String name) {
    return 'ストアに$nameの新しいバージョンがあります。今すぐ更新するか、このまま使って後で更新してください。';
  }

  @override
  String appPausedTitle(String name) {
    return '$nameは一時停止中です';
  }

  @override
  String appPausedMessage(String name) {
    return '$nameの運営者が再開できます。詳しくは運営者にお問い合わせいただくか、後でもう一度お試しください。';
  }

  @override
  String get trialEndedTitle => '無料トライアルは終了しました';

  @override
  String trialEndedMessage(String name) {
    return '$nameの運営者がプランを選んで支払いを済ませると、すぐにまたご利用いただけます。';
  }

  @override
  String get trialEndedChoose => 'プランを選ぶ';

  @override
  String contactOwner(String name) {
    return '$nameに問い合わせる';
  }

  @override
  String membersClosedTitle(String name) {
    return '$nameは現在、新規会員を受け付けていません';
  }

  @override
  String membersClosedMessage(String name) {
    return '参加については$nameにお問い合わせください。アカウントをお持ちの場合は、以前使用した番号でログインしてください。';
  }

  @override
  String get connectionTitle => '接続できませんでした';

  @override
  String get done => '完了';

  @override
  String get close => '閉じる';

  @override
  String get videoQualityAuto => '自動';

  @override
  String get errorTimeout => '接続がタイムアウトしました。インターネット接続を確認して、もう一度お試しください。';

  @override
  String get errorCancelled => 'リクエストはキャンセルされました。';

  @override
  String get errorNetwork => '接続できませんでした。インターネット接続を確認して、もう一度お試しください。';

  @override
  String get error401 => 'セッションが終了しました。もう一度ログインしてください。';

  @override
  String get error403 => 'アクセス権がありません。';

  @override
  String get error404 => 'お探しのものが見つかりませんでした。';

  @override
  String get error429 => '試行回数が多すぎます。しばらく待ってからもう一度お試しください。';

  @override
  String get error503 => '現在アプリをご利用いただけません。後でもう一度お試しください。';

  @override
  String get errorGeneric => '問題が発生しました。もう一度お試しください。';

  @override
  String get errorInvalidResponse => 'アプリが受信した応答を読み取れませんでした。';

  @override
  String get errorPurchaseNotAllowed => 'このコースは、お使いのアカウントではまだ利用できません。';

  @override
  String get free => '無料';

  @override
  String get questionSingleChoice => '単一選択';

  @override
  String get questionMultipleChoice => '複数選択';

  @override
  String get questionTrueFalse => '正誤問題';

  @override
  String get questionShortAnswer => '短答式';

  @override
  String get questionOpenEnded => '記述式';

  @override
  String get questionFillInBlank => '穴埋め';

  @override
  String get questionOrdering => '並べ替え';

  @override
  String get questionMatching => '組み合わせ';

  @override
  String get questionImageAnswer => '画像で回答';

  @override
  String get questionOther => '質問';

  @override
  String get attemptPassed => '合格';

  @override
  String get attemptFailed => '不合格';

  @override
  String get attemptPendingReview => '採点待ち';

  @override
  String countryName(String code) {
    String _temp0 = intl.Intl.selectLogic(code, {
      'AF': 'アフガニスタン',
      'AL': 'アルバニア',
      'DZ': 'アルジェリア',
      'AR': 'アルゼンチン',
      'AU': 'オーストラリア',
      'AT': 'オーストリア',
      'AZ': 'アゼルバイジャン',
      'BH': 'バーレーン',
      'BD': 'バングラデシュ',
      'BE': 'ベルギー',
      'BA': 'ボスニア・ヘルツェゴビナ',
      'BR': 'ブラジル',
      'BG': 'ブルガリア',
      'CA': 'カナダ',
      'CN': '中国',
      'HR': 'クロアチア',
      'CY': 'キプロス',
      'CZ': 'チェコ',
      'DK': 'デンマーク',
      'EG': 'エジプト',
      'FI': 'フィンランド',
      'FR': 'フランス',
      'GE': 'ジョージア',
      'DE': 'ドイツ',
      'GR': 'ギリシャ',
      'HU': 'ハンガリー',
      'IN': 'インド',
      'ID': 'インドネシア',
      'IR': 'イラン',
      'IQ': 'イラク',
      'IE': 'アイルランド',
      'IT': 'イタリア',
      'JP': '日本',
      'JO': 'ヨルダン',
      'KZ': 'カザフスタン',
      'KE': 'ケニア',
      'XK': 'コソボ',
      'KW': 'クウェート',
      'KG': 'キルギス',
      'LB': 'レバノン',
      'LY': 'リビア',
      'MY': 'マレーシア',
      'MX': 'メキシコ',
      'MA': 'モロッコ',
      'NL': 'オランダ',
      'NZ': 'ニュージーランド',
      'NG': 'ナイジェリア',
      'MK': '北マケドニア',
      'NO': 'ノルウェー',
      'OM': 'オマーン',
      'PK': 'パキスタン',
      'PS': 'パレスチナ',
      'PH': 'フィリピン',
      'PL': 'ポーランド',
      'PT': 'ポルトガル',
      'QA': 'カタール',
      'RO': 'ルーマニア',
      'RU': 'ロシア',
      'SA': 'サウジアラビア',
      'RS': 'セルビア',
      'SG': 'シンガポール',
      'SO': 'ソマリア',
      'ZA': '南アフリカ',
      'KR': '韓国',
      'ES': 'スペイン',
      'SD': 'スーダン',
      'SE': 'スウェーデン',
      'CH': 'スイス',
      'SY': 'シリア',
      'TN': 'チュニジア',
      'TR': 'トルコ',
      'TM': 'トルクメニスタン',
      'UA': 'ウクライナ',
      'AE': 'アラブ首長国連邦',
      'GB': 'イギリス',
      'US': 'アメリカ合衆国',
      'UZ': 'ウズベキスタン',
      'YE': 'イエメン',
      'other': '$code',
    });
    return '$_temp0';
  }

  @override
  String get pageNotFound => 'このページは存在しません';

  @override
  String get goHome => 'ホームへ';

  @override
  String get profileSaved => 'プロフィールを保存しました';

  @override
  String get editProfile => 'プロフィールを編集';

  @override
  String get save => '保存';

  @override
  String get fullName => '氏名';

  @override
  String get enterName => 'お名前を入力してください。';

  @override
  String get emailOptional => 'メールアドレス（任意）';

  @override
  String get enterValidEmail => '有効なメールアドレスを入力してください。';

  @override
  String get enterEmail => 'メールアドレスを入力してください。';

  @override
  String get enterCity => '市区町村を入力してください。';

  @override
  String get cityOptional => '市区町村（任意）';

  @override
  String get mobileNumber => '携帯電話番号';

  @override
  String get mobileNumberLocked => '携帯電話番号はログインに使用するため、ここでは変更できません。';

  @override
  String signOutDeviceTitle(String device) {
    return '$deviceをログアウトしますか？';
  }

  @override
  String get signOutDeviceMessage => 'その端末で再びログインするには、認証コードが必要です。';

  @override
  String get signOut => 'ログアウト';

  @override
  String signOutDevice(String device) {
    return '$deviceをログアウト';
  }

  @override
  String get registeredDevices => '登録済みの端末';

  @override
  String deviceLimit(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'このアカウントは$count台の端末で利用できます。',
    );
    return '$_temp0';
  }

  @override
  String get deviceNoLimit => 'このアカウントは何台の端末でも利用できます。';

  @override
  String devicesCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '端末$count台',
    );
    return '$_temp0';
  }

  @override
  String thisDevice(String device) {
    return '$device（この端末）';
  }

  @override
  String lastUsed(String date) {
    return '最終使用：$date';
  }

  @override
  String get myCertificates => '修了証';

  @override
  String get noCertificatesTitle => '修了証はまだありません';

  @override
  String get noCertificatesMessage => 'コースを修了すると修了証が発行されます。';

  @override
  String get noQuizResultsTitle => 'クイズの結果はまだありません';

  @override
  String get noQuizResultsMessage => 'クイズの点数はここに表示されます。';

  @override
  String get quizResults => 'クイズの結果';

  @override
  String get justNow => 'たった今';

  @override
  String minutesAgo(int minutes) {
    return '$minutes分前';
  }

  @override
  String hoursAgo(int hours) {
    return '$hours時間前';
  }

  @override
  String get yesterday => '昨日';

  @override
  String daysAgo(int days) {
    return '$days日前';
  }

  @override
  String get noNotificationsTitle => '通知はまだありません';

  @override
  String get noNotificationsMessage => '新しいレッスン、お知らせ、質問への回答はここに表示されます。';

  @override
  String get noNotificationsMessageStore =>
      'ご注文の状況、お得な情報、ショップからのお知らせはここに表示されます。';

  @override
  String get noNotificationsMessageFlowers =>
      'ご注文と配達の状況、お得な情報、ショップからのお知らせはここに表示されます。';

  @override
  String get noNotificationsMessageFood => 'ご注文の状況、お得な情報、お知らせはここに表示されます。';

  @override
  String get noNotificationsMessageBookings => '予約の確認、リマインダー、お知らせはここに表示されます。';

  @override
  String get noNotificationsMessageListings =>
      'お問い合わせへの返信、新着物件、お知らせはここに表示されます。';

  @override
  String get noNotificationsMessageNews => '速報と新着記事はここに表示されます。';

  @override
  String get noNotificationsMessageEvents =>
      'チケットの状況、イベントのリマインダー、お知らせはここに表示されます。';

  @override
  String get noNotificationsMessageDonations => 'キャンペーンの最新情報とお知らせはここに表示されます。';

  @override
  String get noNotificationsMessageDelivery => '荷物の状況とお知らせはここに表示されます。';

  @override
  String get noNotificationsMessageRides => '乗車の状況、お得な情報、お知らせはここに表示されます。';

  @override
  String get noNotificationsMessageTravel => '予約と旅行の状況、お得な情報、お知らせはここに表示されます。';

  @override
  String get noNotificationsMessageSchool => '学校からのお知らせ、宿題、成績、メッセージはここに表示されます。';

  @override
  String get notifications => '通知';

  @override
  String get unread => '未読';

  @override
  String get noOrdersTitle => '注文はまだありません';

  @override
  String get noOrdersMessage => 'ご購入の履歴はここに表示されます。';

  @override
  String get myOrders => '注文履歴';

  @override
  String orderNumber(String number) {
    return '注文番号 $number';
  }

  @override
  String lineQuantity(String name, int quantity) {
    return '$name × $quantity';
  }

  @override
  String get logOutTitle => 'ログアウトしますか？';

  @override
  String get logOutMessage => '再びログインするには認証コードが必要です。';

  @override
  String get logOut => 'ログアウト';

  @override
  String get edit => '編集';

  @override
  String get giftStepFrom => '贈り主';

  @override
  String get giftStepFor => '宛先';

  @override
  String get giftStepWhen => '日時';

  @override
  String get giftStepMessage => 'メッセージ';

  @override
  String get giftStepPay => '支払う';

  @override
  String get giftCard => 'カード';

  @override
  String get giftTo => 'お届け先';

  @override
  String get giftFrom => '贈り主';

  @override
  String get giftSomeone => 'あなたを想う人より';

  @override
  String get giftArrives => 'お届け日';

  @override
  String get shopping => 'ショッピング';

  @override
  String get learning => '学習';

  @override
  String get wishlist => 'お気に入り';

  @override
  String get accountAndApp => 'アカウントとアプリ';

  @override
  String get settings => '設定';

  @override
  String get helpAndSupport => 'ヘルプとサポート';

  @override
  String get privacyPolicy => 'プライバシーポリシー';

  @override
  String get termsAndConditions => '利用規約';

  @override
  String get deleteAccountTitle => 'アカウントを削除しますか？';

  @override
  String get deleteAccountMessage =>
      'アカウント、学習の進捗、受講登録が削除され、すべての端末でログアウトされます。この操作は元に戻せません。';

  @override
  String get deleteAccountMessageApp =>
      'アカウントとその情報が削除され、すべての端末でログアウトされます。この操作は元に戻せません。';

  @override
  String get deleteAccount => 'アカウントを削除';

  @override
  String get accountDeleted => 'アカウントを削除しました。';

  @override
  String get display => '表示';

  @override
  String get appearance => '外観';

  @override
  String get themeSystem => 'システム設定';

  @override
  String get themeLight => 'ライト';

  @override
  String get themeDark => 'ダーク';

  @override
  String get video => '動画';

  @override
  String get defaultQuality => '標準の画質';

  @override
  String get playbackSpeed => '再生速度';

  @override
  String get autoplayNext => '次のレッスンを自動再生';

  @override
  String get newsAndOffers => 'お知らせと特典';

  @override
  String get notifyNewLessons => '受講中コースの新しいレッスン';

  @override
  String get notifyAnnouncements => '講師からのお知らせ';

  @override
  String get notifyDailyReminder => '毎日の学習リマインダー';

  @override
  String get security => 'セキュリティ';

  @override
  String devicesUsed(int used, int limit) {
    return '$used／$limit';
  }

  @override
  String version(String version) {
    return 'バージョン $version';
  }

  @override
  String get language => '言語';

  @override
  String get notNow => '後で';

  @override
  String get welcome => 'ようこそ';

  @override
  String get signInIntro => '携帯電話番号でログインしてください。認証コードをお送りします。';

  @override
  String chooseCountryCode(String code) {
    return '国番号 $code。国番号を選択';
  }

  @override
  String get sendCode => 'コードを送信';

  @override
  String get signInNewHere => '初めての方は、認証後にお名前を伺い、この番号でアカウントを作成します。';

  @override
  String signInRegisteredOnly(String site) {
    return '$siteに登録した携帯電話番号を入力してください。';
  }

  @override
  String tooManyAttemptsSeconds(int seconds) {
    return '試行回数が多すぎます。$seconds秒後にもう一度お試しください。';
  }

  @override
  String logoOf(String name) {
    return '$nameのロゴ';
  }

  @override
  String legalAgreeBoth(String terms, String privacy) {
    return '続行すると、$termsと$privacyに同意したことになります';
  }

  @override
  String legalAgreeOne(String document) {
    return '続行すると、$documentに同意したことになります';
  }

  @override
  String get searchCountry => '国名または国番号を検索';

  @override
  String useCode(String code) {
    return '$codeを使う';
  }

  @override
  String get codeExpired => 'このコードは有効期限が切れています。新しいコードをリクエストしてください。';

  @override
  String get noAccountForNumber => 'この番号のアカウントはありません。アカデミーにお問い合わせください。';

  @override
  String get noAccountForNumberApp => 'この番号のアカウントはありません。お問い合わせください。';

  @override
  String get noAccountForNumberSchool => 'この番号のアカウントはありません。学校にお問い合わせください。';

  @override
  String get newCodeSent => '新しいコードを送信しました。';

  @override
  String get enterCode => '認証コードを入力';

  @override
  String codeSentTo(String number) {
    return '$numberにコードを送信しました';
  }

  @override
  String get changeNumber => '番号を変更';

  @override
  String get signInWithPhone => '電話番号';

  @override
  String get signInWithEmail => 'メール';

  @override
  String get signInMethodLabel => 'ログイン方法';

  @override
  String get emailAddress => 'メールアドレス';

  @override
  String get password => 'パスワード';

  @override
  String get forgotPassword => 'パスワードをお忘れですか？';

  @override
  String get signInIntroEmail => 'メールアドレスでログインしてください。認証コードをお送りします。';

  @override
  String get signInIntroPassword => 'アカウントのメールアドレスとパスワードでログインしてください。';

  @override
  String get signInNewHereEmail => '初めての方は、認証後にお名前を伺い、このメールアドレスでアカウントを作成します。';

  @override
  String signInPasswordAccountsOnly(String site) {
    return '$siteのアカウントのメールアドレスとパスワードを入力してください。';
  }

  @override
  String get changeEmail => 'メールアドレスを変更';

  @override
  String get noAccountForEmail => 'このメールアドレスのアカウントはありません。';

  @override
  String get invalidEmail => '有効なメールアドレスを入力してください。';

  @override
  String resendCodeIn(String time) {
    return '$time後に新しいコードをリクエストできます';
  }

  @override
  String get sending => '送信中…';

  @override
  String get sendNewCode => 'コードを再送信';

  @override
  String get verifyAndSignIn => '認証してログイン';

  @override
  String codeFieldLabel(int length) {
    return '認証コード（$length桁）';
  }

  @override
  String get createYourAccount => 'アカウントを作成';

  @override
  String signupIntro(String site) {
    return '番号を認証しました。お名前を入力して$siteへの登録を完了してください。';
  }

  @override
  String get createAccount => 'アカウント作成';

  @override
  String get loadingHome => 'ホームを読み込み中';

  @override
  String get goodMorning => 'おはようございます';

  @override
  String get goodAfternoon => 'こんにちは';

  @override
  String get goodEvening => 'こんばんは';

  @override
  String get continueLearning => '学習を続ける';

  @override
  String get categories => 'カテゴリー';

  @override
  String get featuredCourses => 'おすすめコース';

  @override
  String get latestCourses => '新着コース';

  @override
  String notificationsUnread(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '通知（未読$count件）',
    );
    return '$_temp0';
  }

  @override
  String get announcement => 'お知らせ';

  @override
  String get searchForCourse => 'コースを検索';

  @override
  String get welcomeBack => 'おかえりなさい';

  @override
  String get whatToLearn => '何を学びたいですか？';

  @override
  String get forYou => 'あなたへのおすすめ';

  @override
  String get newCourses => '新着';

  @override
  String get learn => '学ぶ';

  @override
  String get searchCourses => 'コースを検索';

  @override
  String get newCoursesShowHere => '新しいコースはここに表示されます。';

  @override
  String get noCoursesYet => 'コースはまだありません';

  @override
  String courseCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$countコース',
    );
    return '$_temp0';
  }

  @override
  String lessonCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$countレッスン',
    );
    return '$_temp0';
  }

  @override
  String questionCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '質問$count件',
    );
    return '$_temp0';
  }

  @override
  String answerCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '回答$count件',
    );
    return '$_temp0';
  }

  @override
  String ratingCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '評価$count件',
    );
    return '$_temp0';
  }

  @override
  String reviewCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'レビュー$count件',
    );
    return '$_temp0';
  }

  @override
  String starCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '星$countつ',
    );
    return '$_temp0';
  }

  @override
  String get enrolled => '受講中';

  @override
  String ratedOutOf5(String rating) {
    return '評価 5点中$rating点';
  }

  @override
  String continueCourseLabel(String title, int percent) {
    return '「$title」を続ける、$percent%完了';
  }

  @override
  String continueCourseNextLabel(String title, int percent, String next) {
    return '「$title」を続ける、$percent%完了、次は$next';
  }

  @override
  String lessonsDone(int done, int total) {
    return '$totalレッスン中$doneレッスン';
  }

  @override
  String get continueAction => '続ける';

  @override
  String get sortPopular => '人気';

  @override
  String get sortAtoZ => '名前順';

  @override
  String get allCourses => 'すべてのコース';

  @override
  String get searchCoursesHint => 'コース名または講師名';

  @override
  String get filtersAndSorting => '絞り込みと並び替え';

  @override
  String get paid => '有料';

  @override
  String removeFilter(String name) {
    return '$name  ×';
  }

  @override
  String get noCoursesFound => 'コースが見つかりません';

  @override
  String get noCoursesFoundFiltered => '別のキーワードで検索するか、絞り込みを解除してください。';

  @override
  String get noCoursesPublished => '公開されたコースはここに表示されます。';

  @override
  String get clearFilters => '絞り込みを解除';

  @override
  String get loadMoreFailed => '読み込めませんでした。再試行';

  @override
  String get loadingMoreCourses => '他のコースを読み込み中';

  @override
  String get sortByTitle => '並び替え';

  @override
  String get category => 'カテゴリー';

  @override
  String get categoriesFailed => 'カテゴリーを読み込めませんでした。';

  @override
  String get showCourses => 'コースを表示';

  @override
  String get enrollToOpen => 'この項目を開くには、コースの受講登録をしてください。';

  @override
  String get assignmentsOnWebsite => '課題とライブ授業は、現在ウェブサイトでご利用いただけます。';

  @override
  String get enrolledMessage => '受講登録が完了しました。学習をお楽しみください！';

  @override
  String get checkout => 'ご注文手続き';

  @override
  String get checkoutFailed => 'お支払い画面を開けませんでした。';

  @override
  String get loadingCourse => 'コースを読み込み中';

  @override
  String get overview => '概要';

  @override
  String get curriculum => 'カリキュラム';

  @override
  String get reviews => 'レビュー';

  @override
  String get questionsAndAnswers => 'Q&A';

  @override
  String get removeFromWishlist => 'お気に入りから削除';

  @override
  String get addToWishlist => 'お気に入りに追加';

  @override
  String get certificate => '修了証';

  @override
  String get instructor => '講師';

  @override
  String get noDescription => '説明はまだありません。';

  @override
  String get aboutInstructor => '講師について';

  @override
  String get courseLearn => '学習内容';

  @override
  String get courseRequirements => '受講の前提条件';

  @override
  String get courseAudience => '対象となる方';

  @override
  String get courseIncludes => 'このコースの内容';

  @override
  String studentCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '受講者$count人',
    );
    return '$_temp0';
  }

  @override
  String get curriculumEmpty => 'カリキュラムはここに表示されます。';

  @override
  String get loadingCurriculum => 'カリキュラムを読み込み中';

  @override
  String get freePreviewLower => '無料プレビュー';

  @override
  String get lockedLower => 'ロック中';

  @override
  String get completedLower => '完了';

  @override
  String get freePreview => '無料プレビュー';

  @override
  String get enrollForFree => '無料で受講登録';

  @override
  String get enrollNow => '受講登録する';

  @override
  String get coursePrice => '受講料';

  @override
  String get askQuestion => '質問する';

  @override
  String get askQuestionHint => 'このコースについて質問したいことを入力してください。';

  @override
  String get sendQuestion => '質問を送信';

  @override
  String get loadingQuestions => '質問を読み込み中';

  @override
  String get noQuestionsTitle => '質問はまだありません';

  @override
  String get noQuestionsMessage => 'このコースについて、講師に何でも質問できます。';

  @override
  String get loadingEllipsis => '読み込み中…';

  @override
  String get showMoreQuestions => '質問をもっと見る';

  @override
  String get noAnswersYet => '回答はまだありません';

  @override
  String get writeReply => '返信を入力';

  @override
  String get sendReply => '返信を送信';

  @override
  String get answerNotification => '講師が回答すると通知が届きます。';

  @override
  String get loadingQuestion => '質問を読み込み中';

  @override
  String get writeReview => 'レビューを書く';

  @override
  String get editReview => 'レビューを編集';

  @override
  String get reviewHint => '良かった点や改善してほしい点（任意）';

  @override
  String get postReview => 'レビューを投稿';

  @override
  String get chooseRating => '1～5の星で評価してください。';

  @override
  String get reviewPending => 'ありがとうございます！レビューはアカデミーの承認後に掲載されます。';

  @override
  String get reviewThanks => 'レビューありがとうございます！';

  @override
  String get loadingReviews => 'レビューを読み込み中';

  @override
  String get noReviewsBeFirst => 'レビューはまだありません。最初の感想を投稿しませんか。';

  @override
  String get noReviews => 'レビューはまだありません。';

  @override
  String get showMoreReviews => 'レビューをもっと見る';

  @override
  String starsCount(int stars, int count) {
    return '星$starsつ：$count件';
  }

  @override
  String get reviewAwaitingApproval => 'アカデミーの承認を待っています。';

  @override
  String personYou(String name) {
    return '$name（自分）';
  }

  @override
  String ratingOutOf5(String rating) {
    return '5点中$rating点';
  }

  @override
  String get inProgress => '受講中';

  @override
  String get completed => '修了';

  @override
  String get noCoursesInProgress => '受講中のコースはありません';

  @override
  String get noCompletedCourses => '修了したコースはまだありません';

  @override
  String get noCoursesInProgressMessage => '受講登録したコースはここに表示されます。';

  @override
  String get noCompletedCoursesMessage => 'コースを修了するとここに表示されます。';

  @override
  String get browseCourses => 'コースを探す';

  @override
  String courseProgressLabel(String title, int percent) {
    return '$title、$percent%完了';
  }

  @override
  String courseProgressNextLabel(String title, int percent, String next) {
    return '$title、$percent%完了、次は$next';
  }

  @override
  String nextItem(String title) {
    return '次：$title';
  }

  @override
  String get wishlistEmptyTitle => 'お気に入りは空です';

  @override
  String get wishlistEmptyMessage => '商品のハートをタップすると、ここに保存されます。';

  @override
  String get courseComplete => 'コース修了です。お疲れさまでした！';

  @override
  String lessonComplete(int percent) {
    return 'レッスン完了 · コースの$percent%が終わりました';
  }

  @override
  String get keepWatching => '続きを視聴';

  @override
  String get watchMore => 'このレッスンを完了にするには、動画をもう少し視聴してください。';

  @override
  String watchAtLeast(int percent) {
    return 'このレッスンを完了にするには、動画を$percent%以上視聴してください。';
  }

  @override
  String get ok => 'OK';

  @override
  String get loadingLesson => 'レッスンを読み込み中';

  @override
  String get lessonLocked => 'このレッスンはロックされています';

  @override
  String get lessonLockedEnroll => 'このレッスンを開くには、コースの受講登録をしてください。';

  @override
  String get lessonLockedSignIn => 'このレッスンを開くにはログインしてください。';

  @override
  String lessonPosition(int index, int total) {
    return 'レッスン $index／$total';
  }

  @override
  String get lesson => 'レッスン';

  @override
  String get lessons => 'レッスン';

  @override
  String get notes => 'ノート';

  @override
  String get attachments => '添付ファイル';

  @override
  String get noAttachments => 'このレッスンに添付ファイルはありません。';

  @override
  String get previousLesson => '前のレッスン';

  @override
  String get signInToTrack => '進捗を記録するにはログイン';

  @override
  String get markComplete => '完了にする';

  @override
  String get nextLesson => '次のレッスン';

  @override
  String get playingNow => '再生中';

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
  String get videoFailed => '動画を再生できませんでした。';

  @override
  String get loadingVideo => '動画を読み込み中';

  @override
  String get screenRecording => '画面収録中です。視聴を続けるには収録を停止してください。';

  @override
  String get videoUnavailable => 'この動画は利用できません。';

  @override
  String get pause => '一時停止';

  @override
  String get play => '再生';

  @override
  String get playAgain => 'もう一度再生';

  @override
  String positionOf(String position, String duration) {
    return '$duration中$position';
  }

  @override
  String playbackSpeedIs(String speed) {
    return '再生速度 $speed';
  }

  @override
  String get exitFullScreen => '全画面表示を終了';

  @override
  String get fullScreen => '全画面表示';

  @override
  String get back10Seconds => '10秒戻る';

  @override
  String get forward10Seconds => '10秒進む';

  @override
  String get captionsTurnOn => '字幕をオン';

  @override
  String get captionsTurnOff => '字幕をオフ';

  @override
  String get videoQuality => '画質';

  @override
  String get loadingEmbed => '埋め込みコンテンツを読み込み中';

  @override
  String embedFrom(String host) {
    return '$hostの埋め込みコンテンツ';
  }

  @override
  String get openFullScreen => '全画面で開く';

  @override
  String get interactive => 'インタラクティブ';

  @override
  String get embeddedContent => '埋め込みコンテンツ';

  @override
  String get opensFullScreen => 'このコンテンツは全画面で開きます。';

  @override
  String get open => '開く';

  @override
  String get rotateScreen => '画面を回転';

  @override
  String get code => 'コード';

  @override
  String codeIn(String language) {
    return '$languageのコード';
  }

  @override
  String get copyCode => 'コードをコピー';

  @override
  String get codeCopied => 'コードをコピーしました';

  @override
  String get copy => 'コピー';

  @override
  String get answerTrue => '正';

  @override
  String get answerFalse => '誤';

  @override
  String get submitQuizTitle => 'クイズを提出しますか？';

  @override
  String unansweredQuestions(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '未回答の質問が$count問あります。',
    );
    return '$_temp0';
  }

  @override
  String get submit => '提出';

  @override
  String get timeUp => '時間切れです。回答は提出されました。';

  @override
  String get leaveQuizTitle => 'クイズを中断しますか？';

  @override
  String get leaveQuizMessage => '回答は提出されません。';

  @override
  String get leave => '中断';

  @override
  String get closeQuiz => 'クイズを閉じる';

  @override
  String get loadingQuiz => 'クイズを読み込み中';

  @override
  String timeLeft(String time) {
    return '残り時間 $time';
  }

  @override
  String get quizNoQuestions => 'このクイズにはまだ問題がありません';

  @override
  String questionPosition(int index, int total) {
    return '問題 $index／$total';
  }

  @override
  String get previous => '前へ';

  @override
  String get submitQuiz => 'クイズを提出';

  @override
  String get nextQuestion => '次の問題';

  @override
  String timeLimit(String duration) {
    return '制限時間$duration';
  }

  @override
  String passMark(int percent) {
    return '合格ライン $percent%';
  }

  @override
  String get unlimitedAttempts => '受験回数無制限';

  @override
  String attemptsUsed(int used, int allowed) {
    return '$allowed回中$used回受験済み';
  }

  @override
  String get lastResult => '前回の結果';

  @override
  String get startQuiz => 'クイズを開始';

  @override
  String get startNewAttempt => 'もう一度挑戦';

  @override
  String get noAttemptsLeft => 'このクイズの受験回数の上限に達しました。';

  @override
  String get youPassed => '合格です';

  @override
  String get notPassedThisTime => '今回は不合格です';

  @override
  String get submittedForReview => '採点に提出しました';

  @override
  String yourScore(String score) {
    return '得点：$score%';
  }

  @override
  String passMarkColon(int percent) {
    return '合格ライン：$percent%';
  }

  @override
  String get instructorWillReview => '講師が回答を確認します。';

  @override
  String get backToCourse => 'コースに戻る';

  @override
  String get questionNotSupported => 'この問題はアプリで表示できません。';

  @override
  String get answerBelow => '下に回答してください。次に進むと回答は保存されます。';

  @override
  String get chooseAll => '当てはまるものをすべて選択';

  @override
  String get chooseOne => '1つ選択してください';

  @override
  String get quiz => 'クイズ';

  @override
  String get noDeliveryDays => '現在、指定できる配達日はありません。';

  @override
  String get deliveryDate => '配達日';

  @override
  String get deliveryDateOptional => '配達日（任意）';

  @override
  String get emptyCartTitle => 'カートを空にしますか？';

  @override
  String get emptyCartMessage => 'カート内の商品がすべて削除されます。';

  @override
  String get emptyCart => 'カートを空にする';

  @override
  String get orderPlaced => 'ありがとうございます！ご注文を承りました。';

  @override
  String get shopClosedTitle => '現在、ショップは営業時間外です';

  @override
  String get tryLater => '後でもう一度お試しください。';

  @override
  String get cartEmptyTitle => 'カートは空です';

  @override
  String get cartEmptyMessage => '追加した商品はここに表示されます。';

  @override
  String get startShopping => '買い物を始める';

  @override
  String get choose => '選択';

  @override
  String get giftMessage => 'ギフトメッセージ（任意）';

  @override
  String get giftMessageHint => 'ご注文に添えてお届けします。';

  @override
  String get subtotal => '小計';

  @override
  String get deliveryAndTaxes => '配送料と税はご注文手続き時に加算されます。';

  @override
  String get fixCartItems => '続行するには、上の印の付いた商品を変更または削除してください。';

  @override
  String get chooseDeliveryDate => '続行するには配達日を選んでください。';

  @override
  String removeItem(String name) {
    return '$nameを削除';
  }

  @override
  String get customerReviewsShowHere => 'お客様のレビューはここに表示されます。';

  @override
  String get loadingProduct => '商品を読み込み中';

  @override
  String get addedToCart => 'カートに追加しました';

  @override
  String get cartFull => 'カートがいっぱいです。';

  @override
  String get viewCart => 'カートを見る';

  @override
  String cartWithItems(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'カート（$count点）',
    );
    return '$_temp0';
  }

  @override
  String get youMayAlsoLike => 'こちらもおすすめ';

  @override
  String get addToCart => 'カートに追加';

  @override
  String chooseOptions(String options) {
    return '$optionsを選択';
  }

  @override
  String get notAvailableInOptions => 'この組み合わせはご用意がありません';

  @override
  String get outOfStock => '在庫切れ';

  @override
  String get notSoldInApp => 'この商品はアプリでは販売していません。';

  @override
  String get orderingNotOpen => 'アプリでのご注文はまだ受け付けていません。';

  @override
  String get optionsLower => 'オプション';

  @override
  String get listAnd => 'と';

  @override
  String get productPhoto => '商品写真';

  @override
  String productPhotoOf(int index, int total) {
    return '商品写真 $index／$total';
  }

  @override
  String get quantity => '数量';

  @override
  String get sortBestSelling => '売れ筋順';

  @override
  String get sortTopRated => '評価の高い順';

  @override
  String get sortName => '名前';

  @override
  String get searchProducts => '商品を検索';

  @override
  String get onSale => 'セール中';

  @override
  String get loadingProducts => '商品を読み込み中';

  @override
  String get noProductsTitle => '商品が見つかりません';

  @override
  String get noProductsMessage => '別のキーワードやカテゴリーをお試しください。';

  @override
  String get loadingMoreProducts => '他の商品を読み込み中';

  @override
  String get loadingShop => 'ショップを読み込み中';

  @override
  String get shopGettingReady => 'ショップは準備中です';

  @override
  String get newProductsSoon => '新しい商品がまもなく登場します。';

  @override
  String get newArrivals => '新着商品';

  @override
  String get bestSellers => 'ベストセラー';

  @override
  String get offer => 'お得な情報';

  @override
  String wasPrice(String price) {
    return '通常価格 $price';
  }

  @override
  String get inStock => '在庫あり';

  @override
  String get onBackorder => 'お取り寄せ可能';

  @override
  String get onSaleLower => 'セール中';

  @override
  String get outOfStockLower => '在庫切れ';

  @override
  String get sale => 'セール';

  @override
  String get fewer => '減らす';

  @override
  String quantityIs(int quantity) {
    return '数量 $quantity';
  }

  @override
  String get more => '増やす';

  @override
  String get loadingAppointments => '予約を読み込み中';

  @override
  String get noUpcomingAppointments => '今後の予約はありません';

  @override
  String get noUpcomingAppointmentsMessage => '予約するとここに表示されます。';

  @override
  String get bookAppointment => '予約する';

  @override
  String get noPastAppointments => '過去の予約はありません';

  @override
  String get upcoming => '今後';

  @override
  String get past => '過去';

  @override
  String get cancelAppointmentTitle => 'この予約をキャンセルしますか？';

  @override
  String get cancelAppointment => '予約をキャンセル';

  @override
  String get appointmentCancelled => '予約をキャンセルしました。';

  @override
  String get appointment => '予約';

  @override
  String get loadingAppointment => '予約を読み込み中';

  @override
  String get cancelling => 'キャンセル中';

  @override
  String withStaff(String name) {
    return '担当：$name';
  }

  @override
  String withStaffLower(String name) {
    return '担当：$name';
  }

  @override
  String get contactToChange => '変更やキャンセルは、お問い合わせください。';

  @override
  String get tooLateToCancel => 'アプリでキャンセルできる期限を過ぎています。変更はお問い合わせください。';

  @override
  String cancelUpTo(String duration) {
    return '開始の$duration前までキャンセルできます。';
  }

  @override
  String get gettingReady => '準備中';

  @override
  String get servicesSoon => '予約できるサービスがまもなく表示されます。';

  @override
  String get nextAppointment => '次回の予約';

  @override
  String get services => 'サービス';

  @override
  String get ourTeam => 'スタッフ紹介';

  @override
  String get loadingService => 'サービスを読み込み中';

  @override
  String get appointmentBooked => '予約が完了しました。';

  @override
  String get slotTaken => 'この時間はたった今埋まりました。別の時間を選んでください。';

  @override
  String get withTitle => '担当';

  @override
  String get chooseTime => '時間を選択';

  @override
  String get findingTimes => '空き時間を検索中';

  @override
  String bookSlot(String time) {
    return '$timeを予約';
  }

  @override
  String dayAtTime(String day, String time) {
    return '$day $time';
  }

  @override
  String get noTimesThisWeek => '今週は空きがありません';

  @override
  String get tryAnotherWeek => '別の週、または担当者指定なしをお試しください。';

  @override
  String get nextWeek => '翌週';

  @override
  String get previousWeek => '前の週';

  @override
  String get noTimesThisDay => 'この日は空きがありません。';

  @override
  String timesIn(String zone) {
    return '時刻は$zoneのタイムゾーンで表示しています。';
  }

  @override
  String get anyone => '指定なし';

  @override
  String freeTimeCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '空き$count枠',
    );
    return '$_temp0';
  }

  @override
  String get noFreeTimes => '空きなし';

  @override
  String get confirmYourBooking => '予約内容の確認';

  @override
  String get anyoneAvailable => '担当者指定なし';

  @override
  String get noteForBusiness => 'お店へのメモ（任意）';

  @override
  String get confirmBooking => '予約を確定';

  @override
  String get loadingServices => 'サービスを読み込み中';

  @override
  String get noServicesYet => 'サービスはまだありません';

  @override
  String get noMatches => '該当なし';

  @override
  String get servicesShowHere => '予約できるサービスはここに表示されます。';

  @override
  String get tryAnotherWord => '別のキーワードをお試しください。';

  @override
  String get searchServices => 'サービスを検索';

  @override
  String get previewTitle => 'アプリのプレビュー';

  @override
  String get previewInstalledAppOnly => 'インストールしたアプリで利用できます';

  @override
  String get previewWebPageNote => '埋め込み動画や支払いページなどのウェブページは、インストールしたアプリで開きます。';

  @override
  String get previewOpenInNewTab => '新しいタブで開く';

  @override
  String get previewCheckoutNote =>
      'ご注文手続きと支払いは、インストールしたアプリで利用できます。プレビューで決済が行われることはありません。';

  @override
  String get previewSignInNote =>
      'これはプレビューです。アプリのストア審査用の番号とコードでログインしてください。プレビューからログインコードが送信されることはありません。';

  @override
  String get previewSignInUnavailable =>
      'ログインはインストールしたアプリで利用できます。お使いのアプリのサーバーは、まだプレビューからのログインに対応していません。';

  @override
  String get previewNoLink => 'Yallappのダッシュボードからプレビューを開いてください。';

  @override
  String get previewExpired => 'このプレビューリンクは期限切れです。Yallappのダッシュボードから開き直してください。';

  @override
  String get previewInvalid =>
      'このプレビューリンクは無効です。Yallappのダッシュボードからプレビューを開いてください。';

  @override
  String get previewUnreachable => 'プレビューを読み込めませんでした。接続を確認して、もう一度お試しください。';

  @override
  String get previewNoContent =>
      'セットアップの「ウェブサイト」ステップでアプリのコンテンツの取得元を選んでから、プレビューを再読み込みしてください。';

  @override
  String get previewNoPlugin =>
      'WordPressサイトにYallappプラグインをインストールし、ライセンスキーを有効にしてから（WordPressメニューのYallapp）、プレビューを再読み込みしてください。';

  @override
  String get previewBeingSetUp =>
      '当社の担当チームがWordPressサイトを準備しています。準備ができると、プレビューにアプリのコンテンツが表示されます。';

  @override
  String previewApiBlocked(String origin) {
    return 'プレビューからアプリのコンテンツに接続できませんでした。サイトやAPIが他のアドレスからのリクエストをブロックしている場合は、$originを許可してください。方法はYallappドキュメントの「Connect your own API」ガイドをご覧ください。';
  }

  @override
  String get wordingBusiness => 'お店';

  @override
  String get wordingCustomer => 'お客様';

  @override
  String get wordingClinic => 'クリニック';

  @override
  String get wordingPatient => '患者';

  @override
  String get clinicDoctor => '医師';

  @override
  String get clinicOurDoctors => '医師紹介';

  @override
  String get clinicVisits => '診察';

  @override
  String get clinicVisit => '診察';

  @override
  String get clinicBookVisit => '診察を予約';

  @override
  String get clinicNextVisit => '次回の診察';

  @override
  String get clinicNoUpcomingVisits => '今後の診察予約はありません';

  @override
  String get clinicNoUpcomingVisitsMessage => '診察を予約するとここに表示されます。';

  @override
  String get clinicNoPastVisits => '過去の診察はありません';

  @override
  String get clinicLoadingVisits => '診察予約を読み込み中';

  @override
  String get clinicLoadingVisit => '診察予約を読み込み中';

  @override
  String get clinicCancelVisit => '診察予約をキャンセル';

  @override
  String get clinicCancelVisitTitle => 'この診察予約をキャンセルしますか？';

  @override
  String get clinicVisitCancelled => '診察予約をキャンセルしました。';

  @override
  String get clinicVisitBooked => '診察の予約が完了しました。';

  @override
  String get clinicAnyDoctor => '指定なし';

  @override
  String get clinicAnyDoctorAvailable => '担当医指定なし';

  @override
  String get clinicNoteForClinic => 'クリニックへのメモ（任意）';

  @override
  String get clinicConfirmVisit => '予約内容の確認';

  @override
  String get intakeTitle => 'いくつかの質問';

  @override
  String intakeIntro(String business) {
    return '予約の前にお答えください。回答を見られるのは、あなたと$businessだけです。';
  }

  @override
  String get intakeOptional => '任意';

  @override
  String get intakeRequired => 'この質問にお答えください。';

  @override
  String get intakeChooseOne => '1つ選んでください。';

  @override
  String intakeTooLong(int max) {
    return '$max文字以内で入力してください。';
  }

  @override
  String get intakeChooseDate => '日付を選択';

  @override
  String get yourAnswers => 'あなたの回答';

  @override
  String answersPrivate(String business) {
    return 'この回答を見られるのは、あなたと$businessだけです。';
  }

  @override
  String get staffSpecialties => '専門分野';

  @override
  String get staffLanguages => '対応言語';

  @override
  String staffAbout(String name) {
    return '$nameについて';
  }

  @override
  String get staffViewProfile => 'プロフィールを見る';

  @override
  String get tabLatest => '最新';

  @override
  String get tabSaved => '保存済み';

  @override
  String get newsTopStories => 'トップ記事';

  @override
  String get newsLatest => '最新';

  @override
  String get newsAll => 'すべて';

  @override
  String get newsSearchHint => '記事を検索';

  @override
  String get loadingArticles => '記事を読み込み中';

  @override
  String get noArticlesTitle => '記事はまだありません';

  @override
  String get noArticlesMessage => '新しい記事はここに表示されます。';

  @override
  String get noArticlesFoundTitle => '記事が見つかりません';

  @override
  String get noArticlesFoundMessage => '別のキーワードやセクションをお試しください。';

  @override
  String get noSavedTitle => '保存した記事はありません';

  @override
  String get noSavedMessage => '記事のしおりマークをタップすると、ここに保存され、オフラインでも後で読めます。';

  @override
  String get browseArticles => '記事を見る';

  @override
  String get articleSave => '記事を保存';

  @override
  String get articleUnsave => '保存した記事から削除';

  @override
  String get articleSavedMessage => '保存しました。「保存済み」でご覧いただけます。';

  @override
  String get articleShare => '共有';

  @override
  String articleBy(String author) {
    return '文：$author';
  }

  @override
  String get articleOpenOnSite => 'ウェブサイトで読む';

  @override
  String get linkBlocked => 'このリンクはアプリの外で開くため、ブロックされています。';

  @override
  String get notifyBreakingNews => '速報';

  @override
  String get wordingRestaurant => 'レストラン';

  @override
  String get menuTitle => 'メニュー';

  @override
  String get menuSearch => 'メニューを検索';

  @override
  String get menuBrowse => 'メニューを見る';

  @override
  String get menuEmptyTitle => '料理はまだありません';

  @override
  String get menuEmptyMessage => 'メニューはまもなく公開されます。';

  @override
  String get menuLoading => 'メニューを読み込み中';

  @override
  String get menuMore => '増やす';

  @override
  String get optionsRequired => '必須';

  @override
  String get optionsOptional => '任意';

  @override
  String get optionsChooseOne => '1つ選択';

  @override
  String optionsChooseUpTo(int count) {
    return '$countつまで選択';
  }

  @override
  String optionsChooseAtLeast(int count) {
    return '$countつ以上選択';
  }

  @override
  String optionsAddToCart(String price) {
    return 'カートに追加 · $price';
  }

  @override
  String optionsMissing(String group) {
    return '選択してください：$group';
  }

  @override
  String get optionsPriceNote => '最終価格はカートで確定します。';

  @override
  String get fulfilmentHow => '受け取り方法';

  @override
  String get fulfilmentPickup => '店頭受け取り';

  @override
  String get fulfilmentDelivery => '配達';

  @override
  String fulfilmentPickupAt(String address) {
    return '$addressで受け取り';
  }

  @override
  String get deliveryAddress => '配達先住所';

  @override
  String get deliveryAddressHint => '番地・建物名・部屋番号';

  @override
  String get deliveryDistrict => '地区';

  @override
  String get deliveryNotes => '配達員へのメモ（任意）';

  @override
  String get deliveryFee => '配送料';

  @override
  String deliveryMinimum(String amount) {
    return '配達の最低注文金額は$amountです。';
  }

  @override
  String get deliveryEnterAddress => '配達先住所を入力してください。';

  @override
  String get orderTimeTitle => '日時';

  @override
  String get orderAsap => 'できるだけ早く';

  @override
  String orderReadyIn(int minutes) {
    return '約$minutes分で準備できます';
  }

  @override
  String get orderLater => '日時を指定';

  @override
  String get orderChooseTime => '時間を選択';

  @override
  String orderToday(String time) {
    return '今日 $time';
  }

  @override
  String orderTomorrow(String time) {
    return '明日 $time';
  }

  @override
  String closedNowOpensAt(String time) {
    return '営業時間外（$timeに開店）';
  }

  @override
  String get closedNow => '営業時間外';

  @override
  String get closedOrderLater => '日時を指定して注文できます。';

  @override
  String get closedComeBack => '営業時間内にご注文ください。';

  @override
  String get fulfilmentReceived => '受付済み';

  @override
  String get fulfilmentPreparing => '調理中';

  @override
  String get fulfilmentReady => '準備完了';

  @override
  String get fulfilmentReadyPickup => '受け取り可能';

  @override
  String get fulfilmentOutForDelivery => '配達中';

  @override
  String get fulfilmentCompleted => '完了';

  @override
  String get fulfilmentCancelled => 'キャンセル済み';

  @override
  String get orderCancelledMessage => 'この注文はキャンセルされました。ご不明な点はお問い合わせください。';

  @override
  String get orderPickupAsap => '店頭受け取り（できるだけ早く）';

  @override
  String get orderDeliveryAsap => '配達（できるだけ早く）';

  @override
  String orderPickupAt(String time) {
    return '$timeに店頭受け取り';
  }

  @override
  String orderDeliveryAt(String time) {
    return '$timeに配達';
  }

  @override
  String get orderUpdatesNote => '状況が変わるたびに通知をお送りします。';

  @override
  String get orderYourOrder => 'ご注文内容';

  @override
  String get orderTotal => '合計';

  @override
  String get loadingOrder => 'ご注文を読み込み中';

  @override
  String get wordingGym => 'ジム';

  @override
  String get wordingMember => '会員';

  @override
  String get fitnessCoach => 'コーチ';

  @override
  String get fitnessOurCoaches => 'コーチ紹介';

  @override
  String get fitnessAnyCoach => '指定なし';

  @override
  String get fitnessAnyCoachAvailable => '空いているコーチ';

  @override
  String get classesTitle => 'レッスン';

  @override
  String get classesLoading => 'レッスンを読み込み中';

  @override
  String get classesNone => 'この日はレッスンがありません';

  @override
  String get classesNoneMessage => '別の日を選んでレッスンを確認してください。';

  @override
  String get classesNextClass => '次のレッスンを見る';

  @override
  String get classesNoTimetable => 'レッスンはまだありません';

  @override
  String classesNoTimetableMessage(String business) {
    return '$businessはまだアプリにレッスンを登録していません。';
  }

  @override
  String classSpotsLeft(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '残り$count枠',
    );
    return '$_temp0';
  }

  @override
  String get classFull => '満員';

  @override
  String get classCancelledLabel => '中止';

  @override
  String get classBookedLabel => '予約済み';

  @override
  String get classBook => '予約';

  @override
  String get classCancel => 'キャンセル';

  @override
  String classBookName(String name) {
    return '$nameを予約';
  }

  @override
  String classCancelName(String name) {
    return '$nameの予約をキャンセル';
  }

  @override
  String get classCancelTitle => '予約をキャンセルしますか？';

  @override
  String classCancelMessage(String name, String when) {
    return '$whenの$name。空いた枠は他の方が予約できます。';
  }

  @override
  String get classKeepSpot => '予約をキープ';

  @override
  String classBooked(String name) {
    return '$nameを予約しました。';
  }

  @override
  String get classSpotCancelled => '予約をキャンセルし、枠が空きました。';

  @override
  String classWith(String name) {
    return '担当：$name';
  }

  @override
  String get classSignInToBook => '予約するにはログインしてください。';

  @override
  String get membershipTitle => '会員プラン';

  @override
  String get membershipLoading => '会員プランを読み込み中';

  @override
  String get membershipMine => 'マイ会員プラン';

  @override
  String get membershipNone => '会員プランはまだありません';

  @override
  String get membershipNoneMessage => 'レッスンを予約するにはプランを選んでください。';

  @override
  String get membershipSignIn => '会員プランの確認と購入にはログインしてください。';

  @override
  String get membershipUnlimited => 'レッスン受け放題';

  @override
  String membershipClassesLeft(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '残り$count回',
    );
    return '$_temp0';
  }

  @override
  String membershipClasses(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'レッスン$count回',
    );
    return '$_temp0';
  }

  @override
  String membershipUntil(String date) {
    return '$dateまで';
  }

  @override
  String get membershipNoEnd => '期限なし';

  @override
  String get membershipEnded => '終了';

  @override
  String get membershipCancelled => '中止';

  @override
  String get membershipActive => '有効';

  @override
  String get membershipPlans => '料金プラン';

  @override
  String get membershipNoPlans => '現在、アプリではプランを販売していません。ご来店の際にお尋ねください。';

  @override
  String get membershipBuy => '購入';

  @override
  String membershipBuyName(String name) {
    return '$nameを購入';
  }

  @override
  String get membershipPerMonth => '月額';

  @override
  String get membershipPerQuarter => '3か月ごと';

  @override
  String get membershipPerYear => '年額';

  @override
  String get membershipPack => '回数券';

  @override
  String get membershipBought => '会員プランが有効になりました。';

  @override
  String get membershipSeePlans => 'プランを見る';

  @override
  String get classGiveBack => '予約をキャンセル';

  @override
  String get tabEvents => 'イベント';

  @override
  String get tabTickets => 'マイチケット';

  @override
  String get eventsSearchHint => 'イベントを検索';

  @override
  String get eventsAll => 'すべて';

  @override
  String get eventsListView => 'リスト';

  @override
  String get eventsCalendarView => 'カレンダー';

  @override
  String get loadingEvents => 'イベントを読み込み中';

  @override
  String get noEventsTitle => '開催予定はまだありません';

  @override
  String get noEventsMessage => '新しいイベントはここに表示されます。';

  @override
  String get noEventsFoundTitle => 'イベントが見つかりません';

  @override
  String get noEventsFoundMessage => '別のキーワードやカテゴリーをお試しください。';

  @override
  String get noEventsOnDay => 'この日の予定はありません。';

  @override
  String get eventsPreviousMonth => '前の月';

  @override
  String get eventsNextMonth => '翌月';

  @override
  String eventsOnDay(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'イベント$count件',
    );
    return '$_temp0';
  }

  @override
  String get eventOnline => 'オンライン';

  @override
  String get eventSoldOut => '完売';

  @override
  String get eventCancelledBadge => '中止';

  @override
  String get eventEndedBadge => '終了';

  @override
  String eventSpotsLeft(int count) {
    return '残り$count';
  }

  @override
  String get eventCancelledMessage => 'このイベントは中止になりました。';

  @override
  String get eventEndedMessage => 'このイベントは終了しました。';

  @override
  String get eventAddToCalendar => 'カレンダーに追加';

  @override
  String get eventShare => '共有';

  @override
  String get eventJoinOnline => 'オンラインで参加';

  @override
  String get eventOnlineNote => '参加用リンクはチケットに記載されています。';

  @override
  String eventOrganiser(String name) {
    return '主催：$name';
  }

  @override
  String get eventTicketsTitle => 'チケット';

  @override
  String get eventNoTickets => 'チケットはまだ発売されていません。';

  @override
  String get eventGetTickets => 'チケットを入手';

  @override
  String get eventBuyTickets => 'チケットを購入';

  @override
  String get eventSalesEnded => '販売終了';

  @override
  String eventSalesEnd(String date) {
    return '販売は$dateまで';
  }

  @override
  String get eventNotInApp => 'アプリでは販売していません';

  @override
  String eventYourTickets(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'チケットを$count枚お持ちです',
    );
    return '$_temp0';
  }

  @override
  String get eventSeeTickets => 'マイチケットを見る';

  @override
  String get eventSeeEvent => 'イベントを見る';

  @override
  String get ticketsHowMany => '枚数';

  @override
  String get ticketsNamesTitle => '各チケットのお名前';

  @override
  String ticketNameLabel(int number) {
    return 'チケット $number';
  }

  @override
  String ticketsGetFree(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '無料チケットを$count枚入手',
    );
    return '$_temp0';
  }

  @override
  String get ticketsContinueToPayment => '支払いへ進む';

  @override
  String get ticketsIssuedMessage => '完了しました。チケットは「マイチケット」にあります。';

  @override
  String get ticketsPaidMessage => 'お支払いを受け付けました。チケットは「マイチケット」にあります。';

  @override
  String get ticketsSignInTitle => 'チケットはここに保管されます';

  @override
  String get ticketsSignInMessage => 'ログインすると、チケットを確認して入場時に提示できます。';

  @override
  String get noTicketsTitle => 'チケットはまだありません';

  @override
  String get noTicketsMessage => '入手したチケットは、入場用のQRコードと一緒にここに表示されます。';

  @override
  String get browseEvents => 'イベントを探す';

  @override
  String get ticketsOfflineNote => 'オフラインです。この端末に保存されたチケットを表示しています。';

  @override
  String get ticketStatusValid => '有効';

  @override
  String get ticketStatusUsed => '使用済み';

  @override
  String get ticketStatusCancelled => '中止';

  @override
  String get ticketStatusRefunded => '返金済み';

  @override
  String refundedAmount(String amount) {
    return '$amountを返金済み';
  }

  @override
  String ticketUsedAt(String time) {
    return '$timeに入場';
  }

  @override
  String get ticketShowAtDoor => '入口でこのコードを提示してください';

  @override
  String get ticketCancel => 'チケットをキャンセル';

  @override
  String get ticketCancelTitle => 'このチケットをキャンセルしますか？';

  @override
  String get ticketCancelMessage => '席は再び販売されます。この操作は元に戻せません。';

  @override
  String get ticketCancelledMessage => 'チケットをキャンセルしました。';

  @override
  String ticketQrLabel(String name) {
    return '$nameのチケットのQRコード';
  }

  @override
  String get tabCampaigns => 'キャンペーン';

  @override
  String get tabMyDonations => '寄付の履歴';

  @override
  String get loadingCampaigns => 'キャンペーンを読み込み中';

  @override
  String get noCampaignsTitle => 'キャンペーンはまだありません';

  @override
  String get noCampaignsMessage => 'キャンペーンはここに表示されます。';

  @override
  String campaignRaisedOf(String raised, String goal) {
    return '$goal中$raised';
  }

  @override
  String campaignRaised(String raised) {
    return '$raisedが集まりました';
  }

  @override
  String campaignDonors(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '寄付者$count人',
      zero: '寄付者はまだいません',
    );
    return '$_temp0';
  }

  @override
  String get campaignGoalReached => '目標達成';

  @override
  String get campaignEnded => '終了';

  @override
  String campaignEndsOn(String date) {
    return '$dateまで';
  }

  @override
  String get donateTitle => '寄付する';

  @override
  String get donateChooseAmount => '金額を選択';

  @override
  String get donateOtherAmount => 'その他の金額';

  @override
  String donateMinimum(String amount) {
    return '寄付の最低金額は$amountです。';
  }

  @override
  String get donateAmountInvalid => '金額を入力してください（例：250）。';

  @override
  String get donateChooseOne => 'いずれかの金額を選んでください。';

  @override
  String get donateOnce => '今回のみ';

  @override
  String get donateMonthly => '毎月';

  @override
  String get donateAnonymous => '匿名で寄付';

  @override
  String get donateAnonymousHint => 'キャンペーンにお名前は表示されません。';

  @override
  String get donateMessage => 'メッセージ（任意）';

  @override
  String get donateMessageHint => '寄付に添えて表示するひとこと';

  @override
  String donateButton(String amount) {
    return '$amountを寄付';
  }

  @override
  String get donateOnWebsite => 'ウェブサイトで寄付';

  @override
  String get donateOnWebsiteNote =>
      '寄付はブラウザで当団体のウェブサイトから行います。完了したらアプリに戻ってください。';

  @override
  String get donateClosed => 'このキャンペーンは終了しました。ご支援ありがとうございました。';

  @override
  String get donateThanks => 'ご寄付ありがとうございます！';

  @override
  String get donateFailed => '寄付ページを開けませんでした。もう一度お試しください。';

  @override
  String get donateSignInHint => '寄付の記録と領収書をアプリに保存するには、先にログインしてください。';

  @override
  String get recentDonations => '最近の寄付';

  @override
  String get anonymousDonor => '匿名';

  @override
  String get loadingDonations => '寄付を読み込み中';

  @override
  String get myDonationsSignInTitle => 'あなたの寄付';

  @override
  String get myDonationsSignInMessage => '寄付と領収書を確認するにはログインしてください。';

  @override
  String get noDonationsTitle => '寄付はまだありません';

  @override
  String get noDonationsMessage => 'ログインして行った寄付は、領収書と一緒にここに表示されます。';

  @override
  String get donationReceipt => '領収書';

  @override
  String get downloadReceipt => '領収書をダウンロード';

  @override
  String get shipmentTitle => '荷物';

  @override
  String shippedOnDate(String date) {
    return '$dateに発送';
  }

  @override
  String trackingNumberLine(String number) {
    return '追跡番号：$number';
  }

  @override
  String get copyTrackingNumber => '追跡番号をコピー';

  @override
  String get trackingNumberCopied => '追跡番号をコピーしました。';

  @override
  String get trackShipment => '荷物を追跡';

  @override
  String waybillLine(String waybill) {
    return '送り状番号：$waybill';
  }

  @override
  String get openWaybill => '送り状を開く';

  @override
  String get donationSeeCampaign => 'キャンペーンを見る';

  @override
  String get notifyCampaignUpdates => 'キャンペーンの最新情報';

  @override
  String get pageOpenNow => '営業中';

  @override
  String get pageClosedDay => '営業時間外';

  @override
  String get pageToday => '今日';

  @override
  String get pageDirections => '道順';

  @override
  String get pageWebsite => 'ウェブサイト';

  @override
  String get countdownDays => '日';

  @override
  String get countdownHours => '時間';

  @override
  String get countdownMinutes => '下限';

  @override
  String get countdownSeconds => '秒';

  @override
  String get socialWhatsappChannel => 'WhatsAppチャンネル';

  @override
  String ratingOutOfFive(int count) {
    return '5つ星中$count';
  }

  @override
  String slideOf(int index, int count) {
    return 'スライド $index／$count';
  }

  @override
  String get privacyGroup => 'プライバシー';

  @override
  String get shareUsageStatistics => '利用状況データを共有';

  @override
  String shareUsageNote(String app) {
    return 'どの画面や項目が開かれたかなど、$appの使われ方の把握に役立ちます。お名前、電話番号、メールアドレスが送信されることはありません。';
  }

  @override
  String get shareLink => '共有';

  @override
  String get sendCrashReports => 'クラッシュレポートを送信';

  @override
  String get sendCrashReportsHint =>
      '不具合が起きたとき、修正のために、発生した内容、アプリのバージョン、端末の機種を送信します。お名前、番号、入力内容が送られることはありません。';

  @override
  String get downloadNeedsInternetVideo =>
      'このレッスンの動画は動画サイトから再生するため、インターネット接続が必要です。オフライン用には保存できません。';

  @override
  String get downloadNeedsInternetPage =>
      'このレッスンはウェブページを表示するため、インターネット接続が必要です。オフライン用には保存できません。';

  @override
  String get downloadsOff => 'このアプリでは、レッスンをオフライン用に保存できません。';

  @override
  String get downloadNotAvailable => 'このレッスンはオフライン用に保存できません。';

  @override
  String get downloadFailed => 'ダウンロードが完了しませんでした。もう一度お試しください。';

  @override
  String get downloadWaitsForConnection => '接続を待っています。';

  @override
  String downloadsSkipped(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '動画サイトから再生するためインターネット接続が必要なレッスン$count件は保存されませんでした。',
    );
    return '$_temp0';
  }

  @override
  String downloadsExpired(int days) {
    return '保存したレッスンは削除されました。$days日間、アクセス権を確認できなかったためです。インターネットに接続して、もう一度保存してください。';
  }

  @override
  String get downloadsTurnedOff => 'このアプリではレッスンの保存ができなくなったため、保存したレッスンは削除されました。';

  @override
  String downloadsAccessEnded(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'アクセス権が終了したため、保存したレッスン$count件が削除されました。',
    );
    return '$_temp0';
  }

  @override
  String get downloadsNotificationRunning => 'オフライン用に保存中';

  @override
  String get downloadsNotificationPaused => 'ダウンロードを一時停止中';

  @override
  String get downloadsNotificationDone => 'オフライン用に保存済み';

  @override
  String get downloadsNotificationDoneBody => 'レッスンはインターネットに接続せずに視聴できます。';

  @override
  String get downloadsNotificationFailed => 'ダウンロードに失敗しました';

  @override
  String get downloads => 'ダウンロード';

  @override
  String get downloadLesson => 'オフライン用に保存';

  @override
  String get downloadCourse => 'コースをオフライン用に保存';

  @override
  String downloadSaving(int saved, int total) {
    return 'オフライン用に保存中 · $saved／$total';
  }

  @override
  String downloadSavingLesson(int percent) {
    return 'オフライン用に保存中 · $percent%';
  }

  @override
  String get downloadSaved => 'オフライン用に保存済み';

  @override
  String downloadCourseSaved(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count件のレッスンをオフライン用に保存済み',
    );
    return '$_temp0';
  }

  @override
  String get downloadQueued => 'ダウンロード待ち';

  @override
  String get downloadPaused => '一時停止中';

  @override
  String get downloadPause => '一時停止';

  @override
  String get downloadResume => '再開';

  @override
  String get downloadRetry => '再試行';

  @override
  String get downloadCancel => 'ダウンロードをキャンセル';

  @override
  String get downloadDelete => 'この端末から削除';

  @override
  String get downloadsDeleteAll => 'ダウンロードをすべて削除';

  @override
  String get downloadsDeleteAllConfirm =>
      'この端末に保存したレッスンをすべて削除しますか？接続時にもう一度保存できます。';

  @override
  String get downloadsDeleteCourseConfirm => 'このコースの保存済みレッスンをこの端末から削除しますか？';

  @override
  String get delete => '削除';

  @override
  String get downloadsStorage => '使用中の容量';

  @override
  String get downloadsWifiOnly => 'Wi-Fi接続時のみダウンロード';

  @override
  String get downloadsWifiOnlyHint => 'モバイルデータを節約：Wi-Fiに接続するまでダウンロードを待機します。';

  @override
  String get downloadsEmptyTitle => 'ダウンロードはまだありません';

  @override
  String get downloadsEmptyMessage =>
      'レッスンやコース全体を保存すると、インターネットなしで視聴・閲覧できます。コースやレッスンの「オフライン用に保存」を選んでください。';

  @override
  String downloadsNote(int days) {
    return '保存したレッスンは暗号化してアプリ内に保管され、ギャラリーやファイルには保存されません。コースのアクセス権が終了するか、$days日間接続がないと削除されます。';
  }

  @override
  String downloadsKeptFor(int days) {
    String _temp0 = intl.Intl.pluralLogic(
      days,
      locale: localeName,
      other: '接続がなくてもあと$days日間保持されます',
    );
    return '$_temp0';
  }

  @override
  String get downloadsUnsupported => 'ダウンロードはスマートフォンのアプリで利用できます。';

  @override
  String get downloadStarted => 'オフライン用に保存しています。アプリはそのままお使いいただけます。';

  @override
  String downloadCourseStarted(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count件のレッスンをオフライン用に保存しています。',
      zero: '開けるレッスンはすべて保存済みです。',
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
  String get lessonCompleteOffline => '完了にしました。オンラインに戻ると送信されます。';

  @override
  String get reviewCourse => 'コースを復習';

  @override
  String courseCompletedOn(String date) {
    return '$dateに修了';
  }

  @override
  String get courseCompletedTitle => 'このコースを修了しました';

  @override
  String get viewCertificate => '修了証を見る';

  @override
  String get startCourseAgain => 'コースを最初からやり直す';

  @override
  String get startCourseAgainTitle => 'コースを最初からやり直しますか？';

  @override
  String get startCourseAgainMessage =>
      'このコースの進捗（完了したレッスンと各動画の再生位置）が消去されます。受講登録はそのままで、最初のレッスンから始まります。';

  @override
  String get startCourseAgainConfirm => 'やり直す';

  @override
  String completedCourseLabel(String title) {
    return '$title、完了';
  }

  @override
  String get screenProtected => 'このコンテンツは保護されています。画面の録画中や共有中は非表示になります。';

  @override
  String get screenshotProtected => 'このコンテンツは保護されているため、スクリーンショットは撮れません。';

  @override
  String get fileOpenFailed => 'このファイルを開けませんでした。';

  @override
  String get fileInAppOnly => 'このファイルはここでは表示できません';

  @override
  String get fileInAppOnlyMessage =>
      'コースのファイルは、PDF・画像・テキストを表示できるアプリ内でのみ開けます。このファイルは先生にPDFで提供してもらってください。';

  @override
  String get fileInAppOnlyMessageApp =>
      'このファイルは、PDF・画像・テキストを表示できるアプリ内でのみ開けます。PDFでの提供を依頼してください。';

  @override
  String pageOf(int page, int total) {
    return '$page／$totalページ';
  }

  @override
  String get coursePasswordTitle => 'このコースにはパスワードがかかっています';

  @override
  String get coursePasswordWebsite =>
      'ウェブサイトでパスワードを入力してください。そちらでコースに参加すると、ここでも開けるようになります。';

  @override
  String get coursePasswordInApp => 'アプリでは開けません。';

  @override
  String get courseOpenOnWebsite => 'ウェブサイトで開く';

  @override
  String get membershipShowAtDoor => '入口でこちらを提示してください';

  @override
  String membershipQrLabel(String plan) {
    return '$plan会員証のQRコード';
  }

  @override
  String get reviewReplyTitle => 'アカデミーからの返信';

  @override
  String get reviewHiddenNote => 'アカデミーが非表示にしました。表示されるのはあなただけです。';

  @override
  String get qnaHiddenNote => 'アカデミーが非表示にしました。表示されるのはあなただけです。';

  @override
  String get membershipFrozen => '休会中';

  @override
  String membershipFrozenUntil(String date) {
    return '$dateまで休会中';
  }

  @override
  String get membershipFrozenOpen => '解除されるまで休会中';

  @override
  String membershipFreezesOn(String date) {
    return '$dateから休会';
  }

  @override
  String get membershipFrozenAtDoor => '会員プランが休会中のため、再開するまでこのコードでは入場できません。';

  @override
  String get tabChat => 'チャット';

  @override
  String get chatTitle => 'チャット';

  @override
  String get chatLoading => 'チャットを読み込み中';

  @override
  String get chatEmptyTitle => 'チャットはまだありません';

  @override
  String get chatEmptyMessage => 'チャットはここに表示されます。';

  @override
  String chatSignInTitle(String business) {
    return '$businessとチャット';
  }

  @override
  String get chatSignInMessage => 'メッセージの送信と返信の確認にはログインしてください。';

  @override
  String get chatStart => 'メッセージを送る';

  @override
  String get chatCourseGroup => 'コースのグループ';

  @override
  String chatMemberCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'メンバー$count人',
    );
    return '$_temp0';
  }

  @override
  String get chatNoMessagesTitle => 'あいさつしましょう';

  @override
  String get chatNoMessagesMessage => '送受信したメッセージはここに表示されます。';

  @override
  String get chatLoadingMessages => 'メッセージを読み込み中';

  @override
  String get chatOlder => '以前のメッセージを表示';

  @override
  String get chatAttach => '添付';

  @override
  String get chatGallery => '写真または動画';

  @override
  String get chatTakePhoto => '写真を撮る';

  @override
  String get chatRecordVideo => '動画を撮る';

  @override
  String get chatChooseFile => 'ファイル';

  @override
  String get chatPhoto => '写真';

  @override
  String get chatVideo => '動画';

  @override
  String get chatVoice => 'ボイスメッセージ';

  @override
  String get chatFile => 'ファイル';

  @override
  String get chatRecord => 'ボイスメッセージを録音';

  @override
  String chatRecording(String time) {
    return '録音中 $time';
  }

  @override
  String get chatStopAndSend => 'ボイスメッセージを送信';

  @override
  String get chatMicDenied => 'ボイスメッセージを録音するには、端末の設定でマイクを許可してください。';

  @override
  String get chatSending => '送信中';

  @override
  String chatUploading(int percent) {
    return '送信中 $percent%';
  }

  @override
  String get chatNotSent => '送信できませんでした。タップして再試行してください。';

  @override
  String get chatDeleted => 'このメッセージは削除されました。';

  @override
  String get chatDeleteMessage => 'メッセージを削除';

  @override
  String get chatDeleteConfirm => 'このメッセージを全員の画面から削除しますか？';

  @override
  String get chatReport => '報告する';

  @override
  String get chatReportTitle => 'このメッセージを報告する理由は何ですか？';

  @override
  String get chatReportSpam => '迷惑行為・スパム';

  @override
  String get chatReportAbuse => '誹謗中傷・嫌がらせ';

  @override
  String get chatReportInappropriate => '不適切な内容';

  @override
  String get chatReportOther => 'その他';

  @override
  String chatReported(String business) {
    return 'ありがとうございます。$businessが確認します。';
  }

  @override
  String get chatMembers => 'メンバー';

  @override
  String get chatBlock => 'ブロック';

  @override
  String get chatUnblock => 'ブロック解除';

  @override
  String chatBlockTitle(String name) {
    return '$nameさんをブロックしますか？';
  }

  @override
  String chatBlockMessage(String name) {
    return 'どのグループでも$nameさんのメッセージは表示されなくなります。相手には通知されません。';
  }

  @override
  String get chatBlocked => 'ブロック中';

  @override
  String get chatCantSend => 'このチャットは閲覧できますが、メッセージは送信できません。';

  @override
  String get chatTooBig => 'ファイルが大きすぎて送信できません。';

  @override
  String get chatStorageFull => '現在ファイルは送信できません。テキストは送信できます。';

  @override
  String get chatFileType =>
      'この種類のファイルは送信できません。写真、動画、またはPDF・Word・Excel・PowerPoint・テキストファイルを送ってください。';

  @override
  String get chatUnavailable => '現在チャットはご利用いただけません。';

  @override
  String get chatUploadRefused => 'ファイルを送信できませんでした。もう一度お試しください。';

  @override
  String get chatUploadExpired => 'ファイル送信用のリンクの有効期限が切れました。もう一度お試しください。';

  @override
  String get chatPlayVoice => 'ボイスメッセージを再生';

  @override
  String get chatPauseVoice => 'ボイスメッセージを一時停止';

  @override
  String chatOpenFile(String name) {
    return '$nameを開く';
  }

  @override
  String chatMessageFrom(String name, String text) {
    return '$name: $text';
  }

  @override
  String get chatMore => '増やす';

  @override
  String chatBlockPerson(String name) {
    return '$nameさんをブロック';
  }

  @override
  String opensOn(String date) {
    return '$dateに公開';
  }

  @override
  String accessUntil(String date) {
    return '$dateまで利用可能';
  }

  @override
  String get siteMemberships => 'マイ会員プラン';

  @override
  String get siteMembershipsNoneTitle => '会員プランはありません';

  @override
  String get siteMembershipsNoneMessage => 'ウェブサイトで登録した会員プランや定期購入はここに表示されます。';

  @override
  String get siteMembershipsManaged => '会員プランはウェブサイトで管理します。';

  @override
  String get siteMembershipActive => '有効';

  @override
  String get siteMembershipOnHold => '保留中';

  @override
  String get siteMembershipCancelled => '解約済み';

  @override
  String siteMembershipRenews(String date) {
    return '$dateに更新';
  }

  @override
  String siteMembershipEnds(String date) {
    return '$dateに終了';
  }

  @override
  String siteMembershipCourses(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$countコース',
    );
    return '$_temp0';
  }

  @override
  String get courseMembershipTitle => '会員限定';

  @override
  String courseMembershipPlans(String plans) {
    return 'このコースはウェブサイトの会員プランに含まれています：$plans';
  }

  @override
  String get courseMembershipAny => 'このコースはウェブサイトの会員プランに含まれています。';

  @override
  String get courseMembershipWebsite => 'ウェブサイトで会員プランを見る';

  @override
  String get couponHave => 'クーポンをお持ちですか？';

  @override
  String get couponCode => 'クーポンコード';

  @override
  String get couponApply => '適用';

  @override
  String get couponRemove => 'クーポンを削除';

  @override
  String couponApplied(String code) {
    return '$codeを適用しました';
  }

  @override
  String couponAtCheckout(String code) {
    return '$codeはご注文手続き時に適用されます。';
  }

  @override
  String couponNotApplied(String code) {
    return '$codeは適用できません。';
  }

  @override
  String get cartDiscount => '割引';

  @override
  String get cartShipping => '配送料';

  @override
  String get cartTaxes => '税';

  @override
  String get cartTotal => '合計';

  @override
  String get plusShippingAtCheckout => '配送料と税はご注文手続き時に加算されます。';

  @override
  String get notifyOrderUpdates => '注文状況のお知らせ';

  @override
  String get requestReturn => 'この注文を返品';

  @override
  String get returnReasonTitle => '返品の理由は何ですか？';

  @override
  String get returnReasonDamaged => '破損した状態で届いた';

  @override
  String get returnReasonWrongItem => '違う商品が届いた';

  @override
  String get returnReasonNotAsDescribed => '説明と異なる';

  @override
  String get returnReasonNoLongerNeeded => '不要になった';

  @override
  String get returnReasonOther => 'その他の理由';

  @override
  String get returnNote => 'お店へのメモ（任意）';

  @override
  String get returnNoteRequired => 'お店に理由を伝えてください';

  @override
  String get sendReturnRequest => 'リクエストを送信';

  @override
  String get returnRequested => '返品をリクエストしました。お店からの返答はここに表示されます。';

  @override
  String get returnStatusRequested => '返品リクエスト中';

  @override
  String get returnStatusApproved => '返品が承認されました';

  @override
  String get returnStatusDeclined => '返品は承認されませんでした';

  @override
  String returnShopReply(String reply) {
    return 'お店から：$reply';
  }

  @override
  String get myPoints => 'マイポイント';

  @override
  String pointsBalance(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$countポイント',
    );
    return '$_temp0';
  }

  @override
  String pointsWorth(String value) {
    return '次回以降のご注文で$value分としてご利用いただけます';
  }

  @override
  String pointsRule(String spend, String value) {
    return '商品のご購入$spendごとに1ポイント獲得。1ポイントは$valueです。';
  }

  @override
  String cartPointsFrom(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$countポイントたまるとご利用いただけます。',
    );
    return '$_temp0';
  }

  @override
  String cartUsePoints(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$countポイント使う',
    );
    return '$_temp0';
  }

  @override
  String cartPointsWorth(String value) {
    return 'このご注文から$value引き';
  }

  @override
  String get cartPointsDiscount => 'ポイント';

  @override
  String get pointsHistory => '履歴';

  @override
  String get pointsReasonEarned => '獲得';

  @override
  String get pointsReasonUsed => '利用';

  @override
  String get pointsReasonGivenBack => '返還';

  @override
  String get pointsReasonTakenBack => '取り消し';

  @override
  String get noPointsYet => 'ポイントはまだありません。ご注文が完了すると獲得できます。';

  @override
  String orderPointsUsed(int count, String amount) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$countポイント利用：−$amount',
    );
    return '$_temp0';
  }

  @override
  String orderPointsEarned(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$countポイント獲得',
    );
    return '$_temp0';
  }

  @override
  String cartTaxIncluded(String amount, String tax) {
    return '$tax $amountを含む';
  }

  @override
  String payOutsideDue(String total, String date, String number) {
    return '下記の方法で$dateまでに$totalをお支払いください。お支払いの際は注文番号$numberをお伝えください。入金の確認後、お店がご注文を確定します。';
  }

  @override
  String get pageFormSent => '送信しました。ありがとうございます。';

  @override
  String get pageFormSignIn => 'ログインして送信';

  @override
  String get pageFormRequired => 'この項目は必須です';

  @override
  String get pageFormInvalidEmail => '有効なメールアドレスを入力してください';

  @override
  String get pageFormInvalidPhone => '有効な電話番号を入力してください';

  @override
  String get pageFormInvalidNumber => '数字を入力してください';

  @override
  String get pageFormChooseOne => '1つ選択してください';

  @override
  String storePricePerMonth(String price) {
    return '$price／月';
  }

  @override
  String storePricePerYear(String price) {
    return '$price／年';
  }

  @override
  String get storeSubscribe => '登録する';

  @override
  String get storeMembershipSubscribe => 'このコースを開くには会員プランに登録してください。';

  @override
  String storeSubscriptionTerms(String store) {
    return '購入を確定すると、$storeアカウントに料金が請求されます。定期購入は解約しない限り、期間ごとに同じ料金で自動更新されます。管理や解約は$storeアカウントの設定で行えます。';
  }

  @override
  String get storeManageSubscription => '定期購入を管理';

  @override
  String get storeRestorePurchases => '購入を復元';

  @override
  String get storePurchasesGroup => '購入';

  @override
  String get storeRestored => '購入を復元しました。';

  @override
  String get storeRestoredNone => 'このアカウントには復元できる購入がありません。';

  @override
  String get storePending => 'お支払い待ちです。支払いが完了するとご利用いただけます。';

  @override
  String get storeMembershipActive => '会員プランが有効になりました。';

  @override
  String get storeRetryLater => '購入は完了しました。今は確認できなかったため、自動的に再試行します。';

  @override
  String get storeInvalidReceipt => 'この購入は利用できませんでした。請求された場合はお問い合わせください。';

  @override
  String get storePurchaseInUse =>
      'この購入はこのアプリの別のアカウントのものです。利用するにはそのアカウントでログインしてください。';

  @override
  String get storePurchaseEnded => 'この購入は期限切れか、返金されています。';

  @override
  String get storePurchaseFailed => '購入できませんでした。もう一度お試しください。';

  @override
  String get storeUnavailable => '現在、この端末では購入できません。';

  @override
  String get headerSearch => '検索';

  @override
  String get tabSend => '送信';

  @override
  String get tabShipments => 'マイ配送';

  @override
  String get tabCourier => '配達員';

  @override
  String get sendTitle => '荷物を送る';

  @override
  String get sendService => 'サービス';

  @override
  String get sendPickup => '集荷';

  @override
  String get sendDropoff => 'お届け';

  @override
  String get placeAddress => '住所';

  @override
  String get placeDetails => '建物名・階数・目印（任意）';

  @override
  String get placeUseMyLocation => '現在地';

  @override
  String get placePasteLink => '地図リンクを貼り付け';

  @override
  String get placeOnMap => '地図で指定';

  @override
  String get placeLocated => '場所を設定しました';

  @override
  String get placeNotLocated => '場所は未設定です（任意）';

  @override
  String get placeLocationNeeded =>
      '料金は距離で決まるため、現在地・地図リンク・地図のいずれかでこの場所を設定してください。';

  @override
  String get placeRemoveLocation => '削除';

  @override
  String get pasteLinkTitle => '地図リンクを貼り付け';

  @override
  String get pasteLinkHint => 'GoogleマップやAppleマップのリンク、またはWhatsAppで共有された位置情報';

  @override
  String get pasteLinkUse => 'この場所を使う';

  @override
  String get pasteLinkFailed => 'このリンクから場所が見つかりませんでした。';

  @override
  String get locateOff => '端末の設定で位置情報をオンにしてください。';

  @override
  String get locateDenied => '端末の設定で、アプリによる位置情報の利用を許可してください。';

  @override
  String get locateFailed => '現在地が見つかりませんでした。もう一度試すか、地図で指定してください。';

  @override
  String get mapPickTitle => '地図を動かして場所を合わせてください';

  @override
  String get mapPickConfirm => 'この場所を使う';

  @override
  String get sendZone => 'エリア';

  @override
  String get sendRecipient => '受取人';

  @override
  String get recipientName => '名前';

  @override
  String get recipientPhone => '携帯電話番号';

  @override
  String get sendParcelSection => '荷物';

  @override
  String get parcelSmall => '小';

  @override
  String get parcelMedium => '中';

  @override
  String get parcelLarge => '大';

  @override
  String get parcelDescription => '中身（任意）';

  @override
  String get sendNotes => '配達員へのメモ（任意）';

  @override
  String get sendPayment => '支払い';

  @override
  String get payCash => '配達員に現金払い';

  @override
  String get payCard => 'カード';

  @override
  String get sendPrice => '価格';

  @override
  String get sendPriceCalculating => '計算中…';

  @override
  String get sendPriceMissing => '両方の住所を入力すると料金が表示されます。';

  @override
  String distanceKm(String km) {
    return '$km km';
  }

  @override
  String get sendButton => '荷物を送る';

  @override
  String get sendSignIn => 'ログインして送信';

  @override
  String get sendFillPlace => '集荷先とお届け先の住所を入力してください。';

  @override
  String get sendFillRecipient => '受取人の名前と携帯電話番号を入力してください。';

  @override
  String get sendSent => '送信しました。配達員が向かう際にお知らせします。';

  @override
  String get sendPaid => 'お支払いが完了しました。配達員を待っています。';

  @override
  String get loadingShipments => '配送を読み込み中';

  @override
  String get noShipmentsTitle => '配送はまだありません';

  @override
  String get noShipmentsMessage => '送った荷物は、各段階の状況とともにここに表示されます。';

  @override
  String get shipmentsSignInTitle => 'あなたの配送';

  @override
  String get shipmentsSignInMessage => '荷物を送って追跡するにはログインしてください。';

  @override
  String shipmentHeading(String reference) {
    return '配送 $reference';
  }

  @override
  String get shipmentAwaitingPayment => 'お支払い待ち';

  @override
  String get shipmentPending => '配達員を手配中';

  @override
  String get shipmentAssigned => '配達員が集荷に向かっています';

  @override
  String get shipmentPickedUp => '集荷済み';

  @override
  String get shipmentOnTheWay => '配送中';

  @override
  String get shipmentDelivered => '配達完了';

  @override
  String get shipmentFailed => '配達できませんでした';

  @override
  String get shipmentCancelled => '中止';

  @override
  String get shipmentCourier => '配達員';

  @override
  String get callCourier => '電話する';

  @override
  String get shipmentWaitingCourier => '荷物を運ぶ配達員を探しています。';

  @override
  String trackingCourierAt(String time) {
    return '配達員の位置 · $time';
  }

  @override
  String get trackingOpenMap => '地図で開く';

  @override
  String get trackingNoPosition => '配達員が位置情報を共有すると、現在地を確認できます。';

  @override
  String get paymentPaid => '有料';

  @override
  String get paymentUnpaid => '未払い';

  @override
  String get payNow => '今すぐ支払う';

  @override
  String get cancelShipment => '配送をキャンセル';

  @override
  String get cancelShipmentConfirm => 'この配送をキャンセルしますか？';

  @override
  String get cancelShipmentYes => 'キャンセルする';

  @override
  String get keepIt => 'このままにする';

  @override
  String get shipmentCancelledToast => 'キャンセルしました。';

  @override
  String get shipmentStages => '配送状況';

  @override
  String get directionsButton => '道順';

  @override
  String get courierTitle => '配達員';

  @override
  String get courierOnDuty => '勤務中';

  @override
  String get courierOffDutyHint => '勤務外：新しい依頼は届きません。';

  @override
  String courierDeliveredToday(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '今日の配達完了$count件',
      zero: '今日の配達完了はまだありません',
    );
    return '$_temp0';
  }

  @override
  String get courierMyJobs => '担当の依頼';

  @override
  String get courierWaiting => '待機中';

  @override
  String get courierDone => '完了';

  @override
  String get loadingJobs => '依頼を読み込み中';

  @override
  String get noJobsTitle => '依頼はありません';

  @override
  String get noJobsMessage => '新しい依頼はここに表示され、通知が届きます。';

  @override
  String get noWaitingTitle => '待機中の依頼はありません';

  @override
  String get noWaitingOffDuty => '待機中の依頼を見るには勤務を開始してください。';

  @override
  String get notCourierTitle => '配達員専用';

  @override
  String get notCourierMessage => 'この画面は当社の配達員専用です。番号の登録は会社にご依頼ください。';

  @override
  String get customerView => 'お客様向け画面';

  @override
  String get sharingLocation => '配送中にこの画面を開いていると、お客様にあなたの現在地が表示されます。';

  @override
  String jobTitle(String reference) {
    return '依頼 $reference';
  }

  @override
  String jobCollect(String amount) {
    return '$amountを集金';
  }

  @override
  String jobCollectBanner(String amount) {
    return 'お届け先で$amountを現金で受け取ってください。';
  }

  @override
  String get jobPaidByCard => 'カード支払い済み：集金はありません。';

  @override
  String get jobPhonesAfterTaking => '番号は依頼を引き受けると表示されます。';

  @override
  String callSender(String name) {
    return '$nameに電話';
  }

  @override
  String callRecipient(String name) {
    return '$nameに電話';
  }

  @override
  String get jobTake => 'この依頼を引き受ける';

  @override
  String get jobTaken => '担当になりました。集荷先へ向かってください。';

  @override
  String get jobUpdated => '保存しました。お客様に通知しました。';

  @override
  String get deliveredDone => '配達完了。お疲れさまでした。';

  @override
  String get stepPickedUp => '集荷しました';

  @override
  String get stepOnTheWay => '向かっています';

  @override
  String get stepDelivered => '配達完了';

  @override
  String get stepFailed => '配達できなかった';

  @override
  String get stepReleased => '依頼を返す';

  @override
  String get releaseConfirm => 'この依頼を返しますか？別の配達員が引き受けます。';

  @override
  String get failReasonTitle => '配達できなかった理由は何ですか？';

  @override
  String get failReasonHint => '例：応答がなかった';

  @override
  String get failReasonSend => '送信';

  @override
  String get courierMode => '配達員モード';

  @override
  String get tabRestaurants => 'レストラン';

  @override
  String get tabFoodOrders => '注文履歴';

  @override
  String get tabRestaurantDesk => 'レストラン';

  @override
  String get restaurantMode => 'レストランモード';

  @override
  String get restaurantsSearchHint => 'レストランや料理を検索';

  @override
  String get cuisineAll => 'すべて';

  @override
  String get loadingRestaurants => 'レストランを読み込み中';

  @override
  String get noRestaurantsTitle => 'レストランはまだありません';

  @override
  String get noRestaurantsMessage => '別のキーワードや料理ジャンルを試すか、後でもう一度ご覧ください。';

  @override
  String get restaurantClosed => '営業時間外';

  @override
  String restaurantOpensAt(String time) {
    return '$timeに開店';
  }

  @override
  String get restaurantBusy => '混雑中';

  @override
  String get restaurantNoDelivery => 'お届けエリア外';

  @override
  String restaurantMinutes(int minutes) {
    return '$minutes分';
  }

  @override
  String restaurantMinOrder(String amount) {
    return '最低$amount';
  }

  @override
  String restaurantFee(String amount) {
    return '配送料$amount';
  }

  @override
  String get dishSoldOut => '売り切れ';

  @override
  String get dishPopular => '人気';

  @override
  String get dishNote => 'お店へのメモ（任意）';

  @override
  String get foodAdded => 'カートに追加しました。';

  @override
  String get cartReplaceTitle => '新しいカートを作りますか？';

  @override
  String cartReplaceMessage(String restaurant) {
    return 'カートには$restaurantの料理が入っています。この料理を追加すると、カートは空になります。';
  }

  @override
  String get cartReplaceYes => '新しいカートを作る';

  @override
  String foodViewCart(int count) {
    return 'カートを見る（$count）';
  }

  @override
  String get foodCartTitle => 'ご注文内容';

  @override
  String get foodCartEmptyTitle => 'カートは空です';

  @override
  String get foodCartEmptyMessage => 'レストランを選んで料理を追加してください。';

  @override
  String get foodDeliverTo => 'お届け先';

  @override
  String get foodSubtotal => '小計';

  @override
  String get foodDeliveryFee => '配達';

  @override
  String get foodTotal => '合計';

  @override
  String get foodTotalMissing => '住所を入力すると合計が表示されます。';

  @override
  String get foodYourPhone => '携帯電話番号（配達員からの連絡用）';

  @override
  String get foodPlaceOrder => '注文する';

  @override
  String get foodSignInToOrder => 'ログインして注文';

  @override
  String get foodFillAddress => '配達先住所を入力してください。';

  @override
  String get foodFillPhone => '配達員が連絡できるよう、携帯電話番号を入力してください。';

  @override
  String get foodOrderSent => 'ご注文をレストランに送信しました。';

  @override
  String get foodOrderPaid => 'お支払いが完了し、ご注文はレストランに届きました。';

  @override
  String foodEta(int minutes) {
    return '約$minutes分';
  }

  @override
  String get foodAwaitingPayment => 'お支払い待ち';

  @override
  String get foodPlaced => 'レストランに送信済み';

  @override
  String get foodAccepted => '調理中';

  @override
  String get foodReady => '配達員の受け取り待ち';

  @override
  String get foodPickedUp => '受け取り済み';

  @override
  String get foodOnTheWay => '配送中';

  @override
  String get foodDelivered => '配達完了';

  @override
  String get foodRejected => '受付不可';

  @override
  String get foodCancelled => 'キャンセル済み';

  @override
  String get foodFailed => '配達できませんでした';

  @override
  String foodOrderHeading(String reference) {
    return '注文 $reference';
  }

  @override
  String foodReadyAt(String time) {
    return '$time頃に準備完了予定';
  }

  @override
  String get rejectClosing => 'まもなく閉店';

  @override
  String get rejectTooBusy => 'ただいま大変混み合っています';

  @override
  String get rejectItemUnavailable => 'ご用意できない商品があります';

  @override
  String get rejectOther => 'その他の理由';

  @override
  String get foodCancel => '注文をキャンセル';

  @override
  String get foodCancelConfirm => 'この注文をキャンセルしますか？';

  @override
  String get foodCancelledToast => '注文をキャンセルしました。';

  @override
  String get foodCallRestaurant => 'レストランに電話';

  @override
  String get foodRestaurant => 'レストラン';

  @override
  String get foodDishes => '料理';

  @override
  String get foodWaitingRestaurant => 'レストランの受付を待っています。';

  @override
  String get foodRateTitle => 'ご注文を評価';

  @override
  String get rateRestaurant => 'レストラン';

  @override
  String get rateCourier => '配達員';

  @override
  String get rateComment => 'ご意見があればどうぞ（任意）';

  @override
  String get rateSend => '評価を送信';

  @override
  String get rateThanks => '評価ありがとうございます。';

  @override
  String get ratePickStars => 'レストランの星の数を選んでください。';

  @override
  String foodRated(int stars) {
    return '5点中$stars点と評価しました。';
  }

  @override
  String rateStar(int stars) {
    return '星$starsつ';
  }

  @override
  String get loadingFoodOrders => 'ご注文を読み込み中';

  @override
  String get noFoodOrdersTitle => '注文はまだありません';

  @override
  String get noFoodOrdersMessage => '料理の注文はここに表示されます。';

  @override
  String get foodOrderFood => '料理を注文';

  @override
  String get foodOrdersSignInTitle => 'ログインして注文を確認';

  @override
  String get foodOrdersSignInMessage => 'ご注文とその状況はここに表示されます。';

  @override
  String get deskNew => '新規';

  @override
  String get deskPreparing => '調理中';

  @override
  String get deskDone => '完了';

  @override
  String get deskAccepting => '注文受付中';

  @override
  String deskPausedUntil(String time) {
    return '$timeまで受付停止';
  }

  @override
  String get deskClosedHours => '営業時間外';

  @override
  String deskToday(int count, String sales) {
    return '今日：注文$count件 · $sales';
  }

  @override
  String get deskPause => '新規注文を停止';

  @override
  String get deskPauseFor => '新規注文の停止時間';

  @override
  String get deskOpenAgain => '注文受付を再開';

  @override
  String get notRestaurantTitle => '加盟レストラン専用';

  @override
  String get notRestaurantMessage => 'この画面は、当社が配達を行うレストランのスタッフ専用です。';

  @override
  String get loadingRestaurantOrders => '注文を読み込み中';

  @override
  String get noRestaurantOrdersTitle => '注文はありません';

  @override
  String get noRestaurantOrdersMessage => '新しい注文が入るとここに表示されます。';

  @override
  String get deskAccept => '受け付ける';

  @override
  String get deskAcceptTitle => '何分で準備できますか？';

  @override
  String get deskAccepted => '受け付けました。お客様に通知しました。';

  @override
  String get deskReject => '受け付けられない';

  @override
  String get deskRejectTitle => '受け付けられない理由は何ですか？';

  @override
  String get deskRejectNote => 'お客様へのメモ（任意）';

  @override
  String get deskRejected => 'お断りしました。お客様に通知しました。';

  @override
  String get deskMarkReady => '配達員の受け取り待ち';

  @override
  String get deskMarkedReady => '準備完了にしました。';

  @override
  String get deskCustomer => 'お客様';

  @override
  String get tabRide => '配車';

  @override
  String get tabMyRides => '乗車履歴';

  @override
  String get tabDriver => 'ドライバー';

  @override
  String get rideWhereTo => 'どちらまで？';

  @override
  String get ridePickup => '乗車場所';

  @override
  String get rideDropoff => '降車場所';

  @override
  String get rideMyLocation => '現在地';

  @override
  String get rideWhen => '日時';

  @override
  String get rideNow => '今すぐ';

  @override
  String get rideLater => '日時指定';

  @override
  String rideScheduledFor(String time) {
    return '$timeに乗車';
  }

  @override
  String get rideChooseCar => '車種を選択';

  @override
  String get rideSignInForFares => '料金を確認するにはログインしてください。';

  @override
  String get rideFillPlaces => '現在地・地図リンク・地図のいずれかで、乗車場所と降車場所を設定してください。';

  @override
  String rideTrip(String km, int minutes) {
    return '$km km · 約$minutes分';
  }

  @override
  String get rideMeteredNote => '最終料金はメーターで決まります';

  @override
  String rideSeats(int seats) {
    String _temp0 = intl.Intl.pluralLogic(
      seats,
      locale: localeName,
      other: '$seats人乗り',
    );
    return '$_temp0';
  }

  @override
  String ridePickupIn(int minutes) {
    return 'あと$minutes分';
  }

  @override
  String get rideNoneNearby => '近くに車がありません';

  @override
  String rideDiscount(String amount) {
    return 'プロモコード：$amount引き';
  }

  @override
  String ridePreviousFee(String amount) {
    return '前回キャンセルした乗車分の$amountを含みます';
  }

  @override
  String get ridePromoCode => 'プロモコード（任意）';

  @override
  String get rideNotes => 'ドライバーへのメモ';

  @override
  String get rideCardAfter => '乗車終了後にカードでお支払いいただきます。';

  @override
  String get rideRequest => '配車を依頼';

  @override
  String get rideBook => '乗車を予約';

  @override
  String get rideScheduled => '予約済み';

  @override
  String get rideSearching => 'ドライバーを探しています';

  @override
  String get rideAccepted => 'ドライバーが向かっています';

  @override
  String get rideArrived => 'ドライバーが到着しました';

  @override
  String get rideInProgress => '配送中';

  @override
  String get rideCompleted => '完了';

  @override
  String get rideCancelled => 'キャンセル済み';

  @override
  String get rideNoDriver => 'ドライバーが見つかりません';

  @override
  String get rideSearchingHint => '近くのドライバーに依頼しています。';

  @override
  String get rideArrivedHint => 'ドライバーが乗車場所でお待ちしています。';

  @override
  String get rideNoDriverHint => '引き受けるドライバーがいませんでした。数分後にもう一度お試しください。';

  @override
  String get rideTryAgain => '再試行';

  @override
  String rideHeading(String reference) {
    return '乗車 $reference';
  }

  @override
  String get ridePin => 'あなたのコード';

  @override
  String get ridePinHint => '乗車時にこのコードをドライバーにお伝えください。';

  @override
  String get rideCall => '電話する';

  @override
  String rideDriverSeen(String time) {
    return '$time時点のドライバーの位置';
  }

  @override
  String get rideShare => '乗車を共有';

  @override
  String rideShareText(String url) {
    return '私の乗車状況はこちら：$url';
  }

  @override
  String get rideSos => '緊急';

  @override
  String get rideSosTitle => '緊急通報';

  @override
  String rideSosMessage(String number) {
    return '$numberに電話しますか？緊急時のみご利用ください。';
  }

  @override
  String get rideSosCall => '今すぐ電話';

  @override
  String get rideCancel => '乗車をキャンセル';

  @override
  String get rideCancelConfirm => 'キャンセルの理由は何ですか？';

  @override
  String rideCancelFeeNote(String fee, int minutes) {
    return 'ドライバーの承諾から$minutes分を過ぎてキャンセルすると、$feeが次回の乗車料金に加算されます。';
  }

  @override
  String get rideReasonChangedPlans => '予定が変わった';

  @override
  String get rideReasonDriverLate => 'ドライバーの到着が遅い';

  @override
  String get rideReasonDriverAsked => 'ドライバーにキャンセルを頼まれた';

  @override
  String get rideReasonWrongPlace => '乗車場所が違う';

  @override
  String get rideReasonOther => 'その他';

  @override
  String get rideCancelledToast => '乗車をキャンセルしました。';

  @override
  String rideCancelledFee(String fee) {
    return '乗車をキャンセルしました。$feeが次回の乗車料金に加算されます。';
  }

  @override
  String get rideCancelledByYou => 'お客様がキャンセル';

  @override
  String get rideCancelledByCompany => '会社がキャンセル';

  @override
  String rideFeeCharged(String fee) {
    return '手数料：$fee';
  }

  @override
  String get rideFare => '料金';

  @override
  String get rideFareEstimate => '料金の目安';

  @override
  String get ridePaid => 'お支払いが完了しました。ありがとうございます。';

  @override
  String get rideRateTitle => 'ドライバーはいかがでしたか？';

  @override
  String rideRated(int stars) {
    return 'ドライバーを5点中$stars点と評価しました。';
  }

  @override
  String get myRidesSignInTitle => 'ログインして乗車履歴を確認';

  @override
  String get myRidesSignInMessage => '乗車履歴と領収書はここに表示されます。';

  @override
  String get loadingRides => '乗車履歴を読み込み中';

  @override
  String get noRidesTitle => '乗車はまだありません';

  @override
  String get noRidesMessage => 'どちらへ行きますか？';

  @override
  String get driverTitle => 'ドライバー';

  @override
  String get riderView => '乗客向け画面';

  @override
  String get driverMode => 'ドライバーモード';

  @override
  String get notDriverTitle => 'ドライバー専用';

  @override
  String get notDriverMessage => 'この画面は当社のドライバー専用です。番号の登録は会社にご依頼ください。';

  @override
  String get driverOnline => 'オンライン';

  @override
  String get driverOfflineHint => '配車依頼を受けるにはオンラインにしてください。';

  @override
  String driverToday(int rides, String earned) {
    String _temp0 = intl.Intl.pluralLogic(
      rides,
      locale: localeName,
      other: '今日の乗車$rides件 · $earned',
      zero: '今日の乗車はまだありません',
    );
    return '$_temp0';
  }

  @override
  String get driverWaiting =>
      '配車依頼を待っています。この画面を開いたままにしてください。オンライン中は位置情報が共有されます。';

  @override
  String get driverSharing => 'オンラインでこの画面を開いている間、位置情報が会社と乗客に共有されます。';

  @override
  String get driverOffer => '新しい配車依頼';

  @override
  String driverSecondsLeft(int seconds) {
    return '$seconds秒';
  }

  @override
  String driverPickupKm(String km) {
    return '乗車場所まで$km km';
  }

  @override
  String get driverAccept => '受け付ける';

  @override
  String get driverDecline => '辞退';

  @override
  String get driverOpenRide => '現在の乗車を開く';

  @override
  String get driverCurrent => '進行中';

  @override
  String get driverDone => '完了';

  @override
  String get driverEarnings => '収益';

  @override
  String get driverNoRides => '乗車はありません';

  @override
  String get driverNoRidesMessage => '担当した乗車はここに表示されます。';

  @override
  String get earningsToday => '今日';

  @override
  String get earningsWeek => '今週';

  @override
  String get earningsMonth => '今月';

  @override
  String get earningsRides => '乗車';

  @override
  String get earningsFares => '運賃';

  @override
  String get earningsCash => '受け取った現金';

  @override
  String get earningsCompany => '会社の取り分';

  @override
  String get earningsEarned => 'あなたの収入';

  @override
  String earningsRidesCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '乗車$count件',
    );
    return '$_temp0';
  }

  @override
  String get driverArrived => '到着しました';

  @override
  String get driverStart => '乗車を開始';

  @override
  String get driverEnd => '乗車を終了';

  @override
  String driverWaitingSince(String time) {
    return '$timeから待機中';
  }

  @override
  String driverCollect(String amount) {
    return '$amountを現金で受け取ってください。';
  }

  @override
  String get driverCardRide => '乗客はアプリでカード払いします。';

  @override
  String get driverRider => '乗客';

  @override
  String get driverPinTitle => '乗客のコード';

  @override
  String get driverPinHint => '乗客のアプリに表示される4桁のコードを聞いてください。';

  @override
  String get driverCancelTitle => 'この乗車をキャンセルしますか？';

  @override
  String driverNoShowAfter(int minutes) {
    return '乗客が現れない場合、到着の$minutes分後からキャンセルできます。それ以外の場合、乗車は別のドライバーに引き継がれます。';
  }

  @override
  String get driverCancelNoShowHint => '乗客が現れなかったため、会社のキャンセル料が乗客に請求されます。';

  @override
  String get driverCantMakeIt => '行けなくなった';

  @override
  String get driverNoShow => '乗客が現れなかった';

  @override
  String get ridePayCash => 'ドライバーに現金払い';

  @override
  String get teachersTitle => '講師';

  @override
  String get teachersSearch => '講師や科目を検索';

  @override
  String get teachersEmpty => '講師はまだいません';

  @override
  String get teachersAllSubjects => 'すべて';

  @override
  String get teacherFeatured => 'おすすめ';

  @override
  String teacherCourseCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$countコース',
      zero: 'コースはまだありません',
    );
    return '$_temp0';
  }

  @override
  String teacherStudentCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '受講者$count人',
    );
    return '$_temp0';
  }

  @override
  String teacherFollowerCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'フォロワー$count人',
    );
    return '$_temp0';
  }

  @override
  String get teacherFollow => 'フォロー';

  @override
  String get teacherFollowing => 'フォロー中';

  @override
  String teacherFollowed(String name) {
    return '$name先生が新しいコースを公開するとお知らせします。';
  }

  @override
  String teacherCoursesTitle(String name) {
    return '$name先生のコース';
  }

  @override
  String teacherRate(String name) {
    return '$name先生を評価';
  }

  @override
  String get teacherRateHint => '評価するには、この講師のコースを受講してください。';

  @override
  String teacherRated(String name) {
    return '$name先生の評価ありがとうございます！';
  }

  @override
  String get teacherYourRating => 'あなたの評価';

  @override
  String get teachersSeeAll => 'すべての講師を見る';

  @override
  String get teachHere => '講師になる';

  @override
  String get teachIntro => '自己紹介と教えたい内容をアカデミーに送ってください。返答はここに表示されます。';

  @override
  String get teachName => 'お名前';

  @override
  String get teachBio => '自己紹介';

  @override
  String get teachBioHint => 'ご経歴と教えたい内容';

  @override
  String get teachSubjects => '科目';

  @override
  String get teachSubjectsHint => '読点やコンマで区切って入力（例：アラビア語, 文法）';

  @override
  String get teachSend => '応募を送信';

  @override
  String get teachPending => '応募を送信しました。アカデミーの返答はここに表示されます。';

  @override
  String get teachApproved => 'あなたはアカデミーの講師です。「講師」タブを開いてください。';

  @override
  String get teachDeclined => 'アカデミーは応募を見送りました。';

  @override
  String teachNote(String note) {
    return 'アカデミーからのメモ：$note';
  }

  @override
  String get teachApplyAgain => 'もう一度応募';

  @override
  String get tabTeacher => '講師';

  @override
  String teacherShare(String percent) {
    return 'あなたの取り分：$percent%';
  }

  @override
  String get teacherTabCourses => 'コース';

  @override
  String get teacherTabQuestions => '質問';

  @override
  String get teacherTabEarnings => '収益';

  @override
  String get teacherNewCourse => '新しいコース';

  @override
  String get teacherNoCourses => '最初のコースを作り、レッスンを追加して、アカデミーの審査に提出しましょう。';

  @override
  String get stageDraft => '下書き';

  @override
  String get stageInReview => 'アカデミーが確認中';

  @override
  String get stageReturned => '修正が必要';

  @override
  String get stagePublished => '公開中';

  @override
  String get stageHidden => '非公開';

  @override
  String get courseFieldTitle => 'タイトル';

  @override
  String get courseFieldDescription => '説明';

  @override
  String courseFieldPrice(String currency) {
    return '価格（$currency）';
  }

  @override
  String get courseFieldPriceHint => '無料コースは0';

  @override
  String get courseFieldLevel => 'レベル';

  @override
  String get levelBeginner => '初級';

  @override
  String get levelIntermediate => '中級';

  @override
  String get levelAdvanced => '上級';

  @override
  String get courseFieldCategory => 'カテゴリー';

  @override
  String get courseNoCategory => 'なし';

  @override
  String get courseCreate => 'コースを作成';

  @override
  String get courseSave => '変更を保存';

  @override
  String get courseEditDetails => '詳細を編集';

  @override
  String get courseAddSection => 'セクションを追加';

  @override
  String get courseSectionTitle => 'セクションのタイトル';

  @override
  String get courseAddLesson => 'レッスンを追加';

  @override
  String get lessonFieldTitle => 'レッスンのタイトル';

  @override
  String get lessonFieldText => 'テキスト（任意）';

  @override
  String get lessonFieldVideo => '動画のURL（YouTube、Vimeo、またはリンク）';

  @override
  String get lessonPickFile => '動画またはPDFをアップロード';

  @override
  String lessonUploading(int percent) {
    return 'アップロード中… $percent%';
  }

  @override
  String get lessonFieldMinutes => '長さ（分・任意）';

  @override
  String get lessonFieldPreview => '無料プレビュー：受講登録前でも視聴可能';

  @override
  String get lessonNeedsContent => '動画、PDF、またはテキストを追加してください。';

  @override
  String get lessonFileTooBig => 'ファイルが大きすぎます。';

  @override
  String get lessonFileType => 'MP4、MOV、WebM形式の動画かPDFを選んでください。';

  @override
  String get lessonKindVideo => '動画';

  @override
  String get lessonKindPdf => 'PDF';

  @override
  String get lessonKindText => 'テキスト';

  @override
  String get lessonRemove => 'レッスンを削除';

  @override
  String get courseSendForReview => '審査に提出';

  @override
  String get courseSentForReview => '提出しました。アカデミーが公開するか、修正点をお知らせします。';

  @override
  String get courseInReviewNote => 'アカデミーがこのコースを確認中です。';

  @override
  String get coursePublishedNote => 'このコースは受講者に公開されています。新しいレッスンはすぐに反映されます。';

  @override
  String get teacherNoQuestions => '受講者からの質問はまだありません。';

  @override
  String get questionWaiting => '未回答';

  @override
  String get questionAnswered => '回答済み';

  @override
  String get periodLastMonth => '先月';

  @override
  String get periodYear => '今年';

  @override
  String teacherSold(int count, String amount) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count件販売 · $amount',
      zero: '販売はありません',
    );
    return '$_temp0';
  }

  @override
  String teacherRefunds(String amount) {
    return '返金：$amount';
  }

  @override
  String get teacherEarned => 'あなたの取り分';

  @override
  String get teacherPaidBy => 'アカデミーの支払いページでの売上（返金を除く）です。お支払いはアカデミーから行われます。';

  @override
  String get teacherEditProfile => 'プロフィールを編集';

  @override
  String get teacherProfileSaved => '保存しました。';

  @override
  String get tabSchool => '学校';

  @override
  String get tabClassroom => '教室';

  @override
  String get schoolSignInTitle => 'ログインして学校の情報を確認';

  @override
  String get schoolSignInMessage => '学校に伝えた携帯電話番号を使ってください。保護者はお子様全員の情報を確認できます。';

  @override
  String get schoolNotMemberTitle => 'この番号は学校の名簿にありません';

  @override
  String get schoolNotMemberMessage =>
      'ログインした番号の登録を学校に依頼してから、このタブをもう一度開いてください。';

  @override
  String get schoolNoStudents => '生徒はまだ登録されていません';

  @override
  String get schoolNoStudentsMessage => 'お子様をあなたの番号に登録するよう、学校にご依頼ください。';

  @override
  String get schoolForWorkersTitle => 'このタブは生徒と保護者向けです';

  @override
  String get schoolForStaffMessage =>
      '出勤・退勤、休暇、職員向けのお知らせ、カレンダー、図書室など、業務に必要な機能は「職員」タブにあります。';

  @override
  String get schoolForTeachersMessage =>
      '授業、出勤・退勤、カレンダー、試験など、業務に必要な機能は「教室」タブにあります。';

  @override
  String get schoolOpenStaff => '「職員」を開く';

  @override
  String get schoolOpenClassroom => '「教室」を開く';

  @override
  String get schoolToday => '今日';

  @override
  String schoolTodayDay(String day) {
    return '今日（$day）';
  }

  @override
  String get schoolNoLessonsToday => '今日は授業がありません。';

  @override
  String get schoolEverything => 'あなたの学校';

  @override
  String get schoolHomework => '宿題';

  @override
  String get schoolGrades => '成績';

  @override
  String get schoolAttendance => '出欠';

  @override
  String get schoolTimetable => '時間割';

  @override
  String get schoolFees => '学費';

  @override
  String get schoolNews => '学校のお知らせ';

  @override
  String get schoolNoNews => 'お知らせはまだありません。';

  @override
  String schoolRoom(String room) {
    return '$room教室';
  }

  @override
  String get schoolNoTimetable => '時間割はまだありません';

  @override
  String get schoolNoTimetableMessage => '学校が週の授業を登録すると、ここに表示されます。';

  @override
  String feesDue(String amount) {
    return '未納額：$amount';
  }

  @override
  String get homeworkDue => '未提出';

  @override
  String get homeworkDone => '提出済み';

  @override
  String get homeworkNoneDue => 'やることはありません。よくできました！';

  @override
  String get homeworkNoneDone => '宿題はまだありません。';

  @override
  String homeworkDueOn(String date) {
    return '期限：$date';
  }

  @override
  String get homeworkHandedIn => '提出済み';

  @override
  String get homeworkLate => '期限後に提出';

  @override
  String get homeworkYourWork => '提出した内容';

  @override
  String get homeworkMark => '評価';

  @override
  String get homeworkAnswer => 'あなたの回答';

  @override
  String get homeworkAddPhoto => '写真を撮る';

  @override
  String get homeworkAddFile => 'PDFか画像を追加';

  @override
  String get homeworkRemoveFile => 'ファイルを削除';

  @override
  String get homeworkFileType => '写真（JPEG、PNG、WebP）かPDFを送ってください。';

  @override
  String get homeworkFileTooBig => 'ファイルが大きすぎます。写真は20 MBまで、PDFは200 MBまでです。';

  @override
  String get homeworkNeedsSomething => '回答を入力するか、写真かPDFを追加してください。';

  @override
  String get homeworkSend => '提出';

  @override
  String get homeworkSendAgain => '再提出';

  @override
  String get homeworkSent => '提出しました。先生が確認できるようになりました。';

  @override
  String get gradesNone => '成績はまだありません';

  @override
  String get gradesNoneMessage => '先生が入力した点数はここに表示されます。';

  @override
  String get gradesComing => '今後の予定';

  @override
  String get assessmentExam => '試験';

  @override
  String get assessmentQuiz => 'クイズ';

  @override
  String get assessmentAssignment => '課題';

  @override
  String attendanceSince(String date) {
    return '$date以降';
  }

  @override
  String get attendanceNone => '欠席も遅刻もありません。この調子！';

  @override
  String get attendancePresent => '出席';

  @override
  String get attendanceAbsent => '欠席';

  @override
  String get attendanceLate => '遅刻';

  @override
  String get attendanceExcused => '公欠';

  @override
  String get feesNone => '学費の請求はありません';

  @override
  String get feesNoneMessage => '学校が登録した学費は、支払いごとの領収書と一緒にここに表示されます。';

  @override
  String get feesStillDue => '未払い額';

  @override
  String get feesPayAtSchool => '学校でお支払いください。支払いと領収書はここに表示されます。';

  @override
  String get feeDue => '未払い';

  @override
  String feeDueOn(String date) {
    return '支払期限：$date';
  }

  @override
  String get feePaid => '有料';

  @override
  String feePaidOn(String date) {
    return '$dateに支払い済み';
  }

  @override
  String feePay(String amount) {
    return '$amountを支払う';
  }

  @override
  String get feePaidThanks => 'お支払いが完了しました。領収書はこちらです。';

  @override
  String get feeReceipt => '領収書';

  @override
  String get classroomNotTeacher => '本校の先生専用';

  @override
  String get classroomNotTeacherMessage =>
      '学校が先生の番号を登録します。その番号でログインすると、担当クラスが表示されます。';

  @override
  String get classroomClasses => '担当クラス';

  @override
  String get classroomNoClasses => 'クラスはまだありません。学校があなたを時間割に追加します。';

  @override
  String get classroomYourClass => 'クラス';

  @override
  String classroomStudents(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '生徒$count人',
    );
    return '$_temp0';
  }

  @override
  String get classroomTakeAttendance => '出欠';

  @override
  String get classroomWrite => 'クラスにメッセージを送る';

  @override
  String classroomWriteTo(String name) {
    return '$nameさんにメッセージ';
  }

  @override
  String get classroomAssessments => '試験と成績';

  @override
  String get classroomGiveHomework => '宿題を出す';

  @override
  String get classroomNoHomework => '宿題はまだ出していません。';

  @override
  String get classroomNewAssessment => '新しい試験・小テスト';

  @override
  String get classroomNoAssessments => '試験や小テストはまだありません。';

  @override
  String classroomHandedIn(int done, int total, int marked) {
    return '$total人中$done人提出 · $marked人採点済み';
  }

  @override
  String classroomScored(int count, String max) {
    return '$count人採点済み · $max点満点';
  }

  @override
  String classroomOutOf(String max) {
    return '$max点満点';
  }

  @override
  String get classroomSubject => '科目';

  @override
  String get classroomTitle => 'タイトル';

  @override
  String get classroomInstructions => '指示（任意）';

  @override
  String get classroomDue => '期限';

  @override
  String get classroomDate => '日付';

  @override
  String get classroomChooseDay => '選択';

  @override
  String get classroomFullMark => '満点';

  @override
  String get classroomGive => '出題';

  @override
  String get classroomAdd => '追加';

  @override
  String get classroomHomeworkMissing => '科目を選び、タイトルを入力して、提出期限の日を選んでください。';

  @override
  String get classroomHomeworkGiven => '出題しました。クラスと保護者に通知しました。';

  @override
  String get classroomAssessmentMissing => '科目を選び、タイトル、満点、日付を入力してください。';

  @override
  String get classroomMessage => 'メッセージ';

  @override
  String get classroomMessageMissing => 'タイトルとメッセージを入力してください。';

  @override
  String get classroomMessageSent => 'クラスと保護者に送信しました。';

  @override
  String classroomAttendanceOf(String name) {
    return '出欠：$name';
  }

  @override
  String get classroomNotTaken => '未記録です。変更しない限り全員出席になります。';

  @override
  String get classroomNoStudents => 'このクラスにはまだ生徒がいません。';

  @override
  String get classroomSaveAttendance => '出欠を保存';

  @override
  String get classroomAttendanceSaved => '保存しました。欠席・遅刻した生徒の保護者に通知しました。';

  @override
  String get classroomNotHandedIn => '未提出';

  @override
  String get classroomMarkHint => '例：9/10、A、たいへんよい';

  @override
  String get classroomFeedback => 'コメント（任意）';

  @override
  String get classroomMarkMissing => '評価を入力してください。';

  @override
  String get classroomSaveScores => '点数を保存';

  @override
  String get classroomScoresSaved => '保存しました。生徒と保護者に新しい点数を通知しました。';

  @override
  String classroomScoreRange(String max) {
    return '点数は0～$maxで入力してください。';
  }

  @override
  String taxiNearby(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '近くにタクシー$count台',
      zero: '近くに空車はありません',
    );
    return '$_temp0';
  }

  @override
  String taxiNearest(int minutes) {
    return '最寄りは約$minutes分';
  }

  @override
  String get taxiWhereFrom => 'どこから？';

  @override
  String taxiFrom(String place) {
    return '出発地：$place';
  }

  @override
  String taxiTo(String place) {
    return '目的地：$place';
  }

  @override
  String taxiRequestType(String type) {
    return '$typeを依頼';
  }

  @override
  String taxiArrivingIn(int minutes) {
    return 'あと$minutes分で到着';
  }

  @override
  String get taxiLive => 'ライブ';

  @override
  String get taxiAvailable => '配車依頼を受付中';

  @override
  String get taxiSearchHint => '場所を検索';

  @override
  String get taxiSearchNone => '場所が見つかりません。別のキーワードをお試しください。';

  @override
  String get taxiChooseOnMap => '地図で選ぶ';

  @override
  String get taxiOnMap => '地図上で指定';

  @override
  String get taxiPlaceFailed => 'この場所は利用できません。別の場所を選んでください。';

  @override
  String get assignmentTitle => '課題';

  @override
  String assignmentOutOf(int points) {
    return '$points点満点';
  }

  @override
  String assignmentPassScore(int points) {
    return '合格点：$points';
  }

  @override
  String get assignmentWaiting => '提出しました。先生の採点を待っています。';

  @override
  String get assignmentReturned => '先生から差し戻されました。修正してもう一度提出してください。';

  @override
  String assignmentGraded(int score, int max) {
    return '採点：$max点中$score点';
  }

  @override
  String get assignmentBelowPass => '合格点に達していません。';

  @override
  String get assignmentFeedback => '先生からのコメント';

  @override
  String get liveClass => 'ライブ授業';

  @override
  String get liveClasses => 'ライブ授業';

  @override
  String get liveUpcoming => '今後の予定';

  @override
  String get livePast => '過去';

  @override
  String get liveNow => '配信中';

  @override
  String get liveEnded => 'このライブ授業は終了しました。';

  @override
  String get liveJoin => 'ライブ授業に参加';

  @override
  String get liveJoinSoon => '開始の15分前から参加できます。';

  @override
  String get liveStartsSoon => 'まもなく開始します。今すぐ参加できます。';

  @override
  String get liveRecording => '録画を見る';

  @override
  String get liveNone => '今後のライブ授業はありません。';

  @override
  String get liveNonePast => '過去のライブ授業はまだありません。';

  @override
  String get lockedPreviousNotDone => '先にコース内の前の項目を完了してください。';

  @override
  String get lockedAccessEnded => 'このコースのアクセス期間は終了しました。';

  @override
  String get afterPrevious => '前の項目の後に公開';

  @override
  String get shortAnswerHint => '回答を入力';

  @override
  String get quizReviewTitle => 'あなたの回答';

  @override
  String quizReviewYours(String answer) {
    return 'あなたの回答：$answer';
  }

  @override
  String quizReviewRight(String answer) {
    return '正解：$answer';
  }

  @override
  String get quizReviewNone => '未回答';

  @override
  String get quizReviewCorrect => '正解';

  @override
  String get quizReviewWrong => '不正解';

  @override
  String get mapNotShown => '地図を表示できません';

  @override
  String get placesHome => '自宅';

  @override
  String get placesWork => '職場';

  @override
  String get placesAddHome => '自宅を追加';

  @override
  String get placesAddWork => '職場を追加';

  @override
  String get placesSetHome => '自宅を設定';

  @override
  String get placesSetWork => '職場を設定';

  @override
  String get placesRecent => '最近';

  @override
  String get placesNoSearch => '保存した場所、現在地、または地図リンクを選んでください。';

  @override
  String get placeFromLink => '地図リンクから指定';

  @override
  String get rideAdjustPickup => '地図で乗車場所を調整';

  @override
  String get rideConfirmPickup => '乗車場所を確定';

  @override
  String get rideMovePin => '地図を動かして乗車場所を合わせてください';

  @override
  String rideCarsNearby(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '近くに車$count台',
      zero: '近くに空車はありません',
    );
    return '$_temp0';
  }

  @override
  String taxiDropoffIn(int minutes) {
    return '降車場所まであと$minutes分';
  }

  @override
  String get rideReceipt => '領収書';

  @override
  String get navigateWith => 'ナビアプリを選択';

  @override
  String get navigateButton => 'ナビ';

  @override
  String get navigateToPickup => '乗車場所までナビ';

  @override
  String get navigateToDropoff => '降車場所までナビ';

  @override
  String trackingOnTheWayFrom(String place) {
    return '$placeからお客様のもとへ向かっています';
  }

  @override
  String trackingArrivesIn(int minutes) {
    return '約$minutes分で到着';
  }

  @override
  String get certificatePdf => 'PDFをダウンロード';

  @override
  String get certificateShare => '修了証を共有';

  @override
  String certificateShareText(String course, String url) {
    return '「$course」の修了証です：$url';
  }

  @override
  String cohortStarts(String cohort, String date) {
    return '$cohort · $date開始';
  }

  @override
  String get teacherTabGrading => '採点';

  @override
  String get gradingToGrade => '未採点';

  @override
  String get gradingGraded => '採点済み';

  @override
  String get gradingNone => '採点するものはありません。お疲れさまでした！';

  @override
  String get gradingNoneGraded => '採点したものはまだありません。';

  @override
  String get gradingSentBackLabel => '差し戻し';

  @override
  String gradingScore(int max) {
    return '点数（$max点満点）';
  }

  @override
  String get gradingNote => '生徒へのコメント';

  @override
  String get gradingSave => '採点を保存';

  @override
  String get gradingSendBack => '差し戻して再提出を依頼';

  @override
  String get gradingSaved => '採点しました。生徒はアプリで確認できます。';

  @override
  String get gradingSentBack => '生徒に差し戻しました。';

  @override
  String get gradingNeedsNote => '差し戻す前に、修正してほしい点を入力してください。';

  @override
  String gradingScoreRange(int max) {
    return '0～$maxの点数を入力してください。';
  }

  @override
  String get reportCard => '通知表';

  @override
  String reportPeriod(String from, String to) {
    return '$from～$to';
  }

  @override
  String get reportOverall => '総合';

  @override
  String reportAttendance(int present, int absent, int late, int excused) {
    return '出欠：出席$present、欠席$absent、遅刻$late、公欠$excused。';
  }

  @override
  String get reportCardNone => 'この学期の成績はまだありません。';

  @override
  String get classGradebook => '成績一覧';

  @override
  String get gradebookNone => 'このクラスにはまだ生徒がいません。';

  @override
  String get gradebookStudent => '生徒';

  @override
  String get gradebookAbsent => '欠席';

  @override
  String get liveCalendar => 'カレンダー';

  @override
  String get liveNoneThisDay => 'この日はライブ授業がありません。';

  @override
  String liveClassesCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'ライブ授業$count件',
    );
    return '$_temp0';
  }

  @override
  String get calendarPrevious => '前の月';

  @override
  String get calendarNext => '翌月';

  @override
  String couponSaves(String discount, String total) {
    return '$discount引き：お支払い額は$totalです。';
  }

  @override
  String get couponContinue => 'クーポンを使って続ける';

  @override
  String get couponWithout => 'クーポンなしで続ける';

  @override
  String get schoolCalendar => 'カレンダー';

  @override
  String get schoolExams => '試験';

  @override
  String get schoolBehaviour => '生活態度';

  @override
  String get calendarMonth => '月';

  @override
  String get calendarList => 'リスト';

  @override
  String get calendarNothingThisDay => 'この日の予定はありません';

  @override
  String get calendarNothingAhead => '今後数週間の予定はありません';

  @override
  String get calendarAllDay => '終日';

  @override
  String get calendarDayOff => '休校';

  @override
  String get calendarExamDays => '試験日';

  @override
  String get calendarExam => '試験';

  @override
  String get calendarStaffOnly => '職員';

  @override
  String calendarDays(String from, String to) {
    return '$from～$to';
  }

  @override
  String calendarItems(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count件',
    );
    return '$_temp0';
  }

  @override
  String get examsComing => '今後';

  @override
  String get examsDone => '終了';

  @override
  String get examsNone => '試験の日程はまだありません';

  @override
  String get examsNoneMessage => '学校が試験の日程をここに公開します。';

  @override
  String examTime(String starts, String ends, int minutes) {
    return '$starts～$ends · $minutes分';
  }

  @override
  String get behaviourPoints => 'ポイント';

  @override
  String get behaviourMerits => '表彰';

  @override
  String get behaviourNotes => '指導メモ';

  @override
  String get behaviourNone => '表彰や指導メモはまだありません';

  @override
  String get behaviourFromSchool => '学校から';

  @override
  String behaviourPointsValue(String points) {
    return '$pointsポイント';
  }

  @override
  String get behaviourWrite => '表彰や指導メモを書く';

  @override
  String behaviourFor(String name) {
    return '$nameさん宛て';
  }

  @override
  String get behaviourCategory => 'カテゴリー';

  @override
  String get behaviourNoteHint => '保護者へのメモ（任意）';

  @override
  String get behaviourSaved => '保存しました。保護者はアプリで確認できます。';

  @override
  String get behaviourChooseCategory => 'カテゴリーを選択';

  @override
  String get behaviourTakeBack => '取り消す';

  @override
  String get behaviourTakenBack => '取り消し済み';

  @override
  String get behaviourLatest => '最新';

  @override
  String get behaviourNoCategories => '学校はまだ生活態度のカテゴリーを設定していません';

  @override
  String classroomDayOff(String title) {
    return '休校：$title。この日の欠席は通知されません。';
  }

  @override
  String get schoolBus => 'スクールバス';

  @override
  String get busMorningTrip => '登校便';

  @override
  String get busAfternoonTrip => '下校便';

  @override
  String busRouteLine(String route, String plate) {
    return '$route · $plate';
  }

  @override
  String busYourStop(String stop, String time) {
    return '停留所：$stop（$time）';
  }

  @override
  String get busNotStarted => 'バスはまだ出発していません。';

  @override
  String get busOnTheWay => '走行中';

  @override
  String busEtaMinutes(int minutes, String stop) {
    return '$stopまで約$minutes分';
  }

  @override
  String get busWaitingPosition => 'バスの位置情報を待っています…';

  @override
  String get busEnded => 'この便の運行は終了しました。';

  @override
  String busOnSince(String time) {
    return '$timeに乗車';
  }

  @override
  String busGotOffAt(String time) {
    return '$timeに降車';
  }

  @override
  String get busAbsentToday => 'この便は欠席として記録されています';

  @override
  String busNoTrips(String name) {
    return '$nameさんのバスはありません';
  }

  @override
  String busNoTripsMessage(String name) {
    return '学校は$nameさんをバス路線に登録していません。';
  }

  @override
  String get busStops => '停留所';

  @override
  String get busDutyTitle => 'バス当番';

  @override
  String get busDutySubtitle => '担当路線と今日の便';

  @override
  String get busDriver => 'ドライバー';

  @override
  String get busSupervisor => '添乗員';

  @override
  String busStudents(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '生徒$count人',
    );
    return '$_temp0';
  }

  @override
  String get busStart => '出発';

  @override
  String get busOpenTrip => '開く';

  @override
  String get busDone => '終了';

  @override
  String get busWaitingDriver => 'この便は運転手が開始します。';

  @override
  String get busNoRoutes => 'バス路線はありません';

  @override
  String get busNoRoutesMessage => '学校のバスの運転や添乗は担当していません。';

  @override
  String get busSharing => 'この画面を開いている間、この端末がバスの位置を共有します。';

  @override
  String get busLocationOff => '保護者がバスを確認できるよう、位置情報をオンにしてください。';

  @override
  String get busMarkOn => '乗車';

  @override
  String get busMarkOff => '降車';

  @override
  String get busMarkAbsent => '欠席';

  @override
  String busCounts(int boarded, int off, int absent, int riders) {
    return '乗車$boarded · 降車$off · 欠席$absent · 全$riders人';
  }

  @override
  String get busEndTrip => '運行を終了';

  @override
  String get busEndTitle => '運行を終了しますか？';

  @override
  String get busEndMessage => '保護者の地図にバスが表示されなくなります。';

  @override
  String busTripTitle(String route, String trip) {
    return '$route · $trip';
  }

  @override
  String get libraryTitle => '図書室';

  @override
  String get librarySearchHint => '書名、著者名、ISBN';

  @override
  String get libraryAll => 'すべて';

  @override
  String libraryAvailable(int count) {
    return '在架$count冊';
  }

  @override
  String get libraryAllOut => 'すべて貸出中';

  @override
  String get libraryEbook => '電子書籍';

  @override
  String get libraryNoBooks => '本が見つかりません';

  @override
  String get libraryNoBooksMessage => '別の書名、著者名、カテゴリーをお試しください。';

  @override
  String get libraryBorrowed => '借りている本';

  @override
  String libraryShelf(String shelf) {
    return '棚 $shelf';
  }

  @override
  String libraryCopies(int available, int copies) {
    return '$copies冊中$available冊が在架';
  }

  @override
  String get libraryRead => '電子書籍を読む';

  @override
  String get libraryReserve => '予約';

  @override
  String get libraryReserveFor => '予約する人';

  @override
  String libraryReservedReady(String date) {
    return '$dateまで図書室で取り置いています。';
  }

  @override
  String get libraryReservedWaiting => '予約しました。本が用意できたらお知らせします。';

  @override
  String libraryHoldReady(String name, String date) {
    return '$nameさんのために$dateまで取り置き中';
  }

  @override
  String libraryHoldWaiting(String name) {
    return '$nameさんは順番待ちです';
  }

  @override
  String get libraryCancelHold => '予約をキャンセル';

  @override
  String get libraryOutNow => '貸出中';

  @override
  String libraryDue(String date) {
    return '返却期限 $date';
  }

  @override
  String libraryOverdue(String date) {
    return '$dateから返却期限超過';
  }

  @override
  String get libraryReservedSection => '予約中';

  @override
  String get libraryReturned => '返却済み';

  @override
  String libraryReturnedOn(String date) {
    return '$dateに返却';
  }

  @override
  String get libraryNoLoans => '借りている本はありません';

  @override
  String get libraryNoLoansMessage => '図書室のカウンターで借りた本は、返却期限と一緒にここに表示されます。';

  @override
  String libraryLoanDays(int days) {
    return '貸出期間は$days日間です。';
  }

  @override
  String get libraryAbout => '本について';

  @override
  String get schoolMessages => 'メッセージ';

  @override
  String get schoolMessagesWithTeachers => '先生とのメッセージ';

  @override
  String get schoolMessagesWithFamilies => '担当クラスの保護者とのメッセージ';

  @override
  String get schoolMessagesOff => '学校は先生と保護者間のメッセージを有効にしていません。';

  @override
  String get schoolMessagesOffice => '学校事務局';

  @override
  String get schoolMessagesOfficeHint => '学校へはいつでもメッセージを送れます。';

  @override
  String get schoolMessagesTeachers => '講師';

  @override
  String get schoolMessagesFamilies => '保護者と生徒';

  @override
  String schoolMessagesParentOf(String names) {
    return '$namesの保護者';
  }

  @override
  String get schoolMessagesClassTeacher => '担任';

  @override
  String get schoolMessagesTeacherFirst => '先生からの連絡後に返信できます。';

  @override
  String schoolMessagesHours(String days, String from, String to) {
    return 'メッセージは$daysの$from～$toに送れます。';
  }

  @override
  String schoolMessagesOpensAt(String when) {
    return '$when以降にもう一度送れます。';
  }

  @override
  String get schoolMessagesClosed => '学校がこの会話を終了しました。';

  @override
  String get schoolMessagesNotAllowed => '現在、学校はここでのメッセージを許可していません。';

  @override
  String get schoolMessagesTextOnly => '学校はテキストメッセージのみ許可しています。';

  @override
  String get schoolMessagesAdminReads => '学校事務局はこの会話を閲覧できます。';

  @override
  String get schoolMessagesPrivate => 'この会話は非公開です。学校が閲覧するのは、メッセージが報告された場合のみです。';

  @override
  String get schoolMessagesNone => 'メッセージを送れる相手はまだいません。';

  @override
  String get schoolMessagesWriteClass => 'クラス全体に送る';

  @override
  String classMessageTitle(String name) {
    return '$nameさんにメッセージ';
  }

  @override
  String get classMessageTo => '送信先';

  @override
  String get classMessageParents => '保護者';

  @override
  String get classMessageStudents => '生徒';

  @override
  String get classMessageFamilies => '保護者と生徒';

  @override
  String get classMessageHint => '一人ひとりに個別に届き、返信はあなただけに届きます。';

  @override
  String classMessageSent(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count人に送信しました。',
    );
    return '$_temp0';
  }

  @override
  String classMessageNotInApp(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count人はまだアプリにログインしていません。',
    );
    return '$_temp0';
  }

  @override
  String get classMessageMissing => '先にメッセージを入力してください。';

  @override
  String get checkinTitle => '出勤・退勤';

  @override
  String get checkinButton => '出勤打刻';

  @override
  String get checkoutButton => '退勤打刻';

  @override
  String get checkinCardTitle => '今日の勤務';

  @override
  String get checkinStateNotYet => '未到着';

  @override
  String get checkinStateIn => '到着済み';

  @override
  String get checkinStateLeft => '退出済み';

  @override
  String get checkinStateAbsent => '欠席';

  @override
  String get checkinStateExcused => '公欠';

  @override
  String get checkinStateLeave => '休暇中';

  @override
  String get checkinStateOff => '授業日ではありません';

  @override
  String checkinInAt(String time) {
    return '到着 $time';
  }

  @override
  String checkinOutAt(String time) {
    return '退出 $time';
  }

  @override
  String get checkinLate => '遅刻';

  @override
  String get checkinLeftEarly => '早退';

  @override
  String checkinTimes(String starts, String ends, String late) {
    return '$starts～$ends · $late以降は遅刻';
  }

  @override
  String get checkinCodeLabel => '校門コード';

  @override
  String get checkinCodeHint => '校門の学校の画面に表示される6桁の数字';

  @override
  String get checkinWithLocation => '現在地を使う';

  @override
  String get checkinBothNote => '学校の設定により、校門コードと位置情報が必要です。';

  @override
  String get checkinLocating => '現在地を確認中…';

  @override
  String get checkinLocationOff => '打刻するには端末の位置情報をオンにしてください。';

  @override
  String get checkinLocationDenied => '打刻するには、アプリに位置情報の利用を許可してください。';

  @override
  String get checkinLocationFailed => '現在地が見つかりませんでした。もう一度お試しください。';

  @override
  String checkinDoneOnTime(String time) {
    return '$timeに出勤打刻しました。定刻です。';
  }

  @override
  String checkinDoneLate(String time) {
    return '$timeに出勤打刻しました。遅刻です。';
  }

  @override
  String checkinDoneOut(String time) {
    return '$timeに退勤打刻しました。';
  }

  @override
  String checkinDoneEarly(String time) {
    return '$timeに退勤打刻しました（終業時刻前）。';
  }

  @override
  String get checkinMonth => '今月';

  @override
  String get checkinCountPresent => '出勤';

  @override
  String get checkinCountAbsent => '欠勤';

  @override
  String get checkinNoDays => '今月の授業日はまだありません。';

  @override
  String checkinCorrected(String reason) {
    return '学校が修正しました：$reason';
  }

  @override
  String get checkinOff => '学校はアプリでの打刻を受け付けていません。';

  @override
  String get checkinNotSchoolDay => '今日は学校の授業日ではありません。';

  @override
  String get checkinAtGate => '校門で';

  @override
  String get tabStaff => '職員';

  @override
  String get staffNotStaff => '本校の職員専用';

  @override
  String get staffNotStaffMessage => '学校が職員の番号を登録します。その番号でログインすると、業務内容が表示されます。';

  @override
  String get staffWork => 'あなたの勤務';

  @override
  String staffDays(String days) {
    return '勤務日：$days';
  }

  @override
  String staffHours(String starts, String ends) {
    return '勤務時間：$starts～$ends';
  }

  @override
  String get staffDuties => '当番';

  @override
  String get staffLeave => '休暇申請';

  @override
  String get staffNews => '職員向けお知らせ';

  @override
  String get staffNoNews => '職員向けのお知らせはまだありません。';

  @override
  String get leaveAsk => '休暇を申請';

  @override
  String get leaveKind => '休暇の種類';

  @override
  String get leaveSick => '病気休暇';

  @override
  String get leaveAnnual => '年次有給休暇';

  @override
  String get leaveOther => 'その他';

  @override
  String get leaveFirstDay => '開始日';

  @override
  String get leaveLastDay => '終了日';

  @override
  String get leaveNote => 'メモ（任意）';

  @override
  String get leaveAddPhoto => '書類の写真';

  @override
  String get leaveAddFile => 'PDF';

  @override
  String get leaveSend => '申請を送信';

  @override
  String get leaveSent => '送信しました。学校の返答はアプリに届きます。';

  @override
  String get leaveNone => '休暇申請はまだありません。';

  @override
  String leaveDays(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count日',
    );
    return '$_temp0';
  }

  @override
  String get leavePending => '待機中';

  @override
  String get leaveApproved => '承認済み';

  @override
  String get leaveRefused => '不承認';

  @override
  String get leaveCancelled => '取り下げ済み';

  @override
  String get leaveWithdraw => '取り下げる';

  @override
  String leaveSchoolNote(String note) {
    return '学校から：$note';
  }

  @override
  String leaveDates(String from, String to) {
    return '$from – $to';
  }

  @override
  String get leaveDatesOrder => '終了日は開始日以降にしてください。';

  @override
  String get classroomSyllabus => '学習計画';

  @override
  String get syllabusNone => 'このクラスの学習計画はまだありません';

  @override
  String get syllabusNoneMessage => '学校が各科目の学習計画を作成すると、ここに表示されます。';

  @override
  String syllabusCovered(int covered, int total, int percent) {
    return '$total項目中$covered項目を実施（$percent%）';
  }

  @override
  String syllabusPlanned(int percent) {
    return '計画：今日までに$percent%';
  }

  @override
  String syllabusBehind(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '計画より$countレッスン遅れています',
    );
    return '$_temp0';
  }

  @override
  String get syllabusOnPlan => '計画どおり';

  @override
  String get syllabusAhead => '計画より先行';

  @override
  String syllabusPlanNow(String topic) {
    return '現在の予定：$topic';
  }

  @override
  String syllabusDays(String from, String to) {
    return '$from – $to';
  }

  @override
  String syllabusCoveredOn(String date) {
    return '$dateに実施';
  }

  @override
  String get syllabusNotCovered => '未実施';

  @override
  String get syllabusMarkCovered => '実施済みにする';

  @override
  String get syllabusUnmark => '未実施';

  @override
  String get syllabusCoveredDay => '実施日';

  @override
  String get syllabusNote => 'メモ（任意）';

  @override
  String get classroomReports => '学校への報告';

  @override
  String get classroomReportsHint => '生徒とクラスについて：下書き、送信済み、差し戻し、承認済み';

  @override
  String get reportsDrafts => '下書き';

  @override
  String get reportsSent => '送信済み';

  @override
  String get reportsReturned => '差し戻し';

  @override
  String get reportsApproved => '承認済み';

  @override
  String get reportsNone => '報告書はありません';

  @override
  String get reportsWrite => '報告書を作成';

  @override
  String get reportsTemplate => 'テンプレート';

  @override
  String get reportsNoTemplates => '学校はまだ報告書のテンプレートを作成していません。';

  @override
  String get reportsClass => 'クラス';

  @override
  String get reportsStudent => '生徒';

  @override
  String get reportsSubject => '科目（任意）';

  @override
  String get reportsNoSubject => '科目なし';

  @override
  String get reportsStart => '報告書を作成開始';

  @override
  String get reportsChooseMissing => 'テンプレートとクラスを選び、生徒に関する報告書の場合は生徒も選んでください。';

  @override
  String get reportsSaveDraft => '下書きを保存';

  @override
  String get reportsSend => '学校に送信';

  @override
  String get reportsNoteForSchool => '学校へのメモ（任意）';

  @override
  String get reportsDraftSaved => '下書きを保存しました。';

  @override
  String get reportsSentDone => '学校に送信しました。';

  @override
  String get reportsDelete => '下書きを削除';

  @override
  String get reportsDeleteConfirm => 'この下書きを削除しますか？';

  @override
  String get reportsDeleted => '下書きを削除しました。';

  @override
  String get reportsRead => '学校が確認済み';

  @override
  String get reportsNotRead => '未確認';

  @override
  String get reportsShared => '保護者に共有済み';

  @override
  String get reportsFromSchool => '学校';

  @override
  String get reportsFromYou => 'あなた';

  @override
  String get reportsComments => 'コメント';

  @override
  String get reportsLocked => 'この報告書は学校に提出されています。差し戻された場合は修正できます。';

  @override
  String get reportsReturnedBanner =>
      '学校から修正のため差し戻されました。コメントを読み、修正して再送信してください。';

  @override
  String reportsRatingOf(int value) {
    return '5点中$value点';
  }

  @override
  String reportsPeriod(String from, String to) {
    return '$from – $to';
  }

  @override
  String reportsRequiredMissing(String label) {
    return '送信する前に「$label」を入力してください。';
  }

  @override
  String get schoolReports => '先生からの報告書';

  @override
  String get schoolReportsNone => '共有された報告書はまだありません';

  @override
  String get schoolReportsNoneMessage => '学校がお子様に関する先生の報告書を共有すると、ここに表示されます。';

  @override
  String schoolReportsBy(String name) {
    return '主催：$name';
  }

  @override
  String get schoolReportsParentsOnly => '学校はこれを生徒の保護者と共有します。';

  @override
  String get syllabusSaved => '保存しました。';

  @override
  String get bundles => 'セット講座';

  @override
  String bundleCourseCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$countコース',
    );
    return '$_temp0';
  }

  @override
  String bundleInsteadOf(String price) {
    return '通常$price';
  }

  @override
  String get bundlePrice => 'セット価格';

  @override
  String get bundleBuy => 'セットを購入';

  @override
  String get bundleCoursesIn => 'セットに含まれるコース';

  @override
  String bundleOwnedSome(int count) {
    return 'このうち$countコースはすでに受講中です。そのまま利用でき、セットで残りのコースが追加されます。';
  }

  @override
  String get bundleOwned => 'このセットのコースはすべて受講可能です。';

  @override
  String get bundleEnrolled => 'セットの全コースに受講登録されました。学習をお楽しみください！';

  @override
  String get bundleMyCourses => 'マイコースへ';

  @override
  String get bundleAlsoIn => 'セット講座もあります';

  @override
  String get bundleNotSold => 'このセットはアプリでは購入できません。';

  @override
  String get loadingBundle => 'セットを読み込み中…';

  @override
  String get couponFree => 'クーポン適用で無料です。お支払いはありません。';

  @override
  String get couponEnrollFree => '無料で受講登録';

  @override
  String get attemptAwaitingResults => '結果は試験終了後に表示されます';

  @override
  String get learningPaths => '学習パス';

  @override
  String get noLearningPaths => '学習パスはまだありません';

  @override
  String pathProgress(int done, int total) {
    return '$totalコース中$doneコース修了';
  }

  @override
  String get pathInOrder => 'これらのコースは順番に受講してください';

  @override
  String get pathLocked => '前のコースの後に開放されます';

  @override
  String get courseDoneLabel => '修了';

  @override
  String get prerequisitesTitle => '先にこれらのコースを修了してください';

  @override
  String get prerequisitesHint => '修了すると受講登録できます。';

  @override
  String finalScore(int score) {
    return '最終得点：$score%';
  }

  @override
  String finalScoreNeeded(int score, int min) {
    return '最終得点：$score% · 修了には$min%が必要です';
  }

  @override
  String get achievementsTitle => 'ポイントとバッジ';

  @override
  String pointsCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$countポイント',
    );
    return '$_temp0';
  }

  @override
  String streakDays(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count日連続',
    );
    return '$_temp0';
  }

  @override
  String bestStreak(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '最長記録：$count日',
    );
    return '$_temp0';
  }

  @override
  String get badgesTitle => 'バッジ';

  @override
  String get badgeNotYet => '未獲得';

  @override
  String get badgeFirstLesson => '初めてのレッスン';

  @override
  String get badgeFirstQuiz => '初めてのクイズ合格';

  @override
  String get badgePerfectQuiz => 'クイズ満点';

  @override
  String get badgeFirstAssignment => '初めての課題';

  @override
  String get badgeStreak7 => '7日連続';

  @override
  String get badgeCourseCompleted => 'コース修了';

  @override
  String get badgePathCompleted => '学習パス修了';

  @override
  String get badgePoints500 => '500ポイント';

  @override
  String get leaderboardTitle => 'ランキング';

  @override
  String get leaderboardCourse => 'コース';

  @override
  String get leaderboardCohort => '同期グループ';

  @override
  String leaderboardRank(int rank, int total) {
    return '$total人中$rank位です';
  }

  @override
  String get leaderboardEmpty => 'ランキングにはまだ誰もいません';

  @override
  String get leaderboardPrivacy => '表示されるのは名前とイニシャルのみです。';

  @override
  String get leaderboardYou => 'あなた';

  @override
  String get myNotes => 'マイノート';

  @override
  String get notesTitle => 'ノート';

  @override
  String get notesPrivate => 'ノートはあなただけが見られます。';

  @override
  String get noNotes => 'ノートはまだありません';

  @override
  String get noteHint => '自分用のメモを書く';

  @override
  String get addNote => 'ノートを追加';

  @override
  String noteAt(String time) {
    return '$timeの位置';
  }

  @override
  String get editNote => 'ノートを編集';

  @override
  String get deleteNote => 'ノートを削除';

  @override
  String get bookmarkLesson => 'ブックマーク';

  @override
  String get removeBookmark => 'ブックマークを外す';

  @override
  String get bookmarksTitle => 'ブックマーク';

  @override
  String get lessonDiscussion => 'ディスカッション';

  @override
  String discussionCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '質問$count件',
      zero: '質問はまだありません',
    );
    return '$_temp0';
  }

  @override
  String get askAboutLesson => 'このレッスンについて質問';

  @override
  String get pinnedLabel => '固定表示';

  @override
  String get pinQuestion => '固定する';

  @override
  String get unpinQuestion => '固定を解除';

  @override
  String get deleteQuestion => '質問を削除';

  @override
  String get deleteAnswer => '回答を削除';

  @override
  String get deleteConfirm => '削除しますか？この操作は元に戻せません。';

  @override
  String get examLabel => '試験';

  @override
  String examOpensAt(String time) {
    return '開始：$time';
  }

  @override
  String examClosesAt(String time) {
    return '締切：$time';
  }

  @override
  String get examNotOpen => 'この試験はまだ始まっていません';

  @override
  String get examClosed => 'この試験は終了しました';

  @override
  String get examResume => '試験に戻る';

  @override
  String examResultsAt(String time) {
    return '結果は$timeに表示されます';
  }

  @override
  String get examTimeUp => '制限時間を過ぎたため、回答は受け付けられませんでした。';

  @override
  String get examTimedHint => 'アプリを離れても時間は進みます。';

  @override
  String get rubricTitle => '評価基準';

  @override
  String rubricPoints(int points, int max) {
    return '$max点中$points点';
  }

  @override
  String rubricLevelPoints(String level, int points) {
    return '$level · $points';
  }

  @override
  String get rubricChooseAll => '各項目のレベルを選択してください';

  @override
  String rubricTotal(int score, int max) {
    return '得点：$max点中$score点';
  }

  @override
  String tryOf(int attempt, int total) {
    return '$total回中$attempt回目';
  }

  @override
  String triesLeft(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'あと$count回再提出できます。',
    );
    return '$_temp0';
  }

  @override
  String get handInAgain => '再提出';

  @override
  String get tabParent => '保護者';

  @override
  String get parentNotParentTitle => '本校の保護者専用';

  @override
  String get parentNotParentMessage =>
      '学校はこの番号を保護者として登録していません。お子様との紐付けを学校にご依頼ください。';

  @override
  String get parentChildrenTitle => 'お子様の情報は「保護者」タブにあります';

  @override
  String get parentChildrenMessage =>
      'お子様ごとの1日の様子、署名が必要な同意書、欠席理由の提出、お迎えの人の登録ができます。';

  @override
  String get parentOpen => '「保護者」タブを開く';

  @override
  String parentDayOff(String title) {
    return '今日は休校：$title';
  }

  @override
  String parentPicksUpToday(String name) {
    return '今日のお迎え：$name';
  }

  @override
  String get parentAtTheGate => '校門で';

  @override
  String parentHomeworkDue(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '提出予定の宿題$count件',
      zero: '提出予定の宿題はありません',
    );
    return '$_temp0';
  }

  @override
  String get parentLatestGrades => '最近の成績';

  @override
  String parentBehaviourPoints(int points) {
    return '$pointsポイント';
  }

  @override
  String get parentLibraryBooks => '図書室の本';

  @override
  String parentBookDue(String date) {
    return '返却期限 $date';
  }

  @override
  String parentBookOverdue(String date) {
    return '$dateから返却期限超過';
  }

  @override
  String get parentBusOnTheWay => 'バスがこちらに向かっています';

  @override
  String get parentComing => '今後の予定';

  @override
  String parentEverything(String name) {
    return '$nameさんのすべての情報';
  }

  @override
  String get parentSlips => '同意書';

  @override
  String parentSlipsWaiting(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '要署名$count件',
      zero: '署名するものはありません',
    );
    return '$_temp0';
  }

  @override
  String get parentExcuses => '欠席理由の届け出';

  @override
  String get parentExcusesSubtitle => '1日または数日分を理由と一緒に';

  @override
  String get parentPickup => 'お迎えの人';

  @override
  String parentPickupPeople(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count人',
      zero: 'まだ登録がありません',
    );
    return '$_temp0';
  }

  @override
  String parentReportsCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count件共有済み',
      zero: '共有はまだありません',
    );
    return '$_temp0';
  }

  @override
  String slipDue(String date) {
    return '回答期限：$date';
  }

  @override
  String get slipClosed => '受付終了';

  @override
  String slipFee(String note) {
    return '費用：$note';
  }

  @override
  String get slipYes => 'はい、同意します';

  @override
  String get slipNo => 'いいえ';

  @override
  String slipSignedYes(String name) {
    return '$nameさんが同意に署名';
  }

  @override
  String slipSignedNo(String name) {
    return '$nameさんが不同意に署名';
  }

  @override
  String get slipNotAnswered => '未回答';

  @override
  String slipAgree(String child, String title) {
    return '$childさんは参加できます：$title';
  }

  @override
  String slipDecline(String child, String title) {
    return '$childさんは参加しません：$title';
  }

  @override
  String get slipYourName => 'お名前';

  @override
  String get slipSign => '署名する';

  @override
  String get slipSigned => '署名しました。学校が回答を確認できます。';

  @override
  String get slipsNone => '同意書はありません。';

  @override
  String get slipNameNeeded => 'お名前で署名してください。';

  @override
  String get excuseNew => '欠席理由を届け出る';

  @override
  String get excuseFirstDay => '開始日';

  @override
  String get excuseLastDay => '終了日';

  @override
  String get excuseReason => '理由';

  @override
  String get excuseAddPhoto => '連絡メモの写真';

  @override
  String get excuseAddFile => 'PDF';

  @override
  String get excuseSend => '学校に送信';

  @override
  String get excuseSent => '送信しました。学校の返答はアプリに届きます。';

  @override
  String get excuseReasonNeeded => '理由を入力してください。';

  @override
  String get excusePending => '待機中';

  @override
  String get excuseAccepted => '承認済み';

  @override
  String get excuseDeclined => '受付不可';

  @override
  String get excuseWithdrawn => '取り下げ済み';

  @override
  String get excuseWithdraw => '取り下げる';

  @override
  String get excusesNone => '届け出はありません。';

  @override
  String excuseSchoolNote(String note) {
    return '学校から：$note';
  }

  @override
  String pickupIntro(String name) {
    return '$nameさんを学校に迎えに来られる人です。学校は校門でこのリストを確認します。';
  }

  @override
  String get pickupNone => 'まだ誰も登録されていません。';

  @override
  String get pickupAdd => '人を追加';

  @override
  String get pickupName => '名前';

  @override
  String get pickupRelation => '続柄';

  @override
  String get pickupPhone => '電話番号';

  @override
  String get pickupPhoto => '写真を追加';

  @override
  String get pickupRemove => '削除';

  @override
  String get pickupSaved => '保存しました。学校がリストを確認できます。';

  @override
  String get pickupNameNeeded => 'その方の名前を入力してください。';

  @override
  String get pickupOneDay => '1日だけ';

  @override
  String get pickupOneDayIntro =>
      '特定の日に別の人がお迎えに来る場合は、学校にお知らせください。学校はその日の一覧で確認します。';

  @override
  String get pickupDay => '日';

  @override
  String get pickupNote => '学校へのメモ';

  @override
  String get pickupTell => '学校に知らせる';

  @override
  String get pickupTold => '学校はその日の一覧で確認します。';

  @override
  String pickupNoteLine(String date, String name) {
    return '$date: $name';
  }

  @override
  String get pickupTakeBack => '取り消す';

  @override
  String get staffPayslips => '給与明細';

  @override
  String get payslipsNone => '給与明細はまだありません。学校が確定すると、ここに表示されます。';

  @override
  String get payslipsByHand => '学校は給与を手動で記録します。現金か銀行振込で支払い、ここに記録します。';

  @override
  String get payslipUnpaid => '未払い';

  @override
  String get payslipPartPaid => '一部支払い済み';

  @override
  String get payslipPaid => '支払い済み';

  @override
  String payslipNetLine(String amount) {
    return '差引支給額 $amount';
  }

  @override
  String get payslipBase => '基本給';

  @override
  String get payslipBonus => '賞与';

  @override
  String get payslipDeduction => '控除';

  @override
  String payslipAbsences(int count) {
    return '欠勤（$count）';
  }

  @override
  String payslipLateness(int count) {
    return '遅刻（$count）';
  }

  @override
  String get payslipAdvance => '前払い分の回収';

  @override
  String get payslipGross => '総支給額';

  @override
  String get payslipDeductions => '控除額';

  @override
  String get payslipNet => '差引支給額';

  @override
  String get payslipPaidSoFar => '有料';

  @override
  String get payslipLeft => '未払い残額';

  @override
  String get payslipPayments => '支払い';

  @override
  String payslipCash(String date) {
    return '現金（$date）';
  }

  @override
  String payslipBank(String date) {
    return '銀行振込（$date）';
  }

  @override
  String payslipDays(
    int working,
    int present,
    int absent,
    int late,
    int leave,
  ) {
    return '勤務日数$working · 出勤$present · 欠勤$absent · 遅刻$late · 休暇$leave';
  }

  @override
  String get payslipViewPdf => 'PDFを見る';

  @override
  String get payslipDownloadPdf => 'PDFをダウンロード';

  @override
  String get payslipAdvances => '前払い';

  @override
  String payslipAdvanceLine(
    String amount,
    String date,
    String instalment,
    String left,
  ) {
    return '$dateに$amountを支給 · 毎月$instalment · 残り$left';
  }

  @override
  String get uniRegister => '学期の履修登録';

  @override
  String get uniTimetable => 'マイ時間割';

  @override
  String get uniResults => '成績';

  @override
  String get uniTranscript => '成績証明書';

  @override
  String get uniStudyPlan => '履修計画';

  @override
  String get uniGpa => 'GPA';

  @override
  String uniCreditsOf(String earned, String required) {
    return '$required単位中$earned単位';
  }

  @override
  String uniCredits(String credits) {
    return '$credits単位';
  }

  @override
  String uniAdvisor(String name) {
    return '指導教員：$name';
  }

  @override
  String get uniNoProgram => '専攻はまだありません。大学が登録します。';

  @override
  String get uniStatusDraft => '未送信';

  @override
  String get uniStatusSubmitted => '指導教員が確認中';

  @override
  String get uniStatusApproved => '承認済み';

  @override
  String get uniStatusReturned => '差し戻し';

  @override
  String uniPhaseBefore(String date) {
    return '履修登録は$dateに始まります';
  }

  @override
  String uniPhaseOpen(String date) {
    return '履修登録は$dateまで受け付けています';
  }

  @override
  String uniPhaseDrop(String date) {
    return '履修の取り消しは$dateまで可能です';
  }

  @override
  String get uniPhaseClosed => 'この学期の履修登録は終了しました';

  @override
  String uniCreditsRange(String taken, String min, String max) {
    return '$taken単位 · 1学期$min～$max単位';
  }

  @override
  String get uniMySections => '履修中のクラス';

  @override
  String get uniOffered => '開講クラス';

  @override
  String get uniAdd => '追加';

  @override
  String get uniJoinWaitlist => 'キャンセル待ちに登録';

  @override
  String get uniDrop => '履修取消';

  @override
  String uniDropConfirm(String course) {
    return '$courseの履修を取り消しますか？';
  }

  @override
  String uniSeatsLeft(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '残り$count席',
      zero: '満席',
    );
    return '$_temp0';
  }

  @override
  String get uniEnrolPending => '承認待ち';

  @override
  String get uniEnrolEnrolled => '受講中';

  @override
  String get uniEnrolWaitlisted => 'キャンセル待ち';

  @override
  String get uniSubmit => '指導教員に送信';

  @override
  String get uniSubmitted => '指導教員に送信しました。';

  @override
  String uniAdvisorNote(String note) {
    return '指導教員から：$note';
  }

  @override
  String get uniReadOnly => '履修登録を変更できるのは学生本人のみです。';

  @override
  String get uniNoSections => 'この学期のクラスはまだありません。';

  @override
  String get uniNoLectures => '今学期の講義はありません。';

  @override
  String get uniNoLecturesToday => '今日の講義はありません。';

  @override
  String uniTermGpa(String gpa) {
    return '学期GPA $gpa';
  }

  @override
  String get uniCumulative => '累積GPA';

  @override
  String get uniNoResults => '成績はまだありません。';

  @override
  String get uniOpenPdf => 'PDFを開く';

  @override
  String get uniPlanDone => '修得済み';

  @override
  String get uniPlanInProgress => '受講中';

  @override
  String get uniPlanLeft => '残り';

  @override
  String uniPlanCredits(
    String done,
    String inProgress,
    String left,
    String required,
  ) {
    return '$required単位中：修得$done · 履修中$inProgress · 残り$left';
  }

  @override
  String uniYear(int year) {
    return '$year年次';
  }

  @override
  String get uniElective => '選択科目';

  @override
  String uniStudents(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '受講者$count人',
    );
    return '$_temp0';
  }

  @override
  String get uniAdvisees => '担当学生';

  @override
  String uniAdviseesWaiting(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '履修登録$count件が承認待ちです',
      zero: '対応待ちはありません',
    );
    return '$_temp0';
  }

  @override
  String get uniNoTeaching => '今学期の担当クラスはありません。大学が担当講師として登録します。';

  @override
  String get uniPublished => '成績公開済み';

  @override
  String get uniPublish => '成績を公開';

  @override
  String get uniPublishConfirm => '学生と保護者が成績を確認でき、通知が届きます。';

  @override
  String get uniSaveGrades => '成績を保存';

  @override
  String get uniGradesSaved => '成績を保存しました。';

  @override
  String get uniResultsPublished => '公開しました。学生に通知しました。';

  @override
  String get uniMark => '点数（%）';

  @override
  String get uniGrade => '評定';

  @override
  String get uniNoGrade => '評定なし';

  @override
  String get uniApprove => '承認';

  @override
  String get uniSendBack => '差し戻す';

  @override
  String get uniNoteHint => '学生へのメモ（任意）';

  @override
  String get uniApproved => '承認しました。学生に通知しました。';

  @override
  String get uniSentBack => '差し戻しました。学生に通知しました。';

  @override
  String get uniNoAdvisees => '今学期の指導対象の学生はいません。';

  @override
  String get uniAttendanceSaved => '出欠を保存しました。';

  @override
  String get hubSignInIntro => '配達先の会社が登録した携帯電話番号かメールアドレスでログインしてください。';

  @override
  String get hubCompaniesTitle => '登録先の会社';

  @override
  String get hubCompaniesIntro => '今配達する会社を選んでください。';

  @override
  String get hubNoCompaniesTitle => '会社はまだありません';

  @override
  String get hubNoCompaniesMessage =>
      'Yallapp Courierで、あなたの番号やメールアドレスを配達員として登録した会社はまだありません。配達先の会社に登録を依頼してから、もう一度確認してください。';

  @override
  String get hubCheckAgain => 'もう一度確認';

  @override
  String hubJobsWaiting(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '待機中の依頼$count件',
      zero: '待機中の依頼はありません',
    );
    return '$_temp0';
  }

  @override
  String get hubOffDuty => '勤務外';

  @override
  String get hubPaused => '会社により停止中';

  @override
  String hubPausedMessage(String company) {
    return '$companyがあなたの配達員登録を停止しています。再開は会社にご依頼ください。';
  }

  @override
  String hubCompanyGone(String company) {
    return '$companyは登録先の会社ではなくなりました。';
  }

  @override
  String hubSessionEnded(String company) {
    return '$companyのセッションが終了しました。一覧から開き直してください。';
  }

  @override
  String get hubCompanyGroup => '会社';

  @override
  String get hubSwitchCompany => '会社を切り替える';

  @override
  String get hubSignOutMessage => 'この端末で、Yallapp Courierとすべての会社からログアウトします。';

  @override
  String hubOpening(String company) {
    return '$companyを開いています…';
  }

  @override
  String get hubDeleteAccount => 'Yallapp Courierアカウントを削除';

  @override
  String get hubDeleteAccountTitle => 'Yallapp Courierアカウントを削除しますか？';

  @override
  String get hubDeleteAccountMessage =>
      'すべての端末でログアウトされ、すべての会社のセッションが終了します。配達の記録は各会社に残ります。削除は各会社にご依頼ください。';

  @override
  String get marketDeliverTo => 'お届け先';

  @override
  String get marketSearchHint => 'レストラン、料理、食料品';

  @override
  String marketEta(int min, int max) {
    return '$min～$max分';
  }

  @override
  String get marketFreeDelivery => '配送料無料';

  @override
  String marketDeliveryFee(String fee) {
    return '配送料$fee';
  }

  @override
  String get marketOutsideArea => '配達エリア外';

  @override
  String get marketOutsideAreaBanner => 'このお店はお客様の住所には配達していません。';

  @override
  String get marketOutsideAreaMessage =>
      'このお店はお客様の住所には配達していません。別の住所を選ぶか、対応している場合は店頭受け取りをご利用ください。';

  @override
  String marketMinOrder(String amount) {
    return '最低$amount';
  }

  @override
  String get marketClub => 'Club';

  @override
  String get marketClubFree => 'Clubなら無料';

  @override
  String get marketJoinClub => '入会する';

  @override
  String get marketClubMember => '会員です';

  @override
  String get marketBusy => '混雑中';

  @override
  String marketClosedOpens(String time) {
    return '準備中 · $timeに開店';
  }

  @override
  String get marketClosed => '営業時間外';

  @override
  String get marketOwnDelivery => 'お店が配達';

  @override
  String get marketLiveTracking => 'リアルタイム追跡';

  @override
  String get marketSeeAll => 'すべて見る';

  @override
  String get marketOrderAgain => 'もう一度注文';

  @override
  String marketCode(String code) {
    return 'コード $code';
  }

  @override
  String get marketAdd => '追加';

  @override
  String get marketPerKg => '／kg';

  @override
  String get marketSoldOut => '売り切れ';

  @override
  String marketKm(String km) {
    return '$km km';
  }

  @override
  String marketSearchVendor(String name) {
    return '$name内を検索';
  }

  @override
  String get marketViewBasket => 'カゴを見る';

  @override
  String marketBasketItems(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count点',
    );
    return '$_temp0';
  }

  @override
  String get marketSupportNote => 'ご注文についてのご質問は、サポートチームがアプリ内でいつでもお答えします。';

  @override
  String get marketChoices => 'オプション';

  @override
  String marketRatingsCount(String count) {
    return '($count)';
  }

  @override
  String get marketAisles => '売り場';

  @override
  String get marketMenu => 'メニュー';

  @override
  String get marketReviews => 'レビュー';

  @override
  String get marketInfo => '情報';

  @override
  String marketHours(String hours) {
    String _temp0 = intl.Intl.selectLogic(hours, {
      'allDay': '24時間営業',
      'other': '営業時間 $hours',
    });
    return '$_temp0';
  }

  @override
  String get marketNew => '新着';

  @override
  String get marketChooseAddress => '住所を選択';

  @override
  String get marketPerGram => '／g';

  @override
  String get marketPerLitre => '／L';

  @override
  String get marketKindRestaurant => 'フード';

  @override
  String get marketKindGrocery => '食料品';

  @override
  String get marketKindShop => 'ショップ';

  @override
  String marketPlaces(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count店',
    );
    return '$_temp0';
  }

  @override
  String get marketNewBasketTitle => '新しいカゴを作りますか？';

  @override
  String marketNewBasketMessage(String vendor) {
    return 'カゴには$vendorの商品が入っています。ご注文は1店舗ごとのため、これらは削除されます。';
  }

  @override
  String get marketNewBasketConfirm => '新しいカゴ';

  @override
  String get marketCheckoutTitle => 'あなたのカゴ';

  @override
  String get marketEmptyBasketTitle => 'カゴは空です';

  @override
  String get marketEmptyBasketMessage => 'レストランやショップの料理・商品を追加してください。';

  @override
  String get marketBrowse => '探す';

  @override
  String get marketDelivery => '配達';

  @override
  String get marketPickup => '店頭受け取り';

  @override
  String get marketDeliverHere => 'お届け先';

  @override
  String get marketUseMyLocation => '現在地を使う';

  @override
  String get marketAddressDetails => '建物名・階数・部屋番号・目印';

  @override
  String get marketNeedAddress => '先にお届け先を選んでください。';

  @override
  String get marketWhen => '日時';

  @override
  String get marketNow => 'できるだけ早く';

  @override
  String get marketLater => '日時指定';

  @override
  String marketScheduledFor(String time) {
    return '$time指定';
  }

  @override
  String get marketCoupon => 'クーポンコード';

  @override
  String get marketApply => '適用';

  @override
  String get marketUseWallet => 'ウォレット残高を使う';

  @override
  String get marketPayWith => '支払い方法';

  @override
  String get marketPayCash => '代金引換';

  @override
  String get marketPayCashPickup => '受け取り時に現金払い';

  @override
  String get marketPayCard => 'カード';

  @override
  String get marketPayApplePay => 'Apple Pay';

  @override
  String get marketPayGooglePay => 'Google Pay';

  @override
  String get marketPayWallet => 'ウォレット';

  @override
  String get marketNotes => 'レストラン・ショップへのメモ';

  @override
  String get marketIfMissing => '在庫切れの場合';

  @override
  String get marketIfMissingSimilar => '似た商品に替える';

  @override
  String get marketIfMissingRemove => '削除する';

  @override
  String marketPlaceOrder(String total) {
    return '注文する · $total';
  }

  @override
  String get marketPricing => '合計を計算中…';

  @override
  String get marketOrderSent => 'ご注文を送信しました。';

  @override
  String get marketOrderPaid => 'お支払いが完了し、ご注文はお店に届きます。';

  @override
  String marketOrderTitle(String reference) {
    return '注文 $reference';
  }

  @override
  String get marketStatusAwaitingPayment => 'お支払い待ち';

  @override
  String get marketStatusScheduled => '日時指定';

  @override
  String get marketStatusPlaced => 'お店に送信済み';

  @override
  String get marketStatusAccepted => '調理中';

  @override
  String get marketStatusPicking => '商品を準備中';

  @override
  String get marketStatusReady => '準備完了';

  @override
  String get marketStatusOnTheWay => '配送中';

  @override
  String get marketStatusDelivered => '配達完了';

  @override
  String get marketStatusPickedUp => '受け取り済み';

  @override
  String get marketStatusRejected => '受付不可';

  @override
  String get marketStatusCancelled => 'キャンセル済み';

  @override
  String marketPickupCode(String code) {
    return '受け取りコード：$code';
  }

  @override
  String get marketCancelOrder => '注文をキャンセル';

  @override
  String get marketPayAgain => '今すぐ支払う';

  @override
  String get marketMyOrders => '注文履歴';

  @override
  String get marketNoOrders => '注文はまだありません';

  @override
  String marketTrackingCourier(String name) {
    return '$nameさんがご注文をお届けします';
  }

  @override
  String marketTrackingUpdated(String time) {
    return '$timeに更新';
  }

  @override
  String get marketVendorDelivers => 'この注文はお店が自ら配達します。各段階はここで確認できます。';

  @override
  String marketArrivesAt(String time) {
    return '$time頃到着予定';
  }

  @override
  String marketReadyAt(String time) {
    return '$time頃に準備完了予定';
  }

  @override
  String get marketReportProblem => '問題を報告';

  @override
  String get marketViewComplaint => 'お申し出内容';

  @override
  String get marketComplaintWindow =>
      '問題の報告は、ご注文の到着から48時間以内に行えます。サポートチームがアプリ内でお答えします。';

  @override
  String marketComplaintTitle(String reference) {
    return 'お申し出 $reference';
  }

  @override
  String get marketWhatHappened => '何がありましたか？';

  @override
  String get marketReasonLate => '到着が遅れた';

  @override
  String get marketReasonMissingItems => '商品が足りなかった';

  @override
  String get marketReasonWrongItems => '商品が違っていた';

  @override
  String get marketReasonQuality => '品質に問題があった';

  @override
  String get marketReasonDamaged => '破損した状態で届いた';

  @override
  String get marketReasonNotDelivered => '届かなかった';

  @override
  String get marketReasonChargedWrong => '請求金額が間違っている';

  @override
  String get marketReasonCourier => '配達員について';

  @override
  String get marketReasonOther => 'その他';

  @override
  String get marketWhichItems => 'どの商品ですか？';

  @override
  String get marketTellUs => '状況を教えてください';

  @override
  String get marketTellUsMore => '少しでもいいので内容を入力してください。';

  @override
  String marketComplaintPhotos(int count) {
    return '写真（5枚中$count枚）';
  }

  @override
  String get marketAddPhoto => '写真を追加';

  @override
  String get marketPhotoType => '8 MBまでのJPEG、PNG、WebPの写真を選んでください。';

  @override
  String get marketSendComplaint => 'サポートに送信';

  @override
  String get marketComplaintSent => '送信しました。サポートチームがここでお答えします。';

  @override
  String get marketComplaintOpen => '送信済み';

  @override
  String get marketComplaintInReview => '確認中';

  @override
  String get marketComplaintWaiting => '返信をお待ちしています';

  @override
  String get marketComplaintResolved => '解決済み';

  @override
  String get marketComplaintRejected => '返金なしで終了';

  @override
  String marketDecisionRefund(String amount) {
    return '$amountを返金済み';
  }

  @override
  String marketDecisionPartial(String amount) {
    return '一部返金：$amount';
  }

  @override
  String marketDecisionCompensation(String amount) {
    return '補償：$amount';
  }

  @override
  String get marketDecisionNone => '返金なし';

  @override
  String get marketDecisionToPayment => 'お支払い方法に返金';

  @override
  String get marketDecisionToWallet => 'ウォレットに追加';

  @override
  String marketDecisionToCoupon(String code) {
    return 'クーポンで付与：$code';
  }

  @override
  String get marketWriteToSupport => 'サポートに連絡';

  @override
  String get marketSupport => 'サポート';

  @override
  String get marketYou => 'あなた';

  @override
  String get marketComplaintClosed => 'このお申し出は終了しました。';

  @override
  String get marketWallet => 'ウォレット';

  @override
  String get marketWalletBalance => '残高';

  @override
  String get marketWalletNote => '次回以降のご注文に使えます。現金での引き出しはできません。';

  @override
  String get marketWalletEmpty => '返金やサポートからのクレジットはここに表示されます。';

  @override
  String marketClubJoinWith(String price) {
    return '入会する · $price';
  }

  @override
  String get marketClubPerMonth => '月額';

  @override
  String get marketClubPerYear => '年額';

  @override
  String marketClubActiveUntil(String date) {
    return '$dateまで会員';
  }

  @override
  String marketClubSaved(String amount) {
    return 'これまでのお得額：$amount';
  }

  @override
  String get marketClubWaiting => 'お支払い待ちです。確認できると会員登録が始まります。';

  @override
  String get marketClubPayAgain => 'お支払いできませんでした。もう一度お試しください。';

  @override
  String get marketClubNoRenew => '期間ごとのお支払いで、自動更新はありません。';

  @override
  String get marketClubJoined => 'クラブへようこそ。';

  @override
  String get marketClubNone => 'このアプリにはまだクラブがありません。';

  @override
  String get tabSearch => '検索';

  @override
  String get tabOrders => '注文';

  @override
  String get tabClub => 'Club';

  @override
  String get marketSearchStart => 'レストランや料理、お店の商品を検索できます。';

  @override
  String get marketSearchTry => 'まずはこちら';

  @override
  String get marketSearchPlaces => 'お店';

  @override
  String get marketSearchItems => '料理と商品';

  @override
  String marketSearchNone(String query) {
    return '「$query」に一致する結果はありません。';
  }

  @override
  String get marketListEmptyTitle => 'お近くにはまだ何もありません';

  @override
  String get marketListEmptyMessage => '別の住所を試すか、ホームですべてをご覧ください。';

  @override
  String get tabVendor => '担当店舗';

  @override
  String get tabVendorStock => '在庫';

  @override
  String get notVendorTitle => '店舗スタッフ専用';

  @override
  String get notVendorMessage => 'アプリの運営者が登録した番号またはメールアドレスでログインしてください。';

  @override
  String get vendorLater => '日時指定';

  @override
  String get vendorPaused => '一時停止中：注文を受け付けていません';

  @override
  String get vendorPauseUntilBack => '受付を再開するまで';

  @override
  String get vendorPauseNote => '日時指定の注文は引き続き届きます。';

  @override
  String get vendorNoOrdersMessage => '新しい注文は音とともにここに表示されます。';

  @override
  String vendorItems(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count点',
    );
    return '$_temp0';
  }

  @override
  String get vendorItemsTitle => '商品';

  @override
  String vendorFor(String time) {
    return '$time指定';
  }

  @override
  String vendorCollect(String amount) {
    return '$amountを現金で受け取る';
  }

  @override
  String get vendorCustomerNotes => 'お客様からのメモ';

  @override
  String get vendorDeliverTo => 'お届け先';

  @override
  String get vendorNoContact => 'お客様に関することは、アプリのサポートにご連絡ください。';

  @override
  String get vendorRejectOutsideArea => '配達エリア外';

  @override
  String get vendorHandToDriver => '当社ドライバーに引き渡し済み';

  @override
  String get vendorMarkDelivered => '配達完了';

  @override
  String get vendorHandToCustomer => 'お客様が受け取り済み';

  @override
  String get vendorHandedOver => '注文が更新されました';

  @override
  String get vendorPickupCodeTitle => 'お客様のコード';

  @override
  String get vendorPickupCode => '4桁のコード';

  @override
  String get vendorStockSearch => '商品を検索';

  @override
  String get vendorOutOfStockOnly => '在庫切れのみ';

  @override
  String get vendorOutOfStock => '在庫切れ';

  @override
  String get vendorStockEmpty => '商品が見つかりません';

  @override
  String get vendorPickItems => '商品をピッキング';

  @override
  String get vendorPickAgain => 'ピッキングを変更';

  @override
  String get vendorPicked => '準備済み';

  @override
  String get vendorSubstituted => '代替済み';

  @override
  String get vendorMissing => '欠品';

  @override
  String get vendorPickedCount => '数量';

  @override
  String vendorPickedWeight(String unit) {
    return '重さ（$unit）';
  }

  @override
  String vendorWeightTolerance(int percent) {
    return '注文より最大$percent%多くまで';
  }

  @override
  String get vendorIfMissingSimilar => '在庫切れの場合：似た商品';

  @override
  String get vendorIfMissingChosen => '在庫切れの場合：お客様が選んだ商品';

  @override
  String get vendorIfMissingRemove => '在庫切れの場合：入れない';

  @override
  String get vendorBringChosen => 'お客様が選んだ商品をお持ちください。';

  @override
  String get vendorChooseSubstitute => '商品を選択';

  @override
  String get vendorChangeSubstitute => '変更';

  @override
  String get vendorPickSave => 'ピッキングを保存';

  @override
  String get vendorPickSaved => 'ピッキングを保存しました';

  @override
  String vendorPickNeedsAmount(String item) {
    return '$itemの準備した数量を入力してください。';
  }

  @override
  String vendorPickNeedsSubstitute(String item) {
    return '$itemの代わりにお持ちする商品を選んでください。';
  }

  @override
  String vendorLinePicked(String amount) {
    return '準備済み：$amount';
  }

  @override
  String vendorLineSubstituted(String item) {
    return '代替：$item';
  }

  @override
  String get vendorStatementsTitle => '明細書';

  @override
  String get vendorPreviousMonth => '前の月';

  @override
  String get vendorNextMonth => '翌月';

  @override
  String vendorStatementOrders(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '注文$count件',
    );
    return '$_temp0';
  }

  @override
  String get vendorStatementEarns => 'あなたの収入';

  @override
  String get vendorStatementCommission => 'アプリの手数料';

  @override
  String get vendorStatementDue => '受取予定額';

  @override
  String get vendorStatementYouOwe => 'アプリへのお支払い額';

  @override
  String get vendorStatementEmpty => '今月の配達完了の注文はありません';

  @override
  String get vendorStatementOrdersTitle => '注文';

  @override
  String vendorStatementDueEach(String amount) {
    return '受取額$amount';
  }

  @override
  String get vendorStatementAdjustments => '返金と補償';

  @override
  String vendorAdjustmentRefund(String reference) {
    return '$referenceの返金';
  }

  @override
  String vendorAdjustmentCompensation(String reference) {
    return '$referenceの補償';
  }

  @override
  String get vendorPaidByYou => 'あなたの負担';

  @override
  String get vendorPaidByApp => 'アプリの負担';

  @override
  String get vendorComplaintsTitle => 'お申し出';

  @override
  String get vendorComplaintsEmptyTitle => 'お申し出はありません';

  @override
  String get vendorComplaintsEmptyMessage => 'アプリのサポートから共有されたお申し出はここに表示されます。';

  @override
  String vendorComplaintOrder(String reference) {
    return '注文 $reference';
  }

  @override
  String get schoolInStaffAppTitle => 'お仕事はスタッフ用アプリで行います';

  @override
  String get schoolInStaffAppMessage =>
      '学校の先生と職員はスタッフ用アプリを使います。同じ番号でログインしてください。';

  @override
  String get staffAppOnlyMessage =>
      'このアプリは学校の先生と職員向けです。生徒と保護者は学校のメインアプリをご利用ください。';

  @override
  String get teacherAppOnly => 'アカデミーの講師専用';

  @override
  String get teacherAppOnlyMessage =>
      'このアプリはアカデミーの講師向けです。受講者はアカデミーのメインアプリで学習します。';

  @override
  String marketLateShort(int minutes) {
    return '約$minutes分遅れ';
  }

  @override
  String marketLateBanner(int minutes, String reason) {
    return '約$minutes分の遅れが出ています：$reason';
  }

  @override
  String get marketLateIncluded => '配達・受け取りの時間に反映されています。';

  @override
  String get marketLateDemand => '注文集中';

  @override
  String get marketLateCouriers => '配達員不足';

  @override
  String get marketLateWeather => '天候';

  @override
  String get vendorLate => '遅延中';

  @override
  String get vendorLateTitle => '遅れそうですか？';

  @override
  String get vendorLateText =>
      '注文の受付を続けながら、時間がかかることをお客様に伝えます。配達・受け取りの時間に追加分が反映されます。';

  @override
  String get vendorLateMinutes => '追加時間';

  @override
  String vendorLateExtra(int minutes) {
    return '+$minutes分';
  }

  @override
  String get vendorLateReason => '理由';

  @override
  String get vendorLateDemand => '注文集中';

  @override
  String get vendorLateCouriers => '配達員不足';

  @override
  String get vendorLateWeather => '天候';

  @override
  String get vendorLateOther => 'その他';

  @override
  String get vendorLateNote => 'お客様に表示するメッセージ';

  @override
  String get vendorLateFor => '期間';

  @override
  String vendorLateForMinutes(int minutes) {
    return '$minutes分';
  }

  @override
  String vendorLateForHours(int hours) {
    String _temp0 = intl.Intl.pluralLogic(
      hours,
      locale: localeName,
      other: '$hours時間',
    );
    return '$_temp0';
  }

  @override
  String get vendorLateUntilEnd => '自分で終了するまで';

  @override
  String get vendorLateSet => 'お客様に知らせる';

  @override
  String get vendorLateEnd => '遅延を終了';

  @override
  String vendorLateUntil(String time) {
    return '$timeまで';
  }

  @override
  String get vendorHoursTitle => '営業時間と休業日';

  @override
  String get vendorHoursNote =>
      '変更はすぐにアプリに反映されます。アプリの担当チームは変更内容を確認し、元に戻すことがあります。';

  @override
  String get vendorHoursWeek => '毎週';

  @override
  String get vendorHoursHint =>
      '1日2つまで時間帯を設定できます。時間のない日は休業です。閉店時刻が開店時刻より前の場合は翌日までになります。';

  @override
  String get vendorHoursClosed => '営業時間外';

  @override
  String get vendorHoursAdd => '時間帯を追加';

  @override
  String get vendorHoursRemove => '削除';

  @override
  String get vendorPrepTitle => '準備時間';

  @override
  String get vendorPrepHint => '注文の準備にかかる通常の時間です。お客様の配達・受け取り時間の起点になります。';

  @override
  String get vendorDaysOff => '休業日';

  @override
  String get vendorDaysOffHint => '祝日など終日休業する日です。お客様には休業中と次の営業開始が表示されます。';

  @override
  String get vendorDaysOffNone => '今後の休業日はありません。';

  @override
  String get vendorDaysOffAdd => '休業日を追加';

  @override
  String get vendorHoursSave => '保存';

  @override
  String get vendorHoursSaved => '保存しました。お客様にすぐ反映されます。';

  @override
  String get signInWithUsername => 'ユーザー名';

  @override
  String get username => 'ユーザー名';

  @override
  String get usernameHint => '3～30文字の英字・数字・ドット・アンダースコアで、英字で始めてください。';

  @override
  String get enterUsername => '3～30文字の英字・数字・ドット・アンダースコアで、英字で始まるユーザー名を設定してください。';

  @override
  String get signInIntroPasswordStudio => 'パスワードでログインしてください。';

  @override
  String get forgotPasswordTitle => 'パスワードをお忘れですか？';

  @override
  String get forgotPasswordIntro =>
      'アカウントに登録したメールアドレスか電話番号を入力してください。新しいパスワードを設定するためのコードをお送りします。';

  @override
  String get newPasswordTitle => '新しいパスワードを設定';

  @override
  String get newPassword => '新しいパスワード';

  @override
  String get confirmPassword => 'パスワードを再入力';

  @override
  String get passwordsDontMatch => 'パスワードが一致しません。';

  @override
  String get saveAndSignIn => '保存してログイン';

  @override
  String get signInWithCodeInstead => 'コードでログイン';

  @override
  String get signInWithPasswordInstead => 'パスワードでログイン';

  @override
  String get createAnAccount => 'アカウントを作成';

  @override
  String get newHereQuestion => '初めての方';

  @override
  String get createAccountIntroCode =>
      '電話番号またはメールアドレス確認用のコードをお送りします。その後、パスワードを設定してください。';

  @override
  String get changePassword => 'パスワードを変更';

  @override
  String get currentPassword => '現在のパスワード';

  @override
  String get enterCurrentPassword => '現在のパスワードを入力してください。';

  @override
  String get passwordChanged => 'パスワードを変更しました。他の端末はログアウトされました。';

  @override
  String get showPassword => 'パスワードを表示';

  @override
  String get hidePassword => 'パスワードを非表示';

  @override
  String newPasswordIntro(int min) {
    return '$min文字以上で入力してください。他の端末はログアウトされます。';
  }

  @override
  String passwordTooShort(int min) {
    return '$min文字以上';
  }

  @override
  String get accountMemberCard => '会員証';

  @override
  String accountPointsWorth(String value) {
    return '$value相当';
  }

  @override
  String accountPointsToUse(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'あと$countポイントで利用できます',
    );
    return '$_temp0';
  }

  @override
  String studioGreetingMorning(String name) {
    return 'おはよう、$nameさん';
  }

  @override
  String studioGreetingEvening(String name) {
    return 'こんばんは、$nameさん';
  }

  @override
  String get studioGreetingMorningAlone => 'おはようございます';

  @override
  String get studioGreetingEveningAlone => 'こんばんは';

  @override
  String learningLessonOf(int current, int total) {
    return '受講中 · レッスン$current／$total';
  }

  @override
  String learningMinutesLeft(int minutes) {
    return '残り$minutes分';
  }

  @override
  String get learningStreakTitle => '連続学習記録';

  @override
  String learningStreakDays(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '日',
    );
    return '$_temp0';
  }

  @override
  String get learningLiveTitle => 'ライブ授業';

  @override
  String learningLiveNow(String time) {
    return '今 · $time';
  }

  @override
  String learningLiveInMinutes(int minutes, String time) {
    return '$minutes分後 · $time';
  }

  @override
  String learningLiveInHours(int hours, String time) {
    return '$hours時間後 · $time';
  }

  @override
  String learningLiveOn(String day, String time) {
    return '$day · $time';
  }

  @override
  String get learningWeekTitle => '今週';

  @override
  String learningWeekUp(int percent) {
    return '先週より+$percent%';
  }

  @override
  String learningWeekDown(int percent) {
    return '先週より−$percent%';
  }

  @override
  String learningHoursMinutes(int hours, int minutes) {
    return '$hours時間$minutes分';
  }

  @override
  String learningMinutesOnly(int minutes) {
    return '$minutes分';
  }

  @override
  String learningLessonShort(int current, int total) {
    return 'レッスン $current／$total';
  }

  @override
  String learningLiveAt(String time) {
    return '$timeからライブ';
  }

  @override
  String get learningLiveNowShort => 'ライブ配信中';

  @override
  String get learningStreakShort => '連続記録';

  @override
  String itemRating(String rating) {
    return '5点中$rating点';
  }

  @override
  String get exploreSearchHint => 'コース・スキル・講師';

  @override
  String get freeCourses => '無料';

  @override
  String get courseBadgeNew => '新着';

  @override
  String get courseBadgeBestseller => 'ベストセラー';

  @override
  String get certifiedCertificate => '認定修了証';

  @override
  String get aboutCourse => 'コースについて';

  @override
  String get courseQuestions => '質問';

  @override
  String saveShare(int percent) {
    return '$percent%お得';
  }

  @override
  String get joinNow => '今すぐ参加';

  @override
  String lessonsDoneOf(int done, int total) {
    return '$done／$total';
  }

  @override
  String certificatesCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '修了証$count件',
    );
    return '$_temp0';
  }

  @override
  String get certificatesReady => 'ダウンロード可能';

  @override
  String get myCoursesLearning => '受講中';

  @override
  String get myCoursesFinished => '修了';

  @override
  String get myCoursesSaved => '保存済み';

  @override
  String statCourses(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'コース',
    );
    return '$_temp0';
  }

  @override
  String statCertificates(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '修了証',
    );
    return '$_temp0';
  }

  @override
  String statHours(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '時間',
    );
    return '$_temp0';
  }

  @override
  String get darkModeSwitch => 'ダークモード';

  @override
  String get lessonFiles => 'ファイル';

  @override
  String get lessonOverview => '概要';

  @override
  String get upNext => '次へ';

  @override
  String get quizOpensAfter => 'このレッスンの後に開放';

  @override
  String get signInPhoneTitle => '電話番号でログイン';

  @override
  String get signInEmailTitle => 'メールでログイン';

  @override
  String get signInCodeNote => 'ログイン用のコードをお送りします。パスワードは不要です。';

  @override
  String get newAccountShort => '新規アカウント';

  @override
  String get signInCodeShort => 'コード';

  @override
  String get emailShort => 'メール';

  @override
  String get verificationCodeTitle => '認証コード';

  @override
  String codeSentDigits(int count, String number) {
    return '$numberに$count桁のコードを送信しました';
  }

  @override
  String get didntGetCode => '届きませんか？';

  @override
  String get resendCode => '再送信';

  @override
  String get confirmAndSignIn => '確認してログイン';

  @override
  String get courseCartTitle => 'カート';

  @override
  String courseCartCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$countコース',
    );
    return '$_temp0';
  }

  @override
  String get courseCartEmpty => '選んだコースはここに表示されます。';

  @override
  String get subtotalShort => '小計';

  @override
  String payAmountSecurely(String amount) {
    return '$amountを安全に支払う';
  }

  @override
  String get cardAtCheckout => 'カード情報は安全な支払い画面で入力します';

  @override
  String get chooseCard => 'カードを選択';

  @override
  String get anotherCard => '支払い画面で別のカードを使う';

  @override
  String get webPageMediaRefused => 'このページで使えるよう、端末の設定でカメラとマイクを許可してください。';

  @override
  String get launchWelcome => 'ようこそ';

  @override
  String liveOrderPlaced(String place) {
    return 'ご注文は$placeに届いています';
  }

  @override
  String liveOrderCooking(String place, String dish) {
    return '$placeが$dishを調理中です';
  }

  @override
  String liveOrderReady(String dish) {
    return '$dishは配達員の受け取り待ちです';
  }

  @override
  String liveOrderOnTheWay(String dish) {
    return '$dishをお届け中です';
  }

  @override
  String liveOrderPicking(String place) {
    return '$placeがご注文を準備中です';
  }

  @override
  String liveMarketReady(String place) {
    return '$placeのご注文の準備ができました';
  }

  @override
  String liveMarketOnTheWay(String place) {
    return '$placeのご注文をお届け中です';
  }

  @override
  String get liveOrderMin => '分';

  @override
  String marketMinutes(String min) {
    return '$min分';
  }

  @override
  String studioTrackWaiting(String reference) {
    return '$referenceは配達員を手配中です';
  }

  @override
  String studioTrackAssigned(String reference) {
    return '$referenceの配達員が決まりました';
  }

  @override
  String studioTrackPickedUp(String reference) {
    return '$referenceを集荷しました';
  }

  @override
  String studioTrackOnTheWay(String reference) {
    return '$referenceは配送中です';
  }

  @override
  String studioTrackBringing(String courier, String place) {
    return '$courierさんが$placeへ配達中です';
  }

  @override
  String studioTrackTo(String place) {
    return '$placeへ';
  }

  @override
  String get studioTrackButton => '追跡';

  @override
  String studioRideArriving(int minutes) {
    return 'あと$minutes分で到着';
  }

  @override
  String get studioRideComing => 'ドライバーが向かっています';

  @override
  String get studioRideHere => 'ドライバーが到着しました';

  @override
  String studioRideOnBoard(String place) {
    return '$placeへ向かっています';
  }

  @override
  String get studioRideSearching => 'ドライバーを探しています';

  @override
  String studioRideCall(String name) {
    return '$nameに電話';
  }

  @override
  String studioSchoolMorning(String name) {
    return 'おはようございます、\n$nameさんのご家族';
  }

  @override
  String studioSchoolEvening(String name) {
    return 'こんばんは、\n$nameさんのご家族';
  }

  @override
  String studioSchoolCheckedIn(String name, String time) {
    return '$nameさんが$timeに登校しました';
  }

  @override
  String studioSchoolLeft(String name, String time) {
    return '$nameさんが$timeに下校しました';
  }

  @override
  String studioSchoolNotYet(String name) {
    return '$nameさんはまだ登校していません';
  }

  @override
  String studioSchoolAway(String name) {
    return '$nameさんは今日お休みです';
  }

  @override
  String get studioSchoolOnTime => '定刻 · 校門';

  @override
  String get studioSchoolLate => '遅刻 · 校門';

  @override
  String studioSchoolNow(String subject, String teacher) {
    return '現在 · $subject（$teacher先生）';
  }

  @override
  String studioSchoolNowAlone(String subject) {
    return '現在 · $subject';
  }

  @override
  String studioSchoolNext(String subject, String time) {
    return '次：$timeから$subject';
  }

  @override
  String studioSchoolFirst(String subject, String time) {
    return '最初：$timeから$subject';
  }

  @override
  String get studioSchoolLastLesson => '今日の最後の授業';

  @override
  String get studioSchoolLessonsOver => '今日の授業は終了しました';

  @override
  String studioSchoolLessonsEnded(String time) {
    return '最後の授業は$timeに終了';
  }

  @override
  String studioSchoolBusLeaves(String time) {
    return '下校バスは$time発';
  }

  @override
  String studioSchoolBusComing(String minutes) {
    return 'バスが向かっています · $minutes分';
  }

  @override
  String studioSchoolBusRoute(String route, String stop) {
    return '$route · $stop停留所';
  }

  @override
  String studioSchoolOnBus(String name) {
    return '$nameさんはバスに乗っています';
  }

  @override
  String get studioSchoolFollowBus => 'バスの位置を見る';

  @override
  String get studioSchoolMinutes => '分';

  @override
  String get studioSchoolDayOff => '今日は休校です';

  @override
  String get travelTabExplore => '見つける';

  @override
  String get travelTabStays => '宿泊';

  @override
  String get travelTabFlights => '航空券';

  @override
  String get travelTabTrips => '旅行';

  @override
  String get travelTabSaved => 'お気に入り';

  @override
  String get travelTabBookings => '予約';

  @override
  String get travelTabAlerts => 'アラート';

  @override
  String get travelTabSearch => '検索';

  @override
  String get travelTabHelp => 'ヘルプ';

  @override
  String get travelMorning => 'おはようございます';

  @override
  String get travelAfternoon => 'こんにちは';

  @override
  String get travelEvening => 'こんばんは';

  @override
  String travelGreeting(String part, String name) {
    return '$part, $name';
  }

  @override
  String get travelExploreTitle => '次の物語はどこから始まる？';

  @override
  String get travelHeroPhoto => '旅してみたい場所';

  @override
  String get travelStayFlight => '宿泊＋航空券';

  @override
  String get travelFrom => '出発地';

  @override
  String get travelTo => '目的地';

  @override
  String get travelWhereTo => 'どちらまで？';

  @override
  String get travelAnywhere => 'どこでも';

  @override
  String get travelDates => '日程';

  @override
  String travelDatesNights(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '日程 · $count泊',
    );
    return '$_temp0';
  }

  @override
  String get travelTravellers => '旅行者';

  @override
  String get travelGuestsLabel => '人数';

  @override
  String get travelRoomsLabel => '部屋数';

  @override
  String get travelTravellersLabel => '旅行者';

  @override
  String get travelPeopleLabel => '人数';

  @override
  String get travelNightsLabel => '泊数';

  @override
  String get travelFindTrip => '旅行を検索';

  @override
  String get travelSearchStays => '宿泊先を検索';

  @override
  String get travelSearchFlights => '航空券を検索';

  @override
  String get travelTogether => '航空券＋ホテルをまとめて';

  @override
  String get travelOneBooking => '予約も料金もひとつ';

  @override
  String get travelTrending => '今月の人気';

  @override
  String get travelSeeAll => 'すべて見る';

  @override
  String travelTripFrom(String price) {
    return '宿泊＋航空券 $priceから';
  }

  @override
  String travelNightFrom(String price) {
    return '1泊$priceから';
  }

  @override
  String travelHotelsCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'ホテル$count軒',
    );
    return '$_temp0';
  }

  @override
  String travelAlertDropped(String route, String amount) {
    return '$routeが$amount値下がり';
  }

  @override
  String travelAlertNow(String price) {
    return 'アラート · 現在$priceから';
  }

  @override
  String get travelPriceAlerts => '価格アラート';

  @override
  String get travelMember => '会員';

  @override
  String travelMemberPrices(int percent) {
    return '会員価格 · −$percent%';
  }

  @override
  String travelMemberOff(int percent) {
    return '会員価格 · −$percent%';
  }

  @override
  String get travelMemberPrice => '会員価格';

  @override
  String get travelStaysTitle => '忘れられない';

  @override
  String get travelStaysTitleEnd => '滞在を。';

  @override
  String get travelFlightsTitle => '空のすべてを、';

  @override
  String get travelFlightsTitleEnd => 'ひとつの検索で。';

  @override
  String get travelAll => 'すべて';

  @override
  String travelFeaturedIn(String city) {
    return '注目 · $city';
  }

  @override
  String travelPerNight(String price) {
    return '$price／泊';
  }

  @override
  String get travelReturn => '往復';

  @override
  String get travelOneWay => '片道';

  @override
  String get travelDepart => '出発日';

  @override
  String get travelSwap => '入れ替え';

  @override
  String get travelDirectOnly => '直行便のみ';

  @override
  String travelAdults(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '大人$count名',
    );
    return '$_temp0';
  }

  @override
  String travelAdultsEconomy(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '大人$count名 · エコノミー',
    );
    return '$_temp0';
  }

  @override
  String travelGuests(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '宿泊者$count名',
    );
    return '$_temp0';
  }

  @override
  String travelRooms(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count室',
    );
    return '$_temp0';
  }

  @override
  String travelGuestsRooms(int guests, int rooms) {
    String _temp0 = intl.Intl.pluralLogic(
      rooms,
      locale: localeName,
      other: '$guests · $rooms室',
    );
    return '$_temp0';
  }

  @override
  String travelPeople(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count名',
    );
    return '$_temp0';
  }

  @override
  String travelTravellersCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '旅行者$count名',
    );
    return '$_temp0';
  }

  @override
  String travelNights(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count泊',
    );
    return '$_temp0';
  }

  @override
  String get travelPickDates => '料金を表示するには日程を選んでください。';

  @override
  String get travelLess => '減らす';

  @override
  String get travelMore => '増やす';

  @override
  String get travelDone => '完了';

  @override
  String get travelChoose => '選択';

  @override
  String get travelSearchPlaces => '都市または空港';

  @override
  String get travelNoPlaces => '該当なし。別の名前をお試しください。';

  @override
  String get travelAmenityPool => 'プール';

  @override
  String get travelAmenitySpa => 'スパ';

  @override
  String get travelAmenityWifi => '無料Wi-Fi';

  @override
  String get travelAmenityBreakfast => '朝食';

  @override
  String get travelAmenityShuttle => '空港送迎';

  @override
  String get travelAmenityGym => 'ジム';

  @override
  String get travelAmenityParking => '駐車場';

  @override
  String get travelAmenityBeach => 'ビーチ';

  @override
  String get travelAmenityRestaurant => 'レストラン';

  @override
  String get travelAmenityBar => 'バー';

  @override
  String get travelAmenityAirConditioning => 'エアコン';

  @override
  String get travelAmenityFamily => 'ファミリールーム';

  @override
  String get travelAmenityPets => 'ペット可';

  @override
  String get travelAmenityAccessible => 'バリアフリー';

  @override
  String get travelAmenityKitchen => 'キッチン';

  @override
  String get travelAmenityView => '眺望';

  @override
  String get travelKindResort => 'リゾート';

  @override
  String get travelKindBoutique => 'ブティックホテル';

  @override
  String get travelKindApartments => 'アパートメント';

  @override
  String get travelKindVilla => 'ヴィラ';

  @override
  String get travelKindHostel => 'ホステル';

  @override
  String get travelKindGuesthouse => 'ゲストハウス';

  @override
  String get travelKindHotel => 'ホテル';

  @override
  String get travelBoardBreakfast => '朝食付き';

  @override
  String get travelBoardHalf => '2食付き';

  @override
  String get travelBoardFull => '3食付き';

  @override
  String get travelBoardAll => 'オールインクルーシブ';

  @override
  String get travelBoardRoomOnly => '素泊まり';

  @override
  String get travelStatusOnTime => '定刻';

  @override
  String get travelStatusDelayed => '遅延';

  @override
  String get travelStatusBoarding => '搭乗中';

  @override
  String get travelStatusDeparted => '出発済み';

  @override
  String get travelStatusLanded => '到着済み';

  @override
  String get travelStatusCancelled => '中止';

  @override
  String get travelStatusScheduled => '予定どおり';

  @override
  String get travelRequestLate => 'レイトチェックイン';

  @override
  String get travelRequestEarly => 'アーリーチェックイン';

  @override
  String get travelRequestHighFloor => '高層階';

  @override
  String get travelRequestQuiet => '静かな部屋';

  @override
  String get travelRequestPickup => '空港お迎え';

  @override
  String get travelRequestTwin => 'ツインベッド';

  @override
  String get travelRequestAccessible => 'バリアフリールーム';

  @override
  String travelLineNights(int count, String unit) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count泊 × $unit',
    );
    return '$_temp0';
  }

  @override
  String travelLineFare(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '運賃 · 旅行者$count名',
    );
    return '$_temp0';
  }

  @override
  String get travelLineSeats => '座席';

  @override
  String travelLineBags(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '追加手荷物$count個',
    );
    return '$_temp0';
  }

  @override
  String travelLineMeals(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '機内食$count食',
    );
    return '$_temp0';
  }

  @override
  String get travelLineTransfer => '空港送迎';

  @override
  String get travelLineTaxes => '税と手数料';

  @override
  String get travelLineMember => '会員価格';

  @override
  String get travelLineBundle => '宿泊＋航空券の割引';

  @override
  String get travelLineChangeFee => '変更手数料';

  @override
  String get travelSaveHotel => '保存';

  @override
  String get travelUnsave => 'お気に入りから削除';

  @override
  String get travelScoreExceptional => '最高';

  @override
  String get travelScoreSuperb => '素晴らしい';

  @override
  String get travelScoreVeryGood => 'とても良い';

  @override
  String get travelScoreGood => '良い';

  @override
  String get travelScorePleasant => 'まずまず';

  @override
  String travelReviews(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'レビュー$count件',
    );
    return '$_temp0';
  }

  @override
  String travelStars(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$countつ星',
    );
    return '$_temp0';
  }

  @override
  String get travelFreeCancellation => 'キャンセル無料';

  @override
  String travelNightsTaxes(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count泊・税込',
    );
    return '$_temp0';
  }

  @override
  String travelNightsAtHotel(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count泊 · 現地払い',
    );
    return '$_temp0';
  }

  @override
  String get travelANight => '1泊';

  @override
  String travelStaysCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '宿泊先$count件',
      zero: '宿泊先はありません',
    );
    return '$_temp0';
  }

  @override
  String travelSortedBy(String sort) {
    return '$sortで並び替え';
  }

  @override
  String get travelSort => '並び替え';

  @override
  String get travelSortRecommended => 'おすすめ順';

  @override
  String get travelSortPrice => '料金の安い順';

  @override
  String get travelSortScore => 'クチコミ評価順';

  @override
  String get travelSortStars => '星の数';

  @override
  String get travelSuperbPlus => '素晴らしい 9+';

  @override
  String get travelShowMap => '地図';

  @override
  String get travelBackToList => 'リスト';

  @override
  String travelMapCount(int count, int nights) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '宿泊先$count件 · $nights泊の合計料金',
      zero: '宿泊先はありません',
    );
    return '$_temp0';
  }

  @override
  String travelPinNights(String price, int nights) {
    String _temp0 = intl.Intl.pluralLogic(
      nights,
      locale: localeName,
      other: '$price · $nights泊',
    );
    return '$_temp0';
  }

  @override
  String get travelView => '表示';

  @override
  String travelPhotosCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '写真$count枚',
    );
    return '$_temp0';
  }

  @override
  String travelQuoteBy(String name, String stayed) {
    return '$name · $stayedに宿泊';
  }

  @override
  String get travelOverall => '総合';

  @override
  String get travelScoreStaff => '職員';

  @override
  String get travelScoreClean => '清潔さ';

  @override
  String get travelScoreLocation => '所在地';

  @override
  String get travelScoreValue => 'コスパ';

  @override
  String travelCheckInOut(String checkIn, String checkOut) {
    return 'チェックイン$checkInから · チェックアウト$checkOutまで';
  }

  @override
  String get travelChooseRoom => '部屋を選ぶ';

  @override
  String get travelChooseYourRoom => 'お部屋を選んでください';

  @override
  String get travelFromANight => '1泊の最安料金';

  @override
  String travelSleeps(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '定員$count名',
    );
    return '$_temp0';
  }

  @override
  String travelLeftAtPrice(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'この料金は残り$count室',
    );
    return '$_temp0';
  }

  @override
  String get travelMostChosen => '一番人気';

  @override
  String get travelSoldOut => 'ご指定の日程は満室です';

  @override
  String get travelNoRooms => 'この日程で空いている部屋はありません。';

  @override
  String get travelNonRefundable => '返金不可';

  @override
  String travelFreeCancelUntil(String day) {
    return '$dayまでキャンセル無料';
  }

  @override
  String get travelPayNowOrAtHotel => '今すぐ支払うか現地払い';

  @override
  String get travelPayAtHotel => '現地払い';

  @override
  String get travelPayNow => '今すぐ支払う';

  @override
  String get travelReserve => '予約';

  @override
  String get travelTotalPrice => '合計料金';

  @override
  String get travelNoStays => '宿泊先が見つかりません';

  @override
  String get travelNoStaysText => '別の日程を試すか、条件を減らしてください。';

  @override
  String get travelNoSaved => 'お気に入りはまだありません';

  @override
  String get travelNoSavedText => '宿泊先のハートをタップすると、ここに保存されます。';

  @override
  String get travelSavedSignIn => 'ログインして保存した宿泊先を確認';

  @override
  String get travelSavedSignInText => '保存した宿泊先は、どの端末でも確認できます。';

  @override
  String get travelMessageHotel => 'ホテルにメッセージ';

  @override
  String get travelDirect => '直行';

  @override
  String travelStops(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '乗り継ぎ$count回',
    );
    return '$_temp0';
  }

  @override
  String travelStopsVia(int count, String via) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '乗り継ぎ$count回 · $via',
    );
    return '$_temp0';
  }

  @override
  String travelViaTime(String via, String time) {
    return '$via経由 · $time';
  }

  @override
  String travelDuration(int hours, String minutes) {
    return '$hours時間$minutes分';
  }

  @override
  String travelBothWays(String stops) {
    return '往復とも$stops';
  }

  @override
  String get travelCalendar => 'カレンダー';

  @override
  String get travelPriceGraph => '料金グラフ';

  @override
  String travelReturnPricesFor(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count名の往復料金 · エコノミー',
    );
    return '$_temp0';
  }

  @override
  String travelOneWayPricesFor(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count名の片道料金 · エコノミー',
    );
    return '$_temp0';
  }

  @override
  String get travelPreviousMonth => '前の月';

  @override
  String get travelNextMonth => '翌月';

  @override
  String get travelLowest => '最安';

  @override
  String get travelAverage => '平均';

  @override
  String get travelHigher => '高め';

  @override
  String travelLeaveInstead(String day, String saving) {
    return '$day出発にすると$savingお得';
  }

  @override
  String travelSameNights(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '同じ$count泊',
    );
    return '$_temp0';
  }

  @override
  String travelFromPerPerson(String price) {
    return 'お1人様$priceから';
  }

  @override
  String get travelShowFlights => '航空券を表示';

  @override
  String get travelNoFlightsMonth => '今月のフライトはありません';

  @override
  String get travelPricesAre => '料金は';

  @override
  String get travelLow => '安め';

  @override
  String get travelHigh => '高め';

  @override
  String get travelTypical => '通常どおり';

  @override
  String get travelForYourDates => '（ご指定の日程）';

  @override
  String travelUsually(String from, String to) {
    return 'この日程の相場は$from～$to';
  }

  @override
  String get travelBest => 'おすすめ';

  @override
  String get travelCheapest => '最安';

  @override
  String get travelFastest => '最短';

  @override
  String get travelTrack => '追跡';

  @override
  String get travelTracking => '値下がりしたらお知らせします。';

  @override
  String get travelSignInToWatch => '料金を追跡するにはログインしてください。';

  @override
  String get travelPerPerson => 'お1人様';

  @override
  String get travelPerPersonReturn => 'お1人様・往復';

  @override
  String get travelFreeChanges => '変更無料';

  @override
  String get travelCabinOnly => '機内持ち込み手荷物のみ';

  @override
  String travelCabinBag(int kg) {
    return '機内持ち込み＋$kg kgの手荷物';
  }

  @override
  String get travelNoFlights => 'フライトが見つかりません';

  @override
  String get travelNoFlightsText => '別の日程や空港をお試しください。';

  @override
  String get travelOut => '往路';

  @override
  String get travelWifi => 'Wi-Fi';

  @override
  String get travelMeal => '機内食';

  @override
  String travelTerminal(String terminal) {
    return 'ターミナル$terminal';
  }

  @override
  String get travelChooseFare => '運賃を選んでください';

  @override
  String get travelBestValue => 'お得度No.1';

  @override
  String travelSeatsLeft(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '残り$count席',
    );
    return '$_temp0';
  }

  @override
  String travelCabinKg(int kg) {
    return '機内持ち込み手荷物$kg kg';
  }

  @override
  String travelBagsKg(int count, int kg) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '預け手荷物$count個 · 各$kg kg',
    );
    return '$_temp0';
  }

  @override
  String get travelNoCheckedBag => '預け手荷物なし';

  @override
  String travelChangeFor(String fee) {
    return '変更手数料$fee';
  }

  @override
  String get travelNoChanges => '変更不可';

  @override
  String get travelFullRefund => '全額返金';

  @override
  String get travelRefundAtFee => '手数料を引いて返金';

  @override
  String get travelNoRefund => '返金不可';

  @override
  String get travelAnySeat => '座席指定無料';

  @override
  String get travelStandardSeat => 'スタンダード座席指定無料';

  @override
  String get travelSeatAtFee => '座席指定は有料';

  @override
  String travelFareTravellers(String fare, int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$fare · 旅行者$count名',
    );
    return '$_temp0';
  }

  @override
  String get travelChooseSeats => '座席を選ぶ';

  @override
  String get travelContinue => '続ける';

  @override
  String get travelChooseFlightFirst => '先にフライトを選んでください';

  @override
  String travelSeatsOn(String route) {
    return '座席 · $route';
  }

  @override
  String get travelSeatsAtAirport => 'この便の座席は空港で割り当てられます';

  @override
  String get travelFree => '空席';

  @override
  String get travelTaken => '指定済み';

  @override
  String travelExtraLegroom(String price) {
    return '足元広めの座席 · $price';
  }

  @override
  String travelSeatTaken(String id) {
    return '$id、指定済み';
  }

  @override
  String travelSeatExtra(String id) {
    return '$id、足元広め';
  }

  @override
  String travelSeatFee(String price) {
    return 'この運賃の座席指定は$priceかかります';
  }

  @override
  String get travelSeatsNext => '省略できます。座席はチェックイン時に割り当てられます。';

  @override
  String get travelBagsMeals => '手荷物と機内食';

  @override
  String get travelBagsMealsText => '今追加すると、空港よりお得です。';

  @override
  String get travelExtraBags => '預け手荷物の追加';

  @override
  String travelExtraBagsText(int legs) {
    String _temp0 = intl.Intl.pluralLogic(
      legs,
      locale: localeName,
      other: '各便、1個あたり',
    );
    return '$_temp0';
  }

  @override
  String get travelMeals => '機内食';

  @override
  String travelMealsText(int legs) {
    String _temp0 = intl.Intl.pluralLogic(
      legs,
      locale: localeName,
      other: '各便で温かいお食事',
    );
    return '$_temp0';
  }

  @override
  String get travelAtAirport => '空港で';

  @override
  String get travelNoTripFlight => 'この日程のフライトはありません。別の日程をお試しください。';

  @override
  String get travelNoTripStay => 'この日程で、その都市に空いている宿泊先はありません。';

  @override
  String get travelWatchTrip => 'この旅行の料金を追跡';

  @override
  String get travelOnePrice => 'ひとつの料金';

  @override
  String travelOnePriceText(int count, int nights) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '旅行者$count名 · 航空券、$nights泊の宿泊、税込',
    );
    return '$_temp0';
  }

  @override
  String travelSave(String amount) {
    return '$amountお得';
  }

  @override
  String get travelChange => '変更';

  @override
  String travelBagIncluded(int kg) {
    return '$kg kgの手荷物込み';
  }

  @override
  String get travelStay => '宿泊';

  @override
  String get travelTransfer => '空港送迎';

  @override
  String travelTotalFor(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '旅行者$count名の合計',
    );
    return '$_temp0';
  }

  @override
  String get travelReserveTrip => '旅行を予約';

  @override
  String get travelConfirmPay => '確定して支払う';

  @override
  String get travelSecureCheckout => '安全な決済';

  @override
  String get travelGuest => '宿泊者';

  @override
  String get travelTravellersAsPassport => '旅行者（パスポートの記載どおり）';

  @override
  String get travelSavedTraveller => '保存しました';

  @override
  String travelFirstName(int n) {
    return '名（旅行者$n）';
  }

  @override
  String get travelLastName => '姓';

  @override
  String get travelNamesNeeded => '旅行者全員の氏名を入力してください。';

  @override
  String get travelAtHotelText => '今のお支払いはありません。ホテルでお支払いください。';

  @override
  String get travelPayNowText => '次の安全な支払いページでお支払いください。';

  @override
  String get travelConfirmAtHotel => '予約を確定';

  @override
  String travelConfirmAndPay(String total) {
    return '確定して$totalを支払う';
  }

  @override
  String get travelTotal => '合計';

  @override
  String travelFreeCancelUntilHotel(String day) {
    return '$dayまでキャンセル無料 · 全額返金';
  }

  @override
  String get travelBooked => '予約が完了しました。よい旅を！';

  @override
  String get travelTripsSignIn => 'ログインして旅行を確認';

  @override
  String get travelBookingsSignIn => 'ログインして予約を確認';

  @override
  String get travelTripsSignInText => '予約、搭乗券、変更をまとめて確認できます。';

  @override
  String get travelNoTrips => '旅行はまだありません';

  @override
  String get travelNoTripsText => '予約すると、旅行がここに表示されます。';

  @override
  String get travelAwaitingPayment => 'お支払い待ち';

  @override
  String get travelCancelled => 'キャンセル済み';

  @override
  String get travelCompleted => '修了';

  @override
  String get travelConfirmed => '確定';

  @override
  String get travelCheckIn => 'チェックイン';

  @override
  String get travelBack => '戻る';

  @override
  String travelTripsUpcoming(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '次の旅行 · 今後$count件',
    );
    return '$_temp0';
  }

  @override
  String get travelManage => '予約を管理';

  @override
  String travelStartsIn(int days, int hours) {
    String _temp0 = intl.Intl.pluralLogic(
      days,
      locale: localeName,
      other: '出発まで$days日$hours時間',
      zero: '出発まで$hours時間',
    );
    return '$_temp0';
  }

  @override
  String travelPayDue(String amount) {
    return '$amountを支払う';
  }

  @override
  String get travelReviewStay => '滞在を評価';

  @override
  String get travelTerminalLabel => 'ターミナル';

  @override
  String get travelGate => '搭乗口';

  @override
  String get travelSeatsLabel => '座席';

  @override
  String get travelBoards => '搭乗開始';

  @override
  String get travelBoardingPasses => '搭乗券';

  @override
  String get travelPassesLater => '出発の48時間前から表示されます。';

  @override
  String travelPassOf(int n, int total) {
    return '$n／$total';
  }

  @override
  String travelGateStatus(String gate, String status) {
    return '搭乗口$gate · $status';
  }

  @override
  String get travelSeat => '座席';

  @override
  String get travelGroup => 'グループ';

  @override
  String get travelPassenger => '搭乗者';

  @override
  String get travelClass => '料金';

  @override
  String get travelPassCode => '搭乗券コード';

  @override
  String get travelWorksOffline => 'オフラインで表示可能';

  @override
  String get travelKeptOffline => 'この端末に保存され、接続がなくても表示できます。';

  @override
  String get travelChangeSeat => '座席を変更';

  @override
  String travelPaid(String amount) {
    return '支払い済み：$amount';
  }

  @override
  String travelDue(String amount) {
    return '未納額：$amount';
  }

  @override
  String travelRefund(String amount) {
    return '返金：$amount';
  }

  @override
  String get travelChangeDates => '日程を変更';

  @override
  String get travelChangeDatesText => '新しい日程で空いていれば、同じ部屋になります。';

  @override
  String get travelChanged => '予約を変更しました。';

  @override
  String travelChangeSeatOn(String number) {
    return '$number便の座席を変更';
  }

  @override
  String travelSeatsOf(String seats) {
    return '座席：$seats';
  }

  @override
  String get travelCancelTitle => 'この予約をキャンセルしますか？';

  @override
  String get travelCancelNoRefund => 'この予約は返金されません。';

  @override
  String travelCancelRefund(String amount) {
    return '$amountが返金されます。';
  }

  @override
  String get travelCancelBooking => '予約をキャンセル';

  @override
  String get travelCancelledDone => '予約をキャンセルしました。';

  @override
  String travelCancelledRefund(String amount) {
    return 'キャンセル済み · $amount返金';
  }

  @override
  String travelTravellerN(int n) {
    return '旅行者$n';
  }

  @override
  String get travelTripCouple => 'カップル';

  @override
  String get travelTripFamily => '家族';

  @override
  String get travelTripFriends => '友人';

  @override
  String get travelTripSolo => '一人旅';

  @override
  String get travelTripBusiness => '出張';

  @override
  String get travelReviewWords => '他の旅行者へのひとこと';

  @override
  String get travelSendReview => 'レビューを送信';

  @override
  String get travelThanksReview => 'レビューありがとうございます。';

  @override
  String get travelAlertsSignIn => 'ログインして料金を追跡';

  @override
  String get travelAlertsSignInText => '選んだ路線を見守り、値下がりしたらお知らせします。';

  @override
  String get travelAlertsEyebrow => '追跡はおまかせ、あとはのんびり';

  @override
  String get travelNewAlert => '新規';

  @override
  String get travelNoAlerts => '価格アラートはまだありません';

  @override
  String get travelNoAlertsText => '路線を追跡すると、安くなったらお知らせします。';

  @override
  String travelAnywhereUnder(String price) {
    return '$price未満ならどこでも';
  }

  @override
  String travelStayAndFlightTo(String city) {
    return '$city · 宿泊＋航空券';
  }

  @override
  String travelFromCity(String city) {
    return '$city発';
  }

  @override
  String get travelAnyDates => '日程指定なし';

  @override
  String travelAnyDatesIn(String month) {
    return '$monthの全日程';
  }

  @override
  String travelChangeSince(String change) {
    return 'これまでに$change';
  }

  @override
  String get travelNothingOnSale => '現在セールはありません';

  @override
  String get travelFewSeatsAtPrice => 'この料金の残席はわずかです。';

  @override
  String get travelPriceDropped => '値下がりしました。';

  @override
  String get travelWeWatch => '毎日料金を確認し、値下がりしたらお知らせします。';

  @override
  String get travelGoodTimeToBook => '今が予約のチャンスです。';

  @override
  String get travelSeeTrip => '旅行を見る';

  @override
  String get travelSeeFlights => 'フライトを見る';

  @override
  String travelNewMatches(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '新着$count件',
      zero: 'まだありません',
    );
    return '$_temp0';
  }

  @override
  String get travelStopWatching => '追跡をやめる';

  @override
  String get travelChooseRoute => '追跡する路線を選んでください。';

  @override
  String get travelChooseMax => '支払える上限額を入力してください。';

  @override
  String get travelAlertRoute => '路線';

  @override
  String get travelAlertTrip => '宿泊＋航空券';

  @override
  String get travelAlertAnywhere => 'どこでも';

  @override
  String travelMaxPrice(String currency) {
    return '上限額（$currency）';
  }

  @override
  String get travelWhen => '日時';

  @override
  String get travelWatchPrice => '料金を追跡';

  @override
  String get travelTravellersCabin => '旅行者と座席クラス';

  @override
  String studioStoryOf(int index, int total) {
    return 'ストーリー $index／$total';
  }

  @override
  String get studioStoryOpen => '開く';

  @override
  String get studioTickerPaused => '一時停止中';

  @override
  String get studioVideoPlay => '動画を再生';

  @override
  String get studioVideoPause => '動画を一時停止';

  @override
  String studioCompareLabel(String before, String after) {
    return 'ビフォーアフター：$beforeと$after';
  }

  @override
  String get studioCompareHandle => 'ドラッグして比較';

  @override
  String get studioPremiumMonthly => '毎月';

  @override
  String get studioPremiumYearly => '年払い';

  @override
  String get studioPremiumPerMonth => '／月';

  @override
  String get studioPremiumPerYear => '／年';

  @override
  String get studioPremiumPopular => '一番人気';

  @override
  String studioPremiumStars(int rating) {
    return '5つ星中$rating';
  }

  @override
  String studioPremiumProgress(String label, int value) {
    return '$label：$valueパーセント';
  }

  @override
  String studioPremiumStep(int number, int count) {
    return 'ステップ $number／$count';
  }

  @override
  String get studioPremiumCurrentStep => '現在のステップ';

  @override
  String get studioMapSign => 'TAXI';

  @override
  String studioMapMinutes(int minutes) {
    return '$minutes分';
  }

  @override
  String get studioMapPickup => 'お迎え';

  @override
  String studioMapEta(String name, int minutes) {
    return '$name · $minutes分';
  }

  @override
  String get studioTripNext => '次の旅行';

  @override
  String studioTripIn(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count日後',
      zero: '今日',
    );
    return '$_temp0';
  }

  @override
  String studioTripDaysTo(int count, String city) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '日後に$cityへ',
    );
    return '$_temp0';
  }

  @override
  String studioTripStay(String nights, String hotel) {
    return '$hotelに$nights';
  }

  @override
  String get studioTripTransfer => '送迎';

  @override
  String get studioTripPass => '搭乗券';

  @override
  String get studioMinutesShort => '分';

  @override
  String get studioTaxiNearestFree => '最寄りの空車タクシー';

  @override
  String studioTaxisAroundLive(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '周辺にタクシー$count台（リアルタイム）',
    );
    return '$_temp0';
  }

  @override
  String studioTaxisFreeAround(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '台の空車が周辺にいます。',
    );
    return '$_temp0';
  }

  @override
  String get studioRideOnTheWayShort => '配送中';

  @override
  String studioTripVia(String via) {
    return '$via経由';
  }

  @override
  String get learningResumeLesson => 'レッスンを再開';

  @override
  String learningPercentOfCourse(int percent) {
    return 'コースの$percent%';
  }

  @override
  String get liveLookMinAway => '分で到着';

  @override
  String get liveLookLive => 'ライブ';

  @override
  String liveLookStep(int step) {
    return 'ステップ $step／4';
  }

  @override
  String liveLookOnItsWayFrom(String place) {
    return '$placeは向かっています';
  }

  @override
  String liveLookItems(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count点',
    );
    return '$_temp0';
  }

  @override
  String liveLookHeading(String name, String place) {
    return '$nameさんが$placeへ向かっています';
  }

  @override
  String get liveStatePlaced => '注文済み';

  @override
  String get liveStateCooking => '調理中';

  @override
  String get liveStatePacking => '梱包中';

  @override
  String get liveStateReady => '準備完了';

  @override
  String get liveStateOnItsWay => '走行中';

  @override
  String get liveStatePickedUp => '受け取り済み';

  @override
  String get liveStateDelivered => '配達完了';

  @override
  String get liveStageCooking => '調理中';

  @override
  String get liveStagePacking => '梱包中';

  @override
  String get liveStageFinding => '手配中';

  @override
  String get liveStageComing => '移動中';

  @override
  String get liveStageHere => '到着';

  @override
  String get liveStageOnBoard => '乗車中';

  @override
  String courseLookStars(String rating) {
    return '5つ星中$rating';
  }

  @override
  String get courseLookResources => '資料';

  @override
  String get courseLookUpNext => '次の項目';

  @override
  String get courseLookYouAreHere => '現在地はここです';

  @override
  String get courseLookCompleted => '修了したコース';

  @override
  String get courseLookCourseProgress => 'あなたの進捗';

  @override
  String get courseLookAllReviews => 'すべてのレビュー';

  @override
  String get courseLookQuestions => '質問と回答';

  @override
  String saleOff(int percent) {
    return '$percent%オフ';
  }

  @override
  String saleEndsIn(String time) {
    return '終了まで$time';
  }

  @override
  String saleLeft(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '残り$count点のみ',
    );
    return '$_temp0';
  }

  @override
  String get saleSoldOut => '売り切れ';

  @override
  String get flashSaleTitle => 'タイムセール';

  @override
  String get flashEndsIn => '終了まで';

  @override
  String couponOff(String amount) {
    return '$amount引き';
  }

  @override
  String couponMinOrder(String amount) {
    return '$amount以上のご注文で';
  }

  @override
  String get deliveryWhen => 'お届け希望日';

  @override
  String get deliveryToday => '今日';

  @override
  String get deliveryTomorrow => '明日';

  @override
  String get deliveryPickDate => '日付を選ぶ';

  @override
  String deliveryOrderBy(String time) {
    return '$timeまでのご注文で本日配達';
  }

  @override
  String get deliveryTodayClosed => '本日分の受付は終了しました。';

  @override
  String get deliveryTimeTitle => 'お届け時間';

  @override
  String get deliverySlotFull => '満員';

  @override
  String get deliveryChooseTime => '続行するにはお届け時間を選んでください。';

  @override
  String get deliveryNoTimes => 'この日は選べるお届け時間がありません。別の日をお選びください。';

  @override
  String get giftFromTitle => '贈り主';

  @override
  String get giftToTitle => 'お届け先';

  @override
  String get giftYourName => 'お名前';

  @override
  String get giftYourPhone => 'お客様の電話番号';

  @override
  String get giftYourEmail => 'お客様のメールアドレス';

  @override
  String get giftRecipientName => '受取人のお名前';

  @override
  String get giftRecipientPhone => '受取人の電話番号';

  @override
  String get giftAddress => '配達先住所';

  @override
  String get giftCountry => '国';

  @override
  String get giftCardTitle => 'メッセージ';

  @override
  String get giftCardHint => '自分で書くか、定型メッセージをタップしてください。';

  @override
  String get giftOccasion => 'シーン';

  @override
  String get giftAnonymous => '匿名で送る';

  @override
  String get giftAnonymousHint => 'カードにお名前は表示されません。';

  @override
  String get giftSendToSomeone => '別の方に送る';

  @override
  String get giftNeedSender => '続行するには、お名前・電話番号・メールアドレスを入力してください。';

  @override
  String get giftNeedRecipient => '続行するには、受取人のお名前・電話番号・住所を入力してください。';

  @override
  String orderDeliveryOn(String date) {
    return 'お届け：$date';
  }

  @override
  String orderRecipient(String name) {
    return '$nameさん宛て';
  }

  @override
  String get giftUseLocation => '配達先に現在地を使う';

  @override
  String get giftLocationFailed => '現在地が見つかりませんでした。もう一度お試しください。';

  @override
  String get addonsTitle => 'もうひと品いかがですか';

  @override
  String get addonsHint => 'ギフトに添えて';

  @override
  String addonWith(String name) {
    return '担当：$name';
  }

  @override
  String addonAdd(String name) {
    return '$nameを追加';
  }

  @override
  String salePercentBadge(int percent) {
    return '−$percent%';
  }

  @override
  String get deliveryPlaceTitle => 'お届け先';

  @override
  String get deliveryPinChoose => '地図で配達場所を指定';

  @override
  String get deliveryPinNoMapTitle => 'このお店にはまだ地図がありません';

  @override
  String get deliveryPinNoMapMessage =>
      '配達場所は端末の現在地になります。お届け先にいる場合のみご利用ください。それ以外は住所への配達をお店にご依頼ください。';

  @override
  String get deliveryPinUseHere => '現在地を使う';

  @override
  String get deliveryPinSet => '地図上で指定';

  @override
  String get deliveryPinChange => '変更';

  @override
  String get deliveryNeedPlace => 'お届け先を選んでください。';

  @override
  String get deliveryNeedPin => '地図でお届け先を指定してください。';

  @override
  String get inAppPaidTitle => 'ご注文完了';

  @override
  String get inAppPaidBody => 'お支払いを受け付け、ご注文をお店に送りました。注文履歴で確認できます。';

  @override
  String get inAppConfirmingTitle => 'お支払い完了';

  @override
  String get inAppConfirmingBody => 'お支払いを受け付けました。まもなくお店がご注文を確定します。';

  @override
  String get inAppNotPaidTitle => 'お支払いが完了していません';

  @override
  String get inAppNotPaidBody => '請求は発生していません。カートはそのままですので、もう一度お試しいただけます。';

  @override
  String get inAppViewOrders => '注文履歴を見る';

  @override
  String get inAppBackToCart => 'カートに戻る';

  @override
  String get inAppPayTitle => '支払い';

  @override
  String get orderStagePreparing => 'ご注文を準備中です';

  @override
  String get orderStageShipped => '配達中';

  @override
  String get orderStagePostponed => '配達延期';

  @override
  String get orderStageFailed => '配達できませんでした';

  @override
  String get orderStageReturned => 'お店に戻りました';

  @override
  String get orderStageDelivered => '配達完了';

  @override
  String orderStageNewDay(String day) {
    return '新しい配達日：$day';
  }

  @override
  String orderStageTryAgain(String day) {
    return '$dayに再配達します';
  }

  @override
  String orderStageCourier(String name) {
    return '配達員：$name';
  }

  @override
  String get orderStageCallCourier => '配達員に電話';

  @override
  String get orderStageFollow => '配達状況を追う';

  @override
  String ratingReplyFrom(String business) {
    return '$businessからの返信';
  }

  @override
  String get currencyLabel => '通貨';

  @override
  String currencyFromRegion(String currency) {
    return '$currency · お住まいの地域';
  }

  @override
  String get currencyPickerHint =>
      '価格はこの通貨でも当日のレートで表示されます。ご注文手続きに別の記載がない限り、お支払いはお店の通貨です。';

  @override
  String get currencySearch => '通貨を検索';

  @override
  String get currencyShop => 'お店の通貨';

  @override
  String get currencyYourRegion => 'お住まいの地域';

  @override
  String get currencyAll => 'すべての通貨';

  @override
  String get currencyNoMatch => '該当する通貨はありません。';

  @override
  String get currencyUseRegion => '地域の通貨を使う';

  @override
  String approxPrice(String amount) {
    return '≈ $amount';
  }

  @override
  String youPayApprox(String converted, String total) {
    return '≈ $converted · お支払いは$total';
  }

  @override
  String youPayIn(String total) {
    return 'お支払い額 $total';
  }

  @override
  String youPayShopCurrency(String total, String currency) {
    return 'お支払いは$totalです。お店のカード決済は$currencyに対応していません。';
  }

  @override
  String orderInYourCurrency(String total) {
    return 'ご利用の通貨で≈ $total';
  }

  @override
  String orderPaidIn(String total) {
    return '支払い済み $total';
  }

  @override
  String get orderDeliveryTitle => '配達';

  @override
  String orderDeliverySlot(String slot) {
    return '$slot（お店の時間）';
  }

  @override
  String get orderRecipientTitle => '受取人';

  @override
  String get orderAddressTitle => '住所';

  @override
  String get orderGiftTitle => 'ギフトカード';

  @override
  String orderGiftFrom(String name) {
    return '$nameより';
  }

  @override
  String get orderGiftAnonymous => '匿名で送付';

  @override
  String get orderSummaryTitle => 'お支払い内容';

  @override
  String orderCouponLine(String code) {
    return 'クーポン $code';
  }

  @override
  String get orderDiscountLine => '割引';

  @override
  String orderPointsLine(int points) {
    return 'ポイント（$points）';
  }

  @override
  String orderShippingTo(String zone) {
    return '$zoneへの配送料';
  }

  @override
  String get orderSlotFee => '時間指定料';

  @override
  String orderTaxIncluded(String tax) {
    return '$taxを含む';
  }

  @override
  String get bouquetTitle => '花束を作る';

  @override
  String get bouquetStepFlowers => '花';

  @override
  String get bouquetStepWrap => 'ラッピング';

  @override
  String get bouquetStepCard => 'カード';

  @override
  String get bouquetStepSummary => 'あなたの花束';

  @override
  String bouquetStepOf(int step, int count) {
    return 'ステップ $step／$count';
  }

  @override
  String get bouquetFlowersLine => '花を1本ずつ選んでください。';

  @override
  String get bouquetWrapLine => 'ラッピングを選んでください。';

  @override
  String get bouquetCardLine => 'カードを選んでメッセージを書いてください。';

  @override
  String get bouquetMessageOnlyLine => 'カードに入れる言葉を書いてください。';

  @override
  String bouquetStems(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count本',
    );
    return '$_temp0';
  }

  @override
  String bouquetStemsRange(int min, int max) {
    return '$min～$max本';
  }

  @override
  String bouquetNeedStems(int min) {
    return '$min本以上選んでください。';
  }

  @override
  String bouquetMaxStems(int max) {
    return '花束は$max本までです。';
  }

  @override
  String get bouquetNoWrap => 'ラッピングなし';

  @override
  String get bouquetNoWrapLine => '花は手で束ねます。';

  @override
  String get bouquetChooseWrap => '続けるにはラッピングを選んでください。';

  @override
  String get bouquetNoCard => 'カードなし';

  @override
  String get bouquetChooseCard => '続けるにはカードを選んでください。';

  @override
  String get bouquetWriteMessage => '続けるにはメッセージを書いてください。';

  @override
  String get bouquetSkipCard => 'カードを省く';

  @override
  String get bouquetTotal => '花束の合計';

  @override
  String get bouquetTotalNote => '合計はカートでお店が確定します。';

  @override
  String get bouquetSendFlowers => '花を贈る';

  @override
  String bouquetChange(String part) {
    return '$partを変更';
  }

  @override
  String get bouquetUnavailable => '現在、花束作りはご利用いただけません。';

  @override
  String get bouquetShopInstead => 'ショップへ';

  @override
  String get bouquetInCart => '花束をカートに入れました。';

  @override
  String get bouquetHeader => 'あなたの花束';

  @override
  String bouquetWrapPart(String name) {
    return 'ラッピング：$name';
  }

  @override
  String bouquetCardPart(String name) {
    return 'カード：$name';
  }

  @override
  String bouquetMessage(String message) {
    return '“$message”';
  }

  @override
  String get bouquetRemove => '花束を削除';

  @override
  String get paySheetWaitingTitle => '開いた画面でお支払いを完了してください';

  @override
  String get paySheetWaitingBody =>
      'そちらでカード、Apple Pay、Google Payでお支払いください。完了するとここに戻ります。';

  @override
  String get paySheetChecking => 'お支払いを確認中…';

  @override
  String get paySheetPendingTitle => 'お支払いはまだ確認されていません';

  @override
  String get paySheetPendingBody =>
      'お支払い済みの場合は数分で確認され、ご注文が注文履歴に表示されます。二重払いを避けるため、もう一度確認してからお支払いください。';

  @override
  String get paySheetNotPaidTitle => '未払い';

  @override
  String get paySheetNotPaidBody => 'この注文はまだ請求されていません。今すぐ支払うか、閉じて後で戻ることもできます。';

  @override
  String get paySheetFailedBody => 'お支払いできませんでした。もう一度お試しいただけます。';

  @override
  String get paySheetClosedTitle => 'この注文は終了しています';

  @override
  String get paySheetClosedBody =>
      'ここでのお支払いはありません。引き続きご希望の場合は、戻ってもう一度ご注文手続きをしてください。';

  @override
  String get paySheetCheckFailedTitle => 'お支払いを確認できませんでした';

  @override
  String get paySheetCheckFailedBody =>
      '接続を確認して、もう一度お試しください。お支払い済みの場合も、ご注文は保持されます。';

  @override
  String get paySheetCheckAgain => '支払いを確認';

  @override
  String get paySheetOpenAgain => '支払いページを開く';

  @override
  String get sizeGuide => 'サイズガイド';

  @override
  String sizeChartIn(String unit) {
    return 'サイズ表（$unit）';
  }

  @override
  String get completeTheLook => 'コーディネート';

  @override
  String exchangeWithin(int days) {
    String _temp0 = intl.Intl.pluralLogic(
      days,
      locale: localeName,
      other: '$days日以内なら交換・返品可',
    );
    return '$_temp0';
  }

  @override
  String optionSoldOut(String option) {
    return '$option（在庫切れ）';
  }

  @override
  String categoryAllOf(String name) {
    return '$nameすべて';
  }

  @override
  String categoryMenuRow(String name, String count) {
    return '$name, $count';
  }

  @override
  String get specsTitle => '仕様';

  @override
  String get specsAll => 'すべての仕様';

  @override
  String get specsFewer => '仕様を閉じる';

  @override
  String get compareAdd => '比較';

  @override
  String get compareAdded => '比較中';

  @override
  String compareOpen(int count) {
    return '比較する（$count）';
  }

  @override
  String get compareTitle => '比較';

  @override
  String get compareFull => '比較できるのは3点までです';

  @override
  String get compareRemove => '比較から削除';

  @override
  String get compareEmpty => '2～3点追加すると、並べて比較できます。';

  @override
  String get compareSpec => '項目';

  @override
  String get accessoriesTitle => '一緒におすすめ';

  @override
  String accessoriesAdd(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count点をカートに追加',
    );
    return '$_temp0';
  }

  @override
  String get installmentsSoon => '分割払いは近日対応';

  @override
  String get tradeInTitle => 'お使いの端末の下取り額は？';

  @override
  String get tradeInLine => '端末と状態を選ぶと、数秒で査定額がわかります。';

  @override
  String tradeInUpTo(String amount) {
    return '最大$amount';
  }

  @override
  String get tradeInCheck => '査定する';

  @override
  String get tradeInModel => 'お使いの端末';

  @override
  String get tradeInStorage => 'ストレージ';

  @override
  String get tradeInCondition => '状態';

  @override
  String get tradeInGradeLikeNew => '新品同様';

  @override
  String get tradeInGradeGood => '良好';

  @override
  String get tradeInGradeFair => '普通';

  @override
  String get tradeInGradeBroken => '画面割れ';

  @override
  String get tradeInEstimate => '査定額の目安';

  @override
  String get tradeInStart => '下取りを申し込む';

  @override
  String get tradeInFinal => '最終的な金額はお店で端末を確認した後に決まります。';

  @override
  String get tradeInContact => 'お店からの連絡方法';

  @override
  String get tradeInName => 'お名前';

  @override
  String get tradeInPhone => '携帯電話番号';

  @override
  String get tradeInNote => '補足があればどうぞ（任意）';

  @override
  String get tradeInSend => 'リクエストを送信';

  @override
  String get tradeInSent => 'お申し込みを受け付けました';

  @override
  String tradeInSentLine(String model, String estimate) {
    return '$model（$estimate）について、お店からお電話します。';
  }

  @override
  String get pcBuilderTitle => 'PCを組み立てる';

  @override
  String get pcBuilderLine => 'パーツを選ぶと、組み合わせの互換性を確認します。';

  @override
  String get pcBuilderStart => '組み立てを開始';

  @override
  String pcBuilderStep(int step, int count) {
    return 'ステップ $step／$count';
  }

  @override
  String get pcBuilderSkip => 'このパーツを飛ばす';

  @override
  String get pcBuilderNext => '次のパーツ';

  @override
  String get pcBuilderReview => '構成を確認';

  @override
  String get pcBuilderTotal => '構成の合計';

  @override
  String pcBuilderWatts(int watts) {
    return '$watts W必要';
  }

  @override
  String get pcBuilderAddAll => '構成をカートに追加';

  @override
  String get pcBuilderAdded => '構成をカートに入れました';

  @override
  String get pcBuilderFits => 'すべてのパーツに互換性があります';

  @override
  String get pcBuilderEmpty => 'パーツはまだありません';

  @override
  String get pcBuilderOptional => '任意';

  @override
  String get pcPartCpu => 'プロセッサー';

  @override
  String get pcPartBoard => 'マザーボード';

  @override
  String get pcPartRam => 'メモリ';

  @override
  String get pcPartGpu => 'グラフィックボード';

  @override
  String get pcPartStorage => 'ストレージ';

  @override
  String get pcPartCooler => 'CPUクーラー';

  @override
  String get pcPartPsu => '電源ユニット';

  @override
  String get pcPartCase => 'ケース';

  @override
  String pcIssueSocket(String part) {
    return '$partのソケットに合いません';
  }

  @override
  String pcIssueMemory(String part) {
    return '$partが対応するメモリ規格ではありません';
  }

  @override
  String pcIssuePower(int watts) {
    return 'この構成には電力が足りません（$watts W）';
  }

  @override
  String pcIssueSize(String part) {
    return '$partには小さすぎます';
  }

  @override
  String get specFilterEmpty => '該当するものはまだありません';

  @override
  String get appointmentStatusApproved => '承認済み';

  @override
  String get appointmentStatusPending => '保留中';

  @override
  String get appointmentStatusCancelled => '中止';

  @override
  String get appointmentStatusRejected => '却下';

  @override
  String get appointmentStatusNoShow => '無断キャンセル';

  @override
  String get appointmentStatusCompleted => '修了';

  @override
  String get propertyTypeApartment => 'マンション';

  @override
  String get propertyTypeVilla => 'ヴィラ';

  @override
  String get propertyTypeHouse => '一戸建て';

  @override
  String get propertyTypeTownhouse => 'タウンハウス';

  @override
  String get propertyTypeDuplex => 'メゾネット';

  @override
  String get propertyTypePenthouse => 'ペントハウス';

  @override
  String get propertyTypeStudio => 'ワンルーム';

  @override
  String get propertyTypeChalet => '山荘';

  @override
  String get propertyTypeLand => '土地';

  @override
  String get propertyTypeOffice => 'オフィス';

  @override
  String get propertyTypeShop => '店舗';

  @override
  String get propertyTypeWarehouse => '倉庫';

  @override
  String get propertyTypeBuilding => 'ビル';

  @override
  String get travelPower => '電源コンセント';

  @override
  String get travelEntertainment => 'エンターテインメント';

  @override
  String get travelLounge => 'ラウンジ';

  @override
  String get travelSeatsNotLoaded => '座席を読み込めませんでした。';

  @override
  String get travelSeatsCantChange => 'この便の座席はアプリで変更できません。';

  @override
  String get servicesNoneInCategory => 'このカテゴリーにはまだサービスがありません';

  @override
  String get servicesNoneInCategoryText => '別のカテゴリーを選ぶか、すべてのサービスをご覧ください。';

  @override
  String get servicesSeeAll => 'すべてのサービスを見る';

  @override
  String get travelNoPaymentYet => 'これはまだアプリで支払えません。現地払いの宿泊先を選ぶか、お問い合わせください。';

  @override
  String get productDetailsTitle => '詳細';

  @override
  String get productInfoIngredients => '原材料';

  @override
  String get productInfoHowToUse => '使い方';

  @override
  String get productInfoSafety => '安全上の注意';

  @override
  String get productInfoMaterials => '素材';

  @override
  String get productInfoCare => 'お手入れ';

  @override
  String get productInfoInTheBox => '同梱品';

  @override
  String get productBadgeGenuine => '正規品';

  @override
  String get productBadgeSafetyTested => '安全性テスト済み';

  @override
  String get productBadgeOrganic => 'オーガニック';

  @override
  String get productBadgeHandmade => 'ハンドメイド';

  @override
  String get productBadgeCrueltyFree => '動物実験なし';

  @override
  String get productBadgeGiftWrap => 'ギフトラッピング対応';

  @override
  String productExpiry(String date) {
    return '賞味期限 $date';
  }

  @override
  String productAgeMonths(int from, int to) {
    return '対象年齢 $from～$toか月';
  }

  @override
  String productAgeYears(int from, int to) {
    String _temp0 = intl.Intl.pluralLogic(
      to,
      locale: localeName,
      other: '対象年齢 $from～$to歳',
    );
    return '$_temp0';
  }

  @override
  String productAgeMixed(int from, int to) {
    String _temp0 = intl.Intl.pluralLogic(
      to,
      locale: localeName,
      other: '対象年齢 $fromか月～$to歳',
    );
    return '$_temp0';
  }

  @override
  String productAgePlusMonths(int from) {
    String _temp0 = intl.Intl.pluralLogic(
      from,
      locale: localeName,
      other: '対象年齢 $fromか月以上',
    );
    return '$_temp0';
  }

  @override
  String productAgePlusYears(int from) {
    String _temp0 = intl.Intl.pluralLogic(
      from,
      locale: localeName,
      other: '対象年齢 $from歳以上',
    );
    return '$_temp0';
  }

  @override
  String quizStep(int n, int total) {
    return '質問 $n／$total';
  }

  @override
  String get quizAgain => 'やり直す';

  @override
  String get quizResultTitle => '診断結果';

  @override
  String sizeFinderFits(String size) {
    return 'ぴったりのサイズ：$size';
  }

  @override
  String swatchChosen(String name) {
    return '$name（選択中）';
  }

  @override
  String get productDimensions => '寸法';

  @override
  String get productMadeToOrder => '受注生産';

  @override
  String get deliverySlotsKept => 'この日時はご注文手続きまで確保します。';

  @override
  String get deliverySlotsAssembly => '当日、担当チームが組み立てます。';

  @override
  String get deliverySlotsNone => '現在、選べる配達日はありません。';

  @override
  String get saveToWishlist => 'お気に入りに追加';

  @override
  String get wishlistOnPhone => 'お気に入りはこの端末に保存されます。ログインすると、すべての端末で利用できます。';

  @override
  String get wishlistFailed => 'お気に入りを変更できませんでした。もう一度お試しください。';

  @override
  String get reviewAddPhotos => '写真を追加';

  @override
  String reviewPhotosCount(int count, int max) {
    return '写真 $count／$max枚';
  }

  @override
  String get reviewPhotoRemove => 'この写真を削除';

  @override
  String reviewPhotoTooBig(String size) {
    return '写真が大きすぎます。$sizeまでの写真を選んでください。';
  }

  @override
  String get reviewPhotoType => '写真（JPEG、PNG、WebP）を選んでください。';

  @override
  String get reviewOnlyBuyers => 'この商品を購入されたお客様がレビューを投稿できます。';

  @override
  String reviewsSeeAll(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'レビュー$count件をすべて見る',
    );
    return '$_temp0';
  }

  @override
  String get reviewPhotosTitle => 'お客様の写真';

  @override
  String reviewPhotoOf(int n) {
    return 'お客様の写真 $n';
  }

  @override
  String get notifyMeBack => '再入荷したら通知';

  @override
  String get notifyMeWaiting => '再入荷時にお知らせします';

  @override
  String get notifyMeStop => '通知をやめる';

  @override
  String get notifyMeSaved => '設定しました。再入荷したら通知が届きます。';

  @override
  String get notifyMeSignIn => '再入荷の通知を受け取るにはログインしてください。';

  @override
  String get filterPrice => '価格';

  @override
  String get filterBrand => 'ブランド';

  @override
  String filterPriceRange(String min, String max) {
    return '$min～$max';
  }

  @override
  String get filterOpen => '商品を絞り込む';

  @override
  String get productBuyNow => '今すぐ購入';

  @override
  String productPriceFrom(String price) {
    return '$priceから';
  }

  @override
  String get productDeliveryReturns => '配送・返品';

  @override
  String get communityTabFeed => 'コミュニティ';

  @override
  String get communityTabQuestions => 'Q&A';

  @override
  String get communityTabGroups => 'グループ';

  @override
  String get communityTabMessages => 'メッセージ';

  @override
  String get communityTabProfile => 'プロフィール';

  @override
  String get communityFeedEmpty => '投稿はまだありません';

  @override
  String get communityQuestionsEmpty => '質問はまだありません';

  @override
  String get communityGroupsEmpty => 'グループはまだありません';

  @override
  String get communityMessagesEmpty => 'メッセージはまだありません';

  @override
  String get communityPrivate => '非公開';

  @override
  String get communityJoin => '参加';

  @override
  String get communityJoined => '参加中';

  @override
  String get communityAccepted => 'ベストアンサー';

  @override
  String get communityUnread => '未読';

  @override
  String get communityAnswerHint => '回答を書く';

  @override
  String get communityMessageHint => 'メッセージを入力';

  @override
  String get communitySend => '送信';

  @override
  String get communitySignInTitle => '参加するにはログインしてください';

  @override
  String get communitySignInMessage => 'ログインすると、プロフィールとメッセージが表示されます。';

  @override
  String get communityAccount => 'アカウントと設定';

  @override
  String get noNotificationsMessageCommunity =>
      'コミュニティの返信、回答、メッセージ、お知らせはここに表示されます。';

  @override
  String communityAnswers(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '回答$count件',
      zero: '回答はありません',
    );
    return '$_temp0';
  }

  @override
  String communityComments(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'コメント$count件',
      zero: 'コメントはありません',
    );
    return '$_temp0';
  }

  @override
  String communityMembers(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'メンバー$count人',
    );
    return '$_temp0';
  }

  @override
  String learningNextShort(String title) {
    return '次へ · $title';
  }

  @override
  String learningDoneOf(int done, int total) {
    return '$total件中$done件完了';
  }

  @override
  String get learningResumeShort => '再開';

  @override
  String mastheadMorning(String name) {
    return 'おはよう、$nameさん';
  }

  @override
  String mastheadAfternoon(String name) {
    return 'こんにちは、$nameさん';
  }

  @override
  String mastheadEvening(String name) {
    return 'こんばんは、$nameさん';
  }

  @override
  String get mastheadWelcome => 'ようこそ';

  @override
  String get bandShow => '表示';

  @override
  String get bandHide => '非表示';

  @override
  String get bandForgot => 'パスワードをお忘れですか？';

  @override
  String get bandCreate => 'アカウント作成';

  @override
  String get sheetSearch => 'コースを検索';

  @override
  String get sheetMostChosen => '一番人気';

  @override
  String get ledgerCertificates => '修了証';

  @override
  String get ledgerInThisLesson => 'このレッスンの内容';

  @override
  String get ledgerMarkDone => '完了にする';

  @override
  String get notesNew => '新規';

  @override
  String get notesEarlier => '以前';

  @override
  String get settingsAuto => '自動';

  @override
  String get searchRecent => '最近';

  @override
  String get searchTry => 'こちらもお試しください';

  @override
  String get searchClear => '検索をクリア';

  @override
  String get searchNothing => '該当なし';

  @override
  String get searchNothingLine => '別のキーワードか、下の科目をお試しください。';

  @override
  String searchResults(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$countコース',
    );
    return '$_temp0';
  }

  @override
  String get signInAsReviewer => '審査担当者ログイン';

  @override
  String get showroomTabCars => '車';

  @override
  String get showroomTabRent => 'レンタカー';

  @override
  String get showroomTabBookings => '予約';

  @override
  String get showroomRentTitle => 'レンタル車両';

  @override
  String get showroomSellYourCar => '車を売る';

  @override
  String get showroomSearchHint => 'メーカー・車種を検索';

  @override
  String get showroomLoadingCars => '車を読み込み中';

  @override
  String get showroomNoCarsTitle => '該当する車がありません';

  @override
  String get showroomNoCarsMessage => '条件を減らすか、別のキーワードで検索してください。';

  @override
  String get showroomMake => 'メーカー';

  @override
  String get showroomModel => '車種';

  @override
  String get showroomBody => 'ボディタイプ';

  @override
  String get showroomFuel => '燃料';

  @override
  String get showroomTransmission => 'ミッション';

  @override
  String get showroomYear => '年式';

  @override
  String get showroomDailyRange => '1日料金';

  @override
  String get showroomMileageUpTo => '走行距離の上限';

  @override
  String get showroomKmUnit => 'km';

  @override
  String get showroomSortYear => '年式の新しい順';

  @override
  String get showroomSortMileage => '走行距離の少ない順';

  @override
  String get showroomBodySedan => 'セダン';

  @override
  String get showroomBodySuv => 'SUV';

  @override
  String get showroomBodyHatchback => 'ハッチバック';

  @override
  String get showroomBodyCoupe => 'クーペ';

  @override
  String get showroomBodyConvertible => 'オープンカー';

  @override
  String get showroomBodyPickup => 'ピックアップトラック';

  @override
  String get showroomBodyVan => 'バン';

  @override
  String get showroomBodyWagon => 'ステーションワゴン';

  @override
  String get showroomBodyMinivan => 'ミニバン';

  @override
  String get showroomBodySports => 'スポーツカー';

  @override
  String get showroomBodyClassic => 'クラシックカー';

  @override
  String get showroomFuelPetrol => 'ガソリン';

  @override
  String get showroomFuelDiesel => 'ディーゼル';

  @override
  String get showroomFuelHybrid => 'ハイブリッド';

  @override
  String get showroomFuelPluginHybrid => 'プラグインハイブリッド';

  @override
  String get showroomFuelElectric => '電気';

  @override
  String get showroomFuelLpg => 'LPG';

  @override
  String get showroomAutomatic => 'AT';

  @override
  String get showroomManual => 'MT';

  @override
  String get showroomDriveFwd => '前輪駆動';

  @override
  String get showroomDriveRwd => '後輪駆動';

  @override
  String get showroomDriveAwd => '四輪駆動';

  @override
  String get showroomForRent => '賃貸';

  @override
  String get showroomUsed => '中古車';

  @override
  String get showroomNew => '新車';

  @override
  String get showroomReserved => '予約済み';

  @override
  String get showroomSold => '売約済み';

  @override
  String get showroomRented => '貸出中';

  @override
  String showroomKm(String number) {
    return '$number km';
  }

  @override
  String get showroomPriceOnRequest => '価格はお問い合わせください';

  @override
  String showroomPerDay(String price) {
    return '1日$price';
  }

  @override
  String showroomPerWeek(String price) {
    return '1週間$price';
  }

  @override
  String get showroomNegotiable => '価格相談可';

  @override
  String get showroomFeatured => 'おすすめ';

  @override
  String get showroomSave => '車を保存';

  @override
  String get showroomUnsave => 'お気に入りから削除';

  @override
  String get showroomLoadingCar => '車両を読み込み中';

  @override
  String showroomStockNumber(String reference) {
    return '在庫番号 $reference';
  }

  @override
  String get showroomSpecs => '主要諸元';

  @override
  String get showroomMileage => '走行距離';

  @override
  String get showroomDrive => '駆動方式';

  @override
  String get showroomEngine => 'エンジン';

  @override
  String get showroomPower => '出力';

  @override
  String showroomHorsepower(int power) {
    return '$power馬力';
  }

  @override
  String get showroomSeats => '座席';

  @override
  String get showroomDoors => 'ドア数';

  @override
  String get showroomColour => '色';

  @override
  String get showroomWarranty => '保証';

  @override
  String showroomMonths(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$countか月',
    );
    return '$_temp0';
  }

  @override
  String get showroomFeatures => '装備';

  @override
  String get showroomInspection => '点検';

  @override
  String showroomScore(int score) {
    return '100点中$score点';
  }

  @override
  String showroomInspectedOn(String date) {
    return '点検日：$date';
  }

  @override
  String get showroomSimilar => '類似の車両';

  @override
  String get showroomRentByCall => 'この車のレンタルはショールームにお電話ください。';

  @override
  String get showroomRentThis => 'この車をレンタル';

  @override
  String get showroomBookTestDrive => '試乗を予約';

  @override
  String get showroomAsk => '質問する';

  @override
  String get showroomFinanceTitle => '月々のお支払い';

  @override
  String showroomPerMonth(String price) {
    return '月々$price';
  }

  @override
  String showroomFinanceLine(String down, String percent, String rate) {
    return '頭金$down（$percent%）、年利$rate%';
  }

  @override
  String get showroomFinanceNote => 'これは試算であり、融資の申し込みではありません。条件はショールームが確定します。';

  @override
  String get showroomVisit => 'ショールームへ行く';

  @override
  String showroomHours(String opens, String closes) {
    return '営業時間 $opens～$closes';
  }

  @override
  String showroomClosedOn(String days) {
    return '定休日：$days';
  }

  @override
  String get showroomAskTitle => 'ショールームに質問';

  @override
  String get showroomKindQuestion => '質問';

  @override
  String get showroomKindQuote => '見積もり';

  @override
  String get showroomKindCallBack => '折り返し電話を依頼';

  @override
  String showroomInquiryTemplate(String car) {
    return 'こんにちは。$carに興味があります。まだ在庫はありますか？';
  }

  @override
  String get showroomWriteQuestion => '質問を入力してください。';

  @override
  String get showroomInquirySent => '送信しました。ショールームからご連絡します。';

  @override
  String get showroomYourPhone => 'お客様の電話番号';

  @override
  String get showroomPhoneHelp => 'ショールームからお電話するためです。';

  @override
  String get showroomYourDetails => 'お客様情報';

  @override
  String get showroomNoteHint => 'ショールームへのメモ（任意）';

  @override
  String get showroomRentOff => 'レンタルは行っていません';

  @override
  String get showroomRentOffMessage => 'このショールームはアプリでのレンタルを行っていません。';

  @override
  String get showroomNotBookable => '現在アプリではレンタルできません';

  @override
  String get showroomNotBookableMessage => 'レンタルについてはショールームにお電話ください。';

  @override
  String get showroomLoadingDays => '空き日を読み込み中';

  @override
  String get showroomChooseDays => '日程を選択';

  @override
  String get showroomTapPickup => '受取日をタップしてから、返却日をタップしてください。';

  @override
  String get showroomTapReturn => '次に返却日をタップしてください。';

  @override
  String get showroomClosedThatDay => 'その日はショールームの休業日です。';

  @override
  String get showroomDaysTaken => 'その期間の一部は車が予約済みです。別の日を選んでください。';

  @override
  String showroomDaysRule(int min, int max) {
    return 'レンタル期間は$min～$max日です。';
  }

  @override
  String get showroomPickupDay => '受取';

  @override
  String get showroomReturnDay => '返却';

  @override
  String get showroomTaken => '予約済み';

  @override
  String get showroomClosed => '営業時間外';

  @override
  String get showroomEarlierMonth => '前の月';

  @override
  String get showroomLaterMonth => '翌月';

  @override
  String showroomDaysCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count日',
    );
    return '$_temp0';
  }

  @override
  String get showroomPickupTime => '受取時間';

  @override
  String get showroomDeliveryTime => 'お届け時間';

  @override
  String get showroomNoTimesToday => '本日の受取時間は終了しました。別の日を選んでください。';

  @override
  String get showroomExtras => 'オプション';

  @override
  String get showroomInsurance => '保険';

  @override
  String get showroomDelivery => '車を届けてもらう';

  @override
  String get showroomFree => '無料';

  @override
  String get showroomDeliveryAddress => 'お届け先住所';

  @override
  String get showroomWriteAddress => '車のお届け先住所を入力してください。';

  @override
  String showroomRentAndPay(String amount) {
    return '$amountを支払ってレンタル';
  }

  @override
  String get showroomRentNow => '今すぐレンタル';

  @override
  String get showroomRentalBooked => 'レンタルの予約が完了しました。';

  @override
  String get showroomPaidMessage => 'ありがとうございます。お支払いが完了しました。';

  @override
  String get showroomNotPaidMessage => '未払いです。車を確保するには、取り置き期限までにお支払いください。';

  @override
  String get showroomPriceTitle => '価格';

  @override
  String get showroomRentLabel => 'レンタル';

  @override
  String get showroomTotal => '合計';

  @override
  String get showroomPayInApp => 'アプリで支払い済み';

  @override
  String get showroomDepositNow => '保証金はアプリで支払い済み';

  @override
  String get showroomAtPickup => '受取時';

  @override
  String get showroomSecurityDeposit => '保証金';

  @override
  String showroomSecurityOnline(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '今アプリで支払い、返却から$count日以内に返金されます。',
      zero: '今アプリで支払い、返却時に返金されます。',
    );
    return '$_temp0';
  }

  @override
  String showroomSecurityAtShowroom(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '受取時にショールームで支払い、返却から$count日以内に返金されます。',
      zero: '受取時にショールームで支払い、返却時に返金されます。',
    );
    return '$_temp0';
  }

  @override
  String get showroomDueNow => '今回のお支払い';

  @override
  String showroomCancelHours(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '受取の$count時間前までキャンセル無料。',
    );
    return '$_temp0';
  }

  @override
  String get showroomRentalTerms => 'レンタル規約';

  @override
  String get showroomRentalTitle => 'レンタル';

  @override
  String get showroomLoadingRental => 'レンタル情報を読み込み中';

  @override
  String showroomReference(String reference) {
    return '予約番号 $reference';
  }

  @override
  String showroomPayBy(String time) {
    return '車を確保するには$timeまでにお支払いください。';
  }

  @override
  String showroomPayAmount(String amount) {
    return '$amountを支払う';
  }

  @override
  String get showroomCancelRental => 'レンタルをキャンセル';

  @override
  String get showroomCancelRentalTitle => 'このレンタルをキャンセルしますか？';

  @override
  String get showroomCancelRentalMessage => '車は他の方が予約できるようになります。';

  @override
  String get showroomCancelPaidMessage => '返金はショールームのキャンセル規定に従います。';

  @override
  String get showroomRentalCancelled => 'レンタルをキャンセルしました。';

  @override
  String get showroomCancelledByYou => 'このレンタルはお客様がキャンセルしました。';

  @override
  String get showroomCancelledUnpaid => '期限内にお支払いがなかったためキャンセルされました。';

  @override
  String get showroomCancelledByShowroom => 'ショールームがこのレンタルをキャンセルしました。';

  @override
  String get showroomYourDays => 'ご利用日';

  @override
  String get showroomBroughtOn => 'お届けあり';

  @override
  String get showroomBroughtTo => '住所';

  @override
  String showroomDayAt(String day, String time) {
    return '$day $time';
  }

  @override
  String get showroomIncluded => '込み';

  @override
  String get showroomPayment => '支払い';

  @override
  String get showroomState => '状況';

  @override
  String get showroomRefund => '返金';

  @override
  String get showroomWhereToPickUp => '受取場所';

  @override
  String get showroomBringLicence => '車の受取時に運転免許証と身分証をお持ちください。';

  @override
  String get showroomAwaitingPayment => 'お支払い待ち';

  @override
  String get showroomConfirmed => '確定';

  @override
  String get showroomPickedUp => '受取済み';

  @override
  String get showroomReturned => '返却済み';

  @override
  String get showroomCancelled => 'キャンセル済み';

  @override
  String get showroomUnpaid => '未払い';

  @override
  String get showroomDepositPaid => '保証金支払い済み';

  @override
  String get showroomPaid => '有料';

  @override
  String get showroomRefundDue => '返金手続き中';

  @override
  String get showroomRefunded => '返金済み';

  @override
  String get showroomSecurityDue => 'お支払い予定';

  @override
  String get showroomSecurityHeld => 'ショールームで保管中';

  @override
  String get showroomSecurityReturnDue => '返金手続き中';

  @override
  String get showroomSecurityReturned => '返金済み';

  @override
  String get showroomTestDrivesOff => '試乗は行っていません';

  @override
  String showroomTestDriveIntro(int minutes) {
    return 'ショールームのスタッフと約$minutes分の試乗です。日時を選ぶと、ショールームが確定します。';
  }

  @override
  String get showroomChooseDay => '日';

  @override
  String get showroomChooseTime => '時間を選択';

  @override
  String get showroomNoTimesThatDay => 'その日は空きがありません。別の日を選んでください。';

  @override
  String showroomBookAt(String day, String time) {
    return '$day $timeで予約';
  }

  @override
  String get showroomTestDriveBooked => '試乗をリクエストしました。ショールームが確定します。';

  @override
  String get showroomTestDrive => '試乗';

  @override
  String get showroomDetails => '詳細';

  @override
  String get showroomHowLong => '所要時間';

  @override
  String showroomMinutes(int minutes) {
    return '$minutes分';
  }

  @override
  String get showroomTheirReply => 'ショールームからの返信';

  @override
  String get showroomCancelTestDrive => '試乗をキャンセル';

  @override
  String get showroomCancelTestDriveTitle => 'この試乗をキャンセルしますか？';

  @override
  String get showroomCancelTestDriveMessage => 'ショールームに通知されます。';

  @override
  String get showroomTestDriveCancelled => '試乗をキャンセルしました。';

  @override
  String get showroomRentals => 'レンタル';

  @override
  String get showroomTestDrives => '試乗';

  @override
  String get showroomCarsOffered => '売却申し込み';

  @override
  String get showroomInquiries => 'お問い合わせ';

  @override
  String get showroomSignInTitle => 'ログインして予約を確認';

  @override
  String get showroomSignInMessage => 'レンタル、試乗、売却申し込み、お問い合わせはここに保存されます。';

  @override
  String get showroomNothingHere => '表示するものはありません';

  @override
  String get showroomNoRentals => 'レンタルはまだありません';

  @override
  String get showroomNoRentalsMessage => 'レンタルした車はここに表示されます。';

  @override
  String get showroomSeeCarsForRent => 'レンタル車両を見る';

  @override
  String showroomDayToDay(String from, String to) {
    return '$from～$to';
  }

  @override
  String get showroomNoTestDrives => '試乗予約はまだありません';

  @override
  String get showroomNoTestDrivesMessage => '車のページから予約できます。';

  @override
  String get showroomOfferAnother => '別の車を売る';

  @override
  String get showroomNoCarsOffered => '売却申し込みはまだありません';

  @override
  String get showroomNoCarsOfferedMessage => '車を登録すると、ショールームが買取額を提示します。';

  @override
  String showroomOfferOf(String amount) {
    return '提示額：$amount';
  }

  @override
  String get showroomAskShowroom => 'ショールームに質問する';

  @override
  String get showroomNoInquiries => 'お問い合わせはまだありません';

  @override
  String get showroomNoInquiriesMessage => 'ショールームへの質問と回答はここに表示されます。';

  @override
  String get showroomCarOffered => '売却申し込み車両';

  @override
  String get showroomTheirOffer => 'ショールームの提示額';

  @override
  String get showroomWhatYouSent => '送信内容';

  @override
  String get showroomTrim => 'グレード';

  @override
  String get showroomAskingPrice => '希望価格';

  @override
  String get showroomPhotos => '写真';

  @override
  String get showroomInquiry => 'お問い合わせ';

  @override
  String get showroomYouAsked => 'ご質問';

  @override
  String get showroomNoReplyYet => 'まだ返信はありません。ショールームがまもなくお答えします。';

  @override
  String get showroomRequested => 'ショールームの対応待ち';

  @override
  String get showroomCompleted => '完了';

  @override
  String get showroomReceived => '受付済み';

  @override
  String get showroomContacted => '連絡中';

  @override
  String get showroomOfferMade => '提示あり';

  @override
  String get showroomBought => 'ショールームが買取';

  @override
  String get showroomDeclined => '見送り';

  @override
  String get showroomWaitingReply => '返信待ち';

  @override
  String get showroomAnswered => '回答済み';

  @override
  String get showroomClosedInquiry => '受付終了';

  @override
  String get showroomSellOff => '車の買取は行っていません';

  @override
  String get showroomSellSignIn => 'ショールームに車を売るにはログインしてください。';

  @override
  String get showroomSellIntro => 'お車の情報を入力して写真を追加してください。ショールームが確認して買取額を提示します。';

  @override
  String get showroomYourCar => 'あなたの車';

  @override
  String get showroomRequired => '必須';

  @override
  String showroomYearRule(int year) {
    return '1950～$yearの年';
  }

  @override
  String get showroomMileageKm => '走行距離（km）';

  @override
  String get showroomTrimOptional => 'グレード（任意）';

  @override
  String get showroomColourOptional => '色（任意）';

  @override
  String showroomPhotosCount(int count, int max) {
    return '写真 $count／$max枚';
  }

  @override
  String get showroomAddPhoto => '写真を追加';

  @override
  String get showroomRemovePhoto => '写真を削除';

  @override
  String get showroomPhotoType => '8 MBまでのJPEG、PNG、WebPの写真を選んでください。';

  @override
  String get showroomPriceAndContact => '価格と連絡先';

  @override
  String showroomAskingOptional(String currency) {
    return '希望価格（$currency・任意）';
  }

  @override
  String get showroomAskingHelp => '空欄にすると、ショールームが買取額を提示します。';

  @override
  String get showroomNotesOptional => 'その他お車について（任意）';

  @override
  String showroomSendingPhotos(int index, int total) {
    return '写真を送信中 $index／$total';
  }

  @override
  String get showroomSendOffer => 'ショールームに送信';

  @override
  String get showroomOfferSent => '送信しました。ショールームが買取額をご連絡します。';

  @override
  String get showroomSavedSignIn => 'ログインして車を保存';

  @override
  String get showroomSavedSignInMessage => '保存した車はどの端末でも確認できます。';

  @override
  String get showroomNoSaved => '保存した車はまだありません';

  @override
  String get showroomNoSavedMessage => '車のハートをタップすると、ここに保存されます。';

  @override
  String get showroomBrowseCars => '車を見る';

  @override
  String get noNotificationsMessageShowroom => 'レンタル、試乗、提示額に関するお知らせはここに表示されます。';

  @override
  String get showroomNotFound => '見つかりませんでした。削除された可能性があります。';

  @override
  String get boutiquesTitle => 'ブティック';

  @override
  String get boutiquesLoading => 'ブティックを読み込み中';

  @override
  String get boutiquesEmptyTitle => 'ブティックはまだありません';

  @override
  String get boutiquesEmptyMessage => 'お店のブティックはここに表示されます。';

  @override
  String boutiqueProductCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '商品$count点',
      zero: '商品はありません',
    );
    return '$_temp0';
  }

  @override
  String boutiqueFrom(String name) {
    return '$nameの商品';
  }

  @override
  String boutiqueOpen(String name) {
    return '$nameを開く';
  }

  @override
  String get boutiqueNoProductsTitle => '商品はまだありません';

  @override
  String get boutiqueNoProductsMessage => 'このブティックはまだ商品を追加していません。また後でご覧ください。';

  @override
  String boutiqueSubtotal(String name, String amount) {
    return '$name: $amount';
  }

  @override
  String offerBuyGetFree(int buy, int get) {
    return '$buy点買うと$get点無料';
  }

  @override
  String offerBuyGetPercent(int buy, int get, int percent) {
    return '$buy点買うと$get点が$percent%オフ';
  }

  @override
  String offerSaving(String offer, String amount) {
    return '$offer：$amountお得';
  }

  @override
  String get wheelTitle => 'ルーレットを回す';

  @override
  String get wheelBannerText => '次回のご注文に使える割引コードが当たります。';

  @override
  String get wheelBannerButton => '回す';

  @override
  String get wheelRuleOnce => '挑戦は1回。賞品はすべて1回のご注文に使える割引コードです。';

  @override
  String get wheelRuleDay => '挑戦は1日1回。賞品はすべて1回のご注文に使える割引コードです。';

  @override
  String get wheelRuleWeek => '挑戦は週1回。賞品はすべて1回のご注文に使える割引コードです。';

  @override
  String get wheelSpin => '回す';

  @override
  String get wheelSignIn => 'ログインして回す';

  @override
  String wheelNextSpin(String when) {
    return '次は$whenに回せます';
  }

  @override
  String get wheelNoMoreSpins => 'すでに挑戦済みです。';

  @override
  String wheelWon(String label) {
    return '当選：$label';
  }

  @override
  String get wheelNoPrizeTitle => '今回はハズレです';

  @override
  String get wheelNoPrizeMessage => 'ご参加ありがとうございます。';

  @override
  String wheelPercentOff(int percent) {
    return 'ご注文$percent%オフ';
  }

  @override
  String wheelAmountOff(String amount) {
    return 'ご注文$amount引き';
  }

  @override
  String wheelMinOrder(String amount) {
    return '$amount以上のご注文で';
  }

  @override
  String get wheelYourCode => 'あなたのコード';

  @override
  String wheelCodeUntil(String date) {
    return 'ご注文1回限り、$dateまで';
  }

  @override
  String get wheelCodeExpired => 'このコードは有効期限が切れています。';

  @override
  String get wheelCopy => 'コピー';

  @override
  String get wheelCopied => 'コードをコピーしました';

  @override
  String get wheelUseInCart => 'カートで使う';

  @override
  String get wheelClosedTitle => 'ルーレットはお休み中です';

  @override
  String get wheelClosedMessage => '現在、回せるルーレットはありません。また後でご覧ください。';

  @override
  String get wheelLastPrize => '最新の当選内容';

  @override
  String wheelSemantics(String labels) {
    return 'ルーレットの賞品：$labels';
  }

  @override
  String get groupBuyTitle => '共同購入';

  @override
  String groupPricePill(String price) {
    return 'グループ価格 $price';
  }

  @override
  String groupUsualPrice(String price) {
    return '通常価格 $price';
  }

  @override
  String groupJoinedOf(int members, int size) {
    return '$size人中$members人が参加';
  }

  @override
  String groupPlacesLeft(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'あと$count人',
    );
    return '$_temp0';
  }

  @override
  String groupEndsIn(String time) {
    return '終了まで$time';
  }

  @override
  String groupStartHint(int size) {
    return 'グループを始めましょう。$size人集まると、全員がこの価格になります。';
  }

  @override
  String get groupHowItWorks =>
      '参加は無料です。定員に達すると、この価格の注文が作成され、24時間以内にお支払いいただきます。期限内に集まらない場合、請求はありません。';

  @override
  String get groupJoin => 'グループに参加';

  @override
  String get groupSignInToJoin => 'ログインして参加';

  @override
  String groupYouAreIn(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count点でグループに参加中',
    );
    return '$_temp0';
  }

  @override
  String get groupLeave => 'グループを抜ける';

  @override
  String get groupJoinedMessage => '参加しました！定員に達したらお知らせします。';

  @override
  String get groupLeftMessage => 'グループを抜けました。';

  @override
  String get groupCompleteMessage => '定員に達しました！24時間以内にお支払いください。';

  @override
  String get groupInvite => '友だちを招待';

  @override
  String get myGroups => '参加中のグループ';

  @override
  String get myGroupsEmptyTitle => 'グループはまだありません';

  @override
  String get myGroupsEmptyMessage => 'グループ価格のある商品でグループに参加すると、ここに表示されます。';

  @override
  String get groupStatusOpen => '募集中';

  @override
  String get groupStatusComplete => '成立';

  @override
  String get groupStatusFailed => '不成立';

  @override
  String groupPay(String amount) {
    return '$amountを支払う';
  }

  @override
  String groupPayBy(String when) {
    return '$whenまでにお支払いください';
  }

  @override
  String groupPaid(String number) {
    return '支払い済み · 注文$number';
  }

  @override
  String groupAwaitingPayment(String number) {
    return '注文$number：お店のお支払い確認を待っています。';
  }

  @override
  String get groupPayEnded => 'お支払い期限が過ぎました。';

  @override
  String get groupOrderCancelled => '24時間以内にお支払いがなかったため、注文はキャンセルされました。';

  @override
  String get groupSoldOut => '注文が作成される前に売り切れました。請求はありません。';

  @override
  String get groupUnavailable => '販売が終了したため、注文は作成されませんでした。請求はありません。';

  @override
  String get groupFailedNote => '期限内に人数が集まりませんでした。請求はありません。';

  @override
  String get groupPaidMessage => 'お支払いが完了しました。ありがとうございます！';

  @override
  String get groupNotPaidMessage => '未払いです。「参加中のグループ」からお支払いいただけます。';

  @override
  String groupProgressSemantics(int members, int size) {
    return 'グループ：$size人中$members人が参加';
  }

  @override
  String get groupPlaceHint => '定員に達すると、ご注文はここに表示されます。';

  @override
  String get shopLiveTitle => 'ライブショッピング';

  @override
  String get shopLiveNowBadge => 'ライブ配信中';

  @override
  String get shopLiveBannerText => '紹介される商品を見ながらお買い物できます。';

  @override
  String get shopLiveBannerWatch => '視聴する';

  @override
  String shopLiveBannerNext(String when) {
    return '次のライブ：$when';
  }

  @override
  String get shopLiveBannerDetails => '詳細';

  @override
  String get shopLiveStartsIn => '開始まで';

  @override
  String shopLiveStartsAt(String when) {
    return '$when開始';
  }

  @override
  String get shopLiveStartingSoon => 'まもなく開始';

  @override
  String get shopLiveUnitDays => '日';

  @override
  String get shopLiveUnitHours => '時間';

  @override
  String get shopLiveUnitMinutes => '分';

  @override
  String get shopLiveUnitSeconds => '秒';

  @override
  String get shopLiveRemindMe => 'リマインダーを設定';

  @override
  String get shopLiveRemindSignIn => 'ログインして通知を受け取る';

  @override
  String get shopLiveReminded => '開始をお知らせします';

  @override
  String get shopLiveRemindedHint => '開始時に通知が届きます。';

  @override
  String get shopLiveRemindOff => 'リマインダーを解除';

  @override
  String get shopLiveNowShowing => '紹介中';

  @override
  String get shopLiveProducts => 'このライブの商品';

  @override
  String get shopLiveEndedTitle => 'このライブは終了しました';

  @override
  String get shopLiveEndedMessage => '紹介された商品は引き続き購入できます。';

  @override
  String get shopLiveCancelledTitle => 'このライブは中止されました';

  @override
  String get shopLiveCancelledMessage => '配信は行われません。商品は引き続き購入できます。';

  @override
  String shopLiveOpenOn(String platform) {
    return '$platformで開く';
  }

  @override
  String shopLiveVideoSemantics(String title) {
    return 'ライブ動画：$title';
  }

  @override
  String get shopLiveMissingTitle => 'このライブは利用できません';

  @override
  String get shopLiveMissingMessage => '削除された可能性があります。ショップをご覧ください。';

  @override
  String get roadTabNow => '現在';

  @override
  String get roadTabJobs => '依頼';

  @override
  String get roadTabDays => '稼働日';

  @override
  String get roadHeadingTo => '目的地';

  @override
  String get roadPickUpFrom => '集荷先';

  @override
  String get roadCollectCash => '現金で集金';

  @override
  String get roadNothingToCollect => '集金なし';

  @override
  String get roadNewJobs => '新しい依頼';

  @override
  String get roadCashToday => '今日の現金';

  @override
  String get roadDeliveredToday => '今日の配達';

  @override
  String get roadCashCollected => '受け取った現金';

  @override
  String get roadDeliveries => '配達';

  @override
  String get roadDistance => '距離';

  @override
  String get roadKm => 'km';

  @override
  String get roadGoOnDuty => '勤務開始';

  @override
  String get roadOffTitle => '勤務外です';

  @override
  String get roadOffMessage => '勤務を再開するまで、新しい依頼は届きません。';

  @override
  String get roadFreeTitle => '道は空いています';

  @override
  String get roadFreeMessage => '現在、担当の依頼はありません。新しい依頼はここに表示され、通知が届きます。';

  @override
  String get roadMine => '担当中';

  @override
  String get roadAssignedByCompany => '依頼は会社が割り当てます。割り当てられるとここに表示されます。';

  @override
  String get roadNoneWaiting => '現在、配達員を待っている依頼はありません。';

  @override
  String get roadGoOnToSee => '待機中の依頼を見るには勤務を開始してください。';

  @override
  String get roadTake => '依頼を引き受ける';

  @override
  String get roadSlidePickedUp => '集荷したらスライド';

  @override
  String get roadSlideOnTheWay => '出発時にスライド';

  @override
  String get roadSlideDelivered => '配達したらスライド';

  @override
  String get roadCall => '電話する';

  @override
  String get roadDetails => '依頼の詳細';

  @override
  String get roadStages => 'これまでの経過';

  @override
  String get roadDone => '完了した依頼';

  @override
  String get roadNoneDone => '完了した依頼は過去30日分がここに表示されます。';

  @override
  String get roadPeriodToday => '今日';

  @override
  String get roadPeriodWeek => '7日間';

  @override
  String get roadPeriodMonth => '30日間';

  @override
  String get roadCashNote => 'お客様から現金で受け取った、会社の代金です。あなたの報酬ではありません。';

  @override
  String get roadDeliveredTitle => '配達完了';

  @override
  String roadDeliveredCash(String amount) {
    return 'この依頼で会社の現金$amountを預かっています。';
  }

  @override
  String get roadNext => '続ける';

  @override
  String roadContactCompany(String company) {
    return '$companyに連絡';
  }

  @override
  String roadMoreJobs(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '担当中の依頼があと$count件',
    );
    return '$_temp0';
  }

  @override
  String roadSince(String time) {
    return '$timeから';
  }

  @override
  String get roadMarkDelivered => '配達完了にしますか？';

  @override
  String get roadMarkDeliveredMessage => 'お客様に荷物の配達完了が通知されます。';

  @override
  String get roadRecenter => 'ルート全体を表示';

  @override
  String get roadSignInTitle => '所属会社との配達';

  @override
  String get roadPay => 'あなたの報酬';

  @override
  String get roadEarned => '稼いだ金額';

  @override
  String get roadEarnedToday => '今日の収入';

  @override
  String get roadPayNote => '報酬は会社の料金設定で計算され、会社から支払われます。現金は会社のものです。';

  @override
  String giftSentenceName(String name) {
    return '$nameへのお花';
  }

  @override
  String giftSentenceOccasion(String words) {
    return '$wordsを伝えて';
  }

  @override
  String giftSentenceCity(String city) {
    return '$cityへ';
  }

  @override
  String giftSentenceWhen(String when) {
    return '$whenにお届け';
  }

  @override
  String get giftSentenceNameHint => 'お名前';

  @override
  String get giftSentenceOccasionHint => 'やさしいひとこと';

  @override
  String get giftSentenceCityHint => '届け先の街';

  @override
  String get giftSentenceWhenHint => 'ご希望の日';

  @override
  String get giftSentenceNameTitle => 'どなたへのお花ですか？';

  @override
  String get giftSentenceOccasionTitle => '何を伝えたいですか？';

  @override
  String get giftSentenceCityTitle => 'どこへお届けしますか？';

  @override
  String get giftSentenceWhenTitle => 'いつお届けしますか？';

  @override
  String get giftSentenceShow => 'お花を見る';

  @override
  String get giftSentenceKept => 'ご回答は注文内容に自動で入力されます。';

  @override
  String get giftPhraseLove => '愛しています';

  @override
  String get giftPhraseBirthday => 'お誕生日おめでとう';

  @override
  String get giftPhraseAnniversary => '記念日おめでとう';

  @override
  String get giftPhraseCongratulations => 'おめでとう';

  @override
  String get giftPhraseBaby => 'ようこそ赤ちゃん';

  @override
  String get giftPhraseGetWell => 'お大事に';

  @override
  String get giftPhraseThanks => 'ありがとう';

  @override
  String get giftPhraseSorry => 'ごめんなさい';

  @override
  String get giftPhraseSympathy => 'そばにいます';

  @override
  String get giftPhraseEid => 'イード・ムバラク';

  @override
  String get giftPhraseMothers => '母の日おめでとう';

  @override
  String giftCardWrites(String name) {
    return '$nameへのカード';
  }

  @override
  String get giftCardSomeone => '大切な人';

  @override
  String get giftCardUse => 'このカードにする';

  @override
  String get giftCardAnother => '別のことば';

  @override
  String get giftCardKept => 'ご注文用に保存しました';

  @override
  String get showcaseTurnHint => '花を回してください。花びら一枚が花束です';

  @override
  String get flowerRed => '赤';

  @override
  String get flowerPink => 'ピンク';

  @override
  String get flowerOrange => 'オレンジ';

  @override
  String get flowerYellow => '黄色';

  @override
  String get flowerWhite => '白';

  @override
  String get flowerPurple => '紫';

  @override
  String get flowerBlue => '青';

  @override
  String giftClock(int hours, int minutes) {
    return 'あと$hours時間$minutes分以内のご注文で本日お届け';
  }

  @override
  String flowerStems(int count) {
    return '$count本';
  }

  @override
  String flowerEach(String price) {
    return '1本 $price';
  }

  @override
  String get flowerShopTitle => 'すべての花束';

  @override
  String get flowerViewCards => 'カード';

  @override
  String get flowerViewIndex => '索引';

  @override
  String get realtyTabHome => 'さがす';

  @override
  String get realtyTabMine => 'マイホーム';

  @override
  String get realtyProjects => 'プロジェクト';

  @override
  String get realtyProperties => '物件';

  @override
  String realtyFrom(String price) {
    return '$priceから';
  }

  @override
  String get realtyAskPrice => '価格はお問い合わせ';

  @override
  String get realtyForSale => '売買';

  @override
  String get realtyForRent => '賃貸';

  @override
  String get realtyReadyNow => '即入居可';

  @override
  String realtyHandover(String date) {
    return '$date 引き渡し';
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
    return '$floor階';
  }

  @override
  String get realtyGround => '1階';

  @override
  String realtyUnit(String code) {
    return '$code号室';
  }

  @override
  String get realtyAvailable => '空きあり';

  @override
  String get realtyReserved => '予約済み';

  @override
  String get realtySold => '売約済み';

  @override
  String get realtySeeProject => 'プロジェクトを見る';

  @override
  String get realtyPickFloor => '階をタップして部屋を見る';

  @override
  String get realtyModels => '間取りタイプ';

  @override
  String get realtyFeatures => '特長';

  @override
  String get realtyAbout => '概要';

  @override
  String get realtyLocation => '所在地';

  @override
  String get realtyOpenMap => '地図を開く';

  @override
  String get realtyFloorPlan => '間取り図';

  @override
  String get realtyTour => '室内を見て回る';

  @override
  String get realtyTourHint => 'ドラッグして見回す';

  @override
  String get realtyVideo => '動画を見る';

  @override
  String get realtyInstalments => '分割払いの計算';

  @override
  String get realtyDown => '頭金';

  @override
  String realtyOverYears(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count年',
    );
    return '$_temp0';
  }

  @override
  String get realtyEvery1 => '毎月';

  @override
  String get realtyEvery3 => '3か月ごと';

  @override
  String get realtyEvery6 => '6か月ごと';

  @override
  String get realtyEvery12 => '毎年';

  @override
  String get realtyPlanNote => '頭金と分割払いの合計が価格になります。';

  @override
  String get realtyBookVisit => '見学を予約';

  @override
  String get realtyAsk => '質問する';

  @override
  String get realtyAskHint => '何をお知りになりたいですか?';

  @override
  String get realtySend => '送信';

  @override
  String get realtyAsked => '送信しました。担当者よりご連絡します。';

  @override
  String get realtyChooseDay => '日にちを選ぶ';

  @override
  String get realtyChooseTime => '時間を選ぶ';

  @override
  String get realtyNote => '伝えておきたいことは?(任意)';

  @override
  String get realtyVisitBooked => '見学を予約しました';

  @override
  String get realtyVisitBookedText => 'まもなく担当者が確認します。';

  @override
  String get realtyNoSlots => '現在空き時間がありません。お問い合わせください。';

  @override
  String get realtyCall => '電話';

  @override
  String get realtySearchHint => 'プロジェクト・エリア・部屋番号';

  @override
  String get realtyAny => 'すべて';

  @override
  String get realtyBudget => '予算';

  @override
  String realtyUpTo(String price) {
    return '$priceまで';
  }

  @override
  String get realtyKind => '種類';

  @override
  String get realtyBedroomsLabel => '寝室';

  @override
  String get realtyBathroomsLabel => '浴室';

  @override
  String get realtyAreaLabel => '面積';

  @override
  String get realtyPriceLabel => '価格';

  @override
  String get realtyFloorLabel => '階';

  @override
  String realtyAtLeast(int count) {
    return '$count+';
  }

  @override
  String realtyShowHomes(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count件を表示',
      zero: '該当なし',
    );
    return '$_temp0';
  }

  @override
  String realtyAvailableCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count戸 空きあり',
      zero: '空きなし',
    );
    return '$_temp0';
  }

  @override
  String realtyBedrooms(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '寝室$count',
    );
    return '$_temp0';
  }

  @override
  String get realtyClear => 'クリア';

  @override
  String get realtyFilters => '絞り込み';

  @override
  String get realtySortArea => '広い順';

  @override
  String get realtyNothing => '該当がありません';

  @override
  String get realtyNothingText => '条件を変えるか、お問い合わせください。';

  @override
  String get realtySavedEmpty => 'まだ保存がありません';

  @override
  String get realtySavedEmptyText => 'ハートをタップして保存・比較できます。';

  @override
  String get realtyCompare => '比較';

  @override
  String get realtyCompareText => '2~3件を選んで比較します。';

  @override
  String get realtySave => '保存';

  @override
  String get realtyUnsave => '保存を解除';

  @override
  String get realtyVisits => '見学の予約';

  @override
  String get realtyVisitRequested => '確認待ち';

  @override
  String get realtyVisitConfirmed => '確定';

  @override
  String get realtyVisitDone => '見学済み';

  @override
  String get realtyVisitMissed => '未訪問';

  @override
  String get realtyVisitCancelled => 'キャンセル済み';

  @override
  String get realtyCancelVisit => '見学をキャンセル';

  @override
  String get realtyCancelVisitSure => 'この見学をキャンセルしますか?';

  @override
  String realtyContract(String number) {
    return '契約書 $number';
  }

  @override
  String get realtyContractRead => '読んで同意する';

  @override
  String get realtyPaid => '支払い済み';

  @override
  String get realtyLeft => '残り';

  @override
  String realtyNextPayment(String amount, String date) {
    return '次回のお支払い:$amount、$date';
  }

  @override
  String get realtyLate => '期限超過';

  @override
  String get realtyPayments => 'お支払い';

  @override
  String realtyInstalmentN(String n) {
    return '第$n回';
  }

  @override
  String get realtyTerms => '契約条件';

  @override
  String get realtyAgree => '契約書を読み、同意します。';

  @override
  String get realtyFullName => 'お名前(フルネーム)';

  @override
  String get realtySign => '同意して署名';

  @override
  String realtySigned(String date, String name) {
    return '$name 署名、$date';
  }

  @override
  String get realtySignedDone => '署名しました。新しいお住まい、おめでとうございます!';

  @override
  String get realtyMineEmpty => '見学と契約書がここに表示されます';

  @override
  String get realtySignInText => 'ログインすると見学・契約・お支払いを確認できます。';

  @override
  String get realtyNoProjects => '最初のプロジェクトを準備中です';

  @override
  String get realtyOffice => 'お問い合わせ';

  @override
  String get hsTabHome => 'サービス';

  @override
  String get hsTabOrders => '依頼一覧';

  @override
  String get hsTabWork => '仕事';

  @override
  String get hsYourAddress => 'ご住所';

  @override
  String get hsSetAddress => '住所を設定';

  @override
  String get hsChangeAddress => '住所を変更';

  @override
  String hsNearestJob(String job) {
    return '最寄りの$job';
  }

  @override
  String get hsNearYou => 'お近くの担当者';

  @override
  String get hsTopRated => '高評価';

  @override
  String get hsNew => '新規';

  @override
  String hsMeters(String m) {
    return '$m m';
  }

  @override
  String get hsAway => '距離';

  @override
  String get hsNotServed => 'この住所はまだ対応エリア外です。';

  @override
  String get hsNobodyNear => '現在この住所の近くに対応できる人がいません。';

  @override
  String get hsConfirmAddress => '住所を確定';

  @override
  String get hsMoveMap => '地図を玄関の位置に合わせてください';

  @override
  String get hsSearchStreet => '通りを検索';

  @override
  String get hsNoStreet => '該当する場所がありません';

  @override
  String get hsDoor => '階・部屋番号・目印';

  @override
  String get hsWhatProblem => 'どうしましたか？';

  @override
  String get hsWhichService => '何が必要ですか？';

  @override
  String get hsOtherProblem => 'その他';

  @override
  String get hsDescribe => '簡単に説明してください';

  @override
  String get hsSend => '依頼を送る';

  @override
  String get hsAddPhoto => '写真を追加';

  @override
  String get hsCamera => '写真を撮る';

  @override
  String get hsGallery => '写真から選ぶ';

  @override
  String get hsNow => '今すぐ';

  @override
  String get hsWhen => 'いつですか？';

  @override
  String get hsDayOver => '本日の枠は終了しました。別の日をお選びください。';

  @override
  String hsFirstTo(String name) {
    return 'まず$nameさんに届きます';
  }

  @override
  String get hsCash => '現金';

  @override
  String get hsCard => 'カード';

  @override
  String hsAskFor(String name) {
    return '$nameさんに依頼';
  }

  @override
  String get hsWorks => '過去の作業写真';

  @override
  String hsRatings(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count件の評価',
      zero: '評価はまだありません',
    );
    return '$_temp0';
  }

  @override
  String hsJobs(int count) {
    return '件の作業';
  }

  @override
  String hsPrices(int count) {
    return '件の見積もり';
  }

  @override
  String get hsAsking => 'お近くの担当者に確認しました。見積もりがここに届きます。';

  @override
  String hsUntil(String time) {
    return '見積もりの受付は$timeまで';
  }

  @override
  String get hsTagNearest => '最寄り';

  @override
  String get hsTagCheapest => '最安値';

  @override
  String get hsTagRated => '最高評価';

  @override
  String hsChoosePrice(String price) {
    return '$priceを選ぶ';
  }

  @override
  String get hsArrival => '到着まで';

  @override
  String get hsWarranty => '保証';

  @override
  String get hsPaying => '作業後の支払い';

  @override
  String hsDays(int count) {
    return '$count日';
  }

  @override
  String hsMinutes(int count) {
    return '分';
  }

  @override
  String get hsCancelRequest => '依頼をキャンセル';

  @override
  String get hsCancelSure => 'この依頼をキャンセルしますか？';

  @override
  String get hsWaitingPrices => '見積もり待ち';

  @override
  String hsChosen(String name) {
    return '$nameさんが準備中です';
  }

  @override
  String hsOnTheWay(String name) {
    return '$nameさんが向かっています';
  }

  @override
  String hsArrived(String name) {
    return '$nameさんが到着しました';
  }

  @override
  String hsWorking(String name) {
    return '$nameさんが作業中です';
  }

  @override
  String get hsDone => '完了';

  @override
  String get hsCancelled => 'キャンセル済み';

  @override
  String get hsExpired => '時間内に返答がありませんでした';

  @override
  String get hsAskAgain => 'もう一度依頼';

  @override
  String get hsMessage => 'メッセージ';

  @override
  String get hsMessages => 'メッセージ';

  @override
  String get hsMessagesEmpty => '入口、駐車場、階など、役立つことを書いてください。';

  @override
  String get hsMessagesClosed => '作業が終了したため、会話は終了しました。';

  @override
  String get hsWrite => 'メッセージを入力';

  @override
  String hsHowWas(String name) {
    return '$nameさんはいかがでしたか？';
  }

  @override
  String get hsRateHint => 'ひとことあれば（任意）';

  @override
  String get hsSendRating => '評価を送信';

  @override
  String get hsThanks => 'ありがとうございます';

  @override
  String hsPayNow(String price) {
    return '$priceを支払う';
  }

  @override
  String get hsPaid => '支払い済み';

  @override
  String get hsNotPaid => '未払い';

  @override
  String hsWarrantyUntil(String date) {
    return '$dateまで保証対象';
  }

  @override
  String get hsWarrantyOver => '保証期間は終了しました';

  @override
  String get hsWarrantyJob => '保証により無料';

  @override
  String get hsRepairAgain => '無料で再修理を依頼';

  @override
  String get hsRepairHint => '再びどうなりましたか？';

  @override
  String get hsComplain => '苦情を申し立てる';

  @override
  String get hsComplainHint => '何があったか会社に伝えてください';

  @override
  String get hsComplaintSent => '苦情を会社に送信しました';

  @override
  String get hsComplaintOpen => '苦情を確認中です';

  @override
  String get hsComplaintReply => '会社からの回答';

  @override
  String get hsCallCompany => '会社に電話';

  @override
  String get hsOrdersEmpty => '依頼とその保証がここに表示されます。';

  @override
  String get hsWorkWithUs => '一緒に働きませんか';

  @override
  String get hsJoinTitle => '近くで仕事を見つける';

  @override
  String get hsJoinText => '近くの人からの依頼に見積もりを送り、対応する距離は自分で決められます。';

  @override
  String get hsJoin => '応募する';

  @override
  String get hsJoinAgain => 'もう一度応募する';

  @override
  String get hsJoinClosed => '現在は募集していません';

  @override
  String get hsJoinClosedText => 'すでに登録済みの方は会社にお電話ください。';

  @override
  String get hsWaiting => '書類を確認しています';

  @override
  String get hsWaitingText => '開始できるようになったら通知します。';

  @override
  String get hsRefused => '応募は承認されませんでした';

  @override
  String get hsRefusedText => '内容を修正して再度応募できます。';

  @override
  String get hsPaused => 'アカウントは停止中です';

  @override
  String get hsPausedText => '会社が停止しました。理由はお電話でご確認ください。';

  @override
  String get hsOnline => '受付中';

  @override
  String get hsOffline => 'オフ';

  @override
  String get hsNoneNear => '近くに依頼はありません';

  @override
  String get hsNoneNearText => '次の依頼が届いたら通知します。';

  @override
  String get hsYouAreOff => '受付オフです';

  @override
  String get hsYouAreOffText => '上でオンにすると、近くの依頼がここに届きます。';

  @override
  String get hsWorkArea => '対応エリア';

  @override
  String get hsMoveMapWork => '地図を出発地点に合わせてください';

  @override
  String get hsChooseOnMap => '地図で選ぶ';

  @override
  String get hsOnMap => '地図上の地点';

  @override
  String get hsMyPage => 'あなたのページ';

  @override
  String get hsAskedForYou => 'あなたをご指名です';

  @override
  String get hsSendPrice => '見積もりを送る';

  @override
  String get hsChangePrice => '見積もりを変更';

  @override
  String get hsYourPrice => '見積もり額';

  @override
  String hsYourPriceIs(String price) {
    return '見積もり：$price';
  }

  @override
  String get hsPriceSent => 'お客様に見積もりが届きました';

  @override
  String get hsOfferNote => 'お客様へのひとこと（任意）';

  @override
  String get hsNone => 'なし';

  @override
  String get hsPass => '見送る';

  @override
  String get hsWithdraw => '見積もりを取り下げる';

  @override
  String get hsGo => '出発する';

  @override
  String get hsIAmThere => '到着した';

  @override
  String get hsStart => '作業を始める';

  @override
  String get hsStepDone => '作業が完了した';

  @override
  String get hsFinishSure => '作業は終わりましたか？';

  @override
  String hsCollect(String price) {
    return '現金で$priceを受け取ってください';
  }

  @override
  String get hsCollected => '受け取り済み・作業完了';

  @override
  String get hsGiveBack => 'この仕事はできません';

  @override
  String get hsGiveBackSure => 'この仕事を辞退しますか？お客様に通知されます。';

  @override
  String get hsDirections => 'ルート';

  @override
  String get hsStepNew => '新規';

  @override
  String get hsStepWay => '移動中';

  @override
  String get hsStepThere => '到着';

  @override
  String get hsStepWorking => '作業中';

  @override
  String get hsYours => 'この仕事の取り分';

  @override
  String get hsNotRated => 'お客様の評価はまだありません';

  @override
  String get hsYourPhoto => 'あなたの写真';

  @override
  String get hsYourName => 'お名前';

  @override
  String get hsWhatYouDo => '対応できる仕事';

  @override
  String get hsPapers => '必要書類';

  @override
  String get hsPapersText => '本人確認のため会社だけが閲覧します。';

  @override
  String get hsAboutYou => '自己紹介';

  @override
  String get hsAboutYouHint => '経験年数と得意なこと（任意）';

  @override
  String get hsSendApplication => '応募を送信';

  @override
  String get hsYourWorks => '施工写真';

  @override
  String get hsSaid => 'お客様の声';

  @override
  String get hsJobsTitle => '予定と履歴';

  @override
  String get hsNoJobs => '予定はありません。依頼が決まるとここに表示されます。';

  @override
  String get hsPastJobs => 'これまでの仕事';

  @override
  String get hsEarnings => '収入';

  @override
  String get hsOwedToYou => '会社からの未払い分';

  @override
  String get hsOwedText => 'カード払いの仕事の取り分です。';

  @override
  String get hsYouOwe => '会社への支払い分';

  @override
  String get hsYouOweText => '受け取った現金のうち会社の取り分です。';

  @override
  String get hsToday => '今日';

  @override
  String get hsWeek => '7日間';

  @override
  String get hsMonth => '30日間';

  @override
  String get hsRowJob => 'カード払いの仕事';

  @override
  String get hsRowShare => '現金払いの仕事の会社取り分';

  @override
  String get hsRowPaid => 'あなたへの支払い';

  @override
  String get hsRowGiven => '会社への支払い';

  @override
  String get hsRowOther => '会社による調整';
}
