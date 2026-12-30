import 'dart:convert';

import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:go_router/go_router.dart';
import 'package:yallapp/core/config/build_config_data.dart';
import 'package:yallapp/core/l10n/l10n.dart';
import 'package:yallapp/core/routing/app_router.dart';
import 'package:flutter_riverpod/misc.dart' show Override;
import 'package:yallapp/modules/delivery/data/delivery_providers.dart';
import 'package:yallapp/modules/shared/pages/content_blocks.dart'
    show pageClockProvider;
import 'package:yallapp/modules/store/data/cart_controller.dart';

import '../../support/fake_api.dart';
import '../../support/test_app.dart';
import 'demo_api.dart';
import 'premium_academy.dart';
import 'studio_demo.dart';
import 'demo_images.dart';
import 'map_tiles.dart';
import 'page_fonts.dart';
import 'shot.dart';
import 'zad.dart';

export 'shot.dart';

/// Colors a client could pick in the dashboard.
const _forest = '#1E4D3F';
const _coral = '#E8795C';
const _nileBlue = '#123A5C';
const _sand = '#C9A24B';
const _harbour = '#1F4E5F';
const _berry = '#B03A5B';
const _charity = '#2F6B3A';

Map<String, dynamic> _appearance({
  required String template,
  required String font,
  String? secondary,
  String corners = 'soft',
  String? cards,
}) => {
  'template': template,
  'theme_mode': 'system',
  'user_can_change_mode': true,
  'secondary_color': secondary,
  'font': font,
  'corners': corners,
  'cards': cards,
};

/// The build with another app name.
BuildConfigData _named(BuildConfigData b, String name) => BuildConfigData(
  appType: b.appType,
  vertical: b.vertical,
  role: b.role,
  appName: name,
  shortName: b.shortName,
  siteUrl: b.siteUrl,
  apiBaseUrl: b.apiBaseUrl,
  authBaseUrl: b.authBaseUrl,
  androidPackage: b.androidPackage,
  iosBundleId: b.iosBundleId,
  versionName: b.versionName,
  versionCode: b.versionCode,
  primaryColor: b.primaryColor,
  splashColor: b.splashColor,
  template: b.template,
  font: b.font,
  clientId: b.clientId,
  iconUrl: b.iconUrl,
  logoUrl: b.logoUrl,
  firebaseAndroid: b.firebaseAndroid,
  firebaseIos: b.firebaseIos,
  huaweiAppId: b.huaweiAppId,
  analyticsUrl: b.analyticsUrl,
  analyticsKey: b.analyticsKey,
  appId: b.appId,
  linkBaseUrl: b.linkBaseUrl,
  siteLinkBaseUrl: b.siteLinkBaseUrl,
  crashReportUrl: b.crashReportUrl,
  sitePaths: b.sitePaths,
);

/// 112.3 The company's second app: the drivers' or the couriers' screens
/// are in it only.
BuildConfigData _driverApp(BuildConfigData b) =>
    b.copyWith(role: AppRole.driver);
BuildConfigData _courierApp(BuildConfigData b) =>
    b.copyWith(role: AppRole.courier);

/// 130.51 A school's staff app (116): its teachers' and staff's screens.
BuildConfigData _staffApp(BuildConfigData b) => b.copyWith(role: AppRole.staff);

/// The Sahm Express parcel's trip, Nasr City to Maadi: its middle, and its
/// ends.
const _sahmTrip = (lat: 30.0082, lng: 31.2935);
const _sahmEnds = [(lat: 30.0561, lng: 31.3301), (lat: 29.9602, lng: 31.2569)];

/// 110.5 The rider at Tahrir Square, for the live taxi screens.
class _TahrirLocator implements Locator {
  const _TahrirLocator();

  @override
  Future<LocateResult> current() async =>
      const LocateResult.found((lat: 30.0444, lng: 31.2357, accuracy: 8));
}

final _atTahrir = [locatorProvider.overrideWithValue(const _TahrirLocator())];

/// 130 The phone at Tahrir Square, for the Signature looks' pictures
/// (signature_screenshots_test.dart).
final atTahrir = _atTahrir;

/// A ride from Tahrir Square to Cairo Tower set on the ride form, with
/// "When" at the top and each car type's fare under it.
Future<void> _whereTo(WidgetTester tester, GoRouter router) async {
  // The app's strings in the shot's language.
  final l10n = tester.element(find.byKey(const ValueKey('ride-form'))).l10n;
  Future<void> place(String prefix, String address, String at) async {
    await tester.dragUntilVisible(
      find.byKey(ValueKey('$prefix-paste')),
      find.byKey(const ValueKey('ride-form')),
      const Offset(0, -150),
    );
    await tester.pumpAndSettle();
    await tester.enterText(find.byKey(ValueKey('$prefix-address')), address);
    await tester.tap(find.byKey(ValueKey('$prefix-paste')));
    await tester.pumpAndSettle();
    await tester.enterText(find.byKey(const ValueKey('paste-link-field')), at);
    await tester.tap(find.text(l10n.pasteLinkUse));
    await tester.pumpAndSettle();
  }

  await place('pickup', 'Tahrir Square', '30.0444, 31.2357');
  await place('dropoff', 'Cairo Tower, Zamalek', '30.0459, 31.2243');
  await tester.pump(const Duration(milliseconds: 600));
  await tester.pumpAndSettle();
  FocusManager.instance.primaryFocus?.unfocus();
  await tester.pumpAndSettle();
  await Scrollable.ensureVisible(tester.element(find.text(l10n.rideWhen)));
  await tester.pumpAndSettle();
}

/// One screenshot: which app, how it looks and where it goes.
class Shot {
  const Shot(
    this.name, {
    required this.api,
    required this.appType,
    this.template = AppTemplate.classic,
    this.dark = false,
    this.language = 'en',
    this.location,
    this.preferences = const {},
    this.after,
    this.size = shotSize,
    this.signedIn = true,
    this.loading = false,
    this.build,
    this.overrides = const [],
    this.mapTiles = false,
    this.mapCenter,
    this.designPictures = false,
    this.appName,
    this.mapAround = const [],
    this.shadows = false,
    this.prepare,
  });

