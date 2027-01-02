import 'package:flutter/widgets.dart';
import 'package:go_router/go_router.dart';

import '../../core/api/models/models.dart';
import '../../core/l10n/l10n.dart';
import '../../core/routing/app_module.dart';
import '../../core/routing/paths.dart';
import '../../core/theme/app_icons.dart';
import '../shared/account/profile_screen.dart';
import '../shared/shared_routes.dart';
import 'realty_paths.dart';
import 'screens/home_screen.dart';
import 'screens/mine_screen.dart';
import 'screens/project_screen.dart';
import 'screens/saved_screen.dart';
import 'screens/search_screen.dart';
import 'screens/tour_screen.dart';
import 'screens/unit_screen.dart';
import 'screens/visit_screen.dart';
import 'widgets/realty_widgets.dart';

/// 310 The real estate company module (hosted API, tag Realty): its projects
/// and their homes, the rooms all around, instalments, visits, what a person
/// saved and compared, and their contract with its payments.
final realtyModule = AppModule(
  tabPaths: {
    RealtyPaths.home,
    RealtyPaths.search,
    RealtyPaths.saved,
    RealtyPaths.mine,
    Paths.account,
  },
  screens: _screens,
  defaultTabs: realtyTabs,
  screenLocation: (screen, config) => switch (screen) {
    BuiltInScreen.realtyHome || BuiltInScreen.courses => RealtyPaths.home,
    BuiltInScreen.realtySearch || BuiltInScreen.search => RealtyPaths.search,
    BuiltInScreen.realtySaved || BuiltInScreen.favorites => RealtyPaths.saved,
    BuiltInScreen.myRealty || BuiltInScreen.orders => RealtyPaths.mine,
    BuiltInScreen.messages => config?.chat == null ? null : Paths.chat,
    BuiltInScreen.account => Paths.account,
    BuiltInScreen.settings => Paths.settings,
    BuiltInScreen.notifications => Paths.notifications,
    BuiltInScreen.myCourses ||
    BuiltInScreen.cart ||
    BuiltInScreen.services ||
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
    BuiltInScreen.hsHome ||
    BuiltInScreen.hsOrders ||
    BuiltInScreen.hsWork => null,
  },
  routes: _pushedRoutes,
);

/// The tabs when the company hasn't published its own.
List<ShellTab> realtyTabs(AppConfig? config) => [
  ShellTab(
    icon: RealtyIcons.building,
    label: (c) => c.l10n.realtyTabHome,
    location: RealtyPaths.home,
  ),
  ShellTab(
    icon: AppIcons.search,
    label: (c) => c.l10n.tabSearch,
    location: RealtyPaths.search,
  ),
  ShellTab(
    icon: AppIcons.favorite,
    label: (c) => c.l10n.tabSaved,
    location: RealtyPaths.saved,
  ),
  ShellTab(
    icon: RealtyIcons.key,
    label: (c) => c.l10n.realtyTabMine,
    location: RealtyPaths.mine,
  ),
  ShellTab(
    icon: AppIcons.account,
    label: (c) => c.l10n.tabAccount,
    location: Paths.account,
  ),
];

List<TabScreen> _screens() => [
  TabScreen(RealtyPaths.home, (_) => const RealtyHomeScreen(), ownBar: true),
  TabScreen(RealtyPaths.search, (_) => const RealtySearchScreen()),
  TabScreen(RealtyPaths.saved, (_) => const RealtySavedScreen()),
  TabScreen(RealtyPaths.mine, (_) => const RealtyMineScreen()),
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
  _page(
    '/realty/project/:id',
    (s) => _withId(
      s,
      (id) => RealtyProjectScreen(key: ValueKey('realty-project-$id'), id: id),
    ),
  ),
  _page(
    '/realty/home/:id',
    (s) => _withId(
      s,
      (id) => RealtyUnitScreen(key: ValueKey('realty-home-$id'), id: id),
    ),
  ),
  _page(
    '/realty/home/:id/tour',
    (s) => _withId(s, (id) => RealtyTourScreen(id: id)),
  ),
  _page(
    '/realty/visit',
    (s) => RealtyVisitScreen(
      unit: int.tryParse(s.uri.queryParameters['unit'] ?? ''),
      project: int.tryParse(s.uri.queryParameters['project'] ?? ''),
    ),
  ),
  _page(
    RealtyPaths.compare,
    (s) => RealtyCompareScreen(
      ids: [
        for (final id in (s.uri.queryParameters['ids'] ?? '').split(','))
          ?int.tryParse(id),
      ].take(3).toList(),
    ),
  ),
  _page(
    '/realty/contract/:id',
    (s) => _withId(s, (id) => RealtyContractScreen(id: id)),
  ),
];
