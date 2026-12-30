import 'dart:convert';
import 'dart:io';
import 'dart:ui' as ui;

import 'package:flutter/material.dart';
import 'package:flutter/rendering.dart';
import 'package:flutter/services.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:yallapp_business/core/api/fake_owner_api.dart';
import 'package:yallapp_business/core/api/models.dart';

import 'test_app.dart';

/// 310 A real estate office on the phone, for its tests: opened with the
/// fake API, and its screens written as pictures when `YB_SHOTS_DIR` is set.

final shotsDir = Platform.environment['YB_SHOTS_DIR'] ?? '';
const _frame = ValueKey('phase310-shot');

Future<void> loadShotFonts() async {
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

Future<void> shot(WidgetTester tester, String name) async {
  expect(tester.takeException(), isNull);
  if (shotsDir.isEmpty) return;
  final boundary = tester.renderObject<RenderRepaintBoundary>(
    find.byKey(_frame),
  );
  await tester.runAsync(() async {
    final image = await boundary.toImage(pixelRatio: 2);
    final bytes = await image.toByteData(format: ui.ImageByteFormat.png);
    final file = File('$shotsDir/$name.png');
    await file.parent.create(recursive: true);
    await file.writeAsBytes(bytes!.buffer.asUint8List());
  });
}

Future<TestApp> openRealty(
  WidgetTester tester, {
  String language = 'en',
  bool everyone = false,
  FakePush? push,
  Size size = const Size(400, 860),
  AppAccess access = const AppAccess(settings: true),
}) async {
  final api = FakeOwnerApi()
    ..language = language
    ..realtyEveryone = everyone;
  const office = FakeOwnerApi.realtyApp;
  api.apps = [
    ...api.apps,
    AppSummary(
      id: office.id,
      name: office.name,
      type: office.type,
      typeName: office.typeName,
      backend: office.backend,
      state: office.state,
      access: access,
      features: office.features,
    ),
  ];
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

Finder down() => find
    .byWidgetPredicate(
      (w) => w is Scrollable && w.axisDirection == AxisDirection.down,
    )
    .first;
