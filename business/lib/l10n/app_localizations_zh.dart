// ignore: unused_import
import 'package:intl/intl.dart' as intl;

import 'app_localizations.dart';

// ignore_for_file: type=lint

/// The translations for Chinese (`zh`).
class AppLocalizationsZh extends AppLocalizations {
  AppLocalizationsZh([String locale = 'zh']) : super(locale);

  @override
  String get appTitle => 'Yallapp Business';

  @override
  String get signInTitle => '登录';

  @override
  String get signInText => '请使用您 Yallapp 后台的邮箱和密码。';

  @override
  String get email => '邮箱';

  @override
  String get emailInvalid => '请输入您的邮箱地址。';

  @override
  String get password => '密码';

  @override
  String get passwordEmpty => '请输入您的密码。';

  @override
  String get showPassword => '显示密码';

  @override
  String get hidePassword => '隐藏密码';

  @override
  String get forgotPassword => '忘记密码？';

  @override
  String get signIn => '登录';

  @override
  String get signingIn => '正在登录';

  @override
  String get invalidCredentials => '邮箱或密码错误。';

  @override
  String get useWebsiteButton => '打开 yallapp.com.tr';

  @override
  String get signedOutNotice => '您已退出登录。请重新登录以继续。';

  @override
  String get newToYallapp => '第一次使用 Yallapp？请到网站创建您的应用。';

  @override
  String get openWebsite => '前往 yallapp.com.tr';

  @override
  String get language => '语言';

  @override
  String get lockTitle => 'Yallapp Business 已锁定';

  @override
  String get lockText => '使用指纹、面容或手机锁屏解锁。';

  @override
  String get lockFailed => '操作未成功。请重试，或退出登录后使用密码。';

  @override
  String get unlock => '解锁';

  @override
  String get unlockReason => '解锁 Yallapp Business';

  @override
  String get signOutUsePassword => '退出登录并使用密码';

  @override
  String get accountPendingTitle => '您的账户正在等待激活';

  @override
  String get accountPendingText => '激活后我们会立即通知您。您可以在 yallapp.com.tr 查看进度。';

  @override
  String get accountSuspendedTitle => '您的账户已停用';

  @override
  String get accountSuspendedText => '请联系我们了解原因和恢复方法。';

  @override
  String get noAppTitle => '还没有应用';

  @override
  String get noAppText => '在 yallapp.com.tr 创建您的第一个应用。创建后会立即显示在这里。';

  @override
  String get openDashboard => '打开管理后台';

  @override
  String get chooseApp => '选择应用';

  @override
  String get yourApps => '您的应用';

  @override
  String get currentApp => '当前应用';

  @override
  String get switchApp => '切换';

  @override
  String get stateActive => '已启用';

  @override
  String get statePending => '等待激活';

  @override
  String get stateExpired => '套餐已到期';

  @override
  String get stateSuspended => '已停用';

  @override
  String get today => '今天';

  @override
  String get orders => '订单';

  @override
  String get order => '订单';

  @override
  String get appointments => '预约';

  @override
  String get events => '活动';

  @override
  String get donations => '捐款';

  @override
  String get catalog => '商品目录';

  @override
  String get menu => '菜单';

  @override
  String get products => '商品';

  @override
  String get courses => '课程';

  @override
  String get articles => '文章';

  @override
  String get listings => '房源车源';

  @override
  String get inbox => '收件箱';

  @override
  String get stats => '统计';

  @override
  String get more => '增加';

  @override
  String get media => '媒体';

  @override
  String get appUsers => '应用用户';

  @override
  String get loading => '加载中';

  @override
  String get tryAgain => '重试';

  @override
  String get offlineTitle => '您已离线';

  @override
  String get errorTitle => '出了点问题';

  @override
  String get errorOffline => '请检查网络后重试。';

  @override
  String get errorTimeout => 'Yallapp 响应时间过长，请稍后再试。';

  @override
  String get errorNotAvailable => '此应用没有该功能。';

  @override
  String get errorNotFound => '找不到此内容，可能已被删除。';

  @override
  String get errorRateLimited => '操作过于频繁，请稍候再试。';

  @override
  String get errorAccount => '您的账户目前未启用。';

  @override
  String get errorGeneric => '出了点问题，请重试。';

  @override
  String get loadMore => '加载更多';

  @override
  String get cancel => '取消';

  @override
  String get save => '保存';

  @override
  String get saved => '已保存';

  @override
  String get delete => '删除';

  @override
  String get refresh => '刷新';

  @override
  String get open => '打开';

  @override
  String get send => '发送';

  @override
  String get moreActions => '更多操作';

  @override
  String get linkFailed => '无法打开此链接。';

  @override
  String get justNow => '刚刚';

  @override
  String get now => '现在';

  @override
  String get needsYouNow => '待您处理';

  @override
  String get allCaughtUp => '全部处理完毕，暂无待办。';

  @override
  String get quickActions => '快捷操作';

  @override
  String get actionNotify => '发通知';

  @override
  String get actionScan => '扫码';

  @override
  String get actionUpload => '上传';

  @override
  String get actionPreview => '预览';

  @override
  String get salesToday => '今日销售额';

  @override
  String get ordersToday => '今日订单';

  @override
  String get appointmentsToday => '今日预约';

  @override
  String get ticketsToday => '今日售票';

  @override
  String get checkInsToday => '今日检票';

  @override
  String get donationsToday => '今日捐款';

  @override
  String get newUsers => '新用户';

  @override
  String get appOpens => '应用打开次数';

  @override
  String get bell => 'Yallapp 动态';

  @override
  String get planEndedTitle => '此应用的套餐已到期';

  @override
  String get planEndedText => '在 yallapp.com.tr 续订套餐前，应用将暂停。您仍可在此查看和编辑所有内容。';

  @override
  String get seePlan => '查看套餐';

  @override
  String get updatesTitle => 'Yallapp 动态';

  @override
  String get markAllRead => '全部标为已读';

  @override
  String get noUpdates => '暂无来自 Yallapp 的消息';

  @override
  String get noUpdatesText => '我们团队的动态、公告、维护通知和优惠，以及您账户的相关消息会显示在这里。';

  @override
  String get kindUpdate => '更新';

  @override
  String get kindAnnouncement => '公告';

  @override
  String get kindMaintenance => '维护';

  @override
  String get kindOffer => '优惠';

  @override
  String get kindAccount => '您的账户';

  @override
  String get newLabel => '新入驻';

  @override
  String get ended => '已结束';

  @override
  String get learnMore => '了解更多';

  @override
  String get kitchenMode => '厨房模式';

  @override
  String get kitchenEmpty => '厨房暂无订单';

  @override
  String get kitchenEmptyText => '此页面打开时，新订单会在这里出现并发出提示音。';

  @override
  String get soundOn => '新订单提示音已开启';

  @override
  String get soundOff => '新订单提示音已关闭';

  @override
  String get tabInProgress => '进行中';

  @override
  String get statusProcessing => '进行中';

  @override
  String get statusCompleted => '已完成';

  @override
  String get statusCancelled => '已取消';

  @override
  String get statusRefunded => '已退款';

  @override
  String get stepNew => '新订单';

  @override
  String get stepPreparing => '制作中';

  @override
  String get stepReady => '已备好';

  @override
  String get outForDelivery => '配送中';

  @override
  String get accept => '接单';

  @override
  String get decline => '拒绝';

  @override
  String get startPreparing => '开始制作';

  @override
  String get markReady => '已备好';

  @override
  String get markCompleted => '标记为完成';

  @override
  String get pickedUp => '已取车';

  @override
  String get delivered => '已送达';

  @override
  String get cancelOrder => '取消订单';

  @override
  String cancelOrderTitle(String number) {
    return '要取消订单 $number 吗？';
  }

  @override
  String get cancelOrderText => '系统会通知顾客，订单中的商品将退回库存。';

  @override
  String orderUpdated(String number, String status) {
    return '订单 $number：$status';
  }

  @override
  String get noOrdersInProgress => '暂无进行中的订单';

  @override
  String get noOrders => '这里还没有订单';

  @override
  String get delivery => '外送';

  @override
  String get pickup => '自取';

  @override
  String paidAt(String date) {
    return '$date 支付';
  }

  @override
  String get customer => '顾客';

  @override
  String get items => '商品';

  @override
  String get total => '合计';

  @override
  String get refunded => '已退款';

  @override
  String get refunds => '退款记录';

  @override
  String get refund => '退款';

  @override
  String refundLeft(String amount) {
    return '最多可退款 $amount。';
  }

  @override
  String get refundButton => '退款';

  @override
  String get refundRecord => '记录退款';

  @override
  String refundTitle(String number) {
    return '订单 $number 退款';
  }

  @override
  String refundAmount(String currency) {
    return '金额（$currency）';
  }

  @override
  String get refundReason => '原因';

  @override
  String get refundNote => '备注（选填）';

  @override
  String get refundHow => '退款方式';

  @override
  String get refundByProvider => '通过支付服务商';

  @override
  String get refundManual => '已在服务商后台退款';

  @override
  String get refundReference => '服务商参考号';

  @override
  String get refundTakeBack => '同时收回';

  @override
  String get notRefundable => '此订单无法在这里退款。';

  @override
  String get scopeToday => '今天';

  @override
  String get scopeUpcoming => '即将到来';

  @override
  String get scopePast => '历史记录';

  @override
  String get noAppointmentsToday => '今天没有预约';

  @override
  String get noUpcomingAppointments => '没有即将到来的预约';

  @override
  String get noPastAppointments => '没有历史预约';

  @override
  String get apptPending => '待确认';

  @override
  String get apptApproved => '已确认';

  @override
  String get apptRejected => '已拒绝';

  @override
  String get apptNoShow => '未到场';

  @override
  String get confirmAction => '确认';

  @override
  String get cancelAppointment => '取消';

  @override
  String get markDone => '完成';

  @override
  String get declineAppointmentTitle => '要拒绝此预约吗？';

  @override
  String get cancelAppointmentTitle => '要取消此预约吗？';

  @override
  String appointmentChangeText(String name) {
    return '$name的预约将变更，且无法撤销。';
  }

  @override
  String appointmentUpdated(String status) {
    return '预约：$status';
  }

  @override
  String get notes => '笔记';

  @override
  String get eventsOpen => '进行中';

  @override
  String get eventsAll => '全部';

  @override
  String get noEvents => '这里暂无活动';

  @override
  String get scanTickets => '扫描门票';

  @override
  String get scanForEvent => '为此活动检票';

  @override
  String ticketCounts(String used, String left, String capacity) {
    return '已入场 $used · 待入场 $left · 容量 $capacity';
  }

  @override
  String ticketsInLabel(int used, int issued) {
    return '$issued 张门票中已检 $used 张';
  }

  @override
  String get statusDraft => '草稿';

  @override
  String get flashOn => '打开手电筒';

  @override
  String get flashOff => '关闭手电筒';

  @override
  String get cameraLabel => '相机：对准门票二维码';

  @override
  String get cameraDenied => '无法使用相机。请在手机设置中允许 Yallapp Business 使用相机，或手动输入代码。';

  @override
  String get scanHint => '将门票二维码置于框内。';

  @override
  String get typeCode => '输入代码';

  @override
  String get typeCodeTitle => '按代码验票';

  @override
  String get ticketCode => '门票代码';

  @override
  String get checkTicket => '验证';

  @override
  String get letIn => '放行';

  @override
  String get alreadyUsed => '已使用';

  @override
  String get otherEvent => '其他活动的门票';

  @override
  String get ticketCancelled => '门票已取消';

  @override
  String get ticketNotPaid => '门票未支付';

  @override
  String get notATicket => '非本应用门票';

  @override
  String get ticketNotFound => '找不到门票';

  @override
  String usedAt(String date) {
    return '$date 已使用';
  }

  @override
  String get letInHere => '本机已放行';

  @override
  String get refusedHere => '已拒绝';

  @override
  String get inOfIssued => '入场 / 门票';

  @override
  String get noDonations => '暂无捐款';

  @override
  String get allCampaigns => '全部募捐项目';

  @override
  String get anonymous => '匿名';

  @override
  String ofGoal(String goal) {
    return '目标 $goal';
  }

  @override
  String get noProducts => '暂无商品';

  @override
  String get stockUnlimited => '不限库存';

  @override
  String get soldOut => '已售罄';

  @override
  String get hidden => '已隐藏';

  @override
  String priceIn(String currency) {
    return '价格（$currency）';
  }

  @override
  String salePriceIn(String currency) {
    return '促销价（$currency）';
  }

  @override
  String get salePriceHelp => '须低于原价。不打折请留空。';

  @override
  String get stock => '库存';

  @override
  String get stockHelp => '请输入 0 到 1,000,000 之间的整数。不限量请留空。';

  @override
  String get stockInvalid => '请输入整数。';

  @override
  String get availableNotSoldOut => '可下单（关闭：售罄）';

  @override
  String get showInApp => '在应用中显示';

  @override
  String availableToOrder(String name) {
    return '$name可以下单';
  }

  @override
  String shownInApp(String name) {
    return '$name已在应用中显示';
  }

  @override
  String get noCourses => '暂无课程';

  @override
  String get free => '免费';

  @override
  String publishedSwitch(String title) {
    return '$title已发布';
  }

  @override
  String get statusPublished => '已发布';

  @override
  String get statusScheduled => '定时发布';

  @override
  String get statusArchived => '已归档';

  @override
  String get featured => '精选';

  @override
  String get freePreview => '免费试看';

  @override
  String get freePreviewHelp => '任何人购买课程前都可观看此课时。';

  @override
  String lessonAdded(String title) {
    return '已添加“$title”';
  }

  @override
  String get addLesson => '添加课时';

  @override
  String get lessonTitle => '课时标题';

  @override
  String get lessonTitleRule => '请输入 2 至 120 个字符的课时标题。';

  @override
  String get lessonMinutes => '时长（分钟，选填）';

  @override
  String get lessonMinutesRule => '1 至 600 分钟，或留空。';

  @override
  String get lessonText => '文字内容（选填）';

  @override
  String get lessonNeedsContent => '请添加视频或文字。';

  @override
  String get video => '视频';

  @override
  String get noVideoChosen => '尚未选择视频。';

  @override
  String get removeVideo => '移除视频';

  @override
  String get chooseFromMedia => '从媒体库选择';

  @override
  String get recordOrUpload => '拍摄或上传';

  @override
  String get noVideos => '媒体库中还没有视频';

  @override
  String get noArticles => '暂无文章';

  @override
  String get noListings => '还没有发布信息';

  @override
  String get publish => '发布';

  @override
  String get unpublish => '取消发布';

  @override
  String get archive => '归档';

  @override
  String get feature => '设为精选';

  @override
  String get unfeature => '取消精选';

  @override
  String get manageOnWebsiteText => '续订、更换套餐和增加存储请在 yallapp.com.tr 操作。';

  @override
  String get upload => '上传';

  @override
  String get uploading => '上传中';

  @override
  String get storage => '存储容量';

  @override
  String storageUsed(String used, String limit) {
    return '已用 $used/$limit';
  }

  @override
  String storageUsedNoPlan(String used) {
    return '已用 $used';
  }

  @override
  String get storageFull =>
      '存储空间已满。需腾出空间后才能继续上传：请删除文件，或在 yallapp.com.tr 增加存储空间。';

  @override
  String get manageOnWebsite => '在 yallapp.com.tr 管理';

  @override
  String get allFiles => '全部';

  @override
  String get videos => '视频';

  @override
  String get pictures => '图片';

  @override
  String get pdfs => 'PDF';

  @override
  String get noMedia => '这里还没有文件。';

  @override
  String get takePhoto => '拍照';

  @override
  String get recordVideo => '录像';

  @override
  String get chooseFromGallery => '从相册选择';

  @override
  String get fileTypeNotAllowed =>
      '媒体库支持视频（MP4、MOV、WebM）、图片（JPG、PNG、WebP、GIF）和 PDF。';

  @override
  String uploaded(String name) {
    return '$name已在媒体库中';
  }

  @override
  String uploadingFile(String name) {
    return '正在上传 $name';
  }

  @override
  String get uploadPaused => '已暂停';

  @override
  String get uploadFailed => '上传已中断。';

  @override
  String get pause => '暂停';

  @override
  String get resume => '继续';

  @override
  String get cancelUpload => '取消上传';

  @override
  String get unfinishedUpload => '上传未完成';

  @override
  String get fileMissing => '此手机上已没有该文件，请重新上传。';

  @override
  String deleteFileTitle(String name) {
    return '要删除 $name 吗？';
  }

  @override
  String get deleteFileText => '占用空间将释放。使用该文件的课时和页面将失去它。';

  @override
  String get copyLink => '复制链接';

  @override
  String get linkCopied => '链接已复制';

  @override
  String get inboxOpen => '进行中';

  @override
  String get inboxClosed => '已关闭';

  @override
  String get noMessages => '这里没有消息';

  @override
  String get noMessagesText => '关于您房源车源的提问会显示在这里。';

  @override
  String get message => '留言';

  @override
  String aboutListing(String title) {
    return '关于：$title';
  }

  @override
  String get writeReply => '写回复';

  @override
  String get replySent => '回复已发送';

  @override
  String get call => '电话';

  @override
  String get sendEmail => '发送邮件';

  @override
  String get searchUsers => '姓名、电话号码或邮箱';

  @override
  String get noUsers => '还没有人登录过该应用';

  @override
  String get noUsersFound => '没有匹配的结果';

  @override
  String joined(String date) {
    return '$date 加入';
  }

