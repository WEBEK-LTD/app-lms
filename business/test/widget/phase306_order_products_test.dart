import 'dart:async';
import 'dart:convert';
import 'dart:io';
import 'dart:ui' as ui;

import 'package:flutter/material.dart';
import 'package:flutter/rendering.dart';
import 'package:flutter/services.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:yallapp_business/core/api/fake_owner_api.dart';
import 'package:yallapp_business/core/api/models.dart';
import 'package:yallapp_business/core/routing/paths.dart';
import 'package:yallapp_business/core/services/print.dart';
import 'package:yallapp_business/features/orders/line_product.dart';

import '../support/nav.dart';
import '../support/test_app.dart';

/// 306 An order shows its products in full (the owner's picture, 28
/// December): the picture, what was chosen, the code, the description and
/// everything the shop wrote, the product's link to open or copy; and the
/// gift card's message is copied in one tap, with who signs it.
///
/// `YB_SHOTS_DIR=<dir> flutter test test/widget/phase306_order_products_test.dart`
/// also writes the pages at 2x, with the shop's photos from the website's
/// folder.

final _shots = Platform.environment['YB_SHOTS_DIR'] ?? '';
const _frame = ValueKey('phase306-shot');
const _photos = '../platform/web/public';

Future<void> _loadFonts() async {
  final manifest =
      json.decode(await rootBundle.loadString('FontManifest.json')) as List;
  for (final entry in manifest.cast<Map<String, dynamic>>()) {
    final loader = FontLoader(entry['family'] as String);
    for (final font in (entry['fonts'] as List).cast<Map<String, dynamic>>()) {
      loader.addFont(rootBundle.load(font['asset'] as String));
    }
    await loader.load();
  }
}

/// The website's own photos, read from its folder in place of the network.
class _Photos extends HttpOverrides {
  @override
  HttpClient createHttpClient(SecurityContext? context) => _Client();
}

class _Client implements HttpClient {
  @override
  Future<HttpClientRequest> getUrl(Uri url) async => _Request(url);
  @override
  dynamic noSuchMethod(Invocation invocation) => null;
}

class _Request implements HttpClientRequest {
  _Request(this.url);
  final Uri url;
  @override
  Future<HttpClientResponse> close() async =>
      _Response(File('$_photos${url.path}').readAsBytesSync());
  @override
  dynamic noSuchMethod(Invocation invocation) => null;
}

class _Response extends Stream<List<int>> implements HttpClientResponse {
  _Response(this.bytes);
  final List<int> bytes;
  @override
  int get statusCode => 200;
  @override
  int get contentLength => bytes.length;
  @override
  HttpClientResponseCompressionState get compressionState =>
      HttpClientResponseCompressionState.notCompressed;
  @override
  StreamSubscription<List<int>> listen(
    void Function(List<int> event)? onData, {
    Function? onError,
    void Function()? onDone,
    bool? cancelOnError,
  }) => Stream.value(bytes).listen(
    onData,
    onError: onError,
    onDone: onDone,
    cancelOnError: cancelOnError,
  );
  @override
  dynamic noSuchMethod(Invocation invocation) => null;
}

Future<void> _shot(WidgetTester tester, String name) async {
  expect(tester.takeException(), isNull);
  if (_shots.isEmpty) return;
  await tester.runAsync(() async {
    for (final e in find.byType(Image).evaluate()) {
      await precacheImage((e.widget as Image).image, e);
    }
  });
  await tester.pump();
  final boundary = tester.renderObject<RenderRepaintBoundary>(
    find.byKey(_frame),
  );
  await tester.runAsync(() async {
    final image = await boundary.toImage(pixelRatio: 2);
    final bytes = await image.toByteData(format: ui.ImageByteFormat.png);
    final file = File('$_shots/$name.png');
    await file.parent.create(recursive: true);
    await file.writeAsBytes(bytes!.buffer.asUint8List());
  });
}

Future<TestApp> _open(
  WidgetTester tester, {
  String language = 'en',
  Brightness brightness = Brightness.dark,
  Size size = const Size(400, 860),
  PdfPrinter? printer,
}) async {
  final app = TestApp(
    api: FakeOwnerApi()..language = language,
    appId: FakeOwnerApi.flowersId,
    language: language,
    brightness: brightness,
    printer: printer,
  );
  await app.pump(
    tester,
    size: size,
    pixelRatio: 2,
    wrap: (root) => RepaintBoundary(key: _frame, child: root),
  );
  await push(tester, app, Paths.order(2051));
  return app;
}

class _Printer implements PdfPrinter {
  final jobs = <String>[];
  bool broken = false;

  @override
  Future<void> printPdf(
    Uint8List pdf, {
    required String name,
    bool card = false,
  }) async {
    if (broken) throw PlatformException(code: 'unavailable');
    jobs.add(card ? '$name card' : name);
  }
}

String? _copied;

