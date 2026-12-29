// ignore: unused_import
import 'package:intl/intl.dart' as intl;

import 'app_localizations.dart';

// ignore_for_file: type=lint

/// The translations for Chinese (`zh`).
class AppLocalizationsZh extends AppLocalizations {
  AppLocalizationsZh([String locale = 'zh']) : super(locale);

  @override
  String get appName => 'Yallapp Community';

  @override
  String get commonComingSoon => '即将推出';

  @override
  String get commonComingSoonBody => '我们正在开发此功能，将在后续更新中推出。';

  @override
  String get commonOk => '好';

  @override
  String get commonCancel => '取消';

  @override
  String get commonSave => '保存';

  @override
  String get commonRetry => '重试';

  @override
  String get commonClose => '关闭';

  @override
  String get commonBack => '返回';

  @override
  String get commonSeeAll => '查看全部';

  @override
  String get commonError => '出了点问题，请重试。';

  @override
  String get commonOffline => '您已离线。请检查网络后重试。';

  @override
  String get commonEmpty => '这里还没有内容。';

  @override
  String get langTitle => '语言';

  @override
  String get langEnglish => 'English';

  @override
  String get langArabic => 'العربية';

  @override
  String get langTurkish => 'Türkçe';

  @override
  String get langFrench => 'Français';

  @override
  String get authHeadline1 => '做应用。';

  @override
  String get authHeadline2 => '一起做。';

  @override
  String get authPitch => '加入 18,000+ 应用开发者。学习、提问，\n展示您的作品。';

  @override
  String get authBubbleNour => '今天上线了我的店铺';

  @override
  String get authBubbleAccepted => '回答已被采纳';

  @override
  String get authBubblePoints => '+25 积分';

  @override
  String get authBubbleChallenge => '冬季挑战赛';

  @override
  String get authBubbleDays => '还剩 4 天';

  @override
  String get authContinueApple => '通过 Apple 继续';

  @override
  String get authContinueGoogle => '通过 Google 继续';

  @override
  String get authContinueYallapp => '通过 Yallapp 继续';

  @override
  String get authSignUpEmail => '用邮箱注册';

  @override
  String get authAlreadyMember => '已经是成员？';

  @override
  String get authLogIn => '登录';

  @override
  String get authSignUpTitle => '创建账户';

  @override
  String get authSignUpLine => '与 18,000+ 应用开发者一起学习、提问、展示应用。';

  @override
  String get authLogInTitle => '欢迎回来';

  @override
  String get authLogInLine => '登录您的社区账户。';

  @override
  String get authName => '您的姓名';

  @override
  String get authEmail => '邮箱';

  @override
  String get authPassword => '密码';

  @override
  String get authCreateAccount => '创建账户';

  @override
  String get authForgot => '忘记密码？';

  @override
  String get authResetSent => '如果该邮箱已注册账户，重置链接已发送。';

  @override
  String get authResetTitle => '重置密码';

  @override
  String get authSendLink => '发送重置链接';

  @override
  String get authNoAccount => '第一次来？';

  @override
  String get authOr => '或';

  @override
  String get authNameNeeded => '请输入您的姓名。';

  @override
  String get authEmailInvalid => '请输入有效的邮箱。';

  @override
  String get authPasswordShort => '请至少使用 8 个字符。';

  @override
  String get authTerms => '继续即表示您同意社区规则和隐私政策。';

  @override
  String get authProviderNotReady => '此版本未设置该登录方式，请先使用邮箱。';

  @override
  String get tabHome => '首页';

  @override
  String get tabQa => '问答';

  @override
  String get tabCreate => '创建';

  @override
  String get tabLearn => '学习';

  @override
  String get tabGroups => '小组';

  @override
  String get headerMenu => '菜单';

  @override
  String get headerSearch => '搜索';

  @override
  String get headerMessages => '消息';

  @override
  String get headerNotifications => '通知';

  @override
  String get headerProfile => '您的主页';

  @override
  String get homeMorning => '早上好';

