import '../api/content_models.dart';

/// 59 Every screen's address. Pushes and the Today screen's links use them.
abstract final class Paths {
  static const splash = '/';
  static const signIn = '/sign-in';
  static const lock = '/lock';
  static const account = '/account';
  static const apps = '/apps';

  // The tabs.
  static const today = '/today';
  static const orders = '/orders';
  static const appointments = '/appointments';
  static const events = '/events';
  static const donations = '/donations';
  static const catalog = '/catalog';
  static const inbox = '/inbox';
  // 77 The app's chat.
  static const chat = '/chat';
  static const stats = '/stats';
  static const more = '/more';
  // 315 Everything the app holds.
  static const manage = '/manage';

  // Full screens.
  static const updates = '/updates';
  static String order(int id) => '/orders/$id';
  // 272 One of the website's WooCommerce orders (read-only).
  static String siteOrder(int id) => '/orders/website/$id';
  // 210 The shop's custom-order requests and one of them.
  static const requests = '/requests';
  static String request(String id) => '/requests/${Uri.encodeComponent(id)}';
  // 289 A store's boutiques: the list, a new one, one with its statement,
  // and its form.
  static const boutiques = '/boutiques';
  static const newBoutique = '/boutiques/new';
  static String boutique(int id) => '/boutiques/$id';
  static String editBoutique(int id) => '/boutiques/$id/edit';
  static String moveAppointment(int id) => '/appointments/$id/move';
  static const kitchen = '/kitchen';
  static String scan([int? eventId]) =>
      eventId == null ? '/scan' : '/scan?event=$eventId';
  static String addLesson(int courseId, int topicId) =>
      '/lesson?course=$courseId&topic=$topicId';
  static const media = '/media';
  static String inquiry(int id) => '/inbox/$id';
  // 63 Course questions and reviews in the Inbox, a gym's door.
  static String inboxTab(String tab) => '/inbox?tab=$tab';
  static String question(int id) => '/inbox/questions/$id';
  static const memberScan = '/scan/members';
  static const members = '/members';
  static const users = '/users';
  static const notify = '/notify';
  static const preview = '/preview';
  static const builds = '/builds';
  static const plan = '/plan';
  static const language = '/settings/language';
  static const appearance = '/settings/appearance';
  static const notifications = '/settings/notifications';
  // 207
  static const ringtones = '/settings/ringtones';
  // 214 A day's summary (today unless [date], YYYY-MM-DD).
  static String daySummary([String? date]) => date == null
      ? '/day-summary'
      : '/day-summary?date=${Uri.encodeComponent(date)}';
  static const devices = '/settings/devices';

  // 77 A chat conversation and the reported messages.
  static String chatConversation(String id) =>
      '/chat/${Uri.encodeComponent(id)}';
  static const chatReports = '/chat/reports';

  // 60 The owner's team.
  static const team = '/team';

  // 125 Studio apps: their tabs…
  static const foodOrders = '/food-orders';
  static const shipments = '/shipments';
  static const rides = '/rides';
  static const realty = '/clients';
  static const realtyOffice = '/office';
  static const market = '/market';
  static const school = '/school';

  /// A school's Notify tab (the same screen as [notify]).
  static const notifyTab = '/send-notification';

  // …and their screens.
  static String foodOrder(String id) =>
      '/food-orders/${Uri.encodeComponent(id)}';
  static const restaurants = '/restaurants';
  static String shipment(String id) => '/shipments/${Uri.encodeComponent(id)}';
  static const couriers = '/couriers';
  static String ride(String id) => '/rides/${Uri.encodeComponent(id)}';
  static const drivers = '/drivers';
  static String realtyClient(String id) =>
      '/clients/${Uri.encodeComponent(id)}';
  static String realtyContract(String id) =>
      '/office/contracts/${Uri.encodeComponent(id)}';

  static String realtyProject(String id) =>
      '/office/projects/${Uri.encodeComponent(id)}';

  /// A project's units, or (`none`) the properties outside projects.
  static String realtyUnits(String project, String name) =>
      '/office/units/${Uri.encodeComponent(project)}'
      '?name=${Uri.encodeComponent(name)}';
  static String marketTab(String tab) => '/market?tab=$tab';
  static String marketOrder(String id) =>
      '/market/orders/${Uri.encodeComponent(id)}';
  static String complaint(String id) =>
      '/market/complaints/${Uri.encodeComponent(id)}';

  /// excuses, reports or leave; [id] opens that one.
  static String schoolReview(String kind, [String? id]) => id == null
      ? '/school-review?kind=$kind'
      : '/school-review?kind=$kind&id=${Uri.encodeComponent(id)}';

  // 125 Prime and VIP.
  static const prime = '/prime';
  static const insights = '/prime-insights';
  static const smartAlerts = '/prime-alerts';
  static const look = '/prime-look';
  // 132 Prime's second set.
  static const primeCustomers = '/prime-customers';
  static const primeProducts = '/prime-products';
  static const primeReviews = '/prime-reviews';
  static const quickActions = '/prime-actions';
  static const vip = '/vip';

