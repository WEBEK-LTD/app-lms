import 'dart:convert';
import 'dart:io';
import 'dart:ui' as ui;

import 'package:flutter/material.dart';
import 'package:flutter/rendering.dart';
import 'package:flutter/services.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:yallapp_business/core/api/content_models.dart';
import 'package:yallapp_business/core/api/fake_admin_content.dart';
import 'package:yallapp_business/core/api/fake_staff_api.dart';
import 'package:yallapp_business/core/routing/paths.dart';
import 'package:yallapp_business/core/routing/router.dart';
import 'package:yallapp_business/features/content/content_icons.dart';

import '../support/nav.dart';
import '../support/test_app.dart';

/// 326 Every page of the admin and of an owner's settings as the server
/// really answers it, drawn on a small phone, in Arabic and English, light
/// and dark: nothing overflows, nothing throws.
///
/// The pages are written by the site's own tests:
///   (platform/web)  YB_DUMP_DIR=/tmp/pages npx vitest run tests/unit/*content*.test.ts
///   (business)      YB_PAGES_DIR=/tmp/pages flutter test test/widget/phase326_every_page_test.dart
/// Without them there is nothing to draw. `YB_SHOTS_DIR` also keeps a picture of each.

final _pages = Platform.environment['YB_PAGES_DIR'] ?? '';
final _shots = Platform.environment['YB_SHOTS_DIR'] ?? '';
final _part = Platform.environment['YB_PART'] ?? '0/1';
const _frame = ValueKey('every-page');

Future<void> _shot(WidgetTester t, String name) async {
  if (_shots.isEmpty) return;
  final boundary = t.renderObject<RenderRepaintBoundary>(find.byKey(_frame));
  await t.runAsync(() async {
    final image = await boundary.toImage();
    final bytes = await image.toByteData(format: ui.ImageByteFormat.png);
    final file = File('$_shots/$name.png');
    await file.parent.create(recursive: true);
    await file.writeAsBytes(bytes!.buffer.asUint8List());
  });
}

void main() {
  if (_pages.isEmpty) {
    test('no pages were written', () {}, skip: 'YB_PAGES_DIR');
    return;
  }

  setUpAll(() async {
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

  final [n, of] = _part.split('/').map(int.parse).toList();
  final files = Directory(_pages).listSync().whereType<File>().toList()
    ..sort((a, b) => a.path.compareTo(b.path));
  for (final lang in const ['ar', 'en']) {
    final mine = [
      for (final (i, f) in files.indexed)
        if (i % of == n && f.path.split('/').last.contains('-$lang-')) f,
    ];
    testWidgets('every page in $lang: ${mine.length}', (t) async {
      final wrong = <String>[];
      final app = TestApp(
        team: true,
        signedIn: false,
        staff: FakeStaffApi(role: 'owner'),
        language: lang,
        brightness: lang == 'ar' ? Brightness.light : Brightness.dark,
      );
      await app.pump(
        t,
        size: const Size(360, 760),
        pixelRatio: 2,
        wrap: (root) => RepaintBoundary(key: _frame, child: root),
      );
      final FakeAdminContent content = app.staff.content;
      for (final file in mine) {
        final page =
            json.decode(file.readAsStringSync()) as Map<String, dynamic>;
        final name = file.path.split('/').last.replaceAll('.json', '');
        final kind = page['kind'] as String;
        final body = page['body'] as Map<String, dynamic>;
        final to = switch (page['shape']) {
          'list' => ContentTo(kind),
          'item' => ContentTo(kind, as: ContentAs.item, item: 'x'),
          _ => ContentTo(kind, as: ContentAs.single),
        };
        content.pages[switch (page['shape']) {
              'list' => kind,
              'item' => '$kind/x',
              _ => '$kind?form',
            }] =
            body;
        FlutterErrorDetails? failed;
        final before = FlutterError.onError;
        FlutterError.onError = (d) => failed ??= d;
        try {
          await push(t, app, Paths.contentTo(to, root: TeamPaths.root));
          await _shot(t, name);
          // All of it is laid out on the way down.
          for (var i = 0; i < 40; i++) {
            final list = find.byType(Scrollable).hitTestable();
            if (list.evaluate().isEmpty) break;
            final at = t.state<ScrollableState>(list.last).position;
            if (at.axis == Axis.horizontal || at.extentAfter <= 0) break;
            at.jumpTo((at.pixels + 600).clamp(0, at.maxScrollExtent));
            await t.pump();
          }
        } on Object catch (e) {
          failed ??= FlutterErrorDetails(exception: e);
        }
        FlutterError.onError = before;
        if (failed != null) {
          wrong.add('$name: ${failed!.exceptionAsString().split('\n').first}');
        }
        if (find.byKey(const ValueKey('error-state')).evaluate().isNotEmpty) {
          wrong.add('$name: an error is shown');
        }
        app.container.read(routerProvider).pop();
        await t.pump(const Duration(milliseconds: 400));
        t.takeException();
      }
      expect(wrong, isEmpty, reason: wrong.join('\n'));
    }, timeout: const Timeout(Duration(minutes: 10)));
  }

  test('every icon the pages name is one of the phone', () {
    final names = <String>{};
    void walk(Object? x) {
      if (x is Map) {
        if (x['icon'] case final String icon) names.add(icon);
        // What a form holds are an app's own choices, not pictures of the page.
        for (final MapEntry(:key, :value) in x.entries) {
          if (key != 'values' && key != 'rows') walk(value);
        }
      } else if (x is List) {
        x.forEach(walk);
      }
    }

    for (final f in files) {
      walk(json.decode(f.readAsStringSync()));
    }
    expect(names.where((i) => !knowsContentIcon(i)), isEmpty);
  });
}
