import 'dart:convert';
import 'dart:io';
import 'dart:ui' as ui;

import 'package:flutter/material.dart';
import 'package:flutter/rendering.dart';
import 'package:flutter/services.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:yallapp_business/core/api/fake_owner_api.dart';
import 'package:yallapp_business/core/api/models.dart';
import 'package:yallapp_business/core/api/realty_models.dart';
import 'package:yallapp_business/core/routing/paths.dart';
import 'package:yallapp_business/core/services/push.dart';
import 'package:yallapp_business/features/realty/realty_sheets.dart';

import '../support/nav.dart';
import '../support/test_app.dart';

/// 310 A real estate office's agent: their day, a client, a call and what
/// was said, visits, stages, and someone new.
///
/// `YB_SHOTS_DIR=<dir> flutter test test/widget/phase310_realty_test.dart`
/// also writes the screens at 2x as `<dir>/<name>.png`.

final _shots = Platform.environment['YB_SHOTS_DIR'] ?? '';
const _frame = ValueKey('phase310-shot');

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

Future<void> _shot(WidgetTester tester, String name) async {
  expect(tester.takeException(), isNull);
  if (_shots.isEmpty) return;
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
  bool everyone = false,
  FakePush? push,
  Size size = const Size(400, 860),
}) async {
  final api = FakeOwnerApi()
    ..language = language
    ..realtyEveryone = everyone;
  api.apps = [...api.apps, FakeOwnerApi.realtyApp];
  final app = TestApp(
    api: api,
    appId: FakeOwnerApi.realtyId,
    language: language,
    push: push,
  );
  await app.pump(
    tester,
    size: size,
    pixelRatio: 2,
    wrap: (root) => RepaintBoundary(key: _frame, child: root),
  );
  return app;
}

Finder _down() => find
    .byWidgetPredicate(
      (w) => w is Scrollable && w.axisDirection == AxisDirection.down,
    )
    .first;