  @override
  String get days7 => '7 天';

  @override
  String get days30 => '30 天';

  @override
  String get days90 => '90 天';

  @override
  String get customRange => '选择日期';

  @override
  String get noStats => '暂无数据';

  @override
  String get noStatsText => '用户使用您应用的最新版本后，数据就会显示。';

  @override
  String rangeDates(String from, String to, String zone) {
    return '$from – $to · $zone';
  }

  @override
  String get everyDay => '每天';

  @override
  String get activeUsers => '活跃用户';

  @override
  String get installs => '安装量';

  @override
  String get sessions => '使用次数';

  @override
  String get activeAvg => '日均活跃';

  @override
  String get weeklyActive => '本周活跃';

  @override
  String get monthlyActive => '本月活跃';

  @override
  String vsPrevious(String change) {
    return '较之前 $change';
  }

  @override
  String get retention => '回访用户';

  @override
  String get platforms => '平台';

  @override
  String get countries => '国家/地区';

  @override
  String get screens => '应用画面';

  @override
  String chartLabel(String metric, String total, String highest) {
    return '每日$metric：共 $total，最多一天 $highest';
  }

  @override
  String get sendNotification => '发送通知';

  @override
  String sendsToEveryone(String app) {
    return '发给所有 $app 用户';
  }

  @override
  String get inboxAndPush => '通知会进入应用的收件箱，并在允许推送的手机上弹出。';

  @override
  String get inboxOnly => '通知会进入应用的收件箱。推送需要包含推送功能的套餐以及在后台设置应用的 Firebase 密钥。';

  @override
  String get notificationTitle => '标题';

  @override
  String get notificationMessage => '留言';

  @override
  String get previewOnPhone => '手机上的显示效果';

  @override
  String get sendNow => '立即寄件';

  @override
  String get sendLimit => '每小时最多 10 条，包括从后台发送的通知。';

  @override
  String get sendToEveryoneTitle => '发给所有人？';

  @override
  String sendToEveryoneText(String app) {
    return '所有 $app 用户将立即收到，发出后无法撤回。';
  }

  @override
  String get sentBefore => '已发送';

  @override
  String get nothingSent => '还没有发送过通知。';

  @override
  String get previewApp => '预览您的应用';

  @override
  String get openInBrowser => '在浏览器中打开';

  @override
  String get previewDraft => '显示未发布页面';

  @override
  String get previewDraftHelp => '发布前先预览您的修改。';

  @override
  String get buildsTitle => '构建与发布';

  @override
  String get builds => '构建与下载';

  @override
  String get publishing => '发布';

  @override
  String get publishManaged => '由我们代为发布';

  @override
  String get publishSelf => '使用您自己的应用商店账户发布';

  @override
  String get noBuilds => '还没有构建版本。';

  @override
  String startedAt(String date) {
    return '$date 开始';
  }

  @override
  String finishedAt(String date) {
    return '$date 完成';
  }

  @override
  String get yourAppTools => '您的应用';

  @override
  String get account => '账户';

  @override
  String get planAndStorage => '套餐与存储';

  @override
  String get settings => '设置';

  @override
  String get notificationSettings => '通知';

  @override
  String get signedInDevices => '已登录设备';

  @override
  String get biometricLock => '使用指纹或面容解锁';

  @override
  String get biometricUnavailable => '此手机未设置指纹、面容或锁屏。';

  @override
  String get help => '帮助';

  @override
  String get helpWhatsapp => '通过 WhatsApp 联系我们';

  @override
  String get helpEmail => '给我们发邮件';

  @override
  String get helpCenter => '使用指南';

  @override
  String get legal => '法律信息';

  @override
  String get terms => '服务条款';

  @override
  String get privacy => '隐私政策';

  @override
  String get signOut => '退出登录';

  @override
  String get signOutTitle => '要退出 Yallapp Business 吗？';

  @override
  String get signOutText => '此手机将不再收到您的通知。';

  @override
  String appVersion(String version) {
    return '版本 $version';
  }

  @override
  String get phoneLanguage => '手机语言';

  @override
  String get languageHelp => '与管理后台的语言设置一致。您的通知也使用该语言。';

  @override
  String get pushOff => '此版本应用未设置通知功能。';

  @override
  String get pushSettingsHelp => '选择让此手机提醒您哪些内容。';

  @override
  String get pushNewOrder => '新订单';

  @override
  String get pushNewOrderHelp => '订单支付后通知。';

  @override
  String get pushNewBooking => '新预约';

  @override
  String get pushNewBookingHelp => '有人预约时通知。';

  @override
  String get pushNewMessage => '新消息';

  @override
  String get pushNewMessageHelp => '有人咨询房源车源，或学员在课程中提问时通知。';

  @override
  String get pushPayment => '发放记录';

  @override
  String get pushPaymentHelp => '捐款，以及您支付给 Yallapp 的款项。';

  @override
  String get pushBuild => '构建版本';

  @override
  String get pushBuildHelp => '版本构建完成或失败时通知。';

  @override
  String get pushUpdates => 'Yallapp 动态';

  @override
  String get pushUpdatesHelp => '我们的资讯、维护和优惠。';

  @override
  String get pushNotices => '账户通知';

  @override
  String get pushNoticesHelp => '套餐到期、存储空间、应用用户和您的网站。';

  @override
  String get devicesHelp => '已登录 Yallapp Business 的手机，管理后台中也会列出。';

  @override
  String get thisPhone => '本机';

  @override
  String lastSeen(String when) {
    return '上次使用：$when';
  }

  @override
  String signOutDeviceTitle(String name) {
    return '要退出 $name 吗？';
  }

  @override
  String get signOutAll => '退出所有手机';

  @override
  String get signOutAllTitle => '要退出所有手机吗？';

  @override
  String get signOutAllText => '包括本机在内的所有手机都需要重新登录。网站保持登录。';

  @override
  String get noPlan => '无套餐';

  @override
  String planEnded(String date) {
    return '$date 到期';
  }

  @override
  String nextPlan(String plan, String date) {
    return '$plan将于 $date 开始';
  }

  @override
  String goodMorning(String name) {
    return '早上好，$name';
  }

  @override
  String goodAfternoon(String name) {
    return '下午好，$name';
  }

  @override
  String goodEvening(String name) {
    return '晚上好，$name';
  }

  @override
  String switchAppLabel(String name) {
    return '$name。切换应用';
  }

  @override
  String bellUnread(int count) {
    return 'Yallapp 动态，$count 条未读';
  }

  @override
  String unreadCount(int count) {
    return '$count 条未读';
  }

  @override
  String buildVersion(String version, int number) {
    return '版本 $version（构建号 $number）';
  }

  @override
  String usersMatches(int matches, int total) {
    return '$total 位用户中匹配 $matches 位';
  }

  @override
  String get appearance => '外观';

  @override
  String get themeSystem => '跟随手机';

  @override
  String get themeSystemHelp => '按手机设置显示浅色或深色。';

  @override
  String get themeLight => '浅色';

  @override
  String get themeDark => '深色';

  @override
  String get changeTime => '更改时间';

  @override
  String moveNow(String day, String time) {
    return '当前时间：$day $time';
  }

  @override
  String moveIntro(String zone) {
    return '应用为此服务提供的时间（$zone）。顾客会在应用内收到通知。';
  }

  @override
  String get anyoneFree => '任意空闲员工';

  @override
  String get noFreeTimes => '这几天没有空闲时间，请查看之后的日期。';

  @override
  String get previousDays => '前几天';

  @override
  String get nextDays => '后几天';

  @override
  String moveWhen(String day, String time) {
    return '$day $time';
  }

  @override
  String moveConfirmTitle(String when) {
    return '改到 $when？';
  }

  @override
  String moveConfirmText(String name) {
    return '$name会在应用内收到通知。';
  }

  @override
  String get theCustomer => '顾客';

  @override
  String get moveAction => '改期';

  @override
  String movedTo(String when) {
    return '已改到 $when';
  }

  @override
  String get sendNowShort => '现在';

  @override
  String get sendLater => '稍后';

  @override
  String laterZone(String zone) {
    return '按应用时区 $zone。Yallapp 会在该时间后 5 分钟内发送。';
  }

  @override
  String get sendOn => '发送日期';

  @override
  String get sendAt => '发送时间';

  @override
  String get schedule => '预约时间';

  @override
  String scheduledFor(String day, String time) {
    return '定于 $day $time 发送';
  }

  @override
  String get scheduledTitle => '定时发送';

  @override
  String get nothingScheduled => '没有定时通知。';

  @override
  String goesOut(String day, String time) {
    return '$day $time 发送';
  }

  @override
  String get sending => '发送中';

  @override
  String get notSent => '未提交';

  @override
  String get edit => '编辑';

  @override
  String get editScheduled => '修改通知';

  @override
  String get saveChanges => '保存修改';

  @override
  String get cancelScheduled => '取消发送';

  @override
  String get cancelScheduledTitle => '要取消此通知吗？';

  @override
  String get scheduledCancelled => '已取消，不会发送。';

  @override
  String get askOwner => '请咨询店主';

  @override
  String get askOwnerText => '您在团队中的角色不包含此权限。请咨询商家所有者。';

  @override
  String get planOwnerOnly => '只有商家所有者可以查看套餐、存储和付款信息。';

  @override
  String get roleOwner => '店主';

  @override
  String get roleManager => '经理';

  @override
  String get roleStaff => '员工';

  @override
  String get roleManagerHelp => '拥有除套餐、付款、团队、更改应用类型或内容来源以外的全部权限。';

  @override
  String get roleStaffHelp => '仅限下面勾选的内容。';

  @override
  String get areaOrders => '订单与厨房';

  @override
  String get areaBookings => '预订与预约';

  @override
  String get areaEvents => '活动与检票';

  @override
  String get areaDonations => '捐款';

  @override
  String get areaCatalog => '商品与内容';

  @override
  String get areaMedia => '媒体';

  @override
  String get areaMessages => '消息';

  @override
  String get areaAppUsers => '应用用户';

  @override
  String get areaAnalytics => '数据分析';

  @override
  String get areaNotifications => '向应用用户发通知';

  @override
  String get areaSalaries => '薪资（学校）';

  @override
  String get everything => '全部权限';

  @override
  String get allApps => '全部应用';

  @override
  String get switchBusiness => '切换商家';

  @override
  String get businessesTitle => '您的商家';

  @override
  String roleOn(String role, String business) {
    return '在$business担任$role';
  }

  @override
  String get team => '团队';

  @override
  String get teamIntro => '与您一起工作的人。每人用自己的邮箱和密码登录，只能看到其角色允许的内容。';

  @override
  String get you => '您';

  @override
  String get invitationsWaiting => '待接受的邀请';

  @override
  String invitationExpires(String date) {
    return '链接有效期至 $date';
  }

  @override
  String get invitationExpired => '已过期';

  @override
  String get resendInvite => '重新发送';

  @override
  String get cancelInvite => '取消邀请';

  @override
  String get inviteSentAgain => '邀请已重新发送。';

  @override
  String get inviteCancelled => '邀请已取消。';

  @override
  String get inviteSomeone => '邀请成员';

  @override
  String get inviteHelp => '我们会给对方发送加入链接，7 天内有效，仅可使用一次。';

  @override
  String get personName => '名称';

  @override
  String get role => '角色';

  @override
  String get whatStaff => '员工可处理的内容';

  @override
  String get sendInvite => '发送邀请';

  @override
  String inviteSent(String email) {
    return '邀请已发送至 $email。';
  }

  @override
  String get changeAccess => '更改权限';

  @override
  String get accessSaved => '已保存，立即生效。';

  @override
  String get removeMember => '从团队移除';

  @override
  String removeMemberTitle(String name) {
    return '要移除 $name 吗？';
  }

  @override
  String get removeMemberText => '对方将立即在网站和所有手机上退出登录。';

  @override
  String memberRemoved(String name) {
    return '$name 已移出团队。';
  }

  @override
  String get oneAreaAtLeast => '请至少选择一项员工可处理的内容。';

  @override
  String get enterName => '请输入对方姓名。';

  @override
  String get enterEmail => '请输入对方邮箱。';

  @override
  String get inboxMessages => '消息';

  @override
  String get inboxQuestions => '问题';

  @override
  String get inboxReviews => '评价';

  @override
  String get questionsWaiting => '待您回复';

  @override
  String get questionsAnswered => '已回复';

  @override
  String get noQuestions => '这里没有问题';

  @override
  String get noQuestionsText => '学员在您课程中的提问会显示在这里。';

  @override
  String inCourse(String course) {
    return '来自《$course》';
  }

  @override
  String get questionTitle => '题目';

  @override
  String get writeAnswer => '填写您的答案';

  @override
  String get answerSent => '回答已发送，学员会收到通知。';

  @override
  String get reviewsAll => '全部';

  @override
  String get reviewsUnreplied => '暂无回复';

  @override
  String get noReviews => '这里没有评价';

  @override
  String get noReviewsText => '学员对您课程的评价会显示在这里。';

  @override
  String ratingOutOf(String rating) {
    return '$rating 分（满分 5 分）';
  }

  @override
  String get noRatingYet => '应用中还没有显示任何评价。';

  @override
  String get hiddenFromOthers => '对他人隐藏';

  @override
  String get hideReview => '隐藏';

  @override
  String get showReview => '重新显示';

  @override
  String get reviewHiddenDone => '已隐藏，仅作者可见。';

  @override
  String get reviewShownDone => '已在应用中重新显示。';

  @override
  String get replyToReview => '回复';

  @override
  String get changeReply => '修改回复';

  @override
  String get removeReply => '删除回复';

  @override
  String get yourReply => '您的回复';

  @override
  String get replyPublicHelp => '所有人都能在应用的评价下方看到。';

  @override
  String get replySaved => '回复已保存';

  @override
  String get replyRemoved => '回复已删除';

  @override
  String get pushNewReview => '新评价';

  @override
  String get pushNewReviewHelp => '学员评价课程时通知。';

  @override
  String get members => '成员';

  @override
  String get scanMembers => '扫描会员';

  @override
  String get memberScanHint => '将会员二维码置于框内。';

  @override
  String get memberCameraLabel => '相机：对准会员二维码';

  @override
  String get typeMemberCodeTitle => '按会员码核验';

  @override
  String get memberCodeLabel => '会员码';

  @override
  String get findByName => '按姓名查找';

  @override
  String get welcomeIn => '欢迎光临';

  @override
  String get alreadyInToday => '今天已签到';

  @override
  String alreadyInAt(String time) {
    return '今天 $time 已签到';
  }

  @override
  String get membershipEnded => '会籍已到期';

  @override
  String endedOn(String date) {
    return '$date 到期';
  }

  @override
  String get membershipCancelled => '会籍已取消';

  @override
  String get membershipNotStarted => '会籍尚未生效';

  @override
  String get noClassesLeft => '剩余课次为零';

  @override
  String get notAMemberCode => '不是本应用的会员码';

  @override
  String get memberNotFound => '没有与此代码对应的会籍';

  @override
  String checkInNamed(String name) {
    return '为 $name 签到';
  }

  @override
  String get searchMembers => '姓名或手机号';

  @override
  String get noMembersFound => '没有匹配的会员';

  @override
  String get noMembers => '暂无会员';

  @override
  String get cameInToday => '今日到店';

  @override
  String get nobodyInYet => '今天还没有人签到。';

  @override
  String checkedInBy(String time, String name) {
    return '$time · 由 $name 登记';
  }

  @override
  String inAt(String time) {
    return '$time 入场';
  }

  @override
  String memberUntil(String date) {
    return '有效至 $date';
  }

  @override
  String get unlimitedClasses => '不限次数';

  @override
  String get memberCheckInsToday => '今日到店会员';

  @override
  String ticketCountsNoLimit(String used, String left) {
    return '已入场 $used · 待入场 $left · 不限容量';
  }

  @override
  String get questionHiddenNote => '对他人隐藏：应用中仅提问的学员可见。隐藏不代表已回答。';

  @override
  String get hideQuestion => '隐藏问题';

  @override
  String get showQuestion => '重新显示问题';

  @override
  String hideAnswerOf(String name) {
    return '隐藏 $name 的回答';
  }

  @override
  String showAnswerOf(String name) {
    return '重新显示 $name 的回答';
  }

  @override
  String get frozen => '已冻结';

  @override
  String frozenUntil(String date) {
    return '冻结至 $date';
  }

  @override
  String get frozenUntilUnfrozen => '冻结至您手动解冻';

  @override
  String freezesOn(String date) {
    return '$date 起冻结';
  }

  @override
  String get freeze => '冻结';

  @override
  String freezeNamed(String name) {
    return '冻结 $name 的会籍';
  }

  @override
  String get unfreeze => '解冻';

  @override
  String get removeFreeze => '取消冻结';

  @override
  String get freezeFrom => '冻结首日';

  @override
  String get freezeBackOn => '恢复日期';

  @override
  String get freezeNoEnd => '直到您手动解冻';

  @override
  String get freezeHelp => '冻结期间无法进场，也不能预约课程。到期日按冻结天数顺延。';

  @override
  String get frozenDone => '会籍已冻结。';

  @override
  String get unfrozenDone => '会籍已解冻。';

  @override
  String switchedTo(String business) {
    return '当前正在管理 $business';
  }

  @override
  String uploadRefused(String status) {
    return '媒体服务器拒绝了上传（HTTP $status）。可能是防火墙拦截了上传。请稍后再试，如持续出现请通过 WhatsApp 联系我们。';
  }

