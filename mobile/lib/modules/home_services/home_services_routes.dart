import 'package:flutter/widgets.dart';
import 'package:go_router/go_router.dart';

import '../../core/api/models/models.dart';
import '../../core/l10n/l10n.dart';
import '../../core/routing/app_module.dart';
import '../../core/routing/paths.dart';
import '../../core/theme/app_icons.dart';
import '../shared/account/profile_screen.dart';
import '../shared/shared_routes.dart';
import 'hs_paths.dart';
import 'screens/address_screen.dart';
import 'screens/home_screen.dart';
import 'screens/messages_screen.dart';
import 'screens/orders_screen.dart';
import 'screens/request_screen.dart';

/// 331 The home services company module (hosted API, tag HomeServices): the
/// nearest professional in each trade, a request in three taps, its prices,
/// the professional's way here, and the job's rating and warranty.
final hsModule = AppModule(
  tabPaths: {HsPaths.home, HsPaths.orders, Paths.account},
  screens: _screens,
  defaultTabs: hsTabs,
  screenLocation: (screen, config) => switch (screen) {
    BuiltInScreen.hsHome ||
    BuiltInScreen.services ||
    BuiltInScreen.search => HsPaths.home,
    BuiltInScreen.hsOrders || BuiltInScreen.orders => HsPaths.orders,
    BuiltInScreen.hsWork => null,
    BuiltInScreen.messages => config?.chat == null ? null : Paths.chat,
    BuiltInScreen.account => Paths.account,
    BuiltInScreen.settings => Paths.settings,
    BuiltInScreen.notifications => Paths.notifications,
    _ => null,
  },
  routes: _pushedRoutes,
);

/// The tabs when the company hasn't published its own.
List<ShellTab> hsTabs(AppConfig? config) => [
  ShellTab(
    icon: AppIcons.home,
    label: (c) => c.l10n.hsTabHome,
    location: HsPaths.home,
  ),
  ShellTab(
    icon: HsIcons.requests,
    label: (c) => c.l10n.hsTabOrders,
    location: HsPaths.orders,
  ),
  ShellTab(
    icon: AppIcons.account,
    label: (c) => c.l10n.tabAccount,
    location: Paths.account,
  ),
];

List<TabScreen> _screens() => [
  TabScreen(
    HsPaths.home,
    (s) =>
        HsHomeScreen(ask: int.tryParse(s.uri.queryParameters['service'] ?? '')),
    ownBar: true,
  ),
  TabScreen(HsPaths.orders, (_) => const HsOrdersScreen()),
  TabScreen(
    Paths.account,
    (_) => const ProfileScreen(),
    routes: accountSubRoutes(),
  ),
];

GoRoute _page(String path, Widget Function(GoRouterState state) build) =>
    GoRoute(
      path: path,
      pageBuilder: (context, state) => appPage(state, build(state)),
    );

Widget _withId(GoRouterState state, Widget Function(int id) build) {
  final id = intParam(state, 'id');
  return id == null ? const NotFoundScreen() : build(id);
}

List<RouteBase> _pushedRoutes() => [
  _page(HsPaths.address, (_) => const HsAddressScreen()),
  _page(HsPaths.send, (_) => const HsSendScreen()),
  _page(
    '/home-service/request/:id',
    (s) => _withId(
      s,
      (id) => HsRequestScreen(key: ValueKey('hs-request-$id'), id: id),
    ),
  ),
  _page(
    '/home-service/request/:id/messages',
    (s) => _withId(s, (id) => HsMessagesScreen(id: id)),
  ),
];
