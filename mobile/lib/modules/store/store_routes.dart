import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../core/api/models/models.dart';
import '../../core/config/build_config_data.dart';
import '../../core/l10n/l10n.dart';
import '../../core/l10n/vertical_wording.dart';
import '../../core/routing/app_module.dart';
import '../../core/routing/paths.dart';
import '../../core/theme/app_icons.dart';
import '../shared/account/profile_screen.dart';
import '../shared/shared_routes.dart';
import 'data/cart_controller.dart';
import 'screens/bouquet_builder_screen.dart';
import 'screens/boutiques_screen.dart';
import 'screens/cart_screen.dart';
import 'screens/compare_screen.dart';
import 'screens/pc_builder_screen.dart';
import 'widgets/trade_in.dart';
import 'screens/menu_screen.dart';
// 289.16
import 'screens/my_groups_screen.dart';
import 'screens/points_screen.dart';
import 'screens/product_reviews_screen.dart';
import 'screens/product_screen.dart';
import 'screens/shop_screen.dart';
import 'screens/store_home_screen.dart';
// 289.15
import 'screens/wheel_screen.dart';
// 289.17
import 'screens/live_screen.dart';
import 'screens/wishlist_screen.dart';
import '../news/news_routes.dart' show articlesTabScreen;

/// The Store module: home, shop, cart and the account as tabs, and the
/// product pages.
final storeModule = AppModule(
  tabPaths: {Paths.home, Paths.shop, Paths.cart, Paths.account},
  screens: _screens,
  defaultTabs: (_) => _defaultTabs,
  screenLocation: (screen, config) => switch (screen) {
    // 242 The site's blog.
    BuiltInScreen.articles => Paths.articles,
    BuiltInScreen.courses => Paths.shop,
    // 26 A restaurant's Menu tab (the layout's search screen) opens its menu.
    BuiltInScreen.search =>
      config?.vertical == AppVertical.restaurant
          ? Paths.shop
          : '${Paths.shop}?focus=1',
    BuiltInScreen.account => Paths.account,
    BuiltInScreen.settings => Paths.settings,
    BuiltInScreen.notifications => Paths.notifications,
    BuiltInScreen.cart => Paths.cart,
    BuiltInScreen.orders => Paths.orders,
    // 212 A store's favourites are its wishlist.
    BuiltInScreen.favorites => Paths.wishlist,
    BuiltInScreen.myCourses ||
    BuiltInScreen.messages ||
    BuiltInScreen.services ||
    BuiltInScreen.appointments ||
    BuiltInScreen.bookmarks => null,
    BuiltInScreen.classes || BuiltInScreen.memberships => null,
    BuiltInScreen.events || BuiltInScreen.tickets => null,
    BuiltInScreen.sendParcel ||
    BuiltInScreen.shipments ||
    BuiltInScreen.courier ||
    BuiltInScreen.restaurants ||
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
    BuiltInScreen.myRealty ||
    BuiltInScreen.hsHome ||
    BuiltInScreen.hsOrders ||
    BuiltInScreen.hsWork ||
    BuiltInScreen.club ||
    BuiltInScreen.foodOrders ||
    BuiltInScreen.restaurant ||
    BuiltInScreen.campaigns ||
    BuiltInScreen.myDonations => null,
  },
  routes: _pushedRoutes,
  badges: (ref) => {Paths.cart: ref.watch(cartCountProvider)},
);

final _defaultTabs = [
  ShellTab(
    icon: AppIcons.home,
    label: (c) => c.l10n.tabHome,
    location: Paths.home,
  ),
  ShellTab(
    icon: AppIcons.shop,
    label: (c) => c.words.shop,
    location: Paths.shop,
  ),
  ShellTab(
    icon: AppIcons.cart,
    label: (c) => c.l10n.tabCart,
    location: Paths.cart,
  ),
  ShellTab(
    icon: AppIcons.account,
    label: (c) => c.l10n.tabAccount,
    location: Paths.account,
  ),
];