  @override
  String uploadStorageDown(String status) {
    return '服务器上的媒体存储暂时不可用（HTTP $status）。已上传的内容不会丢失。请稍后再试，或通过 WhatsApp 联系我们。';
  }

  @override
  String uploadChunkTooBig(String status) {
    return '媒体服务器认为该文件的某部分过大而拒绝接收（HTTP $status）。请通过 WhatsApp 联系我们。';
  }

  @override
  String get deleteAccount => '删除我的账户';

  @override
  String get planReadOnlyText => '套餐和存储信息仅供您查看。';

  @override
  String get notifyPlanEnded => '套餐到期期间，不会向应用收件箱或手机发送任何内容。续订后即可恢复发送通知。';

  @override
  String get twoStepTitle => '输入验证码';

  @override
  String get twoStepText => '您的账户已启用两步验证。请打开身份验证器应用，输入其中显示的 Yallapp 6 位验证码。';

  @override
  String get twoStepCode => '验证码';

  @override
  String get twoStepHint => '手机丢了？请改用恢复码。';

  @override
  String get twoStepEnter => '请输入身份验证器应用中的 6 位验证码，或一个恢复码。';

  @override
  String get twoStepWrong => '验证码不正确。请重试，或使用恢复码。';

  @override
  String get twoStepVerify => '验证并登录';

  @override
  String get twoStepOther => '使用其他账户登录';

  @override
  String get whatsappInEgypt => '埃及';

  @override
  String get whatsappInTurkiye => '土耳其';

  @override
  String get whatsappInternational => '国际版';

  @override
  String get chat => '聊天';

  @override
  String get areaChat => '聊天';

  @override
  String get pushNewChat => '聊天消息';

  @override
  String get pushNewChatHelp => '有人在您应用的聊天中给您发消息时通知。';

  @override
  String get chatAll => '全部';

  @override
  String get chatUnread => '未读';

  @override
  String get chatGroups => '课程群';

  @override
  String get chatSearch => '按姓名搜索';

  @override
  String get chatEmpty => '暂无会话';

  @override
  String get chatEmptyText => '用户通过您的应用给您发消息后，会显示在这里。';

  @override
  String get chatNoMatches => '没有匹配结果';

  @override
  String chatExpiring(String date) {
    return '超过一年的消息将从 $date 起删除。';
  }

  @override
  String get chatKeepYear => '再保留一年';

  @override
  String get chatKept => '已续存一年';

  @override
  String chatKeptUntil(String date) {
    return '保留至 $date';
  }

  @override
  String chatExpiresOn(String date) {
    return '最早的消息将于 $date 删除';
  }

  @override
  String get chatCourseGroup => '课程群';

  @override
  String chatYou(String text) {
    return '您：$text';
  }

  @override
  String chatSentBy(String name) {
    return '由 $name 发送';
  }

  @override
  String get chatPhoto => '照片';

  @override
  String get chatVideo => '视频';

  @override
  String get chatVoice => '语音消息';

  @override
  String get chatFile => '文件';

  @override
  String get chatDeleted => '消息已删除';

  @override
  String get chatReported => '已举报';

  @override
  String get chatNoMessages => '暂无消息';

  @override
  String chatReplyHint(String business) {
    return '以 $business 身份回复';
  }

  @override
  String get chatAttachMedia => '从媒体库添加';

  @override
  String get chatChooseFile => '选择文件';

  @override
  String get chatNoMediaFiles => '您的媒体库是空的。请先在媒体库上传图片和视频。';

  @override
  String get chatRemoveFile => '移除文件';

  @override
  String get chatNotSent => '发送失败，点按重试。';

  @override
  String get chatDeleteMessage => '删除消息';

  @override
  String get chatDeleteMessageText => '消息及其文件将对所有人删除。';

  @override
  String get chatBlock => '禁止发言';

  @override
  String chatBlockText(String name) {
    return '$name仍可查看聊天，但在您解除限制前无法发送消息。';
  }

  @override
  String get chatUnblock => '允许重新发言';

  @override
  String get chatBlocked => '已禁言';

  @override
  String get chatClear => '删除全部消息';

  @override
  String get chatClearText => '此会话中的所有消息和文件都将对所有人删除。';

  @override
  String get chatReports => '举报';

  @override
  String get chatReportsOpen => '待接单';

  @override
  String get chatReportsClosed => '已处理';

  @override
  String get chatNoReports => '暂无举报';

  @override
  String get chatNoReportsText => '有人举报聊天中的消息时，会显示在这里。';

  @override
  String chatReportBy(String name, String reason) {
    return '$name 举报 · $reason';
  }

  @override
  String get chatReasonSpam => '垃圾信息';

  @override
  String get chatReasonAbuse => '辱骂或骚扰';

  @override
  String get chatReasonInappropriate => '不当内容';

  @override
  String get chatReasonOther => '其他';

  @override
  String get chatKeepMessage => '保留消息';

  @override
  String get chatDeleteAndBlock => '删除并禁言发送者';

  @override
  String get chatOutcomeDismissed => '消息已保留';

  @override
  String get chatOutcomeDeleted => '消息已删除';

  @override
  String get chatOutcomeBlocked => '已删除，发送者已禁言';

  @override
  String get chatSettings => '聊天设置';

  @override
  String get chatOn => '应用内聊天';

  @override
  String get chatOnHelp => '使用您应用的人可以给您发消息。';

  @override
  String get chatGroupsHelp => '每门课程都有一个供学员交流的群组。';

  @override
  String get chatNoPlan => 'Pro 和 Business 套餐包含聊天功能。';

  @override
  String get chatOlder => '查看更早的消息';

  @override
  String get markPaid => '标记为已付款';

  @override
  String get foodOrdersTitle => '外卖订单';

  @override
  String get shipmentsTitle => '包裹';

  @override
  String get ridesTitle => '行程';

  @override
  String get marketTab => '集市';

  @override
  String get marketplaceTitle => '多商家';

  @override
  String get schoolTitle => '学校';

  @override
  String get restaurantsTitle => '餐厅';

  @override
  String get couriersTitle => '骑手';

  @override
  String get driversTitle => '司机';

  @override
  String get searchAction => '搜索';

  @override
  String get searchFoodHint => '订单号、顾客或餐厅';

  @override
  String get searchShipmentsHint => '运单号或地址';

  @override
  String get searchRidesHint => '行程号或乘客';

  @override
  String get searchMarketHint => '订单号、顾客或商家';

  @override
  String get closeSearch => '关闭搜索';

  @override
  String get filterNew => '新订单';

  @override
  String get filterActive => '进行中';

  @override
  String get filterDone => '已完成';

  @override
  String get filterProblems => '异常';

  @override
  String get filterWaiting => '待接单';

  @override
  String get filterNow => '现在';

  @override
  String get filterScheduled => '定时发送';

  @override
  String busyUntil(String name, String time) {
    return '$name繁忙，预计到 $time';
  }

  @override
  String get endDelay => '结束延迟';

  @override
  String get openNow => '营业中';

  @override
  String foodRoute(String restaurant, String customer) {
    return '$restaurant → $customer';
  }

  @override
  String kmShort(String km) {
    return '$km 公里';
  }

  @override
  String kmAway(String km) {
    return '距离 $km km';
  }

  @override
  String get rejectAction => '拒单';

  @override
  String get rejectMore => '拒单…';

  @override
  String get foodRaceNote => '餐厅也可在自己的应用中接单，先点先得。';

  @override
  String get noFoodOrders => '这里没有外卖订单';

  @override
  String get noFoodOrdersText => '顾客下单后，新订单会显示在这里。';

  @override
  String get readyIn => '出餐时间';

  @override
  String get acceptNote => '顾客能看到时间。接单后立即创建配送任务。';

  @override
  String acceptWith(String minutes) {
    return '接单 · $minutes';
  }

  @override
  String cashCollect(String amount) {
    return '货到付款：骑手收取 $amount';
  }

  @override
  String placedWaiting(String time) {
    return '$time 下单 · 等待您或餐厅接单';
  }

  @override
  String placedAt(String time) {
    return '$time 下单';
  }

  @override
  String readyAt(String time) {
    return '$time 出餐';
  }

  @override
  String get totalLabel => '合计';

  @override
  String rejectTitle(String reference) {
    return '要拒绝订单 $reference 吗？';
  }

  @override
  String get rejectWhy => '原因是什么？';

  @override
  String get rejectText => '系统会通知顾客，银行卡付款将退回。';

  @override
  String get chooseWhy => '请选择原因。';

  @override
  String get noteOptional => '备注（选填）';

  @override
  String get rejectOrder => '拒绝订单';

  @override
  String get cancelFoodOrder => '取消订单…';

  @override
  String cancelTitle(String reference) {
    return '要取消 $reference 吗？';
  }

  @override
  String get cancelFoodText => '会通知顾客。如果是刷卡付款，需由您退款。';

  @override
  String get cancelConfirm => '确认取消';

  @override
  String get keepIt => '保留订单';

  @override
  String foodAccepted(String reference, String minutes) {
    return '$reference 已接单 · $minutes后出餐';
  }

  @override
  String foodRejected(String reference) {
    return '$reference 已拒单';
  }

  @override
  String foodReadyDone(String reference) {
    return '$reference 已备好';
  }

  @override
  String foodCancelled(String reference) {
    return '$reference 已取消';
  }

  @override
  String get historyTitle => '记录';

  @override
  String delayEnded(String name) {
    return '$name：延迟已结束';
  }

  @override
  String restaurantOpened(String name) {
    return '$name营业中';
  }

  @override
  String opensAt(String time) {
    return '$time 开始营业';
  }

  @override
  String get noRestaurants => '暂无餐厅';

  @override
  String get refundDue => '此订单需要退款。';

  @override
  String get courierLabel => '快递员';

  @override
  String get onDuty => '接单中';

  @override
  String get onTheWay => '运送中';

  @override
  String get needsCourier => '需要骑手';

  @override
  String shipFoodOrder(String reference) {
    return '外卖订单 $reference';
  }

  @override
  String shipCollect(String amount) {
    return '待收现金 $amount';
  }

  @override
  String giveTo(String reference) {
    return '将 $reference 指派给';
  }

  @override
  String get closestFirst => '按距离由近到远。仅显示当班骑手。';

  @override
  String get courierFree => '空闲';

  @override
  String get courierOff => '未当班';

  @override
  String get courierPaused => '暂停接单';

  @override
  String giveItTo(String name) {
    return '指派给 $name';
  }

  @override
  String get noCouriersOnDuty => '目前没有当班骑手。';

  @override
  String shipmentGiven(String reference, String name) {
    return '$reference 已指派给 $name';
  }

  @override
  String get pickupLabel => '取件';

  @override
  String get dropoffLabel => '投递点';

  @override
  String get priceLabel => '价格';

  @override
  String get paymentLabel => '支付';

  @override
  String get recipientLabel => '收件人';

  @override
  String get giveCourier => '指派骑手';

  @override
  String get giveAnotherCourier => '改派其他骑手';

  @override
  String get shipPickedUp => '已取件';

  @override
  String get shipDelivered => '已送达';

  @override
  String get shipFailed => '无法送达';

  @override
  String get shipCancel => '取消运单';

  @override
  String shipMoved(String reference, String status) {
    return '$reference: $status';
  }

  @override
  String get noShipments => '这里没有运单';

  @override
  String get noShipmentsText => '配送任务会随时显示在这里。';

  @override
  String get noCouriers => '暂无骑手';

  @override
  String get noteLabel => '备注';

  @override
  String get freeDrivers => '空闲司机';

  @override
  String get onARide => '行程中';

  @override
  String get searchingLabel => '寻找中';

  @override
  String get rideQuoted => '报价';

  @override
  String get cancelRide => '取消行程';

  @override
  String get giveToDriver => '指派司机';

  @override
  String get callDriver => '致电司机';

  @override
  String arrivesAt(String time) {
    return '$time 到达';
  }

  @override
  String rideScheduledFor(String time) {
    return '预约 $time';
  }

  @override
  String get closestSameType => '按距离由近到远，同车型优先。';

  @override
  String get driverFree => '空闲';

  @override
  String get driverOnRide => '行程中';

  @override
  String get driverOffline => '离线';

  @override
  String get driverSuspended => '已停用';

  @override
  String get cancelRideText => '系统会通知乘客。';

  @override
  String rideCancelled(String reference) {
    return '$reference 已取消';
  }

  @override
  String rideGiven(String reference, String name) {
    return '$reference 已指派给 $name';
  }

  @override
  String get noRides => '此处暂无行程';

  @override
  String get noRidesText => '乘客叫车后，行程会显示在这里。';

  @override
  String get noFreeDrivers => '目前没有空闲司机。';

  @override
  String get noDrivers => '暂无司机';

  @override
  String get riderLabel => '乘客';

  @override
  String get finalPrice => '付费';

  @override
  String get complaintsTab => '投诉';

  @override
  String get vendorsTab => '商家';

  @override
  String get waitingForYou => '待您处理';

  @override
  String get withVendor => '商家处理中';

  @override
  String get waitingCustomer => '等待顾客';

  @override
  String get complaintReply => '回复';

  @override
  String refundOf(String amount) {
    return '退款 $amount';
  }

  @override
  String get marketInfo => '商家自行处理订单。您可查看所有订单并处理投诉。';

  @override
  String get noComplaints => '暂无投诉';

  @override
  String get noComplaintsText => '顾客投诉订单时会显示在这里。';

  @override
  String get noMarketOrders => '此处暂无订单';

  @override
  String get noVendors => '暂无商家';

  @override
  String get vendorOpen => '营业中';

  @override
  String get vendorClosed => '已打烊';

  @override
  String get vendorInactive => '暂停销售';

  @override
  String amountIn(String currency) {
    return '金额（$currency）';
  }

  @override
  String upToAmount(String amount) {
    return '最高 $amount';
  }

  @override
  String enterAmountUpTo(String amount) {
    return '请输入不超过 $amount 的金额。';
  }

  @override
  String decidedAs(String label) {
    return '已处理：$label';
  }

  @override
  String get replyToCustomer => '给顾客留言';

  @override
  String refundConfirmTitle(String amount) {
    return '要退款 $amount 吗？';
  }

  @override
  String get refundConfirmText => '顾客将收到退款和通知，投诉随即关闭。';

  @override
  String get writeWhy => '请向顾客说明原因。';

  @override
  String get noteToCustomer => '原因（顾客可见）';

  @override
  String get moneyGoesTo => '款项退至';

  @override
  String get toPayment => '原支付方式';

  @override
  String get toWallet => '顾客的应用钱包';

  @override
  String get toCoupon => '优惠券';

  @override
  String get fromCustomer => '顾客';

  @override
  String get fromVendor => '商家';

  @override
  String get fromSupport => '您';

  @override
  String deliveryBy(String who) {
    return '由$who配送';
  }

  @override
  String get fulfilmentDelivery => '外送';

  @override
  String get fulfilmentPickup => '自取';

  @override
  String schoolDateLine(String date, String time) {
    return '$date · 签到截止 $time';
  }

  @override
  String get studentsTitle => '学生';

  @override
  String inAll(String count) {
    return '共 $count';
  }

  @override
  String get studentsIn => '已到';

  @override
  String get studentsLate => '迟到';

  @override
  String get studentsNotYet => '未到';

  @override
  String get studentsAbsent => '缺席';

  @override
  String get teachersLabel => '老师';

  @override
  String get staffLabel => '员工';

  @override
  String countOf(String count, String total) {
    return '$count/$total';
  }

  @override
  String busLate(String route, String minutes) {
    return '$route晚点 $minutes';
  }

  @override
  String get busesOnTime => '全部准点';

  @override
  String get pickupsText => '今天由他人接送';

  @override
  String slipLine(String yes, String no, String waiting) {
    return '是 $yes · 否 $no · 待回复 $waiting';
  }

  @override
  String feesDue(String amount) {
    return '待缴 $amount';
  }

  @override
  String get excuseTitle => '请假说明';

  @override
  String get reportTitle => '老师报告';

  @override
  String get leaveTitle => '休假申请';

  @override
  String chipExcuses(String count) {
    return '请假说明 · $count';
  }

  @override
  String chipReports(String count) {
    return '报告 · $count';
  }

  @override
  String chipLeave(String count) {
    return '休假 · $count';
  }

  @override
  String get daysLabel => '天';

  @override
  String get reasonLabel => '原因';

  @override
  String sentByLine(String name, String relation, String when) {
    return '$name（$relation）发送 · $when';
  }

  @override
  String sentByOnly(String name, String when) {
    return '$name 发送 · $when';
  }

  @override
  String sentWhen(String when) {
    return '$when 发送';
  }

  @override
  String get commentsTitle => '评论';

  @override
  String get noteToParents => '给家长的留言';

  @override
  String get noteNeededDecline => '仅在拒绝时需要填写';

  @override
  String get declineNeedsNote => '拒绝时请给家长写一条说明。';

  @override
  String get excuseAccepted => '已批准请假，家长会收到通知。';

  @override
  String get excuseDeclined => '已拒绝请假，家长会收到通知。';

  @override
  String get noExcuses => '没有待处理的请假';

  @override
  String get noReports => '没有待阅报告';

  @override
  String get noLeave => '没有待处理的休假申请';

  @override
  String get allAnsweredText => '已全部回复。';

  @override
  String openFile(String name) {
    return '打开$name';
  }

  @override
  String get aboutLabel => '主题';

  @override
  String get reportCommentHint => '评语或修改意见';

  @override
  String get returnReport => '退回';

  @override
  String get approveReport => '通过';

  @override
  String get sendComment => '评论';

