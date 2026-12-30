import 'dart:convert';
import 'dart:io';
import 'dart:ui' as ui;

import 'package:flutter/material.dart';
import 'package:flutter/rendering.dart';
import 'package:flutter/services.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:yallapp_business/core/api/fake_owner_api.dart';
import 'package:yallapp_business/core/routing/paths.dart';

import '../support/nav.dart';
import '../support/test_app.dart';

/// 315 What the app holds, on a phone, a tablet and sideways, in light and
/// dark: every screen fits;
/// `YB_SHOTS_DIR=<dir> flutter test test/widget/phase315_shots_test.dart`
/// also writes them at 2x as `<dir>/<name>.png`.

final _shots = Platform.environment['YB_SHOTS_DIR'] ?? '';
const _frame = ValueKey('phase315-shot');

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
  expect(tester.takeException(), isNull, reason: name);
  if (_shots.isEmpty) return;
  debugDisableShadows = false;
  for (final o in tester.allRenderObjects) {
    o.markNeedsPaint();
  }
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
  debugDisableShadows = true;
}

void main() {
  setUpAll(() async {
    if (_shots.isNotEmpty) await _loadFonts();
  });

  for (final (size, name) in const [
    (Size(400, 860), 'phone'),
    (Size(1180, 820), 'ipad'),
    (Size(844, 390), 'sideways'),
  ]) {
    for (final brightness in Brightness.values) {
      testWidgets('$name ${brightness.name}', (tester) async {
        final app = TestApp(
          api: FakeOwnerApi()..addContentApps(),
          appId: FakeOwnerApi.showroomId,
          language: 'ar',
          brightness: brightness,
        );
        await app.pump(
          tester,
          size: size,
          pixelRatio: 2,
          wrap: (root) => RepaintBoundary(key: _frame, child: root),
        );
        final set = '$name-${brightness.name}';
        await go(tester, app, Paths.manage);
        await _shot(tester, '$set-1-manage');
        await push(tester, app, Paths.contentList('vehicles'));
        if (size.width > 1000) {
          await tapOn(tester, find.byKey(const ValueKey('row-1')));
        }
        await _shot(tester, '$set-2-list');
        await push(tester, app, Paths.contentItem('vehicles', '1'));
        await _shot(tester, '$set-3-entry');
        await push(tester, app, Paths.contentForm('vehicles', item: '1'));
        await _shot(tester, '$set-4-form');
      });
    }
  }

  testWidgets('orders on an iPad', (tester) async {
    final app = TestApp(language: 'ar');
    await app.pump(
      tester,
      size: const Size(1180, 820),
      pixelRatio: 2,
      wrap: (root) => RepaintBoundary(key: _frame, child: root),
    );
    await _shot(tester, 'ipad-today');
    await go(tester, app, Paths.orders);
    await tapOn(tester, find.textContaining('#').first);
    await _shot(tester, 'ipad-orders');
  });
}