  @override
  String get homeAfternoon => '下午好';

  @override
  String get homeEvening => '晚上好';

  @override
  String get homeRead => '阅读';

  @override
  String get homeJoin => '立即加入';

  @override
  String get homeStartTutorial => '开始教程';

  @override
  String homeAnswers(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count 个回答',
    );
    return '$_temp0';
  }

  @override
  String get homeTeam => 'Yallapp 团队';

  @override
  String get homeDays => '天';

  @override
  String get homeHours => '小时';

  @override
  String get homeMinutes => '分钟';

  @override
  String get homeStoryLive => '周四直播';

  @override
  String get homeStoryTutorial => '新教程';

  @override
  String get homeStoryShowcase => '作品秀';

  @override
  String get homeStoryTip => '每日技巧';

  @override
  String get homeStoryNews => '新动态';

  @override
  String get homeFeedEmpty => '社区的问题和教程会显示在这里。';

  @override
  String get menuCommunity => '社区';

  @override
  String get menuHome => '首页';

  @override
  String get menuQa => '问答';

  @override
  String get menuTutorials => '教程';

  @override
  String get menuAcademy => '学院';

  @override
  String get menuShowcase => '作品秀';

  @override
  String get menuChallenges => '挑战赛';

  @override
  String get menuGroups => '小组';

  @override
  String get menuFriends => '好友';

  @override
  String get menuPros => '专业人士';

  @override
  String get menuEvents => '活动';

  @override
  String get menuYourGroups => '您的小组';

  @override
  String get menuGroupsSoon => '群组功能将在后续更新中推出。';

  @override
  String get menuLight => '浅色';

  @override
  String get menuDark => '深色';

  @override
  String get menuSaved => '已收藏';

  @override
  String get menuSettings => '设置';

  @override
  String get menuLogOut => '退出登录';

  @override
  String menuPoints(int points) {
    final intl.NumberFormat pointsNumberFormat =
        intl.NumberFormat.decimalPattern(localeName);
    final String pointsString = pointsNumberFormat.format(points);

    return '$pointsString 分';
  }

  @override
  String get createTitle => '创建';

  @override
  String get createAsk => '提问';

  @override
  String get createAskLine => '向社区和 Yallapp 团队寻求解答。';

  @override
  String get createShowcase => '展示您的应用';

  @override
  String get createShowcaseLine => '分享您用 Yallapp 做出的作品。';

  @override
  String get createChallenge => '参加挑战赛';

  @override
  String get createChallengeLine => '按主题创作，赢取奖励。';

  @override
  String get profileTitle => '个人主页';

  @override
  String get profileEdit => '编辑个人资料';

  @override
  String get profileFollowers => '粉丝';

  @override
  String get profileFollowing => '关注';

  @override
  String get profileFriends => '好友';

  @override
  String get profilePoints => '积分';

  @override
  String get profileAnswers => '回答';

  @override
  String get profileQuestions => '问题';

  @override
  String get profileBadges => '徽章';

  @override
  String get profileNoBadges => '还没有徽章。回答、教学、创作即可获得。';

  @override
  String get profileBadgeGold => '专业开发者';

  @override
  String get profileBadgeGreen => '认证企业';

  @override
  String get profileBadgeBlue => '活跃成员';

  @override
  String get profileSkills => '技能';

  @override
  String get profileApps => 'Yallapp 上的应用';

  @override
  String get profileNoApps => '尚未关联任何应用。';

  @override
  String get profileLinkYallapp => '关联您的 Yallapp 账户';

  @override
  String get profileLinkLine => '展示您做的应用，并获得徽章申请资格。';

  @override
  String get profileLinkOpened => '在打开的页面上确认关联，然后返回。';

  @override
  String profileJoined(String date) {
    return '$date 加入';
  }

  @override
  String get profileBio => '简介';

  @override
  String get profileName => '名称';

  @override
  String get profileUsername => '用户名';

  @override
  String get profileAddSkill => '添加技能';

  @override
  String get profileChangePhoto => '更换头像';

  @override
  String get profileSaved => '资料已保存。';

  @override
  String get profileTeam => 'Yallapp 团队';

  @override
  String get socialFollow => '关注';

  @override
  String get socialFollowingState => '已关注';

  @override
  String get socialFollowsYou => '关注了您';

  @override
  String get socialAddFriend => '加好友';

  @override
  String get socialRequested => '已发送请求';

  @override
  String get socialAccept => '接单';

  @override
  String get socialDecline => '拒绝';

  @override
  String get socialFriendsState => '好友';

  @override
  String get socialRemoveFriend => '删除好友';

  @override
  String get socialCancelRequest => '取消请求';

  @override
  String get socialUnfollow => '取消关注';

  @override
  String get socialBlock => '拉黑';

  @override
  String get socialUnblock => '解除拉黑';

  @override
  String socialBlockConfirm(String name) {
    return '要屏蔽 $name 吗？对方将看不到您的帖子，也无法给您发消息，您也看不到对方的内容。';
  }

  @override
  String get socialBlockedNote => '您已屏蔽该成员。';

  @override
  String get socialReport => '举报';

  @override
  String get socialReportTitle => '举报原因是什么？';

  @override
  String get socialReasonSpam => '垃圾信息或广告';

  @override
  String get socialReasonHarassment => '骚扰或欺凌';

  @override
  String get socialReasonHate => '仇恨言论';

  @override
  String get socialReasonMisinformation => '虚假信息';

  @override
  String get socialReasonImpersonation => '冒充他人';

  @override
  String get socialReasonInappropriate => '不当内容';

  @override
  String get socialReasonOther => '其他';

  @override
  String get socialReportNote => '还有要补充的吗？（选填）';

  @override
  String get socialReportSend => '提交举报';

  @override
  String get socialReportSent => '谢谢。版主会进行审核。';

  @override
  String get socialFriendRequests => '好友请求';

  @override
  String get socialNoRequests => '没有好友请求。';

  @override
  String get socialNoFollowers => '还没有粉丝。';

  @override
  String get socialNoFollowing => '还没有关注任何人。';

  @override
  String get socialNoFriends => '还没有好友。';

  @override
  String get socialMore => '增加';

  @override
  String get settingsTitle => '设置';

  @override
  String get settingsAccount => '账户';

  @override
  String get settingsAppearance => '外观';

  @override
  String get settingsSystem => '跟随手机';

  @override
  String get settingsLight => '浅色';

  @override
  String get settingsDark => '深色';

  @override
  String get settingsBlocked => '已屏蔽的成员';

  @override
  String get settingsNoBlocked => '您还没有屏蔽任何人。';

  @override
  String get settingsYallapp => 'Yallapp 账户';

  @override
  String get settingsLinked => '已关联';

  @override
  String get settingsNotLinked => '未关联';

  @override
  String get settingsLink => '关联';

  @override
  String get settingsUnlink => '解除关联';

  @override
  String get settingsUnlinkConfirm =>
      '要解除 Yallapp 账户关联吗？您的应用将从主页移除，依赖应用的徽章也会消失。';

  @override
  String get linkSuggestTitle => '找到了您的 Yallapp 账户。要关联吗？';

  @override
  String linkSuggestNamed(String name) {
    return '找到了您的 Yallapp 账户：$name。要关联吗？';
  }

  @override
  String get linkSuggestLine => '您的应用将显示在主页上。';

  @override
  String get linkSuggestLink => '关联';

  @override
  String get linkSuggestDismiss => '忽略';

  @override
  String get linkSuggestDone => '已关联 Yallapp。';

  @override
  String get settingsAbout => '关于';

  @override
  String get settingsPrivacy => '隐私政策';

  @override
  String settingsVersion(String version) {
    return '版本 $version';
  }

  @override
  String get settingsLogOutConfirm => '要在此手机上退出 Yallapp Community 吗？';

  @override
  String get savedEmpty => '您收藏的问题和教程会显示在这里。';

  @override
  String get profileApply => '申请';

  @override
  String get profileApplyLine => '您在 Yallapp 上有 5 个以上应用。申请专业开发者徽章吧。';

  @override
  String get commonShowMore => '显示更多';

  @override
  String get settingsEmail => '邮箱';

  @override
  String get settingsEmailUnconfirmed => '未验证';

  @override
  String get settingsResend => '重新发送链接';

  @override
  String get settingsResent => '已发送。请查看收件箱。';

  @override
  String get settingsDeleteAccount => '删除账户';

  @override
  String get settingsDeleteLine =>
      '这将立即删除您的个人资料、关注和好友。您的问题和回答会保留，显示为来自“已注销成员”。';

  @override
  String get settingsDeletePassword => '您的密码';

  @override
  String get settingsDeleteConfirm => '删除我的账户';

  @override
  String get openingTag => '做应用，一起做。';

  @override
  String get socialReasonMisleading => '误导或诈骗';

  @override
  String get qaTitle => '问答';

  @override
  String get qaAskQuestion => '提问';

  @override
  String qaViews(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count 次浏览',
    );
    return '$_temp0';
  }

  @override
  String qaAnswerCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count 个回答',
      zero: '暂无回答',
    );
    return '$_temp0';
  }

  @override
  String qaReplyCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count 条回复',
      zero: '回复',
    );
    return '$_temp0';
  }

  @override
  String get qaAccepted => '已接单';

  @override
  String get qaOfficial => '官方';

  @override
  String get qaJustNow => '刚刚';

  @override
  String qaMinutes(int count) {
    return '$count 分钟';
  }

  @override
  String qaHours(int count) {
    return '$count 小时';
  }

  @override
  String qaDays(int count) {
    return '$count 天';
  }

  @override
  String qaAgo(String time) {
    return '$time前';
  }

  @override
  String get qaSave => '保存';

  @override
  String get qaSaved => '已保存';

  @override
  String get qaVoteUp => '赞同';

  @override
  String get qaVoteDown => '反对';

  @override
  String get qaAccept => '采纳此回答';

  @override
  String get qaUnaccept => '取消采纳';

  @override
  String get qaWriteAnswer => '写回答';

  @override
  String get qaAnswerHint => '分享对您有效的方法…';

  @override
  String get qaPost => '发布';

  @override
  String get qaReplyHint => '写回复…';

  @override
  String get qaPending => '等待审核。版主批准后其他人才能看到。';

  @override
  String qaTooShort(int count) {
    return '请至少输入 $count 个字符。';
  }

  @override
  String get qaOwnVote => '不能给自己的帖子投票。';

  @override
  String get qaReport => '举报';

  @override
  String get qaRankNewcomer => '新人';

  @override
  String get qaRankMember => '会员';

  @override
  String get qaRankContributor => '贡献者';

  @override
  String get qaRankExpert => '专家';

  @override
  String get qaRankPro => 'Pro';

  @override
  String get qaFilterAll => '全部';

  @override
  String get qaFilterUnanswered => '未回答';

  @override
  String get qaFilterAnswered => '已回答';

  @override
  String get qaFilterOfficial => '官方回答';

  @override
  String get qaFilterFollowing => '已关注';

  @override
  String get qaSortActive => '活跃';

  @override
  String get qaSortNewest => '最新';

  @override
  String get qaSortVotes => '票数最多';

  @override
  String get qaEmpty => '这里还没有问题。来提第一个吧。';

  @override
  String get qaAskTitleLabel => '您的问题';

  @override
  String get qaAskTitleHint => '如何…';

  @override
  String get qaAskBodyLabel => '详情';

  @override
  String get qaAskBodyHint => '您想实现什么？尝试过哪些方法？';

  @override
  String get qaAskSection => '版块';

  @override
  String get qaAskTags => '标签（最多 5 个）';

  @override
  String get qaAskLanguage => '语言';

  @override
  String get qaSimilarTitle => '已经有人问过？';

  @override
  String get qaSimilarBody => '这些问题与您的相似，其中或许已有答案。';

  @override
  String get qaAskSend => '发布问题';

  @override
  String get qaSearchHint => '搜索问题和教程';

  @override
  String qaSearchEmpty(String query) {
    return '没有与“$query”匹配的结果。';
  }

  @override
  String get qaSearchQuestions => '问题';

  @override
  String get qaSearchTutorials => '教程';

  @override
  String get tutTitle => '学习';

  @override
  String get tutSubtitle => 'Yallapp 团队的官方教程';

  @override
  String get tutArticle => '文章';

  @override
  String get tutVideo => '视频';

  @override
  String get tutAllKinds => '全部';

  @override
  String get tutLevelBeginner => '入门';

  @override
  String get tutLevelIntermediate => '中级';

  @override
  String get tutLevelAdvanced => '高级';

  @override
  String get tutAnyLevel => '全部难度';

  @override
  String get tutAnyLanguage => '全部语言';

  @override
  String tutMinRead(int count) {
    return '阅读约 $count 分钟';
  }

  @override
  String get tutWatch => '观看视频';

  @override
  String get tutOfficial => '官方';

  @override
  String get tutEmpty => '这里还没有教程。';

  @override
  String get tutCannotOpen => '无法打开视频。';

  @override
  String get verifyTitle => '专业开发者';

  @override
  String get verifyIntro =>
      '用 Yallapp 做过 5 个及以上应用的成员可获得金色徽章。Studio Market 模板也计算在内。';

  @override
  String get verifyNotLinked => '请先关联您的 Yallapp 账户。应用信息来自该账户，因此只计算您自己的应用。';

  @override
  String get verifyLink => '关联我的 Yallapp 账户';

  @override
  String verifyProgress(int count, int needed) {
    return '应用 $count/$needed';
  }

  @override
  String verifyNeedMore(int needed) {
    return '您的 Yallapp 账户达到 $needed 个应用后即可申请。';
  }

  @override
  String get verifyHasGold => '您已是专业开发者。金色徽章会显示在您的名字旁。';

  @override
  String get verifyPending => '我们正在审核您的申请，无论结果如何都会通知您。';

  @override
  String verifySentOn(String date) {
    return '$date 提交';
  }

  @override
  String get verifyRejected => '您上次的申请未通过。';

  @override
  String verifyReason(String reason) {
    return '原因：$reason';
  }

  @override
  String get verifyFullName => '全名（与证件一致）';

  @override
  String get verifyIdProof => '身份证明';

  @override
  String get verifyIdProofHint => '身份证或护照照片。仅审核您申请的团队可见。';

  @override
  String get verifyPickId => '选择照片';

  @override
  String get verifyChangeId => '更换';

  @override
  String get verifyPortfolio => '作品集链接（最多 5 个）';

  @override
  String get verifyAddLink => '添加链接';

  @override
  String get verifyApps => '您的应用';

  @override
  String get verifyAppsFrom => '来自您关联的 Yallapp 账户';

  @override
  String get verifyTemplate => '模板';

  @override
  String get verifySend => '提交需求';

  @override
  String get verifyNameNeeded => '请填写您的全名。';

  @override
  String get verifyIdNeeded => '请添加您的证件照片。';

  @override
  String get verifyBadLink => '链接须以 https:// 开头';

  @override
  String get verifySent => '已发送。审核完成后我们会通知您。';

  @override
  String get notifTitle => '通知';

  @override
  String get notifMarkAll => '全部标为已读';

  @override
  String get notifEmpty => '暂无新内容。回答、关注和徽章会显示在这里。';

  @override
  String get notifUnread => '未读';

  @override
  String get notifAll => '全部';

  @override
  String get notifEmail => '通过邮件通知我';

  @override
  String get notifEmailBody => '通知始终显示在这里。选择哪些同时发送邮件。';

  @override
  String get notifKindAnswer => '我的问题有回答';

  @override
  String get notifKindAccepted => '我的回答被采纳';

  @override
  String get notifKindOfficial => '官方回答';

  @override
  String get notifKindFriend => '好友请求';

  @override
  String get notifKindFollow => '新粉丝';

  @override
  String get notifKindBadge => '徽章';

  @override
  String get notifKindVerification => '我的认证申请';

  @override
  String get notifKindOther => '其他';

  @override
  String get qaSearchMembers => '成员';

  @override
  String get qaSearchTags => '标签';

  @override
  String get qaAcceptShort => '接单';

  @override
  String get feedForYou => '为您推荐';

  @override
  String get feedLatest => '最新';

  @override
  String get feedFollowing => '关注';

  @override
  String get feedFollowingEmpty => '您关注成员的帖子会显示在这里。';

  @override
  String get postTitle => '帖子';

  @override
  String get postNew => '发新帖';

  @override
  String get postHint => '与社区分享点什么';

  @override
  String get postPublish => '发布';

  @override
  String postPhotos(int n, int max) {
    return '照片 $n/$max';
  }

  @override
  String get postVideo => '视频';

  @override
  String get postPickPoster => '选择封面照片';

  @override
  String get postVideoReady => '视频和封面已就绪';

  @override
  String get postPending => '等待审核';

  @override
  String get postMore => '增加';

  @override
  String get postLike => '赞';

  @override
  String get postComments => '评论';

  @override
  String get postShare => '分享';

  @override
  String get postSave => '保存';

  @override
  String get postDelete => '删除';

  @override
  String get postDeleteConfirm => '要删除此帖子吗？';

  @override
  String get postReport => '举报';

  @override
  String get postLinkCopied => '链接已复制';

  @override
  String get postNoComments => '还没有评论。来抢沙发吧。';

  @override
  String get postReply => '回复';

  @override
  String postReplyingTo(String name) {
    return '回复 $name';
  }

  @override
  String get postCommentHint => '写评论';

  @override
  String get postSend => '发送';

  @override
  String get postSaved => '收藏的帖子';

  @override
  String get createPost => '写帖子';

  @override
  String get createPostLine => '文字，加最多 10 张照片或一个视频';

  @override
  String get createStory => '添加限时动态';

  @override
  String get createStoryLine => '发布 24 小时的照片或短视频';

  @override
  String get storyYours => '您的限时动态';

  @override
  String get storyAddPhoto => '照片';

  @override
  String get storyAddVideo => '短视频';

  @override
  String get storyAdded => '您的限时动态将展示 24 小时';

  @override
  String storyViews(int n) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: '$n 次浏览',
    );
    return '$_temp0';
  }

  @override
  String get postSavedEmpty => '您收藏的帖子会显示在这里。';

  @override
  String get msgNew => '新消息';

  @override
  String get msgEmpty => '还没有会话。可从成员主页给对方发消息，或在这里发起。';

  @override
  String get msgDeleted => '消息已删除';

  @override
  String get msgPhoto => '照片';

  @override
  String get msgStart => '开始';

  @override
  String get msgGroupTitle => '群名称（选填）';

  @override
  String msgPickPeople(int n, int max) {
    return '已选 $n/$max';
  }

  @override
  String get msgNotAllowed => '您无法给该成员发消息。';

  @override
  String get msgHint => '留言';

  @override
  String get msgSeen => '已读';

  @override
  String get msgMute => '关闭消息提醒';

  @override
  String get msgUnmute => '开启通知';

  @override
  String get msgRename => '重命名群组';

  @override
  String get msgReport => '举报会话';

  @override
  String get msgLeave => '退出拼团';

  @override
  String get msgHide => '隐藏会话';

  @override
  String get msgBlocked => '您无法回复此会话。';

  @override
  String get msgMessage => '发消息';

  @override
  String get groupCreate => '新建群组';

  @override
  String get groupDiscover => '发现';

  @override
  String get groupNoneYet => '您还没有加入任何群组。';

  @override
  String get groupAll => '全部群组';

  @override
  String groupMembers(int n) {
    String _temp0 = intl.Intl.pluralLogic(
      n,
      locale: localeName,
      other: '$n 位成员',
    );
    return '$_temp0';
  }

  @override
  String get groupMembersTitle => '成员';

  @override
  String get groupName => '名称';

  @override
  String get groupAbout => '群组主题';

  @override
  String get groupPrivate => '私密';

  @override
  String get groupPublic => '公开';

  @override
  String get groupPrivateLine => '需申请加入；仅成员可见帖子。';

  @override
  String get groupPublicLine => '任何人都可加入和阅读。';

  @override
  String get groupCreateNotAllowed => '您的账户暂未开放创建群组。';

  @override
  String get groupJoin => '加入';

  @override
  String get groupAskToJoin => '申请加入';

  @override
  String get groupRequested => '已发送请求';

  @override
  String get groupLeave => '退出';

  @override
  String get groupOwnerMustTransfer => '退出前请先将群组移交给其他成员。';

  @override
  String get groupWrite => '在群组中发言';

  @override
  String get groupJoinToRead => '这是私密群组。加入后才能查看帖子。';

  @override
  String get groupNoPosts => '还没有帖子。';

  @override
  String get groupCover => '更换封面';

  @override
  String get groupRequests => '加入申请';

  @override
  String get groupDecline => '拒绝';

  @override
  String get groupOwner => '店主';

  @override
  String get groupModerator => '版主';

  @override
  String get groupMakeModerator => '设为版主';

  @override
  String get groupMakeMember => '改回普通成员';

  @override
  String get groupHandOver => '移交群组';

  @override
  String get groupRemove => '移出群组';

  @override
  String get pushTitle => '推送通知';

  @override
  String get pushBody => '选择推送到手机的内容。应用内列表和邮件设置保持不变。';

  @override
  String get pushOpen => '打开';

  @override
  String get pushKindMessage => '消息';

  @override
  String get pushKindComment => '我帖子的评论';

  @override
  String get pushKindReply => '我评论的回复';

  @override
  String get pushKindLike => '我帖子收到的赞';

  @override
  String get pushKindGroup => '群组申请和邀请';

  @override
  String get showcaseTitle => '作品秀';

  @override
  String get showcaseAll => '全部';

  @override
  String get showcaseNewest => '最新';

  @override
  String get showcaseMostLiked => '最多赞';

  @override
  String get showcaseTypeStore => '商店';

  @override
  String get showcaseTypeAcademy => '学院课程';

  @override
  String get showcaseTypeBooking => '订单';

  @override
  String get showcaseMadeWith => '由 Yallapp 制作';

  @override
  String get showcaseLike => '赞';

  @override
  String get showcaseLiked => '已赞';

  @override
  String get showcaseAppStore => 'App Store';

  @override
  String get showcasePlay => 'Google Play';

  @override
  String get showcaseWebsite => '网站';

  @override
  String get showcaseEmpty => '这里还没有应用。';

  @override
  String get academyTitle => '学院';

  @override
  String get academyLocked => '未解锁';

  @override
  String get academyLockedNote => '此课程尚未对您的账户开放。';

  @override
  String get academyFree => '可学习';

  @override
  String get academyComplete => '标记为完成';

  @override
  String get academyDone => '完成';

  @override
  String get academyWatch => '观看课时';

  @override
  String get academyCertificate => '您的证书';

  @override
  String get academyEmpty => '还没有课程。';

  @override
  String get challengesTitle => '挑战赛';

  @override
  String get challengeUpcoming => '即将开始';

  @override
  String get challengeOpen => '进行中';

  @override
  String get challengeVoting => '投票中';

  @override
  String get challengeClosed => '已结束';

  @override
  String get challengeRules => '规则';

  @override
  String get challengeEntriesTitle => '参赛作品';

  @override
  String get challengeWinners => '获奖者';

  @override
  String get challengeVote => '投票';

  @override
  String get challengeVoted => '已投票';

  @override
  String get challengeEnter => '提交链接参赛';

  @override
  String get challengeEnterHint => '您的应用链接';

  @override
  String get challengeEntered => '您已参赛';

  @override
  String get challengeSend => '发送';

  @override
  String get challengeEmpty => '目前没有挑战赛。';

  @override
  String get challengeCardTitle => '本周挑战';

  @override
  String get boardTitle => '排行榜';

  @override
  String get boardWeek => '本周';

  @override
  String get boardAll => '总榜';

  @override
  String get prosTitle => '专业人士';

  @override
  String get proAvailable => '可接单';

  @override
  String get proBusy => '忙碌';

  @override
  String get proUnavailable => '暂不接单';

  @override
  String get proAvailableOnly => '当前可接单';

  @override
  String get proServices => '服务项目';

  @override
  String get proPortfolio => '作品集';

  @override
  String get proSkills => '技能';

  @override
  String get proHire => '发送雇佣请求';

  @override
  String get proHireHint => '您需要什么？至少 10 个字符。';

  @override
  String get proHireSent => '已发送。您与该专业人士的会话已开启。';

  @override
  String get proDirect => '工作内容和条款由您与专业人士自行商定。';

  @override
  String get prosEmpty => '暂无专业人士。';

  @override
  String get jobsTitle => '职位';

  @override
  String get jobRemote => '远程';

  @override
  String get jobFullTime => '全职';

  @override
  String get jobPartTime => '兼职';

  @override
  String get jobContract => '合同工';

  @override
  String get jobFreelance => '自由职业';

  @override
  String get jobInternship => '实习';

  @override
  String get jobApply => '申请';

  @override
  String get jobApplyHint => '您的留言，至少 10 个字符。';

  @override
  String get jobApplied => '您已申请';

  @override
  String get jobApplicantsTitle => '申请人';

  @override
  String get jobsEmpty => '目前没有职位。';

  @override
  String get eventsTitle => '活动';

  @override
  String get eventAll => '全部';

  @override
  String get eventLive => '直播';

  @override
  String get eventLiveNow => '正在直播';

  @override
  String get eventOnline => '线上';

  @override
  String get eventInPerson => '线下';

  @override
  String get eventFree => '免费';

  @override
  String get eventRsvp => '我要参加';

  @override
  String get eventGoing => '将参加';

  @override
  String get eventNotGoing => '不参加';

  @override
  String get eventCalendar => '添加到日历';

  @override
  String get eventJoin => '加入';

  @override
  String get eventWatch => '观看';

  @override
  String get eventReplay => '观看回放';

  @override
  String get eventCancelled => '已取消';

  @override
  String get eventComments => '评论';

  @override
  String get eventCommentHint => '说点什么';

  @override
  String get eventsEmpty => '近期没有活动。';

  @override
  String showcaseLikes(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count 个赞',
    );
    return '$_temp0';
  }

  @override
  String academyLessons(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count 课时',
    );
    return '$_temp0';
  }

  @override
  String academyMinutes(int count) {
    return '$count 分钟';
  }

  @override
  String academyProgress(int count) {
    return '已完成 $count%';
  }

  @override
  String challengeEntries(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count 个参赛作品',
    );
    return '$_temp0';
  }

  @override
  String challengeReward(int count) {
    return '$count 积分';
  }

  @override
  String challengeVotes(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count 票',
    );
    return '$_temp0';
  }

  @override
  String boardPoints(int count) {
    return '$count 分';
  }

  @override
  String proReviews(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count 条评价',
    );
    return '$_temp0';
  }

  @override
  String proDone(int count) {
    return '已完成 $count';
  }

  @override
  String jobApplicants(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count 位申请人',
    );
    return '$_temp0';
  }

  @override
  String eventGoingCount(int count) {
    return '$count 人参加';
  }

  @override
  String boardYou(int rank, int points) {
    return '您：第 $rank 名 · $points 分';
  }

  @override
  String jobBudget(String budget) {
    return '预算：$budget';
  }

  @override
  String challengeEnds(String date) {
    return '$date 截止';
  }

  @override
  String get profilePosts => '帖子';
}
