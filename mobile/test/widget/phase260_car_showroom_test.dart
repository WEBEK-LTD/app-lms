import 'package:flutter/material.dart';
import 'package:flutter_riverpod/misc.dart' show Override;
import 'package:flutter_test/flutter_test.dart';
import 'package:yallapp/core/api/models/models.dart';
import 'package:yallapp/core/config/build_config_data.dart';
import 'package:yallapp/core/format/dates.dart';
import 'package:yallapp/core/routing/app_router.dart';
import 'package:yallapp/core/services/push_service.dart';
import 'package:yallapp/core/widgets/buttons.dart';
import 'package:yallapp/modules/car_showroom/car_showroom_routes.dart';
import 'package:yallapp/modules/car_showroom/data/showroom_api.dart';
import 'package:yallapp/modules/car_showroom/data/showroom_providers.dart';
import 'package:yallapp/modules/car_showroom/showroom_paths.dart';
import 'package:yallapp/modules/chat/data/chat_api.dart';
import 'package:yallapp/modules/chat/data/chat_media.dart';
import 'package:yallapp/modules/shared/pages/page_actions.dart';

import '../support/fake_api.dart';
import '../support/fake_chat_api.dart';
import '../support/fixtures.dart';
import '../support/showroom_fixtures.dart';
import '../support/test_app.dart';

/// 260 A car showroom app: the cars and their filters, a car's page,
/// renting with payment, test drives, selling your car, inquiries and the
/// person's bookings, on the hosted API's Showroom endpoints.
FakeApi _api({
  bool rentals = true,
  bool testDrives = true,
  bool sell = true,
  bool finance = true,
}) =>
    FakeApi(
        config: {
          ...configJson(lms: null, languages: languagesJson()),
          'showroom': showroomConfigJson(
            rentals: rentals,
            testDrives: testDrives,
            sell: sell,
            finance: finance,
          ),
        },
      )
      ..me = userJson()
      ..showroomHandler = showroomAnswer;

TestApp _app(
  FakeApi api, {
  String lang = 'en',
  bool signedIn = true,
  List<Override> overrides = const [],
}) => TestApp(
  api: api,
  appType: AppType.carShowroom,
  signedIn: signedIn,
  preferences: {'settings.language': lang},
  overrides: overrides,
);

Future<void> _go(TestApp app, WidgetTester tester, String location) async {
  final router = app.container.read(appRouterProvider);
  if (app.container.read(appModuleProvider).isTabPath(location)) {
    router.go(location);
  } else {
    router.push(location);
  }
  await TestApp.settle(tester, 20);
}

/// A phone; [height] taller for pages read to the end at once.
void _phone(WidgetTester tester, {double height = 844}) {
  final view = tester.view
    ..physicalSize = Size(390, height) * 2
    ..devicePixelRatio = 2;
  addTearDown(view.reset);
}

Future<void> _tap(WidgetTester tester, Finder finder) async {
  await tester.ensureVisible(finder);
  await tester.pump();
  await tester.tap(finder);
  await TestApp.settle(tester, 20);
}

/// The photos' API on the fake API, and a media gate that keeps the bytes.
class _Uploads implements ChunkedUploads {
  _Uploads(FakeApi api) : _real = ShowroomUploads(api, MediaGate.standalone());

  final ShowroomUploads _real;
  final sent = <int>[];

  @override
  Future<ChatUpload> startUpload({
    required String name,
    required int size,
    required String type,
    int? durationSeconds,
  }) => _real.startUpload(name: name, size: size, type: type);

  @override
  Future<ChatUpload> resumeUpload(String uploadId) =>
      _real.resumeUpload(uploadId);

  @override
  Future<void> completeUpload(String uploadId) =>
      _real.completeUpload(uploadId);

  @override
  Future<int> uploadOffset(String uploadUrl) async => sent.length;

  @override
  Future<int> sendChunk(String uploadUrl, int offset, List<int> bytes) async {
    sent.addAll(bytes);
    return offset + bytes.length;
  }
}