  final String name;
  final FakeApi Function() api;
  final AppType appType;
  final AppTemplate template;
  final bool dark;
  final String language;

  /// Pushed after start-up; null keeps the first tab.
  final String? location;
  final Map<String, Object> preferences;

  /// Taps or scrolls once the screen is open.
  final Future<void> Function(WidgetTester tester, GoRouter router)? after;

  /// 123 Set up before the app opens (the premium academy's pictures and its
  /// lesson's video).
  final Future<void> Function(WidgetTester tester)? prepare;
  final Size size;
  final bool signedIn;

  /// Captures the first frame after [location] opens (loading states).
  final bool loading;

  /// 110.3 Changes to the build config (the app's name in the header).
  final BuildConfigData Function(BuildConfigData build)? build;

  /// 110.5 More provider overrides (the phone's position).
  final List<Override> overrides;

  /// 110.5 The drawn street map's tiles, for the live taxi screens.
  final bool mapTiles;

  /// Where the drawn map's tiles are made, when not central Cairo (the
  /// school bus in Maadi).
  final ({double lat, double lng})? mapCenter;

  /// The designs' drawn pictures in the image cache (Zad's places).
  final bool designPictures;

  /// 110.5 The app's name in the build, where a screen shows it (the live
  /// taxi map's name over the map).
  final String? appName;

  /// More places the drawn map's tiles are made around: a trip across the
  /// city, whose ends the map shows close up too.
  final List<({double lat, double lng})> mapAround;

  /// Real shadows for raised cards (tests draw them as outlines): the
  /// "elevated" card style.
  final bool shadows;

  /// Opens the app as the shot says; returns it, for [close].
  Future<TestApp> render(WidgetTester tester) async {
    final lightIcons = ValueNotifier(dark);
    final lightGesture = ValueNotifier(dark);
    addTearDown(lightIcons.dispose);
    addTearDown(lightGesture.dispose);
    usePhone(tester, size: size);
    // The Studio demos' texts in the app's language, as the API serves them.
    StudioDemo.language = language;
    addTearDown(() => StudioDemo.language = 'en');
    seedDemoImages();
    if (designPictures) await seedDesignPictures(tester);
    if (prepare != null) await prepare!(tester);
    if (mapTiles) {
      final at = mapCenter;
      at == null ? seedMapTiles() : seedMapTiles(lat: at.lat, lng: at.lng);
      for (final place in mapAround) {
        seedMapTiles(lat: place.lat, lng: place.lng);
      }
    }
    final app = TestApp(
      api: api(),
      appType: appType,
      template: template,
      signedIn: signedIn,
      guest: !signedIn,
      preferences: {
        'settings.theme_mode': dark ? 'dark' : 'light',
        'settings.language': language,
        ...preferences,
      },
      wrap: (app) => withStatusBar(
        app,
        lightIcons: lightIcons,
        lightGesture: lightGesture,
      ),
      overrides: [
        // 299.15 The greetings by the status bar's 9:41, unless the shot has
        // a time of its own.
        if (!overrides.any((o) => '$o'.startsWith('$pageClockProvider')))
          pageClockProvider.overrideWithValue(() {
            final now = DateTime.now();
            return DateTime(now.year, now.month, now.day, 9, 41);
          }),
        ...overrides,
      ],
      build: appName == null && build == null
          ? null
          : (b) {
              final named = appName == null ? b : _named(b, appName!);
              return build == null ? named : build!(named);
            },
    );
    await app.pump(tester);
    final router = app.container.read(appRouterProvider);
    if (location != null) {
      router.push(location!);
      if (loading) {
        await tester.pump();
        await tester.pump(const Duration(milliseconds: 400));
        return app;
      }
      await TestApp.settle(tester, 20);
    }
    if (after != null) {
      await after!(tester, router);
      await TestApp.settle(tester, 20);
    }
    // Let ink, page transitions and fades finish.
    await tester.pump(const Duration(seconds: 1));
    lightIcons.value = appWantsLightStatusBar(tester);
    lightGesture.value = await darkUnderGestureBar(tester);
    await tester.pump();
    expect(tester.takeException(), isNull, reason: name);
    return app;
  }

  /// 110.5 Closes the app after the screenshot: the live taxi screens'
  /// polling stops with it, so no timer is left.
  static Future<void> close(TestApp app, WidgetTester tester) async {
    await tester.pumpWidget(const SizedBox());
    app.container.dispose();
    await TestApp.settle(tester, 2);
  }
}

