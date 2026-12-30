import 'dart:async';
import 'dart:math' as math;
import 'dart:ui' as ui;

import 'package:flutter/foundation.dart';
import 'package:flutter/painting.dart';

import '../dye_bath.dart';

/// 311 One of the shop's photos and what its edge says: whether it is a
/// cut-out, the line round the garment, and how that line moves from one
/// size to the next. All lengths are in widths of the picture.
class CutPhoto {
  CutPhoto(
    this.image, {
    required this.cut,
    required this.line,
    required this.box,
  });

  final ui.Image image;

  /// False: an ordinary photo with a background; it is shown in a frame.
  final bool cut;

  /// The garment's edge, once round (empty when it has none).
  final List<Offset> line;

  /// Where the garment is in the picture.
  final Rect box;

  double get ratio => image.height / image.width;
  Rect get src =>
      Offset.zero & Size(image.width.toDouble(), image.height.toDouble());

  /// Where a point of the edge goes when the garment is cut [step] sizes
  /// larger: the neck stays, the sides go out, the hem goes down.
  Offset graded(Offset p, double step) {
    if (step == 0) return p;
    final far = (p.dx - box.center.dx).abs() / math.max(.01, box.width / 2);
    final u = ((far - .24) / .32).clamp(0.0, 1.0);
    final side = u * u * (3 - 2 * u) * (p.dx < box.center.dx ? -1 : 1);
    final down = (p.dy - box.top) / math.max(.01, box.height);
    return Offset(p.dx + side * .019 * step, p.dy + down * .028 * step);
  }

  /// How much the picture itself grows with its line.
  Size grow(double step) => Size(
    1 + step * .038 / math.max(.2, box.width),
    1 + step * .028 / math.max(.2, box.height),
  );

  final _paths = <double, Path>{};

  /// The edge at [step], in widths of the picture.
  Path outline([double step = 0]) {
    if (line.isEmpty) return Path();
    if (_paths[step] case final done?) return done;
    final path = Path()
      ..addPolygon([for (final p in line) graded(p, step)], true);
    // Only the sizes themselves are kept, not every step between two.
    if (step == step.roundToDouble()) _paths[step] = path;
    return path;
  }

  /// The body's sides at a share of the garment's height.
  (double, double) sides(double share) {
    final y = box.top + box.height * share;
    var l = box.center.dx, r = box.center.dx;
    for (var i = 0; i < line.length; i++) {
      final a = line[i], b = line[(i + 1) % line.length];
      if ((a.dy - y) * (b.dy - y) > 0 || a.dy == b.dy) continue;
      final x = a.dx + (b.dx - a.dx) * (y - a.dy) / (b.dy - a.dy);
      l = math.min(l, x);
      r = math.max(r, x);
    }
    return r - l < .05 ? (box.left, box.right) : (l, r);
  }

  ui.Image? _shade;

  /// Its soft shape in black, for shadows. The picture lies in the middle
  /// of it with [air] of its width around.
  static const air = .12;
  ui.Image get shade => _shade ??= () {
    const w = 120.0;
    final h = w * (ratio + air * 2) / (1 + air * 2);
    const u = w / (1 + air * 2);
    final recorder = ui.PictureRecorder();
    final canvas = Canvas(recorder)
      ..saveLayer(
        Rect.fromLTWH(0, 0, w, h),
        Paint()..imageFilter = ui.ImageFilter.blur(sigmaX: 2.6, sigmaY: 2.6),
      );
    final place = const Offset(air * u, air * u) & Size(u, u * ratio);
    if (cut) {
      canvas.drawImageRect(
        image,
        src,
        place,
        Paint()
          ..filterQuality = FilterQuality.medium
          ..colorFilter = const ColorFilter.mode(
            Color(0xFF000000),
            BlendMode.srcIn,
          ),
      );
    } else {
      canvas.drawRect(place, Paint());
    }
    canvas.restore();
    return recorder.endRecording().toImageSync(w.ceil(), h.ceil());
  }();

  /// The picture at [place], its shadow under it ([by] away).
  void paint(
    Canvas canvas,
    Rect place, {
    Offset by = const Offset(10, 16),
    double shadow = .34,
    double light = 1,
    double opacity = 1,
  }) {
    final u = place.width, v = place.height / math.max(.01, ratio);
    if (shadow > 0) {
      canvas.drawImageRect(
        shade,
        Offset.zero & Size(shade.width.toDouble(), shade.height.toDouble()),
        Rect.fromLTRB(
          place.left - u * air,
          place.top - v * air,
          place.right + u * air,
          place.bottom + v * air,
        ).shift(by),
        Paint()
          ..filterQuality = FilterQuality.medium
          ..color = Color.fromRGBO(0, 0, 0, shadow * opacity),
      );
    }
    final paint = Paint()
      ..filterQuality = FilterQuality.medium
      ..color = Color.fromRGBO(0, 0, 0, opacity);
    if (light != 1) {
      paint.colorFilter = ColorFilter.matrix([
        light, 0, 0, 0, 0, //
        0, light, 0, 0, 0,
        0, 0, light, 0, 0,
        0, 0, 0, 1, 0,
      ]);
    }
    canvas.drawImageRect(image, src, place, paint);
  }

