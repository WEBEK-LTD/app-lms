import 'dart:ui' as ui;

import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:yallapp/modules/shared/pages/looks/look_pace.dart';

/// 311 The looks' scenes on a phone that falls behind: fewer dots while they
/// move, and a kept picture while they stand still.
void main() {
  setUp(LookPace.reset);
  tearDown(LookPace.reset);

  void run(double ms, [int frames = 60]) {
    for (var i = 0; i < frames; i++) {
      LookPace.tick(ms);
    }
  }

  test('a phone that keeps up keeps its dots', () {
    final first = LookPace.share;
    run(16.7, 600);
    expect(LookPace.share, first);
  });

  test('one that falls behind gets fewer, and no fewer than it takes', () {
    final first = LookPace.share;
    run(40, 30);
    final second = LookPace.share;
    expect(second, lessThan(first));
    run(17, 600);
    expect(LookPace.share, second);
  });

  test('where fewer dots do not help, the last step is taken back', () {
    final first = LookPace.share;
    run(33.3, 600);
    expect(LookPace.share, first);
  });

  test('a long wait is no slow picture', () {
    final first = LookPace.share;
    run(2000, 100);
    expect(LookPace.share, first);
  });

  test('a still scene is drawn once, until what it shows is another', () {
    final still = LookStill();
    var drawn = 0;
    void show(LookKey key, [Size size = const Size(20, 10)]) {
      final recorder = ui.PictureRecorder();
      still.draw(ui.Canvas(recorder), size, 2, key, (_) => drawn++);
      recorder.endRecording().dispose();
    }

    final photo = Object();
    show(LookKey([1, 2], [photo]));
    show(LookKey([1, 2], [photo]));
    expect(drawn, 1);
    show(LookKey([1, 3], [photo]));
    show(LookKey([1, 3], [Object()]));
    show(LookKey([1, 3], [null]), const Size(30, 10));
    expect(drawn, 4);
    still.dispose();
  });

  testWidgets('fewer dots fill the same place', (tester) async {
    final recorder = ui.PictureRecorder();
    LookPace.draw(
      ui.Canvas(recorder),
      const Rect.fromLTWH(10, 20, 60, 40),
      Paint()..color = const Color(0xFFFF0000),
      ratio: 3,
      dots: 1,
    );
    final image = recorder.endRecording().toImageSync(100, 100);
    final data = (await tester.runAsync(image.toByteData))!;
    int red(int x, int y) => data.getUint8((y * 100 + x) * 4 + 3);
    expect(red(12, 22), 255);
    expect(red(68, 58), 255);
    expect(red(7, 30), 0);
    expect(red(73, 30), 0);
    expect(red(30, 63), 0);
    image.dispose();
  });
}