final websiteShots = <Shot>[
  // Academy, Yallapp's own colors.
  Shot('academy-home', api: DemoApi.academy, appType: AppType.lms),
  Shot(
    'academy-course',
    api: DemoApi.academy,
    appType: AppType.lms,
    location: '/course/1',
  ),
  Shot(
    'academy-lesson',
    api: DemoApi.academy,
    appType: AppType.lms,
    location: '/lesson/105',
  ),
  Shot(
    'academy-home-ar',
    api: () => DemoApi.academy(arabic: true),
    appType: AppType.lms,
    language: 'ar',
  ),
  Shot(
    'academy-home-dark',
    api: DemoApi.academy,
    appType: AppType.lms,
    dark: true,
  ),
  // Store: Yallapp's colors, then two client palettes.
  Shot(
    'store-home',
    api: DemoApi.store,
    appType: AppType.store,
    preferences: {CartController.storageKey: jsonEncode(DemoApi.cartItems())},
  ),
  Shot(
    'store-product',
    api: DemoApi.store,
    appType: AppType.store,
    location: '/product/21',
    preferences: {CartController.storageKey: jsonEncode(DemoApi.cartItems())},
  ),
  Shot(
    'store-cart',
    api: DemoApi.store,
    appType: AppType.store,
    preferences: {CartController.storageKey: jsonEncode(DemoApi.cartItems())},
    after: (tester, router) async => router.go('/cart'),
  ),
  Shot(
    'store-home-bold',
    api: () => DemoApi.store(
      primary: _forest,
      appearance: _appearance(
        template: 'bold',
        font: 'Outfit',
        secondary: _coral,
      ),
    ),
    appType: AppType.store,
    template: AppTemplate.bold,
    preferences: {CartController.storageKey: jsonEncode(DemoApi.cartItems())},
  ),
  Shot(
    'store-home-minimal',
    api: () => DemoApi.store(
      appearance: _appearance(template: 'minimal', font: 'Manrope'),
    ),
    appType: AppType.store,
    template: AppTemplate.minimal,
    preferences: {CartController.storageKey: jsonEncode(DemoApi.cartItems())},
  ),
  // 26 Restaurant: the menu, a dish's options and an order on its way.
  Shot(
    'restaurant-menu',
    api: DemoApi.restaurant,
    appType: AppType.store,
    after: (tester, router) async => router.go('/shop'),
  ),
  Shot(
    'restaurant-dish',
    api: DemoApi.restaurant,
    appType: AppType.store,
    location: '/product/53',
    after: (tester, router) async {
      await tester.tap(find.text('Add to cart'));
      await tester.pumpAndSettle();
      await tester.tap(find.text('Double'));
      await tester.tap(find.text('Cheddar'));
      await tester.ensureVisible(find.text('Fries'));
      await tester.pumpAndSettle();
      await tester.tap(find.text('Fries'));
    },
  ),
  Shot(
    'restaurant-order',
    api: DemoApi.restaurant,
    appType: AppType.store,
    location: '/account/orders/1042',
  ),
  // Bookings.
  Shot(
    'bookings-services',
    api: DemoApi.bookings,
    appType: AppType.booking,
    location: '/services',
  ),
  Shot(
    'bookings-slots',
    api: DemoApi.bookings,
    appType: AppType.booking,
    location: '/service/1',
    after: (tester, router) async {
      // Scroll to the free times and pick one.
      await tester.drag(
        find.byType(CustomScrollView).first,
        const Offset(0, -238),
      );
      await tester.pump(const Duration(milliseconds: 500));
      await tester.tap(find.text('11:00').first);
    },
  ),
  // 21 Clinic: a doctor's profile and the intake form.
  Shot(
    'clinic-doctor',
    api: DemoApi.clinic,
    appType: AppType.booking,
    location: '/service/1',
    after: (tester, router) async {
      await tester.tap(find.text('Dr. Kerem Aksoy').first);
      await tester.pump(const Duration(milliseconds: 500));
      await tester.tap(find.text('View profile'));
    },
  ),
  Shot(
    'clinic-intake',
    api: DemoApi.clinic,
    appType: AppType.booking,
    location: '/service/1',
    after: (tester, router) async {
      await tester.scrollUntilVisible(
        find.text('11:00'),
        200,
        scrollable: find.byType(Scrollable).first,
      );
      await tester.tap(find.text('11:00').first);
      await tester.pump(const Duration(milliseconds: 300));
      await tester.tap(find.textContaining(RegExp(r'^Book ')));
      await tester.pumpAndSettle();
      await tester.enterText(
        find.byKey(const ValueKey('intake-reason')),
        'A check-up and a cleaning. One tooth on the left is sensitive to '
        'cold.',
      );
      await tester.tap(find.text('No'));
      await tester.testTextInput.receiveAction(TextInputAction.done);
      FocusManager.instance.primaryFocus?.unfocus();
    },
  ),
  // 27 Gym & fitness: the day's classes and the membership.
  Shot(
    'fitness-timetable',
    api: DemoApi.fitness,
    appType: AppType.booking,
    after: (tester, router) async => router.go('/classes'),
  ),
  Shot(
    'fitness-membership',
    api: DemoApi.fitness,
    appType: AppType.booking,
    after: (tester, router) async => router.go('/memberships'),
  ),
  // Real estate, a client palette.
  Shot(
    'realestate-search',
    api: () => DemoApi.realEstate(
      primary: _nileBlue,
      appearance: _appearance(
        template: 'classic',
        font: 'Plus Jakarta Sans',
        secondary: _sand,
      ),
    ),
    appType: AppType.realEstate,
  ),
  Shot(
    'realestate-listing',
    api: () => DemoApi.realEstate(
      primary: _nileBlue,
      appearance: _appearance(
        template: 'classic',
        font: 'Plus Jakarta Sans',
        secondary: _sand,
      ),
    ),
    appType: AppType.realEstate,
    location: '/listing/1042',
  ),
  Shot(
    'realestate-search-ar',
    api: () => DemoApi.realEstate(
      arabic: true,
      primary: _nileBlue,
      appearance: _appearance(
        template: 'classic',
        font: 'Plus Jakarta Sans',
        secondary: _sand,
      ),
    ),
    appType: AppType.realEstate,
    language: 'ar',
  ),
  // News & blog, a client palette (23).
  Shot(
    'news-home',
    api: () => DemoApi.news(
      primary: _harbour,
      appearance: _appearance(
        template: 'minimal',
        font: 'Lexend',
        secondary: _berry,
      ),
    ),
    appType: AppType.news,
    template: AppTemplate.minimal,
  ),
  Shot(
    'news-article',
    api: () => DemoApi.news(
      primary: _harbour,
      appearance: _appearance(
        template: 'minimal',
        font: 'Lexend',
        secondary: _berry,
      ),
    ),
    appType: AppType.news,
    template: AppTemplate.minimal,
    location: '/article/101',
  ),
  // Events & tickets, a client palette (28).
  Shot(
    'events-list',
    api: () => DemoApi.events(
      primary: _berry,
      appearance: _appearance(
        template: 'bold',
        font: 'Outfit',
        secondary: _sand,
        corners: 'round',
        cards: 'elevated',
      ),
    ),
    appType: AppType.events,
    template: AppTemplate.bold,
    shadows: true,
  ),
  Shot(
    'events-ticket',
    api: () => DemoApi.events(
      primary: _berry,
      appearance: _appearance(
        template: 'bold',
        font: 'Outfit',
        secondary: _sand,
        corners: 'round',
        cards: 'elevated',
      ),
    ),
    appType: AppType.events,
    template: AppTemplate.bold,
    location: '/ticket/K7QM4XP2HD9W',
    shadows: true,
  ),
  // Charity & donations, a client palette (29).
  Shot(
    'charity-home',
    api: () => DemoApi.charity(
      primary: _charity,
      appearance: _appearance(
        template: 'bold',
        font: 'Manrope',
        secondary: _sand,
        corners: 'round',
      ),
    ),
    appType: AppType.donations,
    template: AppTemplate.bold,
  ),
  Shot(
    'charity-campaign',
    api: () => DemoApi.charity(
      primary: _charity,
      appearance: _appearance(
        template: 'bold',
        font: 'Manrope',
        secondary: _sand,
        corners: 'round',
      ),
    ),
    appType: AppType.donations,
    template: AppTemplate.bold,
    location: '/campaign/1',
  ),
  // 103R A home page designed in Yallapp Studio, light and dark.
  Shot('studio-cafe-home', api: DemoApi.studioCafe, appType: AppType.store),
  Shot(
    'studio-cafe-home-dark',
    api: DemoApi.studioCafe,
    appType: AppType.store,
    dark: true,
  ),
  // 104 A delivery company (Yallapp Studio): sending a parcel, following
  // it, and a courier's jobs.
  Shot('delivery-send', api: DemoApi.delivery, appType: AppType.delivery),
  Shot(
    'delivery-shipment',
    api: DemoApi.delivery,
    appType: AppType.delivery,
    location: '/shipment/1',
    mapTiles: true,
    mapCenter: _sahmTrip,
    mapAround: _sahmEnds,
  ),
  Shot(
    'delivery-courier',
    api: () => DemoApi.delivery(courier: true),
    appType: AppType.delivery,
    after: (tester, router) async => router.go('/courier'),
    appName: 'Nile Express Courier',
    build: _courierApp,
  ),
  // The website's delivery story, as Studio's delivery demo (Sahm Express):
  // sending, the parcel on the map, and the job waiting for Karim.
  Shot(
    'sahm-send',
    api: DemoApi.sahm,
    appName: 'Sahm Express',
    appType: AppType.delivery,
    template: AppTemplate.bold,
    shadows: true,
  ),
  Shot(
    'sahm-shipment',
    api: DemoApi.sahm,
    appName: 'Sahm Express',
    appType: AppType.delivery,
    template: AppTemplate.bold,
    location: '/shipment/1',
    mapTiles: true,
    mapCenter: _sahmTrip,
    mapAround: _sahmEnds,
    shadows: true,
  ),
  Shot(
    'sahm-courier',
    api: () => DemoApi.sahm(courier: true),
    appName: 'Sahm Express Courier',
    build: _courierApp,
    appType: AppType.delivery,
    template: AppTemplate.bold,
    location: '/courier-job/1',
    mapTiles: true,
    mapCenter: _sahmTrip,
    mapAround: _sahmEnds,
    shadows: true,
  ),
  // 104.8 For Yallapp Courier's page: Karim's job on its way to Maadi, and
  // his Done list once it's delivered.
  Shot(
    'sahm-courier-on-the-way',
    api: () => DemoApi.sahm(courier: true, courierStage: 'on_the_way'),
    appName: 'Sahm Express Courier',
    build: _courierApp,
    appType: AppType.delivery,
    template: AppTemplate.bold,
    location: '/courier-job/1',
    mapTiles: true,
    mapCenter: _sahmTrip,
    mapAround: _sahmEnds,
    shadows: true,
  ),
  Shot(
    'sahm-courier-done',
    api: () => DemoApi.sahm(courier: true, courierStage: 'delivered'),
    appName: 'Sahm Express Courier',
    build: _courierApp,
    appType: AppType.delivery,
    template: AppTemplate.bold,
    shadows: true,
    after: (tester, router) async {
      router.go('/courier');
      await tester.pumpAndSettle();
      await tester.tap(find.text('Done').first);
      await tester.pumpAndSettle();
    },
  ),
  // Yallapp Studio's demos: food delivery (Sofra Eats) and rides (Masar).
  Shot('food-restaurants', api: DemoApi.food, appType: AppType.food),
  Shot(
    'food-menu',
    api: DemoApi.food,
    appType: AppType.food,
    location: '/restaurant/1',
  ),
  Shot(
    'food-order',
    api: DemoApi.food,
    appType: AppType.food,
    location: '/food-order/1',
    mapTiles: true,
  ),
  Shot(
    'rides-where',
    api: DemoApi.rides,
    appType: AppType.rides,
    after: _whereTo,
    mapTiles: true,
  ),
  Shot(
    'rides-ride',
    api: DemoApi.rides,
    appType: AppType.rides,
    location: '/ride/1',
    mapTiles: true,
  ),
  Shot(
    'rides-driver',
    api: () => DemoApi.rides(driver: true),
    appType: AppType.rides,
    after: (tester, router) async => router.go('/driver'),
    appName: 'Masar Rides Driver',
    build: _driverApp,
    mapTiles: true,
  ),
  // 110.5 More of Studio's demos: a live taxi app (Lamha Taxi), a school
  // (Nakhla School) and an academy with many teachers (Rawaq Academy).
  Shot(
    'taxi-map',
    api: () => DemoApi.taxi(ride: false),
    appName: 'Lamha Taxi',
    appType: AppType.rides,
    template: AppTemplate.bold,
    overrides: _atTahrir,
    mapTiles: true,
    shadows: true,
  ),
  Shot(
    'taxi-ride',
    api: DemoApi.taxi,
    appName: 'Lamha Taxi',
    appType: AppType.rides,
    template: AppTemplate.bold,
    location: '/ride/1',
    overrides: _atTahrir,
    mapTiles: true,
    shadows: true,
  ),
  Shot(
    'taxi-driver',
    api: () => DemoApi.taxi(driver: true),
    appName: 'Lamha Taxi Driver',
    build: _driverApp,
    appType: AppType.rides,
    template: AppTemplate.bold,
    overrides: _atTahrir,
    mapTiles: true,
    after: (tester, router) async => router.go('/driver'),
    shadows: true,
  ),
  // The website's rides story: Ahmed on board, sharing the ride, and
  // Hany's week (130.51 in Lamha Taxi's look A, as its drivers' app is).
  Shot(
    'taxi-on-ride',
    api: () => DemoApi.taxi(onBoard: true),
    appName: 'Lamha Taxi',
    appType: AppType.rides,
    template: AppTemplate.bold,
    location: '/ride/1',
    overrides: _atTahrir,
    mapTiles: true,
    shadows: true,
  ),
  Shot(
    'taxi-earnings',
    api: () => lamhaStudioApi(driver: true, earnings: true),
    appName: 'Lamha Taxi Driver',
    build: _driverApp,
    appType: AppType.rides,
    template: AppTemplate.bold,
    prepare: StudioDemo.lamha.prepare,
    overrides: _atTahrir,
    mapTiles: true,
    shadows: true,
    after: (tester, router) async {
      router.go('/driver');
      await TestApp.settle(tester, 20);
      await tester.tap(find.text('Earnings'));
      await TestApp.settle(tester, 20);
      await tester.tap(find.text('This week'));
      await TestApp.settle(tester, 20);
      // The sheet up, for the week's days.
      await tester.drag(
        find.byKey(const ValueKey('driver-earnings')),
        const Offset(0, -350),
      );
    },
  ),
  Shot('school-today', api: DemoApi.school, appType: AppType.school),
  Shot(
    'school-classroom',
    api: DemoApi.school,
    appType: AppType.school,
    location: '/classroom/class/2/attendance',
  ),
  // The parent's area (Nakhla School).
  Shot(
    'school-parent',
    api: DemoApi.school,
    appType: AppType.school,
    after: (tester, router) async => router.go('/parent'),
  ),
  // The website's multi-vendor story: Zad's home, Bab El Sharq Grill's
  // menu, Zad Market's aisles by the kilo, and the groceries on their way.
  // 128 Zad as its Studio project is (test/support/zad_demo.json): the
  // photo-first home approved on 13 November 2026, its five named tabs,
  // Manrope, and its places in the demo's real photos.
  Shot(
    'zad-home',
    api: zadStudioApi,
    appName: 'Zad',
    appType: AppType.food,
    template: AppTemplate.bold,
    overrides: Zad.overrides,
    designPictures: true,
    prepare: StudioDemo.zad.prepare,
    shadows: true,
  ),
  Shot(
    'zad-grill',
    api: zadStudioApi,
    appName: 'Zad',
    appType: AppType.food,
    template: AppTemplate.bold,
    location: '/market/1',
    overrides: Zad.overrides,
    designPictures: true,
    prepare: StudioDemo.zad.prepare,
    shadows: true,
  ),
  Shot(
    'zad-market',
    api: zadStudioApi,
    appName: 'Zad',
    appType: AppType.food,
    template: AppTemplate.bold,
    location: '/market/3',
    overrides: Zad.overrides,
    designPictures: true,
    prepare: StudioDemo.zad.prepare,
    shadows: true,
  ),
  Shot(
    'zad-tracking',
    api: zadStudioApi,
    appName: 'Zad',
    appType: AppType.food,
    template: AppTemplate.bold,
    location: '/market-order/1207',
    overrides: Zad.overrides,
    designPictures: true,
    prepare: StudioDemo.zad.prepare,
    mapTiles: true,
    mapCenter: (lat: 30.0548, lng: 31.2195),
    shadows: true,
  ),
  Shot(
    'teachers-list',
    api: DemoApi.teachers,
    appType: AppType.lms,
    location: '/teachers',
  ),
  Shot(
    'teachers-teacher',
    api: DemoApi.teachers,
    appType: AppType.lms,
    location: '/teachers/1',
  ),
  Shot(
    'teachers-desk',
    api: DemoApi.teachers,
    appType: AppType.lms,
    after: (tester, router) async => router.go('/teacher-desk'),
  ),
  // 130.17 130.18 Ufuq Academy's Signature looks' homes, by day and by night.
  for (final letter in ['a', 'b'])
    for (final dark in [false, true])
      Shot(
        'premium-academy-sig-$letter-home${dark ? '-dark' : ''}',
        dark: dark,
        api: () =>
            premiumAcademyApi(look: 'signatures/premium-academy_$letter.json'),
        appType: AppType.lms,
        prepare: preparePremiumAcademy,
        overrides: premiumAcademyOverrides,
        shadows: true,
      ),
  // 123 The premium academy's demo, Ufuq Academy (its story page too).
  for (final (name, location) in [
    ('premium-home', null),
    ('premium-explore', '/courses'),
    ('premium-course', '/course/1'),
    ('premium-lesson', '/lesson/301'),
    ('premium-mine', '/my-courses'),
    ('premium-account', '/account'),
    ('premium-cart', '/course-cart'),
    // 128.8 The approved home by night too.
    ('premium-home-dark', null),
  ])
    Shot(
      name,
      dark: name.endsWith('-dark'),
      // The course's page as a student sees it before joining.
      api: name == 'premium-course'
          ? () => premiumAcademyApi(enrolled: false)
          : premiumAcademyApi,
      appType: AppType.lms,
      prepare: preparePremiumAcademy,
      overrides: premiumAcademyOverrides,
      shadows: true,
      preferences: name == 'premium-cart'
          ? const {'lms.course_cart': '[1,3]'}
          : const {},
      after: location == null
          ? null
          : (tester, router) async => router.go(location),
    ),
  // 124.7 Studio's other demos as their apps are (studio_demo.dart): each
  // demo's Studio home with its header, bar and look, and two of the
  // screens it is for, inside the Studio pages drawn around them.
  Shot(
    'sahm-home',
    api: sahmStudioApi,
    appName: 'Sahm Express',
    appType: AppType.delivery,
    template: AppTemplate.bold,
    prepare: StudioDemo.sahm.prepare,
    shadows: true,
  ),
  Shot(
    'sahm-tracking',
    api: sahmStudioApi,
    appName: 'Sahm Express',
    appType: AppType.delivery,
    template: AppTemplate.bold,
    prepare: StudioDemo.sahm.prepare,
    location: '/shipment/1',
    mapTiles: true,
    mapCenter: _sahmTrip,
    mapAround: _sahmEnds,
    shadows: true,
  ),
  // The company's couriers' app: the job waiting for Karim.
  Shot(
    'sahm-job',
    api: () => sahmStudioApi(courier: true),
    appName: 'Sahm Express Courier',
    build: _courierApp,
    appType: AppType.delivery,
    template: AppTemplate.bold,
    prepare: StudioDemo.sahm.prepare,
    location: '/courier-job/1',
    mapTiles: true,
    mapCenter: _sahmTrip,
    mapAround: _sahmEnds,
    shadows: true,
  ),
  Shot(
    'sofra-home',
    api: sofraStudioApi,
    appName: 'Sofra Eats',
    appType: AppType.food,
    template: AppTemplate.bold,
    prepare: (tester) => StudioDemo.sofra.prepare(tester, sofraPhotos),
    shadows: true,
  ),
  Shot(
    'sofra-menu',
    api: sofraStudioApi,
    appName: 'Sofra Eats',
    appType: AppType.food,
    template: AppTemplate.bold,
    prepare: (tester) => StudioDemo.sofra.prepare(tester, sofraPhotos),
    location: '/restaurant/1',
    shadows: true,
  ),
  Shot(
    'sofra-order',
    api: sofraStudioApi,
    appName: 'Sofra Eats',
    appType: AppType.food,
    template: AppTemplate.bold,
    prepare: (tester) => StudioDemo.sofra.prepare(tester, sofraPhotos),
    location: '/food-order/1',
    mapTiles: true,
    shadows: true,
  ),
  // 130.1–130.6 The Signature looks of Sofra Eats, Zad and Sahm Express
  // (test/support/signatures): each look's home by day and by
  // night, as a project started from it is.
  for (final dark in [false, true])
    Shot(
      'food-delivery-sig-a-home${dark ? '-dark' : ''}',
      dark: dark,
      api: () =>
          sofraStudioApi(look: StudioDemo.signature('food-delivery', 'a')),
      appName: 'Sofra Eats',
      appType: AppType.food,
      template: AppTemplate.bold,
      prepare: (tester) => StudioDemo.signature(
        'food-delivery',
        'a',
      ).prepare(tester, sofraPhotos),
      shadows: true,
    ),
  for (final dark in [false, true])
    Shot(
      'food-delivery-sig-b-home${dark ? '-dark' : ''}',
      dark: dark,
      api: () => sofraStudioApi(
        look: StudioDemo.signature('food-delivery', 'b'),
        primaryColor: '#875800',
      ),
      appName: 'Sofra Eats',
      appType: AppType.food,
      template: AppTemplate.bold,
      prepare: (tester) => StudioDemo.signature(
        'food-delivery',
        'b',
      ).prepare(tester, sofraPhotos),
      shadows: true,
    ),
  for (final dark in [false, true])
    Shot(
      'multi-vendor-sig-a-home${dark ? '-dark' : ''}',
      dark: dark,
      api: () => zadStudioApi(look: StudioDemo.signature('multi-vendor', 'a')),
      appName: 'Zad',
      appType: AppType.food,
      template: AppTemplate.bold,
      overrides: Zad.overrides,
      designPictures: true,
      prepare: StudioDemo.signature('multi-vendor', 'a').prepare,
      shadows: true,
    ),
  for (final dark in [false, true])
    Shot(
      'multi-vendor-sig-b-home${dark ? '-dark' : ''}',
      dark: dark,
      api: () => zadStudioApi(
        look: StudioDemo.signature('multi-vendor', 'b'),
        primaryColor: '#134A36',
      ),
      appName: 'Zad',
      appType: AppType.food,
      template: AppTemplate.bold,
      overrides: Zad.overrides,
      designPictures: true,
      prepare: StudioDemo.signature('multi-vendor', 'b').prepare,
      shadows: true,
    ),
  for (final dark in [false, true])
    Shot(
      'delivery-sig-a-home${dark ? '-dark' : ''}',
      dark: dark,
      api: () => sahmStudioApi(look: StudioDemo.signature('delivery', 'a')),
      appName: 'Sahm Express',
      appType: AppType.delivery,
      template: AppTemplate.bold,
      prepare: StudioDemo.signature('delivery', 'a').prepare,
      shadows: true,
    ),
  for (final dark in [false, true])
    Shot(
      'delivery-sig-b-home${dark ? '-dark' : ''}',
      dark: dark,
      api: () => sahmStudioApi(look: StudioDemo.signature('delivery', 'b')),
      appName: 'Sahm Express',
      appType: AppType.delivery,
      template: AppTemplate.bold,
      prepare: StudioDemo.signature('delivery', 'b').prepare,
      shadows: true,
    ),
  // end 130.1–130.6
  // A ride app opens on its Ride tab; its Studio home is the next tab.
  Shot(
    'masar-home',
    api: masarStudioApi,
    appName: 'Masar Rides',
    appType: AppType.rides,
    template: AppTemplate.bold,
    prepare: StudioDemo.masar.prepare,
    shadows: true,
    after: (tester, router) async => router.go('/page/home'),
  ),
  Shot(
    'masar-where',
    api: () => masarStudioApi(ride: false),
    appName: 'Masar Rides',
    appType: AppType.rides,
    template: AppTemplate.bold,
    prepare: StudioDemo.masar.prepare,
    shadows: true,
    // 128 Masar opens on its Studio home (its Ride tab); "Search a place"
    // opens the ride form.
    after: (tester, router) async {
      router.go('/ride');
      await TestApp.settle(tester, 20);
      await _whereTo(tester, router);
    },
    mapTiles: true,
  ),
  Shot(
    'masar-driver',
    api: () => masarStudioApi(driver: true),
    appName: 'Masar Rides Driver',
    build: _driverApp,
    appType: AppType.rides,
    template: AppTemplate.bold,
    prepare: StudioDemo.masar.prepare,
    shadows: true,
    after: (tester, router) async => router.go('/driver'),
    mapTiles: true,
  ),
  // Lamha Taxi opens on its live map, the free taxis around the rider.
  Shot(
    'lamha-home',
    api: () => lamhaStudioApi(ride: false),
    appName: 'Lamha Taxi',
    appType: AppType.rides,
    template: AppTemplate.bold,
    prepare: StudioDemo.lamha.prepare,
    overrides: _atTahrir,
    mapTiles: true,
    shadows: true,
  ),
  Shot(
    'lamha-ride',
    api: () => lamhaStudioApi(onBoard: true),
    appName: 'Lamha Taxi',
    appType: AppType.rides,
    template: AppTemplate.bold,
    prepare: StudioDemo.lamha.prepare,
    location: '/ride/1',
    overrides: _atTahrir,
    mapTiles: true,
    shadows: true,
  ),
  Shot(
    'lamha-driver',
    api: () => lamhaStudioApi(driver: true),
    appName: 'Lamha Taxi Driver',
    build: _driverApp,
    appType: AppType.rides,
    template: AppTemplate.bold,
    prepare: StudioDemo.lamha.prepare,
    overrides: _atTahrir,
    mapTiles: true,
    shadows: true,
    after: (tester, router) async => router.go('/driver'),
  ),
  // 128 The approved home: Maths now, at 08:10, the staff app's teachers
  // elsewhere.
  Shot(
    'nakhla-home',
    api: () => nakhlaStudioApi(staffApp: true),
    appName: 'Nakhla School',
    appType: AppType.school,
    prepare: StudioDemo.nakhla.prepare,
    overrides: _nakhlaMorning,
    shadows: true,
  ),
  // 130.13–130.18 The Signature looks' homes, by day and by night.
  for (final (name, look) in [
    ('school-sig-a', StudioDemo.signature('school', 'a')),
    ('school-sig-b', StudioDemo.signature('school', 'b')),
  ])
    for (final dark in [false, true])
      Shot(
        '$name-home${dark ? '-dark' : ''}',
        dark: dark,
        api: () => nakhlaStudioApi(staffApp: true, look: look),
        appName: 'Nakhla School',
        appType: AppType.school,
        prepare: look.prepare,
        overrides: _nakhlaMorning,
        shadows: true,
      ),
  // 267 Nakhla School's look C, the crest (new beside A and B): its home
  // by day and by night, and the website's school story in it: the Parent
  // tab, the bus, the homework, the library, the fees, the news, a
  // teacher's attendance and payslip (its titles in Playfair Display).
  for (final dark in [false, true])
    _crest('school-sig-c-home${dark ? '-dark' : ''}', dark: dark),
  // The home further down: the bus live, the shortcuts and the news.
  _crest(
    'school-c-home',
    after: (tester, router) async => _scrollDown(tester, 370),
  ),
  // 312 Look D, the model: its home by day and by night.
  for (final dark in [false, true])
    _schoolModel('school-sig-d-home${dark ? '-dark' : ''}', dark: dark),
  _crest(
    'school-c-parent',
    after: (tester, router) async => router.go('/parent'),
  ),
  _crest(
    'school-c-bus',
    map: true,
    location: '/school/bus?student=11',
    mapTiles: true,
    mapCenter: (lat: 29.9641, lng: 31.2531),
  ),
  _crest('school-c-homework', location: '/school/homework'),
  _crest('school-c-library', location: '/school/library'),
  _crest('school-c-fees', location: '/school/fees?student=11'),
  _crest('school-c-news', location: '/school/news'),
  _crest(
    'school-c-classroom',
    staffApp: false,
    location: '/classroom/class/2/attendance',
  ),
  _crest(
    'school-c-payslip',
    appName: 'Nakhla School Staff',
    build: _staffApp,
    location: '/staff/payslip/42',
  ),
  for (final (name, look) in [
    ('teachers-sig-a', StudioDemo.signature('teachers', 'a')),
    ('teachers-sig-b', StudioDemo.signature('teachers', 'b')),
  ])
    for (final dark in [false, true])
      Shot(
        '$name-home${dark ? '-dark' : ''}',
        dark: dark,
        api: () => rawaqStudioApi(staffApp: true, look: look),
        appName: 'Rawaq Academy',
        appType: AppType.lms,
        prepare: (tester) => look.prepare(tester, rawaqPhotos),
        shadows: true,
      ),
  // 130.51 The website's school story: homework, the bus coming, the
  // fees and the library, as Nakhla School's app is (its look A: each
  // screen under the look's glass header), and a teacher's payslip in its
  // staff app.
  Shot(
    'school-homework',
    api: () => nakhlaStudioApi(staffApp: true),
    appName: 'Nakhla School',
    appType: AppType.school,
    prepare: StudioDemo.nakhla.prepare,
    location: '/school/homework',
    shadows: true,
  ),
  Shot(
    'school-bus',
    api: () => nakhlaStudioApi(map: true, staffApp: true),
    appName: 'Nakhla School',
    appType: AppType.school,
    prepare: StudioDemo.nakhla.prepare,
    location: '/school/bus?student=11',
    mapTiles: true,
    mapCenter: (lat: 29.9641, lng: 31.2531),
    shadows: true,
  ),
  Shot(
    'school-fees',
    api: () => nakhlaStudioApi(staffApp: true),
    appName: 'Nakhla School',
    appType: AppType.school,
    prepare: StudioDemo.nakhla.prepare,
    location: '/school/fees?student=11',
    shadows: true,
  ),
  Shot(
    'school-library',
    api: () => nakhlaStudioApi(staffApp: true),
    appName: 'Nakhla School',
    appType: AppType.school,
    prepare: StudioDemo.nakhla.prepare,
    location: '/school/library',
    shadows: true,
  ),
  Shot(
    'school-payslip',
    api: () => nakhlaStudioApi(staffApp: true),
    appName: 'Nakhla School Staff',
    build: _staffApp,
    appType: AppType.school,
    prepare: StudioDemo.nakhla.prepare,
    location: '/staff/payslip/42',
    shadows: true,
  ),
  Shot(
    'nakhla-parent',
    api: () => nakhlaStudioApi(staffApp: true),
    appName: 'Nakhla School',
    appType: AppType.school,
    prepare: StudioDemo.nakhla.prepare,
    after: (tester, router) async => router.go('/parent'),
    shadows: true,
  ),
  Shot(
    'nakhla-classroom',
    api: nakhlaStudioApi,
    appName: 'Nakhla School',
    appType: AppType.school,
    prepare: StudioDemo.nakhla.prepare,
    location: '/classroom/class/2/attendance',
    shadows: true,
  ),
  Shot(
    'rawaq-home',
    api: () => rawaqStudioApi(staffApp: true),
    appName: 'Rawaq Academy',
    appType: AppType.lms,
    prepare: (tester) => StudioDemo.rawaq.prepare(tester, rawaqPhotos),
    shadows: true,
  ),
  Shot(
    'rawaq-teacher',
    api: () => rawaqStudioApi(staffApp: true),
    appName: 'Rawaq Academy',
    appType: AppType.lms,
    prepare: (tester) => StudioDemo.rawaq.prepare(tester, rawaqPhotos),
    location: '/teachers/1',
    shadows: true,
  ),
  Shot(
    'rawaq-desk',
    api: rawaqStudioApi,
    appName: 'Rawaq Academy',
    appType: AppType.lms,
    prepare: (tester) => StudioDemo.rawaq.prepare(tester, rawaqPhotos),
    after: (tester, router) async => router.go('/teacher-desk'),
    shadows: true,
  ),
  // 126 Safra, Studio's travel demo: its home, a hotel and the trip.
  Shot(
    'safra-explore',
    api: safraStudioApi,
    appName: 'Safra',
    appType: AppType.travel,
    prepare: prepareSafra,
    shadows: true,
  ),
  Shot(
    'safra-hotel',
    api: safraStudioApi,
    appName: 'Safra',
    appType: AppType.travel,
    prepare: prepareSafra,
    location: '/travel/hotel/1',
    shadows: true,
  ),
  Shot(
    'safra-trip',
    api: safraStudioApi,
    appName: 'Safra',
    appType: AppType.travel,
    prepare: prepareSafra,
    after: (tester, router) async => router.go('/trips'),
    shadows: true,
  ),
];