  void dispose() {
    image.dispose();
    _shade?.dispose();
  }

  /// Reads the edge from the picture's own see-through part.
  static Future<CutPhoto> read(ui.Image image) async {
    final ratio = image.height / image.width;
    final whole = CutPhoto(
      image,
      cut: false,
      line: const [],
      box: Rect.fromLTWH(0, 0, 1, ratio),
    );
    // A small copy with one empty point all round it.
    final w = 150, h = math.max(8, (150 * ratio).round());
    final recorder = ui.PictureRecorder();
    Canvas(recorder).drawImageRect(
      image,
      whole.src,
      Rect.fromLTWH(1, 1, w - 2, h - 2),
      Paint()..filterQuality = FilterQuality.medium,
    );
    final small = recorder.endRecording().toImageSync(w, h);
    final ByteData? data;
    try {
      data = await small.toByteData();
    } finally {
      small.dispose();
    }
    if (data == null) return whole;
    final bytes = data;
    int at(int x, int y) => bytes.getUint8((y * w + x) * 4 + 3);
    var clear = 0, edge = 0;
    for (var x = 2; x < w - 2; x++) {
      edge += 2;
      if (at(x, 2) < 40) clear++;
      if (at(x, h - 3) < 40) clear++;
    }
    for (var y = 2; y < h - 2; y++) {
      edge += 2;
      if (at(2, y) < 40) clear++;
      if (at(w - 3, y) < 40) clear++;
    }
    // People are cut off by the picture's own foot; a garment isn't.
    if (clear < edge * .34) return whole;
    final line = _trace(at, w, h);
    if (line.length < 12) return whole;
    final k = 1 / (w - 2);
    final points = [for (final p in line) (p - const Offset(.5, .5)) * k];
    var box = Rect.fromPoints(points.first, points.first);
    for (final p in points) {
      box = box.expandToInclude(Rect.fromPoints(p, p));
    }
    return CutPhoto(image, cut: true, line: points, box: box);
  }

  /// The longest edge of the shape, smoothed (marching squares).
  static List<Offset> _trace(int Function(int, int) at, int w, int h) {
    const mid = 128;
    final next = <int, (int, Offset)>{};
    int key(int x, int y, int side) => (y * w + x) * 2 + side;
    // The four edges of a cell: top, right, bottom, left, each owned by
    // the cell it is the top or the left of.
    (int, Offset) edge(int x, int y, int side) {
      final (ax, ay, bx, by) = switch (side) {
        0 => (x, y, x + 1, y),
        1 => (x + 1, y, x + 1, y + 1),
        2 => (x, y + 1, x + 1, y + 1),
        _ => (x, y, x, y + 1),
      };
      final a = at(ax, ay), b = at(bx, by);
      final t = a == b ? .5 : ((mid - a) / (b - a)).clamp(0.0, 1.0);
      return (
        key(ax, ay, ay == by ? 0 : 1),
        Offset(ax + (bx - ax) * t, ay + (by - ay) * t),
      );
    }

    const go = [
      '', '32', '21', '31', '10', '3012', '20', '30', //
      '03', '02', '0123', '01', '13', '12', '23', '',
    ];
    final spots = <int, Offset>{};
    for (var y = 0; y < h - 1; y++) {
      for (var x = 0; x < w - 1; x++) {
        final n =
            (at(x, y) >= mid ? 8 : 0) |
            (at(x + 1, y) >= mid ? 4 : 0) |
            (at(x + 1, y + 1) >= mid ? 2 : 0) |
            (at(x, y + 1) >= mid ? 1 : 0);
        final steps = go[n];
        for (var i = 0; i + 1 < steps.length; i += 2) {
          final (a, p) = edge(x, y, steps.codeUnitAt(i) - 48);
          final b = edge(x, y, steps.codeUnitAt(i + 1) - 48);
          spots[a] = p;
          next[a] = b;
        }
      }
    }
    var best = <Offset>[];
    while (next.isNotEmpty) {
      final first = next.keys.first;
      final loop = <Offset>[];
      var k = first;
      for (var to = next.remove(k); to != null; to = next.remove(k)) {
        loop.add(spots[k]!);
        k = to.$1;
      }
      if (loop.length > best.length) best = loop;
    }
    if (best.length < 24) return const [];
    // Smooth, then keep one point in two.
    final n = best.length;
    Offset soft(List<Offset> l, int i) =>
        (l[(i - 2) % n] + l[(i + 2) % n]) * .1 +
        (l[(i - 1) % n] + l[(i + 1) % n]) * .22 +
        l[i] * .36;
    final once = [for (var i = 0; i < n; i++) soft(best, i)];
    return [for (var i = 0; i < n; i += 2) soft(once, i)];
  }