List<TabScreen> _screens() => [
  TabScreen(Paths.home, (state) => const StoreHomeScreen()),
  // 242 The site's blog: its posts, natively.
  articlesTabScreen(),
  TabScreen(Paths.shop, (state) {
    final q = state.uri.queryParameters;
    // 26 A restaurant's Shop tab is its menu; search and filters stay the shop's.
    if (q.isEmpty) return const _MenuOrShop();
    return ShopScreen(
      key: const ValueKey('shop'),
      initialCategory: int.tryParse(q['category'] ?? ''),
      initialOnSale: q['sale'] == '1',
      initialOrder: productOrderFrom(q['sort']),
      // 212 A Studio filter element's choice (`size`, `colour`, `f.<key>`,
      // the price, the brand).
      initialFilters: {
        for (final e in q.entries)
          if (e.value.isNotEmpty &&
              (e.key == 'size' ||
                  e.key == 'colour' ||
                  e.key == 'brand' ||
                  e.key == 'min_price' ||
                  e.key == 'max_price' ||
                  e.key.startsWith('f.')))
            e.key: e.value,
      },
    );
  }),
  TabScreen(Paths.cart, (state) => const CartScreen()),
  TabScreen(
    Paths.account,
    (state) => const ProfileScreen(),
    routes: accountSubRoutes(
      extra: [
        // 91.4 The customer's loyalty points.
        GoRoute(
          path: 'points',
          parentNavigatorKey: rootNavigatorKey,
          pageBuilder: (context, state) => appPage(state, const PointsScreen()),
        ),
        // 289.16 The customer's groups; `pay` opens a group's order payment.
        GoRoute(
          path: 'groups',
          parentNavigatorKey: rootNavigatorKey,
          pageBuilder: (context, state) => appPage(
            state,
            MyGroupsScreen(
              payGroupId: int.tryParse(state.uri.queryParameters['pay'] ?? ''),
            ),
          ),
        ),
      ],
    ),
  ),
];

/// 26 The Shop tab: a restaurant's menu, or the shop.
class _MenuOrShop extends ConsumerWidget {
  const _MenuOrShop();

  @override
  Widget build(BuildContext context, WidgetRef ref) =>
      ref.watch(appVerticalProvider) == AppVertical.restaurant
      ? const MenuScreen()
      : const ShopScreen(key: ValueKey('shop'));
}

List<RouteBase> _pushedRoutes() => [
  // 212 The wishlist.
  GoRoute(
    path: Paths.wishlist,
    pageBuilder: (context, state) => appPage(state, const WishlistScreen()),
  ),
  // 289 The store's boutiques, and a boutique with its products.
  GoRoute(
    path: Paths.boutiques,
    pageBuilder: (context, state) => appPage(state, const BoutiquesScreen()),
    routes: [
      GoRoute(
        path: ':id',
        pageBuilder: (context, state) {
          final id = intParam(state, 'id');
          return appPage(
            state,
            id == null ? const NotFoundScreen() : BoutiqueScreen(vendorId: id),
          );
        },
      ),
    ],
  ),
  // 289.15 The shop's spin wheel.
  GoRoute(
    path: Paths.wheel,
    pageBuilder: (context, state) => appPage(state, const WheelScreen()),
  ),
  // 289.17 A shop's live, its video on YouTube or Facebook.
  GoRoute(
    path: '/shop-live/:id',
    pageBuilder: (context, state) {
      final id = intParam(state, 'id');
      return appPage(
        state,
        id == null ? const NotFoundScreen() : LiveScreen(id: id),
      );
    },
  ),
  // 162 Build your bouquet.
  GoRoute(
    path: Paths.bouquet,
    pageBuilder: (context, state) =>
        appPage(state, const BouquetBuilderScreen()),
  ),
  // 211 Products compared, the trade-in estimator, Build your PC and the
  // shop filtered by a spec's value.
  GoRoute(
    path: Paths.compare,
    pageBuilder: (context, state) => appPage(state, const CompareScreen()),
  ),
  GoRoute(
    path: Paths.tradeIn,
    pageBuilder: (context, state) => appPage(state, const TradeInScreen()),
  ),
  GoRoute(
    path: Paths.pcBuilder,
    pageBuilder: (context, state) => appPage(state, const PcBuilderScreen()),
  ),
  GoRoute(
    path: '/spec-products',
    pageBuilder: (context, state) {
      final q = state.uri.queryParameters;
      final spec = q['spec'] ?? '';
      final value = q['value'] ?? '';
      return appPage(
        state,
        spec.isEmpty || value.isEmpty
            ? const NotFoundScreen()
            : SpecProductsScreen(spec: spec, value: value),
      );
    },
  ),
  GoRoute(
    path: '/product/:id',
    pageBuilder: (context, state) {
      final id = intParam(state, 'id');
      return appPage(
        state,
        id == null
            ? const NotFoundScreen()
            : ProductScreen(
                productId: id,
                // 152 Opened from a Studio element's link: the shop if it's gone.
                orShop: state.uri.queryParameters['or'] == 'shop',
              ),
      );
    },
    routes: [
      GoRoute(
        path: 'reviews',
        pageBuilder: (context, state) {
          final id = intParam(state, 'id');
          return appPage(
            state,
            id == null
                ? const NotFoundScreen()
                : ProductReviewsScreen(productId: id),
          );
        },
      ),
    ],
  ),
];