  @override
  String get reportApproved => '报告已通过';

  @override
  String reportReturned(String name) {
    return '报告已退回给 $name';
  }

  @override
  String get commentSent => '评论已发送';

  @override
  String get writeFirst => '请先写明修改意见。';

  @override
  String get refuseLeave => '驳回';

  @override
  String get approveLeave => '通过';

  @override
  String get leaveApproved => '请假已批准';

  @override
  String get leaveRefused => '休假申请已驳回';

  @override
  String get noteToPerson => '备注（选填）';

  @override
  String get kindClass => '班级';

  @override
  String get kindStudent => '学生';

  @override
  String get primeBadge => 'Prime';

  @override
  String changeUp(String pct, String label) {
    return '▲ $pct $label';
  }

  @override
  String changeDown(String pct, String label) {
    return '▼ $pct $label';
  }

  @override
  String changeSame(String label) {
    return '与$label持平';
  }

  @override
  String get morningBrief => '晨间简报';

  @override
  String get insightsTitle => '数据洞察';

  @override
  String get insightsTileText => '高峰时段、热销商品';

  @override
  String get smartAlerts => '智能提醒';

  @override
  String get accountManagerTitle => '您的客户经理';

  @override
  String get vipRepliesFirst => 'VIP · 优先回复';

  @override
  String get messageAction => '发消息';

  @override
  String get thisWeek => '本周';

  @override
  String get thisMonth => '本月';

  @override
  String get vsLastWeek => '较上周';

  @override
  String get vsLastMonth => '较上月';

  @override
  String get lastWeek => '上周';

  @override
  String get lastMonth => '上月';

  @override
  String get peakHours => '高峰时段';

  @override
  String busiestLine(String label) {
    return '最忙时段：$label';
  }

  @override
  String get returningTitle => '回头客';

  @override
  String get averageOrder => '客单价';

  @override
  String get sameAsLastWeek => '与上周持平';

  @override
  String get sameAsLastMonth => '与上月持平';

  @override
  String get bestSellers => '热销商品';

  @override
  String get noInsights => '订单数量还不够';

  @override
  String get noInsightsText => '应用有订单后，数据洞察就会显示。';

  @override
  String percentValue(String value) {
    return '$value%';
  }

  @override
  String get alertsIntro => '有事需要您处理时，本机会收到通知。提醒时间由您决定。';

  @override
  String get alertOrderWaiting => '有订单待接单';

  @override
  String get alertShipment => '有运单无快递员';

  @override
  String get alertSalesLow => '今日销售额偏低';

  @override
  String get alertMessage => '有消息未回复';

  @override
  String get alertLowRating => '收到低分评价';

  @override
  String get alertNoDriver => '有行程找不到司机';

  @override
  String belowBy(String amount, String time) {
    return '$time 前不足 $amount';
  }

  @override
  String briefWhen(String time) {
    return '每天 $time 用一条通知汇总昨日情况';
  }

  @override
  String get alertsFooter => '点按提醒可修改数值或时间。团队成员各自设置。';

  @override
  String get minutesField => '分钟数';

  @override
  String amountField(String currency) {
    return '金额（$currency）';
  }

  @override
  String get byTimeField => '截止时间';

  @override
  String get starsField => '星级';

  @override
  String get chooseTime => '选择时间';

  @override
  String get lookTitle => '风格';

  @override
  String get lookClassic => '经典款';

  @override
  String get lookMidnightGold => '午夜金';

  @override
  String get lookEmber => '余烬';

  @override
  String get lookSage => '鼠尾草绿';

  @override
  String get primeHeaderOnToday => '“今日”页面的 Prime 顶栏';

  @override
  String get primeHeaderHelp => '顶部显示销售额和对比';

  @override
  String get lightOrDark => '浅色或深色';

  @override
  String lightOrDarkHelp(String mode) {
    return '每种风格都有两版 · $mode';
  }

  @override
  String get lookFooter => '风格仅保存在本机，不会影响顾客端应用。';

  @override
  String lookChosen(String name) {
    return '$name，已选';
  }

  @override
  String get vipTitle => 'VIP 服务';

  @override
  String get vipManagerAt => '您在 Yallapp 的客户经理';

  @override
  String get whatsappAction => 'WhatsApp';

  @override
  String get priorityLine => '优先通道';

  @override
  String get priorityFirst => '您排在队首';

  @override
  String get bookCall => '预约通话';

  @override
  String bookOn(String day, String time) {
    return '预约 $day $time';
  }

  @override
  String get vipFooter =>
      '适用于 Business 套餐和 Studio 的 Business 套餐。您的经理会在日历中看到通话预约。';

  @override
  String callRequested(String day, String time) {
    return '已申请 $day $time 通话，等待经理确认。';
  }

  @override
  String get noSlots => '近期没有空闲时间。请通过 WhatsApp 留言。';

  @override
  String get vipPlan => 'VIP';

  @override
  String get primeTitle => 'Prime';

  @override
  String get primeComes => '每个 Yallapp Studio 应用都附带 Prime';

  @override
  String primeRegular(String name) {
    return '您的应用“$name”使用的是普通编辑器。在 Studio 中制作的应用可在 Yallapp Business 中使用 Prime。';
  }

  @override
  String get insightsHelp => '本周对比上周、高峰时段、热销商品';

  @override
  String get alertsHelp => '事项等待过久时提醒您';

  @override
  String get briefHelp => '一条通知汇总昨天';

  @override
  String get primeLooks => 'Prime 风格';

  @override
  String get primeLooksHelp => '此应用的四种风格，含浅色和深色';

  @override
  String get learnMoreWebsite => '前往网站了解更多';

  @override
  String get nothingSold => '此应用内不销售任何商品。';

  @override
  String get launchTagline => '订单、预订和消息，尽在一处。';

  @override
  String launchOpening(String app) {
    return '正在打开 $app。';
  }

  @override
  String get launchLoading => '正在打开 Yallapp Business';

  @override
  String get pushFoodOrder => '新外卖订单';

  @override
  String get pushFoodOrderHelp => '顾客下外卖订单时通知。';

  @override
  String get pushShipment => '无骑手的运单';

  @override
  String get pushShipmentHelp => '配送任务等待接单时通知。';

  @override
  String get pushComplaint => '多商家投诉';

  @override
  String get pushComplaintHelp => '顾客投诉订单时通知。';

  @override
  String get pushPrimeAlert => '智能提醒';

  @override
  String get pushPrimeAlertHelp => 'Prime：事项等待过久时提醒。';

  @override
  String get pushBrief => '晨间简报';

  @override
  String get pushBriefHelp => 'Prime：一条通知汇总昨天。';

  @override
  String get deliverTo => '配送至';

  @override
  String get whenTitle => '时间';

  @override
  String get giftCardTitle => '礼品卡留言';

  @override
  String get giftOrder => '礼物';

  @override
  String get giftSender => '寄件人';

  @override
  String giftFor(String name) {
    return '给$name';
  }

  @override
  String get fromAccount => '来自其应用账户';

  @override
  String get noName => '未填写姓名';

  @override
  String get asSoonAsPossible => '尽快';

  @override
  String signedBy(String name) {
    return '署名：$name';
  }

  @override
  String get sentAnonymously => '匿名赠送：贺卡不显示寄件人姓名。';

  @override
  String zoneLabel(String zone) {
    return '区域：$zone';
  }

  @override
  String get pinnedOnMap => '地图上已标记';

  @override
  String get openInMaps => '在地图中打开';

  @override
  String get copyAddress => '复制地址';

  @override
  String get addressCopied => '地址已复制';

  @override
  String get addonLine => '附加项';

  @override
  String get flashSaleTag => '限时抢购';

  @override
  String get subtotalLabel => '商品小计';

  @override
  String get discountLabel => '优惠';

  @override
  String couponLabel(String code) {
    return '优惠券 $code';
  }

  @override
  String pointsLabel(String points) {
    return '积分（$points）';
  }

  @override
  String get deliveryFeeLabel => '配送费';

  @override
  String get feeBase => '基础费用';

  @override
  String get feeMinimum => '最低费用';

  @override
  String get feeFree => '免配送费';

  @override
  String get slotFeeLabel => '配送时间';

  @override
  String taxIncludedLabel(String label) {
    return '$label（已包含）';
  }

  @override
  String payOutsideWaiting(String method) {
    return '等待付款：$method';
  }

  @override
  String payOutsideDue(String method, String date) {
    return '等待付款：$method，截止 $date';
  }

  @override
  String get shippedTitle => '已发货';

  @override
  String get trackShipment => '追踪包裹';

  @override
  String get senderLabel => '寄件人';

  @override
  String get packageLabel => '包裹';

  @override
  String get packageSmall => '小件';

  @override
  String get packageMedium => '中件';

  @override
  String get packageLarge => '大件';

  @override
  String serviceLabel(String name) {
    return '服务：$name';
  }

  @override
  String get payCash => '货到付款';

  @override
  String get payCard => '银行卡';

  @override
  String get payWallet => '钱包';

  @override
  String get payApplePay => 'Apple Pay';

  @override
  String get payGooglePay => 'Google Pay';

  @override
  String get payUnpaid => '尚未发放';

  @override
  String get payPaid => '已发放';

  @override
  String get payRefunded => '已退款';

  @override
  String get payPartlyRefunded => '部分退款';

  @override
  String get lineItems => '商品';

  @override
  String get lineItemDiscounts => '商品折扣';

  @override
  String get lineCoupon => '优惠券';

  @override
  String get lineClub => '会员俱乐部折扣';

  @override
  String get lineDelivery => '外送';

  @override
  String get lineDeliveryDiscount => '配送费减免';

  @override
  String get lineTax => '税费';

  @override
  String get lineTip => '小费';

  @override
  String get lineWallet => '钱包支付';

  @override
  String scheduledAt(String time) {
    return '预定时间：$time';
  }

  @override
  String couponUsed(String code) {
    return '优惠码：$code';
  }

  @override
  String get ratingCardTitle => '顾客评分';

  @override
  String get ratingReplyHelp => '顾客会在应用中自己的评分下方看到以您商家名义发布的回复，首次回复时会收到通知。';

  @override
  String ratingCourierLine(String stars) {
    return '骑手：$stars/5';
  }

  @override
  String get replyEdited => '已编辑';

  @override
  String get removeReplyTitle => '要删除您的回复吗？';

  @override
  String get removeReplyText => '顾客在其评分下方将不再看到它。';

  @override
  String get stageTitle => '外送';

  @override
  String get stageNotStarted => '尚未发出。发出时请标记为已发货，系统会通知顾客。';

  @override
  String get stagePreparing => '制作中';

  @override
  String get stageShipped => '配送中';

  @override
  String get stagePostponed => '已延期';

  @override
  String get stageFailed => '配送失败';

  @override
  String get stageReturned => '已退回店铺';

  @override
  String get stageDelivered => '已送达';

  @override
  String get doPreparing => '制作中';

  @override
  String get doShipped => '标记为已发货';

  @override
  String get doPostpone => '延期';

  @override
  String get doFailed => '配送失败';

  @override
  String get doReturned => '退回店铺';

  @override
  String get doDelivered => '标记为已送达';

  @override
  String shipSheetTitle(String order) {
    return '将 $order 标记为已发货';
  }

  @override
  String postponeSheetTitle(String order) {
    return '延期 $order';
  }

  @override
  String failedSheetTitle(String order) {
    return '$order 配送失败';
  }

  @override
  String get courierNameField => '快递员姓名（选填）';

  @override
  String get courierPhoneField => '快递员电话（选填）';

  @override
  String get trackingLinkField => '追踪链接（选填）';

  @override
  String get stageWhy => '原因';

  @override
  String get stageNewDay => '新日期';

  @override
  String get stageTime => '时间';

  @override
  String get stageAnotherDay => '其他日期';

  @override
  String stageSlotFull(String slot) {
    return '$slot · 已满';
  }

  @override
  String get stageNextStep => '下一步';

  @override
  String get stageTeamNote => '团队备注';

  @override
  String get stageTeamNoteHint => '顾客看不到。';

  @override
  String get reasonCustomerAsked => '顾客要求';

  @override
  String get reasonRecipientAway => '收件人不在';

  @override
  String get reasonShopAsked => '店铺要求';

  @override
  String get reasonWeather => '天气';

  @override
  String get reasonWrongAddress => '地址错误或不完整';

  @override
  String get reasonRefused => '收件人拒收';

  @override
  String get reasonUnreachable => '电话联系不上';

  @override
  String get reasonOther => '其他';

  @override
  String get nextRetry => '改日再送';

  @override
  String get nextReturn => '退回店铺';

  @override
  String get nextCancel => '取消订单';

  @override
  String stageCancelRefundsNow(String amount) {
    return '取消后将立即向顾客退款 $amount。';
  }

  @override
  String stageCancelRefundYou(String amount) {
    return '取消后订单将标记为“待退款”：请自行退还 $amount，再标记为已退款。';
  }

  @override
  String get needsRefund => '待退款';

  @override
  String get refundWhyOutside => '该订单为应用外支付：请以同样方式退还。';

  @override
  String get refundWhyProvider => '该支付服务商无法在此退款：请在服务商后台退款。';

  @override
  String needsRefundText(String amount) {
    return '请向顾客退还 $amount，然后标记为已退款。';
  }

  @override
  String refundedAutoText(String amount) {
    return '订单取消时已向顾客退还 $amount。';
  }

  @override
  String refundRecordedText(String name) {
    return '由 $name 标记为已退款。';
  }

  @override
  String get markRefundedButton => '我已退款';

  @override
  String markRefundedTitle(String order) {
    return '将 $order 标记为已退款？';
  }

  @override
  String markRefundedText(String amount) {
    return '仅在您已自行退还 $amount 时操作。系统会通知顾客。';
  }

  @override
  String refundMarkedDone(String order) {
    return '$order：已标记为已退款，顾客已收到通知。';
  }

  @override
  String deliveredConfirmTitle(String order) {
    return '将 $order 标记为已送达？';
  }

  @override
  String get deliveredConfirmText => '订单将完成，并通知顾客。';

  @override
  String stageToldCustomer(String order, String stage) {
    return '$order：$stage。顾客已收到通知。';
  }

  @override
  String stageSaved(String order, String stage) {
    return '$order: $stage.';
  }

  @override
  String stageNewDayLine(String day) {
    return '新日期：$day';
  }

  @override
  String stageNextLine(String step) {
    return '下一步：$step';
  }

  @override
  String stageCourierLine(String name) {
    return '配送员：$name';
  }

  @override
  String get stageChooseDay => '请选择新日期。';

  @override
  String get stageChooseWhy => '请选择原因。';

  @override
  String get stageChooseNext => '请选择下一步。';

  @override
  String get stageWriteNote => '请在备注中填写原因。';

  @override
  String get stAwaitingPayment => '待支付';

  @override
  String get stAccepted => '已接单';

  @override
  String get stReadyForCourier => '等待骑手取餐';

  @override
  String get stPicking => '拣货中';

  @override
  String get stPickedUp => '已取餐';

  @override
  String get stOnTheWay => '运送中';

  @override
  String get stDelivered => '已送达';

  @override
  String get stTurnedDown => '商家拒单';

  @override
  String get stNotDelivered => '无法送达';

  @override
  String get stWaitingCourier => '等待快递员接单';

  @override
  String get stCourierToPickup => '快递员取件途中';

  @override
  String get stForLater => '预约单';

  @override
  String get stBookedLater => '已预约稍后用车';

  @override
  String get stSearching => '正在寻找司机';

  @override
  String get stDriverComing => '司机正在赶来';

  @override
  String get stDriverAtPickup => '司机已到上车点';

  @override
  String get stOnRide => '运送中';

  @override
  String get stNoDriver => '未找到司机';

  @override
  String get csOpen => '新订单';

  @override
  String get csInReview => '审核中';

  @override
  String get csResolved => '已解决';

  @override
  String get csRejected => '已关闭，未退款';

  @override
  String feeDistance(String km) {
    return '距离 $km km';
  }

  @override
  String feeWeight(String kg) {
    return '重量 $kg kg';
  }

  @override
  String feeWeightIncluded(String kg, String included) {
    return '重量 $kg kg（含 $included kg）';
  }

  @override
  String get unlockWithFaceId => '使用 Face ID 解锁';

  @override
  String get unlockWithFace => '刷脸解锁';

  @override
  String get unlockWithFingerprint => '指纹解锁';

  @override
  String get unlockWithPin => '使用手机 PIN 码解锁';

  @override
  String get usePhonePin => '使用手机 PIN 码';

  @override
  String get lockLockedOut => '尝试次数过多。请使用手机 PIN 码，或稍后再试。';

  @override
  String get lockUsePin => '面容和指纹暂时被锁定。请使用手机 PIN 码。';

  @override
  String get lockNotEnrolled => '此手机未设置面容或指纹。请使用手机 PIN 码，或在手机设置中添加。';

  @override
  String get lockNoScreenLock => '此手机没有锁屏。请在手机设置中设置 PIN 码、图案或密码，或退出登录后使用密码。';

  @override
  String get lockUnavailable => '手机目前无法解锁应用。请重试，或退出登录后使用密码。';

  @override
  String get lockHelp => '打开应用或返回应用时需要解锁。多任务界面中会隐藏应用内容。';

  @override
  String get lockTurnOnReason => '开启应用锁';

  @override
  String get lockTurnOffReason => '关闭应用锁';

  @override
  String get lockTurnedOn => '应用锁已开启。';

  @override
  String get lockTurnedOff => '应用锁已关闭。';