  /// A plain shirt in [color], for a colour that has no photo.
  static CutPhoto drawn(Color color) {
    const w = 480.0;
    const half = [
      (.60, .055), (.70, .085), (.795, .13), (.86, .22), (.955, .44), //
      (.80, .505), (.745, .39), (.75, .70), (.745, .945),
    ];
    final points = [
      for (final (x, y) in half) Offset(x, y),
      for (final (x, y) in half.reversed) Offset(1 - x, y),
    ];
    // The neck.
    for (var i = 1; i < 8; i++) {
      final t = i / 8;
      points.add(Offset(.40 + .20 * t, .055 + math.sin(t * math.pi) * .062));
    }
    final path = Path()..addPolygon([for (final p in points) p * w], true);
    final recorder = ui.PictureRecorder();
    final canvas = Canvas(recorder);
    final dark = Color.lerp(color, const Color(0xFF000000), .32)!;
    final lit = Color.lerp(color, const Color(0xFFFFFFFF), .10)!;
    canvas
      ..drawPath(
        path,
        Paint()
          ..shader = ui.Gradient.linear(
            const Offset(w * .15, 0),
            const Offset(w * .95, w),
            [lit, color, dark],
            const [0, .5, 1],
          ),
      )
      ..clipPath(path);
    final seam = Paint()
      ..style = PaintingStyle.stroke
      ..strokeWidth = 2.4
      ..color = dark.withValues(alpha: .8);
    canvas
      ..drawArc(
        const Rect.fromLTWH(w * .375, -w * .045, w * .25, w * .20),
        0,
        math.pi,
        false,
        seam..strokeWidth = 5,
      )
      ..drawPath(
        Path()
          ..moveTo(w * .285, w * .10)
          ..quadraticBezierTo(w * .235, w * .25, w * .258, w * .41)
          ..moveTo(w * .715, w * .10)
          ..quadraticBezierTo(w * .765, w * .25, w * .742, w * .41)
          ..moveTo(w * .25, w * .915)
          ..lineTo(w * .75, w * .915),
        seam..strokeWidth = 2.4,
      );
    final image = recorder.endRecording().toImageSync(w.toInt(), w.toInt());
    var box = Rect.fromPoints(points.first, points.first);
    for (final p in points) {
      box = box.expandToInclude(Rect.fromPoints(p, p));
    }
    return CutPhoto(image, cut: true, line: _dense(points), box: box);
  }

  static List<Offset> _dense(List<Offset> l) => [
    for (var i = 0; i < l.length; i++)
      for (var k = 0; k < 6; k++)
        Offset.lerp(l[i], l[(i + 1) % l.length], k / 6)!,
  ];
}

/// 311 The photos of one scene: loaded once, read, let go with it.
class CutPhotos {
  CutPhotos(this.changed, {this.width = 900});

  final VoidCallback changed;

  /// No picture is kept wider than this.
  final int width;

  final _ready = <String, CutPhoto>{};
  final _failed = <String>{};
  final _streams = <String, (ImageStream, ImageStreamListener)>{};
  final _drawn = <int, CutPhoto>{};
  bool _over = false;

  void want(Iterable<String?> urls, ImageConfiguration config) {
    for (final url in urls) {
      if (url == null || _streams.containsKey(url)) continue;
      final stream = ResizeImage(
        // ignore: invalid_use_of_visible_for_testing_member
        LookShaders.photo(url),
        width: width,
      ).resolve(config);
      final listener = ImageStreamListener(
        (info, _) {
          if (_over || _ready.containsKey(url)) return info.dispose();
          final image = info.image.clone();
          info.dispose();
          unawaited(_read(url, image));
        },
        onError: (_, _) {
          if (_over) return;
          _failed.add(url);
          changed();
        },
      );
      _streams[url] = (stream, listener);
      stream.addListener(listener);
    }
  }

  Future<void> _read(String url, ui.Image image) async {
    CutPhoto photo;
    try {
      photo = await CutPhoto.read(image);
    } catch (_) {
      photo = CutPhoto(
        image,
        cut: false,
        line: const [],
        box: Rect.fromLTWH(0, 0, 1, image.height / image.width),
      );
    }
    if (_over) return photo.dispose();
    _ready.remove(url)?.dispose();
    _ready[url] = photo;
    changed();
  }

  /// The photo, or a plain shirt in [color] where there is none; null while
  /// it is on its way.
  CutPhoto? of(String? url, Color color) =>
      _ready[url] ??
      (url == null || _failed.contains(url)
          ? _drawn[color.toARGB32()] ??= CutPhoto.drawn(color)
          : null);

  /// The photo alone.
  CutPhoto? only(String? url) => _ready[url];
  bool failed(String? url) => _failed.contains(url);

  void dispose() {
    _over = true;
    for (final (stream, listener) in _streams.values) {
      stream.removeListener(listener);
    }
    for (final p in [..._ready.values, ..._drawn.values]) {
      p.dispose();
    }
  }
}
