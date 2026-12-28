import 'dart:convert';
import 'dart:io';
import 'dart:ui' as ui;

import 'package:flutter/material.dart';
import 'package:flutter/rendering.dart';
import 'package:flutter/services.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:yallapp_business/core/routing/paths.dart';

import '../support/nav.dart';
import '../support/test_app.dart';

/// 301 The team's screens, light and dark, English, Arabic and Turkish:
/// every one lays out without overflowing;
///
/// `YB_SHOTS_DIR=<dir> flutter test test/widget/phase301_shots_test.dart`
/// also writes them at 2x as `<dir>/<name>.png`.

final _shots = Platform.environment['YB_SHOTS_DIR'] ?? '';
const _frame = ValueKey('phase301-shot');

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
  // The shadows as the phone draws them.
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

  for (final (language, brightness) in const [
    ('ar', Brightness.light),
    ('ar', Brightness.dark),
    ('en', Brightness.light),
    ('tr', Brightness.dark),
  ]) {
    testWidgets('$language ${brightness.name}', (tester) async {
      final app = TestApp(
        signedIn: false,
        team: true,
        language: language,
        brightness: brightness,
      );
      await app.pump(
        tester,
        pixelRatio: 2,
        wrap: (root) => RepaintBoundary(key: _frame, child: root),
      );
      final set = '$language-${brightness.name}';
      await _shot(tester, '$set-1-home');
      for (final (name, path) in [
        ('2-mail', TeamPaths.mail),
        ('3-clients', TeamPaths.clients),
        ('4-work', TeamPaths.work),
        ('5-more', TeamPaths.more),
      ]) {
        await go(tester, app, path);
        await _shot(tester, '$set-$name');
      }
      for (final (name, path) in [
        ('6-thread', TeamPaths.thread('c-2')),
        ('7-thread-arabic', TeamPaths.thread('c-1')),
        ('8-client', TeamPaths.client('k-3')),
        ('9-mailboxes', TeamPaths.mailboxes),
        ('10-mailbox', TeamPaths.newMailbox(personal: false)),
        ('11-notifications', TeamPaths.notifications),
      ]) {
        await go(tester, app, TeamPaths.home);
        await push(tester, app, path);
        await _shot(tester, '$set-$name');
      }
      await go(tester, app, TeamPaths.home);
      await push(tester, app, TeamPaths.thread('c-1'));
      await tester.tap(find.byType(FilledButton).first);
      await settle(tester);
      await tester.enterText(
        find.byType(TextField).last,
        language == 'ar'
            ? 'أهلًا منى،\n\nشكرًا على رسالتك. يسعدنا أن نجهّز تطبيق محل الورد، '
                  'وسأرسل لك الأسعار والمدة اليوم.'
            : 'Hello Mona,\n\nThank you for your message.',
      );
      await settle(tester, 30);
      await _shot(tester, '$set-12-reply');
    });
  }
}