  @override
  String get lockNotChanged => '验证不匹配，应用锁未更改。';

  @override
  String get lockAfterTitle => '重新锁定';

  @override
  String get lockImmediately => '立即';

  @override
  String get customersInsights => '顾客';

  @override
  String get productsInsights => '商品';

  @override
  String get reviewsRatings => '评分与评价';

  @override
  String get aCustomer => '一位顾客';

  @override
  String lastOrder(String when) {
    return '上次下单：$when';
  }

  @override
  String get customersLabel => '顾客';

  @override
  String get newCustomers => '新客';

  @override
  String get cameBack => '回头客';

  @override
  String get topCustomers => '最佳顾客';

  @override
  String get noCustomersYet => '此期间还没有顾客。';

  @override
  String get nobodyAway => '这里没有人：大家都还在回来。';

  @override
  String get namesHidden => '姓名仅对有权查看订单的团队成员显示。';

  @override
  String get soldOutTag => '已售罄';

  @override
  String get nothingSoldYet => '此期间还没有售出任何商品。';

  @override
  String get slowMovers => '滞销商品';

  @override
  String get nothingSlow => '所有商品都有销量。';

  @override
  String get runningLow => '库存不足或售罄';

  @override
  String get stockFine => '所有商品库存充足。';

  @override
  String get priceAndStock => '价格、库存和展示';

  @override
  String get priceAndStockHelp => '在商品目录中修改商品';

  @override
  String get averageRating => '平均评分';

  @override
  String get ratingsCount => '评分';

  @override
  String get noReviewsYet => '暂无评分';

  @override
  String get replyInInbox => '在收件箱回复';

  @override
  String get repliedInInbox => '已回复 · 在收件箱查看';

  @override
  String get newCoupon => '新建优惠券';

  @override
  String get newCouponHelp => '按比例或金额优惠的优惠码';

  @override
  String couponSaved(String code) {
    return '优惠码 $code 已生成。';
  }

  @override
  String get couponCode => '验证码';

  @override
  String get percentOff => '按比例优惠';

  @override
  String get amountOff => '按金额优惠';

  @override
  String get percentValueField => '优惠百分比（1–100）';

  @override
  String get amountValueField => '优惠金额';

  @override
  String get newFlashSale => '新建限时秒杀';

  @override
  String get newFlashSaleHelp => '部分商品按比例优惠，立即开始';

  @override
  String flashSaleSaved(String title) {
    return '$title进行中。';
  }

  @override
  String get saleName => '名称';

  @override
  String get saleLasts => '持续时间';

  @override
  String get saleProducts => '促销商品';

  @override
  String get deliveryToday => '今日配送时段';

  @override
  String get slotOpen => '进行中';

  @override
  String get slotClosedToday => '今天暂停配送';

  @override
  String get slotClosed => '今天已关闭：应用不再提供该时段。';

  @override
  String get slotOpened => '已重新开放。';

  @override
  String get busyMode => '忙碌模式';

  @override
  String busyFor(String name) {
    return '$name正忙';
  }

  @override
  String get busyHelp => '暂时不接新订单；顾客能看到恢复时间。';

  @override
  String get takeOrdersNow => '现在接单';

  @override
  String takingOrders(String name) {
    return '$name已恢复接单。';
  }

  @override
  String get takingOrdersShort => '正在接单';

  @override
  String busyUntilShort(String time) {
    return '忙碌至 $time';
  }

  @override
  String get noQuickActions => '您的应用没有快捷操作。';

  @override
  String get goalReached => '目标达成！';

  @override
  String goalProgress(String current, String target) {
    return '$current/$target';
  }

  @override
  String get primeGift => 'Prime · Yallapp 赠送';

  @override
  String primeGiftUntil(String date) {
    return 'Prime · Yallapp 赠送，有效至 $date';
  }

  @override
  String get alertLowStock => '库存不足';

  @override
  String get alertSalesGoal => '销售目标';

  @override
  String goalWhen(String amount, String period) {
    return '每$period $amount';
  }

  @override
  String get periodDay => '天';

  @override
  String get periodWeek => '周';

  @override
  String get periodMonth => '月';

  @override
  String get goalNotSet => '设置每日、每周或每月的金额目标';

  @override
  String get goalPeriodField => '周期';

  @override
  String get thresholdField => '库存剩余多少时提醒我';

  @override
  String get weeklyReport => '邮件周报';

  @override
  String weeklyReportHelp(String email) {
    return '每周一发送至 $email：销售额、订单、热销商品和顾客。';
  }

  @override
  String get primeMoreCustomersHelp => '新客与回头客、最佳顾客、流失顾客';

  @override
  String get primeMoreProductsHelp => '热销商品、滞销商品、库存不足';

  @override
  String get primeMoreReviewsHelp => '全部评分及回复';

  @override
  String get primeMoreActionsHelp => '优惠券、限时秒杀、配送时段、忙碌模式';

  @override
  String get primeGoalsHelp => '设定每日、每周或每月目标，“今日”页面以圆环显示';

  @override
  String get primeWeeklyHelp => '每周一邮件汇总';

  @override
  String get bouquetWrap => '包装';

  @override
  String get bouquetCard => '银行卡';

  @override
  String bouquetMessage(String message) {
    return '贺卡留言：$message';
  }

  @override
  String get cancelPaidText => '系统会通知顾客，商品退回库存。请选择付款的处理方式。';

  @override
  String cancelAndRefund(String amount) {
    return '取消并退款 $amount';
  }

  @override
  String get cancelRefundNow => '将立即通过订单的支付网关退款，并通知顾客。';

  @override
  String get cancelRefundYourself => '此笔付款无法自动退回：订单将显示“待退款”，直到您退款为止。';

  @override
  String get cancelRefundEither => '尽可能通过订单的支付网关退款；否则订单将显示“待退款”，直到您退款为止。';

  @override
  String get cancelWithoutRefund => '取消但不退款';

  @override
  String get cancelWithoutRefundHint => '款项由您保留。之后仍可退款。';

  @override
  String get keepOrder => '保留订单';

  @override
  String get signedNoName => '已署名，未填写姓名';

  @override
  String get ringtones => '铃声';

  @override
  String ringtonesSubtitle(String sound) {
    return '新订单：$sound';
  }

  @override
  String get ringtonesHelp => '选择本机各类通知的提示音。新订单可像来电一样持续响铃，直到您打开。';

  @override
  String get ringSoundsTitle => '提示音';

  @override
  String get ringGroupOrders => '新订单';

  @override
  String get ringGroupOrdersHelp => '商城、餐厅和超市订单，以及等待快递员的配送';

  @override
  String get ringGroupBookings => '新预订';

  @override
  String get ringGroupBookingsHelp => '应用中预约的服务';

  @override
  String get ringGroupCancelled => '已取消订单';

  @override
  String get ringGroupCancelledHelp => '顾客取消的订单';

  @override
  String get ringGroupMessages => '消息与评价';

  @override
  String get ringGroupMessagesHelp => '聊天、提问、评价和投诉';

  @override
  String get ringGroupOther => '其他';

  @override
  String get ringGroupOtherHelp => '付款、构建、提醒和 Yallapp 资讯';

  @override
  String ringtonePlay(String name) {
    return '播放 $name';
  }

  @override
  String get ringtoneStop => '停止';

  @override
  String get ringtoneChosen => '已选';

  @override
  String get ringtonesYours => 'Yallapp 铃声';

  @override
  String get ringtonesOther => '其他';

  @override
  String get ringRingingTitle => '响铃方式';

  @override
  String get ringUntilOpenedOrders => '新订单持续响铃直到打开';

  @override
  String get ringUntilOpenedBookings => '新预订持续响铃直到打开';

  @override
  String get ringUntilOpenedHelp => '声音会重复播放，直到您打开通知或应用。';

  @override
  String get ringForAtMost => '最长响铃';

  @override
  String ringMinutes(String minutes) {
    return '$minutes 分钟';
  }

  @override
  String get ringSoundTitle => '声音和振动';

  @override
  String get ringVibrate => '振动';

  @override
  String get ringAlarmVolume => '按闹钟音量响铃';

  @override
  String get ringAlarmVolumeHelp => '即使通知音量很低，订单提示也很响亮。';

  @override
  String get ringVolume => '应用内音量';

  @override
  String get ringQuietTitle => '免打扰时段';

  @override
  String get ringQuietOn => '免打扰时段';

  @override
  String get ringQuietHelp => '消息和其他通知静音送达。新订单仍会响铃。';

  @override
  String get ringQuietFrom => '寄件人';

  @override
  String get ringQuietTo => '至';

  @override
  String get ringTest => '试听响铃';

  @override
  String get ringTestHelp => '按您选择的铃声和时长，像新订单一样响铃。';

  @override
  String get ringTestNotification => '发送测试通知';

  @override
  String get ringTestNotificationTitle => '测试订单';

  @override
  String get ringTestNotificationBody => '本机收到新订单时就是这个声音。';

  @override
  String get ringTestSent => '已发送。锁定手机即可听到实际效果。';

  @override
  String get ringIphoneNote =>
      '在 iPhone 上，应用关闭时订单最长响铃 25 秒；应用打开时会一直响到您打开订单。手机静音开关和专注模式仍然有效。';

  @override
  String get ringAndroidNote =>
      '如果没有声音，请检查是否已允许 Yallapp Business 发送通知，且手机未开启勿扰模式。';

  @override
  String get ringBannerOrder => '新订单';

  @override
  String get ringBannerBooking => '新预订';

  @override
  String get ringSilence => '静音';

  @override
  String get ringQuietChannel => '已响铃';

  @override
  String get soundChime => 'Yallapp 提示音';

  @override
  String get soundCounterBell => '柜台铃';

  @override
  String get soundKitchenTicket => '厨房出单';

  @override
  String get soundMarimba => '马林巴琴';

  @override
  String get soundHarp => '竖琴';

  @override
  String get soundDigital => '电子哔声';

  @override
  String get soundRushHour => '高峰时刻';

  @override
  String get soundCashDrawer => '收银抽屉';

  @override
  String get soundDoorbell => '门铃';

  @override
  String get soundXylophone => '木琴';

  @override
  String get soundSoftPulse => '柔和脉动';

  @override
  String get soundChirp => '鸟鸣';

  @override
  String get soundSunrise => '日出';

  @override
  String get soundArcade => '街机';

  @override
  String get soundDrop => '水滴';

  @override
  String get soundPop => '气泡';

  @override
  String get soundKnock => '敲门声';

  @override
  String get soundDefault => '手机提示音';

  @override
  String get soundSilent => '静音';

  @override
  String get searchOrdersHint => '订单号、姓名、电话或邮箱';

  @override
  String get noOrdersFound => '没有匹配的订单';

  @override
  String get shippingTitle => '物流';

  @override
  String get shipWithTracking => '标记为已发货';

  @override
  String get shipWithTrackingHelp => '添加承运商和运单信息，顾客会收到包含这些信息的邮件。';

  @override
  String get carrierField => '承运商';

  @override
  String get trackingNumberField => '追踪号或运单号';

  @override
  String get shipNeedsTracking => '请输入追踪号或追踪链接。';

  @override
  String get markShipped => '标记为已发货';

  @override
  String get saveTracking => '保存物流信息';

  @override
  String get changeTracking => '修改物流信息';

  @override
  String get shippedDone => '已标记为发货，已向顾客发送邮件。';

  @override
  String get searchProductsHint => '查找商品';

  @override
  String get noProductsFound => '没有匹配的商品';

  @override
  String get shareOrder => '分享订单';

  @override
  String get copyOrder => '复制详情';

  @override
  String get sendOrderWhatsapp => '通过 WhatsApp 发送';

  @override
  String get orderCopied => '订单详情已复制';

  @override
  String orderTextTitle(String number) {
    return '订单号 $number';
  }

  @override
  String orderTextTotal(String amount) {
    return '合计：$amount';
  }

  @override
  String orderTextName(String name) {
    return '姓名：$name';
  }

  @override
  String orderTextPhone(String phone) {
    return '电话：$phone';
  }

  @override
  String orderTextAddress(String address) {
    return '地址：$address';
  }

  @override
  String orderTextNotes(String notes) {
    return '备注：$notes';
  }

  @override
  String get pushMarketOrder => '新的多商家订单';

  @override
  String get pushMarketOrderHelp => '订单分配给您的某个商家时通知';

  @override
  String get pushCancelled => '已取消订单';

  @override
  String get pushCancelledHelp => '顾客取消外卖或多商家订单时通知';

  @override
  String get pushRingtonesLink => '铃声';

  @override
  String get pushRingtonesLinkHelp => '为每类通知选择声音，新订单可持续响铃直到打开';

  @override
  String get customOrders => '定制订单';

  @override
  String get customOrdersText => '通过应用定制订单表单提交的需求';

  @override
  String get requestStatusNew => '新订单';

  @override
  String get requestStatusQuoted => '已报价';

  @override
  String get requestStatusAccepted => '已接单';

  @override
  String get requestStatusDeclined => '已拒绝';

  @override
  String get requestStatusDone => '已完成';

  @override
  String get requestsOpen => '进行中';

  @override
  String get requestsAll => '全部';

  @override
  String get noRequests => '还没有定制订单';

  @override
  String get noRequestsText => '在 Studio 中为应用添加定制订单页面或表单后，顾客提交的需求会显示在这里。';

  @override
  String get noOpenRequests => '没有待处理的需求';

  @override
  String get requestSomeone => '一位顾客';

  @override
  String requestQuote(String price) {
    return '已报价 $price';
  }

  @override
  String get requestAsked => '顾客的需求';

  @override
  String get requestCustomer => '顾客';

  @override
  String get requestAnswerTitle => '您的回答';

  @override
  String get requestStatusLabel => '当前进度';

  @override
  String requestPrice(String currency) {
    return '价格（$currency）';
  }

  @override
  String get requestPriceHint => '例如 450 或 450.50';

  @override
  String get requestReply => '您的回复';

  @override
  String get requestReplyHint => '价格、工期或提问';

  @override
  String get requestSave => '保存回复';

  @override
  String get requestSaved => '回复已保存。';

  @override
  String requestSentOn(String title, String date) {
    return '$title · $date';
  }

  @override
  String get inboxProductReviews => '商品评价';

  @override
  String onProduct(String product) {
    return '评价商品：$product';
  }

  @override
  String get reviewsWithPhotos => '带图';

  @override
  String get reviewPhotos => '评价附图';

  @override
  String photoNumber(int n) {
    return '照片 $n';
  }

  @override
  String get noProductReviewsText => '购买过商品的顾客可在应用中附图评价。';

  @override
  String get shopWishes => '到货提醒与收藏';

  @override
  String get shopWaiting => '等待到货';

  @override
  String get shopWaitingHint => '到货后，每人会收到一次通知。';

  @override
  String get shopWaitingNone => '目前没有人在等待到货。';

  @override
  String get shopSaved => '加入心愿单';

  @override
  String get shopSavedNone => '还没有顾客收藏商品。';

  @override
  String variationNumber(int id) {
    return '选项 #$id';
  }

  @override
  String get productNoLongerSold => '已停售的商品';

  @override
  String get ringtonesMoney => '金钱与销售';

  @override
  String get soundChaChing => '收款叮当';

  @override
  String get soundCoinDrop => '硬币落下';

  @override
  String get soundTillBell => '收银机与铃铛';

  @override
  String get soundCoinChime => '金币提示音';

  @override
  String get soundSaleJingle => '成交';

  @override
  String get soundPiggyBank => '存钱罐';

  @override
  String get soundReceiptPrinter => '小票打印机';

  @override
  String get ringByValueTitle => '新订单提示音';

  @override
  String get ringSameForEvery => '所有订单使用同一声音';

  @override
  String get ringByValue => '按订单金额';

  @override
  String get ringByValueHelp => '最多 3 个档位，各用不同声音，大额订单一听就知道。';

  @override
  String ringBandUnder(String amount) {
    return '低于 $amount';
  }

  @override
  String ringBandBetween(String from, String to) {
    return '$from至不足 $to';
  }

  @override
  String ringBandFrom(String amount) {
    return '$amount及以上';
  }

  @override
  String get ringBandSound => '此档位的声音';

  @override
  String get ringBandFromTitle => '此档位起始金额';

  @override
  String get ringBandFromHelp => '按店铺货币计算订单总额';

  @override
  String get ringBandFromInvalid => '请输入介于前后档位之间的金额。';

  @override
  String get ringBandAdd => '添加档位';

  @override
  String get ringBandRemove => '删除最后一个档位';

  @override
  String get summarySetting => '当日总结';

  @override
  String summarySettingOn(String time) {
    return '有订单时，每天 $time（店铺时区）发送';
  }

  @override
  String get summarySettingHelp => '今日销售额、订单和热销商品，与上周同一天对比';

  @override
  String summaryTime(String time) {
    return '$time处';
  }

  @override
  String get daySummaryTitle => '当日总结';

  @override
  String get daySummarySales => '销售';

  @override
  String get daySummaryOrders => '订单';

  @override
  String get daySummaryAverage => '客单价';

  @override
  String get daySummaryBest => '热销商品';

  @override
  String get daySummaryNoBest => '暂无';

  @override
  String daySummaryUp(String pct, String day) {
    return '比上$day多 $pct%';
  }

  @override
  String daySummaryDown(String pct, String day) {
    return '比上$day少 $pct%';
  }

  @override
  String daySummarySame(String day) {
    return '与上$day持平';
  }

  @override
  String daySummaryNoCompare(String day) {
    return '上$day无销售，无法对比';
  }

