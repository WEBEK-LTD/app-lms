import 'dart:convert';
import 'dart:io';
import 'dart:typed_data';
import 'dart:ui' as ui;

import 'package:flutter/material.dart';
import 'package:flutter/rendering.dart';
import 'package:flutter/services.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:yallapp_business/core/api/fake_staff_api.dart';
import 'package:yallapp_business/core/routing/paths.dart';

import '../support/nav.dart';
import '../support/test_app.dart';

/// 326 The whole admin with the app's own screens: its menu, a page of
/// figures, a list with buttons, an entry with a file, a page of settings.
/// `YB_SHOTS_DIR=<dir>` also writes them as pictures.

final _shots = Platform.environment['YB_SHOTS_DIR'] ?? '';
const _frame = ValueKey('phase326-shot');

Future<void> _shot(WidgetTester t, String name) async {
  expect(t.takeException(), isNull, reason: name);
  if (_shots.isEmpty) return;
  final boundary = t.renderObject<RenderRepaintBoundary>(find.byKey(_frame));
  await t.runAsync(() async {
    final image = await boundary.toImage(pixelRatio: 2);
    final bytes = await image.toByteData(format: ui.ImageByteFormat.png);
    final file = File('$_shots/$name.png');
    await file.parent.create(recursive: true);
    await file.writeAsBytes(bytes!.buffer.asUint8List());
  });
}

void main() {
  Finder key(String name) => find.byKey(ValueKey(name));

  setUpAll(() async {
    if (_shots.isEmpty) return;
    final manifest =
        json.decode(await rootBundle.loadString('FontManifest.json')) as List;
    for (final entry in manifest.cast<Map<String, dynamic>>()) {
      final loader = FontLoader(entry['family'] as String);
      for (final f in (entry['fonts'] as List).cast<Map<String, dynamic>>()) {
        loader.addFont(rootBundle.load(f['asset'] as String));
      }
      await loader.load();
    }
  });

  for (final (theme, brightness) in const [
    ('standard', Brightness.light),
    ('standard', Brightness.dark),
    ('pharaonic', Brightness.dark),
  ]) {
    testWidgets('the admin, page by page ($theme ${brightness.name})', (
      t,
    ) async {
      final app = TestApp(
        team: true,
        signedIn: false,
        staff: FakeStaffApi(role: 'owner'),
        brightness: brightness,
        preferences: {'yb.app_theme': theme},
      );
      await app.pump(
        t,
        size: const Size(400, 860),
        pixelRatio: 2,
        wrap: (root) => RepaintBoundary(key: _frame, child: root),
      );
      final set = '$theme-${brightness.name}';
      await go(t, app, TeamPaths.more);
      await tapOn(t, find.text('The whole admin'));
      expect(find.text('Coupons'), findsOneWidget);
      expect(find.text('2'), findsOneWidget, reason: 'two wait there');
      await _shot(t, '$set-menu');

      // A page of figures; another period asks again.
      await tapOn(t, key('kind-overview'));
      expect(find.textContaining(r'$12,480'), findsOneWidget);
      expect(find.textContaining('+18%'), findsOneWidget);
      await _shot(t, '$set-overview');
      await t.drag(find.byType(Scrollable).last, const Offset(0, -620));
      await settle(t);
      await _shot(t, '$set-overview-2');
      await t.drag(find.byType(Scrollable).last, const Offset(0, 900));
      await settle(t);
      await tapOn(t, key('pick-period'));
      await tapOn(t, key('option-7'));
      expect(app.staff.called, contains('adminItem:overview:{period: 7}'));

      // A figure opens its list; several lines at once.
      await tapOn(t, find.text('Coupons used'));
      expect(find.textContaining('WELCOME20'), findsOneWidget);
      await _shot(t, '$set-list');
      await tapOn(t, key('content-choose'));
      await tapOn(t, key('row-c1'));
      await tapOn(t, key('row-c2'));
      await _shot(t, '$set-chosen');
      await tapOn(t, key('act-off'));
      expect(app.staff.content.chosen, ['c1', 'c2']);

      // An entry: its file opens on the phone, a section has its own button.
      await tapOn(t, key('row-c1'));
      await _shot(t, '$set-entry');
      await tapOn(t, find.text('welcome20.csv'));
      expect(app.desk.opened.keys, ['welcome20.csv']);
      await tapOn(t, key('act-note'));
      await t.enterText(key('field-note'), 'Ends soon');
      await tapOn(t, key('content-act-send'));
      expect(app.staff.content.sent!.values, {'note': 'Ends soon'});
    });
  }

  testWidgets('a page of settings: every kind of field, and a test', (t) async {
    final app = TestApp(
      team: true,
      signedIn: false,
      staff: FakeStaffApi(role: 'owner'),
    );
    await app.pump(
      t,
      size: const Size(400, 860),
      pixelRatio: 2,
      wrap: (root) => RepaintBoundary(key: _frame, child: root),
    );
    await push(t, app, TeamPaths.admin);
    await t.scrollUntilVisible(key('kind-contact'), 200);
    await tapOn(t, key('kind-contact'));
    app.desk.next = (name: 'prices.csv', bytes: Uint8List(10));
    await tapOn(t, key('file-file'));
    expect(app.staff.called, contains('adminUpload:prices.csv'));
    await tapOn(t, key('many-start'));
    await tapOn(t, find.text('Coupon'));
    await tapOn(t, key('found-c1'));
    await _shot(t, 'settings');

    // The test takes what is typed and saves nothing.
    await tapOn(t, key('act-test'));
    expect(find.text('250 OK'), findsOneWidget);
    await _shot(t, 'settings-answer');
    await tapOn(t, key('content-answer-close'));
    expect(app.staff.called, isNot(contains('adminSave:contact')));
    final sent = app.staff.content.sent!.values;
    expect(sent['file'], 'file-1');
    expect(sent['plans'], '["studio","start"]');
    expect(sent['coupon'], 'c1');

    await tapOn(t, key('content-save'));
    expect(app.staff.called, contains('adminSave:contact'));
  });

  testWidgets('a role that only reads is told so', (t) async {
    final app = TestApp(
      team: true,
      signedIn: false,
      staff: FakeStaffApi(role: 'viewer'),
    );
    await app.pump(t);
    await push(t, app, TeamPaths.admin);
    expect(find.text('View only'), findsNWidgets(2));
  });
}
