import 'dart:math' as math;
import 'dart:typed_data';
import 'dart:ui' as ui;

/// 311 How finely the looks' scenes are drawn while they move. A phone of
/// three dots a point asks nine times the work of one, for a picture nobody
/// can study while it moves: moving, a scene is worked out at [share] dots a
/// point and laid over its place; standing still, at the phone's own. A
/// phone that still falls behind gets fewer dots, step by step, for as long
/// as the app is open.
class LookPace {
  LookPace._();

  static const _steps = [1.5, 1.2, .95, .75];
  static int _step = 0;
  static double _mean = 16, _was = 0;
  static int _frames = 0;
  static bool _done = false;

  /// Dots a point of a moving scene.
  static double get share => _steps[_step];

  /// A moving scene tells how long its last picture took, in milliseconds.
  static void tick(double ms) {
    // The first pictures of a scene, and a page that comes back, say nothing.
    if (_done || ms <= 0 || ms > 400) return;
    _mean += (ms - _mean) * .12;
    if (++_frames < 24) return;
    if (_mean < 20.5) return;
    if (_was > 0 && _mean > _was * .93) {
      // Fewer dots didn't help (a phone saving its battery): the last step back.
      _step = math.max(0, _step - 1);
      _done = true;
      return;
    }
    if (_step == _steps.length - 1) {
      _done = true;
      return;
    }
    _was = _mean;
    _step++;
    _frames = 0;
  }

  static final _spent = <ui.FragmentShader>[];

  /// Lets go of a picture's [shader] once the screen has surely shown it: a
  /// browser reads its numbers only then, after the painting is over.
  static void spend(ui.FragmentShader shader) {
    _spent.add(shader);
    while (_spent.length > 96) {
      _spent.removeAt(0).dispose();
    }
  }

  /// As when the app was opened (tests).
  static void reset() {
    _step = 0;
    _mean = 16;
    _was = 0;
    _frames = 0;
    _done = false;
  }

  /// Draws [paint] (a look's shader) over [rect] at [dots] a point on a
  /// screen of [ratio]: worked out small in a layer of its own, then
  /// enlarged. Nothing is copied back from the graphics chip.
  static void draw(
    ui.Canvas canvas,
    ui.Rect rect,
    ui.Paint paint, {
    required double ratio,
    double? dots,
  }) {
    final k = (dots ?? share) / ratio;
    if (rect.isEmpty) return;
    if (k > .92) return canvas.drawRect(rect, paint);
    canvas
      ..save()
      ..clipRect(rect)
      ..saveLayer(
        ui.Rect.fromLTRB(
          rect.left * k - 1,
          rect.top * k - 1,
          rect.right * k + 1,
          rect.bottom * k + 1,
        ),
        ui.Paint()
          ..imageFilter = ui.ImageFilter.matrix(
            Float64List.fromList([
              1 / k, 0, 0, 0, //
              0, 1 / k, 0, 0, //
              0, 0, 1, 0, //
              0, 0, 0, 1,
            ]),
            filterQuality: ui.FilterQuality.low,
          ),
      )
      ..scale(k)
      ..drawRect(rect.inflate(2 / k), paint)
      ..restore()
      ..restore();
  }
}

/// 311 A scene that stands still, kept as a picture: scrolling the page past
/// it, or a button moving over it, then costs nothing of its drawing.
class LookStill {
  ui.Image? _image;
  Object? _key;

  /// Draws what [paint] draws over [size]; it is asked again only when [key]
  /// (everything it depends on) is another.
  void draw(
    ui.Canvas canvas,
    ui.Size size,
    double ratio,
    Object key,
    void Function(ui.Canvas canvas) paint,
  ) {
    final w = (size.width * ratio).ceil(), h = (size.height * ratio).ceil();
    if (w < 1 || h < 1) return;
    final all = (key, w, h);
    if (_image == null || _key != all) {
      final recorder = ui.PictureRecorder();
      paint(ui.Canvas(recorder)..scale(ratio));
      final picture = recorder.endRecording();
      _image?.dispose();
      _image = picture.toImageSync(w, h);
      _key = all;
      picture.dispose();
    }
    canvas.drawImageRect(
      _image!,
      ui.Rect.fromLTWH(0, 0, size.width * ratio, size.height * ratio),
      ui.Offset.zero & size,
      ui.Paint()..filterQuality = ui.FilterQuality.low,
    );
  }

  void dispose() {
    _image?.dispose();
    _image = null;
    _key = null;
  }
}

/// Numbers and pictures a still scene was drawn from, compared one by one.
class LookKey {
  LookKey(this.values, this.pictures);

  final List<double> values;
  final List<Object?> pictures;

  @override
  bool operator ==(Object other) {
    if (other is! LookKey ||
        other.values.length != values.length ||
        other.pictures.length != pictures.length) {
      return false;
    }
    for (var i = 0; i < values.length; i++) {
      if (values[i] != other.values[i]) return false;
    }
    for (var i = 0; i < pictures.length; i++) {
      if (!identical(pictures[i], other.pictures[i])) return false;
    }
    return true;
  }

  @override
  int get hashCode => Object.hashAll([...values, ...pictures]);
}
