import '../api/content_models.dart';
import '../routing/paths.dart';

/// 326 The screen of the app for an address of our website: a page of the
/// dashboard, a guide, the terms. Null when it has none (the website's own
/// pages, other people's sites), which opens in the browser.
String? screenOfPage(String? url, String website) {
  final page = pageOfSite(url, website);
  if (page == null) return null;
  final parts = page.pathSegments.where((p) => p.isNotEmpty).toList();
  // The website's Arabic and Turkish pages.
  if (parts.firstOrNull case 'ar' || 'tr') parts.removeAt(0);
  String entry(String kind, String id) =>
      Paths.contentTo(ContentTo(kind, as: ContentAs.item, item: id));
  return switch (parts) {
    ['docs', final guide, ...] => entry('help', guide),
    ['docs'] => Paths.contentList('help'),
    ['dashboard'] => Paths.today,
    ['dashboard', 'open'] => _ofDashboard(
      page.queryParameters['to'] ?? '',
      page,
    ),
    ['dashboard', final name, ...] => _ofDashboard(name, page),
    _ => null,
  };
}

/// The app an address of the dashboard is about (`/dashboard/open?app=…`).
String? appOfPage(String? url, String website) =>
    pageOfSite(url, website)?.queryParameters['app'];

/// [url] when it is on our website: a path alone is.
Uri? pageOfSite(String? url, String website) {
  final page = url == null ? null : Uri.tryParse(url.trim());
  if (page == null || page.path.isEmpty) return null;
  if (!page.hasScheme && !page.hasAuthority) {
    return page.path.startsWith('/') ? page : null;
  }
  return page.scheme == 'https' && page.host == Uri.parse(website).host
      ? page
      : null;
}

String? _ofDashboard(String name, Uri page) {
  String one(String kind) =>
      Paths.contentTo(ContentTo(kind, as: ContentAs.item, item: 'page'));
  const single = Paths.contentSettings;
  final parts = page.pathSegments.where((p) => p.isNotEmpty).toList();
  return switch (name) {
    'account' => one('account-details'),
    'addons' => Paths.contentList('your-addons'),
    'analytics' => one('app-analytics'),
    'app-moves' => Paths.contentList('app-moves'),
    'app-sign-in' => one('app-sign-in'),
    'app-type' => single('app-source'),
    'appointments' => Paths.appointments,
    'articles' => Paths.contentList('articles'),
    'builds' => Paths.contentList('app-builds'),
    'campaigns' => Paths.contentList('campaigns'),
    'catalog' => Paths.contentList('products'),
    'chat' => Paths.chat,
    'contracts' => Paths.contract,
    'couriers' => Paths.couriers,
    'courses' => Paths.contentList('courses'),
    'donations' => Paths.donations,
    'drivers' => Paths.drivers,
    'events' => Paths.events,
    'food-orders' => Paths.foodOrders,
    'inquiries' => Paths.inbox,
    'integrations' => Paths.contentList('app-integrations'),
    'invoices' => Paths.contentList('your-invoices'),
    'languages' => Paths.contentList('app-languages'),
    'license' ||
    'renew' ||
    'change-plan' ||
    'subscription' ||
    'renewals' => Paths.plan,
    'listings' => Paths.contentList('listings'),
    'market' => Paths.market,
    'media' => Paths.media,
    'members' => Paths.members,
    'notifications' => Paths.notify,
    'orders' => Paths.orders,
    'pages' => one('app-design'),
    'payments' => single('ways-to-pay'),
    'preview' => Paths.preview,
    'protection' => single('app-protection'),
    'publishing' => switch (parts.elementAtOrNull(2)) {
      'more-stores' => Paths.contentList('more-stores'),
      'links' => single('app-links'),
      _ => one('store-checklist'),
    },
    'realty' => Paths.realty,
    'restaurants' => Paths.restaurants,
    'rides' => Paths.rides,
    'school' => Paths.school,
    'screens' => one('studio-screens'),
    'services' => Paths.contentList('services'),
    'setup' => switch (page.queryParameters['step']) {
      'website' => single('app-source'),
      'branding' => single('app-identity'),
      'publishing' => one('store-accounts'),
      _ => single('store-listing'),
    },
    'shipments' => Paths.shipments,
    'stability' => single('app-stability'),
    'stories' => Paths.contentList('stories'),
    'teachers' => Paths.contentList('teachers'),
    'team' => Paths.team,
    'users' => Paths.users,
    'yalla' => Paths.contentList('your-yalla'),
    _ => null,
  };
}
