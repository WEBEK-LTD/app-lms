import 'package:flutter/widgets.dart';
import 'package:go_router/go_router.dart';

import '../../core/api/models/models.dart';
import '../../core/l10n/l10n.dart';
import '../../core/routing/app_module.dart';
import '../../core/routing/paths.dart';
import '../../core/theme/app_icons.dart';
// 130.21 The system screens' premium look.
import '../../core/widgets/premium_chrome.dart' show SystemScreenArea;
import '../shared/account/profile_screen.dart';
import '../shared/shared_routes.dart';
import 'screens/car_screen.dart';
import 'screens/cars_screen.dart';
import 'screens/my_showroom_screen.dart';
import 'screens/rent_screen.dart';
import 'screens/rental_screen.dart';
import 'screens/saved_screen.dart';
import 'screens/sell_screen.dart';
import 'screens/test_drive_screen.dart';
import 'showroom_paths.dart';
import 'widgets/showroom_widgets.dart';

/// 260 The car showroom module (hosted API, tag Showroom): one showroom's
/// cars for sale (new and used) and for rent, their pages, test drives,
/// renting with payment in the app, selling your car to the showroom and
/// inquiries. The showroom's choices (`Config.showroom`) hide the parts it
/// doesn't offer: no rentals, no test drives, no "Sell your car".
final showroomModule = AppModule(
  tabPaths: {
    ShowroomPaths.cars,
    ShowroomPaths.rent,
    ShowroomPaths.sell,
    ShowroomPaths.saved,
    ShowroomPaths.mine,
    Paths.account,
  },
  screens: _screens,
  defaultTabs: showroomTabs,
  screenLocation: (screen, config) => switch (screen) {
    BuiltInScreen.showroomCars ||
    BuiltInScreen.courses ||
    BuiltInScreen.search => ShowroomPaths.cars,
    BuiltInScreen.showroomRent => ShowroomPaths.rent,
    BuiltInScreen.showroomSell =>
      config?.showroom?.sellYourCar == null ? null : ShowroomPaths.sell,
    BuiltInScreen.showroomSaved ||
    BuiltInScreen.favorites => ShowroomPaths.saved,
    BuiltInScreen.myShowroom || BuiltInScreen.orders => ShowroomPaths.mine,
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
    BuiltInScreen.realtyHome ||
    BuiltInScreen.realtySearch ||
    BuiltInScreen.realtySaved ||
    BuiltInScreen.myRealty ||
    BuiltInScreen.hsHome ||
    BuiltInScreen.hsOrders ||
    BuiltInScreen.hsWork => null,
  },
  routes: _pushedRoutes,
);

/// The tabs when the showroom hasn't published its own: the cars, the
/// saved cars, the person's bookings, messages (with the chat) and the
/// account.
List<ShellTab> showroomTabs(AppConfig? config) => [
  ShellTab(
    icon: ShowroomIcons.car,
    label: (c) => c.l10n.showroomTabCars,
    location: ShowroomPaths.cars,
  ),
  ShellTab(
    icon: AppIcons.favorite,
    label: (c) => c.l10n.tabSaved,
    location: ShowroomPaths.saved,
  ),
  ShellTab(
    icon: AppIcons.appointments,
    label: (c) => c.l10n.showroomTabBookings,
    location: ShowroomPaths.mine,
  ),
  if (config?.chat != null)
    ShellTab(
      icon: AppIcons.chat,
      label: (c) => c.l10n.tabMessages,
      location: Paths.chat,
    ),
  ShellTab(
    icon: AppIcons.account,
    label: (c) => c.l10n.tabAccount,
    location: Paths.account,
  ),
];

List<TabScreen> _screens() => [
  TabScreen(
    ShowroomPaths.cars,
    (state) => ShowroomCarsScreen(
      key: ValueKey('showroom-cars-${state.uri.query}'),
      listing: switch (state.uri.queryParameters['listing']) {
        'sale' => ShowroomListing.sale,
        'rent' => ShowroomListing.rent,
        _ => null,
      },
      condition: switch (state.uri.queryParameters['condition']) {
        'new' => ShowroomCondition.brandNew,
        'used' => ShowroomCondition.used,
        _ => null,
      },
    ),
  ),
  TabScreen(
    ShowroomPaths.rent,
    (state) => const ShowroomCarsScreen(rentOnly: true),
  ),
  TabScreen(ShowroomPaths.sell, (state) => const ShowroomSellScreen()),
  TabScreen(ShowroomPaths.saved, (state) => const ShowroomSavedScreen()),
  TabScreen(
    ShowroomPaths.mine,
    (state) => const SystemScreenArea(
      // 130.21 The lists in the project's premium look.
      screen: SystemScreen.lists,
      child: ShowroomMineScreen(),
    ),
  ),
  TabScreen(
    Paths.account,
    (state) => const ProfileScreen(),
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

Widget _mine(ShowroomMine part) => SystemScreenArea(
  screen: SystemScreen.lists,
  child: ShowroomMineScreen(initial: part, standalone: true),
);

List<RouteBase> _pushedRoutes() => [
  _page(
    '/showroom/car/:id',
    (s) => _withId(
      s,
      (id) => ShowroomCarScreen(key: ValueKey('showroom-car-$id'), carId: id),
    ),
  ),
  _page(
    '/showroom/car/:id/test-drive',
    (s) => _withId(s, (id) => ShowroomTestDriveScreen(carId: id)),
  ),
  _page(
    '/showroom/car/:id/rent',
    (s) => _withId(s, (id) => ShowroomRentScreen(carId: id)),
  ),
  _page(ShowroomPaths.rentals, (_) => _mine(ShowroomMine.rentals)),
  _page(
    '/showroom/rentals/:id',
    (s) => _withId(
      s,
      (id) => ShowroomRentalScreen(
        key: ValueKey('showroom-rental-$id'),
        rentalId: id,
      ),
    ),
  ),
  _page(ShowroomPaths.testDrives, (_) => _mine(ShowroomMine.testDrives)),
  _page(
    '/showroom/test-drives/:id',
    (s) => _withId(s, (id) => ShowroomTestDriveDetailScreen(testDriveId: id)),
  ),
  _page(ShowroomPaths.sellRequests, (_) => _mine(ShowroomMine.offered)),
  _page(
    '/showroom/cars-offered/:id',
    (s) => _withId(s, (id) => ShowroomSellRequestScreen(requestId: id)),
  ),
  _page(ShowroomPaths.inquiries, (_) => _mine(ShowroomMine.inquiries)),
  _page(
    '/showroom/inquiries/:id',
    (s) => _withId(s, (id) => ShowroomInquiryScreen(inquiryId: id)),
  ),
];
