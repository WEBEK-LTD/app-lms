// ignore: unused_import
import 'package:intl/intl.dart' as intl;

import 'app_localizations.dart';

// ignore_for_file: type=lint

/// The translations for Japanese (`ja`).
class AppLocalizationsJa extends AppLocalizations {
  AppLocalizationsJa([String locale = 'ja']) : super(locale);

  @override
  String get appName => 'Yallapp Community';

  @override
  String get commonComingSoon => '近日公開';

  @override
  String get commonComingSoonBody => '現在開発中です。今後のアップデートで公開します。';

  @override
  String get commonOk => 'OK';

  @override
  String get commonCancel => 'キャンセル';

  @override
  String get commonSave => '保存';

  @override
  String get commonRetry => '再試行';

  @override
  String get commonClose => '閉じる';

  @override
  String get commonBack => '戻る';

  @override
  String get commonSeeAll => 'すべて見る';

  @override
  String get commonError => '問題が発生しました。もう一度お試しください。';

  @override
  String get commonOffline => 'オフラインです。接続を確認して、もう一度お試しください。';

  @override
  String get commonEmpty => 'まだ何もありません。';

  @override
  String get langTitle => '言語';

  @override
  String get langEnglish => 'English';

  @override
  String get langArabic => 'العربية';

  @override
  String get langTurkish => 'Türkçe';

  @override
  String get langFrench => 'Français';

  @override
  String get authHeadline1 => 'アプリを作る。';

  @override
  String get authHeadline2 => '一緒に作る。';

  @override
  String get authPitch => '18,000人以上のアプリ制作者に参加。学んで、質問して、\n作ったものを公開しよう。';

  @override
  String get authBubbleNour => '今日ショップを公開しました';

  @override
  String get authBubbleAccepted => 'ベストアンサーに選ばれました';

  @override
  String get authBubblePoints => '+25ポイント';

  @override
  String get authBubbleChallenge => '冬のチャレンジ';

  @override
  String get authBubbleDays => '残り4日';

  @override
  String get authContinueApple => 'Appleで続ける';

  @override
  String get authContinueGoogle => 'Googleで続ける';

  @override
  String get authContinueYallapp => 'Yallappで続ける';

  @override
  String get authSignUpEmail => 'メールで登録';

  @override
  String get authAlreadyMember => 'アカウントをお持ちですか？';

  @override
  String get authLogIn => 'ログイン';

  @override
  String get authSignUpTitle => 'アカウントを作成';

  @override
  String get authSignUpLine => '18,000人以上のアプリ制作者と、学び、質問し、アプリを公開しましょう。';

  @override
  String get authLogInTitle => 'おかえりなさい';

  @override
  String get authLogInLine => 'Communityアカウントにログインしてください。';

  @override
  String get authName => 'お名前';

  @override
  String get authEmail => 'メール';

  @override
  String get authPassword => 'パスワード';

  @override
  String get authCreateAccount => 'アカウント作成';

  @override
  String get authForgot => 'パスワードをお忘れですか？';

  @override
  String get authResetSent => 'このメールアドレスのアカウントがある場合、再設定リンクをお送りします。';

  @override
  String get authResetTitle => 'パスワードの再設定';

  @override
  String get authSendLink => '再設定リンクを送信';

  @override
  String get authNoAccount => '初めての方';

  @override
  String get authOr => 'または';

  @override
  String get authNameNeeded => 'お名前を入力してください。';

  @override
  String get authEmailInvalid => '有効なメールアドレスを入力してください。';

  @override
  String get authPasswordShort => '8文字以上で入力してください。';

  @override
  String get authTerms => '続行すると、Communityのルールとプライバシーポリシーに同意したことになります。';

  @override
  String get authProviderNotReady =>
      'このビルドではこのログイン方法は設定されていません。当面はメールをご利用ください。';

  @override
  String get tabHome => 'ホーム';

  @override
  String get tabQa => 'Q&A';

  @override
  String get tabCreate => '作成';

  @override
  String get tabLearn => '学ぶ';

  @override
  String get tabGroups => 'グループ';

  @override
  String get headerMenu => 'メニュー';

  @override
  String get headerSearch => '検索';

  @override
  String get headerMessages => 'メッセージ';

  @override
  String get headerNotifications => '通知';