  // 315 The contract with Yallapp, signing it, and when nothing else opens
  // until it is signed.
  static const contract = '/contract';
  static const contractSign = '/contract/sign';
  static const contractFirst = '/contract-first';

  /// 326 The app's look, publishing and account, beside what it holds.
  static const allSettings = '/all-settings';

  // 315 The entries of a kind, one in full, its form (a new one without
  // [item]), and a page of settings. [parent]: the entry they belong to.
  static String contentList(String kind, {String? parent}) =>
      _content(kind, '', {'parent': ?parent});
  static String contentItem(String kind, String id, {String? parent}) =>
      _content(kind, '/items/${Uri.encodeComponent(id)}', {'parent': ?parent});
  static String contentForm(String kind, {String? item, String? parent}) =>
      _content(kind, '/form', {'item': ?item, 'parent': ?parent});
  static String contentSettings(String kind) => _content(kind, '/settings', {});

  /// 326 A page of the content, whatever it is; [root]: the admin's, or a
  /// client's app.
  static String contentTo(ContentTo to, {String root = ''}) {
    final query = {
      'parent': ?to.parent,
      for (final e in to.picks.entries) 'pick.${e.key}': e.value,
    };
    return switch (to.as) {
      ContentAs.list => _content(to.kind, '', {
        ...query,
        'filter': ?to.filter,
      }, root: root),
      ContentAs.item => _content(
        to.kind,
        '/items/${Uri.encodeComponent(to.item ?? ContentTo.whole)}',
        query,
        root: root,
      ),
      ContentAs.single => _content(to.kind, '/settings', query, root: root),
    };
  }

  static String contentFormOf(
    String kind, {
    String? item,
    String? parent,
    required String root,
  }) => _content(kind, '/form', {'item': ?item, 'parent': ?parent}, root: root);

  static String _content(
    String kind,
    String rest,
    Map<String, String> query, {
    String root = '',
  }) => Uri(
    path: '$root/content/${Uri.encodeComponent(kind)}$rest',
    queryParameters: query.isEmpty ? null : query,
  ).toString();
}

/// 301 The screens of Yallapp's own team.
abstract final class TeamPaths {
  static const home = '/yallapp/home';
  static const mail = '/yallapp/mail';
  static const clients = '/yallapp/clients';
  static const work = '/yallapp/work';
  static const more = '/yallapp/more';

  static String thread(String id) =>
      '/yallapp/mail/thread/${Uri.encodeComponent(id)}';
  static const compose = '/yallapp/compose';
  static const drafts = '/yallapp/drafts';
  static const mailboxes = '/yallapp/mailboxes';
  static String mailbox(String id) =>
      '/yallapp/mailboxes/${Uri.encodeComponent(id)}';
  static String newMailbox({required bool personal}) =>
      '/yallapp/mailboxes/new${personal ? '?personal=1' : ''}';
  static const templates = '/yallapp/templates';
  static const notifications = '/yallapp/notifications';
  static const devices = '/yallapp/devices';
  static String client(String id) =>
      '/yallapp/clients/${Uri.encodeComponent(id)}';
  static String clientGroup(String group) => '/yallapp/clients?group=$group';
  static const payments = '/yallapp/payments';
  static String builds([String? status]) =>
      status == null ? '/yallapp/builds' : '/yallapp/builds?status=$status';
  static const publishing = '/yallapp/publishing';
  static String publishingApp(String id) =>
      '/yallapp/publishing/${Uri.encodeComponent(id)}';
  static const alerts = '/yallapp/alerts';
  static const calls = '/yallapp/calls';
  // 315 Who signed their contract and who didn't.
  static const contracts = '/yallapp/contracts';

  /// 326 The whole admin.
  static const admin = '/yallapp/admin';
  static const root = '/yallapp';

  /// 326 A client's app, as the client has it: its menu, and the content
  /// under it.
  static String asClient(String app) =>
      '/yallapp/as/${Uri.encodeComponent(app)}';
  static const reviews = '/yallapp/reviews';

  static const tabs = {home, mail, clients, work, more};

  static bool isTeam(String path) => path.startsWith('/yallapp/');
}

/// The tabs' roots: a link to one of them goes there, any other screen
/// opens over the current one.
const tabRoots = {
  Paths.today,
  Paths.orders,
  Paths.appointments,
  Paths.events,
  Paths.donations,
  Paths.catalog,
  Paths.inbox,
  Paths.chat,
  Paths.stats,
  Paths.more,
  Paths.manage,
  // 125
  Paths.foodOrders,
  Paths.shipments,
  Paths.rides,
  Paths.realty,
  Paths.realtyOffice,
  Paths.market,
  Paths.school,
  Paths.notifyTab,
};
