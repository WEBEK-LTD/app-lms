import 'package:flutter/widgets.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../config/build_config_data.dart';
import '../l10n/l10n.dart';
import '../providers.dart';
import '../routing/paths.dart';
import '../services/external_links.dart';
import '../widgets/common.dart';

/// 242 The owner's rule: the app never opens a website other than the ones
/// the owner set. Allowed are
/// - the app's own site (with or without `www.`);
/// - Yallapp's own hosts (its API, link and media addresses), where the
///   app's files are;
/// - an address the owner typed in the dashboard (a button's or a tab's
///   link, social links, a notification's link): [UrlContext.ownerSet];
/// - anything during a checkout ([UrlContext.checkout]): payment pages stay
///   as they are;
/// - a live class's meeting (Zoom, Meet, Teams…): [UrlContext.liveClass].
///
/// Phone, email and SMS links open no website and are always allowed.
@immutable
class UrlContext {
  const UrlContext({
    required this.siteUrl,
    this.yallappHosts = const {},
    this.extraHosts = const {},
    this.ownerSet = false,
    this.checkout = false,
    this.liveClass = false,
  });

  /// The app's site.
  final String siteUrl;

  /// Yallapp's own hosts for this build (API, links, media).
  final Set<String> yallappHosts;

  /// Hosts the owner set for this place (a web tab's address).
  final Set<String> extraHosts;
  final bool ownerSet;
  final bool checkout;
  final bool liveClass;

  UrlContext copyWith({
    Set<String>? extraHosts,
    bool? ownerSet,
    bool? checkout,
    bool? liveClass,
  }) => UrlContext(
    siteUrl: siteUrl,
    yallappHosts: yallappHosts,
    extraHosts: extraHosts ?? this.extraHosts,
    ownerSet: ownerSet ?? this.ownerSet,
    checkout: checkout ?? this.checkout,
    liveClass: liveClass ?? this.liveClass,
  );

  /// The base context of [build]: its site and Yallapp's hosts.
  factory UrlContext.of(BuildConfigData build, {String? platformUrl}) {
    final hosts = <String>{'yallapp.com.tr'};
    for (final url in [
      build.apiBaseUrl,
      build.authBaseUrl,
      build.linkBaseUrl,
      build.iconUrl,
      build.logoUrl,
      platformUrl,
    ]) {
      final host = url == null ? null : Uri.tryParse(url.trim())?.host;
      if (host != null && host.isNotEmpty) hosts.add(_bare(host));
    }
    return UrlContext(siteUrl: build.siteUrl, yallappHosts: hosts);
  }
}

/// Meeting services a live class may send people to.
const liveMeetingHosts = {
  'zoom.us',
  'zoom.com',
  'meet.google.com',
  'teams.microsoft.com',
  'teams.live.com',
  'webex.com',
  'whereby.com',
  'meet.jit.si',
  'gotomeeting.com',
  'livestorm.co',
};

/// Schemes that open no website (the phone, email, a text message).
const _noWebsite = {'tel', 'mailto', 'sms'};

String _bare(String host) {
  final h = host.toLowerCase();
  return h.startsWith('www.') ? h.substring(4) : h;
}

bool _withinAny(String host, Set<String> roots) {
  final h = _bare(host);
  for (final root in roots) {
    final r = _bare(root);
    if (h == r || h.endsWith('.$r')) return true;
  }
  return false;
}

/// Whether the app's site is [url]'s host, `www.` either way.
bool isSiteHost(Uri url, String siteUrl) {
  final site = Uri.tryParse(siteUrl.trim());
  if (site == null || site.host.isEmpty || url.host.isEmpty) return false;
  return _bare(url.host) == _bare(site.host);
}

/// 242 Whether the app may open [url] in [ctx].
bool isAllowedUrl(Uri url, UrlContext ctx) {
  if (ctx.checkout) return true;
  final scheme = url.scheme.toLowerCase();
  if (_noWebsite.contains(scheme)) return true;
  if (scheme != 'https' && scheme != 'http') return ctx.ownerSet;
  if (url.host.isEmpty || url.userInfo.isNotEmpty) return false;
  if (ctx.ownerSet) return true;
  if (isSiteHost(url, ctx.siteUrl)) return true;
  final host = _bare(url.host);
  if (ctx.extraHosts.map(_bare).contains(host)) return true;
  if (ctx.yallappHosts.map(_bare).contains(host)) return true;
  if (ctx.liveClass && _withinAny(host, liveMeetingHosts)) return true;
  return false;
}

