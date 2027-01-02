// ignore: unused_import
import 'package:intl/intl.dart' as intl;

import 'app_localizations.dart';

// ignore_for_file: type=lint

/// The translations for Chinese (`zh`).
class AppLocalizationsZh extends AppLocalizations {
  AppLocalizationsZh([String locale = 'zh']) : super(locale);

  @override
  String get languageName => '中文';

  @override
  String get tabHome => '首页';

  @override
  String get tabCourses => '课程';

  @override
  String get tabMyCourses => '我的课程';

  @override
  String get tabAccount => '账户';

  @override
  String get tabShop => '商城';

  @override
  String get tabCart => '购物车';

  @override
  String get tabBook => '预订';

  @override
  String get tabAppointments => '预约';

  @override
  String get tabFavorites => '收藏';

  @override
  String get tabMessages => '消息';

  @override
  String get loadingPage => '页面加载中';

  @override
  String get pageEmptyTitle => '暂无内容';

  @override
  String get playVideo => '播放视频';

  @override
  String get savedItem => '已保存';

  @override
  String itemCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count 件',
    );
    return '$_temp0';
  }

  @override
  String get searchListingsHint => '地点或参照物';

  @override
  String get filters => '筛选';

  @override
  String filtersActive(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '筛选，已启用 $count 项',
    );
    return '$_temp0';
  }

  @override
  String sortBy(String order) {
    return '排序：$order';
  }

  @override
  String get sortNewest => '最新';

  @override
  String get sortPriceLowHigh => '价格从低到高';

  @override
  String get sortPriceHighLow => '价格从高到低';

  @override
  String get sortLargest => '面积从大到小';

  @override
  String get filterAll => '全部';

  @override
  String get filterAny => '不限';

  @override
  String get forSale => '出售';

  @override
  String get forRent => '出租';

  @override
  String get featured => '精选';

  @override
  String get negotiable => '价格可议';

  @override
  String pricePerMonth(String price) {
    return '$price/月';
  }

  @override
  String pricePerYear(String price) {
    return '$price/年';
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
      other: '$count 间卧室',
    );
    return '$_temp0';
  }

  @override
  String bathroomsCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count 间卫生间',
    );
    return '$_temp0';
  }

  @override
  String get loadingListings => '正在加载房源';

  @override
  String get loadingMoreListings => '正在加载更多房源';

  @override
  String get noListingsTitle => '未找到房源';

  @override
  String get noListingsMessage => '请换个关键词或减少筛选条件。';

  @override
  String get propertyType => '房产类型';

  @override
  String get city => '城市';

  @override
  String get district => '区域';

  @override
  String get priceRange => '价格';

  @override
  String get areaRange => '面积';

  @override
  String get bedrooms => '卧室';

  @override
  String get bathrooms => '卫生间';

  @override
  String get minimum => '最低';

  @override
  String get maximum => '最高';

  @override
  String get reset => '重置';

  @override
  String get showResults => '查看结果';

  @override
  String get loadingListing => '正在加载房源详情';

  @override
  String listingReference(String reference) {
    return '编号 $reference';
  }

  @override
  String get keyFacts => '关键信息';

  @override
  String get factArea => '面积';

  @override
  String get factFloor => '楼层';

  @override
  String get factYearBuilt => '建成年份';

  @override
  String get factFurnished => '带家具';

  @override
  String get yes => '是';

  @override
  String get no => '否';

  @override
  String get features => '特色配置';

  @override
  String get description => '详情描述';

  @override
  String get watchVideo => '观看视频';

  @override
  String get location => '位置';

  @override
  String get openInMaps => '在地图中打开';

  @override
  String get contactOffice => '联系门店';

  @override
  String get call => '电话';

  @override
  String get whatsapp => 'WhatsApp';

  @override
  String get email => '邮箱';

  @override
  String get similarListings => '相似房源';

  @override
  String get messageOffice => '给门店留言';

  @override
  String inquiryTemplate(String title) {
    return '您好，我对“$title”很感兴趣，请问还在吗？';
  }

  @override
  String get writeMessage => '输入消息';

  @override
  String get send => '发送';

  @override
  String photoOf(int index, int total) {
    return '第 $index 张照片，共 $total 张';
  }

  @override
  String get saveToFavorites => '加入收藏';

  @override
  String get removeFromFavorites => '取消收藏';

  @override
  String get loadingFavorites => '正在加载收藏';

  @override
  String get noFavoritesTitle => '暂无收藏';

  @override
  String get noFavoritesMessage => '点按房源上的爱心，即可保存到这里。';

  @override
  String get browseListings => '浏览房源';

  @override
  String get favoritesSignInTitle => '收藏您喜欢的房子';

  @override
  String get favoritesSignInMessage => '登录后，您的收藏将在所有设备上同步。';

  @override
  String get messagesSignInTitle => '与门店沟通';

  @override
  String get messagesSignInMessage => '登录后即可就房源向门店发消息。';

  @override
  String get signIn => '登录';

  @override
  String get loadingMessages => '正在加载消息';

  @override
  String get noMessagesTitle => '暂无消息';

  @override
  String get noMessagesMessage => '您就房源发送的问题会显示在这里。';

  @override
  String unreadMessages(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count 条未读消息',
    );
    return '$_temp0';
  }

  @override
  String messageFromYou(String text) {
    return '您：$text';
  }

  @override
  String messageFromOffice(String text) {
    return '门店：$text';
  }

  @override
  String get conversationClosed => '此对话已关闭。';

  @override
  String get progress => '进度';

  @override
  String get seeAll => '查看全部';

  @override
  String get loading => '加载中';

  @override
  String get offlineTitle => '您已离线';

  @override
  String get errorTitle => '出了点问题';

  @override
  String get tryAgain => '重试';

  @override
  String get cancel => '取消';

  @override
  String durationMinutes(int minutes) {
    return '$minutes 分钟';
  }

  @override
  String durationHours(int hours) {
    return '$hours 小时';
  }

  @override
  String durationHoursMinutes(int hours, int minutes) {
    return '$hours 小时 $minutes 分钟';
  }

  @override
  String get back => '返回';

  @override
  String tabPosition(String label, int index, int count) {
    return '$label，第 $index 个标签页，共 $count 个';
  }

  @override
  String get mainNavigation => '主导航';

  @override
  String get sideMenuOpen => '打开菜单';

  @override
  String tabWithCount(String label, int count) {
    return '$label, $count';
  }

  @override
  String get maintenanceTitle => '马上回来';

  @override
  String maintenanceMessage(String name) {
    return '$name正在更新中，请稍后再试。';
  }

  @override
  String get updateRequiredTitle => '需要更新';

  @override
  String updateRequiredMessage(String name) {
    return '$name有新版本啦。请更新应用以继续学习。';
  }

  @override
  String updateRequiredMessageApp(String name) {
    return '$name有新版本啦。请更新应用以继续使用。';
  }

  @override
  String get updateNow => '立即更新';

  @override
  String get updateRecommendedTitle => '新版本已就绪';

  @override
  String updateRecommendedMessage(String name) {
    return '应用商店中有新版$name。您可以立即更新，也可以先继续使用，稍后再更新。';
  }

  @override
  String appPausedTitle(String name) {
    return '$name已暂停服务';
  }

  @override
  String appPausedMessage(String name) {
    return '$name的所有者可以恢复服务。请联系对方了解详情，或稍后再试。';
  }

  @override
  String get trialEndedTitle => '免费试用已结束';

  @override
  String trialEndedMessage(String name) {
    return '$name的所有者选择套餐并付款后，即可立即恢复使用。';
  }

  @override
  String get trialEndedChoose => '选择套餐';

  @override
  String contactOwner(String name) {
    return '联系$name';
  }

  @override
  String membersClosedTitle(String name) {
    return '$name暂不接受新会员';
  }

  @override
  String membersClosedMessage(String name) {
    return '如需加入，请联系$name咨询。如果您已有账户，请使用之前的号码登录。';
  }

  @override
  String get connectionTitle => '无法连接';

  @override
  String get done => '完成';

  @override
  String get close => '关闭';

  @override
  String get videoQualityAuto => '自动';

  @override
  String get errorTimeout => '连接超时。请检查网络后重试。';

  @override
  String get errorCancelled => '请求已取消。';

  @override
  String get errorNetwork => '无法连接。请检查网络后重试。';

  @override
  String get error401 => '您的登录已过期，请重新登录。';

  @override
  String get error403 => '您无权访问此内容。';

  @override
  String get error404 => '找不到您要查看的内容。';

  @override
  String get error429 => '尝试次数过多，请稍后再试。';

  @override
  String get error503 => '应用暂时无法使用，请稍后再试。';

  @override
  String get errorGeneric => '出了点问题，请重试。';

  @override
  String get errorInvalidResponse => '应用收到了无法读取的响应。';

  @override
  String get errorPurchaseNotAllowed => '您的账户暂时无法学习此课程。';

  @override
  String get free => '免费';

  @override
  String get questionSingleChoice => '单选题';

  @override
  String get questionMultipleChoice => '多选题';

  @override
  String get questionTrueFalse => '判断题';

  @override
  String get questionShortAnswer => '简答题';

  @override
  String get questionOpenEnded => '开放题';

  @override
  String get questionFillInBlank => '填空题';

  @override
  String get questionOrdering => '排序题';

  @override
  String get questionMatching => '连线题';

  @override
  String get questionImageAnswer => '图片作答题';

  @override
  String get questionOther => '题目';

  @override
  String get attemptPassed => '已通过';

  @override
  String get attemptFailed => '未通过';

  @override
  String get attemptPendingReview => '等待批阅';

  @override
  String countryName(String code) {
    String _temp0 = intl.Intl.selectLogic(code, {
      'AF': '阿富汗',
      'AL': '阿尔巴尼亚',
      'DZ': '阿尔及利亚',
      'AR': '阿根廷',
      'AU': '澳大利亚',
      'AT': '奥地利',
      'AZ': '阿塞拜疆',
      'BH': '巴林',
      'BD': '孟加拉国',
      'BE': '比利时',
      'BA': '波斯尼亚和黑塞哥维那',
      'BR': '巴西',
      'BG': '保加利亚',
      'CA': '加拿大',
      'CN': '中国',
      'HR': '克罗地亚',
      'CY': '塞浦路斯',
      'CZ': '捷克',
      'DK': '丹麦',
      'EG': '埃及',
      'FI': '芬兰',
      'FR': '法国',
      'GE': '格鲁吉亚',
      'DE': '德国',
      'GR': '希腊',
      'HU': '匈牙利',
      'IN': '印度',
      'ID': '印度尼西亚',
      'IR': '伊朗',
      'IQ': '伊拉克',
      'IE': '爱尔兰',
      'IT': '意大利',
      'JP': '日本',
      'JO': '约旦',
      'KZ': '哈萨克斯坦',
      'KE': '肯尼亚',
      'XK': '科索沃',
      'KW': '科威特',
      'KG': '吉尔吉斯斯坦',
      'LB': '黎巴嫩',
      'LY': '利比亚',
      'MY': '马来西亚',
      'MX': '墨西哥',
      'MA': '摩洛哥',
      'NL': '荷兰',
      'NZ': '新西兰',
      'NG': '尼日利亚',
      'MK': '北马其顿',
      'NO': '挪威',
      'OM': '阿曼',
      'PK': '巴基斯坦',
      'PS': '巴勒斯坦',
      'PH': '菲律宾',
      'PL': '波兰',
      'PT': '葡萄牙',
      'QA': '卡塔尔',
      'RO': '罗马尼亚',
      'RU': '俄罗斯',
      'SA': '沙特阿拉伯',
      'RS': '塞尔维亚',
      'SG': '新加坡',
      'SO': '索马里',
      'ZA': '南非',
      'KR': '韩国',
      'ES': '西班牙',
      'SD': '苏丹',
      'SE': '瑞典',
      'CH': '瑞士',
      'SY': '叙利亚',
      'TN': '突尼斯',
      'TR': '土耳其',
      'TM': '土库曼斯坦',
      'UA': '乌克兰',
      'AE': '阿联酋',
      'GB': '英国',
      'US': '美国',
      'UZ': '乌兹别克斯坦',
      'YE': '也门',
      'other': '$code',
    });
    return '$_temp0';
  }

  @override
  String get pageNotFound => '页面不存在';

  @override
  String get goHome => '返回首页';

  @override
  String get profileSaved => '个人资料已保存';

  @override
  String get editProfile => '编辑个人资料';

  @override
  String get save => '保存';

  @override
  String get fullName => '姓名';

  @override
  String get enterName => '请输入您的姓名。';

  @override
  String get emailOptional => '邮箱（选填）';

  @override
  String get enterValidEmail => '请输入有效的邮箱地址。';

  @override
  String get enterEmail => '请输入您的邮箱。';

  @override
  String get enterCity => '请输入您所在的城市。';

  @override
  String get cityOptional => '城市（选填）';

  @override
  String get mobileNumber => '手机号';

  @override
  String get mobileNumberLocked => '手机号是您的登录账号，因此无法在此修改。';

  @override
  String signOutDeviceTitle(String device) {
    return '要退出$device吗？';
  }

  @override
  String get signOutDeviceMessage => '该设备再次登录时需要验证码。';

  @override
  String get signOut => '退出登录';

  @override
  String signOutDevice(String device) {
    return '退出$device';
  }

  @override
  String get registeredDevices => '已登录设备';

  @override
  String deviceLimit(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '此账户可在 $count 台设备上使用。',
    );
    return '$_temp0';
  }

  @override
  String get deviceNoLimit => '此账户的设备数量不限。';

  @override
  String devicesCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count 台设备',
    );
    return '$_temp0';
  }

  @override
  String thisDevice(String device) {
    return '$device（本设备）';
  }

  @override
  String lastUsed(String date) {
    return '上次使用：$date';
  }

  @override
  String get myCertificates => '我的证书';

  @override
  String get noCertificatesTitle => '暂无证书';

  @override
  String get noCertificatesMessage => '完成课程即可获得证书。';

  @override
  String get noQuizResultsTitle => '暂无测验成绩';

  @override
  String get noQuizResultsMessage => '您的测验分数会显示在这里。';

  @override
  String get quizResults => '测验成绩';

  @override
  String get justNow => '刚刚';

  @override
  String minutesAgo(int minutes) {
    return '$minutes 分钟前';
  }

  @override
  String hoursAgo(int hours) {
    return '$hours 小时前';
  }

  @override
  String get yesterday => '昨天';

  @override
  String daysAgo(int days) {
    return '$days 天前';
  }

  @override
  String get noNotificationsTitle => '暂无通知';

  @override
  String get noNotificationsMessage => '新课时、公告和您问题的回复会显示在这里。';

  @override
  String get noNotificationsMessageStore => '订单动态、优惠和店铺消息会显示在这里。';

  @override
  String get noNotificationsMessageFlowers => '订单及配送动态、优惠和店铺消息会显示在这里。';

  @override
  String get noNotificationsMessageFood => '订单动态、优惠和消息会显示在这里。';

  @override
  String get noNotificationsMessageBookings => '预订确认、提醒和消息会显示在这里。';

  @override
  String get noNotificationsMessageListings => '咨询回复、新房源和消息会显示在这里。';

  @override
  String get noNotificationsMessageNews => '突发新闻和最新文章会显示在这里。';

  @override
  String get noNotificationsMessageEvents => '门票动态、活动提醒和消息会显示在这里。';

  @override
  String get noNotificationsMessageDonations => '募捐项目动态和消息会显示在这里。';

  @override
  String get noNotificationsMessageDelivery => '包裹动态和消息会显示在这里。';

  @override
  String get noNotificationsMessageRides => '行程动态、优惠和消息会显示在这里。';

  @override
  String get noNotificationsMessageTravel => '预订与旅行动态、优惠和消息会显示在这里。';

  @override
  String get noNotificationsMessageSchool => '学校的公告、作业、成绩和消息会显示在这里。';

  @override
  String get notifications => '通知';

  @override
  String get unread => '未读';

  @override
  String get noOrdersTitle => '暂无订单';

  @override
  String get noOrdersMessage => '您购买的内容会显示在这里。';

  @override
  String get myOrders => '我的订单';

  @override
  String orderNumber(String number) {
    return '订单号 $number';
  }

  @override
  String lineQuantity(String name, int quantity) {
    return '$name × $quantity';
  }

  @override
  String get logOutTitle => '要退出登录吗？';

  @override
  String get logOutMessage => '再次登录时需要验证码。';

  @override
  String get logOut => '退出登录';

  @override
  String get edit => '编辑';

  @override
  String get giftStepFrom => '寄件人';

  @override
  String get giftStepFor => '收件人';

  @override
  String get giftStepWhen => '时间';

  @override
  String get giftStepMessage => '留言';

  @override
  String get giftStepPay => '支付';

  @override
  String get giftCard => '贺卡';

  @override
  String get giftTo => '送给';

  @override
  String get giftFrom => '寄件人';

  @override
  String get giftSomeone => '一位关心您的人';

  @override
  String get giftArrives => '送达时间';

  @override
  String get shopping => '购物';

  @override
  String get learning => '学习';

  @override
  String get wishlist => '心愿单';

  @override
  String get accountAndApp => '账户与应用';

  @override
  String get settings => '设置';

  @override
  String get helpAndSupport => '帮助与支持';

  @override
  String get privacyPolicy => '隐私政策';

  @override
  String get termsAndConditions => '条款与条件';

  @override
  String get deleteAccountTitle => '要删除您的账户吗？';

  @override
  String get deleteAccountMessage => '您的账户、学习进度和报名记录将被删除，所有设备将退出登录。此操作无法撤销。';

  @override
  String get deleteAccountMessageApp => '您的账户及其信息将被删除，所有设备将退出登录。此操作无法撤销。';

  @override
  String get deleteAccount => '删除账户';

  @override
  String get accountDeleted => '您的账户已删除。';

  @override
  String get display => '显示';

  @override
  String get appearance => '外观';

  @override
  String get themeSystem => '跟随系统';

  @override
  String get themeLight => '浅色';

  @override
  String get themeDark => '深色';

  @override
  String get video => '视频';

  @override
  String get defaultQuality => '默认画质';

  @override
  String get playbackSpeed => '播放速度';

  @override
  String get autoplayNext => '自动播放下一课';

  @override
  String get newsAndOffers => '资讯与优惠';

  @override
  String get notifyNewLessons => '我的课程有新课时';

  @override
  String get notifyAnnouncements => '讲师公告';

  @override
  String get notifyDailyReminder => '每日学习提醒';

  @override
  String get security => '安全';

  @override
  String devicesUsed(int used, int limit) {
    return '已用 $used/$limit';
  }

  @override
  String version(String version) {
    return '版本 $version';
  }

  @override
  String get language => '语言';

  @override
  String get notNow => '暂不';

  @override
  String get welcome => '欢迎';

  @override
  String get signInIntro => '输入手机号登录，我们会向您发送验证码。';

  @override
  String chooseCountryCode(String code) {
    return '国家/地区代码 $code，点按选择';
  }

  @override
  String get sendCode => '发送验证码';

  @override
  String get signInNewHere => '第一次来？验证后我们会请您填写姓名，并用此号码创建账户。';

  @override
  String signInRegisteredOnly(String site) {
    return '请使用在$site注册的手机号。';
  }

  @override
  String tooManyAttemptsSeconds(int seconds) {
    return '尝试次数过多，请在 $seconds 秒后重试。';
  }

  @override
  String logoOf(String name) {
    return '$name标志';
  }

  @override
  String legalAgreeBoth(String terms, String privacy) {
    return '继续即表示您同意$terms和$privacy';
  }

  @override
  String legalAgreeOne(String document) {
    return '继续即表示您同意$document';
  }

  @override
  String get searchCountry => '搜索国家/地区或代码';

  @override
  String useCode(String code) {
    return '使用 $code';
  }

  @override
  String get codeExpired => '验证码已过期，请重新获取。';

  @override
  String get noAccountForNumber => '此号码尚未注册账户，请联系学院。';

  @override
  String get noAccountForNumberApp => '此号码尚未注册账户，请联系我们。';

  @override
  String get noAccountForNumberSchool => '此号码尚未注册账户，请联系学校。';

  @override
  String get newCodeSent => '我们已向您发送新的验证码。';

  @override
  String get enterCode => '输入验证码';

  @override
  String codeSentTo(String number) {
    return '验证码已发送至 $number';
  }

  @override
  String get changeNumber => '更换号码';

  @override
  String get signInWithPhone => '手机';

  @override
  String get signInWithEmail => '邮箱';

  @override
  String get signInMethodLabel => '登录方式';

  @override
  String get emailAddress => '邮箱地址';

  @override
  String get password => '密码';

  @override
  String get forgotPassword => '忘记密码？';

  @override
  String get signInIntroEmail => '用邮箱地址登录，我们会向您发送验证码。';

  @override
  String get signInIntroPassword => '请使用您账户的邮箱地址和密码登录。';

  @override
  String get signInNewHereEmail => '第一次来？验证后我们会请您填写姓名，并用此邮箱创建账户。';

  @override
  String signInPasswordAccountsOnly(String site) {
    return '请使用您在$site账户的邮箱地址和密码。';
  }

  @override
  String get changeEmail => '更换邮箱';

  @override
  String get noAccountForEmail => '此邮箱地址尚未注册账户。';

  @override
  String get invalidEmail => '请输入有效的邮箱地址。';

  @override
  String resendCodeIn(String time) {
    return '$time后可重新获取验证码';
  }

  @override
  String get sending => '发送中…';

  @override
  String get sendNewCode => '重新发送验证码';

  @override
  String get verifyAndSignIn => '验证并登录';

  @override
  String codeFieldLabel(int length) {
    return '$length 位验证码';
  }

  @override
  String get createYourAccount => '创建账户';

  @override
  String signupIntro(String site) {
    return '您的号码已验证。请填写姓名，完成加入$site。';
  }

  @override
  String get createAccount => '创建账户';

  @override
  String get loadingHome => '正在加载首页';

  @override
  String get goodMorning => '早上好';

  @override
  String get goodAfternoon => '下午好';

  @override
  String get goodEvening => '晚上好';

  @override
  String get continueLearning => '继续学习';

  @override
  String get categories => '分类';

  @override
  String get featuredCourses => '精选课程';

  @override
  String get latestCourses => '最新课程';

  @override
  String notificationsUnread(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '通知，$count 条未读',
    );
    return '$_temp0';
  }

  @override
  String get announcement => '公告';

  @override
  String get searchForCourse => '搜索课程';

  @override
  String get welcomeBack => '欢迎回来，';

  @override
  String get whatToLearn => '想学点什么？';

  @override
  String get forYou => '为您推荐';

  @override
  String get newCourses => '新品';

  @override
  String get learn => '学习';

  @override
  String get searchCourses => '搜索课程';

  @override
  String get newCoursesShowHere => '新课程会显示在这里。';

  @override
  String get noCoursesYet => '暂无课程';

  @override
  String courseCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count 门课程',
    );
    return '$_temp0';
  }

  @override
  String lessonCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count 课时',
    );
    return '$_temp0';
  }

  @override
  String questionCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count 个问题',
    );
    return '$_temp0';
  }

  @override
  String answerCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count 个回答',
    );
    return '$_temp0';
  }

  @override
  String ratingCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count 个评分',
    );
    return '$_temp0';
  }

  @override
  String reviewCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count 条评价',
    );
    return '$_temp0';
  }

  @override
  String starCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count 星',
    );
    return '$_temp0';
  }

  @override
  String get enrolled => '已报名';

  @override
  String ratedOutOf5(String rating) {
    return '评分 $rating（满分 5 分）';
  }

  @override
  String continueCourseLabel(String title, int percent) {
    return '继续学习“$title”，已完成 $percent%';
  }

  @override
  String continueCourseNextLabel(String title, int percent, String next) {
    return '继续学习“$title”，已完成 $percent%，下一节：$next';
  }

  @override
  String lessonsDone(int done, int total) {
    return '已学 $done/$total 课时';
  }

  @override
  String get continueAction => '继续';

  @override
  String get sortPopular => '热门';

  @override
  String get sortAtoZ => '按名称 A–Z';

  @override
  String get allCourses => '全部课程';

  @override
  String get searchCoursesHint => '课程名或讲师名';

  @override
  String get filtersAndSorting => '筛选与排序';

  @override
  String get paid => '付费';

  @override
  String removeFilter(String name) {
    return '$name  ×';
  }

  @override
  String get noCoursesFound => '未找到课程';

  @override
  String get noCoursesFoundFiltered => '请换个关键词或清除筛选条件。';

  @override
  String get noCoursesPublished => '课程发布后会显示在这里。';

  @override
  String get clearFilters => '清除筛选';

  @override
  String get loadMoreFailed => '无法加载更多，请重试';

  @override
  String get loadingMoreCourses => '正在加载更多课程';

  @override
  String get sortByTitle => '排序方式';

  @override
  String get category => '分类';

  @override
  String get categoriesFailed => '无法加载分类。';

  @override
  String get showCourses => '查看课程';

  @override
  String get enrollToOpen => '报名本课程后即可打开此内容。';

  @override
  String get assignmentsOnWebsite => '作业和直播课目前请在网站上使用。';

  @override
  String get enrolledMessage => '报名成功，祝您学习愉快！';

  @override
  String get checkout => '结算';

  @override
  String get checkoutFailed => '无法打开结算页面。';

  @override
  String get loadingCourse => '正在加载课程';

  @override
  String get overview => '概览';

  @override
  String get curriculum => '课程大纲';

  @override
  String get reviews => '评价';

  @override
  String get questionsAndAnswers => '问答';

  @override
  String get removeFromWishlist => '从心愿单移除';

  @override
  String get addToWishlist => '加入心愿单';

  @override
  String get certificate => '证书';

  @override
  String get instructor => '讲师';

  @override
  String get noDescription => '暂无介绍。';

  @override
  String get aboutInstructor => '讲师介绍';

  @override
  String get courseLearn => '您将学到';

  @override
  String get courseRequirements => '学习要求';

  @override
  String get courseAudience => '适合人群';

  @override
  String get courseIncludes => '本课程包含';

  @override
  String studentCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count 名学员',
    );
    return '$_temp0';
  }

  @override
  String get curriculumEmpty => '课程大纲将显示在这里。';

  @override
  String get loadingCurriculum => '正在加载课程大纲';

  @override
  String get freePreviewLower => '免费试看';

  @override
  String get lockedLower => '未解锁';

  @override
  String get completedLower => '已完成';

  @override
  String get freePreview => '免费试看';

  @override
  String get enrollForFree => '免费报名';

  @override
  String get enrollNow => '立即报名';

  @override
  String get coursePrice => '课程价格';

  @override
  String get askQuestion => '提问';

  @override
  String get askQuestionHint => '关于本课程，您想问什么？';

  @override
  String get sendQuestion => '提交问题';

  @override
  String get loadingQuestions => '正在加载问题';

  @override
  String get noQuestionsTitle => '暂无问题';

  @override
  String get noQuestionsMessage => '关于本课程，欢迎向讲师提问。';

  @override
  String get loadingEllipsis => '加载中…';

  @override
  String get showMoreQuestions => '查看更多问题';

  @override
  String get noAnswersYet => '暂无回答';

  @override
  String get writeReply => '写回复';

  @override
  String get sendReply => '发送回复';

  @override
  String get answerNotification => '讲师回答后，您会收到通知。';

  @override
  String get loadingQuestion => '正在加载问题';

  @override
  String get writeReview => '写评价';

  @override
  String get editReview => '修改评价';

  @override
  String get reviewHint => '您喜欢哪些地方？哪里可以改进？（选填）';

  @override
  String get postReview => '发布评价';

  @override
  String get chooseRating => '请选择 1 到 5 星评分。';

  @override
  String get reviewPending => '感谢您！评价经学院审核后显示。';

  @override
  String get reviewThanks => '感谢您的评价！';

  @override
  String get loadingReviews => '正在加载评价';

  @override
  String get noReviewsBeFirst => '暂无评价，快来分享您的想法吧。';

  @override
  String get noReviews => '暂无评价。';

  @override
  String get showMoreReviews => '查看更多评价';

  @override
  String starsCount(int stars, int count) {
    return '$stars 星：$count';
  }

  @override
  String get reviewAwaitingApproval => '等待学院审核。';

  @override
  String personYou(String name) {
    return '$name（您）';
  }

  @override
  String ratingOutOf5(String rating) {
    return '$rating 分（满分 5 分）';
  }

  @override
  String get inProgress => '进行中';

  @override
  String get completed => '已完成';

  @override
  String get noCoursesInProgress => '没有进行中的课程';

  @override
  String get noCompletedCourses => '暂无已完成的课程';

  @override
  String get noCoursesInProgressMessage => '您报名的课程会显示在这里。';

  @override
  String get noCompletedCoursesMessage => '学完课程后会显示在这里。';

  @override
  String get browseCourses => '浏览课程';

  @override
  String courseProgressLabel(String title, int percent) {
    return '$title，已完成 $percent%';
  }

  @override
  String courseProgressNextLabel(String title, int percent, String next) {
    return '$title，已完成 $percent%，下一节：$next';
  }

  @override
  String nextItem(String title) {
    return '下一节：$title';
  }

  @override
  String get wishlistEmptyTitle => '心愿单还是空的';

  @override
  String get wishlistEmptyMessage => '点按商品上的爱心，即可保存到这里。';

  @override
  String get courseComplete => '课程已学完，太棒了！';

  @override
  String lessonComplete(int percent) {
    return '本课已完成 · 课程进度 $percent%';
  }

  @override
  String get keepWatching => '继续观看';

  @override
  String get watchMore => '请再多看一些视频，然后再将本课标记为完成。';

  @override
  String watchAtLeast(int percent) {
    return '观看视频至少 $percent% 后，才能将本课标记为完成。';
  }

  @override
  String get ok => '好';

  @override
  String get loadingLesson => '正在加载课时';

  @override
  String get lessonLocked => '本课未解锁';

  @override
  String get lessonLockedEnroll => '报名课程后即可打开本课。';

  @override
  String get lessonLockedSignIn => '登录后即可打开本课。';

  @override
  String lessonPosition(int index, int total) {
    return '第 $index 课，共 $total 课';
  }

  @override
  String get lesson => '课时';

  @override
  String get lessons => '课时';

  @override
  String get notes => '笔记';

  @override
  String get attachments => '附件';

  @override
  String get noAttachments => '本课没有附件。';

  @override
  String get previousLesson => '上一课';

  @override
  String get signInToTrack => '登录以记录学习进度';

  @override
  String get markComplete => '标记完成';

  @override
  String get nextLesson => '下一课';

  @override
  String get playingNow => '正在播放';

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
  String get videoFailed => '视频无法播放。';

  @override
  String get loadingVideo => '正在加载视频';

  @override
  String get screenRecording => '正在录屏。停止录制后才能继续观看。';

  @override
  String get videoUnavailable => '该视频无法观看。';

  @override
  String get pause => '暂停';

  @override
  String get play => '播放';

  @override
  String get playAgain => '重新播放';

  @override
  String positionOf(String position, String duration) {
    return '$position/$duration';
  }

  @override
  String playbackSpeedIs(String speed) {
    return '播放速度 $speed';
  }

  @override
  String get exitFullScreen => '退出全屏';

  @override
  String get fullScreen => '全屏';

  @override
  String get back10Seconds => '后退 10 秒';

  @override
  String get forward10Seconds => '前进 10 秒';

  @override
  String get captionsTurnOn => '开启字幕';

  @override
  String get captionsTurnOff => '关闭字幕';

  @override
  String get videoQuality => '画质';

  @override
  String get loadingEmbed => '正在加载嵌入内容';

  @override
  String embedFrom(String host) {
    return '来自 $host 的嵌入内容';
  }

  @override
  String get openFullScreen => '全屏打开';

  @override
  String get interactive => '互动内容';

  @override
  String get embeddedContent => '嵌入内容';

  @override
  String get opensFullScreen => '此内容将全屏打开。';

  @override
  String get open => '打开';

  @override
  String get rotateScreen => '旋转屏幕';

  @override
  String get code => '代码';

  @override
  String codeIn(String language) {
    return '$language 代码';
  }

  @override
  String get copyCode => '复制代码';

  @override
  String get codeCopied => '代码已复制';

  @override
  String get copy => '复制';

  @override
  String get answerTrue => '正确';

  @override
  String get answerFalse => '错误';

  @override
  String get submitQuizTitle => '要提交测验吗？';

  @override
  String unansweredQuestions(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '还有 $count 道题未作答。',
    );
    return '$_temp0';
  }

  @override
  String get submit => '提交';

  @override
  String get timeUp => '时间到，您的答案已提交。';

  @override
  String get leaveQuizTitle => '要退出测验吗？';

  @override
  String get leaveQuizMessage => '您的答案将不会提交。';

  @override
  String get leave => '退出';

  @override
  String get closeQuiz => '关闭测验';

  @override
  String get loadingQuiz => '正在加载测验';

  @override
  String timeLeft(String time) {
    return '剩余时间 $time';
  }

  @override
  String get quizNoQuestions => '本测验暂无题目';

  @override
  String questionPosition(int index, int total) {
    return '第 $index 题，共 $total 题';
  }

  @override
  String get previous => '上一题';

  @override
  String get submitQuiz => '提交测验';

  @override
  String get nextQuestion => '下一题';

  @override
  String timeLimit(String duration) {
    return '限时 $duration';
  }

  @override
  String passMark(int percent) {
    return '及格线 $percent%';
  }

  @override
  String get unlimitedAttempts => '不限作答次数';

  @override
  String attemptsUsed(int used, int allowed) {
    return '已作答 $used/$allowed 次';
  }

  @override
  String get lastResult => '上次成绩';

  @override
  String get startQuiz => '开始测验';

  @override
  String get startNewAttempt => '重新作答';

  @override
  String get noAttemptsLeft => '本测验的作答次数已用完。';

  @override
  String get youPassed => '恭喜通过';

  @override
  String get notPassedThisTime => '本次未通过';

  @override
  String get submittedForReview => '已提交批阅';

  @override
  String yourScore(String score) {
    return '您的得分：$score%';
  }

  @override
  String passMarkColon(int percent) {
    return '及格线：$percent%';
  }

  @override
  String get instructorWillReview => '讲师将批阅您的答案。';

  @override
  String get backToCourse => '返回课程';

  @override
  String get questionNotSupported => '此题无法在应用中显示。';

  @override
  String get answerBelow => '请在下方作答，切换题目时会自动保存。';

  @override
  String get chooseAll => '可多选';

  @override
  String get chooseOne => '单选';

  @override
  String get quiz => '测验';

  @override
  String get noDeliveryDays => '目前没有可选的配送日期。';

  @override
  String get deliveryDate => '配送日期';

  @override
  String get deliveryDateOptional => '配送日期（选填）';

  @override
  String get emptyCartTitle => '要清空购物车吗？';

  @override
  String get emptyCartMessage => '购物车中的所有商品将被移除。';

  @override
  String get emptyCart => '清空购物车';

  @override
  String get orderPlaced => '感谢您！订单已提交。';

  @override
  String get shopClosedTitle => '店铺现已打烊';

  @override
  String get tryLater => '请稍后再试。';

  @override
  String get cartEmptyTitle => '购物车是空的';

  @override
  String get cartEmptyMessage => '您添加的商品会显示在这里。';

  @override
  String get startShopping => '去逛逛';

  @override
  String get choose => '请选择';

  @override
  String get giftMessage => '礼物留言（选填）';

  @override
  String get giftMessageHint => '我们会将它附在您的订单中。';

  @override
  String get subtotal => '商品小计';

  @override
  String get deliveryAndTaxes => '配送费和税费将在结算时计算。';

  @override
  String get fixCartItems => '请更改或移除上面标记的商品后继续。';

  @override
  String get chooseDeliveryDate => '请选择配送日期后继续。';

  @override
  String removeItem(String name) {
    return '移除$name';
  }

  @override
  String get customerReviewsShowHere => '顾客评价会显示在这里。';

  @override
  String get loadingProduct => '正在加载商品';

  @override
  String get addedToCart => '已加入购物车';

  @override
  String get cartFull => '购物车已满。';

  @override
  String get viewCart => '查看购物车';

  @override
  String cartWithItems(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '购物车，$count 件',
    );
    return '$_temp0';
  }

  @override
  String get youMayAlsoLike => '猜您喜欢';

  @override
  String get addToCart => '加入购物车';

  @override
  String chooseOptions(String options) {
    return '请选择$options';
  }

  @override
  String get notAvailableInOptions => '这些规格暂无法购买';

  @override
  String get outOfStock => '缺货';

  @override
  String get notSoldInApp => '此商品不在应用内销售。';

  @override
  String get orderingNotOpen => '应用内下单尚未开放。';

  @override
  String get optionsLower => '规格';

  @override
  String get listAnd => '和';

  @override
  String get productPhoto => '商品图片';

  @override
  String productPhotoOf(int index, int total) {
    return '第 $index 张商品图片，共 $total 张';
  }

  @override
  String get quantity => '数量';

  @override
  String get sortBestSelling => '热销';

  @override
  String get sortTopRated => '好评';

  @override
  String get sortName => '名称';

  @override
  String get searchProducts => '搜索商品';

  @override
  String get onSale => '特价中';

  @override
  String get loadingProducts => '正在加载商品';

  @override
  String get noProductsTitle => '未找到商品';

  @override
  String get noProductsMessage => '请换个关键词或分类试试。';

  @override
  String get loadingMoreProducts => '正在加载更多商品';

  @override
  String get loadingShop => '正在加载店铺';

  @override
  String get shopGettingReady => '店铺正在筹备中';

  @override
  String get newProductsSoon => '新品即将上架。';

  @override
  String get newArrivals => '新品上架';

  @override
  String get bestSellers => '热销商品';

  @override
  String get offer => '优惠';

  @override
  String wasPrice(String price) {
    return '原价 $price';
  }

  @override
  String get inStock => '有货';

  @override
  String get onBackorder => '可预订，到货后发货';

  @override
  String get onSaleLower => '特价中';

  @override
  String get outOfStockLower => '缺货';

  @override
  String get sale => '特价';

  @override
  String get fewer => '减少';

  @override
  String quantityIs(int quantity) {
    return '数量 $quantity';
  }

  @override
  String get more => '增加';

  @override
  String get loadingAppointments => '正在加载预约';

  @override
  String get noUpcomingAppointments => '没有即将到来的预约';

  @override
  String get noUpcomingAppointmentsMessage => '预约时间后会显示在这里。';

  @override
  String get bookAppointment => '立即预约';

  @override
  String get noPastAppointments => '没有历史预约';

  @override
  String get upcoming => '即将到来';

  @override
  String get past => '历史记录';

  @override
  String get cancelAppointmentTitle => '要取消此预约吗？';

  @override
  String get cancelAppointment => '取消预约';

  @override
  String get appointmentCancelled => '您的预约已取消。';

  @override
  String get appointment => '预约';

  @override
  String get loadingAppointment => '正在加载预约';

  @override
  String get cancelling => '取消中';

  @override
  String withStaff(String name) {
    return '服务人员：$name';
  }

  @override
  String withStaffLower(String name) {
    return '服务人员：$name';
  }

  @override
  String get contactToChange => '如需更改或取消，请联系我们。';

  @override
  String get tooLateToCancel => '现在已无法在应用内取消。如需更改，请联系我们。';

  @override
  String cancelUpTo(String duration) {
    return '最晚可在开始前$duration取消。';
  }

  @override
  String get gettingReady => '准备中';

  @override
  String get servicesSoon => '可预约的服务即将上线。';

  @override
  String get nextAppointment => '您的下一个预约';

  @override
  String get services => '服务项目';

  @override
  String get ourTeam => '我们的团队';

  @override
  String get loadingService => '正在加载服务';

  @override
  String get appointmentBooked => '预约成功。';

  @override
  String get slotTaken => '该时间刚被预订，请另选时间。';

  @override
  String get withTitle => '服务人员';

  @override
  String get chooseTime => '选择时间';

  @override
  String get findingTimes => '正在查找可约时间';

  @override
  String bookSlot(String time) {
    return '预约 $time';
  }

  @override
  String dayAtTime(String day, String time) {
    return '$day $time';
  }

  @override
  String get noTimesThisWeek => '本周没有可约时间';

  @override
  String get tryAnotherWeek => '请换一周，或选择任意可约人员。';

  @override
  String get nextWeek => '下周';

  @override
  String get previousWeek => '上周';

  @override
  String get noTimesThisDay => '当天没有可约时间。';

  @override
  String timesIn(String zone) {
    return '时间以$zone时区为准。';
  }

  @override
  String get anyone => '不限';

  @override
  String freeTimeCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count 个可约时间',
    );
    return '$_temp0';
  }

  @override
  String get noFreeTimes => '无可约时间';

  @override
  String get confirmYourBooking => '确认预约';

  @override
  String get anyoneAvailable => '任意可约人员';

  @override
  String get noteForBusiness => '给商家留言（选填）';

  @override
  String get confirmBooking => '确认预约';

  @override
  String get loadingServices => '正在加载服务';

  @override
  String get noServicesYet => '暂无服务';

  @override
  String get noMatches => '无匹配结果';

  @override
  String get servicesShowHere => '可预约的服务会显示在这里。';

  @override
  String get tryAnotherWord => '请换个关键词。';

  @override
  String get searchServices => '搜索服务';

  @override
  String get previewTitle => '应用预览';

  @override
  String get previewInstalledAppOnly => '请在已安装的应用中使用';

  @override
  String get previewWebPageNote => '嵌入视频、支付页面等网页内容需在已安装的应用中打开。';

  @override
  String get previewOpenInNewTab => '在新标签页中打开';

  @override
  String get previewCheckoutNote => '结算和支付需在已安装的应用中进行，预览版不会收款。';

  @override
  String get previewSignInNote => '当前为预览版。请使用应用的商店审核号码及其验证码登录。预览版不会发送登录验证码。';

  @override
  String get previewSignInUnavailable => '登录功能仅在已安装的应用中可用。您应用的服务器暂不支持在预览版中登录。';

  @override
  String get previewNoLink => '请从 Yallapp 控制台打开预览。';

  @override
  String get previewExpired => '此预览链接已过期。请从 Yallapp 控制台重新打开预览。';

  @override
  String get previewInvalid => '此预览链接无效。请从 Yallapp 控制台打开预览。';

  @override
  String get previewUnreachable => '预览加载失败。请检查网络后重试。';

  @override
  String get previewNoContent => '请在设置的“网站”步骤中选择应用内容来源，然后重新加载预览。';

  @override
  String get previewNoPlugin =>
      '请在您的 WordPress 网站上安装 Yallapp 插件并在其中激活授权密钥（WordPress 菜单中的 Yallapp），然后重新加载预览。';

  @override
  String get previewBeingSetUp =>
      '我们的团队正在搭建您的 WordPress 网站。准备就绪后，预览中会显示您的应用内容。';

  @override
  String previewApiBlocked(String origin) {
    return '预览无法访问您的应用内容。如果您的网站或 API 拦截了来自其他地址的请求，请放行 $origin。具体方法见 Yallapp 文档中的指南 Connect your own API。';
  }

  @override
  String get wordingBusiness => '商家';

  @override
  String get wordingCustomer => '顾客';

  @override
  String get wordingClinic => '诊所';

  @override
  String get wordingPatient => '患者';

  @override
  String get clinicDoctor => '医生';

  @override
  String get clinicOurDoctors => '我们的医生';

  @override
  String get clinicVisits => '就诊记录';

  @override
  String get clinicVisit => '就诊';

  @override
  String get clinicBookVisit => '预约就诊';

  @override
  String get clinicNextVisit => '您的下次就诊';

  @override
  String get clinicNoUpcomingVisits => '没有即将到来的就诊';

  @override
  String get clinicNoUpcomingVisitsMessage => '预约就诊后会显示在这里。';

  @override
  String get clinicNoPastVisits => '没有历史就诊记录';

  @override
  String get clinicLoadingVisits => '正在加载就诊记录';

  @override
  String get clinicLoadingVisit => '正在加载就诊详情';

  @override
  String get clinicCancelVisit => '取消就诊';

  @override
  String get clinicCancelVisitTitle => '要取消本次就诊吗？';

  @override
  String get clinicVisitCancelled => '您的就诊已取消。';

  @override
  String get clinicVisitBooked => '就诊预约成功。';

  @override
  String get clinicAnyDoctor => '不限医生';

  @override
  String get clinicAnyDoctorAvailable => '任意可约医生';

  @override
  String get clinicNoteForClinic => '给诊所留言（选填）';

  @override
  String get clinicConfirmVisit => '确认就诊';

  @override
  String get intakeTitle => '几个问题';

  @override
  String intakeIntro(String business) {
    return '预约前请回答以下问题。您的回答仅您和$business可见。';
  }

  @override
  String get intakeOptional => '选填';

  @override
  String get intakeRequired => '请回答此题。';

  @override
  String get intakeChooseOne => '请选择一项。';

  @override
  String intakeTooLong(int max) {
    return '最多输入 $max 个字符。';
  }

  @override
  String get intakeChooseDate => '选择日期';

  @override
  String get yourAnswers => '您的回答';

  @override
  String answersPrivate(String business) {
    return '这些回答仅您和$business可见。';
  }

  @override
  String get staffSpecialties => '专长领域';

  @override
  String get staffLanguages => '语言';

  @override
  String staffAbout(String name) {
    return '关于$name';
  }

  @override
  String get staffViewProfile => '查看主页';

  @override
  String get tabLatest => '最新';

  @override
  String get tabSaved => '已收藏';

  @override
  String get newsTopStories => '头条';

  @override
  String get newsLatest => '最新';

  @override
  String get newsAll => '全部';

  @override
  String get newsSearchHint => '搜索文章';

  @override
  String get loadingArticles => '正在加载文章';

  @override
  String get noArticlesTitle => '暂无文章';

  @override
  String get noArticlesMessage => '新文章会显示在这里。';

  @override
  String get noArticlesFoundTitle => '未找到文章';

  @override
  String get noArticlesFoundMessage => '请换个关键词或栏目。';

  @override
  String get noSavedTitle => '没有收藏的文章';

  @override
  String get noSavedMessage => '点按文章上的书签即可收藏，稍后阅读，无网络时也能看。';

  @override
  String get browseArticles => '浏览文章';

  @override
  String get articleSave => '收藏文章';

  @override
  String get articleUnsave => '取消收藏';

  @override
  String get articleSavedMessage => '已收藏，可在“已收藏”中查看。';

  @override
  String get articleShare => '分享';

  @override
  String articleBy(String author) {
    return '作者：$author';
  }

  @override
  String get articleOpenOnSite => '在网站上阅读';

  @override
  String get linkBlocked => '此链接会跳出应用，因此已被拦截。';

  @override
  String get notifyBreakingNews => '突发新闻';

  @override
  String get wordingRestaurant => '餐厅';

  @override
  String get menuTitle => '菜单';

  @override
  String get menuSearch => '搜索菜单';

  @override
  String get menuBrowse => '查看菜单';

  @override
  String get menuEmptyTitle => '暂无菜品';

  @override
  String get menuEmptyMessage => '菜单即将上线。';

  @override
  String get menuLoading => '正在加载菜单';

  @override
  String get menuMore => '增加';

  @override
  String get optionsRequired => '必选';

  @override
  String get optionsOptional => '选填';

  @override
  String get optionsChooseOne => '选 1 项';

  @override
  String optionsChooseUpTo(int count) {
    return '最多选 $count 项';
  }

  @override
  String optionsChooseAtLeast(int count) {
    return '至少选 $count 项';
  }

  @override
  String optionsAddToCart(String price) {
    return '加入购物车 · $price';
  }

  @override
  String optionsMissing(String group) {
    return '请选择：$group';
  }

  @override
  String get optionsPriceNote => '最终价格以购物车中为准。';

  @override
  String get fulfilmentHow => '自取或外送';

  @override
  String get fulfilmentPickup => '自取';

  @override
  String get fulfilmentDelivery => '外送';

  @override
  String fulfilmentPickupAt(String address) {
    return '到$address自取';
  }

  @override
  String get deliveryAddress => '配送地址';

  @override
  String get deliveryAddressHint => '街道、楼栋和门牌号';

  @override
  String get deliveryDistrict => '区域';

  @override
  String get deliveryNotes => '给骑手留言（选填）';

  @override
  String get deliveryFee => '配送费';

  @override
  String deliveryMinimum(String amount) {
    return '外送起送金额为 $amount。';
  }

  @override
  String get deliveryEnterAddress => '请输入配送地址。';

  @override
  String get orderTimeTitle => '时间';

  @override
  String get orderAsap => '尽快';

  @override
  String orderReadyIn(int minutes) {
    return '约 $minutes 分钟后可取';
  }

  @override
  String get orderLater => '预约时间';

  @override
  String get orderChooseTime => '选择时间';

  @override
  String orderToday(String time) {
    return '今天 $time';
  }

  @override
  String orderTomorrow(String time) {
    return '明天 $time';
  }

  @override
  String closedNowOpensAt(String time) {
    return '现已打烊，$time开门';
  }

  @override
  String get closedNow => '现已打烊';

  @override
  String get closedOrderLater => '您可以预约稍后下单。';

  @override
  String get closedComeBack => '请在营业时间内下单。';

  @override
  String get fulfilmentReceived => '已接单';

  @override
  String get fulfilmentPreparing => '制作中';

  @override
  String get fulfilmentReady => '已备好';

  @override
  String get fulfilmentReadyPickup => '可以取餐了';

  @override
  String get fulfilmentOutForDelivery => '配送中';

  @override
  String get fulfilmentCompleted => '已完成';

  @override
  String get fulfilmentCancelled => '已取消';

  @override
  String get orderCancelledMessage => '此订单已取消。如有疑问，请联系我们。';

  @override
  String get orderPickupAsap => '自取，尽快';

  @override
  String get orderDeliveryAsap => '外送，尽快';

  @override
  String orderPickupAt(String time) {
    return '$time自取';
  }

  @override
  String orderDeliveryAt(String time) {
    return '$time送达';
  }

  @override
  String get orderUpdatesNote => '每一步进展我们都会发通知给您。';

  @override
  String get orderYourOrder => '您的订单';

  @override
  String get orderTotal => '合计';

  @override
  String get loadingOrder => '正在加载您的订单';

  @override
  String get wordingGym => '健身房';

  @override
  String get wordingMember => '会员';

  @override
  String get fitnessCoach => '教练';

  @override
  String get fitnessOurCoaches => '我们的教练';

  @override
  String get fitnessAnyCoach => '不限教练';

  @override
  String get fitnessAnyCoachAvailable => '任意空闲教练';

  @override
  String get classesTitle => '课程';

  @override
  String get classesLoading => '正在加载课程';

  @override
  String get classesNone => '当天没有课程';

  @override
  String get classesNoneMessage => '请选择其他日期查看课程。';

  @override
  String get classesNextClass => '查看下一节课';

  @override
  String get classesNoTimetable => '暂无课程';

  @override
  String classesNoTimetableMessage(String business) {
    return '$business尚未在应用中添加课程。';
  }

  @override
  String classSpotsLeft(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '仅剩 $count 个名额',
    );
    return '$_temp0';
  }

  @override
  String get classFull => '已满';

  @override
  String get classCancelledLabel => '已取消';

  @override
  String get classBookedLabel => '已预约';

  @override
  String get classBook => '预订';

  @override
  String get classCancel => '取消';

  @override
  String classBookName(String name) {
    return '预约$name';
  }

  @override
  String classCancelName(String name) {
    return '取消$name的名额';
  }

  @override
  String get classCancelTitle => '要退出名额吗？';

  @override
  String classCancelMessage(String name, String when) {
    return '$when的$name。您的名额将让给他人。';
  }

  @override
  String get classKeepSpot => '保留名额';

  @override
  String classBooked(String name) {
    return '您已预约$name。';
  }

  @override
  String get classSpotCancelled => '您的名额已释放。';

  @override
  String classWith(String name) {
    return '服务人员：$name';
  }

  @override
  String get classSignInToBook => '请登录后预约名额。';

  @override
  String get membershipTitle => '会员卡';

  @override
  String get membershipLoading => '正在加载会员信息';

  @override
  String get membershipMine => '我的会员卡';

  @override
  String get membershipNone => '尚未开通会员';

  @override
  String get membershipNoneMessage => '选择套餐后即可预约课程。';

  @override
  String get membershipSignIn => '登录后可查看会员信息并购买套餐。';

  @override
  String get membershipUnlimited => '不限次数';

  @override
  String membershipClassesLeft(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '剩余 $count 节课',
    );
    return '$_temp0';
  }

  @override
  String membershipClasses(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count 节课',
    );
    return '$_temp0';
  }

  @override
  String membershipUntil(String date) {
    return '有效期至 $date';
  }

  @override
  String get membershipNoEnd => '长期有效';

  @override
  String get membershipEnded => '已结束';

  @override
  String get membershipCancelled => '已取消';

  @override
  String get membershipActive => '有效';

  @override
  String get membershipPlans => '套餐';

  @override
  String get membershipNoPlans => '应用内暂不出售套餐，到店时请向我们咨询。';

  @override
  String get membershipBuy => '购买';

  @override
  String membershipBuyName(String name) {
    return '购买$name';
  }

  @override
  String get membershipPerMonth => '每月';

  @override
  String get membershipPerQuarter => '每 3 个月';

  @override
  String get membershipPerYear => '每年';

  @override
  String get membershipPack => '课时包';

  @override
  String get membershipBought => '您的会员已生效。';

  @override
  String get membershipSeePlans => '查看套餐';

  @override
  String get classGiveBack => '退出名额';

  @override
  String get tabEvents => '活动';

  @override
  String get tabTickets => '我的门票';

  @override
  String get eventsSearchHint => '搜索活动';

  @override
  String get eventsAll => '全部';

  @override
  String get eventsListView => '列表';

  @override
  String get eventsCalendarView => '日历';

  @override
  String get loadingEvents => '正在加载活动';

  @override
  String get noEventsTitle => '暂无活动';

  @override
  String get noEventsMessage => '新活动会显示在这里。';

  @override
  String get noEventsFoundTitle => '未找到活动';

  @override
  String get noEventsFoundMessage => '请换个关键词或分类。';

  @override
  String get noEventsOnDay => '当天没有活动。';

  @override
  String get eventsPreviousMonth => '上个月';

  @override
  String get eventsNextMonth => '下个月';

  @override
  String eventsOnDay(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count 场活动',
    );
    return '$_temp0';
  }

  @override
  String get eventOnline => '线上';

  @override
  String get eventSoldOut => '已售罄';

  @override
  String get eventCancelledBadge => '已取消';

  @override
  String get eventEndedBadge => '已结束';

  @override
  String eventSpotsLeft(int count) {
    return '剩余 $count';
  }

  @override
  String get eventCancelledMessage => '此活动已取消。';

  @override
  String get eventEndedMessage => '此活动已结束。';

  @override
  String get eventAddToCalendar => '添加到日历';

  @override
  String get eventShare => '分享';

  @override
  String get eventJoinOnline => '在线参加';

  @override
  String get eventOnlineNote => '参加链接在您的门票上。';

  @override
  String eventOrganiser(String name) {
    return '主办方：$name';
  }

  @override
  String get eventTicketsTitle => '门票';

  @override
  String get eventNoTickets => '门票尚未开售。';

  @override
  String get eventGetTickets => '领取门票';

  @override
  String get eventBuyTickets => '购买门票';

  @override
  String get eventSalesEnded => '售票已结束';

  @override
  String eventSalesEnd(String date) {
    return '$date停止售票';
  }

  @override
  String get eventNotInApp => '应用内不售';

  @override
  String eventYourTickets(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '您有 $count 张门票',
    );
    return '$_temp0';
  }

  @override
  String get eventSeeTickets => '查看我的门票';

  @override
  String get eventSeeEvent => '查看活动';

  @override
  String get ticketsHowMany => '购票数量';

  @override
  String get ticketsNamesTitle => '每张门票的姓名';

  @override
  String ticketNameLabel(int number) {
    return '第 $number 张门票';
  }

  @override
  String ticketsGetFree(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '领取 $count 张免费门票',
    );
    return '$_temp0';
  }

  @override
  String get ticketsContinueToPayment => '去支付';

  @override
  String get ticketsIssuedMessage => '完成。门票已放入“我的门票”。';

  @override
  String get ticketsPaidMessage => '支付成功。门票已放入“我的门票”。';

  @override
  String get ticketsSignInTitle => '您的门票都在这里';

  @override
  String get ticketsSignInMessage => '登录即可查看门票并在入口出示。';

  @override
  String get noTicketsTitle => '暂无门票';

  @override
  String get noTicketsMessage => '您获得的门票会显示在这里，附有入场二维码。';

  @override
  String get browseEvents => '浏览活动';

  @override
  String get ticketsOfflineNote => '您已离线：以下是保存在本机的门票。';

  @override
  String get ticketStatusValid => '有效';

  @override
  String get ticketStatusUsed => '已使用';

  @override
  String get ticketStatusCancelled => '已取消';

  @override
  String get ticketStatusRefunded => '已退款';

  @override
  String refundedAmount(String amount) {
    return '已退款 $amount';
  }

  @override
  String ticketUsedAt(String time) {
    return '$time已检票';
  }

  @override
  String get ticketShowAtDoor => '请在入口出示此码';

  @override
  String get ticketCancel => '取消门票';

  @override
  String get ticketCancelTitle => '要取消这张门票吗？';

  @override
  String get ticketCancelMessage => '您的名额将重新开售。此操作无法撤销。';

  @override
  String get ticketCancelledMessage => '门票已取消。';

  @override
  String ticketQrLabel(String name) {
    return '$name的门票二维码';
  }

  @override
  String get tabCampaigns => '募捐项目';

  @override
  String get tabMyDonations => '我的捐款';

  @override
  String get loadingCampaigns => '正在加载募捐项目';

  @override
  String get noCampaignsTitle => '暂无募捐项目';

  @override
  String get noCampaignsMessage => '募捐项目会显示在这里。';

  @override
  String campaignRaisedOf(String raised, String goal) {
    return '已筹 $raised，目标 $goal';
  }

  @override
  String campaignRaised(String raised) {
    return '已筹 $raised';
  }

  @override
  String campaignDonors(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count 位捐款人',
      zero: '暂无捐款人',
    );
    return '$_temp0';
  }

  @override
  String get campaignGoalReached => '目标已达成';

  @override
  String get campaignEnded => '已结束';

  @override
  String campaignEndsOn(String date) {
    return '$date结束';
  }

  @override
  String get donateTitle => '捐款';

  @override
  String get donateChooseAmount => '选择金额';

  @override
  String get donateOtherAmount => '其他金额';

  @override
  String donateMinimum(String amount) {
    return '最低捐款金额为 $amount。';
  }

  @override
  String get donateAmountInvalid => '请输入金额，例如 250。';

  @override
  String get donateChooseOne => '请选择一个金额。';

  @override
  String get donateOnce => '单次';

  @override
  String get donateMonthly => '每月';

  @override
  String get donateAnonymous => '匿名捐款';

  @override
  String get donateAnonymousHint => '募捐页面上不会显示您的姓名。';

  @override
  String get donateMessage => '留言（选填）';

  @override
  String get donateMessageHint => '随捐款一起展示的话';

  @override
  String donateButton(String amount) {
    return '捐款 $amount';
  }

  @override
  String get donateOnWebsite => '在网站上捐款';

  @override
  String get donateOnWebsiteNote => '捐款需在浏览器中通过我们的网站完成。完成后请返回应用。';

  @override
  String get donateClosed => '本募捐已结束，感谢您的支持。';

  @override
  String get donateThanks => '感谢您的捐款！';

  @override
  String get donateFailed => '无法打开捐款页面，请重试。';

  @override
  String get donateSignInHint => '请先登录，以便在应用中保存您的捐款记录和收据。';

  @override
  String get recentDonations => '最近捐款';

  @override
  String get anonymousDonor => '匿名';

  @override
  String get loadingDonations => '正在加载捐款记录';

  @override
  String get myDonationsSignInTitle => '您的捐款';

  @override
  String get myDonationsSignInMessage => '登录即可查看捐款记录和收据。';

  @override
  String get noDonationsTitle => '暂无捐款';

  @override
  String get noDonationsMessage => '登录状态下的捐款会连同收据显示在这里。';

  @override
  String get donationReceipt => '收据';

  @override
  String get downloadReceipt => '下载收据';

  @override
  String get shipmentTitle => '包裹';

  @override
  String shippedOnDate(String date) {
    return '$date发货';
  }

  @override
  String trackingNumberLine(String number) {
    return '快递单号：$number';
  }

  @override
  String get copyTrackingNumber => '复制快递单号';

  @override
  String get trackingNumberCopied => '快递单号已复制。';

  @override
  String get trackShipment => '查看物流';

  @override
  String waybillLine(String waybill) {
    return '运单：$waybill';
  }

  @override
  String get openWaybill => '打开运单';

  @override
  String get donationSeeCampaign => '查看募捐项目';

  @override
  String get notifyCampaignUpdates => '项目动态';

  @override
  String get pageOpenNow => '营业中';

  @override
  String get pageClosedDay => '已打烊';

  @override
  String get pageToday => '今天';

  @override
  String get pageDirections => '路线';

  @override
  String get pageWebsite => '网站';

  @override
  String get countdownDays => '天';

  @override
  String get countdownHours => '时';

  @override
  String get countdownMinutes => '最低';

  @override
  String get countdownSeconds => '秒';

  @override
  String get socialWhatsappChannel => 'WhatsApp 频道';

  @override
  String ratingOutOfFive(int count) {
    return '$count 星（满分 5 星）';
  }

  @override
  String slideOf(int index, int count) {
    return '第 $index 张，共 $count 张';
  }

  @override
  String get privacyGroup => '隐私';

  @override
  String get shareUsageStatistics => '分享使用情况统计';

  @override
  String shareUsageNote(String app) {
    return '帮助$app了解应用的使用情况，例如打开了哪些页面和内容。您的姓名、电话号码和邮箱地址绝不会发送。';
  }

  @override
  String get shareLink => '分享';

  @override
  String get sendCrashReports => '发送崩溃报告';

  @override
  String get sendCrashReportsHint =>
      '出现问题时，应用会发送故障信息、应用版本和手机型号，以便修复。绝不包含您的姓名、号码或输入的内容。';

  @override
  String get downloadNeedsInternetVideo => '本课视频来自视频网站，需要联网观看，无法保存离线学习。';

  @override
  String get downloadNeedsInternetPage => '本课显示的是网页，需要联网，无法保存离线学习。';

  @override
  String get downloadsOff => '此应用不支持保存课时离线观看。';

  @override
  String get downloadNotAvailable => '本课无法保存离线观看。';

  @override
  String get downloadFailed => '下载未完成，请重试。';

  @override
  String get downloadWaitsForConnection => '正在等待网络连接。';

  @override
  String downloadsSkipped(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '有 $count 节课未保存：其视频来自视频网站，需要联网观看。',
    );
    return '$_temp0';
  }

  @override
  String downloadsExpired(int days) {
    return '已保存的课时已删除：应用连续 $days 天无法核实您的访问权限。请联网后重新保存。';
  }

  @override
  String get downloadsTurnedOff => '已保存的课时已删除：此应用不再支持保存课时。';

  @override
  String downloadsAccessEnded(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '因访问权限已到期，$count 节已保存的课时已删除。',
    );
    return '$_temp0';
  }

  @override
  String get downloadsNotificationRunning => '正在保存离线内容';

  @override
  String get downloadsNotificationPaused => '下载已暂停';

  @override
  String get downloadsNotificationDone => '已可离线观看';

  @override
  String get downloadsNotificationDoneBody => '课时已就绪，无需网络即可观看。';

  @override
  String get downloadsNotificationFailed => '下载失败';

  @override
  String get downloads => '下载';

  @override
  String get downloadLesson => '离线保存';

  @override
  String get downloadCourse => '离线保存整门课程';

  @override
  String downloadSaving(int saved, int total) {
    return '正在保存离线内容 · $saved/$total';
  }

  @override
  String downloadSavingLesson(int percent) {
    return '正在保存离线内容 · $percent%';
  }

  @override
  String get downloadSaved => '已可离线观看';

  @override
  String downloadCourseSaved(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count 节课已离线保存',
    );
    return '$_temp0';
  }

  @override
  String get downloadQueued => '等待下载';

  @override
  String get downloadPaused => '已暂停';

  @override
  String get downloadPause => '暂停';

  @override
  String get downloadResume => '继续';

  @override
  String get downloadRetry => '重试';

  @override
  String get downloadCancel => '取消下载';

  @override
  String get downloadDelete => '从本机删除';

  @override
  String get downloadsDeleteAll => '删除全部下载';

  @override
  String get downloadsDeleteAllConfirm => '要从本机删除所有已保存的课时吗？联网后可以重新保存。';

  @override
  String get downloadsDeleteCourseConfirm => '要从本机删除本课程已保存的课时吗？';

  @override
  String get delete => '删除';

  @override
  String get downloadsStorage => '已用空间';

  @override
  String get downloadsWifiOnly => '仅在 Wi-Fi 下下载';

  @override
  String get downloadsWifiOnlyHint => '节省流量：连接 Wi-Fi 后才会下载。';

  @override
  String get downloadsEmptyTitle => '暂无下载内容';

  @override
  String get downloadsEmptyMessage =>
      '保存单节课或整门课程，无网络也能观看和阅读：在课程或课时上点按“离线保存”即可。';

  @override
  String downloadsNote(int days) {
    return '已保存的课时会加密存放在本应用内，不会出现在相册或文件中。课程访问权限到期后，或连续 $days 天未联网时，将自动删除。';
  }

  @override
  String downloadsKeptFor(int days) {
    String _temp0 = intl.Intl.pluralLogic(
      days,
      locale: localeName,
      other: '无网络时还可保留 $days 天',
    );
    return '$_temp0';
  }

  @override
  String get downloadsUnsupported => '下载功能可在手机应用中使用。';

  @override
  String get downloadStarted => '正在保存离线内容，您可以继续使用应用。';

  @override
  String downloadCourseStarted(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '正在离线保存 $count 节课。',
      zero: '您可打开的课时都已保存。',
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
  String get lessonCompleteOffline => '已标记完成，联网后会自动提交。';

  @override
  String get reviewCourse => '回顾课程';

  @override
  String courseCompletedOn(String date) {
    return '完成日期：$date';
  }

  @override
  String get courseCompletedTitle => '您已学完本课程';

  @override
  String get viewCertificate => '查看证书';

  @override
  String get startCourseAgain => '重新学习本课程';

  @override
  String get startCourseAgainTitle => '要重新学习本课程吗？';

  @override
  String get startCourseAgainMessage =>
      '本课程的学习进度将清除，包括已完成的课时和视频观看位置。您仍保留报名资格，从第一课开始。';

  @override
  String get startCourseAgainConfirm => '重新开始';

  @override
  String completedCourseLabel(String title) {
    return '$title，已完成';
  }

  @override
  String get screenProtected => '此内容受保护，录屏或屏幕共享时会隐藏。';

  @override
  String get screenshotProtected => '此内容受保护，不允许截屏。';

  @override
  String get fileOpenFailed => '无法打开此文件。';

  @override
  String get fileInAppOnly => '此文件无法在此显示';

  @override
  String get fileInAppOnlyMessage =>
      '课程文件仅能在应用内打开，支持 PDF、图片和文本。请向老师索取此文件的 PDF 版本。';

  @override
  String get fileInAppOnlyMessageApp => '此文件仅能在应用内打开，支持 PDF、图片和文本。请索取 PDF 版本。';

  @override
  String pageOf(int page, int total) {
    return '第 $page 页，共 $total 页';
  }

  @override
  String get coursePasswordTitle => '本课程设有密码';

  @override
  String get coursePasswordWebsite => '请在网站上输入密码。在网站加入课程后，这里也可以打开。';

  @override
  String get coursePasswordInApp => '无法在应用中打开。';

  @override
  String get courseOpenOnWebsite => '在网站上打开';

  @override
  String get membershipShowAtDoor => '请在入口出示';

  @override
  String membershipQrLabel(String plan) {
    return '您的$plan会员二维码';
  }

  @override
  String get reviewReplyTitle => '学院回复';

  @override
  String get reviewHiddenNote => '已被学院隐藏，仅您可见。';

  @override
  String get qnaHiddenNote => '已被学院隐藏，仅您可见。';

  @override
  String get membershipFrozen => '已冻结';

  @override
  String membershipFrozenUntil(String date) {
    return '冻结至 $date';
  }

  @override
  String get membershipFrozenOpen => '冻结中，解冻后恢复';

  @override
  String membershipFreezesOn(String date) {
    return '自 $date起冻结';
  }

  @override
  String get membershipFrozenAtDoor => '您的会员已冻结，解冻前此码无法用于入场。';

  @override
  String get tabChat => '聊天';

  @override
  String get chatTitle => '聊天';

  @override
  String get chatLoading => '正在加载聊天';

  @override
  String get chatEmptyTitle => '暂无聊天';

  @override
  String get chatEmptyMessage => '您的聊天会显示在这里。';

  @override
  String chatSignInTitle(String business) {
    return '与$business聊天';
  }

  @override
  String get chatSignInMessage => '登录后即可发送消息并在此获得回复。';

  @override
  String get chatStart => '发送消息';

  @override
  String get chatCourseGroup => '课程群';

  @override
  String chatMemberCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count 名成员',
    );
    return '$_temp0';
  }

  @override
  String get chatNoMessagesTitle => '打个招呼吧';

  @override
  String get chatNoMessagesMessage => '您收发的消息会显示在这里。';

  @override
  String get chatLoadingMessages => '正在加载消息';

  @override
  String get chatOlder => '查看更早的消息';

  @override
  String get chatAttach => '添加附件';

  @override
  String get chatGallery => '照片或视频';

  @override
  String get chatTakePhoto => '拍照';

  @override
  String get chatRecordVideo => '录像';

  @override
  String get chatChooseFile => '文件';

  @override
  String get chatPhoto => '照片';

  @override
  String get chatVideo => '视频';

  @override
  String get chatVoice => '语音消息';

  @override
  String get chatFile => '文件';

  @override
  String get chatRecord => '录制语音消息';

  @override
  String chatRecording(String time) {
    return '正在录音 $time';
  }

  @override
  String get chatStopAndSend => '发送语音消息';

  @override
  String get chatMicDenied => '请在手机设置中允许使用麦克风，以便录制语音消息。';

  @override
  String get chatSending => '发送中';

  @override
  String chatUploading(int percent) {
    return '发送中 $percent%';
  }

  @override
  String get chatNotSent => '发送失败，点按重试。';

  @override
  String get chatDeleted => '此消息已删除。';

  @override
  String get chatDeleteMessage => '删除消息';

  @override
  String get chatDeleteConfirm => '要为所有人删除此消息吗？';

  @override
  String get chatReport => '举报';

  @override
  String get chatReportTitle => '您为什么举报这条消息？';

  @override
  String get chatReportSpam => '垃圾信息';

  @override
  String get chatReportAbuse => '辱骂或骚扰';

  @override
  String get chatReportInappropriate => '不当内容';

  @override
  String get chatReportOther => '其他原因';

  @override
  String chatReported(String business) {
    return '谢谢。$business会进行核查。';
  }

  @override
  String get chatMembers => '成员';

  @override
  String get chatBlock => '拉黑';

  @override
  String get chatUnblock => '解除拉黑';

  @override
  String chatBlockTitle(String name) {
    return '要拉黑$name吗？';
  }

  @override
  String chatBlockMessage(String name) {
    return '您在任何群里都将看不到$name的消息，对方不会收到通知。';
  }

  @override
  String get chatBlocked => '已拉黑';

  @override
  String get chatCantSend => '您可以查看此聊天，但无法发送消息。';

  @override
  String get chatTooBig => '文件过大，无法发送。';

  @override
  String get chatStorageFull => '暂时无法发送文件，仍可发送文字。';

  @override
  String get chatFileType =>
      '不支持发送此类文件。请发送照片、视频，或 PDF、Word、Excel、PowerPoint、文本文件。';

  @override
  String get chatUnavailable => '聊天功能暂时无法使用。';

  @override
  String get chatUploadRefused => '文件发送失败，请重试。';

  @override
  String get chatUploadExpired => '文件发送链接已失效，请重试。';

  @override
  String get chatPlayVoice => '播放语音消息';

  @override
  String get chatPauseVoice => '暂停语音消息';

  @override
  String chatOpenFile(String name) {
    return '打开$name';
  }

  @override
  String chatMessageFrom(String name, String text) {
    return '$name: $text';
  }

  @override
  String get chatMore => '增加';

  @override
  String chatBlockPerson(String name) {
    return '拉黑$name';
  }

  @override
  String opensOn(String date) {
    return '$date开放';
  }

  @override
  String accessUntil(String date) {
    return '访问有效期至 $date';
  }

  @override
  String get siteMemberships => '我的会员';

  @override
  String get siteMembershipsNoneTitle => '暂无会员';

  @override
  String get siteMembershipsNoneMessage => '您在我们网站上开通的会员和订阅会显示在这里。';

  @override
  String get siteMembershipsManaged => '会员需在我们的网站上管理。';

  @override
  String get siteMembershipActive => '有效';

  @override
  String get siteMembershipOnHold => '已暂缓';

  @override
  String get siteMembershipCancelled => '已取消';

  @override
  String siteMembershipRenews(String date) {
    return '$date续费';
  }

  @override
  String siteMembershipEnds(String date) {
    return '$date到期';
  }

  @override
  String siteMembershipCourses(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count 门课程',
    );
    return '$_temp0';
  }

  @override
  String get courseMembershipTitle => '会员专享';

  @override
  String courseMembershipPlans(String plans) {
    return '本课程包含在我们网站的会员中：$plans。';
  }

  @override
  String get courseMembershipAny => '本课程包含在我们网站的会员中。';

  @override
  String get courseMembershipWebsite => '在网站上查看会员方案';

  @override
  String get couponHave => '有优惠码？';

  @override
  String get couponCode => '优惠码';

  @override
  String get couponApply => '使用';

  @override
  String get couponRemove => '移除优惠码';

  @override
  String couponApplied(String code) {
    return '已使用$code';
  }

  @override
  String couponAtCheckout(String code) {
    return '$code将在结算时生效。';
  }

  @override
  String couponNotApplied(String code) {
    return '$code不适用。';
  }

  @override
  String get cartDiscount => '优惠';

  @override
  String get cartShipping => '运费';

  @override
  String get cartTaxes => '税费';

  @override
  String get cartTotal => '合计';

  @override
  String get plusShippingAtCheckout => '结算时另加运费和税费。';

  @override
  String get notifyOrderUpdates => '订单动态';

  @override
  String get requestReturn => '申请退货';

  @override
  String get returnReasonTitle => '退货原因是什么？';

  @override
  String get returnReasonDamaged => '收到时已损坏';

  @override
  String get returnReasonWrongItem => '发错商品';

  @override
  String get returnReasonNotAsDescribed => '与描述不符';

  @override
  String get returnReasonNoLongerNeeded => '不再需要';

  @override
  String get returnReasonOther => '其他原因';

  @override
  String get returnNote => '给店铺留言（选填）';

  @override
  String get returnNoteRequired => '请向店铺说明原因';

  @override
  String get sendReturnRequest => '提交申请';

  @override
  String get returnRequested => '退货申请已提交，店铺会在此回复。';

  @override
  String get returnStatusRequested => '退货审核中';

  @override
  String get returnStatusApproved => '退货已通过';

  @override
  String get returnStatusDeclined => '退货被拒绝';

  @override
  String returnShopReply(String reply) {
    return '店铺回复：$reply';
  }

  @override
  String get myPoints => '我的积分';

  @override
  String pointsBalance(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count 积分',
    );
    return '$_temp0';
  }

  @override
  String pointsWorth(String value) {
    return '下次下单可抵 $value';
  }

  @override
  String pointsRule(String spend, String value) {
    return '购买商品每消费 $spend得 1 积分，每积分价值 $value。';
  }

  @override
  String cartPointsFrom(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '满 $count 积分即可使用。',
    );
    return '$_temp0';
  }

  @override
  String cartUsePoints(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '使用 $count 积分',
    );
    return '$_temp0';
  }

  @override
  String cartPointsWorth(String value) {
    return '本单优惠 $value';
  }

  @override
  String get cartPointsDiscount => '积分';

  @override
  String get pointsHistory => '记录';

  @override
  String get pointsReasonEarned => '获得';

  @override
  String get pointsReasonUsed => '已使用';

  @override
  String get pointsReasonGivenBack => '已返还';

  @override
  String get pointsReasonTakenBack => '已扣回';

  @override
  String get noPointsYet => '暂无积分。订单完成后即可获得。';

  @override
  String orderPointsUsed(int count, String amount) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '已用 $count 积分：−$amount',
    );
    return '$_temp0';
  }

  @override
  String orderPointsEarned(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '获得 $count 积分',
    );
    return '$_temp0';
  }

  @override
  String cartTaxIncluded(String amount, String tax) {
    return '含$tax $amount';
  }

  @override
  String payOutsideDue(String total, String date, String number) {
    return '请按以下方式在$date前支付 $total，付款时注明订单号 $number。款项到账后，店铺将确认您的订单。';
  }

  @override
  String get pageFormSent => '已发送，谢谢。';

  @override
  String get pageFormSignIn => '登录后发送';

  @override
  String get pageFormRequired => '此项为必填项';

  @override
  String get pageFormInvalidEmail => '请输入有效的邮箱';

  @override
  String get pageFormInvalidPhone => '请输入有效的电话号码';

  @override
  String get pageFormInvalidNumber => '请输入数字';

  @override
  String get pageFormChooseOne => '请选择一项';

  @override
  String storePricePerMonth(String price) {
    return '$price/月';
  }

  @override
  String storePricePerYear(String price) {
    return '$price/年';
  }

  @override
  String get storeSubscribe => '订阅';

  @override
  String get storeMembershipSubscribe => '订阅会员即可打开本课程。';

  @override
  String storeSubscriptionTerms(String store) {
    return '确认购买后，款项将从您的 $store 账户扣除。订阅按相同价格在每个周期自动续订，直至您取消。您可在 $store 账户设置中管理或取消订阅。';
  }

  @override
  String get storeManageSubscription => '管理订阅';

  @override
  String get storeRestorePurchases => '恢复购买';

  @override
  String get storePurchasesGroup => '购买记录';

  @override
  String get storeRestored => '您的购买已恢复。';

  @override
  String get storeRestoredNone => '此账户没有可恢复的购买记录。';

  @override
  String get storePending => '等待支付。付款完成后即可访问。';

  @override
  String get storeMembershipActive => '您的会员已生效。';

  @override
  String get storeRetryLater => '您的购买已成功，但暂时无法确认，系统会自动重试。';

  @override
  String get storeInvalidReceipt => '此购买无法使用。如已扣款，请联系我们。';

  @override
  String get storePurchaseInUse => '此购买属于本应用的另一个账户，请登录该账户使用。';

  @override
  String get storePurchaseEnded => '此购买已结束或已退款。';

  @override
  String get storePurchaseFailed => '购买未成功，请重试。';

  @override
  String get storeUnavailable => '此设备暂时无法购买。';

  @override
  String get headerSearch => '搜索';

  @override
  String get tabSend => '发送';

  @override
  String get tabShipments => '我的包裹';

  @override
  String get tabCourier => '快递员';

  @override
  String get sendTitle => '寄包裹';

  @override
  String get sendService => '服务类型';

  @override
  String get sendPickup => '取件';

  @override
  String get sendDropoff => '送达';

  @override
  String get placeAddress => '地址';

  @override
  String get placeDetails => '楼栋、楼层、标志物（选填）';

  @override
  String get placeUseMyLocation => '我的位置';

  @override
  String get placePasteLink => '粘贴地图链接';

  @override
  String get placeOnMap => '在地图上选';

  @override
  String get placeLocated => '位置已设置';

  @override
  String get placeNotLocated => '尚未设置位置（选填）';

  @override
  String get placeLocationNeeded => '请用当前位置、地图链接或地图设置此地点：价格按距离计算。';

  @override
  String get placeRemoveLocation => '移除';

  @override
  String get pasteLinkTitle => '粘贴地图链接';

  @override
  String get pasteLinkHint => 'Google 地图或 Apple 地图链接，或 WhatsApp 上分享的位置';

  @override
  String get pasteLinkUse => '使用此地点';

  @override
  String get pasteLinkFailed => '链接中找不到地点。';

  @override
  String get locateOff => '请在手机设置中开启定位。';

  @override
  String get locateDenied => '请在手机设置中允许应用使用您的位置。';

  @override
  String get locateFailed => '无法确定您的位置。请重试或在地图上设置地点。';

  @override
  String get mapPickTitle => '移动地图至该地点';

  @override
  String get mapPickConfirm => '使用此地点';

  @override
  String get sendZone => '区域';

  @override
  String get sendRecipient => '收件人';

  @override
  String get recipientName => '名称';

  @override
  String get recipientPhone => '手机号';

  @override
  String get sendParcelSection => '包裹';

  @override
  String get parcelSmall => '小件';

  @override
  String get parcelMedium => '中件';

  @override
  String get parcelLarge => '大件';

  @override
  String get parcelDescription => '物品内容（选填）';

  @override
  String get sendNotes => '给快递员的备注（选填）';

  @override
  String get sendPayment => '支付';

  @override
  String get payCash => '现金交给快递员';

  @override
  String get payCard => '银行卡';

  @override
  String get sendPrice => '价格';

  @override
  String get sendPriceCalculating => '计算中…';

  @override
  String get sendPriceMissing => '请输入两个地址以查看价格。';

  @override
  String distanceKm(String km) {
    return '$km 公里';
  }

  @override
  String get sendButton => '寄出包裹';

  @override
  String get sendSignIn => '登录后发送';

  @override
  String get sendFillPlace => '请输入取件地址和送达地址。';

  @override
  String get sendFillRecipient => '请输入收件人姓名和手机号。';

  @override
  String get sendSent => '已提交。快递员出发后会通知您。';

  @override
  String get sendPaid => '已支付，包裹正在等待快递员接单。';

  @override
  String get loadingShipments => '正在加载包裹';

  @override
  String get noShipmentsTitle => '暂无包裹';

  @override
  String get noShipmentsMessage => '您寄出的包裹会显示在这里，可查看各阶段进度。';

  @override
  String get shipmentsSignInTitle => '您的包裹';

  @override
  String get shipmentsSignInMessage => '登录即可寄件并跟踪包裹。';

  @override
  String shipmentHeading(String reference) {
    return '包裹 $reference';
  }

  @override
  String get shipmentAwaitingPayment => '待支付';

  @override
  String get shipmentPending => '等待快递员接单';

  @override
  String get shipmentAssigned => '快递员正前往取件';

  @override
  String get shipmentPickedUp => '已取件';

  @override
  String get shipmentOnTheWay => '运送中';

  @override
  String get shipmentDelivered => '已送达';

  @override
  String get shipmentFailed => '无法送达';

  @override
  String get shipmentCancelled => '已取消';

  @override
  String get shipmentCourier => '快递员';

  @override
  String get callCourier => '电话';

  @override
  String get shipmentWaitingCourier => '正在为您的包裹寻找快递员。';

  @override
  String trackingCourierAt(String time) {
    return '配送员位置 · $time';
  }

  @override
  String get trackingOpenMap => '在地图中打开';

  @override
  String get trackingNoPosition => '快递员分享位置后，您即可查看。';

  @override
  String get paymentPaid => '付费';

  @override
  String get paymentUnpaid => '尚未支付';

  @override
  String get payNow => '立即支付';

  @override
  String get cancelShipment => '取消包裹';

  @override
  String get cancelShipmentConfirm => '要取消这个包裹吗？';

  @override
  String get cancelShipmentYes => '确认取消';

  @override
  String get keepIt => '暂不取消';

  @override
  String get shipmentCancelledToast => '已取消。';

  @override
  String get shipmentStages => '运送进度';

  @override
  String get directionsButton => '路线';

  @override
  String get courierTitle => '快递员';

  @override
  String get courierOnDuty => '接单中';

  @override
  String get courierOffDutyHint => '已下线：不会派给您新订单。';

  @override
  String courierDeliveredToday(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '今天已送达 $count 单',
      zero: '今天还没有送达记录',
    );
    return '$_temp0';
  }

  @override
  String get courierMyJobs => '我的任务';

  @override
  String get courierWaiting => '待接单';

  @override
  String get courierDone => '完成';

  @override
  String get loadingJobs => '正在加载任务';

  @override
  String get noJobsTitle => '此处暂无任务';

  @override
  String get noJobsMessage => '新任务会显示在这里，并向您发送通知。';

  @override
  String get noWaitingTitle => '没有待接任务';

  @override
  String get noWaitingOffDuty => '上线后即可查看待接任务。';

  @override
  String get notCourierTitle => '快递员专用';

  @override
  String get notCourierMessage => '此页面仅供公司快递员使用。请让公司添加您的号码。';

  @override
  String get customerView => '顾客视图';

  @override
  String get sharingLocation => '包裹运送途中且此页面打开时，顾客可看到您的位置。';

  @override
  String jobTitle(String reference) {
    return '任务 $reference';
  }

  @override
  String jobCollect(String amount) {
    return '代收 $amount';
  }

  @override
  String jobCollectBanner(String amount) {
    return '送达时请收取现金 $amount。';
  }

  @override
  String get jobPaidByCard => '已刷卡支付，无需收款。';

  @override
  String get jobPhonesAfterTaking => '接单后显示号码。';

  @override
  String callSender(String name) {
    return '拨打$name电话';
  }

  @override
  String callRecipient(String name) {
    return '拨打$name电话';
  }

  @override
  String get jobTake => '接单';

  @override
  String get jobTaken => '任务已归您，请前往取件。';

  @override
  String get jobUpdated => '已保存，已通知顾客。';

  @override
  String get deliveredDone => '已送达，干得好。';

  @override
  String get stepPickedUp => '我已取件';

  @override
  String get stepOnTheWay => '我正在途中';

  @override
  String get stepDelivered => '已送达';

  @override
  String get stepFailed => '无法送达';

  @override
  String get stepReleased => '退回任务';

  @override
  String get releaseConfirm => '要退回此任务吗？其他快递员会接手。';

  @override
  String get failReasonTitle => '为什么无法送达？';

  @override
  String get failReasonHint => '例如：无人应答';

  @override
  String get failReasonSend => '发送';

  @override
  String get courierMode => '配送模式';

  @override
  String get tabRestaurants => '餐厅';

  @override
  String get tabFoodOrders => '我的订单';

  @override
  String get tabRestaurantDesk => '餐厅';

  @override
  String get restaurantMode => '餐厅模式';

  @override
  String get restaurantsSearchHint => '搜索餐厅和菜品';

  @override
  String get cuisineAll => '全部';

  @override
  String get loadingRestaurants => '正在加载餐厅';

  @override
  String get noRestaurantsTitle => '这里暂无餐厅';

  @override
  String get noRestaurantsMessage => '请换个关键词或菜系，或稍后再来。';

  @override
  String get restaurantClosed => '已打烊';

  @override
  String restaurantOpensAt(String time) {
    return '$time开门';
  }

  @override
  String get restaurantBusy => '当前繁忙';

  @override
  String get restaurantNoDelivery => '无法配送到您的地址';

  @override
  String restaurantMinutes(int minutes) {
    return '$minutes 分钟';
  }

  @override
  String restaurantMinOrder(String amount) {
    return '起送 $amount';
  }

  @override
  String restaurantFee(String amount) {
    return '配送费 $amount';
  }

  @override
  String get dishSoldOut => '已售罄';

  @override
  String get dishPopular => '热门';

  @override
  String get dishNote => '给厨房的备注（选填）';

  @override
  String get foodAdded => '已加入购物车。';

  @override
  String get cartReplaceTitle => '要新建购物车吗？';

  @override
  String cartReplaceMessage(String restaurant) {
    return '购物车里有$restaurant的菜品，添加此菜品将清空购物车。';
  }

  @override
  String get cartReplaceYes => '新建购物车';

  @override
  String foodViewCart(int count) {
    return '查看购物车（$count）';
  }

  @override
  String get foodCartTitle => '您的订单';

  @override
  String get foodCartEmptyTitle => '购物车是空的';

  @override
  String get foodCartEmptyMessage => '请选择餐厅并添加菜品。';

  @override
  String get foodDeliverTo => '配送至';

  @override
  String get foodSubtotal => '商品小计';

  @override
  String get foodDeliveryFee => '外送';

  @override
  String get foodTotal => '合计';

  @override
  String get foodTotalMissing => '请输入地址以查看总价。';

  @override
  String get foodYourPhone => '您的手机号（方便骑手联系）';

  @override
  String get foodPlaceOrder => '提交订单';

  @override
  String get foodSignInToOrder => '登录后下单';

  @override
  String get foodFillAddress => '请输入配送地址。';

  @override
  String get foodFillPhone => '请输入手机号，方便骑手联系您。';

  @override
  String get foodOrderSent => '您的订单已发送给餐厅。';

  @override
  String get foodOrderPaid => '支付成功，订单已发送给餐厅。';

  @override
  String foodEta(int minutes) {
    return '约 $minutes 分钟';
  }

  @override
  String get foodAwaitingPayment => '待支付';

  @override
  String get foodPlaced => '已发送给餐厅';

  @override
  String get foodAccepted => '正在制作';

  @override
  String get foodReady => '等待骑手取餐';

  @override
  String get foodPickedUp => '已取餐';

  @override
  String get foodOnTheWay => '运送中';

  @override
  String get foodDelivered => '已送达';

  @override
  String get foodRejected => '商家未接单';

  @override
  String get foodCancelled => '已取消';

  @override
  String get foodFailed => '无法送达';

  @override
  String foodOrderHeading(String reference) {
    return '订单 $reference';
  }

  @override
  String foodReadyAt(String time) {
    return '预计 $time左右备好';
  }

  @override
  String get rejectClosing => '餐厅即将打烊';

  @override
  String get rejectTooBusy => '目前太忙';

  @override
  String get rejectItemUnavailable => '部分菜品暂时缺货';

  @override
  String get rejectOther => '其他原因';

  @override
  String get foodCancel => '取消订单';

  @override
  String get foodCancelConfirm => '要取消此订单吗？';

  @override
  String get foodCancelledToast => '订单已取消。';

  @override
  String get foodCallRestaurant => '致电餐厅';

  @override
  String get foodRestaurant => '餐厅';

  @override
  String get foodDishes => '菜品';

  @override
  String get foodWaitingRestaurant => '正在等待餐厅接单。';

  @override
  String get foodRateTitle => '评价订单';

  @override
  String get rateRestaurant => '餐厅';

  @override
  String get rateCourier => '骑手';

  @override
  String get rateComment => '还有什么想说的？（选填）';

  @override
  String get rateSend => '提交评分';

  @override
  String get rateThanks => '感谢您的评分。';

  @override
  String get ratePickStars => '请为餐厅选择星级。';

  @override
  String foodRated(int stars) {
    return '您的评分：$stars 星（满分 5 星）。';
  }

  @override
  String rateStar(int stars) {
    return '$stars 星';
  }

  @override
  String get loadingFoodOrders => '正在加载您的订单';

  @override
  String get noFoodOrdersTitle => '暂无订单';

  @override
  String get noFoodOrdersMessage => '您的点餐订单会显示在这里。';

  @override
  String get foodOrderFood => '点餐';

  @override
  String get foodOrdersSignInTitle => '登录查看订单';

  @override
  String get foodOrdersSignInMessage => '您的订单及配送进度会显示在这里。';

  @override
  String get deskNew => '新订单';

  @override
  String get deskPreparing => '制作中';

  @override
  String get deskDone => '已完成';

  @override
  String get deskAccepting => '正在接单';

  @override
  String deskPausedUntil(String time) {
    return '暂停接单至 $time';
  }

  @override
  String get deskClosedHours => '非营业时间，已停止接单';

  @override
  String deskToday(int count, String sales) {
    return '今日：$count 单 · $sales';
  }

  @override
  String get deskPause => '暂停接收新订单';

  @override
  String get deskPauseFor => '暂停接单时长';

  @override
  String get deskOpenAgain => '恢复接单';

  @override
  String get notRestaurantTitle => '餐厅专用';

  @override
  String get notRestaurantMessage => '此页面仅供我们合作配送的餐厅员工使用。';

  @override
  String get loadingRestaurantOrders => '正在加载订单';

  @override
  String get noRestaurantOrdersTitle => '此处暂无订单';

  @override
  String get noRestaurantOrdersMessage => '新订单到达后会显示在这里。';

  @override
  String get deskAccept => '接单';

  @override
  String get deskAcceptTitle => '多少分钟后备好？';

  @override
  String get deskAccepted => '已接单，已通知顾客。';

  @override
  String get deskReject => '无法接单';

  @override
  String get deskRejectTitle => '为什么无法接单？';

  @override
  String get deskRejectNote => '给顾客的备注（选填）';

  @override
  String get deskRejected => '已拒单，已通知顾客。';

  @override
  String get deskMarkReady => '等待骑手取餐';

  @override
  String get deskMarkedReady => '已标记为备好。';

  @override
  String get deskCustomer => '顾客';

  @override
  String get tabRide => '行程';

  @override
  String get tabMyRides => '我的行程';

  @override
  String get tabDriver => '司机';

  @override
  String get rideWhereTo => '要去哪儿？';

  @override
  String get ridePickup => '上车点';

  @override
  String get rideDropoff => '目的地';

  @override
  String get rideMyLocation => '我的位置';

  @override
  String get rideWhen => '时间';

  @override
  String get rideNow => '现在';

  @override
  String get rideLater => '稍后';

  @override
  String rideScheduledFor(String time) {
    return '$time上车';
  }

  @override
  String get rideChooseCar => '选择车型';

  @override
  String get rideSignInForFares => '登录查看车费。';

  @override
  String get rideFillPlaces => '请用当前位置、地图链接或地图设置上车点和目的地。';

  @override
  String rideTrip(String km, int minutes) {
    return '$km 公里 · 约 $minutes 分钟';
  }

  @override
  String get rideMeteredNote => '最终车费以计价器为准';

  @override
  String rideSeats(int seats) {
    String _temp0 = intl.Intl.pluralLogic(
      seats,
      locale: localeName,
      other: '$seats 座',
    );
    return '$_temp0';
  }

  @override
  String ridePickupIn(int minutes) {
    return '距您 $minutes 分钟';
  }

  @override
  String get rideNoneNearby => '附近暂无车辆';

  @override
  String rideDiscount(String amount) {
    return '优惠码：立减 $amount';
  }

  @override
  String ridePreviousFee(String amount) {
    return '含上次取消行程的费用 $amount';
  }

  @override
  String get ridePromoCode => '优惠码（选填）';

  @override
  String get rideNotes => '给司机留言';

  @override
  String get rideCardAfter => '行程结束后用银行卡支付。';

  @override
  String get rideRequest => '呼叫车辆';

  @override
  String get rideBook => '预约用车';

  @override
  String get rideScheduled => '已预约';

  @override
  String get rideSearching => '正在寻找司机';

  @override
  String get rideAccepted => '司机正在赶来';

  @override
  String get rideArrived => '司机已到达';

  @override
  String get rideInProgress => '运送中';

  @override
  String get rideCompleted => '已完成';

  @override
  String get rideCancelled => '已取消';

  @override
  String get rideNoDriver => '未找到司机';

  @override
  String get rideSearchingHint => '正在询问附近的司机。';

  @override
  String get rideArrivedHint => '司机正在上车点等您。';

  @override
  String get rideNoDriverHint => '暂无司机接单，请几分钟后再试。';

  @override
  String get rideTryAgain => '重试';

  @override
  String rideHeading(String reference) {
    return '行程 $reference';
  }

  @override
  String get ridePin => '您的验证码';

  @override
  String get ridePinHint => '上车时请将此码告诉司机。';

  @override
  String get rideCall => '电话';

  @override
  String rideDriverSeen(String time) {
    return '$time时司机的位置';
  }

  @override
  String get rideShare => '分享行程';

  @override
  String rideShareText(String url) {
    return '查看我的行程：$url';
  }

  @override
  String get rideSos => '紧急求助';

  @override
  String get rideSosTitle => '紧急呼叫';

  @override
  String rideSosMessage(String number) {
    return '要拨打$number吗？仅限紧急情况使用。';
  }

  @override
  String get rideSosCall => '立即拨打';

  @override
  String get rideCancel => '取消行程';

  @override
  String get rideCancelConfirm => '您为什么取消？';

  @override
  String rideCancelFeeNote(String fee, int minutes) {
    return '司机接单 $minutes 分钟后取消需支付 $fee，将计入下次行程。';
  }

  @override
  String get rideReasonChangedPlans => '行程有变';

  @override
  String get rideReasonDriverLate => '司机到得太慢';

  @override
  String get rideReasonDriverAsked => '司机要求我取消';

  @override
  String get rideReasonWrongPlace => '上车点错误';

  @override
  String get rideReasonOther => '其他原因';

  @override
  String get rideCancelledToast => '行程已取消。';

  @override
  String rideCancelledFee(String fee) {
    return '行程已取消。$fee将计入下次行程。';
  }

  @override
  String get rideCancelledByYou => '您已取消';

  @override
  String get rideCancelledByCompany => '平台已取消';

  @override
  String rideFeeCharged(String fee) {
    return '费用：$fee';
  }

  @override
  String get rideFare => '车费';

  @override
  String get rideFareEstimate => '预估车费';

  @override
  String get ridePaid => '已支付，谢谢。';

  @override
  String get rideRateTitle => '您对司机的评价如何？';

  @override
  String rideRated(int stars) {
    return '您给司机打了 $stars 星（满分 5 星）。';
  }

  @override
  String get myRidesSignInTitle => '登录查看行程';

  @override
  String get myRidesSignInMessage => '您的行程及收据会显示在这里。';

  @override
  String get loadingRides => '正在加载行程';

  @override
  String get noRidesTitle => '暂无行程';

  @override
  String get noRidesMessage => '您想去哪里？';

  @override
  String get driverTitle => '司机';

  @override
  String get riderView => '乘客视图';

  @override
  String get driverMode => '司机模式';

  @override
  String get notDriverTitle => '司机专用';

  @override
  String get notDriverMessage => '此页面仅供公司司机使用。请让公司添加您的号码。';

  @override
  String get driverOnline => '线上';

  @override
  String get driverOfflineHint => '上线后即可接单。';

  @override
  String driverToday(int rides, String earned) {
    String _temp0 = intl.Intl.pluralLogic(
      rides,
      locale: localeName,
      other: '今天 $rides 单 · $earned',
      zero: '今天还没有行程',
    );
    return '$_temp0';
  }

  @override
  String get driverWaiting => '正在等待订单。请保持此页面打开：在线期间会共享您的位置。';

  @override
  String get driverSharing => '在线且此页面打开时，您的位置会共享给公司和乘客。';

  @override
  String get driverOffer => '新订单';

  @override
  String driverSecondsLeft(int seconds) {
    return '$seconds 秒';
  }

  @override
  String driverPickupKm(String km) {
    return '距上车点 $km 公里';
  }

  @override
  String get driverAccept => '接单';

  @override
  String get driverDecline => '拒绝';

  @override
  String get driverOpenRide => '打开当前行程';

  @override
  String get driverCurrent => '进行中';

  @override
  String get driverDone => '已完成';

  @override
  String get driverEarnings => '收入';

  @override
  String get driverNoRides => '此处暂无行程';

  @override
  String get driverNoRidesMessage => '您接的行程会显示在这里。';

  @override
  String get earningsToday => '今天';

  @override
  String get earningsWeek => '本周';

  @override
  String get earningsMonth => '本月';

  @override
  String get earningsRides => '行程';

  @override
  String get earningsFares => '车费';

  @override
  String get earningsCash => '已收现金';

  @override
  String get earningsCompany => '公司分成';

  @override
  String get earningsEarned => '您的收入';

  @override
  String earningsRidesCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count 单',
    );
    return '$_temp0';
  }

  @override
  String get driverArrived => '我已到达';

  @override
  String get driverStart => '开始行程';

  @override
  String get driverEnd => '结束行程';

  @override
  String driverWaitingSince(String time) {
    return '自 $time起等待';
  }

  @override
  String driverCollect(String amount) {
    return '请收取现金 $amount。';
  }

  @override
  String get driverCardRide => '乘客在应用内用银行卡支付。';

  @override
  String get driverRider => '乘客';

  @override
  String get driverPinTitle => '乘客验证码';

  @override
  String get driverPinHint => '请向乘客索取其应用中的 4 位验证码。';

  @override
  String get driverCancelTitle => '要取消此行程吗？';

  @override
  String driverNoShowAfter(int minutes) {
    return '若乘客未出现，您可在到达 $minutes 分钟后取消。否则订单将转给其他司机。';
  }

  @override
  String get driverCancelNoShowHint => '乘客未出现：公司将向其收取取消费。';

  @override
  String get driverCantMakeIt => '我无法前往';

  @override
  String get driverNoShow => '乘客未出现';

  @override
  String get ridePayCash => '现金付给司机';

  @override
  String get teachersTitle => '老师';

  @override
  String get teachersSearch => '搜索老师或科目';

  @override
  String get teachersEmpty => '这里暂无老师';

  @override
  String get teachersAllSubjects => '全部';

  @override
  String get teacherFeatured => '精选';

  @override
  String teacherCourseCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count 门课程',
      zero: '暂无课程',
    );
    return '$_temp0';
  }

  @override
  String teacherStudentCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count 名学员',
    );
    return '$_temp0';
  }

  @override
  String teacherFollowerCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count 位关注者',
    );
    return '$_temp0';
  }

  @override
  String get teacherFollow => '关注';

  @override
  String get teacherFollowing => '已关注';

  @override
  String teacherFollowed(String name) {
    return '$name发布新课程时，您会收到通知。';
  }

  @override
  String teacherCoursesTitle(String name) {
    return '$name的课程';
  }

  @override
  String teacherRate(String name) {
    return '给$name评分';
  }

  @override
  String get teacherRateHint => '加入该老师的课程后即可评分。';

  @override
  String teacherRated(String name) {
    return '感谢您给$name评分！';
  }

  @override
  String get teacherYourRating => '您的评分';

  @override
  String get teachersSeeAll => '查看全部老师';

  @override
  String get teachHere => '入驻授课';

  @override
  String get teachIntro => '向学院介绍您自己和想教的内容。回复会显示在这里。';

  @override
  String get teachName => '您的姓名';

  @override
  String get teachBio => '个人简介';

  @override
  String get teachBioHint => '您的经历和想教的内容';

  @override
  String get teachSubjects => '科目';

  @override
  String get teachSubjectsHint => '用逗号分隔，例如：阿拉伯语，语法';

  @override
  String get teachSend => '提交申请';

  @override
  String get teachPending => '申请已提交，学院会在此回复。';

  @override
  String get teachApproved => '您已是学院的老师，请打开“老师”标签页。';

  @override
  String get teachDeclined => '学院未通过您的申请。';

  @override
  String teachNote(String note) {
    return '学院备注：$note';
  }

  @override
  String get teachApplyAgain => '重新申请';

  @override
  String get tabTeacher => '老师';

  @override
  String teacherShare(String percent) {
    return '您的分成：$percent%';
  }

  @override
  String get teacherTabCourses => '课程';

  @override
  String get teacherTabQuestions => '问题';

  @override
  String get teacherTabEarnings => '收入';

  @override
  String get teacherNewCourse => '新建课程';

  @override
  String get teacherNoCourses => '创建您的第一门课程，添加课时后提交学院审核。';

  @override
  String get stageDraft => '草稿';

  @override
  String get stageInReview => '审核中';

  @override
  String get stageReturned => '需修改';

  @override
  String get stagePublished => '已发布';

  @override
  String get stageHidden => '已隐藏';

  @override
  String get courseFieldTitle => '标题';

  @override
  String get courseFieldDescription => '详情描述';

  @override
  String courseFieldPrice(String currency) {
    return '价格（$currency）';
  }

  @override
  String get courseFieldPriceHint => '免费课程请填 0';

  @override
  String get courseFieldLevel => '难度';

  @override
  String get levelBeginner => '入门';

  @override
  String get levelIntermediate => '中级';

  @override
  String get levelAdvanced => '高级';

  @override
  String get courseFieldCategory => '分类';

  @override
  String get courseNoCategory => '无';

  @override
  String get courseCreate => '创建课程';

  @override
  String get courseSave => '保存修改';

  @override
  String get courseEditDetails => '编辑详情';

  @override
  String get courseAddSection => '添加章节';

  @override
  String get courseSectionTitle => '章节标题';

  @override
  String get courseAddLesson => '添加课时';

  @override
  String get lessonFieldTitle => '课时标题';

  @override
  String get lessonFieldText => '文字内容（选填）';

  @override
  String get lessonFieldVideo => '视频地址（YouTube、Vimeo 或链接）';

  @override
  String get lessonPickFile => '上传视频或 PDF';

  @override
  String lessonUploading(int percent) {
    return '上传中… $percent%';
  }

  @override
  String get lessonFieldMinutes => '时长（分钟，选填）';

  @override
  String get lessonFieldPreview => '免费试看：报名前即可打开';

  @override
  String get lessonNeedsContent => '请添加视频、PDF 或文字内容。';

  @override
  String get lessonFileTooBig => '此文件过大。';

  @override
  String get lessonFileType => '请选择 MP4、MOV 或 WebM 视频，或 PDF。';

  @override
  String get lessonKindVideo => '视频';

  @override
  String get lessonKindPdf => 'PDF';

  @override
  String get lessonKindText => '文字';

  @override
  String get lessonRemove => '移除课时';

  @override
  String get courseSendForReview => '提交审核';

  @override
  String get courseSentForReview => '已提交。学院会发布课程或告知修改意见。';

  @override
  String get courseInReviewNote => '学院正在审核本课程。';

  @override
  String get coursePublishedNote => '学员可看到本课程，新课时会立即上线。';

  @override
  String get teacherNoQuestions => '暂无学员提问。';

  @override
  String get questionWaiting => '待您回复';

  @override
  String get questionAnswered => '已回复';

  @override
  String get periodLastMonth => '上月';

  @override
  String get periodYear => '今年';

  @override
  String teacherSold(int count, String amount) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '已售 $count 份 · $amount',
      zero: '暂无销售',
    );
    return '$_temp0';
  }

  @override
  String teacherRefunds(String amount) {
    return '退款：$amount';
  }

  @override
  String get teacherEarned => '您的分成';

  @override
  String get teacherPaidBy => '学院支付页面的销售额减去退款。款项由学院支付给您。';

  @override
  String get teacherEditProfile => '编辑个人资料';

  @override
  String get teacherProfileSaved => '已保存。';

  @override
  String get tabSchool => '学校';

  @override
  String get tabClassroom => '教室';

  @override
  String get schoolSignInTitle => '登录查看您的学校';

  @override
  String get schoolSignInMessage => '请使用您留给学校的手机号。家长可查看每个孩子的情况。';

  @override
  String get schoolNotMemberTitle => '此号码不在学校名单上';

  @override
  String get schoolNotMemberMessage => '请让学校添加您登录所用的号码，然后重新打开此标签页。';

  @override
  String get schoolNoStudents => '暂无学生';

  @override
  String get schoolNoStudentsMessage => '请让学校将您的孩子关联到您的号码。';

  @override
  String get schoolForWorkersTitle => '此标签页面向学生和家长';

  @override
  String get schoolForStaffMessage => '工作所需功能在“员工”标签页中：签到签退、请假、员工动态、日历和图书馆。';

  @override
  String get schoolForTeachersMessage => '工作所需功能在“教室”标签页中：您的班级、签到签退、日历和考试。';

  @override
  String get schoolOpenStaff => '打开“员工”';

  @override
  String get schoolOpenClassroom => '打开“教室”';

  @override
  String get schoolToday => '今天';

  @override
  String schoolTodayDay(String day) {
    return '今天，$day';
  }

  @override
  String get schoolNoLessonsToday => '今天没有课。';

  @override
  String get schoolEverything => '您的学校';

  @override
  String get schoolHomework => '作业';

  @override
  String get schoolGrades => '成绩';

  @override
  String get schoolAttendance => '考勤';

  @override
  String get schoolTimetable => '课程表';

  @override
  String get schoolFees => '费用';

  @override
  String get schoolNews => '校园资讯';

  @override
  String get schoolNoNews => '暂无资讯。';

  @override
  String schoolRoom(String room) {
    return '$room 室';
  }

  @override
  String get schoolNoTimetable => '暂无课程表';

  @override
  String get schoolNoTimetableMessage => '学校添加本周课程后会显示在这里。';

  @override
  String feesDue(String amount) {
    return '应缴：$amount';
  }

  @override
  String get homeworkDue => '待完成';

  @override
  String get homeworkDone => '已完成';

  @override
  String get homeworkNoneDue => '没有待办事项，太棒了！';

  @override
  String get homeworkNoneDone => '这里暂无作业。';

  @override
  String homeworkDueOn(String date) {
    return '$date截止';
  }

  @override
  String get homeworkHandedIn => '已提交';

  @override
  String get homeworkLate => '逾期提交';

  @override
  String get homeworkYourWork => '提交内容';

  @override
  String get homeworkMark => '分数';

  @override
  String get homeworkAnswer => '您的回答';

  @override
  String get homeworkAddPhoto => '拍照';

  @override
  String get homeworkAddFile => '添加 PDF 或图片';

  @override
  String get homeworkRemoveFile => '移除文件';

  @override
  String get homeworkFileType => '请发送照片（JPEG、PNG 或 WebP）或 PDF。';

  @override
  String get homeworkFileTooBig => '文件过大：照片最大 20 MB，PDF 最大 200 MB。';

  @override
  String get homeworkNeedsSomething => '请填写答案或添加照片、PDF。';

  @override
  String get homeworkSend => '提交';

  @override
  String get homeworkSendAgain => '重新提交';

  @override
  String get homeworkSent => '已提交，老师现在可以看到了。';

  @override
  String get gradesNone => '暂无成绩';

  @override
  String get gradesNoneMessage => '老师录入分数后会显示在这里。';

  @override
  String get gradesComing => '即将到来';

  @override
  String get assessmentExam => '考试';

  @override
  String get assessmentQuiz => '测验';

  @override
  String get assessmentAssignment => '作业';

  @override
  String attendanceSince(String date) {
    return '自 $date起';
  }

  @override
  String get attendanceNone => '没有缺勤或迟到，继续保持！';

  @override
  String get attendancePresent => '出勤';

  @override
  String get attendanceAbsent => '缺勤';

  @override
  String get attendanceLate => '迟到';

  @override
  String get attendanceExcused => '请假';

  @override
  String get feesNone => '暂无费用';

  @override
  String get feesNoneMessage => '学校添加的费用会显示在这里，每笔缴费都附有收据。';

  @override
  String get feesStillDue => '待缴';

  @override
  String get feesPayAtSchool => '请到学校缴费，缴费记录及收据会显示在这里。';

  @override
  String get feeDue => '应缴';

  @override
  String feeDueOn(String date) {
    return '请在$date前缴纳';
  }

  @override
  String get feePaid => '付费';

  @override
  String feePaidOn(String date) {
    return '$date已缴';
  }

  @override
  String feePay(String amount) {
    return '支付 $amount';
  }

  @override
  String get feePaidThanks => '支付成功，收据在此。';

  @override
  String get feeReceipt => '收据';

  @override
  String get classroomNotTeacher => '学校老师专用';

  @override
  String get classroomNotTeacherMessage => '学校添加老师号码后，老师用该号码登录即可看到班级。';

  @override
  String get classroomClasses => '您的班级';

  @override
  String get classroomNoClasses => '暂无班级：等待学校将您排入课程表。';

  @override
  String get classroomYourClass => '您的班级';

  @override
  String classroomStudents(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count 名学生',
    );
    return '$_temp0';
  }

  @override
  String get classroomTakeAttendance => '考勤';

  @override
  String get classroomWrite => '给全班发消息';

  @override
  String classroomWriteTo(String name) {
    return '给$name发消息';
  }

  @override
  String get classroomAssessments => '考试与成绩';

  @override
  String get classroomGiveHomework => '布置作业';

  @override
  String get classroomNoHomework => '暂未布置作业。';

  @override
  String get classroomNewAssessment => '新建考试或测验';

  @override
  String get classroomNoAssessments => '暂无考试或测验。';

  @override
  String classroomHandedIn(int done, int total, int marked) {
    return '已交 $done/$total · 已批 $marked';
  }

  @override
  String classroomScored(int count, String max) {
    return '已评分 $count 人 · 满分 $max';
  }

  @override
  String classroomOutOf(String max) {
    return '满分 $max';
  }

  @override
  String get classroomSubject => '科目';

  @override
  String get classroomTitle => '标题';

  @override
  String get classroomInstructions => '作业要求（选填）';

  @override
  String get classroomDue => '截止日期';

  @override
  String get classroomDate => '日期';

  @override
  String get classroomChooseDay => '请选择';

  @override
  String get classroomFullMark => '满分';

  @override
  String get classroomGive => '布置';

  @override
  String get classroomAdd => '添加';

  @override
  String get classroomHomeworkMissing => '请选择科目、填写标题并选择截止日期。';

  @override
  String get classroomHomeworkGiven => '已布置，已通知班级及家长。';

  @override
  String get classroomAssessmentMissing => '请选择科目，并填写标题、满分和日期。';

  @override
  String get classroomMessage => '留言';

  @override
  String get classroomMessageMissing => '请填写标题和消息内容。';

  @override
  String get classroomMessageSent => '已发送给班级及家长。';

  @override
  String classroomAttendanceOf(String name) {
    return '考勤：$name';
  }

  @override
  String get classroomNotTaken => '尚未点名：默认全员出勤，您可自行修改。';

  @override
  String get classroomNoStudents => '本班暂无学生。';

  @override
  String get classroomSaveAttendance => '保存考勤';

  @override
  String get classroomAttendanceSaved => '已保存，已通知缺勤或迟到学生的家长。';

  @override
  String get classroomNotHandedIn => '未提交';

  @override
  String get classroomMarkHint => '例如 9/10、A 或“优秀”';

  @override
  String get classroomFeedback => '评语（选填）';

  @override
  String get classroomMarkMissing => '请填写分数。';

  @override
  String get classroomSaveScores => '保存成绩';

  @override
  String get classroomScoresSaved => '已保存，已将新成绩通知学生和家长。';

  @override
  String classroomScoreRange(String max) {
    return '分数范围为 0 到 $max。';
  }

  @override
  String taxiNearby(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '附近有 $count 辆出租车',
      zero: '附近没有空车',
    );
    return '$_temp0';
  }

  @override
  String taxiNearest(int minutes) {
    return '最近的距您 $minutes 分钟';
  }

  @override
  String get taxiWhereFrom => '从哪里出发？';

  @override
  String taxiFrom(String place) {
    return '起点：$place';
  }

  @override
  String taxiTo(String place) {
    return '终点：$place';
  }

  @override
  String taxiRequestType(String type) {
    return '呼叫$type';
  }

  @override
  String taxiArrivingIn(int minutes) {
    return '$minutes 分钟后到达';
  }

  @override
  String get taxiLive => '实时';

  @override
  String get taxiAvailable => '可接单';

  @override
  String get taxiSearchHint => '搜索地点';

  @override
  String get taxiSearchNone => '未找到地点，请换个关键词。';

  @override
  String get taxiChooseOnMap => '在地图上选择';

  @override
  String get taxiOnMap => '已在地图上标记';

  @override
  String get taxiPlaceFailed => '此地点无法使用，请另选。';

  @override
  String get assignmentTitle => '作业';

  @override
  String assignmentOutOf(int points) {
    return '总分 $points 分';
  }

  @override
  String assignmentPassScore(int points) {
    return '及格分：$points';
  }

  @override
  String get assignmentWaiting => '已提交，等待老师评分。';

  @override
  String get assignmentReturned => '老师已退回，请修改后重新提交。';

  @override
  String assignmentGraded(int score, int max) {
    return '得分：$score/$max';
  }

  @override
  String get assignmentBelowPass => '未达及格分。';

  @override
  String get assignmentFeedback => '老师评语';

  @override
  String get liveClass => '直播课';

  @override
  String get liveClasses => '直播课';

  @override
  String get liveUpcoming => '即将开始';

  @override
  String get livePast => '历史记录';

  @override
  String get liveNow => '正在直播';

  @override
  String get liveEnded => '本节直播课已结束。';

  @override
  String get liveJoin => '进入直播课';

  @override
  String get liveJoinSoon => '开课前 15 分钟即可进入。';

  @override
  String get liveStartsSoon => '即将开始，现在可以进入。';

  @override
  String get liveRecording => '观看回放';

  @override
  String get liveNone => '暂无即将开始的直播课。';

  @override
  String get liveNonePast => '暂无往期直播课。';

  @override
  String get lockedPreviousNotDone => '请先完成课程中前面的内容。';

  @override
  String get lockedAccessEnded => '您的课程访问权限已到期。';

  @override
  String get afterPrevious => '学完上一节后开放';

  @override
  String get shortAnswerHint => '填写您的答案';

  @override
  String get quizReviewTitle => '您的回答';

  @override
  String quizReviewYours(String answer) {
    return '您的回答：$answer';
  }

  @override
  String quizReviewRight(String answer) {
    return '正确答案：$answer';
  }

  @override
  String get quizReviewNone => '未作答';

  @override
  String get quizReviewCorrect => '正确';

  @override
  String get quizReviewWrong => '错误';

  @override
  String get mapNotShown => '地图无法使用';

  @override
  String get placesHome => '家';

  @override
  String get placesWork => '公司';

  @override
  String get placesAddHome => '添加家庭地址';

  @override
  String get placesAddWork => '添加公司地址';

  @override
  String get placesSetHome => '设置家庭地址';

  @override
  String get placesSetWork => '设置公司地址';

  @override
  String get placesRecent => '最近';

  @override
  String get placesNoSearch => '请选择已保存的地点、当前位置或地图链接。';

  @override
  String get placeFromLink => '来自地图链接';

  @override
  String get rideAdjustPickup => '在地图上调整上车点';

  @override
  String get rideConfirmPickup => '确认上车点';

  @override
  String get rideMovePin => '移动地图至上车点';

  @override
  String rideCarsNearby(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '附近有 $count 辆车',
      zero: '附近没有空车',
    );
    return '$_temp0';
  }

  @override
  String taxiDropoffIn(int minutes) {
    return '$minutes 分钟后到达目的地';
  }

  @override
  String get rideReceipt => '收据';

  @override
  String get navigateWith => '选择导航应用';

  @override
  String get navigateButton => '导航';

  @override
  String get navigateToPickup => '导航到上车点';

  @override
  String get navigateToDropoff => '导航到目的地';

  @override
  String trackingOnTheWayFrom(String place) {
    return '正从$place赶来接您';
  }

  @override
  String trackingArrivesIn(int minutes) {
    return '预计 $minutes 分钟后到达';
  }

  @override
  String get certificatePdf => '下载 PDF';

  @override
  String get certificateShare => '分享证书';

  @override
  String certificateShareText(String course, String url) {
    return '我的$course课程证书：$url';
  }

  @override
  String cohortStarts(String cohort, String date) {
    return '$cohort · $date开班';
  }

  @override
  String get teacherTabGrading => '批改';

  @override
  String get gradingToGrade => '待批改';

  @override
  String get gradingGraded => '已批改';

  @override
  String get gradingNone => '没有待批改的作业，太棒了！';

  @override
  String get gradingNoneGraded => '暂无已批改内容。';

  @override
  String get gradingSentBackLabel => '已退回';

  @override
  String gradingScore(int max) {
    return '分数（满分 $max）';
  }

  @override
  String get gradingNote => '给学员的评语';

  @override
  String get gradingSave => '保存评分';

  @override
  String get gradingSendBack => '退回重做';

  @override
  String get gradingSaved => '已评分，学员可在应用中查看。';

  @override
  String get gradingSentBack => '已退回给学员。';

  @override
  String get gradingNeedsNote => '退回前请写明需要修改的内容。';

  @override
  String gradingScoreRange(int max) {
    return '请输入 0 到 $max 之间的分数。';
  }

  @override
  String get reportCard => '成绩单';

  @override
  String reportPeriod(String from, String to) {
    return '$from至$to';
  }

  @override
  String get reportOverall => '总评';

  @override
  String reportAttendance(int present, int absent, int late, int excused) {
    return '考勤：出勤 $present，缺勤 $absent，迟到 $late，请假 $excused。';
  }

  @override
  String get reportCardNone => '本学期暂无成绩。';

  @override
  String get classGradebook => '成绩册';

  @override
  String get gradebookNone => '本班暂无学生。';

  @override
  String get gradebookStudent => '学生';

  @override
  String get gradebookAbsent => '缺勤';

  @override
  String get liveCalendar => '日历';

  @override
  String get liveNoneThisDay => '当天没有直播课。';

  @override
  String liveClassesCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count 节直播课',
    );
    return '$_temp0';
  }

  @override
  String get calendarPrevious => '上个月';

  @override
  String get calendarNext => '下个月';

  @override
  String couponSaves(String discount, String total) {
    return '立减 $discount，实付 $total。';
  }

  @override
  String get couponContinue => '使用优惠码继续';

  @override
  String get couponWithout => '不使用优惠码继续';

  @override
  String get schoolCalendar => '日历';

  @override
  String get schoolExams => '考试';

  @override
  String get schoolBehaviour => '行为表现';

  @override
  String get calendarMonth => '月';

  @override
  String get calendarList => '列表';

  @override
  String get calendarNothingThisDay => '当天没有安排';

  @override
  String get calendarNothingAhead => '未来几周日历上暂无安排';

  @override
  String get calendarAllDay => '全天';

  @override
  String get calendarDayOff => '不上课';

  @override
  String get calendarExamDays => '考试日';

  @override
  String get calendarExam => '考试';

  @override
  String get calendarStaffOnly => '员工';

  @override
  String calendarDays(String from, String to) {
    return '$from至$to';
  }

  @override
  String calendarItems(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count 项',
    );
    return '$_temp0';
  }

  @override
  String get examsComing => '即将到来';

  @override
  String get examsDone => '已结束';

  @override
  String get examsNone => '考试日程表尚未发布';

  @override
  String get examsNoneMessage => '学校会在此发布考试日程表。';

  @override
  String examTime(String starts, String ends, int minutes) {
    return '$starts–$ends · $minutes 分钟';
  }

  @override
  String get behaviourPoints => '积分';

  @override
  String get behaviourMerits => '表扬';

  @override
  String get behaviourNotes => '备注';

  @override
  String get behaviourNone => '暂无表扬或备注';

  @override
  String get behaviourFromSchool => '来自学校';

  @override
  String behaviourPointsValue(String points) {
    return '$points 分';
  }

  @override
  String get behaviourWrite => '记录表扬或备注';

  @override
  String behaviourFor(String name) {
    return '给$name';
  }

  @override
  String get behaviourCategory => '分类';

  @override
  String get behaviourNoteHint => '给家长的话（选填）';

  @override
  String get behaviourSaved => '已保存，家长可在应用中查看。';

  @override
  String get behaviourChooseCategory => '请选择类别';

  @override
  String get behaviourTakeBack => '撤回';

  @override
  String get behaviourTakenBack => '已撤回';

  @override
  String get behaviourLatest => '最新';

  @override
  String get behaviourNoCategories => '学校尚未设置行为类别';

  @override
  String classroomDayOff(String title) {
    return '停课：$title。当天不会通知任何缺勤。';
  }

  @override
  String get schoolBus => '校车';

  @override
  String get busMorningTrip => '上学班次';

  @override
  String get busAfternoonTrip => '放学班次';

  @override
  String busRouteLine(String route, String plate) {
    return '$route · $plate';
  }

  @override
  String busYourStop(String stop, String time) {
    return '站点：$stop，$time';
  }

  @override
  String get busNotStarted => '校车尚未出发。';

  @override
  String get busOnTheWay => '行驶中';

  @override
  String busEtaMinutes(int minutes, String stop) {
    return '约 $minutes 分钟后到达$stop';
  }

  @override
  String get busWaitingPosition => '正在等待校车位置…';

  @override
  String get busEnded => '本班次已结束。';

  @override
  String busOnSince(String time) {
    return '$time上车';
  }

  @override
  String busGotOffAt(String time) {
    return '$time下车';
  }

  @override
  String get busAbsentToday => '本班次标记为缺乘';

  @override
  String busNoTrips(String name) {
    return '$name未安排校车';
  }

  @override
  String busNoTripsMessage(String name) {
    return '学校尚未将$name安排到任何校车线路。';
  }

  @override
  String get busStops => '站点';

  @override
  String get busDutyTitle => '校车值班';

  @override
  String get busDutySubtitle => '您的线路和今日班次';

  @override
  String get busDriver => '司机';

  @override
  String get busSupervisor => '随车老师';

  @override
  String busStudents(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count 名学生',
    );
    return '$_temp0';
  }

  @override
  String get busStart => '出发';

  @override
  String get busOpenTrip => '打开';

  @override
  String get busDone => '已结束';

  @override
  String get busWaitingDriver => '由司机启动本班次。';

  @override
  String get busNoRoutes => '暂无校车线路';

  @override
  String get busNoRoutesMessage => '您未驾驶或随车任何学校班车。';

  @override
  String get busSharing => '此页面打开时，您的手机会共享校车位置。';

  @override
  String get busLocationOff => '请开启定位，以便家长查看校车。';

  @override
  String get busMarkOn => '已上车';

  @override
  String get busMarkOff => '已下车';

  @override
  String get busMarkAbsent => '缺勤';

  @override
  String busCounts(int boarded, int off, int absent, int riders) {
    return '上车 $boarded · 下车 $off · 缺乘 $absent · 共 $riders 人';
  }

  @override
  String get busEndTrip => '结束班次';

  @override
  String get busEndTitle => '要结束班次吗？';

  @override
  String get busEndMessage => '家长将无法再在地图上看到校车。';

  @override
  String busTripTitle(String route, String trip) {
    return '$route · $trip';
  }

  @override
  String get libraryTitle => '图书馆';

  @override
  String get librarySearchHint => '书名、作者或 ISBN';

  @override
  String get libraryAll => '全部';

  @override
  String libraryAvailable(int count) {
    return '在架 $count 本';
  }

  @override
  String get libraryAllOut => '全部借出';

  @override
  String get libraryEbook => '电子书';

  @override
  String get libraryNoBooks => '未找到图书';

  @override
  String get libraryNoBooksMessage => '请换个书名、作者或分类。';

  @override
  String get libraryBorrowed => '借阅图书';

  @override
  String libraryShelf(String shelf) {
    return '书架 $shelf';
  }

  @override
  String libraryCopies(int available, int copies) {
    return '在架 $available/$copies';
  }

  @override
  String get libraryRead => '阅读电子书';

  @override
  String get libraryReserve => '预约借阅';

  @override
  String get libraryReserveFor => '为以下人员预约';

  @override
  String libraryReservedReady(String date) {
    return '图书馆为您预留至 $date。';
  }

  @override
  String get libraryReservedWaiting => '预约成功，有书预留给您时会通知您。';

  @override
  String libraryHoldReady(String name, String date) {
    return '为$name预留至 $date';
  }

  @override
  String libraryHoldWaiting(String name) {
    return '$name正在排队等书';
  }

  @override
  String get libraryCancelHold => '取消预约';

  @override
  String get libraryOutNow => '借阅中';

  @override
  String libraryDue(String date) {
    return '$date到期';
  }

  @override
  String libraryOverdue(String date) {
    return '自 $date起逾期';
  }

  @override
  String get libraryReservedSection => '已预约';

  @override
  String get libraryReturned => '历史借阅';

  @override
  String libraryReturnedOn(String date) {
    return '$date归还';
  }

  @override
  String get libraryNoLoans => '暂无借阅图书';

  @override
  String get libraryNoLoansMessage => '在图书馆服务台借出的图书及应还日期会显示在这里。';

  @override
  String libraryLoanDays(int days) {
    return '借期为 $days 天。';
  }

  @override
  String get libraryAbout => '图书简介';

  @override
  String get schoolMessages => '消息';

  @override
  String get schoolMessagesWithTeachers => '与老师';

  @override
  String get schoolMessagesWithFamilies => '与班级家长';

  @override
  String get schoolMessagesOff => '您的学校尚未开启师生家长消息功能。';

  @override
  String get schoolMessagesOffice => '学校管理处';

  @override
  String get schoolMessagesOfficeHint => '随时给学校留言。';

  @override
  String get schoolMessagesTeachers => '老师';

  @override
  String get schoolMessagesFamilies => '家长和学生';

  @override
  String schoolMessagesParentOf(String names) {
    return '$names的家长';
  }

  @override
  String get schoolMessagesClassTeacher => '班主任';

  @override
  String get schoolMessagesTeacherFirst => '需老师先发消息，您才能回复。';

  @override
  String schoolMessagesHours(String days, String from, String to) {
    return '可发送消息的时间：$days，$from至$to。';
  }

  @override
  String schoolMessagesOpensAt(String when) {
    return '$when可再次发送消息。';
  }

  @override
  String get schoolMessagesClosed => '学校已关闭此对话。';

  @override
  String get schoolMessagesNotAllowed => '学校目前不允许在此发消息。';

  @override
  String get schoolMessagesTextOnly => '学校仅允许发送文字消息。';

  @override
  String get schoolMessagesAdminReads => '学校管理处可查看此对话。';

  @override
  String get schoolMessagesPrivate => '此对话为私密对话：仅当其中消息被举报时，学校才会查看。';

  @override
  String get schoolMessagesNone => '暂无可联系的人。';

  @override
  String get schoolMessagesWriteClass => '给全班发消息';

  @override
  String classMessageTitle(String name) {
    return '给$name发消息';
  }

  @override
  String get classMessageTo => '发送给';

  @override
  String get classMessageParents => '家长';

  @override
  String get classMessageStudents => '学生';

  @override
  String get classMessageFamilies => '家长和学生';

  @override
  String get classMessageHint => '每个人单独收到，回复仅您可见。';

  @override
  String classMessageSent(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '已发送给 $count 人。',
    );
    return '$_temp0';
  }

  @override
  String classMessageNotInApp(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '有 $count 人尚未登录应用。',
    );
    return '$_temp0';
  }

  @override
  String get classMessageMissing => '请先填写消息。';

  @override
  String get checkinTitle => '签到签退';

  @override
  String get checkinButton => '签到';

  @override
  String get checkoutButton => '签退';

  @override
  String get checkinCardTitle => '今日在校';

  @override
  String get checkinStateNotYet => '尚未签到';

  @override
  String get checkinStateIn => '已签到';

  @override
  String get checkinStateLeft => '已签退';

  @override
  String get checkinStateAbsent => '缺勤';

  @override
  String get checkinStateExcused => '请假';

  @override
  String get checkinStateLeave => '请假中';

  @override
  String get checkinStateOff => '非上课日';

  @override
  String checkinInAt(String time) {
    return '到校 $time';
  }

  @override
  String checkinOutAt(String time) {
    return '离校 $time';
  }

  @override
  String get checkinLate => '迟到';

  @override
  String get checkinLeftEarly => '早退';

  @override
  String checkinTimes(String starts, String ends, String late) {
    return '$starts–$ends · $late后算迟到';
  }

  @override
  String get checkinCodeLabel => '校门验证码';

  @override
  String get checkinCodeHint => '校门屏幕上显示的六位数字';

  @override
  String get checkinWithLocation => '使用我的位置';

  @override
  String get checkinBothNote => '学校要求填写校门验证码并提供位置。';

  @override
  String get checkinLocating => '正在定位…';

  @override
  String get checkinLocationOff => '请开启手机定位后签到。';

  @override
  String get checkinLocationDenied => '请允许应用使用您的位置后签到。';

  @override
  String get checkinLocationFailed => '无法确定您的位置，请重试。';

  @override
  String checkinDoneOnTime(String time) {
    return '$time签到，准时。';
  }

  @override
  String checkinDoneLate(String time) {
    return '$time签到：迟到。';
  }

  @override
  String checkinDoneOut(String time) {
    return '$time签退。';
  }

  @override
  String checkinDoneEarly(String time) {
    return '$time签退，早于放学时间。';
  }

  @override
  String get checkinMonth => '本月';

  @override
  String get checkinCountPresent => '出勤';

  @override
  String get checkinCountAbsent => '缺勤';

  @override
  String get checkinNoDays => '本月暂无上课日。';

  @override
  String checkinCorrected(String reason) {
    return '学校已更正：$reason';
  }

  @override
  String get checkinOff => '您的学校不支持在应用内签到。';

  @override
  String get checkinNotSchoolDay => '今天不是您的上课日。';

  @override
  String get checkinAtGate => '在校门口';

  @override
  String get tabStaff => '员工';

  @override
  String get staffNotStaff => '学校员工专用';

  @override
  String get staffNotStaffMessage => '学校添加员工号码后，员工用该号码登录即可看到工作安排。';

  @override
  String get staffWork => '您的工作';

  @override
  String staffDays(String days) {
    return '工作日：$days';
  }

  @override
  String staffHours(String starts, String ends) {
    return '时间：$starts–$ends';
  }

  @override
  String get staffDuties => '值班任务';

  @override
  String get staffLeave => '请假申请';

  @override
  String get staffNews => '员工动态';

  @override
  String get staffNoNews => '暂无员工动态。';

  @override
  String get leaveAsk => '申请请假';

  @override
  String get leaveKind => '请假类型';

  @override
  String get leaveSick => '病假';

  @override
  String get leaveAnnual => '年假';

  @override
  String get leaveOther => '其他';

  @override
  String get leaveFirstDay => '开始日期';

  @override
  String get leaveLastDay => '结束日期';

  @override
  String get leaveNote => '备注（选填）';

  @override
  String get leaveAddPhoto => '证明材料照片';

  @override
  String get leaveAddFile => 'PDF';

  @override
  String get leaveSend => '提交申请';

  @override
  String get leaveSent => '已提交，学校会在应用中回复。';

  @override
  String get leaveNone => '暂无请假申请。';

  @override
  String leaveDays(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count 天',
    );
    return '$_temp0';
  }

  @override
  String get leavePending => '待接单';

  @override
  String get leaveApproved => '已批准';

  @override
  String get leaveRefused => '未批准';

  @override
  String get leaveCancelled => '已撤回';

  @override
  String get leaveWithdraw => '撤回';

  @override
  String leaveSchoolNote(String note) {
    return '学校回复：$note';
  }

  @override
  String leaveDates(String from, String to) {
    return '$from – $to';
  }

  @override
  String get leaveDatesOrder => '结束日期不能早于开始日期。';

  @override
  String get classroomSyllabus => '教学大纲';

  @override
  String get syllabusNone => '本班暂无教学大纲';

  @override
  String get syllabusNoneMessage => '学校编写各科教学大纲后会显示在这里。';

  @override
  String syllabusCovered(int covered, int total, int percent) {
    return '已讲 $covered/$total（$percent%）';
  }

  @override
  String syllabusPlanned(int percent) {
    return '计划进度：截至今天应达 $percent%';
  }

  @override
  String syllabusBehind(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '落后计划 $count 课时',
    );
    return '$_temp0';
  }

  @override
  String get syllabusOnPlan => '按计划进行';

  @override
  String get syllabusAhead => '超前于计划';

  @override
  String syllabusPlanNow(String topic) {
    return '当前计划内容：$topic';
  }

  @override
  String syllabusDays(String from, String to) {
    return '$from – $to';
  }

  @override
  String syllabusCoveredOn(String date) {
    return '$date已讲';
  }

  @override
  String get syllabusNotCovered => '尚未讲授';

  @override
  String get syllabusMarkCovered => '标记为已讲';

  @override
  String get syllabusUnmark => '未讲';

  @override
  String get syllabusCoveredDay => '授课日期';

  @override
  String get syllabusNote => '备注（选填）';

  @override
  String get classroomReports => '向学校提交的报告';

  @override
  String get classroomReportsHint => '关于您的学生和班级：草稿、已发送、已退回和已通过';

  @override
  String get reportsDrafts => '草稿';

  @override
  String get reportsSent => '已发送';

  @override
  String get reportsReturned => '已退回';

  @override
  String get reportsApproved => '已通过';

  @override
  String get reportsNone => '这里暂无报告';

  @override
  String get reportsWrite => '撰写报告';

  @override
  String get reportsTemplate => '模板';

  @override
  String get reportsNoTemplates => '学校尚未制作报告模板。';

  @override
  String get reportsClass => '班级';

  @override
  String get reportsStudent => '学生';

  @override
  String get reportsSubject => '科目（选填）';

  @override
  String get reportsNoSubject => '不限科目';

  @override
  String get reportsStart => '开始撰写';

  @override
  String get reportsChooseMissing => '请选择模板和班级；如为学生报告，还需选择学生。';

  @override
  String get reportsSaveDraft => '保存草稿';

  @override
  String get reportsSend => '提交给学校';

  @override
  String get reportsNoteForSchool => '给学校的备注（选填）';

  @override
  String get reportsDraftSaved => '草稿已保存。';

  @override
  String get reportsSentDone => '已提交给学校。';

  @override
  String get reportsDelete => '删除草稿';

  @override
  String get reportsDeleteConfirm => '要删除此草稿吗？';

  @override
  String get reportsDeleted => '草稿已删除。';

  @override
  String get reportsRead => '学校已读';

  @override
  String get reportsNotRead => '尚未阅读';

  @override
  String get reportsShared => '已分享给家长';

  @override
  String get reportsFromSchool => '学校';

  @override
  String get reportsFromYou => '您';

  @override
  String get reportsComments => '评论';

  @override
  String get reportsLocked => '此报告已提交学校。学校退回后您才可修改。';

  @override
  String get reportsReturnedBanner => '学校已退回此报告要求修改：请查看评语，修改后重新提交。';

  @override
  String reportsRatingOf(int value) {
    return '$value 分（满分 5 分）';
  }

  @override
  String reportsPeriod(String from, String to) {
    return '$from – $to';
  }

  @override
  String reportsRequiredMissing(String label) {
    return '发送前请填写“$label”。';
  }

  @override
  String get schoolReports => '老师报告';

  @override
  String get schoolReportsNone => '暂无分享的报告';

  @override
  String get schoolReportsNoneMessage => '学校分享老师关于您孩子的报告后，会显示在这里。';

  @override
  String schoolReportsBy(String name) {
    return '主办方：$name';
  }

  @override
  String get schoolReportsParentsOnly => '学校会将这些报告分享给学生家长。';

  @override
  String get syllabusSaved => '已保存。';

  @override
  String get bundles => '课程套餐';

  @override
  String bundleCourseCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count 门课程',
    );
    return '$_temp0';
  }

  @override
  String bundleInsteadOf(String price) {
    return '原价 $price';
  }

  @override
  String get bundlePrice => '套餐价';

  @override
  String get bundleBuy => '购买套餐';

  @override
  String get bundleCoursesIn => '套餐内课程';

  @override
  String bundleOwnedSome(int count) {
    return '其中 $count 门课程您已拥有：仍归您所有，套餐会补齐其余课程。';
  }

  @override
  String get bundleOwned => '套餐内所有课程您都已拥有。';

  @override
  String get bundleEnrolled => '您已加入套餐内的全部课程，祝学习愉快！';

  @override
  String get bundleMyCourses => '前往“我的课程”';

  @override
  String get bundleAlsoIn => '另有套餐包含';

  @override
  String get bundleNotSold => '此套餐无法在应用内购买。';

  @override
  String get loadingBundle => '正在加载套餐…';

  @override
  String get couponFree => '优惠码抵扣后免费，无需支付。';

  @override
  String get couponEnrollFree => '免费报名';

  @override
  String get attemptAwaitingResults => '考试结束后公布成绩';

  @override
  String get learningPaths => '学习路径';

  @override
  String get noLearningPaths => '暂无学习路径';

  @override
  String pathProgress(int done, int total) {
    return '已完成 $done/$total 门课程';
  }

  @override
  String get pathInOrder => '请按顺序学习这些课程';

  @override
  String get pathLocked => '学完上一门课程后开放';

  @override
  String get courseDoneLabel => '已完成';

  @override
  String get prerequisitesTitle => '请先完成这些课程';

  @override
  String get prerequisitesHint => '完成后即可报名。';

  @override
  String finalScore(int score) {
    return '最终得分：$score%';
  }

  @override
  String finalScoreNeeded(int score, int min) {
    return '最终得分：$score% · 需达到 $min% 才能结业';
  }

  @override
  String get achievementsTitle => '积分与徽章';

  @override
  String pointsCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count 积分',
    );
    return '$_temp0';
  }

  @override
  String streakDays(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '连续 $count 天',
    );
    return '$_temp0';
  }

  @override
  String bestStreak(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '最长连续：$count 天',
    );
    return '$_temp0';
  }

  @override
  String get badgesTitle => '徽章';

  @override
  String get badgeNotYet => '尚未获得';

  @override
  String get badgeFirstLesson => '第一节课';

  @override
  String get badgeFirstQuiz => '首次通过测验';

  @override
  String get badgePerfectQuiz => '测验满分';

  @override
  String get badgeFirstAssignment => '第一份作业';

  @override
  String get badgeStreak7 => '连续 7 天';

  @override
  String get badgeCourseCompleted => '完成课程';

  @override
  String get badgePathCompleted => '完成学习路径';

  @override
  String get badgePoints500 => '500 积分';

  @override
  String get leaderboardTitle => '排行榜';

  @override
  String get leaderboardCourse => '课程';

  @override
  String get leaderboardCohort => '我的班期';

  @override
  String leaderboardRank(int rank, int total) {
    return '您排名第 $rank（共 $total 人）';
  }

  @override
  String get leaderboardEmpty => '排行榜暂无人上榜';

  @override
  String get leaderboardPrivacy => '仅显示名字和姓氏首字母。';

  @override
  String get leaderboardYou => '您';

  @override
  String get myNotes => '我的笔记';

  @override
  String get notesTitle => '笔记';

  @override
  String get notesPrivate => '笔记仅您可见。';

  @override
  String get noNotes => '暂无笔记';

  @override
  String get noteHint => '写一条笔记给自己';

  @override
  String get addNote => '添加笔记';

  @override
  String noteAt(String time) {
    return '$time处';
  }

  @override
  String get editNote => '编辑笔记';

  @override
  String get deleteNote => '删除笔记';

  @override
  String get bookmarkLesson => '添加书签';

  @override
  String get removeBookmark => '移除书签';

  @override
  String get bookmarksTitle => '书签';

  @override
  String get lessonDiscussion => '讨论';

  @override
  String discussionCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count 个问题',
      zero: '暂无问题',
    );
    return '$_temp0';
  }

  @override
  String get askAboutLesson => '针对本课提问';

  @override
  String get pinnedLabel => '已置顶';

  @override
  String get pinQuestion => '置顶';

  @override
  String get unpinQuestion => '取消置顶';

  @override
  String get deleteQuestion => '删除问题';

  @override
  String get deleteAnswer => '删除回答';

  @override
  String get deleteConfirm => '要删除吗？此操作无法撤销。';

  @override
  String get examLabel => '考试';

  @override
  String examOpensAt(String time) {
    return '$time开放';
  }

  @override
  String examClosesAt(String time) {
    return '$time截止';
  }

  @override
  String get examNotOpen => '考试尚未开放';

  @override
  String get examClosed => '考试已结束';

  @override
  String get examResume => '返回考试';

  @override
  String examResultsAt(String time) {
    return '成绩将于 $time公布';
  }

  @override
  String get examTimeUp => '时间已到：您的答案提交过晚。';

  @override
  String get examTimedHint => '离开应用后计时仍会继续。';

  @override
  String get rubricTitle => '评分标准';

  @override
  String rubricPoints(int points, int max) {
    return '$points/$max';
  }

  @override
  String rubricLevelPoints(String level, int points) {
    return '$level · $points';
  }

  @override
  String get rubricChooseAll => '请为每项评分标准选择等级';

  @override
  String rubricTotal(int score, int max) {
    return '得分：$score/$max';
  }

  @override
  String tryOf(int attempt, int total) {
    return '第 $attempt/$total 次尝试';
  }

  @override
  String triesLeft(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '您还可以重新提交 $count 次。',
    );
    return '$_temp0';
  }

  @override
  String get handInAgain => '重新提交';

  @override
  String get tabParent => '家长';

  @override
  String get parentNotParentTitle => '学校家长专用';

  @override
  String get parentNotParentMessage => '学校尚未将此号码添加为家长。请让学校将其关联到您的孩子。';

  @override
  String get parentChildrenTitle => '您的孩子在“家长”标签页中';

  @override
  String get parentChildrenMessage => '查看每个孩子的动态、签署同意书、提交请假和设置接送人。';

  @override
  String get parentOpen => '打开“家长”标签页';

  @override
  String parentDayOff(String title) {
    return '今天停课：$title';
  }

  @override
  String parentPicksUpToday(String name) {
    return '今日接送：$name';
  }

  @override
  String get parentAtTheGate => '在校门口';

  @override
  String parentHomeworkDue(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count 项作业待交',
      zero: '没有待交作业',
    );
    return '$_temp0';
  }

  @override
  String get parentLatestGrades => '最新成绩';

  @override
  String parentBehaviourPoints(int points) {
    return '$points 分';
  }

  @override
  String get parentLibraryBooks => '图书馆借书';

  @override
  String parentBookDue(String date) {
    return '$date应还';
  }

  @override
  String parentBookOverdue(String date) {
    return '自 $date起逾期';
  }

  @override
  String get parentBusOnTheWay => '校车正在路上';

  @override
  String get parentComing => '即将到来';

  @override
  String parentEverything(String name) {
    return '$name的全部信息';
  }

  @override
  String get parentSlips => '同意书';

  @override
  String parentSlipsWaiting(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count 份待签',
      zero: '暂无待签',
    );
    return '$_temp0';
  }

  @override
  String get parentExcuses => '缺勤请假';

  @override
  String get parentExcusesSubtitle => '请假一天或多天并注明原因';

  @override
  String get parentPickup => '接送人';

  @override
  String parentPickupPeople(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count 人',
      zero: '尚未添加',
    );
    return '$_temp0';
  }

  @override
  String parentReportsCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '已分享 $count 份',
      zero: '暂无分享',
    );
    return '$_temp0';
  }

  @override
  String slipDue(String date) {
    return '请在$date前回复';
  }

  @override
  String get slipClosed => '已截止';

  @override
  String slipFee(String note) {
    return '费用：$note';
  }

  @override
  String get slipYes => '同意';

  @override
  String get slipNo => '否';

  @override
  String slipSignedYes(String name) {
    return '$name已签署同意';
  }

  @override
  String slipSignedNo(String name) {
    return '$name已拒绝';
  }

  @override
  String get slipNotAnswered => '未回复';

  @override
  String slipAgree(String child, String title) {
    return '$child可以参加：$title。';
  }

  @override
  String slipDecline(String child, String title) {
    return '$child不参加：$title。';
  }

  @override
  String get slipYourName => '您的姓名';

  @override
  String get slipSign => '签名';

  @override
  String get slipSigned => '已签署，学校可看到您的回复。';

  @override
  String get slipsNone => '暂无同意书。';

  @override
  String get slipNameNeeded => '请签署您的姓名。';

  @override
  String get excuseNew => '提交请假';

  @override
  String get excuseFirstDay => '开始日期';

  @override
  String get excuseLastDay => '结束日期';

  @override
  String get excuseReason => '原因';

  @override
  String get excuseAddPhoto => '请假条照片';

  @override
  String get excuseAddFile => 'PDF';

  @override
  String get excuseSend => '提交给学校';

  @override
  String get excuseSent => '已提交，学校会在应用中回复。';

  @override
  String get excuseReasonNeeded => '请填写原因。';

  @override
  String get excusePending => '待接单';

  @override
  String get excuseAccepted => '已请假';

  @override
  String get excuseDeclined => '商家未接单';

  @override
  String get excuseWithdrawn => '已撤回';

  @override
  String get excuseWithdraw => '撤回';

  @override
  String get excusesNone => '暂无请假记录。';

  @override
  String excuseSchoolNote(String note) {
    return '学校回复：$note';
  }

  @override
  String pickupIntro(String name) {
    return '谁可以到校接$name。学校会在校门口查看此名单。';
  }

  @override
  String get pickupNone => '名单上暂无人员。';

  @override
  String get pickupAdd => '添加接送人';

  @override
  String get pickupName => '名称';

  @override
  String get pickupRelation => '关系';

  @override
  String get pickupPhone => '手机';

  @override
  String get pickupPhoto => '添加照片';

  @override
  String get pickupRemove => '移除';

  @override
  String get pickupSaved => '已保存，学校可看到名单。';

  @override
  String get pickupNameNeeded => '请填写姓名。';

  @override
  String get pickupOneDay => '仅限某一天';

  @override
  String get pickupOneDayIntro => '某天换人接送？请告知学校，学校会在当天的看板上看到。';

  @override
  String get pickupDay => '日期';

  @override
  String get pickupNote => '给学校的留言';

  @override
  String get pickupTell => '告知学校';

  @override
  String get pickupTold => '学校会在当天的看板上看到。';

  @override
  String pickupNoteLine(String date, String name) {
    return '$date: $name';
  }

  @override
  String get pickupTakeBack => '撤回';

  @override
  String get staffPayslips => '我的工资单';

  @override
  String get payslipsNone => '暂无工资单，学校确认后会显示在这里。';

  @override
  String get payslipsByHand => '学校手工记录工资：以现金或银行转账发放，并记录在此。';

  @override
  String get payslipUnpaid => '尚未发放';

  @override
  String get payslipPartPaid => '部分发放';

  @override
  String get payslipPaid => '已发放';

  @override
  String payslipNetLine(String amount) {
    return '实发 $amount';
  }

  @override
  String get payslipBase => '基本工资';

  @override
  String get payslipBonus => '奖金';

  @override
  String get payslipDeduction => '扣款';

  @override
  String payslipAbsences(int count) {
    return '缺勤（$count）';
  }

  @override
  String payslipLateness(int count) {
    return '迟到（$count）';
  }

  @override
  String get payslipAdvance => '扣回预支';

  @override
  String get payslipGross => '应发';

  @override
  String get payslipDeductions => '扣款合计';

  @override
  String get payslipNet => '实发工资';

  @override
  String get payslipPaidSoFar => '付费';

  @override
  String get payslipLeft => '待发金额';

  @override
  String get payslipPayments => '发放记录';

  @override
  String payslipCash(String date) {
    return '现金，$date';
  }

  @override
  String payslipBank(String date) {
    return '银行转账，$date';
  }

  @override
  String payslipDays(
    int working,
    int present,
    int absent,
    int late,
    int leave,
  ) {
    return '工作日 $working · 出勤 $present · 缺勤 $absent · 迟到 $late · 请假 $leave';
  }

  @override
  String get payslipViewPdf => '查看 PDF';

  @override
  String get payslipDownloadPdf => '下载 PDF';

  @override
  String get payslipAdvances => '预支';

  @override
  String payslipAdvanceLine(
    String amount,
    String date,
    String instalment,
    String left,
  ) {
    return '$date支取 $amount · 每月扣 $instalment · 剩余 $left';
  }

  @override
  String get uniRegister => '学期选课';

  @override
  String get uniTimetable => '我的课表';

  @override
  String get uniResults => '成绩';

  @override
  String get uniTranscript => '成绩单';

  @override
  String get uniStudyPlan => '培养方案';

  @override
  String get uniGpa => '绩点';

  @override
  String uniCreditsOf(String earned, String required) {
    return '已修 $earned/$required 学分';
  }

  @override
  String uniCredits(String credits) {
    return '$credits 学分';
  }

  @override
  String uniAdvisor(String name) {
    return '导师：$name';
  }

  @override
  String get uniNoProgram => '暂无专业信息：等待学校添加。';

  @override
  String get uniStatusDraft => '未提交';

  @override
  String get uniStatusSubmitted => '待导师审核';

  @override
  String get uniStatusApproved => '已通过';

  @override
  String get uniStatusReturned => '已退回';

  @override
  String uniPhaseBefore(String date) {
    return '$date开放选课';
  }

  @override
  String uniPhaseOpen(String date) {
    return '选课截止日期：$date';
  }

  @override
  String uniPhaseDrop(String date) {
    return '$date前可退课';
  }

  @override
  String get uniPhaseClosed => '本学期选课已结束';

  @override
  String uniCreditsRange(String taken, String min, String max) {
    return '$taken 学分 · 每学期 $min 至 $max';
  }

  @override
  String get uniMySections => '我的教学班';

  @override
  String get uniOffered => '开设班级';

  @override
  String get uniAdd => '添加';

  @override
  String get uniJoinWaitlist => '加入候补';

  @override
  String get uniDrop => '退课';

  @override
  String uniDropConfirm(String course) {
    return '要退掉$course吗？';
  }

  @override
  String uniSeatsLeft(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '剩余 $count 个名额',
      zero: '已满',
    );
    return '$_temp0';
  }

  @override
  String get uniEnrolPending => '等待审批';

  @override
  String get uniEnrolEnrolled => '已报名';

  @override
  String get uniEnrolWaitlisted => '候补名单';

  @override
  String get uniSubmit => '提交给导师';

  @override
  String get uniSubmitted => '已提交给导师。';

  @override
  String uniAdvisorNote(String note) {
    return '导师意见：$note';
  }

  @override
  String get uniReadOnly => '仅学生本人可修改选课。';

  @override
  String get uniNoSections => '本学期暂无开设班级。';

  @override
  String get uniNoLectures => '本学期没有课程。';

  @override
  String get uniNoLecturesToday => '今天没有课。';

  @override
  String uniTermGpa(String gpa) {
    return '学期绩点 $gpa';
  }

  @override
  String get uniCumulative => '累计绩点';

  @override
  String get uniNoResults => '暂无成绩。';

  @override
  String get uniOpenPdf => '打开 PDF';

  @override
  String get uniPlanDone => '已修';

  @override
  String get uniPlanInProgress => '进行中';

  @override
  String get uniPlanLeft => '剩余';

  @override
  String uniPlanCredits(
    String done,
    String inProgress,
    String left,
    String required,
  ) {
    return '已修 $done · 在读 $inProgress · 剩余 $left（共需 $required 学分）';
  }

  @override
  String uniYear(int year) {
    return '第 $year 学年';
  }

  @override
  String get uniElective => '选修';

  @override
  String uniStudents(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count 名学员',
    );
    return '$_temp0';
  }

  @override
  String get uniAdvisees => '我指导的学生';

  @override
  String uniAdviseesWaiting(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count 份选课待您审核',
      zero: '暂无待办',
    );
    return '$_temp0';
  }

  @override
  String get uniNoTeaching => '本学期没有教学班：等待学校将您设为任课教师。';

  @override
  String get uniPublished => '成绩已发布';

  @override
  String get uniPublish => '发布成绩';

  @override
  String get uniPublishConfirm => '学生及其家长可看到成绩并收到通知。';

  @override
  String get uniSaveGrades => '保存成绩';

  @override
  String get uniGradesSaved => '成绩已保存。';

  @override
  String get uniResultsPublished => '已发布，已通知学生。';

  @override
  String get uniMark => '分数（%）';

  @override
  String get uniGrade => '等级';

  @override
  String get uniNoGrade => '无等级';

  @override
  String get uniApprove => '通过';

  @override
  String get uniSendBack => '退回';

  @override
  String get uniNoteHint => '给学生的备注（选填）';

  @override
  String get uniApproved => '已通过，已通知学生。';

  @override
  String get uniSentBack => '已退回，已通知学生。';

  @override
  String get uniNoAdvisees => '本学期没有需指导的学生。';

  @override
  String get uniAttendanceSaved => '考勤已保存。';

  @override
  String get hubSignInIntro => '请使用您配送公司添加的手机号或邮箱地址登录。';

  @override
  String get hubCompaniesTitle => '您的公司';

  @override
  String get hubCompaniesIntro => '请选择您现在配送的公司。';

  @override
  String get hubNoCompaniesTitle => '暂无公司';

  @override
  String get hubNoCompaniesMessage =>
      '还没有公司在 Yallapp Courier 上将您的号码或邮箱添加为快递员。请让您配送的公司添加，然后再次检查。';

  @override
  String get hubCheckAgain => '重新检查';

  @override
  String hubJobsWaiting(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count 个任务待接',
      zero: '暂无待接任务',
    );
    return '$_temp0';
  }

  @override
  String get hubOffDuty => '休息中';

  @override
  String get hubPaused => '已被公司暂停';

  @override
  String hubPausedMessage(String company) {
    return '$company已暂停您的快递员身份。请联系公司恢复。';
  }

  @override
  String hubCompanyGone(String company) {
    return '$company已不再是您的合作公司。';
  }

  @override
  String hubSessionEnded(String company) {
    return '您在$company的登录已过期，请从列表中重新打开。';
  }

  @override
  String get hubCompanyGroup => '公司';

  @override
  String get hubSwitchCompany => '切换公司';

  @override
  String get hubSignOutMessage => '您将退出 Yallapp Courier 及本机上的所有公司账号。';

  @override
  String hubOpening(String company) {
    return '正在打开$company…';
  }

  @override
  String get hubDeleteAccount => '删除我的 Yallapp Courier 账户';

  @override
  String get hubDeleteAccountTitle => '要删除您的 Yallapp Courier 账户吗？';

  @override
  String get hubDeleteAccountMessage =>
      '您在所有手机上的登录及所有公司的会话都将结束。各公司保留自己的配送记录：如需删除，请联系公司移除。';

  @override
  String get marketDeliverTo => '配送至';

  @override
  String get marketSearchHint => '餐厅、菜品或生鲜杂货';

  @override
  String marketEta(int min, int max) {
    return '$min–$max 分钟';
  }

  @override
  String get marketFreeDelivery => '免配送费';

  @override
  String marketDeliveryFee(String fee) {
    return '配送费 $fee';
  }

  @override
  String get marketOutsideArea => '超出配送范围';

  @override
  String get marketOutsideAreaBanner => '该商家无法配送到您的地址。';

  @override
  String get marketOutsideAreaMessage => '该商家无法配送到您的地址。请更换地址，或在商家支持时选择自取。';

  @override
  String marketMinOrder(String amount) {
    return '起送 $amount';
  }

  @override
  String get marketClub => '会员俱乐部';

  @override
  String get marketClubFree => '俱乐部会员免费';

  @override
  String get marketJoinClub => '加入';

  @override
  String get marketClubMember => '您是会员';

  @override
  String get marketBusy => '繁忙';

  @override
  String marketClosedOpens(String time) {
    return '已打烊 · $time开门';
  }

  @override
  String get marketClosed => '已打烊';

  @override
  String get marketOwnDelivery => '商家自送';

  @override
  String get marketLiveTracking => '实时追踪';

  @override
  String get marketSeeAll => '查看全部';

  @override
  String get marketOrderAgain => '再来一单';

  @override
  String marketCode(String code) {
    return '代码 $code';
  }

  @override
  String get marketAdd => '添加';

  @override
  String get marketPerKg => '/公斤';

  @override
  String get marketSoldOut => '已售罄';

  @override
  String marketKm(String km) {
    return '$km 公里';
  }

  @override
  String marketSearchVendor(String name) {
    return '在$name中搜索';
  }

  @override
  String get marketViewBasket => '查看购物篮';

  @override
  String marketBasketItems(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count 件',
    );
    return '$_temp0';
  }

  @override
  String get marketSupportNote => '订单有问题？我们的客服团队随时在应用内为您解答。';

  @override
  String get marketChoices => '可选项';

  @override
  String marketRatingsCount(String count) {
    return '($count)';
  }

  @override
  String get marketAisles => '商品分区';

  @override
  String get marketMenu => '菜单';

  @override
  String get marketReviews => '评价';

  @override
  String get marketInfo => '信息';

  @override
  String marketHours(String hours) {
    String _temp0 = intl.Intl.selectLogic(hours, {
      'allDay': '24 小时营业',
      'other': '营业时间 $hours',
    });
    return '$_temp0';
  }

  @override
  String get marketNew => '新入驻';

  @override
  String get marketChooseAddress => '选择您的地址';

  @override
  String get marketPerGram => '/克';

  @override
  String get marketPerLitre => '/升';

  @override
  String get marketKindRestaurant => '美食';

  @override
  String get marketKindGrocery => '超市';

  @override
  String get marketKindShop => '商店';

  @override
  String marketPlaces(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count 家',
    );
    return '$_temp0';
  }

  @override
  String get marketNewBasketTitle => '要新建购物篮吗？';

  @override
  String marketNewBasketMessage(String vendor) {
    return '购物篮里有$vendor的商品。每个订单只能来自一家商户，原有商品将被移除。';
  }

  @override
  String get marketNewBasketConfirm => '新建购物篮';

  @override
  String get marketCheckoutTitle => '您的购物篮';

  @override
  String get marketEmptyBasketTitle => '购物篮是空的';

  @override
  String get marketEmptyBasketMessage => '从餐厅或商店添加菜品或商品吧。';

  @override
  String get marketBrowse => '去逛逛';

  @override
  String get marketDelivery => '外送';

  @override
  String get marketPickup => '到店自取';

  @override
  String get marketDeliverHere => '配送至';

  @override
  String get marketUseMyLocation => '使用我的位置';

  @override
  String get marketAddressDetails => '楼栋、楼层、门牌号、标志物';

  @override
  String get marketNeedAddress => '请先选择配送地址。';

  @override
  String get marketWhen => '时间';

  @override
  String get marketNow => '尽快';

  @override
  String get marketLater => '预约时间';

  @override
  String marketScheduledFor(String time) {
    return '预约 $time';
  }

  @override
  String get marketCoupon => '优惠码';

  @override
  String get marketApply => '使用';

  @override
  String get marketUseWallet => '使用钱包余额';

  @override
  String get marketPayWith => '支付方式';

  @override
  String get marketPayCash => '货到付款';

  @override
  String get marketPayCashPickup => '自取时付现金';

  @override
  String get marketPayCard => '银行卡';

  @override
  String get marketPayApplePay => 'Apple Pay';

  @override
  String get marketPayGooglePay => 'Google Pay';

  @override
  String get marketPayWallet => '钱包';

  @override
  String get marketNotes => '给餐厅或商店的备注';

  @override
  String get marketIfMissing => '缺货时';

  @override
  String get marketIfMissingSimilar => '换成类似商品';

  @override
  String get marketIfMissingRemove => '移除该商品';

  @override
  String marketPlaceOrder(String total) {
    return '提交订单 · $total';
  }

  @override
  String get marketPricing => '正在计算总价…';

  @override
  String get marketOrderSent => '订单已提交。';

  @override
  String get marketOrderPaid => '支付成功，订单已发往餐厅或商店。';

  @override
  String marketOrderTitle(String reference) {
    return '订单 $reference';
  }

  @override
  String get marketStatusAwaitingPayment => '待支付';

  @override
  String get marketStatusScheduled => '已预约';

  @override
  String get marketStatusPlaced => '已发送给餐厅或商店';

  @override
  String get marketStatusAccepted => '正在制作';

  @override
  String get marketStatusPicking => '拣货中';

  @override
  String get marketStatusReady => '已备好';

  @override
  String get marketStatusOnTheWay => '运送中';

  @override
  String get marketStatusDelivered => '已送达';

  @override
  String get marketStatusPickedUp => '已取餐';

  @override
  String get marketStatusRejected => '商家拒单';

  @override
  String get marketStatusCancelled => '已取消';

  @override
  String marketPickupCode(String code) {
    return '取货码：$code';
  }

  @override
  String get marketCancelOrder => '取消订单';

  @override
  String get marketPayAgain => '立即支付';

  @override
  String get marketMyOrders => '我的订单';

  @override
  String get marketNoOrders => '暂无订单';

  @override
  String marketTrackingCourier(String name) {
    return '$name正在为您配送';
  }

  @override
  String marketTrackingUpdated(String time) {
    return '更新于 $time';
  }

  @override
  String get marketVendorDelivers => '此订单由餐厅或商店自行配送，各环节进展会显示在这里。';

  @override
  String marketArrivesAt(String time) {
    return '预计 $time左右送达';
  }

  @override
  String marketReadyAt(String time) {
    return '预计 $time左右备好';
  }

  @override
  String get marketReportProblem => '反馈问题';

  @override
  String get marketViewComplaint => '您的投诉';

  @override
  String get marketComplaintWindow => '订单送达后 48 小时内可反馈问题。客服团队会在应用内回复。';

  @override
  String marketComplaintTitle(String reference) {
    return '投诉 $reference';
  }

  @override
  String get marketWhatHappened => '发生了什么问题？';

  @override
  String get marketReasonLate => '送达太晚';

  @override
  String get marketReasonMissingItems => '商品缺少';

  @override
  String get marketReasonWrongItems => '送错商品';

  @override
  String get marketReasonQuality => '质量不佳';

  @override
  String get marketReasonDamaged => '商品破损';

  @override
  String get marketReasonNotDelivered => '从未收到';

  @override
  String get marketReasonChargedWrong => '扣款有误';

  @override
  String get marketReasonCourier => '与骑手有关';

  @override
  String get marketReasonOther => '其他原因';

  @override
  String get marketWhichItems => '是哪些商品？';

  @override
  String get marketTellUs => '请描述情况';

  @override
  String get marketTellUsMore => '请至少写几个字。';

  @override
  String marketComplaintPhotos(int count) {
    return '照片（$count/5）';
  }

  @override
  String get marketAddPhoto => '添加照片';

  @override
  String get marketPhotoType => '请选择 8 MB 以内的 JPEG、PNG 或 WebP 照片。';

  @override
  String get marketSendComplaint => '提交给客服';

  @override
  String get marketComplaintSent => '已提交，客服团队会在此回复。';

  @override
  String get marketComplaintOpen => '已提交';

  @override
  String get marketComplaintInReview => '审核中';

  @override
  String get marketComplaintWaiting => '等待您回复';

  @override
  String get marketComplaintResolved => '已解决';

  @override
  String get marketComplaintRejected => '已关闭，未退款';

  @override
  String marketDecisionRefund(String amount) {
    return '已退款 $amount';
  }

  @override
  String marketDecisionPartial(String amount) {
    return '部分退款：$amount';
  }

  @override
  String marketDecisionCompensation(String amount) {
    return '补偿：$amount';
  }

  @override
  String get marketDecisionNone => '不退款';

  @override
  String get marketDecisionToPayment => '原路退回';

  @override
  String get marketDecisionToWallet => '已存入钱包';

  @override
  String marketDecisionToCoupon(String code) {
    return '以优惠券发放：$code';
  }

  @override
  String get marketWriteToSupport => '联系客服';

  @override
  String get marketSupport => '客服';

  @override
  String get marketYou => '您';

  @override
  String get marketComplaintClosed => '此投诉已结束。';

  @override
  String get marketWallet => '钱包';

  @override
  String get marketWalletBalance => '您的余额';

  @override
  String get marketWalletNote => '可用于后续订单，不可提现。';

  @override
  String get marketWalletEmpty => '退款和客服发放的余额会显示在这里。';

  @override
  String marketClubJoinWith(String price) {
    return '加入 · $price';
  }

  @override
  String get marketClubPerMonth => '每月';

  @override
  String get marketClubPerYear => '每年';

  @override
  String marketClubActiveUntil(String date) {
    return '会员有效期至 $date';
  }

  @override
  String marketClubSaved(String amount) {
    return '累计已省：$amount';
  }

  @override
  String get marketClubWaiting => '等待支付中，确认后会员即生效。';

  @override
  String get marketClubPayAgain => '支付未成功，请重试。';

  @override
  String get marketClubNoRenew => '每期单独支付，不会自动续费。';

  @override
  String get marketClubJoined => '欢迎加入会员俱乐部。';

  @override
  String get marketClubNone => '此应用暂无会员俱乐部。';

  @override
  String get tabSearch => '搜索';

  @override
  String get tabOrders => '订单';

  @override
  String get tabClub => '会员俱乐部';

  @override
  String get marketSearchStart => '查找餐厅、菜品或商店商品。';

  @override
  String get marketSearchTry => '从这里开始';

  @override
  String get marketSearchPlaces => '商家';

  @override
  String get marketSearchItems => '菜品和商品';

  @override
  String marketSearchNone(String query) {
    return '未找到与“$query”相关的结果。';
  }

  @override
  String get marketListEmptyTitle => '您附近暂无内容';

  @override
  String get marketListEmptyMessage => '请换个地址，或在首页浏览全部内容。';

  @override
  String get tabVendor => '我的门店';

  @override
  String get tabVendorStock => '库存';

  @override
  String get notVendorTitle => '门店员工专用';

  @override
  String get notVendorMessage => '请使用应用所有者为您添加的手机号或邮箱登录。';

  @override
  String get vendorLater => '稍后';

  @override
  String get vendorPaused => '已暂停：不接单';

  @override
  String get vendorPauseUntilBack => '直到我恢复接单';

  @override
  String get vendorPauseNote => '预约订单仍会送达。';

  @override
  String get vendorNoOrdersMessage => '新订单会带提示音显示在这里。';

  @override
  String vendorItems(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count 件',
    );
    return '$_temp0';
  }

  @override
  String get vendorItemsTitle => '商品';

  @override
  String vendorFor(String time) {
    return '预约 $time';
  }

  @override
  String vendorCollect(String amount) {
    return '收取现金 $amount';
  }

  @override
  String get vendorCustomerNotes => '顾客备注';

  @override
  String get vendorDeliverTo => '配送至';

  @override
  String get vendorNoContact => '有关顾客的任何问题，请联系应用客服。';

  @override
  String get vendorRejectOutsideArea => '超出我们的配送范围';

  @override
  String get vendorHandToDriver => '已交给配送员';

  @override
  String get vendorMarkDelivered => '已送达';

  @override
  String get vendorHandToCustomer => '顾客已取走';

  @override
  String get vendorHandedOver => '订单已更新';

  @override
  String get vendorPickupCodeTitle => '顾客验证码';

  @override
  String get vendorPickupCode => '4 位验证码';

  @override
  String get vendorStockSearch => '搜索商品';

  @override
  String get vendorOutOfStockOnly => '仅看缺货';

  @override
  String get vendorOutOfStock => '缺货';

  @override
  String get vendorStockEmpty => '未找到商品';

  @override
  String get vendorPickItems => '开始拣货';

  @override
  String get vendorPickAgain => '修改拣货';

  @override
  String get vendorPicked => '已拣';

  @override
  String get vendorSubstituted => '已替换';

  @override
  String get vendorMissing => '缺货';

  @override
  String get vendorPickedCount => '数量';

  @override
  String vendorPickedWeight(String unit) {
    return '重量（$unit）';
  }

  @override
  String vendorWeightTolerance(int percent) {
    return '最多比订购量多 $percent%';
  }

  @override
  String get vendorIfMissingSimilar => '缺货时：换类似商品';

  @override
  String get vendorIfMissingChosen => '缺货时：换顾客指定商品';

  @override
  String get vendorIfMissingRemove => '缺货时：不要此商品';

  @override
  String get vendorBringChosen => '请拿顾客指定的商品。';

  @override
  String get vendorChooseSubstitute => '选择商品';

  @override
  String get vendorChangeSubstitute => '更改';

  @override
  String get vendorPickSave => '保存拣货结果';

  @override
  String get vendorPickSaved => '拣货结果已保存';

  @override
  String vendorPickNeedsAmount(String item) {
    return '请填写$item的实拣数量。';
  }

  @override
  String vendorPickNeedsSubstitute(String item) {
    return '请选择替代$item的商品。';
  }

  @override
  String vendorLinePicked(String amount) {
    return '已拣 $amount';
  }

  @override
  String vendorLineSubstituted(String item) {
    return '替换为：$item';
  }

  @override
  String get vendorStatementsTitle => '对账单';

  @override
  String get vendorPreviousMonth => '上个月';

  @override
  String get vendorNextMonth => '下个月';

  @override
  String vendorStatementOrders(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count 个订单',
    );
    return '$_temp0';
  }

  @override
  String get vendorStatementEarns => '您的收入';

  @override
  String get vendorStatementCommission => '应用佣金';

  @override
  String get vendorStatementDue => '应付给您';

  @override
  String get vendorStatementYouOwe => '您应付给应用';

  @override
  String get vendorStatementEmpty => '本月暂无已送达订单';

  @override
  String get vendorStatementOrdersTitle => '订单';

  @override
  String vendorStatementDueEach(String amount) {
    return '应付给您 $amount';
  }

  @override
  String get vendorStatementAdjustments => '退款与补偿';

  @override
  String vendorAdjustmentRefund(String reference) {
    return '$reference 退款';
  }

  @override
  String vendorAdjustmentCompensation(String reference) {
    return '$reference 补偿';
  }

  @override
  String get vendorPaidByYou => '由您承担';

  @override
  String get vendorPaidByApp => '由应用承担';

  @override
  String get vendorComplaintsTitle => '投诉';

  @override
  String get vendorComplaintsEmptyTitle => '暂无投诉';

  @override
  String get vendorComplaintsEmptyMessage => '应用客服转给您的投诉会显示在这里。';

  @override
  String vendorComplaintOrder(String reference) {
    return '订单 $reference';
  }

  @override
  String get schoolInStaffAppTitle => '您的工作请使用员工应用';

  @override
  String get schoolInStaffAppMessage => '学校老师和员工使用员工应用，请用同一号码登录。';

  @override
  String get staffAppOnlyMessage => '此应用供学校老师和员工使用。学生和家长请使用学校主应用。';

  @override
  String get teacherAppOnly => '学院老师专用';

  @override
  String get teacherAppOnlyMessage => '此应用供学院老师使用。学员请使用学院主应用学习。';

  @override
  String marketLateShort(int minutes) {
    return '晚约 $minutes 分钟';
  }

  @override
  String marketLateBanner(int minutes, String reason) {
    return '预计晚约 $minutes 分钟：$reason';
  }

  @override
  String get marketLateIncluded => '配送和自取时间已计入该延迟。';

  @override
  String get marketLateDemand => '订单量大';

  @override
  String get marketLateCouriers => '骑手不足';

  @override
  String get marketLateWeather => '天气原因';

  @override
  String get vendorLate => '延迟中';

  @override
  String get vendorLateTitle => '忙不过来？';

  @override
  String get vendorLateText => '继续接单，并告知顾客需要更久。顾客的配送和自取时间会加上额外分钟数。';

  @override
  String get vendorLateMinutes => '额外时间';

  @override
  String vendorLateExtra(int minutes) {
    return '+$minutes 分钟';
  }

  @override
  String get vendorLateReason => '原因';

  @override
  String get vendorLateDemand => '订单量大';

  @override
  String get vendorLateCouriers => '骑手不足';

  @override
  String get vendorLateWeather => '天气';

  @override
  String get vendorLateOther => '其他原因';

  @override
  String get vendorLateNote => '您的说明（顾客可见）';

  @override
  String get vendorLateFor => '持续时间';

  @override
  String vendorLateForMinutes(int minutes) {
    return '$minutes 分钟';
  }

  @override
  String vendorLateForHours(int hours) {
    String _temp0 = intl.Intl.pluralLogic(
      hours,
      locale: localeName,
      other: '$hours 小时',
    );
    return '$_temp0';
  }

  @override
  String get vendorLateUntilEnd => '直到我手动结束';

  @override
  String get vendorLateSet => '告知顾客';

  @override
  String get vendorLateEnd => '结束延迟';

  @override
  String vendorLateUntil(String time) {
    return '至 $time';
  }

  @override
  String get vendorHoursTitle => '营业时间与休息日';

  @override
  String get vendorHoursNote => '修改会立即在应用中生效。应用团队可看到您的修改并可恢复。';

  @override
  String get vendorHoursWeek => '每周';

  @override
  String get vendorHoursHint => '每天最多两个时段。未设时间的日期视为休息；结束时间早于开始时间表示跨到次日。';

  @override
  String get vendorHoursClosed => '已打烊';

  @override
  String get vendorHoursAdd => '添加时段';

  @override
  String get vendorHoursRemove => '移除';

  @override
  String get vendorPrepTitle => '备餐时间';

  @override
  String get vendorPrepHint => '一个订单通常所需时间。顾客的配送和自取时间从此时间起算。';

  @override
  String get vendorDaysOff => '休息日';

  @override
  String get vendorDaysOffHint => '节假日及其他全天不营业的日子。顾客会看到您已打烊以及再次营业时间。';

  @override
  String get vendorDaysOffNone => '近期没有休息日。';

  @override
  String get vendorDaysOffAdd => '添加休息日';

  @override
  String get vendorHoursSave => '保存';

  @override
  String get vendorHoursSaved => '已保存，顾客现已可见。';

  @override
  String get signInWithUsername => '用户名';

  @override
  String get username => '用户名';

  @override
  String get usernameHint => '3 至 30 个字母、数字、点或下划线，以字母开头。';

  @override
  String get enterUsername => '请设置 3 至 30 个字母、数字、点或下划线组成的用户名，以字母开头。';

  @override
  String get signInIntroPasswordStudio => '请用密码登录。';

  @override
  String get forgotPasswordTitle => '忘记密码？';

  @override
  String get forgotPasswordIntro => '请输入账户绑定的邮箱地址或手机号，我们会发送验证码以设置新密码。';

  @override
  String get newPasswordTitle => '设置新密码';

  @override
  String get newPassword => '新密码';

  @override
  String get confirmPassword => '再次输入密码';

  @override
  String get passwordsDontMatch => '两次输入的密码不一致。';

  @override
  String get saveAndSignIn => '保存并登录';

  @override
  String get signInWithCodeInstead => '改用验证码登录';

  @override
  String get signInWithPasswordInstead => '使用密码登录';

  @override
  String get createAnAccount => '创建账户';

  @override
  String get newHereQuestion => '第一次来？';

  @override
  String get createAccountIntroCode => '我们会发送验证码核验您的手机号或邮箱地址，然后请您设置密码。';

  @override
  String get changePassword => '修改密码';

  @override
  String get currentPassword => '当前密码';

  @override
  String get enterCurrentPassword => '请输入当前密码。';

  @override
  String get passwordChanged => '密码已修改，您的其他手机已退出登录。';

  @override
  String get showPassword => '显示密码';

  @override
  String get hidePassword => '隐藏密码';

  @override
  String newPasswordIntro(int min) {
    return '请至少使用 $min 个字符。您的其他手机将退出登录。';
  }

  @override
  String passwordTooShort(int min) {
    return '至少 $min 个字符';
  }

  @override
  String get accountMemberCard => '会员卡';

  @override
  String accountPointsWorth(String value) {
    return '价值 $value';
  }

  @override
  String accountPointsToUse(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '再得 $count 积分即可使用',
    );
    return '$_temp0';
  }

  @override
  String studioGreetingMorning(String name) {
    return '早上好，$name';
  }

  @override
  String studioGreetingEvening(String name) {
    return '晚上好，$name';
  }

  @override
  String get studioGreetingMorningAlone => '早上好';

  @override
  String get studioGreetingEveningAlone => '晚上好';

  @override
  String learningLessonOf(int current, int total) {
    return '进行中 · 第 $current 课，共 $total 课';
  }

  @override
  String learningMinutesLeft(int minutes) {
    return '剩余 $minutes 分钟';
  }

  @override
  String get learningStreakTitle => '连续学习';

  @override
  String learningStreakDays(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '天',
    );
    return '$_temp0';
  }

  @override
  String get learningLiveTitle => '直播课';

  @override
  String learningLiveNow(String time) {
    return '现在 · $time';
  }

  @override
  String learningLiveInMinutes(int minutes, String time) {
    return '$minutes 分钟后 · $time';
  }

  @override
  String learningLiveInHours(int hours, String time) {
    return '$hours 小时后 · $time';
  }

  @override
  String learningLiveOn(String day, String time) {
    return '$day · $time';
  }

  @override
  String get learningWeekTitle => '本周';

  @override
  String learningWeekUp(int percent) {
    return '比上周 +$percent%';
  }

  @override
  String learningWeekDown(int percent) {
    return '比上周 −$percent%';
  }

  @override
  String learningHoursMinutes(int hours, int minutes) {
    return '$hours 小时 $minutes 分钟';
  }

  @override
  String learningMinutesOnly(int minutes) {
    return '$minutes 分钟';
  }

  @override
  String learningLessonShort(int current, int total) {
    return '第 $current 课，共 $total 课';
  }

  @override
  String learningLiveAt(String time) {
    return '$time直播';
  }

  @override
  String get learningLiveNowShort => '直播中';

  @override
  String get learningStreakShort => '连续打卡';

  @override
  String itemRating(String rating) {
    return '评分 $rating（满分 5 分）';
  }

  @override
  String get exploreSearchHint => '课程、技能或老师';

  @override
  String get freeCourses => '免费';

  @override
  String get courseBadgeNew => '新入驻';

  @override
  String get courseBadgeBestseller => '畅销';

  @override
  String get certifiedCertificate => '结业认证证书';

  @override
  String get aboutCourse => '课程介绍';

  @override
  String get courseQuestions => '问题';

  @override
  String saveShare(int percent) {
    return '省 $percent%';
  }

  @override
  String get joinNow => '立即加入';

  @override
  String lessonsDoneOf(int done, int total) {
    return '$done/$total';
  }

  @override
  String certificatesCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count 张证书',
    );
    return '$_temp0';
  }

  @override
  String get certificatesReady => '可下载';

  @override
  String get myCoursesLearning => '学习中';

  @override
  String get myCoursesFinished => '已完成';

  @override
  String get myCoursesSaved => '已收藏';

  @override
  String statCourses(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '门课程',
    );
    return '$_temp0';
  }

  @override
  String statCertificates(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '张证书',
    );
    return '$_temp0';
  }

  @override
  String statHours(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '小时',
    );
    return '$_temp0';
  }

  @override
  String get darkModeSwitch => '深色模式';

  @override
  String get lessonFiles => '文件';

  @override
  String get lessonOverview => '概览';

  @override
  String get upNext => '下一步';

  @override
  String get quizOpensAfter => '本课之后开放';

  @override
  String get signInPhoneTitle => '手机号登录';

  @override
  String get signInEmailTitle => '邮箱登录';

  @override
  String get signInCodeNote => '我们会发送验证码供您登录，无需密码。';

  @override
  String get newAccountShort => '新账户';

  @override
  String get signInCodeShort => '验证码';

  @override
  String get emailShort => '邮箱';

  @override
  String get verificationCodeTitle => '验证码';

  @override
  String codeSentDigits(int count, String number) {
    return '$count 位验证码已发送至 $number';
  }

  @override
  String get didntGetCode => '没收到？';

  @override
  String get resendCode => '重新发送';

  @override
  String get confirmAndSignIn => '确认并登录';

  @override
  String get courseCartTitle => '购物车';

  @override
  String courseCartCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count 门课程',
    );
    return '$_temp0';
  }

  @override
  String get courseCartEmpty => '您选择的课程会显示在这里。';

  @override
  String get subtotalShort => '商品小计';

  @override
  String payAmountSecurely(String amount) {
    return '安全支付 $amount';
  }

  @override
  String get cardAtCheckout => '银行卡信息在安全结算页面填写';

  @override
  String get chooseCard => '选择银行卡';

  @override
  String get anotherCard => '在结算页使用其他银行卡';

  @override
  String get webPageMediaRefused => '请在手机设置中允许使用摄像头和麦克风，以便此页面调用。';

  @override
  String get launchWelcome => '欢迎来到';

  @override
  String liveOrderPlaced(String place) {
    return '您的订单已发往$place';
  }

  @override
  String liveOrderCooking(String place, String dish) {
    return '$place正在为您制作$dish';
  }

  @override
  String liveOrderReady(String dish) {
    return '您的$dish已备好，等待骑手';
  }

  @override
  String liveOrderOnTheWay(String dish) {
    return '您的$dish正在配送中';
  }

  @override
  String liveOrderPicking(String place) {
    return '$place正在准备您的订单';
  }

  @override
  String liveMarketReady(String place) {
    return '$place的订单已备好';
  }

  @override
  String liveMarketOnTheWay(String place) {
    return '$place的订单正在配送中';
  }

  @override
  String get liveOrderMin => '分钟';

  @override
  String marketMinutes(String min) {
    return '$min 分钟';
  }

  @override
  String studioTrackWaiting(String reference) {
    return '$reference正在等待快递员';
  }

  @override
  String studioTrackAssigned(String reference) {
    return '$reference已分配快递员';
  }

  @override
  String studioTrackPickedUp(String reference) {
    return '$reference已取件';
  }

  @override
  String studioTrackOnTheWay(String reference) {
    return '$reference运送中';
  }

  @override
  String studioTrackBringing(String courier, String place) {
    return '$courier正送往$place';
  }

  @override
  String studioTrackTo(String place) {
    return '前往$place';
  }

  @override
  String get studioTrackButton => '追踪';

  @override
  String studioRideArriving(int minutes) {
    return '$minutes 分钟后到达';
  }

  @override
  String get studioRideComing => '司机正在赶来';

  @override
  String get studioRideHere => '司机已到达';

  @override
  String studioRideOnBoard(String place) {
    return '正前往$place';
  }

  @override
  String get studioRideSearching => '正在寻找司机';

  @override
  String studioRideCall(String name) {
    return '拨打$name电话';
  }

  @override
  String studioSchoolMorning(String name) {
    return '早上好，\n$name的家长';
  }

  @override
  String studioSchoolEvening(String name) {
    return '晚上好，\n$name的家长';
  }

  @override
  String studioSchoolCheckedIn(String name, String time) {
    return '$name已于 $time签到';
  }

  @override
  String studioSchoolLeft(String name, String time) {
    return '$name已于 $time离校';
  }

  @override
  String studioSchoolNotYet(String name) {
    return '$name尚未到校';
  }

  @override
  String studioSchoolAway(String name) {
    return '$name今天未到校';
  }

  @override
  String get studioSchoolOnTime => '准时 · 校门';

  @override
  String get studioSchoolLate => '迟到 · 校门';

  @override
  String studioSchoolNow(String subject, String teacher) {
    return '正在上 · $subject（$teacher）';
  }

  @override
  String studioSchoolNowAlone(String subject) {
    return '正在上 · $subject';
  }

  @override
  String studioSchoolNext(String subject, String time) {
    return '下一节：$time $subject';
  }

  @override
  String studioSchoolFirst(String subject, String time) {
    return '第一节 · $time $subject';
  }

  @override
  String get studioSchoolLastLesson => '今天最后一节课';

  @override
  String get studioSchoolLessonsOver => '今天的课已上完';

  @override
  String studioSchoolLessonsEnded(String time) {
    return '最后一节于 $time结束';
  }

  @override
  String studioSchoolBusLeaves(String time) {
    return '放学校车 $time发车';
  }

  @override
  String studioSchoolBusComing(String minutes) {
    return '校车行驶中 · $minutes 分钟';
  }

  @override
  String studioSchoolBusRoute(String route, String stop) {
    return '$route · $stop站';
  }

  @override
  String studioSchoolOnBus(String name) {
    return '$name在校车上';
  }

  @override
  String get studioSchoolFollowBus => '查看校车位置';

  @override
  String get studioSchoolMinutes => '分钟';

  @override
  String get studioSchoolDayOff => '今天停课';

  @override
  String get travelTabExplore => '探索';

  @override
  String get travelTabStays => '住宿';

  @override
  String get travelTabFlights => '机票';

  @override
  String get travelTabTrips => '旅行';

  @override
  String get travelTabSaved => '收藏';

  @override
  String get travelTabBookings => '订单';

  @override
  String get travelTabAlerts => '提醒';

  @override
  String get travelTabSearch => '搜索';

  @override
  String get travelTabHelp => '帮助';

  @override
  String get travelMorning => '早上好';

  @override
  String get travelAfternoon => '下午好';

  @override
  String get travelEvening => '晚上好';

  @override
  String travelGreeting(String part, String name) {
    return '$part, $name';
  }

  @override
  String get travelExploreTitle => '下一段故事，从哪里开始？';

  @override
  String get travelHeroPhoto => '想去的地方';

  @override
  String get travelStayFlight => '住宿 + 机票';

  @override
  String get travelFrom => '出发地';

  @override
  String get travelTo => '目的地';

  @override
  String get travelWhereTo => '要去哪儿？';

  @override
  String get travelAnywhere => '任意地点';

  @override
  String get travelDates => '日期';

  @override
  String travelDatesNights(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '日期 · $count 晚',
    );
    return '$_temp0';
  }

  @override
  String get travelTravellers => '旅客';

  @override
  String get travelGuestsLabel => '住客';

  @override
  String get travelRoomsLabel => '房间';

  @override
  String get travelTravellersLabel => '旅客';

  @override
  String get travelPeopleLabel => '人数';

  @override
  String get travelNightsLabel => '晚数';

  @override
  String get travelFindTrip => '查找行程';

  @override
  String get travelSearchStays => '搜索住宿';

  @override
  String get travelSearchFlights => '搜索机票';

  @override
  String get travelTogether => '机票 + 酒店一起订';

  @override
  String get travelOneBooking => '一次预订，一个价格';

  @override
  String get travelTrending => '本月热门';

  @override
  String get travelSeeAll => '查看全部';

  @override
  String travelTripFrom(String price) {
    return '住宿 + 机票 $price起';
  }

  @override
  String travelNightFrom(String price) {
    return '住宿每晚 $price起';
  }

  @override
  String travelHotelsCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count 家酒店',
    );
    return '$_temp0';
  }

  @override
  String travelAlertDropped(String route, String amount) {
    return '$route降价 $amount';
  }

  @override
  String travelAlertNow(String price) {
    return '您的提醒 · 现价 $price起';
  }

  @override
  String get travelPriceAlerts => '价格提醒';

  @override
  String get travelMember => '会员';

  @override
  String travelMemberPrices(int percent) {
    return '会员价 · −$percent%';
  }

  @override
  String travelMemberOff(int percent) {
    return '会员价 · −$percent%';
  }

  @override
  String get travelMemberPrice => '会员价';

  @override
  String get travelStaysTitle => '住进一段';

  @override
  String get travelStaysTitleEnd => '难忘时光。';

  @override
  String get travelFlightsTitle => '整片天空，';

  @override
  String get travelFlightsTitleEnd => '一搜即得。';

  @override
  String get travelAll => '全部';

  @override
  String travelFeaturedIn(String city) {
    return '精选 · $city';
  }

  @override
  String travelPerNight(String price) {
    return '$price/晚';
  }

  @override
  String get travelReturn => '往返';

  @override
  String get travelOneWay => '单程';

  @override
  String get travelDepart => '出发';

  @override
  String get travelSwap => '互换';

  @override
  String get travelDirectOnly => '仅直飞';

  @override
  String travelAdults(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count 位成人',
    );
    return '$_temp0';
  }

  @override
  String travelAdultsEconomy(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count 位成人 · 经济舱',
    );
    return '$_temp0';
  }

  @override
  String travelGuests(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count 位住客',
    );
    return '$_temp0';
  }

  @override
  String travelRooms(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count 间房',
    );
    return '$_temp0';
  }

  @override
  String travelGuestsRooms(int guests, int rooms) {
    String _temp0 = intl.Intl.pluralLogic(
      rooms,
      locale: localeName,
      other: '$guests · $rooms 间房',
    );
    return '$_temp0';
  }

  @override
  String travelPeople(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count 人',
    );
    return '$_temp0';
  }

  @override
  String travelTravellersCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count 位旅客',
    );
    return '$_temp0';
  }

  @override
  String travelNights(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count 晚',
    );
    return '$_temp0';
  }

  @override
  String get travelPickDates => '请选择日期查看价格。';

  @override
  String get travelLess => '减少';

  @override
  String get travelMore => '增加';

  @override
  String get travelDone => '完成';

  @override
  String get travelChoose => '请选择';

  @override
  String get travelSearchPlaces => '城市或机场';

  @override
  String get travelNoPlaces => '无匹配结果，请换个名称。';

  @override
  String get travelAmenityPool => '泳池';

  @override
  String get travelAmenitySpa => '水疗';

  @override
  String get travelAmenityWifi => '免费 Wi-Fi';

  @override
  String get travelAmenityBreakfast => '早餐';

  @override
  String get travelAmenityShuttle => '机场班车';

  @override
  String get travelAmenityGym => '健身房';

  @override
  String get travelAmenityParking => '停车场';

  @override
  String get travelAmenityBeach => '海滩';

  @override
  String get travelAmenityRestaurant => '餐厅';

  @override
  String get travelAmenityBar => '酒吧';

  @override
  String get travelAmenityAirConditioning => '空调';

  @override
  String get travelAmenityFamily => '家庭房';

  @override
  String get travelAmenityPets => '可携带宠物';

  @override
  String get travelAmenityAccessible => '无障碍设施';

  @override
  String get travelAmenityKitchen => '厨房';

  @override
  String get travelAmenityView => '景观';

  @override
  String get travelKindResort => '度假村';

  @override
  String get travelKindBoutique => '精品酒店';

  @override
  String get travelKindApartments => '公寓';

  @override
  String get travelKindVilla => '别墅';

  @override
  String get travelKindHostel => '青年旅舍';

  @override
  String get travelKindGuesthouse => '民宿';

  @override
  String get travelKindHotel => '酒店';

  @override
  String get travelBoardBreakfast => '含早餐';

  @override
  String get travelBoardHalf => '半膳';

  @override
  String get travelBoardFull => '全膳';

  @override
  String get travelBoardAll => '全包';

  @override
  String get travelBoardRoomOnly => '仅住宿';

  @override
  String get travelStatusOnTime => '准点';

  @override
  String get travelStatusDelayed => '延误';

  @override
  String get travelStatusBoarding => '登机中';

  @override
  String get travelStatusDeparted => '已起飞';

  @override
  String get travelStatusLanded => '已降落';

  @override
  String get travelStatusCancelled => '已取消';

  @override
  String get travelStatusScheduled => '计划';

  @override
  String get travelRequestLate => '晚到店';

  @override
  String get travelRequestEarly => '提早到店';

  @override
  String get travelRequestHighFloor => '高楼层';

  @override
  String get travelRequestQuiet => '安静房间';

  @override
  String get travelRequestPickup => '机场接机';

  @override
  String get travelRequestTwin => '双床';

  @override
  String get travelRequestAccessible => '无障碍房';

  @override
  String travelLineNights(int count, String unit) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count 晚 × $unit',
    );
    return '$_temp0';
  }

  @override
  String travelLineFare(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '票价 · $count 位旅客',
    );
    return '$_temp0';
  }

  @override
  String get travelLineSeats => '座位';

  @override
  String travelLineBags(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count 件额外行李',
    );
    return '$_temp0';
  }

  @override
  String travelLineMeals(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count 份餐食',
    );
    return '$_temp0';
  }

  @override
  String get travelLineTransfer => '机场接送';

  @override
  String get travelLineTaxes => '税费及附加费';

  @override
  String get travelLineMember => '会员价';

  @override
  String get travelLineBundle => '住宿 + 机票优惠';

  @override
  String get travelLineChangeFee => '改签费';

  @override
  String get travelSaveHotel => '保存';

  @override
  String get travelUnsave => '取消收藏';

  @override
  String get travelScoreExceptional => '超赞';

  @override
  String get travelScoreSuperb => '极好';

  @override
  String get travelScoreVeryGood => '很好';

  @override
  String get travelScoreGood => '好';

  @override
  String get travelScorePleasant => '舒适';

  @override
  String travelReviews(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count 条评价',
    );
    return '$_temp0';
  }

  @override
  String travelStars(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count 星级',
    );
    return '$_temp0';
  }

  @override
  String get travelFreeCancellation => '免费取消';

  @override
  String travelNightsTaxes(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count 晚，含税',
    );
    return '$_temp0';
  }

  @override
  String travelNightsAtHotel(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count 晚 · 到店付款',
    );
    return '$_temp0';
  }

  @override
  String get travelANight => '每晚';

  @override
  String travelStaysCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count 家住宿',
      zero: '暂无住宿',
    );
    return '$_temp0';
  }

  @override
  String travelSortedBy(String sort) {
    return '按$sort排序';
  }

  @override
  String get travelSort => '排序';

  @override
  String get travelSortRecommended => '推荐';

  @override
  String get travelSortPrice => '价格最低';

  @override
  String get travelSortScore => '住客评分';

  @override
  String get travelSortStars => '星级';

  @override
  String get travelSuperbPlus => '极好 9+';

  @override
  String get travelShowMap => '地图';

  @override
  String get travelBackToList => '列表';

  @override
  String travelMapCount(int count, int nights) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count 家住宿 · $nights 晚总价',
      zero: '暂无住宿',
    );
    return '$_temp0';
  }

  @override
  String travelPinNights(String price, int nights) {
    String _temp0 = intl.Intl.pluralLogic(
      nights,
      locale: localeName,
      other: '$price · $nights 晚',
    );
    return '$_temp0';
  }

  @override
  String get travelView => '查看';

  @override
  String travelPhotosCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count 张照片',
    );
    return '$_temp0';
  }

  @override
  String travelQuoteBy(String name, String stayed) {
    return '$name · 入住 $stayed';
  }

  @override
  String get travelOverall => '综合评分';

  @override
  String get travelScoreStaff => '员工';

  @override
  String get travelScoreClean => '卫生';

  @override
  String get travelScoreLocation => '位置';

  @override
  String get travelScoreValue => '性价比';

  @override
  String travelCheckInOut(String checkIn, String checkOut) {
    return '$checkIn起可入住 · $checkOut前退房';
  }

  @override
  String get travelChooseRoom => '选择房型';

  @override
  String get travelChooseYourRoom => '选择您的房型';

  @override
  String get travelFromANight => '每晚起价';

  @override
  String travelSleeps(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '可住 $count 人',
    );
    return '$_temp0';
  }

  @override
  String travelLeftAtPrice(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '此价仅剩 $count 间',
    );
    return '$_temp0';
  }

  @override
  String get travelMostChosen => '最多人选';

  @override
  String get travelSoldOut => '所选日期已订满';

  @override
  String get travelNoRooms => '这些日期暂无可订房间。';

  @override
  String get travelNonRefundable => '不可取消';

  @override
  String travelFreeCancelUntil(String day) {
    return '$day前可免费取消';
  }

  @override
  String get travelPayNowOrAtHotel => '现在付或到店付';

  @override
  String get travelPayAtHotel => '到店付款';

  @override
  String get travelPayNow => '立即支付';

  @override
  String get travelReserve => '预约借阅';

  @override
  String get travelTotalPrice => '总价';

  @override
  String get travelNoStays => '未找到住宿';

  @override
  String get travelNoStaysText => '请换个日期或减少筛选条件。';

  @override
  String get travelNoSaved => '暂无收藏';

  @override
  String get travelNoSavedText => '点按住宿上的爱心，即可保存到这里。';

  @override
  String get travelSavedSignIn => '登录查看收藏的住宿';

  @override
  String get travelSavedSignInText => '收藏的住宿可在任意手机上查看。';

  @override
  String get travelMessageHotel => '给酒店发消息';

  @override
  String get travelDirect => '直飞';

  @override
  String travelStops(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '经停 $count 次',
    );
    return '$_temp0';
  }

  @override
  String travelStopsVia(int count, String via) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '经停 $count 次 · $via',
    );
    return '$_temp0';
  }

  @override
  String travelViaTime(String via, String time) {
    return '经$via · $time';
  }

  @override
  String travelDuration(int hours, String minutes) {
    return '$hours 小时 $minutes 分';
  }

  @override
  String travelBothWays(String stops) {
    return '往返均$stops';
  }

  @override
  String get travelCalendar => '日历';

  @override
  String get travelPriceGraph => '价格走势';

  @override
  String travelReturnPricesFor(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count 人往返价 · 经济舱',
    );
    return '$_temp0';
  }

  @override
  String travelOneWayPricesFor(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count 人单程价 · 经济舱',
    );
    return '$_temp0';
  }

  @override
  String get travelPreviousMonth => '上个月';

  @override
  String get travelNextMonth => '下个月';

  @override
  String get travelLowest => '最低';

  @override
  String get travelAverage => '平均';

  @override
  String get travelHigher => '偏高';

  @override
  String travelLeaveInstead(String day, String saving) {
    return '改在 $day出发可省 $saving';
  }

  @override
  String travelSameNights(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '同样 $count 晚',
    );
    return '$_temp0';
  }

  @override
  String travelFromPerPerson(String price) {
    return '每人 $price起';
  }

  @override
  String get travelShowFlights => '查看航班';

  @override
  String get travelNoFlightsMonth => '本月无航班';

  @override
  String get travelPricesAre => '价格';

  @override
  String get travelLow => '偏低';

  @override
  String get travelHigh => '偏高';

  @override
  String get travelTypical => '正常';

  @override
  String get travelForYourDates => '（按您选的日期）';

  @override
  String travelUsually(String from, String to) {
    return '这些日期通常为 $from–$to';
  }

  @override
  String get travelBest => '最佳';

  @override
  String get travelCheapest => '最便宜';

  @override
  String get travelFastest => '最快';

  @override
  String get travelTrack => '追踪';

  @override
  String get travelTracking => '降价时我们会通知您。';

  @override
  String get travelSignInToWatch => '登录以关注价格。';

  @override
  String get travelPerPerson => '每人';

  @override
  String get travelPerPersonReturn => '每人往返';

  @override
  String get travelFreeChanges => '免费改签';

  @override
  String get travelCabinOnly => '仅含手提行李';

  @override
  String travelCabinBag(int kg) {
    return '手提行李 + $kg 公斤托运';
  }

  @override
  String get travelNoFlights => '未找到航班';

  @override
  String get travelNoFlightsText => '请换个日期或机场。';

  @override
  String get travelOut => '去程';

  @override
  String get travelWifi => 'Wi-Fi';

  @override
  String get travelMeal => '餐食';

  @override
  String travelTerminal(String terminal) {
    return '$terminal 航站楼';
  }

  @override
  String get travelChooseFare => '选择票价类型';

  @override
  String get travelBestValue => '超值之选';

  @override
  String travelSeatsLeft(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '仅剩 $count 座',
    );
    return '$_temp0';
  }

  @override
  String travelCabinKg(int kg) {
    return '手提行李 $kg 公斤';
  }

  @override
  String travelBagsKg(int count, int kg) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count 件托运行李 · 每件 $kg 公斤',
    );
    return '$_temp0';
  }

  @override
  String get travelNoCheckedBag => '不含托运行李';

  @override
  String travelChangeFor(String fee) {
    return '改签费 $fee';
  }

  @override
  String get travelNoChanges => '不可改签';

  @override
  String get travelFullRefund => '全额退款';

  @override
  String get travelRefundAtFee => '退款收取费用';

  @override
  String get travelNoRefund => '不可退款';

  @override
  String get travelAnySeat => '任意座位免费';

  @override
  String get travelStandardSeat => '含普通座位';

  @override
  String get travelSeatAtFee => '选座收费';

  @override
  String travelFareTravellers(String fare, int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$fare · $count 位旅客',
    );
    return '$_temp0';
  }

  @override
  String get travelChooseSeats => '选择座位';

  @override
  String get travelContinue => '继续';

  @override
  String get travelChooseFlightFirst => '请先选择航班';

  @override
  String travelSeatsOn(String route) {
    return '座位 · $route';
  }

  @override
  String get travelSeatsAtAirport => '本航班座位在机场分配';

  @override
  String get travelFree => '可选';

  @override
  String get travelTaken => '已占';

  @override
  String travelExtraLegroom(String price) {
    return '加大腿部空间 · $price';
  }

  @override
  String travelSeatTaken(String id) {
    return '$id，已占';
  }

  @override
  String travelSeatExtra(String id) {
    return '$id，加大腿部空间';
  }

  @override
  String travelSeatFee(String price) {
    return '此票价选座需付 $price';
  }

  @override
  String get travelSeatsNext => '可以跳过，值机时会分配座位。';

  @override
  String get travelBagsMeals => '行李与餐食';

  @override
  String get travelBagsMealsText => '现在添加，比机场更划算。';

  @override
  String get travelExtraBags => '额外托运行李';

  @override
  String travelExtraBagsText(int legs) {
    String _temp0 = intl.Intl.pluralLogic(
      legs,
      locale: localeName,
      other: '每航段每件',
    );
    return '$_temp0';
  }

  @override
  String get travelMeals => '餐食';

  @override
  String travelMealsText(int legs) {
    String _temp0 = intl.Intl.pluralLogic(
      legs,
      locale: localeName,
      other: '每航段一份热餐',
    );
    return '$_temp0';
  }

  @override
  String get travelAtAirport => '在机场';

  @override
  String get travelNoTripFlight => '这些日期没有航班，请换个日期。';

  @override
  String get travelNoTripStay => '这些日期该城市没有可订住宿。';

  @override
  String get travelWatchTrip => '关注此行程价格';

  @override
  String get travelOnePrice => '一个价格';

  @override
  String travelOnePriceText(int count, int nights) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count 位旅客 · 含机票、$nights 晚住宿及税费',
    );
    return '$_temp0';
  }

  @override
  String travelSave(String amount) {
    return '节省 $amount';
  }

  @override
  String get travelChange => '更改';

  @override
  String travelBagIncluded(int kg) {
    return '含 $kg 公斤行李';
  }

  @override
  String get travelStay => '住宿';

  @override
  String get travelTransfer => '机场接送';

  @override
  String travelTotalFor(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count 位旅客总价',
    );
    return '$_temp0';
  }

  @override
  String get travelReserveTrip => '预订行程';

  @override
  String get travelConfirmPay => '确认并支付';

  @override
  String get travelSecureCheckout => '安全结算';

  @override
  String get travelGuest => '住客';

  @override
  String get travelTravellersAsPassport => '旅客信息（与护照一致）';

  @override
  String get travelSavedTraveller => '已保存';

  @override
  String travelFirstName(int n) {
    return '名（旅客 $n）';
  }

  @override
  String get travelLastName => '姓';

  @override
  String get travelNamesNeeded => '请填写每位旅客的姓名。';

  @override
  String get travelAtHotelText => '现在无需支付，到店付款。';

  @override
  String get travelPayNowText => '下一步将前往安全支付页面付款。';

  @override
  String get travelConfirmAtHotel => '确认预订';

  @override
  String travelConfirmAndPay(String total) {
    return '确认并支付 $total';
  }

  @override
  String get travelTotal => '合计';

  @override
  String travelFreeCancelUntilHotel(String day) {
    return '$day前可免费取消 · 全额退款';
  }

  @override
  String get travelBooked => '预订成功，祝您旅途愉快！';

  @override
  String get travelTripsSignIn => '登录查看您的旅行';

  @override
  String get travelBookingsSignIn => '登录查看您的订单';

  @override
  String get travelTripsSignInText => '预订、登机牌和改签，一处搞定。';

  @override
  String get travelNoTrips => '暂无旅行';

  @override
  String get travelNoTripsText => '预订后，行程会显示在这里。';

  @override
  String get travelAwaitingPayment => '待支付';

  @override
  String get travelCancelled => '已取消';

  @override
  String get travelCompleted => '已完成';

  @override
  String get travelConfirmed => '已确认';

  @override
  String get travelCheckIn => '值机/入住';

  @override
  String get travelBack => '返回';

  @override
  String travelTripsUpcoming(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '您接下来有 $count 个行程',
    );
    return '$_temp0';
  }

  @override
  String get travelManage => '管理订单';

  @override
  String travelStartsIn(int days, int hours) {
    String _temp0 = intl.Intl.pluralLogic(
      days,
      locale: localeName,
      other: '$days 天 $hours 小时后出发',
      zero: '$hours 小时后出发',
    );
    return '$_temp0';
  }

  @override
  String travelPayDue(String amount) {
    return '支付 $amount';
  }

  @override
  String get travelReviewStay => '评价住宿';

  @override
  String get travelTerminalLabel => '航站楼';

  @override
  String get travelGate => '登机口';

  @override
  String get travelSeatsLabel => '座位';

  @override
  String get travelBoards => '登机时间';

  @override
  String get travelBoardingPasses => '登机牌';

  @override
  String get travelPassesLater => '起飞前 48 小时开放。';

  @override
  String travelPassOf(int n, int total) {
    return '$n/$total';
  }

  @override
  String travelGateStatus(String gate, String status) {
    return '$gate 号登机口 · $status';
  }

  @override
  String get travelSeat => '座位';

  @override
  String get travelGroup => '登机组';

  @override
  String get travelPassenger => '乘机人';

  @override
  String get travelClass => '车费';

  @override
  String get travelPassCode => '登机牌二维码';

  @override
  String get travelWorksOffline => '离线可用';

  @override
  String get travelKeptOffline => '已保存在本机，无网络也能显示。';

  @override
  String get travelChangeSeat => '更换座位';

  @override
  String travelPaid(String amount) {
    return '已支付：$amount';
  }

  @override
  String travelDue(String amount) {
    return '应缴：$amount';
  }

  @override
  String travelRefund(String amount) {
    return '退款：$amount';
  }

  @override
  String get travelChangeDates => '更改日期';

  @override
  String get travelChangeDatesText => '若新日期有房，保留同一房型。';

  @override
  String get travelChanged => '预订已更改。';

  @override
  String travelChangeSeatOn(String number) {
    return '更改 $number 的座位';
  }

  @override
  String travelSeatsOf(String seats) {
    return '座位：$seats';
  }

  @override
  String get travelCancelTitle => '要取消此预订吗？';

  @override
  String get travelCancelNoRefund => '此预订不予退款。';

  @override
  String travelCancelRefund(String amount) {
    return '您将获得 $amount 退款。';
  }

  @override
  String get travelCancelBooking => '取消预订';

  @override
  String get travelCancelledDone => '您的预订已取消。';

  @override
  String travelCancelledRefund(String amount) {
    return '已取消 · 已退款 $amount';
  }

  @override
  String travelTravellerN(int n) {
    return '旅客 $n';
  }

  @override
  String get travelTripCouple => '情侣';

  @override
  String get travelTripFamily => '家庭';

  @override
  String get travelTripFriends => '朋友';

  @override
  String get travelTripSolo => '独自出行';

  @override
  String get travelTripBusiness => '商务';

  @override
  String get travelReviewWords => '给其他住客的话';

  @override
  String get travelSendReview => '发表评价';

  @override
  String get travelThanksReview => '感谢您的评价。';

  @override
  String get travelAlertsSignIn => '登录以关注价格';

  @override
  String get travelAlertsSignInText => '我们会关注您选的航线，降价时通知您。';

  @override
  String get travelAlertsEyebrow => '我们盯价，您放心';

  @override
  String get travelNewAlert => '新建';

  @override
  String get travelNoAlerts => '暂无价格提醒';

  @override
  String get travelNoAlertsText => '关注一条航线，降价时我们会通知您。';

  @override
  String travelAnywhereUnder(String price) {
    return '任意地点 $price以下';
  }

  @override
  String travelStayAndFlightTo(String city) {
    return '$city · 住宿 + 机票';
  }

  @override
  String travelFromCity(String city) {
    return '$city出发';
  }

  @override
  String get travelAnyDates => '任意日期';

  @override
  String travelAnyDatesIn(String month) {
    return '$month任意日期';
  }

  @override
  String travelChangeSince(String change) {
    return '目前变化 $change';
  }

  @override
  String get travelNothingOnSale => '目前暂无特价';

  @override
  String get travelFewSeatsAtPrice => '此价位仅剩少量座位。';

  @override
  String get travelPriceDropped => '价格下降了。';

  @override
  String get travelWeWatch => '我们每天查价，降价时通知您。';

  @override
  String get travelGoodTimeToBook => '现在预订正合适。';

  @override
  String get travelSeeTrip => '查看行程';

  @override
  String get travelSeeFlights => '查看航班';

  @override
  String travelNewMatches(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count 条新提醒',
      zero: '暂无',
    );
    return '$_temp0';
  }

  @override
  String get travelStopWatching => '取消关注';

  @override
  String get travelChooseRoute => '请选择要关注的航线。';

  @override
  String get travelChooseMax => '请输入您能接受的最高价。';

  @override
  String get travelAlertRoute => '航线';

  @override
  String get travelAlertTrip => '住宿 + 机票';

  @override
  String get travelAlertAnywhere => '任意地点';

  @override
  String travelMaxPrice(String currency) {
    return '最高可接受价（$currency）';
  }

  @override
  String get travelWhen => '时间';

  @override
  String get travelWatchPrice => '关注价格';

  @override
  String get travelTravellersCabin => '旅客和舱位';

  @override
  String studioStoryOf(int index, int total) {
    return '第 $index/$total 个故事';
  }

  @override
  String get studioStoryOpen => '打开';

  @override
  String get studioTickerPaused => '已暂停';

  @override
  String get studioVideoPlay => '播放视频';

  @override
  String get studioVideoPause => '暂停视频';

  @override
  String studioCompareLabel(String before, String after) {
    return '对比：$before 和 $after';
  }

  @override
  String get studioCompareHandle => '拖动对比';

  @override
  String get studioPremiumMonthly => '每月';

  @override
  String get studioPremiumYearly => '按年';

  @override
  String get studioPremiumPerMonth => '/月';

  @override
  String get studioPremiumPerYear => '/年';

  @override
  String get studioPremiumPopular => '最受欢迎';

  @override
  String studioPremiumStars(int rating) {
    return '$rating 星（满分 5 星）';
  }

  @override
  String studioPremiumProgress(String label, int value) {
    return '$label：百分之 $value';
  }

  @override
  String studioPremiumStep(int number, int count) {
    return '第 $number 步，共 $count 步';
  }

  @override
  String get studioPremiumCurrentStep => '当前步骤';

  @override
  String get studioMapSign => 'TAXI';

  @override
  String studioMapMinutes(int minutes) {
    return '$minutes 分钟';
  }

  @override
  String get studioMapPickup => '上车时间';

  @override
  String studioMapEta(String name, int minutes) {
    return '$name · $minutes 分钟';
  }

  @override
  String get studioTripNext => '您的下一段旅程';

  @override
  String studioTripIn(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count 天后',
      zero: '今天',
    );
    return '$_temp0';
  }

  @override
  String studioTripDaysTo(int count, String city) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '天后出发前往$city',
    );
    return '$_temp0';
  }

  @override
  String studioTripStay(String nights, String hotel) {
    return '在$hotel住$nights';
  }

  @override
  String get studioTripTransfer => '接送';

  @override
  String get studioTripPass => '登机牌';

  @override
  String get studioMinutesShort => '分钟';

  @override
  String get studioTaxiNearestFree => '最近的空车';

  @override
  String studioTaxisAroundLive(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '周边 $count 辆出租车，实时更新',
    );
    return '$_temp0';
  }

  @override
  String studioTaxisFreeAround(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '辆空车在您周围。',
    );
    return '$_temp0';
  }

  @override
  String get studioRideOnTheWayShort => '运送中';

  @override
  String studioTripVia(String via) {
    return '经$via';
  }

  @override
  String get learningResumeLesson => '继续上课';

  @override
  String learningPercentOfCourse(int percent) {
    return '课程的 $percent%';
  }

  @override
  String get liveLookMinAway => '分钟后到';

  @override
  String get liveLookLive => '实时';

  @override
  String liveLookStep(int step) {
    return '第 $step 步，共 4 步';
  }

  @override
  String liveLookOnItsWayFrom(String place) {
    return '$place的订单正在路上';
  }

  @override
  String liveLookItems(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count 件',
    );
    return '$_temp0';
  }

  @override
  String liveLookHeading(String name, String place) {
    return '$name正前往$place';
  }

  @override
  String get liveStatePlaced => '已下单';

  @override
  String get liveStateCooking => '正在制作';

  @override
  String get liveStatePacking => '打包中';

  @override
  String get liveStateReady => '已备好';

  @override
  String get liveStateOnItsWay => '行驶中';

  @override
  String get liveStatePickedUp => '已取餐';

  @override
  String get liveStateDelivered => '已送达';

  @override
  String get liveStageCooking => '烹饪中';

  @override
  String get liveStagePacking => '打包中';

  @override
  String get liveStageFinding => '查找中';

  @override
  String get liveStageComing => '赶来中';

  @override
  String get liveStageHere => '已到达';

  @override
  String get liveStageOnBoard => '行程中';

  @override
  String courseLookStars(String rating) {
    return '$rating 星（满分 5 星）';
  }

  @override
  String get courseLookResources => '资源';

  @override
  String get courseLookUpNext => '接下来';

  @override
  String get courseLookYouAreHere => '您在这里';

  @override
  String get courseLookCompleted => '已完成课程';

  @override
  String get courseLookCourseProgress => '您的进度';

  @override
  String get courseLookAllReviews => '全部评价';

  @override
  String get courseLookQuestions => '问答';

  @override
  String saleOff(int percent) {
    return '$percent% 折扣';
  }

  @override
  String saleEndsIn(String time) {
    return '$time后结束';
  }

  @override
  String saleLeft(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '仅剩 $count 件',
    );
    return '$_temp0';
  }

  @override
  String get saleSoldOut => '已售罄';

  @override
  String get flashSaleTitle => '限时抢购';

  @override
  String get flashEndsIn => '距结束';

  @override
  String couponOff(String amount) {
    return '立减 $amount';
  }

  @override
  String couponMinOrder(String amount) {
    return '订单满 $amount 可用';
  }

  @override
  String get deliveryWhen => '希望何时送达？';

  @override
  String get deliveryToday => '今天';

  @override
  String get deliveryTomorrow => '明天';

  @override
  String get deliveryPickDate => '选择日期';

  @override
  String deliveryOrderBy(String time) {
    return '$time前下单，今天送达';
  }

  @override
  String get deliveryTodayClosed => '今日订单已截止。';

  @override
  String get deliveryTimeTitle => '送达时段';

  @override
  String get deliverySlotFull => '已满';

  @override
  String get deliveryChooseTime => '请选择送达时段后继续。';

  @override
  String get deliveryNoTimes => '当天已无可选送达时段，请另选日期。';

  @override
  String get giftFromTitle => '寄件人';

  @override
  String get giftToTitle => '送给';

  @override
  String get giftYourName => '您的姓名';

  @override
  String get giftYourPhone => '您的电话';

  @override
  String get giftYourEmail => '您的邮箱';

  @override
  String get giftRecipientName => '收件人姓名';

  @override
  String get giftRecipientPhone => '收件人电话';

  @override
  String get giftAddress => '配送地址';

  @override
  String get giftCountry => '国家/地区';

  @override
  String get giftCardTitle => '您的留言';

  @override
  String get giftCardHint => '自己写，或点选现成祝福语。';

  @override
  String get giftOccasion => '场合';

  @override
  String get giftAnonymous => '匿名赠送';

  @override
  String get giftAnonymousHint => '贺卡上不显示您的姓名。';

  @override
  String get giftSendToSomeone => '送给他人';

  @override
  String get giftNeedSender => '请填写姓名、电话和邮箱后继续。';

  @override
  String get giftNeedRecipient => '请填写收件人姓名、电话和地址后继续。';

  @override
  String orderDeliveryOn(String date) {
    return '配送时间：$date';
  }

  @override
  String orderRecipient(String name) {
    return '给$name';
  }

  @override
  String get giftUseLocation => '使用我的位置进行配送';

  @override
  String get giftLocationFailed => '无法确定您的位置，请重试。';

  @override
  String get addonsTitle => '再添一点心意';

  @override
  String get addonsHint => '随礼物一起送达';

  @override
  String addonWith(String name) {
    return '服务人员：$name';
  }

  @override
  String addonAdd(String name) {
    return '添加$name';
  }

  @override
  String salePercentBadge(int percent) {
    return '−$percent%';
  }

  @override
  String get deliveryPlaceTitle => '送达地点';

  @override
  String get deliveryPinChoose => '在地图上标记送达地点';

  @override
  String get deliveryPinNoMapTitle => '本店暂无地图';

  @override
  String get deliveryPinNoMapMessage =>
      '送达地点将设为您手机当前所在位置。仅当您就在收货地点时使用，否则请让店铺按地址配送。';

  @override
  String get deliveryPinUseHere => '使用我当前位置';

  @override
  String get deliveryPinSet => '已在地图上标记';

  @override
  String get deliveryPinChange => '更改';

  @override
  String get deliveryNeedPlace => '请选择送达地点。';

  @override
  String get deliveryNeedPin => '请在地图上标记送达地点。';

  @override
  String get inAppPaidTitle => '下单成功';

  @override
  String get inAppPaidBody => '我们已收到您的付款，订单已提交给店铺。您可在订单中查看。';

  @override
  String get inAppConfirmingTitle => '已收到付款';

  @override
  String get inAppConfirmingBody => '我们已收到您的付款，店铺将尽快确认订单。';

  @override
  String get inAppNotPaidTitle => '支付未完成';

  @override
  String get inAppNotPaidBody => '未扣任何款项。购物车已保留，您可以再试一次。';

  @override
  String get inAppViewOrders => '查看我的订单';

  @override
  String get inAppBackToCart => '返回购物车';

  @override
  String get inAppPayTitle => '支付';

  @override
  String get orderStagePreparing => '您的订单正在备货';

  @override
  String get orderStageShipped => '配送中';

  @override
  String get orderStagePostponed => '配送延期';

  @override
  String get orderStageFailed => '未能送达';

  @override
  String get orderStageReturned => '已退回店铺';

  @override
  String get orderStageDelivered => '已送达';

  @override
  String orderStageNewDay(String day) {
    return '新的配送日期：$day';
  }

  @override
  String orderStageTryAgain(String day) {
    return '我们将在 $day再次配送';
  }

  @override
  String orderStageCourier(String name) {
    return '配送员：$name';
  }

  @override
  String get orderStageCallCourier => '致电配送员';

  @override
  String get orderStageFollow => '跟踪配送';

  @override
  String ratingReplyFrom(String business) {
    return '$business的回复';
  }

  @override
  String get currencyLabel => '货币';

  @override
  String currencyFromRegion(String currency) {
    return '$currency · 您所在地区货币';
  }

  @override
  String get currencyPickerHint => '价格会同时按当日汇率以此货币显示。除非结算页另有说明，您以店铺货币支付。';

  @override
  String get currencySearch => '搜索货币';

  @override
  String get currencyShop => '店铺货币';

  @override
  String get currencyYourRegion => '您的地区';

  @override
  String get currencyAll => '所有货币';

  @override
  String get currencyNoMatch => '无匹配货币。';

  @override
  String get currencyUseRegion => '使用我所在地区的货币';

  @override
  String approxPrice(String amount) {
    return '≈ $amount';
  }

  @override
  String youPayApprox(String converted, String total) {
    return '≈ $converted · 实付 $total';
  }

  @override
  String youPayIn(String total) {
    return '实付 $total';
  }

  @override
  String youPayShopCurrency(String total, String currency) {
    return '实付 $total：店铺的银行卡支付不支持 $currency。';
  }

  @override
  String orderInYourCurrency(String total) {
    return '≈ $total（按您的货币）';
  }

  @override
  String orderPaidIn(String total) {
    return '已支付 $total';
  }

  @override
  String get orderDeliveryTitle => '外送';

  @override
  String orderDeliverySlot(String slot) {
    return '$slot（店铺时间）';
  }

  @override
  String get orderRecipientTitle => '收件人';

  @override
  String get orderAddressTitle => '地址';

  @override
  String get orderGiftTitle => '礼品卡';

  @override
  String orderGiftFrom(String name) {
    return '来自$name';
  }

  @override
  String get orderGiftAnonymous => '匿名赠送';

  @override
  String get orderSummaryTitle => '支付明细';

  @override
  String orderCouponLine(String code) {
    return '优惠券 $code';
  }

  @override
  String get orderDiscountLine => '优惠';

  @override
  String orderPointsLine(int points) {
    return '积分（$points）';
  }

  @override
  String orderShippingTo(String zone) {
    return '配送至$zone';
  }

  @override
  String get orderSlotFee => '时段配送费';

  @override
  String orderTaxIncluded(String tax) {
    return '含$tax';
  }

  @override
  String get bouquetTitle => '定制花束';

  @override
  String get bouquetStepFlowers => '鲜花';

  @override
  String get bouquetStepWrap => '包装';

  @override
  String get bouquetStepCard => '银行卡';

  @override
  String get bouquetStepSummary => '您的花束';

  @override
  String bouquetStepOf(int step, int count) {
    return '第 $step/$count 步';
  }

  @override
  String get bouquetFlowersLine => '按枝挑选鲜花。';

  @override
  String get bouquetWrapLine => '请选择包装方式。';

  @override
  String get bouquetCardLine => '请选择贺卡并写下留言。';

  @override
  String get bouquetMessageOnlyLine => '请写下贺卡内容。';

  @override
  String bouquetStems(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count 枝',
    );
    return '$_temp0';
  }

  @override
  String bouquetStemsRange(int min, int max) {
    return '$min 至 $max 枝';
  }

  @override
  String bouquetNeedStems(int min) {
    return '请至少选择 $min 枝。';
  }

  @override
  String bouquetMaxStems(int max) {
    return '每束花最多 $max 枝。';
  }

  @override
  String get bouquetNoWrap => '不包装';

  @override
  String get bouquetNoWrapLine => '花枝手工捆扎。';

  @override
  String get bouquetChooseWrap => '请选择包装后继续。';

  @override
  String get bouquetNoCard => '不附贺卡';

  @override
  String get bouquetChooseCard => '请选择贺卡后继续。';

  @override
  String get bouquetWriteMessage => '请写下留言后继续。';

  @override
  String get bouquetSkipCard => '跳过贺卡';

  @override
  String get bouquetTotal => '花束总价';

  @override
  String get bouquetTotalNote => '店铺将在购物车中确认总价。';

  @override
  String get bouquetSendFlowers => '送花';

  @override
  String bouquetChange(String part) {
    return '更改$part';
  }

  @override
  String get bouquetUnavailable => '定制花束功能暂时无法使用。';

  @override
  String get bouquetShopInstead => '前往商城';

  @override
  String get bouquetInCart => '花束已加入购物车。';

  @override
  String get bouquetHeader => '您的花束';

  @override
  String bouquetWrapPart(String name) {
    return '包装：$name';
  }

  @override
  String bouquetCardPart(String name) {
    return '贺卡：$name';
  }

  @override
  String bouquetMessage(String message) {
    return '“$message”';
  }

  @override
  String get bouquetRemove => '移除花束';

  @override
  String get paySheetWaitingTitle => '请在打开的窗口中完成支付';

  @override
  String get paySheetWaitingBody =>
      '可在该页面用银行卡、Apple Pay 或 Google Pay 支付，完成后返回这里。';

  @override
  String get paySheetChecking => '正在核实支付结果…';

  @override
  String get paySheetPendingTitle => '您的支付尚未确认';

  @override
  String get paySheetPendingBody => '如果您已付款，几分钟内即可确认，订单会出现在订单列表中。再次付款前请先检查。';

  @override
  String get paySheetNotPaidTitle => '尚未发放';

  @override
  String get paySheetNotPaidBody => '此订单未扣任何款项。您可以现在支付，或关闭后稍后再来。';

  @override
  String get paySheetFailedBody => '支付未成功，您可以再试一次。';

  @override
  String get paySheetClosedTitle => '此订单已关闭';

  @override
  String get paySheetClosedBody => '此处无需再付款。如仍需购买，请返回重新结算。';

  @override
  String get paySheetCheckFailedTitle => '无法核实您的支付';

  @override
  String get paySheetCheckFailedBody => '请检查网络后重试。如果您已付款，订单不会丢失。';

  @override
  String get paySheetCheckAgain => '检查支付状态';

  @override
  String get paySheetOpenAgain => '打开支付页面';

  @override
  String get sizeGuide => '尺码指南';

  @override
  String sizeChartIn(String unit) {
    return '尺码表（$unit）';
  }

  @override
  String get completeTheLook => '搭配整套';

  @override
  String exchangeWithin(int days) {
    String _temp0 = intl.Intl.pluralLogic(
      days,
      locale: localeName,
      other: '$days 天内可换货或退货',
    );
    return '$_temp0';
  }

  @override
  String optionSoldOut(String option) {
    return '$option，缺货';
  }

  @override
  String categoryAllOf(String name) {
    return '全部$name';
  }

  @override
  String categoryMenuRow(String name, String count) {
    return '$name, $count';
  }

  @override
  String get specsTitle => '规格参数';

  @override
  String get specsAll => '全部参数';

  @override
  String get specsFewer => '收起参数';

  @override
  String get compareAdd => '对比';

  @override
  String get compareAdded => '已加入对比';

  @override
  String compareOpen(int count) {
    return '对比（$count）';
  }

  @override
  String get compareTitle => '商品对比';

  @override
  String get compareFull => '最多对比 3 件商品';

  @override
  String get compareRemove => '从对比中移除';

  @override
  String get compareEmpty => '添加两到三件商品即可并排对比。';

  @override
  String get compareSpec => '参数';

  @override
  String get accessoriesTitle => '搭配推荐';

  @override
  String accessoriesAdd(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '将 $count 件商品加入购物车',
    );
    return '$_temp0';
  }

  @override
  String get installmentsSoon => '分期付款即将上线';

  @override
  String get tradeInTitle => '您的旧设备值多少钱？';

  @override
  String get tradeInLine => '选择设备和成色，几秒即可估价。';

  @override
  String tradeInUpTo(String amount) {
    return '最高 $amount';
  }

  @override
  String get tradeInCheck => '立即估价';

  @override
  String get tradeInModel => '您的设备';

  @override
  String get tradeInStorage => '存储容量';

  @override
  String get tradeInCondition => '成色';

  @override
  String get tradeInGradeLikeNew => '几乎全新';

  @override
  String get tradeInGradeGood => '良好';

  @override
  String get tradeInGradeFair => '一般';

  @override
  String get tradeInGradeBroken => '屏幕破损';

  @override
  String get tradeInEstimate => '预估价值';

  @override
  String get tradeInStart => '开始以旧换新';

  @override
  String get tradeInFinal => '最终价格以店铺检测结果为准。';

  @override
  String get tradeInContact => '店铺如何联系您？';

  @override
  String get tradeInName => '您的姓名';

  @override
  String get tradeInPhone => '手机号';

  @override
  String get tradeInNote => '其他说明（选填）';

  @override
  String get tradeInSend => '提交申请';

  @override
  String get tradeInSent => '我们已收到您的申请';

  @override
  String tradeInSentLine(String model, String estimate) {
    return '店铺将就您的 $model（$estimate）致电给您。';
  }

  @override
  String get pcBuilderTitle => '装机配置';

  @override
  String get pcBuilderLine => '逐个挑选配件，我们帮您检查兼容性。';

  @override
  String get pcBuilderStart => '开始装机';

  @override
  String pcBuilderStep(int step, int count) {
    return '第 $step/$count 步';
  }

  @override
  String get pcBuilderSkip => '跳过此配件';

  @override
  String get pcBuilderNext => '下一个配件';

  @override
  String get pcBuilderReview => '查看配置单';

  @override
  String get pcBuilderTotal => '配置总价';

  @override
  String pcBuilderWatts(int watts) {
    return '需要 $watts W';
  }

  @override
  String get pcBuilderAddAll => '整套加入购物车';

  @override
  String get pcBuilderAdded => '配置已加入购物车';

  @override
  String get pcBuilderFits => '所有配件均兼容';

  @override
  String get pcBuilderEmpty => '此处暂无配件';

  @override
  String get pcBuilderOptional => '选填';

  @override
  String get pcPartCpu => '处理器';

  @override
  String get pcPartBoard => '主板';

  @override
  String get pcPartRam => '内存';

  @override
  String get pcPartGpu => '显卡';

  @override
  String get pcPartStorage => '存储容量';

  @override
  String get pcPartCooler => '散热器';

  @override
  String get pcPartPsu => '电源';

  @override
  String get pcPartCase => '机箱';

  @override
  String pcIssueSocket(String part) {
    return '与$part的插槽不兼容';
  }

  @override
  String pcIssueMemory(String part) {
    return '不是$part支持的内存类型';
  }

  @override
  String pcIssuePower(int watts) {
    return '电源功率不足（需 $watts W）';
  }

  @override
  String pcIssueSize(String part) {
    return '尺寸太小，装不下$part';
  }

  @override
  String get specFilterEmpty => '暂无匹配配件';

  @override
  String get appointmentStatusApproved => '已批准';

  @override
  String get appointmentStatusPending => '待处理';

  @override
  String get appointmentStatusCancelled => '已取消';

  @override
  String get appointmentStatusRejected => '已拒绝';

  @override
  String get appointmentStatusNoShow => '爽约';

  @override
  String get appointmentStatusCompleted => '已完成';

  @override
  String get propertyTypeApartment => '公寓';

  @override
  String get propertyTypeVilla => '别墅';

  @override
  String get propertyTypeHouse => '独立住宅';

  @override
  String get propertyTypeTownhouse => '联排别墅';

  @override
  String get propertyTypeDuplex => '复式';

  @override
  String get propertyTypePenthouse => '顶层豪宅';

  @override
  String get propertyTypeStudio => '单间公寓';

  @override
  String get propertyTypeChalet => '度假木屋';

  @override
  String get propertyTypeLand => '土地';

  @override
  String get propertyTypeOffice => '写字间';

  @override
  String get propertyTypeShop => '商铺';

  @override
  String get propertyTypeWarehouse => '仓库';

  @override
  String get propertyTypeBuilding => '整栋楼';

  @override
  String get travelPower => '电源插座';

  @override
  String get travelEntertainment => '娱乐设施';

  @override
  String get travelLounge => '休息室';

  @override
  String get travelSeatsNotLoaded => '座位图加载失败。';

  @override
  String get travelSeatsCantChange => '本航班座位无法在应用内更改。';

  @override
  String get servicesNoneInCategory => '此分类暂无服务';

  @override
  String get servicesNoneInCategoryText => '请选择其他分类，或查看全部服务。';

  @override
  String get servicesSeeAll => '查看全部服务';

  @override
  String get travelNoPaymentYet => '暂不支持应用内支付。请选择到店付款的住宿，或联系我们。';

  @override
  String get productDetailsTitle => '详情';

  @override
  String get productInfoIngredients => '成分';

  @override
  String get productInfoHowToUse => '使用方法';

  @override
  String get productInfoSafety => '安全须知';

  @override
  String get productInfoMaterials => '材质';

  @override
  String get productInfoCare => '保养方法';

  @override
  String get productInfoInTheBox => '包装清单';

  @override
  String get productBadgeGenuine => '正品保证';

  @override
  String get productBadgeSafetyTested => '通过安全检测';

  @override
  String get productBadgeOrganic => '有机';

  @override
  String get productBadgeHandmade => '手工制作';

  @override
  String get productBadgeCrueltyFree => '未经动物实验';

  @override
  String get productBadgeGiftWrap => '可提供礼品包装';

  @override
  String productExpiry(String date) {
    return '保质期至 $date';
  }

  @override
  String productAgeMonths(int from, int to) {
    return '适合 $from–$to 个月';
  }

  @override
  String productAgeYears(int from, int to) {
    String _temp0 = intl.Intl.pluralLogic(
      to,
      locale: localeName,
      other: '适合 $from–$to 岁',
    );
    return '$_temp0';
  }

  @override
  String productAgeMixed(int from, int to) {
    String _temp0 = intl.Intl.pluralLogic(
      to,
      locale: localeName,
      other: '适合 $from 个月至 $to 岁',
    );
    return '$_temp0';
  }

  @override
  String productAgePlusMonths(int from) {
    String _temp0 = intl.Intl.pluralLogic(
      from,
      locale: localeName,
      other: '适合 $from 个月以上',
    );
    return '$_temp0';
  }

  @override
  String productAgePlusYears(int from) {
    String _temp0 = intl.Intl.pluralLogic(
      from,
      locale: localeName,
      other: '适合 $from 岁以上',
    );
    return '$_temp0';
  }

  @override
  String quizStep(int n, int total) {
    return '第 $n 题，共 $total 题';
  }

  @override
  String get quizAgain => '重新开始';

  @override
  String get quizResultTitle => '您的结果';

  @override
  String sizeFinderFits(String size) {
    return '适合您的尺码：$size';
  }

  @override
  String swatchChosen(String name) {
    return '$name，已选';
  }

  @override
  String get productDimensions => '尺寸';

  @override
  String get productMadeToOrder => '接单定制';

  @override
  String get deliverySlotsKept => '我们会保留此日期和时间供结算使用。';

  @override
  String get deliverySlotsAssembly => '团队当天上门组装。';

  @override
  String get deliverySlotsNone => '目前没有可选的配送日期。';

  @override
  String get saveToWishlist => '加入心愿单';

  @override
  String get wishlistOnPhone => '您的收藏保存在本机。登录后可在所有手机上同步。';

  @override
  String get wishlistFailed => '心愿单修改失败，请重试。';

  @override
  String get reviewAddPhotos => '添加照片';

  @override
  String reviewPhotosCount(int count, int max) {
    return '$count/$max 张照片';
  }

  @override
  String get reviewPhotoRemove => '移除此照片';

  @override
  String reviewPhotoTooBig(String size) {
    return '照片过大，请选择 $size 以内的照片。';
  }

  @override
  String get reviewPhotoType => '请选择照片（JPEG、PNG 或 WebP）。';

  @override
  String get reviewOnlyBuyers => '购买过此商品的顾客才能评价。';

  @override
  String reviewsSeeAll(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '查看全部 $count 条评价',
    );
    return '$_temp0';
  }

  @override
  String get reviewPhotosTitle => '买家秀';

  @override
  String reviewPhotoOf(int n) {
    return '买家照片 $n';
  }

  @override
  String get notifyMeBack => '到货通知我';

  @override
  String get notifyMeWaiting => '到货后我们会通知您';

  @override
  String get notifyMeStop => '取消到货通知';

  @override
  String get notifyMeSaved => '好的，到货后您会收到通知。';

  @override
  String get notifyMeSignIn => '登录后即可订阅到货通知。';

  @override
  String get filterPrice => '价格';

  @override
  String get filterBrand => '品牌';

  @override
  String filterPriceRange(String min, String max) {
    return '$min 至 $max';
  }

  @override
  String get filterOpen => '筛选商品';

  @override
  String get productBuyNow => '立即购买';

  @override
  String productPriceFrom(String price) {
    return '$price起';
  }

  @override
  String get productDeliveryReturns => '配送与退货';

  @override
  String get communityTabFeed => '社区';

  @override
  String get communityTabQuestions => '问答';

  @override
  String get communityTabGroups => '小组';

  @override
  String get communityTabMessages => '消息';

  @override
  String get communityTabProfile => '个人主页';

  @override
  String get communityFeedEmpty => '暂无帖子';

  @override
  String get communityQuestionsEmpty => '暂无问题';

  @override
  String get communityGroupsEmpty => '暂无小组';

  @override
  String get communityMessagesEmpty => '暂无消息';

  @override
  String get communityPrivate => '私密';

  @override
  String get communityJoin => '加入';

  @override
  String get communityJoined => '已加入';

  @override
  String get communityAccepted => '已采纳回答';

  @override
  String get communityUnread => '未读';

  @override
  String get communityAnswerHint => '写回答';

  @override
  String get communityMessageHint => '输入消息';

  @override
  String get communitySend => '发送';

  @override
  String get communitySignInTitle => '登录后参与';

  @override
  String get communitySignInMessage => '登录后即可查看个人主页和消息。';

  @override
  String get communityAccount => '账户与设置';

  @override
  String get noNotificationsMessageCommunity => '社区的回复、回答、消息和动态会显示在这里。';

  @override
  String communityAnswers(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count 个回答',
      zero: '暂无回答',
    );
    return '$_temp0';
  }

  @override
  String communityComments(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count 条评论',
      zero: '暂无评论',
    );
    return '$_temp0';
  }

  @override
  String communityMembers(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count 名成员',
    );
    return '$_temp0';
  }

  @override
  String learningNextShort(String title) {
    return '下一步 · $title';
  }

  @override
  String learningDoneOf(int done, int total) {
    return '已完成 $done/$total';
  }

  @override
  String get learningResumeShort => '继续';

  @override
  String mastheadMorning(String name) {
    return '早上好，$name';
  }

  @override
  String mastheadAfternoon(String name) {
    return '下午好，$name';
  }

  @override
  String mastheadEvening(String name) {
    return '晚上好，$name';
  }

  @override
  String get mastheadWelcome => '欢迎';

  @override
  String get bandShow => '显示';

  @override
  String get bandHide => '隐藏';

  @override
  String get bandForgot => '忘记密码？';

  @override
  String get bandCreate => '创建账户';

  @override
  String get sheetSearch => '搜索课程';

  @override
  String get sheetMostChosen => '最多人选';

  @override
  String get ledgerCertificates => '证书';

  @override
  String get ledgerInThisLesson => '本课内容';

  @override
  String get ledgerMarkDone => '标记为完成';

  @override
  String get notesNew => '新订单';

  @override
  String get notesEarlier => '更早';

  @override
  String get settingsAuto => '自动';

  @override
  String get searchRecent => '最近';

  @override
  String get searchTry => '试一试';

  @override
  String get searchClear => '清除搜索';

  @override
  String get searchNothing => '未找到内容';

  @override
  String get searchNothingLine => '请换个词，或从下方选择科目。';

  @override
  String searchResults(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count 门课程',
    );
    return '$_temp0';
  }

  @override
  String get signInAsReviewer => '以审核员身份登录';

  @override
  String get showroomTabCars => '汽车';

  @override
  String get showroomTabRent => '租车';

  @override
  String get showroomTabBookings => '订单';

  @override
  String get showroomRentTitle => '可租车辆';

  @override
  String get showroomSellYourCar => '卖车';

  @override
  String get showroomSearchHint => '搜索品牌或车型';

  @override
  String get showroomLoadingCars => '正在加载车辆';

  @override
  String get showroomNoCarsTitle => '没有符合条件的车辆';

  @override
  String get showroomNoCarsMessage => '请减少筛选条件或换个搜索词。';

  @override
  String get showroomMake => '品牌';

  @override
  String get showroomModel => '车型';

  @override
  String get showroomBody => '车身类型';

  @override
  String get showroomFuel => '燃料类型';

  @override
  String get showroomTransmission => '变速箱';

  @override
  String get showroomYear => '年份';

  @override
  String get showroomDailyRange => '日租价格';

  @override
  String get showroomMileageUpTo => '里程上限';

  @override
  String get showroomKmUnit => '公里';

  @override
  String get showroomSortYear => '年款最新';

  @override
  String get showroomSortMileage => '里程最少';

  @override
  String get showroomBodySedan => '轿车';

  @override
  String get showroomBodySuv => 'SUV';

  @override
  String get showroomBodyHatchback => '两厢车';

  @override
  String get showroomBodyCoupe => '双门轿跑';

  @override
  String get showroomBodyConvertible => '敞篷车';

  @override
  String get showroomBodyPickup => '皮卡';

  @override
  String get showroomBodyVan => '厢式货车';

  @override
  String get showroomBodyWagon => '旅行车';

  @override
  String get showroomBodyMinivan => 'MPV';

  @override
  String get showroomBodySports => '跑车';

  @override
  String get showroomBodyClassic => '经典车';

  @override
  String get showroomFuelPetrol => '汽油';

  @override
  String get showroomFuelDiesel => '柴油';

  @override
  String get showroomFuelHybrid => '混合动力';

  @override
  String get showroomFuelPluginHybrid => '插电式混合动力';

  @override
  String get showroomFuelElectric => '纯电动';

  @override
  String get showroomFuelLpg => '液化石油气';

  @override
  String get showroomAutomatic => '自动挡';

  @override
  String get showroomManual => '手动挡';

  @override
  String get showroomDriveFwd => '前轮驱动';

  @override
  String get showroomDriveRwd => '后轮驱动';

  @override
  String get showroomDriveAwd => '四轮驱动';

  @override
  String get showroomForRent => '出租';

  @override
  String get showroomUsed => '二手';

  @override
  String get showroomNew => '全新';

  @override
  String get showroomReserved => '已预订';

  @override
  String get showroomSold => '已售出';

  @override
  String get showroomRented => '已租出';

  @override
  String showroomKm(String number) {
    return '$number 公里';
  }

  @override
  String get showroomPriceOnRequest => '价格面议';

  @override
  String showroomPerDay(String price) {
    return '$price/天';
  }

  @override
  String showroomPerWeek(String price) {
    return '$price/周';
  }

  @override
  String get showroomNegotiable => '价格可议';

  @override
  String get showroomFeatured => '精选';

  @override
  String get showroomSave => '收藏车辆';

  @override
  String get showroomUnsave => '取消收藏';

  @override
  String get showroomLoadingCar => '正在加载车辆详情';

  @override
  String showroomStockNumber(String reference) {
    return '库存编号 $reference';
  }

  @override
  String get showroomSpecs => '规格参数';

  @override
  String get showroomMileage => '行驶里程';

  @override
  String get showroomDrive => '驱动方式';

  @override
  String get showroomEngine => '发动机';

  @override
  String get showroomPower => '功率';

  @override
  String showroomHorsepower(int power) {
    return '$power 马力';
  }

  @override
  String get showroomSeats => '座位';

  @override
  String get showroomDoors => '车门数';

  @override
  String get showroomColour => '颜色';

  @override
  String get showroomWarranty => '质保';

  @override
  String showroomMonths(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count 个月',
    );
    return '$_temp0';
  }

  @override
  String get showroomFeatures => '配置亮点';

  @override
  String get showroomInspection => '车况检测';

  @override
  String showroomScore(int score) {
    return '$score/100';
  }

  @override
  String showroomInspectedOn(String date) {
    return '检测日期：$date';
  }

  @override
  String get showroomSimilar => '相似车辆';

  @override
  String get showroomRentByCall => '租车请致电展厅。';

  @override
  String get showroomRentThis => '租这辆车';

  @override
  String get showroomBookTestDrive => '预约试驾';

  @override
  String get showroomAsk => '咨询';

  @override
  String get showroomFinanceTitle => '月供';

  @override
  String showroomPerMonth(String price) {
    return '每月 $price';
  }

  @override
  String showroomFinanceLine(String down, String percent, String rate) {
    return '首付 $down（$percent%），年利率 $rate%';
  }

  @override
  String get showroomFinanceNote => '仅为估算，非贷款要约。具体条款以展厅确认为准。';

  @override
  String get showroomVisit => '到店看车';

  @override
  String showroomHours(String opens, String closes) {
    return '营业时间 $opens 至 $closes';
  }

  @override
  String showroomClosedOn(String days) {
    return '$days休息';
  }

  @override
  String get showroomAskTitle => '咨询展厅';

  @override
  String get showroomKindQuestion => '题目';

  @override
  String get showroomKindQuote => '获取报价';

  @override
  String get showroomKindCallBack => '请回电';

  @override
  String showroomInquiryTemplate(String car) {
    return '您好，我对 $car 很感兴趣，请问还在吗？';
  }

  @override
  String get showroomWriteQuestion => '请写下您的问题。';

  @override
  String get showroomInquirySent => '已发送，展厅会与您联系。';

  @override
  String get showroomYourPhone => '您的电话';

  @override
  String get showroomPhoneHelp => '方便展厅给您回电。';

  @override
  String get showroomYourDetails => '您的信息';

  @override
  String get showroomNoteHint => '给展厅的备注（选填）';

  @override
  String get showroomRentOff => '暂不提供租车';

  @override
  String get showroomRentOffMessage => '本展厅不支持应用内租车。';

  @override
  String get showroomNotBookable => '目前无法在应用内租用';

  @override
  String get showroomNotBookableMessage => '请致电展厅咨询租车事宜。';

  @override
  String get showroomLoadingDays => '正在加载可租日期';

  @override
  String get showroomChooseDays => '选择日期';

  @override
  String get showroomTapPickup => '先点取车日期，再点还车日期。';

  @override
  String get showroomTapReturn => '现在点选还车日期。';

  @override
  String get showroomClosedThatDay => '展厅当天不营业。';

  @override
  String get showroomDaysTaken => '部分日期车辆已被预订，请另选日期。';

  @override
  String showroomDaysRule(int min, int max) {
    return '租期为 $min 至 $max 天。';
  }

  @override
  String get showroomPickupDay => '取车';

  @override
  String get showroomReturnDay => '还车';

  @override
  String get showroomTaken => '已订';

  @override
  String get showroomClosed => '已打烊';

  @override
  String get showroomEarlierMonth => '上个月';

  @override
  String get showroomLaterMonth => '下个月';

  @override
  String showroomDaysCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count 天',
    );
    return '$_temp0';
  }

  @override
  String get showroomPickupTime => '取车时间';

  @override
  String get showroomDeliveryTime => '送达时段';

  @override
  String get showroomNoTimesToday => '今天已无可选取车时间，请另选日期。';

  @override
  String get showroomExtras => '附加服务';

  @override
  String get showroomInsurance => '保险';

  @override
  String get showroomDelivery => '送车上门';

  @override
  String get showroomFree => '免费';

  @override
  String get showroomDeliveryAddress => '送车地址';

  @override
  String get showroomWriteAddress => '请填写送车地址。';

  @override
  String showroomRentAndPay(String amount) {
    return '租车并支付 $amount';
  }

  @override
  String get showroomRentNow => '立即租车';

  @override
  String get showroomRentalBooked => '租车预订成功。';

  @override
  String get showroomPaidMessage => '感谢您，支付成功。';

  @override
  String get showroomNotPaidMessage => '尚未支付。请在保留期结束前付款，以保留车辆。';

  @override
  String get showroomPriceTitle => '价格';

  @override
  String get showroomRentLabel => '租车';

  @override
  String get showroomTotal => '合计';

  @override
  String get showroomPayInApp => '应用内已付';

  @override
  String get showroomDepositNow => '应用内已付订金';

  @override
  String get showroomAtPickup => '取车时';

  @override
  String get showroomSecurityDeposit => '押金';

  @override
  String showroomSecurityOnline(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '现在应用内支付，还车后 $count 天内退还。',
      zero: '现在应用内支付，还车时退还。',
    );
    return '$_temp0';
  }

  @override
  String showroomSecurityAtShowroom(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '取车时在展厅支付，还车后 $count 天内退还。',
      zero: '取车时在展厅支付，还车时退还。',
    );
    return '$_temp0';
  }

  @override
  String get showroomDueNow => '现在应付';

  @override
  String showroomCancelHours(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '取车前 $count 小时以上可免费取消。',
    );
    return '$_temp0';
  }

  @override
  String get showroomRentalTerms => '租车条款';

  @override
  String get showroomRentalTitle => '租车';

  @override
  String get showroomLoadingRental => '正在加载租车订单';

  @override
  String showroomReference(String reference) {
    return '预订编号 $reference';
  }

  @override
  String showroomPayBy(String time) {
    return '请在 $time前付款以保留车辆。';
  }

  @override
  String showroomPayAmount(String amount) {
    return '支付 $amount';
  }

  @override
  String get showroomCancelRental => '取消租车';

  @override
  String get showroomCancelRentalTitle => '要取消这次租车吗？';

  @override
  String get showroomCancelRentalMessage => '车辆将重新开放给其他人租用。';

  @override
  String get showroomCancelPaidMessage => '退款按展厅的取消条款执行。';

  @override
  String get showroomRentalCancelled => '租车已取消。';

  @override
  String get showroomCancelledByYou => '您已取消这次租车。';

  @override
  String get showroomCancelledUnpaid => '因未按时付款已取消。';

  @override
  String get showroomCancelledByShowroom => '展厅取消了这次租车。';

  @override
  String get showroomYourDays => '您的租期';

  @override
  String get showroomBroughtOn => '送车上门';

  @override
  String get showroomBroughtTo => '地址';

  @override
  String showroomDayAt(String day, String time) {
    return '$day $time';
  }

  @override
  String get showroomIncluded => '已包含';

  @override
  String get showroomPayment => '支付';

  @override
  String get showroomState => '状态';

  @override
  String get showroomRefund => '退款';

  @override
  String get showroomWhereToPickUp => '取车地点';

  @override
  String get showroomBringLicence => '取车时请携带驾驶证和身份证件。';

  @override
  String get showroomAwaitingPayment => '待支付';

  @override
  String get showroomConfirmed => '已确认';

  @override
  String get showroomPickedUp => '已取车';

  @override
  String get showroomReturned => '已还车';

  @override
  String get showroomCancelled => '已取消';

  @override
  String get showroomUnpaid => '未支付';

  @override
  String get showroomDepositPaid => '订金已付';

  @override
  String get showroomPaid => '付费';

  @override
  String get showroomRefundDue => '退款处理中';

  @override
  String get showroomRefunded => '已退款';

  @override
  String get showroomSecurityDue => '待支付';

  @override
  String get showroomSecurityHeld => '展厅代管中';

  @override
  String get showroomSecurityReturnDue => '退还中';

  @override
  String get showroomSecurityReturned => '已退还';

  @override
  String get showroomTestDrivesOff => '暂不提供试驾';

  @override
  String showroomTestDriveIntro(int minutes) {
    return '由展厅人员陪同试驾约 $minutes 分钟。请选择日期和时间，展厅会确认。';
  }

  @override
  String get showroomChooseDay => '日期';

  @override
  String get showroomChooseTime => '选择时间';

  @override
  String get showroomNoTimesThatDay => '当天没有可约时间，请另选日期。';

  @override
  String showroomBookAt(String day, String time) {
    return '预约 $day $time';
  }

  @override
  String get showroomTestDriveBooked => '试驾申请已提交，展厅会确认。';

  @override
  String get showroomTestDrive => '试驾';

  @override
  String get showroomDetails => '详情';

  @override
  String get showroomHowLong => '时长';

  @override
  String showroomMinutes(int minutes) {
    return '$minutes 分钟';
  }

  @override
  String get showroomTheirReply => '展厅回复';

  @override
  String get showroomCancelTestDrive => '取消试驾';

  @override
  String get showroomCancelTestDriveTitle => '要取消这次试驾吗？';

  @override
  String get showroomCancelTestDriveMessage => '我们会通知展厅。';

  @override
  String get showroomTestDriveCancelled => '试驾已取消。';

  @override
  String get showroomRentals => '租车';

  @override
  String get showroomTestDrives => '试驾';

  @override
  String get showroomCarsOffered => '卖车申请';

  @override
  String get showroomInquiries => '咨询';

  @override
  String get showroomSignInTitle => '登录查看您的订单';

  @override
  String get showroomSignInMessage => '您的租车、试驾、卖车申请和咨询都保存在这里。';

  @override
  String get showroomNothingHere => '暂无内容';

  @override
  String get showroomNoRentals => '暂无租车记录';

  @override
  String get showroomNoRentalsMessage => '您租用的车辆会显示在这里。';

  @override
  String get showroomSeeCarsForRent => '查看可租车辆';

  @override
  String showroomDayToDay(String from, String to) {
    return '$from至$to';
  }

  @override
  String get showroomNoTestDrives => '暂无试驾';

  @override
  String get showroomNoTestDrivesMessage => '请在车辆页面预约。';

  @override
  String get showroomOfferAnother => '再卖一辆车';

  @override
  String get showroomNoCarsOffered => '暂无卖车申请';

  @override
  String get showroomNoCarsOfferedMessage => '提交您的车辆，展厅会给您报价。';

  @override
  String showroomOfferOf(String amount) {
    return '报价：$amount';
  }

  @override
  String get showroomAskShowroom => '向展厅提问';

  @override
  String get showroomNoInquiries => '暂无咨询';

  @override
  String get showroomNoInquiriesMessage => '您向展厅提的问题及回复会显示在这里。';

  @override
  String get showroomCarOffered => '出售车辆';

  @override
  String get showroomTheirOffer => '展厅报价';

  @override
  String get showroomWhatYouSent => '您提交的信息';

  @override
  String get showroomTrim => '配置版本';

  @override
  String get showroomAskingPrice => '期望价格';

  @override
  String get showroomPhotos => '照片';

  @override
  String get showroomInquiry => '咨询';

  @override
  String get showroomYouAsked => '您的提问';

  @override
  String get showroomNoReplyYet => '暂无回复，展厅会尽快回答。';

  @override
  String get showroomRequested => '等待展厅处理';

  @override
  String get showroomCompleted => '完成';

  @override
  String get showroomReceived => '已接单';

  @override
  String get showroomContacted => '沟通中';

  @override
  String get showroomOfferMade => '已报价';

  @override
  String get showroomBought => '展厅已收购';

  @override
  String get showroomDeclined => '已拒绝';

  @override
  String get showroomWaitingReply => '等待回复';

  @override
  String get showroomAnswered => '已回复';

  @override
  String get showroomClosedInquiry => '已截止';

  @override
  String get showroomSellOff => '暂不提供收车服务';

  @override
  String get showroomSellSignIn => '登录后向展厅出售您的车。';

  @override
  String get showroomSellIntro => '介绍一下您的爱车并添加照片，展厅看过后会给您报价。';

  @override
  String get showroomYourCar => '您的车辆';

  @override
  String get showroomRequired => '必选';

  @override
  String showroomYearRule(int year) {
    return '年份须在 1950 至 $year之间';
  }

  @override
  String get showroomMileageKm => '行驶里程（公里）';

  @override
  String get showroomTrimOptional => '配置版本（选填）';

  @override
  String get showroomColourOptional => '颜色（选填）';

  @override
  String showroomPhotosCount(int count, int max) {
    return '照片（$count/$max）';
  }

  @override
  String get showroomAddPhoto => '添加照片';

  @override
  String get showroomRemovePhoto => '移除照片';

  @override
  String get showroomPhotoType => '请选择 8 MB 以内的 JPEG、PNG 或 WebP 照片。';

  @override
  String get showroomPriceAndContact => '价格与联系方式';

  @override
  String showroomAskingOptional(String currency) {
    return '您的期望价（$currency，选填）';
  }

  @override
  String get showroomAskingHelp => '留空则由展厅出价。';

  @override
  String get showroomNotesOptional => '车辆其他情况（选填）';

  @override
  String showroomSendingPhotos(int index, int total) {
    return '正在上传第 $index/$total 张照片';
  }

  @override
  String get showroomSendOffer => '提交给展厅';

  @override
  String get showroomOfferSent => '已提交，展厅会带报价与您联系。';

  @override
  String get showroomSavedSignIn => '登录后收藏车辆';

  @override
  String get showroomSavedSignInMessage => '收藏的车辆会在所有设备上同步。';

  @override
  String get showroomNoSaved => '暂无收藏车辆';

  @override
  String get showroomNoSavedMessage => '点按车辆上的爱心，即可保存到这里。';

  @override
  String get showroomBrowseCars => '浏览车辆';

  @override
  String get noNotificationsMessageShowroom => '租车、试驾和报价的动态会显示在这里。';

  @override
  String get showroomNotFound => '未找到此内容，可能已被移除。';

  @override
  String get boutiquesTitle => '精品店';

  @override
  String get boutiquesLoading => '正在加载精品店';

  @override
  String get boutiquesEmptyTitle => '暂无精品店';

  @override
  String get boutiquesEmptyMessage => '本店的精品店会显示在这里。';

  @override
  String boutiqueProductCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count 件商品',
      zero: '暂无商品',
    );
    return '$_temp0';
  }

  @override
  String boutiqueFrom(String name) {
    return '来自$name';
  }

  @override
  String boutiqueOpen(String name) {
    return '打开$name';
  }

  @override
  String get boutiqueNoProductsTitle => '这里暂无商品';

  @override
  String get boutiqueNoProductsMessage => '该精品店尚未上架商品，请稍后再来。';

  @override
  String boutiqueSubtotal(String name, String amount) {
    return '$name: $amount';
  }

  @override
  String offerBuyGetFree(int buy, int get) {
    return '买 $buy 送 $get';
  }

  @override
  String offerBuyGetPercent(int buy, int get, int percent) {
    return '买 $buy 件，另 $get 件享 $percent% 折扣';
  }

  @override
  String offerSaving(String offer, String amount) {
    return '$offer：为您节省 $amount';
  }

  @override
  String get wheelTitle => '幸运转盘';

  @override
  String get wheelBannerText => '赢取下单可用的优惠码。';

  @override
  String get wheelBannerButton => '抽奖';

  @override
  String get wheelRuleOnce => '限抽一次。每个奖项都是一张单次订单优惠码。';

  @override
  String get wheelRuleDay => '每天可抽一次。每个奖项都是一张单次订单优惠码。';

  @override
  String get wheelRuleWeek => '每周可抽一次。每个奖项都是一张单次订单优惠码。';

  @override
  String get wheelSpin => '抽奖';

  @override
  String get wheelSignIn => '登录后抽奖';

  @override
  String wheelNextSpin(String when) {
    return '下次抽奖：$when';
  }

  @override
  String get wheelNoMoreSpins => '您已经抽过了。';

  @override
  String wheelWon(String label) {
    return '您抽中了：$label';
  }

  @override
  String get wheelNoPrizeTitle => '这次没中奖';

  @override
  String get wheelNoPrizeMessage => '感谢参与。';

  @override
  String wheelPercentOff(int percent) {
    return '订单减 $percent%';
  }

  @override
  String wheelAmountOff(String amount) {
    return '订单立减 $amount';
  }

  @override
  String wheelMinOrder(String amount) {
    return '订单满 $amount 可用';
  }

  @override
  String get wheelYourCode => '您的验证码';

  @override
  String wheelCodeUntil(String date) {
    return '限单次订单使用，$date前有效';
  }

  @override
  String get wheelCodeExpired => '此优惠码已过期。';

  @override
  String get wheelCopy => '复制';

  @override
  String get wheelCopied => '代码已复制';

  @override
  String get wheelUseInCart => '去购物车使用';

  @override
  String get wheelClosedTitle => '转盘休息中';

  @override
  String get wheelClosedMessage => '目前没有可抽的转盘，请稍后再来。';

  @override
  String get wheelLastPrize => '您最近的奖品';

  @override
  String wheelSemantics(String labels) {
    return '幸运转盘：$labels';
  }

  @override
  String get groupBuyTitle => '拼团购买';

  @override
  String groupPricePill(String price) {
    return '拼团价 $price';
  }

  @override
  String groupUsualPrice(String price) {
    return '原价 $price';
  }

  @override
  String groupJoinedOf(int members, int size) {
    return '$members/$size 人已参团';
  }

  @override
  String groupPlacesLeft(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '还差 $count 人',
    );
    return '$_temp0';
  }

  @override
  String groupEndsIn(String time) {
    return '$time后结束';
  }

  @override
  String groupStartHint(int size) {
    return '发起拼团。满 $size 人后，每人都享此价。';
  }

  @override
  String get groupHowItWorks => '参团免费。成团后您将获得一个此价格的订单，需在 24 小时内支付。若未按时成团，不会扣款。';

  @override
  String get groupJoin => '参团';

  @override
  String get groupSignInToJoin => '登录后参团';

  @override
  String groupYouAreIn(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '您已参团，商品 $count 件',
    );
    return '$_temp0';
  }

  @override
  String get groupLeave => '退出拼团';

  @override
  String get groupJoinedMessage => '参团成功！成团后我们会通知您。';

  @override
  String get groupLeftMessage => '您已退出拼团。';

  @override
  String get groupCompleteMessage => '拼团成功！请在 24 小时内支付订单。';

  @override
  String get groupInvite => '邀请好友';

  @override
  String get myGroups => '我的拼团';

  @override
  String get myGroupsEmptyTitle => '暂无小组';

  @override
  String get myGroupsEmptyMessage => '参与带拼团价商品的拼团后，会显示在这里。';

  @override
  String get groupStatusOpen => '进行中';

  @override
  String get groupStatusComplete => '已成团';

  @override
  String get groupStatusFailed => '未成团';

  @override
  String groupPay(String amount) {
    return '支付 $amount';
  }

  @override
  String groupPayBy(String when) {
    return '请在 $when前支付';
  }

  @override
  String groupPaid(String number) {
    return '已支付 · 订单号 $number';
  }

  @override
  String groupAwaitingPayment(String number) {
    return '订单号 $number：等待店铺确认您的付款。';
  }

  @override
  String get groupPayEnded => '支付时限已过。';

  @override
  String get groupOrderCancelled => '24 小时内未支付，订单已取消。';

  @override
  String get groupSoldOut => '生成订单前商品已售罄，未向您扣款。';

  @override
  String get groupUnavailable => '商品已下架，未生成订单，未向您扣款。';

  @override
  String get groupFailedNote => '未按时凑够人数，未向您扣款。';

  @override
  String get groupPaidMessage => '支付成功，感谢您！';

  @override
  String get groupNotPaidMessage => '尚未支付，可在“我的拼团”中付款。';

  @override
  String groupProgressSemantics(int members, int size) {
    return '拼团：$members/$size 人已参团';
  }

  @override
  String get groupPlaceHint => '成团后，您的订单会显示在这里。';

  @override
  String get shopLiveTitle => '直播购物';

  @override
  String get shopLiveNowBadge => '正在直播';

  @override
  String get shopLiveBannerText => '边看边买，商品现场展示。';

  @override
  String get shopLiveBannerWatch => '观看';

  @override
  String shopLiveBannerNext(String when) {
    return '下场直播：$when';
  }

  @override
  String get shopLiveBannerDetails => '详情';

  @override
  String get shopLiveStartsIn => '距开播';

  @override
  String shopLiveStartsAt(String when) {
    return '$when开播';
  }

  @override
  String get shopLiveStartingSoon => '即将开播';

  @override
  String get shopLiveUnitDays => '天';

  @override
  String get shopLiveUnitHours => '小时';

  @override
  String get shopLiveUnitMinutes => '分钟';

  @override
  String get shopLiveUnitSeconds => '秒';

  @override
  String get shopLiveRemindMe => '提醒我';

  @override
  String get shopLiveRemindSignIn => '登录后设置提醒';

  @override
  String get shopLiveReminded => '届时会提醒您';

  @override
  String get shopLiveRemindedHint => '开播时您会收到通知。';

  @override
  String get shopLiveRemindOff => '取消提醒';

  @override
  String get shopLiveNowShowing => '正在展示';

  @override
  String get shopLiveProducts => '本场直播商品';

  @override
  String get shopLiveEndedTitle => '本场直播已结束';

  @override
  String get shopLiveEndedMessage => '直播中的商品仍可购买。';

  @override
  String get shopLiveCancelledTitle => '本场直播已取消';

  @override
  String get shopLiveCancelledMessage => '直播不会举行，商品仍可购买。';

  @override
  String shopLiveOpenOn(String platform) {
    return '在$platform上打开';
  }

  @override
  String shopLiveVideoSemantics(String title) {
    return '直播视频：$title';
  }

  @override
  String get shopLiveMissingTitle => '该直播无法观看';

  @override
  String get shopLiveMissingMessage => '可能已被移除。不如去店里逛逛。';

  @override
  String get roadTabNow => '进行中';

  @override
  String get roadTabJobs => '任务';

  @override
  String get roadTabDays => '我的日程';

  @override
  String get roadHeadingTo => '您正前往';

  @override
  String get roadPickUpFrom => '取件地点';

  @override
  String get roadCollectCash => '应收现金';

  @override
  String get roadNothingToCollect => '无需收款';

  @override
  String get roadNewJobs => '新任务';

  @override
  String get roadCashToday => '今日现金';

  @override
  String get roadDeliveredToday => '今日已送达';

  @override
  String get roadCashCollected => '已收现金';

  @override
  String get roadDeliveries => '配送单';

  @override
  String get roadDistance => '距离';

  @override
  String get roadKm => '公里';

  @override
  String get roadGoOnDuty => '上线接单';

  @override
  String get roadOffTitle => '您已下线';

  @override
  String get roadOffMessage => '重新上线前不会派给您新任务。';

  @override
  String get roadFreeTitle => '一路畅通';

  @override
  String get roadFreeMessage => '您当前没有任务。新任务会显示在这里并通知您。';

  @override
  String get roadMine => '在您手上';

  @override
  String get roadAssignedByCompany => '任务由公司派发，派发后立即显示在这里。';

  @override
  String get roadNoneWaiting => '目前没有等待快递员的任务。';

  @override
  String get roadGoOnToSee => '上线后即可查看待接任务。';

  @override
  String get roadTake => '接单';

  @override
  String get roadSlidePickedUp => '取件后滑动确认';

  @override
  String get roadSlideOnTheWay => '出发时滑动确认';

  @override
  String get roadSlideDelivered => '送达后滑动确认';

  @override
  String get roadCall => '电话';

  @override
  String get roadDetails => '任务详情';

  @override
  String get roadStages => '目前进展';

  @override
  String get roadDone => '已完成任务';

  @override
  String get roadNoneDone => '近 30 天已完成的任务会显示在这里。';

  @override
  String get roadPeriodToday => '今天';

  @override
  String get roadPeriodWeek => '7 天';

  @override
  String get roadPeriodMonth => '30 天';

  @override
  String get roadCashNote => '顾客付给您的现金，属于公司款项，并非您的工资。';

  @override
  String get roadDeliveredTitle => '已送达';

  @override
  String roadDeliveredCash(String amount) {
    return '本单您手上持有公司现金 $amount。';
  }

  @override
  String get roadNext => '继续';

  @override
  String roadContactCompany(String company) {
    return '联系$company';
  }

  @override
  String roadMoreJobs(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '您手上还有 $count 个任务',
    );
    return '$_temp0';
  }

  @override
  String roadSince(String time) {
    return '自 $time起';
  }

  @override
  String get roadMarkDelivered => '现在标记为已送达吗？';

  @override
  String get roadMarkDeliveredMessage => '顾客将收到包裹已送达的通知。';

  @override
  String get roadRecenter => '查看完整路线';

  @override
  String get roadSignInTitle => '为合作公司配送';

  @override
  String get roadPay => '您的报酬';

  @override
  String get roadEarned => '您的收入';

  @override
  String get roadEarnedToday => '今日收入';

  @override
  String get roadPayNote => '您的报酬按公司费率计算，由公司支付给您。现金属于公司。';

  @override
  String giftSentenceName(String name) {
    return '送给$name的花';
  }

  @override
  String giftSentenceOccasion(String words) {
    return '想说$words';
  }

  @override
  String giftSentenceCity(String city) {
    return '送到$city';
  }

  @override
  String giftSentenceWhen(String when) {
    return '$when送达';
  }

  @override
  String get giftSentenceNameHint => '名字';

  @override
  String get giftSentenceOccasionHint => '一句心里话';

  @override
  String get giftSentenceCityHint => '城市';

  @override
  String get giftSentenceWhenHint => '所选日期';

  @override
  String get giftSentenceNameTitle => '花送给谁？';

  @override
  String get giftSentenceOccasionTitle => '您想说什么？';

  @override
  String get giftSentenceCityTitle => '送到哪里？';

  @override
  String get giftSentenceWhenTitle => '什么时候送达？';

  @override
  String get giftSentenceShow => '查看花束';

  @override
  String get giftSentenceKept => '您的回答会自动填入订单。';

  @override
  String get giftPhraseLove => '我爱你';

  @override
  String get giftPhraseBirthday => '生日快乐';

  @override
  String get giftPhraseAnniversary => '周年快乐';

  @override
  String get giftPhraseCongratulations => '恭喜你';

  @override
  String get giftPhraseBaby => '欢迎小宝贝';

  @override
  String get giftPhraseGetWell => '早日康复';

  @override
  String get giftPhraseThanks => '谢谢你';

  @override
  String get giftPhraseSorry => '对不起';

  @override
  String get giftPhraseSympathy => '我与你同在';

  @override
  String get giftPhraseEid => '开斋节快乐';

  @override
  String get giftPhraseMothers => '母亲节快乐';

  @override
  String giftCardWrites(String name) {
    return '给$name的卡片';
  }

  @override
  String get giftCardSomeone => '你爱的人';

  @override
  String get giftCardUse => '使用这张卡片';

  @override
  String get giftCardAnother => '换一句';

  @override
  String get giftCardKept => '已为您的订单保存';

  @override
  String get showcaseTurnHint => '转动花朵：每片花瓣都是一束花';

  @override
  String get flowerRed => '红色';

  @override
  String get flowerPink => '粉色';

  @override
  String get flowerOrange => '橙色';

  @override
  String get flowerYellow => '黄色';

  @override
  String get flowerWhite => '白色';

  @override
  String get flowerPurple => '紫色';

  @override
  String get flowerBlue => '蓝色';

  @override
  String giftClock(int hours, int minutes) {
    return '$hours 小时 $minutes 分钟内下单，今日送达';
  }

  @override
  String flowerStems(int count) {
    return '$count 枝';
  }

  @override
  String flowerEach(String price) {
    return '每枝 $price';
  }

  @override
  String get flowerShopTitle => '全部花束';

  @override
  String get flowerViewCards => '卡片';

  @override
  String get flowerViewIndex => '索引';

  @override
  String get realtyTabHome => '探索';

  @override
  String get realtyTabMine => '我的家';

  @override
  String get realtyProjects => '项目';

  @override
  String get realtyProperties => '房源';

  @override
  String realtyFrom(String price) {
    return '$price起';
  }

  @override
  String get realtyAskPrice => '价格请咨询';

  @override
  String get realtyForSale => '出售';

  @override
  String get realtyForRent => '出租';

  @override
  String get realtyReadyNow => '现房';

  @override
  String realtyHandover(String date) {
    return '$date交付';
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
    return '$floor层';
  }

  @override
  String get realtyGround => '底层';

  @override
  String realtyUnit(String code) {
    return '$code号房';
  }

  @override
  String get realtyAvailable => '可售';

  @override
  String get realtyReserved => '已预订';

  @override
  String get realtySold => '已售';

  @override
  String get realtySeeProject => '查看项目';

  @override
  String get realtyPickFloor => '点击楼层查看房源';

  @override
  String get realtyModels => '户型';

  @override
  String get realtyFeatures => '特色';

  @override
  String get realtyAbout => '介绍';

  @override
  String get realtyLocation => '位置';

  @override
  String get realtyOpenMap => '打开地图';

  @override
  String get realtyFloorPlan => '平面图';

  @override
  String get realtyTour => '走进室内';

  @override
  String get realtyTourHint => '拖动环顾四周';

  @override
  String get realtyVideo => '观看视频';

  @override
  String get realtyInstalments => '分期计算';

  @override
  String get realtyDown => '首付';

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
  String get realtyEvery1 => '每月';

  @override
  String get realtyEvery3 => '每3个月';

  @override
  String get realtyEvery6 => '每6个月';

  @override
  String get realtyEvery12 => '每年';

  @override
  String get realtyPlanNote => '首付与分期之和等于总价。';

  @override
  String get realtyBookVisit => '预约看房';

  @override
  String get realtyAsk => '提问';

  @override
  String get realtyAskHint => '您想了解什么?';

  @override
  String get realtySend => '发送';

  @override
  String get realtyAsked => '已发送,我们会联系您。';

  @override
  String get realtyChooseDay => '选择日期';

  @override
  String get realtyChooseTime => '选择时间';

  @override
  String get realtyNote => '还有要补充的吗?(选填)';

  @override
  String get realtyVisitBooked => '看房已预约';

  @override
  String get realtyVisitBookedText => '我们会尽快确认。';

  @override
  String get realtyNoSlots => '暂无可预约时间,请联系我们。';

  @override
  String get realtyCall => '致电';

  @override
  String get realtySearchHint => '项目、区域或房号';

  @override
  String get realtyAny => '全部';

  @override
  String get realtyBudget => '预算';

  @override
  String realtyUpTo(String price) {
    return '$price以内';
  }

  @override
  String get realtyKind => '类型';

  @override
  String get realtyBedroomsLabel => '卧室';

  @override
  String get realtyBathroomsLabel => '浴室';

  @override
  String get realtyAreaLabel => '面积';

  @override
  String get realtyPriceLabel => '价格';

  @override
  String get realtyFloorLabel => '楼层';

  @override
  String realtyAtLeast(int count) {
    return '$count+';
  }

  @override
  String realtyShowHomes(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '查看$count套房源',
      zero: '暂无房源',
    );
    return '$_temp0';
  }

  @override
  String realtyAvailableCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count套可选',
      zero: '已售罄',
    );
    return '$_temp0';
  }

  @override
  String realtyBedrooms(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count卧',
    );
    return '$_temp0';
  }

  @override
  String get realtyClear => '清除';

  @override
  String get realtyFilters => '筛选';

  @override
  String get realtySortArea => '面积从大到小';

  @override
  String get realtyNothing => '没有匹配结果';

  @override
  String get realtyNothingText => '调整搜索条件或咨询我们。';

  @override
  String get realtySavedEmpty => '还没有收藏';

  @override
  String get realtySavedEmptyText => '点按爱心即可收藏并比较。';

  @override
  String get realtyCompare => '比较';

  @override
  String get realtyCompareText => '选择两到三套进行比较。';

  @override
  String get realtySave => '收藏';

  @override
  String get realtyUnsave => '取消收藏';

  @override
  String get realtyVisits => '我的看房';

  @override
  String get realtyVisitRequested => '等待确认';

  @override
  String get realtyVisitConfirmed => '已确认';

  @override
  String get realtyVisitDone => '已看房';

  @override
  String get realtyVisitMissed => '未到访';

  @override
  String get realtyVisitCancelled => '已取消';

  @override
  String get realtyCancelVisit => '取消看房';

  @override
  String get realtyCancelVisitSure => '取消此次看房?';

  @override
  String realtyContract(String number) {
    return '合同 $number';
  }

  @override
  String get realtyContractRead => '阅读并同意';

  @override
  String get realtyPaid => '已付';

  @override
  String get realtyLeft => '剩余';

  @override
  String realtyNextPayment(String amount, String date) {
    return '下次付款:$amount,$date';
  }

  @override
  String get realtyLate => '已逾期';

  @override
  String get realtyPayments => '付款计划';

  @override
  String realtyInstalmentN(String n) {
    return '第$n期';
  }

  @override
  String get realtyTerms => '条款';

  @override
  String get realtyAgree => '我已阅读合同并同意。';

  @override
  String get realtyFullName => '您的全名';

  @override
  String get realtySign => '同意并签署';

  @override
  String realtySigned(String date, String name) {
    return '$name签署于$date';
  }

  @override
  String get realtySignedDone => '已签署,恭喜您的新家!';

  @override
  String get realtyMineEmpty => '您的看房与合同会显示在这里';

  @override
  String get realtySignInText => '登录后可查看看房、合同与付款。';

  @override
  String get realtyNoProjects => '首批项目即将上线';

  @override
  String get realtyOffice => '联系我们';

  @override
  String get hsTabHome => '服务';

  @override
  String get hsTabOrders => '我的请求';

  @override
  String get hsTabWork => '我的工作';

  @override
  String get hsYourAddress => '您的地址';

  @override
  String get hsSetAddress => '设置地址';

  @override
  String get hsChangeAddress => '更改地址';

  @override
  String hsNearestJob(String job) {
    return '最近的$job';
  }

  @override
  String get hsNearYou => '离您最近';

  @override
  String get hsTopRated => '评分最高';

  @override
  String get hsNew => '新加入';

  @override
  String hsMeters(String m) {
    return '$m 米';
  }

  @override
  String get hsAway => '距离';

  @override
  String get hsNotServed => '该地址暂不在服务范围内。';

  @override
  String get hsNobodyNear => '目前该地址附近没有空闲人员。';

  @override
  String get hsConfirmAddress => '确认地址';

  @override
  String get hsMoveMap => '将地图移到您家门口';

  @override
  String get hsSearchStreet => '搜索街道';

  @override
  String get hsNoStreet => '没有找到该地点';

  @override
  String get hsDoor => '楼层、房号或地标';

  @override
  String get hsWhatProblem => '出了什么问题？';

  @override
  String get hsWhichService => '您需要什么？';

  @override
  String get hsOtherProblem => '其他问题';

  @override
  String get hsDescribe => '用几句话描述';

  @override
  String get hsSend => '发送请求';

  @override
  String get hsAddPhoto => '添加照片';

  @override
  String get hsCamera => '拍照';

  @override
  String get hsGallery => '从相册选择';

  @override
  String get hsNow => '现在';

  @override
  String get hsWhen => '什么时候？';

  @override
  String get hsDayOver => '今天已没有时段，请选择其他日期。';

  @override
  String hsFirstTo(String name) {
    return '将首先发送给$name';
  }

  @override
  String get hsCash => '现金';

  @override
  String get hsCard => '刷卡';

  @override
  String hsAskFor(String name) {
    return '请$name上门';
  }

  @override
  String get hsWorks => '以往作品照片';

  @override
  String hsRatings(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count 条评价',
      zero: '暂无评价',
    );
    return '$_temp0';
  }

  @override
  String hsJobs(int count) {
    return '次服务';
  }

  @override
  String hsPrices(int count) {
    return '个报价';
  }

  @override
  String get hsAsking => '已询问离您最近的人员，报价会显示在这里。';

  @override
  String hsUntil(String time) {
    return '报价截止到 $time';
  }

  @override
  String get hsTagNearest => '离您最近';

  @override
  String get hsTagCheapest => '价格最低';

  @override
  String get hsTagRated => '评分最高';

  @override
  String hsChoosePrice(String price) {
    return '选择 $price';
  }

  @override
  String get hsArrival => '到达需';

  @override
  String get hsWarranty => '保修';

  @override
  String get hsPaying => '完工后付款';

  @override
  String hsDays(int count) {
    return '$count 天';
  }

  @override
  String hsMinutes(int count) {
    return '分钟';
  }

  @override
  String get hsCancelRequest => '取消请求';

  @override
  String get hsCancelSure => '取消此请求？';

  @override
  String get hsWaitingPrices => '等待报价';

  @override
  String hsChosen(String name) {
    return '$name正在准备出发';
  }

  @override
  String hsOnTheWay(String name) {
    return '$name正在路上';
  }

  @override
  String hsArrived(String name) {
    return '$name已到门口';
  }

  @override
  String hsWorking(String name) {
    return '$name正在作业';
  }

  @override
  String get hsDone => '已完成';

  @override
  String get hsCancelled => '已取消';

  @override
  String get hsExpired => '没有人及时回复';

  @override
  String get hsAskAgain => '再次请求';

  @override
  String get hsMessage => '发消息';

  @override
  String get hsMessages => '消息';

  @override
  String get hsMessagesEmpty => '写下有用的信息：入口、停车位、楼层。';

  @override
  String get hsMessagesClosed => '工作已结束，对话已关闭。';

  @override
  String get hsWrite => '输入消息';

  @override
  String hsHowWas(String name) {
    return '$name的服务怎么样？';
  }

  @override
  String get hsRateHint => '还有要补充的吗？（可选）';

  @override
  String get hsSendRating => '提交评价';

  @override
  String get hsThanks => '谢谢';

  @override
  String hsPayNow(String price) {
    return '支付 $price';
  }

  @override
  String get hsPaid => '已支付';

  @override
  String get hsNotPaid => '尚未支付';

  @override
  String hsWarrantyUntil(String date) {
    return '保修至 $date';
  }

  @override
  String get hsWarrantyOver => '保修已过期';

  @override
  String get hsWarrantyJob => '保修期内免费';

  @override
  String get hsRepairAgain => '免费返修';

  @override
  String get hsRepairHint => '又出现了什么问题？';

  @override
  String get hsComplain => '提交投诉';

  @override
  String get hsComplainHint => '告诉公司发生了什么';

  @override
  String get hsComplaintSent => '公司已收到您的投诉';

  @override
  String get hsComplaintOpen => '正在处理您的投诉';

  @override
  String get hsComplaintReply => '公司的回复';

  @override
  String get hsCallCompany => '致电公司';

  @override
  String get hsOrdersEmpty => '您的请求及其保修会显示在这里。';

  @override
  String get hsWorkWithUs => '加入我们';

  @override
  String get hsJoinTitle => '获取附近的工作';

  @override
  String get hsJoinText => '附近的人提出需求，您发送报价，并自行决定服务范围。';

  @override
  String get hsJoin => '申请加入';

  @override
  String get hsJoinAgain => '重新申请';

  @override
  String get hsJoinClosed => '目前不招收新人';

  @override
  String get hsJoinClosedText => '如果您已在本公司工作，请致电公司。';

  @override
  String get hsWaiting => '正在审核您的资料';

  @override
  String get hsWaitingText => '可以开始时会通知您。';

  @override
  String get hsRefused => '您的申请未通过';

  @override
  String get hsRefusedText => '您可以修改资料后重新申请。';

  @override
  String get hsPaused => '您的账户已暂停';

  @override
  String get hsPausedText => '公司已暂停您的账户，请致电了解原因。';

  @override
  String get hsOnline => '正在接单';

  @override
  String get hsOffline => '已停止接单';

  @override
  String get hsNoneNear => '附近暂无请求';

  @override
  String get hsNoneNearText => '有新请求时会通知您。';

  @override
  String get hsYouAreOff => '您已停止接单';

  @override
  String get hsYouAreOffText => '在上方开启后，附近的请求会显示在这里。';

  @override
  String get hsWorkArea => '您的工作区域';

  @override
  String get hsMoveMapWork => '将地图移到您的出发地点';

  @override
  String get hsChooseOnMap => '在地图上选择';

  @override
  String get hsOnMap => '地图上的位置';

  @override
  String get hsMyPage => '您的主页';

  @override
  String get hsAskedForYou => '指定请您上门';

  @override
  String get hsSendPrice => '发送报价';

  @override
  String get hsChangePrice => '修改报价';

  @override
  String get hsYourPrice => '您的报价';

  @override
  String hsYourPriceIs(String price) {
    return '您的报价：$price';
  }

  @override
  String get hsPriceSent => '客户已收到您的报价';

  @override
  String get hsOfferNote => '给客户留言（可选）';

  @override
  String get hsNone => '无';

  @override
  String get hsPass => '不接';

  @override
  String get hsWithdraw => '撤回报价';

  @override
  String get hsGo => '我出发了';

  @override
  String get hsIAmThere => '我到了';

  @override
  String get hsStart => '开始工作';

  @override
  String get hsStepDone => '工作完成';

  @override
  String get hsFinishSure => '工作完成了吗？';

  @override
  String hsCollect(String price) {
    return '收取现金 $price';
  }

  @override
  String get hsCollected => '已收款，工作完成';

  @override
  String get hsGiveBack => '我无法完成这项工作';

  @override
  String get hsGiveBackSure => '放弃这项工作？客户会收到通知。';

  @override
  String get hsDirections => '导航';

  @override
  String get hsStepNew => '新工作';

  @override
  String get hsStepWay => '途中';

  @override
  String get hsStepThere => '已到达';

  @override
  String get hsStepWorking => '进行中';

  @override
  String get hsYours => '本次工作您的收入';

  @override
  String get hsNotRated => '客户尚未评价';

  @override
  String get hsYourPhoto => '您的照片';

  @override
  String get hsYourName => '您的姓名';

  @override
  String get hsWhatYouDo => '您提供哪些服务？';

  @override
  String get hsPapers => '您的证件';

  @override
  String get hsPapersText => '仅公司可见，用于核实您的身份。';

  @override
  String get hsAboutYou => '关于您';

  @override
  String get hsAboutYouHint => '从业年限和擅长的工作（可选）';

  @override
  String get hsSendApplication => '提交申请';

  @override
  String get hsYourWorks => '您的作品照片';

  @override
  String get hsSaid => '客户评价';

  @override
  String get hsJobsTitle => '我的工作';

  @override
  String get hsNoJobs => '暂无安排。客户交给您的工作会显示在这里。';

  @override
  String get hsPastJobs => '以往';

  @override
  String get hsEarnings => '收入';

  @override
  String get hsOwedToYou => '公司应付给您';

  @override
  String get hsOwedText => '刷卡支付的工作中您的部分。';

  @override
  String get hsYouOwe => '您应付给公司';

  @override
  String get hsYouOweText => '您收取的现金中公司的部分。';

  @override
  String get hsToday => '今天';

  @override
  String get hsWeek => '7 天';

  @override
  String get hsMonth => '30 天';

  @override
  String get hsRowJob => '刷卡支付的工作';

  @override
  String get hsRowShare => '现金工作的公司分成';

  @override
  String get hsRowPaid => '已付给您';

  @override
  String get hsRowGiven => '您已付给公司';

  @override
  String get hsRowOther => '公司调整';
}