void main() {
  testWidgets('260 the tabs, the cars and a filter', (tester) async {
    _phone(tester);
    final api = _api();
    final app = _app(api);
    await app.pump(tester);
    await _go(app, tester, ShowroomPaths.cars);
    expect(find.text('Cars'), findsWidgets);
    expect(find.text('Saved'), findsWidgets);
    expect(find.text('Bookings'), findsWidgets);
    expect(find.text('2021 Toyota Corolla'), findsOneWidget);
    expect(find.text('2021 Kia Picanto'), findsOneWidget);
    await _tap(tester, find.widgetWithText(PillChip, 'For rent'));
    final last = api.showroomRequests.lastWhere(
      (r) => r.path == '/showroom/vehicles',
    );
    expect(last.query?['listing'], 'rent');
    expect(find.text('2021 Toyota Corolla'), findsNothing);
  });

  testWidgets('260 a car for sale: specs, inspection and monthly payments', (
    tester,
  ) async {
    _phone(tester, height: 2600);
    final app = _app(_api());
    await app.pump(tester);
    await _go(app, tester, ShowroomPaths.car(1));
    expect(find.text('2021 Toyota Corolla'), findsWidgets);
    expect(find.text('Negotiable'), findsWidgets);
    expect(find.text('Rear camera'), findsOneWidget);
    expect(find.text('92 of 100'), findsOneWidget);
    expect(find.text('Monthly payments'), findsOneWidget);
    expect(find.text('Book a test drive'), findsOneWidget);
    expect(find.text('Ask'), findsOneWidget);
  });

  testWidgets('260 the showroom switched parts off: no estimate, no booking', (
    tester,
  ) async {
    _phone(tester, height: 2600);
    final app = _app(_api(rentals: false, testDrives: false, finance: false));
    await app.pump(tester);
    await _go(app, tester, ShowroomPaths.car(1));
    expect(find.text('Monthly payments'), findsNothing);
    expect(find.text('Book a test drive'), findsNothing);
    await _go(app, tester, ShowroomPaths.car(2));
    expect(find.text('Rent this car'), findsNothing);
    expect(find.text('Call the showroom to rent this car.'), findsOneWidget);
    final module = showroomModule;
    final off = AppConfig.fromJson({
      ...configJson(lms: null),
      'showroom': showroomConfigJson(sell: false),
    });
    final on = AppConfig.fromJson({
      ...configJson(lms: null),
      'showroom': showroomConfigJson(),
    });
    expect(module.screenLocation(BuiltInScreen.showroomSell, off), isNull);
    expect(
      module.screenLocation(BuiltInScreen.showroomSell, on),
      ShowroomPaths.sell,
    );
    expect(module.screenLocation(BuiltInScreen.orders, on), ShowroomPaths.mine);
  });

  testWidgets('260 renting: the days, the quote, then the payment page', (
    tester,
  ) async {
    _phone(tester, height: 2600);
    final api = _api();
    final app = _app(api);
    await app.pump(tester);
    await _go(app, tester, ShowroomPaths.rentCar(2));
    final now = DateTime.now();
    final today = DateTime(now.year, now.month, now.day);
    var pickup = addDays(today, 1);
    if (addDays(pickup, 3).month != pickup.month) {
      pickup = DateTime(pickup.year, pickup.month + 1, 2);
    }
    final back = addDays(pickup, 3);
    if (pickup.month != today.month) {
      await _tap(tester, find.byKey(const ValueKey('showroom-month-next')));
    }
    await _tap(tester, find.byKey(ValueKey('showroom-day-${isoDate(pickup)}')));
    await _tap(tester, find.byKey(ValueKey('showroom-day-${isoDate(back)}')));
    final quote = api.showroomRequests.lastWhere(
      (r) => r.path == '/showroom/rentals/quote',
    );
    expect((quote.body as Map)['pickup_date'], isoDate(pickup));
    expect((quote.body as Map)['return_date'], isoDate(back));
    expect(find.text('Deposit paid in the app'), findsOneWidget);
    expect(find.text('At pick-up'), findsWidgets);
    expect(find.text('Security deposit'), findsOneWidget);
    await _tap(tester, find.byType(PrimaryButton).last);
    expect(
      api.showroomRequests.map((r) => '${r.method} ${r.path}'),
      containsAll([
        'POST /me/showroom/rentals',
        'POST /me/showroom/rentals/7/pay',
      ]),
    );
    expect(
      app.webViews.requests.last.url.toString(),
      'https://pay.yallapp.com.tr/pay/tok-7',
    );
    app.container.read(appRouterProvider).pop();
    await TestApp.settle(tester, 20);
    expect(find.text('Waiting for payment'), findsWidgets);
    expect(find.text('Cancel rental'), findsOneWidget);
  });

  testWidgets('260 a test drive is booked at a free time', (tester) async {
    _phone(tester);
    final api = _api();
    final app = _app(api);
    await app.pump(tester);
    await _go(app, tester, ShowroomPaths.testDrive(1));
    await _tap(tester, find.text('\u206610:00\u2069'));
    await _tap(tester, find.byType(PrimaryButton).last);
    final booked = api.showroomRequests.lastWhere(
      (r) => r.method == 'POST' && r.path == '/me/showroom/test-drives',
    );
    expect((booked.body as Map)['vehicle_id'], 1);
    expect((booked.body as Map)['time'], '10:00');
    expect(find.text('Waiting for the showroom'), findsWidgets);
  });

  testWidgets('260 selling a car: the form and a photo sent in parts', (
    tester,
  ) async {
    _phone(tester);
    final api = _api();
    final picker = FakeChatPicker()
      ..next = ChatPicked(
        MemoryChatFile('car.jpg', 'image/jpeg', List.filled(1500, 7)),
      );
    final uploads = _Uploads(api);
    final app = _app(
      api,
      overrides: [
        chatPickerProvider.overrideWithValue(picker),
        showroomUploadsProvider.overrideWithValue(uploads),
      ],
    );
    await app.pump(tester);
    await _go(app, tester, ShowroomPaths.sell);
    await tester.enterText(
      find.widgetWithText(TextFormField, 'Make'),
      'Hyundai',
    );
    await tester.enterText(
      find.widgetWithText(TextFormField, 'Model'),
      'Elantra',
    );
    await tester.enterText(find.widgetWithText(TextFormField, 'Year'), '2018');
    await tester.enterText(
      find.widgetWithText(TextFormField, 'Mileage (km)'),
      '90000',
    );
    // The tile, scrolled to and settled before the tap (the form scrolls).
    final add = find.ancestor(
      of: find.text('Add a photo'),
      matching: find.byType(InkWell),
    );
    await tester.ensureVisible(add);
    await tester.pumpAndSettle();
    await tester.tap(add);
    await TestApp.settle(tester, 20);
    await _tap(tester, find.text('Send to the showroom'));
    expect(uploads.sent.length, 1500);
    final offered = api.showroomRequests.lastWhere(
      (r) => r.method == 'POST' && r.path == '/me/showroom/sell-requests',
    );
    final body = offered.body as Map;
    expect(body['make'], 'Hyundai');
    expect(body['year'], 2018);
    expect(body['mileage_km'], 90000);
    expect(body['photo_ids'], ['u1']);
    expect(
      api.showroomRequests.map((r) => r.path),
      contains('/showroom/uploads/u1/complete'),
    );
    expect(find.text('2018 Hyundai Elantra'), findsOneWidget);
  });

  testWidgets('260 an inquiry about a car, then the bookings tab', (
    tester,
  ) async {
    _phone(tester);
    final api = _api();
    final app = _app(api);
    await app.pump(tester);
    await _go(app, tester, ShowroomPaths.car(1));
    await _tap(tester, find.text('Ask'));
    await _tap(tester, find.text('Send'));
    final sent = api.showroomRequests.lastWhere(
      (r) => r.method == 'POST' && r.path == '/me/showroom/inquiries',
    );
    expect((sent.body as Map)['kind'], 'question');
    expect((sent.body as Map)['vehicle_id'], 1);
    await _go(app, tester, ShowroomPaths.mine);
    expect(find.widgetWithText(PillChip, 'Rentals'), findsOneWidget);
    expect(find.text('Waiting for payment'), findsWidgets);
    await _tap(tester, find.widgetWithText(PillChip, 'Inquiries'));
    expect(find.text('Is it still available?'), findsOneWidget);
    expect(find.text('Answered'), findsOneWidget);
  });

  testWidgets('260 signed out, the bookings ask to sign in', (tester) async {
    _phone(tester);
    final app = _app(_api(), signedIn: false);
    await app.pump(tester);
    await _go(app, tester, ShowroomPaths.mine);
    expect(find.text('Sign in to see your bookings'), findsOneWidget);
  });

  testWidgets('260 the cars in Arabic, right to left', (tester) async {
    _phone(tester);
    final app = _app(_api(), lang: 'ar');
    await app.pump(tester);
    await _go(app, tester, ShowroomPaths.cars);
    expect(find.text('السيارات'), findsWidgets);
    expect(find.text('للإيجار'), findsWidgets);
    final context = tester.element(find.text('السيارات').first);
    expect(Directionality.of(context), TextDirection.rtl);
  });

  test('260 a showroom notification opens what it is about', () {
    expect(
      pushTargetLocation({'type': 'showroom_update', 'rental_id': '7'}),
      ShowroomPaths.rental(7),
    );
    expect(
      pushTargetLocation({'type': 'showroom_update', 'test_drive_id': '4'}),
      ShowroomPaths.testDriveBooked(4),
    );
    expect(
      pushTargetLocation({'type': 'showroom_update', 'sell_request_id': '5'}),
      ShowroomPaths.sellRequest(5),
    );
    expect(
      pushTargetLocation({'type': 'showroom_update', 'inquiry_id': '3'}),
      ShowroomPaths.inquiry(3),
    );
    expect(pushTargetLocation({'type': 'showroom_update'}), ShowroomPaths.mine);
    final n = InboxNotification.fromJson({
      'id': 1,
      'title': 'Rental confirmed',
      'body': 'See you on Monday.',
      'type': 'showroom_update',
      'rental_id': 7,
      'created_at': '2026-11-02T10:00:00Z',
      'read': false,
    });
    expect(n.type, NotificationType.showroomUpdate);
    expect(pushTargetLocation(n.target), ShowroomPaths.rental(7));
  });

  test('260 Studio: the cars as an item source, and the inner screens', () {
    expect(
      itemLocation(
        const ItemRef(source: ItemSource.showroomCars, id: '3'),
        AppType.carShowroom,
      ),
      ShowroomPaths.car(3),
    );
    expect(
      searchLocation(ItemSource.showroomCars, AppType.carShowroom),
      ShowroomPaths.cars,
    );
    expect(AppType.carShowroom.wire, 'car_showroom');
    expect(builtInScreenFrom('my_showroom'), BuiltInScreen.myShowroom);
  });
}