/// The base [UrlContext] of the running app.
final urlContextProvider = Provider<UrlContext>((ref) {
  final env = ref.watch(appEnvironmentProvider);
  return UrlContext.of(env.build, platformUrl: env.preview?.platformUrl);
});

/// 242 Opens [url] outside the app when [isAllowedUrl] says so; otherwise
/// nothing opens and the person is told the link is blocked. Returns whether
/// it opened.
Future<bool> openAllowedUrl(
  BuildContext context,
  String url, {
  bool ownerSet = false,
  bool liveClass = false,
}) async {
  final container = ProviderScope.containerOf(context, listen: false);
  final uri = Uri.tryParse(url.trim());
  final ctx = container
      .read(urlContextProvider)
      .copyWith(ownerSet: ownerSet, liveClass: liveClass);
  if (uri == null || !isAllowedUrl(uri, ctx)) {
    if (context.mounted) showMessage(context, context.l10n.linkBlocked);
    return false;
  }
  return container.read(openExternalProvider)(url.trim());
}

/// 242 A link inside an article's or a lesson's text: the app's site opens
/// natively (the screen `GET /links/resolve` names, else the page in the
/// app); a phone, email or text link opens as one; anything else, Yallapp's
/// files included, follows [isAllowedUrl]; the rest is blocked.
Future<void> openContentLink(BuildContext context, String url) async {
  final uri = Uri.tryParse(url.trim());
  final ctx = ProviderScope.containerOf(
    context,
    listen: false,
  ).read(urlContextProvider);
  if (uri != null &&
      (uri.scheme == 'https' || uri.scheme == 'http') &&
      isSiteHost(uri, ctx.siteUrl)) {
    GoRouter.of(context).push(Paths.openSitePage(uri.toString()));
    return;
  }
  await openAllowedUrl(context, url);
}

/// 242 What a web page in the app does with a link it follows.
enum WebNavigation {
  /// Opens in the web view.
  stay,

  /// Opens outside the app (a phone or email link, or a page of the app's
  /// site when the owner chose links to open outside).
  outside,

  /// Opens nowhere: another website.
  blocked,
}

/// 242 Where a web page in the app (a web tab, a button's or a banner's
/// page, a page of the site) may go: in its frames anywhere, as the page
/// itself needs; at the top only to [pageHosts] (the configured address's
/// host, and the site's address it signed in on), the app's site and
/// Yallapp's hosts. Pure.
WebNavigation webNavigation(
  Uri uri, {
  required bool mainFrame,
  required UrlContext ctx,
  required Set<String> pageHosts,
  bool linksOutside = false,
}) {
  if (!mainFrame) return WebNavigation.stay;
  final scheme = uri.scheme.toLowerCase();
  if (scheme == 'about' || scheme == 'data' || scheme == 'blob') {
    return WebNavigation.stay;
  }
  if (scheme != 'https' && scheme != 'http') {
    return isAllowedUrl(uri, ctx)
        ? WebNavigation.outside
        : WebNavigation.blocked;
  }
  final host = _bare(uri.host);
  if (pageHosts.where((h) => h.isNotEmpty).map(_bare).contains(host)) {
    return WebNavigation.stay;
  }
  if (!isAllowedUrl(uri, ctx.copyWith(ownerSet: false))) {
    return WebNavigation.blocked;
  }
  return linksOutside ? WebNavigation.outside : WebNavigation.stay;
}

/// 242 [webNavigation] as a web view's [NavigationPolicy]: a link outside
/// opens outside, a blocked one says so.
bool Function(Uri uri, bool mainFrame) webNavigationPolicy(
  BuildContext context,
  WidgetRef ref, {
  required Set<String> pageHosts,
  bool linksOutside = false,
}) {
  final ctx = ref.read(urlContextProvider);
  return (uri, mainFrame) {
    switch (webNavigation(
      uri,
      mainFrame: mainFrame,
      ctx: ctx,
      pageHosts: pageHosts,
      linksOutside: linksOutside,
    )) {
      case WebNavigation.stay:
        return true;
      case WebNavigation.outside:
        ref.read(openExternalProvider)(uri.toString());
        return false;
      case WebNavigation.blocked:
        if (context.mounted) showMessage(context, context.l10n.linkBlocked);
        return false;
    }
  };
}
