import 'dart:ui' as ui;

import 'package:flutter/widgets.dart';

/// 326 An ornament drawn once and kept as a picture. The Pharaonic theme's
/// ground and friezes are thousands of small shapes: drawn again with every
/// frame they made the phone stutter, a kept picture costs one draw.
///
/// The picture is kept by what it shows, its size and the screen's density,
/// so every screen of the theme shares it. The oldest are let go of first,
/// and all of them when the phone runs short of memory.
abstract final class Once {
  static final _kept = <Object, ui.Image>{};
  static const _most = 40;

  /// The widest side a picture may have on every phone's graphics chip.
  static const _widest = 4096.0;

  /// How many times something was really drawn (tests).
  @visibleForTesting
  static int drawn = 0;

  @visibleForTesting
  static void clear() {
    for (final image in _kept.values) {
      image.dispose();
    }
    _kept.clear();
  }

  static double get _density =>
      WidgetsBinding.instance.platformDispatcher.views.first.devicePixelRatio;

  /// Draws [draw] over [size] from its kept picture. [key] says what it is,
  /// with everything its look depends on; [bleed]: how far it reaches past
  /// its edges.
  static void paint(
    Canvas canvas,
    Size size,
    Object key,
    void Function(Canvas canvas) draw, {
    double bleed = 0,
  }) {
    if (size.isEmpty || !size.isFinite) return;
    _Pressure.watch();
    final density = _density;
    final width = ((size.width + bleed * 2) * density).ceil();
    final height = ((size.height + bleed * 2) * density).ceil();
    if (width > _widest || height > _widest) return draw(canvas);

    final id = (key, width, height, density, bleed);
    try {
      // Taken out and put back: the last used is the last let go of.
      final image = _kept.remove(id) ?? _picture(draw, width, height, bleed);
      _kept[id] = image;
      while (_kept.length > _most) {
        _kept.remove(_kept.keys.first)!.dispose();
      }
      canvas.drawImageRect(
        image,
        Rect.fromLTWH(0, 0, width.toDouble(), height.toDouble()),
        Rect.fromLTWH(-bleed, -bleed, width / density, height / density),
        Paint()..filterQuality = FilterQuality.low,
      );
    } on Exception {
      // No room on the graphics chip: drawn as it is.
      _kept.remove(id)?.dispose();
      draw(canvas);
    }
  }

  static ui.Image _picture(
    void Function(Canvas canvas) draw,
    int width,
    int height,
    double bleed,
  ) {
    drawn++;
    final recorder = ui.PictureRecorder();
    final canvas = Canvas(recorder)
      ..scale(_density)
      ..translate(bleed, bleed);
    draw(canvas);
    final picture = recorder.endRecording();
    final image = picture.toImageSync(width, height);
    picture.dispose();
    return image;
  }
}

class _Pressure with WidgetsBindingObserver {
  static _Pressure? _one;

  static void watch() {
    if (_one != null) return;
    WidgetsBinding.instance.addObserver(_one = _Pressure());
  }

  @override
  void didHaveMemoryPressure() => Once.clear();
}