  @override
  String daySummaryLastWeek(String day, String sales, String orders) {
    return '上$day：$sales，$orders 笔订单';
  }

  @override
  String get daySummaryBefore => '前一天';

  @override
  String get daySummaryAfter => '后一天';

  @override
  String get pauseShop => '暂停接收新订单';

  @override
  String get pauseHelp => '顾客会看到您暂不接单以及恢复时间。已下的订单保留。';

  @override
  String get pauseWhich => '哪个门店';

  @override
  String get pauseAllPlaces => '全部';

  @override
  String get pauseHowLong => '暂停多久';

  @override
  String get pauseFor15 => '15 分钟';

  @override
  String get pauseFor30 => '30 分钟';

  @override
  String get pauseFor60 => '1 小时';

  @override
  String get pauseUntilReopen => '直到我恢复';

  @override
  String get pauseReason => '原因（选填）';

  @override
  String get pauseReasonHelp => '顾客可见，例如“礼拜后回来”';

  @override
  String get pauseConfirm => '暂停';

  @override
  String get pausedNow => '已暂停接收新订单';

  @override
  String get pausedShopNow => '暂不接新订单';

  @override
  String pausedPlacesNow(String count) {
    return '$count 个已暂停';
  }

  @override
  String pausedUntil(String time) {
    return '至 $time';
  }

  @override
  String get pausedUntilReopen => '直到您恢复';

  @override
  String pauseReasonShown(String reason) {
    return '顾客看到：$reason';
  }

  @override
  String get pauseMore => '暂停其他门店';

  @override
  String get reopenNow => '立即恢复';

  @override
  String get reopenedNow => '已恢复接单';

  @override
  String newOrderMore(String count) {
    return '还有 $count 项';
  }

  @override
  String get ringFocusTitle => '专注模式下的订单提醒';

  @override
  String get ringFocusHelp =>
      '在 iPhone 上，新订单提醒属于“时效性”通知。要在专注模式或勿扰模式下听到，请在 Yallapp Business 的通知设置中开启“即时通知”，并在专注模式中允许它。';

  @override
  String get ringFocusOpen => '打开通知设置';

  @override
  String get themeTitle => '主题';

  @override
  String get themeDefaultBadge => '默认';

  @override
  String get themeDefaultHelp => '应用当前外观';

  @override
  String get themePharaonic => '法老风';

  @override
  String get themePharaonicHelp => '夜色与金色，配古埃及纹饰';

  @override
  String get themeModeTitle => '浅色或深色';

  @override
  String get themeModeHelp => '每个主题都有浅色和深色两版，均跟随此设置。';

  @override
  String get websiteOrderBadge => '网站';

  @override
  String websiteOrderTitle(String number) {
    return '网站订单 $number';
  }

  @override
  String get websiteOrderHelp => '此订单来自您的网站。请在 WordPress 中修改。';

  @override
  String get websiteOrderInApp => '应用内下单';

  @override
  String websitePaymentMethod(String method) {
    return '支付方式：$method';
  }

  @override
  String get openInWordPress => '在网站中打开';

  @override
  String get websiteOrderHelpStatus =>
      '此订单来自您的网站。可在此更改状态，其他修改请在 WordPress 中进行。';

  @override
  String get markProcessing => '标记为处理中';

  @override
  String get putOnHold => '暂挂';

  @override
  String get websiteCancelText =>
      '网站上也会同步取消，与 WordPress 中一致，商品退回库存。退款请在 WordPress 中操作。';

  @override
  String get boutiquesTitle => '精品店';

  @override
  String get boutiquesCardText => '在您应用中销售的其他店铺';

  @override
  String get boutiquesIntro => '在您应用中销售的其他店铺。各店通过合作伙伴后台管理自己的商品和订单；您从其销售额中收取佣金。';

  @override
  String get boutiqueAdd => '添加精品店';

  @override
  String get boutiquesNone => '还没有精品店';

  @override
  String get boutiquesNoneText => '添加在您应用中销售的店铺。其商品会显示店名，顾客可逐店浏览。';

  @override
  String get boutiqueOpen => '营业中';

  @override
  String get boutiquePaused => '已暂停';

  @override
  String get boutiqueHidden => '已隐藏';

  @override
  String boutiqueShare(String percent) {
    return '您的分成：$percent%';
  }

  @override
  String boutiqueShareFixed(String percent, String fixed) {
    return '您的分成：$percent% + $fixed';
  }

  @override
  String get boutiqueStaffNote =>
      '其员工用邮箱登录合作伙伴后台，只能看到本店的商品和订单。请在管理后台的“商品 › 精品店”中添加员工。';

  @override
  String get boutiqueStatement => '月结单';

  @override
  String get boutiqueStatementHint =>
      '当月已付款且未取消订单中属于该店的部分。应付给精品店的金额为其销售额减去您的佣金。';

  @override
  String get boutiqueMonthPrevious => '上个月';

  @override
  String get boutiqueMonthNext => '下个月';

  @override
  String get boutiqueMonthChoose => '选择月份';

  @override
  String get boutiqueSales => '销售';

  @override
  String get boutiqueCommission => '您的佣金';

  @override
  String get boutiqueNet => '应付精品店';

  @override
  String get boutiqueNoOrders => '本月没有已付款订单。';

  @override
  String boutiqueLineAmounts(String sales, String commission) {
    return '销售额 $sales · 您的佣金 $commission';
  }

  @override
  String get boutiqueNew => '新建精品店';

  @override
  String get boutiqueEdit => '编辑精品店';

  @override
  String get boutiqueFormAbout => '精品店简介';

  @override
  String get boutiqueFormAboutHint => '顾客在应用内该店页面上看到的内容。';

  @override
  String get boutiqueName => '名称';

  @override
  String get boutiqueAbout => '关于';

  @override
  String get boutiquePhone => '手机';

  @override
  String get boutiquePhoneHint => '仅您和团队可见，顾客看不到。';

  @override
  String get boutiqueArea => '区域';

  @override
  String get boutiqueAreaHint => '所在区或城市，显示在店名下方。';

  @override
  String get boutiquePictures => '图片';

  @override
  String get boutiqueLogo => '标志';

  @override
  String get boutiqueCover => '封面';

  @override
  String get boutiqueNoPicture => '暂无';

  @override
  String get boutiquePicturesNote => '请在管理后台的“商品 › 精品店”中添加或更换标志和封面。';

  @override
  String get boutiqueCommissionHint => '从每笔订单中属于该店的部分抽取，不超过该部分金额。与精品店在应用外结算。';

  @override
  String get boutiqueShareField => '您的分成（%）';

  @override
  String get boutiqueShareFieldHint => '0 到 50。';

  @override
  String get boutiqueFixed => '每单固定金额';

  @override
  String boutiqueFixedIn(String currency) {
    return '每单固定金额（$currency）';
  }

  @override
  String get boutiqueFixedHint => '在分成基础上加收。留空表示不加收。';

  @override
  String get boutiqueInTheApp => '在应用中';

  @override
  String get boutiqueActive => '在应用中显示';

  @override
  String get boutiqueActiveHint => '隐藏后：其页面和商品不可见，员工无法登录。';

  @override
  String get boutiquePauseIt => '暂停营业';

  @override
  String get boutiquePauseHint => '恢复前不销售其商品。';

  @override
  String get boutiquePosition => '列表排序';

  @override
  String get boutiquePositionHint => '数字小的排在前面。留空排在最后。';

  @override
  String get boutiqueSave => '保存精品店';

  @override
  String get boutiqueAdded => '精品店已添加。请在管理后台添加其员工，以便他们登录合作伙伴后台。';

  @override
  String get boutiquePlanNeeded => '精品店功能包含在多商家套餐中。';

  @override
  String get boutiqueNameRequired => '请输入精品店名称。';

  @override
  String get boutiqueShareInvalid => '请输入 0 到 50% 的分成。';

  @override
  String get boutiqueFixedInvalid => '请输入金额，例如 10 或 10.50。';

  @override
  String get boutiquePhoneInvalid => '请输入电话号码，或留空。';

  @override
  String get boutiquePositionInvalid => '请输入从 0 起的整数。';

  @override
  String get tmTeam => 'Yallapp 团队';

  @override
  String get tmTeamText => '客户、付款、构建和邮件';

  @override
  String get tmMyApp => '我的应用';

  @override
  String get tmMyAppText => '切换到您的应用端';

  @override
  String get tmRole_owner => '店主';

  @override
  String get tmRole_admin => '管理员';

  @override
  String get tmRole_support => '客服';

  @override
  String get tmRole_viewer => '只读成员';

  @override
  String get tmHome => '首页';

  @override
  String get tmMail => '邮箱';

  @override
  String get tmClients => '客户';

  @override
  String get tmWork => '公司';

  @override
  String tmHello(String name) {
    return '您好，$name';
  }

  @override
  String get tmPaidToday => '今日收款';

  @override
  String get tmPaidNothing => '暂无';

  @override
  String tmMonthTotal(String amount) {
    return '本月：$amount';
  }

  @override
  String tmLastMonths(String currency) {
    return '近 12 个月收款（$currency）';
  }

  @override
  String get tmNewToday => '今日新客户';

  @override
  String tmThisWeek(String count) {
    return '本周 $count 个';
  }

  @override
  String get tmBuildsWeek => '本周构建';

  @override
  String tmBuildsFailedCount(String count) {
    return '$count 个未完成';
  }

  @override
  String get tmBuildsAllGood => '无失败';

  @override
  String get tmWaiting => '等待团队处理';

  @override
  String get tmNothingWaits => '暂无待办';

  @override
  String get tmWait_clients => '待激活客户';

  @override
  String get tmWait_alerts => '未处理提醒';

  @override
  String get tmWait_publishing => '待发布应用';

  @override
  String get tmWait_calls => '待确认通话';

  @override
  String get tmWait_failed_builds => '未完成的构建';

  @override
  String get tmWait_contracts => '待签合同';

  @override
  String get tmWait_addon_tasks => '待完成的增值服务';

  @override
  String get tmWait_market_reviews => '待审核模板';

  @override
  String get tmWait_payouts => '打款与支票';

  @override
  String get tmWait_deletions => '账户删除请求';

  @override
  String get tmWait_deleted_apps => '已删除的应用';

  @override
  String get tmLatest => '最新动态';

  @override
  String get tmNews_client => '新客户';

  @override
  String get tmNews_payment => '支付';

  @override
  String get tmNews_build_ready => '构建完成';

  @override
  String get tmNews_build_failed => '构建未完成';

  @override
  String get tmClientSearch => '姓名、电话、邮箱、网站或应用';

  @override
  String get tmAll => '全部';

  @override
  String get tmGroup_waiting => '待激活';

  @override
  String get tmGroup_renew => '即将续订';

  @override
  String get tmGroup_expired => '已到期';

  @override
  String get tmGroup_suspended => '已停用';

  @override
  String get tmGroup_live => '在线';

  @override
  String get tmNoClients => '这里没有客户';

  @override
  String tmClientSince(String date) {
    return '自 $date起';
  }

  @override
  String get tmLifetime => '终身';

  @override
  String tmEndedOn(String date) {
    return '$date 到期';
  }

  @override
  String tmEndsOn(String date) {
    return '有效期至 $date';
  }

  @override
  String get tmNoPlan => '尚无套餐';

  @override
  String tmSeen(String when) {
    return '上次在线：$when';
  }

  @override
  String get tmNeverSeen => '尚未登录过';

  @override
  String get tmClientApps => '应用';

  @override
  String get tmClientNoApps => '还没有应用。';

  @override
  String get tmPayments => '发放记录';

  @override
  String get tmNoPayments => '暂无付款';

  @override
  String get tmHappened => '操作记录';

  @override
  String get tmTeamNote => '团队备注';

  @override
  String get tmOpenSite => '网站';

  @override
  String get tmPay_paid => '付费';

  @override
  String get tmPay_pending => '未完成';

  @override
  String get tmPay_failed => '失败';

  @override
  String get tmRenewal => '续订';

  @override
  String get tmBankTransfer => '银行转账';

  @override
  String get tmBuilds => '构建版本';

  @override
  String get tmBuild_queued => '待接单';

  @override
  String get tmBuild_building => '构建中';

  @override
  String get tmBuild_ready => '已备好';

  @override
  String get tmBuild_failed => '未完成';

  @override
  String get tmNoBuilds => '这里没有构建';

  @override
  String get tmBuildStopped => '已停滞：数小时没有进展。';

  @override
  String get tmBuildClose => '标记为未完成';

  @override
  String get tmBuildCloseText => '客户会收到邮件，并可重新发起。';

  @override
  String get tmPublishing => '发布';

  @override
  String get tmInProgress => '进行中';

  @override
  String get tmLiveEverywhere => '在线';

  @override
  String get tmNoPublishing => '这里没有应用';

  @override
  String get tmPub_waiting_client => '等待客户';

  @override
  String get tmPub_accounts_ready => '待发送';

  @override
  String get tmPub_submitted => '已提交';

  @override
  String get tmPub_in_review => '审核中';

  @override
  String get tmPub_live => '在线';

  @override
  String get tmPub_rejected => '已拒绝';

  @override
  String get tmTeamNotes => '团队备注';

  @override
  String get tmTeamNotesHelp => '客户永远看不到。';

  @override
  String get tmHistory => '记录';

  @override
  String get tmPubChangeOnWebsite => '状态请在网站管理后台更改：每次更改都会向客户发送邮件。';

  @override
  String get tmAlerts => '提醒';

  @override
  String get tmNoAlerts => '暂无需要查看的内容';

  @override
  String get tmAlertDone => '完成';

  @override
  String get tmAlertClosed => '最近关闭';

  @override
  String get tmCalls => '通话';

  @override
  String get tmNoCalls => '没有通话请求';

  @override
  String get tmCall_requested => '待确认';

  @override
  String get tmCall_confirmed => '已确认';

  @override
  String get tmCall_moved => '已改期';

  @override
  String tmCallWith(String name) {
    return '服务人员：$name';
  }

  @override
  String get tmCallConfirm => '确认';

  @override
  String get tmCallMove => '其他时间';

  @override
  String get tmCallCancel => '取消通话';

  @override
  String get tmReviews => '评价';

  @override
  String get tmReviewsHelp => '网站首页上的客户评价。';

  @override
  String get tmNoReviews => '还没有评价';

  @override
  String get tmShown => '首页展示';

  @override
  String get tmInbox => '收件箱';

  @override
  String get tmFolder_archive => '归档';

  @override
  String get tmFolder_sent => '已发送';

  @override
  String get tmFolder_trash => '已删除';

  @override
  String get tmDrafts => '草稿';

  @override
  String get tmAllMailboxes => '全部邮箱';

  @override
  String get tmUnreadOnly => '未读';

  @override
  String get tmMineOnly => '我的';

  @override
  String tmMailSearch(String days) {
    return '搜索最近 $days 天';
  }

  @override
  String get tmNoMail => '这里没有邮件';

  @override
  String get tmNoMailText => '新邮件到达一两分钟后会显示在这里。';

  @override
  String get tmNoMailboxes => '还没有邮箱';

  @override
  String get tmNoMailboxesText => '连接您自己的邮箱，或请团队所有者给您分配团队邮箱。';

  @override
  String get tmConnectMailbox => '连接邮箱';

  @override
  String tmMailboxNeedsPassword(String name) {
    return '$name需要密码';
  }

  @override
  String tmMailboxTrying(String name) {
    return '无法连接 $name，系统会自动重试。';
  }

  @override
  String get tmFix => '修复';

  @override
  String get tmNewEmail => '写邮件';

  @override
  String get tmNoSubject => '（无主题）';

  @override
  String get tmArchived => '已归档';

  @override
  String get tmTrashed => '已删除';

  @override
  String get tmMovedBack => '已移回收件箱';

  @override
  String get tmUndo => '撤销';

  @override
  String tmAssignedTo(String name) {
    return '给$name';
  }

  @override
  String tmAnsweredBy(String name) {
    return '由 $name 回复';
  }

  @override
  String get tmMarkUnread => '标记为未读';

  @override
  String get tmToInbox => '移至收件箱';

  @override
  String get tmAssign => '由谁处理';

  @override
  String get tmAssignNobody => '无人';

  @override
  String get tmReply => '回复';

  @override
  String get tmReplyAll => '回复全部';

  @override
  String get tmForward => '转发';

  @override
  String get tmContinueDraft => '继续写回复';

  @override
  String tmWriting(String name) {
    return '$name 正在撰写回复';
  }

  @override
  String tmTo(String names) {
    return '收件人：$names';
  }

  @override
  String tmCopy(String names) {
    return '抄送：$names';
  }

  @override
  String tmSentFrom(String person, String mailbox) {
    return '$person 通过 $mailbox';
  }

  @override
  String get tmSending => '发送中';

  @override
  String get tmNotSent => '未发送';

  @override
  String get tmAsDesigned => '查看原版排版';

  @override
  String get tmLongCut => '内容超出了我们的保存长度。其余部分请在网页邮箱中查看。';

  @override
  String get tmPicturesBlocked => '图片已隐藏：加载图片会让发件人知道您打开了邮件。';

  @override
  String get tmShowPictures => '显示图片';

  @override
  String get tmAttachmentGone => '已保存在您邮箱的“已发送”文件夹中。';

  @override
  String get tmFrom => '寄件人';

  @override
  String get tmToField => '至';

  @override
  String get tmCc => '抄送';

  @override
  String tmHiddenCopy(String names) {
    return '密送：$names';
  }

  @override
  String get tmBcc => '密送';

