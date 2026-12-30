import 'dart:async';
import 'dart:convert';
import 'dart:io';
import 'dart:ui' as ui;

import 'package:flutter/material.dart';
import 'package:flutter/rendering.dart';
import 'package:flutter/services.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:yallapp_business/core/api/api_exception.dart';
import 'package:yallapp_business/core/api/fake_owner_api.dart';
import 'package:yallapp_business/core/api/models.dart';
import 'package:yallapp_business/core/routing/paths.dart';
import 'package:yallapp_business/core/services/print.dart';
import 'package:yallapp_business/core/theme/icons.dart';
import 'package:yallapp_business/features/orders/gift_card_paper.dart';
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

  testWidgets(
    'an English description on an Arabic screen reads left to right',
    (tester) async {
      await _open(tester, language: 'ar', size: const Size(400, 4200));
      final text = tester.widget<Text>(
        find.textContaining('Garden roses, ranunculus'),
      );
      expect(text.textDirection, TextDirection.ltr);
      expect(text.textAlign, TextAlign.right);
    },
  );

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
    // 315 The rest is there at once; it folds and comes back.
    expect(find.text('Stems'), findsOneWidget);
    expect(find.textContaining('Trim the stems'), findsOneWidget);
    await tester.tap(find.text('Show less'));
    await settle(tester);
    expect(find.text('Stems'), findsNothing);
    await tester.tap(find.text('Show everything'));
    await settle(tester);
    expect(find.text('Stems'), findsOneWidget);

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
    // Its look is chosen first; the framed one until another is.
    expect(find.byKey(const ValueKey('card-large-frame')), findsOneWidget);
    await tester.tap(find.byKey(const ValueKey('card-print')));
    await settle(tester);
    expect(fake.printed, ['orders/2051', 'orders/2051?card=frame']);
    expect(printer.jobs, ['order-2051', 'card-2051 card']);
    await tester.tap(find.byType(CloseButton));
    await settle(tester);
    // A phone that can't print says so, and the button comes back.
    printer.broken = true;
    await tester.tap(find.byKey(const ValueKey('order-print')));
    await settle(tester);
    await tester.tap(find.text('Print the order'));
    await settle(tester);
    expect(find.text("This phone can't print right now."), findsOneWidget);
    expect(find.byKey(const ValueKey('order-print')), findsOneWidget);
  });

  for (final (language, brightness) in [
    ('en', Brightness.light),
    ('ar', Brightness.light),
    ('tr', Brightness.dark),
  ]) {
    testWidgets(
      'the gift card is chosen by occasion, with its own words ($language)',
      (tester) async {
        final printer = _Printer();
        final app = await _open(
          tester,
          language: language,
          brightness: brightness,
          printer: printer,
        );
        Future<void> choose() async {
          await tester.tap(find.byKey(const ValueKey('order-print')));
          await settle(tester);
          await tester.tap(find.byIcon(AppIcons.gift).last);
          await settle(tester);
        }

        await choose();
        final cards = await app.api.giftCards(FakeOwnerApi.flowersId);
        // Every occasion is a chip away, and shows its own cards only.
        for (final g in cards.groups) {
          final chip = find.byKey(ValueKey('card-group-${g.id}'));
          await tester.ensureVisible(chip);
          await tester.pump();
          await tester.tap(chip);
          await settle(tester);
          expect(find.text(g.name), findsWidgets);
          final of = cards.designs.where((d) => d.group == g.id);
          expect(find.byKey(ValueKey('card-${of.first.id}')), findsOneWidget);
          expect(find.bySemanticsLabel(of.first.name), findsOneWidget);
          if (const {'simple', 'flowers', 'love', 'eid'}.contains(g.id)) {
            await tester.tap(find.byKey(ValueKey('card-${of.first.id}')));
            await settle(tester);
            expect(
              find.byKey(ValueKey('card-large-${of.first.id}')),
              findsOneWidget,
            );
            await _shot(tester, 'cards-$language-${g.id}');
          }
        }
        final tap = find.byKey(const ValueKey('card-print'));
        await tester.tap(tap);
        await settle(tester);
        expect(app.api.printed, ['orders/2051?card=lanterns']);
        expect(printer.jobs, ['card-2051 card']);
        // It is there first the next time.
        await tester.tap(find.byType(CloseButton));
        await settle(tester);
        await choose();
        expect(
          find.byKey(const ValueKey('card-large-lanterns')),
          findsOneWidget,
        );
        expect(tester.takeException(), isNull);
      },
    );
  }

  testWidgets('the card says what went wrong, and prints on its side too', (
    tester,
  ) async {
    final app = await _open(tester, size: const Size(860, 420));
    app.api.failOn['giftCards'] = const ApiException(
      code: ApiException.network,
    );
    await tester.tap(find.byKey(const ValueKey('order-print')));
    await settle(tester);
    await tester.tap(find.byIcon(AppIcons.gift).last);
    await settle(tester);
    expect(find.byKey(const ValueKey('card-print')), findsNothing);
    await tester.tap(find.text('Try again'));
    await settle(tester);
    expect(find.byKey(const ValueKey('card-large-frame')), findsOneWidget);
    expect(find.byKey(const ValueKey('card-print')), findsOneWidget);
    expect(tester.takeException(), isNull);
  });

  testWidgets('a long message fits its card, and is whole', (tester) async {
    final cards = await FakeOwnerApi().giftCards(FakeOwnerApi.flowersId);
    final long = List.filled(
      9,
      'With all our love, today and always.',
    ).join(' ');
    for (final design in cards.designs.where((d) => d.picture == null)) {
      for (final (message, signer) in [
        (long, 'Salma'),
        ('كل عام وأنتِ بخير يا أمي\nوشكرًا على كل شيء', 'سلمى'),
      ]) {
        await tester.pumpWidget(
          Directionality(
            textDirection: TextDirection.ltr,
            child: Center(
              child: SizedBox(
                width: 300,
                child: GiftCardPaper(
                  design: design,
                  cards: cards,
                  message: message,
                  signer: signer,
                ),
              ),
            ),
          ),
        );
        final paper = tester.getRect(find.byType(GiftCardPaper));
        final scale = paper.width / GiftCardDesign.page.width;
        final (left, top, width, height) = design.words;
        for (final text in [message.split('\n').last, signer]) {
          final at = tester.getRect(find.text(text));
          expect(
            at.left,
            greaterThanOrEqualTo(paper.left + left * paper.width - 1),
          );
          expect(
            at.right,
            lessThanOrEqualTo(paper.left + (left + width) * paper.width + 1),
          );
          expect(
            at.bottom,
            lessThanOrEqualTo(
              paper.top + (top + height) * paper.height + 3 * scale,
            ),
            reason: '${design.id}: $text',
          );
        }
      }
    }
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
