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
import 'screens/area_screen.dart';
import 'screens/earnings_screen.dart';
import 'screens/home_screen.dart';
import 'screens/job_screen.dart';
import 'screens/join_screen.dart';
import 'screens/me_screen.dart';
import 'screens/messages_screen.dart';
import 'screens/orders_screen.dart';
import 'screens/request_screen.dart';
import 'screens/work_screen.dart';

/// 331 The home services company module (hosted API, tag HomeServices): the
/// nearest professional in each trade, a request in three taps, its prices,
/// the professional's way here, and the job's rating and warranty.
final hsModule = AppModule(
  tabPaths: {
    HsPaths.home,
    HsPaths.orders,
    HsPaths.work,
    HsPaths.jobs,
    HsPaths.earnings,
    Paths.account,
  },
  screens: _screens,
  defaultTabs: hsTabs,
  screenLocation: (screen, config) => switch (screen) {
    BuiltInScreen.hsHome ||
    BuiltInScreen.services ||
    BuiltInScreen.search => HsPaths.home,
    BuiltInScreen.hsOrders || BuiltInScreen.orders => HsPaths.orders,
    BuiltInScreen.hsWork => HsPaths.work,
    BuiltInScreen.messages => config?.chat == null ? null : Paths.chat,
    BuiltInScreen.account => Paths.account,
    BuiltInScreen.settings => Paths.settings,
    BuiltInScreen.notifications => Paths.notifications,
    BuiltInScreen.courses ||
    BuiltInScreen.myCourses ||
    BuiltInScreen.favorites ||
    BuiltInScreen.cart ||
    BuiltInScreen.appointments ||
    BuiltInScreen.articles ||
    BuiltInScreen.bookmarks ||
    BuiltInScreen.classes ||
    BuiltInScreen.memberships ||
    BuiltInScreen.events ||
    BuiltInScreen.tickets ||
    BuiltInScreen.campaigns ||
    BuiltInScreen.myDonations ||
    BuiltInScreen.sendParcel ||
    BuiltInScreen.shipments ||
    BuiltInScreen.courier ||
    BuiltInScreen.restaurants ||
    BuiltInScreen.foodOrders ||
    BuiltInScreen.restaurant ||
    BuiltInScreen.club ||
    BuiltInScreen.ride ||
    BuiltInScreen.myRides ||
    BuiltInScreen.driver ||
    BuiltInScreen.teachers ||
    BuiltInScreen.teacher ||
    BuiltInScreen.school ||
    BuiltInScreen.classroom ||
    BuiltInScreen.explore ||
    BuiltInScreen.stays ||
    BuiltInScreen.flights ||
    BuiltInScreen.trips ||
    BuiltInScreen.saved ||
    BuiltInScreen.priceAlerts ||
    BuiltInScreen.communityFeed ||
    BuiltInScreen.communityQuestions ||
    BuiltInScreen.communityGroups ||
    BuiltInScreen.communityProfile ||
    BuiltInScreen.communityMessages ||
    BuiltInScreen.showroomCars ||
    BuiltInScreen.showroomRent ||
    BuiltInScreen.showroomSell ||
    BuiltInScreen.showroomSaved ||
    BuiltInScreen.myShowroom ||
    BuiltInScreen.realtyHome ||
    BuiltInScreen.realtySearch ||
    BuiltInScreen.realtySaved ||
    BuiltInScreen.myRealty => null,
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

/// The professionals' app: their work, jobs, money and account only.
final hsProTabs = [
  ShellTab(
    icon: HsIcons.tools,
    label: (c) => c.l10n.hsTabWork,
    location: HsPaths.work,
  ),
  ShellTab(
    icon: HsIcons.jobs,
    label: (c) => c.l10n.hsJobsTitle,
    location: HsPaths.jobs,
  ),
  ShellTab(
    icon: HsIcons.wallet,
    label: (c) => c.l10n.hsEarnings,
    location: HsPaths.earnings,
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
  TabScreen(HsPaths.work, (_) => const HsWorkScreen(), ownBar: true),
  TabScreen(HsPaths.jobs, (_) => const HsJobsScreen()),
  TabScreen(HsPaths.earnings, (_) => const HsEarningsScreen()),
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
  _page(
    '/home-service/job/:id',
    (s) => _withId(s, (id) => HsJobScreen(key: ValueKey('hs-job-$id'), id: id)),
  ),
  _page(HsPaths.join, (_) => const HsJoinScreen()),
  _page(HsPaths.me, (_) => const HsMeScreen()),
  _page(
    HsPaths.area,
    (s) => switch (s.extra) {
      ({HsWorkArea? area}) from => HsAreaScreen(
        start: from.area,
        applying: true,
      ),
      _ => const HsAreaScreen(),
    },
  ),
];