void main() {
  setUpAll(() async {
    if (_shots.isEmpty) return;
    await _loadFonts();
    HttpOverrides.global = _Photos();
  });

  setUp(() {
    _copied = null;
    TestDefaultBinaryMessengerBinding.instance.defaultBinaryMessenger
        .setMockMethodCallHandler(SystemChannels.platform, (call) async {
          if (call.method == 'Clipboard.setData') {
            _copied = (call.arguments as Map)['text'] as String;
          }
          return null;
        });
  });

  testWidgets('a product with its picture, code, description and link', (
    tester,
  ) async {
    // Tall enough for the whole order.
    final app = await _open(tester, size: const Size(400, 4200));
    expect(find.byType(ProductPicture), findsWidgets);
    expect(find.text('Blush Garden'), findsOneWidget);
    expect(find.text('Wrap: Kraft paper'), findsOneWidget);
    // The variation is said once, under its name.
    expect(find.text('Deluxe'), findsNothing);
    expect(find.textContaining('Deluxe'), findsOneWidget);
    expect(find.text('Code (SKU)'), findsWidgets);
    expect(find.textContaining('BG-02-D'), findsOneWidget);
    expect(find.textContaining('Garden roses, ranunculus'), findsOneWidget);
    // The rest is one tap away, and folds back.
    expect(find.text('Stems'), findsNothing);
    await tester.tap(find.text('Show everything'));
    await settle(tester);
    expect(find.text('Stems'), findsOneWidget);
    expect(find.textContaining('Trim the stems'), findsOneWidget);
    await tester.tap(find.text('Show less'));
    await settle(tester);
    expect(find.text('Stems'), findsNothing);

    await tester.tap(find.text('Copy the link').first);
    await settle(tester);
    expect(
      _copied,
      'https://yallapp.com.tr/a/${FakeOwnerApi.flowersId}/product/11',
    );
    await tester.tap(find.text('Open the product').first);
    await settle(tester);
    expect(app.opened, [
      'https://yallapp.com.tr/a/${FakeOwnerApi.flowersId}/product/11',
    ]);

    // Its pictures, large.
    await tester.tap(find.byKey(const ValueKey('line-picture')).first);
    await settle(tester);
    expect(find.byType(InteractiveViewer), findsOneWidget);
    await tester.tap(find.byTooltip('Close'));
    await settle(tester);
    expect(find.byType(InteractiveViewer), findsNothing);
  });

  testWidgets("the gift card's message is copied with who signs it", (
    tester,
  ) async {
    await _open(tester, size: const Size(400, 4200));
    await tester.tap(find.byKey(const ValueKey('copy-card')));
    await settle(tester);
    expect(_copied, 'Happy birthday, Mama! With all my love.\nOmar Nabil');
    expect(find.text('The message was copied'), findsOneWidget);
    expect(find.byType(SelectableText), findsOneWidget);
  });

  testWidgets('a number alone, and the name, number and address together', (
    tester,
  ) async {
    await _open(tester, size: const Size(400, 4200));
    // The customer's, then the recipient's.
    expect(find.text('Copy number'), findsNWidgets(2));
    await tester.tap(find.text('Copy number').last);
    await settle(tester);
    expect(_copied, '+20 100 765 4321');
    expect(find.text('Number copied'), findsOneWidget);
    await tester.tap(find.text('Copy all'));
    await settle(tester);
    expect(
      _copied,
      'Salma Nabil\n+20 100 765 4321\n14 Brazil St, Zamalek, Cairo',
    );
  });

  testWidgets('prints the order, or its gift card alone', (tester) async {
    final printer = _Printer();
    final app = await _open(tester, printer: printer);
    final fake = app.api;
    await tester.tap(find.byKey(const ValueKey('order-print')));
    await settle(tester);
    await tester.tap(find.text('Print the order'));
    await settle(tester);
    await tester.tap(find.byKey(const ValueKey('order-print')));
    await settle(tester);
    await tester.tap(find.text('Print the gift card'));
    await settle(tester);
    expect(fake.printed, ['orders/2051', 'orders/2051?card']);
    expect(printer.jobs, ['order-2051', 'card-2051 card']);
    // A phone that can't print says so, and the button comes back.
    printer.broken = true;
    await tester.tap(find.byKey(const ValueKey('order-print')));
    await settle(tester);
    await tester.tap(find.text('Print the order'));
    await settle(tester);
    expect(find.text("This phone can't print right now."), findsOneWidget);
    expect(find.byKey(const ValueKey('order-print')), findsOneWidget);
  });

  testWidgets('the copied order has the card, the code and the link', (
    tester,
  ) async {
    await _open(tester);
    await tester.tap(find.byKey(const ValueKey('order-share')));
    await settle(tester);
    await tester.tap(find.text('Copy the details'));
    await settle(tester);
    expect(_copied, contains('1 × Blush Garden (Deluxe, Wrap: Kraft paper)'));
    expect(_copied, contains('  Code (SKU): BG-02-D\n'));
    expect(_copied, contains('/product/11\n'));
    expect(_copied, contains('Gift card message: Happy birthday, Mama!'));
    // The shop's stock isn't for whoever the order is sent to.
    expect(_copied, isNot(contains('Left in stock')));
  });

  test('a line without its product keeps what it was ordered with', () {
    final line = OrderLine.fromJson(const {
      'name': 'Morning Garden',
      'quantity': 1,
      'variant': 'Red, Large',
      'options': ['Wrap: Kraft'],
    });
    expect(line.product, isNull);
    expect(line.imageUrl, isNull);
    expect(lineChoices(line), ['Red, Large', 'Wrap: Kraft']);
  });

  for (final (language, brightness) in const [
    ('en', Brightness.dark),
    ('ar', Brightness.dark),
    ('ar', Brightness.light),
  ]) {
    testWidgets('the order, $language, ${brightness.name}', (tester) async {
      await _open(tester, language: language, brightness: brightness);
      // The tall page builds everything; the phone's own size is drawn below.
      await tester.scrollUntilVisible(
        find.byKey(const ValueKey('copy-card')),
        200,
        scrollable: find.byType(Scrollable).first,
      );
      await settle(tester);
      await _shot(tester, 'order-$language-${brightness.name}-1');
      await tester.drag(find.byType(Scrollable).first, const Offset(0, -430));
      await settle(tester);
      await _shot(tester, 'order-$language-${brightness.name}-2');
    });
  }
}