/// 267 The page scrolled [by] points, its parts' entrances played.
Future<void> _scrollDown(WidgetTester tester, double by) async {
  final list = find
      .byWidgetPredicate(
        (w) => w is Scrollable && w.axisDirection == AxisDirection.down,
      )
      .first;
  final position = (tester.state(list) as ScrollableState).position;
  position.jumpTo(by.clamp(0.0, position.maxScrollExtent));
  for (var i = 0; i < 8; i++) {
    await tester.pump(const Duration(milliseconds: 200));
  }
}

/// 267 A shot of Nakhla School's look C (the crest), at 08:10 on a school
/// day, its serif from the platform's copy kept with the tests.
Shot _crest(
  String name, {
  bool dark = false,
  bool map = false,
  bool staffApp = true,
  String appName = 'Nakhla School',
  String? location,
  bool mapTiles = false,
  ({double lat, double lng})? mapCenter,
  BuildConfigData Function(BuildConfigData build)? build,
  Future<void> Function(WidgetTester tester, GoRouter router)? after,
}) {
  final look = StudioDemo.signature('school', 'c');
  return Shot(
    name,
    dark: dark,
    api: () => nakhlaStudioApi(
      map: map,
      staffApp: staffApp,
      look: look,
      primaryColor: '#173B2F',
    ),
    appName: appName,
    build: build,
    appType: AppType.school,
    // Its homework's crayons too (public/toys-photos, CC0).
    prepare: (tester) =>
        look.prepare(tester, const ['/toys-photos/crayons-pastel.jpg']),
    overrides: [..._nakhlaMorning, ...pageFontOverrides],
    location: location,
    mapTiles: mapTiles,
    mapCenter: mapCenter,
    shadows: true,
    after: after,
  );
}

/// 312 A shot of Nakhla School's look D (the model), with Lina on the
/// school bus.
Shot _schoolModel(String name, {bool dark = false, String language = 'en'}) {
  final look = StudioDemo.signature('school', 'd');
  return Shot(
    name,
    dark: dark,
    language: language,
    api: () => nakhlaStudioApi(
      staffApp: true,
      look: look,
      primaryColor: '#0E7284',
      onBus: true,
    ),
    appName: 'Nakhla School',
    appType: AppType.school,
    prepare: (tester) async {
      await look.prepare(tester);
      await prepareSchoolModel(tester);
    },
    overrides: [
      pageClockProvider.overrideWithValue(() {
        final now = DateTime.now();
        return DateTime(now.year, now.month, now.day, 14, 34);
      }),
      ...pageFontOverrides,
    ],
    shadows: true,
  );
}

/// 128 Nakhla School's approved home at 08:10 on a school day: Maths now,
/// Arabic next.
final _nakhlaMorning = <Override>[
  pageClockProvider.overrideWithValue(() {
    final now = DateTime.now();
    return DateTime(now.year, now.month, now.day, 8, 10);
  }),
];