  @override
  String get headerProfile => 'プロフィール';

  @override
  String get homeMorning => 'おはようございます';

  @override
  String get homeAfternoon => 'こんにちは';

  @override
  String get homeEvening => 'こんばんは';

  @override
  String get homeRead => '読む';

  @override
  String get homeJoin => '今すぐ参加';

  @override
  String get homeStartTutorial => 'チュートリアルを開始';

  @override
  String homeAnswers(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '回答$count件',
    );
    return '$_temp0';
  }

  @override
  String get homeTeam => 'Yallappチーム';

  @override
  String get homeDays => '日';

  @override
  String get homeHours => '時間';

  @override
  String get homeMinutes => '分';

  @override
  String get homeStoryLive => '木曜ライブ';

  @override
  String get homeStoryTutorial => '新着チュートリアル';

  @override
  String get homeStoryShowcase => '作品紹介';

  @override
  String get homeStoryTip => '今日のヒント';

  @override
  String get homeStoryNews => '新着情報';

  @override
  String get homeFeedEmpty => 'コミュニティの質問とチュートリアルがここに表示されます。';

  @override
  String get menuCommunity => 'コミュニティ';

  @override
  String get menuHome => 'ホーム';

  @override
  String get menuQa => 'Q&A';

  @override
  String get menuTutorials => 'チュートリアル';

  @override
  String get menuAcademy => 'アカデミー';

  @override
  String get menuShowcase => '作品紹介';

  @override
  String get menuChallenges => 'チャレンジ';

  @override
  String get menuGroups => 'グループ';

  @override
  String get menuFriends => '友達';

  @override
  String get menuPros => 'プロ';

  @override
  String get menuEvents => 'イベント';

  @override
  String get menuYourGroups => '参加グループ';

  @override
  String get menuGroupsSoon => 'グループは今後のアップデートで公開します。';

  @override
  String get menuLight => 'ライト';

  @override
  String get menuDark => 'ダーク';

  @override
  String get menuSaved => '保存済み';

  @override
  String get menuSettings => '設定';

  @override
  String get menuLogOut => 'ログアウト';

  @override
  String menuPoints(int points) {
    final intl.NumberFormat pointsNumberFormat =
        intl.NumberFormat.decimalPattern(localeName);
    final String pointsString = pointsNumberFormat.format(points);

    return '${pointsString}pt';
  }

  @override
  String get createTitle => '作成';

  @override
  String get createAsk => '質問する';

  @override
  String get createAskLine => 'コミュニティとYallappチームから回答をもらえます。';

  @override
  String get createShowcase => 'アプリを紹介';

  @override
  String get createShowcaseLine => 'Yallappで作ったものを共有しましょう。';

  @override
  String get createChallenge => 'チャレンジに参加';

  @override
  String get createChallengeLine => 'テーマに沿って作って、受賞しよう。';

  @override
  String get profileTitle => 'プロフィール';

  @override
  String get profileEdit => 'プロフィールを編集';

  @override
  String get profileFollowers => 'フォロワー';

  @override
  String get profileFollowing => 'フォロー中';

  @override
  String get profileFriends => '友達';

  @override
  String get profilePoints => 'ポイント';

  @override
  String get profileAnswers => '回答';

  @override
  String get profileQuestions => '質問';

  @override
  String get profileBadges => 'バッジ';

  @override
  String get profileNoBadges => 'バッジはまだありません。回答、解説、制作で獲得できます。';

  @override
  String get profileBadgeGold => 'プロ開発者';

  @override
  String get profileBadgeGreen => '認証済み事業者';

  @override
  String get profileBadgeBlue => 'アクティブメンバー';

  @override
  String get profileSkills => 'スキル';

  @override
  String get profileApps => 'Yallappのアプリ';

  @override
  String get profileNoApps => '連携されたアプリはまだありません。';

  @override
  String get profileLinkYallapp => 'Yallappアカウントを連携';

  @override
  String get profileLinkLine => '作ったアプリを掲載し、バッジの対象になれます。';

  @override
  String get profileLinkOpened => '開いたページで連携を確認してから、戻ってください。';

  @override
  String profileJoined(String date) {
    return '登録日：$date';
  }

  @override
  String get profileBio => '自己紹介';

  @override
  String get profileName => '名前';

  @override
  String get profileUsername => 'ユーザー名';

  @override
  String get profileAddSkill => 'スキルを追加';

  @override
  String get profileChangePhoto => '写真を変更';

  @override
  String get profileSaved => 'プロフィールを保存しました。';

  @override
  String get profileTeam => 'Yallappチーム';

  @override
  String get socialFollow => 'フォロー';

  @override
  String get socialFollowingState => 'フォロー中';

  @override
  String get socialFollowsYou => 'フォローされています';

  @override
  String get socialAddFriend => '友達を追加';

  @override
  String get socialRequested => '申請中';

  @override
  String get socialAccept => '受け付ける';

  @override
  String get socialDecline => '辞退';

  @override
  String get socialFriendsState => '友達';

  @override
  String get socialRemoveFriend => '友達を削除';

  @override
  String get socialCancelRequest => '申請を取り消す';

  @override
  String get socialUnfollow => 'フォロー解除';

  @override
  String get socialBlock => 'ブロック';

  @override
  String get socialUnblock => 'ブロック解除';

  @override
  String socialBlockConfirm(String name) {
    return '$nameさんをブロックしますか？相手はあなたの投稿を見たりメッセージを送ったりできなくなり、あなたも相手の投稿が見られなくなります。';
  }

  @override
  String get socialBlockedNote => 'このメンバーをブロックしました。';

  @override
  String get socialReport => '報告する';

  @override
  String get socialReportTitle => '報告の理由は何ですか？';

  @override
  String get socialReasonSpam => 'スパムや広告';

  @override
  String get socialReasonHarassment => '嫌がらせやいじめ';

  @override
  String get socialReasonHate => 'ヘイトスピーチ';

  @override
  String get socialReasonMisinformation => '虚偽の情報';

  @override
  String get socialReasonImpersonation => 'なりすまし';

  @override
  String get socialReasonInappropriate => '不適切な内容';

  @override
  String get socialReasonOther => 'その他';

  @override
  String get socialReportNote => '補足はありますか？（任意）';

  @override
  String get socialReportSend => '報告を送信';

  @override
  String get socialReportSent => 'ありがとうございます。モデレーターが確認します。';

  @override
  String get socialFriendRequests => '友達申請';

  @override
  String get socialNoRequests => '友達申請はありません。';

  @override
  String get socialNoFollowers => 'フォロワーはまだいません。';

  @override
  String get socialNoFollowing => 'まだ誰もフォローしていません。';

  @override
  String get socialNoFriends => '友達はまだいません。';

  @override
  String get socialMore => '増やす';

  @override
  String get settingsTitle => '設定';

  @override
  String get settingsAccount => 'アカウント';

  @override
  String get settingsAppearance => '外観';

  @override
  String get settingsSystem => '端末の設定';

  @override
  String get settingsLight => 'ライト';

  @override
  String get settingsDark => 'ダーク';

  @override
  String get settingsBlocked => 'ブロックしたメンバー';

  @override
  String get settingsNoBlocked => 'ブロックしたメンバーはいません。';

  @override
  String get settingsYallapp => 'Yallappアカウント';

  @override
  String get settingsLinked => '連携済み';

  @override
  String get settingsNotLinked => '未連携';

  @override
  String get settingsLink => '連携する';

  @override
  String get settingsUnlink => '連携を解除';

  @override
  String get settingsUnlinkConfirm =>
      'Yallappアカウントの連携を解除しますか？プロフィールからアプリが削除され、アプリが必要なバッジもなくなります。';

  @override
  String get linkSuggestTitle => 'Yallappアカウントが見つかりました。連携しますか？';

  @override
  String linkSuggestNamed(String name) {
    return '$nameさんのYallappアカウントが見つかりました。連携しますか？';
  }

  @override
  String get linkSuggestLine => 'アプリがプロフィールに表示されます。';

  @override
  String get linkSuggestLink => '連携する';

  @override
  String get linkSuggestDismiss => '閉じる';

  @override
  String get linkSuggestDone => 'Yallappと連携しました。';

  @override
  String get settingsAbout => '概要';

  @override
  String get settingsPrivacy => 'プライバシーポリシー';

  @override
  String settingsVersion(String version) {
    return 'バージョン $version';
  }

  @override
  String get settingsLogOutConfirm => 'この端末でYallapp Communityからログアウトしますか？';

  @override
  String get savedEmpty => '保存した質問とチュートリアルがここに表示されます。';

  @override
  String get profileApply => '応募する';

  @override
  String get profileApplyLine => 'Yallappで5件以上のアプリをお持ちです。プロ開発者バッジを申請しましょう。';

  @override
  String get commonShowMore => 'もっと見る';

  @override
  String get settingsEmail => 'メール';

  @override
  String get settingsEmailUnconfirmed => '未確認';

  @override
  String get settingsResend => 'リンクを再送信';

  @override
  String get settingsResent => '送信しました。受信トレイを確認してください。';

  @override
  String get settingsDeleteAccount => 'アカウントを削除';

  @override
  String get settingsDeleteLine =>
      'プロフィール、フォロー、友達がすぐに削除されます。質問と回答は「退会したメンバー」として残ります。';

  @override
  String get settingsDeletePassword => 'パスワード';

  @override
  String get settingsDeleteConfirm => 'アカウントを削除';

  @override
  String get openingTag => 'アプリを作る。一緒に作る。';

  @override
  String get socialReasonMisleading => '誤解を招く内容や詐欺';

  @override
  String get qaTitle => 'Q&A';

  @override
  String get qaAskQuestion => '質問する';

  @override
  String qaViews(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '閲覧$count回',
    );
    return '$_temp0';
  }

  @override
  String qaAnswerCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '回答$count件',
      zero: '回答はありません',
    );
    return '$_temp0';
  }

  @override
  String qaReplyCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '返信$count件',
      zero: '返信',
    );
    return '$_temp0';
  }

  @override
  String get qaAccepted => '受付済み';

  @override
  String get qaOfficial => '公式';

  @override
  String get qaJustNow => '今';

  @override
  String qaMinutes(int count) {
    return '$count分';
  }

  @override
  String qaHours(int count) {
    return '$count時間';
  }

  @override
  String qaDays(int count) {
    return '$count日';
  }

  @override
  String qaAgo(String time) {
    return '$time前';
  }

  @override
  String get qaSave => '保存';

  @override
  String get qaSaved => '保存しました';

  @override
  String get qaVoteUp => '高評価';

  @override
  String get qaVoteDown => '低評価';

  @override
  String get qaAccept => 'この回答を採用';

  @override
  String get qaUnaccept => '採用を取り消す';

  @override
  String get qaWriteAnswer => '回答を書く';

  @override
  String get qaAnswerHint => 'うまくいった方法を共有しましょう…';

  @override
  String get qaPost => '投稿';

  @override
  String get qaReplyHint => '返信を書く…';

  @override
  String get qaPending => '審査待ちです。モデレーターが承認すると他の人に表示されます。';

  @override
  String qaTooShort(int count) {
    return '$count文字以上入力してください。';
  }

  @override
  String get qaOwnVote => '自分の投稿には投票できません。';

  @override
  String get qaReport => '報告する';

  @override
  String get qaRankNewcomer => 'ビギナー';

  @override
  String get qaRankMember => '会員';

  @override
  String get qaRankContributor => '貢献者';

  @override
  String get qaRankExpert => 'エキスパート';

  @override
  String get qaRankPro => 'プロ';

  @override
  String get qaFilterAll => 'すべて';

  @override
  String get qaFilterUnanswered => '未回答';

  @override
  String get qaFilterAnswered => '回答済み';

  @override
  String get qaFilterOfficial => '公式回答';

  @override
  String get qaFilterFollowing => 'フォロー中';

  @override
  String get qaSortActive => '活発';

  @override
  String get qaSortNewest => '新着';

  @override
  String get qaSortVotes => '票の多い順';

  @override
  String get qaEmpty => '質問はまだありません。最初の質問をしましょう。';

  @override
  String get qaAskTitleLabel => '質問';

  @override
  String get qaAskTitleHint => '〜するにはどうすれば…';

  @override
  String get qaAskBodyLabel => '詳細';

  @override
  String get qaAskBodyHint => '何をしたいか、何を試したかを書いてください。';

  @override
  String get qaAskSection => 'セクション';

  @override
  String get qaAskTags => 'タグ（5個まで）';

  @override
  String get qaAskLanguage => '言語';

  @override
  String get qaSimilarTitle => 'すでに質問されていませんか？';

  @override
  String get qaSimilarBody => '似た質問があります。回答が見つかるかもしれません。';

  @override
  String get qaAskSend => '質問を投稿';

  @override
  String get qaSearchHint => '質問とチュートリアルを検索';

  @override
  String qaSearchEmpty(String query) {
    return '「$query」に一致する結果はありません。';
  }

  @override
  String get qaSearchQuestions => '質問';

  @override
  String get qaSearchTutorials => 'チュートリアル';

  @override
  String get tutTitle => '学ぶ';

  @override
  String get tutSubtitle => 'Yallappチームの公式チュートリアル';

  @override
  String get tutArticle => '記事';

  @override
  String get tutVideo => '動画';

  @override
  String get tutAllKinds => 'すべて';

  @override
  String get tutLevelBeginner => '初級';

  @override
  String get tutLevelIntermediate => '中級';

  @override
  String get tutLevelAdvanced => '上級';

  @override
  String get tutAnyLevel => '全レベル';

  @override
  String get tutAnyLanguage => '全言語';

  @override
  String tutMinRead(int count) {
    return '$count分で読めます';
  }

  @override
  String get tutWatch => '動画を見る';

  @override
  String get tutOfficial => '公式';

  @override
  String get tutEmpty => 'チュートリアルはまだありません。';

  @override
  String get tutCannotOpen => '動画を開けませんでした。';

  @override
  String get verifyTitle => 'プロ開発者';

  @override
  String get verifyIntro =>
      'Yallappで5件以上のアプリを作ったメンバー向けのゴールドバッジです。Studio Marketのテンプレートも含まれます。';

  @override
  String get verifyNotLinked =>
      '先にYallappアカウントを連携してください。アプリはそこから取得するため、ご自身のアプリのみ対象です。';

  @override
  String get verifyLink => 'Yallappアカウントを連携';

  @override
  String verifyProgress(int count, int needed) {
    return 'アプリ$needed件中$count件';
  }

  @override
  String verifyNeedMore(int needed) {
    return 'Yallappアカウントのアプリが$needed件になると申請できます。';
  }

  @override
  String get verifyHasGold => 'あなたはプロ開発者です。名前の横にゴールドバッジが表示されます。';

  @override
  String get verifyPending => '申請を審査しています。結果はどちらの場合もお知らせします。';

  @override
  String verifySentOn(String date) {
    return '送信日：$date';
  }

  @override
  String get verifyRejected => '前回の申請は承認されませんでした。';

  @override
  String verifyReason(String reason) {
    return '理由：$reason';
  }

  @override
  String get verifyFullName => '氏名（身分証の記載どおり）';

  @override
  String get verifyIdProof => '本人確認書類';

  @override
  String get verifyIdProofHint => '身分証またはパスポートの写真。申請を審査するチームのみ閲覧します。';

  @override
  String get verifyPickId => '写真を選択';

  @override
  String get verifyChangeId => '変更';

  @override
  String get verifyPortfolio => 'ポートフォリオのリンク（5件まで）';

  @override
  String get verifyAddLink => 'リンクを追加';

  @override
  String get verifyApps => 'アプリ一覧';

  @override
  String get verifyAppsFrom => '連携したYallappアカウントから';

  @override
  String get verifyTemplate => 'テンプレート';

  @override
  String get verifySend => '依頼を送る';

  @override
  String get verifyNameNeeded => '氏名を入力してください。';

  @override
  String get verifyIdNeeded => '身分証の写真を追加してください。';

  @override
  String get verifyBadLink => 'リンクはhttps://で始めてください';

  @override
  String get verifySent => '送信しました。審査が終わりましたらお知らせします。';

  @override
  String get notifTitle => '通知';

  @override
  String get notifMarkAll => 'すべて既読にする';

  @override
  String get notifEmpty => '新しい通知はありません。回答、フォロー、バッジがここに表示されます。';

  @override
  String get notifUnread => '未読';

  @override
  String get notifAll => 'すべて';

  @override
  String get notifEmail => 'メールで受け取る内容';

  @override
  String get notifEmailBody => '通知は常にここに表示されます。メールでも受け取る項目を選んでください。';

  @override
  String get notifKindAnswer => '自分の質問への回答';

  @override
  String get notifKindAccepted => '自分の回答の採用';

  @override
  String get notifKindOfficial => '公式回答';

  @override
  String get notifKindFriend => '友達申請';

  @override
  String get notifKindFollow => '新しいフォロワー';

  @override
  String get notifKindBadge => 'バッジ';

  @override
  String get notifKindVerification => '自分の認証申請';

  @override
  String get notifKindOther => 'その他';

  @override
  String get qaSearchMembers => 'メンバー';

  @override
  String get qaSearchTags => 'タグ';

  @override
  String get qaAcceptShort => '受け付ける';

  @override
  String get feedForYou => 'あなたへのおすすめ';

  @override
  String get feedLatest => '最新';

  @override
  String get feedFollowing => 'フォロー中';

  @override
  String get feedFollowingEmpty => 'フォロー中のメンバーの投稿がここに表示されます。';

  @override
  String get postTitle => '投稿';

  @override
  String get postNew => '新規投稿';

  @override
  String get postHint => 'コミュニティに共有しましょう';

  @override
  String get postPublish => '投稿';

  @override
  String postPhotos(int n, int max) {
    return '写真$n／$max';
  }

  @override
  String get postVideo => '動画';

  @override
  String get postPickPoster => 'カバー写真を選択';

  @override
  String get postVideoReady => '動画とカバーの準備完了';

  @override
  String get postPending => '審査待ち';

  @override
  String get postMore => '増やす';

  @override
  String get postLike => 'いいね';

  @override
  String get postComments => 'コメント';

  @override
  String get postShare => '共有';

  @override
  String get postSave => '保存';

  @override
  String get postDelete => '削除';

  @override
  String get postDeleteConfirm => 'この投稿を削除しますか？';

  @override
  String get postReport => '報告する';

  @override
  String get postLinkCopied => 'リンクをコピーしました';

  @override
  String get postNoComments => 'コメントはまだありません。最初のコメントをどうぞ。';

  @override
  String get postReply => '返信';

  @override
  String postReplyingTo(String name) {
    return '$nameさんに返信中';
  }

  @override
  String get postCommentHint => 'コメントを書く';

  @override
  String get postSend => '送信';

  @override
  String get postSaved => '保存した投稿';

  @override
  String get createPost => '投稿を書く';

  @override
  String get createPostLine => '文章と、写真10枚までまたは動画';

  @override
  String get createStory => 'ストーリーを追加';

  @override
  String get createStoryLine => '24時間表示される写真か短い動画';

  @override
  String get storyYours => 'あなたのストーリー';

  @override
  String get storyAddPhoto => '写真';

  @override
  String get storyAddVideo => '短い動画';

  @override
  String get storyAdded => 'ストーリーは24時間公開されます';

  @override
  String storyViews(int n) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: '閲覧$n回',
    );
    return '$_temp0';
  }

  @override
  String get postSavedEmpty => '保存した投稿がここに表示されます。';

  @override
  String get msgNew => '新規メッセージ';

  @override
  String get msgEmpty => '会話はまだありません。プロフィールからメンバーにメッセージを送るか、ここで始めましょう。';

  @override
  String get msgDeleted => 'メッセージは削除されました';

  @override
  String get msgPhoto => '写真';

  @override
  String get msgStart => 'はじめる';

  @override
  String get msgGroupTitle => 'グループ名（任意）';

  @override
  String msgPickPeople(int n, int max) {
    return '$max人中$n人選択';
  }

  @override
  String get msgNotAllowed => 'このメンバーにはメッセージを送れません。';

  @override
  String get msgHint => 'メッセージ';

  @override
  String get msgSeen => '既読';

  @override
  String get msgMute => '通知をミュート';

  @override
  String get msgUnmute => '通知をオンにする';

  @override
  String get msgRename => 'グループ名を変更';

  @override
  String get msgReport => '会話を報告';

  @override
  String get msgLeave => 'グループを抜ける';

  @override
  String get msgHide => '会話を非表示';

  @override
  String get msgBlocked => 'この会話には返信できません。';

  @override
  String get msgMessage => 'メッセージ';

  @override
  String get groupCreate => '新しいグループ';

  @override
  String get groupDiscover => '見つける';

  @override
  String get groupNoneYet => '参加しているグループはまだありません。';

  @override
  String get groupAll => 'すべてのグループ';

  @override
  String groupMembers(int n) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: 'メンバー$n人',
    );
    return '$_temp0';
  }

  @override
  String get groupMembersTitle => 'メンバー';

  @override
  String get groupName => '名前';

  @override
  String get groupAbout => 'グループの内容';

  @override
  String get groupPrivate => '非公開';

  @override
  String get groupPublic => '公開';

  @override
  String get groupPrivateLine => '参加は申請制で、投稿はメンバーのみ閲覧できます。';

  @override
  String get groupPublicLine => '誰でも参加して閲覧できます。';

  @override
  String get groupCreateNotAllowed => 'お使いのアカウントではまだグループを作成できません。';

  @override
  String get groupJoin => '参加';

  @override
  String get groupAskToJoin => '参加を申請';

  @override
  String get groupRequested => '申請中';

  @override
  String get groupLeave => '中断';

  @override
  String get groupOwnerMustTransfer => '退会する前に、グループを別のメンバーに引き継いでください。';

  @override
  String get groupWrite => 'グループに投稿';

  @override
  String get groupJoinToRead => '非公開グループです。参加すると投稿を読めます。';

  @override
  String get groupNoPosts => '投稿はまだありません。';

  @override
  String get groupCover => 'カバーを変更';

  @override
  String get groupRequests => '参加申請';

  @override
  String get groupDecline => '辞退';

  @override
  String get groupOwner => 'オーナー';

  @override
  String get groupModerator => 'モデレーター';

  @override
  String get groupMakeModerator => 'モデレーターにする';

  @override
  String get groupMakeMember => '一般メンバーに戻す';

  @override
  String get groupHandOver => 'グループを引き継ぐ';

  @override
  String get groupRemove => 'グループから削除';

  @override
  String get pushTitle => 'プッシュ通知';

  @override
  String get pushBody => '端末に届く内容を選んでください。アプリ内の一覧とメールの設定は変わりません。';

  @override
  String get pushOpen => '開く';

  @override
  String get pushKindMessage => 'メッセージ';

  @override
  String get pushKindComment => '自分の投稿へのコメント';

  @override
  String get pushKindReply => '自分のコメントへの返信';

  @override
  String get pushKindLike => '自分の投稿へのいいね';

  @override
  String get pushKindGroup => 'グループの申請と招待';

  @override
  String get showcaseTitle => '作品紹介';

  @override
  String get showcaseAll => 'すべて';

  @override
  String get showcaseNewest => '新着';

  @override
  String get showcaseMostLiked => 'いいねの多い順';

  @override
  String get showcaseTypeStore => 'ショップ';

  @override
  String get showcaseTypeAcademy => 'アカデミー';

  @override
  String get showcaseTypeBooking => '予約';

  @override
  String get showcaseMadeWith => 'Yallappで作成';

  @override
  String get showcaseLike => 'いいね';

  @override
  String get showcaseLiked => 'いいね済み';

  @override
  String get showcaseAppStore => 'App Store';

  @override
  String get showcasePlay => 'Google Play';

  @override
  String get showcaseWebsite => 'ウェブサイト';

  @override
  String get showcaseEmpty => 'アプリはまだありません。';

  @override
  String get academyTitle => 'アカデミー';

  @override
  String get academyLocked => 'ロック中';

  @override
  String get academyLockedNote => 'このコースはお使いのアカウントではまだ利用できません。';

  @override
  String get academyFree => '受講可能';

  @override
  String get academyComplete => '完了にする';

  @override
  String get academyDone => '完了';

  @override
  String get academyWatch => 'レッスンを見る';

  @override
  String get academyCertificate => 'あなたの修了証';

  @override
  String get academyEmpty => 'コースはまだありません。';

  @override
  String get challengesTitle => 'チャレンジ';

  @override
  String get challengeUpcoming => '今後の予定';

  @override
  String get challengeOpen => '募集中';

  @override
  String get challengeVoting => '投票受付中';

  @override
  String get challengeClosed => '終了';

  @override
  String get challengeRules => 'ルール';

  @override
  String get challengeEntriesTitle => '応募作品';

  @override
  String get challengeWinners => '受賞者';

  @override
  String get challengeVote => '投票する';

  @override
  String get challengeVoted => '投票済み';

  @override
  String get challengeEnter => 'リンクで応募';

  @override
  String get challengeEnterHint => 'アプリへのリンク';

  @override
  String get challengeEntered => '応募しました';

  @override
  String get challengeSend => '送信';

  @override
  String get challengeEmpty => '開催中のチャレンジはありません。';

  @override
  String get challengeCardTitle => '今週のチャレンジ';

  @override
  String get boardTitle => 'ランキング';

  @override
  String get boardWeek => '今週';

  @override
  String get boardAll => '全期間';

  @override
  String get prosTitle => 'プロ';

  @override
  String get proAvailable => '対応可能';

  @override
  String get proBusy => '多忙';

  @override
  String get proUnavailable => '依頼受付停止中';

  @override
  String get proAvailableOnly => '今すぐ対応可能';

  @override
  String get proServices => 'サービス';

  @override
  String get proPortfolio => 'ポートフォリオ';

  @override
  String get proSkills => 'スキル';

  @override
  String get proHire => '仕事を依頼';

  @override
  String get proHireHint => '何が必要ですか？10文字以上で入力してください。';

  @override
  String get proHireSent => '送信しました。プロとの会話が始まりました。';

  @override
  String get proDirect => '仕事の内容と条件はプロと直接取り決めます。';

  @override
  String get prosEmpty => 'プロはまだいません。';

  @override
  String get jobsTitle => '求人';

  @override
  String get jobRemote => 'リモート';

  @override
  String get jobFullTime => 'フルタイム';

  @override
  String get jobPartTime => 'パートタイム';

  @override
  String get jobContract => '契約';

  @override
  String get jobFreelance => 'フリーランス';

  @override
  String get jobInternship => 'インターン';

  @override
  String get jobApply => '応募する';

  @override
  String get jobApplyHint => 'メッセージ（10文字以上）';

  @override
  String get jobApplied => '応募しました';

  @override
  String get jobApplicantsTitle => '応募者';

  @override
  String get jobsEmpty => '現在、求人はありません。';

  @override
  String get eventsTitle => 'イベント';

  @override
  String get eventAll => 'すべて';

  @override
  String get eventLive => 'ライブ';

  @override
  String get eventLiveNow => 'ライブ配信中';

  @override
  String get eventOnline => 'オンライン';

  @override
  String get eventInPerson => '会場開催';

  @override
  String get eventFree => '無料';

  @override
  String get eventRsvp => '参加する';

  @override
  String get eventGoing => '参加予定';

  @override
  String get eventNotGoing => '参加しない';

  @override
  String get eventCalendar => 'カレンダーに追加';

  @override
  String get eventJoin => '参加';

  @override
  String get eventWatch => '視聴する';

  @override
  String get eventReplay => '録画を見る';

  @override
  String get eventCancelled => '中止';

  @override
  String get eventComments => 'コメント';

  @override
  String get eventCommentHint => '何か書いてみましょう';

  @override
  String get eventsEmpty => '予定されているイベントはありません。';

  @override
  String showcaseLikes(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'いいね$count件',
    );
    return '$_temp0';
  }

  @override
  String academyLessons(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$countレッスン',
    );
    return '$_temp0';
  }

  @override
  String academyMinutes(int count) {
    return '$count分';
  }

  @override
  String academyProgress(int count) {
    return '$count%完了';
  }

  @override
  String challengeEntries(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '応募$count件',
    );
    return '$_temp0';
  }

  @override
  String challengeReward(int count) {
    return '$countポイント';
  }

  @override
  String challengeVotes(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count票',
    );
    return '$_temp0';
  }

  @override
  String boardPoints(int count) {
    return '${count}pt';
  }

  @override
  String proReviews(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: 'レビュー$count件',
    );
    return '$_temp0';
  }

  @override
  String proDone(int count) {
    return '$count件完了';
  }

  @override
  String jobApplicants(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '応募者$count人',
    );
    return '$_temp0';
  }

  @override
  String eventGoingCount(int count) {
    return '$count人が参加予定';
  }

  @override
  String boardYou(int rank, int points) {
    return 'あなた：$rank位・${points}pt';
  }

  @override
  String jobBudget(String budget) {
    return '予算：$budget';
  }

  @override
  String challengeEnds(String date) {
    return '$date終了';
  }

  @override
  String get profilePosts => '投稿';
}