void main() {
  setUpAll(() async {
    if (_shots.isNotEmpty) await _loadFonts();
  });

  testWidgets('the day: who nobody called, visits, who to talk to', (
    tester,
  ) async {
    final app = await _open(tester);
    // Today says it too, and opens the day.
    expect(find.text('1 client nobody has called'), findsOneWidget);
    expect(find.text('New clients today'), findsOneWidget);
    await tapOn(tester, find.text('1 client nobody has called'));
    expect(find.text('Sara Adel'), findsOneWidget);
    expect(find.textContaining('Late: 45 minutes ago'), findsOneWidget);
    expect(find.text('Clients'), findsWidgets);
    await tester.scrollUntilVisible(
      find.text('Nour Hassan'),
      200,
      scrollable: _down(),
    );
    // Who comes today is under the visits only.
    await tester.scrollUntilVisible(
      find.widgetWithText(FilledButton, 'Confirm'),
      -100,
      scrollable: _down(),
    );
    await tapOn(tester, find.widgetWithText(FilledButton, 'Confirm'));
    expect(app.api.calls, contains('answerRealtyVisit:confirmed'));
    expect(find.text('Confirmed'), findsOneWidget);
  });

  testWidgets('a call, then what was said and when to talk next', (
    tester,
  ) async {
    final app = await _open(tester);
    await go(tester, app, Paths.realty);
    await tapOn(tester, find.widgetWithText(FilledButton, 'Call').first);
    expect(app.opened.last, 'tel:+201000000001');
    // Back from the call: the sheet is waiting.
    expect(find.text('How did it go?'), findsOneWidget);
    await tapOn(tester, find.widgetWithText(PickPill, 'Interested'));
    await tester.enterText(find.byType(TextField), 'Wants a high floor');
    await tapOn(tester, find.widgetWithText(PickPill, 'Tomorrow'));
    await tapOn(tester, find.text('Save'));
    expect(app.api.calls, contains('logRealtyContact:call:interested'));
    expect(find.text('Saved to their history'), findsOneWidget);
    // No longer late.
    expect(find.textContaining('Late: 45'), findsNothing);
  });

  testWidgets('a client: stage, a unit, a visit, their history', (
    tester,
  ) async {
    final app = await _open(tester);
    await push(tester, app, Paths.realtyClient('1'));
    expect(find.text('+201000000001'), findsOneWidget);
    // A unit that suits them.
    await tester.scrollUntilVisible(
      find.text('Unit A-904'),
      200,
      scrollable: _down(),
    );
    expect(find.textContaining('a little over the budget'), findsOneWidget);
    await tapOn(tester, find.widgetWithText(OutlinedButton, 'Choose').first);
    expect(app.api.calls, contains('chooseRealtyUnit:702'));
    await tester.scrollUntilVisible(
      find.widgetWithText(PickPill, 'Negotiation'),
      -200,
      scrollable: _down(),
    );
    await tapOn(tester, find.widgetWithText(PickPill, 'Negotiation'));
    expect(app.api.calls, contains('moveRealtyClient:negotiation'));
    await tester.scrollUntilVisible(
      find.text('Reserved for them.'),
      200,
      scrollable: _down(),
    );
    // Bought: asked first.
    await tester.scrollUntilVisible(
      find.widgetWithText(PickPill, 'Sold'),
      -200,
      scrollable: _down(),
    );
    await tapOn(tester, find.widgetWithText(PickPill, 'Sold'));
    expect(find.text('Their unit is marked as sold.'), findsOneWidget);
    await tapOn(tester, find.text('Cancel'));
    expect(app.api.calls, isNot(contains('moveRealtyClient:won')));
    // Gone: with why.
    await tapOn(tester, find.widgetWithText(PickPill, 'Lost'));
    await tester.enterText(find.byType(TextField), 'Bought elsewhere');
    await tapOn(tester, find.widgetWithText(OutlinedButton, 'Confirm'));
    expect(app.api.calls, contains('moveRealtyClient:lost'));
    await tester.scrollUntilVisible(
      find.text('Bought elsewhere'),
      200,
      scrollable: _down(),
    );
  });

  testWidgets('a visit is agreed on the phone', (tester) async {
    final app = await _open(tester);
    await push(tester, app, Paths.realtyClient('3'));
    await tapOn(tester, find.text('Add a visit'));
    await tapOn(tester, find.widgetWithText(PickPill, 'The office'));
    await tapOn(tester, find.widgetWithText(PickPill, 'Choose the time'));
    await tapOn(tester, find.text('OK'));
    await tapOn(tester, find.text('OK'));
    await tapOn(tester, find.text('Confirm the visit'));
    expect(app.api.calls, contains('addRealtyVisit:The office'));
    expect(find.text('The visit is confirmed'), findsOneWidget);
    expect(find.text('Confirmed'), findsOneWidget);
  });

  testWidgets('someone new: a wrong phone says so, then they open', (
    tester,
  ) async {
    final app = await _open(tester);
    await go(tester, app, Paths.realty);
    await tapOn(tester, find.text('Add a client'));
    await tester.enterText(find.byType(TextField).at(0), 'Hala Nabil');
    await tester.enterText(find.byType(TextField).at(1), '12');
    await settle(tester);
    await tapOn(tester, find.widgetWithText(PickPill, 'Came to the office'));
    await tapOn(tester, find.widgetWithText(FilledButton, 'Add a client'));
    expect(find.text("This phone number isn't right."), findsOneWidget);
    await tester.enterText(find.byType(TextField).at(1), '01000000009');
    await settle(tester);
    await tapOn(tester, find.widgetWithText(FilledButton, 'Add a client'));
    expect(app.api.calls, contains('addRealtyClient:walk_in'));
    expect(find.widgetWithText(AppBar, 'Hala Nabil'), findsOneWidget);
  });

  testWidgets('every client by stage and by name', (tester) async {
    final app = await _open(tester);
    await go(tester, app, Paths.realty);
    await tapOn(tester, find.text('All clients'));
    expect(find.text('Sara Adel'), findsOneWidget);
    await tapOn(tester, find.text('Negotiation').first);
    expect(find.text('Mona Samir'), findsOneWidget);
    expect(find.text('Sara Adel'), findsNothing);
    await tapOn(tester, find.byTooltip('Search'));
    await tester.enterText(find.byType(TextField), 'omar');
    await tester.testTextInput.receiveAction(TextInputAction.search);
    await settle(tester);
    expect(find.text('Omar Fathy'), findsOneWidget);
    expect(app.api.calls, contains('realtyClients:all'));
  });

  testWidgets('only whoever sees everyone gives a client to someone', (
    tester,
  ) async {
    final app = await _open(tester, everyone: true);
    await push(tester, app, Paths.realtyClient('1'));
    await tester.scrollUntilVisible(
      find.text('Give to someone else'),
      200,
      scrollable: _down(),
    );
    await tapOn(tester, find.text('Give to someone else'));
    await tapOn(tester, find.text('Salma'));
    expect(app.api.calls, contains('giveRealtyClient:agent-1'));
    expect(find.text('Salma'), findsOneWidget);
  });

  testWidgets('an agent has nobody to give a client to', (tester) async {
    final app = await _open(tester);
    await push(tester, app, Paths.realtyClient('1'));
    await tester.scrollUntilVisible(
      find.text('History'),
      200,
      scrollable: _down(),
    );
    expect(find.text('Give to someone else'), findsNothing);
  });

  test('a push about a client opens them', () {
    final to = pushTarget({
      'type': 'owner',
      'kind': 'new_message',
      'app_id': FakeOwnerApi.realtyId,
      'lead_id': '12',
    });
    expect(to.location, '/clients/12');
    // And their tab, for someone given only the clients.
    expect(
      const AppFeatures(realty: true).inbox,
      isFalse,
      reason: 'the office has no other inbox',
    );
  });

  test('reads what the server sends, and what it may leave out', () {
    final d = RealtyClientDetail.fromJson({
      'id': 4,
      'name': 'Mona',
      'phone': null,
      'stage': 'new',
      'wish': ['3 bedrooms', 7],
      'unit': null,
      'places': [
        {'unit_id': 9, 'project_id': null, 'label': 'A-1'},
      ],
    });
    expect(d.client.id, '4');
    expect(d.client.phone, isNull);
    expect(d.wish, ['3 bedrooms']);
    expect(d.places.single.unitId, 9);
    expect(d.history, isEmpty);
  });

  testWidgets('the screens in Arabic', (tester) async {
    final app = await _open(tester, language: 'ar');
    await _shot(tester, '0-today');
    await go(tester, app, Paths.realty);
    expect(
      Directionality.of(tester.element(find.text('سارة عادل'))),
      TextDirection.rtl,
    );
    await _shot(tester, '1-day');
    await tapOn(tester, find.widgetWithText(FilledButton, 'اتصال').first);
    await tapOn(tester, find.widgetWithText(PickPill, 'مهتم'));
    await tester.enterText(find.byType(TextField), 'عايزة دور عالي وتقسيط');
    await tapOn(tester, find.widgetWithText(PickPill, 'بكرة'));
    await _shot(tester, '2-said');
    await tapOn(tester, find.text('حفظ'));
    await push(tester, app, Paths.realtyClient('2'));
    await _shot(tester, '3-client');
    await tester.drag(_down(), const Offset(0, -700));
    await settle(tester);
    await _shot(tester, '4-client-more');
    await go(tester, app, Paths.realty);
    await tapOn(tester, find.text('ضيف عميل'));
    await _shot(tester, '5-add');
  });

  for (final language in ['en', 'de', 'ar']) {
    testWidgets('a small phone lays out ($language)', (tester) async {
      final app = await _open(
        tester,
        language: language,
        everyone: true,
        size: const Size(320, 568),
      );
      await go(tester, app, Paths.realty);
      await tester.drag(_down(), const Offset(0, -600));
      await settle(tester);
      await push(tester, app, Paths.realtyClient('2'));
      for (var i = 0; i < 4; i++) {
        await tester.drag(_down(), const Offset(0, -400));
        await settle(tester);
      }
      expect(tester.takeException(), isNull);
    });
  }
}