  @override
  String get tmAddCopy => '添加抄送';

  @override
  String get tmAddressesHint => '多个地址请用逗号分隔';

  @override
  String get tmSubject => '主题';

  @override
  String get tmBody => '撰写邮件';

  @override
  String get tmSignature => '签名';

  @override
  String get tmReadyAnswers => '快捷回复';

  @override
  String get tmAttachPhoto => '添加照片';

  @override
  String get tmAttachLimit => '附件过大：总计最多 4 MB。';

  @override
  String get tmForwardFiles => '含附件';

  @override
  String get tmDraftSaved => '草稿已保存';

  @override
  String get tmSent => '已发送';

  @override
  String tmAddressWrong(String address) {
    return '请检查此地址：$address';
  }

  @override
  String get tmAddressMissing => '请输入收件人。';

  @override
  String get tmBodyMissing => '请先撰写邮件内容。';

  @override
  String get tmAnsweredMeanwhile => '已有人回复';

  @override
  String get tmAnsweredMeanwhileText => '在您撰写期间，团队中有人回复了此会话。请先阅读，或仍然发送您的回复。';

  @override
  String get tmReadFirst => '查看';

  @override
  String get tmSendAnyway => '仍然发送';

  @override
  String get tmNoDrafts => '没有草稿';

  @override
  String get tmDeleteDraft => '要删除此草稿吗？';

  @override
  String get tmNoTemplates => '还没有快捷回复';

  @override
  String get tmNoTemplatesText => '团队常发的内容，撰写时一点即用。';

  @override
  String get tmTemplateNew => '新建快捷回复';

  @override
  String get tmTemplateName => '名称';

  @override
  String get tmTemplateText => '文字';

  @override
  String get tmTemplateDelete => '要删除此快捷回复吗？';

  @override
  String get tmMailboxes => '邮箱管理';

  @override
  String tmMailboxesHelp(String days) {
    return '我们保留最近 $days 天的文字内容；全部邮件仍保存在邮件服务器上。';
  }

  @override
  String get tmTeamBoxes => '团队邮箱';

  @override
  String get tmOwnBoxes => '您自己的邮箱';

  @override
  String get tmOwnBoxesHelp => '仅您可阅读。团队所有者可看到邮箱已连接。';

  @override
  String get tmOtherBoxes => '其他成员的个人邮箱';

  @override
  String get tmOtherBoxesHelp => '仅本人可阅读。您可以移除。';

  @override
  String get tmAddTeamBox => '添加团队邮箱';

  @override
  String get tmAddOwnBox => '登录您的邮箱';

  @override
  String get tmBoxConnected => '已连接';

  @override
  String get tmBoxFirstCheck => '首次检查';

  @override
  String get tmBoxOff => '已关闭';

  @override
  String get tmBoxNeedsPassword => '需要密码';

  @override
  String get tmBoxTrying => '正在重试';

  @override
  String get tmBoxUsers => '使用者';

  @override
  String get tmBoxOwnersOnly => '仅所有者';

  @override
  String get tmBoxOwnersAlways => '团队所有者可使用所有团队邮箱。';

  @override
  String get tmBoxEdit => '邮箱';

  @override
  String get tmBoxHost => '邮箱托管商';

  @override
  String get tmBoxHost_cpanel => 'cPanel 主机';

  @override
  String get tmBoxHost_other => '其他';

  @override
  String get tmBoxHint_cpanel =>
      '服务器名称见 cPanel › Email Accounts › Connect Devices。';

  @override
  String get tmBoxHint_app => '需要应用专用密码，而非您的常用密码。';

  @override
  String get tmBoxHint_other =>
      '无法连接 Microsoft 365 和 Outlook.com：它们已不支持在此使用密码登录。';

  @override
  String get tmBoxAddress => '邮箱地址';

  @override
  String get tmBoxName => '显示名称';

  @override
  String get tmBoxPasswordKeep => '留空则保留已保存的内容。';

  @override
  String get tmBoxPasswordSafe => '加密保存，任何人都无法读取。';

  @override
  String get tmBoxServers => '服务器';

  @override
  String get tmBoxIncoming => '收件服务器（IMAP）';

  @override
  String get tmBoxOutgoing => '发件服务器（SMTP）';

  @override
  String get tmBoxOutgoingHint => '留空：与收件服务器相同。';

  @override
  String get tmBoxPort => '端口';

  @override
  String get tmBoxUsername => '用户名';

  @override
  String get tmBoxUsernameHint => '留空：使用完整地址。';

  @override
  String get tmBoxColour => '颜色';

  @override
  String tmBoxColourNumber(String number) {
    return '颜色 $number';
  }

  @override
  String get tmBoxTest => '测试连接';

  @override
  String get tmBoxTestOk => '两个服务器均连接成功。';

  @override
  String tmBoxReading(String result) {
    return '收件：$result';
  }

  @override
  String tmBoxSendingResult(String result) {
    return '发件：$result';
  }

  @override
  String get tmBoxConnect => '连接';

  @override
  String get tmBoxMade => '已连接，邮件正在同步。';

  @override
  String get tmBoxTryAgain => '立即重试';

  @override
  String get tmBoxTurnOff => '关闭';

  @override
  String get tmBoxTurnOn => '开启';

  @override
  String get tmBoxRemove => '从 Yallapp 移除';

  @override
  String tmBoxRemoveTitle(String address) {
    return '要移除 $address 吗？';
  }

  @override
  String get tmBoxRemoveText => '邮件仍保留在其服务器上。此处的草稿和回复记录将被删除。';

  @override
  String get tmFilter => '筛选';

  @override
  String get tmNext => '下一步';

  @override
  String get tmNotifications => '通知';

  @override
  String get tmNotifyKinds => '通知我以下内容';

  @override
  String get tmKind_mail => '新邮件';

  @override
  String get tmKind_new_client => '新客户';

  @override
  String get tmKind_payment => '发放记录';

  @override
  String get tmKind_build_failed => '未完成的构建';

  @override
  String get tmKind_publishing => '待发布应用';

  @override
  String get tmKind_alert => '提醒';

  @override
  String get tmKind_call => '客户请求的通话';

  @override
  String get tmNotifyBoxes => '来自以下邮箱的邮件';

  @override
  String get tmQuiet => '免打扰时段';

  @override
  String tmQuietText(String from, String to) {
    return '$from至$to期间不发送通知。';
  }

  @override
  String get tmQuietOff => '全天接收通知。';

  @override
  String get tmQuietFrom => '寄件人';

  @override
  String get tmQuietTo => '至';

  @override
  String get copyNumber => '复制号码';

  @override
  String get numberCopied => '号码已复制';

  @override
  String get copyAll => '全部复制';

  @override
  String get allCopied => '姓名、号码和地址已复制';

  @override
  String get printOrder => '打印订单';

  @override
  String get printCard => '打印礼品贺卡';

  @override
  String get chooseCard => '选择卡片';

  @override
  String get cardOccasions => '场合';

  @override
  String get printThisCard => '打印此卡片';

  @override
  String get printUnavailable => '此手机目前无法打印。';

  @override
  String get openProduct => '打开商品';

  @override
  String get showEverything => '全部显示';

  @override
  String get showLess => '收起';

  @override
  String get copyCard => '复制留言';

  @override
  String get cardCopied => '留言已复制';

  @override
  String orderTextCard(String message) {
    return '礼品卡留言：$message';
  }

  @override
  String get realtyClients => '客户';

  @override
  String get realtyNewToday => '今日新客户';

  @override
  String get realtyDay => '今日';

  @override
  String get realtyAll => '全部客户';

  @override
  String get realtyLate => '尚未联系';

  @override
  String get realtyVisits => '看房';

  @override
  String get realtyDue => '今日需联系';

  @override
  String get realtyNothing => '没有待办事项';

  @override
  String get realtyNothingText => '新客户、看房和今天要打的电话会显示在这里。';

  @override
  String get realtyNoClients => '这里没有客户';

  @override
  String get realtyOpen => '跟进中';

  @override
  String get realtyStageNew => '新客户';

  @override
  String get realtyStageContacted => '已联系';

  @override
  String get realtyStageViewing => '看房';

  @override
  String get realtyStageNegotiation => '洽谈';

  @override
  String get realtyStageWon => '已成交';

  @override
  String get realtyStageLost => '已流失';

  @override
  String get realtyAdd => '添加客户';

  @override
  String get realtyName => '姓名';

  @override
  String get realtyPhone => '电话';

  @override
  String get realtyFrom => '来源';

  @override
  String get realtyFromPhone => '来电';

  @override
  String get realtyFromWalkIn => '到店';

  @override
  String get realtyFromReferral => '他人推荐';

  @override
  String get realtyFromAd => '广告';

  @override
  String get realtyFromOther => '其他';

  @override
  String get realtyAsks => '需求';

  @override
  String realtyAdded(String name) {
    return '已添加$name';
  }

  @override
  String get realtySaid => '沟通情况';

  @override
  String get realtyHow => '结果如何？';

  @override
  String get realtyInterested => '有意向';

  @override
  String get realtyThinking => '考虑中';

  @override
  String get realtyNoAnswer => '无人接听';

  @override
  String get realtyNotInterested => '无意向';

  @override
  String get realtyWhatSaid => '沟通内容';

  @override
  String get realtyNext => '下次联系';

  @override
  String get realtyInHour => '一小时后';

  @override
  String get realtyTomorrow => '明天';

  @override
  String get realtyIn3Days => '3天后';

  @override
  String get realtyInWeek => '一周后';

  @override
  String get realtyPickTime => '其他时间';

  @override
  String get realtyKept => '已保存到记录';

  @override
  String realtyMoved(String name, String stage) {
    return '$name：$stage';
  }

  @override
  String realtyWonTitle(String name) {
    return '$name已购买？';
  }

  @override
  String get realtyWonText => '其房源将标记为已售。';

  @override
  String realtyLostTitle(String name) {
    return '$name不再继续？';
  }

  @override
  String get realtyLostWhy => '原因（选填）';

  @override
  String get realtyTheirUnit => '意向房源';

  @override
  String get realtyDropUnit => '另选';

  @override
  String get realtySuits => '适合的房源';

  @override
  String get realtyPick => '选择';

  @override
  String get realtyOver => '略超预算';

  @override
  String get realtyAddVisit => '添加看房';

  @override
  String get realtyVisitWhat => '看哪里';

  @override
  String get realtyVisitWhen => '时间';

  @override
  String get realtyVisitSave => '确认看房';

  @override
  String get realtyVisitSaved => '看房已确认';

  @override
  String get realtyConfirm => '确认';

  @override
  String get realtyCame => '已到访';

  @override
  String get realtyMissed => '未到访';

  @override
  String get realtyCancelVisit => '取消看房';

  @override
  String get realtyCancelVisitText => '客户会在应用中收到通知。';

  @override
  String get realtyWish => '找什么';

  @override
  String get realtyContracts => '合同';

  @override
  String get realtyAgent => '跟进人';

  @override
  String get realtyGive => '转给他人';

  @override
  String get realtyNote => '写备注';

  @override
  String get realtyOffice => '公司';

  @override
  String get realtyProjects => '项目';

  @override
  String get realtyProperties => '单独房产';

  @override
  String get realtyEverything => '全部';

  @override
  String get realtyFree => '可售';

  @override
  String get realtyHeld => '暂留';

  @override
  String get realtyReserved => '已预订';

  @override
  String get realtySoldUnits => '已售';

  @override
  String get realtyNoUnits => '这里没有房源';

  @override
  String get realtyFindUnit => '房号或名称';

  @override
  String get realtyNoContracts => '这里没有合同';

  @override
  String get realtyDraft => '草稿';

  @override
  String get realtySent => '已发送';

  @override
  String get realtySigned => '已签署';

  @override
  String get realtyCancelled => '已取消';

  @override
  String realtyDueSoon(String days) {
    return '$days 天内到期';
  }

  @override
  String get realtyLateMoney => '逾期';

  @override
  String get realtyPaymentsDue => '应收款';

  @override
  String get realtyPayments => '付款';

  @override
  String get realtyPaid => '已付';

  @override
  String get realtyLeft => '剩余';

  @override
  String get realtyCommission => '佣金';

  @override
  String get realtyCommissionsDue => '待付佣金';

  @override
  String get realtyClientPage => '打开客户';

  @override
  String get realtyTerms => '条款';

  @override
  String get realtyReport => '报表';

  @override
  String get realtyReportHelp => '销售、团队和客户来源';

  @override
  String get realtySeeApp => '查看应用';

  @override
  String get realtyThisMonth => '本月';

  @override
  String get realtyLastMonth => '上月';

  @override
  String get realtyQuarter => '3个月';

  @override
  String get realtyYear => '今年';

  @override
  String get realtyNewClients => '新客户';

  @override
  String get realtySoldFor => '销售额';

  @override
  String get realtyTeam => '团队';

  @override
  String get realtySources => '客户来源';

  @override
  String realtyBought(String count) {
    return '$count 人已购买';
  }

  @override
  String get realtyNoReport => '此期间暂无数据';

  @override
  String get realtyAddProject => '添加项目';

  @override
  String get realtyAddProperty => '添加房产';

  @override
  String get realtyAddUnit => '添加单元';

  @override
  String get realtyEditProject => '修改项目';

  @override
  String get realtyDetails => '详情和照片';

  @override
  String get realtyPrices => '价格和付款';

  @override
  String get realtyModels => '户型';

  @override
  String get realtyUnits => '单元';

  @override
  String get realtyInApp => '在应用中显示';

  @override
  String get realtyInAppText => '打开后，大家立即可以看到。';

  @override
  String get realtyProjectName => '项目名称';

  @override
  String get realtyCity => '城市或区域';

  @override
  String get realtyAddress => '地址';

  @override
  String get realtyHandover => '交付';

  @override
  String get realtyReadyNow => '现房';

  @override
  String get realtyPickMonth => '选择月份';

  @override
  String get realtyAbout => '描述';

  @override
  String get realtyFeatures => '特色';

  @override
  String get realtyFeaturesHint => '每行一个。';

  @override
  String get realtyPhotos => '照片';

  @override
  String get realtyCover => '封面';

  @override
  String get realtyAddPhotos => '添加照片';

  @override
  String get realtyMakeCover => '设为封面';

  @override
  String get realtyRemove => '移除';

  @override
  String realtyPerMetre(String currency) {
    return '每平方米价格（$currency）';
  }

  @override
  String realtyPerFoot(String currency) {
    return '每平方英尺价格（$currency）';
  }

  @override
  String get realtyFloorPercent => '每层加价（%）';

  @override
  String get realtyPriceHelp => '生成单元时按面积和楼层计算价格。如需自行填写，请留空。';

  @override
  String get realtyInstalments => '分期付款';

  @override
  String get realtyCash => '一次付清';

  @override
  String get realtyDownPercent => '首付（%）';

  @override
  String get realtyYears => '分几年';

  @override
  String get realtyEvery => '付款间隔';

  @override
  String get realtyMonth1 => '1个月';

  @override
  String get realtyMonths6 => '6个月';

  @override
  String get realtyMonths12 => '1年';

  @override
  String get realtyAddModel => '添加户型';

  @override
  String get realtyModelsHelp => '户型是项目中重复的住宅：面积、房间和照片只需填写一次。';

  @override
  String get realtyBedrooms => '卧室';

  @override
  String get realtyBathrooms => '卫生间';

  @override
  String realtyArea(String unit) {
    return '面积（$unit）';
  }

  @override
  String get realtyMakeUnits => '生成单元';

  @override
  String get realtyMakeText => '填写楼层数和每层户数，即可生成带编号和价格的单元。';

  @override
  String get realtyBuildings => '楼栋';

  @override
  String realtyBuildingN(String letter) {
    return '$letter栋';
  }

  @override
  String get realtyAddBuilding => '再加一栋';

  @override
  String get realtyFloors => '楼层数';

  @override
  String get realtyPerFloor => '每层住宅';

  @override
  String realtyHomeN(String n) {
    return '第$n户';
  }

  @override
  String get realtyAddHome => '再加一户';

  @override
  String get realtyNoModel => '无户型';

  @override
  String get realtyGroundHomes => '底层有住宅';

  @override
  String get realtyRemake => '重新生成';

  @override
  String get realtyRemakeText => '现有单元及您的修改都会被替换。';

  @override
  String get realtyRemakeTaken => '部分单元已预留或售出，无法重新生成。请在单元页面修改。';

  @override
  String get realtyDeleteProject => '删除项目';

  @override
  String get realtyDeleteProjectText => '其所有单元也会被删除，且无法恢复。';

  @override
  String realtyDeleteTitle(String name) {
    return '删除$name？';
  }

  @override
  String get realtyNoUndo => '此操作无法撤销。';

  @override
  String get realtyDelete => '删除';

  @override
  String get realtyUnitCode => '单元号';

  @override
  String get realtyReference => '编号';

  @override
  String get realtyTitle => '标题';

  @override
  String get realtyType => '类型';

  @override
  String realtyPrice(String currency) {
    return '价格（$currency）';
  }

  @override
  String get realtyAskPrice => '留空则显示“询价”。';

  @override
  String get realtyFloor => '楼层';

  @override
  String get realtyForSale => '出售';

  @override
  String get realtyForRent => '出租';

  @override
  String get realtyOfficeNote => '您的备注';

  @override
  String get realtyOfficeNoteHint => '仅您的团队可见。';

  @override
  String get realtyHoldUnit => '暂停销售';

  @override
  String get realtyFromModel => '留空的内容将取自户型。';

  @override
  String get realtyEditClient => '修改资料';

  @override
  String get realtyEmail => '邮箱';

  @override
  String get realtyWants => '想要';

  @override
  String get realtyBuy => '购买';

  @override
  String get realtyRent => '租赁';

  @override
  String realtyBudgetFrom(String currency) {
    return '预算下限（$currency）';
  }

  @override
  String realtyBudgetTo(String currency) {
    return '预算上限（$currency）';
  }

  @override
  String get realtyBedroomsLeast => '卧室，至少';

  @override
  String realtyAreaLeast(String unit) {
    return '面积，至少（$unit）';
  }

  @override
  String get realtyAnythingElse => '其他';

  @override
  String get realtyDeleteClient => '删除客户';

  @override
  String get realtyDeleteClientText => '其全部历史记录也会被删除，且无法恢复。';

  @override
  String get realtyWriteContract => '起草合同';

  @override
  String realtyAgreedPrice(String currency) {
    return '成交价（$currency）';
  }

  @override
  String realtyDown(String currency) {
    return '首付（$currency）';
  }

  @override
  String get realtyYearsHint => '一次付清请填0。';

  @override
  String get realtyStarts => '首次付款日';

  @override
  String get realtyCommissionPercent => '佣金（%）';

  @override
  String get realtyContractHelp => '付款计划会自动计算。发送前无人可见。';

  @override
  String get realtySendContract => '发送到客户的应用';

  @override
  String get realtyContractSent => '已发送给客户';

  @override
  String get realtyNoApp => '该客户尚未登录您的应用，无法发送。请让客户在纸上签字，或用手机号登录。';

  @override
  String get realtySignPaper => '已纸质签署';

  @override
  String get realtySignText => '该单元将标记为已售。';

  @override
  String get realtyEditContract => '修改合同';

  @override
  String get realtyEditSent => '客户已收到此合同。修改后请重新发送。';

  @override
  String get realtyCancelContract => '取消合同';

  @override
  String realtyCancelContractTitle(String number) {
    return '取消合同$number？';
  }

  @override
  String get realtyGotIt => '标记为已收款';

  @override
  String get realtyNotGot => '实际未收到';

  @override
  String get realtyPaidToThem => '标记为已支付';

  @override
  String get realtyNotPaid => '实际未支付';

  @override
  String get realtyLeaveTitle => '不保存就离开？';

  @override
  String get realtyLeave => '离开';

  @override
  String get contractTitle => '与 Yallapp 的合同';

  @override
  String get contractCard => '请阅读并同意您的合同';

  @override
  String get contractOverdue => '一周期限已到';

  @override
  String get contractWeekText => '一周内一切照常使用。之后需同意合同才能打开应用。';

  @override
  String get contractBlockedText => '同意合同后即可继续使用。您自己的应用和顾客不受影响。';

  @override
  String get contractLater => '稍后';

  @override
  String get contractAgree => '同意并签署';

  @override
  String get contractNone => '暂无合同';

  @override
  String get contractSigned => '已签署';

  @override
  String get contractOpenCopy => '打开已签署的副本';

  @override
  String contractCodeText(String email) {
    return '为确认是您本人，将向 $email 发送 6 位验证码。';
  }

  @override
  String get contractSendCode => '发送验证码';

  @override
  String get contractCode => '验证码';

  @override
  String get contractCodeAgain => '重新发送验证码';

  @override
  String get contractConfirm => '确认';

  @override
  String get contractName => '您的全名';

  @override
  String get contractRole => '您在企业中的职务';

  @override
  String get contractRoleHint => '例如所有者或经理。';

  @override
  String get contractSignature => '您的签名';

  @override
  String get contractSignHere => '请用手指在此签名。';

  @override
  String get contractRead => '我已阅读并同意合同';

  @override
  String get contractNameMissing => '请填写您的全名。';

  @override
  String get contractRoleMissing => '请填写您的职务。';

  @override
  String get contractAgreeMissing => '请勾选表示同意。';

  @override
  String get contractSignatureMissing => '请画出您的签名。';

  @override
  String get contractThanks => '已签署。副本将发送到您的邮箱。';

  @override
  String get tmContracts => '合同';

  @override
  String get tmContractLate => '已逾期';

  @override
  String get tmContractShown => '一周期限内';

  @override
  String get tmContractNotShown => '尚未查看';

  @override
  String get tmContractNone => '暂无合同';

  @override
  String get tmContractSigned => '已同意';

  @override
  String tmContractSignedOn(String date) {
    return '$date 签署';
  }

  @override
  String tmContractUntil(String date) {
    return '截止 $date';
  }

  @override
  String get allDetails => '全部详情';

  @override
  String get allSettings => '所有设置';

  @override
  String get allSettingsText => '控制台的所有页面，都在应用中。';

  @override
  String get adminPages => '完整管理后台';

  @override
  String get adminPagesText => '客户、资金、内容和设置，按您的角色显示。';

  @override
  String get viewOnly => '仅可查看';

  @override
  String get okAction => '好';

  @override
  String get manageText => '添加、修改和删除应用内容，并进行设置。';

  @override
  String get manageTitle => '管理';

  @override
  String get manageEmpty => '这里还没有可管理的内容。';

  @override
  String get manageContent => '应用内容';

  @override
  String get manageRequests => '来自顾客';

  @override
  String get addNew => '添加';

  @override
  String get changeOrder => '调整顺序';

  @override
  String get orderDone => '完成';

  @override
  String get moveUp => '上移';

  @override
  String get moveDown => '下移';

  @override
  String get chooseFromList => '从列表中选择一项，在此查看。';

  @override
  String get nothingFound => '未找到结果';

  @override
  String get nothingYet => '这里还没有内容';

  @override
  String get filterAll => '全部';

  @override
  String deleteEntryTitle(String name) {
    return '删除$name？';
  }

  @override
  String get deleteEntryText => '将立即从应用中移除，且无法恢复。';

  @override
  String get entryDeleted => '已删除';

  @override
  String get webLink => '链接';

  @override
  String get openLinkAction => '打开';

  @override
  String get emailAction => '发送邮件';

  @override
  String get copyValue => '复制';

  @override
  String get valueCopied => '已复制';

  @override
  String photoOf(String n, String total) {
    return '第 $n 张，共 $total 张';
  }

  @override
  String get photosStillSending => '请稍候，照片仍在上传。';

  @override
  String get photoNotSent => '有一张照片未发送。请重试或移除。';

  @override
  String get checkFields => '请检查标红的字段。';

  @override
  String get leaveFormTitle => '不保存就离开？';

  @override
  String get leaveFormText => '您所做的更改将会丢失。';

  @override
  String get leaveForm => '离开';

  @override
  String get clearValue => '清除';

  @override
  String get placeNotRead => '其中没有位置。请粘贴坐标或完整的 Google 地图链接。';

  @override
  String get placeHint => '在地图应用中长按该位置，复制坐标（如 30.0444, 31.2357）并粘贴到这里。';

  @override
  String get openMaps => '打开地图应用';

  @override
  String get seeOnMap => '在地图上查看';

  @override
  String get addRow => '再添加一项';

  @override
  String get removeRow => '移除';

  @override
  String get addPhotos => '添加照片';

  @override
  String get removePhoto => '移除照片';

  @override
  String get mainPhoto => '主图';

  @override
  String get makeMainPhoto => '设为主图';

  @override
  String get moreNotLoaded => '其余详情未能加载。重试';

  @override
  String get waybillField => '运单（编号或链接）';

  @override
  String get openWaybill => '打开运单';

  @override
  String waybillLine(String waybill) {
    return '运单：$waybill';
  }

  @override
  String get paymentOverdue => '超过一天未付款';

  @override
  String refundOutsideText(String method) {
    return '在应用外付款（$method）。请自行退款，然后在此记录。';
  }

  @override
  String refundThrough(String provider) {
    return '通过 $provider 退款';
  }

  @override
  String refundInPanel(String provider) {
    return '我已在 $provider 退款';
  }

  @override
  String get whyOptional => '原因（可选）';

  @override
  String get whyCustomerSees => '顾客会看到。';

  @override
  String get openCourierJob => '骑手的配送';

  @override
  String get shipOnTheWay => '配送中';

  @override
  String get shipBackToWaiting => '恢复为等待';

  @override
  String get deliveredByApp => '由您的骑手配送';

  @override
  String get deliveredByPlace => '由商家自行配送';

  @override
  String get decisionTitle => '处理决定';

  @override
  String get whoPaysForIt => '由谁承担';

  @override
  String get thePlace => '商家';

  @override
  String get shareWithPlace => '向商家显示您的备注';

  @override
  String get openTheOrder => '打开订单';

  @override
  String freezesBetween(String from, String back) {
    return '$from 冻结，$back 恢复';
  }

  @override
  String memberFrom(String date) {
    return '自 $date';
  }

  @override
  String get schoolAnswer => '您的答复';

  @override
  String get reportPeriod => '时段';

  @override
  String get refuseNeedsNote => '请写明拒绝的原因。';

  @override
  String get noteNeededRefuse => '仅在拒绝时需要';

  @override
  String get roleTeacher => '教师';

  @override
  String get manageBuilds => '启动和管理构建';

  @override
  String get manageStores => 'Google Play 和 App Store';

  @override
  String get seeEmail => '打开预览';

  @override
  String get resetHint => '我们会通过邮件发送链接，供您设置新密码。';

  @override
  String get resetSend => '发送链接';

  @override
  String get chooseSeveral => '选择多项';

  @override
  String get chooseAll => '全选';

  @override
  String get chooseNone => '取消全选';

  @override
  String chosenCount(String n) {
    return '已选择：$n';
  }

  @override
  String get viewOnlyText => '您的角色只能查看，不能更改。';

  @override
  String get chooseFile => '选择文件';

  @override
  String fileEndings(String kinds) {
    return '文件必须是以下类型之一：$kinds';
  }

  @override
  String fileTooLarge(String size) {
    return '文件过大：最大 $size MB。';
  }

  @override
  String minutesAgo(int count) {
    return '$count 分钟前';
  }

  @override
  String hoursAgo(int count) {
    return '$count 小时前';
  }

  @override
  String donorsCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count 位捐款人',
    );
    return '$_temp0';
  }

  @override
  String lessonsCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count 课时',
    );
    return '$_temp0';
  }

  @override
  String studentsCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count 名学生',
    );
    return '$_temp0';
  }

  @override
  String stockLeft(int count) {
    return '库存 $count';
  }

  @override
  String minutes(int count) {
    return '$count 分钟';
  }

  @override
  String pushedTo(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '推送已发至 $count 部手机。',
    );
    return '$_temp0';
  }

  @override
  String retentionDay(int days) {
    String _temp0 = intl.Intl.pluralLogic(
      days,
      locale: localeName,
      other: '$days 天后回访',
    );
    return '$_temp0';
  }

  @override
  String usersTotal(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count 位用户',
    );
    return '$_temp0';
  }

  @override
  String planEnds(String date, int days) {
    String _temp0 = intl.Intl.pluralLogic(
      days,
      locale: localeName,
      other: '$days 天后结束',
      zero: '今天结束',
    );
    return '$_temp0（$date）';
  }

  @override
  String classesLeftCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '剩余 $count 节课',
    );
    return '$_temp0';
  }

  @override
  String answersCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count 个回答',
      zero: '暂无回答',
    );
    return '$_temp0';
  }

  @override
  String membersInCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '今天有 $count 位会员到店',
    );
    return '$_temp0';
  }

  @override
  String reviewsAverage(String rating, int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count 条评价',
    );
    return '$rating 分（满分 5 分），$_temp0';
  }

  @override
  String needsOrdersInProgress(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count 个订单进行中',
    );
    return '$_temp0';
  }

  @override
  String needsToConfirm(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count 个预约待确认',
    );
    return '$_temp0';
  }

  @override
  String needsUnanswered(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count 个会话等您回复',
    );
    return '$_temp0';
  }

  @override
  String needsQuestions(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count 个课程提问待回答',
    );
    return '$_temp0';
  }

  @override
  String chatReportsWaiting(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count 份报告待处理',
    );
    return '$_temp0';
  }

  @override
  String chatMembers(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count 名成员',
    );
    return '$_temp0';
  }

  @override
  String minutesShort(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count 分钟',
    );
    return '$_temp0';
  }

  @override
  String jobsNow(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '当前 $count 个任务',
    );
    return '$_temp0';
  }

  @override
  String ordersTodayCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '今天 $count 个订单',
      zero: '今天暂无订单',
    );
    return '$_temp0';
  }

  @override
  String needsFoodNew(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count 个新外卖订单',
    );
    return '$_temp0';
  }

  @override
  String needsShipments(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count 个运单需要快递员',
    );
    return '$_temp0';
  }

  @override
  String needsRides(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count 个行程需要司机',
    );
    return '$_temp0';
  }

  @override
  String needsComplaints(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count 条投诉待您处理',
    );
    return '$_temp0';
  }

  @override
  String needsExcuses(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count 条请假说明',
    );
    return '$_temp0';
  }

  @override
  String needsReports(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count 份老师报告待阅',
    );
    return '$_temp0';
  }

  @override
  String needsLeave(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count 个休假申请',
    );
    return '$_temp0';
  }

  @override
  String busesRunning(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count 辆校车运行中',
      zero: '没有运行中的校车',
    );
    return '$_temp0';
  }

  @override
  String pickupsCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count 次接送',
      zero: '没有接送',
    );
    return '$_temp0';
  }

  @override
  String feesNotPaid(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count 笔费用未缴',
    );
    return '$_temp0';
  }

  @override
  String excuseExplain(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '批准后将在考勤表中把这 $count 天记为请假，并通知家长。',
    );
    return '$_temp0';
  }

  @override
  String alertsOnCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '已开启 $count 项',
      zero: '全部关闭',
    );
    return '$_temp0';
  }

  @override
  String afterMinutes(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count 分钟后',
    );
    return '$_temp0';
  }

  @override
  String starsOrLess(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count 星及以下',
    );
    return '$_temp0';
  }

  @override
  String pointsChange(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count 积分',
    );
    return '$_temp0';
  }

  @override
  String ordersCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count 个订单',
    );
    return '$_temp0';
  }

  @override
  String away30(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count 位 30 至 60 天未光顾',
      zero: '30 至 60 天未光顾',
    );
    return '$_temp0';
  }

  @override
  String away60(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count 位超过 60 天未光顾',
      zero: '超过 60 天未光顾',
    );
    return '$_temp0';
  }

  @override
  String leftCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '剩 $count 件',
    );
    return '$_temp0';
  }

  @override
  String unitsSold(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '已售 $count 件',
      zero: '暂无售出',
    );
    return '$_temp0';
  }

  @override
  String starsOf(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count 星（满分 5 星）',
    );
    return '$_temp0';
  }

  @override
  String hoursShort(int hours) {
    String _temp0 = intl.Intl.pluralLogic(
      hours,
      locale: localeName,
      other: '$hours 小时',
    );
    return '$_temp0';
  }

  @override
  String lowStockAlertHint(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '智能提醒中的“库存不足”会在剩余 $count 件时通知您。',
      zero: '在智能提醒中开启“库存不足”，商品售罄时即可收到通知。',
    );
    return '$_temp0';
  }

  @override
  String lockAfterMinutes(int minutes) {
    String _temp0 = intl.Intl.pluralLogic(
      minutes,
      locale: localeName,
      other: '离开 $minutes 分钟后',
    );
    return '$_temp0';
  }

  @override
  String needsAwaitingPayment(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count 个订单等待付款',
    );
    return '$_temp0';
  }

  @override
  String bouquetGroup(int stems) {
    String _temp0 = intl.Intl.pluralLogic(
      stems,
      locale: localeName,
      other: '$stems 支',
    );
    return '花束 · $_temp0';
  }

  @override
  String requestsNewCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count 条新需求',
    );
    return '$_temp0';
  }

  @override
  String shopWaitingCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count 人等待中',
    );
    return '$_temp0';
  }

  @override
  String shopSavedCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count 人已收藏',
    );
    return '$_temp0';
  }

  @override
  String boutiquesCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count 家精品店',
    );
    return '$_temp0';
  }

  @override
  String boutiquesOpenCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count 个进行中',
    );
    return '$_temp0';
  }

  @override
  String boutiqueProducts(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count 件商品',
      zero: '暂无商品',
    );
    return '$_temp0';
  }

  @override
  String boutiqueStaff(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count 名员工',
      zero: '暂无员工',
    );
    return '$_temp0';
  }

  @override
  String tmDaysLeft(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '还剩 $count 天',
    );
    return '$_temp0';
  }

  @override
  String tmAppsCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count 个应用',
      zero: '暂无应用',
    );
    return '$_temp0';
  }

  @override
  String tmFiles(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count 个附件',
    );
    return '$_temp0';
  }

  @override
  String tmAlertTimes(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '看过 $count 次',
    );
    return '$_temp0';
  }

  @override
  String needsRealtyLate(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count 位客户尚未联系',
    );
    return '$_temp0';
  }

  @override
  String needsRealtyVisits(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count 个看房待您答复',
    );
    return '$_temp0';
  }

  @override
  String needsRealtyDue(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '今天需联系 $count 位客户',
    );
    return '$_temp0';
  }

  @override
  String realtyWillMake(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '将生成 $count 个单元',
    );
    return '$_temp0';
  }

  @override
  String realtySendingPhotos(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '正在上传 $count 张照片…',
    );
    return '$_temp0';
  }

  @override
  String daysInAll(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count 天',
    );
    return '$_temp0';
  }
}
